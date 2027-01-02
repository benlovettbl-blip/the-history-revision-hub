/**
 * HistoryStep — Key Stage 1 Object Museum ("Our Handling Table")
 * Ages 5–7 (Years 1–2) · Warm Cream #FDF8EE · Self-hosted Lexend · Audio-First
 *
 * Strict KS1 Safeguarding:
 *  - Shows ONLY the 6 KS1 units (24 Eyes-First verified commercial-cleared objects).
 *  - Zero upper-stage leaks (KS2 / KS3 / GCSE / The Shoah), zero timers, zero streaks,
 *    zero external outbound links in pupil-locked mode, zero window.speechSynthesis.
 */

import './ks1_museum_view.css';
import { getAssetUrl, resolveAudioUrl } from './assets.js';
import { isKs1UnitId } from '../utils/ks1_mode.js';
import {
  KS1_MUSEUM_UNIT_IDS,
  KS1_MUSEUM_UNIT_METAS,
  getKs1MuseumUnitMeta,
} from '../data/museum_v2/units/ks1_museum.js';
import {
  getMuseumV2ExhibitById,
  getMuseumV2Exhibits,
  loadMuseumV2AudioCloseLook,
} from '../data/museum_v2/pilot_curated.js';
import { isKs1SfxEnabled, toggleKs1Sfx, playKs1Tap } from '../utils/ks1_sfx.js';

const TIME_BUCKETS = [
  { key: 'Long Ago', label: 'Long, Long Ago (Castles & Coins)', badge: '1282 – 1500' },
  { key: 'Beyond Living Memory', label: 'Beyond Living Memory (Great Fire, Nurses & Early Flight)', badge: '1660 – 1936' },
  { key: 'Living Memory', label: 'Living Memory (Older Grown-Ups & Today)', badge: '1937 – Today' },
];

const ks1State = {
  unitScope: 'ALL',
  view: 'shelf', // 'shelf' | 'timeline'
  activeObjectId: null,
  hideLabelMode: false,
  tourAudio: null,
  tourBeatIdx: 0,
  tourHasStarted: false,
  tourPlaying: false,
  transcriptOpen: false,
};

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isLockedParamActive() {
  if (typeof window === 'undefined') return false;
  try {
    const p = new URLSearchParams(window.location.search);
    return p.get('locked') === 'true' || p.get('mode') === 'pupil' || p.get('safeguard') === 'true';
  } catch (_) {
    return false;
  }
}

function isSingleUnitLocked() {
  if (typeof window === 'undefined') return false;
  try {
    const p = new URLSearchParams(window.location.search);
    const u = String(p.get('unit') || '').trim();
    return Boolean(isLockedParamActive() && u && isKs1UnitId(u));
  } catch (_) {
    return false;
  }
}

function formatTimeSec(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function stopKs1MuseumAudio() {
  if (ks1State.tourAudio) {
    try {
      ks1State.tourAudio.pause();
      ks1State.tourAudio.onended = null;
      ks1State.tourAudio.ontimeupdate = null;
      ks1State.tourAudio.src = '';
    } catch (_) {}
    ks1State.tourAudio = null;
  }
  ks1State.tourPlaying = false;
}

function pauseOtherAudio() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('audio').forEach((a) => {
    if (a !== ks1State.tourAudio && !a.paused) {
      try {
        a.pause();
      } catch (_) {}
    }
  });
}

function getActiveKs1Objects() {
  const scope = ks1State.unitScope && isKs1UnitId(ks1State.unitScope) ? ks1State.unitScope : 'ALL';
  return getMuseumV2Exhibits({ unitId: scope, ks1Only: true });
}

