#!/usr/bin/env node
/**
 * Export resolved Lexicon Forge spelling pool terms, sentences, and definitions
 * for a given unit JSON so Python audio synthesis stays 1-to-1 with JS runtime.
 *
 * Usage:
 *   node scripts/export_lexicon_forge_terms.mjs <unit_id>
 */

import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return { format: 'module', source: 'export default {};', shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const unitId = process.argv[2];
if (!unitId) {
  console.error('Usage: node scripts/export_lexicon_forge_terms.mjs <unit_id>');
  process.exit(1);
}

const unitPath = path.join(ROOT, 'data', `${unitId}.json`);
if (!fs.existsSync(unitPath)) {
  console.error(`Unit JSON not found: ${unitPath}`);
  process.exit(1);
}

const { buildArcadePools } = await import('../src/arcade/arcade_data_adapter.js');
const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
const pools = buildArcadePools(unitData, unitId, 'all');
const pool = Array.isArray(pools?.lexiconForgePool) ? pools.lexiconForgePool : [];

const exported = pool.map((w) => {
  const term = String(w.term || '').trim();
  const cloze = String(w.context_cloze || '').trim();
  const sentence = cloze.includes('_____') ? cloze.replace(/_____/g, term) : cloze;
  return {
    term,
    low: term.toLowerCase(),
    sentence,
    definition: String(w.definition || '').trim(),
  };
});

process.stdout.write(JSON.stringify(exported, null, 2));
