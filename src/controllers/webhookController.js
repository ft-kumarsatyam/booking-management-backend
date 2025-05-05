// import db from '../models/db'; // Adjust the import path based on your database connection file
import paymentService from "../service/paymentService.js";
import Logger from "../utils/logger.js"
import PaymentsModel from '../models/payment/PaymentData.js'
import BookingModel from "../models/Bookings/vmsbBookings.js";
import sequelize from "../config/database.js";
import Orders from "../models/Orders/Orders.js";
import VmsbBookingDetail from "../models/Bookings/vmsbBookings.js";
import vmsbSlots from "../models/Slots/vmsbSlots.js";
import { Op, Sequelize } from "sequelize";
import QRService from "../../pkg/qr_gen/generate_qr.js";
export const hdfchdfcBookingStatus = {
  CHARGED: "Completed",
  PENDING: "Pending",
  PENDING_VBV: "Pending",
  CAPTURE_FAILED: "Failed",
  CAPTURE_INITIATED: "Inprocess",
  AUTHORIZATION_FAILED: "Failed",
};
export default class RazorpayController {
  static async handleWebhook(req, res, next) {
    const source = "webhook"
    // Logger.info('Webhook request received',{source});

    Logger.info(`webhook body ${global.JSON.stringify({...req.body})}`,{source});
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

      Logger.info('Webhook request received', req.body);
      const event = body.event;
      const payload = body.payload?.payment?.entity;

      if (!['payment.authorized', 'payment.failed', 'payment.captured'].includes(event)) {
        Logger.warn(`Unhandled event: ${event}`, {source});
        return res.status(200).send('Unhandled event');
      }

      let { id: payment_id, order_id, amount, status, error_description, notes } = payload;
      Logger.info('Payment details:', { payment_id, order_id, amount, status,source });

      if (!order_id) {
        // notes object comes from the payment payload entity
        if (!notes?.booking_id) {
          Logger.warn('No booking_id found in payment notes', {source});
          return res.status(400).send('No booking ID found');
        }

        let bookingData = await BookingModel.findOne({
          where: { id: notes.booking_id },
          attributes: ['id', 'order_id'],
          raw:true
        });

        if (bookingData && bookingData.order_id) {
          order_id = bookingData.order_id;
        }
      }

      if (event === 'payment.authorized') {
        Logger.info(`Payment authorized for order ${order_id}`, {source});
      } else if (event === 'payment.captured') {
        Logger.info(`Payment captured for order ${order_id}`, {source});
      } else if (event === 'payment.failed') {
        Logger.error(`Payment failed for order ${order_id}`, { error_description: error_description || 'No description',source });
      }
      
      let order = await paymentService.getOrderData(order_id)
      if (!order) {
        Logger.error('order data not found', { order_id,source });
        return res.send('order data not found')
      }
      
      await paymentService.proccessPayment({
        payment_id,
        order_id,
        error : {},
        userId: order.user_id,
        source
      })

      Logger.info("Webhook processed successfully", { source });
      res.status(200).send("Webhook processed");
    } catch (error) {
      Logger.error("Webhook error:", {
        error: error.message,
        stack: error.stack,
        source,
      });
      res
        .status(500)
        .json({
          error: "Internal server error",
          message: error,
          success: false,
        });
    }
  }

  // HDFC Webhook
  static async handleHDFCWebhook(req, res, next) {
    const { content } = req.body;

    // validation to check wheather
    if(!content) return res.send({error: "No content found from request body"});

    // console.log('content?.order?.status: ', content?.order?.status);
    if(content?.order?.status == "PENDING_VBV") return res.redirect("/cancel-payment")

    if (!content?.order) return res.status(400).json({ error: "Order data missing in webhook", received: content });
    
    // step-1 update payment details
    const trx = await sequelize.transaction();

    try {
      const { order_id, id } = content.order;
      const payement = await PaymentsModel.findOne({
        where: {
          order_id: id,
        },
        transaction: trx,
      });

      if (!payement) {
        await trx.rollback();
        return res.status(400).json({ message: "No Payment found!" });
      }

      const paymentsPayload = {
        payment_method: content?.order?.paymentOrder || "NB",
        payment_gateway_id: content?.order?.gateway_id || null,
        customer_id: content?.order?.customer_id,
        transaction_id: content?.order?.txn_detail?.txn_id,
        payment_order_status: req.body?.event_name || null,
        payment_gateway_status:
          content?.order?.payment_gateway_response?.resp_code,
        amount_refunded: content?.order?.amount_refunded,
      };
      await payement.update(paymentsPayload, { transaction: trx });

      // Update Order details
      const orderDetail = await Orders.findOne({
        where: { order_id: order_id },
        transaction: trx,
      });
      if (!orderDetail) {
        await trx.rollback();
        return res.status(400).json({ message: "Order not found" });
      }
      await orderDetail.update(
        {
          payment_order_status:
            content?.order?.status === "CHARGED"
              ? content?.order?.status
              : null,
          status: content?.order?.status,
        },
        { transaction: trx }
      );

      // Update booking details
      const bookingDetails = await VmsbBookingDetail.findOne({
        where: {
          id: orderDetail.booking_id,
        },
        transaction: trx,
      });

      if (!bookingDetails) {
        await trx.rollback();
        return res.status(400).json({ message: "No booking detail found!" });
      }

      await bookingDetails.update({
        booking_status: hdfchdfcBookingStatus[content?.order?.status] || content?.order?.status,
      },
        { transaction: trx });
      // If payment is successful -> decrement slot and generate QR
      if (content?.order?.status === "CHARGED") {
        await RazorpayController.updateSlotAndQrCode(bookingDetails, trx);
      }

      await trx.commit();
      return res
        .status(200)
        .json({ message: "Webhook received", body: req.body });
    } catch (error) {
      await trx.rollback();
      Logger.error("Error fetching payment metadata", {
        userId: req?.user?.id,
        booking_id: {},
        error: error.message,
      });
      console.log("error", error?.message)
      return res
        .status(200)
        .json({ message: "Webhook received", body: req.body });
    }
  }

  static async updateSlotAndQrCode(bookingDetails, trx) {
      await vmsbSlots.decrement("slot_capacity", {
        by: 1,
        where: {
          id: bookingDetails.slot_id,
          slot_capacity: { [Op.gt]: 0 }
        },
        transaction: trx
      });

      // Get user and venue
      const [user] = await sequelize.query(
        `SELECT * FROM users WHERE id = :id LIMIT 1`,
        { replacements: { id: bookingDetails.user_id }, type: Sequelize.QueryTypes.SELECT }
      );

      if (!user) {
        await trx.rollback();
        throw new Error("User not found for QR generation");
      }
      const [slotData] = await sequelize.query(
          `select * from vmsb_slots where id = :slotId limit 1;`,
          { replacements: { slot_id: bookingDetails.slot_id }, type: Sequelize.QueryTypes.SELECT }
      );
      
      if (!slotData) return res.send({ error: 'Slot not found', success: false })
      let object = await SlotsController.updateMasterSlotCapacity(slotData.slot_master_id);
      if (object.success == false) { 
        await trx.rollback();
        return res.status(400).send({ error: object.error || 'Unable to decrement slot capacity.', success: false });
      }
      const fullName = [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(" ");
          

      const bookingId = `JH${bookingDetails.id}${user.first_name ? user.first_name.toUpperCase().replace(/\s+/g, '') : ''}`;

      if (bookingDetails.qr_code_link) {
        let qrCode = await QRService.generateQRCodeToFile({
          venue_id: bookingDetails.venue_id,
          booking_id: bookingId,
          id: bookingDetails.id,
          user_id: bookingDetails.user_id,
          email_id: user.email,
          full_name: fullName
        });

        if (qrCode.success) {
          await bookingDetails.update({
            qr_code_link: qrCode.url,
            booking_id: bookingId
          }, { transaction: trx });
        }
      }
  }
}