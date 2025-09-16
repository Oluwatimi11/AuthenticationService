'use strict';

const joi    = require('konga-joi');
const errors = require('app/errors');

let expect       = require('chai').expect;
let Jwt          = require('app/lib/jwt');
let jsonwebtoken = require('jsonwebtoken');

let metrics = {
    increment: function() {}
};

let logger = {
    info: function() {},

    debug: function() {},

    warn: function() {},

    error: function() {}
};

describe('JWT lib', function() {

    let jwt = new Jwt(logger, metrics, jsonwebtoken);

    let testToken;

    describe('Testing signing token', () => {

        it('Creates a valid JWT', (done) => {

            jwt.createToken(1234, 'shq', 5678, 'adeyeye@konga.com', '1h')
                .then((token) => {

                    testToken = token;

                    let tokenData = jsonwebtoken.decode(token);

                    let schema = {
                        jti: joi.number().valid(1234).required(),
                        iss: joi.string().valid('shq').required(),
                        sub: joi.number().valid(5678).required(),
                        iat: joi.date().timestamp('unix'),
                        email: joi.string().valid('adeyeye@konga.com'),
                        exp: joi.number().required()
                    };

                    joi.assert(tokenData, schema);
                    done();

                })
                .catch((err) => {
                    done(err);
                });
        });

        it('Fails to create jwt with incorrect issuer', (done) => {

            jwt.createToken(1234, 'fakeIssuer', 5678, 'adeyeye@konga.com', '1h')
                .catch((err) => {
                    expect(err.constructor).to.equal(errors.IssuerPrivateKeyNotFound);
                    done();
                });
        });
    });

    describe('Testing validating token', () => {

        it('Checks that token is signed with correct private key', (done) => {

            jwt.verifyToken(testToken, 'shq')
                .then((tokenData) => {

                    let schema = {
                        jti: joi.number().valid(1234).required(),
                        iss: joi.string().valid('shq').required(),
                        sub: joi.number().valid(5678).required(),
                        iat: joi.date().timestamp('unix'),
                        email: joi.string().valid('adeyeye@konga.com'),
                        exp: joi.number().required()
                    };

                    joi.assert(tokenData, schema);
                    done();
                })
                .catch((err) => {
                    done(err);
                });
        });

        it('Checks a token that has not been signed correctly', (done) => {

            let fakeToken = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOjEyMzQsImlzcyI6Im1hZ2V' +
                'udG8iLCJzdWIiOjU2NzgsImlhdCI6MTQ3MTM1MzQ3OSwibXRrbiI6Ik5DTlRBQ0tQUk8yRk9ET05ZSTJIQ1' +
                'cyMjFNQ0VIQ0dIIn0.WAVNytMSf6vJGHv7pcLrfk-oyYBVTZlnV6w4humJ5Jt81Hqz_M2J7msIt1xPLvmyWpu' +
                '25jLZmzHU98VpEXfOmtd6VqH9a_4T0684juIu2V8fcsXaaiGRmtGIlxQ6bnGcUJzGngxm0g86FG4CQrKcHUcixJd' +
                'AxltV_F68jXijacde1';

            jwt.verifyToken(fakeToken, 'shq')
                .catch((err) => {
                    expect(err.constructor).to.equal(errors.InvalidJwt);
                    done();
                });
        });

        it('Checks token with invalid issuer', (done) => {

            jwt.verifyToken(testToken, 'fakeIssuer')
                .catch((err) => {
                    expect(err.constructor).to.equal(errors.IssuerPublicKeyNotFound);
                    done();
                });
        });
    });
});
