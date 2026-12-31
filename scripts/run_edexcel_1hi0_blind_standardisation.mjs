#!/usr/bin/env node
/**
 * scripts/run_edexcel_1hi0_blind_standardisation.mjs
 *
 * Wave 5 (#2B) — Double-Blind Pearson Edexcel GCSE (9-1) History (1HI0)
 * Standardisation Audit across ALL 17 Edexcel units (102 stratified scripts,
 * 6 per unit across Low / Mid / Top tiers spanning all 13 Edexcel stems).
 *
 * Strips ALL HistoryStep tier labels, marks, word counts, and annotations before
 * submitting to `gemini-4-neon:batchGenerateContent` acting as a Senior Pearson
 * Edexcel 1HI0 Examiner. Saves raw findings to
 * `audits/edexcel_1hi0_blind_standardisation_results.json`.
 *
 * Usage:
 *   node scripts/run_edexcel_1hi0_blind_standardisation.mjs --dry-run
 *   node scripts/run_edexcel_1hi0_blind_standardisation.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, 'data');
const MEMORY_PATH = path.join(DATA_DIR, 'calibration', 'examiner_memory_bank.json');
const OUT_PATH = path.join(ROOT, 'audits', 'edexcel_1hi0_blind_standardisation_results.json');
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const DRY_RUN = process.argv.includes('--dry-run');

const EDEXCEL_UNITS = [
  'edexcel_medicine', 'crime_punishment', 'migrants_britain', 'warfare_british_society',
  'cme_new', 'gcse_cold_war', 'american_west', 'spain_new_world', 'british_america',
  'eee', 'anglo_saxon_norman', 'henry_viii_ministers', 'richard_and_john',
  'weimar_nazi_germany', 'usa', 'russia_soviet_union', 'maos_china',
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

function stripHtml(str = '') {
  return String(str || '')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function parseMarks(q, ep) {
  if (typeof q.marks === 'number' && Number.isFinite(q.marks)) return q.marks;
  const raw = String(q.marks || q.tariff || ep?.tariff || q.type || '');
  const m = raw.match(/\b(2|4|6|8|12|16)\b/);
  return m ? Number(m[1]) : 0;
}

function detectStem(q, ep) {
  const marks = parseMarks(q, ep);
  const text = String(q.question || q.prompt || '');
  const qType = String(q.type || q.question_type || '').toLowerCase();
  const isInterp = /\binterpretation/i.test(text) || qType.includes('interp');
  if ((marks === 2 || marks === 4 || marks === 6) && (/\bfeatures?\b/i.test(text) || qType.includes('feature'))) return 'edexcel_feature_2';
  if (marks === 4) {
    if (/follow\s*up/i.test(text) || qType.includes('follow')) return 'edexcel_followup_4';
    if (/(?:similar|different|difference|differ|differed|changed)/i.test(text) && !isInterp) return 'edexcel_comparison_4';
    if (/consequence/i.test(text) || qType.includes('consequence')) return 'edexcel_consequence_4';
    if (/\binfer/i.test(text) || qType.includes('infer')) return 'edexcel_inference_4';
    if (isInterp && /(?:\bwhy\b|reason)/i.test(text)) return 'edexcel_interp_why_4';
    if (isInterp) return 'edexcel_interp_diff_4';
  }
  if (marks === 8) {
    if (/\buseful\b/i.test(text) || qType.includes('util')) return 'edexcel_utility_8';
    if (/narrative\s+account/i.test(text) || qType.includes('narrative')) return 'edexcel_narrative_8';
    if (/\bimportance\b/i.test(text) || qType.includes('importance')) return 'edexcel_importance_8';
    if (/consequence/i.test(text) || qType.includes('consequence')) return 'edexcel_consequence_4';
  }
  if (marks === 12) return 'edexcel_12m_explain';
  if (marks >= 16) return isInterp ? 'edexcel_interp_verdict_16' : 'edexcel_16m_agree';
  return null;
}

function tierRank(k, v) {
  const km = String(k).match(/(\d+)/);
  if (km) return Number(km[1]);
  const sm = String(v?.score || '').match(/(\d+)/);
  return sm ? Number(sm[1]) : 0;
}

function parseTargetRange(scoreStr, maxMarks) {
  const s = String(scoreStr || '');
  const rangeM = s.match(/(\d+)\s*[–-]\s*(\d+)\s*\/\s*(\d+)/);
  if (rangeM) return { lo: Number(rangeM[1]), hi: Number(rangeM[2]), max: Number(rangeM[3]) };
  const singleM = s.match(/(\d+)\s*\/\s*(\d+)/);
  if (singleM) return { lo: Number(singleM[1]), hi: Number(singleM[1]), max: Number(singleM[2]) };
  return { lo: 0, hi: maxMarks, max: maxMarks };
}

function collectSample() {
  const samples = [];
  let scriptSeq = 1;
  for (const unitId of EDEXCEL_UNITS) {
    const unitPath = path.join(DATA_DIR, `${unitId}.json`);
    if (!fs.existsSync(unitPath)) continue;
    const data = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
    const pool = [];
    for (const lesson of data.lessons || []) {
      const eps = Array.isArray(lesson.exam_practice) ? lesson.exam_practice : (lesson.exam_practice ? [lesson.exam_practice] : []);
      for (const ep of eps) {
        const qs = ep.questions || (ep.question ? [ep] : []);
        for (let qi = 0; qi < qs.length; qi++) {
          const q = qs[qi];
          const stem = detectStem(q, ep);
          const marks = parseMarks(q, ep);
          if (!stem || !marks || !q.model_tiers || typeof q.model_tiers !== 'object') continue;
          const ordered = Object.entries(q.model_tiers)
            .map(([k, v]) => ({ key: k, val: v, rank: tierRank(k, v) }))
            .sort((a, b) => a.rank - b.rank);
          if (ordered.length < 2) continue;
          pool.push({ unitId, lessonId: lesson.id, qi, ep, q, stem, marks, ordered });
        }
      }
    }

    // Group by stem inside unit, rotate to pick 6 varied scripts per unit (2 Low, 2 Mid, 2 Top)
    const byStem = new Map();
    for (const p of pool) {
      if (!byStem.has(p.stem)) byStem.set(p.stem, []);
      byStem.get(p.stem).push(p);
    }
    const pickedItems = [];
    const stemsArr = [...byStem.keys()];
    let round = 0;
    while (pickedItems.length < 6 && round < 10) {
      for (const st of stemsArr) {
        if (pickedItems.length >= 6) break;
        const arr = byStem.get(st);
        const idx = (round * 2 + (pickedItems.length % 2)) % arr.length;
        const item = arr[idx];
        if (!pickedItems.includes(item) || arr.length === 1) {
          pickedItems.push(item);
        }
      }
      round++;
    }

    const tierCycle = ['top', 'mid', 'low', 'top', 'mid', 'low'];
    pickedItems.slice(0, 6).forEach((item, idx) => {
      let desired = tierCycle[idx];
      let chosen;
      if (desired === 'top') chosen = item.ordered[item.ordered.length - 1];
      else if (desired === 'low') chosen = item.ordered[0];
      else chosen = item.ordered.length >= 3 ? item.ordered[Math.floor(item.ordered.length / 2)] : item.ordered[0];

      const rawText = stripHtml(typeof chosen.val === 'string' ? chosen.val : chosen.val?.text || '');
      if (!rawText || rawText.length < 20) return;

      const spagEligible = (item.stem === 'edexcel_16m_agree' && ['edexcel_medicine', 'crime_punishment', 'migrants_britain', 'warfare_british_society'].includes(unitId)) ||
        item.stem === 'edexcel_interp_verdict_16';
      const targetRange = parseTargetRange(chosen.val?.score, item.marks);
      const stimulusParts = [];
      if (item.ep?.stimulus || item.q?.stimulus) stimulusParts.push(stripHtml(item.ep?.stimulus || item.q?.stimulus));
      if (item.ep?.sources_text || item.q?.sources) {
        const sArr = Array.isArray(item.q?.sources) ? item.q.sources : [];
        if (sArr.length) stimulusParts.push(sArr.map((s) => `${s.label || s.title || 'Source'}: ${stripHtml(s.text || s.content || '')}`).join('\n'));
      }
      if (item.q?.interpretations && Array.isArray(item.q.interpretations)) {
        stimulusParts.push(item.q.interpretations.map((ip) => `${ip.label || ip.title || 'Interpretation'}: ${stripHtml(ip.text || '')}`).join('\n'));
      }

      samples.push({
        blindId: `EDX-${String(scriptSeq++).padStart(3, '0')}`,
        unitId,
        lessonId: item.lessonId,
        qIndex: item.qi,
        stem: item.stem,
        marks: item.marks,
        spagMax: spagEligible ? 4 : 0,
        question: stripHtml(item.q.question || item.q.prompt || ''),
        stimulus: stimulusParts.join('\n').slice(0, 1800),
        candidateText: rawText,
        // Held strictly outside the prompt sent to the blind examiner!
        _truth: {
          tierKey: chosen.key,
          tierRole: chosen === item.ordered[item.ordered.length - 1] ? 'TOP' : (chosen === item.ordered[0] ? 'LOW' : 'MID'),
          targetScoreStr: String(chosen.val?.score || ''),
          targetRange,
        },
      });
    });
  }
  return samples;
}

function buildBlindPrompt(s, memoryBank) {
  const spec = memoryBank.stems?.[s.stem] || {};
  const rules = (spec.examiner_rules || []).map((r) => `- ${r}`).join('\n');
  return `You are a strict Senior Pearson Edexcel GCSE (9-1) History (1HI0) Principal Examiner conducting DOUBLE-BLIND standardisation marking.
You do NOT know whether this candidate script is low, middle, or top band — mark strictly on official Edexcel 1HI0 Assessment Objectives and positive best-fit marking!

SCRIPT ID: ${s.blindId}
STEM TYPE: ${s.stem}
MAXIMUM CONTENT MARKS: ${s.marks}${s.spagMax ? ` (+${s.spagMax} SPaG)` : ' (0 SPaG)'}
MARKING MODE: ${spec.marking_mode || 'Level of Response'}
OFFICIAL STEM CRITERIA:
${rules}

QUESTION:
${s.question}
${s.stimulus ? `\nSTIMULUS:\n${s.stimulus}` : ''}

CANDIDATE RESPONSE (verbatim, unedited):
"""
${s.candidateText}
"""

Score strictly and honestly! Return ONLY valid JSON:
{
  "blindId": "${s.blindId}",
  "blind_level": "L1" | "L2" | "L3" | "L4" | "Points",
  "blind_mark": <integer 0..${s.marks}>,
  "blind_spag": <integer 0..${s.spagMax}>,
  "ao_verdict": {
    "ao1": "brief 1-clause judgement",
    "ao2": "brief 1-clause judgement or N/A",
    "ao3": "brief 1-clause judgement or N/A",
    "ao4": "brief 1-clause judgement or N/A"
  },
  "exact_defects": ["concise defect tags if any, else empty array"],
  "examiner_rationale": "2 crisp sentences explaining why this script earns exactly this mark."
}`;
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try { return JSON.parse(cleaned); } catch {
    const s = cleaned.indexOf('{');
    const e = cleaned.lastIndexOf('}');
    if (s >= 0 && e > s) return JSON.parse(cleaned.slice(s, e + 1));
    throw new Error(`Invalid JSON: ${cleaned.slice(0, 200)}`);
  }
}

async function runBatch(apiKey, jobs) {
  const results = [];
  const CHUNK = 25;
  for (let i = 0; i < jobs.length; i += CHUNK) {
    const slice = jobs.slice(i, i + CHUNK);
    const inlineRequests = slice.map((j) => ({
      request: {
        contents: [{ role: 'user', parts: [{ text: j.prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1, maxOutputTokens: 16384, thinkingConfig: { thinkingLevel: 'medium' } },
      },
      metadata: { key: j.sample.blindId },
    }));
    const createRes = await fetch(`${API_BASE}/models/${MODEL}:batchGenerateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: {
          display_name: `edx-1hi0-blind-${i}-${Date.now()}`,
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
      const pollRes = await fetch(`${API_BASE}/${batchName}`, { headers: { 'x-goog-api-key': apiKey } }).catch(() => null);
      if (!pollRes || !pollRes.ok) continue;
      const pj = await pollRes.json();
      const st = pj.metadata?.state || '';
      if (st === 'BATCH_STATE_SUCCEEDED') {
        const resArr = pj.response?.inlinedResponses?.inlinedResponses || pj.response?.inlinedResponses || [];
        slice.forEach((j, idx) => {
          const txt = resArr[idx]?.response?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('') || '';
          if (!txt) console.warn(`      ⚠️ Empty blind entry ${j.sample.blindId} (finishReason=${resArr[idx]?.response?.candidates?.[0]?.finishReason || resArr[idx]?.error?.message || 'unknown'})`);
          results.push({ sample: j.sample, txt });
        });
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

async function main() {
  const apiKey = resolveApiKey();
  if (!DRY_RUN && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }
  const memoryBank = JSON.parse(fs.readFileSync(MEMORY_PATH, 'utf8'));
  const samples = collectSample();
  const stemCounts = {};
  for (const s of samples) stemCounts[s.stem] = (stemCounts[s.stem] || 0) + 1;
  console.log(`🧪 Edexcel 1HI0 Double-Blind Sample: ${samples.length} scripts across ${new Set(samples.map((s) => s.unitId)).size} units`);
  console.log('   Stems covered:', JSON.stringify(stemCounts));

  if (DRY_RUN) return;

  const jobs = samples.map((s) => ({ sample: s, prompt: buildBlindPrompt(s, memoryBank) }));
  const outputs = await runBatch(apiKey, jobs);

  const scored = [];
  let exactBandOk = 0;
  let within1Mark = 0;
  let within2Marks = 0;
  const outliers = [];

  for (const { sample, txt } of outputs) {
    let verdict;
    try { verdict = parseJsonSafe(txt); } catch (err) {
      console.warn(`   ⚠️ Parse fail on ${sample.blindId}: ${err.message}`);
      continue;
    }
    const { targetRange, tierRole, tierKey, targetScoreStr } = sample._truth;
    const tMid = (targetRange.lo + targetRange.hi) / 2;
    const bm = Number(verdict.blind_mark);
    const diff = bm - tMid;
    const inBand = bm >= targetRange.lo - 0 && bm <= targetRange.hi + 0;
    const near1 = bm >= targetRange.lo - 1 && bm <= targetRange.hi + 1;
    const near2 = bm >= targetRange.lo - 2 && bm <= targetRange.hi + 2;
    if (inBand) exactBandOk++;
    if (near1) within1Mark++;
    if (near2) within2Marks++;

    const entry = {
      blindId: sample.blindId,
      unitId: sample.unitId,
      lessonId: sample.lessonId,
      qIndex: sample.qIndex,
      stem: sample.stem,
      marks: sample.marks,
      tierKey,
      tierRole,
      targetScoreStr,
      targetRange,
      blind_level: verdict.blind_level,
      blind_mark: bm,
      blind_spag: verdict.blind_spag,
      diff_from_mid: Number(diff.toFixed(2)),
      in_band: inBand,
      near_1: near1,
      exact_defects: verdict.exact_defects || [],
      examiner_rationale: verdict.examiner_rationale || '',
      question: sample.question,
    };
    scored.push(entry);
    if (!near1 || (tierRole === 'TOP' && bm < sample.marks - (sample.marks >= 12 ? 1 : 0))) {
      outliers.push(entry);
    }
  }

  const byStem = {};
  for (const s of scored) {
    if (!byStem[s.stem]) byStem[s.stem] = { n: 0, inBand: 0, near1: 0, near2: 0, meanDiff: 0 };
    const b = byStem[s.stem];
    b.n++;
    if (s.in_band) b.inBand++;
    if (s.near_1) b.near1++;
    if (Math.abs(s.diff_from_mid) <= 2.5) b.near2++;
    b.meanDiff += s.diff_from_mid;
  }
  for (const k of Object.keys(byStem)) byStem[k].meanDiff = Number((byStem[k].meanDiff / byStem[k].n).toFixed(2));

  const summary = {
    generated_at: new Date().toISOString(),
    model: MODEL,
    total_scored: scored.length,
    exact_band_pct: Number(((exactBandOk / Math.max(1, scored.length)) * 100).toFixed(1)),
    within_1m_pct: Number(((within1Mark / Math.max(1, scored.length)) * 100).toFixed(1)),
    within_2m_pct: Number(((within2Marks / Math.max(1, scored.length)) * 100).toFixed(1)),
    outlier_count: outliers.length,
    by_stem: byStem,
    outliers,
    results: scored,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(summary, null, 2) + '\n', 'utf8');
  console.log(`\n🎉 Edexcel 1HI0 Blind Standardisation DONE: ${scored.length} scripts`);
  console.log(`   Exact Band: ${exactBandOk}/${scored.length} (${summary.exact_band_pct}%) | ±1m: ${within1Mark}/${scored.length} (${summary.within_1m_pct}%) | ±2m: ${within2Marks}/${scored.length} (${summary.within_2m_pct}%) | Outliers: ${outliers.length}`);
  console.log(`   Saved: ${OUT_PATH}`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
