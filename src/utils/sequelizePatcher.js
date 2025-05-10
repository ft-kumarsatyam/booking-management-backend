// src/utils/sequelizePatch.js

import { Sequelize } from 'sequelize';

// Global patch function
function patchQueryInterface(queryInterface) {
  if (queryInterface._isPatched) {
    return queryInterface; // Already patched
  }

  // Helper function to check if error is "table doesn't exist"
  function isTableNotExistError(err, tableName) {
    return (
      // MySQL
      err.original?.code === 'ER_NO_SUCH_TABLE' ||
      (err.message?.includes("doesn't exist") && err.message?.includes(tableName)) ||
      // PostgreSQL
      err.original?.code === '42P01' ||
      // SQLite
      err.message?.includes('no such table')
    );
  }

  // Helper function to check if error is "duplicate column"
  function isDuplicateColumnError(err) {
    return (
      // MySQL
      err.original?.code === 'ER_DUP_FIELDNAME' ||
      // PostgreSQL
      err.original?.code === '42701' ||
      // SQLite
      err.message?.includes('duplicate column name')
    );
  }

  // Patch addColumn
  const originalAddColumn = queryInterface.addColumn.bind(queryInterface);
  queryInterface.addColumn = async function (tableName, columnName, columnDefinition, options) {
    try {
      return await originalAddColumn(tableName, columnName, columnDefinition, options);
    } catch (err) {
      if (isDuplicateColumnError(err)) {
        console.warn(`⚠️  Column "${columnName}" already exists on table "${tableName}", skipping...`);
        return;
      }
      
      if (isTableNotExistError(err, tableName)) {
        console.warn(`⚠️  Table "${tableName}" doesn't exist, skipping addColumn for "${columnName}"...`);
        return;
      }
      
      throw err; // rethrow other errors
    }
  };

  // Patch removeColumn
  const originalRemoveColumn = queryInterface.removeColumn.bind(queryInterface);
  queryInterface.removeColumn = async function (tableName, columnName, options) {
    try {
      return await originalRemoveColumn(tableName, columnName, options);
    } catch (err) {
      if (isTableNotExistError(err, tableName)) {
        console.warn(`⚠️  Table "${tableName}" doesn't exist, skipping removeColumn for "${columnName}"...`);
        return;
      }
      
      // Handle column doesn't exist error
      if (err.original?.code === 'ER_CANT_DROP_FIELD_OR_KEY' || 
          err.original?.code === '42703' || 
          err.message?.includes('no such column')) {
        console.warn(`⚠️  Column "${columnName}" doesn't exist on table "${tableName}", skipping...`);
        return;
      }
      
      throw err;
    }
  };

  // Patch changeColumn
  const originalChangeColumn = queryInterface.changeColumn.bind(queryInterface);
  queryInterface.changeColumn = async function (tableName, columnName, columnDefinition, options) {
    try {
      return await originalChangeColumn(tableName, columnName, columnDefinition, options);
    } catch (err) {
      if (isTableNotExistError(err, tableName)) {
        console.warn(`⚠️  Table "${tableName}" doesn't exist, skipping changeColumn for "${columnName}"...`);
        return;
      }
      
      throw err;
    }
  };

  // Patch addIndex
  const originalAddIndex = queryInterface.addIndex.bind(queryInterface);
  queryInterface.addIndex = async function (tableName, attributes, options) {
    try {
      return await originalAddIndex(tableName, attributes, options);
    } catch (err) {
      if (isTableNotExistError(err, tableName)) {
        console.warn(`⚠️  Table "${tableName}" doesn't exist, skipping addIndex...`);
        return;
      }
      
      // Handle duplicate index error
      if (err.original?.code === 'ER_DUP_KEYNAME' || 
          err.original?.code === '42P07' ||
          err.message?.includes('already exists')) {
        const indexName = options?.name || `index_${tableName}_${Array.isArray(attributes) ? attributes.join('_') : attributes}`;
        console.warn(`⚠️  Index "${indexName}" already exists on table "${tableName}", skipping...`);
        return;
      }
      
      throw err;
    }
  };

  queryInterface._isPatched = true;
  return queryInterface;
}

// Auto-patch when this module is imported
if (Sequelize.prototype.getQueryInterface) {
  const originalGetQueryInterface = Sequelize.prototype.getQueryInterface;
  
  Sequelize.prototype.getQueryInterface = function() {
    const queryInterface = originalGetQueryInterface.call(this);
    return patchQueryInterface(queryInterface);
  };
  
  console.log('✅ Sequelize queryInterface globally patched for duplicate column handling');
}

export { patchQueryInterface };