/**
 * scripts/render_aqa_conflict_ww1_teacher_guide.cjs
 *
 * Compiles:
 *  1. 13-Page Walk-In Teacher Guide & Scheme of Work (`public/pdfs/aqa_conflict_ww1_scheme_of_work.pdf` + HTML mirrors)
 *     reusing `render_secondary_teacher_guides.cjs` with `aqa_conflict_ww1` metadata injected in memory (0 shared file edits).
 *  2. Commercial Source & Visual Provenance Register (`public/pdfs/aqa_conflict_ww1/aqa_conflict_ww1_source_bibliography.pdf`)
 *     from `data/rights/aqa_conflict_ww1_rights.json`.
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
  <title>Conflict and Tension, 1894–1918 (AQA 8145/1B/A) — Master Commercial Provenance Register</title>
  <style>
    @page { size: A4 landscape; margin: 10mm 12mm; }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #0f172a; margin: 0; font-size: 7.4pt; line-height: 1.26; }
    .hdr { border-bottom: 2.5px solid #7f1d1d; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 13pt; margin: 0; font-weight: 900; text-transform: uppercase; color: #7f1d1d; }
    .sub { font-size: 7.8pt; color: #475569; margin-top: 2px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #7f1d1d; color: #ffffff; text-align: left; padding: 4px 6px; font-size: 7pt; text-transform: uppercase; }
    td { border-bottom: 1px solid #cbd5e1; padding: 3.5px 6px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
  </style>
</head>
<body>
  <div class="hdr" data-department-name="The History Department">
    <div>
      <h1><span class="school-brand-target">The History Department</span> &bull; Commercial Visual &amp; Source Provenance Register</h1>
      <div class="sub">AQA GCSE (9–1) History Paper 1 Section B Option BA (8145/1B/A): Conflict and Tension: The First World War, 1894–1918 &bull; ${rightsData.total_sources} Verified Assets (Zero AI Imagery)</div>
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

  UNIT_META.aqa_conflict_ww1 = {
    stage: 'GCSE',
    cohortBadge: 'AQA GCSE (9–1) History • Paper 1 Section B Option BA (8145/1B/A)',
    accent: '#7f1d1d',
    accentDark: '#0f172a',
    accentSoft: '#fef2f2',
    accentBorder: '#fecaca',
    curriculumFocus:
      'AQA GCSE (9–1) History Paper 1 Section B Option BA: Conflict and Tension: The First World War, 1894–1918 (Part 1: Causes of WWI 1894–1914; Part 2: Trench Stalemate & Wider War 1914–1917; Part 3: Ending the War 1917–1918).',
    disciplinaryThreads:
      'AQA Paper 1B Tariffs (40 Marks + 4 SPaG = 44 Marks • 60 Mins): Q1 Source Analysis (4m AO3), Q2 Utility of Sources B & C (12m AO3 Content + Provenance + Own Knowledge), Q3 Write an Account (8m AO1/AO2), Q4 Statement Essay (16m + 4 SPaG AO1/AO2).',
    summaryFallback:
      'Provides walk-in lesson cribs across all 12 canonical enquiries spanning the Alliance System, Weltpolitik and the Dreadnought naval race, Moroccan and Balkan crises, Sarajevo and the July Crisis, the Schlieffen Plan, trench stalemate and new technology, Verdun, Somme, Passchendaele, Gallipoli and the War at Sea, Russia’s exit and US entry, Ludendorff’s Spring Offensive, Amiens and the Hundred Days, and Germany’s November 1918 Armistice.',
    safeguardingDefault:
      'Pastoral & Historical Safeguarding Note: Teach the human cost of industrial attrition at Verdun, the Somme, Passchendaele, and Gallipoli alongside civilian hardship during Germany’s blockade Turnip Winter with solemn historical dignity. Emphasise diverse global participation—including Indian, ANZAC, Canadian, British West Indies Regiment, and Chinese Labour Corps contributors, African porters, and women such as Edith Cavell, Flora Sandes, Dr Elsie Inglis, and Vera Brittain.',
  };

  CATALOG_MAP.aqa_conflict_ww1 = {
    textbook: { pages: '28 Pages (or 3 × 12p)' },
    workbook: {
      pages: '32 Pages (Unified Saddle-Stitch)',
      markSchemePdfUrl: '/pdfs/aqa_conflict_ww1_pupil_workbook_markscheme.pdf',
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
    const res = await compileUnitTeacherGuide(browser, 'aqa_conflict_ww1');
    console.log(
      `✅ Compiled Walk-In Teacher Guide & SoW: ${res.actualPdfPages}/${res.expectedPages} pages, ${res.maxOverflowPx}px overflow, minBody ${res.minBodyPt}pt (${res.sizeKb} KB)`,
    );

    const rightsData = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data', 'rights', 'aqa_conflict_ww1_rights.json'), 'utf8'),
    );
    const bibHtml = buildBibliographyHtml(rightsData);
    const bibOutDir = path.join(ROOT, 'public', 'pdfs', 'aqa_conflict_ww1');
    fs.mkdirSync(bibOutDir, { recursive: true });
    const bibPdfPath = path.join(bibOutDir, 'aqa_conflict_ww1_source_bibliography.pdf');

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
