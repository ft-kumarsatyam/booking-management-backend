import { Sequelize, DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database.js'; // Adjust path as needed

class Subscription extends Model {
  static associate(models) {
    // Define associations here (if needed)
  }
}

Subscription.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  subscription_plan_type: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  sport_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  other_descriptions: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  discounts: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0,
  },
  discount_type: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  subscription_status: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  upload_image_of_plan: {
    type: DataTypes.TEXT,
    allowNull: true,
  }
}, {
  sequelize,
  modelName: 'Subscription',
  tableName: 'vmsb_subscriptions',
  timestamps: true,
});


export default Subscription;














