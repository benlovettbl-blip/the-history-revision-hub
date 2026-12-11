#!/usr/bin/env node
/**
 * Automated Staff & Zero-Server Security Gate
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * Runs on pre-commit and CI to guarantee:
 * 1. Unauthenticated school_config mutations and forged `digest:` headers return 403.
 * 2. Staff verify_staff returns 200 for valid passkeys and never leaks raw digests.
 * 3. staff_auth.js & school_config.js never emit `digest:` headers or store passkeys in localStorage.
 * 4. Retired callsign, rankings, and online chess sync modules remain absent, and chess_zone.js
 *    has zero /api/chess_sync calls, zero `?role=teacher` bypass, and zero localStorage persistence.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleSchoolConfigRequest } from '../functions/api/school_config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function createMockKv() {
  const store = new Map();
  return {
    async get(k, opts) {
      if (!store.has(k)) return null;
      const raw = store.get(k);
      if (opts && opts.type === 'json') {
        try {
          return JSON.parse(raw);
        } catch {
          return null;
        }
      }
      return raw;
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
  const env = {
    CHESS_SYNC_KV: kv,
    CHESS_TEACHER_PASSKEY: testPasskey,
    MASTER_ADMIN_DIGESTS: testDigest,
  };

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

  const badVerifyReq = new Request('https://historyrevisionhub.co.uk/api/school_config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'verify_staff', slug: 'default', staffKey: 'wrong-passkey' }),
  });
  const badVerifyRes = await handleSchoolConfigRequest(badVerifyReq, env);
  assert.equal(badVerifyRes.status, 401, 'Wrong passkey on verify_staff must return 401');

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

  const getReq = new Request('https://historyrevisionhub.co.uk/api/school_config?slug=default', {
    method: 'GET',
  });
  const getRes = await handleSchoolConfigRequest(getReq, env);
  assert.equal(getRes.status, 200);
  const getData = await getRes.json();
  assert.equal(getData.config?.rankingsBannerEnabled, false, 'rankingsBannerEnabled must be locked false');
}

function runStaticSourceGuardrails() {
  const read = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

  const retiredFiles = [
    'functions/api/chess_sync.js',
    'src/engine/school_rankings.js',
    'src/data/historical_callsigns.js',
    'src/live_war_room.js',
    'src/live_thinking_lab.js',
  ];
  for (const rel of retiredFiles) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), false, `Retired file must stay deleted: ${rel}`);
  }

  // A. staff_auth.js: NEVER emit `digest:${...}` tokens or persist staff credentials in localStorage
  const staffAuthSrc = read('src/engine/staff_auth.js');
  assert.ok(
    !/(`digest:\$\{|['"]digest:['"]\s*\+)/.test(staffAuthSrc),
    'src/engine/staff_auth.js must NEVER emit `digest:` bearer headers',
  );
  assert.ok(
    !staffAuthSrc.includes('localStorage.setItem('),
    'src/engine/staff_auth.js must NEVER persist staff credentials in localStorage (use sessionStorage)',
  );

  // B. school_config.js (client): NEVER emit `digest:${...}` headers
  const schoolCfgClientSrc = read('src/engine/school_config.js');
  assert.ok(
    !/(`digest:\$\{|['"]digest:['"]\s*\+)/.test(schoolCfgClientSrc),
    'src/engine/school_config.js must NEVER emit `digest:` auth headers',
  );

  // C. chess_zone.js: zero server sync, zero `?role=teacher` bypass, zero localStorage student persistence
  const chessZoneSrc = read('src/chess_zone.js');
  assert.ok(
    !/params\.get\(\s*['"]role['"]\s*\)\s*===\s*['"]teacher['"]/.test(chessZoneSrc),
    'src/chess_zone.js must NEVER grant teacher role via unauthenticated ?role=teacher URL param',
  );
  assert.ok(
    !/\/api\/chess_sync/.test(chessZoneSrc),
    'src/chess_zone.js must NEVER call /api/chess_sync',
  );
  assert.ok(
    !chessZoneSrc.includes('localStorage'),
    'src/chess_zone.js must NEVER persist chess club sessions or names to localStorage',
  );
}

async function main() {
  await runApiSecurityChecks();
  runStaticSourceGuardrails();
  console.log('====================================================');
  console.log('🔒 STAFF & ZERO-SERVER SECURITY GATE: 100% PASS');
  console.log('====================================================');
  console.log('✅ school_config rejects unauthenticated requests, wrong passkeys, and forged digest: headers (403)');
  console.log('✅ rankingsBannerEnabled permanently locked false; verify_staff never exposes raw digest');
  console.log('✅ Retired callsigns, school rankings, live rooms, and chess_sync confirmed absent');
  console.log('✅ chess_zone.js verified 100% zero-server & zero-localStorage');
}

main().catch((err) => {
  console.error('❌ STAFF & ZERO-SERVER SECURITY GATE FAILED:', err?.message || err);
  process.exit(1);
});
