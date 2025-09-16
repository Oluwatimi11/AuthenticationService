'use strict';

let logHelper = require('test/helpers/logging_helper');
let joi = require('konga-joi');
let apiUserHelper = require('test/helpers/apiuser_helper');

logHelper.mock();

let server = require('server');
let request = require('supertest')(server);

describe('POST /v1/api/user', () => {

    it('send a bad request', (done) => {
        request.post('/v1/api/user')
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

    it('returns success when api user credential is successfully created', (done) => {

        let payload = apiUserHelper.payload();

        request.post('/v1/api/user')
            .set('Content-Type', 'application/json')
            .send(payload)
            .expect(200)
            .expect(res => {

                let schema = {
                    status: joi.string().valid('success').required(),
                    data: joi.object().keys({
                        api_key: joi.string().required(),
                        api_secret: joi.string().required()
                    })
                };

                joi.assert(res.body, schema);
            })
            .end(done);

    });

});
