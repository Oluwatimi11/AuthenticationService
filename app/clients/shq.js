'use strict';

let BaseClient = require('app/clients/base_client');

const HTTPStatus = require('http-status');
const errors = require('app/errors');
const util = require('util');
const getToken = require('app/lib/token');

const SUCCESS = 'success';

const EMAIL_NOT_FOUND = 'E0016';
const INCORRECT_PASSWORD = 'E0010';

const INVALID_TOKEN = 'E0009';
const INVALID_GRANT = 'E0101';

/**
 * A service for interacting with shq's apis.
 */
class SHQClient extends BaseClient {

    /**
     * Class constructor.
     *
     * @param  {Logger} logger Instance of the konga logger library.
     * @param  {Object} config The config required to communicate with shq's login service.
     */
    constructor(logger, metrics, tokenProvider, config) {

        super(logger);

        this.logger = logger;
        this.config = config;
        this.metrics = metrics;
        this.tokenProvider = tokenProvider;
    }

    /**
     * Attempts to log a user into SHQ as a merchant.
     * @param  {String} username The merchant's username
     * @param  {String} password The merchant's password
     * @return {Object}
     */
    merchantLogin(username, password) {

        let credentials = { username: username, password: password };

        return getToken(this.tokenProvider)
            .then((token) => {
                let url = util.format('%s/merchant/authenticate?access_token=%s',
                    this.config.url,
                    token
                );

                return this.post(url, credentials, this.config)
                    .then(response => {

                        let body = response.body;

                        if (response.statusCode === HTTPStatus.OK && body.status === SUCCESS) {
                            this.metrics.increment('shq.client.response.authenticate_officer.ok');

                            return body.data;
                        }

                        if (body && body.code === EMAIL_NOT_FOUND || body.code === INCORRECT_PASSWORD) {

                            this.metrics.increment('shq.client.response.merchant_login.error');
                            this.logger.error('User authentication error ' + JSON.stringify(body));
                            throw new errors.InvalidCredentialsError('Unable to log in due to invalid credentials.');
                        }

                        throw new errors.InternalServerError('Internal server error.');
                    });
            });
    }

    /**
     * Attempts to log a user into SHQ as an admin.
     * @param  {String} code Google access code
     * @return {Object}
     */
    adminLogin(code) {

        let credentials = { code: code };

        return getToken(this.tokenProvider)
            .then((token) => {
                let url = util.format('%s/v3/officers/authenticate?access_token=%s',
                    this.config.url,
                    token
                );

                return this.post(url, credentials, this.config)
                    .then(response => {

                        let body = response.body;

                        if (response.statusCode === HTTPStatus.OK && body.status === SUCCESS) {
                            this.metrics.increment('shq.client.response.authenticate_officer.ok');
                            return body.data;
                        }

                        if (body && body.code === INVALID_TOKEN || body.code === INVALID_GRANT) {
                            this.metrics.increment('shq.client.response.authenticate_officer.error');
                            this.logger.error('User authentication error ' + JSON.stringify(body));
                            throw new errors.InvalidCredentialsError('Unable to log in due to ' +
                                'invalid credentials.');
                        }

                        throw new errors.InternalServerError('Internal server error.');
                    });
            });
    }

}

module.exports = SHQClient;
