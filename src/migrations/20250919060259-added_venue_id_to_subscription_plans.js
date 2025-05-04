"use strict";

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_subscription_plans", "venue_id", {
    type: Sequelize.INTEGER,
    allowNull: true, // Temporarily allow NULL
    references: {
      model: "vms_venues",
      key: "id",
    },
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
  });

  await queryInterface.changeColumn("vmsb_subscription_plans", "venue_id", {
    type: Sequelize.INTEGER,
    allowNull: false,
    references: {
      model: "vms_venues",
      key: "id",
    },
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
  });
}

export async function down(queryInterface, Sequelize) {
await queryInterface.removeColumn('vmsb_subscription_plans', 'venue_id');}
