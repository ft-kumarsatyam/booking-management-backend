import { Sequelize, DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database.js';

const Banner = sequelize.define('Banner', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  image_url: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  number: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  clickable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false,
  },
  link: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
}, {
  modelName: 'Banner',
  tableName: 'vmsb_banners',
  timestamps: true
});

export default Banner;
