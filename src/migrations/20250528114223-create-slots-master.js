'use strict';

/** @type {import('sequelize-cli').Migration} */
// migrations/XXXX-create-vmsb_slots.js
import { DataTypes } from 'sequelize';

/** @type {import('sequelize').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('vmsb_master_slots', {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    sport_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    slot_created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    slot_name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    cluster_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    venue_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    zone_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    facility_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    slot_to_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    slot_from_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    slot_from_time: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    slot_to_time: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    slot_duration_time: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    slot_duration_time_type: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    slot_status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
    },
    total_slot: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    ammount: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    is_deleted: {
      type: DataTypes.ENUM('0', '1'),
      allowNull: true,
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    start_time: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    end_time: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    slot_start_time: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    slot_end_time: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    booking_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable('vmsb_slots');
}
