/**
 * scripts/audit_option_a_gates.cjs
 *
 * Automated verification gate for Option A (0-2 sources/stage + Story Bridges + $0.00 prose lock).
 * Usage:
 *   node scripts/audit_option_a_gates.cjs <unit1> [unit2 ...]
 *   node scripts/audit_option_a_gates.cjs aqa_elizabethan_england --partial-lessons=lesson_2
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const partialArg = args.find((a) => a.startsWith('--partial-lessons='));
const partialLessons = partialArg ? new Set(partialArg.split('=')[1].split(',').filter(Boolean)) : null;
const units = args.filter((a) => !a.startsWith('--'));

if (units.length === 0) {
  console.error('Usage: node scripts/audit_option_a_gates.cjs <unit1> [unit2 ...] [--partial-lessons=id1,id2]');
  process.exit(1);
}

const BANNED_MOVES = new Set([
  'source inference',
  'primary evidence',
  'historical context',
  "author's purpose",
  'author’s purpose',
  'source analysis',
  'reliability & provenance',
  'cross-referencing',
]);

const US_SPELLING_RX = /\b(analyz(e|ed|ing)|mobiliz(e|ed|ing)|organiz(e|ed|ing)|criticiz(e|ed|ing)|coloniz(e|ed|ing)|industrializ(e|ed|ing)|prioritiz(e|ed|ing)|emphasiz(e|ed|ing)|realiz(e|ed|ing))\b/i;

let errors = 0;

function fail(unitId, msg) {
  console.error(`  ❌ [${unitId}] ${msg}`);
  errors++;
}

for (const unitId of units) {
  console.log(`\n▶ Auditing Option A Gates: [${unitId}]`);
  const dataPath = path.join(ROOT, 'data', `${unitId}.json`);
  const rawDisk = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const unitData = rawDisk && rawDisk.data && !rawDisk.lessons ? rawDisk.data : rawDisk;

  // 1. Compare against HEAD prose & source counts
  let headUnit = null;
  try {
    const headRaw = execSync(`git show HEAD:data/${unitId}.json`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8');
    const parsedHead = JSON.parse(headRaw);
    headUnit = parsedHead && parsedHead.data && !parsedHead.lessons ? parsedHead.data : parsedHead;
  } catch (_) {}

  // Check mirror parity
  const pubJsonPath = path.join(ROOT, 'public', 'data', `${unitId}.json`);
  if (fs.existsSync(pubJsonPath)) {
    const pubData = JSON.parse(fs.readFileSync(pubJsonPath, 'utf8'));
    if (JSON.stringify(pubData) !== JSON.stringify(unitData)) {
      fail(unitId, 'public/data/<unit>.json diverges from data/<unit>.json');
    }
  }
  const dataJsPath = path.join(ROOT, 'units', unitId, 'data.js');
  if (fs.existsSync(dataJsPath)) {
    const jsText = fs.readFileSync(dataJsPath, 'utf8');
    if (!jsText.includes('evidential_move') || !jsText.includes('story_bridge')) {
      fail(unitId, 'units/<unit>/data.js missing Option A fields (mirror stale)');
    }
  }

  // Audio manifests
  const srcAudioDir = path.join(ROOT, 'public', 'audio', 'sources', unitId);
  const hashPath = path.join(srcAudioDir, 'audio_hashes.json');
  const timePath = path.join(srcAudioDir, 'timings.json');
  const hashClips = fs.existsSync(hashPath)
    ? (() => {
        const h = JSON.parse(fs.readFileSync(hashPath, 'utf8'));
        return h.clips || h;
      })()
    : null;
  const timings = fs.existsSync(timePath) ? JSON.parse(fs.readFileSync(timePath, 'utf8')) : null;

  // Source tours check map (lesson sources + Layer 2 plates + exam_practice / section_b_suites)
  const tourPath = path.join(ROOT, 'public', 'data', 'source_tours', `${unitId}.json`);
  const sourceById = new Map();
  if (unitData.section_b_suites && typeof unitData.section_b_suites === 'object') {
    for (const suite of Object.values(unitData.section_b_suites)) {
      if (!suite || typeof suite !== 'object') continue;
      for (const k of ['sourceA', 'sourceB', 'sourceC', 'sourceD']) {
        const s = suite[k];
        if (s && s.id) sourceById.set(s.id, { image: s.image, kind: 'section_b_suite' });
      }
    }
  }

  for (let li = 0; li < unitData.lessons.length; li++) {
    const lesson = unitData.lessons[li];
    const headLesson = headUnit && headUnit.lessons[li];

    // Always enforce $0.00 prose lock across all lessons
    (lesson.narrative_blocks || []).forEach((b, bi) => {
      if (headLesson && headLesson.narrative_blocks[bi]) {
        const hb = headLesson.narrative_blocks[bi];
        if ((b.text || '') !== (hb.text || '') || (b.content || '') !== (hb.content || '') || (b.title || '') !== (hb.title || '')) {
          fail(unitId, `${lesson.id} B${bi + 1}: narrative_blocks prose/title changed ($0.00 TTS lock violated)`);
        }
      }
      sourceById.set(`${unitId}_${lesson.id}_plate_${bi + 1}`, { image: b.image, kind: 'plate' });
    });

    (lesson.sources || []).forEach((s) => {
      if (s.id) sourceById.set(s.id, { image: s.image, kind: 'lesson' });
    });

    for (const q of (lesson.exam_practice && lesson.exam_practice.questions) || []) {
      for (const s of (q.sources || []).concat(q.supporting_sources || [])) {
        if (s && s.id && !sourceById.has(s.id)) {
          sourceById.set(s.id, { image: s.image, kind: 'exam_practice' });
        }
      }
    }

    if (partialLessons && !partialLessons.has(lesson.id)) continue;

    const srcs = lesson.sources || [];
    const blocks = lesson.narrative_blocks || [];
    if (headLesson && srcs.length !== (headLesson.sources || []).length) {
      fail(unitId, `${lesson.id}: source count changed (${srcs.length} vs ${headLesson.sources.length})`);
    }

    const stageCounts = {};
    let prevStage = 0;
    srcs.forEach((s, si) => {
      const expectedLetter = String.fromCharCode(65 + si);
      const ts = Number(s.target_stage);
      if (!Number.isInteger(ts) || ts < 1 || ts > blocks.length) {
        fail(unitId, `${lesson.id} S${si + 1}: invalid target_stage=${s.target_stage}`);
      } else {
        stageCounts[ts] = (stageCounts[ts] || 0) + 1;
        if (ts < prevStage) {
          fail(unitId, `${lesson.id} S${si + 1}: target_stage=${ts} drops backwards after ${prevStage}`);
        }
        prevStage = ts;
      }

      if (s.letter && String(s.letter).toUpperCase() !== expectedLetter) {
        fail(unitId, `${lesson.id} S${si + 1}: letter='${s.letter}' != '${expectedLetter}'`);
      }
      const titleM = String(s.title || '').match(/^(?:Source|Map|Diagram)\s+([A-E])\b/i);
      if (titleM && titleM[1].toUpperCase() !== expectedLetter) {
        fail(unitId, `${lesson.id} S${si + 1}: title letter='${titleM[1]}' != '${expectedLetter}'`);
      }

      // Bridge quality checks
      const move = String(s.evidential_move || '').trim();
      if (!move) {
        fail(unitId, `${lesson.id} S${expectedLetter}: missing evidential_move`);
      } else {
        if (BANNED_MOVES.has(move.toLowerCase())) {
          fail(unitId, `${lesson.id} S${expectedLetter}: banned generic evidential_move "${move}"`);
        }
        const mw = move.split(/\s+/).filter(Boolean).length;
        if (mw < 2 || mw > 7) {
          fail(unitId, `${lesson.id} S${expectedLetter}: evidential_move word count ${mw} (must be 2-7)`);
        }
      }

      const bridge = String(s.story_bridge || '').trim();
      if (!bridge) {
        fail(unitId, `${lesson.id} S${expectedLetter}: missing story_bridge`);
      } else {
        if (bridge.includes('—')) {
          fail(unitId, `${lesson.id} S${expectedLetter}: story_bridge contains em-dash speed bump`);
        }
        if (US_SPELLING_RX.test(bridge)) {
          fail(unitId, `${lesson.id} S${expectedLetter}: story_bridge contains US spelling`);
        }
        const bw = bridge.split(/\s+/).filter(Boolean).length;
        if (bw < 8 || bw > 36) {
          fail(unitId, `${lesson.id} S${expectedLetter}: story_bridge length ${bw}w (target 8-35w)`);
        }
      }

      // Audio integrity
      if (s.studio_audio) {
        const audioDisk = path.join(ROOT, 'public', s.studio_audio.replace(/^\/+/, ''));
        if (!fs.existsSync(audioDisk)) {
          fail(unitId, `${lesson.id} S${expectedLetter}: missing audio file ${s.studio_audio}`);
        }
        const key = path.basename(s.studio_audio).replace(/\.mp3$/i, '');
        if (hashClips && hashClips[key] === undefined) {
          fail(unitId, `${lesson.id} S${expectedLetter}: missing audio_hashes.json key '${key}'`);
        }
        if (timings && timings[key] === undefined) {
          fail(unitId, `${lesson.id} S${expectedLetter}: missing timings.json key '${key}'`);
        }
      }
    });

    // Check stage capacity <= 2 & pair_bridge
    for (let bi = 0; bi < blocks.length; bi++) {
      const stageNum = bi + 1;
      const cnt = stageCounts[stageNum] || 0;
      if (cnt > 2) {
        fail(unitId, `${lesson.id} Stage ${stageNum}: has ${cnt} sources (>2 cap)`);
      }
      if (cnt === 2) {
        const cue = String(blocks[bi].pair_bridge || '').trim();
        if (!cue) {
          fail(unitId, `${lesson.id} Stage ${stageNum}: 2 sources missing block.pair_bridge`);
        } else {
          const cw = cue.split(/\s+/).filter(Boolean).length;
          if (cw < 3 || cw > 12) {
            fail(unitId, `${lesson.id} Stage ${stageNum}: pair_bridge word count ${cw} (target 3-12w)`);
          }
        }
      }
    }

    // Embedded blocks parity check if used
    const usesEmbedded = blocks.some((b) => Array.isArray(b.sources));
    if (usesEmbedded) {
      let embSum = 0;
      blocks.forEach((b, bi) => {
        embSum += (b.sources || []).length;
        if ((b.sources || []).length !== (stageCounts[bi + 1] || 0)) {
          fail(unitId, `${lesson.id} B${bi + 1}: embedded block.sources length (${(b.sources || []).length}) != target_stage count (${stageCounts[bi + 1] || 0})`);
        }
      });
      if (embSum !== srcs.length) {
        fail(unitId, `${lesson.id}: total embedded block sources (${embSum}) != lesson.sources (${srcs.length})`);
      }
    }
  }

  // Tour matchSourceIds integrity
  if (fs.existsSync(tourPath)) {
    const tj = JSON.parse(fs.readFileSync(tourPath, 'utf8'));
    const tours = tj.tours || tj;
    for (const [tk, tv] of Object.entries(tours)) {
      if (!tk.includes('_src')) continue;
      const ids = tv.matchSourceIds || (tv.matchSourceId ? [tv.matchSourceId] : []);
      for (const id of ids) {
        const matched = sourceById.get(id);
        if (!matched) {
          fail(unitId, `Source tour ${tk}: matchSourceIds references unknown source id '${id}'`);
        } else if (tv.image && matched.image && tv.image !== matched.image) {
          const aliasOk =
            matched.kind !== 'lesson' &&
            Array.isArray(tv.matchImageSubstrings) &&
            tv.matchImageSubstrings.some((sub) => sub && matched.image.toLowerCase().includes(String(sub).toLowerCase()));
          if (!aliasOk) {
            fail(unitId, `Source tour ${tk}: image '${tv.image}' !== matched source '${id}' image '${matched.image}'`);
          }
        }
      }
    }
  }
}

console.log('\n====================================================');
if (errors > 0) {
  console.error(`❌ OPTION A GATES FAILED: ${errors} error(s) detected.`);
  process.exit(1);
}
console.log(`🎉 OPTION A GATES 100% PASS (${units.length} unit(s), 0 errors).`);
