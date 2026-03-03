class PromptBuilder {
  static build(context, domContext) {
    return `
You are a Playwright locator healing engine.

Return ONLY valid JSON in this format:

{
  "candidates": [
    {
      "strategy": "getByRole | getByTestId | getByLabel | getByPlaceholder | getByText | id | css",
      "value": "string value",
      "confidence": 0.0-1.0
    }
  ]
}

Rules:
- Follow locator priority order strictly.
- Prefer data-testid.
- Then role + accessible name.
- Do NOT return XPath unless absolutely necessary.
- Return maximum 5 candidates.
- No explanation text.

Failing selector:
${context.originalLocator.toString()}

Element intent:
${context.intent}

Page URL:
${domContext.url}

Page Title:
${domContext.title}

Visible interactive elements:
${JSON.stringify(domContext.interactiveElements, null, 2)}
`;
  }
}

module.exports = PromptBuilder;
