// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_crime_punishment_retrieval_companion.cjs
 *
 * Compiles BOTH Master Knowledge Retrieval Companions ("Quiz Packs") for
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 10 (1HI0/10):
 *   1. Section B Thematic Study (KT1–KT4: c1000–present) -> 16 Pages, 160 Questions
 *      HTML: public/units/crime_punishment/crime_punishment_master_retrieval_companion.html (+ units/ mirror)
 *      PDF:  public/pdfs/crime_punishment_retrieval_companion.pdf
 *   2. Section A Historic Environment (KT5: Whitechapel, c1870–c1900) -> 8 Pages, 40 Questions
 *      HTML: public/units/crime_punishment/whitechapel_master_retrieval_companion.html (+ units/ mirror)
 *      PDF:  public/pdfs/crime_punishment_whitechapel_retrieval_companion.pdf
 *
 * Enforces:
 * - Hard `pdf-parse` physical page-count gates (16 pages and 8 pages, 0 Skia spillover).
 * - Dual-Line Retrieval architecture (Line 1: Core Fact / Anchor; Line 2: Significance / Explanation).
 * - 3-Tier Cognitive Progression pips (▸ #047857 Core, ▸▸ #b45309 Causal, ▸▸▸ #b91c1c Synoptic).
 * - Synchronized Rear Department Marking Banks with [✓][✗] DIRT self-assessment checkboxes.
 * - Worst-case Marking Bank typography budgeting (padding <= 1.2px, line-height <= 1.15, core <= 6.8pt, exp <= 6.3pt).
 * - 100% Institutional Neutrality (The History Revision Hub / The History Department customizer).
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

const ROOT = path.resolve(__dirname, '..');
const UNIT_JSON = path.join(ROOT, 'data', 'crime_punishment.json');

const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'crime_punishment');
const MIRROR_UNIT_DIR = path.join(ROOT, 'units', 'crime_punishment');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

const THEMATIC_HTML = path.join(PUB_UNIT_DIR, 'crime_punishment_master_retrieval_companion.html');
const THEMATIC_MIRROR_HTML = path.join(MIRROR_UNIT_DIR, 'crime_punishment_master_retrieval_companion.html');
const THEMATIC_PDF = path.join(PUB_PDF_DIR, 'crime_punishment_retrieval_companion.pdf');

const WHITECHAPEL_HTML = path.join(PUB_UNIT_DIR, 'whitechapel_master_retrieval_companion.html');
const WHITECHAPEL_MIRROR_HTML = path.join(MIRROR_UNIT_DIR, 'whitechapel_master_retrieval_companion.html');
const WHITECHAPEL_PDF = path.join(PUB_PDF_DIR, 'crime_punishment_whitechapel_retrieval_companion.pdf');

const MAX_PDF_BYTES = 24 * 1024 * 1024; // < 24 MiB strict gate

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateClean(str, maxChars) {
  const s = stripTags(str);
  if (s.length <= maxChars) return s;
  const cut = s.slice(0, maxChars - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > 30 ? cut.slice(0, sp) : cut) + '…';
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing verified companion cover asset: ${full}`);
  }
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

function generateQrSvg(url) {
  const qr = QRCode.create(url, { margin: 1 });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let pathD = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) pathD += `M${c},${r}h1v1h-1z `;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width:100%;height:100%;"><path fill="#ffffff" d="M0,0h${size}v${size}H0z"/><path fill="#000000" d="${pathD.trim()}"/></svg>`;
}

function getPipBadge(idx) {
  if (idx < 4) return '<span class="pip-badge pip-t1">&#9658;</span>';
  if (idx < 7) return '<span class="pip-badge pip-t2">&#9658;&#9658;</span>';
  return '<span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span>';
}

function buildAllLessonsQuizData() {
  const unit = JSON.parse(fs.readFileSync(UNIT_JSON, 'utf8'));
  return (unit.lessons || []).map((lesson, idx) => {
    const lessonNum = idx + 1;
    const ktNum = Math.floor(idx / 4) + 1;
    const subNum = (idx % 4) + 1;
    const ktLabel = `KT ${ktNum}.${subNum}`;
    const cleanTitle = stripTags(lesson.title || '')
      .replace(/^KT\s*\d+\.\d+\s*[:\-–—]\s*/i, '')
      .trim();

    const quizList = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    const picked = [];
    for (let st = 1; st <= 5; st++) {
      const stageQs = quizList.filter((q) => Number(q.stage) === st);
      picked.push(...stageQs.slice(0, 2));
    }
    while (picked.length < 10 && picked.length < quizList.length) {
      const next = quizList.find((q) => !picked.includes(q));
      if (!next) break;
      picked.push(next);
    }

    return {
      lessonId: lesson.id,
      slug: lesson.slug || lesson.id,
      kt: ktLabel,
      ktNum,
      lessonNum,
      title: cleanTitle,
      enquiry: stripTags(lesson.enquiry_question || lesson.enquiry || lesson.subtitle || ''),
      questions: picked.slice(0, 10).map((q) => ({
        q: stripTags(q.question || q.q || ''),
        a: stripTags(q.answer || q.a || ''),
        exp: stripTags(q.explanation || ''),
      })),
    };
  });
}

// ----------------------------------------------------------------------------
// SHARED BASE CSS & SCHOOL CUSTOMIZER SCRIPT
// ----------------------------------------------------------------------------
function buildSharedCss(accent, accentDark) {
  return `
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Helvetica, Arial, sans-serif;
      color: #000000;
      background: #f1f5f9;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .a4-page {
      width: 210mm;
      height: 296.4mm;
      max-height: 296.4mm;
      margin: 0 auto 16px auto;
      background: #ffffff;
      padding: 10mm 12.5mm 8.5mm 12.5mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }
    .a4-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
      margin-bottom: 0;
    }
    .q-block, .ans-card, .mb-lesson-card, .enq-col-card, .matrix-card {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .archival-image {
      object-fit: contain !important;
    }
    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .a4-page {
        box-shadow: none !important;
        margin: 0 !important;
        width: 210mm !important;
        height: 296.4mm !important;
        max-height: 296.4mm !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .a4-page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }

    /* Cover */
    .cover-top-banner {
      background: #0f172a; color: #ffffff; padding: 5px 12px; font-size: 7.8pt; font-weight: 800;
      letter-spacing: 1.1px; text-transform: uppercase; border-radius: 3px; margin-bottom: 5px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .school-brand-target { color: #f8fafc; }
    .cover-title {
      font-size: 18.2pt; font-weight: 900; color: ${accentDark}; margin: 2px 0 2px 0;
      line-height: 1.14; font-family: Georgia, "Times New Roman", serif; text-align: center;
    }
    .cover-subtitle {
      font-size: 8.6pt; font-weight: 800; color: #334155; text-transform: uppercase;
      letter-spacing: 0.6px; margin-bottom: 5px; text-align: center;
    }
    .cover-hero-row {
      display: grid; grid-template-columns: 165px 1fr; gap: 10px; align-items: stretch; margin-bottom: 6px;
    }
    .cover-hero-frame {
      border: 1.4px solid #0f172a; border-radius: 4px; background: #f8fafc; padding: 3px;
      display: flex; flex-direction: column; justify-content: center; align-items: center;
    }
    .cover-hero-img { width: 100%; max-height: 36mm; object-fit: contain !important; display: block; }
    .cover-hero-cap { font-size: 5.8pt; color: #334155; font-style: italic; text-align: center; margin-top: 2px; line-height: 1.15; }
    .cover-protocol-card {
      border: 1.4px solid #0f172a; border-left: 4px solid ${accent}; border-radius: 4px;
      padding: 6px 10px; background: #f8fafc; font-size: 8.1pt; line-height: 1.28; color: #0f172a;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .student-id-grid {
      display: grid; grid-template-columns: 2fr 1.3fr 1.2fr; gap: 12px; background: #ffffff;
      border: 1.4px solid #0f172a; border-radius: 4px; padding: 5.5px 12px; margin-bottom: 6px;
      font-size: 8.6pt; text-align: left;
    }
    .id-field { display: flex; align-items: center; gap: 6px; font-weight: 800; color: #0f172a; }
    .id-field span.line { flex: 1; border-bottom: 1.4px solid #000000; min-height: 13px; }

    /* Progression Pips */
    .pip-badge { font-size: 6.4pt; line-height: 1; letter-spacing: -0.5px; font-weight: 900; }
    .pip-t1 { color: #047857; }
    .pip-t2 { color: #b45309; }
    .pip-t3 { color: #b91c1c; }
    .tier-legend-strip {
      display: flex; align-items: center; gap: 8px; font-size: 6.8pt; color: #0f172a;
      background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 3px; padding: 2.5px 8px;
    }
    .tier-legend-item { display: inline-flex; align-items: center; gap: 3px; }
    .tier-sep { color: #64748b; }

    /* Page Headers & Footers */
    .page-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      border-bottom: 2px solid ${accentDark}; padding-bottom: 4px; margin-bottom: 5px; flex-shrink: 0;
    }
    .spec-pill {
      display: inline-block; background: ${accentDark}; color: #ffffff; font-size: 6.6pt; font-weight: 800;
      text-transform: uppercase; letter-spacing: 0.7px; padding: 1.5px 7px; border-radius: 2px; margin-bottom: 2px;
    }
    .lesson-header-title {
      font-size: 11.4pt; font-weight: 900; color: #000000; margin: 1px 0;
      font-family: Georgia, serif; line-height: 1.15;
    }
    .lesson-enquiry-subtitle { font-size: 8.0pt; font-style: italic; color: #1e293b; line-height: 1.2; }
    .page-footer {
      display: flex; justify-content: space-between; align-items: center;
      border-top: 1.2px solid #0f172a; padding-top: 3px; font-size: 6.8pt; color: #1e293b;
      font-weight: 700; flex-shrink: 0;
    }

    /* Marking Bank — Worst-Case Skia Typography Budgeting */
    .marking-bank-page { padding: 9mm 11.5mm 7.5mm 11.5mm; }
    .mb-header { border-bottom: 2px solid #047857; margin-bottom: 5px; }
    .mb-pill { background: #047857; }
    .mb-title { font-size: 11.4pt; color: #064e3b; }
    .mb-sub { color: #065f46; font-style: normal; font-weight: 600; font-size: 7.4pt; }
    .marking-badge {
      display: flex; align-items: center; gap: 5px; background: #ecfdf5; border: 1.4px solid #059669;
      padding: 3.5px 8px; border-radius: 4px;
    }
    .mb-icon { color: #047857; font-weight: 900; font-size: 10pt; }
    .mb-badge-text { font-size: 6.8pt; font-weight: 800; color: #064e3b; text-transform: uppercase; }
    .mb-lesson-card {
      background: #f8fafc; border: 1.1px solid #94a3b8; border-top: 2.5px solid #047857;
      border-radius: 3px; padding: 4px 6px; display: flex; flex-direction: column; min-height: 0; overflow: hidden;
    }
    .mb-lesson-header {
      display: flex; align-items: center; gap: 5px; border-bottom: 1px solid #cbd5e1;
      padding-bottom: 2px; margin-bottom: 2px; flex-shrink: 0;
    }
    .mb-kt-badge {
      background: #064e3b; color: #ffffff; font-size: 5.6pt; font-weight: 800;
      padding: 1px 4px; border-radius: 2px; text-transform: uppercase; flex-shrink: 0;
    }
    .mb-lesson-title {
      font-size: 6.3pt; font-weight: 800; color: #000000; white-space: nowrap;
      overflow: hidden; text-overflow: ellipsis;
    }
    .mb-items-grid {
      display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 1px; min-height: 0;
    }
    .ans-card {
      padding: 0.9px 0; line-height: 1.13; color: #1e293b; font-size: 6.2pt;
      border-bottom: 0.5px dotted #cbd5e1;
    }
    .ans-card:last-child { border-bottom: none; }
    .dirt-boxes {
      font-family: "Courier New", monospace; font-size: 5.8pt; font-weight: 800;
      color: #0f172a; margin-right: 2px; letter-spacing: -0.4px;
    }
    .mb-qnum { font-weight: 900; color: #047857; font-size: 6.3pt; margin-right: 1.5px; }
    .mb-pip { margin-right: 2px; display: inline-flex; align-items: center; vertical-align: middle; }
    .mb-pip .pip-badge { font-size: 5.0pt; }
    .mb-ans { color: #000000; font-weight: 800; font-size: 6.6pt; }
    .mb-exp { color: #334155; margin-left: 2px; font-size: 6.0pt; }
  `;
}

