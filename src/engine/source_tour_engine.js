/**
 * Guided Documentary Source Tour Engine — HistoryStep
 *
 * Brings iconic primary sources, lesson banners, and cameo portraits to life with
 * 100% authentic museum photography, smooth GPU-accelerated camera panning/zooming,
 * synced 50/50 British Male & Female Studio Historian audio, clickable chapter beats,
 * Whiteboard Clicker shortcuts (Space, Left/Right, Esc), Mobile Cameo support,
 * Global Audio Collision Guard, and Solemn Atrocity dignity styling.
 *
 * Tour metadata lives in lazy-loaded per-unit JSON sidecars:
 *   public/data/source_tours/<unit_id>.json
 * Zero AI video hallucination; zero third-party iframe popups; zero runtime API cost.
 */

import { getAssetUrl } from './assets.js';
import {
  isIosOrAppleWebKit,
  registerAudioContext,
  tryConfigureIosPlaybackSession,
} from './ios_audio_unlock.js';

export const UNITS_WITH_SOURCE_TOURS = new Set([
  'medieval_england',
  'ocr_persian_empire',
  'water_and_sanitation',
  'monarchy_religion_power',
  'first_british_empire',
  'second_british_empire',
  'industrialisation_and_empire',
  'australia',
  'post_war_britain',
  'us_civil_rights',
  'great_war',
  'great_war_part2',
  'interwar_ww2',
  'medieval_world_connected',
  'the_shoah',
  'eee',
  'anglo_saxon_norman',
  'richard_and_john',
  'henry_viii_ministers',
  'cold_war',
  'gcse_cold_war',
  'american_west',
  'spain_new_world',
'british_america',
  'cme_new',
  'usa',
  'migrants_britain',
  'warfare_british_society',
  'ocr_alexander',
  'weimar_nazi_germany',
  'ks2_ancient_egypt',
  'ks2_ancient_greece',
  'ks2_maya_civilisation',
  'ks2_stone_to_iron_age',
  'crime_punishment',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
  'ks2_anglo_saxons_vikings',
  'ks2_romans',
  'ks2_early_islamic_baghdad',
  'ks2_kingdom_of_benin',
  'ks2_crime_and_punishment',
  'ks2_local_history_detective',
  'ks2_victorian_britain',
  'ks2_ww2',
  'edexcel_medicine',
  'aqa_conflict_interwar',
  'aqa_cold_war',
  'aqa_america_opportunity',
  'aqa_norman_england',
  'aqa_elizabethan_england',
  'aqa_health_people',
  'aqa_conflict_ww1',
  'aqa_conflict_asia',
  'aqa_power_people',
  'aqa_migration_empires',
  'aqa_germany',
  'cie_20c_core',
  'cie_germany',
  'cie_russia',
  'cie_usa',
  'cie_ww1',
  'igcse_edexcel_germany',
  'igcse_edexcel_cold_war',
  'igcse_edexcel_ussr',
  'igcse_edexcel_usa',
  'igcse_edexcel_medicine',
  'igcse_edexcel_ww1',
  'russia_soviet_union',
  'maos_china',
  'age_of_revolutions',
  'stuarts_civil_war',
  'ks3_local_history_detective',
  'pre_1066_britain',
  'medieval_lives_and_wars',
  'early_modern_empires',
  'russia_china_revolutions',
  'ks3_migration_britain',
  'ks1_great_fire_of_london',
  'ks1_nurses_who_changed_history',
  'ks1_local_history_doorstep',
  'ks1_pioneers_flight_exploration',
  'ks1_toys_homes_seaside',
  'ks1_castles_and_monarchs',
  'masterpiece_gallery',
]);

export const UNITS_WITH_OVERTURES = new Set([
  'industrialisation_and_empire',
  'medieval_england',
  'monarchy_religion_power',
  'first_british_empire',
  'second_british_empire',
  'water_and_sanitation',
  'australia',
  'post_war_britain',
  'great_war',
  'great_war_part2',
  'the_shoah',
  'aqa_cold_war',
  'aqa_america_opportunity',
  'edexcel_medicine',
  'crime_punishment',
  'migrants_britain',
  'warfare_british_society',
  'anglo_saxon_norman',
  'richard_and_john',
  'henry_viii_ministers',
  'gcse_cold_war',
  'american_west',
  'spain_new_world',
'british_america',
  'aqa_elizabethan_england',
  'aqa_health_people',
  'aqa_power_people',
  'aqa_migration_empires',
  'stuarts_civil_war',
  'ks3_local_history_detective',
  'pre_1066_britain',
  'medieval_lives_and_wars',
  'early_modern_empires',
  'russia_china_revolutions',
  'ks3_migration_britain',
  'cie_20c_core',
  'cie_germany',
  'cie_russia',
  'cie_usa',
  'cie_ww1',
  'igcse_edexcel_germany',
  'igcse_edexcel_cold_war',
  'igcse_edexcel_ussr',
  'igcse_edexcel_usa',
  'igcse_edexcel_medicine',
  'igcse_edexcel_ww1',
  'aqa_germany',
  'aqa_conflict_ww1',
  'aqa_conflict_interwar',
  'ocr_persian_empire',
  'ocr_alexander',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
  'eee',
  'aqa_norman_england',
  'aqa_conflict_asia',
  'russia_soviet_union',
  'maos_china',
  'medieval_world_connected',
  'ks2_ww2',
  'interwar_ww2',
  'age_of_revolutions',
  'us_civil_rights',
  'cold_war',
  'weimar_nazi_germany',
  'cme_new',
  'usa',
  'ks2_stone_to_iron_age',
  'ks2_ancient_egypt',
  'ks2_ancient_greece',
  'ks2_romans',
  'ks2_anglo_saxons_vikings',
  'ks2_early_islamic_baghdad',
  'ks2_maya_civilisation',
  'ks2_kingdom_of_benin',
  'ks2_crime_and_punishment',
  'ks2_victorian_britain',
  'ks2_local_history_detective',
  'ks1_great_fire_of_london',
  'ks1_toys_homes_seaside',
  'ks1_castles_and_monarchs',
  'ks1_nurses_who_changed_history',
  'ks1_pioneers_flight_exploration',
  'ks1_local_history_doorstep',
]);

export const SOLEMN_ATROCITY_UNITS = new Set(['the_shoah']);

export const SOURCE_TOUR_REGISTRY = {};
const loadedUnits = new Set();
const inflightUnitPromises = new Map();

export function isUnitSourceToursLoaded(unitId) {
  const key = String(unitId || '').trim();
  if (!key || !UNITS_WITH_SOURCE_TOURS.has(key)) return true;
  return loadedUnits.has(key);
}

/**
 * Lazy-loads public/data/source_tours/<unitId>.json once per unit.
 * Returns true if new tours were loaded, false otherwise.
 */
export function preloadUnitSourceTours(unitId) {
  if (typeof document !== 'undefined') {
    ensureTourStyles();
  }
  const key = String(unitId || '').trim();
  if (!key || !UNITS_WITH_SOURCE_TOURS.has(key) || loadedUnits.has(key)) {
    return Promise.resolve(false);
  }
  if (inflightUnitPromises.has(key)) {
    return inflightUnitPromises.get(key);
  }
  const url = getAssetUrl(`/data/source_tours/${key}.json`);
  const promise = fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      loadedUnits.add(key);
      if (data && data.tours && typeof data.tours === 'object') {
        Object.entries(data.tours).forEach(([id, tour]) => {
          if (tour && tour.hidden === true) return;
          SOURCE_TOUR_REGISTRY[id] = { id, unitId: key, ...tour };
        });
        return true;
      }
      return false;
    })
    .catch(() => {
      loadedUnits.add(key);
      return false;
    })
    .finally(() => {
      inflightUnitPromises.delete(key);
    });

  inflightUnitPromises.set(key, promise);
  return promise;
}

function extractTourImageBasename(p = '') {
  return String(p || '')
    .split('?')[0]
    .split('#')[0]
    .trim()
    .toLowerCase()
    .split('/')
    .pop();
}

/**
 * Finds a registered Guided Documentary Tour for a given source image URL or ID.
 */
export function getSourceTourForAsset(imageUrl = '', sourceId = '', opts = {}) {
  const normUrl = String(imageUrl || '').toLowerCase();
  const normId = String(sourceId || '').toLowerCase();
  const allTours = Object.values(SOURCE_TOUR_REGISTRY);

  // Pass 1: Exact matchSourceIds lookup across all registered tours first (prevents cross-lesson substring hijacking)
  if (normId) {
    for (const tour of allTours) {
      if (tour.matchSourceIds?.some((id) => id.toLowerCase() === normId)) {
        return tour;
      }
    }
  }

  // Banner, Cameo & Unit Cover slots must match explicitly by slotId, never via loose image substrings
  if (
    normId.endsWith('_banner') ||
    normId.endsWith('_cameo') ||
    normId.endsWith('_unit_cover')
  ) {
    return null;
  }

  // Layer 2 plate slots only fall back to image substrings for dedicated plate fallback tours (no Layer 3 sourceId)
  const isPlateSlot = /_plate_\d+$/.test(normId);

  // Pass 2: Image substring fallback for in-lesson sources (and explicit Layer 2 fallback tours)
  if (normUrl) {
    const activeUnit = String(
      opts?.unitId || (typeof window !== 'undefined' ? window.currentUnitId : '') || '',
    ).trim();
    const orderedTours = activeUnit
      ? [
          ...allTours.filter((t) => t.unitId === activeUnit),
          ...allTours.filter((t) => t.unitId !== activeUnit),
        ]
      : allTours;
    for (const tour of orderedTours) {
      if (
        tour.mode === 'banner_intro' ||
        tour.mode === 'cameo_intro' ||
        tour.mode === 'portrait_audio' ||
        tour.mode === 'archived_cameo' ||
        tour.mode === 'unit_cover_intro'
      ) {
        continue;
      }
      if (
        isPlateSlot &&
        tour.matchSourceIds?.length > 0 &&
        !tour.matchSourceIds.some((id) => /_plate_\d+$/i.test(id))
      ) {
        continue;
      }
      if (tour.matchImageSubstrings?.some((sub) => normUrl.includes(sub.toLowerCase()))) {
        return tour;
      }
    }

    // Pass 3: Active-lesson exact-image Portrait Audio fallback — attaches an existing portrait_audio
    // (or legacy cameo_intro) recording directly to a matching Layer 2 plate or Layer 3 source ONLY within the active lesson.
    const activeLessonId = String(
      opts?.lessonId || (typeof window !== 'undefined' ? window.currentLessonId : '') || '',
    ).trim();
    const normBase = extractTourImageBasename(normUrl);
    if (activeUnit && activeLessonId && normBase) {
      const expectedCameoSlotId = `${activeUnit}_${activeLessonId}_cameo`.toLowerCase();
      for (const tour of orderedTours) {
        if (!tour || (tour.mode !== 'portrait_audio' && tour.mode !== 'cameo_intro')) continue;
        if (tour.unitId && tour.unitId !== activeUnit) continue;
        const belongsToActiveLesson = tour.matchSourceIds?.some(
          (id) => String(id || '').toLowerCase() === expectedCameoSlotId,
        );
        if (!belongsToActiveLesson) continue;
        if (extractTourImageBasename(tour.image) === normBase) {
          return tour;
        }
      }
    }
  }
  return null;
}

