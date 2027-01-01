#!/usr/bin/env node
/**
 * scripts/run_ks3_blind_standardisation.mjs
 *
 * Double-Blind KS3 History Writing Model Standardisation Audit across ALL 20
 * tiered KS3 units (120 stratified scripts: 6 per unit across Building /
 * Developing / Top Model ★ tiers spanning all 6 KS3 stems).
 *
 * Strips ALL HistoryStep tier keys, tier titles, word counts, and labels before
 * submitting to `gemini-4-neon:batchGenerateContent` (50% Batch discount) acting
 * as a Senior UK KS3 History Head of Department & Lead Moderation Specialist.
 *
 * Usage:
 *   node scripts/run_ks3_blind_standardisation.mjs --dry-run
 *   node scripts/run_ks3_blind_standardisation.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, 'data');
const MEMORY_PATH = path.join(DATA_DIR, 'calibration', 'examiner_memory_bank.json');
const OUT_PATH = path.join(ROOT, 'audits', 'ks3_blind_standardisation_results.json');
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const DRY_RUN = process.argv.includes('--dry-run');

const KS3_Y7_UNITS = new Set([
  'medieval_england',
  'ks3_migration_britain',
  'medieval_world_connected',
  'monarchy_religion_power',
  'water_and_sanitation',
  'first_british_empire',
  'industrialisation_and_empire',
  'early_modern_empires',
]);

const KS3_Y8_UNITS = new Set([
  'age_of_revolutions',
  'second_british_empire',
  'stuarts_civil_war',
  'australia',
  'great_war',
  'great_war_part2',
]);

const KS3_Y9_UNITS = new Set([
  'interwar_ww2',
  'the_shoah',
  'cold_war',
  'us_civil_rights',
  'post_war_britain',
  'russia_china_revolutions',
]);

const TIERED_KS3_UNITS = [
  ...KS3_Y7_UNITS,
  ...KS3_Y8_UNITS,
  ...KS3_Y9_UNITS,
];

const PLAIN_ONLY_KS3_UNITS = [
  'pre_1066_britain',
  'medieval_lives_and_wars',
  'ks3_local_history_detective',
];

function getYearGroup(unitId) {
  if (KS3_Y7_UNITS.has(unitId)) return 'Year 7';
  if (KS3_Y8_UNITS.has(unitId)) return 'Year 8';
  return 'Year 9';
}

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

function stripHtml(str = '') {
  return String(str || '')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function detectKs3Stem(q) {
  const text = String(q.question || q.prompt || '');
  const titleStr = String(q.title || '');
  const qType = String(q.type || q.question_type || '').toLowerCase();
  const combined = `${titleStr} ${qType} ${text}`;
  if (/two_features|two key features|describe\s+(?:one|two)\s+(?:key\s+)?features?/i.test(combined)) {
    return 'ks3_two_features';
  }
  if (/one\s+consequence|one\s+way|short\s+explanation|short\s+comparison/i.test(combined)) {
    return 'ks3_short_explain';
  }
  if (/narrative|narrative_account/i.test(`${titleStr} ${qType}`)) {
    return 'ks3_narrative';
  }
  if (/causal\s+explanation|2\s*peel|explain\s+why/i.test(combined)) {
    return 'ks3_causal_explain';
  }
  if (/how\s+far|judgement|evaluative|big\s+question|capstone\s+verdict|essay|to\s+what\s+extent/i.test(combined)) {
    return 'ks3_judgement_essay';
  }
  if (/source|useful|inference|interpretation|clash\s+of\s+historians|ragatz|beckles/i.test(combined)) {
    return 'ks3_source_interp';
  }
  return 'ks3_short_explain';
}

function getOrderedKs3Tiers(modelTiers) {
  if (!modelTiers || typeof modelTiers !== 'object') return [];
  const order = {
    tier_building: 1,
    tier_developing: 2,
    tier_top: 3,
  };
  return Object.entries(modelTiers)
    .map(([k, v]) => ({ key: k, val: v, rank: order[k] ?? 99 }))
    .sort((a, b) => a.rank - b.rank);
}

function extractSourceContext(lesson, q) {
  if (q.source && typeof q.source === 'object') {
    const s = q.source;
    return `${s.title || 'Source'}: ${stripHtml(s.text || s.extract || s.caption || '')}`.slice(0, 1200);
  }
  const srcList = Array.isArray(lesson.sources) ? lesson.sources : [];
  if (!srcList.length) return '';
  const qText = `${q.question || ''} ${q.prompt || ''}`;
  const m = qText.match(/Source\s+([A-E])/i);
  if (m) {
    const letter = m[1].toUpperCase();
    const hit = srcList.find((s) => String(s.letter || '').toUpperCase() === letter);
    if (hit) {
      return `${hit.title || `Source ${letter}`} (${stripHtml(hit.provenance || hit.attribution || '')}): ${stripHtml(hit.extract || hit.text || '')}`.slice(0, 1200);
    }
  }
  return srcList
    .slice(0, 2)
    .map((s) => `${s.title || `Source ${s.letter || ''}`}: ${stripHtml(s.extract || s.text || '')}`.slice(0, 480))
    .join('\n')
    .slice(0, 1200);
}

function collectSample() {
  const samples = [];
  const plainOnlyNotes = [];
  let seq = 1;

  for (const unitId of PLAIN_ONLY_KS3_UNITS) {
    const p = path.join(DATA_DIR, `${unitId}.json`);
    if (!fs.existsSync(p)) continue;
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    let taskCount = 0;
    for (const l of d.lessons || []) taskCount += Array.isArray(l.tasks) ? l.tasks.length : 0;
    plainOnlyNotes.push({ unitId, title: d.title || unitId, taskCount, status: 'plain_only_no_model_tiers' });
  }

  for (const unitId of TIERED_KS3_UNITS) {
    const unitPath = path.join(DATA_DIR, `${unitId}.json`);
    if (!fs.existsSync(unitPath)) continue;
    const data = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
    const unitTitle = data.title || unitId;
    const yearGroup = getYearGroup(unitId);

    const pool = [];
    for (let li = 0; li < (data.lessons || []).length; li++) {
      const lesson = data.lessons[li];
      const tasks = Array.isArray(lesson.tasks) ? lesson.tasks : [];
      for (let ti = 0; ti < tasks.length; ti++) {
        const q = tasks[ti];
        const ordered = getOrderedKs3Tiers(q.model_tiers);
        if (ordered.length < 3) continue;
        const stem = detectKs3Stem(q);
        pool.push({
          unitId,
          unitTitle,
          yearGroup,
          lessonId: lesson.id || `lesson_${li + 1}`,
          lessonIndex: li,
          lessonTitle: lesson.title || `Lesson ${li + 1}`,
          taskIndex: ti,
          stem,
          q,
          lesson,
          ordered,
        });
      }
    }

    // Rotate across stems & lessons to select 6 varied scripts per unit (2 Building, 2 Developing, 2 Top)
    const byStem = new Map();
    for (const item of pool) {
      if (!byStem.has(item.stem)) byStem.set(item.stem, []);
      byStem.get(item.stem).push(item);
    }
    const picked = [];
    const stemsArr = [...byStem.keys()];
    let round = 0;
    while (picked.length < 6 && round < 12) {
      for (const st of stemsArr) {
        if (picked.length >= 6) break;
        const arr = byStem.get(st);
        const idx = (round * 2 + (picked.length % 2)) % arr.length;
        const candidate = arr[idx];
        if (!picked.includes(candidate) || arr.length === 1 || pool.length < 6) {
          picked.push(candidate);
        }
      }
      round++;
    }

    const tierCycle = [
      { idx: 0, truthTier: 'Building', key: 'tier_building' },
      { idx: 1, truthTier: 'Developing', key: 'tier_developing' },
      { idx: 2, truthTier: 'Top Model', key: 'tier_top' },
      { idx: 0, truthTier: 'Building', key: 'tier_building' },
      { idx: 1, truthTier: 'Developing', key: 'tier_developing' },
      { idx: 2, truthTier: 'Top Model', key: 'tier_top' },
    ];

    picked.slice(0, 6).forEach((item, i) => {
      const target = tierCycle[i];
      const chosen = item.ordered[target.idx] || item.ordered[0];
      const studentResponse = stripHtml(typeof chosen.val === 'string' ? chosen.val : chosen.val?.text || '');
      if (!studentResponse || studentResponse.length < 20) return;
      const sourceContext = item.stem === 'ks3_source_interp' ? extractSourceContext(item.lesson, item.q) : '';

      samples.push({
        script_id: `KS3-${String(seq++).padStart(3, '0')}`,
        unitId: item.unitId,
        unit_topic: item.unitTitle,
        year_group: item.yearGroup,
        lessonId: item.lessonId,
        lessonIndex: item.lessonIndex,
        taskIndex: item.taskIndex,
        stem_type: item.stem,
        question_prompt: stripHtml(item.q.question || item.q.prompt || item.q.title || ''),
        source_context: sourceContext,
        student_response: studentResponse,
        // Strictly held outside prompt sent to blind moderator!
        _truth: {
          tierKey: chosen.key,
          truthTier: target.truthTier,
          truthTitle: String(chosen.val?.title || target.truthTier),
        },
      });
    });
  }

  return { samples, plainOnlyNotes };
}

function buildBlindPrompt(s, memoryBank) {
  const spec = memoryBank.ks3_stems?.[s.stem_type] || {};
  const rules = (spec.examiner_rules || []).map((r) => `- ${r}`).join('\n');
  const rubricDesc = spec.word_budget?.top_tier?.note || '';
  const applies = (spec.applies_to || []).join(', ');
  const y9Budgets = s.year_group === 'Year 9' && (spec.word_budget?.y9_top_tier || spec.word_budget?.y9_mid_tier);
  const topNote = y9Budgets
    ? `Top Model envelope (~${spec.word_budget.y9_top_tier.min}-${spec.word_budget.y9_top_tier.max}w for Year 9)`
    : spec.word_budget?.top_tier
      ? `Top Model envelope (~${spec.word_budget.top_tier.min}-${spec.word_budget.top_tier.max}w)`
      : '';

  return `You are a Senior UK Key Stage 3 History Head of Department & Lead Moderation Specialist (grounded in Christine Counsell's disciplinary history principles and the Ofsted 2023 History Research Review).

You are conducting DOUBLE-BLIND standardisation across student exemplar writing tasks. You do NOT know whether this script was labelled Building, Developing, or Top Model — judge it strictly and honestly on its merits for ${s.year_group}!

Penalise:
- Factual/chronological errors or anachronisms
- Off-focus answers that miss the question prompt
- University/A-Level jargon unsuitable for ${s.year_group} (e.g. "hegemony", "etiology", "fiscal", "paradigm", "grandees", "corvée", "titulary", "systemic framework")
- Corporate AI sheen (e.g. "multifaceted", "holistic", "overarching", "tapestry", "catalysed", "undeniably", "cornerstone", "bedrock")
- Under-developed evidence, vague assertions, or missing causal links

SCRIPT ID: ${s.script_id}
YEAR GROUP: ${s.year_group}
UNIT TOPIC: ${s.unit_topic}
STEM TYPE: ${s.stem_type} (${applies})
${rubricDesc ? `STEM RUBRIC: ${rubricDesc}` : ''}
${topNote ? `BENCHMARK NOTE: ${topNote}` : ''}
${rules ? `MODERATION RULES:\n${rules}` : ''}

QUESTION PROMPT:
${s.question_prompt}
${s.source_context ? `\nSOURCE / INTERPRETATION CONTEXT:\n${s.source_context}` : ''}

STUDENT RESPONSE (verbatim, blind):
"""
${s.student_response}
"""

Tier Definitions (judge strictly for ${s.year_group}):
- "Building": Simple, valid starting point with limited specific detail, brief phrasing, or partial link to the question.
- "Developing": Clear historical point with accurate supporting evidence and developing explanation/structure, though missing fuller depth, nuance, second factor, or sharp link/judgement.
- "Top Model": Strong, accurate, age-appropriate ${s.year_group} exemplar hitting the question focus directly with crisp specific facts, clear disciplinary reasoning, and zero jargon or AI sheen.

Return ONLY valid JSON matching this exact schema:
{
  "script_id": "${s.script_id}",
  "blind_tier": "Building" | "Developing" | "Top Model",
  "confidence": "high" | "medium" | "low",
  "age_appropriateness": "appropriate" | "too_advanced_jargon" | "too_simplistic",
  "factual_errors": ["specific factual error if any, else empty array"],
  "ai_sheen_flags": ["specific AI/jargon term if any, else empty array"],
  "rationale": "2 crisp sentences explaining why this script earns this exact tier for ${s.year_group}.",
  "defect_severity": "NONE" | "LOW" | "MED" | "HIGH",
  "suggested_fix": "Empty string if NONE/LOW, else concise concrete fix."
}`;
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const s = cleaned.indexOf('{');
    const e = cleaned.lastIndexOf('}');
    if (s >= 0 && e > s) return JSON.parse(cleaned.slice(s, e + 1));
    throw new Error(`Invalid JSON: ${cleaned.slice(0, 220)}`);
  }
}

async function callDirect(apiKey, prompt) {
  const res = await fetch(`${API_BASE}/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 24576,
        thinkingConfig: { thinkingLevel: 'medium' },
      },
    }),
  });
  if (!res.ok) throw new Error(`Direct HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const txt = (j?.candidates?.[0]?.content?.parts || [])
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('');
  return { txt, usage: j?.usageMetadata || null };
}

async function runBatch(apiKey, jobs) {
  const results = [];
  const CHUNK = 30;
  for (let i = 0; i < jobs.length; i += CHUNK) {
    const slice = jobs.slice(i, i + CHUNK);
    const inlineRequests = slice.map((j) => ({
      request: {
        contents: [{ role: 'user', parts: [{ text: j.prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
          maxOutputTokens: 24576,
          thinkingConfig: { thinkingLevel: 'medium' },
        },
      },
      metadata: { key: j.sample.script_id },
    }));

    const createRes = await fetch(`${API_BASE}/models/${MODEL}:batchGenerateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: {
          display_name: `ks3-blind-mod-${Math.floor(i / CHUNK) + 1}-${Date.now()}`,
          input_config: { requests: { requests: inlineRequests } },
        },
      }),
    });
    if (!createRes.ok) throw new Error(`Batch HTTP ${createRes.status}: ${(await createRes.text()).slice(0, 400)}`);
    const created = await createRes.json();
    const batchName = created.name;
    console.log(`   📦 Submitted Batch ${Math.floor(i / CHUNK) + 1}/${Math.ceil(jobs.length / CHUNK)}: ${batchName} (${slice.length} scripts)`);

    let done = false;
    for (let poll = 1; poll <= 240; poll++) {
      await new Promise((r) => setTimeout(r, 5000));
      const pollRes = await fetch(`${API_BASE}/${batchName}`, {
        headers: { 'x-goog-api-key': apiKey },
      }).catch(() => null);
      if (!pollRes || !pollRes.ok) continue;
      const pj = await pollRes.json();
      const st = pj.metadata?.state || '';
      if (poll % 6 === 0) console.log(`      ... polling ${batchName} (${poll * 5}s): ${st}`);
      if (st === 'BATCH_STATE_SUCCEEDED') {
        const resArr = pj.response?.inlinedResponses?.inlinedResponses || pj.response?.inlinedResponses || [];
        for (let idx = 0; idx < slice.length; idx++) {
          const j = slice[idx];
          const cand = resArr[idx]?.response?.candidates?.[0];
          const usage = resArr[idx]?.response?.usageMetadata || null;
          let txt = (cand?.content?.parts || [])
            .filter((p) => !p.thought && typeof p.text === 'string')
            .map((p) => p.text)
            .join('');
          let finalUsage = usage;
          if (!txt) {
            console.warn(`      ⚠️ Empty batch entry ${j.sample.script_id} — retrying direct...`);
            const fb = await callDirect(apiKey, j.prompt);
            txt = fb.txt;
            finalUsage = fb.usage;
          }
          results.push({ sample: j.sample, txt, usage: finalUsage });
        }
        done = true;
        break;
      }
      if (st === 'BATCH_STATE_FAILED' || st === 'BATCH_STATE_CANCELLED') {
        throw new Error(`Batch failed: ${JSON.stringify(pj.error || {})}`);
      }
    }
    if (!done) throw new Error(`Batch timed out: ${batchName}`);
  }
  return results;
}

const TIER_ORD = { Building: 0, Developing: 1, 'Top Model': 2 };

async function main() {
  const apiKey = resolveApiKey();
  if (!DRY_RUN && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }
  const memoryBank = JSON.parse(fs.readFileSync(MEMORY_PATH, 'utf8'));
  const { samples, plainOnlyNotes } = collectSample();
  const byUnit = new Set(samples.map((s) => s.unitId)).size;
  const stemCounts = {};
  const yearCounts = {};
  for (const s of samples) {
    stemCounts[s.stem_type] = (stemCounts[s.stem_type] || 0) + 1;
    yearCounts[s.year_group] = (yearCounts[s.year_group] || 0) + 1;
  }
  console.log(`🧪 KS3 Double-Blind Standardisation Sample: ${samples.length} scripts across ${byUnit} tiered KS3 units`);
  console.log('   Year groups:', JSON.stringify(yearCounts));
  console.log('   Stems covered:', JSON.stringify(stemCounts));
  console.log('   Plain-only KS3 units noted (no model_tiers yet):', plainOnlyNotes.map((n) => `${n.unitId}(${n.taskCount})`).join(', '));

  if (DRY_RUN) {
    const estIn = samples.reduce((s, x) => s + Math.ceil((x.student_response.length + x.question_prompt.length + 1800) / 4), 0);
    const estOut = samples.length * 160;
    const estThoughts = samples.length * 900;
    console.log(`   Est. Batch tokens: ~${estIn.toLocaleString()} in / ~${estOut.toLocaleString()} out / ~${estThoughts.toLocaleString()} thought`);
    return;
  }

  const jobs = samples.map((s) => ({ sample: s, prompt: buildBlindPrompt(s, memoryBank) }));
  const outputs = await runBatch(apiKey, jobs);

  const scored = [];
  const usageTotals = { promptTokenCount: 0, candidatesTokenCount: 0, thoughtsTokenCount: 0 };
  let exactMatch = 0;
  let adjacentMatch = 0;
  let twoStepMismatch = 0;
  let parseErrors = 0;

  for (const { sample, txt, usage } of outputs) {
    if (usage) {
      usageTotals.promptTokenCount += usage.promptTokenCount || 0;
      usageTotals.candidatesTokenCount += usage.candidatesTokenCount || 0;
      usageTotals.thoughtsTokenCount += usage.thoughtsTokenCount || 0;
    }
    let verdict;
    try {
      verdict = parseJsonSafe(txt);
    } catch (err) {
      console.warn(`   ⚠️ Parse fail on ${sample.script_id}: ${err.message} — retrying direct...`);
      try {
        const fb = await callDirect(apiKey, buildBlindPrompt(sample, memoryBank));
        verdict = parseJsonSafe(fb.txt);
      } catch (err2) {
        parseErrors++;
        console.warn(`   ❌ Second parse fail on ${sample.script_id}: ${err2.message}`);
        continue;
      }
    }

    const truthOrd = TIER_ORD[sample._truth.truthTier] ?? -1;
    const blindOrd = TIER_ORD[verdict.blind_tier] ?? -1;
    const dist = truthOrd >= 0 && blindOrd >= 0 ? Math.abs(blindOrd - truthOrd) : 99;
    const isExact = dist === 0;
    const isAdj = dist <= 1;
    if (isExact) exactMatch++;
    if (isAdj) adjacentMatch++;
    if (dist === 2) twoStepMismatch++;

    scored.push({
      script_id: sample.script_id,
      unitId: sample.unitId,
      year_group: sample.year_group,
      lessonId: sample.lessonId,
      lessonIndex: sample.lessonIndex,
      taskIndex: sample.taskIndex,
      stem_type: sample.stem_type,
      truth_tier_key: sample._truth.tierKey,
      truth_tier: sample._truth.truthTier,
      blind_tier: verdict.blind_tier,
      tier_delta: blindOrd - truthOrd,
      exact_match: isExact,
      adjacent_match: isAdj,
      confidence: verdict.confidence || 'unknown',
      age_appropriateness: verdict.age_appropriateness || 'unknown',
      factual_errors: Array.isArray(verdict.factual_errors) ? verdict.factual_errors : [],
      ai_sheen_flags: Array.isArray(verdict.ai_sheen_flags) ? verdict.ai_sheen_flags : [],
      defect_severity: verdict.defect_severity || 'NONE',
      rationale: verdict.rationale || '',
      suggested_fix: verdict.suggested_fix || '',
      question_prompt: sample.question_prompt,
    });
  }

  const byYear = {};
  const byStem = {};
  const byTruthTier = {};
  for (const s of scored) {
    for (const [bucket, key] of [[byYear, s.year_group], [byStem, s.stem_type], [byTruthTier, s.truth_tier]]) {
      if (!bucket[key]) bucket[key] = { n: 0, exact: 0, adjacent: 0, highDefects: 0, medDefects: 0 };
      bucket[key].n++;
      if (s.exact_match) bucket[key].exact++;
      if (s.adjacent_match) bucket[key].adjacent++;
      if (s.defect_severity === 'HIGH') bucket[key].highDefects++;
      if (s.defect_severity === 'MED') bucket[key].medDefects++;
    }
  }

  const highDefects = scored.filter((s) => s.defect_severity === 'HIGH' || s.factual_errors.length > 0 || Math.abs(s.tier_delta) === 2);
  const summary = {
    generated_at: new Date().toISOString(),
    model: MODEL,
    total_sampled: samples.length,
    total_scored: scored.length,
    parse_errors: parseErrors,
    exact_match_count: exactMatch,
    exact_match_pct: Number(((exactMatch / Math.max(1, scored.length)) * 100).toFixed(1)),
    adjacent_match_count: adjacentMatch,
    adjacent_match_pct: Number(((adjacentMatch / Math.max(1, scored.length)) * 100).toFixed(1)),
    two_step_mismatch_count: twoStepMismatch,
    high_defect_count: scored.filter((s) => s.defect_severity === 'HIGH').length,
    med_defect_count: scored.filter((s) => s.defect_severity === 'MED').length,
    factual_error_scripts: scored.filter((s) => s.factual_errors.length > 0).length,
    jargon_flagged_scripts: scored.filter((s) => s.age_appropriateness === 'too_advanced_jargon').length,
    usage_totals: usageTotals,
    plain_only_ks3_units: plainOnlyNotes,
    by_year: byYear,
    by_stem: byStem,
    by_truth_tier: byTruthTier,
    priority_review: highDefects,
    results: scored,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(summary, null, 2) + '\n', 'utf8');

  console.log(`\n🎉 KS3 Double-Blind Standardisation DONE: ${scored.length}/${samples.length} scored (parse errors: ${parseErrors})`);
  console.log(`   Exact Tier Match: ${exactMatch}/${scored.length} (${summary.exact_match_pct}%) | Adjacent (±1): ${adjacentMatch}/${scored.length} (${summary.adjacent_match_pct}%) | 2-Step Inversion: ${twoStepMismatch}`);
  console.log(`   Defects: HIGH=${summary.high_defect_count} · MED=${summary.med_defect_count} · Factual=${summary.factual_error_scripts} · Jargon=${summary.jargon_flagged_scripts}`);
  console.log(`   Tokens: in=${usageTotals.promptTokenCount.toLocaleString()} out=${usageTotals.candidatesTokenCount.toLocaleString()} thought=${usageTotals.thoughtsTokenCount.toLocaleString()}`);
  console.log(`   Saved: ${OUT_PATH}`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