function buildSchoolCustomizerScript() {
  return `
  <script>
    (function () {
      try {
        var params = new URLSearchParams(window.location.search);
        var school = (params.get('school') || '').trim();
        if (school) {
          document.querySelectorAll('.school-brand-target').forEach(function (el) {
            el.textContent = school;
          });
        }
      } catch (e) {}
    })();
  </script>`;
}

// ============================================================================
// BOOKLET 1: 16-PAGE SECTION B THEMATIC RETRIEVAL COMPANION (160 QUESTIONS)
// ============================================================================
const THEMATIC_TIMELINE = [
  { yr: 'c1000', t: 'Saxon Tithings & Wergild', d: 'Village 10-man tithings, hue & cry, ordeal, and graded Wergild fines to victims.' },
  { yr: '1066', t: 'Norman Forest Laws & Murdrum', d: 'William I ends Wergild (fines go to King), adds trial by combat & Forest Laws.' },
  { yr: '1166', t: 'Assize of Clarendon (Henry II)', d: 'Royal circuit judges establish unified English Common Law and royal prisons.' },
  { yr: '1215', t: 'Pope Innocent III Ends Ordeal', d: 'Fourth Lateran Council bans priests from ordeals; trial by 12-man jury rises.' },
  { yr: '1351', t: 'Statute of Labourers & JPs (1361)', d: 'Capped post-Black Death peasant wages; royal Justices of the Peace take local courts.' },
  { yr: '1534', t: 'Reformation Heresy & Treason', d: 'Royal Supremacy fuses religious dissent with treason; 283 burned under Mary I.' },
  { yr: '1601', t: 'Elizabethan Poor Law & Bridewells', d: 'Separates deserving poor from sturdy vagabonds whipped or set to hard labour.' },
  { yr: '1605', t: 'Gunpowder Plot & Virginia (1615)', d: 'Catesby & Fawkes executed for treason; convict transportation to America begins.' },
  { yr: '1623', t: 'Church Sanctuary Abolished', d: 'James I ends medieval sanctuary; Benefit of Clergy steadily restricted by Parliament.' },
  { yr: '1645', t: 'Matthew Hopkins Witch-Hunts', d: 'Civil War chaos & sleep deprivation cause ~112–200 witchcraft hangings in East Anglia.' },
  { yr: '1723', t: 'Waltham Black Act (Bloody Code)', d: 'Makes poaching in disguise capital; Bloody Code swells past 200 death statutes.' },
  { yr: '1736', t: 'Witchcraft Act Repeals Hanging', d: 'Enlightenment & Royal Society scepticism reclassify magic claims as minor fraud.' },
  { yr: '1749', t: 'Fielding Brothers & Bow Street', d: 'Paid Bow Street Runners, Horse Patrols (1805), and Hue & Cry gazette pioneer policing.' },
  { yr: '1787', t: 'First Fleet to Australia', d: 'After 1776 US independence, 162,000 convicts transported to Australia until 1868.' },
  { yr: '1829', t: 'Metropolitan Police Act (Peel)', d: 'Peel creates 1,000 uniformed blue civilian constables focused on crime prevention.' },
  { yr: '1834', t: 'Tolpuddle Martyrs Transported', d: 'Six Dorset unionists exiled under 1797 oath law; 800,000 petition signatures win 1836 pardon.' },
  { yr: '1842', t: 'Pentonville Separate System', d: 'Solitary reform gives way by 1865 Prisons Act to Silent System hard labour; public hanging ends 1868.' },
  { yr: '1901', t: 'Met Fingerprint Branch & Borstal', d: 'Forensic fingerprinting (1901) & Borstal youth reform (1902) launch modern justice.' },
  { yr: '1965', t: 'Death Penalty Abolished for Murder', d: 'Following Evans (1950), Bentley (1953) & Ellis (1955), Silverman’s Act ends murder hangings.' },
  { yr: '1984', t: 'Alec Jeffreys DNA & Hate Laws', d: 'DNA profiling (1984/1995 NDNAD), Neighbourhood Watch (1982), cyber & hate crime statutes.' },
];

function renderThematicSpreadPage(lessonLeft, lessonRight, pageNum, ktTitle) {
  const renderCol = (lesson) => {
    const qrSvg = generateQrSvg(`https://historyrevisionhub.co.uk/?view=lessons&unit=crime_punishment&lesson=${encodeURIComponent(lesson.lessonId)}`);
    const qsHtml = lesson.questions
      .map(
        (item, idx) => `
        <div class="th-q-item q-block">
          <div class="th-q-stem">
            <span class="th-q-num">${idx + 1}.</span>
            ${getPipBadge(idx)}
            <span class="th-q-txt">${esc(item.q)}</span>
          </div>
          <div class="th-q-lines">
            <div class="th-line"><span class="th-lbl">Fact:</span><span class="th-rule"></span></div>
            <div class="th-line"><span class="th-lbl">Why:</span><span class="th-rule"></span></div>
          </div>
        </div>`
      )
      .join('');

    return `
      <div class="enq-col-card">
        <div class="enq-col-hdr">
          <div style="flex:1; min-width:0;">
            <div class="enq-code-row">
              <span class="enq-kt-pill">${esc(lesson.kt)}</span>
              <span class="enq-score-pill">Score: _____ / 10</span>
            </div>
            <div class="enq-col-title">${lesson.lessonNum}. ${esc(lesson.title)}</div>
          </div>
          <div class="enq-qr-box" title="Scan for interactive quiz">${qrSvg}</div>
        </div>
        <div class="enq-qs-stack">${qsHtml}</div>
      </div>`;
  };

  return `
  <div class="a4-page page-container" id="page-${pageNum}">
    <div class="page-header" style="margin-bottom:4px; padding-bottom:3px;">
      <div>
        <div class="spec-pill">SECTION B THEMATIC RETRIEVAL &bull; ${esc(ktTitle)}</div>
        <div class="tier-legend-strip" style="margin-top:2px;">
          <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Q1–4:</strong> Core Recall</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Q5–7:</strong> Causal Mechanism</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Q8–10:</strong> Synoptic Significance</span>
        </div>
      </div>
      <div style="text-align:right; font-size:7.2pt; font-weight:800; color:#1e293b;">
        1HI0/10 &bull; Dual-Line Active Recall<br>
        <span style="font-weight:600; color:#475569;">Line 1 = Core Fact &bull; Line 2 = Significance</span>
      </div>
    </div>

    <div class="th-two-col-body">
      ${renderCol(lessonLeft)}
      ${renderCol(lessonRight)}
    </div>

    <div class="page-footer">
      <div>Crime and Punishment in Britain, c1000–present &bull; ${esc(ktTitle)}</div>
      <div>Page ${pageNum} of 16</div>
    </div>
  </div>`;
}

