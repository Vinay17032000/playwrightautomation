const Logger = require("../utils/logger");
const LocatorCache = require("./locatorCache");
const DomExtractor = require("./domExtractor");
const PromptBuilder = require("./promptBuilder");
const LLMClient = require("./llmClient");
const ResponseParser = require("./responseParser");
const CandidateValidator = require("./candidateValidator");
const FragilityScorer = require("./fragilityScorer");
const config = require("../config/config");

class HealingEngine {
  static async healAndRetry(context) {
    Logger.warn("Healing triggered.");

    const originalSelector = context.originalLocator.toString();
    const currentUrl = context.page.url();

    // 1️⃣ Check cache
    const cached = LocatorCache.find(originalSelector, currentUrl);

    if (cached) {
      Logger.info("Using cached healed locator.");

      const healedLocator = context.page.locator(cached.healedSelector);
      return await this.retryAction(context, healedLocator);
    }

    // 2️⃣ Extract structured DOM
    const domContext = await DomExtractor.extract(context.page);

    if (!domContext) {
      Logger.error("DOM extraction failed.");
      throw context.error;
    }

    // 3️⃣ Build prompt
    const prompt = PromptBuilder.build(context, domContext);

    // 4️⃣ Call OpenAI
    const rawResponse = await LLMClient.getCandidates(prompt);

    // 5️⃣ Parse response
    const candidates = ResponseParser.parse(rawResponse);

    if (!candidates.length) {
      Logger.error("No valid candidates returned from LLM.");
      throw context.error;
    }

    // 6️⃣ Validate candidates
    const validatedResult = await CandidateValidator.validate(
      context.page,
      candidates,
      context,
      config,
    );

    if (!validatedResult) {
      Logger.error("No candidate passed validation.");
      throw context.error;
    }

    const { locator, strategy } = validatedResult;

    // 7️⃣ Score validated strategy (NOT first candidate)
    const confidence = FragilityScorer.score(strategy);

    if (confidence < config.minimumConfidenceScore) {
      Logger.error(`Candidate confidence too low (${confidence}).`);
      throw context.error;
    }

    Logger.info(`Healing successful using ${strategy}`);

    // 8️⃣ Cache success
    LocatorCache.save(
      originalSelector,
      currentUrl,
      locator._selector || locator.toString(),
      confidence,
    );

    // 9️⃣ Retry original action
    return await this.retryAction(context, locator);
  }

  static async retryAction(context, locator) {
    if (context.page.isClosed()) {
      throw context.error;
    }

    if (context.action === "click") {
      await locator.click({ timeout: config.healingActionTimeout });
    }

    if (context.action === "fill") {
      await locator.fill(context.value, {
        timeout: config.healingActionTimeout,
      });
    }

    if (context.action === "hover") {
      await locator.hover({ timeout: config.healingActionTimeout });
    }

    if (context.action === "select") {
      await locator.selectOption(context.value, {
        timeout: config.healingActionTimeout,
      });
    }

    Logger.info("Healing retry succeeded.");
    return;
  }
}

module.exports = HealingEngine;