function ensureKs1MuseumDialog() {
  if (typeof document === 'undefined') return null;
  let dlg = document.getElementById('hh-ks1-museum-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'hh-ks1-museum-dialog';
    dlg.className = 'ks1m-dialog';
    dlg.tabIndex = -1;
    dlg.setAttribute('aria-labelledby', 'ks1m-dlg-title');
    dlg.innerHTML = `
      <div class="ks1m-dlg-top">
        <div class="ks1m-dlg-actions">
          <button type="button" class="ks1m-dlg-nav-btn" id="ks1m-btn-prev" aria-label="Back to previous object">&larr; Back</button>
          <span id="ks1m-nav-counter" style="font-weight:700;font-size:0.94rem;color:#7c2d12;padding:0 6px;"></span>
          <button type="button" class="ks1m-dlg-nav-btn" id="ks1m-btn-next" aria-label="Next object">Next &rarr;</button>
        </div>
        <div class="ks1m-dlg-actions">
          <button type="button" class="ks1m-dlg-nav-btn" id="ks1m-btn-hidelabel" aria-pressed="false">Hide Label (Carpet Mode)</button>
          <form method="dialog" style="margin:0;">
            <button type="submit" class="ks1m-dlg-nav-btn ks1m-dlg-close" aria-label="Close object">Close &times;</button>
          </form>
        </div>
      </div>
      <div class="ks1m-dlg-stage">
        <div class="ks1m-dlg-left" id="ks1m-dlg-left"></div>
        <div class="ks1m-dlg-right" id="ks1m-dlg-right"></div>
      </div>`;
    document.body.appendChild(dlg);

    dlg.addEventListener('close', () => {
      stopKs1MuseumAudio();
    });

    dlg.querySelector('#ks1m-btn-prev')?.addEventListener('click', () => {
      playKs1Tap();
      const items = getActiveKs1Objects();
      if (!items.length) return;
      const idx = items.findIndex((x) => x.id === ks1State.activeObjectId);
      openKs1MuseumObject(items[(idx - 1 + items.length) % items.length].id);
    });

    dlg.querySelector('#ks1m-btn-next')?.addEventListener('click', () => {
      playKs1Tap();
      const items = getActiveKs1Objects();
      if (!items.length) return;
      const idx = items.findIndex((x) => x.id === ks1State.activeObjectId);
      openKs1MuseumObject(items[(idx + 1) % items.length].id);
    });

    dlg.querySelector('#ks1m-btn-hidelabel')?.addEventListener('click', () => {
      playKs1Tap();
      ks1State.hideLabelMode = !ks1State.hideLabelMode;
      const ex = getMuseumV2ExhibitById(ks1State.activeObjectId, { ks1Only: true });
      if (ex) renderKs1DialogContent(ex, { preserveAudioStage: true });
    });

    document.addEventListener('keydown', (e) => {
      if (!dlg.open) return;
      if (ks1State.hideLabelMode && e.code === 'Space') {
        e.preventDefault();
        ks1State.hideLabelMode = false;
        const ex = getMuseumV2ExhibitById(ks1State.activeObjectId, { ks1Only: true });
        if (ex) renderKs1DialogContent(ex);
      }
    });
  }
  return dlg;
}

function applyKs1BeatVisual(ex, beatIdx) {
  const tour = ex?.storyTour;
  if (!tour?.beats?.length) return;
  const clamped = Math.max(0, Math.min(beatIdx, tour.beats.length - 1));
  ks1State.tourBeatIdx = clamped;
  const beat = tour.beats[clamped];

  const imgWrap = document.getElementById('ks1m-zoom-target');
  if (imgWrap) {
    imgWrap.style.transformOrigin = `${Number(beat.originX ?? 50)}% ${Number(beat.originY ?? 50)}%`;
    imgWrap.style.transform = `scale(${Number(beat.scale ?? 1)})`;
  }

  const spotEl = document.getElementById('ks1m-spotlight');
  if (spotEl) {
    spotEl.classList.remove('is-visible');
    if (beat.spotlight) {
      const sp = beat.spotlight;
      spotEl.style.left = `${Number(sp.xPct ?? 50)}%`;
      spotEl.style.top = `${Number(sp.yPct ?? 50)}%`;
      spotEl.style.width = `${Number(sp.rxPct ?? 8) * 2}%`;
      spotEl.style.height = `${Number(sp.ryPct ?? 6) * 2}%`;
      void spotEl.offsetWidth;
      spotEl.classList.add('is-visible');
    }
  }

  const capEl = document.getElementById('ks1m-beat-caption');
  if (capEl) {
    capEl.textContent = ks1State.hideLabelMode
      ? `Part ${clamped + 1} of ${tour.beats.length}`
      : `${clamped + 1} / ${tour.beats.length} · ${beat.label}`;
    capEl.classList.add('is-visible');
  }

  document.querySelectorAll('[data-ks1m-beat]').forEach((btn) => {
    const idx = Number(btn.getAttribute('data-ks1m-beat'));
    btn.classList.toggle('is-active', idx === clamped);
    btn.setAttribute('aria-current', idx === clamped ? 'step' : 'false');
  });

  const trText = document.getElementById('ks1m-transcript-text');
  if (trText) trText.textContent = beat.text || '';
}

