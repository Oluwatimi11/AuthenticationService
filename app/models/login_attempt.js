'use strict';

let bookshelf = require('app/bookshelf');
require('app/models/authentication_token');

let LoginAttempt = bookshelf.Model.extend({
    tableName: 'login_attempts',
    hasTimestamps: true,

    authenticationToken: function() {
        return this.hasOne('AuthenticationToken');
    }

});

module.exports = bookshelf.model('LoginAttempt', LoginAttempt);
