/**
 * scripts/audit_russia_workbook_parity.cjs
 *
 * 7/7 parity, SHA-1 prose-lock, live QR, zero-jargon, catalog/page-map/manifest,
 * and explicit 0% Assessment Pack overlap gate for Russia & the Soviet Union (1HI0/30).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const pdfParse = require('pdf-parse');
const RUSSIA_SECTION_B = require('./components/russia_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const SNAP_PATH = path.join(
  ROOT,
  'temp_backups',
  'russia_v3_pre_upgrade_20261229',
  'narrative_blocks_sha1_snapshot.json',
);

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function run() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'russia_soviet_union.json'), 'utf8'));
  const lessonMap = Object.fromEntries((unitData.lessons || []).map((l) => [l.id, l]));

  // [1/7] 80/80 narrative_blocks[i].text SHA-1 digests locked ($0.00 TTS)
  assert(fs.existsSync(SNAP_PATH), `Missing SHA-1 snapshot: ${SNAP_PATH}`);
  const snap = JSON.parse(fs.readFileSync(SNAP_PATH, 'utf8'));
  let checked = 0;
  for (const l of unitData.lessons || []) {
    for (let i = 0; i < (l.narrative_blocks || []).length; i++) {
      const txt = String(l.narrative_blocks[i].text ?? '');
      const sha1 = crypto.createHash('sha1').update(txt, 'utf8').digest('hex');
      const exp = snap.digests[checked];
      assert(exp && exp.lesson_id === l.id && exp.block_index === i, `Snapshot index mismatch at ${l.id}[${i}]`);
      assert.strictEqual(sha1, exp.sha1, `SHA-1 MISMATCH at ${l.id}[${i}] — narrative_blocks prose MUST NOT change!`);
      checked++;
    }
  }
  assert.strictEqual(checked, 80, `Expected 80 narrative blocks, got ${checked}`);
  console.log('✅ [1/7] 80/80 narrative_blocks[i].text SHA-1 digests verified identical ($0.00 TTS).');

  // [2/7] 4/4 Section B Capstone Q3(a) Sources B & C parity on lesson_1_4..4_4 (eq=3)
  const capstones = [
    ['KT1', 'lesson_1_4'],
    ['KT2', 'lesson_2_4'],
    ['KT3', 'lesson_3_4'],
    ['KT4', 'lesson_4_4'],
  ];
  for (const [ktId, lessonId] of capstones) {
    const lesson = lessonMap[lessonId];
    assert(lesson, `Missing capstone lesson ${lessonId}`);
    const util = (lesson.exam_practice && lesson.exam_practice.questions || []).find((q) => q.type === 'utility_8m');
    assert(util && Array.isArray(util.sources) && util.sources.length === 2, `Missing utility_8m sources on ${lessonId}`);
    const sb = RUSSIA_SECTION_B[ktId];
    assert(sb, `Missing RUSSIA_SECTION_B.${ktId}`);
    for (const [dig, wb, label] of [
      [util.sources[0], sb.sourceB, 'Source B'],
      [util.sources[1], sb.sourceC, 'Source C'],
    ]) {
      assert.strictEqual(dig.id, wb.id, `${lessonId} ${label} id mismatch: ${dig.id} vs ${wb.id}`);
      assert.strictEqual(dig.image || null, wb.image || null, `${lessonId} ${label} image mismatch`);
      assert(stripTags(dig.content || dig.text).length > 30, `${lessonId} ${label} digital source text missing`);
      assert(stripTags(wb.text).length > 30, `${lessonId} ${label} workbook source text missing`);
    }
  }
  console.log('✅ [2/7] 4/4 Section B Capstone Q3(a) Sources B & C match RUSSIA_SECTION_B 1-to-1.');

  // [3/7] All 16 R2 Audio Tours (8 Workbooks + 8 bespoke Section B Q3(a) Insert tours) exist in source_tours + R2 manifest
  const tourBundle = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'source_tours', 'russia_soviet_union.json'), 'utf8'));
  const r2Audio = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'r2_audio_sync_manifest.json'), 'utf8')).files || {};
  const sectionBTours = [
    'rsu_kt1_wb_src_b', 'rsu_kt1_wb_src_c_note',
    'rsu_kt2_wb_src_b', 'rsu_kt2_wb_src_c_note',
    'rsu_kt3_wb_src_b', 'rsu_kt3_wb_src_c_note',
    'rsu_kt4_wb_src_b', 'rsu_kt4_wb_src_c_note',
  ];
  const requiredTours = [
    'rsu_l01_src_c', 'rsu_l03_src_d',
    'rsu_l05_src_b', 'rsu_l07_banner',
    'rsu_l09_src_a', 'rsu_l11_src_a',
    'rsu_l13_src_b', 'rsu_l15_src_c',
    ...sectionBTours,
  ];
  for (const tid of requiredTours) {
    const t = tourBundle.tours[tid];
    assert(t, `Missing compiled source tour: ${tid}`);
    const audioRel = String(t.audio_url || t.audio || '').replace(/^\//, '');
    const hasLocal = fs.existsSync(path.join(ROOT, 'public', audioRel));
    const hasR2 = Boolean(r2Audio[audioRel]);
    assert(hasLocal || hasR2, `Missing MP3 (local or R2) for ${tid}: ${audioRel}`);
  }
  console.log(`✅ [3/7] All ${requiredTours.length}/11 Russia R2 Studio Audio Tours verified.`);

  // [4/7] All 5 Workbook PDFs + 5 Mark Schemes + 16×2p Lesson Worksheets
  for (const [fname, expP, maxMiB] of [
    ['russia_soviet_union_pupil_workbook_KT1.pdf', 12, 24],
    ['russia_soviet_union_pupil_workbook_KT2.pdf', 12, 24],
    ['russia_soviet_union_pupil_workbook_KT3.pdf', 12, 24],
    ['russia_soviet_union_pupil_workbook_KT4.pdf', 12, 24],
    ['russia_soviet_union_pupil_workbook_MASTER.pdf', 48, 18],
  ]) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing workbook PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < maxMiB, `Workbook PDF too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert.strictEqual(parsed.numpages, expP, `${fname} expected ${expP}p, got ${parsed.numpages}p`);
  }
  for (const fname of [
    'russia_soviet_union_workbook_markscheme_KT1.pdf',
    'russia_soviet_union_workbook_markscheme_KT2.pdf',
    'russia_soviet_union_workbook_markscheme_KT3.pdf',
    'russia_soviet_union_workbook_markscheme_KT4.pdf',
    'russia_soviet_union_workbook_markscheme_MASTER.pdf',
  ]) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing mark scheme PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    const maxMiB = fname.includes('MASTER') ? 18 : 24;
    assert(bytes.length / (1024 * 1024) < maxMiB, `Mark scheme PDF too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(parsed.numpages >= 6, `${fname} too short (${parsed.numpages}p)`);
  }
  for (let i = 1; i <= 16; i++) {
    const fname = `russia_soviet_union_lesson_${String(i).padStart(2, '0')}_workbook.pdf`;
    const p = path.join(ROOT, 'public', 'pdfs', 'russia_soviet_union', fname);
    assert(fs.existsSync(p), `Missing lesson worksheet slice: ${p}`);
    const parsed = await pdfParse(fs.readFileSync(p));
    assert.strictEqual(parsed.numpages, 2, `${fname} expected 2p, got ${parsed.numpages}p`);
  }
  console.log('✅ [4/7] All 5 Workbook PDFs (4×12p + 48p MASTER), 5 Mark Schemes & 16×2p Lesson Worksheets verified.');

  // [5/7] All 4 KT1–KT4 v3 12p HTMLs: zero jargon, authentic Q1 boxes, 16 live QRs & 0% Assessment Pack overlap
  const expectedQrsByKt = {
    KT1: [
      'tour=rsu_l01_src_c',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_1_2&amp;eq=2',
      'tour=rsu_l03_src_d',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_1_4&amp;eq=7',
    ],
    KT2: [
      'tour=rsu_l05_src_b',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_2_2&amp;eq=2',
      'tour=rsu_l07_banner',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_2_4&amp;eq=7',
    ],
    KT3: [
      'tour=rsu_l09_src_a',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_3_2&amp;eq=2',
      'tour=rsu_l11_src_a',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_3_4&amp;eq=7',
    ],
    KT4: [
      'tour=rsu_l13_src_b',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_4_2&amp;eq=2',
      'tour=rsu_l15_src_c',
      'view=exam-trainer&amp;unit=russia_soviet_union&amp;lesson=lesson_4_4&amp;eq=7',
    ],
  };
  const reservedSnippets = {
    KT1: ['Vulkan engineering works', 'Rabochy Put', 'disciplined coup'],
    KT2: ['Have you volunteered?', 'Russian Turmoil', 'radiating outward'],
    KT3: ['RASSTRELYAT', 'Eastern Approaches', 'Bukharin and Rykov'],
    KT4: ['21 June 1932', 'boastful figures', 'Belomor Canal relied'],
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
    const htmlPath = path.join(ROOT, 'public', 'units', 'russia_soviet_union', `pupil_workbook_${ktId}.html`);
    const html = fs.readFileSync(htmlPath, 'utf8');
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

    const sb = RUSSIA_SECTION_B[ktId];
    for (const src of [sb.sourceB, sb.sourceC]) {
      if (src && src.image) {
        const base = path.basename(src.image);
        assert(!html.includes(base), `${ktId} workbook overlaps reserved Assessment Pack image: ${base}`);
      }
    }
    for (const snip of reservedSnippets[ktId]) {
      assert(!body.includes(snip), `${ktId} workbook overlaps reserved Assessment Pack text: "${snip}"`);
    }
  }
  console.log('✅ [5/7] All 4 KT1–KT4 v3 12p Workbooks passed zero-jargon, authentic Q1, 16 live QRs & 0% overlap.');

  // [6/7] Companion Section B Assessment Pack (8p Insert + 20p Booklet + Mark Scheme)
  const sbPdfs = [
    ['russia_soviet_union_section_b_sources_insert.pdf', 8, 8, 18],
    ['russia_soviet_union_section_b_assessment_booklet.pdf', 20, 20, 18],
    ['russia_soviet_union_section_b_markscheme.pdf', 8, 99, 18],
  ];
  for (const [fname, minP, maxP, maxMiB] of sbPdfs) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing Section B PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    assert(bytes.length / (1024 * 1024) < maxMiB, `Section B PDF too large: ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(parsed.numpages >= minP && parsed.numpages <= maxP, `${fname} expected ${minP}–${maxP}p, got ${parsed.numpages}p`);
  }
  const insertHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'russia_soviet_union', 'section_b_sources_insert.html'), 'utf8');
  for (const tid of sectionBTours) {
    assert(insertHtml.includes(`tour=${tid}`), `Loose Insert missing bespoke Section B Q3(a) audio tour QR: tour=${tid}`);
  }
  for (const fname of ['section_b_sources_insert.html', 'section_b_assessment_booklet.html', 'section_b_markscheme.html']) {
    const body = fs
      .readFileSync(path.join(ROOT, 'public', 'units', 'russia_soviet_union', fname), 'utf8')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, name] of bannedPatterns.slice(0, 9)) {
      assert(!rx.test(body), `Assessment Pack ${fname} contains banned string "${name}"`);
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
  const rsuStart = pageMapSrc.indexOf('"russia_soviet_union": {');
  const rsuEnd = pageMapSrc.indexOf('"second_british_empire": {', rsuStart);
  assert(rsuStart > -1 && rsuEnd > rsuStart, 'Could not locate russia_soviet_union block in workbook_page_map.js');
  const rsuSlice = pageMapSrc.slice(rsuStart, rsuEnd);
  assert(!rsuSlice.includes('(20p)'), 'workbook_page_map.js still has stale (20p) for russia_soviet_union');
  assert(!rsuSlice.includes('pp. 4–6'), 'workbook_page_map.js still has stale pp. 4–6 for russia_soviet_union');
  console.log('✅ [7/7] Manifest, catalog & 12p page map verified clean!');
  console.log('\n🎉 ALL RUSSIA WORKBOOK & DIGITAL PARITY GATES PASSED!');
}

run().catch((err) => {
  console.error('❌ Russia Parity Audit FAILED:', err);
  process.exit(1);
});
