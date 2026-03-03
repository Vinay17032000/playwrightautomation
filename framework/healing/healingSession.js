class HealingSession {

    static sessionMap = new Map(); // keyed by test id

    static init(testId) {

        if (!this.sessionMap.has(testId)) {
            this.sessionMap.set(testId, {
                healingCount: 0,
                llmCalls: 0,
                domSnapshot: null,
                urlAtSnapshot: null,
                startTime: Date.now()
            });
        }

        return this.sessionMap.get(testId);
    }

    static get(testId) {
        return this.sessionMap.get(testId);
    }

    static incrementHealing(testId) {
        const session = this.get(testId);
        if (session) session.healingCount++;
    }

    static incrementLLM(testId) {
        const session = this.get(testId);
        if (session) session.llmCalls++;
    }

    static setDomSnapshot(testId, snapshot, url) {
        const session = this.get(testId);
        if (session) {
            session.domSnapshot = snapshot;
            session.urlAtSnapshot = url;
        }
    }

    static getDomSnapshot(testId, currentUrl) {
        const session = this.get(testId);

        if (!session) return null;

        // Reuse only if same URL
        if (session.urlAtSnapshot === currentUrl) {
            return session.domSnapshot;
        }

        return null;
    }

    static shouldAbort(testId, config) {

        const session = this.get(testId);
        if (!session) return false;

        if (session.healingCount >= config.maxHealingsPerTest) {
            return true;
        }

        if (session.llmCalls >= config.maxLLMCallsPerTest) {
            return true;
        }

        return false;
    }
}

module.exports = HealingSession;