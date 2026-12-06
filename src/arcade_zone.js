/**
 * Universal Revision Arcade Hub (7 Curriculum Games + Illustrated Escape Rooms)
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
import { mountTimelineBlitz } from './arcade/games/timeline_blitz.js';
import { mountConnectionsWall } from './arcade/games/connections_wall.js';
import { mountBossSprint } from './arcade/games/boss_sprint.js';
import { mountArchiveDetective } from './arcade/games/archive_detective.js';
import { mountRedPen } from './arcade/games/red_pen.js';
import { mountDominoChain } from './arcade/games/domino_chain.js';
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

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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
    icon: 'fa-chess-rook',
    title: 'Siege Defense',
    subtitle: 'Endless Tower Defense • Campaign Draft & House Cup',
    skillLabel: 'Endless Strategy',
    accent: '#10b981',
    desc: 'Build Ballistas, Frost Spires & Bombards against endless waves, draft extra units mid-run, and review your Top 5 missed facts.',
    countFn: (p) => `${p.sprintPool.length} Questions`,
    mount: lazyShowcaseMount(() =>
      import('./arcade/games/siege_defense.js').then((m) => m.mountSiegeDefense),
    ),
  },
  {
    id: 'timeline',
    emoji: '⏳',
    icon: 'fa-clock-rotate-left',
    title: 'Timeline Blitz',
    subtitle: 'Horizontal Chronology Track',
    skillLabel: 'Chronology',
    accent: '#0284c7',
    desc: 'Drag or slot undated turning points onto a live horizontal timeline before the fuse runs out.',
    countFn: (p) => `${p.timelinePool.length} Milestones`,
    mount: mountTimelineBlitz,
  },
  {
    id: 'connections',
    emoji: '🧩',
    icon: 'fa-table-cells-large',
    title: 'Connections Wall',
    subtitle: '4×4 Concept & Enquiry Grid',
    skillLabel: 'Synoptic Links',
    accent: '#9333ea',
    desc: 'Group 16 clues into 4 tiered categories, unlock full historical definitions live, and review missed threads.',
    countFn: (p) => `${p.connectionsBoards.length} Walls`,
    mount: mountConnectionsWall,
  },
  {
    id: 'sprint',
    emoji: '⚡',
    icon: 'fa-bolt',
    title: '60s Boss Sprint',
    subtitle: 'Examiner Gauntlet',
    skillLabel: 'Rapid Recall',
    accent: '#2563eb',
    desc: 'Race the sweeping fuse bar against 4 escalating Examiner Boss tiers with +4s streak overdrive and a Top-5 debrief.',
    countFn: (p) => `${p.sprintPool.length} Questions`,
    mount: mountBossSprint,
  },
  {
    id: 'detective',
    emoji: '🔍',
    icon: 'fa-magnifying-glass',
    title: 'Archive Detective',
    subtitle: 'Source Microscope & Inference',
    skillLabel: 'Visual Sources',
    accent: '#ca8a04',
    desc: 'Pan a 4× microscope across archival plates, decode visual clues, and tackle bonus historian checks.',
    countFn: (p) => `${p.detectivePool.length} Plates`,
    mount: mountArchiveDetective,
  },
  {
    id: 'red_pen',
    emoji: '🖊️',
    icon: 'fa-pen-nib',
    title: "Examiner's Red Pen",
    subtitle: 'Spot & Fix Exam Errors',
    skillLabel: 'Misconceptions & SPaG',
    accent: '#e11d48',
    desc: 'Read real historical paragraphs, slash planted factual and date errors with a red pen, and pick or type the fix.',
    countFn: (p) => `${p.redPenPool.length} Scripts`,
    mount: mountRedPen,
  },
  {
    id: 'domino_chain',
    emoji: '⛓️',
    icon: 'fa-diagram-project',
    title: 'Domino Chain',
    subtitle: 'Cause & Consequence Builder',
    skillLabel: 'Causation (AO2)',
    accent: '#ea580c',
    desc: 'Rebuild shuffled cause-and-consequence chains or repair broken links to trigger a full domino topple.',
    countFn: (p) => `${p.dominoPool.length} Chains`,
    mount: mountDominoChain,
  },
];

const ALL_MOUNTABLE_GAMES = [...VISUAL_SHOWCASES, ...ARCADE_GAMES_CATALOG];

function getArcadeGameMeta(g, isKs2 = false) {
  if (!isKs2 || !g) return g;
  if (g.id === 'siege') {
    return {
      ...g,
      subtitle: 'Tower Defence Adventure',
      skillLabel: 'Tower Defence',
      desc: 'Build towers, answer quick history questions to power them up, and defend your fort across waves.',
      countFn: (p) => `${p.sprintPool.length} Questions`,
    };
  }
  if (g.id === 'timeline') {
    return {
      ...g,
      subtitle: 'Before / Between / After',
      skillLabel: 'Story Order',
      desc: 'Drag or tap to place mystery history events in order on your growing timeline!',
    };
  }
  if (g.id === 'sprint') {
    return {
      ...g,
      title: '90s Clock Challenge',
      subtitle: 'Rank-Up Time Challenge',
      skillLabel: 'Beat the Clock',
      desc: '90-second quiz sprint! Every 3 right in a row adds +5s bonus time and every 5 hits promotes your Historian Rank.',
      countFn: (p) => `${p.sprintPool.length} Questions`,
    };
  }
  if (g.id === 'connections') {
    return {
      ...g,
      subtitle: '4×4 Topic Match & Clues',
      skillLabel: 'Topic Match',
      desc: 'Spot 4 hidden groups of connected history clues and unlock their full meanings in your guide.',
    };
  }
  if (g.id === 'detective') {
    return {
      ...g,
      skillLabel: 'Picture Clue',
      desc: 'Starts zoomed 4× into a real historical picture. Spot what it shows before zooming out!',
    };
  }
  if (g.id === 'red_pen') {
    return {
      ...g,
      title: 'Fix the Story!',
      subtitle: 'Spot & Fix the Mistakes',
      skillLabel: 'Spot & Fix',
      desc: 'Find the silly history mistakes hidden in each story and fix them with the right words!',
      countFn: (p) => `${p.redPenPool.length} Stories`,
    };
  }
  if (g.id === 'domino_chain') {
    return {
      ...g,
      title: 'Story Dominoes',
      subtitle: 'Cause & Effect Chain',
      skillLabel: 'Cause & Effect',
      desc: 'Snap the story dominoes into the right cause-and-effect order to watch them topple!',
      countFn: (p) => `${p.dominoPool.length} Chains`,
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
let arcadeFullscreenListener = null;
let isInternalArcadeMutating = false;

function exitBrowserFullscreenIfActive() {
  if (typeof document !== 'undefined' && document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

function cleanupArcadeZoneListeners() {
  if (typeof document !== 'undefined' && arcadeFullscreenListener) {
    document.removeEventListener('fullscreenchange', arcadeFullscreenListener);
    arcadeFullscreenListener = null;
  }
}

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
  cleanupArcadeZoneListeners();
  exitBrowserFullscreenIfActive();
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
            <i class="fa-solid fa-gamepad"></i> Loading Games Hub decks...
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

  function buildCourseOptionsHtml() {
    const enforceKs2Fence = Boolean(isKs2Context || isKs2ActiveContext(unitId, unitData));
    const rawPinnedIds = readPinnedCourseIds().filter((id) => isUnitAllowedForSchool(id));
    const pinnedIds = enforceKs2Fence
      ? rawPinnedIds.filter((id) => String(id).toLowerCase().startsWith('ks2_'))
      : rawPinnedIds;
    const pinnedSet = new Set(pinnedIds);

    let optionsMarkup = '';
    if (pinnedIds.length > 0) {
      const pinnedWithCurrent = pinnedSet.has(unitId) ? pinnedIds : [unitId, ...pinnedIds];
      optionsMarkup += `<optgroup label="Pinned Courses">`;
      pinnedWithCurrent.forEach((id) => {
        optionsMarkup += `<option value="${escHtml(id)}" ${id === unitId ? 'selected' : ''}>${escHtml(getCourseDisplayTitle(id))}</option>`;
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
          optionsMarkup += `<option value="${escHtml(c.id)}" ${c.id === unitId ? 'selected' : ''}>${escHtml(c.title)}</option>`;
        });
        optionsMarkup += `</optgroup>`;
      }
    });

    if (
      !COURSE_LOOKUP.has(unitId) &&
      !(pinnedIds.length > 0 && pinnedSet.has(unitId))
    ) {
      optionsMarkup = `<option value="${escHtml(unitId)}" selected>${escHtml(getCourseDisplayTitle(unitId))}</option>${optionsMarkup}`;
    }

    return optionsMarkup;
  }

  function renderShell() {
    isInternalArcadeMutating = true;
    cleanupArcadeZoneListeners();
    cleanupActiveGame();

    const isPlayingGame = currentGameId !== 'lobby';
    if (isPlayingGame) {
      document.body?.classList.add('hh-arcade-playing');
      if (typeof window !== 'undefined') {
        window.__hhExitArcadeGameToLobby = () => {
          currentGameId = 'lobby';
          exitBrowserFullscreenIfActive();
          arcadeAudio.move();
          syncArcadeUrl();
          renderShell();
        };
      }
    } else {
      document.body?.classList.remove('hh-arcade-playing');
      exitBrowserFullscreenIfActive();
      if (typeof window !== 'undefined') {
        window.__hhExitArcadeGameToLobby = null;
      }
    }

    const pools = buildArcadePools(unitData, unitId, currentScope);
    const totalUnitPts = getUnitArcadeTotalScore(unitId);
    const telemetry = getUnitHubTelemetry(unitId, pools);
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
      `<option value="all" ${currentScope === 'all' ? 'selected' : ''}>${isKs2Context ? `Full Topic (${pools.lessonsList.length} Enquiries)` : `Full Unit Syllabus (${pools.lessonsList.length} Enquiries)`}</option>`,
      `<optgroup label="Cumulative (Enquiries 1 to Current)">`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="upto_${l.index}" ${String(currentScope) === `upto_${l.index}` ? 'selected' : ''}>Up to Enquiry ${l.index + 1} (Lessons 1–${l.index + 1}): ${escHtml(l.title)}</option>`,
      ),
      `</optgroup>`,
      `<optgroup label="Single Enquiry Only">`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="${l.index}" ${String(currentScope) === String(l.index) ? 'selected' : ''}>Only Enquiry ${l.index + 1}: ${escHtml(l.title)}</option>`,
      ),
      `</optgroup>`,
    ].join('');

    const compactScopeOptionsHtml = [
      `<option value="all" ${currentScope === 'all' ? 'selected' : ''}>Full ${isKs2Context ? 'Topic' : 'Unit'} (${pools.lessonsList.length})</option>`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="upto_${l.index}" ${String(currentScope) === `upto_${l.index}` ? 'selected' : ''}>Enq 1–${l.index + 1}: ${escHtml(l.title)}</option>`,
      ),
    ].join('');

    const activeEscapeMeta = getEscapeRoomById(currentGameId);
    const activeDisplayMeta = activeGameDef ? getArcadeGameMeta(activeGameDef, isKs2Context) : null;
    const shortGameTitle = activeDisplayMeta ? activeDisplayMeta.title.split(':')[0] : 'Games Hub';
    const canFullscreen =
      typeof document !== 'undefined' && Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    const isFullscreenNow =
      typeof document !== 'undefined' && Boolean(document.fullscreenElement || document.webkitFullscreenElement);

    const gameSwitcherOptionsHtml = [
      ...(featuredShowcase
        ? [
            `<option value="${escHtml(featuredShowcase.id)}" ${currentGameId === featuredShowcase.id ? 'selected' : ''}>🗝️ ${escHtml(featuredShowcase.shortTitle || featuredShowcase.title.split(':')[0])}</option>`,
          ]
        : []),
      ...ARCADE_GAMES_CATALOG.filter((rawG) => isArcadeGameAllowedForSchool(rawG.id)).map((rawG) => {
        const g = getArcadeGameMeta(rawG, isKs2Context);
        return `<option value="${escHtml(g.id)}" ${currentGameId === g.id ? 'selected' : ''}>${g.emoji} ${escHtml(g.title)}</option>`;
      }),
    ].join('');
    const masteredPct =
      telemetry.totalQuestions > 0
        ? Math.min(100, Math.round((telemetry.masteredCount / telemetry.totalQuestions) * 100))
        : 0;
    const weakSpotWord = isKs2Context ? 'tricky spots' : 'weak spots';
    const unitSubtitle =
      totalUnitPts > 0
        ? `${escHtml(pools.unitTitle)} · ${pools.lessonsList.length} Enquiries · ${totalUnitPts.toLocaleString()} pts`
        : `${escHtml(pools.unitTitle)} · ${pools.lessonsList.length} Enquiries`;

    const lobbyMastheadHtml = `
      <header class="gh-masthead">
        <div class="gh-masthead-top">
          <div class="gh-masthead-identity">
            <div class="gh-brand-badge" aria-hidden="true">
              <i class="fa-solid fa-gamepad"></i>
            </div>
            <div class="gh-masthead-copy">
              <h1>${isKs2Context ? 'History Games Hub' : 'Games Hub'}</h1>
              <p>${unitSubtitle}</p>
            </div>
          </div>

          <div class="gh-masthead-actions">
            <button type="button" class="gh-util-btn" id="arcade-sound-btn" aria-pressed="${arcadeAudio.enabled ? 'true' : 'false'}">
              <i class="fa-solid ${arcadeAudio.enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" aria-hidden="true"></i>
              <span>${arcadeAudio.enabled ? 'SFX On' : 'Muted'}</span>
            </button>
            <button type="button" class="gh-util-btn is-back" id="arcade-return-btn">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              <span>${escHtml(returnLabel)}</span>
            </button>
          </div>
        </div>

        <div class="gh-controls-row">
          <div class="gh-field">
            <label for="arcade-course-select" class="gh-field-label">${isKs2Context ? 'Topic' : 'Course'}</label>
            <select id="arcade-course-select" class="gh-select">
              ${buildCourseOptionsHtml()}
            </select>
          </div>
          <div class="gh-field">
            <label for="arcade-scope-select" class="gh-field-label">Scope</label>
            <select id="arcade-scope-select" class="gh-select">
              ${scopeOptionsHtml}
            </select>
          </div>
        </div>

        <div class="gh-progress-strip">
          <div class="gh-progress-left">
            ${
              telemetry.masteredCount > 0
                ? `<div class="gh-progress-meter" aria-hidden="true">
                    <div class="gh-progress-track">
                      <span style="width:${masteredPct}%;"></span>
                    </div>
                  </div>`
                : `<i class="fa-solid fa-layer-group gh-progress-icon" aria-hidden="true"></i>`
            }
            <span class="gh-progress-text">
              ${
                telemetry.masteredCount > 0
                  ? `<strong>${telemetry.masteredCount}</strong> of <strong>${telemetry.totalQuestions}</strong> mastered`
                  : `<strong>${telemetry.totalQuestions}</strong> ${isKs2Context ? 'questions' : 'retrieval questions'} ready`
              }
            </span>
            ${
              telemetry.weakSpots.length > 0
                ? `<span class="gh-weak-badge"><i class="fa-solid fa-rotate" aria-hidden="true"></i> ${telemetry.weakSpots.length} ${weakSpotWord} auto-seeded</span>`
                : ''
            }
          </div>

          <div class="gh-progress-right">
            ${
              telemetry.weakestLesson
                ? `
              <button type="button" class="gh-focus-btn" id="arcade-focus-lesson-btn" data-lesson-idx="${telemetry.weakestLesson.lessonIdx}">
                <span>Review L${telemetry.weakestLesson.lessonIdx + 1}: ${escHtml(telemetry.weakestLesson.title)}</span>
                <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </button>
            `
                : telemetry.masteredCount > 0
                  ? `<span class="gh-clear-pill"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> All lessons clear</span>`
                  : ''
            }
          </div>
        </div>
      </header>
    `;

    const activeTheatreBarHtml = `
      <header class="arcade-theatre-bar" role="toolbar" aria-label="Game Theatre Controls">
        <div class="arcade-theatre-left">
          <button type="button" class="arcade-tb-btn" id="arcade-lobby-btn" title="${activeEscapeMeta ? 'Back to Escape Rooms' : 'Back to Games Hub'}">
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
            <span>${activeEscapeMeta ? 'Missions' : 'Hub'}</span>
          </button>
          <div class="arcade-tb-identity">
            <span class="arcade-tb-icon" aria-hidden="true">
              <i class="fa-solid ${activeEscapeMeta ? 'fa-key' : activeDisplayMeta?.icon || 'fa-gamepad'}"></i>
            </span>
            <h1>${escHtml(activeEscapeMeta ? activeEscapeMeta.shortTitle : shortGameTitle)}</h1>
            <span class="arcade-tb-unit-pill" title="${escHtml(pools.unitTitle)}">${escHtml(pools.unitTitle)}</span>
            ${
              !activeEscapeMeta && totalUnitPts > 0
                ? `<span class="arcade-tb-pts-pill"><i class="fa-solid fa-star" aria-hidden="true"></i> ${totalUnitPts.toLocaleString()} pts</span>`
                : ''
            }
          </div>
        </div>

        <div class="arcade-theatre-right">
          ${
            activeEscapeMeta
              ? `
            <button type="button" class="arcade-tb-btn is-gold" id="arcade-share-mission-btn" title="Copy direct link to share this mission with pupils or colleagues">
              <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
              <span>Share Link</span>
            </button>
            <button type="button" class="arcade-tb-btn" id="arcade-all-missions-btn">
              <i class="fa-solid fa-key" aria-hidden="true"></i>
              <span>All Missions</span>
            </button>
          `
              : `
            <select id="arcade-game-select" class="arcade-tb-select is-game" aria-label="Switch Game">
              ${gameSwitcherOptionsHtml}
            </select>
            <select id="arcade-scope-select" class="arcade-tb-select is-scope" aria-label="Select Lesson Scope">
              ${scopeOptionsHtml}
            </select>
            <button type="button" class="arcade-tb-btn" id="arcade-sound-btn" aria-pressed="${arcadeAudio.enabled ? 'true' : 'false'}" title="Toggle Sound Effects">
              <i class="fa-solid ${arcadeAudio.enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" aria-hidden="true"></i>
              <span>${arcadeAudio.enabled ? 'SFX' : 'Muted'}</span>
            </button>
          `
          }

          ${
            canFullscreen
              ? `
            <button type="button" class="arcade-tb-btn is-icon" id="arcade-fullscreen-btn" aria-pressed="${isFullscreenNow ? 'true' : 'false'}" title="Toggle Whiteboard Fullscreen">
              <i class="fa-solid ${isFullscreenNow ? 'fa-compress' : 'fa-expand'}" aria-hidden="true"></i>
            </button>
          `
              : ''
          }

          <button type="button" class="arcade-tb-btn is-exit" id="arcade-return-btn" title="Return to ${escHtml(returnLabel)}">
            <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
            <span>Exit</span>
          </button>
        </div>
      </header>
    `;

    container.innerHTML = `
      <div class="arcade-shell ${isPlayingGame ? 'is-game-active' : 'is-lobby-active'}">
        ${
          isPlayingGame && activeGameDef
            ? `
          <!-- Sleek 44px Mobile Game Bar (< 933px only; Desktop uses 48px Theatre Bar) -->
          <div class="arcade-mobile-gamebar" role="toolbar" aria-label="Active Game Controls">
            <button type="button" class="arcade-mgb-back" id="arcade-mobile-lobby-btn" aria-label="${activeEscapeMeta ? 'Back to Escape Rooms' : 'Back to Games Hub'}">
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              <span>${activeEscapeMeta ? 'Missions' : 'Games'}</span>
            </button>
            <div class="arcade-mgb-title" title="${escHtml(activeGameDef.title)}">
              <span>${activeGameDef.emoji}</span>
              <span class="arcade-mgb-title-text">${escHtml(shortGameTitle)}</span>
            </div>
            ${
              activeEscapeMeta
                ? `
              <button type="button" class="arcade-mgb-sfx" id="arcade-mobile-share-btn" aria-label="Copy Share Link" title="Copy Share Link" style="width:auto;padding:0 9px;gap:5px;color:#fde047;border-color:rgba(250,204,21,0.45);">
                <i class="fa-solid fa-share-nodes" aria-hidden="true"></i><span style="font-size:0.74rem;font-weight:800;">Share</span>
              </button>
            `
                : `
              <select id="arcade-mobile-scope-select" class="arcade-mgb-scope" aria-label="Select Lesson Scope">
                ${compactScopeOptionsHtml}
              </select>
              <button type="button" class="arcade-mgb-sfx" id="arcade-mobile-sound-btn" aria-label="Toggle Sound Effects" aria-pressed="${arcadeAudio.enabled ? 'true' : 'false'}">
                <i class="fa-solid ${arcadeAudio.enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" style="color:${arcadeAudio.enabled ? '#34d399' : '#94a3b8'};" aria-hidden="true"></i>
              </button>
            `
            }
          </div>
        `
            : ''
        }

        ${isPlayingGame ? activeTheatreBarHtml : lobbyMastheadHtml}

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

    const returnToLobbyOrMissions = () => {
      if (activeEscapeMeta && typeof window.switchView === 'function') {
        cleanupArcadeZone();
        window.switchView('escape-rooms');
        return;
      }
      currentGameId = 'lobby';
      exitBrowserFullscreenIfActive();
      arcadeAudio.move();
      syncArcadeUrl();
      renderShell();
    };

    container.querySelector('#arcade-lobby-btn')?.addEventListener('click', returnToLobbyOrMissions);
    container.querySelector('#arcade-mobile-lobby-btn')?.addEventListener('click', returnToLobbyOrMissions);

    container.querySelector('#arcade-game-select')?.addEventListener('change', (e) => {
      const nextGame = e.target.value;
      if (!nextGame || nextGame === currentGameId) return;
      currentGameId = nextGame;
      arcadeAudio.move();
      syncArcadeUrl();
      renderShell();
    });

    const syncFullscreenBtn = () => {
      const fsBtn = container.querySelector('#arcade-fullscreen-btn');
      if (!fsBtn) return;
      const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      fsBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      fsBtn.innerHTML = `<i class="fa-solid ${active ? 'fa-compress' : 'fa-expand'}" aria-hidden="true"></i>`;
    };

    container.querySelector('#arcade-fullscreen-btn')?.addEventListener('click', () => {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (isFs) {
        exitBrowserFullscreenIfActive();
      } else {
        const root = document.documentElement;
        if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
        else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      }
    });

    if (typeof document !== 'undefined' && isPlayingGame) {
      arcadeFullscreenListener = syncFullscreenBtn;
      document.addEventListener('fullscreenchange', arcadeFullscreenListener);
    }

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
        deskBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        deskBtn.innerHTML = `
          <i class="fa-solid ${enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" aria-hidden="true"></i>
          <span>${isPlayingGame ? (enabled ? 'SFX' : 'Muted') : enabled ? 'SFX On' : 'Muted'}</span>
        `;
      }
      const mobBtn = container.querySelector('#arcade-mobile-sound-btn');
      if (mobBtn) {
        mobBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        mobBtn.innerHTML = `<i class="fa-solid ${enabled ? 'fa-volume-high' : 'fa-volume-xmark'}" style="color:${enabled ? '#34d399' : '#94a3b8'};" aria-hidden="true"></i>`;
      }
    };

    container.querySelector('#arcade-focus-lesson-btn')?.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.dataset.lessonIdx || '0', 10);
      if (typeof window.jumpToLessonNarrativeBlock === 'function') {
        window.jumpToLessonNarrativeBlock(unitId, isNaN(idx) ? 0 : idx, 0);
      }
    });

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

    const weakSpotWord = isKs2Context ? 'tricky spots' : 'weak spots';
    const siegeDef = isArcadeGameAllowedForSchool('siege')
      ? ARCADE_GAMES_CATALOG.find((g) => g.id === 'siege')
      : null;
    const siegeGame = siegeDef ? getArcadeGameMeta(siegeDef, isKs2Context) : null;
    const coreGames = ARCADE_GAMES_CATALOG.filter(
      (g) => g.id !== 'siege' && isArcadeGameAllowedForSchool(g.id),
    );
    const siegeBest = getArcadePersonalBest(unitId, 'siege', currentScope);

    const siegeFlagshipHtml = siegeGame
      ? `
        <article class="gh-card gh-card--flagship gh-card--siege ${featuredShowcase ? '' : 'is-solo'}">
          <div class="gh-siege-body">
            <div class="gh-flagship-meta">
              <span class="gh-flagship-eyebrow">
                <i class="fa-solid fa-chess-rook" aria-hidden="true"></i>
                ${isKs2Context ? 'Tower Defence Adventure' : 'Endless Campaign · House Cup'}
              </span>
              ${
                siegeBest > 0
                  ? `<span class="gh-pb-pill has-score"><i class="fa-solid fa-trophy" aria-hidden="true"></i> Best: ${siegeBest.toLocaleString()}</span>`
                  : ''
              }
            </div>
            <h3>
              <button type="button" class="gh-card-launch" data-launch="${escHtml(siegeGame.id)}">${escHtml(siegeGame.title)}</button>
            </h3>
            <p>${escHtml(siegeGame.desc)}</p>
          </div>
          <footer class="gh-card-footer">
            <span class="gh-count-meta">
              <i class="fa-solid fa-database" aria-hidden="true"></i> ${escHtml(siegeGame.countFn(pools))}
            </span>
            <span class="gh-play-cue">Deploy Defences <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
          </footer>
        </article>
      `
      : '';

    const featuredShowcaseHtml = featuredShowcase
      ? `
        <article class="gh-card gh-card--flagship gh-card--escape">
          <div class="gh-escape-cover">
            <img src="${getAssetUrl(featuredShowcase.coverImage)}" alt="${escHtml(featuredShowcase.coverAlt)}" style="object-position:${featuredShowcase.coverPosition || 'center center'};" loading="lazy" />
            <div class="gh-escape-scrim" aria-hidden="true"></div>
            <div class="gh-escape-badges">
              <span class="gh-flagship-eyebrow is-gold">
                <i class="fa-solid fa-key" aria-hidden="true"></i> ${escHtml(featuredShowcase.categoryLabel)}
              </span>
              <span class="gh-era-chip">${escHtml(featuredShowcase.era)}</span>
            </div>
            <h3>
              <button type="button" class="gh-card-launch" data-launch="${escHtml(featuredShowcase.id)}">${escHtml(featuredShowcase.title)}</button>
            </h3>
          </div>
          <p class="gh-escape-desc">${escHtml(featuredShowcase.desc)}</p>
          <footer class="gh-card-footer">
            <button type="button" class="gh-share-btn" data-share-featured="${escHtml(featuredShowcase.id)}">
              <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
              <span>Share Link</span>
            </button>
            <span class="gh-play-cue">Play Mission <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
          </footer>
        </article>
      `
      : '';

    const renderCatalogCards = (list) =>
      list
        .map((rawG) => {
          const g = getArcadeGameMeta(rawG, isKs2Context);
          const best = getArcadePersonalBest(unitId, g.id, currentScope);
          return `
            <article class="gh-card gh-card--game" style="--card-accent: ${g.accent};">
              <header class="gh-game-head">
                <div class="gh-game-icon" aria-hidden="true">
                  <i class="fa-solid ${g.icon}"></i>
                </div>
                <div class="gh-game-badges">
                  ${g.skillLabel ? `<span class="gh-skill-pill">${escHtml(g.skillLabel)}</span>` : ''}
                  ${
                    best > 0
                      ? `<span class="gh-pb-pill has-score"><i class="fa-solid fa-trophy" aria-hidden="true"></i> ${best.toLocaleString()}</span>`
                      : ''
                  }
                </div>
              </header>
              <div class="gh-game-body">
                <h3>
                  <button type="button" class="gh-card-launch" data-launch="${escHtml(g.id)}">${escHtml(g.title)}</button>
                </h3>
                <p>${escHtml(g.desc)}</p>
              </div>
              <footer class="gh-card-footer">
                <span class="gh-count-meta">${escHtml(g.countFn(pools))}</span>
                <span class="gh-play-cue">Play <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
              </footer>
            </article>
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
      <aside class="gh-escape-strip" aria-label="Escape Rooms Gallery">
        <div class="gh-escape-strip-left">
          <div class="gh-escape-strip-icon" aria-hidden="true">
            <i class="fa-solid fa-key"></i>
          </div>
          <div>
            <h3>Escape Rooms &amp; Archival Missions</h3>
            <p>${
              enforceKs2Fence
                ? `${missionCount} interactive Primary History ${missionCount === 1 ? 'mission' : 'missions'} with 1-click class share links.`
                : `${missionCount} interactive poster-cover ${missionCount === 1 ? 'mission' : 'missions'} across GCSE, KS3 &amp; KS2 with 1-click class share links.`
            }</p>
          </div>
        </div>
        <button type="button" class="gh-escape-strip-btn" id="arcade-open-escape-gallery-btn">
          <span>${missionCount === 1 ? 'Browse Mission' : `Browse All ${missionCount} Missions`}</span>
          <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </aside>
    `
        : '';

    const hasAnyCoreOrSiege = Boolean(siegeFlagshipHtml || featuredShowcaseHtml || coreGames.length > 0);
    viewport.innerHTML = `
      ${
        siegeFlagshipHtml || featuredShowcaseHtml
          ? `<section class="gh-spotlight-row ${siegeFlagshipHtml && featuredShowcaseHtml ? 'has-two' : 'has-one'}" aria-label="Featured">
              ${siegeFlagshipHtml}
              ${featuredShowcaseHtml}
            </section>`
          : ''
      }
      ${
        coreGames.length > 0
          ? `
        <section aria-labelledby="gh-core-heading">
          <div class="gh-section-head">
            <h2 id="gh-core-heading">${isKs2Context ? 'History Revision Games' : 'Core Revision Games'}</h2>
            <p>Draws from your selected unit and automatically prioritises ${weakSpotWord}.</p>
          </div>
          <div class="gh-games-grid">
            ${renderCatalogCards(coreGames)}
          </div>
        </section>
      `
          : !hasAnyCoreOrSiege
            ? `<div class="gh-empty-notice">All individual Games Hub activities are currently paused for your school.</div>`
            : ''
      }
      ${escapeGalleryBridgeHtml}
    `;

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

    viewport.querySelectorAll('.gh-card-launch').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentGameId = btn.dataset.launch;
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
