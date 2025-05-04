import { DataTypes } from "sequelize";
import sequelize from '../../config/database.js';

const Zone = sequelize.define(
  "vms_zones",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    zone_code: {
      type: DataTypes.STRING,
      allowNull: false
    },
    zone_radius : {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    zone_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    zone_capacity: {
      type: DataTypes.INTEGER
    },
    geofencing_type: {
      type: DataTypes.ENUM('Polygon', 'Radius'),
      allowNull:true,
    },
    coordinates: {  // Combined lat/long into JSON for efficiency
      type: DataTypes.JSON,  // { lat: number, lng: number }
      allowNull: true
    },
    image_url: {
      type: DataTypes.STRING
    },
    zone_status: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    supervisor_name: {
      type: DataTypes.STRING
    },
    supervisor_email: {
      type: DataTypes.STRING
    },
    supervisor_contact: {
      type: DataTypes.STRING
    },
    supervisor_id:{
      type: DataTypes.INTEGER,
      // references: {
      // model: 'users',
      // key: 'id'
      // }
    },
    venue_id: {
      type: DataTypes.INTEGER,
      references: {
        model: 'vms_venues',
        key: 'id'
      }
    },
    facility_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'vms_facilities',
        key: 'id'
      }
    },
    created_by: {
      type: DataTypes.INTEGER,
      references: {
        model: 'admins',
        key: 'id'
      }
    },
    assigned_to: {
      type: DataTypes.INTEGER,
      references: {
        model: 'admins',
        key: 'id'
      }
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    common_zone_status:{
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: false
    },
  },
  {
    timestamps: true,
    tableName: "vms_zones",
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['is_deleted']
      }
    ]
  }
);

// Note: Removed the belongsTo association from here
export default Zone;