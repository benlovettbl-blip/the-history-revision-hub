/**
 * HistoryStep Museum V2 Engine
 *
 * - Supports both Single-Unit 6-Object Mode and Full Museum Mode (ALL).
 * - Calm Galleries & Timeline browsing, Hide Label, tailored object chapters,
 *   prose provenance drawers, and multi-course lesson bridges.
 * - Zero gamification, zero fixed boilerplate boxes, KS2-safeguarded, Modern Web Guidance compliant.
 */

import './museum_v2.css';
import { getAssetUrl, resolveAudioUrl } from './assets.js';
import { hasOnlyKs1PinnedUnits, isKs1ActiveContext, isKs1PortalSession, isKs1UnitId } from '../utils/ks1_mode.js';
import { isKs2ActiveContext, isKs2PortalSession, isKs2UnitId } from '../utils/ks2_mode.js';
import { getShortUnitTitle } from '../data/unit_titles.js';
import { openKs1MuseumObject, renderKs1MuseumView } from './ks1_museum_view.js';
import {
  getAllMuseumV2UnitIds,
  getMuseumV2ExhibitById,
  getMuseumV2Exhibits,
  getMuseumV2UnitMeta,
  loadMuseumV2AudioCloseLook,
  MUSEUM_V2_ERAS,
  MUSEUM_V2_WINGS,
} from '../data/museum_v2/pilot_curated.js';
import {
  getUkVenuesForUnit,
  renderSeeItRealSection,
} from './see_it_real_hub.js';

const MUSEUM_TOUR_SPEED_KEY = 'hh_museum_tour_speed';
const MUSEUM_TOUR_CC_KEY = 'hh_museum_tour_cc';
const MUSEUM_SPEED_STEPS = [0.85, 1, 1.15];

function loadSavedMuseumSpeed() {
  try {
    const val = Number(window.localStorage.getItem(MUSEUM_TOUR_SPEED_KEY));
    if (MUSEUM_SPEED_STEPS.includes(val)) return val;
  } catch (_) {}
  return 1;
}

function saveMuseumSpeed(val) {
  try {
    window.localStorage.setItem(MUSEUM_TOUR_SPEED_KEY, String(val));
  } catch (_) {}
}

function loadSavedMuseumCc() {
  try {
    return window.localStorage.getItem(MUSEUM_TOUR_CC_KEY) === '1';
  } catch (_) {}
  return false;
}

function saveMuseumCc(on) {
  try {
    window.localStorage.setItem(MUSEUM_TOUR_CC_KEY, on ? '1' : '0');
  } catch (_) {}
}

const state = {
  unitScope: 'ALL', // 'ALL' or specific unitId
  view: 'galleries', // 'galleries' | 'timeline' | 'uk'
  wing: 'all',
  era: 'all',
  keyStage: 'all',
  ukFreeOnly: false,
  initialVenueId: '',
  pilotOnly: false,
  activeExhibitId: null,
  hideLabelMode: false,
  notesDrawerOpen: false,
  tourAudio: null,
  tourBeatIdx: 0,
  tourHasStarted: false,
  tourPlaying: false,
  tourEnded: false,
  tourCcOpen: loadSavedMuseumCc(),
  tourSpeed: loadSavedMuseumSpeed(),
  pendingKs2AllScope: false,
  activeKs2AllScope: false,
};

function formatTimeSec(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function stopTourAudio() {
  if (state.tourAudio) {
    try {
      state.tourAudio.pause();
      state.tourAudio.onended = null;
      state.tourAudio.ontimeupdate = null;
      state.tourAudio.src = '';
    } catch (_) {}
    state.tourAudio = null;
  }
  state.tourPlaying = false;
}

function pauseAllOtherPageAudio() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('audio').forEach((a) => {
    if (a !== state.tourAudio && !a.paused) {
      try {
        a.pause();
      } catch (_) {}
    }
  });
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isStaffModeDomActive() {
  return typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('staff-mode-active'));
}

function isUnitLockedMode() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return (
      params.get('locked') === 'true' ||
      params.get('mode') === 'pupil' ||
      params.get('safeguard') === 'true'
    );
  } catch (_) {
    return false;
  }
}

function isKs1Scope(explicitUnitId = '') {
  if (isKs1PortalSession()) return true;
  const clean = String(explicitUnitId || '').trim();
  if (clean && clean !== 'ALL' && isKs1UnitId(clean)) return true;
  if (isStaffModeDomActive()) return false;
  return Boolean(hasOnlyKs1PinnedUnits() || isKs1ActiveContext(clean));
}

function isKs2Scope(explicitUnitId = '') {
  if (isKs1Scope(explicitUnitId)) return false;
  if (isKs2PortalSession()) return true;
  if (isStaffModeDomActive()) return false;
  const clean = String(explicitUnitId || '').trim();
  if ((!clean || clean === 'ALL') && state.activeKs2AllScope) return true;
  return Boolean((clean && clean !== 'ALL' && isKs2UnitId(clean)) || isKs2ActiveContext(clean));
}

function getActiveItems() {
  const ks2Only = isKs2Scope(state.unitScope === 'ALL' ? '' : state.unitScope);
  const pool = getMuseumV2Exhibits({ unitId: state.unitScope, ks2Only });
  // Single-unit mode hides the Full-Museum filter bar, so never hide a unit's 6 exhibits behind stale filters.
  if (state.unitScope !== 'ALL') return pool;
  return pool.filter((ex) => {
    if (state.pilotOnly && !ex.isCuratedV2) return false;
    if (state.ukFreeOnly && !(ex.isUkFreeMuseum && ex.isVisitableUkMuseum)) return false;
    if (state.wing !== 'all' && ex.wing !== state.wing) return false;
    if (state.era !== 'all' && ex.era !== state.era) return false;
    if (!ks2Only && state.keyStage !== 'all' && ex.keyStage !== state.keyStage) return false;
    return true;
  });
}

function renderImgHtml(ex, idAttr = '') {
  const imgUrl = escapeHtml(getAssetUrl(ex.image));
  const idStr = idAttr ? `id="${idAttr}"` : '';
  const imgTag = `<img ${idStr} src="${imgUrl}" alt="${escapeHtml(ex.alt || ex.title)}" loading="lazy" decoding="async" />`;
  return ex.lightBackdrop ? `<div class="mv2-archival-mat">${imgTag}</div>` : imgTag;
}

function formatLocationBadge(ex) {
  const raw = String(ex?.journeySummary || '').trim();
  const stripped = raw
    .replace(/^\d+\s+(?:verified\s+|stamped\s+)?(?:stops|origins|routes)\s*[·•]\s*/i, '')
    .replace(/^Single\s+site\s*[·•–—-]\s*/i, '')
    .trim();
  if (!stripped || /^[\d,]+\s*km$/i.test(stripped) || /^global sea route$/i.test(stripped)) {
    return ex?.location?.place || ex?.unitTitle || '';
  }
  return stripped;
}

function exhibitHasStoryTour(ex) {
  return Boolean(ex?.storyTour && Array.isArray(ex.storyTour.beats) && ex.storyTour.beats.length > 0);
}

function isCinemaModeActive(ex) {
  return exhibitHasStoryTour(ex) && !state.hideLabelMode;
}

function syncCinemaDrawerUi(ex) {
  const stageEl = document.getElementById('mv2-dlg-stage');
  const bodyEl = document.getElementById('mv2-dlg-body');
  const notesBtn = document.getElementById('mv2-btn-notes');
  const notesSep = document.getElementById('mv2-notes-sep');
  const tourNotesBtn = document.getElementById('mv2-tour-notes-btn');
  const cinema = isCinemaModeActive(ex);
  const isDesktop = typeof window === 'undefined' ? true : window.innerWidth > 980;

  if (stageEl) {
    stageEl.classList.toggle('is-cinema-mode', cinema);
    stageEl.classList.toggle('is-notes-open', Boolean(cinema && state.notesDrawerOpen));
  }
  if (bodyEl) {
    bodyEl.inert = Boolean(cinema && isDesktop && !state.notesDrawerOpen);
  }
  if (notesBtn) {
    notesBtn.style.display = cinema ? '' : 'none';
    notesBtn.setAttribute('aria-expanded', String(Boolean(cinema && state.notesDrawerOpen)));
    notesBtn.textContent = state.notesDrawerOpen ? 'Close Notes' : 'Notes & Lessons';
  }
  if (notesSep) {
    notesSep.style.display = cinema ? '' : 'none';
  }
  if (tourNotesBtn) {
    tourNotesBtn.style.display = cinema ? '' : 'none';
    tourNotesBtn.setAttribute('aria-expanded', String(Boolean(cinema && state.notesDrawerOpen)));
    tourNotesBtn.classList.toggle('is-active', Boolean(cinema && state.notesDrawerOpen));
  }
}

