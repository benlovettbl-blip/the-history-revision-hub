#!/usr/bin/env node
/**
 * scripts/audit_quiz_integrity.cjs
 *
 * Hub-wide automated audit for:
 *  1. Longest-Answer Bias (per unit & per lesson across all curriculum units + War Room)
 *  2. Single-Year / Stem-Year Giveaway Distractors (only the correct answer contains a year)
 *  3. Cross-Unit Bleed Risks in src/ quiz, recall, mistakes, and arcade modules
 *
 * Usage:
 *   node scripts/audit_quiz_integrity.cjs
 *   node scripts/audit_quiz_integrity.cjs --unit cme_new
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const UNITS_DIR = path.join(ROOT, 'units');
const SRC_DIR = path.join(ROOT, 'src');

const args = process.argv.slice(2);
const unitFilterIdx = args.indexOf('--unit');
const unitFilter = unitFilterIdx >= 0 ? args[unitFilterIdx + 1] : null;

function stripText(val) {
  return String(val ?? '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/<[^>]*>/g, '')
    .trim();
}

function loadUnitDataJs(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const code = raw
    .replace(/^export\s+default\s+/m, 'globalThis.__UNIT_DATA__ = ')
    .replace(/export\s+const\s+\w+\s*=\s*/g, 'globalThis.__UNIT_DATA__ = ');
  const ctx = { window: {}, globalThis: {} };
  vm.runInNewContext(code, ctx, { filename: filePath });
  return (
    ctx.globalThis.__UNIT_DATA__ ||
    ctx.window.UNIT_DATA ||
    Object.values(ctx.window).find((v) => v && Array.isArray(v.lessons)) ||
    null
  );
}

function auditMcqList(questions, contextLabel) {
  let totalMcq = 0;
  let longestIsAns = 0;
  let severelyLongerIsAns = 0; // >= 20 chars longer than the 2nd-longest option
  const singleYearGiveaways = [];
  const stemYearGiveaways = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const optsRaw = Array.isArray(q.options) ? q.options : [];
    const opts = optsRaw.map(stripText).filter(Boolean);
    if (opts.length < 2) continue;

    let ansText = '';
    if (typeof q.answer === 'number' && opts[q.answer]) {
      ansText = opts[q.answer];
    } else if (typeof q.correctIdx === 'number' && opts[q.correctIdx]) {
      ansText = opts[q.correctIdx];
    } else {
      ansText = stripText(q.answer ?? q.a ?? '');
    }
    if (!ansText || !opts.includes(ansText)) continue;

    totalMcq++;
    const lengths = opts.map((o) => o.length);
    const maxLen = Math.max(...lengths);
    const sortedLens = [...lengths].sort((a, b) => b - a);
    const secondMax = sortedLens[1] ?? 0;

    if (ansText.length === maxLen && lengths.filter((l) => l === maxLen).length === 1) {
      longestIsAns++;
      if (ansText.length - secondMax >= 20) {
        severelyLongerIsAns++;
      }
    }

    const qText = stripText(q.question || q.q || q.prompt || '');
    const yearRegex = /\b(1[0-9]{3}|20[0-2][0-9])\b/g;
    const optsWithYears = opts.filter((o) => yearRegex.test(o));
    yearRegex.lastIndex = 0;

    if (optsWithYears.length === 1 && optsWithYears[0] === ansText) {
      const stemYears = qText.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) || [];
      const ansYears = ansText.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) || [];
      const asksForYear = /\b(which year|what year|in what year|when did|what date)\b/i.test(qText);
      const repeatsStemYear = ansYears.some((y) => stemYears.includes(y));

      const rec = {
        context: contextLabel,
        qNum: i + 1,
        question: qText.slice(0, 95),
        answer: ansText.slice(0, 70),
        asksForYear,
        repeatsStemYear,
      };
      singleYearGiveaways.push(rec);
      if (asksForYear || repeatsStemYear) {
        stemYearGiveaways.push(rec);
      }
    }
  }

  return {
    totalMcq,
    longestIsAns,
    severelyLongerIsAns,
    singleYearGiveaways,
    stemYearGiveaways,
  };
}

