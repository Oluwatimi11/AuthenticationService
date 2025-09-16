'use strict';

let logHelper = require('test/helpers/logging_helper');
let joi = require('konga-joi');

logHelper.mock();

let sinon = require('sinon');
let sandbox = sinon.sandbox.create();

let serviceLocator = require('app/config/di');
let jwt = serviceLocator.get('jwt');

let server = require('server');
let request = require('supertest')(server);

// token creation, for testing:
let AuthenticationToken = require('app/models/authentication_token');

let tokenModel;
let userId = 42;
let source = 'admin';
let email = 'test@konga.com';
let jwtToken;

describe('GET /v1/token', () => {

    // create a token in the DB for testing against
    before((done) => {
        tokenModel = new AuthenticationToken({
            permissions: '{"admin.get.content":"admin.get.content"}',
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

    it('get invalid JWT token', (done) => {
        request.get('/v1/token/INVALID_TOKEN')
            .send({
                token: 'INVALID_TOKEN'
            })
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

    it('get non-existent JWT token', (done) => {
        // bypass JWT format verification and return a token with an ID that (hopefully) doesn't exist
        sandbox.stub(jwt, 'verifyToken', () => {
            return Promise.resolve({
                jti: 99999999999999,
                iss: 'shq',
                sub: 123,
                iat: 1671527451,
                email: email
            });
        });

        request.get('/v1/token/NON_EXISTENT_TOKEN')
            .set('Content-Type', 'application/json')
            .send()
            .expect(res => {
                let schema = {
                    status: joi.string().valid('error').required(),
                    code: joi.string().valid('INVALID_JWT').required(),
                    message: joi.string().valid('Token does not exist').required()
                };

                joi.assert(res.body, schema);
            })
            .expect(401)
            .end(done);
    });

    it('get valid but inactive JWT token', (done) => {
        request.get(`/v1/token/${jwtToken}`)
            .set('Content-Type', 'application/json')
            .send()
            .expect(res => {
                let schema = {
                    status: joi.string().valid('error').required(),
                    code: joi.string().valid('INVALID_JWT').required(),
                    message: joi.string().valid('Token is not active').required()
                };

                joi.assert(res.body, schema);
            })
            .expect(401)
            .end(done);
    });

    it('get a valid and active JWT token', (done) => {
        // enable the token before requesting it
        return AuthenticationToken.forge({ id: tokenModel.id, is_active: true }).save()
            .then(() => {
                request.get(`/v1/token/${jwtToken}`)
                    .send()
                    .set('Content-Type', 'application/json')
                    .expect(res => {
                        let schema = {
                            status: joi.string().valid('success').required(),
                            data: joi.object().keys({
                                id: joi.number().valid(userId).required(),
                                type: joi.string().valid(source).required(),
                                email: joi.string().valid(email).required(),
                                permissions: joi.object().required()
                            })
                        };

                        joi.assert(res.body, schema);
                    })
                    .expect(200)
                    .end(done);
            });
    });
});
