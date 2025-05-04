"use strict";

/** @type {import('sequelize-cli').Migration} */

export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("admins", "created_by", {
    type: Sequelize.INTEGER,
    defaultValue: true, // 0: inactive, 1: active, etc.
    allowNull: null,
  });
  await queryInterface.addColumn("admins", "venue_id", {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: null,
  });
  await queryInterface.addColumn("admins", "cluster_id", {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: null,
  });
  await queryInterface.addColumn("admins", "image_url", {
    type: Sequelize.STRING,
    defaultValue: true,
    defaultValue: null,
  });

  return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("admins", "created_by");
  await queryInterface.removeColumn("admins", "user_level");
  await queryInterface.removeColumn("admins", "venue_id");
  await queryInterface.removeColumn("admins", "cluster_id");
  await queryInterface.removeColumn("admins", "image_url");
  return queryInterface;
}
