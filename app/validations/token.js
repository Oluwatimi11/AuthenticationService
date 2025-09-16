'use strict';

var joi = require('konga-joi');

module.exports = {
    token: joi.string().required()
};
