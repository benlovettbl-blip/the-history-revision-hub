/**
 * scripts/render_aqa_cold_war_teacher_guide.cjs
 *
 * Compiles:
 *  1. Walk-In Teacher Guide & Scheme of Work (`public/pdfs/aqa_cold_war_scheme_of_work.pdf` + HTML mirrors)
 *     reusing `render_secondary_teacher_guides.cjs` with `aqa_cold_war` metadata injected in memory (0 shared file edits).
 *  2. Commercial Source & Visual Provenance Register (`public/pdfs/aqa_cold_war/aqa_cold_war_source_bibliography.pdf`)
 *     from `data/rights/aqa_cold_war_rights.json`.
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
    .replace("return cut.replace(/[,;:\\-–—]+$/, '').trim() + '…';", "return cut.replace(/[,;:\\-–—]+$/, '').trim() + '.';")
    .replace(
      /<\/style>/,
      'thead th { color: #ffffff !important; }\n.page { padding-bottom: 5.5mm !important; }\n[data-page-kind="overview"] tbody td { padding-top: 0.68mm !important; padding-bottom: 0.68mm !important; line-height: 1.16 !important; }\n</style>',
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
  <title>Conflict and Tension between East and West, 1945–1972 (AQA 8145/1B/C) — Master Commercial Provenance Register</title>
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
      <div class="sub">AQA GCSE (9–1) History Paper 1 Section B Option BC (8145/1B/C): Conflict and Tension between East and West, 1945–1972 &bull; ${rightsData.total_sources} Verified Assets (Zero AI Imagery)</div>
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

  UNIT_META.aqa_cold_war = {
    stage: 'GCSE',
    cohortBadge: 'AQA GCSE (9–1) History • Paper 1 Section B Option BC (8145/1B/C)',
    accent: '#1e3a5f',
    accentDark: '#0f172a',
    accentSoft: '#f0f9ff',
    accentBorder: '#bae6fd',
    curriculumFocus:
      'AQA GCSE (9–1) History Paper 1 Section B Option BC: Conflict and Tension between East and West, 1945–1972 (Part 1: Origins 1945–1949; Part 2: Development 1949–1960; Part 3: Transformation 1961–1972).',
    disciplinaryThreads:
      'AQA Paper 1B Tariffs (40 Marks + 4 SPaG = 44 Marks • 60 Mins): Q1 Source Analysis (4m AO3), Q2 Utility of Sources B & C (12m AO3 Content + Provenance + Own Knowledge), Q3 Write an Account (8m AO1/AO2), Q4 Statement Essay (16m + 4 SPaG AO1/AO2).',
    summaryFallback:
      'Provides walk-in lesson cribs across all 12 canonical enquiries spanning Yalta, Potsdam, and Hiroshima; the Iron Curtain and Tito’s 1948 Yugoslavia split; US Containment and Soviet blocs; the Berlin Airlift and NATO; Mao’s 1949 revolution and Korea; Dien Bien Phu and early Vietnam; ICBMs, the Warsaw Pact, and the Space Race; Khrushchev’s Thaw, Budapest (1956), and the U-2 Crisis; the Berlin Wall (1961); Cuba (1962); the Prague Spring (1968); and Soviet dissidents, Ostpolitik, Détente, and SALT I (1972).',
    safeguardingDefault:
      'Pastoral & Historical Safeguarding Note: Teach the human devastation of Hiroshima and Nagasaki, civilian suffering in Korea and Vietnam, and Soviet crackdowns in Budapest (1956) and Prague (1968) with calm historical dignity. Foreground multi-perspective voices including Korean, Vietnamese, Hungarian, Czechoslovak, Cuban, and Soviet dissident experiences alongside Cold War summit diplomacy.',
  };

  CATALOG_MAP.aqa_cold_war = {
    textbook: { pages: '28 Pages (or 3 × 12p)' },
    workbook: {
      pages: '32 Pages (Unified Saddle-Stitch)',
      markSchemePdfUrl: '/pdfs/aqa_cold_war_pupil_workbook_markscheme.pdf',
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
    const res = await compileUnitTeacherGuide(browser, 'aqa_cold_war');
    console.log(
      `✅ Compiled Walk-In Teacher Guide & SoW: ${res.actualPdfPages}/${res.expectedPages} pages, ${res.maxOverflowPx}px overflow, minBody ${res.minBodyPt}pt (${res.sizeKb} KB)`,
    );

    const rightsData = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data', 'rights', 'aqa_cold_war_rights.json'), 'utf8'),
    );
    const bibHtml = buildBibliographyHtml(rightsData);
    const bibOutDir = path.join(ROOT, 'public', 'pdfs', 'aqa_cold_war');
    fs.mkdirSync(bibOutDir, { recursive: true });
    const bibPdfPath = path.join(bibOutDir, 'aqa_cold_war_source_bibliography.pdf');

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
