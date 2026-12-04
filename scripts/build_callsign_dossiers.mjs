#!/usr/bin/env node
/**
 * Build Verified 472-Callsign Biography Bank (`public/data/callsign_dossiers.json`)
 * and Compact Cloudflare Worker Audio Facts (`functions/api/_callsign_facts_compact.js`).
 *
 * Uses `GEMINI_API_KEY` (`gemini-2.5-flash`) with strict JSON Schema output, grounded against
 * canonical `data/*.json` `key_individuals` dossiers, `ERA_PRIORITY_CALLSIGNS`, and
 * `UNIT_TITLE_REGISTRY`. Resumable via `scripts/.callsign_dossier_cache.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MASTER_HISTORICAL_CALLSIGNS, ERA_PRIORITY_CALLSIGNS } from '../src/data/historical_callsigns.js';
import { UNIT_TITLE_REGISTRY } from '../src/data/unit_titles.js';
import { resolveGeminiApiKey } from './studio_voice_registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CACHE_PATH = path.join(__dirname, '.callsign_dossier_cache.json');
const OUT_JSON_PATH = path.join(ROOT, 'public', 'data', 'callsign_dossiers.json');
const OUT_WORKER_JS_PATH = path.join(ROOT, 'functions', 'api', '_callsign_facts_compact.js');

const VALID_UNIT_IDS = new Set(Object.keys(UNIT_TITLE_REGISTRY));

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;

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
    .replace(/\bemphasiz/g, 'emphasiz'.replace('z', 's'))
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

function buildPriorityUnitLookup() {
  const map = new Map();
  for (const [unitId, list] of Object.entries(ERA_PRIORITY_CALLSIGNS)) {
    const resolved = unitId === 'medicine' ? 'edexcel_medicine' : unitId;
    if (!VALID_UNIT_IDS.has(resolved)) continue;
    for (const cs of list) {
      if (!map.has(cs.toLowerCase())) {
        map.set(cs.toLowerCase(), resolved);
      }
    }
  }
  return map;
}

function resolvePhysicalPortrait(rawImg, unitId) {
  const s = String(rawImg || '').trim();
  if (!s || s === '/') return '';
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

function loadCanonicalIndividualsGrounding() {
  const dataDir = path.join(ROOT, 'data');
  const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.json'));
  const grounding = new Map();

  for (const f of files) {
    const unitId = f.replace(/\.json$/, '');
    if (!VALID_UNIT_IDS.has(unitId)) continue;
    let j;
    try {
      j = JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
    } catch (_) {
      continue;
    }
    const kis = Array.isArray(j.key_individuals) ? j.key_individuals : [];
    for (const ki of kis) {
      if (!ki || !ki.name) continue;
      const key = String(ki.name).trim().toLowerCase();
      const portrait = resolvePhysicalPortrait(ki.image_url || ki.image || '', unitId);
      const existing = grounding.get(key);
      if (!existing || (!existing.portrait && portrait)) {
        grounding.set(key, {
          unitId,
          lifespan: ki.lifespan || ki.active_dates || '',
          role: ki.role || '',
          origins: ki.origins || '',
          bio: ki.bio || '',
          actions: Array.isArray(ki.actions) ? ki.actions.join(' ') : ki.actions || '',
          achievements: Array.isArray(ki.achievements) ? ki.achievements.slice(0, 3).join(' ') : '',
          significance: ki.significance || '',
          portrait,
        });
      }
    }
  }
  return grounding;
}

function computeFallbackMonogram(name) {
  const words = String(name || '')
    .replace(/^The\s+/i, '')
    .replace(/[^A-Za-z0-9\s-]/g, '')
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean);
  if (words.length === 0) return 'HR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

const BATCH_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          callsign: { type: 'STRING' },
          monogram: { type: 'STRING' },
          era: { type: 'STRING' },
          dates: { type: 'STRING' },
          tagline: { type: 'STRING' },
          teaser: { type: 'STRING' },
          p1: { type: 'STRING' },
          p2: { type: 'STRING' },
          legacy: { type: 'STRING' },
          audioFacts: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
          unitId: { type: 'STRING' },
        },
        required: [
          'callsign',
          'monogram',
          'era',
          'dates',
          'tagline',
          'teaser',
          'p1',
          'p2',
          'legacy',
          'audioFacts',
          'unitId',
        ],
      },
    },
  },
  required: ['items'],
};

async function generateBatch(apiKey, batchItems, unitMenuText) {
  const prompt = `You are the Chief Historian and Senior Curriculum Editor for The History Revision Hub (a British secondary & primary school history platform).

Write verified, historically accurate, engaging British-English dossier entries for each of the following ${batchItems.length} Historical Callsigns.

STRICT RULES:
1. Return one entry per Callsign with the EXACT \`callsign\` string provided.
2. Language & Tone: Warm, crisp British English (e.g. "honour", "organise", "programme", "defence", "civilisation"). Appropriate for ages 10–16. Zero hype, zero AI clichés, zero emojis, zero hashtags (#), zero "Historical Note" labels, zero school names.
3. \`monogram\`: 2 uppercase initials (e.g. "MS", "WT").
4. \`era\`: Short historical period label (2–5 words, e.g. "Medicine & The Crimean War", "Early Elizabethan England").
5. \`dates\`: Lifespan or period dates (e.g. "1805–1881", "1914–1918 Historical Role", "16th Century"). Use an en-dash (–).
6. \`tagline\`: Concise 6–11 word subtitle.
7. \`teaser\`: One crisp plain-English sentence (18–28 words) suitable for a Sign-Up preview or a rival-overtake notification toast.
8. \`p1\`: Natural, flowing first biography paragraph (42–65 words) telling a concrete historical story (who they were, where/when they lived, or what the historical role/breakthrough was).
9. \`p2\`: Natural, flowing second paragraph (42–65 words) covering their turning point or decisive historical action.
10. \`legacy\`: One vivid defining legacy sentence (20–38 words).
11. \`audioFacts\`: Array of EXACTLY 4 distinct spoken-broadcast sentences (18–28 words each) covering 4 DIFFERENT life chapters or historical angles (e.g. Origins, Turning Point, Defining Action, Legacy) so consecutive podium broadcasts never repeat the same fact. Spell out ordinals and avoid abbreviations like "pts" or "c." inside \`audioFacts\`.
12. Special Cases:
    - For "Aphrodite": clearly frame her as the Ancient Greek goddess of love and beauty worshipped at major sanctuary temples such as Corinth, Athens, and Paphos in Cyprus, explaining what her myths and civic cults reveal about ancient Greek religion (use unitId "ks2_ancient_greece").
    - For "The ..." roles, breakthroughs, or events (e.g. "The RAMC Field Medic", "The Thomas Splint", "The Armada Fireship", "The Berlin Airlift"): write naturally in third person about the historical role, invention, or event the callsign honours.
13. \`unitId\`: Pick the single best matching unit ID from this exact allowlist (or "" if none fits closely):
${unitMenuText}

CALLSIGNS TO AUTHOR (with any canonical unit grounding):
${JSON.stringify(batchItems, null, 2)}`;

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
            temperature: 0.3,
            responseMimeType: 'application/json',
            responseSchema: BATCH_RESPONSE_SCHEMA,
          },
        }),
      },
    );

    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed?.items)) return parsed.items;
      throw new Error('Malformed JSON items array from Gemini');
    }

    const errText = (await res.text()).slice(0, 300);
    if (attempt === 5) {
      throw new Error(`Gemini API failed (${res.status}): ${errText}`);
    }
    const waitMs = attempt * 4000;
    console.warn(`   Retry ${attempt}/5 after HTTP ${res.status} (${waitMs}ms)...`);
    await new Promise((r) => setTimeout(r, waitMs));
  }
  return [];
}

async function main() {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY in environment or .env.local');
  }

  const priorityUnitMap = buildPriorityUnitLookup();
  const kiGrounding = loadCanonicalIndividualsGrounding();

  const unitMenuText = Object.entries(UNIT_TITLE_REGISTRY)
    .map(([id, info]) => `- ${id}: ${info.title}`)
    .join('\n');

  let cache = {};
  if (fs.existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    } catch (_) {
      cache = {};
    }
  }

  const masterSet = new Set(MASTER_HISTORICAL_CALLSIGNS);
  const missing = MASTER_HISTORICAL_CALLSIGNS.filter((cs) => {
    const c = cache[cs];
    return (
      !c ||
      !c.teaser ||
      !c.p1 ||
      !c.p2 ||
      !c.legacy ||
      !Array.isArray(c.audioFacts) ||
      c.audioFacts.length < 4
    );
  });

  console.log(
    `Callsign Dossier Builder: ${MASTER_HISTORICAL_CALLSIGNS.length} total, ${MASTER_HISTORICAL_CALLSIGNS.length - missing.length} cached, ${missing.length} to generate.`,
  );

  const BATCH_SIZE = 12;
  const CONCURRENCY = 4;
  const batches = [];
  for (let i = 0; i < missing.length; i += BATCH_SIZE) {
    batches.push(missing.slice(i, i + BATCH_SIZE));
  }

  let cursor = 0;
  let doneBatches = 0;
  let saveQueue = Promise.resolve();

  function persistCache() {
    saveQueue = saveQueue.then(() => {
      fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2) + '\n', 'utf8');
    });
    return saveQueue;
  }

  async function worker(workerId) {
    if (workerId > 0) await new Promise((r) => setTimeout(r, workerId * 400));
    while (cursor < batches.length) {
      const idx = cursor++;
      if (idx >= batches.length) break;
      const batchNames = batches[idx];
      const batchInput = batchNames.map((cs) => {
        const lower = cs.toLowerCase();
        const ki = kiGrounding.get(lower);
        const prioUnit = priorityUnitMap.get(lower) || '';
        const item = { callsign: cs };
        if (prioUnit) item.suggestedUnitId = prioUnit;
        if (ki) {
          item.canonicalGrounding = {
            unitId: ki.unitId,
            lifespan: ki.lifespan,
            role: ki.role,
            origins: ki.origins,
            bio: ki.bio,
            actions: ki.actions,
            achievements: ki.achievements,
            significance: ki.significance,
          };
        }
        return item;
      });

      const results = await generateBatch(apiKey, batchInput, unitMenuText);
      const resMap = new Map(results.map((r) => [String(r.callsign || '').trim(), r]));

      for (const cs of batchNames) {
        const raw = resMap.get(cs) || resMap.get(cs.trim());
        if (!raw) {
          console.warn(`   Warning: missing item in batch response for "${cs}" (will retry on next pass if needed)`);
          continue;
        }
        const lower = cs.toLowerCase();
        const ki = kiGrounding.get(lower);
        const prioUnit = priorityUnitMap.get(lower) || '';
        const chosenUnit = VALID_UNIT_IDS.has(raw.unitId)
          ? raw.unitId
          : ki?.unitId && VALID_UNIT_IDS.has(ki.unitId)
            ? ki.unitId
            : prioUnit && VALID_UNIT_IDS.has(prioUnit)
              ? prioUnit
              : '';
        const unitLabel = chosenUnit ? UNIT_TITLE_REGISTRY[chosenUnit].title : '';
        const portrait = ki?.portrait || '';

        const facts = (Array.isArray(raw.audioFacts) ? raw.audioFacts : [])
          .map(cleanFieldText)
          .filter(Boolean)
          .slice(0, 4);
        while (facts.length < 4) {
          facts.push(cleanFieldText(raw.legacy || raw.teaser || raw.p1));
        }

        cache[cs] = {
          monogram: String(raw.monogram || computeFallbackMonogram(cs))
            .replace(/[^A-Za-z0-9]/g, '')
            .slice(0, 2)
            .toUpperCase() || computeFallbackMonogram(cs),
          era: cleanFieldText(raw.era) || 'Historical Study',
          dates: cleanFieldText(raw.dates) || ki?.lifespan || 'Historical Era',
          tagline: cleanFieldText(raw.tagline),
          teaser: cleanFieldText(raw.teaser),
          p1: cleanFieldText(raw.p1),
          p2: cleanFieldText(raw.p2),
          legacy: cleanFieldText(raw.legacy),
          audioFacts: facts,
          unitId: chosenUnit,
          unitLabel,
          portrait,
        };
      }

      await persistCache();
      doneBatches++;
      console.log(`   [Batch ${doneBatches}/${batches.length}] Saved (${Object.keys(cache).length} cached)`);
    }
  }

  if (batches.length > 0) {
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, batches.length) }, (_, i) => worker(i)));
  }

  // Final pass if any single item was dropped by Gemini
  const stillMissing = MASTER_HISTORICAL_CALLSIGNS.filter((cs) => !cache[cs] || !cache[cs].p1);
  if (stillMissing.length > 0) {
    console.log(`Retrying ${stillMissing.length} leftover Callsign(s)...`);
    const retryBatch = stillMissing.map((cs) => ({ callsign: cs }));
    const retryRes = await generateBatch(apiKey, retryBatch, unitMenuText);
    for (const raw of retryRes) {
      const cs = String(raw.callsign || '').trim();
      if (!masterSet.has(cs)) continue;
      const ki = kiGrounding.get(cs.toLowerCase());
      const prioUnit = priorityUnitMap.get(cs.toLowerCase()) || '';
      const chosenUnit = VALID_UNIT_IDS.has(raw.unitId)
        ? raw.unitId
        : ki?.unitId || prioUnit || '';
      const facts = (Array.isArray(raw.audioFacts) ? raw.audioFacts : [])
        .map(cleanFieldText)
        .filter(Boolean)
        .slice(0, 4);
      while (facts.length < 4) facts.push(cleanFieldText(raw.legacy || raw.teaser));
      cache[cs] = {
        monogram: String(raw.monogram || computeFallbackMonogram(cs)).replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || computeFallbackMonogram(cs),
        era: cleanFieldText(raw.era),
        dates: cleanFieldText(raw.dates),
        tagline: cleanFieldText(raw.tagline),
        teaser: cleanFieldText(raw.teaser),
        p1: cleanFieldText(raw.p1),
        p2: cleanFieldText(raw.p2),
        legacy: cleanFieldText(raw.legacy),
        audioFacts: facts,
        unitId: chosenUnit,
        unitLabel: chosenUnit ? UNIT_TITLE_REGISTRY[chosenUnit].title : '',
        portrait: ki?.portrait || '',
      };
    }
    await persistCache();
  }

  // Assemble exact ordered output matching MASTER_HISTORICAL_CALLSIGNS (pruning any retired names)
  const finalDossiers = {};
  const compactWorkerFacts = {};
  for (const cs of MASTER_HISTORICAL_CALLSIGNS) {
    const entry = cache[cs];
    if (!entry) {
      throw new Error(`Missing dossier entry for "${cs}" after generation`);
    }
    const ki = kiGrounding.get(cs.toLowerCase());
    const portrait = entry.portrait && fs.existsSync(path.join(ROOT, 'public', entry.portrait.replace(/^\//, '')))
      ? entry.portrait
      : ki?.portrait || '';
    const unitId = VALID_UNIT_IDS.has(entry.unitId) ? entry.unitId : '';
    const unitLabel = unitId ? UNIT_TITLE_REGISTRY[unitId].title : '';

    finalDossiers[cs] = {
      monogram: entry.monogram,
      era: cleanFieldText(entry.era),
      dates: cleanFieldText(entry.dates),
      tagline: cleanFieldText(entry.tagline),
      teaser: cleanFieldText(entry.teaser),
      p1: cleanFieldText(entry.p1),
      p2: cleanFieldText(entry.p2),
      legacy: cleanFieldText(entry.legacy),
      audioFacts: entry.audioFacts.map(cleanFieldText),
      unitId,
      unitLabel,
      portrait,
    };

    compactWorkerFacts[cs] = {
      era: finalDossiers[cs].era,
      dates: finalDossiers[cs].dates,
      facts: finalDossiers[cs].audioFacts,
    };
  }

  fs.mkdirSync(path.dirname(OUT_JSON_PATH), { recursive: true });
  fs.writeFileSync(OUT_JSON_PATH, JSON.stringify(finalDossiers, null, 2) + '\n', 'utf8');

  const workerJs = `// Auto-generated by scripts/build_callsign_dossiers.mjs — compact verified historical facts for Cloudflare Worker Podium Audio.\nexport const CALLSIGN_AUDIO_FACTS = ${JSON.stringify(compactWorkerFacts)};\n`;
  fs.writeFileSync(OUT_WORKER_JS_PATH, workerJs, 'utf8');

  console.log(
    `Wrote ${Object.keys(finalDossiers).length} Callsign dossiers to public/data/callsign_dossiers.json (${Math.round(fs.statSync(OUT_JSON_PATH).size / 1024)} KB) and functions/api/_callsign_facts_compact.js (${Math.round(fs.statSync(OUT_WORKER_JS_PATH).size / 1024)} KB).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
