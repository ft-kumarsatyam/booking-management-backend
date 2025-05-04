'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {

  queryInterface.addColumn('vmsb_booking_details', 'order_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });
  
  queryInterface.addColumn('vmsb_booking_details', 'payment_plateform_type', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });


 queryInterface.addColumn('vmsb_booking_details', 'payment_method', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

 queryInterface.addColumn('vmsb_booking_details', 'payment_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

 

 queryInterface.addColumn('vmsb_booking_details', 'payment_gateway_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

  queryInterface.addColumn('vmsb_booking_details', 'equimpment_data', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });
  queryInterface.addColumn('vmsb_booking_details', 'equimpment_size', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });



 return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  queryInterface.removeColumn('vmsb_booking_details', 'order_id');
  queryInterface.removeColumn('vmsb_booking_details', 'payment_plateform_type');
  queryInterface.removeColumn('vmsb_booking_details', 'payment_method');
  queryInterface.removeColumn('vmsb_booking_details', 'payment_id');
  queryInterface.removeColumn('vmsb_booking_details', 'payment_gateway_id');
  queryInterface.removeColumn('vmsb_booking_details', 'equimpment_data');
  queryInterface.removeColumn('vmsb_booking_details', 'equimpment_size');

  
  return queryInterface;
}
