'use strict';

let bookshelf = require('app/bookshelf');

let AuthenticationToken = bookshelf.Model.extend({
    tableName: 'authentication_tokens',
    hasTimestamps: true,

    loginAttempts: function() {
        return this.hasMany('LoginAttempt');
    }
});

module.exports = bookshelf.model('AuthenticationToken', AuthenticationToken);