function renderThematicMarkingBankPage(ktHeader, lessonsFour, pageNum) {
  const cardsHtml = lessonsFour
    .map((lesson) => {
      const itemsHtml = lesson.questions
        .map(
          (item, idx) => `
          <div class="ans-card">
            <span class="dirt-boxes">[&#10003;][&#10007;]</span>
            <span class="mb-qnum">Q${idx + 1}.</span>
            <span class="mb-pip">${getPipBadge(idx)}</span>
            <strong class="mb-ans">${esc(item.a)}</strong>
            <span class="mb-exp">&mdash; ${esc(item.exp)}</span>
          </div>`
        )
        .join('');
      return `
      <div class="mb-lesson-card">
        <div class="mb-lesson-header">
          <span class="mb-kt-badge">${esc(lesson.kt)}</span>
          <span class="mb-lesson-title">${lesson.lessonNum}. ${esc(lesson.title)}</span>
        </div>
        <div class="mb-items-grid">${itemsHtml}</div>
      </div>`;
    })
    .join('');

  return `
  <div class="a4-page page-container marking-bank-page" id="page-${pageNum}">
    <div class="page-header mb-header">
      <div>
        <div class="spec-pill mb-pill">DEPARTMENT MARKING BANK &amp; GREEN-PEN DIRT REVIEW &bull; AO1 RETRIEVAL</div>
        <h2 class="lesson-header-title mb-title">Marking Bank: ${esc(ktHeader)}</h2>
        <div class="lesson-enquiry-subtitle mb-sub">Tick [&#10003;] secure recall or [&#10007;] target gaps for green-pen redrafting &bull; Pearson Edexcel Option 10 (1HI0/10)</div>
      </div>
      <div class="marking-badge">
        <span class="mb-icon">&#10003;</span>
        <span class="mb-badge-text">DIRT Answer Key</span>
      </div>
    </div>

    <div class="th-mb-grid">${cardsHtml}</div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; Crime &amp; Punishment Department Marking Bank</div>
      <div>Page ${pageNum} of 16</div>
    </div>
  </div>`;
}

