'use strict';

let logHelper = require('test/helpers/logging_helper');
let joi = require('konga-joi');
let shqHelper = require('test/helpers/shq_helper');

logHelper.mock();

let server = require('server');
let request = require('supertest')(server);

describe('POST /v1/merchant/login', () => {

    let token = 'test_token';

    it('send a bad request', (done) => {
        request.post('/v1/merchant/login')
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

        shqHelper.successMerchantLogin(token);

        request.post('/v1/merchant/login')
            .set('Content-Type', 'application/json')
            .send({
                username: 'test@test.test',
                password: 'password'
            })
            .expect(200)
            .expect(res => {

                let schema = {
                    status: joi.string().valid('success').required(),
                    data: joi.object().keys({
                        merchant_id: joi.string().valid('55348').required(),
                        vendor_id: joi.string().valid('55348').required(),
                        magento_vendor_id: joi.string().valid('16832').required(),
                        firstname: joi.string().valid('Jobifele').required(),
                        lastname: joi.string().valid('Alaponle').required(),
                        email: joi.string().valid('jeuyr@gmail.com').required(),
                        fullname: joi.string().valid('Jobifele Alaponle').required(),
                        shop_name: joi.string().valid('Attributor0701').required(),
                        vendor_name: joi.string().valid('Attributor0701').required(),
                        auth_token: joi.string().required()
                    })
                };

                joi.assert(res.body, schema);
            })
            .end(done);
    });

    it('returns an error when incorrect email is used', (done) => {

        shqHelper.failedMerchantLoginEmail(token);

        request.post('/v1/merchant/login')
            .set('Content-Type', 'application/json')
            .send({
                username: 'test@test.test',
                password: 'password'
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

    it('returns an error when incorrect password is used', (done) => {

        shqHelper.failedMerchantLoginPassword(token);

        request.post('/v1/merchant/login')
            .set('Content-Type', 'application/json')
            .send({
                username: 'test@test.test',
                password: 'wrong password'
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
