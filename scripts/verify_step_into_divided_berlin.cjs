/**
 * Full-coverage Chromium QA Suite for HistoryStep: Step Into — Divided Berlin v4.1
 *
 * Static invariants:
 *  - ZERO view:"svg" cues, ZERO view:"wipe" cues, disableWipeButton === true
 *  - Every cue with highlights[] has static [50,50,1] -> [50,50,1] camera AND
 *    does NOT follow a zoomed/panned cue on the same photoId
 *  - potsdam_1945, schabowski_1989, and 1978_aligned have ZERO highlights[]
 *  - gdr_founding_1949 is NOT referenced by any cue
 *
 * Runtime visual captures (20 PNGs in temp_backups/step_into_berlin_v41_qa/):
 *  - Every overlay, eyewitness + post-eyewitness frame, aligned cross-fade,
 *    1920x1080 wide-screen open_1955 framing check, mobile 390x844 & ypres.
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'temp_backups', 'step_into_berlin_v41_qa');
fs.rmSync(OUT_DIR, { recursive: true, force: true });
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
const isIdentityVec = (v) => Array.isArray(v) && v[0] === 50 && v[1] === 50 && v[2] === 1;

function assertStaticInvariants(tourJson) {
  if (tourJson.disableWipeButton !== true) {
    throw new Error('divided_berlin.json must set disableWipeButton: true');
  }
  const svgCues = [];
  const wipeCues = [];
  const badOverlayCam = [];
  const badUnwantedHighlights = [];
  const forbiddenPhotoRefs = [];
  const noHighlightPhotos = new Set(['potsdam_1945', 'schabowski_1989', '1978_aligned']);

  for (const s of tourJson.stands || []) {
    let prevCue = null;
    for (const b of s.audio?.beats || []) {
      for (const c of b.visualCues || []) {
        if (c.view === 'svg') svgCues.push(`${s.id}:${b.label}`);
        if (c.view === 'wipe') wipeCues.push(`${s.id}:${b.label}`);
        if (c.photoId === 'gdr_founding_1949') forbiddenPhotoRefs.push(`${s.id}:${b.label}`);
        const hasHi = Array.isArray(c.highlights) && c.highlights.length > 0;
        const hasCo = Array.isArray(c.callouts) && c.callouts.length > 0;
        if (hasHi && noHighlightPhotos.has(c.photoId)) {
          badUnwantedHighlights.push(`${s.id}:${b.label}:${c.photoId}`);
        }
        if (hasHi || hasCo) {
          const camOk = c.camera && isIdentityVec(c.camera.from) && isIdentityVec(c.camera.to);
          if (!camOk) badOverlayCam.push(`${s.id}:${b.label}:${c.photoId} (non-static cam ${JSON.stringify(c.camera)})`);
          if (
            prevCue &&
            prevCue.view === 'photo' &&
            prevCue.photoId === c.photoId &&
            prevCue.camera &&
            (!isIdentityVec(prevCue.camera.from) || !isIdentityVec(prevCue.camera.to))
          ) {
            badOverlayCam.push(`${s.id}:${b.label}:${c.photoId} (follows moving same-photo cue)`);
          }
        }
        prevCue = c;
      }
    }
  }
  if (svgCues.length) throw new Error(`SVG cues forbidden: ${svgCues.join(', ')}`);
  if (wipeCues.length) throw new Error(`Wipe cues forbidden in Berlin v4.1: ${wipeCues.join(', ')}`);
  if (forbiddenPhotoRefs.length) throw new Error(`gdr_founding_1949 must not be used: ${forbiddenPhotoRefs.join(', ')}`);
  if (badUnwantedHighlights.length) throw new Error(`Forbidden highlights on: ${badUnwantedHighlights.join(', ')}`);
  if (badOverlayCam.length) throw new Error(`Overlay camera violations:\n  ${badOverlayCam.join('\n  ')}`);
}

async function assertVisibleImagesLoaded(page, label) {
  try {
    await page.waitForFunction(() => {
      const imgs = [
        ...document.querySelectorAll('[data-layer="region"].is-active .si-region-img'),
        ...document.querySelectorAll('[data-layer="photo"].is-active .si-photo-buf.is-active .si-photo-img'),
      ];
      return imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    }, { timeout: 6000 });
  } catch (_) {
    const broken = await page.evaluate(() => {
      const imgs = [
        ...document.querySelectorAll('[data-layer="region"].is-active .si-region-img'),
        ...document.querySelectorAll('[data-layer="photo"].is-active .si-photo-buf.is-active .si-photo-img'),
      ];
      return imgs.map((img) => ({ src: img.getAttribute('src'), complete: img.complete, naturalWidth: img.naturalWidth }));
    });
    throw new Error(`Visible image not loaded at "${label}": ${JSON.stringify(broken)}`);
  }
}

async function assertStaticScale1(page, label) {
  const res = await page.evaluate(() => {
    const fg = document.querySelector('.si-photo-buf.is-active .si-photo-img');
    const t = fg?.style.transform || '';
    const ok =
      !t ||
      /^scale\(1(?:\.0+)?\)\s+translate3d\(0(?:\.0+)?%,\s*0(?:\.0+)?%,\s*0(?:px)?\)$/.test(t.trim());
    return { ok, transform: t, src: fg?.getAttribute('src') || '' };
  });
  if (!res.ok) throw new Error(`Expected static scale(1) at "${label}", got transform="${res.transform}" on ${res.src}`);
}

async function stepUntil(page, predicate, maxSteps = 28, delayMs = 280) {
  for (let i = 0; i < maxSteps; i++) {
    const ok = await page.evaluate(predicate);
    if (ok) return true;
    await page.click('[data-el="nextBtn"]');
    await sleep(delayMs);
  }
  return page.evaluate(predicate);
}

async function jumpStand(page, standIdx) {
  await page.click(`.si-scrub-seg[data-stand-idx="${standIdx}"]`);
  await sleep(1350);
}

async function snap(page, filename, { settleMs = 800, requireStatic = false, checkNoSlideBtn = false } = {}) {
  await sleep(settleMs);
  await assertVisibleImagesLoaded(page, filename);
  if (requireStatic) await assertStaticScale1(page, filename);
  if (checkNoSlideBtn) {
    const hasSlide = await page.evaluate(() => Boolean(document.querySelector('.si-wipe-btn')));
    if (hasSlide) throw new Error(`Unexpected ⇄ Slide button present at "${filename}"`);
  }
  await page.screenshot({ path: path.join(OUT_DIR, filename) });
  console.log(`   📸 ${filename}`);
}

async function main() {
  const tourJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'step_into', 'divided_berlin.json'), 'utf8'));
  assertStaticInvariants(tourJson);
  console.log('✅ Static JSON invariants PASSED (0 SVGs, 0 wipes, 0 moving overlays, clean Potsdam/Schabowski/Gate).');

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

    console.log('1) Opening /step-into/divided_berlin/ v4.1 (1280x800)...');
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(1100);

    const introMeta = await page.evaluate(() => ({
      eraStamp: document.querySelector('[data-el="eraStamp"]')?.textContent?.trim(),
      hasHinge: /\bhinge\b/i.test(document.body.innerText),
      svgActive: Boolean(document.querySelector('[data-layer="svg"]')?.classList.contains('is-active')),
    }));
    if (introMeta.hasHinge) throw new Error('Forbidden label "Hinge" detected');
    if (introMeta.svgActive) throw new Error('SVG layer must not be active');

    // 01: Potsdam (zero ovals)
    const hitPotsdam = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('potsdam_conference_1945.jpg'),
    );
    if (!hitPotsdam) throw new Error('Did not reach potsdam_conference_1945.jpg');
    await snap(page, '01_s00_b1_potsdam_clean.png', { settleMs: 650, requireStatic: true });
    const potOv = await page.evaluate(() => Boolean(document.querySelector('[data-el="photoCalloutsBox"] .si-sketch-svg')));
    if (potOv) throw new Error('Potsdam must have 0 overlays');

    // 02: Berlin gold ring on static germany_4zones_1945
    const hitBerlinRing = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('berlin_germany_4zones_1945.png') &&
      document.querySelector('[data-el="eraStamp"]')?.textContent?.includes('160 KM INSIDE'),
    );
    if (!hitBerlinRing) throw new Error('Did not reach s00_b3 Berlin gold ring');
    await snap(page, '02_s00_b3_berlin_circle.png', { settleMs: 850, requireStatic: true });

    // 03 + 04: Stand 1 (Tempelhof) -> 1949 Two Germanies map + Tempelhof aligned fade (no Slide button!)
    await jumpStand(page, 1);
    const hit1949 = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('berlin_germany_two_states_1949.png'),
    );
    if (!hit1949) throw new Error('Did not reach berlin_germany_two_states_1949.png');
    await snap(page, '03_s01_b4_1949_two_states.png', { settleMs: 1100, requireStatic: true, checkNoSlideBtn: true });

    const hitTempFade = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('tempelhof_today_aligned.jpg'),
    );
    if (!hitTempFade) throw new Error('Did not reach tempelhof_today_aligned.jpg');
    await snap(page, '04_s01_b4_tempelhof_fade.png', { settleMs: 2800, requireStatic: true, checkNoSlideBtn: true });

    // 05: Stand 2 Beat 3 open_1955 at 1920x1080 wide desktop!
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await jumpStand(page, 2);
    const hitOpen55 = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('bernauer_1955_open_border.jpg') &&
      /French Footpath/i.test(document.querySelector('[data-el="photoCalloutsBox"]')?.textContent || ''),
    );
    if (!hitOpen55) throw new Error('Did not reach open_1955 highlights');
    await sleep(900);
    const framing = await page.evaluate(() => {
      const img = document.querySelector('.si-photo-buf.is-active .si-photo-img');
      const box = document.querySelector('[data-el="photoCalloutsBox"]');
      const ir = img.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      const aspect = img.naturalWidth / img.naturalHeight;
      let pw = ir.width;
      let ph = pw / aspect;
      if (ph > ir.height) {
        ph = ir.height;
        pw = ph * aspect;
      }
      const px = ir.left + (ir.width - pw) / 2;
      const py = ir.top + (ir.height - ph) / 2;
      return {
        ir: { w: Math.round(pw), h: Math.round(ph), x: Math.round(px), y: Math.round(py) },
        br: { w: Math.round(br.width), h: Math.round(br.height), x: Math.round(br.left), y: Math.round(br.top) },
      };
    });
    console.log('   1920x1080 open_1955 framing (painted rect vs overlay box):', JSON.stringify(framing));
    if (
      Math.abs(framing.ir.w - framing.br.w) > 3 ||
      Math.abs(framing.ir.h - framing.br.h) > 3 ||
      Math.abs(framing.ir.x - framing.br.x) > 3 ||
      Math.abs(framing.ir.y - framing.br.y) > 3
    ) {
      throw new Error(`1920x1080 framing mismatch: painted=${JSON.stringify(framing.ir)} box=${JSON.stringify(framing.br)}`);
    }
    await snap(page, '05_s02_b3_open_1955_1920x1080.png', { settleMs: 250, requireStatic: true });
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });

    // 06a + 06b: Eyewitness Bernauer + post-eyewitness smooth transition into tunnel57
    const hitEye1 = await stepUntil(page, () =>
      document.querySelector('[data-el="eyewitnessOverlay"]')?.classList.contains('is-visible') &&
      /Bernauer Strasse/i.test(document.querySelector('[data-el="eyewitnessQuote"]')?.textContent || ''),
    );
    if (!hitEye1) throw new Error('Did not reach s02_b4 Bernauer eyewitness');
    await snap(page, '06a_s02_b4_eyewitness.png', { settleMs: 900 });

    const hitTunnel = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('bernauer_tunnel57_marker.jpg'),
    );
    if (!hitTunnel) throw new Error('Did not reach tunnel57 after Bernauer eyewitness');
    await snap(page, '06b_s02_b5_post_eyewitness.png', { settleMs: 950 });

    // 07a–07d + 08: ALL 5 Bernauer Death Strip / Church highlights
    for (const [label, regex, file] of [
      ['Outer Wall', /Outer Concrete Wall/i, '07a_s02_b5_ds_wall.png'],
      ['Alarm Fence', /Alarm Signal Fence/i, '07b_s02_b5_ds_fence.png'],
      ['Watchtower & Patrol', /Watchtower/i, '07c_s02_b5_ds_watchtower.png'],
      ['Hedgehogs', /Anti-Vehicle Hedgehogs/i, '07d_s02_b5_ds_hedgehogs.png'],
      ['Aerial Church', /Trapped Between Walls/i, '08_s02_b5_aerial_church.png'],
    ]) {
      let found = false;
      for (let i = 0; i < 14; i++) {
        found = await page.evaluate((src) => new RegExp(src, 'i').test(document.querySelector('[data-el="photoCalloutsBox"]')?.textContent || ''), regex.source);
        if (found) break;
        await page.click('[data-el="nextBtn"]');
        await sleep(280);
      }
      if (!found) throw new Error(`Did not reach Death Strip highlight: ${label}`);
      await snap(page, file, { settleMs: 850, requireStatic: true });
    }

    // 09: Bernauer 1989 -> Today fade
    const hitBernFade = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('bernauer_today_aligned.jpg'),
    );
    if (!hitBernFade) throw new Error('Did not reach bernauer_today_aligned.jpg fade');
    await snap(page, '09_s02_b6_bernauer_fade.png', { settleMs: 2400, requireStatic: true, checkNoSlideBtn: true });

    // 10a–10c: ALL 3 Checkpoint Charlie highlights (all static scale(1)!)
    await jumpStand(page, 3);
    for (const [label, src, file] of [
      ['US Army Booth', 'US Army Booth', '10a_s03_b1_charlie_booth.png'],
      ['US M48 Tanks', 'US M48 Tanks', '10b_s03_b2_charlie_us_tanks.png'],
      ['Soviet T-55 Tanks', 'Soviet T-55 Tanks', '10c_s03_b2_charlie_soviet_tanks.png'],
    ]) {
      let found = false;
      for (let i = 0; i < 16; i++) {
        found = await page.evaluate((s) => new RegExp(s, 'i').test(document.querySelector('[data-el="photoCalloutsBox"]')?.textContent || ''), src);
        if (found) break;
        await page.click('[data-el="nextBtn"]');
        await sleep(300);
      }
      if (!found) throw new Error(`Did not reach Checkpoint Charlie highlight: ${label}`);
      await snap(page, file, { settleMs: 850, requireStatic: true });
    }

    // 11: Stand 4 real Ghost Stations map
    await jumpStand(page, 4);
    const hitGhost = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('berlin_ghost_stations_map.png') &&
      Boolean(document.querySelector('[data-el="photoCalloutsBox"] .si-sketch-svg')),
    );
    if (!hitGhost) throw new Error('Did not reach ghost_stations_map rings');
    await snap(page, '11_s04_b2_ghost_stations_map.png', { settleMs: 850, requireStatic: true });

    // 12 + 13a + 13b: Stand 5 Schabowski clean + Harald Jäger + smooth post-Jäger frame
    await jumpStand(page, 5);
    const hitSchab = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('schabowski'),
    );
    if (!hitSchab) throw new Error('Did not reach Schabowski press conference');
    await snap(page, '12_s05_b2_schabowski_clean.png', { settleMs: 650 });
    const schabOv = await page.evaluate(() => Boolean(document.querySelector('[data-el="photoCalloutsBox"] .si-sketch-svg')));
    if (schabOv) throw new Error('Schabowski must have 0 overlays');

    const hitJager = await stepUntil(page, () =>
      document.querySelector('[data-el="eyewitnessOverlay"]')?.classList.contains('is-visible') &&
      /Open the barrier/i.test(document.querySelector('[data-el="eyewitnessQuote"]')?.textContent || ''),
    );
    if (!hitJager) throw new Error('Did not reach Harald Jäger eyewitness');
    await snap(page, '13a_s05_b3_jager_eyewitness.png', { settleMs: 800 });

    const hitPostJ = await stepUntil(page, () =>
      !document.querySelector('[data-el="eyewitnessOverlay"]')?.classList.contains('is-visible') &&
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('cw_parallel_bornholmer_crossing_1989.jpg'),
    );
    if (!hitPostJ) throw new Error('Did not reach post-Jäger photo');
    await snap(page, '13b_s05_b4_post_jager.png', { settleMs: 950 });

    // 14 + 15: Stand 6 Brandenburg Gate 1978 clean + Epilogue Reunited Germany fade
    await jumpStand(page, 6);
    const hitGate78 = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('gate_1978_aligned_v2.jpg'),
    );
    if (!hitGate78) throw new Error('Did not reach Brandenburg Gate 1978');
    await snap(page, '14_s06_b2_gate_1978_clean.png', { settleMs: 900, requireStatic: true, checkNoSlideBtn: true });
    const gateOv = await page.evaluate(() => Boolean(document.querySelector('[data-el="photoCalloutsBox"] .si-sketch-svg')));
    if (gateOv) throw new Error('Brandenburg Gate 1978 must have 0 overlays');

    const hitEp = await stepUntil(page, () =>
      (document.querySelector('.si-photo-buf.is-active .si-photo-img')?.getAttribute('src') || '').includes('berlin_germany_reunited_today.png'),
    );
    if (!hitEp) throw new Error('Did not reach Epilogue reunited_map fade');
    await snap(page, '15_s06_b4_epilogue_reunited_fade.png', { settleMs: 2800, requireStatic: true });

    // 16: Mobile 390x844
    console.log('2) Checking Mobile 390x844...');
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page.goto(`${url}/step-into/divided_berlin/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(900);
    const mobCheck = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      pauseBtnDisplay: getComputedStyle(document.querySelector('[data-el="pauseStopsBtn"]')).display,
    }));
    if (mobCheck.overflowX > 0) throw new Error(`Mobile horizontal overflow: ${mobCheck.overflowX}px`);
    await snap(page, '16_mobile_390.png', { settleMs: 200 });

    // 17: Neighbour ypres
    console.log('3) Neighbour sanity check: ypres...');
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
    await page.goto(`${url}/step-into/ypres/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('.si-root', { timeout: 20000 });
    await sleep(900);
    await snap(page, '17_neighbour_ypres.png', { settleMs: 200 });

    if (errors.length) throw new Error(`Console/page errors detected:\n${errors.join('\n')}`);
    console.log(`\n✅ All Divided Berlin v4.1 QA checks PASSED! (${fs.readdirSync(OUT_DIR).length} PNGs in ${OUT_DIR})`);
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
