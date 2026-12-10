/**
 * Unit Museum Exhibition Archive Engine & Placard Lightbox
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - Per-unit 6-object archival museum cabinets (`hh_unit_museum_v1`).
 * - Unlocked across BOTH Solo Blitz and Unit/Lesson Quizzes.
 * - Cross-device synced to Cloudflare KV (`relicIds` array on school board entries).
 * - Read-only Teacher Inspection Shelf for any scholar on School Rankings.
 */

import './museum_archive.css';
import { getAssetUrl } from './assets.js';
import { isKs2ActiveContext, isKs2UnitId } from '../utils/ks2_mode.js';
import {
  ALL_PILOT_UNIT_IDS,
  UNIT_RELIC_COLLECTIONS,
  UNIT_RELIC_TIERS,
  getAllExhibitIds,
  getExhibitById,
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
  const fallback = { byUnit: {}, cloudIds: [] };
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
    return { byUnit, cloudIds };
  } catch (_) {
    return fallback;
  }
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

/* ==========================================================================
   HTML RENDERERS — SINGLE UNIT CABINET & MULTI-UNIT SHELF
   ========================================================================== */

export function renderUnitMuseumGridHTML(
  unitId,
  { externalIds = null, showBackToBlitz = false, viewerCallsign = '', showAllUnitsBtn = true } = {},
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
    return renderMultiUnitMuseumShelfHTML({ externalIds, viewerCallsign, explicitUnitId: 'ks2_ww2' });
  }

  const prog = getUnitCabinetProgress(cleanUnit, externalIds);
  const col = prog.collection;
  const scoped = getScopedMuseumStats({ explicitUnitId: cleanUnit, externalIds });
  if (!col) {
    return `
      <div class="hh-museum-shell">
        <div class="hh-museum-header">
          <div>
            <h3 class="hh-museum-title">🏛️ Unit Museum Archive</h3>
            <p class="hh-museum-subtitle">This unit does not have a bespoke Museum Archive yet. Explore the active exhibition archives below.</p>
          </div>
        </div>
        ${renderMultiUnitMuseumShelfHTML({ externalIds, viewerCallsign, explicitUnitId: cleanUnit })}
      </div>
    `;
  }

  const isExternalView = Array.isArray(externalIds);
  const previewAllowed = isClassroomPreviewAllowed(isExternalView);
  const previewActive = isClassroomPreviewActive(isExternalView);
  const tiers = getUnitRelicTiersForCollection(col);
  const cardsHtml = col.exhibits
    .map((ex) => {
      const actuallyUnlocked = prog.unlockedSet.has(ex.id);
      const isUnlocked = actuallyUnlocked || previewActive;
      const tierDef = tiers.find((t) => t.tier === ex.tier);
      const pInfo = !isExternalView && tierDef ? tierDef.progress(prog.stats) : null;
      const pct = pInfo && pInfo.target > 0 ? Math.min(100, Math.round((pInfo.current / pInfo.target) * 100)) : 0;
      const imgUrl = escapeHtml(resolveExhibitImgUrl(ex.image));
      const safeId = escapeHtml(ex.id).replace(/'/g, "\\'");

      return `
        <button
          type="button"
          class="hh-museum-card ${isUnlocked ? 'unlocked' : 'locked'}"
          onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', ${isUnlocked ? 'true' : 'false'});"
        >
          <div class="hh-museum-thumb-wrap">
            <img src="${imgUrl}" alt="${escapeHtml(ex.name)}" loading="lazy" decoding="async" />
            <span class="hh-museum-tier-corner">Exhibit ${ex.tier}</span>
            <span class="hh-museum-badge-corner ${isUnlocked ? 'unlocked' : 'locked'}">
              ${actuallyUnlocked ? '✓ Collected' : previewActive ? '👁️ Preview' : '🔒 Locked'}
            </span>
          </div>
          <div class="hh-museum-card-body">
            <div class="hh-museum-card-date">${escapeHtml(ex.date)}</div>
            <div class="hh-museum-card-name">${escapeHtml(ex.name)}</div>
            <div class="hh-museum-card-archive">${escapeHtml(ex.archive)}</div>
            <div class="hh-museum-card-foot">
              ${
                isUnlocked
                  ? `<span class="hh-museum-inspect-cue">Inspect Object &amp; Placard &rarr;</span>`
                  : `<div class="hh-museum-req-text">${escapeHtml(tierDef?.requirement || '')}</div>
                     ${
                       pInfo
                         ? `<div class="hh-museum-prog-track"><div class="hh-museum-prog-fill" style="width:${pct}%;"></div></div>
                            <div class="hh-museum-prog-label">${escapeHtml(pInfo.label)}</div>`
                         : ''
                     }`
              }
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  return `
    <div class="hh-museum-shell">
      <div class="hh-museum-header">
        <div>
          <h3 class="hh-museum-title">🏛️ ${escapeHtml(col.title)} — Exhibition Archive (${prog.unlockedCount}/${prog.total})</h3>
          <p class="hh-museum-subtitle">
            ${
              col.keyStage === 'KS2'
                ? `KS2 &bull; ${escapeHtml(col.era)} &bull; Complete Quick Recall or Quizzes to unlock all 6 real museum objects in order.`
                : `${escapeHtml(col.keyStage)} &bull; ${escapeHtml(col.era)} &bull; Complete Solo Blitz or Unit Quizzes to unlock all 6 authentic archival objects in order.`
            }
          </p>
        </div>
        <div class="hh-museum-header-actions">
          ${
            previewAllowed
              ? `<button type="button" class="hh-museum-action-pill ${previewActive ? 'is-preview-active' : 'secondary'}" onclick="window._hhToggleMuseumTeacherPreview && window._hhToggleMuseumTeacherPreview();">
                  ${previewActive ? '👁️ Exit Classroom Preview' : '👁️ Classroom Preview (Show All 6)'}
                </button>`
              : ''
          }
          ${
            showAllUnitsBtn && scoped.unitIds.length > 1
              ? `<button type="button" class="hh-museum-action-pill secondary" onclick="window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: 'ALL' });">
                  All Units (${scoped.unlockedCount}/${scoped.totalCount})
                </button>`
              : ''
          }
          ${
            showBackToBlitz
              ? `<button type="button" class="hh-museum-action-pill" onclick="window.rfbSwitchSubTab && window.rfbSwitchSubTab('play');">
                  <i class="fa-solid fa-play"></i> Back to Blitz
                </button>`
              : ''
          }
        </div>
      </div>

      ${
        previewActive
          ? `<div class="hh-museum-preview-banner">
              <span><strong>👁️ Classroom Preview Active</strong> — all 6 exhibits are open for whiteboard discussion. Pupil progress is not modified.</span>
            </div>`
          : ''
      }

      ${
        viewerCallsign
          ? `<div class="hh-museum-scholar-banner">
              <span><strong>Scholar Archive Inspection:</strong> ${escapeHtml(viewerCallsign)}</span>
              <span><strong>${prog.unlockedCount}/${prog.total}</strong> exhibits collected in this unit</span>
            </div>`
          : `<div class="hh-museum-stats-strip">
              <div class="hh-museum-stat-item"><strong>${Math.max(0, Number(prog.stats.correctAnswered ?? prog.stats.cardsAnswered) || 0)}</strong><span>Correct Qs</span></div>
              <div class="hh-museum-stat-item"><strong>${prog.stats.bestAccuracy}%</strong><span>Best Accuracy</span></div>
              <div class="hh-museum-stat-item"><strong>${prog.stats.bestCombo}x</strong><span>Best Combo</span></div>
              <div class="hh-museum-stat-item"><strong>${prog.stats.runs}</strong><span>Unit Rounds</span></div>
            </div>`
      }

      <div class="hh-museum-grid">${cardsHtml}</div>
    </div>
  `;
}

export function renderMultiUnitMuseumShelfHTML({ externalIds = null, viewerCallsign = '', explicitUnitId = '' } = {}) {
  const scoped = getScopedMuseumStats({ explicitUnitId, externalIds });
  const totalPossible = scoped.totalCount;
  const totalUnlocked = scoped.unlockedCount;

  const previewActive = isClassroomPreviewActive(Boolean(externalIds));
  const cardsHtml = scoped.unitIds.map((uid) => {
    const prog = getUnitCabinetProgress(uid, externalIds);
    const col = prog.collection;
    const pct = prog.total > 0 ? Math.round((prog.unlockedCount / prog.total) * 100) : 0;
    const safeUid = escapeHtml(uid).replace(/'/g, "\\'");

    const thumbsHtml = col.exhibits
      .map((ex) => {
        const actuallyUnlocked = prog.unlockedSet.has(ex.id);
        const unlocked = actuallyUnlocked || previewActive;
        const safeId = escapeHtml(ex.id).replace(/'/g, "\\'");
        return `
          <button
            type="button"
            class="hh-museum-mini-slot ${unlocked ? 'unlocked' : 'locked'}"
            title="${escapeHtml(ex.name)} (${unlocked ? 'Click to inspect' : 'Locked'})"
            onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', ${unlocked ? 'true' : 'false'});"
          >
            <img src="${escapeHtml(resolveExhibitImgUrl(ex.image))}" alt="${escapeHtml(ex.name)}" loading="lazy" />
            ${unlocked ? '' : '<span class="hh-museum-mini-lock">🔒</span>'}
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
              <strong>${prog.unlockedCount}/${prog.total}</strong> archival objects collected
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
            🏛️ ${viewerCallsign ? `${escapeHtml(viewerCallsign)} — Museum Archive` : 'My Whole-Year Museum Archive'} (${totalUnlocked}/${totalPossible})
          </h3>
          <p class="hh-museum-subtitle">
            ${
              viewerCallsign
                ? 'Unit-by-unit retrieval progress across active museum collections. Click any unlocked object to inspect its historical placard.'
                : 'Your collected museum exhibits persist across the full academic year. Click any unit gallery or unlocked object below.'
            }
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
  callsign: '',
  externalIds: null,
};

function ensureDialog(id, cls) {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById(id);
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = id;
    dlg.className = cls;
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
    document.body.appendChild(dlg);
  }
  return dlg;
}

function renderCabinetDialogContent() {
  const dlg = document.getElementById('hh-museum-cabinet-dialog');
  if (!dlg) return;

  const explicitScopeId = activeCabinetState.unitId && activeCabinetState.unitId !== 'ALL' ? activeCabinetState.unitId : '';
  const scopedUnitIds = getScopedMuseumUnitIds({ explicitUnitId: explicitScopeId });
  if (activeCabinetState.unitId !== 'ALL' && !scopedUnitIds.includes(activeCabinetState.unitId)) {
    activeCabinetState.unitId = scopedUnitIds.length === 1 ? scopedUnitIds[0] : 'ALL';
  }
  if (activeCabinetState.unitId === 'ALL' && scopedUnitIds.length === 1) {
    activeCabinetState.unitId = scopedUnitIds[0];
  }

  const tabsList = [
    ...(scopedUnitIds.length > 1 ? [{ id: 'ALL', label: 'All Units' }] : []),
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
    activeCabinetState.unitId === 'ALL' || !getUnitRelicCollection(activeCabinetState.unitId)
      ? renderMultiUnitMuseumShelfHTML({
          externalIds: activeCabinetState.externalIds,
          viewerCallsign: activeCabinetState.callsign,
          explicitUnitId: explicitScopeId,
        })
      : renderUnitMuseumGridHTML(activeCabinetState.unitId, {
          externalIds: activeCabinetState.externalIds,
          viewerCallsign: activeCabinetState.callsign,
          showAllUnitsBtn: false,
        });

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

export function openMuseumCabinetModal({ unitId = '', callsign = '', externalIds = null } = {}) {
  if (typeof document === 'undefined') return;
  let cleanUnit = String(unitId || '').trim();
  if (isMuseumExcludedUnit(cleanUnit) && !externalIds) return;
  if (isKs2MuseumScopeActive('') && cleanUnit && cleanUnit !== 'ALL' && !isKs2UnitId(cleanUnit)) {
    cleanUnit = 'ALL';
  }
  const scopedUnitIds = getScopedMuseumUnitIds({
    explicitUnitId: cleanUnit && cleanUnit !== 'ALL' ? cleanUnit : '',
  });
  let resolvedUnit = cleanUnit && getUnitRelicCollection(cleanUnit) && scopedUnitIds.includes(cleanUnit) ? cleanUnit : 'ALL';
  if (resolvedUnit === 'ALL' && scopedUnitIds.length === 1) {
    resolvedUnit = scopedUnitIds[0];
  }

  activeCabinetState = {
    unitId: resolvedUnit,
    callsign: String(callsign || '').trim(),
    externalIds: Array.isArray(externalIds) ? externalIds : null,
  };

  const dlg = ensureDialog('hh-museum-cabinet-dialog', 'hh-museum-dialog');
  if (!dlg) return;
  renderCabinetDialogContent();
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', 'open');
  }
}

export function openMuseumExhibitLightbox(exhibitId, isUnlocked = true) {
  if (typeof document === 'undefined') return;
  const ex = getExhibitById(exhibitId);
  if (!ex) return;
  if (isKs2MuseumScopeActive('') && !isKs2UnitId(ex.unitId)) return;

  const dlg = ensureDialog('hh-museum-exhibit-dialog', 'hh-museum-lightbox-dialog');
  if (!dlg) return;

  const effectiveUnlocked = Boolean(
    isUnlocked || isClassroomPreviewActive(Boolean(activeCabinetState.externalIds)),
  );
  const tiers = getUnitRelicTiersForCollection(ex);
  const tierDef = tiers.find((t) => t.tier === ex.tier) || UNIT_RELIC_TIERS.find((t) => t.tier === ex.tier);
  const imgUrl = escapeHtml(resolveExhibitImgUrl(ex.image));

  dlg.innerHTML = `
    <div class="hh-museum-lightbox-plate">
      <img src="${imgUrl}" alt="${escapeHtml(ex.name)}" style="${effectiveUnlocked ? '' : 'filter:grayscale(1) brightness(0.45);'}" />
    </div>
    <div class="hh-museum-lightbox-body">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <span class="hh-museum-action-pill" style="cursor:default;padding:3px 9px;font-size:0.68rem;">${escapeHtml(ex.unitTitle)}</span>
            <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 9px;font-size:0.68rem;">${escapeHtml(ex.date)}</span>
            <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 9px;font-size:0.68rem;">Exhibit ${ex.tier}/6</span>
          </div>
          <h3 style="margin:0;font-size:1.25rem;font-weight:900;color:#ffffff;">${escapeHtml(ex.name)}</h3>
          <div style="font-size:0.78rem;color:#94a3b8;margin-top:3px;">Holding Archive: ${escapeHtml(ex.archive)}</div>
        </div>
        <button type="button" class="hh-museum-action-pill secondary" onclick="document.getElementById('hh-museum-exhibit-dialog')?.close();">
          <i class="fa-solid fa-xmark"></i> Close
        </button>
      </div>

      ${
        effectiveUnlocked
          ? `<p class="hh-museum-lightbox-placard">${escapeHtml(ex.placard)}</p>
             <div class="hh-museum-lightbox-significance">
               <strong style="color:#fbbf24;">Why This Object Matters:</strong> ${escapeHtml(ex.whyItMatters)}
             </div>`
          : `<div class="hh-museum-lightbox-significance" style="margin-top:14px;border-color:rgba(148,163,184,0.35);background:rgba(30,41,59,0.72);color:#e2e8f0;">
               <strong>🔒 Locked Exhibit:</strong> ${escapeHtml(tierDef?.requirement || 'Complete retrieval rounds in this unit to unlock the full archival placard.')}
             </div>`
      }
    </div>
  `;

  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', 'open');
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
        🏛️ Added to ${escapeHtml(first.unitTitle || 'Unit')} Museum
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
  window.hhOpenMuseumCabinet = openMuseumCabinetModal;
  window.hhOpenMuseumExhibit = openMuseumExhibitLightbox;
  window._hhSwitchCabinetUnit = function (unitId) {
    activeCabinetState.unitId = unitId || 'ALL';
    renderCabinetDialogContent();
  };
  window._hhToggleMuseumTeacherPreview = function () {
    if (!isStaffModeDomActive()) return;
    teacherPreviewAllExhibits = !teacherPreviewAllExhibits;
    renderCabinetDialogContent();
    if (typeof window.rfbRerenderIfOpen === 'function') {
      window.rfbRerenderIfOpen();
    }
  };
}
