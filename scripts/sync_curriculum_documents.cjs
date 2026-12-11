/**
 * Unified Curriculum Document Sync Script (Dec 2026 Museum-Editorial Edition)
 *
 * Single Source of Truth (SSOT): public/curriculum_meta.json
 *
 * Outputs:
 *   1. scripts/curriculum_map.json
 *   2. public/curriculum_overview_tabular.html -> public/pdfs/curriculum_overview_tabular.pdf (A4 Landscape)
 *   3. Executes scripts/generate_scheme_of_work.cjs (Overview + Year 7-11 SOWs)
 *   4. Optional (--full-sync): rebuilds database.json, pupil tracker, and runs asset checks
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const { PATHS } = require('./config.cjs');
const {
  startLocalStaticServer,
  getChromeExecutablePath,
  getDefaultSchoolName,
  escapeHtml,
  getDepartmentThemeCss,
  renderSchoolCustomizerScript,
  renderHtmlToVerifiedPdf,
} = require('./components/department_doc_theme.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const publicDir = PATHS.PUBLIC;
const pdfsDir = PATHS.PDFS;
const metaPath = path.join(publicDir, 'curriculum_meta.json');
const curriculumMapPath = path.join(__dirname, 'curriculum_map.json');
const tabularHtmlPath = path.join(publicDir, 'curriculum_overview_tabular.html');
const tabularPdfPath = path.join(pdfsDir, 'curriculum_overview_tabular.pdf');
const SCREENSHOT_DIR = path.join(ROOT_DIR, 'temp_qa_screenshots', 'tabular');

const FULL_SYNC = process.argv.includes('--full-sync');

fs.mkdirSync(pdfsDir, { recursive: true });

if (!fs.existsSync(metaPath)) {
  console.error('Error: Master metadata not found at:', metaPath);
  process.exit(1);
}

console.log('Reading Master Curriculum Metadata...');
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));

// Synchronize scripts/curriculum_map.json
const derivedMap = { KS3: {}, KS4: {} };
for (const yg of meta.yearGroups) {
  if (yg.ks.includes('Key Stage 2')) continue;
  const isKS4 = yg.ks.includes('4');
  const stageKey = isKS4 ? 'KS4' : 'KS3';
  const unitList = yg.units.filter((u) => !u.uid.startsWith('_')).map((u) => u.uid);
  derivedMap[stageKey][yg.year] = unitList;
}
fs.writeFileSync(curriculumMapPath, JSON.stringify(derivedMap, null, 2) + '\n');
console.log('  [OK] scripts/curriculum_map.json synchronized.');

function cleanKs3AssessmentText(text, isKs4) {
  if (isKs4 || !text) return text;
  return String(text)
    .replace(/\b\d+\s*-?\s*mark(?:s)?\s+(?:extended\s+)?(?:interpretations\s+)?essay\b/gi, 'extended analytical essay')
    .replace(/\[\s*\d+\s*marks?\s*\]/gi, '')
    .replace(/\(\s*\d+\s*-?\s*mark(?:s)?\s+(?:essay|interpretations\s+essay)\s*\)/gi, '(extended analytical essay)')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getYearTableClass(yg) {
  const name = (yg.year || '').toLowerCase();
  if (name.includes('key stage 2')) return 'year-ks2-table';
  if (name.includes('7')) return 'year-7-table';
  if (name.includes('8')) return 'year-8-table';
  if (name.includes('9')) return 'year-9-table';
  if (name.includes('10')) return 'year-10-table';
  return 'year-11-table';
}

function generateTabularHTML(curriculumMeta, defaultSchool) {
  const totalPages = curriculumMeta.yearGroups.length + 1;
  const css = `
    ${getDepartmentThemeCss({ pageSize: 'A4 landscape', margin: '0mm' })}

    .tab-cover {
      width: 297mm;
      height: 210mm;
      max-height: 210mm;
      background: #faf8f5;
      border: 1.5px solid #0f2440;
      padding: 6mm;
      display: flex;
      flex-direction: column;
    }
    .tab-cover-inner {
      flex: 1;
      border: 1px solid #c89b3c;
      background: #ffffff;
      padding: 10mm 16mm 8mm 16mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .tab-cover-center {
      text-align: center;
      padding: 4mm 0;
    }
    .tab-cover-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 36pt;
      font-weight: 800;
      color: #0f2440;
      line-height: 1.12;
      margin: 12px 0 8px 0;
    }
    .tab-cover-sub {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 14pt;
      color: #b45309;
      margin-bottom: 12px;
    }

    .year-header {
      background: linear-gradient(135deg, #09182c 0%, #0f2440 100%);
      color: #ffffff;
      padding: 6px 14px;
      border-radius: 3px 3px 0 0;
      border-bottom: 2.5px solid #c89b3c;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }
    .year-header-left {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    .year-header h2 {
      font-family: 'Playfair Display', Georgia, serif;
      color: #ffffff;
      margin: 0;
      font-size: 14pt;
    }
    .year-header .academic-year {
      font-size: 8.5pt;
      color: #cbd5e1;
      font-weight: 600;
    }
    .year-header .ks-badge {
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(200,155,60,0.6);
      color: #f3d078;
      font-size: 7.4pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 2.5px 9px;
      border-radius: 2px;
    }

    .table-container {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
    }

    table.overview-table {
      width: 100%;
      height: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      border: 1px solid #94a3b8;
      border-top: none;
    }
    table.overview-table th, table.overview-table td {
      border: 1px solid #cbd5e1;
      vertical-align: top;
      text-align: left;
      padding: 4px 6px;
    }
    th.term-header {
      background: #0f172a;
      color: #f8fafc;
      text-align: center !important;
      font-weight: 700;
      font-size: 8pt;
      letter-spacing: 0.04em;
      padding: 4px 5px;
      height: 22px;
    }
    th.term-corner {
      background: #1e293b;
      color: #f3d078;
      font-weight: 800;
      font-size: 7.2pt;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      text-align: center !important;
      vertical-align: middle !important;
      width: 10.5%;
    }
    .row-header {
      background: #faf8f5 !important;
      font-weight: 800;
      width: 10.5%;
      text-align: center !important;
      font-size: 7pt;
      color: #0f2440;
      vertical-align: middle !important;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 3px 4px;
      border-right: 1.5px solid #94a3b8;
    }
    tr.topic-row td {
      background: #f8fafc !important;
      vertical-align: middle !important;
      border-bottom: 1.5px solid #0f2440;
      height: 28px;
    }
    .topic-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 800;
      color: #0f2440;
      display: block;
      font-size: 8.6pt;
      line-height: 1.18;
    }
    .badge-inline {
      display: inline-block;
      font-size: 6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 0.5px 4px;
      border-radius: 2px;
      margin-right: 3px;
    }
    .badge-vocab { background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe; }
    .badge-skills { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .badge-assess { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
    .cell-line { margin-bottom: 2.5px; }
    .cell-line:last-child { margin-bottom: 0; }

    /* Calibrated Font Sizes and Spacing per Year Group */
    .year-ks2-table { font-size: 5.5pt; line-height: 1.16; }
    .year-ks2-table td, .year-ks2-table th { padding: 2px 3.5px; }
    .year-ks2-table .topic-title { font-size: 6.4pt; }
    .year-ks2-table .row-header { font-size: 5.8pt; }
    .year-ks2-table .badge-inline { font-size: 5.2pt; padding: 0px 2.5px; }

    .year-7-table { font-size: 8.4pt; line-height: 1.32; }
    .year-7-table td, .year-7-table th { padding: 5px 7px; }
    .year-7-table .topic-title { font-size: 9.8pt; }

    .year-8-table { font-size: 7.4pt; line-height: 1.26; }
    .year-8-table td, .year-8-table th { padding: 4px 6px; }
    .year-8-table .topic-title { font-size: 8.8pt; }

    .year-9-table { font-size: 6.8pt; line-height: 1.22; }
    .year-9-table td, .year-9-table th { padding: 3px 4.5px; }
    .year-9-table .topic-title { font-size: 7.8pt; }
    .year-9-table .row-header { font-size: 6.5pt; }
    .year-9-table .badge-inline { font-size: 5.7pt; padding: 0.5px 3px; }

    .year-10-table { font-size: 8.6pt; line-height: 1.34; }
    .year-10-table td, .year-10-table th { padding: 6px 8px; }
    .year-10-table .topic-title { font-size: 10.2pt; }

    .year-11-table { font-size: 7.9pt; line-height: 1.28; }
    .year-11-table td, .year-11-table th { padding: 4.5px 7px; }
    .year-11-table .topic-title { font-size: 9.2pt; }
  `;

  let html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>The History Revision Hub - Whole School History Curriculum Overview</title>
    <style>${css}</style>
  </head>
  <body class="ed-screen-preview">
    <!-- COVER PAGE -->
    <div class="ed-page ed-landscape tab-cover">
      <div class="tab-cover-inner" data-department-name="${escapeHtml(defaultSchool)}">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5px solid #0f2440; padding-bottom: 5px;">
          <span style="font-size: 8.5pt; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #0f2440;" class="school-brand-target">${escapeHtml(defaultSchool)}</span>
          <span style="font-size: 7.5pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #b45309;">Whole-School Curriculum Architecture &bull; 2026–2027</span>
        </div>

        <div class="tab-cover-center">
          <span class="ed-cover-kicker">Academic Curriculum Framework</span>
          <h1 class="tab-cover-title">Whole-School History<br>Curriculum Overview</h1>
          <div class="tab-cover-sub">Sequential Term-by-Term Mapping Across Key Stages 2, 3 &amp; 4</div>
          <div class="ed-cover-rule"></div>

          <!-- Inline SVG Key Stage Progression Ribbon -->
          <div style="max-width: 220mm; margin: 0 auto;">
            <svg viewBox="0 0 700 68" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Key Stage Progression Ribbon">
              <rect x="8" y="6" width="214" height="54" rx="3" fill="#faf8f5" stroke="#065f46" stroke-width="1.4" />
              <text x="115" y="23" text-anchor="middle" fill="#065f46" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">KEY STAGE 2 (PRIMARY)</text>
              <text x="115" y="37" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.3" font-weight="600">12 Dual-Scaffolded Enquiries</text>
              <text x="115" y="50" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">Chronology, Artefacts &amp; Global Civilisations</text>

              <line x1="224" y1="33" x2="240" y2="33" stroke="#b45309" stroke-width="2" />
              <polygon points="240,29.5 246,33 240,36.5" fill="#b45309" />

              <rect x="247" y="6" width="206" height="54" rx="3" fill="#faf8f5" stroke="#0f2440" stroke-width="1.4" />
              <text x="350" y="23" text-anchor="middle" fill="#0f2440" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">KEY STAGE 3 (YEARS 7–9)</text>
              <text x="350" y="37" text-anchor="middle" fill="#1e293b" font-family="Inter, sans-serif" font-size="7.3" font-weight="600">12 Chronological &amp; Thematic Units</text>
              <text x="350" y="50" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="6.8">AD 43–Present • Open Cornell &amp; Thinking Labs</text>

              <line x1="455" y1="33" x2="471" y2="33" stroke="#b45309" stroke-width="2" />
              <polygon points="471,29.5 477,33 471,36.5" fill="#b45309" />

              <rect x="478" y="6" width="214" height="54" rx="3" fill="#0f2440" stroke="#c89b3c" stroke-width="1.4" />
              <text x="585" y="23" text-anchor="middle" fill="#f3d078" font-family="Inter, sans-serif" font-size="8.2" font-weight="800">KEY STAGE 4 (GCSE 9–1)</text>
              <text x="585" y="37" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.3" font-weight="600">Edexcel 1HI0 • AQA 8145 • OCR J198</text>
              <text x="585" y="50" text-anchor="middle" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="6.8">Spec Word-Locked Mastery &amp; Mock Suites</text>
            </svg>
          </div>
        </div>

        <div style="border-top: 1px solid #cbd5e1; padding-top: 7px; display: flex; justify-content: space-between; align-items: center; font-size: 7.4pt; color: #475569; font-weight: 700;">
          <span>THE HISTORY REVISION HUB &bull; SINGLE SOURCE OF TRUTH: CURRICULUM_META.JSON</span>
          <span>STRICT INSTITUTIONAL NEUTRALITY &bull; PAGE 1 OF ${totalPages}</span>
        </div>
      </div>
    </div>
`;

  curriculumMeta.yearGroups.forEach((yg, idx) => {
    const isKs2 = yg.ks.toLowerCase().includes('key stage 2');
    const isKs4 = yg.ks.includes('4');
    const yearClass = getYearTableClass(yg);
    const units = yg.units;
    const isLongList = isKs2 && units.length > 6;

    // For KS2 (12 units across 2 cohorts or overview), show a clean 2-column grid card layout if >6 units so it never overflows
    if (isLongList) {
      const cardsHtml = units
        .map(
          (unit) => `
          <div style="border: 1px solid #cbd5e1; border-left: 3px solid #0f2440; border-radius: 3px; padding: 4px 6px; background: #ffffff;">
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:4px;">
              <span style="font-family:'Playfair Display', serif; font-weight:800; font-size:7.6pt; color:#0f2440;">${escapeHtml(unit.shortTitle)}</span>
              <span style="font-size:6.2pt; font-weight:700; color:#b45309; white-space:nowrap;">${escapeHtml((unit.terms || []).join(' / '))}</span>
            </div>
            <div style="font-size:6.4pt; color:#334155; line-height:1.22; margin: 1.5px 0;">${escapeHtml(unit.summary.length > 185 ? unit.summary.slice(0, 182) + '...' : unit.summary)}</div>
            <div style="font-size:6.0pt; color:#475569;"><strong>Skills:</strong> ${escapeHtml((unit.skills || []).slice(0, 3).join(' • '))}</div>
          </div>`,
        )
        .join('');

      html += `    <div class="ed-page ed-landscape">
      <div class="ed-page-body">
        <div class="ed-masthead" data-department-name="${escapeHtml(defaultSchool)}" style="margin-bottom: 4px;">
          <span class="ed-masthead-brand">THE HISTORY REVISION HUB &bull; <span class="school-brand-target">${escapeHtml(defaultSchool)}</span></span>
          <span class="ed-masthead-meta">Whole-School Curriculum Overview &bull; ${escapeHtml(yg.year)}</span>
        </div>
        <div class="year-header" style="margin-bottom: 5px;">
          <div class="year-header-left">
            <h2>${escapeHtml(yg.year)} History Curriculum Overview (${units.length} Enquiries)</h2>
            <span class="academic-year">2026–2027</span>
          </div>
          <div class="ks-badge">${escapeHtml(yg.ks)}</div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; flex: 1; align-content: start;">
          ${cardsHtml}
        </div>
      </div>
      <div class="ed-footer" style="margin-top: 4px; padding-top: 3px;">
        <span>The History Revision Hub &bull; Whole-School Curriculum Map 2026–2027</span>
        <span>${escapeHtml(yg.year)} &bull; ${escapeHtml(yg.ks)} &bull; <span class="ed-page-pill">Page ${idx + 2} of ${totalPages}</span></span>
      </div>
    </div>\n`;
      return;
    }

    html += `    <div class="ed-page ed-landscape">
      <div class="ed-page-body">
        <div class="ed-masthead" data-department-name="${escapeHtml(defaultSchool)}" style="margin-bottom: 4px;">
          <span class="ed-masthead-brand">THE HISTORY REVISION HUB &bull; <span class="school-brand-target">${escapeHtml(defaultSchool)}</span></span>
          <span class="ed-masthead-meta">Whole-School Curriculum Overview &bull; ${escapeHtml(yg.year)}</span>
        </div>
        <div class="year-header">
          <div class="year-header-left">
            <h2>${escapeHtml(yg.year)} History Curriculum Overview</h2>
            <span class="academic-year">2026–2027</span>
          </div>
          <div class="ks-badge">${escapeHtml(yg.ks)}</div>
        </div>
        <div class="table-container ${yearClass}">
          <table class="overview-table">
            <tr>
              <th class="term-corner">Term</th>
              <th class="term-header" style="width: 14.9%">Autumn 1</th>
              <th class="term-header" style="width: 14.9%">Autumn 2</th>
              <th class="term-header" style="width: 14.9%">Spring 1</th>
              <th class="term-header" style="width: 14.9%">Spring 2</th>
              <th class="term-header" style="width: 14.9%">Summer 1</th>
              <th class="term-header" style="width: 14.9%">Summer 2</th>
            </tr>
            <tr class="topic-row">
              <td class="row-header">Topic &amp; Enquiry</td>
`;
    for (const unit of units) {
      const span = unit.terms.length;
      html += `              <td colspan="${span}"><span class="topic-title">${escapeHtml(unit.shortTitle)}</span></td>\n`;
    }
    html += `            </tr>
            <tr>
              <td class="row-header">Summary of Objectives</td>
`;
    for (const unit of units) {
      const span = unit.terms.length;
      html += `              <td colspan="${span}">${escapeHtml(unit.summary)}</td>\n`;
    }
    html += `            </tr>
            <tr>
              <td class="row-header">Knowledge &amp; Skills</td>
`;
    for (const unit of units) {
      const span = unit.terms.length;
      const vocabStr = unit.vocab
        ? `<div class="cell-line"><span class="badge-inline badge-vocab">KEY VOCAB</span>${escapeHtml(unit.vocab)}</div>`
        : '';
      const skillsStr = unit.skills
        ? `<div class="cell-line"><span class="badge-inline badge-skills">SKILLS</span>${escapeHtml(unit.skills.join(', '))}</div>`
        : '';
      html += `              <td colspan="${span}">${vocabStr}${skillsStr}</td>\n`;
    }
    html += `            </tr>
            <tr>
              <td class="row-header">Assessment</td>
`;
    for (const unit of units) {
      const span = unit.terms.length;
      const assess = cleanKs3AssessmentText(unit.assessment, isKs4);
      html += `              <td colspan="${span}"><span class="badge-inline badge-assess">ASSESSMENT</span>${escapeHtml(assess)}</td>\n`;
    }
    html += `            </tr>
            <tr>
              <td class="row-header">SMSC</td>
`;
    for (const unit of units) {
      const span = unit.terms.length;
      html += `              <td colspan="${span}">${unit.smsc}</td>\n`;
    }
    html += `            </tr>
            <tr>
              <td class="row-header">Careers</td>
`;
    for (const unit of units) {
      const span = unit.terms.length;
      html += `              <td colspan="${span}">${escapeHtml(unit.careers || '')}</td>\n`;
    }
    html += `            </tr>
          </table>
        </div>
      </div>
      <div class="ed-footer" style="margin-top: 4px; padding-top: 3px;">
        <span>The History Revision Hub &bull; Whole-School Curriculum Map 2026–2027</span>
        <span>${escapeHtml(yg.year)} &bull; ${escapeHtml(yg.ks)} &bull; <span class="ed-page-pill">Page ${idx + 2} of ${totalPages}</span></span>
      </div>
    </div>
`;
  });

  html += `${renderSchoolCustomizerScript()}
  </body>
</html>\n`;
  return html;
}

