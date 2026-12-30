/**
 * scripts/audit_workbook_font_floor.cjs
 *
 * Permanent read-only Puppeteer print typography & overflow gate for GCSE/KS3/KS2
 * Pupil Workbooks. Checks every `.page` for:
 *   1. Zero horizontal/vertical overflow (`scrollWidth <= clientWidth + 1`, `scrollHeight <= clientHeight + 1`)
 *   2. Computed font-size >= --floor (default 7.5pt) on all visible text elements
 *
 * By default, shared components untouched by unit-level typography passes are
 * classified cleanly as informational rather than hard failures:
 *   - shared-footer      (`.page-footer-strip`)
 *   - shared-back-cover  (pages containing `.gbc-trademark-notice` or `.gbc-tracker-wrap`)
 *   - shared-open-verso  (pages containing "Narrative Questions 1–5" and "Start Here")
 *
 * Usage:
 *   node scripts/audit_workbook_font_floor.cjs <unit_id> [unit_id2 ...] [--floor=7.5] [--include-shared]
 *   node scripts/audit_workbook_font_floor.cjs --path <htmlPath> [--floor=7.5] [--include-shared]
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  let floor = 7.5;
  let includeShared = false;
  const targets = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--floor=')) {
      floor = parseFloat(arg.slice('--floor='.length));
    } else if (arg === '--include-shared') {
      includeShared = true;
    } else if (arg === '--path' && argv[i + 1]) {
      const p = path.resolve(argv[++i]);
      targets.push({ label: path.relative(ROOT, p) || p, htmlPath: p });
    } else if (arg.startsWith('--path=')) {
      const p = path.resolve(arg.slice('--path='.length));
      targets.push({ label: path.relative(ROOT, p) || p, htmlPath: p });
    } else if (!arg.startsWith('--')) {
      const htmlPath = path.join(ROOT, 'public', 'units', arg, 'pupil_workbook.html');
      targets.push({ label: arg, htmlPath });
    }
  }

  return { floor, includeShared, targets };
}

function getChromePath() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) return process.env.PUPPETEER_EXECUTABLE_PATH;
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  return candidates.find((c) => fs.existsSync(c));
}

async function auditOne(browser, target, floor) {
  if (!fs.existsSync(target.htmlPath)) {
    return {
      label: target.label,
      error: `Missing HTML file: ${target.htmlPath}`,
    };
  }

  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1200, height: 1600 });
    const fileUrl = 'file:///' + target.htmlPath.replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      if (typeof window.fillGcseBackCoverLines === 'function') window.fillGcseBackCoverLines();
    });

    const result = await page.evaluate((minPt) => {
      const pages = Array.from(document.querySelectorAll('.page'));
      const overflows = [];
      const violations = {
        'script-controlled': [],
        'shared-footer': [],
        'shared-back-cover': [],
        'shared-open-verso': [],
      };
      let minScriptPt = Infinity;
      const autoLineCounts = [];

      const tolerance = 0.02;

      for (let pIdx = 0; pIdx < pages.length; pIdx++) {
        const pageEl = pages[pIdx];
        const pageId = pageEl.id || `page-${pIdx + 1}`;
        const pageNum = parseInt((pageId.match(/page-(\d+)/) || [])[1] || String(pIdx + 1), 10);

        const sw = pageEl.scrollWidth;
        const cw = pageEl.clientWidth;
        const sh = pageEl.scrollHeight;
        const ch = pageEl.clientHeight;
        if (sw > cw + 1 || sh > ch + 1) {
          overflows.push({
            pageId,
            scrollWidth: sw,
            clientWidth: cw,
            scrollHeight: sh,
            clientHeight: ch,
            excessX: Math.max(0, sw - cw),
            excessY: Math.max(0, sh - ch),
          });
        }

        const pageText = pageEl.textContent || '';
        const isBackCover = Boolean(pageEl.querySelector('.gbc-trademark-notice, .gbc-tracker-wrap'));
        const isOpenVerso = pageText.includes('Narrative Questions 1–5') && pageText.includes('Start Here');

        const autoBoxes = Array.from(pageEl.querySelectorAll('[data-auto-lines]'));
        if (autoBoxes.length && !isOpenVerso && !isBackCover) {
          autoLineCounts.push({
            pageId,
            counts: autoBoxes.map((b) => b.querySelectorAll('.task-line').length),
          });
        }

        // Walk text nodes so inline <strong>/<em>/mixed text inside containers is never skipped
        const walker = document.createTreeWalker(pageEl, NodeFilter.SHOW_TEXT);
        let node;
        const checkedPairs = new Set();
        while ((node = walker.nextNode())) {
          const text = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
          if (!text) continue;
          const el = node.parentElement;
          if (!el) continue;
          // Skip SVG internals (QR codes / decorative icons) and hidden elements
          if (el.closest('svg, script, style, noscript')) continue;
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) continue;

          const fontSizePx = parseFloat(style.fontSize);
          if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) continue;
          const fontSizePt = (fontSizePx * 72) / 96;

          const inFooter = Boolean(el.closest('.page-footer-strip'));
          let bucket = 'script-controlled';
          if (inFooter) {
            bucket = 'shared-footer';
          } else if (isBackCover) {
            bucket = 'shared-back-cover';
          } else if (isOpenVerso) {
            bucket = 'shared-open-verso';
          }

          if (bucket === 'script-controlled' && fontSizePt < minScriptPt) {
            minScriptPt = fontSizePt;
          }

          if (fontSizePt < minPt - tolerance) {
            const key = `${bucket}|${pageId}|${fontSizePt.toFixed(2)}|${text.slice(0, 50)}`;
            if (!checkedPairs.has(key)) {
              checkedPairs.add(key);
              violations[bucket].push({
                pageId,
                pageNum,
                fontSizePt: Number(fontSizePt.toFixed(2)),
                tag: el.tagName,
                text: text.slice(0, 70),
              });
            }
          }
        }
      }

      return {
        pageCount: pages.length,
        overflows,
        minScriptPt: Number.isFinite(minScriptPt) ? Number(minScriptPt.toFixed(2)) : null,
        violations,
        autoLineCounts,
      };
    }, floor);

    return { label: target.label, ...result };
  } finally {
    await page.close();
  }
}

async function main() {
  const { floor, includeShared, targets } = parseArgs(process.argv.slice(2));
  if (!targets.length) {
    console.error('Usage: node scripts/audit_workbook_font_floor.cjs <unit_id> [unit_id2 ...] [--floor=7.5] [--include-shared]');
    process.exit(2);
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: getChromePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  let hasFailure = false;
  try {
    console.log(`=== Workbook Font-Floor & Overflow Audit (floor: ${floor.toFixed(1)}pt, includeShared: ${includeShared}) ===\n`);
    for (const target of targets) {
      const res = await auditOne(browser, target, floor);
      if (res.error) {
        console.log(`FAIL ${res.label}: ${res.error}`);
        hasFailure = true;
        continue;
      }

      const sc = res.violations['script-controlled'];
      const sv = res.violations['shared-open-verso'];
      const sb = res.violations['shared-back-cover'];
      const sf = res.violations['shared-footer'];
      const sharedTotal = sv.length + sb.length + sf.length;
      const failCount = res.overflows.length + sc.length + (includeShared ? sharedTotal : 0);
      const status = failCount === 0 ? 'PASS' : 'FAIL';
      if (failCount > 0) hasFailure = true;

      console.log(
        `${status}  ${res.label.padEnd(28)}  pages=${res.pageCount}  overflows=${res.overflows.length}  minScriptPt=${res.minScriptPt ?? 'n/a'}  scriptViol=${sc.length}  [shared info: verso=${sv.length} back=${sb.length} footer=${sf.length}]`,
      );

      if (res.overflows.length) {
        for (const o of res.overflows) {
          console.log(`      OVERFLOW ${o.pageId}: +${o.excessX}px X, +${o.excessY}px Y (${o.scrollWidth}x${o.scrollHeight} vs ${o.clientWidth}x${o.clientHeight})`);
        }
      }
      if (sc.length) {
        const grouped = new Map();
        for (const v of sc) {
          const k = `${v.pageId} (${v.fontSizePt}pt)`;
          if (!grouped.has(k)) grouped.set(k, []);
          grouped.get(k).push(v.text);
        }
        for (const [k, texts] of grouped.entries()) {
          console.log(`      FONT ${k}: ${texts.slice(0, 3).map((t) => `"${t}"`).join(' | ')}${texts.length > 3 ? ` (+${texts.length - 3} more)` : ''}`);
        }
      }
      if (includeShared && sharedTotal > 0) {
        for (const bucket of ['shared-open-verso', 'shared-back-cover', 'shared-footer']) {
          const list = res.violations[bucket];
          if (list.length) {
            console.log(`      SHARED(${bucket}): ${list.length} hits (sample: ${list[0].pageId} ${list[0].fontSizePt}pt "${list[0].text}")`);
          }
        }
      }
    }
  } finally {
    await browser.close();
  }

  console.log(`\nResult: ${hasFailure ? 'FAIL' : 'PASS'}`);
  process.exit(hasFailure ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
