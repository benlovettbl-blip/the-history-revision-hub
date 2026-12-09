// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_migrants_britain_retrieval_companions.cjs
 *
 * Compiles the TWO Master Knowledge Retrieval Companions ("Quiz Packs") for
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 13 (1HI0/13):
 * Migrants in Britain, c800–present and Notting Hill, c1948–c1970:
 *
 *  1. `public/pdfs/migrants_britain_retrieval_companion.pdf` (Exact 24 Pages via pdf-parse, 0 spillover)
 *     - p. 1: Cover + 16-Enquiry Formative Tracking Ledger (Lessons 1–16 • 160 Qs)
 *     - p. 2: Thematic Era & 5-Factor Spaced-Retrieval Guide (c800–present)
 *     - pp. 3–18: 16 Lesson Question Pages (L1–L16 × 10 Qs = 160 Qs with ▸ / ▸▸ / ▸▸▸ pips)
 *     - pp. 19–22: 4 Era Self-Marking Answer Banks (KT1–KT4)
 *     - p. 23: Cross-Period 5-Factor Change & Continuity Matrix (c800–present)
 *     - p. 24: Paper 1 Section B Exam Strategy Back Cover (Q3 4m, Q4 12m, Q5/Q6 16m + 4 SPaG)
 *
 *  2. `public/pdfs/migrants_britain_notting_hill_retrieval_companion.pdf` (Exact 8 Pages via pdf-parse, 0 spillover)
 *     - p. 1: Cover + 4-Enquiry Historic Environment Tracking Ledger (Lessons 17–20 • 40 Qs)
 *     - pp. 2–5: 4 Lesson Question Pages (L17–L20 × 10 Qs = 40 Qs with ▸ / ▸▸ / ▸▸▸ pips)
 *     - pp. 6–7: 2 Self-Marking Answer Bank Pages (L17–L18 & L19–L20)
 *     - p. 8: Paper 1 Section A Source Utility & Follow-Up Archive Directory (KT5.1 & KT5.2)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

const ROOT = path.resolve(__dirname, '..');
const UNIT_JSON = path.join(ROOT, 'data', 'migrants_britain.json');

const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'migrants_britain');
const MIRROR_UNIT_DIR = path.join(ROOT, 'units', 'migrants_britain');
const PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) return '';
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

function truncateClean(str, maxChars) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  const cut = s.slice(0, maxChars - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > 40 ? cut.slice(0, sp) : cut) + '…';
}

function buildAllLessonsQuizData() {
  const unit = JSON.parse(fs.readFileSync(UNIT_JSON, 'utf8'));
  return unit.lessons.map((lesson, idx) => {
    const lessonNum = idx + 1;
    const ktNum = Math.floor(idx / 4) + 1;
    const subNum = (idx % 4) + 1;
    const ktLabel = ktNum === 5 ? `HISTORIC ENVIRONMENT ${ktNum}.${subNum}` : `KEY TOPIC ${ktNum}.${subNum}`;
    const shortKt = `KT ${ktNum}.${subNum}`;
    const cleanTitle = lesson.title
      .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?\s*:?\s*/i, '')
      .trim();

    const picked = [];
    for (let st = 1; st <= 5; st++) {
      const stageQs = (lesson.quiz || []).filter((q) => Number(q.stage) === st);
      picked.push(...stageQs.slice(0, 2));
    }
    while (picked.length < 10 && picked.length < (lesson.quiz || []).length) {
      const next = lesson.quiz.find((q) => !picked.includes(q));
      if (!next) break;
      picked.push(next);
    }

    return {
      lessonId: lesson.id,
      ktNum,
      kt: ktLabel,
      shortKt,
      lessonNum,
      title: cleanTitle,
      enquiry: lesson.enquiry || lesson.enquiry_question || '',
      questions: picked.slice(0, 10).map((q) => ({
        q: q.question || q.q,
        a: q.answer || q.a,
        exp: truncateClean(q.explanation || '', 118),
      })),
    };
  });
}