function setNotesDrawerOpen(open, ex) {
  const target = Boolean(open);
  state.notesDrawerOpen = target;
  const activeEx =
    ex ||
    getMuseumV2ExhibitById(state.activeExhibitId, {
      ks2Only: isKs2Scope(state.unitScope),
      unitId: state.unitScope !== 'ALL' ? state.unitScope : '',
    });
  syncCinemaDrawerUi(activeEx);
  if (target && isCinemaModeActive(activeEx) && typeof window !== 'undefined' && window.innerWidth > 980) {
    const closeBtn = document.getElementById('mv2-drawer-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  } else if (!target && isCinemaModeActive(activeEx) && typeof window !== 'undefined' && window.innerWidth > 980) {
    const notesBtn = document.getElementById('mv2-btn-notes');
    if (notesBtn) notesBtn.focus({ preventScroll: true });
  }
}

function ensureLightboxDialog() {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById('hh-museum-v2-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'hh-museum-v2-dialog';
    dlg.className = 'mv2-dialog';
    dlg.tabIndex = -1;
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'mv2-dlg-title');
    dlg.innerHTML = `
      <div class="mv2-dlg-topbar">
        <div class="mv2-dlg-meta" id="mv2-dlg-meta"></div>
        <div class="mv2-dlg-actions">
          <button type="button" class="mv2-ghost-btn mv2-notes-toggle-btn" id="mv2-btn-notes" aria-expanded="false" aria-controls="mv2-dlg-body" style="display:none;">Notes &amp; Lessons</button>
          <span class="mv2-topbar-sep" id="mv2-notes-sep" aria-hidden="true" style="display:none;"></span>
          <button type="button" class="mv2-ghost-btn" id="mv2-btn-hidelabel" aria-pressed="false">Hide Label</button>
          <span class="mv2-topbar-sep" id="mv2-hidelabel-sep" aria-hidden="true"></span>
          <div class="mv2-nav-group" role="group" aria-label="Object navigation">
            <button type="button" class="mv2-icon-btn" id="mv2-btn-prev" aria-label="Previous object" title="Previous object">&larr;</button>
            <span class="mv2-nav-counter" id="mv2-nav-counter"></span>
            <button type="button" class="mv2-icon-btn" id="mv2-btn-next" aria-label="Next object" title="Next object">&rarr;</button>
          </div>
          <form method="dialog" style="margin:0;">
            <button type="submit" class="mv2-icon-btn mv2-close-btn" aria-label="Close" title="Close (Esc)">&times;</button>
          </form>
        </div>
      </div>
      <div class="mv2-dlg-stage" id="mv2-dlg-stage">
        <div class="mv2-dlg-left" id="mv2-dlg-left">
          <div class="mv2-left-content" id="mv2-dlg-left-content"></div>
        </div>
        <div class="mv2-dlg-body" id="mv2-dlg-body">
          <div class="mv2-dlg-stack" id="mv2-dlg-body-stack"></div>
        </div>
      </div>`;

    document.body.appendChild(dlg);

    dlg.addEventListener('cancel', (e) => {
      if (state.notesDrawerOpen && window.innerWidth > 980) {
        const ex = getMuseumV2ExhibitById(state.activeExhibitId, {
          ks2Only: isKs2Scope(state.unitScope),
          unitId: state.unitScope !== 'ALL' ? state.unitScope : '',
        });
        if (isCinemaModeActive(ex)) {
          e.preventDefault();
          setNotesDrawerOpen(false, ex);
        }
      }
    });

    dlg.addEventListener('close', () => {
      stopTourAudio();
      state.notesDrawerOpen = false;
      dlg.returnValue = '';
    });

    window.addEventListener('resize', () => {
      if (!dlg.open) return;
      const ex = getMuseumV2ExhibitById(state.activeExhibitId, {
        ks2Only: isKs2Scope(state.unitScope),
        unitId: state.unitScope !== 'ALL' ? state.unitScope : '',
      });
      if (ex) syncCinemaDrawerUi(ex);
    });

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dlg.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dlg.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) dlg.close();
    });

    dlg.querySelector('#mv2-btn-prev')?.addEventListener('click', () => {
      const items = getActiveItems();
      if (!items.length) return;
      const idx = items.findIndex((x) => x.id === state.activeExhibitId);
      openMuseumV2Exhibit(items[(idx - 1 + items.length) % items.length].id);
    });

    dlg.querySelector('#mv2-btn-next')?.addEventListener('click', () => {
      const items = getActiveItems();
      if (!items.length) return;
      const idx = items.findIndex((x) => x.id === state.activeExhibitId);
      openMuseumV2Exhibit(items[(idx + 1) % items.length].id);
    });

    dlg.querySelector('#mv2-btn-notes')?.addEventListener('click', () => {
      setNotesDrawerOpen(!state.notesDrawerOpen);
    });

    dlg.querySelector('#mv2-btn-hidelabel')?.addEventListener('click', () => {
      state.hideLabelMode = !state.hideLabelMode;
      if (state.hideLabelMode) {
        state.notesDrawerOpen = false;
      }
      const ex = getMuseumV2ExhibitById(state.activeExhibitId, {
        ks2Only: isKs2Scope(state.unitScope),
        unitId: state.unitScope !== 'ALL' ? state.unitScope : '',
      });
      if (ex) renderLightboxContent(ex, { preserveTourStage: true });
    });

    document.addEventListener('keydown', (e) => {
      if (!dlg.open) return;
      const tag = e.target?.tagName?.toLowerCase() || '';
      const isInteractiveTarget =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        tag === 'button' ||
        tag === 'a' ||
        tag === 'summary' ||
        Boolean(e.target?.isContentEditable);
      if (isInteractiveTarget) return;

      const ex = getMuseumV2ExhibitById(state.activeExhibitId, {
        ks2Only: isKs2Scope(state.unitScope),
        unitId: state.unitScope !== 'ALL' ? state.unitScope : '',
      });
      if (!ex) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (state.hideLabelMode && !state.tourHasStarted) {
          state.hideLabelMode = false;
          renderLightboxContent(ex, { preserveTourStage: true });
          return;
        }
        const playBtn = document.getElementById('mv2-tour-play');
        if (playBtn) playBtn.click();
        return;
      }

      if (e.code === 'KeyC' && exhibitHasStoryTour(ex)) {
        e.preventDefault();
        const ccBtn = document.getElementById('mv2-tour-tr-btn');
        if (ccBtn) ccBtn.click();
        return;
      }

      if (e.code === 'KeyN' && isCinemaModeActive(ex)) {
        e.preventDefault();
        setNotesDrawerOpen(!state.notesDrawerOpen, ex);
        return;
      }

      if ((e.code === 'ArrowRight' || e.code === 'ArrowLeft') && exhibitHasStoryTour(ex) && state.tourHasStarted) {
        const delta = e.code === 'ArrowRight' ? 1 : -1;
        const maxIdx = ex.storyTour.beats.length - 1;
        const nextIdx = Math.max(0, Math.min(maxIdx, state.tourBeatIdx + delta));
        if (nextIdx !== state.tourBeatIdx) {
          e.preventDefault();
          dlg.querySelector(`[data-tour-beat="${nextIdx}"]`)?.click();
        }
      }
    });
  }
  return dlg;
}

function applyTourBeatVisual(ex, beatIdx) {
  const tour = ex?.storyTour;
  if (!tour?.beats?.length) return;
  const clamped = Math.max(0, Math.min(beatIdx, tour.beats.length - 1));
  state.tourBeatIdx = clamped;
  const beat = tour.beats[clamped];
  const isSolemn = tour.tone === 'solemn' || ex.tone === 'solemn';

  const imgWrap = document.getElementById('mv2-tour-zoom-target');
  if (imgWrap) {
    imgWrap.style.transformOrigin = `${Number(beat.originX ?? 50)}% ${Number(beat.originY ?? 50)}%`;
    imgWrap.style.transform = `scale(${Number(beat.scale ?? 1)})`;
  }

  const spotEl = document.getElementById('mv2-tour-spotlight');
  if (spotEl) {
    spotEl.classList.remove('is-visible');
    if (!isSolemn && beat.spotlight) {
      const sp = beat.spotlight;
      spotEl.style.left = `${Number(sp.xPct ?? 50)}%`;
      spotEl.style.top = `${Number(sp.yPct ?? 50)}%`;
      spotEl.style.width = `${Number(sp.rxPct ?? 6) * 2}%`;
      spotEl.style.height = `${Number(sp.ryPct ?? 4) * 2}%`;
      spotEl.style.animationDelay = `${Math.max(0, Number(sp.delaySec ?? 0.9))}s`;
      // Force clean animation restart on beat change
      void spotEl.offsetWidth;
      spotEl.classList.add('is-visible');
    }
  }

  const capBar = document.getElementById('mv2-tour-caption-bar');
  if (capBar) capBar.classList.add('is-visible');

  const labelEl = document.getElementById('mv2-tour-beat-label');
  if (labelEl) {
    labelEl.textContent = state.hideLabelMode
      ? `Beat ${clamped + 1} / ${tour.beats.length}`
      : `${clamped + 1} / ${tour.beats.length} · ${beat.label}`;
  }

  document.querySelectorAll('[data-tour-beat]').forEach((btn) => {
    const idx = Number(btn.getAttribute('data-tour-beat'));
    btn.setAttribute('aria-current', idx === clamped ? 'step' : 'false');
    btn.classList.toggle('is-active', idx === clamped);
  });

  const transcriptBody = document.getElementById('mv2-tour-transcript-text');
  if (transcriptBody) {
    transcriptBody.textContent = beat.text || '';
  }
}

