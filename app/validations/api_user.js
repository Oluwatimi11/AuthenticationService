'use strict';

var joi = require('konga-joi');

module.exports = {
    merchant_id: joi.number().required(),
    email: joi.string().max(150).required()
};
