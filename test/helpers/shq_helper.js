'use strict';

const nock = require('nock');
const config = require('app/config/config');

class SHQMock {

    static successAdminLogin(token) {

        return nock(config.shq.url)
            .post('/v3/officers/authenticate?access_token=' + token)
            .reply(200, {
                status: 'success',
                data: {
                    profile: {
                        id: '492',
                        first_name: 'Femson',
                        last_name: 'Adeyeye',
                        email: 'adeyeye@konga.com',
                        is_active: '1',
                        group_id: '6',
                        last_login: '2017-05-10 13:43:34'
                    },
                    permissions: {
                        'v3.orders.stats': 'v3.orders.stats',
                        'v3.salesreports.merchants': 'v3.salesreports.merchants',
                        'service.create.content': 'service.create.content',
                        'service.get.content': 'service.get.content'
                    },
                    roles: [
                        {
                            entity_id: '1',
                            name: 'trading',
                            label: 'trading',
                            status: '1'
                        },
                        {
                            entity_id: '2',
                            name: 'officer',
                            label: 'officer',
                            status: '1'
                        },
                        {
                            entity_id: '12',
                            name: 'promo_management',
                            label: 'promo_management',
                            status: '1'
                        }
                    ],
                    auth_token: '4vqXftJrhcu7s~TSDNwc1CDOQaC5989d0967c7fd'
                }
            });
    }

    static successMerchantLogin(token) {
        return nock(config.shq.url)
            .post('/merchant/authenticate?access_token=' + token)
            .reply(200, {
                status: 'success',
                data: {
                    merchant_id: '55348',
                    vendor_id: '55348',
                    magento_vendor_id: '16832',
                    firstname: 'Jobifele',
                    lastname: 'Alaponle',
                    fullname: 'Jobifele Alaponle',
                    shop_name: 'Attributor0701',
                    vendor_name: 'Attributor0701',
                    email: 'jeuyr@gmail.com',
                    auth_token: '6RTZLdQWUHiD2oGd0MTVWPcsqU598adfdacb231'
                }
            });
    }

    static failedMerchantLoginEmail(token) {

        return nock(config.shq.url)
            .post('/merchant/authenticate?access_token=' + token)
            .reply(400, {
                status: 'error',
                message: 'Merchant Does Not Exist',
                code: 'E0016'
            });
    }

    static failedMerchantLoginPassword(token) {
        return nock(config.shq.url)
            .post('/merchant/authenticate?access_token=' + token)
            .reply(400, {
                error: 'error',
                message: 'Incorrect Username Or Password',
                code: 'E0010'
            });
    }

    static failedAdminLoginUnauthorized(token) {
        return nock(config.shq.url)
            .post('/v3/officers/authenticate?access_token=' + token)
            .reply(403, {
                error: 'error',
                message: 'Unauthorized Client for SHQ v3 access',
                code: 'E0009'
            });
    }

    static failedAdminLoginInvalidAccessCode(token) {
        return nock(config.shq.url)
            .post('/v3/officers/authenticate?access_token=' + token)
            .reply(403, {
                error: 'error',
                message: 'Error fetching OAuth2 access token, message: \'invalid_grant\'',
                code: 'E0009'
            });
    }

}

module.exports = SHQMock;
