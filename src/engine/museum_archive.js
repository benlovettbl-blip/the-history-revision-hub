/**
 * Unit Museum Exhibition Archive Engine & Placard Lightbox
 * HistoryStep (historystep.co.uk)
 *
 * - Per-unit 6-object archival museum cabinets (`hh_unit_museum_v1`).
 * - Open-View Gallery: all 6 exhibits are open to inspect anytime on-device.
 * - Completing Solo Blitz or Unit/Lesson Quizzes earns local "Curated" stamps.
 */

import './museum_archive.css';
import { getAssetUrl } from './assets.js';
import {
  getGalleryCuratorStamps as readGalleryCuratorStamps,
  hasGalleryCuratorStamp as checkGalleryCuratorStamp,
  recordGalleryCuratorStamp as writeGalleryCuratorStamp,
} from './gallery_curator_stamps.js';
import { isKs2ActiveContext, isKs2UnitId } from '../utils/ks2_mode.js';
import { isKs1PortalSession, hasOnlyKs1PinnedUnits } from '../utils/ks1_mode.js';
import { isStaffModeActive } from '../data/unit_resources_catalog.js';
import {
  isVisitableUkInstitution,
  resolveMuseumInstitution,
} from '../data/museum_institutions.js';
import {
  ALL_PILOT_UNIT_IDS,
  UNIT_RELIC_COLLECTIONS,
  UNIT_RELIC_TIERS,
  getAllExhibitIds,
  getExhibitById,
  getLessonMuseumExhibit,
  getUnitRelicCollection,
  getUnitRelicTiersForCollection,
  isMuseumExcludedUnit,
} from '../data/unit_relics.js';

const MUSEUM_STORAGE_KEY = 'hh_unit_museum_v1';
const LEGACY_BLITZ_RELICS_KEY = 'hh_blitz_relics_v1';

const ALL_UNIT_EXHIBIT_SET = new Set(getAllExhibitIds());

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveExhibitImgUrl(imagePath) {
  const raw = String(imagePath || '').trim();
  if (!raw) return '';
  const rooted =
    /^https?:\/\//i.test(raw) || raw.startsWith('/')
      ? raw
      : raw.startsWith('images/')
        ? `/${raw}`
        : `/${raw}`;
  return getAssetUrl(rooted);
}

function createEmptyUnitProgress() {
  return {
    runs: 0,
    cardsAnswered: 0,
    correctAnswered: 0,
    bestAccuracy: 0,
    bestCombo: 0,
    hasPerfectRound: false,
    unlockedIds: [],
  };
}

