/**
 * Per-Unit Runtime Slice Loader (`src/data/unit_runtime_loader.js`)
 *
 * Loads tiny per-unit JSON slices (`/data/unit_runtime/<unitId>.json`) containing:
 *   - `resources`       (from UNIT_RESOURCES_CATALOG[unitId])
 *   - `htmlToPdfMap`    (exact HTML -> PDF map for the unit)
 *   - `workbookPageMap` (from WORKBOOK_PAGE_MAP[unitId])
 *   - `relics`          (from getUnitRelicCollection(unitId))
 *   - `imageToExhibit`  (exact normalized asset path -> exhibit ref for plate badges)
 *   - `infographics`    (from infographics_manifest.json[unitId])
 *   - `textbookLocators`(from getLessonTextbookLocator for each lesson)
 *
 * Keeps lesson & course hub loads ultra-lean while falling back transparently
 * to full multi-unit catalogs whenever those modules have been loaded (e.g.
 * Department Portal, Global Museum, Keyword Search, Workbooks Zone).
 */

import { registerHtmlToPdfMappings } from './staff_access.js';
import { resolveOriginalAssetPath } from '../engine/assets.js';

export {
  STORAGE_TEACHER_VIEW,
  isStaffModeActive,
  PUBLIC_PDF_UNIT_ALLOWLIST,
  canAccessAnyFullPdfs,
  canAccessUnitPdfs,
  resolveCanonicalPdfUrl,
  registerHtmlToPdfMappings,
} from './staff_access.js';

export const EXCLUDED_MUSEUM_UNITS = new Set(['the_shoah']);

export function isMuseumExcludedUnit(unitId) {
  const clean = String(unitId || '').trim().toLowerCase();
  return EXCLUDED_MUSEUM_UNITS.has(clean);
}

const MULTI_BOOKLET_WORKBOOK_UNITS = new Set([
  'american_west',
  'anglo_saxon_norman',
  'aqa_health_people',
  'aqa_power_people',
  'aqa_migration_empires',
  'richard_and_john',
  'henry_viii_ministers',
  'cme_new',
  'crime_punishment',
  'edexcel_medicine',
  'eee',
  'gcse_cold_war',
  'usa',
  'russia_soviet_union',
  'weimar_nazi_germany',
  'maos_china',
  'ocr_persian_empire',
  'ocr_alexander',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
]);

const unitSliceCache = new Map();
const unitSlicePromises = new Map();

// Optional full-catalog fallbacks registered automatically if/when those heavy modules load
let fullResourcesCatalogRef = null;
let fullWorkbookPageMapRef = null;
let fullRelicsHooksRef = null;

export function registerFullUnitResourcesCatalog(catalogObj) {
  if (catalogObj && typeof catalogObj === 'object') {
    fullResourcesCatalogRef = catalogObj;
  }
}

export function registerFullWorkbookPageMap(mapObj) {
  if (mapObj && typeof mapObj === 'object') {
    fullWorkbookPageMapRef = mapObj;
  }
}

export function registerFullUnitRelicsHooks(hooks) {
  if (hooks && typeof hooks === 'object') {
    fullRelicsHooksRef = hooks;
  }
}

function normalizeUnitAlias(unitId) {
  const clean = String(unitId || '').trim();
  if (clean === 'gcse_middle_east_1945_1995') return 'cme_new';
  return clean;
}

export function normalizeMuseumAssetPath(assetPath) {
  let s = String(resolveOriginalAssetPath(assetPath) || '').trim();
  if (!s) return '';
  s = s.split('?')[0].split('#')[0];
  try {
    s = decodeURIComponent(s);
  } catch (_) {}
  s = s.replace(/^https?:\/\/[^/]+/i, '');
  s = s.replace(/^\/+/, '');
  return s.toLowerCase();
}

/**
 * Lightweight synchronous infographic lookup backed by per-unit runtime slices
 * (`window.__INFOGRAPHICS_MANIFEST__`) so Course Hubs & lesson cards show 2-Min
 * Story pills immediately without eagerly loading the 160 KB infographic_viewer.js.
 */
