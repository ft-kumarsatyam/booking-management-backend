'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('vms_facilities', 'facility_status', {
   type: Sequelize.BOOLEAN,
   allowNull: true,
   defaultValue: true,
 });

  await queryInterface.addColumn('vms_zones', 'zone_status', {
   type: Sequelize.BOOLEAN,
   allowNull: true,
   defaultValue: true,
 });

 return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn('vms_facilities', 'facility_status');
  await queryInterface.removeColumn('vms_zones', 'zone_status');
  return queryInterface;
}
