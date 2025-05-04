'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('vmsb_master_slots', 'slot_capacity', {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0,
  });
  await queryInterface.addColumn('vmsb_master_slots', 'admin_slot_capacity', {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 0,
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn('vmsb_master_slots', 'slot_capacity');
  await queryInterface.removeColumn('vmsb_master_slots', 'admin_slot_capacity');

  
}