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

    // 5. Public Free-Sharing Teacher Hub (/schools/, /international/, /planner/) + PDF Passkey Firewall + Legal Pages
    {
      const { page, pageErrors, failedLocal } = await createMonitoredPage({ width: 1280, height: 800 });
      await page.goto(`${origin}/`, { waitUntil: 'networkidle2', timeout: 30000 });
      const firewallCheck = await page.evaluate(() => ({
        hasTeachersHub: Boolean(document.getElementById('nav-teachers-hub')),
        hasFooterTeachers: Boolean(document.getElementById('footer-teachers-links')),
        hasYoutubeLink: Boolean(document.querySelector('a[href*="youtube.com/@historystep"]')),
      }));

      await page.goto(`${origin}/schools/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.schools-showcase-wrap', { timeout: 15000 });
      const schoolsCheck = await page.evaluate(() => {
        const text = (document.body.innerText || '');
        return {
          hasShowcase: Boolean(document.querySelector('.schools-showcase-wrap')),
          hasPlannerLink: Boolean(document.querySelector('a[href="/planner/"]')),
          hasPilotPitch: /\bopen pilot\b|\bdepartment pilot\b|\bemail about a .* pilot\b|\bzero-risk department pilot\b/i.test(text),
        };
      });

      await page.goto(`${origin}/international/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.schools-showcase-wrap', { timeout: 15000 });
      const intlCheck = await page.evaluate(() => ({
        hasShowcase: Boolean(document.querySelector('.schools-showcase-wrap')),
        intlSelected:
          Boolean(document.querySelector('.schools-showcase-wrap[data-page-mode="international"]')) &&
          document.querySelectorAll('.schools-intl-section .schools-course-pill').length >= 11,
      }));

      await page.goto(`${origin}/planner/?board=edexcel&papers=edexcel_medicine,eee,cme_new,usa`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.planner-wrap', { timeout: 15000 });
      const plannerCheck = await page.evaluate(() => {
        const cards = document.querySelectorAll('.planner-unit-card').length;
        const ncDone = document.querySelectorAll('.planner-nc-item:not(.is-missing)').length;
        const hasTwinSwap = Boolean(document.querySelector('[data-quick-swap-from="us_civil_rights"][data-quick-swap-to="post_war_britain"]'));
        return { cards, ncDone, hasTwinSwap };
      });
      if (plannerCheck.hasTwinSwap) {
        await page.click('[data-quick-swap-from="us_civil_rights"][data-quick-swap-to="post_war_britain"]');
        await new Promise((r) => setTimeout(r, 200));
      }
      const plannerAfterSwap = await page.evaluate(() => ({
        hasSwapsParam: window.location.search.includes('swaps=us_civil_rights%3Apost_war_britain') || window.location.search.includes('swaps=us_civil_rights:post_war_britain'),
        hasPostWar: /Post-War Britain/i.test(document.querySelector('.planner-years-grid')?.innerText || ''),
      }));

      // Verify Swap dialog centers in viewport
      await page.click('[data-open-swap="medieval_england"]');
      await new Promise((r) => setTimeout(r, 150));
      const swapDialogRect = await page.evaluate(() => {
        const d = document.getElementById('planner-swap-dialog');
        const r = d?.getBoundingClientRect();
        const open = Boolean(d?.open);
        if (d?.open) d.close();
        return { open, left: Math.round(r?.left || 0), top: Math.round(r?.top || 0) };
      });

      // Verify sidebar highlight clearing on /schools/ -> /planner/ & Back button restores global nav
      await page.goto(`${origin}/schools/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('#nav-teachers-hub', { timeout: 15000 });
      await page.click('#nav-ks3-planner');
      await page.waitForSelector('.planner-wrap', { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 150));
      const navHighlightCheck = await page.evaluate(() => ({
        teachersActive: document.getElementById('nav-teachers-hub')?.classList.contains('active') || false,
        plannerActive: document.getElementById('nav-ks3-planner')?.classList.contains('active') || false,
      }));
      await page.click('.planner-unit-card a.planner-card-btn.is-primary');
      await new Promise((r) => setTimeout(r, 450));
      await page.goBack({ waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 350));
      const backSidebarCheck = await page.evaluate(() => ({
        globalVisible: window.getComputedStyle(document.getElementById('sidebar-global-nav')).display !== 'none',
        unitHidden: window.getComputedStyle(document.getElementById('sidebar-unit-workspace')).display === 'none',
      }));

      // Verify era-specific missing NC fallback text (Core + Minimal Overlap -> 1509–1745)
      await page.goto(`${origin}/planner/?board=edexcel&papers=edexcel_medicine,eee,cme_new,usa&size=core&mode=hinterland`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForSelector('.planner-nc-item', { timeout: 15000 });
      const ncFallbackCheck = await page.evaluate(() => {
        const missingItems = Array.from(document.querySelectorAll('.planner-nc-item.is-missing'));
        const nonLocal = missingItems.filter((el) => !/Local History/i.test(el.innerText || ''));
        return {
          nonLocalCount: nonLocal.length,
          wrongLocalCopy: nonLocal.some((el) => /add Local History Toolkit/i.test(el.innerText || '')),
        };
      });

      // Desktop Weimar (Staff OFF) -> PDFs & Booklets button hidden
      await page.goto(`${origin}/weimar-nazi-germany/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 500));
      const weimarPdfBtnHidden = await page.evaluate(() => !document.getElementById('unit-bar-btn-booklets'));

      // Desktop Weimar with 1-click Teacher Mode ON (NO passkey) -> PDFs & Booklets MUST remain hidden
      await page.evaluate(() => localStorage.setItem('hh_teacher_view_v1', 'true'));
      await page.goto(`${origin}/weimar-nazi-germany/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 500));
      const weimarTeacherModeStillLocked = await page.evaluate(() => !document.getElementById('unit-bar-btn-booklets'));
      await page.evaluate(() => localStorage.removeItem('hh_teacher_view_v1'));

      // Desktop Weimar Lesson 1 (public) -> individual lesson PDF visible, full Textbook & Full Unit Workbook PDFs hidden
      await page.waitForFunction(() => typeof window.viewLessonDetail === 'function', { timeout: 15000 });
      await page.evaluate(() => window.viewLessonDetail && window.viewLessonDetail(0));
      await page.waitForFunction(() => Boolean(document.querySelector('#hh-lesson-resources-popover')), { timeout: 15000 });
      const weimarLessonCheck = await page.evaluate(() => {
        const pop = document.getElementById('hh-lesson-resources-popover');
        const html = (pop?.innerHTML || '') + (document.querySelector('.classroom-desk-locator-strip')?.innerHTML || '');
        const hasLessonPdf = /lesson_01_workbook\.pdf/i.test(html);
        const hasFullTextbookPdf = /Textbook PDF/i.test(html);
        const hasFullUnitWb = /Full Unit Workbook/i.test(html);
        return { hasLessonPdf, hasFullTextbookPdf, hasFullUnitWb };
      });

      // Desktop KS3 Lesson (medieval_england L1, public) -> Thinking Lab lesson PDF visible, full unit booklet hidden
      await page.goto(`${origin}/medieval-england/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => typeof window.viewLessonDetail === 'function', { timeout: 15000 });
      await page.evaluate(() => window.viewLessonDetail && window.viewLessonDetail(0));
      await page.waitForFunction(() => Boolean(document.querySelector('.ks3-tlab-card')), { timeout: 15000 });
      const ks3LessonCheck = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('.ks3-tlab-card a.ks3-tlab-pdf-btn')).map((el) => el.innerText.trim());
        return {
          hasThisLessonPdf: btns.some((t) => /This Lesson/i.test(t)),
          hasFullBookletPdf: btns.some((t) => /Full\s+\d+p\s+Booklet/i.test(t)),
        };
      });

      // Desktop non-allowlisted KS2 Lesson (ks2_ancient_egypt L1, public) -> Loose Lesson PDF visible, Full Illustrated PDF hidden
      await page.goto(`${origin}/ks2-ancient-egypt/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForFunction(() => typeof window.viewLessonDetail === 'function', { timeout: 15000 });
      await page.evaluate(() => window.viewLessonDetail && window.viewLessonDetail(0));
      await page.waitForFunction(() => Boolean(document.querySelector('.ks2-wb-subbar')), { timeout: 15000 });
      const ks2EgyptLessonCheck = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('.ks2-wb-pdf-link')).map((el) => el.innerText.trim());
        return {
          hasLooseLessonPdf: links.some((t) => /Open Loose Lesson PDF/i.test(t)),
          hasFullIllustratedPdf: links.some((t) => /Full Illustrated PDF/i.test(t)),
        };
      });

      // Desktop KS2 WW2 (Staff OFF) -> PDFs & Booklets button stays visible for January KS2 teacher
      await page.goto(`${origin}/ks2-world-war-2/`, { waitUntil: 'networkidle2', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 500));
      const ks2Ww2PdfBtnVisible = await page.evaluate(() => {
        const el = document.getElementById('unit-bar-btn-booklets');
        return Boolean(el && window.getComputedStyle(el).display !== 'none');
      });

      await page.goto(`${origin}/privacy.html`, { waitUntil: 'networkidle2', timeout: 30000 });
      const privacyOk = await page.evaluate(() => (document.body.innerText || '').includes('UK GDPR'));
      await page.goto(`${origin}/terms.html`, { waitUntil: 'networkidle2', timeout: 30000 });
      const termsOk = await page.evaluate(() => (document.body.innerText || '').includes('Terms of Use'));

      if (pageErrors.length) fail('Firewall & Legal Pages', `Uncaught JS errors: ${pageErrors.join(' | ')}`);
      else if (failedLocal.length) fail('Firewall & Legal Pages', `Failed local assets: ${failedLocal.slice(0, 5).join(', ')}`);
      else if (!firewallCheck.hasTeachersHub || !firewallCheck.hasFooterTeachers || firewallCheck.hasYoutubeLink) {
        fail('Firewall & Legal Pages', `Unexpected home doorway/link state: ${JSON.stringify(firewallCheck)}`);
      } else if (!schoolsCheck.hasShowcase || !schoolsCheck.hasPlannerLink || schoolsCheck.hasPilotPitch) {
        fail('Firewall & Legal Pages', `Unexpected /schools/ free-sharing state: ${JSON.stringify(schoolsCheck)}`);
      } else if (!intlCheck.hasShowcase || !intlCheck.intlSelected) {
        fail('Firewall & Legal Pages', `Unexpected /international/ state: ${JSON.stringify(intlCheck)}`);
      } else if (plannerCheck.cards !== 12 || plannerCheck.ncDone !== 7 || !plannerCheck.hasTwinSwap || !plannerAfterSwap.hasSwapsParam || !plannerAfterSwap.hasPostWar) {
        fail('Firewall & Legal Pages', `Unexpected /planner/ state: ${JSON.stringify({ plannerCheck, plannerAfterSwap })}`);
      } else if (!swapDialogRect.open || swapDialogRect.left < 100 || swapDialogRect.top < 40) {
        fail('Firewall & Legal Pages', `Swap dialog not centered: ${JSON.stringify(swapDialogRect)}`);
      } else if (navHighlightCheck.teachersActive || !navHighlightCheck.plannerActive) {
        fail('Firewall & Legal Pages', `Stale sidebar highlight on /schools/ -> /planner/: ${JSON.stringify(navHighlightCheck)}`);
      } else if (!backSidebarCheck.globalVisible || !backSidebarCheck.unitHidden) {
        fail('Firewall & Legal Pages', `Back from KS3 unit to /planner/ left unit sidebar open: ${JSON.stringify(backSidebarCheck)}`);
      } else if (ncFallbackCheck.wrongLocalCopy) {
        fail('Firewall & Legal Pages', `Non-local missing NC slot showed Local History fallback text: ${JSON.stringify(ncFallbackCheck)}`);
      } else if (!weimarPdfBtnHidden) {
        fail('Firewall & Legal Pages', 'Expected Weimar #unit-bar-btn-booklets hidden for public visitors');
      } else if (!weimarTeacherModeStillLocked) {
        fail('Firewall & Legal Pages', 'Expected Weimar #unit-bar-btn-booklets STILL hidden with 1-click Teacher Mode ON (no passkey)');
      } else if (!weimarLessonCheck.hasLessonPdf || weimarLessonCheck.hasFullTextbookPdf || weimarLessonCheck.hasFullUnitWb) {
        fail('Firewall & Legal Pages', `Unexpected Weimar L1 PDF links: ${JSON.stringify(weimarLessonCheck)}`);
      } else if (!ks3LessonCheck.hasThisLessonPdf || ks3LessonCheck.hasFullBookletPdf) {
        fail('Firewall & Legal Pages', `Unexpected KS3 L1 Thinking Lab PDF links: ${JSON.stringify(ks3LessonCheck)}`);
      } else if (!ks2EgyptLessonCheck.hasLooseLessonPdf || ks2EgyptLessonCheck.hasFullIllustratedPdf) {
        fail('Firewall & Legal Pages', `Unexpected KS2 Egypt L1 PDF links: ${JSON.stringify(ks2EgyptLessonCheck)}`);
      } else if (!ks2Ww2PdfBtnVisible) {
        fail('Firewall & Legal Pages', 'Expected ks2_ww2 #unit-bar-btn-booklets visible for January KS2 teacher');
      } else if (!privacyOk || !termsOk) {
        fail('Firewall & Legal Pages', 'Expected UK GDPR & Terms of Use content');
      } else {
        pass(
          'Firewall & Legal Pages',
          'Free /schools/, /international/ & /planner/ (12u, 7/7 NC, depth-twin swap) live with 0 pilot copy; full PDFs passkey-locked; ks2_ww2 allowlist intact; Privacy & Terms OK',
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
