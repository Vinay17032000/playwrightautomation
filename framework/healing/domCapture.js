const fs = require('fs');
const path = require('path');
const Logger = require('../utils/logger');

class DomCapture {

    static async capture(page) {

        if (page.isClosed()) {
            Logger.error('Page already closed. Skipping DOM capture.');
            return null;
        }

        let html;

        try {
            html = await page.evaluate(() => document.body.innerHTML);
        } catch (err) {
            Logger.error('Failed to capture DOM. Page likely closing.');
            return null;
        }

        const fileName = `dom-${Date.now()}.html`;
        const filePath = path.join(process.cwd(), fileName);

        fs.writeFileSync(filePath, html);

        Logger.info(`DOM snapshot saved: ${fileName}`);

        return { html, filePath };
    }
}

module.exports = DomCapture;