function updateKs1PlayUi(ex) {
  const playBtn = document.getElementById('ks1m-play-btn');
  const timeEl = document.getElementById('ks1m-time');
  const stageEl = document.querySelector('#hh-ks1-museum-dialog .ks1m-dlg-stage');
  const tour = ex?.storyTour;
  if (stageEl) {
    stageEl.classList.toggle('is-listening-focus', Boolean(ks1State.tourPlaying));
  }
  if (playBtn) {
    playBtn.classList.toggle('is-playing', ks1State.tourPlaying);
    playBtn.innerHTML = ks1State.tourPlaying
      ? '<i class="fa-solid fa-pause" aria-hidden="true"></i> <span>Pause</span>'
      : '<i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Listen</span>';
  }
  if (timeEl && tour) {
    const cur = ks1State.tourAudio ? ks1State.tourAudio.currentTime : tour.beats[ks1State.tourBeatIdx]?.startSec || 0;
    timeEl.textContent = `${formatTimeSec(cur)} / ${formatTimeSec(tour.durationSec)}`;
  }
}

function renderKs1LeftStage(ex) {
  const leftEl = document.getElementById('ks1m-dlg-left');
  if (!leftEl) return;

  const tour = ex.storyTour && Array.isArray(ex.storyTour.beats) && ex.storyTour.beats.length > 0
    ? ex.storyTour
    : null;
  const imgUrl = esc(getAssetUrl(ex.image));
  const altText = ks1State.hideLabelMode ? 'Mystery museum object' : esc(ex.alt || ex.title);

  if (!tour) {
    leftEl.innerHTML = `
      <div class="ks1m-viewport">
        <div class="ks1m-zoom-target">
          <img src="${imgUrl}" alt="${altText}" />
        </div>
      </div>`;
    return;
  }

  const beat0 = tour.beats[ks1State.tourBeatIdx] || tour.beats[0];
  leftEl.innerHTML = `
    <div class="ks1m-viewport">
      <div id="ks1m-zoom-target" class="ks1m-zoom-target">
        <img src="${imgUrl}" alt="${altText}" />
        <span id="ks1m-spotlight" class="ks1m-spotlight" aria-hidden="true"></span>
      </div>
      <div id="ks1m-beat-caption" class="ks1m-beat-caption ${ks1State.tourHasStarted ? 'is-visible' : ''}" aria-live="polite">
        ${ks1State.tourHasStarted ? (ks1State.hideLabelMode ? `Part ${ks1State.tourBeatIdx + 1} of ${tour.beats.length}` : `${ks1State.tourBeatIdx + 1} / ${tour.beats.length} · ${esc(beat0.label)}`) : ''}
      </div>
    </div>
    <div class="ks1m-audio-bar">
      <button type="button" class="ks1m-play-btn" id="ks1m-play-btn">
        <i class="fa-solid fa-volume-high" aria-hidden="true"></i> <span>Listen</span>
      </button>
      <div class="ks1m-beat-pills" role="group" aria-label="Story parts">
        ${tour.beats
          .map(
            (b, i) =>
              `<button type="button" class="ks1m-beat-pill ${ks1State.tourHasStarted && i === ks1State.tourBeatIdx ? 'is-active' : ''}" data-ks1m-beat="${i}" title="${esc(b.label)}">${i + 1}</button>`,
          )
          .join('')}
      </div>
      <span class="ks1m-time" id="ks1m-time">0:00 / ${formatTimeSec(tour.durationSec)}</span>
      <button type="button" class="ks1m-dlg-nav-btn" id="ks1m-tr-btn" aria-expanded="${ks1State.transcriptOpen}" style="min-height:44px;font-size:0.86rem;">
        Read Words
      </button>
    </div>
    <div class="ks1m-transcript-box" id="ks1m-transcript-box" style="${ks1State.transcriptOpen ? '' : 'display:none;'}">
      <p id="ks1m-transcript-text" style="margin:0;">${esc(beat0.text)}</p>
    </div>`;

  if (ks1State.tourHasStarted) applyKs1BeatVisual(ex, ks1State.tourBeatIdx);

  const ensureAudio = () => {
    if (ks1State.tourAudio) return ks1State.tourAudio;
    const audio = new Audio(resolveAudioUrl(tour.audio));
    audio.preload = 'metadata';
    audio.ontimeupdate = () => {
      const cur = audio.currentTime || 0;
      let matched = ks1State.tourBeatIdx;
      for (let i = tour.beats.length - 1; i >= 0; i--) {
        if (cur >= tour.beats[i].startSec - 0.15) {
          matched = i;
          break;
        }
      }
      if (matched !== ks1State.tourBeatIdx) applyKs1BeatVisual(ex, matched);
      updateKs1PlayUi(ex);
    };
    audio.onended = () => {
      ks1State.tourPlaying = false;
      updateKs1PlayUi(ex);
    };
    ks1State.tourAudio = audio;
    return audio;
  };

  document.getElementById('ks1m-play-btn')?.addEventListener('click', () => {
    playKs1Tap();
    const audio = ensureAudio();
    if (ks1State.tourPlaying && !audio.paused) {
      audio.pause();
      ks1State.tourPlaying = false;
      updateKs1PlayUi(ex);
      return;
    }
    pauseOtherAudio();
    if (!ks1State.tourHasStarted) {
      ks1State.tourHasStarted = true;
      applyKs1BeatVisual(ex, ks1State.tourBeatIdx);
    }
    audio.play().then(() => {
      ks1State.tourPlaying = true;
      updateKs1PlayUi(ex);
    }).catch(() => {});
  });

  leftEl.querySelectorAll('[data-ks1m-beat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Tap();
      const idx = Number(btn.getAttribute('data-ks1m-beat'));
      ks1State.tourHasStarted = true;
      applyKs1BeatVisual(ex, idx);
      const audio = ensureAudio();
      const targetSec = tour.beats[idx]?.startSec || 0;
      const seek = () => {
        try {
          audio.currentTime = targetSec;
        } catch (_) {}
      };
      if (audio.readyState >= 1) seek();
      else audio.addEventListener('loadedmetadata', seek, { once: true });
      if (ks1State.tourPlaying) {
        audio.play().catch(() => {});
      }
      updateKs1PlayUi(ex);
    });
  });

  document.getElementById('ks1m-tr-btn')?.addEventListener('click', (e) => {
    playKs1Tap();
    ks1State.transcriptOpen = !ks1State.transcriptOpen;
    const box = document.getElementById('ks1m-transcript-box');
    if (box) box.style.display = ks1State.transcriptOpen ? '' : 'none';
    e.currentTarget.setAttribute('aria-expanded', String(ks1State.transcriptOpen));
  });

  updateKs1PlayUi(ex);
}

