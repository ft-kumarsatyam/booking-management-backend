  "use strict";

  /** @type {import('sequelize-cli').Migration} */
  export async function up(queryInterface, Sequelize) {
    await queryInterface.createTable("vmsb_application_remarks", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      application_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "vmsb_application_details",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      application_detail_id: {
        allowNull: true,
        type: Sequelize.INTEGER,
        references: {
          model: "vmsb_application_details",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      remark: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      application_status: {
        allowNull: false,
        type: Sequelize.ENUM("pending", "approved", "rejected", "reopened"),
        defaultValue: "pending",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
      },
    });
  }

  export async function down(queryInterface, Sequelize) {
    await queryInterface.dropTable("vmsb_application_remarks");
  }
