'use strict';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vmsb_support_masters', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      support_type_name:{
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      support_type:{
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: null,
      },
      description:{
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
    await queryInterface.dropTable('vmsb_support_masters');
  }
};