export function getLessonInfographicsSyncLite(unitId, lessonIdOrIndex) {
  const isKs2 = unitId === 'ks2_ww2' || String(unitId || '').startsWith('ks2');
  const manifest = typeof window !== 'undefined' && window.__INFOGRAPHICS_MANIFEST__;
  const unitList = manifest && unitId && Array.isArray(manifest[unitId]) ? manifest[unitId] : [];
  const targetStr = String(lessonIdOrIndex ?? '').trim();
  const normalizedTarget = targetStr.replace(/^lesson_/i, '');
  if (unitList.length > 0 && targetStr) {
    const matched = unitList.filter((item) => {
      if (isKs2 && item?.type !== 'visual_story_sheet') return false;
      const hasMedia =
        (item && item.image && String(item.image).trim().length > 0) ||
        (item && item.interactiveUrl && String(item.interactiveUrl).trim().length > 0);
      if (!hasMedia) return false;
      if (item.lessonId) {
        if (item.lessonId === targetStr) return true;
        if (item.lessonId === `lesson_${targetStr}`) return true;
        if (`lesson_${item.lessonId}` === targetStr) return true;
        if (item.lessonId.replace(/^lesson_/i, '') === normalizedTarget) return true;
      }
      if (Array.isArray(item.lessonIds)) {
        if (item.lessonIds.includes(targetStr)) return true;
        if (item.lessonIds.includes(`lesson_${targetStr}`)) return true;
        if (item.lessonIds.some((id) => String(id || '').replace(/^lesson_/i, '') === normalizedTarget)) {
          return true;
        }
      }
      return false;
    });
    if (matched.length > 0) return matched;
  }
  return [];
}

export function getLessonInfographicCountLite(unitId, lessonIdOrIndex) {
  return getLessonInfographicsSyncLite(unitId, lessonIdOrIndex).length;
}

function hydrateUnitSlice(unitId, slice) {
  if (!unitId || !slice || typeof slice !== 'object') return null;
  const canonicalId = normalizeUnitAlias(unitId);
  unitSliceCache.set(canonicalId, slice);
  if (unitId !== canonicalId) unitSliceCache.set(unitId, slice);

  if (slice.htmlToPdfMap) {
    registerHtmlToPdfMappings(slice.htmlToPdfMap);
  }

  // Populate per-unit infographics synchronously without forcing the 1.25 MB full manifest fetch
  if (typeof window !== 'undefined' && Array.isArray(slice.infographics)) {
    window.__INFOGRAPHICS_MANIFEST__ = window.__INFOGRAPHICS_MANIFEST__ || {};
    if (!window.__INFOGRAPHICS_MANIFEST__[canonicalId]) {
      window.__INFOGRAPHICS_MANIFEST__[canonicalId] = slice.infographics;
    }
    if (unitId !== canonicalId && !window.__INFOGRAPHICS_MANIFEST__[unitId]) {
      window.__INFOGRAPHICS_MANIFEST__[unitId] = slice.infographics;
    }
  }

  return slice;
}

export function getUnitRuntimeSliceSync(unitId) {
  const clean = normalizeUnitAlias(unitId);
  if (!clean) return null;
  return unitSliceCache.get(clean) || null;
}

export async function ensureUnitRuntimeSlice(unitId) {
  const clean = normalizeUnitAlias(unitId);
  if (!clean || clean.toLowerCase() === 'all') return null;
  if (unitSliceCache.has(clean)) return unitSliceCache.get(clean);
  if (unitSlicePromises.has(clean)) return unitSlicePromises.get(clean);

  const p = (async () => {
    try {
      const bootMap = typeof window !== 'undefined' ? window.__initialUnitRuntimeMap : null;
      const isDevServer = Boolean(import.meta.env && import.meta.env.DEV);
      const preflight = !isDevServer && bootMap && bootMap[clean] ? await bootMap[clean] : null;
      const raw =
        preflight ||
        (await fetch(
          `/data/unit_runtime/${encodeURIComponent(clean)}.json`,
          isDevServer ? { cache: 'no-store' } : undefined,
        ).then((r) => (r.ok ? r.json() : null)));
      if (raw && typeof raw === 'object') {
        return hydrateUnitSlice(clean, raw);
      }
    } catch (err) {
      console.warn(`[RuntimeSlice] Could not load slice for ${clean}:`, err);
    }
    return null;
  })().finally(() => {
    unitSlicePromises.delete(clean);
  });

  unitSlicePromises.set(clean, p);
  return p;
}

