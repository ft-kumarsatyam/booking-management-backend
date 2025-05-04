'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {

  queryInterface.addColumn('vmsb_support_masters_details', 'complaint_type_name', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });
  
  queryInterface.addColumn('vmsb_support_masters_details', 'full_name', {
   type: Sequelize.STRING,
   allowNull: true,
   defaultValue: null,
 });




 return queryInterface;
}

export async function down(queryInterface, Sequelize) {
  queryInterface.removeColumn('vmsb_support_masters_details', 'complaint_type_name');
  queryInterface.removeColumn('vmsb_support_masters_details', 'full_name');
  

  
  return queryInterface;
}
