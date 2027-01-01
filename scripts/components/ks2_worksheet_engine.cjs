/**
 * scripts/components/ks2_worksheet_engine.cjs
 *
 * HISTORYSTEP — UNIFIED KS2 PRIMARY WORKSHEET ENGINE (`ks2-primary-v2`)
 *
 * Single source of truth for ALL 12 KS2 units (77 worksheets: 66 standard + 11 WW2 bespoke):
 *  - Primary-calibrated Lexend typography (single-storey 'a', open counters, zero Cinzel all-caps, zero italic prompts)
 *  - Primary exercise-book handwriting lines (solid #64748b, 9.8mm–10.5mm on standard units; crisp solid calibrated lines on WW2)
 *  - Photocopier-safe B&W white headers with unit-colour left accent bar & large pencil Name/Date box
 *  - Dashed exercise-book cut-out guide on single-lesson worksheets (omitted on bound 16p workbooks)
 *  - Tickable Key Words & Word Banks (☐), inline vector SVG icons (zero emoji), 3-line Task 2b + inline starter,
 *    ★ Challenge extension line, and My Check self-assessment bar
 *  - Headless Chrome font-embedded PDF printer with strict 0px DOM overflow + pdf-parse exact page count gate
 */

const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const { KS2_TASK3_SVGS, KS2_HEAD_STARTERS, withLexendSvgFont } = require('./ks2_task3_svgs.cjs');

const KS2_WORKSHEET_ENGINE_VERSION = 'ks2-primary-v2';

const KS2_WORKSHEET_FONT_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
  '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '  <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700;800&display=swap" rel="stylesheet">';

const KS2_ENGINE_META_TAG = `<meta name="ks2-worksheet-engine" content="${KS2_WORKSHEET_ENGINE_VERSION}">`;

const SVG_SCISSORS =
  '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1.5px;margin-right:3px;flex-shrink:0;"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>';

const SVG_SPEECH =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRuledLines(count, extraClass = '') {
  const cls = extraClass ? `ruled-line ${extraClass}` : 'ruled-line';
  return Array.from({ length: count }, () => `<div class="${cls}"></div>`).join('\n          ');
}

function renderTickableWordBank(words) {
  const clean = (Array.isArray(words) ? words : [])
    .map((w) => String(w || '').trim())
    .filter(Boolean)
    .slice(0, 4);
  if (!clean.length) return '';
  return clean
    .map((w) => `<span class="wb-chip"><span class="wb-box"></span>${esc(w)}</span>`)
    .join(' ');
}

function resolveChromeExecutablePath() {
  return (
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p)) ||
    undefined
  );
}

/**
 * Shared Primary Gold Standard CSS for standard KS2 worksheets & 16-page pupil workbooks.
 */
