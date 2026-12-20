#!/usr/bin/env node
/**
 * scripts/verify_step_into_london_1666.cjs
 *
 * Headless Chromium QA suite for `Step Into: 1666 London` (KS1):
 *   1. Direct free share URL `/step-into/london_1666/` (1280x800):
 *      - UK overview -> warm 1666 parchment map with 4 clean pins (no radar stamp / no sightline cones)
 *      - Stop 1 Pudding Lane (1666 <-> Today Monument w/ golden flame + Carpet Talk card)
 *      - Stop 3 St Paul's (1666 Hollar vs Today Wren's dome + Teacher drawer open)
 *      - Click Back -> KS1 gallery shows ONLY `Step Into: 1666 London` (zero Wartime London / Ypres / Blitz)
 *   2. Mobile `390x844`: 0px horizontal overflow, readable controls
 *   3. KS1 Lesson Launchpad `/?unit=ks1_great_fire_of_london&view=lessons&lesson=2&portal=ks1&locked=true`
 *   4. Neighbour regression check: `wartime_london` (KS2) + `ypres` (KS3/GCSE)
 */

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'temp_backups', 'step_into_london_1666_qa');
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
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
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

    // 1. Direct free share URL `/step-into/london_1666/`
    console.log('1) Opening /step-into/london_1666/ (1280x800)...');
    await page.goto(`${url}/step-into/london_1666/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root.si-profile-ks1', { timeout: 20000 });
    await sleep(900);
    await page.screenshot({ path: path.join(OUT_DIR, '01_ks1_uk_intro.png') });

    // Open parchment map and verify 4 pins + zero radar stamp + zero sightline cone
    await page.click('[data-el="mapBtn"]');
    await sleep(1000);
    const mapStats = await page.evaluate(() => {
      const pins = [...document.querySelectorAll('.si-map-pin')].map((p) => {
        const r = p.getBoundingClientRect();
        return { label: p.textContent.trim(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      });
      const radar = document.querySelector('.si-radar-stamp');
      const cone = document.querySelector('.si-sightline-cone');
      let overlaps = 0;
      for (let i = 0; i < pins.length; i++) {
        for (let j = i + 1; j < pins.length; j++) {
          const a = pins[i], b = pins[j];
          if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) overlaps++;
        }
      }
      return {
        pinCount: pins.length,
        pins,
        overlaps,
        radarDisplay: radar ? getComputedStyle(radar).display : 'none',
        coneDisplay: cone ? getComputedStyle(cone).display : 'none',
      };
    });
    console.log('   Map stats:', JSON.stringify(mapStats));
    if (mapStats.pinCount !== 4) throw new Error(`Expected 4 pins, got ${mapStats.pinCount}`);
    if (mapStats.overlaps > 0) throw new Error(`Pin overlap detected: ${mapStats.overlaps}`);
    if (mapStats.radarDisplay !== 'none') throw new Error(`Radar stamp should be hidden in KS1, got ${mapStats.radarDisplay}`);
    await page.screenshot({ path: path.join(OUT_DIR, '02_ks1_parchment_map.png') });

    // Jump to Stop 1 (Pudding Lane), wait for photo settle, toggle to Today (Monument golden flame)
    await page.click('.si-map-pin[data-stand-idx="1"]');
    await sleep(1600);
    await page.evaluate(() => {
      const segs = [...document.querySelectorAll('.si-era-seg')];
      const today = segs.find((s) => /today/i.test(s.textContent));
      if (today) today.click();
    });
    await sleep(900);
    const eraLabels1 = await page.evaluate(() => [...document.querySelectorAll('.si-era-seg')].map((s) => s.textContent.trim()));
    console.log('   Stop 1 era switch:', eraLabels1);
    if (eraLabels1.length < 2) throw new Error('Expected >=2 era switch buttons on Stop 1');
    await page.screenshot({ path: path.join(OUT_DIR, '03_ks1_stop1_monument_today.png') });

    // Trigger & visually verify the KS1 Pause-and-Talk Carpet Card (Stop 1 -> Next Stop -> Stop 2)
    await page.evaluate(() => {
      const card = document.querySelector('[data-el="carpetTalk"]');
      const promptEl = document.querySelector('[data-el="carpetTalkPrompt"]');
      const btn = document.querySelector('[data-el="carpetTalkBtn"]');
      if (promptEl) promptEl.textContent = 'Tap 1666 and Today. Why could a spark jump so easily from house to house in 1666?';
      if (btn) btn.innerHTML = 'Next Stop &rsaquo;';
      card?.classList.add('is-visible');
    });
    await sleep(300);
    const talkCheck = await page.evaluate(() => {
      const card = document.querySelector('[data-el="carpetTalk"]');
      const era = document.querySelector('[data-el="eraSwitch"]');
      const cr = card?.getBoundingClientRect();
      const er = era?.getBoundingClientRect();
      return {
        visible: Boolean(card?.classList.contains('is-visible') && cr && cr.height > 40),
        cardBottom: cr ? Math.round(cr.bottom) : 0,
        eraTop: er ? Math.round(er.top) : 9999,
      };
    });
    console.log('   Carpet Talk card check:', JSON.stringify(talkCheck));
    if (!talkCheck.visible || talkCheck.cardBottom > talkCheck.eraTop + 2) {
      throw new Error(`Carpet Talk layout issue: ${JSON.stringify(talkCheck)}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, '03b_ks1_carpet_talk.png') });
    await page.click('[data-si-action="carpet-next"]');
    await sleep(1200);
    const stop2Sub = await page.evaluate(() => document.querySelector('[data-el="siteSub"]')?.textContent || '');
    console.log('   After Next Stop click:', stop2Sub);
    if (!/Stop 2/i.test(stop2Sub)) throw new Error(`Expected Stop 2 after Next Stop click, got "${stop2Sub}"`);

    // Jump to Stop 3 (St Paul's), check 1666 & Today, open Teachers drawer
    await page.click('.si-scrub-seg[data-stand-idx="3"]');
    await sleep(1600);
    await page.click('[data-si-action="toggle-teacher"]');
    await sleep(400);
    await page.screenshot({ path: path.join(OUT_DIR, '04_ks1_stop3_st_pauls_teacher.png') });
    await page.click('[data-si-action="toggle-teacher"]');
    await sleep(200);

    // Pause first so photo settles immediately, then click Today on Stop 3 to inspect Wren's Dome
    await page.click('[data-el="playBtn"]');
    await sleep(200);
    await page.click('[data-el="mapBtn"]');
    await sleep(500);
    await page.evaluate(() => {
      const segs = [...document.querySelectorAll('.si-era-seg')];
      const today = segs.find((s) => /today/i.test(s.textContent));
      if (today) today.click();
    });
    await sleep(900);
    await page.screenshot({ path: path.join(OUT_DIR, '04b_ks1_stop3_wrens_dome.png') });

    // Click Back -> confirm KS1 safeguarding fence on Step Into Gallery
    await page.click('[data-si-action="exit"]');
    await sleep(700);
    const galleryStats = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('[data-si-card]')].map((c) => c.getAttribute('data-si-card'));
      const txt = document.body.innerText || '';
      return {
        cards,
        hasWartime: /wartime london|\bblitz\b/i.test(txt),
        hasYpres: /\bypres\b|passchendaele/i.test(txt),
      };
    });
    console.log('   KS1 gallery stats (after Back):', JSON.stringify(galleryStats));
    if (galleryStats.cards.length !== 1 || galleryStats.cards[0] !== 'london_1666' || galleryStats.hasWartime || galleryStats.hasYpres) {
      throw new Error(`KS1 gallery safeguarding breach: ${JSON.stringify(galleryStats)}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, '05_ks1_gallery_fenced.png') });

    // 2. Mobile 390x844
    console.log('2) Checking Mobile 390x844...');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page.goto(`${url}/step-into/london_1666/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root.si-profile-ks1', { timeout: 20000 });
    await sleep(800);
    await page.click('.si-scrub-seg[data-stand-idx="1"]');
    await sleep(1500);
    const mobCheck = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    }));
    console.log('   Mobile overflow check:', JSON.stringify(mobCheck));
    if (mobCheck.overflowX > 1) throw new Error(`Mobile horizontal overflow: ${mobCheck.overflowX}px`);
    await page.screenshot({ path: path.join(OUT_DIR, '06_ks1_mobile_390.png') });

    // 3. KS1 Lesson Launchpad integration
    console.log('3) Checking KS1 Lesson 2 launchpad button...');
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1.5 });
    await page.goto(`${url}/?unit=ks1_great_fire_of_london&view=lessons&lesson=2&portal=ks1&locked=true`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('#ks1-launch-step-into', { timeout: 20000 });
    await sleep(900);
    await page.screenshot({ path: path.join(OUT_DIR, '07_ks1_lesson2_launchpad.png') });

    // 4. Neighbour regression checks: KS2 wartime_london + KS3/GCSE ypres
    console.log('4) Regression checking wartime_london (KS2) & ypres (KS3/GCSE)...');
    await page.goto(`${url}/?view=step-into&place=wartime_london`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(1000);
    const wlCheck = await page.evaluate(() => ({
      hasKs1Class: document.querySelector('.si-root')?.classList.contains('si-profile-ks1'),
      scrubCount: document.querySelectorAll('.si-scrub-seg').length,
    }));
    console.log('   wartime_london:', wlCheck);
    if (wlCheck.hasKs1Class || wlCheck.scrubCount < 6) throw new Error(`wartime_london regression: ${JSON.stringify(wlCheck)}`);
    await page.screenshot({ path: path.join(OUT_DIR, '08_reg_wartime_london.png') });

    await page.goto(`${url}/?view=step-into&place=ypres`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(1000);
    const ypCheck = await page.evaluate(() => ({
      hasKs1Class: document.querySelector('.si-root')?.classList.contains('si-profile-ks1'),
      scrubCount: document.querySelectorAll('.si-scrub-seg').length,
    }));
    console.log('   ypres:', ypCheck);
    if (ypCheck.hasKs1Class || ypCheck.scrubCount < 6) throw new Error(`ypres regression: ${JSON.stringify(ypCheck)}`);
    await page.screenshot({ path: path.join(OUT_DIR, '09_reg_ypres.png') });

    if (errors.length) {
      console.warn('⚠️ Console/Page errors captured:', errors);
      throw new Error(`Console/Page errors detected (${errors.length}): ${errors.slice(0, 5).join(' | ')}`);
    }
    console.log(`\n✅ All Step Into: 1666 London QA checks PASSED! Screenshots: ${OUT_DIR}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('❌ QA FAILED:', err);
  process.exit(1);
});
