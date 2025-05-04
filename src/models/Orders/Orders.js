import { Sequelize, DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database.js'; // Adjust path as needed
import { t } from 'i18next';

class Orders extends Model {
  static associate(models) {
    // Define associations here (if needed)
  }
}

Orders.init({
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    order_id : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    booking_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    user_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    slot_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    amount: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Amount in paisa (e.g., 50000 = ₹500)',
    },
    currency: {
      type: DataTypes.STRING(10),
      defaultValue: 'INR',
    },
    receipt_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    hdfc_order_id: {  // Updated column name here
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'Returned from HDFC'
    },
    request_details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    response_details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM( "NEW",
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
      defaultValue: 'created',
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    }
  }, {
  sequelize,
  modelName: 'vmsbOrders',
  tableName: 'vmsb_orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Orders;
