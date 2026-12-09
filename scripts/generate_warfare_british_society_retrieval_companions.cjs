// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_warfare_british_society_retrieval_companions.cjs
 *
 * Compiles BOTH Master Knowledge Retrieval Companions ("Quiz Packs") for
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 (1HI0/12):
 *   1. Section B Thematic Study (KT1–KT4: c1250–present) -> 16 Pages, 160 Questions
 *      HTML: public/units/warfare_british_society/quiz_pack.html
 *            (+ warfare_british_society_master_retrieval_companion.html & units/ mirrors)
 *      PDF:  public/pdfs/warfare_british_society_retrieval_companion.pdf
 *   2. Section A Historic Environment (KT5: London & WWII, 1939–45) -> 8 Pages, 60 Questions
 *      HTML: public/units/warfare_british_society/london_ww2_retrieval_companion.html (+ units/ mirror)
 *      PDF:  public/pdfs/warfare_british_society_london_ww2_retrieval_companion.pdf
 *
 * Enforces:
 * - Hard `pdf-parse` physical page-count gates (16 pages and 8 pages, 0 Skia spillover).
 * - Dual-Line Retrieval architecture (Line 1: Core Fact / Anchor; Line 2: Significance / Explanation).
 * - 3-Tier Cognitive Progression pips (▸ Core, ▸▸ Causal, ▸▸▸ Synoptic).
 * - Synchronized Rear Department Marking Banks with [✓][✗] DIRT self-assessment checkboxes.
 * - 100% Institutional Neutrality (`<span class="school-brand-target">The History Department</span>`).
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

const ROOT = path.resolve(__dirname, '..');
const UNIT_JSON = path.join(ROOT, 'data', 'warfare_british_society.json');

const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'warfare_british_society');
const MIRROR_UNIT_DIR = path.join(ROOT, 'units', 'warfare_british_society');
const PUB_PDF_DIR = path.join(ROOT, 'public', 'pdfs');

const THEMATIC_HTML = path.join(PUB_UNIT_DIR, 'quiz_pack.html');
const THEMATIC_ALT_HTML = path.join(PUB_UNIT_DIR, 'warfare_british_society_master_retrieval_companion.html');
const THEMATIC_MIRROR_HTML = path.join(MIRROR_UNIT_DIR, 'quiz_pack.html');
const THEMATIC_MIRROR_ALT_HTML = path.join(MIRROR_UNIT_DIR, 'warfare_british_society_master_retrieval_companion.html');
const THEMATIC_PDF = path.join(PUB_PDF_DIR, 'warfare_british_society_retrieval_companion.pdf');

const LONDON_HTML = path.join(PUB_UNIT_DIR, 'london_ww2_retrieval_companion.html');
const LONDON_MIRROR_HTML = path.join(MIRROR_UNIT_DIR, 'london_ww2_retrieval_companion.html');
const LONDON_PDF = path.join(PUB_PDF_DIR, 'warfare_british_society_london_ww2_retrieval_companion.pdf');

const MAX_PDF_BYTES = 24 * 1024 * 1024;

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
  return (sp > 28 ? cut.slice(0, sp) : cut) + '…';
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

const LESSON_KT_BADGES = [
  'KT 1.1', 'KT 1.2', 'KT 1.3', 'KT 1.4',
  'KT 2.1', 'KT 2.2', 'KT 2.3', 'KT 2.4',
  'KT 3.1', 'KT 3.2', 'KT 3.3', 'KT 3.4',
  'KT 4.1', 'KT 4.2', 'KT 4.3', 'KT 4.4',
  'KT 5.1', 'KT 5.2', 'KT 5.3a', 'KT 5.3b', 'KT 5.4', 'KT 5.5',
];

