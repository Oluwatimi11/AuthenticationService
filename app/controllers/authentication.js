'use strict';

const httpStatus = require('http-status');
const errors = require('app/errors');

const InvalidCredentialsError = errors.InvalidCredentialsError;
const InvalidApiKeyError = errors.InvalidApiKeyError;
const InvalidJwt = errors.InvalidJwt;

class AuthenticationController {

    /**
     * Class constructor
     *
     * @constructor
     */
    constructor(logger, authentication) {
        this.logger = logger;
        this.authentication = authentication;
    }

    /**
     * Helper function to extract the login context information used during the
     * logging of the login attempt.
     * @param  {Request} req Http request object
     * @return {Object}     Login http context; ip address, user agent etc.
     */
    _extractRequestContext(req) {
        let context = {};

        let userAgent = req.headers['user-agent'];
        if (userAgent) {
            context.userAgent = userAgent;
        }

        var ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
        if (ip) {
            context.ipAddress = ip;
        }

        return context;

    }

    /**
     * Endpoint to allow merchant to login and generate a JWT token to represent
     * their session.
     * @param  {Request}  req  The http request object
     * @param  {Response} res  The http response object
     * @param  {Function} next Callback to indicate that the next middleware can be initiated
     */
    merchantLogin(req, res, next) {
        let context = this._extractRequestContext(req);

        return this.authentication.merchantLogin(req.body.username, req.body.password, context)
            .then(session => {
                res.send(httpStatus.OK, session);

            }).catch(err => {
                let code = (err instanceof InvalidCredentialsError) ?
                    httpStatus.UNAUTHORIZED : httpStatus.INTERNAL_SERVER_ERROR;
                res.send(code, err);

            }).then(() => {
                return next();
            });
    }

    /**
     * Endpoint to allow admin to login and generate a JWT token to represent
     * their session. Admin uses google auth for authentication
     * @param  {Request}  req  The http request object
     * @param  {Response} res  The http response object
     * @param  {Function} next Callback to indicate that the next middleware can be initiated
     */
    adminLogin(req, res, next) {
        let context = this._extractRequestContext(req);

        return this.authentication.adminLogin(req.body.code, context)
            .then(session => {
                res.send(httpStatus.OK, session);

            }).catch(err => {
                let code = (err instanceof InvalidCredentialsError) ?
                    httpStatus.UNAUTHORIZED : httpStatus.INTERNAL_SERVER_ERROR;
                res.send(code, err);

            }).then(() => {
                return next();
            });
    }

    /**
     * Endpoint to authenticate api api and generate a JWT token to represent
     * their session.
     * @param  {Request}  req  The http request object
     * @param  {Response} res  The http response object
     * @param  {Function} next Callback to indicate that the next middleware can be initiated
     */
    apiLogin(req, res, next) {
        let context = this._extractRequestContext(req);

        return this.authentication.apiLogin(req.body.key, req.body.secret, context)
            .then(session => {
                res.send(httpStatus.OK, session);

            }).catch(err => {
                let code = (err instanceof InvalidCredentialsError || err instanceof InvalidApiKeyError) ?
                    httpStatus.UNAUTHORIZED : httpStatus.INTERNAL_SERVER_ERROR;
                res.send(code, err);

            }).then(() => {
                return next();
            });
    }

    createApiUser(req, res, next) {
        let context = this._extractRequestContext(req);

        return this.authentication.createApiUser(req.body.merchant_id, req.body.email, context)
            .then(session => {
                res.send(httpStatus.OK, session);

            }).catch(err => {
                let code = (err instanceof InvalidCredentialsError) ?
                    httpStatus.UNAUTHORIZED : httpStatus.INTERNAL_SERVER_ERROR;
                res.send(code, err);

            }).then(() => {
                return next();
            });
    }

    /**
     * Endpoint to check that a JWT token is still valid ("logged in" / active)
     * Endpoint uses POST instead of GET
     * @param  {Request}  req  The http request object
     * @param  {Response} res  The http response object
     * @param  {Function} next Callback to indicate that the next middleware can be initiated
     */
    verify(req, res, next) {
        let context = this._extractRequestContext(req);

        return this.authentication.verify(req.body.token, req.body.query, context)
            .then(() => {
                res.send(httpStatus.OK, {});
            })
            .catch(err => {
                let code = (err instanceof InvalidJwt) ? httpStatus.UNAUTHORIZED : httpStatus.INTERNAL_SERVER_ERROR;

                res.send(code, err);
            })
            .then(() => {
                return next();
            });
    }

    /**
     * Endpoint logout user based on JWT token
     * @param  {Request}  req  The http request object
     * @param  {Response} res  The http response object
     * @param  {Function} next Callback to indicate that the next middleware can be initiated
     */
    logout(req, res, next) {

        let context = this._extractRequestContext(req);

        return this.authentication.logout(req.params.token, context)
            .then(() => {
                res.send(httpStatus.OK, {});
            })
            .catch(err => {

                let code;

                switch (err.constructor) {

                    case errors.InvalidSession:
                        code = httpStatus.BAD_REQUEST;
                        break;
                    case errors.InvalidJwt:
                        code = httpStatus.UNAUTHORIZED;
                        break;
                    default:
                        code = httpStatus.INTERNAL_SERVER_ERROR;
                }

                res.send(code, err);
            })
            .then(() => {
                return next();
            });
    }

    /**
     * Get the a token details with permission attached to it
     * This is put in place so that SHQ can rely on the token generated from this service instead of generating
     * its on token.
     * @param req
     * @param res
     * @param next
     * @returns {*}
     */
    token(req, res, next) {

        let context = this._extractRequestContext(req);

        return this.authentication.token(req.params.token, context)
            .then((data) => {
                res.send(httpStatus.OK, data);
            })
            .catch(err => {

                let code;

                switch (err.constructor) {

                    case errors.InvalidSession:
                        code = httpStatus.BAD_REQUEST;
                        break;
                    case errors.InvalidJwt:
                        code = httpStatus.UNAUTHORIZED;
                        break;
                    default:
                        code = httpStatus.INTERNAL_SERVER_ERROR;
                }

                res.send(code, err);
            })
            .then(() => {
                return next();
            });
    }
}

module.exports = AuthenticationController;