function buildThematicCompanionHtml(thematicLessons) {
  const coverImg = getBase64Image('/images/crime_punishment/kt3_elizabeth_fry_reading_newgate.jpg');

  const renderLedgerHalf = (slice) => `
    <table class="th-ledger-table">
      <thead>
        <tr>
          <th style="width:36px;">Date</th>
          <th>Enquiry Focus</th>
          <th style="width:34px;">Att 1</th>
          <th style="width:34px;">Att 2</th>
          <th style="width:36px;">Sign</th>
        </tr>
      </thead>
      <tbody>
        ${slice
          .map(
            (l) => `
          <tr>
            <td></td>
            <td style="text-align:left;"><strong>${esc(l.kt)}:</strong> ${esc(l.title)}</td>
            <td>/10</td>
            <td>/10</td>
            <td></td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>`;

  const timelineHtml = THEMATIC_TIMELINE.map(
    (n) => `
    <div class="tl-item">
      <span class="tl-yr">${esc(n.yr)}</span>
      <strong class="tl-t">${esc(n.t)}:</strong>
      <span class="tl-d">${esc(n.d)}</span>
    </div>`
  ).join('');

  const spreadPages = [
    renderThematicSpreadPage(thematicLessons[0], thematicLessons[1], 3, 'Key Topic 1: Medieval England (c1000–c1500)'),
    renderThematicSpreadPage(thematicLessons[2], thematicLessons[3], 4, 'Key Topic 1: Medieval England (c1000–c1500)'),
    renderThematicSpreadPage(thematicLessons[4], thematicLessons[5], 5, 'Key Topic 2: Early Modern England (c1500–c1700)'),
    renderThematicSpreadPage(thematicLessons[6], thematicLessons[7], 6, 'Key Topic 2: Early Modern England (c1500–c1700)'),
    renderThematicSpreadPage(thematicLessons[8], thematicLessons[9], 7, 'Key Topic 3: 18th & 19th C. Britain (c1700–c1900)'),
    renderThematicSpreadPage(thematicLessons[10], thematicLessons[11], 8, 'Key Topic 3: 18th & 19th C. Britain (c1700–c1900)'),
    renderThematicSpreadPage(thematicLessons[12], thematicLessons[13], 9, 'Key Topic 4: Modern Britain (c1900–present)'),
    renderThematicSpreadPage(thematicLessons[14], thematicLessons[15], 10, 'Key Topic 4: Modern Britain (c1900–present)'),
  ].join('\n');

  const mbPages = [
    renderThematicMarkingBankPage('Key Topic 1: Medieval England, c1000–c1500 (Enquiries 1–4)', thematicLessons.slice(0, 4), 13),
    renderThematicMarkingBankPage('Key Topic 2: Early Modern England, c1500–c1700 (Enquiries 5–8)', thematicLessons.slice(4, 8), 14),
    renderThematicMarkingBankPage('Key Topic 3: 18th & 19th C. Britain, c1700–c1900 (Enquiries 9–12)', thematicLessons.slice(8, 12), 15),
    renderThematicMarkingBankPage('Key Topic 4: Modern Britain, c1900–present (Enquiries 13–16)', thematicLessons.slice(12, 16), 16),
  ].join('\n');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Crime and Punishment in Britain, c1000–present — Master Knowledge Retrieval Companion (16 Pages)</title>
  <style>
    ${buildSharedCss('#991b1b', '#450a0a')}
    .th-ledger-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; flex: 1; min-height: 0; margin-bottom: 4px; }
    .th-ledger-table { width: 100%; height: 100%; border-collapse: collapse; font-size: 6.8pt; }
    .th-ledger-table th { background: #450a0a; color: #ffffff; padding: 2.5px 4px; font-size: 6.4pt; text-transform: uppercase; border: 1px solid #450a0a; text-align: center; }
    .th-ledger-table td { border: 1px solid #cbd5e1; padding: 2px 4px; text-align: center; color: #0f172a; vertical-align: middle; line-height: 1.12; }
    .th-ledger-table tbody tr:nth-child(even) { background: #f8fafc; }

    /* Page 2 Chronology & Strands */
    .p2-layout { display: grid; grid-template-columns: 1.05fr 1.25fr; gap: 9px; flex: 1; min-height: 0; margin-bottom: 4px; }
    .matrix-card { border: 1.3px solid #0f172a; border-radius: 4px; padding: 6px 8px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between; }
    .matrix-hdr { background: #0f172a; color: #ffffff; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; padding: 3px 7px; border-radius: 2px; margin-bottom: 4px; letter-spacing: 0.4px; }
    .tl-item { font-size: 6.9pt; line-height: 1.18; border-left: 2.2px solid #991b1b; padding-left: 5px; margin-bottom: 2px; color: #1e293b; }
    .tl-yr { font-weight: 900; color: #450a0a; margin-right: 3px; }
    .tl-t { color: #000000; }
    .strand-box { border: 1.1px solid #94a3b8; border-left: 3.5px solid #450a0a; border-radius: 3px; padding: 5px 7px; background: #f8fafc; margin-bottom: 5px; }
    .strand-box:last-child { margin-bottom: 0; }
    .strand-title { font-size: 8.2pt; font-weight: 900; color: #450a0a; margin-bottom: 3px; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; }
    .strand-era { font-size: 7.2pt; line-height: 1.22; margin-bottom: 2px; color: #0f172a; }

    /* Question Spreads (Pages 3–10) */
    .th-two-col-body { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; flex: 1; min-height: 0; margin-bottom: 3px; }
    .enq-col-card { border: 1.2px solid #94a3b8; border-top: 3px solid #450a0a; border-radius: 4px; padding: 5px 7px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; min-height: 0; }
    .enq-col-hdr { display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 1.2px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 3px; flex-shrink: 0; }
    .enq-code-row { display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px; }
    .enq-kt-pill { background: #450a0a; color: #ffffff; font-size: 6.2pt; font-weight: 800; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; }
    .enq-score-pill { font-size: 6.6pt; font-weight: 800; color: #0f172a; background: #f1f5f9; border: 1px solid #94a3b8; padding: 0.5px 5px; border-radius: 2px; }
    .enq-col-title { font-size: 8.5pt; font-weight: 900; color: #000000; font-family: Georgia, serif; line-height: 1.14; }
    .enq-qr-box { width: 32px; height: 32px; flex-shrink: 0; }
    .enq-qs-stack { display: flex; flex-direction: column; justify-content: space-between; flex: 1; min-height: 0; gap: 2px; }
    .th-q-item { display: flex; flex-direction: column; }
    .th-q-stem { display: flex; align-items: baseline; gap: 3.5px; font-size: 7.7pt; font-weight: 700; color: #000000; line-height: 1.16; margin-bottom: 1px; }
    .th-q-num { font-weight: 900; color: #450a0a; min-width: 14px; }
    .th-q-txt { flex: 1; }
    .th-q-lines { display: flex; flex-direction: column; gap: 1.5px; padding-left: 14px; }
    .th-line { display: flex; align-items: flex-end; height: 15px; }
    .th-lbl { font-size: 6.2pt; font-weight: 800; color: #475569; text-transform: uppercase; width: 28px; flex-shrink: 0; }
    .th-rule { flex: 1; border-bottom: 1px solid #64748b; height: 100%; }

    /* Synoptic Pages 11 & 12 */
    .factor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; flex: 1; min-height: 0; margin-bottom: 4px; }
    .factor-box { border: 1.2px solid #0f172a; border-top: 3px solid #450a0a; border-radius: 4px; padding: 6px 8px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between; }
    .factor-hdr { font-size: 8.6pt; font-weight: 900; color: #450a0a; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 3px; }
    .factor-p { font-size: 7.6pt; line-height: 1.24; color: #0f172a; margin: 0 0 3px 0; }
    .cs-table { width: 100%; border-collapse: collapse; font-size: 7.5pt; margin-bottom: 6px; }
    .cs-table th { background: #0f172a; color: #ffffff; padding: 4px 6px; text-align: left; font-size: 7.0pt; text-transform: uppercase; border: 1px solid #0f172a; }
    .cs-table td { border: 1px solid #94a3b8; padding: 4.5px 6px; vertical-align: top; line-height: 1.22; color: #0f172a; }
    .cs-table tr:nth-child(even) td { background: #f8fafc; }

    /* Marking Bank 2x2 */
    .th-mb-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 7px; min-height: 0; margin-bottom: 3px; }
  </style>
</head>
<body>
  <!-- PAGE 1: MASTER FRONT COVER -->
  <div class="a4-page page-container cover-page" id="page-1">
    <div>
      <div class="cover-top-banner" data-department-name="The History Department">
        <span><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</span>
        <span>PAPER 1 OPTION 10 (1HI0/10)</span>
      </div>
      <h1 class="cover-title">Crime and Punishment in Britain, c1000–present</h1>
      <div class="cover-subtitle">Pearson Edexcel GCSE Paper 1 (Section B Thematic Study) &bull; Master Knowledge Retrieval Companion</div>

      <div class="cover-hero-row">
        <div class="cover-hero-frame">
          <img src="${coverImg}" class="cover-hero-img archival-image" alt="1823 engraving after Jerry Barrett showing Quaker reformer Elizabeth Fry reading Scripture to female prisoners and children in Newgate Prison">
          <div class="cover-hero-cap">Elizabeth Fry reading to women and children in Newgate Prison (1813/1823 engraving).</div>
        </div>
        <div class="cover-protocol-card">
          <div>
            <strong style="text-transform:uppercase; color:#450a0a; font-size:8.2pt;">How to Use This 160-Question Retrieval Companion:</strong>
            <div style="margin-top:3px;"><strong>1. Closed-Book Retrieval:</strong> Complete each 10-question enquiry from memory first—writing the specific <em>Core Fact</em> (date, statute, individual) on Line 1 and its <em>Historical Significance</em> on Line 2.</div>
            <div style="margin-top:2px;"><strong>2. Green-Pen DIRT Verification:</strong> Self-mark using the Rear Department Marking Bank (Pages 13–16), ticking <code>[&#10003;][&#10007;]</code> and upgrading gaps in green pen.</div>
          </div>
          <div class="tier-legend-strip" style="margin-top:4px;">
            <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Tier 1 (Q1–4):</strong> Core Recall</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Tier 2 (Q5–7):</strong> Causal</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Tier 3 (Q8–10):</strong> Synoptic</span>
          </div>
        </div>
      </div>

      <div class="student-id-grid">
        <div class="id-field"><span>Pupil Name:</span><span class="line"></span></div>
        <div class="id-field"><span>Class / Set:</span><span class="line"></span></div>
        <div class="id-field"><span>Teacher:</span><span class="line"></span></div>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; flex:1; min-height:0;">
      <div style="font-size:7.6pt; font-weight:900; color:#450a0a; text-transform:uppercase; margin-bottom:3px; display:flex; justify-content:space-between;">
        <span>Formative Homework &amp; Spaced Retrieval Ledger (16 Enquiries &bull; 160 Questions)</span>
        <span style="color:#334155;">Section B = 36 Marks (55 Mins)</span>
      </div>
      <div class="th-ledger-grid">
        ${renderLedgerHalf(thematicLessons.slice(0, 8))}
        ${renderLedgerHalf(thematicLessons.slice(8, 16))}
      </div>
    </div>

    <div class="page-footer">
      <div>Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</div>
      <div>Page 1 of 16</div>
    </div>
  </div>

  <!-- PAGE 2: 1,000-YEAR CHRONOLOGY & 3 THEMATIC STRANDS -->
  <div class="a4-page page-container" id="page-2">
    <div class="page-header">
      <div>
        <div class="spec-pill">SYNOPTIC BIG PICTURE &bull; c1000–PRESENT</div>
        <h2 class="lesson-header-title">1,000-Year Master Chronology &amp; The Three Core Thematic Strands</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#450a0a; text-align:right;">Paper 1 Section B<br>Q3 Comparison &amp; Q5/Q6 Anchor</div>
    </div>

    <div class="p2-layout">
      <div class="matrix-card">
        <div class="matrix-hdr">20 Defining Turning Points (c1000–Present)</div>
        <div style="display:flex; flex-direction:column; justify-content:space-between; flex:1;">${timelineHtml}</div>
      </div>
      <div class="matrix-card">
        <div class="matrix-hdr">The Three Specification Strands Across Four Eras</div>
        <div style="display:flex; flex-direction:column; justify-content:space-between; flex:1;">
          <div class="strand-box">
            <div class="strand-title">1. Nature &amp; Changing Definitions of Criminal Activity</div>
            <div class="strand-era"><strong>Medieval (c1000–1500):</strong> Petty theft most common; 1066 Norman Forest Laws turn hunting/wood-gathering into "social crime" poaching; 1351 Statute of Labourers criminalises higher wage demands.</div>
            <div class="strand-era"><strong>Early Modern (c1500–1700):</strong> Reformation entangles heresy &amp; treason; 1597/1601 Poor Laws target vagabondage; 1604 Act &amp; Civil War fuel 1645–47 East Anglian witch-hunts.</div>
            <div class="strand-era"><strong>Industrial (c1700–1900):</strong> Highway robbery, 1723 Black Act poaching &amp; tax-evasion smuggling boom then fade; 1736 ends witchcraft hanging; 1834 Tolpuddle targets union oaths.</div>
            <div class="strand-era"><strong>Modern (c1900–present):</strong> Car/driving laws (1934/1967), race/hate crimes (1968/2005), drug classes (1971), cyber-fraud &amp; terrorism—alongside 1967 decriminalisations.</div>
          </div>
          <div class="strand-box">
            <div class="strand-title">2. Nature of Law Enforcement &amp; Policing</div>
            <div class="strand-era"><strong>Medieval:</strong> Community self-policing (10-man tithings, hue &amp; cry, shire reeve); 1215 ends trial by ordeal &rarr; 12-man juries; parish constables (1285) &amp; royal JPs (1361).</div>
            <div class="strand-era"><strong>Early Modern:</strong> Continuity of unpaid town constables &amp; bell-ringing night watchmen; Church courts lose felony power (1576) &amp; James I abolishes Sanctuary (1623).</div>
            <div class="strand-era"><strong>Industrial:</strong> Fielding brothers’ Bow Street Runners (1749) &amp; Horse Patrols (1805); Peel’s 1829 Metropolitan Police; compulsory national forces (1856) &amp; plain-clothes CID (1878).</div>
            <div class="strand-era"><strong>Modern:</strong> Fingerprints (1901), cars/radios/999 (1930s), PNC (1974), Alec Jeffreys’s DNA profiling (1984/1995), specialist squads (NCA/SO15), and Neighbourhood Watch (1982) / PCSOs.</div>
          </div>
          <div class="strand-box">
            <div class="strand-title">3. Nature &amp; Purpose of Punishment (Retribution, Deterrence, Reform)</div>
            <div class="strand-era"><strong>Medieval:</strong> Saxon Wergild compensation to kin replaced in 1066 by royal fines, Murdrum fine, trial by combat, stocks/pillory, and hanging deterrence; Church Benefit of Clergy ("neck verse").</div>
            <div class="strand-era"><strong>Early Modern:</strong> Burning heretics, quartering traitors (1606 Gunpowder Plotters), Bridewell hard labour, North American transportation (from 1615), and early Bloody Code (50 crimes by 1688).</div>
            <div class="strand-era"><strong>Industrial:</strong> Bloody Code peaks (&gt;200 crimes) then repealed by Peel (1820s); Australian transportation (1787–1868); Howard &amp; Fry inspire Pentonville Separate System (1842) &rarr; 1865 Silent System; public executions end 1868.</div>
            <div class="strand-era"><strong>Modern:</strong> Youth Borstals (1902)/YOIs, open prisons (1933), probation/community service/tagging; Evans, Bentley (1953) &amp; Ellis lead to 1965/1998 abolition of the death penalty.</div>
          </div>
        </div>
      </div>
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; Master Chronology &amp; Thematic Matrix</div>
      <div>Page 2 of 16</div>
    </div>
  </div>

  ${spreadPages}

  <!-- PAGE 11: MASTER 6-FACTOR ANALYTICAL MATRIX -->
  <div class="a4-page page-container" id="page-11">
    <div class="page-header">
      <div>
        <div class="spec-pill">CAUSAL &amp; EVALUATIVE FACTORS &bull; Q4 (12M) &amp; Q5/Q6 (20M)</div>
        <h2 class="lesson-header-title">Master 6-Factor Analytical Matrix Across 1,000 Years</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#450a0a; text-align:right;">Compare Factors to Reach<br>Level 4 Sustained Judgement</div>
    </div>

    <div class="factor-grid">
      <div class="factor-box">
        <div class="factor-hdr">1. Church &amp; Religion</div>
        <p class="factor-p"><strong>Medieval Peak:</strong> Administered hot-iron/water trial by ordeal until Pope Innocent III’s 1215 ban forced royal jury trials; offered 40-day Sanctuary and literate Benefit of Clergy ("neck verse").</p>
        <p class="factor-p"><strong>Early Modern Turmoil:</strong> Tudor Reformation fused heresy and royal treason; Puritan anxiety &amp; James I’s <em>Daemonologie</em> drove 1645–47 witch-hunts while 1623 abolished Sanctuary.</p>
        <p class="factor-p"><strong>Later Moral Influence:</strong> Quaker Elizabeth Fry (1813) &amp; Christian chaplains shaped Pentonville’s 1842 Separate System; Quaker pacifists stood as WWI/WWII Conscientious Objectors.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">2. Government, Monarchs &amp; Parliament</div>
        <p class="factor-p"><strong>Royal Centralisation:</strong> William I’s Forest Laws &amp; Murdrum fine (1066); Henry II’s Assize of Clarendon (1166); royal JPs (1361); Tudor Poor Laws &amp; Stuart treason terror (1605).</p>
        <p class="factor-p"><strong>Landowner Protection &rarr; State Policing:</strong> MPs enacted the Bloody Code (1688–1820) and 1723 Black Act, then pivoted under Peel to the 1823 Gaols Act, 1829 Met, and 1856 compulsory Police Act.</p>
        <p class="factor-p"><strong>Modern Statutory Reform:</strong> WWI/WWII conscription tribunals, 1965 Abolition of Death Penalty Act (free parliamentary vote), 1967 decriminalisations, 1968/2005 Race &amp; Hate Acts, 1971 Drugs Act.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">3. Attitudes in Society</div>
        <p class="factor-p"><strong>Retribution &amp; Deterrence:</strong> Public stocks, mutilation, Tyburn hangings, and 1865 Silent System ("hard labour, hard fare, hard board") reflected beliefs in sin, terror, and a "criminal class".</p>
        <p class="factor-p"><strong>Enlightenment &amp; Humanitarianism:</strong> Royal Society rationalism ended witchcraft trials in 1736; juries refused to hang petty thieves under the Bloody Code; 800,000 petitioned for Tolpuddle (1836).</p>
        <p class="factor-p"><strong>Rehabilitation &amp; Equality:</strong> Paterson’s open prisons (1933), youth Borstals (1902), outrage over Derek Bentley (1953), and post-war equality attitudes behind hate-crime laws and 1967 reforms.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">4. Science, Technology &amp; Transport</div>
        <p class="factor-p"><strong>Early Modern Print:</strong> Mechanical printing presses spread both 1560s vagabondage pamphlets (Harman) and 1647 witchcraft fears—and later 1772 <em>Hue and Cry</em> police notices.</p>
        <p class="factor-p"><strong>Industrial Shift:</strong> Turnpikes sparked 18th-century highway robbery before banknotes and railways helped end it; steamships and railways accelerated 19th-century policing.</p>
        <p class="factor-p"><strong>20th/21st-Century Revolution:</strong> Fingerprints (1901), patrol cars &amp; two-way radios (1930s), 999 calls (1937), breathalysers (1967), PNC (1974), CCTV/ANPR, Sir Alec Jeffreys’s DNA profiling (1984), and cybercrime.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">5. Wealth, Poverty &amp; Urbanisation</div>
        <p class="factor-p"><strong>Rural &amp; Tudor Hardship:</strong> Post-1348 labour shortages prompted the 1351 Statute of Labourers; 16th-century population growth, inflation, enclosures, and closed monasteries fuelled vagabondage.</p>
        <p class="factor-p"><strong>Taxation &amp; Wage Conflict:</strong> High 18th-century import duties made coastal smuggling profitable until 1840s free-trade cuts; 1834 farm wage cuts to 6s triggered the Tolpuddle union oath.</p>
        <p class="factor-p"><strong>Rapid Urbanisation:</strong> Booming industrial cities and London rookeries shattered face-to-face parish watch policing, forcing Peel’s 1829 Metropolitan Police and 1856 national rollout.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">6. Key Individuals &amp; The Media</div>
        <p class="factor-p"><strong>Catalysts of Persecution:</strong> King James I (<em>Daemonologie</em>, 1597) and Witchfinder General Matthew Hopkins (1645–47) turned wartime anxiety into mass East Anglian hangings.</p>
        <p class="factor-p"><strong>Architects of Policing &amp; Prisons:</strong> Henry &amp; John Fielding (Bow Street, 1749), John Howard (1777), Elizabeth Fry (Newgate, 1813), Sir Robert Peel (1823/1829), and Alexander Paterson (1930s).</p>
        <p class="factor-p"><strong>Campaigners &amp; Press:</strong> George Loveless (Tolpuddle, 1834), Sydney Silverman MP (1965 abolition), Sir Alec Jeffreys (1984 DNA), alongside newspapers driving both moral panics and reform.</p>
      </div>
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; 6-Factor Analytical Synthesis</div>
      <div>Page 11 of 16</div>
    </div>
  </div>

  <!-- PAGE 12: PRESCRIBED CASE STUDIES & SECTION B EXAM TECHNIQUE -->
  <div class="a4-page page-container" id="page-12">
    <div class="page-header">
      <div>
        <div class="spec-pill">CASE STUDIES &amp; EXAMINER TECHNIQUE &bull; 36 MARKS</div>
        <h2 class="lesson-header-title">Prescribed Specification Case Studies &amp; Section B Exam Blueprint</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#450a0a; text-align:right;">Paper 1 Option 10<br>55 Minutes Total</div>
    </div>

    <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0; margin-bottom:4px;">
      <table class="cs-table">
        <thead>
          <tr>
            <th style="width:18%;">Era &amp; Case Study</th>
            <th style="width:46%;">Core Substantive Knowledge (AO1 Must-Knows)</th>
            <th style="width:36%;">Analytical Significance (AO2 Verdict)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>KT1 (c1200–1215)</strong><br>13th-Century Church</td>
            <td>Church courts favoured moral reform; 40-day Sanctuary &rarr; abjuring realm; Benefit of Clergy ("neck verse" Psalm 51:1, men only); Innocent III banned ordeal in 1215.</td>
            <td>Proved Church rivalled royal justice; 1215 ordeal ban forced Henry III’s courts toward 12-man trial by jury (1219).</td>
          </tr>
          <tr>
            <td><strong>KT2 (1605–06)</strong><br>Gunpowder Plotters</td>
            <td>Robert Catesby led Catholic plot to blow up James I &amp; Parliament (36 barrels guarded by Guy Fawkes); Monteagle letter exposed plot; Tower rack warrant; hanged, drawn &amp; quartered (Jan 1606).</td>
            <td>Showed extreme public deterrence against religious high treason + harsh 1606 Popish Recusants Act against Catholics.</td>
          </tr>
          <tr>
            <td><strong>KT2 (1645–47)</strong><br>Matthew Hopkins</td>
            <td>Self-styled "Witchfinder General" across Essex/Suffolk during English Civil War; used sleep deprivation, pricking devil’s marks &amp; swimming tests; ~112–200 hanged (e.g. Elizabeth Clarke).</td>
            <td>Demonstrated lethal mix of wartime assize breakdown, Puritanism, female poverty &amp; individual profiteering; critiqued by John Gaule (1646).</td>
          </tr>
          <tr>
            <td><strong>KT3 (1823–29)</strong><br>Sir Robert Peel</td>
            <td>Home Secretary: 1823 Gaols Act (salaried gaolers, women warders, chaplains) + cut 100+ Bloody Code death laws; 1829 Metropolitan Police Act (1,000 blue civilian constables at Scotland Yard).</td>
            <td>Pivoted Britain from erratic gallows terror to preventative policing by consent &amp; regulated custodial reform.</td>
          </tr>
          <tr>
            <td><strong>KT3 (1842–65)</strong><br>Pentonville Prison</td>
            <td>Joshua Jebb’s 1842 radial panopticon (520 single cells, washbasins, chapel cubicles, face masks) for Separate System solitude; mental breakdowns + costs led to 1865 Silent System treadwheels.</td>
            <td>Marked prison’s triumph as Britain’s primary punishment after transportation, swinging from Christian reform to harsh deterrence.</td>
          </tr>
          <tr>
            <td><strong>KT4 (1916 &amp; 1939)</strong><br>Conscientious Objectors</td>
            <td>WWI (1916 conscription, ~16,000 COs): military tribunals sent ~1,500 absolutists to brutal Dartmoor/prison hard labour vs alternativists in ambulance work; WWII (&gt;59,000 COs): fairer civilian tribunals.</td>
            <td>Revealed how state punishment of moral conscience softened between WWI and WWII even while press/public hostility persisted.</td>
          </tr>
          <tr>
            <td><strong>KT4 (1952–65)</strong><br>Derek Bentley Case</td>
            <td>19-year-old Bentley (learning age ~10, under arrest) hanged Jan 1953 under joint enterprise ("Let him have it, Chris") after 16-year-old Craig shot PC Miles; alongside Evans (1950) &amp; Ellis (1955).</td>
            <td>Exposed moral injustice of mandatory hanging, driving 1957 Homicide Act and Sydney Silverman’s 1965 Abolition of Death Penalty Act.</td>
          </tr>
        </tbody>
      </table>

      <div style="display:grid; grid-template-columns: 1fr 1fr 1.2fr; gap:7px;">
        <div class="strand-box" style="margin:0;">
          <div class="strand-title">Q3: Similarity / Difference [4m • 6m]</div>
          <div class="strand-era"><strong>1 Point + 2 Periods:</strong> Identify ONE shared or contrasting feature, give 1 specific fact from Period A, and 1 matching specific fact from Period B. Never list two separate points!</div>
        </div>
        <div class="strand-box" style="margin:0;">
          <div class="strand-title">Q4: Explain Why [12m • 18m]</div>
          <div class="strand-era"><strong>3 PEEL Causal Paragraphs:</strong> Explain 3 distinct reasons using "because / consequently / this led to...". You MUST add substantial own knowledge beyond the 2 stimulus bullets to pass 8/12!</div>
        </div>
        <div class="strand-box" style="margin:0;">
          <div class="strand-title">Q5 OR Q6: How Far Do You Agree? [16m + 4 SPaG • 31m]</div>
          <div class="strand-era"><strong>Intro + Agree + 2 Rival Factors + Sustained Verdict:</strong> Weigh the named factor against at least two alternative factors across the full date window, using precise Tier-3 legal vocabulary for 4/4 SPaG.</div>
        </div>
      </div>
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; Prescribed Case Studies &amp; Section B Strategy</div>
      <div>Page 12 of 16</div>
    </div>
  </div>

  ${mbPages}
  ${buildSchoolCustomizerScript()}
</body>
</html>`;
}

