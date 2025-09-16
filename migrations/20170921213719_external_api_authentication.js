'use strict';

exports.up = function(knex) {
    return knex.schema
        .createTable('api_users', function(table) {
            table.bigincrements('id');
            table.string('api_key').unique().notNullable();
            table.string('api_secret').notNullable();
            table.integer('merchant_id').unique().notNullable();
            table.string('email').notNullable();
            table.timestamps();
        });
};

exports.down = function(knex) {
    return knex.schema
        .dropTable('api_users');
};
