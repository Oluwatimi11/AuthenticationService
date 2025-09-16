'use strict';

var joi = require('konga-joi');

module.exports = {
    username: joi.string().max(150).required(),
    password: joi.string().max(75).required()
};