// ============================================================================
// BOOKLET 2: 8-PAGE SECTION A WHITECHAPEL RETRIEVAL COMPANION (40 QUESTIONS)
// ============================================================================
function renderWhitechapelQuestionPage(lesson, pageNum) {
  const qrUrl = `https://historyrevisionhub.co.uk/?view=lessons&unit=crime_punishment&lesson=${encodeURIComponent(lesson.lessonId)}`;
  const qrSvg = generateQrSvg(qrUrl);

  const questionsHtml = lesson.questions
    .map(
      (item, idx) => `
      <div class="wc-q-block q-block">
        <div class="wc-q-stem">
          <div class="wc-q-num-box">
            <span class="wc-q-num">${idx + 1}.</span>
            ${getPipBadge(idx)}
          </div>
          <span class="wc-q-text">${esc(item.q)}</span>
        </div>
        <div class="wc-q-lines">
          <div class="wc-write-line"><span class="wc-line-label">Core Fact / Anchor:</span><span class="wc-rule-line"></span></div>
          <div class="wc-write-line"><span class="wc-line-label">Significance / Link:</span><span class="wc-rule-line"></span></div>
        </div>
      </div>`
    )
    .join('');

  return `
  <div class="a4-page page-container" id="page-${pageNum}">
    <div class="page-header">
      <div style="flex:1; padding-right:8px;">
        <div class="spec-pill">${esc(lesson.kt)} &bull; EDEXCEL GCSE PAPER 1 SECTION A (1HI0/10)</div>
        <h2 class="lesson-header-title">Enquiry ${lesson.lessonNum - 16}: ${esc(lesson.title)}</h2>
        <div class="lesson-enquiry-subtitle">${esc(lesson.enquiry)}</div>
        <div class="tier-legend-strip" style="margin-top:3px;">
          <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Tier 1 (Q1–4):</strong> Core Recall</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Tier 2 (Q5–7):</strong> Contextual Mechanism</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Tier 3 (Q8–10):</strong> Evidential &amp; Archival Mastery</span>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
        <div style="width:42px; height:42px; display:flex; flex-direction:column; align-items:center;">
          ${qrSvg}
          <span style="font-size:5pt; font-weight:800; color:#334155; text-transform:uppercase; margin-top:1px;">Quiz Hub</span>
        </div>
        <div style="background:#f8fafc; border:1.4px solid #0f172a; border-radius:4px; padding:3px 9px; text-align:center;">
          <span style="display:block; font-size:6pt; font-weight:800; color:#475569; text-transform:uppercase;">Score</span>
          <span style="font-size:11pt; font-weight:900; color:#1e3a8a;">/ 10</span>
        </div>
      </div>
    </div>

    <div class="wc-questions-body">${questionsHtml}</div>

    <div class="page-footer">
      <div>Whitechapel, c1870–c1900: Crime, Policing &amp; the Inner City &bull; Section A Retrieval Companion</div>
      <div>Page ${pageNum} of 8</div>
    </div>
  </div>`;
}

