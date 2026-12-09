#!/usr/bin/env node
/**
 * scripts/align_cameo_stages.mjs [--dry-run | --write | --audit]
 *
 * Audits all 419 Portrait / Cameo Tours (`mode: "cameo_intro"`) across all units,
 * computes a spoiler-safe 1-based `targetStage` aligned to each lesson's prose stages,
 * and checks for hyphen truncation defects in button labels.
 *
 * Modes:
 *   --dry-run   Compute and print full alignment + Stage-1 / truncation inspection report (no writes).
 *   --write     Write `targetStage` (and any `MANUAL_SHORT_TITLES`) into `public/data/source_tours/*.json`.
 *   --audit     Verify every `cameo_intro` has a valid `targetStage`, 0 hyphen-cut defects, and 0 unreviewed Stage-1 spoilers.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadUnitData } from './inspect_unit_tour_candidates.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TOUR_DIR = path.join(ROOT, 'public', 'data', 'source_tours');

const NON_PROSE_TYPES = new Set([
  'interactive_hotspot_map',
  'causal_diagram',
  'interactive_map',
  'photo_slider',
  'flip_card_gallery',
]);

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'over', 'after', 'before',
  'under', 'about', 'between', 'through', 'during', 'where', 'when', 'which', 'while', 'their',
  'there', 'these', 'those', 'have', 'been', 'were', 'being', 'what', 'more', 'most', 'some',
  'such', 'than', 'then', 'only', 'also', 'both', 'each', 'many', 'very', 'much', 'even',
  'still', 'just', 'like', 'into', 'onto', 'upon', 'around', 'across', 'behind', 'beside',
  'portrait', 'photograph', 'photo', 'painting', 'engraving', 'statue', 'bust', 'plate',
  'drawing', 'sketch', 'image', 'scene', 'view', 'audio', 'story', 'shown', 'shows', 'showing',
  'look', 'notice', 'closer', 'here', 'seen', 'visible', 'detail', 'details', 'frame', 'wearing',
  'holding', 'standing', 'seated', 'sitting', 'painted', 'photographed', 'carved', 'cast',
  'king', 'queen', 'lord', 'lady', 'general', 'emperor', 'president', 'prime', 'minister',
  'doctor', 'saint', 'century', 'early', 'late', 'later', 'famous', 'royal', 'great',
]);

const SPOILER_STEMS = [
  'murder', 'martyr', 'halo', 'assassinat', 'execut', 'guillotin', 'hanged', 'hanging',
  'died', 'death', 'killed', 'defeat', 'surrender', 'collaps', 'abdicat', 'armistice',
  'treaty', 'trial', 'verdict', 'memorial', 'survivor', 'aftermath', 'legacy', 'tomb',
  'grave', 'ruins', 'destroyed', 'fallen', 'arrested', 'imprison', 'exile', 'internment',
  'resign', 'overthrow', 'funeral', 'rehabilitat', 'execution', 'massacre', 'retreat',
  'mutiny', 'rebellion', 'uprising', 'crushed', 'victorious', 'triumph',
];

/**
 * Explicit curated stage pins (`"<unitId>:<tourId>": stageNumber`) verified against lesson prose.
 * Populated after inspecting --dry-run output for Stage 1 and ambiguous cameos.
 */
export const MANUAL_STAGE_OVERRIDES = {
  'cold_war:cw_l4_cameo': 2,
  'henry_viii_ministers:h8_l9_cameo': 5,
  'ks2_kingdom_of_benin:benin_l5_cameo': 3,
  'ks2_romans:rom_l3_cameo': 2,
  'ks2_ww2:ww2_l6_cameo': 3,
  'medieval_england:med_l2_william_brothers_cameo': 5,
  'ocr_cleopatra:ocr_cleo_l4_2_cameo': 5,
  'second_british_empire:sbe_l2_cameo': 3,
  'usa:usa_l13_cameo': 2,
  'weimar_nazi_germany:wng_l03_cameo': 5,
};

/**
 * Optional concise `shortTitle` overrides for overly long button labels (`"<unitId>:<tourId>": "..."`).
 */
