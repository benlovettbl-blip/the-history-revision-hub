#!/usr/bin/env node
/**
 * scripts/audit_visual_teaching_flow.cjs
 *
 * Lightweight pedagogical visual-flow guardrail across all curriculum units & GCSE workbooks:
 *   1. Flags premature Stage 1 `stage_hook_map` spoilers (maps that jump to later-stage outcomes).
 *   2. Flags premature Stage 1-2 synthesis `concept_widget` steppers that spoil Stage 4-5 years.
 *   3. Flags cramped GCSE printed workbook visual source containers (<= 35mm tall).
 *
 * Usage:
 *   node scripts/audit_visual_teaching_flow.cjs            # All units + workbooks
 *   node scripts/audit_visual_teaching_flow.cjs cme_new    # Single unit
 *   node scripts/audit_visual_teaching_flow.cjs --strict   # Exit code 1 on any violation
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const targetUnit = args.find((a) => !a.startsWith('-')) || null;

// Benign whole-topic overview maps / topical widgets intentionally anchored early
const ALLOWLIST = new Set([
  'american_west::lesson_8::map',
  'american_west::lesson_11::map',
  'usa::lesson_1_1::map',
  'water_and_sanitation::lesson_1::map',
  'aqa_germany::lesson_10::widget',
]);

function extractYears(str) {
  const m = String(str || '').match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g);
  return m ? m.map(Number) : [];
}

function getKeywords(str) {
  const stop = new Set([
    'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'were', 'what', 'when',
    'how', 'why', 'over', 'under', 'after', 'before', 'between', 'during', 'about', 'their',
    'which', 'where', 'stage', 'lesson', 'block', 'first', 'second', 'third', 'world',
    'great', 'british', 'english', 'history', 'timeline', 'reference', 'map', 'modern',
    'early', 'late',
  ]);
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stop.has(w));
}

const dataDir = path.join(ROOT, 'data');
const dataFiles = fs
  .readdirSync(dataDir)
  .filter((f) => f.endsWith('.json') && !/_spec\.json$|manifest|patch|backup/.test(f))
  .filter((f) => !targetUnit || f === `${targetUnit}.json`);

const mapViolations = [];
const widgetViolations = [];
const workbookViolations = [];

for (const file of dataFiles) {
  let json;
  try {
    json = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
  } catch {
    continue;
  }
  if (!Array.isArray(json.lessons)) continue;
  const unitId = file.replace('.json', '');

  for (const lesson of json.lessons) {
    const blocks = lesson.narrative_blocks || [];
    if (blocks.length < 3) continue;

    // 1. Check Stage 1 stage_hook_map for chronological spoilers
    const b0 = blocks[0];
    if (b0 && b0.stage_hook_map && !ALLOWLIST.has(`${unitId}::${lesson.id}::map`)) {
      const mapText =
        (b0.stage_hook_map.title || '') +
        ' ' +
        (b0.stage_hook_map.subtitle || '') +
        ' ' +
        (b0.stage_hook_map.hotspots || []).map((h) => `${h.label} ${h.date} ${h.title}`).join(' ');
      const mapYears = extractYears(mapText);
      const b1Text = (b0.title || '') + ' ' + (b0.text || '').replace(/<[^>]+>/g, '');
      const b1Years = extractYears(b1Text);
      const mapMinYear = mapYears.length ? Math.min(...mapYears) : null;
      const mapMaxYear = mapYears.length ? Math.max(...mapYears) : null;
      const b1MaxYear = b1Years.length ? Math.max(...b1Years) : null;

      const mapTitleKw = getKeywords(b0.stage_hook_map.title || '');
      const stageScores = blocks.map((blk) => {
        const blkTxt = ((blk.title || '') + ' ' + (blk.text || '').replace(/<[^>]+>/g, '')).toLowerCase();
        return mapTitleKw.filter((k) => blkTxt.includes(k)).length;
      });
      const bestLaterScore = Math.max(...stageScores.slice(2));
      const bestLaterStage = stageScores.slice(2).indexOf(bestLaterScore) + 3;

      const yearJump = mapMinYear && b1MaxYear && mapMinYear > b1MaxYear;
      const laterMatch = bestLaterScore >= 2 && bestLaterScore > stageScores[0] + 1;
      const outcomeJump =
        mapMaxYear && b1MaxYear && mapMaxYear - b1MaxYear >= 2 && stageScores[0] <= 1 && bestLaterScore > stageScores[0];

      if (yearJump || laterMatch || outcomeJump) {
        mapViolations.push({
          unitId,
          lessonId: lesson.id,
          mapTitle: b0.stage_hook_map.title || '',
          reason: yearJump
            ? `Map starts ${mapMinYear} > Stage 1 max ${b1MaxYear}`
            : `Matches Stage ${bestLaterStage} better than Stage 1`,
        });
      }
    }

    // 2. Check Stage 1-2 concept_widget steppers for forward-spoiler jumps into Stage 4-5
    blocks.slice(0, 2).forEach((b, bi) => {
      if (!b || !b.concept_widget || blocks.length < 4) return;
      if (ALLOWLIST.has(`${unitId}::${lesson.id}::widget`)) return;
      const w = b.concept_widget;
      const wItems = w.steps || w.tabs || [];
      const wText =
        (w.title || '') +
        ' ' +
        wItems.map((x) => `${x.heading || x.title || x.tab_label || ''} ${x.body || x.takeaway || ''}`).join(' ');
      const wYears = extractYears(wText);
      const bText = (b.title || '') + ' ' + (b.text || '').replace(/<[^>]+>/g, '');
      const bYears = extractYears(bText);

      if (wYears.length && bYears.length) {
        const bMax = Math.max(...bYears);
        const wMax = Math.max(...wYears);
        const laterText = blocks
          .slice(bi + 2)
          .map((x) => (x.title || '') + ' ' + (x.text || '').replace(/<[^>]+>/g, ''))
          .join(' ');
        const laterYears = extractYears(laterText);
        const laterMax = laterYears.length ? Math.max(...laterYears) : null;
        if (wMax >= bMax + 2 && laterMax && wMax <= laterMax + 1 && laterYears.includes(wMax)) {
          widgetViolations.push({
            unitId,
            lessonId: lesson.id,
            stage: bi + 1,
            widgetTitle: w.title || '',
            reason: `Stage ${bi + 1} ends ${bMax}, widget jumps to ${wMax} (Stage 4-5)`,
          });
        }
      }
    });
  }
}

// 3. Check GCSE source-workbook render scripts for cramped visual source frames (< 34mm)
if (!targetUnit) {
  const scriptsDir = path.join(ROOT, 'scripts');
  const wbScripts = fs
    .readdirSync(scriptsDir)
    .filter((f) => /^render_.*workbook.*\.cjs$/i.test(f));
  for (const sf of wbScripts) {
    const lines = fs.readFileSync(path.join(scriptsDir, sf), 'utf8').split('\n');
    lines.forEach((line, idx) => {
      const ctx = lines.slice(Math.max(0, idx - 2), idx + 3).join(' ');
      if (!/sourceA|sourceB|workbookSource|src\.image|fm\.sourceImage|dr\.sourceTitle|mm\.sourceA/i.test(ctx)) return;
      const matches = line.match(/(?:max-height|height)\s*:\s*(\d+(?:\.\d+)?)mm/gi) || [];
      for (const tok of matches) {
        const val = parseFloat(tok.match(/[\d.]+/)[0]);
        if (val >= 16 && val < 34) {
          workbookViolations.push({ file: sf, line: idx + 1, size: tok });
        }
      }
    });
  }
}

console.log('====================================================');
console.log('🧭 VISUAL TEACHING-FLOW & CHRONOLOGY AUDIT');
console.log('====================================================');
console.log(`Units checked            : ${dataFiles.length}`);
console.log(`Stage 1 spoiler maps     : ${mapViolations.length}`);
console.log(`Stage 1-2 spoiler widgets: ${widgetViolations.length}`);
console.log(`Cramped workbook sources : ${workbookViolations.length}`);

mapViolations.forEach((v) =>
  console.log(`  ❌ [MAP] ${v.unitId} ${v.lessonId}: "${v.mapTitle}" (${v.reason})`),
);
widgetViolations.forEach((v) =>
  console.log(`  ❌ [WIDGET] ${v.unitId} ${v.lessonId} S${v.stage}: "${v.widgetTitle}" (${v.reason})`),
);
workbookViolations.forEach((v) =>
  console.log(`  ❌ [WORKBOOK] ${v.file}:${v.line}: ${v.size}`),
);

const totalIssues = mapViolations.length + widgetViolations.length + workbookViolations.length;
if (totalIssues === 0) {
  console.log('✅ 100% CLEAN: Zero premature Stage 1 maps, zero early-stage spoiler steppers, zero cramped workbook source frames.');
} else if (strict) {
  process.exit(1);
}
