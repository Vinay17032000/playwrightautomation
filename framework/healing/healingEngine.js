const FailureClassifier = require("./failureClassifier");
const Logger = require("../utils/logger");
const LocatorCache = require("./locatorCache");
const DomExtractor = require("./domExtractor");
const PromptBuilder = require("./promptBuilder");
const LLMClient = require("./llmClient");
const ResponseParser = require("./responseParser");
const CandidateValidator = require("./candidateValidator");
const FragilityScorer = require("./fragilityScorer");
const HealingSession = require("./healingSession");
const config = require("../config/config");
const LearningMemory = require("./learningMemory");
const StrategyLearner = require("./strategyLearner");

class HealingEngine {
  static STRATEGY_PRIORITY = {
    id: 1,
    getByTestId: 2,
    getByRole: 3,
    getByLabel: 4,
    css: 5,
    getByText: 6,
  };

  /* ------------------------------------------------ */
  /* ---------------- UTILITIES --------------------- */
  /* ------------------------------------------------ */

  static normalizeSelector(selector) {
    if (!selector) return selector;
    return selector
      .replace(/\s*>>\s*nth=\d+/g, "")
      .replace(/^internal:/, "")
      .trim();
  }

  static extractIntentKeyword(intent) {
    if (!intent) return "";

    const GENERIC_WORDS = [
      "button",
      "link",
      "field",
      "input",
      "textbox",
      "icon",
      "dropdown",
      "menu",
    ];

    let cleaned = intent.toLowerCase();

    for (const word of GENERIC_WORDS) {
      cleaned = cleaned.replace(word, "");
    }

    return cleaned.trim();
  }

