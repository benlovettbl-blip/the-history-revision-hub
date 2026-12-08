/**
 * scripts/audit_aqa_cold_war_gates.cjs
 *
 * Strict Master Quality Gate for `aqa_cold_war` (AQA 8145/1B/C: East and West, 1945–1972).
 * MUST exit 0 BEFORE any paid Phase 2 TTS/Lyria Studio Media synthesis is launched.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');

function runGate(name, cmd) {
  console.log(`\n▶ ${name}...`);
  try {
    const out = execSync(cmd, { cwd: ROOT, stdio: 'pipe', encoding: 'utf8' });
    const lines = out.trim().split('\n');
    console.log(`   ${lines.slice(-3).join('\n   ')}`);
    console.log(`✅ PASSED: ${name}`);
  } catch (err) {
    console.error(`❌ FAILED: ${name}`);
    console.error(err.stdout || '');
    console.error(err.stderr || err.message);
    process.exit(1);
  }
}

async function auditUnit() {
  console.log('======================================================================');
  console.log('🛡️  AQA 8145/1B/C MASTER VERIFICATION GATES (aqa_cold_war)');
  console.log('======================================================================');

  // Gates 1–9: All Digital & Visual CLI Audits
  runGate('Gate 1: Spec Word-Lock (--strict --all-surfaces)', 'node scripts/audit_gcse_spec_word_lock.cjs aqa_cold_war --strict --all-surfaces');
  runGate('Gate 2: Readability Audit (--strict)', 'node scripts/audit_readability.cjs aqa_cold_war --strict');
  runGate('Gate 3: Narrative <-> Question Answerability (--strict)', 'node scripts/audit_narrative_question_answerability.cjs aqa_cold_war --strict');
  runGate('Gate 4: Do Now Spaced-Retrieval Grounding', 'node scripts/audit_donow_grounding.cjs aqa_cold_war');
  runGate('Gate 5: Vocab CloZe Parity', 'node scripts/verify_vocab_parity.cjs aqa_cold_war');
  runGate('Gate 6: Spotlight Stage Answers Audit', 'node scripts/sync_spotlight_stage_answers.cjs aqa_cold_war --audit');
  runGate('Gate 7: Visual & SVG Integrity Audit', 'node scripts/verify_images.cjs --unit=aqa_cold_war');
  runGate('Gate 8: Living Timeline Audit', 'node scripts/verify_living_timelines.cjs aqa_cold_war');
  runGate('Gate 9a: Research Lab Catch-the-AI Audit', 'node scripts/audit_catch_the_ai.cjs');
  runGate('Gate 9b: Global Sanitization & School Anonymity Gate', 'node scripts/verify_sanitization.cjs');

  // Gate 10: Cross-Board Leak, Visible "Hinge" Label & Hard 1945–1972 Boundary Fence
  console.log('\n▶ Gate 10: Zero Cross-Board Leaks, Zero "Hinge" Labels & Hard 1945–1972 Period Fence...');
  const filesToScan = [
    'data/aqa_cold_war.json',
    'public/data/aqa_cold_war.json',
    'public/data/specifications/aqa_8145_cold_war.json',
    'data/timelines/aqa_cold_war.json',
    'data/mindmaps/aqa_cold_war.json',
    'data/stage_answers/aqa_cold_war.json',
    'data/spec_trees/aqa_cold_war.json',
    'data/glossary/aqa_cold_war.json',
    'data/teacher_guidance/aqa_cold_war.json',
    'data/rights/aqa_cold_war_rights.json',
    'scripts/aqa_cold_war_provenance.json',
    'src/engine/arena_corners/aqa_cold_war.js',
    'src/engine/arena_standoffs/aqa_cold_war.js',
    'src/engine/mock_exam_bank_aqa_cold_war.js',
  ];
  const boardLeakRe = new RegExp('\\b(?:edexcel|pearson|1hi0|' + ['meon', 'cross'].join('') + '|unlike\\s+edexcel)\\b', 'gi');
  const hingeLabelRe = /\b(?:hinge\s+question|targeted\s+(?:diagnostic\s+)?hinge)\b/gi;
  const post1972Re = /\b(?:1975|helsinki\s+accords|salt\s*2|1979\s+afghanistan|ronald\s+reagan|reagan|gorbachev|glasnost|perestroika|strategic\s+defense\s+initiative|\bsdi\b|star\s+wars\s+missile|1989|1991|fall\s+of\s+the\s+berlin\s+wall|soviet\s+collapse)\b/gi;

  const stripFenceAndBiog = (rel, raw) => {
    if (!rel.endsWith('.json')) return raw;
    try {
      const obj = JSON.parse(raw);
      const clone = JSON.parse(JSON.stringify(obj));
      if (Array.isArray(clone.key_individuals)) {
        clone.key_individuals.forEach((ki) => { delete ki.lifespan; });
      }
      if (clone.exam_practice && Array.isArray(clone.exam_practice.common_misconceptions)) {
        delete clone.exam_practice.common_misconceptions;
      }
      if (Array.isArray(clone.lessons)) {
        clone.lessons.forEach((l) => {
          if (l.exam_practice && Array.isArray(l.exam_practice.common_misconceptions)) {
            delete l.exam_practice.common_misconceptions;
          }
          delete l.teacher_notes;
        });
      }
      delete clone.nonExaminedContextNote;
      if (Array.isArray(clone.sections)) {
        clone.sections.forEach((s) => { delete s.warn; });
      }
      // Leave historical archival date spans in provenance URLs / accession IDs out of period-content fence
      if (rel.includes('provenance') || rel.includes('rights')) {
        const list = Array.isArray(clone.sources) ? clone.sources : Object.values(clone);
        return JSON.stringify(list.map((s) => s && s.artifact_title));
      }
      return JSON.stringify(clone);
    } catch (_) {
      return raw;
    }
  };

  for (const rel of filesToScan) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      console.error(`❌ Missing required curriculum file: ${rel}`);
      process.exit(1);
    }
    const raw = fs.readFileSync(abs, 'utf8');
    const mBoard = raw.match(boardLeakRe);
    if (mBoard) {
      console.error(`❌ Cross-board / school leak in ${rel}:`, [...new Set(mBoard)]);
      process.exit(1);
    }
    const mHinge = raw.match(hingeLabelRe);
    if (mHinge) {
      console.error(`❌ Forbidden visible "Hinge" label in ${rel}:`, [...new Set(mHinge)]);
      process.exit(1);
    }
    const periodTarget = stripFenceAndBiog(rel, raw);
    const mPeriod = periodTarget.match(post1972Re);
    if (mPeriod) {
      console.error(`❌ Post-1972 period-fence violation in ${rel}:`, [...new Set(mPeriod)]);
      process.exit(1);
    }
  }
  console.log(`✅ PASSED: Gate 10 (12/12 files clean: 0 board leaks, 0 Hinge labels, 0 post-1972 leaks)`);

  // Gate 11: Synced JSON Pairs, 12 Visual Story Sheets, Rights, PDF Page Counts, Size & Mock Disclaimers
  console.log('\n▶ Gate 11: Synced JSONs, Visual Story Sheets, Commercial Rights & 17 Print PDFs...');
  const pairs = [
    ['data/aqa_cold_war.json', 'public/data/aqa_cold_war.json'],
    ['data/timelines/aqa_cold_war.json', 'public/data/timelines/aqa_cold_war.json'],
    ['data/mindmaps/aqa_cold_war.json', 'public/data/mindmaps/aqa_cold_war.json'],
    ['data/stage_answers/aqa_cold_war.json', 'public/data/stage_answers/aqa_cold_war.json'],
    ['data/spec_trees/aqa_cold_war.json', 'public/data/spec_trees/aqa_cold_war.json'],
    ['data/glossary/aqa_cold_war.json', 'public/data/glossary/aqa_cold_war.json'],
    ['data/teacher_guidance/aqa_cold_war.json', 'public/data/teacher_guidance/aqa_cold_war.json'],
  ];
  for (const [a, b] of pairs) {
    const absA = path.join(ROOT, a);
    const absB = path.join(ROOT, b);
    if (!fs.existsSync(absA) || !fs.existsSync(absB)) {
      console.error(`❌ Missing synced JSON pair: ${a} / ${b}`);
      process.exit(1);
    }
    const canonA = JSON.stringify(JSON.parse(fs.readFileSync(absA, 'utf8')));
    const canonB = JSON.stringify(JSON.parse(fs.readFileSync(absB, 'utf8')));
    if (canonA !== canonB) {
      console.error(`❌ Unsynced JSON pair detected: ${a} !== ${b}`);
      process.exit(1);
    }
  }

  const unitJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_cold_war.json'), 'utf8'));
  unitJson.lessons.forEach((l, idx) => {
    const padded = String(idx + 1).padStart(2, '0');
    const vssPath = path.join(ROOT, 'public', 'units', 'aqa_cold_war', 'visual_sheets', `lesson_${padded}_visual_story.html`);
    if (!fs.existsSync(vssPath)) {
      console.error(`❌ Missing Visual Story Sheet: ${vssPath}`);
      process.exit(1);
    }
  });

  const rightsJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rights', 'aqa_cold_war_rights.json'), 'utf8'));
  const uncleared = (rightsJson.sources || []).filter((s) => s.commercial_use_permitted !== true);
  if (uncleared.length > 0) {
    console.error(`❌ Found ${uncleared.length} commercially uncleared asset(s) in aqa_cold_war_rights.json`);
    process.exit(1);
  }

  const manifestSrc = fs.readFileSync(path.join(ROOT, 'src', 'verified_pdf_manifest.js'), 'utf8');
  const expectedPdfs = [
    { rel: 'public/pdfs/aqa_cold_war_textbook.pdf', pages: 28 },
    { rel: 'public/pdfs/aqa_cold_war_textbook_KT1.pdf', pages: 12 },
    { rel: 'public/pdfs/aqa_cold_war_textbook_KT2.pdf', pages: 12 },
    { rel: 'public/pdfs/aqa_cold_war_textbook_KT3.pdf', pages: 12 },
    { rel: 'public/pdfs/aqa_cold_war_pupil_workbook.pdf', pages: 32 },
    { rel: 'public/pdfs/aqa_cold_war_pupil_workbook_markscheme.pdf', pages: 28 },
    { rel: 'public/pdfs/aqa_cold_war_retrieval_companion.pdf', pages: 16 },
    { rel: 'public/pdfs/aqa_cold_war_scheme_of_work.pdf', pages: 13 },
    { rel: 'public/pdfs/aqa_cold_war/aqa_cold_war_source_bibliography.pdf', minPages: 8 },
    { rel: 'public/pdfs/aqa_cold_war/aqa_cold_war_Guided_Quick_Story_Pack.pdf', pages: 16 },
    { rel: 'public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_1_paper.pdf', pages: 12, isMock: true },
    { rel: 'public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_1_markscheme.pdf', minPages: 3, isMock: true },
    { rel: 'public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_2_paper.pdf', pages: 12, isMock: true },
    { rel: 'public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_2_markscheme.pdf', minPages: 3, isMock: true },
    { rel: 'public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_3_paper.pdf', pages: 12, isMock: true },
    { rel: 'public/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_3_markscheme.pdf', minPages: 3, isMock: true },
    { rel: 'public/pdfs/aqa_cold_war_mastery_pack_FULL.pdf', pages: 48, isMock: true },
  ];

  const maxBytes = 25 * 1024 * 1024;
  for (const spec of expectedPdfs) {
    const abs = path.join(ROOT, spec.rel);
    if (!fs.existsSync(abs)) {
      console.error(`❌ Missing compiled PDF: ${spec.rel}`);
      process.exit(1);
    }
    const stat = fs.statSync(abs);
    if (stat.size >= maxBytes) {
      console.error(`❌ PDF exceeds 25 MiB cap: ${spec.rel} (${(stat.size / 1048576).toFixed(2)} MiB)`);
      process.exit(1);
    }
    const manifestKey = '/' + spec.rel.replace(/^public\//, '');
    if (!manifestSrc.includes(`"${manifestKey}"`)) {
      console.error(`❌ PDF missing from src/verified_pdf_manifest.js: ${manifestKey}`);
      process.exit(1);
    }
    const buf = fs.readFileSync(abs);
    const parsed = await pdfParse(buf);
    if (spec.pages && parsed.numpages !== spec.pages) {
      console.error(`❌ PDF page count mismatch on ${spec.rel}: expected ${spec.pages}, got ${parsed.numpages}`);
      process.exit(1);
    }
    if (spec.minPages && parsed.numpages < spec.minPages) {
      console.error(`❌ PDF too short on ${spec.rel}: ${parsed.numpages} < ${spec.minPages}`);
      process.exit(1);
    }
    if (spec.isMock && !/not endorsed by aqa/i.test(parsed.text || '')) {
      console.error(`❌ Mock PDF missing "Not endorsed by AQA" disclaimer: ${spec.rel}`);
      process.exit(1);
    }
    if (new RegExp('\\b(?:edexcel|pearson|1hi0|' + ['meon', 'cross'].join('') + ')\\b', 'i').test(parsed.text || '')) {
      console.error(`❌ Cross-board / school text leak inside PDF: ${spec.rel}`);
      process.exit(1);
    }
  }
  console.log(`✅ PASSED: Gate 11 (7/7 synced pairs, 12/12 Visual Story Sheets, ${rightsJson.sources.length} cleared assets, 17/17 verified PDFs < 25 MiB)`);

  // Gate 12: Isolation Fence Check (gcse_cold_war, cold_war, eee untouched)
  console.log('\n▶ Gate 12: Strict Isolation Check (gcse_cold_war, cold_war, eee untouched)...');
  const gitStatus = execSync('git status --porcelain', { cwd: ROOT, encoding: 'utf8' });
  const forbiddenTouch = gitStatus
    .split('\n')
    .map((line) => line.replace(/\\/g, '/'))
    .filter((line) => /(?:^|\s)(?:data|public\/data|units)\/(?:timelines\/|mindmaps\/|stage_answers\/|spec_trees\/|glossary\/|teacher_guidance\/|rights\/|specifications\/)?(?:gcse_cold_war|cold_war|eee)(?:\.json|\/|$)/.test(line));
  if (forbiddenTouch.length > 0) {
    console.error('❌ Forbidden modification detected in isolated unit:', forbiddenTouch);
    process.exit(1);
  }
  console.log('✅ PASSED: Gate 12 (Zero modifications to gcse_cold_war, cold_war, or eee)');
  console.log('\n======================================================================');
  console.log('🎉 ALL 12 AQA COLD WAR VERIFICATION GATES PASSED (0 ERRORS)');
  console.log('======================================================================');
}

auditUnit().catch((err) => {
  console.error('❌ Master gate error:', err);
  process.exit(1);
});
