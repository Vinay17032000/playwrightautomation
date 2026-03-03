const HealingEngine = require('../healing/healingEngine');
const config = require('../config/config');
const Logger = require('../utils/logger');

class BasePage {

    constructor(page) {
        this.page = page;
    }

    // 🔹 Generic Action Wrapper (Future-proof)
    async executeWithHealing(actionFn, contextData) {

        try {
            return await actionFn();
        } catch (error) {

            if (!config.healingEnabled) {
                throw error;
            }

            Logger.warn(`Action failed. Triggering healing for: ${contextData.intent}`);

            return await HealingEngine.healAndRetry({
                page: this.page,
                originalLocator: contextData.locator,
                action: contextData.action,
                value: contextData.value,
                intent: contextData.intent,
                error
            });
        }
    }

    // 🔹 Safe Click
    async safeClick(locator, intentDescription) {

        return await this.executeWithHealing(
            async () => {
                await locator.click({
                    timeout: config.healingActionTimeout
                });
            },
            {
                locator,
                action: 'click',
                intent: intentDescription
            }
        );
    }

    // 🔹 Safe Fill
    async safeFill(locator, value, intentDescription) {

        return await this.executeWithHealing(
            async () => {
                await locator.fill(value, {
                    timeout: config.healingActionTimeout
                });
            },
            {
                locator,
                action: 'fill',
                value,
                intent: intentDescription
            }
        );
    }

    // 🔹 Safe Hover (future support)
    async safeHover(locator, intentDescription) {

        return await this.executeWithHealing(
            async () => {
                await locator.hover({
                    timeout: config.healingActionTimeout
                });
            },
            {
                locator,
                action: 'hover',
                intent: intentDescription
            }
        );
    }

    // 🔹 Safe Select Option
    async safeSelect(locator, value, intentDescription) {

        return await this.executeWithHealing(
            async () => {
                await locator.selectOption(value, {
                    timeout: config.healingActionTimeout
                });
            },
            {
                locator,
                action: 'select',
                value,
                intent: intentDescription
            }
        );
    }
}

module.exports = BasePage;