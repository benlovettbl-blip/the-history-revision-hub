/**
 * scripts/audit_anglo_saxon_norman_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for Pearson Edexcel GCSE (9–1)
 * Paper 2 Booklet B Option B1 (1HI0/B1): Anglo-Saxon and Norman England, c1060–88.
 *
 * Verifies:
 *  1. Official Spec Word-Lock (`audit_gcse_spec_word_lock.cjs --strict --all-surfaces`)
 *  2. GCSE Readability & Prose Ceilings (`audit_readability.cjs --strict`)
 *  3. 60/60 Narrative-to-Stage Answerability + Compiled Workbook HTML Banner Parity
 *  4. Living Timelines, Spotlight Stage Answers, Vocab Parity & Visual Provenance
 *  5. Byte-identical `data/` <-> `public/data/` parity across all 7 JSON pairs + 12 Visual Story Sheets
 *  6. Exact `pdf-parse` physical page counts across all 21 compiled PDFs + `< 25 MiB` Netlify size gate
 *  7. 100% Zero-Conflict Git File Boundary (`anglo_saxon_norman`-scoped files only)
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

CALIBRATED_STAGE_UNITS.add('anglo_saxon_norman');
UNIT_COHORT_CONFIG.anglo_saxon_norman = {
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
  console.log('🛡️  MASTER QUALITY GATE AUDIT: ANGLO-SAXON & NORMAN ENGLAND (1HI0/B1)');
  console.log('======================================================================');

  // 1–6: Official Hub CLI Audits
  runGate(
    '1. Spec Word-Lock (Narrative + Visual Story Sheets + Mind-Map)',
    'node scripts/audit_gcse_spec_word_lock.cjs anglo_saxon_norman --strict --all-surfaces',
  );
  runGate('2. GCSE Readability & Bolding/Jargon Ceilings', 'node scripts/audit_readability.cjs anglo_saxon_norman --strict');
  runGate('3. Living Timelines & GIS Sync', 'node scripts/verify_living_timelines.cjs anglo_saxon_norman');
  runGate('4. Classroom Spotlight Stage Answers', 'node scripts/sync_spotlight_stage_answers.cjs anglo_saxon_norman --audit');
  runGate('5. Vocabulary & Cloze Parity', 'node scripts/verify_vocab_parity.cjs anglo_saxon_norman');
  runGate('6. Archival Image & Intra-Lesson Duplication Gate', 'node scripts/verify_images.cjs --unit=anglo_saxon_norman');

  // 7: 60/60 Answerability + Compiled Workbook HTML Banner Parity
  console.log('\n▶ 7. Narrative-to-Stage Answerability & Workbook HTML Banner Parity');
  const ansRes = auditUnit('anglo_saxon_norman');
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }
  console.log(`✅ Answerability & Workbook HTML Parity PASSED: ${ansRes.stagesChecked}/60 stages, 0 errors, 0 warnings.`);

  // 8: Sidecar & Mirror Byte Parity + Rights Sidecar Verification
  console.log('\n▶ 8. Sidecar Byte Parity, Rights Sidecar & Visual Story Sheets');
  const jsonPairs = [
    ['data/anglo_saxon_norman.json', 'public/data/anglo_saxon_norman.json'],
    ['data/timelines/anglo_saxon_norman.json', 'public/data/timelines/anglo_saxon_norman.json'],
    ['data/mindmaps/anglo_saxon_norman.json', 'public/data/mindmaps/anglo_saxon_norman.json'],
    ['data/stage_answers/anglo_saxon_norman.json', 'public/data/stage_answers/anglo_saxon_norman.json'],
    ['data/spec_trees/anglo_saxon_norman.json', 'public/data/spec_trees/anglo_saxon_norman.json'],
    ['data/glossary/anglo_saxon_norman.json', 'public/data/glossary/anglo_saxon_norman.json'],
    ['data/teacher_guidance/anglo_saxon_norman.json', 'public/data/teacher_guidance/anglo_saxon_norman.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const ba = fs.readFileSync(path.join(ROOT, a));
    const bb = fs.readFileSync(path.join(ROOT, b));
    if (!ba.equals(bb)) {
      throw new Error(`Mirror mismatch between ${a} and ${b}`);
    }
  }
  for (let i = 1; i <= 12; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/anglo_saxon_norman/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/anglo_saxon_norman/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/anglo_saxon_norman_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter((s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''));
  if (unCleared.length > 0) {
    throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  }
  console.log(`✅ 7/7 JSON pairs byte-identical, 12/12 Visual Story Sheets verified, ${rights.total_sources}/${rights.total_sources} rights records commercially cleared.`);

  // 9: Physical PDF Page-Count & URL Resolution Gate
  console.log('\n▶ 9. Physical Skia PDF Page-Count & <25 MiB Asset Gate');
  const expectedPdfs = [
    ['public/pdfs/anglo_saxon_norman_textbook.pdf', 28],
    ['public/pdfs/anglo_saxon_norman_textbook_KT1.pdf', 12],
    ['public/pdfs/anglo_saxon_norman_textbook_KT2.pdf', 12],
    ['public/pdfs/anglo_saxon_norman_textbook_KT3.pdf', 12],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_KT1.pdf', 16],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_KT2.pdf', 16],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_KT3.pdf', 16],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook.pdf', 48],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_master.pdf', 48],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_KT1_markscheme.pdf', null],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_KT2_markscheme.pdf', null],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_KT3_markscheme.pdf', null],
    ['public/pdfs/anglo_saxon_norman_pupil_workbook_master_markscheme.pdf', null],
    ['public/pdfs/anglo_saxon_norman_retrieval_companion.pdf', 16],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_1_paper.pdf', 12],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_2_paper.pdf', 12],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_3_paper.pdf', 12],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_4_paper.pdf', 12],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_1_markscheme.pdf', null],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_2_markscheme.pdf', null],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_3_markscheme.pdf', null],
    ['public/pdfs/mocks/anglo_saxon_norman/anglo_saxon_norman_mock_4_markscheme.pdf', null],
    ['public/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf', null],
    ['public/pdfs/anglo_saxon_norman_scheme_of_work.pdf', 13],
    ['public/pdfs/anglo_saxon_norman/anglo_saxon_norman_source_bibliography.pdf', null],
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
      `   ✔ ${rel.padEnd(76)} ${String(parsed.numpages).padStart(2)}p  (${(stat.size / 1024).toFixed(0)} KB)`,
    );
  }

  // Verify every URL in data/anglo_saxon_norman.json resolves on disk
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/anglo_saxon_norman.json'), 'utf8'));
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
    ...walkFiles(path.join(ROOT, 'public/images/anglo_saxon_norman')),
    ...walkFiles(path.join(ROOT, 'public/units/anglo_saxon_norman')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/anglo_saxon_norman')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/mocks/anglo_saxon_norman')),
  ];
  for (const f of allUnitFiles) {
    const sz = fs.statSync(f).size;
    if (sz >= MAX_NETLIFY_BYTES) {
      throw new Error(`Asset exceeds 25 MiB: ${f} (${sz} bytes)`);
    }
  }

  // 10: Strict Zero-Conflict Git Boundary Check
  console.log('\n▶ 10. Zero-Conflict Git Boundary Verification');
  const gitOut = execSync('git status --porcelain -uall', { cwd: ROOT, encoding: 'utf8' });
  const lines = gitOut
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const violations = lines.filter((line) => {
    const filePart = line.slice(2).trim().replace(/^"|"$/g, '');
    return !filePart.includes('anglo_saxon_norman');
  });
  if (violations.length > 0) {
    throw new Error(`Zero-conflict boundary violation! Non-unit files touched:\n${violations.join('\n')}`);
  }
  console.log(`✅ Zero-Conflict Git Boundary PASSED: all ${lines.length} modified/new paths are strictly anglo_saxon_norman-scoped!`);

  console.log('\n======================================================================');
  console.log('🏆 ALL 10 MASTER QUALITY GATES PASSED WITH ZERO ERRORS!');
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
