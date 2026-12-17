/**
 * scripts/align_sources_to_stages.cjs
 *
 * High-Precision Platform-Wide Source-to-Stage Alignment Engine ($0.00 TTS)
 *
 * Uses exact N! bipartite matching (years + named-entity TF-IDF + content TF-IDF)
 * to align `lesson.sources` (and inline block sources) 1-to-1 with `narrative_blocks`.
 * Swaps physical MP3s, `audio_hashes.json`, `timings.json`, `workbook_recto`,
 * `teacher_guidance`, `workbook_markscheme_keys`, and digital/DB mirrors atomically.
 *
 * Usage:
 *   node scripts/align_sources_to_stages.cjs --dry-run
 *   node scripts/align_sources_to_stages.cjs --dry-run --unit=age_of_revolutions
 *   node scripts/align_sources_to_stages.cjs --apply
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const EXCLUDED_UNITS = new Set([
  'edexcel_medicine',
  'usa',
  'medieval_world_connected',
  'ocr_alexander',
  'ocr_cleopatra',
  'ocr_persian_empire',
  'trip_ypres',
]);

const KS3_SET = new Set([
  'medieval_england', 'medieval_world_connected', 'monarchy_religion_power',
  'first_british_empire', 'age_of_revolutions', 'industrialisation_and_empire',
  'second_british_empire', 'australia', 'water_and_sanitation',
  'great_war', 'great_war_part2', 'interwar_ww2', 'the_shoah',
  'cold_war', 'us_civil_rights', 'post_war_britain',
]);

const PROP_STOP = new Set([
  'Source', 'Sources', 'Map', 'Diagram', 'Stage', 'Lesson', 'Enquiry', 'King', 'Queen',
  'Prince', 'Princess', 'Duke', 'Earl', 'Lord', 'Lady', 'Sir', 'Saint', 'Pope',
  'Britain', 'British', 'England', 'English', 'Scotland', 'Scottish', 'Ireland', 'Irish',
  'Wales', 'Welsh', 'Europe', 'European', 'France', 'French', 'Germany', 'German',
  'Russia', 'Russian', 'Soviet', 'America', 'American', 'United', 'States', 'China', 'Chinese',
  'India', 'Indian', 'History', 'Historical', 'Museum', 'Archive', 'Archives', 'Library',
  'Collection', 'Public', 'Domain', 'National', 'Royal', 'Imperial', 'Empire', 'World',
  'State', 'Treaty', 'Church', 'People', 'City', 'Town', 'Great', 'First', 'Second', 'Third',
  'Modern', 'Early', 'Late', 'Parliament', 'Government', 'Ministry', 'Minister', 'House',
  'Commons', 'Lords', 'Court', 'Council', 'Charter', 'Act', 'Acts', 'Bill', 'Law', 'Laws',
  'Report', 'Diary', 'Letter', 'Speech', 'Account', 'Chronicle', 'Record', 'Records',
  'Extract', 'Photograph', 'Photo', 'Painting', 'Portrait', 'Cartoon', 'Drawing', 'Print',
  'Engraving', 'Illustration', 'Plate', 'Poster', 'London', 'Paris', 'Berlin', 'Moscow',
  'Washington', 'Century', 'Circa', 'March', 'April', 'June', 'July', 'August', 'September',
  'October', 'November', 'December', 'January', 'February', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday', 'Sunday', 'West', 'East', 'North', 'South', 'Northern',
  'Southern', 'Eastern', 'Western', 'Central', 'Upper', 'Lower', 'Crown', 'Commons',
  'Wikimedia', 'Getty', 'Alamy', 'Gallica', 'Punch', 'Times', 'News', 'Press', 'Daily',
  'There', 'Their', 'These', 'Those', 'Where', 'When', 'While', 'What', 'Which', 'After',
  'Before', 'Under', 'Over', 'Between', 'During', 'Against', 'Through', 'However', 'Although',
  'Because', 'Despite', 'Since', 'Until', 'Even', 'Many', 'Some', 'Most', 'More', 'Other',
  'Another', 'Both', 'Each', 'Every', 'From', 'Into', 'With', 'Without', 'About', 'Across',
  'Along', 'Around', 'Among', 'Upon', 'Then', 'Than', 'Only', 'Also', 'Still', 'Later',
]);

const LOWER_STOP = new Set([
  'about', 'above', 'across', 'after', 'again', 'against', 'almost', 'alone', 'along', 'already',
  'although', 'always', 'among', 'another', 'around', 'became', 'because', 'become', 'before',
  'began', 'begin', 'behind', 'being', 'below', 'beside', 'between', 'beyond', 'british',
  'britain', 'called', 'cannot', 'century', 'chronicle', 'could', 'country', 'court', 'create',
  'created', 'during', 'early', 'empire', 'england', 'english', 'enough', 'europe', 'european',
  'every', 'example', 'extract', 'first', 'found', 'fourth', 'france', 'french', 'german',
  'germany', 'government', 'great', 'group', 'groups', 'having', 'historian', 'historians',
  'history', 'house', 'however', 'imperial', 'important', 'including', 'instead', 'known',
  'large', 'later', 'letter', 'letters', 'london', 'local', 'major', 'making', 'many', 'might',
  'modern', 'month', 'months', 'national', 'nearly', 'never', 'often', 'order', 'other',
  'others', 'outside', 'parliament', 'people', 'period', 'place', 'places', 'point', 'political',
  'power', 'powers', 'present', 'public', 'rather', 'record', 'records', 'report', 'right',
  'rights', 'royal', 'ruled', 'ruler', 'rulers', 'second', 'several', 'should', 'shown',
  'shows', 'since', 'small', 'social', 'society', 'source', 'sources', 'speech', 'stage',
  'state', 'states', 'still', 'story', 'strong', 'study', 'system', 'taken', 'their', 'there',
  'these', 'thing', 'things', 'think', 'third', 'those', 'though', 'three', 'through', 'times',
  'today', 'together', 'towards', 'treaty', 'under', 'united', 'until', 'using', 'wanted',
  'water', 'where', 'whether', 'which', 'while', 'within', 'without', 'women', 'world', 'would',
  'write', 'written', 'wrote', 'years', 'young',
]);

function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function extractYears(s) {
  const m = stripHtml(s).match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) || [];
  return new Set(m.map(Number));
}

function extractYearRange(s) {
  const txt = stripHtml(s);
  const yrs = (txt.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) || []).map(Number);
  if (!yrs.length) return null;
  return [Math.min(...yrs), Math.max(...yrs)];
}

function extractProperTokens(s) {
  const txt = stripHtml(s);
  const matches = txt.match(/\b[A-Z\u00C0-\u017F][a-zA-Z\u00C0-\u017F'-]{3,}\b/g) || [];
  const out = new Set();
  for (const w of matches) {
    const clean = w.replace(/^['-]+|['-]+$/g, '');
    if (clean.length < 4) continue;
    if (PROP_STOP.has(clean)) continue;
    out.add(clean.toLowerCase());
  }
  return out;
}

function extractLowerTokens(s) {
  const txt = stripHtml(s).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ');
  const out = new Set();
  for (const w of txt.split(/\s+/)) {
    if (w.length < 5 || LOWER_STOP.has(w) || /^\d+$/.test(w)) continue;
    out.add(w);
  }
  return out;
}

function permutations(n) {
  const res = [];
  const arr = Array.from({ length: n }, (_, i) => i);
  function gen(k) {
    if (k === n) { res.push(arr.slice()); return; }
    for (let i = k; i < n; i++) {
      [arr[k], arr[i]] = [arr[i], arr[k]];
      gen(k + 1);
      [arr[k], arr[i]] = [arr[i], arr[k]];
    }
  }
  gen(0);
  return res;
}

function getCohort(uid) {
  if (uid.startsWith('ks2_')) return 'ks2';
  if (KS3_SET.has(uid)) return 'ks3';
  return 'gcse';
}

function detectLockedLessonsFromTours(unitId) {
  const lockedLessons = new Set();
  const tourPath = path.join(DATA_DIR, 'source_tours_specs', `${unitId}.json`);
  if (!fs.existsSync(tourPath)) return lockedLessons;
  let spec;
  try { spec = JSON.parse(fs.readFileSync(tourPath, 'utf8')); } catch { return lockedLessons; }
  const tours = Array.isArray(spec.tours) ? spec.tours : [];
  for (const t of tours) {
    const beats = Array.isArray(t.beats) ? t.beats : [];
    for (const b of beats) {
      const txt = String(b.text || '');
      const eyebrow = String(b.eyebrow || '');
      if (/\bSource\s+[A-E]\b/i.test(txt) && !/PAPER\s*[13]\b/i.test(eyebrow)) {
        // Determine which lesson this tour belongs to via slot or id
        const m = String(t.slot || t.id || '').match(/(lesson_[\w]+|l\d+[\w]*)/i);
        if (m) lockedLessons.add(m[1].toLowerCase());
        // Also inspect lesson_id / title hints
        if (t.lessonId) lockedLessons.add(String(t.lessonId).toLowerCase());
        // Fallback: match l03 / l10 / lesson_3 patterns
        const ln = String(t.id || '').match(/_l0?(\d+)_/i);
        if (ln) lockedLessons.add(`__idx_${Number(ln[1]) - 1}`);
      }
    }
  }
  return lockedLessons;
}

function isLessonLocked(lesson, lessonIdx, lockedSet) {
  if (lockedSet.size === 0) return false;
  if (lockedSet.has(`__idx_${lessonIdx}`)) return true;
  const lid = String(lesson.id || '').toLowerCase();
  if (lockedSet.has(lid)) return true;
  for (const k of lockedSet) {
    if (!k.startsWith('__idx_') && lid && (lid.includes(k) || k.includes(lid))) return true;
  }
  return false;
}

function scoreLessonAlignment(lesson) {
  const blocks = lesson.narrative_blocks || [];
  const sources = lesson.sources || [];
  const N = blocks.length;
  if (N !== sources.length || (N !== 5 && N !== 3)) return null;

  // Check if all images are distinct between blocks and sources
  const stageYearSets = blocks.map(b => extractYears(`${b.title || ''} ${b.theme_heading || ''} ${b.text || ''}`));
  const stageTitleRanges = blocks.map(b => extractYearRange(b.title || ''));
  const stagePropSets = blocks.map(b => extractProperTokens(`${b.title || ''} ${b.theme_heading || ''} ${b.text || ''}`));
  const stageLowerSets = blocks.map(b => extractLowerTokens(`${b.title || ''} ${b.theme_heading || ''} ${b.text || ''}`));

  // Document frequency across the N stages
  const dfYear = new Map();
  const dfProp = new Map();
  const dfLower = new Map();
  for (let i = 0; i < N; i++) {
    for (const y of stageYearSets[i]) dfYear.set(y, (dfYear.get(y) || 0) + 1);
    for (const p of stagePropSets[i]) dfProp.set(p, (dfProp.get(p) || 0) + 1);
    for (const w of stageLowerSets[i]) dfLower.set(w, (dfLower.get(w) || 0) + 1);
  }

  const M = Array.from({ length: N }, () => Array(N).fill(0));

  for (let j = 0; j < N; j++) {
    const s = sources[j];
    const sHead = `${s.title || ''} ${s.citation || ''} ${s.provenance || ''} ${s.caption || ''}`;
    const sBody = `${s.context || ''} ${s.source_context || ''} ${s.text || ''} ${s.extract || ''} ${s.question || ''}`;
    const sHeadYears = extractYears(sHead);
    const sAllYears = extractYears(`${sHead} ${sBody}`);
    const sHeadProp = extractProperTokens(sHead);
    const sBodyProp = extractProperTokens(sBody);
    const sHeadLower = extractLowerTokens(sHead);
    const sBodyLower = extractLowerTokens(sBody);

    for (let i = 0; i < N; i++) {
      let score = 0;

      // 1. Exact 4-digit historical year match
      for (const y of sAllYears) {
        if (stageYearSets[i].has(y)) {
          const df = dfYear.get(y) || N;
          if (df === 1) score += 10;
          else if (df === 2) score += 5;
          else score += 1;
        }
      }

      // Chronological out-of-range penalty
      const r = stageTitleRanges[i];
      if (r && sHeadYears.size > 0) {
        const primaryYears = [...sHeadYears];
        const anyInRange = primaryYears.some(y => y >= r[0] - 5 && y <= r[1] + 5);
        if (!anyInRange) {
          const anotherMatches = stageTitleRanges.some((or, oi) =>
            oi !== i && or && primaryYears.some(y => y >= or[0] && y <= or[1])
          );
          if (anotherMatches) score -= 4;
        }
      }

      // 2. Distinctive Named-Entity / Proper-Noun TF-IDF
      const seenProp = new Set();
      for (const p of sHeadProp) {
        seenProp.add(p);
        if (stagePropSets[i].has(p)) {
          const df = dfProp.get(p) || N;
          if (df === 1) score += 6;
          else if (df === 2) score += 2.5;
          else score += 0.5;
        }
      }
      for (const p of sBodyProp) {
        if (seenProp.has(p)) continue;
        if (stagePropSets[i].has(p)) {
          const df = dfProp.get(p) || N;
          if (df === 1) score += 4;
          else if (df === 2) score += 2;
          else score += 0.5;
        }
      }

      // 3. Distinctive Content-Word TF-IDF
      const seenLower = new Set();
      for (const w of sHeadLower) {
        seenLower.add(w);
        if (stageLowerSets[i].has(w)) {
          const df = dfLower.get(w) || N;
          if (df === 1) score += 2.5;
          else if (df === 2) score += 0.8;
        }
      }
      for (const w of sBodyLower) {
        if (seenLower.has(w)) continue;
        if (stageLowerSets[i].has(w)) {
          const df = dfLower.get(w) || N;
          if (df === 1) score += 1.5;
          else if (df === 2) score += 0.8;
        }
      }

      M[i][j] = Number(score.toFixed(2));
    }
  }

  const perms = permutations(N);
  let idRaw = 0;
  for (let i = 0; i < N; i++) idRaw += M[i][i];

  let bestPerm = null;
  let bestStab = -Infinity;
  let bestRaw = -Infinity;

  for (const p of perms) {
    let raw = 0;
    let unchanged = 0;
    for (let i = 0; i < N; i++) {
      raw += M[i][p[i]];
      if (p[i] === i) unchanged++;
    }
    const stab = raw + 2.5 * unchanged;
    if (stab > bestStab) {
      bestStab = stab;
      bestRaw = raw;
      bestPerm = p;
    }
  }

  const isIdentity = bestPerm.every((v, i) => v === i);
  if (isIdentity) return { changed: false, M, idRaw, bestRaw, bestPerm };

  // Conservative stability threshold
  const rawLift = bestRaw - idRaw;
  let strongFix = false;
  for (let i = 0; i < N; i++) {
    if (bestPerm[i] !== i) {
      const movedSrc = bestPerm[i];
      const oldOwn = M[movedSrc][movedSrc];
      const newOwn = M[i][movedSrc];
      if (oldOwn <= 1.0 && newOwn >= 8.0) strongFix = true;
    }
  }

  const accept = rawLift >= 12.0 || (strongFix && rawLift >= 6.0);
  if (!accept) return { changed: false, M, idRaw, bestRaw, bestPerm: Array.from({ length: N }, (_, i) => i) };

  // Layer 4 image duplicate check under bestPerm
  for (let i = 0; i < N; i++) {
    const bImg = blocks[i].image;
    const sImg = sources[bestPerm[i]].image || sources[bestPerm[i]].src;
    if (bImg && sImg && bImg === sImg) {
      return { changed: false, reason: 'layer4_collision', M, idRaw, bestRaw };
    }
  }

  return { changed: true, M, idRaw, bestRaw, rawLift, bestPerm };
}

function remapSourceLetterInText(str, oldToNew) {
  if (!str || typeof str !== 'string') return str;
  let out = str.replace(/\bSources\s+([A-E])\s+and\s+([A-E])\b/g, (m, l1, l2) => {
    const m1 = oldToNew[l1] || l1;
    const m2 = oldToNew[l2] || l2;
    return `Sources __SWP_${m1}__ and __SWP_${m2}__`;
  });
  out = out.replace(/\bSource\s+([A-E])\b/g, (m, l) => {
    const mapped = oldToNew[l];
    return mapped ? `Source __SWP_${mapped}__` : m;
  });
  return out.replace(/__SWP_([A-E])__/g, '$1');
}

function remapStringsDeep(obj, oldToNew) {
  if (typeof obj === 'string') return remapSourceLetterInText(obj, oldToNew);
  if (Array.isArray(obj)) return obj.map(x => remapStringsDeep(x, oldToNew));
  if (obj && typeof obj === 'object') {
    const res = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'sourceLetter' && typeof v === 'string' && /^[A-E]$/.test(v.trim())) {
        res[k] = oldToNew[v.trim()] || v;
      } else {
        res[k] = remapStringsDeep(v, oldToNew);
      }
    }
    return res;
  }
  return obj;
}

function findTopLevelObjectBounds(raw) {
  let i = 0;
  const n = raw.length;
  let firstBrace = -1;
  while (i < n) {
    if (raw[i] === '/' && raw[i + 1] === '/') { while (i < n && raw[i] !== '\n') i++; continue; }
    if (raw[i] === '/' && raw[i + 1] === '*') { i += 2; while (i < n && !(raw[i] === '*' && raw[i + 1] === '/')) i++; i += 2; continue; }
    if (raw[i] === '{') { firstBrace = i; break; }
    i++;
  }
  if (firstBrace === -1) throw new Error('No opening {');
  let depth = 0, inStr = null;
  for (let j = firstBrace; j < n; j++) {
    const ch = raw[j];
    if (inStr) { if (ch === '\\') { j++; continue; } if (ch === inStr) inStr = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) return { firstBrace, closeBrace: j }; }
  }
  throw new Error('Unbalanced braces');
}

function syncUnitJsMirrors(unitId, canonicalPayload) {
  for (const rel of [
    path.join('units', unitId, 'data.js'),
    path.join('public', 'units', unitId, 'data.js'),
  ]) {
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
    fs.writeFileSync(abs, JSON.stringify(nextObj, null, 2) + '\n', 'utf8');
  }
}

function applyChangesForUnit(unitId, unitData, planPerLesson) {
  const backupDir = path.join(ROOT, 'temp_backups', 'source_sweep_pre');
  fs.mkdirSync(backupDir, { recursive: true });
  const unitJsonPath = path.join(DATA_DIR, `${unitId}.json`);
  fs.copyFileSync(unitJsonPath, path.join(backupDir, `${unitId}.json`));

  const srcAudioDir = path.join(ROOT, 'public', 'audio', 'sources', unitId);
  const srcHashesPath = path.join(srcAudioDir, 'audio_hashes.json');
  const srcTimingsPath = path.join(srcAudioDir, 'timings.json');
  const hasHashes = fs.existsSync(srcHashesPath);
  const hasTimings = fs.existsSync(srcTimingsPath);
  const srcHashes = hasHashes ? JSON.parse(fs.readFileSync(srcHashesPath, 'utf8')) : null;
  const srcTimings = hasTimings ? JSON.parse(fs.readFileSync(srcTimingsPath, 'utf8')) : null;

  let workbookRectoTouched = false;
  const lessonRemaps = {};
  const sbeTourImageMap = new Map();

  for (const { lessonIdx, bestPerm } of planPerLesson) {
    const lesson = unitData.lessons[lessonIdx];
    const oldSources = lesson.sources;
    const N = oldSources.length;

    const oldToNew = {};
    bestPerm.forEach((oldIdx, newIdx) => {
      const oldLetter = String(oldSources[oldIdx].letter || String.fromCharCode(65 + oldIdx)).trim().toUpperCase();
      const newLetter = String.fromCharCode(65 + newIdx);
      oldToNew[oldLetter] = newLetter;
      // Also record positional old letter if different (e.g. aqa_america_opportunity where sources[0] had letter B)
      oldToNew[String.fromCharCode(65 + oldIdx)] = oldToNew[String.fromCharCode(65 + oldIdx)] || newLetter;
    });
    lessonRemaps[lesson.id] = oldToNew;

    // Collect MP3 swap info BEFORE mutating sources
    const stagedAudio = [];
    const oldKeysToRemove = new Set();
    const nextHashEntries = {};
    const nextTimingEntries = {};

    bestPerm.forEach((oldIdx, newIdx) => {
      const oldSrc = oldSources[oldIdx];
      const newLetter = String.fromCharCode(65 + newIdx);
      const oldLetter = String(oldSrc.letter || String.fromCharCode(65 + oldIdx)).trim().toUpperCase();
      const curAudioUrl = oldSrc.studio_audio || '';
      let oldFileName = curAudioUrl ? path.basename(curAudioUrl) : `${lesson.id}_s${oldLetter}.mp3`;
      let oldKey = oldFileName.replace(/\.mp3$/i, '');
      let oldFile = path.join(srcAudioDir, oldFileName);
      if (!fs.existsSync(oldFile)) {
        const altName = `${lesson.id}_s${oldLetter}.mp3`;
        const altFile = path.join(srcAudioDir, altName);
        if (fs.existsSync(altFile)) {
          oldFileName = altName;
          oldKey = altName.replace(/\.mp3$/i, '');
          oldFile = altFile;
        }
      }
      if (fs.existsSync(oldFile)) {
        const newFileName = oldFileName.replace(/_s[A-E0-9]+\.mp3$/i, `_s${newLetter}.mp3`);
        const newKey = newFileName.replace(/\.mp3$/i, '');
        const tmpFile = path.join(srcAudioDir, `${newKey}.swap_tmp.mp3`);
        const finalFile = path.join(srcAudioDir, newFileName);
        fs.copyFileSync(oldFile, tmpFile);
        stagedAudio.push({ oldFile, tmpFile, finalFile, newUrl: `/audio/sources/${unitId}/${newFileName}` });
        oldKeysToRemove.add(oldKey);
        if (srcHashes && srcHashes.clips && srcHashes.clips[oldKey]) {
          nextHashEntries[newKey] = JSON.parse(JSON.stringify(srcHashes.clips[oldKey]));
        }
        if (srcTimings && srcTimings[oldKey]) {
          nextTimingEntries[newKey] = JSON.parse(JSON.stringify(srcTimings[oldKey]));
        }
      }
      if (oldSrc.studio_audio) oldKeysToRemove.add(path.basename(oldSrc.studio_audio).replace(/\.mp3$/i, ''));
      oldKeysToRemove.add(`${lesson.id}_s${oldLetter}`);
    });

    // Execute atomic file swaps for this lesson
    for (const s of stagedAudio) {
      if (fs.existsSync(s.oldFile)) fs.unlinkSync(s.oldFile);
    }
    for (const s of stagedAudio) {
      fs.renameSync(s.tmpFile, s.finalFile);
    }
    if (srcHashes && srcHashes.clips) {
      for (const ok of oldKeysToRemove) delete srcHashes.clips[ok];
      Object.assign(srcHashes.clips, nextHashEntries);
    }
    if (srcTimings) {
      for (const ok of oldKeysToRemove) delete srcTimings[ok];
      Object.assign(srcTimings, nextTimingEntries);
    }

    // Build reordered sources
    const newSources = bestPerm.map((oldIdx, newIdx) => {
      const src = JSON.parse(JSON.stringify(oldSources[oldIdx]));
      const newLetter = String.fromCharCode(65 + newIdx);
      const newLetterLower = newLetter.toLowerCase();
      src.letter = newLetter;
      if (src.id) {
        src.id = String(src.id).replace(/(_src_|_source_|_s)[a-e]$/i, `$1${newLetterLower}`);
      }
      if (src.title) {
        src.title = String(src.title).replace(/^((?:Source|Map|Diagram)\s+)[A-E]\b/i, `$1${newLetter}`);
      }
      if (src.src && !src.image) src.image = src.src;
      if (src.image && !src.src) src.src = src.image;
      if (src.image && src.src && src.src !== src.image) src.src = src.image;

      const audioItem = stagedAudio.find(a => a.finalFile.endsWith(`_s${newLetter}.mp3`));
      if (audioItem) {
        src.studio_audio = audioItem.newUrl;
      } else if (src.studio_audio) {
        src.studio_audio = String(src.studio_audio).replace(/_s[A-E0-9]+\.mp3$/i, `_s${newLetter}.mp3`);
      }

      if (src.question) src.question = remapSourceLetterInText(src.question, oldToNew);
      if (src.model_answer) src.model_answer = remapSourceLetterInText(src.model_answer, oldToNew);
      if (src.source_context) src.source_context = remapSourceLetterInText(src.source_context, oldToNew);
      if (src.context) src.context = remapSourceLetterInText(src.context, oldToNew);
      if (src.teacher_notes) src.teacher_notes = remapStringsDeep(src.teacher_notes, oldToNew);

      if (unitId === 'second_british_empire' && src.image) {
        sbeTourImageMap.set(src.image, newLetter);
      }
      return src;
    });

    lesson.sources = newSources;

    // Mirror inline narrative_blocks sources matching unit's schema
    const usesInlineSource = lesson.narrative_blocks.some(b => Boolean(b.source));
    const usesInlineSources = lesson.narrative_blocks.some(b => Array.isArray(b.sources));
    const isFiveBlockUnit = fs.existsSync(path.join(ROOT, 'scripts', 'verify_source_block_chronology.cjs')) &&
      fs.readFileSync(path.join(ROOT, 'scripts', 'verify_source_block_chronology.cjs'), 'utf8').includes(`'${unitId}'`);

    lesson.narrative_blocks.forEach((blk, bi) => {
      const matched = newSources[bi];
      if (!matched) return;
      if (usesInlineSource || isFiveBlockUnit) {
        blk.source = JSON.parse(JSON.stringify(matched));
      }
      if (usesInlineSources || isFiveBlockUnit) {
        blk.sources = [JSON.parse(JSON.stringify(matched))];
      }
    });

    if (lesson.teacher_notes) {
      lesson.teacher_notes = remapStringsDeep(lesson.teacher_notes, oldToNew);
    }
    if (lesson.workbook_recto) {
      const beforeWb = JSON.stringify(lesson.workbook_recto);
      lesson.workbook_recto = remapStringsDeep(lesson.workbook_recto, oldToNew);
      if (JSON.stringify(lesson.workbook_recto) !== beforeWb) workbookRectoTouched = true;
    }
  }

  // Write canonical data/<unit>.json + audio manifests
  const rawDisk = JSON.parse(fs.readFileSync(unitJsonPath, 'utf8'));
  const toSave = rawDisk && rawDisk.data && !rawDisk.lessons ? { ...rawDisk, data: unitData } : unitData;
  fs.writeFileSync(unitJsonPath, JSON.stringify(toSave, null, 2) + '\n', 'utf8');

  if (srcHashes) fs.writeFileSync(srcHashesPath, JSON.stringify(srcHashes, null, 2) + '\n', 'utf8');
  if (srcTimings) fs.writeFileSync(srcTimingsPath, JSON.stringify(srcTimings, null, 2) + '\n', 'utf8');

  // Sync teacher_guidance/<unit>.json & workbook_markscheme_keys/<unit>.json
  const tgPath = path.join(DATA_DIR, 'teacher_guidance', `${unitId}.json`);
  if (fs.existsSync(tgPath)) {
    const tg = JSON.parse(fs.readFileSync(tgPath, 'utf8'));
    if (Array.isArray(tg.lessons)) {
      tg.lessons.forEach((tl, idx) => {
        const lid = tl.id || (unitData.lessons[idx] && unitData.lessons[idx].id);
        if (lid && lessonRemaps[lid]) {
          tg.lessons[idx] = remapStringsDeep(tl, lessonRemaps[lid]);
        }
      });
      fs.writeFileSync(tgPath, JSON.stringify(tg, null, 2) + '\n', 'utf8');
    }
  }

  const mkPath = path.join(DATA_DIR, 'workbook_markscheme_keys', `${unitId}.json`);
  if (fs.existsSync(mkPath)) {
    const mk = JSON.parse(fs.readFileSync(mkPath, 'utf8'));
    if (mk.lessons && typeof mk.lessons === 'object') {
      for (const [lid, map] of Object.entries(lessonRemaps)) {
        if (mk.lessons[lid]) mk.lessons[lid] = remapStringsDeep(mk.lessons[lid], map);
      }
      fs.writeFileSync(mkPath, JSON.stringify(mk, null, 2) + '\n', 'utf8');
    }
  }

  // Sync second_british_empire visual eyebrow labels if applicable
  if (unitId === 'second_british_empire' && sbeTourImageMap.size > 0) {
    for (const rel of ['data/source_tours_specs/second_british_empire.json', 'public/data/source_tours/second_british_empire.json']) {
      const abs = path.join(ROOT, rel);
      if (!fs.existsSync(abs)) continue;
      const tj = JSON.parse(fs.readFileSync(abs, 'utf8'));
      const tours = Array.isArray(tj.tours) ? tj.tours : Object.values(tj);
      for (const t of tours) {
        if (!t || !t.image || !sbeTourImageMap.has(t.image)) continue;
        const nl = sbeTourImageMap.get(t.image);
        for (const b of (t.beats || [])) {
          if (b.eyebrow) b.eyebrow = String(b.eyebrow).replace(/^SOURCE\s+[A-E]\b/i, `SOURCE ${nl}`);
        }
      }
      fs.writeFileSync(abs, JSON.stringify(tj, null, 2) + '\n', 'utf8');
    }
  }

  syncUnitJsMirrors(unitId, unitData);
  return { workbookRectoTouched };
}

function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const dryRun = !apply;
  const unitArg = (args.find(a => a.startsWith('--unit=')) || '').slice(7);
  const cohortArg = (args.find(a => a.startsWith('--cohort=')) || '').slice(9) || 'all';

  const files = fs.readdirSync(DATA_DIR).filter(f =>
    f.endsWith('.json') && !/manifest|registry|index|report|config/.test(f)
  );

  const modifiedUnits = [];
  const workbooksToRecompile = [];
  const dbPayloads = {};

  let totalEligibleUnits = 0, totalLessonsChecked = 0, totalLessonsLocked = 0;
  let totalLessonsReordered = 0, totalSourcesMoved = 0;

  for (const f of files) {
    const uid = f.replace('.json', '');
    if (EXCLUDED_UNITS.has(uid)) continue;
    if (unitArg && uid !== unitArg) continue;
    const cohort = getCohort(uid);
    if (cohortArg !== 'all' && cohort !== cohortArg) continue;

    let rawDisk;
    try { rawDisk = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8')); } catch { continue; }
    const unitData = rawDisk.data && !rawDisk.lessons ? rawDisk.data : rawDisk;
    if (!unitData || !Array.isArray(unitData.lessons) || unitData.lessons.length === 0) continue;

    totalEligibleUnits++;
    const lockedSet = detectLockedLessonsFromTours(uid);
    const planPerLesson = [];
    let unitMoved = 0;

    unitData.lessons.forEach((lesson, li) => {
      const N = (lesson.narrative_blocks || []).length;
      if (N !== (lesson.sources || []).length || (N !== 5 && N !== 3)) return;
      totalLessonsChecked++;

      if (isLessonLocked(lesson, li, lockedSet)) {
        totalLessonsLocked++;
        if (dryRun) console.log(`  🔒 LOCKED [${uid} L${li + 1} ${lesson.id}]: spoken tour mentions Source letter`);
        return;
      }

      const res = scoreLessonAlignment(lesson);
      if (!res || !res.changed) return;

      const movedCount = res.bestPerm.filter((v, i) => v !== i).length;
      unitMoved += movedCount;
      totalSourcesMoved += movedCount;
      totalLessonsReordered++;
      planPerLesson.push({ lessonIdx: li, bestPerm: res.bestPerm, res });
    });

    if (planPerLesson.length > 0) {
      modifiedUnits.push({ uid, cohort, lessonsReordered: planPerLesson.length, sourcesMoved: unitMoved, planPerLesson });
      console.log(`\n▶ [${uid}] (${cohort.toUpperCase()}) — ${planPerLesson.length}/${unitData.lessons.length} lessons reordered (${unitMoved} sources moved)`);
      for (const item of planPerLesson) {
        const l = unitData.lessons[item.lessonIdx];
        const mapStr = item.bestPerm.map((oldIdx, newIdx) => `${String.fromCharCode(65 + newIdx)}←${String.fromCharCode(65 + oldIdx)}`).join(' ');
        console.log(`   L${item.lessonIdx + 1} (${l.id}) | lift: +${item.res.rawLift.toFixed(1)} (${item.res.idRaw.toFixed(1)}→${item.res.bestRaw.toFixed(1)}) | ${mapStr}`);
        if (unitArg || ['age_of_revolutions', 'second_british_empire', 'interwar_ww2', 'cold_war', 'water_and_sanitation', 'aqa_elizabethan_england'].includes(uid)) {
          if (item.lessonIdx < 2 || unitArg) {
            item.bestPerm.forEach((oldIdx, newIdx) => {
              if (oldIdx !== newIdx) {
                console.log(`      S${newIdx + 1} (${l.narrative_blocks[newIdx].title.slice(0, 48)}) ← [${String.fromCharCode(65 + oldIdx)}] ${l.sources[oldIdx].title.slice(0, 58)}`);
              }
            });
          }
        }
      }

      if (apply) {
        const { workbookRectoTouched } = applyChangesForUnit(uid, unitData, planPerLesson);
        dbPayloads[uid] = unitData;
        if (workbookRectoTouched) workbooksToRecompile.push(uid);
      }
    }
  }

  if (apply && Object.keys(dbPayloads).length > 0) {
    for (const dbRel of ['database.json', path.join('public', 'database.json')]) {
      const dbAbs = path.join(ROOT, dbRel);
      if (!fs.existsSync(dbAbs)) continue;
      const db = JSON.parse(fs.readFileSync(dbAbs, 'utf8'));
      for (const [uid, payload] of Object.entries(dbPayloads)) {
        db[uid] = payload;
      }
      fs.writeFileSync(dbAbs, JSON.stringify(db, null, 2) + '\n', 'utf8');
    }
    console.log(`\n💾 Surgically updated ${Object.keys(dbPayloads).length} unit keys in database.json & public/database.json (untouched units preserved).`);
  }

  console.log('\n====================================================');
  console.log(`Mode: ${dryRun ? 'DRY-RUN' : 'APPLIED ($0.00 TTS)'}`);
  console.log(`Eligible units scanned: ${totalEligibleUnits} | Units modified: ${modifiedUnits.length}`);
  console.log(`Lessons checked: ${totalLessonsChecked} | Locked (spoken tour): ${totalLessonsLocked} | Reordered: ${totalLessonsReordered} (${totalSourcesMoved} sources moved)`);
  if (workbooksToRecompile.length > 0) {
    console.log(`Workbooks with updated Source X refs (${workbooksToRecompile.length}): ${workbooksToRecompile.join(', ')}`);
  }
  console.log('====================================================');
}

main();