function buildAllLessonsQuizData() {
  const unit = JSON.parse(fs.readFileSync(UNIT_JSON, 'utf8'));
  return (unit.lessons || []).map((lesson, idx) => {
    const lessonNum = idx + 1;
    const ktLabel = LESSON_KT_BADGES[idx] || `KT 5.${idx - 15}`;
    const cleanTitle = stripTags(lesson.title || '')
      .replace(/^KT\s*\d+\.\d+[a-z]?\s*[:\-–—]\s*/i, '')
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
      lessonNum,
      title: cleanTitle,
      enquiry: stripTags(lesson.enquiry_question || lesson.enquiry || lesson.subtitle || ''),
      questions: picked.slice(0, 10).map((q) => {
        let rawAns = q.answer;
        if (typeof rawAns === 'number' && Array.isArray(q.options)) {
          rawAns = q.options[rawAns];
        } else if (!rawAns && q.a !== undefined) {
          rawAns = Array.isArray(q.options) && typeof q.a === 'number' ? q.options[q.a] : q.a;
        }
        return {
          q: truncateClean(q.question || q.q || '', 118),
          a: truncateClean(rawAns || '', 72),
          exp: truncateClean(q.explanation || '', 108),
        };
      }),
    };
  });
}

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
      font-size: 8.4pt; font-weight: 800; color: #334155; text-transform: uppercase;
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
    .marking-bank-page { padding: 8.5mm 11mm 7mm 11mm; }
    .mb-header { border-bottom: 2px solid #047857; margin-bottom: 4px; }
    .mb-pill { background: #047857; }
    .mb-title { font-size: 11.2pt; color: #064e3b; }
    .mb-sub { color: #065f46; font-style: normal; font-weight: 600; font-size: 7.3pt; }
    .marking-badge {
      display: flex; align-items: center; gap: 5px; background: #ecfdf5; border: 1.4px solid #059669;
      padding: 3.5px 8px; border-radius: 4px;
    }
    .mb-icon { color: #047857; font-weight: 900; font-size: 10pt; }
    .mb-badge-text { font-size: 6.8pt; font-weight: 800; color: #064e3b; text-transform: uppercase; }
    .mb-lesson-card {
      background: #f8fafc; border: 1.1px solid #94a3b8; border-top: 2.5px solid #047857;
      border-radius: 3px; padding: 3.5px 5.5px; display: flex; flex-direction: column; min-height: 0; overflow: hidden;
    }
    .mb-lesson-header {
      display: flex; align-items: center; gap: 5px; border-bottom: 1px solid #cbd5e1;
      padding-bottom: 2px; margin-bottom: 2px; flex-shrink: 0;
    }
    .mb-kt-badge {
      background: #064e3b; color: #ffffff; font-size: 5.5pt; font-weight: 800;
      padding: 1px 4px; border-radius: 2px; text-transform: uppercase; flex-shrink: 0;
    }
    .mb-lesson-title {
      font-size: 6.3pt; font-weight: 800; color: #000000; white-space: nowrap;
      overflow: hidden; text-overflow: ellipsis;
    }
    .mb-items-grid {
      display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 0.8px; min-height: 0;
    }
    .ans-card {
      padding: 0.7px 0; line-height: 1.12; color: #1e293b; font-size: 6.1pt;
      border-bottom: 0.5px dotted #cbd5e1;
    }
    .ans-card:last-child { border-bottom: none; }
    .dirt-boxes {
      font-family: "Courier New", monospace; font-size: 5.7pt; font-weight: 800;
      color: #0f172a; margin-right: 2px; letter-spacing: -0.4px;
    }
    .mb-qnum { font-weight: 900; color: #047857; font-size: 6.2pt; margin-right: 1.5px; }
    .mb-pip { margin-right: 2px; display: inline-flex; align-items: center; vertical-align: middle; }
    .mb-pip .pip-badge { font-size: 5.0pt; }
    .mb-ans { color: #000000; font-weight: 800; font-size: 6.5pt; }
    .mb-exp { color: #334155; margin-left: 2px; font-size: 5.9pt; }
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
  { yr: 'c1250', t: 'Feudal Array & Chivalry', d: '40-day unpaid knight summonses, social rank command, and Assize of Arms.' },
  { yr: '1285', t: 'Statute of Winchester', d: 'Edward I codifies parish weapons inspection and peasant archery requirements.' },
  { yr: '1298', t: 'Battle of Falkirk', d: 'Edward I pairs Welsh longbows and horse to break Wallace’s spear schiltrons.' },
  { yr: '1327', t: 'Paid Indenture Contracts', d: 'Royal wages replace short 40-day feudal obligations during Scottish/French wars.' },
  { yr: '1381', t: 'Peasants’ Revolt & Purveyance', d: 'Wool/poll war taxes and grain seizures ignite southern popular rebellion.' },
  { yr: '1415', t: 'Battle of Agincourt', d: 'Henry V’s 6,000 archers behind stakes trap French cavalry in wet ploughland.' },
  { yr: 'c1453', t: 'Bombards & Castles Yield', d: 'Forged iron cannon smash feudal castle walls and hasten knights dismounting.' },
  { yr: '1558', t: 'Tudor Militia Act', d: 'County Lords Lieutenant train quarterly Trained Bands; Elizabeth replaces bows (1595).' },
  { yr: '1642', t: 'Civil War Assessments & Free Quarter', d: 'Parliament taxes counties weekly while soldiers billet inside civilian cottages.' },
  { yr: '1645', t: 'New Model Army & Battle of Naseby', d: 'Fairfax & Cromwell’s 22,000 redcoats smash Charles I after Rupert loots wagons.' },
  { yr: '1689', t: 'Bill of Rights & Standing Force', d: 'Parliament wins peacetime consent over taxes and Britain’s permanent standing army.' },
  { yr: '1815', t: 'Battle of Waterloo', d: 'Wellington’s reverse-slope squares hold Hougoumont until Blücher’s Prussians arrive.' },
  { yr: '1854', t: 'Balaclava, Russell & Fenton', d: 'Minié Thin Red Line succeeds; telegraph reporting exposes Light Brigade blunders.' },
  { yr: '1871', t: 'Cardwell Abolishes Purchase', d: 'Ends buying officer ranks, cuts 21-yr terms to short service; flogging ends 1881.' },
  { yr: '1914', t: 'DORA & Pals Volunteers', d: 'Defence of the Realm Act controls food, pubs, and censorship during total war.' },
  { yr: '1916', t: 'Conscription & Battle of the Somme', d: 'Military Service Act drafts men; Haig loses 57,470 Day One; tanks debut Sept.' },
  { yr: '1939', t: 'WWII Mobilisation & Fairer COs', d: 'Civilian tribunals replace WWI harshness; women drafted 1941; Chain Home radar.' },
  { yr: '1948', t: 'Nuclear Deterrent & National Service', d: 'Peacetime draft ends 1960; H-bomb dread sparks CND and Protect & Survive.' },
  { yr: '1991', t: 'Stealth, Satellites & Gulf Precision', d: 'All-professional forces use GPS missiles, surveillance drones, and live TV.' },
  { yr: '2003', t: 'Iraq War & 24-Hour TV Protest', d: 'High-tech invasion topples Baghdad rapidly, followed by insurgency & million-march.' },
];

function renderThematicSpreadPage(lessonLeft, lessonRight, pageNum, totalPages, pillPrefix, footerPrefix, isLondon = false) {
  const renderCol = (lesson) => {
    const qrSvg = generateQrSvg(`https://historyrevisionhub.co.uk/?view=lessons&unit=warfare_british_society&lesson=${encodeURIComponent(lesson.lessonId)}`);
    const displayNum = isLondon ? `Enquiry ${lesson.lessonNum - 16}` : `${lesson.lessonNum}`;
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
            <div class="enq-col-title">${displayNum}. ${esc(lesson.title)}</div>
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
        <div class="spec-pill">${esc(pillPrefix)}</div>
        <div class="tier-legend-strip" style="margin-top:2px;">
          <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Q1–4:</strong> Core Recall</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Q5–7:</strong> Causal Mechanism</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Q8–10:</strong> Synoptic Significance</span>
        </div>
      </div>
      <div style="text-align:right; font-size:7.2pt; font-weight:800; color:#1e293b;">
        1HI0/12 &bull; Dual-Line Active Recall<br>
        <span style="font-weight:600; color:#475569;">Line 1 = Core Fact &bull; Line 2 = Significance</span>
      </div>
    </div>

    <div class="th-two-col-body">
      ${renderCol(lessonLeft)}
      ${renderCol(lessonRight)}
    </div>

    <div class="page-footer">
      <div>${esc(footerPrefix)}</div>
      <div>Page ${pageNum} of ${totalPages}</div>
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
        <div class="lesson-enquiry-subtitle mb-sub">Tick [&#10003;] secure recall or [&#10007;] target gaps for green-pen redrafting &bull; Pearson Edexcel Option 12 (1HI0/12)</div>
      </div>
      <div class="marking-badge">
        <span class="mb-icon">&#10003;</span>
        <span class="mb-badge-text">DIRT Answer Key</span>
      </div>
    </div>

    <div class="th-mb-grid">${cardsHtml}</div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; Warfare &amp; British Society Marking Bank</div>
      <div>Page ${pageNum} of 16</div>
    </div>
  </div>`;
}

function buildThematicCompanionHtml(thematicLessons) {
  const coverImg = getBase64Image('/images/warfare_british_society/l04_banner_agincourt_battle.jpg');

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
    renderThematicSpreadPage(thematicLessons[0], thematicLessons[1], 3, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 1: Medieval Warfare (c1250–c1500)', 'Warfare and British society, c1250–present • Key Topic 1'),
    renderThematicSpreadPage(thematicLessons[2], thematicLessons[3], 4, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 1: Falkirk (1298) & Agincourt (1415)', 'Warfare and British society, c1250–present • Key Topic 1'),
    renderThematicSpreadPage(thematicLessons[4], thematicLessons[5], 5, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 2: Early Modern Warfare (c1500–c1700)', 'Warfare and British society, c1250–present • Key Topic 2'),
    renderThematicSpreadPage(thematicLessons[6], thematicLessons[7], 6, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 2: Civilians & Battle of Naseby (1645)', 'Warfare and British society, c1250–present • Key Topic 2'),
    renderThematicSpreadPage(thematicLessons[8], thematicLessons[9], 7, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 3: 18th & 19th C. Warfare (c1700–c1900)', 'Warfare and British society, c1250–present • Key Topic 3'),
    renderThematicSpreadPage(thematicLessons[10], thematicLessons[11], 8, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 3: Waterloo (1815) & Balaclava (1854)', 'Warfare and British society, c1250–present • Key Topic 3'),
    renderThematicSpreadPage(thematicLessons[12], thematicLessons[13], 9, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 4: Modern Warfare (c1900–present)', 'Warfare and British society, c1250–present • Key Topic 4'),
    renderThematicSpreadPage(thematicLessons[14], thematicLessons[15], 10, 16, 'SECTION B THEMATIC RETRIEVAL • Key Topic 4: Somme (1916) & Iraq War (2003)', 'Warfare and British society, c1250–present • Key Topic 4'),
  ].join('\n');

  const mbPages = [
    renderThematicMarkingBankPage('Key Topic 1: Medieval Warfare, c1250–c1500 (Enquiries 1–4)', thematicLessons.slice(0, 4), 13),
    renderThematicMarkingBankPage('Key Topic 2: Early Modern Warfare, c1500–c1700 (Enquiries 5–8)', thematicLessons.slice(4, 8), 14),
    renderThematicMarkingBankPage('Key Topic 3: 18th & 19th C. Warfare, c1700–c1900 (Enquiries 9–12)', thematicLessons.slice(8, 12), 15),
    renderThematicMarkingBankPage('Key Topic 4: Modern Warfare, c1900–present (Enquiries 13–16)', thematicLessons.slice(12, 16), 16),
  ].join('\n');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Warfare and British society, c1250–present — Master Knowledge Retrieval Companion (16 Pages)</title>
  <style>
    ${buildSharedCss('#991b1b', '#450a0a')}
    .th-ledger-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; flex: 1; min-height: 0; margin-bottom: 4px; }
    .th-ledger-table { width: 100%; height: 100%; border-collapse: collapse; font-size: 6.7pt; }
    .th-ledger-table th { background: #450a0a; color: #ffffff; padding: 2.5px 4px; font-size: 6.4pt; text-transform: uppercase; border: 1px solid #450a0a; text-align: center; }
    .th-ledger-table td { border: 1px solid #cbd5e1; padding: 2px 4px; text-align: center; color: #0f172a; vertical-align: middle; line-height: 1.12; }
    .th-ledger-table tbody tr:nth-child(even) { background: #f8fafc; }

    /* Page 2 Chronology & Strands */
    .p2-layout { display: grid; grid-template-columns: 1.05fr 1.25fr; gap: 9px; flex: 1; min-height: 0; margin-bottom: 4px; }
    .matrix-card { border: 1.3px solid #0f172a; border-radius: 4px; padding: 6px 8px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between; }
    .matrix-hdr { background: #0f172a; color: #ffffff; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; padding: 3px 7px; border-radius: 2px; margin-bottom: 4px; letter-spacing: 0.4px; }
    .tl-item { font-size: 6.85pt; line-height: 1.17; border-left: 2.2px solid #991b1b; padding-left: 5px; margin-bottom: 1.8px; color: #1e293b; }
    .tl-yr { font-weight: 900; color: #450a0a; margin-right: 3px; }
    .tl-t { color: #000000; }
    .strand-box { border: 1.1px solid #94a3b8; border-left: 3.5px solid #450a0a; border-radius: 3px; padding: 5px 7px; background: #f8fafc; margin-bottom: 5px; }
    .strand-box:last-child { margin-bottom: 0; }
    .strand-title { font-size: 8.2pt; font-weight: 900; color: #450a0a; margin-bottom: 3px; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; }
    .strand-era { font-size: 7.15pt; line-height: 1.21; margin-bottom: 2px; color: #0f172a; }

    /* Question Spreads (Pages 3–10) */
    .th-two-col-body { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; flex: 1; min-height: 0; margin-bottom: 3px; }
    .enq-col-card { border: 1.2px solid #94a3b8; border-top: 3px solid #450a0a; border-radius: 4px; padding: 5px 7px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; min-height: 0; }
    .enq-col-hdr { display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 1.2px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 3px; flex-shrink: 0; }
    .enq-code-row { display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px; }
    .enq-kt-pill { background: #450a0a; color: #ffffff; font-size: 6.2pt; font-weight: 800; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; }
    .enq-score-pill { font-size: 6.6pt; font-weight: 800; color: #0f172a; background: #f1f5f9; border: 1px solid #94a3b8; padding: 0.5px 5px; border-radius: 2px; }
    .enq-col-title { font-size: 8.1pt; font-weight: 900; color: #000000; font-family: Georgia, serif; line-height: 1.13; }
    .enq-qr-box { width: 32px; height: 32px; flex-shrink: 0; }
    .enq-qs-stack { display: flex; flex-direction: column; justify-content: space-between; flex: 1; min-height: 0; gap: 2px; }
    .th-q-item { display: flex; flex-direction: column; }
    .th-q-stem { display: flex; align-items: baseline; gap: 3.5px; font-size: 7.5pt; font-weight: 700; color: #000000; line-height: 1.15; margin-bottom: 1px; }
    .th-q-num { font-weight: 900; color: #450a0a; min-width: 14px; }
    .th-q-txt { flex: 1; }
    .th-q-lines { display: flex; flex-direction: column; gap: 1.5px; padding-left: 14px; }
    .th-line { display: flex; align-items: flex-end; height: 14.5px; }
    .th-lbl { font-size: 6.1pt; font-weight: 800; color: #475569; text-transform: uppercase; width: 28px; flex-shrink: 0; }
    .th-rule { flex: 1; border-bottom: 1px solid #64748b; height: 100%; }

    /* Synoptic Pages 11 & 12 */
    .factor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; flex: 1; min-height: 0; margin-bottom: 4px; }
    .factor-box { border: 1.2px solid #0f172a; border-top: 3px solid #450a0a; border-radius: 4px; padding: 6px 8px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between; }
    .factor-hdr { font-size: 8.6pt; font-weight: 900; color: #450a0a; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 3px; }
    .factor-p { font-size: 7.5pt; line-height: 1.23; color: #0f172a; margin: 0 0 3px 0; }
    .cs-table { width: 100%; border-collapse: collapse; font-size: 7.4pt; margin-bottom: 6px; }
    .cs-table th { background: #0f172a; color: #ffffff; padding: 4px 6px; text-align: left; font-size: 6.9pt; text-transform: uppercase; border: 1px solid #0f172a; }
    .cs-table td { border: 1px solid #94a3b8; padding: 4px 6px; vertical-align: top; line-height: 1.2; color: #0f172a; }
    .cs-table tr:nth-child(even) td { background: #f8fafc; }

    /* Marking Bank 2x2 */
    .th-mb-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 7px; min-height: 0; margin-bottom: 3px; }
  </style>
</head>
<body>
  <!-- PAGE 1: COVER -->
  <div class="a4-page page-container cover-page" id="page-1">
    <div>
      <div class="cover-top-banner" data-department-name="The History Department">
        <span><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</span>
        <span>EDEXCEL GCSE OPTION 12 (1HI0/12)</span>
      </div>
      <h1 class="cover-title">Warfare and British society, c1250–present</h1>
      <div class="cover-subtitle">Paper 1 Section B Thematic Study &bull; 16-Page Master Knowledge Retrieval Companion</div>

      <div class="cover-hero-row">
        <div class="cover-hero-frame">
          <img src="${coverImg}" class="cover-hero-img archival-image" alt="Illuminated fifteenth-century chronicle painting of English archers and men-at-arms at the Battle of Agincourt (1415)">
          <div class="cover-hero-cap">Jean de Wavrin’s chronicle illumination of Agincourt (1415) — British Library.</div>
        </div>
        <div class="cover-protocol-card">
          <div>
            <strong style="text-transform:uppercase; color:#450a0a; font-size:8.2pt;">How to Use This 160-Question Retrieval Companion:</strong>
            <div style="margin-top:3px;"><strong>1. Closed-Book Retrieval:</strong> Complete each 10-question enquiry from memory first—writing the specific <em>Core Fact</em> (date, weapon, reform) on Line 1 and its <em>Historical Significance</em> on Line 2.</div>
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
        <span style="color:#334155;">Section B = 36 Marks + 4 SPaG (55 Mins)</span>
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

  <!-- PAGE 2: 750-YEAR CHRONOLOGY & THEMATIC STRANDS -->
  <div class="a4-page page-container" id="page-2">
    <div class="page-header">
      <div>
        <div class="spec-pill">SYNOPTIC BIG PICTURE &bull; c1250–PRESENT</div>
        <h2 class="lesson-header-title">Master Chronology &amp; The Three Core Warfare Strands</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#450a0a; text-align:right;">Paper 1 Section B<br>Q3 Comparison &amp; Q5/Q6 Anchor</div>
    </div>

    <div class="p2-layout">
      <div class="matrix-card">
        <div class="matrix-hdr">20 Defining Turning Points (c1250–Present)</div>
        <div style="display:flex; flex-direction:column; justify-content:space-between; flex:1;">${timelineHtml}</div>
      </div>
      <div class="matrix-card">
        <div class="matrix-hdr">Specification Strands Across Four Eras</div>
        <div style="display:flex; flex-direction:column; justify-content:space-between; flex:1;">
          <div class="strand-box">
            <div class="strand-title">1. The Nature of Warfare: Composition, Weapons &amp; Tactics</div>
            <div class="strand-era"><strong>Medieval (c1250–1500):</strong> Knights, infantry &amp; rank command; six-foot yew longbows &amp; schiltrons overtake shock cavalry; early bombards/Mons Meg erode castle walls.</div>
            <div class="strand-era"><strong>Early Modern (c1500–1700):</strong> Pike-and-shot squares give way by 1700 to spring-spark flintlocks, socket bayonets, lighter field cannon, dragoons &amp; permanent standing forces.</div>
            <div class="strand-era"><strong>Industrial (c1700–1900):</strong> Smoothbore Waterloo squares yield to Bessemer steel rifles (Minié 900+ yds, brass breech-loaders), smokeless cordite, Maxim guns, railways &amp; telegraph.</div>
            <div class="strand-era"><strong>Modern (c1900–present):</strong> Machine-gun trenches, Mark I–IV tanks, Chain Home radar, nuclear Polaris/Trident deterrence, stealth aircraft &amp; GPS precision surveillance drones.</div>
          </div>
          <div class="strand-box">
            <div class="strand-title">2. Recruitment &amp; Training of Combatants</div>
            <div class="strand-era"><strong>Medieval:</strong> 40-day unpaid feudal summonses &amp; Assize of Arms replaced post-1327 by paid indenture contracts; peasant Sunday archery training under Edward III.</div>
            <div class="strand-era"><strong>Early Modern:</strong> 1558 Militia Act &amp; parish Trained Bands; 1645 Self-Denying Ordinance builds Parliament’s uniform 22,000-strong merit-led New Model Army.</div>
            <div class="strand-era"><strong>Industrial:</strong> Aristocratic rank-buying purchase &amp; 21-year pauper enlistment reformed by Cardwell (1871 purchase ends, 6+6 short service, county regiments, 1881 flogging ban).</div>
            <div class="strand-era"><strong>Modern:</strong> Pals volunteers &rarr; 1916 Military Service Act conscription, women drafted (1941), National Service until 1960 &rarr; compact ~46,000 professional volunteer army.</div>
          </div>
          <div class="strand-box">
            <div class="strand-title">3. Impact on Civilians &amp; War Reporting / Propaganda</div>
            <div class="strand-era"><strong>Medieval &amp; Early Modern:</strong> Wool/poll taxes (1381 revolt), purveyance grain carts, chevauchées, Weekly Assessments, "free quarter" billeting &amp; sieges (Colchester 1648).</div>
            <div class="strand-era"><strong>Industrial:</strong> Rising press power — W.H. Russell’s Times Crimea exposures &amp; Roger Fenton’s photos end officer secrecy and push middle-class support for reform.</div>
            <div class="strand-era"><strong>Modern:</strong> DORA, rationing, ~900,000 munitionettes, WWI white feathers vs fairer WWII CO tribunals, Zeppelin/Blitz raids, Cold War nuclear dread &amp; live 2003 Iraq TV protest.</div>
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
        <h2 class="lesson-header-title">Master 6-Factor Analytical Matrix Across 750 Years</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#450a0a; text-align:right;">Compare Factors to Reach<br>Level 4 Sustained Judgement</div>
    </div>

    <div class="factor-grid">
      <div class="factor-box">
        <div class="factor-hdr">1. Science, Technology &amp; Industry</div>
        <p class="factor-p"><strong>Medieval &amp; Early Modern Arms:</strong> Yew longbows (10–15 arrows/min) + forged cannon weakened knights; matchlocks, spring-spark flintlocks &amp; socket bayonets unified pike-and-shot into firing lines.</p>
        <p class="factor-p"><strong>Industrial Metallurgies:</strong> Bessemer steel, rifled Minié bullets, brass cartridges &amp; Maxim guns multiplied killing ranges; steam troopships and Balaclava railway fed nonstop siege artillery.</p>
        <p class="factor-p"><strong>Modern High-Tech:</strong> Vickers guns locked trenches; Mark IV tanks, Chain Home radar, atomic bombs &amp; GPS precision missiles reduced conventional battle duration.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">2. Governments, Finance &amp; Law</div>
        <p class="factor-p"><strong>Contract &amp; Standing Tax Power:</strong> Edward III’s wool taxes funded written indentures; Westminster’s Monthly Assessment financed the 1645 New Model Army until the 1689 Bill of Rights fixed Parliament control.</p>
        <p class="factor-p"><strong>Victorian Accountability:</strong> Crimean embarrassment empowered Cardwell (1868–74) &amp; Childers (1881) to outlaw officer purchase, branding &amp; peacetime flogging.</p>
        <p class="factor-p"><strong>Total War State Rule:</strong> DORA (1914), Military Service Acts (1916, 1939, 1941), food rationing until 1954 &amp; nuclear Polaris budgets expanded state reach completely.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">3. Leadership &amp; Army Organisation</div>
        <p class="factor-p"><strong>Tactical Battlefield Kings &amp; Generals:</strong> Edward I combining archers &amp; horse at Falkirk (1298); Henry V siting Agincourt stakes (1415); Fairfax &amp; Cromwell using reserve ridges and restrained Ironsides (1645).</p>
        <p class="factor-p"><strong>Modern Command Evolution:</strong> Wellington’s disciplined squares (1815) vs Raglan/Lucan Light Brigade confusion (1854); Haig’s brutal 1916 Somme attrition vs 1918 combined-arms mastery.</p>
        <p class="factor-p"><strong>All-Volunteer Expertise:</strong> Post-1960 small professional ~46,000-troop forces mastering rapid joint-air/armour coordination in Kuwait and 2003 Iraq.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">4. Social Structure &amp; Class</div>
        <p class="factor-p"><strong>Aristocratic Command Monopoly:</strong> Feudal barons claimed top rank by birthright; later wealthy landowners monopolised cavalry commissions via pre-1871 purchase while poor men served 21-year terms.</p>
        <p class="factor-p"><strong>Puritan &amp; Merit Mobility:</strong> Cromwell promoted capable "russet-coated" horsemen by skill, challenging social rank briefly before 1660 Restoration elites regained command.</p>
        <p class="factor-p"><strong>Total War Levelling:</strong> 1916–60 conscription, fair rations, and 900,000+ women war workers eroded old class and gender barriers on British soil.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">5. Communications &amp; War Reporting</div>
        <p class="factor-p"><strong>Pre-Industrial Delay:</strong> Courier letters and celebratory broadsheets delayed Waterloo news by days, masking private suffering from Westminster scrutiny.</p>
        <p class="factor-p"><strong>Telegraph &amp; Camera Turning Point:</strong> W.H. Russell’s Times dispatches and Roger Fenton’s wet-plate Crimean photos shocked voters and forced Scutari and Cardwell reforms.</p>
        <p class="factor-p"><strong>24-Hour Global Media:</strong> Uncensored Gulf/Iraq satellite footage brought instant casualty debate into homes, sparking a million-strong March 2003 London protest.</p>
      </div>
      <div class="factor-box">
        <div class="factor-hdr">6. Society &amp; Attitudes to Conscience</div>
        <p class="factor-p"><strong>Local Resistance &amp; Revolt:</strong> 1381 Peasants’ Revolt against war poll taxes; 1640s rural Clubmen resisting both Civil War armies’ free quarter plunder.</p>
        <p class="factor-p"><strong>White Feathers vs Tribunals:</strong> ~16,500 WWI Conscientious Objectors suffered hostile army boards and Dartmoor hard labour; ~60,000 WWII COs earned calmer civilian tribunal alternatives.</p>
        <p class="factor-p"><strong>Nuclear &amp; Anti-War Protest:</strong> Cold War CND Aldermaston marches and widespread post-1960 scepticism toward foreign interventions.</p>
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
        <div class="spec-pill">CASE STUDIES &amp; EXAMINER TECHNIQUE &bull; 36 MARKS + 4 SPaG</div>
        <h2 class="lesson-header-title">Prescribed Case Studies &amp; Section B Exam Blueprint</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#450a0a; text-align:right;">Paper 1 Option 12<br>55 Minutes Total</div>
    </div>

    <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0; margin-bottom:4px;">
      <table class="cs-table">
        <thead>
          <tr>
            <th style="width:19%;">Era &amp; Case Study</th>
            <th style="width:46%;">Core Substantive Knowledge (AO1 Must-Knows)</th>
            <th style="width:35%;">Analytical Significance (AO2 Verdict)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>KT1 (22 July 1298)</strong><br>Battle of Falkirk</td>
            <td>William Wallace arranged four dense spear schiltrons beside muddy slope; English earls charged rashly; Edward I halted horse, brought Welsh longbows forward to smash rings.</td>
            <td>Demonstrated longbowmen + combined-arms leadership defeating defensive spear walls once Scots cavalry fled.</td>
          </tr>
          <tr>
            <td><strong>KT1 (25 Oct 1415)</strong><br>Battle of Agincourt</td>
            <td>After Harfleur dysentery, Henry V fielded 6,000 archers behind sharpened stakes between dense Agincourt &amp; Tramecourt woods across wet mud vs ~3x larger French army.</td>
            <td>Crushed armoured noble charges in mud; ruthless prisoner order secured English crown ambitions temporarily.</td>
          </tr>
          <tr>
            <td><strong>KT2 (14 June 1645)</strong><br>Battle of Naseby</td>
            <td>14,000 New Model troops (Fairfax/Cromwell) vs ~9,000 Royalists; Okey’s hedge dragoons + reverse-ridge reserves held while Rupert’s cavalry looted Parliament baggage wagons.</td>
            <td>Proved central pay, merit discipline &amp; Ironsides restraint beat noble cavaliers, sealing Civil War outcome.</td>
          </tr>
          <tr>
            <td><strong>KT3 (18 June 1815)</strong><br>Battle of Waterloo</td>
            <td>Wellington hid troops behind Mont Saint Jean crest, held Hougoumont &amp; La Haye Sainte farms, formed 4-deep Brown Bess squares vs Ney’s horse until Blücher arrived.</td>
            <td>Peak of disciplined smoothbore infantry squares resisting elite cavalry charges in coalition victory.</td>
          </tr>
          <tr>
            <td><strong>KT3 (25 Oct 1854)</strong><br>Battle of Balaclava</td>
            <td>93rd Highlanders’ Thin Red Line broke cavalry using Minié rifles; Heavy Brigade drove uphill; Light Brigade lost 110+ dead after ambiguous Raglan order &amp; Nolan error.</td>
            <td>Exposures by W.H. Russell &amp; Fenton turned upper-class amateur blunders into public fuel for Cardwell Reforms.</td>
          </tr>
          <tr>
            <td><strong>KT4 (1916)</strong><br>Western Front &amp; Somme</td>
            <td>Uncut wire &amp; deep German chalk dugouts survived 7-day shrapnel barrage; 57,470 British Day-1 losses (19,240 dead); Mark I tanks debuted Sept 1916; Haig adjusted toward 1918.</td>
            <td>Defined industrial attrition warfare against machine guns before combined infantry-artillery-tank tactics won 1918.</td>
          </tr>
          <tr>
            <td><strong>KT4 (March 2003)</strong><br>The Iraq War</td>
            <td>46,000 UK professionals deployed precision GPS missiles, stealth bombers &amp; drones collapsing conventional Iraqi forces in weeks—followed by street IEDs &amp; 1M+ London protest.</td>
            <td>Showed asymmetric high-tech speed slashed Western battle deaths while failing to prevent prolonged insurgency.</td>
          </tr>
        </tbody>
      </table>

      <div style="border:1.4px solid #0f172a; border-left:4px solid #991b1b; border-radius:4px; padding:7px 10px; background:#f8fafc; font-size:7.6pt; line-height:1.28;">
        <div style="font-weight:900; color:#450a0a; text-transform:uppercase; margin-bottom:3px;">Paper 1 Section B Examiner Blueprint (36 Marks + 4 SPaG &bull; 55 Minutes)</div>
        <div><strong>Question 3 [4 Marks &bull; 5 Mins]:</strong> Explain <em>one clear similarity or difference</em> linking BOTH periods inside one category (e.g. weaponry, recruitment, civilian tax) with specific named evidence from each era.</div>
        <div><strong>Question 4 [12 Marks &bull; 18 Mins]:</strong> Explain why change/victory occurred in 3 PEEL causal paragraphs. <strong>Golden Rule:</strong> Never write only from the two stimulus bullets (capped at 8/12); integrate at least one independent named factor + concrete dates/individuals.</div>
        <div><strong>Question 5 OR 6 [16 Marks + 4 SPaG &bull; 30 Mins]:</strong> Weigh the stated factor against two rival factors across the named timespan, judging importance explicitly throughout to finish with a clear substantiated verdict. Use precise specialist military vocabulary for full SPaG!</div>
      </div>
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; Prescribed Case Studies &amp; Section B Technique</div>
      <div>Page 12 of 16</div>
    </div>
  </div>

  ${mbPages}
  ${buildSchoolCustomizerScript()}
</body>
</html>`;
}

// ============================================================================
// BOOKLET 2: 8-PAGE SECTION A LONDON & WWII RETRIEVAL COMPANION (60 QUESTIONS)
// ============================================================================
function renderLondonMarkingBankPage(partLabel, threeLessons, pageNum, includeExamStrip) {
  const cardsHtml = threeLessons
    .map((lesson, idx) => {
      const displayEnq = lesson.lessonNum - 16;
      const itemsHtml = lesson.questions
        .map(
          (item, qIdx) => `
          <div class="ans-card ln-ans-card">
            <span class="dirt-boxes">[&#10003;][&#10007;]</span>
            <span class="mb-qnum">Q${qIdx + 1}.</span>
            <span class="mb-pip">${getPipBadge(qIdx)}</span>
            <strong class="mb-ans">${esc(truncateClean(item.a, 66))}</strong>
            <span class="mb-exp">&mdash; ${esc(truncateClean(item.exp, 88))}</span>
          </div>`
        )
        .join('');
      return `
      <div class="mb-lesson-card">
        <div class="mb-lesson-header">
          <span class="mb-kt-badge">${esc(lesson.kt)}</span>
          <span class="mb-lesson-title">Enquiry ${displayEnq}: ${esc(lesson.title)}</span>
        </div>
        <div class="mb-items-grid">${itemsHtml}</div>
      </div>`;
    })
    .join('');

  const examStrip = includeExamStrip
    ? `<div style="border:1.1px solid #0f172a; border-left:4px solid #1e3a8a; background:#f8fafc; border-radius:3px; padding:4px 7px; font-size:7.0pt; line-height:1.18; flex-shrink:0;">
         <strong style="color:#1e3a8a; text-transform:uppercase;">Section A Exam Pacing (16 Marks &bull; 25 Mins):</strong>
         <strong>Q1 (4m):</strong> 1 clear feature + 1 London detail per part &bull;
         <strong>Q2a (8m):</strong> Content + Own Knowledge + NOP provenance for BOTH Sources A &amp; B &bull;
         <strong>Q2b (4m):</strong> Quote &rarr; Question &rarr; Specific 1939–45 Archive (Page 8) &rarr; How it helps.
       </div>`
    : '';

  return `
  <div class="a4-page page-container marking-bank-page" id="page-${pageNum}">
    <div class="page-header mb-header">
      <div>
        <div class="spec-pill mb-pill">DEPARTMENT MARKING BANK &amp; DIRT CHECKLIST &bull; SECTION A LONDON &amp; WWII</div>
        <h2 class="lesson-header-title mb-title">Marking Bank: ${esc(partLabel)}</h2>
        <div class="lesson-enquiry-subtitle mb-sub">Tick [&#10003;] secure recall or [&#10007;] target gaps for green-pen DIRT upgrade &bull; Pearson Edexcel 1HI0/12</div>
      </div>
      <div class="marking-badge">
        <span class="mb-icon">&#10003;</span>
        <span class="mb-badge-text">DIRT Answer Key</span>
      </div>
    </div>

    <div style="flex:1; display:flex; flex-direction:column; gap:5px; min-height:0; margin-bottom:2px;">
      <div style="flex:1; display:grid; grid-template-rows: 1fr 1fr 1fr; gap:5px; min-height:0;">
        ${cardsHtml}
      </div>
      ${examStrip}
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; London &amp; WWII Historic Environment Marking Bank</div>
      <div>Page ${pageNum} of 8</div>
    </div>
  </div>`;
}

function buildLondonCompanionHtml(kt5Lessons) {
  const coverImg = getBase64Image('/images/warfare_british_society/l18_banner_black_saturday_docks.jpg');

  const ledgerRows = kt5Lessons
    .map(
      (l, idx) => `
      <tr>
        <td style="text-align:center; width:58px;"></td>
        <td style="text-align:left;"><strong>${esc(l.kt)} (Enquiry ${idx + 1}):</strong> ${esc(l.title)}<br><span style="font-size:7.0pt; color:#475569; font-style:italic;">${esc(l.enquiry)}</span></td>
        <td style="text-align:center; width:46px; font-weight:800;">/ 10</td>
        <td style="text-align:center; width:46px; font-weight:800;">/ 10</td>
        <td style="text-align:center; width:66px;"></td>
        <td style="text-align:center; width:54px;"></td>
      </tr>`
    )
    .join('');

  const spreadPages = [
    renderThematicSpreadPage(kt5Lessons[0], kt5Lessons[1], 2, 8, 'SECTION A LONDON & WWII RETRIEVAL • Enquiries 1 & 2 (Target London & 1940–45 Raids)', 'London and the Second World War, 1939–45 • Enquiries 1–2', true),
    renderThematicSpreadPage(kt5Lessons[2], kt5Lessons[3], 3, 8, 'SECTION A LONDON & WWII RETRIEVAL • Enquiries 3 & 4 (Shelters, Disasters & Daily Morale)', 'London and the Second World War, 1939–45 • Enquiries 3–4', true),
    renderThematicSpreadPage(kt5Lessons[4], kt5Lessons[5], 4, 8, 'SECTION A LONDON & WWII RETRIEVAL • Enquiries 5 & 6 (Royals, Spin & Section A Sources)', 'London and the Second World War, 1939–45 • Enquiries 5–6', true),
  ].join('\n');

  const mb1 = renderLondonMarkingBankPage('Part 1 — Target London, Raids & Blitz Shelters (Enquiries 1–3)', kt5Lessons.slice(0, 3), 5, false);
  const mb2 = renderLondonMarkingBankPage('Part 2 — Everyday Survival, Royals, Propaganda & Sources (Enquiries 4–6)', kt5Lessons.slice(3, 6), 6, true);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>London and the Second World War, 1939–45 — Master Knowledge Retrieval Companion (8 Pages)</title>
  <style>
    ${buildSharedCss('#1d4ed8', '#1e3a8a')}
    .ln-ledger-table { width: 100%; border-collapse: collapse; font-size: 8.1pt; flex: 1; }
    .ln-ledger-table th { background: #1e3a8a; color: #ffffff; padding: 4.5px 6px; font-size: 7.2pt; text-transform: uppercase; border: 1px solid #1e3a8a; }
    .ln-ledger-table td { border: 1px solid #94a3b8; padding: 5px 7px; vertical-align: middle; color: #0f172a; line-height: 1.22; }
    .ln-ledger-table tbody tr:nth-child(even) { background: #f8fafc; }

    /* Dual-column Question Spreads */
    .th-two-col-body { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; flex: 1; min-height: 0; margin-bottom: 3px; }
    .enq-col-card { border: 1.2px solid #94a3b8; border-top: 3px solid #1e3a8a; border-radius: 4px; padding: 5px 7px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; min-height: 0; }
    .enq-col-hdr { display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 1.2px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 3px; flex-shrink: 0; }
    .enq-code-row { display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px; }
    .enq-kt-pill { background: #1e3a8a; color: #ffffff; font-size: 6.2pt; font-weight: 800; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; }
    .enq-score-pill { font-size: 6.6pt; font-weight: 800; color: #0f172a; background: #f1f5f9; border: 1px solid #94a3b8; padding: 0.5px 5px; border-radius: 2px; }
    .enq-col-title { font-size: 8.1pt; font-weight: 900; color: #000000; font-family: Georgia, serif; line-height: 1.13; }
    .enq-qr-box { width: 32px; height: 32px; flex-shrink: 0; }
    .enq-qs-stack { display: flex; flex-direction: column; justify-content: space-between; flex: 1; min-height: 0; gap: 2px; }
    .th-q-item { display: flex; flex-direction: column; }
    .th-q-stem { display: flex; align-items: baseline; gap: 3.5px; font-size: 7.5pt; font-weight: 700; color: #000000; line-height: 1.15; margin-bottom: 1px; }
    .th-q-num { font-weight: 900; color: #1e3a8a; min-width: 14px; }
    .th-q-txt { flex: 1; }
    .th-q-lines { display: flex; flex-direction: column; gap: 1.5px; padding-left: 14px; }
    .th-line { display: flex; align-items: flex-end; height: 14.5px; }
    .th-lbl { font-size: 6.1pt; font-weight: 800; color: #475569; text-transform: uppercase; width: 28px; flex-shrink: 0; }
    .th-rule { flex: 1; border-bottom: 1px solid #64748b; height: 100%; }

    /* Compact 3-Card Marking Bank Rows */
    .ln-ans-card { font-size: 5.85pt; line-height: 1.10; padding: 0.45px 0; }
    .ln-ans-card .mb-ans { font-size: 6.2pt; }
    .ln-ans-card .mb-exp { font-size: 5.75pt; }

    /* Reference Matrices on pp. 7-8 */
    .src-table { width: 100%; border-collapse: collapse; font-size: 7.5pt; }
    .src-table th { background: #0f172a; color: #ffffff; padding: 4.5px 6px; text-align: left; font-size: 7.0pt; text-transform: uppercase; border: 1px solid #0f172a; }
    .src-table td { border: 1px solid #94a3b8; padding: 4.5px 6px; vertical-align: top; line-height: 1.22; color: #0f172a; }
    .src-table tr:nth-child(even) td { background: #f8fafc; }
    .ref-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .ref-card { border: 1.2px solid #0f172a; border-top: 3px solid #1e3a8a; border-radius: 4px; padding: 6px 8px; background: #ffffff; font-size: 7.45pt; line-height: 1.24; }
    .ref-card h3 { margin: 0 0 4px 0; font-size: 8.4pt; color: #1e3a8a; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; }
  </style>
</head>
<body>
  <!-- PAGE 1: COVER -->
  <div class="a4-page page-container cover-page" id="page-1">
    <div>
      <div class="cover-top-banner" data-department-name="The History Department">
        <span><span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB</span>
        <span>PAPER 1 SECTION A (1HI0/12)</span>
      </div>
      <h1 class="cover-title">London and the Second World War, 1939–45</h1>
      <div class="cover-subtitle">Pearson Edexcel GCSE Paper 1 Historic Environment &bull; 8-Page Master Knowledge Retrieval Companion</div>

      <div class="cover-hero-row">
        <div class="cover-hero-frame">
          <img src="${coverImg}" class="cover-hero-img archival-image" alt="Ministry of Information photograph showing damaged London streets and Auxiliary Fire Service crews in September 1940">
          <div class="cover-hero-cap">Blitzed London street and Auxiliary Fire Service engine, Sept 1940 — IWM.</div>
        </div>
        <div class="cover-protocol-card">
          <div>
            <strong style="text-transform:uppercase; color:#1e3a8a; font-size:8.2pt;">Mastering Section A Historic Environment (16 Marks):</strong>
            <div style="margin-top:3px;"><strong>1. Dual-Line Substantive Precision:</strong> Retrieve exact East End locations (Surrey Commercial Docks, Stepney’s Tilbury Arches, South Hallsville School, Bethnal Green) and statistics (177,000 Tube sleepers, 173 killed in 1943, 30,000+ London Blitz deaths).</div>
            <div style="margin-top:2px;"><strong>2. Archival Source Literacy:</strong> Use Page 8’s Local vs National Primary Archive Directory so every Q2(a) utility judgement and Q2(b) follow-up names authentic contemporary records.</div>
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
        <span>Section A Formative Retrieval Ledger (6 Enquiries &bull; 60 Questions)</span>
        <span style="color:#334155;">Q1 (4m) + Q2a (8m) + Q2b (4m) = 16 Marks</span>
      </div>
      <table class="ln-ledger-table">
        <thead>
          <tr>
            <th>H.W. Date</th>
            <th>London &amp; WWII Historic Environment Enquiry</th>
            <th>Att 1</th>
            <th>Att 2</th>
            <th>Parent Sign</th>
            <th>Teacher</th>
          </tr>
        </thead>
        <tbody>${ledgerRows}</tbody>
      </table>
      <div style="border:1.2px solid #0f172a; background:#f8fafc; border-radius:4px; padding:6px 10px; font-size:7.8pt; line-height:1.26;">
        <strong style="color:#1e3a8a; text-transform:uppercase;">Examiner’s Golden Rule for Q2(b) Follow-Up (4 Marks):</strong>
        Never write <em>"search Google, Wikipedia, or a textbook"</em>! Always select a specific 1939–45 primary record from Page 8—such as <strong>Ministry of Home Security shelter logs (TNA HO 186)</strong>, <strong>Stepney ARP Council minutes (Tower Hamlets Archive)</strong>, <strong>Mass Observation Blitz diaries</strong>, <strong>MOI censorship D-Notices (TNA INF 1)</strong>, or <strong>Lord Horder’s 1940 shelter report (Cmd. 6234)</strong>.
      </div>
    </div>

    <div class="page-footer">
      <div>Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</div>
      <div>Page 1 of 8</div>
    </div>
  </div>

  ${spreadPages}
  ${mb1}
  ${mb2}

  <!-- PAGE 7: LONDON & WWII CHRONOLOGY & FACT MATRIX -->
  <div class="a4-page page-container" id="page-7">
    <div class="page-header">
      <div>
        <div class="spec-pill">HISTORIC ENVIRONMENT CORE FACTS &bull; KT 5.1</div>
        <h2 class="lesson-header-title">London &amp; WWII Chronology (1939–45), Weapons &amp; Shelters Matrix</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#1e3a8a; text-align:right;">Paper 1 Section A<br>Q1 Features &amp; Q2a Context</div>
    </div>

    <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0; gap:7px; margin-bottom:3px;">
      <div style="border:1.2px solid #0f172a; border-radius:4px; padding:6px 9px; background:#f8fafc; font-size:7.4pt; line-height:1.22;">
        <div style="font-weight:900; color:#1e3a8a; text-transform:uppercase; margin-bottom:3px;">Key Chronological Anchors (1939–1945)</div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
          <div>
            <strong>Sept 1939:</strong> Operation Pied Piper evacuates ~600,000 London children &amp; mothers; Anderson shelters distributed.<br>
            <strong>Sept 1940 (7 Sept):</strong> "Black Saturday" launches 57 consecutive Blitz nights targeting Surrey Docks &amp; East End.<br>
            <strong>10 Sept 1940:</strong> South Hallsville School bombing traps 600+ bombed-out West Ham civilians; casualties censored.<br>
            <strong>Sept 1940:</strong> East Enders buy 1½d Tube tickets, forcing Whitehall to open 79 deep stations + Stepney’s "Mickey’s shelter".
          </div>
          <div>
            <strong>Nov 1940:</strong> Lord Horder’s medical committee mandates tiered Tube bunks, nursing posts, and clean chemical toilets.<br>
            <strong>1941 (May):</strong> Bombs smash Westminster Hall &amp; House of Commons; MPs stay in London; Churchill uses Cabinet War Rooms.<br>
            <strong>3 March 1943:</strong> Bethnal Green Tube stair crush kills 173 civilians during Z-battery rocket alarm (strictly censored).<br>
            <strong>June 1944–Mar 1945:</strong> ~2,400 pilotless V1 "Doodlebugs" and silent supersonic V2 rockets strike London (168 killed at Deptford Woolworths).
          </div>
        </div>
      </div>

      <div class="ref-grid-2">
        <div class="ref-card">
          <h3>Why London Was Hitler’s Prime Target</h3>
          <strong>Seat of Government:</strong> Whitehall ministries, Parliament, Buckingham Palace, and Admiralty nerve centres.<br>
          <strong>Port &amp; Industry:</strong> Port of London handled over 40% of UK imports alongside Bermondsey/West Ham gasworks &amp; armaments.<br>
          <strong>Navigation &amp; Access:</strong> Occupied French airfields lay barely 30 mins away; silver Thames bends guided Luftwaffe bombers right into docks.
        </div>
        <div class="ref-card">
          <h3>German Bombs &amp; Civil Defence Measures</h3>
          <strong>High Explosives &amp; Landmines:</strong> Blasted masonry and shattered utilities.<br>
          <strong>1kg Magnesium Incendiaries:</strong> Dropped in thousands to ignite warehouse fires; AFS crews &amp; fire-watchers fought blazes nonstop.<br>
          <strong>V1 (1944) &amp; V2 Rockets (Sept 1944):</strong> Pulse-jet flying bombs vs 3,500 mph silent stratospheric rockets.<br>
          <strong>Preparations:</strong> Anderson garden shelters (flooded on East End clay), Morrison indoor tables, blackout curtains, and civilian gas masks.
        </div>
      </div>

      <div class="ref-grid-2">
        <div class="ref-card">
          <h3>Shelters, Disasters &amp; Grassroots Resistance</h3>
          <strong>Deep Tubes &amp; "Mickey’s Shelter":</strong> Tenant marshal "Mickey" Davis organised Fruit &amp; Wool Exchange arches (~5,000+ sleepers) while Tube platforms sheltered ~177,000 at peak.<br>
          <strong>Class Anger &amp; Tragedy:</strong> Stepney protesters marched into the Ritz/Savoy to expose luxury hotel shelters; South Hallsville &amp; Bethnal Green revealed evacuation and bottleneck failures.
        </div>
        <div class="ref-card">
          <h3>Royal Solidarity, Morale &amp; ‘Dig for Victory’</h3>
          <strong>Staying in London:</strong> King George VI &amp; Queen Elizabeth visited East End bomb ruins after Sept 1940 Palace strike; Churchill worked underground in Whitehall’s concrete-slabbed Cabinet War Rooms.<br>
          <strong>Public Spaces &amp; Culture:</strong> Victoria Park, Hyde Park, Kensington Gardens &amp; Tower of London moat grew vegetables; Myra Hess recitals &amp; Windmill revues sustained normality despite Café de Paris blast (1941).
        </div>
      </div>
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; London &amp; WWII Chronology &amp; Substantive Matrix</div>
      <div>Page 7 of 8</div>
    </div>
  </div>

  <!-- PAGE 8: SPECIFICATION SECTION 2 ARCHIVE & SOURCE ENQUIRY DIRECTORY -->
  <div class="a4-page page-container" id="page-8">
    <div class="page-header">
      <div>
        <div class="spec-pill">SPECIFICATION SECTION 2 &bull; Q2(a) UTILITY &amp; Q2(b) FOLLOW-UP</div>
        <h2 class="lesson-header-title">Local &amp; National Primary Archive Matrix (London, 1939–45)</h2>
      </div>
      <div style="font-size:7.4pt; font-weight:800; color:#1e3a8a; text-align:right;">Paper 1 Section A<br>12 Marks of AO3</div>
    </div>

    <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0; gap:6px; margin-bottom:3px;">
      <table class="src-table">
        <thead>
          <tr>
            <th style="width:24%;">Specification Source Type</th>
            <th style="width:12%;">Scale</th>
            <th style="width:34%;">Strengths for Historical Enquiries (Q2a &amp; Q2b)</th>
            <th style="width:30%;">Typical Limitations to Evaluate</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Personal Accounts &amp; Private Diaries</strong><br>(e.g. Peggy Terry, Wapping families)</td>
            <td>Local</td>
            <td>Reveal unfiltered human emotion, evacuation shock, family survival routines, and distrust of official headlines.</td>
            <td>Reflect one person’s narrow street; decades-later memoirs risk hindsight memory drift.</td>
          </tr>
          <tr>
            <td><strong>Local &amp; Official Photographs</strong><br>(IWM Blitz Street &amp; Shelter Collections)</td>
            <td>Local / National</td>
            <td>Capture authentic rubble scale, shelter bunks, and fire damage visibly across named streets or stations.</td>
            <td>Staged MOI shots (e.g. Fred Morley’s 1940 milkman photo) cropped chaos to project calm uplift.</td>
          </tr>
          <tr>
            <td><strong>Local Newspapers</strong><br>(e.g. <em>East London Advertiser</em>)</td>
            <td>Local</td>
            <td>Record community shelter campaigns, local ARP appeals, cinema openings, and borough air-raid notices.</td>
            <td>Bound by government D-Notices suppressing real local death figures at South Hallsville &amp; Bethnal Green.</td>
          </tr>
          <tr>
            <td><strong>Local Council &amp; ARP Records</strong><br>(Tower Hamlets Archive / Stepney Minutes)</td>
            <td>Local</td>
            <td>Exact statistics on flooded East End Anderson shelters, cracked surface mortar, fire-watching rotas &amp; bunk spending.</td>
            <td>Administrative reports written for councillors may defend borough officials against public criticism.</td>
          </tr>
          <tr>
            <td><strong>Government Records</strong><br>(TNA HO 186, MH 76, INF 1, Horder Report)</td>
            <td>National</td>
            <td>Authoritative figures across all 79 Tube shelters, diphtheria risks, Cabinet War Room policy, and D-Notice orders.</td>
            <td>Top-down Whitehall perspective focused on productivity and panic control rather than daily feeling.</td>
          </tr>
          <tr>
            <td><strong>National Press &amp; British Pathé Newsreels</strong></td>
            <td>National</td>
            <td>Reveal what propaganda messages and upbeat Blitz narratives reached millions in cinemas and national dailies.</td>
            <td>Deliberately censored defeats and shock deaths to protect civilian and US international morale.</td>
          </tr>
          <tr>
            <td><strong>Mass Observation Reports &amp; Memoirs</strong><br>(Sussex Archive Field Notes)</td>
            <td>National (Secret)</td>
            <td>Confidential eavesdropped street queues expose real anger over hotel shelters vs queues and disbelief in wireless spin.</td>
            <td>Observer impressions varied by district and class background of the note-taker.</td>
          </tr>
        </tbody>
      </table>

      <div style="border:1.3px solid #0f172a; border-left:4px solid #1e3a8a; background:#f8fafc; border-radius:4px; padding:7px 10px; font-size:7.6pt; line-height:1.28;">
        <div style="font-weight:900; color:#1e3a8a; text-transform:uppercase; margin-bottom:3px;">16/16 Section A Master Formula (25 Minutes Total)</div>
        <div><strong>1. Q1 Describe Two Features [4m &bull; 5 mins]:</strong> Answer (a) and (b) separately. State 1 valid feature + 1 crisp London fact (e.g. 79 stations sheltering 177,000 sleepers, or V2 silent 3,500 mph impact at Deptford).</div>
        <div><strong>2. Q2(a) Evaluate Source Utility [8m &bull; 12 mins]:</strong> One dense paragraph on Source A + one on Source B. Evaluate <em>Content</em> (what it tells us) + <em>Contextual Knowledge</em> (check accuracy) + <em>Provenance/NOP</em> (why it was created &amp; what it leaves out).</div>
        <div><strong>3. Q2(b) Follow-Up Source [4m &bull; 8 mins]:</strong> Complete all 4 boxes cohesively: exact Source quote &rarr; targeted question &rarr; named contemporary archive above &rarr; exact reason why that record settles your question.</div>
      </div>
    </div>

    <div class="page-footer">
      <div>The History Revision Hub &bull; London &amp; WWII Archive Typology &amp; Exam Formula</div>
      <div>Page 8 of 8</div>
    </div>
  </div>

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
        while (el.scrollHeight > el.clientHeight + 1 && step < 16) {
          step++;
          const ratio = Math.max(0.84, (el.clientHeight - 4) / el.scrollHeight);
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
  if (allLessons.length !== 22) {
    throw new Error(`Expected 22 lessons in data/warfare_british_society.json, found ${allLessons.length}`);
  }
  const thematicLessons = allLessons.slice(0, 16); // 160 Qs
  const kt5Lessons = allLessons.slice(16, 22); // 60 Qs

  const thematicHtml = buildThematicCompanionHtml(thematicLessons);
  const londonHtml = buildLondonCompanionHtml(kt5Lessons);

  fs.writeFileSync(THEMATIC_HTML, thematicHtml, 'utf8');
  fs.writeFileSync(THEMATIC_ALT_HTML, thematicHtml, 'utf8');
  fs.writeFileSync(THEMATIC_MIRROR_HTML, thematicHtml, 'utf8');
  fs.writeFileSync(THEMATIC_MIRROR_ALT_HTML, thematicHtml, 'utf8');

  fs.writeFileSync(LONDON_HTML, londonHtml, 'utf8');
  fs.writeFileSync(LONDON_MIRROR_HTML, londonHtml, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    await renderHtmlToVerifiedPdf(browser, THEMATIC_HTML, THEMATIC_PDF, 16);
    await renderHtmlToVerifiedPdf(browser, LONDON_HTML, LONDON_PDF, 8);
  } finally {
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 2500))]);
    try {
      browser.process()?.kill('SIGKILL');
    } catch (_) {}
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Retrieval Companion compilation failed:', err);
  process.exit(1);
});
