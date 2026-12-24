#!/usr/bin/env node
/**
 * Single Cold-Open Blurb Engine (`scripts/cold_open_engine.cjs`)
 *
 * Canonical CLI, Auditor, Prompt Exporter, Patch Validator, Mirror Sync, and
 * Edge Neural Audio Sync Engine for Lesson Cold-Open Ledes (`lesson.prologue`).
 *
 * Usage:
 *   node scripts/cold_open_engine.cjs --audit [--strict] [--check-audio] [unit_id]
 *   node scripts/cold_open_engine.cjs --export-prompts <outDir>
 *   node scripts/cold_open_engine.cjs --validate-patch <patchFile.json>
 *   node scripts/cold_open_engine.cjs --apply <patchFile.json>
 *   node scripts/cold_open_engine.cjs --apply-dir <patchDir>
 *   node scripts/cold_open_engine.cjs --sync-edge-audio [unit_id]
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const FROZEN_UNITS = new Set();

const KS3_UNITS = new Set([
  'australia',
  'cold_war',
  'first_british_empire',
  'great_war',
  'great_war_part2',
  'industrialisation_and_empire',
  'medieval_england',
  'monarchy_religion_power',
  'post_war_britain',
  'second_british_empire',
  'the_shoah',
  'us_civil_rights',
  'water_and_sanitation',
]);

const WAVES = {
  wave_1: ['edexcel_medicine', 'weimar_nazi_germany', 'usa', 'eee'],
  wave_2: [
    'water_and_sanitation',
    'the_shoah',
    'great_war',
    'second_british_empire',
    'russia_soviet_union',
    'maos_china',
  ],
  wave_3: [
    'australia',
    'cold_war',
    'first_british_empire',
    'industrialisation_and_empire',
    'medieval_england',
    'post_war_britain',
    'cme_new',
    'ks2_ancient_egypt',
    'ks2_anglo_saxons_vikings',
    'ks2_romans',
    'ks2_stone_to_iron_age',
    'ks2_ww2',
  ],
  wave_4: [
    'american_west',
    'spain_new_world',
    'british_america',
    'anglo_saxon_norman',
    'crime_punishment',
    'gcse_cold_war',
    'henry_viii_ministers',
    'migrants_britain',
    'richard_and_john',
    'warfare_british_society',
  ],
  wave_5: [
    'aqa_america_opportunity',
    'aqa_cold_war',
    'aqa_conflict_asia',
    'aqa_conflict_interwar',
    'aqa_conflict_ww1',
    'aqa_elizabethan_england',
  ],
  wave_6: [
    'aqa_germany',
    'aqa_health_people',
    'aqa_migration_empires',
    'aqa_norman_england',
    'aqa_power_people',
    'ocr_alexander',
    'ocr_cleopatra',
    'ocr_foundations_of_rome',
    'ocr_persian_empire',
  ],
};

const BANNED_AI_CLICHES_RE =
  /\b(illuminates?|pivotal|tapestry|landscape|delves?|holistic|testament to|beacon of|watershed moment|mosaic of|kaleidoscope|linchpin)\b/i;

function sha256(str) {
  return crypto.createHash('sha256').update(String(str), 'utf8').digest('hex').slice(0, 16);
}

function getKeyStage(unitId) {
  if (unitId.startsWith('ks2_')) return 'KS2';
  if (KS3_UNITS.has(unitId)) return 'KS3';
  return 'GCSE';
}

function getBounds(ks) {
  if (ks === 'KS2') return { minWords: 20, maxWords: 48, maxSentences: 2 };
  return { minWords: 24, maxWords: 50, maxSentences: 2 };
}

function stripHtml(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(str) {
  const clean = stripHtml(str);
  return clean ? clean.split(/\s+/).filter(Boolean).length : 0;
}

function countSentences(str) {
  let clean = stripHtml(str);
  if (!clean) return 0;

  // Mask common abbreviations and initials so they do not trigger false sentence breaks
  clean = clean
    .replace(/\b(Mr|Mrs|Ms|Dr|Prof|Sir|St|Rev|Gen|Col|Lt|Sgt|Capt|Gov|Pres|vs|v|etc|approx|ca|c|No|Fig|Vol|pp|p)\./gi, '$1<DOT>')
    .replace(/\b(U\.S\.|U\.K\.|A\.D\.|B\.C\.|B\.C\.E\.|C\.E\.)/gi, (m) => m.replace(/\./g, '<DOT>'))
    .replace(/\b([A-Z])\.(?=\s+[A-Z])/g, '$1<DOT>')
    .replace(/\.{3,}|…/g, '<ELLIPSIS>');

  const parts = clean
    .split(/(?<=[.!?])(?:["'”’)\]]*)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.length;
}

function normCompare(str) {
  return stripHtml(str)
    .toLowerCase()
    .replace(/^enquiry\s+\d+\s*(?:\([^)]*\))?\s*[:\-–—]?\s*/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function discoverUnitFiles(singleUnitId = null) {
  const files = fs
    .readdirSync(DATA_DIR)
    .filter(
      (f) =>
        f.endsWith('.json') &&
        !f.endsWith('_spec.json') &&
        !f.includes('manifest') &&
        !f.includes('patch') &&
        !f.includes('backup') &&
        !f.includes('models') &&
        f !== 'first_fleet.json',
    )
    .sort();

  const out = [];
  for (const f of files) {
    const unitId = f.replace(/\.json$/, '');
    if (singleUnitId && unitId !== singleUnitId) continue;
    const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
    const unitData = raw && raw.data && !raw.lessons ? raw.data : raw;
    if (!unitData || !Array.isArray(unitData.lessons) || unitData.lessons.length === 0) continue;
    if (!unitData.lessons[0] || !unitData.lessons[0].title) continue;
    out.push({ unitId, filePath: path.join(DATA_DIR, f), raw, unitData });
  }
  return out;
}