function getKs2WorksheetCss({
  accent = '#065f46',
  accentDark = '#0f172a',
  challengeAccent = '#3730a3',
  toolbarAccent = '#f59e0b',
} = {}) {
  return `
  :root {
    --ks2-accent: ${accent};
    --ks2-dark: ${accentDark};
    --ks2-challenge: ${challengeAccent};
    --ks2-toolbar-accent: ${toolbarAccent};
  }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  svg g { opacity: 1 !important; }
  @page { size: 210mm 297mm; margin: 0; }
  body {
    background: #cbd5e1;
    font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
    color: #0f172a;
    display: flex;
    flex-direction: column;
    align-items: center;
    letter-spacing: 0.008em;
  }
  .screen-toolbar {
    width: 100%; background: #0f172a; color: #fff; padding: 9px 20px; display: flex; justify-content: space-between; align-items: center;
    border-bottom: 2px solid var(--ks2-toolbar-accent); position: sticky; top: 0; z-index: 50; gap: 12px; flex-wrap: wrap;
  }
  .screen-toolbar a, .screen-toolbar button {
    background: var(--ks2-accent); color: #fff; border: 1px solid rgba(255,255,255,0.35); padding: 5px 12px; border-radius: 5px;
    font-family: 'Lexend', sans-serif; font-size: 8.4pt; font-weight: 700; text-decoration: none; cursor: pointer; margin-left: 6px;
  }
  .screen-toolbar button.ws-print-btn {
    background: #f59e0b; color: #0f172a; border-color: #f59e0b;
  }

  .worksheet-page, .wb-page {
    width: 210mm; height: 297mm; max-height: 297mm; background: #ffffff; margin: 8mm auto;
    padding: 6.5mm 7.5mm 6mm 7.5mm; display: flex; flex-direction: column;
    overflow: hidden; page-break-after: always; break-after: page; page-break-inside: avoid; break-inside: avoid;
    box-shadow: 0 8px 24px rgba(15,23,42,0.15);
  }
  .wb-page {
    padding: 8.5mm 10.5mm 8mm 10.5mm;
    justify-content: space-between;
    gap: 2.6mm;
  }
  @media print {
    body { background: #fff; }
    .screen-toolbar { display: none !important; }
    .worksheet-page, .wb-page { margin: 0; box-shadow: none !important; }
    .worksheet-page:last-of-type, .wb-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  }

  .cut-guide-top {
    display: flex; align-items: center; justify-content: center; gap: 4px;
    font-size: 6.8pt; font-weight: 700; color: #64748b; letter-spacing: 0.05em; text-transform: uppercase;
    margin-bottom: 1.4mm; flex-shrink: 0;
  }
  .exercise-book-cutline {
    width: 100%; flex: 1; min-height: 0;
    border: 1.4px dashed #94a3b8; border-radius: 6px;
    padding: 3.4mm 4.4mm 3mm 4.4mm;
    display: flex; flex-direction: column; justify-content: space-between; gap: 2.4mm;
  }

  /* Photocopier-safe crisp header */
  .ws-hdr {
    display: grid; grid-template-columns: 1fr 54mm; gap: 3.2mm; align-items: stretch;
    border: 1.8px solid #0f172a; border-left: 5.5px solid var(--ks2-accent); border-radius: 7px;
    padding: 2.4mm 3.4mm; background: #ffffff; flex-shrink: 0;
  }
  .ws-kicker {
    font-size: 7.4pt; font-weight: 700; color: var(--ks2-accent); letter-spacing: 0.04em; text-transform: uppercase;
  }
  .ws-hdr h1 {
    font-size: 12.2pt; font-weight: 800; color: #0f172a; line-height: 1.18; margin: 0.6mm 0 0.8mm 0;
  }
  .ws-eq {
    font-size: 8.9pt; font-weight: 600; color: #1e293b; line-height: 1.28;
    background: #f8fafc; border-left: 3px solid var(--ks2-accent); padding: 0.8mm 2mm; border-radius: 3px;
  }
  .ws-name-box {
    border: 1.4px solid #475569; border-radius: 5px; padding: 1.6mm 2.5mm; background: #ffffff;
    display: flex; flex-direction: column; justify-content: space-between;
    font-size: 8.8pt; font-weight: 700; color: #0f172a;
  }
  .name-row { display: flex; align-items: flex-end; gap: 1.4mm; padding-top: 1mm; }
  .name-line { flex: 1; border-bottom: 1.2px solid #475569; height: 5mm; }

  /* Tickable Key Words Strip */
  .kw-strip {
    border: 1.4px solid #334155; border-radius: 6px; padding: 1.5mm 2.6mm; background: #f8fafc;
    display: flex; flex-wrap: wrap; align-items: center; gap: 1.2mm 2mm;
    font-size: 8.4pt; line-height: 1.26; flex-shrink: 0;
  }
  .kw-label {
    font-size: 8.1pt; font-weight: 800; color: var(--ks2-accent); text-transform: uppercase;
    letter-spacing: 0.03em; margin-right: 0.8mm;
  }
  .kw-pill {
    display: inline-flex; align-items: center; gap: 1.2mm; background: #ffffff;
    border: 1.1px solid #94a3b8; border-radius: 4px; padding: 0.5mm 1.8mm; font-size: 8.3pt; color: #0f172a;
  }
  .kw-chk {
    width: 3mm; height: 3mm; border: 1.2px solid #0f172a; border-radius: 2px;
    display: inline-block; background: #fff; flex-shrink: 0;
  }
  .kw-syl { color: #475569; font-size: 7.7pt; font-weight: 500; }

  /* Task Boxes */
  .task-box {
    border: 1.5px solid #334155; border-radius: 7px; padding: 2.3mm 3.2mm; background: #ffffff;
    display: flex; flex-direction: column; min-height: 0;
  }
  .task-box.challenge {
    border: 1.8px solid #0f172a; border-left: 5.5px solid var(--ks2-challenge);
  }
  .flex-grow-card { flex: 1; }
  .flex-grow-card-lg { flex: 1.25; }

  .task-title {
    font-size: 9.8pt; font-weight: 800; color: #0f172a; margin-bottom: 1.5mm;
    display: flex; align-items: center; gap: 2mm; flex-shrink: 0;
    border-bottom: 1px solid #e2e8f0; padding-bottom: 1mm;
  }
  .t-badge {
    background: #0f172a; color: #ffffff; font-size: 7.8pt; font-weight: 800;
    padding: 0.6mm 2.1mm; border-radius: 4px; letter-spacing: 0.03em; flex-shrink: 0;
  }
  .t-badge.accent { background: var(--ks2-accent); }
  .t-badge.amber { background: #92400e; }
  .t-badge.green { background: #065f46; }
  .t-badge.pink { background: #1e293b; }
  .t-badge.purple { background: var(--ks2-challenge); }

  /* Task 1: Source Detective */
  .src-grid {
    display: grid; grid-template-columns: 62mm 1fr; gap: 3.4mm; align-items: stretch; flex: 1; min-height: 0;
  }
  .src-img-box {
    border: 1.2px solid #94a3b8; border-radius: 6px; background: #f8fafc; padding: 1.8mm;
    display: flex; flex-direction: column; justify-content: flex-start; gap: 1.6mm; min-height: 0;
  }
  .src-img-box img {
    width: 100%; flex: 1; min-height: 30mm; max-height: 58mm; object-fit: contain;
    background: #ffffff; border: 1px solid #cbd5e1; border-radius: 4px; display: block;
  }
  .src-dual-imgs {
    display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm; flex: 1; min-height: 0; align-items: stretch;
  }
  .src-dual-card {
    display: flex; flex-direction: column; gap: 1mm; min-height: 0;
  }
  .src-dual-card img {
    width: 100%; flex: 1; min-height: 26mm; max-height: 46mm; object-fit: contain;
    background: #ffffff; border: 1px solid #cbd5e1; border-radius: 4px; display: block;
  }
  .src-dual-cap {
    font-size: 7pt; font-weight: 700; line-height: 1.18; color: #0f172a; text-align: center; flex-shrink: 0;
  }
  .archival-caption {
    font-size: 7.8pt; font-weight: 700; line-height: 1.22; color: #0f172a; text-align: center; flex-shrink: 0;
  }
  .src-clue-note {
    font-size: 7.4pt; line-height: 1.24; color: #1e293b; background: #ffffff;
    border: 1.1px solid #94a3b8; border-left: 3.2px solid var(--ks2-accent); border-radius: 4px;
    padding: 1.1mm 1.7mm; flex-shrink: 0;
  }
  .src-quote-gloss {
    margin-top: 0.7mm; color: #475569; font-size: 7.1pt;
  }
  .src-q-col { display: flex; flex-direction: column; flex: 1; min-height: 0; }

  .q-item {
    font-size: 9.4pt; font-weight: 600; line-height: 1.32; color: #0f172a; margin-bottom: 1.3mm; flex-shrink: 0;
  }
  .q-inline-starter {
    font-weight: 500; font-size: 8.6pt; color: #334155;
  }
  .starter-hint, .scaffold-bar {
    font-size: 8.4pt; line-height: 1.32; color: #1e293b; background: #f8fafc;
    border: 1px solid #cbd5e1; border-left: 3.2px solid #475569; border-radius: 4px;
    padding: 1.3mm 2.1mm; margin-bottom: 1.3mm; flex-shrink: 0;
  }
  .scaffold-bar { border-left-color: var(--ks2-challenge); }
  .wb-row {
    margin-top: 0.9mm; display: flex; flex-wrap: wrap; align-items: center; gap: 1mm 1.6mm;
  }
  .wb-chip {
    display: inline-flex; align-items: center; gap: 1mm; background: #ffffff;
    border: 1px solid #94a3b8; border-radius: 3px; padding: 0.25mm 1.4mm;
    font-size: 8.1pt; font-weight: 600; color: #0f172a;
  }
  .wb-box {
    width: 2.7mm; height: 2.7mm; border: 1.1px solid #334155; border-radius: 1.5px; display: inline-block;
  }

  /* Primary 10mm–10.5mm solid ruled writing lines */
  .lines-stack {
    display: flex; flex-direction: column; flex: 1; justify-content: space-evenly; min-height: 0;
  }
  .ruled-line {
    height: 9.8mm; border-bottom: 1.2px solid #64748b; width: 100%; flex-shrink: 0;
  }
  .lines-stack .ruled-line {
    flex: 1; height: auto; min-height: 8.8mm; max-height: 11mm;
  }
  .ruled-line.compact-line {
    height: 9.2mm;
  }

  /* Task 2: Chronology Challenge */
  .chrono-grid { display: flex; flex-direction: column; gap: 1.5mm; flex-shrink: 0; }
  .chrono-row {
    display: flex; align-items: center; gap: 2.6mm; font-size: 8.8pt; font-weight: 500; line-height: 1.26;
    background: #f8fafc; border: 1.1px solid #cbd5e1; border-radius: 5px; padding: 1.3mm 2.2mm;
  }
  .order-box {
    width: 7.4mm; height: 7.4mm; border: 1.7px solid #0f172a; border-radius: 4px;
    background: #ffffff; flex-shrink: 0; display: inline-block;
  }

  /* Page 2 running header */
  .ws-subhdr {
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1.8px solid #0f172a; padding-bottom: 1.2mm;
    font-size: 8pt; font-weight: 800; color: var(--ks2-accent); letter-spacing: 0.03em; flex-shrink: 0;
  }

  /* Task 4: Thinking Heads */
  .heads-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
  .head-card {
    border: 1.3px solid #64748b; border-left: 4px solid #0f172a; border-radius: 6px;
    padding: 1.8mm 2.4mm; background: #ffffff;
    display: flex; flex-direction: column; justify-content: flex-start; min-height: 0;
  }
  .head-name {
    display: flex; align-items: center; gap: 1.5mm; font-size: 8.8pt; font-weight: 800; color: #0f172a; margin-bottom: 0.7mm;
  }
  .head-prompt {
    font-size: 8.3pt; font-weight: 500; color: #1e293b; line-height: 1.25; margin-bottom: 0.7mm;
  }
  .head-starter-hint {
    font-size: 7.4pt; line-height: 1.22; color: #1e293b; background: #fffbeb;
    border: 1px solid #fcd34d; border-radius: 3px; padding: 0.6mm 1.5mm; margin-bottom: 0.8mm; flex-shrink: 0;
  }

  /* Task 3 Visual Investigation (Carbon SVG + Scaffold) */
  .task3-visual-grid {
    display: grid; grid-template-columns: 54mm 1fr; gap: 3mm; align-items: stretch; flex: 1; min-height: 0;
  }
  .task3-svg-frame {
    border: 1.2px dashed #b45309; border-radius: 6px; background: #fdfbf7; padding: 1.4mm;
    display: flex; flex-direction: column; justify-content: space-between; align-items: center; min-height: 0;
  }
  .task3-svg-slot {
    width: 100%; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center;
  }
  .task3-svg-slot svg {
    width: 100%; height: 100%; max-height: 48mm; display: block;
  }
  .task3-svg-cap {
    font-size: 6.9pt; font-weight: 700; color: #78350f; text-align: center; line-height: 1.18; margin-top: 0.7mm; flex-shrink: 0;
  }
  .task3-q-col {
    display: flex; flex-direction: column; flex: 1; min-height: 0;
  }

  /* Star Challenge + Primary Self-Check Bar */
  .star-line-wrap {
    display: flex; align-items: flex-end; gap: 2mm; margin-top: 1.1mm; flex-shrink: 0;
  }
  .star-tag {
    font-size: 8.2pt; font-weight: 800; color: var(--ks2-challenge); white-space: nowrap; padding-bottom: 0.6mm;
  }
  .self-check-bar {
    margin-top: 1.6mm; padding: 1.2mm 2.4mm; background: #f8fafc;
    border: 1.1px solid #94a3b8; border-radius: 5px;
    display: flex; justify-content: space-between; align-items: center; gap: 6px;
    font-size: 8pt; font-weight: 700; color: #0f172a; flex-shrink: 0;
  }
  .chk-item { display: inline-flex; align-items: center; gap: 1.2mm; }

  .ws-foot {
    display: flex; justify-content: space-between; align-items: center;
    border-top: 1.1px solid #94a3b8; padding-top: 1.3mm; font-size: 7.6pt; color: #475569; font-weight: 600; flex-shrink: 0;
  }
  .ws-pg {
    background: #0f172a; color: #ffffff; padding: 0.6mm 2.5mm; border-radius: 4px; font-weight: 800; font-size: 7.6pt;
  }
`;
}

