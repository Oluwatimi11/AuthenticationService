'use strict';

// enable newrelic for service
if (process.env.NEW_RELIC_APP_NAME !== undefined &&
    process.env.NEW_RELIC_LICENSE_KEY !== undefined) {

    try {
        require('newrelic');
    } catch (e) {
        console.log(e); // logger not defined yet :/
    }
}

// service locator via dependency injection
let serviceLocator = require('app/config/di');
var log = serviceLocator.get('logger');

// include dependencies
let config     = require('app/config/config');
let routes     = require('app/routes/routes');
let handlers   = require('app/routes/handlers');

let formatter  = require('konga-restify-jsend-formatter');
let joi        = require('konga-joi');

let restify    = require('restify');
let versioning = require('konga-restify-url-semver');

let validationMiddleware = require('konga-validation-restify-middleware');

// Initialize web service
let server = restify.createServer({
    name: config.appName,
    versions: ['1.0.0'],
    formatters: {
        'application/json': formatter
    }
});

// set API versioning and allow trailing slashes
server.pre(restify.pre.sanitizePath());
server.pre(versioning({ prefix: '/' }));

// set request handling and parsing
server.use(restify.acceptParser(server.acceptable));
server.use(restify.queryParser());
server.use(restify.bodyParser());

server.use(validationMiddleware.paramValidation(joi, log)); // verification for request parameters
server.use(validationMiddleware.headerValidation(log)); // verification of content type header

let metrics = serviceLocator.get('metrics');
let RouteStats = require('konga-routestats');
let routeStats = new RouteStats(metrics);

// attach the routestats (above) as middleware
server.use(function(req, res, next) {
    routeStats.record(req, res);
    next();
});

// setup Routing and Error Event Handling
handlers.setup(server, serviceLocator);
routes.setup(server, serviceLocator);

// start server
server.listen(config.webserver.port, function() {
    log.info('%s listening at %s', server.name, server.url);

    if (process.env.NODE_ENV === 'development') {
        require('konga-restify-route-table')(server.router.mounts);
    }
});

// for regression tests purpose
module.exports = server;
