#!/usr/bin/env node
/**
 * Audit "The Historian's Cut" Cases (`public/data/historians_cut_cases.json`)
 *
 * Verifies every `sourceUids`, `sourceAssignments`, and `counterEvidenceByStance`
 * pointer exists in `public/data/cross_archive_index.json`.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'public', 'data', 'cross_archive_index.json');
const CASES_PATH = path.join(ROOT, 'public', 'data', 'historians_cut_cases.json');

if (!fs.existsSync(INDEX_PATH) || !fs.existsSync(CASES_PATH)) {
  console.log('ℹ️  Cross-Archive index or Historian\'s Cut cases file missing — skipping audit.');
  process.exit(0);
}

const idx = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
const db = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
const validUids = new Set((idx.sources || []).map((s) => s.uid));
const validReasons = new Set(Object.keys(db?.meta?.disagreementReasons || {}));

const errors = [];
const cases = Array.isArray(db.cases) ? db.cases : [];

for (const c of cases) {
  const caseSet = new Set(c.sourceUids || []);
  for (const uid of c.sourceUids || []) {
    if (!validUids.has(uid)) {
      errors.push(`[${c.id}] Missing source UID "${uid}" in cross_archive_index.json`);
    }
    if (!c.sourceAssignments?.[uid]) {
      errors.push(`[${c.id}] Missing sourceAssignments entry for "${uid}"`);
    }
  }
  for (const r of c.expectedReasons || []) {
    if (!validReasons.has(r)) {
      errors.push(`[${c.id}] Unknown expectedReason "${r}"`);
    }
  }
  for (const [stance, cfg] of Object.entries(c.counterEvidenceByStance || {})) {
    for (const uid of cfg.validUids || []) {
      if (!caseSet.has(uid)) {
        errors.push(`[${c.id}/${stance}] counterEvidence UID "${uid}" is not in case.sourceUids`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ Historian's Cut Integrity Gate FAILED (${errors.length} error(s)):`);
  errors.forEach((e) => console.error(`   - ${e}`));
  process.exit(1);
}

console.log(`✅ Historian's Cut Integrity Gate PASSED: ${cases.length} case(s) verified with 0 broken source links.`);