function validateColdOpenText(text, unitId, lesson, { checkCliches = false } = {}) {
  const ks = getKeyStage(unitId);
  const { minWords, maxWords, maxSentences } = getBounds(ks);
  const errors = [];
  const trimmed = String(text || '').trim();

  if (!trimmed) {
    errors.push('missing prologue text');
    return errors;
  }

  const wc = wordCount(trimmed);
  const sc = countSentences(trimmed);

  if (wc < minWords) errors.push(`too short (${wc}w < ${minWords}w)`);
  if (wc > maxWords) errors.push(`too long (${wc}w > ${maxWords}w)`);
  if (sc > maxSentences) errors.push(`too many sentences (${sc}s > ${maxSentences}s)`);
  if (/\?\s*$/.test(trimmed)) errors.push('ends with a question mark');
  if (/^Enquiry\s+\d+/i.test(trimmed)) errors.push('title-clone Enquiry prefix');

  const nText = normCompare(trimmed);
  const nTitle = normCompare(lesson?.title || '');
  const nEnq = normCompare(lesson?.enquiry_question || lesson?.enquiry || lesson?.subtitle || '');
  if (nText && (nText === nTitle || nText === nEnq)) {
    errors.push('duplicates lesson title or enquiry question');
  }

  if (checkCliches && BANNED_AI_CLICHES_RE.test(trimmed)) {
    const m = trimmed.match(BANNED_AI_CLICHES_RE);
    errors.push(`banned AI cliché ("${m[0]}")`);
  }

  return errors;
}

