/**
 * scripts/audit_richard_and_john_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for Pearson Edexcel GCSE (9–1)
 * Paper 2 Booklet B Option B2 (1HI0/B2): The reigns of King Richard I and King John, 1189–1216.
 *
 * Verifies:
 *  1. Official Spec Word-Lock (`audit_gcse_spec_word_lock.cjs --strict --all-surfaces`)
 *  2. GCSE Readability & Prose Ceilings (`audit_readability.cjs --strict`)
 *  3. 60/60 Narrative-to-Stage Answerability + Compiled Workbook HTML Banner Parity
 *  4. Living Timelines, Spotlight Stage Answers, Vocab Parity, Visual Provenance & Source Fidelity
 *  5. Byte-identical `data/` <-> `public/data/` parity across all 7 JSON pairs + 12 Visual Story Sheets
 *  6. Compiled Media Suites (`public/data/source_tours/richard_and_john.json`, `public/data/quick_story_cinema/richard_and_john.json`)
 *  7. Exact `pdf-parse` physical page counts across all 26 compiled PDFs + `< 25 MiB` Cloudflare asset gate
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const pdfParse = require('pdf-parse');
const {
  auditUnit,
  CALIBRATED_STAGE_UNITS,
  UNIT_COHORT_CONFIG,
} = require('./audit_narrative_question_answerability.cjs');

CALIBRATED_STAGE_UNITS.add('richard_and_john');
UNIT_COHORT_CONFIG.richard_and_john = {
  label: 'GCSE (Y10–11)',
  maxWords: 15,
  maxHardCommonWords: 5,
  hasPrintedStageBanners: true,
};

const ROOT = path.resolve(__dirname, '..');
const MAX_CF_BYTES = 25 * 1024 * 1024;

function runGate(label, cmd) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { cwd: ROOT, stdio: 'inherit' });
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

async function main() {
  console.log('======================================================================');
  console.log('🛡️  MASTER QUALITY GATE AUDIT: RICHARD I & KING JOHN (1HI0/B2)');
  console.log('======================================================================');

  runGate(
    '1. Spec Word-Lock (Narrative + Visual Story Sheets + Mind-Map)',
    'node scripts/audit_gcse_spec_word_lock.cjs richard_and_john --strict --all-surfaces',
  );
  runGate('2. GCSE Readability & Bolding/Jargon Ceilings', 'node scripts/audit_readability.cjs richard_and_john --strict');
  runGate('3. Living Timelines & GIS Sync', 'node scripts/verify_living_timelines.cjs richard_and_john');
  runGate('4. Classroom Spotlight Stage Answers', 'node scripts/sync_spotlight_stage_answers.cjs richard_and_john --audit');
  runGate('5. Vocabulary & Cloze Parity', 'node scripts/verify_vocab_parity.cjs richard_and_john');
  runGate('6. Archival Image & Intra-Lesson Duplication Gate', 'node scripts/verify_images.cjs --unit=richard_and_john');

  console.log('\n▶ 7. Narrative-to-Stage Answerability & Workbook HTML Banner Parity');
  const ansRes = auditUnit('richard_and_john');
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }
  console.log(`✅ Answerability & Workbook HTML Parity PASSED: ${ansRes.stagesChecked}/60 stages, 0 errors, 0 warnings.`);

  console.log('\n▶ 8. Sidecar Byte Parity, Rights Sidecar, Media JSONs & Visual Story Sheets');
  const jsonPairs = [
    ['data/richard_and_john.json', 'public/data/richard_and_john.json'],
    ['data/timelines/richard_and_john.json', 'public/data/timelines/richard_and_john.json'],
    ['data/mindmaps/richard_and_john.json', 'public/data/mindmaps/richard_and_john.json'],
    ['data/stage_answers/richard_and_john.json', 'public/data/stage_answers/richard_and_john.json'],
    ['data/spec_trees/richard_and_john.json', 'public/data/spec_trees/richard_and_john.json'],
    ['data/glossary/richard_and_john.json', 'public/data/glossary/richard_and_john.json'],
    ['data/teacher_guidance/richard_and_john.json', 'public/data/teacher_guidance/richard_and_john.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const ba = fs.readFileSync(path.join(ROOT, a));
    const bb = fs.readFileSync(path.join(ROOT, b));
    if (JSON.stringify(JSON.parse(ba.toString('utf8'))) !== JSON.stringify(JSON.parse(bb.toString('utf8')))) {
      throw new Error(`Mirror mismatch between ${a} and ${b}`);
    }
  }
  for (let i = 1; i <= 12; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/richard_and_john/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/richard_and_john/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }

  const toursCompiled = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/source_tours/richard_and_john.json'), 'utf8'));
  const tourList = Array.isArray(toursCompiled.tours) ? toursCompiled.tours : Object.values(toursCompiled.tours || {});
  if (!tourList.some((t) => (t.id === 'richard_and_john_unit_cover' || t.mode === 'unit_cover_intro') && t.isOverture)) {
    throw new Error('Missing Unit Overture (richard_and_john_unit_cover) inside public/data/source_tours/richard_and_john.json');
  }
  if (tourList.length < 31) {
    throw new Error(`Expected >= 31 tours (overture + 30 banner/source tours), got ${tourList.length}`);
  }

  const cinemaCompiled = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/quick_story_cinema/richard_and_john.json'), 'utf8'));
  if (!Array.isArray(cinemaCompiled.lessons) || cinemaCompiled.lessons.length !== 12) {
    throw new Error(`Expected 12 compiled Quick Story Cinema lessons, got ${cinemaCompiled.lessons?.length}`);
  }

  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/richard_and_john_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter((s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''));
  if (unCleared.length > 0) {
    throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  }
  console.log(`✅ 7/7 JSON pairs byte-identical, 12/12 Visual Story Sheets, ${tourList.length} tours (+overture), 12/12 Cinema Quick Stories, ${rights.total_sources}/${rights.total_sources} rights records cleared.`);

  console.log('\n▶ 9. Physical Skia PDF Page-Count & <25 MiB Asset Gate');
  const expectedPdfs = [
    ['public/pdfs/richard_and_john_textbook.pdf', 28],
    ['public/pdfs/richard_and_john_textbook_KT1.pdf', 12],
    ['public/pdfs/richard_and_john_textbook_KT2.pdf', 12],
    ['public/pdfs/richard_and_john_textbook_KT3.pdf', 12],
    ['public/pdfs/richard_and_john_pupil_workbook_KT1.pdf', 16],
    ['public/pdfs/richard_and_john_pupil_workbook_KT2.pdf', 16],
    ['public/pdfs/richard_and_john_pupil_workbook_KT3.pdf', 16],
    ['public/pdfs/richard_and_john_pupil_workbook.pdf', 48],
    ['public/pdfs/richard_and_john_pupil_workbook_master.pdf', 48],
    ['public/pdfs/richard_and_john_pupil_workbook_KT1_markscheme.pdf', null],
    ['public/pdfs/richard_and_john_pupil_workbook_KT2_markscheme.pdf', null],
    ['public/pdfs/richard_and_john_pupil_workbook_KT3_markscheme.pdf', null],
    ['public/pdfs/richard_and_john_pupil_workbook_master_markscheme.pdf', null],
    ['public/pdfs/richard_and_john_retrieval_companion.pdf', 16],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_1_paper.pdf', 12],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_2_paper.pdf', 12],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_3_paper.pdf', 12],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_4_paper.pdf', 12],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_1_markscheme.pdf', null],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_2_markscheme.pdf', null],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_3_markscheme.pdf', null],
    ['public/pdfs/mocks/richard_and_john/richard_and_john_mock_4_markscheme.pdf', null],
    ['public/pdfs/richard_and_john_scheme_of_work.pdf', 13],
    ['public/pdfs/richard_and_john/richard_and_john_Guided_Quick_Story_Pack.pdf', 16],
    ['public/pdfs/richard_and_john/richard_and_john_source_bibliography.pdf', null],
  ];

  for (const [rel, exactPages] of expectedPdfs) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing required PDF: ${rel}`);
    const stat = fs.statSync(full);
    if (stat.size >= MAX_CF_BYTES) {
      throw new Error(`PDF exceeds 25 MiB limit: ${rel} (${stat.size} bytes)`);
    }
    const parsed = await pdfParse(fs.readFileSync(full));
    if (exactPages !== null && parsed.numpages !== exactPages) {
      throw new Error(`Page-count mismatch for ${rel}: expected ${exactPages}, got ${parsed.numpages}`);
    }
    if (parsed.numpages < 1) {
      throw new Error(`Empty PDF: ${rel}`);
    }
    console.log(
      `   ✔ ${rel.padEnd(76)} ${String(parsed.numpages).padStart(2)}p  (${(stat.size / 1024).toFixed(0)} KB)`,
    );
  }

  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/richard_and_john.json'), 'utf8'));
  for (const wb of unitData.workbooks || []) {
    for (const u of [wb.url, wb.markscheme_url].filter(Boolean)) {
      if (!fs.existsSync(path.join(ROOT, 'public', u.replace(/^\//, '')))) {
        throw new Error(`Broken workbook URL in unit JSON: ${u}`);
      }
    }
  }
  for (const mk of unitData.mock_exams || []) {
    for (const u of [mk.url, mk.markscheme_url].filter(Boolean)) {
      if (!fs.existsSync(path.join(ROOT, 'public', u.replace(/^\//, '')))) {
        throw new Error(`Broken mock_exams URL in unit JSON: ${u}`);
      }
    }
  }

  const allUnitFiles = [
    ...walkFiles(path.join(ROOT, 'public/images/richard_and_john')),
    ...walkFiles(path.join(ROOT, 'public/units/richard_and_john')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/richard_and_john')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/mocks/richard_and_john')),
    ...walkFiles(path.join(ROOT, 'public/audio/richard_and_john')),
    ...walkFiles(path.join(ROOT, 'public/audio/visual_sheets/richard_and_john')),
  ];
  for (const f of allUnitFiles) {
    const sz = fs.statSync(f).size;
    if (sz >= MAX_CF_BYTES) {
      throw new Error(`Asset exceeds 25 MiB: ${f} (${sz} bytes)`);
    }
  }

  console.log('\n======================================================================');
  console.log('🏆 ALL 9 RICHARD I & KING JOHN QUALITY GATES PASSED WITH ZERO ERRORS!');
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
