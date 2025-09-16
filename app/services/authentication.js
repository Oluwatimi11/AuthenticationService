'use strict';

let config = require('app/config/config');
let constants = require('app/config/constants');
let LoginAttempt = require('app/models/login_attempt');
let ApiUser = require('app/models/api_user');
let AuthenticationToken = require('app/models/authentication_token');
let crypto = require('crypto');
const credentialGen = require('apikeygen');

const errors = require('app/errors');

/**
 * Authentication Service.
 *
 * Coordinate the busines logic for logging a user in and out.
 */
class AuthenticationService {

    /**
     * Class constructor
     *
     * @constructor
     */
    constructor(logger, metrics, cache, shq, jwt) {
        this.logger = logger;
        this.shq = shq;
        this.jwt = jwt;
        this.metrics = metrics;
        this.cache = cache;
    }

    /**
     * Logs a user into SHQ using the SHQ Api. The admin users uses google auth
     * @param  {String} code The access code from Google auth
     * @param  {Object} context  The context around the login attempt; ip address, user agent etc.
     * @return {String}          The logged in JWT token
     */
    adminLogin(code, context) {

        let userSession;
        let userToken;
        let shqUserSession;

        let source = constants.source.admin;

        return this.shq.adminLogin(code)
            .then((session) => {
                shqUserSession = session;
                this.metrics.increment('service.admin_login.success');
                this.logger.info('Admin User Logged In Successfully');

                userSession = this._getUserSessionData(session.profile.id, session.profile.email, source,
                    JSON.stringify(session.permissions));

                return this._createAuthenticationToken(userSession);
            })
            .then((token) => {
                userToken = token;

                // a jwt token is returned by this system, the shq session token is internal knowledge
                return this.jwt.createToken(token.id, config.jwt.issuer, userSession.id, userSession.email,
                    config.jwt.expiry);

            })
            .then(jwt => {

                shqUserSession.auth_token = jwt;

                let promises = [];

                promises.push(
                    AuthenticationToken.forge({ id: userToken.id, token: jwt }).save()
                );

                promises.push(
                    this._loginAttempt(context, true, userToken.id, source)
                );

                return Promise.all(promises).then(() => {

                    let cacheData = this._getUserSessionData(userSession.id, userSession.email,
                        userSession.type, shqUserSession.permissions);

                    this.cache.set(this._authenticationCacheKey(userToken.id, userSession.email), cacheData,
                        config.redis.token_expiry);

                    return shqUserSession;

                });
            })
            .catch((err) => {
                this.metrics.increment('service.admin_login.error');
                this.logger.info('Error authenticating SHQ Admin ' + err.toString());
                this._loginAttempt(context, false);
                throw err;
            });
    }

    /**
     * Logs a user into magento using the Magento api.
     * @param  {String} username The username with which the user is attempting to login
     * @param  {String} password The password with which the user wished to login
     * @param  {Object} context  The context around the login attempt; ip address, user agent etc.
     * @return {String}          The logged in JWT token
     */
    merchantLogin(username, password, context) {

        let userSession;
        let userToken;
        let shqUserSession;

        let source = constants.source.merchant;

        return this.shq.merchantLogin(username, password)
            .then((session) => {
                shqUserSession = session;
                this.metrics.increment('service.merchant_login.success');
                this.logger.info(`Merchant: ${session.email} Logged In Successfully`);

                userSession = this._getUserSessionData(session.merchant_id, session.email, source, '');

                return this._createAuthenticationToken(userSession);
            })
            .then((token) => {
                userToken = token;

                // a jwt token is returned by this system, the shq session token is internal knowledge
                return this.jwt.createToken(token.id, config.jwt.issuer, userSession.id, userSession.email,
                    config.jwt.expiry);

            })
            .then(jwt => {

                shqUserSession.auth_token = jwt;

                let promises = [];

                promises.push(
                    AuthenticationToken.forge({ id: userToken.id, token: jwt }).save()
                );

                promises.push(
                    this._loginAttempt(context, true, userToken.id, source)
                );

                return Promise.all(promises).then(() => {

                    let cacheData = this._getUserSessionData(userSession.id, userSession.email, userSession.type, '');

                    this.cache.set(this._authenticationCacheKey(userToken.id, userSession.email), cacheData,
                        config.redis.token_expiry);

                    return shqUserSession;
                });
            })
            .catch((err) => {
                this.metrics.increment('service.merchant_login.error');
                this.logger.info('Error authenticating SHQ Merchant ' + err.toString());
                this._loginAttempt(context, false);
                throw err;
            });
    }

