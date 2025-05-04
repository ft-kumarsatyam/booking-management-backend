"use strict";

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_slots", "slot_capacity", {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 0,
  });
  await queryInterface.addColumn("vmsb_slots", "admin_slot_capacity", {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 0,
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_slots", "slot_capacity");
  await queryInterface.removeColumn("vmsb_slots", "admin_slot_capacity");
}
