'use strict';
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_orders", "order_id", {
    type: Sequelize.STRING,
    allowNull: true,
    after: "id", // optional: place after id
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_orders", "order_id");
}
