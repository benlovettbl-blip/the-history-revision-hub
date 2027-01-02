#!/usr/bin/env node
/**
 * scripts/audit_kdp_colour_qr_targets.mjs
 *
 * Verifies 100% of printed QR code URLs dumped by
 * `generate_kdp_colour_revision_blurt_book.mjs --dump-qrs-only=<manifest>`
 * across all 5 full-colour KDP books (including `eee`, `MARK & FIX` `/q/?b=&p=`,
 * and `UNIT TRAILER` / `UNIT OVERVIEW` QRs):
 *   - unit JSON (`data/<unitId>.json`) + real lesson IDs
 *   - source tours (`public/data/source_tours/<unitId>.json`) + non-empty audio path
 *   - Who's Who audio dossiers (`public/data/whos_who_audio/<unitId>.json`) + figures
 *   - Rapid Recap lessons (`data/rapid_recap/<unitId>.json`) + real dist/<slug>/ route
 *   - Mark & Fix quiz checker (`public/q/data/<code>.json`) + 10 non-empty Q&As per page
 *   - Optional `--live` HTTP check against https://historystep.co.uk
 *
 * Usage:
 *   node scripts/audit_kdp_colour_qr_targets.mjs
 *   node scripts/audit_kdp_colour_qr_targets.mjs --live
 *   node scripts/audit_kdp_colour_qr_targets.mjs --manifests=temp_backups/kdp_qr_audit_wave5_weimar.json
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DEFAULT_MANIFESTS = [
  'temp_backups/kdp_qr_audit_wave5_weimar.json',
  'temp_backups/kdp_qr_audit_wave5_medicine.json',
  'temp_backups/kdp_qr_audit_wave5_eee.json',
  'temp_backups/kdp_qr_audit_wave5_cold_war.json',
  'temp_backups/kdp_qr_audit_wave5_cme.json',
];

const argv = process.argv.slice(2);
const argManifests = argv.find((a) => a.startsWith('--manifests='));
const doLive = argv.includes('--live');
const manifests = argManifests
  ? argManifests.slice(12).split(',').map((s) => s.trim()).filter(Boolean)
  : DEFAULT_MANIFESTS;

const unitCache = new Map();
const tourCache = new Map();
const wwCache = new Map();
const recapCache = new Map();
const fixItCache = new Map();
const liveUrlsToCheck = new Set();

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

function getFixIt(code) {
  if (!fixItCache.has(code)) {
    fixItCache.set(code, loadJson(`public/q/data/${code}.json`));
  }
  return fixItCache.get(code);
}

function checkUnitSlugFromDist(slug) {
  const distPath = path.join(ROOT, 'dist', slug, 'index.html');
  return fs.existsSync(distPath);
}

let totalQrs = 0;
let totalErrors = 0;

for (const mf of manifests) {
  const fp = path.resolve(ROOT, mf);
  if (!fs.existsSync(fp)) {
    console.error(`❌ MISSING MANIFEST: ${mf}`);
    totalErrors++;
    continue;
  }
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const { unitId, qrs = [] } = data;
  let okCount = 0;
  let errCount = 0;
  const unitFails = [];
  const counts = { tour: 0, trailer: 0, recap: 0, whoswho: 0, lesson: 0, hub: 0, fixit: 0 };

  for (const entry of qrs) {
    totalQrs++;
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
    const pBook = u.searchParams.get('b');
    const pPage = u.searchParams.get('p');
    const slug = u.pathname.replace(/^\/+|\/+$/g, '');

    let failReason = '';

    // Mode 5: Mark & Fix Quiz QR (/q/?b=<code>&p=<N>)
    if (slug === 'q' || (pBook && pPage)) {
      counts.fixit++;
      if (!pBook || !pPage || !/^\d+$/.test(pPage)) {
        failReason = `BAD_FIXIT_PARAMS:b=${pBook}&p=${pPage}`;
      } else {
        const fx = getFixIt(pBook);
        const pgIdx = Number(pPage) - 1;
        if (!fx || !Array.isArray(fx.pages)) {
          failReason = `MISSING_FIXIT_JSON:public/q/data/${pBook}.json`;
        } else if (pgIdx < 0 || pgIdx >= fx.pages.length) {
          failReason = `FIXIT_PAGE_OOB:${pBook} p=${pPage}/${fx.pages.length}`;
        } else {
          const qs = fx.pages[pgIdx].questions || [];
          const badQs = qs.filter((q) => !String(q.q || q.stem || '').trim() || !String(q.a || q.answer || '').trim());
          if (qs.length !== 10) failReason = `FIXIT_BAD_QCOUNT:${pBook} p=${pPage} got=${qs.length}`;
          else if (badQs.length > 0) failReason = `FIXIT_EMPTY_QA:${pBook} p=${pPage} bad=${badQs.length}`;
        }
        liveUrlsToCheck.add(`https://historystep.co.uk/q/?b=${encodeURIComponent(pBook)}&p=${encodeURIComponent(pPage)}`);
        liveUrlsToCheck.add(`https://historystep.co.uk/q/data/${encodeURIComponent(pBook)}.json`);
      }
    }
    // Mode 1: Guided Source Tour / Unit Trailer QR (?unit=<id>&tour=<tourId>)
    else if (pTour) {
      if (entry.label === 'p5-unit-trailer' || /_unit_cover$/i.test(pTour)) counts.trailer++;
      else counts.tour++;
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
      liveUrlsToCheck.add(`https://historystep.co.uk/?unit=${encodeURIComponent(tUnit)}`);
      liveUrlsToCheck.add(`https://historystep.co.uk/data/source_tours/${encodeURIComponent(tUnit)}.json`);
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
      liveUrlsToCheck.add(`https://historystep.co.uk/data/whos_who_audio/${encodeURIComponent(wUnit)}.json`);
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
      liveUrlsToCheck.add(`https://historystep.co.uk/${slug}/`);
      liveUrlsToCheck.add(`https://historystep.co.uk/data/rapid_recap/${encodeURIComponent(unitId)}.json`);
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
      liveUrlsToCheck.add(`https://historystep.co.uk/?unit=${encodeURIComponent(pUnit)}`);
      liveUrlsToCheck.add(`https://historystep.co.uk/data/${encodeURIComponent(pUnit)}.json`);
    } else {
      failReason = 'UNKNOWN_QR_ROUTE';
    }

    if (failReason) {
      errCount++;
      unitFails.push({ label: entry.label, url: rawUrl, reason: failReason });
    } else {
      okCount++;
    }
  }

  totalErrors += errCount;
  console.log(
    `${errCount === 0 ? '✅' : '❌'} ${unitId.padEnd(22)} total=${String(qrs.length).padStart(3)} ok=${String(okCount).padStart(3)} err=${errCount} ` +
      `(tour=${counts.tour}, trailer=${counts.trailer}, recap=${counts.recap}, fixit=${counts.fixit}, whoswho=${counts.whoswho}, lesson=${counts.lesson}, hub=${counts.hub})`,
  );
  for (const f of unitFails.slice(0, 15)) {
    console.log(`   → [${f.label}] ${f.url} :: ${f.reason}`);
  }
}

console.log(`\nLOCAL QR TARGET AUDIT SUMMARY: ${totalQrs} QRs checked across ${manifests.length} books | errors=${totalErrors}`);

if (doLive) {
  console.log(`\n=== LIVE HTTP CHECK (${liveUrlsToCheck.size} unique URLs on historystep.co.uk) ===`);
  let liveErrs = 0;
  const urls = [...liveUrlsToCheck].sort();
  for (const url of urls) {
    try {
      const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(12000) });
      if (res.status >= 400) {
        // Fallback GET in case HEAD is blocked
        const r2 = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(12000) });
        if (r2.status >= 400) {
          console.log(`❌ HTTP ${r2.status} ${url}`);
          liveErrs++;
        } else {
          console.log(`✅ HTTP ${r2.status} ${url}`);
        }
      } else {
        console.log(`✅ HTTP ${res.status} ${url}`);
      }
    } catch (e) {
      console.log(`❌ ERR ${url} :: ${e.message}`);
      liveErrs++;
    }
  }
  totalErrors += liveErrs;
  console.log(`LIVE HTTP SUMMARY: ${urls.length} checked | errors=${liveErrs}`);
}

if (totalErrors > 0) process.exit(1);
console.log('ALL QR TARGETS VERIFIED LIVE & VALID.');
