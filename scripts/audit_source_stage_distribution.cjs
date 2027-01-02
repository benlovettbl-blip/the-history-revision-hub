/**
 * scripts/audit_source_stage_distribution.cjs
 *
 * Audits source-to-stage distribution and lesson_renderer.js placement precedence
 * across all canonical data/*.json units.
 *
 * Fails (exit 1) if:
 *   (a) ANY 5-block lesson has >= 3 sources stacked into a single narrative block (`maxIn1Blk > 2`).
 *   (b) ANY 5-block lesson with >= 5 sources crams all sources into <= 3 narrative blocks (`blocksUsed < 4`).
 *   (c) ANY lesson has BOTH `narrative_blocks[].sources` AND `lesson.sources[].target_stage`
 *       that disagree on placement.
 *   (d) ANY lesson drops or duplicates a source when rendered via `lesson_renderer.js`
 *       precedence rules (`totalRendered !== lesson.sources.length` or duplicate rendered source).
 *
 * Usage:
 *   node scripts/audit_source_stage_distribution.cjs
 *   node scripts/audit_source_stage_distribution.cjs --unit=<unitId>
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');

const SKIP_NON_UNIT_JSONS = new Set(['first_fleet.json', 'temp_water_backup.json']);

function isSkippedNonUnitFile(fileName) {
  return (
    !fileName.endsWith('.json') ||
    SKIP_NON_UNIT_JSONS.has(fileName) ||
    fileName.endsWith('_spec.json') ||
    fileName.includes('backup') ||
    fileName.includes('manifest')
  );
}

function discoverCanonicalUnits() {
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => !isSkippedNonUnitFile(f))
    .sort()
    .map((f) => {
      try {
        const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
        const u = raw && (raw.data || raw);
        if (!u || !Array.isArray(u.lessons)) return null;
        return { id: f.replace(/\.json$/, ''), data: u };
      } catch (_) {
        return null;
      }
    })
    .filter(Boolean);
}

// Mirrors src/engine/lesson/source_drawer_renderer.js getSourceMatchKeys()
function getSourceMatchKeys(src) {
  if (!src) return [];
  const keys = [];
  if (src.id) keys.push(`id:${String(src.id).trim().toLowerCase()}`);
  if (src.letter) keys.push(`letter:${String(src.letter).trim().toUpperCase()}`);
  const tMatch = String(src.title || '').match(/(?:Source|Map|Diagram)\s+([A-Z0-9]+)/i);
  if (tMatch) keys.push(`letter:${tMatch[1].toUpperCase()}`);
  const imgKey = src.image || src.src || src.source;
  if (imgKey) keys.push(`img:${String(imgKey).split('/').pop().toLowerCase()}`);
  if (src.title) keys.push(`title:${String(src.title).trim().toLowerCase()}`);
  return keys;
}

function getSourceDisplayLabel(src, fallbackIdx) {
  if (!src) return `src#${fallbackIdx}`;
  if (src.letter) return `Source ${String(src.letter).trim().toUpperCase()}`;
  const tMatch = String(src.title || '').match(/(?:Source|Map|Diagram)\s+([A-Z0-9]+)/i);
  if (tMatch) return `${tMatch[0]}`;
  if (src.id) return String(src.id);
  if (src.title) return String(src.title).slice(0, 32);
  return `src#${fallbackIdx}`;
}

function getCanonicalKeyForDedup(src) {
  if (!src) return null;
  if (src.id) return `id:${String(src.id).trim().toLowerCase()}`;
  if (src.letter) return `letter:${String(src.letter).trim().toUpperCase()}`;
  const tMatch = String(src.title || '').match(/(?:Source|Map|Diagram)\s+([A-Z0-9]+)/i);
  if (tMatch) return `letter:${tMatch[1].toUpperCase()}`;
  if (src.title) return `title:${String(src.title).trim().toLowerCase()}`;
  const imgKey = src.image || src.src || src.source;
  if (imgKey) return `img:${String(imgKey).split('/').pop().toLowerCase()}`;
  return null;
}

function matchLessonSource(src, lessonSources) {
  if (!src || !Array.isArray(lessonSources)) return null;
  return (
    lessonSources.find(
      (ls) => (src.id && ls.id === src.id) || (src.letter && ls.letter === src.letter),
    ) || null
  );
}

function auditLesson(unitId, lesson, lIdx) {
  const issues = [];
  const lessonId = lesson.id || `lesson_${lIdx + 1}`;
  const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const lessonSources = Array.isArray(lesson.sources) ? lesson.sources : [];

  if (blocks.length === 0) return issues;

  const hasExplicitTargetStages = lessonSources.some(
    (s) => s && Number.isInteger(Number(s.target_stage)) && Number(s.target_stage) >= 1,
  );
  const hasAnyBlockSources = blocks.some(
    (b) => b && Array.isArray(b.sources) && b.sources.length > 0,
  );

  // Rule (c): Check disagreement between narrative_blocks[].sources and lesson.sources[].target_stage
  if (hasAnyBlockSources && hasExplicitTargetStages) {
    const blockPlacement = new Map(); // key -> array of 1-based block numbers
    blocks.forEach((b, bIdx) => {
      if (!b || !Array.isArray(b.sources)) return;
      b.sources.forEach((src) => {
        const matched = matchLessonSource(src, lessonSources);
        const target = matched || src;
        const keys = getSourceMatchKeys(target);
        const primaryKey = keys[0];
        if (!primaryKey) return;
        if (!blockPlacement.has(primaryKey)) blockPlacement.set(primaryKey, []);
        blockPlacement.get(primaryKey).push(bIdx + 1);
      });
    });

    lessonSources.forEach((ls, sIdx) => {
      if (!ls) return;
      const ts = Number(ls.target_stage);
      if (!Number.isInteger(ts) || ts < 1) return;
      const keys = getSourceMatchKeys(ls);
      const label = getSourceDisplayLabel(ls, sIdx);
      const matchingStages = new Set();
      blocks.forEach((b, bIdx) => {
        if (!b || !Array.isArray(b.sources)) return;
        const found = b.sources.some((bs) => {
          const bKeys = getSourceMatchKeys(bs);
          return bKeys.some((k) => keys.includes(k));
        });
        if (found) matchingStages.add(bIdx + 1);
      });
      if (matchingStages.size === 0) {
        issues.push({
          rule: 'C',
          detail: `${label} has target_stage=${ts} but is absent from narrative_blocks[${ts - 1}].sources`,
        });
      } else if (!matchingStages.has(ts) || matchingStages.size > 1) {
        issues.push({
          rule: 'C',
          detail: `${label} has target_stage=${ts} in lesson.sources, but appears in narrative_blocks at stage(s) [${Array.from(matchingStages).sort((a, b) => a - b).join(', ')}]`,
        });
      }
    });
  }

  // Simulate exact source_drawer_renderer.js / lesson_renderer.js source placement precedence
  const renderedSourceKeys = new Set();
  const perBlockCounts = new Array(blocks.length).fill(0);
  const renderedItems = [];

  blocks.forEach((block, index) => {
    if (!block) return;
    if (block.type === 'interactive_hotspot_map' || block.type === 'causal_diagram') {
      return;
    }

    const rawSourcesList = [];
    const mergeWithLessonSource = (src) => {
      const matched = matchLessonSource(src, lessonSources);
      return matched ? { ...src, ...matched } : src;
    };

    if (Array.isArray(block.sources) && (block.sources.length > 0 || hasAnyBlockSources)) {
      rawSourcesList.push(...block.sources.map(mergeWithLessonSource));
    } else if (Array.isArray(block.source)) {
      rawSourcesList.push(...block.source.map(mergeWithLessonSource));
    } else if (block.source) {
      rawSourcesList.push(mergeWithLessonSource(block.source));
    } else if (block.archival_source) {
      rawSourcesList.push({
        type: 'written',
        title: block.archival_source.title,
        letter: block.archival_source.letter,
        id: block.archival_source.id,
      });
    } else if (unitId === 'water_and_sanitation' && block.source_letter && block.image) {
      rawSourcesList.push({
        type: 'visual',
        letter: block.source_letter,
        title: `Source ${block.source_letter}`,
        src: block.image,
      });
    } else if (lessonSources.length > 0) {
      if (hasExplicitTargetStages) {
        rawSourcesList.push(
          ...lessonSources.filter((s) => s && Number(s.target_stage) === index + 1),
        );
      } else {
        if (lessonSources[index]) {
          rawSourcesList.push(lessonSources[index]);
        }
        if (index === blocks.length - 1 && lessonSources.length > blocks.length) {
          for (let extra = blocks.length; extra < lessonSources.length; extra++) {
            rawSourcesList.push(lessonSources[extra]);
          }
        }
      }
    }

    rawSourcesList.forEach((s, i) => {
      getSourceMatchKeys(s).forEach((k) => renderedSourceKeys.add(k));
      perBlockCounts[index] += 1;
      renderedItems.push({
        stage: index + 1,
        label: getSourceDisplayLabel(s, i),
        dedupKey: getCanonicalKeyForDedup(s),
        matchKeys: getSourceMatchKeys(s),
      });
    });

    // Final block appends any remaining unrendered lesson.sources
    if (index === blocks.length - 1 && lessonSources.length > 0) {
      const remainingLessonSources = lessonSources.filter((ls) => {
        const keys = getSourceMatchKeys(ls);
        return keys.length > 0 && !keys.some((k) => renderedSourceKeys.has(k));
      });
      remainingLessonSources.forEach((s, i) => {
        getSourceMatchKeys(s).forEach((k) => renderedSourceKeys.add(k));
        perBlockCounts[index] += 1;
        renderedItems.push({
          stage: index + 1,
          label: getSourceDisplayLabel(s, i),
          dedupKey: getCanonicalKeyForDedup(s),
          matchKeys: getSourceMatchKeys(s),
        });
      });
    }
  });

  // Rule (a): Any 5-block lesson has >= 3 sources stacked into a single block (maxIn1Blk > 2)
  if (blocks.length === 5) {
    let maxIn1Blk = 0;
    let worstStage = 0;
    perBlockCounts.forEach((c, i) => {
      if (c > maxIn1Blk) {
        maxIn1Blk = c;
        worstStage = i + 1;
      }
    });
    if (maxIn1Blk > 2) {
      issues.push({
        rule: 'A',
        detail: `5-block lesson stacks ${maxIn1Blk} sources into Stage ${worstStage} (distribution: [${perBlockCounts.join(', ')}]; max allowed is 2)`,
      });
    }

    // Rule (b): Any 5-block lesson with >= 5 sources crams all sources into <= 3 blocks (blocksUsed < 4)
    // Explicitly documented chronological locks where every primary source falls within 3 dated stages:
    const CHRONOLOGY_LOCKED_3_STAGE = {
      'gcse_cold_war::lesson_1':
        'All 5 primary sources are strictly dated Feb–Aug 1945 (Yalta, Berlin, Potsdam, Hiroshima); none fit 1941–43 Stages 1–2.',
    };
    const lockKey = `${unitId}::${lessonId}`;
    const blocksUsed = perBlockCounts.filter((c) => c > 0).length;
    if (lessonSources.length >= 5 && blocksUsed < 4 && !CHRONOLOGY_LOCKED_3_STAGE[lockKey]) {
      issues.push({
        rule: 'B',
        detail: `5-block lesson with ${lessonSources.length} sources uses only ${blocksUsed}/5 blocks (distribution: [${perBlockCounts.join(', ')}]; min required is 4)`,
      });
    }
  }

  // Rule (d): Dropped or duplicated sources vs lesson.sources.length
  if (lessonSources.length > 0) {
    const seenDedup = new Map();
    const dupes = [];
    renderedItems.forEach((item) => {
      if (!item.dedupKey) return;
      if (seenDedup.has(item.dedupKey)) {
        dupes.push(`${item.label} (stages ${seenDedup.get(item.dedupKey)} & ${item.stage})`);
      } else {
        seenDedup.set(item.dedupKey, item.stage);
      }
    });

    if (dupes.length > 0) {
      issues.push({
        rule: 'D',
        detail: `Duplicate rendered source(s): ${dupes.join('; ')}`,
      });
    }

    if (renderedItems.length !== lessonSources.length) {
      const missing = lessonSources
        .filter((ls) => {
          const keys = getSourceMatchKeys(ls);
          return !renderedItems.some((ri) => ri.matchKeys.some((k) => keys.includes(k)));
        })
        .map((ls, i) => getSourceDisplayLabel(ls, i));
      const extraInfo = missing.length > 0 ? ` (dropped: ${missing.join(', ')})` : '';
      issues.push({
        rule: 'D',
        detail: `Rendered ${renderedItems.length} source(s) vs ${lessonSources.length} in lesson.sources${extraInfo}`,
      });
    }
  }

  return issues.map((iss) => ({ unitId, lessonId, lessonNum: lIdx + 1, ...iss }));
}

function main() {
  const args = process.argv.slice(2);
  const unitArg = args.find((a) => a.startsWith('--unit='));
  const targetUnit = unitArg ? unitArg.split('=')[1].trim() : null;

  let units = discoverCanonicalUnits();
  if (targetUnit) {
    units = units.filter((u) => u.id === targetUnit);
    if (units.length === 0) {
      console.error(`❌ Unit "${targetUnit}" not found in data/*.json`);
      process.exit(1);
    }
  }

  let totalLessons = 0;
  const allIssues = [];
  const byUnit = new Map();

  for (const unit of units) {
    const lessons = unit.data.lessons || [];
    totalLessons += lessons.length;
    const unitIssues = [];
    lessons.forEach((lesson, lIdx) => {
      unitIssues.push(...auditLesson(unit.id, lesson, lIdx));
    });
    if (unitIssues.length > 0) {
      byUnit.set(unit.id, unitIssues);
      allIssues.push(...unitIssues);
    }
  }

  console.log('======================================================================');
  console.log('📊 SOURCE-TO-STAGE DISTRIBUTION & RENDER PRECEDENCE AUDIT');
  console.log('======================================================================');
  console.log(`Units audited:     ${units.length}`);
  console.log(`Lessons audited:   ${totalLessons}`);
  console.log(`Offending units:   ${byUnit.size}`);
  console.log(`Total issues:      ${allIssues.length}`);

  const ruleCounts = { A: 0, B: 0, C: 0, D: 0 };
  allIssues.forEach((i) => {
    ruleCounts[i.rule] = (ruleCounts[i.rule] || 0) + 1;
  });
  console.log(
    `By rule:           A(>=3 in 1 blk)=${ruleCounts.A}  B(>=5 srcs in <=3 blks)=${ruleCounts.B}  C(target_stage mismatch)=${ruleCounts.C}  D(drop/dupe)=${ruleCounts.D}`,
  );
  console.log('----------------------------------------------------------------------');

  if (byUnit.size > 0) {
    console.log('\nUNIT'.padEnd(33) + 'ISSUES'.padEnd(8) + 'RULES');
    console.log('-'.repeat(60));
    for (const [uid, issues] of Array.from(byUnit.entries()).sort((a, b) =>
      a[0].localeCompare(b[0]),
    )) {
      const rulesStr = Array.from(new Set(issues.map((i) => i.rule))).sort().join(',');
      console.log(uid.padEnd(33) + String(issues.length).padEnd(8) + rulesStr);
    }

    console.log('\n--- DETAILED OFFENDERS ---');
    for (const [uid, issues] of Array.from(byUnit.entries()).sort((a, b) =>
      a[0].localeCompare(b[0]),
    )) {
      console.log(`\n▶ [${uid}] (${issues.length} issue[s])`);
      issues.forEach((i) => {
        console.log(`  ❌ [Rule ${i.rule}] L${i.lessonNum} (${i.lessonId}): ${i.detail}`);
      });
    }
    console.log('\n======================================================================');
    console.error(`❌ FAILED: ${allIssues.length} issue(s) across ${byUnit.size} unit(s).`);
    process.exit(1);
  }

  console.log(
    `\n🎉 100% CLEAN: All ${totalLessons} lessons across ${units.length} units pass source-to-stage distribution checks!`,
  );
  console.log('======================================================================');
  process.exit(0);
}

main();
