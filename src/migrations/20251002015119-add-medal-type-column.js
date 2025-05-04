export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("vmsb_application_remarks", "medal_type", {
    type: Sequelize.ENUM("Gold", "Silver", "Bronze"),
    allowNull: false,
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("vmsb_application_remarks", "medal_type");

  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_vmsb_application_remarks_medal_type";'
  );
}
