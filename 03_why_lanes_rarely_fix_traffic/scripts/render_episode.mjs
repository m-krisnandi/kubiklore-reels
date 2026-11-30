import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const EP_DIR = path.resolve(import.meta.dirname, '..');
const PREVIEW_DIR = path.join(EP_DIR, 'previews');
const AUDIO_WAV = path.join(EP_DIR, 'output', 'master_audio.wav');
const OUT_MP4 = path.join(EP_DIR, '03_why_lanes_rarely_fix_traffic.mp4');

fs.mkdirSync(PREVIEW_DIR, { recursive: true });

const args = process.argv.slice(2);
const qaOnly = args.includes('--qa-only');
const thumbsOnly = args.includes('--thumbs-only');
const fullRes = args.includes('--1080p') || thumbsOnly || qaOnly;
const width = fullRes ? 1920 : 1280;
const height = fullRes ? 1080 : 720;
const fps = 30;

function startVite(port = 4183) {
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
    }, 4000);
  });
}

async function renderThumb(browser, port, mode, outPath) {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', (err) => console.error(`THUMB ${mode} PAGE ERROR:`, err.message));
  await page.goto(`http://localhost:${port}/?ep=03&thumb=${mode}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__READY__ === true, { timeout: 20000 });
  await page.waitForTimeout(80);
  await page.screenshot({ path: outPath, type: 'jpeg', quality: 94 });
  await context.close();
  console.log('Saved thumbnail:', outPath);
}

async function run() {
  const port = 4183;
  const vite = await startVite(port);
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=metal',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
      ],
    });

    if (qaOnly || thumbsOnly) {
      await renderThumb(browser, port, 'A', path.join(EP_DIR, 'thumbnail_A.jpg'));
      await renderThumb(browser, port, 'B', path.join(EP_DIR, 'thumbnail_B.jpg'));
      if (thumbsOnly) return;
    }

    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (err) => console.error('PAGE ERROR:', err.message));
    await page.goto(`http://localhost:${port}/?ep=03`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY__ === true, { timeout: 20000 });

    if (qaOnly) {
      const shots = [
        { name: 'qa_s01a_hook_2lanes.jpg', time: 1.5 },
        { name: 'qa_s01b_hook_widening.jpg', time: 5.0 },
        { name: 'qa_s01c_hook_jammed.jpg', time: 12.5 },
        { name: 'qa_s02_us_metros.jpg', time: 28.0 },
        { name: 'qa_s03_elasticity_103.jpg', time: 45.5 },
        { name: 'qa_s04_traffic_sources.jpg', time: 58.0 },
        { name: 'qa_s05a_buses.jpg', time: 75.0 },
        { name: 'qa_s05b_caveat.jpg', time: 86.0 },
        { name: 'qa_s06_braess_intro.jpg', time: 98.0 },
        { name: 'qa_s07a_braess_83.jpg', time: 110.5 },
        { name: 'qa_s07b_braess_92.jpg', time: 122.0 },
        { name: 'qa_s08_braess_conditions.jpg', time: 141.0 },
        { name: 'qa_s09a_seoul_expressway.jpg', time: 154.0 },
        { name: 'qa_s09b_seoul_stream.jpg', time: 177.0 },
        { name: 'qa_s10_seoul_context.jpg', time: 198.0 },
        { name: 'qa_s11a_pricing.jpg', time: 215.0 },
        { name: 'qa_s11b_tradeoffs.jpg', time: 226.0 },
        { name: 'qa_s11c_endcard.jpg', time: 238.5 },
      ];
      for (const s of shots) {
        await page.evaluate((sec) => {
          window.__CLEAR_DEBUG__();
          window.__SET_TIME__(sec);
        }, s.time);
        await page.waitForTimeout(45);
        await page.screenshot({ path: path.join(PREVIEW_DIR, s.name), type: 'jpeg', quality: 90 });
        console.log('Saved QA:', s.name);
      }
      await context.close();
      return;
    }

    if (!fs.existsSync(AUDIO_WAV)) {
      throw new Error(`Missing audio wav: ${AUDIO_WAV}`);
    }

    const totalDuration = await page.evaluate(() => window.__TOTAL_DURATION__);
    const totalFrames = Math.ceil(totalDuration * fps);
    console.log(`Rendering & piping ${totalFrames} frames at ${width}x${height} @ ${fps}fps (${totalDuration}s) -> ${OUT_MP4}`);

    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-r', String(fps),
      '-i', '-',
      '-i', AUDIO_WAV,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-movflags', '+faststart',
      '-shortest',
      OUT_MP4,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });

    const ffmpegDone = new Promise((resolve, reject) => {
      ffmpeg.on('error', reject);
      ffmpeg.on('close', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`ffmpeg exited with code ${code}`));
      });
    });

    await page.evaluate(() => window.__CLEAR_DEBUG__());
    const t0 = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      await page.evaluate((sec) => window.__SET_TIME__(sec), t);
      const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ffmpeg.stdin.write(buf)) {
        await new Promise((r) => ffmpeg.stdin.once('drain', r));
      }
      if (f % 300 === 0 || f === totalFrames - 1) {
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
        console.log(`Progress: ${f + 1}/${totalFrames} (${((f + 1) * 100 / totalFrames).toFixed(1)}%) [${elapsed}s elapsed]`);
      }
    }

    ffmpeg.stdin.end();
    await ffmpegDone;
    await context.close();
    console.log('Render complete:', OUT_MP4);
  } finally {
    if (browser) await browser.close();
    vite.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