function matchesWholePersonName(haystack, needle) {
  if (!haystack || !needle) return false;
  const escRx = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escRx}(?=$|[^a-z0-9])`, 'i').test(haystack);
}

function isGroupSceneCameo(tour) {
  const titleText = String(tour?.shortTitle || tour?.title || '').trim();
  if (!titleText) return false;
  return /\b(?:[A-Z][a-z]+(?:\s+[A-Z]\.?)?\s+[A-Z][a-z]+)\s*(?:,|&|\band\b|\bwith\b)\s*(?:Premier|President|General|Minister|Chancellor|King|Queen|Dr\.?|Mr\.?)?\s*[A-Z][a-z]+/.test(
    titleText,
  ) || /,\s*[A-Z][a-z]+\s+[A-Z][a-z]+,?\s+and\s+[A-Z][a-z]+/.test(titleText);
}

/**
 * Finds a recorded portrait_audio (or legacy cameo_intro) recording matching a Key Individual
 * (by portrait image path or canonical name / alias within the active unit,
 * preferring dedicated single-person portraits and the active lesson).
 */
export function getPortraitAudioForPerson(person, unitId = '', lessonId = '') {
  if (!person || typeof person !== 'object') return null;
  const activeUnit = String(
    unitId || person.unitId || (typeof window !== 'undefined' ? window.currentUnitId : '') || '',
  ).trim();
  const activeLessonId = String(
    lessonId || (typeof window !== 'undefined' ? window.currentLessonId : '') || '',
  ).trim();
  const expectedCameoSlotId =
    activeUnit && activeLessonId ? `${activeUnit}_${activeLessonId}_cameo`.toLowerCase() : '';
  const isCurrentLessonCameo = (tour) =>
    Boolean(
      expectedCameoSlotId &&
        tour?.matchSourceIds?.some((id) => String(id || '').toLowerCase() === expectedCameoSlotId),
    );

  const rawImg = String(person.image_url || person.image || '').trim().toLowerCase();
  const candidates = Object.values(SOURCE_TOUR_REGISTRY).filter(
    (t) =>
      t &&
      (t.mode === 'portrait_audio' || t.mode === 'cameo_intro') &&
      (!activeUnit || !t.unitId || t.unitId === activeUnit),
  );
  if (!candidates.length) return null;

  // Pass 1: Direct portrait image substring / basename match
  if (rawImg && rawImg !== '/') {
    const imgBasename = extractTourImageBasename(rawImg);
    const imgMatches = candidates.filter((tour) => {
      if (
        tour.matchImageSubstrings?.some((sub) => {
          const s = String(sub || '').toLowerCase();
          return s && (rawImg.includes(s) || (imgBasename && imgBasename.includes(s)));
        })
      ) {
        return true;
      }
      const tourBase = extractTourImageBasename(tour.image);
      return Boolean(tourBase && imgBasename && (tourBase === imgBasename || tourBase.includes(imgBasename)));
    });
    if (imgMatches.length > 0) {
      imgMatches.sort((a, b) => Number(isCurrentLessonCameo(b)) - Number(isCurrentLessonCameo(a)));
      return imgMatches[0];
    }
  }

  // Pass 2: Whole-name / alias match against tour shortTitle or title (safe against "William I" vs "William II")
  const rawNames = [
    person.name,
    ...(Array.isArray(person.aliases) ? person.aliases : []),
  ]
    .map((n) =>
      String(n || '')
        .replace(/\s*\([^)]*\)\s*/g, ' ')
        .trim()
        .toLowerCase(),
    )
    .filter((n) => n.length >= 4);

  if (rawNames.length) {
    const nameMatches = candidates.filter((tour) => {
      const hay = `${tour.shortTitle || ''} ${tour.title || ''}`;
      return rawNames.some((n) => matchesWholePersonName(hay, n));
    });
    if (nameMatches.length > 0) {
      nameMatches.sort((a, b) => {
        const groupDiff = Number(isGroupSceneCameo(a)) - Number(isGroupSceneCameo(b));
        if (groupDiff !== 0) return groupDiff;
        return Number(isCurrentLessonCameo(b)) - Number(isCurrentLessonCameo(a));
      });
      return nameMatches[0];
    }
  }

  return null;
}

export const getCameoTourForPerson = getPortraitAudioForPerson;

/**
 * Returns whether a tour or unit requires dignified Solemn Archival Context styling.
 */
export function isSolemnTour(tour, unitId = '') {
  if (tour?.tone === 'solemn') return true;
  if (SOLEMN_ATROCITY_UNITS.has(String(unitId || tour?.unitId || '').trim())) return true;
  return false;
}

let activeTourCleanup = null;
let activeTourAudioEl = null;
let activeTourScoreAudioEl = null;

export function stopActiveSourceTourAudio() {
  if (activeTourAudioEl && !activeTourAudioEl.paused) {
    try {
      activeTourAudioEl.pause();
    } catch (_) {}
  }
  if (activeTourScoreAudioEl && !activeTourScoreAudioEl.paused) {
    try {
      activeTourScoreAudioEl.pause();
    } catch (_) {}
  }
}

function pauseAllOtherPageAudio(exceptAudio = null, exceptPartnerAudio = null) {
  if (window.speechSynthesis && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  document.querySelectorAll('audio').forEach((el) => {
    if (el !== exceptAudio && el !== exceptPartnerAudio && !el.paused) {
      try {
        el.pause();
      } catch (_) {}
    }
  });
  // Also pause any floating global Audio object tracked on window
  for (const k of ['currentNarrativeAudio', '_activeStudioAudio', '__hrhCurrentAudio']) {
    const a = window[k];
    if (a && a !== exceptAudio && a !== exceptPartnerAudio && typeof a.pause === 'function') {
      try {
        a.pause();
      } catch (_) {}
    }
  }
}

// Listen globally in capture phase for any other <audio> starting so two voices never overlap
let globalCollisionListenerBound = false;
function bindGlobalAudioCollisionGuard() {
  if (globalCollisionListenerBound || typeof document === 'undefined') return;
  globalCollisionListenerBound = true;
  document.addEventListener(
    'play',
    (e) => {
      if (
        activeTourAudioEl &&
        e.target instanceof HTMLMediaElement &&
        e.target !== activeTourAudioEl &&
        e.target !== activeTourScoreAudioEl
      ) {
        stopActiveSourceTourAudio();
      }
    },
    true
  );
}

function ensureTourStyles() {
  bindGlobalAudioCollisionGuard();
  if (document.getElementById('hrh-source-tour-styles')) return;
  const style = document.createElement('style');
  style.id = 'hrh-source-tour-styles';
  style.textContent = `
    html.hrh-tour-scroll-lock,
    body.hrh-tour-scroll-lock {
      overflow: hidden !important;
      overscroll-behavior: none !important;
    }
    .hrh-tour-modal {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      height: 100dvh;
      max-width: 100%;
      max-height: 100%;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: none;
      background: #020617;
      color: #f8fafc;
      overflow: hidden;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    .hrh-tour-modal:modal {
      overscroll-behavior: contain;
    }
    .hrh-tour-modal::backdrop {
      background: rgba(2, 6, 23, 0.96);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    .hrh-tour-modal[open] {
      display: flex;
      flex-direction: column;
    }
    .hrh-tour-dialog {
      position: relative;
      width: 100%;
      height: 100%;
      background: #020617;
      color: #f8fafc;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .hrh-tour-dialog:fullscreen,
    .hrh-tour-dialog:-webkit-full-screen {
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      background: #020617;
    }
    .hrh-tour-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border-bottom: 1px solid rgba(148, 163, 184, 0.2);
      flex-shrink: 0;
      z-index: 20;
      transition: opacity 0.3s ease, background 0.3s ease;
    }
    .hrh-tour-header-title-wrap {
      min-width: 0;
      flex: 1 1 auto;
    }
    .hrh-tour-header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .hrh-tour-mode-switch {
      display: inline-flex;
      align-items: center;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 10px;
      padding: 3px;
      gap: 3px;
    }
    .hrh-tour-mode-btn {
      background: transparent;
      color: #cbd5e1;
      border: none;
      border-radius: 7px;
      padding: 6px 11px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: background 0.18s ease, color 0.18s ease;
    }
    .hrh-tour-mode-btn:hover {
      color: #ffffff;
      background: rgba(148, 163, 184, 0.16);
    }
    .hrh-tour-mode-btn.is-active {
      background: #f59e0b;
      color: #0f172a;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-mode-btn.is-active {
      background: #e2e8f0;
      color: #0f172a;
    }
    .hrh-tour-btn.hrh-tour-header-play {
      display: none;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-header {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(180deg, rgba(2, 6, 23, 0.84) 0%, rgba(2, 6, 23, 0.36) 66%, rgba(2, 6, 23, 0) 100%);
      border-bottom-color: transparent;
      padding: 10px 18px 18px;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-btn.hrh-tour-header-play {
      display: inline-flex;
    }
    .hrh-tour-dialog.is-visual-only.is-chrome-idle .hrh-tour-header {
      opacity: 0;
      pointer-events: none;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-subtitle-bar,
    .hrh-tour-dialog.is-visual-only .hrh-tour-controls {
      display: none;
    }
    .hrh-tour-eyebrow {
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fbbf24;
      text-transform: uppercase;
      margin-bottom: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-eyebrow {
      color: #cbd5e1;
    }
    .hrh-tour-title {
      font-size: 1.05rem;
      font-weight: 700;
      color: #ffffff;
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hrh-tour-icon-btn,
    .hrh-tour-close {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      width: 36px;
      height: 36px;
      font-size: 0.95rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.18s ease;
    }
    .hrh-tour-close {
      font-size: 1.2rem;
    }
    .hrh-tour-icon-btn:hover,
    .hrh-tour-close:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .hrh-tour-stage {
      position: relative;
      width: 100%;
      flex: 1 1 auto;
      min-height: 0;
      background: #020617;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .hrh-tour-canvas {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-stage {
      cursor: pointer;
    }
    .hrh-tour-img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      display: block;
      transform-origin: 50% 50%;
      will-change: transform, opacity;
      backface-visibility: hidden;
      user-select: none;
      -webkit-user-drag: none;
    }
    .hrh-tour-img-layer {
      position: absolute;
      opacity: 0;
      transition: opacity 0.72s ease;
    }
    .hrh-tour-dialog.is-overture .hrh-tour-stage {
      background: radial-gradient(circle at center, #141923 0%, #020617 85%);
    }
    .hrh-tour-dialog.is-overture .hrh-tour-img-layer {
      inset: 0;
      width: 100%;
      height: 100%;
      max-width: none;
      max-height: none;
      object-fit: cover;
      transition: opacity 1.15s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .hrh-tour-dialog.is-overture .hrh-tour-img-layer.is-contain {
      object-fit: contain;
      padding: 0;
      box-sizing: border-box;
      background: transparent;
    }
    .hrh-tour-dialog.is-overture .hrh-tour-img-layer.is-contain-framed {
      object-fit: contain;
      inset: 22px 36px;
      width: calc(100% - 72px);
      height: calc(100% - 44px);
      padding: 0;
      background: transparent;
      filter: drop-shadow(0 18px 36px rgba(0, 0, 0, 0.65));
    }
    .hrh-tour-dialog.is-overture .hrh-tour-img-layer.is-mobile-contain {
      object-fit: contain;
      object-position: 50% 50% !important;
      inset: 0;
      width: 100%;
      height: 100%;
      padding: 0;
      box-sizing: border-box;
      background: transparent;
    }
    .hrh-tour-dialog.is-overture.is-visual-only .hrh-tour-img-layer.is-mobile-contain {
      padding: max(56px, env(safe-area-inset-top, 0px)) 0 max(68px, env(safe-area-inset-bottom, 0px));
    }
    .hrh-tour-visual-hud {
      display: none;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-visual-hud {
      display: flex;
      align-items: center;
      gap: 10px;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 18px;
      width: min(760px, calc(100% - 36px));
      z-index: 20;
      padding: 8px 14px;
      border-radius: 999px;
      background: rgba(7, 11, 20, 0.86);
      border: 1px solid rgba(255, 255, 255, 0.16);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 12px 32px rgba(2, 6, 23, 0.52);
      transition: opacity 0.28s ease;
      box-sizing: border-box;
    }
    .hrh-tour-dialog.is-visual-only.is-chrome-idle .hrh-tour-visual-hud:not(:focus-within) {
      opacity: 0;
      pointer-events: none;
    }
    .hrh-tour-dialog.is-visual-only.is-watch-hold-open .hrh-tour-visual-hud,
    .hrh-tour-dialog.is-visual-only.is-overture .hrh-tour-visual-hud {
      display: none;
    }
    .hrh-tour-visual-hud-play {
      background: linear-gradient(135deg, #e5b83b 0%, #c89820 100%);
      color: #0b1120;
      border: none;
      border-radius: 999px;
      width: 36px;
      height: 36px;
      flex-shrink: 0;
      font-size: 0.86rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(212, 175, 55, 0.35);
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-visual-hud-play {
      background: #f1f5f9;
      color: #0f172a;
      box-shadow: none;
    }
    .hrh-tour-hud-progress {
      flex: 1 1 auto;
      min-width: 0;
      height: 22px;
      accent-color: #d4af37;
    }
    .hrh-tour-hud-time {
      min-width: 68px;
      font-size: 0.74rem;
      color: #e2e8f0;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    }
    .hrh-tour-hud-cc-btn {
      background: rgba(255, 255, 255, 0.1);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 999px;
      padding: 5px 11px;
      min-height: 30px;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hrh-tour-hud-cc-btn:hover {
      background: rgba(255, 255, 255, 0.2);
    }
    .hrh-tour-stage-play-pill {
      display: none;
      position: absolute;
      left: 50%;
      bottom: 86px;
      transform: translateX(-50%);
      z-index: 18;
      min-height: 48px;
      padding: 0 24px;
      border-radius: 999px;
      border: 1.5px solid #fef3c7;
      background: linear-gradient(135deg, #e5b83b 0%, #c89820 100%);
      color: #0b1120;
      font-size: 0.94rem;
      font-weight: 800;
      cursor: pointer;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.56), 0 0 0 4px rgba(212, 175, 55, 0.24);
    }
    .hrh-tour-dialog.is-visual-only:not(.is-overture) .hrh-tour-stage-play-pill:not(.is-hidden) {
      display: inline-flex;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-stage-play-pill {
      background: #f1f5f9;
      border-color: #cbd5e1;
      color: #0f172a;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.52);
    }
    .hrh-tour-visual-hud-play:focus-visible,
    .hrh-tour-hud-cc-btn:focus-visible,
    .hrh-tour-stage-play-pill:focus-visible {
      outline: 3px solid #fde68a;
      outline-offset: 2px;
    }
    .hrh-tour-credit-toggle {
      display: none;
      align-items: center;
      gap: 5px;
      background: rgba(148, 163, 184, 0.14);
      color: #cbd5e1;
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 8px;
      padding: 6px 9px;
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      margin-left: auto;
      transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
    }
    .hrh-tour-credit-toggle:hover,
    .hrh-tour-controls.is-credits-open .hrh-tour-credit-toggle {
      background: rgba(251, 191, 36, 0.18);
      border-color: rgba(251, 191, 36, 0.45);
      color: #fde68a;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-controls.is-credits-open .hrh-tour-credit-toggle {
      background: rgba(148, 163, 184, 0.26);
      border-color: rgba(226, 232, 240, 0.5);
      color: #f8fafc;
    }
    .hrh-tour-img-layer.is-active {
      opacity: 1;
      z-index: 2;
    }
    .hrh-tour-img-layer.is-standby {
      z-index: 1;
    }
    .hrh-tour-dialog.is-overture.is-cut-hard .hrh-tour-img-layer {
      transition: opacity 0.16s ease-out;
    }
    .hrh-overture-diptych-layer {
      position: absolute;
      inset: 0;
      z-index: 2;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px;
      background: #07090d;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.36s ease;
    }
    .hrh-overture-diptych-layer.is-active {
      opacity: 1;
      z-index: 3;
    }
    .hrh-overture-diptych-layer.is-standby {
      opacity: 0;
      z-index: 2;
    }
    .hrh-tour-dialog.is-overture.is-cut-hard .hrh-overture-diptych-layer {
      transition: opacity 0.16s ease-out;
    }
    .hrh-overture-diptych-layer.is-instant {
      transition: none !important;
    }
    .hrh-overture-diptych-pane {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #0c1018;
    }
    .hrh-overture-diptych-pane.is-contain {
      background: radial-gradient(circle at center, #262c38 0%, #0b0e15 86%);
      padding: 26px;
      box-sizing: border-box;
    }
    .hrh-overture-diptych-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      will-change: transform;
      transform-origin: center center;
      user-select: none;
      -webkit-user-drag: none;
    }
    .hrh-overture-diptych-pane.is-contain .hrh-overture-diptych-img {
      object-fit: contain;
      filter: drop-shadow(0 16px 30px rgba(0, 0, 0, 0.65));
    }
    .hrh-overture-diptych-tag {
      position: absolute;
      left: 14px;
      bottom: 14px;
      z-index: 2;
      background: rgba(2, 6, 23, 0.78);
      border: 1px solid rgba(251, 191, 36, 0.42);
      color: #fde68a;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      backdrop-filter: blur(6px);
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
    }
    .hrh-overture-dip-veil {
      position: absolute;
      inset: 0;
      z-index: 5;
      background: #020409;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease;
    }
    .hrh-overture-dip-veil.is-active {
      opacity: 1;
    }
    @media (max-width: 640px) {
      .hrh-overture-diptych-layer {
        grid-template-columns: 1fr;
        grid-template-rows: 1fr 1fr;
      }
      .hrh-overture-diptych-pane.is-contain {
        padding: 14px;
      }
      .hrh-overture-diptych-tag {
        left: 10px;
        bottom: 10px;
        font-size: 0.62rem;
        padding: 3px 8px;
      }
    }
    .hrh-tour-vignette {
      position: absolute;
      inset: 0;
      z-index: 4;
      pointer-events: none;
      box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.45);
    }
    .hrh-tour-music-btn {
      background: rgba(15, 23, 42, 0.72);
      color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.42);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
    }
    .hrh-tour-music-btn:hover {
      background: rgba(30, 41, 59, 0.92);
      border-color: rgba(251, 191, 36, 0.75);
    }
    .hrh-tour-music-btn.is-muted {
      color: #94a3b8;
      border-color: rgba(148, 163, 184, 0.3);
    }
    .hrh-tour-subtitle-bar {
      background: #1e293b;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
      padding: 10px 28px;
      height: 110px;
      min-height: 110px;
      max-height: 110px;
      flex-shrink: 0;
      box-sizing: border-box;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      justify-content: safe center;
      gap: 4px;
      text-align: center;
      font-size: 1.04rem;
      line-height: 1.4;
      color: #f8fafc;
      font-weight: 500;
    }
    .hrh-overture-meta-row {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .hrh-overture-era-pill {
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fef3c7;
      background: rgba(217, 119, 6, 0.26);
      border: 1px solid rgba(251, 191, 36, 0.45);
      border-radius: 999px;
      padding: 1.5px 9px;
    }
    .hrh-overture-speaker-pill {
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      border-radius: 999px;
      padding: 1.5px 9px;
    }
    .hrh-overture-speaker-pill.is-male {
      color: #bae6fd;
      background: rgba(14, 165, 233, 0.2);
      border: 1px solid rgba(56, 189, 248, 0.38);
    }
    .hrh-overture-speaker-pill.is-female {
      color: #fbcfe8;
      background: rgba(236, 72, 153, 0.2);
      border: 1px solid rgba(244, 114, 182, 0.38);
    }
    .hrh-overture-dilemma-overlay {
      position: absolute;
      inset: 0;
      z-index: 12;
      display: none;
      align-items: flex-start;
      justify-content: center;
      padding: 16px 20px;
      background: rgba(2, 6, 23, 0.84);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      overflow-y: auto;
      box-sizing: border-box;
    }
    .hrh-overture-dilemma-overlay.is-visible {
      display: flex;
      animation: fadeInUp 0.3s ease-out;
    }
    .hrh-overture-dilemma-card {
      max-width: 840px;
      width: 100%;
      margin: auto 0;
      background: linear-gradient(155deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.96) 100%);
      border: 1px solid rgba(251, 191, 36, 0.42);
      border-radius: 16px;
      padding: 18px 24px;
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.65);
      text-align: center;
      color: #f8fafc;
      box-sizing: border-box;
    }
    .hrh-overture-dilemma-eyebrow {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 999px;
      padding: 3px 11px;
      margin-bottom: 8px;
    }
    .hrh-overture-dilemma-q {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: clamp(1.1rem, 2.0vw, 1.38rem);
      line-height: 1.28;
      color: #ffffff;
      margin: 0 0 8px 0;
    }
    .hrh-overture-dilemma-tip {
      font-size: 0.84rem;
      line-height: 1.4;
      color: #cbd5e1;
      margin: 0 auto 10px auto;
      max-width: 680px;
    }
    .hrh-overture-dilemma-bookend {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      font-size: 0.75rem;
      line-height: 1.36;
      color: #fde68a;
      background: rgba(251, 191, 36, 0.1);
      border: 1px solid rgba(251, 191, 36, 0.25);
      border-radius: 8px;
      padding: 5px 11px;
      margin: 0 auto 12px auto;
      max-width: 660px;
    }
    .hrh-overture-enquiries-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-bottom: 14px;
    }
    .hrh-overture-enquiry-pill {
      background: rgba(255, 255, 255, 0.06);
      color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 0.73rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.16s ease, border-color 0.16s ease;
    }
    .hrh-overture-enquiry-pill:hover {
      background: rgba(59, 130, 246, 0.22);
      border-color: rgba(147, 197, 253, 0.55);
      color: #ffffff;
    }
    .hrh-overture-enquiry-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 999px;
      box-sizing: border-box;
      background: rgba(251, 191, 36, 0.22);
      color: #fde68a;
      font-size: 0.7rem;
      font-weight: 800;
    }
    .hrh-overture-dilemma-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
    }
    .hrh-overture-start-btn {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: #0f172a;
      border: none;
      border-radius: 10px;
      padding: 10px 18px;
      font-size: 0.9rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 6px 18px rgba(245, 158, 11, 0.35);
    }
    .hrh-overture-start-btn:hover {
      filter: brightness(1.06);
    }
    .hrh-tour-btn.hrh-tour-btn-museum {
      background: rgba(245, 158, 11, 0.14);
      color: #fde68a;
      border: 1px solid rgba(245, 158, 11, 0.52);
    }
    .hrh-tour-btn.hrh-tour-btn-museum:hover {
      background: rgba(245, 158, 11, 0.26);
      border-color: rgba(251, 191, 36, 0.85);
      color: #fef3c7;
    }
    .hrh-overture-title-card {
      position: absolute;
      inset: 0;
      z-index: 8;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 28px 36px;
      pointer-events: none;
      background: radial-gradient(
        ellipse at center,
        rgba(2, 6, 23, 0.72) 0%,
        rgba(2, 6, 23, 0.44) 55%,
        rgba(2, 6, 23, 0.16) 100%
      );
      opacity: 0;
      transform: translateY(10px) scale(0.985);
      transition: opacity 1.55s cubic-bezier(0.22, 1, 0.36, 1), transform 1.75s cubic-bezier(0.22, 1, 0.36, 1);
      box-sizing: border-box;
    }
    .hrh-overture-title-card.is-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    .hrh-overture-title-eyebrow {
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.76rem;
      font-weight: 800;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #fbbf24;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.8);
      margin-bottom: 10px;
    }
    .hrh-overture-title-rule {
      width: 68px;
      height: 2px;
      background: linear-gradient(90deg, transparent 0%, #fbbf24 50%, transparent 100%);
      margin: 0 auto 14px auto;
      opacity: 0.85;
    }
    .hrh-overture-title-main {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: clamp(1.85rem, 4.4vw, 3.35rem);
      font-weight: 700;
      line-height: 1.14;
      color: #ffffff;
      max-width: 860px;
      margin: 0;
      text-shadow: 0 4px 24px rgba(0, 0, 0, 0.88), 0 1px 4px rgba(0, 0, 0, 0.9);
      text-wrap: balance;
    }
    .hrh-overture-title-card.is-closing .hrh-overture-title-main {
      font-size: clamp(1.55rem, 3.4vw, 2.55rem);
      line-height: 1.22;
    }
    .hrh-overture-title-sub {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: clamp(1rem, 1.9vw, 1.38rem);
      line-height: 1.42;
      color: #fde68a;
      max-width: 720px;
      margin: 14px 0 0 0;
      text-shadow: 0 2px 16px rgba(0, 0, 0, 0.9);
      text-wrap: balance;
    }
    .hrh-overture-title-tagline {
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #e2e8f0;
      margin-top: 16px;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
    }
    @media (max-width: 640px) {
      .hrh-overture-title-card { padding: 18px 18px; }
      .hrh-overture-title-eyebrow { font-size: 0.65rem; letter-spacing: 0.16em; margin-bottom: 7px; }
      .hrh-overture-title-rule { width: 48px; margin-bottom: 10px; }
      .hrh-overture-title-sub { margin-top: 9px; }
    }
    .hrh-tour-subtitle-bar.is-idle {
      color: #94a3b8;
      font-style: italic;
      font-weight: 400;
    }
    .hrh-tour-controls {
      padding: 10px 20px 12px;
      background: #0f172a;
      display: flex;
      flex-direction: column;
      gap: 9px;
      flex-shrink: 0;
    }
    .hrh-tour-chapters {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
    }
    .hrh-tour-chapter-btn {
      background: rgba(148, 163, 184, 0.14);
      color: #cbd5e1;
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 999px;
      padding: 5px 13px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .hrh-tour-chapter-btn:hover {
      background: rgba(251, 191, 36, 0.18);
      color: #fef3c7;
    }
    .hrh-tour-chapter-btn.is-active {
      background: #f59e0b;
      color: #0f172a;
      border-color: #fbbf24;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-chapter-btn.is-active {
      background: #e2e8f0;
      color: #0f172a;
      border-color: #f8fafc;
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-title-eyebrow {
      color: #cbd5e1;
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-title-rule {
      background: linear-gradient(90deg, transparent 0%, #94a3b8 50%, transparent 100%);
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-title-sub {
      color: #e2e8f0;
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-era-pill {
      color: #e2e8f0;
      background: rgba(148, 163, 184, 0.22);
      border-color: rgba(203, 213, 225, 0.42);
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-dilemma-card {
      border-color: rgba(148, 163, 184, 0.42);
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-dilemma-eyebrow {
      color: #e2e8f0;
      background: rgba(148, 163, 184, 0.16);
      border-color: rgba(203, 213, 225, 0.35);
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-dilemma-bookend {
      color: #cbd5e1;
      background: rgba(148, 163, 184, 0.1);
      border-color: rgba(148, 163, 184, 0.28);
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-enquiry-num {
      background: rgba(148, 163, 184, 0.24);
      color: #f1f5f9;
    }
    .hrh-tour-dialog.is-solemn .hrh-overture-start-btn {
      background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
      color: #0f172a;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.45);
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-progress {
      accent-color: #cbd5e1;
    }
    .hrh-tour-transport {
      display: flex;
      align-items: center;
      gap: 10px;
      max-width: 1120px;
      width: 100%;
      margin: 0 auto;
    }
    .hrh-tour-btn {
      background: #2563eb;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 7px 14px;
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .hrh-tour-btn:hover {
      background: #1d4ed8;
    }
    .hrh-tour-btn-secondary {
      background: rgba(148, 163, 184, 0.18);
      color: #e2e8f0;
    }
    .hrh-tour-btn-secondary:hover {
      background: rgba(148, 163, 184, 0.3);
    }
    .hrh-tour-progress {
      flex: 1;
      accent-color: #f59e0b;
      cursor: pointer;
      height: 6px;
    }
    .hrh-tour-time {
      font-size: 0.78rem;
      font-variant-numeric: tabular-nums;
      color: #94a3b8;
      min-width: 72px;
      text-align: right;
    }
    .hrh-tour-credit {
      font-size: 0.74rem;
      color: #94a3b8;
      text-align: center;
      border-top: 1px solid rgba(148, 163, 184, 0.12);
      padding-top: 7px;
    }
    .hrh-tour-question-btn {
      background: rgba(245, 158, 11, 0.18);
      color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.44);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
    }
    .hrh-tour-question-btn:hover {
      background: rgba(245, 158, 11, 0.28);
      border-color: rgba(251, 191, 36, 0.75);
      color: #ffffff;
    }
    .hrh-tour-question-btn.is-off {
      background: rgba(15, 23, 42, 0.72);
      color: #94a3b8;
      border-color: rgba(148, 163, 184, 0.3);
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-question-btn {
      background: rgba(148, 163, 184, 0.2);
      color: #e2e8f0;
      border-color: rgba(203, 213, 225, 0.42);
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-question-btn.is-off {
      background: rgba(15, 23, 42, 0.72);
      color: #94a3b8;
      border-color: rgba(148, 163, 184, 0.3);
    }
    .hrh-tour-watch-strip {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 9px 22px;
      background: linear-gradient(90deg, rgba(15, 23, 42, 0.98) 0%, rgba(30, 41, 59, 0.98) 50%, rgba(15, 23, 42, 0.98) 100%);
      border-bottom: 1px solid rgba(251, 191, 36, 0.34);
      z-index: 15;
      box-sizing: border-box;
      transition: opacity 0.25s ease;
    }
    .hrh-tour-watch-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fde68a;
      background: rgba(245, 158, 11, 0.18);
      border: 1px solid rgba(251, 191, 36, 0.42);
      border-radius: 999px;
      padding: 3px 10px;
      white-space: nowrap;
    }
    .hrh-tour-watch-text {
      font-size: clamp(0.95rem, 1.35vw, 1.15rem);
      font-weight: 600;
      line-height: 1.35;
      color: #f8fafc;
      margin: 0;
      text-wrap: balance;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-watch-strip {
      position: absolute;
      top: 72px;
      left: 50%;
      transform: translateX(-50%);
      width: max-content;
      max-width: min(940px, calc(100% - 32px));
      border-radius: 12px;
      border: 1px solid rgba(251, 191, 36, 0.38);
      background: rgba(15, 23, 42, 0.8);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
      transition: top 0.3s ease, opacity 0.25s ease;
    }
    .hrh-tour-dialog.is-visual-only.is-chrome-idle .hrh-tour-watch-strip {
      top: 14px;
      background: rgba(15, 23, 42, 0.62);
      border-color: rgba(251, 191, 36, 0.24);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.32);
    }
    .hrh-tour-dialog.is-visual-only.is-solemn.is-chrome-idle .hrh-tour-watch-strip {
      border-color: rgba(148, 163, 184, 0.24);
    }
    .hrh-tour-dialog.is-question-hidden .hrh-tour-watch-strip,
    .hrh-tour-watch-strip.is-cue-empty {
      display: none;
    }
    .hrh-tour-watch-reopen-btn {
      flex-shrink: 0;
      background: rgba(245, 158, 11, 0.18);
      color: #fde68a;
      border: 1px solid rgba(251, 191, 36, 0.44);
      border-radius: 999px;
      padding: 4px 11px;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
    }
    .hrh-tour-watch-reopen-btn:hover {
      background: rgba(245, 158, 11, 0.3);
      border-color: rgba(251, 191, 36, 0.8);
      color: #ffffff;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-watch-reopen-btn {
      background: rgba(148, 163, 184, 0.22);
      color: #e2e8f0;
      border-color: rgba(203, 213, 225, 0.44);
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-watch-reopen-btn:hover {
      background: rgba(148, 163, 184, 0.34);
      border-color: rgba(241, 245, 249, 0.75);
      color: #ffffff;
    }
    .hrh-tour-dialog.is-watch-hold-open .hrh-tour-watch-strip {
      opacity: 0;
      pointer-events: none;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-watch-strip {
      border-bottom-color: rgba(148, 163, 184, 0.34);
    }
    .hrh-tour-dialog.is-visual-only.is-solemn .hrh-tour-watch-strip {
      border-color: rgba(148, 163, 184, 0.38);
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-watch-badge {
      color: #e2e8f0;
      background: rgba(148, 163, 184, 0.24);
      border-color: rgba(203, 213, 225, 0.4);
    }
    .hrh-tour-hold-overlay {
      position: absolute;
      inset: 0;
      z-index: 12;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding: 20px 24px 24px;
      background: linear-gradient(180deg, rgba(2, 6, 23, 0.04) 0%, rgba(2, 6, 23, 0.32) 48%, rgba(2, 6, 23, 0.86) 100%);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.35s ease;
      box-sizing: border-box;
    }
    .hrh-tour-hold-overlay.is-visible {
      opacity: 1;
      pointer-events: auto;
    }
    .hrh-tour-hold-card {
      max-width: 780px;
      width: 100%;
      background: linear-gradient(155deg, rgba(15, 23, 42, 0.94) 0%, rgba(30, 41, 59, 0.94) 100%);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(251, 191, 36, 0.44);
      border-radius: 16px;
      padding: 18px 24px;
      box-shadow: 0 20px 44px rgba(0, 0, 0, 0.6);
      text-align: center;
      color: #f8fafc;
      box-sizing: border-box;
      transform: translateY(10px);
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .hrh-tour-hold-overlay.is-visible .hrh-tour-hold-card {
      transform: translateY(0);
    }
    .hrh-tour-hold-eyebrow {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.16);
      border: 1px solid rgba(251, 191, 36, 0.36);
      border-radius: 999px;
      padding: 3px 11px;
      margin-bottom: 9px;
    }
    .hrh-tour-hold-q {
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: clamp(1.1rem, 2vw, 1.42rem);
      line-height: 1.32;
      color: #ffffff;
      margin: 0 0 8px 0;
      text-wrap: balance;
    }
    .hrh-tour-hold-tip {
      font-size: 0.85rem;
      line-height: 1.45;
      color: #cbd5e1;
      margin: 0 auto 14px auto;
      max-width: 640px;
    }
    .hrh-tour-hold-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-hold-card {
      border-color: rgba(148, 163, 184, 0.42);
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-hold-eyebrow {
      color: #e2e8f0;
      background: rgba(148, 163, 184, 0.18);
      border-color: rgba(203, 213, 225, 0.36);
    }
    .hrh-tour-cameo-endbar {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 18px;
      z-index: 12;
      display: flex;
      justify-content: center;
      padding: 0 16px;
      pointer-events: none;
      opacity: 0;
      transform: translateY(10px);
      transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      box-sizing: border-box;
    }
    .hrh-tour-cameo-endbar.is-visible {
      opacity: 1;
      transform: translateY(0);
    }
    .hrh-tour-cameo-endpill {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.88);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(251, 191, 36, 0.42);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.48);
      pointer-events: auto;
    }
    .hrh-tour-dialog.is-solemn .hrh-tour-cameo-endpill {
      border-color: rgba(148, 163, 184, 0.44);
    }
    .hrh-tour-cameo-return {
      padding: 8px 16px;
      font-size: 0.88rem;
      border-radius: 999px;
    }
    .hrh-tour-cameo-endpill .hrh-tour-btn-secondary {
      border-radius: 999px;
      padding: 8px 14px;
      font-size: 0.86rem;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-stage {
      flex-direction: row;
      align-items: stretch;
      justify-content: center;
      padding: 14px 28px;
      gap: 32px;
      box-sizing: border-box;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-canvas {
      flex: 1 1 48%;
      width: auto;
      height: 100%;
      justify-content: flex-end;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-hold-overlay {
      position: static;
      inset: auto;
      flex: 1 1 52%;
      max-width: none;
      min-width: 360px;
      background: none;
      padding: 0;
      align-items: center;
      justify-content: flex-start;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-hold-card {
      text-align: left;
      padding: 28px 32px;
      width: 100%;
      max-width: 580px;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-hold-eyebrow {
      font-size: 0.78rem;
      padding: 4px 13px;
      margin-bottom: 12px;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-hold-q {
      font-size: clamp(1.38rem, 2.35vw, 1.82rem);
      line-height: 1.28;
      margin-bottom: 12px;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-hold-tip {
      font-size: 0.96rem;
      line-height: 1.48;
      margin: 0 0 18px 0;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-side .hrh-tour-hold-actions {
      justify-content: flex-start;
      gap: 10px;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-stage {
      flex-direction: column;
      align-items: stretch;
      justify-content: center;
      padding: 10px 20px 14px;
      gap: 12px;
      box-sizing: border-box;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-canvas {
      flex: 1 1 auto;
      min-height: 180px;
      width: 100%;
      height: auto;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-hold-overlay {
      position: static;
      inset: auto;
      flex: 0 0 auto;
      width: 100%;
      background: none;
      padding: 0;
      align-items: center;
      justify-content: center;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-hold-card {
      max-width: 1020px;
      padding: 16px 26px;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-hold-q {
      font-size: clamp(1.15rem, 1.9vw, 1.45rem);
      line-height: 1.3;
      margin-bottom: 7px;
    }
    .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-hold-tip {
      font-size: 0.88rem;
      margin-bottom: 12px;
    }
    .hrh-tour-dialog.is-visual-only.is-source-tour.is-watch-hold-open .hrh-tour-stage {
      padding-top: 58px;
    }
    .hrh-mobile-cameo-pill {
      display: none !important;
    }
    @media (hover: none) and (pointer: coarse) {
      .hrh-tour-credit-keys {
        display: none;
      }
    }
    @media (max-width: 768px) {
      .hrh-mobile-cameo-pill {
        display: inline-flex !important;
      }
      .hrh-tour-credit-keys {
        display: none;
      }
      .hrh-tour-dialog.is-watch-hold-open .hrh-tour-watch-strip,
      .hrh-tour-dialog.is-watch-hold-open .hrh-tour-subtitle-bar {
        display: none;
      }
      .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-stage {
        justify-content: flex-start;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 12px 14px;
        gap: 10px;
      }
      .hrh-tour-dialog.is-visual-only.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-stage {
        padding-top: 64px;
      }
      .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-canvas {
        flex: 0 1 auto;
        min-height: 180px;
        max-height: 40dvh;
      }
      .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-canvas .hrh-tour-img {
        max-height: 40dvh;
      }
      .hrh-tour-header {
        padding: 10px 12px;
        gap: 8px;
      }
      .hrh-tour-question-btn span,
      .hrh-tour-mode-btn span {
        display: none;
      }
      .hrh-tour-question-btn,
      .hrh-tour-mode-btn {
        padding: 6px 9px;
      }
      .hrh-tour-dialog.is-visual-only .hrh-tour-watch-strip {
        top: 64px;
        width: calc(100% - 24px);
        max-width: none;
      }
      .hrh-tour-dialog.is-visual-only.is-chrome-idle .hrh-tour-watch-strip {
        top: 12px;
      }
    }
    @media (max-width: 640px) {
      .hrh-tour-header {
        padding: max(8px, env(safe-area-inset-top, 0px)) 10px 8px;
        gap: 6px;
      }
      .hrh-tour-dialog.is-visual-only .hrh-tour-header {
        padding: max(10px, env(safe-area-inset-top, 0px)) 10px 16px;
      }
      .hrh-tour-header-actions {
        gap: 5px;
      }
      .hrh-tour-dialog.is-visual-only .hrh-tour-btn.hrh-tour-header-play {
        display: none;
      }
      .hrh-tour-title {
        font-size: 0.86rem;
        line-height: 1.2;
        white-space: normal;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hrh-tour-eyebrow {
        font-size: 0.62rem;
        margin-bottom: 1px;
      }
      .hrh-tour-icon-btn,
      .hrh-tour-close {
        width: 34px;
        height: 34px;
        font-size: 0.9rem;
      }
      .hrh-tour-close {
        font-size: 1.15rem;
      }
      .hrh-tour-music-btn,
      .hrh-tour-question-btn {
        min-width: 34px;
        min-height: 34px;
        padding: 6px 8px;
        justify-content: center;
      }
      .hrh-tour-mode-switch {
        padding: 2px;
        gap: 2px;
      }
      .hrh-tour-mode-btn {
        min-width: 32px;
        min-height: 30px;
        padding: 5px 8px;
        justify-content: center;
      }
      .hrh-tour-stage {
        min-height: min(38dvh, 250px);
      }
      .hrh-overture-title-card {
        padding: 14px 16px;
      }
      .hrh-overture-title-main {
        font-size: clamp(1.32rem, 6vw, 1.85rem);
        line-height: 1.16;
      }
      .hrh-overture-title-card.is-closing .hrh-overture-title-main {
        font-size: clamp(1.18rem, 5.2vw, 1.6rem);
      }
      .hrh-overture-title-sub {
        font-size: clamp(0.84rem, 3.5vw, 1rem);
        line-height: 1.36;
        margin-top: 8px;
      }
      .hrh-overture-title-tagline {
        font-size: 0.68rem;
        letter-spacing: 0.12em;
        margin-top: 10px;
      }
      .hrh-tour-dialog.is-visual-only .hrh-tour-visual-hud {
        left: 0;
        right: 0;
        bottom: 0;
        transform: none;
        width: 100%;
        border-radius: 0;
        border-left: none;
        border-right: none;
        border-bottom: none;
        padding: 18px 12px max(12px, env(safe-area-inset-bottom, 0px));
        background: linear-gradient(0deg, rgba(2, 6, 23, 0.92) 0%, rgba(2, 6, 23, 0.62) 68%, rgba(2, 6, 23, 0) 100%);
      }
      .hrh-tour-dialog.is-visual-only.is-watch-hold-open .hrh-tour-visual-hud {
        display: none;
      }
      .hrh-tour-visual-hud-play {
        width: 38px;
        height: 38px;
        font-size: 0.9rem;
      }
      .hrh-tour-hud-time {
        min-width: 64px;
      }
      .hrh-tour-stage-play-pill {
        bottom: 84px;
        min-height: 44px;
        padding: 0 18px;
        font-size: 0.86rem;
      }
      .hrh-tour-watch-strip {
        padding: 7px 12px;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: flex-start;
      }
      .hrh-tour-watch-badge {
        font-size: 0.62rem;
        padding: 2px 8px;
      }
      .hrh-tour-watch-text {
        font-size: 0.85rem;
        line-height: 1.32;
      }
      .hrh-tour-hold-overlay { padding: 12px; overflow-y: auto; -webkit-overflow-scrolling: touch; }
      .hrh-tour-hold-card { padding: 14px; border-radius: 12px; }
      .hrh-tour-dialog.is-source-tour.is-watch-hold-open.is-hold-dock-bottom .hrh-tour-hold-card { padding: 12px 14px; }
      .hrh-tour-hold-eyebrow { font-size: 0.62rem; padding: 2px 8px; margin-bottom: 6px; }
      .hrh-tour-hold-q { font-size: 0.98rem; line-height: 1.26; margin-bottom: 5px; }
      .hrh-tour-hold-tip { font-size: 0.76rem; line-height: 1.34; margin-bottom: 8px; }
      .hrh-tour-hold-actions { gap: 7px; }
      .hrh-tour-hold-actions .hrh-tour-btn { padding: 6px 11px; font-size: 0.78rem; }
      .hrh-tour-subtitle-bar {
        font-size: 0.88rem;
        line-height: 1.36;
        padding: 8px 14px;
        height: auto;
        min-height: 74px;
        max-height: 22dvh;
      }
      .hrh-tour-music-btn span { display: none; }
      .hrh-overture-dilemma-overlay { padding: 10px 12px; }
      .hrh-overture-dilemma-card { padding: 14px 14px; border-radius: 12px; }
      .hrh-overture-dilemma-eyebrow { font-size: 0.62rem; padding: 2px 8px; margin-bottom: 6px; }
      .hrh-overture-dilemma-q { font-size: 1.02rem; line-height: 1.28; margin-bottom: 7px; }
      .hrh-overture-dilemma-tip { font-size: 0.78rem; line-height: 1.38; margin-bottom: 10px; }
      .hrh-overture-dilemma-bookend { font-size: 0.7rem; padding: 5px 9px; margin-bottom: 10px; }
      .hrh-overture-enquiries-grid { gap: 5px; margin-bottom: 12px; }
      .hrh-overture-enquiry-pill { font-size: 0.68rem; padding: 4px 8px; }
      .hrh-overture-start-btn { padding: 8px 14px; font-size: 0.82rem; }
      .hrh-tour-controls {
        padding: 8px 12px max(10px, env(safe-area-inset-bottom, 0px));
        gap: 7px;
      }
      .hrh-tour-chapters {
        flex-wrap: nowrap;
        justify-content: flex-start;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;
        scroll-snap-type: x proximity;
        scrollbar-width: none;
        gap: 6px;
        padding: 2px 16px 2px 2px;
        mask-image: linear-gradient(90deg, #000 0%, #000 90%, transparent 100%);
        -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 90%, transparent 100%);
      }
      .hrh-tour-chapters::-webkit-scrollbar {
        display: none;
      }
      .hrh-tour-chapter-btn {
        flex: 0 0 auto;
        white-space: nowrap;
        scroll-snap-align: center;
        padding: 6px 12px;
        font-size: 0.78rem;
        min-height: 32px;
      }
      .hrh-tour-cameo-endbar { bottom: 12px; }
      .hrh-tour-cameo-endpill { border-radius: 20px; padding: 7px 10px; gap: 8px; }
      .hrh-tour-cameo-return { padding: 7px 13px; font-size: 0.82rem; }
      .hrh-tour-cameo-endpill .hrh-tour-btn-secondary { padding: 7px 12px; font-size: 0.8rem; }
      .hrh-tour-transport {
        flex-wrap: wrap;
        gap: 6px 8px;
      }
      .hrh-tour-transport .hrh-tour-progress {
        order: -1;
        flex: 1 1 100%;
        height: 20px;
      }
      .hrh-tour-transport .hrh-tour-btn {
        min-height: 36px;
        padding: 6px 12px;
        font-size: 0.82rem;
      }
      .hrh-tour-time {
        min-width: auto;
        text-align: left;
        font-size: 0.76rem;
      }
      .hrh-tour-credit-toggle {
        display: inline-flex;
        min-height: 34px;
      }
      .hrh-tour-credit {
        display: none;
        font-size: 0.7rem;
        line-height: 1.45;
        text-align: left;
        max-height: 22dvh;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      .hrh-tour-controls.is-credits-open .hrh-tour-credit {
        display: block;
      }
    }
    @media (max-width: 480px) {
      .hrh-tour-eyebrow {
        display: none;
      }
      .hrh-tour-transport [data-tour-pause-predict] span {
        display: none;
      }
    }
    @media (max-height: 500px) and (min-width: 641px) {
      .hrh-tour-header {
        padding: 6px 14px;
      }
      .hrh-tour-eyebrow {
        display: none;
      }
      .hrh-tour-title {
        font-size: 0.9rem;
      }
      .hrh-tour-stage {
        min-height: 140px;
      }
      .hrh-tour-subtitle-bar {
        height: auto;
        min-height: 44px;
        max-height: 62px;
        padding: 4px 16px;
        font-size: 0.84rem;
        line-height: 1.3;
      }
      .hrh-tour-controls {
        padding: 6px 14px 8px;
        gap: 6px;
      }
      .hrh-tour-chapters {
        flex-wrap: nowrap;
        justify-content: flex-start;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        padding: 1px 14px 1px 2px;
        mask-image: linear-gradient(90deg, #000 0%, #000 92%, transparent 100%);
        -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 92%, transparent 100%);
      }
      .hrh-tour-chapters::-webkit-scrollbar {
        display: none;
      }
      .hrh-tour-chapter-btn {
        flex: 0 0 auto;
        white-space: nowrap;
        padding: 4px 10px;
        font-size: 0.74rem;
      }
      .hrh-tour-credit-toggle {
        display: inline-flex;
      }
      .hrh-tour-credit {
        display: none;
        font-size: 0.68rem;
        max-height: 18dvh;
        overflow-y: auto;
        text-align: left;
      }
      .hrh-tour-controls.is-credits-open .hrh-tour-credit {
        display: block;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .hrh-tour-hold-overlay,
      .hrh-tour-hold-card,
      .hrh-tour-watch-strip,
      .hrh-tour-cameo-endbar {
        transition-duration: 0.1s;
        transform: none;
      }
    }
  `;
  document.head.appendChild(style);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function closeSourceTour() {
  if (typeof activeTourCleanup === 'function') {
    activeTourCleanup();
    activeTourCleanup = null;
  }
}

const TOUR_VIEW_MODE_STORAGE_KEY = 'hrh_source_tour_view_mode';

function getSavedTourViewMode() {
  try {
    const saved = window.localStorage.getItem(TOUR_VIEW_MODE_STORAGE_KEY);
    if (saved === 'full' || saved === 'visual') return saved;
  } catch (_) {}
  return 'visual';
}

function escTourHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const INTERNAL_EYEBROW_PREFIX_RE =
  /^(?:lesson\s+scene\s+setter|history\s+detective\s+scene(?:\s+setter)?|guided\s+(?:documentary\s+|detective\s+|object\s+|photograph\s+)?(?:source\s+)?(?:tour|audio\s+clue)|portrait\s+detective\s+clue|object\s+detective\s+clue|hidden\s+clue\s+in\s+the\s+portrait|clue\s+tour|key\s+individual(?:\s+clue)?|case\s+study\s+clue|biographical\s+record|documentary\s+source\s+record|unit\s+overture|historic\s+environment\s+source\s+tour|triangle\s+source\s+tour|.+?\s+clue)$/i;

function formatPupilEyebrow(rawEyebrow) {
  const raw = String(rawEyebrow || '').trim();
  if (!raw) return '';
  const parts = raw
    .split(/\s*[•·]\s*/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length > 1 && INTERNAL_EYEBROW_PREFIX_RE.test(parts[0])) {
    return parts.slice(1).join(' • ');
  }
  if (parts.length === 1 && INTERNAL_EYEBROW_PREFIX_RE.test(parts[0])) {
    return '';
  }
  return raw;
}

export function openSourceTour(tourId) {
  const tour = SOURCE_TOUR_REGISTRY[tourId];
  if (!tour) return;

  closeSourceTour();
  ensureTourStyles();
  pauseAllOtherPageAudio();

  const solemn = isSolemnTour(tour);
  const isOverture = Boolean(
    tour.isOverture || tour.scoreAudio || (tour.beats || []).some((b) => b.image),
  );
  const isSourceTour = tour.mode === 'source_tour';
  const isCameoTour = tour.mode === 'portrait_audio' || tour.mode === 'cameo_intro';
  const isKs2 = String(tour.unitId || '').toLowerCase().startsWith('ks2_');
  const hasScore = Boolean(tour.scoreAudio);
  const openedFromKeyIndividuals = Boolean(
    typeof document !== 'undefined' &&
      document.activeElement &&
      typeof document.activeElement.closest === 'function' &&
      document.activeElement.closest('.ki-portrait-audio-btn, .key-individuals-section, #key-individuals-view'),
  );
  const cameoReturnLabel = openedFromKeyIndividuals ? 'Back to Key Individuals' : 'Return to Lesson';
  let viewMode = getSavedTourViewMode(); // 'full' (Words & Controls) | 'visual' (Visual Only)

  const findSourceDrawer = () => {
    if (!isSourceTour) return null;
    try {
      const escId =
        typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
          ? CSS.escape(tourId)
          : String(tourId).replace(/"/g, '\\"');
      const direct = document.querySelector(`[data-tour-id="${escId}"]`)?.closest('details');
      if (direct) return direct;
    } catch (_) {}
    const matchIds = (tour.matchSourceIds || []).map((id) => String(id).toLowerCase());
    const matchSubs = (tour.matchImageSubstrings || []).map((sub) => String(sub).toLowerCase());
    const detailsList = Array.from(document.querySelectorAll('details'));
    return (
      detailsList.find((det) => {
        const detId = String(det.id || det.dataset?.sourceId || '').toLowerCase();
        if (detId && matchIds.some((id) => detId === id || detId.includes(id))) return true;
        const imgs = Array.from(det.querySelectorAll('img'));
        return imgs.some((img) => {
          const src = String(img.getAttribute('src') || '').toLowerCase();
          return src && matchSubs.some((sub) => sub && src.includes(sub));
        });
      }) || null
    );
  };
  const hasSourceDrawer = Boolean(isSourceTour && findSourceDrawer());

  let watchPrompt = null;
  if (!isOverture && tour.watchQuestion) {
    const rawQ =
      typeof tour.watchQuestion === 'string'
        ? { question: tour.watchQuestion }
        : tour.watchQuestion;
    const qText = String(rawQ?.question || '').trim();
    const watchCueText =
      rawQ && typeof rawQ === 'object' && Object.prototype.hasOwnProperty.call(rawQ, 'watchCue')
        ? String(rawQ.watchCue || '').trim()
        : qText;
    if (qText) {
      watchPrompt = {
        eyebrow:
          String(rawQ.eyebrow || '').trim() ||
          (solemn
            ? 'LISTEN & REFLECT'
            : isSourceTour
              ? isKs2
                ? 'LOOK LIKE A DETECTIVE'
                : 'LOOK CLOSELY'
              : 'WATCH & LISTEN'),
        watchCue: watchCueText,
        question: qText,
        holdEyebrow:
          String(rawQ.holdEyebrow || '').trim() ||
          (solemn
            ? isSourceTour
              ? 'ARCHIVAL REFLECTION • LOOK CLOSER'
              : 'QUIET REFLECTION • BEFORE WE READ'
            : isSourceTour
              ? isKs2
                ? 'WHAT CAN WE WORK OUT? • CLASS DISCUSSION'
                : 'LAYERS OF INFERENCE • CLASS DISCUSSION'
              : '60-SECOND TURN & TALK • BEFORE WE READ'),
        holdTip:
          String(rawQ.holdTip || '').trim() ||
          (solemn
            ? isSourceTour
              ? hasSourceDrawer
                ? 'Hold the whole archival record in view. Take a quiet moment to reflect before returning to the source task.'
                : 'Hold the whole archival record in view. Take a quiet moment to reflect before returning to the lesson.'
              : 'Take a quiet moment to hold this question in mind before we begin reading.'
            : isSourceTour
              ? isKs2
                ? 'Tell your partner one clue you spotted and what you think it tells us about people in the past.'
                : 'Share one detail you can prove from the source and one inference about why it was made this way — or click View Full Image to inspect it together.'
              : 'Share one clue you heard and your best theory with your partner — or jot a quick note on your whiteboard.'),
        primaryBtnLabel: isSourceTour
          ? hasSourceDrawer
            ? 'Open Source Task'
            : 'Return to Lesson'
          : 'Start Reading Lesson',
        replayBtnLabel: isSourceTour ? 'Replay Tour' : 'Replay Scene',
        dismissBtnLabel: isSourceTour ? 'View Full Image' : 'View Image',
      };
    }
  }

  const modal = document.createElement('dialog');
  modal.className = 'hrh-tour-modal';
  modal.setAttribute('aria-labelledby', 'hrh-tour-modal-title');

  const imgUrl = getAssetUrl(tour.image);
  const voiceVer = tour.audioHash || tour.durationSec;
  const scoreVer = tour.scoreHash || tour.audioHash || tour.durationSec;
  const withAudioVersion = (u, ver) =>
    !u || !ver || u.startsWith('blob:') || u.startsWith('data:')
      ? u
      : `${u}${u.includes('?') ? '&' : '?'}v=${encodeURIComponent(String(ver))}`;
  const audioUrl = withAudioVersion(getAssetUrl(tour.audio), voiceVer);
  const scoreAudioUrl = hasScore ? withAudioVersion(getAssetUrl(tour.scoreAudio), scoreVer) : '';
  const canFullscreen =
    (typeof window === 'undefined' || window.innerWidth > 932) &&
    Boolean(
      document.fullscreenEnabled ||
        document.webkitFullscreenEnabled ||
        HTMLElement.prototype.requestFullscreen ||
        HTMLElement.prototype.webkitRequestFullscreen,
    );

  let musicEnabled = false;
  if (hasScore && !solemn) {
    let savedPref = '';
    try {
      savedPref = window.localStorage.getItem('hrh_overture_music') || '';
    } catch (_) {}
    const calmActive =
      document.body.classList.contains('hh-calm-reading-mode') ||
      document.body.classList.contains('easy-read-active');
    musicEnabled = savedPref !== 'off' && !calmActive;
  }

  if (isOverture) {
    const preloaded = new Set();
    const queuePreload = (src) => {
      if (!src || preloaded.has(src)) return;
      preloaded.add(src);
      const pImg = new Image();
      pImg.src = getAssetUrl(src);
    };
    (tour.beats || []).forEach((b) => {
      queuePreload(b.image);
      if (Array.isArray(b.compareImages)) {
        b.compareImages.forEach((ci) => queuePreload(ci?.image));
      }
    });
  }

  const openingTitleHtml =
    tour.openingTitle && tour.openingTitle.title
      ? `
      <div class="hrh-overture-title-card is-opening" data-overture-opening-title aria-hidden="true">
        ${tour.openingTitle.eyebrow ? `<div class="hrh-overture-title-eyebrow">${tour.openingTitle.eyebrow}</div>` : ''}
        <div class="hrh-overture-title-rule"></div>
        <div class="hrh-overture-title-main">${tour.openingTitle.title}</div>
        ${tour.openingTitle.subtitle ? `<p class="hrh-overture-title-sub">${tour.openingTitle.subtitle}</p>` : ''}
      </div>`
      : '';

  const closingTitleHtml =
    tour.closingTitle && tour.closingTitle.title
      ? `
      <div class="hrh-overture-title-card is-closing" data-overture-closing-title aria-hidden="true">
        ${tour.closingTitle.eyebrow ? `<div class="hrh-overture-title-eyebrow">${tour.closingTitle.eyebrow}</div>` : ''}
        <div class="hrh-overture-title-rule"></div>
        <div class="hrh-overture-title-main">${tour.closingTitle.title}</div>
        ${tour.closingTitle.tagline ? `<div class="hrh-overture-title-tagline">${tour.closingTitle.tagline}</div>` : ''}
      </div>`
      : '';

  const dilemmaKeyTopics =
    Array.isArray(tour.endDilemma?.keyTopics) && tour.endDilemma.keyTopics.length
      ? tour.endDilemma.keyTopics
      : null;
  const dilemmaEnquiries =
    Array.isArray(tour.endDilemma?.enquiries) && tour.endDilemma.enquiries.length
      ? tour.endDilemma.enquiries
      : null;
  const dilemmaJumpItems = dilemmaKeyTopics || dilemmaEnquiries;
  const dilemmaStartLabel =
    tour.endDilemma?.startLabel || (dilemmaKeyTopics ? 'Start Key Topic 1' : 'Start Enquiry 1');

  const dilemmaHtml =
    tour.endDilemma && tour.endDilemma.question
      ? `
      <div class="hrh-overture-dilemma-overlay" data-overture-dilemma>
        <div class="hrh-overture-dilemma-card">
          <div class="hrh-overture-dilemma-eyebrow">${tour.endDilemma.eyebrow || 'LESSON 1 KICK-OFF DILEMMA'}</div>
          <h2 class="hrh-overture-dilemma-q">${tour.endDilemma.question}</h2>
          ${tour.endDilemma.tip ? `<p class="hrh-overture-dilemma-tip">${tour.endDilemma.tip}</p>` : ''}
          ${
            tour.endDilemma.bookendNote
              ? `<div class="hrh-overture-dilemma-bookend"><i class="fa-solid fa-repeat" aria-hidden="true"></i><span>${tour.endDilemma.bookendNote}</span></div>`
              : ''
          }
          ${
            dilemmaJumpItems
              ? `<div class="hrh-overture-enquiries-grid">
                  ${dilemmaJumpItems
                    .map(
                      (item) => `
                    <button type="button" class="hrh-overture-enquiry-pill" data-overture-start-enquiry="${item.index}">
                      <span class="hrh-overture-enquiry-num">${item.num}</span>
                      <span>${item.title}</span>
                    </button>
                  `,
                    )
                    .join('')}
                </div>`
              : ''
          }
          <div class="hrh-overture-dilemma-actions">
            <button type="button" class="hrh-overture-start-btn" data-overture-start-enquiry="0">
              <span>${dilemmaStartLabel}</span>
              <i class="fa-solid fa-arrow-right"></i>
            </button>
            ${
              tour.endDilemma?.museumCta?.unitId
                ? `<button type="button" class="hrh-tour-btn hrh-tour-btn-museum" data-overture-open-museum="${escTourHtml(tour.endDilemma.museumCta.unitId)}">
                    <i class="fa-solid fa-landmark" aria-hidden="true"></i>
                    <span>${escTourHtml(tour.endDilemma.museumCta.label || 'Open the Unit Museum')}</span>
                  </button>`
                : ''
            }
            <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-overture-replay>
              <i class="fa-solid fa-rotate-left"></i>
              <span>${solemn ? 'Replay Archival Context' : 'Replay Trailer'}</span>
            </button>
          </div>
        </div>
      </div>`
      : '';

  const watchStripHtml = watchPrompt
    ? `
      <div class="hrh-tour-watch-strip ${watchPrompt.watchCue ? '' : 'is-cue-empty'}" data-tour-watch-strip role="region" aria-label="Watch and listen question">
        <span class="hrh-tour-watch-badge" data-tour-watch-badge><i class="fa-solid fa-ear-listen" aria-hidden="true"></i> <span>${escTourHtml(watchPrompt.eyebrow)}</span></span>
        <p class="hrh-tour-watch-text" data-tour-watch-text>${escTourHtml(watchPrompt.watchCue || '')}</p>
        <button type="button" class="hrh-tour-watch-reopen-btn" data-tour-watch-reopen style="display: none;"><i class="fa-solid fa-layer-group" aria-hidden="true"></i><span>Show Card</span></button>
      </div>`
    : '';

  const watchHoldHtml = watchPrompt
    ? `
      <div class="hrh-tour-hold-overlay" data-tour-watch-hold aria-hidden="true">
        <div class="hrh-tour-hold-card">
          <div class="hrh-tour-hold-eyebrow">${escTourHtml(watchPrompt.holdEyebrow)}</div>
          <h2 class="hrh-tour-hold-q">${escTourHtml(watchPrompt.question)}</h2>
          <p class="hrh-tour-hold-tip">${escTourHtml(watchPrompt.holdTip)}</p>
          <div class="hrh-tour-hold-actions">
            <button type="button" class="hrh-overture-start-btn" data-tour-hold-close>
              <span>${escTourHtml(watchPrompt.primaryBtnLabel)}</span>
              <i class="fa-solid fa-arrow-right"></i>
            </button>
            <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-hold-replay>
              <i class="fa-solid fa-rotate-left"></i>
              <span>${escTourHtml(watchPrompt.replayBtnLabel)}</span>
            </button>
            <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-hold-dismiss title="Hide card and view full image">
              <i class="fa-solid fa-image"></i>
              <span>${escTourHtml(watchPrompt.dismissBtnLabel)}</span>
            </button>
          </div>
        </div>
      </div>`
    : '';

  const cameoEndBarHtml =
    isCameoTour && !watchPrompt && !dilemmaHtml
      ? `
      <div class="hrh-tour-cameo-endbar" data-tour-cameo-end aria-hidden="true">
        <div class="hrh-tour-cameo-endpill">
          <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-cameo-replay>
            <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
            <span>Replay</span>
          </button>
          <button type="button" class="hrh-overture-start-btn hrh-tour-cameo-return" data-tour-cameo-close>
            <span>${escTourHtml(cameoReturnLabel)}</span>
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>`
      : '';

  const pupilEyebrow = formatPupilEyebrow(tour.eyebrow);

  modal.innerHTML = `
    <div class="hrh-tour-dialog ${isOverture ? 'is-overture' : ''} ${isSourceTour ? 'is-source-tour' : ''} ${isCameoTour ? 'is-cameo-tour' : ''} ${viewMode === 'visual' ? 'is-visual-only' : ''} ${solemn ? 'is-solemn' : ''}">
      <div class="hrh-tour-header">
        <div class="hrh-tour-header-title-wrap">
          ${pupilEyebrow ? `<div class="hrh-tour-eyebrow">${escTourHtml(pupilEyebrow)}</div>` : ''}
          <h1 id="hrh-tour-modal-title" class="hrh-tour-title">${tour.title}</h1>
        </div>
        <div class="hrh-tour-header-actions">
          <button type="button" class="hrh-tour-btn hrh-tour-header-play" data-tour-header-play ${viewMode === 'visual' ? 'autofocus' : ''} title="Play / Pause (Space)">
            <i class="fa-solid fa-play"></i><span>Play</span>
          </button>
          ${
            hasScore
              ? `<button type="button" class="hrh-tour-music-btn ${musicEnabled ? '' : 'is-muted'}" data-tour-music-toggle aria-pressed="${musicEnabled}" title="Toggle background instrumental score (WCAG 1.4.7)">
                  <i class="fa-solid ${musicEnabled ? 'fa-music' : 'fa-volume-xmark'}"></i>
                  <span>${musicEnabled ? 'Music: On' : 'Music: Off'}</span>
                </button>`
              : ''
          }
          ${
            watchPrompt
              ? `<button type="button" class="hrh-tour-question-btn" data-tour-question-toggle aria-pressed="true" title="Show / hide Watch &amp; Listen board question (Key: Q)">
                  <i class="fa-solid fa-circle-question"></i><span>Question</span>
                </button>`
              : ''
          }
          <div class="hrh-tour-mode-switch" role="group" aria-label="Presentation view">
            <button type="button" class="hrh-tour-mode-btn ${viewMode === 'visual' ? 'is-active' : ''}" data-tour-mode="visual" aria-pressed="${viewMode === 'visual'}" title="Full screen visual source + audio only, no subtitles or bottom bar (Key: V)">
              <i class="fa-solid fa-image"></i><span>Visual Only</span>
            </button>
            <button type="button" class="hrh-tour-mode-btn ${viewMode === 'full' ? 'is-active' : ''}" data-tour-mode="full" aria-pressed="${viewMode === 'full'}" title="Full screen with subtitles, chapter headings, and progress bar (Key: V)">
              <i class="fa-solid fa-closed-captioning"></i><span>Words &amp; Controls</span>
            </button>
          </div>
          ${canFullscreen ? `<button type="button" class="hrh-tour-icon-btn" data-tour-fullscreen aria-label="Toggle Browser Fullscreen" title="Browser Fullscreen (F)"><i class="fa-solid fa-expand"></i></button>` : ''}
          <button type="button" class="hrh-tour-close" aria-label="Close Guided Tour" title="Close (Esc)">&times;</button>
        </div>
      </div>
      ${watchStripHtml}
      <div class="hrh-tour-stage">
        <div class="hrh-tour-canvas">
          ${
            isOverture
              ? `<img class="hrh-tour-img hrh-tour-img-layer is-active ${tour.beats[0]?.fit === 'contain' ? 'is-contain' : ''}" data-layer="a" src="${imgUrl}" alt="${tour.title}" style="object-position: ${tour.beats[0]?.objectPosition || '50% 50%'};" />
                 <img class="hrh-tour-img hrh-tour-img-layer is-standby" data-layer="b" src="${imgUrl}" alt="${tour.title}" />
                 <div class="hrh-overture-diptych-layer is-standby" data-overture-diptych="a" aria-hidden="true"></div>
                 <div class="hrh-overture-diptych-layer is-standby" data-overture-diptych="b" aria-hidden="true"></div>
                 <div class="hrh-overture-dip-veil" data-overture-dip-veil aria-hidden="true"></div>`
              : `<img class="hrh-tour-img" src="${imgUrl}" alt="${tour.title}" />`
          }
          <div class="hrh-tour-vignette"></div>
        </div>
        ${openingTitleHtml}
        ${closingTitleHtml}
        ${dilemmaHtml}
        ${watchHoldHtml}
        ${cameoEndBarHtml}
        ${
          !isOverture
            ? `<button type="button" class="hrh-tour-stage-play-pill" data-tour-stage-play aria-label="Play audio tour (${fmtTime(tour.durationSec)})">
                <i class="fa-solid fa-play" aria-hidden="true"></i>
                <span>Play &middot; ${fmtTime(tour.durationSec)}</span>
              </button>`
            : ''
        }
        <div class="hrh-tour-visual-hud" data-tour-visual-hud>
          <button type="button" class="hrh-tour-visual-hud-play" data-tour-hud-play aria-label="Play or pause">
            <i class="fa-solid fa-play"></i>
          </button>
          <input type="range" class="hrh-tour-progress hrh-tour-hud-progress" data-tour-hud-progress min="0" max="${tour.durationSec}" step="0.1" value="0" aria-label="Tour playback progress" />
          <div class="hrh-tour-time hrh-tour-hud-time" data-tour-hud-time>0:00 / ${fmtTime(tour.durationSec)}</div>
          <button type="button" class="hrh-tour-hud-cc-btn" data-tour-hud-cc title="Show captions and chapter controls (V)">CC &amp; Words</button>
        </div>
      </div>
      <div class="hrh-tour-subtitle-bar is-idle" aria-live="polite">${isOverture ? (solemn ? 'Press Play or Space to begin the Archival Context&hellip;' : 'Press Play or Space to launch the Unit Trailer&hellip;') : isCameoTour ? (solemn ? 'Press Play or Space to begin the Archival Context&hellip;' : 'Press Play or Space to begin the Closer Look Audio&hellip;') : 'Press Play or Space to begin the Guided Source Tour&hellip;'}</div>
      <div class="hrh-tour-controls">
        <div class="hrh-tour-chapters">
          ${tour.beats
            .map(
              (b, idx) =>
                `<button type="button" class="hrh-tour-chapter-btn ${idx === 0 ? 'is-active' : ''}" data-beat-idx="${idx}">${b.label}</button>`
            )
            .join('')}
        </div>
        <div class="hrh-tour-transport">
          <button type="button" class="hrh-tour-btn" data-tour-play ${viewMode === 'full' ? 'autofocus' : ''} title="Play / Pause (Space)">
            <i class="fa-solid fa-play"></i><span>Play</span>
          </button>
          <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-replay aria-label="Restart from beginning" title="Restart from beginning">
            <i class="fa-solid fa-redo"></i>
          </button>
          ${
            !isOverture
              ? `<button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-pause-predict aria-pressed="false" title="Auto-pause between beats for class questioning (Pause & Predict)">
                  <i class="fa-solid fa-chalkboard-user"></i><span>Pause &amp; Predict</span>
                </button>`
              : ''
          }
          <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-speed title="Cycle playback speed (0.85×, 1×, 1.15×)" aria-label="Playback speed 1×">1×</button>
          <input type="range" class="hrh-tour-progress" min="0" max="${tour.durationSec}" step="0.1" value="0" aria-label="Tour playback progress" />
          <div class="hrh-tour-time">0:00 / ${fmtTime(tour.durationSec)}</div>
          ${
            tour.credit
              ? `<button type="button" class="hrh-tour-credit-toggle" data-tour-credit-toggle aria-expanded="false" title="Show archival credits and licences">
                  <i class="fa-solid fa-circle-info" aria-hidden="true"></i><span>Credits</span>
                </button>`
              : ''
          }
        </div>
        <div class="hrh-tour-credit">${tour.credit}<span class="hrh-tour-credit-keys"> • Keys: Space (Play/Pause), ←/→ (Chapters), V (Visual Only / Words)${watchPrompt ? ', Q (Question)' : ''}, F (Fullscreen), Esc (Close)</span></div>
      </div>
    </div>
  `;

  document.documentElement.classList.add('hrh-tour-scroll-lock');
  document.body.classList.add('hrh-tour-scroll-lock');
  document.body.appendChild(modal);
  if (typeof modal.showModal === 'function') {
    modal.showModal();
  } else {
    modal.setAttribute('open', '');
  }

  const dialogEl = modal.querySelector('.hrh-tour-dialog');
  const headerEl = modal.querySelector('.hrh-tour-header');
  const stageEl = modal.querySelector('.hrh-tour-stage');
  const primaryImgEl = modal.querySelector('[data-layer="a"]') || modal.querySelector('.hrh-tour-img');
  const secondaryImgEl = modal.querySelector('[data-layer="b"]');
  const diptychLayerA = modal.querySelector('[data-overture-diptych="a"]');
  const diptychLayerB = modal.querySelector('[data-overture-diptych="b"]');
  let activeDiptychEl = diptychLayerA;
  let standbyDiptychEl = diptychLayerB;
  const dipVeilEl = modal.querySelector('[data-overture-dip-veil]');
  let activeImgEl = primaryImgEl;
  let standbyImgEl = secondaryImgEl;
  let activeImgRelSrc = tour.image || '';
  const openingTitleEl = modal.querySelector('[data-overture-opening-title]');
  const closingTitleEl = modal.querySelector('[data-overture-closing-title]');
  const dilemmaEl = modal.querySelector('[data-overture-dilemma]');
  const watchHoldEl = modal.querySelector('[data-tour-watch-hold]');
  const cameoEndEl = modal.querySelector('[data-tour-cameo-end]');
  const cameoCloseBtn = modal.querySelector('[data-tour-cameo-close]');
  const cameoReplayBtn = modal.querySelector('[data-tour-cameo-replay]');
  const watchStripEl = modal.querySelector('[data-tour-watch-strip]');
  const watchBadgeEl = modal.querySelector('[data-tour-watch-badge]');
  const watchTextEl = modal.querySelector('[data-tour-watch-text]');
  const watchReopenBtn = modal.querySelector('[data-tour-watch-reopen]');
  const questionToggleBtn = modal.querySelector('[data-tour-question-toggle]');
  const musicToggleBtn = modal.querySelector('[data-tour-music-toggle]');
  const subtitleEl = modal.querySelector('.hrh-tour-subtitle-bar');
  const playBtn = modal.querySelector('[data-tour-play]');
  const headerPlayBtn = modal.querySelector('[data-tour-header-play]');
  const replayBtn = modal.querySelector('[data-tour-replay]');
  const pausePredictBtn = modal.querySelector('[data-tour-pause-predict]');
  const speedBtn = modal.querySelector('[data-tour-speed]');
  const fullscreenBtn = modal.querySelector('[data-tour-fullscreen]');
  const modeBtns = Array.from(modal.querySelectorAll('[data-tour-mode]'));
  const controlsEl = modal.querySelector('.hrh-tour-controls');
  const chaptersEl = modal.querySelector('.hrh-tour-chapters');
  const creditToggleBtn = modal.querySelector('[data-tour-credit-toggle]');
  const visualHudEl = modal.querySelector('[data-tour-visual-hud]');
  const hudPlayBtn = modal.querySelector('[data-tour-hud-play]');
  const hudCcBtn = modal.querySelector('[data-tour-hud-cc]');
  const stagePlayPillBtn = modal.querySelector('[data-tour-stage-play]');
  const hudProgressEl = modal.querySelector('[data-tour-hud-progress]');
  const hudTimeEl = modal.querySelector('[data-tour-hud-time]');
  const progressEl = modal.querySelector('.hrh-tour-transport .hrh-tour-progress');
  const timeEl = modal.querySelector('.hrh-tour-transport .hrh-tour-time');
  const closeBtn = modal.querySelector('.hrh-tour-close');
  const chapterBtns = Array.from(modal.querySelectorAll('.hrh-tour-chapter-btn'));

  const scrollActiveChapterIntoView = (idx) => {
    if (!chaptersEl || !chapterBtns[idx]) return;
    if (chaptersEl.scrollWidth <= chaptersEl.clientWidth + 4) return;
    const btn = chapterBtns[idx];
    const targetLeft = Math.max(
      0,
      btn.offsetLeft - (chaptersEl.clientWidth - btn.offsetWidth) / 2,
    );
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      chaptersEl.scrollTo({ left: targetLeft, behavior: prefersReduced ? 'auto' : 'smooth' });
    } catch (_) {
      chaptersEl.scrollLeft = targetLeft;
    }
  };

  if (creditToggleBtn && controlsEl) {
    creditToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = controlsEl.classList.toggle('is-credits-open');
      creditToggleBtn.setAttribute('aria-expanded', String(open));
    });
  }

  const audio = new Audio(audioUrl);
  audio.preload = 'auto';
  audio.preservesPitch = true;
  const SPEED_STEPS = [0.85, 1, 1.15];
  let tourSpeed = 1;
  try {
    const saved = Number(window.localStorage.getItem('hrh_tour_speed'));
    if (SPEED_STEPS.includes(saved)) tourSpeed = saved;
  } catch (_) {}
  const applyTourSpeed = (val) => {
    tourSpeed = val;
    audio.preservesPitch = true;
    audio.playbackRate = val;
    if (speedBtn) {
      speedBtn.textContent = `${val}×`;
      speedBtn.setAttribute('aria-label', `Playback speed ${val}×`);
      speedBtn.classList.toggle('is-active', val !== 1);
    }
    try {
      window.localStorage.setItem('hrh_tour_speed', String(val));
    } catch (_) {}
  };
  applyTourSpeed(tourSpeed);
  if (speedBtn) {
    speedBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = SPEED_STEPS[(SPEED_STEPS.indexOf(tourSpeed) + 1) % SPEED_STEPS.length];
      applyTourSpeed(next);
    });
  }
  activeTourAudioEl = audio;
  window.__hrhActiveTourAudio = audio;

  const scoreAudio = scoreAudioUrl ? new Audio() : null;
  if (scoreAudio) {
    scoreAudio.crossOrigin = 'anonymous';
    scoreAudio.preload = 'auto';
    scoreAudio.src = scoreAudioUrl;
    scoreAudio.volume = musicEnabled ? 0.26 : 0;
  }
  activeTourScoreAudioEl = scoreAudio;

  let scoreAudioCtx = null;
  let scoreGainNode = null;
  let scoreWebAudioFailed = false;
  let currentScoreGain = musicEnabled ? 0.26 : 0;

  const initScoreWebAudio = () => {
    if (!scoreAudio || scoreWebAudioFailed) return;
    if (scoreAudioCtx) {
      if (scoreAudioCtx.state === 'suspended') {
        scoreAudioCtx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      scoreWebAudioFailed = true;
      modal.dataset.scoreAudioMode = 'html5';
      return;
    }
    try {
      scoreAudioCtx = new AudioCtx();
      registerAudioContext(scoreAudioCtx);
      const srcNode = scoreAudioCtx.createMediaElementSource(scoreAudio);
      scoreGainNode = scoreAudioCtx.createGain();
      const initVal = musicEnabled ? computeScoreTargetVol(audio.currentTime || 0) : 0;
      currentScoreGain = initVal;
      scoreGainNode.gain.setValueAtTime(initVal, scoreAudioCtx.currentTime);
      srcNode.connect(scoreGainNode);
      scoreGainNode.connect(scoreAudioCtx.destination);
      scoreAudio.volume = 1;
      modal.dataset.scoreAudioMode = 'webaudio';
      if (scoreAudioCtx.state === 'suspended') {
        scoreAudioCtx.resume().catch(() => {});
      }
    } catch (_) {
      scoreWebAudioFailed = true;
      scoreAudioCtx = null;
      scoreGainNode = null;
      modal.dataset.scoreAudioMode = 'html5';
    }
  };

  const applyScoreGain = (val) => {
    if (!scoreAudio) return;
    const v = Math.max(0, Math.min(1, Number(val) || 0));
    currentScoreGain = v;
    if (scoreGainNode && scoreAudioCtx) {
      if (scoreAudioCtx.state === 'suspended') {
        scoreAudioCtx.resume().catch(() => {});
      }
      scoreGainNode.gain.setValueAtTime(v, scoreAudioCtx.currentTime);
    } else {
      scoreAudio.volume = v;
    }
  };

  const stepScoreGain = (target) => {
    const t = Math.max(0, Math.min(1, Number(target) || 0));
    const rate = t <= 0.03 ? 0.12 : 0.045;
    currentScoreGain += (t - currentScoreGain) * rate;
    applyScoreGain(currentScoreGain);
  };

  let duckRafId = null;
  let lastSyncBeatCheck = -1;
  const hasDynamicDrop = (tour.beats || []).some((b) => b.scoreDrop === true);
  const computeScoreTargetVol = (t) => {
    if (!musicEnabled || !scoreAudio) return 0;
    const beats = tour.beats || [];
    if (!beats.length) return 0.1;
    const firstStart = typeof beats[0].speechStartSec === 'number' ? beats[0].speechStartSec : 2.0;
    const lastBeat = beats[beats.length - 1];
    const lastEnd = typeof lastBeat.speechEndSec === 'number' ? lastBeat.speechEndSec : tour.durationSec - 2.0;

    // Bloom gently during cold open and final resolution chord
    if (t < firstStart - 0.18) {
      return 0.26;
    }
    if (t > lastEnd + 0.15) {
      return hasDynamicDrop ? 0.34 : 0.26;
    }

    // Per-beat explicit dynamic drops (Act III silence drop) or explicit score gain overrides
    let activeBeat = null;
    for (let i = beats.length - 1; i >= 0; i--) {
      if (t >= (typeof beats[i].startSec === 'number' ? beats[i].startSec : 0)) {
        activeBeat = beats[i];
        break;
      }
    }
    if (activeBeat?.scoreDrop === true) {
      return 0.015;
    }
    if (typeof activeBeat?.scoreGain === 'number') {
      return activeBeat.scoreGain;
    }

    // Bloom gently ONLY across true canvas-change act swells (>= 0.75s gaps), never short same-canvas pauses
    for (let i = 1; i < beats.length; i++) {
      const prev = beats[i - 1];
      const curr = beats[i];
      if (
        prev.image !== curr.image &&
        typeof prev.speechEndSec === 'number' &&
        typeof curr.speechStartSec === 'number' &&
        curr.speechStartSec - prev.speechEndSec >= 0.75
      ) {
        if (t >= prev.speechEndSec + 0.08 && t <= curr.speechStartSec - 0.18) {
          return 0.24;
        }
      }
    }
    return 0.1;
  };

  const stopPlaybackSyncLoop = () => {
    if (duckRafId) {
      cancelAnimationFrame(duckRafId);
      duckRafId = null;
    }
  };

  const startPlaybackSyncLoop = () => {
    if ((!scoreAudio && !isOverture) || duckRafId) return;
    const step = () => {
      if (audio.paused || isCleanedUp) {
        duckRafId = null;
        return;
      }
      const t = audio.currentTime;
      if (scoreAudio && musicEnabled) {
        const target = computeScoreTargetVol(t);
        stepScoreGain(target);
        if (!scoreAudio.paused && !audio.ended && Math.abs(scoreAudio.currentTime - t) > 0.35) {
          scoreAudio.currentTime = Math.min(scoreAudio.duration || t, t);
        }
        if (scoreAudio.paused && !audio.ended) {
          if (Math.abs(scoreAudio.currentTime - t) > 0.25) {
            scoreAudio.currentTime = Math.min(scoreAudio.duration || t, t);
          }
          scoreAudio.play().catch(() => {});
        }
      }
      if (isOverture) {
        syncOvertureTitleCards(t);
        if (Math.abs(t - lastSyncBeatCheck) >= 0.04) {
          lastSyncBeatCheck = t;
          syncBeatToTime(t);
        }
      }
      duckRafId = requestAnimationFrame(step);
    };
    duckRafId = requestAnimationFrame(step);
  };

  const stopDuckLoop = stopPlaybackSyncLoop;
  const startDuckLoop = startPlaybackSyncLoop;

  if (musicToggleBtn && scoreAudio) {
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      musicEnabled = !musicEnabled;
      try {
        window.localStorage.setItem('hrh_overture_music', musicEnabled ? 'on' : 'off');
      } catch (_) {}
      musicToggleBtn.classList.toggle('is-muted', !musicEnabled);
      musicToggleBtn.setAttribute('aria-pressed', String(musicEnabled));
      musicToggleBtn.innerHTML = `<i class="fa-solid ${musicEnabled ? 'fa-music' : 'fa-volume-xmark'}"></i><span>${musicEnabled ? 'Music: On' : 'Music: Off'}</span>`;
      if (!musicEnabled) {
        applyScoreGain(0);
        try {
          scoreAudio.pause();
        } catch (_) {}
      } else {
        initScoreWebAudio();
        applyScoreGain(computeScoreTargetVol(audio.currentTime));
        if (!audio.paused) {
          scoreAudio.currentTime = Math.min(scoreAudio.duration || audio.currentTime, audio.currentTime);
          scoreAudio.play().catch(() => {});
          startDuckLoop();
        }
      }
    });
  }

  let endDilemmaTimer = null;
  const cancelEndDilemmaTimer = () => {
    if (endDilemmaTimer) {
      clearTimeout(endDilemmaTimer);
      endDilemmaTimer = null;
    }
  };

  let watchHoldTimer = null;
  let showWatchQuestion = true;
  let holdDismissedToFullImage = false;
  const cancelWatchHoldTimer = () => {
    if (watchHoldTimer) {
      clearTimeout(watchHoldTimer);
      watchHoldTimer = null;
    }
  };

  const updateSourceDockOrientation = () => {
    if (!dialogEl || !isSourceTour) return;
    const natW = primaryImgEl?.naturalWidth || 0;
    const natH = primaryImgEl?.naturalHeight || 0;
    const stageW = stageEl?.clientWidth || window.innerWidth || 0;
    const useSideDock =
      stageW >= 860 && natW > 0 && natH > 0 && natW / natH <= 1.25;
    dialogEl.classList.toggle('is-hold-dock-side', useSideDock);
    dialogEl.classList.toggle('is-hold-dock-bottom', !useSideDock);
  };

  const syncWatchStripContent = () => {
    if (!watchStripEl || !watchPrompt) return;
    const pinnedQuestion = holdDismissedToFullImage && audio.ended;
    const badgeLabel = pinnedQuestion
      ? solemn
        ? 'ARCHIVAL REFLECTION'
        : isKs2
          ? 'WHAT CAN WE WORK OUT?'
          : 'CLASS DISCUSSION'
      : watchPrompt.eyebrow;
    const textVal = pinnedQuestion ? watchPrompt.question : watchPrompt.watchCue || '';
    if (watchBadgeEl) {
      const spanEl = watchBadgeEl.querySelector('span');
      if (spanEl) {
        spanEl.textContent = badgeLabel;
      } else {
        watchBadgeEl.innerHTML = `<i class="fa-solid fa-ear-listen" aria-hidden="true"></i> <span>${escTourHtml(badgeLabel)}</span>`;
      }
    }
    if (watchTextEl) {
      watchTextEl.textContent = textVal;
    }
    watchStripEl.classList.toggle('is-cue-empty', !textVal);
    if (watchReopenBtn) {
      watchReopenBtn.style.display = pinnedQuestion ? 'inline-flex' : 'none';
    }
  };

  const setWatchHoldVisible = (show) => {
    if (!watchHoldEl) return;
    const vis = Boolean(show);
    if (vis && isSourceTour) {
      updateSourceDockOrientation();
    } else if (!vis && dialogEl) {
      dialogEl.classList.remove('is-hold-dock-side', 'is-hold-dock-bottom');
    }
    watchHoldEl.classList.toggle('is-visible', vis);
    watchHoldEl.setAttribute('aria-hidden', String(!vis));
    if (dialogEl) dialogEl.classList.toggle('is-watch-hold-open', vis);
    syncWatchStripContent();
  };

  const toggleWatchQuestion = () => {
    if (!watchPrompt) return;
    showWatchQuestion = !showWatchQuestion;
    if (dialogEl) dialogEl.classList.toggle('is-question-hidden', !showWatchQuestion);
    if (questionToggleBtn) {
      questionToggleBtn.setAttribute('aria-pressed', String(showWatchQuestion));
      questionToggleBtn.classList.toggle('is-off', !showWatchQuestion);
    }
    if (!showWatchQuestion) {
      cancelWatchHoldTimer();
      setWatchHoldVisible(false);
    } else if (audio.ended && watchHoldEl) {
      if (!holdDismissedToFullImage) {
        setWatchHoldVisible(true);
      } else {
        syncWatchStripContent();
      }
    }
  };

  if (watchReopenBtn) {
    watchReopenBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      holdDismissedToFullImage = false;
      setWatchHoldVisible(true);
    });
  }

  if (questionToggleBtn) {
    questionToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWatchQuestion();
    });
  }

  if (watchHoldEl) {
    watchHoldEl.addEventListener('click', (e) => e.stopPropagation());
    const holdCloseBtn = watchHoldEl.querySelector('[data-tour-hold-close]');
    if (holdCloseBtn) {
      holdCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetDrawer = findSourceDrawer();
        closeSourceTour();
        if (targetDrawer) {
          targetDrawer.open = true;
          const prefersReduced =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          targetDrawer.scrollIntoView({
            behavior: prefersReduced ? 'instant' : 'smooth',
            block: 'center',
          });
          const focusTarget =
            targetDrawer.querySelector('.source-enquiry-question, .eee-source-content h4, summary') ||
            targetDrawer;
          if (focusTarget && typeof focusTarget.focus === 'function') {
            if (!focusTarget.hasAttribute('tabindex') && focusTarget.tagName !== 'SUMMARY') {
              focusTarget.setAttribute('tabindex', '-1');
            }
            try {
              focusTarget.focus({ preventScroll: true });
            } catch (_) {
              focusTarget.focus();
            }
          }
        }
      });
    }
    const holdReplayBtn = watchHoldEl.querySelector('[data-tour-hold-replay]');
    if (holdReplayBtn) {
      holdReplayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        replayBtn.click();
      });
    }
    const holdDismissBtn = watchHoldEl.querySelector('[data-tour-hold-dismiss]');
    if (holdDismissBtn) {
      holdDismissBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        holdDismissedToFullImage = true;
        setWatchHoldVisible(false);
      });
    }
  }

  let cameoEndTimer = null;
  const cancelCameoEndTimer = () => {
    if (cameoEndTimer) {
      clearTimeout(cameoEndTimer);
      cameoEndTimer = null;
    }
  };
  const setCameoEndVisible = (show) => {
    if (!cameoEndEl) return;
    const vis = Boolean(show);
    cameoEndEl.classList.toggle('is-visible', vis);
    cameoEndEl.setAttribute('aria-hidden', String(!vis));
  };
  if (cameoEndEl) {
    cameoEndEl.addEventListener('click', (e) => e.stopPropagation());
    if (cameoCloseBtn) {
      cameoCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSourceTour();
      });
    }
    if (cameoReplayBtn) {
      cameoReplayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        replayBtn.click();
      });
    }
  }

  const setDilemmaVisible = (show) => {
    if (!dilemmaEl) return;
    if (show) {
      if (openingTitleEl) openingTitleEl.classList.remove('is-visible');
      if (closingTitleEl) closingTitleEl.classList.remove('is-visible');
    }
    dilemmaEl.classList.toggle('is-visible', Boolean(show));
  };

  const syncOvertureTitleCards = (t) => {
    if (!isOverture) return;
    const beats = tour.beats || [];
    if (!beats.length) return;
    const firstSpeech = typeof beats[0].speechStartSec === 'number' ? beats[0].speechStartSec : 3.2;
    const lastBeat = beats[beats.length - 1];
    const lastSpeechEnd = typeof lastBeat.speechEndSec === 'number' ? lastBeat.speechEndSec : tour.durationSec - 3.2;
    const dilemmaVisible = Boolean(dilemmaEl && dilemmaEl.classList.contains('is-visible'));

    if (openingTitleEl) {
      const showOpening = hasStartedPlayback && !audio.ended && !dilemmaVisible && t < firstSpeech + 0.25;
      openingTitleEl.classList.toggle('is-visible', showOpening);
    }
    const showClosing = Boolean(
      closingTitleEl && hasStartedPlayback && !dilemmaVisible && (audio.ended || t >= lastSpeechEnd - 0.35),
    );
    if (closingTitleEl) {
      closingTitleEl.classList.toggle('is-visible', showClosing);
    }
    if (subtitleEl) {
      if (showClosing || dilemmaVisible) {
        if (!subtitleEl.dataset.closingCleared) {
          subtitleEl.dataset.closingCleared = '1';
          subtitleEl.innerHTML = '';
        }
      } else if (subtitleEl.dataset.closingCleared) {
        delete subtitleEl.dataset.closingCleared;
        if (currentBeatIdx >= 0 && beats[currentBeatIdx]) {
          subtitleEl.classList.remove('is-idle');
          renderBeatSubtitle(beats[currentBeatIdx]);
        }
      }
    }
    if (hasStartedPlayback && currentBeatIdx === 0 && subtitleEl && !showClosing && !dilemmaVisible) {
      if (t < firstSpeech - 0.25) {
        if (!subtitleEl.dataset.coldOpenShown) {
          subtitleEl.dataset.coldOpenShown = '1';
          subtitleEl.classList.add('is-idle');
          subtitleEl.textContent = tour.eyebrow || 'Unit Overture…';
        }
      } else if (subtitleEl.dataset.coldOpenShown) {
        delete subtitleEl.dataset.coldOpenShown;
        subtitleEl.classList.remove('is-idle');
        renderBeatSubtitle(beats[0]);
      }
    }
  };

  if (dilemmaEl) {
    dilemmaEl.addEventListener('click', (e) => e.stopPropagation());
    dilemmaEl.querySelectorAll('[data-overture-start-enquiry]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.getAttribute('data-overture-start-enquiry') || '0', 10) || 0;
        closeSourceTour();
        if (typeof window.renderLessonByIndex === 'function') {
          window.renderLessonByIndex(idx);
        } else {
          const card = document.querySelector(`.homepage-lesson-card[data-index="${idx}"]`);
          if (card) card.click();
        }
      });
    });
    const ovMuseumBtn = dilemmaEl.querySelector('[data-overture-open-museum]');
    if (ovMuseumBtn) {
      ovMuseumBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mUnitId = ovMuseumBtn.getAttribute('data-overture-open-museum');
        closeSourceTour();
        if (mUnitId && typeof window.hhOpenMuseumCabinet === 'function') {
          window.hhOpenMuseumCabinet({ unitId: mUnitId });
        }
      });
    }
    const ovReplayBtn = dilemmaEl.querySelector('[data-overture-replay]');
    if (ovReplayBtn) {
      ovReplayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        replayBtn.click();
      });
    }
  }

  let currentBeatIdx = -1;
  let hasStartedPlayback = false;
  let pauseBetweenBeats = false;
  let pausedAtBeatIdx = -1;
  let chromeIdleTimer = null;
  let pointerInHeader = false;

  const clearChromeIdleTimer = () => {
    if (chromeIdleTimer) {
      clearTimeout(chromeIdleTimer);
      chromeIdleTimer = null;
    }
  };

  const wakeVisualChrome = () => {
    clearChromeIdleTimer();
    if (dialogEl) dialogEl.classList.remove('is-chrome-idle');
    if (viewMode === 'visual' && !audio.paused && !pointerInHeader) {
      chromeIdleTimer = setTimeout(() => {
        if (viewMode === 'visual' && !audio.paused && !pointerInHeader && dialogEl) {
          dialogEl.classList.add('is-chrome-idle');
        }
      }, 1600);
    }
  };

  const setViewMode = (nextMode) => {
    viewMode = nextMode === 'visual' ? 'visual' : 'full';
    try {
      window.localStorage.setItem(TOUR_VIEW_MODE_STORAGE_KEY, viewMode);
    } catch (_) {}
    if (dialogEl) {
      dialogEl.classList.toggle('is-visual-only', viewMode === 'visual');
      if (viewMode === 'full') dialogEl.classList.remove('is-chrome-idle');
    }
    modeBtns.forEach((btn) => {
      const active = btn.dataset.tourMode === viewMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    wakeVisualChrome();
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setViewMode(btn.dataset.tourMode);
    });
  });

  const getFullscreenEl = () =>
    document.fullscreenElement || document.webkitFullscreenElement || null;

  const updateFullscreenIcon = () => {
    if (!fullscreenBtn) return;
    const fsEl = getFullscreenEl();
    const isFs = Boolean(
      fsEl && (fsEl === dialogEl || fsEl === modal || fsEl === document.documentElement),
    );
    fullscreenBtn.innerHTML = isFs
      ? '<i class="fa-solid fa-compress"></i>'
      : '<i class="fa-solid fa-expand"></i>';
    fullscreenBtn.title = isFs ? 'Exit Browser Fullscreen (F)' : 'Browser Fullscreen (F)';
  };

  const toggleBrowserFullscreen = () => {
    if (!canFullscreen) return;
    const fsEl = getFullscreenEl();
    if (fsEl) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth <= 932) return;
    const target = dialogEl || document.documentElement;
    if (target?.requestFullscreen) {
      target.requestFullscreen().catch(() => {
        document.documentElement?.requestFullscreen?.().catch(() => {});
      });
    } else if (target?.webkitRequestFullscreen) {
      target.webkitRequestFullscreen();
    } else if (document.documentElement?.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleBrowserFullscreen();
    });
  }
  document.addEventListener('fullscreenchange', updateFullscreenIcon);
  document.addEventListener('webkitfullscreenchange', updateFullscreenIcon);

  if (visualHudEl) {
    visualHudEl.addEventListener('click', (e) => e.stopPropagation());
    visualHudEl.addEventListener('pointerenter', () => {
      pointerInHeader = true;
      wakeVisualChrome();
    });
    visualHudEl.addEventListener('pointerleave', () => {
      pointerInHeader = false;
      wakeVisualChrome();
    });
  }
  if (headerEl) {
    headerEl.addEventListener('pointerenter', () => {
      pointerInHeader = true;
      wakeVisualChrome();
    });
    headerEl.addEventListener('pointerleave', () => {
      pointerInHeader = false;
      wakeVisualChrome();
    });
  }
  modal.addEventListener('pointermove', () => {
    if (viewMode === 'visual') wakeVisualChrome();
  });

  if (pausePredictBtn) {
    pausePredictBtn.addEventListener('click', () => {
      pauseBetweenBeats = !pauseBetweenBeats;
      pausedAtBeatIdx = -1;
      pausePredictBtn.setAttribute('aria-pressed', String(pauseBetweenBeats));
      pausePredictBtn.style.background = pauseBetweenBeats ? '#d97706' : '';
      pausePredictBtn.style.color = pauseBetweenBeats ? '#0f172a' : '';
      pausePredictBtn.style.borderColor = pauseBetweenBeats ? '#f59e0b' : '';
    });
  }

  const revealTourNarration = () => {
    if (!hasStartedPlayback) {
      hasStartedPlayback = true;
      if (subtitleEl) subtitleEl.classList.remove('is-idle');
    }
  };

  let currentCam = { dx: 0, dy: 0, scale: 1 };
  let activeCamAnim = null;
  let activeImgLockedObjPos = tour.beats?.[0]?.objectPosition || '50% 50%';
  const layerAnims = new WeakMap();
  const layerCams = new WeakMap();

  const isPortraitMobileStage = () => {
    const stageW = stageEl?.clientWidth || window.innerWidth || 0;
    const stageH = stageEl?.clientHeight || window.innerHeight || 0;
    if (!stageW || !stageH) return false;
    return stageW <= 768 && stageW / stageH < 1.15;
  };

  const shouldUseMobilePortraitContain = (beat, targetImg) => {
    if (!isOverture || !isPortraitMobileStage()) return false;
    if (beat?.fit === 'contain' || beat?.fit === 'map') return false;
    const stageW = stageEl?.clientWidth || window.innerWidth || 0;
    const stageH = stageEl?.clientHeight || window.innerHeight || 0;
    const stageAspect = stageW / Math.max(1, stageH);
    const natW = targetImg?.naturalWidth || 0;
    const natH = targetImg?.naturalHeight || 0;
    const imgAspect = natW > 0 && natH > 0 ? natW / natH : 1.45;
    return imgAspect > stageAspect * 1.15;
  };

  const isWideMapImage = (beat, targetImg) => {
    if (!beat || (beat.fit !== 'contain' && beat.fit !== 'map')) return false;
    if (beat.fit === 'map') return true;
    const natW = targetImg?.naturalWidth || 0;
    const natH = targetImg?.naturalHeight || 0;
    if (natW > 0 && natH > 0) return natW / natH >= 1.65;
    return /map|atlas/i.test(String(beat.image || ''));
  };

  const applyContainClasses = (imgEl, beat) => {
    if (!imgEl || !isOverture) return;
    const isContain = beat?.fit === 'contain' || beat?.fit === 'map';
    const isWide = isContain && isWideMapImage(beat, imgEl);
    const isMobileContain = !isContain && shouldUseMobilePortraitContain(beat, imgEl);
    imgEl.classList.toggle('is-contain', isContain);
    imgEl.classList.toggle('is-contain-framed', isContain && !isWide);
    imgEl.classList.toggle('is-mobile-contain', isMobileContain);
  };

  const getMaxSharpScale = (targetImg, { isContain = false, isWideMap = false, isMobileContain = false } = {}) => {
    if (!isOverture) return 2.4;
    if (isWideMap) return 1.04;
    if (isContain) return 1.06;
    if (isMobileContain) return 1.12;
    const natW = targetImg?.naturalWidth || 0;
    const stageW = stageEl?.clientWidth || window.innerWidth || 0;
    if (natW <= 0 || stageW <= 0) return isPortraitMobileStage() ? 1.2 : 1.38;
    // Cap effective linear upscale to <= 1.75x native pixels so low/medium-res photos stay crisp!
    const resBound = (natW * 1.75) / stageW;
    const portraitCap = isPortraitMobileStage() ? 1.24 : 2.1;
    return Math.max(1.06, Math.min(portraitCap, resBound));
  };

  const capScaleForImageResolution = (requestedScale, targetImg, beat) => {
    const isContain = beat?.fit === 'contain' || beat?.fit === 'map';
    const isWideMap = isContain && isWideMapImage(beat, targetImg);
    const isMobileContain = !isContain && shouldUseMobilePortraitContain(beat, targetImg);
    const maxS = getMaxSharpScale(targetImg, { isContain, isWideMap, isMobileContain });
    const minS = isContain ? 1.0 : 1.0;
    return Math.max(minS, Math.min(maxS, Number(requestedScale) || 1));
  };

  const computeBeatStartEndScales = (beat, targetImg) => {
    const isContain = beat?.fit === 'contain' || beat?.fit === 'map';
    const isWideMap = isContain && isWideMapImage(beat, targetImg);
    const isMobileContain = !isContain && shouldUseMobilePortraitContain(beat, targetImg);
    const maxS = getMaxSharpScale(targetImg, { isContain, isWideMap, isMobileContain });
    const rawStart =
      typeof beat?.startScale === 'number'
        ? beat.startScale
        : isWideMap
          ? 1.03
          : isContain
            ? 1.0
            : beat?.isPullBack
              ? 1.16
              : 1.04;
    const rawEnd =
      typeof beat?.scale === 'number'
        ? beat.scale
        : isWideMap
          ? 1.0
          : isContain
            ? 1.03
            : 1.14;
    if (isWideMap) {
      // Keep borderless 16:9 maps razor-sharp & edge-safe: subtle gentle drift between 1.0 and <= 1.035
      return rawStart >= rawEnd
        ? { startScale: Math.min(1.035, Math.max(1.0, rawStart)), endScale: 1.0 }
        : { startScale: 1.0, endScale: Math.min(1.035, Math.max(1.0, rawEnd)) };
    }
    if (isMobileContain) {
      // Portrait phone viewing a landscape plate: show the full artwork cleanly with gentle Ken Burns drift
      return rawStart >= rawEnd
        ? { startScale: beat?.isPullBack ? 1.08 : 1.11, endScale: 1.0 }
        : { startScale: 1.0, endScale: 1.09 };
    }
    let startScale = capScaleForImageResolution(rawStart, targetImg, beat);
    let endScale = capScaleForImageResolution(rawEnd, targetImg, beat);
    if (Math.abs(startScale - endScale) < 0.03) {
      const span = Math.min(0.06, Math.max(0.02, maxS - 1.0));
      if (rawStart >= rawEnd) {
        startScale = Math.min(maxS, Math.max(1.0, endScale + span));
        endScale = Math.max(1.0, startScale - span);
      } else {
        startScale = Math.max(1.0, Math.min(maxS - span, startScale));
        endScale = Math.min(maxS, startScale + span);
      }
    }
    return { startScale, endScale };
  };

  const pauseVisualAnims = () => {
    [primaryImgEl, secondaryImgEl].forEach((el) => {
      if (!el) return;
      const a = layerAnims.get(el);
      if (a && typeof a.pause === 'function') {
        try {
          a.pause();
        } catch (_) {}
      }
    });
    diptychAnims.forEach((a) => {
      if (a && typeof a.pause === 'function') {
        try {
          a.pause();
        } catch (_) {}
      }
    });
  };

  const resumeVisualAnims = () => {
    if (audio.paused || isCleanedUp) return;
    [primaryImgEl, secondaryImgEl].forEach((el) => {
      if (!el) return;
      const a = layerAnims.get(el);
      if (a && a.playState === 'paused' && typeof a.play === 'function') {
        try {
          a.play();
        } catch (_) {}
      }
    });
    diptychAnims.forEach((a) => {
      if (a && a.playState === 'paused' && typeof a.play === 'function') {
        try {
          a.play();
        } catch (_) {}
      }
    });
  };

  const seekActiveBeatAnimsToTime = (t) => {
    if (!isOverture) return;
    const beat = tour.beats[currentBeatIdx];
    if (!beat) return;
    const durSec = Math.max(0.5, Number(beat.durSec) || 7);
    const frac = Math.max(0, Math.min(1, (t - (Number(beat.startSec) || 0)) / durSec));
    const applySeek = (anim) => {
      if (!anim) return;
      try {
        const totalMs = Number(anim.effect?.getTiming?.().duration) || durSec * 1000;
        anim.currentTime = Math.round(frac * totalMs);
      } catch (_) {}
    };
    applySeek(activeImgEl ? layerAnims.get(activeImgEl) : null);
    diptychAnims.forEach(applySeek);
  };

  const fmtCamTransform = (cam) =>
    `translate3d(${cam.dx.toFixed(1)}px, ${cam.dy.toFixed(1)}px, 0) scale(${cam.scale.toFixed(4)})`;

  const readLiveCam = (targetImg = activeImgEl) => {
    try {
      const raw = window.getComputedStyle(targetImg).transform;
      if (raw && raw !== 'none' && typeof DOMMatrix === 'function') {
        const m = new DOMMatrix(raw);
        if (Number.isFinite(m.a) && m.a > 0) {
          return { dx: m.e, dy: m.f, scale: m.a };
        }
      }
    } catch (_) {}
    return { ...(layerCams.get(targetImg) || currentCam) };
  };

  const clampCamForScale = (dx, dy, scale, targetImg = activeImgEl) => {
    const stageW = stageEl?.clientWidth || 0;
    const stageH = stageEl?.clientHeight || 0;
    if (!stageW || !stageH) return { dx: 0, dy: 0, scale };
    if (isOverture) {
      const maxDx = Math.max(0, (stageW * scale - stageW) / 2);
      const maxDy = Math.max(0, (stageH * scale - stageH) / 2);
      return {
        dx: Math.max(-maxDx, Math.min(maxDx, dx)),
        dy: Math.max(-maxDy, Math.min(maxDy, dy)),
        scale,
      };
    }
    const natW = targetImg?.naturalWidth || 0;
    const natH = targetImg?.naturalHeight || 0;
    if (!natW || !natH) return { dx: 0, dy: 0, scale };
    const fitRatio = Math.min(stageW / natW, stageH / natH);
    const baseW = targetImg.offsetWidth > 0 ? targetImg.offsetWidth : natW * fitRatio;
    const baseH = targetImg.offsetHeight > 0 ? targetImg.offsetHeight : natH * fitRatio;
    const maxDx = Math.max(0, (baseW * scale - stageW) / 2);
    const maxDy = Math.max(0, (baseH * scale - stageH) / 2);
    return {
      dx: Math.max(-maxDx, Math.min(maxDx, dx)),
      dy: Math.max(-maxDy, Math.min(maxDy, dy)),
      scale,
    };
  };

  const computeCameraState = (beat, targetImg = activeImgEl) => {
    const rawScale = Math.max(1, Number(beat?.scale) || (isOverture ? 1.18 : 1.85));
    const scale = isOverture ? capScaleForImageResolution(rawScale, targetImg, beat) : rawScale;
    if (scale <= 1.005) return { dx: 0, dy: 0, scale: 1 };
    const ox = Math.max(0, Math.min(100, Number(beat.originX ?? 50))) / 100;
    const oy = Math.max(0, Math.min(100, Number(beat.originY ?? 50))) / 100;

    const stageW = stageEl?.clientWidth || 0;
    const stageH = stageEl?.clientHeight || 0;
    if (!stageW || !stageH) {
      return { dx: 0, dy: 0, scale };
    }
    if (isOverture) {
      const idealDx = (0.5 - ox) * stageW * scale;
      const idealDy = (0.5 - oy) * stageH * scale;
      return clampCamForScale(idealDx, idealDy, scale, targetImg);
    }

    const natW = targetImg?.naturalWidth || 0;
    const natH = targetImg?.naturalHeight || 0;
    if (!natW || !natH) {
      return { dx: 0, dy: 0, scale };
    }

    const fitRatio = Math.min(stageW / natW, stageH / natH);
    const baseW = targetImg.offsetWidth > 0 ? targetImg.offsetWidth : natW * fitRatio;
    const baseH = targetImg.offsetHeight > 0 ? targetImg.offsetHeight : natH * fitRatio;

    const idealDx = (0.5 - ox) * baseW * scale;
    const idealDy = (0.5 - oy) * baseH * scale;
    return clampCamForScale(idealDx, idealDy, scale, targetImg);
  };

  const glideCameraTo = (
    target,
    { instant = false, pullingBack = false, targetImg = activeImgEl, durationMs = null } = {},
  ) => {
    if (!targetImg) return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prevAnim = layerAnims.get(targetImg);
    const from = prevAnim ? readLiveCam(targetImg) : { ...(layerCams.get(targetImg) || currentCam) };

    if (prevAnim) {
      try {
        prevAnim.cancel();
      } catch (_) {}
      layerAnims.delete(targetImg);
      if (activeCamAnim === prevAnim) activeCamAnim = null;
    }

    const samePos =
      Math.abs(target.dx - from.dx) < 0.8 &&
      Math.abs(target.dy - from.dy) < 0.8 &&
      Math.abs(target.scale - from.scale) < 0.008;

    if (instant || prefersReduced || samePos || typeof targetImg.animate !== 'function') {
      layerCams.set(targetImg, { ...target });
      if (targetImg === activeImgEl) currentCam = { ...target };
      targetImg.style.transform = fmtCamTransform(target);
      return;
    }

    const stageSpan = Math.max(stageEl?.clientWidth || 900, stageEl?.clientHeight || 500, 500);
    const panFrac = Math.hypot(target.dx - from.dx, target.dy - from.dy) / stageSpan;
    const scaleDelta = Math.abs(target.scale - from.scale);

    const duration =
      typeof durationMs === 'number' && durationMs > 0
        ? Math.round(durationMs)
        : pullingBack
          ? Math.round(Math.min(3400, Math.max(2400, 2200 + scaleDelta * 450 + panFrac * 500)))
          : Math.round(Math.min(3200, Math.max(1850, 1750 + panFrac * 1100 + scaleDelta * 550)));

    const keyframes = [{ transform: fmtCamTransform(from) }];
    if (!isOverture && !pullingBack && from.scale > 1.55 && target.scale > 1.55 && panFrac > 0.36) {
      const midScale = Math.max(1.25, Math.min(from.scale, target.scale) * 0.84);
      const midCam = clampCamForScale((from.dx + target.dx) / 2, (from.dy + target.dy) / 2, midScale, targetImg);
      keyframes.push({ transform: fmtCamTransform(midCam), offset: 0.5 });
    }
    keyframes.push({ transform: fmtCamTransform(target) });

    layerCams.set(targetImg, { ...target });
    if (targetImg === activeImgEl) currentCam = { ...target };
    const anim = targetImg.animate(keyframes, {
      duration,
      easing: isOverture ? 'cubic-bezier(0.25, 0.1, 0.25, 1)' : 'cubic-bezier(0.45, 0.05, 0.25, 1)',
      fill: 'forwards',
    });
    if (isOverture && audio.paused && typeof anim.pause === 'function') {
      try {
        anim.pause();
      } catch (_) {}
    }
    layerAnims.set(targetImg, anim);
    if (targetImg === activeImgEl) activeCamAnim = anim;
    anim.onfinish = () => {
      if (layerAnims.get(targetImg) !== anim) return;
      targetImg.style.transform = fmtCamTransform(target);
      try {
        anim.cancel();
      } catch (_) {}
      layerAnims.delete(targetImg);
      if (activeCamAnim === anim) activeCamAnim = null;
    };
  };

  let introHoldTimer = null;
  let introHoldActive = false;

  const cancelIntroHold = () => {
    if (introHoldTimer) {
      clearTimeout(introHoldTimer);
      introHoldTimer = null;
    }
    introHoldActive = false;
  };

  const renderBeatSubtitle = (beat) => {
    if (!subtitleEl || !beat) return;
    subtitleEl.scrollTop = 0;
    if (!isOverture) {
      subtitleEl.textContent = beat.subtitle;
      return;
    }
    const metaParts = [];
    if (beat.eraBadge) {
      metaParts.push(`<span class="hrh-overture-era-pill">${beat.eraBadge}</span>`);
    }
    if (beat.speaker) {
      const spClass = beat.voiceKey === 'female_historian' ? 'is-female' : 'is-male';
      metaParts.push(`<span class="hrh-overture-speaker-pill ${spClass}">${escTourHtml(beat.speaker)}</span>`);
    }
    subtitleEl.innerHTML = `${metaParts.length ? `<div class="hrh-overture-meta-row">${metaParts.join('')}</div>` : ''}<div>${beat.subtitle}</div>`;
  };

  const getBeatMotionDurationMs = (beat) => {
    if (!isOverture || !beat) return null;
    const rawSpan =
      typeof beat.durSec === 'number' && beat.durSec > 0
        ? beat.durSec
        : typeof beat.speechEndSec === 'number' && typeof beat.startSec === 'number'
          ? beat.speechEndSec - beat.startSec
          : 10;
    return Math.max(5000, (rawSpan + 1.4) * 1000);
  };

  const computeBeatStartCam = (beat, targetImg) => {
    const { startScale } = computeBeatStartEndScales(beat, targetImg);
    if (beat.fit === 'contain' || beat.fit === 'map' || shouldUseMobilePortraitContain(beat, targetImg)) {
      return { dx: 0, dy: 0, scale: startScale };
    }
    return computeCameraState({ ...beat, scale: startScale }, targetImg);
  };

  const computeBeatEndCam = (beat, targetImg) => {
    const { endScale } = computeBeatStartEndScales(beat, targetImg);
    if (beat.fit === 'contain' || beat.fit === 'map' || shouldUseMobilePortraitContain(beat, targetImg)) {
      return { dx: 0, dy: 0, scale: endScale };
    }
    return computeCameraState({ ...beat, scale: endScale }, targetImg);
  };

  const awaitImgDecoded = (imgEl, timeoutMs = 180) =>
    new Promise((resolve) => {
      if (!imgEl) {
        resolve();
        return;
      }
      if (imgEl.complete && imgEl.naturalWidth > 0 && typeof imgEl.decode !== 'function') {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(finish, timeoutMs);
      if (typeof imgEl.decode === 'function') {
        imgEl.decode().then(finish, finish);
      } else {
        imgEl.addEventListener('load', finish, { once: true });
        imgEl.addEventListener('error', finish, { once: true });
      }
    });

  const swapCanvasIfNeeded = (nextRelSrc, beat, { instant = false, snapOpacity = false, onReady = null } = {}) => {
    if (!isOverture || !nextRelSrc || !standbyImgEl || nextRelSrc === activeImgRelSrc) {
      return false;
    }
    const oldImg = activeImgEl;
    const newImg = standbyImgEl;
    activeImgRelSrc = nextRelSrc;
    activeImgEl = newImg;
    standbyImgEl = oldImg;

    const resolvedNext = getAssetUrl(nextRelSrc);
    if (newImg.getAttribute('src') !== resolvedNext) {
      newImg.src = resolvedNext;
    }

    // ALWAYS wait for decode behind the outgoing layer (even when snapOpacity=true) so zero black/stale flashes occur
    let revealed = false;
    const revealNewLayer = () => {
      if (revealed || isCleanedUp || activeImgEl !== newImg) return;
      revealed = true;
      activeImgLockedObjPos = beat.objectPosition || '50% 50%';
      newImg.style.objectPosition = activeImgLockedObjPos;
      applyContainClasses(newImg, beat);
      const startCam = computeBeatStartCam(beat, newImg);
      glideCameraTo(startCam, { instant: true, targetImg: newImg });

      if (snapOpacity) {
        newImg.style.transition = 'none';
        oldImg.style.transition = 'none';
      }
      newImg.classList.remove('is-standby');
      newImg.classList.add('is-active');
      oldImg.classList.remove('is-active');
      oldImg.classList.add('is-standby');
      if (snapOpacity) {
        void newImg.offsetWidth;
        newImg.style.transition = '';
        oldImg.style.transition = '';
      }

      if (typeof onReady === 'function') {
        onReady();
      }

      requestAnimationFrame(() => {
        if (isCleanedUp || activeImgEl !== newImg) return;
        glideCameraTo(computeBeatEndCam(beat, newImg), {
          instant,
          pullingBack: Boolean(beat.isPullBack),
          targetImg: newImg,
          durationMs: getBeatMotionDurationMs(beat),
        });
      });
    };

    if (instant) {
      revealNewLayer();
    } else {
      awaitImgDecoded(newImg, 220).then(revealNewLayer);
    }
    return true;
  };

  let diptychAnims = [];
  let dipVeilTimer = null;
  let dipPhase2Timer = null;
  let dipSwapToken = 0;

  const isDiptychActive = () =>
    Boolean(activeDiptychEl && activeDiptychEl.classList.contains('is-active'));

  const clearDiptych = ({ immediate = false } = {}) => {
    diptychAnims.forEach((a) => {
      try {
        a.cancel();
      } catch (_) {}
    });
    diptychAnims = [];
    [diptychLayerA, diptychLayerB].forEach((layer) => {
      if (!layer) return;
      if (immediate) layer.classList.add('is-instant');
      layer.classList.remove('is-active');
      layer.classList.add('is-standby');
      delete layer.dataset.key;
      if (immediate) {
        void layer.offsetWidth;
        layer.classList.remove('is-instant');
      }
    });
  };

  const clearDipVeil = () => {
    dipSwapToken++;
    if (dipVeilTimer) {
      clearTimeout(dipVeilTimer);
      dipVeilTimer = null;
    }
    if (dipPhase2Timer) {
      clearTimeout(dipPhase2Timer);
      dipPhase2Timer = null;
    }
    if (dipVeilEl) dipVeilEl.classList.remove('is-active');
  };

  const renderDiptychForBeat = (
    beat,
    { instant = false, instantOpacity = instant, animateMotion = !instant, onReady = null } = {},
  ) => {
    if (!activeDiptychEl || !standbyDiptychEl) return false;
    if (!isOverture || !Array.isArray(beat?.compareImages) || beat.compareImages.length !== 2) {
      return false;
    }
    const key = JSON.stringify(beat.compareImages);
    if (activeDiptychEl.classList.contains('is-active') && activeDiptychEl.dataset.key === key) {
      if (typeof onReady === 'function') onReady();
      return true;
    }
    const outLayer = activeDiptychEl;
    const inLayer = standbyDiptychEl;
    activeDiptychEl = inLayer;
    standbyDiptychEl = outLayer;

    diptychAnims.forEach((a) => {
      try {
        a.cancel();
      } catch (_) {}
    });
    diptychAnims = [];

    inLayer.dataset.key = key;
    inLayer.innerHTML = beat.compareImages
      .map(
        (ci, idx) => `
          <div class="hrh-overture-diptych-pane ${ci.fit === 'contain' ? 'is-contain' : ''}" data-diptych-pane="${idx}" data-fit="${ci.fit || 'cover'}">
            <img class="hrh-overture-diptych-img" src="${getAssetUrl(ci.image)}" alt="${escTourHtml(ci.label || tour.title)}" style="object-position: ${escTourHtml(ci.objectPosition || '50% 50%')};" />
            ${ci.label ? `<span class="hrh-overture-diptych-tag">${escTourHtml(ci.label)}</span>` : ''}
          </div>`,
      )
      .join('');

    const revealInLayer = () => {
      if (isCleanedUp || activeDiptychEl !== inLayer) return;
      if (instantOpacity) inLayer.classList.add('is-instant');
      inLayer.classList.remove('is-standby');
      inLayer.classList.add('is-active');
      outLayer.classList.remove('is-active');
      outLayer.classList.add('is-standby');
      if (instantOpacity) {
        void inLayer.offsetWidth;
        inLayer.classList.remove('is-instant');
      }
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (animateMotion && !prefersReduced) {
        const dur = getBeatMotionDurationMs(beat) || 7000;
        inLayer.querySelectorAll('.hrh-overture-diptych-pane').forEach((paneEl, i) => {
          const imgEl = paneEl.querySelector('.hrh-overture-diptych-img');
          if (!imgEl || typeof imgEl.animate !== 'function') return;
          const isContain = paneEl.dataset.fit === 'contain';
          const paneW = paneEl.clientWidth || (stageEl?.clientWidth || window.innerWidth || 960) / 2;
          const maxPaneS = imgEl.naturalWidth > 0 ? Math.max(1.03, Math.min(1.13, (imgEl.naturalWidth * 1.65) / paneW)) : 1.11;
          const startScale = isContain ? 1.0 : Math.min(maxPaneS - 0.03, i === 0 ? 1.02 : 1.04);
          const endScale = isContain ? 1.03 : maxPaneS;
          const anim = imgEl.animate(
            [{ transform: `scale(${startScale.toFixed(3)})` }, { transform: `scale(${endScale.toFixed(3)})` }],
            { duration: dur, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)', fill: 'forwards' },
          );
          if (audio.paused && typeof anim.pause === 'function') {
            try {
              anim.pause();
            } catch (_) {}
          }
          diptychAnims.push(anim);
        });
      }
      if (typeof onReady === 'function') onReady();
    };

    const paneImgs = Array.from(inLayer.querySelectorAll('.hrh-overture-diptych-img'));
    const allDecoded = paneImgs.every((im) => im.complete && im.naturalWidth > 0);
    if (allDecoded || instant) {
      revealInLayer();
    } else {
      Promise.all(paneImgs.map((im) => awaitImgDecoded(im, 200))).then(revealInLayer);
    }
    return true;
  };

  const applySingleImageBeat = (beat, { instant = false, snapOpacity = false, onReady = null } = {}) => {
    const pullingBack = Boolean(beat.isPullBack) || (currentBeatIdx > 0 && (Number(beat.scale) || 1) <= 1.04);
    const didSwap = swapCanvasIfNeeded(beat.image, beat, { instant, snapOpacity, onReady });
    if (!didSwap) {
      // E1 Fix: Keep objectPosition LOCKED on consecutive same-image beats to prevent 1-frame teleport jumps!
      if (isOverture && activeImgEl) {
        if (!activeImgLockedObjPos && beat.objectPosition) {
          activeImgLockedObjPos = beat.objectPosition;
          activeImgEl.style.objectPosition = activeImgLockedObjPos;
        }
        applyContainClasses(activeImgEl, beat);
      }
      glideCameraTo(computeBeatEndCam(beat, activeImgEl), {
        instant,
        pullingBack,
        targetImg: activeImgEl,
        durationMs: getBeatMotionDurationMs(beat),
      });
      if (typeof onReady === 'function') {
        requestAnimationFrame(() => onReady());
      }
    }
  };

  const applyBeat = (idx, { instant = false } = {}) => {
    const beat = tour.beats[idx] || tour.beats[0];
    if (!beat) return;
    cancelIntroHold();
    cancelWatchHoldTimer();
    cancelCameoEndTimer();
    holdDismissedToFullImage = false;
    setDilemmaVisible(false);
    setWatchHoldVisible(false);
    setCameoEndVisible(false);
    if (dialogEl) {
      dialogEl.classList.toggle('is-cut-hard', beat.cutMode === 'hard');
    }
    clearDipVeil();
    currentBeatIdx = idx;

    // True 2-phase dip-black: fade black veil to 1.0, decode+swap behind black with LIVE Ken Burns motion, then reveal
    if (isOverture && beat.cutMode === 'dip-black' && !instant && dipVeilEl) {
      const token = ++dipSwapToken;
      dipVeilEl.classList.add('is-active');
      dipPhase2Timer = setTimeout(() => {
        dipPhase2Timer = null;
        if (isCleanedUp || token !== dipSwapToken) return;
        const liftVeil = () => {
          if (isCleanedUp || token !== dipSwapToken) return;
          dipVeilTimer = setTimeout(() => {
            dipVeilTimer = null;
            if (!isCleanedUp && token === dipSwapToken && dipVeilEl) {
              dipVeilEl.classList.remove('is-active');
            }
          }, 50);
        };
        const isDiptych = renderDiptychForBeat(beat, {
          instant: false,
          instantOpacity: true,
          animateMotion: true,
          onReady: liftVeil,
        });
        if (!isDiptych) {
          clearDiptych({ immediate: true });
          applySingleImageBeat(beat, { instant: false, snapOpacity: true, onReady: liftVeil });
        }
      }, 190);
      renderBeatSubtitle(beat);
      chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
      scrollActiveChapterIntoView(idx);
      return;
    }

    const comingFromDiptych = isDiptychActive();
    const isDiptych = renderDiptychForBeat(beat, { instant });
    if (!isDiptych) {
      if (comingFromDiptych && isOverture) {
        // Wait for incoming single image to decode & paint underneath before clearing outgoing diptych (zero flash!)
        applySingleImageBeat(beat, {
          instant,
          snapOpacity: true,
          onReady: () => {
            if (!isCleanedUp && currentBeatIdx === idx) {
              clearDiptych({ immediate: instant });
            }
          },
        });
      } else {
        clearDiptych({ immediate: instant });
        applySingleImageBeat(beat, { instant });
      }
    }
    renderBeatSubtitle(beat);
    chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
    scrollActiveChapterIntoView(idx);
  };

  const startWithEstablishingShot = (startZoomTimer = true) => {
    const beat0 = tour.beats[0];
    if (!beat0) return;
    cancelIntroHold();
    cancelEndDilemmaTimer();
    cancelWatchHoldTimer();
    cancelCameoEndTimer();
    clearDiptych({ immediate: true });
    clearDipVeil();
    if (dialogEl) dialogEl.classList.remove('is-cut-hard');
    holdDismissedToFullImage = false;
    setDilemmaVisible(false);
    setWatchHoldVisible(false);
    setCameoEndVisible(false);
    currentBeatIdx = 0;
    if (isOverture && beat0.image && beat0.image !== activeImgRelSrc) {
      swapCanvasIfNeeded(beat0.image, beat0, { instant: true, snapOpacity: true });
    }
    if (isOverture && activeImgEl) {
      activeImgLockedObjPos = beat0.objectPosition || '50% 50%';
      activeImgEl.style.objectPosition = activeImgLockedObjPos;
      applyContainClasses(activeImgEl, beat0);
    }
    if (hasStartedPlayback) {
      if (isOverture && tour.openingTitle && typeof beat0.speechStartSec === 'number' && beat0.speechStartSec >= 1.5) {
        subtitleEl.dataset.coldOpenShown = '1';
        subtitleEl.classList.add('is-idle');
        subtitleEl.textContent = tour.eyebrow || 'Unit Overture…';
      } else {
        delete subtitleEl.dataset.coldOpenShown;
        subtitleEl.classList.remove('is-idle');
        renderBeatSubtitle(beat0);
      }
    } else {
      subtitleEl.classList.add('is-idle');
      subtitleEl.textContent = isOverture
        ? 'Press Play or Space to launch the Unit Trailer…'
        : 'Press Play or Space to begin the Guided Source Tour…';
    }
    chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === 0));
    scrollActiveChapterIntoView(0);
    const initCam = isOverture
      ? computeBeatStartCam(beat0, activeImgEl)
      : { dx: 0, dy: 0, scale: 1 };
    glideCameraTo(initCam, { instant: true, targetImg: activeImgEl });
    const b0Scale = Number(beat0.scale) || 1;
    if (isOverture && startZoomTimer) {
      const targetImg = activeImgEl;
      const launchDrift = () => {
        requestAnimationFrame(() => {
          if (isCleanedUp || currentBeatIdx !== 0 || activeImgEl !== targetImg) return;
          applyContainClasses(targetImg, beat0);
          glideCameraTo(computeBeatStartCam(beat0, targetImg), { instant: true, targetImg });
          syncOvertureTitleCards(audio.currentTime || 0);
          glideCameraTo(computeBeatEndCam(beat0, targetImg), {
            targetImg,
            durationMs: getBeatMotionDurationMs(beat0),
          });
        });
      };
      if (targetImg && targetImg.complete && targetImg.naturalWidth > 0) {
        launchDrift();
      } else if (targetImg) {
        targetImg.addEventListener('load', launchDrift, { once: true });
      }
      requestAnimationFrame(() => syncOvertureTitleCards(0));
    } else if (startZoomTimer && b0Scale > 1.08) {
      introHoldActive = true;
      introHoldTimer = setTimeout(() => {
        introHoldTimer = null;
        introHoldActive = false;
        if (currentBeatIdx === 0 && !audio.paused) {
          glideCameraTo(computeCameraState(beat0, activeImgEl), { targetImg: activeImgEl });
        }
      }, 2200);
    }
  };

  if (primaryImgEl) {
    primaryImgEl.addEventListener('load', () => {
      if (!isOverture && hasStartedPlayback && currentBeatIdx >= 0 && !introHoldActive && activeImgEl === primaryImgEl) {
        applyBeat(currentBeatIdx, { instant: true });
      }
    });
  }

  let stageResizeObserver = null;
  if (typeof ResizeObserver === 'function' && stageEl) {
    let lastStageW = stageEl.clientWidth;
    let lastStageH = stageEl.clientHeight;
    stageResizeObserver = new ResizeObserver(() => {
      const nextW = stageEl.clientWidth;
      const nextH = stageEl.clientHeight;
      if (Math.abs(nextW - lastStageW) < 2 && Math.abs(nextH - lastStageH) < 2) return;
      lastStageW = nextW;
      lastStageH = nextH;
      if (isSourceTour && dialogEl?.classList.contains('is-watch-hold-open')) {
        updateSourceDockOrientation();
      }
      if (isOverture && currentBeatIdx >= 0 && tour.beats[currentBeatIdx] && activeImgEl) {
        const activeBeat = tour.beats[currentBeatIdx];
        const prevMobContain = activeImgEl.classList.contains('is-mobile-contain');
        applyContainClasses(activeImgEl, activeBeat);
        const nextMobContain = activeImgEl.classList.contains('is-mobile-contain');
        if (prevMobContain !== nextMobContain || !activeCamAnim) {
          glideCameraTo(computeBeatEndCam(activeBeat, activeImgEl), {
            instant: true,
            targetImg: activeImgEl,
          });
        }
      } else if (hasStartedPlayback && !audio.ended && currentBeatIdx >= 0 && !introHoldActive && !activeCamAnim && tour.beats[currentBeatIdx]) {
        glideCameraTo(computeCameraState(tour.beats[currentBeatIdx], activeImgEl), {
          instant: true,
          targetImg: activeImgEl,
        });
      }
    });
    stageResizeObserver.observe(stageEl);
  }

  const syncBeatToTime = (t) => {
    let targetIdx = 0;
    for (let i = tour.beats.length - 1; i >= 0; i--) {
      if (t >= tour.beats[i].startSec) {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx !== currentBeatIdx) {
      const advancingNaturally =
        pauseBetweenBeats &&
        !audio.paused &&
        currentBeatIdx >= 0 &&
        targetIdx > currentBeatIdx &&
        pausedAtBeatIdx !== targetIdx;
      applyBeat(targetIdx);
      if (advancingNaturally) {
        pausedAtBeatIdx = targetIdx;
        audio.pause();
        audio.currentTime = tour.beats[targetIdx].startSec;
        subtitleEl.textContent = `⏸ Pause & Predict (${tour.beats[targetIdx].label}) — Ask the class what they notice, then press Space to continue.`;
      }
    }
  };

  const updatePlayButton = () => {
    const html = audio.paused
      ? '<i class="fa-solid fa-play"></i><span>Play</span>'
      : '<i class="fa-solid fa-pause"></i><span>Pause</span>';
    if (playBtn) playBtn.innerHTML = html;
    if (headerPlayBtn) headerPlayBtn.innerHTML = html;
    if (hudPlayBtn) {
      hudPlayBtn.innerHTML = audio.paused
        ? '<i class="fa-solid fa-play"></i>'
        : '<i class="fa-solid fa-pause"></i>';
      hudPlayBtn.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
    }
    if (stagePlayPillBtn) {
      stagePlayPillBtn.classList.toggle('is-hidden', Boolean(hasStartedPlayback || !audio.paused));
    }
    wakeVisualChrome();
  };

  let playAttemptToken = 0;

  const awaitStemReady = (mediaEl, timeoutMs) =>
    new Promise((resolve) => {
      if (!mediaEl || mediaEl.readyState >= 2) {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        mediaEl.removeEventListener('canplay', finish);
        mediaEl.removeEventListener('loadeddata', finish);
        mediaEl.removeEventListener('error', finish);
        resolve();
      };
      const timer = setTimeout(finish, timeoutMs);
      mediaEl.addEventListener('canplay', finish, { once: true });
      mediaEl.addEventListener('loadeddata', finish, { once: true });
      mediaEl.addEventListener('error', finish, { once: true });
    });

  const playBothStems = () => {
    tryConfigureIosPlaybackSession();
    const myToken = ++playAttemptToken;
    pauseAllOtherPageAudio(audio, scoreAudio);
    cancelWatchHoldTimer();
    cancelCameoEndTimer();
    holdDismissedToFullImage = false;
    setDilemmaVisible(false);
    setWatchHoldVisible(false);
    setCameoEndVisible(false);
    if (scoreAudio && musicEnabled) {
      initScoreWebAudio();
    }
    const launchNow = () => {
      if (isCleanedUp || myToken !== playAttemptToken) return;
      audio.play().catch(() => {});
      resumeVisualAnims();
      if (scoreAudio && musicEnabled) {
        applyScoreGain(computeScoreTargetVol(audio.currentTime));
        scoreAudio.currentTime = Math.min(scoreAudio.duration || audio.currentTime, audio.currentTime);
        scoreAudio.play().catch(() => {});
      }
      if (isOverture || (scoreAudio && musicEnabled)) {
        startPlaybackSyncLoop();
      }
    };
    // On iOS/Safari WebKit, always call .play() synchronously inside the tap gesture
    // because preload="auto" is ignored until .play() runs.
    const needsColdSync =
      !isIosOrAppleWebKit() &&
      scoreAudio &&
      musicEnabled &&
      audio.currentTime < 0.25 &&
      (audio.readyState < 2 || scoreAudio.readyState < 2);
    if (needsColdSync) {
      Promise.all([awaitStemReady(audio, 900), awaitStemReady(scoreAudio, 900)]).then(launchNow);
    } else {
      launchNow();
    }
  };

  const pauseBothStems = () => {
    playAttemptToken++;
    cancelIntroHold();
    audio.pause();
    pauseVisualAnims();
    stopPlaybackSyncLoop();
    if (scoreAudio && !scoreAudio.paused) {
      try {
        scoreAudio.pause();
      } catch (_) {}
    }
  };

  const togglePlayPause = () => {
    if (audio.paused) {
      const startingFromBeginning = !hasStartedPlayback || audio.ended || audio.currentTime === 0;
      if (audio.ended) audio.currentTime = 0;
      revealTourNarration();
      if (startingFromBeginning) {
        startWithEstablishingShot(true);
      }
      playBothStems();
    } else {
      pauseBothStems();
    }
  };

  const jumpToBeat = (idx) => {
    const clamped = Math.max(0, Math.min(tour.beats.length - 1, idx));
    const beat = tour.beats[clamped];
    if (!beat) return;
    cancelEndDilemmaTimer();
    cancelWatchHoldTimer();
    cancelCameoEndTimer();
    holdDismissedToFullImage = false;
    setWatchHoldVisible(false);
    setCameoEndVisible(false);
    revealTourNarration();
    const targetTime =
      isOverture && clamped === 0 && typeof beat.speechStartSec === 'number'
        ? 0
        : beat.startSec;
    audio.currentTime = targetTime;
    if (scoreAudio) {
      scoreAudio.currentTime = Math.min(scoreAudio.duration || targetTime, targetTime);
    }
    if (isOverture && clamped === 0) {
      startWithEstablishingShot(true);
    } else {
      delete subtitleEl.dataset.coldOpenShown;
      subtitleEl.classList.remove('is-idle');
      applyBeat(clamped);
    }
    syncOvertureTitleCards(targetTime);
    if (audio.paused) {
      playBothStems();
    }
  };

  audio.addEventListener('loadedmetadata', () => {
    if (audio.duration && Number.isFinite(audio.duration)) {
      const durStr = String(audio.duration);
      const timeText = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
      progressEl.max = durStr;
      timeEl.textContent = timeText;
      if (hudProgressEl) hudProgressEl.max = durStr;
      if (hudTimeEl) hudTimeEl.textContent = timeText;
    }
  });

  audio.addEventListener('timeupdate', () => {
    const dur = Number.isFinite(audio.duration) ? audio.duration : tour.durationSec;
    const curStr = String(audio.currentTime);
    const timeText = `${fmtTime(audio.currentTime)} / ${fmtTime(dur)}`;
    progressEl.value = curStr;
    timeEl.textContent = timeText;
    if (hudProgressEl) hudProgressEl.value = curStr;
    if (hudTimeEl) hudTimeEl.textContent = timeText;
    syncBeatToTime(audio.currentTime);
    syncOvertureTitleCards(audio.currentTime);
  });

  audio.addEventListener('play', () => {
    updatePlayButton();
    resumeVisualAnims();
    if (isOverture || (scoreAudio && musicEnabled)) startPlaybackSyncLoop();
  });
  audio.addEventListener('pause', () => {
    updatePlayButton();
    pauseVisualAnims();
    stopPlaybackSyncLoop();
    if (scoreAudio && !scoreAudio.paused) {
      try {
        scoreAudio.pause();
      } catch (_) {}
    }
  });
  audio.addEventListener('ended', () => {
    updatePlayButton();
    stopDuckLoop();
    if (scoreAudio) {
      try {
        scoreAudio.pause();
      } catch (_) {}
    }
    if (activeImgEl) {
      activeImgEl.style.transformOrigin = '50% 50%';
      glideCameraTo({ dx: 0, dy: 0, scale: 1 }, { pullingBack: true, targetImg: activeImgEl });
    }
    if (closingTitleEl && dilemmaEl) {
      syncOvertureTitleCards(audio.duration || tour.durationSec);
      cancelEndDilemmaTimer();
      endDilemmaTimer = setTimeout(() => {
        endDilemmaTimer = null;
        if (!isCleanedUp && audio.ended) {
          setDilemmaVisible(true);
        }
      }, 1300);
    } else if (dilemmaEl) {
      setDilemmaVisible(true);
    } else if (watchHoldEl && showWatchQuestion) {
      cancelWatchHoldTimer();
      watchHoldTimer = setTimeout(() => {
        watchHoldTimer = null;
        if (!isCleanedUp && audio.ended && showWatchQuestion) {
          setWatchHoldVisible(true);
        }
      }, 450);
    } else if (cameoEndEl) {
      cancelCameoEndTimer();
      cameoEndTimer = setTimeout(() => {
        cameoEndTimer = null;
        if (!isCleanedUp && audio.ended) {
          setCameoEndVisible(true);
          if (cameoCloseBtn && typeof cameoCloseBtn.focus === 'function') {
            try {
              cameoCloseBtn.focus({ preventScroll: true });
            } catch (_) {
              cameoCloseBtn.focus();
            }
          }
        }
      }, 350);
    }
  });

  playBtn.addEventListener('click', togglePlayPause);
  if (headerPlayBtn) {
    headerPlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayPause();
    });
  }
  if (hudPlayBtn) {
    hudPlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayPause();
    });
  }
  if (stagePlayPillBtn) {
    stagePlayPillBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayPause();
    });
  }
  if (hudCcBtn) {
    hudCcBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setViewMode('full');
    });
  }
  if (stageEl) {
    stageEl.addEventListener('click', (e) => {
      if (e.target?.closest?.('.hrh-tour-cameo-endpill, .hrh-tour-visual-hud, .hrh-tour-stage-play-pill')) return;
      if (
        viewMode === 'visual' &&
        (!dilemmaEl || !dilemmaEl.classList.contains('is-visible')) &&
        (!watchHoldEl || !watchHoldEl.classList.contains('is-visible'))
      ) {
        togglePlayPause();
      }
    });
  }

  replayBtn.addEventListener('click', () => {
    cancelCameoEndTimer();
    setCameoEndVisible(false);
    revealTourNarration();
    audio.currentTime = 0;
    if (scoreAudio) scoreAudio.currentTime = 0;
    startWithEstablishingShot(true);
    playBothStems();
  });

  const handleProgressInput = (srcInput) => {
    cancelEndDilemmaTimer();
    cancelWatchHoldTimer();
    cancelCameoEndTimer();
    holdDismissedToFullImage = false;
    setWatchHoldVisible(false);
    setCameoEndVisible(false);
    const t = Number(srcInput.value);
    audio.currentTime = t;
    if (progressEl && srcInput !== progressEl) progressEl.value = String(t);
    if (hudProgressEl && srcInput !== hudProgressEl) hudProgressEl.value = String(t);
    if (scoreAudio) {
      scoreAudio.currentTime = Math.min(scoreAudio.duration || t, t);
    }
    if (t > 0) revealTourNarration();
    syncBeatToTime(t);
    seekActiveBeatAnimsToTime(t);
    syncOvertureTitleCards(t);
    wakeVisualChrome();
  };

  progressEl.addEventListener('input', () => handleProgressInput(progressEl));
  if (hudProgressEl) {
    hudProgressEl.addEventListener('input', () => handleProgressInput(hudProgressEl));
  }

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpToBeat(Number(btn.dataset.beatIdx));
    });
  });

  // Teacher Whiteboard Clicker & Keyboard Navigation (Space, Left/Right, V, Q, F; Esc handled natively by <dialog>)
  const onKeyDown = (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpToBeat(Math.max(0, currentBeatIdx) + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpToBeat(Math.max(0, currentBeatIdx) - 1);
    } else if (e.key === 'v' || e.key === 'V') {
      e.preventDefault();
      setViewMode(viewMode === 'visual' ? 'full' : 'visual');
    } else if ((e.key === 'q' || e.key === 'Q') && watchPrompt) {
      e.preventDefault();
      toggleWatchQuestion();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleBrowserFullscreen();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  closeBtn.addEventListener('click', closeSourceTour);
  modal.addEventListener('close', closeSourceTour);

  let isCleanedUp = false;
  activeTourCleanup = () => {
    if (isCleanedUp) return;
    isCleanedUp = true;
    playAttemptToken++;
    cancelIntroHold();
    cancelEndDilemmaTimer();
    cancelWatchHoldTimer();
    cancelCameoEndTimer();
    clearDiptych({ immediate: true });
    clearDipVeil();
    stopDuckLoop();
    clearChromeIdleTimer();
    if (stageResizeObserver) {
      try {
        stageResizeObserver.disconnect();
      } catch (_) {}
      stageResizeObserver = null;
    }
    [primaryImgEl, secondaryImgEl].forEach((el) => {
      if (!el) return;
      const a = layerAnims.get(el);
      if (a) {
        try {
          a.cancel();
        } catch (_) {}
        layerAnims.delete(el);
      }
    });
    activeCamAnim = null;
    try {
      audio.pause();
      audio.src = '';
    } catch (_) {}
    if (scoreAudio) {
      try {
        scoreAudio.pause();
        scoreAudio.src = '';
      } catch (_) {}
    }
    if (scoreGainNode) {
      try {
        scoreGainNode.disconnect();
      } catch (_) {}
      scoreGainNode = null;
    }
    if (scoreAudioCtx) {
      try {
        scoreAudioCtx.close().catch(() => {});
      } catch (_) {}
      scoreAudioCtx = null;
    }
    if (activeTourAudioEl === audio) activeTourAudioEl = null;
    if (activeTourScoreAudioEl === scoreAudio) activeTourScoreAudioEl = null;
    if (window.__hrhActiveTourAudio === audio) window.__hrhActiveTourAudio = null;
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('fullscreenchange', updateFullscreenIcon);
    document.removeEventListener('webkitfullscreenchange', updateFullscreenIcon);
    const activeFs = getFullscreenEl();
    if (
      activeFs &&
      (activeFs === dialogEl || activeFs === modal || activeFs === document.documentElement)
    ) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
    if (modal.open && typeof modal.close === 'function') {
      try {
        modal.close();
      } catch (_) {}
    }
    document.documentElement.classList.remove('hrh-tour-scroll-lock');
    document.body.classList.remove('hrh-tour-scroll-lock');
    modal.remove();
  };

  if (isOverture) {
    revealTourNarration();
    startWithEstablishingShot(true);
    playBothStems();
  } else {
    startWithEstablishingShot(false);
  }
  updatePlayButton();
}

let activeWrittenNoteAudio = null;
let activeWrittenNoteBtn = null;
let activeWrittenNoteDrawer = null;

function formatMmSs(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function playWrittenUtilityNote(tourId, btnEl = null) {
  const tour = SOURCE_TOUR_REGISTRY[tourId];
  if (!tour || !tour.audio) return;

  const baseLbl = String(tour.ctaLabel || "Examiner's Provenance Note").replace(/\s*\(\d+:\d+\)\s*$/, '');
  const defaultLabel = tour.durationSec
    ? `${baseLbl} (${formatMmSs(tour.durationSec)})`
    : baseLbl;

  // Toggle pause/resume if clicking the same note
  if (activeWrittenNoteAudio && activeWrittenNoteAudio.dataset?.tourId === tourId) {
    if (!activeWrittenNoteAudio.paused) {
      try {
        activeWrittenNoteAudio.pause();
      } catch (_) {}
      if (btnEl) {
        btnEl.classList.remove('is-playing');
        btnEl.innerHTML = `<i class="fa-solid fa-play"></i> Resume Note`;
      }
      return;
    } else if (activeWrittenNoteAudio.currentTime > 0 && !activeWrittenNoteAudio.ended) {
      pauseAllOtherPageAudio(activeWrittenNoteAudio);
      if (btnEl) {
        btnEl.classList.add('is-playing');
        btnEl.innerHTML = `<i class="fa-solid fa-pause"></i> Pause Note`;
      }
      activeWrittenNoteAudio.play().catch(() => {});
      return;
    }
  }

  // Stop any previously playing written note or visual tour
  if (activeWrittenNoteAudio) {
    try {
      activeWrittenNoteAudio.pause();
    } catch (_) {}
    if (activeWrittenNoteBtn) {
      const prevTour = SOURCE_TOUR_REGISTRY[activeWrittenNoteAudio.dataset?.tourId];
      const prevBase = String(prevTour?.ctaLabel || "Examiner's Provenance Note").replace(/\s*\(\d+:\d+\)\s*$/, '');
      const prevLbl = prevTour?.durationSec
        ? `${prevBase} (${formatMmSs(prevTour.durationSec)})`
        : prevBase;
      activeWrittenNoteBtn.classList.remove('is-playing');
      activeWrittenNoteBtn.innerHTML = `<i class="fa-solid fa-headphones"></i> ${prevLbl}`;
    }
    if (activeWrittenNoteDrawer) {
      activeWrittenNoteDrawer.remove();
      activeWrittenNoteDrawer = null;
    }
  }
  stopActiveSourceTourAudio();

  const rawNoteAudioUrl = getAssetUrl(tour.audio);
  const noteVer = tour.audioHash || tour.durationSec;
  const noteAudioUrl =
    noteVer && rawNoteAudioUrl && !rawNoteAudioUrl.startsWith('blob:') && !rawNoteAudioUrl.startsWith('data:')
      ? `${rawNoteAudioUrl}${rawNoteAudioUrl.includes('?') ? '&' : '?'}v=${encodeURIComponent(String(noteVer))}`
      : rawNoteAudioUrl;
  const audio = new Audio(noteAudioUrl);
  audio.dataset.tourId = tourId;
  pauseAllOtherPageAudio(audio);
  activeWrittenNoteAudio = audio;
  activeWrittenNoteBtn = btnEl;
  window.__hrhActiveTourAudio = audio;

  // Mount an inline Historian's Utility Note bar directly beneath the source header so pupils SEE and HEAR it
  const hostCard = btnEl ? btnEl.closest('.p3-pane-cell, .proj-pane, .archival-source-box') : null;
  if (hostCard) {
    const existing = hostCard.querySelector('.hrh-utility-note-drawer');
    if (existing) existing.remove();
    const transcript = (tour.beats || []).map((b) => b.subtitle || b.text || '').join(' ');
    const drawer = document.createElement('div');
    drawer.className = 'hrh-utility-note-drawer no-print';
    drawer.style.cssText =
      'background: linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%); border-bottom: 1.5px solid #fcd34d; padding: 10px 14px; font-family: "Inter", sans-serif;';
    drawer.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
        <span style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#92400e;display:inline-flex;align-items:center;gap:5px;">
          <i class="fa-solid fa-microphone-lines" style="color:#d97706;"></i> ${tour.voice || 'Studio Historian'} &bull; Examiner's Provenance &amp; Utility Note
        </span>
        <div style="display:inline-flex;align-items:center;gap:8px;">
          <span class="hrh-un-time" style="font-size:0.72rem;font-weight:700;color:#78350f;font-variant-numeric:tabular-nums;">0:00 / ${formatMmSs(tour.durationSec || 30)}</span>
          <button type="button" class="hrh-un-close" title="Close note" style="background:transparent;border:none;color:#92400e;font-size:0.95rem;font-weight:800;cursor:pointer;padding:0 4px;line-height:1;">&times;</button>
        </div>
      </div>
      <div style="height:4px;background:#fde68a;border-radius:999px;overflow:hidden;margin-bottom:7px;">
        <div class="hrh-un-bar" style="height:100%;width:0%;background:#d97706;transition:width 0.15s linear;"></div>
      </div>
      <div style="font-size:0.84rem;line-height:1.48;color:#451a03;font-weight:500;">${transcript}</div>
    `;
    const headerEl = hostCard.querySelector('.p3-pane-header, .proj-pane-header');
    if (headerEl && headerEl.parentNode) {
      headerEl.parentNode.insertBefore(drawer, headerEl.nextSibling);
    } else {
      hostCard.prepend(drawer);
    }
    activeWrittenNoteDrawer = drawer;

    const timeEl = drawer.querySelector('.hrh-un-time');
    const barEl = drawer.querySelector('.hrh-un-bar');
    const closeEl = drawer.querySelector('.hrh-un-close');

    audio.addEventListener('timeupdate', () => {
      const dur = audio.duration || tour.durationSec || 30;
      const cur = audio.currentTime || 0;
      if (timeEl) timeEl.textContent = `${formatMmSs(cur)} / ${formatMmSs(dur)}`;
      if (barEl && dur > 0) barEl.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
    });

    if (closeEl) {
      closeEl.addEventListener('click', (ev) => {
        ev.stopPropagation();
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (_) {}
        drawer.remove();
        if (activeWrittenNoteDrawer === drawer) activeWrittenNoteDrawer = null;
        if (btnEl) {
          btnEl.classList.remove('is-playing');
          btnEl.innerHTML = `<i class="fa-solid fa-headphones"></i> ${defaultLabel}`;
        }
      });
    }
  }

  const resetBtn = () => {
    if (btnEl) {
      btnEl.classList.remove('is-playing');
      btnEl.innerHTML = `<i class="fa-solid fa-headphones"></i> ${defaultLabel}`;
    }
  };

  if (btnEl) {
    btnEl.classList.add('is-playing');
    btnEl.innerHTML = `<i class="fa-solid fa-pause"></i> Pause Note`;
  }
  audio.addEventListener('ended', resetBtn);
  audio.play().catch(resetBtn);
}

if (typeof window !== 'undefined') {
  window.openSourceTour = openSourceTour;
  window.closeSourceTour = closeSourceTour;
  window.preloadUnitSourceTours = preloadUnitSourceTours;
  window.stopActiveSourceTourAudio = stopActiveSourceTourAudio;
  window.playWrittenUtilityNote = playWrittenUtilityNote;
}
