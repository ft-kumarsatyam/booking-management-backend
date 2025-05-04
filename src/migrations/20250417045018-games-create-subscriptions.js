'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('vmsb_subscriptions', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    subscription_plan_type: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    sport_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    session: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    session_details: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    other_descriptions: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    discounts: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0,
    },
    discount_type: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    total_amount: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    },
    subscription_status: {
      type: Sequelize.STRING,
      allowNull: true,
    },
    upload_image_of_plan: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    createdAt: {
      allowNull: true,
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
      allowNull: true,
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable('vmsb_subscriptions');
}