function auditUnit(unitId, unitData, { checkAudio = false, strict = false } = {}) {
  const issues = [];
  for (const lesson of unitData.lessons) {
    const errs = [];
    const hasHook = Boolean(lesson.hook_text && String(lesson.hook_text).trim());
    const hasBlurb = Boolean(lesson.blurb && String(lesson.blurb).trim());
    if (hasHook || hasBlurb) {
      errs.push(`legacy alias present (${hasHook ? 'hook_text' : 'blurb'}) instead of canonical prologue`);
    }

    const text = String(lesson.prologue || lesson.hook_text || lesson.blurb || '').trim();
    errs.push(...validateColdOpenText(text, unitId, lesson, { checkCliches: false }));

    if (checkAudio) {
      const expectedRel = `/audio/lessons/${unitId}/${lesson.id}_prologue.mp3`;
      const actualRel = String(lesson.prologue_audio || '').trim();
      if (!actualRel) {
        errs.push('missing lesson.prologue_audio');
      } else {
        const diskPath = path.join(ROOT, 'public', actualRel.replace(/^\/+/, ''));
        if (!fs.existsSync(diskPath) || fs.statSync(diskPath).size < 1800) {
          errs.push(`missing or corrupt audio file (${actualRel})`);
        }
      }
      if (actualRel && actualRel !== expectedRel && !fs.existsSync(path.join(ROOT, 'public', actualRel.replace(/^\/+/, '')))) {
        errs.push(`broken prologue_audio pointer (${actualRel})`);
      }
    }

    if (errs.length > 0) {
      issues.push({ unitId, lessonId: lesson.id, title: lesson.title, errors: errs });
    }
  }
  return issues;
}

function cmdAudit(args) {
  const strict = args.includes('--strict');
  const checkAudio = args.includes('--check-audio');
  const targetUnit = args.find((a) => !a.startsWith('-')) || null;

  if (targetUnit && FROZEN_UNITS.has(targetUnit)) {
    console.log(`❄️ SKIPPED (FROZEN): ${targetUnit} is an active classroom desk-copy freeze.`);
    return 0;
  }

  const units = discoverUnitFiles(targetUnit);
  if (targetUnit && units.length === 0) {
    console.error(`❌ Unit not found: ${targetUnit}`);
    return 1;
  }

  let totalLessons = 0;
  let totalFailures = 0;
  let skippedFrozen = 0;
  const allIssues = [];

  for (const { unitId, unitData } of units) {
    if (FROZEN_UNITS.has(unitId)) {
      console.log(`❄️ SKIPPED (FROZEN): ${unitId}`);
      skippedFrozen++;
      continue;
    }
    totalLessons += unitData.lessons.length;
    const issues = auditUnit(unitId, unitData, { checkAudio, strict });
    if (issues.length > 0) {
      totalFailures += issues.length;
      allIssues.push(...issues);
    }
  }

  const passedLessons = totalLessons - totalFailures;
  console.log('======================================================================');
  console.log('🎬 COLD-OPEN BLURB ENGINE AUDIT');
  console.log('======================================================================');
  console.log(`Unfrozen units checked: ${units.length - skippedFrozen} | Frozen skipped: ${skippedFrozen}`);
  console.log(`Lessons passing: ${passedLessons} / ${totalLessons} (${totalFailures} issue(s))`);

  if (allIssues.length > 0) {
    console.log('\n⚠️ Violations:');
    for (const iss of allIssues.slice(0, 60)) {
      console.log(`  [${iss.unitId}] ${iss.lessonId}: ${iss.errors.join('; ')}`);
    }
    if (allIssues.length > 60) {
      console.log(`  ... and ${allIssues.length - 60} more.`);
    }
    return strict ? 1 : 0;
  }

  console.log('✅ 100% Cold-Open compliance across all checked unfrozen units.');
  return 0;
}

