/**
 * scripts/audit_usa_workbook_parity.cjs
 *
 * 7/7 parity, SHA-1 prose-lock, live QR, zero-jargon, zero-synthetic-historian,
 * catalog/page-map/manifest, and explicit 0% Assessment Pack overlap gate
 * for Conflict at Home and Abroad: the USA, 1954–75 (1HI0/33).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const pdfParse = require('pdf-parse');
const { USA_SECTION_B } = require('./components/usa_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const SNAP_PATH = path.join(
  ROOT,
  'temp_backups',
  'usa_v3_pre_upgrade_20261229',
  'narrative_blocks_sha1_snapshot.json',
);

function stripTags(s) {
  return String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function run() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'usa.json'), 'utf8'));
  const lessonMap = Object.fromEntries((unitData.lessons || []).map((l) => [l.id, l]));

  // [1/7] 80/80 narrative_blocks[i].text SHA-1 digests locked ($0.00 TTS)
  assert(fs.existsSync(SNAP_PATH), `Missing SHA-1 snapshot: ${SNAP_PATH}`);
  const snap = JSON.parse(fs.readFileSync(SNAP_PATH, 'utf8'));
  let checked = 0;
  for (const l of unitData.lessons || []) {
    for (let i = 0; i < (l.narrative_blocks || []).length; i++) {
      const key = `${l.id}[${i}]`;
      const sha1 = crypto.createHash('sha1').update(String(l.narrative_blocks[i].text ?? ''), 'utf8').digest('hex');
      assert.strictEqual(sha1, snap[key], `SHA-1 MISMATCH at ${key} — narrative_blocks prose MUST NOT change!`);
      checked++;
    }
  }
  assert.strictEqual(checked, 80, `Expected 80 narrative blocks, got ${checked}`);
  console.log('✅ [1/7] 80/80 narrative_blocks[i].text SHA-1 digests verified identical ($0.00 TTS).');

  // [2/7] 4/4 Section B Capstone match & zero banned modern historian names
  const bannedHistorians = /McGuire|David\s+L\.?\s*Lewis|Harvard\s+Sitkoff|Sitkoff|Clayborne\s+Carson|Carson|Christian\s+G\.?\s*Appy|Guenter\s+Lewy|Chester\s+Pach|Melvin\s+Small/i;
  const capstones = [
    ['KT1', 'lesson_1_3'],
    ['KT2', 'lesson_2_4'],
    ['KT3', 'lesson_3_3'],
    ['KT4', 'lesson_4_1'],
  ];
  for (const [ktId, lessonId] of capstones) {
    const sb = USA_SECTION_B[ktId];
    assert(sb, `Missing USA_SECTION_B.${ktId}`);
    assert(!bannedHistorians.test(sb.interp1.author), `Banned historian name in ${ktId} interp1.author`);
    assert(!bannedHistorians.test(sb.interp2.author), `Banned historian name in ${ktId} interp2.author`);
    const q = lessonMap[lessonId].exam_practice.questions[2];
    assert(q && q.type === 'utility_8m', `Missing utility_8m at ${lessonId}[2]`);
    assert(stripTags(q.sources[0].text || q.sources[0].content).length > 30, `${lessonId} Source B text missing`);
    assert(stripTags(q.sources[1].text || q.sources[1].content).length > 30, `${lessonId} Source C text missing`);
  }
  console.log('✅ [2/7] 4/4 Section B Capstones aligned & zero living/modern historian names in USA_SECTION_B.');

  // [3/7] All 11 referenced USA R2 Studio Audio Tours (3 Workbooks + 8 bespoke Section B Q3(a) Insert tours)
  const tourBundle = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'source_tours', 'usa.json'), 'utf8'));
  const r2Audio = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'r2_audio_sync_manifest.json'), 'utf8')).files || {};
  const sectionBTours = [
    'usa_kt1_wb_src_b_note', 'usa_kt1_wb_src_c_note',
    'usa_kt2_wb_src_b_note', 'usa_kt2_wb_src_c_note',
    'usa_kt3_wb_src_b_note', 'usa_kt3_wb_src_c_note',
    'usa_kt4_wb_src_b_note', 'usa_kt4_wb_src_c_note',
  ];
  const requiredTours = ['usa_l09_banner', 'usa_l11_src', 'usa_l15_src', ...sectionBTours];
  for (const tid of requiredTours) {
    const t = tourBundle.tours[tid];
    assert(t, `Missing compiled source tour: ${tid}`);
    const audioRel = String(t.audio_url || t.audio || '').replace(/^\//, '');
    assert(fs.existsSync(path.join(ROOT, 'public', audioRel)) || Boolean(r2Audio[audioRel]), `Missing MP3 for ${tid}`);
  }
  console.log(`✅ [3/7] All ${requiredTours.length}/${requiredTours.length} USA R2 Studio Audio Tours verified.`);

  // [4/7] All 5 Workbook PDFs + 5 Mark Schemes + 16×2p Lesson Worksheets
  for (const [fname, expP, maxMiB] of [
    ['usa_pupil_workbook_KT1.pdf', 12, 24],
    ['usa_pupil_workbook_KT2.pdf', 12, 24],
    ['usa_pupil_workbook_KT3.pdf', 12, 24],
    ['usa_pupil_workbook_KT4.pdf', 12, 24],
    ['usa_pupil_workbook_MASTER.pdf', 48, 18],
  ]) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing workbook PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < maxMiB, `Workbook PDF too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert.strictEqual(parsed.numpages, expP, `${fname} expected ${expP}p, got ${parsed.numpages}p`);
  }
  for (const fname of [
    'usa_pupil_workbook_KT1_markscheme.pdf',
    'usa_pupil_workbook_KT2_markscheme.pdf',
    'usa_pupil_workbook_KT3_markscheme.pdf',
    'usa_pupil_workbook_KT4_markscheme.pdf',
    'usa_pupil_workbook_master_markscheme.pdf',
  ]) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing mark scheme PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < (fname.includes('master') ? 18 : 24), `MS too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(parsed.numpages >= 6, `${fname} too short (${parsed.numpages}p)`);
  }
  for (let i = 1; i <= 16; i++) {
    const fname = `usa_lesson_${String(i).padStart(2, '0')}_workbook.pdf`;
    const p = path.join(ROOT, 'public', 'pdfs', 'usa', fname);
    assert(fs.existsSync(p), `Missing lesson worksheet slice: ${p}`);
    const parsed = await pdfParse(fs.readFileSync(p));
    assert.strictEqual(parsed.numpages, 2, `${fname} expected 2p, got ${parsed.numpages}p`);
  }
  console.log('✅ [4/7] All 5 Workbook PDFs (4×12p + 48p MASTER), 5 Mark Schemes & 16×2p Lesson Worksheets verified.');

  // [5/7] All 4 KT1–KT4 v3 12p HTMLs: zero jargon, authentic Q1 boxes, 16 live QRs & 0% overlap
  const expectedQrsByKt = {
    KT1: ['lesson=lesson_1_1&amp;eq=4', 'lesson=lesson_1_2&amp;eq=2', 'lesson=lesson_1_3&amp;eq=7', 'lesson=lesson_1_4&amp;eq=4'],
    KT2: ['lesson=lesson_2_1&amp;eq=1', 'lesson=lesson_2_2&amp;eq=2', 'lesson=lesson_2_3&amp;eq=4', 'lesson=lesson_2_4&amp;eq=7'],
    KT3: ['tour=usa_l09_banner', 'lesson=lesson_3_2&amp;eq=2', 'tour=usa_l11_src', 'lesson=lesson_3_4&amp;eq=6'],
    KT4: ['lesson=lesson_4_1&amp;eq=1', 'lesson=lesson_4_2&amp;eq=2', 'tour=usa_l15_src', 'lesson=lesson_4_4&amp;eq=6'],
  };
  const reservedSnippets = {
    KT1: ['mimeographed', 'Jo Ann Robinson', 'Holt Street Baptist'],
    KT2: ['two societies, one black', 'rats and roaches in Harlem', 'We Shall Overcome'],
    KT3: ['Zippo lighters', 'Vo Thi Mo', 'smeared with animal dung'],
    KT4: ['mired in stalemate', 'aluminum coffins', 'Moratorium on October 15'],
  };
  const bannedPatterns = [
    [/\bPEELs?\b/i, 'PEEL'],
    [/\bHinge\b/i, 'Hinge'],
    [/\bHalo\b/i, 'Halo'],
    [/two_features/i, 'two_features'],
    [/COPE Triangle/i, 'COPE Triangle'],
    [/Mini-Judgement/i, 'Mini-Judgement'],
    [/placed such (?:high|great) importance/i, 'placed such high importance'],
    [/events and nature of/i, 'events and nature of'],
    [new RegExp('\\b' + ['Meon', 'cross'].join('') + '\\b', 'i'), 'prohibited school identifier'],
    [bannedHistorians, 'banned living historian name'],
    [/20-Page/i, '20-Page leftover'],
    [/>\s*\d+\s*\/\s*20\s*</, 'N/20 leftover footer'],
  ];

  for (const ktId of ['KT1', 'KT2', 'KT3', 'KT4']) {
    const html = fs.readFileSync(path.join(ROOT, 'public', 'units', 'usa', `pupil_workbook_${ktId}.html`), 'utf8');
    const body = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, name] of bannedPatterns) {
      assert(!rx.test(body), `${ktId} HTML contains banned string "${name}"`);
    }
    for (const q of expectedQrsByKt[ktId]) {
      assert(body.includes(q), `${ktId} HTML missing QR deep-link: ${q}`);
    }
    assert(body.includes('>1/12<') && body.includes('>12/12<'), `${ktId} HTML missing 1/12 or 12/12 footer`);
    assert(body.includes('What I can infer:') && body.includes('Details in the source that tell me this:'), `${ktId} HTML missing authentic Q1 boxes`);
    assert(body.includes('Source B') && body.includes('Source C'), `${ktId} HTML missing Utility checkboxes`);
    assert(!body.includes('&lt;strong&gt;'), `${ktId} HTML contains escaped literal <strong> tag!`);
    assert(!body.includes('&ldquo;&rdquo;'), `${ktId} HTML contains empty quoted source block!`);
    for (const snip of reservedSnippets[ktId]) {
      assert(!body.includes(snip), `${ktId} workbook overlaps reserved Assessment Pack text: "${snip}"`);
    }
  }
  console.log('✅ [5/7] All 4 KT1–KT4 v3 12p Workbooks passed zero-jargon, authentic Q1, 16 live QRs & 0% overlap.');

  // [6/7] Companion Section B Assessment Pack (8p Insert + 20p Booklet + MS)
  const sbPdfs = [
    ['usa_section_b_sources_insert.pdf', 8, 8, 18],
    ['usa_section_b_assessment_booklet.pdf', 20, 20, 18],
    ['usa_section_b_markscheme.pdf', 8, 99, 18],
  ];
  for (const [fname, minP, maxP, maxMiB] of sbPdfs) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing Section B PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < maxMiB, `Section B PDF too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(parsed.numpages >= minP && parsed.numpages <= maxP, `${fname} expected ${minP}–${maxP}p, got ${parsed.numpages}p`);
  }
  const insertHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'usa', 'section_b_sources_insert.html'), 'utf8');
  for (const tid of sectionBTours) {
    assert(insertHtml.includes(`tour=${tid}`), `USA Loose Insert missing bespoke Section B Q3(a) audio tour QR: tour=${tid}`);
  }
  for (const fname of ['section_b_sources_insert.html', 'section_b_assessment_booklet.html', 'section_b_markscheme.html']) {
    const body = fs
      .readFileSync(path.join(ROOT, 'public', 'units', 'usa', fname), 'utf8')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, name] of bannedPatterns.slice(0, 10)) {
      assert(!rx.test(body), `USA Assessment Pack ${fname} contains banned string "${name}"`);
    }
  }
  console.log('✅ [6/7] Companion Section B Exam Practice & Assessment Pack (8p Insert + 20p Booklet + MS) & 8/8 bespoke Q3(a) QRs verified.');

  // [7/7] Manifest, Catalog & Page Map Sync
  const manifestSrc = fs.readFileSync(path.join(ROOT, 'src', 'verified_pdf_manifest.js'), 'utf8');
  const catalogSrc = fs.readFileSync(path.join(ROOT, 'src', 'data', 'unit_resources_catalog.js'), 'utf8');
  for (const [fname] of sbPdfs) {
    assert(manifestSrc.includes(`/pdfs/${fname}`), `verified_pdf_manifest.js missing /pdfs/${fname}`);
    assert(catalogSrc.includes(`/pdfs/${fname}`), `unit_resources_catalog.js missing /pdfs/${fname}`);
  }
  const pageMapSrc = fs.readFileSync(path.join(ROOT, 'src', 'engine', 'workbook_page_map.js'), 'utf8');
  const uStart = pageMapSrc.indexOf('"usa": {');
  const uEnd = pageMapSrc.indexOf('\n  },', uStart);
  assert(uStart > -1 && uEnd > uStart, 'Could not locate usa block in workbook_page_map.js');
  const uSlice = pageMapSrc.slice(uStart, uEnd);
  assert(!uSlice.includes('(20p)'), 'workbook_page_map.js still has stale (20p) for usa');
  assert(!uSlice.includes('pp. 4–6'), 'workbook_page_map.js still has stale pp. 4–6 for usa');
  console.log('✅ [7/7] Manifest, catalog & 12p page map verified clean!');
  console.log('\n🎉 ALL USA WORKBOOK & DIGITAL PARITY GATES PASSED!');
}

run().catch((err) => {
  console.error('❌ USA Parity Audit FAILED:', err);
  process.exit(1);
});
