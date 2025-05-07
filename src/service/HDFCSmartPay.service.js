import fs from "fs";
import path from "node:path";
import { APIError, Juspay } from "expresscheckout-nodejs";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import sequelize from "../config/database.js";
import { getHtmlContent } from "../../index.js";
import vmsbSlots from "../models/Slots/vmsbSlots.js";
import { hdfchdfcBookingStatus } from "../controllers/webhookController.js";
import QRService from '../../pkg/qr_gen/generate_qr.js';
import VmsbBookingDetail from "../models/Bookings/vmsbBookings.js";
import { Op } from "sequelize";
import Logger from "../utils/logger.js";
const { HDFC_DIRECTORY_PATH, SANDBOX_BASE_URL, APP_URL } = process.env;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const hdfcDirectoryPath = path.join(process.cwd(), HDFC_DIRECTORY_PATH);

const hdfcSmartPayServiceonfigPath = path.join(
  hdfcDirectoryPath,
  "config.json"
);

const config = JSON.parse(
  fs.readFileSync(hdfcSmartPayServiceonfigPath, { encoding: "utf-8" })
);

const {
  PUBLIC_KEY_PATH,
  PRIVATE_KEY_PATH,
  MERCHANT_ID,
  PAYMENT_PAGE_CLIENT_ID,
  KEY_UUID,
} = config;

// step: intiate juspay configuration
export class HDFCSmartPayService {
  constructor() {
    this.initConfig();
  }

  justpay = null;

async initConfig() {
    try {
      this.justpay = new Juspay({
        merchantId: MERCHANT_ID,
        baseUrl: SANDBOX_BASE_URL,
        jweAuth: {
          keyId: KEY_UUID,
          publicKey: fs.readFileSync(
            resolve(__dirname, hdfcDirectoryPath, PUBLIC_KEY_PATH),
            "utf-8"
          ),
          privateKey: fs.readFileSync(
            resolve(__dirname, hdfcDirectoryPath, PRIVATE_KEY_PATH),
            "utf-8"
          ),
        },
      });
    } catch (error) {
      console.error("Error initializing Juspay:", error);
      throw error;
    }
  }

  async initiateOrder(req, res, payload = { user_id: 1232, amount: 23230 }) {
    const orderId = `order_${Date.now()}`;
    const { amount, user_id } = payload;
    // console.log("amount: ", req.url);

    // makes return url
    const returnUrl = `${APP_URL}/process-payment`;

    try {
      const sessionResponse = await this.justpay.orderSession.create({
        order_id: orderId,
        amount: amount,
        payment_page_client_id: PAYMENT_PAGE_CLIENT_ID, // [required] shared with you, in config.json
        customer_id: user_id || "hdfc-testing-customer-one", // [optional] your customer id here
        action: "paymentPage", // [optional] default is paymentPage
        return_url: returnUrl, // [optional] default is value given from dashboard
        currency: "INR", // [optional] default is INR
      });

      // console.log("sessionResponse: ", sessionResponse);
      // removes http field from response, typically you won't send entire structure as response
      return this.makeJuspayResponse(sessionResponse);
    } catch (error) {
      if (error instanceof APIError) {
        // console.log("error: ", error);
        // handle errors comming from juspay's api
        return this.makeError(error.message);
      }
      return this.makeError();
    }
  }

