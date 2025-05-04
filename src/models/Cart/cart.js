import { Sequelize, DataTypes, Model } from "sequelize";
import sequelize from "../../config/database.js";

const Cart = sequelize.define(
  "Cart",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    modelName: "Cart",
    tableName: "vmsb_cart",
    timestamps: true,
  }
);

export default Cart;
