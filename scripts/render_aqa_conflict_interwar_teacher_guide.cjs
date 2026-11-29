/**
 * scripts/render_aqa_conflict_interwar_teacher_guide.cjs
 *
 * Compiles:
 *  1. 13-Page Walk-In Teacher Guide & Scheme of Work (`public/pdfs/aqa_conflict_interwar_scheme_of_work.pdf` + HTML mirrors)
 *     reusing `render_secondary_teacher_guides.cjs` with `aqa_conflict_interwar` metadata injected in memory (0 shared file edits).
 *  2. Commercial Source & Visual Provenance Register (`public/pdfs/aqa_conflict_interwar/aqa_conflict_interwar_source_bibliography.pdf`)
 *     from `data/rights/aqa_conflict_interwar_rights.json`.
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
  <title>Conflict and Tension, 1918–1939 (AQA 8145/1B/B) — Master Commercial Provenance Register</title>
  <style>
    @page { size: A4 landscape; margin: 10mm 12mm; }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #0f172a; margin: 0; font-size: 7.4pt; line-height: 1.26; }
    .hdr { border-bottom: 2.5px solid #1e3a5f; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 13pt; margin: 0; font-weight: 900; text-transform: uppercase; color: #1e3a5f; }
    .sub { font-size: 7.8pt; color: #475569; margin-top: 2px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #1e3a5f; color: #ffffff; text-align: left; padding: 4px 6px; font-size: 7pt; text-transform: uppercase; }
    td { border-bottom: 1px solid #cbd5e1; padding: 3.5px 6px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
  </style>
</head>
<body>
  <div class="hdr" data-department-name="The History Department">
    <div>
      <h1><span class="school-brand-target">The History Department</span> &bull; Commercial Visual &amp; Source Provenance Register</h1>
      <div class="sub">AQA GCSE (9–1) History Paper 1 Section B Option BB (8145/1B/B): Conflict and Tension: The Inter-War Years, 1918–1939 &bull; ${rightsData.total_sources} Verified Assets (Zero AI Imagery)</div>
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

  UNIT_META.aqa_conflict_interwar = {
    stage: 'GCSE',
    cohortBadge: 'AQA GCSE (9–1) History • Paper 1 Section B Option BB (8145/1B/B)',
    accent: '#1e3a5f',
    accentDark: '#0f172a',
    accentSoft: '#f0f9ff',
    accentBorder: '#bae6fd',
    curriculumFocus:
      'AQA GCSE (9–1) History Paper 1 Section B Option BB: Conflict and Tension: The Inter-War Years, 1918–1939 (Part 1: Peacemaking 1918–1919; Part 2: The League of Nations & International Peace 1920–1936; Part 3: Origins & Outbreak of WWII 1933–1939).',
    disciplinaryThreads:
      'AQA Paper 1B Tariffs (40 Marks + 4 SPaG = 44 Marks • 60 Mins): Q1 Source Analysis (4m AO3), Q2 Utility of Sources B & C (12m AO3 Content + Provenance + Own Knowledge), Q3 Write an Account (8m AO1/AO2), Q4 Statement Essay (16m + 4 SPaG AO1/AO2).',
    summaryFallback:
      'Provides walk-in lesson cribs across all 12 canonical enquiries spanning the November 1918 Armistice, Big Three clashes, Versailles and wider Paris treaties, League Covenant, 1920s disputes and humanitarian commissions, Locarno and the Great Depression, Manchuria and Abyssinia, Hitler’s rearmament and Rhineland gamble, Spain, Anschluss, Munich Appeasement, and the August 1939 Nazi-Soviet Pact.',
    safeguardingDefault:
      'Pastoral & Historical Safeguarding Note: Teach the devastation of WWI, Italian mustard-gas attacks in Ethiopia, the bombing of Guernica in Spain, and the human cost of the Second World War with calm historical dignity. Emphasise multi-perspective agency—including Emperor Haile Selassie I, Chinese and Czech perspectives, and women diplomats such as Dame Rachel Crowdy and Eleanor Rathbone.',
  };

  CATALOG_MAP.aqa_conflict_interwar = {
    textbook: { pages: '28 Pages (or 3 × 12p)' },
    workbook: {
      pages: '32 Pages (Unified Saddle-Stitch)',
      markSchemePdfUrl: '/pdfs/aqa_conflict_interwar_pupil_workbook_markscheme.pdf',
    },
    retrieval: { pages: '16 Pages', questionsCount: 120 },
    masteryExamPack: { pages: '3 × 44-Mark AQA 1B Mocks' },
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
    const res = await compileUnitTeacherGuide(browser, 'aqa_conflict_interwar');
    console.log(
      `✅ Compiled Walk-In Teacher Guide & SoW: ${res.actualPdfPages}/${res.expectedPages} pages, ${res.maxOverflowPx}px overflow, minBody ${res.minBodyPt}pt (${res.sizeKb} KB)`,
    );

    const rightsData = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data', 'rights', 'aqa_conflict_interwar_rights.json'), 'utf8'),
    );
    const bibHtml = buildBibliographyHtml(rightsData);
    const bibOutDir = path.join(ROOT, 'public', 'pdfs', 'aqa_conflict_interwar');
    fs.mkdirSync(bibOutDir, { recursive: true });
    const bibPdfPath = path.join(bibOutDir, 'aqa_conflict_interwar_source_bibliography.pdf');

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
