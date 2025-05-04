import { Model, DataTypes } from 'sequelize';
import sequelize from '../../config/database.js';

class Account extends Model {}

Account.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    account_id: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    type: {
        type: DataTypes.STRING,
        allowNull: true
    },
    status: {
        type: DataTypes.STRING,
        allowNull: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true
    },
    profile: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: {
            category: null,
            subcategory: null,
            addresses: []
        }
    },
    notes: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: []
    },
    created_at: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    business_type: {
        type: DataTypes.STRING,
        allowNull: true
    },
    legal_business_name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    customer_facing_business_name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    createdAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW
    },
    updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW
    }
}, {
    sequelize,
    modelName: 'Account',
    tableName: 'vmsb_accounts',
    timestamps: true
});

export default Account;
