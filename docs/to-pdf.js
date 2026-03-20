const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: [
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-software-rasterizer'
    ]
  });
  const page = await browser.newPage();
  
  // Set viewport to A4-ish
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  
  const htmlPath = path.resolve(__dirname, 'planning-doc.html');
  await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle2', timeout: 60000 });
  
  // Wait for fonts
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 3000));
  
  // Remove @page rules that might conflict
  await page.evaluate(() => {
    for (let sheet of document.styleSheets) {
      try {
        const rules = sheet.cssRules;
        for (let i = rules.length - 1; i >= 0; i--) {
          if (rules[i].type === CSSRule.PAGE_RULE) {
            sheet.deleteRule(i);
          }
        }
      } catch(e) {}
    }
  });
  
  await page.pdf({
    path: path.resolve(__dirname, 'taroro-planning-doc.pdf'),
    width: '210mm',
    height: '297mm',
    printBackground: true,
    preferCSSPageSize: false,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    scale: 1
  });
  
  console.log('PDF generated successfully!');
  await browser.close();
})();
