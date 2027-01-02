/**
 * Lightweight Museum State, Progress & Field-Find Helpers (`src/engine/museum_state_lite.js`)
 *
 * Pure localStorage + per-unit runtime slice implementation so Lesson views,
 * Home, Mobile Gamification, Do Now, Rapid Blitz, Quiz Zone, and XP Tracker
 * never statically bundle `museum_archive.js` or the 840 KB `unit_relics*.js` files.
 */

import { getAssetUrl } from './assets.js';
import { isKs2ActiveContext, isKs2UnitId } from '../utils/ks2_mode.js';
import { isKs1PortalSession } from '../utils/ks1_mode.js';
import {
  isVisitableUkInstitution,
  resolveMuseumInstitution,
} from '../data/museum_institutions.js';
import { MUSEUM_UNIT_EXHIBIT_IDS } from '../data/museum_v2/unit_exhibit_ids.js';
import {
  getLessonMuseumExhibitSync,
  getUnitRelicCollectionSync,
  isMuseumExcludedUnit,
} from '../data/unit_runtime_loader.js';

const MUSEUM_STORAGE_KEY = 'hh_unit_museum_v1';
const LEGACY_BLITZ_RELICS_KEY = 'hh_blitz_relics_v1';

const ALL_PILOT_UNIT_IDS_LITE = Object.keys(MUSEUM_UNIT_EXHIBIT_IDS);
const ALL_UNIT_EXHIBIT_SET_LITE = new Set();
for (const ids of Object.values(MUSEUM_UNIT_EXHIBIT_IDS)) {
  if (Array.isArray(ids)) {
    for (const id of ids) ALL_UNIT_EXHIBIT_SET_LITE.add(id);
  }
}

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

const getCorrect = (stats) => Math.max(0, Number(stats?.correctAnswered ?? stats?.cardsAnswered) || 0);

function buildSequentialTierChecks({ t1Correct, t2Correct, t3Correct, t4Correct, t5Correct, t6Correct }) {
  return [
    {
      tier: 1,
      check: (stats) =>
        ((Number(stats?.runs) || 0) >= 1 && (Number(stats?.bestAccuracy) || 0) >= 60) ||
        getCorrect(stats) >= t1Correct,
    },
    { tier: 2, check: (stats) => getCorrect(stats) >= t2Correct },
    { tier: 3, check: (stats) => getCorrect(stats) >= t3Correct && (Number(stats?.bestAccuracy) || 0) >= 75 },
    { tier: 4, check: (stats) => getCorrect(stats) >= t4Correct && (Number(stats?.runs) || 0) >= 3 },
    { tier: 5, check: (stats) => getCorrect(stats) >= t5Correct && (Number(stats?.bestAccuracy) || 0) >= 80 },
    { tier: 6, check: (stats) => getCorrect(stats) >= t6Correct && (Number(stats?.runs) || 0) >= 5 },
  ];
}

const STD_TIERS_LITE = buildSequentialTierChecks({
  t1Correct: 8,
  t2Correct: 20,
  t3Correct: 35,
  t4Correct: 55,
  t5Correct: 75,
  t6Correct: 100,
});

const KS2_TIERS_LITE = buildSequentialTierChecks({
  t1Correct: 5,
  t2Correct: 12,
  t3Correct: 22,
  t4Correct: 35,
  t5Correct: 50,
  t6Correct: 65,
});

function isStaffModeDomActive() {
  return typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('staff-mode-active'));
}

