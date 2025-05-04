'use strict';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vmsb_payment_datas', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      payment_plateform_type: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      booking_unique_id: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      booking_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: null,
      },
      payment_method: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      payment_gateway_id: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },

      order_id: {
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
      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: null,
      },
      transaction_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: null,
      },
      payment_order_status: {
        type: Sequelize.ENUM('created','attempted','paid'),
        allowNull: true,
        defaultValue: null,
      },
      payment_gateway_status: {
        type: Sequelize.ENUM('Inprocess','Canceled','Pending','Failed','Completed','Paid','Created','Authorized','Captured','Refunded','Rejected'),
        allowNull: true,
        defaultValue: null,
      },
      payment_gateway_created_time:{
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: null,
      },
      is_capture : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true,
      },
      amount: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      amount_refunded: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      refund_status: {
        type: Sequelize.ENUM('partial','full'),
        allowNull: true,
        defaultValue: null,
      },
      is_deleted:{
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      is_status : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true,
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
      cart_details: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      upi_details: {
        type: Sequelize.STRING,
        allowNull: true,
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
      remarks:{
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
      },
      error_code:{
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
      },
      error_details:{
        type: Sequelize.TEXT,
        allowNull: true,
        defaultValue: null,
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vmsb_payment_datas');
  }
};
