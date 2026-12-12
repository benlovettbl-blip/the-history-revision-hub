#!/usr/bin/env node
/**
 * scripts/audit_gcse_guided_revision.cjs
 *
 * Automated Cross-Unit Safety Gate for the 10-Minute GCSE Guided Revision Funnel.
 * Tests EVERY lesson across ALL 28 GCSE courses in `GCSE_EXAM_COURSES`:
 *   1. `pickRecommendedRevisionTopic` resolves cleanly with blank history
 *   2. `buildGuidedSessionPlanFromData(..., 'okay')` & `('test_me')` both produce
 *      5 valid recall questions whose `correctAnswer` is in `shuffledOptions`
 *   3. `recapStages.length >= 3` and `vocab.length >= 3` on every lesson
 *   4. Any lesson with exam questions produces a valid `examQuestion` with `tryIt.slots >= 1`
 *   5. Zero robotic `speechSynthesis` / `SpeechSynthesisUtterance` in guided revision modules
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

async function main() {
  const adapterMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'engine', 'mobile_exam_adapter.js')).href
  );
  const planMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'engine', 'gcse_guided_plan_builder.js')).href
  );
  const storeMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'gcse_revision_store.js')).href
  );

  const { GCSE_EXAM_COURSES, buildUnitExamDirectoryFromData } = adapterMod;
  const { buildGuidedSessionPlanFromData } = planMod;
  const { pickRecommendedRevisionTopic } = storeMod;

  const errors = [];

  // Static check: zero robotic browser TTS
  for (const rel of [
    'src/gcse_guided_revision.js',
    'src/gcse_revision_store.js',
    'src/engine/gcse_guided_plan_builder.js',
  ]) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (/speechSynthesis|SpeechSynthesisUtterance/i.test(src)) {
      errors.push(`${rel} references speechSynthesis or SpeechSynthesisUtterance`);
    }
  }

  let totalCourses = 0;
  let totalLessons = 0;

  for (const course of GCSE_EXAM_COURSES) {
    const unitPath = path.join(ROOT, 'data', `${course.id}.json`);
    if (!fs.existsSync(unitPath)) {
      errors.push(`Missing data/${course.id}.json`);
      continue;
    }

    const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
    const dir = buildUnitExamDirectoryFromData(course.id, unitData);
    totalCourses += 1;

    const rec = pickRecommendedRevisionTopic(course.id, dir, null);
    if (!rec || typeof rec.lessonIndex !== 'number') {
      errors.push(`${course.id}: pickRecommendedRevisionTopic failed`);
    }

    const lessons = unitData.lessons || [];
    for (let idx = 0; idx < lessons.length; idx++) {
      totalLessons += 1;
      for (const mode of ['okay', 'test_me']) {
        const plan = buildGuidedSessionPlanFromData(course.id, unitData, dir, idx, mode);
        if (!plan || plan.recallQuestions.length !== 5) {
          errors.push(
            `${course.id} L${idx} (${mode}): expected 5 recallQuestions, got ${plan?.recallQuestions?.length || 0}`,
          );
          continue;
        }
        for (const [qIdx, rq] of plan.recallQuestions.entries()) {
          if (!rq.question || !Array.isArray(rq.shuffledOptions) || rq.shuffledOptions.length < 2) {
            errors.push(`${course.id} L${idx} Q${qIdx} (${mode}): invalid options`);
          } else if (!rq.shuffledOptions.includes(rq.correctAnswer)) {
            errors.push(`${course.id} L${idx} Q${qIdx} (${mode}): correctAnswer not in options`);
          }
        }
        if (mode === 'okay') {
          if (plan.recapStages.length < 3) {
            errors.push(`${course.id} L${idx}: recapStages < 3 (${plan.recapStages.length})`);
          }
          if (plan.vocab.length < 3) {
            errors.push(`${course.id} L${idx}: vocab < 3 (${plan.vocab.length})`);
          }
          if ((dir.lessons[idx]?.questionCount || 0) > 0) {
            if (!plan.examQuestion || !plan.examQuestion.tryIt?.slots?.length) {
              errors.push(`${course.id} L${idx}: missing valid examQuestion despite questionCount > 0`);
            }
          }
        }
      }
    }
  }

  console.log(`\nGCSE Guided Revision Funnel Audit: checked ${totalLessons} lessons across ${totalCourses} courses.`);
  if (errors.length > 0) {
    console.error(`❌ FAILED with ${errors.length} error(s):`);
    errors.slice(0, 40).forEach((e) => console.error('  -', e));
    process.exit(1);
  }
  console.log('✅ PASSED: All GCSE lessons across all 28 courses produce valid 10-min guided sessions.');
}

main().catch((err) => {
  console.error('❌ Audit crashed:', err);
  process.exit(1);
});