function formatSourceNoteHtml(rawText, fallbackNote, useFallback) {
  const clean = String(rawText || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const isRealQuote = Boolean(
    clean && (clean.includes('"') || clean.includes('“') || !/^(?:Artefact|Photograph|Map|Painting|Manuscript|Document|Visual)\s+note:/i.test(clean))
  );

  if (isRealQuote) {
    const plainIdx = clean.indexOf('In plain words:');
    const quotePart = plainIdx >= 0 ? clean.slice(0, plainIdx).trim() : clean;
    const glossPart = plainIdx >= 0 ? clean.slice(plainIdx).trim() : '';
    const colonIdx = quotePart.indexOf(':');
    let leadHtml = '';
    if (colonIdx > 0 && colonIdx < 65) {
      leadHtml = `<strong>${esc(quotePart.slice(0, colonIdx + 1))}</strong> ${esc(quotePart.slice(colonIdx + 1).trim())}`;
    } else {
      leadHtml = esc(quotePart);
    }
    const showGloss = glossPart && quotePart.length + glossPart.length <= 310;
    return `<div class="src-clue-note">${leadHtml}${showGloss ? `<div class="src-quote-gloss">${esc(glossPart)}</div>` : ''}</div>`;
  }

  const strippedNote = clean.replace(/^(?:Artefact|Photograph|Map|Painting|Manuscript|Document|Visual)\s+note:\s*/i, '').trim();
  const chosen = useFallback && fallbackNote ? String(fallbackNote).trim() : strippedNote;
  if (!chosen) return '';
  if (/^[^:]{1,42}\bClue\s*(?:\([^)]*\))?:/i.test(chosen)) {
    const cIdx = chosen.indexOf(':');
    return `<div class="src-clue-note"><strong>${esc(chosen.slice(0, cIdx + 1))}</strong> ${esc(chosen.slice(cIdx + 1).trim())}</div>`;
  }
  return `<div class="src-clue-note"><strong>Clue:</strong> ${esc(chosen)}</div>`;
}

function formatSourceCaption(src, fallbackLabel) {
  const cleanCaption = src.title || fallbackLabel || 'Source A';
  const captionHasDate = /\([^)]*\d/.test(cleanCaption);
  const cleanDateText = src.date ? String(src.date).replace(/\s*\(([^)]+)\)/g, ', $1') : '';
  const srcDateSuffix = !captionHasDate && cleanDateText ? ` (${esc(cleanDateText)})` : '';
  return `${esc(cleanCaption)}${srcDateSuffix}`;
}

/**
 * Renders the 2-Page Primary Enquiry Spread (shared by single-lesson worksheets and 16-page pupil workbooks).
 */