function renderKs1DialogContent(ex, options = {}) {
  const items = getActiveKs1Objects();
  const idx = Math.max(0, items.findIndex((x) => x.id === ex.id));

  const counterEl = document.getElementById('ks1m-nav-counter');
  if (counterEl) counterEl.textContent = `${idx + 1} / ${items.length || 1}`;

  const hideBtn = document.getElementById('ks1m-btn-hidelabel');
  if (hideBtn) {
    hideBtn.textContent = ks1State.hideLabelMode ? 'Show Label' : 'Hide Label (Carpet Mode)';
    hideBtn.setAttribute('aria-pressed', String(ks1State.hideLabelMode));
  }

  const hasMountedStage = Boolean(document.getElementById('ks1m-zoom-target'));
  if (options.preserveAudioStage && hasMountedStage) {
    const imgEl = document.querySelector('#ks1m-zoom-target img');
    if (imgEl) {
      imgEl.alt = ks1State.hideLabelMode ? 'Mystery museum object' : ex.alt || ex.title;
    }
    const tour = ex.storyTour;
    const capEl = document.getElementById('ks1m-beat-caption');
    if (capEl && tour?.beats?.length && ks1State.tourHasStarted) {
      const beat = tour.beats[ks1State.tourBeatIdx] || tour.beats[0];
      capEl.textContent = ks1State.hideLabelMode
        ? `Part ${ks1State.tourBeatIdx + 1} of ${tour.beats.length}`
        : `${ks1State.tourBeatIdx + 1} / ${tour.beats.length} · ${beat.label}`;
    }
    updateKs1PlayUi(ex);
  } else {
    renderKs1LeftStage(ex);
  }

  const rightEl = document.getElementById('ks1m-dlg-right');
  if (!rightEl) return;

  if (ks1State.hideLabelMode) {
    rightEl.innerHTML = `
      <div>
        <span class="ks1m-badge">Carpet Mystery Time</span>
        <h1 id="ks1m-dlg-title" class="ks1m-dlg-title">What Can You Spot First?</h1>
      </div>
      <div class="ks1m-mystery-card">
        <p>${esc(ex.hideLabelPrompt || 'Look closely at this old object. Who do you think used it?')}</p>
        <button type="button" class="ks1m-lesson-cta" id="ks1m-reveal-btn" style="background:#0f766e;justify-content:center;">
          Show Object Name &amp; Story &rarr;
        </button>
      </div>`;
    document.getElementById('ks1m-reveal-btn')?.addEventListener('click', () => {
      playKs1Tap();
      ks1State.hideLabelMode = false;
      renderKs1DialogContent(ex);
    });
    return;
  }

  const ltw = ex.lookTouchWonder || {};
  const firstLesson = Array.isArray(ex.lessons) && ex.lessons.length ? ex.lessons[0] : null;
  const connected = (ex.connected || [])
    .map((c) => ({ ...c, obj: getMuseumV2ExhibitById(c.id, { ks1Only: true }) }))
    .filter((c) => c.obj)
    .slice(0, 2);
  const locked = isLockedParamActive();
  const extraChapter = Array.isArray(ex.chapters) && ex.chapters.length ? ex.chapters[0] : null;

  rightEl.innerHTML = `
    <div>
      <div class="ks1m-card-badges" style="margin-bottom:6px;">
        <span class="ks1m-badge">${esc(ex.date)}</span>
        <span class="ks1m-badge teal">${esc(ex.yearGroup || 'KS1')} &middot; ${esc(ex.unitTitle)}</span>
      </div>
      <h1 id="ks1m-dlg-title" class="ks1m-dlg-title">${esc(ex.title)}</h1>
      ${ex.scale ? `<div class="ks1m-scale-pill"><i class="fa-solid fa-hand" aria-hidden="true"></i> ${esc(ex.scale)}</div>` : ''}
    </div>

    <p class="ks1m-wall-label">${esc(ex.wallLabel)}</p>

    <div class="ks1m-ltw-grid" aria-label="Look, Touch and Wonder prompts">
      ${
        ltw.look
          ? `<button type="button" class="ks1m-ltw-card is-look" data-ltw-card="look">
               <span class="ks1m-ltw-chip"><i class="fa-solid fa-eye" aria-hidden="true"></i> Look</span>
               <span class="ks1m-ltw-text">${esc(ltw.look)}</span>
             </button>`
          : ''
      }
      ${
        ltw.touch
          ? `<button type="button" class="ks1m-ltw-card is-touch" data-ltw-card="touch">
               <span class="ks1m-ltw-chip"><i class="fa-solid fa-hand" aria-hidden="true"></i> Touch</span>
               <span class="ks1m-ltw-text">${esc(ltw.touch)}</span>
             </button>`
          : ''
      }
      ${
        ltw.wonder
          ? `<button type="button" class="ks1m-ltw-card is-wonder" data-ltw-card="wonder">
               <span class="ks1m-ltw-chip"><i class="fa-solid fa-comment-dots" aria-hidden="true"></i> Wonder</span>
               <span class="ks1m-ltw-text">${esc(ltw.wonder)}</span>
             </button>`
          : ''
      }
    </div>

    ${
      firstLesson
        ? `<button type="button" class="ks1m-lesson-cta" id="ks1m-open-lesson" data-unit="${esc(firstLesson.unitId)}" data-idx="${Number(firstLesson.lessonIndex)}">
             <span><i class="fa-solid fa-book-open" aria-hidden="true"></i> Go to ${esc(firstLesson.title)}</span>
             <span>&rarr;</span>
           </button>`
        : ''
    }

    <details class="ks1m-grownup-drawer">
      <summary><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i> Grown-Up Info &amp; Museum Credit</summary>
      <div class="ks1m-grownup-body">
        ${extraChapter ? `<div><strong>${esc(extraChapter.heading)}:</strong> ${esc(extraChapter.body)}</div>` : ''}
        ${ex.grownUpNote ? `<div>${esc(ex.grownUpNote)}</div>` : ''}
        ${
          !locked && ex.isVisitableUkMuseum && ex.institutionName
            ? `<div style="font-size:0.86rem;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:7px 10px;">
                <strong>Grown-ups:</strong> This object is held at <strong>${esc(ex.institutionName)}</strong>${ex.institutionLocation ? ` (${esc(ex.institutionLocation)})` : ''}.${
                  ex.visitUrl
                    ? ` <a href="${esc(ex.visitUrl)}" target="_blank" rel="noopener noreferrer" style="color:#047857;font-weight:700;">Plan a Visit &#8599;</a>`
                    : ''
                }
              </div>`
            : ''
        }
        <div style="font-size:0.84rem;color:#64748b;">
          <strong>Museum Credit:</strong> ${
            !locked && ex.archiveUrl
              ? `<a href="${esc(ex.archiveUrl)}" target="_blank" rel="noopener noreferrer" style="color:#0f766e;">${esc(ex.archiveName)}</a>`
              : esc(ex.archiveName)
          }
        </div>
      </div>
    </details>

    ${
      connected.length && !isSingleUnitLocked()
        ? `<div>
             <div style="font-size:0.86rem;font-weight:700;color:#475569;margin-bottom:8px;">See Another KS1 Object</div>
             <div class="ks1m-next-row">
               ${connected
                 .map(
                   (c) => `
                 <button type="button" class="ks1m-next-card" data-jump-ks1="${esc(c.obj.id)}">
                   <img src="${esc(getAssetUrl(c.obj.image))}" alt="" loading="lazy" />
                   <div style="min-width:0;">
                     <div style="font-size:0.74rem;font-weight:700;color:#c2410c;">${esc(c.obj.date)}</div>
                     <div style="font-size:0.86rem;font-weight:700;line-height:1.25;">${esc(c.obj.title)}</div>
                   </div>
                 </button>`,
                 )
                 .join('')}
             </div>
           </div>`
        : ''
    }`;

  rightEl.querySelectorAll('[data-ltw-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Tap();
      const wasOn = btn.classList.contains('is-highlighted');
      rightEl.querySelectorAll('[data-ltw-card]').forEach((b) => b.classList.remove('is-highlighted'));
      if (!wasOn) btn.classList.add('is-highlighted');
    });
  });

  rightEl.querySelector('#ks1m-open-lesson')?.addEventListener('click', (e) => {
    playKs1Tap();
    const uId = e.currentTarget.getAttribute('data-unit');
    const lIdx = Number(e.currentTarget.getAttribute('data-idx'));
    const dlg = document.getElementById('hh-ks1-museum-dialog');
    if (dlg?.open) dlg.close();
    if (typeof window.switchView === 'function' && uId && isKs1UnitId(uId)) {
      Promise.resolve(window.switchView('lessons', uId)).then(() => {
        setTimeout(() => {
          if (Number.isInteger(lIdx) && lIdx >= 0 && typeof window.renderLessonByIndex === 'function') {
            window.renderLessonByIndex(lIdx);
          }
        }, 70);
      });
    }
  });

  rightEl.querySelectorAll('[data-jump-ks1]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Tap();
      openKs1MuseumObject(btn.getAttribute('data-jump-ks1'));
    });
  });
}

