import { Model, DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

class PaymentData extends Model {}

PaymentData.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    payment_plateform_type: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    booking_unique_id: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    booking_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
    },
    payment_method: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    payment_gateway_id: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
    },
    user_id: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    email_id: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    slot_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
    },
    payment_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
    },
    transaction_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
    },
    payment_gateway_status: {
        type: DataTypes.ENUM('Inprocess','Canceled','Pending','Failed','Completed','Paid','Created','Authorized','Captured','Refunded','Rejected'),
        allowNull: true,
        defaultValue: null,
    },
    payment_gateway_created_time: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
    },
    is_capture: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true,
    },
    amount: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    amount_refunded: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    refund_status: {
        type: DataTypes.ENUM('partial','full'),
        allowNull: true,
        defaultValue: null,
    },
    is_deleted: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    is_status: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true,
    },
    createdAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
    },
    updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
    },
    cart_details: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    upi_details: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    request_details: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
    },
    response_details: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
    },
    remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
    },
    payment_order_status: {
        type: DataTypes.ENUM("NEW",
      "PENDING_VBV",
      "CHARGED",
      "AUTHORIZED",
      "JUSPAY_DECLINED",
      "AUTHENTICATION_FAILED",
      "AUTHORIZATION_FAILED",
      "AUTHORIZING",
      "VOIDED",
      "VOID_INITIATED",
      "VOID_FAILED",
      "STARTED",
      "AUTO_REFUNDED",
      "CAPTURE_INITIATED",
      "CAPTURE_FAILED"),
        allowNull: true,
        defaultValue: null 
    },
    error_code: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    error_details: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
    },
    gateway_fee: {
        type: DataTypes.INTEGER, // store in paise for accuracy
        allowNull: true,
        defaultValue: null,
        comment: 'HDFC fee in paise',
    },
    gateway_tax: {
        type: DataTypes.INTEGER, // store in paise
        allowNull: true,
        defaultValue: null,
        comment: 'Tax (GST) on HDFC fee in paise',
    },
    amount_transferred_to_us: {
        type: DataTypes.INTEGER, // store in paise
        allowNull: true,
        defaultValue: null,
        comment: 'Final settlement amount (paid - fee)',
    },

}, {
    sequelize,
    modelName: 'PaymentData',
    tableName: 'vmsb_payment_datas',
    // timestamps: true
});



// don't not update the amount from the from the order/payment

// order details of user
// add order detials keys 


// payment data from the other api
// add keey into this model
// add status only to the model
export default PaymentData;