function updateTourPlayUi(ex) {
  const playBtn = document.getElementById('mv2-tour-play');
  const heroPlayBtn = document.getElementById('mv2-tour-hero-play');
  const endBar = document.getElementById('mv2-tour-end-bar');
  const progressEl = document.getElementById('mv2-tour-progress');
  const timeEl = document.getElementById('mv2-tour-time');
  const speedBtn = document.getElementById('mv2-tour-speed');
  const tour = ex?.storyTour;
  const isSolemn = tour?.tone === 'solemn' || ex?.tone === 'solemn';

  if (playBtn) {
    if (state.tourPlaying) {
      playBtn.innerHTML = '<span aria-hidden="true">&#10074;&#10074;</span> Pause';
      playBtn.removeAttribute('aria-label');
      playBtn.classList.add('is-playing');
    } else if (state.tourEnded) {
      playBtn.innerHTML = '<span aria-hidden="true">&#8634;</span> Replay';
      playBtn.removeAttribute('aria-label');
      playBtn.classList.remove('is-playing');
    } else if (state.tourHasStarted && state.tourAudio && state.tourAudio.currentTime > 0) {
      playBtn.innerHTML = '<span aria-hidden="true">&#9654;</span> Resume';
      playBtn.removeAttribute('aria-label');
      playBtn.classList.remove('is-playing');
    } else {
      playBtn.innerHTML = isSolemn
        ? '<span aria-hidden="true">&#9654;</span> Listen'
        : '<span aria-hidden="true">&#9654;</span> Audio Tour';
      playBtn.removeAttribute('aria-label');
      playBtn.classList.remove('is-playing');
    }
  }
  if (heroPlayBtn) {
    heroPlayBtn.classList.toggle('is-hidden', Boolean(state.tourHasStarted || state.tourPlaying));
  }
  if (endBar) {
    endBar.classList.toggle('is-visible', Boolean(state.tourEnded && !state.hideLabelMode));
  }
  if (speedBtn) {
    speedBtn.textContent = `${state.tourSpeed}×`;
    speedBtn.setAttribute('aria-label', `Playback speed ${state.tourSpeed}×`);
    speedBtn.classList.toggle('is-active', state.tourSpeed !== 1);
  }
  if (tour) {
    const cur = state.tourAudio ? state.tourAudio.currentTime || 0 : tour.beats[state.tourBeatIdx]?.startSec || 0;
    const dur = Math.max(0.1, Number(tour.durationSec) || 1);
    if (timeEl) {
      timeEl.textContent = `${formatTimeSec(cur)} / ${formatTimeSec(tour.durationSec)}`;
    }
    if (progressEl && document.activeElement !== progressEl) {
      progressEl.value = String(Math.min(dur, Math.max(0, cur)));
    }
  }
}

function formatExhibitShortUnit(ex) {
  if (ex?.unitId === 'the_shoah') return 'The Shoah';
  return ex?.unitId ? getShortUnitTitle(ex.unitId, ex.unitTitle) : ex?.unitTitle || '';
}

function formatTourSettingLine(ex) {
  const shortUnit = formatExhibitShortUnit(ex);
  const rawPlace = String(ex?.location?.place || '')
    .replace(/\s*\([^)]*\)\s*/g, '')
    .trim();
  const isHoldingVenue = /\b(museum|higgins|library|gallery|archive|collection)\b/i.test(rawPlace);
  const isNonUsMet =
    /new york,\s*usa/i.test(rawPlace) && !['us_civil_rights', 'usa', 'cold_war'].includes(ex?.unitId);
  const isRedundantPlace =
    Boolean(rawPlace) &&
    Boolean(shortUnit) &&
    shortUnit.toLowerCase().includes(rawPlace.toLowerCase());
  const cleanPlace =
    rawPlace && !isHoldingVenue && !isNonUsMet && !isRedundantPlace ? rawPlace : '';

  const seen = new Set();
  const parts = [];
  for (const val of [shortUnit, cleanPlace, String(ex?.date || '').trim()]) {
    if (!val) continue;
    const key = val.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(val);
  }
  return { parts };
}

