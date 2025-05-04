"use strict";
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("indivisul_profiles", "player_type", {
    type: Sequelize.INTEGER,
    allowNull: true,
    references: {
      model: "vmsb_discounts",
      key: "id",
    },
    onUpdate: "CASCADE",
    onDelete: "SET NULL",
  });

  await queryInterface.sequelize.query(
    `UPDATE indivisul_profiles SET player_type = 1 WHERE player_type IS NULL`
  );
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("indivisul_profiles", "player_type");
}
