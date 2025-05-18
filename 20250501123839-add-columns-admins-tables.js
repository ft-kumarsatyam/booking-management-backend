"use strict";

/** @type {import('sequelize-cli').Migration} */

export async function up(queryInterface, Sequelize) {
  return Promise.all([
    queryInterface.addColumn("admins", "user_level", {
      type: Sequelize.INTEGER,
      defaultValue: 5, // 0: inactive, 1: active, etc.
      allowNull: true,
    }),
    queryInterface.addColumn("admins", "venue_id", {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: null,
    }),
    queryInterface.addColumn("admins", "cluster_id", {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: null,
    }),
    queryInterface.addColumn("admins", "image_url", {
      type: Sequelize.STRING,
      defaultValue: true,
      defaultValue: null,
    }),
    queryInterface.addColumn("vmsb_booking_details", "remark", {
      type: Sequelize.STRING,
      defaultValue: true,
      defaultValue: null,
    })
  ]);
}

export async function down(queryInterface, Sequelize) {
  return queryInterface.dropTable("admins", "user_level");
}
