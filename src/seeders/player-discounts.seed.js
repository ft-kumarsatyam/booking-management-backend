"use strict";

export async function up(queryInterface, Sequelize) {
  await queryInterface.bulkInsert("vmsb_discounts", [
    {
      code_name: "Other",
      percentage: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      code_name: "State Player",
      percentage: 75,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      code_name: "National Player",
      percentage: 100,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      code_name: "International Player",
      percentage: 100,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.bulkDelete("vmsb_discounts", null, {});
}
