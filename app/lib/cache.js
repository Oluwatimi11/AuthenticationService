'use strict';

class CacheLib {

    /**
     * Cache helper constructor
     *
     * @constructor
     * @param {cache} cache instance of konga-redis
     * @param {logger} logger instance of konga-logging
     */
    constructor(cache, logger) {
        this.cache = cache;
        this.logger = logger;
    }

    /**
     * Get key from cache
     *
     * @param key
     */
    get(key) {

        return new Promise(resolve => {
            this.cache.get(key, (data) => {
                data = (data) ? JSON.parse(data) : null;
                return resolve(data);
            });
        });
    }

    /**
     * Set data in cache
     *
     * @param key
     * @param data
     */
    set(key, data, ttl) {
        data = JSON.stringify(data);
        this.cache.set(key, data, ttl);
    }

    /**
     * Invalidate record in cache
     *
     * @param key
     */
    del(key) {
        this.cache.del(key);
    }

}

module.exports = CacheLib;
