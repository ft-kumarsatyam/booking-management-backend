import { DataTypes } from "sequelize";
import sequelize from "../../config/database.js";

const SubscriptionPlan = sequelize.define(
  "vmsb_subscription_plans",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    duration_months: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    price: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0
    },
    facility_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "vms_facilities",
        key: "id",
      },
    },
    venue_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "vms_venues",
        key: "id",
      },
    },
    zone_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "vms_zones",
        key: "id",
      },
    },
    cluster_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "vms_clusters",
        key: "id",
      },
    },
  },
  {
    tableName: "vmsb_subscription_plans",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default SubscriptionPlan;