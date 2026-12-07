#!/usr/bin/env node
/**
 * Phase 1 Callsign Dossier Polish, Portrait Expansion & Micro-Intro Generator (`scripts/polish_callsign_dossiers.mjs`)
 *
 * 1. Expands verified existing Hub portrait wiring from `data/*.json` `key_individuals`
 *    (title-stripped exact matching + curated archetype aliases).
 * 2. Rewrites all 147 `"The ..."` entries + non-person entries (`Aphrodite`, `Exoduster Pioneer`,
 *    `Homestead Sodbuster`) with accurate `kind` / `kindLabel` metadata, clean period-only `dates`,
 *    and crystal-clear third-person explanations of *what* each callsign represents.
 * 3. Authors a vivid 22–34 word third-person British Studio Historian `microIntro` for all 472 Callsigns,
 *    and assigns deterministic `slug`, `audioPath`, and 50/50 `audioVoice` (`male_historian` / `female_historian`).
 * 4. Persists `public/data/callsign_dossiers.json` and `functions/api/_callsign_facts_compact.js`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MASTER_HISTORICAL_CALLSIGNS } from '../src/data/historical_callsigns.js';
import { UNIT_TITLE_REGISTRY } from '../src/data/unit_titles.js';
import { resolveGeminiApiKey } from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOSSIERS_PATH = path.join(ROOT, 'public', 'data', 'callsign_dossiers.json');
const CACHE_PATH = path.join(__dirname, '.callsign_phase1_cache.json');
const OUT_WORKER_JS_PATH = path.join(ROOT, 'functions', 'api', '_callsign_facts_compact.js');

const VALID_UNIT_IDS = new Set(Object.keys(UNIT_TITLE_REGISTRY));
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;

export const ALLOWED_KINDS = ['person', 'role', 'movement', 'unit', 'breakthrough', 'event', 'myth', 'place', 'artefact'];
export const KIND_LABEL_MAP = {
  person: 'Historical Figure',
  role: 'Historical Role',
  movement: 'Resistance Movement',
  unit: 'Military Unit',
  breakthrough: 'Historical Breakthrough',
  event: 'Historical Event',
  myth: 'Ancient Myth & Religion',
  place: 'Historical Place',
  artefact: 'Historical Artefact',
};

export function slugifyCallsign(name) {
  return String(name || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeUsSpellings(str) {
  return String(str || '')
    .replace(/\borganiz/g, 'organis')
    .replace(/\bOrganiz/g, 'Organis')
    .replace(/\brecogniz/g, 'recognis')
    .replace(/\bRecogniz/g, 'Recognis')
    .replace(/\bcharacteriz/g, 'characteris')
    .replace(/\bpopulariz/g, 'popularis')
    .replace(/\bcentraliz/g, 'centralis')
    .replace(/\bmoderniz/g, 'modernis')
    .replace(/\bmobiliz/g, 'mobilis')
    .replace(/\bcoloniz/g, 'colonis')
    .replace(/\bColoniz/g, 'Colonis')
    .replace(/\bstandardiz/g, 'standardis')
    .replace(/\bauthoriz/g, 'authoris')
    .replace(/\bspecializ/g, 'specialis')
    .replace(/\butiliz/g, 'utilis')
    .replace(/\bemphasiz/g, 'emphasis')
    .replace(/\bciviliz/g, 'civilis')
    .replace(/\bCiviliz/g, 'Civilis')
    .replace(/\bhonor\b/g, 'honour')
    .replace(/\bhonors\b/g, 'honours')
    .replace(/\bhonored\b/g, 'honoured')
    .replace(/\bbehavior\b/g, 'behaviour')
    .replace(/\bfavor\b/g, 'favour')
    .replace(/\bcolor\b/g, 'colour')
    .replace(/\blabor\b/g, 'labour')
    .replace(/\bdefense\b/g, 'defence')
    .replace(/\bDefense\b/g, 'Defence')
    .replace(/\borthopedic\b/g, 'orthopaedic')
    .replace(/\bOrthopedic\b/g, 'Orthopaedic')
    .replace(/\barmored\b/g, 'armoured')
    .replace(/\bArmored\b/g, 'Armoured')
    .replace(/\barmor\b/g, 'armour')
    .replace(/\bArmor\b/g, 'Armour')
    .replace(/\bencyclopedia\b/g, 'encyclopaedia')
    .replace(/\bEncyclopedia\b/g, 'Encyclopaedia')
    .replace(/\bprogram\b/g, 'programme')
    .replace(/\bcenter\b/g, 'centre')
    .replace(/\btraveler/g, 'traveller')
    .replace(/\btraveled/g, 'travelled');
}

function cleanFieldText(str) {
  return normalizeUsSpellings(String(str || ''))
    .replace(EMOJI_RE, '')
    .replace(/#(\d+)/g, '$1')
    .replace(/\s+#\s*/g, ' ')
    .replace(/Historical Note \d+:?\s*/gi, '')
    .replace(new RegExp(['Meon', 'cross'].join(''), 'gi'), 'The History Revision Hub')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanDatesText(rawDates) {
  let d = cleanFieldText(rawDates)
    .replace(/\s+Historical\s+(?:Role|Event|Concept|Initiative|Campaign|Survey)\b/gi, '')
    .replace(/\s+to\s+/gi, '–')
    .replace(/\s*-\s*/g, '–')
    .replace(/^born\s+/i, 'Born ')
    .replace(/^(\d{4})–\1$/, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return d;
}

function resolvePhysicalPortrait(rawImg, unitId) {
  const s = String(rawImg || '').trim();
  if (!s || s === '/' || s.toLowerCase().endsWith('.svg')) return '';
  let candidateRel = '';
  if (s.startsWith('/')) {
    candidateRel = s.slice(1);
  } else if (!/^https?:\/\//i.test(s) && unitId) {
    candidateRel = `units/${unitId}/${s}`;
  } else {
    return '';
  }
  const full = path.join(ROOT, 'public', candidateRel);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    return `/${candidateRel.replace(/\\/g, '/')}`;
  }
  return '';
}

