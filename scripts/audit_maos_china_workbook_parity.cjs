/**
 * scripts/audit_maos_china_workbook_parity.cjs
 *
 * 7/7 parity, SHA-1 prose-lock, safeguarding, live QR, zero-jargon,
 * catalog/page-map/manifest, and explicit 0% Assessment Pack overlap gate
 * for Mao's China, 1945–76 (Pearson Edexcel GCSE Paper 3, 1HI0/32).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const pdfParse = require('pdf-parse');
const MAOS_CHINA_SECTION_B = require('./components/maos_china_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const SNAP_PATH = path.join(
  ROOT,
  'temp_backups',
  'maos_china_v3_pre_upgrade_20261229',
  'narrative_blocks_sha1_snapshot.json',
);

function stripTags(s) {
  return String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function run() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'maos_china.json'), 'utf8'));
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

  // [2/7] 4/4 Section B Capstone alignment
  const capstones = [
    ['KT1', 'lesson_4'],
    ['KT2', 'lesson_8'],
    ['KT3', 'lesson_12'],
    ['KT4', 'lesson_16'],
  ];
  for (const [ktId, lessonId] of capstones) {
    const sb = MAOS_CHINA_SECTION_B[ktId];
    assert(sb, `Missing MAOS_CHINA_SECTION_B.${ktId}`);
    assert(sb.sourceB && sb.sourceB.image, `${ktId} missing Source B photo`);
    assert(sb.sourceC && stripTags(sb.sourceC.text).length > 40, `${ktId} missing Source C text`);
    const q = lessonMap[lessonId].exam_practice.questions[2];
    assert(q && q.type === 'edexcel_utility_8', `Missing capstone edexcel_utility_8 at ${lessonId}[2]`);
    assert(!/banners reading|loyalty banners/i.test(sb.sourceB.text + ' ' + sb.sourceB.provenance), `${ktId} Source B claims phantom banners`);
  }
  console.log('✅ [2/7] 4/4 Section B Capstones aligned & accurate Yangtze swim framing verified.');

  // [3/7] All 14 referenced Mao's China R2 Studio Audio Tours (6 Workbooks + 8 bespoke Section B Q3(a) Insert tours)
  const tourBundle = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'source_tours', 'maos_china.json'), 'utf8'));
  const r2Audio = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'r2_audio_sync_manifest.json'), 'utf8')).files || {};
  const sectionBTours = [
    'mc_kt1_wb_src_b', 'mc_kt1_wb_src_c_note',
    'mc_kt2_wb_src_b', 'mc_kt2_wb_src_c_note',
    'mc_kt3_wb_src_b', 'mc_kt3_wb_src_c_note',
    'mc_kt4_wb_src_b', 'mc_kt4_wb_src_c_note',
  ];
  const requiredTours = [
    'mc_l03_src_d', 'mc_l07_src_c',
    'mc_l09_src_a', 'mc_l11_src_a', 'mc_l13_src_a', 'mc_l15_src_a',
    ...sectionBTours,
  ];
  for (const tid of requiredTours) {
    const t = tourBundle.tours[tid];
    assert(t, `Missing compiled source tour: ${tid}`);
    const audioRel = String(t.audio_url || t.audio || '').replace(/^\//, '');
    assert(fs.existsSync(path.join(ROOT, 'public', audioRel)) || Boolean(r2Audio[audioRel] || r2Audio['/' + audioRel]), `Missing MP3 for ${tid}`);
  }
  console.log(`✅ [3/7] All ${requiredTours.length}/${requiredTours.length} Mao's China R2 Studio Audio Tours verified.`);

  // [4/7] All 5 Workbook PDFs + 5 Mark Schemes + 16×2p Lesson Worksheets
  for (const [fname, expP, maxMiB] of [
    ['maos_china_pupil_workbook_KT1.pdf', 12, 24],
    ['maos_china_pupil_workbook_KT2.pdf', 12, 24],
    ['maos_china_pupil_workbook_KT3.pdf', 12, 24],
    ['maos_china_pupil_workbook_KT4.pdf', 12, 24],
    ['maos_china_pupil_workbook_MASTER.pdf', 48, 18],
  ]) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing workbook PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < maxMiB, `Workbook PDF too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert.strictEqual(parsed.numpages, expP, `${fname} expected ${expP}p, got ${parsed.numpages}p`);
  }
  for (const fname of [
    'maos_china_workbook_markscheme_KT1.pdf',
    'maos_china_workbook_markscheme_KT2.pdf',
    'maos_china_workbook_markscheme_KT3.pdf',
    'maos_china_workbook_markscheme_KT4.pdf',
    'maos_china_workbook_markscheme_MASTER.pdf',
  ]) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing mark scheme PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < (fname.includes('MASTER') ? 18 : 24), `MS too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(parsed.numpages >= 6, `${fname} too short (${parsed.numpages}p)`);
  }
  for (let i = 1; i <= 16; i++) {
    const fname = `maos_china_lesson_${String(i).padStart(2, '0')}_workbook.pdf`;
    const p = path.join(ROOT, 'public', 'pdfs', 'maos_china', fname);
    assert(fs.existsSync(p), `Missing lesson worksheet slice: ${p}`);
    const parsed = await pdfParse(fs.readFileSync(p));
    assert.strictEqual(parsed.numpages, 2, `${fname} expected 2p, got ${parsed.numpages}p`);
  }
  console.log('✅ [4/7] All 5 Workbook PDFs (4×12p + 48p MASTER), 5 Mark Schemes & 16×2p Lesson Worksheets verified.');

  // [5/7] All 4 KT1–KT4 v3 12p HTMLs: zero jargon, safeguarding exclusions, Q1 boxes, 16 QRs & 0% overlap
  const expectedQrsByKt = {
    KT1: ['lesson=lesson_1&amp;eq=3', 'lesson=lesson_2&amp;eq=2', 'tour=mc_l03_src_d', 'lesson=lesson_4&amp;eq=7'],
    KT2: ['lesson=lesson_5&amp;eq=3', 'lesson=lesson_6&amp;eq=2', 'tour=mc_l07_src_c', 'lesson=lesson_8&amp;eq=7'],
    KT3: ['tour=mc_l09_src_a', 'lesson=lesson_10&amp;eq=2', 'tour=mc_l11_src_a', 'lesson=lesson_12&amp;eq=7'],
    KT4: ['tour=mc_l13_src_a', 'lesson=lesson_14&amp;eq=2', 'tour=mc_l15_src_a', 'lesson=lesson_16&amp;eq=7'],
  };
  const excludedImages = [
    'l05_b1_land_reform_trial_nara.jpg',
    'l05_s2_land_reform_execution_nara.jpg',
    'l03_s1_tiananmen_plot_execution_1951.jpg',
    'l01_s1_nanjing_road_pla_1949.jpg',
    'l07_b2_soil_blast_furnaces_1958.jpg',
    'l09_banner_mao_yangtze_swim_1966.jpg',
    'l14_b3_wuhan_women_textile_1966.jpg',
  ];
  const reservedSnippets = {
    KT1: ['Gold Yuan notes', 'Housewives run down the street'],
    KT2: ['eating wild grass', 'leftist mistakes honestly'],
    KT3: ['Sixteen Points Directive', 'taking the capitalist road'],
    KT4: ['Wuhan No. 2 Cotton Mill', 'grandmother’s feet were bound'],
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
    [/20-Page/i, '20-Page leftover'],
    [/>\s*\d+\s*\/\s*20\s*</, 'N/20 leftover footer'],
  ];

  for (const ktId of ['KT1', 'KT2', 'KT3', 'KT4']) {
    const html = fs.readFileSync(path.join(ROOT, 'public', 'units', 'maos_china', `pupil_workbook_${ktId}.html`), 'utf8');
    const body = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, name] of bannedPatterns) {
      assert(!rx.test(body), `${ktId} HTML contains banned string "${name}"`);
    }
    for (const imgName of excludedImages) {
      assert(!html.includes(imgName), `${ktId} workbook references excluded/reserved image: ${imgName}`);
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
  console.log('✅ [5/7] All 4 KT1–KT4 v3 12p Workbooks passed zero-jargon, safeguarding, Q1, 16 QRs & 0% overlap.');

  // [6/7] Companion Section B Assessment Pack (8p Insert + 20p Booklet + MS)
  const sbPdfs = [
    ['maos_china_section_b_sources_insert.pdf', 8, 8, 18],
    ['maos_china_section_b_assessment_booklet.pdf', 20, 20, 18],
    ['maos_china_section_b_markscheme.pdf', 8, 99, 18],
  ];
  for (const [fname, minP, maxP, maxMiB] of sbPdfs) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing Section B PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < maxMiB, `Section B PDF too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(parsed.numpages >= minP && parsed.numpages <= maxP, `${fname} expected ${minP}–${maxP}p, got ${parsed.numpages}p`);
  }
  const insertHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'maos_china', 'section_b_sources_insert.html'), 'utf8');
  for (const tid of sectionBTours) {
    assert(insertHtml.includes(`tour=${tid}`), `Mao's China Loose Insert missing bespoke Section B Q3(a) audio tour QR: tour=${tid}`);
  }
  for (const fname of ['section_b_sources_insert.html', 'section_b_assessment_booklet.html', 'section_b_markscheme.html']) {
    const body = fs
      .readFileSync(path.join(ROOT, 'public', 'units', 'maos_china', fname), 'utf8')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, name] of bannedPatterns.slice(0, 9)) {
      assert(!rx.test(body), `Mao's China Assessment Pack ${fname} contains banned string "${name}"`);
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
  const mStart = pageMapSrc.indexOf('"maos_china": {');
  const mEnd = pageMapSrc.indexOf('\n  },', mStart);
  assert(mStart > -1 && mEnd > mStart, 'Could not locate maos_china block in workbook_page_map.js');
  const mSlice = pageMapSrc.slice(mStart, mEnd);
  assert(!mSlice.includes('(20p)'), 'workbook_page_map.js still has stale (20p) for maos_china');
  assert(!mSlice.includes('pp. 4–6'), 'workbook_page_map.js still has stale pp. 4–6 for maos_china');
  assert(pageMapSrc.includes("'maos_china',"), 'workbook_page_map.js missing maos_china inside isMultiBooklet');
  console.log('✅ [7/7] Manifest, catalog & 12p page map verified clean!');
  console.log('\n🎉 ALL MAO’S CHINA WORKBOOK & DIGITAL PARITY GATES PASSED!');
}

run().catch((err) => {
  console.error('❌ Mao’s China Parity Audit FAILED:', err);
  process.exit(1);
});
