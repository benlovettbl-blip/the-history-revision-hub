#!/usr/bin/env node
/**
 * Unit & Security Allowlist Tests for PECR 2026 Offline Save-Code Portability
 */

import assert from 'node:assert/strict';
import {
  PORTABLE_STORAGE_KEYS,
  collectPortableSnapshot,
  encodePortableSnapshot,
  decodePortableSnapshot,
  mergePortableSnapshot,
  summarizePortableSnapshot,
} from '../src/engine/device_privacy_portability.js';

function makeMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial).map(([k, v]) => [k, String(v)]));
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(String(k));
    },
    dump() {
      return Object.fromEntries(map.entries());
    },
  };
}

// 1. Strict allowlist excludes PII, staff auth, class rosters, and museum free-text notes
const sourceStorage = makeMockStorage({
  hh_pinned_units: JSON.stringify(['edexcel_medicine', 'great_war']),
  history_mastery: JSON.stringify({
    q1: { status: 'secured', leitnerBox: 3, timestamp: 1700000100, nextReview: 1700086500 },
    q2: { status: 'mastered', leitnerBox: 5, timestamp: 1700000200, nextReview: 1701000200 },
  }),
  history_bookmarks: JSON.stringify(['med_L1_1', 'gw_L2_3']),
  hh_gcse_spec_status_v1: JSON.stringify({
    'edexcel_medicine::KT1.1': 'verified_green',
    'edexcel_medicine::KT1.2': 'amber',
  }),
  hh_calibration_traps_v1: JSON.stringify([
    {
      id: 'trap_1',
      unitId: 'edexcel_medicine',
      q: 'What did Galen teach?',
      a: 'Theory of Opposites',
      caughtAt: 1700000300,
      dueAt: 1700605100,
    },
  ]),
  hh_unit_museum_v1: JSON.stringify({
    byUnit: {
      medieval_england: { runs: 2, unlockedIds: ['cut_halfpenny', 'tally_stick'] },
    },
    inspectedIds: ['cut_halfpenny'],
    notes: { cut_halfpenny: 'PRIVATE STUDENT NAME TEST DO NOT EXPORT' },
  }),
  sen_mode: 'true',
  reading_overlay: 'blue',
  // Forbidden keys that must NEVER enter a portable snapshot:
  hh_staff_session_passkey: 'SECRET_PASSKEY',
  history_staff_auth_digest: 'SECRET_DIGEST',
  hh_hw_class_roster_v1: JSON.stringify(['Alice Smith', 'Bob Jones']),
  hh_laptop_pupil_meta_v1: JSON.stringify({ name: 'Confidential Pupil' }),
  cover_recipient: 'teacher@example.com',
});

assert.equal(PORTABLE_STORAGE_KEYS.includes('hh_staff_session_passkey'), false);
assert.equal(PORTABLE_STORAGE_KEYS.includes('hh_hw_class_roster_v1'), false);

const snapshot = collectPortableSnapshot(sourceStorage);
const serializedSnap = JSON.stringify(snapshot);
assert.equal(serializedSnap.includes('SECRET_PASSKEY'), false);
assert.equal(serializedSnap.includes('Alice Smith'), false);
assert.equal(serializedSnap.includes('PRIVATE STUDENT NAME'), false);
assert.equal(serializedSnap.includes('teacher@example.com'), false);
assert.deepEqual(snapshot.p, ['edexcel_medicine', 'great_war']);
assert.equal(snapshot.u.bu.medieval_england.u.length, 2);

// 2. Round-trip compressed HRH1 encode/decode + URL fragment extraction
const encoded = await encodePortableSnapshot(snapshot);
assert.ok(encoded.startsWith('HRH1-') || encoded.startsWith('HRH0-'));

const decodedFromCode = await decodePortableSnapshot(encoded);
assert.equal(decodedFromCode.ok, true);
assert.deepEqual(decodedFromCode.snapshot, snapshot);

const decodedFromUrl = await decodePortableSnapshot(
  `https://historystep.co.uk/?unit=edexcel_medicine#state=${encoded}`,
);
assert.equal(decodedFromUrl.ok, true);
assert.equal(decodedFromUrl.summary.pinned, 2);
assert.equal(decodedFromUrl.summary.mastery, 2);
assert.equal(decodedFromUrl.summary.spec, 2);
assert.equal(decodedFromUrl.summary.museum, 2);

// 3. Legacy plain HRH0 fallback decoding
const plainToken = 'HRH0-' + Buffer.from(JSON.stringify(snapshot), 'utf8').toString('base64url');
const decodedPlain = await decodePortableSnapshot(plainToken);
assert.equal(decodedPlain.ok, true);
assert.deepEqual(decodedPlain.snapshot, snapshot);

// 4. Reject malformed codes safely
const bad = await decodePortableSnapshot('NOT_A_CODE_123');
assert.equal(bad.ok, false);
const badPayload = await decodePortableSnapshot('HRH0-' + Buffer.from('{"v":99}', 'utf8').toString('base64url'));
assert.equal(badPayload.ok, false);

// 5. Smart non-destructive merge preserves newer mastery, verified_green spec, and existing local notes
const targetStorage = makeMockStorage({
  hh_pinned_units: JSON.stringify(['weimar_nazi_germany']),
  history_mastery: JSON.stringify({
    q1: { status: 'mastered', leitnerBox: 5, timestamp: 1700000900, nextReview: 1702000000 },
  }),
  hh_gcse_spec_status_v1: JSON.stringify({
    'edexcel_medicine::KT1.2': 'verified_green',
  }),
  hh_unit_museum_v1: JSON.stringify({
    byUnit: { medieval_england: { runs: 1, unlockedIds: ['pilgrim_ampulla'] } },
    notes: { pilgrim_ampulla: 'Existing local placard' },
    inspectedIds: [],
    cloudIds: [],
  }),
});

const mergeRes = mergePortableSnapshot(decodedFromCode.snapshot, targetStorage);
assert.equal(mergeRes.ok, true);

const mergedPinned = JSON.parse(targetStorage.getItem('hh_pinned_units'));
assert.deepEqual(mergedPinned, ['weimar_nazi_germany', 'edexcel_medicine', 'great_war']);

const mergedMastery = JSON.parse(targetStorage.getItem('history_mastery'));
assert.equal(mergedMastery.q1.leitnerBox, 5); // Higher local box kept!
assert.equal(mergedMastery.q2.leitnerBox, 5); // Incoming box 5 added!

const mergedSpec = JSON.parse(targetStorage.getItem('hh_gcse_spec_status_v1'));
assert.equal(mergedSpec['edexcel_medicine::KT1.1'], 'verified_green');
assert.equal(mergedSpec['edexcel_medicine::KT1.2'], 'verified_green'); // Did NOT downgrade verified_green -> amber!

const mergedMuseum = JSON.parse(targetStorage.getItem('hh_unit_museum_v1'));
assert.deepEqual(mergedMuseum.byUnit.medieval_england.unlockedIds, [
  'pilgrim_ampulla',
  'cut_halfpenny',
  'tally_stick',
]);
assert.equal(mergedMuseum.notes.pilgrim_ampulla, 'Existing local placard');

const sum = summarizePortableSnapshot(snapshot);
assert.equal(sum.total, 2 + 2 + 2 + 1 + 2 + 2);

console.log('PASS: device_privacy_portability unit & security allowlist tests (all assertions green).');