const SHARED_CSS = `
  @page { size: A4 portrait; margin: 0; }
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #0f172a; background: #f1f5f9;
    -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
  }
  .a4-page {
    width: 210mm; height: 296.4mm; max-height: 296.4mm;
    margin: 0 auto 16px auto; background: #ffffff;
    padding: 11mm 13.5mm 9.5mm 13.5mm;
    position: relative; display: flex; flex-direction: column; justify-content: space-between;
    overflow: hidden; page-break-after: always; break-after: page;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }
  .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  .q-block, .ans-card, .mb-lesson-card { page-break-inside: avoid; break-inside: avoid; }
  @media print {
    html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
    .a4-page { box-shadow: none !important; margin: 0 !important; }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
  }

  .cover-page { padding: 10mm 14mm 8.5mm 14mm; text-align: center; }
  .cover-top-banner {
    background: #0f172a; color: #ffffff; padding: 4.5px 12px; font-size: 7.8pt; font-weight: 800;
    letter-spacing: 1.3px; text-transform: uppercase; border-radius: 4px; margin-bottom: 5px;
  }
  .school-brand-target { color: #f8fafc; }
  .cover-title {
    font-size: 18.2pt; font-weight: 900; color: #0f766e; margin: 2px 0 2px 0;
    line-height: 1.14; font-family: "Georgia", serif;
  }
  .cover-subtitle {
    font-size: 9.0pt; font-weight: 700; color: #475569; text-transform: uppercase;
    letter-spacing: 0.6px; margin-bottom: 5px;
  }
  .cover-hero-container { margin: 2px auto 5px auto; max-height: 40mm; display: flex; justify-content: center; align-items: center; }
  .cover-hero-img { max-height: 40mm; max-width: 92%; object-fit: contain; border-radius: 4px; border: 1.5px solid #cbd5e1; }
  .student-id-grid {
    display: grid; grid-template-columns: 2fr 1.4fr 1.1fr; gap: 10px; background: #f8fafc;
    border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 6px 12px; margin: 3px 0 6px 0;
    font-size: 8.6pt; text-align: left;
  }
  .id-field { display: flex; align-items: center; gap: 6px; font-weight: 700; color: #334155; }
  .id-field span.line { flex: 1; border-bottom: 1.5px solid #0f172a; min-height: 12px; }
  .tracking-table-container { flex: 1; display: flex; flex-direction: column; margin-bottom: 3px; min-height: 0; }
  .cover-table-title {
    font-size: 7.4pt; font-weight: 800; color: #0f766e; text-transform: uppercase;
    letter-spacing: 0.5px; margin-bottom: 2.5px; text-align: left; display: flex; justify-content: space-between; align-items: center;
  }
  .cover-tier-badge { font-size: 6.4pt; font-weight: 700; color: #475569; text-transform: none; }
  .tracking-table { width: 100%; height: 100%; flex: 1; border-collapse: collapse; font-size: 6.9pt; }
  .tracking-table thead tr { height: 21px; }
  .tracking-table th {
    background: #0f766e; color: #ffffff; padding: 2px 4px; font-weight: 800;
    text-transform: uppercase; font-size: 6.5pt; border: 1px solid #0f766e; text-align: center;
  }
  .tracking-table tbody tr:nth-child(even) { background: #f8fafc; }
  .tracking-table td { border: 1px solid #cbd5e1; padding: 1.8px 4.5px; vertical-align: middle; color: #1e293b; line-height: 1.12; }
  .tb-hw { text-align: center; width: 48px; }
  .tb-title { text-align: left; }
  .tb-box { text-align: center; width: 40px; font-weight: 700; }
  .tb-parent { width: 64px; }
  .tb-teacher { width: 48px; }

  .page-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f766e; padding-bottom: 4.5px; margin-bottom: 5px; }
  .spec-pill { display: inline-block; background: #0f766e; color: #ffffff; font-size: 6.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; padding: 1.5px 6.5px; border-radius: 3px; margin-bottom: 2px; }
  .lesson-header-title { font-size: 11.4pt; font-weight: 900; color: #0f172a; margin: 1px 0; font-family: "Georgia", serif; line-height: 1.14; }
  .lesson-enquiry-subtitle { font-size: 7.8pt; font-style: italic; color: #475569; line-height: 1.18; }
  .header-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .qr-container { width: 40px; height: 40px; display: flex; flex-direction: column; align-items: center; }
  .qr-caption { font-size: 4.8pt; font-weight: 700; color: #475569; text-transform: uppercase; margin-top: 1px; white-space: nowrap; }
  .score-badge { background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 4px; padding: 2.5px 7px; text-align: center; min-width: 46px; }
  .score-label { display: block; font-size: 5.8pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
  .score-val { font-size: 10.5pt; font-weight: 900; color: #0f766e; }
  .tier-legend-strip { display: flex; align-items: center; gap: 6px; margin-top: 2px; font-size: 6.3pt; color: #334155; }
  .tier-legend-item { display: inline-flex; align-items: center; gap: 3px; }
  .tier-sep { color: #94a3b8; font-size: 6pt; }
  .questions-body { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin: 2px 0 3px 0; min-height: 0; }
  .q-block { display: flex; flex-direction: column; margin-bottom: 1px; }
  .q-stem { display: flex; align-items: baseline; gap: 5px; font-size: 8.9pt; font-weight: 700; color: #0f172a; line-height: 1.18; margin-bottom: 1px; }
  .q-num-box { display: inline-flex; align-items: center; gap: 3px; min-width: 35px; flex-shrink: 0; }
  .q-num { color: #0f766e; font-weight: 900; font-size: 9.0pt; }
  .q-pips { display: inline-flex; align-items: center; line-height: 1; }
  .pip-badge { font-size: 6.0pt; line-height: 1; letter-spacing: -0.5px; font-weight: 900; }
  .pip-t1 { color: #047857; }
  .pip-t2 { color: #b45309; }
  .pip-t3 { color: #b91c1c; }
  .q-text { flex: 1; }
  .q-lines { display: flex; flex-direction: column; gap: 3.5px; padding-left: 35px; }
  .write-line { display: flex; align-items: flex-end; height: 18px; }
  .line-label { font-size: 7.2pt; font-weight: 700; color: #64748b; text-transform: uppercase; margin-right: 6px; white-space: nowrap; padding-bottom: 1px; }
  .rule-line { flex: 1; border-bottom: 1.1px solid #94a3b8; height: 100%; }
  .full-rule { width: 100%; }

  .marking-bank-page { padding: 9.5mm 11.5mm 8mm 11.5mm; }
  .mb-header { border-bottom: 2px solid #047857; margin-bottom: 5px; }
  .mb-pill { background: #047857; }
  .mb-title { font-size: 11.6pt; color: #065f46; }
  .mb-sub { color: #047857; }
  .marking-badge { display: flex; align-items: center; gap: 5px; background: #ecfdf5; border: 1.5px solid #10b981; padding: 3.5px 7px; border-radius: 4px; }
  .mb-icon { color: #047857; font-weight: 900; font-size: 10.5pt; }
  .mb-badge-text { font-size: 6.8pt; font-weight: 800; color: #065f46; text-transform: uppercase; }
  .marking-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 7px; margin-bottom: 4px; min-height: 0; }
  .marking-body-two { flex: 1; display: grid; grid-template-columns: 1fr; grid-template-rows: 1fr 1fr; gap: 8px; margin-bottom: 4px; min-height: 0; }
  .mb-lesson-card { background: #f8fafc; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #047857; border-radius: 4px; padding: 4.5px 6.5px; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
  .mb-lesson-header { display: flex; align-items: center; gap: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 2.5px; flex-shrink: 0; }
  .mb-kt-badge { background: #065f46; color: #ffffff; font-size: 5.7pt; font-weight: 800; padding: 1px 4.5px; border-radius: 2px; text-transform: uppercase; flex-shrink: 0; }
  .mb-lesson-title { font-size: 6.2pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mb-items-grid { display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 0.8px; min-height: 0; }
  .mb-item { font-size: 6.1pt; line-height: 1.13; color: #334155; padding: 0.4px 0; }
  .mb-qnum { font-weight: 800; color: #047857; margin-right: 2px; }
  .mb-pip { margin-right: 2px; display: inline-flex; align-items: center; vertical-align: middle; }
  .mb-pip .pip-badge { font-size: 5.0pt; }
  .mb-ans { color: #0f172a; font-weight: 800; font-size: 6.3pt; }
  .mb-exp { color: #64748b; margin-left: 2px; font-size: 5.8pt; }

  .ref-table { width: 100%; border-collapse: collapse; font-size: 7.1pt; line-height: 1.22; }
  .ref-table th { background: #0f172a; color: #ffffff; padding: 4px 6px; text-align: left; font-size: 6.7pt; text-transform: uppercase; border: 1px solid #0f172a; }
  .ref-table td { border: 1px solid #cbd5e1; padding: 4.5px 6px; vertical-align: top; color: #1e293b; }
  .ref-table tr:nth-child(even) td { background: #f8fafc; }

  .strategy-card { border: 1.3px solid #cbd5e1; border-left: 4px solid #0f766e; border-radius: 5px; padding: 7px 10px; background: #f8fafc; margin-bottom: 6px; }
  .strategy-card h3 { margin: 0 0 3px 0; font-size: 8.8pt; color: #0f172a; text-transform: uppercase; letter-spacing: 0.3px; }
  .strategy-card p { margin: 0; font-size: 7.5pt; line-height: 1.3; color: #334155; }

  .page-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 6.7pt; color: #64748b; font-weight: 600; flex-shrink: 0; }
`;

