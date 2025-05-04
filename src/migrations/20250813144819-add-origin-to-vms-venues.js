export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('vms_venues', 'origin', {
    type: Sequelize.STRING(255),
    allowNull: true,
    defaultValue: null
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn('vms_venues', 'origin');
}
