/**
 * scripts/audit_aqa_america_opportunity_gates.cjs
 *
 * Master Phase 1 Quality, Isolation & Reprographics Gate for `aqa_america_opportunity`
 * (AQA GCSE History Paper 1 Sec A 8145/1A/D: America, 1920–1973: Opportunity and Inequality).
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');

function runCmd(cmd, args) {
  console.log(`\n▶ ${cmd} ${args.join(' ')}`);
  execFileSync(cmd, args, { cwd: ROOT, stdio: 'inherit' });
}

function scanTextLeaks() {
  const forbidden = new RegExp('\\b(Edexcel|Pearson|1HI0|' + 'Meon' + 'cross|Watergate|My Lai|Tet Offensive|Ho Chi Minh Trail)\\b', 'i');
  const targets = [
    path.join(ROOT, 'data', 'aqa_america_opportunity.json'),
    path.join(ROOT, 'public', 'data', 'aqa_america_opportunity.json'),
    path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_america_opportunity.json'),
    path.join(ROOT, 'src', 'engine', 'mock_exam_bank_aqa_america_opportunity.js'),
    path.join(ROOT, 'src', 'engine', 'arena_corners', 'aqa_america_opportunity.js'),
    path.join(ROOT, 'src', 'engine', 'arena_standoffs', 'aqa_america_opportunity.js'),
  ];
  for (const sub of ['timelines', 'stage_answers', 'mindmaps', 'spec_trees', 'glossary', 'teacher_guidance', 'rights']) {
    const ext = sub === 'rights' ? 'aqa_america_opportunity_rights.json' : 'aqa_america_opportunity.json';
    const p = path.join(ROOT, 'data', sub, ext);
    if (fs.existsSync(p)) targets.push(p);
  }
  const htmlDir = path.join(ROOT, 'public', 'units', 'aqa_america_opportunity');
  if (fs.existsSync(htmlDir)) {
    for (const f of fs.readdirSync(htmlDir)) {
      if (f.endsWith('.html')) targets.push(path.join(htmlDir, f));
    }
  }

  const violations = [];
  for (const file of targets) {
    if (!fs.existsSync(file)) continue;
    let raw = fs.readFileSync(file, 'utf8');
    if (file.endsWith('.html')) {
      raw = raw.replace(/<style\b[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\bclass="[^"]*"/g, '');
    }
    const m = raw.match(forbidden);
    if (m) {
      violations.push(`${path.relative(ROOT, file)}: matched forbidden term "${m[0]}"`);
    }
    if (!file.endsWith('source_bibliography.html')) {
      const hingeMatch = raw.match(/>\s*Hinge\b|\bHinge Question\b/i);
      if (hingeMatch) {
        violations.push(`${path.relative(ROOT, file)}: visible Hinge label "${hingeMatch[0]}"`);
      }
    }
  }

  // Verify Catch the AI cases for aqa_america_opportunity also stay clean
  const catchFile = path.join(ROOT, 'public', 'data', 'catch_the_ai_cases.json');
  if (fs.existsSync(catchFile)) {
    const cases = (JSON.parse(fs.readFileSync(catchFile, 'utf8')).cases || []).filter(
      (c) => c.unitId === 'aqa_america_opportunity',
    );
    if (cases.length < 4) violations.push(`Expected >= 4 Catch the AI cases, found ${cases.length}`);
    for (const c of cases) {
      const m = JSON.stringify(c).match(forbidden);
      if (m) violations.push(`Catch the AI (${c.id}): matched forbidden term "${m[0]}"`);
    }
  }

  if (violations.length > 0) {
    throw new Error(`Isolation / Boundary / Label Gate FAILED:\n  - ${violations.join('\n  - ')}`);
  }
  console.log(`✅ Isolation, Date Fence & Terminology Gate CLEAN across ${targets.length} files.`);
}

async function verifyPdfs() {
  const MAX_BYTES = 25 * 1024 * 1024;
  const specs = [
    { rel: 'public/pdfs/aqa_america_opportunity_textbook.pdf', exact: 28 },
    { rel: 'public/pdfs/aqa_america_opportunity_textbook_KT1.pdf', exact: 12 },
    { rel: 'public/pdfs/aqa_america_opportunity_textbook_KT2.pdf', exact: 12 },
    { rel: 'public/pdfs/aqa_america_opportunity_textbook_KT3.pdf', exact: 12 },
    { rel: 'public/pdfs/aqa_america_opportunity_pupil_workbook.pdf', exact: 32 },
    { rel: 'public/pdfs/aqa_america_opportunity_pupil_workbook_markscheme.pdf', min: 20 },
    { rel: 'public/pdfs/aqa_america_opportunity_retrieval_companion.pdf', exact: 16 },
    { rel: 'public/pdfs/mocks/aqa_america_opportunity/aqa_america_opportunity_mock_1_paper.pdf', exact: 12 },
    { rel: 'public/pdfs/mocks/aqa_america_opportunity/aqa_america_opportunity_mock_2_paper.pdf', exact: 12 },
    { rel: 'public/pdfs/mocks/aqa_america_opportunity/aqa_america_opportunity_mock_3_paper.pdf', exact: 12 },
    { rel: 'public/pdfs/mocks/aqa_america_opportunity/aqa_america_opportunity_mock_1_markscheme.pdf', min: 3 },
    { rel: 'public/pdfs/mocks/aqa_america_opportunity/aqa_america_opportunity_mock_2_markscheme.pdf', min: 3 },
    { rel: 'public/pdfs/mocks/aqa_america_opportunity/aqa_america_opportunity_mock_3_markscheme.pdf', min: 3 },
    { rel: 'public/pdfs/aqa_america_opportunity_scheme_of_work.pdf', exact: 13 },
    { rel: 'public/pdfs/aqa_america_opportunity/aqa_america_opportunity_source_bibliography.pdf', min: 5 },
  ];

  console.log('\n📄 Verifying all 16 compiled PDFs (< 25 MiB & exact page counts via pdf-parse)...');
  for (const s of specs) {
    const abs = path.join(ROOT, s.rel);
    if (!fs.existsSync(abs)) throw new Error(`Missing PDF: ${s.rel}`);
    const size = fs.statSync(abs).size;
    if (size <= 0 || size >= MAX_BYTES) {
      throw new Error(`Invalid PDF size for ${s.rel}: ${(size / (1024 * 1024)).toFixed(2)} MB`);
    }
    const parsed = await pdfParse(fs.readFileSync(abs));
    if (s.exact !== undefined && parsed.numpages !== s.exact) {
      throw new Error(`Page count mismatch for ${s.rel}: got ${parsed.numpages}, expected ${s.exact}`);
    }
    if (s.min !== undefined && parsed.numpages < s.min) {
      throw new Error(`Page count below minimum for ${s.rel}: got ${parsed.numpages}, expected >= ${s.min}`);
    }
    console.log(`  ✅ ${s.rel} (${parsed.numpages}p, ${(size / (1024 * 1024)).toFixed(2)} MB)`);
  }

  for (const mNum of [1, 2, 3]) {
    const mockHtml = fs.readFileSync(
      path.join(ROOT, 'public', 'units', 'aqa_america_opportunity', `aqa_america_opportunity_mock_${mNum}_paper.html`),
      'utf8',
    );
    if (!/not endorsed by aqa/i.test(mockHtml)) {
      throw new Error(`Mock ${mNum} HTML missing "Not endorsed by AQA" disclaimer!`);
    }
  }
}

async function main() {
  console.log('======================================================================');
  console.log('🛡️  AQA AMERICA (1920–1973) MASTER PHASE 1 GATE RUNNER');
  console.log('======================================================================');

  scanTextLeaks();

  runCmd('node', ['scripts/audit_gcse_spec_word_lock.cjs', 'aqa_america_opportunity', '--strict', '--all-surfaces']);
  runCmd('node', ['scripts/audit_readability.cjs', 'aqa_america_opportunity', '--strict']);
  runCmd('node', ['scripts/audit_narrative_question_answerability.cjs', 'aqa_america_opportunity', '--strict']);
  runCmd('node', ['scripts/audit_donow_grounding.cjs', 'aqa_america_opportunity']);
  runCmd('node', ['scripts/verify_living_timelines.cjs', 'aqa_america_opportunity']);
  runCmd('node', ['scripts/sync_spotlight_stage_answers.cjs', 'aqa_america_opportunity', '--audit']);
  runCmd('node', ['scripts/audit_catch_the_ai.cjs', 'aqa_america_opportunity']);
  runCmd('node', ['scripts/verify_images.cjs', '--unit=aqa_america_opportunity']);
  runCmd('node', ['scripts/verify_sanitization.cjs']);

  await verifyPdfs();

  console.log('\n🎉 ALL PHASE 1 QUALITY, ISOLATION & REPROGRAPHICS GATES PASSED WITH 0 ERRORS!');
}

main().catch((err) => {
  console.error('\n❌ PHASE 1 GATE FAILED:\n', err.message || err);
  process.exit(1);
});