function renderLessonQuestionPage(lesson, pageNum, totalPages, footerLabel) {
  const qrUrl = `https://historyrevisionhub.co.uk/?view=lessons&unit=migrants_britain&lesson=${encodeURIComponent(lesson.lessonId)}`;
  const qrSvg = generateQrSvg(qrUrl);

  const questionsHtml = lesson.questions
    .map(
      (item, idx) => `
      <div class="q-block">
        <div class="q-stem">
          <div class="q-num-box">
            <span class="q-num">${idx + 1}.</span>
            <span class="q-pips">${getPipBadge(idx)}</span>
          </div>
          <span class="q-text">${esc(item.q)}</span>
        </div>
        <div class="q-lines">
          <div class="write-line"><span class="line-label">Answer / Detail:</span><span class="rule-line"></span></div>
          <div class="write-line"><span class="rule-line full-rule"></span></div>
        </div>
      </div>`,
    )
    .join('');

  return `
    <div class="a4-page page-container" id="page-${pageNum}">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">${esc(lesson.kt)} &bull; EDEXCEL GCSE PAPER 1 (OPTION 13 / 1HI0/13)</div>
          <h2 class="lesson-header-title">${lesson.lessonNum}. ${esc(lesson.title)}</h2>
          <div class="lesson-enquiry-subtitle">${esc(lesson.enquiry)}</div>
          <div class="tier-legend-strip">
            <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Tier 1 (Q1–4):</strong> Core Recall</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Tier 2 (Q5–7):</strong> Causal Mechanism</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Tier 3 (Q8–10):</strong> Synoptic Comparison (Grade 8–9)</span>
          </div>
        </div>
        <div class="header-right">
          <div class="qr-container">
            ${qrSvg}
            <span class="qr-caption">Scan for Quiz</span>
          </div>
          <div class="score-badge">
            <span class="score-label">Score</span>
            <span class="score-val">/ 10</span>
          </div>
        </div>
      </div>

      <div class="questions-body">
        ${questionsHtml}
      </div>

      <div class="page-footer">
        <div class="footer-left">${footerLabel}</div>
        <div class="footer-right">Page ${pageNum} of ${totalPages}</div>
      </div>
    </div>`;
}

function renderMarkingBankPage(ktTitle, lessons, pageNum, totalPages, twoCardMode = false) {
  const lessonsHtml = lessons
    .map((lesson) => {
      const itemsHtml = lesson.questions
        .map(
          (item, idx) => `
      <div class="mb-item ans-card" style="${twoCardMode ? 'font-size: 7.1pt; line-height: 1.24; padding: 1.5px 0;' : ''}">
        <span class="mb-qnum">Q${idx + 1}.</span>
        <span class="mb-pip">${getPipBadge(idx)}</span>
        <strong class="mb-ans" style="${twoCardMode ? 'font-size: 7.3pt;' : ''}">${esc(item.a)}</strong>
        <span class="mb-exp" style="${twoCardMode ? 'font-size: 6.7pt;' : ''}">${esc(item.exp)}</span>
      </div>`,
        )
        .join('');

      return `
      <div class="mb-lesson-card" style="${twoCardMode ? 'padding: 7px 10px;' : ''}">
        <div class="mb-lesson-header">
          <span class="mb-kt-badge">${esc(lesson.shortKt)}</span>
          <span class="mb-lesson-title" style="${twoCardMode ? 'font-size: 7.6pt;' : ''}">${esc(lesson.title)}</span>
        </div>
        <div class="mb-items-grid">
          ${itemsHtml}
        </div>
      </div>`;
    })
    .join('');

  return `
    <div class="a4-page page-container marking-bank-page" id="page-${pageNum}">
      <div class="page-header mb-header">
        <div class="header-left">
          <div class="spec-pill mb-pill">DEPARTMENT MARKING SCHEME &bull; AO1 &amp; AO2 RETRIEVAL KEY</div>
          <h2 class="lesson-header-title mb-title">Marking Bank: ${esc(ktTitle)}</h2>
          <div class="lesson-enquiry-subtitle mb-sub">Pearson Edexcel GCSE (9–1) Paper 1 Option 13 (1HI0/13) Model Answers</div>
        </div>
        <div class="header-right">
          <div class="marking-badge">
            <span class="mb-icon">&#10003;</span>
            <span class="mb-badge-text">Grade 9 Master Key</span>
          </div>
        </div>
      </div>

      <div class="${twoCardMode ? 'marking-body-two' : 'marking-body'}">
        ${lessonsHtml}
      </div>

      <div class="page-footer">
        <div class="footer-left">Migrants in Britain, c800–present &amp; Notting Hill (1HI0/13) &bull; Self-Marking Key</div>
        <div class="footer-right">Page ${pageNum} of ${totalPages}</div>
      </div>
    </div>`;
}

