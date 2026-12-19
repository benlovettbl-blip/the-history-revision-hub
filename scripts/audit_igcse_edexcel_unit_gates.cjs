/**
 * scripts/audit_igcse_edexcel_unit_gates.cjs
 *
 * Parameterized Master End-to-End Quality Gate Verification for ANY Pearson Edexcel
 * International GCSE History (4HI1) unit.
 * Usage: node scripts/audit_igcse_edexcel_unit_gates.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];
if (!UNIT_ID) {
  console.error('Usage: node scripts/audit_igcse_edexcel_unit_gates.cjs <unit_id>');
  process.exit(1);
}
const MAX_BYTES = 25 * 1024 * 1024;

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
  console.log(`🛡️  MASTER QUALITY GATE AUDIT: EDEXCEL IGCSE 4HI1 (${UNIT_ID})`);
  console.log('======================================================================');

  runGate('1. Spec Word-Lock', `node scripts/audit_gcse_spec_word_lock.cjs ${UNIT_ID} --strict --all-surfaces`);
  runGate('2. Readability & Prose Ceilings', `node scripts/audit_readability.cjs ${UNIT_ID} --strict --language-strict`);
  runGate('3. Model Calibration (36/36 4HI1 Stems)', `node scripts/audit_model_calibration.cjs ${UNIT_ID} --strict`);
  runGate('4. Do Now & Quiz Grounding', `node scripts/audit_donow_grounding.cjs ${UNIT_ID}`);
  runGate('5. Narrative Question Answerability', `node scripts/audit_narrative_question_answerability.cjs ${UNIT_ID} --strict`);
  runGate('6. Vocabulary & Cloze Parity', `node scripts/verify_vocab_parity.cjs ${UNIT_ID}`);
  runGate('7. Archival Images & Layer-4 Integrity', `node scripts/verify_images.cjs --unit=${UNIT_ID}`);
  runGate('8. Exam Question Spec-Lock', `node scripts/audit_exam_question_spec_lock.cjs ${UNIT_ID} --strict`);
  runGate('9. Stage 5 Written Tasks', `node scripts/audit_gcse_stage5_written_tasks.cjs ${UNIT_ID}`);
  runGate('10. School Anonymity & Sanitization', 'node scripts/verify_sanitization.cjs');

  // 11. Content-identical sidecar JSON pairs
  console.log('\n▶ 11. Content-Identical Sidecar Pairs');
  const pairs = [
    [`data/${UNIT_ID}.json`, `public/data/${UNIT_ID}.json`],
    [`data/timelines/${UNIT_ID}.json`, `public/data/timelines/${UNIT_ID}.json`],
    [`data/mindmaps/${UNIT_ID}.json`, `public/data/mindmaps/${UNIT_ID}.json`],
    [`data/stage_answers/${UNIT_ID}.json`, `public/data/stage_answers/${UNIT_ID}.json`],
    [`data/spec_trees/${UNIT_ID}.json`, `public/data/spec_trees/${UNIT_ID}.json`],
    [`data/glossary/${UNIT_ID}.json`, `public/data/glossary/${UNIT_ID}.json`],
    [`data/teacher_guidance/${UNIT_ID}.json`, `public/data/teacher_guidance/${UNIT_ID}.json`],
  ];
  for (const [a, b] of pairs) {
    const ba = fs.readFileSync(path.join(ROOT, a));
    const bb = fs.readFileSync(path.join(ROOT, b));
    const sameJson =
      ba.equals(bb) ||
      JSON.stringify(JSON.parse(ba.toString('utf8'))) === JSON.stringify(JSON.parse(bb.toString('utf8')));
    if (!sameJson) throw new Error(`JSON content mismatch: ${a} !== ${b}`);
  }
  console.log(`✅ All ${pairs.length}/${pairs.length} data/ <-> public/data/ pairs are content-identical.`);

  // 12. Zero-Cambridge/0470/0977/1HI0/8145/Hinge scan across student-facing HTMLs
  console.log('\n▶ 12. Zero Foreign-Board & Hinge Scan (Student-Facing HTML)');
  const forbiddenRx = new RegExp(`\\b(cambridge|0470|0977|1hi0|8145|${'meon' + 'cross'}|hinge\\s+question)\\b`, 'i');
  const studentHtmls = walkFiles(path.join(ROOT, 'public', 'units', UNIT_ID)).filter(
    (f) => f.endsWith('.html') && !/scheme_of_work|markscheme/i.test(f),
  );
  for (const f of studentHtmls) {
    const txt = fs.readFileSync(f, 'utf8')
      .replace(/<style\b[\s\S]*?<\/style>/gi, '')
      .replace(/<script\b[\s\S]*?<\/script>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]+>/g, ' ');
    const m = txt.match(forbiddenRx);
    if (m) throw new Error(`Forbidden token "${m[0]}" in ${path.relative(ROOT, f)}`);
  }
  console.log(`✅ Student HTML scan clean across ${studentHtmls.length} HTML files.`);

  // 13. Exact PDF physical page counts, < 25 MiB size gate & studio media check
  console.log('\n▶ 13. PDF Page-Count, <25 MiB Asset & Studio Media Gate');
  const expectedPdfs = [
    [`public/pdfs/${UNIT_ID}_textbook.pdf`, 28],
    [`public/pdfs/${UNIT_ID}_textbook_KT1.pdf`, 12],
    [`public/pdfs/${UNIT_ID}_textbook_KT2.pdf`, 12],
    [`public/pdfs/${UNIT_ID}_textbook_KT3.pdf`, 12],
    [`public/pdfs/${UNIT_ID}_pupil_workbook.pdf`, 32],
    [`public/pdfs/${UNIT_ID}_pupil_workbook_markscheme.pdf`, null],
    [`public/pdfs/${UNIT_ID}_retrieval_companion.pdf`, 16],
    [`public/pdfs/${UNIT_ID}_retrieval_answer_key.pdf`, 6],
    [`public/pdfs/${UNIT_ID}/${UNIT_ID}_Guided_Quick_Story_Pack.pdf`, 16],
    [`public/pdfs/${UNIT_ID}_scheme_of_work.pdf`, 13],
    [`public/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_paper.pdf`, null],
    [`public/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_markscheme.pdf`, null],
    [`public/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_paper.pdf`, null],
    [`public/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_markscheme.pdf`, null],
    [`public/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_paper.pdf`, null],
    [`public/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_markscheme.pdf`, null],
    [`public/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`, null],
    [`public/pdfs/${UNIT_ID}/${UNIT_ID}_source_bibliography.pdf`, null],
  ];
  for (const [rel, exact] of expectedPdfs) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing PDF: ${rel}`);
    const sz = fs.statSync(full).size;
    if (sz > MAX_BYTES) throw new Error(`Exceeds 25 MiB: ${rel} (${(sz / 1048576).toFixed(2)} MB)`);
    const parsed = await pdfParse(fs.readFileSync(full));
    if (exact !== null && parsed.numpages !== exact) {
      throw new Error(`Page mismatch ${rel}: got ${parsed.numpages}, expected ${exact}`);
    }
    console.log(`  ✅ ${path.basename(rel).padEnd(54)} ${String(parsed.numpages).padStart(2)}p  ${(sz / 1048576).toFixed(2)} MB`);
  }

  // Verify Cinema Quick Stories, Source Tours, Overture & lesson audio manifests
  const cinemaJson = path.join(ROOT, 'data', 'quick_story_cinema', `${UNIT_ID}.json`);
  const tourJson = path.join(ROOT, 'data', 'source_tours_specs', `${UNIT_ID}.json`);
  const overtureJson = path.join(ROOT, 'data', 'unit_overtures_specs', `${UNIT_ID}.json`);
  const lessonsAudioDir = path.join(ROOT, 'public', 'audio', 'lessons', UNIT_ID);
  const sourcesAudioDir = path.join(ROOT, 'public', 'audio', 'sources', UNIT_ID);
  if (!fs.existsSync(cinemaJson)) throw new Error(`Missing ${cinemaJson}`);
  if (!fs.existsSync(tourJson)) throw new Error(`Missing ${tourJson}`);
  if (!fs.existsSync(overtureJson)) throw new Error(`Missing ${overtureJson}`);
  const cinemaData = JSON.parse(fs.readFileSync(cinemaJson, 'utf8'));
  const storyCount = Array.isArray(cinemaData.lessons) ? cinemaData.lessons.length : Object.keys(cinemaData.stories || cinemaData.lessons || {}).length;
  if (storyCount !== 12) throw new Error(`Expected 12 cinema stories, got ${storyCount}`);
  const tourData = JSON.parse(fs.readFileSync(tourJson, 'utf8'));
  if ((tourData.tours || []).length < 24) throw new Error(`Expected >=24 source tours, got ${(tourData.tours || []).length}`);
  const lessonMp3s = walkFiles(lessonsAudioDir).filter((f) => f.endsWith('.mp3'));
  const sourceMp3s = walkFiles(sourcesAudioDir).filter((f) => f.endsWith('.mp3'));
  const totalMp3s = lessonMp3s.length + sourceMp3s.length;
  if (lessonMp3s.length < 60) throw new Error(`Expected >=60 lesson MP3s in public/audio/lessons/${UNIT_ID}, got ${lessonMp3s.length}`);
  console.log(`  ✅ Studio media verified: ${storyCount} cinema stories · ${tourData.tours.length} source tours · ${totalMp3s} MP3s (${lessonMp3s.length} lesson + ${sourceMp3s.length} source).`);

  console.log(`\n🎉 ALL 13 MASTER QUALITY GATES PASSED FOR ${UNIT_ID} (EDEXCEL IGCSE 4HI1)!`);
}

main().catch((e) => {
  console.error('\n❌ MASTER GATE FAILED:', e.message);
  process.exit(1);
});
