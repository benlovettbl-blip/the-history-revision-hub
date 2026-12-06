/**
 * scripts/render_henry_viii_ministers_teacher_guide.cjs
 *
 * Compiles:
 *  1. 13-Page Walk-In Teacher Guide & Scheme of Work (`public/pdfs/henry_viii_ministers_scheme_of_work.pdf` + HTML mirrors)
 *     reusing `render_secondary_teacher_guides.cjs` with `henry_viii_ministers` metadata injected in memory (0 shared file edits).
 *  2. Commercial Source & Visual Provenance Register (`public/pdfs/henry_viii_ministers/henry_viii_ministers_source_bibliography.pdf`)
 *     from `data/rights/henry_viii_ministers_rights.json`.
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');

function loadTeacherGuideCompiler() {
  const src = fs
    .readFileSync(path.join(__dirname, 'render_secondary_teacher_guides.cjs'), 'utf8')
    .replace(/^#!.*\r?\n/, '')
    .replace(/Targeted Diagnostic Hinge Question/gi, 'Targeted Class Discussion Check')
    .replace(
      /<\/style>/,
      'thead th { color: #ffffff !important; }\n[data-page-kind="overview"] tbody td { padding-top: 0.68mm !important; padding-bottom: 0.68mm !important; line-height: 1.16 !important; }\n</style>',
    );
  const cutIdx = src.indexOf('async function main()');
  const libraryCode =
    src.slice(0, cutIdx) +
    '\nmodule.exports = { UNIT_META, CATALOG_MAP, compileUnitTeacherGuide };\n';
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', libraryCode);
  fn(
    require,
    mod,
    mod.exports,
    __dirname,
    path.join(__dirname, 'render_secondary_teacher_guides.cjs'),
  );
  return mod.exports;
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBibliographyHtml(rightsData) {
  const rows = (rightsData.sources || [])
    .map(
      (r, idx) => `
      <tr>
        <td style="text-align:center;font-weight:700;">${idx + 1}</td>
        <td style="font-weight:700;white-space:nowrap;">${r.lesson_num === 0 ? 'Unit' : `L${r.lesson_num}`} &bull; ${esc(r.source_id)}</td>
        <td><strong>${esc(r.artifact_title)}</strong><br><span style="color:#475569;font-size:6.8pt;">${esc(r.creator)} (${esc(r.date)})</span></td>
        <td>${esc(r.repository)}<br><span style="color:#64748b;font-size:6.5pt;">${esc(r.accession_id)}</span></td>
        <td style="font-weight:700;color:#065f46;">${esc(r.rights_status)}</td>
      </tr>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Henry VIII &amp; his Ministers (1HI0/B3) — Master Commercial Provenance Register</title>
  <style>
    @page { size: A4 landscape; margin: 10mm 12mm; }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #0f172a; margin: 0; font-size: 7.5pt; line-height: 1.28; }
    .hdr { border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 13pt; margin: 0; font-weight: 900; text-transform: uppercase; }
    .sub { font-size: 7.8pt; color: #475569; margin-top: 2px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #0f172a; color: #ffffff; text-align: left; padding: 4px 6px; font-size: 7pt; text-transform: uppercase; }
    td { border-bottom: 1px solid #cbd5e1; padding: 3.5px 6px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
  </style>
</head>
<body>
  <div class="hdr" data-department-name="The History Department">
    <div>
      <h1><span class="school-brand-target">The History Department</span> &bull; Commercial Visual &amp; Source Provenance Register</h1>
      <div class="sub">Pearson Edexcel GCSE (9–1) History Paper 2 Option B3 (1HI0/B3): Henry VIII and his Ministers, 1509–40 &bull; ${rightsData.total_sources} Verified Assets (Zero AI Imagery)</div>
    </div>
    <div style="text-align:right;font-size:7pt;font-weight:700;color:#334155;">The History Revision Hub<br>historyrevisionhub.co.uk</div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:28px;text-align:center;">#</th>
        <th style="width:110px;">Lesson / Slot</th>
        <th>Artifact / Source Title &amp; Creator</th>
        <th style="width:190px;">Repository / Accession</th>
        <th style="width:220px;">Commercial Rights Clearance</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

async function main() {
  const { UNIT_META, CATALOG_MAP, compileUnitTeacherGuide } = loadTeacherGuideCompiler();

  UNIT_META.henry_viii_ministers = {
    stage: 'GCSE',
    cohortBadge: 'Pearson Edexcel GCSE (9–1) • Paper 2 British Depth Option B3 (1HI0/B3)',
    accent: '#991b1b',
    accentDark: '#450a0a',
    accentSoft: '#fef2f2',
    accentBorder: '#fecaca',
    curriculumFocus:
      'Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B Option B3: Henry VIII and his Ministers, 1509–40 (KT1 Henry VIII & Wolsey 1509–29; KT2 Henry VIII & Cromwell 1529–40; KT3 The Reformation & its Impact 1529–40).',
    disciplinaryThreads:
      'Paper 2 Booklet B Tariffs: Q1(a)/(b) Describe One Feature (2×2m), Q2 Explain Why (12m, max 8/12 if <3 aspects), and Q3/Q4 Evaluative Essay (16m, max 11/16 if <3 aspects; 0 SPaG)',
    summaryFallback:
      'Provides walk-in lesson cribs across all 12 canonical enquiries from young Henry VIII’s accession, Cardinal Wolsey’s Star Chamber and Amicable Grant, Cloth of Gold, and Blackfriars to Thomas Cromwell’s statutory Break with Rome, Anne Boleyn, Jane Seymour, Privy Council reforms, 800 monastery dissolutions, the 1536 Pilgrimage of Grace, and Cromwell’s 1540 execution.',
    safeguardingDefault:
      'Pastoral & Historical Framing Note: Teach Tudor state executions (Barton, Carthusian monks, Fisher, More, Anne Boleyn, Aske, Cromwell) and religious persecution with dignified historical clarity, distinguishing sixteenth-century schism from Protestantism and avoiding sensationalism.',
  };

  CATALOG_MAP.henry_viii_ministers = {
    textbook: { pages: '28 Pages (or 3 × 12p)' },
    workbook: {
      pages: '48 Pages (3 × 16p)',
      markSchemePdfUrl: '/pdfs/henry_viii_ministers_pupil_workbook_master_markscheme.pdf',
    },
    retrieval: { pages: '16 Pages', questionsCount: 120 },
    masteryExamPack: { pages: '4 × 32-Mark B3 Mocks' },
  };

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
    const res = await compileUnitTeacherGuide(browser, 'henry_viii_ministers');
    console.log(
      `✅ Compiled Walk-In Teacher Guide & SoW: ${res.actualPdfPages}/${res.expectedPages} pages, ${res.maxOverflowPx}px overflow, minBody ${res.minBodyPt}pt (${res.sizeKb} KB)`,
    );

    const rightsData = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data', 'rights', 'henry_viii_ministers_rights.json'), 'utf8'),
    );
    const bibHtml = buildBibliographyHtml(rightsData);
    const bibOutDir = path.join(ROOT, 'public', 'pdfs', 'henry_viii_ministers');
    fs.mkdirSync(bibOutDir, { recursive: true });
    const bibPdfPath = path.join(bibOutDir, 'henry_viii_ministers_source_bibliography.pdf');

    const page = await browser.newPage();
    await page.setContent(bibHtml, { waitUntil: 'domcontentloaded' });
    await page.pdf({
      path: bibPdfPath,
      format: 'A4',
      landscape: true,
      printBackground: true,
    });
    await page.close();
    const bibParsed = await pdfParse(fs.readFileSync(bibPdfPath));
    console.log(`✅ Compiled Source & Visual Provenance Register (${bibParsed.numpages} pages) -> ${bibPdfPath}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌ Teacher Guide / Bibliography compile failed:', err);
  process.exit(1);
});
