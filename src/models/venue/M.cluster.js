import { DataTypes } from "sequelize";
import sequelize from '../../config/database.js';

const Cluster = sequelize.define(
  "vms_clusters",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    cluster_code: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cluster_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    cluster_description: {
      type: DataTypes.TEXT
    },
    geofencing_type: {
      type: DataTypes.ENUM('Polygon', 'Radius'),
      allowNull:null,
    },
    coordinates: {
      type: DataTypes.JSON,
      allowNull: true
    },
    image_url: {
      type: DataTypes.STRING
    },
    cluster_radius: {
      type: DataTypes.FLOAT
    },
    supervisor_name: {
      type: DataTypes.STRING
    },
    supervisor_contact: {
      type: DataTypes.STRING
    },
    supervisor_email: {
      type: DataTypes.STRING,
    },
    supervisor_id: {
      type: DataTypes.INTEGER,
      // references: {
      // model: 'vms_venues',
      // key: 'id'
      // }
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'admins',
        key: 'id'
      },
    },
    assigned_to: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'admins',
        key: 'id'
      },
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    cluster_status: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
  },
  {
    sequelize,
    modelName: 'Cluster',
    tableName: 'vms_clusters',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);



export default Cluster;