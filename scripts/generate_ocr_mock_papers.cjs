/**
 * scripts/generate_ocr_mock_papers.cjs
 *
 * Compiles 12 Standalone Timed OCR GCSE (9–1) Ancient History (J198) Exam-Hall Mock Question Papers (8p each)
 * and 12 Separate Teacher Mark Schemes & Green-Quoted Level-5 WAGOLL PDFs across all 4 OCR courses:
 *   - ocr_persian_empire (J198/01 Section A — 65 Marks [60 + 5 SPaG], 65 mins, Q1–Q5*)
 *   - ocr_alexander (J198/01 Section D — 45 Marks [0 SPaG], 45 mins, Q16–Q20*)
 *   - ocr_foundations_of_rome (J198/02 Section A — 65 Marks [60 + 5 SPaG], 65 mins, Q1–Q5*; Q5* >= 2 eras)
 *   - ocr_cleopatra (J198/02 Section C — 45 Marks [0 SPaG], 45 mins, Q11–Q15*)
 *
 * Strictly replaces the 4 temporary ocr_*_mock_pack.pdf bridge files and wires clean metadata into
 * data/ocr_*.json, public/data/ocr_*.json, units/ocr_<course>/data.js, and public/units/ocr_<course>/data.js.
 */

const fs = require('fs');
const path = require('path');
const { compileOcrCourseMocks } = require('./components/ocr_j198_mock_builder.cjs');
const { OCR_PERIOD_META, PERSIA_MOCKS, ROME_MOCKS } = require('./components/ocr_period_mocks_data.cjs');
const { OCR_DEPTH_META, ALEXANDER_MOCKS, CLEOPATRA_MOCKS } = require('./components/ocr_depth_mocks_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const PREVIEW_DIR =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\4cc98485-3008-4d73-a35d-4d17247a466c\\scratch\\mock_previews';

function validateCourseData(meta, mocks) {
  if (!Array.isArray(mocks) || mocks.length !== 3) {
    throw new Error(`Expected 3 mocks for ${meta.unitId}, got ${mocks && mocks.length}`);
  }

  for (const m of mocks) {
    if (meta.studyType === 'period') {
      for (const k of ['q1', 'q2', 'q3', 'q4', 'q5']) {
        if (!m[k] || !m[k].model || m[k].model.trim().length < 40) {
          throw new Error(`Missing or underweight model answer on ${m.baseId}.${k}`);
        }
      }
      if (!/ocr-quote-green/.test(m.q3.model) || !/ocr-quote-green/.test(m.q4.model)) {
        throw new Error(`Missing green source/knowledge quotes in Period Study MS for ${m.baseId}`);
      }
      if (meta.twoEraRule && !/at least two eras/i.test(m.q5.stem)) {
        throw new Error(`Missing >=2 eras instruction on Foundations of Rome Q5* in ${m.baseId}`);
      }
    } else {
      for (const k of ['qDiscrete', 'qLearn', 'qAccuracy', 'qExplain', 'qEssay']) {
        if (!m[k] || !m[k].model || m[k].model.trim().length < 40) {
          throw new Error(`Missing or underweight model answer on ${m.baseId}.${k}`);
        }
      }
      for (const k of ['qLearn', 'qAccuracy', 'qEssay']) {
        if (!/ocr-quote-green/.test(m[k].model)) {
          throw new Error(`Missing green source quotes on Depth Study ${k} in ${m.baseId}`);
        }
      }
    }

    // Validate all images referenced exist on disk and are distinct within each mock
    const imgs = [
      m.passageA && m.passageA.image,
      m.sourceA && m.sourceA.image,
      m.sourceB && m.sourceB.image,
      m.sourceC && m.sourceC.image,
    ].filter(Boolean);

    if (new Set(imgs).size !== imgs.length) {
      throw new Error(`Intra-mock duplicate image detected in ${m.baseId}: ${imgs.join(', ')}`);
    }
    for (const img of imgs) {
      const diskPath = path.join(ROOT, 'public', img.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        throw new Error(`Missing OCR visual plate on disk: ${diskPath}`);
      }
    }
  }
}

function wireUnitMetadata(meta, mocks) {
  const newMocks = mocks.map((m) => ({
    id: m.paperId,
    title: m.title,
    url: `/units/${meta.unitId}/${m.paperId}.html`,
    paper_pdf_url: `/pdfs/mocks/${meta.unitId}/${m.paperId}.pdf`,
    has_mark_scheme: true,
    mark_scheme_url: `/units/${meta.unitId}/${m.msId}.html`,
    mark_scheme_pdf_url: `/pdfs/mocks/${meta.unitId}/${m.msId}.pdf`,
    paper_reference: meta.paperCodeShort,
    total_marks: meta.studyType === 'period' ? 65 : 45,
    time_minutes: meta.timeMins,
    spag_marks: meta.studyType === 'period' ? 5 : 0,
  }));

  const dataPath = path.join(ROOT, 'data', `${meta.unitId}.json`);
  const pubDataPath = path.join(ROOT, 'public', 'data', `${meta.unitId}.json`);
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  unitData.mock_exams = newMocks;

  const jsonText = JSON.stringify(unitData, null, 2) + '\n';
  fs.writeFileSync(dataPath, jsonText, 'utf8');
  fs.writeFileSync(pubDataPath, jsonText, 'utf8');

  const jsText = `export default ${JSON.stringify(unitData, null, 2)};\n`;
  fs.writeFileSync(path.join(ROOT, 'units', meta.unitId, 'data.js'), jsText, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', meta.unitId, 'data.js'), jsText, 'utf8');

  // Delete temporary bridge ocr_<unit>_mock_pack.pdf if present
  const oldBridgePdf = path.join(ROOT, 'public', 'pdfs', 'mocks', meta.unitId, `${meta.unitId}_mock_pack.pdf`);
  if (fs.existsSync(oldBridgePdf)) {
    fs.unlinkSync(oldBridgePdf);
    console.log(`🗑️ Deleted temporary bridge pack: public/pdfs/mocks/${meta.unitId}/${meta.unitId}_mock_pack.pdf`);
  }

  console.log(`✅ Wired 3 standalone mock papers + 3 staff mark schemes for ${meta.unitId}`);
}

async function main() {
  const courses = [
    { meta: OCR_PERIOD_META.ocr_persian_empire, mocks: PERSIA_MOCKS },
    { meta: OCR_PERIOD_META.ocr_foundations_of_rome, mocks: ROME_MOCKS },
    { meta: OCR_DEPTH_META.ocr_alexander, mocks: ALEXANDER_MOCKS },
    { meta: OCR_DEPTH_META.ocr_cleopatra, mocks: CLEOPATRA_MOCKS },
  ];

  console.log('=== VALIDATING & COMPILING ALL 4 OCR J198 ANCIENT HISTORY MOCK SUITES ===');
  for (const c of courses) {
    validateCourseData(c.meta, c.mocks);
  }
  console.log('✓ All 12 OCR mock specifications, prescribed quotes, and visual plates validated.');

  for (const c of courses) {
    await compileOcrCourseMocks(c.meta, c.mocks, PREVIEW_DIR);
    wireUnitMetadata(c.meta, c.mocks);
  }

  console.log('\n🎉 All 12 OCR Question Papers (8p each) + 12 Separate Teacher Mark Schemes compiled & wired.');
}

main().catch((err) => {
  console.error('❌ OCR mock generation failed:', err);
  process.exit(1);
});
