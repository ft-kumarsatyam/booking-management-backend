// src/models/applicationDetails.js
import { DataTypes } from "sequelize";
import sequelize from "../../config/database.js";

const ApplicationDetails = sequelize.define(
  "vmsb_application_details",
  {
    id: {
      type: DataTypes.INTEGER, // or DataTypes.BIGINT.UNSIGNED if you change your PK later
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    application_id: {
      type: DataTypes.INTEGER, // should match vmsb_discount_applications.id type
      allowNull: true,
    },
    document: {
      type: DataTypes.BIGINT, // should match indivisul_docs.id type
      allowNull: true,
      references: {
        model: "indivisul_docs", // name of Target model
        key: "id", // key in Target model that we're referencing
      },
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
    tableName: "vmsb_application_details",
    timestamps: true,
  }
);

// Associations can be defined after all models are loaded
// Example:
// ApplicationDetails.belongsTo(DiscountApplications, { foreignKey: 'application_id' });
// ApplicationDetails.belongsTo(IndivisulDocs, { foreignKey: 'document' });

export default ApplicationDetails;
