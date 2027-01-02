#!/usr/bin/env node
/**
 * scripts/repair_quiz_semantics_and_psychometrics.mjs
 *
 * Wave 4 (#2A) — Examiner-Grade Quiz Surgery (`£0.00` TTS — NEVER touches `narrative_blocks`!).
 *   - Part 1: Audits & repairs all `shiftedExplFlags` reported by `audit_quiz_semantics.cjs --all --json`
 *             via `gemini-4-neon:batchGenerateContent`. Classifies each as GENUINELY_SHIFTED vs
 *             SYNONYM_PARAPHRASE, rewriting/clarifying concise British-English explanations grounded
 *             strictly in that lesson's `narrative_blocks`.
 *   - Part 2: Rebalances all `>=1.5x` length-biased MCQs AND `ParenA` (parenthetical gloss asymmetry)
 *             items across all 84 units via `gemini-4-neon:batchGenerateContent`, applying edits ONLY
 *             when deterministic validation passes (4 unique options, exact `correct` + `answer`,
 *             newRatio < 1.40, 0 anachronisms, 0 broken keys).
 *
 * Outputs `audits/quiz_surgery_report.json` with full diagnostics and modified unit IDs.
 *
 * Usage:
 *   node scripts/repair_quiz_semantics_and_psychometrics.mjs --dry-run
 *   node scripts/repair_quiz_semantics_and_psychometrics.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, 'data');
const REPORT_PATH = path.join(ROOT, 'audits', 'quiz_surgery_report.json');
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const DRY_RUN = process.argv.includes('--dry-run');
const ONLY_SEM = process.argv.includes('--only-semantics');
const ONLY_PSY = process.argv.includes('--only-psychometrics');

const ANACHRONISM_RULES = [
  { maxYear: 1440, label: 'printed book/handbook pre-1440', re: /\bprinted\b|\bprinting press\b|\bprinted handbooks?\b/i },
  { maxYear: 1500, label: 'musket pre-1500', re: /\bmuskets?\b/i },
  { maxYear: 1721, label: 'Prime Minister pre-1721', re: /\bprime minister\b/i },
  { maxYear: 1750, label: 'rifle pre-1750', re: /\brifles?\b/i },
  { maxYear: 1800, label: 'Sandhurst pre-1800', re: /\bsandhurst\b/i },
  { maxYear: 1825, label: 'railway pre-1825', re: /\brailways?\b|\bsteam trains?\b/i },
  { maxYear: 1880, label: 'aseptic ward pre-1880', re: /\baseptic\b/i },
  { maxYear: 1895, label: 'X-ray pre-1895', re: /\bx[\s-]?rays?\b/i },
  { maxYear: 1900, label: 'radio/television pre-1900', re: /\btelevision\b|\bradio broadcast\b/i },
  { maxYear: 1928, label: 'antibiotic/penicillin pre-1928', re: /\bantibiotics?\b|\bpenicillin\b/i },
  { maxYear: 1942, label: 'nuclear/atomic weapon pre-1942', re: /\bnuclear\b|\batomic bomb\b/i },
  { maxYear: 1919, label: 'United Nations/NATO pre-1919', re: /\bunited nations\b|\bnato\b/i },
  { maxYear: 1948, label: 'NHS pre-1948', re: /\bnhs\b|\bnational health service\b/i },
  { maxYear: 1960, label: 'internet/computer pre-1960', re: /\binternet\b|\bcomputers?\b|\bmri scanner\b|\bct scanner\b/i },
];

const UNIT_ERA_CAP = {
  anglo_saxon_norman: 1099, richard_and_john: 1216, aqa_norman_england: 1100,
  henry_viii_ministers: 1540, spain_new_world: 1555, eee: 1588,
  aqa_elizabethan_england: 1603, british_america: 1783, american_west: 1895,
  ocr_persian_empire: 0, ocr_alexander: 0, ocr_foundations_of_rome: 0, ocr_cleopatra: 0,
};

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'were', 'was', 'into', 'over',
  'what', 'when', 'where', 'which', 'who', 'why', 'how', 'did', 'does', 'had', 'have',
  'has', 'not', 'but', 'are', 'their', 'they', 'his', 'her', 'its', 'about', 'after',
  'before', 'under', 'between', 'during', 'against', 'through', 'many', 'most', 'more',
  'some', 'such', 'than', 'then', 'also', 'only', 'been', 'being', 'both', 'each',
  'other', 'very', 'much', 'onto', 'within', 'because', 'while', 'there', 'used',
  'made', 'became', 'first', 'would', 'could', 'should', 'later', 'early', 'late',
  'main', 'named', 'called', 'people', 'group', 'groups', 'state', 'states', 'country',
  'government', 'british', 'english', 'britain', 'england', 'europe', 'european',
  'century', 'years', 'year', 'time', 'world', 'history', 'war',
]);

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
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function contentTokens(text) {
  return new Set(
    String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !STOPWORDS.has(w)),
  );
}

function resolveAnsIndex(q, opts) {
  if (typeof q.correct === 'number' && q.correct >= 0 && q.correct < opts.length) return q.correct;
  if (typeof q.answer === 'number' && q.answer >= 0 && q.answer < opts.length) return q.answer;
  if (typeof q.answer === 'string') {
    const idx = opts.findIndex((o) => o.trim().toLowerCase() === q.answer.trim().toLowerCase());
    if (idx >= 0) return idx;
  }
  return -1;
}

function inferMaxYear(uid, lessonTitle, qText) {
  if (Object.prototype.hasOwnProperty.call(UNIT_ERA_CAP, uid)) return UNIT_ERA_CAP[uid];
  const comb = `${lessonTitle} ${qText}`;
  if (/\b(?:medieval|norman|anglo-saxon|feudal|black death|1348|crusade|magna carta|baron|villein)\b/i.test(comb)) {
    const yrs = [...qText.matchAll(/\b(1[5-9]\d{2}|20\d{2})\b/g)];
    if (!yrs.length) return 1499;
  }
  if (/\b(?:renaissance|tudor|elizabethan|stuart|vesalius|harvey|sydenham|great plague|1665)\b/i.test(comb)) {
    const yrs = [...qText.matchAll(/\b(1[89]\d{2}|20\d{2})\b/g)];
    if (!yrs.length) return 1700;
  }
  const qY = [...qText.matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)].map((m) => Number(m[1]));
  if (qY.length) return Math.max(...qY);
  const lY = [...lessonTitle.matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)].map((m) => Number(m[1]));
  if (lY.length) return Math.max(...lY);
  return 2026;
}

function hasAnachronism(uid, lessonTitle, qText, ansText, distractors) {
  const maxYear = inferMaxYear(uid, lessonTitle, qText);
  for (const rule of ANACHRONISM_RULES) {
    if (maxYear < rule.maxYear) {
      if (rule.re.test(qText) || rule.re.test(ansText)) continue;
      for (const d of distractors) {
        if (rule.label === 'NHS pre-1948' && /\bpost[\s-]?war\b/i.test(d)) continue;
        if (rule.label === 'internet/computer pre-1960' && /\bcolossus\b/i.test(d)) continue;
        if (rule.re.test(d)) return rule.label;
      }
    }
  }
  return null;
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const s = cleaned.indexOf('[');
    const e = cleaned.lastIndexOf(']');
    if (s >= 0 && e > s) return JSON.parse(cleaned.slice(s, e + 1));
    const os = cleaned.indexOf('{');
    const oe = cleaned.lastIndexOf('}');
    if (os >= 0 && oe > os) return JSON.parse(cleaned.slice(os, oe + 1));
    throw new Error(`Invalid JSON: ${cleaned.slice(0, 220)}`);
  }
}

async function runBatchGroups(apiKey, groups, label) {
  const allResults = [];
  const CHUNK_SIZE = 12;
  const subBatches = [];
  for (let i = 0; i < groups.length; i += CHUNK_SIZE) subBatches.push(groups.slice(i, i + CHUNK_SIZE));

  for (let bi = 0; bi < subBatches.length; bi++) {
    const batch = subBatches[bi];
    const inlineRequests = batch.map((g, gi) => ({
      request: {
        contents: [{ role: 'user', parts: [{ text: g.prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.15, maxOutputTokens: 32768, thinkingConfig: { thinkingLevel: 'medium' } },
      },
      metadata: { key: `${label}-${bi}-${gi}` },
    }));
    const createRes = await fetch(`${API_BASE}/models/${MODEL}:batchGenerateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch: {
          display_name: `quiz-surgery-${label}-${bi}-${Date.now()}`,
          input_config: { requests: { requests: inlineRequests } },
        },
      }),
    });
    if (!createRes.ok) throw new Error(`Batch create HTTP ${createRes.status}: ${(await createRes.text()).slice(0, 400)}`);
    const created = await createRes.json();
    const batchName = created.name;
    console.log(`   📦 Submitted ${label} batch ${bi + 1}/${subBatches.length}: ${batchName} (${batch.length} reqs)`);

    let succeeded = false;
    for (let poll = 1; poll <= 240; poll++) {
      await new Promise((r) => setTimeout(r, 5000));
      const pollRes = await fetch(`${API_BASE}/${batchName}`, { headers: { 'x-goog-api-key': apiKey } }).catch(() => null);
      if (!pollRes || !pollRes.ok) continue;
      const pollJson = await pollRes.json();
      const state = pollJson.metadata?.state || '';
      if (state === 'BATCH_STATE_SUCCEEDED') {
        const resArr = pollJson.response?.inlinedResponses?.inlinedResponses || pollJson.response?.inlinedResponses || [];
        batch.forEach((g, idx) => {
          const txt = resArr[idx]?.response?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || '').join('') || '';
          if (!txt) console.warn(`      ⚠️ Empty batch entry ${label}-${bi}-${idx} (finishReason=${resArr[idx]?.response?.candidates?.[0]?.finishReason || resArr[idx]?.error?.message || 'unknown'})`);
          allResults.push({ group: g, txt });
        });
        succeeded = true;
        break;
      }
      if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
        throw new Error(`Batch ${batchName} failed: ${JSON.stringify(pollJson.error || {})}`);
      }
    }
    if (!succeeded) throw new Error(`Timed out polling ${batchName}`);
  }
  return allResults;
}

function getLessonProse(unitData, lid) {
  const lesson = (unitData.lessons || []).find((l) => (l.id || l.title || 'unknown') === lid);
  if (!lesson) return { lesson: null, prose: '' };
  const prose = (lesson.narrative_blocks || []).map((b) => `${b.title || ''}: ${stripHtml(b.text || '')}`).join('\n').slice(0, 2600);
  return { lesson, prose };
}

function chunkArray(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function main() {
  const apiKey = resolveApiKey();
  if (!DRY_RUN && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }

  const modifiedUnits = new Set();
  const unitCache = new Map();
  const loadUnit = (uid) => {
    if (!unitCache.has(uid)) {
      unitCache.set(uid, JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${uid}.json`), 'utf8')));
    }
    return unitCache.get(uid);
  };

  const report = {
    generated_at: new Date().toISOString(),
    model: MODEL,
    semantics: { total: 0, genuinely_shifted: 0, synonym_paraphrase: 0, updated: 0, skipped: 0 },
    psychometrics: { total_candidates: 0, r15_candidates: 0, paren_candidates: 0, updated: 0, rejected: 0 },
    modified_units: [],
  };

  // ---------------- PART 1: Shifted Explanations (115 items) ----------------
  if (!ONLY_PSY) {
    const semRaw = execSync('node scripts/audit_quiz_semantics.cjs --all --json', { cwd: ROOT, encoding: 'utf8', maxBuffer: 25 * 1024 * 1024 });
    const sem = JSON.parse(semRaw);
    const items = sem.shiftedExplFlags || [];
    report.semantics.total = items.length;
    console.log(`\n🔧 Part 1 — Shifted Explanations: ${items.length} flagged item(s)`);

    const enriched = items.map((it, gi) => {
      const unitData = loadUnit(it.uid);
      const { prose } = getLessonProse(unitData, it.lid);
      return {
        key: `${gi}`,
        uid: it.uid,
        lid: it.lid,
        idx: it.idx,
        question: it.q,
        answer: it.ans,
        current_explanation: it.expl,
        matched_other_question: it.matchedOtherQ,
        lesson_prose_excerpt: prose.slice(0, 1200),
      };
    });

    if (!DRY_RUN && enriched.length > 0) {
      const batches = chunkArray(enriched, 12).map((slice) => ({
        items: slice,
        prompt: `You are a senior UK History editor auditing quiz explanations strictly grounded in lesson prose.
For each item below, compare "question", "answer", "current_explanation", and "matched_other_question" against "lesson_prose_excerpt".
1. Classify "verdict" as:
   - "GENUINELY_SHIFTED" if current_explanation explains a different question/fact or misses why this exact answer is right.
   - "SYNONYM_PARAPHRASE" if current_explanation is factually about this exact Q+A but uses different wording.
2. Write "new_explanation": ONE crisp, accurate British-English sentence (<= 28 words, NO school names, NO US -ize) that:
   - Explains clearly WHY "answer" answers "question", grounded strictly in lesson_prose_excerpt.
   - Explicitly echoes at least ONE distinctive 4+ letter content word (noun, proper name, or year) from "question" or "answer" so pupils immediately connect the explanation to the question!

Return ONLY a JSON array matching input order:
[{"key":"0","verdict":"GENUINELY_SHIFTED"|"SYNONYM_PARAPHRASE","new_explanation":"..."}]

ITEMS:
${JSON.stringify(slice)}`,
      }));

      const resArr = await runBatchGroups(apiKey, batches, 'sem');
      for (const { group, txt } of resArr) {
        let parsed = [];
        try { parsed = parseJsonSafe(txt); } catch (e) { console.warn(`      ⚠️ JSON parse fail: ${e.message}`); continue; }
        if (!Array.isArray(parsed)) continue;
        const byKey = new Map(parsed.map((x) => [String(x.key), x]));
        for (const it of group.items) {
          const fix = byKey.get(String(it.key));
          if (!fix || !fix.new_explanation) { report.semantics.skipped++; continue; }
          const expl = String(fix.new_explanation).trim();
          const qaToks = contentTokens(`${it.question} ${it.answer}`);
          const eToks = contentTokens(expl);
          let hits = 0;
          for (const t of eToks) if (qaToks.has(t)) hits++;
          if (hits === 0 || expl.length < 15) {
            report.semantics.skipped++;
            continue;
          }
          if (fix.verdict === 'GENUINELY_SHIFTED') report.semantics.genuinely_shifted++;
          else report.semantics.synonym_paraphrase++;

          const uData = loadUnit(it.uid);
          const lesson = (uData.lessons || []).find((l) => (l.id || l.title || 'unknown') === it.lid);
          if (lesson?.quiz?.[it.idx]) {
            lesson.quiz[it.idx].explanation = expl;
            modifiedUnits.add(it.uid);
            report.semantics.updated++;
          }
        }
      }
      console.log(`   ✅ Part 1 applied: ${report.semantics.updated}/${items.length} (${report.semantics.genuinely_shifted} genuine shifts, ${report.semantics.synonym_paraphrase} synonym clarifications, ${report.semantics.skipped} skipped).`);
    }
  }

  // ---------------- PART 2: >=1.5x Length-Biased MCQs & ParenA ----------------
  if (!ONLY_SEM) {
    const candidates = [];
    const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort();
    for (const f of files) {
      const uid = f.replace(/\.json$/, '');
      let raw;
      try { raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8')); } catch { continue; }
      if (!raw || !Array.isArray(raw.lessons)) continue;
      for (const lesson of raw.lessons) {
        const lid = lesson.id || lesson.title || 'unknown';
        const lTitle = lesson.title || '';
        const prose = (lesson.narrative_blocks || []).map((b) => stripHtml(b.text || '')).join(' ').slice(0, 1200);
        const quiz = Array.isArray(lesson.quiz) ? lesson.quiz : [];
        quiz.forEach((q, idx) => {
          const opts = Array.isArray(q.options) ? q.options.map((o) => String(o ?? '').trim()) : [];
          if (opts.length !== 4) return;
          const ansIdx = resolveAnsIndex(q, opts);
          if (ansIdx < 0) return;
          const ansText = opts[ansIdx];
          const distractors = opts.filter((_, i) => i !== ansIdx);
          const avgD = distractors.reduce((a, b) => a + b.length, 0) / distractors.length;
          const ratio = avgD > 0 ? ansText.length / avgD : 1;
          const isR15 = ratio >= 1.5;
          const isParenA = /\([^)]{2,}\)/.test(ansText) && !distractors.some((d) => /\([^)]{2,}\)/.test(d));
          if (isR15 || isParenA) {
            if (isR15) report.psychometrics.r15_candidates++;
            if (isParenA) report.psychometrics.paren_candidates++;
            candidates.push({
              key: `${candidates.length}`,
              uid,
              lid,
              lTitle,
              idx,
              isR15,
              isParenA,
              ratio: Number(ratio.toFixed(2)),
              question: String(q.question || q.q || '').trim(),
              options: opts,
              correct: ansIdx,
              answer: ansText,
              explanation: String(q.explanation || '').trim(),
              prose,
            });
          }
        });
      }
    }
    report.psychometrics.total_candidates = candidates.length;
    console.log(`\n🔧 Part 2 — MCQ Psychometrics: ${candidates.length} candidates (${report.psychometrics.r15_candidates} >=1.5x, ${report.psychometrics.paren_candidates} ParenA)`);

    if (!DRY_RUN && candidates.length > 0) {
      const batches = chunkArray(candidates, 12).map((slice) => ({
        items: slice,
        prompt: `You are an expert UK History assessment psychometrician (Haladyna, Downing & Rodriguez 2002).
Rewrite ONLY the 4 "options" (keeping the EXACT same factual meaning of the correct answer at index "correct"!) so that:
1. If "isR15" is true: correct_option_length / avg_distractor_length MUST be between 0.80 and 1.25 (strictly < 1.35!). Either tighten wordiness on the correct option OR enrich the 3 distractors with equally specific, concrete, period-accurate, historically plausible detail.
2. If "isParenA" is true: eliminate parenthetical clue asymmetry! Remove any trailing "(...)" gloss solely on the correct option (move essential info into running phrasing or strip the extra gloss), so the correct option doesn't stand out visually.
3. HARD RULES:
   - Keep EXACTLY 4 unique, non-empty options in British English (zero US -ize/-or).
   - ZERO era anachronisms (never invent rifles pre-1750, railways pre-1825, X-rays pre-1895, antibiotics/penicillin pre-1928, NHS pre-1948, UN/NATO pre-1919, nuclear pre-1942, computers pre-1960).
   - Keep the correct option strictly at index "correct" (0-3) and set "answer" equal to options[correct].
   - Match the unit age level (ks2_* = warm clear Y3-Y6 language; GCSE = precise exam language).
   - NEVER make a distractor accidentally true!

Return ONLY a JSON array matching input order:
[{"key":"0","options":["...","...","...","..."],"correct":0,"answer":"..."}]

ITEMS:
${JSON.stringify(slice.map(({ key, uid, isR15, isParenA, ratio, question, options, correct, explanation, prose }) => ({ key, uid, isR15, isParenA, ratio, question, options, correct, explanation, prose: prose.slice(0, 700) })))}`,
      }));

      const resArr = await runBatchGroups(apiKey, batches, 'psy');
      for (const { group, txt } of resArr) {
        let parsed = [];
        try { parsed = parseJsonSafe(txt); } catch (e) { console.warn(`      ⚠️ JSON parse fail: ${e.message}`); continue; }
        if (!Array.isArray(parsed)) continue;
        const byKey = new Map(parsed.map((x) => [String(x.key), x]));
        for (const it of group.items) {
          const fix = byKey.get(String(it.key));
          if (!fix || !Array.isArray(fix.options) || fix.options.length !== 4) {
            report.psychometrics.rejected++;
            continue;
          }
          const newOpts = fix.options.map((o) => String(o ?? '').trim());
          const uniq = new Set(newOpts.map((o) => o.toLowerCase()));
          if (uniq.size !== 4 || newOpts.some((o) => !o)) {
            report.psychometrics.rejected++;
            continue;
          }
          const newAnsIdx = it.correct;
          const newAns = newOpts[newAnsIdx];
          const newDist = newOpts.filter((_, i) => i !== newAnsIdx);
          const avgD = newDist.reduce((a, b) => a + b.length, 0) / newDist.length;
          const newRatio = avgD > 0 ? newAns.length / avgD : 1;
          if (it.isR15 && newRatio >= 1.40) {
            report.psychometrics.rejected++;
            continue;
          }
          if (it.isParenA && /\([^)]{2,}\)/.test(newAns) && !newDist.some((d) => /\([^)]{2,}\)/.test(d))) {
            report.psychometrics.rejected++;
            continue;
          }
          if (hasAnachronism(it.uid, it.lTitle, it.question, newAns, newDist)) {
            report.psychometrics.rejected++;
            continue;
          }

          const uData = loadUnit(it.uid);
          const lesson = (uData.lessons || []).find((l) => (l.id || l.title || 'unknown') === it.lid);
          const qObj = lesson?.quiz?.[it.idx];
          if (!qObj) { report.psychometrics.rejected++; continue; }
          qObj.options = newOpts;
          qObj.correct = newAnsIdx;
          qObj.answer = newAns;
          if (Object.prototype.hasOwnProperty.call(qObj, 'a')) qObj.a = newAns;
          modifiedUnits.add(it.uid);
          report.psychometrics.updated++;
        }
      }
      console.log(`   ✅ Part 2 applied: ${report.psychometrics.updated}/${candidates.length} (${report.psychometrics.rejected} rejected by safety validators).`);
    }
  }

  // Save modified unit JSONs (ONLY touched quiz fields — zero narrative_blocks edits!)
  report.modified_units = [...modifiedUnits].sort();
  if (!DRY_RUN) {
    for (const uid of report.modified_units) {
      fs.writeFileSync(path.join(DATA_DIR, `${uid}.json`), JSON.stringify(unitCache.get(uid), null, 2) + '\n', 'utf8');
    }
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
    console.log(`\n🎉 Saved ${report.modified_units.length} modified unit JSON(s) and report at ${REPORT_PATH}`);
  }
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
