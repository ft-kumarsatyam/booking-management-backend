// src/models/applicationRemarks.js
import { DataTypes } from "sequelize";
import sequelize from "../../config/database.js";

const ApplicationRemarks = sequelize.define(
  "vmsb_application_remarks",
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    application_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    application_detail_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    remark: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    application_status: {
      type: DataTypes.ENUM("pending", "approved", "rejected", "reopened"),
      allowNull: false,
      defaultValue: "pending",
    },
    applied_for: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    medal_type: {
      type: DataTypes.ENUM("Gold", "Silver", "Bronze"),
      allowNull: false,
      defaultValue: "Gold",
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "vmsb_application_remarks",
    timestamps: true,
  }
);

// You can set up associations once all models are loaded, for example:
// ApplicationRemarks.belongsTo(ApplicationDetails, { foreignKey: 'application_id' });
// ApplicationRemarks.belongsTo(ApplicationDetails, { foreignKey: 'application_detail_id' });

export default ApplicationRemarks;
