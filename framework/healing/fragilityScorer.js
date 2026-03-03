class FragilityScorer {

  static score(strategy, selector, action = null) {

    if (!strategy || !selector) return 0;

    let score = 0;

    // 🔹 Base Strategy Score
    switch (strategy) {

      case "id":
        score = 0.7;
        break;

      case "getByTestId":
        score = 0.85;
        break;

      case "getByRole":
        score = 0.75;
        break;

      case "getByLabel":
        score = 0.7;
        break;

      case "css":
        score = 0.6;
        break;

      case "getByText":
        score = 0.55;
        break;

      default:
        score = 0.4;
    }

    // 🔵 Depth Penalty (Long CSS Chains)
    const depth = (selector.match(/>/g) || []).length;
    if (depth >= 3) score -= 0.15;
    if (depth >= 5) score -= 0.25;

    // 🔵 nth selector penalty
    if (selector.includes("nth=")) {
      score -= 0.1;
    }

    // 🔵 Context-Aware Boosting

    if (action) {

      // Fill actions prefer ID / Label
      if (action === "fill") {
        if (strategy === "id") score += 0.1;
        if (strategy === "getByLabel") score += 0.1;
      }

      // Click actions prefer role-based
      if (action === "click") {
        if (strategy === "getByRole") score += 0.1;
        if (strategy === "id") score += 0.05;
      }

      // Hover prefers role
      if (action === "hover") {
        if (strategy === "getByRole") score += 0.05;
      }
    }

    // 🔵 Ensure bounded score
    if (score > 1) score = 1;
    if (score < 0) score = 0;

    return Number(score.toFixed(2));
  }
}

module.exports = FragilityScorer;