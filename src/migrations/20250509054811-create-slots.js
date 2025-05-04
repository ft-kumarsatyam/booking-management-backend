'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
   queryInterface.addColumn('vmsb_slots', 'start_time', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: true,
  });

  queryInterface.addColumn('vmsb_slots', 'end_time', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: true,
  });

  return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  return queryInterface.removeColumn('vmsb_slots', 'start_time','end_time');
}