function normalizeNameForPortraitMatch(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(
      /^(?:sir|dr|queen|king|emperor|empress|general|field marshal|admiral|lord|lady|captain|president|pope|saint|st|prime minister|archbishop|duke|earl|baron|prince|princess)\s+/i,
      '',
    )
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CURATED_PORTRAIT_ALIASES = {
  'lord burghley': '/images/aqa_elizabethan_england/ki_william_cecil.jpg',
  'rosa parks': '/units/usa/assets/sources/portraits/rosa_parks.jpg',
  'elizabeth eckford': '/images/portraits/elizabeth_eckford_1957.jpg',
  'the little rock nine': '/images/portraits/elizabeth_eckford_1957.jpg',
  'admiral nelson': '/images/ks3_sbe/sbe_l1_cameo_horatio_nelson_abbott.jpg',
  'walter tull': '/images/upgraded/ks3-empire-gw/gw2_l3_srcc_walter_tull_1917.jpg',
  'khudadad khan': '/images/great_war_part2/gw2_ki3_khudadad_khan_vc_1915.jpg',
  'hippocrates of cos': '/units/ks2_ancient_greece/assets/hippocrates_inscribed_bust.jpg',
  'ibn sina': '/images/aqa_health_people/l02_b1_avicenna_ibn_sina.jpg',
  'elizabeth garrett anderson': '/images/aqa_health_people/ki_elizabeth_garrett_anderson.jpg',
  'earl harold godwinson': '/images/anglo_saxon_norman/ki_harold_godwinson_penny.jpg',
  'catherine of aragon': '/images/henry_viii_ministers/ki_catherine_of_aragon_portrait.jpg',
  'anne boleyn': '/images/henry_viii_ministers/ki_anne_boleyn_npg_portrait.jpg',
  'jane seymour': '/images/henry_viii_ministers/ki_jane_seymour_holbein_1536.jpg',
  'thomas more': '/images/henry_viii_ministers/ki_sir_thomas_more_holbein_1527.jpg',
  'thomas cranmer': '/images/henry_viii_ministers/ki_thomas_cranmer_flicke.jpg',
  'bess of hardwick': '/images/aqa_elizabethan_england/ki_bess_of_hardwick.jpg',
  'millicent fawcett': '/images/post_war_britain/millicent_fawcett_portrait.jpg',
  'ada lovelace': '/units/ks2_victorian_britain/assets/ki_ada_lovelace.jpg',
  'isambard kingdom brunel': '/units/ks2_victorian_britain/assets/ki_isambard_kingdom_brunel.jpg',
  'joseph bazalgette': '/images/aqa_health_people/ki_bazalgette.jpg',
  'octavia hill': '/units/ks2_local_history_detective/assets/ki_octavia_hill_national_trust.jpg',
  'william beveridge': '/images/post_war_britain/william_beveridge_portrait.jpg',
  'red cloud': '/images/american_west/portrait_red_cloud.jpg',
  'sitting bull': '/images/american_west/portrait_sitting_bull.jpg',
  'black kettle': '/images/american_west/portrait_black_kettle.png',
  'little crow': '/images/american_west/portrait_little_crow.png',
  'sarah winnemucca': '/images/american_west/portrait_sarah_winnemucca.jpg',
  'nat love': '/images/american_west/portrait_nat_love.jpg',
  'william wilberforce': '/images/ks3_fbe/fbe_l6_b5_william_wilberforce_hickel_1794.jpg',
  'pericles of athens': '/units/ks2_ancient_greece/assets/pericles_helmeted_marble_bust.jpg',
  'socrates of athens': '/units/ks2_ancient_greece/assets/socrates_marble_portrait_louvre.jpg',
  'alexander of macedon': '/images/ocr_ancient/alexander_lysimachus_tetradrachm.jpg',
  'cleopatra philopator': '/images/ocr_ancient/cleopatra_cover_berlin_bust.jpg',
  'cyrus the great': '/images/ocr_ancient/persia_cover_cyrus_tomb.jpg',
  'darius the great': '/images/ocr_ancient/persia_gold_daric_coin.jpg',
  'leonidas of sparta': '/images/ocr_ancient/persia_leonidas_spartan_statue.jpg',
  'al-khwarizmi': '/units/ks2_early_islamic_baghdad/assets/al_khwarizmi_algebra_manuscript.jpg',
  'mariam al-asturlabi': '/units/ks2_early_islamic_baghdad/assets/islamic_brass_planispheric_astrolabe.jpg',
  'oba ewuare of benin': '/units/ks2_kingdom_of_benin/assets/ki_oba_ewuare_the_great.jpg',
  'queen idia of benin': '/units/ks2_kingdom_of_benin/assets/ki_queen_mother_idia.jpg',
  'pakal the great': '/units/ks2_maya_civilisation/assets/king_pakal_jade_funerary_mask.jpg',
  'lady six sky': '/units/ks2_maya_civilisation/assets/maya_enthroned_ruler_painted_relief.jpg',
  'the golden stresemann': '/images/aqa_conflict_interwar/ki_gustav_stresemann.jpg',
  'the land army ploughwoman': '/units/ks2_ww2/assets/land_girl_tractor_ww2.jpg',
  'olaudah equiano': '/images/ks3_fbe/fbe_l2_s3_olaudah_equiano_frontispiece_1789.jpg',
  'francis walsingham': '/images/aqa_elizabethan_england/ki_walsingham.jpg',
  'robert dudley': '/images/aqa_elizabethan_england/ki_robert_dudley.jpg',
  'henry fielding': '/images/crime_punishment/kt3_henry_fielding_portrait.jpg',
};

function buildExpandedPortraitMap() {
  const dataDir = path.join(ROOT, 'data');
  const exactMap = new Map();
  const cleanSingleMap = new Map();

  for (const f of fs.readdirSync(dataDir).filter((x) => x.endsWith('.json'))) {
    const unitId = f.replace(/\.json$/, '');
    if (!VALID_UNIT_IDS.has(unitId)) continue;
    let j;
    try {
      j = JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
    } catch (_) {
      continue;
    }
    for (const ki of Array.isArray(j.key_individuals) ? j.key_individuals : []) {
      if (!ki?.name) continue;
      const portrait = resolvePhysicalPortrait(ki.image_url || ki.image || '', unitId);
      if (!portrait) continue;
      const exactKey = String(ki.name).trim().toLowerCase();
      if (!exactMap.has(exactKey)) exactMap.set(exactKey, portrait);
      if (!String(ki.name).includes('&')) {
        const cleanKey = normalizeNameForPortraitMatch(ki.name);
        if (cleanKey && !cleanSingleMap.has(cleanKey)) cleanSingleMap.set(cleanKey, portrait);
      }
    }
  }

  const batchMap = new Map();
  for (const metaFile of ['.callsign_portraits_batch1_meta.json', '.callsign_portraits_batch2_meta.json', '.callsign_portraits_batch3_meta.json']) {
    const p = path.join(__dirname, metaFile);
    if (!fs.existsSync(p)) continue;
    try {
      const bm = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (Array.isArray(bm.localMatches)) {
        for (const m of bm.localMatches) {
          const res = resolvePhysicalPortrait(m.assetPath, '');
          if (res) batchMap.set(m.callsign.toLowerCase(), res);
        }
      } else if (bm.localMatches && typeof bm.localMatches === 'object') {
        for (const [cs, rel] of Object.entries(bm.localMatches)) {
          const res = resolvePhysicalPortrait(rel, '');
          if (res) batchMap.set(cs.toLowerCase(), res);
        }
      }
      for (const s of Object.values(bm.sourced || {})) {
        const res = resolvePhysicalPortrait(s.assetPath, '');
        if (res) batchMap.set(s.callsign.toLowerCase(), res);
      }
      for (const [cs, w] of Object.entries(bm.wikimedia || {})) {
        const res = resolvePhysicalPortrait(w.localPath, '');
        if (res) batchMap.set(cs.toLowerCase(), res);
      }
    } catch (_) {}
  }

  return function findPortrait(callsign, existingPortrait) {
    const lower = String(callsign || '').trim().toLowerCase();
    const alias = CURATED_PORTRAIT_ALIASES[lower];
    if (alias) {
      const resolved = resolvePhysicalPortrait(alias, '');
      if (resolved) return resolved;
    }
    if (batchMap.has(lower)) return batchMap.get(lower);
    if (existingPortrait) {
      const checked = resolvePhysicalPortrait(existingPortrait, '');
      if (checked) return checked;
    }
    if (exactMap.has(lower)) return exactMap.get(lower);
    const cleaned = normalizeNameForPortraitMatch(callsign);
    if (cleaned && cleanSingleMap.has(cleaned)) return cleanSingleMap.get(cleaned);
    return '';
  };
}

const ARCHETYPE_REWRITE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          callsign: { type: 'STRING' },
          kind: { type: 'STRING', enum: ALLOWED_KINDS },
          kindLabel: { type: 'STRING' },
          dates: { type: 'STRING' },
          tagline: { type: 'STRING' },
          teaser: { type: 'STRING' },
          microIntro: { type: 'STRING' },
          p1: { type: 'STRING' },
          p2: { type: 'STRING' },
          legacy: { type: 'STRING' },
        },
        required: [
          'callsign',
          'kind',
          'kindLabel',
          'dates',
          'tagline',
          'teaser',
          'microIntro',
          'p1',
          'p2',
          'legacy',
        ],
      },
    },
  },
  required: ['items'],
};

