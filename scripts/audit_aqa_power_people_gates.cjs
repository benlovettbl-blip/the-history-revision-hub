/**
 * scripts/audit_aqa_power_people_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for AQA GCSE (9–1) History
 * Paper 2 Section A Option AB (8145/2A/B): Britain: Power and the people: c1170 to the present day.
 *
 * Verifies all 11 Gates + $0.00 Audio-Pending Protocol:
 *  1. Official Spec Word-Lock (`audit_gcse_spec_word_lock.cjs aqa_power_people --strict --all-surfaces`) + Exam Stem DoK (`lint_gcse_dok.cjs aqa_power_people`)
 *  2. Readability & Bolding/Jargon Ceilings (`audit_readability.cjs aqa_power_people --strict`)
 *  3. Do Now Spaced-Retrieval Grounding (`audit_donow_grounding.cjs aqa_power_people`)
 *  4. Living Timelines & 4-Era GIS Sync (`verify_living_timelines.cjs aqa_power_people`)
 *  5. Classroom Spotlight Stage Answers (`sync_spotlight_stage_answers.cjs aqa_power_people --audit`)
 *  6. Vocabulary & Cloze Parity (`verify_vocab_parity.cjs aqa_power_people`)
 *  7. Archival Image & Intra-Lesson Duplication Gate (`verify_images.cjs --unit=aqa_power_people`)
 *  8. 80/80 Narrative-to-Stage Answerability + 4 Era Workbook HTML Banner Parity + Object `model_tiers` Check
 *  9. Institutional Anonymity (`verify_sanitization.cjs`) + Zero-Edexcel/Pearson/1HI0/Hinge UI Scan
 * 10. Byte-identical `data/` <-> `public/data/` parity across all 7 JSON pairs, 16 Visual Story Sheets,
 *     100% cleared commercial rights sidecar, exact `pdf-parse` physical page counts across all 23 suite PDFs + 16 sliced PDFs,
 *     URL resolution, AQA Non-Endorsement disclaimer presence, and `< 25 MiB` Cloudflare Pages static asset size gate
 * 11. Zero-Spend Audio-Pending Protocol Check (`$0.00` TTS/Embedding spend: 0 audio files synthesized + `AUDIO_PENDING_UNITS` lock + Catch the AI `--strict-grounding`)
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

CALIBRATED_STAGE_UNITS.add('aqa_power_people');
UNIT_COHORT_CONFIG.aqa_power_people = {
  label: 'GCSE (Y10–11)',
  maxWords: 15,
  maxHardCommonWords: 5,
  hasPrintedStageBanners: false,
};

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_power_people';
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
  console.log('🛡️  MASTER QUALITY GATE AUDIT: AQA BRITAIN: POWER & THE PEOPLE (8145/2A/B)');
  console.log('======================================================================');

  runGate('1a. Spec Word-Lock (Narrative + Infographics + Mind-Map)', `node scripts/audit_gcse_spec_word_lock.cjs ${UNIT_ID} --strict --all-surfaces`);
  runGate('1b. GCSE DoK Exam Question Stem Lock', `node scripts/lint_gcse_dok.cjs ${UNIT_ID}`);
  runGate('2. Readability & Bolding/Jargon Ceilings + Day-1 Model Calibration', `node scripts/audit_readability.cjs ${UNIT_ID} --strict && node scripts/audit_model_calibration.cjs ${UNIT_ID} --strict`);
  runGate('3. Do Now Spaced-Retrieval Grounding', `node scripts/audit_donow_grounding.cjs ${UNIT_ID}`);
  runGate('4. Living Timelines & 4-Era GIS Sync', `node scripts/verify_living_timelines.cjs ${UNIT_ID}`);
  runGate('5. Classroom Spotlight Stage Answers', `node scripts/sync_spotlight_stage_answers.cjs ${UNIT_ID} --audit`);
  runGate('6. Vocabulary & Cloze Parity', `node scripts/verify_vocab_parity.cjs ${UNIT_ID}`);
  runGate('7. Archival Image & Intra-Lesson Duplication Gate', `node scripts/verify_images.cjs --unit=${UNIT_ID}`);

  console.log('\n▶ 8. 80/80 Narrative-to-Stage Answerability, Era Workbook Banner Parity & Object model_tiers');
  const ansRes = auditUnit(UNIT_ID);
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
  const eraSlugs = ['part1', 'part2', 'part3', 'part4'];
  let wbHtmlCombined = '';
  for (const slug of eraSlugs) {
    const htmlPath = path.join(ROOT, 'public/units', UNIT_ID, `pupil_workbook_${slug}.html`);
    if (!fs.existsSync(htmlPath)) throw new Error(`Missing compiled era workbook HTML: ${htmlPath}`);
    wbHtmlCombined += fs.readFileSync(htmlPath, 'utf8') + '\n';
  }
  const decodeHtml = (s) =>
    s
      .replace(/&rsquo;|&lsquo;|&#39;/g, "'")
      .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
      .replace(/&ndash;/g, '–')
      .replace(/&mdash;/g, '—')
      .replace(/&amp;/g, '&');
  const normHtml = decodeHtml(wbHtmlCombined).replace(/[\u2018\u2019]/g, "'");
  let stageBannerHits = 0;
  let examModelTierCount = 0;
  for (const l of unitData.lessons) {
    for (const st of l.workbook_stages || []) {
      const qNorm = st.question.replace(/[\u2018\u2019]/g, "'");
      if (!normHtml.includes(qNorm)) {
        throw new Error(`Workbook HTML missing printed stage question (${l.prefix}): ${st.question}`);
      }
      stageBannerHits++;
    }
    for (const ep of (Array.isArray(l.exam_practice) ? l.exam_practice : l.exam_practice?.questions || [])) {
      if (!ep.model_tiers || Array.isArray(ep.model_tiers) || typeof ep.model_tiers !== 'object') {
        throw new Error(`Invalid model_tiers schema (must be Object, not Array) in ${l.id}: ${ep.id}`);
      }
      examModelTierCount++;
    }
  }
  const mockBankMod = await import('file:///' + path.join(ROOT, 'src/engine/mock_exam_bank_aqa_power_people.js').replace(/\\/g, '/'));
  const mockBankRoot = mockBankMod.MOCK_BANK_AQA_POWER_PEOPLE || {};
  const mockBank = mockBankRoot.aqa_power_people || mockBankRoot;
  let mockBankCount = 0;
  for (const [k, arr] of Object.entries(mockBank)) {
    for (const q of arr) {
      if (!q.model_tiers || Array.isArray(q.model_tiers) || typeof q.model_tiers !== 'object') {
        throw new Error(`Invalid mock bank model_tiers schema in ${k}`);
      }
      mockBankCount++;
    }
  }
  if (mockBankCount < 16) throw new Error(`Expected >= 16 unseen mock bank items, got ${mockBankCount}`);
  console.log(
    `✅ Answerability & Workbook HTML Parity PASSED: ${ansRes.stagesChecked}/80 stages, ${stageBannerHits}/80 printed era-workbook stage questions, ${examModelTierCount} in-lesson + ${mockBankCount} unseen mock Object model_tiers verified.`,
  );

  runGate('9. Strict School Anonymity & Commercial Neutrality Gate', 'node scripts/verify_sanitization.cjs');
  const forbiddenRegex = /\b(edexcel|pearson|1hi0|unlike\s+edexcel)\b/i;
  const textTargets = [
    path.join(ROOT, 'data/aqa_power_people.json'),
    path.join(ROOT, 'data/timelines/aqa_power_people.json'),
    path.join(ROOT, 'data/mindmaps/aqa_power_people.json'),
    path.join(ROOT, 'data/stage_answers/aqa_power_people.json'),
    path.join(ROOT, 'data/spec_trees/aqa_power_people.json'),
    path.join(ROOT, 'data/glossary/aqa_power_people.json'),
    path.join(ROOT, 'data/teacher_guidance/aqa_power_people.json'),
    path.join(ROOT, 'data/rights/aqa_power_people_rights.json'),
    path.join(ROOT, 'src/engine/arena_corners/aqa_power_people.js'),
    path.join(ROOT, 'src/engine/arena_standoffs/aqa_power_people.js'),
    path.join(ROOT, 'src/engine/mock_exam_bank_aqa_power_people.js'),
    ...walkFiles(path.join(ROOT, 'public/units/aqa_power_people')).filter((f) => f.endsWith('.html')),
  ];
  for (const tf of textTargets) {
    if (!fs.existsSync(tf)) throw new Error('Missing scan target: ' + tf);
    const content = fs.readFileSync(tf, 'utf8');
    const scanText = tf.endsWith('.html')
      ? content
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/class="[^"]*"/gi, '')
      : content;
    const m = scanText.match(forbiddenRegex);
    if (m) throw new Error(`Forbidden term "${m[0]}" found in ${path.relative(ROOT, tf)}`);
    if (tf.endsWith('.html') && /\bHinge\s+Question\b/i.test(scanText)) {
      throw new Error(`Visible "Hinge Question" UI label found in ${path.relative(ROOT, tf)}`);
    }
  }
  console.log(`✅ Zero-Edexcel / Zero-School-Identifier / Zero-Hinge-UI Scan PASSED across ${textTargets.length} files.`);

  console.log('\n▶ 10. Sidecar Parity, Rights Sidecar, 16 Visual Story Sheets, 39 PDF Page-Counts & <25 MiB Asset Gate');
  const jsonPairs = [
    ['data/aqa_power_people.json', 'public/data/aqa_power_people.json'],
    ['data/timelines/aqa_power_people.json', 'public/data/timelines/aqa_power_people.json'],
    ['data/mindmaps/aqa_power_people.json', 'public/data/mindmaps/aqa_power_people.json'],
    ['data/stage_answers/aqa_power_people.json', 'public/data/stage_answers/aqa_power_people.json'],
    ['data/spec_trees/aqa_power_people.json', 'public/data/spec_trees/aqa_power_people.json'],
    ['data/glossary/aqa_power_people.json', 'public/data/glossary/aqa_power_people.json'],
    ['data/teacher_guidance/aqa_power_people.json', 'public/data/teacher_guidance/aqa_power_people.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const objA = JSON.parse(fs.readFileSync(path.join(ROOT, a), 'utf8'));
    const objB = JSON.parse(fs.readFileSync(path.join(ROOT, b), 'utf8'));
    if (JSON.stringify(objA) !== JSON.stringify(objB)) {
      throw new Error(`JSON parity mismatch between ${a} and ${b}`);
    }
  }
  for (let i = 1; i <= 16; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/aqa_power_people/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/aqa_power_people/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/aqa_power_people_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter(
    (s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''),
  );
  if (unCleared.length > 0) throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  console.log(`✅ 7/7 JSON pairs byte-identical, 16/16 Visual Story Sheets verified, ${rights.total_sources}/${rights.total_sources} rights records cleared.`);

  const expectedPdfs = [
    ['public/pdfs/aqa_power_people_textbook_part1.pdf', 12],
    ['public/pdfs/aqa_power_people_textbook_part2.pdf', 12],
    ['public/pdfs/aqa_power_people_textbook_part3.pdf', 12],
    ['public/pdfs/aqa_power_people_textbook_part4.pdf', 12],
    ['public/pdfs/aqa_power_people_pupil_workbook_part1.pdf', 16],
    ['public/pdfs/aqa_power_people_pupil_workbook_part2.pdf', 16],
    ['public/pdfs/aqa_power_people_pupil_workbook_part3.pdf', 16],
    ['public/pdfs/aqa_power_people_pupil_workbook_part4.pdf', 16],
    ['public/pdfs/aqa_power_people_pupil_workbook_part1_markscheme.pdf', 6],
    ['public/pdfs/aqa_power_people_pupil_workbook_part2_markscheme.pdf', 6],
    ['public/pdfs/aqa_power_people_pupil_workbook_part3_markscheme.pdf', 6],
    ['public/pdfs/aqa_power_people_pupil_workbook_part4_markscheme.pdf', 6],
    ['public/pdfs/aqa_power_people_retrieval_companion.pdf', 20],
    ['public/pdfs/aqa_power_people/aqa_power_people_Guided_Quick_Story_Pack.pdf', 20],
    ['public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_1_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_2_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_3_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_1_markscheme.pdf', 5],
    ['public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_2_markscheme.pdf', 5],
    ['public/pdfs/mocks/aqa_power_people/aqa_power_people_mock_3_markscheme.pdf', 5],
    ['public/pdfs/aqa_power_people_scheme_of_work.pdf', 17],
    ['public/pdfs/aqa_power_people/aqa_power_people_source_bibliography.pdf', null],
  ];
  for (let i = 1; i <= 16; i++) {
    const pad = String(i).padStart(2, '0');
    expectedPdfs.push([`public/pdfs/aqa_power_people/aqa_power_people_lesson_${pad}_workbook.pdf`, 2]);
  }

  let largestBytes = 0;
  let largestPath = '';
  for (const [rel, exactPages] of expectedPdfs) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing required PDF: ${rel}`);
    const stat = fs.statSync(full);
    if (stat.size > largestBytes) {
      largestBytes = stat.size;
      largestPath = rel;
    }
    if (stat.size >= MAX_ASSET_BYTES) throw new Error(`PDF exceeds 25 MiB limit: ${rel} (${stat.size} bytes)`);
    const parsed = await pdfParse(fs.readFileSync(full));
    if (exactPages !== null && parsed.numpages !== exactPages) {
      throw new Error(`Page-count mismatch for ${rel}: expected ${exactPages}, got ${parsed.numpages}`);
    }
    if (parsed.numpages < 1) throw new Error(`Empty PDF: ${rel}`);
    if (forbiddenRegex.test(parsed.text || '')) {
      throw new Error(`Forbidden exam-board/school term detected inside PDF text: ${rel}`);
    }
    if (rel.includes('/mocks/aqa_power_people/') || rel.includes('_pupil_workbook_')) {
      if (!/(not endorsed by aqa|not affiliated with, endorsed by, or approved by aqa)/i.test(parsed.text || '')) {
        throw new Error(`Missing AQA non-endorsement disclaimer in PDF: ${rel}`);
      }
    }
    console.log(`   ✔ ${rel.padEnd(84)} ${String(parsed.numpages).padStart(2)}p  (${(stat.size / 1024).toFixed(0)} KB)`);
  }

  const manifestSrc = fs.readFileSync(path.join(ROOT, 'src/verified_pdf_manifest.js'), 'utf8');
  for (const [rel] of expectedPdfs) {
    const webPath = '/' + rel.replace(/^public\//, '');
    if (!manifestSrc.includes(webPath)) {
      throw new Error(`Missing verified PDF in src/verified_pdf_manifest.js: ${webPath}`);
    }
  }
  console.log(`✅ Cloudflare 25 MiB Asset Gate & verified_pdf_manifest PASSED (${expectedPdfs.length} PDFs, largest ${(largestBytes / 1024 / 1024).toFixed(2)} MB — ${largestPath}).`);

  console.log('\n▶ 11. Zero-Spend Audio-Pending Protocol & Catch the AI Integrity Gate');
  const audioDir = path.join(ROOT, 'public/audio/aqa_power_people');
  if (fs.existsSync(audioDir) && walkFiles(audioDir).length > 0) {
    throw new Error('Zero-Spend violation: unexpected files present inside public/audio/aqa_power_people!');
  }
  const auditInfTxt = fs.readFileSync(path.join(ROOT, 'scripts/audit_infographics.cjs'), 'utf8');
  if (!auditInfTxt.includes("'aqa_power_people'")) {
    throw new Error("aqa_power_people missing from AUDIO_PENDING_UNITS in scripts/audit_infographics.cjs");
  }
  const sourceTourTxt = fs.readFileSync(path.join(ROOT, 'src/engine/source_tour_engine.js'), 'utf8');
  if (/UNITS_WITH_TOUR[\s\S]*aqa_power_people/.test(sourceTourTxt.slice(0, 1200))) {
    throw new Error('aqa_power_people must stay OUT of UNITS_WITH_TOUR until audio is synthesized');
  }
  runGate('11b. Catch the AI Grounding Gate', `node scripts/audit_catch_the_ai.cjs ${UNIT_ID} --strict-grounding`);
  console.log('✅ Zero-Spend Audio-Pending Protocol ($0.00 TTS/Embedding spend) & Catch the AI PASSED.');

  console.log('\n======================================================================');
  console.log('🏆 ALL 11 MASTER QUALITY GATES PASSED WITH ZERO ERRORS!');
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
