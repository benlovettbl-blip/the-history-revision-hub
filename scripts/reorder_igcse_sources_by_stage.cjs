/**
 * scripts/reorder_igcse_sources_by_stage.cjs
 *
 * Deterministic $0.00-TTS script to stably sort and re-letter `lesson.sources`
 * (A -> E) in ascending `target_stage` order across the 10 IGCSE units whose
 * Option A `target_stage` tags were added without re-sorting/re-lettering.
 *
 * Safety invariants:
 * - Backs up each canonical `data/<unit>.json` once to `temp_backups/pre_igcse_source_reorder/`.
 * - Strict $0.00 TTS prose lock: asserts every `narrative_blocks[i]` (text/content/title) is unchanged.
 * - Single-pass regex replacement for `\b(Source|Map|Diagram)\s+([A-E])\b` (zero A<->E collisions).
 * - NEVER touches `*_ep2_s*.mp3` Paper 2 exam-extract audio or `lesson.exam_practice`.
 * - Leaves spoken tour beats & MP3s untouched ($0.00 TTS), logs any tour whose spoken text
 *   still mentions a remapped source letter.
 *
 * Usage:
 *   node scripts/reorder_igcse_sources_by_stage.cjs --dry-run
 *   node scripts/reorder_igcse_sources_by_stage.cjs --apply
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const BACKUP_DIR = path.join(ROOT, 'temp_backups', 'pre_igcse_source_reorder');
const APPLY = process.argv.includes('--apply');
const DRY_RUN = process.argv.includes('--dry-run') || !APPLY;

const TARGET_UNITS = [
  'cie_20c_core',
  'cie_germany',
  'cie_russia',
  'cie_usa',
  'cie_ww1',
  'igcse_edexcel_cold_war',
  'igcse_edexcel_germany',
  'igcse_edexcel_usa',
  'igcse_edexcel_ussr',
  'igcse_edexcel_ww1',
];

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
  if (firstBrace === -1) throw new Error('No opening { found in data.js');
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
  throw new Error('Unbalanced braces in data.js');
}

function remapSourceLettersInText(str, oldToNew) {
  if (!str || typeof str !== 'string') return str;
  // Handle plural specific lists (e.g. "Sources A and D", "Sources B, C and E") without touching ranges like "Sources A–C"
  let out = str.replace(
    /\b(Sources|Maps|Diagrams)\s+([A-E](?:\s*(?:,|and|&|or)\s*[A-E])+)\b/g,
    (full, prefix, listPart) => {
      const remappedList = listPart.replace(/\b[A-E]\b/g, (ltr) => oldToNew[ltr] || ltr);
      return `${prefix} ${remappedList}`;
    },
  );
  // Handle singular references (e.g. "Source A", "Map C", "Diagram D")
  out = out.replace(/\b(Source|Map|Diagram)\s+([A-E])\b/g, (full, prefix, ltr) => {
    const mapped = oldToNew[ltr.toUpperCase()];
    return mapped ? `${prefix} ${mapped}` : full;
  });
  return out;
}

function remapStringsDeep(val, oldToNew) {
  if (typeof val === 'string') return remapSourceLettersInText(val, oldToNew);
  if (Array.isArray(val)) return val.map((v) => remapStringsDeep(v, oldToNew));
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      const nextKey = /^Source\s+([A-E])$/i.test(k)
        ? `Source ${oldToNew[k.slice(-1).toUpperCase()] || k.slice(-1).toUpperCase()}`
        : k;
      out[nextKey] = remapStringsDeep(v, oldToNew);
    }
    return out;
  }
  return val;
}

function syncUnitMirrors(unitId, canonicalPayload) {
  for (const rel of [
    path.join('units', unitId, 'data.js'),
    path.join('public', 'units', unitId, 'data.js'),
  ]) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const raw = fs.readFileSync(abs, 'utf8');
    const { firstBrace, closeBrace } = findTopLevelObjectBounds(raw);
    const nextJs =
      raw.slice(0, firstBrace) + JSON.stringify(canonicalPayload, null, 2) + raw.slice(closeBrace + 1);
    fs.writeFileSync(abs, nextJs, 'utf8');
  }
  for (const rel of [
    path.join('public', 'data', `${unitId}.json`),
    path.join('public', 'units', unitId, 'data.json'),
    path.join('units', unitId, 'assets', 'data.json'),
  ]) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const prev = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const nextObj =
      prev && prev.data && !prev.lessons ? { ...prev, data: canonicalPayload } : canonicalPayload;
    fs.writeFileSync(abs, JSON.stringify(nextObj) + '\n', 'utf8');
  }
}

function countDirMp3s(dir) {
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter((f) => f.endsWith('.mp3')).length;
}

function main() {
  const modeLabel = DRY_RUN ? 'DRY RUN' : 'APPLY';
  console.log(`=== IGCSE Source Re-order & Re-letter (${modeLabel}) ===\n`);

  const mrdPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const mrd = fs.existsSync(mrdPath) ? JSON.parse(fs.readFileSync(mrdPath, 'utf8')) : null;
  let mrdChanged = false;
  let mrdUpdatedEntries = 0;

  const summary = {
    mode: modeLabel,
    unitsProcessed: 0,
    lessonsReordered: 0,
    sourcesRelettered: 0,
    audioFilesSwapped: 0,
    ep2AudioFilesUntouched: 0,
    teacherNotesRemapped: 0,
    teacherGuidanceRemapped: 0,
    tourMatchIdsRemapped: 0,
    tourEyebrowsRemapped: 0,
    mrdEntriesRemapped: 0,
    spokenToursWithOldLetter: [],
    allGlobalIdRemap: {},
    allUidRemap: {}, // oldUid -> newUid for cross_archive_index
    unitRemaps: {},
  };

  for (const unitId of TARGET_UNITS) {
    const unitJsonPath = path.join(DATA_DIR, `${unitId}.json`);
    if (!fs.existsSync(unitJsonPath)) {
      throw new Error(`Missing canonical JSON: ${unitJsonPath}`);
    }

    if (APPLY) {
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
      const backupPath = path.join(BACKUP_DIR, `${unitId}.json`);
      if (!fs.existsSync(backupPath)) {
        fs.copyFileSync(unitJsonPath, backupPath);
      }
    }

    const rawDisk = JSON.parse(fs.readFileSync(unitJsonPath, 'utf8'));
    const unitData = rawDisk && rawDisk.data && !rawDisk.lessons ? rawDisk.data : rawDisk;
    const lessons = unitData.lessons || [];

    // Snapshot narrative prose for strict $0.00 TTS lock
    const origProse = lessons.map((l) =>
      (l.narrative_blocks || []).map((b) => ({
        text: b.text || '',
        content: b.content || '',
        title: b.title || '',
      })),
    );

    const srcAudioDir = path.join(ROOT, 'public', 'audio', 'sources', unitId);
    const srcHashesPath = path.join(srcAudioDir, 'audio_hashes.json');
    const srcTimingsPath = path.join(srcAudioDir, 'timings.json');
    const hasAudioDir = fs.existsSync(srcAudioDir);
    const mp3CountBefore = countDirMp3s(srcAudioDir);
    const ep2FilesBefore = hasAudioDir
      ? fs.readdirSync(srcAudioDir).filter((f) => /_ep2_s[A-Z0-9]+\.mp3$/i.test(f))
      : [];
    summary.ep2AudioFilesUntouched += ep2FilesBefore.length;

    const srcHashes = fs.existsSync(srcHashesPath)
      ? JSON.parse(fs.readFileSync(srcHashesPath, 'utf8'))
      : null;
    const srcTimings = fs.existsSync(srcTimingsPath)
      ? JSON.parse(fs.readFileSync(srcTimingsPath, 'utf8'))
      : null;
    const hashClips = srcHashes ? srcHashes.clips || srcHashes : null;
    const hashCountBefore = hashClips ? Object.keys(hashClips).length : 0;
    const timingsCountBefore = srcTimings ? Object.keys(srcTimings).length : 0;

    const lessonRemaps = {};
    const globalIdRemap = {};
    const idToNewLetter = {};
    const idShiftChanged = new Set();
    let unitLessonsReordered = 0;
    let unitAudioSwaps = 0;
    let unitSourcesRelettered = 0;

    lessons.forEach((lesson, lessonIdx) => {
      const oldSources = Array.isArray(lesson.sources) ? lesson.sources : [];
      if (oldSources.length < 2) return;
      const hasTS = oldSources.some(
        (s) => s && Number.isInteger(Number(s.target_stage)) && Number(s.target_stage) >= 1,
      );
      if (!hasTS) return;

      const sortedMeta = oldSources
        .map((s, oldIdx) => ({
          oldIdx,
          target_stage: Number(s.target_stage || 99),
        }))
        .sort((a, b) => {
          if (a.target_stage !== b.target_stage) return a.target_stage - b.target_stage;
          return a.oldIdx - b.oldIdx;
        });

      const perm = sortedMeta.map((m) => m.oldIdx);
      const isIdentity = perm.every((v, idx) => v === idx);
      if (isIdentity) return;

      unitLessonsReordered++;
      summary.lessonsReordered++;

      const oldToNew = {};
      perm.forEach((oldIdx, newIdx) => {
        const oldLetter = String(oldSources[oldIdx].letter || String.fromCharCode(65 + oldIdx))
          .trim()
          .toUpperCase();
        const posLetter = String.fromCharCode(65 + oldIdx);
        const newLetter = String.fromCharCode(65 + newIdx);
        oldToNew[oldLetter] = newLetter;
        if (!oldToNew[posLetter]) oldToNew[posLetter] = newLetter;
        if (oldLetter !== newLetter) {
          summary.allUidRemap[`${unitId}::${lessonIdx}::${oldLetter}`] =
            `${unitId}::${lessonIdx}::${newLetter}`;
        }
      });
      lessonRemaps[lesson.id] = oldToNew;

      // Atomic audio swap strictly for `${lesson.id}_s[A-E].mp3` (NEVER `*_ep2_s*.mp3`)
      const lessonPrefix = String(lesson.id || `lesson_${lessonIdx + 1}`);
      if (hasAudioDir) {
        const oldBuffers = {};
        const oldHashEntries = {};
        const oldTimingEntries = {};
        const oldKeys = [];

        oldSources.forEach((oldSrc, oldIdx) => {
          const oldLetter = String(oldSrc.letter || String.fromCharCode(65 + oldIdx))
            .trim()
            .toUpperCase();
          const key = `${lessonPrefix}_s${oldLetter}`;
          const fp = path.join(srcAudioDir, `${key}.mp3`);
          if (fs.existsSync(fp)) {
            oldBuffers[oldIdx] = fs.readFileSync(fp);
            oldKeys.push({ key, fp });
            if (hashClips && hashClips[key] !== undefined) {
              oldHashEntries[oldIdx] = JSON.parse(JSON.stringify(hashClips[key]));
            }
            if (srcTimings && srcTimings[key] !== undefined) {
              oldTimingEntries[oldIdx] = JSON.parse(JSON.stringify(srcTimings[key]));
            }
          }
        });

        // Count real swaps
        perm.forEach((oldIdx, newIdx) => {
          if (oldBuffers[oldIdx] && oldIdx !== newIdx) {
            unitAudioSwaps++;
            summary.audioFilesSwapped++;
          }
        });

        if (APPLY && oldKeys.length > 0) {
          // Remove old lesson s[A-E] files & metadata keys before writing swapped targets
          for (const { key, fp } of oldKeys) {
            if (fs.existsSync(fp)) fs.unlinkSync(fp);
            if (hashClips) delete hashClips[key];
            if (srcTimings) delete srcTimings[key];
          }
          perm.forEach((oldIdx, newIdx) => {
            if (!oldBuffers[oldIdx]) return;
            const newLetter = String.fromCharCode(65 + newIdx);
            const newKey = `${lessonPrefix}_s${newLetter}`;
            fs.writeFileSync(path.join(srcAudioDir, `${newKey}.mp3`), oldBuffers[oldIdx]);
            if (hashClips && oldHashEntries[oldIdx] !== undefined) {
              hashClips[newKey] = oldHashEntries[oldIdx];
            }
            if (srcTimings && oldTimingEntries[oldIdx] !== undefined) {
              srcTimings[newKey] = oldTimingEntries[oldIdx];
            }
          });
        }
      }

      // Build sorted & re-lettered source objects
      const newSources = perm.map((oldIdx, newIdx) => {
        const oldSrc = oldSources[oldIdx];
        const src = JSON.parse(JSON.stringify(oldSrc));
        const oldLetter = String(oldSrc.letter || String.fromCharCode(65 + oldIdx))
          .trim()
          .toUpperCase();
        const newLetter = String.fromCharCode(65 + newIdx);
        const newLower = newLetter.toLowerCase();
        const oldId = src.id || '';

        if (oldLetter !== newLetter) {
          unitSourcesRelettered++;
          summary.sourcesRelettered++;
        }

        if (src.id && /(_src_|_source_|_s)[a-e]$/i.test(src.id)) {
          src.id = String(src.id).replace(/(_src_|_source_|_s)[a-e]$/i, `$1${newLower}`);
        } else if (src.id && /_[a-e]$/.test(src.id)) {
          src.id = String(src.id).replace(/_[a-e]$/, `_${newLower}`);
        }

        if (oldId) {
          idToNewLetter[oldId] = newLetter;
          if (oldLetter !== newLetter) idShiftChanged.add(oldId);
          if (src.id && oldId !== src.id) {
            globalIdRemap[oldId] = src.id;
            summary.allGlobalIdRemap[oldId] = src.id;
          }
        }

        if (src.letter !== undefined) src.letter = newLetter;
        if (src.source_letter !== undefined) src.source_letter = newLetter;
        if (src.shelfmark) {
          src.shelfmark = String(src.shelfmark).replace(/\bSOURCE\s+[A-E]\b/i, `SOURCE ${newLetter}`);
        }
        if (src.title) {
          src.title = String(src.title).replace(
            /^((?:Source|Map|Diagram)\s+)[A-E]\b/i,
            `$1${newLetter}`,
          );
        }
        if (src.studio_audio && /_s[A-E]\.mp3$/i.test(src.studio_audio)) {
          src.studio_audio = String(src.studio_audio).replace(/_s[A-E]\.mp3$/i, `_s${newLetter}.mp3`);
        }

        // Single-pass remap of internal Source A-E text references
        for (const field of [
          'caption',
          'question',
          'model_answer',
          'source_context',
          'context',
          'class_discussion',
          'story_bridge',
        ]) {
          if (src[field]) src[field] = remapSourceLettersInText(src[field], oldToNew);
        }
        if (src.teacher_notes) {
          src.teacher_notes = remapStringsDeep(src.teacher_notes, oldToNew);
        }

        return src;
      });

      lesson.sources = newSources;

      // Remap lesson.teacher_notes ONLY (NEVER lesson.exam_practice)
      if (lesson.teacher_notes) {
        const beforeTn = JSON.stringify(lesson.teacher_notes);
        const nextTn = remapStringsDeep(lesson.teacher_notes, oldToNew);
        if (JSON.stringify(nextTn) !== beforeTn) {
          summary.teacherNotesRemapped++;
        }
        lesson.teacher_notes = nextTn;
      }
    });

    // Verify audio counts unchanged after swap
    if (APPLY && hasAudioDir) {
      const mp3CountAfter = countDirMp3s(srcAudioDir);
      if (mp3CountAfter !== mp3CountBefore) {
        throw new Error(`[${unitId}] MP3 count changed: ${mp3CountBefore} -> ${mp3CountAfter}`);
      }
      if (hashClips && Object.keys(hashClips).length !== hashCountBefore) {
        throw new Error(
          `[${unitId}] audio_hashes count changed: ${hashCountBefore} -> ${Object.keys(hashClips).length}`,
        );
      }
      if (srcTimings && Object.keys(srcTimings).length !== timingsCountBefore) {
        throw new Error(
          `[${unitId}] timings count changed: ${timingsCountBefore} -> ${Object.keys(srcTimings).length}`,
        );
      }
      const ep2FilesAfter = fs
        .readdirSync(srcAudioDir)
        .filter((f) => /_ep2_s[A-Z0-9]+\.mp3$/i.test(f));
      if (ep2FilesAfter.length !== ep2FilesBefore.length) {
        throw new Error(`[${unitId}] ep2 audio file count changed!`);
      }
    }

    // Assert $0.00 prose lock
    lessons.forEach((l, li) => {
      (l.narrative_blocks || []).forEach((b, bi) => {
        const orig = origProse[li][bi];
        if (
          (b.text || '') !== orig.text ||
          (b.content || '') !== orig.content ||
          (b.title || '') !== orig.title
        ) {
          throw new Error(`PROSE LOCK VIOLATION in ${unitId} L${li + 1} B${bi + 1}`);
        }
      });
    });

    // Update teacher_guidance (supports both object keyed by lesson_id and array)
    const tgPaths = [
      path.join('data', 'teacher_guidance', `${unitId}.json`),
      path.join('public', 'data', 'teacher_guidance', `${unitId}.json`),
    ];
    let unitTgRemapped = 0;
    for (let ti = 0; ti < tgPaths.length; ti++) {
      const absTg = path.join(ROOT, tgPaths[ti]);
      if (!fs.existsSync(absTg)) continue;
      const tg = JSON.parse(fs.readFileSync(absTg, 'utf8'));
      let changed = false;
      if (Array.isArray(tg.lessons)) {
        tg.lessons.forEach((tl, idx) => {
          const lid = tl.id || tl.lesson_id || (lessons[idx] && lessons[idx].id);
          if (lid && lessonRemaps[lid]) {
            const before = JSON.stringify(tl);
            tg.lessons[idx] = remapStringsDeep(tl, lessonRemaps[lid]);
            if (JSON.stringify(tg.lessons[idx]) !== before) {
              changed = true;
              if (ti === 0) unitTgRemapped++;
            }
          }
        });
      } else if (tg.lessons && typeof tg.lessons === 'object') {
        for (const [lid, tl] of Object.entries(tg.lessons)) {
          if (lessonRemaps[lid]) {
            const before = JSON.stringify(tl);
            tg.lessons[lid] = remapStringsDeep(tl, lessonRemaps[lid]);
            if (JSON.stringify(tg.lessons[lid]) !== before) {
              changed = true;
              if (ti === 0) unitTgRemapped++;
            }
          }
        }
      }
      if (APPLY && changed) {
        fs.writeFileSync(absTg, JSON.stringify(tg, null, 2) + '\n', 'utf8');
      }
    }
    summary.teacherGuidanceRemapped += unitTgRemapped;

    // Update source_tours & source_tours_specs
    const tourConfigs = [
      { rel: path.join('public', 'data', 'source_tours', `${unitId}.json`), isPublic: true },
      { rel: path.join('data', 'source_tours_specs', `${unitId}.json`), isPublic: false },
    ];
    for (const tc of tourConfigs) {
      const absTour = path.join(ROOT, tc.rel);
      if (!fs.existsSync(absTour)) continue;
      const tj = JSON.parse(fs.readFileSync(absTour, 'utf8'));
      const entries = Array.isArray(tj.tours)
        ? tj.tours.map((t, i) => [t.id || String(i), t])
        : Object.entries(tj.tours || tj);
      let changed = false;

      for (const [tk, tv] of entries) {
        if (!tv || typeof tv !== 'object') continue;
        const origIds = Array.isArray(tv.matchSourceIds)
          ? tv.matchSourceIds.slice()
          : tv.matchSourceId
            ? [tv.matchSourceId]
            : [];

        // Detect spoken tour text referencing old source letter before modifying IDs
        if (tc.isPublic) {
          const matchedShifted = origIds.find((id) => idShiftChanged.has(id));
          if (matchedShifted) {
            const speechStr = JSON.stringify(tv.beats || tv.narration || '');
            const letterMentions = speechStr.match(/\bSource\s+[A-E]\b/gi);
            if (letterMentions) {
              summary.spokenToursWithOldLetter.push({
                unit: unitId,
                tourKey: tk,
                oldId: matchedShifted,
                newId: globalIdRemap[matchedShifted] || matchedShifted,
                newLetter: idToNewLetter[matchedShifted],
                mentions: [...new Set(letterMentions)],
              });
            }
          }
        }

        // Update eyebrow if tour maps to a shifted source ID
        const shiftedId = origIds.find((id) => idShiftChanged.has(id));
        if (shiftedId && tv.eyebrow && idToNewLetter[shiftedId]) {
          const newL = idToNewLetter[shiftedId];
          const nextEyebrow = String(tv.eyebrow).replace(
            /\b((?:PRIMARY\s+)?SOURCE\s+)[A-E]\b/i,
            `$1${newL}`,
          );
          if (nextEyebrow !== tv.eyebrow) {
            tv.eyebrow = nextEyebrow;
            changed = true;
            if (tc.isPublic) summary.tourEyebrowsRemapped++;
          }
        }

        // Update matchSourceIds / matchSourceId
        if (Array.isArray(tv.matchSourceIds)) {
          const nextIds = tv.matchSourceIds.map((id) => globalIdRemap[id] || id);
          if (JSON.stringify(nextIds) !== JSON.stringify(tv.matchSourceIds)) {
            tv.matchSourceIds = nextIds;
            changed = true;
            if (tc.isPublic) summary.tourMatchIdsRemapped++;
          }
        }
        if (tv.matchSourceId && globalIdRemap[tv.matchSourceId]) {
          tv.matchSourceId = globalIdRemap[tv.matchSourceId];
          changed = true;
          if (tc.isPublic) summary.tourMatchIdsRemapped++;
        }
      }

      if (APPLY && changed) {
        fs.writeFileSync(absTour, JSON.stringify(tj, null, 2) + '\n', 'utf8');
      }
    }

    // Update master_rights_database.json entries for this unit
    if (mrd && mrd.units && mrd.units[unitId] && Array.isArray(mrd.units[unitId].sources)) {
      for (const sEntry of mrd.units[unitId].sources) {
        const acc = sEntry.accession_id;
        if (acc && globalIdRemap[acc]) {
          const newAcc = globalIdRemap[acc];
          const newL = idToNewLetter[acc];
          sEntry.accession_id = newAcc;
          if (sEntry.source_id && /^Source\s+[A-E]$/i.test(sEntry.source_id) && newL) {
            sEntry.source_id = `Source ${newL}`;
          }
          mrdChanged = true;
          mrdUpdatedEntries++;
          summary.mrdEntriesRemapped++;
        }
      }
    }

    // Write canonical JSON, audio manifests, and mirrors
    if (APPLY) {
      const toSave =
        rawDisk && rawDisk.data && !rawDisk.lessons ? { ...rawDisk, data: unitData } : unitData;
      fs.writeFileSync(unitJsonPath, JSON.stringify(toSave, null, 2) + '\n', 'utf8');
      if (srcHashes) fs.writeFileSync(srcHashesPath, JSON.stringify(srcHashes, null, 2) + '\n', 'utf8');
      if (srcTimings) fs.writeFileSync(srcTimingsPath, JSON.stringify(srcTimings, null, 2) + '\n', 'utf8');
      syncUnitMirrors(unitId, unitData);
    }

    summary.unitsProcessed++;
    summary.unitRemaps[unitId] = { lessonRemaps, globalIdRemap };

    console.log(
      `  ${unitId.padEnd(24)} lessonsReordered=${String(unitLessonsReordered).padEnd(2)} sourcesRelettered=${String(unitSourcesRelettered).padEnd(3)} audioSwaps=${String(unitAudioSwaps).padEnd(3)} ep2Untouched=${String(ep2FilesBefore.length).padEnd(2)} tgRemapped=${unitTgRemapped}`,
    );
  }

  if (APPLY && mrd && mrdChanged) {
    fs.writeFileSync(mrdPath, JSON.stringify(mrd, null, 2) + '\n', 'utf8');
  }

  console.log('\n=== Totals ===');
  console.log(`  Units processed:           ${summary.unitsProcessed}`);
  console.log(`  Lessons reordered:         ${summary.lessonsReordered}`);
  console.log(`  Sources re-lettered:       ${summary.sourcesRelettered}`);
  console.log(`  Audio files swapped:       ${summary.audioFilesSwapped}`);
  console.log(`  ep2 audio files untouched: ${summary.ep2AudioFilesUntouched}`);
  console.log(`  teacher_notes remapped:    ${summary.teacherNotesRemapped}`);
  console.log(`  teacher_guidance remapped: ${summary.teacherGuidanceRemapped}`);
  console.log(`  Tour matchIds remapped:    ${summary.tourMatchIdsRemapped}`);
  console.log(`  Tour eyebrows remapped:    ${summary.tourEyebrowsRemapped}`);
  console.log(`  Rights DB entries updated: ${summary.mrdEntriesRemapped}`);
  console.log(`  Spoken tours w/ old ltr:   ${summary.spokenToursWithOldLetter.length}`);
  for (const st of summary.spokenToursWithOldLetter) {
    console.log(
      `    - [${st.unit}] ${st.tourKey}: ${st.oldId} -> ${st.newId} (now Source ${st.newLetter}, spoken mentions: ${st.mentions.join(', ')})`,
    );
  }

  const outArg = process.argv.find((a) => a.startsWith('--dump-map='));
  if (outArg) {
    const outPath = outArg.slice('--dump-map='.length);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');
    console.log(`\nWrote remap summary to ${outPath}`);
  }
}

main();
