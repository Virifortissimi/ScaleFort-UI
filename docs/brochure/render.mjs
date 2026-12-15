import { createRequire } from 'module';
const require = createRequire(process.argv[2] + '/package.json');
const { chromium } = require('@playwright/test');
const dir = process.argv[3];
const name = process.argv[4] || 'brochure';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
await page.goto('file:///' + dir + '/' + name + '.html', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: dir + '/' + name + '.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
const pages = await page.locator('.page').all();
for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${dir}/${name}-p${i + 1}.png` });
// overflow check: content that spills past each page's bottom footer line
const over = await page.evaluate(() => [...document.querySelectorAll('.page')].map((p, i) => {
  const pb = p.getBoundingClientRect().bottom - 22 * 3.78;
  const bad = [...p.querySelectorAll('*')].filter(e => !e.closest('.foot') && !e.classList.contains('glow') && !e.classList.contains('mark') && !e.classList.contains('grid-bg') && e.getBoundingClientRect().bottom > pb + 1 && !e.closest('.back') && !e.closest('.cover'));
  return bad.length ? `page ${i + 1}: ${bad.slice(0, 3).map(e => e.className || e.tagName).join(', ')}` : null;
}).filter(Boolean));
console.log('pages', pages.length, 'overflow:', over);
await browser.close();