function cmdExportPrompts(args) {
  const outDir = args.find((a) => !a.startsWith('-')) || path.join(ROOT, 'temp_backups', 'cold_open_prompts');
  fs.mkdirSync(outDir, { recursive: true });

  const unitsById = new Map(discoverUnitFiles().map((u) => [u.unitId, u]));
  const waveMap = new Map();
  for (const [wName, ids] of Object.entries(WAVES)) {
    for (const id of ids) waveMap.set(id, wName);
  }

  const promptsByWave = {
    wave_1: [],
    wave_2: [],
    wave_3: [],
    wave_4: [],
    wave_5: [],
    wave_6: [],
  };
  const aliasOnlyUnits = [];

  for (const [unitId, { unitData }] of unitsById.entries()) {
    if (FROZEN_UNITS.has(unitId)) continue;
    const ks = getKeyStage(unitId);
    const wave = waveMap.get(unitId) || 'wave_3';
    let needsAuthoringCount = 0;
    let needsAliasOnlyCount = 0;

    for (const lesson of unitData.lessons) {
      const rawText = String(lesson.prologue || lesson.hook_text || lesson.blurb || '').trim();
      const errs = validateColdOpenText(rawText, unitId, lesson, { checkCliches: false });
      const hasLegacyAlias = Boolean((lesson.hook_text && String(lesson.hook_text).trim()) || (lesson.blurb && String(lesson.blurb).trim()));

      if (errs.length > 0) {
        needsAuthoringCount++;
        const b1 = lesson.narrative_blocks && lesson.narrative_blocks[0];
        const b2 = lesson.narrative_blocks && lesson.narrative_blocks[1];
        const b1Words = stripHtml(b1?.text || '').split(/\s+/).slice(0, 95).join(' ');
        const b2Words = stripHtml(b2?.text || '').split(/\s+/).slice(0, 45).join(' ');

        promptsByWave[wave].push({
          unitId,
          ks,
          lessonId: lesson.id,
          title: lesson.title,
          enquiry_question: stripHtml(lesson.enquiry_question || lesson.enquiry || lesson.subtitle || ''),
          issues: errs,
          current_prologue: rawText,
          block1_heading: b1?.heading || b1?.title || '',
          block1_preview: b1Words,
          block2_heading: b2?.heading || b2?.title || '',
          block2_preview: b2Words,
        });
      } else if (hasLegacyAlias) {
        needsAliasOnlyCount++;
      }
    }

    if (needsAliasOnlyCount > 0 && needsAuthoringCount === 0) {
      aliasOnlyUnits.push({ unitId, count: needsAliasOnlyCount });
    }
  }

  for (const [wName, items] of Object.entries(promptsByWave)) {
    const outPath = path.join(outDir, `${wName}.json`);
    fs.writeFileSync(outPath, JSON.stringify({ wave: wName, count: items.length, items }, null, 2) + '\n', 'utf8');
    console.log(`📝 Wrote ${wName}.json (${items.length} lessons)`);
  }

  console.log('🔄 Alias-only clean units (migrated automatically on --apply):', aliasOnlyUnits);
  return 0;
}

function validatePatchFile(patchPath) {
  if (!fs.existsSync(patchPath)) {
    console.error(`❌ Patch file not found: ${patchPath}`);
    return { ok: false, errors: ['file not found'], patch: null };
  }
  const patch = JSON.parse(fs.readFileSync(patchPath, 'utf8'));
  const unitsById = new Map(discoverUnitFiles().map((u) => [u.unitId, u]));
  const errors = [];
  let checked = 0;

  for (const [unitId, lessonsMap] of Object.entries(patch)) {
    if (FROZEN_UNITS.has(unitId)) {
      errors.push(`[${unitId}] FROZEN unit cannot be patched`);
      continue;
    }
    const unitEntry = unitsById.get(unitId);
    if (!unitEntry) {
      errors.push(`[${unitId}] Unknown unitId`);
      continue;
    }
    const lessonById = new Map(unitEntry.unitData.lessons.map((l) => [l.id, l]));
    for (const [lessonId, newText] of Object.entries(lessonsMap || {})) {
      const lesson = lessonById.get(lessonId);
      if (!lesson) {
        errors.push(`[${unitId}] Unknown lessonId "${lessonId}"`);
        continue;
      }
      checked++;
      const errs = validateColdOpenText(newText, unitId, lesson, { checkCliches: true });
      if (errs.length > 0) {
        errors.push(`[${unitId}] ${lessonId}: ${errs.join('; ')}`);
      }
    }
  }

  return { ok: errors.length === 0, errors, patch, checked };
}

