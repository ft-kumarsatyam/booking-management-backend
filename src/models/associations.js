// associations.js
import Zone from './venue/M.zone.js';
import Facility from './venue/M.facility.js';
import Venue from './venue/M.venue.js';
import Cluster from './venue/M.cluster.js';
// import User from './users/M.user.js';
// import Module from './module/M.module.js';
// import SubModule from './module/M.sub_module.js';
const defineAssociations = () => {
    // Module.hasMany(SubModule, { 
    //     foreignKey: 'module_id', 
    //     as: 'subModules' 
    // });

    // **SubModule Associations**
    // SubModule.belongsTo(Module, { 
    //     foreignKey: 'module_id', 
    //     as: 'module' 
    // });
    // **Cluster Associations**
    Cluster.hasMany(Venue, { foreignKey: 'cluster_id', as: 'venues' });
    Cluster.belongsTo(User, { foreignKey: 'created_by', as: 'created_by_user' });

    // **Venue Associations**
    Venue.belongsTo(Cluster, { foreignKey: 'cluster_id', as: 'parent_cluster' });
    Venue.hasMany(Facility, { foreignKey: 'venue_id', as: 'facilities' });
    Venue.belongsTo(User, { foreignKey: 'assigned_to', as: 'assigned_user' });
    Venue.hasMany(Zone, { foreignKey: 'venue_id', as: 'zones' }); // Venue → Zone (one-to-many)
    // Venue.hasMany(Facility, { foreignKey: 'venue_id', as: 'facilities' });

    // From Facility to Venue
    // Facility.belongsTo(Venue, { foreignKey: 'venue_id', as: 'venue' });
    // **Zone Associations**
    Zone.belongsTo(Venue, {
        foreignKey: 'venue_id', // Must match the column in vms_zones
        as: 'parent_venue'
    });

    // **Facility Associations**
    Facility.belongsTo(Venue, { foreignKey: 'venue_id', as: 'venue' });
    Facility.hasMany(Zone, { foreignKey: 'facility_id', as: 'venue' });
    Zone.belongsTo(Facility, { foreignKey: 'facility_id', as: 'facilitieszone' });

    // **User Associations**
    // User.belongsTo(Cluster, { foreignKey: 'cluster_id', as: 'user_cluster' });
    // User.belongsTo(Venue, { foreignKey: 'venue_id', as: 'user_venue' });

};

export default defineAssociations;