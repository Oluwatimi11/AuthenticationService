'use strict';

let moment = require('moment');
let config = require('app/config/config');

const errors = require('app/errors');

class Jwt {

    constructor(logger, metrics, jwt) {

        this.logger = logger;
        this.metrics = metrics;
        this.jwt = jwt;
    }

    /**
     * Create a JWT based on parameters received
     * @param jti  - Unique identifier of the token.
     * @param iss  - The token issuer, used to indicate who issued the token.
     * @param sub  - User ID that the token being issued to.
     * @param email - User email that token is being issued to.
     * @param exp - Token expiry in (seconds or hours)
     */
    createToken(jti, iss, sub, email, exp) {

        let token = {};

        token.jti = jti;
        token.iss = iss;
        token.sub = sub;
        token.iat = moment().unix();
        token.email = email;

        let options = {
            algorithm: config.jwt.algorithm,
            expiresIn: exp

        };

        let privateKey = config.jwt[iss + '_private_key'];

        return Promise.resolve()
            .then(() => {

                if (!privateKey) {
                    this.logger.error('Unable to find find issuer private key');
                    throw new errors.IssuerPrivateKeyNotFound('No private key found for issuer - ' + iss);
                }

                try {
                    return this.jwt.sign(token, privateKey, options);
                } catch (exception) {
                    throw new errors.UnableToGenerateJwt('Unable to generate JWT');
                }
            });
    }

    /**
     * Verifies a JWT against the current issuer public key
     * @param token - The JWT token to verify
     * @param iss - The token issuer
     */
    verifyToken(token, iss) {

        let publicKey = config.jwt[iss + '_public_key'];

        return Promise.resolve()
            .then(() => {

                if (!publicKey) {
                    throw new errors.IssuerPublicKeyNotFound('No public key found for issuer - ' + iss);
                }

                try {
                    this.jwt.verify(token, publicKey);
                    this.metrics.increment('shq_aas.token.validate.ok');
                    return this.jwt.decode(token);

                } catch (exception) {
                    this.metrics.increment('shq_aas.token.validate.error.invalid_token');
                    this.logger.error('Unable to validate JWT token - ' + token);
                    throw new errors.InvalidJwt('Invalid JWT provided');
                }
            });
    }

}

module.exports = Jwt;

