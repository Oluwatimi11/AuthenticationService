'use strict';

let errors            = require('app/errors');
let OAuthTokenError   = errors.OAuthTokenError;
let OAUTH_TOKEN_ERROR = 'OAUTH_TOKEN_ERROR';

module.exports = function(tokenProvider) {
    return tokenProvider.getAccessToken()
        .catch(() => {
            return Promise.reject(new OAuthTokenError(
                'Unable to generate OAuth2 token for this service',
                OAUTH_TOKEN_ERROR
            ));
        });
};
