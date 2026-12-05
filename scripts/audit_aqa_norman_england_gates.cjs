/**
 * scripts/audit_aqa_norman_england_gates.cjs
 *
 * Master End-to-End Quality Gate Verification for AQA GCSE (9-1) History
 * Paper 2 Section B Option BA (8145/2B/A): Norman England, c1066–c1100
 * + All 3 Rotating Historic Environment Sites (2027 Battle of Hastings, 2028 White Tower, 2029 Castle Acre Priory).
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

CALIBRATED_STAGE_UNITS.add('aqa_norman_england');
UNIT_COHORT_CONFIG.aqa_norman_england = {
  label: 'GCSE (Y10–11)',
  maxWords: 15,
  maxHardCommonWords: 5,
  hasPrintedStageBanners: false, // 32p workbook verified explicitly below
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
  console.log('🛡️  MASTER QUALITY GATE AUDIT: AQA NORMAN ENGLAND (8145/2B/A)');
  console.log('======================================================================');

  // 1–7: Official Hub CLI Audits
  runGate(
    '1. Spec Word-Lock (Narrative + Visual Story Sheets + Mind-Map)',
    'node scripts/audit_gcse_spec_word_lock.cjs aqa_norman_england --strict --all-surfaces',
  );
  runGate('2. Readability & Bolding/Jargon Ceilings', 'node scripts/audit_readability.cjs aqa_norman_england --strict');
  runGate('3. Do Now Spaced-Retrieval Grounding', 'node scripts/audit_donow_grounding.cjs aqa_norman_england --strict');
  runGate('4. Living Timelines & 3-Era GIS Sync', 'node scripts/verify_living_timelines.cjs aqa_norman_england');
  runGate('5. Classroom Spotlight Stage Answers', 'node scripts/sync_spotlight_stage_answers.cjs aqa_norman_england --audit');
  runGate('6. Vocabulary & Cloze Parity', 'node scripts/verify_vocab_parity.cjs aqa_norman_england');
  runGate('7. Archival Image & Intra-Lesson Duplication Gate', 'node scripts/verify_images.cjs --unit=aqa_norman_england');

  // 8: 65/65 Answerability + 32p Workbook HTML Banner Parity + Object model_tiers + 3 HE JSONs
  console.log('\n▶ 8. 65/65 Narrative-to-Stage Answerability, Workbook HTML Parity, Object model_tiers & 3 HE JSONs');
  const ansRes = auditUnit('aqa_norman_england');
  if (ansRes.errors.length > 0 || ansRes.warnings.length > 0) {
    console.error('❌ Answerability errors/warnings:', ansRes);
    process.exit(1);
  }

  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/aqa_norman_england.json'), 'utf8'));
  const wbHtmlPath = path.join(ROOT, 'public/units/aqa_norman_england/pupil_workbook.html');
  if (!fs.existsSync(wbHtmlPath)) throw new Error('Missing compiled pupil_workbook.html');
  const decodeHtml = (s) =>
    s
      .replace(/&rsquo;|&lsquo;|&#39;/g, "'")
      .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
      .replace(/&ndash;/g, '–')
      .replace(/&mdash;/g, '—')
      .replace(/&amp;/g, '&');
  const normHtml = decodeHtml(fs.readFileSync(wbHtmlPath, 'utf8')).replace(/[\u2018\u2019]/g, "'");

  let stageBannerHits = 0;
  let examModelTierCount = 0;
  unitData.lessons.forEach((l, li) => {
    if (li < 12) {
      for (const st of l.workbook_stages || []) {
        const qNorm = st.question.replace(/[\u2018\u2019]/g, "'");
        if (!normHtml.includes(qNorm)) {
          throw new Error(`Workbook HTML missing printed stage question (${l.id}): ${st.question}`);
        }
        stageBannerHits++;
      }
    }
    for (const ep of l.exam_practice || []) {
      if (!ep.model_tiers || Array.isArray(ep.model_tiers) || typeof ep.model_tiers !== 'object') {
        throw new Error(`Invalid model_tiers schema in ${l.id}: ${ep.id}`);
      }
      const tierEntries = Object.entries(ep.model_tiers);
      if (tierEntries.length < 3) {
        throw new Error(`Expected >= 3 model_tiers entries in ${l.id}:${ep.id}`);
      }
      for (const [tierKey, t] of tierEntries) {
        if (!t || !t.title || !t.score || !t.level || !t.badge || !t.text || !t.verdict) {
          throw new Error(`Incomplete model_tiers.${tierKey} object in ${l.id}:${ep.id}`);
        }
      }
      examModelTierCount++;
    }
  });

  const heFiles = [
    'aqa_he_norman_2027_battle_of_hastings.json',
    'aqa_he_norman_2028_white_tower.json',
    'aqa_he_norman_2029_castle_acre_priory.json',
  ];
  for (const hf of heFiles) {
    const p = path.join(ROOT, 'public/data/aqa_historic_environments', hf);
    if (!fs.existsSync(p)) throw new Error(`Missing HE site JSON: ${hf}`);
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!j.siteName || !j.examYear || !j.essay_sandbox) {
      throw new Error(`Incomplete HE site JSON schema: ${hf}`);
    }
  }

  const mockBankMod = await import('file:///' + path.join(ROOT, 'src/engine/mock_exam_bank_aqa_norman_england.js').replace(/\\/g, '/'));
  const mockBankRoot = mockBankMod.MOCK_BANK_AQA_NORMAN_ENGLAND || {};
  const mockBank = mockBankRoot.aqa_norman_england || mockBankRoot;
  let mockBankCount = 0;
  for (const [k, arr] of Object.entries(mockBank)) {
    for (const q of arr) {
      if (!q.model_tiers || Array.isArray(q.model_tiers) || typeof q.model_tiers !== 'object') {
        throw new Error(`Invalid mock bank model_tiers schema in ${k}`);
      }
      mockBankCount++;
    }
  }
  if (mockBankCount < 13) throw new Error(`Expected >= 13 unseen mock bank items, got ${mockBankCount}`);
  console.log(
    `✅ Answerability & Parity PASSED: ${ansRes.stagesChecked}/65 stages, ${stageBannerHits}/60 core printed workbook questions, 3/3 HE JSONs, ${examModelTierCount} in-lesson + ${mockBankCount} unseen mock Object model_tiers verified.`,
  );

  // 9: Sanitization Gate + Explicit Zero-Edexcel/Pearson/1HI0/Hinge Scan
  runGate('9. Strict School Anonymity & Commercial Neutrality Gate', 'node scripts/verify_sanitization.cjs');
  const forbiddenRegex = /\b(edexcel|pearson|1hi0|unlike\s+edexcel)\b/i;
  const bannedTier2Regex = /\b(syndicate|syndicates|bullion|enclave|enclaves|bastion|bastions|pamphleteer|pamphleteers|clamour|outsourcing|fiscal|austerity|titulary|supine|corvée|corvee|grandee|grandees|remission)\b/i;
  const textTargets = [
    path.join(ROOT, 'data/aqa_norman_england.json'),
    path.join(ROOT, 'data/timelines/aqa_norman_england.json'),
    path.join(ROOT, 'data/mindmaps/aqa_norman_england.json'),
    path.join(ROOT, 'data/stage_answers/aqa_norman_england.json'),
    path.join(ROOT, 'data/spec_trees/aqa_norman_england.json'),
    path.join(ROOT, 'data/glossary/aqa_norman_england.json'),
    path.join(ROOT, 'data/teacher_guidance/aqa_norman_england.json'),
    path.join(ROOT, 'data/rights/aqa_norman_england_rights.json'),
    path.join(ROOT, 'data/source_tours_specs/aqa_norman_england.json'),
    path.join(ROOT, 'data/unit_overtures_specs/aqa_norman_england.json'),
    path.join(ROOT, 'data/quick_story_cinema/aqa_norman_england.json'),
    path.join(ROOT, 'public/data/source_tours/aqa_norman_england.json'),
    path.join(ROOT, 'src/engine/arena_corners/aqa_norman_england.js'),
    path.join(ROOT, 'src/engine/arena_standoffs/aqa_norman_england.js'),
    path.join(ROOT, 'src/engine/mock_exam_bank_aqa_norman_england.js'),
    ...walkFiles(path.join(ROOT, 'public/units/aqa_norman_england')).filter((f) => f.endsWith('.html')),
  ];
  for (const tf of textTargets) {
    if (!fs.existsSync(tf)) throw new Error('Missing scan target: ' + tf);
    const content = fs.readFileSync(tf, 'utf8');
    // For generated HTML sheets, check visible/attribute copy excluding CSS stylesheet & shared legacy `.edexcel-*` layout class names
    const scanText = tf.endsWith('.html')
      ? content
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/class="[^"]*"/gi, '')
      : content;
    const m = scanText.match(forbiddenRegex);
    if (m) throw new Error(`Forbidden term "${m[0]}" found in ${path.relative(ROOT, tf)}`);
    const t2 = scanText.match(bannedTier2Regex);
    if (t2) throw new Error(`Banned Tier-2 bloat "${t2[0]}" found in ${path.relative(ROOT, tf)}`);
    if (tf.endsWith('.html') && /\bHinge\s+Question\b/i.test(scanText)) {
      throw new Error(`Visible "Hinge Question" UI label found in ${path.relative(ROOT, tf)}`);
    }
  }
  console.log(`✅ Zero-Edexcel / Zero-School-Identifier / Zero-Hinge-UI Scan PASSED across ${textTargets.length} JSON/JS/HTML files.`);

  // 10: Studio Tours + Unit Overture + v2 Cinema Quick Stories Manifest Gate
  console.log('\n▶ 10. Source Tours, Unit Overture & v2 Cinema Quick Stories Verification');
  const toursJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/source_tours/aqa_norman_england.json'), 'utf8'));
  const tourCount = Object.keys(toursJson.tours || {}).length;
  const overtures = Object.keys(toursJson.tours || {}).filter((k) => (toursJson.tours[k]?.mode === 'unit_cover_intro') || k.includes('unit_cover') || k.includes('overture'));
  if (tourCount < 39) throw new Error(`Expected >= 39 tours (38 lesson tours + 1 Unit Overture), got ${tourCount}`);
  if (overtures.length < 1) throw new Error('Missing Unit Overture inside public/data/source_tours/aqa_norman_england.json');

  const manifestJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/infographics_manifest.json'), 'utf8'));
  const normManifest = manifestJson.aqa_norman_england || manifestJson.units?.aqa_norman_england;
  const manifestItems = Array.isArray(normManifest) ? normManifest : normManifest?.items || [];
  if (manifestItems.length !== 13) throw new Error(`Expected 13 infographics_manifest items for aqa_norman_england, got ${manifestItems.length}`);
  console.log(`✅ Studio Media Parity PASSED: ${tourCount} source tours/overture (${overtures.length} overture), ${manifestItems.length}/13 Cinema Quick Stories.`);

  // 11: Sidecar Byte Parity, 13 Visual Story Sheets, All 20 Print + HE PDFs, Disclaimer & <25 MiB Gate
  console.log('\n▶ 11. Sidecar Parity, 13 Visual Story Sheets, 20 PDF Page-Counts & <25 MiB Asset Gate');
  const jsonPairs = [
    ['data/aqa_norman_england.json', 'public/data/aqa_norman_england.json'],
    ['data/aqa_norman_england.json', 'public/data/units/aqa_norman_england.json'],
    ['data/aqa_norman_england.json', 'units/aqa_norman_england/data.json'],
    ['data/aqa_norman_england.json', 'public/units/aqa_norman_england/data.json'],
    ['data/timelines/aqa_norman_england.json', 'public/data/timelines/aqa_norman_england.json'],
    ['data/mindmaps/aqa_norman_england.json', 'public/data/mindmaps/aqa_norman_england.json'],
    ['data/stage_answers/aqa_norman_england.json', 'public/data/stage_answers/aqa_norman_england.json'],
    ['data/spec_trees/aqa_norman_england.json', 'public/data/spec_trees/aqa_norman_england.json'],
    ['data/glossary/aqa_norman_england.json', 'public/data/glossary/aqa_norman_england.json'],
    ['data/teacher_guidance/aqa_norman_england.json', 'public/data/teacher_guidance/aqa_norman_england.json'],
  ];
  for (const [a, b] of jsonPairs) {
    const ba = fs.readFileSync(path.join(ROOT, a), 'utf8');
    const bb = fs.readFileSync(path.join(ROOT, b), 'utf8');
    if (JSON.stringify(JSON.parse(ba)) !== JSON.stringify(JSON.parse(bb))) {
      throw new Error(`Mirror mismatch between ${a} and ${b}`);
    }
  }
  for (let i = 1; i <= 13; i++) {
    const pad = String(i).padStart(2, '0');
    const pubVss = path.join(ROOT, 'public/units/aqa_norman_england/visual_sheets', `lesson_${pad}_visual_story.html`);
    const rootVss = path.join(ROOT, 'units/aqa_norman_england/visual_sheets', `lesson_${pad}_visual_story.html`);
    if (!fs.existsSync(pubVss) || !fs.existsSync(rootVss)) {
      throw new Error(`Missing Visual Story Sheet ${pad}`);
    }
  }
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rights/aqa_norman_england_rights.json'), 'utf8'));
  const unCleared = (rights.sources || []).filter(
    (s) => !s.commercial_use_permitted || /s\.?\s*32|ai[-\s]?gen/i.test(s.rights_status || ''),
  );
  if (unCleared.length > 0) throw new Error(`Found ${unCleared.length} uncleared rights entries!`);

  const expectedPdfs = [
    ['public/pdfs/aqa_norman_england_textbook.pdf', 28],
    ['public/pdfs/aqa_norman_england_textbook_KT1.pdf', 12],
    ['public/pdfs/aqa_norman_england_textbook_KT2.pdf', 12],
    ['public/pdfs/aqa_norman_england_textbook_KT3.pdf', 12],
    ['public/pdfs/aqa_norman_england_pupil_workbook.pdf', 32],
    ['public/pdfs/aqa_norman_england_pupil_workbook_markscheme.pdf', null],
    ['public/pdfs/aqa_norman_england/aqa_he_norman_2027_battle_of_hastings_pack.pdf', 8],
    ['public/pdfs/aqa_norman_england/aqa_he_norman_2028_white_tower_pack.pdf', 8],
    ['public/pdfs/aqa_norman_england/aqa_he_norman_2029_castle_acre_priory_pack.pdf', 8],
    ['public/pdfs/aqa_norman_england_retrieval_companion.pdf', 16],
    ['public/pdfs/aqa_norman_england/aqa_norman_england_Guided_Quick_Story_Pack.pdf', 20],
    ['public/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_1_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_2_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_3_paper.pdf', 12],
    ['public/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_1_markscheme.pdf', null],
    ['public/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_2_markscheme.pdf', null],
    ['public/pdfs/mocks/aqa_norman_england/aqa_norman_england_mock_3_markscheme.pdf', null],
    ['public/pdfs/aqa_norman_england_mastery_pack_FULL.pdf', null],
    ['public/pdfs/aqa_norman_england_scheme_of_work.pdf', 14],
    ['public/pdfs/aqa_norman_england/aqa_norman_england_source_bibliography.pdf', null],
  ];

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
    if (stat.size >= MAX_ASSET_BYTES) throw new Error(`PDF exceeds 25 MiB limit: ${rel}`);
    const parsed = await pdfParse(fs.readFileSync(full));
    if (exactPages !== null && parsed.numpages !== exactPages) {
      throw new Error(`Page-count mismatch for ${rel}: expected ${exactPages}, got ${parsed.numpages}`);
    }
    if (parsed.numpages < 1) throw new Error(`Empty PDF: ${rel}`);
    if (forbiddenRegex.test(parsed.text || '')) {
      throw new Error(`Forbidden exam-board/school term detected inside PDF text: ${rel}`);
    }
    if (rel.includes('/mocks/aqa_norman_england/') || rel.includes('_pupil_workbook')) {
      const normalizedPdfText = String(parsed.text || '').replace(/\s+/g, ' ');
      if (!/not endorsed by aqa/i.test(normalizedPdfText)) {
        throw new Error(`Missing AQA non-endorsement disclaimer in PDF: ${rel}`);
      }
    }
    console.log(`   ✔ ${rel.padEnd(84)} ${String(parsed.numpages).padStart(2)}p  (${(stat.size / 1024).toFixed(0)} KB)`);
  }

  const allUnitFiles = [
    ...walkFiles(path.join(ROOT, 'public/images/aqa_norman_england')),
    ...walkFiles(path.join(ROOT, 'public/units/aqa_norman_england')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/aqa_norman_england')),
    ...walkFiles(path.join(ROOT, 'public/pdfs/mocks/aqa_norman_england')),
  ];
  for (const f of allUnitFiles) {
    if (fs.statSync(f).size >= MAX_ASSET_BYTES) throw new Error(`Asset exceeds 25 MiB: ${f}`);
  }
  console.log(`✅ All 20 PDFs, 13 Visual Story Sheets, ${(rights.sources || []).length} Rights Records & <25 MiB Asset Gate PASSED (largest: ${(largestBytes / 1024 / 1024).toFixed(2)} MB — ${largestPath}).`);

  console.log('\n======================================================================');
  console.log('🏆 ALL AQA NORMAN ENGLAND QUALITY GATES PASSED WITH ZERO ERRORS!');
  console.log('======================================================================');
}

main().catch((err) => {
  console.error('\n❌ GATE AUDIT FAILED:', err);
  process.exit(1);
});
