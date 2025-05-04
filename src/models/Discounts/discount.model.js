import { DataTypes } from "sequelize";
import sequelize from "../../config/database.js";

const Discount = sequelize.define(
  "Discount",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    code_name: {
      allowNull: false,
      type: DataTypes.STRING,
    },
    percentage: {
      allowNull: false,
      type: DataTypes.FLOAT,
    },
  },
  {
    modelName: "Discount",
    tableName: "vmsb_discounts",
    timestamps: true,
  }
);

export default Discount;
