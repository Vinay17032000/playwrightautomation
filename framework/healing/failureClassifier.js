class FailureClassifier {

    static classify(error) {

        if (!error || !error.message) {
            return { type: 'unknown', retriable: false };
        }

        const message = error.message.toLowerCase();

        // Strict mode violation (multiple matches)
        if (message.includes('strict mode violation')) {
            return { type: 'strict_mode', retriable: false };
        }

        // Element detached from DOM
        if (message.includes('detached')) {
            return { type: 'detached', retriable: true };
        }

        // Timeout waiting for locator
        if (message.includes('timeout')) {
            return { type: 'timeout', retriable: true };
        }

        // Navigation closed page
        if (message.includes('page has been closed')) {
            return { type: 'page_closed', retriable: false };
        }

        return { type: 'unknown', retriable: false };
    }
}

module.exports = FailureClassifier;