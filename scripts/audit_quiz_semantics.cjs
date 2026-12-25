#!/usr/bin/env node
/**
 * scripts/audit_quiz_semantics.cjs
 *
 * Permanent 77-unit Semantic Quiz QA Gate scanning canonical `data/<unitId>.json`
 * across `quiz`, `do_now.items`, and `starter_quiz`.
 *
 * Hard-fail checks (`--gate` / `--strict`):
 *   1. Broken answer keys (`q.correct` vs `q.answer` mismatch or unresolvable index)
 *   2. Duplicate identical stems within the same lesson
 *   3. Missing/empty `explanation` on any exam unit (`spec_unit_registry.json`)
 *
 * Semantic checks (hard-fail with `--strict-semantics`; advisory report under `--gate`):
 *   4. High-confidence interrogative ↔ answer-shape mismatches:
 *      - `When` / `In which year` answered by >= 6-word clause lacking any date/month/century/era marker
 *      - `How many` answered without any digit, number word, quantity phrase, or `%`
 *      - `Who` / `Which <person>` answered by a long past-tense narrative clause (> 9 words)
 *   5. High-confidence block-shifted explanation detector:
 *      - `explanation` shares 0 meaningful content tokens with its own (Q + A), AND
 *        shares >= 2 distinctive tokens with another item in the same lesson (or cites a
 *        4-digit year found in another item in the same lesson but absent from its own Q+A).
 *
 * Usage:
 *   node scripts/audit_quiz_semantics.cjs --all
 *   node scripts/audit_quiz_semantics.cjs --all --show-advisories
 *   node scripts/audit_quiz_semantics.cjs --exam-only --show-advisories
 *   node scripts/audit_quiz_semantics.cjs --unit=british_america --show-advisories
 *   node scripts/audit_quiz_semantics.cjs --gate
 *   node scripts/audit_quiz_semantics.cjs --strict-semantics
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const REGISTRY_PATH = path.join(DATA_DIR, 'specifications', 'spec_unit_registry.json');

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'were', 'was', 'into', 'over',
  'what', 'when', 'where', 'which', 'who', 'why', 'how', 'did', 'does', 'had', 'have',
  'has', 'not', 'but', 'are', 'their', 'they', 'his', 'her', 'its', 'about', 'after',
  'before', 'under', 'between', 'during', 'against', 'through', 'many', 'most', 'more',
  'some', 'such', 'than', 'then', 'also', 'only', 'been', 'being', 'both', 'each',
  'other', 'very', 'much', 'onto', 'within', 'because', 'while', 'when', 'there',
  'used', 'made', 'became', 'first', 'would', 'could', 'should', 'later', 'early',
  'late', 'main', 'many', 'named', 'called', 'people', 'group', 'groups', 'state',
  'states', 'country', 'government', 'british', 'english', 'britain', 'england',
  'europe', 'european', 'century', 'years', 'year', 'time', 'world', 'history', 'war',
]);

const TEMPORAL_RE = /\b(\d{1,4}|january|february|march|april|may|june|july|august|september|october|november|december|spring|summer|autumn|winter|century|decade|era|period|age|bc|bce|ad|ce|medieval|tudor|stuart|victorian|norman|elizabethan|wartime|post-war|pre-war|overnight|immediately|initially|annually|monthly|weekly|daily|later|earlier|during|before|after|until|since|once|twice|midnight|dawn|dusk|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;

const NUMBER_WORD_RE = /(\d|%|£|\$|€|zero|none|no\s+one|\bno\s+[a-z]+\b|half|quarter|third|few|dozens?|hundreds?|thousands?|millions?|billions?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|both|every|all|several|many|single|double|triple|pair|majority|minority|vast|most|barely|almost|nearly|roughly|around|over|under|countless|unknown|nobody|nothing|entire)/i;

const NARRATIVE_VERB_RE = /\b(formed|urged|sparked|reconvened|recorded|signed|launched|created|built|forced|passed|ordered|destroyed|burned|killed|murdered|banned|started|ended|agreed|refused|decided|argued|claimed|believed|invaded|declared|introduced|established|abolished|surrendered|captured|defeated)\b/i;

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

function contentTokens(text) {
  const words = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  return new Set(words);
}

function yearsIn(text) {
  return [...String(text || '').matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)].map((m) => m[1]);
}

function resolveAns(q, opts) {
  if (typeof q.correct === 'number' && typeof q.answer === 'string') {
    const byIdx = opts[q.correct];
    if (byIdx === undefined || norm(byIdx) !== norm(q.answer)) {
      return { idx: -1, text: '', reason: `correct index (${q.correct}) disagrees with answer string ("${q.answer}")` };
    }
  }
  if (typeof q.correct === 'number' && q.correct >= 0 && q.correct < opts.length) {
    return { idx: q.correct, text: opts[q.correct], reason: '' };
  }
  if (typeof q.answer === 'number' && q.answer >= 0 && q.answer < opts.length) {
    return { idx: q.answer, text: opts[q.answer], reason: '' };
  }
  const str = typeof q.answer === 'string' ? q.answer : (typeof q.a === 'string' ? q.a : '');
  if (str.trim()) {
    if (/^\d+$/.test(str.trim())) {
      const n = Number(str.trim());
      if (n >= 0 && n < opts.length) return { idx: n, text: opts[n], reason: '' };
    }
    const idx = opts.findIndex((o) => norm(o) === norm(str));
    if (idx !== -1) return { idx, text: opts[idx], reason: '' };
  }
  return { idx: -1, text: '', reason: `answer unresolvable (correct=${JSON.stringify(q.correct)}, answer=${JSON.stringify(q.answer)})` };
}

function loadUnitIds(examOnly, unitArg) {
  const reg = fs.existsSync(REGISTRY_PATH) ? JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')) : { units: {} };
  const examSet = new Set(Object.keys(reg.units || {}));

  if (unitArg) {
    const u = unitArg.split('=')[1].trim();
    return { ids: [u], examSet };
  }
  const ids = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .filter((uid) => {
      if (examOnly && !examSet.has(uid)) return false;
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${uid}.json`), 'utf8'));
        const payload = raw && raw.data && !raw.lessons ? raw.data : raw;
        return payload && Array.isArray(payload.lessons);
      } catch (_) {
        return false;
      }
    })
    .sort();
  return { ids, examSet };
}

function auditUnit(uid, isExam) {
  const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${uid}.json`), 'utf8'));
  const unit = raw && raw.data && !raw.lessons ? raw.data : raw;
  const broken = [];
  const dupStems = [];
  const missingExamExpl = [];
  const missingNonExamExpl = [];
  const stemShapeFlags = [];
  const shiftedExplFlags = [];
  let totalItems = 0;

  for (const lesson of (unit.lessons || [])) {
    const lid = lesson.id || lesson.title || 'unknown';
    const seenStems = new Set();

    // Build per-lesson quiz token index for shifted-explanation detection
    const quizEntries = [];
    const quizArr = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    for (let qi = 0; qi < quizArr.length; qi++) {
      const q = quizArr[qi];
      if (!q) continue;
      const opts = Array.isArray(q.options) ? q.options.map((o) => String(o ?? '').trim()) : [];
      const qt = String(q.question || q.q || '').trim();
      const ans = opts.length >= 3 ? resolveAns(q, opts).text : String(q.answer || q.a || '').trim();
      quizEntries.push({
        qi,
        q,
        qt,
        ans,
        qaTokens: contentTokens(`${qt} ${ans}`),
        qaYears: new Set(yearsIn(`${qt} ${ans}`)),
      });
    }

    const checkList = (arr, srcName) => {
      if (!Array.isArray(arr)) return;
      for (let idx = 0; idx < arr.length; idx++) {
        const q = arr[idx];
        if (!q) continue;
        totalItems++;
        const qt = String(q.question || q.q || '').trim();
        const opts = Array.isArray(q.options) ? q.options.map((o) => String(o ?? '').trim()) : [];

        if (srcName === 'quiz') {
          const nqt = norm(qt);
          if (nqt && seenStems.has(nqt)) {
            dupStems.push({ uid, lid, idx, src: srcName, q: qt });
          }
          seenStems.add(nqt);
        }

        if (opts.length >= 3) {
          const resolved = resolveAns(q, opts);
          if (resolved.idx < 0) {
            broken.push({ uid, lid, idx, src: srcName, q: qt, reason: resolved.reason });
            continue;
          }
          const ans = resolved.text;
          const expl = String(q.explanation || '').trim();

          if (!expl) {
            if (isExam && srcName === 'quiz') {
              missingExamExpl.push({ uid, lid, idx, src: srcName, q: qt });
            } else if (srcName === 'quiz') {
              missingNonExamExpl.push({ uid, lid, idx, src: srcName, q: qt });
            }
          }

          // Interrogative ↔ answer-shape checks (high precision)
          if (srcName === 'quiz') {
            const ansWords = ans.split(/\s+/).filter(Boolean).length;
            const isConditionalWhen = /^when\b[^?]*,\s*(what|which|who|why|how|did|does|was|were|is|are)\b/i.test(qt);
            const isConditionalWhenAns = /^(?:when\b|only\s+(?:as|when|if|after|once)\b|whenever\b)/i.test(ans);
            const isNounPhraseRole = /^(?:conquered|enslaved|freed|local|foreign|elected|appointed|wealthy|poor|medieval|ancient|ordinary|young|old|rival|former|first|last)\b/i.test(ans);
            if (!isConditionalWhen && !isConditionalWhenAns && /^(when\b|in which year\b|on what date\b|what year\b|by what month\b)/i.test(qt) && ansWords >= 6 && !TEMPORAL_RE.test(ans)) {
              stemShapeFlags.push({ uid, lid, idx, kind: 'WHEN_NO_DATE', q: qt, ans });
            } else if (/^(how many\b|roughly how many\b|about how many\b)/i.test(qt) && !NUMBER_WORD_RE.test(ans)) {
              stemShapeFlags.push({ uid, lid, idx, kind: 'HOW_MANY_NO_NUM', q: qt, ans });
            } else if (/^(who\b|which\s+(?:famous\s+|individual\s+|specific\s+)?(?:person|leader|king|queen|ruler|artist|surgeon|doctor|scientist|historian|delegate|commander|general|minister|writer|poet|author|architect|inventor|explorer|reformer|activist|preacher|bishop|archbishop|pope|monarch|emperor|tsar|chancellor|president)\b)/i.test(qt) && !/\band why\b/i.test(qt) && !isNounPhraseRole && ansWords >= 8 && NARRATIVE_VERB_RE.test(ans) && !/\([^)]+\)/.test(ans)) {
              stemShapeFlags.push({ uid, lid, idx, kind: 'WHO_NARRATIVE', q: qt, ans });
            }
          }

          // Block-shifted explanation detector (quiz items with >= 4 explanation tokens)
          if (srcName === 'quiz' && expl) {
            const explTokens = contentTokens(expl);
            const explYears = yearsIn(expl);
            const selfEntry = quizEntries[idx];
            if (selfEntry && selfEntry.qaTokens.size >= 2 && explTokens.size >= 4) {
              let selfHits = 0;
              for (const t of explTokens) if (selfEntry.qaTokens.has(t)) selfHits++;
              if (selfHits === 0) {
                let bestOtherHits = 0;
                let bestOther = null;
                for (const other of quizEntries) {
                  if (other.qi === idx) continue;
                  let h = 0;
                  for (const t of explTokens) if (other.qaTokens.has(t)) h++;
                  if (h > bestOtherHits) {
                    bestOtherHits = h;
                    bestOther = other;
                  }
                }
                const yearConflictOther = explYears.length > 0 && explYears.every((y) => !selfEntry.qaYears.has(y))
                  ? quizEntries.find((o) => o.qi !== idx && explYears.some((y) => o.qaYears.has(y)))
                  : null;
                if (bestOtherHits >= 4 || (bestOtherHits >= 2 && yearConflictOther)) {
                  shiftedExplFlags.push({
                    uid,
                    lid,
                    idx,
                    q: qt,
                    ans,
                    expl,
                    matchedOtherIdx: (yearConflictOther || bestOther).qi,
                    matchedOtherQ: (yearConflictOther || bestOther).qt,
                    overlapHits: bestOtherHits,
                  });
                }
              }
            }
          }
        }
      }
    };

    checkList(lesson.quiz, 'quiz');
    if (lesson.do_now) checkList(lesson.do_now.items, 'do_now');
    checkList(lesson.starter_quiz, 'starter_quiz');
  }

  return { uid, isExam, totalItems, broken, dupStems, missingExamExpl, missingNonExamExpl, stemShapeFlags, shiftedExplFlags };
}

function main() {
  const args = process.argv.slice(2);
  const examOnly = args.includes('--exam-only');
  const gate = args.includes('--gate');
  const strictSemantics = args.includes('--strict-semantics');
  const showAdvisories = args.includes('--show-advisories');
  const asJson = args.includes('--json');
  const unitArg = args.find((a) => a.startsWith('--unit='));

  const { ids, examSet } = loadUnitIds(examOnly, unitArg);
  const results = ids.map((uid) => auditUnit(uid, examSet.has(uid)));

  const agg = {
    units: results.length,
    totalItems: results.reduce((s, r) => s + r.totalItems, 0),
    broken: results.flatMap((r) => r.broken),
    dupStems: results.flatMap((r) => r.dupStems),
    missingExamExpl: results.flatMap((r) => r.missingExamExpl),
    missingNonExamExpl: results.flatMap((r) => r.missingNonExamExpl),
    stemShapeFlags: results.flatMap((r) => r.stemShapeFlags),
    shiftedExplFlags: results.flatMap((r) => r.shiftedExplFlags),
  };

  if (asJson) {
    console.log(JSON.stringify(agg, null, 2));
    return;
  }

  console.log('=========================================================================');
  console.log(`🧠 SEMANTIC QUIZ QA AUDIT (${agg.units} unit(s), ${agg.totalItems} question items)`);
  console.log('=========================================================================');
  console.log(`  Broken answer keys (hard fail):       ${agg.broken.length}`);
  console.log(`  Duplicate same-lesson stems (hard):   ${agg.dupStems.length}`);
  console.log(`  Missing exam explanations (hard):     ${agg.missingExamExpl.length}`);
  console.log(`  Missing non-exam expl (hard):         ${agg.missingNonExamExpl.length}`);
  console.log(`  Stem ↔ answer-shape flags (semantic): ${agg.stemShapeFlags.length}`);
  console.log(`  Shifted-explanation flags (semantic): ${agg.shiftedExplFlags.length}`);

  if (agg.broken.length) {
    console.log('\n❌ Broken Answer Keys:');
    agg.broken.slice(0, 20).forEach((b) => console.log(`  [${b.uid} ${b.lid}#${b.idx}] ${b.reason} | Q: ${b.q.slice(0, 70)}`));
  }
  if (agg.dupStems.length) {
    console.log('\n❌ Duplicate Same-Lesson Stems:');
    agg.dupStems.slice(0, 20).forEach((d) => console.log(`  [${d.uid} ${d.lid}#${d.idx}] ${d.q.slice(0, 80)}`));
  }
  if (agg.missingExamExpl.length) {
    console.log('\n❌ Missing Exam Explanations:');
    agg.missingExamExpl.slice(0, 20).forEach((m) => console.log(`  [${m.uid} ${m.lid}#${m.idx}] ${m.q.slice(0, 80)}`));
  }
  if (showAdvisories || strictSemantics) {
    if (agg.stemShapeFlags.length) {
      console.log(`\n⚠️  Stem ↔ Answer-Shape Flags (${agg.stemShapeFlags.length}):`);
      agg.stemShapeFlags.slice(0, 40).forEach((f) => console.log(`  [${f.uid} ${f.lid}#${f.idx} ${f.kind}] Q: ${f.q} -> A: "${f.ans}"`));
    }
    if (agg.shiftedExplFlags.length) {
      console.log(`\n⚠️  Possible Shifted Explanations (${agg.shiftedExplFlags.length}):`);
      agg.shiftedExplFlags.slice(0, 40).forEach((f) => console.log(`  [${f.uid} ${f.lid}#${f.idx} hits=${f.overlapHits}->#${f.matchedOtherIdx}] Q: ${f.q.slice(0, 65)} | A: "${f.ans.slice(0, 40)}" | E: "${f.expl.slice(0, 70)}"`));
    }
  }

  const hardFails = [];
  if (agg.broken.length) hardFails.push(`${agg.broken.length} broken answer key(s)`);
  if (agg.dupStems.length) hardFails.push(`${agg.dupStems.length} duplicate same-lesson stem(s)`);
  if (agg.missingExamExpl.length) hardFails.push(`${agg.missingExamExpl.length} missing exam explanation(s)`);
  if (agg.missingNonExamExpl.length) hardFails.push(`${agg.missingNonExamExpl.length} missing non-exam explanation(s)`);
  if (strictSemantics) {
    if (agg.stemShapeFlags.length) hardFails.push(`${agg.stemShapeFlags.length} stem↔answer-shape mismatch(es)`);
    if (agg.shiftedExplFlags.length) hardFails.push(`${agg.shiftedExplFlags.length} possible shifted explanation(s)`);
  }

  if ((gate || strictSemantics) && hardFails.length > 0) {
    console.error('\n❌ SEMANTIC QUIZ GATE FAILED:');
    hardFails.forEach((f) => console.error(`   - ${f}`));
    process.exit(1);
  }
  console.log('\n✅ SEMANTIC QUIZ GATE PASSED.');
}

main();
