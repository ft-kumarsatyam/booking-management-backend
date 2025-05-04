'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
    queryInterface.addColumn('vmsb_slots', 'start_date', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

    queryInterface.addColumn('vmsb_slots', 'end_date', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  queryInterface.addColumn('vmsb_slots', 'slot_master_id', {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: null,
  });

  queryInterface.addColumn('vmsb_master_slots', 'start_date', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });
  queryInterface.addColumn('vmsb_master_slots', 'end_date', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

 return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  queryInterface.removeColumn('vmsb_slots', 'start_date');
  queryInterface.removeColumn('vmsb_slots', 'end_date');
  queryInterface.removeColumn('vmsb_slots', 'slot_master_id');
  queryInterface.removeColumn('vmsb_master_slots', 'start_date');
  queryInterface.removeColumn('vmsb_master_slots', 'end_date');
  return queryInterface;
}