let ks1MuseumOpenSeq = 0;

export async function openKs1MuseumObject(exhibitId, options = {}) {
  const mySeq = ++ks1MuseumOpenSeq;
  stopKs1MuseumAudio();
  const explicitUnit = String(options?.unitId || '').trim();
  if (explicitUnit && isKs1UnitId(explicitUnit)) {
    ks1State.unitScope = explicitUnit;
  }
  const ex = getMuseumV2ExhibitById(exhibitId, { ks1Only: true });
  if (!ex) return;
  if (!ks1State.unitScope || (ks1State.unitScope !== 'ALL' && ks1State.unitScope !== ex.unitId)) {
    ks1State.unitScope = ex.unitId;
  }

  const dlg = ensureKs1MuseumDialog();
  if (!dlg) return;

  ks1State.activeObjectId = ex.id;
  ks1State.hideLabelMode = false;
  ks1State.tourBeatIdx = 0;
  ks1State.tourHasStarted = false;
  ks1State.transcriptOpen = false;

  const needsLazyAudio = Boolean(ex.hasStoryTour && !ex.storyTour);
  renderKs1DialogContent(ex);

  if (!dlg.open) {
    dlg.showModal();
    dlg.focus({ preventScroll: true });
  }
  if (needsLazyAudio) {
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
    if (mySeq !== ks1MuseumOpenSeq || !dlg.open || ks1State.activeObjectId !== ex.id) return;
    if (tour) {
      ex.storyTour = tour;
      renderKs1DialogContent(ex);
    }
  }
  if (options?.autoPlayAudio) {
    const playBtn = document.getElementById('ks1m-play-btn');
    if (playBtn) {
      playBtn.focus({ preventScroll: true });
      playBtn.click();
    }
  }
}

