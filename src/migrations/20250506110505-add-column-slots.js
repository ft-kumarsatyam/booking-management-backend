'use strict';

/** @type {import('sequelize-cli').Migration} */

export async function up(queryInterface, Sequelize) {
  return queryInterface.addColumn('vmsb_slots', 'ammount', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });
}

export async function down(queryInterface, Sequelize) {
  return queryInterface.removeColumn('vmsb_slots', 'ammount');
}

