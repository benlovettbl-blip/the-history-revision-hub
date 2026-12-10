#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CAUSAL_BRIDGE_ALL_GCSE_UNITS,
  CAUSAL_BRIDGE_PILOT_COURSES,
  buildCausalBridgeRounds,
  evaluateSequenceAttempt,
  evaluateBridgeChoice,
  evaluateStimulusChoice,
  buildModelNarrativeParagraph,
} from '../src/engine/causal_bridge_engine.js';
import { buildArcadePools } from '../src/arcade/arcade_data_adapter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TIMELINES_DIR = path.join(ROOT, 'data', 'timelines');

assert.equal(CAUSAL_BRIDGE_PILOT_COURSES.length, 6, 'Expected 6 pilot courses');
assert.equal(CAUSAL_BRIDGE_ALL_GCSE_UNITS.length, 28, 'Expected 28 GCSE courses');

let totalRounds = 0;

for (const unitMeta of CAUSAL_BRIDGE_ALL_GCSE_UNITS) {
  const fp = path.join(TIMELINES_DIR, `${unitMeta.unitId}.json`);
  assert.ok(fs.existsSync(fp), `Missing timeline JSON for ${unitMeta.unitId}`);
  const timelineJson = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const rounds = buildCausalBridgeRounds(timelineJson, { unitId: unitMeta.unitId });

  assert.ok(rounds.length >= 3, `${unitMeta.unitId}: expected >= 3 era rounds, got ${rounds.length}`);
  totalRounds += rounds.length;

  for (const round of rounds) {
    assert.equal(round.chain.length, 4, `${round.roundId}: expected 4-card chain`);
    assert.equal(round.movableCards.length, 2, `${round.roundId}: expected 2 movable cards`);
    assert.notEqual(
      round.movableCards[0].id,
      round.chain[1].id,
      `${round.roundId}: movableCards should not start pre-solved`,
    );
    assert.equal(round.bridges.length, 3, `${round.roundId}: expected 3 bridge challenges`);

    for (const b of round.bridges) {
      assert.equal(b.options.length, 3, `${round.roundId} b${b.bridgeIdx}: expected 3 options`);
      const kinds = new Set(b.options.map((o) => o.kind));
      assert.ok(kinds.has('correct'), `${round.roundId}: missing correct bridge option`);
      assert.ok(kinds.has('sequence_only'), `${round.roundId}: missing sequence_only distractor`);
      assert.ok(kinds.has('misplaced_link'), `${round.roundId}: missing misplaced_link distractor`);
      const seqOpt = b.options.find((o) => o.kind === 'sequence_only');
      assert.ok(
        !/as the next event in the unit|on the timeline/i.test(seqOpt.text),
        `${round.roundId} b${b.bridgeIdx}: sequence distractor still has meta-text: ${seqOpt.text}`,
      );
      const texts = new Set(b.options.map((o) => o.text));
      assert.equal(texts.size, 3, `${round.roundId} b${b.bridgeIdx}: bridge options must be distinct`);
    }

    if (round.examChain.length === 5) {
      assert.equal(round.examMovableCards.length, 3, `${round.roundId}: expected 3 examMovableCards`);
      assert.notEqual(
        round.examMovableCards[0].id,
        round.examChain[1].id,
        `${round.roundId}: Rung 3 cards must not start pre-solved`,
      );
    }

    assert.equal(round.stimulusChallenge.cards.length, 3, `${round.roundId}: expected 3 stimulus tray cards`);
    const stimKinds = new Set(round.stimulusChallenge.cards.map((c) => c.kind));
    assert.ok(stimKinds.has('valid_bridge'), `${round.roundId}: missing valid_bridge card`);
    assert.ok(stimKinds.has('out_of_range'), `${round.roundId}: missing out_of_range card`);
    assert.ok(stimKinds.has('off_focus'), `${round.roundId}: missing off_focus card`);
  }
}

// Verify same-era misplaced mechanism distractors & 5-card Rung 3 Exam Mode on Cold War KT1
const coldWarJson = JSON.parse(fs.readFileSync(path.join(TIMELINES_DIR, 'gcse_cold_war.json'), 'utf8'));
const cwRounds = buildCausalBridgeRounds(coldWarJson, { unitId: 'gcse_cold_war' });
const cwKt1 = cwRounds[0];
assert.equal(cwKt1.examChain.length, 5, 'Cold War KT1 should have 5-card Rung 3 examChain');
const cwMisplaced = cwKt1.bridges[0].options.find((o) => o.kind === 'misplaced_link');
assert.equal(
  cwMisplaced.originEraTitle,
  cwKt1.eraTitle,
  `Expected same-era misplaced distractor in Cold War KT1, got ${cwMisplaced.originEraTitle}`,
);
const badExamSeq = evaluateSequenceAttempt(
  cwKt1,
  cwKt1.examMovableCards.map((m) => m.id),
  { rung: 3 },
);
assert.equal(badExamSeq.ok, false);
assert.equal(badExamSeq.errorClass, 'chronological_inversion');
const goodExamSeq = evaluateSequenceAttempt(
  cwKt1,
  [cwKt1.examChain[1].id, cwKt1.examChain[2].id, cwKt1.examChain[3].id],
  { rung: 3 },
);
assert.equal(goodExamSeq.ok, true);

