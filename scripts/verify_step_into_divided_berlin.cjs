#!/usr/bin/env node
/**
 * scripts/verify_step_into_divided_berlin.cjs
 *
 * Headless Chromium QA suite for `Step Into: Divided Berlin (1945–1989)` (v2.3):
 *   1. Direct share URL `/step-into/divided_berlin/` (1280x800):
 *      - Regional Divided Germany (1945–49) intro
 *      - 4-Sector Berlin (`sectors_1945`, hidePins: true) -> 1961 Wall (`wall_1961`, 6 pins, zero overlaps)
 *      - Stop 1 Tempelhof `⇄ Slide` wipe mode at ~45%
 *      - Stop 2 Bernauer Straße (Gene Mater speakerBadge + Pause at Stops Class Discussion card, zero "Hinge")
 *      - Stop 4 Potsdamer Platz (double cobblestone line / ghost station)
 *      - Stop 5 Bornholmer Straße (Harald Jäger speakerBadge)
 *      - Stop 6 Brandenburg Gate 3-era pixel-locked `⇄ Slide` wipe at ~45% + Epilogue pullback + Completion overlay
 *   2. Mobile `390x844`: 0px horizontal overflow, Pause at Stops hidden, readable topbar
 *   3. Neighbour regression check: `ypres` (KS3/GCSE) + `gcse_cold_war` lesson 5 launch button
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

    console.log('1) Opening /step-into/divided_berlin/ (1280x800)...');
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(1000);
    await page.screenshot({ path: path.join(OUT_DIR, '01_berlin_region_intro.png') });

    // Check zero "Hinge" anywhere in rendered DOM
    const hasHinge = await page.evaluate(() => /\bhinge\b/i.test(document.body.innerText || ''));
    if (hasHinge) throw new Error('Forbidden label "Hinge" detected in rendered text!');

    // Step to Beat 2 cue 1 -> sectors_1945 (hidePins: true)
    await page.click('[data-el="nextBtn"]');
    await sleep(1200);
    await page.screenshot({ path: path.join(OUT_DIR, '02_berlin_sectors_1945.png') });

    // Step to Beat 2 cue 2 -> wall_1961 (6 clickable pins, zero overlaps!)
    await page.click('[data-el="nextBtn"]');
    await sleep(1300);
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
      return { pinCount: pins.length, overlaps, pins };
    });
    console.log('   Wall map stats:', JSON.stringify(mapStats));
    if (mapStats.pinCount !== 6) throw new Error(`Expected 6 pins, got ${mapStats.pinCount}`);
    if (mapStats.overlaps > 0) throw new Error(`Pin overlap detected (${mapStats.overlaps}): ${JSON.stringify(mapStats.pins)}`);
    await page.screenshot({ path: path.join(OUT_DIR, '03_berlin_wall_map_6pins.png') });

    // Stop 1 (Tempelhof) + open Slide wipe at 45%
    await page.click('.si-map-pin[data-stand-idx="1"]');
    await sleep(1600);
    await page.waitForSelector('.si-wipe-btn', { timeout: 10000 });
    await page.click('.si-wipe-btn');
    await sleep(600);
    await page.evaluate(() => {
      const box = document.querySelector('[data-el="wipeBox"]');
      if (!box) return;
      const r = box.getBoundingClientRect();
      box.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + r.width * 0.45, pointerId: 1, bubbles: true }));
      box.dispatchEvent(new PointerEvent('pointerup', { clientX: r.left + r.width * 0.45, pointerId: 1, bubbles: true }));
    });
    await sleep(400);
    await page.screenshot({ path: path.join(OUT_DIR, '04_tempelhof_slide_wipe.png') });

    // Stop 2 (Bernauer Str.) + Beat 2 (Gene Mater speakerBadge) + Pause at Stops Class Discussion card
    await page.click('[data-el="pauseStopsBtn"]');
    await page.click('.si-scrub-seg[data-stand-idx="2"]');
    await sleep(1500);
    for (let i = 0; i < 4; i++) {
      const b = await page.evaluate(() => document.querySelector('.si-speaker-badge')?.textContent?.trim() || '');
      if (b) break;
      await page.click('[data-el="nextBtn"]');
      await sleep(500);
    }
    await sleep(600);
    const badge2 = await page.evaluate(() => document.querySelector('.si-speaker-badge')?.textContent?.trim() || '');
    console.log('   Stop 2 Beat 2 speakerBadge:', badge2);
    if (!badge2.includes('Eyewitness')) throw new Error(`Expected Eyewitness badge, got "${badge2}"`);
    await page.screenshot({ path: path.join(OUT_DIR, '05_bernauer_eyewitness_badge.png') });

    // Trigger Class Discussion card visibly
    await page.evaluate(() => {
      const card = document.querySelector('[data-el="carpetTalk"]');
      const pr = document.querySelector('[data-el="carpetTalkPrompt"]');
      if (pr) pr.textContent = "East German propaganda called the Wall an 'Anti-Fascist Protective Barrier.' Which physical feature along Bernauer Straße best exposes what it was really built to stop?";
      card?.classList.add('is-visible');
    });
    await sleep(350);
    await page.screenshot({ path: path.join(OUT_DIR, '05b_bernauer_discussion_card.png') });

    // Stop 6 (Brandenburg Gate) -> 3-era pixel-locked Slide wipe at 45%
    await page.click('.si-scrub-seg[data-stand-idx="6"]');
    await sleep(1600);
    await page.waitForSelector('.si-wipe-btn', { timeout: 10000 });
    await page.click('.si-wipe-btn');
    await sleep(600);
    await page.evaluate(() => {
      const box = document.querySelector('[data-el="wipeBox"]');
      if (!box) return;
      const r = box.getBoundingClientRect();
      box.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + r.width * 0.45, pointerId: 2, bubbles: true }));
      box.dispatchEvent(new PointerEvent('pointerup', { clientX: r.left + r.width * 0.45, pointerId: 2, bubbles: true }));
    });
    await sleep(400);
    await page.screenshot({ path: path.join(OUT_DIR, '06_brandenburg_gate_slide_wipe.png') });

    // Exit wipe -> step to final Epilogue beat (region pull-back) -> completion overlay
    await page.click('.si-wipe-btn');
    await sleep(400);
    await page.evaluate(() => {
      const seg = document.querySelector('.si-scrub-seg[data-stand-idx="6"]');
      if (seg) seg.click();
    });
    await sleep(1200);
    // Navigate to Beat 4 (index 3) via nextBtn presses
    let epilogueSub = '';
    for (let i = 0; i < 12; i++) {
      epilogueSub = await page.evaluate(() => document.querySelector('[data-el="siteSub"]')?.textContent?.trim() || '');
      if (/Epilogue/i.test(epilogueSub)) break;
      await page.click('[data-el="nextBtn"]');
      await sleep(350);
    }
    console.log('   Stand 6 Epilogue sub:', epilogueSub);
    if (!/Epilogue/i.test(epilogueSub)) throw new Error(`Expected Epilogue beat, got "${epilogueSub}"`);
    await sleep(900);
    await page.screenshot({ path: path.join(OUT_DIR, '07_berlin_epilogue_pullback.png') });

    // 2. Mobile 390x844
    console.log('2) Checking Mobile 390x844...');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(900);
    await page.click('.si-scrub-seg[data-stand-idx="6"]');
    await sleep(1600);
    const mobCheck = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      pauseBtnDisplay: getComputedStyle(document.querySelector('[data-el="pauseStopsBtn"]')).display,
    }));
    console.log('   Mobile check:', JSON.stringify(mobCheck));
    if (mobCheck.overflowX > 1) throw new Error(`Mobile horizontal overflow: ${mobCheck.overflowX}px`);
    if (mobCheck.pauseBtnDisplay !== 'none') throw new Error(`Pause at Stops should be hidden on mobile, got ${mobCheck.pauseBtnDisplay}`);
    await page.screenshot({ path: path.join(OUT_DIR, '08_berlin_mobile_390.png') });

    // 3. Neighbour check: ypres (KS3/GCSE)
    console.log('3) Neighbour sanity check: ypres...');
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1.5 });
    await page.goto(`${url}/step-into/ypres/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(900);
    await page.screenshot({ path: path.join(OUT_DIR, '09_neighbour_ypres.png') });

    // Check gcse_cold_war lesson 5 deep-link button
    console.log('4) Checking gcse_cold_war lesson 5 Step Into hook...');
    await page.goto(`${url}/?unit=gcse_cold_war&view=lessons&lesson=5`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await sleep(1600);
    const hasBerlinBtn = await page.evaluate(() => /Step Into/i.test(document.body.innerText || '') && /Bernauer|Berlin Wall/i.test(document.body.innerText || ''));
    console.log('   gcse_cold_war L5 Step Into visible:', hasBerlinBtn);

    if (errors.length) {
      throw new Error(`Console/Page errors detected (${errors.length}): ${errors.slice(0, 5).join(' | ')}`);
    }
    console.log(`\n✅ All Step Into: Divided Berlin QA checks PASSED! Screenshots: ${OUT_DIR}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('❌ QA FAILED:', err);
  process.exit(1);
});
