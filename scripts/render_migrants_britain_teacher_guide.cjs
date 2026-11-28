/**
 * scripts/render_migrants_britain_teacher_guide.cjs
 *
 * Compiles:
 *  1. Walk-In Teacher Guide & Scheme of Work (`public/pdfs/migrants_britain_scheme_of_work.pdf` + HTML mirrors)
 *     reusing `render_secondary_teacher_guides.cjs` with `migrants_britain` metadata injected in memory (0 shared file edits).
 *  2. Commercial Source & Visual Provenance Register (`public/pdfs/migrants_britain/migrants_britain_source_bibliography.pdf`)
 *     from `data/rights/migrants_britain_rights.json`.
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
    .replace(/unitId === 'edexcel_medicine'/g, "(unitId === 'edexcel_medicine' || unitId === 'migrants_britain')")
    .replace(/Targeted Diagnostic Hinge Question/gi, 'Targeted Class Discussion Check')
    .replace(
      /<\/style>/,
      'thead th { color: #ffffff !important; }\n[data-page-kind="overview"] tbody td { padding-top: 0.58mm !important; padding-bottom: 0.58mm !important; line-height: 1.14 !important; }\n</style>',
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
  <title>Migrants in Britain &amp; Notting Hill (1HI0/13) — Master Commercial Provenance Register</title>
  <style>
    @page { size: A4 landscape; margin: 10mm 12mm; }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #0f172a; margin: 0; font-size: 7.4pt; line-height: 1.26; }
    .hdr { border-bottom: 2.5px solid #0f172a; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 12.8pt; margin: 0; font-weight: 900; text-transform: uppercase; }
    .sub { font-size: 7.6pt; color: #475569; margin-top: 2px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #0f172a; color: #ffffff; text-align: left; padding: 4px 6px; font-size: 6.9pt; text-transform: uppercase; }
    td { border-bottom: 1px solid #cbd5e1; padding: 3.2px 6px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
  </style>
</head>
<body>
  <div class="hdr" data-department-name="The History Department">
    <div>
      <h1><span class="school-brand-target">The History Department</span> &bull; Commercial Visual &amp; Source Provenance Register</h1>
      <div class="sub">Pearson Edexcel GCSE (9–1) History Paper 1 Option 13 (1HI0/13): Migrants in Britain, c800–present &amp; Notting Hill, c1948–c1970 &bull; ${rightsData.total_sources} Verified Assets (Zero AI Imagery)</div>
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

  UNIT_META.migrants_britain = {
    stage: 'GCSE',
    cohortBadge: 'Pearson Edexcel GCSE (9–1) • Paper 1 Thematic & Historic Environment Option 13 (1HI0/13)',
    accent: '#0f766e',
    accentDark: '#134e4a',
    accentSoft: '#f0fdfa',
    accentBorder: '#99f6e4',
    curriculumFocus:
      'Pearson Edexcel GCSE (9–1) History Paper 1 Option 13: Migrants in Britain, c800–present (Medieval c800–c1500, Early Modern c1500–c1700, Industrial/Imperial c1700–c1900, Modern c1900–present) and Historic Environment: Notting Hill, c1948–c1970.',
    disciplinaryThreads:
      'Paper 1 Option 13 Tariffs (56m, 1h 20m): Section A Notting Hill — Q1 Two Features (4m), Q2(a) Source Utility (8m), Q2(b) Archival Follow-Up (4m); Section B Thematic — Q3 Similarity/Difference (4m), Q4 Explain Why (12m), Q5/Q6 Evaluative Essay (16m + 4 SPaG).',
    summaryFallback:
      'Provides walk-in lesson cribs across all 20 canonical enquiries from Viking Jorvik, medieval Jewish financiers, Flemish/Huguenot weavers, free Black Tudors, Irish Liverpool, lascars, ayahs, and East End Jewish workshops to Windrush, the 1963 Bristol Bus Boycott, Ugandan Asians in Leicester, and Notting Hill (c1948–c1970).',
    safeguardingDefault:
      'Pastoral, Safeguarding & Impartiality Note: Teach antisemitic pogroms/expulsions, transatlantic enslavement, and racist violence (including 1958 Notting Hill riots and Kelso Cochrane’s murder) with solemn historical dignity, centering migrant humanity, self-help, and legal resistance—never staging perpetrator or racist roleplay.',
  };

  CATALOG_MAP.migrants_britain = {
    textbook: { pages: '5 × 12p Era Textbooks (60p)' },
    workbook: {
      pages: '5 × 16p Era Workbooks (80p)',
      markSchemePdfUrl: '/pdfs/migrants_britain_pupil_workbook_medieval_markscheme.pdf',
    },
    retrieval: { pages: '24p Thematic + 8p Notting Hill', questionsCount: 200 },
    masteryExamPack: { pages: '3 × 56-Mark Paper 1 Mocks' },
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
    const res = await compileUnitTeacherGuide(browser, 'migrants_britain');
    console.log(
      `✅ Compiled Walk-In Teacher Guide & SoW: ${res.actualPdfPages}/${res.expectedPages} pages, ${res.maxOverflowPx}px overflow, minBody ${res.minBodyPt}pt (${res.sizeKb} KB)`,
    );

    const rightsData = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data', 'rights', 'migrants_britain_rights.json'), 'utf8'),
    );
    const bibHtml = buildBibliographyHtml(rightsData);
    const bibOutDir = path.join(ROOT, 'public', 'pdfs', 'migrants_britain');
    fs.mkdirSync(bibOutDir, { recursive: true });
    const bibPdfPath = path.join(bibOutDir, 'migrants_britain_source_bibliography.pdf');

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