function renderKs1MuseumBody() {
  const stageEl = document.getElementById('ks1m-stage-body');
  if (!stageEl) return;

  const items = getActiveKs1Objects();
  if (ks1State.view === 'shelf') {
    stageEl.innerHTML = `
      <div class="ks1m-grid">
        ${items
          .map(
            (ex) => `
          <button type="button" class="ks1m-card" data-open-ks1="${esc(ex.id)}">
            <div class="ks1m-card-stage">
              <img src="${esc(getAssetUrl(ex.image))}" alt="${esc(ex.alt || ex.title)}" loading="lazy" decoding="async" />
            </div>
            <div class="ks1m-card-body">
              <div class="ks1m-card-badges">
                <span class="ks1m-badge">${esc(ex.date)}</span>
                <span class="ks1m-badge teal">${esc(ex.yearGroup || 'KS1')}</span>
              </div>
              <h2 class="ks1m-card-title">${esc(ex.title)}</h2>
              <p class="ks1m-card-hook">${esc(ex.hook)}</p>
              <div class="ks1m-card-foot">
                <span class="ks1m-card-unit-tag">${esc(ex.unitTitle)}</span>
                <span class="ks1m-card-cta">${ex.hasStoryTour || ex.storyTour ? '<i class="fa-solid fa-headphones" aria-hidden="true"></i> Listen &amp; Look' : '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Look Closer'} &rarr;</span>
              </div>
            </div>
          </button>`,
          )
          .join('')}
      </div>`;
  } else {
    const sorted = [...items].sort((a, b) => a.sortYear - b.sortYear);
    stageEl.innerHTML = TIME_BUCKETS.map((bucket) => {
      const groupItems = sorted.filter((x) => x.timeBucket === bucket.key);
      if (!groupItems.length) return '';
      return `
        <section class="ks1m-tl-group" aria-label="${esc(bucket.label)}">
          <h2 class="ks1m-tl-head">
            <span>${esc(bucket.label)}</span>
            <span class="ks1m-badge">${esc(bucket.badge)}</span>
          </h2>
          <div class="ks1m-tl-list">
            ${groupItems
              .map(
                (ex) => `
              <button type="button" class="ks1m-tl-row" data-open-ks1="${esc(ex.id)}">
                <div class="ks1m-tl-date">${esc(ex.date)}</div>
                <div class="ks1m-tl-thumb">
                  <img src="${esc(getAssetUrl(ex.image))}" alt="${esc(ex.alt || ex.title)}" loading="lazy" />
                </div>
                <div>
                  <div style="font-size:1.08rem;font-weight:700;color:#7c2d12;">${esc(ex.title)}</div>
                  <div style="font-size:0.9rem;color:#334155;margin-top:3px;">${esc(ex.hook)}</div>
                </div>
                <span class="ks1m-card-cta" style="min-height:42px;">Look &rarr;</span>
              </button>`,
              )
              .join('')}
          </div>
        </section>`;
    }).join('');
  }

  stageEl.querySelectorAll('[data-open-ks1]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Tap();
      openKs1MuseumObject(btn.getAttribute('data-open-ks1'));
    });
  });
}

