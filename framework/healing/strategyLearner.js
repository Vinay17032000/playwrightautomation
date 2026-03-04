const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "../../healing-strategy-stats.json");

class StrategyLearner {
  static load() {
    if (!fs.existsSync(FILE)) return {};

    try {
      return JSON.parse(fs.readFileSync(FILE, "utf-8"));
    } catch {
      return {};
    }
  }

  static save(stats) {
    fs.writeFileSync(FILE, JSON.stringify(stats, null, 2));
  }

  static record(strategy) {
    if (!strategy) return;

    const stats = this.load();

    stats[strategy] = (stats[strategy] || 0) + 1;

    this.save(stats);
  }

  static getPriority(strategy) {
    const stats = this.load();

    const count = stats[strategy] || 0;

    return -count;
    // negative so higher success comes first in sorting
  }
}

module.exports = StrategyLearner;
