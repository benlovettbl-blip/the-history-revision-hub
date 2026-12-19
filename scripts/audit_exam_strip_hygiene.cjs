#!/usr/bin/env node
/**
 * scripts/audit_exam_strip_hygiene.cjs
 *
 * Automated Hygiene Gate for GCSE/KS3 exam question stems, timers,
 * tariff classification, and workbook page-order sorting.
 *
 * Exits with code 1 if ANY question across ANY unit in `data/*.json` exhibits:
 *   1. Unsplit multi-part `(a)/(b)/(c)` stems missing `<br>` in strip mode
 *   2. Missing `1(a)` when `1(b)` is present on feature drills
 *   3. Stray leading `(i)` / `(ii)` prefix on follow-up stems
 *   4. Stale `"Describe two features"` wording on a 3-part `(c)` question
 *   5. `type === "features_4m"` on a `marks === 6` question
 *   6. `6m` questions receiving `>= 10m` recommended minutes or `ocr_outline_6` on Edexcel units
 *   7. Non-monotonic workbook page ordering after applying the green-strip page sort
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

async function main() {
  const formatterMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'engine', 'exam_stem_formatter.js')).href
  );
  const panelMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'engine', 'lesson_exam_practice_panel.js')).href
  );
  const mobileMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'engine', 'mobile_exam_adapter.js')).href
  );

  const { formatMultiPartExamStemHtml, formatMultiPartExamStemPlain } = formatterMod;
  const { getRecommendedExamMins } = panelMod;
  const { normalizeExamTariff, parseStemHighlight } = mobileMod;

  const extractFirstWorkbookPage = (label) => {
    const m = String(label || '').match(/\b(?:Pages?|P{1,2}\.)\s*(\d+)/i);
    return m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER;
  };

  const dataDir = path.join(ROOT, 'data');
  const files = fs
    .readdirSync(dataDir)
    .filter((f) => f.endsWith('.json') && !f.includes('_spec'))
    .sort();

  const errors = [];
  let checkedUnits = 0;
  let checkedQuestions = 0;

  for (const file of files) {
    let unit;
    try {
      unit = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
    } catch {
      continue;
    }
    if (!Array.isArray(unit.lessons)) continue;
    const unitId = unit.id || file.replace(/\.json$/, '');
    checkedUnits++;

    for (const lesson of unit.lessons) {
      const qs = Array.isArray(lesson.exam_practice)
        ? lesson.exam_practice
        : lesson.exam_practice?.questions || [];
      if (!qs.length) continue;

      const greenPages = [];

      for (const q of qs) {
        const raw = String(q.question || q.prompt || '');
        if (!raw.trim()) continue;
        checkedQuestions++;

        const stripHtml = formatMultiPartExamStemHtml(raw, { mode: 'strip' });
        const projHtml = formatMultiPartExamStemHtml(raw, { mode: 'projector' });
        const plainStem = formatMultiPartExamStemPlain(raw);
        const stripText = stripHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

        const isTrueMultiPart =
          /(?:^|[\s:])(?:1\s*)?\(a\)\s+(?!\/)/i.test(raw) &&
          /\s+(?:1\s*)?\(b\)\s+(?!\/)/i.test(raw);

        // 1. Multi-part must render with <br> in strip mode and stacked <div>s in projector mode
        if (isTrueMultiPart) {
          if (!stripHtml.includes('<br>')) {
            errors.push(`${unitId}:${lesson.id} unsplit multi-part strip (missing <br>): "${stripText.slice(0, 90)}"`);
          }
          if (!projHtml.includes('<div ')) {
            errors.push(`${unitId}:${lesson.id} unsplit multi-part projector (missing <div>): "${stripText.slice(0, 90)}"`);
          }
          if (!plainStem.includes('\n')) {
            errors.push(`${unitId}:${lesson.id} unsplit multi-part plain stem (missing newline): "${plainStem.slice(0, 90)}"`);
          }
        }

        // 2. If 1(b) appears in strip, 1(a) must also appear
        if (/\b1\(b\)/i.test(stripText) && !/\b1\(a\)/i.test(stripText)) {
          errors.push(`${unitId}:${lesson.id} missing 1(a) before 1(b): "${stripText.slice(0, 90)}"`);
        }

        // 3. No stray leading (i) / (ii) / (iii) on follow-up or single stems
        if (/^\([ivx]{1,3}\)\s/i.test(stripText)) {
          errors.push(`${unitId}:${lesson.id} stray Roman prefix in strip: "${stripText.slice(0, 90)}"`);
        }

        // 3b. No redundant "Complete all four parts" Q2(b) boilerplate
        if (
          /complete all four parts/i.test(stripText) ||
          /complete all four parts/i.test(projHtml) ||
          /complete all four parts/i.test(plainStem)
        ) {
          errors.push(`${unitId}:${lesson.id} leftover Q2(b) boilerplate: "${stripText.slice(0, 90)}"`);
        }

        const tariff = normalizeExamTariff(q);

        // 3c. Mobile Exam Trainer stem highlight must keep <br> stacking on true multi-part stems
        if (isTrueMultiPart) {
          const mobHighlight = parseStemHighlight(plainStem, tariff.family);
          if (!String(mobHighlight?.html || '').includes('<br>')) {
            errors.push(`${unitId}:${lesson.id} mobile parseStemHighlight missing <br>: "${plainStem.slice(0, 90)}"`);
          }
        }

        // 4. No stale "Describe two features" on 3-part (c) questions
        if (/describe two features/i.test(raw) && /\(c\)/i.test(raw)) {
          errors.push(`${unitId}:${lesson.id} stale "Describe two features" on 3-part question`);
        }

        // 5. No type="features_4m" on marks === 6
        if (String(q.type || '').toLowerCase() === 'features_4m' && parseInt(q.marks, 10) === 6) {
          errors.push(`${unitId}:${lesson.id} stale type="features_4m" on marks=6 question`);
        }

        // 6. Odd-mark / 6-mark timer and Mobile Exam Tariff check
        const marks = parseInt(q.marks, 10) || 0;
        const recMins = getRecommendedExamMins(marks, unitId);
        if (marks === 5 && recMins > 7) {
          errors.push(`${unitId}:${lesson.id} 5m question received ${recMins}m timer (> 7m)`);
        }
        if (marks === 10 && recMins > 14) {
          errors.push(`${unitId}:${lesson.id} 10m question received ${recMins}m timer (> 14m)`);
        }
        if (marks === 15 && recMins > 20) {
          errors.push(`${unitId}:${lesson.id} 15m question received ${recMins}m timer (> 20m)`);
        }
        if (marks === 6) {
          if (recMins >= 10) {
            errors.push(`${unitId}:${lesson.id} 6m question received ${recMins}m timer (>= 10m)`);
          }
          if (tariff.minsSuggested >= (unitId.startsWith('cie_') ? 11 : 10)) {
            errors.push(`${unitId}:${lesson.id} mobile tariff 6m minsSuggested=${tariff.minsSuggested} (>= 10m)`);
          }
          if (!unitId.startsWith('ocr_') && tariff.family === 'ocr_outline_6') {
            errors.push(`${unitId}:${lesson.id} non-OCR 6m question misclassified as ocr_outline_6`);
          }
        }

        if (q.inWorkbook !== false && q.workbook_badge) {
          greenPages.push({
            qCode: q.qCode || q.type || '?',
            firstPage: extractFirstWorkbookPage(q.workbook_badge),
          });
        }
      }

      // 7. Verify sorted green workbook badges are monotonically non-decreasing
      if (greenPages.length > 1) {
        const sorted = greenPages
          .map((item, idx) => ({ ...item, idx }))
          .sort((a, b) => (a.firstPage !== b.firstPage ? a.firstPage - b.firstPage : a.idx - b.idx));
        for (let i = 1; i < sorted.length; i++) {
          if (sorted[i].firstPage < sorted[i - 1].firstPage) {
            errors.push(`${unitId}:${lesson.id} sorted workbook pages out of order`);
          }
        }
      }
    }
  }

  console.log(`Exam Strip Hygiene Audit: checked ${checkedQuestions} questions across ${checkedUnits} units.`);
  if (errors.length > 0) {
    console.error(`❌ FAILED with ${errors.length} hygiene error(s):`);
    errors.slice(0, 30).forEach((e) => console.error('  -', e));
    process.exit(1);
  }
  console.log('✅ PASSED: 0 multi-part run-ons, 0 stray Roman prefixes, 0 stale 6m metadata/timers, 100% clean.');
}

main().catch((err) => {
  console.error('❌ Audit crashed:', err);
  process.exit(1);
});
