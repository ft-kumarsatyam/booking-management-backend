import { Sequelize, DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database.js'; // Adjust path as needed

class vmsbMasterSlots extends Model {
  static associate(models) {
    // Define associations here (if needed)
  }
}

vmsbMasterSlots.init({
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    sport_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    slot_created_by: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    slot_name: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    cluster_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    venue_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    zone_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    facility_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    slot_to_date: {
      type: Sequelize.DATEONLY,
      allowNull: true,
    },
    slot_from_date: {
      type: Sequelize.DATEONLY,
      allowNull: true,
    },
    slot_from_time: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    slot_to_time: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    slot_duration_time: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    slot_duration_time_type: {
      type: Sequelize.STRING, // e.g., "minutes", "hours"
      allowNull: true,
    },
    slot_status: {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    },
    total_slot: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    ammount :{
      type:Sequelize.STRING,
      allowNull: true,
    },
    is_deleted: {
      type: DataTypes.ENUM('0', '1'),
      allowNull: true,
    },
    remarks: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    start_time: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    end_time: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    booking_id: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    start_date: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    end_date: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    slot_capacity: {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    admin_slot_capacity: {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: 0,
    }
}, {
  sequelize,
  modelName: 'vmsbMasterSlots',
  tableName: 'vmsb_master_slots',
  timestamps: true,
});


export default vmsbMasterSlots;














