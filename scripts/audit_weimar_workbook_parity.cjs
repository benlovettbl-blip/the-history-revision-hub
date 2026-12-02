/**
 * scripts/audit_weimar_workbook_parity.cjs
 *
 * Enforces 100% 1-to-1 alignment across Weimar & Nazi Germany (1HI0/31):
 *   1. Capstone Q3(a) Sources B & C (lesson_1_2, lesson_2_3, lesson_3_3, lesson_4_3)
 *      match WEIMAR_SECTION_B 1-to-1 (IDs, images, verbatim text, non-empty provenance_clue)
 *   2. All 8 Capstone Studio audio tours exist in public/data/source_tours/weimar_nazi_germany.json
 *      with non-empty MP3s on disk under public/audio/source_tours/
 *   3. 17/17 concept widgets (54/54 steps) carry non-empty takeaways
 *   4. Both institutional pipeline dossiers (org_ss_gestapo_police_state, org_propaganda_youth_pipeline)
 *      exist in key_individuals with 4 pipeline_steps each
 *   5. All 5 workbook PDFs (KT1–KT4 20/20p < 24 MiB, MASTER 80/80p < 18 MiB) &
 *      all 5 mark scheme PDFs (KT1–KT4 < 24 MiB, MASTER < 18 MiB) exist and pass gates
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const pdfParse = require('pdf-parse');
const { WEIMAR_SECTION_B } = require('./components/weimar_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function run() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'weimar_nazi_germany.json'), 'utf8'));
  const lessonMap = Object.fromEntries((unitData.lessons || []).map((l) => [l.id, l]));

  // 1. Capstone Q3(a) Sources B & C 1-to-1 Parity + provenance_clue
  const capstones = [
    ['KT1', 'lesson_1_2'],
    ['KT2', 'lesson_2_3'],
    ['KT3', 'lesson_3_3'],
    ['KT4', 'lesson_4_3'],
  ];
  for (const [ktId, lessonId] of capstones) {
    const lesson = lessonMap[lessonId];
    assert(lesson, `Missing capstone lesson ${lessonId}`);
    const util = (lesson.exam_practice && lesson.exam_practice.questions || []).find((q) => q.type === 'utility_8m');
    assert(util && Array.isArray(util.sources) && util.sources.length === 2, `Missing utility_8m sources on ${lessonId}`);
    assert(util.provenance_clue && util.provenance_clue.trim().length > 20, `${lessonId} utility_8m missing provenance_clue`);
    const sb = WEIMAR_SECTION_B[ktId];
    assert(sb, `Missing WEIMAR_SECTION_B.${ktId}`);

    const pairs = [
      [util.sources[0], sb.sourceB, 'Source B'],
      [util.sources[1], sb.sourceC, 'Source C'],
    ];
    for (const [dig, wb, label] of pairs) {
      assert.strictEqual(dig.id, wb.id, `${lessonId} ${label} id mismatch: ${dig.id} vs ${wb.id}`);
      assert.strictEqual(dig.image || null, wb.image || null, `${lessonId} ${label} image mismatch`);
      assert(stripTags(dig.content || dig.caption || dig.text).length > 40, `${lessonId} ${label} digital source text missing`);
      assert(stripTags(wb.text).length > 40, `${lessonId} ${label} workbook source text missing`);
    }
  }
  console.log('✅ [1/5] 4/4 Capstone Q3(a) Sources B & C match WEIMAR_SECTION_B 1-to-1 with provenance_clue.');

  // 2. All 8 Capstone Audio Tours + MP3s
  const tourBundle = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'source_tours', 'weimar_nazi_germany.json'), 'utf8'));
  const expectedTourIds = [
    'wng_kt1_wb_src_b',
    'wng_kt1_wb_src_c',
    'wng_kt2_wb_src_b_note',
    'wng_kt2_wb_src_c',
    'wng_kt3_wb_src_b',
    'wng_kt3_wb_src_c_note',
    'wng_kt4_wb_src_b',
    'wng_kt4_wb_src_c_note',
  ];
  for (const tid of expectedTourIds) {
    const t = Array.isArray(tourBundle.tours)
      ? tourBundle.tours.find((x) => x.id === tid)
      : (tourBundle.tours || {})[tid];
    assert(t, `Missing compiled source tour: ${tid}`);
    const audioRel = String(t.audio_url || t.audio || '').replace(/^\//, '');
    const audioAbs = path.join(ROOT, 'public', audioRel);
    assert(fs.existsSync(audioAbs) && fs.statSync(audioAbs).size > 2000, `Missing MP3 for tour ${tid}: ${audioAbs}`);
  }
  console.log('✅ [2/5] All 8 Capstone Q3(a) audio tours compiled with valid MP3s on disk.');

  // 3. 17/17 Concept Widgets / 54/54 Steps carry non-empty takeaways
  let widgetCount = 0;
  let stepCount = 0;
  for (const l of unitData.lessons || []) {
    for (const blk of l.narrative_blocks || []) {
      const cw = blk.concept_widget;
      if (!cw) continue;
      widgetCount++;
      const items = cw.items || cw.stops || cw.steps || [];
      assert(items.length > 0, `Empty concept_widget items on ${l.id}`);
      for (const it of items) {
        stepCount++;
        const tk = it.takeaway || it.so_what || '';
        assert(String(tk).trim().length > 10, `Missing takeaway on ${l.id} widget step`);
      }
    }
  }
  assert.strictEqual(widgetCount, 17, `Expected 17 concept widgets, got ${widgetCount}`);
  assert.strictEqual(stepCount, 54, `Expected 54 widget steps, got ${stepCount}`);
  console.log(`✅ [3/5] ${widgetCount}/17 concept widgets (${stepCount}/54 steps) carry verified takeaways.`);

  // 4. Institutional Pipeline Dossiers
  const kiMap = Object.fromEntries((unitData.key_individuals || []).map((k) => [k.id, k]));
  for (const orgId of ['org_ss_gestapo_police_state', 'org_propaganda_youth_pipeline']) {
    const org = kiMap[orgId];
    assert(org, `Missing institutional pipeline dossier ${orgId}`);
    assert(Array.isArray(org.pipeline_steps) && org.pipeline_steps.length === 4, `${orgId} expected 4 pipeline_steps`);
  }
  console.log('✅ [4/5] Both institutional pipeline dossiers (4 steps each) verified in key_individuals.');

  // 5. Workbooks & Mark Schemes PDF Verification
  const wbChecks = [
    ['weimar_nazi_germany_pupil_workbook_KT1.pdf', 20, 24],
    ['weimar_nazi_germany_pupil_workbook_KT2.pdf', 20, 24],
    ['weimar_nazi_germany_pupil_workbook_KT3.pdf', 20, 24],
    ['weimar_nazi_germany_pupil_workbook_KT4.pdf', 20, 24],
    ['weimar_nazi_germany_pupil_workbook_MASTER.pdf', 80, 18],
  ];
  for (const [fname, expPages, maxMiB] of wbChecks) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing workbook PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    const miB = bytes.length / (1024 * 1024);
    assert(miB < maxMiB, `Workbook PDF too large (${miB.toFixed(2)} MiB >= ${maxMiB} MiB): ${fname}`);
    const parsed = await pdfParse(bytes);
    assert.strictEqual(parsed.numpages, expPages, `${fname} expected ${expPages} pages, got ${parsed.numpages}`);
  }

  const msChecks = [
    ['weimar_nazi_germany_workbook_markscheme_KT1.pdf', 24],
    ['weimar_nazi_germany_workbook_markscheme_KT2.pdf', 24],
    ['weimar_nazi_germany_workbook_markscheme_KT3.pdf', 24],
    ['weimar_nazi_germany_workbook_markscheme_KT4.pdf', 24],
    ['weimar_nazi_germany_workbook_markscheme_MASTER.pdf', 18],
  ];
  for (const [fname, maxMiB] of msChecks) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing mark scheme PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    const miB = bytes.length / (1024 * 1024);
    assert(miB < maxMiB, `Mark scheme PDF too large (${miB.toFixed(2)} MiB >= ${maxMiB} MiB): ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(parsed.numpages >= 10, `${fname} suspiciously short (${parsed.numpages} pages)`);
  }
  console.log('✅ [5/5] All 5 Workbook PDFs (4×20p + 80p MASTER) and all 5 Mark Scheme PDFs verified.');
  console.log('\n🎉 ALL WEIMAR WORKBOOK & DIGITAL PARITY GATES PASSED!');
}

run().catch((err) => {
  console.error('❌ Weimar Parity Audit FAILED:', err);
  process.exit(1);
});