function renderWhitechapelMarkingBankPage(partLabel, twoLessons, pageNum, includeExamStrip) {
  const cardsHtml = twoLessons
    .map((lesson) => {
      const itemsHtml = lesson.questions
        .map(
          (item, idx) => `
          <div class="ans-card wc-ans-card">
            <span class="dirt-boxes">[&#10003;][&#10007;]</span>
            <span class="mb-qnum">Q${idx + 1}.</span>
            <span class="mb-pip">${getPipBadge(idx)}</span>
            <strong class="mb-ans">${esc(item.a)}</strong>
            <span class="mb-exp">&mdash; ${esc(item.exp)}</span>
          </div>`
        )
        .join('');
      return `
      <div class="mb-lesson-card">
        <div class="mb-lesson-header">
          <span class="mb-kt-badge">${esc(lesson.kt)}</span>
          <span class="mb-lesson-title">Enquiry ${lesson.lessonNum - 16}: ${esc(lesson.title)}</span>
        </div>
        <div class="mb-items-grid">${itemsHtml}</div>
      </div>`;
    })
    .join('');

  const examStrip = includeExamStrip
    ? `<div style="border:1.2px solid #0f172a; border-left:4px solid #1e3a8a; background:#f8fafc; border-radius:3px; padding:5px 8px; font-size:7.4pt; line-height:1.22; margin-top:4px;">
         <strong style="color:#1e3a8a; text-transform:uppercase;">Section A Exam Pacing Reminder (16 Marks &bull; 25 Minutes):</strong>
         <strong>Q1(a)+(b) [4m, 5 mins]:</strong> Two sentences per feature (1 clear characteristic + 1 crisp Whitechapel detail). &bull;
         <strong>Q2(a) [8m, 14 mins]:</strong> Judge usefulness of Sources A &amp; B <em>for the specific enquiry</em> using Content + Whitechapel Own Knowledge + Provenance (NOP). &bull;
         <strong>Q2(b) [4m, 6 mins]:</strong> Quote/detail &rarr; targeted question &rarr; named contemporary primary archive (e.g. MEPO 3, Leman St logs, Coroners’ reports, Census, Booth) &rarr; how it answers your question.
       </div>`
    : '';

  return `
  <div class="a4-page page-container marking-bank-page" id="page-${pageNum}">
    <div class="page-header mb-header">
      <div>
        <div class="spec-pill mb-pill">DEPARTMENT MARKING BANK &amp; DIRT CHECKLIST &bull; SECTION A WHITECHAPEL</div>
        <h2 class="lesson-header-title mb-title">Marking Bank: ${esc(partLabel)}</h2>
        <div class="lesson-enquiry-subtitle mb-sub">Tick [&#10003;] secure recall or [&#10007;] target gaps for green-pen DIRT upgrade &bull; Pearson Edexcel 1HI0/10</div>
      </div>
      <div class="marking-badge">
        <span class="mb-icon">&#10003;</span>
        <span class="mb-badge-text">DIRT Answer Key</span>
      </div>
    </div>

    <div style="flex:1; display:flex; flex-direction:column; gap:7px; min-height:0; margin-bottom:3px;">
      <div style="flex:1; display:grid; grid-template-rows: 1fr 1fr; gap:7px; min-height:0;">
        ${cardsHtml}
      </div>
      ${examStrip}
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; Whitechapel Historic Environment Marking Bank</div>
      <div>Page ${pageNum} of 8</div>
    </div>
  </div>`;
}

