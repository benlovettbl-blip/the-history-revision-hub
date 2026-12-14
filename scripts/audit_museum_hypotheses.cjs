#!/usr/bin/env node
'use strict';

/**
 * Museum Hypothesis Anti-Bias & Schema Auditor
 * Enforces zero multiple-choice tells across `src/data/unit_relics.js`:
 *  1. Every exhibit with `hypotheses` has 3 options (`id: 'a'|'b'|'c'`) and exactly one `isMatch: true`.
 *  2. Every 6-exhibit unit balances correct positions strictly 2×A, 2×B, 2×C (no cyclic a,b,c,a,b,c).
 *  3. Eliminates the "longest option is correct" tell:
 *     - Per exhibit: `correct.length - max(distractor.length) <= 12`
 *     - Per 6-exhibit unit: strictly longest in `<= 3/6` exhibits
 *     - Overall: strictly longest in `<= 38%`, strictly shortest in `>= 20%`, mean delta `<= 6` chars
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const STRICT = process.argv.includes('--strict');

async function main() {
  const { UNIT_RELIC_COLLECTIONS } = await import(
    pathToFileURL(path.join(ROOT, 'src/data/unit_relics.js')).href
  );

  const errors = [];
  let totalExhibits = 0;
  const globalPos = { a: 0, b: 0, c: 0 };
  let globalLongest = 0;
  let globalMiddle = 0;
  let globalShortest = 0;
  let globalCorrChars = 0;
  let globalDistChars = 0;
  let globalDistCount = 0;

  for (const [unitId, col] of Object.entries(UNIT_RELIC_COLLECTIONS)) {
    const mysteryExhibits = (col.exhibits || []).filter(
      (ex) => Array.isArray(ex.hypotheses) && ex.hypotheses.length > 0
    );
    if (mysteryExhibits.length === 0) continue;

    const unitPos = { a: 0, b: 0, c: 0 };
    const seq = [];
    let unitLongest = 0;
    let unitShortest = 0;

    for (const ex of mysteryExhibits) {
      totalExhibits += 1;
      if (ex.hypotheses.length !== 3) {
        errors.push(`[${unitId}/${ex.id}] Expected 3 hypotheses, found ${ex.hypotheses.length}`);
        continue;
      }
      const ids = ex.hypotheses.map((h) => h.id);
      if (ids[0] !== 'a' || ids[1] !== 'b' || ids[2] !== 'c') {
        errors.push(`[${unitId}/${ex.id}] Expected sequential ids ['a','b','c'], found ${JSON.stringify(ids)}`);
      }
      const matches = ex.hypotheses.filter((h) => h.isMatch === true);
      if (matches.length !== 1) {
        errors.push(`[${unitId}/${ex.id}] Expected exactly 1 isMatch:true, found ${matches.length}`);
        continue;
      }

      const corr = matches[0];
      const dists = ex.hypotheses.filter((h) => h !== corr);
      unitPos[corr.id] = (unitPos[corr.id] || 0) + 1;
      globalPos[corr.id] = (globalPos[corr.id] || 0) + 1;
      seq.push(corr.id);

      const corrLen = String(corr.text || '').trim().length;
      const distLens = dists.map((d) => String(d.text || '').trim().length);
      const maxDistLen = Math.max(...distLens);
      const minDistLen = Math.min(...distLens);
      const allLens = ex.hypotheses.map((h) => String(h.text || '').trim().length);
      const maxAll = Math.max(...allLens);
      const minAll = Math.min(...allLens);

      globalCorrChars += corrLen;
      distLens.forEach((l) => {
        globalDistChars += l;
        globalDistCount += 1;
      });

      const isStrictlyLongest = corrLen === maxAll && allLens.filter((l) => l === maxAll).length === 1;
      const isStrictlyShortest = corrLen === minAll && allLens.filter((l) => l === minAll).length === 1;

      if (isStrictlyLongest) {
        globalLongest += 1;
        unitLongest += 1;
      } else if (isStrictlyShortest) {
        globalShortest += 1;
        unitShortest += 1;
      } else {
        globalMiddle += 1;
      }

      if (corrLen - maxDistLen > 12) {
        errors.push(
          `[${unitId}/${ex.id}] Correct answer is +${corrLen - maxDistLen} chars longer than longest distractor (${corrLen} vs ${maxDistLen}; cap +12)`
        );
      }
      if (minDistLen < 25 || corrLen < 25) {
        errors.push(`[${unitId}/${ex.id}] Option text suspiciously short (<25 chars)`);
      }
    }

    if (mysteryExhibits.length === 6) {
      if (unitPos.a !== 2 || unitPos.b !== 2 || unitPos.c !== 2) {
        errors.push(
          `[${unitId}] Expected exact 2×A / 2×B / 2×C position balance, found A:${unitPos.a} B:${unitPos.b} C:${unitPos.c}`
        );
      }
      const seqStr = seq.join(',');
      if (seqStr === 'a,b,c,a,b,c' || seqStr === 'c,b,a,c,b,a') {
        errors.push(`[${unitId}] Cyclic predictable answer pattern (${seqStr})`);
      }
      if (unitLongest > 3) {
        errors.push(
          `[${unitId}] Correct option is strictly longest in ${unitLongest}/6 exhibits (max allowed: 3/6)`
        );
      }

      // Structural Museum v2 wiring gates
      const deb = col.curatorDebate;
      if (
        !deb ||
        !String(deb.title || '').trim() ||
        !String(deb.prompt || '').trim() ||
        !String(deb.claimA?.text || '').trim() ||
        !String(deb.claimB?.text || '').trim() ||
        !String(deb.synthesis || '').trim()
      ) {
        errors.push(`[${unitId}] Missing or incomplete curatorDebate (requires title, prompt, claimA.text, claimB.text, synthesis)`);
      }

      const synthCount = (col.exhibits || []).filter((ex) => ex.isSynthesisExhibit === true).length;
      if (synthCount !== 1) {
        errors.push(`[${unitId}] Expected exactly 1 exhibit with isSynthesisExhibit: true, found ${synthCount}`);
      }

      const unitDataPath = path.join(ROOT, 'data', `${unitId}.json`);
      let lessonCount = null;
      let unitDataRaw = null;
      if (fs.existsSync(unitDataPath)) {
        unitDataRaw = fs.readFileSync(unitDataPath, 'utf8');
        try {
          const parsed = JSON.parse(unitDataRaw);
          if (Array.isArray(parsed.lessons)) lessonCount = parsed.lessons.length;
        } catch (err) {
          errors.push(`[${unitId}] Failed to parse data/${unitId}.json: ${err.message}`);
        }
      }

      const seenLessonIndices = new Map();
      for (const ex of col.exhibits || []) {
        if (typeof ex.lessonIndex === 'number') {
          if (seenLessonIndices.has(ex.lessonIndex)) {
            errors.push(
              `[${unitId}] Duplicate lessonIndex=${ex.lessonIndex} across ${seenLessonIndices.get(ex.lessonIndex)} and ${ex.id}`
            );
          } else {
            seenLessonIndices.set(ex.lessonIndex, ex.id);
          }
          if (lessonCount !== null && (ex.lessonIndex < 0 || ex.lessonIndex >= lessonCount)) {
            errors.push(`[${unitId}/${ex.id}] lessonIndex=${ex.lessonIndex} out of bounds (lessons: ${lessonCount})`);
          }
        }
        if (unitDataRaw && ex.image) {
          const normImg = String(ex.image).replace(/^\/+/, '');
          if (unitDataRaw.includes(normImg)) {
            errors.push(`[${unitId}/${ex.id}] Reuses lesson image in Museum (${normImg})`);
          }
        }
      }
    }

    console.log(
      `${unitId.padEnd(28)} n=${mysteryExhibits.length} | A:${unitPos.a} B:${unitPos.b} C:${unitPos.c} (${seq.join('')}) | longest:${unitLongest}/${mysteryExhibits.length} shortest:${unitShortest}/${mysteryExhibits.length}`
    );
  }

  const pctLongest = Math.round((globalLongest / Math.max(1, totalExhibits)) * 1000) / 10;
  const pctShortest = Math.round((globalShortest / Math.max(1, totalExhibits)) * 1000) / 10;
  const avgCorr = Math.round((globalCorrChars / Math.max(1, totalExhibits)) * 10) / 10;
  const avgDist = Math.round((globalDistChars / Math.max(1, globalDistCount)) * 10) / 10;
  const meanDelta = Math.round(Math.abs(avgCorr - avgDist) * 10) / 10;

  if (pctLongest > 38) {
    errors.push(`Global strictly-longest rate ${pctLongest}% exceeds 38% cap`);
  }
  if (pctShortest < 20) {
    errors.push(`Global strictly-shortest rate ${pctShortest}% is below 20% floor`);
  }
  if (meanDelta > 6) {
    errors.push(`Global mean length delta ${meanDelta} chars exceeds 6 chars cap (${avgCorr} vs ${avgDist})`);
  }

  console.log('\n--- SUMMARY ---');
  console.log(`Total mystery exhibits: ${totalExhibits}`);
  console.log(`Position distribution: A=${globalPos.a} B=${globalPos.b} C=${globalPos.c}`);
  console.log(
    `Length ranks: strictlyLongest=${globalLongest}/${totalExhibits} (${pctLongest}%), middle/tied=${globalMiddle}/${totalExhibits}, strictlyShortest=${globalShortest}/${totalExhibits} (${pctShortest}%)`
  );
  console.log(`Mean lengths: correct=${avgCorr} chars, distractors=${avgDist} chars (delta=${meanDelta})`);

  if (errors.length > 0) {
    console.error(`\n❌ ${errors.length} anti-bias gate violation(s):`);
    errors.forEach((e) => console.error('  -', e));
    if (STRICT) process.exit(1);
  } else {
    console.log('\n✅ All museum hypothesis anti-bias gates PASSED.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
