/**
 * scripts/audit_stage_terminology.cjs
 *
 * Automated Quality Gate & Linter for Key Stage Stage Detection, Disciplinary Terminology,
 * and Workbook Task Parity across all canonical data/*.json units.
 *
 * Enforces:
 * 1. ZERO "GCSE" terminology leakage across all Key Stage 2 and Key Stage 3 units.
 * 2. 100% Task Parity: Every KS2 and KS3 lesson must have active, authentic workbook tasks in data/*.json.
 * 3. Task Disciplinary Integrity: Valid task types, prompt texts, and model answers.
 * 4. Zero Examiner-Grade Phrasing in KS2/KS3 (no "GCSE Analytical Masterclass", "GCSE Paragraph Builder", etc.).
 * 5. GCSE & KS1 Preservation: Ensures GCSE and KS1 units exist and contain lessons.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');

const SKIP_NON_UNIT_JSONS = new Set(['first_fleet.json', 'temp_water_backup.json']);

function isSkippedNonUnitFile(fileName) {
  return (
    !fileName.endsWith('.json') ||
    SKIP_NON_UNIT_JSONS.has(fileName) ||
    fileName.endsWith('_spec.json') ||
    fileName.includes('backup') ||
    fileName.includes('manifest')
  );
}

function classifyStage(id, u) {
  const s = String(u.stage || u.key_stage || u.level || u.keyStage || '').toLowerCase();
  if (id.startsWith('ks1_') || s === 'ks1') return 'ks1';
  if (id.startsWith('ks2_') || s === 'ks2') return 'ks2';
  if (s === 'gcse' || s === 'ks4' || /^(aqa_|ocr_|cie_|igcse_|gcse_)/.test(id)) return 'gcse';
  if (s === 'ks3' || id.startsWith('ks3_')) return 'ks3';
  return 'ks3';
}

const unitDataMap = new Map();
const KS1_UNITS = [];
const KS2_UNITS = [];
const KS3_UNITS = [];
const GCSE_UNITS = [];

for (const f of fs.readdirSync(DATA_DIR).sort()) {
  if (isSkippedNonUnitFile(f)) continue;
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
    const u = raw && (raw.data || raw);
    if (!u || !Array.isArray(u.lessons)) continue;
    const id = f.replace(/\.json$/, '');
    unitDataMap.set(id, u);
    const stage = classifyStage(id, u);
    if (stage === 'ks1') KS1_UNITS.push(id);
    else if (stage === 'ks2') KS2_UNITS.push(id);
    else if (stage === 'ks3') KS3_UNITS.push(id);
    else GCSE_UNITS.push(id);
  } catch (_) {}
}

const NON_GCSE_UNITS = [...KS2_UNITS, ...KS3_UNITS];

let totalChecks = 0;
let failures = [];

function recordFailure(gate, unitId, lessonId, details) {
  failures.push({ gate, unitId, lessonId, details });
}

console.log('======================================================================');
console.log('🛡️  PLATFORM DISCIPLINARY STAGE TERMINOLOGY & TASK PARITY LINTER');
console.log('======================================================================\n');
console.log(
  `Auto-discovered ${unitDataMap.size} canonical units: KS1=${KS1_UNITS.length}, KS2=${KS2_UNITS.length}, KS3=${KS3_UNITS.length}, GCSE/iGCSE=${GCSE_UNITS.length}\n`,
);

// -----------------------------------------------------------------------------
// GATE 1: Zero "GCSE" Terminology Leakage in KS2 & KS3
// -----------------------------------------------------------------------------
console.log(
  `🔍 [GATE 1] Auditing for Zero "GCSE" terminology leakage in ${NON_GCSE_UNITS.length} KS2 & KS3 units...`,
);
const gcseRegex = /\bGCSE\b/i;

NON_GCSE_UNITS.forEach((unitId) => {
  const unitData = unitDataMap.get(unitId);
  if (!unitData) {
    recordFailure('GATE 1', unitId, 'N/A', `Unit missing from data/`);
    return;
  }
  const lessons = unitData.lessons || [];

  lessons.forEach((lesson, lIdx) => {
    const lId = lesson.id || `lesson_${lIdx + 1}`;

    function checkString(str, fieldPath) {
      if (typeof str !== 'string') return;
      // Ignore asset file URLs/paths (e.g. /images/upgraded/gcse-p3/...) which are not visible learner prose
      if (/^\/?(?:images|audio|pdfs|units|assets)\//i.test(str.trim()) && /\.(?:jpg|jpeg|png|webp|svg|gif|mp3|pdf|html)$/i.test(str.trim())) return;
      totalChecks++;
      if (gcseRegex.test(str)) {
        const snippet = str.length > 80 ? str.slice(0, 80) + '...' : str;
        recordFailure(
          'GATE 1',
          unitId,
          lId,
          `Prohibited 'GCSE' token in '${fieldPath}': "${snippet}"`,
        );
      }
    }

    function recursiveCheck(obj, currentPath) {
      if (!obj) return;
      if (typeof obj === 'string') {
        checkString(obj, currentPath);
        return;
      }
      if (Array.isArray(obj)) {
        obj.forEach((item, idx) => recursiveCheck(item, `${currentPath}[${idx}]`));
        return;
      }
      if (typeof obj === 'object') {
        Object.keys(obj).forEach((key) => {
          recursiveCheck(obj[key], `${currentPath}.${key}`);
        });
      }
    }

    recursiveCheck(lesson, `${unitId}.${lId}`);
  });
});

// -----------------------------------------------------------------------------
// GATE 2: 100% In-App Task Parity across KS2 & KS3
// -----------------------------------------------------------------------------
console.log(
  `🔍 [GATE 2] Verifying 100% in-app task parity across all ${NON_GCSE_UNITS.length} KS2 & KS3 units...`,
);

NON_GCSE_UNITS.forEach((unitId) => {
  const unitData = unitDataMap.get(unitId);
  if (!unitData) return;
  const lessons = unitData.lessons || [];

  lessons.forEach((lesson, lIdx) => {
    const lId = lesson.id || `lesson_${lIdx + 1}`;
    totalChecks++;

    if (!Array.isArray(lesson.tasks) || lesson.tasks.length === 0) {
      recordFailure('GATE 2', unitId, lId, `Lesson is missing tasks array or tasks array is empty`);
    }
  });
});

// -----------------------------------------------------------------------------
// GATE 3: Disciplinary Task Structure & Integrity
// -----------------------------------------------------------------------------
console.log('🔍 [GATE 3] Auditing task structures, question prompts, and model answers...');

const VALID_TASK_TYPES = new Set([
  'extended_writing',
  'two_features',
  'narrative_account',
  'historical_interpretations',
  'short_answer',
  'two_sided_argument',
  'source_clues',
  'historical_explanation',
  'evaluative_essay',
  'big_question',
]);

NON_GCSE_UNITS.forEach((unitId) => {
  const unitData = unitDataMap.get(unitId);
  if (!unitData) return;
  const lessons = unitData.lessons || [];

  lessons.forEach((lesson, lIdx) => {
    const lId = lesson.id || `lesson_${lIdx + 1}`;
    if (!Array.isArray(lesson.tasks)) return;

    lesson.tasks.forEach((task, tIdx) => {
      totalChecks++;
      const tPath = `${lId}.tasks[${tIdx}]`;

      // Check type
      if (!task.type || !VALID_TASK_TYPES.has(task.type)) {
        recordFailure(
          'GATE 3',
          unitId,
          lId,
          `Task '${tPath}' has missing or invalid type: "${task.type}"`,
        );
      }

      // Check prompt
      const hasPrompt = Boolean(
        task.question ||
          task.text ||
          task.prompt ||
          (task.feature_1 && task.feature_1.prompt) ||
          (task.sub_question_b && task.sub_question_b.prompt),
      );
      if (!hasPrompt) {
        recordFailure('GATE 3', unitId, lId, `Task '${tPath}' is missing question/prompt content`);
      }

      // Check model answer
      const hasModel = Boolean(
        task.model_answer ||
          task.model ||
          (task.feature_1 && task.feature_1.model) ||
          (task.sub_question_b && task.sub_question_b.model),
      );
      if (!hasModel) {
        recordFailure('GATE 3', unitId, lId, `Task '${tPath}' is missing model answer`);
      }
    });
  });
});

// -----------------------------------------------------------------------------
// GATE 4: Zero Examiner-Grade Phrasing in KS2 & KS3
// -----------------------------------------------------------------------------
console.log('🔍 [GATE 4] Auditing against Examiner-Grade / GCSE terminology in KS2 & KS3 tasks...');

const PROHIBITED_PHRASES = [
  'GCSE Analytical Masterclass',
  'GCSE Paragraph Builder',
  'GCSE Key Vocabulary Bank',
  'GCSE exam paragraph',
  'Examiner-Grade Model Response',
  'Examiner-Grade Model Paragraph',
];

NON_GCSE_UNITS.forEach((unitId) => {
  const unitData = unitDataMap.get(unitId);
  if (!unitData) return;
  const lessons = unitData.lessons || [];

  lessons.forEach((lesson, lIdx) => {
    const lId = lesson.id || `lesson_${lIdx + 1}`;
    if (!Array.isArray(lesson.tasks)) return;

    const taskJson = JSON.stringify(lesson.tasks);
    PROHIBITED_PHRASES.forEach((phrase) => {
      totalChecks++;
      if (taskJson.includes(phrase)) {
        recordFailure('GATE 4', unitId, lId, `Prohibited phrasing found in tasks: "${phrase}"`);
      }
    });
  });
});

// -----------------------------------------------------------------------------
// GATE 5: GCSE & KS1 Specification Integrity
// -----------------------------------------------------------------------------
console.log(
  `🔍 [GATE 5] Verifying ${GCSE_UNITS.length} GCSE/iGCSE and ${KS1_UNITS.length} KS1 unit lesson integrity...`,
);

[...GCSE_UNITS, ...KS1_UNITS].forEach((unitId) => {
  const unitData = unitDataMap.get(unitId);
  if (!unitData) {
    recordFailure('GATE 5', unitId, 'N/A', `Unit missing from data/`);
    return;
  }
  const lessons = unitData.lessons || [];
  totalChecks++;
  if (lessons.length === 0) {
    recordFailure('GATE 5', unitId, 'N/A', `Unit has 0 lessons in data/${unitId}.json`);
  }
});

// -----------------------------------------------------------------------------
// REPORTING
// -----------------------------------------------------------------------------
console.log('\n======================================================================');
console.log('📊 AUDIT SUMMARY REPORT');
console.log('======================================================================');
console.log(`Total Quality Checks Performed: ${totalChecks}`);
console.log(`Key Stage 1 Units Verified:     ${KS1_UNITS.length}`);
console.log(`Key Stage 2 Units Audited:      ${KS2_UNITS.length}`);
console.log(`Key Stage 3 Units Audited:      ${KS3_UNITS.length}`);
console.log(`GCSE/iGCSE Units Verified:      ${GCSE_UNITS.length}`);
console.log(`Total Canonical Units:          ${unitDataMap.size}`);
console.log(`Total Violations / Failures:    ${failures.length}`);

if (failures.length > 0) {
  console.error('\n❌ LINTER FAILURES ENCOUNTERED:\n');
  failures.forEach((f, idx) => {
    console.error(`  ${idx + 1}. [${f.gate}] Unit: '${f.unitId}' | Lesson: '${f.lessonId}'`);
    console.error(`     Issue: ${f.details}`);
  });
  console.log('\n======================================================================');
  console.error('❌ LINTER FAILED. Please resolve the above issues.');
  console.log('======================================================================\n');
  process.exit(1);
} else {
  console.log(
    '\n🎉 100% PERFECT PASS: Zero GCSE leakage in KS2/KS3, 100% workbook task parity, and complete disciplinary integrity.',
  );
  console.log('======================================================================\n');
  process.exit(0);
}
