// script/runMigrations.js
import "../src/utils/sequelizePatcher.js";
import { Umzug, SequelizeStorage } from 'umzug';
import { Sequelize } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load config
import configAll from '../src/config/config.json' with { type: "json" };
const env = process.env.NODE_ENV || 'development';
const config = configAll[env];

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config
);

const context = {
  queryInterface: sequelize.getQueryInterface(),
  Sequelize: Sequelize,
};

const umzug = new Umzug({
  migrations: {
    glob: path.join(__dirname, '../src/migrations/*.js'),

    resolve: ({ name, path }) => ({
      name,
      path,

      up: async () => {
        const mod = await import(path);

        // ✅ Support both ESM and CommonJS exports
        const migrationModule = mod.default || mod;

        if (typeof migrationModule.up !== "function") {
          throw new Error(`❌ mod.up is not a function in ${name}`);
        }

        return migrationModule.up(context.queryInterface, context.Sequelize);
      },

      down: async () => {
        const mod = await import(path);

        const migrationModule = mod.default || mod;

        if (typeof migrationModule.down !== "function") {
          throw new Error(`❌ mod.down is not a function in ${name}`);
        }

        return migrationModule.down(context.queryInterface, context.Sequelize);
      }
    })
  },

  context,
  storage: new SequelizeStorage({ sequelize }),
  logger: console
});

(async () => {
  try {
    console.log("🚀 Running migrations...");
    await umzug.up();
    console.log("🎉 Migrations completed");
  } catch (err) {
    console.error("❌ Migration failed:", err);
  } finally {
    await sequelize.close();
  }
})();
