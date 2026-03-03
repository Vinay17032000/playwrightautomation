const Logger = require('../utils/logger');

class CandidateValidator {

    static async validate(page, candidates, context, config) {

        for (const candidate of candidates.slice(0, config.maxCandidatesToValidate)) {

            try {

                let locator;

                switch (candidate.strategy) {

                    case "getByRole":
                        if (!candidate.value?.role || !candidate.value?.name) continue;

                        locator = page.getByRole(candidate.value.role, {
                            name: candidate.value.name
                        });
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

                const count = await locator.count();

                if (count === 1 && await locator.isVisible()) {

                    Logger.info(`Valid locator found using ${candidate.strategy}`);

                    return {
                        locator,
                        strategy: candidate.strategy
                    };
                }

            } catch (err) {
                continue;
            }
        }

        return null;
    }
}

module.exports = CandidateValidator;