var config = require('app/config/config');

var dbConfig = {
    client: 'mysql',
    connection: config.mysql.connection,
    pool: config.mysql.pool,
    migrations: {
        tableName: 'migrations'
    }
};

/**
 * Database settings.
 *
 * Setting the db settings in knexfile allows us to make use of the migrations.
 *
 * @type {Object} Database settings
 */
module.exports = {
    production: dbConfig,
    staging: dbConfig,
    development: dbConfig
};
