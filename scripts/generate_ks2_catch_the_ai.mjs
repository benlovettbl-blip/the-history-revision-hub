#!/usr/bin/env node
/**
 * scripts/generate_ks2_catch_the_ai.mjs
 *
 * Generates 36 warm, age-calibrated KS2 "Clue Detective" (`Catch the AI`) cases
 * (3 rich lessons × 12 `ks2_*` units) via `gemini-4-neon:batchGenerateContent` (50% discount).
 * Strictly EXCLUDES KS1 (`ks1_*`, Ages 5–7).
 *
 * Validates every case against the exact Closed-Dossier Grounding rules of
 * `scripts/audit_catch_the_ai.cjs` BEFORE merging into `public/data/catch_the_ai_cases.json`.
 *
 * Usage:
 *   node scripts/generate_ks2_catch_the_ai.mjs --dry-run
 *   node scripts/generate_ks2_catch_the_ai.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, 'data');
const INDEX_PATH = path.join(ROOT, 'public', 'data', 'cross_archive_index.json');
const CASES_PATH = path.join(ROOT, 'public', 'data', 'catch_the_ai_cases.json');
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const DRY_RUN = process.argv.includes('--dry-run');

const KS2_UNITS = [
  'ks2_stone_to_iron_age',
  'ks2_ancient_egypt',
  'ks2_ancient_greece',
  'ks2_romans',
  'ks2_anglo_saxons_vikings',
  'ks2_early_islamic_baghdad',
  'ks2_kingdom_of_benin',
  'ks2_maya_civilisation',
  'ks2_crime_and_punishment',
  'ks2_victorian_britain',
  'ks2_ww2',
  'ks2_local_history_detective',
];

function resolveApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const envName of ['.env.local', '.env']) {
    const p = path.join(ROOT, envName);
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/^GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
      if (m) return m[1].trim();
    }
  }
  return null;
}

function stripHtml(s = '') {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractYears(str) {
  const m = String(str || '').match(/\b(?:1\d{3}|20[0-2]\d)\b/g);
  return m ? Array.from(new Set(m)) : [];
}

function pickThreeLessons(unitData, validUids) {
  const lessons = unitData.lessons || [];
  const eligible = [];
  lessons.forEach((l, li) => {
    const srcs = (l.sources || []).map((s, si) => {
      const rawLtr = String(s.letter || '').trim().replace(/^(?:source|map|diagram)\s+/i, '');
      const ltr = (rawLtr || String.fromCharCode(65 + si)).trim().toUpperCase().slice(0, 1);
      const uid = `${unitData._unitId}::${li}::${ltr}`;
      return { uid, ltr, src: s };
    }).filter((x) => validUids.has(x.uid));
    if (srcs.length >= 2) {
      eligible.push({ li, lesson: l, srcs });
    }
  });
  if (eligible.length <= 3) return eligible;
  return [
    eligible[0],
    eligible[Math.floor(eligible.length / 2)],
    eligible[eligible.length - 1],
  ];
}

function buildCasePrompt(unitId, unitLabel, li, lesson, srcs) {
  const sourceBriefs = srcs.map((x) => {
    const s = x.src;
    const text = stripHtml(s.text || s.content || s.quote || s.extract || '');
    const caption = stripHtml(s.caption || s.image_caption || '');
    const citation = stripHtml(s.citation || s.provenance || '');
    const isVisualOnly = !text;
    return [
      `UID: ${x.uid}`,
      `Label: Source ${x.ltr}`,
      `Title: ${stripHtml(s.title || `Source ${x.ltr}`)}`,
      `VisualOnly: ${isVisualOnly ? 'YES (keep historianNote <= 155 chars!)' : 'NO'}`,
      text ? `Text: ${text.slice(0, 650)}` : '',
      caption ? `Caption: ${caption.slice(0, 350)}` : '',
      citation ? `Citation: ${citation.slice(0, 200)}` : '',
    ].filter(Boolean).join('\n');
  }).join('\n---\n');

  const caseId = `${unitId}_l${li + 1}_clue`;

  return `You are a warm, encouraging UK Key Stage 2 Primary History author (Years 3–6, Ages 7–11) creating ONE "Clue Detective" case where a friendly robot historian made mistakes and children check primary clues to spot them.

UNIT: ${unitLabel} (${unitId})
LESSON ${li + 1}: ${stripHtml(lesson.title || '')}
CASE ID: ${caseId}

AVAILABLE PRIMARY CLUES (CLOSED DOSSIER — cite ONLY facts/dates printed below!):
${sourceBriefs}

STRICT RULES:
1. Age calibration: Warm, clear British English for ages 7–11 (short sentences, zero GCSE/exam jargon, NO "Paper 1/2/3", NO "AO", NO "provenance", NO "historiography"). Use friendly words like "clue", "mistake", "goes too far", "missing voice".
2. Exactly 4 sentences in "sentences" (ids "s1", "s2", "s3", "s4"):
   - ONE accurate sentence: "isFlawed": false (no expectedTag, no correctedSentence).
   - ONE "fact_slip" sentence (isFlawed: true, expectedTag: "fact_slip") that directly clashes with a clue above.
   - ONE "too_sweeping" sentence (isFlawed: true, expectedTag: "too_sweeping") that goes too far using "all", "only", "every", or "never" when a clue shows exceptions. (May include "acceptedTags": ["too_sweeping", "fact_slip"] if genuinely borderline.)
   - ONE "missing_voice" sentence (isFlawed: true, expectedTag: "missing_voice") claiming official/elite/royal clues tell the whole story and leaving ordinary people, women, children, or workers out. NEVER put "fact_slip" inside "acceptedTags" for a "missing_voice" sentence!
3. CLOSED-DOSSIER GROUNDING (CRITICAL — zero exceptions!):
   - Every UID in "validSourceUids" MUST exactly match one of the UIDs listed above (${srcs.map((x) => x.uid).join(', ')}).
   - NEVER cite ANY 4-digit year (e.g. 1066, 1837, 1940) inside "historianNote" or "correctedSentence" unless that EXACT 4-digit year appears verbatim in the cited clue's Title/Text/Caption/Citation OR in the sentence's own "text"!
   - If ALL cited clues for a sentence are "VisualOnly: YES", keep "historianNote" strictly <= 155 characters!
4. Keep "title" as a curious, child-friendly question (<= 68 chars). Set "examLink" to "".
5. Set "keyStage": "KS2".

Return ONLY valid JSON matching this exact object:
{
  "id": "${caseId}",
  "unitId": "${unitId}",
  "keyStage": "KS2",
  "unitLabel": "${unitLabel.replace(/"/g, '\\"')}",
  "lessonIndex": ${li},
  "lessonId": "${lesson.id || `lesson_${li + 1}`}",
  "lessonLabel": "${stripHtml(lesson.title || `Lesson ${li + 1}`).replace(/"/g, '\\"')}",
  "title": "Short curious KS2 question?",
  "examLink": "",
  "missingVoicesPrompt": "1 warm sentence asking whose voices are missing from these clues.",
  "sourceUids": ${JSON.stringify(srcs.map((x) => x.uid))},
  "sentences": [
    {
      "id": "s1",
      "text": "...",
      "isFlawed": false,
      "validSourceUids": ["..."],
      "historianNote": "True Clue! ..."
    },
    {
      "id": "s2",
      "text": "...",
      "isFlawed": true,
      "expectedTag": "fact_slip",
      "validSourceUids": ["..."],
      "historianNote": "Fact Mistake! ...",
      "correctedSentence": "..."
    },
    {
      "id": "s3",
      "text": "...",
      "isFlawed": true,
      "expectedTag": "too_sweeping",
      "validSourceUids": ["..."],
      "historianNote": "Goes Too Far! ...",
      "correctedSentence": "..."
    },
    {
      "id": "s4",
      "text": "...",
      "isFlawed": true,
      "expectedTag": "missing_voice",
      "validSourceUids": ["..."],
      "historianNote": "Missing Voice! ...",
      "correctedSentence": "..."
    }
  ]
}`;
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const s = cleaned.indexOf('{');
    const e = cleaned.lastIndexOf('}');
    if (s >= 0 && e > s) return JSON.parse(cleaned.slice(s, e + 1));
    throw new Error(`Invalid JSON: ${cleaned.slice(0, 200)}`);
  }
}

function validateCase(c, srcByUid) {
  const probs = [];
  if (!c || !c.id || !c.unitId || !Array.isArray(c.sourceUids) || !Array.isArray(c.sentences)) {
    return ['Missing core fields'];
  }
  const allowedSet = new Set(c.sourceUids);
  for (const uid of c.sourceUids) {
    if (!srcByUid.has(uid)) probs.push(`Invalid sourceUid ${uid}`);
  }
  if (c.sentences.length < 3 || c.sentences.length > 5) probs.push(`Unexpected sentence count ${c.sentences.length}`);

  for (const s of c.sentences) {
    const vUids = (s.validSourceUids || []).filter((u) => allowedSet.has(u));
    if (vUids.length === 0) probs.push(`${s.id}: empty validSourceUids`);
    s.validSourceUids = vUids;

    if (s.expectedTag === 'missing_voice' && Array.isArray(s.acceptedTags)) {
      s.acceptedTags = s.acceptedTags.filter((t) => t !== 'fact_slip');
      if (s.acceptedTags.length === 0) delete s.acceptedTags;
    }

    const cited = vUids.map((u) => srcByUid.get(u)).filter(Boolean);
    const dossierText = cited.map((src) => [
      stripHtml(src.title),
      stripHtml(src.text || src.content || src.quote || src.extract || ''),
      stripHtml(src.caption || src.image_caption || ''),
      stripHtml(src.citation || src.provenance || ''),
    ].join(' ')).join(' ');
    const dossierYears = new Set(extractYears(dossierText));
    const claimYears = new Set(extractYears(s.text));
    const fbYears = extractYears(`${s.historianNote || ''} ${s.correctedSentence || ''}`);
    const badYears = fbYears.filter((yr) => !dossierYears.has(yr) && !claimYears.has(yr));
    if (badYears.length > 0) probs.push(`${s.id}: ungrounded year(s) ${badYears.join(',')}`);

    const allVisual = cited.length > 0 && cited.every((src) => !stripHtml(src.text || src.content || src.quote || src.extract || ''));
    if (allVisual && (s.historianNote || '').length > 175) {
      probs.push(`${s.id}: visual-only note too long (${s.historianNote.length})`);
    }
  }
  return probs;
}

async function callDirect(apiKey, prompt) {
  const res = await fetch(`${API_BASE}/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.25, maxOutputTokens: 16384, thinkingConfig: { thinkingLevel: 'medium' } },
    }),
  });
  if (!res.ok) throw new Error(`Direct HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  const txt = json?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('') || '';
  return parseJsonSafe(txt);
}

async function runBatch(apiKey, jobs) {
  const inlineRequests = jobs.map((j) => ({
    request: {
      contents: [{ role: 'user', parts: [{ text: j.prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.25, maxOutputTokens: 16384, thinkingConfig: { thinkingLevel: 'medium' } },
    },
    metadata: { key: j.caseId },
  }));
  const createRes = await fetch(`${API_BASE}/models/${MODEL}:batchGenerateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      batch: {
        display_name: `ks2-clue-detective-${Date.now()}`,
        input_config: { requests: { requests: inlineRequests } },
      },
    }),
  });
  if (!createRes.ok) throw new Error(`Batch create failed (${createRes.status}): ${(await createRes.text()).slice(0, 400)}`);
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`   📦 Submitted Batch ${batchName} (${jobs.length} KS2 Clue Detective cases)...`);
  for (let poll = 1; poll <= 240; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`${API_BASE}/${batchName}`, { headers: { 'x-goog-api-key': apiKey } }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
    const pollJson = await pollRes.json();
    const state = pollJson.metadata?.state || '';
    if (poll % 6 === 0) console.log(`      ... polling ${batchName} (${poll * 5}s): ${state}`);
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const resArr = pollJson.response?.inlinedResponses?.inlinedResponses || pollJson.response?.inlinedResponses || [];
      return jobs.map((j, idx) => {
        const txt = resArr[idx]?.response?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('') || '';
        return { job: j, txt };
      });
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch failed: ${JSON.stringify(pollJson.error || {})}`);
    }
  }
  throw new Error(`Batch timed out: ${batchName}`);
}

async function main() {
  const apiKey = resolveApiKey();
  if (!DRY_RUN && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }

  const idxData = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const validUids = new Set((idxData.sources || []).map((s) => s.uid));
  const casesDb = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
  const existingIds = new Set((casesDb.cases || []).map((c) => c.id));

  const jobs = [];
  const srcByUid = new Map();

  for (const unitId of KS2_UNITS) {
    const unitPath = path.join(DATA_DIR, `${unitId}.json`);
    if (!fs.existsSync(unitPath)) {
      console.warn(`Missing ${unitPath}`);
      continue;
    }
    const unitData = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
    unitData._unitId = unitId;
    const unitLabel = stripHtml(unitData.title || unitId).replace(/^KS2:\s*/i, 'KS2 ').split('—')[0].trim();
    const picked = pickThreeLessons(unitData, validUids);
    for (const p of picked) {
      const caseId = `${unitId}_l${p.li + 1}_clue`;
      if (existingIds.has(caseId)) continue;
      for (const s of p.srcs) srcByUid.set(s.uid, s.src);
      jobs.push({
        caseId,
        unitId,
        li: p.li,
        srcs: p.srcs,
        prompt: buildCasePrompt(unitId, unitLabel, p.li, p.lesson, p.srcs),
      });
    }
  }

  console.log(`🕵️ Prepared ${jobs.length} KS2 Clue Detective cases across ${KS2_UNITS.length} units (KS1 strictly excluded).`);
  if (DRY_RUN || jobs.length === 0) return;

  const outputs = await runBatch(apiKey, jobs);
  const newCases = [];

  for (const { job, txt } of outputs) {
    let obj;
    try {
      obj = txt ? parseJsonSafe(txt) : await callDirect(apiKey, job.prompt);
    } catch {
      obj = await callDirect(apiKey, job.prompt);
    }
    obj.id = job.caseId;
    obj.unitId = job.unitId;
    obj.keyStage = 'KS2';
    obj.examLink = '';
    obj.sourceUids = job.srcs.map((s) => s.uid);

    let probs = validateCase(obj, srcByUid);
    if (probs.length > 0) {
      console.warn(`   ⚠️ Retrying ${job.caseId} (fix: ${probs.join('; ')})`);
      const retryPrompt = `${job.prompt}\n\nPREVIOUS ATTEMPT FAILED THESE CHECKS — FIX EVERY SINGLE ONE:\n- ${probs.join('\n- ')}\nReturn ONLY valid JSON.`;
      obj = await callDirect(apiKey, retryPrompt);
      obj.id = job.caseId;
      obj.unitId = job.unitId;
      obj.keyStage = 'KS2';
      obj.examLink = '';
      obj.sourceUids = job.srcs.map((s) => s.uid);
      probs = validateCase(obj, srcByUid);
      if (probs.length > 0) {
        console.warn(`   ❌ ${job.caseId} still flagged after retry: ${probs.join('; ')}`);
        continue;
      }
    }
    newCases.push(obj);
  }

  casesDb.cases = [...(casesDb.cases || []), ...newCases];
  const pilotSet = new Set(casesDb.meta?.pilot_units || []);
  for (const c of newCases) pilotSet.add(c.unitId);
  casesDb.meta = {
    ...(casesDb.meta || {}),
    pilot_units: [...pilotSet],
    totalCases: casesDb.cases.length,
  };
  fs.writeFileSync(CASES_PATH, JSON.stringify(casesDb, null, 2) + '\n', 'utf8');
  console.log(`\n🎉 Merged ${newCases.length}/${jobs.length} verified KS2 Clue Detective cases into ${CASES_PATH} (total: ${casesDb.cases.length}).`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
