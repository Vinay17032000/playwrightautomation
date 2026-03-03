class Logger {
    static info(message) {
        console.log(`[HEALING-INFO] ${message}`);
    }

    static warn(message) {
        console.warn(`[HEALING-WARN] ${message}`);
    }

    static error(message) {
        console.error(`[HEALING-ERROR] ${message}`);
    }
}

module.exports = Logger;