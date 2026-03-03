const OpenAI = require("openai");
const config = require("../config/config");
const Logger = require("../utils/logger");

class LLMClient {

    static client = new OpenAI({
        apiKey: config.openaiApiKey
    });

    static async getCandidates(prompt) {

        try {

            const response = await this.client.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: "You return only JSON." },
                    { role: "user", content: prompt }
                ],
                temperature: 0.2
            });

            const content = response.choices[0].message.content;

            return content;

        } catch (error) {
            Logger.error("OpenAI call failed.");
            throw error;
        }
    }
}

module.exports = LLMClient;