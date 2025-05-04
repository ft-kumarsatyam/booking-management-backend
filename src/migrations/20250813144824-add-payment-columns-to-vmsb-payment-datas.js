export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('vmsb_payment_datas', 'gateway_fee', {
    type: Sequelize.INTEGER,
    allowNull: true,
    comment: 'Razorpay fee in paise'
  });

  await queryInterface.addColumn('vmsb_payment_datas', 'gateway_tax', {
    type: Sequelize.INTEGER,
    allowNull: true,
    comment: 'Tax (GST) on Razorpay fee in paise'
  });

  await queryInterface.addColumn('vmsb_payment_datas', 'amount_transferred_to_us', {
    type: Sequelize.INTEGER,
    allowNull: true,
    comment: 'Final settlement amount (paid - fee)'
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn('vmsb_payment_datas', 'amount_transferred_to_us');
  await queryInterface.removeColumn('vmsb_payment_datas', 'gateway_tax');
  await queryInterface.removeColumn('vmsb_payment_datas', 'gateway_fee');
}
