/**
 * Universal Revision Arcade Hub (7 Core Curriculum Games + 3 Illustrated Visual Showcases)
 * Works across 100% of KS2, KS3, and GCSE units using dynamically extracted curriculum pools
 * plus custom interactive SVG/Canvas roleplay simulations.
 */

import './arcade/arcade_styles.css';
import { state } from './state.js';
import { appStore } from './engine/store.js';
import { ensureUnitLoaded } from './storage.js';
import { buildArcadePools } from './arcade/arcade_data_adapter.js';
import {
  arcadeAudio,
  awardArcadeRoundXp,
  getArcadePersonalBest,
  getUnitArcadeTotalScore,
} from './arcade/arcade_audio.js';
import { mountKeywordTetris } from './arcade/games/keyword_tetris.js';
import { mountTimelineBlitz } from './arcade/games/timeline_blitz.js';
import { mountConnectionsWall } from './arcade/games/connections_wall.js';
import { mountRedactedDossier } from './arcade/games/redacted_dossier.js';
import { mountBossSprint } from './arcade/games/boss_sprint.js';
import { mountArchiveDetective } from './arcade/games/archive_detective.js';
import { mountFactOrFallacy } from './arcade/games/fact_or_fallacy.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import {
  isUnitAllowedForSchool,
  isGamesHubEnabledForSchool,
  isArcadeGameAllowedForSchool,
  isEscapeRoomsEnabledForSchool,
} from './engine/school_config.js';
import { isKs2ActiveContext } from './utils/ks2_mode.js';
import { stopAllEscapeCinemaVoices } from './interactive_labs/escape_room_brand.js';
import {
  ARCADE_COURSE_DIRECTORY,
  COURSE_LOOKUP,
  readPinnedCourseIds,
  getUnitHubTelemetry,
} from './arcade/arcade_learning_hub.js';
import {
  ESCAPE_ROOMS_CATALOG,
  getEscapeRoomById,
  getEscapeRoomCleanPath,
} from './data/escape_rooms_catalog.js';
import { copyEscapeRoomShareLink } from './escape_rooms_gallery.js';
import { getAssetUrl } from './engine/assets.js';

function getCourseDisplayTitle(id) {
  const fromCatalog = COURSE_LOOKUP.get(id);
  if (fromCatalog) return fromCatalog.title;
  const dbEntry = state.db?.[id] || (typeof window !== 'undefined' ? window.db?.[id] : null);
  const rawTitle = dbEntry?.data?.title || dbEntry?.title || id;
  return String(rawTitle);
}

function resolveHydratedUnitData(targetUnitId) {
  const dbEntry =
    state.db?.[targetUnitId] || (typeof window !== 'undefined' ? window.db?.[targetUnitId] : null);
  if (dbEntry?._isIndexStub === true) return null;

  const fromGetter =
    typeof window !== 'undefined' && typeof window.getUnitData === 'function'
      ? window.getUnitData(targetUnitId)
      : null;
  if (fromGetter && !fromGetter._isIndexStub && Array.isArray(fromGetter.lessons)) {
    return fromGetter;
  }

  const candidate = dbEntry ? dbEntry.data || dbEntry : null;
  if (candidate && !candidate._isIndexStub && Array.isArray(candidate.lessons)) {
    return candidate;
  }

  if (
    state.selectedUnitId === targetUnitId &&
    state.activeUnitData &&
    !state.activeUnitData._isIndexStub &&
    Array.isArray(state.activeUnitData.lessons)
  ) {
    return state.activeUnitData;
  }

  if (
    appStore?.state?.selectedUnitId === targetUnitId &&
    appStore?.state?.activeUnitData &&
    !appStore.state.activeUnitData._isIndexStub &&
    Array.isArray(appStore.state.activeUnitData.lessons)
  ) {
    return appStore.state.activeUnitData;
  }

  return null;
}

function wrapMountResultCleanup(rawResult, stageEl) {
  let cancelled = false;
  let resolvedFn = typeof rawResult === 'function' ? rawResult : null;

  if (rawResult && typeof rawResult.then === 'function') {
    rawResult
      .then((fn) => {
        if (typeof fn === 'function') {
          if (cancelled || (stageEl && !stageEl.isConnected)) {
            try {
              fn();
            } catch (_) {}
          } else {
            resolvedFn = fn;
          }
        }
      })
      .catch(() => {});
  }

  return () => {
    cancelled = true;
    if (typeof resolvedFn === 'function') {
      const fn = resolvedFn;
      resolvedFn = null;
      try {
        fn();
      } catch (_) {}
    }
  };
}

