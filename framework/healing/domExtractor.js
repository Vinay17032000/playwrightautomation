const Logger = require("../utils/logger");

class DomExtractor {
  static async extract(page) {
    if (page.isClosed()) {
      Logger.error("Page closed. Cannot extract DOM context.");
      return null;
    }

    try {
      const context = await page.evaluate(() => {
        function getInteractiveElements() {
          const elements = [];

          const selectors = [
            "button",
            "a",
            "input",
            "[role]",
            "[data-testid]",
            "[data-qa]",
            "[data-cy]",
          ];

          const nodeList = document.querySelectorAll(selectors.join(","));

          nodeList.forEach((el) => {
            if (!el.offsetParent) return; // skip hidden

            elements.push({
              tag: el.tagName.toLowerCase(),
              role: el.getAttribute("role"),
              text: el.innerText?.trim(),
              id: el.id,
              name: el.getAttribute("name"),
              type: el.getAttribute("type"),
              placeholder: el.getAttribute("placeholder"),
              ariaLabel: el.getAttribute("aria-label"),
              dataTestId: el.getAttribute("data-testid"),
              dataQa: el.getAttribute("data-qa"),
              dataCy: el.getAttribute("data-cy"),
            });
          });

          return elements.slice(0, 100); // limit size
        }

        return {
          url: window.location.href,
          title: document.title,
          interactiveElements: getInteractiveElements(),
        };
      });

      Logger.info(
        `Extracted ${context.interactiveElements.length} interactive elements.`,
      );
      return context;
    } catch (err) {
      Logger.error("Failed to extract DOM context.");
      return null;
    }
  }
}

module.exports = DomExtractor;
