import assert from 'node:assert/strict';
import { handleSchoolConfigRequest } from '../functions/api/school_config.js';

function createMockKv() {
  const store = new Map();
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, val) {
      store.set(key, String(val));
    },
    async delete(key) {
      store.delete(key);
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

async function run() {
  const kv = createMockKv();
  const superKey = 'test-super-owner-key';
  const superDigest = await sha256Hex(`hrh_staff_v1:${superKey.toLowerCase()}`);
  const env = {
    CHESS_SYNC_KV: kv,
    MASTER_ADMIN_DIGESTS: superDigest,
  };

  // 1. GET ?school=default returns open defaults with ZERO secret fields
  {
    const req = new Request('https://historystep.co.uk/api/school_config?school=default');
    const res = await handleSchoolConfigRequest(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.slug, 'default');
    assert.equal(data.config.enabledUnits, null);
    assert.equal(data.config.gamesHubEnabled, true);
    assert.equal(data.config.requireAccessCode, false);
    assert.deepEqual(data.config.localHistoryPacks, ['solent_hampshire']);
    assert.equal('staffKeyDigests' in data.config, false);
    assert.equal('accessCodeDigest' in data.config, false);
  }

  // 2. GET ?school=demo returns full catalogue demo defaults (100% national, zero local packs)
  {
    const req = new Request('https://historystep.co.uk/api/school_config?school=demo');
    const res = await handleSchoolConfigRequest(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.slug, 'demo');
    assert.equal(data.config.rankingsBannerEnabled, false);
    assert.deepEqual(data.config.localHistoryPacks, []);
  }

  // 3. Subdomain Host resolution
  {
    const req = new Request('https://oakwood.historystep.co.uk/api/school_config', {
      headers: { Host: 'oakwood.historystep.co.uk' },
    });
    const res = await handleSchoolConfigRequest(req, env);
    const data = await res.json();
    assert.equal(data.slug, 'oakwood');
  }

  // 3b. Security check: forged digest: header MUST be rejected (403)
  {
    const req = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': `digest:${superDigest}`,
      },
      body: JSON.stringify({ action: 'list_schools' }),
    });
    const res = await handleSchoolConfigRequest(req, env);
    assert.equal(res.status, 403, 'Forged digest: header must be rejected with 403');
  }

  // 4. Super-admin creates pilot school oakwood
  {
    const req = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': superKey,
      },
      body: JSON.stringify({
        action: 'create_school',
        slug: 'oakwood',
        schoolName: 'Oakwood Prep School',
        staffKey: 'oakwood-staff-99',
        accessCode: 'OAK26',
        requireAccessCode: true,
        enabledUnits: ['edexcel_medicine', 'eee', 'medieval_england'],
        gamesHubEnabled: false,
      }),
    });
    const res = await handleSchoolConfigRequest(req, env);
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.slug, 'oakwood');
    assert.equal(data.config.schoolName, 'Oakwood Prep School');
    assert.equal(data.config.gamesHubEnabled, false);
    assert.equal(data.config.requireAccessCode, true);
    assert.equal(data.config.hasCustomStaffKey, true);
    assert.equal(data.config.hasAccessCode, true);
    assert.deepEqual(data.config.localHistoryPacks, []);
  }

  // 5. Super-admin list_schools returns default + oakwood
  {
    const req = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': superKey,
      },
      body: JSON.stringify({ action: 'list_schools' }),
    });
    const res = await handleSchoolConfigRequest(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    const slugs = data.schools.map((s) => s.slug);
    assert.ok(slugs.includes('default'));
    assert.ok(slugs.includes('oakwood'));
  }

  // 6. Pilot school staff key verifies for oakwood and can save oakwood config
  const oakwoodStaffKey = 'oakwood-staff-99';
  {
    const req = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'verify_staff',
        slug: 'oakwood',
        staffKey: oakwoodStaffKey,
      }),
    });
    const res = await handleSchoolConfigRequest(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.role, 'school_staff');
    assert.equal('digest' in data, false, 'verify_staff must not leak digest');

    const saveReq = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': oakwoodStaffKey,
      },
      body: JSON.stringify({
        action: 'save_config',
        slug: 'oakwood',
        patch: {
          gamesHubEnabled: true,
          allowedGames: ['timeline', 'sprint'],
          localHistoryPacks: ['solent_hampshire', 'invalid_pack_should_strip'],
        },
      }),
    });
    const saveRes = await handleSchoolConfigRequest(saveReq, env);
    assert.equal(saveRes.status, 200);
    const saveData = await saveRes.json();
    assert.equal(saveData.config.gamesHubEnabled, true);
    assert.deepEqual(saveData.config.allowedGames, ['timeline', 'sprint']);
    assert.deepEqual(saveData.config.localHistoryPacks, ['solent_hampshire']);

    // Verify explicitly clearing localHistoryPacks on default persists [] (does not snap back to default)
    const clearDefaultReq = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': superKey,
      },
      body: JSON.stringify({
        action: 'save_config',
        slug: 'default',
        patch: { localHistoryPacks: [] },
      }),
    });
    const clearDefaultRes = await handleSchoolConfigRequest(clearDefaultReq, env);
    assert.equal(clearDefaultRes.status, 200);
    const clearDefaultData = await clearDefaultRes.json();
    assert.deepEqual(clearDefaultData.config.localHistoryPacks, []);

    const refetchDefRes = await handleSchoolConfigRequest(
      new Request('https://historystep.co.uk/api/school_config?school=default'),
      env,
    );
    const refetchDefData = await refetchDefRes.json();
    assert.deepEqual(refetchDefData.config.localHistoryPacks, []);
  }

  // 7. Pilot school staff key is rejected (403) on default, list_schools, create_school, delete_school
  {
    for (const payload of [
      { action: 'save_config', slug: 'default', patch: { gamesHubEnabled: false } },
      { action: 'list_schools' },
      { action: 'create_school', slug: 'hacker', schoolName: 'Hacker' },
      { action: 'delete_school', slug: 'oakwood' },
    ]) {
      const req = new Request('https://historystep.co.uk/api/school_config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Staff-Auth': oakwoodStaffKey,
        },
        body: JSON.stringify(payload),
      });
      const res = await handleSchoolConfigRequest(req, env);
      assert.equal(res.status, 403, `Expected 403 for ${payload.action}`);
    }
  }

  // 8. verify_access_code works directly AND cross-school from default, rejects bad code with 401
  {
    const directReq = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_access_code', slug: 'oakwood', code: 'oak26' }),
    });
    const directRes = await handleSchoolConfigRequest(directReq, env);
    assert.equal(directRes.status, 200);
    const directData = await directRes.json();
    assert.equal(directData.slug, 'oakwood');

    const crossReq = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_access_code', slug: 'default', code: 'OAK26' }),
    });
    const crossRes = await handleSchoolConfigRequest(crossReq, env);
    assert.equal(crossRes.status, 200);
    const crossData = await crossRes.json();
    assert.equal(crossData.slug, 'oakwood');

    const badReq = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_access_code', slug: 'oakwood', code: 'WRONG' }),
    });
    const badRes = await handleSchoolConfigRequest(badReq, env);
    assert.equal(badRes.status, 401);
  }

  // 9. delete_school deletes oakwood and refuses default (400)
  {
    const delOakReq = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': superKey,
      },
      body: JSON.stringify({ action: 'delete_school', slug: 'oakwood' }),
    });
    const delOakRes = await handleSchoolConfigRequest(delOakReq, env);
    assert.equal(delOakRes.status, 200);

    const delDefReq = new Request('https://historystep.co.uk/api/school_config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Staff-Auth': superKey,
      },
      body: JSON.stringify({ action: 'delete_school', slug: 'default' }),
    });
    const delDefRes = await handleSchoolConfigRequest(delDefReq, env);
    assert.equal(delDefRes.status, 400);
  }

  console.log('✅ All 9 multi-school school_config API tests passed!');
}

run().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