function renderKs2TwoPageMissionHtml({
  unitId = '',
  unitKickerPrefix,
  lesson,
  idx,
  totalLessons = 6,
  pageNumStart = 1,
  totalPages = 2,
  pageClass = 'worksheet-page',
  srcImg = '',
  resolveImage = null,
  chronoItems = [],
  heads = { headA: 'Eyewitness A', promptA: 'What did you see?', headB: 'Historian', promptB: 'Why did this matter?' },
  srcClueNote = '',
  srcStarter = 'Looking closely at Source A, I can spot...',
  compactTitle = '',
  quickExplainPrompt = 'Which of these four events changed history the most, and why?',
  task3Svg = '',
  task3Caption = '',
  starterA = '',
  starterB = '',
}) {
  const isStandaloneWorksheet = pageClass === 'worksheet-page';
  const task1 = (lesson.tasks && lesson.tasks[0]) || {};
  const task2 = (lesson.tasks && lesson.tasks[1]) || {};
  const task3 =
    (lesson.tasks || []).find((t) => t.type === 'big_question') || (lesson.tasks && lesson.tasks[2]) || {};

  const sources = Array.isArray(lesson.sources) ? lesson.sources : [];
  const t1Question = String(task1.question || sources[0]?.question || 'What historical clues can you spot in Source A?');
  const refMatches = [...t1Question.matchAll(/Source\s+([A-E])/gi)].map((m) => m[1].toUpperCase());
  const uniqRefs = [...new Set(refMatches)];

  let primarySrc = null;
  let secondarySrc = null;
  let primaryIdx = 0;
  if (Array.isArray(task1.source_ids) && task1.source_ids.length) {
    primarySrc = sources.find((x) => x.id === task1.source_ids[0]) || null;
    if (task1.source_ids[1]) secondarySrc = sources.find((x) => x.id === task1.source_ids[1]) || null;
    if (primarySrc) primaryIdx = sources.indexOf(primarySrc);
  } else if (task1.source_id) {
    primarySrc = sources.find((x) => x.id === task1.source_id) || null;
    if (primarySrc) primaryIdx = sources.indexOf(primarySrc);
  }
  if (!primarySrc) {
    primaryIdx = uniqRefs.length ? uniqRefs[0].charCodeAt(0) - 65 : 0;
    primarySrc = sources[primaryIdx] || sources[0] || {};
    const secondaryIdx = uniqRefs.length > 1 ? uniqRefs[1].charCodeAt(0) - 65 : -1;
    secondarySrc = secondaryIdx >= 0 && sources[secondaryIdx] ? sources[secondaryIdx] : null;
  }

  const getImg = (srcObj, fallback = '') => {
    const rel = srcObj?.image || srcObj?.src || '';
    if (!rel) return fallback;
    return typeof resolveImage === 'function' ? resolveImage(rel) : rel;
  };

  const primaryImg = getImg(primarySrc, srcImg || (typeof resolveImage === 'function' ? resolveImage(lesson.narrative_blocks?.[0]?.image) : ''));
  const secondaryImg = secondarySrc ? getImg(secondarySrc, '') : '';

  const vocabPills = (lesson.vocab || [])
    .slice(0, 5)
    .map((v) => {
      const term = String(v.term || '').trim();
      const syl = String(v.syllables || '').trim();
      const showSyl = Boolean(syl && syl.toLowerCase() !== term.toLowerCase());
      return `<span class="kw-pill"><span class="kw-chk"></span><strong>${esc(term)}</strong>${showSyl ? ` <span class="kw-syl">(${esc(syl)})</span>` : ''}</span>`;
    })
    .join(' ');

  const task1Wb = renderTickableWordBank(task1.word_bank || task1.key_terms || []);
  const task2Wb = renderTickableWordBank(task2.word_bank || task2.key_terms || []);
  const task3Wb = renderTickableWordBank(task3.word_bank || task3.key_terms || []);

  const forceRelabel = Boolean((Array.isArray(task1.source_ids) && task1.source_ids.length) || task1.source_id);
  const relabelCap = (cap, letter) => forceRelabel ? String(cap).replace(/^Source\s+[A-E]:\s*/i, `Source ${letter}: `) : cap;
  const primaryLetter = forceRelabel ? 'A' : (uniqRefs[0] || 'A');
  const primaryCap = relabelCap(formatSourceCaption(primarySrc, `Source ${primaryLetter}`), 'A');
  const secondaryLetter = forceRelabel ? 'B' : (uniqRefs[1] || 'B');
  const secondaryCap = secondarySrc ? relabelCap(formatSourceCaption(secondarySrc, `Source ${secondaryLetter}`), 'B') : '';
  const primaryText = primarySrc.text || primarySrc.extract || primarySrc.quote || primarySrc.content || '';
  const sourceNoteHtml = formatSourceNoteHtml(primaryText, srcClueNote, forceRelabel || primaryIdx === 0);

  const sourceVisualBoxHtml =
    secondarySrc && secondaryImg
      ? `<div class="src-dual-imgs">
          <div class="src-dual-card">
            <img src="${primaryImg}" alt="${primaryCap}" />
            <div class="src-dual-cap">${primaryCap}</div>
          </div>
          <div class="src-dual-card">
            <img src="${secondaryImg}" alt="${secondaryCap}" />
            <div class="src-dual-cap">${secondaryCap}</div>
          </div>
        </div>`
      : `<img src="${primaryImg}" alt="${primaryCap}" />
        <div class="archival-caption">${primaryCap}</div>`;

  const rawTitle = compactTitle || String(lesson.title || `Lesson ${idx + 1}`).replace(/^Enquiry\s*\d+:\s*/i, '').trim();
  const displayH1 = `Lesson ${idx + 1}: ${rawTitle}`;
  const subHdrTitle = rawTitle.split('—')[0].trim().toUpperCase();
  const enquiryQ = lesson.enquiryQuestion || lesson.enquiry || 'What can historical clues tell us about this period?';

  const wrapPageInner = (innerHtml) => {
    if (!isStandaloneWorksheet) return innerHtml;
    return `
    <div class="cut-guide-top">${SVG_SCISSORS}Cut along dashed line to stick neatly into exercise book</div>
    <div class="exercise-book-cutline">
      ${innerHtml}
    </div>`;
  };

  const page1Inner = `
    <div class="ws-hdr">
      <div>
        <div class="ws-kicker">${esc(unitKickerPrefix)} • LESSON ${idx + 1} OF ${totalLessons} • PRIMARY HISTORY</div>
        <h1>${esc(displayH1)}</h1>
        <div class="ws-eq">Big Question: ${esc(enquiryQ)}</div>
      </div>
      <div class="ws-name-box">
        <div class="name-row"><span>Name:</span><span class="name-line"></span></div>
        <div class="name-row"><span>Date:</span><span class="name-line"></span></div>
      </div>
    </div>

    <div class="kw-strip">
      <span class="kw-label">Tick Key Words Used:</span> ${vocabPills}
    </div>

    <!-- TASK 1: SOURCE DETECTIVE -->
    <div class="task-box flex-grow-card">
      <div class="task-title"><span class="t-badge accent">TASK 1</span> Source Detective — Inspect the Clue</div>
      <div class="src-grid">
        <div class="src-img-box">
          ${sourceVisualBoxHtml}
          ${sourceNoteHtml}
        </div>
        <div class="src-q-col">
          <p class="q-item"><strong>1.</strong> ${esc(t1Question)}</p>
          <div class="starter-hint">
            <div><strong>Sentence Starter:</strong> "${esc(task1.starter || srcStarter)}"</div>
            ${task1Wb ? `<div class="wb-row"><strong>Word Bank:</strong> ${task1Wb}</div>` : ''}
          </div>
          <div class="lines-stack">
            ${renderRuledLines(4)}
          </div>
        </div>
      </div>
    </div>

    <!-- TASK 2: CHRONOLOGY CHALLENGE (3 LINES + INLINE STARTER ON 2b) -->
    <div class="task-box">
      <div class="task-title"><span class="t-badge amber">TASK 2</span> Put History in Order — Number 1 (Earliest) to 4 (Latest)</div>
      <div class="chrono-grid">
        ${chronoItems
          .map(
            (c) => `
          <div class="chrono-row">
            <span class="order-box"></span>
            <span>${esc(c)}</span>
          </div>`
          )
          .join('')}
      </div>
      <p class="q-item" style="margin-top:1.8mm;margin-bottom:0.4mm;"><strong>2b. Quick Explain:</strong> ${esc(quickExplainPrompt)} <span class="q-inline-starter">(Start with: "I think... because...")</span></p>
      ${renderRuledLines(3, 'compact-line')}
    </div>

    <div class="ws-foot">
      <span>HistoryStep • Key Stage 2 Primary History</span>
      <span class="ws-pg">Page ${pageNumStart} of ${totalPages}</span>
    </div>`;

  const svgEntry = unitId && KS2_TASK3_SVGS[unitId] ? KS2_TASK3_SVGS[unitId][idx] : null;
  const resolvedTask3Svg = task3Svg || (svgEntry && svgEntry.svg) || '';
  const resolvedTask3Cap = task3Caption || (svgEntry && svgEntry.caption) || '';
  const headEntry = unitId && KS2_HEAD_STARTERS[unitId] ? KS2_HEAD_STARTERS[unitId][idx] : null;
  const resolvedStarterA = starterA || (headEntry && headEntry.starterA) || '';
  const resolvedStarterB = starterB || (headEntry && headEntry.starterB) || '';
  const hasDualHeadStarters = Boolean(resolvedStarterA || resolvedStarterB);

  const task3ContentHtml = resolvedTask3Svg
    ? `<div class="task3-visual-grid">
        <div class="task3-svg-frame">
          <div class="task3-svg-slot">${withLexendSvgFont(resolvedTask3Svg, false)}</div>
          ${resolvedTask3Cap ? `<p class="task3-svg-cap">${esc(resolvedTask3Cap)}</p>` : ''}
        </div>
        <div class="task3-q-col">
          <p class="q-item">${esc(task2.question || 'Explain why this historical development mattered so much.')}</p>
          <div class="starter-hint">
            <div><strong>Sentence Starter:</strong> "${esc(task2.starter || 'This mattered to people at the time because...')}"</div>
            ${task2Wb ? `<div class="wb-row"><strong>Word Bank:</strong> ${task2Wb}</div>` : ''}
          </div>
          <div class="lines-stack">
            ${renderRuledLines(3)}
          </div>
        </div>
      </div>`
    : `<p class="q-item">${esc(task2.question || 'Explain why this historical development mattered so much.')}</p>
      <div class="starter-hint">
        <div><strong>Sentence Starter:</strong> "${esc(task2.starter || 'This mattered to people at the time because...')}"</div>
        ${task2Wb ? `<div class="wb-row"><strong>Word Bank:</strong> ${task2Wb}</div>` : ''}
      </div>
      <div class="lines-stack">
        ${renderRuledLines(3)}
      </div>`;

  const page2Inner = `
    <div class="ws-subhdr">
      <span>LESSON ${idx + 1} CONTINUED • ${esc(subHdrTitle)}</span>
      <span>KEY STAGE 2 HISTORY</span>
    </div>

    <!-- TASK 3: VISUAL INVESTIGATION / CAUSE & CONSEQUENCE -->
    <div class="task-box flex-grow-card">
      <div class="task-title"><span class="t-badge green">TASK 3</span> ${resolvedTask3Svg ? 'Visual Investigation — Inspect the Diagram Clue' : 'Why Did It Matter? — Cause &amp; Consequence'}</div>
      ${task3ContentHtml}
    </div>

    <!-- TASK 4: THINKING HEADS -->
    <div class="task-box">
      <div class="task-title"><span class="t-badge pink">TASK 4</span> Two Points of View — Thinking Heads</div>
      <div class="heads-grid">
          <div class="head-card">
          <div class="head-name">${SVG_SPEECH} ${esc(heads.headA)}</div>
          <div class="head-prompt">${esc(heads.promptA)}</div>
          ${resolvedStarterA ? `<div class="head-starter-hint"><strong>Starter:</strong> &ldquo;${esc(resolvedStarterA)}&rdquo;</div>` : ''}
          ${renderRuledLines(3, 'compact-line')}
        </div>
        <div class="head-card">
          <div class="head-name">${SVG_SPEECH} ${esc(heads.headB)}</div>
          <div class="head-prompt">${esc(heads.promptB)}</div>
          ${resolvedStarterB ? `<div class="head-starter-hint"><strong>Starter:</strong> &ldquo;${esc(resolvedStarterB)}&rdquo;</div>` : ''}
          ${renderRuledLines(3, 'compact-line')}
        </div>
      </div>
    </div>

    <!-- TASK 5: BIG QUESTION CHALLENGE -->
    <div class="task-box challenge flex-grow-card-lg">
      <div class="task-title"><span class="t-badge purple">TASK 5</span> Big Question Challenge — Show What You Know</div>
      <p class="q-item">${esc(enquiryQ)}</p>
      <div class="scaffold-bar">
        <div><strong>Sentence Starter:</strong> "${esc(task3.starter || 'Historical evidence shows that...')}"</div>
        ${task3Wb ? `<div class="wb-row"><strong>Word Bank:</strong> ${task3Wb}</div>` : ''}
      </div>
      <div class="lines-stack">
        ${renderRuledLines(4)}
      </div>
      <div class="star-line-wrap">
        <span class="star-tag">★ Challenge (extra fact or date):</span>
        <div class="ruled-line" style="height:8.2mm;flex:1;"></div>
      </div>
      <div class="self-check-bar">
        <span>My Check:</span>
        <span class="chk-item"><span class="kw-chk"></span>Used a Key Word</span>
        <span class="chk-item"><span class="kw-chk"></span>Capital letters &amp; full stops</span>
        <span class="chk-item"><span class="kw-chk"></span>Used a clue or date</span>
      </div>
    </div>

    <div class="ws-foot">
      <span>HistoryStep • Key Stage 2 Primary History</span>
      <span class="ws-pg">Page ${pageNumStart + 1} of ${totalPages}</span>
    </div>`;

  return `
  <!-- MISSION ${idx + 1} PAGE A -->
  <div class="${pageClass}">
    ${wrapPageInner(page1Inner)}
  </div>

  <!-- MISSION ${idx + 1} PAGE B -->
  <div class="${pageClass}">
    ${wrapPageInner(page2Inner)}
  </div>`;
}