function buildThematic24PageHtml(thematicLessons) {
  const coverImageBase64 = getBase64Image('/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg');
  const hubQrSvg = generateQrSvg('https://historyrevisionhub.co.uk/?unit=migrants_britain&view=lessons');

  const trackingRows = thematicLessons
    .map(
      (l) => `
    <tr>
      <td class="tb-hw"></td>
      <td class="tb-title"><strong>${esc(l.shortKt)}:</strong> ${esc(l.title)}</td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box tb-parent"></td>
      <td class="tb-box tb-teacher"></td>
    </tr>`,
    )
    .join('');

  const page2Html = `
    <div class="a4-page page-container" id="page-2">
      <div>
        <div class="page-header">
          <div class="header-left">
            <div class="spec-pill">THEMATIC STUDY ARCHITECTURE &bull; SECTION B (c800–PRESENT)</div>
            <h2 class="lesson-header-title">Four Historical Eras &amp; Five Factors Driving Migration</h2>
            <div class="lesson-enquiry-subtitle">How to use this 160-question Retrieval Companion to master cross-period Section B comparisons</div>
          </div>
          <div class="header-right">
            <div class="qr-container">${hubQrSvg}<span class="qr-caption">Course Hub</span></div>
          </div>
        </div>

        <div class="strategy-card" style="margin-bottom: 8px;">
          <h3>Three-Step Spaced Retrieval Routine (Homework &amp; Revision)</h3>
          <p><strong>1. Closed-Book Attempt (Black Pen):</strong> Answer all 10 questions on the set enquiry page without looking at your textbook or notes. &nbsp;&bull;&nbsp; <strong>2. Green-Pen Self-Mark:</strong> Turn to Pages 19–22 and tick/correct every answer precisely, adding missing dates and named laws. &nbsp;&bull;&nbsp; <strong>3. Cross-Era Link:</strong> Use Tier 3 questions (&#9658;&#9658;&#9658; Q8–Q10) and Page 23 to rehearse Q3 (4-mark) comparisons across eras.</p>
        </div>

        <table class="ref-table" style="margin-bottom: 8px;">
          <thead>
            <tr>
              <th style="width: 24%;">Specification Era</th>
              <th style="width: 38%;">Core Groups &amp; Context</th>
              <th style="width: 38%;">Prescribed Case Study / Studies</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Era 1: Medieval England</strong><br>c800–c1500 (Pages 3–6)</td>
              <td>Vikings &amp; Danelaw; Normans (1066); Jewish financiers &amp; 1290 Expulsion; Flemish weavers, Lombards &amp; Hanseatic League.</td>
              <td><strong>Viking York (Jorvik):</strong> Coppergate craft workshops, amber/silver trade, parish churches &amp; Anglo-Scandinavian governance.</td>
            </tr>
            <tr>
              <td><strong>Era 2: Early Modern England</strong><br>c1500–c1700 (Pages 7–10)</td>
              <td>Reformation Protestant refugees; free Black Tudors (Blanke, Francis); Gypsies; 1656 Jewish readmission; East India &amp; Royal African Companies.</td>
              <td><strong>1. Sandwich &amp; Canterbury</strong> (16thC Flemish/Walloon weavers)<br><strong>2. Huguenots in 17thC England</strong> (Spitalfields silk, paper &amp; finance).</td>
            </tr>
            <tr>
              <td><strong>Era 3: 18th &amp; 19thC Britain</strong><br>c1700–c1900 (Pages 11–14)</td>
              <td>Industrialisation &amp; Irish famine migration; abolitionists (Equiano, Sancho); lascar sailors &amp; ayahs; German/Italian scholars &amp; street musicians.</td>
              <td><strong>1. Victorian Liverpool</strong> (Irish famine docks, sectarianism &amp; Black/Chinese sailors)<br><strong>2. Late-19thC Jewish East End</strong> (Russian pogroms, tailoring &amp; Rothschild Buildings).</td>
            </tr>
            <tr>
              <td><strong>Era 4: Modern Britain</strong><br>c1900–present (Pages 15–18)</td>
              <td>1905 Aliens Act; WWI/WWII refugees (Kindertransport, Poles); 1948 BNA &amp; Windrush; NHS; 1962–81 Acts; Race Relations Acts; EU free movement.</td>
              <td><strong>1. Mid-20thC Bristol</strong> (St Pauls &amp; 1963 Bristol Bus Boycott)<br><strong>2. Asian Migrants in Leicester from 1945</strong> (1972 Ugandan Asian arrival &amp; Belgrave Road).</td>
            </tr>
          </tbody>
        </table>

        <table class="ref-table">
          <thead>
            <tr>
              <th style="width: 26%;">Specification Factor</th>
              <th>What Examiners Expect You to Track Across c800–present</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>1. Trade, Industry &amp; Economy</strong></td><td>Arable land (Vikings), royal credit (medieval Jews, Lombards), cloth/silk skills (Flemish, Huguenots), industrial docks/railways (Irish), post-1945 NHS/transport labour shortages, and EU single-market work.</td></tr>
            <tr><td><strong>2. Religion &amp; Persecution</strong></td><td>1290 Expulsion vs 1656 readmission; St Bartholomew’s Day Massacre &amp; 1685 Edict of Fontainebleau (Huguenots); 1881 Tsarist pogroms; 1938 Kindertransport; 1972 Ugandan Asian expulsion.</td></tr>
            <tr><td><strong>3. Government &amp; Border Laws</strong></td><td>Royal invitations &amp; Letters Patent (Edward III, Elizabeth I, Charles II) vs open Victorian borders vs 20th-century statutory controls (1905 Aliens Act, 1948 BNA, 1962/1968/1971 Commonwealth Acts, 1965–76 Race Relations Acts).</td></tr>
            <tr><td><strong>4. Conquest, Slavery &amp; Empire</strong></td><td>865 Viking Great Army &amp; 1066 Norman Conquest; East India &amp; Royal African Companies; abolitionism; lascars &amp; ayahs; World War service; post-1947 decolonisation &amp; New Commonwealth migration.</td></tr>
            <tr><td><strong>5. Community &amp; Activism</strong></td><td>Stranger churches &amp; Jewish Boards of Guardians; Battle of Cable Street (1936); 1963 Bristol Bus Boycott; Southall &amp; Grunwick strikes; Leicester Belgrave Road regeneration.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="page-footer">
        <div class="footer-left">Migrants in Britain, c800–present (1HI0/13) &bull; Thematic Study Overview</div>
        <div class="footer-right">Page 2 of 24</div>
      </div>
    </div>`;

  const questionPages = thematicLessons
    .map((l, idx) =>
      renderLessonQuestionPage(
        l,
        idx + 3,
        24,
        `Migrants in Britain, c800–present &bull; Key Topic ${l.ktNum} Retrieval Companion`,
      ),
    )
    .join('\n');

  const mb1 = renderMarkingBankPage('Key Topic 1: Migration in Medieval England (c800–c1500)', thematicLessons.slice(0, 4), 19, 24);
  const mb2 = renderMarkingBankPage('Key Topic 2: Migration in Early Modern England (c1500–c1700)', thematicLessons.slice(4, 8), 20, 24);
  const mb3 = renderMarkingBankPage('Key Topic 3: Migration in 18th- & 19th-Century Britain (c1700–c1900)', thematicLessons.slice(8, 12), 21, 24);
  const mb4 = renderMarkingBankPage('Key Topic 4: Migration in Modern Britain (c1900–present)', thematicLessons.slice(12, 16), 22, 24);

  const page23Html = `
    <div class="a4-page page-container" id="page-23">
      <div>
        <div class="page-header">
          <div class="header-left">
            <div class="spec-pill">SYNOPTIC COMPARISON GRID &bull; Q3 (4m) &amp; Q5/Q6 (16m + 4 SPaG)</div>
            <h2 class="lesson-header-title">Cross-Period Change &amp; Continuity Matrix (c800–present)</h2>
            <div class="lesson-enquiry-subtitle">Use paired cells from TWO named eras to build instant full-mark Q3 Similarity/Difference answers</div>
          </div>
        </div>

        <table class="ref-table" style="font-size: 6.8pt; line-height: 1.24;">
          <thead>
            <tr>
              <th style="width: 16%;">Theme</th>
              <th style="width: 21%;">Medieval (c800–c1500)</th>
              <th style="width: 21%;">Early Modern (c1500–c1700)</th>
              <th style="width: 21%;">18th–19thC (c1700–c1900)</th>
              <th style="width: 21%;">Modern (c1900–present)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Reasons for Migration</strong></td>
              <td>Conquest &amp; farmland (Vikings, Normans); royal invitations for credit &amp; cloth weaving (Jews, Flemish, Lombards).</td>
              <td>Anti-Protestant wars/persecution (Alva, 1685 Fontainebleau); early global trade &amp; African royal/port workers.</td>
              <td>Irish Great Famine (1845–52); Tsarist pogroms (1881+); steamships, Empire shipping (lascars/ayahs) &amp; political exile.</td>
              <td>WWI/WWII refuge (Belgians, Kindertransport, Poles); post-1948 labour recruitment (Windrush, NHS); 1972 Uganda crisis; EU2004 work.</td>
            </tr>
            <tr>
              <td><strong>Role of Crown &amp; Government</strong></td>
              <td>Personal royal charters &amp; protection (Henry I, Edward III 1337) vs arbitrary tallages, 1275 Statute &amp; 1290 Expulsion.</td>
              <td>Letters Patent for Stranger churches (1550, Sandwich 1561); harsh Egyptians Acts vs 1656 informal Jewish readmission &amp; 1689 relief.</td>
              <td>1793–1826 Aliens Acts during French Wars, then 80 years of open Victorian borders (zero passports; 1833 Abolition; 1858 Jewish MPs).</td>
              <td>Modern border legislation: 1905 Aliens Act; 1948 BNA; restrictive 1962/1968/1971 Acts vs 1965/1968/1976 Race Relations Acts.</td>
            </tr>
            <tr>
              <td><strong>Hostility vs Welcome</strong></td>
              <td>Welcomed when skills boosted Crown taxes; scapegoated in 1190 York massacre, 1290 Expulsion, 1381 Flemish killings &amp; 1440 Alien Subsidies.</td>
              <td>Protestant solidarity &amp; £40,000 Brief for Huguenots vs guild jealousy, 1517 Evil May Day &amp; anti-vagrancy laws against Gypsies.</td>
              <td>Celebrated refuge for political exiles (Marx, Mazzini) vs anti-Irish typhus/Fenian press cartoons &amp; 1902 British Brothers’ League.</td>
              <td>Wartime gratitude &amp; multicultural pride vs BUF (1936), colour bars, 1958 riots, Powell’s 1968 speech &amp; National Front marches.</td>
            </tr>
            <tr>
              <td><strong>Economic &amp; Urban Impact</strong></td>
              <td>Jorvik craft boom; stone castles/cathedrals; wool-to-cloth shift (Flemish); Lombard banking on Lombard Street.</td>
              <td>Sandwich ‘new draperies’ &amp; Canterbury silk; Vermuyden Fen drainage; Spitalfields silk, paper notes &amp; Bank of England (Houblon).</td>
              <td>Canals, railways &amp; Liverpool docks (Irish navvies); East End ready-made tailoring; Marks &amp; Spencer; lascar steam shipping.</td>
              <td>NHS doctors &amp; nurses (~30%+ overseas-trained in 1960s); London/Bristol transport; Leicester hosiery &amp; Golden Mile businesses.</td>
            </tr>
            <tr>
              <td><strong>Culture, Self-Help &amp; Rights</strong></td>
              <td>Old Norse words &amp; <em>-by/-thorpe</em> place names; Anglo-Norman French law/stone architecture.</td>
              <td>French/Dutch Stranger churches, poor chests, watches, glassware &amp; vocabulary (<em>refugee</em>).</td>
              <td>Jewish Board of Guardians, Rothschild Buildings &amp; Soup Kitchen; <em>Sons of Africa</em> abolitionism (Equiano, Sancho); Little Italys.</td>
              <td>1936 Cable Street; 1963 Bristol Bus Boycott; Grunwick strike (Jayaben Desai); curry, Carnival, reggae/bhangra &amp; multi-faith cities.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="page-footer">
        <div class="footer-left">Migrants in Britain, c800–present (1HI0/13) &bull; Cross-Period Comparison Matrix</div>
        <div class="footer-right">Page 23 of 24</div>
      </div>
    </div>`;

  const page24Html = `
    <div class="a4-page page-container" id="page-24">
      <div>
        <div class="page-header">
          <div class="header-left">
            <div class="spec-pill">EXAMINATION STRATEGY GUIDE &bull; PAPER 1 SECTION B (36 + 4 SPaG = 40 MARKS)</div>
            <h2 class="lesson-header-title">How to Secure Grade 9 Marks in Section B (55 Minutes)</h2>
            <div class="lesson-enquiry-subtitle">Pearson Edexcel GCSE (9–1) History Paper 1 Option 13: Migrants in Britain, c800–present</div>
          </div>
        </div>

        <div class="strategy-card">
          <h3>Question 3 &bull; Similarity OR Difference Across Two Eras [4 Marks &bull; 5 Minutes]</h3>
          <p><strong>Golden Rule:</strong> Name <strong>ONE shared/contrasting category</strong> in your opening sentence (e.g. <em>role of royal/state laws</em>, <em>economic skill demands</em>, or <em>religious persecution</em>), then give <strong>1–2 sentences of precise named evidence from Era A</strong> AND <strong>1–2 sentences of matching evidence from Era B</strong>. Never list two separate similarities without detail—one fully developed comparison scores 4/4.</p>
        </div>

        <div class="strategy-card">
          <h3>Question 4 &bull; Explain Why... [12 Marks &bull; 18 Minutes]</h3>
          <p><strong>Golden Rule:</strong> Write <strong>three distinct causal PEEL paragraphs</strong> (e.g. Economic Pull, Persecution/War Push, Government/Imperial Action) — no separate 4th conclusion is needed. Two stimulus bullets are printed on the paper, yet answers that rely ONLY on those two bullets are <strong>capped at Level 3 (8/12)</strong>. Always bring in a third factor or independent named examples (acts, dates, case studies) and finish every paragraph with a mini-judgement tying your evidence directly back to the exact question stem (<em>‘Therefore, this explains why...’</em>).</p>
        </div>

        <div class="strategy-card">
          <h3>Question 5 OR Question 6 &bull; ‘[Statement].’ How Far Do You Agree? [16 Marks + 4 SPaG &bull; 30 Minutes]</h3>
          <p><strong>Golden Rule:</strong> Answer <strong>EITHER Q5 OR Q6</strong> (never both!). State a nuanced judgement in your introduction, test the <strong>stated factor</strong> thoroughly with named case-study detail, weigh <strong>two rival factors</strong> across the specified period (often spanning two+ centuries!), and close with a <strong>criteria-led verdict</strong> explaining <em>how</em> factors interacted (e.g. <em>‘Economic need opened the door, yet government legislation determined whether migrants stayed secure...’</em>).</p>
        </div>

        <div class="strategy-card" style="border-left-color: #047857; margin-bottom: 0;">
          <h3>Securing All 4 Bonus Marks for Spelling, Punctuation &amp; Grammar (SPaG on Q5/Q6)</h3>
          <p><strong>Checklist before putting your pen down:</strong> &#9633; Clear paragraph breaks (Intro + 3 Analytical Paragraphs + Verdict) &nbsp;&bull;&nbsp; &#9633; Capitalised proper nouns &amp; acts (<em>Statute of Jewry, Huguenots, Edict of Fontainebleau, Aliens Act 1905, British Nationality Act 1948, Race Relations Act 1965</em>) &nbsp;&bull;&nbsp; &#9633; Specialist Tier-3 vocabulary spelled accurately (<em>denization, tallage, lascars, ayahs, pogroms, decolonisation</em>).</p>
        </div>
      </div>

      <div class="page-footer">
        <div class="footer-left">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication by The History Revision Hub; not endorsed by Pearson.</div>
        <div class="footer-right">Page 24 of 24</div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Migrants in Britain, c800–present — Master Knowledge Retrieval Companion (24 Pages)</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <div class="a4-page page-container cover-page" id="page-1">
    <div class="cover-top-banner" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; GCSE (9–1) HISTORY REVISION HUB
    </div>
    <h1 class="cover-title">Migrants in Britain, c800–present</h1>
    <div class="cover-subtitle">Pearson Edexcel GCSE Paper 1 (Option 13 / 1HI0/13) &bull; Thematic Study Retrieval Companion</div>
    ${coverImageBase64 ? `<div class="cover-hero-container"><img src="${coverImageBase64}" class="cover-hero-img archival-image" alt="HMT Empire Windrush at sea, June 1948 (Royal Navy official photograph, Public Domain)"></div>` : ''}
    <div class="student-id-grid">
      <div class="id-field"><span>Pupil Name:</span><span class="line"></span></div>
      <div class="id-field"><span>Class / Set:</span><span class="line"></span></div>
      <div class="id-field"><span>Teacher:</span><span class="line"></span></div>
    </div>
    <div class="tracking-table-container">
      <div class="cover-table-title">
        <span>Formative Assessment Tracking Ledger (16 Thematic Enquiries &bull; 160 Questions)</span>
        <span class="cover-tier-badge"><strong style="color:#047857;">&#9658; Tier 1 Core</strong> &bull; <strong style="color:#b45309;">&#9658;&#9658; Tier 2 Causal</strong> &bull; <strong style="color:#b91c1c;">&#9658;&#9658;&#9658; Tier 3 Synoptic</strong></span>
      </div>
      <table class="tracking-table">
        <thead>
          <tr>
            <th style="width:48px;">H.W. Date</th>
            <th>Thematic Enquiry &amp; Specification Focus (Eras 1–4)</th>
            <th style="width:40px;">Att 1</th>
            <th style="width:40px;">Att 2</th>
            <th style="width:64px;">Parent Sign</th>
            <th style="width:48px;">Teacher</th>
          </tr>
        </thead>
        <tbody>${trackingRows}</tbody>
      </table>
    </div>
    <div class="page-footer">
      <div class="footer-left">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</div>
      <div class="footer-right">Page 1 of 24</div>
    </div>
  </div>
  ${page2Html}
  ${questionPages}
  ${mb1}
  ${mb2}
  ${mb3}
  ${mb4}
  ${page23Html}
  ${page24Html}
</body>
</html>`;
}

