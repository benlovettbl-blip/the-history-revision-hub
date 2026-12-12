#!/usr/bin/env node
/**
 * scripts/audit_gcse_exam_trainer.cjs
 *
 * Cross-Unit Automated Safety Gate for the Simplified GCSE Exam Trainer.
 * Scans every GCSE course in `GCSE_EXAM_COURSES` via `buildUnitExamDirectoryFromData`
 * and asserts:
 *   1. Zero fabricated filler sentences (`reshaped the political and social`, etc.)
 *   2. Zero `dateFence` / `Outside (0m)` clutter or duplicated year tags
 *   3. Valid `tryIt` config (`slots >= 1`, `selfChecks >= 2`)
 *   4. Strict tariff matching: 2m features -> 2 slots; 4m follow-up -> 4 slots; Edexcel 12m causation -> 3 slots, zero conclusion
 *   5. Non-null `examinerCap` has 3 options with exactly 1 `isCorrect: true` and real lower-band text
 *   6. Every question has >= 1 `wagollSegments`
 *   7. Zero `speechSynthesis` / `SpeechSynthesisUtterance` in `src/mobile_exam_trainer.js`
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

const BANNED_FILLER_RX =
  /reshaped the political and social situation at the time|Therefore, this was a decisive turning point in|Specifically, key historical evidence from|demonstrates how rapidly events developed|Many people were affected at the time and events happened one after another/i;
const DUP_YEAR_RX = /\((c?\d{4}[–-]c?\d{2,4})\)\s*\(\1\)/i;

async function main() {
  const adapterMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'engine', 'mobile_exam_adapter.js')).href
  );
  const { GCSE_EXAM_COURSES, buildUnitExamDirectoryFromData } = adapterMod;

  const errors = [];
  const summaryRows = [];

  // Static check: zero robotic browser TTS in mobile_exam_trainer.js
  const trainerSource = fs.readFileSync(
    path.join(ROOT, 'src', 'mobile_exam_trainer.js'),
    'utf8',
  );
  if (/speechSynthesis|SpeechSynthesisUtterance/i.test(trainerSource)) {
    errors.push('src/mobile_exam_trainer.js still references speechSynthesis or SpeechSynthesisUtterance');
  }

  let totalCourses = 0;
  let totalQuestions = 0;
  let totalCaps = 0;

  for (const course of GCSE_EXAM_COURSES) {
    const unitPath = path.join(ROOT, 'data', `${course.id}.json`);
    if (!fs.existsSync(unitPath)) {
      errors.push(`Missing data file for GCSE course: data/${course.id}.json`);
      continue;
    }

    const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
    const dir = buildUnitExamDirectoryFromData(course.id, unitData);
    totalCourses += 1;

    if (!dir || dir.totalQuestions === 0) {
      errors.push(`${course.id}: 0 exam questions produced`);
      continue;
    }

    let unitCaps = 0;
    for (const q of dir.allQuestions) {
      totalQuestions += 1;

      const serialized = JSON.stringify({
        question: q.question,
        tryIt: q.tryIt,
        examinerCap: q.examinerCap,
        wagollSegments: q.wagollSegments,
        scopePill: q.scopePill,
      });

      if (BANNED_FILLER_RX.test(serialized)) {
        errors.push(`${course.id} (${q.id}): banned template filler detected`);
      }

      if (q.dateFence !== null && q.dateFence !== undefined) {
        errors.push(`${course.id} (${q.id}): non-null dateFence found`);
      }
      if (/Outside\s*\(0m\)/i.test(serialized) || DUP_YEAR_RX.test(serialized)) {
        errors.push(`${course.id} (${q.id}): date-fence/duplicate-year clutter found`);
      }

      if (!q.tryIt || !Array.isArray(q.tryIt.slots) || q.tryIt.slots.length < 1) {
        errors.push(`${course.id} (${q.id}): missing tryIt.slots`);
      }
      if (!q.tryIt || !Array.isArray(q.tryIt.selfChecks) || q.tryIt.selfChecks.length < 2) {
        errors.push(`${course.id} (${q.id}): tryIt.selfChecks has < 2 checks`);
      }

      if (q.family === 'features' && q.marks === 2 && q.tryIt?.slots?.length !== 2) {
        errors.push(`${course.id} (${q.id}): 2m features expected 2 slots, got ${q.tryIt?.slots?.length}`);
      }
      if (q.family === 'followup' && q.tryIt?.slots?.length !== 4) {
        errors.push(`${course.id} (${q.id}): 4m followup expected 4 slots, got ${q.tryIt?.slots?.length}`);
      }
      if (
        !course.id.startsWith('aqa_') &&
        !course.id.startsWith('ocr_') &&
        q.family === 'causation' &&
        q.marks === 12
      ) {
        if (q.tryIt?.slots?.length !== 3) {
          errors.push(`${course.id} (${q.id}): Edexcel 12m causation expected 3 slots, got ${q.tryIt?.slots?.length}`);
        }
        const slotCheckBlob = JSON.stringify({
          slots: q.tryIt?.slots,
          selfChecks: q.tryIt?.selfChecks,
        });
        if (/conclusion|verdict/i.test(slotCheckBlob)) {
          errors.push(`${course.id} (${q.id}): Edexcel 12m causation must not include conclusion/verdict slot or check`);
        }
      }

      if (q.examinerCap) {
        unitCaps += 1;
        totalCaps += 1;
        const opts = q.examinerCap.options || [];
        const correctCount = opts.filter((o) => o && o.isCorrect === true).length;
        if (opts.length !== 3 || correctCount !== 1) {
          errors.push(`${course.id} (${q.id}): examinerCap options invalid (len=${opts.length}, correct=${correctCount})`);
        }
        if (!q.examinerCap.studentTextHtml || q.examinerCap.studentTextHtml.length < 20) {
          errors.push(`${course.id} (${q.id}): examinerCap has empty studentTextHtml`);
        }
      }

      if (!Array.isArray(q.wagollSegments) || q.wagollSegments.length === 0) {
        errors.push(`${course.id} (${q.id}): empty wagollSegments`);
      }

      if (/\u2026|Study\s+Source\s+[A-E]\.\s+How\s+could\s+you\s+follow\s+up|\.\s+plus\s+one\s+specific/i.test(q.examinerTip || '')) {
        errors.push(`${course.id} (${q.id}): truncated/corrupt examinerTip detected: "${q.examinerTip}"`);
      }
    }

    summaryRows.push({
      unitId: course.id,
      questions: dir.totalQuestions,
      caps: unitCaps,
    });
  }

  console.log('\nGCSE Exam Trainer Cross-Unit Audit Summary:');
  console.log('-------------------------------------------');
  for (const r of summaryRows) {
    console.log(
      `  ${r.unitId.padEnd(26)} | ${String(r.questions).padStart(3)} Qs | ${String(r.caps).padStart(3)} Spot-the-Cap`,
    );
  }
  console.log('-------------------------------------------');
  console.log(`Total: ${totalCourses} courses, ${totalQuestions} questions, ${totalCaps} Spot-the-Cap cards.\n`);

  if (errors.length > 0) {
    console.error(`❌ FAILED with ${errors.length} error(s):`);
    errors.slice(0, 40).forEach((e) => console.error('  -', e));
    process.exit(1);
  }

  console.log('✅ PASSED: All GCSE courses are zero-invention, tariff-matched, and clutter-free.');
}

main().catch((err) => {
  console.error('❌ Audit crashed:', err);
  process.exit(1);
});
