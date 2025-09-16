'use strict';

let logHelper     = require('test/helpers/logging_helper');
let joi           = require('konga-joi');

logHelper.mock();

let sinon         = require('sinon');
let sandbox       = sinon.sandbox.create();

let serviceLocator = require('app/config/di');
let jwt = serviceLocator.get('jwt');

let server  = require('server');
let request = require('supertest')(server);

// token creation, for testing:
let AuthenticationToken = require('app/models/authentication_token');

let tokenModel;
let userId = 42;
let jwtToken;
let source = 'merchant';
let email = 'test@konga.com';

describe('DELETE /v1/logout', () => {

    // create a token in the DB for testing against
    before((done) => {
        tokenModel = new AuthenticationToken({
            permissions: '{"v3.orders.stats":"v3.orders.stats"}',
            user_id: userId,
            source: source,
            email: email,
            is_active: false
        });

        // first insert the token db record
        return tokenModel.save()
            .then((tokenRecord) => {
                // then create a token from it
                return jwt.createToken(tokenRecord.id, 'shq', userId, email);
            })
            .then((token) => {
                jwtToken = token;

                // then update the token record to contain the jwtToken
                return AuthenticationToken.forge({ id: tokenModel.id, token: jwtToken }).save();
            })
            .then(() => {
                done();
            });
    });

    afterEach(() => {
        sandbox.restore();
    });

    it('invalid JWT token', (done) => {
        request.delete('/v1/logout/INVALID_TOKEN')
            .set('Content-Type', 'application/json')
            .expect(res => {
                let schema = {
                    status: joi.string().valid('error').required(),
                    code: joi.string().valid('INVALID_JWT').required(),
                    message: joi.string().valid('Invalid JWT provided').required()
                };

                joi.assert(res.body, schema);
            })
            .expect(401)
            .end(done);
    });

    it('Logout valid session', (done) => {

        request.delete('/v1/logout/' + jwtToken)
            .set('Content-Type', 'application/json')
            .expect(res => {
                let schema = {
                    status: joi.string().valid('success').required(),
                    data: joi.object().required()
                };

                joi.assert(res.body, schema);
            })
            .expect(200)
            .end(done);
    });

});
