import { DataTypes } from "sequelize";
import sequelize from '../../config/database.js';

const Venue = sequelize.define(
    "vms_venues",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        account_id: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        venue_code: {
            type: DataTypes.STRING,
            allowNull: false
        },
        venue_name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        venue_address:{
            type: DataTypes.STRING,
            allowNull: true,
        },
        venue_rating:{
            type: DataTypes.FLOAT,
            allowNull:true,
        },
        venue_gallery_url :{
            type :DataTypes.JSON,
            allowNull:true
        },
        geofencing_type: {
            type: DataTypes.ENUM('Polygon', 'Radius'),
            allowNull:true,
        },
        coordinates: {
            type: DataTypes.JSON,
            allowNull: true
        },
        venue_description: {
            type: DataTypes.TEXT
        },
        image_url: {
            type: DataTypes.STRING
        },
        venue_capacity: {
            type: DataTypes.INTEGER
        },
        venue_radius: {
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
        supervisor_id:{
            type: DataTypes.INTEGER,
            // references: {
            // model: 'vms_venues',
            // key: 'id'
            // }
        },
        venue_status : {
            type : DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        cluster_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'vms_clusters',
                key: 'id'
            }
        },
        created_by: {
            type: DataTypes.INTEGER,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        assigned_to: {
            type: DataTypes.INTEGER,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        is_deleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
    },
    {
        modelName: 'Venue',
        tableName: 'vms_venues',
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


export default Venue;