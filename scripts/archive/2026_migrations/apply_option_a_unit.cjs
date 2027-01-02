/**
 * scripts/apply_option_a_unit.cjs
 *
 * Deterministic Option A (0-2 true-stage sources per stage + Story Bridges) applier ($0.00 TTS).
 * Usage: node scripts/apply_option_a_unit.cjs <plan.json>
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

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

function syncUnitMirrors(unitId, canonicalPayload) {
  for (const rel of [path.join('units', unitId, 'data.js'), path.join('public', 'units', unitId, 'data.js')]) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const raw = fs.readFileSync(abs, 'utf8');
    const { firstBrace, closeBrace } = findTopLevelObjectBounds(raw);
    const nextJs = raw.slice(0, firstBrace) + JSON.stringify(canonicalPayload, null, 2) + raw.slice(closeBrace + 1);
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
    const nextObj = prev && prev.data && !prev.lessons ? { ...prev, data: canonicalPayload } : canonicalPayload;
    fs.writeFileSync(abs, JSON.stringify(nextObj) + '\n', 'utf8');
  }
}

function remapSourceLettersInText(str, oldToNew) {
  if (!str || typeof str !== 'string') return str;
  return str.replace(/\b(Source|Map|Diagram)\s+([A-E])\b/g, (full, prefix, ltr) => {
    const mapped = oldToNew[ltr.toUpperCase()];
    return mapped ? `${prefix} ${mapped}` : full;
  });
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

function detectLessonLetterLock(unitId, lesson, sourceIdsInLesson) {
  const reasons = [];
  if (lesson.exam_practice && /\bSource\s+[A-E]\b/i.test(JSON.stringify(lesson.exam_practice))) {
    reasons.push('exam_practice references Source A-E');
  }
  if (lesson.workbook_recto && /\bSource\s+[A-E]\b/i.test(JSON.stringify(lesson.workbook_recto))) {
    reasons.push('workbook_recto references Source A-E');
  }
  const wbPath = path.join(ROOT, 'units', unitId, 'pupil_workbook.html');
  if (fs.existsSync(wbPath)) {
    const wbHtml = fs.readFileSync(wbPath, 'utf8');
    if (/\bSource\s+[A-E]\b/.test(wbHtml)) {
      // Only lock if lesson title/id or source quotes appear alongside Source A-E in workbook
      const lTitleShort = String(lesson.title || '').replace(/^[^:]+:\s*/, '').slice(0, 24);
      if (lTitleShort && wbHtml.includes(lTitleShort)) {
        const idx = wbHtml.indexOf(lTitleShort);
        const windowSlice = wbHtml.slice(Math.max(0, idx - 300), Math.min(wbHtml.length, idx + 4500));
        if (/\bSource\s+[A-E]\b/.test(windowSlice)) {
          reasons.push('pupil_workbook.html section references Source A-E');
        }
      }
    }
  }
  const tourPath = path.join(ROOT, 'public', 'data', 'source_tours', `${unitId}.json`);
  if (fs.existsSync(tourPath)) {
    const tj = JSON.parse(fs.readFileSync(tourPath, 'utf8'));
    const tours = tj.tours || tj;
    for (const [tk, tv] of Object.entries(tours)) {
      const mIds = tv.matchSourceIds || (tv.matchSourceId ? [tv.matchSourceId] : []);
      const matchesLesson = mIds.some((id) => sourceIdsInLesson.has(id));
      if (matchesLesson && /\bSource\s+[A-E]\b/i.test(JSON.stringify(tv.beats || tv.narration || ''))) {
        reasons.push(`spoken Source Tour ${tk} mentions Source A-E`);
      }
    }
  }
  return reasons;
}

