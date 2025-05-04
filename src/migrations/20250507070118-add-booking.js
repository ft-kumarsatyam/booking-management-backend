'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {

  queryInterface.addColumn('vmsb_booking_details', 'is_deleted', {
     type: Sequelize.ENUM('0', '1'),
     allowNull: true,
     defaultValue: null,
   });

  queryInterface.addColumn('vmsb_booking_details', 'email_id', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });
  queryInterface.addColumn('vmsb_booking_details', 'contact_no', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });
  queryInterface.addColumn('vmsb_booking_details', 'address', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });
  queryInterface.addColumn('vmsb_booking_details', 'pincode', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  queryInterface.addColumn('vmsb_booking_details', 'location', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  queryInterface.addColumn('vmsb_booking_details', 'lat', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  queryInterface.addColumn('vmsb_booking_details', 'lang', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  queryInterface.addColumn('vmsb_booking_details', 'participants', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  queryInterface.addColumn('vmsb_booking_details', 'total_ammount', {
    type: Sequelize.STRING,
    allowNull: true,
    defaultValue: null,
  });

  return queryInterface;
}

export async function down(queryInterface, Sequelize) {
    queryInterface.removeColumn('vmsb_booking_details', 'is_deleted');
    // queryInterface.removeColumn('vmsb_booking_details', 'booking_status');

    queryInterface.removeColumn('vmsb_booking_details', 'email_id');
    queryInterface.removeColumn('vmsb_booking_details', 'contact_no');
    queryInterface.removeColumn('vmsb_booking_details', 'address');
    queryInterface.removeColumn('vmsb_booking_details', 'pincode');
    queryInterface.removeColumn('vmsb_booking_details', 'location');
    queryInterface.removeColumn('vmsb_booking_details', 'lat');
    queryInterface.removeColumn('vmsb_booking_details', 'lang');

    queryInterface.removeColumn('vmsb_booking_details', 'participants');
    queryInterface.removeColumn('vmsb_booking_details', 'total_ammount');
    
   return queryInterface;
}

