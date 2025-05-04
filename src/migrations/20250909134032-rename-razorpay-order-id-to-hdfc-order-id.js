"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.renameColumn(
    "vmsb_orders",
    "razorpay_order_id",
    "hdfc_order_id"
  );
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.renameColumn(
    "vmsb_orders",
    "hdfc_order_id",
    "razorpay_order_id"
  );
}
