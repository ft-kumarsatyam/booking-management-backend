import razerPay from "../service/razerPay.js";
import paymentService from "../service/paymentService.js";
import path from "node:path";
import ejs from "ejs";
import puppeteer from "puppeteer";
import Sequelize, { JSON } from "sequelize";
import PaymentModel from "../models/payment/PaymentData.js";
import BookingModel from "../models/Bookings/vmsbBookings.js";
import OrderModel from "../models/Orders/Orders.js";
import Logger from "../utils/logger.js";
import moment from "moment";
import stringify from "safe-stable-stringify";
import dotenv from "dotenv";
import { HDFCSmartPayService } from "../service/HDFCSmartPay.service.js";
const hdfcSmartPayService = new HDFCSmartPayService();
import sequelize from "../config/database.js";
import { S3Service } from "../service/s3/s3.service.js";
dotenv.config();

class PaymentController {
  s3Service;
  constructor() {
    this.s3Service = new S3Service();
  }
  static async prepareMetaData({ userId, booking_id }) {
    const query = `
      SELECT 
          COALESCE(u.email, '') as email,
          COALESCE(u.id, 0) as id,
          COALESCE(bd.slot_id, 0) as slot_id,
          COALESCE(bd.user_id, 0) as user_id,
          COALESCE(bd.booking_status, 'Pending') as booking_status,
          COALESCE(bd.booking_id, '') as booking_id,
          COALESCE(v.id, '') as venue_id,
          COALESCE(ac.id, '') as _account_id,
          COALESCE(ac.account_id, '') as account_id
      FROM 
          users u
      LEFT JOIN 
          vmsb_booking_details bd ON bd.id = :bookingId
      LEFT JOIN
          vms_venues v on bd.venue_id = v.id
      LEFT JOIN 
          vmsb_accounts ac on ac.id = v.account_id
      WHERE 
          u.id = :userId
    `;

    let result;
    try {
      result = await sequelize.query(query, {
        replacements: {
          userId: parseInt(userId) || 0,
          bookingId: parseInt(booking_id) || 0,
        },
        type: Sequelize.QueryTypes.SELECT,
        logging: false,
      });
    } catch (error) {
      Logger.error("Error fetching payment metadata", {
        userId,
        booking_id,
        error: error.message,
      });
      throw {
        success: false,
        statusCode: 500,
        message: "Error fetching payment metadata",
        error: error.message,
      };
    }

    if (!result || result.length === 0) {
      Logger.error("No data found for given user and booking", {
        userId,
        booking_id,
      });
      throw {
        success: false,
        statusCode: 404,
        message: "No data found for the given user and booking",
      };
    }

    const {
      email,
      user_id,
      slot_id,
      booking_status,
      booking_id: booking_unique_id,
      venue_id,
      _account_id,
      account_id,
    } = result[0];

    return {
      success: true,
      email,
      slot_id,
      user_id,
      booking_status,
      booking_unique_id,
      venue_id,
      _account_id,
      account_id,
    };
  }
  async createOrder(req, res, next) {
    const transaction = await sequelize.transaction();
    try {
      const userId = req.user.id;
      const {
        amount,
        currency = "INR",
        description,
        metadata,
        booking_id,
      } = req.body;

      // Basic field validation
      // Validate required fields and their types
      if (isNaN(parseFloat(amount)) || parseFloat(amount) < 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          status: 400,
          message: "Invalid amount value",
          error: {
            name: "ValidationError",
            code: "ERR001",
            message: "Amount must be a valid positive number",
            details: { amount },
          },
        });
      }