function buildNottingHill8PageHtml(nhLessons) {
  const coverImageBase64 = getBase64Image('/images/migrants_britain/l17_banner_portobello_road_market_notting_hill.jpg');

  const trackingRows = nhLessons
    .map(
      (l) => `
    <tr style="height: 34px;">
      <td class="tb-hw"></td>
      <td class="tb-title" style="font-size: 7.8pt;"><strong>${esc(l.shortKt)}:</strong> ${esc(l.title)}<div style="font-size: 6.7pt; color: #64748b; font-style: italic;">${esc(l.enquiry)}</div></td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box tb-parent"></td>
      <td class="tb-box tb-teacher"></td>
    </tr>`,
    )
    .join('');

  const questionPages = nhLessons
    .map((l, idx) =>
      renderLessonQuestionPage(
        l,
        idx + 2,
        8,
        'Notting Hill, c1948–c1970 (1HI0/13 Section A) &bull; Historic Environment Retrieval Companion',
      ),
    )
    .join('\n');

  const mbNh1 = renderMarkingBankPage('Notting Hill Part 1: Housing, Portobello Rd & Caribbean Culture (KT 5.1–5.2)', nhLessons.slice(0, 2), 6, 8, true);
  const mbNh2 = renderMarkingBankPage('Notting Hill Part 2: 1958 Riots, Cochrane, Carnival & Mangrove Nine (KT 5.3–5.4)', nhLessons.slice(2, 4), 7, 8, true);

  const page8Html = `
    <div class="a4-page page-container" id="page-8">
      <div>
        <div class="page-header">
          <div class="header-left">
            <div class="spec-pill">SECTION A HISTORIC ENVIRONMENT GUIDE &bull; 16 MARKS (25 MINUTES)</div>
            <h2 class="lesson-header-title">Notting Hill Source Utility &amp; Follow-Up Archive Directory</h2>
            <div class="lesson-enquiry-subtitle">Mastering Questions 1, 2(a), and 2(b) on Paper 1 Option 13 (KT5.1 &amp; KT5.2)</div>
          </div>
        </div>

        <div class="strategy-card">
          <h3>Question 1 &bull; Describe Two Features of... [4 Marks: 2 &times; 2m &bull; 5 Minutes]</h3>
          <p>State one clear feature of the Notting Hill institution, street, or event (1m), then add <strong>one specific W11 supporting sentence</strong> with a date, street, or figure (1m) — e.g. <em>Bruce Kenrick founding NHHT in 1963</em>, <em>All Saints Road / Mangrove at No. 8</em>, or <em>St Pancras Town Hall on 30 January 1959</em>. Repeat for Feature 2.</p>
        </div>

        <div class="strategy-card">
          <h3>Question 2(a) &bull; How Useful Are Sources A and B for an Enquiry Into...? [8 Marks &bull; 13 Minutes]</h3>
          <p><strong>COP Checklist for BOTH Sources:</strong> (1) <strong>Content</strong> — quote/pick exact details showing what the source reveals for <em>this specific enquiry</em>; (2) <strong>Own Knowledge</strong> — verify and contextualise with precise W11 facts (e.g. 1957 Rent Act, Rachman, Salmon’s 4-year sentences, Kelso Cochrane’s 17 May 1959 murder, 55-day Old Bailey trial); (3) <strong>Provenance</strong> — evaluate how nature, origin, and purpose affect weight (never dismiss a biased source as ‘useless’!).</p>
        </div>

        <div class="strategy-card">
          <h3>Question 2(b) &bull; Follow-Up Enquiry Table [4 Marks &bull; 7 Minutes]</h3>
          <p>All four rows must form <strong>one unbroken chain</strong>: (1) Specific quoted/observed detail from the chosen source &rarr; (2) Focused historical question about the enquiry &rarr; (3) <strong>Specific contemporary archival record</strong> (never write <em>‘books’</em>, <em>‘newspapers’</em>, or <em>‘the internet’</em>!) &rarr; (4) Exact evidence that archive holds to answer your question.</p>
        </div>

        <table class="ref-table" style="font-size: 6.9pt;">
          <thead>
            <tr>
              <th style="width: 34%;">Named KT 5.2 Notting Hill Archive</th>
              <th>What Specific Enquiries It Answers in Question 2(b)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>Kensington Public Health / Sanitary Inspectors’ Registers &amp; Rent Tribunal Files</strong></td><td>Street-by-street HMO overcrowding, missing baths/taps in Colville &amp; Golborne, and weekly furnished rents charged after the 1957 Rent Act.</td></tr>
            <tr><td><strong>Metropolitan Police Notting Hill Station Files (TNA MEPO 2)</strong></td><td>Arrest logs during August–September 1958 riots, unsolved investigation into Kelso Cochrane’s murder (1959), and 12 raids on the Mangrove Restaurant (1969–70).</td></tr>
            <tr><td><strong>Central Criminal Court (Old Bailey) Trial Records (CRIM 1/5261)</strong></td><td>Mr Justice Salmon’s Sept 1958 sentencing remarks and Justice Edward Clarke’s 1970 Mangrove Nine summing-up acknowledging ‘evidence of racial hatred on both sides’.</td></tr>
            <tr><td><strong><em>West Indian Gazette</em> (ed. Claudia Jones) &amp; Local Press</strong></td><td>Black community testimony on police raids, Kelso Cochrane’s 1,200-mourner Kensal Green funeral, and the 1959 Caribbean Carnival.</td></tr>
            <tr><td><strong>1951 &amp; 1961 Census Ward Tables &amp; Electoral Registers (Kensington)</strong></td><td>Demographic scale of Caribbean settlement, room-per-person density, and voter registration across North Kensington wards.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="page-footer">
        <div class="footer-left">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</div>
        <div class="footer-right">Page 8 of 8</div>
      </div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Notting Hill, c1948–c1970 — Historic Environment Retrieval Companion (8 Pages)</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <div class="a4-page page-container cover-page" id="page-1">
    <div class="cover-top-banner" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; GCSE (9–1) HISTORY REVISION HUB
    </div>
    <h1 class="cover-title">Notting Hill, c1948–c1970</h1>
    <div class="cover-subtitle">Pearson Edexcel GCSE Paper 1 Section A (1HI0/13) &bull; Historic Environment Retrieval Companion</div>
    ${coverImageBase64 ? `<div class="cover-hero-container" style="max-height: 52mm;"><img src="${coverImageBase64}" class="cover-hero-img archival-image" style="max-height: 52mm;" alt="Portobello Road street market in Notting Hill, North Kensington"></div>` : ''}
    <div class="student-id-grid">
      <div class="id-field"><span>Pupil Name:</span><span class="line"></span></div>
      <div class="id-field"><span>Class / Set:</span><span class="line"></span></div>
      <div class="id-field"><span>Teacher:</span><span class="line"></span></div>
    </div>
    <div class="tracking-table-container">
      <div class="cover-table-title">
        <span>Historic Environment Tracking Ledger (4 Notting Hill Enquiries &bull; 40 Questions)</span>
        <span class="cover-tier-badge"><strong style="color:#047857;">&#9658; Tier 1 Core</strong> &bull; <strong style="color:#b45309;">&#9658;&#9658; Tier 2 Causal</strong> &bull; <strong style="color:#b91c1c;">&#9658;&#9658;&#9658; Tier 3 Source/Context</strong></span>
      </div>
      <table class="tracking-table">
        <thead>
          <tr>
            <th style="width:48px;">H.W. Date</th>
            <th>Notting Hill Historic Environment Enquiry (c1948–c1970)</th>
            <th style="width:40px;">Att 1</th>
            <th style="width:40px;">Att 2</th>
            <th style="width:64px;">Parent Sign</th>
            <th style="width:48px;">Teacher</th>
          </tr>
        </thead>
        <tbody>${trackingRows}</tbody>
      </table>
      <div class="strategy-card" style="margin-top: 8px; margin-bottom: 0; text-align: left;">
        <h3>Section A Historic Environment Focus (16 Marks &bull; 25% of Paper 1 Option 13)</h3>
        <p>Notting Hill (c1948–c1970) tests your knowledge of post-war Caribbean settlement in West London—HMOs, Peter Rachman, Bruce Kenrick &amp; NHHT, Portobello Road, All Saints Road, ‘pardner’ savings, sound systems &amp; shebeens, the 1958 riots, Kelso Cochrane’s 1959 murder, Claudia Jones’s <em>West Indian Gazette</em> &amp; 1959 Carnival, Rhaune Laslett’s Notting Hill Fayre, Frank Crichlow’s Mangrove Restaurant, the British Black Panthers, and the 1970 Mangrove Nine trial.</p>
      </div>
    </div>
    <div class="page-footer">
      <div class="footer-left">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</div>
      <div class="footer-right">Page 1 of 8</div>
    </div>
  </div>
  ${questionPages}
  ${mbNh1}
  ${mbNh2}
  ${page8Html}
</body>
</html>`;
}

