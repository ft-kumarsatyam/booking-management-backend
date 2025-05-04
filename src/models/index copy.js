import sequelize from '../config/database.js';
import Cluster from './venue/M.cluster.js';
import Venue from './venue/M.venue.js';
import Facility from './venue/M.facility.js';
import Zone from './venue/M.zone.js';

import assosition from './associations.js'
import seeder  from '../seed/index.js'
const models = {
    Cluster,
    Venue,
    Facility,
    Zone,
    sequelize
};


assosition()

export { sequelize };
export default models;

(async ()=>{
    // await sequelize.sync({ alter: true });
    await seeder()
})()