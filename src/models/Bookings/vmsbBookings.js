import { Sequelize, DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database.js'; // Adjust path as needed

const VmsbBookingDetail = sequelize.define('VmsbBookingDetail', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  booking_id:{
    type: DataTypes.STRING,
    allowNull: true
  },
  booking_invoice_url:{
    type: DataTypes.STRING
  },
  slot_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  sport_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  slot_created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  slot_name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  cluster_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  venue_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  zone_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  facility_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  slot_to_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  slot_from_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  slot_to_time: {
    type: DataTypes.STRING,
    allowNull: true
  },
  slot_from_time: {
    type: DataTypes.STRING,
    allowNull: true
  },
  slot_duration_time: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  slot_duration_time_type: {
    type: DataTypes.STRING,
    allowNull: true
  },
  slot_status: {
    type: DataTypes.STRING,
    allowNull: true
  },
  total_slot: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  user_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  booking_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  is_deleted: {
    type: DataTypes.ENUM('0', '1'),
    allowNull: true
  },
  email_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  booking_status: {
    type: DataTypes.ENUM('Inprocess', 'Canceled', 'Pending', 'Failed', 'Completed','Rejected', 'Verified'),
    allowNull: true
  },
  contact_no: {
    type: DataTypes.STRING,
    allowNull: true
  },
  address: {
    type: DataTypes.STRING,
    allowNull: true
  },
  pincode: {
    type: DataTypes.STRING,
    allowNull: true
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  lat: {
    type: DataTypes.STRING,
    allowNull: true
  },
  lang: {
    type: DataTypes.STRING,
    allowNull: true
  },
  participants: {
    type: DataTypes.STRING,
    allowNull: true
  },
  total_ammount: {
    type: DataTypes.STRING,
    allowNull: true
  },
  qr_code_link :{
    type: DataTypes.STRING,
    allowNull: true
  },
  is_status: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: true
  },
  order_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  payment_plateform_type: {
    type: DataTypes.STRING,
    allowNull: true
  },
  payment_method: {
    type: DataTypes.STRING,
    allowNull: true
  },
  payment_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  equimpment_size: {
    type: DataTypes.STRING,
    allowNull: true
  },
  equimpment_data: {
    type: DataTypes.STRING,
    allowNull: true
  },
  payment_gateway_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  remark:{
    type: DataTypes.STRING,
    allowNull: true
  },
  remark_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  notes: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Stores booking details like booking_id, user_id, email and booking_unique_id'
  },
  subscription_plan:{
    type: DataTypes.INTEGER,
    allowNull: false,
    references:{
      model: "vmsb_subscription_plans",
      key: "id",
      onUpdate: "CASCADE",
      onDelete: "SET NULL"
      
    }
  },
  applied_discount:{
    type: DataTypes.FLOAT,
    allowNull: true
  },
  discount_amount:{
    type: DataTypes.FLOAT,
    allowNull: true
  }
}, {
  modelName: 'vmsbBookings',
  tableName: 'vmsb_booking_details',
  timestamps: true
});

export default VmsbBookingDetail;
