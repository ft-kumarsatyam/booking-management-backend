'use strict';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vmsb_payments', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      booking_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      slot_id: {
        type: Sequelize.INTEGER,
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
      facilities_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      zone_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      ammount: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      currency: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      transaction_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      payment_method: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      payment_status: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      gateway_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      paid_at: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      payment_datetime: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      refund_status: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vmsb_slots');
  }
};