function renderLeftStage(ex) {
  const leftContent = document.getElementById('mv2-dlg-left-content');
  if (!leftContent) return;

  const showStoryTour = exhibitHasStoryTour(ex);

  if (showStoryTour) {
    const tour = ex.storyTour;
    const isSolemn = tour.tone === 'solemn' || ex.tone === 'solemn';
    const beat0 = tour.beats[state.tourBeatIdx] || tour.beats[0];
    const isStarted = Boolean(state.tourHasStarted);
    const backdropStyle = isSolemn
      ? 'solemn_dark'
      : tour.backdropStyle || (ex.lightBackdrop ? 'parchment_paper' : 'dark');
    const isParchment = backdropStyle.startsWith('parchment');
    const targetClasses = ['mv2-tour-zoom-target'];
    if (backdropStyle === 'parchment_blend') targetClasses.push('is-cutout-blend');
    else if (backdropStyle === 'parchment_paper') targetClasses.push('is-paper-shadow');
    else if (ex.lightBackdrop) targetClasses.push('mv2-archival-mat');

    const settingParts = state.hideLabelMode ? [] : formatTourSettingLine(ex).parts;
    const contextStripHtml = settingParts.length
      ? `<p class="mv2-tour-context-strip" id="mv2-tour-context-strip">${settingParts
          .map(
            (p, idx) =>
              `<span class="${idx === 0 ? 'mv2-tour-ctx-unit' : 'mv2-tour-ctx-meta'}">${escapeHtml(p)}</span>`,
          )
          .join('<span class="mv2-tour-ctx-sep" aria-hidden="true">&middot;</span>')}</p>`
      : '';

    const noteCount = (ex.chapters?.length || 0) + (ex.lessons?.length || 0);
    const notesBadgeHtml = noteCount > 0 ? `<span class="mv2-notes-count">${noteCount}</span>` : '';
    const firstLesson = ex.lessons && ex.lessons.length ? ex.lessons[0] : null;
    const heroLabel = isSolemn
      ? `<span aria-hidden="true">&#9654;</span> Archival Context &middot; ${formatTimeSec(tour.durationSec)}`
      : `<span aria-hidden="true">&#9654;</span> Audio Tour &middot; ${formatTimeSec(tour.durationSec)}`;

    leftContent.innerHTML = `
      <div class="mv2-tour-shell ${isSolemn ? 'is-solemn' : ''}">
        <div class="mv2-tour-viewport ${isParchment ? 'is-parchment-mat' : ''}" id="mv2-tour-viewport">
          <div id="mv2-tour-zoom-target" class="${targetClasses.join(' ')}">
            <img id="mv2-dlg-img" src="${escapeHtml(getAssetUrl(ex.image))}" alt="${state.hideLabelMode ? 'Museum object with label hidden' : escapeHtml(ex.alt || ex.title)}" />
            ${isSolemn ? '' : '<span id="mv2-tour-spotlight" class="mv2-tour-spotlight" aria-hidden="true"></span>'}
          </div>
          <div id="mv2-tour-caption-bar" class="mv2-tour-caption-bar ${isStarted ? 'is-visible' : ''}" aria-live="polite">
            <span id="mv2-tour-beat-label">${isStarted ? (state.hideLabelMode ? `Beat ${state.tourBeatIdx + 1} / ${tour.beats.length}` : `${state.tourBeatIdx + 1} / ${tour.beats.length} &middot; ${escapeHtml(beat0.label)}`) : ''}</span>
          </div>
          <button type="button" class="mv2-tour-hero-play ${isSolemn ? 'is-solemn' : ''} ${isStarted || state.tourPlaying ? 'is-hidden' : ''}" id="mv2-tour-hero-play">
            ${heroLabel}
          </button>
          <div class="mv2-tour-end-bar ${state.tourEnded && !state.hideLabelMode ? 'is-visible' : ''}" id="mv2-tour-end-bar" role="region" aria-label="Audio tour finished">
            <span class="mv2-tour-end-label">${isSolemn ? 'Archival context complete' : 'Audio tour complete'}</span>
            <div class="mv2-tour-end-actions">
              <button type="button" class="mv2-ghost-btn mv2-end-btn" id="mv2-end-replay">&#8634; Replay</button>
              <button type="button" class="mv2-ghost-btn mv2-end-btn" id="mv2-end-notes">Read Notes &amp; Deeper</button>
              ${
                firstLesson
                  ? `<button type="button" class="mv2-btn-gold mv2-end-lesson-btn" id="mv2-end-lesson">Study in Lesson &rarr;</button>`
                  : ''
              }
              <button type="button" class="mv2-ghost-btn mv2-end-btn" id="mv2-end-next">Next Object &rarr;</button>
            </div>
            ${
              !isSolemn && ex.isVisitableUkMuseum && ex.institutionId
                ? `<div class="mv2-end-visit-row">
                    <span>&#127963; See it for real: <strong>${escapeHtml(ex.institutionName)}</strong>${ex.institutionLocation ? ` (${escapeHtml(ex.institutionLocation)})` : ''}</span>
                    <div class="mv2-end-visit-actions">
                      ${ex.visitUrl ? `<a class="mv2-ghost-btn mv2-end-btn" href="${escapeHtml(ex.visitUrl)}" target="_blank" rel="noopener noreferrer">Plan a Visit &#8599;</a>` : ''}
                      <button type="button" class="mv2-ghost-btn mv2-end-btn" id="mv2-end-see-real">More Here &amp; Trail &rarr;</button>
                    </div>
                  </div>`
                : ''
            }
          </div>
        </div>

        <div class="mv2-tour-cc-bar" id="mv2-tour-transcript" aria-live="polite" style="${state.tourCcOpen ? '' : 'display:none;'}">
          <p id="mv2-tour-transcript-text">${escapeHtml(beat0.text)}</p>
        </div>

        ${contextStripHtml}

        <div class="mv2-tour-controls">
          <button type="button" class="mv2-btn-gold mv2-btn-play-primary ${isSolemn ? 'is-solemn' : ''}" id="mv2-tour-play">&#9654; Audio Tour</button>
          <div class="mv2-tour-beats" role="group" aria-label="Audio tour beats">
            ${tour.beats
              .map(
                (b, i) =>
                  `<button type="button" class="mv2-tour-beat-pill ${isStarted && i === state.tourBeatIdx ? 'is-active' : ''}" data-tour-beat="${i}" title="${state.hideLabelMode ? `Beat ${i + 1}` : escapeHtml(b.label)}" aria-label="${state.hideLabelMode ? `Beat ${i + 1}` : `Beat ${i + 1}: ${escapeHtml(b.label)}`}" aria-current="${isStarted && i === state.tourBeatIdx ? 'step' : 'false'}">${i + 1}</button>`,
              )
              .join('')}
          </div>
          <input type="range" class="mv2-tour-progress" id="mv2-tour-progress" min="0" max="${Math.max(0.1, Number(tour.durationSec) || 1)}" step="0.1" value="0" aria-label="Audio tour timeline" />
          <span class="mv2-tour-time" id="mv2-tour-time">0:00 / ${formatTimeSec(tour.durationSec)}</span>
          <button type="button" class="mv2-ghost-btn mv2-tour-speed-btn ${state.tourSpeed !== 1 ? 'is-active' : ''}" id="mv2-tour-speed" title="Cycle playback speed (0.85×, 1×, 1.15×)" aria-label="Playback speed ${state.tourSpeed}×">${state.tourSpeed}×</button>
          <button type="button" class="mv2-ghost-btn mv2-tour-tr-btn" id="mv2-tour-tr-btn" aria-pressed="${state.tourCcOpen}" title="Toggle live captions (C)">CC</button>
          <button type="button" class="mv2-ghost-btn mv2-tour-notes-btn" id="mv2-tour-notes-btn" aria-expanded="${Boolean(isCinemaModeActive(ex) && state.notesDrawerOpen)}" aria-controls="mv2-dlg-body" style="${isCinemaModeActive(ex) ? '' : 'display:none;'}" title="Open object notes and lesson links (N)">
            Notes &amp; Lessons ${notesBadgeHtml}
          </button>
        </div>
      </div>`;

    if (isStarted) {
      applyTourBeatVisual(ex, state.tourBeatIdx);
    } else {
      const imgWrap = document.getElementById('mv2-tour-zoom-target');
      if (imgWrap) {
        imgWrap.style.transformOrigin = '50% 50%';
        imgWrap.style.transform = 'scale(1)';
      }
      const spotEl = document.getElementById('mv2-tour-spotlight');
      if (spotEl) spotEl.classList.remove('is-visible');
    }

    const ensureAudio = () => {
      if (state.tourAudio) return state.tourAudio;
      const audio = new Audio(resolveAudioUrl(tour.audio));
      audio.preload = 'metadata';
      audio.preservesPitch = true;
      audio.playbackRate = state.tourSpeed;
      audio.ontimeupdate = () => {
        const cur = audio.currentTime || 0;
        let matchedIdx = state.tourBeatIdx;
        for (let idx = tour.beats.length - 1; idx >= 0; idx--) {
          if (cur >= tour.beats[idx].startSec - 0.15) {
            matchedIdx = idx;
            break;
          }
        }
        if (matchedIdx !== state.tourBeatIdx) {
          applyTourBeatVisual(ex, matchedIdx);
        }
        updateTourPlayUi(ex);
      };
      audio.onended = () => {
        state.tourPlaying = false;
        state.tourEnded = true;
        updateTourPlayUi(ex);
      };
      state.tourAudio = audio;
      return audio;
    };

    const startOrTogglePlayback = () => {
      const audio = ensureAudio();
      if (state.tourPlaying && !audio.paused) {
        audio.pause();
        state.tourPlaying = false;
        updateTourPlayUi(ex);
        return;
      }
      pauseAllOtherPageAudio();
      state.tourEnded = false;
      if (!state.tourHasStarted) {
        state.tourHasStarted = true;
        applyTourBeatVisual(ex, state.tourBeatIdx);
      }
      if (audio.ended || (audio.duration && audio.currentTime >= audio.duration - 0.2)) {
        try {
          audio.currentTime = 0;
        } catch (_) {}
        applyTourBeatVisual(ex, 0);
      } else if (audio.currentTime === 0 && state.tourBeatIdx > 0) {
        const t = tour.beats[state.tourBeatIdx]?.startSec || 0;
        try {
          audio.currentTime = t;
        } catch (_) {}
      }
      audio.preservesPitch = true;
      audio.playbackRate = state.tourSpeed;
      audio.play().then(() => {
        state.tourPlaying = true;
        updateTourPlayUi(ex);
      }).catch(() => {});
    };

    const jumpToBeat = (idx, autoPlay = false) => {
      const clamped = Math.max(0, Math.min(idx, tour.beats.length - 1));
      state.tourHasStarted = true;
      state.tourEnded = false;
      applyTourBeatVisual(ex, clamped);
      const audio = ensureAudio();
      const targetSec = tour.beats[clamped].startSec || 0;
      const seek = () => {
        try {
          audio.currentTime = targetSec;
        } catch (_) {}
      };
      if (audio.readyState >= 1) seek();
      else audio.addEventListener('loadedmetadata', seek, { once: true });
      if (autoPlay) {
        pauseAllOtherPageAudio();
        audio.play().then(() => {
          state.tourPlaying = true;
          updateTourPlayUi(ex);
        }).catch(() => {});
      } else {
        updateTourPlayUi(ex);
      }
    };

    document.getElementById('mv2-tour-play')?.addEventListener('click', startOrTogglePlayback);
    document.getElementById('mv2-tour-hero-play')?.addEventListener('click', (e) => {
      e.stopPropagation();
      startOrTogglePlayback();
    });
    document.getElementById('mv2-tour-viewport')?.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, #mv2-tour-end-bar')) return;
      startOrTogglePlayback();
    });

    const progressEl = document.getElementById('mv2-tour-progress');
    if (progressEl) {
      const handleSeek = (e) => {
        const sec = Math.max(0, Math.min(Number(tour.durationSec) || 1, Number(e.target.value) || 0));
        state.tourHasStarted = true;
        state.tourEnded = false;
        const audio = ensureAudio();
        const seek = () => {
          try {
            audio.currentTime = sec;
          } catch (_) {}
        };
        if (audio.readyState >= 1) seek();
        else audio.addEventListener('loadedmetadata', seek, { once: true });
        let matchedIdx = 0;
        for (let idx = tour.beats.length - 1; idx >= 0; idx--) {
          if (sec >= tour.beats[idx].startSec - 0.15) {
            matchedIdx = idx;
            break;
          }
        }
        applyTourBeatVisual(ex, matchedIdx);
        const timeEl = document.getElementById('mv2-tour-time');
        if (timeEl) timeEl.textContent = `${formatTimeSec(sec)} / ${formatTimeSec(tour.durationSec)}`;
      };
      progressEl.addEventListener('input', handleSeek);
      progressEl.addEventListener('change', handleSeek);
    }

    document.getElementById('mv2-tour-speed')?.addEventListener('click', () => {
      const next = MUSEUM_SPEED_STEPS[(MUSEUM_SPEED_STEPS.indexOf(state.tourSpeed) + 1) % MUSEUM_SPEED_STEPS.length];
      state.tourSpeed = next;
      saveMuseumSpeed(next);
      if (state.tourAudio) {
        state.tourAudio.preservesPitch = true;
        state.tourAudio.playbackRate = next;
      }
      updateTourPlayUi(ex);
    });

    leftContent.querySelectorAll('[data-tour-beat]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToBeat(Number(btn.getAttribute('data-tour-beat')), state.tourPlaying));
    });

    document.getElementById('mv2-tour-tr-btn')?.addEventListener('click', (e) => {
      state.tourCcOpen = !state.tourCcOpen;
      saveMuseumCc(state.tourCcOpen);
      const box = document.getElementById('mv2-tour-transcript');
      if (box) box.style.display = state.tourCcOpen ? '' : 'none';
      e.currentTarget.setAttribute('aria-pressed', String(state.tourCcOpen));
      e.currentTarget.classList.toggle('is-active', state.tourCcOpen);
    });

    document.getElementById('mv2-tour-notes-btn')?.addEventListener('click', () => {
      setNotesDrawerOpen(!state.notesDrawerOpen, ex);
    });

    document.getElementById('mv2-end-replay')?.addEventListener('click', () => {
      jumpToBeat(0, true);
    });
    document.getElementById('mv2-end-notes')?.addEventListener('click', () => {
      setNotesDrawerOpen(true, ex);
    });
    document.getElementById('mv2-end-lesson')?.addEventListener('click', () => {
      if (!firstLesson) return;
      const dlg = document.getElementById('hh-museum-v2-dialog');
      if (dlg?.open) dlg.close();
      if (typeof window.switchView === 'function' && firstLesson.unitId) {
        Promise.resolve(window.switchView('lessons', firstLesson.unitId)).then(() => {
          setTimeout(() => {
            if (Number.isInteger(firstLesson.lessonIndex) && firstLesson.lessonIndex >= 0 && typeof window.renderLessonByIndex === 'function') {
              window.renderLessonByIndex(firstLesson.lessonIndex);
            }
          }, 70);
        });
      }
    });
    document.getElementById('mv2-end-next')?.addEventListener('click', () => {
      const items = getActiveItems();
      if (!items.length) return;
      const idx = items.findIndex((x) => x.id === state.activeExhibitId);
      openMuseumV2Exhibit(items[(idx + 1) % items.length].id);
    });
    document.getElementById('mv2-end-see-real')?.addEventListener('click', () => {
      const dlg = document.getElementById('hh-museum-v2-dialog');
      if (dlg?.open) dlg.close();
      openSeeItRealView({ venueId: ex.institutionId, unitId: state.unitScope });
    });

    updateTourPlayUi(ex);
    return;
  }

  leftContent.innerHTML = `<div class="mv2-plate-img-wrap">${renderImgHtml(ex, 'mv2-dlg-img')}</div>`;
  const imgEl = document.getElementById('mv2-dlg-img');
  if (imgEl && state.hideLabelMode) {
    imgEl.alt = 'Museum object with label hidden';
  }
}

