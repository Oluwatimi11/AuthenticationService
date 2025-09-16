'use strict';

let nock   = require('nock');
let config = require('app/config/config');
let crypto = require('crypto');

const fakeAccessToken = crypto.randomBytes(20).toString('hex');

/**
 * Mocks the authorize call to OAuth2
 * @param scope OAuth2 scope to mock out
 */
let authorizationMock = (scope) => {
    nock(config.oauth.url)
        .get('/authorize?client_id=' + config.oauth.client_id + '&response_type=code&scope=' + scope)
        .reply(200, {
            status: 'success',
            data: {
                code: 'c9b9ef943f60984bc62380303494e8e9225029f4'
            }
        });
};

/**
 * Mocks the token call to OAuth2
 * @param scope OAuth2 scope to mock out
 */
let tokenMock = (scope) => {
    nock(config.oauth.url)
        .post('/token')
        .reply(200, {
            status: 'success',
            data: {
                access_token: fakeAccessToken,
                expires_in: 21600,
                token_type: 'Bearer',
                scope: scope,
                refresh_token: 'bf68e6598e73a55d18cf9b555b06d55a02fb4934'
            }
        });
};

/**
 * Mocks the validate call to OAuth2
 * @param scopes An array of scopes to Mock out on validation response
 */
let validateMock = (scopes) => {
    nock(config.oauth.url)
        .get('/token/validate?token=' + fakeAccessToken + '&access_token=' + fakeAccessToken)
        .reply(200, {
            status: 'success',
            data: {
                expires: 1454670614,
                ttl: 21352,
                scopes: scopes
            }
        });
};

module.exports = {
    authorize: authorizationMock,
    token: tokenMock,
    validate: validateMock,
    access_token: fakeAccessToken
};