function buildWhitechapelCompanionHtml(wcLessons) {
  const boothImg = getBase64Image('/images/crime_punishment/kt5_booth_poverty_map_whitechapel_1889.jpg');

  const ledgerRows = wcLessons
    .map(
      (l, idx) => `
      <tr>
        <td style="text-align:center; width:64px;"></td>
        <td style="text-align:left;"><strong>${esc(l.kt)} (Enquiry ${idx + 1}):</strong> ${esc(l.title)}<br><span style="font-size:7.4pt; color:#475569; font-style:italic;">${esc(l.enquiry)}</span></td>
        <td style="text-align:center; width:52px; font-weight:800;">/ 10</td>
        <td style="text-align:center; width:52px; font-weight:800;">/ 10</td>
        <td style="text-align:center; width:74px;"></td>
        <td style="text-align:center; width:58px;"></td>
      </tr>`
    )
    .join('');

  const qPages = wcLessons.map((l, idx) => renderWhitechapelQuestionPage(l, idx + 3)).join('\n');
  const mb1 = renderWhitechapelMarkingBankPage('Part 1 — Whitechapel Environment & Inhabitants (KT 5.1 & KT 5.2)', wcLessons.slice(0, 2), 7, false);
  const mb2 = renderWhitechapelMarkingBankPage('Part 2 — H Division Beats, 1888 Investigation & Sources (KT 5.3 & KT 5.4)', wcLessons.slice(2, 4), 8, true);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Whitechapel, c1870–c1900 — Master Knowledge Retrieval Companion (8 Pages)</title>
  <style>
    ${buildSharedCss('#1d4ed8', '#1e3a8a')}
    .wc-ledger-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; flex: 1; }
    .wc-ledger-table th { background: #1e3a8a; color: #ffffff; padding: 5px 6px; font-size: 7.4pt; text-transform: uppercase; border: 1px solid #1e3a8a; }
    .wc-ledger-table td { border: 1px solid #94a3b8; padding: 6px 8px; vertical-align: middle; color: #0f172a; line-height: 1.25; }
    .wc-ledger-table tbody tr:nth-child(even) { background: #f8fafc; }

    .wc-questions-body { flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 2px 0 4px 0; }
    .wc-q-block { display: flex; flex-direction: column; }
    .wc-q-stem { display: flex; align-items: baseline; gap: 5px; font-size: 8.9pt; font-weight: 700; color: #000000; line-height: 1.18; margin-bottom: 1.5px; }
    .wc-q-num-box { display: inline-flex; align-items: center; gap: 3px; min-width: 36px; flex-shrink: 0; }
    .wc-q-num { color: #1e3a8a; font-weight: 900; font-size: 9.0pt; }
    .wc-q-text { flex: 1; }
    .wc-q-lines { display: flex; flex-direction: column; gap: 2.5px; padding-left: 36px; }
    .wc-write-line { display: flex; align-items: flex-end; height: 18px; }
    .wc-line-label { font-size: 7.0pt; font-weight: 800; color: #475569; text-transform: uppercase; width: 108px; flex-shrink: 0; }
    .wc-rule-line { flex: 1; border-bottom: 1.1px solid #64748b; height: 100%; }

    .wc-ans-card { font-size: 6.5pt; line-height: 1.15; padding: 1.1px 0; }
    .src-table { width: 100%; border-collapse: collapse; font-size: 7.5pt; }
    .src-table th { background: #0f172a; color: #ffffff; padding: 4px 6px; text-align: left; font-size: 7.0pt; text-transform: uppercase; border: 1px solid #0f172a; }
    .src-table td { border: 1px solid #94a3b8; padding: 4px 6px; vertical-align: top; line-height: 1.2; color: #0f172a; }
    .src-table tr:nth-child(even) td { background: #f8fafc; }
  </style>
</head>
<body>
  <!-- PAGE 1: COVER -->
  <div class="a4-page page-container cover-page" id="page-1">
    <div>
      <div class="cover-top-banner" data-department-name="The History Department">
        <span><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</span>
        <span>PAPER 1 SECTION A (1HI0/10)</span>
      </div>
      <h1 class="cover-title">Whitechapel, c1870–c1900: Crime, Policing &amp; the Inner City</h1>
      <div class="cover-subtitle">Pearson Edexcel GCSE Paper 1 Historic Environment &bull; 8-Page Master Knowledge Retrieval Companion</div>

      <div class="cover-hero-row">
        <div class="cover-hero-frame">
          <img src="${boothImg}" class="cover-hero-img archival-image" alt="Charles Booth's 1889 Descriptive Map of London Poverty showing Whitechapel High Street and black-shaded Flower and Dean Street rookeries">
          <div class="cover-hero-cap">Charles Booth’s 1889 Poverty Map of Whitechapel (black = Flower &amp; Dean St rookeries).</div>
        </div>
        <div class="cover-protocol-card">
          <div>
            <strong style="text-transform:uppercase; color:#1e3a8a; font-size:8.3pt;">Mastering Section A Historic Environment (16 Marks):</strong>
            <div style="margin-top:3px;"><strong>1. Dual-Line Substantive Precision:</strong> Retrieve exact street names (Flower &amp; Dean St, Dorset St, Leman St HQ), statistics (575 H Division officers for ~176,000 residents; 80,000 handbills), and institutions.</div>
            <div style="margin-top:2px;"><strong>2. Archival Source Literacy:</strong> Use Page 2’s Local vs National Primary Archive Matrix so every Q2(a) utility judgement and Q2(b) follow-up names authentic contemporary records.</div>
          </div>
          <div class="tier-legend-strip" style="margin-top:4px;">
            <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Q1–4:</strong> Core Recall</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Q5–7:</strong> Context</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Q8–10:</strong> Archival</span>
          </div>
        </div>
      </div>

      <div class="student-id-grid">
        <div class="id-field"><span>Pupil Name:</span><span class="line"></span></div>
        <div class="id-field"><span>Class / Set:</span><span class="line"></span></div>
        <div class="id-field"><span>Teacher:</span><span class="line"></span></div>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; flex:1; min-height:0; gap:6px; margin-bottom:4px;">
      <div style="font-size:8.0pt; font-weight:900; color:#1e3a8a; text-transform:uppercase; display:flex; justify-content:space-between;">
        <span>Section A Formative Retrieval Ledger (4 Enquiries &bull; 40 Questions)</span>
        <span style="color:#334155;">Q1 (4m) + Q2a (8m) + Q2b (4m) = 16 Marks</span>
      </div>
      <table class="wc-ledger-table">
        <thead>
          <tr>
            <th>H.W. Date</th>
            <th>Whitechapel Historic Environment Enquiry</th>
            <th>Att 1</th>
            <th>Att 2</th>
            <th>Parent Sign</th>
            <th>Teacher</th>
          </tr>
        </thead>
        <tbody>${ledgerRows}</tbody>
      </table>
      <div style="border:1.2px solid #0f172a; background:#f8fafc; border-radius:4px; padding:7px 10px; font-size:8.0pt; line-height:1.3;">
        <strong style="color:#1e3a8a; text-transform:uppercase;">Examiner’s Golden Rule for Q2(b) Follow-Up (4 Marks):</strong>
        Never write <em>"look on the internet, Wikipedia, or history books"</em>! Always name a specific contemporary 1870–1900 archive from Page 2 (such as <strong>Scotland Yard MEPO 3 CID investigation files</strong>, <strong>Leman Street H Division occurrence books</strong>, <strong>East Middlesex Coroner Wynne Baxter’s inquest reports</strong>, <strong>Charles Booth’s 1889 poverty notebooks</strong>, or <strong>South Grove Workhouse admission registers</strong>).
      </div>
    </div>

    <div class="page-footer">
      <div>Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</div>
      <div>Page 1 of 8</div>
    </div>
  </div>

  <!-- PAGE 2: WHITECHAPEL CHRONOLOGY & LOCAL/NATIONAL ARCHIVAL SOURCE MATRIX -->
  <div class="a4-page page-container" id="page-2">
    <div class="page-header">
      <div>
        <div class="spec-pill">HISTORIC ENVIRONMENT REFERENCE &bull; Q2(a) UTILITY &amp; Q2(b) FOLLOW-UP</div>
        <h2 class="lesson-header-title">Whitechapel Chronology (1870–1900) &amp; Primary Archive Matrix</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#1e3a8a; text-align:right;">Specification Section 2<br>Local vs National Sources</div>
    </div>

    <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0; gap:6px; margin-bottom:4px;">
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px; border:1.2px solid #0f172a; border-radius:4px; padding:6px 8px; background:#f8fafc; font-size:7.4pt; line-height:1.22;">
        <div>
          <strong style="color:#1e3a8a;">1870:</strong> Dr Barnardo opens first boys’ shelter in Stepney.<br>
          <strong style="color:#1e3a8a;">1875:</strong> Artisans’ Dwellings Act clears Royal Mint St rookeries.<br>
          <strong style="color:#1e3a8a;">1877–78:</strong> Trial of the Detectives &rarr; Howard Vincent founds CID.<br>
          <strong style="color:#1e3a8a;">1881:</strong> Peabody Estate opens (286 flats, 3s–6s weekly rent); Tsar Alexander II’s assassination triggers Eastern European Jewish flight.<br>
          <strong style="color:#1e3a8a;">1886–87:</strong> Ex-general Sir Charles Warren appointed Met Commissioner; "Bloody Sunday" riot in Trafalgar Square (13 Nov 1887).
        </div>
        <div>
          <strong style="color:#1e3a8a;">31 Aug – 8 Sept 1888:</strong> Murders of Mary Ann Nichols &amp; Annie Chapman; George Lusk forms Whitechapel Vigilance Committee (10 Sept).<br>
          <strong style="color:#1e3a8a;">25–30 Sept 1888:</strong> Red-ink "Dear Boss" letter coins "Jack the Ripper"; "Double Event" (Stride in Met; Eddowes in City Mitre Sq + Goulston St chalk); 80,000 Police Notice handbills issued.<br>
          <strong style="color:#1e3a8a;">8–9 Nov 1888:</strong> Warren resigns; Mary Jane Kelly murdered at Miller’s Ct.<br>
          <strong style="color:#1e3a8a;">1889–1901:</strong> Charles Booth’s Poverty Map (35.7% East London poverty); Bertillon measurements &amp; phones (1890s); Met Fingerprints (1901).
        </div>
      </div>

      <table class="src-table" style="flex:1;">
        <thead>
          <tr>
            <th style="width:22%;">Prescribed Archive Type</th>
            <th style="width:12%;">Scope</th>
            <th style="width:36%;">What It Reveals (Q2a Strengths &amp; Q2b Use)</th>
            <th style="width:30%;">Provenance Limitations (NOP)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Housing &amp; Employment Records / Council MOH</strong></td>
            <td>Local</td>
            <td>Dr John Liddle’s Whitechapel Board of Works sanitary inspections quantify shared privies, sewer leaks, sweatshop hours &amp; rookery density.</td>
            <td>Official inspectors visited in daylight and missed nocturnal doss-house sub-letting.</td>
          </tr>
          <tr>
            <td><strong>Charles Booth’s Survey Notebooks &amp; Maps (1889)</strong></td>
            <td>Local</td>
            <td>Street-by-street colour maps (black = "vicious, semi-criminal" Flower &amp; Dean St) &amp; School Board visitor interviews (35.7% poverty).</td>
            <td>Victorian moral labels ("vicious") reflect middle-class observers accompanying beat police.</td>
          </tr>
          <tr>
            <td><strong>Workhouse &amp; Casual Ward Registers</strong></td>
            <td>Local</td>
            <td>South Grove / Baker’s Row admission books log vagrant numbers, ages, trades, infirmary illnesses, and oakum-picking tasks.</td>
            <td>Captures only the destitute entering Poor Law wards; most poor paid 4d for doss-houses instead.</td>
          </tr>
          <tr>
            <td><strong>Local Police Records (H Division Leman St)</strong></td>
            <td>Local</td>
            <td>Beat rotas, Occurrence Books, charge sheets &amp; Thames Police Court logs track nightly drunkenness, assaults, and constable discipline.</td>
            <td>Unreported gang protection rackets (Bessarabian Tigers) &amp; Yiddish barriers leave dark figures.</td>
          </tr>
          <tr>
            <td><strong>Coroners’ Inquest Reports (Wynne Baxter)</strong></td>
            <td>Local</td>
            <td>Sworn verbatim witness depositions, police surgeons’ post-mortem anatomical notes, and crime-scene sketches taken within days of death.</td>
            <td>Witnesses sometimes embellished tales for press money; could not identify an unknown killer.</td>
          </tr>
          <tr>
            <td><strong>Scotland Yard CID Files (TNA MEPO 3 / HO 144)</strong></td>
            <td>National</td>
            <td>Confidential reports by Inspector Abberline &amp; Supt Arnold, house-to-house suspect alibi checks, 80,000 handbills, and 300+ hoax letters.</td>
            <td>Senior officers wrote to Home Office superiors, defending H Division against press criticism.</td>
          </tr>
          <tr>
            <td><strong>Old Bailey Trial Records (Central Criminal Court)</strong></td>
            <td>National</td>
            <td>Verbatim felony trial transcripts for serious East End violent crimes, robberies, and gang prosecutions reaching indictment.</td>
            <td>Useless for unsolved 1888 Ripper murders (never caught/tried!) or petty Police Court fines.</td>
          </tr>
          <tr>
            <td><strong>Census Returns (1871, 1881, 1891)</strong></td>
            <td>National</td>
            <td>Household schedules list names, birthplaces (e.g. Russian Poland, Ireland), occupations (tailor, docker), and persons per room.</td>
            <td>Taken once every 10 years; missed ~8,000 transient dossers using nicknames or fearing officials.</td>
          </tr>
          <tr>
            <td><strong>Newspapers &amp; Periodicals (<em>Star</em>, <em>IPN</em>, <em>Punch</em>)</strong></td>
            <td>Local &amp; National</td>
            <td>Penny papers (<em>Star</em>, <em>Illustrated Police News</em>) &amp; West End <em>Punch</em> cartoons reveal public panic, antisemitic rumours &amp; hostility to Warren.</td>
            <td>Sensationalised gore, published fake "Dear Boss" letters to boost sales, and mocked beat police.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; Whitechapel Chronology &amp; Primary Source Typology</div>
      <div>Page 2 of 8</div>
    </div>
  </div>

  ${qPages}
  ${mb1}
  ${mb2}
  ${buildSchoolCustomizerScript()}
</body>
</html>`;
}

async function renderHtmlToVerifiedPdf(browser, htmlPath, pdfPath, expectedPages) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 794, height: 1123 });
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
    await page.emulateMediaType('print');

    const cal = await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.a4-page'));
      return pages.map((el, idx) => {
        let step = 0;
        while (el.scrollHeight > el.clientHeight + 1 && step < 14) {
          step++;
          const ratio = Math.max(0.86, (el.clientHeight - 4) / el.scrollHeight);
          Array.from(el.children).forEach((ch) => {
            const cur = parseFloat(ch.style.zoom || '1');
            ch.style.zoom = String(Math.min(1, cur * ratio));
          });
        }
        return {
          page: idx + 1,
          clientH: el.clientHeight,
          scrollH: el.scrollHeight,
          overflow: Math.max(0, el.scrollHeight - el.clientHeight),
          steps: step,
        };
      });
    });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    const buf = fs.readFileSync(pdfPath);
    if (buf.length >= MAX_PDF_BYTES) {
      throw new Error(`❌ PDF SIZE GATE FAILED: ${pdfPath} is ${(buf.length / 1048576).toFixed(2)} MiB (>= 24 MiB)!`);
    }
    const parsed = await pdfParse(buf);
    if (parsed.numpages !== expectedPages) {
      throw new Error(
        `❌ SKIA SPILLOVER GATE FAILED: ${path.basename(pdfPath)} rendered ${parsed.numpages} pages (expected strictly ${expectedPages})! Calibration: ${JSON.stringify(cal)}`
      );
    }
    console.log(
      `✅ Compiled & Verified ${path.basename(pdfPath)}: exact ${parsed.numpages}/${expectedPages} pages (${Math.round(buf.length / 1024)} KB, 0 spillover).`
    );
  } finally {
    await page.close();
  }
}

async function main() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MIRROR_UNIT_DIR, { recursive: true });
  fs.mkdirSync(PUB_PDF_DIR, { recursive: true });

  const allLessons = buildAllLessonsQuizData();
  if (allLessons.length !== 20) {
    throw new Error(`Expected 20 lessons in data/crime_punishment.json, found ${allLessons.length}`);
  }
  const thematicLessons = allLessons.slice(0, 16); // 160 Qs
  const wcLessons = allLessons.slice(16, 20); // 40 Qs

  const thematicHtml = buildThematicCompanionHtml(thematicLessons);
  const wcHtml = buildWhitechapelCompanionHtml(wcLessons);

  fs.writeFileSync(THEMATIC_HTML, thematicHtml, 'utf8');
  fs.writeFileSync(THEMATIC_MIRROR_HTML, thematicHtml, 'utf8');
  fs.writeFileSync(WHITECHAPEL_HTML, wcHtml, 'utf8');
  fs.writeFileSync(WHITECHAPEL_MIRROR_HTML, wcHtml, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    ...(chromePath ? { executablePath: chromePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    await renderHtmlToVerifiedPdf(browser, THEMATIC_HTML, THEMATIC_PDF, 16);
    await renderHtmlToVerifiedPdf(browser, WHITECHAPEL_HTML, WHITECHAPEL_PDF, 8);
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { main };