function syncTourStageHideLabelUi(ex) {
  const imgEl = document.getElementById('mv2-dlg-img');
  if (imgEl) {
    imgEl.alt = state.hideLabelMode ? 'Museum object with label hidden' : ex.alt || ex.title;
  }
  const ctxStrip = document.getElementById('mv2-tour-context-strip');
  if (ctxStrip) {
    ctxStrip.style.display = state.hideLabelMode ? 'none' : '';
  }
  const endBar = document.getElementById('mv2-tour-end-bar');
  if (endBar) {
    endBar.classList.toggle('is-visible', Boolean(state.tourEnded && !state.hideLabelMode));
  }
  const tour = ex?.storyTour;
  if (tour?.beats?.length) {
    const labelEl = document.getElementById('mv2-tour-beat-label');
    const beat = tour.beats[state.tourBeatIdx] || tour.beats[0];
    if (labelEl && state.tourHasStarted) {
      labelEl.textContent = state.hideLabelMode
        ? `Beat ${state.tourBeatIdx + 1} / ${tour.beats.length}`
        : `${state.tourBeatIdx + 1} / ${tour.beats.length} · ${beat.label}`;
    }
    document.querySelectorAll('[data-tour-beat]').forEach((btn) => {
      const i = Number(btn.getAttribute('data-tour-beat'));
      const b = tour.beats[i];
      if (!b) return;
      btn.title = state.hideLabelMode ? `Beat ${i + 1}` : b.label;
      btn.setAttribute('aria-label', state.hideLabelMode ? `Beat ${i + 1}` : `Beat ${i + 1}: ${b.label}`);
    });
  }
}

