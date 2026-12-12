/**
 * Unit Museum Exhibition Archive Engine & Placard Lightbox
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - Per-unit 6-object archival museum cabinets (`hh_unit_museum_v1`).
 * - Open-View Gallery: all 6 exhibits are open to inspect anytime on-device.
 * - Completing Solo Blitz or Unit/Lesson Quizzes earns local "Curated" stamps.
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
  const fallback = { byUnit: {}, cloudIds: [], notes: {}, debates: {}, inspectedIds: [] };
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
    const notes = {};
    if (raw.notes && typeof raw.notes === 'object') {
      for (const [exId, val] of Object.entries(raw.notes)) {
        const cleanVal = String(val || '').slice(0, 280);
        if (cleanVal.trim()) notes[exId] = cleanVal;
      }
    }
    const debates = {};
    if (raw.debates && typeof raw.debates === 'object') {
      for (const [uId, dVal] of Object.entries(raw.debates)) {
        if (!dVal || typeof dVal !== 'object') continue;
        debates[uId] = {
          claimAId: String(dVal.claimAId || ''),
          claimBId: String(dVal.claimBId || ''),
          plaque: String(dVal.plaque || '').slice(0, 280),
          synthesisOpen: Boolean(dVal.synthesisOpen),
        };
      }
    }
    const inspectedIds = Array.isArray(raw.inspectedIds)
      ? Array.from(new Set(raw.inspectedIds.map((x) => String(x || '').trim()).filter(Boolean)))
      : [];
    return { byUnit, cloudIds, notes, debates, inspectedIds };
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

      return `
        <button
          type="button"
          class="hh-museum-card ${isCurated ? 'unlocked' : 'open-exhibit'}"
          onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit('${safeId}', ${isCurated ? 'true' : 'false'});"
        >
          <div class="hh-museum-thumb-wrap">
            <img src="${imgUrl}" alt="${escapeHtml(cardHeading)}" loading="lazy" decoding="async" />
            <span class="hh-museum-tier-corner">${mysteryHidden ? `Mystery ${ex.tier}/6` : `Exhibit ${ex.tier}`}</span>
            <span class="hh-museum-badge-corner ${isCurated ? 'unlocked' : 'open-exhibit'}">
              ${isCurated ? '✓ Curated' : isExamined ? '🔍 Inspected' : 'Open Exhibit'}
            </span>
          </div>
          <div class="hh-museum-card-body">
            <div class="hh-museum-card-date">${escapeHtml(cardDate)}</div>
            <div class="hh-museum-card-name">${escapeHtml(cardHeading)}</div>
            <div class="hh-museum-card-archive">${escapeHtml(cardArchive)}</div>
            <div class="hh-museum-card-foot">
              <span class="hh-museum-inspect-cue">${hasMystery ? 'Examine &amp; Flip Label &rarr;' : 'Inspect Object &amp; Placard &rarr;'}</span>
              ${
                !isCurated && !hasMystery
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
                  ? `${escapeHtml(col.keyStage)} &bull; ${escapeHtml(col.era)} &bull; Six unexpected physical finds—examine the clues like an archaeologist before flipping each label.`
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

      <div class="hh-museum-stats-strip">
        <div class="hh-museum-stat-item"><strong>${Math.max(0, Number(prog.stats.correctAnswered ?? prog.stats.cardsAnswered) || 0)}</strong><span>Correct Qs</span></div>
        <div class="hh-museum-stat-item"><strong>${prog.stats.bestAccuracy}%</strong><span>Best Accuracy</span></div>
        <div class="hh-museum-stat-item"><strong>${prog.stats.bestCombo}x</strong><span>Best Combo</span></div>
        <div class="hh-museum-stat-item"><strong>${prog.stats.runs}</strong><span>Unit Rounds</span></div>
      </div>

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
    plaque: '',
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
          <h4 id="hh-debate-heading-${escapeHtml(unitId)}" class="hh-museum-debate-title">${escapeHtml(deb.title)}</h4>
          <p class="hh-museum-debate-prompt">${escapeHtml(deb.prompt)}</p>
        </div>
        <button type="button" class="hh-museum-action-pill secondary no-print" onclick="window.print();">
          🖨️ Print My Mini-Exhibition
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

      <div class="hh-museum-plaque-wrap">
        <label for="hh-debate-plaque-${escapeHtml(unitId)}" class="hh-museum-field-lbl">
          My Exhibition Wall Plaque (optional &middot; stays on this device only):
        </label>
        <input
          id="hh-debate-plaque-${escapeHtml(unitId)}"
          type="text"
          maxlength="240"
          class="hh-museum-input"
          value="${escapeHtml(saved.plaque || '')}"
          placeholder="e.g. Putting the tally stick beside the spindle whorl shows royal tax collectors relied on ordinary villagers' work."
          oninput="window._hhSaveMuseumDebateField('${safeUid}', 'plaque', this.value, true);"
        />
      </div>

      <div class="hh-museum-debate-actions no-print">
        <button
          type="button"
          class="hh-museum-action-pill"
          onclick="window._hhToggleMuseumSynthesis('${safeUid}');"
        >
          ${saved.synthesisOpen ? 'Hide Historian’s Synthesis' : canCompare ? '🏛️ Compare with Historian’s Synthesis' : '🏛️ Preview Historian’s Synthesis'}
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

function buildMuseumArchiveMarkup(unitId = 'ALL', externalIds = null) {
  let cleanUnit = String(unitId || 'ALL').trim() || 'ALL';
  if (isKs2MuseumScopeActive('') && cleanUnit && cleanUnit !== 'ALL' && !isKs2UnitId(cleanUnit)) {
    cleanUnit = 'ALL';
  }
  const explicitScopeId = cleanUnit && cleanUnit !== 'ALL' ? cleanUnit : '';
  const scopedUnitIds = getScopedMuseumUnitIds({ explicitUnitId: explicitScopeId });
  let resolvedUnit =
    cleanUnit !== 'ALL' && getUnitRelicCollection(cleanUnit) && scopedUnitIds.includes(cleanUnit)
      ? cleanUnit
      : 'ALL';
  if (resolvedUnit === 'ALL' && scopedUnitIds.length === 1) {
    resolvedUnit = scopedUnitIds[0];
  }

  activeCabinetState = {
    unitId: resolvedUnit,
    externalIds: Array.isArray(externalIds) ? externalIds : null,
  };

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

    dlg.innerHTML = `
      <div class="hh-museum-lightbox-topbar">
        <div class="hh-museum-lightbox-topbar-meta">
          <span class="hh-museum-action-pill" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.unitTitle)}</span>
          <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 10px;font-size:0.72rem;">Exhibit ${ex.tier}/${totalInUnit}</span>
          ${ex.lessonLink ? `<span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.lessonLink)}</span>` : ''}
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
              <div class="hh-museum-lightbox-archive">Archaeologist’s Table &bull; Inspect the object before flipping the museum label</div>
            </div>

            <div class="hh-museum-clue-grid">${clueChipsHtml}</div>

            <div class="hh-museum-mystery-prompt">
              <strong>Archaeologist’s Question:</strong> ${escapeHtml(ex.mysteryPrompt)}
            </div>

            <div class="hh-museum-stw-row">
              <span><strong>See:</strong> Notice its shape, wear, or marks</span>
              <span><strong>Think:</strong> Who needed this and why?</span>
              <span><strong>Wonder:</strong> What might written chronicles miss?</span>
            </div>

            <div class="hh-museum-lightbox-mystery-cta">
              <button type="button" class="hh-museum-action-pill hh-museum-lightbox-flip-btn" onclick="window._hhRevealMuseumExhibitLabel('${safeId}', ${isCurated ? 'true' : 'false'});">
                🔍 Flip Museum Label &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    const tiers = getUnitRelicTiersForCollection(ex);
    const tierDef = tiers.find((t) => t.tier === ex.tier) || UNIT_RELIC_TIERS.find((t) => t.tier === ex.tier);
    const savedNote = museumState.notes?.[ex.id] || '';
    const mysteryReturnBtnHtml = hasMystery
      ? `<button type="button" class="hh-museum-action-pill secondary" onclick="window.hhOpenMuseumExhibit('${safeId}', ${isCurated ? 'true' : 'false'}, false, { preservePhotoFocus: true });">
           ↩ Mystery View
         </button>`
      : '';

    dlg.innerHTML = `
      <div class="hh-museum-lightbox-topbar">
        <div class="hh-museum-lightbox-topbar-meta">
          <span class="hh-museum-action-pill" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.unitTitle)}</span>
          <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${escapeHtml(ex.date)}</span>
          <span class="hh-museum-action-pill secondary" style="cursor:default;padding:3px 10px;font-size:0.72rem;">Exhibit ${ex.tier}/${totalInUnit}</span>
          <span class="hh-museum-action-pill ${isCurated ? '' : 'secondary'}" style="cursor:default;padding:3px 10px;font-size:0.72rem;">${isCurated ? '✓ Curated' : 'Open Exhibit'}</span>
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
            </div>

            <p class="hh-museum-lightbox-placard">${escapeHtml(ex.placard)}</p>

            ${
              ex.revealsWhatChroniclesMiss && ex.evidenceLimit
                ? `<div class="hh-museum-evidence-split">
                     <div class="hh-museum-evidence-box">
                       <strong>What Written Chronicles Miss</strong>
                       <p>${escapeHtml(ex.revealsWhatChroniclesMiss)}</p>
                     </div>
                     <div class="hh-museum-evidence-box limit">
                       <strong>What This Object Can’t Tell Us</strong>
                       <p>${escapeHtml(ex.evidenceLimit)}</p>
                     </div>
                   </div>
                   <div class="hh-museum-note-box">
                     <label for="hh-exhibit-note-${safeId}" class="hh-museum-field-lbl">My Curator’s Note (optional &middot; stays on this device only):</label>
                     <input
                       id="hh-exhibit-note-${safeId}"
                       type="text"
                       maxlength="240"
                       class="hh-museum-input"
                       value="${escapeHtml(savedNote)}"
                       placeholder="e.g. Shows how..."
                       oninput="window._hhSaveMuseumExhibitNote('${safeId}', this.value);"
                     />
                   </div>`
                : `<div class="hh-museum-lightbox-significance">
                     <strong style="color:#fbbf24;">Why This Object Matters:</strong> ${escapeHtml(ex.whyItMatters)}
                   </div>
                   ${
                     !isCurated
                       ? `<div class="hh-museum-lightbox-significance" style="border-color:rgba(148,163,184,0.32);background:rgba(30,41,59,0.65);color:#cbd5e1;">
                            <strong style="color:#e2e8f0;">Curated Stamp Milestone:</strong> ${escapeHtml(tierDef?.requirement || 'Complete retrieval rounds in this unit to stamp this exhibit as Curated on this device.')}
                          </div>`
                       : ''
                   }`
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
  window.hhOpenMuseumCabinet = openMuseumCabinetModal;
  window.hhOpenMuseumExhibit = openMuseumExhibitLightbox;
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
    if (document.getElementById('hh-museum-page-root')) {
      renderMuseumArchiveView(activeCabinetState.unitId, {
        externalIds: activeCabinetState.externalIds,
      });
    }
  };
  window._hhSaveMuseumExhibitNote = function (exhibitId, text) {
    const state = loadUnitMuseumState();
    const cleanId = String(exhibitId || '').trim();
    if (!cleanId) return;
    if (!state.notes) state.notes = {};
    const cleanText = String(text || '').slice(0, 280);
    if (cleanText.trim()) state.notes[cleanId] = cleanText;
    else delete state.notes[cleanId];
    saveUnitMuseumState(state);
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
      plaque: '',
      synthesisOpen: false,
    };
    if (field === 'claimAId' || field === 'claimBId') {
      cur[field] = String(value || '');
    } else if (field === 'plaque') {
      cur.plaque = String(value || '').slice(0, 240);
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
      plaque: '',
      synthesisOpen: false,
    };
    cur.synthesisOpen = !cur.synthesisOpen;
    state.debates[unitId] = cur;
    saveUnitMuseumState(state);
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
