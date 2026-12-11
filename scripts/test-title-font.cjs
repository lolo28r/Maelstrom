const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
(async () => {
    const browser = await chromium.launch({channel:'msedge', headless:true});
    try {
        const page = await browser.newPage();
        await page.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
        await page.goto('http://127.0.0.1:5174/Maelstrom/', {waitUntil:'domcontentloaded'});
        await page.locator('h1').waitFor();
        const fonts = await page.evaluate(() => Array.from(document.fonts)
            .filter(font => font.family.includes('Tangerine'))
            .map(font => ({family:font.family,status:font.status,weight:font.weight})));
        if (!fonts.some(font => font.status === 'loaded' && font.weight === '700')) throw Error('Title font failed to load');
        console.log('PASS: original Tangerine title font loaded locally with Google Fonts blocked.');
    } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});