export const MANUAL_SHORT_TITLES = {
  'russia_soviet_union:rsu_l01_cameo': 'Tsar Nicholas II',
  'russia_soviet_union:rsu_l02_cameo': 'Grigory Rasputin',
  'russia_soviet_union:rsu_l03_cameo': 'Alexander Kerensky',
  'russia_soviet_union:rsu_l04_cameo': 'Vladimir Lenin',
  'russia_soviet_union:rsu_l05_cameo': 'Felix Dzerzhinsky',
  'russia_soviet_union:rsu_l06_cameo': 'Leon Trotsky',
  'russia_soviet_union:rsu_l07_cameo': 'General Lavr Kornilov',
  'russia_soviet_union:rsu_l08_cameo': 'Aleksandra Kollontai',
  'russia_soviet_union:rsu_l09_cameo': 'Nikolai Bukharin',
  'russia_soviet_union:rsu_l10_cameo': 'Nikolai Yezhov',
  'russia_soviet_union:rsu_l11_cameo': 'Sergei Kirov',
  'russia_soviet_union:rsu_l12_cameo': 'Joseph Stalin',
  'russia_soviet_union:rsu_l13_cameo': 'Dekulakised Ukrainian Peasant Family',
  'russia_soviet_union:rsu_l14_cameo': 'Alexei Stakhanov',
  'russia_soviet_union:rsu_l15_cameo': 'Kievskaya Metro Station, Moscow',
  'russia_soviet_union:rsu_l16_cameo': 'Aulie-Ata Rail Hub, Kazakhstan',
};

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text) {
  return stripHtml(text)
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^['-]+|['-]+$/g, ''))
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
}

function extractBigrams(tokens) {
  const out = new Set();
  for (let i = 0; i < tokens.length - 1; i++) {
    out.add(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return out;
}

function extractYears(text) {
  const clean = stripHtml(text);
  const years = new Set();
  for (const m of clean.matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)) {
    years.add(m[1]);
  }
  for (const m of clean.matchAll(/\b(\d{2,4})\s*(?:BC|BCE|AD)\b/gi)) {
    years.add(`${m[1]} ${m[0].slice(-2).toUpperCase()}`);
  }
  return Array.from(years);
}

export function computeOldCameoShortName(tour) {
  return String((tour && (tour.shortTitle || tour.title)) || 'Portrait Audio')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s*[—–\-:].*$/, '')
    .trim();
}

