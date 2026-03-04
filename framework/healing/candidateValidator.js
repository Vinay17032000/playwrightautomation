const Logger = require("../utils/logger");

class CandidateValidator {

  static async validate(page, candidates, context, config) {

    if (!page || page.isClosed()) {
      return null;
    }

    const MAX = config.maxCandidatesToValidate || 5;

    for (const candidate of candidates.slice(0, MAX)) {

      try {

        if (!page || page.isClosed()) {
          return null;
        }

        let locator;

        switch (candidate.strategy) {

          case "getByRole":
            if (!candidate.value?.role) continue;

            locator = page.getByRole(candidate.value.role);

            if (candidate.value.name) {
              locator = locator.filter({ hasText: candidate.value.name });
            }
            break;

          case "getByTestId":
            if (!candidate.value) continue;
            locator = page.getByTestId(candidate.value);
            break;

          case "getByText":
            if (!candidate.value) continue;
            locator = page.getByText(candidate.value);
            break;

          case "getByLabel":
            if (!candidate.value) continue;
            locator = page.getByLabel(candidate.value);
            break;

          case "getByPlaceholder":
            if (!candidate.value) continue;
            locator = page.getByPlaceholder(candidate.value);
            break;

          case "id":
            if (!candidate.value) continue;
            locator = page.locator(`#${candidate.value}`);
            break;

          case "css":
            if (!candidate.value) continue;
            locator = page.locator(candidate.value);
            break;

          default:
            continue;
        }

        const count = await locator.count().catch(() => 0);
        if (count === 0) continue;

        // 🔵 Prefer exact single match (strict-safe)
        if (count === 1) {

          const single = locator;

          const isVisible = await single.isVisible().catch(() => false);
          if (!isVisible) continue;

          // 🔥 Click safety check
          if (context.action === "click") {

            const tagName = await single.evaluate(el =>
              el.tagName.toLowerCase()
            ).catch(() => null);

            if (!["button", "a", "input"].includes(tagName)) {
              continue;
            }
          }

          Logger.info(`Valid locator found using ${candidate.strategy}`);

          return {
            locator: single,
            strategy: candidate.strategy
          };
        }

        // 🔵 Multiple matches case
        // Only allow multi-match resolution for strong strategies
        if (
          count > 1 &&
          (candidate.strategy === "id" ||
           candidate.strategy === "getByTestId")
        ) {

          const first = locator.first();

          const isVisible = await first.isVisible().catch(() => false);
          if (!isVisible) continue;

          Logger.info(
            `Valid locator found using ${candidate.strategy} (multi-match resolved)`
          );

          return {
            locator: first,
            strategy: candidate.strategy
          };
        }

        // Otherwise skip ambiguous multi-match candidates

      } catch (err) {
        continue;
      }
    }

    return null;
  }
}

module.exports = CandidateValidator;