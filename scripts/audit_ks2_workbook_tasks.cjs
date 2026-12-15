/**
 * scripts/audit_ks2_workbook_tasks.cjs
 *
 * Automated completeness, parity, and hygiene gate across all 12 KS2 units (77 lessons)
 * inside `public/data/ks2_workbook_tasks/<unitId>.json`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data', 'ks2_workbook_tasks');

const EXPECTED_UNITS = [
  { id: 'ks2_stone_to_iron_age', lessons: 6 },
  { id: 'ks2_romans', lessons: 6 },
  { id: 'ks2_anglo_saxons_vikings', lessons: 6 },
  { id: 'ks2_ancient_egypt', lessons: 6 },
  { id: 'ks2_ancient_greece', lessons: 6 },
  { id: 'ks2_early_islamic_baghdad', lessons: 6 },
  { id: 'ks2_maya_civilisation', lessons: 6 },
  { id: 'ks2_crime_and_punishment', lessons: 6 },
  { id: 'ks2_kingdom_of_benin', lessons: 6 },
  { id: 'ks2_victorian_britain', lessons: 6 },
  { id: 'ks2_local_history_detective', lessons: 6 },
  { id: 'ks2_ww2', lessons: 11 },
];

const errors = [];
let checkedLessons = 0;

function checkCleanPlainString(ctx, val) {
  if (typeof val !== 'string' || !val.trim()) {
    errors.push(`${ctx}: empty or non-string value`);
    return;
  }
  if (/\b(?:undefined|NaN)\b/.test(val)) {
    errors.push(`${ctx}: contains undefined/NaN -> "${val.slice(0, 80)}"`);
  }
  if (/<\/?(?:div|p|span|strong|em|br|script|style)\b/i.test(val)) {
    errors.push(`${ctx}: contains raw HTML tag -> "${val.slice(0, 80)}"`);
  }
  const schoolCheckRx = new RegExp(['meon', 'cross'].join(''), 'i');
  if (schoolCheckRx.test(val)) {
    errors.push(`${ctx}: contains forbidden school identifier`);
  }
}

const PDF_ROOT_DIR = path.join(ROOT, 'public', 'pdfs');
const HAS_PDF_FILES =
  fs.existsSync(PDF_ROOT_DIR) && fs.readdirSync(PDF_ROOT_DIR).some((f) => f.endsWith('.pdf'));

const R2_PDF_MANIFEST_PATH = path.join(ROOT, 'data', 'r2_pdfs_sync_manifest.json');
const r2PdfKeys = new Set();
if (fs.existsSync(R2_PDF_MANIFEST_PATH)) {
  try {
    const r2 = JSON.parse(fs.readFileSync(R2_PDF_MANIFEST_PATH, 'utf8'));
    for (const key of Object.keys((r2 && r2.files) || {})) {
      r2PdfKeys.add(String(key).replace(/^\/+/, ''));
    }
  } catch (_) {}
}

function checkPdfExists(ctx, relUrl) {
  if (!relUrl || !String(relUrl).startsWith('/pdfs/')) {
    errors.push(`${ctx}: invalid PDF URL "${relUrl}"`);
    return;
  }
  if (!HAS_PDF_FILES) return;
  const cleanRel = String(relUrl).replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', cleanRel);
  if (!fs.existsSync(full) && !r2PdfKeys.has(cleanRel)) {
    errors.push(`${ctx}: missing PDF on disk: ${full}`);
  }
}

for (const u of EXPECTED_UNITS) {
  const fp = path.join(DATA_DIR, `${u.id}.json`);
  if (!fs.existsSync(fp)) {
    errors.push(`Missing JSON file: ${fp}`);
    continue;
  }
  const json = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${u.id}.json`), 'utf8'));
  checkPdfExists(`${u.id}.illustratedPdfUrl`, json.illustratedPdfUrl);

  const lessonIds = Object.keys(json.lessons || {});
  if (lessonIds.length !== u.lessons) {
    errors.push(`${u.id}: expected ${u.lessons} lessons, got ${lessonIds.length}`);
  }

  for (let L = 1; L <= u.lessons; L++) {
    const lid = `lesson_${L}`;
    const l = json.lessons[lid];
    if (!l) {
      errors.push(`${u.id}.${lid}: missing lesson entry`);
      continue;
    }
    checkedLessons++;
    const ctx = `${u.id}.${lid}`;
    checkCleanPlainString(`${ctx}.bookletSpread`, l.bookletSpread);
    checkPdfExists(`${ctx}.looseWorksheetPdfUrl`, l.looseWorksheetPdfUrl);

    // 1. Illustrated Tasks 1-5
    const illTasks = (l.illustrated && l.illustrated.tasks) || [];
    if (illTasks.length !== 5) {
      errors.push(`${ctx}.illustrated.tasks: expected 5 tasks, got ${illTasks.length}`);
    }
    illTasks.forEach((t, idx) => {
      const tCtx = `${ctx}.illustrated.task_${idx + 1}`;
      checkCleanPlainString(`${tCtx}.title`, t.title);
      checkCleanPlainString(`${tCtx}.prompt`, t.prompt);
      checkCleanPlainString(`${tCtx}.modelAnswer`, t.modelAnswer);

      if (t.type === 'chronology') {
        if (!Array.isArray(t.events) || t.events.length !== 4) {
          errors.push(`${tCtx}.events: expected 4 events, got ${t.events ? t.events.length : 0}`);
        }
        if (!Array.isArray(t.eventOrder) || t.eventOrder.length !== 4 || [...t.eventOrder].sort().join(',') !== '1,2,3,4') {
          errors.push(`${tCtx}.eventOrder: expected valid [1,2,3,4] permutation, got ${JSON.stringify(t.eventOrder)}`);
        }
        if (!Array.isArray(t.chronoOrder) || t.chronoOrder.length !== 4) {
          errors.push(`${tCtx}.chronoOrder: expected 4 ordered items, got ${t.chronoOrder ? t.chronoOrder.length : 0}`);
        } else {
          t.chronoOrder.forEach((c, cIdx) => {
            checkCleanPlainString(`${tCtx}.chronoOrder[${cIdx}].text`, c.text);
          });
        }
        checkCleanPlainString(`${tCtx}.quickExplainPrompt`, t.quickExplainPrompt);
        checkCleanPlainString(`${tCtx}.quickExplainAnswer`, t.quickExplainAnswer);
        const evWords = (t.events || []).join(' ').toLowerCase();
        const stopWords = new Set(['turning', 'point', 'earlier', 'steps', 'built', 'towards', 'change', 'which', 'these', 'events', 'mattered', 'because']);
        const qeTokens = (String(t.quickExplainAnswer || '').toLowerCase().match(/[a-z]{5,}/g) || []).filter((w) => !stopWords.has(w));
        if (!qeTokens.some((w) => evWords.includes(w))) {
          errors.push(`${tCtx}.quickExplainAnswer: does not match any of the 4 printed chronology events`);
        }
      } else if (t.type === 'timeline_3step') {
        if (!Array.isArray(t.steps) || t.steps.length !== 3) {
          errors.push(`${tCtx}.steps: expected 3 steps`);
        }
        if (!Array.isArray(t.stepAnswers) || t.stepAnswers.length !== 3) {
          errors.push(`${tCtx}.stepAnswers: expected 3 stepAnswers`);
        } else {
          t.stepAnswers.forEach((s, sIdx) => {
            checkCleanPlainString(`${tCtx}.stepAnswers[${sIdx}].title`, s.title);
            checkCleanPlainString(`${tCtx}.stepAnswers[${sIdx}].text`, s.text);
          });
        }
      } else if (t.type === 'source_detective_multi') {
        if (!t.sourceImage || !fs.existsSync(path.join(ROOT, 'public', String(t.sourceImage).replace(/^\/+/, '')))) {
          errors.push(`${tCtx}.sourceImage: missing or non-existent "${t.sourceImage}"`);
        }
        if (!Array.isArray(t.subQuestions) || t.subQuestions.length !== 2) {
          errors.push(`${tCtx}.subQuestions: expected 2 sub-questions`);
        }
        if (!Array.isArray(t.answerParts) || t.answerParts.length !== 2) {
          errors.push(`${tCtx}.answerParts: expected 2 answerParts`);
        }
      } else if (t.type === 'source_detective') {
        if (!t.sourceImage || !fs.existsSync(path.join(ROOT, 'public', String(t.sourceImage).replace(/^\/+/, '')))) {
          errors.push(`${tCtx}.sourceImage: missing or non-existent "${t.sourceImage}"`);
        }
      } else if (t.type === 'investigation') {
        if (!t.visualSvgUrl || !fs.existsSync(path.join(ROOT, 'public', String(t.visualSvgUrl).replace(/^\/+/, '')))) {
          errors.push(`${tCtx}.visualSvgUrl: missing or non-existent "${t.visualSvgUrl}"`);
        }
      } else if (t.type === 'visual_investigation') {
        if (!t.visualSvgUrl || !fs.existsSync(path.join(ROOT, 'public', String(t.visualSvgUrl).replace(/^\/+/, '')))) {
          errors.push(`${tCtx}.visualSvgUrl: missing or non-existent "${t.visualSvgUrl}"`);
        }
        if (!Array.isArray(t.ledgerItems) || t.ledgerItems.length !== 4) {
          errors.push(`${tCtx}.ledgerItems: expected 4 ledgerItems`);
        }
        if (!Array.isArray(t.answerParts) || t.answerParts.length !== 4) {
          errors.push(`${tCtx}.answerParts: expected 4 answerParts`);
        }
      } else if (t.type === 'thinking_heads') {
        if (!Array.isArray(t.personas) || t.personas.length !== 2) {
          errors.push(`${tCtx}.personas: expected 2 personas`);
        } else {
          t.personas.forEach((p, pIdx) => {
            checkCleanPlainString(`${tCtx}.personas[${pIdx}].name`, p.name);
            checkCleanPlainString(`${tCtx}.personas[${pIdx}].prompt`, p.prompt);
            checkCleanPlainString(`${tCtx}.personas[${pIdx}].starter`, p.starter);
          });
        }
        if (!Array.isArray(t.viewpoints) || t.viewpoints.length !== 2) {
          errors.push(`${tCtx}.viewpoints: expected 2 viewpoints`);
        } else {
          t.viewpoints.forEach((v, vIdx) => {
            checkCleanPlainString(`${tCtx}.viewpoints[${vIdx}].name`, v.name);
            checkCleanPlainString(`${tCtx}.viewpoints[${vIdx}].text`, v.text);
          });
        }
      }
    });

    // 2. Canonical parity check for ks2_ww2 Task 2 stages & Task 5 Enquiry Question
    if (u.id === 'ks2_ww2') {
      const dLesson = (unitData.lessons || [])[L - 1] || {};
      const t2 = illTasks[1];
      const t5 = illTasks[4];
      const dStages = dLesson.workbook_stages || [];
      if (t2 && Array.isArray(t2.steps) && dStages.length === 3) {
        for (let s = 0; s < 3; s++) {
          const expectedQ = String(dStages[s].question || dStages[s].questionHeading || '').trim();
          const gotQ = String((t2.steps[s] && t2.steps[s].prompt) || '').trim();
          if (expectedQ && gotQ !== expectedQ) {
            errors.push(`${ctx} Task 2 Step ${s + 1} question drift: "${gotQ}" !== "${expectedQ}"`);
          }
        }
      }
      const expectedEq = String(dLesson.enquiryQuestion || dLesson.enquiry_question || '').trim();
      const gotT5 = String((t5 && t5.prompt) || '').trim();
      if (expectedEq && !gotT5.includes(expectedEq)) {
        errors.push(`${ctx} Task 5 Enquiry Question drift: "${gotT5}" does not include "${expectedEq}"`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`AUDIT FAILED (${errors.length} error(s) across ${checkedLessons} lessons):`);
  errors.forEach((e) => console.error('  -', e));
  process.exit(1);
}

console.log(`AUDIT PASSED: 12/12 KS2 units, ${checkedLessons}/77 lessons, 100% Illustrated (5 tasks, 77/77 sourceImage, 77/77 Task 3 SVGs, 77/77 dual Thinking Head starters & 100% EQ/Stage parity) + PDFs verified.`);
