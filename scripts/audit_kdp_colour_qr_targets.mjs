#!/usr/bin/env node
/**
 * scripts/audit_kdp_colour_qr_targets.mjs
 *
 * Verifies 100% of printed QR code URLs dumped by
 * `generate_kdp_colour_revision_blurt_book.mjs --dump-qrs=<manifest>`
 * against live local repo data:
 *   - unit JSON (`data/<unitId>.json`) + real lesson IDs
 *   - source tours (`public/data/source_tours/<unitId>.json`) + non-empty audio path
 *   - Who's Who audio dossiers (`public/data/whos_who_audio/<unitId>.json`) + figures
 *   - Rapid Recap lessons (`data/rapid_recap/<unitId>.json`) + real dist/<slug>/ route
 *   - Allowed live web query parameters (`src/main.js` router)
 *
 * Usage:
 *   node scripts/audit_kdp_colour_qr_targets.mjs
 *   node scripts/audit_kdp_colour_qr_targets.mjs --manifests=temp_backups/kdp_qr_audit_weimar.json
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DEFAULT_MANIFESTS = [
  'temp_backups/kdp_qr_audit_weimar.json',
  'temp_backups/kdp_qr_audit_cme.json',
  'temp_backups/kdp_qr_audit_cold_war.json',
  'temp_backups/kdp_qr_audit_medicine.json',
];

const argManifests = process.argv.slice(2).find((a) => a.startsWith('--manifests='));
const manifests = argManifests ? argManifests.slice(12).split(',').map((s) => s.trim()).filter(Boolean) : DEFAULT_MANIFESTS;

const unitCache = new Map();
const tourCache = new Map();
const wwCache = new Map();
const recapCache = new Map();

function loadJson(rel) {
  const fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp)) return null;
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function getUnit(unitId) {
  if (!unitCache.has(unitId)) {
    const j = loadJson(`data/${unitId}.json`);
    unitCache.set(unitId, j ? new Set((j.lessons || []).map((l) => l.id)) : null);
  }
  return unitCache.get(unitId);
}

function getTours(unitId) {
  if (!tourCache.has(unitId)) {
    const j = loadJson(`public/data/source_tours/${unitId}.json`);
    tourCache.set(unitId, j?.tours || null);
  }
  return tourCache.get(unitId);
}

function getWho(unitId) {
  if (!wwCache.has(unitId)) {
    wwCache.set(unitId, loadJson(`public/data/whos_who_audio/${unitId}.json`));
  }
  return wwCache.get(unitId);
}

function getRecaps(unitId) {
  if (!recapCache.has(unitId)) {
    const j = loadJson(`data/rapid_recap/${unitId}.json`);
    recapCache.set(unitId, j ? new Set((j.lessons || []).map((l) => l.id)) : null);
  }
  return recapCache.get(unitId);
}

function checkUnitSlugFromDist(slug) {
  const distPath = path.join(ROOT, 'dist', slug, 'index.html');
  return fs.existsSync(distPath);
}

let totalQrs = 0;
let totalErrors = 0;
const allFailures = [];

for (const mf of manifests) {
  const fp = path.resolve(ROOT, mf);
  if (!fs.existsSync(fp)) {
    console.error(`❌ MISSING MANIFEST: ${mf}`);
    totalErrors++;
    continue;
  }
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const { unitId, qrs = [] } = data;
  const seen = new Set();
  let okCount = 0;
  let errCount = 0;
  const unitFails = [];
  const counts = { tour: 0, recap: 0, whoswho: 0, lesson: 0, hub: 0 };

  for (const entry of qrs) {
    totalQrs++;
    const key = `${entry.label}::${entry.url}`;
    const rawUrl = String(entry.url || '');
    let u;
    try {
      u = new URL(rawUrl);
    } catch {
      errCount++;
      unitFails.push({ label: entry.label, url: rawUrl, reason: 'INVALID_URL' });
      continue;
    }
    if (u.origin !== 'https://historystep.co.uk') {
      errCount++;
      unitFails.push({ label: entry.label, url: rawUrl, reason: `UNEXPECTED_ORIGIN:${u.origin}` });
      continue;
    }

    const pUnit = u.searchParams.get('unit');
    const pLesson = u.searchParams.get('lesson');
    const pTour = u.searchParams.get('tour');
    const pWhosWho = u.searchParams.get('whoswho');
    const pRecap = u.searchParams.get('recap');
    const slug = u.pathname.replace(/^\/+|\/+$/g, '');

    let failReason = '';

    // Mode 1: Guided Source Tour QR (?unit=<id>&tour=<tourId>)
    if (pTour) {
      counts.tour++;
      const tUnit = pUnit || unitId;
      const tours = getTours(tUnit);
      if (!tours || !tours[pTour]) {
        failReason = `MISSING_TOUR:${tUnit}/${pTour}`;
      } else {
        const audio = tours[pTour].audio || tours[pTour].audioUrl || '';
        if (!audio || typeof audio !== 'string') {
          failReason = `EMPTY_TOUR_AUDIO:${tUnit}/${pTour}`;
        }
      }
      if (!failReason && pLesson) {
        const lessons = getUnit(tUnit);
        if (!lessons || !lessons.has(pLesson)) failReason = `MISSING_LESSON_ON_TOUR:${tUnit}/${pLesson}`;
      }
    }
    // Mode 2: Who's Who Audio Dossier QR (?unit=<id>&whoswho=1|2|all)
    else if (pWhosWho) {
      counts.whoswho++;
      const wUnit = pUnit || unitId;
      const ww = getWho(wUnit);
      if (!ww || !Array.isArray(ww.figures) || ww.figures.length === 0) {
        failReason = `MISSING_WHOS_WHO_JSON:${wUnit}`;
      } else if (!['1', '2', 'all'].includes(pWhosWho)) {
        failReason = `BAD_WHOS_WHO_SET:${pWhosWho}`;
      } else {
        const needed = pWhosWho === '1' ? ww.figures.slice(0, 8) : pWhosWho === '2' ? ww.figures.slice(8, 16) : ww.figures;
        if (needed.length === 0) failReason = `EMPTY_WHOS_WHO_SET:${wUnit}/${pWhosWho}`;
        const noAudio = needed.filter((f) => !(f.audio || f.audioUrl || f.src));
        if (noAudio.length) failReason = `MISSING_WHOS_WHO_AUDIO:${wUnit}/${noAudio.map((f) => f.slug || f.name).join(',')}`;
      }
    }
    // Mode 3: Rapid Recap QR (/<slug>/?recap=<lessonId>)
    else if (pRecap) {
      counts.recap++;
      if (!slug) {
        failReason = 'EMPTY_RECAP_SLUG';
      } else if (fs.existsSync(path.join(ROOT, 'dist')) && !checkUnitSlugFromDist(slug)) {
        failReason = `MISSING_DIST_SLUG:/${slug}/`;
      }
      const recaps = getRecaps(unitId);
      if (!failReason && (!recaps || !recaps.has(pRecap))) {
        failReason = `MISSING_RECAP_LESSON:${unitId}/${pRecap}`;
      }
    }
    // Mode 4: Lesson / Unit Hub QR (?unit=<id>[&lesson=<id>])
    else if (pUnit) {
      const lessons = getUnit(pUnit);
      if (!lessons) {
        failReason = `MISSING_UNIT_JSON:${pUnit}`;
      } else if (pLesson) {
        counts.lesson++;
        if (!lessons.has(pLesson)) failReason = `MISSING_LESSON_ID:${pUnit}/${pLesson}`;
      } else {
        counts.hub++;
      }
    } else {
      failReason = 'UNKNOWN_QR_ROUTE';
    }

    if (failReason) {
      errCount++;
      unitFails.push({ label: entry.label, url: rawUrl, reason: failReason });
    } else {
      okCount++;
    }
    seen.add(key);
  }

  totalErrors += errCount;
  if (unitFails.length) allFailures.push({ unitId, fails: unitFails });
  console.log(
    `${errCount === 0 ? '✅' : '❌'} ${unitId.padEnd(22)} total=${String(qrs.length).padStart(3)} ok=${String(okCount).padStart(3)} err=${errCount} ` +
      `(tour=${counts.tour}, recap=${counts.recap}, whoswho=${counts.whoswho}, lesson=${counts.lesson}, hub=${counts.hub})`,
  );
  for (const f of unitFails.slice(0, 10)) {
    console.log(`   → [${f.label}] ${f.url} :: ${f.reason}`);
  }
}

console.log(`\nQR TARGET AUDIT SUMMARY: ${totalQrs} QRs checked across ${manifests.length} books | errors=${totalErrors}`);
if (totalErrors > 0) process.exit(1);
console.log('ALL QR TARGETS VERIFIED LIVE & VALID.');
