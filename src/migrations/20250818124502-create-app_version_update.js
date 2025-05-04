'use strict';

/** @type {import('sequelize-cli').Migration} */

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('attendence_version_update', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER
    },
    app: {
      type: Sequelize.STRING(50),
      allowNull: false,
      comment: 'Name of the application'
    },
    ios: {
      type: Sequelize.STRING(10),
      allowNull: true,
      defaultValue: null
    },
    android: {
      type: Sequelize.STRING(10),
      allowNull: true,
      defaultValue: null
    }
  }, {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    engine: 'InnoDB'
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable('attendence_version_update');
}

