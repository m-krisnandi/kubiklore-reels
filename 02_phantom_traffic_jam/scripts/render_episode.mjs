import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const EP_DIR = path.resolve(import.meta.dirname, '..');
const PREVIEW_DIR = path.join(EP_DIR, 'previews');
const FRAMES_DIR = path.join(EP_DIR, 'output', 'frames');

fs.mkdirSync(PREVIEW_DIR, { recursive: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const args = process.argv.slice(2);
const qaOnly = args.includes('--qa-only');
const fullRes = args.includes('--1080p');
const width = fullRes ? 1080 : 540;
const height = fullRes ? 1920 : 960;
const fps = 30;

function startVite(port = 4181) {
  return new Promise((resolve) => {
    const proc = spawn('npx', ['vite', '--port', String(port), '--strictPort'], {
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
    }, 3500);
  });
}

async function run() {
  const port = 4181;
  const vite = await startVite(port);
  let browser;
  try {
    browser = await chromium.launch({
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
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (err) => console.error('PAGE ERROR:', err.message));
    await page.goto(`http://localhost:${port}/?ep=02`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY__ === true, { timeout: 15000 });

    if (qaOnly) {
      const shots = [
        { name: 'qa_01_aerial_avenue.png', time: 6.0, debug: [[16, 18, 22], [-2, 0.5, 0], true] },
        { name: 'qa_02_beat1_brake_tap.png', time: 0.55, debug: null },
        { name: 'qa_03_beat1_car2_brake.png', time: 2.35, debug: null },
        { name: 'qa_04_beat2_leo_mystery.png', time: 6.20, debug: null },
        { name: 'qa_05_beat2_mina_point.png', time: 10.60, debug: null },
        { name: 'qa_06_beat3_domino_start.png', time: 14.80, debug: null },
        { name: 'qa_07_beat3_wave_back.png', time: 19.80, debug: null },
        { name: 'qa_08_beat4a_empty_road.png', time: 25.00, debug: null },
        { name: 'qa_09_beat4b_cushion_fix.png', time: 29.60, debug: null },
      ];
      for (const s of shots) {
        await page.evaluate(({ t, dbg }) => {
          if (dbg) window.__DEBUG_CAMERA__(dbg[0], dbg[1]);
          else window.__CLEAR_DEBUG__();
          window.__SET_TIME__(t);
        }, { t: s.time, dbg: s.debug });
        await page.waitForTimeout(60);
        await page.screenshot({ path: path.join(PREVIEW_DIR, s.name) });
        console.log('Saved QA:', s.name);
      }
      return;
    }

    const totalDuration = await page.evaluate(() => window.__TOTAL_DURATION__);
    const totalFrames = Math.ceil(totalDuration * fps);
    console.log(`Rendering ${totalFrames} frames at ${width}x${height} @ ${fps}fps (${totalDuration}s)...`);

    await page.evaluate(() => window.__CLEAR_DEBUG__());
    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      await page.evaluate((sec) => window.__SET_TIME__(sec), t);
      const fname = `frame_${String(f).padStart(5, '0')}.jpg`;
      await page.screenshot({ path: path.join(FRAMES_DIR, fname), type: 'jpeg', quality: 92 });
      if (f % 150 === 0 || f === totalFrames - 1) {
        console.log(`Progress: ${f + 1}/${totalFrames} (${((f + 1) * 100 / totalFrames).toFixed(1)}%)`);
      }
    }
  } finally {
    if (browser) await browser.close();
    vite.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
