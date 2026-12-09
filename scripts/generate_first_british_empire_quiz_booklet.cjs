// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_first_british_empire_quiz_booklet.cjs
 *
 * Universal Key Stage 3 Master Knowledge Retrieval Companion Compiler
 * Unit: The First British Empire (1600–1838) • Year 8 History
 * Format: 8-Page Saddle-Stitch A5 Publication (30 High-Yield Questions across 5 Strands)
 *
 * Enforces Zero-Spillover Architecture:
 *  - Reads single-source-of-truth data from `scripts/master_ks3_companion_data/first_british_empire_data.cjs`
 *  - Asserts 0px DOM overflow across all 8 A5 pages in headless Chromium
 *  - Asserts exact physical page count (`pdf.numpages === 8`) via `pdf-parse`
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');
const DATA = require('./master_ks3_companion_data/first_british_empire_data.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', DATA.unitId);
const SRC_UNIT_DIR = path.join(ROOT_DIR, 'units', DATA.unitId);
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
fs.mkdirSync(PDFS_DIR, { recursive: true });

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = relPath.replace(/^\//, '');
  const candidates = [
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'images', path.basename(clean)),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      const mime =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
      return `data:${mime};base64,${fs.readFileSync(cand).toString('base64')}`;
    }
  }
  return '';
}

function getPipBadge(tier) {
  if (tier === 1) {
    return `<span class="pip-badge pip-t1" title="Tier 1: Substantive Recall (Bronze)">&#9658;</span>`;
  }
  if (tier === 2) {
    return `<span class="pip-badge pip-t2" title="Tier 2: Causal Mechanism (Silver)">&#9658;&#9658;</span>`;
  }
  return `<span class="pip-badge pip-t3" title="Tier 3: Synoptic Significance (Gold)">&#9658;&#9658;&#9658;</span>`;
}

