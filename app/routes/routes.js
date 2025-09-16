/**
 @description Setup routes
 **/

'use strict';

/** Application Routes **/
module.exports.setup = function setup(server, serviceLocator) {
    var authenticationController = serviceLocator.get('authenticationController');
    var status = serviceLocator.get('statusController');

    server.post({
        path: '/merchant/login',
        name: 'merchant_login',
        version: '1.0.0',
        validation: {
            body: require('app/validations/merchant_login')
        }
    }, (req, res, next) => authenticationController.merchantLogin(req, res, next));

    server.post({
        path: '/admin/login',
        name: 'admin_login',
        version: '1.0.0',
        validation: {
            body: require('app/validations/admin_login')
        }
    }, (req, res, next) => authenticationController.adminLogin(req, res, next));

    server.post({
        path: '/api/user',
        name: 'create_api_user',
        version: '1.0.0',
        validation: {
            body: require('app/validations/api_user')
        }
    }, (req, res, next) => authenticationController.createApiUser(req, res, next));

    server.post({
        path: '/api/authenticate',
        name: 'api_authenticate',
        version: '1.0.0',
        validation: {
            body: require('app/validations/api_authenticate')
        }
    }, (req, res, next) => authenticationController.apiLogin(req, res, next));

    server.post({
        path: '/verify/',
        name: 'verify',
        version: '1.0.0',
        validation: {
            body: require('app/validations/verify')
        }
    }, (req, res, next) => authenticationController.verify(req, res, next));

    server.del({
        path: '/logout/:token',
        name: 'logout',
        version: '1.0.0',
        validation: {
            params: require('app/validations/token')
        }
    }, (req, res, next) => authenticationController.logout(req, res, next));

    server.get({
        path: '/token/:token',
        name: 'get_token',
        version: '1.0.0',
        validation: {
            params: require('app/validations/token')
        }
    }, (req, res, next) => authenticationController.token(req, res, next));

    server.get({
        path: '/status',
        name: 'get_health_status',
        version: '1.0.0'
    }, (req, res, next) => status.get(req, res, next));
};
