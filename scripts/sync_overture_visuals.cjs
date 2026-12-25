#!/usr/bin/env node
/**
 * scripts/sync_overture_visuals.cjs <unit_id ...>
 *
 * Visual-only sync from `data/unit_overtures_specs/<unit>.json` to
 * `public/data/source_tours/<unit>.json` at $0.00 TTS cost (leaves all
 * audio, scoreAudio, audioHash, scoreHash, durationSec, startSec,
 * speechStartSec, speechEndSec, durSec, and subtitle fields 100% untouched!).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../');
const SPECS_DIR = path.join(ROOT, 'data', 'unit_overtures_specs');
const TOURS_DIR = path.join(ROOT, 'public', 'data', 'source_tours');
const PUBLIC_DIR = path.join(ROOT, 'public');

const VISUAL_FIELDS = [
  'label',
  'eraBadge',
  'image',
  'compareImages',
  'fit',
  'objectPosition',
  'startScale',
  'scale',
  'originX',
  'originY',
  'isPullBack',
  'cutMode',
  'scoreDrop',
  'scoreGain',
];

function checkFile(rel, ctx) {
  if (!rel) return;
  const full = path.join(PUBLIC_DIR, String(rel).replace(/^\/+/, ''));
  if (!fs.existsSync(full)) {
    throw new Error(`[${ctx}] Missing image on disk: ${rel}`);
  }
}

const units = process.argv.slice(2).filter((a) => !a.startsWith('-'));
if (!units.length) {
  console.error('Usage: node scripts/sync_overture_visuals.cjs <unit_id ...>');
  process.exit(1);
}

for (const u of units) {
  const specPath = path.join(SPECS_DIR, `${u}.json`);
  const tourPath = path.join(TOURS_DIR, `${u}.json`);
  if (!fs.existsSync(specPath)) throw new Error(`Missing spec: ${specPath}`);
  if (!fs.existsSync(tourPath)) throw new Error(`Missing tour JSON: ${tourPath}`);

  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const doc = JSON.parse(fs.readFileSync(tourPath, 'utf8'));
  const tourKey =
    doc.tours?.[spec.id]
      ? spec.id
      : Object.keys(doc.tours || {}).find((k) => doc.tours[k]?.isOverture);

  if (!tourKey || !doc.tours?.[tourKey]) {
    throw new Error(`[${u}] Could not find overture tour key (spec.id=${spec.id})`);
  }

  const tour = doc.tours[tourKey];
  if (!Array.isArray(spec.beats) || !Array.isArray(tour.beats)) {
    throw new Error(`[${u}] Invalid beats array`);
  }
  if (spec.beats.length !== tour.beats.length) {
    throw new Error(
      `[${u}] Beat count mismatch: spec=${spec.beats.length} vs compiled=${tour.beats.length} — run compile_unit_overture.mjs instead.`
    );
  }

  // Root visual/metadata fields only (never touch audio/timing/hashes)
  if (spec.image) {
    checkFile(spec.image, `${u}.image`);
    tour.image = spec.image;
  }
  if (spec.credit) tour.credit = spec.credit;
  if (spec.openingTitle) tour.openingTitle = spec.openingTitle;
  if (spec.closingTitle) tour.closingTitle = spec.closingTitle;
  if (spec.endDilemma) tour.endDilemma = spec.endDilemma;

  for (let i = 0; i < spec.beats.length; i++) {
    const sb = spec.beats[i];
    const tb = tour.beats[i];
    if (sb.id !== tb.id) {
      throw new Error(`[${u}] Beat ID mismatch at index ${i}: spec=${sb.id} vs compiled=${tb.id}`);
    }
    checkFile(sb.image, `${u}.${sb.id}.image`);
    if (Array.isArray(sb.compareImages)) {
      sb.compareImages.forEach((ci, idx) => checkFile(ci?.image, `${u}.${sb.id}.compareImages[${idx}]`));
    }

    for (const f of VISUAL_FIELDS) {
      if (sb[f] !== undefined) {
        if (f === 'isPullBack' || f === 'scoreDrop') {
          if (sb[f]) tb[f] = true;
          else delete tb[f];
        } else {
          tb[f] = sb[f];
        }
      } else {
        delete tb[f];
      }
    }
  }

  fs.writeFileSync(tourPath, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  const dips = tour.beats.filter((b) => Array.isArray(b.compareImages) && b.compareImages.length === 2).length;
  console.log(`✅ [${u}] Visuals synced (tourKey=${tourKey}, ${tour.beats.length}b, D:${dips}, audioHash=${tour.audioHash})`);
}
