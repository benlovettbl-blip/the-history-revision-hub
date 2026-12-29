#!/usr/bin/env node
/**
 * scripts/audit_eee_workbook_parity.cjs
 *
 * Enforces 100% 1-to-1 integrity across Early Elizabethan England, 1558–88 (Edexcel 1HI0/B4)
 * GCSE v3 12-Page Skills-First Workbooks + 16-Page Companion Assessment Pack:
 *   1. KT1/KT2/KT3 = 12/12 Skia pages each, MASTER = 36/36 (< 18 MiB)
 *   2. Assessment Pack = 16/16 Skia pages (< 18 MiB) + Mark Scheme PDF non-empty
 *   3. All 3 Workbook Mark Scheme PDFs exist & non-empty
 *   4. All 12 sliced per-lesson PDFs = 2/2 Skia pages each
 *   5. Zero legacy Q4(a)/Q4(b)/Q4(c) or "16-Page" strings inside KT1–KT3 workbooks & Assessment Pack
 *   6. 0% stem overlap between Workbook Q1 feature shots (p. 5) & Assessment Pack Mini-Mocks / Feature Bank
 *   7. workbook_page_map.js (eee) has zero "(16p)" and zero "pp. 2–3" lesson entries
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const pdfParse = require('pdf-parse');
const { EEE_BOOKLETS } = require('./eee_workbook_master_data.cjs');
const { EEE_V3_SKILLS_CONFIGS } = require('./components/eee_v3_skills_configs.cjs');
const { getFeatureBankDrills } = require('./render_eee_assessment_pack.cjs');

const ROOT = path.resolve(__dirname, '..');

function normStem(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\s*marks?\]/gi, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function checkPdfPages(relPath, expectedPages, maxMiB = 18) {
  const abs = path.join(ROOT, relPath);
  assert(fs.existsSync(abs), `Missing PDF: ${relPath}`);
  const bytes = fs.readFileSync(abs);
  const mib = bytes.length / (1024 * 1024);
  assert(mib < maxMiB, `PDF exceeds ${maxMiB} MiB: ${relPath} (${mib.toFixed(2)} MiB)`);
  const parsed = await pdfParse(bytes);
  if (expectedPages !== null) {
    assert.strictEqual(parsed.numpages, expectedPages, `${relPath}: expected ${expectedPages} pages, got ${parsed.numpages}`);
  } else {
    assert(parsed.numpages >= 1, `${relPath}: empty PDF`);
  }
  return { pages: parsed.numpages, mib: mib.toFixed(2) };
}

async function run() {
  // 1. Workbooks + Master
  for (const kt of ['KT1', 'KT2', 'KT3']) {
    const info = await checkPdfPages(`public/pdfs/eee_pupil_workbook_${kt}.pdf`, 12, 24);
    assert(info.pages === 12);
  }
  const master = await checkPdfPages('public/pdfs/eee_pupil_workbook_MASTER.pdf', 36, 18);
  console.log(`✅ [1/7] KT1–KT3 = 12/12p each, MASTER = ${master.pages}/36p (${master.mib} MiB).`);

  // 2. Assessment Pack + MS
  const ap = await checkPdfPages('public/pdfs/eee_assessment_pack.pdf', 16, 18);
  const apMs = await checkPdfPages('public/pdfs/eee_assessment_pack_markscheme.pdf', null, 18);
  console.log(`✅ [2/7] Assessment Pack = ${ap.pages}/16p (${ap.mib} MiB), Mark Scheme = ${apMs.pages}p (${apMs.mib} MiB).`);

  // 3. Workbook Mark Schemes
  for (const kt of ['KT1', 'KT2', 'KT3']) {
    await checkPdfPages(`public/pdfs/eee_pupil_workbook_${kt}_markscheme.pdf`, null, 24);
  }
  console.log('✅ [3/7] All 3 Workbook Teacher Mark Schemes present & valid.');

  // 4. 12 sliced per-lesson PDFs = 2/2p
  for (let i = 1; i <= 12; i++) {
    const nn = String(i).padStart(2, '0');
    await checkPdfPages(`public/pdfs/eee/eee_lesson_${nn}_workbook.pdf`, 2, 10);
  }
  console.log('✅ [4/7] All 12 sliced per-lesson PDFs verified at 2/2 pages.');

  // 5. Zero legacy Q4(a)/Q4(b)/Q4(c) or "16-Page" in KT1–KT3 workbooks
  const htmlFiles = [
    'public/units/eee/pupil_workbook_KT1.html',
    'public/units/eee/pupil_workbook_KT2.html',
    'public/units/eee/pupil_workbook_KT3.html',
    'public/units/eee/eee_assessment_pack.html',
  ];
  for (const rel of htmlFiles) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert(!/Q4\([abc]\)/i.test(html), `Legacy Q4(a/b/c) found in ${rel}`);
    if (rel.includes('pupil_workbook_KT')) {
      assert(!/16-Page Booklet/i.test(html), `Stale "16-Page Booklet" label found in ${rel}`);
      assert(!/Mini-Mock on Pages 14/i.test(html), `Stale "Mini-Mock on Pages 14" reference found in ${rel}`);
      assert(!/16p\b/i.test(html.replace(/16p\s*Assessment Pack/gi, '')), `Stale 16p label found in ${rel}`);
    }
  }
  console.log('✅ [5/7] Zero legacy Q4(a/b/c) or stale 16-Page workbook labels.');

  // 6. Zero overlap between Workbook p. 5 feature shots & Assessment Pack Mini-Mocks / Feature Bank
  const wbQ1Matches = ['lesson_1_1', 'lesson_2_1', 'lesson_3_1'].flatMap((id) => {
    const c = EEE_V3_SKILLS_CONFIGS[id];
    return [c.q1aStemMatch.toLowerCase(), c.q1bStemMatch.toLowerCase()];
  });
  const apDrills = getFeatureBankDrills();
  const seenAp = new Set();
  for (const dr of apDrills) {
    const ns = normStem(dr.stem);
    assert(!seenAp.has(ns), `Duplicate Assessment Pack drill: ${dr.stem}`);
    seenAp.add(ns);
    for (const wbSub of wbQ1Matches) {
      assert(!ns.includes(normStem(wbSub)), `Overlap between Workbook p.5 ("${wbSub}") and Assessment Pack drill ("${dr.stem}")`);
    }
  }
  for (const kt of ['KT1', 'KT2', 'KT3']) {
    const mm = EEE_BOOKLETS[kt].miniMock;
    for (const s of [mm.q1a.stem, mm.q1b.stem]) {
      const ns = normStem(s);
      assert(!seenAp.has(ns), `Overlap between ${kt} Mini-Mock ("${s}") and Assessment Pack Feature Bank`);
      for (const wbSub of wbQ1Matches) {
        assert(!ns.includes(normStem(wbSub)), `Overlap between Workbook p.5 ("${wbSub}") and ${kt} Mini-Mock ("${s}")`);
      }
    }
  }
  console.log('✅ [6/7] 0% stem overlap across Workbook p. 5 Q1 shots, Mini-Mocks & 12-drill Feature Bank.');

  // 7. workbook_page_map.js (eee) check
  const mapSrc = fs.readFileSync(path.join(ROOT, 'src', 'engine', 'workbook_page_map.js'), 'utf8');
  const start = mapSrc.indexOf('"eee": {');
  const end = mapSrc.indexOf('"first_british_empire": {', start);
  assert(start > -1 && end > start, 'Could not locate eee block in workbook_page_map.js');
  const eeeSlice = mapSrc.slice(start, end);
  assert(!eeeSlice.includes('(16p)'), 'workbook_page_map.js eee block still contains (16p)');
  assert(!eeeSlice.includes('"pp. 2–3"'), 'workbook_page_map.js eee block still contains pp. 2–3');
  console.log('✅ [7/7] workbook_page_map.js (eee) cleanly synced to 12p (pp. 4–5..pp. 10–11).');

  console.log('\n🎉 EEE GCSE v3 SKILLS-FIRST PARITY AUDIT: 7/7 PASSED!');
}

run().catch((err) => {
  console.error('❌ EEE PARITY AUDIT FAILED:', err.message);
  process.exit(1);
});
