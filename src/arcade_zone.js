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
import { mountLexiconForge } from './arcade/games/lexicon_forge.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { getUnifiedTeacherClasses } from './engine/teacher_roster_sync.js';
import {
  isUnitAllowedForSchool,
  isGamesHubEnabledForSchool,
  isArcadeGameAllowedForSchool,
  isEscapeRoomsEnabledForSchool,
} from './engine/school_config.js';
import { isKs2ActiveContext } from './utils/ks2_mode.js';
import { isKs1ActiveContext, isKs1UnitId } from './utils/ks1_mode.js';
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
import {
  isLabFeedbackAllowed,
  renderLabFeedbackStripHtml,
  bindLabFeedbackContainer,
} from './engine/lab_feedback_widget.js';

const arcadeTimelineCache = new Map();
const ARCADE_TIMELINE_ALIASES = {
  gcse_middle_east_1945_1995: 'cme_new',
  gcse_usa_1954_1975: 'usa',
  gcse_usa: 'usa',
  early_elizabethan_england: 'eee',
  gcse_eee: 'eee',
  weimar: 'weimar_nazi_germany',
  russia: 'russia_soviet_union',
  china: 'maos_china',
  mao: 'maos_china',
};

async function loadCuratedTimelineForArcade(unitId) {
  const resolved = ARCADE_TIMELINE_ALIASES[unitId] || unitId;
  if (!resolved) return null;
  if (arcadeTimelineCache.has(resolved)) return arcadeTimelineCache.get(resolved);
  try {
    const res = await fetch(`/data/timelines/${encodeURIComponent(resolved)}.json`);
    if (!res.ok) {
      arcadeTimelineCache.set(resolved, null);
      return null;
    }
    const json = await res.json();
    if (json && Array.isArray(json.milestones)) {
      arcadeTimelineCache.set(resolved, json);
      return json;
    }
  } catch (_) {}
  arcadeTimelineCache.set(resolved, null);
  return null;
}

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
    id: 'lexicon_forge',
    emoji: '⚒️',
    icon: 'fa-spell-check',
    title: 'Lexicon Forge',
    subtitle: 'Speech-to-Print Spelling & SPaG',
    skillLabel: 'Spelling & SPaG',
    isLatest: true,
    accent: '#0f766e',
    desc: 'Hear key terms aloud, snap morpheme and syllable chunks, master tricky spots, and spell from memory with zero timers.',
    countFn: (p) => `${(p.lexiconForgePool || []).length} Terms`,
    mount: mountLexiconForge,
  },
  {
    id: 'siege',
    emoji: '🏰',
    icon: 'fa-chess-rook',
    title: 'Siege Defence',
    subtitle: 'Endless Tower Defense • Campaign Draft & Season Ladder',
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
  if (g.id === 'lexicon_forge') {
    return {
      ...g,
      title: 'Word Builder',
      subtitle: 'Listen, Snap & Spell',
      skillLabel: 'Spelling',
      desc: 'Hear each History word aloud, snap its sound chunks together, and practise spelling tricky words with no timer!',
      countFn: (p) => `${(p.lexiconForgePool || []).length} Words`,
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

  const curatedTimeline = await loadCuratedTimelineForArcade(unitId);
  if (myToken !== arcadeRenderToken || !container.isConnected) return;

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isKs1Context = isKs1UnitId(unitId, unitData);
  const isKs2Context =
    !isKs1Context &&
    (String(unitId).toLowerCase().startsWith('ks2_') ||
      Boolean(unitData?.is_ks2 || unitData?.keyStage === 'KS2'));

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
          <i class="fa-solid fa-flask-vial"></i>
        </div>
        <h2 style="margin:0 0 8px 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.35rem;color:#0f172a;">Research Labs Prototypes Paused for Your School</h2>
        <p style="margin:0 0 18px 0;font-size:0.9rem;color:#475569;line-height:1.5;">
          Your school has turned off Research Labs prototypes for now. Head back to your History lessons.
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
        <h2 style="margin:0 0 8px 0;font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:1.35rem;color:#0f172a;">Games Hub Paused for Your School</h2>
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
    const enforceKs1Fence = Boolean(isKs1Context || isKs1ActiveContext(unitId, unitData));
    const enforceKs2Fence = !enforceKs1Fence && Boolean(isKs2Context || isKs2ActiveContext(unitId, unitData));
    const rawPinnedIds = readPinnedCourseIds().filter((id) => isUnitAllowedForSchool(id));
    const pinnedIds = enforceKs1Fence
      ? rawPinnedIds.filter((id) => String(id).toLowerCase().startsWith('ks1_'))
      : enforceKs2Fence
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

    const visibleGroups = enforceKs1Fence ? ['KS1'] : enforceKs2Fence ? ['KS2'] : ['GCSE', 'KS3', 'KS2'];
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

    const pools = buildArcadePools(unitData, unitId, currentScope, { curatedTimeline });
    const totalUnitPts = getUnitArcadeTotalScore(unitId);
    const telemetry = getUnitHubTelemetry(unitId, pools);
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
      `<optgroup label="Cumulative (1 to Current)">`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="upto_${l.index}" ${String(currentScope) === `upto_${l.index}` ? 'selected' : ''}>Enq 1–${l.index + 1}: ${escHtml(l.title)}</option>`,
      ),
      `</optgroup>`,
      `<optgroup label="Single Enquiry">`,
      ...pools.lessonsList.map(
        (l) =>
          `<option value="${l.index}" ${String(currentScope) === String(l.index) ? 'selected' : ''}>Only Enq ${l.index + 1}: ${escHtml(l.title)}</option>`,
      ),
      `</optgroup>`,
    ].join('');

    const activeEscapeMeta = getEscapeRoomById(currentGameId);
    const activeDisplayMeta = activeGameDef ? getArcadeGameMeta(activeGameDef, isKs2Context) : null;
    const shortGameTitle = activeDisplayMeta ? activeDisplayMeta.title.split(':')[0] : 'Games Hub';
    const canFullscreen =
      (typeof window === 'undefined' || window.innerWidth > 932) &&
      typeof document !== 'undefined' &&
      Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    const isFullscreenNow =
      typeof document !== 'undefined' && Boolean(document.fullscreenElement || document.webkitFullscreenElement);

    const gameSwitcherOptionsHtml = [
      ...ARCADE_GAMES_CATALOG.filter((rawG) => isArcadeGameAllowedForSchool(rawG.id)).map((rawG) => {
        const g = getArcadeGameMeta(rawG, isKs2Context);
        const latestSuffix = rawG.isLatest ? ' · NEW' : '';
        return `<option value="${escHtml(g.id)}" ${currentGameId === g.id ? 'selected' : ''}>${g.emoji} ${escHtml(g.title)}${latestSuffix}</option>`;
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

    const enforceKs1Fence = Boolean(isKs1Context || isKs1ActiveContext(unitId, unitData));
    const enforceKs2Fence = !enforceKs1Fence && Boolean(isKs2Context || isKs2ActiveContext(unitId, unitData));
    const allowedQuickGroups = enforceKs1Fence ? ['KS1'] : enforceKs2Fence ? ['KS2'] : ['GCSE', 'KS3', 'KS2'];
    const fastPickerCourses = ARCADE_COURSE_DIRECTORY.filter(
      (c) => isUnitAllowedForSchool(c.id) && allowedQuickGroups.includes(c.group),
    );
    const fastMyClasses = isStaffModeActive()
      ? getUnifiedTeacherClasses().filter((c) => {
          if (!c.unitId || !isUnitAllowedForSchool(c.unitId)) return false;
          const low = c.unitId.toLowerCase();
          if (enforceKs1Fence) return low.startsWith('ks1_');
          if (enforceKs2Fence) return low.startsWith('ks2_');
          return true;
        })
      : [];
    const fastPickerHtml = `
      <div class="gh-fast-picker" aria-label="Quick course switcher">
        ${
          fastMyClasses.length > 0
            ? `<div class="gh-fast-my-row">
                <span class="gh-fast-label"><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i> My Classes:</span>
                ${fastMyClasses
                  .map(
                    (c) =>
                      `<button type="button" class="gh-fast-chip is-class${c.unitId === unitId ? ' is-active' : ''}" data-gh-quick-unit="${escHtml(c.unitId)}">
                        <span class="gh-fast-code">${escHtml(c.classCode)}</span>
                        <span>${escHtml(getCourseDisplayTitle(c.unitId))}</span>
                      </button>`,
                  )
                  .join('')}
              </div>`
            : ''
        }
        <div class="gh-fast-filter-row">
          ${
            !enforceKs1Fence && !enforceKs2Fence
              ? `<div class="gh-fast-stage-pills" role="group" aria-label="Filter courses by Key Stage">
                  ${['all', 'GCSE', 'KS3', 'KS2']
                    .map(
                      (stg) =>
                        `<button type="button" class="gh-fast-stage-pill" data-gh-stage-pill="${stg}" aria-pressed="${stg === 'all' ? 'true' : 'false'}">${stg === 'all' ? 'All' : stg}</button>`,
                    )
                    .join('')}
                </div>`
              : ''
          }
          <div class="gh-fast-search-wrap">
            <label for="arcade-course-search" class="visually-hidden">Search courses</label>
            <input type="search" id="arcade-course-search" class="gh-fast-search" placeholder="Filter ${fastPickerCourses.length} ${isKs2Context ? 'topics' : 'courses'}..." autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" />
          </div>
        </div>
        <div id="arcade-quick-courses" class="gh-fast-courses-tray" hidden></div>
      </div>
    `;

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

        ${fastPickerHtml}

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

    const activeEscapeLabSlug = activeEscapeMeta ? 'escape-rooms' : '';
    const canRateActivePrototype = Boolean(activeEscapeMeta && isLabFeedbackAllowed());
    const activeProtoFeedbackHtml = canRateActivePrototype
      ? `
      <div id="arcade-prototype-feedback-panel" class="arcade-proto-fb-panel" hidden>
        <div class="arcade-proto-fb-head">
          <span>
            <i class="fa-solid fa-flask-vial" aria-hidden="true"></i>
            Research Lab Feedback · ${escHtml(activeEscapeMeta.shortTitle || activeEscapeMeta.title)}
          </span>
          <button type="button" class="arcade-proto-fb-close" id="arcade-proto-fb-close" aria-label="Close prototype feedback">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
        ${renderLabFeedbackStripHtml({
          labId: activeEscapeLabSlug,
          caseId: activeEscapeMeta.id,
          title: 'How is this prototype working?',
          compact: true,
          profile: 'prototype',
          isSensitive: Boolean(activeEscapeMeta.isSensitive),
          reviewNote: '',
        })}
      </div>
    `
      : '';

    const activeEscapeIcon =
      activeEscapeMeta?.category === 'lab'
        ? 'fa-landmark'
        : activeEscapeMeta?.category === 'simulation'
          ? 'fa-scale-balanced'
          : 'fa-key';

    const activeTheatreBarHtml = `
      <header class="arcade-theatre-bar" role="toolbar" aria-label="Game Theatre Controls">
        <div class="arcade-theatre-left">
          <button type="button" class="arcade-tb-btn" id="arcade-lobby-btn" title="${activeEscapeMeta ? 'Back to Escape Rooms' : 'Back to Games Hub'}">
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
            <span>${activeEscapeMeta ? 'Escape Rooms' : 'Hub'}</span>
          </button>
          <div class="arcade-tb-identity">
            <span class="arcade-tb-icon" aria-hidden="true">
              <i class="fa-solid ${activeEscapeMeta ? activeEscapeIcon : activeDisplayMeta?.icon || 'fa-gamepad'}"></i>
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
            <button type="button" class="arcade-tb-btn" id="arcade-study-unit-btn" title="Open the full ${escHtml(pools.unitTitle)} lessons">
              <i class="fa-solid fa-book-open" aria-hidden="true"></i>
              <span>Study Unit</span>
            </button>
            <button type="button" class="arcade-tb-btn is-gold" id="arcade-share-mission-btn" title="Copy direct link to share this Escape Room with pupils or colleagues">
              <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
              <span>Share Link</span>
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
              <span>${activeEscapeMeta ? 'Rooms' : 'Games'}</span>
            </button>
            <div class="arcade-mgb-title" title="${escHtml(activeGameDef.title)}">
              <span>${activeGameDef.emoji}</span>
              <span class="arcade-mgb-title-text">${escHtml(shortGameTitle)}</span>
            </div>
            ${
              activeEscapeMeta
                ? `
              <button type="button" class="arcade-mgb-sfx" id="arcade-mobile-study-btn" aria-label="Study Unit Lessons" title="Study Unit Lessons" style="width:auto;padding:0 8px;gap:4px;color:#93c5fd;border-color:rgba(96,165,250,0.45);">
                <i class="fa-solid fa-book-open" aria-hidden="true"></i><span style="font-size:0.72rem;font-weight:800;">Unit</span>
              </button>
              <button type="button" class="arcade-mgb-sfx" id="arcade-mobile-share-btn" aria-label="Copy Share Link" title="Copy Share Link" style="width:auto;padding:0 8px;gap:4px;color:#fde047;border-color:rgba(250,204,21,0.45);">
                <i class="fa-solid fa-share-nodes" aria-hidden="true"></i><span style="font-size:0.72rem;font-weight:800;">Share</span>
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
        ${isPlayingGame ? activeProtoFeedbackHtml : ''}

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

    // Fast Course Picker (My Classes chips + stage pills + live search)
    const fastSearchEl = container.querySelector('#arcade-course-search');
    const quickTrayEl = container.querySelector('#arcade-quick-courses');
    let ghStageFilter = 'all';
    const enforceKs1Nav = Boolean(isKs1Context || isKs1ActiveContext(unitId, unitData));
    const enforceKs2Nav = !enforceKs1Nav && Boolean(isKs2Context || isKs2ActiveContext(unitId, unitData));
    const allowedNavGroups = enforceKs1Nav ? ['KS1'] : enforceKs2Nav ? ['KS2'] : ['GCSE', 'KS3', 'KS2'];
    const allNavCourses = ARCADE_COURSE_DIRECTORY.filter(
      (c) => isUnitAllowedForSchool(c.id) && allowedNavGroups.includes(c.group),
    );
    const paintQuickCourseTray = () => {
      if (!quickTrayEl) return;
      const q = (fastSearchEl?.value || '').trim().toLowerCase();
      if (!q && ghStageFilter === 'all') {
        quickTrayEl.hidden = true;
        quickTrayEl.innerHTML = '';
        return;
      }
      const list = allNavCourses.filter((c) => {
        if (ghStageFilter !== 'all' && c.group !== ghStageFilter) return false;
        if (!q) return true;
        return `${c.title} ${c.id} ${c.group}`.toLowerCase().includes(q);
      });
      quickTrayEl.hidden = false;
      if (!list.length) {
        quickTrayEl.innerHTML = `<span class="gh-fast-empty">No matching ${isKs2Context ? 'topics' : 'courses'}.</span>`;
        return;
      }
      quickTrayEl.innerHTML = list
        .slice(0, 18)
        .map(
          (c) =>
            `<button type="button" class="gh-fast-chip${c.id === unitId ? ' is-active' : ''}" data-gh-quick-unit="${escHtml(c.id)}">
              <span class="gh-fast-group">${escHtml(c.group)}</span>
              <span>${escHtml(c.title)}</span>
            </button>`,
        )
        .join('');
    };

    container.querySelectorAll('[data-gh-stage-pill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ghStageFilter = btn.getAttribute('data-gh-stage-pill') || 'all';
        container.querySelectorAll('[data-gh-stage-pill]').forEach((b) => {
          b.setAttribute('aria-pressed', b.getAttribute('data-gh-stage-pill') === ghStageFilter ? 'true' : 'false');
        });
        paintQuickCourseTray();
      });
    });
    if (fastSearchEl) {
      fastSearchEl.addEventListener('input', paintQuickCourseTray);
    }
    container.querySelectorAll('[data-gh-quick-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextUnitId = btn.getAttribute('data-gh-quick-unit');
        if (!nextUnitId || nextUnitId === unitId) return;
        arcadeAudio.move();
        renderArcadeView({
          unitId: nextUnitId,
          lessonScope: 'all',
          game: 'lobby',
          fromGlobal: Boolean(options?.fromGlobal),
        });
      });
    });
    quickTrayEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gh-quick-unit]');
      if (!btn) return;
      const nextUnitId = btn.getAttribute('data-gh-quick-unit');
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
        window.switchView('escape-rooms', null, false);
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
        if (typeof window !== 'undefined' && window.innerWidth <= 932) return;
        const root = document.documentElement;
        if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
        else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      }
    });

    if (typeof document !== 'undefined' && isPlayingGame) {
      arcadeFullscreenListener = syncFullscreenBtn;
      document.addEventListener('fullscreenchange', arcadeFullscreenListener);
    }

    const openStudyUnit = () => {
      cleanupArcadeZone();
      window.switchView?.('lessons', unitId);
    };
    container.querySelector('#arcade-study-unit-btn')?.addEventListener('click', openStudyUnit);
    container.querySelector('#arcade-mobile-study-btn')?.addEventListener('click', openStudyUnit);
    container.querySelector('#arcade-share-mission-btn')?.addEventListener('click', (e) => {
      if (activeEscapeMeta) copyEscapeRoomShareLink(activeEscapeMeta, unitId, e.currentTarget);
    });
    container.querySelector('#arcade-mobile-share-btn')?.addEventListener('click', (e) => {
      if (activeEscapeMeta) copyEscapeRoomShareLink(activeEscapeMeta, unitId, e.currentTarget);
    });

    const protoFbPanel = container.querySelector('#arcade-prototype-feedback-panel');
    if (protoFbPanel) {
      bindLabFeedbackContainer(protoFbPanel);
      const toggleProtoFb = () => {
        const nextOpen = protoFbPanel.hidden;
        protoFbPanel.hidden = !nextOpen;
        container.querySelector('#arcade-prototype-feedback-btn')?.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        container.querySelector('#arcade-mobile-feedback-btn')?.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      };
      container.querySelector('#arcade-prototype-feedback-btn')?.addEventListener('click', toggleProtoFb);
      container.querySelector('#arcade-mobile-feedback-btn')?.addEventListener('click', toggleProtoFb);
      container.querySelector('#arcade-proto-fb-close')?.addEventListener('click', () => {
        protoFbPanel.hidden = true;
        container.querySelector('#arcade-prototype-feedback-btn')?.setAttribute('aria-expanded', 'false');
        container.querySelector('#arcade-mobile-feedback-btn')?.setAttribute('aria-expanded', 'false');
      });
    }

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
      renderLobbyGrid(viewport, pools);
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
          embeddedInArcade: true,
          onRoundComplete: () => {
            if (!activeEscapeMeta) awardArcadeRoundXp(unitId);
          },
        });
        activeGameCleanup = wrapMountResultCleanup(rawCleanup, stageEl);
      }
    }

    isInternalArcadeMutating = false;
    bindArcadeDisconnectGuards(container, shellEl, mountedStageEl);
  }

  function renderLobbyGrid(viewport, pools) {
    if (!viewport) return;

    const weakSpotWord = isKs2Context ? 'tricky spots' : 'weak spots';
    const lexiconDef = isArcadeGameAllowedForSchool('lexicon_forge')
      ? ARCADE_GAMES_CATALOG.find((g) => g.id === 'lexicon_forge')
      : null;
    const lexiconGame = lexiconDef ? getArcadeGameMeta(lexiconDef, isKs2Context) : null;
    const lexiconBest = getArcadePersonalBest(unitId, 'lexicon_forge', currentScope);
    const siegeDef = isArcadeGameAllowedForSchool('siege')
      ? ARCADE_GAMES_CATALOG.find((g) => g.id === 'siege')
      : null;
    const siegeGame = siegeDef ? getArcadeGameMeta(siegeDef, isKs2Context) : null;
    const coreGames = ARCADE_GAMES_CATALOG.filter(
      (g) => g.id !== 'siege' && g.id !== 'lexicon_forge' && isArcadeGameAllowedForSchool(g.id),
    );
    const siegeBest = getArcadePersonalBest(unitId, 'siege', currentScope);

    const lexiconFlagshipHtml = lexiconGame
      ? `
        <article class="gh-card gh-card--flagship gh-card--lexicon-forge is-solo" aria-label="Latest game: ${escHtml(lexiconGame.title)}">
          <div class="gh-lexicon-body">
            <div class="gh-flagship-meta">
              <div class="gh-flagship-eyebrow-group">
                <span class="gh-flagship-eyebrow is-latest-badge">
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  New · Latest Game
                </span>
                <span class="gh-flagship-eyebrow is-lexicon">
                  <i class="fa-solid fa-spell-check" aria-hidden="true"></i>
                  ${isKs2Context ? 'Start Here · Listen, Snap & Spell' : 'Start Here · Speech-to-Print Spelling'}
                </span>
              </div>
              ${
                lexiconBest > 0
                  ? `<span class="gh-pb-pill has-score"><i class="fa-solid fa-trophy" aria-hidden="true"></i> Best: ${lexiconBest.toLocaleString()}</span>`
                  : `<span class="gh-lexicon-nudge"><i class="fa-solid fa-volume-high" aria-hidden="true"></i> Audio-First · Zero Timers</span>`
              }
            </div>
            <h3>
              <button type="button" class="gh-card-launch" data-launch="${escHtml(lexiconGame.id)}">${escHtml(lexiconGame.title)}</button>
            </h3>
            <p>${escHtml(lexiconGame.desc)}</p>
          </div>
          <footer class="gh-card-footer">
            <span class="gh-count-meta">
              <i class="fa-solid fa-book-open" aria-hidden="true"></i> ${escHtml(lexiconGame.countFn(pools))}
            </span>
            <span class="gh-play-cue">${isKs2Context ? 'Play New Game' : 'Try Latest Game'} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
          </footer>
        </article>
      `
      : '';

    const siegeFlagshipHtml = siegeGame
      ? `
        <article class="gh-card gh-card--flagship gh-card--siege is-solo">
          <div class="gh-siege-body">
            <div class="gh-flagship-meta">
              <span class="gh-flagship-eyebrow">
                <i class="fa-solid fa-chess-rook" aria-hidden="true"></i>
                ${isKs2Context ? 'Tower Defence Adventure' : 'Endless Campaign · Season Ladder'}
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

    const hasAnyCoreOrSiege = Boolean(lexiconFlagshipHtml || siegeFlagshipHtml || coreGames.length > 0);
    viewport.innerHTML = `
      ${
        lexiconFlagshipHtml || siegeFlagshipHtml
          ? `<section class="gh-spotlight-row has-one" aria-label="Featured">
              ${lexiconFlagshipHtml}
              ${siegeFlagshipHtml}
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
    `;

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
        const prevPreview = url.searchParams.get('preview');
        const prevUnlock = url.searchParams.get('unlock');
        const prevRoom = url.searchParams.get('room');
        url.pathname = getEscapeRoomCleanPath(activeEscape);
        url.search = '';
        if (unitId && unitId !== activeEscape.defaultUnitId) {
          url.searchParams.set('unit', unitId);
        }
        if (prevPreview) url.searchParams.set('preview', prevPreview);
        if (prevUnlock) url.searchParams.set('unlock', prevUnlock);
        if (prevRoom) url.searchParams.set('room', prevRoom);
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
