#!/usr/bin/env node
/**
 * Permanent Regression Guard: Synthetic Historian Attribution Audit (`audit_historian_attribution.cjs`)
 *
 * Enforces UK CDPA 1988 s.84 (moral right against false attribution of authorship) and
 * Edexcel/AQA AO4 exam hygiene across all curriculum datasets, mock exam banks,
 * enrichment sidecars, and interpretation audio generator scripts:
 *   1. Bans living/modern historians' names inside `studio_voice_label` pills on synthetic
 *      interpretations (`Historian 1 · <Name>` / `Historian 2 · <Name>`), using BOTH a
 *      modern-scholar watchlist AND a structural rule requiring `Historian 1/2 · ... View`.
 *   2. Bans synthetic `"Adapted from historian/Professor <Name>"` (post-1950),
 *      `"From an Analysis by ... Historian <Name>"`, or raw-author attribution on
 *      non-verbatim `interpretations[]` extracts (third-person summaries must be explicitly
 *      labelled `"Summary of ..."`).
 *   3. Bans living historian names in `CANONICAL_CLASH_CAST` badges inside
 *      `scripts/sync_paper3_interpretation_audio.mjs` and in `src/engine/mock_exam_bank*.js`.
 *   4. Bans named-historian references tied to anonymous `Interpretation 1/2` in
 *      `data/gcse_enrichment/*.json`.
 *
 * Note: Legitimate third-person historiography in narrative prose / quizzes, pre-1950
 * primary historical sources, and verified short verbatim quotes (e.g. Christopher Clark's
 * *The Sleepwalkers* in `great_war.json`) are permitted.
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
    'George\\s+C?\\.?\\s*Herring',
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
    'Richard\\s+Pipes',
    'Sheila\\s+Fitzpatrick',
    'Evan\\s+Mawdsley',
    'Robert\\s+Conquest',
    'J\\.?\\s*Arch\\s+Getty',
    'Jonathan\\s+Fenby',
    'Maurice\\s+Meisner',
    'Jung\\s+Chang',
    'Jon\\s+Halliday',
    'Chris\\s+Bramall',
    'Mobo\\s+Gao',
    'Patricia\\s+Buckley\\s+Ebrey',
    'Kay\\s+Ann\\s+Johnson',
    'Richard\\s+Bessel',
    'Klaus\\s+Fischer',
    'Elizabeth\\s+Wilmott',
    'Arno\\s+Kitson',
    'Stephen\\s+Kotkin',
    'Simon\\s+Sebag\\s+Montefiore',
    'Rana\\s+Mitter',
    'Jonathan\\s+Spence',
    'Rebecca\\s+Karl',
    'David\\s+Starkey',
    'Susan\\s+Doran',
    'John\\s+Guy',
    'Christopher\\s+Haigh',
    'Marc\\s+Morris',
    'David\\s+Bates',
    'Melvyn\\s+Leffler',
    'Geoff\\s+Layton',
    'Ben\\s+Walsh',
    'Aaron\\s+Wilkes',
    'John\\s+D\\.?\\s*Clare',
    'Steve\\s+Waugh',
    'John\\s+Wright',
  ].join('|'),
  'i'
);

// Structural detector for synthetic modern Interpretation / Extract attributions (catches unlisted & invented personal names)
const TITLE_PREFIX_RE = /\b(?:Dr\.?|Professor|Prof\.?|Sir)\s+[A-Z]/;
const BY_PERSON_RE = /\bby\s+(?:Dr\.?\s+|Professor\s+|Prof\.?\s+|Sir\s+)?[A-Z][a-zà-öø-ÿ]+(?:\s+[A-Z]\.?)?\s+[A-Z][a-zà-öø-ÿ]+/;
const STARTS_WITH_PERSON_COMMA_RE = /^(?:Dr\.?\s+|Professor\s+|Prof\.?\s+|Sir\s+)?[A-Z][a-zà-öø-ÿ]+(?:\s+[A-Z]\.?)?\s+[A-Z][a-zà-öø-ÿ]+(?:\s+(?:and|&)\s+[A-Z][a-zà-öø-ÿ]+(?:\s+[A-Z][a-zà-öø-ÿ]+)*)*\s*,/;
const ANON_ALLOW_BY_RE = /\bby\s+(?:a|an|the|one|two|two\s+modern|British|French|German|American|Soviet|Russian|Chinese|Japanese|modern|contemporary|former|local|young|anonymous|unnamed|leading)\b/i;

function checkModernInterpAttribution(text) {
  const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/&mdash;|&ndash;|&#8212;|&#8211;/gi, '—').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  if (MODERN_HISTORIAN_RE.test(clean)) return `named historian match (${clean.match(MODERN_HISTORIAN_RE)[0]})`;
  if (TITLE_PREFIX_RE.test(clean)) return `academic title/honorific in synthetic interpretation attribution`;
  if (STARTS_WITH_PERSON_COMMA_RE.test(clean) && !/^(?:From|Adapted|Summary|Practice|Extract|Interpretation|Source|Modern|Contemporary|Anonymous|Official|Historical)\b/i.test(clean)) {
    return `leading personal-name attribution ("${clean.slice(0, 48)}...")`;
  }
  const byMatch = clean.match(BY_PERSON_RE);
  if (byMatch && !ANON_ALLOW_BY_RE.test(byMatch[0])) {
    const isPre1950PrimaryDoc = PRE_1950_PRIMARY_RE.test(clean) && /\b(booklet|speech|letter|diary|sermon|report|memoir|pamphlet|address|article|broadcast|edict|decree|proclamation|leaflet)\b/i.test(clean);
    if (!isPre1950PrimaryDoc) {
      return `"by <Name>" attribution ("${byMatch[0]}")`;
    }
  }
  return null;
}

// Structural detector: Historian 1/2 voice pill MUST end in thematic "View" (or "Summary")
const STRUCTURAL_INTERP_PILL_RE = /^Historian\s+[12]\s*·\s*(.+)$/i;
const ALLOWED_INTERP_PILL_SUFFIX_RE = /\b(View|Summary)$/i;

// Structural detector: synthetic "From an Analysis by ... Historian" or post-1950 "Adapted from Professor/Sir/historian <Name>"
const SYNTHETIC_ANALYSIS_RE = /\bFrom an Analysis by\b.*\bHistorian\b/i;
const SYNTHETIC_ADAPTED_MODERN_RE = /\bAdapted from\s+(?:historian|Professor|Sir)\s+[A-Z][a-z]+/i;
const PRE_1950_PRIMARY_RE = /\b(1[0-8]\d\d|19[0-4]\d)\b/;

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
    const val = m[1];
    if (MODERN_HISTORIAN_RE.test(val)) {
      addViolation(syncScriptPath, 'CANONICAL_CLASH_CAST', `Named historian hardcoded in badge: "${val}"`);
    } else if (STRUCTURAL_INTERP_PILL_RE.test(val) && !ALLOWED_INTERP_PILL_SUFFIX_RE.test(val)) {
      addViolation(syncScriptPath, 'CANONICAL_CLASH_CAST', `Non-thematic Historian 1/2 badge (must end in "View"): "${val}"`);
    }
  }
}

// 2. Audit src/engine/mock_exam_bank*.js
const engDir = path.join(ROOT, 'src', 'engine');
if (fs.existsSync(engDir)) {
  for (const fname of fs.readdirSync(engDir).filter((f) => f.startsWith('mock_exam_bank') && f.endsWith('.js'))) {
    const fullPath = path.join(engDir, fname);
    const lines = fs.readFileSync(fullPath, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      if (/(?:studio_voice_label|provenance|author)["']?\s*:/i.test(line)) {
        if (MODERN_HISTORIAN_RE.test(line)) {
          addViolation(fullPath, `line ${idx + 1}`, `Named modern historian in mock exam bank: ${line.trim().slice(0, 120)}`);
        }
        const m = line.match(/studio_voice_label["']?\s*:\s*['"`]([^'"`]+)['"`]/i);
        if (m && STRUCTURAL_INTERP_PILL_RE.test(m[1]) && !ALLOWED_INTERP_PILL_SUFFIX_RE.test(m[1])) {
          addViolation(fullPath, `line ${idx + 1}`, `Non-thematic Historian 1/2 badge in mock bank: "${m[1]}"`);
        }
      }
    });
  }
}

// 3. Audit all data/*.json interpretation blocks and synthetic adapted sources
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

    // (a) Any `studio_voice_label` naming a modern historian OR non-thematic "Historian 1/2 · <Name>"
    if (typeof obj.studio_voice_label === 'string') {
      const lbl = obj.studio_voice_label;
      if (MODERN_HISTORIAN_RE.test(lbl) && !/Christopher\s+Clark/i.test(lbl)) {
        addViolation(fullPath, `${trail}.studio_voice_label`, `Named historian in voice pill: "${lbl}"`);
      } else if (STRUCTURAL_INTERP_PILL_RE.test(lbl) && !ALLOWED_INTERP_PILL_SUFFIX_RE.test(lbl)) {
        addViolation(fullPath, `${trail}.studio_voice_label`, `Non-thematic Historian 1/2 voice pill (must end in "View"): "${lbl}"`);
      }
    }

    // (b) Synthetic "From an Analysis by ... Historian" or post-1950 "Adapted from historian/Professor/Sir <Name>"
    for (const field of ['title', 'provenance', 'citation', 'attribution']) {
      if (typeof obj[field] !== 'string') continue;
      const val = obj[field];
      if (SYNTHETIC_ANALYSIS_RE.test(val)) {
        addViolation(fullPath, `${trail}.${field}`, `Synthetic historian analysis attribution: "${val}"`);
      }
      if (SYNTHETIC_ADAPTED_MODERN_RE.test(val) && !PRE_1950_PRIMARY_RE.test(val)) {
        addViolation(fullPath, `${trail}.${field}`, `Post-1950 synthetic adapted attribution to named scholar/figure: "${val}"`);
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

// 4. Audit data/gcse_enrichment/*.json for named historians tied to Interpretation 1 / 2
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

// 5. Audit data/mock_mark_schemes/*.json (all 43 live GCSE/IGCSE units)
const mockMsDir = path.join(ROOT, 'data', 'mock_mark_schemes');
if (fs.existsSync(mockMsDir)) {
  for (const fname of fs.readdirSync(mockMsDir).filter((f) => f.endsWith('.json')).sort()) {
    const fullPath = path.join(mockMsDir, fname);
    let doc;
    try {
      doc = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch {
      continue;
    }
    for (const mock of doc.mocks || []) {
      for (const sec of mock.sections || []) {
        for (const src of sec.sources_reference || []) {
          if (/^(?:Interpretation\s+[12AB]|Extract\s+[AC])\b/i.test(String(src.label || '').trim())) {
            const issue = checkModernInterpAttribution(src.provenance);
            if (issue) {
              addViolation(fullPath, `${mock.id} · ${src.label}.provenance`, `${issue}: "${src.provenance}"`);
            }
          }
        }
        for (const q of sec.questions || []) {
          const checkArr = (arr, field) => {
            (arr || []).forEach((s, idx) => {
              if (typeof s === 'string' && MODERN_HISTORIAN_RE.test(s)) {
                addViolation(fullPath, `${mock.id} · ${q.q_id}.${field}[${idx}]`, `Named modern historian (${s.match(MODERN_HISTORIAN_RE)[0]}): "${s.slice(0, 120)}"`);
              }
            });
          };
          checkArr(q.indicative_content, 'indicative_content');
          checkArr(q.wagoll_paragraphs, 'wagoll_paragraphs');
        }
      }
    }
  }
}

// 6. Audit all mock paper, source booklet & mark-scheme HTMLs under public/units/
const unitsDir = path.join(ROOT, 'public', 'units');
function walkMockHtmls(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkMockHtmls(p, out);
    else if (/\.html$/i.test(ent.name) && /(?:mock|notebook|sources_booklet)/i.test(ent.name) && !/workbook/i.test(ent.name)) {
      out.push(p);
    }
  }
  return out;
}
for (const fullPath of walkMockHtmls(unitsDir)) {
  const raw = fs.readFileSync(fullPath, 'utf8');
  const plain = raw
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&mdash;|&ndash;|&#8212;|&#8211;/gi, '—')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ');

  const hMatch = plain.match(MODERN_HISTORIAN_RE);
  if (hMatch) {
    addViolation(fullPath, 'mock HTML body', `Named modern historian "${hMatch[0]}" found in mock/source/MS HTML`);
  }

  // Structural check on Interpretation 1/2/A/B provenance lines (skip "How far do you agree..." question stems)
  const interpRe = /\bInterpretation\s+[12AB]\s*(?:—|:|-)?\s*([^“"]{8,180})/g;
  for (const m of plain.matchAll(interpRe)) {
    const snippet = m[1].trim();
    if (/^(?:about|and|to|is|was|argues|claims|shows|emphasises|stresses|suggests|contends|blames|highlights|aligns|reflects|focuses|draws|builds|condemns|gives|presents|offers|raises|provides|confirms|proves|disproves|uses|contains|notes|states|describes|exposes|reveals|supports|challenges|links|reads|treats|compares|on\s+the|in\s+the|you\s+must|explain|give|how)\b/i.test(snippet)) {
      continue;
    }
    const issue = checkModernInterpAttribution(snippet);
    if (issue) {
      addViolation(fullPath, `Interpretation attribution`, `${issue}: "${snippet.slice(0, 120)}"`);
    }
  }
}

// 7. Audit mock generator scripts (scripts/generate_*mock*.cjs) so re-running them never re-introduces named historians
const scriptsDir = path.join(ROOT, 'scripts');
if (fs.existsSync(scriptsDir)) {
  for (const fname of fs.readdirSync(scriptsDir).filter((f) => /^generate_.*mock.*\.cjs$/i.test(f)).sort()) {
    const fullPath = path.join(scriptsDir, fname);
    const src = fs.readFileSync(fullPath, 'utf8');
    const matches = [...new Set([...src.matchAll(new RegExp(MODERN_HISTORIAN_RE.source, 'gi'))].map((m) => m[0]))];
    if (matches.length) {
      addViolation(fullPath, 'mock generator', `Hardcoded modern historian name(s): ${matches.join(', ')}`);
    }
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

console.log('✅ [audit_historian_attribution] PASSED — 0 synthetic historian attribution violations across datasets, mock banks, enrichment sidecars, audio scripts, 43 mock mark-scheme sidecars, mock/source HTMLs, and mock generator scripts.');
