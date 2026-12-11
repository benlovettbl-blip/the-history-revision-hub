'use strict';

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CATALOG_PATH = path.join(ROOT, 'src', 'data', 'unit_resources_catalog.js');
const FONTS_CSS_PATH = path.join(PUBLIC_DIR, 'fonts', 'editorial-fonts.css');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const args = process.argv.slice(2);
const STRICT = args.includes('--strict');
const JSON_OUT = args.includes('--json');
const MAX_GAP_ARG = args.find((a) => a.startsWith('--max-gap='));
const MAX_GAP = MAX_GAP_ARG ? parseInt(MAX_GAP_ARG.split('=')[1], 10) : 80;
const UNIT_FILTER_ARG = args.find((a) => a.startsWith('--unit='));
const UNIT_FILTER = UNIT_FILTER_ARG ? UNIT_FILTER_ARG.split('=')[1].toLowerCase() : null;

function collectTextbookUrls() {
  const src = fs.readFileSync(CATALOG_PATH, 'utf8');
  const urls = new Set();
  const re = /htmlUrl:\s*'(\/units\/[^']+textbook[^']*\.html)'/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    urls.add(m[1]);
  }
  return Array.from(urls)
    .filter((u) => !UNIT_FILTER || u.toLowerCase().includes(UNIT_FILTER))
    .sort();
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.woff2') return 'font/woff2';
  if (ext === '.woff') return 'font/woff';
  if (ext === '.ttf') return 'font/ttf';
  if (ext === '.css') return 'text/css';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

async function auditFile(browser, relUrl) {
  const absPath = path.join(PUBLIC_DIR, relUrl.replace(/^\//, ''));
  if (!fs.existsSync(absPath)) {
    return { relUrl, missing: true, pages: 0, nestedP: 0, overflowPages: [], gapPages: [], maxGap: 0 };
  }

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
  await page.emulateMediaType('print');

  const fileUrl = 'file:///' + absPath.replace(/\\/g, '/');
  await page.goto(fileUrl, { waitUntil: 'networkidle0', timeout: 45000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await new Promise((r) => setTimeout(r, 150));

  const report = await page.evaluate((maxGapAllowed) => {
    const nestedP = document.querySelectorAll('p.prose-p p').length;
    const rawPages = Array.from(document.querySelectorAll('.textbook-page, .a4-page, section.page'));
    const seen = new Set();
    const pages = [];
    for (const el of rawPages) {
      if (!seen.has(el)) {
        seen.add(el);
        pages.push(el);
      }
    }

    const overflowPages = [];
    const gapPages = [];
    let maxGap = 0;

    pages.forEach((pg, idx) => {
      const dataPg = parseInt(pg.getAttribute('data-page'), 10);
      const pgNum = Number.isFinite(dataPg) ? dataPg : idx + 1;
      const ovf = Math.round((pg.scrollHeight - pg.clientHeight) * 10) / 10;
      if (ovf > 1.5) {
        overflowPages.push({ page: pgNum, ovf });
      }

      const isCover = pg.classList.contains('page-cover') || pg.classList.contains('cover-page') || pgNum === 1;
      if (isCover) return;

      const isLesson =
        pg.classList.contains('page-lesson') ||
        Boolean(pg.querySelector('.prose-columns, .prose-single-wide')) ||
        (pgNum >= 4 && pgNum <= 27 && pages.length >= 28);
      const isSpine = pg.classList.contains('page-spine');

      if (!isLesson && !isSpine) return;

      const bridge = pg.querySelector('.verso-bridge');
      const footer = pg.querySelector('.ftr, .page-running-footer, .page-footer, footer');
      if (!footer && !bridge) return;
      const limitTop = bridge ? bridge.getBoundingClientRect().top : footer.getBoundingClientRect().top;

      let container = null;
      let leafSel = 'p, h2, h3, h4, .block-hdr, .block-header, .sec-head, .spread-stage-q, .block-workbook-question, li';
      if (isLesson) {
        container = pg.querySelector('.prose-columns, .prose-single-wide');
      } else if (isSpine) {
        container = pg.querySelector('.ms-list');
        leafSel = '.ms-card';
      }
      if (!container) return;

      let maxLeafBottom = 0;
      const leaves = container.querySelectorAll(leafSel);
      for (const el of leaves) {
        for (const r of el.getClientRects()) {
          if (r.width > 0 && r.height > 0 && r.bottom > maxLeafBottom) {
            maxLeafBottom = r.bottom;
          }
        }
      }
      if (maxLeafBottom === 0) {
        maxLeafBottom = container.getBoundingClientRect().bottom;
      }

      const gap = Math.round(limitTop - maxLeafBottom);
      if (gap > maxGap) maxGap = gap;
      if (gap > maxGapAllowed) {
        gapPages.push({ page: pgNum, gap, kind: isSpine ? 'spine' : 'lesson' });
      }
    });

    return {
      pages: pages.length,
      nestedP,
      overflowPages,
      gapPages,
      maxGap,
    };
  }, MAX_GAP);

  await page.close();
  return { relUrl, missing: false, ...report };
}

async function main() {
  const urls = collectTextbookUrls();
  if (!urls.length) {
    console.error('No canonical textbook URLs found in src/data/unit_resources_catalog.js.');
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const results = [];
  try {
    for (const relUrl of urls) {
      const res = await auditFile(browser, relUrl);
      results.push(res);
      const status =
        res.missing
          ? 'MISSING'
          : res.nestedP > 0 || res.overflowPages.length > 0 || res.gapPages.length > 0
            ? 'FAIL'
            : 'PASS';
      if (!JSON_OUT && status !== 'PASS') {
        console.log(
          `[${status}] ${res.relUrl} | pages=${res.pages} nestedP=${res.nestedP} ovf=${res.overflowPages.length} maxGap=${res.maxGap}px gaps=${JSON.stringify(res.gapPages)} ovfPages=${JSON.stringify(res.overflowPages)}`
        );
      }
    }
  } finally {
    await browser.close();
  }

  const missing = results.filter((r) => r.missing);
  const nestedHits = results.filter((r) => r.nestedP > 0);
  const overflowHits = results.filter((r) => r.overflowPages.length > 0);
  const gapHits = results.filter((r) => r.gapPages.length > 0);
  const clean = results.filter((r) => !r.missing && r.nestedP === 0 && r.overflowPages.length === 0 && r.gapPages.length === 0);

  if (JSON_OUT) {
    console.log(JSON.stringify({ total: results.length, clean: clean.length, maxGapThreshold: MAX_GAP, results }, null, 2));
  } else {
    console.log('\n=== TEXTBOOK PAGE-FILL & OVERFLOW AUDIT SUMMARY ===');
    console.log(`Total canonical textbooks : ${results.length}`);
    console.log(`Clean (<= ${MAX_GAP}px gap, 0 ovf): ${clean.length}`);
    console.log(`Missing HTML files        : ${missing.length}`);
    console.log(`Nested <p> bug hits       : ${nestedHits.length}`);
    console.log(`Overflow (>1.5px) hits    : ${overflowHits.length}`);
    console.log(`Footer gap (>${MAX_GAP}px) hits   : ${gapHits.length}`);
  }

  if (STRICT && (missing.length > 0 || nestedHits.length > 0 || overflowHits.length > 0 || gapHits.length > 0)) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
