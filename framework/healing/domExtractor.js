const Logger = require("../utils/logger");

class DomExtractor {

  static async extract(page) {

    if (!page || page.isClosed()) {
      Logger.error("Page closed. Cannot extract DOM context.");
      return null;
    }

    try {

      const context = await page.evaluate(() => {

        function isVisible(el) {
          const style = window.getComputedStyle(el);
          return (
            el.offsetParent !== null &&
            style.visibility !== "hidden" &&
            style.display !== "none" &&
            !el.disabled
          );
        }

        function cleanText(text) {
          if (!text) return "";
          return text.trim().replace(/\s+/g, " ").slice(0, 120);
        }

        function getInteractiveElements() {

          const elements = [];

          const selectors = [
            "button",
            "a[href]",
            "input",
            "select",
            "textarea",
            "[role='button']",
            "[data-testid]",
            "[data-qa]",
            "[data-cy]"
          ];

          const nodeList = document.querySelectorAll(selectors.join(","));

          for (const el of nodeList) {

            if (!isVisible(el)) continue;

            const text = cleanText(el.innerText || el.value || "");

            elements.push({
              tag: el.tagName.toLowerCase(),
              role: el.getAttribute("role"),
              text,
              id: el.id || null,
              name: el.getAttribute("name"),
              type: el.getAttribute("type"),
              placeholder: el.getAttribute("placeholder"),
              ariaLabel: el.getAttribute("aria-label"),
              dataTestId: el.getAttribute("data-testid"),
              dataQa: el.getAttribute("data-qa"),
              dataCy: el.getAttribute("data-cy")
            });
          }

          // 🔥 PERFORMANCE CAP (very important)
          const MAX_ELEMENTS = 60;

          return elements.slice(0, MAX_ELEMENTS);
        }

        return {
          url: window.location.href,
          title: document.title,
          interactiveElements: getInteractiveElements()
        };

      });

      Logger.info(
        `Extracted ${context.interactiveElements.length} interactive elements.`
      );

      return context;

    } catch (err) {
      Logger.error("Failed to extract DOM context.");
      return null;
    }
  }
}

module.exports = DomExtractor;