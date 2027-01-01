/**
 * scripts/components/render_ks3_museum_workbook.cjs
 *
 * Shared Gold-Standard Monochrome KS3 Workbook Material Culture Components
 * HistoryStep (historystep.co.uk)
 *
 * Zero-Page-Bloat Print Architecture:
 *  1. `renderKs3MuseumFieldFindStrip(...)` — Compact 3-line monochrome "Archaeologist's
 *     Field Find" band slotted cleanly at the foot of `P+3` (Extended Writing Recto)
 *     by trimming 6 of the 27–29 essay lines -> 0 extra pages.
 *  2. `renderKs3MuseumDebatePage(...)` — Single A4 monochrome "Unexpected Museum Finale"
 *     page (Exhibit 6 QR + 6-Object Audit Trail + Claim A vs Claim B + Curator's Plaque)
 *     designed to occupy 1 of the 2 back Synthesis & Revision Notes pages -> 0 extra pages.
 *
 * Reads directly from single source of truth `src/data/unit_relics.js`.
 * Pure #000000 monochrome, uniform 8.5mm open ruled lines, zero mystery spoilers on paper,
 * and no-phone-in-class compliant QR copy ("View on Class Whiteboard or scan at home").
 */

const path = require('path');
const { generateQrSvg } = require('./render_standard_cover.cjs');

let unitRelicsCache = null;

function loadUnitRelicsModule() {
  if (unitRelicsCache) return unitRelicsCache;
  try {
    unitRelicsCache = require(path.resolve(__dirname, '../../src/data/unit_relics.js'));
  } catch (err) {
    console.warn('[render_ks3_museum_workbook] Could not load src/data/unit_relics.js:', err.message);
    unitRelicsCache = null;
  }
  return unitRelicsCache;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|rarr|#\d+|pound);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getKs3MuseumExhibitForLesson(unitId, lessonIndex) {
  const mod = loadUnitRelicsModule();
  if (!mod || typeof mod.getLessonMuseumExhibit !== 'function') return null;
  return mod.getLessonMuseumExhibit(unitId, lessonIndex);
}

function getKs3MuseumCollection(unitId) {
  const mod = loadUnitRelicsModule();
  if (!mod || typeof mod.getUnitRelicCollection !== 'function') return null;
  const col = mod.getUnitRelicCollection(unitId);
  if (!col || !Array.isArray(col.exhibits)) return null;
  const hasMystery = col.exhibits.some((ex) => Array.isArray(ex.mysteryClues) && ex.mysteryClues.length > 0);
  return hasMystery ? col : null;
}

function buildExhibitDeepLink(unitId, exhibitId, hubBase = 'https://historystep.co.uk') {
  const base = String(hubBase || 'https://historystep.co.uk').replace(/\/+$/, '');
  return `${base}/?view=museum&unit=${encodeURIComponent(unitId)}&exhibit=${encodeURIComponent(exhibitId)}`;
}

/**
 * Shared CSS for the compact 3-line Archaeologist's Field Find strip at the foot of P+3.
 */
function getKs3MuseumFieldFindStripCss() {
  return `
    /* === SHARED KS3 WORKBOOK ARCHAEOLOGIST'S FIELD FIND STRIP (3-LINE ZERO-BLOAT) === */
    .kmf-strip {
      margin-top: 4px;
      border-top: 2px solid #000000;
      padding-top: 4px;
      flex-shrink: 0;
    }
    .kmf-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 9px;
      margin-bottom: 2px;
    }
    .kmf-copy {
      flex: 1;
      min-width: 0;
    }
    .kmf-kicker-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 2.5px;
    }
    .kmf-kicker-left {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .kmf-badge {
      background: #000000;
      color: #ffffff;
      font-family: 'Inter', sans-serif;
      font-size: 6.4pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.38px;
      padding: 1.5px 6px;
      border-radius: 2px;
      white-space: nowrap;
    }
    .kmf-meta {
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.25px;
      color: #000000;
    }
    .kmf-access {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 6.7pt;
      color: #000000;
    }
    .kmf-prompt {
      font-family: 'Lora', Georgia, serif;
      font-size: 7.8pt;
      line-height: 1.26;
      color: #000000;
      margin: 0;
    }
    .kmf-lens {
      font-family: 'Inter', sans-serif;
      font-size: 6.55pt;
      font-weight: 700;
      color: #000000;
      margin-top: 2px;
    }
    .kmf-qr-box {
      width: 14.5mm;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5px;
    }
    .kmf-qr-svg {
      width: 14.5mm;
      height: 14.5mm;
      border: 1px solid #000000;
      padding: 1px;
      background: #ffffff;
      box-sizing: border-box;
    }
    .kmf-qr-lbl {
      font-family: 'JetBrains Mono', 'Inter', monospace;
      font-size: 5.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.2px;
      color: #000000;
      white-space: nowrap;
    }
    .kmf-lines {
      display: flex;
      flex-direction: column;
      margin-bottom: 3px;
    }
    .kmf-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      border-bottom: 0.85px solid #000000;
    }
  `;
}

