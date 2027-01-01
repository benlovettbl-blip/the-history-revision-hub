/**
 * scripts/components/render_ks3_editorial_back_cover.cjs
 *
 * CANONICAL SHARED KS3 EDITORIAL OUTSIDE BACK COVER ENGINE (v3 Gold Standard)
 *
 * Features:
 *  1. 100% Single-Source-of-Truth via `resolve_unit_enquiries.cjs` +
 *     `data/literary_companions/<unitId>.json` — guarantees verbatim matching of
 *     Enquiry Titles & Enquiry Questions across App, Textbook Cover, Workbook Front
 *     Cover, and Workbook Back Cover (zero hardcoded drift).
 *  2. Vertically Aligned Target -> Working Band Plumb Line:
 *     Top `TARGET BAND (TICK)` column sits pixel-for-pixel above every enquiry's
 *     far-right `WORKING BAND` column (`45mm` track) so pupils, teachers, parents,
 *     and SLT immediately see whether ticks sit below, on, or above target.
 *  3. 3-Zone Low-Workload Enquiry Card:
 *     - Left: Verbatim Enquiry Title + Enquiry Question + Home Story title, Quiz /3 & Parent Initials
 *     - Middle (flush beside Parent Initials): Literary Companion `STORY` QR (zero duplicate lesson QRs)
 *     - Far-Right: Dedicated 5-box `WORKING BAND` tick column (`Em | Em+ | Ex | Ex+ | GD`)
 *  4. Single Sustainable Unit Checkpoint & Green-Pen Action (DIRT) panel (works for
 *     once-per-unit marking OR pupil-copied Whole-Class Feedback).
 *  5. Commercial White-Label Customizer (`?school=`, `?logo=`, `?grading=5-band|9-1|mastery|blank`):
 *     Default compiled PDFs use standard UK post-levels `Em | Em+ | Ex | Ex+ | GD` (100% school-neutral).
 *     Purchasing schools (or future white-label school subdomains) can swap school name, crest/logo,
 *     and grading scale at print/render time with zero repo changes.
 *  6. Strict >= 7.5pt legibility floor on every visible text node (passes `check_overflows.cjs --strict`).
 */

const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const { loadUnitDataSync, resolveLessonEnquiry } = require('./resolve_unit_enquiries.cjs');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const HUB_BASE = 'https://historystep.co.uk';

const GRADING_PRESETS = {
  '5-band': {
    codes: ['Em', 'Em+', 'Ex', 'Ex+', 'GD'],
    descriptors: [
      ['Emerging (Em)', 'Recalls key facts, dates & terms accurately'],
      ['Emerging+ (Em+)', 'Describes causes using clear factual detail'],
      ['Expected (Ex)', 'Explains causes & change in structured paragraphs'],
      ['Expected+ (Ex+)', 'Weighs factors & explains why one was decisive'],
      ['Greater Depth (GD)', 'Sustains an analytical argument & clear verdict'],
    ],
  },
  '9-1': {
    codes: ['1–2', '3', '4–5', '6', '7–9'],
    descriptors: [
      ['Grades 1–2', 'Recalls key facts, dates & terms accurately'],
      ['Grade 3', 'Describes causes using clear factual detail'],
      ['Grades 4–5', 'Explains causes & change in structured paragraphs'],
      ['Grade 6', 'Weighs factors & explains why one was decisive'],
      ['Grades 7–9', 'Sustains an analytical argument & clear verdict'],
    ],
  },
  mastery: {
    codes: ['Beg', 'Dev', 'Sec', 'Mas', 'Exc'],
    descriptors: [
      ['Beginning (Beg)', 'Recalls key facts, dates & terms accurately'],
      ['Developing (Dev)', 'Describes causes using clear factual detail'],
      ['Securing (Sec)', 'Explains causes & change in structured paragraphs'],
      ['Mastering (Mas)', 'Weighs factors & explains why one was decisive'],
      ['Excelling (Exc)', 'Sustains an analytical argument & clear verdict'],
    ],
  },
  blank: {
    codes: ['1', '2', '3', '4', '5'],
    descriptors: [
      ['Band 1', 'Recalls key facts, dates & terms accurately'],
      ['Band 2', 'Describes causes using clear factual detail'],
      ['Band 3', 'Explains causes & change in structured paragraphs'],
      ['Band 4', 'Weighs factors & explains why one was decisive'],
      ['Band 5', 'Sustains an analytical argument & clear verdict'],
    ],
  },
};

