/**
 * scripts/audit_warfare_british_society_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for Pearson Edexcel GCSE (9–1)
 * Paper 1 Option 12 (1HI0/12): Warfare and British society, c1250–present & London and the Second World War, 1939–45.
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

CALIBRATED_STAGE_UNITS.add('warfare_british_society');
UNIT_COHORT_CONFIG.warfare_british_society = {
  label: 'GCSE (Y10–11)',
  maxWords: 15,
  maxHardCommonWords: 5,
  hasPrintedStageBanners: true,
};

const ROOT = path.resolve(__dirname, '..');
const MAX_PDF_BYTES = 25 * 1024 * 1024;

function runGate(label, cmd) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { cwd: ROOT, stdio: 'inherit' });
}

async function main() {
  console.log('======================================================================');
  console.log('🛡️  MASTER QUALITY GATE AUDIT: WARFARE & LONDON WWII (1HI0/12)');
  console.log('======================================================================');

  // 1–8: Official Hub CLI Audits
  runGate(
    '1. Spec Word-Lock (Narrative + Visual Story Sheets + Mind-Map)',
    'node scripts/audit_gcse_spec_word_lock.cjs warfare_british_society --strict --all-surfaces',
  );
  runGate('2. GCSE Readability & Bolding/Jargon Ceilings', 'node scripts/audit_readability.cjs warfare_british_society --strict');
  runGate('3. Living Timelines & GIS Sync', 'node scripts/verify_living_timelines.cjs warfare_british_society');
  runGate('4. Classroom Spotlight Stage Answers', 'node scripts/sync_spotlight_stage_answers.cjs warfare_british_society --audit');
  runGate('5. Vocabulary & Cloze Parity', 'node scripts/verify_vocab_parity.cjs warfare_british_society');
  runGate('6. Archival Image & Intra-Lesson Duplication Gate', 'node scripts/verify_images.cjs --unit=warfare_british_society');
  runGate('7. Guided Source Tours Audit', 'node scripts/audit_all_source_tours.mjs warfare_british_society');
  runGate('8. Commercial Neutrality & Anonymity Sanitization Gate', 'node scripts/verify_sanitization.cjs');

  // 9: 110/110 Answerability + Compiled Workbook HTML Banner Parity
  console.log('\n▶ 9. Narrative-to-Stage Answerability & Workbook HTML Banner Parity');
  const ansRes = auditUnit('warfare_british_society');
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0 || ansRes.stagesChecked !== 110) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }
  console.log(`✅ Answerability & Workbook HTML Parity PASSED: ${ansRes.stagesChecked}/110 stages, 0 errors, 0 warnings.`);

  // 10: Lesson Teacher Notes + 5 Layer 3 Sources + Byte-Identical JSON Pairs + Media Sidecars + 22 Visual Story Sheets + 4 GIS SVGs
  console.log('\n▶ 10. Lesson Architecture, JSON Byte Parity, Media Sidecars & GIS Maps');
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/warfare_british_society.json'), 'utf8'));
  if (!Array.isArray(unitData.lessons) || unitData.lessons.length !== 22) {
    throw new Error(`Expected 22 lessons, got ${(unitData.lessons || []).length}`);
  }
  for (const lesson of unitData.lessons) {
    if ((lesson.narrative_blocks || []).length !== 5 || (lesson.workbook_stages || []).length !== 5 || (lesson.causal_domino_spine?.stages || []).length !== 5) {
      throw new Error(`${lesson.id}: broken 1-to-1 5-stage alignment`);
    }
    if ((lesson.sources || []).length !== 5) {
      throw new Error(`${lesson.id}: expected 5 Layer 3 sources`);
    }
    if (!lesson.teacher_notes?.delivery_plan) {
      throw new Error(`${lesson.id}: missing teacher_notes.delivery_plan`);
    }
  }

  const jsonPairs = [
    ['data/warfare_british_society.json', 'public/data/warfare_british_society.json'],
    ['data/timelines/warfare_british_society.json', 'public/data/timelines/warfare_british_society.json'],
    ['data/mindmaps/warfare_british_society.json', 'public/data/mindmaps/warfare_british_society.json'],
    ['data/stage_answers/warfare_british_society.json', 'public/data/stage_answers/warfare_british_society.json'],
    ['data/spec_trees/warfare_british_society.json', 'public/data/spec_trees/warfare_british_society.json'],
    ['data/glossary/warfare_british_society.json', 'public/data/glossary/warfare_british_society.json'],
    ['data/teacher_guidance/warfare_british_society.json', 'public/data/teacher_guidance/warfare_british_society.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const ba = fs.readFileSync(path.join(ROOT, a), 'utf8');
    const bb = fs.readFileSync(path.join(ROOT, b), 'utf8');
    if (JSON.stringify(JSON.parse(ba)) !== JSON.stringify(JSON.parse(bb))) {
      throw new Error(`Mirror mismatch between ${a} and ${b}`);
    }
  }

  const stJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/source_tours/warfare_british_society.json'), 'utf8'));
  const stTours = stJson.tours || {};
  if (!stTours.warfare_british_society_unit_cover) {
    throw new Error('Missing Unit Overture warfare_british_society_unit_cover in source_tours JSON');
  }
  const cinemaJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/quick_story_cinema/warfare_british_society.json'), 'utf8'));
  if (!Array.isArray(cinemaJson.lessons) || cinemaJson.lessons.length !== 22) {
    throw new Error('Expected 22 lessons in public/data/quick_story_cinema/warfare_british_society.json');
  }

  for (let i = 1; i <= 22; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/warfare_british_society/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/warfare_british_society/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }

  const expectedAtlases = [
    'wb_atlas_era_1_2_medieval_early_modern.svg',
    'wb_atlas_era_3_industrial_1700_1900.svg',
    'wb_atlas_era_4_modern_1900_present.svg',
    'wb_atlas_era_5_london_ww2_1939_45.svg',
  ];
  for (const svgName of expectedAtlases) {
    const fullSvg = path.join(ROOT, 'public/images/warfare_british_society/atlas', svgName);
    if (!fs.existsSync(fullSvg)) throw new Error(`Missing GIS SVG: ${svgName}`);
  }

  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/warfare_british_society_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter(
    (s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''),
  );
  if (unCleared.length > 0) {
    throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  }
  console.log(
    `✅ 22/22 lessons, 7/7 JSON pairs, 22/22 Visual Story Sheets, Cinema (${cinemaJson.lessons.length}×10 beats), Source Tours + Overture, 4/4 GIS Maps, and ${rights.total_sources}/${rights.total_sources} cleared rights verified.`,
  );

  // 11: Physical PDF Page-Count & URL Resolution Gate
  console.log('\n▶ 11. Physical Skia PDF Page-Count & <25 MiB Asset Gate');
  const expectedPdfs = [
    ['public/pdfs/warfare_british_society_textbook.pdf', 28],
    ['public/pdfs/warfare_british_society_textbook_medieval.pdf', 12],
    ['public/pdfs/warfare_british_society_textbook_early_modern.pdf', 12],
    ['public/pdfs/warfare_british_society_textbook_18th_19th.pdf', 12],
    ['public/pdfs/warfare_british_society_textbook_modern.pdf', 12],
    ['public/pdfs/warfare_british_society_textbook_london_ww2.pdf', 16],
    ['public/pdfs/warfare_british_society_pupil_workbook_medieval.pdf', 16],
    ['public/pdfs/warfare_british_society_pupil_workbook_early_modern.pdf', 16],
    ['public/pdfs/warfare_british_society_pupil_workbook_18th_19th.pdf', 16],
    ['public/pdfs/warfare_british_society_pupil_workbook_modern.pdf', 16],
    ['public/pdfs/warfare_british_society_pupil_workbook_london_ww2.pdf', 28],
    ['public/pdfs/warfare_british_society_pupil_workbook.pdf', 92],
    ['public/pdfs/warfare_british_society_pupil_workbook_medieval_markscheme.pdf', null],
    ['public/pdfs/warfare_british_society_pupil_workbook_early_modern_markscheme.pdf', null],
    ['public/pdfs/warfare_british_society_pupil_workbook_18th_19th_markscheme.pdf', null],
    ['public/pdfs/warfare_british_society_pupil_workbook_modern_markscheme.pdf', null],
    ['public/pdfs/warfare_british_society_pupil_workbook_london_ww2_markscheme.pdf', null],
    ['public/pdfs/warfare_british_society_pupil_workbook_master_markscheme.pdf', null],
    ['public/pdfs/warfare_british_society_retrieval_companion.pdf', 16],
    ['public/pdfs/warfare_british_society_london_ww2_retrieval_companion.pdf', 8],
    ['public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_1_paper.pdf', 16],
    ['public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_2_paper.pdf', 16],
    ['public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_3_paper.pdf', 16],
    ['public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_1_markscheme.pdf', null],
    ['public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_2_markscheme.pdf', null],
    ['public/pdfs/mocks/warfare_british_society/warfare_british_society_mock_3_markscheme.pdf', null],
    ['public/pdfs/warfare_british_society_mastery_pack_FULL.pdf', 60],
    ['public/pdfs/warfare_british_society_scheme_of_work.pdf', 24],
    ['public/pdfs/warfare_british_society/warfare_british_society_Guided_Quick_Story_Pack.pdf', null],
    ['public/pdfs/warfare_british_society/warfare_british_society_source_bibliography.pdf', null],
  ];

  for (const [rel, exactPages] of expectedPdfs) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing required PDF: ${rel}`);
    const stat = fs.statSync(full);
    if (stat.size >= MAX_PDF_BYTES) {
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
      `  📄 ${rel.replace('public/pdfs/', '')} -> ${parsed.numpages} pages (${(stat.size / 1048576).toFixed(2)} MiB) ✅`,
    );
  }

  console.log('\n🎉 ALL WARFARE & BRITISH SOCIETY (1HI0/12) GATES PASSED!');
}

main().catch((err) => {
  console.error('❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
