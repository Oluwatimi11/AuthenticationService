'use strict';

let bookshelf = require('app/bookshelf');
let errors = require('app/errors');

let ApiUser = bookshelf.Model.extend({
    tableName: 'api_users',
    hasTimestamps: true,

    fetch: function() {
        return bookshelf.Model.prototype.fetch.apply(this, arguments)
            .catch(error => {
                if (error instanceof ApiUser.NotFoundError) {
                    throw new errors.InvalidApiKeyError('Invalid Api Key Provided');
                }

                throw error;
            });
    }
});

module.exports = bookshelf.model('ApiUser', ApiUser);
