"use strict";

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("vmsb_booking_details", {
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

      slot_to_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },

      slot_from_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },

      slot_duration_time: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      slot_duration_time_type: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      slot_status: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      total_slot: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      is_status: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("vmsb_booking_details");
  },
};
