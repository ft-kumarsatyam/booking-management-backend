'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {

  queryInterface.addColumn('vmsb_slots', 'is_deleted', {
    type: Sequelize.ENUM('0', '1'),
    allowNull: true,
    defaultValue: null,
  });


  return queryInterface;
}

export async function down(queryInterface, Sequelize) {
    queryInterface.removeColumn('vmsb_slots', 'is_deleted');
    
   return queryInterface;
}