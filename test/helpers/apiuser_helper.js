'use strict';

let serviceLocator = require('app/config/di');
let authenticationService = serviceLocator.get('authenticationService');
let faker = require('faker');

module.exports = {

    payload: () => {
        return {
            merchant_id: faker.random.number({ min: 1234, max: 12345 }),
            email: faker.internet.email()
        };
    },

    create: (data) => {

        let payload = {
            merchant_id: faker.random.number({ min: 1234, max: 12345 }),
            email: faker.internet.email()
        };

        return (data !== undefined) ? authenticationService.createApiUser(data.merchant_id, data.email) :
            authenticationService.createApiUser(payload.merchant_id, payload.email);
    }

};
