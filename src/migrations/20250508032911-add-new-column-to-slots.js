'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {

  queryInterface.addColumn('vmsb_slots', 'remarks', {
    type: Sequelize.TEXT,
    allowNull: true,
    defaultValue: null,
  });


  return queryInterface;
}

export async function down(queryInterface, Sequelize) {
    queryInterface.removeColumn('vmsb_slots', 'remarks');
    
   return queryInterface;
}