function buildKs2MasterWorkbookDocument({
  unitId,
  shortTitle,
  subtitle = '',
  dateBadge = '',
  enquiry,
  heroImg,
  heroAlt,
  heroPos = 'center center',
  mapImg,
  mapTitle = 'Unit Reference Map',
  accent = '#1e3a8a',
  accentDark = '#0f172a',
  lessons = [],
  missionsHtml = '',
  finaleTitle = 'GRAND FINALE • EVIDENCE DECODER & FINAL VERDICT',
  finalePairs = [],
  finalePromptClues = '',
  certDesc = '',
  css,
}) {
  const cleanTitle = (t) => String(t || '').replace(/^Enquiry\s*\d+:\s*/i, '').trim();
  const splitTitleDate = (t) => {
    const clean = cleanTitle(t);
    const m = clean.match(/^(.*?)\s*\(([^()]{3,32})\)\s*$/);
    if (m) return { main: m[1].trim(), dates: m[2].trim() };
    return { main: clean, dates: '' };
  };

  // Extract up to 12 deduplicated Key Words cleanly from data/*.json lessons (zero prose changes)
  const bigWords = [];
  const seenWords = new Set();
  for (const l of lessons) {
    const rawList = Array.isArray(l.vocab) ? l.vocab : Array.isArray(l.vocabulary) ? l.vocabulary : [];
    let picked = 0;
    for (const v of rawList) {
      const term = String(typeof v === 'string' ? v : (v && (v.term || v.word)) || '').trim();
      if (!term) continue;
      const key = term.toLowerCase();
      if (seenWords.has(key)) continue;
      seenWords.add(key);
      bigWords.push(term);
      picked++;
      if (picked >= 2 || bigWords.length >= 12) break;
    }
    if (bigWords.length >= 12) break;
  }

  const answerBankShuffled =
    finalePairs.length === 4
      ? [finalePairs[2].right, finalePairs[0].right, finalePairs[3].right, finalePairs[1].right].join(' • ')
      : finalePairs.map((f) => f.right).join(' • ');

  const finaleLinesHtml = renderRuledLines(13);

  const KS2_COVER_PALETTES = {
    ks2_ancient_egypt: { dark: '#172554', mid: '#1e3a8a', gold: '#f59e0b', tint: '#fffbeb' },
    ks2_stone_to_iron_age: { dark: '#14532d', mid: '#166534', gold: '#d97706', tint: '#fefce8' },
    ks2_romans: { dark: '#7f1d1d', mid: '#991b1b', gold: '#eab308', tint: '#fef2f2' },
    ks2_anglo_saxons_vikings: { dark: '#0f172a', mid: '#1e3a8a', gold: '#0ea5e9', tint: '#f0f9ff' },
    ks2_ancient_greece: { dark: '#1e3a8a', mid: '#1d4ed8', gold: '#f59e0b', tint: '#eff6ff' },
    ks2_early_islamic_baghdad: { dark: '#064e3b', mid: '#065f46', gold: '#f59e0b', tint: '#ecfdf5' },
    ks2_maya_civilisation: { dark: '#14532d', mid: '#15803d', gold: '#ea580c', tint: '#f0fdf4' },
    ks2_kingdom_of_benin: { dark: '#7c2d12', mid: '#9a3412', gold: '#f59e0b', tint: '#fff7ed' },
    ks2_victorian_britain: { dark: '#3b0764', mid: '#581c87', gold: '#eab308', tint: '#faf5ff' },
    ks2_crime_and_punishment: { dark: '#0f172a', mid: '#1e293b', gold: '#dc2626', tint: '#f8fafc' },
    ks2_local_history_detective: { dark: '#134e4a', mid: '#0f766e', gold: '#f59e0b', tint: '#f0fdfa' },
  };
  const pal = KS2_COVER_PALETTES[unitId] || { dark: accentDark, mid: accent, gold: '#f59e0b', tint: '#f8fafc' };
  const titleFontPt = shortTitle.length <= 15 ? '38pt' : shortTitle.length <= 21 ? '32pt' : '27.5pt';

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  ${KS2_ENGINE_META_TAG}
  <title>KS2 ${esc(shortTitle)} • 16-Page Illustrated Pupil Workbook${dateBadge ? ` (${esc(dateBadge)})` : ''}</title>
  <link rel="icon" href="data:,">
  ${KS2_WORKSHEET_FONT_LINK}
  <style>${css}</style>
</head>
<body>
  <div class="screen-toolbar">
    <div style="font-size:9pt;font-weight:700;">KS2 ${esc(shortTitle)} • 16-Page Illustrated Pupil Workbook</div>
    <div>
      <a href="/?view=lessons&unit=${esc(unitId)}">← Back to Unit</a>
      <a href="/pdfs/${esc(unitId)}_pupil_workbook.pdf" download>⬇ Download PDF</a>
      <button class="ws-print-btn" onclick="window.print()">🖨 Print Workbook</button>
    </div>
  </div>

  <!-- PAGE 1: HIGH-IMPACT PRIMARY BOOK-JACKET COVER (ZERO TABLE OF CONTENTS CLUTTER) -->
  <div class="wb-page">
    <div style="flex:1; border:2.5px solid ${pal.dark}; border-radius:12px; overflow:hidden; background:${pal.tint}; display:flex; flex-direction:column; justify-content:space-between; min-height:0;">
      <!-- Era Masthead Banner -->
      <div style="background:linear-gradient(135deg, ${pal.dark} 0%, ${pal.mid} 100%); border-bottom:4.5px solid ${pal.gold}; padding:4.2mm 5.5mm 4.6mm; color:#ffffff; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="background:${pal.gold}; color:#0f172a; padding:2px 10px; border-radius:99px; font-size:7.8pt; font-weight:800; letter-spacing:0.04em;">HISTORYSTEP &bull; KEY STAGE 2 WORKBOOK</span>
          <span style="font-size:7.6pt; font-weight:700; color:#0f172a; background:#ffffff; border-radius:99px; padding:2px 10px;" data-department-name="The History Department"><span class="school-brand-target">The History Department</span></span>
        </div>
        <h1 style="font-size:${titleFontPt}; font-weight:800; color:#ffffff; line-height:1.05; margin:2.4mm 0 1.6mm; letter-spacing:-0.02em;">${esc(shortTitle)}</h1>
        ${(subtitle || dateBadge) ? `<div style="font-size:10.2pt; font-weight:700; color:#fde68a; line-height:1.25;">${subtitle ? esc(subtitle) : ''}${subtitle && dateBadge ? ' &bull; ' : ''}${dateBadge ? esc(dateBadge) : ''}</div>` : ''}
      </div>

      <!-- Dominant Hero Poster + Overlaid Enquiry Hook -->
      <div style="margin:3.8mm 4.8mm 0; position:relative; flex:1; min-height:110mm; border-radius:10px; overflow:hidden; border:2.2px solid #0f172a; background:#0f172a;">
        <img src="${heroImg}" alt="${esc(heroAlt || shortTitle)}" style="width:100%; height:100%; object-fit:cover; object-position:${esc(heroPos)}; display:block;" />
        <div style="position:absolute; left:0; right:0; bottom:0; background:linear-gradient(180deg, rgba(15,23,42,0.06) 0%, rgba(15,23,42,0.86) 28%, rgba(15,23,42,0.96) 100%); padding:7mm 5mm 4mm; color:#ffffff;">
          <div style="display:inline-block; background:${pal.gold}; color:#0f172a; font-size:7.6pt; font-weight:800; letter-spacing:0.05em; padding:1.5px 8px; border-radius:4px; margin-bottom:1.4mm;">CAN YOU SOLVE THE BIG QUESTION?</div>
          <div style="font-size:12.4pt; font-weight:700; color:#ffffff; line-height:1.28;">${esc(enquiry)}</div>
        </div>
      </div>

      <!-- 3 Illustrated Promise Tiles -->
      <div style="margin:3.4mm 4.8mm 0; display:grid; grid-template-columns:repeat(3, 1fr); gap:2.8mm; flex-shrink:0;">
        <div style="background:#fef3c7; border:1.5px solid #92400e; border-radius:8px; padding:2.2mm 2.8mm; display:flex; align-items:center; gap:2.4mm;">
          <svg viewBox="0 0 36 36" width="28" height="28" style="flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">
            <circle cx="15" cy="15" r="9" fill="#ffffff" stroke="#92400e" stroke-width="2.6"/>
            <line x1="21.5" y1="21.5" x2="31" y2="31" stroke="#92400e" stroke-width="3.6" stroke-linecap="round"/>
          </svg>
          <div>
            <div style="font-size:9.3pt; font-weight:800; color:#92400e; line-height:1.15;">6 Missions</div>
            <div style="font-size:7.6pt; font-weight:600; color:#0f172a;">Real clues &amp; sources</div>
          </div>
        </div>
        <div style="background:#e0f2fe; border:1.5px solid #0369a1; border-radius:8px; padding:2.2mm 2.8mm; display:flex; align-items:center; gap:2.4mm;">
          <svg viewBox="0 0 36 36" width="28" height="28" style="flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">
            <circle cx="18" cy="18" r="13" fill="#ffffff" stroke="#0369a1" stroke-width="2.4"/>
            <polygon points="18,8 22,18 18,28 14,18" fill="#0369a1"/>
            <polygon points="18,8 22,18 14,18" fill="#f59e0b"/>
          </svg>
          <div>
            <div style="font-size:9.3pt; font-weight:800; color:#0c4a6e; line-height:1.15;">Visual Clues</div>
            <div style="font-size:7.6pt; font-weight:600; color:#0f172a;">Maps &amp; viewpoints</div>
          </div>
        </div>
        <div style="background:#dcfce7; border:1.5px solid #065f46; border-radius:8px; padding:2.2mm 2.8mm; display:flex; align-items:center; gap:2.4mm;">
          <svg viewBox="0 0 36 36" width="28" height="28" style="flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">
            <polygon points="18,4 22,13 32,14 25,21 27,31 18,26 9,31 11,21 4,14 14,13" fill="#fde047" stroke="#065f46" stroke-width="2"/>
          </svg>
          <div>
            <div style="font-size:9.3pt; font-weight:800; color:#065f46; line-height:1.15;">Final Award</div>
            <div style="font-size:7.6pt; font-weight:600; color:#0f172a;">Badge to colour!</div>
          </div>
        </div>
      </div>

      <!-- Chunky Primary Belongs-To Nameplate -->
      <div style="margin:3.4mm 4.8mm 4.2mm; background:#ffffff; border:2px solid ${pal.dark}; border-radius:9px; overflow:hidden; flex-shrink:0;">
        <div style="background:${pal.dark}; color:#ffffff; padding:1.4mm 4mm; font-size:8.2pt; font-weight:800; letter-spacing:0.05em;">
          THIS HISTORICAL DETECTIVE WORKBOOK BELONGS TO:
        </div>
        <div style="display:flex; align-items:center; gap:4mm; padding:2.6mm 4mm 3mm;">
          <div style="flex:1; display:flex; flex-direction:column; gap:2.6mm;">
            <div style="display:flex; align-items:flex-end; gap:6px; font-size:10.4pt; font-weight:800; color:#0f172a;">
              <span>Name:</span>
              <span style="flex:1; border-bottom:1.6px solid #334155; height:6.6mm;"></span>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:5mm; font-size:9.6pt; font-weight:700; color:#0f172a;">
              <div style="display:flex; align-items:flex-end; gap:5px;"><span>Class:</span><span style="flex:1; border-bottom:1.4px solid #475569; height:5.8mm;"></span></div>
              <div style="display:flex; align-items:flex-end; gap:5px;"><span>Teacher:</span><span style="flex:1; border-bottom:1.4px solid #475569; height:5.8mm;"></span></div>
            </div>
          </div>
          <div style="flex-shrink:0; text-align:center;">
            <svg viewBox="0 0 54 58" width="46" height="50" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 6 H48 V30 C48 43 27 52 27 52 C27 52 6 43 6 30 Z" fill="#ffffff" stroke="${pal.dark}" stroke-width="2.4"/>
              <polygon points="27,15 30,22 38,22 32,27 34,35 27,30 20,35 22,27 16,22 24,22" fill="#ffffff" stroke="${pal.dark}" stroke-width="1.8"/>
            </svg>
            <div style="font-size:6pt; font-weight:800; color:#475569; letter-spacing:0.04em; margin-top:-2px;">MY BADGE</div>
          </div>
        </div>
      </div>
    </div>

    <div class="ws-foot" style="margin-top:1.8mm;">
      <span>HistoryStep &bull; Print Spec: A3 Saddle-Stitch Booklet (4 Sheets) or A4 Stapled</span>
      <span class="ws-pg">Page 1 of 16</span>
    </div>
  </div>

  <!-- PAGE 2: HISTORIAN GUIDE, REFERENCE MAP & UNIT MISSION TRACKER -->
  <div class="wb-page">
    <div class="ws-subhdr">
      <span>HOW TO WORK LIKE A HISTORIAN &amp; MISSION TRACKER</span>
      <span>KEY STAGE 2</span>
    </div>
    <div style="background:#f8fafc; border:1.3px solid #94a3b8; border-left:4.5px solid ${accent}; border-radius:6px; padding:2.2mm 3.2mm; flex-shrink:0;">
      <div style="font-size:8.5pt; font-weight:800; color:#0f172a; margin-bottom:0.6mm;">How to Work Like a Key Stage 2 Historian</div>
      <p style="font-size:7.8pt; line-height:1.34; color:#1e293b;"><strong>1. Say Key Words Aloud:</strong> Use the syllable guide on every mission and tick words off below as you master them. &nbsp;&bull;&nbsp; <strong>2. Inspect the Clues:</strong> Study every photograph, artefact, and diagram carefully before writing. &nbsp;&bull;&nbsp; <strong>3. Check Your Work:</strong> Use the <em>Sentence Starter</em> and your <strong>My Check</strong> list!</p>
    </div>

    <div style="flex:1; min-height:0; display:flex; flex-direction:column; align-items:center; justify-content:center; border:1.3px solid #94a3b8; border-radius:7px; padding:2mm; background:#ffffff;">
      <img src="${mapImg}" alt="${esc(mapTitle)}" style="max-height:120mm; width:auto; max-width:100%; object-fit:contain; display:block;" />
    </div>

    <div style="border:1.4px solid #334155; border-radius:7px; padding:2.3mm 3mm; background:#ffffff; flex-shrink:0;">
      <div style="font-size:8.4pt; font-weight:800; color:#0f172a; border-bottom:1px solid #cbd5e1; padding-bottom:1mm; margin-bottom:1.8mm;">
        Unit Knowledge Organiser &bull; Tick Off Your 6 Missions &amp; 12 Big Words
      </div>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:1.6mm; margin-bottom:2.2mm;">
        ${lessons
          .slice(0, 6)
          .map((l, i) => {
            const parts = splitTitleDate(l.title);
            return `
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:3px solid ${pal.mid}; border-radius:5px; padding:1.4mm 2mm; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:3px; margin-bottom:0.4mm;">
            <span style="font-size:7pt; font-weight:800; color:${pal.mid};">Mission 0${i + 1}</span>
            <span style="font-size:6.6pt; font-weight:700; color:#334155; white-space:nowrap;">pp. ${3 + i * 2}–${4 + i * 2} &#9744;</span>
          </div>
          <div style="font-size:7.3pt; font-weight:700; color:#0f172a; line-height:1.18;">${esc(parts.main)}</div>
          ${parts.dates ? `<div style="font-size:6.4pt; font-weight:600; color:#475569; margin-top:0.3mm;">${esc(parts.dates)}</div>` : ''}
        </div>`;
          })
          .join('')}
      </div>
      ${
        bigWords.length > 0
          ? `<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:5px; padding:1.8mm 2.4mm;">
        <div style="font-size:7.4pt; font-weight:800; color:${accent}; margin-bottom:1.2mm; text-transform:uppercase;">Big History Words to Tick Off When You Can Explain Them:</div>
        <div style="display:flex; flex-wrap:wrap; gap:1.4mm;">
          ${bigWords.map((w) => `<span style="display:inline-flex; align-items:center; gap:3.5px; background:#ffffff; border:1px solid #94a3b8; border-radius:4px; padding:0.7mm 2mm; font-size:7.6pt; font-weight:700; color:#0f172a;"><span class="kw-chk"></span>${esc(w)}</span>`).join('')}
        </div>
      </div>`
          : ''
      }
    </div>

    <div class="ws-foot">
      <span>HistoryStep • Key Stage 2 Illustrated Pupil Workbook</span>
      <span class="ws-pg">Page 2 of 16</span>
    </div>
  </div>

  ${missionsHtml}

  <!-- PAGE 15: GRAND FINALE SYNOPTIC REVIEW -->
  <div class="wb-page">
    <div class="ws-subhdr">
      <span>${esc(finaleTitle)}</span>
      <span>WHOLE-UNIT REVIEW</span>
    </div>
    <div class="task-box">
      <div class="task-title"><span class="t-badge amber">FINALE A</span> Evidence Decoder • Match Each Clue Pair to Its Theme</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:2.4mm; font-size:8.4pt;">
        ${finalePairs
          .map(
            (fp, idx) =>
              `<div style="padding:2mm 2.6mm; background:#f8fafc; border:1.1px solid #94a3b8; border-radius:5px; display:flex; flex-direction:column; gap:1.8mm;">
                <div>${idx + 1}. <strong>${esc(fp.left)}</strong></div>
                <div style="display:flex; align-items:flex-end; gap:5px; font-size:7.8pt; font-weight:700; color:#334155;"><span>Theme:</span><span style="flex:1; border-bottom:1.2px solid #475569; height:3.8mm;"></span></div>
              </div>`,
          )
          .join('\n        ')}
      </div>
      <div style="font-size:8pt; color:#0f172a; margin-top:2mm; font-weight:700; background:#fffbeb; border:1px solid #fcd34d; border-radius:4px; padding:1.2mm 2.2mm;">Answer Bank: ${esc(answerBankShuffled)}</div>
    </div>

    <div class="task-box challenge" style="flex:1; display:flex; flex-direction:column; justify-content:space-between; margin:1mm 0;">
      <div style="flex-shrink:0;">
        <div class="task-title"><span class="t-badge purple">FINALE B</span> Your Final Verdict • Answering the Whole-Unit Big Question</div>
        <p class="q-item">${esc(enquiry)}</p>
        <div class="starter-hint" style="margin-bottom:1.5mm;">
          <div><strong>Paragraph 1 Starter:</strong> <em>“Across <strong>${esc(shortTitle)}</strong>, one of the most important changes or achievements was...”</em></div>
          <div style="margin-top:0.8mm;"><strong>Paragraph 2 Starter:</strong> <em>“Historians can prove this using clues such as <strong>${esc(finalePromptClues)}</strong> because...”</em></div>
        </div>
      </div>
      <div class="lines-stack">
        ${finaleLinesHtml}
      </div>
      <div class="self-check-bar">
        <span>My Check:</span>
        <span class="chk-item"><span class="kw-chk"></span>Used historical evidence</span>
        <span class="chk-item"><span class="kw-chk"></span>Clear chronological order</span>
        <span class="chk-item"><span class="kw-chk"></span>Capital letters &amp; full stops</span>
      </div>
    </div>

    <div class="ws-foot">
      <span>HistoryStep • Key Stage 2 Illustrated Pupil Workbook</span>
      <span class="ws-pg">Page 15 of 16</span>
    </div>
  </div>

  <!-- PAGE 16: BACK COVER CERTIFICATE (COLOUR-IN CREST + REFLECTION + TEACHER FEEDBACK) -->
  <div class="wb-page">
    <div style="flex:1; border:3px double ${accent}; border-radius:10px; padding:6.5mm 8mm; background:#ffffff; display:flex; flex-direction:column; justify-content:space-between; gap:4mm;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:5mm; border-bottom:1.6px solid #e2e8f0; padding-bottom:3.5mm;">
        <div style="text-align:left;">
          <div style="font-size:8.2pt; font-weight:800; color:${accent}; letter-spacing:0.08em; text-transform:uppercase;">HistoryStep • Key Stage 2 Primary History</div>
          <h1 style="font-size:21pt; font-weight:800; color:${accentDark}; margin:1.5mm 0 1mm; line-height:1.08;">Junior Historian Award</h1>
          <div style="font-size:10pt; font-weight:700; color:${accent};">${esc(shortTitle)}${subtitle ? ` — ${esc(subtitle)}` : ''}</div>
        </div>
        <div style="flex-shrink:0; text-align:center;">
          <svg viewBox="0 0 84 84" width="74" height="74" font-family="Lexend, Segoe UI, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">
            <circle cx="42" cy="36" r="30" fill="#ffffff" stroke="#0f172a" stroke-width="2" stroke-dasharray="4 2"/>
            <circle cx="42" cy="36" r="24" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
            <polygon points="42,17 47,29 60,29 50,37 54,50 42,42 30,50 34,37 24,29 37,29" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
            <polygon points="28,62 22,80 32,74 37,81 39,65" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
            <polygon points="56,62 62,80 52,74 47,81 45,65" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
          </svg>
          <div style="font-size:6.4pt; font-weight:800; color:#475569; letter-spacing:0.05em;">COLOUR YOUR CREST!</div>
        </div>
      </div>

      <div style="text-align:center; padding:3mm 4mm; background:#f8fafc; border:1.2px solid #cbd5e1; border-radius:8px;">
        <p style="font-size:9.8pt; font-weight:700; color:#334155; margin-bottom:3mm;">This certificate proudly recognises that</p>
        <div style="border-bottom:2px solid #0f172a; width:82%; margin:0 auto 3.5mm; height:9mm;"></div>
        <p style="font-size:9.3pt; line-height:1.5; color:#1e293b; max-width:150mm; margin:0 auto;">
          ${certDesc}
        </p>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:4.5mm; flex:1; min-height:0;">
        <div style="border:1.4px solid #334155; border-radius:7px; padding:3.5mm 4mm; background:#ffffff; display:flex; flex-direction:column; justify-content:space-between; gap:3mm;">
          <div style="display:flex; flex-direction:column; gap:3.2mm;">
            <div style="font-size:8.6pt; font-weight:800; color:${accent}; text-transform:uppercase; letter-spacing:0.04em; border-bottom:1.2px solid #cbd5e1; padding-bottom:1.4mm;">My History Reflection</div>
            <div>
              <div style="font-size:8.1pt; font-weight:700; color:#0f172a; margin-bottom:1mm;">My favourite discovery in this topic:</div>
              <div style="border-bottom:1.1px solid #64748b; height:9.2mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.2mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.2mm;"></div>
            </div>
            <div>
              <div style="font-size:8.1pt; font-weight:700; color:#0f172a; margin-bottom:1.6mm;">3 Big History Words I can explain:</div>
              <div style="display:flex; flex-direction:column; gap:2.4mm;">
                ${[1, 2, 3].map((n) => `
                <div style="border:1px solid #94a3b8; border-radius:5px; padding:1.6mm 2.4mm 2mm; background:#f8fafc;">
                  <div style="display:flex; align-items:flex-end; gap:2mm; font-size:7.6pt; font-weight:700; color:${accent}; margin-bottom:1.2mm;">
                    <span>${n}. Word:</span>
                    <span style="flex:1; border-bottom:1px solid #475569; height:4.8mm;"></span>
                  </div>
                  <div style="display:flex; align-items:flex-end; gap:2mm; font-size:7.4pt; font-weight:600; color:#475569;">
                    <span>Means:</span>
                    <span style="flex:1; border-bottom:1px solid #94a3b8; height:5.4mm;"></span>
                  </div>
                  <div style="border-bottom:1px solid #94a3b8; height:6.2mm;"></div>
                </div>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:8.1pt; font-weight:700; color:#0f172a; margin-bottom:1mm;">One question I still wonder about:</div>
              <div style="border-bottom:1.1px solid #64748b; height:9.2mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.2mm;"></div>
            </div>
          </div>
          <div style="border-top:1.2px solid #cbd5e1; padding-top:2.4mm; text-align:center;">
            <div style="font-size:8pt; font-weight:800; color:#0f172a; margin-bottom:1.6mm; letter-spacing:0.02em;">My Effort — Colour Your Stars!</div>
            <div style="display:flex; justify-content:center; gap:3.5mm; align-items:center;">
              ${[1, 2, 3, 4, 5].map(() => `<svg viewBox="0 0 28 28" width="24" height="24" xmlns="http://www.w3.org/2000/svg"><polygon points="14,2.2 17.5,9.6 25.6,10.6 19.6,16.2 21.2,24.2 14,20.2 6.8,24.2 8.4,16.2 2.4,10.6 10.5,9.6" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/></svg>`).join('')}
            </div>
          </div>
        </div>

        <div style="border:1.4px solid #334155; border-radius:7px; padding:3.5mm 4mm; background:#f8fafc; display:flex; flex-direction:column; justify-content:space-between; gap:3mm;">
          <div style="display:flex; flex-direction:column; gap:3.4mm;">
            <div style="font-size:8.6pt; font-weight:800; color:${accentDark}; text-transform:uppercase; letter-spacing:0.04em; border-bottom:1.2px solid #cbd5e1; padding-bottom:1.4mm;">Teacher Feedback</div>
            <div>
              <div style="font-size:8.1pt; font-weight:700; color:#0f172a; margin-bottom:1mm;">&#9733; Star Strength:</div>
              <div style="border-bottom:1.1px solid #64748b; height:9.4mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.4mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.4mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.4mm;"></div>
            </div>
            <div>
              <div style="font-size:8.1pt; font-weight:700; color:#0f172a; margin-bottom:1mm;">&rarr; Next Step Target:</div>
              <div style="border-bottom:1.1px solid #64748b; height:9.4mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.4mm;"></div>
              <div style="border-bottom:1.1px solid #64748b; height:9.4mm;"></div>
            </div>
            <div style="border:1px solid #cbd5e1; border-radius:5px; padding:2.6mm 3mm; background:#ffffff;">
              <div style="font-size:7.8pt; font-weight:800; color:${accent}; text-transform:uppercase; letter-spacing:0.03em; margin-bottom:2mm;">Junior Historian Skills Checked</div>
              <div style="display:flex; flex-direction:column; gap:2.2mm; font-size:7.6pt; font-weight:600; color:#1e293b; line-height:1.28;">
                ${[
                  'Put key historical events into chronological order',
                  'Used real historical sources as evidence',
                  'Explained causes, changes &amp; impact on people',
                  'Used accurate historical vocabulary in answers',
                ].map((skill) => `
                <div style="display:flex; align-items:center; gap:2.4mm;">
                  <span style="display:inline-block; width:4.2mm; height:4.2mm; border:1.3px solid #334155; border-radius:2px; flex-shrink:0; background:#ffffff;"></span>
                  <span>${skill}</span>
                </div>`).join('')}
              </div>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1.25fr 0.75fr; gap:4.5mm; font-size:7.8pt; font-weight:700; color:#334155; padding-top:2mm;">
            <div>
              <div style="border-bottom:1.3px solid #334155; height:9mm; margin-bottom:1.2mm;"></div>
              <div>Teacher Signature</div>
            </div>
            <div>
              <div style="border-bottom:1.3px solid #334155; height:9mm; margin-bottom:1.2mm;"></div>
              <div>Date</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="ws-foot" style="margin-top:2mm;">
      <span>HistoryStep • Key Stage 2 Illustrated Pupil Workbook</span>
      <span class="ws-pg">Page 16 of 16</span>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Wraps a single 2-page KS2 worksheet in a complete HTML document with v2 engine meta tag & screen toolbar.
 */
function buildKs2SingleWorksheetDocument({
  title,
  toolbarLabel,
  unitId,
  pdfUrl,
  css,
  bodyHtml,
}) {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  ${KS2_ENGINE_META_TAG}
  <title>${esc(title)}</title>
  <link rel="icon" href="data:,">
  ${KS2_WORKSHEET_FONT_LINK}
  <style>${css}</style>
</head>
<body>
  <div class="screen-toolbar">
    <div style="font-size:9pt;font-weight:700;">${esc(toolbarLabel)}</div>
    <div>
      <a href="/?view=lessons&unit=${esc(unitId)}">← Back to Unit</a>
      <a href="${esc(pdfUrl)}" download>⬇ Download PDF</a>
      <button class="ws-print-btn" onclick="window.print()">🖨 Print Worksheet</button>
    </div>
  </div>
  ${bodyHtml}
</body>
</html>`;
}

/**
 * Non-destructive Primary Gold Standard typography & line-clarity layer for ks2_ww2.
 * Preserves 100% of WW2's bespoke Carbon SVGs, dual sources, 3-col timelines, and Page 3 suitcase crafts,
 * while unifying font family (Lexend), eliminating Cinzel/italics, boosting legibility, and crisping ruled lines.
 */
function getKs2Ww2PrimaryOverridesCss() {
  return `
    /* === UNIFIED KS2 PRIMARY ENGINE (${KS2_WORKSHEET_ENGINE_VERSION}) OVERRIDES FOR KS2 WW2 === */
    body,
    .screen-toolbar a,
    .screen-toolbar button,
    .brand-badge,
    .enquiry-banner h1,
    .enquiry-question,
    .story-prose,
    .task-num-title,
    .step-title,
    .step-desc,
    .step-prompt,
    .ledger-item-title,
    .ledger-reason-prompt,
    .head-name,
    .thought-prompt,
    .wb-scaffold-strip,
    .artifact-caption,
    .archival-caption,
    .mission-title-wrap h2,
    .mission-eq,
    .synthesis-header,
    .cover-title-area h1,
    .cover-subtitle,
    .cover-enquiry-q,
    .cert-box,
    .cert-title {
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif !important;
      font-style: normal !important;
      letter-spacing: 0.008em !important;
    }
    .enquiry-banner h1,
    .mission-title-wrap h2 {
      font-size: 10.6pt !important;
      font-weight: 800 !important;
      line-height: 1.18 !important;
    }
    .enquiry-question,
    .mission-eq {
      font-size: 8.1pt !important;
      font-weight: 500 !important;
      font-style: normal !important;
    }
    .story-prose {
      font-size: 8.2pt !important;
      line-height: 1.38 !important;
    }
    .q-item {
      font-size: 8.1pt !important;
      font-weight: 700 !important;
      line-height: 1.24 !important;
    }
    .step-title,
    .ledger-item-title,
    .head-name {
      font-size: 7.7pt !important;
      font-weight: 800 !important;
    }
    .step-desc,
    .step-prompt,
    .ledger-reason-prompt,
    .thought-prompt,
    .wb-scaffold-strip,
    .starter-hint {
      font-size: 7.2pt !important;
      line-height: 1.22 !important;
    }
    .wb-scaffold-strip em,
    .starter-hint em,
    .synthesis-header,
    .cover-subtitle,
    .cover-enquiry-q,
    .howto-grid em {
      font-style: normal !important;
    }
    .ruled-line,
    .kc-ans-line {
      border-bottom: 1.15px solid #64748b !important;
    }
    .task-num-title,
    .wb-card-head span:first-child {
      font-size: 8.5pt !important;
    }
    .artifact-caption,
    .archival-caption {
      font-size: 7.1pt !important;
      line-height: 1.22 !important;
    }
  `;
}

/**
 * Shared Headless Chrome auto-fit (overflow-only), DOM 0px verification, PDF print, and pdf-parse page count gate.
 */
async function auditAndPrintKs2Pdf(browser, htmlContent, htmlPaths, pdfPaths, pageSelector, expectedPages = null) {
  for (const hp of htmlPaths) {
    fs.mkdirSync(path.dirname(hp), { recursive: true });
    fs.writeFileSync(hp, htmlContent, 'utf8');
  }
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');

  if (pageSelector) {
    if (pageSelector === '.worksheet-page' || pageSelector === '.wb-page') {
      const adjusted = await page.evaluate((sel) => {
        let didAdjust = false;
        const pages = [...document.querySelectorAll(sel)];
        pages.forEach((pg) => {
          let guard = 0;
          while (pg.scrollHeight > pg.clientHeight && guard < 12) {
            didAdjust = true;
            guard++;
            const cut = pg.querySelector('.exercise-book-cutline') || pg;
            cut.style.gap = `${Math.max(1.2, 2.4 - guard * 0.15).toFixed(2)}mm`;
            if (guard >= 2) {
              pg.querySelectorAll('.ruled-line.compact-line').forEach((rl) => {
                rl.style.height = `${Math.max(8.0, 9.2 - (guard - 1) * 0.2).toFixed(2)}mm`;
              });
              pg.querySelectorAll('.lines-stack .ruled-line').forEach((rl) => {
                rl.style.minHeight = `${Math.max(7.6, 8.8 - (guard - 1) * 0.2).toFixed(2)}mm`;
              });
            }
            if (guard >= 4) {
              pg.querySelectorAll('.task-box').forEach((tb) => {
                tb.style.padding = `${Math.max(1.5, 2.3 - (guard - 3) * 0.12).toFixed(2)}mm 3mm`;
              });
              pg.querySelectorAll('.chrono-row').forEach((cr) => {
                cr.style.padding = `${Math.max(0.8, 1.3 - (guard - 3) * 0.1).toFixed(2)}mm 2mm`;
                cr.style.fontSize = `${Math.max(8.2, 8.8 - (guard - 3) * 0.1).toFixed(2)}pt`;
              });
            }
            if (guard >= 7) {
              pg.querySelectorAll('.src-img-box img').forEach((im) => {
                im.style.maxHeight = `${Math.max(46, 66 - (guard - 6) * 4)}mm`;
              });
              pg.querySelectorAll('.q-item').forEach((qi) => {
                qi.style.fontSize = `${Math.max(8.6, 9.4 - (guard - 6) * 0.15).toFixed(2)}pt`;
              });
              pg.querySelectorAll('.starter-hint, .scaffold-bar').forEach((sh) => {
                sh.style.fontSize = `${Math.max(7.8, 8.4 - (guard - 6) * 0.12).toFixed(2)}pt`;
              });
            }
          }
        });
        return didAdjust;
      }, pageSelector);

      if (adjusted) {
        const calibratedHtml = await page.content();
        for (const hp of htmlPaths) fs.writeFileSync(hp, calibratedHtml, 'utf8');
      }
    }

    const overflows = await page.evaluate((sel) => {
      const els = [...document.querySelectorAll(sel)];
      return els.map((el, i) => ({
        page: i + 1,
        clientH: el.clientHeight,
        scrollH: el.scrollHeight,
        diff: el.scrollHeight - el.clientHeight,
      }));
    }, pageSelector);

    const bad = overflows.filter((o) => o.diff > 0);
    if (bad.length > 0) {
      console.error(`❌ Overflow detected on ${path.basename(pdfPaths[0])}:`, bad);
      throw new Error(`Page overflow on ${path.basename(pdfPaths[0])}`);
    }
    console.log(`   ✅ 0px overflow verified across all ${overflows.length} pages (${path.basename(pdfPaths[0])})`);
  }

  const pdfBuf = await page.pdf({
    format: 'A4',
    landscape: false,
    printBackground: true,
    margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
  });

  if (expectedPages !== null) {
    const parsed = await pdfParse(pdfBuf);
    if (parsed.numpages !== expectedPages) {
      throw new Error(
        `Skia PDF Spillover Gate FAILED on ${path.basename(pdfPaths[0])}: expected ${expectedPages} pages, got ${parsed.numpages}`
      );
    }
  }

  for (const pp of pdfPaths) {
    fs.mkdirSync(path.dirname(pp), { recursive: true });
    fs.writeFileSync(pp, pdfBuf);
  }
  await page.close();
}

module.exports = {
  KS2_WORKSHEET_ENGINE_VERSION,
  KS2_WORKSHEET_FONT_LINK,
  KS2_ENGINE_META_TAG,
  getKs2WorksheetCss,
  renderKs2TwoPageMissionHtml,
  buildKs2SingleWorksheetDocument,
  buildKs2MasterWorkbookDocument,
  getKs2Ww2PrimaryOverridesCss,
  auditAndPrintKs2Pdf,
  resolveChromeExecutablePath,
};
