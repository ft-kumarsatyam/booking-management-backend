"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_booking_details", "subscription_plan", {
    type: Sequelize.INTEGER,
    allowNull: true, 
    references: {
      model: "vmsb_subscription_plans", 
      key: "id",
    },
    onUpdate: "CASCADE", 
    onDelete: "SET NULL",
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn(
    "vmsb_booking_details",
    "subscription_plan"
  );
}