  static levenshtein(a, b) {
    const matrix = Array.from({ length: b.length + 1 }, () => []);

    for (let i = 0; i <= b.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1,
          );
        }
      }
    }

    return matrix[b.length][a.length];
  }

  static similarity(a, b) {
    if (!a || !b) return 0;
    const distance = this.levenshtein(a, b);
    return 1 - distance / Math.max(a.length, b.length);
  }

  static deduplicateCandidates(candidates) {
    const seen = new Set();
    const unique = [];

    for (const candidate of candidates) {
      const signature =
        typeof candidate.value === "object"
          ? `${candidate.strategy}:${JSON.stringify(candidate.value)}`
          : `${candidate.strategy}:${candidate.value}`;

      const normalized = signature.toLowerCase();

      if (!seen.has(normalized)) {
        seen.add(normalized);
        unique.push(candidate);
      }
    }

    return unique;
  }

  /* ------------------------------------------------ */
  /* -------- STRICT MODE INTELLIGENT RESOLUTION ---- */
  /* ------------------------------------------------ */

  static async attemptStrictModeResolution(context, testId) {
    Logger.info("Strict mode detected. Intelligent disambiguation started.");

    const locator = context.originalLocator;
    const count = await locator.count();

    if (count <= 1) return false;

    const keyword = this.extractIntentKeyword(context.intent);
    if (!keyword) return false;

    const candidates = [];

    for (let i = 0; i < count; i++) {
      const element = locator.nth(i);

      if (!(await element.isVisible())) continue;

      const textContent = (await element.innerText()).toLowerCase();
      const role = await element.getAttribute("role");

      let score = this.similarity(keyword, textContent);

      if (textContent === keyword) score += 0.2;

      if (context.action === "click" && role === "button") {
        score += 0.1;
      }

      candidates.push({ index: i, score });
    }

    if (!candidates.length) return false;

    candidates.sort((a, b) => b.score - a.score);

    const best = candidates[0];
    const second = candidates[1];

    Logger.info(`Strict scoring → best: ${best.score.toFixed(2)}`);

    if (best.score >= 0.65 && (!second || best.score - second.score >= 0.15)) {
      Logger.info("Strict mode safely resolved via scoring.");

      const resolved = locator.nth(best.index);
      await this.retryAction(context, resolved, testId);
      return true;
    }

    Logger.warn("Strict mode resolution confidence insufficient.");
    return false;
  }

  /* ------------------------------------------------ */
  /* ---------------- HEALING FLOW ------------------ */
  /* ------------------------------------------------ */

  static async healAndRetry(context) {
    if (!context.page || context.page.isClosed()) {
      throw context.error;
    }

    Logger.warn("Healing triggered.");

    const testId = context.page;
    HealingSession.init(testId);

    if (HealingSession.shouldAbort(testId, config)) {
      throw context.error;
    }

    const classification = FailureClassifier.classify(context.error);

    if (classification.type === "strict_mode") {
      const resolved = await this.attemptStrictModeResolution(context, testId);
      if (resolved) return;
    }

    /* ---------------- SMART RETRY ---------------- */

    if (classification.retriable) {
      try {
        const count = await context.originalLocator.count();
        if (count === 0) throw context.error;

        switch (context.action) {
          case "click":
            await context.originalLocator.click({ timeout: 1200 });
            break;

          case "fill":
            await context.originalLocator.fill(context.value, {
              timeout: 1200,
            });
            break;
        }

        Logger.info("Smart retry succeeded.");
        return;
      } catch (retryError) {
        context.error = retryError;
      }
    }

    HealingSession.incrementHealing(testId);

    const originalSelector = context.originalLocator.toString();
    const currentUrl = context.page.url();

    /* ---------------- CACHE CHECK ---------------- */

    const cached = LocatorCache.find(originalSelector, currentUrl);

    if (cached) {
      Logger.info("Using cached healed locator.");
      const healedLocator = context.page.locator(cached.healedSelector);
      return await this.retryAction(context, healedLocator, testId);
    }

    /* ---------------- LEARNING MEMORY CHECK ---------------- */

    const learned = LearningMemory.find(context.intent);

    if (learned) {
      Logger.info("Using learned locator from memory.");

      const locator = context.page.locator(learned.healedSelector);

      return await this.retryAction(context, locator, testId);
    }

    /* ---------------- DOM EXTRACTION ---------------- */

    const domContext = await DomExtractor.extract(context.page);

    if (!domContext) throw context.error;

    /* ---------------- LLM HEALING ---------------- */

    const prompt = PromptBuilder.build(context, domContext);

    const rawResponse = await LLMClient.getCandidates(prompt);

    let candidates = ResponseParser.parse(rawResponse);

    candidates.sort((a, b) => {
      const baseA = this.STRATEGY_PRIORITY[a.strategy] ?? 99;
      const baseB = this.STRATEGY_PRIORITY[b.strategy] ?? 99;

      const learnedA = StrategyLearner.getPriority(a.strategy);
      const learnedB = StrategyLearner.getPriority(b.strategy);

      return baseA + learnedA - (baseB + learnedB);
    });

    candidates = this.deduplicateCandidates(candidates);

    const validatedResult = await CandidateValidator.validate(
      context.page,
      candidates,
      context,
      config,
    );

    if (!validatedResult) throw context.error;

    const { locator, strategy } = validatedResult;

    const selectorString = this.normalizeSelector(
      locator._selector || locator.toString(),
    );

    const confidence = FragilityScorer.score(
      strategy,
      selectorString,
      context.action,
    );

    if (confidence < config.minimumConfidenceScore) {
      throw context.error;
    }

    /* ---------------- SAVE CACHE ---------------- */

    LocatorCache.save(originalSelector, currentUrl, selectorString, confidence);

    /* ---------------- SAVE LEARNING MEMORY ---------------- */

    LearningMemory.learn(context.intent, selectorString);

    StrategyLearner.record(strategy);

    return await this.retryAction(context, locator, testId);
  }

  /* ------------------------------------------------ */
  /* -------- NAVIGATION-STABLE RETRY ACTION -------- */
  /* ------------------------------------------------ */

  static async retryAction(context, locator, testId) {
    if (!context.page || context.page.isClosed()) {
      throw context.error;
    }

    switch (context.action) {
      case "click": {
        const clickPromise = locator.click({
          timeout: config.healingActionTimeout,
          force: true,
          noWaitAfter: true,
        });

        const navPromise = context.page
          .waitForNavigation({
            timeout: 2000,
          })
          .catch(() => null);

        await Promise.allSettled([clickPromise, navPromise]);

        await context.page.waitForLoadState("domcontentloaded").catch(() => {});

        break;
      }

      case "fill":
        await locator.fill(context.value, {
          timeout: config.healingActionTimeout,
        });
        break;

      case "hover":
        await locator.hover({
          timeout: config.healingActionTimeout,
        });
        break;

      case "select":
        await locator.selectOption(context.value, {
          timeout: config.healingActionTimeout,
        });
        break;
    }

    Logger.info("Healing retry succeeded.");

    if (testId) {
      HealingSession.setDomSnapshot(testId, null, null);
    }
  }
}

module.exports = HealingEngine;
