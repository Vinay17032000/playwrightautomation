require('dotenv').config();

module.exports = {
    healingEnabled: process.env.HEALING_ENABLED === 'true',
    healingActionTimeout: 3000,
    minimumConfidenceScore: 0.4,
    maxCandidatesToValidate: 5,
    healingCacheFile: '.healing-cache.json',   // 🔥 ADD THIS BACK
    openaiApiKey: process.env.OPENAI_API_KEY
};