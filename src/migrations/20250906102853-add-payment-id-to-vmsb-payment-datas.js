"use strict";

/** @type {import('sequelize-cli').Migration} */

export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_payment_datas", "payment_id", {
    type: Sequelize.STRING, // or Sequelize.INTEGER if you want it numeric
    allowNull: true,
    after: "id", // optional: place column after "id"
  });
}
export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_payment_datas", "payment_id");
}