function lazyShowcaseMount(loader) {
  return (stageEl, pools, ctx) => {
    let cancelled = false;
    let innerCleanup = null;
    if (stageEl) {
      stageEl.innerHTML = `<div style="padding:36px;text-align:center;color:#94a3b8;font-weight:700;">Loading interactive adventure...</div>`;
    }
    loader()
      .then((mountFn) => {
        if (cancelled || !stageEl?.isConnected) return;
        const raw = mountFn(stageEl, pools, ctx);
        const wrapped = wrapMountResultCleanup(raw, stageEl);
        if (cancelled || !stageEl?.isConnected) {
          wrapped();
        } else {
          innerCleanup = wrapped;
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (typeof innerCleanup === 'function') {
        const fn = innerCleanup;
        innerCleanup = null;
        try {
          fn();
        } catch (_) {}
      }
    };
  };
}

const SHOWCASE_MOUNTS = {
  cme_courtyard: lazyShowcaseMount(() =>
    import('./arcade/games/cme_courtyard/index.js').then((m) => m.mountCmeCourtyard),
  ),
  quacks: lazyShowcaseMount(() =>
    import('./arcade/games/quacks_and_cures.js').then((m) => m.mountQuacksAndCures),
  ),
  weimar_desk: lazyShowcaseMount(() =>
    import('./arcade/games/weimar_crisis_desk.js').then((m) => m.mountWeimarCrisisDesk),
  ),
  domesday_stubitone: lazyShowcaseMount(() =>
    import('./interactive_labs/domesday_stubitone.js').then((m) => m.mountDomesdayStubitone),
  ),
  ww2_homefront: lazyShowcaseMount(() =>
    import('./interactive_labs/ww2_homefront.js').then((m) => m.mountWw2HomeFront),
  ),
  elizabeth_mary_escape: lazyShowcaseMount(() =>
    import('./interactive_labs/elizabeth_mary_escape.js').then((m) => m.mountElizabethMaryEscape),
  ),
  american_west_gold_rush: lazyShowcaseMount(() =>
    import('./interactive_labs/american_west_gold_rush.js').then((m) => m.mountAmericanWestGoldRush),
  ),
  ks2_must_farm_lab: lazyShowcaseMount(() =>
    import('./interactive_labs/ks2_must_farm_lab.js').then((m) => m.mountKs2MustFarmLab),
  ),
  ks2_vindolanda_lab: lazyShowcaseMount(() =>
    import('./interactive_labs/ks2_vindolanda_lab.js').then((m) => m.mountKs2VindolandaLab),
  ),
  ks2_tutankhamun_lab: lazyShowcaseMount(() =>
    import('./interactive_labs/ks2_tutankhamun_lab.js').then((m) => m.mountKs2TutankhamunLab),
  ),
};

const VISUAL_SHOWCASES = ESCAPE_ROOMS_CATALOG.map((item) => ({
  ...item,
  mount: SHOWCASE_MOUNTS[item.id],
})).filter((item) => typeof item.mount === 'function');

const ARCADE_GAMES_CATALOG = [
  {
    id: 'siege',
    emoji: '🏰',
    title: 'Siege Defense',
    subtitle: 'Endless Tower Defense • Campaign Draft & House Cup',
    skillTag: '⚔️ Endless Strategy & Recall',
    accent: '#22c55e',
    desc: 'Build Ballistas, Frost Spires, Bombards & Tesla Coils against endless, ever-harder waves. Draft new units mid-run and review your Top 5 missed facts at the end.',
    countFn: (p) => `${p.sprintPool.length} Questions`,
    mount: lazyShowcaseMount(() =>
      import('./arcade/games/siege_defense.js').then((m) => m.mountSiegeDefense),
    ),
  },
  {
    id: 'tetris',
    emoji: '🧱',
    title: 'Keyword Stack',
    subtitle: 'Vocabulary Lock & Drop',
    skillTag: '🧱 Key Vocabulary',
    accent: '#10b981',
    desc: 'Steer falling keywords into the glowing Lock Zone, shred distractors, and detonate Gold Bombs to clear rubble.',
    countFn: (p) => `${p.tetrisPool.length} Blocks`,
    mount: mountKeywordTetris,
  },
  {
    id: 'timeline',
    emoji: '⏳',
    title: 'Timeline Blitz',
    subtitle: 'Before / Between / After',
    skillTag: '⏳ Chronology',
    accent: '#38bdf8',
    desc: 'Slot undated historical turning points into your growing chronological chain before the fuse runs out.',
    countFn: (p) => `${p.timelinePool.length} Years`,
    mount: mountTimelineBlitz,
  },
  {
    id: 'connections',
    emoji: '🧩',
    title: 'Connections Wall',
    subtitle: '4×4 Historical Grid',
    skillTag: '🧩 Thematic Links',
    accent: '#a855f7',
    desc: 'Spot the 4 hidden groups of 4 connected specification concepts across spaced unit enquiries.',
    countFn: (p) => `${p.connectionsBoards.length} Walls`,
    mount: mountConnectionsWall,
  },
  {
    id: 'redacted',
    emoji: '🕵️',
    title: 'Redacted!',
    subtitle: 'Classified SPaG Cracker',
    skillTag: '✍️ Key Term Spelling',
    accent: '#f59e0b',
    desc: 'Declassify censored specification terms letter-by-letter to lock in razor-sharp exam spelling.',
    countFn: (p) => `${p.redactedPool.length} Dossiers`,
    mount: mountRedactedDossier,
  },
  {
    id: 'sprint',
    emoji: '⚡',
    title: '60s Boss Sprint',
    subtitle: 'Beat the Examiner',
    skillTag: '⚡ Rapid Recall',
    accent: '#3b82f6',
    desc: '60-second rapid retrieval race. Every 3-streak adds +4s bonus time; review your Top 5 missed stems afterwards.',
    countFn: (p) => `${p.sprintPool.length} Stems`,
    mount: mountBossSprint,
  },
  {
    id: 'detective',
    emoji: '🔍',
    title: 'Archive Detective',
    subtitle: 'Zoom & Identify',
    skillTag: '🔍 Visual Sources',
    accent: '#eab308',
    desc: 'Starts zoomed 4× into an authentic archival plate or cartoon. Identify it before zooming out for max points!',
    countFn: (p) => `${p.detectivePool.length} Plates`,
    mount: mountArchiveDetective,
  },
  {
    id: 'myth',
    emoji: '⚖️',
    title: 'Fact or Fallacy',
    subtitle: 'Historical Mythbuster',
    skillTag: '⚖️ Fact vs. Myth',
    accent: '#ef4444',
    desc: 'Rapid ← FALLACY or → FACT judgement cards that splice real quiz distractors into sneaky specification traps.',
    countFn: (p) => `${p.mythPool.length} Claims`,
    mount: mountFactOrFallacy,
  },
];

const ALL_MOUNTABLE_GAMES = [...VISUAL_SHOWCASES, ...ARCADE_GAMES_CATALOG];

function getArcadeGameMeta(g, isKs2 = false) {
  if (!isKs2 || !g) return g;
  if (g.id === 'redacted') {
    return {
      ...g,
      title: 'Secret Word Detective',
      subtitle: 'Crack the Mystery Word',
      desc: 'Vowels and the first letter are already shown! Guess the missing letters to crack the history word.',
      countFn: (p) => `${p.redactedPool.length} Words`,
    };
  }
  if (g.id === 'sprint') {
    return {
      ...g,
      title: '90s Clock Challenge',
      subtitle: 'Beat the Clock!',
      desc: '90-second quiz challenge! Every 3 right in a row adds +5s bonus time.',
      countFn: (p) => `${p.sprintPool.length} Questions`,
    };
  }
  if (g.id === 'myth') {
    return {
      ...g,
      title: 'True or Trick?',
      subtitle: 'Spot the Sneaky Trick',
      desc: 'Swipe or tap TRUE or TRICK on real history facts and sneaky distractors!',
      countFn: (p) => `${p.mythPool.length} Cards`,
    };
  }
  if (g.id === 'connections') {
    return {
      ...g,
      subtitle: '4×4 Topic Match',
      desc: 'Spot the 4 hidden groups of 4 connected history clues across this topic.',
    };
  }
  if (g.id === 'tetris') {
    return {
      ...g,
      desc: 'Steer matching history keywords into the glowing Lock Zone and clear distractors!',
    };
  }
  if (g.id === 'detective') {
    return {
      ...g,
      desc: 'Starts zoomed 4× into a real historical picture. Spot what it shows before zooming out!',
    };
  }
  return g;
}

let activeGameCleanup = null;
let arcadeRenderToken = 0;
let observedArcadeShellEl = null;
let observedArcadeStageEl = null;
let arcadeDisconnectObserver = null;
let arcadeRouteListenersBound = false;
let isInternalArcadeMutating = false;

function cleanupActiveGame() {
  if (typeof activeGameCleanup === 'function') {
    const fn = activeGameCleanup;
    activeGameCleanup = null;
    try {
      fn();
    } catch (e) {}
  }
  stopAllEscapeCinemaVoices();
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
}

export function cleanupArcadeZone() {
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.remove('hh-arcade-playing');
  }
  if (typeof window !== 'undefined') {
    window.__hhExitArcadeGameToLobby = null;
  }
  observedArcadeShellEl = null;
  observedArcadeStageEl = null;
  cleanupActiveGame();
  if (arcadeDisconnectObserver) {
    arcadeDisconnectObserver.disconnect();
    arcadeDisconnectObserver = null;
  }
}

function bindArcadeDisconnectGuards(container, shellEl, stageEl) {
  observedArcadeShellEl = shellEl || null;
  observedArcadeStageEl = stageEl || null;

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    if (!arcadeDisconnectObserver) {
      arcadeDisconnectObserver = new MutationObserver(() => {
        if (isInternalArcadeMutating) return;
        const shellGone = observedArcadeShellEl && !observedArcadeShellEl.isConnected;
        const stageGone = observedArcadeStageEl && !observedArcadeStageEl.isConnected;
        if (shellGone || stageGone) {
          cleanupArcadeZone();
        }
      });
      if (container) {
        arcadeDisconnectObserver.observe(container, { childList: true });
      }
      if (document.body && container !== document.body) {
        arcadeDisconnectObserver.observe(document.body, { childList: true });
      }
    }
  }

  if (typeof window !== 'undefined' && !arcadeRouteListenersBound) {
    arcadeRouteListenersBound = true;
    const checkRouteDisconnect = () => {
      if (isInternalArcadeMutating) return;
      const shellGone = observedArcadeShellEl && !observedArcadeShellEl.isConnected;
      const stageGone = observedArcadeStageEl && !observedArcadeStageEl.isConnected;
      const params = new URLSearchParams(window.location.search);
      const leftArcadeRoute = params.get('view') && params.get('view') !== 'arcade';
      if (shellGone || stageGone || (leftArcadeRoute && activeGameCleanup && !document.querySelector('.arcade-shell'))) {
        cleanupArcadeZone();
      }
    };
    window.addEventListener('popstate', checkRouteDisconnect);
    window.addEventListener('hashchange', checkRouteDisconnect);
  }
}