async function renderPdfAndVerify(browser, htmlPath, pdfPath, expectedPages) {
  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123 });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
  await page.emulateMediaType('print');

  await page.evaluate(() => {
    document.querySelectorAll('.a4-page').forEach((el) => {
      let step = 0;
      while (el.scrollHeight > el.clientHeight + 1 && step < 10) {
        step++;
        const ratio = Math.max(0.88, (el.clientHeight - 4) / el.scrollHeight);
        Array.from(el.children).forEach((ch) => {
          const cur = parseFloat(ch.style.zoom || '1');
          ch.style.zoom = String(Math.min(1, cur * ratio));
        });
      }
    });
  });

  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });
  await page.close();

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== expectedPages) {
    throw new Error(`❌ SKIA SPILLOVER GATE FAILED: ${pdfPath} has ${parsed.numpages} pages (expected strictly ${expectedPages})!`);
  }
  console.log(`✅ Compiled & Verified ${path.basename(pdfPath)}: exact ${parsed.numpages}/${expectedPages} pages (0 spillover).`);
}

async function main() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(MIRROR_UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDF_DIR, { recursive: true });

  const allQuiz = buildAllLessonsQuizData();
  const thematicHtml = buildThematic24PageHtml(allQuiz.slice(0, 16));
  const nhHtml = buildNottingHill8PageHtml(allQuiz.slice(16, 20));

  const pubThematicHtml = path.join(PUB_UNIT_DIR, 'migrants_britain_master_retrieval_companion.html');
  const mirThematicHtml = path.join(MIRROR_UNIT_DIR, 'migrants_britain_master_retrieval_companion.html');
  const pubQuizPackHtml = path.join(PUB_UNIT_DIR, 'quiz_pack.html');
  const mirQuizPackHtml = path.join(MIRROR_UNIT_DIR, 'quiz_pack.html');

  const pubNhHtml = path.join(PUB_UNIT_DIR, 'notting_hill_retrieval_companion.html');
  const mirNhHtml = path.join(MIRROR_UNIT_DIR, 'notting_hill_retrieval_companion.html');

  fs.writeFileSync(pubThematicHtml, thematicHtml, 'utf8');
  fs.writeFileSync(mirThematicHtml, thematicHtml, 'utf8');
  fs.writeFileSync(pubQuizPackHtml, thematicHtml, 'utf8');
  fs.writeFileSync(mirQuizPackHtml, thematicHtml, 'utf8');

  fs.writeFileSync(pubNhHtml, nhHtml, 'utf8');
  fs.writeFileSync(mirNhHtml, nhHtml, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    await renderPdfAndVerify(
      browser,
      pubThematicHtml,
      path.join(PDF_DIR, 'migrants_britain_retrieval_companion.pdf'),
      24,
    );
    await renderPdfAndVerify(
      browser,
      pubNhHtml,
      path.join(PDF_DIR, 'migrants_britain_notting_hill_retrieval_companion.pdf'),
      8,
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
