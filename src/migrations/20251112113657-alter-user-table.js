'use strict';

/** @type {import('sequelize-cli').Migration} */
export async function up(queryInterface, Sequelize) {
  // Add `user_level` column
  await queryInterface.addColumn('users', 'user_level', {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: 5,
  });

  // Add `permission` column
  // await queryInterface.addColumn('users', 'permission', {
  //   type: Sequelize.STRING(1500),
  //   allowNull: true,
  // });
}

export async function down(queryInterface, Sequelize) {
  // Remove both columns if rolled back
  await queryInterface.removeColumn('users', 'user_level');
  // await queryInterface.removeColumn('users', 'permission');
}
