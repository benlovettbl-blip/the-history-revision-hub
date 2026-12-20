#!/usr/bin/env node
/**
 * scripts/verify_step_into_divided_berlin.cjs
 *
 * Headless Chromium QA suite for `Step Into: Divided Berlin (1945–1989)` (v3.0 Documentary Edition).
 * Uses server.closeAllConnections() to exit immediately after finishing.
 */

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'temp_backups', 'step_into_divided_berlin_qa');
fs.mkdirSync(OUT_DIR, { recursive: true });

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0].split('#')[0];
      if (cleanUrl.startsWith('/audio/')) {
        const audioDisk = path.join(ROOT, 'public', cleanUrl);
        if (fs.existsSync(audioDisk)) {
          res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
          return fs.createReadStream(audioDisk).pipe(res);
        }
      }
      let filePath = path.join(DIST, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const idx = path.join(filePath, 'index.html');
        filePath = fs.existsSync(idx) ? idx : path.join(DIST, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function stepUntil(page, predicateFn, maxSteps = 18, delayMs = 350) {
  for (let i = 0; i < maxSteps; i++) {
    const ok = await page.evaluate(predicateFn);
    if (ok) return true;
    await page.click('[data-el="nextBtn"]');
    await sleep(delayMs);
  }
  return await page.evaluate(predicateFn);
}

async function main() {
  const { server, url } = await startServer();
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: findChrome(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const errors = [];

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1.5 });
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`);
    });

    console.log('1) Opening /step-into/divided_berlin/ v3.0 (1280x800)...');
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(900);

    const introMeta = await page.evaluate(() => ({
      eraStamp: document.querySelector('[data-el="eraStamp"]')?.textContent?.trim() || '',
      hasHinge: /\bhinge\b/i.test(document.body.innerText || ''),
      captionLen: (document.querySelector('[data-el="captions"]')?.textContent || '').length,
    }));
    console.log('   Intro meta:', JSON.stringify(introMeta));
    if (introMeta.hasHinge) throw new Error('Forbidden label "Hinge" detected!');
    if (!introMeta.eraStamp.includes('1945')) throw new Error(`Expected MAY 1945 eraStamp, got "${introMeta.eraStamp}"`);
    await page.screenshot({ path: path.join(OUT_DIR, '01_berlin_v3_1945_intro.png') });

    // Step to Russian Doll SVG Step 5
    const hitRd = await stepUntil(page, () => {
      const svg = document.querySelector('[data-el="svgWrap"]');
      return document.querySelector('[data-layer="svg"]')?.classList.contains('is-active') && svg?.dataset.step === '5';
    }, 15, 320);
    if (!hitRd) throw new Error('Did not reach berlin_russian_doll step 5');
    await sleep(1100);
    await page.screenshot({ path: path.join(OUT_DIR, '02_berlin_v3_svg_russian_doll.png') });

    // Check Explore Map 6 pins & zero overlaps
    await page.click('[data-el="mapBtn"]');
    await sleep(900);
    const mapStats = await page.evaluate(() => {
      const pins = [...document.querySelectorAll('.si-map-pin')].map((p) => {
        const r = p.getBoundingClientRect();
        return { label: p.textContent.trim(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      });
      let overlaps = 0;
      for (let i = 0; i < pins.length; i++) {
        for (let j = i + 1; j < pins.length; j++) {
          const a = pins[i], b = pins[j];
          if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) overlaps++;
        }
      }
      return { pinCount: pins.length, overlaps };
    });
    console.log('   Explore Map stats:', JSON.stringify(mapStats));
    if (mapStats.pinCount !== 6 || mapStats.overlaps > 0) throw new Error(`Map pin issue: ${JSON.stringify(mapStats)}`);

    // Stop 1 (Tempelhof) -> Airlift SVG Step 3 + Slide wipe
    await page.click('.si-scrub-seg[data-stand-idx="1"]');
    await sleep(1300);
    const hitAir = await stepUntil(page, () => {
      const svg = document.querySelector('[data-el="svgWrap"]');
      return document.querySelector('[data-layer="svg"]')?.classList.contains('is-active') && svg?.dataset.step === '3';
    }, 15, 320);
    if (!hitAir) throw new Error('Did not reach berlin_blockade_airlift step 3');
    await sleep(1200);
    await page.screenshot({ path: path.join(OUT_DIR, '03_berlin_v3_svg_airlift.png') });

    const svgRadarVisible = await page.evaluate(() =>
      Boolean(document.querySelector('[data-el="radarStamp"]')?.classList.contains('is-visible')),
    );
    if (svgRadarVisible) throw new Error('Corner radarStamp must be hidden on full-canvas SVG view');

    const hitWipeBtn = await stepUntil(page, () => Boolean(document.querySelector('.si-wipe-btn')), 10, 320);
    if (!hitWipeBtn) throw new Error('Did not reach Tempelhof photo cue with .si-wipe-btn');

    const radarSrc1948 = await page.evaluate(() =>
      document.querySelector('[data-el="radarImg"]')?.getAttribute('src') || '',
    );
    console.log('   Stand 1 radar src:', radarSrc1948);
    if (!radarSrc1948.includes('berlin_sectors_1948.png')) {
      throw new Error(`Expected 1948 sectors map in Stand 1 corner radar, got: ${radarSrc1948}`);
    }

    await page.click('.si-wipe-btn');
    await sleep(500);
    await page.evaluate(() => {
      const box = document.querySelector('[data-el="wipeBox"]');
      if (!box) return;
      const r = box.getBoundingClientRect();
      box.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + r.width * 0.45, pointerId: 1, bubbles: true }));
      box.dispatchEvent(new PointerEvent('pointerup', { clientX: r.left + r.width * 0.45, pointerId: 1, bubbles: true }));
    });
    await sleep(300);
    await page.screenshot({ path: path.join(OUT_DIR, '04_berlin_v3_tempelhof_wipe.png') });

    // Stop 2 (Bernauer Str.) -> Eyewitness badge (bricked facade) + Death Strip SVG Step 3 + Class Discussion card
    await page.click('[data-el="pauseStopsBtn"]');
    await page.click('.si-scrub-seg[data-stand-idx="2"]');
    await sleep(1200);
    const hitEye = await stepUntil(page, () => (document.querySelector('.si-speaker-badge')?.textContent || '').includes('Eyewitness'), 18, 300);
    if (!hitEye) throw new Error('Did not reach Bernauer Eyewitness beat');
    await sleep(600);
    await page.screenshot({ path: path.join(OUT_DIR, '05_berlin_v3_bernauer_bricked.png') });

    const hitDs = await stepUntil(page, () => {
      const svg = document.querySelector('[data-el="svgWrap"]');
      return document.querySelector('[data-layer="svg"]')?.classList.contains('is-active') && svg?.dataset.step === '3';
    }, 10, 300);
    if (!hitDs) throw new Error('Did not reach berlin_death_strip step 3');
    await sleep(900);
    await page.screenshot({ path: path.join(OUT_DIR, '05b_berlin_v3_svg_death_strip.png') });

    // Stop 3 (Checkpoint Charlie) -> Callout pins on tanks
    await page.click('.si-scrub-seg[data-stand-idx="3"]');
    await sleep(1300);
    const hitCo = await stepUntil(page, () => {
      const box = document.querySelector('[data-el="photoCalloutsBox"]');
      return box?.classList.contains('is-visible') && /M48|Soviet|Booth|Sector/i.test(box.textContent || '');
    }, 10, 300);
    if (!hitCo) throw new Error('Did not reach Checkpoint Charlie callout cue');
    await sleep(500);
    await page.screenshot({ path: path.join(OUT_DIR, '06_berlin_v3_charlie_callouts.png') });

    // Stop 4 (Potsdamer Platz) -> Ghost Stations SVG Step 3
    await page.click('.si-scrub-seg[data-stand-idx="4"]');
    await sleep(1300);
    const hitGs = await stepUntil(page, () => {
      const svg = document.querySelector('[data-el="svgWrap"]');
      return document.querySelector('[data-layer="svg"]')?.classList.contains('is-active') && svg?.dataset.step === '3';
    }, 14, 300);
    if (!hitGs) throw new Error('Did not reach berlin_ghost_stations step 3');
    await sleep(1100);
    await page.screenshot({ path: path.join(OUT_DIR, '07_berlin_v3_svg_ghost_stations.png') });

    // Stop 6 (Brandenburg Gate) -> Epilogue Reunited Germany SVG Step 3
    await page.click('.si-scrub-seg[data-stand-idx="6"]');
    await sleep(1300);
    const hitEp = await stepUntil(page, () => {
      const sub = document.querySelector('[data-el="siteSub"]')?.textContent || '';
      const svg = document.querySelector('[data-el="svgWrap"]');
      return /Epilogue/i.test(sub) && document.querySelector('[data-layer="svg"]')?.classList.contains('is-active') && svg?.dataset.step === '3';
    }, 22, 280);
    if (!hitEp) throw new Error('Did not reach Epilogue Reunification SVG step 3');
    await sleep(900);
    await page.screenshot({ path: path.join(OUT_DIR, '08_berlin_v3_epilogue_reunited.png') });

    // 2. Mobile 390x844
    console.log('2) Checking Mobile 390x844...');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(900);
    const mobCheck = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      pauseBtnDisplay: getComputedStyle(document.querySelector('[data-el="pauseStopsBtn"]')).display,
      eraStampVisible: document.querySelector('[data-el="eraStamp"]')?.classList.contains('is-visible'),
    }));
    console.log('   Mobile check:', JSON.stringify(mobCheck));
    if (mobCheck.overflowX > 1) throw new Error(`Mobile horizontal overflow: ${mobCheck.overflowX}px`);
    if (mobCheck.pauseBtnDisplay !== 'none') throw new Error('Pause at Stops should be hidden on mobile');
    await page.screenshot({ path: path.join(OUT_DIR, '09_berlin_v3_mobile_390.png') });

    // 3. Neighbour check: ypres
    console.log('3) Neighbour sanity check: ypres...');
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1.5 });
    await page.goto(`${url}/step-into/ypres/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(800);
    await page.screenshot({ path: path.join(OUT_DIR, '10_neighbour_ypres.png') });

    if (errors.length) {
      throw new Error(`Console/Page errors (${errors.length}): ${errors.slice(0, 5).join(' | ')}`);
    }
    console.log(`\n✅ All Step Into: Divided Berlin v3.0 QA checks PASSED! Screenshots: ${OUT_DIR}`);
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    server.close();
  }
}

main().catch((err) => {
  console.error('❌ QA FAILED:', err);
  process.exit(1);
});
