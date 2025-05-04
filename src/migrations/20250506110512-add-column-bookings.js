"use strict";

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_booking_details", "user_id", {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  await queryInterface.addColumn("vmsb_booking_details", "booking_time", {
    type: Sequelize.DATE,
    allowNull: true,
    defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
  });

  await queryInterface.addColumn("vmsb_booking_details", "booking_status", {
    type: Sequelize.ENUM(
      "Inprocess",
      "Canceled",
      "Pending",
      "Failed",
      "Completed",
      "Verified"
    ),
    allowNull: true,
    defaultValue: null,
  });

  return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_booking_details", "user_id");
  await queryInterface.removeColumn("vmsb_booking_details", "booking_time");
  await queryInterface.removeColumn("vmsb_booking_details", "booking_status");
  return queryInterface;
}
