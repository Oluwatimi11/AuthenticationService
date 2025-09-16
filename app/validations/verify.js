'use strict';

var joi = require('konga-joi');

module.exports = {
    token: joi.string().min(2).max(1000).required(),
    query: joi.string().min(2).max(100).required()
};
