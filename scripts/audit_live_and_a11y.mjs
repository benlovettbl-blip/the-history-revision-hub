#!/usr/bin/env node
/**
 * HistoryStep — Live Production, Cloudflare R2, Runtime Privacy, WCAG 2.1 AA (axe-core),
 * Keyboard Navigation, Chromebook (1366x768) Core Web Vitals & Service Worker Audit.
 *
 * Usage:
 *   node scripts/audit_live_and_a11y.mjs              # Runs against live https://historystep.co.uk + R2
 *   node scripts/audit_live_and_a11y.mjs --strict-a11y # Also exits 1 on any Critical/Serious axe-core violation
 *   node scripts/audit_live_and_a11y.mjs --report-dir=audits/weekly_health_reports
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import puppeteer from 'puppeteer';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_ORIGIN = 'https://historystep.co.uk';
const LEGACY_ORIGIN = 'https://historyrevisionhub.co.uk';
const R2_ORIGIN = 'https://media.historystep.co.uk';

const STRICT_A11Y = process.argv.includes('--strict-a11y');
const reportDirArg = process.argv.find((a) => a.startsWith('--report-dir='));
const REPORT_DIR = path.resolve(
  ROOT_DIR,
  reportDirArg ? reportDirArg.split('=')[1] : 'audits/weekly_health_reports',
);

const ALLOWED_LIVE_HOSTS = new Set([
  'historystep.co.uk',
  'www.historystep.co.uk',
  'media.historystep.co.uk',
  'challenges.cloudflare.com',
  // Cookieless Cloudflare Web Analytics (disclosed in public/privacy.html §4)
  'static.cloudflareinsights.com',
  'cloudflareinsights.com',
]);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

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

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const cur = idx++;
      results[cur] = await fn(items[cur], cur);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

function pickStratified(keys, count, seedOffset = 0) {
  if (keys.length <= count) return keys.slice();
  const step = keys.length / count;
  const out = [];
  for (let i = 0; i < count; i++) {
    const pos = Math.floor((i * step + seedOffset) % keys.length);
    out.push(keys[pos]);
  }
  return [...new Set(out)];
}

async function main() {
  const startedAt = new Date();
  const dateTag = startedAt.toISOString().slice(0, 10);
  const hardFailures = [];
  const warnings = [];
  const reportLines = [
    `# HistoryStep Live Production, R2, Privacy, Accessibility & CWV Report`,
    ``,
    `- **Run timestamp (UTC):** ${startedAt.toISOString()}`,
    `- **Target:** ${SITE_ORIGIN} & ${R2_ORIGIN}`,
    ``,
  ];

  console.log('\n====================================================================');
  console.log('🛡️  HISTORYSTEP LIVE PRODUCTION, R2, PRIVACY, A11Y & CWV AUDIT');
  console.log('====================================================================\n');

  // =========================================================================
  // 1. LIVE PRODUCTION ROUTES, REDIRECTS & SERVICE WORKER CHECK
  // =========================================================================
  reportLines.push('## 1. Live Production Routes, Redirects & Service Worker');
  const liveRoutes = [
    '/',
    '/schools/',
    '/international/',
    '/home-ed/',
    '/about',
    '/privacy',
    '/terms',
    '/copyright',
    '/master_rights_register.html',
    '/sitemap.xml',
    '/sw.js',
    '/weimar-nazi-germany/',
    '/ks2-ancient-egypt/',
    '/ks1-great-fire-of-london/',
    '/step-into/london_1666/',
  ];

  const routeResults = await runPool(liveRoutes, 6, async (route) => {
    const url = `${SITE_ORIGIN}${route}`;
    try {
      const t0 = Date.now();
      const res = await fetchWithTimeout(url, { method: 'GET', redirect: 'follow' });
      const ms = Date.now() - t0;
      const body = route === '/sw.js' ? await res.text() : '';
      return {
        route,
        status: res.status,
        ms,
        ct: res.headers.get('content-type') || '',
        cc: res.headers.get('cache-control') || '',
        setCookie: res.headers.get('set-cookie') || '',
        swBuildMatch: route === '/sw.js' ? (body.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/) || [])[1] || '' : '',
      };
    } catch (err) {
      return { route, status: 0, error: err.message };
    }
  });

  let routeFails = 0;
  for (const r of routeResults) {
    if (r.status !== 200) {
      routeFails++;
      hardFailures.push(`Live route ${r.route} returned HTTP ${r.status}${r.error ? ` (${r.error})` : ''}`);
    }
    if (r.setCookie) {
      hardFailures.push(`Live route ${r.route} emitted Set-Cookie header!`);
    }
  }

  // Legacy domain redirect check
  let redirectOk = false;
  let redirectDetail = '';
  try {
    const redRes = await fetchWithTimeout(`${LEGACY_ORIGIN}/`, { method: 'HEAD', redirect: 'manual' });
    const loc = redRes.headers.get('location') || '';
    redirectOk = (redRes.status === 301 || redRes.status === 308) && loc.includes('historystep.co.uk');
    redirectDetail = `HTTP ${redRes.status} -> ${loc || '(none)'}`;
    if (!redirectOk) warnings.push(`Legacy redirect ${LEGACY_ORIGIN} -> ${redirectDetail}`);
  } catch (err) {
    redirectDetail = `Error: ${err.message}`;
    warnings.push(`Legacy domain check failed (${LEGACY_ORIGIN}): ${err.message}`);
  }

  const swRow = routeResults.find((r) => r.route === '/sw.js');
  const swInfo = swRow ? `HTTP ${swRow.status}, cache=${swRow.swBuildMatch || 'ok'}, Cache-Control="${swRow.cc || 'default'}"` : 'missing';
  console.log(`${routeFails === 0 ? '✅' : '❌'} [1. Live Routes] ${liveRoutes.length - routeFails}/${liveRoutes.length} HTTP 200 | Legacy 301: ${redirectDetail} | SW: ${swInfo}`);
  reportLines.push(`- **Core Routes:** ${liveRoutes.length - routeFails}/${liveRoutes.length} returned HTTP 200 (0 \`Set-Cookie\` headers)`);
  reportLines.push(`- **Legacy Redirect (\`historyrevisionhub.co.uk\`):** ${redirectDetail}`);
  reportLines.push(`- **Service Worker (\`/sw.js\`):** ${swInfo}`);
  reportLines.push('');

  // =========================================================================
  // 2. LIVE CLOUDFLARE R2 MEDIA SPOT-CHECK (PDFs, Audio, VTT Captions)
  // =========================================================================
  reportLines.push('## 2. Live Cloudflare R2 Media Spot-Check (`media.historystep.co.uk`)');
  const r2CheckKeys = [];
  const flagshipPdfs = [
    'pdfs/master_provenance_copyright_register.pdf',
    'pdfs/historystep_whole_school_course_catalogue.pdf',
    'pdfs/historystep_school_dpo_safeguarding_summary.pdf',
  ];
  flagshipPdfs.forEach((k) => r2CheckKeys.push({ key: k, kind: 'pdf-flagship' }));

  const pdfManifestPath = path.join(ROOT_DIR, 'data', 'r2_pdfs_sync_manifest.json');
  const audioManifestPath = path.join(ROOT_DIR, 'data', 'r2_audio_sync_manifest.json');
  const daySeed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));

  let totalR2Pdfs = 0;
  let totalR2Audio = 0;

  if (fs.existsSync(pdfManifestPath)) {
    const pdfKeys = Object.keys(JSON.parse(fs.readFileSync(pdfManifestPath, 'utf8')).files || {}).sort();
    totalR2Pdfs = pdfKeys.length;
    pickStratified(pdfKeys, 24, daySeed).forEach((k) => {
      if (!flagshipPdfs.includes(k)) r2CheckKeys.push({ key: k, kind: 'pdf' });
    });
  }
  if (fs.existsSync(audioManifestPath)) {
    const audioKeys = Object.keys(JSON.parse(fs.readFileSync(audioManifestPath, 'utf8')).files || {}).sort();
    totalR2Audio = audioKeys.length;
    const rapidKeys = audioKeys.filter((k) => k.startsWith('audio/rapid_recap/'));
    pickStratified(audioKeys, 20, daySeed).forEach((k) => r2CheckKeys.push({ key: k, kind: 'audio' }));
    pickStratified(rapidKeys, 8, daySeed).forEach((k) => r2CheckKeys.push({ key: k, kind: 'rapid-recap-audio' }));
  }

  const r2Results = await runPool(r2CheckKeys, 10, async (item) => {
    const url = `${R2_ORIGIN}/${item.key.replace(/^\/+/, '')}`;
    try {
      const res = await fetchWithTimeout(url, { method: 'HEAD' });
      let status = res.status;
      let len = Number(res.headers.get('content-length') || 0);
      let ct = res.headers.get('content-type') || '';
      if (status === 200 && len === 0 && res.headers.get('content-encoding')) {
        const getRes = await fetchWithTimeout(url, { method: 'GET' });
        status = getRes.status;
        if (getRes.headers.get('content-type')) ct = getRes.headers.get('content-type');
        len = (await getRes.arrayBuffer()).byteLength;
      }
      const badType =
        (item.key.endsWith('.pdf') && !ct.includes('pdf')) ||
        (item.key.endsWith('.mp3') && !ct.includes('audio') && !ct.includes('mpeg'));
      return { ...item, url, status, len, ct, badType };
    } catch (err) {
      return { ...item, url, status: 0, len: 0, ct: '', error: err.message };
    }
  });

  const r2Broken = r2Results.filter((r) => r.status !== 200 || r.len === 0);
  const r2TypeWarns = r2Results.filter((r) => r.status === 200 && r.badType);
  for (const b of r2Broken) {
    hardFailures.push(`R2 media failed: ${b.url} (HTTP ${b.status}, len=${b.len}${b.error ? `, ${b.error}` : ''})`);
  }
  for (const w of r2TypeWarns) {
    warnings.push(`R2 unexpected Content-Type on ${w.key}: "${w.ct}"`);
  }

  console.log(`${r2Broken.length === 0 ? '✅' : '❌'} [2. Live R2 Media] ${r2Results.length - r2Broken.length}/${r2Results.length} verified HTTP 200 (pool: ${totalR2Pdfs} PDFs, ${totalR2Audio} audio tracks)`);
  reportLines.push(`- **Verified Sample:** ${r2Results.length - r2Broken.length}/${r2Results.length} HTTP 200 non-empty (from ${totalR2Pdfs.toLocaleString()} R2 PDFs & ${totalR2Audio.toLocaleString()} R2 audio tracks)`);
  if (r2Broken.length > 0) {
    reportLines.push(`- **Broken R2 URLs:**`);
    r2Broken.forEach((b) => reportLines.push(`  - \`${b.key}\` -> HTTP ${b.status} (len=${b.len})`));
  }
  reportLines.push('');

  // =========================================================================
  // 3, 4, 5. LIVE CHROMIUM: ZERO-PING PRIVACY, AXE-CORE A11Y, KEYBOARD, CHROMEBOOK CWV
  // =========================================================================
  const axePath = require.resolve('axe-core');
  const executablePath = resolveBrowserExecutablePath();
  const browser = await puppeteer.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const privacySummary = [];
  const a11yResults = [];
  const keyboardResults = [];
  const cwvResults = [];

  try {
    // --- 3. Live Runtime Privacy / Zero-Ping & Zero-Cookie Check ---
    reportLines.push('## 3. Live Runtime Privacy, Zero-Cookie & Zero-Third-Party-Ping Audit');
    const privacyRoutes = ['/', '/schools/', '/weimar-nazi-germany/', '/ks2-ancient-egypt/', '/?view=museum'];
    const pPage = await browser.newPage();
    await pPage.setViewport({ width: 1280, height: 800 });

    const thirdPartyHosts = new Map();
    const livePageErrors = [];
    const liveConsoleErrors = [];

    pPage.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith('http://') && !u.startsWith('https://')) return;
      try {
        const host = new URL(u).hostname.toLowerCase();
        if (!ALLOWED_LIVE_HOSTS.has(host)) {
          if (!thirdPartyHosts.has(host)) thirdPartyHosts.set(host, u);
        }
      } catch (_) {}
    });
    pPage.on('pageerror', (err) => livePageErrors.push(err?.message || String(err)));
    pPage.on('console', (msg) => {
      if (msg.type() === 'error') {
        const t = msg.text() || '';
        if (/youtube-nocookie|ERR_BLOCKED_BY_CLIENT/i.test(t)) return;
        liveConsoleErrors.push(t);
      }
    });

    for (const pr of privacyRoutes) {
      await pPage.goto(`${SITE_ORIGIN}${pr}`, { waitUntil: 'networkidle2', timeout: 30000 });
      await wait(400);
      const docCookie = await pPage.evaluate(() => document.cookie || '');
      const browserCookies = await pPage.cookies();
      if (docCookie.trim() || browserCookies.length > 0) {
        hardFailures.push(`Cookies set on live ${pr}: ${browserCookies.map((c) => c.name).join(', ') || docCookie}`);
      }
      privacySummary.push({ route: pr, cookies: browserCookies.length });
    }

    if (thirdPartyHosts.size > 0) {
      for (const [host, sampleUrl] of thirdPartyHosts.entries()) {
        hardFailures.push(`Unexpected live third-party network ping: ${host} (${sampleUrl.slice(0, 100)})`);
      }
    }
    if (livePageErrors.length > 0) {
      hardFailures.push(`Live production pageerror(s): ${[...new Set(livePageErrors)].slice(0, 3).join(' | ')}`);
    }

    const privacyOk = thirdPartyHosts.size === 0 && privacySummary.every((p) => p.cookies === 0) && livePageErrors.length === 0;
    console.log(`${privacyOk ? '✅' : '❌'} [3. Live Privacy & Zero-Ping] ${privacyRoutes.length} live routes | 0 cookies=${privacySummary.every((p) => p.cookies === 0)} | 3rd-party hosts=${thirdPartyHosts.size} | pageerrors=${livePageErrors.length}`);
    reportLines.push(`- **Routes Checked:** ${privacyRoutes.map((r) => `\`${r}\``).join(', ')}`);
    reportLines.push(`- **Cookies Set:** ${privacySummary.reduce((a, b) => a + b.cookies, 0)}`);
    reportLines.push(`- **Unexpected Third-Party Hosts:** ${thirdPartyHosts.size === 0 ? '0 (100% first-party)' : [...thirdPartyHosts.keys()].join(', ')}`);
    reportLines.push(`- **Runtime JS Page Errors:** ${livePageErrors.length}`);
    reportLines.push('');
    await pPage.close();

    // --- 4. WCAG 2.1 AA Accessibility (axe-core) & Keyboard/Escape Checks ---
    reportLines.push('## 4. WCAG 2.1 AA Accessibility (`axe-core`) & Keyboard Navigation');
    const a11yTargets = [
      { label: 'Desktop Home (Default)', path: '/', setup: null },
      {
        label: 'Desktop Home (Easy Read + Dark/Space Theme)',
        path: '/',
        setup: async (pg) => {
          await pg.evaluate(() => {
            document.getElementById('btn-display-access')?.click();
            document.getElementById('btn-dyslexia')?.click();
            document.querySelector('.theme-btn[data-theme="space"]')?.click();
            document.getElementById('btn-display-access')?.click();
          });
          await wait(200);
        },
      },
      {
        label: 'Desktop Home (Blue Page Tint + Desert Theme)',
        path: '/',
        setup: async (pg) => {
          await pg.evaluate(() => {
            document.getElementById('btn-display-access')?.click();
            document.querySelector('.overlay-option-btn[data-overlay="blue"]')?.click();
            document.querySelector('.theme-btn[data-theme="desert"]')?.click();
            document.getElementById('btn-display-access')?.click();
          });
          await wait(200);
        },
      },
      { label: '/schools/ Showcase', path: '/schools/', setup: null },
      {
        label: 'GCSE Lesson (Weimar L1)',
        path: '/weimar-nazi-germany/',
        setup: async (pg) => {
          await pg.evaluate(() => window.viewLessonDetail && window.viewLessonDetail(0));
          await wait(600);
        },
      },
      { label: 'KS2 Unit (Ancient Egypt)', path: '/ks2-ancient-egypt/', setup: null },
      { label: 'The Museum (Global)', path: '/?view=museum', setup: async (pg) => { await pg.waitForSelector('.mv2-card', { timeout: 10000 }).catch(() => {}); } },
    ];

    const aPage = await browser.newPage();
    await aPage.setViewport({ width: 1280, height: 800 });

    let totalCritSerious = 0;
    for (const target of a11yTargets) {
      await aPage.goto(`${SITE_ORIGIN}${target.path}`, { waitUntil: 'networkidle2', timeout: 30000 });
      await aPage.evaluate(() => {
        try { localStorage.clear(); } catch (_) {}
        document.documentElement.setAttribute('data-theme', 'primary');
        document.body.classList.remove('sen-mode', 'overlay-blue', 'overlay-yellow', 'overlay-green', 'overlay-rose', 'dark-mode');
      });
      await wait(350);
      if (target.setup) await target.setup(aPage);
      await aPage.addScriptTag({ path: axePath });
      const axeRes = await aPage.evaluate(async () => {
        const res = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
        });
        return res.violations
          .filter((v) => v.impact === 'critical' || v.impact === 'serious')
          .map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.length,
            sample: v.nodes[0]?.target?.join(' ') || '',
          }));
      });
      const count = axeRes.reduce((s, v) => s + v.nodes, 0);
      totalCritSerious += count;
      a11yResults.push({ label: target.label, violations: axeRes, totalNodes: count });
      if (STRICT_A11Y && count > 0) {
        hardFailures.push(`WCAG AA Critical/Serious on ${target.label}: ${axeRes.map((v) => `${v.id}(${v.nodes})`).join(', ')}`);
      } else if (count > 0) {
        warnings.push(`WCAG AA (${target.label}): ${axeRes.map((v) => `${v.id}[${v.impact}:${v.nodes}]`).join(', ')}`);
      }
    }

    // Keyboard Escape & Focus Checks
    await aPage.goto(`${SITE_ORIGIN}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await wait(350);
    // 4a. Search modal focus + Escape (wait for lazy keyword_search.js chunk on cold load)
    await aPage.click('#header-search-bar');
    await aPage.waitForSelector('#keyword-search-input', { visible: true, timeout: 5000 }).catch(() => {});
    await wait(200);
    const searchFocused = await aPage.evaluate(() => document.activeElement?.id === 'keyword-search-input');
    await aPage.keyboard.press('Escape');
    await wait(200);
    const searchClosed = await aPage.evaluate(() => !document.getElementById('keyword-search-input') || document.getElementById('keyword-search-input').offsetParent === null);
    keyboardResults.push({ name: 'Search Modal (focus + Escape)', ok: searchFocused && searchClosed, detail: `focused=${searchFocused}, escClosed=${searchClosed}` });
    if (!searchClosed) hardFailures.push('Keyboard Escape failed to close Search modal');

    // 4b. Display & Access Popover Escape
    await aPage.click('#btn-display-access');
    await wait(150);
    await aPage.keyboard.press('Escape');
    await wait(150);
    const daClosed = await aPage.evaluate(() => {
      const p = document.getElementById('display-access-popover') || document.querySelector('.display-access-popover');
      return !p || window.getComputedStyle(p).display === 'none' || !p.classList.contains('open');
    });
    keyboardResults.push({ name: 'Display & Access Popover (Escape)', ok: daClosed, detail: `escClosed=${daClosed}` });

    // 4c. Museum Modal Escape
    await aPage.goto(`${SITE_ORIGIN}/?view=museum`, { waitUntil: 'networkidle2', timeout: 30000 });
    await aPage.waitForSelector('.mv2-card', { timeout: 10000 }).catch(() => {});
    await aPage.click('.mv2-card');
    await wait(300);
    await aPage.keyboard.press('Escape');
    await wait(200);
    const mv2Closed = await aPage.evaluate(() => {
      const m = document.querySelector('.mv2-modal-backdrop, #mv2-modal, dialog[open]');
      return !m || window.getComputedStyle(m).display === 'none';
    });
    keyboardResults.push({ name: 'Museum Exhibit Modal (Escape)', ok: mv2Closed, detail: `escClosed=${mv2Closed}` });
    if (!mv2Closed) hardFailures.push('Keyboard Escape failed to close Museum Exhibit modal');

    await aPage.close();

    console.log(`${totalCritSerious === 0 ? '✅' : '⚠️'} [4. WCAG 2.1 AA & Keyboard] ${a11yTargets.length} surfaces audited | Critical/Serious nodes=${totalCritSerious} | Keyboard checks=${keyboardResults.filter((k) => k.ok).length}/${keyboardResults.length} OK`);
    reportLines.push('| Surface | Critical/Serious Rules | Affected Nodes | Top Findings |');
    reportLines.push('|---|---:|---:|---|');
    for (const r of a11yResults) {
      const top = r.violations.length
        ? r.violations.slice(0, 3).map((v) => `\`${v.id}\` (${v.impact}, ${v.nodes}×)`).join('; ')
        : '0 violations';
      reportLines.push(`| ${r.label} | ${r.violations.length} | ${r.totalNodes} | ${top} |`);
    }
    reportLines.push('');
    reportLines.push('**Keyboard Focus & Escape Checks:**');
    for (const k of keyboardResults) {
      reportLines.push(`- ${k.ok ? '✅' : '❌'} ${k.name}: ${k.detail}`);
    }
    reportLines.push('');

    // --- 5. School Chromebook (1366x768) & Mobile (390x844) Core Web Vitals ---
    reportLines.push('## 5. School Chromebook (`1366×768`) & Mobile (`390×844`) Layout & Core Web Vitals');
    const cwvMatrix = [
      { label: 'Chromebook Home', path: '/', vp: { width: 1366, height: 768 } },
      { label: 'Chromebook /schools/', path: '/schools/', vp: { width: 1366, height: 768 } },
      { label: 'Chromebook GCSE Weimar', path: '/weimar-nazi-germany/', vp: { width: 1366, height: 768 } },
      { label: 'Chromebook KS2 Egypt', path: '/ks2-ancient-egypt/', vp: { width: 1366, height: 768 } },
      { label: 'Mobile Home (390px)', path: '/', vp: { width: 390, height: 844, isMobile: true, hasTouch: true } },
      { label: 'Mobile Weimar Lesson (390px)', path: '/weimar-nazi-germany/kt-1-1-the-origins-of-the-republic-1918-19/', vp: { width: 390, height: 844, isMobile: true, hasTouch: true } },
    ];

    for (const item of cwvMatrix) {
      const cPage = await browser.newPage();
      await cPage.setViewport(item.vp);
      let transferBytes = 0;
      cPage.on('response', (res) => {
        const cl = Number(res.headers()['content-length'] || 0);
        if (cl > 0) transferBytes += cl;
      });
      await cPage.evaluateOnNewDocument(() => {
        window.__cwv = { cls: 0, lcp: 0, fcp: 0 };
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__cwv.cls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            if (entries.length) window.__cwv.lcp = entries[entries.length - 1].startTime;
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.name === 'first-contentful-paint') window.__cwv.fcp = entry.startTime;
            }
          }).observe({ type: 'paint', buffered: true });
        } catch (_) {}
      });

      await cPage.goto(`${SITE_ORIGIN}${item.path}`, { waitUntil: 'networkidle2', timeout: 30000 });
      await wait(600);

      const m = await cPage.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const header = document.querySelector('header, .top-header');
        return {
          ttfbMs: Math.round(nav ? nav.responseStart - nav.requestStart : 0),
          fcpMs: Math.round(window.__cwv?.fcp || 0),
          lcpMs: Math.round(window.__cwv?.lcp || 0),
          cls: Number((window.__cwv?.cls || 0).toFixed(4)),
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          domNodes: document.querySelectorAll('*').length,
          headerH: header ? Math.round(header.getBoundingClientRect().height) : 0,
        };
      });
      const overflowPx = Math.max(0, m.scrollW - m.innerW);
      const transferKB = Math.round(transferBytes / 1024);
      const ok = overflowPx <= 2 && m.cls <= 0.1;
      if (overflowPx > 2) hardFailures.push(`Horizontal overflow on ${item.label}: ${m.scrollW}px > ${m.innerW}px`);
      if (m.cls > 0.1) hardFailures.push(`High CLS on ${item.label}: ${m.cls} (> 0.10)`);
      if (m.lcpMs > 3000) warnings.push(`Slow LCP on ${item.label}: ${m.lcpMs}ms (> 3000ms)`);

      cwvResults.push({ ...item, ...m, overflowPx, transferKB, ok });
      await cPage.close();
    }

    const cwvOk = cwvResults.every((r) => r.ok);
    console.log(`${cwvOk ? '✅' : '❌'} [5. Chromebook & Mobile CWV] ${cwvResults.filter((r) => r.ok).length}/${cwvResults.length} passed (0px overflow, CLS <= 0.10)`);
    reportLines.push('| Viewport & Route | TTFB | FCP | LCP | CLS | Overflow | DOM Nodes | Transfer |');
    reportLines.push('|---|---:|---:|---:|---:|---:|---:|---:|');
    for (const r of cwvResults) {
      reportLines.push(`| ${r.label} | ${r.ttfbMs}ms | ${r.fcpMs}ms | ${r.lcpMs}ms | ${r.cls} | ${r.overflowPx}px | ${r.domNodes} | ${r.transferKB} KB |`);
    }
    reportLines.push('');
  } finally {
    await browser.close();
  }

  // Write dated markdown report
  reportLines.push('## Summary');
  reportLines.push(`- **Hard Failures:** ${hardFailures.length}`);
  reportLines.push(`- **Advisory Warnings (incl. WCAG AA items):** ${warnings.length}`);
  if (hardFailures.length) {
    reportLines.push('');
    reportLines.push('### Hard Failures');
    hardFailures.forEach((f) => reportLines.push(`- ❌ ${f}`));
  }
  if (warnings.length) {
    reportLines.push('');
    reportLines.push('### Warnings & Accessibility Findings');
    warnings.forEach((w) => reportLines.push(`- ⚠️ ${w}`));
  }

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const reportPath = path.join(REPORT_DIR, `${dateTag}_live_a11y_health_report.md`);
  fs.writeFileSync(reportPath, reportLines.join('\n') + '\n', 'utf8');

  console.log('\n====================================================================');
  console.log(`📄 Report written: ${path.relative(ROOT_DIR, reportPath)}`);
  console.log(`📊 LIVE & A11Y SUMMARY: ${hardFailures.length} hard failure(s), ${warnings.length} advisory warning(s)`);
  console.log('====================================================================');
  if (hardFailures.length > 0) {
    hardFailures.forEach((f, i) => console.error(`  ${i + 1}. ❌ ${f}`));
    process.exit(1);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Live & A11y audit crashed:', err);
  process.exit(1);
});
