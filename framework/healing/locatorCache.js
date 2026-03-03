const fs = require('fs');
const path = require('path');
const config = require('../config/config');
const Logger = require('../utils/logger');

const CACHE_PATH = path.join(process.cwd(), config.healingCacheFile);

class LocatorCache {

    static load() {
        if (!fs.existsSync(CACHE_PATH)) {
            return [];
        }
        return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf-8'));
    }

    static save(originalSelector, url, healedSelector, score) {
        const cache = this.load();

        cache.push({
            originalSelector,
            url,
            healedSelector,
            score,
            timestamp: new Date().toISOString()
        });

        fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
        Logger.info('Healed locator cached.');
    }

    static find(originalSelector, url) {
        const cache = this.load();

        return cache.find(entry =>
            entry.originalSelector === originalSelector &&
            url.includes(entry.url)
        );
    }
}

module.exports = LocatorCache;