function main() {
  const planPath = process.argv[2];
  if (!planPath) {
    console.error('Usage: node scripts/apply_option_a_unit.cjs <plan.json>');
    process.exit(1);
  }
  const plan = JSON.parse(fs.readFileSync(path.resolve(planPath), 'utf8'));
  const unitId = plan.unit_id;
  if (!unitId) throw new Error('plan.unit_id is required');

  const unitJsonPath = path.join(DATA_DIR, `${unitId}.json`);
  const rawDisk = JSON.parse(fs.readFileSync(unitJsonPath, 'utf8'));
  const unitData = rawDisk && rawDisk.data && !rawDisk.lessons ? rawDisk.data : rawDisk;

  // Backup canonical JSON pre-Option A (first time only so pre-relay state is preserved)
  const backupDir = path.join(ROOT, 'temp_backups', 'option_a_pre');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `${unitId}.json`);
  if (!fs.existsSync(backupPath)) {
    fs.copyFileSync(unitJsonPath, backupPath);
  }

  // Snapshot narrative blocks for strict $0.00 prose lock
  const origProse = unitData.lessons.map((l) =>
    (l.narrative_blocks || []).map((b) => ({
      text: b.text || '',
      content: b.content || '',
      title: b.title || '',
    })),
  );

  const srcAudioDir = path.join(ROOT, 'public', 'audio', 'sources', unitId);
  const srcHashesPath = path.join(srcAudioDir, 'audio_hashes.json');
  const srcTimingsPath = path.join(srcAudioDir, 'timings.json');
  const srcHashes = fs.existsSync(srcHashesPath) ? JSON.parse(fs.readFileSync(srcHashesPath, 'utf8')) : null;
  const srcTimings = fs.existsSync(srcTimingsPath) ? JSON.parse(fs.readFileSync(srcTimingsPath, 'utf8')) : null;
  const hashClips = srcHashes ? srcHashes.clips || srcHashes : null;

  const tourPaths = [
    path.join(ROOT, 'public', 'data', 'source_tours', `${unitId}.json`),
    path.join(ROOT, 'data', 'source_tours_specs', `${unitId}.json`),
  ].filter((p) => fs.existsSync(p));
  const tourJsons = tourPaths.map((p) => ({ p, data: JSON.parse(fs.readFileSync(p, 'utf8')) }));

  const lessonRemaps = {};
  const globalIdRemap = {};
  let totalSourcesUpdated = 0;
  let totalPairedStages = 0;
  let totalAudioSwaps = 0;

  for (const lPlan of plan.lessons || []) {
    const lesson = unitData.lessons.find((l) => l.id === lPlan.lesson_id);
    if (!lesson) throw new Error(`Lesson not found in ${unitId}: ${lPlan.lesson_id}`);

    const oldSources = lesson.sources || [];
    const N = oldSources.length;
    const B = (lesson.narrative_blocks || []).length;
    if (!Array.isArray(lPlan.sources) || lPlan.sources.length !== N) {
      throw new Error(`${lesson.id}: plan sources count (${lPlan.sources && lPlan.sources.length}) !== lesson.sources (${N})`);
    }

    const seenOld = new Set();
    const stageCounts = {};
    for (const sp of lPlan.sources) {
      if (sp.old_index < 0 || sp.old_index >= N || seenOld.has(sp.old_index)) {
        throw new Error(`${lesson.id}: invalid/duplicate old_index ${sp.old_index}`);
      }
      seenOld.add(sp.old_index);
      if (!Number.isInteger(sp.target_stage) || sp.target_stage < 1 || sp.target_stage > B) {
        throw new Error(`${lesson.id}: invalid target_stage ${sp.target_stage} (must be 1..${B})`);
      }
      stageCounts[sp.target_stage] = (stageCounts[sp.target_stage] || 0) + 1;
      if (stageCounts[sp.target_stage] > 2) {
        throw new Error(`${lesson.id}: Stage ${sp.target_stage} has > 2 sources (${stageCounts[sp.target_stage]})`);
      }
    }

    // Sort stably by target_stage ascending, then original old_index ascending
    const sortedPlan = lPlan.sources.slice().sort((a, b) => {
      if (a.target_stage !== b.target_stage) return a.target_stage - b.target_stage;
      return a.old_index - b.old_index;
    });
    const perm = sortedPlan.map((sp) => sp.old_index);
    const isIdentity = perm.every((v, idx) => v === idx);

    const oldIdsSet = new Set(oldSources.map((s) => s.id).filter(Boolean));
    const lockReasons = detectLessonLetterLock(unitId, lesson, oldIdsSet);
    if (!isIdentity && lockReasons.length > 0 && !lPlan.allow_locked_reorder) {
      throw new Error(
        `LETTER LOCK triggered on ${unitId}/${lesson.id} (${lockReasons.join('; ')}). Keep target_stage monotonically non-decreasing without reordering letters!`,
      );
    }

    const oldToNew = {};
    perm.forEach((oldIdx, newIdx) => {
      const oldLetter = String(oldSources[oldIdx].letter || String.fromCharCode(65 + oldIdx))
        .trim()
        .toUpperCase();
      const posLetter = String.fromCharCode(65 + oldIdx);
      const newLetter = String.fromCharCode(65 + newIdx);
      oldToNew[oldLetter] = newLetter;
      if (!oldToNew[posLetter]) oldToNew[posLetter] = newLetter;
    });
    lessonRemaps[lesson.id] = oldToNew;

    // Atomic audio swap if non-identity permutation
    const oldBuffers = {};
    const oldHashMap = {};
    const oldTimingMap = {};
    const oldBasenames = {};
    const oldKeysToDelete = new Set();

    if (!isIdentity && fs.existsSync(srcAudioDir)) {
      oldSources.forEach((oldSrc, idx) => {
        if (!oldSrc.studio_audio) return;
        const base = path.basename(oldSrc.studio_audio);
        const key = base.replace(/\.mp3$/i, '');
        const fp = path.join(srcAudioDir, base);
        if (fs.existsSync(fp)) {
          oldBuffers[idx] = fs.readFileSync(fp);
          oldBasenames[idx] = base;
          if (hashClips && hashClips[key] !== undefined) oldHashMap[idx] = JSON.parse(JSON.stringify(hashClips[key]));
          if (srcTimings && srcTimings[key] !== undefined) oldTimingMap[idx] = JSON.parse(JSON.stringify(srcTimings[key]));
          oldKeysToDelete.add(key);
        }
      });

      // Remove old MP3s before writing new ones cleanly
      for (const idx of Object.keys(oldBasenames)) {
        const oldFp = path.join(srcAudioDir, oldBasenames[idx]);
        if (fs.existsSync(oldFp)) fs.unlinkSync(oldFp);
      }
      for (const ok of oldKeysToDelete) {
        if (hashClips) delete hashClips[ok];
        if (srcTimings) delete srcTimings[ok];
      }
    }

    const newAudioUrls = {};
    if (!isIdentity && fs.existsSync(srcAudioDir)) {
      // Determine stable prefix pattern from existing files or lesson.id
      const sampleBase = Object.values(oldBasenames)[0] || `${lesson.id}_sA.mp3`;
      const prefix = sampleBase.replace(/_s(?:[A-E0-9]+|OF|SOURCE[A-E])\.mp3$/i, '');
      perm.forEach((oldIdx, newIdx) => {
        const newLetter = String.fromCharCode(65 + newIdx);
        if (!oldBuffers[oldIdx]) return;
        const newBase = `${prefix}_s${newLetter}.mp3`;
        const newKey = newBase.replace(/\.mp3$/i, '');
        fs.writeFileSync(path.join(srcAudioDir, newBase), oldBuffers[oldIdx]);
        newAudioUrls[newIdx] = `/audio/sources/${unitId}/${newBase}`;
        if (hashClips && oldHashMap[oldIdx] !== undefined) hashClips[newKey] = oldHashMap[oldIdx];
        if (srcTimings && oldTimingMap[oldIdx] !== undefined) srcTimings[newKey] = oldTimingMap[oldIdx];
        if (oldIdx !== newIdx) totalAudioSwaps++;
      });
    }

    // Build updated lesson.sources
    const newSources = sortedPlan.map((sp, newIdx) => {
      const oldIdx = sp.old_index;
      const oldSrc = oldSources[oldIdx];
      const src = JSON.parse(JSON.stringify(oldSrc));
      const newLetter = String.fromCharCode(65 + newIdx);
      const newLower = newLetter.toLowerCase();
      const oldId = src.id || '';

      if (src.id && /(_src_|_source_|_s)[a-e]$/i.test(src.id)) {
        src.id = String(src.id).replace(/(_src_|_source_|_s)[a-e]$/i, `$1${newLower}`);
      } else if (src.id && new RegExp(`_${String.fromCharCode(97 + oldIdx)}$`).test(src.id)) {
        src.id = String(src.id).replace(/_[a-e]$/, `_${newLower}`);
      }
      if (oldId && src.id && oldId !== src.id) {
        globalIdRemap[oldId] = src.id;
      }

      if (src.letter !== undefined) src.letter = newLetter;
      if (src.source_letter !== undefined) src.source_letter = newLetter;
      if (src.shelfmark) src.shelfmark = String(src.shelfmark).replace(/\bSOURCE\s+[A-E]\b/i, `SOURCE ${newLetter}`);
      if (src.title) {
        src.title = String(src.title).replace(/^((?:Source|Map|Diagram)\s+)[A-E]\b/i, `$1${newLetter}`);
      }

      if (src.src && !src.image) src.image = src.src;
      if (src.image && !src.src) src.src = src.image;
      if (src.image && src.src && src.src !== src.image) src.src = src.image;

      if (!isIdentity) {
        if (newAudioUrls[newIdx]) {
          src.studio_audio = newAudioUrls[newIdx];
        } else if (src.studio_audio) {
          src.studio_audio = String(src.studio_audio).replace(/_s(?:[A-E0-9]+|OF|SOURCE[A-E])\.mp3$/i, `_s${newLetter}.mp3`);
        }
        if (src.caption) src.caption = remapSourceLettersInText(src.caption, oldToNew);
        if (src.question) src.question = remapSourceLettersInText(src.question, oldToNew);
        if (src.model_answer) src.model_answer = remapSourceLettersInText(src.model_answer, oldToNew);
        if (src.source_context) src.source_context = remapSourceLettersInText(src.source_context, oldToNew);
        if (src.context) src.context = remapSourceLettersInText(src.context, oldToNew);
        if (src.teacher_notes) src.teacher_notes = remapStringsDeep(src.teacher_notes, oldToNew);
      }

      src.target_stage = sp.target_stage;
      src.evidential_move = String(sp.evidential_move || '').trim();
      src.story_bridge = String(sp.story_bridge || '').trim();
      totalSourcesUpdated++;
      return src;
    });

    lesson.sources = newSources;

    if (!isIdentity && lesson.teacher_notes) {
      lesson.teacher_notes = remapStringsDeep(lesson.teacher_notes, oldToNew);
    }

    // Update blocks: preserve root vs embedded schema
    const hasEmbeddedSources = lesson.narrative_blocks.some((b) => Array.isArray(b.sources) || Boolean(b.source));
    const pairBridges = lPlan.pair_bridges || {};

    lesson.narrative_blocks.forEach((b, bi) => {
      const stageNum = bi + 1;
      const stageMatched = newSources.filter((s) => s.target_stage === stageNum);
      if (hasEmbeddedSources) {
        b.sources = stageMatched.map((s) => JSON.parse(JSON.stringify(s)));
        delete b.source;
      }
      if (stageMatched.length === 2) {
        const cue = pairBridges[String(stageNum)] || pairBridges[stageNum];
        if (!cue || !String(cue).trim()) {
          throw new Error(`${lesson.id} Stage ${stageNum} has 2 sources but plan.pair_bridges['${stageNum}'] is missing`);
        }
        b.pair_bridge = String(cue).trim();
        totalPairedStages++;
      } else {
        delete b.pair_bridge;
      }
    });
  }

  // Remap tour matchSourceIds if any source IDs changed
  if (Object.keys(globalIdRemap).length > 0) {
    for (const tj of tourJsons) {
      const mapObj = tj.data.tours || tj.data;
      Object.values(mapObj).forEach((t) => {
        if (!t || typeof t !== 'object') return;
        if (Array.isArray(t.matchSourceIds)) {
          t.matchSourceIds = t.matchSourceIds.map((id) => globalIdRemap[id] || id);
        }
        if (t.matchSourceId && globalIdRemap[t.matchSourceId]) {
          t.matchSourceId = globalIdRemap[t.matchSourceId];
        }
      });
      fs.writeFileSync(tj.p, JSON.stringify(tj.data, null, 2) + '\n', 'utf8');
    }
  }

  // Assert prose lock cleanly before writing
  unitData.lessons.forEach((l, li) => {
    (l.narrative_blocks || []).forEach((b, bi) => {
      const orig = origProse[li][bi];
      if ((b.text || '') !== orig.text || (b.content || '') !== orig.content || (b.title || '') !== orig.title) {
        throw new Error(`PROSE LOCK VIOLATION in ${unitId} L${li + 1} B${bi + 1}`);
      }
    });
  });

  // Save canonical JSON + audio manifests + teacher guidance + mirrors
  const toSave = rawDisk && rawDisk.data && !rawDisk.lessons ? { ...rawDisk, data: unitData } : unitData;
  fs.writeFileSync(unitJsonPath, JSON.stringify(toSave, null, 2) + '\n', 'utf8');
  if (srcHashes) fs.writeFileSync(srcHashesPath, JSON.stringify(srcHashes, null, 2) + '\n', 'utf8');
  if (srcTimings) fs.writeFileSync(srcTimingsPath, JSON.stringify(srcTimings, null, 2) + '\n', 'utf8');

  const tgRel = path.join('data', 'teacher_guidance', `${unitId}.json`);
  const tgPubRel = path.join('public', 'data', 'teacher_guidance', `${unitId}.json`);
  if (fs.existsSync(path.join(ROOT, tgRel))) {
    const tg = JSON.parse(fs.readFileSync(path.join(ROOT, tgRel), 'utf8'));
    if (Array.isArray(tg.lessons)) {
      tg.lessons.forEach((tl, idx) => {
        const lid = tl.id || (unitData.lessons[idx] && unitData.lessons[idx].id);
        if (lid && lessonRemaps[lid]) tg.lessons[idx] = remapStringsDeep(tl, lessonRemaps[lid]);
      });
      fs.writeFileSync(path.join(ROOT, tgRel), JSON.stringify(tg, null, 2) + '\n', 'utf8');
      if (fs.existsSync(path.join(ROOT, tgPubRel))) {
        fs.writeFileSync(path.join(ROOT, tgPubRel), JSON.stringify(tg, null, 2) + '\n', 'utf8');
      }
    }
  }

  syncUnitMirrors(unitId, unitData);
  console.log(
    `OK [${unitId}]: ${totalSourcesUpdated} sources bridged, ${totalPairedStages} paired stages, ${totalAudioSwaps} audio clips swapped ($0.00 TTS lock intact).`,
  );
}

main();
