export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn(
    "vmsb_application_remarks",
    "applied_for",
    {
      type: Sequelize.STRING,
      allowNull: false, // or false if required
    }
  );
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn(
    "vmsb_application_remarks",
    "applied_for"
  );
}
