'use strict';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vmsb_payment_bookings_logs', {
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
      payment_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      transaction_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      
      payment_status: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      is_deleted:{
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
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
    await queryInterface.dropTable('vmsb_payment_bookings_logs');
  }
};
