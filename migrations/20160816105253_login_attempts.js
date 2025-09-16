'use strict';

exports.up = function(knex) {
    return knex.schema
        .createTable('login_attempts', function(table) {
            table.bigincrements('id');
            table.string('ip');
            table.string('user_agent');
            table.boolean('is_social').notNullable();
            table.boolean('is_successful').notNullable();
            table.string('source');
            table.biginteger('authentication_token_id').unsigned()
                .references('id')
                .inTable('authentication_tokens');
            table.timestamps();
        });
};

exports.down = function(knex) {
    return knex.schema.dropTable('login_attempts');
};
