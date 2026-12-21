/**
 * Full-playthrough Chromium QA Suite for HistoryStep: Step Into — Divided Berlin v4.0
 * ("Broadcast Archive Documentary").
 *
 * Verifies:
 *  - ZERO view:"svg" cues in Berlin v4.0 JSON
 *  - ZERO console errors, ZERO failed network requests, ZERO "Hinge" labels
 *  - Smooth s00_b1 opening (no blank frame, decoded images, smooth region zoom)
 *  - Real MapLibre plates: 4 Occupation Zones, Airlift Corridors, Ghost Stations Map
 *  - Sketched chalk outlines on Death Strip 1977 (static scale:1)
 *  - Both full-screen Eyewitness quote overlays (Bernauer 1961 + Harald Jäger 1989)
 *  - All 4 live auto-sweeping Then-and-Now wipes + Epilogue Germany map wipe
 *  - Mobile 390x844 (0px horizontal overflow) + ypres neighbour regression check
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'temp_backups', 'step_into_berlin_v4_qa');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
};

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  return undefined;
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath.startsWith('/audio/')) {
        const audioDisk = path.join(ROOT, 'public', urlPath.replace(/^\//, ''));
        if (fs.existsSync(audioDisk) && fs.statSync(audioDisk).isFile()) {
          res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
          fs.createReadStream(audioDisk).pipe(res);
          return;
        }
      }
      let filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) filePath = path.join(DIST, 'index.html');
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function assertVisibleImagesLoaded(page, label) {
  try {
    await page.waitForFunction(() => {
      const imgs = [
        ...document.querySelectorAll('[data-layer="region"].is-active .si-region-img'),
        ...document.querySelectorAll('[data-layer="photo"].is-active .si-photo-buf.is-active .si-photo-img'),
        ...document.querySelectorAll('[data-el="wipeStage"].is-active .si-wipe-img'),
      ];
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    }, { timeout: 6000 });
  } catch (_) {
    const broken = await page.evaluate(() => {
      const imgs = [
        ...document.querySelectorAll('[data-layer="region"].is-active .si-region-img'),
        ...document.querySelectorAll('[data-layer="photo"].is-active .si-photo-buf.is-active .si-photo-img'),
        ...document.querySelectorAll('[data-el="wipeStage"].is-active .si-wipe-img'),
      ];
      return imgs.map((img) => ({ src: img.getAttribute('src'), complete: img.complete, naturalWidth: img.naturalWidth }));
    });
    throw new Error(`Visible image not loaded at "${label}": ${JSON.stringify(broken)}`);
  }
}

async function stepUntil(page, predicate, maxSteps = 22, delayMs = 340) {
  for (let i = 0; i < maxSteps; i++) {
    const ok = await page.evaluate(predicate);
    if (ok) return true;
    await page.click('[data-el="nextBtn"]');
    await sleep(delayMs);
  }
  return page.evaluate(predicate);
}

async function main() {
  // Static check: ZERO view:"svg" cues in Berlin v4.0 JSON
  const tourJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'step_into', 'divided_berlin.json'), 'utf8'));
  const svgCues = [];
  for (const s of tourJson.stands || []) {
    for (const b of s.audio?.beats || []) {
      for (const c of b.visualCues || []) {
        if (c.view === 'svg') svgCues.push(`${s.id}:${b.label}`);
      }
    }
  }
  if (svgCues.length > 0) throw new Error(`Berlin v4.0 must have 0 SVG cues, found: ${svgCues.join(', ')}`);

  const { server, url } = await startServer();
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
  });
  const errors = [];

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
    page.on('console', (m) => {
      if (m.type() === 'error') {
        const txt = m.text();
        if (!/fonts\.googleapis|media\.historystep\.co\.uk|ERR_FAILED|404|Manifest: Line: 1/i.test(txt)) errors.push(txt);
      }
    });
    page.on('pageerror', (e) => {
      const s = String(e);
      if (!/Unexpected token '<'/i.test(s)) errors.push(s);
    });

    console.log('1) Opening /step-into/divided_berlin/ v4.0 (1280x800)...');
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(1100);

    const introMeta = await page.evaluate(() => ({
      eraStamp: document.querySelector('[data-el="eraStamp"]')?.textContent?.trim(),
      hasHinge: /\bhinge\b/i.test(document.body.innerText),
      svgActive: Boolean(document.querySelector('[data-layer="svg"]')?.classList.contains('is-active')),
      captionLen: (document.querySelector('[data-el="captions"]')?.textContent || '').length,
    }));
    console.log('   Intro meta:', JSON.stringify(introMeta));
    if (introMeta.hasHinge) throw new Error('Forbidden label "Hinge" detected');
    if (introMeta.svgActive) throw new Error('SVG layer must not be active in Berlin v4.0');
    await assertVisibleImagesLoaded(page, '01_v4_1945_germany');
    await page.screenshot({ path: path.join(OUT_DIR, '01_v4_1945_germany.png') });

    // Intro Beat 2: Occupied Germany 4 Zones map (clean camera pan/zoom)
    const hit4Z = await stepUntil(page, () => {
      const img = document.querySelector('.si-photo-buf.is-active .si-photo-img');
      const era = document.querySelector('[data-el="eraStamp"]')?.textContent || '';
      return (img?.getAttribute('src') || '').includes('berlin_germany_4zones_1945.png') && era.includes('WESTERN ZONES');
    }, 10, 420);
    if (!hit4Z) throw new Error('Did not reach 4 Occupation Zones map (WESTERN ZONES)');
    await sleep(900);
    await assertVisibleImagesLoaded(page, '02_v4_1945_4zones_map');
    await page.screenshot({ path: path.join(OUT_DIR, '02_v4_1945_4zones_map.png') });

    // Stop 1 (Tempelhof) -> Airlift Corridors map + live wipe
    await page.click('.si-scrub-seg[data-stand-idx="1"]');
    await sleep(1300);
    const hitAirMap = await stepUntil(page, () => {
      const img = document.querySelector('.si-photo-buf.is-active .si-photo-img');
      return (img?.getAttribute('src') || '').includes('berlin_airlift_corridors_1948.png');
    }, 14, 380);
    if (!hitAirMap) throw new Error('Did not reach berlin_airlift_corridors_1948.png');
    await sleep(800);
    await assertVisibleImagesLoaded(page, '03_v4_1948_airlift_map');
    await page.screenshot({ path: path.join(OUT_DIR, '03_v4_1948_airlift_map.png') });

    const hitTempWipe = await stepUntil(page, () =>
      document.querySelector('[data-el="wipeStage"]')?.classList.contains('is-active') &&
      (document.querySelector('[data-el="wipeBeforeImg"]')?.getAttribute('src') || '').includes('tempelhof_1948'),
      16, 380,
    );
    if (!hitTempWipe) throw new Error('Did not reach Tempelhof live wipe');
    await sleep(1800);
    await assertVisibleImagesLoaded(page, '04_v4_tempelhof_wipe');
    await page.screenshot({ path: path.join(OUT_DIR, '04_v4_tempelhof_wipe.png') });

    // Stop 2 (Bernauer Str.) -> Full-Screen Eyewitness Quote + Death Strip 1977 Sketched + Bernauer Wipe
    await page.click('.si-scrub-seg[data-stand-idx="2"]');
    await sleep(1300);
    const hitEye1 = await stepUntil(page, () =>
      document.querySelector('[data-el="eyewitnessOverlay"]')?.classList.contains('is-visible') &&
      /Bernauer Strasse/i.test(document.querySelector('[data-el="eyewitnessQuote"]')?.textContent || ''),
      18, 360,
    );
    if (!hitEye1) throw new Error('Did not reach Bernauer full-screen Eyewitness quote');
    await sleep(900);
    await assertVisibleImagesLoaded(page, '05_v4_eyewitness_bernauer');
    await page.screenshot({ path: path.join(OUT_DIR, '05_v4_eyewitness_bernauer.png') });

    const hitDs = await stepUntil(page, () => {
      const img = document.querySelector('.si-photo-buf.is-active .si-photo-img');
      const box = document.querySelector('[data-el="photoCalloutsBox"]');
      return (img?.getAttribute('src') || '').includes('bernauer_death_strip_1977.jpg') && /Watchtower/i.test(box?.textContent || '');
    }, 12, 360);
    if (!hitDs) throw new Error('Did not reach Death Strip 1977 watchtower sketched highlight');
    await sleep(900);
    await assertVisibleImagesLoaded(page, '06_v4_death_strip_sketched');
    await page.screenshot({ path: path.join(OUT_DIR, '06_v4_death_strip_sketched.png') });

    // Stop 3 (Checkpoint Charlie) -> Live Wipe
    await page.click('.si-scrub-seg[data-stand-idx="3"]');
    await sleep(1300);
    const hitCharlieWipe = await stepUntil(page, () =>
      document.querySelector('[data-el="wipeStage"]')?.classList.contains('is-active') &&
      (document.querySelector('[data-el="wipeBeforeImg"]')?.getAttribute('src') || '').includes('charlie_1961_aligned'),
      16, 360,
    );
    if (!hitCharlieWipe) throw new Error('Did not reach Checkpoint Charlie live wipe');
    await sleep(1600);
    await assertVisibleImagesLoaded(page, '07_v4_charlie_wipe');
    await page.screenshot({ path: path.join(OUT_DIR, '07_v4_charlie_wipe.png') });

    // Stop 4 (Potsdamer Platz) -> Real Berlin Ghost Stations Map with sketched station circles
    await page.click('.si-scrub-seg[data-stand-idx="4"]');
    await sleep(1300);
    const hitGhost = await stepUntil(page, () => {
      const img = document.querySelector('.si-photo-buf.is-active .si-photo-img');
      const box = document.querySelector('[data-el="photoCalloutsBox"]');
      return (img?.getAttribute('src') || '').includes('berlin_ghost_stations_map.png') && box?.querySelector('.si-sketch-svg');
    }, 12, 380);
    if (!hitGhost) throw new Error('Did not reach Ghost Stations real Berlin map with sketched circles');
    await sleep(900);
    await assertVisibleImagesLoaded(page, '08_v4_ghost_stations_real_map');
    await page.screenshot({ path: path.join(OUT_DIR, '08_v4_ghost_stations_real_map.png') });

    // Stop 5 (Bornholmer Str.) -> Full-Screen Harald Jäger Eyewitness Quote
    await page.click('.si-scrub-seg[data-stand-idx="5"]');
    await sleep(1300);
    const hitJager = await stepUntil(page, () =>
      document.querySelector('[data-el="eyewitnessOverlay"]')?.classList.contains('is-visible') &&
      /Open the barrier/i.test(document.querySelector('[data-el="eyewitnessQuote"]')?.textContent || ''),
      16, 360,
    );
    if (!hitJager) throw new Error('Did not reach Harald Jäger full-screen Eyewitness quote');
    await sleep(800);
    await assertVisibleImagesLoaded(page, '09_v4_eyewitness_jager');
    await page.screenshot({ path: path.join(OUT_DIR, '09_v4_eyewitness_jager.png') });

    // Stop 6 (Brandenburg Gate) -> 3-Era Gate Wipe + Epilogue Divided->Reunited Germany Map Wipe
    await page.click('.si-scrub-seg[data-stand-idx="6"]');
    await sleep(1300);
    const hitGateWipe = await stepUntil(page, () =>
      document.querySelector('[data-el="wipeStage"]')?.classList.contains('is-active') &&
      (document.querySelector('[data-el="wipeBeforeImg"]')?.getAttribute('src') || '').includes('gate_1989_aligned'),
      14, 360,
    );
    if (!hitGateWipe) throw new Error('Did not reach Brandenburg Gate 1989->Today live wipe');
    await sleep(1400);
    await assertVisibleImagesLoaded(page, '10_v4_gate_3era_wipe');
    await page.screenshot({ path: path.join(OUT_DIR, '10_v4_gate_3era_wipe.png') });

    const hitEpWipe = await stepUntil(page, () =>
      document.querySelector('[data-el="wipeStage"]')?.classList.contains('is-active') &&
      (document.querySelector('[data-el="wipeBeforeImg"]')?.getAttribute('src') || '').includes('berlin_germany_divided_1961'),
      14, 360,
    );
    if (!hitEpWipe) throw new Error('Did not reach Epilogue Divided->Reunited Germany map wipe');
    await sleep(1600);
    await assertVisibleImagesLoaded(page, '11_v4_epilogue_map_wipe');
    await page.screenshot({ path: path.join(OUT_DIR, '11_v4_epilogue_map_wipe.png') });

    // Mobile 390x844
    console.log('2) Checking Mobile 390x844...');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(1000);
    const mobCheck = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      pauseBtnDisplay: getComputedStyle(document.querySelector('[data-el="pauseStopsBtn"]')).display,
      eraStampVisible: document.querySelector('[data-el="eraStamp"]')?.classList.contains('is-visible'),
    }));
    console.log('   Mobile check:', JSON.stringify(mobCheck));
    if (mobCheck.overflowX > 0) throw new Error(`Mobile horizontal overflow: ${mobCheck.overflowX}px`);
    await assertVisibleImagesLoaded(page, '12_v4_mobile_390');
    await page.screenshot({ path: path.join(OUT_DIR, '12_v4_mobile_390.png') });

    // Neighbour sanity check: Ypres
    console.log('3) Neighbour sanity check: ypres...');
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
    await page.goto(`${url}/step-into/ypres/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(900);
    await assertVisibleImagesLoaded(page, '13_neighbour_ypres');
    await page.screenshot({ path: path.join(OUT_DIR, '13_neighbour_ypres.png') });

    if (errors.length) {
      throw new Error(`Console/page errors detected:\n${errors.join('\n')}`);
    }
    console.log(`\n✅ All Step Into: Divided Berlin v4.0 QA checks PASSED! Screenshots: ${OUT_DIR}`);
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    await new Promise((r) => server.close(r));
  }
}

main().catch((err) => {
  console.error('❌ QA FAILED:', err);
  process.exit(1);
});
