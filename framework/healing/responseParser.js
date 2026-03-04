const Logger = require("../utils/logger");

class ResponseParser {

  static parse(response) {

    if (!response) return [];

    try {

      // 🔵 Extract JSON array from LLM response
      const match = response.match(/\[[\s\S]*\]/);

      if (!match) {
        Logger.error("Failed to locate JSON in LLM response.");
        return [];
      }

      const json = match[0];

      const parsed = JSON.parse(json);

      if (!Array.isArray(parsed)) {
        Logger.error("LLM response JSON is not an array.");
        return [];
      }

      // Validate candidate structure
      return parsed.filter(item =>
        item &&
        typeof item.strategy === "string" &&
        item.value !== undefined
      );

    } catch (err) {

      Logger.error("Failed to parse LLM response.");
      return [];
    }
  }

}

module.exports = ResponseParser;