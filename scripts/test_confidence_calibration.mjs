#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Mock localStorage in Node BEFORE importing modules that use it
const store = new Map();
globalThis.localStorage = {
  getItem(k) {
    return store.has(k) ? store.get(k) : null;
  },
  setItem(k, v) {
    store.set(k, String(v));
  },
  removeItem(k) {
    store.delete(k);
  },
  clear() {
    store.clear();
  },
};

const {
  TRAPS_STORAGE_KEY,
  TRAP_RESURFACE_MS,
  MAX_STORED_TRAPS,
  getCalibrationCopy,
  isCalibrationEnabled,
  setCalibrationEnabled,
  classifyCalibrationOutcome,
  createCalibrationSession,
  recordCaughtTrap,
  resolveCaughtTrap,
  getDueTraps,
  getAllCaughtTraps,
  loadRawTrapStore,
  saveRawTrapStore,
  renderConfidenceBarHTML,
  renderCalibrationFeedbackHTML,
  renderCalibrationMirrorHTML,
} = await import('../src/engine/confidence_calibration.js');

const { state } = await import('../src/state.js');
const { updateLeitnerBox, recordQuestionResult } = await import('../src/storage.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// 1. Test toggle persistence
assert.equal(isCalibrationEnabled(), true, 'Calibration should default to enabled');
setCalibrationEnabled(false);
assert.equal(isCalibrationEnabled(), false, 'Calibration toggle should persist false');
setCalibrationEnabled(true);
assert.equal(isCalibrationEnabled(), true, 'Calibration toggle should persist true');

// 2. Test all 6 (confidence, isCorrect) outcomes in Standard and KS2 modes
const expectedBuckets = [
  ['certain', true, 'solid', 'emerald'],
  ['fairly_sure', true, 'solid', 'emerald'],
  ['guessing', true, 'lucky', 'sky'],
  ['certain', false, 'trap', 'trap'],
  ['fairly_sure', false, 'learn', 'slate'],
  ['guessing', false, 'learn', 'slate'],
];

for (const isKs2 of [false, true]) {
  for (const [conf, isCorrect, expBucket, expTone] of expectedBuckets) {
    const out = classifyCalibrationOutcome(conf, isCorrect, isKs2);
    assert.equal(out.bucket, expBucket, `Expected ${conf}+${isCorrect} -> ${expBucket}`);
    assert.equal(out.tone, expTone, `Expected ${conf}+${isCorrect} tone -> ${expTone}`);
    assert.ok(out.title && out.subtext, 'Outcome must have non-empty title and subtext');
  }
}

// 3. Test KS2 jargon ban
const ks2Copy = JSON.stringify(getCalibrationCopy(true));
assert.ok(
  !/metacognitive|weak spots|exam/i.test(ks2Copy),
  `KS2 calibration copy must not contain secondary/exam jargon: ${ks2Copy}`,
);

// 4. Test Guessing + Right anti-fluency in storage.js
localStorage.clear();
state.mastery = {};
state.weakSpots = {};

const qGuessRight = {
  id: 'edexcel_medicine__l1__guess1',
  q: 'Who developed penicillin?',
  a: 'Alexander Fleming',
  options: ['Alexander Fleming', 'Edward Jenner', 'Louis Pasteur', 'Robert Koch'],
  source: 'Lesson 1',
  explanation: 'Fleming discovered penicillin mould in 1928.',
};

recordQuestionResult(qGuessRight.id, false, qGuessRight, 'edexcel_medicine', {
  confidence: 'fairly_sure',
});
assert.equal(state.mastery[qGuessRight.id].leitnerBox, 1);
assert.equal(state.weakSpots[qGuessRight.id].tier, 'red');

// Guessing + Right must NOT promote above Box 1 or graduate weak spot
recordQuestionResult(qGuessRight.id, true, qGuessRight, 'edexcel_medicine', {
  confidence: 'guessing',
});
assert.equal(
  state.mastery[qGuessRight.id].leitnerBox,
  1,
  'Guessing + Right must keep Leitner at Box 1',
);
assert.equal(
  state.weakSpots[qGuessRight.id]?.tier,
  'red',
  'Guessing + Right must not promote weak spot tier',
);

// Certain + Right DOES promote Leitner Box and weak spot
recordQuestionResult(qGuessRight.id, true, qGuessRight, 'edexcel_medicine', {
  confidence: 'certain',
});
assert.equal(
  state.mastery[qGuessRight.id].leitnerBox,
  2,
  'Certain + Right should promote Leitner to Box 2',
);
assert.equal(
  state.weakSpots[qGuessRight.id]?.tier,
  'amber',
  'Certain + Right should promote weak spot to amber',
);

// Direct updateLeitnerBox with Guessing + Right at Box 1 stays at Box 1
updateLeitnerBox('fresh_guess_q', true, { confidence: 'guessing' });
assert.equal(state.mastery['fresh_guess_q'].leitnerBox, 1);

// 5. Test 7-day Caught Trap Queue (record, dueAt, cap at 50, resolve)
localStorage.clear();
const t0 = 1_700_000_000_000;
const saved = recordCaughtTrap(
  {
    id: 'trap_1',
    unitId: 'weimar_nazi_germany',
    q: 'In what year did the Wall Street Crash occur?',
    a: '1929',
    options: ['1923', '1929', '1933', '1935'],
    source: 'KT2',
    explanation: 'The New York stock market crashed in October 1929.',
    wrongChoice: '1923',
  },
  t0,
);
assert.equal(saved.dueAt, t0 + TRAP_RESURFACE_MS, 'dueAt must be caughtAt + 7 days');
assert.equal(getDueTraps('weimar_nazi_germany', t0 + 1000).length, 0, 'Not due immediately');
assert.equal(
  getDueTraps('weimar_nazi_germany', t0 + TRAP_RESURFACE_MS).length,
  1,
  'Due after 7 days',
);

// Cap at 50 entries
for (let i = 0; i < 60; i++) {
  recordCaughtTrap(
    {
      id: `cap_trap_${i}`,
      unitId: 'eee',
      q: `Question ${i}`,
      a: `Answer ${i}`,
      wrongChoice: 'Wrong',
    },
    t0 + i * 1000,
  );
}
assert.equal(loadRawTrapStore().length, MAX_STORED_TRAPS, 'Trap store must cap at 50');

// Resolve trap
const oldestSurviving = loadRawTrapStore()[0].id;
assert.equal(resolveCaughtTrap(oldestSurviving), true);
assert.equal(loadRawTrapStore().length, MAX_STORED_TRAPS - 1);

// Re-save sanitized store
saveRawTrapStore([{ id: 'x', q: 'Q', a: 'A' }, { invalid: true }]);
assert.equal(getAllCaughtTraps().length, 1);

// 6. Test Calibration Session & HTML renderers
localStorage.clear();
const session = createCalibrationSession(false);
session.record({
  id: 'q1',
  unitId: 'eee',
  q: 'When did Elizabeth I become Queen?',
  a: '1558',
  options: ['1553', '1558', '1568', '1588'],
  chosen: '1558',
  confidence: 'certain',
  isCorrect: true,
});
const trapOutcome = session.record({
  id: 'q2',
  unitId: 'eee',
  q: 'Which Papal Bull excommunicated Elizabeth I in 1570?',
  a: 'Regnans in Excelsis',
  options: ['Regnans in Excelsis', 'Act of Uniformity', 'Treaty of Nonsuch', 'Bond of Association'],
  chosen: 'Act of Uniformity',
  confidence: 'certain',
  isCorrect: false,
});
session.record({
  id: 'q3',
  unitId: 'eee',
  q: 'Who led the 1588 Spanish Armada?',
  a: 'Duke of Medina Sidonia',
  options: ['Duke of Medina Sidonia', 'Duke of Parma', 'King Philip II', 'Sir Francis Drake'],
  chosen: 'Duke of Medina Sidonia',
  confidence: 'guessing',
  isCorrect: true,
});

const summary = session.getSummary();
assert.deepEqual(summary.counts, { solid: 1, lucky: 1, trap: 1, learn: 0 });
assert.equal(session.getTrapPracticeItems().length, 2, 'Traps first, then lucky hits');
assert.equal(session.getTrapPracticeItems()[0].id, 'q2', 'Caught trap prioritised first');

const idleHtml = renderConfidenceBarHTML({ isKs2: false, hasSelection: false });
assert.ok(idleHtml.includes('is-idle') && idleHtml.includes('Pick an answer above'));

const readyHtml = renderConfidenceBarHTML({ isKs2: true, hasSelection: true });
assert.ok(
  readyHtml.includes('Having a Guess') &&
    readyHtml.includes('Pretty Sure') &&
    readyHtml.includes('Definitely!'),
);

const fbHtml = renderCalibrationFeedbackHTML({
  outcome: trapOutcome,
  chosen: 'Act of Uniformity',
  correctAnswer: 'Regnans in Excelsis',
  explanation: 'Issued by Pope Pius V in 1570.',
});
assert.ok(fbHtml.includes('High-Confidence Trap Caught') && fbHtml.includes('Act of Uniformity'));

const mirrorHtml = renderCalibrationMirrorHTML({
  summary,
  isKs2: false,
  trapReplayBtnId: 'btn-traps',
});
assert.ok(mirrorHtml.includes('Calibration Mirror') && mirrorHtml.includes('Practise Traps &amp; Lucky (2)'));

// 7. Zero fetch / XMLHttpRequest in confidence_calibration.js
const calSource = fs.readFileSync(
  path.join(ROOT, 'src', 'engine', 'confidence_calibration.js'),
  'utf8',
);
assert.ok(
  !/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/.test(calSource),
  'confidence_calibration.js must never perform network calls',
);

console.log('✅ test_confidence_calibration.mjs: ALL ASSERTIONS PASSED');
