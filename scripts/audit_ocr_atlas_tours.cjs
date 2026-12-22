#!/usr/bin/env node
/**
 * scripts/audit_ocr_atlas_tours.cjs
 *
 * Permanent hard-fail craft & provenance gate for all OCR GCSE Ancient History
 * (J198) Guided Campaign Tours on HistoryStep.
 *
 * Usage:
 *   node scripts/audit_ocr_atlas_tours.cjs
 *   node scripts/audit_ocr_atlas_tours.cjs ocr_foundations_of_rome
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const ATLAS_JS = path.join(ROOT, 'src', 'ocr_ancient_atlas.js');
const EXPORTER_MJS = path.join(ROOT, 'scripts', 'export_ocr_atlas_tour_video.mjs');
const PUBLIC_DIR = path.join(ROOT, 'public');
const TOURS_DIR = path.join(PUBLIC_DIR, 'data', 'ocr_atlas_tours');

const ALL_UNITS = [
  'ocr_alexander',
  'ocr_persian_empire',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
];

const BANNED_IMAGES = new Set([
  'rome_cover_capitoline_wolf.jpg',
  'q09_rome_brutus_lictors_fasces_denarius.jpg',
]);

const DANGLING_STOPWORD_RE =
  /\b(the|a|an|of|to|in|on|at|by|for|with|from|and|or|as|i|who|that|his|her|their|its|is|was|were|be)\s*$/i;

const FORBIDDEN_TEXT_RE = /\bhinge\b/i;

function extractAtlasSiteNames(atlasSrc, unitId) {
  const secStart = atlasSrc.indexOf(`  ${unitId}: {`);
  if (secStart < 0) return [];
  const nextUnit = atlasSrc.indexOf('\n  ocr_', secStart + 10);
  const blockEnd = nextUnit > 0 ? nextUnit : atlasSrc.indexOf('};\n', secStart);
  const block = atlasSrc.slice(secStart, blockEnd > 0 ? blockEnd : atlasSrc.length);
  return [...block.matchAll(/name:\s*'([^']+)'/g)].map((m) => m[1]);
}

function auditExporterUrls(errors) {
  if (!fs.existsSync(EXPORTER_MJS)) {
    errors.push(`[exporter] Missing ${path.relative(ROOT, EXPORTER_MJS)}`);
    return;
  }
  const src = fs.readFileSync(EXPORTER_MJS, 'utf8');
  const fnStart = src.indexOf('function resolveUnitPageUrl');
  const fnEnd = fnStart >= 0 ? src.indexOf('\n}', fnStart) : -1;
  const block = fnStart >= 0 && fnEnd > fnStart ? src.slice(fnStart, fnEnd) : src;

  for (const unitId of ALL_UNITS) {
    const m = block.match(new RegExp(`${unitId}:\\s*['"]([^'"]+)['"]`));
    if (!m) {
      errors.push(`[exporter] Missing lesson route mapping for ${unitId}`);
      continue;
    }
    const route = m[1];
    const segs = route.split('/').filter(Boolean);
    if (segs.length < 2) {
      errors.push(`[exporter] ${unitId} maps to bare hub '${route}' (must be nested lesson route /<unit>/<lesson>/)`);
    }
  }
}

function auditUnit(unitId, atlasSrc, errors) {
  const tourPath = path.join(TOURS_DIR, `${unitId}.json`);
  if (!fs.existsSync(tourPath)) {
    errors.push(`[${unitId}] Missing tour JSON: ${tourPath}`);
    return;
  }

  const tour = JSON.parse(fs.readFileSync(tourPath, 'utf8'));
  const siteNames = extractAtlasSiteNames(atlasSrc, unitId);
  if (siteNames.length === 0) {
    errors.push(`[${unitId}] Could not parse sites from src/ocr_ancient_atlas.js`);
    return;
  }

  const seenIds = new Set();
  const seenLabels = new Set();
  let totalBeats = 0;
  let witnessBeats = 0;

  for (const ch of tour.chapters || []) {
    const prevProg = {};
    let prevImg = null;

    for (const b of ch.beats || []) {
      totalBeats += 1;
      const prefix = `[${unitId}:${b.id}]`;

      if (seenIds.has(b.id)) errors.push(`${prefix} Duplicate beat id`);
      seenIds.add(b.id);

      if (!b.label || !String(b.label).trim()) {
        errors.push(`${prefix} Missing beat label`);
      } else if (seenLabels.has(b.label)) {
        errors.push(`${prefix} Duplicate beat label '${b.label}'`);
      }
      seenLabels.add(b.label);

      if (!siteNames.includes(b.highlightSite)) {
        errors.push(`${prefix} Invalid highlightSite '${b.highlightSite}'`);
      }

      if (b.ttsEngine !== 'gemini-3.8-flash-tts') {
        errors.push(`${prefix} Invalid ttsEngine '${b.ttsEngine}' (expected gemini-3.8-flash-tts)`);
      }

      const dur = Number(b.durationSec || 0);
      if (!Number.isFinite(dur) || dur <= 0) {
        errors.push(`${prefix} Missing/invalid durationSec (${b.durationSec})`);
      }

      const isWitness = b.voiceKey !== 'classical_historian_female';
      if (isWitness) {
        witnessBeats += 1;
        if (!b.discussionPrompt || !String(b.discussionPrompt).trim()) {
          errors.push(`${prefix} Witness beat missing discussionPrompt`);
        }
        if (b.plate?.kind !== 'witness') {
          errors.push(`${prefix} Witness beat plate.kind must be 'witness'`);
        }
        if (!b.plate?.quote || !String(b.plate.quote).trim()) {
          errors.push(`${prefix} Witness beat missing plate.quote`);
        }
        if (!Array.isArray(b.plate?.quoteChunks) || b.plate.quoteChunks.length === 0) {
          errors.push(`${prefix} Witness beat missing plate.quoteChunks`);
        }
      }

      const img = b.plate?.image || null;
      if (img) {
        const diskPath = path.join(PUBLIC_DIR, img.replace(/^\/+/, ''));
        if (!fs.existsSync(diskPath)) {
          errors.push(`${prefix} Missing plate.image on disk: ${img}`);
        }
        if (BANNED_IMAGES.has(path.basename(diskPath))) {
          errors.push(`${prefix} Banned plate.image: ${img}`);
        }
        if (img === prevImg) {
          errors.push(`${prefix} Consecutive duplicate plate.image '${img}'`);
        }
      }
      prevImg = img;

      for (const [k, rawV] of Object.entries(b.routeProgress || {})) {
        const v = Number(rawV);
        if (prevProg[k] !== undefined && v < prevProg[k] - 0.005) {
          errors.push(`${prefix} Route backtrack on ${k}: ${prevProg[k]} -> ${v}`);
        }
        prevProg[k] = v;
      }

      let prevCueSec = -1;
      for (const c of b.mapCues || []) {
        if (!siteNames.includes(c.highlightSite)) {
          errors.push(`${prefix} Invalid mapCue highlightSite '${c.highlightSite}'`);
        }
        const atSec = Number(c.atSec);
        if (!Number.isFinite(atSec)) {
          errors.push(`${prefix} mapCue '${c.triggerPhrase}' missing numeric atSec`);
        } else {
          if (atSec < prevCueSec) {
            errors.push(`${prefix} mapCue '${c.triggerPhrase}' out of order (${atSec}s < ${prevCueSec}s)`);
          }
          if (dur > 0 && dur - atSec < 2.0) {
            errors.push(
              `${prefix} Late mapCue '${c.triggerPhrase}' at ${atSec}s / ${dur}s (${(dur - atSec).toFixed(2)}s left < 2.0s)`,
            );
          }
          prevCueSec = atSec;
        }
        for (const [k, rawV] of Object.entries(c.routeProgress || {})) {
          const v = Number(rawV);
          if (prevProg[k] !== undefined && v < prevProg[k] - 0.005) {
            errors.push(`${prefix} mapCue '${c.triggerPhrase}' route backtrack on ${k}: ${prevProg[k]} -> ${v}`);
          }
          prevProg[k] = v;
        }
      }

      const chunks = Array.isArray(b.captionChunks) ? b.captionChunks : [];
      for (let i = 0; i < chunks.length - 1; i += 1) {
        const txt = String(chunks[i]?.text || '').trim();
        if (DANGLING_STOPWORD_RE.test(txt)) {
          errors.push(`${prefix} Dangling captionChunks[${i}] ending: "...${txt.slice(-32)}"`);
        }
      }

      const rawJson = JSON.stringify(b);
      if (FORBIDDEN_TEXT_RE.test(rawJson)) {
        errors.push(`${prefix} Forbidden UI term ('Hinge') detected`);
      }
    }
  }

  const ratio = totalBeats > 0 ? witnessBeats / totalBeats : 0;
  if (ratio < 0.3) {
    errors.push(`[${unitId}] Witness ratio ${(ratio * 100).toFixed(1)}% < 30% minimum`);
  }

  console.log(
    `[audit_ocr_atlas_tours] ${unitId}: ${totalBeats} beats, ${witnessBeats} witness (${(ratio * 100).toFixed(1)}%)`,
  );
}

function main() {
  const argUnit = process.argv[2] ? process.argv[2].trim() : '';
  const targetUnits = argUnit ? [argUnit] : ALL_UNITS;
  const atlasSrc = fs.readFileSync(ATLAS_JS, 'utf8');
  const errors = [];

  for (const unitId of targetUnits) {
    auditUnit(unitId, atlasSrc, errors);
  }
  auditExporterUrls(errors);

  if (errors.length > 0) {
    console.error(`\nFAILED (${errors.length} violation(s)):`);
    for (const e of errors) console.error(`  ✗ ${e}`);
    process.exit(1);
  }

  console.log('\n✅ OCR Ancient Atlas Tour Craft Audit PASSED (0 violations).');
}

main();
