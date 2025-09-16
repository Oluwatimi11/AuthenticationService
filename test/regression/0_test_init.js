'use strict';

const nock = require('nock');

afterEach(function() {
    nock.cleanAll();
});

let tokenProvider = require('test/helpers/tokenprovider_helper');
let logHelper     = require('test/helpers/logging_helper');
let cacheHelper   = require('test/helpers/cache_helper');

logHelper.mock();
tokenProvider.mock();
cacheHelper.mock();