const A5_COMPANION_CSS = `
  @page {
    size: A5 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    margin: 0;
    padding: 0;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #000000;
    background: #ffffff;
    font-size: 8.8pt;
    line-height: 1.24;
  }
  .a5-page {
    width: 148mm;
    height: 210mm;
    max-height: 210mm;
    padding: 5mm 8.5mm 4.2mm 8.5mm;
    margin: 0 auto;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    background: #ffffff;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .a5-page:last-child,
  .a5-page:last-of-type {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }
  @media screen {
    body {
      background: #334155;
      padding: 20px 0;
    }
    .a5-page {
      box-shadow: 0 4px 15px rgba(0,0,0,0.4);
      margin-bottom: 24px;
    }
  }
  @media print {
    body { background: transparent; }
    .a5-page {
      margin: 0;
      box-shadow: none;
      page-break-after: always;
      break-after: page;
    }
    .a5-page:last-child,
    .a5-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
  }
  .page-flex-full {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
  }
  [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]) .school-brand-target {
    display: inline-block;
    font-size: 0;
  }
  [data-department-name]:not([data-department-name=""]):not([data-department-name="The History Department"]) .school-brand-target::after {
    content: attr(data-department-name);
    font-size: 7.0pt;
  }
  .page-header-strip {
    border-bottom: 1.5px solid #000000;
    padding-bottom: 2px;
    margin-bottom: 2px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 6px;
  }
  .page-header-strip h2 {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 10.2pt;
    font-weight: 800;
    margin: 0;
    color: #000000;
    line-height: 1.1;
  }
  .page-header-strip p {
    margin: 1px 0 0 0;
    font-size: 6.8pt;
    color: #000000;
    font-weight: 600;
    font-style: italic;
  }
  .page-tag {
    font-size: 6.3pt;
    font-weight: 800;
    background: #000000;
    color: #ffffff;
    padding: 2px 6px;
    border-radius: 2px;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    white-space: nowrap;
  }
  .page-footer-strip {
    font-size: 6.5pt;
    color: #000000;
    border-top: 1.2px solid #000000;
    padding-top: 2px;
    margin-top: 2px;
    display: flex;
    justify-content: space-between;
    font-weight: 700;
  }
  .cover-banner {
    background: #000000;
    color: #ffffff;
    padding: 4.5px 8px;
    border-radius: 4px 4px 0 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 7.0pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.7px;
  }
  .cover-header-block {
    text-align: center;
    padding: 5.5px 6px 5px 6px;
    background: #f8fafc;
    border-left: 1.2px solid #000000;
    border-right: 1.2px solid #000000;
  }
  .cover-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 12.6pt;
    font-weight: 800;
    color: #000000;
    line-height: 1.14;
    margin: 0 0 2px 0;
  }
  .cover-subtitle {
    font-size: 7.0pt;
    font-weight: 700;
    color: #000000;
    text-transform: uppercase;
    letter-spacing: 0.35px;
    margin: 0;
  }
  .pupil-box {
    background: #ffffff;
    border: 1.2px solid #000000;
    border-top: none;
    padding: 5px 8px;
    font-size: 7.4pt;
    color: #000000;
  }
  .pupil-grid {
    display: grid;
    grid-template-columns: 2fr 1.2fr 1.5fr;
    gap: 8px;
    align-items: center;
  }
  .pupil-field {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .pupil-field span.lbl {
    font-weight: 800;
    white-space: nowrap;
  }
  .pupil-field span.line {
    border-bottom: 1.2px solid #000000;
    flex: 1;
    min-height: 11px;
  }
  .cover-map-container {
    margin: 2px 0;
    text-align: center;
    background: #ffffff;
    border: 1.2px solid #000000;
    border-radius: 4px;
    padding: 2.5px 5px;
  }
  .cover-map-frame {
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;
    max-height: 46mm;
  }
  .cover-map-img {
    max-height: 46mm;
    max-width: 100%;
    object-fit: contain;
    border: 1.2px solid #000000;
    border-radius: 2px;
  }
  .cover-map-caption {
    font-size: 5.8pt;
    color: #000000;
    margin-top: 1.5px;
    font-style: italic;
    font-weight: 600;
    line-height: 1.15;
  }
  .ledger-container {
    margin-top: 2px;
  }
  .tracking-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 6.6pt;
    background: #ffffff;
    color: #000000;
  }
  .tracking-table th {
    background: #000000;
    color: #ffffff;
    font-weight: 800;
    padding: 3px 3px;
    border: 1px solid #000000;
    text-transform: uppercase;
    letter-spacing: 0.1px;
    text-align: center;
    font-size: 6.4pt;
  }
  .tracking-table td {
    border: 1px solid #000000;
    padding: 4.5px 3.5px;
    text-align: center;
    vertical-align: middle;
  }
  .tracking-table td.left-title {
    text-align: left;
  }
  .tb-lesson-title {
    font-weight: 800;
    font-size: 6.9pt;
    color: #000000;
    line-height: 1.13;
  }
  .tb-lesson-desc {
    font-size: 5.5pt;
    color: #1e293b;
    font-weight: 600;
    line-height: 1.13;
    margin-top: 1px;
  }
  .score-cell {
    font-size: 7.0pt;
    font-weight: 700;
    color: #000000;
  }
  .instructions-banner {
    background: #f8fafc;
    border: 1.2px solid #000000;
    border-radius: 3px;
    padding: 2.5px 6px;
    margin-top: 2px;
    font-size: 6.0pt;
    line-height: 1.2;
    color: #000000;
  }
  .qr-strip {
    display: flex;
    align-items: center;
    background: #ffffff;
    border: 1.2px solid #000000;
    border-radius: 4px;
    padding: 2.5px 6px;
    gap: 8px;
    margin-top: 2px;
  }
  .qr-code-img {
    width: 27px;
    height: 27px;
    flex-shrink: 0;
  }
  .qr-caption-text {
    font-size: 6.0pt;
    color: #000000;
    line-height: 1.16;
    font-weight: 700;
  }
  .q-container {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    margin: 2.5px 0 2px 0;
  }
  .q-block {
    background: #ffffff;
    border: 1.2px solid #000000;
    border-radius: 3px;
    padding: 3.5px 6px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .q-header {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    font-size: 9.0pt;
    line-height: 1.18;
  }
  .q-num-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 18px;
    flex-shrink: 0;
    line-height: 1;
    padding-top: 0.5px;
  }
  .q-num {
    font-weight: 800;
    font-size: 9.0pt;
    line-height: 1.1;
  }
  .q-pips {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 1px;
    line-height: 1;
  }
  .pip-badge {
    font-size: 6.4pt;
    line-height: 1;
    letter-spacing: -0.5px;
  }
  .pip-t1 { color: #047857; }
  .pip-t2 { color: #b45309; }
  .pip-t3 { color: #b91c1c; }
  .q-prompt {
    font-weight: 700;
    font-size: 9.0pt;
    line-height: 1.18;
    flex: 1;
  }
  .q-line-row {
    display: flex;
    align-items: flex-end;
    gap: 5px;
    font-size: 7.6pt;
    margin-top: 1px;
  }
  .q-line-lbl {
    font-weight: 800;
    white-space: nowrap;
    font-size: 7.6pt;
    min-width: 32px;
  }
  .q-solid-line {
    flex: 1;
    border-bottom: 1.2px solid #000000;
    min-height: 23px;
  }
  .term-vault-box {
    background: #f8fafc;
    border: 1.2px solid #000000;
    border-radius: 3px;
    padding: 2.5px 6px;
    margin-top: 2px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .term-vault-lbl {
    font-size: 6.0pt;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.35px;
    white-space: nowrap;
    border-right: 1.2px solid #000000;
    padding-right: 6px;
  }
  .term-vault-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 3.5px;
    font-size: 6.5pt;
    font-weight: 700;
    flex: 1;
  }
  .term-pill {
    background: #ffffff;
    border: 1px solid #000000;
    border-radius: 2px;
    padding: 0.5px 4px;
    white-space: nowrap;
  }
  /* Worst-Case Marking Bank Typography Budgeting (<= 1.2px pad, <= 1.15 lh, <= 6.8pt core, <= 6.3pt exp) */
  .mb-section-title {
    background: #f1f5f9;
    border: 1px solid #000000;
    border-left: 3.5px solid #000000;
    padding: 0.8px 4px;
    font-size: 6.1pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.2px;
    margin: 1px 0 0.8px 0;
  }
  .mb-section-title:first-child { margin-top: 0; }
  .mb-container {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    gap: 0.8px;
  }
  .ans-card {
    display: flex;
    align-items: flex-start;
    gap: 3px;
    font-size: 6.1pt;
    line-height: 1.11;
    background: #ffffff;
    border: 1px solid #000000;
    border-radius: 2px;
    padding: 0.8px 3.8px;
    color: #000000;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .ans-num-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 14px;
    flex-shrink: 0;
    line-height: 1;
    padding-top: 0.5px;
  }
  .ans-num {
    font-weight: 800;
    font-size: 6.4pt;
    line-height: 1.08;
  }
  .ans-pip {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 0.5px;
    line-height: 1;
  }
  .ans-pip .pip-badge {
    font-size: 5.2pt;
    letter-spacing: -1px;
  }
  .ans-content {
    flex: 1;
    color: #000000;
  }
  .ans-core {
    font-weight: 800;
    font-size: 6.4pt;
  }
  .ans-exp {
    color: #000000 !important;
    font-weight: 500 !important;
    font-style: italic !important;
    font-size: 5.95pt;
  }
  .ans-ticks {
    display: flex;
    align-items: center;
    gap: 2px;
    font-size: 5.9pt;
    font-weight: 800;
    margin-left: 3px;
    white-space: nowrap;
    align-self: center;
  }
  .glossary-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px;
    margin-top: 1.5px;
    border-top: 1.2px solid #000000;
    padding-top: 2px;
  }
  .concept-card {
    background: #f8fafc;
    border: 1px solid #000000;
    border-radius: 2px;
    padding: 1.5px 4px;
    font-size: 5.8pt;
    line-height: 1.12;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .concept-title {
    font-weight: 900;
    text-transform: uppercase;
    font-size: 6.0pt;
  }
`;

