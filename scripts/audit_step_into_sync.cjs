#!/usr/bin/env node
/**
 * scripts/audit_step_into_sync.cjs
 *
 * Automated documentary sync, pacing, visual integrity & anachronism gate for
 * HistoryStep: Step Into tours (`public/data/step_into/<slug>.json`).
 *
 * Checks:
 *   1. Every beat MP3 exists and reads exact duration via ffprobe.
 *   2. Every cue references a valid `photoId`, existing file in `public/`,
 *      declared `mapStyle`, or registered `sceneId` in `src/engine/step_into_svg_scenes.js`.
 *   3. Cue timings (`atSec` / `atPct`) are monotonic and < durationSec.
 *   4. Measures exact visual hold times (including cross-beat carries on the same photoId)
 *      and warns/fails when holds exceed `--max-hold` (default 8.0s).
 *   5. Chronological Anachronism Gate: catches `wall_1961` / `full_ring_1961` shown under
 *      a 1945–1960 `eraStamp` or pre-Wall Berlin beat context.
 *   6. Forbidden Copy Gate: hard-fails on visible `"Hinge"` labels or school-name leaks.
 *
 * Usage:
 *   node scripts/audit_step_into_sync.cjs divided_berlin
 *   node scripts/audit_step_into_sync.cjs divided_berlin --strict --max-hold 7.5
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const maxHoldIdx = args.indexOf('--max-hold');
const maxHoldSec = maxHoldIdx >= 0 && args[maxHoldIdx + 1] ? Number(args[maxHoldIdx + 1]) : 8.0;
const slug = args.find((a) => !a.startsWith('-') && a !== String(maxHoldSec)) || 'divided_berlin';

const jsonPath = path.join(ROOT, 'public', 'data', 'step_into', `${slug}.json`);
if (!fs.existsSync(jsonPath)) {
  console.error(`❌ Missing tour JSON: ${jsonPath}`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const svgModulePath = path.join(ROOT, 'src', 'engine', 'step_into_svg_scenes.js');
const registeredSvgIds = new Set();
if (fs.existsSync(svgModulePath)) {
  const src = fs.readFileSync(svgModulePath, 'utf8');
  for (const m of src.matchAll(/registerSvgScene\(\s*['"]([^'"]+)['"]/g)) {
    registeredSvgIds.add(m[1]);
  }
}

const declaredMapStyles = new Set(['wartime', 'modern']);
for (const layer of data.mapConfig?.mapLayers || []) {
  if (layer?.id) declaredMapStyles.add(layer.id);
}

const errors = [];
const warnings = [];

// Forbidden Copy Gate (entire JSON scan)
const rawJson = JSON.stringify(data);
const FORBIDDEN_SCHOOL_RE = new RegExp(`\\b${['meon', 'cross'].join('')}\\b`, 'i');
if (FORBIDDEN_SCHOOL_RE.test(rawJson)) {
  errors.push('Forbidden school identifier detected in tour JSON.');
}
if (/\bhinge\b/i.test(rawJson)) {
  errors.push('Forbidden visible UI label "Hinge" detected in tour JSON (use "Class Discussion").');
}

// Verify mapConfig base images exist
for (const key of ['locatorImage', 'modernLocatorImage', 'regionImage']) {
  const src = data.mapConfig?.[key];
  if (src) {
    const disk = path.join(ROOT, 'public', src.replace(/^\//, ''));
    if (!fs.existsSync(disk)) errors.push(`Missing mapConfig.${key} file: ${src}`);
  }
}
for (const layer of data.mapConfig?.mapLayers || []) {
  if (layer?.src) {
    const disk = path.join(ROOT, 'public', layer.src.replace(/^\//, ''));
    if (!fs.existsSync(disk)) errors.push(`Missing mapLayer "${layer.id}" file: ${layer.src}`);
  }
}

function getDuration(audioSrc) {
  const rel = String(audioSrc || '').split('?')[0].replace(/^\//, '');
  const full = path.join(ROOT, 'public', rel);
  if (!fs.existsSync(full)) return { exists: false, dur: 0, full };
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', full],
      { encoding: 'utf8' },
    ).trim();
    const dur = parseFloat(out);
    return { exists: true, dur: Number.isFinite(dur) ? dur : 0, full };
  } catch (_) {
    return { exists: true, dur: 0, full };
  }
}

function cueTime(cue, dur) {
  if (cue && cue.atSec !== undefined && cue.atSec !== null && Number.isFinite(Number(cue.atSec))) {
    return Math.max(0, Number(cue.atSec));
  }
  return ((Number(cue?.atPct) || 0) / 100) * dur;
}

function visualKey(standOrder, cue) {
  if (cue.view === 'photo') {
    const calloutSig = Array.isArray(cue.callouts) ? JSON.stringify(cue.callouts) : '';
    const hiSig = Array.isArray(cue.highlights) ? JSON.stringify(cue.highlights) : '';
    const camSig = cue.camera ? JSON.stringify(cue.camera) : '';
    return `s${standOrder}:photo:${cue.photoId}:${calloutSig ? 'co:' + calloutSig : 'noc'}:${hiSig ? 'hi:' + hiSig : 'noh'}:${camSig ? 'cam:' + camSig : ''}`;
  }
  if (cue.view === 'photo_base') return `s${standOrder}:photo:${cue.photoId}`;
  if (cue.view === 'map') return `map:${cue.mapStyle || 'wartime'}:${JSON.stringify(cue.mapFocus || {})}`;
  if (cue.view === 'svg') return `svg:${cue.sceneId}:step${cue.step ?? 1}`;
  if (cue.view === 'split') return `split:${cue.leftPhotoId || ''}:${cue.rightPhotoId || ''}`;
  if (cue.view === 'wipe') return `wipe:${cue.beforePhotoId || ''}:${cue.afterPhotoId || ''}`;
  return `${cue.view || 'unknown'}`;
}

function parseStampYear(stamp) {
  const m = String(stamp || '').match(/\b(19\d\d|20\d\d)\b/);
  return m ? Number(m[1]) : null;
}

let totalDur = 0;
let totalCues = 0;
let longestHold = { sec: 0, label: '' };
const allSegments = [];

for (const stand of data.stands || []) {
  const sOrd = stand.order ?? 0;
  const photos = new Map();
  for (const p of stand.photos || []) {
    photos.set(p.id, p);
    const disk = path.join(ROOT, 'public', String(p.src || '').replace(/^\//, ''));
    if (!p.src || !fs.existsSync(disk)) {
      errors.push(`Stand ${sOrd} photo "${p.id}" missing on disk: ${p.src}`);
    }
  }

  let carryKey = null;
  let carrySec = 0;
  let carryLabel = '';

  const beats = stand.audio?.beats || [];
  for (let bi = 0; bi < beats.length; bi++) {
    const beat = beats[bi];
    const bLabel = `Stand ${sOrd} B${bi + 1} (${beat.label || ''})`;
    const { exists, dur } = getDuration(beat.audioSrc);
    if (!exists) {
      errors.push(`${bLabel}: Missing MP3 ${beat.audioSrc}`);
      continue;
    }
    if (dur <= 0) {
      warnings.push(`${bLabel}: Could not read duration via ffprobe.`);
    }
    totalDur += dur;

    const rawCues = Array.isArray(beat.visualCues) ? beat.visualCues : [];
    if (!rawCues.length) {
      warnings.push(`${bLabel}: No visualCues declared.`);
      continue;
    }

    let prevT = -0.01;
    const cues = rawCues.map((c, idx) => ({ c, idx, t: cueTime(c, dur) }));
    for (const item of cues) {
      const { c, idx, t } = item;
      totalCues += 1;

      if (t < prevT - 0.01) {
        errors.push(`${bLabel} cue#${idx}: non-monotonic timing (${t.toFixed(2)}s < ${prevT.toFixed(2)}s).`);
      }
      if (dur > 0 && t > dur + 0.05) {
        errors.push(`${bLabel} cue#${idx}: timing ${t.toFixed(2)}s exceeds MP3 duration ${dur.toFixed(2)}s.`);
      }
      prevT = t;

      // Validate target references
      if (c.view === 'photo' && !photos.has(c.photoId)) {
        errors.push(`${bLabel} cue#${idx}: unknown photoId "${c.photoId}".`);
      } else if (c.view === 'map') {
        const ms = c.mapStyle || 'wartime';
        if (!declaredMapStyles.has(ms)) {
          errors.push(`${bLabel} cue#${idx}: undeclared mapStyle "${ms}".`);
        }
      } else if (c.view === 'svg') {
        if (!c.sceneId || !registeredSvgIds.has(c.sceneId)) {
          errors.push(`${bLabel} cue#${idx}: unregistered SVG sceneId "${c.sceneId}".`);
        }
      } else if (c.view === 'split') {
        const ids = [c.leftPhotoId, c.rightPhotoId, ...(Array.isArray(c.photoIds) ? c.photoIds : [])].filter(Boolean);
        for (const id of ids) {
          if (!photos.has(id)) errors.push(`${bLabel} cue#${idx}: split references unknown photoId "${id}".`);
        }
      } else if (c.view === 'wipe') {
        for (const id of [c.beforePhotoId, c.afterPhotoId]) {
          if (!id || !photos.has(id)) errors.push(`${bLabel} cue#${idx}: wipe references unknown photoId "${id}".`);
        }
      }

      // Chronological Anachronism Gate
      const stampStr = c.eraStamp !== undefined ? c.eraStamp : beat.eraStamp || '';
      const stampYear = parseStampYear(stampStr);
      const isPreWallExplicit = stampYear !== null && stampYear >= 1945 && stampYear <= 1960;
      const isPreWallContext =
        stampYear === null &&
        /\b(1945|1946|1947|1948|1949|blockade|airlift|deutschmark)\b/i.test(`${beat.label || ''} ${beat.text || ''}`) &&
        !/\b(1961|1962|1963|1964|197\d|198\d|199\d|wall)\b/i.test(`${beat.label || ''}`);

      const mapStyle = c.mapStyle || 'wartime';
      const photoObj = c.view === 'photo' ? photos.get(c.photoId) : null;
      const hitsWallAsset =
        (c.view === 'map' && mapStyle === 'wall_1961') ||
        (photoObj && /wall_1961|full_ring_1961/i.test(photoObj.src || ''));

      if (hitsWallAsset && (isPreWallExplicit || isPreWallContext)) {
        const msg = `${bLabel} cue#${idx}: ANACHRONISM — shows 1961 Wall map/asset during pre-1961 context (${stampStr || beat.label}).`;
        if (isPreWallExplicit) errors.push(msg);
        else warnings.push(msg);
      }
    }

    // Hold duration calculation (per cue + same-photo cross-beat carries)
    for (let i = 0; i < cues.length; i++) {
      const { c, idx, t } = cues[i];
      const nextT = i + 1 < cues.length ? cues[i + 1].t : dur;
      const segDur = Math.max(0, nextT - t);
      const baseId = c.view === 'photo' ? `s${sOrd}:photo:${c.photoId}` : visualKey(sOrd, c);
      const segLabel = `${bLabel} cue#${idx} [${c.view}${c.photoId ? ':' + c.photoId : c.mapStyle ? ':' + c.mapStyle : c.sceneId ? ':' + c.sceneId : ''}]`;

      allSegments.push({ label: segLabel, dur: segDur });
      if (segDur > longestHold.sec) longestHold = { sec: segDur, label: segLabel };

      if (segDur > maxHoldSec) {
        const msg = `Hold ${segDur.toFixed(1)}s > ${maxHoldSec.toFixed(1)}s at ${segLabel}`;
        if (strict) errors.push(msg);
        else warnings.push(msg);
      }

      // Track same raw photo carried consecutively across beat boundary
      if (c.view === 'photo') {
        if (carryKey === baseId) {
          carrySec += segDur;
        } else {
          if (carryKey && carrySec > maxHoldSec * 1.5) {
            warnings.push(`Continuous same-photo carry ${carrySec.toFixed(1)}s on ${carryLabel}`);
          }
          carryKey = baseId;
          carrySec = segDur;
          carryLabel = `s${sOrd}:${c.photoId} (starting ${bLabel})`;
        }
      } else {
        if (carryKey && carrySec > maxHoldSec * 1.5) {
          warnings.push(`Continuous same-photo carry ${carrySec.toFixed(1)}s on ${carryLabel}`);
        }
        carryKey = null;
        carrySec = 0;
        carryLabel = '';
      }
    }
  }
  if (carryKey && carrySec > maxHoldSec * 1.5) {
    warnings.push(`Continuous same-photo carry ${carrySec.toFixed(1)}s on ${carryLabel}`);
  }
}

const avgHold = totalCues > 0 ? totalDur / totalCues : 0;
console.log(`\n=== Step Into Sync Audit: ${slug} ===`);
console.log(`Total runtime:   ${totalDur.toFixed(1)}s (${(totalDur / 60).toFixed(1)} min)`);
console.log(`Total cues:      ${totalCues}`);
console.log(`Avg hold:        ${avgHold.toFixed(1)}s / visual`);
console.log(`Longest hold:    ${longestHold.sec.toFixed(1)}s -> ${longestHold.label}`);
console.log(`SVG scenes reg.: ${registeredSvgIds.size} (${[...registeredSvgIds].join(', ') || 'none'})`);
console.log(`Warnings:        ${warnings.length}`);
console.log(`Errors:          ${errors.length}`);

if (warnings.length) {
  console.log('\n--- Warnings ---');
  for (const w of warnings) console.log(`  ⚠ ${w}`);
}
if (errors.length) {
  console.log('\n--- Errors ---');
  for (const e of errors) console.log(`  ✗ ${e}`);
  process.exit(1);
}

console.log(`\n✅ Audit passed (${strict ? 'strict' : 'advisory'} mode).`);
