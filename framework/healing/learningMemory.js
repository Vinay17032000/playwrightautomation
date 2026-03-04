const fs = require("fs");
const path = require("path");

const MEMORY_FILE = path.join(__dirname, "../../healing-learning.json");

class LearningMemory {
  static load() {
    if (!fs.existsSync(MEMORY_FILE)) {
      return [];
    }

    try {
      const data = fs.readFileSync(MEMORY_FILE, "utf-8");
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveMemory(memory) {
    fs.writeFileSync(MEMORY_FILE, JSON.stringify(memory, null, 2));
  }

  static learn(intent, healedSelector) {
    if (!intent || !healedSelector) return;

    const memory = this.load();

    const exists = memory.find((item) => item.intent === intent);

    if (exists) return;

    memory.push({
      intent,
      healedSelector,
      timestamp: new Date().toISOString(),
    });

    this.saveMemory(memory);
  }

  static find(intent) {
    if (!intent) return null;

    const memory = this.load();

    const match = memory.find((item) =>
      intent.toLowerCase().includes(item.intent.toLowerCase()),
    );

    return match || null;
  }
}

module.exports = LearningMemory;