async function compileCompanionHtml() {
  const qrDataUrl = await QRCode.toDataURL(DATA.qrUrl, {
    margin: 0,
    color: { dark: '#000000', light: '#ffffff' },
  });
  const coverImgBase64 = getBase64Image(DATA.heroImage);

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>${esc(DATA.title)} — Master Knowledge Retrieval Companion</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
  <style>${A5_COMPANION_CSS}</style>
</head>
<body>
  <!-- PAGE 1: MASTER COVER & FORMATIVE TRACKING LEDGER -->
  <div class="a5-page page-flex-full">
    <div>
      <div class="cover-banner" data-department-name="The History Department">
        <span class="school-brand-target">The History Department</span>
        <span>${esc(DATA.yearGroup)}</span>
      </div>
      <div class="cover-header-block">
        <h1 class="cover-title">${esc(DATA.title)}</h1>
        <p class="cover-subtitle">Knowledge Retrieval &amp; Homework Companion &bull; 30 High-Yield Questions</p>
      </div>
      <div class="pupil-box">
        <div class="pupil-grid">
          <div class="pupil-field"><span class="lbl">Pupil Name:</span><span class="line"></span></div>
          <div class="pupil-field"><span class="lbl">Class:</span><span class="line"></span></div>
          <div class="pupil-field"><span class="lbl">Teacher:</span><span class="line"></span></div>
        </div>
      </div>
    </div>

    <div class="cover-map-container">
      <div class="cover-map-frame">
        <img src="${coverImgBase64}" class="cover-map-img" alt="${esc(DATA.heroAlt)}" />
      </div>
      <div class="cover-map-caption">${esc(DATA.heroCaption)}</div>
    </div>

    <div class="ledger-container">
      <table class="tracking-table">
        <thead>
          <tr>
            <th style="width: 44%;">Thematic Retrieval Strand</th>
            <th style="width: 12%;">HW Due</th>
            <th style="width: 13%;">1. Solo<br>(Written)</th>
            <th style="width: 14%;">2. Partner<br>(Verbal)</th>
            <th style="width: 17%;">Parent /<br>Teacher Sign</th>
          </tr>
        </thead>
        <tbody>
          ${DATA.enquiries
            .map(
              (enq) => `
          <tr>
            <td class="left-title">
              <div class="tb-lesson-title">Strand ${enq.number}: ${esc(enq.shortTitle)}</div>
              <div class="tb-lesson-desc">${esc(enq.focus)}</div>
            </td>
            <td></td>
            <td class="score-cell">/ 6</td>
            <td class="score-cell">/ 6</td>
            <td></td>
          </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <div class="instructions-banner">
      <div style="font-weight: 800; text-transform: uppercase; font-size: 6.0pt; margin-bottom: 1px;">How to Complete Your Retrieval Cycles:</div>
      <div><strong>1. Solo (Written):</strong> Complete your 6 write-in lines from memory without looking, then self-check in green pen using Pages 7–8.</div>
      <div style="margin-top: 1px;"><strong>2. Partner (Verbal):</strong> Hand your booklet to a <strong>parent, carer, family member, or study buddy</strong> to test you out loud until you hit 6/6!</div>
    </div>

    <div class="qr-strip">
      <img src="${qrDataUrl}" alt="Digital Portal QR" class="qr-code-img">
      <div class="qr-caption-text">
        <strong>Scan for Interactive Digital Quizzes &amp; Audio Lessons:</strong><br>
        Access self-marking retrieval flashcards, diagnostic feedback, and audio narration across all 7 enquiries at <strong>historyrevisionhub.co.uk</strong>.
      </div>
    </div>

    <div class="page-footer-strip">
      <span><strong>The History Revision Hub</strong> &bull; ${esc(DATA.yearGroup)}</span>
      <span>Page 1 of 8</span>
    </div>
  </div>
`;

  // PAGES 2–6: 5 THEMATIC RETRIEVAL STRANDS (6 QUESTIONS EACH)
  DATA.enquiries.forEach((enq, idx) => {
    const pageNum = idx + 2;
    const firstQ = enq.questions[0].num;
    const lastQ = enq.questions[enq.questions.length - 1].num;
    html += `
  <div class="a5-page page-flex-full">
    <div class="page-header-strip">
      <div>
        <h2>Strand ${enq.number}: ${esc(enq.shortTitle)}</h2>
        <p>${esc(enq.enquiryFocus)}</p>
      </div>
      <span class="page-tag">Questions ${firstQ}–${lastQ}</span>
    </div>

    <div class="q-container">
      ${enq.questions
        .map(
          (q) => `
      <div class="q-block">
        <div class="q-header">
          <div class="q-num-box">
            <span class="q-num">${q.num}.</span>
            <span class="q-pips">${getPipBadge(q.tier)}</span>
          </div>
          <span class="q-prompt">${esc(q.q)}</span>
        </div>
        <div class="q-line-row">
          <span class="q-line-lbl">Fact:</span>
          <span class="q-solid-line"></span>
        </div>
        <div class="q-line-row">
          <span class="q-line-lbl">Explanation:</span>
          <span class="q-solid-line"></span>
        </div>
      </div>`
        )
        .join('')}
    </div>

    <div class="term-vault-box">
      <div class="term-vault-lbl">Key Term Vault:</div>
      <div class="term-vault-pills">
        ${enq.termVault.map((t) => `<span class="term-pill">${esc(t)}</span>`).join('')}
      </div>
    </div>

    <div class="page-footer-strip">
      <span><strong>The History Department</strong> &bull; ${esc(enq.shortTitle)}</span>
      <span>Page ${pageNum} of 8</span>
    </div>
  </div>`;
  });

  // PAGE 7: DEPARTMENT MARKING BANK PART 1 (STRANDS 1–3 • Q1–Q18)
  const renderBankSection = (enq) => `
      <div class="mb-section-title">Strand ${enq.number}: ${esc(enq.shortTitle)}</div>
      ${enq.questions
        .map(
          (q) => `
      <div class="ans-card">
        <div class="ans-num-box">
          <span class="ans-num">${q.num}.</span>
          <span class="ans-pip">${getPipBadge(q.tier)}</span>
        </div>
        <div class="ans-content">
          <span class="ans-core">${esc(q.a)}</span> &mdash;
          <span class="ans-exp">${esc(q.exp)}</span>
        </div>
        <div class="ans-ticks">[✓] [✗]</div>
      </div>`
        )
        .join('')}`;

  html += `
  <!-- PAGE 7: MARKING BANK PART 1 (Q1–Q18) -->
  <div class="a5-page page-flex-full">
    <div class="page-header-strip">
      <div>
        <h2>Department Marking Bank &bull; Part 1</h2>
        <p>Green-Pen Verification Key &bull; Strands 1 to 3 (Questions 1 to 18)</p>
      </div>
      <span class="page-tag">Strands 1–3</span>
    </div>

    <div class="mb-container">
      ${DATA.enquiries.slice(0, 3).map(renderBankSection).join('')}
    </div>

    <div class="page-footer-strip">
      <span><strong>The History Department</strong> &bull; Marking Bank Part 1</span>
      <span>Page 7 of 8</span>
    </div>
  </div>

  <!-- PAGE 8: MARKING BANK PART 2 (Q19–Q30) + 4 CONCEPTUAL ANCHORS -->
  <div class="a5-page page-flex-full">
    <div class="page-header-strip">
      <div>
        <h2>Department Marking Bank &bull; Part 2</h2>
        <p>Green-Pen Verification Key &bull; Strands 4 to 5 (Questions 19 to 30)</p>
      </div>
      <span class="page-tag">Strands 4–5</span>
    </div>

    <div class="mb-container">
      ${DATA.enquiries.slice(3, 5).map(renderBankSection).join('')}

      <div class="mb-section-title" style="margin-top: 2px;">Unit Conceptual Foundations &bull; 4 Core Anchors (1600–1838)</div>
      <div class="glossary-grid">
        ${DATA.glossaryConcepts
          .map(
            (g) => `
        <div class="concept-card">
          <span class="concept-title">${esc(g.term)}:</span> ${esc(g.def)}
        </div>`
          )
          .join('')}
      </div>
    </div>

    <div class="page-footer-strip">
      <span><strong>The History Department</strong> &bull; Marking Bank Part 2</span>
      <span>Page 8 of 8</span>
    </div>
  </div>
</body>
</html>`;

  return html;
}

async function run() {
  console.log('=============================================================');
  console.log('📖 COMPILING FIRST BRITISH EMPIRE (1600–1838) 8-PAGE RETRIEVAL COMPANION');
  console.log('=============================================================');

  const html = await compileCompanionHtml();
  const companionHtmlPath = path.join(PUB_UNIT_DIR, 'first_british_empire_retrieval_companion.html');
  fs.writeFileSync(companionHtmlPath, html, 'utf8');
  if (fs.existsSync(SRC_UNIT_DIR)) {
    fs.writeFileSync(path.join(SRC_UNIT_DIR, 'first_british_empire_retrieval_companion.html'), html, 'utf8');
  }

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    process.env.CHROME_PATH ||
    (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.evaluateHandle('document.fonts.ready');

  const auditResults = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.a5-page')).map((p, idx) => ({
      pageNum: idx + 1,
      scrollH: p.scrollHeight,
      clientH: p.clientHeight,
      overflow: p.scrollHeight - p.clientHeight > 1 ? p.scrollHeight - p.clientHeight : 0,
    }));
  });

  let hasOverflow = false;
  auditResults.forEach((r) => {
    console.log(
      `  Page ${r.pageNum}: ${r.overflow === 0 ? '✅ 0px overflow' : `❌ +${r.overflow}px overflow`} (${r.scrollH}/${r.clientH})`
    );
    if (r.overflow > 0) hasOverflow = true;
  });
  if (hasOverflow) {
    await browser.close();
    throw new Error('DOM overflow detected in First British Empire Retrieval Companion!');
  }

  const canonicalPdf = path.join(PDFS_DIR, 'first_british_empire_retrieval_companion.pdf');

  await page.pdf({
    path: canonicalPdf,
    format: 'A5',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
  });
  await browser.close();

  // Mandatory Post-Render Skia PDF Page-Count Gate (pdf-parse === 8)
  const pdfBuffer = fs.readFileSync(canonicalPdf);
  const parsed = await pdfParse(pdfBuffer);
  if (parsed.numpages !== 8) {
    throw new Error(
      `FATAL SKIA SPILLOVER: Expected exact 8 pages in ${canonicalPdf}, got ${parsed.numpages} pages!`
    );
  }

  console.log(`✅ Compiled & pdf-parse verified (${parsed.numpages}/8 pages, 0 spillover):`);
  console.log(`   - ${canonicalPdf}`);
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { run };