    /**
     * Authenticate api key and secret
     * @param key
     * @param secret
     * @param context
     * @returns {*}
     */
    apiLogin(key, secret, context) {

        let userSession;
        let userToken;

        let source = constants.source.merchant_api;

        let cacheKey = this._authenticationCacheKey(source, `${key}:${secret}`);

        return this.cache.get(cacheKey)
            .then((data) => {

                if (data) {
                    return { token: data };
                } else {

                    return new ApiUser({ api_key: key }).fetch({ require: true })
                        .then(apiUser => {

                            let merchantId = apiUser.attributes.merchant_id;
                            let email = apiUser.attributes.email;

                            let password = this._getApiHashedPassword(key, secret, merchantId);

                            if (apiUser.attributes.api_secret === password) {

                                this.metrics.increment('service.api_authenticate.success');
                                this.logger.info(`Merchant: ${email} Logged In Successfully Via API`);

                                userSession = this._getUserSessionData(merchantId, email, source, '');

                                return this._createAuthenticationToken(userSession);

                            } else {
                                this.metrics.increment('service.api_authenticate.invalid_credential');
                                throw new errors.InvalidCredentialsError('The credentials provided is invalid');
                            }

                        })
                        .then((token) => {
                            userToken = token;

                            // a jwt token is returned by this system, the shq session token is internal knowledge
                            return this.jwt.createToken(token.id, config.jwt.issuer, userSession.id, userSession.email,
                                config.jwt.expiry);
                        })
                        .then(jwt => {

                            let promises = [];

                            promises.push(
                                AuthenticationToken.forge({ id: userToken.id, token: jwt }).save()
                            );

                            promises.push(
                                this._loginAttempt(context, true, userToken.id, source)
                            );

                            return Promise.all(promises).then(() => {

                                let cacheData = this._getUserSessionData(userSession.id, userSession.email,
                                    userSession.type, '');

                                this.cache.set(this._authenticationCacheKey(source, `${key}:${secret}`), jwt,
                                    config.redis.token_expiry);
                                this.cache.set(this._authenticationCacheKey(userToken.id, userSession.email), cacheData,
                                    config.redis.token_expiry);

                                return { token: jwt };
                            });
                        })
                        .catch((err) => {

                            switch (err.constructor) {
                                case errors.InvalidApiKeyError:
                                    this.metrics.increment('service.api_key.not_found');
                                    break;

                                default:
                                    this.metrics.increment('service.api_authenticate.error');
                            }

                            this.logger.error('Error authenticating SHQ merchant api' + err.message);
                            this._loginAttempt(context, false);
                            throw err;
                        });

                }
            });
    }

    /**
     * Create api credentials for merchant
     * @param merchantId
     * @param email
     * @returns {*}
     */
    createApiUser(merchantId, email) {

        let credential = this._generateApiCredentials();

        let key = credential.api_key;
        let secret = credential.api_secret;

        let hashedSecret = this._getApiHashedPassword(key, secret, merchantId);

        return new ApiUser({ api_key: key, api_secret: hashedSecret, merchant_id: merchantId, email: email }).save()
            .then(() => {
                this.metrics.increment('service.api_user.create.success');
                this.logger.info(`Api credentials generated for merchant ${email} successfully`);
                return {
                    api_key: key,
                    api_secret: secret
                };
            })
            .catch(err => {
                this.metrics.increment('service.api_user.create.error');
                this.logger.error('Error creating merchant api credentials ' + err.toString());
            });
    }

    /**
     * Validates that a token is still valid/active
     * @param  {String} token   The JWT token provided by the user
     * @param  {String} queryName   The query provided by the user
     * @param  {Object} context The context around the login attempt; ip address, user agent etc.
     * @return {Boolean}         The logged in JWT token
     */
    verify(token, queryName) {
        return this.jwt.verifyToken(token, config.jwt.issuer)
            .then(verifiedToken => {

                let cacheKey = this._authenticationCacheKey(verifiedToken.jti, verifiedToken.email);

                return this.cache.get(cacheKey)
                    .then((data) => {

                        let source = '';

                        if (data) {

                            source = data.type;

                            if (source === constants.source.admin) {
                                //noinspection JSDuplicatedDeclaration
                                let permission = this._translateQueryNameToPermission(source, queryName);

                                if (!(permission in data.permissions)) {
                                    throw errors.UnAuthorizeAccess('Token is not authorized for operation');
                                }
                            }

                            return true;
                        } else {
                            return new AuthenticationToken({ id: verifiedToken.jti }).fetch()
                                .then(authToken => {
                                    if (!authToken) {
                                        this.metrics.increment('service.verify.token.not_found');
                                        throw errors.InvalidJwt('Token does not exist');
                                    }

                                    if (!authToken.attributes.is_active) {
                                        this.metrics.increment('service.verify.token.not_active');
                                        throw errors.InvalidJwt('Token is not active');
                                    }

                                    source = authToken.attributes.source;

                                    let permissions = '';

                                    if (source === constants.source.admin) {
                                        permissions = JSON.parse(authToken.attributes.permissions);

                                        let permission = this._translateQueryNameToPermission(source, queryName);

                                        if (!(permission in permissions)) {
                                            throw errors.UnAuthorizeAccess('Token is not authorized for operation');
                                        }
                                    }

                                    let data = {
                                        id: authToken.attributes.user_id,
                                        email: authToken.attributes.email,
                                        type: source,
                                        permissions: permissions
                                    };

                                    this.cache.set(cacheKey, data, config.redis.token_expiry);

                                    return true;
                                });
                        }
                    });

            });
    }

