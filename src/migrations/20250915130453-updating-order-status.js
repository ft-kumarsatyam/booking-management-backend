"use strict";
export  async function up(queryInterface, Sequelize) {
  // Update the 'status' column to match the new ENUM values
  await queryInterface.changeColumn("vmsb_orders", "status", {
    type: Sequelize.ENUM(
      "NEW",
      "PENDING_VBV",
      "CHARGED",
      "AUTHORIZED",
      "JUSPAY_DECLINED",
      "AUTHENTICATION_FAILED",
      "AUTHORIZATION_FAILED",
      "AUTHORIZING",
      "VOIDED",
      "VOID_INITIATED",
      "VOID_FAILED",
      "STARTED",
      "AUTO_REFUNDED",
      "CAPTURE_INITIATED",
      "CAPTURE_FAILED"
    ),
    defaultValue: "NEW", // You can change the default value to 'NEW' or as needed
  });
};

export  async function down (queryInterface, Sequelize) {
  // Revert the 'status' column back to the previous ENUM values, or remove it if necessary
  await queryInterface.changeColumn("vmsb_orders", "status", {
    type: Sequelize.ENUM("created", "attempted", "paid", "failed", "refunded"), // Revert to the previous state
    defaultValue: "created", // or whatever the old default was
  });
};
