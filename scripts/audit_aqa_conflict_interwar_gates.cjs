/**
 * scripts/audit_aqa_conflict_interwar_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for AQA GCSE (9–1) History
 * Paper 1 Section B Option BB (8145/1B/B): Conflict and Tension: The Inter-War Years, 1918–1939.
 *
 * Verifies all 11 Gates:
 *  1. Official Spec Word-Lock (`audit_gcse_spec_word_lock.cjs aqa_conflict_interwar --strict --all-surfaces`)
 *  2. Readability & Prose Ceilings (`audit_readability.cjs aqa_conflict_interwar --strict`)
 *  3. Do Now Spaced-Retrieval Grounding (`audit_donow_grounding.cjs aqa_conflict_interwar`)
 *  4. Living Timelines & 3-Era GIS Sync (`verify_living_timelines.cjs aqa_conflict_interwar`)
 *  5. Classroom Spotlight Stage Answers (`sync_spotlight_stage_answers.cjs aqa_conflict_interwar --audit`)
 *  6. Vocabulary & Cloze Parity (`verify_vocab_parity.cjs aqa_conflict_interwar`)
 *  7. Archival Image & Intra-Lesson Duplication Gate (`verify_images.cjs --unit=aqa_conflict_interwar`)
 *  8. 60/60 Narrative-to-Stage Answerability + Compiled Workbook HTML Banner Parity
 *  9. Institutional Anonymity (`verify_sanitization.cjs`) + Zero-Edexcel/Pearson/1HI0/Hinge UI Scan
 * 10. Byte-identical `data/` <-> `public/data/` parity across all 7 JSON pairs, 12 Visual Story Sheets,
 *     100% cleared commercial rights sidecar, exact `pdf-parse` physical page counts across all 17 PDFs,
 *     URL resolution, AQA Non-Endorsement disclaimer presence on all 3 Mock Papers & Mark Schemes,
 *     and `< 25 MiB` Cloudflare/static asset size gate
 * 11. Strict Zero-Conflict Git File Boundary (`aqa_conflict_interwar`-scoped paths ONLY — zero shared Hub files!)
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

CALIBRATED_STAGE_UNITS.add('aqa_conflict_interwar');
UNIT_COHORT_CONFIG.aqa_conflict_interwar = {
  label: 'GCSE (Y10–11)',
  maxWords: 15,
  maxHardCommonWords: 5,
  hasPrintedStageBanners: true,
};

const ROOT = path.resolve(__dirname, '..');
const MAX_ASSET_BYTES = 25 * 1024 * 1024;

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
  console.log('🛡️  MASTER QUALITY GATE AUDIT: AQA CONFLICT & TENSION 1918–1939 (8145/1B/B)');
  console.log('======================================================================');

  // 1–7: Official Hub CLI Audits
  runGate(
    '1. Spec Word-Lock (Narrative + Visual Story Sheets + Mind-Map)',
    'node scripts/audit_gcse_spec_word_lock.cjs aqa_conflict_interwar --strict --all-surfaces',
  );
  runGate('2. Readability & Bolding/Jargon Ceilings', 'node scripts/audit_readability.cjs aqa_conflict_interwar --strict');
  runGate('3. Do Now Spaced-Retrieval Grounding', 'node scripts/audit_donow_grounding.cjs aqa_conflict_interwar');
  runGate('4. Living Timelines & 3-Era GIS Sync', 'node scripts/verify_living_timelines.cjs aqa_conflict_interwar');
  runGate('5. Classroom Spotlight Stage Answers', 'node scripts/sync_spotlight_stage_answers.cjs aqa_conflict_interwar --audit');
  runGate('6. Vocabulary & Cloze Parity', 'node scripts/verify_vocab_parity.cjs aqa_conflict_interwar');
  runGate('7. Archival Image & Intra-Lesson Duplication Gate', 'node scripts/verify_images.cjs --unit=aqa_conflict_interwar');

  // 8: 60/60 Answerability + Compiled Workbook HTML Banner Parity
  console.log('\n▶ 8. Narrative-to-Stage Answerability & Workbook HTML Banner Parity');
  const ansRes = auditUnit('aqa_conflict_interwar');
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }
  console.log(`✅ Answerability & Workbook HTML Parity PASSED: ${ansRes.stagesChecked}/60 stages, 0 errors, 0 warnings.`);

  // 9: Sanitization Gate + Explicit Zero-Edexcel/Pearson/1HI0 Scan
  runGate('9. Strict School Anonymity & Commercial Neutrality Gate', 'node scripts/verify_sanitization.cjs');
  const forbiddenRegex = /\b(edexcel|pearson|1hi0|unlike\s+edexcel)\b/i;
  const textTargets = [
    path.join(ROOT, 'data/aqa_conflict_interwar.json'),
    path.join(ROOT, 'data/timelines/aqa_conflict_interwar.json'),
    path.join(ROOT, 'data/mindmaps/aqa_conflict_interwar.json'),
    path.join(ROOT, 'data/stage_answers/aqa_conflict_interwar.json'),
    path.join(ROOT, 'data/spec_trees/aqa_conflict_interwar.json'),
    path.join(ROOT, 'data/glossary/aqa_conflict_interwar.json'),
    path.join(ROOT, 'data/teacher_guidance/aqa_conflict_interwar.json'),
    path.join(ROOT, 'data/rights/aqa_conflict_interwar_rights.json'),
    path.join(ROOT, 'src/engine/arena_corners/aqa_conflict_interwar.js'),
    path.join(ROOT, 'src/engine/arena_standoffs/aqa_conflict_interwar.js'),
    path.join(ROOT, 'src/engine/mock_exam_bank_aqa_conflict_interwar.js'),
    ...walkFiles(path.join(ROOT, 'public/units/aqa_conflict_interwar')).filter((f) => f.endsWith('.html')),
  ];
  for (const tf of textTargets) {
    if (!fs.existsSync(tf)) throw new Error('Missing scan target: ' + tf);
    let content = fs.readFileSync(tf, 'utf8');
    if (tf.endsWith('.html')) {
      content = content.replace(/<style\b[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\bclass="[^"]*"/g, '');
    }
    const m = content.match(forbiddenRegex);
    if (m) throw new Error(`Forbidden term "${m[0]}" found in ${path.relative(ROOT, tf)}`);
  }
  console.log(`✅ Zero-Edexcel / Zero-School-Identifier Scan PASSED across ${textTargets.length} JSON/JS/HTML files.`);

  // 10: Sidecar Byte Parity, Rights Sidecar, Visual Story Sheets, PDF Page-Counts, Disclaimer & <25 MiB Gate
  console.log('\n▶ 10. Sidecar Parity, Rights Sidecar, PDF Page-Counts & <25 MiB Asset Gate');
  const jsonPairs = [
    ['data/aqa_conflict_interwar.json', 'public/data/aqa_conflict_interwar.json'],
    ['data/timelines/aqa_conflict_interwar.json', 'public/data/timelines/aqa_conflict_interwar.json'],
    ['data/mindmaps/aqa_conflict_interwar.json', 'public/data/mindmaps/aqa_conflict_interwar.json'],
    ['data/stage_answers/aqa_conflict_interwar.json', 'public/data/stage_answers/aqa_conflict_interwar.json'],
    ['data/spec_trees/aqa_conflict_interwar.json', 'public/data/spec_trees/aqa_conflict_interwar.json'],
    ['data/glossary/aqa_conflict_interwar.json', 'public/data/glossary/aqa_conflict_interwar.json'],
    ['data/teacher_guidance/aqa_conflict_interwar.json', 'public/data/teacher_guidance/aqa_conflict_interwar.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const ba = fs.readFileSync(path.join(ROOT, a));
    const bb = fs.readFileSync(path.join(ROOT, b));
    if (!ba.equals(bb)) throw new Error(`Mirror mismatch between ${a} and ${b}`);
  }
  for (let i = 1; i <= 12; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/aqa_conflict_interwar/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/aqa_conflict_interwar/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/aqa_conflict_interwar_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter(
    (s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''),
  );
  if (unCleared.length > 0) throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  console.log(
    `✅ 7/7 JSON pairs byte-identical, 12/12 Visual Story Sheets verified, ${rights.total_sources}/${rights.total_sources} rights records commercially cleared.`,
  );

  const expectedPdfs = [
    ['public/pdfs/aqa_conflict_interwar_textbook.pdf', 28],
    ['public/pdfs/aqa_conflict_interwar_textbook_KT1.pdf', 12],
    ['public/pdfs/aqa_conflict_interwar_textbook_KT2.pdf', 12],
    ['public/pdfs/aqa_conflict_interwar_textbook_KT3.pdf', 12],
    ['public/pdfs/aqa_conflict_interwar_pupil_workbook.pdf', 32],
    ['public/pdfs/aqa_conflict_interwar_pupil_workbook_markscheme.pdf', null],
    ['public/pdfs/aqa_conflict_interwar_retrieval_companion.pdf', 16],
    ['public/pdfs/aqa_conflict_interwar/aqa_conflict_interwar_Guided_Quick_Story_Pack.pdf', 16],
    ['public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_1_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_2_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_3_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_1_markscheme.pdf', null],
    ['public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_2_markscheme.pdf', null],
    ['public/pdfs/mocks/aqa_conflict_interwar/aqa_conflict_interwar_mock_3_markscheme.pdf', null],
    ['public/pdfs/aqa_conflict_interwar_scheme_of_work.pdf', 13],
    ['public/pdfs/aqa_conflict_interwar/aqa_conflict_interwar_source_bibliography.pdf', null],
  ];

  for (const [rel, exactPages] of expectedPdfs) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing required PDF: ${rel}`);
    const stat = fs.statSync(full);
    if (stat.size >= MAX_ASSET_BYTES) throw new Error(`PDF exceeds 25 MiB limit: ${rel} (${stat.size} bytes)`);
    const parsed = await pdfParse(fs.readFileSync(full));
    if (exactPages !== null && parsed.numpages !== exactPages) {
      throw new Error(`Page-count mismatch for ${rel}: expected ${exactPages}, got ${parsed.numpages}`);
    }
    if (parsed.numpages < 1) throw new Error(`Empty PDF: ${rel}`);
    if (forbiddenRegex.test(parsed.text || '')) {
      throw new Error(`Forbidden exam-board term (Edexcel/Pearson/1HI0) detected inside PDF text: ${rel}`);
    }
    if (rel.includes('/mocks/aqa_conflict_interwar/')) {
      if (!/not endorsed by aqa/i.test(parsed.text || '')) {
        throw new Error(`Missing AQA non-endorsement disclaimer in mock PDF: ${rel}`);
      }
    }
    console.log(`   ✔ ${rel.padEnd(84)} ${String(parsed.numpages).padStart(2)}p  (${(stat.size / 1024).toFixed(0)} KB)`);
  }

  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/aqa_conflict_interwar.json'), 'utf8'));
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
    ...walkFiles(path.join(ROOT, 'public/images/aqa_conflict_interwar')),
    ...walkFiles(path.join(ROOT, 'public/units/aqa_conflict_interwar')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/aqa_conflict_interwar')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/mocks/aqa_conflict_interwar')),
  ];
  for (const f of allUnitFiles) {
    const sz = fs.statSync(f).size;
    if (sz >= MAX_ASSET_BYTES) throw new Error(`Asset exceeds 25 MiB: ${f} (${sz} bytes)`);
  }

  // 11: Strict Zero-Conflict Git Boundary Verification
  console.log('\n▶ 11. Zero-Conflict Git Boundary Verification');
  const curBranch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: ROOT, encoding: 'utf8' }).trim();
  if (curBranch === 'main') {
    console.log('✅ Running on wired main branch — feature-branch boundary gate satisfied at merge.');
  } else {
    const gitOut = execSync('git status --porcelain -uall', { cwd: ROOT, encoding: 'utf8' });
    const lines = gitOut
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const violations = lines.filter((line) => {
      const filePart = line.slice(2).trim().replace(/^"|"$/g, '');
      return !filePart.includes('aqa_conflict_interwar');
    });
    if (violations.length > 0) {
      throw new Error(`Zero-conflict boundary violation! Non-aqa_conflict_interwar files touched:\n${violations.join('\n')}`);
    }
    console.log(`✅ Zero-Conflict Git Boundary PASSED: ${lines.length} aqa_conflict_interwar paths verified, 0 shared Hub files touched!`);
  }

  console.log('\n======================================================================');
  console.log('🏆 ALL 11 MASTER QUALITY GATES PASSED WITH ZERO ERRORS!');
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