    logout(token) {

        return this.jwt.verifyToken(token, config.jwt.issuer)
            .then(token => {

                let tokenId = token.jti;

                AuthenticationToken.forge({ id: tokenId, is_active: 0 }).save();

                this.cache.del(this._authenticationCacheKey(token.jti, token.email));

                this.logger.info(`User: ${token.email} Logged Out Successfully`);

                return true;
            });
    }

    /**
     * Get token with its permissions
     * @param token
     * @returns {*}
     */
    token(token) {

        return this.jwt.verifyToken(token, config.jwt.issuer)
            .then(verifiedToken => {

                let cacheKey = this._authenticationCacheKey(verifiedToken.jti, verifiedToken.email);

                return this.cache.get(cacheKey)
                    .then((data) => {

                        if (data) {
                            this.logger.info(`User: ${data.email} Token Verified From Cache`);
                            return data;
                        } else {
                            return new AuthenticationToken({ id: verifiedToken.jti }).fetch()
                                .then(authToken => {
                                    if (!authToken) {
                                        this.metrics.increment('service.verify.token.not_found');
                                        throw errors.InvalidJwt('Token does not exist');
                                    }

                                    if (!authToken.attributes.is_active) {
                                        this.metrics.increment('service.verify.token.not_active');
                                        throw errors.InvalidJwt('Token is not active');
                                    }

                                    let data = {
                                        id: authToken.attributes.user_id,
                                        email: authToken.attributes.email,
                                        type: authToken.attributes.source,
                                        permissions: (authToken.attributes.permissions) ?
                                            JSON.parse(authToken.attributes.permissions) : ''
                                    };

                                    this.cache.set(cacheKey, data, config.redis.token_expiry);

                                    this.logger.info(`User: ${data.email} Token Verified`);

                                    return data;
                                });
                        }
                    })
                    .catch(err => {
                        this.logger.error(`Token Verification Failed ${err.toString()}`);

                        throw err;
                    });

            });

    }

    _createAuthenticationToken(shqSessionToken) {
        let tokenModel = new AuthenticationToken({
            user_id: shqSessionToken.id,
            source: shqSessionToken.type,
            email: shqSessionToken.email,
            is_active: true,
            permissions: shqSessionToken.permissions
        });

        return tokenModel.save();
    }

    _loginAttempt(context, successful, accessToken, source) {
        let token = accessToken || undefined;

        let loginAttempt = new LoginAttempt({
            ip: context.ipAddress,
            user_agent: context.userAgent,
            is_social: false,
            is_successful: successful,
            source: source || '',
            authentication_token_id: token
        });

        return loginAttempt.save();
    }

    /**
     * Form the cache key for authenticated user.
     * @param id
     * @param email
     * @returns {string}
     * @private
     */
    _authenticationCacheKey(id, email) {

        return `shq:authentication:${id}:${email}`;
    }

    /**
     * Transform gateway query name to permission structure on SHQ
     * This is done by converting queryName in camel case to dot. e.g getContent =>  get.content
     * @param source
     * @param queryName
     * @returns {string}
     */
    _translateQueryNameToPermission(source, queryName) {

        let query = queryName.replace(/\W+/g, '.').replace(/([a-z\d])([A-Z])/g, '$1.$2').toLowerCase();

        return source + '.' + query;
    }

    /**
     * Consturct data needed for user session
     * @param userId
     * @param email
     * @param source
     * @param permissions
     * @returns {{id: *, email: *, type: *, permissions: *}}
     * @private
     */
    _getUserSessionData(userId, email, source, permissions) {

        return {
            id: userId,
            email: email,
            type: source,
            permissions: permissions
        };
    }

    /**
     * Generate a hash from api credentials
     * @param key
     * @param secret
     * @param merchantId
     * @returns {*}
     */
    _getApiHashedPassword(key, secret, merchantId) {

        let hashKey = `${key}:${merchantId}:${secret}`;

        return crypto.createHash('sha256').update(hashKey, 'utf8').digest('hex');
    }

    /**
     * Generate api key and secret
     * @param
     * @private
     */
    _generateApiCredentials() {

        return {
            api_key: credentialGen.apikey(config.api_keys.api_key_length),
            api_secret: credentialGen.apikey(config.api_keys.api_secret_length)
        };
    }
}

module.exports = AuthenticationService;
