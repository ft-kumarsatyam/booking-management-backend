// app/config/umzugLoader.js
const path = require('path');

module.exports = {
  resolve: {
    migration: async (params) => {
      const fullPath = params.path;

      // Use dynamic ESM import
      const migrationModule = await import(fullPath);

      return {
        up: migrationModule.up,
        down: migrationModule.down,
      };
    },
  },
};
