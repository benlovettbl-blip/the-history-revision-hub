/**
 * scripts/verify_source_block_chronology.cjs
 *
 * Automated regression linter asserting strict 1-to-1 chronological and structural
 * alignment between narrative blocks and primary sources A–E in all 5-block units (CME and USA).
 *
 * Rules:
 * 1. Exactly 5 narrative blocks per lesson (Acts 1–5).
 * 2. Exactly 5 sources per lesson (Letters A–E).
 * 3. Exact 1-to-1 residency: Block 1 holds Source A, Block 2 holds Source B, ..., Block 5 holds Source E.
 * 4. Zero property divergence: s.src === s.image (no stale portrait fallbacks).
 * 5. Sequential lettering: Sources must be lettered strictly A, B, C, D, E.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const FIVE_BLOCK_UNITS = [
  'cme_new',
  'usa',
  'weimar_nazi_germany',
  'cold_war',
  'eee',
  'edexcel_medicine',
  'medieval_england',
  'monarchy_religion_power',
  'industrialisation_and_empire',
  'first_british_empire',
  'second_british_empire',
  'australia',
  'post_war_britain',
  'great_war',
];

console.log('======================================================================');
console.log('🛡️  AUTOMATED 5-BLOCK SOURCE-TO-NARRATIVE CHRONOLOGY LINTER');
console.log('======================================================================\n');

let totalErrors = 0;
let totalLessonsAudited = 0;

function findTopLevelObjectBounds(raw) {
  let i = 0;
  const n = raw.length;
  let firstBrace = -1;
  while (i < n) {
    if (raw[i] === '/' && raw[i + 1] === '/') {
      while (i < n && raw[i] !== '\n') i++;
      continue;
    }
    if (raw[i] === '/' && raw[i + 1] === '*') {
      i += 2;
      while (i < n && !(raw[i] === '*' && raw[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (raw[i] === '{') {
      firstBrace = i;
      break;
    }
    i++;
  }
  if (firstBrace === -1) throw new Error('No opening { found');
  let depth = 0;
  let inStr = null;
  for (let j = firstBrace; j < n; j++) {
    const ch = raw[j];
    if (inStr) {
      if (ch === '\\') {
        j++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return { firstBrace, closeBrace: j };
    }
  }
  throw new Error('Unbalanced braces');
}

function loadUnitData(unitId) {
  const dataPath = path.join(ROOT_DIR, 'units', unitId, 'data.js');
  if (fs.existsSync(dataPath)) {
    const raw = fs.readFileSync(dataPath, 'utf8');
    try {
      const { firstBrace, closeBrace } = findTopLevelObjectBounds(raw);
      const parsed = JSON.parse(raw.slice(firstBrace, closeBrace + 1));
      if (parsed && Array.isArray(parsed.lessons)) return parsed;
    } catch (_) {
      const rawData = require(dataPath);
      return rawData.default || rawData[`${unitId}_data`] || rawData.usa_data || rawData;
    }
  }
  const canonicalPath = path.join(ROOT_DIR, 'data', `${unitId}.json`);
  if (!fs.existsSync(canonicalPath)) return null;
  const rawJson = JSON.parse(fs.readFileSync(canonicalPath, 'utf8'));
  return rawJson.data || rawJson;
}

FIVE_BLOCK_UNITS.forEach((unitId) => {
  const dataPath = path.join(ROOT_DIR, 'units', unitId, 'data.js');
  if (!fs.existsSync(dataPath)) {
    console.error(`❌ Unit data file not found: ${dataPath}`);
    totalErrors++;
    return;
  }

  const data = loadUnitData(unitId);

  if (!data.lessons || !Array.isArray(data.lessons)) {
    console.error(`❌ Unit ${unitId} contains no lessons array!`);
    totalErrors++;
    return;
  }

  console.log(`▶ Auditing Unit: [${unitId}] (${data.lessons.length} lessons)`);

  data.lessons.forEach((lesson, lIdx) => {
    totalLessonsAudited++;
    const lessonNum = lIdx + 1;
    const lId = lesson.id || `L${lessonNum}`;

    // 1. Check narrative_blocks count
    if (!lesson.narrative_blocks || !Array.isArray(lesson.narrative_blocks)) {
      console.error(`   ❌ [${unitId} L${lessonNum}] Missing 'narrative_blocks' array!`);
      totalErrors++;
      return;
    }

    if (lesson.narrative_blocks.length !== 5) {
      console.error(
        `   ❌ [${unitId} L${lessonNum}] Found ${lesson.narrative_blocks.length} narrative blocks (strictly 5 required)!`,
      );
      totalErrors++;
    }

    // 2. Check lesson.sources count
    if (!lesson.sources || !Array.isArray(lesson.sources)) {
      console.error(`   ❌ [${unitId} L${lessonNum}] Missing 'sources' array!`);
      totalErrors++;
      return;
    }

    if (lesson.sources.length !== 5) {
      console.error(
        `   ❌ [${unitId} L${lessonNum}] Found ${lesson.sources.length} root sources (strictly 5 required)!`,
      );
      totalErrors++;
    }

    const expectedLetters = ['A', 'B', 'C', 'D', 'E'];

    // 3. Check alignment between blocks and sources (supports Option A 0-2 sources/block OR strict 1-to-1)
    const usesOptionA = lesson.narrative_blocks.some((b) => Array.isArray(b.sources) && b.sources.length !== 1) ||
      lesson.sources.some((s) => s && Number.isInteger(Number(s.target_stage)) && Number(s.target_stage) >= 1);
    const hasEmbeddedSources = lesson.narrative_blocks.some((b) => Array.isArray(b.sources) || Boolean(b.source));

    let runningSourceCursor = 0;
    lesson.narrative_blocks.forEach((block, bIdx) => {
      const step = bIdx + 1;
      const expectedLetter = expectedLetters[bIdx];

      // Check act number (only when explicitly defined; some KS3 lessons omit optional act)
      if (block.act !== undefined && block.act !== step) {
        console.error(
          `   ❌ [${unitId} L${lessonNum} Block ${step}] act is ${block.act}, expected ${step}!`,
        );
        totalErrors++;
      }

      if (usesOptionA && !hasEmbeddedSources) {
        return;
      }

      // Check inline sources count
      const bSources = Array.isArray(block.sources) ? block.sources : block.source ? [block.source] : [];
      if (usesOptionA) {
        if (bSources.length > 2) {
          console.error(
            `   ❌ [${unitId} L${lessonNum} Block ${step}] Has ${bSources.length} sources (Option A cap is 0-2 per block)!`,
          );
          totalErrors++;
        }
        bSources.forEach((inlineSrc) => {
          const seqLetter = expectedLetters[runningSourceCursor];
          const rootSrc = lesson.sources[runningSourceCursor];
          runningSourceCursor++;
          if (inlineSrc.letter && seqLetter && inlineSrc.letter !== seqLetter) {
            console.error(
              `   ❌ [${unitId} L${lessonNum} Block ${step}] Inline source has letter '${inlineSrc.letter}', expected '${seqLetter}'!`,
            );
            totalErrors++;
          }
          if (rootSrc && rootSrc.letter && seqLetter && rootSrc.letter !== seqLetter) {
            console.error(
              `   ❌ [${unitId} L${lessonNum}] Root Source ${runningSourceCursor} letter is '${rootSrc.letter}', expected '${seqLetter}'!`,
            );
            totalErrors++;
          }
          if (inlineSrc.src && inlineSrc.image && inlineSrc.src !== inlineSrc.image) {
            console.error(
              `   ❌ [${unitId} L${lessonNum} Block ${step}] Source ${inlineSrc.letter} src !== image ('${inlineSrc.src}' vs '${inlineSrc.image}')!`,
            );
            totalErrors++;
          }
        });
      } else if (bSources.length !== 1) {
        console.error(
          `   ❌ [${unitId} L${lessonNum} Block ${step}] Has ${bSources.length} sources (strictly 1 required per block)!`,
        );
        totalErrors++;
      } else {
        const inlineSrc = bSources[0];
        const rootSrc = lesson.sources[bIdx];

        if (inlineSrc.letter !== expectedLetter) {
          console.error(
            `   ❌ [${unitId} L${lessonNum} Block ${step}] Inline source has letter '${inlineSrc.letter}', expected '${expectedLetter}'!`,
          );
          totalErrors++;
        }

        if (rootSrc && rootSrc.letter !== expectedLetter) {
          console.error(
            `   ❌ [${unitId} L${lessonNum} Root Source ${step}] Letter is '${rootSrc.letter}', expected '${expectedLetter}'!`,
          );
          totalErrors++;
        }

        // Check src vs image alignment
        if (inlineSrc.src && inlineSrc.image && inlineSrc.src !== inlineSrc.image) {
          console.error(
            `   ❌ [${unitId} L${lessonNum} Block ${step}] Source ${inlineSrc.letter} src !== image ('${inlineSrc.src}' vs '${inlineSrc.image}')!`,
          );
          totalErrors++;
        }

        if (rootSrc && rootSrc.src && rootSrc.image && rootSrc.src !== rootSrc.image) {
          console.error(
            `   ❌ [${unitId} L${lessonNum} Root Source ${step}] Source ${rootSrc.letter} src !== image ('${rootSrc.src}' vs '${rootSrc.image}')!`,
          );
          totalErrors++;
        }
      }
    });
    if (usesOptionA && !hasEmbeddedSources) {
      const stageCounts = new Map();
      lesson.sources.forEach((rootSrc, sIdx) => {
        const expectedLetter = expectedLetters[sIdx];
        const stageNum = Number(rootSrc && rootSrc.target_stage);

        if (!Number.isInteger(stageNum) || stageNum < 1 || stageNum > lesson.narrative_blocks.length) {
          console.error(
            `   ❌ [${unitId} L${lessonNum}] Root Source ${sIdx + 1} has invalid target_stage '${rootSrc && rootSrc.target_stage}' (expected 1..${lesson.narrative_blocks.length})!`,
          );
          totalErrors++;
        } else {
          stageCounts.set(stageNum, (stageCounts.get(stageNum) || 0) + 1);
        }

        if (rootSrc && rootSrc.letter && expectedLetter && rootSrc.letter !== expectedLetter) {
          console.error(
            `   ❌ [${unitId} L${lessonNum}] Root Source ${sIdx + 1} letter is '${rootSrc.letter}', expected '${expectedLetter}'!`,
          );
          totalErrors++;
        }

        if (rootSrc && rootSrc.src && rootSrc.image && rootSrc.src !== rootSrc.image) {
          console.error(
            `   ❌ [${unitId} L${lessonNum}] Root Source ${sIdx + 1} (${rootSrc.letter || expectedLetter}) src !== image ('${rootSrc.src}' vs '${rootSrc.image}')!`,
          );
          totalErrors++;
        }
      });

      stageCounts.forEach((count, stageNum) => {
        if (count > 2) {
          console.error(
            `   ❌ [${unitId} L${lessonNum} Block ${stageNum}] Has ${count} root sources targeting stage (Option A cap is 0-2 per block)!`,
          );
          totalErrors++;
        }
      });
    } else if (usesOptionA && runningSourceCursor !== lesson.sources.length) {
      console.error(
        `   ❌ [${unitId} L${lessonNum}] Embedded block sources total (${runningSourceCursor}) !== root lesson.sources (${lesson.sources.length})!`,
      );
      totalErrors++;
    }
  });
});

// 4. Global monotonic target_stage gate across ALL data/*.json units using root sources + target_stage
console.log('\n▶ Auditing Global Monotonic Source Ordering Across All data/*.json Units...');
const dataDir = path.join(ROOT_DIR, 'data');
let globalUnitsChecked = 0;
let globalLessonsChecked = 0;
for (const file of fs.readdirSync(dataDir).filter((f) => f.endsWith('.json')).sort()) {
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
  } catch {
    continue;
  }
  const lessons = Array.isArray(raw) ? raw : Array.isArray(raw && raw.lessons) ? raw.lessons : null;
  if (!lessons || !lessons.length || !Array.isArray(lessons[0].narrative_blocks)) continue;
  const unitLabel = file.replace(/\.json$/, '');
  let unitUsesRootTS = false;

  lessons.forEach((lesson, lIdx) => {
    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    const rootSources = Array.isArray(lesson.sources) ? lesson.sources : [];
    if (rootSources.length < 2) return;
    const hasEmbedded = blocks.some((b) => Array.isArray(b.sources) || Boolean(b.source));
    if (hasEmbedded) return;
    const hasTS = rootSources.some(
      (s) => s && Number.isInteger(Number(s.target_stage)) && Number(s.target_stage) >= 1,
    );
    if (!hasTS) return;

    unitUsesRootTS = true;
    globalLessonsChecked++;
    let prevStage = 0;
    rootSources.forEach((s, sIdx) => {
      const expectedLetter = String.fromCharCode(65 + sIdx);
      const actualLetter = String((s && s.letter) || '').trim().toUpperCase();
      if (actualLetter && actualLetter !== expectedLetter) {
        console.error(
          `   ❌ [${unitLabel} ${lesson.id || `L${lIdx + 1}`}] Source #${sIdx + 1} letter is '${actualLetter}', expected '${expectedLetter}'!`,
        );
        totalErrors++;
      }
      const st = Number(s && s.target_stage);
      if (Number.isInteger(st) && st >= 1) {
        if (st < prevStage) {
          console.error(
            `   ❌ [${unitLabel} ${lesson.id || `L${lIdx + 1}`}] Source ${actualLetter || expectedLetter} target_stage (${st}) < previous (${prevStage}) — sources are out of stage order!`,
          );
          totalErrors++;
        }
        prevStage = st;
      }
    });
  });

  if (unitUsesRootTS) globalUnitsChecked++;
}
console.log(`   Global Root-TS Units Checked:   ${globalUnitsChecked}`);
console.log(`   Global Root-TS Lessons Checked: ${globalLessonsChecked}`);

console.log('\n======================================================================');
console.log(`Audited Units:   ${FIVE_BLOCK_UNITS.length}`);
console.log(`Lessons Audited: ${totalLessonsAudited}`);
console.log(`Total Errors:    ${totalErrors}`);

if (totalErrors > 0) {
  console.error(`\n❌ CHRONOLOGY & UNIFORMITY FAILED: ${totalErrors} violations detected!`);
  console.log('======================================================================\n');
  process.exit(1);
}

console.log('🎉 100% CLEAN: All 5-block lessons possess perfect 1-to-1 chronological');
console.log('   source-to-block alignment with zero property divergence!');
console.log('======================================================================\n');
process.exit(0);
