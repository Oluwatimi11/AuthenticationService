// NOTE: this is not intended as a "best practice" config file,
// and should be replaced with consul-aware logic!

/* istanbul ignore next */
'use strict';

var appName = 'authenticationservice';
var config = {
    appName: appName,
    webserver: {
        port: process.env.PORT || '8080'
    },
    api_keys: {
        api_key_length: 20,
        api_secret_length: 40
    },
    oauth: {
        url: process.env.OAUTH_URL || 'https://staging-auth.igbimo.com/v2/',
        client_id: process.env.OAUTH_CLIENT_ID || '',
        client_secret: process.env.OAUTH_CLIENT_SECRET || '',
        cache_key: appName,
        timeout: parseInt(process.env.OAUTH_REQUEST_TIMEOUT)
    },
    logging: {
        file: process.env.LOG_PATH || '/tmp/auth_adaptor_service.log',
        level: process.env.LOG_LEVEL || 'info',
        console: process.env.LOG_ENABLE_CONSOLE || true
    },
    mysql: {
        /*
         Our variable name choices are dictated by Docker and how it exposes
         the IP and PORTs in specific variable names during linkage time.

         They are as follows:
         - IP = MYSQL_PORT_3306_TCP_ADDR
         - PORT = MYSQL_PORT_3306_TCP_PORT
         */
        connection: {
            host: process.env.MARIADB_PORT_3306_TCP_ADDR || process.env.DATABASE_HOST,
            port: process.env.MARIADB_PORT_3306_TCP_PORT || process.env.DATABASE_PORT,
            database: process.env.DATABASE_NAME,
            user: process.env.DATABASE_USERNAME,
            password: process.env.DATABASE_PASSWORD,
            debug: process.env.DATABASE_DEBUG ? ['ComQueryPacket'] : false
        },
        pool: {
            min: (process.env.DATABASE_POOL_MIN) ? parseInt(process.env.DATABASE_POOL_MIN) : 2,
            max: (process.env.DATABASE_POOL_MAX) ? parseInt(process.env.DATABASE_POOL_MAX) : 2
        }
    },
    redis: {
        /*
         Docker exposes the IP and PORTs in specific variable names during linkage time.
         They are as follows:
         - IP = REDIS_PORT_6379_TCP_ADDR
         - PORT = REDIS_PORT_6379_TCP_PORT

         We look for those first, and if not present, we look for passed in
         environment vars... or take defaults where given.
         */
        host: process.env.REDIS_PORT_6379_TCP_ADDR || process.env.REDIS_HOST,
        port: process.env.REDIS_PORT_6379_TCP_PORT || process.env.REDIS_PORT || 6379,
        database: process.env.REDIS_DATABASE || 0,
        token_expiry: process.env.TOKEN_KEY_EXPIRY || 82800000 //23 hours
    },
    statsd: {
        host: process.env.STATSD_HOST,
        port: process.env.STATSD_PORT,
        scope: process.env.STATSD_SCOPE || appName
    },
    jwt: {
        expiry: process.env.JWT_EXPIRY || '24h', //24 hours
        issuer: 'shq',
        algorithm: process.env.JWT_ALGORITHM,
        shq_private_key: process.env.JWT_PRIVATE_KEY.replace(/\\n/g, '\n'),
        shq_public_key: process.env.JWT_PUBLIC_KEY.replace(/\\n/g, '\n')
    },
    shq: {
        timeout: parseInt(process.env.SHQ_TIMEOUT),
        url: process.env.SHQ_URL,
        retry: {
            count: parseInt(process.env.SHQ_RETRY_COUNT),
            delay: parseInt(process.env.SHQ_RETRY_DELAY)
        }
    }
};

module.exports = config;
