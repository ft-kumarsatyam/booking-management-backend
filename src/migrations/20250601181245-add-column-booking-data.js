'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {

 queryInterface.addColumn('vmsb_booking_details', 'booking_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

 queryInterface.addColumn('vmsb_booking_details', 'remark', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

  queryInterface.addColumn('vmsb_booking_details', 'slot_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });


 queryInterface.addColumn('vmsb_booking_details', 'is_status', {
    type: Sequelize.BOOLEAN,
    allowNull: true,
    defaultValue: true,
  });


 return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  queryInterface.removeColumn('vmsb_booking_details', 'booking_id');
  queryInterface.removeColumn('vmsb_booking_details', 'remark');
  queryInterface.removeColumn('vmsb_booking_details', 'slot_id');
  queryInterface.removeColumn('vmsb_booking_details', 'is_status');
  
  return queryInterface;
}
