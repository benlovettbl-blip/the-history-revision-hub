#!/usr/bin/env node
/**
 * scripts/audit_sidecar_parity.cjs
 *
 * Read-only canonical sidecar parity gate between `data/` and `public/data/`.
 *
 * Enforced Sidecar Ownership & Mirror Rules:
 *   1. `teacher_guidance` (`data/teacher_guidance/` <-> `public/data/teacher_guidance/`):
 *      - Canonical: `data/teacher_guidance/` -> Runtime-fetched by `src/engine/teacher_guidance_modal.js`
 *      - Required: 100% byte-identical mirror for ALL non-KS2 canonical units (KS2 uses `ks2_guidance.js`).
 *   2. `timelines` (`data/timelines/` <-> `public/data/timelines/`):
 *      - Canonical: `data/timelines/` -> Runtime-fetched by `universal_living_timeline.js`, `causal_bridge_modal.js`, `arcade_zone.js`
 *      - Required: 100% byte-identical mirror for ALL canonical units (84/84).
 *   3. `mindmaps` (`data/mindmaps/` <-> `public/data/mindmaps/`):
 *      - Canonical: `data/mindmaps/` -> Runtime-fetched by `true_mindmap_engine.js`
 *      - Required: 100% byte-identical mirror for ALL non-KS1 canonical units (78/78).
 *   4. `stage_answers` (`data/stage_answers/` <-> `public/data/stage_answers/`):
 *      - Canonical & Runtime-synced by `scripts/sync_spotlight_stage_answers.cjs` -> Runtime-fetched by `stage_check_panel.js`, `coach_lens.js`
 *      - Required: 100% byte-identical mirror for ALL non-KS1 canonical units (78/78).
 *   5. `spec_trees` (`data/spec_trees/` <-> `public/data/spec_trees/`):
 *      - Canonical: `data/spec_trees/` -> Runtime-fetched by exam spec tree views
 *      - Required: 100% byte-identical mirror across ALL authored exam units listed in
 *        `data/specifications/spec_unit_registry.json` intersected with canonical units (43/43).
 *   6. `glossary` (`data/glossary/` canonical; `public/data/glossary/` optional legacy subset mirror):
 *      - Canonical: `data/glossary/` MUST cover ALL canonical units (84/84).
 *      - `public/data/glossary/` is NOT fetched at runtime (verified 0 `src/` fetchers), so mirroring all 84
 *        files is intentionally NOT required (preserving Cloudflare Pages' 20,000-file budget). However,
 *        every file present in `public/data/glossary/` MUST exist in `data/glossary/` and be 100% byte-identical.
 *
 * Also fails on corrupted root unit JSONs, invalid sidecar JSONs, or stray non-JSON files / subdirectories
 * inside any enforced sidecar folder.
 *
 * Usage:
 *   node scripts/audit_sidecar_parity.cjs
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const PUBLIC_DATA_DIR = path.join(ROOT, 'public', 'data');

function sha256File(filePath) {
  const normalized = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function listSidecarJsonFiles(dirPath, failures) {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const jsonFiles = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const rel = path.relative(ROOT, path.join(dirPath, entry.name)).replace(/\\/g, '/');
    if (!entry.isFile()) {
      failures.push(`Unexpected non-file entry inside sidecar directory: ${rel}`);
      continue;
    }
    if (!entry.name.endsWith('.json')) {
      failures.push(`Unexpected non-JSON stray file inside sidecar directory: ${rel}`);
      continue;
    }
    jsonFiles.push(entry.name);
  }
  return jsonFiles.sort();
}

function discoverCanonicalUnits(failures) {
  const entries = fs
    .readdirSync(DATA_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json') && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  const units = [];
  for (const file of entries) {
    if (
      file === 'database.json' ||
      file.includes('manifest') ||
      file.includes('catalog') ||
      file.includes('hashes') ||
      file.includes('registry') ||
      file.includes('telemetry') ||
      file.includes('ledger')
    ) {
      continue;
    }
    const fullPath = path.join(DATA_DIR, file);
    try {
      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const payload = parsed && parsed.data && !parsed.lessons ? parsed.data : parsed;
      if (payload && Array.isArray(payload.lessons) && payload.lessons.length > 0) {
        units.push(file.replace(/\.json$/, ''));
      }
    } catch (err) {
      failures.push(`Corrupted JSON in data/${file}: ${err.message}`);
    }
  }
  if (units.length === 0) {
    failures.push('Unit discovery returned 0 canonical units from data/*.json');
  }
  return units.sort();
}

function discoverExpectedSpecTreeUnits(allUnits, failures) {
  const registryPath = path.join(DATA_DIR, 'specifications', 'spec_unit_registry.json');
  if (!fs.existsSync(registryPath)) {
    failures.push('Missing canonical specification registry: data/specifications/spec_unit_registry.json');
    return [];
  }
  try {
    const reg = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    const unitSet = new Set(allUnits);
    const expected = Object.keys(reg.units || {})
      .filter((u) => unitSet.has(u))
      .sort();
    if (expected.length === 0) {
      failures.push('spec_unit_registry.json matched 0 authored canonical units');
    }
    return expected;
  } catch (err) {
    failures.push(`Invalid JSON in data/specifications/spec_unit_registry.json: ${err.message}`);
    return [];
  }
}

function validateJsonFile(filePath, failures) {
  try {
    JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return true;
  } catch (err) {
    failures.push(`Invalid JSON in ${path.relative(ROOT, filePath).replace(/\\/g, '/')}: ${err.message}`);
    return false;
  }
}

function auditBidirectionalMirror(subdir, expectedUnits, failures) {
  const dDir = path.join(DATA_DIR, subdir);
  const pDir = path.join(PUBLIC_DATA_DIR, subdir);
  const dFiles = listSidecarJsonFiles(dDir, failures);
  const pFiles = listSidecarJsonFiles(pDir, failures);
  const dSet = new Set(dFiles);
  const pSet = new Set(pFiles);

  for (const f of dFiles) {
    const df = path.join(dDir, f);
    validateJsonFile(df, failures);
    if (!pSet.has(f)) {
      failures.push(`[${subdir}] Missing runtime mirror: public/data/${subdir}/${f} (exists in data/${subdir}/)`);
      continue;
    }
    const pf = path.join(pDir, f);
    validateJsonFile(pf, failures);
    if (sha256File(df) !== sha256File(pf)) {
      failures.push(`[${subdir}] Byte drift detected: data/${subdir}/${f} !== public/data/${subdir}/${f}`);
    }
  }

  for (const f of pFiles) {
    if (!dSet.has(f)) {
      validateJsonFile(path.join(pDir, f), failures);
      failures.push(`[${subdir}] Reverse-orphan in public/data/${subdir}/${f} (missing canonical data/${subdir}/${f})`);
    }
  }

  if (Array.isArray(expectedUnits)) {
    for (const unitId of expectedUnits) {
      const fname = `${unitId}.json`;
      if (!dSet.has(fname)) {
        failures.push(`[${subdir}] Missing required canonical sidecar: data/${subdir}/${fname}`);
      }
      if (!pSet.has(fname)) {
        failures.push(`[${subdir}] Missing required runtime sidecar: public/data/${subdir}/${fname}`);
      }
    }
  }

  return { subdir, dataCount: dFiles.length, publicCount: pFiles.length };
}

function auditCanonicalWithSubsetMirror(subdir, expectedCanonicalUnits, failures) {
  const dDir = path.join(DATA_DIR, subdir);
  const pDir = path.join(PUBLIC_DATA_DIR, subdir);
  const dFiles = listSidecarJsonFiles(dDir, failures);
  const pFiles = listSidecarJsonFiles(pDir, failures);
  const dSet = new Set(dFiles);

  for (const f of dFiles) {
    validateJsonFile(path.join(dDir, f), failures);
  }

  for (const unitId of expectedCanonicalUnits) {
    const fname = `${unitId}.json`;
    if (!dSet.has(fname)) {
      failures.push(`[${subdir}] Missing required canonical file: data/${subdir}/${fname}`);
    }
  }

  for (const f of pFiles) {
    const pf = path.join(pDir, f);
    validateJsonFile(pf, failures);
    if (!dSet.has(f)) {
      failures.push(`[${subdir}] Orphan public mirror public/data/${subdir}/${f} (missing canonical data/${subdir}/${f})`);
      continue;
    }
    const df = path.join(dDir, f);
    if (sha256File(df) !== sha256File(pf)) {
      failures.push(`[${subdir}] Stale public mirror: data/${subdir}/${f} !== public/data/${subdir}/${f}`);
    }
  }

  return { subdir, dataCount: dFiles.length, publicCount: pFiles.length };
}

function main() {
  const failures = [];
  const allUnits = discoverCanonicalUnits(failures);
  const nonKs2Units = allUnits.filter((u) => !u.startsWith('ks2_'));
  const nonKs1Units = allUnits.filter((u) => !u.startsWith('ks1_'));
  const examSpecUnits = discoverExpectedSpecTreeUnits(allUnits, failures);

  const summary = [];

  summary.push(auditBidirectionalMirror('teacher_guidance', nonKs2Units, failures));
  summary.push(auditBidirectionalMirror('timelines', allUnits, failures));
  summary.push(auditBidirectionalMirror('mindmaps', nonKs1Units, failures));
  summary.push(auditBidirectionalMirror('stage_answers', nonKs1Units, failures));
  summary.push(auditBidirectionalMirror('spec_trees', examSpecUnits, failures));
  summary.push(auditCanonicalWithSubsetMirror('glossary', allUnits, failures));

  console.log(`🔎 Sidecar Parity Audit (${allUnits.length} canonical units, ${examSpecUnits.length} exam spec units):`);
  for (const s of summary) {
    console.log(`   - ${s.subdir.padEnd(18)} data=${String(s.dataCount).padStart(2)} | public=${String(s.publicCount).padStart(2)}`);
  }

  if (failures.length > 0) {
    console.error(`\n❌ Sidecar Parity Audit FAILED (${failures.length} issue(s)):`);
    for (const msg of failures.slice(0, 50)) {
      console.error(`   - ${msg}`);
    }
    if (failures.length > 50) {
      console.error(`   ... and ${failures.length - 50} more.`);
    }
    process.exit(1);
  }

  console.log(`✅ Sidecar Parity Audit PASSED (0 missing required mirrors, 0 reverse-orphans, 0 stray files, 0 byte drift).`);
}

main();