      if (!booking_id) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          status: 400,
          message: "Missing booking ID",
          error: {
            name: "ValidationError",
            code: "ERR001",
            message: "Booking ID is required",
            details: { booking_id },
          },
        });
      }

      // Get and validate booking
      const bookingDetails = await PaymentController.prepareMetaData({
        userId,
        booking_id,
      });
      const {
        email,
        slot_id,
        user_id,
        booking_status,
        booking_unique_id,
        account_id,
      } = bookingDetails;

      if (!booking_unique_id) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          status: 400,
          message: "Booking not found",
          error: {
            name: "NotFoundError",
            code: "ERR006",
            message: "Booking ID was not found in the system",
            details: { booking_id },
          },
        });
      }

      if (user_id != userId) {
        await transaction.rollback();
        return res.status(403).json({
          success: false,
          status: 403,
          message: "User ID does not match with booking",
          error: {
            name: "AuthorizationError",
            code: "ERR007",
            message: "User not authorized to access this booking",
            details: { userId, bookingUserId: user_id },
          },
        });
      }

      if (["Completed", "verified"].includes(booking_status) && amount !== 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          status: 400,
          message: "Booking already completed or verified",
          error: {
            name: "BookingError",
            code: "ERR008",
            message: "Cannot create order for completed or verified booking",
            details: { booking_status },
          },
        });
      }

      const playerLevels = ["National Player", "International Player"];

      const [playerType] = await sequelize.query(
        `SELECT vds.code_name from indivisul_profiles ip LEFT JOIN vmsb_discounts vds on ip.player_type = vds.id where ip.user_id = :id`,
        {
          replacements: {
            id: userId,
          },
          type: Sequelize.QueryTypes.SELECT,
        }
      );

      let orderResult = null;

      if (amount !== 0) {
        orderResult = await hdfcSmartPayService.initiateOrder(req, res, {
          user_id,
          amount,
        });
      }
      // Prepare HDFC order data
      const orderData = {
        amount: amount,
        currency,
        receipt: `rcpt_${Date.now()}`,
        payment_capture: 1,
        customerId: userId,
        description,
        metadata,
        notes: {
          booking_id: booking_id.toString(),
          user_id: userId.toString(),
          email,
          booking_unique_id,
        },
        ...(account_id && {
          transfers: [
            {
              account: account_id,
              amount: amount,
              currency,
              notes: { purpose: "venue transaction" },
              on_hold: false,
            },
          ],
        }),
      };

      // // Create order in Razorpay
      // const orderResult = await razerPay.createOrder(orderData);
      // if (!orderResult.success || !orderResult.data?.id) {
      //   return res.status(400).json({
      //     success: false,
      //     status: 400,
      //     message:
      //       orderResult?.error?.error?.description || "Order creation failed",
      //     error: {
      //       name: "RazorpayError",
      //       code: "ERR009",
      //       message:
      //         orderResult?.error?.error?.description || "Order creation failed",
      //       details: orderResult?.error?.error || {},
      //     },
      //   });
      // }

      let requestDetails = {
        amount: amount,
        currency,
        customerId: userId,
        description,
        metadata,
        booking_id,
        // transfers: orderData.transfers,
      };
      // // Save order in databaseorderResult

      const generated_order_id = `order_${Date.now()}`;
      const generated_receipt_id = `receipt_${Date.now()}`;
      const orderRecord = {
        order_id: orderResult ? orderResult.order_id : generated_order_id,
        booking_id,
        user_id: userId,
        email_id: metadata?.email || email,
        slot_id: metadata?.slot_id || slot_id,
        amount: amount,
        venue_amount: amount,
        currency,
        receipt_id: orderResult
          ? orderResult?.sdk_payload?.requestId
          : generated_receipt_id, // This is requestId from the HDFC bank
        hdfc_order_id: orderResult ? orderResult?.id : generated_order_id,
        request_details: stringify(requestDetails),
        response_details: stringify(orderResult),
        status: orderResult ? orderResult.status : "NEW",
      };
      if (amount == 0) {
        orderRecord.status = "CHARGED";
        orderResult = {
          ...orderResult,
          id: orderResult?.id,
          order_id: orderResult?.order_id,
          payment_links: {
            web: `${process.env.PAYMENT_REDIRECTION_URL}/venue-booking-details/`,
          },
        };
      }

      // console.log("orderRecord: ", orderRecord);
      const created_order = await OrderModel.create(orderRecord, {
        transaction,
      });

      // // Update booking with order_id
      // const booking = await BookingModel.findOne({ where: { id: booking_id } });
      // if (booking) {
      //   await booking.update({
      //     order_id: orderResult.data.id,
      //     notes: orderData.notes,
      //   });
      // }
      // console.log("orderResult: ", orderResult);

      const rawGatewayDate = orderResult?.sdk_payload?.payload?.collectAvsInfo;

      const formattedGatewayDate = rawGatewayDate
        ? moment(rawGatewayDate, [
            "YYYY-MM-DD HH:mm:ss",
            moment.ISO_8601,
          ]).toDate()
        : new Date();

      // // Save payment record
      const paymentRecord = {
        payment_plateform_type: "HDFC SmartPay",
        booking_id,
        order_id: orderResult ? orderResult.id : generated_order_id,
        user_id: userId,
        email_id: metadata?.email || email,
        slot_id: metadata?.slot_id || slot_id,
        amount: amount,
        venue_amount: null,
        amount_due: null,
        amount_paid: 0,
        attempts: 0,
        created_at: Date.now(),
        currency,
        entity: "order",
        notes: orderData ? orderData?.notes : null,
        offer_id: null,
        receipt: orderResult ? orderResult?.receipt : null,
        status: !orderResult && amount == 0 ? "CHARGED" : orderResult?.status,
        payment_id: null,
        booking_unique_id,
        payment_gateway_created_time: formattedGatewayDate,
      };

      await PaymentModel.create(paymentRecord, { transaction });

      Logger.info("Order created successfully", {
        order_id: orderResult ? orderResult.order_id : generated_order_id,
        booking_id,
        user_id: userId,
        venue_amount: amount,
      });
      await transaction.commit();
      return res.send({
        response: "Order created successfully",
        orderResult,
        created_order,
      });
    } catch (err) {
      await transaction.rollback();
      Logger.error("Error creating order", {
        error: err.message,
        stack: err.stack,
      });
      return next(err);
    }
  }
  async updatePaymentStatus(req, res, next) {
    const source = "api";
    try {
      const userId = req.user.id;
      const { payment_id, order_id = null, error, notes } = req.body;
      if (!order_id) {
        let bookingData = await BookingModel.findOne({
          where: { id: notes.booking_id },
          attributes: ["id", "order_id"],
          raw: true,
        });

        if (bookingData && bookingData.order_id) {
          order_id = bookingData.order_id;
        }
      }

      const result = await paymentService.processAmount({
        userId,
        payment_id,
        order_id,
        error,
        source,
      });

      return res.status(result.status || 200).send(result);
    } catch (err) {
      Logger.error("Unexpected error in updatePaymentStatus()", {
        error: err.message,
        stack: err.stack,
        source,
        source: "api",
      });
      return next(err);
    }
  }
  async updateDismissStatus(req, res, next) {
    try {
      let user_id = req.user.id;
      // req.body = object['success']
      let { payment_id, order_id } = req.body;
      let payment_data = await PaymentModel.findOne({
        where: { order_id, user_id },
      });
      if (!payment_data) {
        return res.status(400).send({
          success: false,
          status: 400,
          message: "Payment object not found",
        });
      }

      let statusForBooking = {
        Captured: "Completed",
        Failed: "Failed",
        refunded: "refunded",
        Canceled: "Canceled",
        Dismissed: "Dismissed",
        null: nullwaq,
      };
      let updateObject = {
        payment_gateway_status: "Failed",
        payment_order_status: "Failed",
      };
      await payment_data.update(updateObject);

      await paymentService.updateBookingStatus({
        booking_id: order.bookingId,
        status: statusForBooking["Dismissed"] || null,
        payment_id: payment_id,
        payment_method: result?.data?.method,
        payment_plateform_type: "pay_at_venue",
      });
      Logger.info("Payment status updated successfully", {
        user_id,
        payment_id,
        order_id,
      });
      return res.send({
        success: false,
        status: 200,
        error: null,
        message: "Payment status updated successfully",
      });
    } catch (err) {
      return next(err);
    }
  }
  async downloadInvoice(req, res, next) {
    try {
      const invoiceId = req.params.id;
      const [booking_details] = await sequelize.query(
        `select
        u.name as user_name,
        vbd.email_id as user_email,
        ip.mobile as user_phone,
        vbd.booking_id as booking_id,
        vbd.booking_id as invoice_id,
        vbd.booking_time as invoice_date,
        vbd.applied_discount as applied_discount,
        vbd.discount_amount as discount_amount,
        CONCAT(vsp.duration_months, if(vsp.duration_months > 1, ' months', ' month')) as duration,
        CONCAT(vbd.slot_from_time, ' - ', vbd.slot_to_time) as time,
        vv.venue_name as venue,
        vsp.price as amount,
        rf.sport_name as description,
        vbd.total_ammount as total_amount
        from vmsb_booking_details vbd
        LEFT JOIN indivisul_profiles ip on vbd.user_id = ip.user_id
        LEFT JOIN users u on vbd.user_id = u.id
        LEFT JOIN vms_venues vv on vbd.venue_id = vv.id
        LEFT JOIN ref_sports_name rf on vbd.sport_id = rf.sport_id
        LEFT JOIN vmsb_subscription_plans vsp on vbd.subscription_plan = vsp.id
        where vbd.booking_id LIKE :invoiceId`,
        {
          replacements: { invoiceId },
          type: Sequelize.QueryTypes.SELECT,
        }
      );
      if (!booking_details) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      const [compiledData] = await PaymentController.compileInvoice([
        booking_details,
      ]);

      // formatDateShort
      // return res.send(compiledData)

      if (!compiledData) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      // Render EJS template to HTML
      const __dirname = path.resolve();
      const templatePath = path.join(__dirname, "templates", "invoice.ejs");

      const html = await ejs.renderFile(
        templatePath,
        { invoice: compiledData, path, __dirname },
        { async: true }
      );

      // Launch Puppeteer
      const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "networkidle0" });

      // Generate PDF as buffer
      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
      });

      await browser.close();

      // ✅ Correct headers and send as binary
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${invoiceId}.pdf"`
      );
      res.setHeader("Content-Length", pdfBuffer.length);

      return res.end(pdfBuffer); // ✅ ensures binary data is sent properly
    } catch (error) {
      res.status(500).json({ message: "Error generating invoice PDF" });
    }
  }

  static async compileInvoice(invoice_details) {
    if (!invoice_details || invoice_details.length === 0) return false;

    return invoice_details.map((details) => {
      const gst = parseFloat(
        ((details.amount - details.discount_amount) * 0.18).toFixed(2)
      );
      const total = details.total_amount;

      return {
        username: details.user_name,
        email: details.user_email,
        phone: details.user_phone,
        invoice_id: details.invoice_id,
        booking_id: details.booking_id,
        subtotal: details.amount,
        gst,
        total_amount: total,
        invoice_date: moment(details.invoice_date).format("DD MMM, YYYY"),
        venue: details.venue,
        applied_discount: details.applied_discount,
        discount_amount: details.discount_amount,
        items: [
          {
            description: details.description,
            duration: details.duration,
            time: details.time,
            amount: details.amount,
          },
        ],
      };
    });
  }
}
export default new PaymentController();
