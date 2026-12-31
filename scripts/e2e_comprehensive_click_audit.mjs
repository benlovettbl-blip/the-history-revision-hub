#!/usr/bin/env node
/**
 * Comprehensive Full-Site Button Click, Route & Uniformity Audit
 * (`scripts/e2e_comprehensive_click_audit.mjs`)
 *
 * Serves `dist/` locally over HTTP and performs an exhaustive click-through
 * across every major surface, modal, drawer, tab, filter, header/sidebar control,
 * static page, all 6 Key Stages/Exam Boards, all 77 course hubs, and 390px mobile.
 *
 * Usage:
 *   node scripts/e2e_comprehensive_click_audit.mjs
 *   node scripts/e2e_comprehensive_click_audit.mjs --skip-77
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { SEO_UNIT_ROUTES } from '../src/data/seo_routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SKIP_77 = process.argv.includes('--skip-77');

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error('❌ dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.vtt': 'text/vtt; charset=utf-8',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);

      if (pathname.startsWith('/api/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, stub: true, reactions: {} }));
        return;
      }

      const safeRel = pathname.replace(/^\/+/, '');
      let target = path.join(DIST_DIR, safeRel);
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
        target = path.join(target, 'index.html');
      } else if (!fs.existsSync(target) && !path.extname(target)) {
        const htmlAlt = `${target}.html`;
        const dirIndex = path.join(target, 'index.html');
        if (fs.existsSync(htmlAlt) && fs.statSync(htmlAlt).isFile()) target = htmlAlt;
        else if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) target = dirIndex;
        else target = path.join(DIST_DIR, 'index.html');
      }

      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }

      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function resolveBrowserExecutablePath() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function runSuite() {
  const { server, origin } = await startStaticServer();
  let browser;
  const results = [];
  const failures = [];
  let totalButtonsClicked = 0;

  const record = (section, ok, detail) => {
    results.push({ section, ok, detail });
    if (ok) {
      console.log(`✅ [${section}] ${detail}`);
    } else {
      failures.push(`[${section}] ${detail}`);
      console.error(`❌ [${section}] ${detail}`);
    }
  };

  try {
    const executablePath = resolveBrowserExecutablePath();
    browser = await puppeteer.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required'],
    });

    const createSession = async (viewport = { width: 1280, height: 800 }) => {
      const page = await browser.newPage();
      await page.setViewport(viewport);
      await page.evaluateOnNewDocument(() => {
        window.__openedUrls = [];
        window.open = function (url) {
          window.__openedUrls.push(String(url || ''));
          return { closed: false, close() {}, focus() {}, print() {} };
        };
        window.print = function () {
          window.__printCalled = (window.__printCalled || 0) + 1;
        };
        window.alert = function () {};
        window.confirm = function () { return true; };
        window.prompt = function () { return null; };
        if (navigator.clipboard) {
          try {
            navigator.clipboard.writeText = () => Promise.resolve();
          } catch (_) {}
        }
      });

      const tracker = {
        pageErrors: [],
        consoleErrors: [],
        unhandledActions: [],
        failedLocal: [],
        reset() {
          this.pageErrors.length = 0;
          this.consoleErrors.length = 0;
          this.unhandledActions.length = 0;
          this.failedLocal.length = 0;
        },
        issues() {
          const out = [];
          if (this.pageErrors.length) out.push(`pageerror: ${[...new Set(this.pageErrors)].slice(0, 4).join(' | ')}`);
          if (this.consoleErrors.length) out.push(`console.error: ${[...new Set(this.consoleErrors)].slice(0, 4).join(' | ')}`);
          if (this.unhandledActions.length) out.push(`unhandled data-action: ${[...new Set(this.unhandledActions)].join(', ')}`);
          if (this.failedLocal.length) out.push(`local 4xx/5xx: ${[...new Set(this.failedLocal)].slice(0, 6).join(', ')}`);
          return out;
        },
      };

      page.on('pageerror', (err) => {
        tracker.pageErrors.push(err?.message || String(err));
      });
      page.on('console', (msg) => {
        const txt = msg.text() || '';
        if (msg.type() === 'warning' && txt.includes('Unhandled data-action:')) {
          tracker.unhandledActions.push(txt);
        }
        if (msg.type() === 'error') {
          if (
            /media\.historystep\.co\.uk|youtube-nocookie|tile\.openstreetmap|arcgisonline|ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|Failed to load resource: net::ERR_FAILED/i.test(txt)
          ) {
            return;
          }
          if (/Failed to load resource: the server responded with a status of 404/i.test(txt)) {
            return;
          }
          tracker.consoleErrors.push(txt);
        }
      });
      page.on('response', (res) => {
        const url = res.url();
        if (url.startsWith(origin) && res.status() >= 400 && !url.includes('/favicon')) {
          const rel = url.replace(origin, '');
          if (rel.startsWith('/audio/') || rel.startsWith('/pdfs/')) return;
          tracker.failedLocal.push(`${res.status()} ${rel}`);
        }
      });

      return { page, tracker };
    };

    const safeClick = async (page, selector, label = selector) => {
      try {
        const el = await page.$(selector);
        if (!el) return { clicked: false, reason: `missing (${label})` };
        const visible = await page.evaluate((node) => {
          const style = window.getComputedStyle(node);
          const rect = node.getBoundingClientRect();
          return (
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            style.opacity !== '0' &&
            rect.width > 0 &&
            rect.height > 0 &&
            !node.disabled
          );
        }, el);
        if (!visible) return { clicked: false, reason: `hidden/disabled (${label})` };
        await el.evaluate((n) => n.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await el.click();
        totalButtonsClicked++;
        await wait(120);
        return { clicked: true };
      } catch (err) {
        return { clicked: false, reason: `click threw (${label}): ${err.message}` };
      }
    };

    const getBrokenVisibleImages = async (page) => {
      return page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        const broken = [];
        for (const img of imgs) {
          const src = img.getAttribute('src') || '';
          if (!src || src.startsWith('data:') || src.startsWith('https://media.historystep.co.uk')) continue;
          const rect = img.getBoundingClientRect();
          const st = window.getComputedStyle(img);
          if (st.display === 'none' || st.visibility === 'hidden' || rect.width === 0 || rect.height === 0) continue;
          if (img.complete && img.naturalWidth === 0) {
            broken.push(src);
          }
        }
        return [...new Set(broken)];
      });
    };

    // =========================================================================
    // 1. DESKTOP GLOBAL HEADER, POPOVERS, SEARCH, SIDEBAR & DASHBOARD FILTERS
    // =========================================================================
    {
      const { page, tracker } = await createSession({ width: 1280, height: 800 });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => document.querySelectorAll('.module-card').length >= 60, { timeout: 15000 });

      const notes = [];
      const localFail = [];

      // 1a. Header Search Bar
      const sClick = await safeClick(page, '#header-search-bar', 'Header Search');
      if (!sClick.clicked) localFail.push(sClick.reason);
      else {
        await wait(250);
        const searchInput = await page.$('#keyword-search-input');
        if (!searchInput) localFail.push('Search modal input did not appear');
        else {
          await searchInput.type('Weimar');
          await wait(350);
          const resultCount = await page.evaluate(() => document.querySelectorAll('#keyword-search-results button, #keyword-search-results a, #keyword-search-results .search-result-item, #keyword-search-results [data-search-idx]').length);
          notes.push(`Search("Weimar")=${resultCount}`);
          if (resultCount === 0) localFail.push('Search("Weimar") returned 0 results');
          await page.keyboard.press('Escape');
          await wait(150);
        }
      }

      // 1b. Display & Access Popover (all buttons inside!)
      const daClick = await safeClick(page, '#btn-display-access', 'Display & Access');
      if (!daClick.clicked) localFail.push(daClick.reason);
      else {
        await wait(150);
        await safeClick(page, '#btn-dyslexia', 'Easy Read ON');
        if (!(await page.evaluate(() => document.body.classList.contains('sen-mode')))) {
          localFail.push('Easy Read did not toggle body.sen-mode');
        }
        await safeClick(page, '#btn-dyslexia', 'Easy Read OFF');

        await safeClick(page, '#btn-laptop-mode', 'Typing Mode ON');
        if (!(await page.evaluate(() => document.body.classList.contains('hh-laptop-mode-active')))) {
          localFail.push('Typing Mode did not toggle body.hh-laptop-mode-active');
        }
        await safeClick(page, '#btn-laptop-mode', 'Typing Mode OFF');

        await safeClick(page, '#btn-voice-toggle', 'Voice Toggle 1');
        await safeClick(page, '#btn-voice-toggle', 'Voice Toggle 2');

        for (const tint of ['blue', 'yellow', 'green', 'rose', 'none']) {
          await safeClick(page, `.overlay-option-btn[data-overlay="${tint}"]`, `Tint ${tint}`);
        }
        for (const th of ['desert', 'space', 'coral', 'primary']) {
          await safeClick(page, `.theme-btn[data-theme="${th}"]`, `Theme ${th}`);
        }
        await safeClick(page, '#btn-guest-mode', 'Guest Mode ON');
        await safeClick(page, '#btn-guest-mode', 'Guest Mode OFF');

        await safeClick(page, '#btn-open-device-portability', 'Device Portability');
        await wait(200);
        const portOpen = await page.evaluate(() => Boolean(document.querySelector('dialog[open], .hh-portability-modal, #hh-portability-modal, [id*="portability"]')));
        if (!portOpen) localFail.push('Carry Progress / Clear Device modal did not open');
        await page.keyboard.press('Escape');
        await wait(120);
        await page.evaluate(() => {
          document.querySelectorAll('dialog[open]').forEach((d) => d.close());
          document.querySelectorAll('.hh-portability-backdrop, .modal-overlay').forEach((m) => m.remove());
        });
      }

      // 1c. Share button & Teacher Mode + Department Portal tabs
      await safeClick(page, '#btn-copy-class-link', 'Share Link');
      await safeClick(page, '#btn-header-staff-toggle', 'Teacher Mode ON');
      if (!(await page.evaluate(() => document.body.classList.contains('staff-mode-active')))) {
        localFail.push('Teacher Mode button did not activate staff-mode-active');
      }
      await page.evaluate(() => {
        const det = document.getElementById('sidebar-staff-details');
        if (det) det.open = true;
      });
      await wait(100);
      const deptClick = await safeClick(page, '#nav-department-portal', 'Department Portal');
      if (deptClick.clicked) {
        await wait(450);
        const deptTabCount = await page.evaluate(() => {
          const tabs = Array.from(document.querySelectorAll('.portal-tab-btn, [onclick*="switchPortalTab"]'));
          tabs.forEach((t) => t.click());
          return tabs.length;
        });
        totalButtonsClicked += deptTabCount;
        notes.push(`DeptPortalTabs=${deptTabCount}`);
      } else {
        localFail.push(`Department Portal nav: ${deptClick.reason}`);
      }
      await safeClick(page, '#nav-dashboard', 'Back to Dashboard');
      await wait(250);
      await safeClick(page, '#btn-header-staff-toggle', 'Teacher Mode OFF');
      await wait(150);

      // 1d. Cold Starter onboarding buttons -> Pin a course (transitions to full dashboard with Filter Bar!) -> Test EVERY Tier-1 & Tier-2 filter pill
      const coldStarterBtns = await page.$$('.hh-starter-stage-btn');
      if (coldStarterBtns.length > 0) {
        for (const stage of ['gcse', 'ks3', 'ks2', 'ks1']) {
          await safeClick(page, `.hh-starter-stage-btn[data-starter-stage="${stage}"]`, `ColdStarter ${stage}`);
        }
        // Reset cold starter or switch to browse all via Change Stage / Show All
        await page.evaluate(() => {
          const resetBtn = document.querySelector('#hh-cold-stage-banner button, .hh-csb-actions button');
          if (resetBtn) resetBtn.click();
        });
        totalButtonsClicked++;
        await wait(150);
      }

      // Pin Weimar to activate Returning view + My Courses + visible Filter Bar
      const pinRes = await safeClick(page, '.module-card[data-unit="weimar_nazi_germany"] .hh-card-pin-btn', 'Pin Weimar');
      if (pinRes.clicked) {
        await wait(250);
        const hasMyCourses = await page.evaluate(() => Boolean(document.getElementById('sidebar-my-courses-group')));
        if (!hasMyCourses) localFail.push('Pinning Weimar did not create #sidebar-my-courses-group');
        // Click "Show All Courses" if pinned-only mode is active so filter bar is visible
        const showAllBtn = await page.$('#hh-toggle-show-all-courses, [data-action="toggle-show-all"], .hh-show-all-btn');
        if (showAllBtn && (await showAllBtn.evaluate((n) => n.offsetParent !== null))) {
          await showAllBtn.click();
          totalButtonsClicked++;
          await wait(200);
        }
      }

      // Test Tier-1 & Tier-2 filters when filter bar is visible
      const filterBarVisible = await page.evaluate(() => {
        const fb = document.querySelector('.hh-filter-bar');
        return Boolean(fb && window.getComputedStyle(fb).display !== 'none');
      });
      if (filterBarVisible) {
        for (const f of ['gcse-all', 'ks3', 'primary', 'all']) {
          const r = await safeClick(page, `.hh-filter-tab[data-tier1="${f}"]`, `Tier1 ${f}`);
          if (!r.clicked) localFail.push(r.reason);
          const subBtns = await page.$$eval('#hh-filter-tier2 button.hh-filter-subpill', (els) =>
            els.filter((el) => el.offsetParent !== null).map((el) => el.getAttribute('data-filter')),
          );
          for (const sf of subBtns) {
            await safeClick(page, `#hh-filter-tier2 button.hh-filter-subpill[data-filter="${sf}"]`, `Tier2 ${sf}`);
          }
        }
        notes.push('FilterBar=OK');
      } else {
        notes.push(`ColdStarterBtns=${coldStarterBtns.length}`);
      }

      // Unpin Weimar to keep clean state
      await page.evaluate(() => window.hhToggleUnitPin && window.hhToggleUnitPin('weimar_nazi_germany'));
      await wait(150);

      // Expand every sidebar accordion & check course count
      const accCount = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('#sidebar-unit-links .sidebar-accordion-toggle'));
        btns.forEach((b) => b.click());
        const unitLinks = document.querySelectorAll('#sidebar-unit-links .sidebar-unit-link').length;
        btns.forEach((b) => b.click());
        return { accordions: btns.length, unitLinks };
      });
      totalButtonsClicked += accCount.accordions * 2;
      notes.push(`SidebarAccordions=${accCount.accordions}, Units=${accCount.unitLinks}`);
      if (accCount.unitLinks < SEO_UNIT_ROUTES.length) {
        localFail.push(`Sidebar unit link count (${accCount.unitLinks}) < SEO_UNIT_ROUTES (${SEO_UNIT_ROUTES.length})`);
      }

      // Footer Manage Device Storage button
      await safeClick(page, '#footer-manage-storage-btn', 'Footer Manage Storage');
      await wait(150);
      await page.keyboard.press('Escape');
      await page.evaluate(() => {
        document.querySelectorAll('dialog[open]').forEach((d) => d.close());
        document.querySelectorAll('.hh-portability-backdrop').forEach((m) => m.remove());
      });

      const brokenImgs = await getBrokenVisibleImages(page);
      if (brokenImgs.length) localFail.push(`Broken images: ${brokenImgs.slice(0, 5).join(', ')}`);
      const issues = [...localFail, ...tracker.issues()];
      record('1. Global Chrome, Header, Popovers & Dashboard', issues.length === 0, issues.length ? issues.join(' ; ') : `OK (${notes.join(', ')})`);
      await page.close();
    }

    // =========================================================================
    // 2. GLOBAL STUDIOS: MUSEUM, LIBRARY, GALLERY, STEP INTO, RESEARCH LABS, SCHOOLS
    // =========================================================================
    {
      const { page, tracker } = await createSession({ width: 1280, height: 800 });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => document.querySelectorAll('.module-card').length >= 60, { timeout: 15000 });

      // 2a. The Museum
      tracker.reset();
      {
        const localFail = [];
        await safeClick(page, '#nav-global-museum', 'Nav Museum');
        await page.waitForSelector('.mv2-card, [data-exhibit-id]', { timeout: 10000 }).catch(() => {});
        await wait(300);
        const museumState = await page.evaluate(() => {
          const cards = document.querySelectorAll('.mv2-card, [data-exhibit-id]');
          const wings = Array.from(document.querySelectorAll('[data-mv2-wing]'));
          wings.slice(1, 5).forEach((b) => b.click());
          const allW = document.querySelector('[data-mv2-wing="all"]');
          if (allW) allW.click();
          return { cards: cards.length, wings: wings.length };
        });
        totalButtonsClicked += Math.min(museumState.wings, 5);
        if (museumState.cards < 10) localFail.push(`Expected >=10 Museum exhibits, found ${museumState.cards}`);
        const exClick = await safeClick(page, '.mv2-card, [data-exhibit-id]', 'Open Museum Exhibit');
        await wait(350);
        if (exClick.clicked) {
          const modalBtns = await page.evaluate(() => {
            let c = 0;
            const hideBtn = document.getElementById('mv2-btn-hidelabel');
            if (hideBtn) { hideBtn.click(); c++; hideBtn.click(); c++; }
            const nextBtn = document.getElementById('mv2-btn-next');
            if (nextBtn) { nextBtn.click(); c++; }
            const prevBtn = document.getElementById('mv2-btn-prev');
            if (prevBtn) { prevBtn.click(); c++; }
            const trBtn = document.getElementById('mv2-tour-tr-btn');
            if (trBtn) { trBtn.click(); c++; }
            return c;
          });
          totalButtonsClicked += modalBtns;
          await safeClick(page, '.mv2-close-btn', 'Close Museum Modal');
          await page.keyboard.press('Escape');
          await wait(120);
        } else {
          localFail.push('Could not open Museum exhibit modal');
        }
        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images: ${broken.slice(0, 4).join(', ')}`);
        const issues = [...localFail, ...tracker.issues()];
        record('2a. The Museum (Global)', issues.length === 0, issues.length ? issues.join(' ; ') : `${museumState.cards} exhibits, ${museumState.wings} wings, modal & controls OK`);
      }

      // 2b. The Library
      tracker.reset();
      {
        const localFail = [];
        await safeClick(page, '#nav-global-library', 'Nav Library');
        await page.waitForSelector('.hh-lib-shelf-card, [data-action="open-unit-reading"]', { timeout: 10000 }).catch(() => {});
        await wait(250);
        const libState = await page.evaluate(() => {
          const shelves = document.querySelectorAll('.hh-lib-shelf-card').length;
          const filters = Array.from(document.querySelectorAll('.hh-library-shell button[data-stage], .hh-library-shell button[data-era], .hh-library-shell .hh-lib-pill, .hh-library-shell .hh-lib-tab'));
          filters.slice(0, 5).forEach((b) => b.click());
          const reset = document.querySelector('[data-action="reset-filters"]');
          if (reset) reset.click();
          return { shelves, filters: filters.length };
        });
        totalButtonsClicked += Math.min(libState.filters, 5);
        if (libState.shelves < 10) localFail.push(`Expected >=10 Library anthology shelves, found ${libState.shelves}`);
        const openClick = await safeClick(page, '.hh-lib-btn-primary[data-action="open-unit-reading"]', 'Open Library Unit Reading');
        await wait(450);
        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images: ${broken.slice(0, 4).join(', ')}`);
        const issues = [...localFail, ...tracker.issues()];
        record('2b. The Library', issues.length === 0, issues.length ? issues.join(' ; ') : `${libState.shelves} anthology shelves, ${libState.filters} filters, unit open=${openClick.clicked}`);
      }

      // 2c. The Gallery (Masterpiece Studio)
      tracker.reset();
      {
        const localFail = [];
        await page.evaluate(() => window.switchView && window.switchView('masterpiece'));
        await page.waitForSelector('.hrh-gal-shell', { timeout: 10000 }).catch(() => {});
        await wait(300);
        const galState = await page.evaluate(() => {
          const pills = Array.from(document.querySelectorAll('.hrh-gal-pill'));
          pills.slice(1, 5).forEach((b) => b.click());
          if (pills[0]) pills[0].click();
          const heroNavs = Array.from(document.querySelectorAll('.hrh-gal-hero-navbtn'));
          heroNavs.forEach((b) => b.click());
          const cards = document.querySelectorAll('.hrh-gal-shell [data-mp-id], .hrh-gal-shell article, .hrh-gal-card, .hrh-gal-hero').length;
          return { pills: pills.length, heroNavs: heroNavs.length, cards };
        });
        totalButtonsClicked += Math.min(galState.pills, 5) + galState.heroNavs;
        if (galState.cards < 2) localFail.push(`Expected Gallery cards/hero, found ${galState.cards}`);
        // Open featured artwork projector/tour
        const launchBtn = await page.$('.hrh-gal-hero button, .hrh-gal-card button, .hrh-gal-shell [data-mp-id], .hrh-gal-cta');
        let opened = false;
        if (launchBtn) {
          await launchBtn.click();
          totalButtonsClicked++;
          opened = true;
          await wait(450);
          await page.keyboard.press('Escape');
          await wait(150);
          await page.evaluate(() => {
            document.querySelectorAll('.masterpiece-projector-overlay, .hrh-stage-overlay, dialog[open]').forEach((el) => {
              if (typeof el.close === 'function' && el.open) el.close();
              else el.remove();
            });
          });
        }
        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images: ${broken.slice(0, 4).join(', ')}`);
        const issues = [...localFail, ...tracker.issues()];
        record('2c. The Gallery (Masterpiece Studio)', issues.length === 0, issues.length ? issues.join(' ; ') : `${galState.cards} artworks, ${galState.pills} filter pills, projector open=${opened}`);
      }

      // 2d. Step Into (Gallery + 1666 London + Divided Berlin)
      tracker.reset();
      {
        const localFail = [];
        await page.evaluate(() => window.switchView && window.switchView('step-into'));
        await page.waitForSelector('.hh-si-deck-card, [data-si-launch]', { timeout: 10000 }).catch(() => {});
        await wait(250);
        const siGallery = await page.evaluate(() => {
          const cards = document.querySelectorAll('.hh-si-deck-card, [data-si-card]').length;
          const filters = Array.from(document.querySelectorAll('.hh-si-filter-btn'));
          filters.forEach((b) => b.click());
          if (filters[0]) filters[0].click();
          return { cards, filters: filters.length };
        });
        totalButtonsClicked += siGallery.filters;
        if (siGallery.cards < 3) localFail.push(`Expected >=3 Step Into places, found ${siGallery.cards}`);

        // Open 1666 London & click stop/mode controls
        await page.goto(`${origin}/step-into/london_1666/`, { waitUntil: 'networkidle2', timeout: 30000 });
        await page.waitForSelector('.hh-si-stop-btn, .hh-si-mode-btn, [data-hh-si-close]', { timeout: 10000 }).catch(() => {});
        const si1666Clicks = await page.evaluate(() => {
          let c = 0;
          document.querySelectorAll('.hh-si-stop-btn').forEach((b, i) => { if (i < 3) { b.click(); c++; } });
          document.querySelectorAll('.hh-si-mode-btn').forEach((b) => { b.click(); c++; });
          return c;
        });
        totalButtonsClicked += si1666Clicks;

        // Open Divided Berlin
        await page.goto(`${origin}/step-into/divided_berlin/`, { waitUntil: 'networkidle2', timeout: 30000 });
        await wait(500);
        const berlinOk = await page.evaluate(() => {
          let c = 0;
          document.querySelectorAll('.hh-si-stop-btn').forEach((b, i) => { if (i < 2) { b.click(); c++; } });
          return { hasBerlin: /berlin/i.test(document.body.innerText || ''), c };
        });
        totalButtonsClicked += berlinOk.c;
        if (!berlinOk.hasBerlin) localFail.push('Divided Berlin did not render');
        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images: ${broken.slice(0, 4).join(', ')}`);
        const issues = [...localFail, ...tracker.issues()];
        record('2d. Step Into (Gallery + 1666 London + Divided Berlin)', issues.length === 0, issues.length ? issues.join(' ; ') : `${siGallery.cards} places, London 1666 (${si1666Clicks} clicks) & Berlin (${berlinOk.c} clicks) OK`);
      }

      // 2e. Research Labs (ALL tabs + opening real modals)
      tracker.reset();
      {
        const localFail = [];
        await page.goto(`${origin}/research-labs/`, { waitUntil: 'networkidle2', timeout: 30000 });
        await page.waitForSelector('[data-rlab-switch-tab], .hh-rlab-lab-tab', { timeout: 10000 }).catch(() => {});
        await wait(250);
        const tabIds = ['audit', 'xarch', 'hcut', 'cbridge', 'escape'];
        let tabsSwitched = 0;
        let modalsOpened = 0;
        for (const tid of tabIds) {
          const btn = await page.$(`[data-rlab-switch-tab="${tid}"], .hh-rlab-lab-tab[data-rlab-tab="${tid}"]`);
          if (btn) {
            await btn.click();
            totalButtonsClicked++;
            tabsSwitched++;
            await wait(350);
            // Click stage filters inside lab
            const stClicks = await page.evaluate(() => {
              const btns = Array.from(document.querySelectorAll('.hh-rlab-stage-tab'));
              btns.slice(0, 3).forEach((b) => b.click());
              if (btns[0]) btns[0].click();
              return Math.min(btns.length, 3);
            });
            totalButtonsClicked += stClicks;
            // Launch first modal/case inside non-escape tabs
            if (tid !== 'escape') {
              const launchBtn = await page.$('[data-action="open-catch-ai-case"], [data-action="open-cross-archive"], [data-hcut-case], [data-cbridge-round], .hh-rlab-card button.hh-rlab-launch-btn');
              if (launchBtn && (await launchBtn.evaluate((n) => n.offsetParent !== null))) {
                await launchBtn.click();
                totalButtonsClicked++;
                await wait(400);
                modalsOpened++;
                await page.keyboard.press('Escape');
                await wait(120);
                await page.evaluate(() => {
                  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
                  document.querySelectorAll('.cai-backdrop, .xarch-backdrop, .hcut-backdrop, .cb-backdrop, .modal-overlay').forEach((m) => m.remove());
                });
              }
            }
          }
        }
        if (tabsSwitched < 4) localFail.push(`Only switched ${tabsSwitched}/5 Research Lab tabs`);
        const issues = [...localFail, ...tracker.issues()];
        record('2e. Research Labs (All 5 Tabs & Lab Modals)', issues.length === 0, issues.length ? issues.join(' ; ') : `${tabsSwitched}/5 lab tabs switched, ${modalsOpened} lab modals opened & closed`);
      }

      // 2f. /schools/ Showcase + /international/
      tracker.reset();
      {
        const localFail = [];
        await page.goto(`${origin}/schools/`, { waitUntil: 'networkidle2', timeout: 30000 });
        await page.waitForSelector('.schools-showcase-wrap', { timeout: 15000 });
        const sampleTabs = ['gallery', 'lesson', 'blurt'];
        for (const tabId of sampleTabs) {
          const sel = `#try-tab-${tabId}`;
          const panelId = `try-panel-${tabId}`;
          const r = await safeClick(page, sel, `Schools Audio Sample ${tabId}`);
          if (!r.clicked) localFail.push(r.reason);
          await wait(80);
          const isSelected = await page.evaluate((s) => document.querySelector(s)?.getAttribute('aria-selected') === 'true', sel);
          if (!isSelected) localFail.push(`Audio sample tab ${sel} did not activate`);
          const panelHit = await page.evaluate((pid) => {
            const panel = document.getElementById(pid);
            if (!panel) return ['missing panel ' + pid];
            const errs = [];
            const checks = [
              { name: 'audio play', el: panel.querySelector('audio'), dx: 22 },
              { name: 'transcript summary', el: panel.querySelector('.schools-try-transcript summary') },
              { name: 'CTA link', el: panel.querySelector('.schools-try-launch') },
            ];
            for (const c of checks) {
              if (!c.el) { errs.push(`${pid}: missing ${c.name}`); continue; }
              c.el.scrollIntoView({ block: 'center', behavior: 'instant' });
              const rect = c.el.getBoundingClientRect();
              const x = c.dx ? rect.left + c.dx : rect.left + rect.width / 2;
              const y = rect.top + rect.height / 2;
              const top = document.elementFromPoint(x, y);
              if (!top || (top !== c.el && !c.el.contains(top) && !top.contains(c.el))) {
                errs.push(`${pid} ${c.name} blocked by ${top ? `${top.tagName}#${top.id}.${top.className}` : 'null'}`);
              }
            }
            return errs;
          }, panelId);
          localFail.push(...panelHit);
          const sumBox = await page.$eval(`#${panelId} .schools-try-transcript summary`, (el) => {
            el.scrollIntoView({ block: 'center', behavior: 'instant' });
            const rect = el.getBoundingClientRect();
            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          });
          await page.mouse.click(sumBox.x, sumBox.y);
          await wait(60);
          const transcriptOpened = await page.evaluate((pid) => Boolean(document.querySelector(`#${pid} .schools-try-transcript`)?.open), panelId);
          if (!transcriptOpened) localFail.push(`${panelId} transcript did not open on mouse click`);
        }
        const stagePills = await page.evaluate(() => document.querySelectorAll('.schools-stage-pill').length);
        if (stagePills !== 7) localFail.push(`Expected 7 stage jumper pills, got ${stagePills}`);
        const workflowItems = await page.evaluate(() => document.querySelectorAll('.schools-workflow-item').length);
        if (workflowItems !== 3) localFail.push(`Expected 3 workflow strip items, got ${workflowItems}`);
        await safeClick(page, '[data-copy-share]', 'Schools Copy Share Link');
        const toolCount = await page.evaluate(() => document.querySelectorAll('.schools-tool-card').length);
        if (toolCount < 9) localFail.push(`Expected >= 9 free tool cards, got ${toolCount}`);
        const dirToggle = await safeClick(page, '#schools-directory summary', 'Schools Directory Toggle');
        if (!dirToggle.clicked) localFail.push(dirToggle.reason);
        await wait(80);
        const dirOpen = await page.evaluate(() => Boolean(document.getElementById('schools-directory')?.open));
        if (!dirOpen) localFail.push('Schools directory <details> did not expand');
        await safeClick(page, '[data-copy-email]', 'Schools Copy Email');
        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images on /schools/: ${broken.slice(0, 5).join(', ')}`);

        await page.goto(`${origin}/international/`, { waitUntil: 'networkidle2', timeout: 30000 });
        await page.waitForSelector('.schools-intl-section', { timeout: 15000 });
        const intlPills = await page.evaluate(() => document.querySelectorAll('.schools-intl-section .schools-course-pill').length);
        if (intlPills < 11) localFail.push(`Expected >= 11 IGCSE course pills on /international/, got ${intlPills}`);
        const brokenIntl = await getBrokenVisibleImages(page);
        if (brokenIntl.length) localFail.push(`Broken images on /international/: ${brokenIntl.slice(0, 5).join(', ')}`);

        const issues = [...localFail, ...tracker.issues()];
        record('2f. /schools/ & /international/ (Audio Tabs, Tools, Directory & IGCSE Strip)', issues.length === 0, issues.length ? issues.join(' ; ') : `3 audio tabs, ${toolCount} tool cards, dir toggle & ${intlPills} IGCSE pills OK`);
      }

      // 2g. /planner/ KS3 → GCSE Pathway Planner
      tracker.reset();
      {
        const localFail = [];
        await page.goto(`${origin}/planner/`, { waitUntil: 'networkidle2', timeout: 30000 });
        await page.waitForSelector('.planner-wrap', { timeout: 15000 });
        await safeClick(page, '[data-preset-id="edexcel_global"]', 'Planner Preset Edexcel Global');
        await wait(120);
        const cards = await page.evaluate(() => document.querySelectorAll('.planner-unit-card').length);
        if (cards !== 12) localFail.push(`Expected 12 planner cards, got ${cards}`);
        await safeClick(page, '[data-size-id="core"]', 'Planner Size Core');
        await wait(120);
        const coreCards = await page.evaluate(() => document.querySelectorAll('.planner-unit-card').length);
        if (coreCards !== 6) localFail.push(`Expected 6 core planner cards, got ${coreCards}`);
        await safeClick(page, '[data-mode-id="hinterland"]', 'Planner Mode Hinterland');
        await wait(120);
        await safeClick(page, '[data-size-id="full"]', 'Planner Size Full');
        await wait(120);
        await safeClick(page, '#planner-copy-link-btn', 'Planner Copy Link');
        const issues = [...localFail, ...tracker.issues()];
        record('2g. /planner/ KS3→GCSE Pathway Planner', issues.length === 0, issues.length ? issues.join(' ; ') : 'Presets, size, mode & share link OK');
      }

      await page.close();
    }

    // =========================================================================
    // 3. DEEP CLICK-THROUGH ACROSS ALL 6 KEY STAGES & EXAM BOARDS
    // =========================================================================
    const deepUnitSuites = [
      { label: 'Edexcel GCSE (Weimar)', unitId: 'weimar_nazi_germany', slug: 'weimar-nazi-germany', hasRecap: true, hasExam: true, hasMindmap: true },
      { label: 'Edexcel GCSE (Medicine)', unitId: 'edexcel_medicine', slug: 'edexcel-medicine', hasRecap: true, hasExam: true, hasMindmap: true },
      { label: 'Edexcel GCSE (British America)', unitId: 'british_america', slug: 'gcse-british-america-1713-1783', hasRecap: true, hasExam: true, hasMindmap: true },
      { label: 'AQA GCSE (Elizabethan + 2027-29 HE)', unitId: 'aqa_elizabethan_england', slug: 'aqa-gcse-elizabethan-england-c1568-1603', hasExam: true, hasMindmap: true, isAqaHe: true },
      { label: 'OCR Ancient (Alexander)', unitId: 'ocr_alexander', slug: 'ocr-alexander-the-great', hasExam: true, hasMindmap: true, isOcr: true },
      { label: 'Cambridge IGCSE (Germany)', unitId: 'cie_germany', slug: 'cambridge-igcse-germany-1918-1945', hasExam: true, hasMindmap: true },
      { label: 'Edexcel IGCSE 4HI1 (Germany)', unitId: 'igcse_edexcel_germany', slug: 'edexcel-igcse-germany-1918-1945', hasExam: true, hasMindmap: true },
      { label: 'KS3 (Interwar & WWII)', unitId: 'interwar_ww2', slug: 'interwar-dictatorships-second-world-war-1919-1945', hasReading: true, hasMindmap: true },
      { label: 'KS2 (Ancient Egypt)', unitId: 'ks2_ancient_egypt', slug: 'ks2-ancient-egypt', hasReading: true, hasMindmap: true, isKs2: true },
      { label: 'KS1 (Great Fire of London)', unitId: 'ks1_great_fire_of_london', slug: 'ks1-great-fire-of-london', isKs1: true },
    ];

    {
      const { page, tracker } = await createSession({ width: 1280, height: 800 });

      for (const spec of deepUnitSuites) {
        tracker.reset();
        const localFail = [];
        const clickedLog = [];

        await page.goto(`${origin}/${spec.slug}/`, { waitUntil: 'networkidle2', timeout: 30000 });
        await wait(450);

        // 3a. Unit Overview Sticky Resource Drawers
        for (const panel of ['booklets', 'infographics', 'practice']) {
          const btnSel = `#unit-bar-btn-${panel}`;
          const res = await safeClick(page, btnSel, `${spec.unitId} drawer ${panel}`);
          if (res.clicked) {
            clickedLog.push(panel);
            await wait(120);
            if (panel === 'booklets') {
              await page.evaluate(() => {
                const sel = document.querySelector('#unit-drawer-panel-booklets select.urb-edition-select');
                if (sel && sel.options.length > 1) {
                  sel.selectedIndex = 1;
                  sel.dispatchEvent(new Event('change', { bubbles: true }));
                }
              });
            }
            await safeClick(page, btnSel, `close ${panel}`);
          }
        }

        // 3b. 1-Min Recaps modal (Edexcel GCSE)
        if (spec.hasRecap) {
          const rm = await safeClick(page, '#nav-unit-rapid-maps', `${spec.unitId} 1-Min Recaps`);
          if (!rm.clicked) localFail.push(`1-Min Recaps sidebar button failed: ${rm.reason}`);
          else {
            await wait(350);
            const openOk = await page.evaluate(() => Boolean(document.querySelector('#hh-rapid-map-modal.open')));
            if (!openOk) localFail.push('1-Min Recaps modal did not render');
            else {
              const innerBtns = await page.evaluate(() => {
                const modal = document.getElementById('hh-rapid-map-modal');
                if (!modal) return 0;
                let c = 0;
                modal.querySelectorAll('#hrm-btn-speed, #hrm-btn-theme, #hrm-btn-blurt, #hrm-btn-next').forEach((b) => {
                  if (b.offsetParent !== null) { b.click(); c++; }
                });
                return c;
              });
              totalButtonsClicked += innerBtns;
              clickedLog.push(`recap(${innerBtns})`);
              await safeClick(page, '#hrm-btn-close', 'Close 1-Min Recaps');
              await wait(120);
              const stillOpen = await page.evaluate(() => Boolean(document.querySelector('#hh-rapid-map-modal.open')));
              if (stillOpen) localFail.push('1-Min Recaps #hrm-btn-close did not close modal');
              const globalsOk = await page.evaluate(() => typeof window.closeRapidMapModal === 'function');
              if (!globalsOk) localFail.push('window.closeRapidMapModal not exposed');
            }
          }
        }

        // 3c. Open Lesson 1 & click EVERY interactive element inside Lesson 1
        await page.evaluate(() => {
          if (typeof window.viewLessonDetail === 'function') window.viewLessonDetail(0);
          else document.querySelector('.homepage-lesson-card, [data-action="view-lesson-detail"], [data-action="render-lesson"]')?.click();
        });
        await wait(650);

        const lessonMetrics = await page.evaluate(async () => {
          let clicks = 0;
          const lpTabs = Array.from(document.querySelectorAll('.launchpad-tab-btn')).filter((b) => {
            const tab = (b.dataset.tab || '').toLowerCase();
            const oc = b.getAttribute('onclick') || '';
            const txt = (b.textContent || '').toLowerCase();
            return tab !== 'infographic' && !tab.includes('rapid') && !tab.includes('atlas') && !oc.includes('openRapidMapModal') && !oc.includes('openLessonEraAtlas') && !txt.includes('1-min');
          });
          for (const t of lpTabs) {
            if (t.offsetParent !== null) {
              t.click(); clicks++;
              const revAll = document.querySelector('.launchpad-panel[data-panel="donow"] [data-action="toggle-all-answers"]');
              if (revAll && revAll.offsetParent !== null) { revAll.click(); clicks++; revAll.click(); clicks++; }
            }
          }
          document.getElementById('hrm-btn-close')?.click();
          document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (_) {} });
          const closeLp = document.querySelector('.launchpad-close-btn');
          if (closeLp && closeLp.offsetParent !== null) { closeLp.click(); clicks++; }

          // Paired sources Compare Side-by-Side button!
          const pairBtn = document.querySelector('.hh-pair-compare-btn');
          if (pairBtn && pairBtn.offsetParent !== null) { pairBtn.click(); clicks++; pairBtn.click(); clicks++; }

          // Visual Organiser drawers
          for (const sum of Array.from(document.querySelectorAll('details.hh-vo-drawer > summary, details.visual-organiser-drawer > summary')).slice(0, 2)) {
            sum.click(); clicks++;
            const drawer = sum.closest('details');
            if (drawer) {
              drawer.querySelector('[data-vo-mode="step"], .vo-step-btn')?.click(); clicks++;
              drawer.querySelector('[data-vo-mode="all"], .vo-all-btn')?.click(); clicks++;
            }
          }

          // Primary Source drawers
          const srcDrawers = Array.from(document.querySelectorAll('details.cme-source-drawer, details.archival-drawer, details.ks2-detective-drawer'));
          for (const d of srcDrawers.slice(0, 5)) {
            const sum = d.querySelector('summary');
            if (sum) { sum.click(); clicks++; }
            const rev = d.querySelector('[data-action="toggle-element"], .btn-pedagogy-model, [data-action="toggle-think-discuss"]');
            if (rev && rev.offsetParent !== null) { rev.click(); clicks++; }
          }

          // Workbook stage strips + word-bank chips
          for (const s of Array.from(document.querySelectorAll('details.wb-question-strip > summary')).slice(0, 3)) {
            s.click(); clicks++;
          }
          const wbChip = document.querySelector('[data-action="toggle-wb-chip"]');
          if (wbChip && wbChip.offsetParent !== null) { wbChip.click(); clicks++; }

          // OCR Plate Tabs
          for (const ot of Array.from(document.querySelectorAll('.ocr-plate-tabs button, .ocr-plate-tab')).slice(0, 3)) {
            ot.click(); clicks++;
          }

          // Exam practice model tiers & Reveal Models
          for (const tb of Array.from(document.querySelectorAll('[data-action="switch-model-tier"]')).slice(0, 3)) {
            if (tb.offsetParent !== null) { tb.click(); clicks++; }
          }
          const revModels = document.querySelector('[data-action="reveal-all-models"]');
          if (revModels && revModels.offsetParent !== null) { revModels.click(); clicks++; revModels.click(); clicks++; }

          // KS2 Calm Read toggle
          const calmBtn = document.querySelector('#btn-ks2-calm-read, .btn-calm-read, [data-action="toggle-calm-read"]');
          if (calmBtn && calmBtn.offsetParent !== null) { calmBtn.click(); clicks++; calmBtn.click(); clicks++; }

          // KS3 Scaffolding pins / hints
          for (const p of Array.from(document.querySelectorAll('.ks3-scaf-pin, .ks3-lab-tab, .ks3-scaf-hint-btn')).slice(0, 3)) {
            if (p.offsetParent !== null) { p.click(); clicks++; }
          }

          // Focus / Full-Width toggle
          const fwBtn = document.querySelector('.btn-fullwidth-toggle');
          if (fwBtn && fwBtn.offsetParent !== null) { fwBtn.click(); clicks++; fwBtn.click(); clicks++; }

          const blocks = document.querySelectorAll('[data-narrative-block-idx], .narrative-text, .ks1-story-card, .ks1-story-slide, .ocr-narrative-block').length;
          return { clicks, blocks };
        });
        totalButtonsClicked += lessonMetrics.clicks;
        clickedLog.push(`L1(${lessonMetrics.clicks} clicks)`);

        // 3d. AQA Historic Environment Studio
        if (spec.isAqaHe) {
          await page.goto(`${origin}/${spec.slug}/`, { waitUntil: 'networkidle2', timeout: 30000 });
          await wait(300);
          const hePill = await safeClick(page, '[data-action="open-aqa-he-site"][data-he-year="2027"]', 'AQA HE 2027 Pill');
          await wait(600);
          if (!hePill.clicked) localFail.push('AQA Historic Environment 2027 pill failed');
          else {
            const heClicks = await page.evaluate(() => {
              let c = 0;
              document.querySelectorAll('.aqa-he-chapter-pill, [data-he-tab], [data-he-action="toggle-master-transcript"], [data-he-action="cycle-master-rate"]').forEach((b) => {
                if (b.offsetParent !== null && c < 8) { b.click(); c++; }
              });
              return c;
            });
            totalButtonsClicked += heClicks;
            clickedLog.push(`AQA-HE(${heClicks})`);
          }
        }

        // 3e. Quiz & Flashcards
        const qz = await safeClick(page, '#nav-interactive', `${spec.unitId} Quiz`);
        if (qz.clicked) {
          await wait(400);
          clickedLog.push('quiz');
        }

        // 3f. Exam Practice Hub
        if (spec.hasExam) {
          const ex = await safeClick(page, '#nav-mock-exams', `${spec.unitId} Exam Practice`);
          if (!ex.clicked) localFail.push(`Exam Practice nav missing/hidden on ${spec.unitId}`);
          else {
            await wait(500);
            const tabClicks = await page.evaluate(() => {
              const tabs = Array.from(document.querySelectorAll('.ehub-tab-btn, .exam-hub-tab, [data-ehub-tab], .mock-tab-btn'));
              let c = 0;
              for (const t of tabs) { if (t.offsetParent !== null) { t.click(); c++; } }
              return c;
            });
            totalButtonsClicked += tabClicks;
            clickedLog.push(`exam(${tabClicks} tabs)`);
          }
        }

        // 3g. Living Timeline
        await page.evaluate(() => {
          const det = document.getElementById('sidebar-unit-explore-details');
          if (det) det.open = true;
        });
        const tl = await safeClick(page, '#nav-timeline', `${spec.unitId} Timeline`);
        if (tl.clicked) {
          await page.waitForSelector('.ult-era-filter-pill, #ult-mode-spine-btn, .ks1-tl-card', { timeout: 5000 }).catch(() => {});
          const tlClicks = await page.evaluate(() => {
            let c = 0;
            document.querySelectorAll('.ult-era-filter-pill').forEach((b, i) => { if (i < 3 && b.offsetParent !== null) { b.click(); c++; } });
            const expBtn = document.getElementById('ult-mode-explorer-btn');
            if (expBtn && expBtn.offsetParent !== null) { expBtn.click(); c++; }
            const spBtn = document.getElementById('ult-mode-spine-btn');
            if (spBtn && spBtn.offsetParent !== null) { spBtn.click(); c++; }
            return c;
          });
          totalButtonsClicked += tlClicks;
          clickedLog.push(`timeline(${tlClicks})`);
        }

        // 3h. 5-Ring Mind Map (wait properly for async JSON + render!)
        if (spec.hasMindmap) {
          await page.evaluate(() => {
            const det = document.getElementById('sidebar-unit-explore-details');
            if (det) det.open = true;
          });
          const mm = await safeClick(page, '#nav-mindmap', `${spec.unitId} Mind Map`);
          if (mm.clicked) {
            await page.waitForSelector('#unit-standalone-mindmap-mount .tmm-links-svg, #unit-standalone-mindmap-mount .tmm-outline-card', { timeout: 6000 }).catch(() => {});
            const mmState = await page.evaluate(() => {
              const hasSvg = Boolean(document.querySelector('#unit-standalone-mindmap-mount .tmm-links-svg'));
              const hasNodes = document.querySelectorAll('#unit-standalone-mindmap-mount .tmm-node').length;
              const mountText = (document.getElementById('unit-standalone-mindmap-mount')?.innerText || '').trim().slice(0, 120);
              let c = 0;
              const outlineBtn = document.querySelector('[data-tmm-action="set-display"][data-display="outline"]');
              if (outlineBtn && outlineBtn.offsetParent !== null) { outlineBtn.click(); c++; }
              const mapBtn = document.querySelector('[data-tmm-action="set-display"][data-display="map"]');
              if (mapBtn && mapBtn.offsetParent !== null) { mapBtn.click(); c++; }
              const drawerBtn = document.querySelector('[data-tmm-action="toggle-drawer"]');
              if (drawerBtn && drawerBtn.offsetParent !== null) { drawerBtn.click(); c++; }
              return { hasSvg, hasNodes, mountText, clicks: c };
            });
            totalButtonsClicked += mmState.clicks;
            if (!mmState.hasSvg || mmState.hasNodes < 2) {
              localFail.push(`Mind Map failed to render on ${spec.unitId} (svg=${mmState.hasSvg}, nodes=${mmState.hasNodes}, mount="${mmState.mountText}")`);
            }
            clickedLog.push(`mindmap(${mmState.hasNodes}n/${mmState.clicks}c)`);
          }
        }

        // 3i. Key People
        await page.evaluate(() => {
          const det = document.getElementById('sidebar-unit-explore-details');
          if (det) det.open = true;
        });
        const ind = await safeClick(page, '#nav-individuals', `${spec.unitId} Key People`);
        if (ind.clicked) {
          await wait(350);
          clickedLog.push('people');
        }

        // 3j. Literary Companion (KS2/KS3)
        if (spec.hasReading) {
          await page.evaluate(() => {
            const det = document.getElementById('sidebar-unit-explore-details');
            if (det) det.open = true;
          });
          const rd = await safeClick(page, '#nav-reading', `${spec.unitId} Reading`);
          if (rd.clicked) {
            await wait(350);
            clickedLog.push('reading');
          }
        }

        // 3k. KS1/KS2 Safeguarding Check inside Search Modal
        if (spec.isKs2 || spec.isKs1) {
          const sRes = await safeClick(page, '#header-search-bar', `${spec.unitId} Search Safeguard`);
          if (sRes.clicked) {
            await wait(200);
            const inp = await page.$('#keyword-search-input');
            if (inp) {
              await inp.type('Auschwitz');
              await wait(300);
              const leak = await page.evaluate(() => /\b(auschwitz|shoah|treblinka|holocaust)\b/i.test(document.getElementById('keyword-search-results')?.innerText || ''));
              if (leak) localFail.push(`SAFEGUARDING LEAK: Search returned atrocity result inside ${spec.unitId}!`);
              await page.keyboard.press('Escape');
              await wait(100);
            }
          }
        }

        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images: ${broken.slice(0, 4).join(', ')}`);
        const issues = [...localFail, ...tracker.issues()];
        record(`3. Unit Suite: ${spec.label}`, issues.length === 0, issues.length ? issues.join(' ; ') : `OK [${clickedLog.join(', ')}]`);
      }

      await page.close();
    }

    // =========================================================================
    // 4. STANDALONE STATIC PAGES & MASTER RIGHTS REGISTER LINK INTEGRITY
    // =========================================================================
    {
      const { page, tracker } = await createSession({ width: 1280, height: 800 });
      const staticPages = ['/about.html', '/privacy.html', '/terms.html', '/copyright.html', '/home-ed/', '/master_rights_register.html'];

      for (const sp of staticPages) {
        tracker.reset();
        const localFail = [];
        const res = await page.goto(`${origin}${sp}`, { waitUntil: 'networkidle2', timeout: 30000 });
        if (!res || res.status() >= 400) localFail.push(`HTTP ${res?.status() || 'ERR'}`);
        await wait(250);

        if (sp === '/privacy.html') {
          await safeClick(page, '#btn-clear-local-data', 'Privacy Clear Local Data');
          const statusTxt = await page.$eval('#reset-status', (el) => el.textContent.trim()).catch(() => '');
          if (!statusTxt.includes('cleared')) localFail.push('Privacy Clear Local Data button did not update #reset-status');
        }

        if (sp === '/master_rights_register.html') {
          await page.waitForFunction(() => document.querySelectorAll('#rows-body tr').length > 50, { timeout: 15000 }).catch(() => {});
          const badArchiveLinks = await page.evaluate(() => {
            const links = Array.from(document.querySelectorAll('#rows-body a.ext'));
            return links
              .map((a) => a.getAttribute('href') || '')
              .filter((h) => !/^https?:\/\//i.test(h));
          });
          if (badArchiveLinks.length > 0) {
            localFail.push(`${badArchiveLinks.length} malformed Archive href(s), e.g. "${badArchiveLinks[0]}"`);
          }
          await safeClick(page, '#btn-next', 'Register Next Page');
          await safeClick(page, '#btn-prev', 'Register Prev Page');
          await safeClick(page, '#btn-reset', 'Register Reset');
        }

        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images: ${broken.slice(0, 4).join(', ')}`);
        const issues = [...localFail, ...tracker.issues()];
        record(`4. Static Page: ${sp}`, issues.length === 0, issues.length ? issues.join(' ; ') : 'HTTP 200, 0 errors, interactive controls OK');
      }
      await page.close();
    }

    // =========================================================================
    // 5. MOBILE 390x844 CLICK-THROUGH & ZERO-OVERFLOW CHECK
    // =========================================================================
    {
      const { page, tracker } = await createSession({ width: 390, height: 844, isMobile: true, hasTouch: true });
      const mobileRoutes = [
        { name: 'Mobile Home', url: '/' },
        { name: 'Mobile GCSE Lesson', url: '/weimar-nazi-germany/kt-1-1-the-origins-of-the-republic-1918-19/' },
        { name: 'Mobile KS3 Unit', url: '/interwar-dictatorships-second-world-war-1919-1945/' },
        { name: 'Mobile KS2 Unit', url: '/ks2-ancient-egypt/' },
        { name: 'Mobile KS1 Unit', url: '/ks1-great-fire-of-london/' },
        { name: 'Mobile /schools/', url: '/schools/' },
        { name: 'Mobile Museum', url: '/?view=museum' },
      ];

      for (const mr of mobileRoutes) {
        tracker.reset();
        const localFail = [];
        await page.goto(`${origin}${mr.url}`, { waitUntil: 'networkidle2', timeout: 30000 });
        await wait(400);

        const overflow = await page.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
        }));
        if (overflow.scrollW > overflow.innerW + 4) {
          localFail.push(`Horizontal overflow: ${overflow.scrollW}px > ${overflow.innerW}px`);
        }

        if (mr.name === 'Mobile Home') {
          await safeClick(page, '#sidebar-toggle-btn', 'Mobile Menu Open');
          await wait(150);
          const drawerOpen = await page.evaluate(() => document.getElementById('app-sidebar')?.classList.contains('mobile-open'));
          if (!drawerOpen) localFail.push('Mobile sidebar did not open');
          await safeClick(page, '#sidebar-close-btn', 'Mobile Menu Close');
          await safeClick(page, '#btn-mobile-dark-toggle', 'Mobile Dark Toggle ON');
          await safeClick(page, '#btn-mobile-dark-toggle', 'Mobile Dark Toggle OFF');
          await safeClick(page, '#mob-nav-quizzing', 'Mobile Bottom Nav Quizzing');
          await wait(300);
          await safeClick(page, '#mob-nav-home', 'Mobile Bottom Nav Home');
        }

        const broken = await getBrokenVisibleImages(page);
        if (broken.length) localFail.push(`Broken images: ${broken.slice(0, 4).join(', ')}`);
        const issues = [...localFail, ...tracker.issues()];
        record(`5. Mobile 390px: ${mr.name}`, issues.length === 0, issues.length ? issues.join(' ; ') : `0px overflow (${overflow.scrollW}/${overflow.innerW}px), 0 errors`);
      }
      await page.close();
    }

    // =========================================================================
    // 6. ALL 77 COURSE HUBS UNIFORMITY & ASSET SWEEP (Fast SPA navigation)
    // =========================================================================
    if (!SKIP_77) {
      const { page, tracker } = await createSession({ width: 1280, height: 800 });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => typeof window.switchView === 'function', { timeout: 15000 });
      const badUnits = [];
      let checked = 0;

      for (const route of SEO_UNIT_ROUTES) {
        tracker.reset();
        await page.evaluate((uid) => window.switchView('lessons', uid), route.unitId);
        await page.waitForFunction(
          () => document.querySelectorAll('.homepage-lesson-card, .ks1-lesson-card, [data-action="view-lesson-detail"], [data-action="render-lesson"]').length > 0,
          { timeout: 8000 },
        ).catch(() => {});
        await wait(80);

        const unitCheck = await page.evaluate(() => {
          const cards = document.querySelectorAll('.homepage-lesson-card, .ks1-lesson-card, [data-action="view-lesson-detail"], [data-action="render-lesson"]').length;
          const broken = Array.from(document.querySelectorAll('img'))
            .filter((img) => {
              const src = img.getAttribute('src') || '';
              if (!src || src.startsWith('data:') || src.startsWith('https://media.historystep.co.uk')) return false;
              const st = window.getComputedStyle(img);
              const rect = img.getBoundingClientRect();
              return st.display !== 'none' && rect.width > 0 && img.complete && img.naturalWidth === 0;
            })
            .map((img) => img.getAttribute('src'));
          const hasUndef = /\bundefined\b/.test(document.getElementById('main-content')?.innerText || '');
          return { cards, broken: [...new Set(broken)], hasUndef };
        });

        checked++;
        const issues = [...tracker.issues()];
        if (unitCheck.cards === 0) issues.push('0 lesson cards rendered');
        if (unitCheck.broken.length) issues.push(`broken imgs: ${unitCheck.broken.join(', ')}`);
        if (unitCheck.hasUndef) issues.push('literal "undefined" visible in main-content');

        if (issues.length > 0) {
          badUnits.push(`${route.unitId} (/${route.slug}/): ${issues.join(' | ')}`);
        }
      }
      record(
        `6. All ${checked} Course Hubs Sweep`,
        badUnits.length === 0,
        badUnits.length === 0
          ? `${checked}/${SEO_UNIT_ROUTES.length} courses loaded with lesson cards, 0 JS errors, 0 404s, 0 broken images, 0 "undefined"`
          : `${badUnits.length} course(s) had issues:\n  - ${badUnits.join('\n  - ')}`,
      );
      await page.close();
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.ok).length;
  console.log('\n====================================================================');
  console.log(`📊 COMPREHENSIVE CLICK & UNIFORMITY SUMMARY: ${passed}/${results.length} sections passed | ${totalButtonsClicked} real clicks executed`);
  console.log('====================================================================');
  if (failures.length > 0) {
    console.error(`\n❌ ${failures.length} failure(s) detected:`);
    failures.forEach((f, i) => console.error(`  ${i + 1}. ${f}`));
    process.exit(1);
  }
  process.exit(0);
}

runSuite().catch((err) => {
  console.error('❌ Comprehensive click audit crashed:', err);
  process.exit(1);
});
