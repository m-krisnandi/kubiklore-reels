import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const EP_DIR = path.resolve(import.meta.dirname, '..');
const PREVIEW_DIR = path.join(EP_DIR, 'previews');
const FRAMES_DIR = path.join(EP_DIR, 'output', 'frames');

fs.mkdirSync(PREVIEW_DIR, { recursive: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const args = process.argv.slice(2);
const qaOnly = args.includes('--qa-only');
const fullRes = args.includes('--1080p');
const fresh = args.includes('--fresh');
const attach = args.includes('--attach');
const width = fullRes ? 1080 : 540;
const height = fullRes ? 1920 : 960;
const fps = 30;

function startVite(port) {
  return new Promise((resolve) => {
    const proc = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--bypass-lock'], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let resolved = false;
    const onData = (d) => {
      const s = d.toString();
      if (!resolved && (s.includes(`:${port}`) || s.includes('Local:'))) {
        resolved = true;
        resolve(proc);
      }
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onData);
    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolve(proc);
      }
    }, 5000);
  });
}

async function launchBrowser() {
  return chromium.launch({
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage',
      '--no-sandbox',
    ],
  });
}

async function openEpisode(browser, port) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on('pageerror', (err) => console.error('PAGE ERROR:', err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('CONSOLE:', msg.text());
  });
  await page.goto(`http://localhost:${port}/?ep=06`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__READY__ === true, { timeout: 60000 });
  return page;
}

async function run() {
  const port = (args.includes('--port') && Number(args[args.indexOf('--port') + 1])) || 4184;
  const vite = attach ? null : await startVite(port);
  let browser;
  try {
    browser = await launchBrowser();
    let page = await openEpisode(browser, port);

    const total = await page.evaluate(() => window.__TOTAL_DURATION__);
    console.log(`Episode 6 duration: ${total}s at ${width}x${height}`);

    if (qaOnly) {
      const m = await page.evaluate(() => (window.__MEASURE__ ? window.__MEASURE__() : null));
      if (m) console.log('MEASURE', JSON.stringify(m));
      const marks = [0.5, 2.0, 4.5, 8.5, 12.5, 17.0, 21.5, 26.0, 30.5, 33.5, 36.5, 39.0];
      for (const t of marks) {
        await page.evaluate((tt) => window.__SET_TIME__(tt), t);
        await page.waitForTimeout(180);
        const name = `qa_t${String(t).replace('.', '_')}.png`;
        await page.screenshot({ path: path.join(PREVIEW_DIR, name), type: 'png' });
        console.log('QA frame:', name);
      }
    } else {
      const totalFrames = Math.ceil(total * fps);
      if (fresh) for (const f of fs.readdirSync(FRAMES_DIR)) fs.rmSync(path.join(FRAMES_DIR, f));
      let f = 0;
      let failures = 0;
      let skipped = 0;
      while (f < totalFrames) {
        const fpath = path.join(FRAMES_DIR, `frame_${String(f).padStart(5, '0')}.jpg`);
        if (fs.existsSync(fpath)) {
          skipped++;
          f++;
          continue;
        }
        try {
          await page.evaluate((tt) => window.__SET_TIME__(tt), f / fps);
          await page.screenshot({ path: fpath, type: 'jpeg', quality: 92 });
          failures = 0;
          if (f % 50 === 0 || f === totalFrames - 1) {
            console.log(`Progress: ${f + 1}/${totalFrames} (${(((f + 1) * 100) / totalFrames).toFixed(1)}%) resumed=${skipped}`);
          }
          f++;
        } catch (err) {
          failures++;
          console.error(`Frame ${f} failed (${failures}/3): ${err.message}`);
          if (failures >= 3) throw err;
          await browser.close().catch(() => {});
          browser = await launchBrowser();
          page = await openEpisode(browser, port);
        }
      }
      console.log(`Done: ${totalFrames} frames, resumed=${skipped}`);
    }
  } finally {
    if (browser) await browser.close();
    if (vite) vite.kill('SIGTERM');
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
