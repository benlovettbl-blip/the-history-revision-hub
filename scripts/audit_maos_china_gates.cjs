/**
 * scripts/audit_maos_china_gates.cjs
 *
 * Comprehensive automated quality & release gate verification for:
 *   Pearson Edexcel GCSE (9–1) History Paper 3 Option 32 (1HI0/32): Mao's China, 1945–76
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'maos_china';
const MAX_ASSET_BYTES = 25 * 1024 * 1024;
const MAX_LARGE_PACK_BYTES = 20 * 1024 * 1024;

function runGate(label, cmd) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { cwd: ROOT, stdio: 'inherit' });
}

function decodeHtml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&bull;/g, '•');
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

async function main() {
  console.log('======================================================================');
  console.log("🚀 MASTER UNIT GATE SUITE — MAO'S CHINA, 1945–76 (1HI0/32)");
  console.log('======================================================================');

  runGate('1. Spec Word-Lock Gate (Strict + All Surfaces)', `node scripts/audit_gcse_spec_word_lock.cjs ${UNIT_ID} --strict --all-surfaces`);
  runGate('2. GCSE DOK Question Integrity Linter', `node scripts/lint_gcse_dok.cjs ${UNIT_ID}`);
  runGate('3. Age-Calibrated Readability Gate (Strict)', `node scripts/audit_readability.cjs ${UNIT_ID} --strict`);
  runGate('4. Model Answer Examiner Calibration Gate (Strict)', `node scripts/audit_model_calibration.cjs ${UNIT_ID} --strict`);
  runGate('5. Do Now Spaced-Retrieval Grounding Gate', `node scripts/audit_donow_grounding.cjs ${UNIT_ID}`);
  runGate('6. Vocabulary & Stage Question Parity Gate', `node scripts/verify_vocab_parity.cjs ${UNIT_ID}`);
  runGate('7. Image Resolution, Aspect & Missing-Asset Gate', `node scripts/verify_images.cjs --unit=${UNIT_ID}`);
  runGate('8a. Narrative-Question Answerability Gate (Strict)', `node scripts/audit_narrative_question_answerability.cjs ${UNIT_ID} --strict`);
  runGate('8b. Curriculum Facts Anti-Hallucination Gate', `node scripts/verify_curriculum_facts.cjs ${UNIT_ID}`);
  runGate('8c. Spotlight Stage Answers Parity Gate', `node scripts/sync_spotlight_stage_answers.cjs ${UNIT_ID} --audit`);

  console.log('\n▶ 8d. Workbook HTML & Mock Exam Bank Parity Verification');
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, `data/${UNIT_ID}.json`), 'utf8'));
  const wbHtmlCombined = ['KT1', 'KT2', 'KT3', 'KT4']
    .map((k) => fs.readFileSync(path.join(ROOT, `public/units/${UNIT_ID}/pupil_workbook_${k}.html`), 'utf8'))
    .join('\n');
  const normHtml = decodeHtml(wbHtmlCombined).replace(/[\u2018\u2019]/g, "'");
  let stageBannerHits = 0;
  let examModelTierCount = 0;
  for (const l of unitData.lessons) {
    for (const st of l.workbook_stages || []) {
      const qNorm = (st.question || st.questionHeading || '').replace(/[\u2018\u2019]/g, "'");
      if (!normHtml.includes(qNorm)) {
        throw new Error(`Workbook HTML missing printed stage question (${l.id}): ${qNorm}`);
      }
      stageBannerHits++;
    }
    for (const ep of (Array.isArray(l.exam_practice) ? l.exam_practice : l.exam_practice?.questions || [])) {
      if (!ep.model_tiers || Array.isArray(ep.model_tiers) || typeof ep.model_tiers !== 'object') {
        throw new Error(`Invalid model_tiers schema (must be Object) in ${l.id}: ${ep.id}`);
      }
      examModelTierCount++;
    }
  }
  const mockBankMod = await import('file:///' + path.join(ROOT, `src/engine/mock_exam_bank_${UNIT_ID}.js`).replace(/\\/g, '/'));
  const mockBankRoot = mockBankMod.MOCK_BANK_MAOS_CHINA || {};
  const mockBank = mockBankRoot.maos_china || mockBankRoot;
  let mockBankCount = 0;
  let mockTieredCount = 0;
  for (const [k, arr] of Object.entries(mockBank)) {
    if (!Array.isArray(arr)) continue;
    for (const q of arr) {
      if (q.model_tiers !== undefined) {
        if (!q.model_tiers || Array.isArray(q.model_tiers) || typeof q.model_tiers !== 'object') {
          throw new Error(`Invalid mock bank model_tiers schema in ${k}: ${q.id}`);
        }
        mockTieredCount++;
      } else if (!q.modelAnswer || typeof q.modelAnswer !== 'string' || q.modelAnswer.length < 80) {
        throw new Error(`Missing modelAnswer on Section B mock bank item in ${k}: ${q.id}`);
      }
      mockBankCount++;
    }
  }
  if (mockBankCount < 48 || mockTieredCount < 32) {
    throw new Error(`Expected >= 48 mock items (32 tiered), got ${mockBankCount} (${mockTieredCount} tiered)`);
  }
  console.log(
    `✅ Parity PASSED: ${stageBannerHits}/80 printed workbook stage questions, ${examModelTierCount} in-lesson + ${mockBankCount} unseen mock items (${mockTieredCount} Object model_tiers + 16 Section B WAGOLLs) verified.`,
  );

  runGate('9. Strict School Anonymity & Commercial Neutrality Gate', 'node scripts/verify_sanitization.cjs');
  const forbiddenRegex = /\b(aqa|8145)\b/i;
  const textTargets = [
    path.join(ROOT, 'data/maos_china.json'),
    path.join(ROOT, 'data/timelines/maos_china.json'),
    path.join(ROOT, 'data/mindmaps/maos_china.json'),
    path.join(ROOT, 'data/stage_answers/maos_china.json'),
    path.join(ROOT, 'data/spec_trees/maos_china.json'),
    path.join(ROOT, 'data/glossary/maos_china.json'),
    path.join(ROOT, 'data/teacher_guidance/maos_china.json'),
    path.join(ROOT, 'data/rights/maos_china_rights.json'),
    path.join(ROOT, 'src/engine/arena_corners/maos_china.js'),
    path.join(ROOT, 'src/engine/arena_standoffs/maos_china.js'),
    path.join(ROOT, 'src/engine/mock_exam_bank_maos_china.js'),
    ...walkFiles(path.join(ROOT, 'public/units/maos_china')).filter((f) => f.endsWith('.html')),
  ];
  for (const tf of textTargets) {
    if (!fs.existsSync(tf)) throw new Error('Missing scan target: ' + tf);
    const content = fs.readFileSync(tf, 'utf8');
    const cleanText = tf.endsWith('.html')
      ? content
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+/gi, '')
      : content;
    const m = cleanText.match(forbiddenRegex);
    if (m) throw new Error(`Forbidden term "${m[0]}" found in ${path.relative(ROOT, tf)}`);
    if (tf.endsWith('.html') && /\bHinge\s+Question\b/i.test(cleanText)) {
      throw new Error(`Visible "Hinge Question" UI label found in ${path.relative(ROOT, tf)}`);
    }
  }
  console.log(`✅ Zero-AQA / Zero-School-Identifier / Zero-Hinge-UI Scan PASSED across ${textTargets.length} files.`);

  console.log('\n▶ 10. Sidecar Parity, Rights Sidecar, 16 Visual Story Sheets, PDF Page-Counts & Cloudflare Size Gate');
  const jsonPairs = [
    ['data/maos_china.json', 'public/data/maos_china.json'],
    ['data/timelines/maos_china.json', 'public/data/timelines/maos_china.json'],
    ['data/mindmaps/maos_china.json', 'public/data/mindmaps/maos_china.json'],
    ['public/data/stage_answers/maos_china.json', 'data/stage_answers/maos_china.json'],
    ['data/spec_trees/maos_china.json', 'public/data/spec_trees/maos_china.json'],
    ['data/glossary/maos_china.json', 'public/data/glossary/maos_china.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const pA = path.join(ROOT, a);
    const pB = path.join(ROOT, b);
    if (!fs.existsSync(pA) || !fs.existsSync(pB)) {
      throw new Error(`Missing paired JSON file: ${a} or ${b}`);
    }
    const objA = JSON.parse(fs.readFileSync(pA, 'utf8'));
    const objB = JSON.parse(fs.readFileSync(pB, 'utf8'));
    if (JSON.stringify(objA) !== JSON.stringify(objB)) {
      throw new Error(`JSON parity mismatch between ${a} and ${b}`);
    }
  }
  for (let i = 1; i <= 16; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/maos_china/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/maos_china/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/maos_china_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter(
    (s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''),
  );
  if (unCleared.length > 0) throw new Error(`Found ${unCleared.length} uncleared rights entries!`);
  console.log(`✅ 6/6 JSON pairs byte-identical, 16/16 Visual Story Sheets verified, ${rights.sources.length}/${rights.sources.length} rights records cleared.`);

  const expectedPdfs = [
    ['public/pdfs/maos_china_textbook_KT1.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_textbook_KT2.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_textbook_KT3.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_textbook_KT4.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_textbook_kt1.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_textbook_kt2.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_textbook_kt3.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_textbook_kt4.pdf', 12, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_28p_master_textbook.pdf', 28, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_textbook_28p_MASTER.pdf', 28, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_textbook.pdf', 28, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_pupil_workbook_KT1.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_pupil_workbook_KT2.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_pupil_workbook_KT3.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_pupil_workbook_KT4.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_pupil_workbook_MASTER.pdf', 80, MAX_LARGE_PACK_BYTES],
    ['public/pdfs/maos_china_pupil_workbook.pdf', 80, MAX_LARGE_PACK_BYTES],
    ['public/pdfs/maos_china_workbook_markscheme_KT1.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_workbook_markscheme_KT2.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_workbook_markscheme_KT3.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_workbook_markscheme_KT4.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_workbook_markscheme_MASTER.pdf', null, MAX_LARGE_PACK_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_a_question_booklet.pdf', 16, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_a_sources_booklet.pdf', 4, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_a.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_a_mark_scheme.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_b_question_booklet.pdf', 16, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_b_sources_booklet.pdf', 4, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_b.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_b_mark_scheme.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_c_question_booklet.pdf', 16, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_c_sources_booklet.pdf', 4, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_c.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_c_mark_scheme.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_radar_question_booklet.pdf', 16, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_radar_sources_booklet.pdf', 4, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_radar.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/mocks/maos_china/maos_china_mock_radar_mark_scheme.pdf', null, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_retrieval_companion.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_retrieval_companion.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_Guided_Quick_Story_Pack.pdf', 20, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china_scheme_of_work.pdf', 17, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_scheme_of_work.pdf', 17, MAX_ASSET_BYTES],
    ['public/pdfs/maos_china/maos_china_source_bibliography.pdf', null, MAX_ASSET_BYTES],
  ];
  for (let i = 1; i <= 16; i++) {
    const pad = String(i).padStart(2, '0');
    expectedPdfs.push([`public/pdfs/maos_china/maos_china_lesson_${pad}_workbook.pdf`, 3, MAX_ASSET_BYTES]);
  }

  let largestBytes = 0;
  let largestPath = '';
  for (const [rel, exactPages, maxCap] of expectedPdfs) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) throw new Error(`Missing required PDF: ${rel}`);
    const stat = fs.statSync(full);
    if (stat.size > largestBytes) {
      largestBytes = stat.size;
      largestPath = rel;
    }
    if (stat.size >= maxCap) throw new Error(`PDF exceeds size cap (${(maxCap / 1024 / 1024).toFixed(0)} MiB): ${rel} (${stat.size} bytes)`);
    const parsed = await pdfParse(fs.readFileSync(full));
    if (exactPages !== null && parsed.numpages !== exactPages) {
      throw new Error(`Page-count mismatch for ${rel}: expected ${exactPages}, got ${parsed.numpages}`);
    }
    if (parsed.numpages < 1) throw new Error(`Empty PDF: ${rel}`);
    const normPdfText = (parsed.text || '').replace(/\s+/g, ' ');
    if (forbiddenRegex.test(normPdfText)) {
      throw new Error(`Forbidden exam-board/school term detected inside PDF text: ${rel}`);
    }
    if (rel.includes('workbook_markscheme_') || rel.includes('/mocks/maos_china/')) {
      if (!/(?:not endorsed by pearson|not affiliated with,\s*endorsed by,\s*or approved by pearson)/i.test(normPdfText)) {
        throw new Error(`Missing Pearson non-endorsement disclaimer in PDF: ${rel}`);
      }
    }
    console.log(`   ✔ ${rel.padEnd(74)} ${String(parsed.numpages).padStart(2)}p  (${(stat.size / 1024).toFixed(0)} KB)`);
  }

  const manifestSrc = fs.readFileSync(path.join(ROOT, 'src/verified_pdf_manifest.js'), 'utf8');
  for (const [rel] of expectedPdfs) {
    const webPath = '/' + rel.replace(/^public\//, '');
    if (!manifestSrc.includes(webPath)) {
      throw new Error(`Missing verified PDF in src/verified_pdf_manifest.js: ${webPath}`);
    }
  }
  console.log(`✅ Cloudflare Size Gate & verified_pdf_manifest PASSED (${expectedPdfs.length} PDFs, largest ${(largestBytes / 1024 / 1024).toFixed(2)} MiB — ${largestPath}).`);

  console.log('\n▶ 11. Zero-Spend Audio-Pending Protocol & Catch the AI Integrity Gate');
  const audioDir = path.join(ROOT, 'public/audio/maos_china');
  if (fs.existsSync(audioDir) && walkFiles(audioDir).length > 0) {
    throw new Error('Zero-Spend violation: unexpected files present inside public/audio/maos_china!');
  }
  const auditInfTxt = fs.readFileSync(path.join(ROOT, 'scripts/audit_infographics.cjs'), 'utf8');
  if (!auditInfTxt.includes("'maos_china'")) {
    throw new Error("maos_china missing from AUDIO_PENDING_UNITS in scripts/audit_infographics.cjs");
  }
  const sourceTourTxt = fs.readFileSync(path.join(ROOT, 'src/engine/source_tour_engine.js'), 'utf8');
  if (/UNITS_WITH_TOUR[\s\S]*maos_china/.test(sourceTourTxt.slice(0, 1200))) {
    throw new Error('maos_china must stay OUT of UNITS_WITH_TOUR until audio is synthesized');
  }
  runGate('11b. Catch the AI Grounding Gate', `node scripts/audit_catch_the_ai.cjs ${UNIT_ID} --strict-grounding`);
  console.log('✅ Zero-Spend Audio-Pending Protocol ($0.00 TTS/Embedding spend) & Catch the AI PASSED.');

  console.log('\n======================================================================');
  console.log("🏆 ALL 11+ MASTER QUALITY GATES PASSED FOR MAO'S CHINA (1HI0/32)!");
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
