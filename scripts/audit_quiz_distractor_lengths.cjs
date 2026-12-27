#!/usr/bin/env node
/**
 * scripts/audit_quiz_distractor_lengths.cjs
 *
 * Psychometric MCQ distractor-length, clue-asymmetry, and era-anachronism
 * auditor scanning canonical `data/<unitId>.json` across all 43 exam units.
 *
 * Reference: `.agents/deep_research_mcq_psychometrics_item_writing.md`
 * (Haladyna, Downing & Rodriguez 2002; Roediger & Butler 2011).
 *
 * Usage:
 *   node scripts/audit_quiz_distractor_lengths.cjs
 *   node scripts/audit_quiz_distractor_lengths.cjs --unit=aqa_health_people --strict
 *   node scripts/audit_quiz_distractor_lengths.cjs --unit=aqa_health_people --show-worst=10
 *   node scripts/audit_quiz_distractor_lengths.cjs --gate
 *   node scripts/audit_quiz_distractor_lengths.cjs --all-units --json
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const REGISTRY_PATH = path.join(DATA_DIR, 'specifications', 'spec_unit_registry.json');

// Units locked as clean — `--gate` hard-fails on any regression in these units.
// Add each remediated unit here immediately after passing `--strict`.
const LOCKED_CLEAN_UNITS = new Set([
  'ocr_persian_empire',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
  'ocr_alexander',
  'american_west',
  'aqa_germany',
  'usa',
  'edexcel_medicine',
  'gcse_cold_war',
  'crime_punishment',
  'weimar_nazi_germany',
  'cme_new',
  'aqa_conflict_interwar',
  'aqa_health_people',
  'aqa_conflict_asia',
  'warfare_british_society',
  'richard_and_john',
  'aqa_migration_empires',
  'british_america',
  'aqa_cold_war',
  'aqa_elizabethan_england',
  'aqa_power_people',
  'aqa_norman_england',
  'aqa_america_opportunity',
  'maos_china',
  'cie_20c_core',
  'russia_soviet_union',
  'aqa_conflict_ww1',
  'spain_new_world',
  'cie_ww1',
  'igcse_edexcel_ww1',
  'igcse_edexcel_ussr',
  'igcse_edexcel_cold_war',
  'igcse_edexcel_medicine',
  'cie_germany',
  'igcse_edexcel_germany',
  'eee',
  'cie_russia',
  'igcse_edexcel_usa',
  'cie_usa',
  'migrants_britain',
  'anglo_saxon_norman',
  'henry_viii_ministers',
  // KS1 (6)
  'ks1_castles_and_monarchs',
  'ks1_great_fire_of_london',
  'ks1_local_history_doorstep',
  'ks1_nurses_who_changed_history',
  'ks1_pioneers_flight_exploration',
  'ks1_toys_homes_seaside',
  // KS2 (12)
  'ks2_ancient_egypt',
  'ks2_ancient_greece',
  'ks2_anglo_saxons_vikings',
  'ks2_crime_and_punishment',
  'ks2_early_islamic_baghdad',
  'ks2_kingdom_of_benin',
  'ks2_local_history_detective',
  'ks2_maya_civilisation',
  'ks2_romans',
  'ks2_stone_to_iron_age',
  'ks2_victorian_britain',
  'ks2_ww2',
  // KS3 (16)
  'age_of_revolutions',
  'australia',
  'cold_war',
  'first_british_empire',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'interwar_ww2',
  'ks3_local_history_detective',
  'medieval_england',
  'medieval_world_connected',
  'monarchy_religion_power',
  'post_war_britain',
  'second_british_empire',
  'the_shoah',
  'us_civil_rights',
  'water_and_sanitation',
]);

// Era-aware anachronism rules evaluated strictly against DISTRACTORS
// when the stem / lesson context clearly sits before the concept's cutoff year.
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

// Default maximum era year for inherently pre-modern units
const UNIT_ERA_CAP = {
  anglo_saxon_norman: 1099,
  richard_and_john: 1216,
  aqa_norman_england: 1100,
  henry_viii_ministers: 1540,
  spain_new_world: 1555,
  eee: 1588,
  aqa_elizabethan_england: 1603,
  british_america: 1783,
  american_west: 1895,
  ocr_persian_empire: 0,
  ocr_alexander: 0,
  ocr_foundations_of_rome: 0,
  ocr_cleopatra: 0,
};

function boardOf(uid) {
  if (uid.startsWith('ks1_')) return 'KS1';
  if (uid.startsWith('ks2_')) return 'KS2';
  if (uid.startsWith('aqa_')) return 'AQA 8145';
  if (uid.startsWith('cie_')) return 'CIE 0470';
  if (uid.startsWith('igcse_edexcel_')) return 'Edexcel 4HI1';
  if (uid.startsWith('ocr_')) return 'OCR J198';
  try {
    const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    if (reg.units && Object.prototype.hasOwnProperty.call(reg.units, uid)) return 'Edexcel 1HI0';
  } catch (_) {}
  return 'KS3';
}

function inferStemMaxYear(unitId, lessonTitle, questionText) {
  if (Object.prototype.hasOwnProperty.call(UNIT_ERA_CAP, unitId)) {
    return UNIT_ERA_CAP[unitId];
  }
  const combined = `${lessonTitle} ${questionText}`;
  if (/\b(?:medieval|norman|anglo-saxon|feudal|black death|1348|crusade|magna carta|baron|villein)\b/i.test(combined)) {
    const yrs = [...questionText.matchAll(/\b(1[5-9]\d{2}|20\d{2})\b/g)].map((m) => Number(m[1]));
    if (!yrs.length) return 1499;
  }
  if (/\b(?:renaissance|tudor|elizabethan|stuart|vesalius|harvey|sydenham|great plague|1665)\b/i.test(combined)) {
    const yrs = [...questionText.matchAll(/\b(1[89]\d{2}|20\d{2})\b/g)].map((m) => Number(m[1]));
    if (!yrs.length) return 1700;
  }
  if (/post-war|postwar|superbug|mrsa/i.test(questionText)) return 2026;
  // Extract explicit 4-digit years in the question text first (avoiding lesson ranges that span present)
  const qYears = [...String(questionText || '').matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)].map((m) => Number(m[1]));
  if (qYears.length > 0) return Math.max(...qYears);
  if (/present|20[0-2]\d/i.test(lessonTitle)) return 2026;
  const lYears = [...String(lessonTitle || '').matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)].map((m) => Number(m[1]));
  if (lYears.length > 0) return Math.max(...lYears);
  return 2026;
}

function resolveAnswerIndex(q, opts) {
  if (typeof q.correct === 'number' && q.correct >= 0 && q.correct < opts.length) return q.correct;
  if (typeof q.answer === 'number' && q.answer >= 0 && q.answer < opts.length) return q.answer;
  if (typeof q.answer === 'string') {
    const raw = q.answer.trim();
    if (/^\d+$/.test(raw)) {
      const n = Number(raw);
      if (n >= 0 && n < opts.length) return n;
    }
    const idx = opts.findIndex((o) => o.toLowerCase() === raw.toLowerCase());
    if (idx !== -1) return idx;
  }
  return -1;
}

function auditUnit(unitId) {
  const filePath = path.join(DATA_DIR, `${unitId}.json`);
  if (!fs.existsSync(filePath)) return null;
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const lessons = data.lessons || [];

  let total = 0;
  let brokenAnswerCount = 0;
  let missingExplanationCount = 0;
  let strictLongestCount = 0;
  let tiedOrLongestCount = 0;
  let ratio15Count = 0;
  let ratio18Count = 0;
  let clueAsymmetryCount = 0;
  let sumAnsLen = 0;
  let sumAvgDistLen = 0;
  const anachronisms = [];
  const worst = [];
  const clueAsymmetrySamples = [];
  const brokenSamples = [];

  for (const l of lessons) {
    const lid = l.id || 'unknown';
    const lTitle = l.title || '';
    for (const q of (l.quiz || [])) {
      const opts = Array.isArray(q.options) ? q.options.map((o) => String(o ?? '').trim()) : [];
      if (opts.length < 3) continue;
      const qText = String(q.question || q.q || '').trim();
      if (typeof q.correct === 'number' && typeof q.answer === 'string') {
        const byIdx = opts[q.correct];
        if (byIdx === undefined || byIdx.replace(/\s+/g, ' ').trim().toLowerCase() !== q.answer.replace(/\s+/g, ' ').trim().toLowerCase()) {
          brokenAnswerCount++;
          brokenSamples.push({ lessonId: lid, q: qText, answer: q.answer, correct: q.correct, options: opts, reason: 'correct-index vs answer-string mismatch' });
          continue;
        }
      }
      const ansIdx = resolveAnswerIndex(q, opts);
      if (ansIdx < 0) {
        brokenAnswerCount++;
        brokenSamples.push({ lessonId: lid, q: qText, answer: q.answer, options: opts });
        continue;
      }
      total++;
      if (!q.explanation || !String(q.explanation).trim()) missingExplanationCount++;

      const ansText = opts[ansIdx];
      const distractors = opts.filter((_, i) => i !== ansIdx);
      const aLen = ansText.length;
      const dLens = distractors.map((d) => d.length);
      const maxD = Math.max(...dLens);
      const avgD = dLens.reduce((a, b) => a + b, 0) / dLens.length;
      const ratio = avgD > 0 ? aLen / avgD : 1;

      sumAnsLen += aLen;
      sumAvgDistLen += avgD;
      if (aLen >= maxD) tiedOrLongestCount++;
      if (aLen > maxD) strictLongestCount++;
      if (ratio >= 1.5) ratio15Count++;
      if (ratio >= 1.8) ratio18Count++;

      // Parenthetical gloss asymmetry (clue ONLY on correct option)
      const ansHasParen = /\([^)]{2,}\)/.test(ansText);
      const distHasParen = distractors.some((d) => /\([^)]{2,}\)/.test(d));
      if (ansHasParen && !distHasParen) {
        clueAsymmetryCount++;
        if (clueAsymmetrySamples.length < 8) {
          clueAsymmetrySamples.push({ lessonId: lid, q: qText, ansText, distractors });
        }
      }

      // Era-aware anachronism check on distractors only
      const maxYear = inferStemMaxYear(unitId, lTitle, qText);
      for (const rule of ANACHRONISM_RULES) {
        if (maxYear < rule.maxYear) {
          for (const d of distractors) {
            // Skip if the question stem or correct answer legitimately references that term
            if (rule.re.test(qText) || rule.re.test(ansText)) continue;
            // Skip explicitly labelled post-war/modern comparison distractors for post-1945 institutions
            if (rule.label === 'NHS pre-1948' && /\bpost[\s-]?war\b/i.test(d)) continue;
            // Colossus (Bletchley Park, 1943–44) predates the 1960 general computer cutoff
            if (rule.label === 'internet/computer pre-1960' && /\bcolossus\b/i.test(d)) continue;
            if (rule.re.test(d)) {
              anachronisms.push({
                lessonId: lid,
                maxYear,
                rule: rule.label,
                q: qText,
                distractor: d,
                ans: ansText,
              });
            }
          }
        }
      }

      if (ratio >= 1.35 || aLen - maxD >= 15) {
        worst.push({
          lessonId: lid,
          ratio: Number(ratio.toFixed(2)),
          aLen,
          avgD: Number(avgD.toFixed(1)),
          q: qText,
          ans: ansText,
          distractors,
        });
      }
    }
  }

  worst.sort((a, b) => b.ratio - a.ratio || (b.aLen - b.avgD) - (a.aLen - a.avgD));

  return {
    unitId,
    board: boardOf(unitId),
    locked: LOCKED_CLEAN_UNITS.has(unitId),
    total,
    brokenAnswerCount,
    missingExplanationCount,
    strictLongestCount,
    strictLongestPct: total ? Number(((strictLongestCount / total) * 100).toFixed(1)) : 0,
    tiedOrLongestPct: total ? Number(((tiedOrLongestCount / total) * 100).toFixed(1)) : 0,
    ratio15Count,
    ratio15Pct: total ? Number(((ratio15Count / total) * 100).toFixed(1)) : 0,
    ratio18Count,
    clueAsymmetryCount,
    anachronismCount: anachronisms.length,
    avgAnsLen: total ? Number((sumAnsLen / total).toFixed(1)) : 0,
    avgDistLen: total ? Number((sumAvgDistLen / total).toFixed(1)) : 0,
    anachronisms,
    clueAsymmetrySamples,
    brokenSamples,
    worst,
  };
}

function getExamUnits() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    throw new Error(`Missing registry: ${REGISTRY_PATH}`);
  }
  const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  return Object.keys(reg.units || {}).filter((uid) => fs.existsSync(path.join(DATA_DIR, `${uid}.json`)));
}

function severityBadge(r) {
  if (r.ratio15Pct >= 40 || r.strictLongestPct >= 70) return '🚨 CRITICAL';
  if (r.ratio15Pct >= 25 || r.strictLongestPct >= 50) return '⚠️ HIGH';
  if (r.ratio15Pct >= 10 || r.strictLongestPct > 38) return '🟡 MODERATE';
  return '✅ HEALTHY';
}

function getAllCurriculumUnits() {
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .filter((uid) => {
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${uid}.json`), 'utf8'));
        const payload = raw && raw.data && !raw.lessons ? raw.data : raw;
        return payload && Array.isArray(payload.lessons);
      } catch (_) {
        return false;
      }
    })
    .sort();
}

function main() {
  const args = process.argv.slice(2);
  const unitArg = args.find((a) => a.startsWith('--unit='));
  const showWorstArg = args.find((a) => a.startsWith('--show-worst='));
  const strict = args.includes('--strict');
  const gate = args.includes('--gate');
  const allStages = args.includes('--all-stages');
  const asJson = args.includes('--json');
  const showWorstN = showWorstArg ? Math.max(1, Number(showWorstArg.split('=')[1]) || 10) : 0;

  let units;
  if (unitArg) {
    units = [unitArg.split('=')[1].trim()];
  } else if (allStages || gate) {
    units = getAllCurriculumUnits();
  } else {
    units = getExamUnits();
  }

  const results = units.map(auditUnit).filter(Boolean);
  if (!results.length) {
    console.error('No matching unit JSON files found.');
    process.exit(2);
  }

  results.sort((a, b) => b.ratio15Pct - a.ratio15Pct || b.strictLongestPct - a.strictLongestPct);

  if (asJson) {
    console.log(JSON.stringify(results.map((r) => ({
      ...r,
      worst: showWorstN ? r.worst.slice(0, showWorstN) : undefined,
    })), null, 2));
    return;
  }

  const totalQs = results.reduce((s, r) => s + r.total, 0);
  const totalBroken = results.reduce((s, r) => s + r.brokenAnswerCount, 0);
  const totalMissingExpl = results.reduce((s, r) => s + r.missingExplanationCount, 0);
  const totalAnach = results.reduce((s, r) => s + r.anachronismCount, 0);
  const totalR15 = results.reduce((s, r) => s + r.ratio15Count, 0);

  console.log('================================================================================================');
  console.log(`📊 MCQ PSYCHOMETRIC & DISTRACTOR BIAS AUDIT (${results.length} unit(s), ${totalQs} MCQs)`);
  console.log('================================================================================================');
  console.log(
    'Unit'.padEnd(27),
    'Board'.padEnd(13),
    'Qs'.padStart(4),
    'StrictL%'.padStart(9),
    '>=1.5x%'.padStart(8),
    '>=1.8x'.padStart(7),
    'Anach'.padStart(6),
    'ParenA'.padStart(7),
    'Status',
  );
  for (const r of results) {
    const lockTag = r.locked ? ' [L]' : '';
    console.log(
      r.unitId.padEnd(27),
      r.board.padEnd(13),
      String(r.total).padStart(4),
      `${r.strictLongestPct}%`.padStart(9),
      `${r.ratio15Pct}%`.padStart(8),
      String(r.ratio18Count).padStart(7),
      String(r.anachronismCount).padStart(6),
      String(r.clueAsymmetryCount).padStart(7),
      `${severityBadge(r)}${lockTag}`,
    );
  }
  console.log('------------------------------------------------------------------------------------------------');
  console.log(`Totals: Broken=${totalBroken} | MissingExpl=${totalMissingExpl} | >=1.5x=${totalR15} (${((totalR15 / Math.max(1, totalQs)) * 100).toFixed(1)}%) | Anachronisms=${totalAnach}`);

  if (allStages) {
    const byBoard = new Map();
    for (const r of results) {
      if (!byBoard.has(r.board)) byBoard.set(r.board, { units: 0, qs: 0, r15: 0, missingExpl: 0, anach: 0 });
      const b = byBoard.get(r.board);
      b.units++;
      b.qs += r.total;
      b.r15 += r.ratio15Count;
      b.missingExpl += r.missingExplanationCount;
      b.anach += r.anachronismCount;
    }
    console.log('\nStage / Board Roll-Up:');
    for (const [board, s] of byBoard.entries()) {
      console.log(`  ${board.padEnd(13)} ${String(s.units).padStart(2)} units | ${String(s.qs).padStart(4)} Qs | >=1.5x: ${String(s.r15).padStart(3)} (${((s.r15 / Math.max(1, s.qs)) * 100).toFixed(1)}%) | MissingExpl: ${s.missingExpl} | Anach: ${s.anach}`);
    }
  }

  if (showWorstN > 0) {
    for (const r of results) {
      if (r.worst.length) {
        console.log(`\n🔎 Top ${Math.min(showWorstN, r.worst.length)} length outliers for ${r.unitId}:`);
        for (const w of r.worst.slice(0, showWorstN)) {
          console.log(`  [${w.lessonId} | ${w.ratio}x (${w.aLen}c vs ${w.avgD}c avg)] ${w.q}`);
          console.log(`    ✅ ${w.ans}`);
          w.distractors.forEach((d) => console.log(`    ·  (${d.length}c) ${d}`));
        }
      }
      if (r.anachronisms.length) {
        console.log(`\n⏳ Anachronism flags (${r.anachronisms.length}) for ${r.unitId}:`);
        r.anachronisms.slice(0, showWorstN).forEach((a) =>
          console.log(`  [${a.lessonId} | max<${a.maxYear} | ${a.rule}] "${a.distractor}" (Q: ${a.q.slice(0, 65)}...)`),
        );
      }
    }
  }

  // Strict single-unit or full gate checks
  const failures = [];
  if (strict) {
    for (const r of results) {
      if (r.brokenAnswerCount > 0) failures.push(`${r.unitId}: ${r.brokenAnswerCount} broken answer/option mismatch(es)`);
      if (r.missingExplanationCount > 0) failures.push(`${r.unitId}: ${r.missingExplanationCount} missing explanation(s)`);
      if (r.strictLongestPct > 38) failures.push(`${r.unitId}: strictLongestPct ${r.strictLongestPct}% > 38%`);
      if (r.ratio15Pct > 10) failures.push(`${r.unitId}: >=1.5x ratio ${r.ratio15Pct}% > 10%`);
      if (r.ratio18Count > 2) failures.push(`${r.unitId}: >=1.8x count ${r.ratio18Count} > 2`);
      if (r.anachronismCount > 0) failures.push(`${r.unitId}: ${r.anachronismCount} era anachronism distractor(s)`);
    }
  } else if (gate) {
    for (const r of results) {
      if (r.brokenAnswerCount > 0) failures.push(`${r.unitId}: ${r.brokenAnswerCount} broken answer/option mismatch(es)`);
      if (r.missingExplanationCount > 0) failures.push(`${r.unitId}: ${r.missingExplanationCount} missing explanation(s)`);
      if (r.locked) {
        if (r.strictLongestPct > 38) failures.push(`[LOCKED] ${r.unitId}: strictLongestPct ${r.strictLongestPct}% > 38%`);
        if (r.ratio15Pct > 12) failures.push(`[LOCKED] ${r.unitId}: >=1.5x ratio ${r.ratio15Pct}% > 12%`);
        if (r.anachronismCount > 0) failures.push(`[LOCKED] ${r.unitId}: ${r.anachronismCount} era anachronism distractor(s)`);
      }
    }
    const lockedCount = results.filter((r) => r.locked).length;
    console.log(`\n🔒 Locked clean units checked: ${lockedCount}/${results.length}`);
  }

  if (failures.length > 0) {
    console.error('\n❌ PSYCHOMETRIC GATE FAILED:');
    failures.forEach((f) => console.error(`   - ${f}`));
    process.exit(1);
  }
  if (strict || gate) {
    console.log('\n✅ PSYCHOMETRIC GATE PASSED.');
  }
}

main();