if (typeof window !== 'undefined') {
  window.cleanupArcadeZone = cleanupArcadeZone;
}

export async function renderArcadeView(options = {}) {
  const myToken = ++arcadeRenderToken;
  cleanupArcadeZone();

  const container = document.getElementById('main-content');
  if (!container) return;

  let unitId =
    options.unitId ||
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    appStore?.state?.selectedUnitId ||
    'edexcel_medicine';

  let unitData = resolveHydratedUnitData(unitId);
  const isColdOrStub =
    !unitData ||
    !state.db?.[unitId] ||
    state.db?.[unitId]?._isIndexStub === true ||
    unitData._isIndexStub === true;

  if (isColdOrStub) {
    container.innerHTML = `
      <div class="arcade-shell">
        <div class="arcade-hydration-skeleton" role="status" aria-live="polite">
          <div class="arcade-skel-header"></div>
          <div class="arcade-skel-grid">
            <div class="arcade-skel-card"></div>
            <div class="arcade-skel-card"></div>
            <div class="arcade-skel-card"></div>
          </div>
          <div class="arcade-skel-label">
            <i class="fa-solid fa-gamepad"></i> Loading Revision Arcade decks...
          </div>
        </div>
      </div>
    `;
    const hydrated = await ensureUnitLoaded(unitId);
    if (myToken !== arcadeRenderToken || !container.isConnected) return;
    unitData = hydrated || resolveHydratedUnitData(unitId) || {};
  }

  if (unitData && Array.isArray(unitData.lessons)) {
    state.selectedUnitId = unitId;
    state.activeUnitData = unitData;
    if (typeof window !== 'undefined') {
      window.currentUnitId = unitId;
      window.currentUnitData = unitData;
    }
  }

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isKs2Context =
    String(unitId).toLowerCase().startsWith('ks2_') ||
    Boolean(unitData?.is_ks2 || unitData?.keyStage === 'KS2');

  let currentScope =
    options.lessonScope !== undefined
      ? String(options.lessonScope)
      : options.lessonIndex !== undefined && options.lessonIndex !== null
        ? `upto_${options.lessonIndex}`
        : urlParams?.get('arcadeLesson') ?? 'all';

  let currentGameId = options.game || urlParams?.get('game') || 'lobby';
  if (currentGameId !== 'lobby' && !ALL_MOUNTABLE_GAMES.some((g) => g.id === currentGameId)) {
    currentGameId = 'lobby';
  }
  const initialEscapeDef = getEscapeRoomById(currentGameId);
  if (initialEscapeDef && !isEscapeRoomsEnabledForSchool()) {
    container.innerHTML = `
      <div style="max-width:560px;margin:48px auto;padding:28px 24px;background:#ffffff;border:1.5px solid #e2e8f0;border-radius:16px;text-align:center;box-shadow:0 10px 28px rgba(15,23,42,0.06);">
        <div style="width:52px;height:52px;border-radius:14px;background:#fef3c7;color:#d97706;display:inline-flex;align-items:center;justify-content:center;font-size:1.35rem;margin-bottom:12px;">
          <i class="fa-solid fa-key"></i>
        </div>
        <h2 style="margin:0 0 8px 0;font-family:'Playfair Display',serif;font-size:1.35rem;color:#0f172a;">Escape Rooms Paused for Your School</h2>
        <p style="margin:0 0 18px 0;font-size:0.9rem;color:#475569;line-height:1.5;">
          Your school has turned off Escape Rooms &amp; Missions for now. Head back to your History lessons.
        </p>
        <button type="button" onclick="window.switchView && window.switchView('dashboard')" style="padding:10px 18px;font-size:0.88rem;font-weight:700;background:#0f172a;color:#ffffff;border:none;border-radius:9px;cursor:pointer;">
          Back to Dashboard
        </button>
      </div>
    `;
    return;
  }
  if (!initialEscapeDef && !isGamesHubEnabledForSchool()) {
    container.innerHTML = `
      <div style="max-width:560px;margin:48px auto;padding:28px 24px;background:#ffffff;border:1.5px solid #e2e8f0;border-radius:16px;text-align:center;box-shadow:0 10px 28px rgba(15,23,42,0.06);">
        <div style="width:52px;height:52px;border-radius:14px;background:#e0f2fe;color:#0284c7;display:inline-flex;align-items:center;justify-content:center;font-size:1.35rem;margin-bottom:12px;">
          <i class="fa-solid fa-gamepad"></i>
        </div>
        <h2 style="margin:0 0 8px 0;font-family:'Playfair Display',serif;font-size:1.35rem;color:#0f172a;">Games Hub Paused for Your School</h2>
        <p style="margin:0 0 18px 0;font-size:0.9rem;color:#475569;line-height:1.5;">
          The Games Hub is currently turned off for your school. Your lessons, audio, primary sources, and quizzes are ready on the Dashboard.
        </p>
        <button type="button" onclick="window.switchView && window.switchView('dashboard')" style="padding:10px 18px;font-size:0.88rem;font-weight:700;background:#0f172a;color:#ffffff;border:none;border-radius:9px;cursor:pointer;">
          Back to Dashboard
        </button>
      </div>
    `;
    return;
  }
  if (!initialEscapeDef && currentGameId !== 'lobby' && !isArcadeGameAllowedForSchool(currentGameId)) {
    currentGameId = 'lobby';
  }

  function buildCourseSwitcherHtml() {
    const enforceKs2Fence = Boolean(isKs2Context || isKs2ActiveContext(unitId, unitData));
    const rawPinnedIds = readPinnedCourseIds().filter((id) => isUnitAllowedForSchool(id));
    const pinnedIds = enforceKs2Fence
      ? rawPinnedIds.filter((id) => String(id).toLowerCase().startsWith('ks2_'))
      : rawPinnedIds;
    const pinnedSet = new Set(pinnedIds);

    let optionsMarkup = '';
    if (pinnedIds.length > 0) {
      const pinnedWithCurrent = pinnedSet.has(unitId) ? pinnedIds : [unitId, ...pinnedIds];
      optionsMarkup += `<optgroup label="📌 My Pinned Courses">`;
      pinnedWithCurrent.forEach((id) => {
        optionsMarkup += `<option value="${id}" ${id === unitId ? 'selected' : ''}>${getCourseDisplayTitle(id)}</option>`;
      });
      optionsMarkup += `</optgroup>`;
    }

    const visibleGroups = enforceKs2Fence ? ['KS2'] : ['GCSE', 'KS3', 'KS2'];
    visibleGroups.forEach((grp) => {
      const items = ARCADE_COURSE_DIRECTORY.filter(
        (c) =>
          isUnitAllowedForSchool(c.id) &&
          c.group === grp &&
          !(pinnedIds.length > 0 && (pinnedSet.has(c.id) || c.id === unitId)),
      );
      if (items.length > 0) {
        optionsMarkup += `<optgroup label="${grp === 'KS2' && enforceKs2Fence ? 'Primary History Topics' : `${grp} Courses`}">`;
        items.forEach((c) => {
          optionsMarkup += `<option value="${c.id}" ${c.id === unitId ? 'selected' : ''}>${c.title}</option>`;
        });
        optionsMarkup += `</optgroup>`;
      }
    });

    if (
      !COURSE_LOOKUP.has(unitId) &&
      !(pinnedIds.length > 0 && pinnedSet.has(unitId))
    ) {
      optionsMarkup = `<option value="${unitId}" selected>${getCourseDisplayTitle(unitId)}</option>${optionsMarkup}`;
    }

    return `
      <div class="arcade-course-row">
        <label for="arcade-course-select" class="arcade-course-lbl">
          <i class="fa-solid fa-layer-group"></i> Unit:
        </label>
        <select id="arcade-course-select" class="arcade-course-select" aria-label="Switch Games Hub Unit">
          ${optionsMarkup}
        </select>
      </div>
    `;
  }

  function renderShell() {
    isInternalArcadeMutating = true;
    cleanupActiveGame();

    const isPlayingGame = currentGameId !== 'lobby';
    if (isPlayingGame) {
      document.body?.classList.add('hh-arcade-playing');
      if (typeof window !== 'undefined') {
        window.__hhExitArcadeGameToLobby = () => {
          currentGameId = 'lobby';
          arcadeAudio.move();
          syncArcadeUrl();
          renderShell();
        };
      }
    } else {
      document.body?.classList.remove('hh-arcade-playing');
      if (typeof window !== 'undefined') {
        window.__hhExitArcadeGameToLobby = null;
      }
    }

    const pools = buildArcadePools(unitData, unitId, currentScope);
    const totalUnitPts = getUnitArcadeTotalScore(unitId);
    const featuredShowcase = isEscapeRoomsEnabledForSchool()
      ? VISUAL_SHOWCASES.find(
          (s) =>
            s.featuredUnits.includes(unitId) &&
            s.featuredUnits.some((u) => isUnitAllowedForSchool(u)),
        )
      : null;
    const activeGameDef = ALL_MOUNTABLE_GAMES.find((g) => g.id === currentGameId) || null;

    const returnLabel =
      typeof window !== 'undefined' && typeof window.getReturnOriginLabel === 'function'
        ? window.getReturnOriginLabel(unitId, 'Unit Overview')
        : 'Unit Overview';

    const scopeOptionsHtml = [
      `<option value="all" ${currentScope === 'all' ? 'selected' : ''}>📚 ${isKs2Context ? `Full Topic (${pools.lessonsList.length} Enquiries)` : `Full Unit Syllabus (${pools.lessonsList.length} Enquiries)`}</option>`,
      `<optgroup label="📈 Cumulative (Enquiries 1 → Current — Recommended)">`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="upto_${l.index}" ${String(currentScope) === `upto_${l.index}` ? 'selected' : ''}>Up to Enquiry ${l.index + 1} (Lessons 1–${l.index + 1}): ${l.title}</option>`,
      ),
      `</optgroup>`,
      `<optgroup label="🎯 Single Enquiry Only">`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="${l.index}" ${String(currentScope) === String(l.index) ? 'selected' : ''}>Only Enquiry ${l.index + 1}: ${l.title}</option>`,
      ),
      `</optgroup>`,
    ].join('');

    const compactScopeOptionsHtml = [
      `<option value="all" ${currentScope === 'all' ? 'selected' : ''}>Full ${isKs2Context ? 'Topic' : 'Unit'} (${pools.lessonsList.length})</option>`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="upto_${l.index}" ${String(currentScope) === `upto_${l.index}` ? 'selected' : ''}>Enq 1–${l.index + 1}: ${l.title}</option>`,
      ),
    ].join('');

    const isGraphicNovelMode = currentGameId === 'cme_courtyard';
    const activeEscapeMeta = getEscapeRoomById(currentGameId);
    const activeDisplayMeta = activeGameDef ? getArcadeGameMeta(activeGameDef, isKs2Context) : null;
    const shortGameTitle = activeDisplayMeta ? activeDisplayMeta.title.split(':')[0] : 'Games Hub';

    container.innerHTML = `
      <div class="arcade-shell ${isPlayingGame ? 'is-game-active' : 'is-lobby-active'}">
        ${
          isPlayingGame && activeGameDef
            ? `
          <!-- Sleek 44px Mobile Game Bar (< 933px only; Desktop keeps full Topbar + Switcher) -->
          <div class="arcade-mobile-gamebar" role="toolbar" aria-label="Active Game Controls">
            <button type="button" class="arcade-mgb-back" id="arcade-mobile-lobby-btn" aria-label="${activeEscapeMeta ? 'Back to Escape Rooms' : 'Back to Games Hub'}">
              <i class="fa-solid fa-arrow-left"></i>
              <span>${activeEscapeMeta ? 'Missions' : 'Games'}</span>
            </button>
            <div class="arcade-mgb-title" title="${activeGameDef.title}">
              <span>${activeGameDef.emoji}</span>
              <span class="arcade-mgb-title-text">${shortGameTitle}</span>
            </div>
            ${
              activeEscapeMeta
                ? `
              <button type="button" class="arcade-mgb-sfx" id="arcade-mobile-share-btn" aria-label="Copy Share Link" title="Copy Share Link" style="width:auto;padding:0 9px;gap:5px;color:#fde047;border-color:rgba(250,204,21,0.45);">
                <i class="fa-solid fa-share-nodes"></i><span style="font-size:0.74rem;font-weight:800;">Share</span>
              </button>
            `
                : `
              <select id="arcade-mobile-scope-select" class="arcade-mgb-scope" aria-label="Select Lesson Scope">
                ${compactScopeOptionsHtml}
              </select>
              <button type="button" class="arcade-mgb-sfx" id="arcade-mobile-sound-btn" aria-label="Toggle Sound Effects" title="Toggle Arcade Sound Effects">
                <i class="fa-solid ${arcadeAudio.enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" style="color:${arcadeAudio.enabled ? '#34d399' : '#94a3b8'};"></i>
              </button>
            `
            }
          </div>
        `
            : ''
        }

        <!-- Top Control Masthead -->
        <div class="arcade-topbar" style="${isGraphicNovelMode ? 'padding:8px 14px;margin-bottom:8px;' : ''}">
          <div class="arcade-brand">
            <div class="arcade-brand-icon" style="${isGraphicNovelMode ? 'width:34px;height:34px;font-size:1rem;' : ''}"><i class="fa-solid ${activeEscapeMeta ? 'fa-key' : 'fa-gamepad'}"></i></div>
            <div>
              <h1 style="${isGraphicNovelMode ? 'font-size:1.05rem;' : ''}">${activeEscapeMeta ? activeEscapeMeta.shortTitle : isKs2Context ? 'History Games Hub' : 'Revision Games Hub'}</h1>
              ${
                activeEscapeMeta
                  ? `<p style="font-size:0.74rem;">The History Revision Hub &bull; ${activeEscapeMeta.boardTags.join(' • ')}</p>`
                  : `<p>${pools.unitTitle} &bull; ${isKs2Context ? 'Topic' : 'Unit'} Points: <strong style="color:#fde047;">${totalUnitPts.toLocaleString()}</strong></p>`
              }
            </div>
          </div>

          ${!isPlayingGame ? buildCourseSwitcherHtml() : ''}

          <div class="arcade-controls-cluster">
            ${
              activeEscapeMeta
                ? `
              <button type="button" class="arcade-pill-btn" id="arcade-share-mission-btn" style="border-color:rgba(250,204,21,0.5);color:#fde047;" title="Copy direct link to share this mission with pupils or colleagues">
                <i class="fa-solid fa-share-nodes"></i>
                <span>Share Link</span>
              </button>
              <button type="button" class="arcade-pill-btn" id="arcade-all-missions-btn">
                <i class="fa-solid fa-key" style="color:#fbbf24;"></i>
                <span>All Escape Rooms</span>
              </button>
            `
                : `
              <select id="arcade-scope-select" class="arcade-scope-select" aria-label="Select Lesson Scope">
                ${scopeOptionsHtml}
              </select>

              <button type="button" class="arcade-pill-btn" id="arcade-sound-btn" title="Toggle Arcade Sound Effects">
                <i class="fa-solid ${arcadeAudio.enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" style="color:${arcadeAudio.enabled ? '#34d399' : '#94a3b8'};"></i>
                <span>${arcadeAudio.enabled ? 'SFX On' : 'Muted'}</span>
              </button>
            `
            }

            <button type="button" class="arcade-pill-btn" id="arcade-return-btn">
              <i class="fa-solid fa-arrow-left" style="color:#38bdf8;"></i>
              <span>${returnLabel}</span>
            </button>
          </div>
        </div>

        ${
          !(isPlayingGame && activeEscapeMeta)
            ? `
        <!-- Wrapped 1-Click Game Switcher Strip (Zero Horizontal Scrollbar) -->
        <div class="arcade-switcher-strip" role="tablist" aria-label="Arcade Games">
          <button type="button" class="arcade-tab-chip ${currentGameId === 'lobby' ? 'active' : ''}" data-game="lobby">
            <i class="fa-solid fa-grip"></i> Games Hub
          </button>
          ${
            featuredShowcase
              ? `
            <button type="button" class="arcade-tab-chip ${currentGameId === featuredShowcase.id ? 'active' : ''}" data-game="${featuredShowcase.id}" style="${currentGameId !== featuredShowcase.id ? `border-color:${featuredShowcase.accent};color:#fde047;` : ''}">
              <span>${featuredShowcase.emoji}</span> ${featuredShowcase.title.split(':')[0]}
            </button>
          `
              : ''
          }
          ${ARCADE_GAMES_CATALOG.filter((rawG) => isArcadeGameAllowedForSchool(rawG.id)).map((rawG) => {
            const g = getArcadeGameMeta(rawG, isKs2Context);
            return `
              <button type="button" class="arcade-tab-chip ${currentGameId === g.id ? 'active' : ''}" data-game="${g.id}">
                <span>${g.emoji}</span> ${g.title}
              </button>
            `;
          }).join('')}
        </div>
        `
            : ''
        }

        <!-- Dynamic Viewport -->
        <div id="arcade-main-viewport"></div>
      </div>
    `;

    const handleScopeChange = (val) => {
      currentScope = val;
      syncArcadeUrl();
      renderShell();
    };

    container.querySelector('#arcade-scope-select')?.addEventListener('change', (e) => {
      handleScopeChange(e.target.value);
    });
    container.querySelector('#arcade-mobile-scope-select')?.addEventListener('change', (e) => {
      handleScopeChange(e.target.value);
    });

    container.querySelector('#arcade-course-select')?.addEventListener('change', (e) => {
      const nextUnitId = e.target.value;
      if (!nextUnitId || nextUnitId === unitId) return;
      arcadeAudio.move();
      renderArcadeView({
        unitId: nextUnitId,
        lessonScope: 'all',
        game: 'lobby',
        fromGlobal: Boolean(options?.fromGlobal),
      });
    });

    container.querySelector('#arcade-mobile-lobby-btn')?.addEventListener('click', () => {
      if (activeEscapeMeta && typeof window.switchView === 'function') {
        cleanupArcadeZone();
        window.switchView('escape-rooms');
        return;
      }
      currentGameId = 'lobby';
      arcadeAudio.move();
      syncArcadeUrl();
      renderShell();
    });

    container.querySelector('#arcade-share-mission-btn')?.addEventListener('click', (e) => {
      if (activeEscapeMeta) copyEscapeRoomShareLink(activeEscapeMeta, unitId, e.currentTarget);
    });
    container.querySelector('#arcade-mobile-share-btn')?.addEventListener('click', (e) => {
      if (activeEscapeMeta) copyEscapeRoomShareLink(activeEscapeMeta, unitId, e.currentTarget);
    });
    container.querySelector('#arcade-all-missions-btn')?.addEventListener('click', () => {
      cleanupArcadeZone();
      window.switchView?.('escape-rooms');
    });

    const syncSoundButtons = (enabled) => {
      const deskBtn = container.querySelector('#arcade-sound-btn');
      if (deskBtn) {
        deskBtn.innerHTML = `
          <i class="fa-solid ${enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" style="color:${enabled ? '#34d399' : '#94a3b8'};"></i>
          <span>${enabled ? 'SFX On' : 'Muted'}</span>
        `;
      }
      const mobBtn = container.querySelector('#arcade-mobile-sound-btn');
      if (mobBtn) {
        mobBtn.innerHTML = `<i class="fa-solid ${enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" style="color:${enabled ? '#34d399' : '#94a3b8'};"></i>`;
      }
    };

    container.querySelector('#arcade-sound-btn')?.addEventListener('click', () => {
      syncSoundButtons(arcadeAudio.toggle());
    });
    container.querySelector('#arcade-mobile-sound-btn')?.addEventListener('click', () => {
      syncSoundButtons(arcadeAudio.toggle());
    });

    container.querySelector('#arcade-return-btn')?.addEventListener('click', () => {
      cleanupArcadeZone();
      if (typeof window.returnToSavedOrigin === 'function') {
        window.returnToSavedOrigin(unitId);
      } else if (typeof window.switchView === 'function') {
        window.switchView('lessons', unitId);
      }
    });

    container.querySelectorAll('.arcade-tab-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        currentGameId = chip.dataset.game;
        syncArcadeUrl();
        renderShell();
      });
    });

    const shellEl = container.querySelector('.arcade-shell');
    const viewport = container.querySelector('#arcade-main-viewport');
    let mountedStageEl = null;

    if (currentGameId === 'lobby') {
      renderLobbyGrid(viewport, pools, featuredShowcase);
    } else {
      const gameDef = ALL_MOUNTABLE_GAMES.find((g) => g.id === currentGameId);
      if (gameDef && viewport) {
        viewport.innerHTML = `<div class="arcade-stage-panel" id="arcade-active-stage"></div>`;
        const stageEl = viewport.querySelector('#arcade-active-stage');
        mountedStageEl = stageEl;
        const rawCleanup = gameDef.mount(stageEl, pools, {
          unitId,
          unitData,
          scope: currentScope,
          onRoundComplete: () => {
            awardArcadeRoundXp(unitId);
          },
        });
        activeGameCleanup = wrapMountResultCleanup(rawCleanup, stageEl);
      }
    }

    isInternalArcadeMutating = false;
    bindArcadeDisconnectGuards(container, shellEl, mountedStageEl);
  }

  function renderLobbyGrid(viewport, pools, featuredShowcase) {
    if (!viewport) return;

    const siegeDef = isArcadeGameAllowedForSchool('siege')
      ? ARCADE_GAMES_CATALOG.find((g) => g.id === 'siege')
      : null;
    const siegeGame = siegeDef ? getArcadeGameMeta(siegeDef, isKs2Context) : null;
    const coreGames = ARCADE_GAMES_CATALOG.filter(
      (g) => g.id !== 'siege' && isArcadeGameAllowedForSchool(g.id),
    );
    const telemetry = getUnitHubTelemetry(unitId, pools);
    const siegeBest = getArcadePersonalBest(unitId, 'siege', currentScope);

    const telemetryBarHtml = `
      <div class="arcade-telemetry-strip">
        <div class="arcade-telemetry-pill">
          <span class="lbl">Question Bank</span>
          <strong>${telemetry.totalQuestions} Stems</strong>
        </div>
        <div class="arcade-telemetry-pill">
          <span class="lbl">Mastered</span>
          <strong style="color:#34d399;">${telemetry.masteredCount} / ${telemetry.totalQuestions}</strong>
        </div>
        <div class="arcade-telemetry-pill">
          <span class="lbl">Active Weak Spots</span>
          <strong style="color:${telemetry.weakSpots.length > 0 ? '#fbbf24' : '#34d399'};">${telemetry.weakSpots.length}</strong>
        </div>
        ${
          telemetry.weakestLesson
            ? `
          <button type="button" class="arcade-telemetry-pill is-focus-action" id="arcade-focus-lesson-btn" data-lesson-idx="${telemetry.weakestLesson.lessonIdx}" title="Jump to this lesson to review weak spots">
            <span class="lbl">⚡ Focus Lesson</span>
            <strong>L${telemetry.weakestLesson.lessonIdx + 1}: ${telemetry.weakestLesson.title} →</strong>
          </button>
        `
            : `
          <div class="arcade-telemetry-pill">
            <span class="lbl">Recall Status</span>
            <strong style="color:#38bdf8;">All Lessons Clear</strong>
          </div>
        `
        }
      </div>
    `;

    const siegeFlagshipHtml = siegeGame
      ? `
        <div class="arcade-game-card arcade-flagship-card is-siege" data-launch="${siegeGame.id}" style="--card-accent:${siegeGame.accent};">
          <div class="arcade-flagship-top">
            <div class="arcade-flagship-identity">
              <div class="arcade-card-emoji is-lg">${siegeGame.emoji}</div>
              <div>
                <span class="arcade-flagship-badge">∞ ENDLESS CAMPAIGN • HOUSE CUP</span>
                <h3>${siegeGame.title}</h3>
              </div>
            </div>
            <span class="arcade-card-pb ${siegeBest > 0 ? 'has-score' : ''}">
              ${siegeBest > 0 ? `🏆 Best: ${siegeBest.toLocaleString()}` : 'Unplayed'}
            </span>
          </div>
          <p>${siegeGame.desc}</p>
          <div class="arcade-card-foot">
            <span><i class="fa-solid fa-database"></i> ${siegeGame.countFn(pools)} &bull; Auto-Drafts Round 2+</span>
            <span class="arcade-play-cta">Deploy Defences <i class="fa-solid fa-arrow-right"></i></span>
          </div>
        </div>
      `
      : '';

    const featuredShowcaseHtml = featuredShowcase
      ? `
        <div class="arcade-game-card arcade-flagship-card is-showcase-cover" data-launch="${featuredShowcase.id}" style="--card-accent:${featuredShowcase.accent};padding:0;overflow:hidden;">
          <div class="arcade-showcase-cover-frame">
            <img src="${getAssetUrl(featuredShowcase.coverImage)}" alt="${featuredShowcase.coverAlt}" style="object-position:${featuredShowcase.coverPosition || 'center center'};" loading="lazy" />
            <div class="arcade-showcase-cover-grad"></div>
            <div class="arcade-showcase-cover-top">
              <span class="arcade-flagship-badge is-gold"><i class="fa-solid fa-graduation-cap"></i> History Revision Hub</span>
              <span class="arcade-flagship-badge">${featuredShowcase.categoryLabel} • ${featuredShowcase.era}</span>
            </div>
            <div class="arcade-showcase-cover-title">
              <h3>${featuredShowcase.title}</h3>
            </div>
          </div>
          <div style="padding:14px 18px 16px 18px;display:flex;flex-direction:column;gap:10px;flex:1;">
            <p>${featuredShowcase.desc}</p>
            <div class="arcade-card-foot" style="padding-top:10px;">
              <button type="button" class="arcade-pill-btn arcade-unit-share-btn" data-share-featured="${featuredShowcase.id}" style="padding:5px 11px;font-size:0.75rem;color:#fde047;border-color:rgba(250,204,21,0.45);">
                <i class="fa-solid fa-share-nodes"></i> <span>Share Link</span>
              </button>
              <span class="arcade-play-cta">Play Mission <i class="fa-solid fa-arrow-right"></i></span>
            </div>
          </div>
        </div>
      `
      : '';

    const renderCatalogCards = (list) =>
      list
        .map((rawG) => {
          const g = getArcadeGameMeta(rawG, isKs2Context);
          const best = getArcadePersonalBest(unitId, g.id, currentScope);
          return `
            <div class="arcade-game-card" data-launch="${g.id}" style="--card-accent: ${g.accent};">
              <div>
                <div class="arcade-card-head">
                  <div class="arcade-card-emoji">${g.emoji}</div>
                  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
                    <span class="arcade-card-pb ${best > 0 ? 'has-score' : ''}">
                      ${best > 0 ? `🏆 Best: ${best}` : 'Unplayed'}
                    </span>
                    ${g.skillTag ? `<span class="arcade-skill-pill" style="border-color:${g.accent}55;color:${g.accent};">${g.skillTag}</span>` : ''}
                  </div>
                </div>
                <h3>${g.title}</h3>
                <div style="font-size:0.74rem; font-weight:800; text-transform:uppercase; color:${g.accent}; letter-spacing:0.04em; margin-bottom:6px;">
                  ${g.subtitle}
                </div>
                <p>${g.desc}</p>
              </div>
              <div class="arcade-card-foot">
                <span><i class="fa-solid fa-database"></i> ${g.countFn(pools)}</span>
                <span class="arcade-play-cta">Play Now <i class="fa-solid fa-arrow-right"></i></span>
              </div>
            </div>
          `;
        })
        .join('');

    const enforceKs2Fence = Boolean(isKs2Context || isKs2ActiveContext(unitId, unitData));
    const filteredMissions = ESCAPE_ROOMS_CATALOG.filter(
      (s) =>
        (!enforceKs2Fence || s.isKs2Safe) &&
        (isUnitAllowedForSchool(s.defaultUnitId) ||
          (Array.isArray(s.featuredUnits) && s.featuredUnits.some((u) => isUnitAllowedForSchool(u)))),
    );
    const missionCount = filteredMissions.length;

    const escapeGalleryBridgeHtml =
      isEscapeRoomsEnabledForSchool() && missionCount > 0
        ? `
      <div class="arcade-escape-bridge">
        <div class="arcade-escape-bridge-copy">
          <span class="arcade-flagship-badge is-gold"><i class="fa-solid fa-key"></i> Dedicated Front-Cover Gallery</span>
          <h3>Explore All ${missionCount} Escape Rooms &amp; Archival Missions</h3>
          <p>Browse poster-cover escape rooms &amp; archival documentary missions by topic or exam board — each with a 1-click Share Link for class or homework.</p>
        </div>
        <button type="button" class="arcade-btn-primary" id="arcade-open-escape-gallery-btn" style="flex-shrink:0;">
          <i class="fa-solid fa-key"></i> Browse Escape Rooms <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    `
        : '';

    const hasAnyCoreOrSiege = Boolean(siegeFlagshipHtml || featuredShowcaseHtml || coreGames.length > 0);
    viewport.innerHTML = `
      ${telemetryBarHtml}
      ${
        siegeFlagshipHtml || featuredShowcaseHtml
          ? `<div class="arcade-spotlight-row ${siegeFlagshipHtml && featuredShowcaseHtml ? 'has-two' : 'has-one'}">
              ${siegeFlagshipHtml}
              ${featuredShowcaseHtml}
            </div>`
          : ''
      }
      ${
        coreGames.length > 0
          ? `
        <div class="arcade-section-head" style="margin-top:22px;">
          <div>
            <h2>🎯 ${isKs2Context ? 'History Revision Games' : 'Core Retrieval &amp; Revision Games'}</h2>
            <p>Every game draws directly from your chosen unit and seeds weak spots automatically.</p>
          </div>
        </div>
        <div class="arcade-lobby-grid">
          ${renderCatalogCards(coreGames)}
        </div>
      `
          : !hasAnyCoreOrSiege
            ? `<div style="padding:28px 20px;border:1px solid rgba(255,255,255,0.14);border-radius:14px;text-align:center;margin-top:16px;color:#cbd5e1;">All individual Arcade games are currently locked for your school.</div>`
            : ''
      }
      ${escapeGalleryBridgeHtml}
    `;

    viewport.querySelector('#arcade-focus-lesson-btn')?.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.dataset.lessonIdx || '0', 10);
      if (typeof window.jumpToLessonNarrativeBlock === 'function') {
        window.jumpToLessonNarrativeBlock(unitId, isNaN(idx) ? 0 : idx, 0);
      }
    });

    viewport.querySelector('#arcade-open-escape-gallery-btn')?.addEventListener('click', () => {
      cleanupArcadeZone();
      window.switchView?.('escape-rooms');
    });

    viewport.querySelectorAll('[data-share-featured]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const meta = getEscapeRoomById(btn.dataset.shareFeatured);
        if (meta) copyEscapeRoomShareLink(meta, unitId, btn);
      });
    });

    viewport.querySelectorAll('.arcade-game-card').forEach((card) => {
      card.addEventListener('click', () => {
        currentGameId = card.dataset.launch;
        arcadeAudio.move();
        syncArcadeUrl();
        renderShell();
      });
    });
  }

  function syncArcadeUrl() {
    if (typeof window === 'undefined' || !window.history?.replaceState) return;
    try {
      const url = new URL(window.location.href);
      const isLockedSession =
        url.searchParams.get('locked') === 'true' ||
        url.searchParams.get('mode') === 'pupil' ||
        url.searchParams.get('safeguard') === 'true';
      const activeEscape = getEscapeRoomById(currentGameId);

      if (activeEscape && !isLockedSession) {
        url.pathname = getEscapeRoomCleanPath(activeEscape);
        url.search = '';
        if (unitId && unitId !== activeEscape.defaultUnitId) {
          url.searchParams.set('unit', unitId);
        }
        window.history.replaceState(window.history.state || {}, '', url);
        return;
      }

      url.pathname = '/';
      url.searchParams.set('view', 'arcade');
      url.searchParams.set('unit', unitId);
      if (currentGameId && currentGameId !== 'lobby') {
        url.searchParams.set('game', currentGameId);
      } else {
        url.searchParams.delete('game');
      }
      if (currentScope !== 'all') {
        url.searchParams.set('arcadeLesson', currentScope);
      } else {
        url.searchParams.delete('arcadeLesson');
      }
      window.history.replaceState(window.history.state || {}, '', url);
    } catch (e) {}
  }

  syncArcadeUrl();
  renderShell();
}

if (typeof window !== 'undefined') {
  window.launchUnitArcade = function (unitId, lessonIndex = 'all', gameId = 'lobby') {
    if (typeof window.saveUnitReturnOrigin === 'function') {
      window.saveUnitReturnOrigin();
    }
    if (typeof window.switchView === 'function') {
      window.switchView('arcade', unitId, false, {
        lessonScope: lessonIndex,
        game: gameId,
      });
    }
  };
}
