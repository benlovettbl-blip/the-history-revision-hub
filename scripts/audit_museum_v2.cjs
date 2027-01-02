#!/usr/bin/env node
/**
 * HistoryStep Museum V2 — Automated Quality, Rights & Safeguarding Gate
 *
 * Usage:
 *   node scripts/audit_museum_v2.cjs
 *   npm run audit:museum-v2
 *
 * Verifies all Museum V2 guardrails:
 *  1. Two-speed wallLabel word-count ceilings (<= 55w KS2, <= 70w KS3/GCSE)
 *  2. Zero banned V1 / artificial phrases across all curated copy
 *  3. Public asset existence (all exhibits) + commercial rights clearance (all curated exhibits)
 *  4. Multi-KS lesson bridge target existence in data/<unitId>.json
 *  5. Strict KS2 safeguarding isolation (lessons & connected links)
 *  6. Solemn exhibit protections (zero connected, zero incoming links, empty hideLabelPrompt)
 *  7. Zero third-party tile, font, or CDN URLs in museum_v2 runtime/data modules
 *  8. Cross-board shared Museum bridge validation
 *  9. 6/6 in-lesson plate wiring across canonical & bridged Museum units
 * 10. 100% curated V2 coverage & 100% Gemini Studio Audio Close-Look coverage (local or R2)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

const BANNED_PHRASES = [
  "what this object can't prove",
  'what this object can’t prove',
  'unidentified excavation find',
  'see / think / wonder',
  'see/think/wonder',
  'mystery mode',
  'converging origin',
  'solemn archival witness',
];

const FORBIDDEN_EXTERNAL_DOMAINS = [
  'cartocdn.com',
  'openstreetmap.org',
  'unpkg.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'mapbox.com',
  'leafletjs.com',
  'cdn.jsdelivr.net',
  'cdnjs.cloudflare.com',
];

function countWords(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function normalizeStr(s) {
  return String(s || '')
    .replace(/[\u2018\u2019]/g, "'")
    .toLowerCase();
}

function buildRightsIndex() {
  const dbPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  if (!fs.existsSync(dbPath)) {
    throw new Error('Missing scripts/master_rights_database.json');
  }
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const byPath = new Map();

  function ingestSources(sources) {
    if (!Array.isArray(sources)) return;
    for (const src of sources) {
      if (!src || !src.asset_path) continue;
      const key = String(src.asset_path).trim().replace(/^\/+/, '/').toLowerCase();
      const normKey = key.startsWith('/') ? key : `/${key}`;
      const existing = byPath.get(normKey);
      if (!existing || src.commercial_use_permitted === true) {
        byPath.set(normKey, src);
      }
    }
  }

  if (db.units && typeof db.units === 'object') {
    for (const unit of Object.values(db.units)) {
      ingestSources(unit?.sources);
    }
  }
  ingestSources(db.museum_exhibits);
  ingestSources(db.sources);
  return byPath;
}

async function main() {
  const errors = [];
  const warnings = [];

  const pilotMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'data', 'museum_v2', 'pilot_curated.js')).href
  );
  const bridgeMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'data', 'museum_v2', 'cross_board_bridges.js')).href
  );
  const audioMod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'data', 'museum_v2', 'audio_close_looks.js')).href
  );
  const ks1Mod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'utils', 'ks1_mode.js')).href
  );
  const ks2Mod = await import(
    pathToFileURL(path.join(ROOT, 'src', 'utils', 'ks2_mode.js')).href
  );

  const { MUSEUM_V2_CURATED, getMuseumV2Exhibits } = pilotMod;
  const { CROSS_BOARD_MUSEUM_BRIDGES } = bridgeMod;
  const { MUSEUM_V2_AUDIO_CLOSE_LOOKS } = audioMod;
  const { isKs1UnitId } = ks1Mod;
  const { isKs2UnitId } = ks2Mod;

  const rightsIndex = buildRightsIndex();
  const unitJsonCache = new Map();

  function getUnitLessonCount(unitId) {
    if (unitJsonCache.has(unitId)) return unitJsonCache.get(unitId);
    const jsonPath = path.join(ROOT, 'data', `${unitId}.json`);
    if (!fs.existsSync(jsonPath)) {
      unitJsonCache.set(unitId, -1);
      return -1;
    }
    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const count = Array.isArray(parsed.lessons) ? parsed.lessons.length : 0;
    unitJsonCache.set(unitId, count);
    return count;
  }

  if (typeof pilotMod.loadMuseumV2AudioCloseLook === 'function') {
    await pilotMod.loadMuseumV2AudioCloseLook('mwc_02');
  }
  const allExhibits = getMuseumV2Exhibits({ unitId: 'ALL', ks2Only: false });
  const curatedExhibits = allExhibits.filter((ex) => ex.isCuratedV2);
  const curatedMap = new Map(curatedExhibits.map((ex) => [ex.id, ex]));

  console.log(
    `Auditing Museum V2: ${curatedExhibits.length} curated exhibits / ${allExhibits.length} total active exhibits`
  );

  // Check all exhibit images exist on disk
  for (const ex of allExhibits) {
    const rel = String(ex.image || '').replace(/^\/+/, '');
    const full = path.join(ROOT, 'public', rel);
    if (!rel || !fs.existsSync(full)) {
      errors.push(`[${ex.id}] Missing public image asset: ${ex.image}`);
    }
  }

  // Check curated exhibits strictly
  for (const ex of curatedExhibits) {
    const rawCurated = MUSEUM_V2_CURATED[ex.id];
    const maxWords = ex.keyStage === 'KS1' ? 30 : ex.keyStage === 'KS2' ? 55 : 70;
    const wc = countWords(ex.wallLabel);
    if (wc === 0) {
      errors.push(`[${ex.id}] Empty wallLabel`);
    } else if (wc > maxWords) {
      errors.push(`[${ex.id}] wallLabel word count ${wc}w exceeds ${maxWords}w cap (${ex.keyStage})`);
    }
    if (ex.keyStage === 'KS1') {
      const ks1Blob = `${ex.title} ${ex.hook} ${ex.wallLabel} ${ex.hideLabelPrompt || ''} ${ex.grownUpNote || ''}`;
      if (/\b(?:Hinge|Provenance:|Exam Practice|SEN)\b/i.test(ks1Blob)) {
        errors.push(`[${ex.id}] Secondary jargon found in KS1 exhibit copy`);
      }
    }

    // Banned phrases across all narrative/UI copy
    const copyPieces = [
      ex.hook,
      ex.wallLabel,
      ex.hideLabelPrompt,
      ex.journey?.title,
      ex.journey?.subtitle,
      ...(ex.chapters || []).flatMap((c) => [c.heading, c.body]),
      ...(ex.journey?.stops || []).map((s) => `${s.label} ${s.note}`),
      ...(ex.journey?.branches || []).map((b) => `${b.label} ${b.note}`),
    ];
    for (const piece of copyPieces) {
      const norm = normalizeStr(piece);
      for (const banned of BANNED_PHRASES) {
        if (norm.includes(banned)) {
          errors.push(`[${ex.id}] Banned phrase "${banned}" found in curated copy`);
        }
      }
    }

    // Commercial rights clearance check
    const imgKey = String(ex.image || '').trim().replace(/^\/+/, '/').toLowerCase();
    const normImgKey = imgKey.startsWith('/') ? imgKey : `/${imgKey}`;
    const rightsEntry = rightsIndex.get(normImgKey);
    if (!rightsEntry) {
      errors.push(`[${ex.id}] Curated asset ${ex.image} missing from scripts/master_rights_database.json`);
    } else if (rightsEntry.commercial_use_permitted !== true) {
      errors.push(
        `[${ex.id}] Curated asset ${ex.image} has commercial_use_permitted=${rightsEntry.commercial_use_permitted}`
      );
    }

    // Live lesson bridge validation
    if (!Array.isArray(ex.lessons) || ex.lessons.length === 0) {
      errors.push(`[${ex.id}] Curated exhibit must link to at least 1 verified lesson`);
    } else {
      for (const link of ex.lessons) {
        const lessonCount = getUnitLessonCount(link.unitId);
        if (lessonCount < 0) {
          errors.push(`[${ex.id}] Lesson bridge references missing data/${link.unitId}.json`);
        } else if (
          typeof link.lessonIndex !== 'number' ||
          link.lessonIndex < 0 ||
          link.lessonIndex >= lessonCount
        ) {
          errors.push(
            `[${ex.id}] Lesson bridge ${link.unitId}[${link.lessonIndex}] out of range (0..${lessonCount - 1})`
          );
        }
        if (ex.keyStage === 'KS1' && !isKs1UnitId(link.unitId)) {
          errors.push(`[${ex.id}] KS1 safeguarding breach: KS1 exhibit links to non-KS1 unit ${link.unitId}`);
        }
        if (ex.keyStage === 'KS2' && !isKs2UnitId(link.unitId)) {
          errors.push(`[${ex.id}] KS2 safeguarding breach: KS2 exhibit links to non-KS2 unit ${link.unitId}`);
        }
      }
    }

    // Solemn safeguards
    if (ex.tone === 'solemn') {
      if ((rawCurated.connected || []).length > 0 || (ex.connected || []).length > 0) {
        errors.push(`[${ex.id}] Solemn exhibit must have zero connected objects`);
      }
      if (String(rawCurated.hideLabelPrompt || '').trim() !== '') {
        errors.push(`[${ex.id}] Solemn exhibit must keep hideLabelPrompt empty (Hide Label disabled)`);
      }
    }

    // Connected link validation (target existence, no solemn target, KS2 isolation)
    for (const conn of rawCurated.connected || []) {
      const target = curatedMap.get(conn.id);
      if (!target) {
        errors.push(`[${ex.id}] Connected exhibit "${conn.id}" is missing from curated exhibits`);
        continue;
      }
      if (target.tone === 'solemn') {
        errors.push(`[${ex.id}] Standard exhibit must never link into solemn exhibit "${conn.id}"`);
      }
      if (ex.keyStage === 'KS1' && target.keyStage !== 'KS1') {
        errors.push(`[${ex.id}] KS1 safeguarding breach: KS1 exhibit connects to ${target.keyStage} "${conn.id}"`);
      }
      if (ex.keyStage === 'KS2' && target.keyStage !== 'KS2') {
        errors.push(`[${ex.id}] KS2 safeguarding breach: KS2 exhibit connects to ${target.keyStage} "${conn.id}"`);
      }
    }

    // Coordinate & journey geometry validation
    const isValidCoordPair = (pair) =>
      Array.isArray(pair) &&
      pair.length === 2 &&
      typeof pair[0] === 'number' &&
      Number.isFinite(pair[0]) &&
      pair[0] >= -180 &&
      pair[0] <= 180 &&
      typeof pair[1] === 'number' &&
      Number.isFinite(pair[1]) &&
      pair[1] >= -85 &&
      pair[1] <= 85;

    if (ex.location?.coords && !isValidCoordPair(ex.location.coords)) {
      errors.push(`[${ex.id}] Invalid location.coords: ${JSON.stringify(ex.location.coords)}`);
    }

    if (ex.journey !== null) {
      if (!ex.journey || !Array.isArray(ex.journey.stops) || ex.journey.stops.length < 2) {
        errors.push(`[${ex.id}] Non-null journey must contain at least 2 stops`);
      } else {
        ex.journey.stops.forEach((st, sIdx) => {
          if (!isValidCoordPair(st?.coords)) {
            errors.push(`[${ex.id}] Invalid journey.stops[${sIdx}].coords: ${JSON.stringify(st?.coords)}`);
          }
        });
        (ex.journey.branches || []).forEach((br, bIdx) => {
          const pts = Array.isArray(br?.waypoints) && br.waypoints.length >= 2 ? br.waypoints : br?.coords;
          if (!Array.isArray(pts) || pts.length < 2) {
            errors.push(`[${ex.id}] journey.branches[${bIdx}] must provide at least 2 waypoints/coords`);
          } else {
            pts.forEach((pt, pIdx) => {
              if (!isValidCoordPair(pt)) {
                errors.push(`[${ex.id}] Invalid journey.branches[${bIdx}] point[${pIdx}]: ${JSON.stringify(pt)}`);
              }
            });
          }
        });
      }
    }
  }

  // Zero third-party network URLs / font / tile leaks in museum_v2 files
  const museumV2DataDir = path.join(ROOT, 'src', 'data', 'museum_v2');
  const collectJsFiles = (dir) => {
    if (!fs.existsSync(dir)) return [];
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...collectJsFiles(full));
      else if (entry.isFile() && entry.name.endsWith('.js')) out.push(full);
    }
    return out;
  };
  const filesToScan = [
    path.join(ROOT, 'src', 'engine', 'museum_v2.js'),
    path.join(ROOT, 'src', 'engine', 'museum_v2.css'),
    ...collectJsFiles(museumV2DataDir),
  ];
  for (const filePath of filesToScan) {
    if (!fs.existsSync(filePath)) {
      errors.push(`Missing V2 file: ${path.relative(ROOT, filePath)}`);
      continue;
    }
    const content = fs.readFileSync(filePath, 'utf8').toLowerCase();
    for (const domain of FORBIDDEN_EXTERNAL_DOMAINS) {
      if (content.includes(domain)) {
        errors.push(
          `Third-party network reference "${domain}" found in ${path.relative(ROOT, filePath)}`
        );
      }
    }
  }

  // Verify KS1 safeguard filter on getMuseumV2Exhibits({ ks1Only: true })
  const ks1Filtered = getMuseumV2Exhibits({ unitId: 'ALL', ks1Only: true });
  if (ks1Filtered.length < 24) {
    errors.push(`ks1Only filter returned only ${ks1Filtered.length} exhibits (expected >= 24)`);
  }
  for (const ex of ks1Filtered) {
    if (!isKs1UnitId(ex.unitId)) {
      errors.push(`ks1Only filter leaked non-KS1 unit: ${ex.unitId} (${ex.id})`);
    }
  }
  const shoahKs1Leak = getMuseumV2Exhibits({ unitId: 'the_shoah', ks1Only: true });
  if (shoahKs1Leak.length > 0) {
    errors.push(`ks1Only direct unit request leaked ${shoahKs1Leak.length} the_shoah exhibits`);
  }
  const ww2Ks1Leak = getMuseumV2Exhibits({ unitId: 'ks2_ww2', ks1Only: true });
  if (ww2Ks1Leak.length > 0) {
    errors.push(`ks1Only direct unit request leaked ${ww2Ks1Leak.length} ks2_ww2 exhibits`);
  }

  // Verify KS2 safeguard filter on getMuseumV2Exhibits({ ks2Only: true })
  const ks2Filtered = getMuseumV2Exhibits({ unitId: 'ALL', ks2Only: true });
  for (const ex of ks2Filtered) {
    if (!isKs2UnitId(ex.unitId)) {
      errors.push(`ks2Only filter leaked non-KS2 unit: ${ex.unitId} (${ex.id})`);
    }
  }
  const shoahKs2Leak = getMuseumV2Exhibits({ unitId: 'the_shoah', ks2Only: true });
  if (shoahKs2Leak.length > 0) {
    errors.push(`ks2Only direct unit request leaked ${shoahKs2Leak.length} the_shoah exhibits`);
  }

  // Gate 8: Validate all Cross-Board Shared Museum Bridges (6/6 exhibits, valid targets, zero KS1/KS2 leaks)
  const bridgeUnitIds = Object.keys(CROSS_BOARD_MUSEUM_BRIDGES || {});
  for (const bUid of bridgeUnitIds) {
    const bridge = CROSS_BOARD_MUSEUM_BRIDGES[bUid];
    if (isKs1UnitId(bUid) || isKs2UnitId(bUid)) {
      errors.push(`[bridge:${bUid}] Cross-board bridge must be KS4/GCSE/iGCSE only`);
    }
    const lessonCount = getUnitLessonCount(bUid);
    if (lessonCount < 0) {
      errors.push(`[bridge:${bUid}] Missing data/${bUid}.json`);
      continue;
    }
    if (!Array.isArray(bridge.exhibits) || bridge.exhibits.length !== 6) {
      errors.push(`[bridge:${bUid}] Expected exactly 6 bridged exhibits, got ${bridge.exhibits?.length || 0}`);
    }
    const seenBridgeIds = new Set();
    for (const slot of bridge.exhibits || []) {
      if (!curatedMap.has(slot.exhibitId)) {
        errors.push(`[bridge:${bUid}] Unknown curated exhibitId "${slot.exhibitId}"`);
      }
      if (seenBridgeIds.has(slot.exhibitId)) {
        errors.push(`[bridge:${bUid}] Duplicate exhibitId "${slot.exhibitId}"`);
      }
      seenBridgeIds.add(slot.exhibitId);
      if (typeof slot.lessonIndex !== 'number' || slot.lessonIndex < 0 || slot.lessonIndex >= lessonCount) {
        errors.push(`[bridge:${bUid}] lessonIndex ${slot.lessonIndex} out of range for ${slot.exhibitId}`);
      }
    }
    const ks2BridgeLeak = getMuseumV2Exhibits({ unitId: bUid, ks2Only: true });
    if (ks2BridgeLeak.length > 0) {
      errors.push(`[bridge:${bUid}] ks2Only leaked ${ks2BridgeLeak.length} bridged exhibits`);
    }
    const scoped = getMuseumV2Exhibits({ unitId: bUid, ks2Only: false });
    if (scoped.length !== 6) {
      errors.push(`[bridge:${bUid}] Single-unit Museum V2 view returned ${scoped.length} exhibits (expected 6)`);
    }
  }

  // Gate 9: Enforce 6/6 In-Lesson Plate Wiring across all canonical KS2/KS3/GCSE + bridged KS4 Museum units
  const collectUnitLessonImagePaths = (uid) => {
    const p = path.join(ROOT, 'data', `${uid}.json`);
    if (!fs.existsSync(p)) return new Set();
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    const out = new Set();
    for (const l of d.lessons || []) {
      for (const b of l.narrative_blocks || []) {
        if (b.image) out.add(String(b.image).trim().replace(/^\/+/, '').toLowerCase());
        for (const t of b.plate_tabs || []) {
          if (t?.image) out.add(String(t.image).trim().replace(/^\/+/, '').toLowerCase());
        }
      }
    }
    return out;
  };

  const canonicalNonKs1Units = Array.from(
    new Set(allExhibits.filter((e) => e.keyStage !== 'KS1' && e.unitId !== 'the_shoah').map((e) => e.unitId))
  );
  let totalInLessonSlots = 0;
  let wiredInLessonSlots = 0;

  for (const uid of [...canonicalNonKs1Units, ...bridgeUnitIds]) {
    const unitImgs = collectUnitLessonImagePaths(uid);
    const unitExList = getMuseumV2Exhibits({ unitId: uid, ks2Only: false });
    for (const ex of unitExList) {
      totalInLessonSlots++;
      const normImg = String(ex.image || '').trim().replace(/^\/+/, '').toLowerCase();
      if (unitImgs.has(normImg)) {
        wiredInLessonSlots++;
      } else {
        errors.push(`[in-lesson:${uid}] Museum exhibit "${ex.id}" (${ex.image}) is not wired into any narrative_block plate/tab in data/${uid}.json`);
      }
    }
  }

  // Gate 10: Enforce 100% Curated V2 & 100% Gemini Studio Audio Close-Look Coverage
  const specsPath = path.join(ROOT, 'data', 'museum_v2_tours_specs.json');
  const specsData = fs.existsSync(specsPath) ? JSON.parse(fs.readFileSync(specsPath, 'utf8')) : { tours: [] };
  const specIds = new Set((specsData.tours || []).map((t) => t.id));
  const r2ManifestPath = path.join(ROOT, 'data', 'r2_audio_sync_manifest.json');
  const r2Manifest = fs.existsSync(r2ManifestPath) ? JSON.parse(fs.readFileSync(r2ManifestPath, 'utf8')) : {};
  const r2Files = r2Manifest.files || r2Manifest || {};
  let audioOkCount = 0;

  for (const ex of allExhibits) {
    let ok = true;
    if (!ex.isCuratedV2) {
      errors.push(`[${ex.id}] Exhibit is running on V1 fallback (missing Museum V2 sidecar curation)`);
      ok = false;
    }
    if (!specIds.has(ex.id)) {
      errors.push(`[${ex.id}] Missing tour spec in data/museum_v2_tours_specs.json`);
      ok = false;
    }
    const tour = MUSEUM_V2_AUDIO_CLOSE_LOOKS[ex.id];
    if (!tour || !ex.storyTour || !Array.isArray(tour.beats) || tour.beats.length < 2 || !(tour.durationSec > 5)) {
      errors.push(`[${ex.id}] Missing or invalid Audio Close-Look entry in audio_close_looks.js`);
      ok = false;
    } else if (tour.engine !== 'gemini_studio') {
      errors.push(`[${ex.id}] Audio Close-Look engine is "${tour.engine}", expected "gemini_studio"`);
      ok = false;
    }
    const localMp3 = path.join(ROOT, 'public', 'audio', 'museum_tours', `${ex.id}.mp3`);
    const r2Key = `audio/museum_tours/${ex.id}.mp3`;
    if (!fs.existsSync(localMp3) && !r2Files[r2Key]) {
      errors.push(`[${ex.id}] Audio Close-Look MP3 missing locally and from data/r2_audio_sync_manifest.json`);
      ok = false;
    }
    if (ok) audioOkCount++;
  }

  if (warnings.length > 0) {
    console.warn('\nWarnings:');
    warnings.forEach((w) => console.warn(`  - ${w}`));
  }

  if (errors.length > 0) {
    console.error(`\nFAIL: ${errors.length} Museum V2 guardrail violation(s):`);
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log(
    `\nPASS: All ${curatedExhibits.length} curated exhibits, ${audioOkCount}/${allExhibits.length} Gemini Studio Audio Close-Looks, ${bridgeUnitIds.length} cross-board bridges, and ${wiredInLessonSlots}/${totalInLessonSlots} in-lesson Museum deep-link slots passed Museum V2 guardrails (0 errors).`
  );
}

main().catch((err) => {
  console.error('Audit script crashed:', err);
  process.exit(1);
});
