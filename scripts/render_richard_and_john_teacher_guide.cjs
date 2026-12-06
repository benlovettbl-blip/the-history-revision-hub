/**
 * scripts/render_richard_and_john_teacher_guide.cjs
 *
 * Compiles the 13-Page Walk-In Teacher Guide & Scheme of Work (`public/pdfs/richard_and_john_scheme_of_work.pdf` + HTML mirrors)
 * reusing `render_secondary_teacher_guides.cjs` with `richard_and_john` metadata injected in memory (0 shared file edits).
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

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

async function main() {
  const { UNIT_META, CATALOG_MAP, compileUnitTeacherGuide } = loadTeacherGuideCompiler();

  UNIT_META.richard_and_john = {
    stage: 'GCSE',
    cohortBadge: 'Pearson Edexcel GCSE (9–1) • Paper 2 British Depth Option B2 (1HI0/B2)',
    accent: '#1e3a8a',
    accentDark: '#0f172a',
    accentSoft: '#eff6ff',
    accentBorder: '#bfdbfe',
    curriculumFocus:
      'Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B Option B2: The reigns of King Richard I and King John, 1189–1216 (KT1 Life & Government 1189–1216; KT2 Involvements Overseas 1189–1204; KT3 King John’s Downfall 1205–16).',
    disciplinaryThreads:
      'Paper 2 Booklet B Tariffs: Q1(a)/(b) Describe One Feature (2×2m), Q2 Explain Why (12m, max 8/12 if <3 aspects), and Q3/Q4 Evaluative Essay (16m, max 11/16 if <3 aspects; 0 SPaG)',
    summaryFallback:
      'Provides walk-in lesson cribs across all 12 canonical enquiries from medieval feudalism, Angevin kingship, sheriffs, towns, and antisemitic pogroms to the Third Crusade, Richard’s 150,000-mark ransom, Chateau Gaillard and the loss of Normandy, the Papal Interdict, Bouvines, Magna Carta at Runnymede, the First Barons’ War, and William Marshal’s 1216–17 regency victory.',
    safeguardingDefault:
      'Pastoral & Historical Framing Note: Teach medieval antisemitism, the 1189–90 London and York pogroms, crusading warfare (Acre captives), and baronial coercion (Maud de Braose) with dignified academic precision, anchoring pupil understanding in historical context.',
  };

  CATALOG_MAP.richard_and_john = {
    textbook: { pages: '28 Pages (or 3 × 12p)' },
    workbook: {
      pages: '48 Pages (3 × 16p)',
      markSchemePdfUrl: '/pdfs/richard_and_john_pupil_workbook_master_markscheme.pdf',
    },
    retrieval: { pages: '16 Pages', questionsCount: 120 },
    masteryExamPack: { pages: '4 × 32-Mark B2 Mocks' },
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
    const res = await compileUnitTeacherGuide(browser, 'richard_and_john');
    console.log(
      `✅ Compiled Walk-In Teacher Guide & SoW: ${res.actualPdfPages}/${res.expectedPages} pages, ${res.maxOverflowPx}px overflow, minBody ${res.minBodyPt}pt (${res.sizeKb} KB)`,
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌ Teacher Guide compile failed:', err);
  process.exit(1);
});