// ============================================================================
// 1. Unit Resources Catalog Accessors (per-unit slice + full-catalog fallback)
// ============================================================================
export function getUnitCatalogEntrySync(unitId) {
  const clean = normalizeUnitAlias(unitId);
  if (!clean) return null;
  const slice = unitSliceCache.get(clean);
  if (slice && slice.resources) return slice.resources;
  if (fullResourcesCatalogRef && fullResourcesCatalogRef[clean]) {
    return fullResourcesCatalogRef[clean];
  }
  return null;
}

// ============================================================================
// 2. Workbook Page Map Accessors (exact parity with workbook_page_map.js)
// ============================================================================
export function getWorkbookUnitMapSync(unitId) {
  const clean = normalizeUnitAlias(unitId);
  if (!clean) return null;
  const slice = unitSliceCache.get(clean);
  if (slice && slice.workbookPageMap) return slice.workbookPageMap;
  if (fullWorkbookPageMapRef && fullWorkbookPageMapRef[clean]) {
    return fullWorkbookPageMapRef[clean];
  }
  if (typeof window !== 'undefined' && window.WORKBOOK_PAGE_MAP && window.WORKBOOK_PAGE_MAP[clean]) {
    return window.WORKBOOK_PAGE_MAP[clean];
  }
  return null;
}

export function getWorkbookPageAnchorSync(unitId, lessonOrId, fallbackIdx = 0) {
  if (!unitId) return null;
  const unitMap = getWorkbookUnitMapSync(unitId);
  if (!unitMap) return null;

  let lessonKey = '';
  if (typeof lessonOrId === 'string') {
    lessonKey = lessonOrId;
  } else if (lessonOrId && lessonOrId.id) {
    lessonKey = lessonOrId.id;
  } else {
    lessonKey = 'lesson_' + (fallbackIdx + 1);
  }

  let entry = unitMap[lessonKey];
  if (!entry) {
    entry = Object.values(unitMap).find((e) => e.lessonIndex === fallbackIdx);
  }
  if (!entry) return null;

  const isMultiBooklet = MULTI_BOOKLET_WORKBOOK_UNITS.has(normalizeUnitAlias(unitId));
  const spreadLabel =
    entry.spread ||
    (entry.endPage && entry.endPage !== entry.page
      ? `pp. ${entry.page}–${entry.endPage}`
      : `Page ${entry.page}`);

  if (isMultiBooklet && entry.booklet) {
    return {
      page: entry.page,
      endPage: entry.endPage || entry.page,
      spread: spreadLabel,
      booklet: entry.booklet,
      label: `${spreadLabel} (${entry.booklet})`,
      shortLabel: spreadLabel,
    };
  }
  return {
    page: entry.page,
    endPage: entry.endPage || entry.page,
    spread: spreadLabel,
    booklet: 'Workbook',
    label: spreadLabel,
    shortLabel: spreadLabel,
  };
}

