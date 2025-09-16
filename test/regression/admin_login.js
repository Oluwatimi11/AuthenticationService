'use strict';

let logHelper = require('test/helpers/logging_helper');
let joi = require('konga-joi');
let shqHelper = require('test/helpers/shq_helper');

logHelper.mock();

let server = require('server');
let request = require('supertest')(server);

describe('POST /v1/admin/login', () => {

    let token = 'test_token';

    it('send a bad request', (done) => {
        request.post('/v1/admin/login')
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

    it('returns success when user logged in successfully', (done) => {

        shqHelper.successAdminLogin(token);

        request.post('/v1/admin/login')
            .set('Content-Type', 'application/json')
            .send({
                code: '4/pBR-A4Xpql-Zj8sKfgukcXOuepqm8Yts85-7vU3KOi4'
            })
            .expect(200)
            .expect(res => {

                let schema = {
                    status: joi.string().valid('success').required(),
                    data: joi.object().keys({
                        profile: joi.object().keys({
                            id: joi.string().required(),
                            first_name: joi.string().valid('Femson').required(),
                            last_name: joi.string().valid('Adeyeye').required(),
                            email: joi.string().valid('adeyeye@konga.com').required(),
                            is_active: joi.string().required(),
                            group_id: joi.string().required(),
                            last_login: joi.string().required()
                        }),
                        permissions: joi.object().keys({
                            'v3.orders.stats': joi.string().required(),
                            'v3.salesreports.merchants': joi.string().required(),
                            'service.create.content': joi.string().required(),
                            'service.get.content': joi.string().required()
                        }),
                        roles: joi.array().items(
                            joi.object().keys({
                                entity_id: joi.string().required(),
                                name: joi.string().required(),
                                label: joi.string().required(),
                                status: joi.string().required()
                            })
                        ),
                        auth_token: joi.string().required()
                    })
                };

                joi.assert(res.body, schema);
            })
            .end(done);
    });

    it('returns an error for unauthorized client', (done) => {

        shqHelper.failedAdminLoginUnauthorized(token);

        request.post('/v1/admin/login')
            .set('Content-Type', 'application/json')
            .send({
                code: '4/pBR-A4Xpql-Zj8sKfgukcXOuepqm8Yts85-7vU3KOi4'
            })
            .expect(401)
            .expect(res => {
                let schema = {
                    status: joi.string().valid('error').required(),
                    message: joi.string().valid('Unable to log in due to invalid credentials.').required(),
                    code: joi.string().valid('INVALID_CREDENTIALS').required()
                };

                joi.assert(res.body, schema);
            })
            .end(done);
    });

    it('returns an error when invalid code is used', (done) => {

        shqHelper.failedAdminLoginInvalidAccessCode(token);

        request.post('/v1/admin/login')
            .set('Content-Type', 'application/json')
            .send({
                code: '4/pBR-A4Xpql-Zj8sKfgukcXOuepqm8Yts85-7vU3KOi4'
            })
            .expect(401)
            .expect(res => {
                let schema = {
                    status: joi.string().valid('error').required(),
                    message: joi.string().valid('Unable to log in due to invalid credentials.').required(),
                    code: joi.string().valid('INVALID_CREDENTIALS').required()
                };

                joi.assert(res.body, schema);
            })
            .end(done);
    });

});
