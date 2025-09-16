'use strict';

let logHelper = require('test/helpers/logging_helper');
let joi = require('konga-joi');
let apiUserHelper = require('test/helpers/apiuser_helper');
let jsonwebtoken = require('jsonwebtoken');

logHelper.mock();

let server = require('server');
let request = require('supertest')(server);

describe('POST /v1/api/authenticate', () => {

    it('send a bad request', (done) => {
        request.post('/v1/api/authenticate')
            .set('Content-Type', 'application/json')
            .send({})
            .expect(400)
            .expect(res => {

                let schema = {
                    status: joi.string().valid('error').required(),
                    code: joi.string().valid('INVALID_PARAMS').required(),
                    message: joi.string().required()
                };

                joi.assert(res.body, schema);
            })
            .end(done);
    });

    it('returns success when api credential is successfully authenticated', (done) => {

        let payload = apiUserHelper.payload();

        apiUserHelper.create(payload)
            .then(user => {

                request.post('/v1/api/authenticate')
                    .set('Content-Type', 'application/json')
                    .send({
                        key: user.api_key,
                        secret: user.api_secret
                    })
                    .expect(200)
                    .expect(res => {

                        let schema = {
                            status: joi.string().valid('success').required(),
                            data: joi.object().keys({
                                token: joi.string().required()
                            })
                        };

                        joi.assert(res.body, schema);

                        let token = res.body.data.token;

                        let tokenData = jsonwebtoken.decode(token);

                        let tokenSchema = {
                            jti: joi.number().required(),
                            iss: joi.string().valid('shq').required(),
                            sub: joi.number().valid(payload.merchant_id).required(),
                            iat: joi.date().timestamp('unix'),
                            email: joi.string().valid(payload.email),
                            exp: joi.number().required()
                        };

                        joi.assert(tokenData, tokenSchema);

                    })
                    .end(done);

            });

    });

    it('returns an error when incorrect api key is used', (done) => {

        request.post('/v1/api/authenticate')
            .set('Content-Type', 'application/json')
            .send({
                key: 'invalid',
                secret: 'invalid'
            })
            .expect(401)
            .expect(res => {
                let schema = {
                    status: joi.string().valid('error').required(),
                    message: joi.string().valid('Invalid Api Key Provided').required(),
                    code: joi.string().valid('INVALID_API_KEY').required()
                };

                joi.assert(res.body, schema);
            })
            .end(done);
    });

    it('returns an error when incorrect password is used', (done) => {

        let payload = apiUserHelper.payload();

        apiUserHelper.create(payload)
            .then(user => {

                request.post('/v1/api/authenticate')
                    .set('Content-Type', 'application/json')
                    .send({
                        key: user.api_key,
                        secret: 'invalid'
                    })
                    .expect(401)
                    .expect(res => {

                        let schema = {
                            status: joi.string().valid('error').required(),
                            message: joi.string().valid('The credentials provided is invalid').required(),
                            code: joi.string().valid('INVALID_CREDENTIALS').required()
                        };

                        joi.assert(res.body, schema);
                    })
                    .end(done);
            });
    });

});
