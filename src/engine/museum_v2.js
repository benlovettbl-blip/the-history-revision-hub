/**
 * HistoryStep Museum V2 Engine
 *
 * - Supports both Single-Unit 6-Object Mode and Full Museum Mode (ALL).
 * - Calm Galleries & Timeline browsing, 2.8× Loupe, Hide Label, tailored object chapters,
 *   prose provenance drawers, and multi-course lesson bridges.
 * - Zero gamification, zero fixed boilerplate boxes, KS2-safeguarded, Modern Web Guidance compliant.
 */

import './museum_v2.css';
import { getAssetUrl, resolveAudioUrl } from './assets.js';
import { isKs2ActiveContext, isKs2PortalSession, isKs2UnitId } from '../utils/ks2_mode.js';
import {
  MUSEUM_V2_ERAS,
  MUSEUM_V2_WINGS,
  getAllMuseumV2UnitIds,
  getMuseumV2ExhibitById,
  getMuseumV2Exhibits,
  getMuseumV2UnitMeta,
} from '../data/museum_v2/pilot_curated.js';

const state = {
  unitScope: 'ALL', // 'ALL' or specific unitId
  view: 'galleries', // 'galleries' | 'timeline'
  wing: 'all',
  era: 'all',
  keyStage: 'all',
  pilotOnly: false,
  activeExhibitId: null,
  leftTab: 'photo', // 'photo' | 'story'
  hideLabelMode: false,
  loupeActive: false,
  tourAudio: null,
  tourBeatIdx: 0,
  tourHasStarted: false,
  tourPlaying: false,
  tourPauseBetweenBeats: false,
  tourAwaitContinue: false,
  tourTranscriptOpen: false,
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
  state.tourAwaitContinue = false;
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

function isKs2Scope(explicitUnitId = '') {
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

function ensureLightboxDialog() {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById('hh-museum-v2-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'hh-museum-v2-dialog';
    dlg.className = 'mv2-dialog';
    dlg.setAttribute('aria-labelledby', 'mv2-dlg-title');
    dlg.innerHTML = `
      <div class="mv2-dlg-topbar">
        <div class="mv2-dlg-meta" id="mv2-dlg-meta"></div>
        <div class="mv2-dlg-actions">
          <button type="button" class="mv2-ctrl-btn" id="mv2-btn-prev">&larr; Prev</button>
          <button type="button" class="mv2-ctrl-btn" id="mv2-btn-next">Next &rarr;</button>
          <button type="button" class="mv2-ctrl-btn" id="mv2-btn-hidelabel" aria-pressed="false">Hide Label</button>
          <button type="button" class="mv2-ctrl-btn" id="mv2-btn-loupe" aria-pressed="false">2.8&times; Loupe</button>
          <form method="dialog" style="margin:0;">
            <button type="submit" class="mv2-ctrl-btn">Close</button>
          </form>
        </div>
      </div>
      <div class="mv2-dlg-stage">
        <div class="mv2-dlg-left" id="mv2-dlg-left">
          <div class="mv2-left-content" id="mv2-dlg-left-content"></div>
          <div class="mv2-loupe-lens" id="mv2-loupe-lens" aria-hidden="true"></div>
          <div class="mv2-left-switcher" id="mv2-dlg-left-switcher" role="group" aria-label="Stage view mode"></div>
        </div>
        <div class="mv2-dlg-body">
          <div class="mv2-dlg-stack" id="mv2-dlg-body-stack"></div>
        </div>
      </div>`;

    document.body.appendChild(dlg);

    dlg.addEventListener('close', () => {
      stopTourAudio();
      const lens = document.getElementById('mv2-loupe-lens');
      if (lens) lens.style.display = 'none';
      dlg.returnValue = '';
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

    dlg.querySelector('#mv2-btn-hidelabel')?.addEventListener('click', () => {
      stopTourAudio();
      state.hideLabelMode = !state.hideLabelMode;
      if (state.hideLabelMode) {
        state.leftTab = 'photo';
      }
      const ex = getMuseumV2ExhibitById(state.activeExhibitId, { ks2Only: isKs2Scope(state.unitScope) });
      if (ex) renderLightboxContent(ex);
    });

    dlg.querySelector('#mv2-btn-loupe')?.addEventListener('click', () => {
      if (state.leftTab !== 'photo') {
        stopTourAudio();
        state.leftTab = 'photo';
        const ex = getMuseumV2ExhibitById(state.activeExhibitId, { ks2Only: isKs2Scope(state.unitScope) });
        if (ex) renderLeftStage(ex);
      }
      state.loupeActive = !state.loupeActive;
      dlg.querySelector('#mv2-btn-loupe')?.setAttribute('aria-pressed', String(state.loupeActive));
      const lens = document.getElementById('mv2-loupe-lens');
      if (!state.loupeActive && lens) lens.style.display = 'none';
    });

    const leftPane = dlg.querySelector('#mv2-dlg-left');
    const lensEl = dlg.querySelector('#mv2-loupe-lens');
    leftPane?.addEventListener('pointermove', (e) => {
      const imgEl = document.getElementById('mv2-dlg-img');
      if (!state.loupeActive || state.leftTab !== 'photo' || !imgEl || !imgEl.src) {
        if (lensEl) lensEl.style.display = 'none';
        return;
      }
      const rect = imgEl.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        lensEl.style.display = 'none';
        return;
      }
      const zoom = 2.8;
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      lensEl.style.display = 'block';
      lensEl.style.left = `${e.clientX - 90}px`;
      lensEl.style.top = `${e.clientY - 90}px`;
      lensEl.style.backgroundImage = `url("${imgEl.src}")`;
      lensEl.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
      lensEl.style.backgroundPosition = `${-(relX * zoom - 90)}px ${-(relY * zoom - 90)}px`;
    });
    leftPane?.addEventListener('pointerleave', () => {
      if (lensEl) lensEl.style.display = 'none';
    });

    document.addEventListener('keydown', (e) => {
      if (!dlg.open) return;
      if (state.hideLabelMode && e.code === 'Space') {
        e.preventDefault();
        state.hideLabelMode = false;
        const ex = getMuseumV2ExhibitById(state.activeExhibitId, { ks2Only: isKs2Scope(state.unitScope) });
        if (ex) renderLightboxContent(ex);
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

  const labelEl = document.getElementById('mv2-tour-beat-label');
  if (labelEl) {
    labelEl.textContent = `${clamped + 1} / ${tour.beats.length} · ${beat.label}`;
  }

  document.querySelectorAll('[data-tour-beat]').forEach((btn) => {
    const idx = Number(btn.getAttribute('data-tour-beat'));
    btn.setAttribute('aria-current', idx === clamped ? 'step' : 'false');
    btn.classList.toggle('is-active', idx === clamped);
  });

  const transcriptBody = document.getElementById('mv2-tour-transcript-text');
  if (transcriptBody) transcriptBody.textContent = beat.text || '';
}

function updateTourPlayUi(ex) {
  const playBtn = document.getElementById('mv2-tour-play');
  const timeEl = document.getElementById('mv2-tour-time');
  const tour = ex?.storyTour;
  if (playBtn) {
    if (state.tourAwaitContinue) {
      playBtn.innerHTML = 'Continue &rarr;';
      playBtn.setAttribute('aria-label', 'Continue to next beat');
    } else if (state.tourPlaying) {
      playBtn.innerHTML = '&#10074;&#10074; Pause';
      playBtn.setAttribute('aria-label', 'Pause audio close-look');
    } else {
      playBtn.innerHTML = '&#9654; Play';
      playBtn.setAttribute('aria-label', 'Play audio close-look');
    }
  }
  if (timeEl && tour) {
    const cur = state.tourAudio ? state.tourAudio.currentTime : tour.beats[state.tourBeatIdx]?.startSec || 0;
    timeEl.textContent = `${formatTimeSec(cur)} / ${formatTimeSec(tour.durationSec)}`;
  }
}

async function renderLeftStage(ex) {
  const leftContent = document.getElementById('mv2-dlg-left-content');
  const switcher = document.getElementById('mv2-dlg-left-switcher');
  if (!leftContent || !switcher) return;

  const hasStoryTour = Boolean(ex.storyTour && Array.isArray(ex.storyTour.beats) && ex.storyTour.beats.length > 0);
  if (state.leftTab !== 'story' || !hasStoryTour) state.leftTab = 'photo';

  leftContent.classList.toggle('has-switcher', hasStoryTour);
  switcher.style.display = hasStoryTour ? '' : 'none';
  switcher.innerHTML = hasStoryTour
    ? `
      <button type="button" class="mv2-stage-tab" data-mv2-left-tab="photo" aria-pressed="${state.leftTab === 'photo'}">Object Photo</button>
      <button type="button" class="mv2-stage-tab" data-mv2-left-tab="story" aria-pressed="${state.leftTab === 'story'}">&#9654; Audio Close-Look (${formatTimeSec(ex.storyTour.durationSec)})</button>
    `
    : '';

  switcher.querySelectorAll('[data-mv2-left-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.getAttribute('data-mv2-left-tab');
      if (nextTab === state.leftTab) return;
      stopTourAudio();
      state.leftTab = nextTab;
      if (nextTab === 'story') {
        state.tourHasStarted = false;
      }
      if (state.leftTab !== 'photo') {
        state.loupeActive = false;
        const lens = document.getElementById('mv2-loupe-lens');
        if (lens) lens.style.display = 'none';
        document.getElementById('mv2-btn-loupe')?.setAttribute('aria-pressed', 'false');
      }
      renderLightboxContent(ex);
    });
  });

  if (state.leftTab === 'story' && hasStoryTour) {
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

    leftContent.innerHTML = `
      <div class="mv2-tour-shell ${isSolemn ? 'is-solemn' : ''}">
        <div class="mv2-tour-viewport ${isParchment ? 'is-parchment-mat' : ''}">
          <div id="mv2-tour-zoom-target" class="${targetClasses.join(' ')}">
            <img src="${escapeHtml(getAssetUrl(ex.image))}" alt="${escapeHtml(ex.alt || ex.title)}" />
            ${isSolemn ? '' : '<span id="mv2-tour-spotlight" class="mv2-tour-spotlight" aria-hidden="true"></span>'}
          </div>
          <div class="mv2-tour-caption-bar">
            <span id="mv2-tour-beat-label">${isStarted ? `${state.tourBeatIdx + 1} / ${tour.beats.length} &middot; ${escapeHtml(beat0.label)}` : `Audio Close-Look &middot; ${tour.beats.length} beats &middot; Press Play`}</span>
            <span class="mv2-tour-voice">${escapeHtml(tour.voiceLabel || 'British Historian')}</span>
          </div>
        </div>

        <div class="mv2-tour-controls">
          <button type="button" class="mv2-btn-gold" id="mv2-tour-play">&#9654; Play</button>
          <div class="mv2-tour-beats" role="group" aria-label="Close-look beats">
            ${tour.beats
              .map(
                (b, i) =>
                  `<button type="button" class="mv2-tour-beat-pill ${isStarted && i === state.tourBeatIdx ? 'is-active' : ''}" data-tour-beat="${i}" title="${escapeHtml(b.label)}" aria-current="${isStarted && i === state.tourBeatIdx ? 'step' : 'false'}">${i + 1}</button>`,
              )
              .join('')}
          </div>
          <span class="mv2-tour-time" id="mv2-tour-time">0:00 / ${formatTimeSec(tour.durationSec)}</span>
          <label class="mv2-tour-pause-toggle" title="Pause automatically after each beat for class discussion">
            <input type="checkbox" id="mv2-tour-pause-chk" ${state.tourPauseBetweenBeats ? 'checked' : ''} />
            <span>Pause at beats</span>
          </label>
          <button type="button" class="mv2-ctrl-btn mv2-tour-tr-btn" id="mv2-tour-tr-btn" aria-expanded="${state.tourTranscriptOpen}">Transcript</button>
        </div>

        <div class="mv2-tour-transcript" id="mv2-tour-transcript" style="${state.tourTranscriptOpen ? '' : 'display:none;'}">
          <p id="mv2-tour-transcript-text">${escapeHtml(beat0.text)}</p>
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
      audio.ontimeupdate = () => {
        const cur = audio.currentTime || 0;
        const activeBeat = tour.beats[state.tourBeatIdx];
        if (state.tourPauseBetweenBeats && state.tourPlaying && activeBeat && cur >= activeBeat.endSec && state.tourBeatIdx < tour.beats.length - 1) {
          audio.pause();
          state.tourPlaying = false;
          state.tourAwaitContinue = true;
          updateTourPlayUi(ex);
          return;
        }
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
        state.tourAwaitContinue = false;
        updateTourPlayUi(ex);
      };
      state.tourAudio = audio;
      return audio;
    };

    const jumpToBeat = (idx, autoPlay = false) => {
      const clamped = Math.max(0, Math.min(idx, tour.beats.length - 1));
      state.tourAwaitContinue = false;
      state.tourHasStarted = true;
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

    document.getElementById('mv2-tour-play')?.addEventListener('click', () => {
      const audio = ensureAudio();
      if (state.tourAwaitContinue) {
        jumpToBeat(Math.min(tour.beats.length - 1, state.tourBeatIdx + 1), true);
        return;
      }
      if (state.tourPlaying && !audio.paused) {
        audio.pause();
        state.tourPlaying = false;
        updateTourPlayUi(ex);
        return;
      }
      pauseAllOtherPageAudio();
      if (!state.tourHasStarted) {
        state.tourHasStarted = true;
        applyTourBeatVisual(ex, state.tourBeatIdx);
      }
      if (audio.ended || (audio.currentTime === 0 && state.tourBeatIdx > 0)) {
        const t = tour.beats[state.tourBeatIdx]?.startSec || 0;
        try {
          audio.currentTime = t;
        } catch (_) {}
      }
      audio.play().then(() => {
        state.tourPlaying = true;
        updateTourPlayUi(ex);
      }).catch(() => {});
    });

    leftContent.querySelectorAll('[data-tour-beat]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToBeat(Number(btn.getAttribute('data-tour-beat')), state.tourPlaying));
    });

    document.getElementById('mv2-tour-pause-chk')?.addEventListener('change', (e) => {
      state.tourPauseBetweenBeats = Boolean(e.target.checked);
      if (!state.tourPauseBetweenBeats && state.tourAwaitContinue) {
        state.tourAwaitContinue = false;
        updateTourPlayUi(ex);
      }
    });

    document.getElementById('mv2-tour-tr-btn')?.addEventListener('click', (e) => {
      state.tourTranscriptOpen = !state.tourTranscriptOpen;
      const box = document.getElementById('mv2-tour-transcript');
      if (box) box.style.display = state.tourTranscriptOpen ? '' : 'none';
      e.currentTarget.setAttribute('aria-expanded', String(state.tourTranscriptOpen));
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

function renderLightboxContent(ex) {
  const items = getActiveItems();
  const idx = Math.max(0, items.findIndex((x) => x.id === ex.id));
  const isSolemn = ex.tone === 'solemn';
  if (isSolemn) state.hideLabelMode = false;

  const metaEl = document.getElementById('mv2-dlg-meta');
  if (metaEl) {
    metaEl.innerHTML = `
      <span class="mv2-dlg-chip gold">${escapeHtml(state.hideLabelMode ? 'Label Hidden' : ex.date)}</span>
      <span class="mv2-dlg-chip">${escapeHtml(ex.keyStage)} &bull; ${escapeHtml(ex.unitTitle)}</span>
      <span class="mv2-dlg-chip">${idx + 1} / ${items.length || 1}</span>`;
  }

  const hideBtn = document.getElementById('mv2-btn-hidelabel');
  if (hideBtn) {
    const canHide = !isSolemn && Boolean(ex.hideLabelPrompt);
    hideBtn.style.display = canHide ? '' : 'none';
    hideBtn.textContent = state.hideLabelMode ? 'Show Label' : 'Hide Label';
    hideBtn.setAttribute('aria-pressed', String(state.hideLabelMode));
  }
  document.getElementById('mv2-btn-loupe')?.setAttribute('aria-pressed', String(state.loupeActive));

  renderLeftStage(ex);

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
      renderLightboxContent(ex);
    });
    return;
  }

  const archivePrefix = ex.institutionType === 'database' ? '&#128450;&#65039; Recorded via' : '&#127963;&#65039;';
  const archivePill = ex.archiveUrl
    ? `<a class="mv2-museum-link" href="${escapeHtml(ex.archiveUrl)}" target="_blank" rel="noopener noreferrer">
         <span>${archivePrefix} ${escapeHtml(ex.archiveName)}</span>
         <span aria-hidden="true">&#8599;</span>
       </a>`
    : `<span class="mv2-museum-link">${archivePrefix} ${escapeHtml(ex.archiveName)}</span>`;

  const provenanceHeader = `
    <div>
      <div class="mv2-dlg-eyebrow">${escapeHtml(ex.wing)} &bull; ${escapeHtml(ex.eraLabel)}</div>
      <h1 id="mv2-dlg-title" class="mv2-dlg-title">${escapeHtml(ex.title)}</h1>
      <div class="mv2-provenance-pills">
        ${archivePill}
        ${ex.scale ? `<span class="mv2-scale-pill">&#128207; ${escapeHtml(ex.scale)}</span>` : ''}
        ${ex.location?.place ? `<span class="mv2-place-pill">&#128205; ${escapeHtml(ex.location.place)}</span>` : ''}
        ${ex.isDocumentaryPhoto ? `<span class="mv2-photo-tag">Archival Photograph</span>` : ''}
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

  stackEl.querySelectorAll('[data-jump-obj]').forEach((btn) => {
    btn.addEventListener('click', () => openMuseumV2Exhibit(btn.getAttribute('data-jump-obj')));
  });
}

export function openMuseumV2Exhibit(exhibitId, options = {}) {
  stopTourAudio();
  const explicitUnit = String(options?.unitId || '').trim();
  if (explicitUnit) {
    state.unitScope = explicitUnit;
    state.wing = 'all';
    state.era = 'all';
    state.keyStage = 'all';
    state.pilotOnly = false;
    state.activeKs2AllScope = false;
  }
  const ks2Only = isKs2Scope(state.unitScope === 'ALL' ? '' : state.unitScope);
  const ex = getMuseumV2ExhibitById(exhibitId, { ks2Only });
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

  const hasStoryTour = Boolean(ex.storyTour && Array.isArray(ex.storyTour.beats) && ex.storyTour.beats.length > 0);
  state.activeExhibitId = ex.id;
  state.leftTab = hasStoryTour && !state.hideLabelMode ? 'story' : 'photo';
  state.tourBeatIdx = 0;
  state.tourHasStarted = false;
  state.tourTranscriptOpen = false;
  state.loupeActive = false;
  const lens = document.getElementById('mv2-loupe-lens');
  if (lens) lens.style.display = 'none';
  renderLightboxContent(ex);
  if (!dlg.open) dlg.showModal();
}

async function renderStageBody() {
  const stageEl = document.getElementById('mv2-stage-body');
  if (!stageEl) return;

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
                <span class="mv2-card-badge-left">${escapeHtml(ex.date)}</span>
                <span class="mv2-card-badge-right is-single">${escapeHtml(formatLocationBadge(ex))}</span>
              </div>
              <div class="mv2-card-body">
                <div class="mv2-card-kicker">${escapeHtml(ex.wing)} &bull; ${escapeHtml(ex.keyStage)} &bull; ${escapeHtml(ex.unitTitle)}</div>
                <h2 class="mv2-card-title">${escapeHtml(ex.title)}</h2>
                <p class="mv2-card-hook">${escapeHtml(ex.hook)}</p>
                <div class="mv2-card-meta">
                  <span>${escapeHtml(ex.archiveName)}</span>
                  <span class="mv2-card-cta">${ex.storyTour ? '&#127911; Audio Close-Look &rarr;' : 'Inspect &rarr;'}</span>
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
  if (state.unitScope !== 'ALL') {
    state.wing = 'all';
    state.era = 'all';
    state.keyStage = 'all';
  }

  const unitCol = state.unitScope !== 'ALL' ? getMuseumV2UnitMeta(state.unitScope) : null;
  const scopedUnits = getAllMuseumV2UnitIds({ ks2Only });
  const isShoahUnit = state.unitScope === 'the_shoah';
  const unitLocked = isUnitLockedMode();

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
    : ks2Only
      ? `Key Stage 2 Museum Objects across all ${scopedUnits.length} Primary topics—calm close-looking, object stories, and direct links to every lesson.`
      : 'Museum objects and primary documentary plates—calm close-looking, tailored object stories, and direct links to every lesson.';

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
            </div>
          </div>
        </header>

        ${
          unitCol
            ? `<div style="height:18px;"></div>`
            : `
          <section class="mv2-filters" aria-label="Filter museum exhibits">
            <div class="mv2-wing-pills" role="group" aria-label="Filter by Wing">
              <span class="mv2-filter-label">Wing</span>
              <button type="button" class="mv2-pill" data-mv2-wing="all" aria-pressed="${state.wing === 'all'}">All Wings</button>
              ${MUSEUM_V2_WINGS.map(
                (w) =>
                  `<button type="button" class="mv2-pill" data-mv2-wing="${escapeHtml(w)}" aria-pressed="${state.wing === w}">${escapeHtml(w)}</button>`,
              ).join('')}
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

  mainContent.querySelectorAll('[data-mv2-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.view = btn.getAttribute('data-mv2-view');
      mainContent.querySelectorAll('[data-mv2-view]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-mv2-view') === state.view));
      });
      renderStageBody();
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
  if (['galleries', 'timeline'].includes(mode)) {
    state.view = mode;
    renderMuseumV2View(state.unitScope, { preserveKs2AllScope: true });
  }
}
