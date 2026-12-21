#!/usr/bin/env node
/**
 * Fast Headless Chromium E2E Smoke Test (`scripts/e2e_smoke_test.mjs`)
 *
 * Serves `dist/` locally over HTTP and verifies core classroom journeys on both
 * Desktop (1280x800) and Mobile (390x844) using Puppeteer:
 *   1. Home Dashboard: renders course catalog, 0 uncaught JS errors, 0 broken local assets.
 *   2. GCSE Lesson View: renders narrative blocks, async infographics manifest hydrated,
 *      zero B2B `lesson-schools-bridge` banner, R2 PDF URL resolution active.
 *   3. KS2 Safeguarding View: loads cleanly with zero GCSE atrocity links visible.
 *   4. Mobile Portrait (390px): renders cleanly with zero horizontal overflow.
 *   5. /schools/ Direct Route + Desktop/Mobile Nav Separation + Legal Pages (/privacy.html & /terms.html)
 *
 * Usage:
 *   npm run test:e2e
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { SEO_UNIT_ROUTES } from '../src/data/seo_routes.js';

const EXPECTED_COURSE_COUNT = SEO_UNIT_ROUTES.length;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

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
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);

      // Stub local /api/* endpoints cleanly so offline E2E never logs 404 noise
      if (pathname.startsWith('/api/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, stub: true }));
        return;
      }

      const safeRel = pathname.replace(/^\/+/, '');
      let target = path.join(DIST_DIR, safeRel);
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
        target = path.join(target, 'index.html');
      } else if (!fs.existsSync(target) && !path.extname(target)) {
        const dirIndex = path.join(target, 'index.html');
        if (fs.existsSync(dirIndex)) target = dirIndex;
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
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

async function runSuite() {
  const { server, origin } = await startStaticServer();
  let browser;
  const failures = [];
  const results = [];

  const pass = (name, detail) => {
    results.push({ name, ok: true, detail });
    console.log(`✅ ${name} — ${detail}`);
  };
  const fail = (name, detail) => {
    failures.push(`${name}: ${detail}`);
    results.push({ name, ok: false, detail });
    console.error(`❌ ${name} — ${detail}`);
  };

  try {
    const executablePath = resolveBrowserExecutablePath();
    browser = await puppeteer.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const createMonitoredPage = async (viewport) => {
      const page = await browser.newPage();
      await page.setViewport(viewport);
      const pageErrors = [];
      const failedLocal = [];

      page.on('pageerror', (err) => {
        pageErrors.push(err?.message || String(err));
      });
      page.on('response', (res) => {
        const url = res.url();
        if (url.startsWith(origin) && res.status() >= 400 && !url.includes('/favicon')) {
          failedLocal.push(`${res.status()} ${url.replace(origin, '')}`);
        }
      });

      return { page, pageErrors, failedLocal };
    };

    // 1. Desktop Home Dashboard
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(
        () => {
          const cards = document.querySelectorAll('.unit-card, .course-card, [data-unit-id]');
          return cards.length >= 10;
        },
        { timeout: 15000 },
      );

      const info = await page.evaluate(() => ({
        cardCount: document.querySelectorAll('.unit-card, .course-card, [data-unit-id]').length,
        hasSchoolsBridge: Boolean(document.querySelector('.lesson-schools-bridge')),
        manifestLoaded: Boolean(window.__INFOGRAPHICS_MANIFEST__ && Object.keys(window.__INFOGRAPHICS_MANIFEST__).length > 10),
      }));

      if (pageErrors.length) fail('Desktop Home', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('Desktop Home', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (info.hasSchoolsBridge) fail('Desktop Home', 'Unexpected .lesson-schools-bridge banner rendered');
      else pass('Desktop Home', `${info.cardCount} course cards, manifest hydrated=${info.manifestLoaded}, 0 errors`);
      await page.close();
    }

    // 2. Desktop GCSE Lesson Deep-Link + R2 PDF Link Check
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(
        `${origin}/edexcel-medicine/kt1-1-supernatural-and-religious-explanations-of-disease-c1250-c1500/`,
        { waitUntil: 'networkidle2', timeout: 30000 },
      );
      await page.waitForFunction(
        () => document.querySelectorAll('[data-narrative-block-idx], .narrative-text').length >= 3,
        { timeout: 15000 },
      );

      const lessonCheck = await page.evaluate(() => {
        const blocks = document.querySelectorAll('[data-narrative-block-idx]').length
          || document.querySelectorAll('.narrative-text').length;
        const hasSchoolsBridge = Boolean(document.querySelector('.lesson-schools-bridge'));
        const manifestLoaded = Boolean(window.__INFOGRAPHICS_MANIFEST__ && window.__INFOGRAPHICS_MANIFEST__.edexcel_medicine);
        const pdfLinks = Array.from(document.querySelectorAll('a[href*=".pdf"]')).map((a) => a.getAttribute('href') || '');
        const r2PdfCount = pdfLinks.filter((h) => h.startsWith('https://media.historystep.co.uk/pdfs/')).length;
        return { blocks, hasSchoolsBridge, manifestLoaded, totalPdfLinks: pdfLinks.length, r2PdfCount };
      });

      if (pageErrors.length) fail('GCSE Lesson (Medicine L1)', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('GCSE Lesson (Medicine L1)', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (lessonCheck.blocks < 3) fail('GCSE Lesson (Medicine L1)', `Expected >= 3 narrative blocks, got ${lessonCheck.blocks}`);
      else if (lessonCheck.hasSchoolsBridge) fail('GCSE Lesson (Medicine L1)', 'B2B .lesson-schools-bridge banner leaked into lesson');
      else if (!lessonCheck.manifestLoaded) fail('GCSE Lesson (Medicine L1)', 'Infographics manifest did not hydrate asynchronously');
      else pass(
        'GCSE Lesson (Medicine L1)',
        `${lessonCheck.blocks} narrative blocks, manifest hydrated, 0 sales banners, R2 PDF links=${lessonCheck.r2PdfCount}/${lessonCheck.totalPdfLinks}`,
      );
      await page.close();
    }

    // 3. KS2 Safeguarding Check
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/ks2-world-war-2/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(
        () => (document.body.innerText || '').length > 200,
        { timeout: 15000 },
      );

      const ks2Check = await page.evaluate(() => {
        const mainText = (document.getElementById('main-content')?.innerText || '').toLowerCase();
        const hasAtrocityLeak = /\b(the shoah|auschwitz|treblinka|holocaust)\b/.test(mainText);
        const hasSchoolsBridge = Boolean(document.querySelector('.lesson-schools-bridge'));
        return { hasAtrocityLeak, hasSchoolsBridge };
      });

      if (pageErrors.length) fail('KS2 Safeguarding (WW2)', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('KS2 Safeguarding (WW2)', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (ks2Check.hasAtrocityLeak) fail('KS2 Safeguarding (WW2)', 'Detected GCSE/KS3 atrocity term leak in KS2 view');
      else if (ks2Check.hasSchoolsBridge) fail('KS2 Safeguarding (WW2)', 'B2B .lesson-schools-bridge banner leaked into KS2 view');
      else pass('KS2 Safeguarding (WW2)', '0 atrocity leaks, 0 sales banners, 0 errors');
      await page.close();
    }

    // 4. Mobile Portrait Layout (390x844)
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(
        () => document.querySelectorAll('.unit-card, .course-card, [data-unit-id]').length >= 10,
        { timeout: 15000 },
      );

      const mobileCheck = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        hasSchoolsBridge: Boolean(document.querySelector('.lesson-schools-bridge')),
      }));

      if (pageErrors.length) fail('Mobile Home (390px)', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('Mobile Home (390px)', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (mobileCheck.scrollWidth > mobileCheck.innerWidth + 4) {
        fail('Mobile Home (390px)', `Horizontal overflow: scrollWidth=${mobileCheck.scrollWidth} > innerWidth=${mobileCheck.innerWidth}`);
      } else pass('Mobile Home (390px)', `0px horizontal overflow (${mobileCheck.scrollWidth}/${mobileCheck.innerWidth}px), 0 errors`);
      await page.close();
    }

    // 5. /schools/ Role-Switcher Hub, /international/ Spoke, ?for= Deep-Link, Captions & Legal Pages
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      const desktopNavCheck = await page.evaluate(() => {
        const navSchools = document.getElementById('nav-schools');
        const headerSchools = document.getElementById('btn-header-schools');
        const footerSchools = document.getElementById('footer-schools-link-wrap');
        return {
          navVisible: Boolean(navSchools && window.getComputedStyle(navSchools).display !== 'none'),
          headerVisible: Boolean(headerSchools && window.getComputedStyle(headerSchools).display !== 'none'),
          footerVisible: Boolean(footerSchools && window.getComputedStyle(footerSchools).display !== 'none'),
        };
      });

      await page.goto(`${origin}/schools/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.schools-showcase-wrap', { timeout: 15000 });

      // Test hero anchor smooth scroll (#schools-tour) and role tab switcher (?for=primary)
      const primaryTabBtn = await page.$('#role-tab-primary');
      if (primaryTabBtn) await primaryTabBtn.click();
      await new Promise((r) => setTimeout(r, 150));

      const schoolsCheck = await page.evaluate(async (expectedCount) => {
        const text = document.querySelector('.schools-showcase-wrap')?.innerText || '';
        const banned = [
          /£0(?![.\d])/i,
          /£49\b/i,
          /£99\b/i,
          /£199\b/i,
          /History Hub Plus/i,
          /free forever/i,
          /Zero GDPR/i,
          /Request .*Invoice/i,
        ];
        const foundBanned = banned.filter((r) => r.test(text)).map((r) => r.toString());
        const tabCount = document.querySelectorAll('.schools-role-tab[role="tab"]').length;
        const primarySelected = document.getElementById('role-tab-primary')?.getAttribute('aria-selected') === 'true';
        const primaryPanelVisible = !document.getElementById('role-panel-primary')?.hasAttribute('hidden');
        const hasPlayOverlay = Boolean(document.getElementById('schools-tour-play-overlay'));
        const hasCopyEmailBtn = Boolean(document.querySelector('[data-copy-email]'));
        const hasPractitionerBar = Boolean(document.querySelector('.schools-practitioner-bar'));
        const ks1ToggleBtn = document.querySelector('#role-panel-primary [data-subpreview-btn="ks1"]');
        const ks2ToggleBtn = document.querySelector('#role-panel-primary [data-subpreview-btn="ks2"]');
        const ks1DefaultActive = ks1ToggleBtn?.getAttribute('aria-pressed') === 'true';
        const ks1GuideBtn = document.querySelector('#role-panel-primary [data-open-teacher-guide="ks1"]');
        let ks2SwitchedOk = false;
        let ks1ModalPdfOk = false;
        if (ks1GuideBtn) {
          ks1GuideBtn.click();
          const modalLink = document.querySelector('#schools-tg-content a[href*="ks1_great_fire_of_london_teacher_quick_card.pdf"]');
          ks1ModalPdfOk = Boolean(modalLink);
          const dlg = document.getElementById('schools-teacher-guide-dialog');
          if (dlg && typeof dlg.close === 'function') dlg.close();
        }
        if (ks2ToggleBtn) {
          ks2ToggleBtn.click();
          ks2SwitchedOk =
            ks2ToggleBtn.getAttribute('aria-pressed') === 'true' &&
            Boolean(document.querySelector('#role-panel-primary [data-open-teacher-guide="ks2"]'));
        }
        const urlHasForPrimary = window.location.search.includes('for=primary');
        const tracks = Array.from(document.querySelectorAll('track[kind="captions"]')).map((t) => t.getAttribute('src') || '');
        const trackStatuses = await Promise.all(
          tracks.map(async (src) => {
            try {
              const r = await fetch(src);
              return { src, status: r.status };
            } catch {
              return { src, status: 0 };
            }
          }),
        );
        return {
          hasCoursesCount: text.includes(`${expectedCount} courses`) || text.includes(`${expectedCount} Courses`),
          tabCount,
          primarySelected,
          primaryPanelVisible,
          urlHasForPrimary,
          hasPlayOverlay,
          hasCopyEmailBtn,
          hasPractitionerBar,
          ks1DefaultActive,
          ks2SwitchedOk,
          ks1ModalPdfOk,
          hasStale58Note: /58-course milestone/i.test(text),
          coursePillCount: document.querySelectorAll('.schools-course-pill').length,
          trackStatuses,
          foundBanned,
        };
      }, EXPECTED_COURSE_COUNT);

      // Verify ?for=primary deep-link directly
      await page.goto(`${origin}/schools/?for=primary`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.schools-showcase-wrap', { timeout: 15000 });
      const deepLinkOk = await page.evaluate(
        () =>
          document.getElementById('role-tab-primary')?.getAttribute('aria-selected') === 'true' &&
          !document.getElementById('role-panel-primary')?.hasAttribute('hidden'),
      );

      // Verify /international/ direct route boots on International lens
      await page.goto(`${origin}/international/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.schools-showcase-wrap', { timeout: 15000 });
      const intlBootOk = await page.evaluate(
        () =>
          document.getElementById('role-tab-international')?.getAttribute('aria-selected') === 'true' &&
          !document.getElementById('role-panel-international')?.hasAttribute('hidden'),
      );

      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      const mobileNavHidden = await page.evaluate(() => {
        const isHidden = (el) => !el || window.getComputedStyle(el).display === 'none';
        return (
          isHidden(document.getElementById('nav-schools')) &&
          isHidden(document.getElementById('btn-header-schools')) &&
          isHidden(document.getElementById('footer-schools-link-wrap'))
        );
      });

      await page.goto(`${origin}/schools/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.schools-showcase-wrap', { timeout: 15000 });
      const mobileSchoolsCheck = await page.evaluate(() => {
        const tabs = Array.from(document.querySelectorAll('#schools-role-tablist .schools-role-tab'));
        const allTabsInViewport =
          tabs.length === 5 &&
          tabs.every((t) => {
            const r = t.getBoundingClientRect();
            return r.width > 0 && r.left >= -1 && r.right <= window.innerWidth + 1;
          });
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          allTabsInViewport,
        };
      });

      await page.goto(`${origin}/privacy.html`, { waitUntil: 'networkidle2', timeout: 30000 });
      const privacyOk = await page.evaluate(() => (document.body.innerText || '').includes('UK GDPR'));
      await page.goto(`${origin}/terms.html`, { waitUntil: 'networkidle2', timeout: 30000 });
      const termsOk = await page.evaluate(() => (document.body.innerText || '').includes('Terms of Use'));

      const badTracks = schoolsCheck.trackStatuses.filter((t) => t.status !== 200);
      if (pageErrors.length) fail('/schools/ & Legal Pages', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('/schools/ & Legal Pages', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (!desktopNavCheck.navVisible || !desktopNavCheck.footerVisible) {
        fail('/schools/ & Legal Pages', `Expected /schools/ links visible on desktop (nav=${desktopNavCheck.navVisible}, footer=${desktopNavCheck.footerVisible})`);
      } else if (!mobileNavHidden) {
        fail('/schools/ & Legal Pages', 'Expected /schools/ nav/footer entry points hidden on < 933px mobile pupil mode');
      } else if (
        !schoolsCheck.hasCoursesCount ||
        schoolsCheck.tabCount !== 5 ||
        !schoolsCheck.primarySelected ||
        !schoolsCheck.primaryPanelVisible ||
        !schoolsCheck.urlHasForPrimary ||
        !schoolsCheck.hasPlayOverlay ||
        !schoolsCheck.hasCopyEmailBtn ||
        !schoolsCheck.hasPractitionerBar ||
        !schoolsCheck.ks1DefaultActive ||
        !schoolsCheck.ks2SwitchedOk ||
        !schoolsCheck.ks1ModalPdfOk ||
        schoolsCheck.hasStale58Note ||
        schoolsCheck.coursePillCount !== EXPECTED_COURSE_COUNT
      ) {
        fail('/schools/ & Legal Pages', `Schools showcase check mismatch: ${JSON.stringify(schoolsCheck)}`);
      } else if (schoolsCheck.trackStatuses.length < 4 || badTracks.length > 0) {
        fail('/schools/ & Legal Pages', `WebVTT captions check failed: ${JSON.stringify(schoolsCheck.trackStatuses)}`);
      } else if (!deepLinkOk) {
        fail('/schools/ & Legal Pages', 'Expected /schools/?for=primary to activate Primary tab');
      } else if (!intlBootOk) {
        fail('/schools/ & Legal Pages', 'Expected /international/ to activate International tab');
      } else if (schoolsCheck.foundBanned.length > 0) {
        fail('/schools/ & Legal Pages', `Prohibited pricing/free-forever text found: ${schoolsCheck.foundBanned.join(', ')}`);
      } else if (mobileSchoolsCheck.scrollWidth > mobileSchoolsCheck.innerWidth + 4 || !mobileSchoolsCheck.allTabsInViewport) {
        fail('/schools/ & Legal Pages', `Mobile /schools/ check failed: ${JSON.stringify(mobileSchoolsCheck)}`);
      } else if (!privacyOk || !termsOk) {
        fail('/schools/ & Legal Pages', 'Expected UK GDPR & Terms of Use content');
      } else {
        pass(
          '/schools/ & Legal Pages',
          `Desktop/mobile nav separation OK, ${schoolsCheck.coursePillCount} courses, 5 role tabs (2-col mobile OK), ?for=primary & /international/ OK, ${schoolsCheck.trackStatuses.length} VTT tracks 200, 0 pricing leaks, 0px mobile overflow, Privacy & Terms OK`,
        );
      }
      await page.close();
    }

    // 6. KS1 Unit & Step Into: 1666 London (Safeguarding + Zero Errors)
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/ks1-great-fire-of-london/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => (document.body.innerText || '').length > 150, { timeout: 15000 });
      const ks1Check = await page.evaluate(() => {
        const text = (document.getElementById('main-content')?.innerText || document.body.innerText || '').toLowerCase();
        return { hasAtrocityLeak: /\b(shoah|auschwitz|treblinka|holocaust)\b/.test(text) };
      });
      await page.goto(`${origin}/step-into/london_1666/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => (document.body.innerText || '').length > 100, { timeout: 15000 });
      const si1666Check = await page.evaluate(() => {
        const text = (document.body.innerText || '').toLowerCase();
        return {
          hasAtrocityLeak: /\b(shoah|auschwitz|treblinka|holocaust)\b/.test(text),
          hasContent: text.includes('1666') || text.includes('london'),
        };
      });

      if (pageErrors.length) fail('KS1 & Step Into: 1666 London', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('KS1 & Step Into: 1666 London', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (ks1Check.hasAtrocityLeak || si1666Check.hasAtrocityLeak) fail('KS1 & Step Into: 1666 London', 'Detected KS3/GCSE atrocity leak in KS1 surface');
      else if (!si1666Check.hasContent) fail('KS1 & Step Into: 1666 London', 'Step Into 1666 London did not render expected content');
      else pass('KS1 & Step Into: 1666 London', '0 atrocity leaks, 0 errors, content rendered');
      await page.close();
    }

    // 7. KS3 Unit (Desktop + 390px Mobile Overflow)
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/interwar-dictatorships-second-world-war-1919-1945/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => (document.body.innerText || '').length > 200, { timeout: 15000 });
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await new Promise((r) => setTimeout(r, 200));
      const ks3Mobile = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        hasContent: (document.getElementById('main-content')?.innerText || '').length > 100,
      }));

      if (pageErrors.length) fail('KS3 Unit (Desktop + Mobile 390px)', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('KS3 Unit (Desktop + Mobile 390px)', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (!ks3Mobile.hasContent) fail('KS3 Unit (Desktop + Mobile 390px)', 'Main content did not render');
      else if (ks3Mobile.scrollWidth > ks3Mobile.innerWidth + 4) {
        fail('KS3 Unit (Desktop + Mobile 390px)', `Horizontal overflow: scrollWidth=${ks3Mobile.scrollWidth} > innerWidth=${ks3Mobile.innerWidth}`);
      } else pass('KS3 Unit (Desktop + Mobile 390px)', `0px overflow (${ks3Mobile.scrollWidth}/${ks3Mobile.innerWidth}px), 0 errors`);
      await page.close();
    }

    // 8. Step Into Divided Berlin v4.1 & The Library
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/step-into/divided_berlin/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => (document.body.innerText || '').length > 100, { timeout: 15000 });
      const berlinOk = await page.evaluate(() => /berlin/i.test(document.body.innerText || ''));

      await page.goto(`${origin}/library/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => (document.body.innerText || '').length > 150, { timeout: 15000 });
      const libraryOk = await page.evaluate(() => /library/i.test(document.body.innerText || ''));

      if (pageErrors.length) fail('Step Into Berlin & /library/', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('Step Into Berlin & /library/', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (!berlinOk || !libraryOk) fail('Step Into Berlin & /library/', `Render check failed (berlin=${berlinOk}, library=${libraryOk})`);
      else pass('Step Into Berlin & /library/', 'Both routes rendered cleanly, 0 errors');
      await page.close();
    }

    // 9. Master Rights Register JSON Viewer
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/master_rights_register.html`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(
        () => document.querySelectorAll('#rows-body tr').length > 50,
        { timeout: 15000 },
      );
      const beforeCount = await page.evaluate(() => document.querySelectorAll('#rows-body tr').length);
      await page.type('#q-input', 'Imperial War');
      await new Promise((r) => setTimeout(r, 250));
      const searchCheck = await page.evaluate(() => ({
        filteredText: document.getElementById('stat-filtered')?.textContent || '',
        rowCount: document.querySelectorAll('#rows-body tr').length,
      }));

      if (pageErrors.length) fail('Master Rights Register Viewer', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('Master Rights Register Viewer', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (beforeCount <= 50 || searchCheck.rowCount === 0) {
        fail('Master Rights Register Viewer', `Pagination/search check failed (before=${beforeCount}, after=${searchCheck.rowCount})`);
      } else pass('Master Rights Register Viewer', `Loaded JSON (${beforeCount} rows p.1), search "Imperial War" -> ${searchCheck.filteredText} matches, 0 errors`);
      await page.close();
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  console.log(`\n📊 E2E Smoke Summary: ${results.filter((r) => r.ok).length}/${results.length} passed.`);
  if (failures.length > 0) {
    process.exit(1);
  }
}

runSuite().catch((err) => {
  console.error('❌ E2E Smoke Test crashed:', err);
  process.exit(1);
});
