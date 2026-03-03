const Logger = require('../utils/logger');

class ResponseParser {

    static parse(rawResponse) {

        try {
            const parsed = JSON.parse(rawResponse);

            if (!parsed.candidates || !Array.isArray(parsed.candidates)) {
                throw new Error("Invalid schema from LLM.");
            }

            return parsed.candidates;

        } catch (err) {
            Logger.error("Failed to parse LLM response.");
            return [];
        }
    }
}

module.exports = ResponseParser;