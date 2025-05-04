"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_booking_details", "applied_discount", {
    type: Sequelize.STRING,
    allowNull: true,
    comment: "Stores applied discount code or description",
  });

  await queryInterface.addColumn("vmsb_booking_details", "discount_amount", {
    type: Sequelize.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.0,
    comment: "Stores the discount amount applied to the booking",
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_booking_details", "discount_amount");
  await queryInterface.removeColumn("vmsb_booking_details", "applied_discount");
}
