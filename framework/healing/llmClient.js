const OpenAI = require("openai");
const config = require("../config/config");
const Logger = require("../utils/logger");

class LLMClient {

    static getClient() {

        if (!config.openaiApiKey) {
            throw new Error("OPENAI_API_KEY is missing. Healing cannot proceed.");
        }

        return new OpenAI({
            apiKey: config.openaiApiKey
        });
    }

    static async getCandidates(prompt) {

        try {

            const client = this.getClient(); // Lazy creation

            const response = await client.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: "You return only JSON." },
                    { role: "user", content: prompt }
                ],
                temperature: 0.0
            });

            return response.choices[0].message.content;

        } catch (error) {
            Logger.error("OpenAI call failed.");
            throw error;
        }
    }
}

module.exports = LLMClient;