function auditAllUnits() {
  const unitDirs = fs
    .readdirSync(UNITS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => !unitFilter || name === unitFilter)
    .sort();

  const unitSummaries = [];
  const worstLessons = [];
  const allHighRiskYearGiveaways = [];
  let grandTotalMcq = 0;
  let grandTotalLongest = 0;
  let grandTotalSevere = 0;
  let grandTotalSingleYear = 0;

  for (const unitId of unitDirs) {
    const dataPath = path.join(UNITS_DIR, unitId, 'data.js');
    if (!fs.existsSync(dataPath)) continue;

    let unitData;
    try {
      unitData = loadUnitDataJs(dataPath);
    } catch (err) {
      console.error(`⚠️  Failed to parse ${unitId}/data.js: ${err.message}`);
      continue;
    }
    if (!unitData || !Array.isArray(unitData.lessons)) continue;

    let uTotal = 0;
    let uLongest = 0;
    let uSevere = 0;
    let uSingleYear = 0;
    let uStemYear = 0;
    let flaggedLessons = 0;

    unitData.lessons.forEach((lesson, idx) => {
      const qs = lesson.quiz || lesson.quick_quiz || lesson.quiz_questions || [];
      if (!Array.isArray(qs) || qs.length === 0) return;

      const label = `${unitId} L${idx + 1} (${lesson.slug || lesson.id || idx})`;
      const res = auditMcqList(qs, label);
      uTotal += res.totalMcq;
      uLongest += res.longestIsAns;
      uSevere += res.severelyLongerIsAns;
      uSingleYear += res.singleYearGiveaways.length;
      uStemYear += res.stemYearGiveaways.length;

      allHighRiskYearGiveaways.push(...res.stemYearGiveaways);

      const pct = res.totalMcq > 0 ? Math.round((res.longestIsAns / res.totalMcq) * 100) : 0;
      if (res.totalMcq >= 5 && pct >= 50) {
        flaggedLessons++;
        worstLessons.push({
          unitId,
          lessonNum: idx + 1,
          slug: lesson.slug || lesson.id || `lesson_${idx}`,
          longestIsAns: res.longestIsAns,
          severelyLongerIsAns: res.severelyLongerIsAns,
          totalMcq: res.totalMcq,
          pct,
        });
      }
    });

    grandTotalMcq += uTotal;
    grandTotalLongest += uLongest;
    grandTotalSevere += uSevere;
    grandTotalSingleYear += uSingleYear;

    if (uTotal > 0) {
      unitSummaries.push({
        unitId,
        totalMcq: uTotal,
        longestIsAns: uLongest,
        pct: Math.round((uLongest / uTotal) * 100),
        severelyLongerIsAns: uSevere,
        flaggedLessons,
        singleYear: uSingleYear,
        stemYear: uStemYear,
      });
    }
  }

  return {
    unitSummaries,
    worstLessons,
    allHighRiskYearGiveaways,
    grandTotalMcq,
    grandTotalLongest,
    grandTotalSevere,
    grandTotalSingleYear,
  };
}

function auditWarRoom() {
  const warRoomPath = path.join(SRC_DIR, 'live_war_room.js');
  if (!fs.existsSync(warRoomPath)) return [];
  const raw = fs.readFileSync(warRoomPath, 'utf8');
  const match = raw.match(/const\s+WAR_ROOM_SCENARIOS\s*=\s*(\{[\s\S]*?\n\});/);
  if (!match) return [];
  const ctx = {};
  vm.runInNewContext(`scenarios = ${match[1]}`, ctx);
  const results = [];
  Object.entries(ctx.scenarios || {}).forEach(([id, sc]) => {
    const res = auditMcqList(sc.rounds || [], `live_war_room:${id}`);
    results.push({ id, title: sc.title, ...res });
  });
  return results;
}

function auditCrossUnitBleed() {
  const targetFiles = [
    'mobile_quiz_arena.js',
    'quiz_zone.js',
    'diagnostic_benchmark.js',
    'views.js',
    'arcade_zone.js',
    'arcade_data_adapter.js',
    'core_app.js',
    'storage.js',
  ];

  const findings = [];
  const patterns = [
    {
      name: 'Unscoped getWeakSpots(null / no-arg)',
      regex: /getWeakSpots\s*\(\s*(?:null|undefined)?\s*\)/g,
    },
    {
      name: 'Multi-unit getPinnedUnits() inside quiz/arcade',
      regex: /getPinnedUnits\s*\(\s*\)/g,
    },
    {
      name: 'Direct history_mastery iteration (verify unitId guard)',
      regex: /localStorage\.getItem\s*\(\s*['"]history_mastery['"]\s*\)/g,
    },
  ];

  for (const file of targetFiles) {
    const full = path.join(SRC_DIR, file);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      for (const p of patterns) {
        p.regex.lastIndex = 0;
        if (p.regex.test(line)) {
          findings.push({
            file: `src/${file}`,
            line: idx + 1,
            rule: p.name,
            snippet: line.trim().slice(0, 110),
          });
        }
      }
    });
  }
  return findings;
}