  trackOrderStatus = async (req, res, next) => {
    const orderId = req.params.id;
    // console.log("orderId: ", orderId);

    if (!orderId) {
      Logger.warn("No order found with given id", { orderId });
      return res.json(
        this.makeError("order_id not present or cannot be empty")
      );
    }

    try {
      const [order] = await sequelize.query(
        `SELECT * FROM vmsb_orders WHERE order_id = :orderId`,
        {
          replacements: { orderId },
          type: sequelize.QueryTypes.SELECT,
          logging: false,
        }
      );

      if (!order?.order_id) {
        Logger.warn("No order found with given id", { orderId });
        // console.log("order?.order_id: ", order?.order_id);
        return res.json(this.makeError("No order found with given id"));
      }

      const statusResponse = await this.justpay.order.status(order?.order_id);
      const orderStatus = statusResponse.status;

      let finalOrder;
      let status = orderStatus;
      // console.log(orderStatus,"ordersr",order.status,"-----------------------------------------------------",orderStatus !== order.status)
      if (orderStatus !== order.status) {
        // console.log("---------------------=-=-=-=-=-=-=-=-=-=-=")
        const trx = await sequelize.transaction();
        [finalOrder] = await sequelize.query(
          `update vmsb_orders SET status = :status, updated_at = NOW() where order_id = :order_id`,
          {
            replacements: { status: orderStatus, order_id: orderId },
            type: sequelize.QueryTypes.UPDATE,
            transaction: trx,
          }
        );

        status = hdfchdfcBookingStatus[orderStatus];

        let [bookingDetails] = await sequelize.query(
          `update vmsb_booking_details SET booking_status = :orderStatus where id = :booking_id`,
          {
            replacements: { orderStatus: status, booking_id: order.booking_id  },
            type: sequelize.QueryTypes.UPDATE,
            transaction: trx,
          }
        );
        if(orderStatus == "CHARGED") {
          bookingDetails = await VmsbBookingDetail.findOne({
            where: {
              id: order.booking_id
            }
          });

          await vmsbSlots.decrement("slot_capacity", {
            by: 1,
            where: {
              id: bookingDetails.slot_id,
              slot_capacity: { [Op.gt]: 0 }
            },
            transaction: trx
          });

          const [user] = await sequelize.query(
            `SELECT * FROM users WHERE id = :id LIMIT 1`,
            { replacements: { id: order.user_id }, type: sequelize.QueryTypes.SELECT }
          );
          const bookingId = `JH${bookingDetails.id}${user.first_name ? user.first_name.toUpperCase().replace(/\s+/g, '') : ''}`;

          const fullName = [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(" ");
          let qrCode = await QRService.generateQRCodeToFile({
            venue_id: bookingDetails.venue_id,
            booking_id: bookingId,
            id: bookingDetails.id,
            user_id: user.id,
            email_id: user.email,
            full_name: fullName
          });
          
          // console.log("qrCode: ", qrCode);

          if (qrCode.success) {
            await bookingDetails.update({
              qr_code_link: qrCode.url,
              booking_id: bookingId
            }, { transaction: trx });
          }
          Logger.info(
            `Order status response: ${JSON.stringify(statusResponse)}`
          );
        } else if (
          hdfchdfcBookingStatus[orderStatus] == "AUTHORIZATION_FAILED"
        ) {
          let [bookingDetails] = await sequelize.query(
            `update vmsb_booking_details SET booking_status = :bookingStatus where id = :booking_id`,
            {
              replacements: { bookingStatus: status, booking_id: order.booking_id },
              type: sequelize.QueryTypes.UPDATE,
              transaction: trx,
            }
          );
          Logger.info(`Order status response: ${JSON.stringify(statusResponse)}`);
        }
        await trx.commit();
      }

      let message = "";
      switch (orderStatus) {
        case "CHARGED":
          message = "order payment done successfully";
          break;
        case "PENDING":
        case "PENDING_VBV":
          message = "order payment pending";
          break;
        case "AUTHORIZATION_FAILED":
          message = "order payment authorization failed";
          break;
        case "AUTHENTICATION_FAILED":
          message = "order payment authentication failed";
          break;
        default:
          message = "order status " + orderStatus;
          break;
      }

      const htmlStatus = orderStatus == "CHARGED" ? "SUCCESS" : "FAILED";

      const redirectionalUrl = getHtmlContent(htmlStatus, null);

      return res.json({
        status: hdfchdfcBookingStatus[orderStatus],
        redirectionUrl: redirectionalUrl,
      });
    } catch (error) {
      // console.log('error: ', error);
      if (error instanceof APIError) {
        // handle errors comming from juspay's api,
        return res.json(this.makeError(error.message));
      }
      return res.json(this.makeError());
    }
  };

  updateOrderAndBookingStatus = async (existingOrder) => {
    const trx = await sequelize.transaction();

    try {
      const { order_id, booking_id, user_id } = existingOrder;
      if(order_id == null || booking_id == null) {
        await trx.rollback();
        return { success: false, status: "INTERNAL_SERVER_ERROR", error: 'Invalid order or booking id' };
      }
      const statusResponse = await this.justpay.order.status(order_id);
      // console.log("statusResponse: ", statusResponse);
      const newStatus = statusResponse?.status;

      if (!newStatus) {
        await trx.rollback();
        return { success: false, status: "INTERNAL_SERVER_ERROR", error: 'No status returned from Juspay' };
      };

      const statusChanged = newStatus !== existingOrder.status;

      // ✅ Update order + booking status if changed
      if (statusChanged) {
        // console.log(await sequelize.query(`select * from vmsb_orders where order_id = :order_id`, {replacements: { order_id }, type: sequelize.QueryTypes.SELECT, transaction: trx}),"Before updating order & booking status");
        await sequelize.query(
          `UPDATE vmsb_orders SET status = :status, updated_at = NOW() WHERE order_id = :order_id`,
          { replacements: { status: newStatus, order_id }, transaction: trx }
        );
        // console.log(await sequelize.query(`select * from vmsb_orders where order_id = :order_id`, {replacements: { order_id }, type: sequelize.QueryTypes.SELECT, transaction: trx}),"After updating order status");
        const bookingStatus = hdfchdfcBookingStatus[newStatus];
        if (bookingStatus) {
          // console.log(await sequelize.query(`select * from vmsb_booking_details where id = :booking_id`, {replacements: { booking_id }, type: sequelize.QueryTypes.SELECT, transaction: trx}),"Before updating booking status");
          await sequelize.query(
            `UPDATE vmsb_booking_details SET booking_status = :bookingStatus WHERE id = :booking_id`,
            { replacements: { bookingStatus, booking_id }, transaction: trx }
          );
          // console.log(await sequelize.query(`select * from vmsb_booking_details where id = :booking_id`, {replacements: { booking_id }, type: sequelize.QueryTypes.SELECT, transaction: trx}),"After updating booking status");
        }

        // console.log("✅ Order & booking status updated");
      }

      // ✅ Handle CHARGED status: QR generation + slot decrement
      if (newStatus === "CHARGED") {
        const booking = await VmsbBookingDetail.findOne({ where: { id: booking_id }, transaction: trx });
        if (!booking) {
          await trx.rollback();
          return { success: false, status: "INTERNAL_SERVER_ERROR", error: 'BOOKING_NOT_FOUND' };
        } 
        if (!booking.qr_code_link) {
          // console.log("Processing charged order: generating QR & updating slot");

          const [updated] = await vmsbSlots.decrement("slot_capacity", {
            by: 1,
            where: { id: booking.slot_id, slot_capacity: { [Op.gt]: 0 } },
            transaction: trx,
          }); 

          if (!updated) console.warn("⚠️ Slot not decremented (may be full)");
          const [user] = await sequelize.query(
            `SELECT * FROM users WHERE id = :id LIMIT 1`,
            { replacements: { id: user_id }, type: sequelize.QueryTypes.SELECT, transaction: trx }
          );
          if (!user) return { success: false, status: "INTERNAL_SERVER_ERROR", error: 'USER_NOT_FOUND' };
          const fullName = [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(" ");
          const qrCode = await QRService.generateQRCodeToFile({
            venue_id: booking.venue_id,
            booking_id,
            id: booking.id,
            user_id: user.id,
            email_id: user.email,
            full_name: fullName,
          });

          if (qrCode.success) {
            await booking.update({ qr_code_link: qrCode.url, booking_id }, { transaction: trx });
            console.log("✅ QR generated & booking updated");
          } else {
            console.error("❌ QR code generation failed");
          }
        } else {
          console.log("ℹ️ QR already exists, skipping");
        }
      }

      await trx.commit();
      return { success: true, status: hdfchdfcBookingStatus[newStatus] || newStatus, orderStatus: newStatus, wasUpdated: statusChanged };

    } catch (error) {
      await trx.rollback();
      console.log("error in updateOrderAndBookingStatus: ", error);
      console.error("❌ updateOrderAndBookingStatus Error:", error.message);
      return { success: false, status: "INTERNAL_SERVER_ERROR", error: error.message };
    }
  };

  makeError(message) {
    return {
      message: message || "Something went wrong",
    };
  }

  makeJuspayResponse(successRspFromJuspay) {
    if (successRspFromJuspay == undefined) return successRspFromJuspay;
    if (successRspFromJuspay.http != undefined)
      delete successRspFromJuspay.http;
    return successRspFromJuspay;
  }
}
