#!/usr/bin/env node
/**
 * Build Per-Unit Runtime Slices (`scripts/build_unit_runtime_slices.cjs`)
 *
 * Deterministically splits monolithic multi-unit catalogues into tiny per-unit JSON
 * slices under `public/data/unit_runtime/<unitId>.json`, plus generates the tiny
 * `src/data/museum_v2/audio_close_look_ids.js` index so `pilot_curated.js` never
 * statically bundles the 691 KB `audio_close_looks.js` payload.
 *
 * Wired into `npm run prebuild` and `scripts/build_database.cjs`.
 */

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'data', 'unit_runtime');
const MANIFEST_PATH = path.join(ROOT_DIR, 'public', 'data', 'infographics_manifest.json');
const AUDIO_IDS_OUT = path.join(ROOT_DIR, 'src', 'data', 'museum_v2', 'audio_close_look_ids.js');

function normalizeAssetPath(assetPath) {
  let s = String(assetPath || '').trim();
  if (!s) return '';
  s = s.split('?')[0].split('#')[0];
  try {
    s = decodeURIComponent(s);
  } catch (_) {}
  s = s.replace(/^https?:\/\/[^/]+/i, '');
  s = s.replace(/^\/+/, '');
  return s.toLowerCase();
}

function collectStringsFromObject(node, outSet) {
  if (!node) return;
  if (typeof node === 'string') {
    if (/\.(?:jpg|jpeg|png|webp|gif|svg)(?:[?#]|$)/i.test(node)) {
      outSet.add(node);
    }
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectStringsFromObject(item, outSet);
    return;
  }
  if (typeof node === 'object') {
    for (const val of Object.values(node)) collectStringsFromObject(val, outSet);
  }
}

function buildHtmlToPdfMapForEntry(cfg) {
  const out = {};
  if (!cfg || typeof cfg !== 'object') return out;
  const buckets = [
    cfg.textbook,
    cfg.workbook,
    cfg.retrieval,
    cfg.literaryAnthology,
    cfg.revisionGuide,
    cfg.schemeOfWork,
  ];
  for (const b of buckets) {
    if (!b) continue;
    if (b.htmlUrl && b.pdfUrl) out[b.htmlUrl] = b.pdfUrl;
    if (b.markSchemeHtmlUrl && b.markSchemePdfUrl) out[b.markSchemeHtmlUrl] = b.markSchemePdfUrl;
    if (Array.isArray(b.editions)) {
      for (const ed of b.editions) {
        if (ed.htmlUrl && ed.pdfUrl) out[ed.htmlUrl] = ed.pdfUrl;
        if (ed.msHtmlUrl && ed.msPdfUrl) out[ed.msHtmlUrl] = ed.msPdfUrl;
      }
    }
  }
  if (Array.isArray(cfg.worksheets)) {
    for (const ws of cfg.worksheets) {
      if (ws.htmlUrl && ws.pdfUrl) out[ws.htmlUrl] = ws.pdfUrl;
    }
  }
  return out;
}

function stripRelicsForJson(col) {
  if (!col || typeof col !== 'object') return null;
  return {
    unitId: col.unitId,
    title: col.title,
    era: col.era,
    keyStage: col.keyStage,
    ...(col.isBridgedCollection ? { isBridgedCollection: true } : {}),
    exhibits: Array.isArray(col.exhibits)
      ? col.exhibits.map((ex) => ({
          id: ex.id,
          tier: ex.tier,
          name: ex.name,
          date: ex.date,
          archive: ex.archive,
          museumId: ex.museumId,
          image: ex.image,
          ...(typeof ex.lessonIndex === 'number' ? { lessonIndex: ex.lessonIndex } : {}),
          ...(ex.lessonLink ? { lessonLink: ex.lessonLink } : {}),
          ...(ex.isSynthesisExhibit ? { isSynthesisExhibit: true } : {}),
          ...(ex.tone ? { tone: ex.tone } : {}),
          ...(ex.sourceUnitId ? { sourceUnitId: ex.sourceUnitId } : {}),
          ...(Array.isArray(ex.mysteryClues) && ex.mysteryClues.length > 0
            ? { mysteryClues: ex.mysteryClues }
            : {}),
        }))
      : [],
  };
}

async function main() {
  if (typeof globalThis.window === 'undefined') {
    globalThis.window = {
      location: { search: '', pathname: '/', origin: 'https://historystep.co.uk' },
      addEventListener: () => {},
      matchMedia: () => ({ matches: false }),
    };
  }
  const [catalogMod, relicsMod, wbMapMod, readerMod, audioMod] = await Promise.all([
    import(pathToFileURL(path.join(ROOT_DIR, 'src', 'data', 'unit_resources_catalog.js')).href),
    import(pathToFileURL(path.join(ROOT_DIR, 'src', 'data', 'unit_relics.js')).href),
    import(pathToFileURL(path.join(ROOT_DIR, 'src', 'engine', 'workbook_page_map.js')).href),
    import(pathToFileURL(path.join(ROOT_DIR, 'src', 'digital_textbook_reader.js')).href),
    import(pathToFileURL(path.join(ROOT_DIR, 'src', 'data', 'museum_v2', 'audio_close_looks.js')).href),
  ]);

  const UNIT_RESOURCES_CATALOG = catalogMod.UNIT_RESOURCES_CATALOG || {};
  const WORKBOOK_PAGE_MAP = wbMapMod.WORKBOOK_PAGE_MAP || {};
  const getUnitRelicCollection = relicsMod.getUnitRelicCollection;
  const findMuseumExhibitByImage = relicsMod.findMuseumExhibitByImage;
  const getLessonTextbookLocator = readerMod.getLessonTextbookLocator;
  const MUSEUM_V2_AUDIO_CLOSE_LOOKS = audioMod.MUSEUM_V2_AUDIO_CLOSE_LOOKS || {};

  // 1. Emit tiny `src/data/museum_v2/audio_close_look_ids.js`
  const audioIds = Object.keys(MUSEUM_V2_AUDIO_CLOSE_LOOKS)
    .filter((k) => {
      const tour = MUSEUM_V2_AUDIO_CLOSE_LOOKS[k];
      return Boolean(tour && Array.isArray(tour.beats) && tour.beats.length > 0);
    })
    .sort();
  const audioIdsSrc = `/**
 * Auto-generated by scripts/build_unit_runtime_slices.cjs — do not edit by hand.
 * Lightweight ID index so pilot_curated.js can show Audio Close-Look badges
 * without statically bundling the 691 KB audio_close_looks.js payload.
 */
export const MUSEUM_V2_AUDIO_CLOSE_LOOK_IDS = new Set(${JSON.stringify(audioIds)});
`;
  const existingAudioIds = fs.existsSync(AUDIO_IDS_OUT) ? fs.readFileSync(AUDIO_IDS_OUT, 'utf8') : '';
  if (existingAudioIds !== audioIdsSrc) {
    fs.writeFileSync(AUDIO_IDS_OUT, audioIdsSrc, 'utf8');
  }

  // 2. Load infographics manifest
  const infographicsManifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : {};

  // 3. Collect all canonical unit IDs (filter out metadata keys like 'generated_at')
  const manifestUnitIds = Object.entries(infographicsManifest)
    .filter(([, val]) => Array.isArray(val))
    .map(([key]) => key);
  const unitIds = new Set([
    ...Object.keys(UNIT_RESOURCES_CATALOG),
    ...Object.keys(WORKBOOK_PAGE_MAP),
    ...manifestUnitIds,
  ]);

  const unitJsonById = new Map();
  if (fs.existsSync(DATA_DIR)) {
    for (const file of fs.readdirSync(DATA_DIR)) {
      if (!file.endsWith('.json')) continue;
      const uid = file.replace(/\.json$/, '');
      if (
        uid.endsWith('_spec') ||
        [
          'banner_captions_patch',
          'curriculum_facts_manifest',
          'amazon_books_catalog',
          'r2_audio_sync_manifest',
          'r2_pdfs_sync_manifest',
          'temp_water_backup',
        ].includes(uid)
      ) {
        continue;
      }
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
        const unitData = parsed.data || parsed;
        if (unitData && (Array.isArray(unitData.lessons) || Array.isArray(unitData.subtopics))) {
          unitIds.add(uid);
          unitJsonById.set(uid, unitData);
        }
      } catch (_) {}
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  let written = 0;
  let totalBytes = 0;
  const generatedFiles = new Set();

  for (const uid of [...unitIds].sort()) {
    const unitData = unitJsonById.get(uid) || null;
    const lessons = Array.isArray(unitData?.lessons)
      ? unitData.lessons
      : Array.isArray(unitData?.subtopics)
        ? unitData.subtopics
        : [];

    const resources = UNIT_RESOURCES_CATALOG[uid] || null;
    const htmlToPdfMap = buildHtmlToPdfMapForEntry(resources);
    const workbookPageMap = WORKBOOK_PAGE_MAP[uid] || null;
    const rawRelics = typeof getUnitRelicCollection === 'function' ? getUnitRelicCollection(uid) : null;
    const relics = stripRelicsForJson(rawRelics);
    const infographics = Array.isArray(infographicsManifest[uid]) ? infographicsManifest[uid] : [];

    // Precompute textbook locators for every lesson in the unit
    const textbookLocators = lessons.map((lesson, idx) =>
      typeof getLessonTextbookLocator === 'function'
        ? getLessonTextbookLocator(uid, idx, lesson)
        : null,
    );

    // Precompute exact imageToExhibit map for every image in this unit's lessons + relics
    const imageToExhibit = {};
    const candidateImages = new Set();
    if (unitData) collectStringsFromObject(unitData, candidateImages);
    if (relics && Array.isArray(relics.exhibits)) {
      for (const ex of relics.exhibits) {
        if (ex.image) candidateImages.add(ex.image);
      }
    }
    for (const rawImg of candidateImages) {
      const normalized = normalizeAssetPath(rawImg);
      if (!normalized || imageToExhibit[normalized]) continue;
      // Also check unit-prefixed form for relative asset paths like "assets/..."
      let match = findMuseumExhibitByImage(rawImg, uid);
      if (!match && !rawImg.startsWith('/') && !rawImg.startsWith('http')) {
        match = findMuseumExhibitByImage(`/units/${uid}/${rawImg}`, uid);
      }
      if (match) {
        imageToExhibit[normalized] = {
          id: match.id,
          name: match.name,
          unitId: match.unitId,
          unitTitle: match.unitTitle || '',
          era: match.era || '',
          keyStage: match.keyStage || '',
          ...(match.tone ? { tone: match.tone } : {}),
          ...(typeof match.lessonIndex === 'number' ? { lessonIndex: match.lessonIndex } : {}),
        };
        const matchImgNorm = normalizeAssetPath(match.image);
        if (matchImgNorm && !imageToExhibit[matchImgNorm]) {
          imageToExhibit[matchImgNorm] = imageToExhibit[normalized];
        }
      }
    }

    const slice = {
      unitId: uid,
      resources,
      htmlToPdfMap,
      workbookPageMap,
      relics,
      imageToExhibit,
      infographics,
      textbookLocators,
    };

    const fileName = `${uid}.json`;
    const outPath = path.join(OUT_DIR, fileName);
    const jsonStr = JSON.stringify(slice);
    const prevStr = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : null;
    if (prevStr !== jsonStr) {
      fs.writeFileSync(outPath, jsonStr, 'utf8');
    }
    generatedFiles.add(fileName);
    totalBytes += Buffer.byteLength(jsonStr, 'utf8');
    written++;
  }

  // Clean any stale unit slice JSONs no longer in the canonical set
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith('.json') && !generatedFiles.has(f)) {
      fs.unlinkSync(path.join(OUT_DIR, f));
    }
  }

  console.log(
    `✅ Unit runtime slices ready: ${written} units (${(totalBytes / 1024).toFixed(1)} KB total, avg ${(totalBytes / 1024 / Math.max(1, written)).toFixed(1)} KB/unit) + ${audioIds.length} museum audio IDs.`,
  );
}

main().catch((err) => {
  console.error('❌ build_unit_runtime_slices.cjs failed:', err);
  process.exit(1);
});
