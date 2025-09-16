'use strict';

var joi = require('konga-joi');

module.exports = {
    key: joi.string().max(150).required(),
    secret: joi.string().max(150).required()
};
