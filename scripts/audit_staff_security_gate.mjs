#!/usr/bin/env node
/**
 * Automated Staff & Rankings Security Gate
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * Runs on pre-commit and CI to guarantee pupils can NEVER:
 * 1. See or trigger Rankings resets, deletes, PIN unlocks, or Stealth unmasking on any screen size.
 * 2. Forge staff API auth using a SHA-256 digest copied from client JS (`digest:...`).
 * 3. Trigger half-term resets or academic-year rollovers without explicit confirmation tokens.
 * 4. Bypass Chess Club teacher mode via `?role=teacher` or unguarded client reset handlers.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chessWorker from '../functions/api/chess_sync.js';
import { handleSchoolConfigRequest } from '../functions/api/school_config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function createMockKv() {
  const store = new Map();
  return {
    async get(k) {
      return store.has(k) ? store.get(k) : null;
    },
    async put(k, v) {
      store.set(k, String(v));
    },
    async delete(k) {
      store.delete(k);
    },
  };
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function runApiSecurityChecks() {
  const kv = createMockKv();
  const testPasskey = 'gate-test-teacher-passkey-2026';
  const testDigest = await sha256Hex(`hrh_staff_v1:${testPasskey.toLowerCase()}`);
  const knownDefaultDigest = 'cea62bd46e50344eeec9cca02019041921107f17ed1d4f269c5d50cd247d93c8';
  const env = {
    CHESS_SYNC_KV: kv,
    CHESS_TEACHER_PASSKEY: testPasskey,
    MASTER_ADMIN_DIGESTS: testDigest,
  };

  const postChess = (action, body = {}, passkeyHeader = '', customEnv = env) => {
    const headers = { 'Content-Type': 'application/json' };
    if (passkeyHeader) headers['x-teacher-passkey'] = passkeyHeader;
    return chessWorker.fetch(
      new Request(`https://historyrevisionhub.co.uk/api/chess_sync?action=${encodeURIComponent(action)}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ action, ...body }),
      }),
      customEnv,
      {},
    );
  };

  // 1. Every teacher/destructive action on chess_sync MUST reject unauthenticated requests with 401
  const protectedChessActions = [
    'verify_staff_passkey',
    'club_session_update',
    'club_activity_credit',
    'siege_clear',
    'recall_clear',
    'school_reset_pin',
    'school_delete_entry',
    'school_rename_entry',
    'school_chess_window',
    'school_new_term',
    'school_new_half_term',
    'school_promote_year',
    'school_refresh_podium_audio',
    'clear_join_requests',
    'clear_xp_claims',
  ];

  for (const act of protectedChessActions) {
    const res = await postChess(act, {
      confirmReset: 'RESET_HALF_TERM',
      confirmPromote: 'PROMOTE_ACADEMIC_YEAR',
      entryId: 'victim_1',
    });
    assert.equal(res.status, 401, `Unauthenticated POST action="${act}" must return 401 (got ${res.status})`);
  }

  // 1b. Public rankings & callsign write actions MUST be blocked (403) on default portal without staff passkey
  for (const pubAct of ['passport_claim', 'siege_submit', 'recall_submit', 'xp_claim', 'join_request']) {
    const res = await postChess(pubAct, { callsign: 'The Tudor Spymaster', claimPin: '1234' });
    assert.equal(res.status, 403, `Public POST action="${pubAct}" on default portal must return 403 (got ${res.status})`);
  }

  // Raw Chess ladder overwrite / intentional reset without auth MUST fail 401
  {
    const res = await chessWorker.fetch(
      new Request('https://historyrevisionhub.co.uk/api/chess_sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ players: [], matches: [], isIntentionalReset: true }),
      }),
      env,
      {},
    );
    assert.equal(res.status, 401, 'Unauthenticated Chess ladder overwrite must return 401');
  }

  // 2. Forged `digest:` headers (stolen from public client bundle) MUST return 401 on chess_sync
  {
    const resDefault = await postChess(
      'school_new_half_term',
      { confirmReset: 'RESET_HALF_TERM' },
      `digest:${knownDefaultDigest}`,
      { CHESS_SYNC_KV: kv },
    );
    assert.equal(resDefault.status, 401, 'Forged default digest: header MUST fail 401 on chess_sync');

    const resEnv = await postChess(
      'school_new_half_term',
      { confirmReset: 'RESET_HALF_TERM' },
      `digest:${testDigest}`,
    );
    assert.equal(resEnv.status, 401, 'Forged custom digest: header MUST fail 401 on chess_sync');
  }

  // 3. Half-term reset & academic-year promotion MUST require explicit confirmation tokens even with valid passkey
  {
    const resNoConfirm = await postChess('school_new_half_term', {}, testPasskey);
    assert.equal(resNoConfirm.status, 400, 'school_new_half_term without confirmReset must return 400');

    const resLegacyNoConfirm = await postChess('school_new_term', {}, testPasskey);
    assert.equal(resLegacyNoConfirm.status, 400, 'school_new_term without confirmReset must return 400');

    const resPromoteNoConfirm = await postChess('school_promote_year', {}, testPasskey);
    assert.equal(resPromoteNoConfirm.status, 400, 'school_promote_year without confirmPromote must return 400');
  }

  // 4. Legitimate server passkey verification & confirmed reset MUST succeed
  {
    const resVerify = await postChess('verify_staff_passkey', {}, testPasskey);
    assert.equal(resVerify.status, 200, 'verify_staff_passkey with real passkey must return 200');
    const verifyData = await resVerify.json();
    assert.equal(verifyData.verified, true);

    const resReset = await postChess('school_new_half_term', { confirmReset: 'RESET_HALF_TERM' }, testPasskey);
    assert.equal(resReset.status, 200, 'Confirmed school_new_half_term with real passkey must return 200');
    const resetData = await resReset.json();
    assert.equal(resetData.ok, true);
  }

  // 5. school_config API MUST reject unauthenticated calls and forged `digest:` headers, and never leak digests
  {
    for (const action of ['save_config', 'list_schools', 'create_school', 'delete_school']) {
      const unauthReq = new Request('https://historyrevisionhub.co.uk/api/school_config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, slug: 'default', patch: { gamesHubEnabled: false } }),
      });
      const unauthRes = await handleSchoolConfigRequest(unauthReq, env);
      assert.equal(unauthRes.status, 403, `Unauthenticated school_config "${action}" must return 403`);

      const forgedReq = new Request('https://historyrevisionhub.co.uk/api/school_config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Staff-Auth': `digest:${testDigest}`,
        },
        body: JSON.stringify({ action, slug: 'default', patch: { gamesHubEnabled: false } }),
      });
      const forgedRes = await handleSchoolConfigRequest(forgedReq, env);
      assert.equal(forgedRes.status, 403, `Forged digest: header on school_config "${action}" must return 403`);
    }

    const verifyReq = new Request('https://historyrevisionhub.co.uk/api/school_config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_staff', slug: 'default', staffKey: testPasskey }),
    });
    const verifyRes = await handleSchoolConfigRequest(verifyReq, env);
    assert.equal(verifyRes.status, 200);
    const verifyData = await verifyRes.json();
    assert.equal(verifyData.ok, true);
    assert.equal('digest' in verifyData, false, 'school_config verify_staff must never return raw digest');
  }
}

function runStaticSourceGuardrails() {
  const read = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

  // A. school_rankings.js: isStaffActive() MUST use hasVerifiedStaffSession(), NEVER staff-mode-active
  const rankingsSrc = read('src/engine/school_rankings.js');
  const isStaffMatch = rankingsSrc.match(/function\s+isStaffActive\s*\(\)\s*\{[\s\S]*?\n\}/);
  assert.ok(isStaffMatch, 'Could not locate isStaffActive() in src/engine/school_rankings.js');
  assert.ok(
    isStaffMatch[0].includes('hasVerifiedStaffSession()'),
    'src/engine/school_rankings.js isStaffActive() must check hasVerifiedStaffSession()',
  );
  assert.ok(
    !isStaffMatch[0].includes('staff-mode-active'),
    'src/engine/school_rankings.js isStaffActive() must NEVER rely on body.staff-mode-active',
  );

  // B. staff_auth.js: NEVER emit `digest:${...}` tokens or persist staff credentials in localStorage
  const staffAuthSrc = read('src/engine/staff_auth.js');
  assert.ok(
    !/(`digest:\$\{|['"]digest:['"]\s*\+)/.test(staffAuthSrc),
    'src/engine/staff_auth.js must NEVER emit `digest:` bearer headers',
  );
  assert.ok(
    !staffAuthSrc.includes('localStorage.setItem('),
    'src/engine/staff_auth.js must NEVER persist staff credentials in localStorage (use sessionStorage)',
  );

  // C. school_config.js (client): NEVER emit `digest:${...}` headers or persist staff digest in localStorage
  const schoolCfgClientSrc = read('src/engine/school_config.js');
  assert.ok(
    !/(`digest:\$\{|['"]digest:['"]\s*\+)/.test(schoolCfgClientSrc),
    'src/engine/school_config.js must NEVER emit `digest:` auth headers',
  );

  // D. chess_zone.js: NEVER allow `?role=teacher` bypass and guard resetClubDataToCleanSlate
  const chessZoneSrc = read('src/chess_zone.js');
  assert.ok(
    !/params\.get\(\s*['"]role['"]\s*\)\s*===\s*['"]teacher['"]/.test(chessZoneSrc),
    'src/chess_zone.js must NEVER grant teacher role via unauthenticated ?role=teacher URL param',
  );
  const resetFnMatch = chessZoneSrc.match(/window\.resetClubDataToCleanSlate\s*=\s*function\s*\(\)\s*\{[\s\S]{0,400}/);
  assert.ok(resetFnMatch, 'Could not locate window.resetClubDataToCleanSlate in src/chess_zone.js');
  assert.ok(
    resetFnMatch[0].includes('hasVerifiedStaffSession()'),
    'src/chess_zone.js resetClubDataToCleanSlate() must verify hasVerifiedStaffSession()',
  );
}

async function main() {
  await runApiSecurityChecks();
  runStaticSourceGuardrails();
  console.log('====================================================');
  console.log('🔒 STAFF & RANKINGS SECURITY GATE: 100% PASS');
  console.log('====================================================');
  console.log('✅ All 15 chess_sync admin/reset actions blocked without passkey (401)');
  console.log('✅ Forged client-bundle digest: tokens rejected on chess_sync (401) & school_config (403)');
  console.log('✅ Half-term reset & year rollover require explicit confirmation tokens (400 without)');
  console.log('✅ Desktop/Chromebook Rankings & Chess UI strictly gated on tab-only passkey session');
}

main().catch((err) => {
  console.error('❌ STAFF & RANKINGS SECURITY GATE FAILED:', err?.message || err);
  process.exit(1);
});
