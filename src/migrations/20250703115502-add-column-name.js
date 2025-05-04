"use strict";

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  queryInterface.addColumn("users", "is_deleted", {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });

  await queryInterface.addColumn("vms_zones", "zone_radius", {
    type: Sequelize.FLOAT,
    allowNull: true,
    defaultValue: null,
  });

  await queryInterface.addColumn("vmsb_orders", "payment_order_status", {
    type: Sequelize.ENUM("created", "attempted", "paid"),
    allowNull: true,
    defaultValue: null,
  });

  return;
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("users", "is_deleted");
  await queryInterface.removeColumn("vms_zones", "zone_radius");
  await queryInterface.removeColumn("vmsb_orders", "payment_order_status");
  return queryInterface;
}
// This migration adds two new columns to the 'vmsb_support_masters_details' table:
// 1. `complaint_type_name`: A string column that can be null and has a default value of null.
// 2. `full_name`: A string column that can also be null and has a default value of null.
// The `up` function defines the changes to be applied, while the `down` function defines how to revert those changes by removing the added columns.
// This migration is useful for enhancing the support master details with additional information about the complaint type and the full name