export function renderKs1MuseumView(unitId = 'ALL') {
  if (typeof document === 'undefined') return;
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  stopKs1MuseumAudio();
  const cleanUnit = String(unitId || 'ALL').trim();
  ks1State.unitScope = cleanUnit !== 'ALL' && isKs1UnitId(cleanUnit) ? cleanUnit : 'ALL';

  const activeMeta = ks1State.unitScope !== 'ALL' ? getKs1MuseumUnitMeta(ks1State.unitScope) : null;
  const lockedSingle = isSingleUnitLocked();
  const heading = activeMeta ? `${activeMeta.title} — Object Museum` : 'Our KS1 Object Museum';
  const subtitle = activeMeta
    ? `${activeMeta.yearGroup} · Tap any of these ${activeMeta.exhibits.length} real museum clues to look, listen, and wonder together.`
    : '24 real museum objects from castles, the Great Fire, brave nurses, early flyers, and our own streets!';

  mainContent.innerHTML = `
    <section class="ks1m-page" id="hh-ks1-museum-root" aria-label="KS1 Object Museum">
      <div class="ks1m-inner">
        <nav class="ks1m-topbar" aria-label="KS1 Museum Navigation">
          <div class="ks1m-nav-row">
            <button type="button" class="ks1m-pill-btn" id="ks1m-back-home">
              <i class="fa-solid fa-house" aria-hidden="true"></i> <span>KS1 Home</span>
            </button>
            ${
              activeMeta
                ? `<button type="button" class="ks1m-pill-btn" id="ks1m-back-lessons" data-unit="${esc(activeMeta.unitId)}">
                     <i class="fa-solid fa-book-open" aria-hidden="true"></i> <span>Back to Lessons</span>
                   </button>`
                : ''
            }
          </div>
          <div class="ks1m-nav-row">
            <button type="button" class="ks1m-pill-btn ${isKs1SfxEnabled() ? '' : 'is-muted'}" id="ks1m-sfx-btn" aria-pressed="${isKs1SfxEnabled() ? 'true' : 'false'}">
              <i class="fa-solid ${isKs1SfxEnabled() ? 'fa-music' : 'fa-volume-xmark'}" aria-hidden="true"></i>
              <span>Sound FX: ${isKs1SfxEnabled() ? 'On' : 'Off'}</span>
            </button>
          </div>
        </nav>

        <header class="ks1m-hero">
          <div>
            <div class="ks1m-kicker"><i class="fa-solid fa-landmark" aria-hidden="true"></i> HistoryStep &middot; Our Handling Table</div>
            <h1 class="ks1m-title">${esc(heading)}</h1>
            <p class="ks1m-subtitle">${esc(subtitle)}</p>
          </div>
          <div class="ks1m-mode-switch" role="group" aria-label="Choose Museum View">
            <button type="button" class="ks1m-mode-btn" data-ks1m-view="shelf" aria-pressed="${ks1State.view === 'shelf'}">Picture Shelf</button>
            <button type="button" class="ks1m-mode-btn" data-ks1m-view="timeline" aria-pressed="${ks1State.view === 'timeline'}">Time Line</button>
          </div>
        </header>

        ${
          lockedSingle
            ? ''
            : `<div class="ks1m-unit-tabs" role="group" aria-label="Choose a KS1 Topic">
                 <button type="button" class="ks1m-unit-tab" data-ks1m-unit="ALL" aria-pressed="${ks1State.unitScope === 'ALL'}">All 6 Topics (24)</button>
                 ${KS1_MUSEUM_UNIT_IDS.map((uid) => {
                   const m = KS1_MUSEUM_UNIT_METAS[uid];
                   return `<button type="button" class="ks1m-unit-tab" data-ks1m-unit="${esc(uid)}" aria-pressed="${ks1State.unitScope === uid}">${esc(m.shortTitle)}</button>`;
                 }).join('')}
               </div>`
        }

        <div id="ks1m-stage-body"></div>
      </div>
    </section>`;

  document.getElementById('ks1m-back-home')?.addEventListener('click', () => {
    playKs1Tap();
    stopKs1MuseumAudio();
    if (typeof window.returnToDashboard === 'function') window.returnToDashboard();
  });

  document.getElementById('ks1m-back-lessons')?.addEventListener('click', (e) => {
    playKs1Tap();
    stopKs1MuseumAudio();
    const uId = e.currentTarget.getAttribute('data-unit');
    if (uId && typeof window.switchView === 'function') window.switchView('lessons', uId);
  });

  document.getElementById('ks1m-sfx-btn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const on = toggleKs1Sfx();
    btn.classList.toggle('is-muted', !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.innerHTML = `<i class="fa-solid ${on ? 'fa-music' : 'fa-volume-xmark'}" aria-hidden="true"></i> <span>Sound FX: ${on ? 'On' : 'Off'}</span>`;
    if (on) playKs1Tap();
  });

  mainContent.querySelectorAll('[data-ks1m-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Tap();
      ks1State.view = btn.getAttribute('data-ks1m-view');
      mainContent.querySelectorAll('[data-ks1m-view]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-ks1m-view') === ks1State.view));
      });
      renderKs1MuseumBody();
    });
  });

  mainContent.querySelectorAll('[data-ks1m-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playKs1Tap();
      const nextU = btn.getAttribute('data-ks1m-unit') || 'ALL';
      renderKs1MuseumView(nextU);
    });
  });

  renderKs1MuseumBody();
}