export function getWorkbookTaskAnchorSync(unitId, lessonOrId, fallbackIdx = 0) {
  if (!unitId) return null;
  const unitMap = getWorkbookUnitMapSync(unitId);
  if (!unitMap) return null;

  let lessonKey = '';
  if (typeof lessonOrId === 'string') {
    lessonKey = lessonOrId;
  } else if (lessonOrId && lessonOrId.id) {
    lessonKey = lessonOrId.id;
  } else {
    lessonKey = 'lesson_' + (fallbackIdx + 1);
  }

  let entry = unitMap[lessonKey];
  if (!entry) {
    entry = Object.values(unitMap).find((e) => e.lessonIndex === fallbackIdx);
  }
  if (!entry) return null;

  const page = Number(entry.page);
  const endPage = Number(entry.endPage || page);
  const spread =
    entry.spread || (endPage && endPage !== page ? `pp. ${page}–${endPage}` : `p. ${page}`);

  let notesPages = entry.notesPages;
  let taskPage = entry.taskPage;
  let writingPage = entry.writingPage;
  let taskSpread = entry.taskSpread;

  if (endPage - page === 3) {
    if (!notesPages) notesPages = `pp. ${page}–${page + 1}`;
    if (!taskPage) taskPage = page + 2;
    if (!writingPage) writingPage = endPage;
    if (!taskSpread) taskSpread = `pp. ${taskPage}–${writingPage}`;
  } else if (endPage - page === 1) {
    if (!notesPages) notesPages = `p. ${page}`;
    if (!taskPage) taskPage = endPage;
    if (!writingPage) writingPage = endPage;
    if (!taskSpread) taskSpread = `p. ${endPage}`;
  } else {
    if (!notesPages) notesPages = `p. ${page}`;
    if (!taskPage) taskPage = endPage;
    if (!writingPage) writingPage = endPage;
    if (!taskSpread) taskSpread = spread;
  }

  const isMultiBooklet = MULTI_BOOKLET_WORKBOOK_UNITS.has(normalizeUnitAlias(unitId));
  return {
    page,
    endPage,
    spread,
    notesPages,
    taskPage,
    writingPage,
    taskSpread,
    booklet: entry.booklet || 'Workbook',
    unitId: entry.unitId || unitId,
    lessonIndex: entry.lessonIndex,
    lessonPdf: entry.lessonPdf || null,
    unitPdf: entry.unitPdf || null,
    unitPageCount: entry.unitPageCount || null,
    lessonPageCount: endPage - page + 1,
    isFourPageSpread: endPage - page === 3,
    taskLabel:
      isMultiBooklet && entry.booklet
        ? `Workbook ${taskSpread} (${entry.booklet})`
        : `Workbook ${taskSpread}`,
    shortTaskLabel: `Workbook ${taskSpread}`,
  };
}

// ============================================================================
// 3. Unit Relics & Museum Lookup Accessors (per-unit slice + fallback)
// ============================================================================
export function getUnitRelicCollectionSync(unitId) {
  const clean = normalizeUnitAlias(unitId);
  if (!clean || isMuseumExcludedUnit(clean)) return null;
  const slice = unitSliceCache.get(clean);
  if (slice && slice.relics) return slice.relics;
  if (fullRelicsHooksRef && typeof fullRelicsHooksRef.getUnitRelicCollection === 'function') {
    return fullRelicsHooksRef.getUnitRelicCollection(clean);
  }
  return null;
}

export function findMuseumExhibitByImageSync(imagePath, preferredUnitId = '') {
  const key = normalizeMuseumAssetPath(imagePath);
  if (!key) return null;
  const pref = normalizeUnitAlias(preferredUnitId);
  if (pref) {
    const slice = unitSliceCache.get(pref);
    if (slice && slice.imageToExhibit && slice.imageToExhibit[key]) {
      return slice.imageToExhibit[key];
    }
  }
  // Check any other cached runtime slice
  for (const slice of unitSliceCache.values()) {
    if (slice && slice.imageToExhibit && slice.imageToExhibit[key]) {
      return slice.imageToExhibit[key];
    }
  }
  if (fullRelicsHooksRef && typeof fullRelicsHooksRef.findMuseumExhibitByImage === 'function') {
    return fullRelicsHooksRef.findMuseumExhibitByImage(imagePath, preferredUnitId);
  }
  return null;
}

export function getLessonMuseumExhibitSync(unitId, lessonIndex) {
  const col = getUnitRelicCollectionSync(unitId);
  if (!col || !Array.isArray(col.exhibits)) return null;
  const idx = Number(lessonIndex);
  if (!Number.isInteger(idx) || idx < 0) return null;
  const match = col.exhibits.find(
    (ex) =>
      typeof ex.lessonIndex === 'number' &&
      ex.lessonIndex === idx &&
      Array.isArray(ex.mysteryClues) &&
      ex.mysteryClues.length > 0,
  );
  if (!match) return null;
  return {
    ...match,
    unitId: col.unitId,
    unitTitle: col.title,
    era: col.era,
    keyStage: col.keyStage,
  };
}

// ============================================================================
// 4. Textbook Locator Accessor (precomputed per-unit slice)
// ============================================================================
export function getLessonTextbookLocatorSync(unitId, lessonIndex = 0) {
  const clean = normalizeUnitAlias(unitId);
  if (!clean) return null;
  const slice = unitSliceCache.get(clean);
  if (!slice || !Array.isArray(slice.textbookLocators)) return null;
  const idx = Math.max(0, Number(lessonIndex) || 0);
  return slice.textbookLocators[idx] || null;
}