/**
 * Renders the compact 3-line monochrome Archaeologist's Field Find band for P+3.
 */
function renderKs3MuseumFieldFindStrip({
  unitId = '',
  lessonIndex = null,
  exhibit = null,
  lineCount = 3,
  hubBase = 'https://historystep.co.uk',
} = {}) {
  const ex = exhibit || (unitId ? getKs3MuseumExhibitForLesson(unitId, lessonIndex) : null);
  if (!ex) return '';
  const resolvedUnitId = unitId || ex.unitId || '';
  const qrUrl = buildExhibitDeepLink(resolvedUnitId, ex.id, hubBase);
  const qrSvg = generateQrSvg(qrUrl);
  const clueLead = Array.isArray(ex.mysteryClues) && ex.mysteryClues.length > 0
    ? ex.mysteryClues.map((c) => `${c.label}: ${c.value}`).slice(0, 2).join(' &bull; ')
    : '';
  const rows = Array.from({ length: Math.max(2, Number(lineCount) || 3) })
    .map(() => `<div class="kmf-line wb-ruled-line ruled-line"></div>`)
    .join('');

  return `
    <div class="kmf-strip" data-museum-exhibit="${esc(ex.id)}">
      <div class="kmf-head">
        <div class="kmf-copy">
          <div class="kmf-kicker-row">
            <span class="kmf-kicker-left">
              <span class="kmf-badge">Archaeologist’s Field Find</span>
              <span class="kmf-meta">Mystery Find #${Number(ex.tier) || (Number(lessonIndex) + 1)} &bull; Material Culture</span>
            </span>
            <span class="kmf-access">View on Class Whiteboard or scan at home</span>
          </div>
          <p class="kmf-prompt"><strong>Mystery Prompt:</strong> ${esc(ex.mysteryPrompt || ex.whyItMatters || '')}</p>
          <div class="kmf-lens">
            ${clueLead ? `${clueLead} &mdash; ` : ''}Write 2–3 sentences: (1) What is this object? (2) What does it reveal that official records miss &mdash; and what can’t it prove?
          </div>
        </div>
        <div class="kmf-qr-box">
          <div class="kmf-qr-svg">${qrSvg}</div>
          <div class="kmf-qr-lbl">Find #${Number(ex.tier) || (Number(lessonIndex) + 1)}</div>
        </div>
      </div>
      <div class="kmf-lines">${rows}</div>
    </div>
  `;
}

/**
 * Shared CSS for the 1-Page Monochrome Unexpected Museum Finale (replaces 1 back Synthesis page).
 */
