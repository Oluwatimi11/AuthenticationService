'use strict';

var knex = require('app/config/database');
let bookshelf = require('bookshelf')(knex);

// Resolve circular dependencies with relations
bookshelf.plugin('registry');

module.exports = bookshelf;