function cmdValidatePatch(args) {
  const patchPath = args.find((a) => !a.startsWith('-'));
  if (!patchPath) {
    console.error('❌ Provide a patch JSON path.');
    return 1;
  }
  const res = validatePatchFile(path.resolve(patchPath));
  if (!res.ok) {
    console.error(`❌ Patch validation FAILED (${res.errors.length} error(s) across ${res.checked} lessons):`);
    for (const e of res.errors.slice(0, 50)) console.error('  ' + e);
    return 1;
  }
  console.log(`✅ Patch validated cleanly (${res.checked} lessons, 0 violations).`);
  return 0;
}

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
  if (firstBrace === -1) return null;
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
  return null;
}

function writeUnitMirrors(unitId, fullRawJson, unitPayload) {
  const outRootObj = fullRawJson && fullRawJson.data && !fullRawJson.lessons
    ? { ...fullRawJson, data: unitPayload }
    : unitPayload;
  const jsonStr = JSON.stringify(outRootObj, null, 2) + '\n';

  const targets = [
    path.join(ROOT, 'data', `${unitId}.json`),
    path.join(ROOT, 'public', 'data', `${unitId}.json`),
  ];

  let changed = false;
  for (const targetPath of targets) {
    if (!fs.existsSync(path.dirname(targetPath))) continue;
    if (targetPath.includes(`${path.sep}public${path.sep}data${path.sep}`) && !fs.existsSync(targetPath)) {
      // Only write public/data/<unit>.json if it already exists or data dir has mirrors
    }
    if (!fs.existsSync(targetPath) || fs.readFileSync(targetPath, 'utf8') !== jsonStr) {
      fs.writeFileSync(targetPath, jsonStr, 'utf8');
      changed = true;
    }
  }

  for (const legacyJson of [
    path.join(ROOT, 'public', 'units', unitId, 'data.json'),
    path.join(ROOT, 'units', unitId, 'assets', 'data.json'),
  ]) {
    if (!fs.existsSync(legacyJson)) continue;
    try {
      const prev = JSON.parse(fs.readFileSync(legacyJson, 'utf8'));
      if (Array.isArray((prev.data || prev).lessons)) {
        const nextLegacy = prev && prev.data && !prev.lessons
          ? { ...prev, data: unitPayload }
          : unitPayload;
        const nextStr = JSON.stringify(nextLegacy, null, 2) + '\n';
        if (fs.readFileSync(legacyJson, 'utf8') !== nextStr) {
          fs.writeFileSync(legacyJson, nextStr, 'utf8');
          changed = true;
        }
      }
    } catch (_) {}
  }

  for (const baseDir of [path.join(ROOT, 'units', unitId), path.join(ROOT, 'public', 'units', unitId)]) {
    const dataJsPath = path.join(baseDir, 'data.js');
    if (!fs.existsSync(dataJsPath)) continue;
    const rawJs = fs.readFileSync(dataJsPath, 'utf8');
    const bounds = findTopLevelObjectBounds(rawJs);
    if (!bounds) {
      throw new Error(`Could not locate top-level object bounds in ${dataJsPath}`);
    }
    const existingObjText = rawJs.slice(bounds.firstBrace, bounds.closeBrace + 1);
    const hasDataWrapper = /^\{\s*"data"\s*:/.test(existingObjText);
    const replacementObj = hasDataWrapper ? outRootObj : unitPayload;
    const nextJs =
      rawJs.slice(0, bounds.firstBrace) +
      JSON.stringify(replacementObj, null, 2) +
      rawJs.slice(bounds.closeBrace + 1);
    if (rawJs !== nextJs) {
      fs.writeFileSync(dataJsPath, nextJs, 'utf8');
      execFileSync('node', ['--check', dataJsPath], { stdio: 'pipe' });
      changed = true;
    }
  }

  return changed;
}

function cmdApply(args, isDir = false) {
  const target = args.find((a) => !a.startsWith('-'));
  if (!target) {
    console.error('❌ Provide a patch file or directory.');
    return 1;
  }

  const absTarget = path.resolve(target);
  const patchFiles = isDir
    ? fs
        .readdirSync(absTarget)
        .filter((f) => f.endsWith('.json'))
        .sort()
        .map((f) => path.join(absTarget, f))
    : [absTarget];

  const mergedPatch = {};
  for (const pf of patchFiles) {
    const res = validatePatchFile(pf);
    if (!res.ok) {
      console.error(`❌ Refusing to apply invalid patch ${pf}:`);
      for (const e of res.errors.slice(0, 40)) console.error('  ' + e);
      return 1;
    }
    for (const [uid, lMap] of Object.entries(res.patch)) {
      mergedPatch[uid] = { ...(mergedPatch[uid] || {}), ...lMap };
    }
  }

  const units = discoverUnitFiles();
  let updatedUnits = 0;
  let updatedLessons = 0;
  let invalidatedClips = 0;

  for (const { unitId, raw, unitData } of units) {
    if (FROZEN_UNITS.has(unitId)) continue;

    const unitPatch = mergedPatch[unitId] || {};
    let unitTouched = false;

    const hashPath = path.join(ROOT, 'public', 'audio', 'lessons', unitId, 'prologue_hashes.json');
    let hashManifest = null;
    let hashManifestDirty = false;
    if (fs.existsSync(hashPath)) {
      try {
        hashManifest = JSON.parse(fs.readFileSync(hashPath, 'utf8'));
      } catch (_) {}
    }

    for (const lesson of unitData.lessons) {
      const beforeBlocksHash = sha256(JSON.stringify(lesson.narrative_blocks || []));
      const prevText = String(lesson.prologue || lesson.hook_text || lesson.blurb || '').trim();
      const nextText = Object.prototype.hasOwnProperty.call(unitPatch, lesson.id)
        ? String(unitPatch[lesson.id]).trim()
        : prevText;

      const hadLegacy =
        Object.prototype.hasOwnProperty.call(lesson, 'hook_text') ||
        Object.prototype.hasOwnProperty.call(lesson, 'blurb');

      if (nextText && nextText !== String(lesson.prologue || '').trim()) {
        lesson.prologue = nextText;
        unitTouched = true;
      }
      if (hadLegacy) {
        delete lesson.hook_text;
        delete lesson.blurb;
        unitTouched = true;
      }

      if (nextText !== prevText) {
        updatedLessons++;
        const clipId = `${lesson.id}_prologue`;
        if (hashManifest && hashManifest.clips && hashManifest.clips[clipId]) {
          delete hashManifest.clips[clipId];
          hashManifestDirty = true;
          invalidatedClips++;
        }
      }

      const afterBlocksHash = sha256(JSON.stringify(lesson.narrative_blocks || []));
      if (beforeBlocksHash !== afterBlocksHash) {
        throw new Error(`CRITICAL: narrative_blocks mutated in ${unitId} ${lesson.id}!`);
      }
    }

    if (hashManifestDirty && hashManifest) {
      fs.writeFileSync(hashPath, JSON.stringify(hashManifest, null, 2) + '\n', 'utf8');
    }

    if (unitTouched) {
      writeUnitMirrors(unitId, raw, unitData);
      updatedUnits++;
    }
  }

  console.log(
    `✅ Applied patches cleanly: ${updatedUnits} unit(s) mirrored, ${updatedLessons} lesson Cold Opens updated, ${invalidatedClips} audio hash(es) queued for re-synthesis (0 narrative_blocks altered).`,
  );
  return 0;
}

async function cmdSyncEdgeAudio(args) {
  const targetUnit = args.find((a) => !a.startsWith('-')) || null;
  if (targetUnit && FROZEN_UNITS.has(targetUnit)) {
    console.log(`❄️ SKIPPED (FROZEN): ${targetUnit}`);
    return 0;
  }

  const { UNIT_VOICE_ASSIGNMENTS } = await import('./studio_voice_registry.mjs');
  const { cleanHistoricalTextForSpeech } = await import('./sync_all_prologues_and_sources_audio.mjs');
  const { alignSentencesToMp3 } = await import('./extract_audio_timings.mjs');

  const units = discoverUnitFiles(targetUnit);
  const edgeJobs = [];
  const unitTrackers = [];

  for (let uIdx = 0; uIdx < units.length; uIdx++) {
    const { unitId, raw, unitData } = units[uIdx];
    if (FROZEN_UNITS.has(unitId)) continue;

    const voiceKey =
      UNIT_VOICE_ASSIGNMENTS[unitId] || (uIdx % 2 === 0 ? 'male_historian' : 'female_historian');
    const edgeVoice = voiceKey === 'female_historian' ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural';

    const lessonAudioDir = path.join(ROOT, 'public', 'audio', 'lessons', unitId);
    const hashPath = path.join(lessonAudioDir, 'prologue_hashes.json');
    let hashManifest = { version: 1, clips: {} };
    if (fs.existsSync(hashPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(hashPath, 'utf8'));
        hashManifest = { version: 1, ...parsed, clips: parsed.clips || {} };
      } catch (_) {}
    }

    const alignTargets = [];
    const unitJobs = [];

    for (const lesson of unitData.lessons) {
      const rawPrologue = String(lesson.prologue || '').trim();
      if (!rawPrologue) continue;

      const clipId = `${lesson.id}_prologue`;
      const relUrl = `/audio/lessons/${unitId}/${clipId}.mp3`;
      const outMp3Path = path.join(lessonAudioDir, `${clipId}.mp3`);
      const spokenText = cleanHistoricalTextForSpeech(rawPrologue)
        .replace(/<short pause>/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const textHash = sha256(spokenText);

      const prev = hashManifest.clips[clipId];
      const mp3Exists = fs.existsSync(outMp3Path) && fs.statSync(outMp3Path).size > 1800;

      // Preserve untouched Studio MP3s unless missing, invalidated by --apply, or textHash changed
      const needsSynth =
        !mp3Exists ||
        !prev ||
        (prev.textHash && prev.textHash !== textHash);

      if (needsSynth) {
        unitJobs.push({
          unitId,
          clipId,
          voiceKey,
          voice: edgeVoice,
          text: spokenText,
          textHash,
          outMp3Path,
          lesson,
          relUrl,
        });
        edgeJobs.push({
          unitId,
          clipId,
          voice: edgeVoice,
          rate: '-3%',
          text: spokenText,
          outMp3Path,
        });
        alignTargets.push({ key: clipId, mp3Path: outMp3Path, rawText: rawPrologue, force: true });
      } else {
        // Ensure pointer exists and timings entry exists without overwriting Studio audio
        if (!lesson.prologue_audio) {
          lesson.prologue_audio = relUrl;
          if (!lesson.prologue_voice_label) {
            lesson.prologue_voice_label = prev.badge || 'Studio Cold-Open · Historian';
          }
        }
        alignTargets.push({ key: clipId, mp3Path: outMp3Path, rawText: rawPrologue, force: false });
      }
    }

    unitTrackers.push({
      unitId,
      raw,
      unitData,
      lessonAudioDir,
      hashPath,
      hashManifest,
      unitJobs,
      alignTargets,
    });
  }

  console.log(`📊 [Edge Cold-Open Sync] ${edgeJobs.length} clip(s) require Edge Neural synthesis.`);

  if (edgeJobs.length > 0) {
    const jobsPath = path.join(ROOT, 'temp_backups', 'cold_open_edge_jobs.json');
    fs.mkdirSync(path.dirname(jobsPath), { recursive: true });
    fs.writeFileSync(jobsPath, JSON.stringify(edgeJobs, null, 2) + '\n', 'utf8');

    const pyExe = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
    const pyScript = path.join(ROOT, 'scripts', 'generate_cold_open_edge_audio.py');
    const pyRes = spawnSync(pyExe, [pyScript, jobsPath], { stdio: 'inherit', cwd: ROOT });
    if (pyRes.status !== 0) {
      throw new Error(`Python Edge TTS exited with code ${pyRes.status}`);
    }
  }

  let mirroredUnits = 0;
  let alignedCount = 0;

  for (const tracker of unitTrackers) {
    const { unitId, raw, unitData, lessonAudioDir, hashPath, hashManifest, unitJobs, alignTargets } =
      tracker;

    let hashUpdated = false;
    for (const j of unitJobs) {
      const size = fs.statSync(j.outMp3Path).size;
      j.lesson.prologue_audio = j.relUrl;
      j.lesson.prologue_voice_label = 'Cold-Open · Historian';
      hashManifest.clips[j.clipId] = {
        hash: j.textHash,
        textHash: j.textHash,
        bytes: size,
        voiceKey: j.voiceKey,
        voice: j.voice,
        badge: 'Cold-Open · Historian',
        engine: 'edge-neural',
        updatedAt: new Date().toISOString(),
      };
      hashUpdated = true;
    }

    if (hashUpdated) {
      fs.mkdirSync(lessonAudioDir, { recursive: true });
      fs.writeFileSync(hashPath, JSON.stringify(hashManifest, null, 2) + '\n', 'utf8');
    }

    const timingsPath = path.join(lessonAudioDir, 'timings.json');
    const timings = fs.existsSync(timingsPath)
      ? JSON.parse(fs.readFileSync(timingsPath, 'utf8'))
      : {};
    let timingsUpdated = false;

    for (const t of alignTargets) {
      if (fs.existsSync(t.mp3Path) && (t.force || !timings[t.key])) {
        timings[t.key] = alignSentencesToMp3(t.mp3Path, t.rawText);
        timingsUpdated = true;
        alignedCount++;
      }
    }

    if (timingsUpdated) {
      fs.mkdirSync(lessonAudioDir, { recursive: true });
      fs.writeFileSync(timingsPath, JSON.stringify(timings, null, 2) + '\n', 'utf8');
    }

    if (writeUnitMirrors(unitId, raw, unitData)) {
      mirroredUnits++;
    }
  }

  console.log(
    `✅ [Edge Cold-Open Sync] Aligned ${alignedCount} timings entry(s), mirrored ${mirroredUnits} unit(s).`,
  );
  return 0;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--audit')) {
    process.exit(cmdAudit(args));
  } else if (args.includes('--export-prompts')) {
    process.exit(cmdExportPrompts(args));
  } else if (args.includes('--validate-patch')) {
    process.exit(cmdValidatePatch(args));
  } else if (args.includes('--apply-dir')) {
    process.exit(cmdApply(args, true));
  } else if (args.includes('--apply')) {
    process.exit(cmdApply(args, false));
  } else if (args.includes('--sync-edge-audio')) {
    process.exit(await cmdSyncEdgeAudio(args));
  } else {
    console.log(
      'Usage: node scripts/cold_open_engine.cjs [--audit [--strict] [--check-audio] [unit]] [--export-prompts <dir>] [--validate-patch <file>] [--apply <file>] [--apply-dir <dir>] [--sync-edge-audio [unit]]',
    );
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Cold-Open Engine Error:', err);
  process.exit(1);
});
