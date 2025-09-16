'use strict';

let heapdump = require('heapdump');
let loadtest = require('loadtest');
let config = require('app/config/config');

let di = require('app/config/di');

// reduce logger noise by setting to info
config.logging.level = 'info';

di.register('logger', () => {
    return require('konga-logging').create(config.logging);
});

// stub out external calls to Magento
di.register('shqService', () => {
    return {
        adminLogin: function() {
            return Promise.resolve({
                profile: {
                    id: '492',
                    first_name: 'Femson',
                    last_name: 'Adeyeye',
                    email: 'adeyeye@konga.com',
                    is_active: '1',
                    group_id: '6',
                    last_login: '2017-05-10 13:43:34'
                },
                auth_token: '4vqXftJrhcu7s~TSDNwc1CDOQaC5989d0967c7fd'
            });
        }
    };
});

// start server instance
let server = require('server');
require('supertest')(server);

let logger = di.get('logger');

logger.info('Making requests to nodeJS application, this may take a while....');

var options = {
    url: 'http://127.0.0.1:8080/v1/admin/login',
    maxRequests: 2000,
    concurrency: 100,
    contentType: 'application/json',
    method: 'POST',
    body: '{"code": "12345678900"}'
};

loadtest.loadTest(options, (error, result) => {

    if (error) {
        logger.error('Error occurred during test', error);
        process.exit(1);
    }

    logger.info('Benchmark results:', result);

    logger.info('Requests to nodeJS application completed');

    logger.info('Writing memory heapdump after execution');
    heapdump.writeSnapshot(() => {
        logger.info('Benchmark complete');
        process.exit(0);
    });
});