const PERSON_MICRO_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          callsign: { type: 'STRING' },
          microIntro: { type: 'STRING' },
        },
        required: ['callsign', 'microIntro'],
      },
    },
  },
  required: ['items'],
};

async function callGeminiJson(apiKey, prompt, schema) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.25,
            responseMimeType: 'application/json',
            responseSchema: schema,
          },
        }),
      },
    );

    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed?.items)) return parsed.items;
      throw new Error('Malformed JSON items array');
    }

    const errText = (await res.text()).slice(0, 250);
    if (attempt === 5) throw new Error(`Gemini failed (${res.status}): ${errText}`);
    const waitMs = attempt * 3500;
    console.warn(`   Retry ${attempt}/5 after HTTP ${res.status} (${waitMs}ms)...`);
    await new Promise((r) => setTimeout(r, waitMs));
  }
  return [];
}

async function rewriteArchetypeBatch(apiKey, batchItems) {
  const prompt = `You are the Chief Historian and Senior Curriculum Editor for The History Revision Hub (a British school history platform for ages 10–16).

Many Callsigns below are NOT a single anonymous person — some are historical roles, resistance movements, military units, inventions/breakthroughs, historical events, Greek deities, or famous nicknames of real people. Pupils noticed a few older bios felt odd because they read like an unnamed individual when the Callsign is actually a movement, ship, object, or myth.

Rewrite and classify ALL ${batchItems.length} Callsigns cleanly:
1. Return the EXACT \`callsign\` string for each item.
2. \`kind\` & \`kindLabel\`:
   - Real single named person or nickname of ONE specific real person (e.g. "The Duke of Wellington", "The Venerable Bede", "The Golden Stresemann"): kind = "person", kindLabel = "Historical Figure".
   - Group acting together or resistance network (e.g. "The White Rose", "The Freedom Rider", "The Little Rock Nine", "The Tolpuddle Martyr", "The Bryant and May Striker", "The Jarrow Marcher"): kind = "movement", kindLabel = "Resistance Movement" (or "Campaign & Movement").
   - Military unit, regiment, corps, vessel fleet (e.g. "The Dunkirk Little Ship", "The Portchester Garrison"): kind = "unit", kindLabel = "Military Unit" (or "Historical Role" if it's a single soldier role like "The Norman Archer" or "The RAMC Field Medic").
   - Invention, surgical device, scientific institution, text/idea (e.g. "The Thomas Splint", "The Armada Fireship", "The House of Wisdom", "The Iron Curtain", "The Marshall Planner"): kind = "breakthrough", kindLabel = "Historical Breakthrough" (or "Historical Concept" / "Historical Event" as best fits).
   - Named event/uprising (e.g. "The Berlin Airlift", "The Prague Spring"): kind = "event", kindLabel = "Historical Event".
   - Ancient deity (e.g. "Aphrodite"): kind = "myth", kindLabel = "Ancient Myth & Religion".
   - Representative historical job/post (e.g. "The Tudor Spymaster", "The Enigma Codebreaker", "The Suffragette Printer", "The Exoduster Pioneer", "The Homestead Sodbuster"): kind = "role", kindLabel = "Historical Role".
3. \`dates\`: CLEAN dates/period ONLY (e.g. "1942–1943", "1914–1918", "1588", "Ancient Greece", "1769–1852", "14th–15th Century"). NEVER put words like "Historical Role", "Historical Event", or "Historical Survey" inside \`dates\`.
4. \`tagline\`: Crisp 6–11 word subtitle.
5. \`teaser\`: Crisp 18–26 word plain-English summary.
6. \`p1\` (42–65 words) & \`p2\` (42–65 words): Natural, flowing British English (honour, organise, defence, civilisation).
   - CRITICAL: Sentence 1 of \`p1\` MUST immediately make clear what this Callsign is! If it is a movement, state it was a movement; if an invention or ship, state it was an invention or ship; if a specific person's nickname ("The Golden Stresemann"), name the real person ("Gustav Stresemann") right away; if "Aphrodite", explain clearly she was an ancient Greek goddess of love and beauty rather than a mortal figure.
7. \`legacy\` (20–38 words): Defining legacy sentence.
8. \`microIntro\`: EXACTLY ONE short third-person British Studio Historian spoken script (22–34 words total, 2 short sentences max). Reads naturally aloud when a pupil taps Listen! Spell out words naturally for speech ("World War Two" or "the Second World War", avoid "c.", "pts", hashtags #, or emojis).

ITEMS TO POLISH:
${JSON.stringify(batchItems, null, 2)}`;

  return callGeminiJson(apiKey, prompt, ARCHETYPE_REWRITE_SCHEMA);
}

