"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("vmsb_discounts", {
    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    code_name: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    percentage: {
      type: Sequelize.FLOAT,
      allowNull: false,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.fn("now"),
    },
    updatedAt: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.fn("now"),
    },
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable("vmsb_discounts");
}
