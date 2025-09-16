/**
 @description Define errors available in project
 **/

'use strict';

var create = require('custom-error-generator');

module.exports = {
    InvalidVersion: create('InvalidVersion', { code: 'INVALID_VERSION' }),

    MethodNotImplemented: create('MethodNotImplemented', { code: 'METHOD_NOT_IMPLEMENTED' }),

    InvalidParams: create('InvalidParamsError', { code: 'INVALID_PARAMS' }),

    InternalServerError: create('InternalServerError', { code: 'INTERNAL_SERVER_ERROR' }),

    InvalidCredentialsError: create('InvalidCredentialsError', { code: 'INVALID_CREDENTIALS' }),

    IssuerPrivateKeyNotFound: create('IssuerPrivateKeyNotFound', { code: 'ISSUER_PRIVATE_KEY_NOT_FOUND' }),

    IssuerPublicKeyNotFound: create('IssuerPublicKeyNotFound', { code: 'ISSUER_PUBLIC_KEY_NOT_FOUND' }),

    InvalidJwt: create('InvalidJwt', { code: 'INVALID_JWT' }),

    UnableToGenerateJwt: create('UnableToGenerateJwt', { code: 'UNABLE_TO_GENERATE_JWT' }),

    InvalidSession: create('InvalidSession', { code: 'INVALID_SESSION' }),

    UnAuthorizeAccess: create('UnAuthorizeAccess', { code: 'UNAUTHORIZE_ACCESS' }),

    APIError: create('APIError', { code: 'API_ERROR' }),

    InvalidApiKeyError: create('InvalidApiKeyError', { code: 'INVALID_API_KEY' }),
};
