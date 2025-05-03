import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
  logging: false,
  pool: {
    max: 200,      // Maximum number of connections
    min: 10,       // Minimum number of connections
    acquire: 30000, // Connection acquisition timeout
    idle: 10000,    // Timeout for idle connections
  }
});

export default sequelize;