function getKs3MuseumDebatePageCss() {
  return `
    /* === SHARED KS3 WORKBOOK 1-PAGE UNEXPECTED MUSEUM FINALE (0 EXTRA PAGES) === */
    .kmd-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .kmd-header {
      border-bottom: 2px solid #000000;
      padding-bottom: 4px;
      margin-bottom: 5px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }
    .kmd-kicker-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 2px;
    }
    .kmd-badge {
      background: #000000;
      color: #ffffff;
      font-family: 'Inter', sans-serif;
      font-size: 6.6pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      padding: 1.5px 6px;
      border-radius: 2px;
      white-space: nowrap;
    }
    .kmd-kicker-meta {
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      color: #000000;
    }
    .kmd-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 13pt;
      font-weight: 900;
      line-height: 1.12;
      margin: 0;
      color: #000000;
    }
    .kmd-sub {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8pt;
      line-height: 1.24;
      margin-top: 2px;
      color: #000000;
    }
    .kmd-sec-bar {
      background: #000000;
      color: #ffffff;
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      padding: 2.5px 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 6px;
      margin-bottom: 4px;
    }
    .kmd-sec-bar:first-of-type {
      margin-top: 0;
    }
    .kmd-synth-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 2px;
    }
    .kmd-synth-copy {
      flex: 1;
      min-width: 0;
    }
    .kmd-synth-prompt {
      font-family: 'Lora', Georgia, serif;
      font-size: 8.1pt;
      line-height: 1.28;
      color: #000000;
      margin: 0 0 2px 0;
    }
    .kmd-synth-clues {
      font-family: 'Inter', sans-serif;
      font-size: 6.7pt;
      font-weight: 700;
      color: #000000;
    }
    .kmd-qr-wrap {
      width: 15.5mm;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5px;
    }
    .kmd-qr-box {
      width: 15.5mm;
      height: 15.5mm;
      border: 1px solid #000000;
      padding: 1px;
      background: #ffffff;
      box-sizing: border-box;
    }
    .kmd-qr-lbl {
      font-family: 'JetBrains Mono', 'Inter', monospace;
      font-size: 5.6pt;
      font-weight: 800;
      text-transform: uppercase;
      color: #000000;
    }
    .kmd-audit-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px 12px;
      margin-bottom: 3px;
    }
    .kmd-audit-item {
      display: flex;
      align-items: baseline;
      gap: 5px;
      font-family: 'Inter', sans-serif;
      font-size: 7.1pt;
      line-height: 1.3;
      color: #000000;
      padding: 2px 0;
    }
    .kmd-audit-blank {
      flex: 1;
      border-bottom: 0.85px solid #000000;
      min-width: 30mm;
      height: 3.4mm;
    }
    .kmd-claims-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 3px;
    }
    .kmd-claim-col {
      border-top: 1.4px solid #000000;
      padding-top: 3.5px;
    }
    .kmd-claim-lbl {
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      color: #000000;
      margin-bottom: 2px;
    }
    .kmd-claim-quote {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 7.7pt;
      line-height: 1.25;
      color: #000000;
      margin: 0 0 4px 0;
    }
    .kmd-pick-row {
      display: flex;
      align-items: baseline;
      gap: 5px;
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 800;
      color: #000000;
      margin-bottom: 2px;
    }
    .kmd-pick-blank {
      flex: 1;
      border-bottom: 0.9px solid #000000;
      height: 3.6mm;
    }
    .kmd-why-lbl {
      font-family: 'Inter', sans-serif;
      font-size: 6.5pt;
      font-weight: 700;
      font-style: italic;
      color: #000000;
      margin: 2px 0 0 0;
    }
    .kmd-plaque-prompt {
      font-family: 'Lora', Georgia, serif;
      font-size: 8pt;
      line-height: 1.26;
      color: #000000;
      margin: 0 0 2px 0;
    }
    .kmd-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      border-bottom: 0.85px solid #000000;
    }
    .kmd-selfcheck {
      border-top: 1px solid #000000;
      padding: 3px 0 2px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 800;
      color: #000000;
    }
  `;
}

/**
 * Renders the 1-Page Monochrome Unexpected Museum Finale page (0 extra pages when swapped
 * for 1 of the 2 back Synthesis & Revision Notes pages).
 */
