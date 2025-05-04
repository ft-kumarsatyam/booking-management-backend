'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('vms_clusters', 'cluster_status', {
   type: Sequelize.BOOLEAN,
   allowNull: true,
   defaultValue: true,
 });

  await queryInterface.addColumn('vms_venues', 'venue_status', {
   type: Sequelize.BOOLEAN,
   allowNull: true,
   defaultValue: true,
 });

 await queryInterface.addColumn('vmsb_booking_details', 'booking_invoice_url', {
   type: Sequelize.TEXT,
   allowNull: true,
   defaultValue: false,
 });

 await queryInterface.addColumn('vmsb_booking_details', 'qr_code_link', {
   type: Sequelize.TEXT,
   allowNull: true,
   defaultValue: false,
 });


 await queryInterface.addColumn('vmsb_booking_details', 'booking_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

 await queryInterface.addColumn('vmsb_booking_details', 'remark', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });

  await queryInterface.addColumn('vmsb_booking_details', 'slot_id', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });


 await queryInterface.addColumn('vmsb_slots', 'is_status', {
    type: Sequelize.BOOLEAN,
    allowNull: true,
    defaultValue: true,
  });


 return queryInterface;
}

export async function down(queryInterface, Sequelize) {
 await queryInterface.removeColumn('vms_clusters', 'cluster_status');
 await queryInterface.removeColumn('vms_venues', 'venue_status');
 await queryInterface.removeColumn('vmsb_booking_details', 'booking_invoice_url');
 await queryInterface.removeColumn('vmsb_booking_details', 'booking_qr_url');
 await queryInterface.removeColumn('vmsb_booking_details', 'qr_code_link');
 await queryInterface.removeColumn('vmsb_booking_details', 'booking_id');

 await queryInterface.removeColumn('vmsb_booking_details', 'remark');
 await queryInterface.removeColumn('vmsb_booking_details', 'slot_id');
 await queryInterface.removeColumn('vmsb_booking_details', 'is_status');
  
  return queryInterface;
}