function renderLightboxContent(ex, options = {}) {
  const items = getActiveItems();
  const idx = Math.max(0, items.findIndex((x) => x.id === ex.id));
  const isSolemn = ex.tone === 'solemn';
  if (isSolemn) state.hideLabelMode = false;

  const metaEl = document.getElementById('mv2-dlg-meta');
  if (metaEl) {
    if (state.hideLabelMode) {
      metaEl.innerHTML = `
        <span class="mv2-meta-date">Label Hidden</span>
        <span class="mv2-meta-sep" aria-hidden="true">&middot;</span>
        <span class="mv2-meta-unit">${escapeHtml(ex.keyStage)} &middot; ${escapeHtml(formatExhibitShortUnit(ex))}</span>`;
    } else {
      metaEl.innerHTML = `
        <span class="mv2-meta-date">${escapeHtml(ex.date)}</span>
        <span class="mv2-meta-sep" aria-hidden="true">&middot;</span>
        <span class="mv2-meta-title-inline">${escapeHtml(ex.title)}</span>
        <span class="mv2-meta-sep mv2-meta-hide-sm" aria-hidden="true">&middot;</span>
        <span class="mv2-meta-unit mv2-meta-hide-sm">${escapeHtml(ex.keyStage)} &middot; ${escapeHtml(formatExhibitShortUnit(ex))}</span>`;
    }
  }

  const counterEl = document.getElementById('mv2-nav-counter');
  if (counterEl) {
    counterEl.textContent = `${idx + 1} / ${items.length || 1}`;
  }

  const hideBtn = document.getElementById('mv2-btn-hidelabel');
  const hideSep = document.getElementById('mv2-hidelabel-sep');
  const canHide = !isSolemn && Boolean(ex.hideLabelPrompt);
  if (hideBtn) {
    hideBtn.style.display = canHide ? '' : 'none';
    hideBtn.textContent = state.hideLabelMode ? 'Show Label' : 'Hide Label';
    hideBtn.setAttribute('aria-pressed', String(state.hideLabelMode));
  }
  if (hideSep) {
    hideSep.style.display = canHide ? '' : 'none';
  }

  const hasMountedStage = Boolean(document.getElementById('mv2-tour-viewport'));
  if (options.preserveTourStage && hasMountedStage) {
    syncTourStageHideLabelUi(ex);
  } else {
    renderLeftStage(ex);
  }
  syncCinemaDrawerUi(ex);

  const stackEl = document.getElementById('mv2-dlg-body-stack');
  if (!stackEl) return;

  if (state.hideLabelMode && ex.hideLabelPrompt) {
    stackEl.innerHTML = `
      <div>
        <div class="mv2-dlg-eyebrow">Slow Looking &bull; Classroom Projection</div>
        <h1 id="mv2-dlg-title" class="mv2-dlg-title">What Can You Notice Before Reading the Label?</h1>
      </div>
      <div class="mv2-mystery-box">
        <p>${escapeHtml(ex.hideLabelPrompt)}</p>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <button type="button" class="mv2-btn-gold" id="mv2-btn-reveal-label">Show Wall Label &amp; Object Story &rarr;</button>
          <span style="font-size:0.75rem;color:var(--mv2-muted);">Whiteboard shortcut: press <kbd style="padding:2px 6px;border-radius:4px;border:1px solid rgba(255,255,255,0.2);background:rgba(0,0,0,0.3);font-family:var(--mv2-mono);color:#f8fafc;">Space</kbd></span>
        </div>
      </div>`;
    document.getElementById('mv2-btn-reveal-label')?.addEventListener('click', () => {
      state.hideLabelMode = false;
      renderLightboxContent(ex, { preserveTourStage: true });
    });
    return;
  }

  const detailParts = [
    ex.location?.place ? escapeHtml(ex.location.place) : '',
    ex.scale ? escapeHtml(ex.scale) : '',
    ex.isDocumentaryPhoto ? 'Archival Photograph' : '',
  ].filter(Boolean);
  const archiveLabel =
    ex.institutionType === 'database'
      ? `Recorded via ${escapeHtml(ex.archiveName)}`
      : escapeHtml(ex.archiveName);
  const archiveEl = ex.archiveUrl
    ? `<a class="mv2-archive-link" href="${escapeHtml(ex.archiveUrl)}" target="_blank" rel="noopener noreferrer">${archiveLabel} <span aria-hidden="true">&#8599;</span></a>`
    : `<span class="mv2-archive-text">${archiveLabel}</span>`;

  const visitCardHtml =
    ex.isVisitableUkMuseum && ex.institutionId
      ? `<div class="mv2-visit-card">
          <div class="mv2-visit-kicker">&#127963; See It In Real Life${ex.isUkFreeMuseum ? ' &middot; Free Entry' : ''}</div>
          <div class="mv2-visit-name">${escapeHtml(ex.institutionName || ex.archiveName)}</div>
          ${ex.institutionLocation ? `<div class="mv2-visit-loc">${escapeHtml(ex.institutionLocation)}</div>` : ''}
          <div class="mv2-visit-actions">
            ${ex.visitUrl ? `<a class="mv2-visit-btn is-primary" href="${escapeHtml(ex.visitUrl)}" target="_blank" rel="noopener noreferrer">Plan a Visit &#8599;</a>` : ''}
            ${ex.archiveUrl && ex.archiveUrl !== ex.visitUrl ? `<a class="mv2-visit-btn" href="${escapeHtml(ex.archiveUrl)}" target="_blank" rel="noopener noreferrer">Collection &#8599;</a>` : ''}
            ${!isSolemn ? `<button type="button" class="mv2-visit-btn" id="mv2-notes-see-real">More Here &amp; Spotter Trail</button>` : ''}
          </div>
        </div>`
      : `<div class="mv2-meta-archive">${archiveEl}</div>`;

  const provenanceHeader = `
    <div>
      <div class="mv2-dlg-eyebrow">${escapeHtml(formatExhibitShortUnit(ex))} &bull; ${escapeHtml(ex.wing)} &bull; ${escapeHtml(ex.eraLabel)}</div>
      <h1 id="mv2-dlg-title" class="mv2-dlg-title">${escapeHtml(ex.title)}</h1>
      <div class="mv2-meta-block">
        ${detailParts.length ? `<div class="mv2-meta-line">${detailParts.join(' <span class="mv2-meta-sep" aria-hidden="true">&middot;</span> ')}</div>` : ''}
        ${visitCardHtml}
      </div>
    </div>`;

  const provStops = ex.journey && Array.isArray(ex.journey.stops) && ex.journey.stops.length >= 2 ? ex.journey.stops : null;
  const provDrawerHtml = provStops
    ? `<details class="mv2-chapter">
         <summary>Provenance &middot; Where It Came From &amp; Today</summary>
         <div class="mv2-chapter-body">
           ${ex.journey.subtitle ? `<p class="mv2-prov-sub">${escapeHtml(ex.journey.subtitle)}</p>` : ''}
           <ol class="mv2-prov-list">
             ${provStops
               .map(
                 (s) => `
               <li class="mv2-prov-item">
                 <div><strong>${escapeHtml(s.label)}</strong> &mdash; ${escapeHtml(s.place)} <span class="mv2-prov-date">(${escapeHtml(s.date)})</span></div>
                 <p>${escapeHtml(s.note)}</p>
               </li>`,
               )
               .join('')}
           </ol>
         </div>
       </details>`
    : '';

  const lessons = ex.lessons || [];
  const ks2Only = isKs2Scope(state.unitScope);
  const connected = isSolemn
    ? []
    : (ex.connected || [])
        .map((c) => ({ ...c, obj: getMuseumV2ExhibitById(c.id, { ks2Only }) }))
        .filter((c) => c.obj && c.obj.tone !== 'solemn');

  stackEl.innerHTML = `
    <div class="mv2-drawer-close-row">
      <span class="mv2-drawer-close-kicker">Object Notes &amp; Lesson Links</span>
      <button type="button" class="mv2-ghost-btn mv2-drawer-close-btn" id="mv2-drawer-close">Close Notes <span aria-hidden="true">&times;</span></button>
    </div>
    ${provenanceHeader}
    <p class="mv2-wall-label">${escapeHtml(ex.wallLabel)}</p>
    ${
      ex.chapters?.length || provDrawerHtml
        ? `<section class="mv2-chapters-wrap" aria-label="Go deeper object stories">
             <div class="mv2-section-label">Go Deeper &bull; Object Stories</div>
             ${(ex.chapters || [])
               .map(
                 (ch) => `
                 <details class="mv2-chapter">
                   <summary>${escapeHtml(ch.heading)}</summary>
                   <div class="mv2-chapter-body"><p>${escapeHtml(ch.body)}</p></div>
                 </details>`,
               )
               .join('')}
             ${provDrawerHtml}
           </section>`
        : ''
    }
    ${
      lessons.length
        ? `<section class="mv2-lessons-wrap" aria-label="Study this object in a lesson">
             <div class="mv2-section-label">Study This in a Lesson${lessons.length > 1 ? ' (Choose Your Course)' : ''}</div>
             <div class="mv2-lesson-links">
               ${lessons
                 .map(
                   (l) => `
                   <button type="button" class="mv2-lesson-link" data-lesson-unit="${escapeHtml(l.unitId)}" data-lesson-idx="${Number(l.lessonIndex)}">
                     <span class="mv2-lesson-link-left">
                       <span class="mv2-ks-badge ${l.isGcse ? 'is-gcse' : ''}">${escapeHtml(l.badge)}</span>
                       <span>${escapeHtml(l.title)}</span>
                     </span>
                     <span style="color:var(--mv2-gold-bright);flex-shrink:0;">&rarr;</span>
                   </button>`,
                 )
                 .join('')}
             </div>
           </section>`
        : ''
    }
    ${
      connected.length
        ? `<section class="mv2-connected-wrap" aria-label="Connected objects across history">
             <div class="mv2-section-label">Connected Objects Across History</div>
             <div class="mv2-connected-grid">
               ${connected
                 .map(
                   (c) => `
                   <button type="button" class="mv2-connected-card" data-jump-obj="${escapeHtml(c.obj.id)}">
                     <div class="mv2-connected-thumb ${c.obj.lightBackdrop ? 'is-light' : ''}">
                       <img src="${escapeHtml(getAssetUrl(c.obj.image))}" alt="" loading="lazy" />
                     </div>
                     <div style="min-width:0;">
                       <div style="font-size:0.65rem;font-weight:700;color:var(--mv2-gold);">${escapeHtml(c.obj.date)}</div>
                       <div style="font-size:0.8rem;font-weight:700;color:#fff;line-height:1.25;">${escapeHtml(c.obj.title)}</div>
                       <div style="font-size:0.71rem;color:var(--mv2-muted);line-height:1.32;margin-top:2px;">${escapeHtml(c.reason)}</div>
                     </div>
                   </button>`,
                 )
                 .join('')}
             </div>
           </section>`
        : ''
    }`;

  stackEl.querySelectorAll('[data-lesson-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const unitId = btn.getAttribute('data-lesson-unit');
      const lessonIdx = Number(btn.getAttribute('data-lesson-idx'));
      const dlg = document.getElementById('hh-museum-v2-dialog');
      if (dlg?.open) dlg.close();
      if (typeof window.switchView === 'function' && unitId) {
        Promise.resolve(window.switchView('lessons', unitId)).then(() => {
          setTimeout(() => {
            if (Number.isInteger(lessonIdx) && lessonIdx >= 0 && typeof window.renderLessonByIndex === 'function') {
              window.renderLessonByIndex(lessonIdx);
            }
          }, 70);
        });
      }
    });
  });

  document.getElementById('mv2-drawer-close')?.addEventListener('click', () => {
    setNotesDrawerOpen(false, ex);
  });

  document.getElementById('mv2-notes-see-real')?.addEventListener('click', () => {
    const dlg = document.getElementById('hh-museum-v2-dialog');
    if (dlg?.open) dlg.close();
    openSeeItRealView({ venueId: ex.institutionId, unitId: state.unitScope });
  });

  stackEl.querySelectorAll('[data-jump-obj]').forEach((btn) => {
    btn.addEventListener('click', () => openMuseumV2Exhibit(btn.getAttribute('data-jump-obj')));
  });
}

let museumOpenSeq = 0;

export async function openMuseumV2Exhibit(exhibitId, options = {}) {
  const mySeq = ++museumOpenSeq;
  stopTourAudio();
  const explicitUnit = String(options?.unitId || '').trim();
  if (isKs1Scope(explicitUnit) || String(exhibitId || '').trim().toLowerCase().startsWith('ks1_')) {
    return openKs1MuseumObject(exhibitId, options);
  }
  if (explicitUnit) {
    state.unitScope = explicitUnit;
    state.wing = 'all';
    state.era = 'all';
    state.keyStage = 'all';
    state.pilotOnly = false;
    state.activeKs2AllScope = false;
  }
  const ks2Only = isKs2Scope(state.unitScope === 'ALL' ? '' : state.unitScope);
  const ex = getMuseumV2ExhibitById(exhibitId, {
    ks2Only,
    unitId: state.unitScope !== 'ALL' ? state.unitScope : '',
  });
  if (!ex) return;
  if (
    (!explicitUnit && !document.getElementById('hh-museum-v2-root') && ex.unitId) ||
    (state.unitScope !== 'ALL' && ex.unitId && ex.unitId !== state.unitScope)
  ) {
    state.unitScope = ex.unitId;
    state.wing = 'all';
    state.era = 'all';
    state.keyStage = 'all';
    state.pilotOnly = false;
  }
  const dlg = ensureLightboxDialog();
  if (!dlg) return;

  state.activeExhibitId = ex.id;
  if (options?.autoPlayAudio) {
    state.hideLabelMode = false;
  }
  state.notesDrawerOpen = false;
  state.tourBeatIdx = 0;
  state.tourHasStarted = false;
  state.tourEnded = false;

  // Open immediately with image & plaque; hydrate lazy audio close-look script without losing gesture or racing
  const needsLazyAudio = Boolean(ex.hasStoryTour && !ex.storyTour);
  renderLightboxContent(ex);
  if (!dlg.open) {
    dlg.showModal();
    dlg.focus({ preventScroll: true });
  }
  if (needsLazyAudio) {
    // Synchronously unlock audio gesture on Safari/iOS before awaiting dynamic import
    if (options?.autoPlayAudio && typeof Audio !== 'undefined') {
      try {
        const primer = new Audio();
        primer.muted = true;
        const p = primer.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        primer.pause();
      } catch (_) {}
    }
    const tour = await loadMuseumV2AudioCloseLook(ex.id);
    if (mySeq !== museumOpenSeq || !dlg.open || state.activeExhibitId !== ex.id) return;
    if (tour) {
      ex.storyTour = tour;
      renderLightboxContent(ex);
    }
  }
  if (options?.autoPlayAudio && !state.hideLabelMode) {
    const playBtn = document.getElementById('mv2-tour-play');
    if (playBtn) {
      playBtn.focus({ preventScroll: true });
      playBtn.click();
    }
  }
}

async function renderStageBody() {
  const stageEl = document.getElementById('mv2-stage-body');
  if (!stageEl) return;

  if (state.view === 'uk') {
    const ks2Only = isKs2Scope(state.unitScope === 'ALL' ? '' : state.unitScope);
    const vId = state.initialVenueId || '';
    state.initialVenueId = '';
    renderSeeItRealSection(stageEl, {
      ks1Only: false,
      ks2Only,
      initialVenueId: vId,
      initialUnitId: state.unitScope !== 'ALL' ? state.unitScope : 'ALL',
      onOpenExhibit: (exId, uId) => openMuseumV2Exhibit(exId, uId ? { unitId: uId } : {}),
    });
    return;
  }

  const items = getActiveItems();

  if (!items.length) {
    stageEl.innerHTML = `
      <div style="text-align:center;padding:56px 20px;color:var(--mv2-muted);border:1px dashed rgba(148,163,184,0.25);border-radius:16px;">
        <p style="font-size:1.05rem;color:#f8fafc;margin:0 0 10px;">No exhibits match this filter combination.</p>
        <button type="button" class="mv2-btn-gold" id="mv2-btn-reset">Reset Filters</button>
      </div>`;
    document.getElementById('mv2-btn-reset')?.addEventListener('click', () => {
      state.wing = 'all';
      state.era = 'all';
      state.keyStage = 'all';
      state.ukFreeOnly = false;
      state.pilotOnly = false;
      renderMuseumV2View(state.unitScope, { preserveKs2AllScope: true });
    });
    return;
  }

  if (state.view === 'galleries') {
    stageEl.innerHTML = `
      <div class="mv2-gallery-grid">
        ${items
          .map(
            (ex) => `
            <button type="button" class="mv2-card" data-open-id="${escapeHtml(ex.id)}">
              <div class="mv2-card-stage">
                ${renderImgHtml(ex)}
              </div>
              <div class="mv2-card-body">
                <div class="mv2-card-kicker">
                  <span class="mv2-card-date-txt">${escapeHtml(ex.date)}</span> &middot; ${escapeHtml(ex.wing)} &middot; ${escapeHtml(ex.unitTitle)}
                </div>
                <h2 class="mv2-card-title">${escapeHtml(ex.title)}</h2>
                ${formatLocationBadge(ex) ? `<div class="mv2-card-loc">${escapeHtml(formatLocationBadge(ex))}</div>` : ''}
                <p class="mv2-card-hook">${escapeHtml(ex.hook)}</p>
                <div class="mv2-card-meta">
                  <span class="mv2-card-archive-wrap">
                    <span>${escapeHtml(ex.archiveName)}</span>
                    ${ex.isUkFreeMuseum && ex.isVisitableUkMuseum ? `<span class="mv2-free-pill">UK Free Entry</span>` : ''}
                  </span>
                  <span class="mv2-card-cta">${ex.hasStoryTour || ex.storyTour ? '&#127911; Audio Tour &rarr;' : 'Inspect &rarr;'}</span>
                </div>
              </div>
            </button>`,
          )
          .join('')}
      </div>`;
    stageEl.querySelectorAll('[data-open-id]').forEach((btn) => {
      btn.addEventListener('click', () => openMuseumV2Exhibit(btn.getAttribute('data-open-id')));
    });
    return;
  }

  const sorted = [...items].sort((a, b) => a.sortYear - b.sortYear);
  stageEl.innerHTML = `
    <div class="mv2-timeline-wrap">
      ${MUSEUM_V2_ERAS.map((g) => {
        const gItems = sorted.filter((x) => x.era === g.key);
        if (!gItems.length) return '';
        return `
          <section aria-label="${escapeHtml(g.label)}">
            <div class="mv2-era-head">
              <h2 class="mv2-era-title">${escapeHtml(g.label)}</h2>
              <span class="mv2-era-range">${escapeHtml(g.range)}</span>
            </div>
            <div class="mv2-tl-spine">
              ${gItems
                .map(
                  (ex) => `
                  <button type="button" class="mv2-tl-node" data-open-id="${escapeHtml(ex.id)}">
                    <div class="mv2-tl-year">${escapeHtml(ex.date)}</div>
                    <div class="mv2-tl-thumb" style="${ex.lightBackdrop ? 'background:#ece7dd;' : ''}">
                      <img src="${escapeHtml(getAssetUrl(ex.image))}" alt="${escapeHtml(ex.alt || ex.title)}" loading="lazy" />
                    </div>
                    <div>
                      <div class="mv2-card-kicker" style="margin-bottom:4px;">${escapeHtml(ex.wing)} &bull; ${escapeHtml(ex.keyStage)} &bull; ${escapeHtml(formatLocationBadge(ex))}</div>
                      <div style="font-family:var(--mv2-serif);font-size:1.12rem;font-weight:700;color:#fff;">${escapeHtml(ex.title)}</div>
                      <div style="font-size:0.85rem;color:#cbd5e1;margin-top:4px;">${escapeHtml(ex.hook)}</div>
                    </div>
                  </button>`,
                )
                .join('')}
            </div>
          </section>`;
      }).join('')}
    </div>`;
  stageEl.querySelectorAll('[data-open-id]').forEach((btn) => {
    btn.addEventListener('click', () => openMuseumV2Exhibit(btn.getAttribute('data-open-id')));
  });
}

export function renderMuseumV2View(unitId = 'ALL', options = {}) {
  if (typeof document === 'undefined') return;
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  let cleanUnit = String(unitId || 'ALL').trim() || 'ALL';
  if (isKs1Scope(cleanUnit === 'ALL' ? '' : cleanUnit) || (cleanUnit !== 'ALL' && isKs1UnitId(cleanUnit))) {
    const safeKs1Unit = cleanUnit !== 'ALL' && isKs1UnitId(cleanUnit) ? cleanUnit : 'ALL';
    return renderKs1MuseumView(safeKs1Unit);
  }
  if (cleanUnit === 'ALL') {
    if (state.pendingKs2AllScope) {
      state.activeKs2AllScope = true;
      state.pendingKs2AllScope = false;
    } else if (!options?.preserveKs2AllScope) {
      state.activeKs2AllScope = false;
    }
  } else {
    state.pendingKs2AllScope = false;
    state.activeKs2AllScope = false;
  }
  const ks2Only = isKs2Scope(cleanUnit === 'ALL' ? '' : cleanUnit);
  if (ks2Only && cleanUnit !== 'ALL' && !isKs2UnitId(cleanUnit)) {
    cleanUnit = 'ALL';
  }
  const unitMeta = cleanUnit !== 'ALL' ? getMuseumV2UnitMeta(cleanUnit) : null;
  state.unitScope = cleanUnit !== 'ALL' && unitMeta ? cleanUnit : 'ALL';
  state.pilotOnly = false;
  if (options?.initialView && ['galleries', 'timeline', 'uk'].includes(options.initialView)) {
    state.view = options.initialView;
  } else if (options?.resetViewToGalleries) {
    state.view = 'galleries';
  }
  if (options?.initialVenueId) {
    state.initialVenueId = String(options.initialVenueId).trim();
  }
  if (state.unitScope !== 'ALL') {
    state.wing = 'all';
    state.era = 'all';
    state.keyStage = 'all';
    state.ukFreeOnly = false;
  }

  const unitCol = state.unitScope !== 'ALL' ? getMuseumV2UnitMeta(state.unitScope) : null;
  const scopedUnits = getAllMuseumV2UnitIds({ ks2Only });
  const isShoahUnit = state.unitScope === 'the_shoah';
  const unitLocked = isUnitLockedMode();
  const unitUkVenues =
    unitCol && !isShoahUnit ? getUkVenuesForUnit(state.unitScope, { ks2Only }) : [];
  const ukFreeCountAll =
    state.unitScope === 'ALL'
      ? getMuseumV2Exhibits({ unitId: 'ALL', ks2Only }).filter(
          (x) => x.isUkFreeMuseum && x.isVisitableUkMuseum,
        ).length
      : 0;
  const unitUkBannerHtml =
    unitUkVenues.length > 0
      ? `<div class="mv2-unit-uk-banner">
          <div class="mv2-unit-uk-text">
            &#127963; <strong>See this topic in real UK museums:</strong>
            ${unitUkVenues
              .slice(0, 3)
              .map(
                (v) =>
                  `${escapeHtml(v.name)}${v.isFree ? ' <span class="mv2-free-pill">Free entry</span>' : ''}`,
              )
              .join(' &middot; ')}${unitUkVenues.length > 3 ? ` &amp; ${unitUkVenues.length - 3} more` : ''}
          </div>
          <button type="button" class="mv2-unit-uk-btn" id="mv2-btn-unit-uk">UK Map &amp; Spotter Trail &rarr;</button>
        </div>`
      : '';

  const pageHeading = unitCol
    ? isShoahUnit
      ? `${unitCol.title} — Archival Witness`
      : `${unitCol.title} — Museum Gallery`
    : 'The Material Archive';
  const pageSubtitle = unitCol
    ? isShoahUnit
      ? `${unitCol.keyStage} · ${unitCol.era} · Six primary archival witnesses documenting pre-war life, persecution, resistance, and rescue.`
      : unitLocked
        ? `${unitCol.keyStage} · ${unitCol.era} · Inspect all ${unitCol.exhibits.length} objects in this topic.`
        : ks2Only
          ? `${unitCol.keyStage} · ${unitCol.era} · Inspect all ${unitCol.exhibits.length} objects in this topic, or explore all ${scopedUnits.length} Key Stage 2 museums.`
          : `${unitCol.keyStage} · ${unitCol.era} · Inspect all ${unitCol.exhibits.length} objects in this unit, or step out into the full cross-century museum.`
    : state.view === 'uk'
      ? ks2Only
        ? 'Visit the real UK museums holding objects from your Primary topics — browse by region and print a free 1-page Spotter Trail.'
        : 'Visit the real UK museums holding the objects and paintings from your lessons — explore by region and print a 1-page A4 Spotter Trail.'
      : ks2Only
        ? `Key Stage 2 Museum Objects across all ${scopedUnits.length} Primary topics—guided audio tours, object stories, and direct links to every lesson.`
        : 'Museum objects and primary documentary plates—guided audio tours, tailored object stories, and direct links to every lesson.';

  mainContent.innerHTML = `
    <section class="mv2-page" id="hh-museum-v2-root" aria-label="The Material Archive">
      <div class="mv2-inner">
        <header class="mv2-topbar">
          <div>
            <div class="mv2-kicker">HistoryStep &bull; The Material Archive</div>
            <h1 class="mv2-title">${escapeHtml(pageHeading)}</h1>
            <p class="mv2-subtitle">${escapeHtml(pageSubtitle)}</p>
          </div>

          <div class="mv2-topbar-right">
            ${
              unitCol && !unitLocked
                ? `<button type="button" class="mv2-btn-gold" id="mv2-btn-all-units">${ks2Only ? 'Explore All KS2 Museums &rarr;' : 'Explore Full Museum (All Units) &rarr;'}</button>`
                : ''
            }
            <div class="mv2-mode-switch" role="group" aria-label="Museum View Mode">
              <button type="button" class="mv2-mode-btn" data-mv2-view="galleries" aria-pressed="${state.view === 'galleries'}">Galleries</button>
              <button type="button" class="mv2-mode-btn" data-mv2-view="timeline" aria-pressed="${state.view === 'timeline'}">Timeline</button>
              ${
                !isShoahUnit
                  ? `<button type="button" class="mv2-mode-btn" data-mv2-view="uk" aria-pressed="${state.view === 'uk'}">See It Real (UK)</button>`
                  : ''
              }
            </div>
          </div>
        </header>

        ${
          unitCol
            ? state.view === 'uk'
              ? ''
              : `<div style="height:14px;"></div>${unitUkBannerHtml}`
            : state.view === 'uk'
              ? ''
              : `
          <section class="mv2-filters" aria-label="Filter museum exhibits">
            <div class="mv2-wing-pills" role="group" aria-label="Filter by Wing">
              <span class="mv2-filter-label">Wing</span>
              <button type="button" class="mv2-pill" data-mv2-wing="all" aria-pressed="${state.wing === 'all'}">All Wings</button>
              ${MUSEUM_V2_WINGS.map(
                (w) =>
                  `<button type="button" class="mv2-pill" data-mv2-wing="${escapeHtml(w)}" aria-pressed="${state.wing === w}">${escapeHtml(w)}</button>`,
              ).join('')}
              <button type="button" class="mv2-pill mv2-pill-free" id="mv2-ukfree-toggle" aria-pressed="${state.ukFreeOnly ? 'true' : 'false'}">UK Free Entry (${ukFreeCountAll})</button>
            </div>

            <div class="mv2-select-row">
              <select id="mv2-era-select" class="mv2-select" aria-label="Filter by era">
                <option value="all" ${state.era === 'all' ? 'selected' : ''}>All Eras</option>
                ${MUSEUM_V2_ERAS.map(
                  (er) => `<option value="${er.key}" ${state.era === er.key ? 'selected' : ''}>${escapeHtml(er.label)}</option>`,
                ).join('')}
              </select>
              ${
                ks2Only
                  ? ''
                  : `<select id="mv2-stage-select" class="mv2-select" aria-label="Filter by age group">
                       <option value="all" ${state.keyStage === 'all' ? 'selected' : ''}>All Ages</option>
                       <option value="KS3" ${state.keyStage === 'KS3' ? 'selected' : ''}>KS3 (11–14)</option>
                       <option value="GCSE" ${state.keyStage === 'GCSE' ? 'selected' : ''}>GCSE (14–16)</option>
                       <option value="KS2" ${state.keyStage === 'KS2' ? 'selected' : ''}>KS2 (7–11)</option>
                       <option value="KS1" ${state.keyStage === 'KS1' ? 'selected' : ''}>KS1 (5–7)</option>
                     </select>`
              }
              <select id="mv2-unit-select" class="mv2-select" aria-label="Jump to unit gallery">
                <option value="ALL">All Units (${scopedUnits.length})</option>
                ${scopedUnits
                  .map((uid) => {
                    const c = getMuseumV2UnitMeta(uid);
                    return c
                      ? `<option value="${escapeHtml(uid)}" ${state.unitScope === uid ? 'selected' : ''}>${escapeHtml(c.title)}</option>`
                      : '';
                  })
                  .join('')}
              </select>
            </div>
          </section>`
        }

        <div id="mv2-stage-body"></div>
      </div>
    </section>
  `;

  document.getElementById('mv2-btn-all-units')?.addEventListener('click', () => {
    state.pendingKs2AllScope = Boolean(ks2Only);
    if (typeof window.switchView === 'function') {
      window.switchView('museum', 'ALL');
    } else {
      renderMuseumV2View('ALL');
    }
  });

  document.getElementById('mv2-btn-unit-uk')?.addEventListener('click', () => {
    state.view = 'uk';
    renderMuseumV2View(state.unitScope, { preserveKs2AllScope: true, initialView: 'uk' });
  });

  document.getElementById('mv2-ukfree-toggle')?.addEventListener('click', () => {
    state.ukFreeOnly = !state.ukFreeOnly;
    document
      .getElementById('mv2-ukfree-toggle')
      ?.setAttribute('aria-pressed', String(state.ukFreeOnly));
    renderStageBody();
  });

  mainContent.querySelectorAll('[data-mv2-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.getAttribute('data-mv2-view');
      if (nextMode === state.view) return;
      state.view = nextMode;
      renderMuseumV2View(state.unitScope, { preserveKs2AllScope: true, initialView: nextMode });
    });
  });

  mainContent.querySelectorAll('[data-mv2-wing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.wing = btn.getAttribute('data-mv2-wing');
      mainContent.querySelectorAll('[data-mv2-wing]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-mv2-wing') === state.wing));
      });
      renderStageBody();
    });
  });

  document.getElementById('mv2-era-select')?.addEventListener('change', (e) => {
    state.era = e.target.value;
    renderStageBody();
  });

  document.getElementById('mv2-stage-select')?.addEventListener('change', (e) => {
    state.keyStage = e.target.value;
    renderStageBody();
  });

  document.getElementById('mv2-unit-select')?.addEventListener('change', (e) => {
    const nextUnit = e.target.value;
    if (nextUnit === 'ALL' && ks2Only) {
      state.pendingKs2AllScope = true;
    }
    if (typeof window.switchView === 'function') {
      window.switchView('museum', nextUnit);
    } else {
      renderMuseumV2View(nextUnit);
    }
  });

  renderStageBody();
}

export function setMuseumV2ViewMode(mode) {
  if (['galleries', 'timeline', 'uk'].includes(mode)) {
    state.view = mode;
    renderMuseumV2View(state.unitScope, { preserveKs2AllScope: true, initialView: mode });
  }
}

export function openSeeItRealView({ venueId = '', unitId = 'ALL' } = {}) {
  const targetUnit = String(unitId || 'ALL').trim() || 'ALL';
  if (typeof window !== 'undefined' && typeof window.history?.replaceState === 'function') {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.set('view', 'museum');
    cleanUrl.searchParams.set('tab', 'uk');
    if (venueId) cleanUrl.searchParams.set('venue', venueId);
    else cleanUrl.searchParams.delete('venue');
    window.history.replaceState(window.history.state || {}, '', cleanUrl.toString());
  }
  return renderMuseumV2View(targetUnit, {
    preserveKs2AllScope: targetUnit === 'ALL' && state.activeKs2AllScope,
    initialView: 'uk',
    initialVenueId: venueId,
  });
}