export function isKs2MuseumScopeActive(explicitUnitId = '') {
  if (isStaffModeDomActive()) return false;
  const clean = String(explicitUnitId || '').trim();
  return Boolean((clean && isKs2UnitId(clean)) || isKs2ActiveContext(clean));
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

export function saveUnitMuseumState(stateObj) {
  try {
    localStorage.setItem(MUSEUM_STORAGE_KEY, JSON.stringify(stateObj));
  } catch (_) {}
}

export function getUnlockedUnitExhibitIds() {
  const st = loadUnitMuseumState();
  const set = new Set();
  for (const id of st.cloudIds || []) {
    if (ALL_UNIT_EXHIBIT_SET_LITE.has(id)) set.add(id);
  }
  for (const unitSt of Object.values(st.byUnit || {})) {
    for (const id of unitSt.unlockedIds || []) {
      if (ALL_UNIT_EXHIBIT_SET_LITE.has(id)) set.add(id);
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
  const st = loadUnitMuseumState();
  const set = new Set();
  for (const id of getUnlockedUnitExhibitIds()) set.add(id);
  for (const id of st.cloudIds || []) {
    if (/^[a-z0-9_]{3,36}$/.test(id)) set.add(id);
  }
  for (const id of getLegacyRelicIds()) set.add(id);
  return Array.from(set).slice(0, 240);
}

export function getScopedMuseumUnitIds({ explicitUnitId = '' } = {}) {
  if (isKs2MuseumScopeActive(explicitUnitId)) {
    return ALL_PILOT_UNIT_IDS_LITE.filter((uid) => isKs2UnitId(uid));
  }
  if (isStaffModeDomActive()) {
    return ALL_PILOT_UNIT_IDS_LITE.slice();
  }
  return ALL_PILOT_UNIT_IDS_LITE.filter((uid) => !isKs2UnitId(uid));
}

export function getScopedMuseumStats({ explicitUnitId = '', externalIds = null } = {}) {
  const unitIds = getScopedMuseumUnitIds({ explicitUnitId });
  const allowedExhibitIds = new Set();
  for (const uid of unitIds) {
    const ids = MUSEUM_UNIT_EXHIBIT_IDS[uid];
    if (!Array.isArray(ids)) continue;
    for (const id of ids) allowedExhibitIds.add(id);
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

export function getUnitCabinetProgress(unitId, externalIds = null) {
  const collection = getUnitRelicCollectionSync(unitId);
  if (!collection) {
    const fallbackIds = MUSEUM_UNIT_EXHIBIT_IDS[String(unitId || '').trim()];
    if (!Array.isArray(fallbackIds) || fallbackIds.length === 0) {
      return {
        collection: null,
        unlockedSet: new Set(),
        unlockedCount: 0,
        total: 0,
        stats: createEmptyUnitProgress(),
      };
    }
    const idSet = new Set(fallbackIds);
    const st = loadUnitMuseumState();
    const unitStats = st.byUnit[unitId] || createEmptyUnitProgress();
    const unlockedSet = new Set();
    const list = Array.isArray(externalIds)
      ? externalIds
      : [...(unitStats.unlockedIds || []), ...(st.cloudIds || [])];
    for (const id of list) {
      if (idSet.has(id)) unlockedSet.add(id);
    }
    return {
      collection: null,
      unlockedSet,
      unlockedCount: unlockedSet.size,
      total: fallbackIds.length,
      stats: Array.isArray(externalIds) ? null : unitStats,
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

  const st = loadUnitMuseumState();
  const unitStats = st.byUnit[collection.unitId] || createEmptyUnitProgress();
  const unlockedSet = new Set();
  for (const id of unitStats.unlockedIds || []) {
    if (collection.exhibits.some((e) => e.id === id)) unlockedSet.add(id);
  }
  for (const id of st.cloudIds || []) {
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

export function renderLessonMuseumFieldFindHTML(unitId, lessonIndex) {
  const ex = getLessonMuseumExhibitSync(unitId, lessonIndex);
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
            <img src="${imgUrl}" alt="${escapeHtml(ex.name)}" loading="lazy" fetchpriority="low" decoding="async" />
          </div>
          <div class="hh-lesson-fieldfind-copy">
            <div class="hh-lesson-fieldfind-eyebrow">
              <span>🏛️ From the Museum${eyebrowDate}</span>
              <span class="hh-lesson-fieldfind-status is-examined">${escapeHtml(metaPill)}</span>
            </div>
            <div class="hh-lesson-fieldfind-title">${escapeHtml(ex.name)}</div>
            ${
              isUkVisit && !isKs1Locked
                ? `<div class="hh-lesson-fieldfind-visit" style="margin-top:3px;font-size:0.78rem;color:#a7f3d0;line-height:1.3;">See it for real: <strong>${escapeHtml(inst.name)}</strong> (${escapeHtml(inst.location)})</div>`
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
      ? '✓ Field Examined'
      : 'Unidentified';
  const statusClass = isCurated ? 'is-curated' : isExamined ? 'is-examined' : '';

  return `
    <div
      class="hh-lesson-fieldfind-slot no-print ${statusClass}"
      data-museum-unit="${escapeHtml(unitId)}"
      data-museum-lesson-index="${Number(lessonIndex)}"
    >
      <div class="hh-lesson-fieldfind-left">
        <div class="hh-lesson-fieldfind-thumb">
          <img src="${imgUrl}" alt="${escapeHtml(displayTitle)}" loading="lazy" fetchpriority="low" decoding="async" />
        </div>
        <div class="hh-lesson-fieldfind-copy">
          <div class="hh-lesson-fieldfind-eyebrow">
            <span>🏛️ Archaeologist's Field Find</span>
            <span class="hh-lesson-fieldfind-status ${statusClass}">${statusLabel}</span>
          </div>
          <div class="hh-lesson-fieldfind-title">${escapeHtml(displayTitle)}</div>
        </div>
      </div>
      <div class="hh-lesson-fieldfind-actions">
        <button
          type="button"
          class="hh-museum-action-pill"
          onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit({ exhibitId: '${safeId}', unitId: '${safeUnit}' });"
        >
          ${showRealName ? 'Inspect Plaque &rarr;' : 'Inspect Object &rarr;'}
        </button>
        <button
          type="button"
          class="hh-museum-action-pill secondary"
          onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: '${safeUnit}' });"
        >
          Cabinet (${prog.unlockedCount}/${prog.total})
        </button>
      </div>
    </div>
  `;
}

export function refreshVisibleMuseumPills() {
  if (typeof document === 'undefined') return;
  const doNowPills = document.querySelectorAll('.hh-donow-museum-pill-count[data-museum-unit]');
  for (const el of doNowPills) {
    const uid = el.getAttribute('data-museum-unit') || '';
    const prog = getUnitCabinetProgress(uid);
    if (prog.total > 0) {
      el.textContent = `${prog.unlockedCount}/${prog.total}`;
    }
  }
  const liveCountPills = document.querySelectorAll('.hh-museum-live-count[data-museum-unit]');
  for (const el of liveCountPills) {
    const uid = el.getAttribute('data-museum-unit') || '';
    const prog = getUnitCabinetProgress(uid);
    if (prog.total > 0) {
      const fmt = el.getAttribute('data-museum-format') === 'parens';
      el.textContent = fmt ? `(${prog.unlockedCount}/${prog.total})` : `${prog.unlockedCount}/${prog.total}`;
    }
  }
  const topEl = document.getElementById('rfb-top-relic-count');
  if (topEl) {
    const uid = topEl.getAttribute('data-museum-unit') || window.currentDoNowUnitMeta?.unitId || window.currentUnitId || '';
    const prog = getUnitCabinetProgress(uid);
    if (prog.total > 0) {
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
  const collection = getUnitRelicCollectionSync(cleanUnit);
  if (!cleanUnit || isMuseumExcludedUnit(cleanUnit) || !collection) {
    return {
      newlyUnlocked: [],
      unitUnlockedCount: 0,
      unitTotal: 0,
      allSyncedIds: getAllSyncedRelicIds(),
    };
  }

  const st = loadUnitMuseumState();
  const stats = st.byUnit[cleanUnit] || createEmptyUnitProgress();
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

  const existingSet = new Set([...(stats.unlockedIds || []), ...(st.cloudIds || [])]);
  const newlyUnlocked = [];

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

  const hasLessonLinkedSystem = collection.exhibits.some((ex) => typeof ex.lessonIndex === 'number');
  if (!hasLessonLinkedSystem || !Number.isInteger(parsedLessonIdx)) {
    const tiers = String(collection.keyStage || '').toUpperCase() === 'KS2' ? KS2_TIERS_LITE : STD_TIERS_LITE;
    const orderedExhibits = [...collection.exhibits].sort((a, b) => a.tier - b.tier);

    for (const ex of orderedExhibits) {
      if (existingSet.has(ex.id)) continue;
      const tierDef = tiers.find((t) => t.tier === ex.tier);
      if (tierDef && tierDef.check(stats)) {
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

  st.byUnit[cleanUnit] = stats;
  saveUnitMuseumState(st);
  refreshVisibleMuseumPills();

  return {
    newlyUnlocked,
    unitUnlockedCount: collection.exhibits.filter((e) => existingSet.has(e.id)).length,
    unitTotal: collection.exhibits.length,
    allSyncedIds: getAllSyncedRelicIds(),
  };
}

export function showExhibitUnlockToast(unlockedList) {
  if (!Array.isArray(unlockedList) || unlockedList.length === 0) return;
  import('./museum_archive.js')
    .then((mod) => {
      if (typeof mod.showExhibitUnlockToast === 'function') {
        mod.showExhibitUnlockToast(unlockedList);
      }
    })
    .catch(() => {});
}
