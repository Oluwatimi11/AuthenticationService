'use strict';

let config = require('app/config/config');
let serviceLocator = require('konga-service-locator');

let tokenProvider = require('konga-accesstoken-provider');

let Redis = require('konga-redis');
let Cache = require('app/lib/cache');

let OAuth = require('konga-oauth2');

let StatusController = require('app/controllers/status');
let AuthenticationController = require('app/controllers/authentication');

let SHQClient = require('app/clients/shq');
let AuthenticationService = require('app/services/authentication');
let Jwt = require('app/lib/jwt');

/**
 * Returns an instance of Konga logger
 */
serviceLocator.register('logger', () => {
    return require('konga-logging').create(config.logging);
});

/**
 * Returns and instance of konga metrics
 */
serviceLocator.register('metrics', (serviceLocator) => {
    return require('konga-metrics').create(serviceLocator.get('logger'), config.statsd);
});

/**
 * Returns an instance of the redis cache.
 */
serviceLocator.register('redis', () => {
    let cache = new Redis(config.redis.port, config.redis.host);
    cache.select(config.redis.database);

    return cache;
});

/**
 * Creates an instance of the cache helper
 */
serviceLocator.register('cache', (serviceLocator) => {
    let redis = serviceLocator.get('redis');

    return new Cache(redis);
});

/**
 * Creates an instance of the OAuth service.
 */
serviceLocator.register('oauth', (serviceLocator) => {

    // Setup OAuth2 instance
    let authConfig = config.oauth;
    let cache = serviceLocator.get('redis');

    authConfig.logger = serviceLocator.get('logger'); // inject log instance into OAuth2 lib

    return new OAuth(
        config.oauth.url,
        config.oauth.client_id,
        config.oauth.client_secret,
        cache,
        authConfig
    );
});

/**
 * Returns a knex instance.
 */
serviceLocator.register('knex', () => {
    return require('knex')({
        client: 'mysql',
        connection: config.mysql.connection,
        pool: config.mysql.pool
    });
});

/**
 * Creates an instance of the status controller
 */
serviceLocator.register('statusController', (serviceLocator) => {

    let logger = serviceLocator.get('logger');
    let cache = serviceLocator.get('redis');
    let knex = serviceLocator.get('knex');

    return new StatusController(logger, config, cache, knex);
});

/**
 * Creates an instance of the shq service
 */
serviceLocator.register('shqService', (serviceLocator) => {

    let oauth = serviceLocator.get('oauth');
    let logger = serviceLocator.get('logger');
    let metrics = serviceLocator.get('metrics');
    let tokenProviderConfig = { logger: logger };

    let shqConfig = config.shq;

    let provider = tokenProvider.create(oauth, '', config.oauth.client_id, tokenProviderConfig);

    return new SHQClient(logger, metrics, provider, shqConfig);
});

/**
 * Creates an instance of the JWT lib
 */
serviceLocator.register('jwt', (serviceLocator) => {

    let logger = serviceLocator.get('logger');
    let metrics = serviceLocator.get('metrics');
    let jsonwebtoken = require('jsonwebtoken');

    return new Jwt(logger, metrics, jsonwebtoken);
});

/**
 * Creates an instance of the authenticationService
 */
serviceLocator.register('authenticationService', (serviceLocator) => {

    let logger = serviceLocator.get('logger');
    let metrics = serviceLocator.get('metrics');
    let shq = serviceLocator.get('shqService');
    let jwt = serviceLocator.get('jwt');
    let cache = serviceLocator.get('cache');

    return new AuthenticationService(logger, metrics, cache, shq, jwt);
});

/**
 * Creates an instance of the authentication controller
 */
serviceLocator.register('authenticationController', (serviceLocator) => {

    let logger = serviceLocator.get('logger');
    let authentication = serviceLocator.get('authenticationService');

    return new AuthenticationController(logger, authentication);
});

module.exports = serviceLocator;