async function authorPersonMicroBatch(apiKey, batchItems) {
  const prompt = `You are the British Studio Historian for The History Revision Hub (ages 10–16).

Write a crisp, engaging spoken \`microIntro\` for each of the following ${batchItems.length} Historical Callsigns.

RULES FOR \`microIntro\`:
1. Length: 22–34 words each (strictly 1 or 2 crisp sentences, ~8–11 seconds when spoken aloud).
2. Perspective: Natural THIRD-PERSON documentary historian ("Florence Nightingale was...", "Andreas Vesalius transformed...").
3. Content: Immediately tell the pupil who they were and give one unforgettable historical hook or breakthrough from their verified notes.
4. Spoken-friendly British English: Avoid abbreviations like "c.", "pts", "Dr.", "St." (write "around", "Doctor", "Saint", "the First World War", "the Second World War"), zero emojis, zero hashtags (#), zero school names.
5. Return the EXACT \`callsign\` string provided.

CALLSIGNS:
${JSON.stringify(batchItems, null, 2)}`;

  return callGeminiJson(apiKey, prompt, PERSON_MICRO_SCHEMA);
}

function needsArchetypeRewrite(cs) {
  return cs.startsWith('The ') || cs === 'Aphrodite' || cs === 'Exoduster Pioneer' || cs === 'Homestead Sodbuster';
}

