'use strict';

 export async function up(queryInterface, Sequelize) {
    // Modify the 'payment_gateway_status' ENUM field to have new possible values
    await queryInterface.changeColumn('vmsb_payment_datas', 'payment_gateway_status', {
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
      allowNull: true,
      defaultValue: null,
    });

    // Modify the 'payment_order_status' ENUM field to have new possible values
    await queryInterface.changeColumn('vmsb_payment_datas', 'payment_order_status', {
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
      allowNull: true,
      defaultValue: null,
    });
  }

  export async function down(queryInterface, Sequelize) {
    // Rollback to the previous ENUM values if you need to revert the migration
    await queryInterface.changeColumn('vmsb_payment_datas', 'payment_gateway_status', {
      type: Sequelize.ENUM('NEW', 'PENDING_VBV', 'CHARGED'), // Revert to old values or the previous state
      allowNull: true,
      defaultValue: null,
    });

    await queryInterface.changeColumn('vmsb_payment_datas', 'payment_order_status', {
      type: Sequelize.ENUM('NEW', 'PENDING_VBV', 'CHARGED'), // Revert to old values or the previous state
      allowNull: true,
      defaultValue: null,
    });
  }
