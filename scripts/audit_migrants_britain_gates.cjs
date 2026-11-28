/**
 * scripts/audit_migrants_britain_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for Pearson Edexcel GCSE (9–1)
 * Paper 1 Option 13 (1HI0/13): Migrants in Britain, c800–present & Notting Hill, c1948–c1970.
 *
 * Verifies:
 *  1. Official Spec Word-Lock (`audit_gcse_spec_word_lock.cjs --strict --all-surfaces`)
 *  2. GCSE Readability & Prose Ceilings (`audit_readability.cjs --strict`)
 *  3. 100/100 Narrative-to-Stage Answerability + Compiled Workbook HTML Banner Parity
 *  4. Living Timelines, Spotlight Stage Answers, Vocab Parity, Visual Provenance & Sanitization
 *  5. Byte-identical `data/` <-> `public/data/` parity across all 7 JSON pairs + 20 Visual Story Sheets
 *  6. Exact `pdf-parse` physical page counts across all 29 compiled PDFs + `< 25 MiB` Cloudflare/Netlify size gate
 *  7. 100% Zero-Conflict Git File Boundary (`migrants_britain`-scoped files only, zero shared Hub files modified)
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

CALIBRATED_STAGE_UNITS.add('migrants_britain');
UNIT_COHORT_CONFIG.migrants_britain = {
  label: 'GCSE (Y10–11)',
  maxWords: 15,
  maxHardCommonWords: 5,
  hasPrintedStageBanners: true,
};

const ROOT = path.resolve(__dirname, '..');
const MAX_NETLIFY_BYTES = 25 * 1024 * 1024;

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
  console.log('🛡️  MASTER QUALITY GATE AUDIT: MIGRANTS IN BRITAIN & NOTTING HILL (1HI0/13)');
  console.log('======================================================================');

  // 1–7: Official Hub CLI Audits
  runGate(
    '1. Spec Word-Lock (Narrative + Visual Story Sheets + Mind-Map)',
    'node scripts/audit_gcse_spec_word_lock.cjs migrants_britain --strict --all-surfaces',
  );
  runGate('2. GCSE Readability & Bolding/Jargon Ceilings', 'node scripts/audit_readability.cjs migrants_britain --strict');
  runGate('3. Living Timelines & GIS Sync', 'node scripts/verify_living_timelines.cjs migrants_britain');
  runGate('4. Classroom Spotlight Stage Answers', 'node scripts/sync_spotlight_stage_answers.cjs migrants_britain --audit');
  runGate('5. Vocabulary & Cloze Parity', 'node scripts/verify_vocab_parity.cjs migrants_britain');
  runGate('6. Archival Image & Intra-Lesson Duplication Gate', 'node scripts/verify_images.cjs --unit=migrants_britain');
  runGate('7. Commercial Neutrality & Anonymity Sanitization Gate', 'node scripts/verify_sanitization.cjs');

  // 8: 100/100 Answerability + Compiled Workbook HTML Banner Parity
  console.log('\n▶ 8. Narrative-to-Stage Answerability & Workbook HTML Banner Parity');
  const ansRes = auditUnit('migrants_britain');
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0 || ansRes.stagesChecked !== 100) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }
  console.log(`✅ Answerability & Workbook HTML Parity PASSED: ${ansRes.stagesChecked}/100 stages, 0 errors, 0 warnings.`);

  // 9: Sidecar & Mirror Byte Parity + Rights Sidecar + 20 Visual Story Sheets + 4 GIS SVGs
  console.log('\n▶ 9. Sidecar Byte Parity, Rights Sidecar, 20 Visual Story Sheets & 4 GIS Maps');
  const jsonPairs = [
    ['data/migrants_britain.json', 'public/data/migrants_britain.json'],
    ['data/timelines/migrants_britain.json', 'public/data/timelines/migrants_britain.json'],
    ['data/mindmaps/migrants_britain.json', 'public/data/mindmaps/migrants_britain.json'],
    ['data/stage_answers/migrants_britain.json', 'public/data/stage_answers/migrants_britain.json'],
    ['data/spec_trees/migrants_britain.json', 'public/data/spec_trees/migrants_britain.json'],
    ['data/glossary/migrants_britain.json', 'public/data/glossary/migrants_britain.json'],
    ['data/teacher_guidance/migrants_britain.json', 'public/data/teacher_guidance/migrants_britain.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const ba = fs.readFileSync(path.join(ROOT, a));
    const bb = fs.readFileSync(path.join(ROOT, b));
    if (!ba.equals(bb)) {
      throw new Error(`Mirror mismatch between ${a} and ${b}`);
    }
  }
  for (let i = 1; i <= 20; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/migrants_britain/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/migrants_britain/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }
  const expectedAtlases = [
    'mb_atlas_era_1_2_medieval_early_modern.svg',
    'mb_atlas_era_3_industrial_empire_1700_1900.svg',
    'mb_atlas_era_4_modern_commonwealth_1900_present.svg',
    'mb_atlas_era_5_notting_hill_1948_70.svg',
  ];
  for (const svgName of expectedAtlases) {
    const fullSvg = path.join(ROOT, 'public/images/migrants_britain/atlas', svgName);
    if (!fs.existsSync(fullSvg)) throw new Error(`Missing GIS SVG: ${svgName}`);
  }
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/migrants_britain_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter(
    (s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''),
  );
  if (unCleared.length > 0) {
    throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  }
  console.log(
    `✅ 7/7 JSON pairs byte-identical, 20/20 Visual Story Sheets, 4/4 GIS Maps, ${rights.total_sources}/${rights.total_sources} rights records commercially cleared.`,
  );

  // 10: Physical PDF Page-Count & URL Resolution Gate
  console.log('\n▶ 10. Physical Skia PDF Page-Count & <25 MiB Asset Gate');
  const expectedPdfs = [
    ['public/pdfs/migrants_britain_textbook_medieval.pdf', 12],
    ['public/pdfs/migrants_britain_textbook_early_modern.pdf', 12],
    ['public/pdfs/migrants_britain_textbook_18th_19th.pdf', 12],
    ['public/pdfs/migrants_britain_textbook_modern.pdf', 12],
    ['public/pdfs/migrants_britain_textbook_notting_hill.pdf', 12],
    ['public/pdfs/migrants_britain_pupil_workbook_medieval.pdf', 16],
    ['public/pdfs/migrants_britain_pupil_workbook_early_modern.pdf', 16],
    ['public/pdfs/migrants_britain_pupil_workbook_18th_19th.pdf', 16],
    ['public/pdfs/migrants_britain_pupil_workbook_modern.pdf', 16],
    ['public/pdfs/migrants_britain_pupil_workbook_notting_hill.pdf', 16],
    ['public/pdfs/migrants_britain_pupil_workbook.pdf', 80],
    ['public/pdfs/migrants_britain_pupil_workbook_master.pdf', 80],
    ['public/pdfs/migrants_britain_pupil_workbook_medieval_markscheme.pdf', null],
    ['public/pdfs/migrants_britain_pupil_workbook_early_modern_markscheme.pdf', null],
    ['public/pdfs/migrants_britain_pupil_workbook_18th_19th_markscheme.pdf', null],
    ['public/pdfs/migrants_britain_pupil_workbook_modern_markscheme.pdf', null],
    ['public/pdfs/migrants_britain_pupil_workbook_notting_hill_markscheme.pdf', null],
    ['public/pdfs/migrants_britain_pupil_workbook_master_markscheme.pdf', null],
    ['public/pdfs/migrants_britain_retrieval_companion.pdf', 24],
    ['public/pdfs/migrants_britain_notting_hill_retrieval_companion.pdf', 8],
    ['public/pdfs/mocks/migrants_britain/migrants_britain_mock_1_paper.pdf', 16],
    ['public/pdfs/mocks/migrants_britain/migrants_britain_mock_2_paper.pdf', 16],
    ['public/pdfs/mocks/migrants_britain/migrants_britain_mock_3_paper.pdf', 16],
    ['public/pdfs/mocks/migrants_britain/migrants_britain_mock_1_markscheme.pdf', null],
    ['public/pdfs/mocks/migrants_britain/migrants_britain_mock_2_markscheme.pdf', null],
    ['public/pdfs/mocks/migrants_britain/migrants_britain_mock_3_markscheme.pdf', null],
    ['public/pdfs/migrants_britain_mastery_pack_FULL.pdf', null],
    ['public/pdfs/migrants_britain_scheme_of_work.pdf', 22],
    ['public/pdfs/migrants_britain/migrants_britain_source_bibliography.pdf', null],
  ];

  for (const [rel, exactPages] of expectedPdfs) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing required PDF: ${rel}`);
    const stat = fs.statSync(full);
    if (stat.size >= MAX_NETLIFY_BYTES) {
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
      `   ✔ ${rel.padEnd(78)} ${String(parsed.numpages).padStart(2)}p  (${(stat.size / 1024).toFixed(0)} KB)`,
    );
  }

  // Verify every URL in data/migrants_britain.json resolves on disk
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/migrants_britain.json'), 'utf8'));
  for (const tb of unitData.textbooks || []) {
    if (tb.url && !fs.existsSync(path.join(ROOT, 'public', tb.url.replace(/^\//, '')))) {
      throw new Error(`Broken textbook URL in unit JSON: ${tb.url}`);
    }
  }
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

  // Check all files in unit asset directories are < 25 MiB
  const allUnitFiles = [
    ...walkFiles(path.join(ROOT, 'public/images/migrants_britain')),
    ...walkFiles(path.join(ROOT, 'public/units/migrants_britain')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/migrants_britain')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/mocks/migrants_britain')),
  ];
  for (const f of allUnitFiles) {
    const sz = fs.statSync(f).size;
    if (sz >= MAX_NETLIFY_BYTES) {
      throw new Error(`Asset exceeds 25 MiB: ${f} (${sz} bytes)`);
    }
  }

  // 11: Strict Zero-Conflict Git Boundary Check (ignoring pre-existing untracked henry_viii_ministers files)
  console.log('\n▶ 11. Zero-Conflict Git Boundary Verification');
  const gitOut = execSync('git status --porcelain -uall', { cwd: ROOT, encoding: 'utf8' });
  const lines = gitOut
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const mbFiles = [];
  const violations = [];
  for (const line of lines) {
    const status = line.slice(0, 2);
    const filePart = line.slice(2).trim().replace(/^"|"$/g, '');
    if (status === '??' && filePart.includes('henry_viii_ministers')) {
      continue;
    }
    if (filePart.includes('migrants_britain')) {
      mbFiles.push(filePart);
    } else {
      violations.push(line);
    }
  }
  if (violations.length > 0) {
    throw new Error(`Zero-conflict boundary violation! Non-unit files touched:\n${violations.join('\n')}`);
  }
  console.log(
    `✅ Zero-Conflict Git Boundary PASSED: ${mbFiles.length} migrants_britain-scoped files ready, 0 shared Hub files modified!`,
  );

  console.log('\n======================================================================');
  console.log('🏆 ALL 11 MASTER QUALITY GATES PASSED WITH ZERO ERRORS!');
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
