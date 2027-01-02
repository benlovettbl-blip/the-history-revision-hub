#!/usr/bin/env node
'use strict';

/**
 * Museum Directory & Link Health Auditor
 * Checks:
 *  1. Schema integrity & zero Wikimedia/Wikipedia URLs in `src/data/museum_institutions.js`.
 *  2. Coverage across all exhibits in `src/data/unit_relics.js`.
 *  3. Optional `--live` HTTP check against every unique museum URL.
 */

const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const LIVE = process.argv.includes('--live');

async function checkUrl(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-GB,en;q=0.9',
      },
    });
    clearTimeout(timer);
    return { ok: res.ok, status: res.status, finalUrl: res.url };
  } catch (err) {
    clearTimeout(timer);
    return { ok: false, status: 0, error: err?.name === 'AbortError' ? 'Timeout (12s)' : err.message };
  }
}

async function main() {
  const { MUSEUM_INSTITUTIONS, resolveMuseumInstitution } = await import(
    pathToFileURL(path.join(ROOT, 'src/data/museum_institutions.js')).href
  );
  const { UNIT_RELIC_COLLECTIONS } = await import(
    pathToFileURL(path.join(ROOT, 'src/data/unit_relics.js')).href
  );

  // 1. Validate institution schema
  const seenIds = new Set();
  const schemaErrors = [];
  for (const inst of MUSEUM_INSTITUTIONS) {
    if (!inst.id || seenIds.has(inst.id)) {
      schemaErrors.push(`Duplicate or missing id: ${inst.id}`);
    }
    seenIds.add(inst.id);
    if (!inst.name || !inst.name.trim()) {
      schemaErrors.push(`Missing name for ${inst.id}`);
    }
    if (!/^https:\/\/[a-z0-9.-]+/i.test(inst.url || '')) {
      schemaErrors.push(`Invalid HTTPS url for ${inst.id}: ${inst.url}`);
    }
    if (/wikimedia\.org|wikipedia\.org/i.test(inst.url || '')) {
      schemaErrors.push(`Forbidden Wikimedia/Wikipedia url for ${inst.id}: ${inst.url}`);
    }
    if (inst.visitUrl) {
      if (!/^https:\/\/[a-z0-9.-]+/i.test(inst.visitUrl)) {
        schemaErrors.push(`Invalid HTTPS visitUrl for ${inst.id}: ${inst.visitUrl}`);
      }
      if (/wikimedia\.org|wikipedia\.org/i.test(inst.visitUrl)) {
        schemaErrors.push(`Forbidden Wikimedia/Wikipedia visitUrl for ${inst.id}: ${inst.visitUrl}`);
      }
    }
    if (!Array.isArray(inst.patterns) || inst.patterns.length === 0) {
      schemaErrors.push(`Missing regex patterns for ${inst.id}`);
    }
  }

  if (schemaErrors.length > 0) {
    console.error('❌ Schema errors in museum_institutions.js:');
    schemaErrors.forEach((e) => console.error('  -', e));
    process.exit(1);
  }

  // 2. Coverage across unit_relics.js
  let totalExhibits = 0;
  let matchedExhibits = 0;
  const usedInstitutionIds = new Set();
  const unmatchedArchives = [];

  for (const col of Object.values(UNIT_RELIC_COLLECTIONS)) {
    for (const ex of col.exhibits || []) {
      totalExhibits += 1;
      const resolved = resolveMuseumInstitution(ex.archive, ex.museumId);
      if (resolved) {
        matchedExhibits += 1;
        usedInstitutionIds.add(resolved.id);
      } else {
        unmatchedArchives.push({ unitId: col.unitId, id: ex.id, archive: ex.archive });
      }
    }
  }

  console.log(
    `📚 Museum Directory: ${MUSEUM_INSTITUTIONS.length} institutions (${usedInstitutionIds.size} referenced)`
  );
  console.log(
    `🏺 Exhibit Coverage: ${matchedExhibits}/${totalExhibits} (${Math.round((matchedExhibits / Math.max(1, totalExhibits)) * 100)}%)`
  );
  if (unmatchedArchives.length > 0) {
    console.log(`ℹ️ Intentionally unlinked / generic archives (${unmatchedArchives.length}):`);
    for (const u of unmatchedArchives) {
      console.log(`   - [${u.unitId}/${u.id}] ${u.archive}`);
    }
  }

  if (!LIVE) {
    console.log('✅ Offline museum directory audit passed.');
    return;
  }

  // 3. Live HTTP verification (url + distinct visitUrl)
  const urlsToCheck = [];
  for (const inst of MUSEUM_INSTITUTIONS) {
    urlsToCheck.push({ inst, field: 'url', targetUrl: inst.url });
    if (inst.visitUrl && inst.visitUrl !== inst.url) {
      urlsToCheck.push({ inst, field: 'visitUrl', targetUrl: inst.visitUrl });
    }
  }
  console.log(`\n🌐 Checking ${urlsToCheck.length} live museum URLs (incl. visitUrl)...`);
  const results = [];
  // Run in batches of 6 to be polite and fast
  for (let i = 0; i < urlsToCheck.length; i += 6) {
    const batch = urlsToCheck.slice(i, i + 6);
    const batchRes = await Promise.all(
      batch.map(async (entry) => {
        const res = await checkUrl(entry.targetUrl);
        return { ...entry, ...res };
      })
    );
    results.push(...batchRes);
  }

  const okList = results.filter((r) => r.ok);
  const wafList = results.filter((r) => !r.ok && (r.status === 403 || r.status === 429 || r.status === 401));
  const deadList = results.filter((r) => !r.ok && r.status !== 403 && r.status !== 429 && r.status !== 401);

  console.log(`✅ HTTP 2xx: ${okList.length}/${results.length}`);
  if (wafList.length > 0) {
    console.log(`🛡️ WAF/Bot-challenged (HTTP 401/403/429, domain live): ${wafList.length}`);
    for (const r of wafList) {
      console.log(`   - [${r.status}] ${r.inst.id}.${r.field}: ${r.targetUrl} -> ${r.finalUrl || ''}`);
    }
  }
  if (deadList.length > 0) {
    console.error(`❌ Broken / unreachable URLs (${deadList.length}):`);
    for (const r of deadList) {
      console.error(`   - [${r.status || 'ERR'}] ${r.inst.id}.${r.field}: ${r.targetUrl} (${r.error || r.finalUrl || ''})`);
    }
    process.exit(1);
  }

  console.log('✅ Live museum URL audit passed with 0 broken/404 links.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
