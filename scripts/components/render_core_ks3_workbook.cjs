/**
 * scripts/components/render_core_ks3_workbook.cjs
 *
 * SHARED CORE KS3 EDITION WORKBOOK ENGINE v2 (`data-core-ks3-engine="v2"`)
 *
 * Design system for lean 16–20p Core KS3 Pupil Workbooks:
 *  - Page 1: Full-Colour Dual-Perspective Archival Cover (Outfit 800 + JetBrains Mono,
 *    Lora overview blurb >= 9.0pt, uncluttered Pupil/Class/Teacher boxes, zero bottom contents bar).
 *  - Enquiries (2p Facing Spreads):
 *      * Left Verso: Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 lines 1–3 on Enq 1 only,
 *        35mm Cue Margin + 8.5mm open exercise lines + 6-term Key Words Checklist).
 *      * Right Recto: Content-Led 8-Family Monochrome Organisers with:
 *          - Interior body text >= 9.0pt (Lora primary/historian extracts >= 9.6pt; captions >= 8.3pt)
 *          - Zero outer boxes on SVGs, zero grey boxes on quotes, zero boxed 1-line callouts
 *          - Solid bottom rules closing every table row (zero dangling vertical dividers)
 *          - Zero spoiler subheadings / canned fill-in verbs
 *          - Dynamic `8.5mm` line auto-fill (`autoFillCoreKs3Lines`) running all the way down to `EXTENDED WRITE-UP:`
 *  - Optional Full-Colour Contrasting Artworks Centrefold (e.g. pp. 10–11) with R2 Audio-Tour QRs.
 *  - Shared 2-Page Extended Enquiry Write-Up Spread (26mm Para/Plan margin, auto-filled 8.5mm lines).
 *  - v3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs`).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { loadCanonicalUnitLessons, applyCanonicalStageOverrides } = require('./canonical_stage_loader.cjs');
const { generateQrSvg, getCoverAutoFitScript } = require('./render_standard_cover.cjs');
const { renderVersoLessonQr } = require('./render_verso_lesson_qr.cjs');
const { getKs3CornellSpreadCss } = require('./render_ks3_cornell_spread.cjs');
const { getKs3ExtendedWritingRectoCss } = require('./render_ks3_extended_writing_recto.cjs');
const {
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
} = require('./render_ks3_editorial_back_cover.cjs');
const { sliceWorkbookLessons } = require('../lib/slice_workbook_lessons.cjs');
const { getKs3MuseumCollection } = require('./render_ks3_museum_workbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const HUB_BASE = 'https://historystep.co.uk';

function esc(s) {
  return String(s || '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|rarr|#\d+|pound);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripStageRefsForPrint(raw) {
  let s = String(raw || '');
  if (!/\[\d+\.\d+/.test(s)) return s;
  const R = '\\[\\d+\\.\\d+[^\\]]*\\](?:\\s*(?:[\u2013\u2014\\-&,]|and)\\s*\\[\\d+\\.\\d+[^\\]]*\\])*';

  // 1. Parenthetical refs like "([6.1–6.2])" or "(p. 12, Stages [5.1–5.5])"
  s = s.replace(new RegExp(',\\s*Stages?\\s+' + R, 'gi'), '');
  s = s.replace(new RegExp('\\s*\\(\\s*(?:(?:Compare|Plot|Trace|From|Using|Use|Stages?)\\s+)*' + R + '\\s*\\)', 'gi'), '');

  // 2. Preposition + [X.Y] before a Proper Noun (e.g. "from [1.1] Baghdad, [1.2] Cairo")
  s = s.replace(new RegExp('(?:Stages?\\s+)?' + R + '(?=\\s+[A-Z])', 'g'), '');

  // 3. Noun-phrase replacements where [X.Y] stood for "your notes"
  s = s.replace(new RegExp('\\b(from|in)\\s+(?:Stages?\\s+)?' + R + '(?:\\s*\\(p\\.\\s*\\d+\\))?(?=\\s+(?:in|on|across)\\s+your\\b)', 'gi'), '');
  s = s.replace(new RegExp('\\bwith\\s+Stages?\\s+' + R + '\\s+in\\s+your\\s+notes\\b', 'gi'), 'with your notes');
  s = s.replace(new RegExp('\\bfrom\\s+Stages?\\s+' + R + '\\s+across\\s+your\\s+left-hand\\s+notes\\b', 'gi'), 'from your left-hand notes');
  s = s.replace(new RegExp('\\bfrom\\s+Stages?\\s+' + R + '\\s+below\\b', 'gi'), 'from your notes below');
  s = s.replace(new RegExp('\\bMatch\\s+Stages?\\s+' + R, 'gi'), 'Match your notes');
  s = s.replace(new RegExp('\\bUsing\\s+concrete\\s+evidence\\s+from\\s+' + R, 'gi'), 'Using concrete evidence from your notes');
  s = s.replace(new RegExp('\\bUsing\\s+both\\s+eyewitness\\s+voices\\s+and\\s+' + R, 'gi'), 'Using both eyewitness voices and your notes');
  s = s.replace(new RegExp('\\band\\s+(?:Stages?\\s+)?' + R, 'gi'), 'and your notes');
  s = s.replace(new RegExp('\\bUsing\\s+(?:Stages?\\s+)?' + R + '(?=\\s*,)', 'gi'), 'Using your notes');
  s = s.replace(new RegExp('\\bUse\\s+(?:Stages?\\s+)?' + R + '\\s*\\(p\\.\\s*(\\d+)\\)', 'gi'), 'Use your notes (p. $1)');
  s = s.replace(new RegExp('\\bUse\\s+evidence\\s+from\\s+' + R, 'gi'), 'Use evidence from your notes');
  s = s.replace(new RegExp('\\bwhen\\s+' + R + '\\s+shows\\b', 'gi'), 'when your notes show');
  s = s.replace(new RegExp('\\bWhat\\s+does\\s+' + R + '\\s+show\\b', 'gi'), 'What do your notes show');
  s = s.replace(new RegExp('\\bagainst\\s+(?:Stages?\\s+)?' + R, 'gi'), 'against your notes');
  s = s.replace(new RegExp('\\bacross\\s+' + R + '(?=\\s+using\\s+your\\b)', 'gi'), '');
  s = s.replace(new RegExp('\\bacross\\s+' + R, 'gi'), 'across the period');
  s = s.replace(new RegExp('\\b(from|From)\\s+(?:Stages?\\s+)?' + R + '(?:\\s*\\(p\\.\\s*(\\d+)\\))?', 'g'), (_, fw, p) => {
    return p ? `${fw} your notes (p. ${p})` : `${fw} your notes`;
  });
  s = s.replace(new RegExp('\\b(in|In)\\s+(?:Stages?\\s+)?' + R, 'g'), (_, iw) => `${iw} your notes`);
  s = s.replace(new RegExp('\\b(using|Using)\\s+(?:Stages?\\s+)?' + R, 'g'), (_, uw) => `${uw} your notes`);

  // 4. Strip any remaining bare stage references (e.g. "[4.1] 1763", "Queen Melisende's Court [4.1]")
  s = s.replace(new RegExp('(?:Stages?\\s+)?' + R, 'gi'), '');

  // 5. Tidy punctuation and collapse duplicate "from/in your notes" in the same string
  s = s.replace(/\s+\)/g, ')').replace(/\(\s+/g, '(').replace(/\(\s*\)/g, '');
  s = s.replace(/\b(from|in)\s+your\s+notes\s+(from|in)\s+your\s+(Lesson\s+)?notes\b/gi, '$1 your $3notes');
  s = s.replace(/\b(your\s+(?:Lesson\s+)?notes)\s+(?:from|in)\s+your\s+notes\b/gi, '$1');
  let seenNotes = false;
  s = s.replace(/\b(?:from|in)\s+your\s+notes\b/gi, (match) => {
    if (!seenNotes) {
      seenNotes = true;
      return match;
    }
    return '';
  });
  s = s.replace(/\s+([,.;:?!\u2014\u2013])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  return s;
}

const SKIP_RECTO_STRIP_KEYS = new Set(['image', 'imagePath', 'svg_url', 'url', 'tourId', 'sourceLetter', 'qrLabel', 'archetype']);
function stripStageRefsDeep(val, key = '') {
  if (SKIP_RECTO_STRIP_KEYS.has(key)) return val;
  if (typeof val === 'string') return stripStageRefsForPrint(val);
  if (Array.isArray(val)) return val.map((item) => stripStageRefsDeep(item));
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = stripStageRefsDeep(v, k);
    }
    return out;
  }
  return val;
}

function getBase64Image(relPath, unitId = '') {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\/+/, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    unitId ? path.join(ROOT_DIR, 'public', 'images', unitId, path.basename(clean)) : '',
    path.join(ROOT_DIR, 'public', 'images', 'ks3_fbe', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
  ].filter(Boolean);
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      let mime = 'image/jpeg';
      if (ext === '.png') mime = 'image/png';
      else if (ext === '.webp') mime = 'image/webp';
      else if (ext === '.svg') mime = 'image/svg+xml';
      return `data:${mime};base64,${fs.readFileSync(cand).toString('base64')}`;
    }
  }
  return '';
}

function renderCoreFooterStrip(pageNum, quip, totalPages) {
  const isEven = pageNum % 2 === 0;
  const left = isEven
    ? `<span class="footer-page-num">Page ${pageNum} of ${totalPages} &bull; HistoryStep</span>`
    : `<span class="footer-quip">${esc(quip)}</span>`;
  const right = isEven
    ? `<span class="footer-quip">${esc(quip)}</span>`
    : `<span class="footer-page-num">HistoryStep &bull; Page ${pageNum} of ${totalPages}</span>`;
  return `<div class="page-footer-strip">${left}${right}</div>`;
}

function renderRuledLines(count, withMargin = false, autoFill = false) {
  const rows = Array.from({ length: count })
    .map(() => `<div class="wb-ruled-line ruled-line"></div>`)
    .join('');
  const autoAttr = autoFill ? ' data-auto-fill-lines="true"' : '';
  if (withMargin) {
    return `
      <div class="wb-ruled-stack"${autoAttr} style="position: relative; border-top: none; margin-top: 0;">
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.3px; background: #000000;"></div>
        ${rows}
      </div>`;
  }
  return `<div class="wb-ruled-stack"${autoAttr}>${rows}</div>`;
}

function buildCoreHomeworkQrUrl(cfg, unitConfig, srcCfg = {}) {
  if (srcCfg && srcCfg.qrUrl) return String(srcCfg.qrUrl);
  const unitId = (unitConfig && unitConfig.unitId) || '';
  const lessonNum = (cfg && cfg.lessonNum) || 1;
  if (srcCfg && srcCfg.tourId) {
    return `${HUB_BASE}/?unit=${encodeURIComponent(unitId)}&lesson=${lessonNum}&tour=${encodeURIComponent(srcCfg.tourId)}`;
  }
  if (srcCfg && srcCfg.sourceLetter) {
    return `${HUB_BASE}/?unit=${encodeURIComponent(unitId)}&lesson=${lessonNum}&source=${encodeURIComponent(srcCfg.sourceLetter)}`;
  }
  return `${HUB_BASE}/?unit=${encodeURIComponent(unitId)}&lesson=${lessonNum}`;
}

function renderCoreHomeworkQrBadge({ url, label = 'Scan at Home', sizeMm = 16 }) {
  const qrSvg = generateQrSvg(url);
  return `
    <div class="core-qr-badge" style="width: ${sizeMm + 1}mm;">
      <div class="core-qr-box" style="width: ${sizeMm}mm; height: ${sizeMm}mm;">${qrSvg}</div>
      <div class="core-qr-lbl">${esc(label)}</div>
    </div>`;
}

function getCoreKs3Css(localFontsCss) {
  return `
    ${localFontsCss}
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    svg g { opacity: 1 !important; }
    html, body { margin: 0; padding: 0; background: #e2e8f0; color: #000000; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    @media print {
      html, body { background: #ffffff; }
      .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .page {
      width: 210mm;
      height: 297mm;
      background: #ffffff;
      margin: 0 auto;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      display: flex;
      flex-direction: column;
    }
    .verso-page { padding: 7mm 9mm 7mm 6mm; }
    .recto-page { padding: 7mm 6mm 7mm 9mm; }
    .page-body-full { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; }

    .wb-header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      border-bottom: 2px solid #000000;
      padding-bottom: 4px;
      margin-bottom: 5px;
      flex-shrink: 0;
    }
    .wb-kicker {
      font-size: 7.8pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: #000000;
    }
    .wb-h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 13.4pt;
      font-weight: 900;
      line-height: 1.16;
      padding-top: 1px;
      margin: 1px 0 0 0;
      color: #000000;
    }
    .wb-pill-box {
      border: 1.2px solid #000000;
      padding: 2.5px 8px;
      font-size: 7.6pt;
      font-weight: 800;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* STRICT UNIFORM 8.5MM BRITISH EXERCISE-BOOK PITCH */
    .cornell-row {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      display: flex;
      border-bottom: 0.85px solid #000000;
    }
    .cornell-row:last-child { border-bottom: none; }
    .cornell-cue-cell {
      width: 35mm;
      flex-shrink: 0;
      border-right: 1.4px solid #000000;
      padding: 1px 4px 0 0;
    }
    .cornell-note-cell {
      flex: 1;
      padding: 2px 4px 0 7px;
      display: flex;
      align-items: center;
    }
    .wb-ruled-stack {
      display: flex;
      flex-direction: column;
      border-top: none;
      margin-top: 1px;
    }
    .wb-ruled-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      border-bottom: 0.75px solid #000000;
    }
    .open-canvas-legend {
      display: flex;
      border-top: 1.3px solid #000000;
      border-bottom: 1.1px solid #000000;
      background: #f1f5f9;
      font-size: 7.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.25px;
      color: #000000;
      flex-shrink: 0;
    }
    .open-canvas-legend-step {
      width: 15mm;
      flex-shrink: 0;
      border-right: 1.4px solid #000000;
      padding: 2px 3px;
      text-align: center;
    }
    .open-canvas-legend-body {
      flex: 1;
      padding: 2px 7px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .open-canvas-stack {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }
    .open-canvas-row {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      display: flex;
      border-bottom: 0.75px solid #000000;
    }
    .open-canvas-step-cell {
      width: 15mm;
      flex-shrink: 0;
      border-right: 1.4px solid #000000;
    }
    .open-canvas-line-cell {
      flex: 1;
    }
    .open-prompt-tag {
      display: inline-block;
      font-family: 'JetBrains Mono', 'Inter', monospace;
      font-size: 8.0pt;
      font-weight: 900;
      border: 1.1px solid #000000;
      padding: 0px 4px;
      margin-right: 5px;
      line-height: 1.25;
      color: #000000;
      vertical-align: baseline;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 0.9px solid #000000;
      padding-top: 2px;
      margin-top: 2px;
      font-size: 7.1pt;
      line-height: 1.15;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-quip { font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .footer-page-num { font-weight: 800; white-space: nowrap; font-size: 7.2pt; }

    /* Shared Tables: Closed Bottom Rule on EVERY Row (Zero Dangling Vertical Dividers) */
    .core-table { width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 9.1pt; line-height: 1.3; }
    .core-table thead tr { background: #f1f5f9; border-bottom: 1.3px solid #000000; }
    .core-table tbody tr { border-bottom: 1.1px solid #000000; }
    .core-table th, .core-table td { border-right: 1px solid #000000; padding: 3.5px 4.5px; vertical-align: top; text-align: left; }
    .core-table th:last-child, .core-table td:last-child { border-right: none; }
    .core-table td.line-cell { padding: 0 4.5px; vertical-align: bottom; }
    .core-table td.line-cell .wb-ruled-line:last-child { border-bottom: none; }

    .core-step-head {
      font-size: 9.2pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.25px;
      border-bottom: 1.2px solid #000000;
      padding-bottom: 2px;
      margin-bottom: 4px;
      color: #000000;
    }
    .core-pupil-copy {
      font-size: 9.2pt;
      line-height: 1.32;
      color: #000000;
    }
    .core-extract-lora {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.7pt;
      line-height: 1.42;
      color: #000000;
    }
    .core-writeup-strip {
      margin-top: auto;
      border: 1.2px solid #000000;
      background: #f8fafc;
      padding: 4.5px 8px;
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-shrink: 0;
    }
    .core-qr-badge {
      width: 17mm;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5px;
    }
    .core-qr-box {
      width: 16mm;
      height: 16mm;
      border: 1px solid #000000;
      padding: 1px;
      background: #ffffff;
      box-sizing: border-box;
    }
    .core-qr-lbl {
      font-family: 'JetBrains Mono', 'Inter', monospace;
      font-size: 6.0pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.2px;
      color: #000000;
      text-align: center;
      line-height: 1.15;
    }
    .core-halo-stage {
      width: 100%;
      display: grid;
      align-items: center;
      padding: 5mm 0;
      background: #ffffff;
    }
    .core-halo-core {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .core-bottom-source {
      margin-top: 6px;
      border-top: 2px solid #000000;
      padding-top: 5px;
      display: flex;
      flex-direction: column;
    }

    ${getKs3CornellSpreadCss()}
    ${getKs3ExtendedWritingRectoCss()}
    ${getKs3EditorialBackCoverCss()}

    /* v2 Readability Lift Overrides for Shared Lesson Notes & Write-Up Components */
    .kc-enquiry { font-size: 9.1pt !important; line-height: 1.22 !important; }
    .kc-roadmap-row { font-size: 9.0pt !important; line-height: 1.22 !important; padding: 2.2px 0 !important; }
    .kc-rm-date { font-size: 8.0pt !important; min-width: 82px !important; width: auto !important; max-width: 155px !important; white-space: nowrap; flex-shrink: 0; padding-right: 6px; }
    .kc-rm-ref { font-size: 8.2pt !important; min-width: 30px !important; width: auto !important; white-space: nowrap; flex-shrink: 0; padding-right: 3px; }
    .kc-roadmap-row { gap: 4px !important; }
    .kc-vocab-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 3px 8px !important; }
    .kc-vocab-item { font-size: 8.4pt !important; line-height: 1.16 !important; white-space: normal !important; overflow: visible !important; text-overflow: clip !important; align-items: flex-start !important; min-width: 0; overflow-wrap: break-word; }
    .kc-vocab-box { margin-top: 2px; }
    .kc-model-cue { font-size: 8.2pt !important; font-weight: 800; }
    .kc-model-note { font-size: 8.9pt !important; }
    .kew-connectives { font-size: 9.0pt !important; line-height: 1.32 !important; padding: 4.5px 8px !important; }
    .kew-selfcheck { font-size: 9.0pt !important; padding-top: 4px !important; border-top: none !important; display: flex !important; flex-wrap: wrap !important; gap: 4px 14px !important; }
  `;
}

function getAutoFillRectoLinesScript() {
  return `
    function autoFillCoreKs3Lines() {
      const stacks = document.querySelectorAll('.page[data-core-ks3-engine="v2"] [data-auto-fill-lines="true"], .page[data-core-ks3-engine="v2"] [data-auto-fill-margin-rows="true"]');
      stacks.forEach((stack) => {
        const pageEl = stack.closest('.page');
        if (!pageEl) return;
        const isMarginCanvas = stack.hasAttribute('data-auto-fill-margin-rows');
        const firstLine = stack.querySelector(isMarginCanvas ? '.open-canvas-row' : '.wb-ruled-line');
        if (!firstLine) return;
        const lineH = firstLine.getBoundingClientRect().height;
        if (!lineH || lineH < 20) return;

        // Locate the nearest lower boundary on this page (Bottom Source, Write-Up strip, or Footer)
        const candidates = Array.from(
          pageEl.querySelectorAll('[data-bottom-source-block="true"], [data-writeup-strip="true"], .kew-selfcheck, .page-footer-strip'),
        ).filter((el) => el !== stack && !el.contains(stack) && !stack.contains(el));
        const stackBottomInit = stack.getBoundingClientRect().bottom;
        let barrier = null;
        let minTop = Infinity;
        candidates.forEach((el) => {
          const top = el.getBoundingClientRect().top;
          if (top >= stackBottomInit - 2 && top < minTop) {
            minTop = top;
            barrier = el;
          }
        });
        if (!barrier) return;

        // First trim any lines that collide with the barrier (e.g., if fonts reflowed after DOMContentLoaded)
        while (stack.children.length > 1 && stack.getBoundingClientRect().bottom > barrier.getBoundingClientRect().top - 8) {
          stack.removeChild(stack.lastElementChild);
        }

        // If this stack sits inside a flex wrapper ending cleanly before barrier, fill until < lineH remains
        for (let guard = 0; guard < 24; guard++) {
          const stackRect = stack.getBoundingClientRect();
          const barrierRect = barrier.getBoundingClientRect();
          const avail = barrierRect.top - stackRect.bottom - 10;
          if (avail >= lineH) {
            let extra;
            if (isMarginCanvas) {
              extra = document.createElement('div');
              extra.className = 'open-canvas-row';
              extra.innerHTML = '<div class="open-canvas-step-cell"></div><div class="open-canvas-line-cell"></div>';
              stack.appendChild(extra);
            } else {
              extra = document.createElement('div');
              extra.className = 'wb-ruled-line ruled-line';
              stack.appendChild(extra);
            }
            if (stack.getBoundingClientRect().bottom > barrier.getBoundingClientRect().top - 8) {
              stack.removeChild(extra);
              break;
            }
          } else {
            break;
          }
        }
      });
    }
  `;
}

function renderCoreTransferFooter(r, cfg, unitConfig, initialLines = 2, allowAutoFill = true) {
  const showWriteUpStrip = Boolean(unitConfig && unitConfig.showRightPageWriteUpStrip);
  const writeUpQ = cfg.rightPage.question || cfg.enquiry || '';
  const mainAnsText = String(r.verdictPrompt || '').replace(
    /^(?:My Main Answer|My Core Argument\s*\([^)]*\)):\s*/i,
    '',
  );

  const hasFooterItems = Boolean(r.evidentialFilter || r.partnerCheck || mainAnsText);

  return `
    ${
      hasFooterItems
        ? `<div style="display: flex; flex-direction: column; gap: 4px; margin-top: 4px;">
      ${
        r.evidentialFilter
          ? `<div data-pupil-text="true" class="core-pupil-copy" style="padding: 2px 0 0 0;">
               <strong>${esc(r.evidentialFilter.split(':')[0])}:</strong> ${esc(r.evidentialFilter.split(':').slice(1).join(':').trim())}
             </div>`
          : ''
      }
      ${
        r.partnerCheck
          ? `<div data-pupil-text="true" class="core-pupil-copy" style="border-left: 3px solid #000000; padding: 2px 8px; font-weight: 700;">
               ${esc(r.partnerCheck)}
             </div>`
          : ''
      }
      ${
        mainAnsText
          ? `<div style="padding: 2px 0 0 0;">
        <div data-pupil-text="true" style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 900; line-height: 1.25; color: #000000; margin-bottom: 1px;">
          ${esc(mainAnsText)}
        </div>
        ${renderRuledLines(initialLines, false, allowAutoFill)}
      </div>`
          : ''
      }
    </div>`
        : ''
    }
    ${
      showWriteUpStrip
        ? `<div data-writeup-strip="true" class="core-writeup-strip">
      <span style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; white-space: nowrap;">Extended Write-Up:</span>
      <span class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; line-height: 1.22; color: #000000;">${esc(writeUpQ)}</span>
    </div>`
        : ''
    }`;
}

function renderCoreLessonNotesVerso(cfg, unitConfig) {
  const pageNum = cfg.basePage;
  const n = cfg.lessonNum;
  const numPad = String(n).padStart(2, '0');
  const workedModel = n === 1 ? unitConfig.workedStage1Model || [] : [];

  const roadmapHtml = cfg.stages
    .map(
      (st) => `
      <div class="kc-roadmap-row" data-pupil-text="true">
        <span class="kc-rm-ref">${esc(st.paraRef)}</span>
        <span class="kc-rm-date">${esc(st.dates)}</span>
        <span class="kc-rm-q">${esc(st.question)}</span>
      </div>`,
    )
    .join('');

  const noteRowCount = unitConfig.versoNoteRows || 23;
  const noteRowsHtml = Array.from({ length: noteRowCount })
    .map((_, rIdx) => {
      const m = workedModel[rIdx];
      if (m) {
        return `
        <div class="cornell-row">
          <div class="cornell-cue-cell"><span class="kc-model-cue">${esc(m.cue)}</span></div>
          <div class="cornell-note-cell"><span class="kc-model-note">&rarr; ${esc(m.note)}</span></div>
        </div>`;
      }
      return `
        <div class="cornell-row">
          <div class="cornell-cue-cell"></div>
          <div class="cornell-note-cell"></div>
        </div>`;
    })
    .join('');

  const vocabGridHtml = cfg.vocab
    .slice(0, 6)
    .map(
      (v) => `
      <div class="kc-vocab-item" data-pupil-text="true">
        <span class="kc-vocab-box"></span>
        <span>${esc(v.term)}</span>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container verso-page" id="page-${pageNum}" data-core-ks3-engine="v2">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div>
        <div class="kc-header-bar">
          <div style="flex: 1; min-width: 0;">
            <div class="kc-kicker-row">
              <span class="kc-badge">Enquiry ${numPad}</span>
              <span class="kc-kicker-meta">${esc(unitConfig.versoKickerMeta)}</span>
            </div>
            <h2 class="kc-title">${esc(cfg.title).replace(/(\((?:c\.\s*)?(?:AD\s*)?\d{1,4}[–\-](?:\d{1,4}|Present)\))/gi, '<span style="white-space:nowrap;">$1</span>')}</h2>
            <div class="kc-enquiry" data-pupil-text="true">${esc(cfg.enquiry)}</div>
          </div>
          ${renderVersoLessonQr({
            unitId: unitConfig.unitId,
            lessonId: cfg.id,
            hubUrl: `${HUB_BASE}/?unit=${unitConfig.unitId}&lesson=${n}`,
            label: 'Read &bull; Quiz',
            sizeMm: 14,
          })}
        </div>

        <div class="kc-roadmap-box">
          <div class="kc-roadmap-head">
            <span>5-Stage Lesson Roadmap &bull; Paragraphs [${n}.1]–[${n}.5]</span>
            <span>Jot [${n}.1]–[${n}.5], Dates &amp; Cues in Left Margin</span>
          </div>
          <div class="kc-roadmap-list">
            ${roadmapHtml}
          </div>
        </div>

        <div class="kc-col-legend">
          <div class="kc-col-cue-hdr">Key Dates &amp; Cues</div>
          <div class="kc-col-note-hdr">
            <span>Lesson Notes &bull; Key Evidence &amp; Causes</span>
            <span>Use Alongside Page ${pageNum + 1} &rarr;</span>
          </div>
        </div>
        <div class="kc-open-canvas">
          ${noteRowsHtml}
        </div>
      </div>

      <div style="margin-top: auto;">
        <div class="kc-vocab-bar" style="margin-top: 4px;">
          <div class="kc-vocab-head">
            <span>Key Words Checklist (Tick When Used in Notes)</span>
            <span>Test Meaning Without Looking</span>
          </div>
          <div class="kc-vocab-grid">
            ${vocabGridHtml}
          </div>
        </div>
        ${renderCoreFooterStrip(pageNum, `Enquiry ${n} Lesson Notes • Keep open beside Page ${pageNum + 1}.`, unitConfig.totalPages)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// CORE REUSABLE v2 BLOCKS:
//   1. Centrepiece Painting / Primary Source Annotation Halo (`>= 9.0pt`)
//   2. Optional Bottom Primary Source / Audio-Tour Block with Mandatory QR (`>= 9.0pt`)
// ============================================================================
function renderCentrepieceSourceHalo(haloCfg, cfg, unitConfig) {
  const h = haloCfg || {};
  const qrUrl = buildCoreHomeworkQrUrl(cfg, unitConfig, h);
  const qrLabel = h.qrLabel || (h.tourId ? 'Audio Tour' : 'Source QR');
  const centerWidthMm = Number(h.centerWidthMm) || 108;
  const haloHeightMm = Number(h.haloHeightMm) || 110;
  const imageMaxHeightMm = Number(h.imageMaxHeightMm) || 88;
  const imgData = h.image ? getBase64Image(h.image, unitConfig && unitConfig.unitId) : '';
  const extractText = h.extract || (Array.isArray(h.lines) ? h.lines.join(' ') : '');
  const cues = Array.isArray(h.annotateCues) ? h.annotateCues : [];

  const cuesHtml = cues.length
    ? `<div data-pupil-text="true" class="core-pupil-copy" style="margin-top: 3px; display: flex; flex-wrap: wrap; gap: 4px 12px;">
         ${cues
           .map((c) =>
             typeof c === 'string'
               ? `<span>&#9711; ${esc(c)}</span>`
               : `<span>&#9711; <strong>${esc(c.label || '')}:</strong> ${esc(c.hint || c.detail || '')}</span>`,
           )
           .join('')}
       </div>`
    : '';

  const paired = h.pairedExtract || null;
  const pairedHtml =
    paired && (paired.text || paired.quote)
      ? `<div style="border-left: 3px solid #000000; padding: 1px 0 1px 9px; margin: 2px 0 6px 0;">
           ${paired.heading ? `<div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px; color: #000000;">${esc(paired.heading)}</div>` : ''}
           <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.5pt; line-height: 1.38;">${esc(paired.text || paired.quote)}</div>
           ${paired.attribution ? `<div data-caption="true" style="font-size: 8.4pt; font-weight: 700; font-style: italic; margin-top: 2px; color: #000000;">${esc(paired.attribution)}</div>` : ''}
         </div>`
      : '';

  const pairedVoices = Array.isArray(h.pairedVoices) && h.pairedVoices.length > 0 ? h.pairedVoices : null;
  const pairedVoicesHtml = pairedVoices
    ? `<div style="margin-bottom: 4px; border-top: 1.2px solid #000000; padding-top: 4px;">
         ${h.pairedHeading ? `<div class="core-step-head">${esc(h.pairedHeading)}</div>` : ''}
         <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
           ${pairedVoices
             .map(
               (pv, pvIdx) => `
             <div style="${pvIdx === 0 ? 'border-right: 1.1px solid #000000; padding-right: 10px;' : ''}">
               <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px;">${esc(pv.label)}</div>
               <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.2pt; line-height: 1.32; border-left: 2.5px solid #000000; padding-left: 6px; margin-bottom: 2px;">${esc(pv.quote || pv.text || '')}</div>
               ${pv.attribution ? `<div data-caption="true" style="font-size: 8.2pt; font-weight: 700; font-style: italic; margin-bottom: 1.5px;">${esc(pv.attribution)}</div>` : ''}
               ${pv.prompt ? `<div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 800; margin-bottom: 1px;">${esc(pv.prompt)}</div>` : ''}
               ${pv.lines ? renderRuledLines(Number(pv.lines), false) : ''}
             </div>`,
             )
             .join('')}
         </div>
       </div>`
    : '';

  const forensicAudit = h.forensicAudit || null;
  const forensicHtml = forensicAudit
    ? `<div style="margin-bottom: 4px; border-top: 1.2px solid #000000; padding-top: 4px;">
         <div class="core-step-head">${esc(forensicAudit.heading || 'Step 2 • Forensic Evidence Audit')}</div>
         <table class="core-table">
           <tbody>
             ${(forensicAudit.rows || [])
               .map(
                 (rw) => `
               <tr>
                 <td style="width: 62mm; font-weight: 900; font-size: 9.0pt;">
                   <div>${esc(rw.clue)}</div>
                   <div style="font-weight: 600; font-size: 9.0pt; line-height: 1.2;">${esc(rw.prompt || "")}</div>
                 </td>
                 <td class="line-cell">${renderRuledLines(Number(rw.lines) || 2, false)}</td>
               </tr>`,
               )
               .join('')}
           </tbody>
         </table>
       </div>`
    : '';

  const partnerHtml = h.partnerCheck
    ? `<div data-pupil-text="true" class="core-pupil-copy" style="border-left: 3px solid #000000; padding: 2px 8px; font-weight: 700; margin-bottom: 5px;">
         ${esc(h.partnerCheck)}
       </div>`
    : '';

  const closingQ = h.closingQuestion || h.verdictPrompt || '';

  return `
    <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 3px;">
        <div style="flex: 1; min-width: 0;">
          <div class="core-step-head">${esc(h.stepHeading || 'Step 1 • Annotate the Source Directly in the Open Margins')}</div>
          <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700;">
            ${esc(h.annotatePrompt || 'Circle 3–4 key details and draw arrows into the blank white margins left and right to explain what each reveals:')}
          </div>
          ${cuesHtml}
          <div data-pupil-text="true" style="font-size: 9.0pt; font-style: italic; line-height: 1.25; margin-top: 2px; color: #000000;">
            ${esc(h.accessNote || 'View on Class Whiteboard or scan the QR at home to inspect closely.')}
          </div>
        </div>
        ${renderCoreHomeworkQrBadge({ url: qrUrl, label: qrLabel, sizeMm: 16 })}
      </div>

      <div class="core-halo-stage" style="min-height: ${haloHeightMm}mm; grid-template-columns: 1fr minmax(88mm, ${centerWidthMm}mm) 1fr;">
        <div></div>
        <div class="core-halo-core">
          ${
            imgData
              ? `<img src="${imgData}" alt="${esc(h.imageAlt || h.caption || 'Primary source')}" style="width: auto; max-width: 100%; max-height: ${imageMaxHeightMm}mm; object-fit: contain; margin: 0 auto; display: block;">
                 ${h.caption ? `<div data-caption="true" style="font-size: 8.4pt; font-weight: 700; line-height: 1.26; text-align: center; margin-top: 3px; color: #000000;">${esc(h.caption)}</div>` : ''}`
              : `<div style="border-top: 2px solid #000000; border-bottom: 1.5px solid #000000; padding: 8px 6px; width: 100%;">
                   <div data-pupil-text="true" class="core-extract-lora">${esc(extractText)}</div>
                   ${h.attribution ? `<div data-caption="true" style="font-size: 8.4pt; font-weight: 700; font-style: italic; margin-top: 4px; color: #000000;">${esc(h.attribution)}</div>` : ''}
                 </div>`
          }
        </div>
        <div></div>
      </div>

      ${pairedHtml}
      ${pairedVoicesHtml}
      ${forensicHtml}
      ${partnerHtml}

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${h.closingStepHeading ? `<div class="core-step-head">${esc(h.closingStepHeading)}</div>` : ''}
        ${
          closingQ
            ? `<div data-pupil-text="true" style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; font-weight: 900; line-height: 1.25; color: #000000; margin-bottom: 2px;">
                 ${esc(closingQ)}
               </div>`
            : ''
        }
        ${renderRuledLines(Number(h.closingLines) || 5, false, true)}
      </div>
    </div>`;
}

function renderBottomSourceQrBlock(srcCfg, cfg, unitConfig) {
  if (!srcCfg) return '';
  const s = srcCfg;
  const qrUrl = buildCoreHomeworkQrUrl(cfg, unitConfig, s);
  const qrLabel = s.qrLabel || (s.tourId ? 'Audio Tour' : 'Source QR');
  const autoFill = s.autoFill !== false;
  const lineCount = Number(s.lines) || 4;
  const heading = s.heading || (s.tourId ? 'Audio-Tour Source Focus' : 'Primary Source Focus');
  const accessNote = s.accessNote || 'Inspect on Whiteboard or scan QR at home';
  const extractText = s.extract || (Array.isArray(s.linesText) ? s.linesText.join(' ') : '');

  const topHeaderHtml = `
    <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 3px;">
      <span style="font-size: 9.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; color: #000000;">${esc(heading)}</span>
      <span data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; font-style: italic; color: #000000;">${esc(accessNote)}</span>
    </div>`;

  return `
    <div data-bottom-source-block="true" class="core-bottom-source" style="${autoFill ? 'flex: 1; min-height: 0;' : 'flex-shrink: 0;'}">
      ${topHeaderHtml}
      <div style="display: grid; grid-template-columns: 1fr 18mm; gap: 9px; align-items: start; margin-bottom: 3px;">
        <div>
          ${
            extractText
              ? `<div style="border-left: 3px solid #000000; padding: 1px 0 1px 9px; margin-bottom: 3px;">
                   <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.4pt; line-height: 1.38;">${esc(extractText)}</div>
                   ${s.attribution ? `<div data-caption="true" style="font-size: 8.4pt; font-weight: 700; font-style: italic; margin-top: 2px; color: #000000;">${esc(s.attribution)}</div>` : ''}
                 </div>`
              : s.caption
                ? `<div data-caption="true" style="font-size: 8.6pt; font-weight: 700; font-style: italic; margin-bottom: 2px; color: #000000;">${esc(s.caption)}</div>`
                : ''
          }
          ${
            s.prompt
              ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 1px;">${s.qTag ? `<span class="open-prompt-tag">${esc(s.qTag)}</span>` : ''}${esc(s.prompt)}</div>`
              : ''
          }
        </div>
        ${renderCoreHomeworkQrBadge({ url: qrUrl, label: qrLabel, sizeMm: 15.5 })}
      </div>
      ${renderRuledLines(lineCount, false, autoFill)}
    </div>`;
}

// Reusable Block 3: Open-Canvas Step 2 Prompt Bank (Q1, Q2, Q3) + Full-Width 8.5mm Q-Margin Canvas
function renderOpenCanvasPromptBank(bankCfg, cfg, unitConfig) {
  const b = bankCfg || {};
  const heading = b.heading || 'Step 2 • Written Questions';
  const accessNote = b.accessNote || '';
  const pairedVoices = Array.isArray(b.pairedVoices) ? b.pairedVoices : [];
  const extractObj = b.extract && b.extract.text ? b.extract : null;
  const sourceNote = !extractObj && b.sourceNote ? String(b.sourceNote) : '';
  const prompts = Array.isArray(b.prompts) ? b.prompts : [];
  const initialRows = Number(b.initialRows) || 5;
  const canvasLegendLeft = b.canvasLegendLeft || 'Q';

  const qrCfg = b.qr || null;
  const qrUrl = qrCfg ? (qrCfg.url || buildCoreHomeworkQrUrl(cfg, unitConfig, qrCfg)) : '';
  const qrLabel = qrCfg ? (qrCfg.qrLabel || (qrCfg.tourId ? 'Audio Tour' : 'Source QR')) : '';

  const pairedVoicesHtml = pairedVoices.length
    ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 4px;">
         ${pairedVoices
           .slice(0, 2)
           .map(
             (v) => `
           <div style="border-left: 2.5px solid #000000; padding-left: 7px;">
             <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; color: #000000;">${esc(v.label || '')}</div>
             <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.0pt; line-height: 1.3; color: #000000;">${esc(v.quote || '')}</div>
           </div>`,
           )
           .join('')}
       </div>`
    : '';

  const extractHtml = extractObj
    ? `<div style="border-left: 3px solid #000000; padding: 1px 0 1px 8px; margin-bottom: 4px;">
         <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.3pt; line-height: 1.35;">${esc(extractObj.text)}</div>
         ${extractObj.attribution ? `<div data-caption="true" style="font-size: 8.3pt; font-weight: 700; font-style: italic; margin-top: 1px; color: #000000;">${esc(extractObj.attribution)}</div>` : ''}
       </div>`
    : sourceNote
      ? `<div data-caption="true" style="font-size: 8.6pt; font-weight: 700; font-style: italic; margin-bottom: 3px; color: #000000;">${esc(sourceNote)}</div>`
      : '';

  const promptsListHtml = prompts
    .map(
      (p) => `
      <div data-pupil-text="true" class="core-pupil-copy" style="font-size: 9.0pt; line-height: 1.3; margin-bottom: 3px;">
        <span class="open-prompt-tag">${esc(p.tag || '')}</span>${p.title ? `<strong>${esc(p.title)}:</strong> ` : ''}${esc(p.text || '')}
      </div>`,
    )
    .join('');

  const promptsAreaHtml = qrCfg
    ? `<div style="display: grid; grid-template-columns: 1fr 18mm; gap: 9px; align-items: start;">
         <div>${extractHtml}${promptsListHtml}</div>
         ${renderCoreHomeworkQrBadge({ url: qrUrl, label: qrLabel, sizeMm: 15.5 })}
       </div>`
    : `<div>${extractHtml}${promptsListHtml}</div>`;

  const rowsHtml = Array.from({ length: initialRows })
    .map(
      () => `
      <div class="open-canvas-row">
        <div class="open-canvas-step-cell"></div>
        <div class="open-canvas-line-cell"></div>
      </div>`,
    )
    .join('');

  return `
    <div style="border-top: 2px solid #000000; padding-top: 4px; margin-top: 4px; margin-bottom: 4px; flex-shrink: 0;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 3px;">
        <span style="font-size: 9.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; color: #000000;">${esc(heading)}</span>
        ${accessNote ? `<span data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; font-style: italic; color: #000000;">${esc(accessNote)}</span>` : ''}
      </div>
      ${pairedVoicesHtml}
      ${promptsAreaHtml}
    </div>
    <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
      <div class="open-canvas-legend">
        <div class="open-canvas-legend-step">${esc(canvasLegendLeft)}</div>
        <div class="open-canvas-legend-body"></div>
      </div>
      <div class="open-canvas-stack" data-auto-fill-margin-rows="true">
        ${rowsHtml}
      </div>
    </div>`;
}

// ============================================================================
// CORE CONTENT-LED TASK BODY RENDERERS (ALL 8 MONOCHROME FAMILIES + HOOK)
// ============================================================================
function renderCoreTaskBody(cfg, unitConfig) {
  const r = cfg.recto || {};
  const arch = r.archetype;

  // Optional custom Step 1 escape hatch if a future unit supplies bespoke non-box graphics
  if (typeof unitConfig.customTaskBody === 'function') {
    const customHtml = unitConfig.customTaskBody(cfg, r, {
      renderRuledLines,
      renderTransferFooter: (lines, allowAutoFill = true) => renderCoreTransferFooter(r, cfg, unitConfig, lines, allowAutoFill),
      renderCentrepieceSourceHalo: (hCfg) => renderCentrepieceSourceHalo(hCfg || r, cfg, unitConfig),
      renderBottomSourceQrBlock: (sCfg) => renderBottomSourceQrBlock(sCfg || r.bottomSource, cfg, unitConfig),
      renderOpenCanvasPromptBank: (bankCfg) => renderOpenCanvasPromptBank(bankCfg, cfg, unitConfig),
      renderCoreHomeworkQrBadge,
      buildCoreHomeworkQrUrl: (sCfg) => buildCoreHomeworkQrUrl(cfg, unitConfig, sCfg),
    });
    if (customHtml) return customHtml;
  }

  // Reusable Block 1: Centrepiece Painting / Primary Source Annotation Halo
  if (arch === 'centrepiece_source_halo') {
    return renderCentrepieceSourceHalo(r, cfg, unitConfig);
  }

  // Reusable Family 8: Declarative Labelled Sketch Canvas (Physical Mechanisms Only) + Step 2 Written Questions
  if (arch === 'labelled_sketch_canvas') {
    const labels = Array.isArray(r.sketchLabels) ? r.sketchLabels : [];
    const qs = Array.isArray(r.questions) ? r.questions : [];
    const bs = r.bottomSource || null;
    const prompts = qs.map((q, idx) => ({
      tag: q.tag || `Q${idx + 1}`,
      title: q.title || '',
      text: q.prompt || q.text || '',
    }));
    if (bs && bs.prompt) {
      prompts.push({
        tag: bs.qTag || `Q${prompts.length + 1}`,
        title: bs.title || bs.heading || 'Primary Source Focus',
        text: bs.prompt,
      });
    }
    const sketchH = Number(r.sketchHeightMm) || 68;
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Labelled Mechanism Sketch')}</div>
        ${r.sketchPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.sketchPrompt)}</div>` : ''}
        ${
          labels.length
            ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 4px; display: flex; flex-wrap: wrap; gap: 3px 12px;">
                 <span>Include &amp; Label:</span>
                 ${labels.map((lb) => `<span>&#9744; ${esc(lb)}</span>`).join('')}
               </div>`
            : ''
        }
        <div style="border: 1.3px solid #000000; height: ${sketchH}mm; width: 100%; background: #ffffff;"></div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: r.step2Heading || 'Step 2 • Written Questions',
        accessNote: bs ? bs.accessNote || 'Inspect source on Whiteboard or scan QR' : r.accessNote || '',
        extract: bs && bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        sourceNote: bs && !bs.extract && bs.caption ? bs.caption : '',
        prompts,
        qr: bs ? { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel } : null,
        canvasLegendLeft: 'Q',
        initialRows: 5,
      })}`;
  }

  const parseTitledPrompt = (rawText, fallbackTitle) => {
    const clean = String(rawText || '').trim();
    const idx = clean.indexOf(':');
    if (idx > 0 && idx <= 48) {
      return { title: clean.slice(0, idx).trim(), text: clean.slice(idx + 1).trim() };
    }
    return { title: fallbackTitle, text: clean };
  };

  // Family 1: Open White-Canvas Causation Web ("Less is More" — 3 or 4 anchors, wide annotation space)
  if (arch === 'chronological_causal_web') {
    const milestones = r.milestones || (r.bands || []).map((b) => b.band) || [];
    const prompt = r.canvasPrompt || 'Make notes around these three turning points and draw arrows showing how one linked to—and caused—another:';
    const isFour = milestones.length >= 4;
    const hasBottom = Boolean(r.bottomSource);
    const nodeCoords = isFour
      ? [
          { left: '2%', top: '3mm' },
          { left: '46%', top: hasBottom ? '18mm' : '26mm' },
          { left: '6%', top: hasBottom ? '34mm' : '50mm' },
          { left: '48%', top: hasBottom ? '49mm' : '72mm' },
        ]
      : [
          { left: '4%', top: hasBottom ? '4mm' : '8mm' },
          { left: '32%', top: hasBottom ? '24mm' : '38mm' },
          { left: '54%', top: hasBottom ? '44mm' : '68mm' },
        ];
    const webHeight = hasBottom ? '62mm' : '94mm';
    const webBlockHtml = `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Open Causation Web (Annotate Around & Link With Your Own Arrows)')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 4px;">${esc(prompt)}</div>
        <div style="position: relative; height: ${webHeight}; width: 100%; margin: 2px 0;">
          ${milestones
            .slice(0, isFour ? 4 : 3)
            .map((m, idx) => {
              const pos = nodeCoords[idx] || { left: `${idx * 25}%`, top: `${idx * 22}mm` };
              const title = typeof m === 'string' ? m : m.title || m.period || m.band || '';
              return `
                <div data-pupil-text="true" style="position: absolute; left: ${pos.left}; top: ${pos.top}; max-width: 44%; border-bottom: 1.5px solid #000000; background: transparent; padding: 0 2px 2px 0; font-size: 9.4pt; font-weight: 900; line-height: 1.24; color: #000000;">
                  ${esc(title)}
                </div>`;
            })
            .join('')}
        </div>
      </div>`;

    if (hasBottom) {
      const bs = r.bottomSource;
      const prompts = [];
      const cfRaw = r.counterfactual || r.counterfactualPrompt || '';
      if (cfRaw) {
        const cfParsed = parseTitledPrompt(cfRaw, 'Counterfactual Check');
        prompts.push({ tag: `Q${prompts.length + 1}`, title: cfParsed.title, text: cfParsed.text });
      }
      if (r.verdictPrompt) {
        const vParsed = parseTitledPrompt(r.verdictPrompt, 'My Core Argument');
        prompts.push({ tag: `Q${prompts.length + 1}`, title: vParsed.title, text: vParsed.text });
      }
      if (bs.prompt) {
        prompts.push({
          tag: `Q${prompts.length + 1}`,
          title: String(bs.heading || 'Primary Source Focus').replace(/^Step\s+\d+\s*[•·\-–—]\s*/i, ''),
          text: bs.prompt,
        });
      }
      const extractText = bs.extract || (Array.isArray(bs.linesText) ? bs.linesText.join(' ') : '');
      return `
        ${webBlockHtml}
        ${renderOpenCanvasPromptBank({
          heading: 'Step 2 • Written Questions',
          accessNote: bs.accessNote || 'Inspect source on Whiteboard or scan QR',
          extract: extractText ? { text: extractText, attribution: bs.attribution } : null,
          sourceNote: !extractText && bs.caption ? bs.caption : '',
          prompts,
          qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
          canvasLegendLeft: 'Q',
          initialRows: 5,
        })}`;
    }

    return `
      ${webBlockHtml}
      <div style="margin-bottom: 4px;">
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 1px;">${esc(r.counterfactual || r.counterfactualPrompt || '')}</div>
        ${renderRuledLines(Number(r.counterfactualLines) || 2, false)}
      </div>
      ${renderCoreTransferFooter(r, cfg, unitConfig, 2, true)}`;
  }

  // Family 2: Borderless Map + Unboxed Leg Lines + Full-Width Primary Record
  if (arch === 'map_and_source') {
    const mt = r.mapTask || {};
    const boxes = mt.boxes || [];
    const st = r.sourceTask || {};
    const extractText = st.extract || (st.lines ? st.lines.map((ln) => ln.text).join(' ') : '');
    const mapSvgHtml = typeof unitConfig.mapRenderer === 'function' ? unitConfig.mapRenderer(cfg, mt) : '';

    return `
      <div style="margin-bottom: 6px;">
        <div class="core-step-head">${esc(mt.prompt || 'Step 1 • Trace Each Route & Note Key Evidence')}</div>
        <div style="display: grid; grid-template-columns: 108mm 1fr; gap: 10px; align-items: start;">
          <div>${mapSvgHtml}</div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${boxes
              .map(
                (bx) => `
              <div>
                <div data-pupil-text="true" style="font-size: 9.2pt; font-weight: 900; color: #000000;">${esc(bx.leg)}</div>
                ${bx.placeholder ? `<div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 600;">${esc(bx.placeholder)}</div>` : ''}
                ${renderRuledLines(Number(bx.lines || mt.legLines) || 2, false)}
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      ${
        extractText || st.attribution || st.marginPrompt
          ? `<div style="margin-bottom: 4px;">
        <div class="core-step-head">Step 2 &bull; ${esc(st.badge || 'Primary Record')}</div>
        ${st.attribution ? `<div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; margin-bottom: 4px;">${esc(st.attribution)}</div>` : ''}
        <div style="border-left: 3.5px solid #000000; padding: 2px 0 2px 10px; margin-bottom: 6px;">
          <div data-pupil-text="true" class="core-extract-lora">${esc(extractText)}</div>
          ${st.attributionFooter ? `<div data-caption="true" style="font-size: 8.4pt; font-weight: 700; font-style: italic; margin-top: 3px;">${esc(st.attributionFooter)}</div>` : ''}
        </div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 1px;">${esc(st.marginPrompt || '')}</div>
        ${renderRuledLines(3, false)}
      </div>`
          : ''
      }
      ${renderCoreTransferFooter(r, cfg, unitConfig, 2, !r.bottomSource)}
      ${r.bottomSource ? renderBottomSourceQrBlock(r.bottomSource, cfg, unitConfig) : ''}`;
  }

  // Family 3: Historians' Debate (`9.6pt` Lora Extracts + Solid Closed Audit Table)
  if (arch === 'historian_extract_audit') {
    const ex = r.extracts || [];
    const auditRows = r.auditRows || [];
    const fb = r.factorBar || {};
    const colHeaders = Array.isArray(r.colHeaders) && r.colHeaders.length >= 3
      ? r.colHeaders
      : ['Audit Lens', 'Lowell Ragatz (1928)', 'Hilary Beckles (2004)'];
    const hasFactorBar = Boolean(fb && (fb.prompt || (Array.isArray(fb.options) && fb.options.length)));
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 6px;">
        ${ex
          .map(
            (item) => `
          <div style="border-top: 2.5px solid #000000; padding-top: 4px;">
            <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(item.label)}</div>
            <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; border-bottom: 0.9px solid #000000; padding-bottom: 2px; margin-bottom: 4px;">${esc(item.author || item.citation || "")}</div>
            <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.5pt; line-height: 1.38;">${esc(item.text || item.quote || '')}</div>
          </div>`,
          )
          .join('')}
      </div>
      <div style="margin-bottom: 5px;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Audit Both Historians Against Your Notes')}</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 32mm;">${esc(colHeaders[0])}</th>
              <th>${esc(colHeaders[1])}</th>
              <th>${esc(colHeaders[2])}</th>
            </tr>
          </thead>
          <tbody>
            ${auditRows
              .map(
                (rw) => `
              <tr>
                <td>
                  <div style="font-weight: 900; font-size: 9.1pt;">${esc(rw.dim || rw.label || rw.criterion || "")}</div>
                  <div style="font-size: 8.6pt; font-weight: 600; line-height: 1.22;">${esc(rw.prompt)}</div>
                </td>
                <td class="line-cell">${renderRuledLines(Number(rw.lines || r.auditLineRows) || (!r.bottomSource && !hasFactorBar ? 3 : 2), false)}</td>
                <td class="line-cell">${renderRuledLines(Number(rw.lines || r.auditLineRows) || (!r.bottomSource && !hasFactorBar ? 3 : 2), false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${
        hasFactorBar
          ? `<div style="margin-bottom: 3px; flex-shrink: 0;">
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800;">
          ${r.bottomSource ? '' : 'Step 2 &bull; '}${esc(fb.prompt || '')}
        </div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-top: 2px; display: flex; flex-wrap: wrap; gap: 12px;">
          ${(fb.options || []).map((opt) => `<span>&#9744; ${esc(opt)}</span>`).join('')}
        </div>
        ${!r.bottomSource && fb.lines ? renderRuledLines(Number(fb.lines), false) : ''}
      </div>`
          : ''
      }
      ${
        r.bottomSource
          ? (() => {
              const bs = r.bottomSource;
              const prompts = [];
              if (r.verdictPrompt) {
                const vParsed = parseTitledPrompt(r.verdictPrompt, 'My Core Argument');
                prompts.push({ tag: `Q${prompts.length + 1}`, title: vParsed.title, text: vParsed.text });
              } else if (hasFactorBar && fb.lines) {
                prompts.push({
                  tag: `Q${prompts.length + 1}`,
                  title: 'Explain Your Choice Above',
                  text: 'Use two concrete facts from your Lesson Notes to justify the view you ticked:',
                });
              }
              if (bs.prompt) {
                prompts.push({
                  tag: `Q${prompts.length + 1}`,
                  title: String(bs.heading || 'Primary Source Focus').replace(/^Step\s+\d+\s*[•·\-–—]\s*/i, ''),
                  text: bs.prompt,
                });
              }
              const extractText = bs.extract || (Array.isArray(bs.linesText) ? bs.linesText.join(' ') : '');
              return renderOpenCanvasPromptBank({
                heading: 'Step 2 • Written Questions',
                accessNote: bs.accessNote || 'Inspect source on Whiteboard or scan QR',
                extract: extractText ? { text: extractText, attribution: bs.attribution } : null,
                sourceNote: !extractText && bs.caption ? bs.caption : '',
                prompts,
                qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
                canvasLegendLeft: 'Q',
                initialRows: 5,
              });
            })()
          : renderCoreTransferFooter(r, cfg, unitConfig, 2, true)
      }`;
  }

  // Family 4: Dual-Track Living Graph (Full Width, ZERO Outer Box)
  if (arch === 'dual_track_living_graph') {
    const events = r.events || [];
    const contrast = r.contrastPoints || [];
    const xCols = [76, 172, 268, 364, 460];
    const yRows = [20, 44, 68, 92, 116, 140];
    const yLabels = ['10', '8', '6', '4', '2', '0'];
    const svgH = r.bottomSource ? '56mm' : '74mm';
    const graphHtml = `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 5px; gap: 6px; flex-wrap: wrap;">
          <span style="font-size: 9.2pt; font-weight: 900; text-transform: uppercase;">${esc(r.step1Heading || 'Step 1 • Dual-Track Graph (Plot Both Lines 0–10)')}</span>
          <span style="font-size: 9.0pt; font-weight: 800;">&mdash;&mdash; ${esc(r.legendLeft || 'Crown Control')} &nbsp;|&nbsp; - - - - ${esc(r.legendRight || 'Colonial Defiance')}</span>
        </div>
        <svg viewBox="0 0 500 184" style="width: 100%; height: ${svgH}; display: block;">
          ${yRows
            .map(
              (y, i) => `
            <line x1="34" y1="${y}" x2="488" y2="${y}" stroke="${i === 5 ? '#000000' : '#cbd5e1'}" stroke-width="${i === 5 ? '1.5' : '0.9'}"/>
            <text x="27" y="${y + 3.5}" text-anchor="end" font-family="Inter, sans-serif" font-size="9.2" font-weight="800" fill="#000000">${yLabels[i]}</text>`,
            )
            .join('')}
          <line x1="34" y1="12" x2="34" y2="140" stroke="#000000" stroke-width="1.5"/>
          <text x="10" y="78" text-anchor="middle" transform="rotate(-90 10 78)" font-family="Inter, sans-serif" font-size="8.4" font-weight="900" fill="#000000">${esc(r.yAxisLabel || 'INTENSITY (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const cx = xCols[idx];
              const parts = String(ev.label || '').split('\n');
              return `
              <line x1="${cx}" y1="16" x2="${cx}" y2="140" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2.5"/>
              <circle cx="${cx}" cy="140" r="2.6" fill="#000000"/>
              <text x="${cx}" y="154" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.6" font-weight="900" fill="#000000">${esc(ev.stage)}</text>
              <text x="${cx}" y="165" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.0" font-weight="700" fill="#000000">${esc(parts[0] || '')}</text>
              ${parts[1] ? `<text x="${cx}" y="176" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.0" font-weight="700" fill="#000000">${esc(parts[1])}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>`;

    if (r.bottomSource) {
      const bs = r.bottomSource;
      const prompts = contrast.map((cp, idx) => ({
        tag: `Q${idx + 1}`,
        title: String(cp.label || '').replace(/:\s*$/, ''),
        text: cp.prompt || '',
      }));
      if (bs.prompt) {
        prompts.push({
          tag: `Q${prompts.length + 1}`,
          title: String(bs.heading || 'Primary Source Focus').replace(/^Step\s+\d+\s*[•·\-–—]\s*/i, ''),
          text: bs.prompt,
        });
      }
      const extractText = bs.extract || (Array.isArray(bs.linesText) ? bs.linesText.join(' ') : '');
      return `
        ${graphHtml}
        ${renderOpenCanvasPromptBank({
          heading: 'Step 2 • Written Questions',
          accessNote: bs.accessNote || 'Inspect source on Whiteboard or scan QR',
          extract: extractText ? { text: extractText, attribution: bs.attribution } : null,
          sourceNote: !extractText && bs.caption ? bs.caption : '',
          prompts,
          qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
          canvasLegendLeft: 'Q',
          initialRows: 6,
        })}`;
    }

    return `
      ${graphHtml}
      ${
        contrast.length
          ? `<div style="margin-bottom: 4px;">
        <div class="core-step-head">${esc(r.step2Heading || 'Step 2 • Turning-Point Contrast & Evidence Selection')}</div>
        ${contrast
          .map(
            (cp) => `
          <div style="margin-bottom: 4px;">
            <div data-pupil-text="true" class="core-pupil-copy"><strong>${esc(cp.label)}</strong> ${esc(cp.prompt)}</div>
            ${renderRuledLines(Number(cp.lines) || 2, false)}
          </div>`,
          )
          .join('')}
      </div>`
          : ''
      }
      ${renderCoreTransferFooter(r, cfg, unitConfig, 2, true)}`;
  }

  // Family 5: Tidy Paradox Matrix + Unboxed Zero-Spoiler 2-Column Weighing OR Map Panel
  if (arch === 'paradox_comparison_matrix') {
    const cols = r.columns || ['Group', 'Claimed Principle', 'Lived Reality'];
    const rows = r.rows || [];
    const sides = r.debateSides || [];
    const mapCfg = r.mapPanel || null;
    const matrixRows = Number(r.matrixLineRows) || 4;
    const mapSvgHtml = mapCfg && typeof unitConfig.mapRenderer === 'function' ? unitConfig.mapRenderer(cfg, mapCfg) : '';
    return `
      <div style="margin-bottom: 5px;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • The 1776 Liberty Paradox Matrix (Compare Claims vs Reality From Your Notes)')}</div>
        <table class="core-table">
          <thead>
            <tr>
              ${cols.map((c, idx) => `<th style="${idx === 0 ? 'width: 34mm;' : ''}">${esc(c)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (rw) => `
              <tr>
                <td style="font-weight: 900;">${esc(rw.label)}</td>
                <td class="${rw.c1 ? '' : 'line-cell'}" style="${rw.c1 ? 'font-weight: 700;' : ''}">
                  ${rw.c1 ? esc(rw.c1) : renderRuledLines(matrixRows, false)}
                </td>
                <td class="${rw.c2 ? '' : 'line-cell'}" style="${rw.c2 ? 'font-weight: 700;' : ''}">
                  ${rw.c2 ? esc(rw.c2) : renderRuledLines(matrixRows, false)}
                </td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${
        mapCfg && mapSvgHtml
          ? `<div style="margin-bottom: 4px;">
               <div class="core-step-head">${esc(mapCfg.heading || 'Step 2 • Trace Europe Under Napoleon (1804–1815)')}</div>
               <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; align-items: start;">
                 <div>
                   ${mapSvgHtml}
                   ${mapCfg.caption ? `<div data-caption="true" style="font-size: 8.2pt; font-weight: 700; line-height: 1.22; margin-top: 2px; color: #000000;">${esc(mapCfg.caption)}</div>` : ''}
                 </div>
                 <div>
                   <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-bottom: 1px;">${esc(mapCfg.prompt || '')}</div>
                   ${renderRuledLines(Number(mapCfg.lines) || 4, false)}
                 </div>
               </div>
             </div>
             ${renderCoreTransferFooter(r, cfg, unitConfig, 2, !r.bottomSource)}
             ${r.bottomSource ? renderBottomSourceQrBlock(r.bottomSource, cfg, unitConfig) : ''}`
          : sides.length && r.bottomSource
            ? (() => {
                const bs = r.bottomSource;
                const prompts = sides.map((sd, idx) => ({
                  tag: `Q${idx + 1}`,
                  title: sd.heading || `Side ${idx + 1}`,
                  text: sd.prompt || '',
                }));
                if (bs.prompt) {
                  prompts.push({
                    tag: `Q${prompts.length + 1}`,
                    title: String(bs.heading || 'Primary Source Focus').replace(/^Step\s+\d+\s*[•·\-–—]\s*/i, ''),
                    text: bs.prompt,
                  });
                }
                const extractText = bs.extract || (Array.isArray(bs.linesText) ? bs.linesText.join(' ') : '');
                return renderOpenCanvasPromptBank({
                  heading: 'Step 2 • Written Questions',
                  accessNote: bs.accessNote || 'Inspect source on Whiteboard or scan QR',
                  extract: extractText ? { text: extractText, attribution: bs.attribution } : null,
                  sourceNote: !extractText && bs.caption ? bs.caption : '',
                  prompts,
                  qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
                  canvasLegendLeft: 'Q',
                  initialRows: 5,
                });
              })()
            : sides.length
              ? `<div style="margin-bottom: 4px;">
        <div class="core-step-head">${esc(r.step2Heading || 'Step 2 • Weigh Why Britain Lost: French Naval Power vs Patriot Endurance')}</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          ${sides
            .map(
              (sd, sIdx) => `
            <div style="${sIdx === 0 ? 'border-right: 1.1px solid #000000; padding-right: 12px;' : ''}">
              <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 900;">${esc(sd.heading)}</div>
              <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 1px;">${esc(sd.prompt)}</div>
              ${renderRuledLines(Number(sd.lines || r.debateLines) || 6, false)}
            </div>`,
            )
            .join('')}
        </div>
      </div>
      ${renderCoreTransferFooter(r, cfg, unitConfig, 2, !r.bottomSource)}
      ${r.bottomSource ? renderBottomSourceQrBlock(r.bottomSource, cfg, unitConfig) : ''}`
              : `${renderCoreTransferFooter(r, cfg, unitConfig, 2, !r.bottomSource)}
      ${r.bottomSource ? renderBottomSourceQrBlock(r.bottomSource, cfg, unitConfig) : ''}`
      }`;
  }

  // Family 6: Borderless 3-Arena Interaction Map (Zero Spoilers, Open Unboxed Notes Below)
  if (arch === 'three_arena_interaction_map') {
    const arenas = r.arenas || [];
    const arenaRows = r.arenaRows || [];
    const a1 = (arenas[0] && arenas[0].title) || 'Caribbean Revolt';
    const a2 = (arenas[1] && arenas[1].title) || 'British Public Campaigns';
    const a3 = (arenas[2] && arenas[2].title) || 'Westminster Parliament';
    const centreTitle = r.centreTitle || '25 MARCH 1807 ACT';
    const centreSub = r.centreSub || 'Slave Trade Abolished';
    const svgH = r.bottomSource ? '50mm' : '66mm';
    const spiderHtml = `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Three Arenas Spidergram (Make Notes & Link Each Branch to the 1807 Act)')}</div>
        <svg viewBox="0 0 500 182" style="width: 100%; height: ${svgH}; display: block;">
          <rect x="160" y="70" width="180" height="38" rx="4" fill="#000000"/>
          <text x="250" y="86" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.2" font-weight="900" fill="#ffffff">${esc(centreTitle)}</text>
          <text x="250" y="99" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.0" font-weight="700" fill="#ffffff">${esc(centreSub)}</text>

          <text x="90" y="24" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.6" font-weight="900" fill="#000000">1. ${esc(a1)}</text>
          <line x1="16" y1="29" x2="164" y2="29" stroke="#000000" stroke-width="1.3"/>

          <text x="408" y="24" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.6" font-weight="900" fill="#000000">2. ${esc(a2)}</text>
          <line x1="324" y1="29" x2="492" y2="29" stroke="#000000" stroke-width="1.3"/>

          <text x="250" y="164" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.6" font-weight="900" fill="#000000">3. ${esc(a3)}</text>
          <line x1="154" y1="169" x2="346" y2="169" stroke="#000000" stroke-width="1.3"/>

          <line x1="142" y1="34" x2="186" y2="70" stroke="#000000" stroke-width="1.5"/>
          <line x1="358" y1="34" x2="314" y2="70" stroke="#000000" stroke-width="1.5"/>
          <line x1="250" y1="148" x2="250" y2="108" stroke="#000000" stroke-width="1.5"/>
          <line x1="172" y1="22" x2="316" y2="22" stroke="#000000" stroke-width="1.0" stroke-dasharray="3.5 3"/>
        </svg>
      </div>`;

    if (r.bottomSource) {
      const bs = r.bottomSource;
      const prompts = arenaRows.map((rw, idx) => ({
        tag: `Q${idx + 1}`,
        title: rw.label || rw.arena || rw.title || `Arena ${idx + 1}`,
        text: rw.prompt || '',
      }));
      if (bs.prompt) {
        prompts.push({
          tag: `Q${prompts.length + 1}`,
          title: String(bs.heading || 'Primary Source Focus').replace(/^Step\s+\d+\s*[•·\-–—]\s*/i, ''),
          text: bs.prompt,
        });
      }
      const extractText = bs.extract || (Array.isArray(bs.linesText) ? bs.linesText.join(' ') : '');
      return `
        ${spiderHtml}
        ${renderOpenCanvasPromptBank({
          heading: 'Step 2 • Written Questions',
          accessNote: bs.accessNote || 'Inspect source on Whiteboard or scan QR',
          extract: extractText ? { text: extractText, attribution: bs.attribution } : null,
          sourceNote: !extractText && bs.caption ? bs.caption : '',
          prompts,
          qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
          canvasLegendLeft: 'Q',
          initialRows: 6,
        })}`;
    }

    return `
      ${spiderHtml}
      <div style="margin-bottom: 4px;">
        <div class="core-step-head">${esc(r.step2Heading || 'Step 2 • Prove How Each Arena Triggered Change From Your Lesson Notes')}</div>
        ${arenaRows
          .map(
            (rw) => `
          <div style="margin-bottom: 3px;">
            <div data-pupil-text="true" class="core-pupil-copy"><strong>${esc(rw.label || rw.arena || rw.title || '')}:</strong> ${esc(rw.prompt)}</div>
            ${renderRuledLines(Number(rw.lines) || 2, false)}
          </div>`,
          )
          .join('')}
      </div>
      ${renderCoreTransferFooter(r, cfg, unitConfig, 2, true)}`;
  }

  // Family 7: Unboxed Myth Refutation + Zero-Spoiler Agency Sort
  const myths = r.myths || [];
  const sort = r.agencySort || {};
  const verbs = r.precisionVerbs || ['forced', 'accelerated', 'delayed', 'protected'];
  const showAgencySort = !r.hideAgencySort;
  if (!showAgencySort && r.bottomSource) {
    const bs = r.bottomSource;
    const prompts = myths.map((m, idx) => ({
      tag: `Q${idx + 1}`,
      title: `Refute Myth ${idx + 1}`,
      text: `${String(m.myth || '').replace(/^Myth\s*\d+\s*:\s*/i, '')} — give exact dates & names from your Lesson Notes:`,
    }));
    if (bs.prompt) {
      prompts.push({
        tag: `Q${prompts.length + 1}`,
        title: String(bs.heading || 'Primary Source Focus').replace(/^Step\s+\d+\s*[•·\-–—]\s*/i, ''),
        text: bs.prompt,
      });
    }
    const extractText = bs.extract || (Array.isArray(bs.linesText) ? bs.linesText.join(' ') : '');
    return `
      ${renderOpenCanvasPromptBank({
        heading: 'Steps 1 & 2 • Myth Refutation & Source Prompt Bank',
        accessNote: bs.accessNote || 'Inspect diagram on Whiteboard or scan QR',
        extract: extractText ? { text: extractText, attribution: bs.attribution } : null,
        sourceNote: !extractText && bs.caption ? bs.caption : '',
        prompts,
        qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
        canvasLegendLeft: 'Q',
        initialRows: 10,
      })}`;
  }
  return `
    <div style="margin-bottom: 5px;">
      <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Refute Three Public Myths With Evidence From Your Notes')}</div>
      ${myths
        .map(
          (m) => `
        <div style="margin-bottom: 4px;">
          <div data-pupil-text="true" style="font-size: 9.3pt; font-weight: 900; line-height: 1.26;">${esc(m.myth)}</div>
          ${renderRuledLines(Number(m.lines || r.mythLines) || 2, false)}
        </div>`,
        )
        .join('')}
    </div>
    ${
      showAgencySort
        ? `<div style="margin-bottom: 4px;">
      <div class="core-step-head">${esc(r.step2Heading || 'Step 2 • Weigh Pressures: Below vs Westminster')}</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div style="border-right: 1.1px solid #000000; padding-right: 12px;">
          <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 900;">${esc(sort.belowLabel || 'Pressure From Below')}</div>
          <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 1px;">${esc(sort.belowPrompt || 'Evidence from your notes:')}</div>
          ${renderRuledLines(3, false)}
        </div>
        <div>
          <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 900;">${esc(sort.aboveLabel || 'Action From Above')}</div>
          <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 1px;">${esc(sort.abovePrompt || 'Evidence from your notes:')}</div>
          ${renderRuledLines(3, false)}
        </div>
      </div>
      <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 800; margin-top: 5px; display: flex; flex-wrap: nowrap; gap: 7px; align-items: baseline; white-space: nowrap;">
        <span>${esc(r.precisionPrefix || 'Precision Verb: Enslaved resistance')}</span>
        ${verbs.map((v) => `<span>&#9744; <em>${esc(v)}</em></span>`).join('')}
        <span>${esc(r.precisionSuffix || 'Parliament’s timetable.')}</span>
      </div>
    </div>`
        : ''
    }
    ${renderCoreTransferFooter(r, cfg, unitConfig, 2, !r.bottomSource)}
    ${r.bottomSource ? renderBottomSourceQrBlock(r.bottomSource, cfg, unitConfig) : ''}`;
}

function renderCoreTaskRectoPage(cfg, unitConfig) {
  const pageNum = cfg.basePage + 1;
  const r = cfg.recto || {};
  return `
  <div class="page page-container recto-page" id="page-${pageNum}" data-core-ks3-engine="v2">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div class="wb-header-bar">
        <div style="flex: 1;">
          <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; ${esc(String(r.kicker || 'History Task').replace(/^Enquiry\s+\d+\s*[•·\-–—]\s*/i, ''))}</div>
          <h2 class="wb-h1" style="font-size: 12.6pt;">${esc(r.title || cfg.title)}</h2>
          ${r.cornellBridge ? `<div data-pupil-text="true" class="core-pupil-copy" style="margin-top: 2px;"><strong>From Your Notes (p. ${cfg.basePage}):</strong> ${esc(r.cornellBridge)}</div>` : ''}
        </div>
        <div class="wb-pill-box">Notes p. ${cfg.basePage} &rarr; Task p. ${pageNum}</div>
      </div>
      <div data-recto-body="true" style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${renderCoreTaskBody(cfg, unitConfig)}
      </div>
      ${renderCoreFooterStrip(pageNum, `Enquiry ${cfg.lessonNum}: Keep Page ${cfg.basePage} open beside this task.`, unitConfig.totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// FULL-COLOUR CONTRASTING ARTWORKS CENTREFOLD SPREAD (OPEN LAYOUT, >= 9.0pt)
// ============================================================================
function renderCoreCentrefoldSpread(cf, totalPages, unitId) {
  const renderSide = (sideCfg, isRight) => {
    const imgData = getBase64Image(sideCfg.imagePath, unitId);
    const qrSvg = generateQrSvg(`${HUB_BASE}/?unit=${unitId}&lesson=${sideCfg.lessonNum}&tour=${sideCfg.tourId}`, 68);
    const pageClass = isRight ? 'recto-page' : 'verso-page';
    const sideLabel = isRight ? 'Right' : 'Left';

    return `
    <div class="page page-container ${pageClass}" id="page-${sideCfg.pageNum}" data-core-ks3-engine="v2">
      <div class="page-body-full" style="justify-content: flex-start;">
        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
          <div class="wb-header-bar">
            <div style="flex: 1;">
              <div class="wb-kicker">${esc(sideCfg.kicker)}</div>
              <h2 class="wb-h1" style="font-size: 12.6pt;">${esc(sideCfg.heading)}</h2>
            </div>
            <div class="wb-pill-box">Centrefold &bull; p. ${sideCfg.pageNum}</div>
          </div>

          <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 10px; margin-bottom: 6px; align-items: stretch;">
            <div style="display: flex; flex-direction: column; justify-content: space-between;">
              <img src="${imgData}" alt="${esc(sideCfg.imageAlt)}" style="width: auto; max-width: 100%; height: 81mm; object-fit: contain; margin: 0 auto; display: block;">
              <div data-caption="true" style="font-size: 8.4pt; font-weight: 700; line-height: 1.25; border-top: 0.9px solid #000000; padding-top: 3px; margin-top: 3px;">
                ${sideCfg.captionHtml}
              </div>
            </div>

            <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px; border-left: 1.1px solid #000000; padding-left: 9px;">
              <div>
                <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2px; margin-bottom: 4px;">
                  1. LOOK &bull; Circle &amp; Label 3 Clues
                </div>
                <div data-pupil-text="true" class="core-pupil-copy" style="font-size: 9.0pt; line-height: 1.32;">
                  ${sideCfg.clues.map((c) => `<div style="margin-bottom: 3px;">&#9711; <strong>${esc(c.title)}:</strong> ${esc(c.detail)}</div>`).join('')}
                </div>
              </div>

              <div style="border-top: 0.9px solid #000000; padding-top: 5px; display: flex; gap: 8px; align-items: center;">
                <div style="width: 17mm; height: 17mm; flex-shrink: 0;">${qrSvg}</div>
                <div data-pupil-text="true" style="font-size: 9.0pt; line-height: 1.28;">
                  <div style="font-weight: 900; text-transform: uppercase;">2. LISTEN &bull; Audio Tour ${esc(sideCfg.tourLabel)}</div>
                  <div style="font-weight: 700;">Play on Whiteboard or scan at home</div>
                  <div>Opens <em>${esc(sideCfg.tourShortTitle)}</em>.</div>
                </div>
              </div>

              <div style="border-top: 0.9px solid #000000; padding-top: 5px; font-size: 9.0pt; line-height: 1.3;" data-pupil-text="true">
                <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">${esc(sideCfg.contextHeading)}:</div>
                <div>${sideCfg.contextHtml}</div>
              </div>
            </div>
          </div>

          <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
            <div data-pupil-text="true" style="font-size: 9.2pt; font-weight: 900; margin-bottom: 1px;">${esc(sideCfg.prompt1)}</div>
            ${renderRuledLines(8, false, false)}
            <div data-pupil-text="true" style="font-size: 9.2pt; font-weight: 900; margin: 5px 0 1px 0;">${esc(sideCfg.prompt2)}</div>
            ${sideCfg.prompt2Hint ? `<div data-pupil-text="true" style="font-size: 9.0pt; font-style: italic; margin-bottom: 1px;">${esc(sideCfg.prompt2Hint)}</div>` : ''}
            ${renderRuledLines(8, false, true)}
          </div>
        </div>

        <div style="margin-top: auto;">
          ${renderCoreFooterStrip(sideCfg.pageNum, sideCfg.footerQuip || `Physical Centrefold (${sideLabel})`, totalPages)}
        </div>
      </div>
    </div>`;
  };

  return renderSide(cf.left, false) + renderSide(cf.right, true);
}

function renderCoreMuseumFinalePage(col, pageNum, totalPages, unitId) {
  const deb = col.curatorDebate;
  const synthEx = col.exhibits.find((e) => e.isSynthesisExhibit) || col.exhibits[col.exhibits.length - 1];
  const ex6QrUrl = `${HUB_BASE}/?view=museum&unit=${encodeURIComponent(unitId)}&exhibit=${encodeURIComponent(synthEx.id)}`;
  const ex6QrSvg = generateQrSvg(ex6QrUrl, 58);
  const fullArchiveUrl = `${HUB_BASE}/?view=museum&unit=${encodeURIComponent(unitId)}`;
  const archiveQrSvg = generateQrSvg(fullArchiveUrl, 58);

  const ex6Clues = Array.isArray(synthEx.mysteryClues)
    ? synthEx.mysteryClues.map((c) => `${esc(c.label)}: ${esc(c.value)}`).join(' &bull; ')
    : '';

  const auditItemsHtml = col.exhibits
    .map((ex, idx) => {
      const refTag = ex.lessonLink ? ex.lessonLink.split('·')[0].trim() : `Object #${idx + 1}`;
      return `
        <div data-pupil-text="true" style="display: flex; align-items: baseline; gap: 5px; font-size: 9.0pt; line-height: 1.28; color: #000000;">
          <span style="white-space: nowrap;">&#9744; <strong>Object #${idx + 1}</strong> (${esc(refTag)}):</span>
          <span style="flex: 1; border-bottom: 0.85px solid #000000; min-width: 24mm; height: 3.4mm;"></span>
        </div>`;
    })
    .join('');

  const printDebatePrompt = String(deb.prompt || '').replace(/\bobjects above\b/gi, 'objects across this unit');

  return `
  <div class="page page-container verso-page" id="page-${pageNum}" data-core-ks3-engine="v2">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div class="wb-header-bar">
        <div style="flex: 1; min-width: 0;">
          <div class="wb-kicker">The Unexpected Museum &bull; Material Culture Finale (${esc(col.era || '')})</div>
          <h2 class="wb-h1" style="font-size: 12.6pt;">${esc(deb.title)}</h2>
          <div data-pupil-text="true" class="core-pupil-copy" style="margin-top: 2px;">${esc(printDebatePrompt)}</div>
        </div>
        <div style="width: 15mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 1.5px;">
          <div style="width: 14.5mm; height: 14.5mm; border: 1px solid #000000; padding: 1px; background: #ffffff;">${archiveQrSvg}</div>
          <div style="font-size: 5.8pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.2px; color: #000000;">Full Gallery</div>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="margin-bottom: 5px;">
          <div class="core-step-head" style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
            <span>1. Hidden History Find &mdash; Mystery Find #${Number(synthEx.tier) || 6}</span>
            <span style="font-size: 7.8pt; font-weight: 700; text-transform: none; letter-spacing: 0;">Inspect on Class Whiteboard or scan at home</span>
          </div>
          <div style="display: flex; align-items: flex-start; gap: 10px; margin-bottom: 2px;">
            <div style="width: 15mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 1.5px;">
              <div style="width: 14.5mm; height: 14.5mm; border: 1px solid #000000; padding: 1px; background: #ffffff;">${ex6QrSvg}</div>
              <div style="font-size: 5.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">Find #${Number(synthEx.tier) || 6}</div>
            </div>
            <div style="flex: 1; min-width: 0;">
              <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.4pt; line-height: 1.35; margin-bottom: 2px;">
                <strong>Mystery Clue:</strong> ${esc(synthEx.mysteryPrompt || synthEx.whyItMatters)}
              </div>
            </div>
          </div>
          ${renderRuledLines(2, false)}
        </div>

        <div style="margin-bottom: 6px;">
          <div class="core-step-head">2. My Six-Object Excavation Log (Tick &amp; Name Each Object After Examining)</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px;">
            ${auditItemsHtml}
          </div>
        </div>

        <div style="margin-bottom: 6px;">
          <div class="core-step-head">3. Settle the Historian’s Debate &mdash; Pair Two Competing Objects</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div style="border-right: 1.1px solid #000000; padding-right: 12px;">
              <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">${esc(deb.claimA.label)}</div>
              <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.0pt; font-style: italic; line-height: 1.3; margin-bottom: 3px;">&ldquo;${esc(deb.claimA.text)}&rdquo;</div>
              <div data-pupil-text="true" style="display: flex; align-items: baseline; gap: 5px; font-size: 9.0pt; font-weight: 800; margin-bottom: 1px;">
                <span>Object # &amp; Name:</span>
                <span style="flex: 1; border-bottom: 0.9px solid #000000; height: 3.4mm;"></span>
              </div>
              ${renderRuledLines(3, false)}
            </div>
            <div>
              <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">${esc(deb.claimB.label)}</div>
              <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.0pt; font-style: italic; line-height: 1.3; margin-bottom: 3px;">&ldquo;${esc(deb.claimB.text)}&rdquo;</div>
              <div data-pupil-text="true" style="display: flex; align-items: baseline; gap: 5px; font-size: 9.0pt; font-weight: 800; margin-bottom: 1px;">
                <span>Object # &amp; Name:</span>
                <span style="flex: 1; border-bottom: 0.9px solid #000000; height: 3.4mm;"></span>
              </div>
              ${renderRuledLines(3, false)}
            </div>
          </div>
        </div>

        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
          <div class="core-step-head">4. My Curator’s Exhibition Plaque &mdash; What Physical Objects Reveal</div>
          <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 1px;">
            Explain how placing your two objects side by side changes what ${esc((deb && deb.writtenRecordsTerm) || (unitId === 'first_british_empire' ? 'written charters' : 'official records'))} alone tell us (note one limit of physical evidence):
          </div>
          ${renderRuledLines(2, false, true)}
        </div>
      </div>

      <div style="margin-top: auto;">
        <div class="kew-selfcheck" data-pupil-text="true" style="border-top: none; padding-top: 4px;">
          <span>Self-Check: &#9744; Named 2+ physical objects</span>
          <span>&#9744; Explained what ${esc((deb && deb.writtenRecordsTerm) || (unitId === 'first_british_empire' ? 'charters' : 'official records'))} miss</span>
          <span>&#9744; Noted 1 evidence limit</span>
        </div>
        ${renderCoreFooterStrip(pageNum, /^The Unexpected Museum/i.test(String(col.title || '')) ? `${col.title} • Material Culture Finale.` : `${col.title} • The Unexpected Museum: Material Culture Finale.`, totalPages)}
      </div>
    </div>
  </div>`;
}

function renderCoreOpenNotesPage(pageNum, totalPages, isLeft = false) {
  const sideCls = isLeft ? 'verso-page' : 'recto-page';
  return `
  <div class="page page-container ${sideCls}" id="page-${pageNum}" data-core-ks3-engine="v2">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div class="kew-header" style="margin-bottom: 5px;">
        <div style="flex: 1; min-width: 0;">
          <div class="kew-kicker">Open Assessment, Synthesis &amp; Unit Notes</div>
          <h2 class="wb-h1" style="font-size: 13.0pt;">Extended Response &amp; Class Notes</h2>
        </div>
        <div class="kew-pill">Open Page &bull; p. ${pageNum}</div>
      </div>

      <div data-pupil-text="true" style="padding: 2px 0 6px 0; display: grid; grid-template-columns: 1.7fr 1fr; gap: 12px; font-size: 9.2pt; font-weight: 800; color: #000000;">
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <span style="white-space: nowrap;">Title / Question:</span>
          <span style="flex: 1; border-bottom: 0.9px solid #000000; height: 4mm;"></span>
        </div>
        <div style="display: flex; align-items: baseline; gap: 6px;">
          <span style="white-space: nowrap;">Date:</span>
          <span style="flex: 1; border-bottom: 0.9px solid #000000; height: 4mm;"></span>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${renderRuledLines(24, false, true)}
      </div>

      <div style="margin-top: auto;">
        ${renderCoreFooterStrip(pageNum, `Open Response & Unit Notes • Use loose A4 lined paper if you need extra space.`, totalPages)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// SHARED 2-PAGE EXTENDED ENQUIRY WRITE-UP SPREAD
// ============================================================================
function renderCoreSharedWriteUpSpread(startPage, totalPages, enquiryCount) {
  const neutralConnectives =
    'There is strong evidence that... because... &bull; Crucially, this enabled... &bull; However, a counter-argument is... &bull; Without this factor, ... &bull; Overall, the decisive driver was...';

  const pLeft = `
  <div class="page page-container verso-page" id="page-${startPage}" data-core-ks3-engine="v2">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="kew-header">
          <div style="flex: 1; min-width: 0;">
            <div class="kew-kicker">Shared Extended Enquiry Write-Up &bull; Part 1 of 2 (Teacher-Selected Enquiry)</div>
            <h2 class="wb-h1" style="font-size: 13.0pt;">Extended Enquiry Response (Evidence &amp; Argument)</h2>
          </div>
          <div class="kew-pill">Extended Write-Up &bull; p. ${startPage}</div>
        </div>

        <div data-pupil-text="true" style="padding: 3px 0 4px 0; margin-bottom: 3px; display: grid; grid-template-columns: 1.4fr 1fr; gap: 10px; font-size: 9.1pt; font-weight: 800;">
          <div>SELECTED ENQUIRY (1–${enquiryCount}): ________________________</div>
          <div>DATE: _______________________</div>
        </div>

        <div style="padding: 2px 0 3px 0; margin-bottom: 5px;">
          <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">Write-Up Question (Copy From Your Chosen Right Page or Whiteboard):</div>
          ${renderRuledLines(2, false)}
        </div>

        <div class="kew-connectives" data-pupil-text="true" style="margin-bottom: 5px;">
          <strong>Analytical Connectives:</strong> ${neutralConnectives}
        </div>

        <div class="kew-col-legend">
          <div class="kew-col-margin-hdr">Para / Plan</div>
          <div class="kew-col-body-hdr">Extended Response &bull; Clear Claim, Evidence From Notes &amp; Historical Judgement</div>
        </div>
        ${renderRuledLines(24, true, true)}
      </div>

      <div style="margin-top: auto;">
        ${renderCoreFooterStrip(startPage, `Extended Enquiry Write-Up (Part 1) • Continue your argument onto facing Page ${startPage + 1}.`, totalPages)}
      </div>
    </div>
  </div>`;

  const pRight = `
  <div class="page page-container recto-page" id="page-${startPage + 1}" data-core-ks3-engine="v2">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div class="kew-header">
          <div style="flex: 1; min-width: 0;">
            <div class="kew-kicker">Shared Extended Enquiry Write-Up &bull; Part 2 of 2 (Continued)</div>
            <h2 class="wb-h1" style="font-size: 13.0pt;">Extended Enquiry Response (Weighing Factors &amp; Verdict)</h2>
          </div>
          <div class="kew-pill">Continued &bull; p. ${startPage + 1}</div>
        </div>

        <div class="kew-col-legend">
          <div class="kew-col-margin-hdr">Para / Plan</div>
          <div class="kew-col-body-hdr">Continued Response &bull; Weighing Explanations &amp; Final Verdict</div>
        </div>
        ${renderRuledLines(28, true, true)}
      </div>

      <div style="margin-top: auto;">
        <div class="kew-selfcheck" data-pupil-text="true" style="border-top: none; padding-top: 4px;">
          <span>Self-Check: &#9744; Answered Exact Question</span>
          <span>&#9744; Specific Dates &amp; Facts</span>
          <span>&#9744; Explained Causal Links</span>
          <span>&#9744; Checked Spelling</span>
        </div>
        ${renderCoreFooterStrip(startPage + 1, `Extended Enquiry Write-Up (Part 2) • Log feedback & reading checks on Back Cover (p. ${totalPages}).`, totalPages)}
      </div>
    </div>
  </div>`;

  return pLeft + pRight;
}

function renderCoreCoverPage(configs, unitData, unitConfig, museumCol = null) {
  const cf = unitConfig.centrefold;
  const hasMuseumFinale = Boolean(museumCol && museumCol.curatorDebate);
  const hasSharedWithMuseum = Boolean(unitConfig.showSharedWriteUpWithMuseum && hasMuseumFinale);
  const writeUpPage = hasSharedWithMuseum ? unitConfig.totalPages - 4 : unitConfig.totalPages - 2;
  const backRowLabel = hasSharedWithMuseum
    ? `Shared Write-Up Spread (pp. ${writeUpPage}–${writeUpPage + 1}), Museum Finale (p. ${writeUpPage + 2}) &amp; Open Response (p. ${writeUpPage + 3})`
    : hasMuseumFinale
      ? `Unexpected Museum Finale (p. ${writeUpPage}) &amp; Open Response Page (p. ${writeUpPage + 1})`
      : `Open Notes &amp; Extended Response Pages`;
  const backRowPages = hasSharedWithMuseum
    ? `pp. ${writeUpPage}–${writeUpPage + 3}`
    : `pp. ${writeUpPage}–${writeUpPage + 1}`;
  const dirRows = [];

  configs.forEach((cfg, idx) => {
    if (cf && idx === cf.afterLessonIndex) {
      dirRows.push(`
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #f8fafc; height: 34px;">
        <td style="padding: 3px 7px; border-right: 1px solid #cbd5e1;">
          <div style="font-size: 8.3pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            ${esc(cf.coverDirectoryTitle)}
          </div>
          <div style="font-size: 7.6pt; font-weight: 600; color: #334155; line-height: 1.16; margin-top: 0.5px;">
            ${esc(cf.coverDirectorySub)}
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.0pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 2px 6px;">pp. ${cf.left.pageNum}–${cf.right.pageNum}</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1; font-size: 7.8pt; font-weight: 800; color: #64748b;">&mdash;</td>
        <td style="text-align: center; font-size: 7.8pt; font-weight: 800; color: #64748b;">&mdash;</td>
      </tr>`);
    }
    const endP = cfg.basePage + 1;
    dirRows.push(`
      <tr style="border-bottom: 0.9px solid #cbd5e1;">
        <td data-cover-enq-cell style="padding: 2.8px 7px; border-right: 1px solid #cbd5e1;">
          <div data-cover-enq-title style="font-size: 8.5pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            Enquiry ${cfg.lessonNum}: ${esc(cfg.title)}
          </div>
          <div data-cover-enq-q style="font-size: 7.6pt; font-weight: 600; color: #334155; line-height: 1.16; margin-top: 0.5px;">
            ${esc(cfg.enquiry)}
          </div>
        </td>
        <td data-cover-enq-pages class="spec-chk-item" style="text-align: center; font-size: 8.0pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 2px 6px;">pp. ${cfg.basePage}–${endP}</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1;"><div data-cover-enq-chk style="width: 12px; height: 12px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
        <td style="text-align: center;"><div data-cover-enq-chk style="width: 12px; height: 12px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`);
  });

  dirRows.push(`
      <tr style="height: 26px;">
        <td style="padding: 3px 7px; border-right: 1px solid #cbd5e1; background: #f8fafc;">
          <div style="font-size: 8.2pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            ${backRowLabel}
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.0pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; background: #f8fafc; white-space: nowrap; padding: 2px 6px;">${backRowPages}</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1; background: #f8fafc; font-size: 7.8pt; font-weight: 800; color: #64748b;">&mdash;</td>
        <td style="text-align: center; background: #f8fafc; font-size: 7.8pt; font-weight: 800; color: #64748b;">&mdash;</td>
      </tr>`);

  const dip = unitConfig.coverDiptych;
  const img1 = getBase64Image(dip.left.imagePath, unitConfig.unitId);
  const img2 = getBase64Image(dip.right.imagePath, unitConfig.unitId);

  const diptychHtml = dip.layout === 'side-by-side'
    ? `<div style="border-right: 1.5px solid #0f284e; padding: 4px; background: #f8fafc; display: grid; grid-template-columns: 1fr 1fr; gap: 4px; align-items: stretch;">
         <div style="display: flex; flex-direction: column;">
           <div style="background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 3px; text-align: center; text-transform: uppercase;">${esc(dip.left.badge)}</div>
           <img src="${img1}" alt="${esc(dip.left.alt)}" style="width: 100%; height: 74.5mm; object-fit: cover; object-position: ${dip.left.pos || 'center 18%'}; display: block; margin-top: 2px; border: 1px solid #0f284e;">
         </div>
         <div style="display: flex; flex-direction: column;">
           <div style="background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 3px; text-align: center; text-transform: uppercase;">${esc(dip.right.badge)}</div>
           <img src="${img2}" alt="${esc(dip.right.alt)}" style="width: 100%; height: 74.5mm; object-fit: cover; object-position: ${dip.right.pos || 'center 18%'}; display: block; margin-top: 2px; border: 1px solid #9a3412;">
         </div>
       </div>`
    : `<div style="border-right: 1.5px solid #0f284e; padding: 4px 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 3px;">
         <div style="display: flex; flex-direction: column; align-items: center;">
           <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">${esc(dip.left.badge)}</div>
           <img src="${img1}" alt="${esc(dip.left.alt)}" style="width: 100%; height: 34.5mm; object-fit: cover; object-position: ${dip.left.pos || 'center 22%'}; display: block; margin-top: 2px; border: 1px solid #0f284e;">
         </div>
         <div style="display: flex; flex-direction: column; align-items: center;">
           <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">${esc(dip.right.badge)}</div>
           <img src="${img2}" alt="${esc(dip.right.alt)}" style="width: 100%; height: 34.5mm; object-fit: cover; object-position: ${dip.right.pos || 'center 22%'}; display: block; margin-top: 2px; border: 1px solid #9a3412;">
         </div>
       </div>`;

  return `
  <div class="page page-container recto-page" id="page-1" data-core-ks3-engine="v2" style="padding: 5mm 6mm 5mm 9mm;">
    <div class="page-body-full" style="gap: 4px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <div data-department-name="The History Department" style="font-family: 'Outfit', 'Inter', sans-serif; font-size: 9.2pt; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.6px;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </div>
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 7.6pt; font-weight: 800; color: #0f284e;">
          KEY STAGE 3 &bull; DEPTH STUDY (${esc(unitConfig.dateRange)})
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 3.5px; background: #ffffff; display: grid; grid-template-columns: 2.1fr 1fr 1.2fr; flex-shrink: 0; font-size: 7.8pt; overflow: hidden;">
        <div style="padding: 4px 8px 6px 8px; border-right: 1.3px solid #0f284e; min-height: 11mm;">
          <strong style="color: #0f284e; text-transform: uppercase; font-size: 7.5pt;">Pupil Name:</strong>
        </div>
        <div style="padding: 4px 8px 6px 8px; border-right: 1.3px solid #0f284e; min-height: 11mm;">
          <strong style="color: #0f284e; text-transform: uppercase; font-size: 7.5pt;">Class:</strong>
        </div>
        <div style="padding: 4px 8px 6px 8px; min-height: 11mm;">
          <strong style="color: #0f284e; text-transform: uppercase; font-size: 7.5pt;">Teacher:</strong>
        </div>
      </div>

      <div style="text-align: center; flex-shrink: 0;">
        <div style="display: inline-block; background: #0f284e; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; font-weight: 800; padding: 1.5px 11px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 1px;">
          Core KS3 Edition &bull; Pupil Workbook &bull; ${esc(unitConfig.dateRange)}
        </div>
        <h1 style="font-family: 'Outfit', 'Playfair Display', Georgia, serif; font-size: 20.5pt; line-height: 1.05; color: #0f284e; margin: 1px 0; font-weight: 800; letter-spacing: -0.2px;">
          ${esc(unitConfig.unitTitle)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; font-style: italic; font-weight: 600; color: #334155;">
          ${esc(unitConfig.subtitle)}
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 76mm 1fr; height: 84mm;">
          ${diptychHtml}
          <div data-cover-hero-right style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 4px; flex-shrink: 0;">
                <span style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Era Depth Overview</span>
                <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">${esc(unitConfig.dateRange)}</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                ${esc(unitConfig.overviewHeading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.2pt; line-height: 1.32; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.2pt; line-height: 1.32; color: #1e293b; margin: 0;">
                ${esc(unitConfig.secondOverviewPara)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #9a3412; background: #f8fafc; padding: 3.5px 7px; font-size: 7.6pt; line-height: 1.22; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #9a3412; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> ${esc(dip.creditLine)}</span>
          <span style="font-family: 'JetBrains Mono', monospace; font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 3px 7px; text-align: left; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                ${configs.length} Enquiries &bull; ${esc(unitConfig.dateRange)}
              </th>
              <th style="padding: 3px 6px; width: 64px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 3px 4px; width: 42px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3px 4px; width: 48px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${dirRows.join('')}</tbody>
        </table>
      </div>

      ${renderCoreFooterStrip(1, `HistoryStep • Independent Educational Publication (${unitConfig.dateRange})`, unitConfig.totalPages)}
    </div>
  </div>`;
}

function buildCoreKs3Html(unitConfig) {
  const { unitId, totalPages, centrefold } = unitConfig;
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${unitId}.json`), 'utf8'));
  const allLessons = loadCanonicalUnitLessons(unitId);
  const rawLessons =
    typeof unitConfig.lessonFilter === 'function'
      ? allLessons.filter(unitConfig.lessonFilter)
      : Number.isInteger(unitConfig.lessonCount)
        ? allLessons.slice(0, unitConfig.lessonCount)
        : allLessons;

  const configs = rawLessons.map((lesson, idx) => {
    const num = idx + 1;
    const basePage = typeof unitConfig.getLessonBasePage === 'function' ? unitConfig.getLessonBasePage(idx) : 2 + idx * 2;
    const cleanTitle = String(lesson.title || `Enquiry ${num}`).replace(/^Enquiry\s+\d+\s*:\s*/i, '');
    const stages = (lesson.workbook_stages || []).slice(0, 5).map((st, sIdx) => ({
      stage: sIdx + 1,
      dates: st.date || st.dates || '',
      title: st.title || `Stage ${sIdx + 1}`,
      paraRef: `[${num}.${sIdx + 1}]`,
      question: st.questionHeading || st.question || st.heading || '',
    }));
    const task0 = (lesson.tasks || [])[0] || {};
    return {
      id: lesson.id || `lesson_${num}`,
      lessonNum: num,
      basePage,
      title: cleanTitle,
      fullTitle: lesson.title || `Enquiry ${num}: ${cleanTitle}`,
      enquiry: lesson.enquiry || lesson.enquiryQuestion || lesson.enquiry_question || '',
      stages,
      vocab: (lesson.vocab || []).slice(0, 6),
      recto: stripStageRefsDeep(lesson.workbook_recto || {}),
      rightPage: {
        tariff: task0.tariff || task0.title || 'Enquiry Writing • KS3',
        question: task0.question || lesson.enquiry || '',
      },
    };
  });

  applyCanonicalStageOverrides(unitId, configs);
  const museumCol = getKs3MuseumCollection(unitId);

  const localFontsCss = fs
    .readFileSync(path.join(ROOT_DIR, 'public', 'fonts', 'editorial-fonts.css'), 'utf8')
    .replace(/url\(\/fonts\//g, 'url(../../fonts/');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: ${esc(unitConfig.unitTitle)} (${esc(unitConfig.dateRange)}) | HistoryStep</title>
  <style>
    ${getCoreKs3Css(localFontsCss)}
  </style>
</head>
<body>`;

  html += renderCoreCoverPage(configs, unitData, unitConfig, museumCol);

  configs.forEach((cfg, idx) => {
    if (centrefold && idx === centrefold.afterLessonIndex) {
      html += renderCoreCentrefoldSpread(centrefold, totalPages, unitId);
    }
    html += renderCoreLessonNotesVerso(cfg, unitConfig);
    html += renderCoreTaskRectoPage(cfg, unitConfig);
  });

  if (unitConfig.showSharedWriteUpWithMuseum && museumCol && museumCol.curatorDebate) {
    html += renderCoreSharedWriteUpSpread(totalPages - 4, totalPages, configs.length);
    html += renderCoreMuseumFinalePage(museumCol, totalPages - 2, totalPages, unitId);
    html += renderCoreOpenNotesPage(totalPages - 1, totalPages, false);
  } else if (unitConfig.showSharedWriteUpSpread) {
    html += renderCoreSharedWriteUpSpread(totalPages - 2, totalPages, configs.length);
  } else if (museumCol && museumCol.curatorDebate) {
    html += renderCoreMuseumFinalePage(museumCol, totalPages - 2, totalPages, unitId);
    html += renderCoreOpenNotesPage(totalPages - 1, totalPages, false);
  } else {
    html += renderCoreOpenNotesPage(totalPages - 2, totalPages, true);
    html += renderCoreOpenNotesPage(totalPages - 1, totalPages, false);
  }

  const backCoverHtml = renderKs3EditorialBackCover({
    unitId,
    pageNum: totalPages,
    totalPages,
    yearLabel: unitConfig.backCover.yearLabel,
    unitTitle: unitConfig.unitTitle,
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 1}`,
    })),
    anchorDates: unitConfig.backCover.anchorDates,
  });
  html += backCoverHtml.replace('<div class="page ', '<div data-core-ks3-engine="v2" class="page ');

  html += `
  <script>
    ${getCoverAutoFitScript()}
    ${getKs3BackCoverCustomizerScript()}
    ${getAutoFillRectoLinesScript()}
    function runCoreKs3AutoFit() {
      if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
      if (typeof autoFillCoreKs3Lines === 'function') autoFillCoreKs3Lines();
    }
    document.addEventListener('DOMContentLoaded', function () {
      runCoreKs3AutoFit();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(runCoreKs3AutoFit);
      }
    });
  </script>
</body>
</html>`;

  return { html, unitData, configs };
}

async function compileCoreKs3Workbook(unitConfig) {
  const { unitId, totalPages } = unitConfig;
  const { html, configs } = buildCoreKs3Html(unitConfig);

  const outPublic = path.join(ROOT_DIR, 'public', 'units', unitId, 'pupil_workbook.html');
  const outUnits = path.join(ROOT_DIR, 'units', unitId, 'pupil_workbook.html');
  fs.mkdirSync(path.dirname(outPublic), { recursive: true });
  fs.mkdirSync(path.dirname(outUnits), { recursive: true });
  fs.writeFileSync(outPublic, html, 'utf8');
  fs.writeFileSync(outUnits, html, 'utf8');
  console.log(`[OK] Wrote ${totalPages}-page Core KS3 HTML Workbook to ${outPublic}`);

  const pdfUnit = path.join(ROOT_DIR, 'public', 'units', unitId, 'pupil_workbook.pdf');
  const pdfRoot = path.join(ROOT_DIR, 'public', 'pdfs', `${unitId}_pupil_workbook.pdf`);
  const pdfSub = path.join(ROOT_DIR, 'public', 'pdfs', unitId, `${unitId}_pupil_workbook.pdf`);
  fs.mkdirSync(path.dirname(pdfUnit), { recursive: true });
  fs.mkdirSync(path.dirname(pdfRoot), { recursive: true });
  fs.mkdirSync(path.dirname(pdfSub), { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    protocolTimeout: 600000,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 1280, deviceScaleFactor: 2 });
  await page.goto('file:///' + outPublic.replace(/\\/g, '/'), {
    waitUntil: 'networkidle0',
    timeout: 120000,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
    if (typeof autoFillCoreKs3Lines === 'function') autoFillCoreKs3Lines();
  });

  const metrics = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.page')).map((el, i) => {
      const lines = Array.from(el.querySelectorAll('.cornell-row, .wb-ruled-line, .open-canvas-row'));
      const heights = lines.map((l) => Math.round(l.getBoundingClientRect().height * 10) / 10);
      const footer = el.querySelector('.page-footer-strip');
      const prevEl = footer ? footer.previousElementSibling : null;
      let footerGap = 0;
      if (footer && prevEl) {
        footerGap = Math.max(0, Math.round(footer.getBoundingClientRect().top - prevEl.getBoundingClientRect().bottom));
      }
      const utilPct = Math.round(((el.clientHeight - footerGap) / el.clientHeight) * 100);
      return {
        page: i + 1,
        clientH: el.clientHeight,
        scrollH: el.scrollHeight,
        overflow: Math.max(0, el.scrollHeight - el.clientHeight),
        footerGap,
        utilPct,
        lineCount: lines.length,
        minLinePx: heights.length ? Math.min(...heights) : null,
        maxLinePx: heights.length ? Math.max(...heights) : null,
      };
    });
  });

  console.log(`\n--- ${totalPages}-Page Core KS3 v2 DOM Overflow & Line-Fill Audit ---`);
  let hasOverflow = false;
  for (const m of metrics) {
    const status = m.overflow > 0 ? `OVERFLOW +${m.overflow}px` : 'OK (0px)';
    const lineInfo = m.lineCount ? ` | lines=${m.lineCount} (${m.minLinePx}px–${m.maxLinePx}px)` : '';
    console.log(`  Page ${String(m.page).padStart(2, ' ')}: ${status} | util=${m.utilPct}% (gap=${m.footerGap}px)${lineInfo}`);
    if (m.overflow > 0) hasOverflow = true;
  }

  if (hasOverflow) {
    await browser.close();
    throw new Error('DOM overflow detected in one or more pages! Aborting PDF export.');
  }

  if (process.env.SCREENSHOT_DIR) {
    fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });
    const pageEls = await page.$$('.page');
    const wanted = process.env.SCREENSHOT_PAGES
      ? new Set(process.env.SCREENSHOT_PAGES.split(',').map((n) => parseInt(n.trim(), 10)))
      : null;
    for (let idx = 0; idx < pageEls.length; idx++) {
      const pNum = idx + 1;
      if (!wanted || wanted.has(pNum)) {
        await pageEls[idx].screenshot({
          path: path.join(process.env.SCREENSHOT_DIR, `page_${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }
    console.log(`[OK] Rendered PNG screenshots to: ${process.env.SCREENSHOT_DIR}`);
  }

  await page.pdf({
    path: pdfRoot,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });
  await browser.close();

  const parsed = await pdfParse(fs.readFileSync(pdfRoot));
  if (parsed.numpages !== totalPages) {
    throw new Error(`Expected ${totalPages} Skia PDF pages, got ${parsed.numpages}`);
  }

  fs.copyFileSync(pdfRoot, pdfUnit);
  fs.copyFileSync(pdfRoot, pdfSub);
  console.log(`\n[SUCCESS] Verified ${totalPages}-page Skia PDF compiled cleanly to: ${pdfRoot} (+ unit/sub mirrors)`);

  const sliceLessons = configs.map((c) => ({
    lessonId: c.id,
    lessonNum: c.lessonNum,
    startPage: c.basePage,
    endPage: c.basePage + 1,
    title: c.fullTitle,
  }));
  await sliceWorkbookLessons({
    masterPdfPath: pdfRoot,
    unitId,
    titlePrefix: `${unitConfig.unitTitle} (${unitConfig.dateRange})`,
    lessons: sliceLessons,
  });

  return { configs, pdfRoot };
}

module.exports = {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  getCoreKs3Css,
  getAutoFillRectoLinesScript,
  renderCoreTransferFooter,
  renderCentrepieceSourceHalo,
  renderBottomSourceQrBlock,
  renderOpenCanvasPromptBank,
  renderCoreHomeworkQrBadge,
  buildCoreHomeworkQrUrl,
  renderRuledLines,
  esc,
  stripStageRefsForPrint,
  stripStageRefsDeep,
  getBase64Image,
};
