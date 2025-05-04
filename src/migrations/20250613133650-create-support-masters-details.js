'use strict';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vmsb_support_masters_details', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      support_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: null,
      },
      email_id: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      mobile_number: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      
      complain_type_id: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      upload_image: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },

      single_day_only: {
        type: Sequelize.INTEGER,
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
      payment_gateway_status: {
        type: Sequelize.ENUM('Inprocess','Canceled','Pending','Failed','Completed','Paid','Created','Authorized','Captured','Refunded','Rejected','Approve'),
        allowNull: true,
        defaultValue: null,
      },
      start_date: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      end_date: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      remarks: {
        type: Sequelize.TEXT,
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
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vmsb_support_masters_details');
  }
};