// Verify Claim -> Complicate evaluators + Era-Scoped Weimar Reflective Study Mode
const weimarJson = JSON.parse(fs.readFileSync(path.join(TIMELINES_DIR, 'weimar_nazi_germany.json'), 'utf8'));
const weimarRounds = buildCausalBridgeRounds(weimarJson, { unitId: 'weimar_nazi_germany' });
const w0 = weimarRounds[0];
const w2 = weimarRounds[2];
assert.equal(w0.sensitivityTier, 'atrocity');
assert.equal(w0.isReflective, true);
assert.deepEqual(
  w0.verbSet.map((v) => v.id),
  ['triggered', 'enabled', 'destabilised'],
);
assert.deepEqual(
  w2.verbSet.map((v) => v.id),
  ['enabled', 'radicalised', 'institutionalised'],
);

const badSeq = evaluateSequenceAttempt(w0, [w0.chain[2].id, w0.chain[1].id]);
assert.equal(badSeq.ok, false);
assert.equal(badSeq.errorClass, 'chronological_inversion');

const goodSeq = evaluateSequenceAttempt(w0, [w0.chain[1].id, w0.chain[2].id]);
assert.equal(goodSeq.ok, true);

const seqOnlyCheck = evaluateBridgeChoice(w0, 0, 'seq');
assert.equal(seqOnlyCheck.ok, false);
assert.equal(seqOnlyCheck.errorClass, 'sequence_not_causation');

const misplacedCheck = evaluateBridgeChoice(w0, 0, 'misplaced');
assert.equal(misplacedCheck.ok, false);
assert.equal(misplacedCheck.errorClass, 'misplaced_mechanism');

const okBridge = evaluateBridgeChoice(w0, 0, 'correct');
assert.equal(okBridge.ok, true);

const outRangeCard = w0.stimulusChallenge.cards.find((c) => c.kind === 'out_of_range');
const outRangeRes = evaluateStimulusChoice(w0, outRangeCard.id);
assert.equal(outRangeRes.ok, false);
assert.equal(outRangeRes.errorClass, 'period_boundary_breach');

const offFocusCard = w0.stimulusChallenge.cards.find((c) => c.kind === 'off_focus');
const offFocusRes = evaluateStimulusChoice(w0, offFocusCard.id);
assert.equal(offFocusRes.ok, false);
assert.equal(offFocusRes.errorClass, 'off_focus_knowledge_dump');

const validStimRes = evaluateStimulusChoice(w0, w0.stimulusChallenge.targetId);
assert.equal(validStimRes.ok, true);

const narrative = buildModelNarrativeParagraph(w2, { 0: 'enabled', 1: 'radicalised', 2: 'institutionalised' });
assert.equal(narrative.length, 3);
assert.ok(narrative[0].connectorText.includes('enabled'));
assert.ok(!narrative[2].connectorText.includes('where pR'));

// Verify Arcade Adapter consumes curated timeline sidecars cleanly
for (const pilotId of ['gcse_cold_war', 'american_west', 'weimar_nazi_germany']) {
  const tl = JSON.parse(fs.readFileSync(path.join(TIMELINES_DIR, `${pilotId}.json`), 'utf8'));
  const unitDataPath = path.join(ROOT, 'data', `${pilotId}.json`);
  const unitData = fs.existsSync(unitDataPath)
    ? JSON.parse(fs.readFileSync(unitDataPath, 'utf8'))
    : { lessons: [] };
  const pools = buildArcadePools(unitData, pilotId, 'all', { curatedTimeline: tl });
  assert.ok(pools.timelineEras.length >= 3, `${pilotId}: expected >= 3 timelineEras`);
  assert.ok(pools.timelinePool.some((m) => m.isCuratedTimeline), `${pilotId}: expected curated items`);
  assert.ok(pools.timelinePool.some((m) => Boolean(m.bridgeToNext)), `${pilotId}: expected bridgeToNext`);
  const years = pools.timelinePool.map((m) => m.baseYear);
  assert.equal(new Set(years).size, years.length, `${pilotId}: duplicate baseYear in timelinePool`);
}

console.log(`✅ Causal Bridge Engine & Arcade Curated Timeline Tests Passed (${CAUSAL_BRIDGE_ALL_GCSE_UNITS.length} GCSE courses, ${totalRounds} era rounds).`);
