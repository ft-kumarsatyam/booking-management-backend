export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('vmsb_accounts', {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    account_id: {
      type: Sequelize.STRING(255),
      allowNull: false,
      unique: true
    },
    type: {
      type: Sequelize.STRING(255),
      allowNull: false
    },
    status: {
      type: Sequelize.STRING(255),
      allowNull: false
    },
    email: {
      type: Sequelize.STRING(255),
      allowNull: false
    },
    profile: {
      type: Sequelize.JSON,
      allowNull: true
    },
    notes: {
      type: Sequelize.JSON,
      allowNull: true
    },
    created_at: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    business_type: {
      type: Sequelize.STRING(255),
      allowNull: false
    },
    legal_business_name: {
      type: Sequelize.STRING(255),
      allowNull: false
    },
    customer_facing_business_name: {
      type: Sequelize.STRING(255),
      allowNull: false
    },
    createdAt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    },
    updatedAt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
    }
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable('vmsb_accounts');
}
