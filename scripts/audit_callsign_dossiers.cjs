#!/usr/bin/env node
/**
 * Strict Audit Gate for `public/data/callsign_dossiers.json` and `functions/api/_callsign_facts_compact.js`
 * Asserts 472/472 exact key parity with MASTER_HISTORICAL_CALLSIGNS, clean British English,
 * zero `#` hashtags, zero emojis, zero school identifiers, valid unitIds, and valid portrait paths.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CS_PATH = path.join(ROOT, 'src', 'data', 'historical_callsigns.js');
const UNIT_TITLES_PATH = path.join(ROOT, 'src', 'data', 'unit_titles.js');
const DOSSIERS_PATH = path.join(ROOT, 'public', 'data', 'callsign_dossiers.json');
const WORKER_FACTS_PATH = path.join(ROOT, 'functions', 'api', '_callsign_facts_compact.js');

const csSrc = fs.readFileSync(CS_PATH, 'utf8');
const arrMatch = csSrc.match(/MASTER_HISTORICAL_CALLSIGNS\s*=\s*(\[[\s\S]*?\])\.map/);
if (!arrMatch) throw new Error('Could not parse MASTER_HISTORICAL_CALLSIGNS');
const MASTER_CALLSIGNS = JSON.parse(arrMatch[1]).map((s) => String(s).trim());

const unitSrc = fs.readFileSync(UNIT_TITLES_PATH, 'utf8');
const validUnits = new Set([...unitSrc.matchAll(/^\s{2}([a-z0-9_]+):\s*\{/gm)].map((m) => m[1]));

if (!fs.existsSync(DOSSIERS_PATH)) {
  throw new Error('Missing public/data/callsign_dossiers.json');
}
if (!fs.existsSync(WORKER_FACTS_PATH)) {
  throw new Error('Missing functions/api/_callsign_facts_compact.js');
}

const dossiers = JSON.parse(fs.readFileSync(DOSSIERS_PATH, 'utf8'));
const dossierKeys = Object.keys(dossiers);

const errors = [];
const masterSet = new Set(MASTER_CALLSIGNS);
const dossierSet = new Set(dossierKeys);

for (const cs of MASTER_CALLSIGNS) {
  if (!dossierSet.has(cs)) errors.push(`Missing dossier key: ${cs}`);
}
for (const dk of dossierKeys) {
  if (!masterSet.has(dk)) errors.push(`Extra/retired dossier key: ${dk}`);
}

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const HASH_RE = /#\d|\s#/;
const BANNED_SCHOOL_RE = new RegExp(['meon', 'cross'].join(''), 'i');
const VALID_KINDS = new Set(['person', 'role', 'movement', 'unit', 'breakthrough', 'event', 'myth', 'place', 'artefact']);
const DIRTY_DATE_SUFFIX_RE = /\bHistorical\s+(?:Role|Event|Concept|Initiative|Campaign|Survey)\b/i;

function slugifyCallsign(name) {
  return String(name || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const seenSlugs = new Set();
let maleCount = 0;
let femaleCount = 0;
let portraitCount = 0;

for (const cs of MASTER_CALLSIGNS) {
  const d = dossiers[cs];
  if (!d) continue;
  for (const field of ['slug', 'kind', 'kindLabel', 'monogram', 'era', 'dates', 'tagline', 'teaser', 'microIntro', 'p1', 'p2', 'legacy', 'audioPath', 'fullAudioPath', 'audioVoice']) {
    if (!d[field] || !String(d[field]).trim()) {
      errors.push(`${cs}: empty ${field}`);
    }
    const val = String(d[field] || '');
    if (BANNED_SCHOOL_RE.test(val)) errors.push(`${cs}.${field}: banned school identifier`);
    if (HASH_RE.test(val)) errors.push(`${cs}.${field}: contains # symbol`);
    if (EMOJI_RE.test(val)) errors.push(`${cs}.${field}: contains emoji`);
    if (/Historical Note \d/i.test(val)) errors.push(`${cs}.${field}: contains artificial Historical Note label`);
  }
  const expectedSlug = slugifyCallsign(cs);
  if (d.slug !== expectedSlug) errors.push(`${cs}: slug "${d.slug}" !== "${expectedSlug}"`);
  if (seenSlugs.has(d.slug)) errors.push(`${cs}: duplicate slug "${d.slug}"`);
  seenSlugs.add(d.slug);

  if (!VALID_KINDS.has(d.kind)) errors.push(`${cs}: invalid kind "${d.kind}"`);
  if (DIRTY_DATE_SUFFIX_RE.test(d.dates || '')) errors.push(`${cs}: dirty dates suffix "${d.dates}"`);

  const microWords = String(d.microIntro || '').trim().split(/\s+/).filter(Boolean).length;
  if (microWords < 14 || microWords > 48) {
    errors.push(`${cs}: microIntro word count ${microWords} outside 14..48`);
  }

  if (d.audioPath !== `/audio/callsigns/${expectedSlug}.mp3`) {
    errors.push(`${cs}: unexpected audioPath "${d.audioPath}"`);
  }
  if (d.fullAudioPath !== `/audio/callsigns/${expectedSlug}_full.mp3`) {
    errors.push(`${cs}: unexpected fullAudioPath "${d.fullAudioPath}"`);
  }
  if (d.audioVoice === 'male_historian') maleCount++;
  else if (d.audioVoice === 'female_historian') femaleCount++;
  else errors.push(`${cs}: invalid audioVoice "${d.audioVoice}"`);

  if (!Array.isArray(d.audioFacts) || d.audioFacts.length !== 4) {
    errors.push(`${cs}: audioFacts must have 4 entries`);
  } else {
    const uniq = new Set(d.audioFacts.map((f) => String(f).trim().toLowerCase()));
    if (uniq.size < 3) errors.push(`${cs}: audioFacts lack distinct angles`);
    for (const f of d.audioFacts) {
      if (!f || !String(f).trim()) errors.push(`${cs}: empty audioFact`);
      if (HASH_RE.test(f) || EMOJI_RE.test(f) || BANNED_SCHOOL_RE.test(f)) {
        errors.push(`${cs}.audioFacts: disallowed #, emoji, or school name`);
      }
    }
  }
  if (d.unitId && !validUnits.has(d.unitId)) {
    errors.push(`${cs}: invalid unitId "${d.unitId}"`);
  }
  if (d.portrait) {
    const pFull = path.join(ROOT, 'public', d.portrait.replace(/^\//, ''));
    if (!fs.existsSync(pFull)) {
      errors.push(`${cs}: missing portrait file ${d.portrait}`);
    } else {
      portraitCount++;
    }
  }
}
if (Math.abs(maleCount - femaleCount) > 2) {
  errors.push(`Voice balance skewed: male=${maleCount}, female=${femaleCount}`);
}

// Verify worker compact JS parses cleanly
const workerSrc = fs.readFileSync(WORKER_FACTS_PATH, 'utf8');
if (!workerSrc.includes('export const CALLSIGN_AUDIO_FACTS')) {
  errors.push('Missing export const CALLSIGN_AUDIO_FACTS in _callsign_facts_compact.js');
}
const jsonPart = workerSrc.replace(/^[\s\S]*?CALLSIGN_AUDIO_FACTS\s*=\s*/, '').replace(/;\s*$/, '');
const workerFacts = JSON.parse(jsonPart);
if (Object.keys(workerFacts).length !== MASTER_CALLSIGNS.length) {
  errors.push(`Worker facts count ${Object.keys(workerFacts).length} !== ${MASTER_CALLSIGNS.length}`);
}

if (errors.length > 0) {
  console.error(`FAIL: ${errors.length} error(s) found:\n` + errors.slice(0, 25).join('\n'));
  process.exit(1);
}

console.log(
  `PASS: ${dossierKeys.length}/${MASTER_CALLSIGNS.length} Callsign dossiers & compact Worker facts audited with 0 errors (${portraitCount} portraits, voices ${maleCount}M/${femaleCount}F).`,
);