export function loadUnitMuseumState() {
  const fallback = {
    byUnit: {},
    cloudIds: [],
    debates: {},
    inspectedIds: [],
    hypothesisPicks: {},
    galleryStamps: [],
  };
  try {
    const raw = JSON.parse(localStorage.getItem(MUSEUM_STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return fallback;
    const byUnit = {};
    if (raw.byUnit && typeof raw.byUnit === 'object') {
      for (const [uId, st] of Object.entries(raw.byUnit)) {
        if (!st || typeof st !== 'object' || isMuseumExcludedUnit(uId)) continue;
        byUnit[uId] = {
          runs: Math.max(0, Number(st.runs) || 0),
          cardsAnswered: Math.max(0, Number(st.cardsAnswered) || 0),
          correctAnswered: Math.max(0, Number(st.correctAnswered ?? st.cardsAnswered) || 0),
          bestAccuracy: Math.max(0, Math.min(100, Number(st.bestAccuracy) || 0)),
          bestCombo: Math.max(0, Number(st.bestCombo) || 0),
          hasPerfectRound: Boolean(st.hasPerfectRound),
          unlockedIds: Array.isArray(st.unlockedIds)
            ? Array.from(new Set(st.unlockedIds.map((x) => String(x || '').trim()).filter(Boolean)))
            : [],
        };
      }
    }
    const cloudIds = Array.isArray(raw.cloudIds)
      ? Array.from(new Set(raw.cloudIds.map((x) => String(x || '').trim()).filter(Boolean)))
      : [];
    const debates = {};
    if (raw.debates && typeof raw.debates === 'object') {
      for (const [uId, dVal] of Object.entries(raw.debates)) {
        if (!dVal || typeof dVal !== 'object') continue;
        debates[uId] = {
          claimAId: String(dVal.claimAId || '').replace(/[^a-z0-9_]/gi, '').slice(0, 48),
          claimBId: String(dVal.claimBId || '').replace(/[^a-z0-9_]/gi, '').slice(0, 48),
          synthesisOpen: Boolean(dVal.synthesisOpen),
        };
      }
    }
    const inspectedIds = Array.isArray(raw.inspectedIds)
      ? Array.from(new Set(raw.inspectedIds.map((x) => String(x || '').trim()).filter(Boolean)))
      : [];
    const hypothesisPicks = {};
    if (raw.hypothesisPicks && typeof raw.hypothesisPicks === 'object') {
      for (const [exId, pick] of Object.entries(raw.hypothesisPicks)) {
        const cleanPick = String(pick || '').trim().toLowerCase();
        if (/^[a-z0-9_]{3,48}$/.test(exId) && ['a', 'b', 'c'].includes(cleanPick)) {
          hypothesisPicks[exId] = cleanPick;
        }
      }
    }
    const galleryStamps = Array.isArray(raw.galleryStamps)
      ? Array.from(
          new Set(
            raw.galleryStamps
              .map((x) => String(x || '').trim())
              .filter((x) => /^[a-z0-9_]{3,56}$/.test(x)),
          ),
        ).slice(0, 120)
      : [];
    return { byUnit, cloudIds, debates, inspectedIds, hypothesisPicks, galleryStamps };
  } catch (_) {
    return fallback;
  }
}

export function getGalleryCuratorStamps() {
  return readGalleryCuratorStamps();
}

export function hasGalleryCuratorStamp(masterpieceId) {
  return checkGalleryCuratorStamp(masterpieceId);
}

export function recordGalleryCuratorStamp(masterpieceId) {
  const result = writeGalleryCuratorStamp(masterpieceId);
  if (result.newlyEarned) {
    refreshVisibleMuseumPills();
  }
  return result;
}

export function saveUnitMuseumState(state) {
  try {
    localStorage.setItem(MUSEUM_STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function getUnlockedUnitExhibitIds() {
  const state = loadUnitMuseumState();
  const set = new Set();
  for (const id of state.cloudIds || []) {
    if (ALL_UNIT_EXHIBIT_SET.has(id)) set.add(id);
  }
  for (const st of Object.values(state.byUnit || {})) {
    for (const id of st.unlockedIds || []) {
      if (ALL_UNIT_EXHIBIT_SET.has(id)) set.add(id);
    }
  }
  return Array.from(set);
}

export function getLegacyRelicIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(LEGACY_BLITZ_RELICS_KEY) || 'null');
    if (raw && raw.unlockedRelics && typeof raw.unlockedRelics === 'object') {
      return Object.keys(raw.unlockedRelics).filter((k) => /^[a-z0-9_]{3,36}$/.test(k));
    }
  } catch (_) {}
  return [];
}

export function getAllSyncedRelicIds() {
  const state = loadUnitMuseumState();
  const set = new Set();
  for (const id of getUnlockedUnitExhibitIds()) set.add(id);
  for (const id of state.cloudIds || []) {
    if (/^[a-z0-9_]{3,36}$/.test(id)) set.add(id);
  }
  for (const id of getLegacyRelicIds()) set.add(id);
  return Array.from(set).slice(0, 240);
}

export function countUnitExhibitsInIds(ids) {
  if (!Array.isArray(ids)) return 0;
  let count = 0;
  const seen = new Set();
  for (const raw of ids) {
    const id = String(raw || '').trim();
    if (!seen.has(id) && ALL_UNIT_EXHIBIT_SET.has(id)) {
      seen.add(id);
      count += 1;
    }
  }
  return count;
}

export function mergeCloudRelicIds(cloudIds = []) {
  if (!Array.isArray(cloudIds) || cloudIds.length === 0) return getUnlockedUnitExhibitIds();
  const state = loadUnitMuseumState();
  const cloudSet = new Set(state.cloudIds || []);
  let changed = false;

  for (const raw of cloudIds) {
    const id = String(raw || '').trim();
    if (!/^[a-z0-9_]{3,36}$/.test(id)) continue;
    if (!cloudSet.has(id)) {
      cloudSet.add(id);
      changed = true;
    }
    const ex = getExhibitById(id);
    if (ex && !isMuseumExcludedUnit(ex.unitId)) {
      const cur = state.byUnit[ex.unitId] || createEmptyUnitProgress();
      if (!cur.unlockedIds.includes(id)) {
        cur.unlockedIds.push(id);
        state.byUnit[ex.unitId] = cur;
        changed = true;
      }
    }
  }

  if (changed) {
    state.cloudIds = Array.from(cloudSet).slice(0, 240);
    saveUnitMuseumState(state);
    refreshVisibleMuseumPills();
  }
  return getUnlockedUnitExhibitIds();
}

let teacherPreviewAllExhibits = false;
let whiteboardMysteryMode = false;

function isStaffModeDomActive() {
  return typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('staff-mode-active'));
}

function isClassroomPreviewAllowed(isExternalView = false) {
  return !isExternalView && isStaffModeDomActive();
}

function isClassroomPreviewActive(isExternalView = false) {
  return isClassroomPreviewAllowed(isExternalView) && teacherPreviewAllExhibits;
}

export function isKs2MuseumScopeActive(explicitUnitId = '') {
  if (isStaffModeDomActive()) return false;
  const clean = String(explicitUnitId || '').trim();
  return Boolean((clean && isKs2UnitId(clean)) || isKs2ActiveContext(clean));
}

export function getScopedMuseumUnitIds({ explicitUnitId = '' } = {}) {
  if (isKs2MuseumScopeActive(explicitUnitId)) {
    return ALL_PILOT_UNIT_IDS.filter((uid) => isKs2UnitId(uid));
  }
  if (isStaffModeDomActive()) {
    return ALL_PILOT_UNIT_IDS.slice();
  }
  return ALL_PILOT_UNIT_IDS.filter((uid) => !isKs2UnitId(uid));
}

export function getScopedMuseumStats({ explicitUnitId = '', externalIds = null } = {}) {
  const unitIds = getScopedMuseumUnitIds({ explicitUnitId });
  const allowedExhibitIds = new Set();
  for (const uid of unitIds) {
    const col = getUnitRelicCollection(uid);
    if (!col) continue;
    for (const ex of col.exhibits) {
      allowedExhibitIds.add(ex.id);
    }
  }
  const sourceIds = Array.isArray(externalIds) ? externalIds : getUnlockedUnitExhibitIds();
  const unlockedSet = new Set();
  for (const raw of sourceIds) {
    const id = String(raw || '').trim();
    if (allowedExhibitIds.has(id)) unlockedSet.add(id);
  }
  return {
    unitIds,
    unlockedCount: unlockedSet.size,
    totalCount: allowedExhibitIds.size,
    isKs2Scope: isKs2MuseumScopeActive(explicitUnitId),
  };
}

export function refreshVisibleMuseumPills() {
  if (typeof document === 'undefined') return;
  const doNowPills = document.querySelectorAll('.hh-donow-museum-pill-count[data-museum-unit]');
  for (const el of doNowPills) {
    const uid = el.getAttribute('data-museum-unit') || '';
    const prog = getUnitCabinetProgress(uid);
    if (prog.collection) {
      el.textContent = `${prog.unlockedCount}/${prog.total}`;
    }
  }
  const liveCountPills = document.querySelectorAll('.hh-museum-live-count[data-museum-unit]');
  for (const el of liveCountPills) {
    const uid = el.getAttribute('data-museum-unit') || '';
    const prog = getUnitCabinetProgress(uid);
    if (prog.collection) {
      const fmt = el.getAttribute('data-museum-format') === 'parens';
      el.textContent = fmt ? `(${prog.unlockedCount}/${prog.total})` : `${prog.unlockedCount}/${prog.total}`;
    }
  }
  const topEl = document.getElementById('rfb-top-relic-count');
  if (topEl) {
    const uid = topEl.getAttribute('data-museum-unit') || window.currentDoNowUnitMeta?.unitId || window.currentUnitId || '';
    const prog = getUnitCabinetProgress(uid);
    if (prog.collection) {
      topEl.textContent = `${prog.unlockedCount}/${prog.total}`;
    }
  }
  const fieldFindSlots = document.querySelectorAll('.hh-lesson-fieldfind-slot[data-museum-unit][data-museum-lesson-index]');
  for (const slot of fieldFindSlots) {
    const uid = slot.getAttribute('data-museum-unit') || '';
    const lIdx = parseInt(slot.getAttribute('data-museum-lesson-index') || '', 10);
    if (uid && Number.isInteger(lIdx)) {
      slot.outerHTML = renderLessonMuseumFieldFindHTML(uid, lIdx);
    }
  }
}

export function getUnitCabinetProgress(unitId, externalIds = null) {
  const collection = getUnitRelicCollection(unitId);
  if (!collection) {
    return {
      collection: null,
      unlockedSet: new Set(),
      unlockedCount: 0,
      total: 0,
      stats: createEmptyUnitProgress(),
    };
  }

  if (Array.isArray(externalIds)) {
    const extSet = new Set(externalIds.map((x) => String(x || '').trim()).filter(Boolean));
    const unlockedSet = new Set();
    for (const ex of collection.exhibits) {
      if (extSet.has(ex.id)) unlockedSet.add(ex.id);
    }
    return {
      collection,
      unlockedSet,
      unlockedCount: unlockedSet.size,
      total: collection.exhibits.length,
      stats: null,
    };
  }

  const state = loadUnitMuseumState();
  const unitStats = state.byUnit[collection.unitId] || createEmptyUnitProgress();
  const unlockedSet = new Set();
  for (const id of unitStats.unlockedIds || []) {
    if (collection.exhibits.some((e) => e.id === id)) unlockedSet.add(id);
  }
  for (const id of state.cloudIds || []) {
    if (collection.exhibits.some((e) => e.id === id)) unlockedSet.add(id);
  }
  return {
    collection,
    unlockedSet,
    unlockedCount: unlockedSet.size,
    total: collection.exhibits.length,
    stats: unitStats,
  };
}

export function recordUnitRetrievalProgress({
  unitId = '',
  cardsAnswered = 0,
  correctCount = null,
  accuracy = 0,
  maxCombo = 0,
  totalCards = 0,
  source = 'quiz',
  lessonIndex = null,
} = {}) {
  const cleanUnit = String(unitId || '').trim();
  const collection = getUnitRelicCollection(cleanUnit);
  if (!cleanUnit || isMuseumExcludedUnit(cleanUnit) || !collection) {
    return {
      newlyUnlocked: [],
      unitUnlockedCount: 0,
      unitTotal: 0,
      allSyncedIds: getAllSyncedRelicIds(),
    };
  }

  const state = loadUnitMuseumState();
  const stats = state.byUnit[cleanUnit] || createEmptyUnitProgress();
  const safeCards = Math.max(0, Math.round(Number(cardsAnswered) || 0));
  const safeCorrect =
    typeof correctCount === 'number' && Number.isFinite(correctCount)
      ? Math.max(0, Math.round(correctCount))
      : safeCards;
  const safeAcc = Math.max(0, Math.min(100, Math.round(Number(accuracy) || 0)));
  const safeCombo = Math.max(0, Math.round(Number(maxCombo) || 0));
  const safeTotal = Math.max(1, Math.round(Number(totalCards) || safeCards || 1));
  const isCloze = String(source || '').toLowerCase() === 'cloze';
  const parsedLessonIdx =
    lessonIndex !== null && lessonIndex !== undefined && lessonIndex !== ''
      ? Number(lessonIndex)
      : null;

  stats.runs += 1;
  stats.cardsAnswered += Math.max(safeCards, safeCorrect);
  stats.correctAnswered = Math.max(0, Number(stats.correctAnswered) || 0) + safeCorrect;
  if (!isCloze) {
    stats.bestAccuracy = Math.max(stats.bestAccuracy, safeAcc);
    stats.bestCombo = Math.max(stats.bestCombo, safeCombo);
    if (safeAcc >= 100 && safeTotal >= 10) {
      stats.hasPerfectRound = true;
    }
  }

  const existingSet = new Set([...(stats.unlockedIds || []), ...(state.cloudIds || [])]);
  const newlyUnlocked = [];

  // 1. Direct Lesson-Linked Accreditation (e.g., passing Lesson 2 Quick Check or Gap Fill mounts Exhibit 2 in brass)
  if (
    Number.isInteger(parsedLessonIdx) &&
    parsedLessonIdx >= 0 &&
    (isCloze || safeAcc >= 60)
  ) {
    const lessonEx = collection.exhibits.find(
      (ex) => typeof ex.lessonIndex === 'number' && ex.lessonIndex === parsedLessonIdx,
    );
    if (lessonEx && !existingSet.has(lessonEx.id)) {
      stats.unlockedIds.push(lessonEx.id);
      existingSet.add(lessonEx.id);
      newlyUnlocked.push({
        ...lessonEx,
        unitId: collection.unitId,
        unitTitle: collection.title,
      });
    }
  }

  // 2. Whole-Unit Retrieval Accreditation (Solo Blitz / Unit Quizzes / legacy collections)
  const hasLessonLinkedSystem = collection.exhibits.some((ex) => typeof ex.lessonIndex === 'number');
  if (!hasLessonLinkedSystem || !Number.isInteger(parsedLessonIdx)) {
    const tiers = getUnitRelicTiersForCollection(collection);
    const orderedExhibits = [...collection.exhibits].sort((a, b) => a.tier - b.tier);

    for (const ex of orderedExhibits) {
      if (existingSet.has(ex.id)) continue;
      const tierDef = tiers.find((t) => t.tier === ex.tier);
      if (tierDef && tierDef.check(stats, { source, accuracy: safeAcc, totalCards: safeTotal })) {
        stats.unlockedIds.push(ex.id);
        existingSet.add(ex.id);
        newlyUnlocked.push({
          ...ex,
          unitId: collection.unitId,
          unitTitle: collection.title,
        });
      } else {
        break;
      }
    }
  }

  state.byUnit[cleanUnit] = stats;
  saveUnitMuseumState(state);
  refreshVisibleMuseumPills();

  return {
    newlyUnlocked,
    unitUnlockedCount: collection.exhibits.filter((e) => existingSet.has(e.id)).length,
    unitTotal: collection.exhibits.length,
    allSyncedIds: getAllSyncedRelicIds(),
  };
}

function accreditSynthesisExhibitIfEligible(unitId) {
  const collection = getUnitRelicCollection(unitId);
  if (!collection) return [];
  const synthEx = collection.exhibits.find((ex) => ex.isSynthesisExhibit);
  if (!synthEx) return [];

  const state = loadUnitMuseumState();
  const stats = state.byUnit[collection.unitId] || createEmptyUnitProgress();
  const existingSet = new Set([...(stats.unlockedIds || []), ...(state.cloudIds || [])]);
  if (existingSet.has(synthEx.id)) return [];

  stats.unlockedIds.push(synthEx.id);
  state.byUnit[collection.unitId] = stats;
  saveUnitMuseumState(state);
  refreshVisibleMuseumPills();
  const unlocked = [{ ...synthEx, unitId: collection.unitId, unitTitle: collection.title }];
  showExhibitUnlockToast(unlocked);
  return unlocked;
}

/**
 * Quiet 1-line "Field Find" bridge rendered inside lessons whose unit has
 * lesson-linked Unexpected Museum exhibits (driven purely by unit_relics.js).
 */
export function renderLessonMuseumFieldFindHTML(unitId, lessonIndex) {
  const ex = getLessonMuseumExhibit(unitId, lessonIndex);
  if (!ex) return '';
  if (isKs2MuseumScopeActive(unitId) && !isKs2UnitId(unitId)) return '';

  const prog = getUnitCabinetProgress(unitId);
  const imgUrl = escapeHtml(resolveExhibitImgUrl(ex.image));
  const safeId = escapeHtml(ex.id).replace(/'/g, "\\'");
  const safeUnit = escapeHtml(unitId).replace(/'/g, "\\'");
  const isV1Mode =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('museum') === 'v1';

  if (!isV1Mode) {
    const archiveShort = String(ex.archive || '').split('(')[0].split(',')[0].trim();
    const metaPill = archiveShort || 'Material Archive';
    const eyebrowDate = ex.date ? ` &bull; ${escapeHtml(ex.date)}` : '';
    const inst = resolveMuseumInstitution(ex.archive, ex.museumId);
    const isUkVisit = isVisitableUkInstitution(inst);
    const isKs1Locked =
      isKs1PortalSession() &&
      typeof window !== 'undefined' &&
      ['true', 'pupil'].includes(
        new URLSearchParams(window.location.search).get('locked') ||
          new URLSearchParams(window.location.search).get('mode') ||
          '',
      );
    const safeInstId = inst?.id ? escapeHtml(inst.id).replace(/'/g, "\\'") : '';

    return `
      <div
        class="hh-lesson-fieldfind-slot no-print is-examined"
        data-museum-unit="${escapeHtml(unitId)}"
        data-museum-lesson-index="${Number(lessonIndex)}"
      >
        <div class="hh-lesson-fieldfind-left">
          <div class="hh-lesson-fieldfind-thumb">
            <img src="${imgUrl}" alt="${escapeHtml(ex.name)}" decoding="async" />
          </div>
          <div class="hh-lesson-fieldfind-copy">
            <div class="hh-lesson-fieldfind-eyebrow">
              <span>🏛️ From the Museum${eyebrowDate}</span>
              <span class="hh-lesson-fieldfind-status is-examined">${escapeHtml(metaPill)}</span>
            </div>
            <div class="hh-lesson-fieldfind-title">${escapeHtml(ex.name)}</div>
            ${
              isUkVisit && !isKs1Locked
                ? `<div class="hh-lesson-fieldfind-visit">See it for real: <strong>${escapeHtml(inst.name)}</strong> (${escapeHtml(inst.location)})</div>`
                : ''
            }
          </div>
        </div>
        <div class="hh-lesson-fieldfind-actions">
          <button
            type="button"
            class="hh-museum-action-pill"
            onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit({ exhibitId: '${safeId}', unitId: '${safeUnit}', autoPlayAudio: true });"
          >
            <i class="fa-solid fa-headphones" aria-hidden="true"></i> Listen in Museum &rarr;
          </button>
          ${
            isUkVisit && !isKs1Locked
              ? `<button
                  type="button"
                  class="hh-museum-action-pill secondary"
                  onclick="window.hhOpenSeeItReal && window.hhOpenSeeItReal({ venueId: '${safeInstId}', unitId: '${safeUnit}' });"
                >
                  <i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> UK Museum &amp; Trail
                </button>`
              : `<button
                  type="button"
                  class="hh-museum-action-pill secondary"
                  onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: '${safeUnit}' });"
                >
                  Unit Museum (${prog.total} Objects)
                </button>`
          }
        </div>
      </div>
    `;
  }

  const museumState = loadUnitMuseumState();
  const isCurated = prog.unlockedSet.has(ex.id);
  const isExamined = (museumState.inspectedIds || []).includes(ex.id);
  const showRealName = isExamined || isCurated;
  const displayTitle = showRealName
    ? ex.name
    : `Unidentified Excavation Find — ${ex.lessonLink || `Lesson ${Number(lessonIndex) + 1}`}`;
  const statusLabel = isCurated
    ? '✓ Curated in Brass'
    : isExamined
      ? '🔍 Examined · Pass Quick Check to mount'
      : 'Archival Tray · Open Anytime';
  const statusCls = isCurated ? 'is-curated' : isExamined ? 'is-examined' : 'is-storage';

  return `
    <div
      class="hh-lesson-fieldfind-slot no-print ${statusCls}"
      data-museum-unit="${escapeHtml(unitId)}"
      data-museum-lesson-index="${Number(lessonIndex)}"
    >
      <div class="hh-lesson-fieldfind-left">
        <div class="hh-lesson-fieldfind-thumb">
          <img src="${imgUrl}" alt="${escapeHtml(displayTitle)}" loading="lazy" decoding="async" />
        </div>
        <div class="hh-lesson-fieldfind-copy">
          <div class="hh-lesson-fieldfind-eyebrow">
            <span>🏛️ Archaeologist’s Field Find &bull; Material Culture</span>
            <span class="hh-lesson-fieldfind-status ${statusCls}">${statusLabel}</span>
          </div>
          <div class="hh-lesson-fieldfind-title">${escapeHtml(displayTitle)}</div>
        </div>
      </div>
      <div class="hh-lesson-fieldfind-actions">
        <button
          type="button"
          class="hh-museum-action-pill"
          onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', ${isCurated ? 'true' : 'false'});"
        >
          ${showRealName ? 'Inspect Exhibit &rarr;' : 'Examine Mystery Find &rarr;'}
        </button>
        <button
          type="button"
          class="hh-museum-action-pill secondary"
          onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: '${safeUnit}' });"
        >
          Unit Museum (${prog.unlockedCount}/${prog.total})
        </button>
      </div>
    </div>
  `;
}

/* ==========================================================================
   HTML RENDERERS — SINGLE UNIT CABINET & MULTI-UNIT SHELF
   ========================================================================== */

export function renderUnitMuseumGridHTML(
  unitId,
  { externalIds = null, showBackToBlitz = false, showAllUnitsBtn = true } = {},
) {
  const cleanUnit = String(unitId || '').trim();
  if (isMuseumExcludedUnit(cleanUnit)) {
    return `
      <div class="hh-museum-shell">
        <div class="hh-museum-header">
          <div>
            <h3 class="hh-museum-title">Exhibition Archive Unavailable</h3>
            <p class="hh-museum-subtitle">
              Out of solemn historical respect, collectible artefacts are intentionally disabled on this unit.
            </p>
          </div>
          ${
            showBackToBlitz
              ? `<button type="button" class="hh-museum-action-pill" onclick="window.rfbSwitchSubTab && window.rfbSwitchSubTab('play');">
                  <i class="fa-solid fa-play"></i> Back to Blitz
                </button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  if (isKs2MuseumScopeActive('') && cleanUnit && !isKs2UnitId(cleanUnit)) {
    return renderMultiUnitMuseumShelfHTML({ externalIds, explicitUnitId: 'ks2_ww2' });
  }

  const prog = getUnitCabinetProgress(cleanUnit, externalIds);
  const col = prog.collection;
  const scoped = getScopedMuseumStats({ explicitUnitId: cleanUnit, externalIds });
  if (!col) {
    return `
      <div class="hh-museum-header">
        <div>
          <h3 class="hh-museum-title">🏛️ Unit Museum Archive</h3>
          <p class="hh-museum-subtitle">This unit does not have a bespoke Museum Archive yet. Explore the active exhibition archives below.</p>
        </div>
      </div>
      ${renderMultiUnitMuseumShelfHTML({ externalIds, explicitUnitId: cleanUnit })}
    `;
  }

  const isExternalView = Array.isArray(externalIds);
  const museumState = loadUnitMuseumState();
  const inspectedSet = new Set(museumState.inspectedIds || []);
  const hasMysteryFeatures = col.exhibits.some((ex) => Array.isArray(ex.mysteryClues) && ex.mysteryClues.length > 0);
  const mysteryHidden = hasMysteryFeatures && whiteboardMysteryMode;
  const tiers = getUnitRelicTiersForCollection(col);
  const cardsHtml = col.exhibits
    .map((ex) => {
      const isCurated = prog.unlockedSet.has(ex.id);
      const isExamined = inspectedSet.has(ex.id);
      const tierDef = tiers.find((t) => t.tier === ex.tier);
      const pInfo = !isExternalView && tierDef ? tierDef.progress(prog.stats) : null;
      const pct = pInfo && pInfo.target > 0 ? Math.min(100, Math.round((pInfo.current / pInfo.target) * 100)) : 0;
      const imgUrl = escapeHtml(resolveExhibitImgUrl(ex.image));
      const safeId = escapeHtml(ex.id).replace(/'/g, "\\'");
      const hasMystery = Array.isArray(ex.mysteryClues) && ex.mysteryClues.length > 0;
      const cardHeading = mysteryHidden ? `Mystery Find #${ex.tier}` : ex.name;
      const cardDate = mysteryHidden ? ex.lessonLink || col.era : ex.date;
      const cardArchive = mysteryHidden
        ? (ex.mysteryClues?.[2]?.value || ex.mysteryClues?.[0]?.value || 'Click to examine physical clues')
        : ex.archive;

      const cardStateCls = isCurated
        ? 'unlocked is-curated'
        : isExamined
          ? 'open-exhibit is-examined'
          : 'open-exhibit is-storage';
      const badgeCls = isCurated
        ? 'unlocked'
        : isExamined
          ? 'examined'
          : 'storage';
      const badgeText = isCurated
        ? '✓ Curated'
        : isExamined
          ? '🔍 Examined'
          : hasMystery
            ? 'Archival Tray'
            : 'Open Exhibit';

      return `
        <button
          type="button"
          class="hh-museum-card ${cardStateCls}"
          onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', ${isCurated ? 'true' : 'false'});"
        >
          <div class="hh-museum-thumb-wrap">
            <img src="${imgUrl}" alt="${escapeHtml(cardHeading)}" loading="lazy" decoding="async" />
            <span class="hh-museum-tier-corner">${mysteryHidden ? `Mystery ${ex.tier}/6` : `Exhibit ${ex.tier}`}</span>
            <span class="hh-museum-badge-corner ${badgeCls}">
              ${badgeText}
            </span>
          </div>
          <div class="hh-museum-card-body">
            <div class="hh-museum-card-date">${escapeHtml(cardDate)}</div>
            <div class="hh-museum-card-name">${escapeHtml(cardHeading)}</div>
            <div class="hh-museum-card-archive">${escapeHtml(cardArchive)}</div>
            <div class="hh-museum-card-foot">
              <span class="hh-museum-inspect-cue">${
                hasMystery
                  ? isCurated
                    ? 'Inspect Brass Exhibit &rarr;'
                    : 'Examine &amp; Flip Label &rarr;'
                  : 'Inspect Object &amp; Placard &rarr;'
              }</span>
              ${
                hasMystery
                  ? isCurated
                    ? `<div class="hh-museum-accred-pill is-mounted">🏛️ Mounted in Brass &bull; Accredited via Study</div>`
                    : `<div class="hh-museum-accred-pill">To mount in brass: ${escapeHtml(ex.accreditationCue || tierDef?.requirement || '')}</div>`
                  : !isCurated
                    ? `<div class="hh-museum-req-text">Curated stamp: ${escapeHtml(tierDef?.requirement || '')}</div>
                       ${
                         pInfo
                           ? `<div class="hh-museum-prog-track"><div class="hh-museum-prog-fill" style="width:${pct}%;"></div></div>
                              <div class="hh-museum-prog-label">${escapeHtml(pInfo.label)}</div>`
                           : ''
                       }`
                    : ''
              }
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  const debateHtml = col.curatorDebate ? renderCuratorDebateSectionHTML(col, museumState) : '';
  const examinedInUnit = col.exhibits.filter((ex) => inspectedSet.has(ex.id)).length;
  const savedDebate = museumState?.debates?.[col.unitId] || {};
  const debateSettled = Boolean(savedDebate.claimAId && savedDebate.claimBId && savedDebate.synthesisOpen);

  const ledgerStripHtml = hasMysteryFeatures
    ? `
      <div class="hh-museum-stats-strip hh-museum-ledger-strip">
        <div class="hh-museum-stat-item">
          <strong>${examinedInUnit}/${prog.total}</strong>
          <span>Examined on Table</span>
        </div>
        <div class="hh-museum-stat-item is-brass">
          <strong>${prog.unlockedCount}/${prog.total}</strong>
          <span>Mounted in Brass (Study)</span>
        </div>
        <div class="hh-museum-stat-item">
          <strong>${debateSettled ? 'Settled ✓' : savedDebate.claimAId || savedDebate.claimBId ? 'In Progress' : 'Open'}</strong>
          <span>Curator’s Debate</span>
        </div>
      </div>
    `
    : `
      <div class="hh-museum-stats-strip">
        <div class="hh-museum-stat-item"><strong>${Math.max(0, Number(prog.stats.correctAnswered ?? prog.stats.cardsAnswered) || 0)}</strong><span>Correct Qs</span></div>
        <div class="hh-museum-stat-item"><strong>${prog.stats.bestAccuracy}%</strong><span>Best Accuracy</span></div>
        <div class="hh-museum-stat-item is-brass"><strong>${prog.unlockedCount}/${prog.total}</strong><span>Curated Stamps</span></div>
        <div class="hh-museum-stat-item"><strong>${prog.stats.runs}</strong><span>Unit Rounds</span></div>
      </div>
    `;

  return `
    <div class="hh-museum-shell">
      <div class="hh-museum-header">
        <div>
          <h3 class="hh-museum-title">🏛️ ${escapeHtml(col.title)} — Exhibition Archive (${prog.unlockedCount}/${prog.total} Curated)</h3>
          <p class="hh-museum-subtitle">
            ${
              col.keyStage === 'KS2'
                ? `KS2 &bull; ${escapeHtml(col.era)} &bull; Explore all 6 real museum objects anytime. Complete Quick Recall or Quizzes to earn a Curated stamp on each exhibit.`
                : hasMysteryFeatures
                  ? `${escapeHtml(col.keyStage)} &bull; ${escapeHtml(col.era)} &bull; All 6 finds are open to examine anytime—pass each lesson’s Quick Check or Gap Fill to mount its exhibit in brass.`
                  : `${escapeHtml(col.keyStage)} &bull; ${escapeHtml(col.era)} &bull; Explore all 6 authentic archival objects anytime. Complete Solo Blitz or Unit Quizzes to earn a Curated stamp on each exhibit.`
            }
          </p>
        </div>
        <div class="hh-museum-header-actions">
          ${
            hasMysteryFeatures
              ? `<button type="button" class="hh-museum-action-pill ${whiteboardMysteryMode ? 'is-preview-active' : 'secondary'} no-print" onclick="window._hhToggleMuseumMysteryMode && window._hhToggleMuseumMysteryMode();">
                  ${whiteboardMysteryMode ? '👁️ Mystery Titles Hidden (Show)' : '👁️ Whiteboard Mystery Mode'}
                </button>`
              : ''
          }
          ${
            showAllUnitsBtn && scoped.unitIds.length > 1
              ? `<button type="button" class="hh-museum-action-pill secondary no-print" onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: 'ALL' });">
                  All Units (${scoped.unlockedCount}/${scoped.totalCount})
                </button>`
              : ''
          }
          ${
            showBackToBlitz
              ? `<button type="button" class="hh-museum-action-pill no-print" onclick="window.rfbSwitchSubTab && window.rfbSwitchSubTab('play');">
                  <i class="fa-solid fa-play"></i> Back to Blitz
                </button>`
              : ''
          }
        </div>
      </div>

      ${ledgerStripHtml}

      <div class="hh-museum-grid">${cardsHtml}</div>
      ${debateHtml}
    </div>
  `;
}

function renderCuratorDebateSectionHTML(col, museumState) {
  const deb = col.curatorDebate;
  if (!deb) return '';
  const unitId = col.unitId;
  const saved = museumState?.debates?.[unitId] || {
    claimAId: '',
    claimBId: '',
    synthesisOpen: false,
  };
  const safeUid = escapeHtml(unitId).replace(/'/g, "\\'");

  const buildOptions = (selectedId) => {
    const emptyOpt = '<option value="">-- Choose an artefact --</option>';
    const opts = col.exhibits
      .map(
        (ex) =>
          `<option value="${escapeHtml(ex.id)}" ${selectedId === ex.id ? 'selected' : ''}>Exhibit ${ex.tier}: ${escapeHtml(ex.name)}</option>`,
      )
      .join('');
    return emptyOpt + opts;
  };

  const canCompare = Boolean(saved.claimAId && saved.claimBId);

  return `
    <section class="hh-museum-debate-card" aria-labelledby="hh-debate-heading-${escapeHtml(unitId)}">
      <div class="hh-museum-debate-head">
        <div>
          <span class="hh-museum-debate-eyebrow">Curator’s Finale &bull; Historical Interpretation</span>
          <h4 id="hh-debate-heading-${escapeHtml(unitId)}" class="hh-museum-debate-title">${escapeHtml(deb.title || deb.heading || '')}</h4>
          <p class="hh-museum-debate-prompt">${escapeHtml(deb.prompt)}</p>
        </div>
        <button type="button" class="hh-museum-action-pill secondary no-print" onclick="window.print();">
          🖨️ Print Mini-Exhibition Sheet
        </button>
      </div>

      <div class="hh-museum-claims-grid">
        <div class="hh-museum-claim-box">
          <div class="hh-museum-claim-label">${escapeHtml(deb.claimA.label)}</div>
          <p class="hh-museum-claim-text">&ldquo;${escapeHtml(deb.claimA.text)}&rdquo;</p>
          <label for="hh-debate-select-a-${escapeHtml(unitId)}" class="hh-museum-field-lbl">Best object backing Claim A:</label>
          <select
            id="hh-debate-select-a-${escapeHtml(unitId)}"
            class="hh-museum-select"
            onchange="window._hhSaveMuseumDebateField('${safeUid}', 'claimAId', this.value);"
          >
            ${buildOptions(saved.claimAId)}
          </select>
        </div>

        <div class="hh-museum-claim-box">
          <div class="hh-museum-claim-label">${escapeHtml(deb.claimB.label)}</div>
          <p class="hh-museum-claim-text">&ldquo;${escapeHtml(deb.claimB.text)}&rdquo;</p>
          <label for="hh-debate-select-b-${escapeHtml(unitId)}" class="hh-museum-field-lbl">Best object backing or complicating Claim B:</label>
          <select
            id="hh-debate-select-b-${escapeHtml(unitId)}"
            class="hh-museum-select"
            onchange="window._hhSaveMuseumDebateField('${safeUid}', 'claimBId', this.value);"
          >
            ${buildOptions(saved.claimBId)}
          </select>
        </div>
      </div>

      <div class="hh-museum-notebook-cue">
        <strong>📓 Workbook / Exercise Book Verdict:</strong> Write 2 sentences on paper explaining how pairing your two chosen objects changes our picture of ${escapeHtml(col.title)}.
      </div>

      <div class="hh-museum-print-lines" aria-hidden="true">
        <div class="hh-museum-print-line-label">My Curator’s Exhibition Plaque (2 sentences):</div>
        <div class="hh-museum-print-rule"></div>
        <div class="hh-museum-print-rule"></div>
        <div class="hh-museum-print-rule"></div>
      </div>

      <div class="hh-museum-debate-actions no-print">
        <button
          type="button"
          class="hh-museum-action-pill"
          onclick="window._hhToggleMuseumSynthesis('${safeUid}');"
        >
          ${saved.synthesisOpen ? 'Hide Historian’s Synthesis' : canCompare ? '🏛️ Compare with Historian’s Synthesis &amp; Mount Exhibit 6' : '🏛️ Preview Historian’s Synthesis'}
        </button>
      </div>

      ${
        saved.synthesisOpen
          ? `<div class="hh-museum-synthesis-box">
               <strong>Historian’s Synthesis:</strong> ${escapeHtml(deb.synthesis)}
             </div>`
          : ''
      }
    </section>
  `;
}

export function renderMultiUnitMuseumShelfHTML({ externalIds = null, explicitUnitId = '' } = {}) {
  const scoped = getScopedMuseumStats({ explicitUnitId, externalIds });
  const totalPossible = scoped.totalCount;
  const totalUnlocked = scoped.unlockedCount;

  const cardsHtml = scoped.unitIds.map((uid) => {
    const prog = getUnitCabinetProgress(uid, externalIds);
    const col = prog.collection;
    const pct = prog.total > 0 ? Math.round((prog.unlockedCount / prog.total) * 100) : 0;
    const safeUid = escapeHtml(uid).replace(/'/g, "\\'");

    const thumbsHtml = col.exhibits
      .map((ex) => {
        const isCurated = prog.unlockedSet.has(ex.id);
        const safeId = escapeHtml(ex.id).replace(/'/g, "\\'");
        return `
          <button
            type="button"
            class="hh-museum-mini-slot ${isCurated ? 'unlocked' : 'open-exhibit'}"
            title="${escapeHtml(ex.name)} (${isCurated ? 'Curated — click to inspect' : 'Open Exhibit — click to inspect'})"
            onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', ${isCurated ? 'true' : 'false'});"
          >
            <img src="${escapeHtml(resolveExhibitImgUrl(ex.image))}" alt="${escapeHtml(ex.name)}" loading="lazy" />
            ${isCurated ? '<span class="hh-museum-mini-stamp" aria-label="Curated">✓</span>' : ''}
          </button>
        `;
      })
      .join('');

    return `
      <div class="hh-museum-shelf-card">
        <div class="hh-museum-shelf-top">
          <div>
            <div style="font-size:0.96rem;font-weight:800;color:#ffffff;">
              ${escapeHtml(col.title)}
              <span style="font-size:0.72rem;font-weight:700;color:#94a3b8;margin-left:6px;">${escapeHtml(col.keyStage)} &bull; ${escapeHtml(col.era)}</span>
            </div>
            <div style="font-size:0.76rem;color:#cbd5e1;margin-top:2px;">
              <strong>${prog.unlockedCount}/${prog.total}</strong> exhibits curated
            </div>
          </div>
          <button type="button" class="hh-museum-action-pill" onclick="window._hhSwitchCabinetUnit && window._hhSwitchCabinetUnit('${safeUid}');">
            Open Unit Gallery &rarr;
          </button>
        </div>
        <div class="hh-museum-prog-track">
          <div class="hh-museum-prog-fill" style="width:${pct}%;"></div>
        </div>
        <div class="hh-museum-shelf-thumbs">${thumbsHtml}</div>
      </div>
    `;
  }).join('');

  return `
    <div class="hh-museum-shell">
      <div class="hh-museum-header">
        <div>
          <h3 class="hh-museum-title">
            🏛️ Whole-Year Museum Archive (${totalUnlocked}/${totalPossible} Curated)
          </h3>
          <p class="hh-museum-subtitle">
            Explore any unit gallery or archival object anytime. Your Curated stamps save automatically on this device.
          </p>
        </div>
      </div>
      <div class="hh-museum-shelf-list">${cardsHtml}</div>
    </div>
  `;
}

/* ==========================================================================
   NATIVE DIALOG MODALS (CABINET MODAL & PLACARD LIGHTBOX)
   ========================================================================== */

let activeCabinetState = {
  unitId: 'ALL',
  externalIds: null,
};

let activeLightboxState = {
  exhibitId: '',
  isCuratedHint: true,
  labelRevealed: false,
  photoFocus: false,
};

function ensureDialog(id, cls, { lightDismiss = true } = {}) {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById(id);
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = id;
    dlg.className = cls;
    if (lightDismiss) {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
    }
    document.body.appendChild(dlg);
  }
  return dlg;
}

function renderGalleryPassTabHTML() {
  const stamps = new Set(getGalleryCuratorStamps());
  if (typeof window !== 'undefined') {
    queueMicrotask(async () => {
      const gridEl = document.getElementById('hh-gallery-pass-grid');
      const countEl = document.getElementById('hh-gallery-pass-count');
      if (!gridEl) return;
      try {
        const [{ getGalleryPassCatalog }, { MASTERPIECES_DATA }] = await Promise.all([
          import('../masterpiece_studio.js'),
          import('../data/masterpieces_data.js'),
        ]);
        const ks2Scope = isKs2MuseumScopeActive('');
        const catalog =
          typeof getGalleryPassCatalog === 'function'
            ? getGalleryPassCatalog({ ks2Only: ks2Scope })
            : MASTERPIECES_DATA.map((m) => ({
                id: m.id,
                title: m.title,
                artist: m.artist,
                date: m.date,
                image: m.image,
                kind: m.kind || 'painting',
              }));
        if (!document.body.contains(gridEl)) return;
        const stampedCount = catalog.filter((c) => stamps.has(c.id)).length;
        if (countEl) countEl.textContent = `${stampedCount}/${catalog.length} Curator’s Stamps Earned`;
        gridEl.innerHTML = catalog
          .map((item) => {
            const earned = stamps.has(item.id);
            const safeId = escapeHtml(item.id).replace(/'/g, "\\'");
            const shortTitle = escapeHtml(String(item.title || '').split('(')[0].trim());
            const badgeText = earned
              ? '✓ Stamped'
              : 'Listen to Earn';
            const kindLabel =
              item.museumLabel ||
              (item.kind === 'cartoon'
                ? 'Political Cartoon'
                : item.kind === 'artefact'
                  ? 'Iconic Artefact'
                  : item.kind === 'compare_canvas'
                    ? 'Compare Diptych'
                    : item.kind === 'parallel_witness'
                      ? 'Parallel Witness'
                      : 'Two-Voice Story');
            return `
              <button
                type="button"
                class="hh-museum-card ${earned ? 'unlocked' : 'open-exhibit'}"
                data-action="open-masterpiece"
                data-source-id="${safeId}"
              >
                <div class="hh-museum-thumb-wrap" style="padding:6px;background:#070a12;box-sizing:border-box;">
                  <img src="${escapeHtml(resolveExhibitImgUrl(item.image))}" alt="${shortTitle}" loading="lazy" decoding="async" style="object-fit:contain;" />
                  <span class="hh-museum-tier-corner">${kindLabel}</span>
                  <span class="hh-museum-badge-corner ${earned ? 'unlocked' : 'open-exhibit'}">${badgeText}</span>
                </div>
                <div class="hh-museum-card-body">
                  <div class="hh-museum-card-date">${escapeHtml(item.date || item.stage || '')}</div>
                  <div class="hh-museum-card-name">${shortTitle}</div>
                  <div class="hh-museum-card-archive">${escapeHtml(item.artist || '')}</div>
                  <div class="hh-museum-card-foot">
                    <span class="hh-museum-inspect-cue">${earned ? 'Rewatch Cinema Story &rarr;' : 'Listen to Earn Stamp &rarr;'}</span>
                  </div>
                </div>
              </button>
            `;
          })
          .join('');
      } catch (err) {
        if (gridEl) {
          gridEl.innerHTML = `<div style="color:#94a3b8;font-size:0.86rem;">Could not load Gallery Pass right now.</div>`;
        }
      }
    });
  }

  return `
    <div class="hh-museum-shell">
      <div class="hh-museum-header">
        <div>
          <h3 class="hh-museum-title">🎨 Gallery Curator’s Pass</h3>
          <p class="hh-museum-subtitle">
            Complete any Two-Voice Story in The Gallery to earn its Curator’s Stamp on this device.
          </p>
        </div>
        <div class="hh-museum-header-actions">
          <span class="hh-museum-action-pill" id="hh-gallery-pass-count">${stamps.size} Curator’s Stamps Earned</span>
          <button type="button" class="hh-museum-action-pill secondary no-print" onclick="window.switchView && window.switchView('masterpiece');">
            Open The Gallery &rarr;
          </button>
        </div>
      </div>
      <div class="hh-museum-grid" id="hh-gallery-pass-grid">
        <div style="color:#94a3b8;font-size:0.86rem;padding:12px 0;">Loading Gallery stories&hellip;</div>
      </div>
    </div>
  `;
}

function buildMuseumArchiveMarkup(unitId = 'ALL', externalIds = null) {
  let cleanUnit = String(unitId || 'ALL').trim() || 'ALL';
  if (cleanUnit !== 'GALLERY_PASS' && isKs2MuseumScopeActive('') && cleanUnit && cleanUnit !== 'ALL' && !isKs2UnitId(cleanUnit)) {
    cleanUnit = 'ALL';
  }
  const explicitScopeId = cleanUnit && cleanUnit !== 'ALL' && cleanUnit !== 'GALLERY_PASS' ? cleanUnit : '';
  const scopedUnitIds = getScopedMuseumUnitIds({ explicitUnitId: explicitScopeId });
  let resolvedUnit =
    cleanUnit === 'GALLERY_PASS'
      ? 'GALLERY_PASS'
      : cleanUnit !== 'ALL' && getUnitRelicCollection(cleanUnit) && scopedUnitIds.includes(cleanUnit)
        ? cleanUnit
        : 'ALL';
  if (resolvedUnit === 'ALL' && scopedUnitIds.length === 1) {
    resolvedUnit = scopedUnitIds[0];
  }

  activeCabinetState = {
    unitId: resolvedUnit,
    externalIds: Array.isArray(externalIds) ? externalIds : null,
  };

  const galleryStampCount = getGalleryCuratorStamps().length;
  const tabsList = [
    ...(scopedUnitIds.length > 1 ? [{ id: 'ALL', label: 'All Units' }] : []),
    { id: 'GALLERY_PASS', label: `Gallery Pass (${galleryStampCount})` },
    ...scopedUnitIds.map((uid) => {
      const p = getUnitCabinetProgress(uid, activeCabinetState.externalIds);
      return { id: uid, label: `${p.collection.title} (${p.unlockedCount}/6)` };
    }),
  ];

  const tabsHtml = tabsList
    .map((t) => {
      const safeId = escapeHtml(t.id).replace(/'/g, "\\'");
      return `
        <button
          type="button"
          class="hh-museum-unit-tab ${activeCabinetState.unitId === t.id ? 'active' : ''}"
          onclick="window._hhSwitchCabinetUnit('${safeId}');"
        >
          ${escapeHtml(t.label)}
        </button>
      `;
    })
    .join('');

  const bodyHtml =
    activeCabinetState.unitId === 'GALLERY_PASS'
      ? renderGalleryPassTabHTML()
      : activeCabinetState.unitId === 'ALL' || !getUnitRelicCollection(activeCabinetState.unitId)
        ? renderMultiUnitMuseumShelfHTML({
            externalIds: activeCabinetState.externalIds,
            explicitUnitId: activeCabinetState.unitId === 'ALL' ? '' : activeCabinetState.unitId,
          })
        : renderUnitMuseumGridHTML(activeCabinetState.unitId, {
            externalIds: activeCabinetState.externalIds,
            showAllUnitsBtn: false,
          });

  return { tabsHtml, bodyHtml };
}

function renderCabinetDialogContent() {
  const dlg = document.getElementById('hh-museum-cabinet-dialog');
  if (!dlg) return;
  const { tabsHtml, bodyHtml } = buildMuseumArchiveMarkup(
    activeCabinetState.unitId,
    activeCabinetState.externalIds,
  );

  dlg.innerHTML = `
    <div class="hh-museum-dialog-inner">
      <div class="hh-museum-dialog-topbar">
        <div class="hh-museum-unit-tabs" style="margin-bottom:0;">${tabsHtml}</div>
        <button type="button" class="hh-museum-action-pill secondary" onclick="document.getElementById('hh-museum-cabinet-dialog')?.close();">
          <i class="fa-solid fa-xmark"></i> Close
        </button>
      </div>
      ${bodyHtml}
    </div>
  `;
}

export function renderMuseumArchiveView(unitId = 'ALL', options = {}) {
  if (typeof document === 'undefined') return;
  const legacyDlg = document.getElementById('hh-museum-cabinet-dialog');
  if (legacyDlg && legacyDlg.open) legacyDlg.close();

  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  if (!isStaffModeActive() && (isKs1PortalSession() || hasOnlyKs1PinnedUnits())) {
    import('./ks1_study_views.js').then(({ renderKs1SafeguardGate }) => {
      renderKs1SafeguardGate(mainContent, 'The Museum');
    });
    return;
  }

  const externalIds = Array.isArray(options?.externalIds) ? options.externalIds : null;
  const { tabsHtml, bodyHtml } = buildMuseumArchiveMarkup(unitId, externalIds);

  mainContent.innerHTML = `
    <section class="hh-museum-page" id="hh-museum-page-root" aria-label="Museum Exhibition Archive">
      <div class="hh-museum-page-topbar">
        <div class="hh-museum-unit-tabs" style="margin-bottom:0;">${tabsHtml}</div>
      </div>
      ${bodyHtml}
    </section>
  `;
}

export function openMuseumCabinetModal({ unitId = '', externalIds = null } = {}) {
  if (typeof document === 'undefined') return;
  const cleanUnit = String(unitId || '').trim() || 'ALL';
  if (isMuseumExcludedUnit(cleanUnit) && !externalIds) return;

  const legacyDlg = document.getElementById('hh-museum-cabinet-dialog');
  if (legacyDlg && legacyDlg.open) legacyDlg.close();

  if (!externalIds && typeof window.switchView === 'function') {
    window.switchView('museum', cleanUnit);
    return;
  }

  renderMuseumArchiveView(cleanUnit, { externalIds });
}

export function openMuseumExhibitLightbox(exhibitId, isCuratedHint = true, labelRevealed = false, options = {}) {
  if (typeof document === 'undefined') return;
  const ex = getExhibitById(exhibitId);
  if (!ex) return;
  if (isKs2MuseumScopeActive('') && !isKs2UnitId(ex.unitId)) return;

  const dlg = ensureDialog('hh-museum-exhibit-dialog', 'hh-museum-lightbox-dialog', { lightDismiss: false });
  if (!dlg) return;

  dlg.setAttribute('aria-labelledby', 'hh-museum-lightbox-title');
  dlg.tabIndex = -1;
  if (!dlg.dataset.kbBound) {
    dlg.dataset.kbBound = '1';
    document.addEventListener('keydown', (e) => {
      if (!dlg.open) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        window._hhStepMuseumExhibit && window._hhStepMuseumExhibit(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        window._hhStepMuseumExhibit && window._hhStepMuseumExhibit(1);
      }
    });
  }
  const wasOpen = dlg.open;

  const museumState = loadUnitMuseumState();
  const unlockedIds = getUnlockedUnitExhibitIds();
  const isCurated = Boolean(isCuratedHint || unlockedIds.includes(ex.id));
  const hasMystery = Array.isArray(ex.mysteryClues) && ex.mysteryClues.length > 0;
  const showRevealed = !hasMystery || Boolean(labelRevealed);
  const photoFocus = Boolean(options?.preservePhotoFocus ? activeLightboxState.photoFocus : false);

  activeLightboxState = {
    exhibitId: ex.id,
    isCuratedHint: isCurated,
    labelRevealed: Boolean(labelRevealed),
    photoFocus,
  };

  const collection = getUnitRelicCollection(ex.unitId);
  const orderedExhibits = collection ? [...collection.exhibits].sort((a, b) => a.tier - b.tier) : [ex];
  const totalInUnit = orderedExhibits.length;
  const hasMultipleExhibits = totalInUnit > 1;
  const safeId = escapeHtml(ex.id).replace(/'/g, "\\'");
  const imgUrl = escapeHtml(resolveExhibitImgUrl(ex.image));

  const navButtonsHtml = hasMultipleExhibits
    ? `<button type="button" class="hh-museum-action-pill secondary" onclick="window._hhStepMuseumExhibit && window._hhStepMuseumExhibit(-1);" aria-label="Previous exhibit">
         &larr; Prev
       </button>
       <button type="button" class="hh-museum-action-pill secondary" onclick="window._hhStepMuseumExhibit && window._hhStepMuseumExhibit(1);" aria-label="Next exhibit">
         Next &rarr;
       </button>`
    : '';

  const photoToggleBtnHtml = `
    <button
      type="button"
      class="hh-museum-action-pill ${photoFocus ? 'is-preview-active' : 'secondary'}"
      onclick="window._hhToggleMuseumPhotoFocus && window._hhToggleMuseumPhotoFocus();"
      aria-pressed="${photoFocus ? 'true' : 'false'}"
    >
      ${photoFocus ? '◧ Split View' : '⛶ Photo Focus'}
    </button>
  `;

  const closeBtnHtml = `
    <button type="button" class="hh-museum-action-pill secondary" onclick="document.getElementById('hh-museum-exhibit-dialog')?.close();">
      <i class="fa-solid fa-xmark"></i> Close
    </button>
  `;

  if (hasMystery && !showRevealed) {
    const clueChipsHtml = ex.mysteryClues
      .map(
        (c) => `
        <div class="hh-museum-clue-chip">
          <span>${escapeHtml(c.label)}</span>
          <strong>${escapeHtml(c.value)}</strong>
        </div>
      `,
      )
      .join('');

    const savedHyp = museumState.hypothesisPicks?.[ex.id] || '';
    const hasHypotheses = Array.isArray(ex.hypotheses) && ex.hypotheses.length > 0 && !whiteboardMysteryMode;
    const hypothesesHtml = hasHypotheses
      ? `
        <div class="hh-museum-hyp-block" role="group" aria-label="Test a hunch before flipping the museum label">
          <div class="hh-museum-hyp-eyebrow">Test an Archaeologist’s Hunch Before Flipping (Optional &middot; Zero Marks)</div>
          <div class="hh-museum-hyp-list">
            ${ex.hypotheses
              .map((h) => {
                const isSelected = savedHyp === h.id;
                const letter = escapeHtml(String(h.id || '').toUpperCase());
                return `
                  <button
                    type="button"
                    class="hh-museum-hyp-btn ${isSelected ? 'is-selected' : ''}"
                    aria-pressed="${isSelected ? 'true' : 'false'}"
                    onclick="window._hhPickMuseumHypothesis && window._hhPickMuseumHypothesis('${safeId}', '${escapeHtml(h.id)}');"
                  >
                    <span class="hh-museum-hyp-key">${letter}</span>
                    <span>${escapeHtml(h.text)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : '';

    dlg.innerHTML = `
      <div class="hh-museum-lightbox-topbar">
        <div class="hh-museum-lightbox-topbar-meta">
          <span class="hh-museum-action-pill hh-museum-topbar-title-pill" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.unitTitle)}</span>
          <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 10px;font-size:0.72rem;">Exhibit ${ex.tier}/${totalInUnit}</span>
          ${ex.lessonLink ? `<span class="hh-museum-action-pill secondary hh-museum-topbar-status-pill" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.lessonLink)}</span>` : ''}
        </div>
        <div class="hh-museum-lightbox-topbar-actions">
          ${navButtonsHtml}
          ${photoToggleBtnHtml}
          ${closeBtnHtml}
        </div>
      </div>
      <div class="hh-museum-lightbox-stage ${photoFocus ? 'is-photo-focus' : ''}">
        <div class="hh-museum-lightbox-plate">
          <img
            src="${imgUrl}"
            alt="Unidentified museum object — Exhibit ${ex.tier} of ${totalInUnit}"
            title="Click to toggle Photo Focus"
            onclick="window._hhToggleMuseumPhotoFocus && window._hhToggleMuseumPhotoFocus();"
          />
        </div>
        <div class="hh-museum-lightbox-body">
          <div class="hh-museum-lightbox-body-inner">
            <div>
              <h1 id="hh-museum-lightbox-title" class="hh-museum-lightbox-title">Unidentified Excavation Find</h1>
              <div class="hh-museum-lightbox-archive">Archaeologist’s Table &bull; Inspect the physical clues before flipping the label</div>
            </div>

            <div class="hh-museum-clue-grid">${clueChipsHtml}</div>

            <div class="hh-museum-mystery-prompt">
              <strong>Archaeologist’s Question:</strong> ${escapeHtml(ex.mysteryPrompt)}
            </div>

            <div class="hh-museum-stw-row">
              <span><strong>See:</strong> Notice its shape, wear, or marks</span>
              <span><strong>Think:</strong> Who needed this and why?</span>
              <span><strong>Wonder:</strong> What might the official record miss?</span>
            </div>

            ${hypothesesHtml}

            <div class="hh-museum-lightbox-mystery-cta">
              <button type="button" class="hh-museum-action-pill hh-museum-lightbox-flip-btn" onclick="window._hhRevealMuseumExhibitLabel('${safeId}', ${isCurated ? 'true' : 'false'});">
                ${savedHyp && hasHypotheses ? '🔍 Flip Label &amp; Test Your Hunch &rarr;' : '🔍 Flip Museum Label &rarr;'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    const tiers = getUnitRelicTiersForCollection(ex);
    const tierDef = tiers.find((t) => t.tier === ex.tier) || UNIT_RELIC_TIERS.find((t) => t.tier === ex.tier);
    const mysteryReturnBtnHtml = hasMystery
      ? `<button type="button" class="hh-museum-action-pill secondary" onclick="window.hhOpenMuseumExhibit('${safeId}', ${isCurated ? 'true' : 'false'}, false, { preservePhotoFocus: true });">
           ↩ Mystery View
         </button>`
      : '';

    const savedHyp = museumState.hypothesisPicks?.[ex.id] || '';
    const pickedObj =
      savedHyp && Array.isArray(ex.hypotheses)
        ? ex.hypotheses.find((h) => h.id === savedHyp) || null
        : null;
    const hunchComparisonHtml = pickedObj
      ? `
        <div class="hh-museum-hunch-result ${pickedObj.isMatch ? 'is-match' : 'is-rethink'}">
          <div class="hh-museum-hunch-result-head">
            ${pickedObj.isMatch ? '✓ Sharp Deduction — Your Hunch Matched the Archive' : '🔍 Interesting Hunch — Here’s What Clued Archaeologists In'}
          </div>
          <p class="hh-museum-hunch-result-body">
            <strong>Your hunch:</strong> ${escapeHtml(pickedObj.text)}. ${escapeHtml(pickedObj.note)}
          </p>
        </div>
      `
      : '';

    const revealHeading = ex.revealHeading || 'What the Official Record Misses';
    const limitHeading = ex.limitHeading || 'What This Object Can’t Prove';
    const safeUnit = escapeHtml(ex.unitId || '').replace(/'/g, "\\'");
    const hasLinkedLesson = typeof ex.lessonIndex === 'number' && ex.lessonIndex >= 0;
    const museumInstitution = !isKs2MuseumScopeActive(ex.unitId)
      ? resolveMuseumInstitution(ex.archive, ex.museumId)
      : null;
    const museumLinkHtml = museumInstitution
      ? `
        <div class="hh-museum-archive-link-row no-print">
          <a
            class="hh-museum-external-link"
            href="${escapeHtml(museumInstitution.url)}"
            target="_blank"
            rel="noopener noreferrer"
            title="Opens ${escapeHtml(museumInstitution.name)} in a new tab (external museum website)"
          >
            <span class="hh-museum-external-link-name">🏛️ Explore ${escapeHtml(museumInstitution.name)}</span>
            ${museumInstitution.location ? `<span class="hh-museum-external-link-meta">${escapeHtml(museumInstitution.location)}</span>` : ''}
            <span class="hh-museum-external-link-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      `
      : '';

    const accreditationFooterHtml = isCurated
      ? `
        <div class="hh-museum-accred-bar is-mounted">
          <div>
            <strong>🏛️ Mounted in Brass</strong> &mdash; Accredited through your study${ex.lessonLink ? ` (${escapeHtml(ex.lessonLink)})` : ''}.
          </div>
        </div>
      `
      : `
        <div class="hh-museum-accred-bar">
          <div>
            <strong>Archival Tray (Open Anytime)</strong> &mdash; To mount this exhibit in brass: ${escapeHtml(ex.accreditationCue || tierDef?.requirement || 'Complete retrieval practice in this unit.')}
          </div>
          ${
            hasLinkedLesson
              ? `<button type="button" class="hh-museum-action-pill" onclick="window._hhOpenExhibitLesson && window._hhOpenExhibitLesson('${safeUnit}', ${ex.lessonIndex});">
                   Study Lesson ${ex.lessonIndex + 1} &rarr;
                 </button>`
              : ''
          }
        </div>
      `;

    dlg.innerHTML = `
      <div class="hh-museum-lightbox-topbar">
        <div class="hh-museum-lightbox-topbar-meta">
          <span class="hh-museum-action-pill hh-museum-topbar-title-pill" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.unitTitle)}</span>
          <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.date)}</span>
          <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 10px;font-size:0.72rem;">Exhibit ${ex.tier}/${totalInUnit}</span>
          <span class="hh-museum-action-pill hh-museum-topbar-status-pill ${isCurated ? '' : 'secondary'}" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${isCurated ? '✓ Curated' : 'Archival Tray'}</span>
        </div>
        <div class="hh-museum-lightbox-topbar-actions">
          ${navButtonsHtml}
          ${photoToggleBtnHtml}
          ${mysteryReturnBtnHtml}
          ${closeBtnHtml}
        </div>
      </div>
      <div class="hh-museum-lightbox-stage ${photoFocus ? 'is-photo-focus' : ''}">
        <div class="hh-museum-lightbox-plate">
          <img
            src="${imgUrl}"
            alt="${escapeHtml(ex.name)}"
            title="Click to toggle Photo Focus"
            onclick="window._hhToggleMuseumPhotoFocus && window._hhToggleMuseumPhotoFocus();"
          />
        </div>
        <div class="hh-museum-lightbox-body">
          <div class="hh-museum-lightbox-body-inner">
            <div>
              <h1 id="hh-museum-lightbox-title" class="hh-museum-lightbox-title">${escapeHtml(ex.name)}</h1>
              <div class="hh-museum-lightbox-archive">Holding Archive: ${escapeHtml(ex.archive)}</div>
              ${museumLinkHtml}
            </div>

            ${hunchComparisonHtml}

            <p class="hh-museum-lightbox-placard">${escapeHtml(ex.placard)}</p>

            ${
              ex.revealsWhatChroniclesMiss && ex.evidenceLimit
                ? `<div class="hh-museum-evidence-split">
                     <div class="hh-museum-evidence-box">
                       <strong>${escapeHtml(revealHeading)}</strong>
                       <p>${escapeHtml(ex.revealsWhatChroniclesMiss)}</p>
                     </div>
                     <div class="hh-museum-evidence-box limit">
                       <strong>${escapeHtml(limitHeading)}</strong>
                       <p>${escapeHtml(ex.evidenceLimit)}</p>
                     </div>
                   </div>
                   ${accreditationFooterHtml}`
                : `<div class="hh-museum-lightbox-significance">
                     <strong style="color:#fbbf24;">Why This Object Matters:</strong> ${escapeHtml(ex.whyItMatters)}
                   </div>
                   ${accreditationFooterHtml}`
            }
          </div>
        </div>
      </div>
    `;
  }

  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', 'open');
  }
  if (wasOpen && !dlg.contains(document.activeElement)) {
    dlg.focus({ preventScroll: true });
  }
}

export function showExhibitUnlockToast(newlyUnlocked = []) {
  if (typeof document === 'undefined' || !Array.isArray(newlyUnlocked) || newlyUnlocked.length === 0) return;
  const first = newlyUnlocked[0];
  if (!first || isMuseumExcludedUnit(first.unitId)) return;

  const existing = document.getElementById('hh-museum-unlock-toast');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.id = 'hh-museum-unlock-toast';
  el.className = 'no-print';
  el.style.cssText = [
    'position:fixed',
    'right:16px',
    'bottom:154px',
    'z-index:1000010',
    'background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%)',
    'border:1.5px solid #fbbf24',
    'color:#f8fafc',
    'padding:10px 13px',
    'border-radius:14px',
    'box-shadow:0 12px 32px rgba(2,6,23,0.58)',
    'display:flex',
    'align-items:center',
    'gap:10px',
    'max-width:340px',
    'transition:opacity 0.25s ease,transform 0.25s ease',
  ].join(';');

  const safeUnit = escapeHtml(first.unitId || '').replace(/'/g, "\\'");
  const safeId = escapeHtml(first.id || '').replace(/'/g, "\\'");

  el.innerHTML = `
    <img src="${escapeHtml(resolveExhibitImgUrl(first.image))}" alt="${escapeHtml(first.name)}" style="width:48px;height:36px;object-fit:cover;border-radius:7px;border:1px solid rgba(251,191,36,0.6);flex-shrink:0;" />
    <div style="min-width:0;flex:1;">
      <div style="font-size:0.68rem;font-weight:900;color:#fbbf24;text-transform:uppercase;letter-spacing:0.04em;">
        🏛️ Curated in ${escapeHtml(first.unitTitle || 'Unit')} Museum
      </div>
      <div style="font-size:0.84rem;font-weight:800;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
        ${escapeHtml(first.name)}${newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} more)` : ''}
      </div>
      <div style="display:flex;gap:10px;margin-top:4px;">
        <button type="button" onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', true);" style="border:none;background:none;color:#fde68a;font-size:0.72rem;font-weight:800;padding:0;cursor:pointer;text-decoration:underline;">
          Inspect Object &rarr;
        </button>
        <button type="button" onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: '${safeUnit}' });" style="border:none;background:none;color:#7dd3fc;font-size:0.72rem;font-weight:700;padding:0;cursor:pointer;">
          Open Archive
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 260);
    }
  }, 6800);
}

if (typeof window !== 'undefined') {
  if (!window.hhOpenMuseumCabinet) window.hhOpenMuseumCabinet = openMuseumCabinetModal;
  if (!window.hhOpenMuseumExhibit) window.hhOpenMuseumExhibit = openMuseumExhibitLightbox;
  window.hhGetGalleryCuratorStamps = getGalleryCuratorStamps;
  window.hhRecordGalleryCuratorStamp = recordGalleryCuratorStamp;
  if (!window.__hhMuseumGalleryStampListenerBound) {
    window.__hhMuseumGalleryStampListenerBound = true;
    window.addEventListener('hrh-gallery-stamp-earned', () => {
      refreshVisibleMuseumPills();
    });
  }
  window._hhStepMuseumExhibit = function (delta) {
    const current = getExhibitById(activeLightboxState.exhibitId);
    if (!current) return;
    const col = getUnitRelicCollection(current.unitId);
    if (!col || !Array.isArray(col.exhibits) || col.exhibits.length <= 1) return;
    const ordered = [...col.exhibits].sort((a, b) => a.tier - b.tier);
    const idx = ordered.findIndex((item) => item.id === current.id);
    if (idx === -1) return;
    const step = Number(delta) < 0 ? -1 : 1;
    const next = ordered[(idx + step + ordered.length) % ordered.length];
    if (!next) return;
    const unlockedIds = getUnlockedUnitExhibitIds();
    const nextIsCurated = unlockedIds.includes(next.id);
    const nextHasMystery = Array.isArray(next.mysteryClues) && next.mysteryClues.length > 0;
    const nextRevealed = whiteboardMysteryMode
      ? false
      : nextHasMystery
        ? Boolean(activeLightboxState.labelRevealed)
        : true;
    openMuseumExhibitLightbox(next.id, nextIsCurated, nextRevealed, { preservePhotoFocus: true });
  };
  window._hhToggleMuseumPhotoFocus = function () {
    const dlg = document.getElementById('hh-museum-exhibit-dialog');
    if (!dlg || !dlg.open || !activeLightboxState.exhibitId) return;
    activeLightboxState.photoFocus = !activeLightboxState.photoFocus;
    openMuseumExhibitLightbox(
      activeLightboxState.exhibitId,
      activeLightboxState.isCuratedHint,
      activeLightboxState.labelRevealed,
      { preservePhotoFocus: true },
    );
  };
  window._hhPickMuseumHypothesis = function (exhibitId, pickId) {
    const cleanId = String(exhibitId || '').trim();
    const cleanPick = String(pickId || '').trim().toLowerCase();
    if (!cleanId || !['a', 'b', 'c'].includes(cleanPick)) return;
    const state = loadUnitMuseumState();
    if (!state.hypothesisPicks) state.hypothesisPicks = {};
    state.hypothesisPicks[cleanId] = cleanPick;
    saveUnitMuseumState(state);
    openMuseumExhibitLightbox(
      cleanId,
      activeLightboxState.isCuratedHint,
      false,
      { preservePhotoFocus: true },
    );
  };
  window._hhOpenExhibitLesson = function (unitId, lessonIndex) {
    const dlg = document.getElementById('hh-museum-exhibit-dialog');
    if (dlg && dlg.open) dlg.close();
    const idx = Number(lessonIndex);
    if (!unitId || !Number.isInteger(idx) || idx < 0) return;
    if (typeof window.switchView === 'function') {
      Promise.resolve(window.switchView('lessons', unitId)).then(() => {
        setTimeout(() => {
          if (typeof window.renderLessonByIndex === 'function') {
            window.renderLessonByIndex(idx);
          }
        }, 60);
      });
    }
  };
  window._hhRevealMuseumExhibitLabel = function (exhibitId, isCuratedHint) {
    const state = loadUnitMuseumState();
    const cleanId = String(exhibitId || '').trim();
    if (cleanId) {
      const set = new Set(state.inspectedIds || []);
      set.add(cleanId);
      state.inspectedIds = Array.from(set);
      saveUnitMuseumState(state);
    }
    openMuseumExhibitLightbox(exhibitId, isCuratedHint, true, { preservePhotoFocus: true });
    refreshVisibleMuseumPills();
    if (document.getElementById('hh-museum-page-root')) {
      renderMuseumArchiveView(activeCabinetState.unitId, {
        externalIds: activeCabinetState.externalIds,
      });
    }
  };
  window._hhToggleMuseumMysteryMode = function () {
    whiteboardMysteryMode = !whiteboardMysteryMode;
    if (document.getElementById('hh-museum-page-root')) {
      renderMuseumArchiveView(activeCabinetState.unitId, {
        externalIds: activeCabinetState.externalIds,
      });
    } else {
      renderCabinetDialogContent();
    }
  };
  window._hhSaveMuseumDebateField = function (unitId, field, value, skipRerender = false) {
    const state = loadUnitMuseumState();
    if (!state.debates) state.debates = {};
    const cur = state.debates[unitId] || {
      claimAId: '',
      claimBId: '',
      synthesisOpen: false,
    };
    if (field === 'claimAId' || field === 'claimBId') {
      cur[field] = String(value || '').replace(/[^a-z0-9_]/gi, '').slice(0, 48);
    }
    state.debates[unitId] = cur;
    saveUnitMuseumState(state);
    if (!skipRerender && document.getElementById('hh-museum-page-root')) {
      renderMuseumArchiveView(activeCabinetState.unitId, {
        externalIds: activeCabinetState.externalIds,
      });
    }
  };
  window._hhToggleMuseumSynthesis = function (unitId) {
    const state = loadUnitMuseumState();
    if (!state.debates) state.debates = {};
    const cur = state.debates[unitId] || {
      claimAId: '',
      claimBId: '',
      synthesisOpen: false,
    };
    cur.synthesisOpen = !cur.synthesisOpen;
    state.debates[unitId] = cur;
    saveUnitMuseumState(state);
    if (cur.synthesisOpen && cur.claimAId && cur.claimBId) {
      accreditSynthesisExhibitIfEligible(unitId);
    }
    if (document.getElementById('hh-museum-page-root')) {
      renderMuseumArchiveView(activeCabinetState.unitId, {
        externalIds: activeCabinetState.externalIds,
      });
    }
  };
  window._hhSwitchCabinetUnit = function (unitId) {
    const nextUnit = unitId || 'ALL';
    if (!activeCabinetState.externalIds && typeof window.switchView === 'function') {
      window.switchView('museum', nextUnit);
      return;
    }
    if (document.getElementById('hh-museum-page-root')) {
      renderMuseumArchiveView(nextUnit, { externalIds: activeCabinetState.externalIds });
      return;
    }
    activeCabinetState.unitId = nextUnit;
    renderCabinetDialogContent();
  };
  window._hhToggleMuseumTeacherPreview = function () {
    if (!isStaffModeDomActive()) return;
    teacherPreviewAllExhibits = !teacherPreviewAllExhibits;
    if (document.getElementById('hh-museum-page-root')) {
      renderMuseumArchiveView(activeCabinetState.unitId, {
        externalIds: activeCabinetState.externalIds,
      });
    } else {
      renderCabinetDialogContent();
    }
    if (typeof window.rfbRerenderIfOpen === 'function') {
      window.rfbRerenderIfOpen();
    }
  };
}
