'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  queryInterface.addColumn('vmsb_slots', 'booking_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

 return queryInterface;
}

export async function down(queryInterface, Sequelize) {
 return queryInterface.removeColumn('vmsb_slots', 'booking_id');
}