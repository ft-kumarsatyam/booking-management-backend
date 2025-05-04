'use strict';
/** @type {import('sequelize-cli').Migration} */

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('vmsb_banners', {
    id: {
      type: Sequelize.BIGINT,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    title: {
      type: Sequelize.STRING(255),
      allowNull: false,
      collate: 'utf8mb4_unicode_ci',
    },
    image_url: {
      type: Sequelize.STRING(255),
      allowNull: false,
      collate: 'utf8mb4_unicode_ci',
    },
    number: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    clickable: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    is_active: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    link: {
      type: Sequelize.STRING(255),
      allowNull: true,
      collate: 'utf8mb4_unicode_ci',
    },
  }, {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    engine: 'InnoDB',
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable('vmsb_banners');
}