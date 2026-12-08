#!/usr/bin/env node
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/lab_feedback.js';

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function main() {
  const testPasskey = 'test-lab-staff-passkey-2026';
  const testDigest = await sha256Hex(`hrh_staff_v1:${testPasskey.toLowerCase()}`);
  const env = {
    MASTER_ADMIN_DIGESTS: testDigest,
  };

  // 1. Public GET returns aggregate counts without verdict breakdown
  {
    const res = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback', { method: 'GET' }),
      env,
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.equal(typeof json.totalSignals, 'number');
    assert.equal(json.byLabVerdict, undefined, 'Public GET must not leak verdict breakdown');
  }

  // 2. POST feedback + POST votes (new & legacy proposal IDs) + invalid field rejection
  {
    const fbRes = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'feedback',
          labId: 'historians-cut',
          caseId: 'demo_case_1',
          verdict: 'works_well',
          tags: ['strong_historical_thinking', 'authentic_sources'],
          role: 'teacher',
          viewportClass: 'desktop',
        }),
      }),
      env,
    });
    assert.equal(fbRes.status, 200);
    assert.equal((await fbRes.json()).ok, true);

    const voteNewRes = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vote',
          proposalId: 'examiner_marking_bench',
        }),
      }),
      env,
    });
    assert.equal(voteNewRes.status, 200);
    assert.equal((await voteNewRes.json()).votes.examiner_marking_bench, 1);

    const voteLegacyRes = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vote',
          proposalId: 'oral_viva_examiner',
        }),
      }),
      env,
    });
    assert.equal(voteLegacyRes.status, 200);
    assert.equal((await voteLegacyRes.json()).votes.oral_viva_examiner, 1);

    const badTagRes = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'feedback',
          labId: 'evidence-audit',
          verdict: 'works_well',
          tags: ['free_text_injection_attempt'],
        }),
      }),
      env,
    });
    assert.equal(badTagRes.status, 400);
  }

  // 3. Unauthenticated staff summary MUST return 401
  {
    const res = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback?summary=staff', {
        method: 'GET',
      }),
      env,
    });
    assert.equal(res.status, 401);
  }

  // 4. Forged digest: header MUST return 401
  {
    const res = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback?summary=staff', {
        method: 'GET',
        headers: { 'X-Staff-Auth': `digest:${testDigest}` },
      }),
      env,
    });
    assert.equal(res.status, 401);
  }

  // 5. Valid staff passkey returns 200 with zero-PII aggregate summary
  {
    const res = await onRequest({
      request: new Request('https://historyrevisionhub.co.uk/api/lab_feedback?summary=staff', {
        method: 'GET',
        headers: { 'X-Staff-Auth': testPasskey },
      }),
      env,
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.equal(json.byLabVerdict['historians-cut'].works_well, 1);
    assert.equal(json.byLabTags['historians-cut'].strong_historical_thinking, 1);
    assert.equal(json.byRole.teacher, 1);
    assert.equal(json.byViewport.desktop, 1);
    assert.equal(json.topCases[0].caseId, 'demo_case_1');
  }

  console.log('OK: All Research Labs feedback API & staff summary security checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
