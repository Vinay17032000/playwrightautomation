require('dotenv').config();

module.exports = {
    healingEnabled: process.env.HEALING_ENABLED === 'true',
    healingActionTimeout: 4000,
    minimumConfidenceScore: 0.4,
    maxCandidatesToValidate: 5,
    healingCacheFile: '.healing-cache.json',
    openaiApiKey: process.env.OPENAI_API_KEY,

    // NEW
    maxHealingsPerTest: 10,
    maxLLMCallsPerTest: 10
};