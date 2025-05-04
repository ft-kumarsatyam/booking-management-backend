'use strict';

/** @type {import('sequelize-cli').Migration} */

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vmsb_orders', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      booking_id: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      user_id: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },

      email_id: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      slot_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: null,
      },
      amount: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Amount in paisa (e.g., 50000 = ₹500)',
        defaultValue: null,
      },
      currency: {
        type: Sequelize.STRING(10),
        defaultValue: 'INR',
      },
      receipt_id: {
        type: Sequelize.STRING(100),
        allowNull: true,
        defaultValue: null,
      },
      razorpay_order_id: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: 'Returned from Razorpay',
        defaultValue: null,
      },
      request_details:{
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
      },
      response_details:{
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
      },
      status: {
        type: Sequelize.ENUM('created', 'attempted', 'paid', 'failed', 'refunded'),
        defaultValue: 'created',
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        onUpdate: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vmsb_orders');
  }
};
