/**
 * scripts/verify_ks1_pilot_preview.cjs
 *
 * Headless Chromium verification & safeguarding fence check for ALL live KS1 units (`data/ks1_*.json`).
 *   1. Starts an isolated local static server over `dist/` (cleanly killed in finally).
 *   2. Loads `/?portal=ks1&locked=true`, verifies ZERO console/page errors and ZERO KS2/KS3/GCSE leakage.
 *   3. Loops through every live KS1 unit (or `--units=id1,id2`), checks:
 *        - Calm KS1 Lesson Launchpad (`#ks1-lesson-root`, `.pptx` link, >=15 audio btns, 6 quiz cards, zero jargon)
 *        - Live Carpet Story Mode Slide 7 & 8 Read Aloud buttons
 *        - Web Storybook (`textbook.html`) has 16 `.page` elements
 *   4. Re-checks strict KS1 Dashboard safeguarding fence after returning home.
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = process.env.KS1_PREVIEW_OUT_DIR || path.join(ROOT, 'temp_backups', 'ks1_preview_screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

function discoverKs1Units() {
  const arg = process.argv.find((a) => a.startsWith('--units='));
  if (arg) {
    return arg.replace('--units=', '').split(',').map((s) => s.trim()).filter(Boolean);
  }
  return fs
    .readdirSync(path.join(ROOT, 'data'))
    .filter((f) => /^ks1_.+\.json$/.test(f))
    .map((f) => f.replace(/\.json$/, ''))
    .sort();
}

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

function startDistServer(distDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0].split('#')[0];
      let filePath = path.join(distDir, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const idx = path.join(filePath, 'index.html');
        filePath = fs.existsSync(idx) ? idx : path.join(distDir, 'index.html');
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

async function main() {
  const units = discoverKs1Units();
  console.log(`\n🔍 Verifying ${units.length} KS1 unit(s) in headless Chromium: ${units.join(', ')}\n`);
  const distDir = path.join(ROOT, 'dist');
  const { server, url } = await startDistServer(distDir);
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: findChrome(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1.5 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') {
        const txt = m.text();
        errors.push(`CONSOLE: ${txt}`);
      }
    });

    const checkSafeguard = async (label) => {
      const stats = await page.evaluate(() => {
        const text = document.body.innerText || '';
        const blitzMatch = text.match(/.{0,35}(?:Operation Pied Piper|Blitz).{0,35}/i);
        const shoahMatch = text.match(/.{0,35}\bShoah\b.{0,35}/i);
        const weimarMatch = text.match(/.{0,35}\bWeimar\b.{0,35}/i);
        return {
          hasKs1: /Great Fire of London|Toys, Homes|Nightingale|Pioneers of Flight|History Detectives|Castles, Crowns/i.test(text),
          hasShoah: Boolean(shoahMatch),
          hasWeimar: Boolean(weimarMatch),
          hasBlitz: Boolean(blitzMatch),
          blitzSnippet: blitzMatch ? blitzMatch[0] : '',
          hasKs2Grid: Boolean(document.getElementById('block-ks2')),
          hasKs3Grid: Boolean(document.getElementById('block-ks3')),
          hasGcseGrid: Boolean(document.getElementById('block-gcse')),
        };
      });
      console.log(`  ${label}:`, stats);
      if (!stats.hasKs1 || stats.hasShoah || stats.hasWeimar || stats.hasBlitz || stats.hasKs2Grid || stats.hasKs3Grid || stats.hasGcseGrid) {
        throw new Error(`[Gate 5 HARD-FAIL] Safeguarding fence breached on ${label}: ${JSON.stringify(stats)}`);
      }
      return stats;
    };

    await page.goto(`${url}/?portal=ks1&locked=true`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('#main-content', { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 2000));
    await checkSafeguard('Dashboard (initial)');
    await page.screenshot({ path: path.join(OUT_DIR, 'ks1_dashboard_locked.png'), fullPage: false });

    for (const unitId of units) {
      console.log(`\n  --- Testing ${unitId} ---`);
      await page.goto(`${url}/?unit=${unitId}&view=lessons&lesson=3&portal=ks1&locked=true`, {
        waitUntil: 'domcontentloaded',
        timeout: 30000,
      });
      await page.waitForSelector('#ks1-lesson-root', { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1500));

      const lpCheck = await page.evaluate(() => {
        const root = document.getElementById('ks1-lesson-root');
        const text = root ? root.innerText : '';
        const links = root ? [...root.querySelectorAll('.ks1-shelf-card')].map((a) => a.getAttribute('href') || '') : [];
        const audioBtns = root ? root.querySelectorAll('[data-ks1-audio]').length : 0;
        const quizCards = root ? root.querySelectorAll('.ks1-quiz-card').length : 0;
        return {
          hasRoot: Boolean(root),
          resourceCount: links.length,
          hasPptxLink: links.some((h) => h.toLowerCase().includes('.pptx')),
          audioBtns,
          quizCards,
          hasProvenanceLabel: /Provenance:/i.test(text),
          hasHistoricalContextLabel: /Historical Context:/i.test(text),
          hasExamPracticeLabel: /Exam Practice/i.test(text),
          hasSenLabel: /\bSEN\b/.test(text),
          hasHingeLabel: /\bHinge\b/i.test(text),
        };
      });
      console.log(`  Launchpad (${unitId}):`, lpCheck);
      if (
        !lpCheck.hasRoot ||
        lpCheck.resourceCount < 8 ||
        !lpCheck.hasPptxLink ||
        lpCheck.audioBtns < 15 ||
        lpCheck.quizCards < 6 ||
        lpCheck.hasProvenanceLabel ||
        lpCheck.hasHistoricalContextLabel ||
        lpCheck.hasExamPracticeLabel ||
        lpCheck.hasSenLabel ||
        lpCheck.hasHingeLabel
      ) {
        throw new Error(`[Gate 5 HARD-FAIL] KS1 Launchpad check failed for ${unitId}: ${JSON.stringify(lpCheck)}`);
      }
      await page.screenshot({ path: path.join(OUT_DIR, `lp_${unitId}.png`), fullPage: false });

      const launched = await page.evaluate((uid) => {
        if (typeof window.openKs1CarpetPresenter === 'function') {
          window.openKs1CarpetPresenter(uid, 2);
          return Boolean(document.getElementById('ks1-carpet-overlay'));
        }
        return false;
      }, unitId);
      if (!launched) throw new Error(`[Gate 5 HARD-FAIL] Carpet Story Mode did not open for ${unitId}`);
      await new Promise((r) => setTimeout(r, 200));
      for (let step = 0; step < 6; step++) {
        await page.keyboard.press('ArrowRight');
        await new Promise((r) => setTimeout(r, 90));
      }
      const s7Audio = await page.evaluate(() => Boolean(document.getElementById('ks1-carpet-audio')));
      await page.keyboard.press('ArrowRight');
      await new Promise((r) => setTimeout(r, 90));
      const s8Audio = await page.evaluate(() => Boolean(document.getElementById('ks1-carpet-audio')));
      if (!s7Audio || !s8Audio) {
        throw new Error(`[Gate 5 HARD-FAIL] Missing Read Aloud on Slide 7/8 for ${unitId}: s7=${s7Audio}, s8=${s8Audio}`);
      }
      await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 150));

      // Web storybook check
      const sbPage = await browser.newPage();
      await sbPage.setViewport({ width: 920, height: 1260, deviceScaleFactor: 1 });
      await sbPage.goto(`${url}/units/${unitId}/textbook.html`, { waitUntil: 'load', timeout: 30000 });
      const sbCount = await sbPage.evaluate(() => document.querySelectorAll('.page').length);
      if (sbCount !== 16) {
        throw new Error(`[Gate 5 HARD-FAIL] Storybook page count != 16 for ${unitId}: got ${sbCount}`);
      }
      await sbPage.close();
      console.log(`  ✅ ${unitId} Launchpad, Carpet (s7/s8 audio), and 16p Web Storybook OK`);
    }

    // Re-check strict dashboard fence after visiting lessons!
    await page.goto(`${url}/?portal=ks1&locked=true`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 1500));
    await checkSafeguard('Dashboard (post-lesson re-check)');

    // Check KS1 Object Museum ("Our Handling Table") global & single-unit safeguarding fence!
    await page.goto(`${url}/?view=museum&portal=ks1&locked=true`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('#hh-ks1-museum-root', { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 1000));
    await checkSafeguard('KS1 Object Museum (All 6 Topics)');
    const museumCheck = await page.evaluate(() => {
      const root = document.getElementById('hh-ks1-museum-root');
      const cards = root ? root.querySelectorAll('.ks1m-card').length : 0;
      const text = root ? root.innerText : '';
      return {
        cards,
        hasBannedJargon: /\b(?:Hinge|Provenance:|Exam Practice|SEN)\b/i.test(text),
      };
    });
    console.log('  KS1 Object Museum (global):', museumCheck);
    if (museumCheck.cards !== 24 || museumCheck.hasBannedJargon) {
      throw new Error(`[Gate 5 HARD-FAIL] KS1 Object Museum global check failed: ${JSON.stringify(museumCheck)}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, 'ks1_museum_global.png'), fullPage: false });

    // Open first object modal and check Look / Touch / Wonder + Audio Close-Look bar
    await page.click('.ks1m-card');
    await page.waitForSelector('#hh-ks1-museum-dialog[open]', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 400));
    const modalCheck = await page.evaluate(() => {
      const dlg = document.getElementById('hh-ks1-museum-dialog');
      const ltw = dlg ? dlg.querySelectorAll('.ks1m-ltw-card').length : 0;
      const title = dlg?.querySelector('#ks1m-dlg-title')?.textContent || '';
      const hasPlayBtn = Boolean(dlg?.querySelector('#ks1m-play-btn'));
      const beatPills = dlg ? dlg.querySelectorAll('.ks1m-beat-pill').length : 0;
      const trBtn = dlg?.querySelector('#ks1m-tr-btn');
      const trCollapsed = trBtn ? trBtn.getAttribute('aria-expanded') === 'false' : false;
      return { open: Boolean(dlg?.open), ltw, title, hasPlayBtn, beatPills, trCollapsed };
    });
    console.log('  KS1 Object Modal:', modalCheck);
    if (
      !modalCheck.open ||
      modalCheck.ltw !== 3 ||
      !modalCheck.hasPlayBtn ||
      modalCheck.beatPills !== 3 ||
      !modalCheck.trCollapsed
    ) {
      throw new Error(`[Gate 5 HARD-FAIL] KS1 Object Modal check failed: ${JSON.stringify(modalCheck)}`);
    }
    await page.click('.ks1m-beat-pill[data-ks1m-beat="1"]');
    await new Promise((r) => setTimeout(r, 250));
    const beat2Caption = await page.evaluate(() => {
      const cap = document.getElementById('ks1m-beat-caption');
      return {
        text: cap?.textContent?.trim() || '',
        visible: Boolean(cap?.classList?.contains('is-visible')),
      };
    });
    console.log('  KS1 Object Modal Beat 2:', beat2Caption);
    if (!beat2Caption.visible || !beat2Caption.text.includes('2 / 3')) {
      throw new Error(`[Gate 5 HARD-FAIL] KS1 Object Modal Beat 2 caption did not update: ${JSON.stringify(beat2Caption)}`);
    }
    await new Promise((r) => setTimeout(r, 650));
    await page.screenshot({ path: path.join(OUT_DIR, 'ks1_museum_modal.png'), fullPage: false });
    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 200));

    // Check single-unit locked KS1 Museum (Great Fire)
    await page.goto(`${url}/?unit=ks1_great_fire_of_london&view=museum&portal=ks1&locked=true`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await page.waitForSelector('#hh-ks1-museum-root', { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 800));
    await checkSafeguard('KS1 Object Museum (Great Fire locked)');
    const gfolCount = await page.evaluate(() => document.querySelectorAll('#hh-ks1-museum-root .ks1m-card').length);
    if (gfolCount !== 4) {
      throw new Error(`[Gate 5 HARD-FAIL] Expected 4 Great Fire museum objects, got ${gfolCount}`);
    }
    await page.screenshot({ path: path.join(OUT_DIR, 'ks1_museum_gfol.png'), fullPage: false });

    // Check neighbour surface (Dark Museum V2 KS2 untouched!)
    await page.goto(`${url}/?unit=ks2_ww2&view=museum&portal=ks2`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('#hh-museum-v2-root', { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({ path: path.join(OUT_DIR, 'neighbour_ks2_museum_v2.png'), fullPage: false });

    if (errors.length > 0) {
      throw new Error(`[Gate 5 HARD-FAIL] Console/Page errors detected: ${errors.slice(0, 8).join(' | ')}`);
    }
    console.log(`\n✅ PASS — All ${units.length} KS1 unit(s) passed Gate 5 safeguarding & live Chromium checks! (0 errors)\n`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