function esc(s) {
  return String(s || '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateNavyQrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let pathD = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) pathD += `M${c},${r}h1v1h-1z `;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width:100%;height:100%;display:block;"><path fill="#ffffff" d="M0,0h${size}v${size}H0z"/><path fill="#0f284e" d="${pathD.trim()}"/></svg>`;
}

function deriveShortStoryTitle(comp) {
  if (!comp || typeof comp !== 'object') return 'Home Read-Aloud Story';
  const rawBook = String(comp.book_title || comp.short_tab_title || 'Home Read-Aloud Story').trim();
  const shortTab = String(comp.short_tab_title || '').replace(/^\d+\.\s*/, '').trim();
  const stripOuterQ = (t) => String(t || '').trim().replace(/^["“‘']+|["”’']+$/g, '').trim();
  const parenMatch = rawBook.match(/\(([^)]+)\)/);
  let derived = '';
  if (parenMatch && /^[A-Za-z]/.test(parenMatch[1]) && /^De\s+/i.test(rawBook)) {
    derived = parenMatch[1].trim();
  } else {
    const colonParts = rawBook.split(/:(?!\d)/);
    if (colonParts.length > 1) {
      derived = colonParts[0].trim();
    } else {
      derived = rawBook.replace(/\s*\([^)]*\)\s*/g, '').trim();
    }
  }
  derived = stripOuterQ(derived);
  if ((derived.length < 4 || derived.length > 28) && shortTab && shortTab.length <= 34) {
    return stripOuterQ(shortTab);
  }
  return derived || stripOuterQ(shortTab) || 'Home Read-Aloud Story';
}

function loadLiteraryCompanionsSync(unitId) {
  const filePath = path.join(ROOT_DIR, 'data', 'literary_companions', `${unitId}.json`);
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function getKs3EditorialBackCoverCss() {
  return `
    /* === SHARED KS3 EDITORIAL BACK COVER (V3 HOME READ-ALOUD + ALIGNED BANDS) === */
    .kbc-page {
      padding: 6mm 9mm 6mm 6mm !important;
      color: #0f172a;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    .kbc-inner {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .kbc-masthead {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 2.2px solid #0f284e;
      padding-bottom: 1.9mm;
      gap: 4mm;
    }
    .kbc-kicker {
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.55px;
      text-transform: uppercase;
      color: #b91c1c;
      margin-bottom: 0.6mm;
    }
    .kbc-unit-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 15pt;
      font-weight: 700;
      color: #0f284e;
      line-height: 1.08;
      margin: 0;
    }
    .kbc-dept-block {
      display: flex;
      align-items: center;
      gap: 2.2mm;
      text-align: right;
      flex-shrink: 0;
    }
    .kbc-dept-logo {
      max-height: 10mm;
      max-width: 14mm;
      object-fit: contain;
      display: none;
    }
    .kbc-dept-name {
      font-size: 9.2pt;
      font-weight: 900;
      letter-spacing: 0.45px;
      text-transform: uppercase;
      color: #0f284e;
    }
    .kbc-dept-sub {
      font-size: 7.55pt;
      font-weight: 600;
      color: #475569;
      margin-top: 0.35mm;
    }

    /* Pupil Identity Bar — right 45mm track pixel-aligned to Enquiry rows below */
    .kbc-pupil-bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 45mm;
      gap: 2.2mm;
      background: #f8fafc;
      border: 1.3px solid #0f284e;
      border-left: 3.5px solid #0f284e;
      border-radius: 4px;
      padding: 1.4mm 2.2mm 1.4mm 2.8mm;
      align-items: center;
      margin-top: 1.8mm;
    }
    .kbc-pupil-fields {
      display: grid;
      grid-template-columns: 1.65fr 0.75fr;
      gap: 4mm;
      padding-right: 2mm;
      border-right: 1px solid #cbd5e1;
      align-items: center;
    }
    .kbc-field {
      display: flex;
      align-items: baseline;
      gap: 2mm;
      font-size: 8pt;
      font-weight: 800;
      color: #0f284e;
      white-space: nowrap;
    }
    .kbc-field .line {
      flex: 1;
      border-bottom: 1.2px solid #475569;
      height: 3.9mm;
    }
    .kbc-target-col {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding-left: 0.5mm;
    }
    .kbc-target-col .kbc-band-lbl {
      color: #b91c1c;
      margin-bottom: 0.7mm;
    }
    .kbc-target-col .kbc-tick-box {
      border-color: #0f284e;
      background: #ffffff;
    }

    /* Section Header */
    .kbc-sec-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 4mm;
      margin-bottom: 1.2mm;
    }
    .kbc-sec-title {
      font-size: 8.4pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.35px;
      color: #0f284e;
      white-space: nowrap;
    }
    .kbc-sec-hint {
      font-size: 7.55pt;
      font-weight: 600;
      color: #475569;
      white-space: nowrap;
    }

    /* 3-Zone Canonical Enquiry Card */
    .kbc-stack {
      display: flex;
      flex-direction: column;
      gap: 2.1mm;
    }
    .kbc-card {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 15mm 45mm;
      align-items: center;
      border: 1.1px solid #cbd5e1;
      border-left: 3.2px solid #0f284e;
      border-radius: 4px;
      padding: 1.9mm 2.2mm 1.9mm 2.8mm;
      background: #ffffff;
      gap: 2.2mm;
    }
    .kbc-card.is-dense {
      padding: 1.05mm 2.2mm 1.05mm 2.6mm;
    }
    .kbc-left { min-width: 0; }
    .kbc-top {
      display: flex;
      align-items: center;
      gap: 1.8mm;
    }
    .kbc-enq-pill {
      background: #0f284e;
      color: #ffffff;
      font-size: 7.55pt;
      font-weight: 800;
      padding: 0.35mm 1.6mm;
      border-radius: 2.5px;
      flex-shrink: 0;
    }
    .kbc-enq-title {
      font-size: 8.15pt;
      font-weight: 800;
      color: #0f172a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .kbc-page-chip {
      margin-left: auto;
      font-size: 7.55pt;
      font-weight: 700;
      color: #475569;
      background: #f1f5f9;
      padding: 0.25mm 1.4mm;
      border-radius: 2px;
      flex-shrink: 0;
      white-space: nowrap;
    }
    .kbc-enq-q {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 7.75pt;
      color: #1e293b;
      margin-top: 0.45mm;
      line-height: 1.16;
    }
    .kbc-signoff {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto 14.5mm auto 37mm;
      align-items: baseline;
      column-gap: 1.4mm;
      margin-top: 0.95mm;
      padding-top: 0.85mm;
      border-top: 0.8px dashed #cbd5e1;
      font-size: 7.55pt;
      font-weight: 700;
      color: #334155;
      white-space: nowrap;
    }
    .kbc-story-tag {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .kbc-quiz-cell {
      text-align: center;
      white-space: nowrap;
    }
    .kbc-initials-cell {
      display: flex;
      align-items: baseline;
      gap: 1.1mm;
      white-space: nowrap;
    }
    .kbc-sep { color: #cbd5e1; font-weight: 400; }
    .kbc-sig-line {
      flex: 1;
      min-width: 11mm;
      border-bottom: 1px solid #64748b;
    }

    /* Middle Literary Companion QR Column */
    .kbc-qr-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0 0.8mm;
      border-left: 0.8px dashed #cbd5e1;
      border-right: 1px solid #cbd5e1;
      height: 100%;
    }
    .kbc-qr-box {
      width: 12.2mm;
      height: 12.2mm;
      padding: 0.45mm;
      border: 1px solid #0f284e;
      border-radius: 2px;
      background: #ffffff;
    }
    .kbc-card.is-dense .kbc-qr-box {
      width: 10.2mm;
      height: 10.2mm;
    }
    .kbc-qr-lbl {
      font-size: 7.55pt;
      font-weight: 900;
      color: #b91c1c;
      letter-spacing: 0.1px;
      margin-top: 0.35mm;
      white-space: nowrap;
      line-height: 1;
    }

    /* Far-Right Working Band Column (aligned directly beneath Target Band; clean blank space above boxes for optional quick notes/dates) */
    .kbc-band-col {
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: stretch;
      align-self: stretch;
      padding: 0 0 0.4mm 0.5mm;
    }
    .kbc-band-lbl {
      font-size: 7.55pt;
      font-weight: 900;
      color: #0f284e;
      text-align: center;
      letter-spacing: 0.15px;
      margin-bottom: 0.9mm;
      text-transform: uppercase;
      line-height: 1;
    }
    .kbc-ticks {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 0.95mm;
    }
    .kbc-tick-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 1px solid #94a3b8;
      border-radius: 2.5px;
      padding: 0.85mm 0.2mm 0.65mm 0.2mm;
      background: #f8fafc;
    }
    .kbc-tick-sq {
      width: 3mm;
      height: 3mm;
      border: 1.1px solid #0f284e;
      border-radius: 1px;
      background: #ffffff;
      margin-bottom: 0.45mm;
    }
    .kbc-tick-txt {
      font-size: 7.55pt;
      font-weight: 800;
      color: #0f284e;
      line-height: 1;
    }

    /* Single Sustainable Unit Checkpoint & Green-Pen DIRT Panel */
    .kbc-cp-card {
      border: 1.5px solid #0f284e;
      border-radius: 4px;
      overflow: hidden;
      background: #ffffff;
    }
    .kbc-cp-head {
      background: #0f284e;
      color: #ffffff;
      padding: 1.65mm 3mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2mm;
    }
    .kbc-cp-title {
      font-size: 8.2pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.35px;
    }
    .kbc-cp-pills {
      display: flex;
      align-items: center;
      gap: 1.3mm;
      font-size: 7.55pt;
      font-weight: 700;
    }
    .kbc-grade-pill {
      border: 1.1px solid #ffffff;
      background: rgba(255,255,255,0.12);
      color: #ffffff;
      padding: 0.25mm 1.5mm;
      border-radius: 2.5px;
      font-weight: 800;
      font-size: 7.55pt;
    }
    .kbc-band-strip {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      background: #f8fafc;
      border-bottom: 1.1px solid #cbd5e1;
    }
    .kbc-band-cell {
      padding: 1.3mm 1.65mm;
      border-right: 0.8px solid #cbd5e1;
    }
    .kbc-band-cell:last-child { border-right: none; }
    .kbc-band-name {
      font-size: 7.55pt;
      font-weight: 900;
      color: #0f284e;
      margin-bottom: 0.25mm;
    }
    .kbc-band-desc {
      font-size: 7.55pt;
      line-height: 1.18;
      color: #334155;
    }
    .kbc-cp-body {
      padding: 1.9mm 3mm 2mm 3mm;
    }
    .kbc-www-ebi {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm;
      margin-bottom: 1.8mm;
    }
    .kbc-fb-lbl {
      font-size: 7.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.25px;
      color: #0f284e;
      margin-bottom: 0.4mm;
    }
    .kbc-fb-lbl.ebi { color: #b91c1c; }
    .kbc-dirt-line {
      height: 8.5mm;
      border-bottom: 1px solid #64748b;
    }
    .kbc-cp-sign {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 4mm;
      margin-top: 1.9mm;
      padding-top: 1.3mm;
      border-top: 0.9px dashed #cbd5e1;
      font-size: 7.6pt;
      font-weight: 800;
      color: #334155;
    }
    .kbc-short-line {
      display: inline-block;
      width: 26mm;
      border-bottom: 1px solid #64748b;
    }
    .kbc-atl-wrap {
      display: inline-flex;
      align-items: center;
      gap: 1.1mm;
    }
    .kbc-atl-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 4.5mm;
      height: 4.3mm;
      padding: 0 0.8mm;
      border: 1px solid #0f284e;
      border-radius: 2px;
      background: #f8fafc;
      color: #0f284e;
      font-size: 7.55pt;
      font-weight: 800;
      line-height: 1;
    }

    /* Six Defining Dates Self-Quiz */
    .kbc-dates-box {
      border: 1.1px solid #cbd5e1;
      border-radius: 4px;
      padding: 2.1mm 2.8mm;
      background: #f8fafc;
    }
    .kbc-dates-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.3mm 4mm;
      margin-top: 1.1mm;
    }
    .kbc-date-item {
      display: flex;
      align-items: baseline;
      gap: 1.8mm;
      font-size: 7.6pt;
      line-height: 1.2;
      color: #1e293b;
    }
    .kbc-date-pill {
      border: 1.1px solid #0f284e;
      color: #0f284e;
      background: #ffffff;
      font-weight: 800;
      font-size: 7.55pt;
      padding: 0.2mm 1.4mm;
      border-radius: 2px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    /* Solemn Optional Advisory & Pastoral Support Banners (>= 7.5pt floor) */
    .kbc-solemn-banner {
      border: 1.1px solid #0f284e;
      border-left: 3.2px solid #0f284e;
      border-radius: 3.5px;
      background: #f8fafc;
      padding: 1.2mm 2.4mm;
      margin-bottom: 1.4mm;
      font-size: 7.55pt;
      line-height: 1.2;
      color: #0f172a;
    }
    .kbc-pastoral-bar {
      border: 1px solid #94a3b8;
      border-radius: 3.5px;
      background: #ffffff;
      padding: 1.1mm 2.4mm;
      margin-top: 1.2mm;
      font-size: 7.55pt;
      line-height: 1.18;
      color: #1e293b;
    }
  `;
}

/**
 * Lightweight browser customizer script enabling purchasing schools (and future
 * white-label school subdomains) to stamp `?school=`, `?logo=`, and
 * `?grading=5-band|9-1|mastery|blank` without touching the neutral codebase.
 */
function getKs3BackCoverCustomizerScript() {
  return `
    (function applyHubCommercialCustomizers() {
      try {
        var params = new URLSearchParams(window.location.search || '');
        var schoolName = params.get('school');
        if (schoolName && schoolName.trim()) {
          document.querySelectorAll('.school-brand-target').forEach(function (el) {
            el.textContent = schoolName.trim();
          });
        }
        var logoUrl = params.get('logo');
        if (logoUrl && /^https?:\\/\\//i.test(logoUrl.trim())) {
          document.querySelectorAll('.kbc-dept-logo').forEach(function (img) {
            img.src = logoUrl.trim();
            img.style.display = 'block';
          });
        }
        var grading = (params.get('grading') || '').toLowerCase().trim();
        var presets = ${JSON.stringify(GRADING_PRESETS)};
        if (grading && presets[grading]) {
          var p = presets[grading];
          document.querySelectorAll('[data-ks3-scale]').forEach(function (el) {
            el.setAttribute('data-ks3-scale', grading);
          });
          document.querySelectorAll('[data-ks3-band-group]').forEach(function (grp) {
            var txts = grp.querySelectorAll('[data-band-idx]');
            txts.forEach(function (node) {
              var i = parseInt(node.getAttribute('data-band-idx'), 10);
              if (p.codes[i] !== undefined) node.textContent = p.codes[i];
            });
          });
          var names = document.querySelectorAll('[data-band-desc-name]');
          names.forEach(function (node) {
            var i = parseInt(node.getAttribute('data-band-desc-name'), 10);
            if (p.descriptors[i]) node.textContent = p.descriptors[i][0];
          });
        }
        var atl = (params.get('atl') || '').toLowerCase().trim();
        var atlPresets = { 'a-e': ['A','B','C','D','E'], '1-4': ['1','2','3','4'] };
        if (atl === 'blank') {
          document.querySelectorAll('[data-ks3-atl-group]').forEach(function (grp) {
            grp.innerHTML = '<span>ATL / EFFORT:</span><span class="kbc-short-line" style="width:18mm;"></span>';
          });
        } else if (atl && atlPresets[atl]) {
          document.querySelectorAll('[data-ks3-atl-group]').forEach(function (grp) {
            grp.innerHTML = '<span>ATL:</span>' + atlPresets[atl].map(function (c) {
              return '<span class="kbc-atl-pill">' + c + '</span>';
            }).join('');
          });
        }
      } catch (_) {}
    })();
  `;
}

/**
 * Renders the canonical KS3 Editorial Outside Back Cover (Page N).
 *
 * @param {Object} opts
 * @param {string} opts.unitId - Canonical unit_id (e.g. 'water_and_sanitation')
 * @param {number} opts.pageNum - Outside back cover page number (e.g. 28 or 32)
 * @param {number} opts.totalPages - Total pages in booklet
 * @param {string} opts.yearLabel - e.g. 'YEAR 7 DEPTH STUDY'
 * @param {string} opts.unitTitle - Full editorial title + dates
 * @param {string} [opts.keyStageSub='HistoryStep &bull; Key Stage 3']
 * @param {Array}  opts.enquiries - [{ lessonIndex, lessonNum, spreadLabel, title?, enquiry?, storyTitle?, storyUrl? }]
 * @param {Array}  opts.anchorDates - 6 items [{ date, event }]
 * @param {string} [opts.gradingMode='5-band'] - Default '5-band' (Em..GD) or process.env.KS3_GRADING
 * @param {string} [opts.footerRight='Lesson quizzes & audio live on the QR codes inside each enquiry • historystep.co.uk']
 */
function renderKs3EditorialBackCover({
  unitId,
  pageNum,
  totalPages,
  yearLabel = 'KEY STAGE 3 DEPTH STUDY',
  unitTitle,
  keyStageSub = 'HistoryStep &bull; Key Stage 3',
  enquiries = [],
  anchorDates = [],
  gradingMode = process.env.KS3_GRADING || '5-band',
  footerRight = 'Lesson quizzes & audio live on the QR codes inside each enquiry • historystep.co.uk',
  kickerOverride = null,
  sectionTitle = 'ENQUIRY PROGRESS &amp; HOME READ-ALOUD PASSPORT',
  sectionHint = 'Scan Story QR at home (no login) &bull; Tick working band on right',
  storyPrefix = 'Story:',
  qrLabel = 'STORY',
  solemnAdvisoryBanner = null,
  pastoralFooterNote = null,
  wwwLines: wwwLinesOverride = null,
  greenPenLines: greenPenLinesOverride = null,
  quizScoreSuffix = '/3',
}) {
  const unitData = loadUnitDataSync(unitId);
  const canonicalLessons = unitData && Array.isArray(unitData.lessons) ? unitData.lessons : [];
  const companions = loadLiteraryCompanionsSync(unitId);

  const activeMode = GRADING_PRESETS[gradingMode] ? gradingMode : '5-band';
  const preset = GRADING_PRESETS[activeMode];
  const isDense = enquiries.length >= 6;
  const wwwLines = typeof wwwLinesOverride === 'number' ? wwwLinesOverride : 2;
  const greenPenLines =
    typeof greenPenLinesOverride === 'number'
      ? greenPenLinesOverride
      : enquiries.length >= 7
        ? 2
        : 3;

  const renderTickColumn = (codes) => `
    <div class="kbc-ticks" data-ks3-band-group>
      ${codes
        .map(
          (code, i) => `
        <div class="kbc-tick-box">
          <span class="kbc-tick-sq"></span>
          <span class="kbc-tick-txt" data-band-idx="${i}">${esc(code)}</span>
        </div>`,
        )
        .join('')}
    </div>`;

  const enquiryCardsHtml = enquiries
    .map((entry, idx) => {
      const lIdx = typeof entry.lessonIndex === 'number' ? entry.lessonIndex : idx;
      const num = entry.lessonNum || lIdx + 1;
      const canon = canonicalLessons[lIdx] || {};
      const comp = companions[lIdx] || {};

      // Single-Source-of-Truth title & enquiry question (verbatim from data/<unitId>.json)
      const resolvedTitle = String(entry.title || canon.title || `Enquiry ${num}`)
        .replace(/^Enquiry\s*\d+\s*:\s*/i, '')
        .trim();
      const resolvedEnquiry = entry.enquiry || resolveLessonEnquiry(canon) || '';
      const resolvedStory = entry.storyTitle || deriveShortStoryTitle(comp);
      const storyUrl =
        entry.storyUrl || `${HUB_BASE}/?view=reading&unit=${encodeURIComponent(unitId)}&lesson=${num}`;

      return `
        <div class="kbc-card${isDense ? ' is-dense' : ''}">
          <div class="kbc-left">
            <div class="kbc-top">
              <span class="kbc-enq-pill">ENQ ${num}</span>
              <span class="kbc-enq-title"${resolvedTitle.length > 58 ? ' style="white-space: normal; overflow: visible; text-overflow: clip; font-size: 7.75pt; line-height: 1.12;"' : ''}>${esc(resolvedTitle)}</span>
              <span class="kbc-page-chip">${esc(entry.spreadLabel || '')}</span>
            </div>
            <div class="kbc-enq-q">${esc(resolvedEnquiry)}</div>
            <div class="kbc-signoff">
              <span class="kbc-story-tag">&#9744; ${esc(storyPrefix)} <em>&ldquo;${esc(String(resolvedStory || '').replace(/^["“‘']+|["”’']+$/g, '').trim())}&rdquo;</em></span>
              <span class="kbc-sep">|</span>
              ${quizScoreSuffix ? `<span class="kbc-quiz-cell">Quiz: <strong>&nbsp;&nbsp;&nbsp;${esc(quizScoreSuffix)}</strong></span>` : `<span class="kbc-quiz-cell">Quiz:<span class="kbc-sig-line" style="display:inline-block;width:9.5mm;margin:0 2px 0 3px;"></span></span>`}
              <span class="kbc-sep">|</span>
              <span class="kbc-initials-cell"><span>Parent / Carer:</span><span class="kbc-sig-line"></span></span>
            </div>
          </div>

          <div class="kbc-qr-col">
            <div class="kbc-qr-box">${generateNavyQrSvg(storyUrl)}</div>
            <div class="kbc-qr-lbl" data-qr-caption>${esc(qrLabel)}</div>
          </div>

          <div class="kbc-band-col" data-ks3-scale="${esc(activeMode)}">
            ${renderTickColumn(preset.codes)}
          </div>
        </div>`;
    })
    .join('');

  const bandStripHtml = preset.descriptors
    .map(
      ([name, desc], i) => `
      <div class="kbc-band-cell">
        <div class="kbc-band-name" data-band-desc-name="${i}">${esc(name)}</div>
        <div class="kbc-band-desc">${esc(desc)}</div>
      </div>`,
    )
    .join('');

  const dirtLineStack = (n) =>
    Array.from({ length: n })
      .map(() => `<div class="kbc-dirt-line" data-dirt-line></div>`)
      .join('');

  const datesHtml = (anchorDates || [])
    .slice(0, 6)
    .map(
      (d) => `
      <div class="kbc-date-item">
        <span class="kbc-date-pill">${esc(d.date)}</span>
        <span>${esc(d.event)}</span>
      </div>`,
    )
    .join('');

  const schoolBrand = process.env.SCHOOL_NAME ? esc(process.env.SCHOOL_NAME) : 'The History Department';

  return `
  <!-- PAGE ${pageNum}: CANONICAL KS3 EDITORIAL OUTSIDE BACK COVER (V3) -->
  <div class="page page-container verso-page kbc-page" id="page-${pageNum}" data-backcover-page data-department-name="The History Department" data-ks3-scale="${esc(activeMode)}">
    <div class="kbc-inner">
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; padding-bottom: 2.5mm;">
      <!-- 1. Masthead + 2. Pupil Name & Vertically Aligned Target Band -->
      <div>
        <div class="kbc-masthead">
          <div>
            <div class="kbc-kicker">${kickerOverride ? kickerOverride : /PROGRESS|READ-ALOUD/i.test(String(yearLabel || '')) ? `${esc(String(yearLabel).replace(/\s*[•·]\s*PROGRESS\s*&\s*HOME\s*READ-ALOUD/i, '').trim())} &bull; ENQUIRY PROGRESS, HOME READ-ALOUD &amp; FEEDBACK` : `${esc(yearLabel)} &bull; ENQUIRY PROGRESS, HOME READ-ALOUD &amp; FEEDBACK`}</div>
            <h1 class="kbc-unit-title">${esc(unitTitle)}</h1>
          </div>
          <div class="kbc-dept-block" data-department-name="The History Department">
            <img class="kbc-dept-logo" alt="School Crest" />
            <div>
              <div class="kbc-dept-name"><span class="school-brand-target">${schoolBrand}</span></div>
              <div class="kbc-dept-sub">${keyStageSub}</div>
            </div>
          </div>
        </div>

        <div class="kbc-pupil-bar">
          <div class="kbc-pupil-fields">
            <div class="kbc-field">PUPIL NAME: <span class="line"></span></div>
            <div class="kbc-field">CLASS: <span class="line"></span></div>
          </div>
          <div class="kbc-target-col" data-ks3-scale="${esc(activeMode)}">
            <div class="kbc-band-lbl">TARGET BAND (TICK)</div>
            ${renderTickColumn(preset.codes)}
          </div>
        </div>
      </div>

      <!-- 3. Single-Source-of-Truth Enquiry Progress + Story QR + Aligned Band Column -->
      <div>
        <div class="kbc-sec-head">
          <div class="kbc-sec-title">${sectionTitle}</div>
          <div class="kbc-sec-hint">${sectionHint}</div>
        </div>
        ${solemnAdvisoryBanner ? `<div class="kbc-solemn-banner">${solemnAdvisoryBanner}</div>` : ''}
        <div class="kbc-stack">
          ${enquiryCardsHtml}
        </div>
      </div>

      <!-- 4. KS3 5-Band Scale + Single Sustainable Teacher Checkpoint & Green-Pen DIRT -->
      <div class="kbc-cp-card" data-ks3-scale="${esc(activeMode)}">
        <div class="kbc-cp-head">
          <div class="kbc-cp-title">UNIT CHECKPOINT &amp; GREEN-PEN ACTION (DIRT)</div>
          <div class="kbc-cp-pills" data-ks3-band-group>
            <span>OVERALL UNIT BAND:</span>
            ${preset.codes.map((c, i) => `<span class="kbc-grade-pill" data-band-idx="${i}">${esc(c)}</span>`).join('')}
          </div>
        </div>
        <div class="kbc-band-strip">
          ${bandStripHtml}
        </div>
        <div class="kbc-cp-body">
          <div class="kbc-www-ebi">
            <div>
              <div class="kbc-fb-lbl">WHAT WENT WELL (WWW &bull; TEACHER OR CLASS FEEDBACK)</div>
              ${dirtLineStack(wwwLines)}
            </div>
            <div>
              <div class="kbc-fb-lbl ebi">PRIORITY NEXT STEP (EBI &bull; FOCUS TARGET)</div>
              ${dirtLineStack(wwwLines)}
            </div>
          </div>
          <div>
            <div class="kbc-fb-lbl">PUPIL GREEN-PEN RESPONSE (HOW I IMPROVED MY WORK)</div>
            ${dirtLineStack(greenPenLines)}
          </div>
          <div class="kbc-cp-sign">
            <span>FOCUS ENQUIRY CHECKED: <span class="kbc-short-line"></span></span>
            <span class="kbc-atl-wrap" data-ks3-atl-group data-ks3-atl="a-e">
              <span>ATL (CIRCLE):</span>
              <span class="kbc-atl-pill">A</span>
              <span class="kbc-atl-pill">B</span>
              <span class="kbc-atl-pill">C</span>
              <span class="kbc-atl-pill">D</span>
              <span class="kbc-atl-pill">E</span>
            </span>
            <span>TEACHER SIGN &amp; DATE: <span class="kbc-short-line"></span></span>
          </div>
        </div>
      </div>

      <!-- 5. Six Defining Dates Self-Quiz -->
      <div class="kbc-dates-box">
        <div class="kbc-sec-head" style="margin-bottom: 0;">
          <div class="kbc-sec-title" style="font-size: 8pt;">SIX DEFINING DATES TO KNOW COLD</div>
          <div class="kbc-sec-hint">Cover the events with your hand and test yourself from the dates</div>
        </div>
        <div class="kbc-dates-grid">
          ${datesHtml}
        </div>
      </div>
      ${pastoralFooterNote ? `<div class="kbc-pastoral-bar">${pastoralFooterNote}</div>` : ''}
      </div>

      <!-- 6. Footer Strip -->
      <div class="page-footer-strip" style="border-top: 1.1px solid #0f284e; padding-top: 1.1mm; margin-top: 0; font-size: 7.55pt; color: #334155;">
        <span class="footer-page-num" style="font-size: 7.55pt; color: #0f284e;">Page ${pageNum} of ${totalPages} &bull; HistoryStep</span>
        <span class="footer-quip" style="font-size: 7.55pt; color: #334155;">${esc(footerRight)}</span>
      </div>
    </div>
  </div>`;
}

module.exports = {
  GRADING_PRESETS,
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
};
