// services/PaymentStatusService.js
import razerPay from './razerPay.js'
import PaymentModel from '../models/payment/PaymentData.js'
import OrderModel from '../models/Orders/Orders.js'
import Logger from '../utils/logger.js'
import BookingModel from '../models/Bookings/vmsbBookings.js'

const statusForBooking = {
  "captured": "Completed",
  "failed": "Failed",
  "refunded": "Canceled",
  "canceled": "Canceled",
  "pending": "Pending",
  "created": "Inprocess",
  "authorized": "Inprocess",
  "null": null
}

const statusForOrder = {
  "created": "created",
  "attempted": "attempted",
  "captured": "paid",
  "refunded": "refunded",
  "failed": "failed",
  "canceled": "failed",
  "pending": "attempted"
}

class PaymentStatusService {
  constructor() {
    this.processAmount = this.processAmount.bind(this);
    this.proccessPayment = this.proccessPayment.bind(this);
  }
  async updateBookingStatus(obj) {
    try {
      let { booking_id, status, payment_id, payment_method,source,payment_plateform_type = 'HDFC Payments' } = obj
      let bookingData = await BookingModel.findOne({ where: { id: booking_id } })
      if (!bookingData) {
        Logger.error('Booking object not found', { booking_id, source });
        return {
          success: false,
          error: null,
          status: 400,
          message: 'Booking object not found'
        }
      }

      let updated_doc = await bookingData.update({
        booking_status: status,
        payment_id: payment_id || null,
        payment_method: payment_method || null,
        payment_plateform_type
      })

      return {
        success: true,
        error: null,
        status: 200,
        data: updated_doc,
        message: 'Payment status updated successfully'
      }
    } catch (error) {
      Logger.error('Error updating booking status', { data: obj, error: error.message,source });
      return {
        data: null,
        success: false,
        status : 400,
        error: error?.message ? error.message : error,
        message: 'update booking status'
      }
    }
  }
  async processAmount({ userId, payment_id, order_id, error = {}, source }) {
    let paymentUpdateData = {}

    if (error) {
      paymentUpdateData = {
        ...paymentUpdateData,
        payment_id: error?.metadata?.payment_id,
        error_code: error?.code,
        error_details: error?.description,
      }
    }

    // Get order details
    let orderDetails = await razerPay.getOrder(order_id)
    if (!orderDetails.success) return orderDetails

    payment_id = payment_id || error?.metadata?.payment_id

    // Get payment details
    let paymentDetails = await razerPay.getPayment(payment_id)
    if (!paymentDetails.success) return paymentDetails

    // Capture if authorized
    if (paymentDetails?.data?.status === 'authorized') {
      const captureDetails = await razerPay.capturePayment(payment_id, paymentDetails.data.amount)
      if (!captureDetails.success) {
        Logger.error('Payment capture failed', { payment_id, error: captureDetails.error, source })
        return captureDetails
      }

      // Refresh after capture
      paymentDetails = await razerPay.getPayment(payment_id)
      orderDetails = await razerPay.getOrder(order_id)
      if (!paymentDetails.success || !orderDetails.success) {
        Logger.error('Failed to refresh payment/order after capture', { payment_id, order_id, error: captureDetails.error, source })
        return { success: false, status: 400, message: 'Failed to refresh payment/order after capture' }
      }
    }

    const paymentRecord = await PaymentModel.findOne({ where: { order_id, user_id: userId } })
    if (!paymentRecord) {
      Logger.error('Payment record not found', { order_id, user_id: userId,source })
      return { success: false, status: 400, message: 'Payment object not found' }
    }

    // Update payment model
    await paymentRecord.update({
      ...paymentUpdateData,
      payment_id,
      amount_refunded: paymentDetails?.data?.amount_refunded,
      payment_method: paymentDetails?.data?.method,
      error_code: paymentDetails?.data?.error_code,
      error_details: paymentDetails?.data?.error_description,
      payment_gateway_status: paymentDetails?.data?.status,
      payment_order_status: orderDetails?.data?.status,
      payment_gateway_completed_time: Date.now(),
    })

    // Update order model
    const orderRecord = await OrderModel.findOne({ where: { order_id } })
    if (!orderRecord) {
      Logger.error('Order not found during payment update', { order_id ,source})
      return { success: false, status: 400, message: 'Order not found' }
    }

    await orderRecord.update({
      status: statusForOrder[orderDetails?.data?.status] || null,
      payment_id,
      payment_method: paymentDetails?.data?.method
    })

    // Update booking status
    const bookingUpdateResult = await this.updateBookingStatus({
      booking_id: paymentRecord.booking_id,
      status: statusForBooking[paymentDetails?.data?.status] || null,
      payment_plateform_type : paymentDetails?.data?.status == "failed" ? "pay_at_venue" : "razorpay",
      payment_id,
      payment_method: paymentDetails?.data?.method,
      source
    })

    if (!bookingUpdateResult.status) {
      Logger.error('Booking update failed during payment update', {
        payment_id,
        booking_id: paymentRecord.booking_id,
        source
      })
      return bookingUpdateResult
    }
    Logger.info('Payment status updated successfully', {
      payment_id,
      booking_id: paymentRecord.booking_id,
      source
    })
    return {
      success: true,
      status: 200,
      message: 'Payment status updated successfully'
    }
  }
  async proccessPayment({userId, payment_id, order_id, error={}, source}){
    return await this.processAmount({userId, payment_id, order_id, error, source})
  }
  async getOrderData(id){
    return await OrderModel.findOne({where : { razorpay_order_id: id}, raw :true})
  }
}

export default new PaymentStatusService()