function renderKs3MuseumDebatePage({
  unitId = '',
  pageNum = 26,
  totalPages = 28,
  pageSide = 'verso',
  claimLines = 4,
  plaqueLines = 10,
  exhibit6Lines = 4,
  renderFooterStrip = null,
  hubBase = 'https://historystep.co.uk',
} = {}) {
  const col = getKs3MuseumCollection(unitId);
  if (!col || !col.curatorDebate) return '';
  const deb = col.curatorDebate;
  const synthEx = col.exhibits.find((e) => e.isSynthesisExhibit) || col.exhibits[col.exhibits.length - 1];
  const ex6QrUrl = buildExhibitDeepLink(col.unitId, synthEx.id, hubBase);
  const ex6QrSvg = generateQrSvg(ex6QrUrl);
  const fullArchiveUrl = `${String(hubBase || 'https://historystep.co.uk').replace(/\/+$/, '')}/?view=museum&unit=${encodeURIComponent(col.unitId)}`;
  const archiveQrSvg = generateQrSvg(fullArchiveUrl);

  const mkLines = (n) =>
    Array.from({ length: n })
      .map(() => `<div class="kmd-line wb-ruled-line ruled-line"></div>`)
      .join('');

  const auditItemsHtml = col.exhibits
    .map((ex, idx) => {
      const refTag = ex.lessonLink
        ? ex.lessonLink.split('·')[0].trim()
        : `Object #${idx + 1}`;
      return `
        <div class="kmd-audit-item">
          <span>&#9744; <strong>Object #${idx + 1}</strong> (${esc(refTag)}):</span>
          <span class="kmd-audit-blank"></span>
        </div>
      `;
    })
    .join('');

  const ex6Clues = Array.isArray(synthEx.mysteryClues)
    ? synthEx.mysteryClues.map((c) => `${c.label}: ${c.value}`).join(' &bull; ')
    : '';

  const defaultFooter = (p, q, t) =>
    `<div class="page-footer-strip"><span class="footer-page-num">Page ${p} of ${t}</span><span class="footer-quip">${esc(q)}</span></div>`;
  const footerFn = typeof renderFooterStrip === 'function' ? renderFooterStrip : defaultFooter;
  const quip = `${col.title} • The Unexpected Museum: Weighing Physical Evidence Against Written Records.`;
  const sideCls = pageSide === 'recto' ? 'recto-page' : 'verso-page';

  const printDebatePrompt = String(deb.prompt || '').replace(/\bobjects above\b/gi, 'objects across this unit');

  return `
  <div class="page page-container ${sideCls}" id="page-${pageNum}" data-ks3-museum-finale="v1">
    <div class="kmd-body page-body-full">
      <div>
        <div class="kmd-header">
          <div style="flex: 1; min-width: 0;">
            <div class="kmd-kicker-row">
              <span class="kmd-badge">The Unexpected Museum &bull; Material Culture Finale</span>
              <span class="kmd-kicker-meta">${esc(col.title)} (${esc(col.era)})</span>
            </div>
            <h2 class="kmd-title">${esc(deb.title)}</h2>
            <div class="kmd-sub">${esc(printDebatePrompt)}</div>
          </div>
          <div class="kmd-qr-wrap">
            <div class="kmd-qr-box">${archiveQrSvg}</div>
            <div class="kmd-qr-lbl">Full Gallery</div>
          </div>
        </div>

        <div class="kmd-sec-bar">
          <span>1. Hidden History Find &mdash; Mystery Find #${Number(synthEx.tier) || 6}</span>
          <span>View on Class Whiteboard or scan at home</span>
        </div>
        <div class="kmd-synth-head">
          <div class="kmd-synth-copy">
            <p class="kmd-synth-prompt"><strong>Mystery Prompt:</strong> ${esc(synthEx.mysteryPrompt || synthEx.whyItMatters)}</p>
            ${ex6Clues ? `<div class="kmd-synth-clues">${ex6Clues}</div>` : ''}
          </div>
          <div class="kmd-qr-wrap">
            <div class="kmd-qr-box">${ex6QrSvg}</div>
            <div class="kmd-qr-lbl">Find #${Number(synthEx.tier) || 6}</div>
          </div>
        </div>
        <div>${mkLines(exhibit6Lines)}</div>

        <div class="kmd-sec-bar">
          <span>2. My Six-Object Excavation Log (Tick &amp; Name Each Object After Examining)</span>
          <span>Material Culture Audit</span>
        </div>
        <div class="kmd-audit-grid">${auditItemsHtml}</div>

        <div class="kmd-sec-bar">
          <span>3. Settle the Historian’s Debate &mdash; Pair Two Competing Objects</span>
          <span>Cross-Object Corroboration</span>
        </div>
        <div class="kmd-claims-grid">
          <div class="kmd-claim-col">
            <div class="kmd-claim-lbl">${esc(deb.claimA.label)}</div>
            <p class="kmd-claim-quote">&ldquo;${esc(deb.claimA.text)}&rdquo;</p>
            <div class="kmd-pick-row"><span>Object # &amp; Name:</span><span class="kmd-pick-blank"></span></div>
            <div class="kmd-why-lbl">Why this object supports Claim A:</div>
            ${mkLines(claimLines)}
          </div>
          <div class="kmd-claim-col">
            <div class="kmd-claim-lbl">${esc(deb.claimB.label)}</div>
            <p class="kmd-claim-quote">&ldquo;${esc(deb.claimB.text)}&rdquo;</p>
            <div class="kmd-pick-row"><span>Object # &amp; Name:</span><span class="kmd-pick-blank"></span></div>
            <div class="kmd-why-lbl">Why this object backs or complicates Claim B:</div>
            ${mkLines(claimLines)}
          </div>
        </div>

        <div class="kmd-sec-bar">
          <span>4. My Curator’s Exhibition Plaque &mdash; Final Historical Verdict</span>
          <span>3–4 Concise Sentences</span>
        </div>
        <p class="kmd-plaque-prompt">
          Explain how placing your two chosen objects side by side changes what written records alone tell us about <strong>${esc(col.title)}</strong> (include one limit of physical evidence):
        </p>
        <div>${mkLines(plaqueLines)}</div>
      </div>

      <div>
        <div class="kmd-selfcheck">
          <span>Self-Check: &#9744; Named 2+ physical objects</span>
          <span>&#9744; Explained what official records miss</span>
          <span>&#9744; Noted 1 limit of archaeology</span>
        </div>
        ${footerFn(pageNum, quip, totalPages)}
      </div>
    </div>
  </div>`;
}

module.exports = {
  getKs3MuseumExhibitForLesson,
  getKs3MuseumCollection,
  getKs3MuseumFieldFindStripCss,
  renderKs3MuseumFieldFindStrip,
  getKs3MuseumDebatePageCss,
  renderKs3MuseumDebatePage,
};
