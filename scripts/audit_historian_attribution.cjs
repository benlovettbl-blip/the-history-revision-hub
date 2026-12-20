#!/usr/bin/env node
/**
 * Permanent Regression Guard: Synthetic Historian Attribution Audit (`audit_historian_attribution.cjs`)
 *
 * Enforces UK CDPA 1988 s.84 (moral right against false attribution of authorship) and
 * Edexcel/AQA AO4 exam hygiene across all curriculum datasets, enrichment sidecars, and
 * interpretation audio generator scripts:
 *   1. Bans living/modern historians' names inside `studio_voice_label` pills on synthetic
 *      interpretations (`Historian 1 · <Name>` / `Historian 2 · <Name>`).
 *   2. Bans synthetic `"Adapted from historian <Name>"` or raw-author attribution on
 *      non-verbatim `interpretations[]` extracts (third-person summaries must be explicitly
 *      labelled `"Summary of ..."`).
 *   3. Bans living historian names in `CANONICAL_CLASH_CAST` badges inside
 *      `scripts/sync_paper3_interpretation_audio.mjs` (preventing silent overwrites).
 *   4. Bans named-historian references tied to anonymous `Interpretation 1/2` in
 *      `data/gcse_enrichment/*.json`.
 *
 * Note: Legitimate third-person historiography in narrative prose / quizzes and verified
 * short verbatim quotes (e.g. Christopher Clark's *The Sleepwalkers* in `great_war.json`)
 * are permitted.
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

// Modern/living academic historians frequently associated with GCSE/KS3 exam debates
const MODERN_HISTORIAN_RE = new RegExp(
  [
    'Richard\\s+J\\.?\\s+Evans',
    'Mary\\s+Fulbrook',
    'Eric\\s+D?\\.?\\s*Weitz',
    'Helen\\s+Boak',
    'Ian\\s+Kershaw',
    'Ernst\\s+Helmreich',
    'Susannah\\s+Heschel',
    'Robert\\s+Ericksen',
    'Heschel\\s*&\\s*Ericksen',
    'Ericksen\\s*&\\s*Heschel',
    'Tim\\s+Mason',
    'Saul\\s+Friedl(?:a|ä)nder',
    'David\\s+Welch',
    'William\\s+Carr',
    'Henry\\s+Ashby\\s+Turner',
    'Richard\\s+Grunberger',
    'Danielle\\s+L?\\.?\\s*McGuire',
    'David\\s+L?\\.?\\s*Lewis',
    'Harvard\\s+Sitkoff',
    'Clayborne\\s+Carson',
    'Christian\\s+G?\\.?\\s*Appy',
    'Guenter\\s+Lewy',
    'Chester\\s+Pach',
    'Melvin\\s+Small',
    'Margaret\\s+MacMillan',
    'Christopher\\s+Browning',
    'Daniel\\s+Goldhagen',
    'Orlando\\s+Figes',
    'Robert\\s+Service',
    'Frank\\s+Dik(?:o|ö)tter',
    'John\\s+Lewis\\s+Gaddis',
    'Odd\\s+Arne\\s+Westad',
    'Richard\\s+Overy',
    'Antony\\s+Beevor',
    'Eric\\s+Foner',
    'Niall\\s+Ferguson',
    'Max\\s+Hastings',
    'Simon\\s+Schama',
    'David\\s+Olusoga',
    'Mary\\s+Beard',
    'Tom\\s+Holland',
  ].join('|'),
  'i'
);

const violations = [];

function addViolation(file, loc, detail) {
  violations.push({ file: path.relative(ROOT, file), loc, detail });
}

// 1. Audit scripts/sync_paper3_interpretation_audio.mjs CANONICAL_CLASH_CAST badges
const syncScriptPath = path.join(ROOT, 'scripts', 'sync_paper3_interpretation_audio.mjs');
if (fs.existsSync(syncScriptPath)) {
  const src = fs.readFileSync(syncScriptPath, 'utf8');
  const badgeMatches = src.matchAll(/badge:\s*['"`]([^'"`]+)['"`]/g);
  for (const m of badgeMatches) {
    if (MODERN_HISTORIAN_RE.test(m[1])) {
      addViolation(syncScriptPath, 'CANONICAL_CLASH_CAST', `Named historian hardcoded in badge: "${m[1]}"`);
    }
  }
}

// 2. Audit all data/*.json interpretation blocks and synthetic adapted sources
const dataDir = path.join(ROOT, 'data');
for (const fname of fs.readdirSync(dataDir).filter((f) => f.endsWith('.json'))) {
  const fullPath = path.join(dataDir, fname);
  let doc;
  try {
    doc = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch {
    continue;
  }

  function scanObj(obj, trail) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      obj.forEach((item, idx) => scanObj(item, `${trail}[${idx}]`));
      return;
    }

    // (a) Any `studio_voice_label` starting with "Historian 1/2" or naming a modern historian on a synthetic source
    if (typeof obj.studio_voice_label === 'string') {
      const lbl = obj.studio_voice_label;
      if (MODERN_HISTORIAN_RE.test(lbl) && !/Christopher\s+Clark/i.test(lbl)) {
        addViolation(fullPath, `${trail}.studio_voice_label`, `Named historian in voice pill: "${lbl}"`);
      }
    }

    // (b) Synthetic "Adapted from historian <Name>" in provenance/citation
    for (const field of ['provenance', 'citation']) {
      if (typeof obj[field] === 'string' && /Adapted from historian/i.test(obj[field]) && MODERN_HISTORIAN_RE.test(obj[field])) {
        addViolation(fullPath, `${trail}.${field}`, `Synthetic adapted provenance names historian: "${obj[field]}"`);
      }
    }

    // (c) `interpretations[]` entries: raw living historian author without "Summary of ..." framing
    if (Array.isArray(obj.interpretations)) {
      obj.interpretations.forEach((it, idx) => {
        if (!it || typeof it !== 'object') return;
        const itTrail = `${trail}.interpretations[${idx}]`;
        if (typeof it.author === 'string' && MODERN_HISTORIAN_RE.test(it.author) && !/^Summary of\b/i.test(it.author.trim())) {
          addViolation(fullPath, `${itTrail}.author`, `Raw living historian set as author of interpretation extract: "${it.author}"`);
        }
        if (typeof it.provenance === 'string' && MODERN_HISTORIAN_RE.test(it.provenance)) {
          addViolation(fullPath, `${itTrail}.provenance`, `Living historian named in interpretation provenance: "${it.provenance}"`);
        }
      });
    }

    for (const [k, v] of Object.entries(obj)) {
      if (v && typeof v === 'object') scanObj(v, trail ? `${trail}.${k}` : k);
    }
  }

  scanObj(doc, '');
}

// 3. Audit data/gcse_enrichment/*.json for named historians tied to Interpretation 1 / 2
const enrichDir = path.join(ROOT, 'data', 'gcse_enrichment');
if (fs.existsSync(enrichDir)) {
  for (const fname of fs.readdirSync(enrichDir).filter((f) => f.endsWith('.json'))) {
    const fullPath = path.join(enrichDir, fname);
    let doc;
    try {
      doc = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch {
      continue;
    }

    function scanStr(obj, trail) {
      if (!obj) return;
      if (typeof obj === 'string') {
        if (/Interpretation\s*[12]|Interpretations\s*1\s*&\s*2|Q3\([bcd]\)/i.test(obj) && MODERN_HISTORIAN_RE.test(obj)) {
          addViolation(fullPath, trail, `Named historian linked to anonymous exam interpretation: "${obj.slice(0, 140)}..."`);
        }
        return;
      }
      if (Array.isArray(obj)) {
        obj.forEach((x, i) => scanStr(x, `${trail}[${i}]`));
        return;
      }
      if (typeof obj === 'object') {
        for (const [k, v] of Object.entries(obj)) scanStr(v, trail ? `${trail}.${k}` : k);
      }
    }
    scanStr(doc, '');
  }
}

if (violations.length > 0) {
  console.error(`\n❌ [audit_historian_attribution] FAILED — ${violations.length} synthetic historian attribution violation(s) found:\n`);
  for (const v of violations) {
    console.error(`  • ${v.file} (${v.loc}): ${v.detail}`);
  }
  console.error('\nFix: Use anonymous thematic view labels (e.g. "Historian 1 · Political Violence View") for synthetic practice extracts, or explicit third-person "Summary of <Historian>’s argument" framing.\n');
  process.exit(1);
}

console.log('✅ [audit_historian_attribution] PASSED — 0 synthetic historian attribution violations across datasets, enrichment sidecars, and audio sync scripts.');
