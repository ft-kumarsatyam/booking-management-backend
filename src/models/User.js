import { Sequelize, DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js'; // Adjust path as needed

class User extends Model {
  static associate(models) {
    // Define associations here (if needed)
  }
}

User.init(
  {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
  },
  {
    sequelize,
    modelName: 'User',
    timestamps: true, // Enables createdAt & updatedAt fields
  }
);

export default User;