function normalizeKindLabel(rawKind, rawLabel, cs) {
  const kind = ALLOWED_KINDS.includes(rawKind) ? rawKind : 'role';
  const cleanedLabel = cleanFieldText(rawLabel || '');
  if (cleanedLabel && cleanedLabel.length <= 32) return { kind, kindLabel: cleanedLabel };
  return { kind, kindLabel: KIND_LABEL_MAP[kind] || 'Historical Figure' };
}

async function main() {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY');

  const existing = JSON.parse(fs.readFileSync(DOSSIERS_PATH, 'utf8'));
  const findPortrait = buildExpandedPortraitMap();

  let cache = {};
  if (fs.existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    } catch (_) {
      cache = {};
    }
  }

  const archetypeQueue = [];
  const personQueue = [];

  for (const cs of MASTER_HISTORICAL_CALLSIGNS) {
    const cur = existing[cs];
    if (!cur) throw new Error(`Missing existing dossier for ${cs}`);
    const c = cache[cs];
    const hasDone =
      c &&
      c.microIntro &&
      c.kind &&
      c.kindLabel &&
      (!needsArchetypeRewrite(cs) || (c.p1 && c.p2 && c.legacy));
    if (hasDone) continue;

    if (needsArchetypeRewrite(cs)) {
      archetypeQueue.push({
        callsign: cs,
        era: cur.era,
        currentDates: cur.dates,
        currentP1: cur.p1,
        currentP2: cur.p2,
        currentLegacy: cur.legacy,
      });
    } else {
      personQueue.push({
        callsign: cs,
        era: cur.era,
        dates: cleanDatesText(cur.dates),
        teaser: cur.teaser,
        legacy: cur.legacy,
      });
    }
  }

  console.log(
    `Phase 1 Dossier Polish: ${archetypeQueue.length} non-person/archetype rewrites, ${personQueue.length} person micro-intros remaining.`,
  );

  let saveQueue = Promise.resolve();
  const persistCache = () => {
    saveQueue = saveQueue.then(() => {
      fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2) + '\n', 'utf8');
    });
    return saveQueue;
  };

  async function runPool(items, batchSize, concurrency, fn, label) {
    const batches = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    let idx = 0;
    let done = 0;
    async function worker(wid) {
      if (wid > 0) await new Promise((r) => setTimeout(r, wid * 350));
      while (idx < batches.length) {
        const myIdx = idx++;
        if (myIdx >= batches.length) break;
        const batch = batches[myIdx];
        const res = await fn(batch);
        const resMap = new Map(res.map((r) => [String(r.callsign || '').trim(), r]));
        for (const item of batch) {
          const out = resMap.get(item.callsign);
          if (!out) {
            console.warn(`   [${label}] Missing item for ${item.callsign}`);
            continue;
          }
          if (label === 'Archetypes') {
            const { kind, kindLabel } = normalizeKindLabel(out.kind, out.kindLabel, item.callsign);
            cache[item.callsign] = {
              kind,
              kindLabel,
              dates: cleanDatesText(out.dates),
              tagline: cleanFieldText(out.tagline),
              teaser: cleanFieldText(out.teaser),
              microIntro: cleanFieldText(out.microIntro),
              p1: cleanFieldText(out.p1),
              p2: cleanFieldText(out.p2),
              legacy: cleanFieldText(out.legacy),
            };
          } else {
            cache[item.callsign] = {
              kind: 'person',
              kindLabel: 'Historical Figure',
              dates: cleanDatesText(item.dates),
              microIntro: cleanFieldText(out.microIntro),
            };
          }
        }
        await persistCache();
        done++;
        console.log(`   [${label} ${done}/${batches.length}] cached=${Object.keys(cache).length}`);
      }
    }
    if (batches.length > 0) {
      await Promise.all(Array.from({ length: Math.min(concurrency, batches.length) }, (_, w) => worker(w)));
    }
  }

  await runPool(archetypeQueue, 12, 4, (b) => rewriteArchetypeBatch(apiKey, b), 'Archetypes');
  await runPool(personQueue, 18, 5, (b) => authorPersonMicroBatch(apiKey, b), 'Persons');

  // Single-item retry if anything was omitted
  for (const cs of MASTER_HISTORICAL_CALLSIGNS) {
    if (!cache[cs]?.microIntro) {
      console.log(`Retrying single missing Callsign: ${cs}`);
      const cur = existing[cs];
      if (needsArchetypeRewrite(cs)) {
        const res = await rewriteArchetypeBatch(apiKey, [
          {
            callsign: cs,
            era: cur.era,
            currentDates: cur.dates,
            currentP1: cur.p1,
            currentP2: cur.p2,
            currentLegacy: cur.legacy,
          },
        ]);
        const out = res[0];
        const { kind, kindLabel } = normalizeKindLabel(out.kind, out.kindLabel, cs);
        cache[cs] = {
          kind,
          kindLabel,
          dates: cleanDatesText(out.dates),
          tagline: cleanFieldText(out.tagline),
          teaser: cleanFieldText(out.teaser),
          microIntro: cleanFieldText(out.microIntro),
          p1: cleanFieldText(out.p1),
          p2: cleanFieldText(out.p2),
          legacy: cleanFieldText(out.legacy),
        };
      } else {
        const res = await authorPersonMicroBatch(apiKey, [
          {
            callsign: cs,
            era: cur.era,
            dates: cleanDatesText(cur.dates),
            teaser: cur.teaser,
            legacy: cur.legacy,
          },
        ]);
        const out = res[0];
        cache[cs] = {
          kind: 'person',
          kindLabel: 'Historical Figure',
          dates: cleanDatesText(cur.dates),
          microIntro: cleanFieldText(out.microIntro),
        };
      }
      await persistCache();
    }
  }

  // Assemble final 472 dossiers + compact Worker audio facts
  const finalDossiers = {};
  const compactWorkerFacts = {};
  let portraitCount = 0;

  MASTER_HISTORICAL_CALLSIGNS.forEach((cs, idx) => {
    const cur = existing[cs];
    const p1c = cache[cs];
    const isArch = needsArchetypeRewrite(cs);
    const slug = slugifyCallsign(cs);
    const audioVoice = idx % 2 === 0 ? 'male_historian' : 'female_historian';
    const unitId = VALID_UNIT_IDS.has(cur.unitId) ? cur.unitId : '';
    const unitLabel = unitId ? UNIT_TITLE_REGISTRY[unitId].title : '';
    const portrait = findPortrait(cs, cur.portrait);
    if (portrait) portraitCount++;

    const kind = ALLOWED_KINDS.includes(p1c?.kind) ? p1c.kind : isArch ? 'role' : 'person';
    const kindLabel = cleanFieldText(p1c?.kindLabel || KIND_LABEL_MAP[kind] || 'Historical Figure');

    finalDossiers[cs] = {
      slug,
      kind,
      kindLabel,
      monogram: cur.monogram,
      era: cleanFieldText(cur.era),
      dates: cleanDatesText(p1c?.dates || cur.dates),
      tagline: cleanFieldText((isArch && p1c?.tagline) || cur.tagline),
      teaser: cleanFieldText((isArch && p1c?.teaser) || cur.teaser),
      microIntro: cleanFieldText(p1c.microIntro),
      p1: cleanFieldText((isArch && p1c?.p1) || cur.p1),
      p2: cleanFieldText((isArch && p1c?.p2) || cur.p2),
      legacy: cleanFieldText((isArch && p1c?.legacy) || cur.legacy),
      audioFacts: (cur.audioFacts || []).map(cleanFieldText),
      audioPath: `/audio/callsigns/${slug}.mp3`,
      fullAudioPath: `/audio/callsigns/${slug}_full.mp3`,
      audioVoice,
      unitId,
      unitLabel,
      portrait,
    };

    compactWorkerFacts[cs] = {
      era: finalDossiers[cs].era,
      dates: finalDossiers[cs].dates,
      facts: finalDossiers[cs].audioFacts,
    };
  });

  fs.writeFileSync(DOSSIERS_PATH, JSON.stringify(finalDossiers, null, 2) + '\n', 'utf8');
  const workerJs = `// Auto-generated by scripts/polish_callsign_dossiers.mjs — compact verified historical facts for Cloudflare Worker Podium Audio.\nexport const CALLSIGN_AUDIO_FACTS = ${JSON.stringify(compactWorkerFacts)};\n`;
  fs.writeFileSync(OUT_WORKER_JS_PATH, workerJs, 'utf8');

  console.log(
    `DONE: Updated ${Object.keys(finalDossiers).length} Callsign dossiers (${portraitCount} portraits wired) and compact Worker facts.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
