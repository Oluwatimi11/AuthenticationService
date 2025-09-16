'use strict';

var joi = require('konga-joi');

module.exports = {
    code: joi.string().max(150).required()
};
