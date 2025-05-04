"use strict";

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_booking_details", "is_expired", {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false, // default: not expired
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_booking_details", "is_expired");
}
