#!/usr/bin/env node
/**
 * scripts/apply_mcq_distractor_patch.cjs
 *
 * Safely replaces ONLY the 3 distractor options on matched MCQs inside
 * `data/<unitId>.json`, keeping `question`, `answer`, `explanation`,
 * `narrative_blocks`, and `sources` 100% verbatim ($0.00 TTS).
 *
 * Patch JSON schema:
 *   [
 *     {
 *       "lessonId": "lesson_1",
 *       "question": "Exact question text...",
 *       "distractors": ["Plausible A", "Plausible B", "Plausible C"]
 *     }
 *   ]
 *
 * Usage:
 *   node scripts/apply_mcq_distractor_patch.cjs <unitId> <patchJsonPath>
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const [unitId, patchPathArg] = process.argv.slice(2);

if (!unitId || !patchPathArg) {
  console.error('Usage: node scripts/apply_mcq_distractor_patch.cjs <unitId> <patchJsonPath>');
  process.exit(2);
}

const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
const patchPath = path.isAbsolute(patchPathArg) ? patchPathArg : path.join(ROOT, patchPathArg);

if (!fs.existsSync(dataPath)) {
  console.error(`Missing unit data file: ${dataPath}`);
  process.exit(1);
}
if (!fs.existsSync(patchPath)) {
  console.error(`Missing patch file: ${patchPath}`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const patches = JSON.parse(fs.readFileSync(patchPath, 'utf8'));
if (!Array.isArray(patches) || patches.length === 0) {
  console.error('Patch file must be a non-empty JSON array.');
  process.exit(1);
}

const lessonMap = new Map((data.lessons || []).map((l) => [l.id, l]));
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

let applied = 0;
const errors = [];

for (let idx = 0; idx < patches.length; idx++) {
  const p = patches[idx];
  const lesson = lessonMap.get(p.lessonId);
  if (!lesson) {
    errors.push(`Patch[${idx}]: unknown lessonId "${p.lessonId}"`);
    continue;
  }
  const qObj = (lesson.quiz || []).find((q) => norm(q.question || q.q) === norm(p.question));
  if (!qObj) {
    errors.push(`Patch[${idx}] (${p.lessonId}): question not found: "${String(p.question).slice(0, 70)}"`);
    continue;
  }
  const opts = Array.isArray(qObj.options) ? qObj.options.map((o) => String(o ?? '').trim()) : [];
  if (typeof qObj.correct === 'number' && typeof qObj.answer === 'string') {
    if (opts[qObj.correct] === undefined || norm(opts[qObj.correct]) !== norm(qObj.answer)) {
      errors.push(`Patch[${idx}] (${p.lessonId}): correct-index (${qObj.correct} -> "${opts[qObj.correct]}") disagrees with answer string "${qObj.answer}"`);
      continue;
    }
  }
  let ansIdx = -1;
  if (typeof qObj.correct === 'number' && qObj.correct >= 0 && qObj.correct < opts.length) ansIdx = qObj.correct;
  else if (typeof qObj.answer === 'number' && qObj.answer >= 0 && qObj.answer < opts.length) ansIdx = qObj.answer;
  else if (typeof qObj.answer === 'string') {
    ansIdx = opts.findIndex((o) => norm(o) === norm(qObj.answer));
  }
  if (ansIdx < 0) {
    errors.push(`Patch[${idx}] (${p.lessonId}): could not resolve existing correct answer index`);
    continue;
  }
  const correctText = opts[ansIdx];

  if (!Array.isArray(p.distractors) || p.distractors.length !== 3) {
    errors.push(`Patch[${idx}] (${p.lessonId}): distractors must be an array of exactly 3 strings`);
    continue;
  }
  const newD = p.distractors.map((d) => String(d ?? '').trim());
  if (newD.some((d) => !d)) {
    errors.push(`Patch[${idx}] (${p.lessonId}): empty distractor string`);
    continue;
  }
  const uniq = new Set([norm(correctText), ...newD.map(norm)]);
  if (uniq.size !== 4) {
    errors.push(`Patch[${idx}] (${p.lessonId}): duplicate option or distractor matches correct answer "${correctText}"`);
    continue;
  }

  // Replace ONLY the 3 non-correct positions, keeping correct answer at ansIdx untouched
  const nextOpts = [...opts];
  let di = 0;
  for (let i = 0; i < nextOpts.length; i++) {
    if (i === ansIdx) continue;
    nextOpts[i] = newD[di++];
  }
  qObj.options = nextOpts;
  applied++;
}

if (errors.length > 0) {
  console.error(`❌ Patch validation FAILED (${errors.length} error(s)) — no file written:`);
  errors.slice(0, 20).forEach((e) => console.error(`   - ${e}`));
  process.exit(1);
}

// Keep formatting clean (2-space indented JSON with trailing newline)
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`✅ Applied ${applied}/${patches.length} distractor patches to data/${unitId}.json (0 questions/answers/prose changed).`);

// Run strict psychometric gate immediately
execFileSync('node', [path.join(ROOT, 'scripts', 'audit_quiz_distractor_lengths.cjs'), `--unit=${unitId}`, '--strict'], {
  stdio: 'inherit',
  cwd: ROOT,
});