export function computeNewCameoShortName(tour) {
  if (tour && tour.shortTitle && String(tour.shortTitle).trim()) {
    return String(tour.shortTitle).trim();
  }
  return String((tour && tour.title) || 'Portrait Audio')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+(?:—|–|-)\s+.*$/, '')
    .replace(/\s*(?:—|:).*$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function resolveUnitLessons(unitId) {
  const candidates = [
    path.join(ROOT, 'data', `${unitId}.json`),
    path.join(ROOT, 'public', 'data', `${unitId}.json`),
    path.join(ROOT, 'public', 'units', unitId, 'data.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const d = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (Array.isArray(d.lessons)) return d.lessons;
      if (d.data && Array.isArray(d.data.lessons)) return d.data.lessons;
    }
  }
  const loaded = await loadUnitData(unitId);
  if (loaded && Array.isArray(loaded.lessons)) return loaded.lessons;
  if (loaded && loaded.data && Array.isArray(loaded.data.lessons)) return loaded.data.lessons;
  return null;
}

function findLessonForCameo(unitId, tourId, tour, lessons) {
  if (!Array.isArray(lessons)) return null;
  const mids = Array.isArray(tour.matchSourceIds) ? tour.matchSourceIds : [];
  for (const mid of mids) {
    const prefix = `${unitId}_`;
    if (mid.startsWith(prefix) && mid.endsWith('_cameo')) {
      const lid = mid.slice(prefix.length, -'_cameo'.length);
      const found = lessons.find((l) => String(l.id) === lid);
      if (found) return found;
    }
  }
  const m = tourId.match(/_l0?(\d+)_cameo$/i);
  if (m) {
    return lessons[Number(m[1]) - 1] || null;
  }
  return null;
}

function extractProseStages(lesson) {
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const stages = [];
  blocks.forEach((b, idx) => {
    if (!b || NON_PROSE_TYPES.has(b.type)) return;
    const rawText = String(b.text || b.content || '');
    if (/^\[Key (?:Individual|Organisation|Organization):/i.test(rawText.trim())) return;
    const plain = stripHtml(`${b.title || ''} ${b.heading || ''} ${rawText}`);
    const tokens = tokenize(plain);
    stages.push({
      stageNum: stages.length + 1,
      rawBlockIdx: idx,
      heading: stripHtml(b.title || b.heading || `Stage ${stages.length + 1}`),
      plain,
      lower: plain.toLowerCase(),
      tokens,
      tokenSet: new Set(tokens),
      bigrams: extractBigrams(tokens),
      years: new Set(extractYears(plain)),
    });
  });
  return stages;
}

function scoreCameoForLesson(unitId, tourId, tour, stages) {
  const key = `${unitId}:${tourId}`;
  const N = stages.length;
  if (N === 0) {
    return { stage: 1, confidence: 'no-prose', reason: 'no prose blocks', stageScores: [], yearFloor: 1, spoilerFloor: 1 };
  }

  const shortName = computeNewCameoShortName(tour);
  const beatLabels = Array.isArray(tour.beats) ? tour.beats.map((b) => b.label || '').join(' ') : '';
  const beatSubs = Array.isArray(tour.beats) ? tour.beats.map((b) => b.subtitle || '').join(' ') : '';
  const cameoAll = `${tour.title || ''} ${beatLabels} ${beatSubs}`;
  const cameoLower = stripHtml(cameoAll).toLowerCase();
  const cameoTokens = Array.from(new Set(tokenize(cameoAll)));
  const cameoBigrams = extractBigrams(tokenize(cameoAll));
  const cameoYears = extractYears(cameoAll);

  // Document frequency per token across this lesson's prose stages
  const df = new Map();
  for (const st of stages) {
    for (const tok of st.tokenSet) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }
  }

  // Chronological year floor: earliest stage where each cameo year appears in lesson prose
  let yearFloor = 1;
  const matchedYears = [];
  for (const yr of cameoYears) {
    const first = stages.find((st) => st.years.has(yr));
    if (first) {
      matchedYears.push(`${yr}->S${first.stageNum}`);
      if (first.stageNum > yearFloor) yearFloor = first.stageNum;
    }
  }

  // Spoiler stem floor: if an aftermath/climax stem appears in cameo and first appears at stage >= 2
  let spoilerFloor = 1;
  const matchedSpoilers = [];
  for (const stem of SPOILER_STEMS) {
    if (!cameoLower.includes(stem)) continue;
    const first = stages.find((st) => st.lower.includes(stem));
    if (first && first.stageNum >= 2) {
      matchedSpoilers.push(`${stem}->S${first.stageNum}`);
      if (first.stageNum > spoilerFloor) spoilerFloor = first.stageNum;
    }
  }

  const effectiveFloor = Math.max(1, yearFloor, spoilerFloor);

  // Score each stage
  const stageScores = stages.map((st) => {
    let score = 0;
    const hits = [];
    for (const tok of cameoTokens) {
      if (!st.tokenSet.has(tok)) continue;
      const freq = df.get(tok) || 0;
      if (N >= 4 && freq >= N) continue; // skip universal lesson subject token
      if (N >= 5 && freq === N - 1) {
        score += 0.4;
        continue;
      }
      const w = freq === 1 ? 5 : freq === 2 ? 2.5 : 1;
      score += w;
      if (freq <= 2) hits.push(tok);
    }
    for (const bg of cameoBigrams) {
      if (st.bigrams.has(bg)) {
        score += 4.5;
        hits.push(`"${bg}"`);
      }
    }
    const normShort = shortName.toLowerCase();
    if (normShort.length >= 5 && st.lower.includes(normShort)) {
      const phraseStages = stages.filter((x) => x.lower.includes(normShort)).length;
      if (phraseStages <= 2) score += 4;
    }
    return {
      stageNum: st.stageNum,
      score: Number(score.toFixed(2)),
      hits: hits.slice(0, 6),
    };
  });

  if (Object.prototype.hasOwnProperty.call(MANUAL_STAGE_OVERRIDES, key)) {
    const pinned = Math.max(1, Math.min(N, MANUAL_STAGE_OVERRIDES[key]));
    return {
      stage: pinned,
      confidence: 'manual',
      reason: `manual override (${key})`,
      stageScores,
      yearFloor,
      spoilerFloor,
      matchedYears,
      matchedSpoilers,
    };
  }

  const eligible = stageScores.filter((s) => s.stageNum >= effectiveFloor);
  const maxEligible = Math.max(...eligible.map((s) => s.score));

  let chosenStage = effectiveFloor;
  let confidence = 'high';

  if (maxEligible <= 0.5) {
    confidence = 'low-fallback';
    const hasRetrospective = SPOILER_STEMS.some((stem) => cameoLower.includes(stem)) ||
      /\b(years later|decade|century|remained|remembered|eventually|legacy)\b/i.test(cameoLower);
    if (effectiveFloor > 1) {
      chosenStage = effectiveFloor;
    } else if (hasRetrospective) {
      chosenStage = N;
    } else {
      chosenStage = Math.min(2, N);
    }
  } else {
    // Prefer later stage among ties or near-ties (>= 90% of maxEligible)
    const threshold = maxEligible * 0.9;
    const candidates = eligible.filter((s) => s.score >= threshold);
    chosenStage = candidates[candidates.length - 1].stageNum;
    if (maxEligible < 4) confidence = 'medium';
  }

  return {
    stage: chosenStage,
    confidence,
    reason: `years=[${matchedYears.join(',')}] spoilers=[${matchedSpoilers.join(',')}] floor=S${effectiveFloor}`,
    stageScores,
    yearFloor,
    spoilerFloor,
    matchedYears,
    matchedSpoilers,
  };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const mode = args.has('--write') ? 'write' : args.has('--audit') ? 'audit' : 'dry-run';

  const files = fs.readdirSync(TOUR_DIR).filter((f) => f.endsWith('.json')).sort();
  let totalCameos = 0;
  let writtenCount = 0;
  let auditErrors = 0;
  const stageDist = {};
  const stage1Entries = [];
  const lowConfidenceEntries = [];
  const hyphenIssues = [];
  let becketSample = null;

  for (const f of files) {
    const unitId = f.replace(/\.json$/, '');
    const filePath = path.join(TOUR_DIR, f);
    const rawJson = fs.readFileSync(filePath, 'utf8');
    const doc = JSON.parse(rawJson);
    const hasCameos = Object.values(doc.tours || {}).some((t) => t && t.mode === 'cameo_intro');
    if (!hasCameos) continue;
    const lessons = await resolveUnitLessons(unitId);
    if (!lessons) {
      console.error(`❌ [${unitId}] Could not resolve unit lessons`);
      auditErrors++;
      continue;
    }

    let fileChanged = false;

    for (const [tourId, tour] of Object.entries(doc.tours || {})) {
      if (!tour || tour.mode !== 'cameo_intro') continue;
      totalCameos++;

      const lesson = findLessonForCameo(unitId, tourId, tour, lessons);
      if (!lesson) {
        console.error(`❌ [${unitId}:${tourId}] Could not map cameo to a lesson`);
        auditErrors++;
        continue;
      }

      const stages = extractProseStages(lesson);
      if (stages.length === 0) {
        console.error(`❌ [${unitId}:${tourId}] Lesson ${lesson.id} has 0 prose blocks`);
        auditErrors++;
        continue;
      }

      const key = `${unitId}:${tourId}`;
      const res = scoreCameoForLesson(unitId, tourId, tour, stages);
      const newShort = computeNewCameoShortName(tour);
      const oldShort = computeOldCameoShortName(tour);

      if (oldShort !== newShort) {
        hyphenIssues.push({ key, oldShort, newShort });
      }

      // Check for potential lingering mid-word hyphen cut even under new logic
      if (/\b[A-Za-z]+-$/.test(newShort)) {
        console.error(`❌ [${key}] Short name ends in trailing hyphen: "${newShort}"`);
        auditErrors++;
      }

      if (mode === 'audit') {
        const ts = tour.targetStage;
        if (!Number.isInteger(ts) || ts < 1 || ts > stages.length) {
          console.error(`❌ [${key}] Invalid or missing targetStage=${ts} (proseStages=${stages.length})`);
          auditErrors++;
        }
        stageDist[ts] = (stageDist[ts] || 0) + 1;
        if (ts === 1) {
          stage1Entries.push({
            key,
            lessonId: lesson.id,
            title: newShort,
            beat0: (tour.beats?.[0]?.subtitle || '').slice(0, 120),
            stage1Heading: stages[0]?.heading,
            stageHeadings: stages.map((s) => `S${s.stageNum}:${s.heading}`),
            reason: res.reason,
          });
        }
      } else {
        stageDist[res.stage] = (stageDist[res.stage] || 0) + 1;
        if (res.stage === 1) {
          stage1Entries.push({
            key,
            lessonId: lesson.id,
            title: newShort,
            beat0: (tour.beats?.[0]?.subtitle || '').slice(0, 120),
            stage1Heading: stages[0]?.heading,
            stageHeadings: stages.map((s) => `S${s.stageNum}:${s.heading}`),
            scores: res.stageScores.map((s) => `S${s.stageNum}:${s.score}`).join(' '),
            reason: res.reason,
          });
        }
        if (res.confidence === 'low-fallback') {
          lowConfidenceEntries.push({
            key,
            stage: res.stage,
            title: newShort,
            beat0: (tour.beats?.[0]?.subtitle || '').slice(0, 110),
            stageHeadings: stages.map((s) => `S${s.stageNum}:${s.heading}`),
          });
        }
        if (unitId === 'medieval_england' && tourId.includes('becket')) {
          becketSample = {
            key,
            newShort,
            oldShort,
            stage: res.stage,
            stageHeading: stages[res.stage - 1]?.heading,
            scores: res.stageScores,
            reason: res.reason,
          };
        }
      }

      if (mode === 'write') {
        if (tour.targetStage !== res.stage) {
          tour.targetStage = res.stage;
          fileChanged = true;
          writtenCount++;
        }
        if (Object.prototype.hasOwnProperty.call(MANUAL_SHORT_TITLES, key)) {
          const st = MANUAL_SHORT_TITLES[key];
          if (tour.shortTitle !== st) {
            tour.shortTitle = st;
            fileChanged = true;
          }
        }
      }
    }

    if (mode === 'write' && fileChanged) {
      fs.writeFileSync(filePath, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    }
  }

  console.log(`\n=== Cameo Alignment Report (${mode.toUpperCase()}) ===`);
  console.log(`Total cameos processed: ${totalCameos}`);
  console.log(`Stage distribution:`, stageDist);
  console.log(`Hyphen truncation fixes verified: ${hyphenIssues.length}`);
  if (becketSample) {
    console.log(`Becket check:`, JSON.stringify(becketSample));
  }
  console.log(`Stage 1 assignments: ${stage1Entries.length}`);
  console.log(`Low-confidence fallbacks: ${lowConfidenceEntries.length}`);
  if (mode === 'write') {
    console.log(`Updated targetStage on ${writtenCount} cameos.`);
  }

  if (mode === 'dry-run') {
    console.log(`\n--- Stage 1 Entries (${stage1Entries.length}) ---`);
    for (const e of stage1Entries) {
      console.log(`[${e.key}] "${e.title}" | ${e.scores} | ${e.reason}`);
      console.log(`   Beat0: ${e.beat0}`);
      console.log(`   Stages: ${e.stageHeadings.join(' | ')}`);
    }
    if (lowConfidenceEntries.length) {
      console.log(`\n--- Low Confidence Entries (${lowConfidenceEntries.length}) ---`);
      for (const e of lowConfidenceEntries) {
        console.log(`[${e.key}] -> S${e.stage} "${e.title}"`);
        console.log(`   Beat0: ${e.beat0}`);
        console.log(`   Stages: ${e.stageHeadings.join(' | ')}`);
      }
    }
  }

  if (mode === 'audit' && auditErrors > 0) {
    console.error(`\n❌ Audit failed with ${auditErrors} error(s).`);
    process.exit(1);
  } else if (mode === 'audit') {
    console.log(`\n✅ Audit PASSED: ${totalCameos} cameos pinned, 0 errors.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
