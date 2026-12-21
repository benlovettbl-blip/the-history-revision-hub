#!/usr/bin/env node
/**
 * Audit Story Check MCQ option-length balance across KS2 & KS3 Literary Companions.
 * Ensures the correct answer is NOT systematically the longest option.
 *
 * Usage:
 *   node scripts/audit_story_check_lengths.cjs [unit_id ...] [--strict]
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LC_DIR = path.join(ROOT, 'data', 'literary_companions');

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const filterUnits = args.filter((a) => !a.startsWith('--'));

const files = (filterUnits.length
  ? filterUnits.map((u) => `${u}.json`)
  : fs.readdirSync(LC_DIR).filter((f) => f.endsWith('.json')).sort()
).filter((f) => fs.existsSync(path.join(LC_DIR, f)));

let totalQ = 0;
let totalStrictLongest = 0;
let totalTiedLongest = 0;
let totalDisparity = 0;
const failures = [];

for (const f of files) {
  const unitId = f.replace(/\.json$/, '');
  const stories = JSON.parse(fs.readFileSync(path.join(LC_DIR, f), 'utf8'));
  let uQ = 0;
  let uStrict = 0;
  let uTied = 0;
  let uOver13 = 0;
  let uAllThreeStories = 0;
  let uDisp = 0;

  stories.forEach((s, sIdx) => {
    let storyStrict = 0;
    (s.story_check || []).forEach((q, qIdx) => {
      const opts = q.options || [];
      const ci = q.correctIndex;
      if (opts.length < 2 || typeof ci !== 'number' || !opts[ci]) return;
      totalQ++;
      uQ++;
      const lens = opts.map((o) => String(o).trim().length);
      const cLen = lens[ci];
      const others = lens.filter((_, i) => i !== ci);
      const maxOther = Math.max(...others);
      const avgOther = others.reduce((a, b) => a + b, 0) / others.length;
      const disp = cLen - avgOther;
      totalDisparity += disp;
      uDisp += disp;

      if (cLen > maxOther) {
        totalStrictLongest++;
        uStrict++;
        storyStrict++;
      }
      if (cLen >= maxOther) {
        totalTiedLongest++;
        uTied++;
      }
      if (cLen > avgOther * 1.28) {
        uOver13++;
        if (strict) {
          failures.push(
            `[${unitId} S${sIdx + 1} Q${qIdx + 1}] Correct option (${cLen}ch) > 1.28x avg distractor (${avgOther.toFixed(1)}ch): "${opts[ci]}"`,
          );
        }
      }
    });
    if (storyStrict === 3) {
      uAllThreeStories++;
      if (strict) {
        failures.push(`[${unitId} S${sIdx + 1}] All 3/3 Story Check questions have strictly longest correct answer`);
      }
    }
  });

  const pctStrict = uQ ? (100 * uStrict) / uQ : 0;
  const avgDisp = uQ ? uDisp / uQ : 0;
  const status = pctStrict <= 33.4 && uOver13 === 0 && uAllThreeStories === 0 ? '✅' : '⚠️';
  console.log(
    `${status} ${unitId.padEnd(29)} | strictLongest: ${String(uStrict).padStart(2)}/${String(uQ).padEnd(2)} (${pctStrict.toFixed(1).padStart(5)}%) | over1.28x: ${String(uOver13).padStart(2)} | 3/3 stories: ${uAllThreeStories} | avgDisp: ${(avgDisp >= 0 ? '+' : '') + avgDisp.toFixed(1)}ch`,
  );
  if (strict && pctStrict > 33.4) {
    failures.push(`[${unitId}] Strictly longest rate ${pctStrict.toFixed(1)}% exceeds 33.4% cap`);
  }
}

const overallPct = totalQ ? (100 * totalStrictLongest) / totalQ : 0;
const overallTied = totalQ ? (100 * totalTiedLongest) / totalQ : 0;
const overallDisp = totalQ ? totalDisparity / totalQ : 0;
console.log('-------------------------------------------------------------------------------------------------');
console.log(
  `OVERALL: ${totalStrictLongest}/${totalQ} (${overallPct.toFixed(1)}%) strictly longest | ${totalTiedLongest}/${totalQ} (${overallTied.toFixed(1)}%) tied/longest | avgDisparity: ${(overallDisp >= 0 ? '+' : '') + overallDisp.toFixed(1)}ch`,
);

if (strict && (failures.length > 0 || overallPct > 30.0)) {
  if (overallPct > 30.0) {
    failures.unshift(`OVERALL strictly longest rate ${overallPct.toFixed(1)}% exceeds 30.0% ceiling`);
  }
  console.error(`\n❌ Story Check Length Balance Gate Failed (${failures.length} issue(s)):`);
  failures.slice(0, 40).forEach((e) => console.error('  -', e));
  process.exit(1);
}
