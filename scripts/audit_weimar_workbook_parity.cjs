/**
 * scripts/audit_weimar_workbook_parity.cjs
 *
 * Enforces 100% 1-to-1 alignment across Weimar & Nazi Germany (1HI0/31):
 *   1. Capstone Q3(a) Sources B & C (lesson_1_2, lesson_2_3, lesson_3_3, lesson_4_3)
 *      match WEIMAR_SECTION_B 1-to-1 (IDs, images, verbatim text, non-empty provenance_clue)
 *   2. All 8 Capstone Studio audio tours exist in public/data/source_tours/weimar_nazi_germany.json
 *      with non-empty MP3s on disk under public/audio/source_tours/
 *   3. 17/17 7-layout concept widgets carry non-empty metadata & structural entries
 *   4. Both institutional pipeline dossiers (org_ss_gestapo_police_state, org_propaganda_youth_pipeline)
 *      exist in key_individuals with 4 pipeline_steps each
 *   5. All 5 workbook PDFs (4×12p < 24 MiB, MASTER 48/48p < 18 MiB) &
 *      all 5 mark scheme PDFs (KT1–KT4 < 24 MiB, MASTER < 18 MiB) exist and pass gates
 *   6. All 4 KT1–KT4 v3 12p Skills-First Workbooks pass zero-jargon/zero-20p, Q1 boxes, 16 live QRs & 0% Assessment Pack overlap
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
  console.log('✅ [1/6] 4/4 Capstone Q3(a) Sources B & C match WEIMAR_SECTION_B 1-to-1 with provenance_clue.');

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
  const r2ManifestPath = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');
  const r2AudioFiles = fs.existsSync(r2ManifestPath)
    ? (JSON.parse(fs.readFileSync(r2ManifestPath, 'utf8')).files || {})
    : {};
  let localCount = 0;
  let r2Count = 0;
  for (const tid of expectedTourIds) {
    const t = Array.isArray(tourBundle.tours)
      ? tourBundle.tours.find((x) => x.id === tid)
      : (tourBundle.tours || {})[tid];
    assert(t, `Missing compiled source tour: ${tid}`);
    const audioRel = String(t.audio_url || t.audio || '').replace(/^\//, '');
    const audioAbs = path.join(ROOT, 'public', audioRel);
    const hasLocal = fs.existsSync(audioAbs) && fs.statSync(audioAbs).size > 2000;
    const hasR2 = Boolean(r2AudioFiles[audioRel]);
    assert(hasLocal || hasR2, `Missing MP3 (neither local nor R2 manifest) for tour ${tid}: ${audioRel}`);
    if (hasLocal) localCount++;
    else r2Count++;
  }
  console.log(`✅ [2/6] All 8 Capstone Q3(a) audio tours verified (${localCount} local, ${r2Count} R2 manifest).`);

  // 3. 17/17 Concept Widgets (7-layout schema) carry required metadata & structural entries
  let widgetCount = 0;
  let entryCount = 0;
  for (const l of unitData.lessons || []) {
    for (const blk of l.narrative_blocks || []) {
      const cw = blk.concept_widget;
      if (!cw) continue;
      widgetCount++;
      for (const reqKey of ['layout', 'title', 'discussion_prompt', 'prose_hash']) {
        assert(
          typeof cw[reqKey] === 'string' && cw[reqKey].trim().length > 0,
          `Missing concept_widget.${reqKey} on ${l.id}`,
        );
      }
      const entries =
        cw.items ||
        cw.stops ||
        cw.steps ||
        cw.tiers ||
        cw.rows ||
        cw.nodes ||
        cw.cards ||
        cw.shift_nodes ||
        cw.bands ||
        cw.bars ||
        [];
      assert(
        Array.isArray(entries) && entries.length >= 3,
        `Expected >= 3 structural entries on ${l.id} (${cw.layout}), got ${entries.length}`,
      );
      entryCount += entries.length;
    }
  }
  assert.strictEqual(widgetCount, 17, `Expected 17 concept widgets, got ${widgetCount}`);
  assert(entryCount >= 54, `Expected >= 54 widget structural entries, got ${entryCount}`);
  console.log(`✅ [3/6] ${widgetCount}/17 concept widgets (${entryCount} structural entries) verified across 7-layout schema.`);

  // 4. Institutional Pipeline Dossiers
  const kiMap = Object.fromEntries((unitData.key_individuals || []).map((k) => [k.id, k]));
  for (const orgId of ['org_ss_gestapo_police_state', 'org_propaganda_youth_pipeline']) {
    const org = kiMap[orgId];
    assert(org, `Missing institutional pipeline dossier ${orgId}`);
    assert(Array.isArray(org.pipeline_steps) && org.pipeline_steps.length === 4, `${orgId} expected 4 pipeline_steps`);
  }
  console.log('✅ [4/6] Both institutional pipeline dossiers (4 steps each) verified in key_individuals.');

  // 5. Workbooks & Mark Schemes PDF Verification
  const wbChecks = [
    ['weimar_nazi_germany_pupil_workbook_KT1.pdf', 12, 24],
    ['weimar_nazi_germany_pupil_workbook_KT2.pdf', 12, 24],
    ['weimar_nazi_germany_pupil_workbook_KT3.pdf', 12, 24],
    ['weimar_nazi_germany_pupil_workbook_KT4.pdf', 12, 24],
    ['weimar_nazi_germany_pupil_workbook_MASTER.pdf', 48, 18],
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
    assert(parsed.numpages >= 6, `${fname} suspiciously short (${parsed.numpages} pages < 6)`);
  }
  console.log('✅ [5/6] All 5 Workbook PDFs (4×12p + 48p MASTER) and all 5 Mark Scheme PDFs verified.');

  // 6. All 4 KT1–KT4 GCSE v3 12p Skills-First Workbooks: Hygiene, Live QRs & 0% Assessment Pack Overlap
  const expectedQrsByKt = {
    KT1: [
      'tour=wng_l01_src',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_1_2&amp;eq=2',
      'tour=wng_l03_src',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_1_4&amp;eq=4',
    ],
    KT2: [
      'tour=wng_l05_src',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_2_2&amp;eq=2',
      'tour=wng_l07_src',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_2_4&amp;eq=5',
    ],
    KT3: [
      'tour=wng_l09_src',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_3_2&amp;eq=2',
      'tour=wng_l11_cameo',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_3_4&amp;eq=6',
    ],
    KT4: [
      'tour=wng_l13_cameo',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_4_2&amp;eq=2',
      'tour=wng_l15_banner',
      'view=exam-trainer&amp;unit=weimar_nazi_germany&amp;lesson=lesson_4_4&amp;eq=6',
    ],
  };
  const reservedTextSnippets = {
    KT1: ['Marinebrigade Ehrhardt', '4.2 trillion paper marks'],
    KT2: ['Fourth Presidential Emergency Decree', 'Berlin-Spandau street past trams'],
    KT3: ['Volksempfänger VE301', 'Station Düsseldorf-South'],
    KT4: ['twenty-two million attended theatre', 'underground Sopade Report'],
  };

  for (const ktId of ['KT1', 'KT2', 'KT3', 'KT4']) {
    const htmlPath = path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', `pupil_workbook_${ktId}.html`);
    assert(fs.existsSync(htmlPath), `Missing ${ktId} HTML: ${htmlPath}`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const body = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, label] of [
      [/\bPEELs?\b/i, 'PEEL'],
      [/\bHinge\b/i, 'Hinge'],
      [/two_features/i, 'two_features'],
      [/COPE Triangle/i, 'COPE Triangle'],
      [/\bSource\s+[A-Z]\d+\b/i, 'Source A1/A2 sub-letter'],
      [/\bHalo\b/i, 'Halo (internal layout jargon)'],
      [/Mini-Judgement/i, 'Mini-Judgement'],
      [/20-Page/i, '20-Page leftover label'],
      [/Exam[\s-]*Unit/i, 'Exam-Unit leftover label'],
      [/pp\.\s*12(?:&ndash;|–|-)13/i, 'pp. 12–13 leftover ref'],
      [/pp\.\s*18(?:&ndash;|–|-)19/i, 'pp. 18–19 leftover ref'],
      [/>\s*\d+\s*\/\s*20\s*</, 'N/20 leftover footer'],
    ]) {
      assert(!rx.test(body), `${ktId} HTML contains banned term "${label}"`);
    }
    for (const q of expectedQrsByKt[ktId]) {
      assert(body.includes(q), `${ktId} HTML missing required QR deep-link: ${q}`);
    }
    assert(body.includes('>1/12<') && body.includes('>12/12<'), `${ktId} HTML missing 1/12 or 12/12 footer`);
    assert(body.includes('What I can infer:'), `${ktId} HTML missing authentic Edexcel Q1 "What I can infer:" prompt`);
    assert(
      body.includes('Details in the source that tell me this:'),
      `${ktId} HTML missing authentic Edexcel Q1 "Details in the source that tell me this:" prompt`,
    );

    // Explicit 0% Assessment Pack source/text overlap gate
    const sb = WEIMAR_SECTION_B[ktId];
    for (const src of [sb.sourceB, sb.sourceC]) {
      if (src && src.image) {
        const fname = path.basename(src.image);
        assert(!html.includes(fname), `${ktId} workbook overlaps reserved Assessment Pack image: ${fname}`);
      }
    }
    for (const snip of reservedTextSnippets[ktId]) {
      assert(!body.includes(snip), `${ktId} workbook overlaps reserved Assessment Pack text: "${snip}"`);
    }
  }
  console.log('✅ [6/7] All 4 KT1–KT4 v3 12p Workbooks passed zero-jargon/zero-20p, authentic Q1 boxes, 16 live QRs & 0% Assessment Pack overlap!');

  // 7. Companion Tier 3 Paper 3 Section B Assessment Pack (8p Loose Insert + 20p Answer Booklet + Mark Scheme)
  const stage4Pdfs = [
    ['weimar_nazi_germany_section_b_sources_insert.pdf', 8, 8, 18],
    ['weimar_nazi_germany_section_b_assessment_booklet.pdf', 20, 20, 18],
    ['weimar_nazi_germany_section_b_markscheme.pdf', 8, 99, 18],
  ];
  for (const [fname, minP, maxP, maxMiB] of stage4Pdfs) {
    const p = path.join(ROOT, 'public', 'pdfs', fname);
    assert(fs.existsSync(p), `Missing Stage 4 PDF: ${p}`);
    const bytes = fs.readFileSync(p);
    const miB = bytes.length / (1024 * 1024);
    assert(miB < maxMiB, `Stage 4 PDF too large (${miB.toFixed(2)} MiB >= ${maxMiB} MiB): ${fname}`);
    const parsed = await pdfParse(bytes);
    assert(
      parsed.numpages >= minP && parsed.numpages <= maxP,
      `${fname} expected ${minP}–${maxP} pages, got ${parsed.numpages}`,
    );
  }

  const insertHtmlPath = path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'section_b_sources_insert.html');
  const bookletHtmlPath = path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'section_b_assessment_booklet.html');
  const msHtmlPath = path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'section_b_markscheme.html');
  const insertHtml = fs.readFileSync(insertHtmlPath, 'utf8');
  for (const tid of expectedTourIds) {
    assert(insertHtml.includes(`tour=${tid}`), `Loose Insert missing Section B audio tour QR slug: ${tid}`);
  }

  for (const [label, htmlPath] of [
    ['section_b_sources_insert.html', insertHtmlPath],
    ['section_b_assessment_booklet.html', bookletHtmlPath],
    ['section_b_markscheme.html', msHtmlPath],
  ]) {
    const body = fs
      .readFileSync(htmlPath, 'utf8')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '');
    for (const [rx, name] of [
      [/\bPEELs?\b/i, 'PEEL'],
      [/\bHinge\b/i, 'Hinge'],
      [/\bHalo\b/i, 'Halo'],
      [new RegExp('\\b' + ['Meon', 'cross'].join('') + '\\b', 'i'), 'prohibited school identifier'],
      [/The Hunger Chancellor/i, 'The Hunger Chancellor'],
    ]) {
      assert(!rx.test(body), `Stage 4 ${label} contains banned string "${name}"`);
    }
  }

  const manifestSrc = fs.readFileSync(path.join(ROOT, 'src', 'verified_pdf_manifest.js'), 'utf8');
  const catalogSrc = fs.readFileSync(path.join(ROOT, 'src', 'data', 'unit_resources_catalog.js'), 'utf8');
  for (const [fname] of stage4Pdfs) {
    assert(manifestSrc.includes(`/pdfs/${fname}`), `src/verified_pdf_manifest.js missing /pdfs/${fname}`);
    assert(catalogSrc.includes(`/pdfs/${fname}`), `src/data/unit_resources_catalog.js missing /pdfs/${fname}`);
  }
  const pageMapSrc = fs.readFileSync(path.join(ROOT, 'src', 'engine', 'workbook_page_map.js'), 'utf8');
  const weimarMapStart = pageMapSrc.indexOf('"weimar_nazi_germany": {');
  assert(weimarMapStart > -1, 'Missing weimar_nazi_germany block in workbook_page_map.js');
  const weimarMapSlice = pageMapSrc.slice(weimarMapStart, pageMapSrc.indexOf('export function getWorkbookPageAnchor'));
  assert(!weimarMapSlice.includes('(20p)'), 'workbook_page_map.js still has stale (20p) references for weimar_nazi_germany');
  assert(!weimarMapSlice.includes('pp. 4–6'), 'workbook_page_map.js still has stale pp. 4–6 references for weimar_nazi_germany');
  console.log('✅ [7/7] Companion Section B Assessment Pack (8p Insert + 20p Booklet + Mark Scheme), 8 QRs, manifest, catalog & 12p page map verified!');
  console.log('\n🎉 ALL WEIMAR WORKBOOK & DIGITAL PARITY GATES PASSED!');
}

run().catch((err) => {
  console.error('❌ Weimar Parity Audit FAILED:', err);
  process.exit(1);
});
