"use strict";

/** @type {import('sequelize-cli').Migration} */

export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_subscription_plans", "venue_id", {
    type: Sequelize.INTEGER,
    allowNull: true,
    references: {
      model: "vms_venues",
      key: "id",
    },
  });

  await queryInterface.addColumn("vmsb_subscription_plans", "zone_id", {
    type: Sequelize.INTEGER,
    allowNull: true,
    references: {
      model: "vms_zones",
      key: "id",
    },
  });

  await queryInterface.addColumn("vmsb_subscription_plans", "cluster_id", {
    type: Sequelize.INTEGER,
    allowNull: true,
    references: {
      model: "vms_clusters",
      key: "id",
    },
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_subscription_plans", "venue_id");
  await queryInterface.removeColumn("vmsb_subscription_plans", "zone_id");
  await queryInterface.removeColumn("vmsb_subscription_plans", "cluster_id");
}