(async () => {
  const defaultSchool = getDefaultSchoolName();
  const totalPages = meta.yearGroups.length + 1;
  const tabularHtml = generateTabularHTML(meta, defaultSchool);

  console.log('Exporting Tabular Overview PDF (A4 Landscape, 0px overflow gate)...');
  const staticServer = await startLocalStaticServer(publicDir);
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: getChromeExecutablePath(),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const res = await renderHtmlToVerifiedPdf({
      browser,
      publicDir,
      baseUrl: staticServer.baseUrl,
      html: tabularHtml,
      htmlOutPath: tabularHtmlPath,
      pdfOutPath: tabularPdfPath,
      expectedPages: totalPages,
      pageSelector: '.ed-page',
      viewport: { width: 1123, height: 794, deviceScaleFactor: 2 },
      pdfOptions: { format: 'A4', landscape: true, printBackground: true, margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' } },
      screenshotDir: SCREENSHOT_DIR,
      screenshotPrefix: 'tabular',
      screenshotPages: [1, 3, 5],
    });
    console.log(
      `  [OK] curriculum_overview_tabular.pdf (${res.numpages}/${totalPages}p, ${(res.bytes / 1024).toFixed(1)} KB, 0px overflow)`,
    );
  } finally {
    await browser.close();
    await staticServer.close();
  }

  console.log('\nGenerating Scheme of Work Documents & PDFs...');
  execSync('node scripts/generate_scheme_of_work.cjs', {
    stdio: 'inherit',
    cwd: ROOT_DIR,
  });

  if (FULL_SYNC) {
    console.log('\n[--full-sync] Building Database, Pupil Tracker & Running Asset Checks...');
    execSync('node scripts/build_database.cjs', { stdio: 'inherit', cwd: ROOT_DIR });
    execSync('node scripts/generate_tracker_v2.mjs', { stdio: 'inherit', cwd: ROOT_DIR });
    execSync('node scripts/verify_images.cjs', { stdio: 'inherit', cwd: ROOT_DIR });
    execSync('node scripts/verify_asset_paths.cjs', { stdio: 'inherit', cwd: ROOT_DIR });
    execSync('node scripts/verify_vault_answers.cjs', { stdio: 'inherit', cwd: ROOT_DIR });
  }

  try {
    const { syncAdminPdfsToDrive } = require('./sync_admin_pdfs_to_drive.cjs');
    syncAdminPdfsToDrive();
  } catch (err) {
    console.warn('Warning syncing to Google Drive:', err.message);
  }

  console.log('\nUNIFIED CURRICULUM DOCUMENT SYNC COMPLETED SUCCESSFULLY.');
})();
