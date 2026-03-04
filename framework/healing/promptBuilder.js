const Logger = require("../utils/logger");

class PromptBuilder {
  static extractKeyword(intent) {
    if (!intent) return "";

    const GENERIC = ["button", "link", "field", "input", "textbox", "icon"];

    let text = intent.toLowerCase();

    for (const word of GENERIC) {
      text = text.replace(word, "");
    }

    return text.trim();
  }

  static filterDomByAction(elements, action) {
    if (!elements) return [];

    switch (action) {
      case "fill":
        return elements.filter(
          (el) => el.tag === "input" || el.tag === "textarea",
        );

      case "click":
        return elements.filter(
          (el) => el.tag === "button" || el.tag === "a" || el.role === "button",
        );

      default:
        return elements;
    }
  }

  static filterDomByIntent(elements, keyword) {
    if (!keyword) return elements;

    return elements.filter((el) => {
      const text = (
        el.text ||
        el.id ||
        el.name ||
        el.placeholder ||
        el.ariaLabel ||
        ""
      ).toLowerCase();

      return text.includes(keyword);
    });
  }

  static build(context, domContext) {
    if (!domContext) {
      Logger.error("PromptBuilder received empty DOM context.");
      return "";
    }

    const keyword = this.extractKeyword(context.intent);

    let elements = domContext.interactiveElements;

    // 🔹 Filter by action
    elements = this.filterDomByAction(elements, context.action);

    // 🔹 Filter by intent keyword
    elements = this.filterDomByIntent(elements, keyword);

    // fallback if filtering removed everything
    if (!elements.length) {
      elements = domContext.interactiveElements.slice(0, 40);
    }

    const prompt = `
You are an expert QA automation engineer.

The following locator failed in a Playwright test.

Action:
${context.action}

Intent:
${context.intent}

Broken locator:
${context.originalLocator}

Page URL:
${domContext.url}

Relevant DOM elements:
${JSON.stringify(elements, null, 2)}

Provide the best locator candidates.

Return ONLY JSON array.

Example format:

[
 { "strategy": "id", "value": "login-button" },
 { "strategy": "getByRole", "value": { "role": "button", "name": "Login" } },
 { "strategy": "css", "value": "button.login-btn" }
]
`;

    return prompt;
  }
}

module.exports = PromptBuilder;
