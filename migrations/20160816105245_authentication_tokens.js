'use strict';

exports.up = function(knex) {
    return knex.schema
        .createTable('authentication_tokens', function(table) {
            table.bigincrements('id');
            table.text('token');
            table.string('source');
            table.boolean('is_active').notNullable();
            table.integer('user_id').notNullable();
            table.string('email').notNullable();
            table.text('permissions');
            table.timestamps();
        });
};

exports.down = function(knex) {
    return knex.schema
        .dropTable('authentication_tokens');
};
