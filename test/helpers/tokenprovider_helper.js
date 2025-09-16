'use strict';

let mockery = require('mockery');

module.exports = {
    mock: function(token) {
        token = token || 'test_token';

        mockery.enable({
            warnOnReplace: true,
            warnOnUnregistered: false
        });

        let tokenProviderMock = {
            create: function() {
                return {
                    getAccessToken: () => {
                        return Promise.resolve(token);
                    }
                };
            }
        };

        mockery.registerMock('konga-accesstoken-provider', tokenProviderMock);
    }
};
