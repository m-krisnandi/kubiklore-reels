import { chromium } from 'playwright-core';
import fs from 'node:fs';

const PORT = process.env.PORT || '5300';
const EP = process.env.EP || '11';
const times = (process.env.TIMES || '0.6,6,11,16,21,25.5,29,34,38').split(',').map(Number);
const out = process.env.OUT || `/tmp/qa${EP}`;
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text()); });
page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));

await page.goto(`http://127.0.0.1:${PORT}/?ep=${EP}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 30000 });

for (const t of times) {
  await page.evaluate((tt) => window.__SET_TIME__(tt), t);
  await page.waitForTimeout(120);
  const info = await page.evaluate(() => {
    const box = document.getElementById('caption-box');
    const r = box ? box.getBoundingClientRect() : null;
    return {
      visible: box ? box.classList.contains('visible') : false,
      top: r ? +(r.top / window.innerHeight).toFixed(3) : null,
      bottom: r ? +(r.bottom / window.innerHeight).toFixed(3) : null,
      lines: box ? Math.round((r.height || 0) / (parseFloat(getComputedStyle(box).lineHeight) || 1)) : 0,
      text: document.getElementById('caption-text')?.textContent || '',
    };
  });
  console.log(`t=${t}`, JSON.stringify(info));
  await page.screenshot({ path: `${out}/qa_${t}.jpg`, type: 'jpeg', quality: 80 });
}

await browser.close();
