import sequelize from '../config/database.js';
import Cluster from './venue/M.cluster.js';
import Venue from './venue/M.venue.js';
import Facility from './venue/M.facility.js';
import Zone from './venue/M.zone.js';
import Sequelize from 'sequelize';
import Account from './account/M.account.js';

import assosition from './associations.js'
import seeder  from '../seed/index.js'

import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
  logging: false,
});

const db = {};
db.sequelize = sequelize;
db.Sequelize = Sequelize;

db.Facility = Facility(sequelize, Sequelize.DataTypes);
db.Zone = Zone(sequelize, Sequelize.DataTypes);
db.Account = Account(sequelize, Sequelize.DataTypes);

// Run associate methods
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

assosition()

export default db;


// const models = {
//     Cluster,
//     Venue,
//     Facility,
//     Zone,
//     sequelize
// };


// assosition()

// export { sequelize };
// export default models;

