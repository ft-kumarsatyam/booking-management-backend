import { DataTypes } from "sequelize";
import sequelize from '../../config/database.js';


const Facility = sequelize.define(
  "vms_facilities",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    facility_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    facility_code: {
      type: DataTypes.STRING
    },
    facility_type:{
      type:  DataTypes.STRING,
      allowNull: null
    },
    facility_radius: {
      type: DataTypes.FLOAT
    },
    facility_capacity: {
      type: DataTypes.INTEGER
    },
    geofencing_type: {
      type: DataTypes.ENUM('Polygon', 'Radius'),
      allowNull:true,
    },
    coordinates: {
      type: DataTypes.JSON,
      allowNull: true
    },
    facility_amenities: {
      type: DataTypes.JSON, allowNull: true
    },
    image_url: {
      type: DataTypes.STRING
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
    supervisor_id:{
      type: DataTypes.INTEGER
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
    },
    facility_status: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    assigned_to: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    venue_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'vms_venues',
        key: 'id'
      }
    }
  },
  {
    modelName: 'Facility',
    tableName: 'vms_facilities',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['is_deleted']
      }
    ]
  }
);

export default Facility;