// Execute Audit
console.log('=========================================================================');
console.log('🛡️  THE HISTORY REVISION HUB — QUIZ INTEGRITY & CROSS-UNIT BLEED AUDIT');
console.log('=========================================================================\n');

const unitAudit = auditAllUnits();
const grandPct =
  unitAudit.grandTotalMcq > 0
    ? Math.round((unitAudit.grandTotalLongest / unitAudit.grandTotalMcq) * 100)
    : 0;

console.log(
  `📊 OVERALL MCQ HEALTH: ${unitAudit.grandTotalMcq} MCQs audited across ${unitAudit.unitSummaries.length} units`,
);
console.log(
  `   - Longest-is-Answer Rate: ${unitAudit.grandTotalLongest}/${unitAudit.grandTotalMcq} (${grandPct}% — ideal random baseline for 4 options is ~25%)`,
);
console.log(
  `   - Severely Longer (>= +20 chars over 2nd-longest): ${unitAudit.grandTotalSevere} questions`,
);
console.log(
  `   - Single-Year-Is-Answer Distractors: ${unitAudit.grandTotalSingleYear} total (${unitAudit.allHighRiskYearGiveaways.length} high-risk: asks for year or repeats stem year)\n`,
);

console.log('--- 1. TOP UNITS BY LONGEST-ANSWER BIAS (sorted worst -> best) ---');
const sortedUnits = [...unitAudit.unitSummaries].sort((a, b) => b.pct - a.pct);
sortedUnits.forEach((u) => {
  const flag = u.pct >= 45 ? '🔴' : u.pct >= 35 ? '🟡' : '✅';
  console.log(
    `${flag} ${u.unitId.padEnd(28)} ${String(u.pct).padStart(3)}% (${String(u.longestIsAns).padStart(3)}/${String(u.totalMcq).padEnd(3)}) | severe +20c: ${String(u.severelyLongerIsAns).padStart(3)} | lessons>=50%: ${String(u.flaggedLessons).padStart(2)} | high-risk year: ${u.stemYear}`,
  );
});

console.log('\n--- 2. WORST INDIVIDUAL LESSONS (>= 65% longest-is-answer) ---');
const criticalLessons = unitAudit.worstLessons
  .filter((l) => l.pct >= 65)
  .sort((a, b) => b.pct - a.pct || b.severelyLongerIsAns - a.severelyLongerIsAns);
console.log(`Total lessons >= 50%: ${unitAudit.worstLessons.length} | Critical (>= 65%): ${criticalLessons.length}`);
criticalLessons.slice(0, 25).forEach((l) => {
  console.log(
    `   🔴 ${l.unitId} L${l.lessonNum} (${l.slug}): ${l.longestIsAns}/${l.totalMcq} (${l.pct}%, severe +20c: ${l.severelyLongerIsAns})`,
  );
});

console.log('\n--- 3. HIGH-RISK YEAR-GIVEAWAY QUESTIONS (asks for year or repeats stem year, only answer has a year) ---');
console.log(`Total high-risk year giveaways: ${unitAudit.allHighRiskYearGiveaways.length}`);
unitAudit.allHighRiskYearGiveaways.slice(0, 25).forEach((g) => {
  const tag = g.asksForYear ? '[ASKS-YEAR]' : '[REPEATS-STEM-YEAR]';
  console.log(`   ⚠️  ${tag} ${g.context} Q${g.qNum}: "${g.question}" -> "${g.answer}"`);
});

console.log('\n--- 4. LIVE WAR ROOM AUDIT (src/live_war_room.js) ---');
const warRoomRes = auditWarRoom();
warRoomRes.forEach((w) => {
  const pct = w.totalMcq > 0 ? Math.round((w.longestIsAns / w.totalMcq) * 100) : 0;
  const flag = pct >= 50 ? '🔴' : '✅';
  console.log(
    `   ${flag} ${w.id} (${w.title}): longest-is-answer ${w.longestIsAns}/${w.totalMcq} (${pct}%, severe +20c: ${w.severelyLongerIsAns})`,
  );
});

console.log('\n--- 5. CROSS-UNIT BLEED CODE SCAN (src/ quiz & recall engines) ---');
const bleedFindings = auditCrossUnitBleed();
if (bleedFindings.length === 0) {
  console.log('   ✅ Zero unscoped cross-unit patterns found.');
} else {
  bleedFindings.forEach((f) => {
    console.log(`   🔎 ${f.file}:${f.line} [${f.rule}] -> ${f.snippet}`);
  });
}
console.log('\n=========================================================================');
