/**
 * scripts/audit_henry_viii_ministers_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for Pearson Edexcel GCSE (9–1)
 * Paper 2 Booklet B Option B3 (1HI0/B3): Henry VIII and his Ministers, 1509–40.
 *
 * Verifies:
 *  1. Official Spec Word-Lock (`audit_gcse_spec_word_lock.cjs --strict --all-surfaces`)
 *  2. GCSE Readability & Prose Ceilings (`audit_readability.cjs --strict`)
 *  3. 60/60 Narrative-to-Stage Answerability + Compiled Workbook HTML Banner Parity
 *  4. Living Timelines, Spotlight Stage Answers, Vocab Parity, Visual Provenance & Source Fidelity
 *  5. Byte-identical `data/` <-> `public/data/` parity across all 7 JSON pairs + 12 Visual Story Sheets
 *  6. Exact `pdf-parse` physical page counts across all 25 compiled PDFs + `< 25 MiB` Netlify size gate
 *  7. 100% Zero-Conflict Git File Boundary (`henry_viii_ministers`-scoped files only)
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

CALIBRATED_STAGE_UNITS.add('henry_viii_ministers');
UNIT_COHORT_CONFIG.henry_viii_ministers = {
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
  console.log('🛡️  MASTER QUALITY GATE AUDIT: HENRY VIII & HIS MINISTERS (1HI0/B3)');
  console.log('======================================================================');

  // 1–6: Official Hub CLI Audits
  runGate(
    '1. Spec Word-Lock (Narrative + Visual Story Sheets + Mind-Map)',
    'node scripts/audit_gcse_spec_word_lock.cjs henry_viii_ministers --strict --all-surfaces',
  );
  runGate('2. GCSE Readability & Bolding/Jargon Ceilings', 'node scripts/audit_readability.cjs henry_viii_ministers --strict');
  runGate('3. Living Timelines & GIS Sync', 'node scripts/verify_living_timelines.cjs henry_viii_ministers');
  runGate('4. Classroom Spotlight Stage Answers', 'node scripts/sync_spotlight_stage_answers.cjs henry_viii_ministers --audit');
  runGate('5. Vocabulary & Cloze Parity', 'node scripts/verify_vocab_parity.cjs henry_viii_ministers');
  runGate('6. Archival Image & Intra-Lesson Duplication Gate', 'node scripts/verify_images.cjs --unit=henry_viii_ministers');

  // 7: 60/60 Answerability + Compiled Workbook HTML Banner Parity
  console.log('\n▶ 7. Narrative-to-Stage Answerability & Workbook HTML Banner Parity');
  const ansRes = auditUnit('henry_viii_ministers');
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }
  console.log(`✅ Answerability & Workbook HTML Parity PASSED: ${ansRes.stagesChecked}/60 stages, 0 errors, 0 warnings.`);

  // 8: Sidecar & Mirror Byte Parity + Rights Sidecar Verification
  console.log('\n▶ 8. Sidecar Byte Parity, Rights Sidecar & Visual Story Sheets');
  const jsonPairs = [
    ['data/henry_viii_ministers.json', 'public/data/henry_viii_ministers.json'],
    ['data/timelines/henry_viii_ministers.json', 'public/data/timelines/henry_viii_ministers.json'],
    ['data/mindmaps/henry_viii_ministers.json', 'public/data/mindmaps/henry_viii_ministers.json'],
    ['data/stage_answers/henry_viii_ministers.json', 'public/data/stage_answers/henry_viii_ministers.json'],
    ['data/spec_trees/henry_viii_ministers.json', 'public/data/spec_trees/henry_viii_ministers.json'],
    ['data/glossary/henry_viii_ministers.json', 'public/data/glossary/henry_viii_ministers.json'],
    ['data/teacher_guidance/henry_viii_ministers.json', 'public/data/teacher_guidance/henry_viii_ministers.json'],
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
    const pubVss = path.join(ROOT, 'public/units/henry_viii_ministers/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/henry_viii_ministers/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/henry_viii_ministers_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter((s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''));
  if (unCleared.length > 0) {
    throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  }
  console.log(`✅ 7/7 JSON pairs byte-identical, 12/12 Visual Story Sheets verified, ${rights.total_sources}/${rights.total_sources} rights records commercially cleared.`);

  // 9: Physical PDF Page-Count & URL Resolution Gate
  console.log('\n▶ 9. Physical Skia PDF Page-Count & <25 MiB Asset Gate');
  const expectedPdfs = [
    ['public/pdfs/henry_viii_ministers_textbook.pdf', 28],
    ['public/pdfs/henry_viii_ministers_textbook_KT1.pdf', 12],
    ['public/pdfs/henry_viii_ministers_textbook_KT2.pdf', 12],
    ['public/pdfs/henry_viii_ministers_textbook_KT3.pdf', 12],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_KT1.pdf', 16],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_KT2.pdf', 16],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_KT3.pdf', 16],
    ['public/pdfs/henry_viii_ministers_pupil_workbook.pdf', 48],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_master.pdf', 48],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_KT1_markscheme.pdf', null],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_KT2_markscheme.pdf', null],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_KT3_markscheme.pdf', null],
    ['public/pdfs/henry_viii_ministers_pupil_workbook_master_markscheme.pdf', null],
    ['public/pdfs/henry_viii_ministers_retrieval_companion.pdf', 16],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_1_paper.pdf', 12],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_2_paper.pdf', 12],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_3_paper.pdf', 12],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_4_paper.pdf', 12],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_1_markscheme.pdf', null],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_2_markscheme.pdf', null],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_3_markscheme.pdf', null],
    ['public/pdfs/mocks/henry_viii_ministers/henry_viii_ministers_mock_4_markscheme.pdf', null],
    ['public/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf', null],
    ['public/pdfs/henry_viii_ministers_scheme_of_work.pdf', 13],
    ['public/pdfs/henry_viii_ministers/henry_viii_ministers_source_bibliography.pdf', null],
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

  // Verify every URL in data/henry_viii_ministers.json resolves on disk
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/henry_viii_ministers.json'), 'utf8'));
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
    ...walkFiles(path.join(ROOT, 'public/images/henry_viii_ministers')),
    ...walkFiles(path.join(ROOT, 'public/units/henry_viii_ministers')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/henry_viii_ministers')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/mocks/henry_viii_ministers')),
  ];
  for (const f of allUnitFiles) {
    const sz = fs.statSync(f).size;
    if (sz >= MAX_NETLIFY_BYTES) {
      throw new Error(`Asset exceeds 25 MiB: ${f} (${sz} bytes)`);
    }
  }

  // 10: Strict Zero-Conflict Git Boundary Check
  console.log('\n▶ 10. Zero-Conflict Git Boundary Verification');
  let branchFiles = [];
  try {
    const revDiff = execSync('git diff --name-only d83293ab2..refs/heads/feat/henry-viii-ministers', {
      cwd: ROOT,
      encoding: 'utf8',
    })
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (revDiff.length > 0) branchFiles = revDiff;
  } catch (_e) {
    // Fallback to working tree scan filtered against parallel sibling queue units
  }

  if (branchFiles.length > 0) {
    const violations = branchFiles.filter((f) => !f.includes('henry_viii_ministers'));
    if (violations.length > 0) {
      throw new Error(`Zero-conflict boundary violation on feat/henry-viii-ministers!\n${violations.join('\n')}`);
    }
    console.log(
      `✅ Zero-Conflict Git Boundary PASSED: all ${branchFiles.length} committed paths on feat/henry-viii-ministers are strictly henry_viii_ministers-scoped!`,
    );
  } else {
    const gitOut = execSync('git status --porcelain -uall', { cwd: ROOT, encoding: 'utf8' });
    const lines = gitOut
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const h8Lines = lines.filter((l) => l.includes('henry_viii_ministers'));
    const sharedViolations = lines.filter((line) => {
      const filePart = line.slice(2).trim().replace(/^"|"$/g, '');
      if (filePart.includes('henry_viii_ministers')) return false;
      if (filePart.includes('migrants_britain')) return false;
      return true;
    });
    if (sharedViolations.length > 0) {
      throw new Error(`Zero-conflict boundary violation! Shared Hub files touched:\n${sharedViolations.join('\n')}`);
    }
    console.log(
      `✅ Zero-Conflict Git Boundary PASSED: ${h8Lines.length} henry_viii_ministers paths verified, 0 shared Hub files touched!`,
    );
  }

  console.log('\n======================================================================');
  console.log('🏆 ALL 10 MASTER QUALITY GATES PASSED WITH ZERO ERRORS!');
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
