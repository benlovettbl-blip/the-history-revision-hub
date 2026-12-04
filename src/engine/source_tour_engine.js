/**
 * Guided Documentary Source Tour Engine — The History Revision Hub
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
  'great_war',
  'great_war_part2',
  'the_shoah',
  'eee',
  'anglo_saxon_norman',
  'henry_viii_ministers',
  'cold_war',
  'gcse_cold_war',
  'american_west',
  'aqa_germany',
  'cme_new',
  'usa',
  'migrants_britain',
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
  'masterpiece_gallery',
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

/**
 * Finds a registered Guided Documentary Tour for a given source image URL or ID.
 */
export function getSourceTourForAsset(imageUrl = '', sourceId = '') {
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
    const activeUnit = typeof window !== 'undefined' ? String(window.currentUnitId || '').trim() : '';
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
  }
  return null;
}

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

export function stopActiveSourceTourAudio() {
  if (activeTourAudioEl && !activeTourAudioEl.paused) {
    try {
      activeTourAudioEl.pause();
    } catch (_) {}
  }
}

function pauseAllOtherPageAudio(exceptAudio = null) {
  if (window.speechSynthesis && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  document.querySelectorAll('audio').forEach((el) => {
    if (el !== exceptAudio && !el.paused) {
      try {
        el.pause();
      } catch (_) {}
    }
  });
  // Also pause any floating global Audio object tracked on window
  for (const k of ['currentNarrativeAudio', '_activeStudioAudio', '__hrhCurrentAudio']) {
    const a = window[k];
    if (a && a !== exceptAudio && typeof a.pause === 'function') {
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
      if (activeTourAudioEl && e.target instanceof HTMLMediaElement && e.target !== activeTourAudioEl) {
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
    .hrh-tour-modal {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      max-width: 100vw;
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
    .hrh-tour-header-play {
      display: none;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-header {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(180deg, rgba(2, 6, 23, 0.86) 0%, rgba(2, 6, 23, 0.45) 68%, rgba(2, 6, 23, 0) 100%);
      border-bottom-color: transparent;
      padding: 14px 20px 26px;
    }
    .hrh-tour-dialog.is-visual-only .hrh-tour-header-play {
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
      will-change: transform;
      backface-visibility: hidden;
      user-select: none;
      -webkit-user-drag: none;
    }
    .hrh-tour-vignette {
      position: absolute;
      inset: 0;
      pointer-events: none;
      box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.45);
    }
    .hrh-tour-subtitle-bar {
      background: #1e293b;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
      padding: 10px 28px;
      height: 78px;
      flex-shrink: 0;
      box-sizing: border-box;
      overflow-y: auto;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      font-size: 1.06rem;
      line-height: 1.42;
      color: #f8fafc;
      font-weight: 500;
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
    .hrh-mobile-cameo-pill {
      display: none !important;
    }
    @media (max-width: 768px) {
      .hrh-mobile-cameo-pill {
        display: inline-flex !important;
      }
      .hrh-tour-header {
        padding: 10px 12px;
        gap: 8px;
      }
      .hrh-tour-mode-btn span {
        display: none;
      }
      .hrh-tour-mode-btn {
        padding: 6px 9px;
      }
    }
    @media (max-width: 640px) {
      .hrh-tour-title { font-size: 0.9rem; }
      .hrh-tour-subtitle-bar { font-size: 0.88rem; padding: 8px 12px; height: 84px; }
      .hrh-tour-controls { padding: 8px 12px 10px; gap: 7px; }
      .hrh-tour-transport { flex-wrap: wrap; gap: 8px; }
      .hrh-tour-progress { order: 10; flex: 1 1 100%; }
      .hrh-tour-credit { font-size: 0.68rem; }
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
    return saved === 'visual' ? 'visual' : 'full';
  } catch (_) {
    return 'full';
  }
}

export function openSourceTour(tourId) {
  const tour = SOURCE_TOUR_REGISTRY[tourId];
  if (!tour) return;

  closeSourceTour();
  ensureTourStyles();
  pauseAllOtherPageAudio();

  const solemn = isSolemnTour(tour);
  let viewMode = getSavedTourViewMode(); // 'full' (Words & Controls) | 'visual' (Visual Only)

  const modal = document.createElement('dialog');
  modal.className = 'hrh-tour-modal';
  modal.setAttribute('aria-labelledby', 'hrh-tour-modal-title');

  const imgUrl = getAssetUrl(tour.image);
  const audioUrl = getAssetUrl(tour.audio);
  const canFullscreen = Boolean(document.fullscreenEnabled || modal.requestFullscreen);

  modal.innerHTML = `
    <div class="hrh-tour-dialog ${viewMode === 'visual' ? 'is-visual-only' : ''} ${solemn ? 'is-solemn' : ''}">
      <div class="hrh-tour-header">
        <div class="hrh-tour-header-title-wrap">
          <div class="hrh-tour-eyebrow">${tour.eyebrow}${tour.voice ? ` • ${tour.voice}` : ''}</div>
          <h1 id="hrh-tour-modal-title" class="hrh-tour-title">${tour.title}</h1>
        </div>
        <div class="hrh-tour-header-actions">
          <button type="button" class="hrh-tour-btn hrh-tour-header-play" data-tour-header-play ${viewMode === 'visual' ? 'autofocus' : ''} title="Play / Pause (Space)">
            <i class="fa-solid fa-play"></i><span>Play</span>
          </button>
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
      <div class="hrh-tour-stage">
        <img class="hrh-tour-img" src="${imgUrl}" alt="${tour.title}" />
        <div class="hrh-tour-vignette"></div>
      </div>
      <div class="hrh-tour-subtitle-bar is-idle" aria-live="polite">Press Play or Space to begin the Guided Source Tour&hellip;</div>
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
          <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-replay title="Restart from beginning">
            <i class="fa-solid fa-redo"></i>
          </button>
          <button type="button" class="hrh-tour-btn hrh-tour-btn-secondary" data-tour-pause-predict aria-pressed="false" title="Auto-pause between beats for class questioning (Pause & Predict)">
            <i class="fa-solid fa-chalkboard-user"></i><span>Pause &amp; Predict</span>
          </button>
          <input type="range" class="hrh-tour-progress" min="0" max="${tour.durationSec}" step="0.1" value="0" aria-label="Tour playback progress" />
          <div class="hrh-tour-time">0:00 / ${fmtTime(tour.durationSec)}</div>
        </div>
        <div class="hrh-tour-credit">${tour.credit} • Keys: Space (Play/Pause), ←/→ (Chapters), V (Visual Only / Words), F (Fullscreen), Esc (Close)</div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  if (typeof modal.showModal === 'function') {
    modal.showModal();
  } else {
    modal.setAttribute('open', '');
  }

  const dialogEl = modal.querySelector('.hrh-tour-dialog');
  const headerEl = modal.querySelector('.hrh-tour-header');
  const stageEl = modal.querySelector('.hrh-tour-stage');
  const imgEl = modal.querySelector('.hrh-tour-img');
  const subtitleEl = modal.querySelector('.hrh-tour-subtitle-bar');
  const playBtn = modal.querySelector('[data-tour-play]');
  const headerPlayBtn = modal.querySelector('[data-tour-header-play]');
  const replayBtn = modal.querySelector('[data-tour-replay]');
  const pausePredictBtn = modal.querySelector('[data-tour-pause-predict]');
  const fullscreenBtn = modal.querySelector('[data-tour-fullscreen]');
  const modeBtns = Array.from(modal.querySelectorAll('[data-tour-mode]'));
  const progressEl = modal.querySelector('.hrh-tour-progress');
  const timeEl = modal.querySelector('.hrh-tour-time');
  const closeBtn = modal.querySelector('.hrh-tour-close');
  const chapterBtns = Array.from(modal.querySelectorAll('.hrh-tour-chapter-btn'));

  const audio = new Audio(audioUrl);
  audio.preload = 'auto';
  activeTourAudioEl = audio;
  window.__hrhActiveTourAudio = audio;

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
      }, 2400);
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

  const updateFullscreenIcon = () => {
    if (!fullscreenBtn) return;
    const isFs = document.fullscreenElement === modal;
    fullscreenBtn.innerHTML = isFs
      ? '<i class="fa-solid fa-compress"></i>'
      : '<i class="fa-solid fa-expand"></i>';
    fullscreenBtn.title = isFs ? 'Exit Browser Fullscreen (F)' : 'Browser Fullscreen (F)';
  };

  const toggleBrowserFullscreen = () => {
    if (!canFullscreen) return;
    if (document.fullscreenElement === modal) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      modal.requestFullscreen?.().catch(() => {});
    }
  };

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleBrowserFullscreen();
    });
  }
  document.addEventListener('fullscreenchange', updateFullscreenIcon);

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

  const fmtCamTransform = (cam) =>
    `translate3d(${cam.dx.toFixed(1)}px, ${cam.dy.toFixed(1)}px, 0) scale(${cam.scale.toFixed(4)})`;

  const readLiveCam = () => {
    try {
      const raw = window.getComputedStyle(imgEl).transform;
      if (raw && raw !== 'none' && typeof DOMMatrix === 'function') {
        const m = new DOMMatrix(raw);
        if (Number.isFinite(m.a) && m.a > 0) {
          return { dx: m.e, dy: m.f, scale: m.a };
        }
      }
    } catch (_) {}
    return { ...currentCam };
  };

  const clampCamForScale = (dx, dy, scale) => {
    const stageW = stageEl?.clientWidth || 0;
    const stageH = stageEl?.clientHeight || 0;
    const natW = imgEl?.naturalWidth || 0;
    const natH = imgEl?.naturalHeight || 0;
    if (!stageW || !stageH || !natW || !natH) return { dx: 0, dy: 0, scale };
    const fitRatio = Math.min(stageW / natW, stageH / natH);
    const baseW = imgEl.offsetWidth > 0 ? imgEl.offsetWidth : natW * fitRatio;
    const baseH = imgEl.offsetHeight > 0 ? imgEl.offsetHeight : natH * fitRatio;
    const maxDx = Math.max(0, (baseW * scale - stageW) / 2);
    const maxDy = Math.max(0, (baseH * scale - stageH) / 2);
    return {
      dx: Math.max(-maxDx, Math.min(maxDx, dx)),
      dy: Math.max(-maxDy, Math.min(maxDy, dy)),
      scale,
    };
  };

  const computeCameraState = (beat) => {
    const scale = Math.max(1, Number(beat?.scale) || 1.85);
    if (scale <= 1.04) return { dx: 0, dy: 0, scale: 1 };
    const ox = Math.max(0, Math.min(100, Number(beat.originX ?? 50))) / 100;
    const oy = Math.max(0, Math.min(100, Number(beat.originY ?? 50))) / 100;

    const stageW = stageEl?.clientWidth || 0;
    const stageH = stageEl?.clientHeight || 0;
    const natW = imgEl?.naturalWidth || 0;
    const natH = imgEl?.naturalHeight || 0;

    if (!stageW || !stageH || !natW || !natH) {
      return { dx: 0, dy: 0, scale };
    }

    const fitRatio = Math.min(stageW / natW, stageH / natH);
    const baseW = imgEl.offsetWidth > 0 ? imgEl.offsetWidth : natW * fitRatio;
    const baseH = imgEl.offsetHeight > 0 ? imgEl.offsetHeight : natH * fitRatio;

    const idealDx = (0.5 - ox) * baseW * scale;
    const idealDy = (0.5 - oy) * baseH * scale;
    return clampCamForScale(idealDx, idealDy, scale);
  };

  const glideCameraTo = (target, { instant = false, pullingBack = false } = {}) => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = activeCamAnim ? readLiveCam() : { ...currentCam };

    if (activeCamAnim) {
      try {
        activeCamAnim.cancel();
      } catch (_) {}
      activeCamAnim = null;
    }

    const samePos =
      Math.abs(target.dx - from.dx) < 0.8 &&
      Math.abs(target.dy - from.dy) < 0.8 &&
      Math.abs(target.scale - from.scale) < 0.008;

    if (instant || prefersReduced || samePos || typeof imgEl.animate !== 'function') {
      currentCam = { ...target };
      imgEl.style.transform = fmtCamTransform(target);
      return;
    }

    const stageSpan = Math.max(stageEl?.clientWidth || 900, stageEl?.clientHeight || 500, 500);
    const panFrac = Math.hypot(target.dx - from.dx, target.dy - from.dy) / stageSpan;
    const scaleDelta = Math.abs(target.scale - from.scale);

    const duration = pullingBack
      ? Math.round(Math.min(3400, Math.max(2400, 2200 + scaleDelta * 450 + panFrac * 500)))
      : Math.round(Math.min(3200, Math.max(1850, 1750 + panFrac * 1100 + scaleDelta * 550)));

    const keyframes = [{ transform: fmtCamTransform(from) }];
    if (!pullingBack && from.scale > 1.55 && target.scale > 1.55 && panFrac > 0.36) {
      const midScale = Math.max(1.25, Math.min(from.scale, target.scale) * 0.84);
      const midCam = clampCamForScale((from.dx + target.dx) / 2, (from.dy + target.dy) / 2, midScale);
      keyframes.push({ transform: fmtCamTransform(midCam), offset: 0.5 });
    }
    keyframes.push({ transform: fmtCamTransform(target) });

    currentCam = { ...target };
    const anim = imgEl.animate(keyframes, {
      duration,
      easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)',
      fill: 'forwards',
    });
    activeCamAnim = anim;
    anim.onfinish = () => {
      if (activeCamAnim !== anim) return;
      imgEl.style.transform = fmtCamTransform(target);
      try {
        anim.cancel();
      } catch (_) {}
      activeCamAnim = null;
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

  const applyBeat = (idx, { instant = false } = {}) => {
    const beat = tour.beats[idx] || tour.beats[0];
    if (!beat) return;
    cancelIntroHold();
    const pullingBack = Boolean(beat.isPullBack) || (currentBeatIdx > 0 && (Number(beat.scale) || 1) <= 1.04);
    currentBeatIdx = idx;
    glideCameraTo(computeCameraState(beat), { instant, pullingBack });
    subtitleEl.textContent = beat.subtitle;
    chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
  };

  const startWithEstablishingShot = (startZoomTimer = true) => {
    const beat0 = tour.beats[0];
    if (!beat0) return;
    cancelIntroHold();
    currentBeatIdx = 0;
    if (hasStartedPlayback) {
      subtitleEl.classList.remove('is-idle');
      subtitleEl.textContent = beat0.subtitle;
    } else {
      subtitleEl.classList.add('is-idle');
      subtitleEl.textContent = 'Press Play or Space to begin the Guided Source Tour…';
    }
    chapterBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === 0));
    glideCameraTo({ dx: 0, dy: 0, scale: 1 }, { instant: true });
    const b0Scale = Number(beat0.scale) || 1;
    if (startZoomTimer && b0Scale > 1.08) {
      introHoldActive = true;
      introHoldTimer = setTimeout(() => {
        introHoldTimer = null;
        introHoldActive = false;
        if (currentBeatIdx === 0 && !audio.paused) {
          glideCameraTo(computeCameraState(beat0));
        }
      }, 2200);
    }
  };

  imgEl.addEventListener('load', () => {
    if (hasStartedPlayback && currentBeatIdx >= 0 && !introHoldActive) applyBeat(currentBeatIdx, { instant: true });
  });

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
      if (hasStartedPlayback && currentBeatIdx >= 0 && !introHoldActive && !activeCamAnim && tour.beats[currentBeatIdx]) {
        glideCameraTo(computeCameraState(tour.beats[currentBeatIdx]), { instant: true });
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
    wakeVisualChrome();
  };

  const togglePlayPause = () => {
    if (audio.paused) {
      pauseAllOtherPageAudio(audio);
      const startingFromBeginning = !hasStartedPlayback || audio.ended || audio.currentTime === 0;
      if (audio.ended) audio.currentTime = 0;
      revealTourNarration();
      if (startingFromBeginning) {
        startWithEstablishingShot(true);
      }
      audio.play().catch(() => {});
    } else {
      cancelIntroHold();
      audio.pause();
    }
  };

  const jumpToBeat = (idx) => {
    const clamped = Math.max(0, Math.min(tour.beats.length - 1, idx));
    const beat = tour.beats[clamped];
    if (!beat) return;
    revealTourNarration();
    audio.currentTime = beat.startSec;
    applyBeat(clamped);
    if (audio.paused) {
      pauseAllOtherPageAudio(audio);
      audio.play().catch(() => {});
    }
  };

  audio.addEventListener('loadedmetadata', () => {
    if (audio.duration && Number.isFinite(audio.duration)) {
      progressEl.max = String(audio.duration);
      timeEl.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
    }
  });

  audio.addEventListener('timeupdate', () => {
    const dur = Number.isFinite(audio.duration) ? audio.duration : tour.durationSec;
    progressEl.value = String(audio.currentTime);
    timeEl.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(dur)}`;
    syncBeatToTime(audio.currentTime);
  });

  audio.addEventListener('play', updatePlayButton);
  audio.addEventListener('pause', updatePlayButton);
  audio.addEventListener('ended', () => {
    updatePlayButton();
    imgEl.style.transformOrigin = '50% 50%';
    glideCameraTo({ dx: 0, dy: 0, scale: 1 }, { pullingBack: true });
  });

  playBtn.addEventListener('click', togglePlayPause);
  if (headerPlayBtn) {
    headerPlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayPause();
    });
  }
  if (stageEl) {
    stageEl.addEventListener('click', () => {
      if (viewMode === 'visual') {
        togglePlayPause();
      }
    });
  }

  replayBtn.addEventListener('click', () => {
    pauseAllOtherPageAudio(audio);
    revealTourNarration();
    audio.currentTime = 0;
    startWithEstablishingShot(true);
    audio.play().catch(() => {});
  });

  progressEl.addEventListener('input', () => {
    const t = Number(progressEl.value);
    audio.currentTime = t;
    if (t > 0) revealTourNarration();
    syncBeatToTime(t);
  });

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpToBeat(Number(btn.dataset.beatIdx));
    });
  });

  // Teacher Whiteboard Clicker & Keyboard Navigation (Space, Left/Right, V, F; Esc handled natively by <dialog>)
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
    cancelIntroHold();
    clearChromeIdleTimer();
    if (stageResizeObserver) {
      try {
        stageResizeObserver.disconnect();
      } catch (_) {}
      stageResizeObserver = null;
    }
    if (activeCamAnim) {
      try {
        activeCamAnim.cancel();
      } catch (_) {}
      activeCamAnim = null;
    }
    try {
      audio.pause();
      audio.src = '';
    } catch (_) {}
    if (activeTourAudioEl === audio) activeTourAudioEl = null;
    if (window.__hrhActiveTourAudio === audio) window.__hrhActiveTourAudio = null;
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('fullscreenchange', updateFullscreenIcon);
    if (document.fullscreenElement === modal) {
      document.exitFullscreen?.().catch(() => {});
    }
    if (modal.open && typeof modal.close === 'function') {
      try {
        modal.close();
      } catch (_) {}
    }
    modal.remove();
  };

  startWithEstablishingShot(false);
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

  const audio = new Audio(getAssetUrl(tour.audio));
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
