/**
 * HistoryStep - Master Infographic & Visual Revision Mat Viewer
 *
 * Provides a high-resolution, zoomable lightbox modal for NotebookLM and
 * syllabus infographics across Key Stages (CME, EEE, Medicine, USA).
 *
 * Strictly adheres to Institutional Neutrality and Zero AI Educational Jargon.
 */

import { getAssetUrl, resolveAudioUrl } from './engine/assets.js';
import { tryConfigureIosPlaybackSession } from './engine/ios_audio_unlock.js';
import { getNormalizedExamQuestions, hasLessonExamPractice } from './engine/exam_practice_adapter.js';
import { resolveBoardStructureGuide } from './engine/stage5_board_configs.js';
import { notifyLessonProgressUpdated } from './engine/lesson_progress.js';

let manifestCache = (typeof window !== 'undefined' && window.__INFOGRAPHICS_MANIFEST__) || null;
let manifestLoadPromise = null;

export function isInfographicsManifestLoaded() {
  if (manifestCache) return true;
  if (typeof window !== 'undefined' && window.__INFOGRAPHICS_MANIFEST__) {
    manifestCache = window.__INFOGRAPHICS_MANIFEST__;
    return true;
  }
  return false;
}

let currentItem = null;
let currentList = [];
let currentIndex = 0;
let currentRequestedMode = null;
let pendingInitialCinemaView = null;

let zoomLevel = 1;
let panX = 0;
let panY = 0;
let isPanning = false;
let startX = 0;
let startY = 0;
let lastPanX = 0;
let lastPanY = 0;

// Mobile Portrait 1-Card-at-a-Time Story Carousel State
const mobileStoryUnitCache = new Map();
const mobileCarouselState = {
  active: false,
  userForcedFullSheet: false,
  slideIdx: 0,
  slides: [],
  sheet: null,
  unitId: '',
  audio: null,
  audioEl: null,
  playToken: 0,
  playAllActive: false,
  isPlaying: false,
  testMeMode: false,
};

function getMobileCarouselAudioEl() {
  if (!mobileCarouselState.audioEl && typeof Audio !== 'undefined') {
    mobileCarouselState.audioEl = new Audio();
    mobileCarouselState.audioEl.preload = 'auto';
  }
  return mobileCarouselState.audioEl;
}

let desktopTestMeMode = false;

const playlistHostState = {
  active: false,
  unitId: '',
  autoNext: true,
  autoplay: true,
  audio: null,
  upNextTimer: null,
  upNextLeft: 0,
  reportedWatched: false,
  msgBound: false,
};

function getSavedQuickStorySpeed() {
  try {
    const v = parseFloat(localStorage.getItem('hh_quick_story_speed_v1') || '1.0');
    return [0.9, 1.0, 1.15, 1.25, 1.5].includes(v) ? v : 1.0;
  } catch (_) {
    return 1.0;
  }
}

function saveQuickStoryProgress(unitId, lessonId, patch = {}) {
  if (!unitId || !lessonId || typeof localStorage === 'undefined') return;
  try {
    const key = 'hh_quick_story_progress_v1';
    const store = JSON.parse(localStorage.getItem(key) || '{}');
    if (!store[unitId]) store[unitId] = {};
    const prev = store[unitId][lessonId] || {};
    const next = {
      ...prev,
      watched: Boolean(prev.watched || patch.watched || patch.watchedToEnd),
      updatedAt: Date.now(),
    };
    if (typeof patch.quickCheckScore === 'number') {
      next.quickCheckScore = Math.max(Number(prev.quickCheckScore || 0), patch.quickCheckScore);
      next.quickCheckTotal = Number(patch.quickCheckTotal || 3);
    }
    store[unitId][lessonId] = next;
    localStorage.setItem(key, JSON.stringify(store));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('hh-quick-story-progress-updated', { detail: { unitId, lessonId } }));
      if (next.watched) {
        notifyLessonProgressUpdated(unitId, lessonId);
      }
    }
  } catch (_) {}
}

function clearPlaylistUpNext() {
  if (playlistHostState.upNextTimer) {
    clearInterval(playlistHostState.upNextTimer);
    playlistHostState.upNextTimer = null;
  }
  playlistHostState.upNextLeft = 0;
  postToCinemaIframe({ type: 'hh-host-show-upnext', visible: false });
}

function postToCinemaIframe(payload) {
  try {
    const modal = document.getElementById('hub-infographic-modal');
    const iframe = modal?.querySelector('#infographic-frame');
    if (iframe && iframe.contentWindow && iframe.style.display !== 'none') {
      const origin = location.origin && location.origin !== 'null' ? location.origin : '*';
      iframe.contentWindow.postMessage(payload, origin);
    }
  } catch (_) {}
}

function syncHostTimeToIframe() {
  const a = playlistHostState.audio;
  if (!a || !playlistHostState.active) return;
  const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : Number(currentItem?.durationSec || 160);
  if (!playlistHostState.reportedWatched && dur > 10 && a.currentTime / dur >= 0.85 && currentItem) {
    playlistHostState.reportedWatched = true;
    saveQuickStoryProgress(currentItem.unit || playlistHostState.unitId, currentItem.lessonId, { watched: true });
  }
  postToCinemaIframe({
    type: 'hh-host-time',
    currentTime: a.currentTime || 0,
    duration: dur,
    paused: a.paused,
    ended: a.ended,
    playbackRate: a.playbackRate || 1,
  });
}

function ensureHostPlaylistAudio() {
  if (playlistHostState.audio || typeof Audio === 'undefined') return playlistHostState.audio;
  const a = new Audio();
  a.preload = 'auto';
  a.addEventListener('timeupdate', syncHostTimeToIframe);
  a.addEventListener('play', () => {
    syncHostTimeToIframe();
    try {
      if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
    } catch (_) {}
  });
  a.addEventListener('pause', () => {
    syncHostTimeToIframe();
    try {
      if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
    } catch (_) {}
  });
  a.addEventListener('ended', () => {
    if (currentItem) {
      playlistHostState.reportedWatched = true;
      saveQuickStoryProgress(currentItem.unit || playlistHostState.unitId, currentItem.lessonId, { watched: true });
    }
    syncHostTimeToIframe();
    if (playlistHostState.active && playlistHostState.autoNext && currentIndex + 1 < currentList.length) {
      startPlaylistUpNextCountdown();
    }
  });
  playlistHostState.audio = a;
  return a;
}

function stopHostPlaylistAudio() {
  clearPlaylistUpNext();
  const a = playlistHostState.audio;
  if (a) {
    try {
      a.pause();
      a.currentTime = 0;
    } catch (_) {}
  }
  try {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'none';
  } catch (_) {}
}

function loadAndPlayHostItem(item, autoplay = true) {
  clearPlaylistUpNext();
  playlistHostState.reportedWatched = false;
  const a = ensureHostPlaylistAudio();
  if (!a || !item) return;

  const rawAudio =
    item.audio ||
    (item.unit && item.stepNum
      ? `/audio/visual_sheets/${item.unit}/l${String(item.stepNum).padStart(2, '0')}_cinema.mp3`
      : '');
  if (!rawAudio) return;

  const resolved = resolveAudioUrl(rawAudio);
  if (a.src !== resolved) {
    a.src = resolved;
  }
  a.currentTime = 0;
  const spd = getSavedQuickStorySpeed();
  a.playbackRate = spd;
  if ('preservesPitch' in a) a.preservesPitch = true;

  try {
    if ('mediaSession' in navigator && typeof MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: item.stepNum ? `Step ${item.stepNum}: ${item.title || 'Quick Story'}` : item.title || 'HistoryStep Quick Story',
        artist: 'HistoryStep',
        album: item.topic || 'HistoryStep Revision Playlist',
        artwork: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
      navigator.mediaSession.setActionHandler('play', () => a.play().catch(() => {}));
      navigator.mediaSession.setActionHandler('pause', () => a.pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        if (currentIndex > 0) jumpToPlaylistStep(currentIndex - 1, true);
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        if (currentIndex + 1 < currentList.length) jumpToPlaylistStep(currentIndex + 1, true);
      });
    }
  } catch (_) {}

  if (autoplay) {
    a.play().catch(() => {});
  }
}

function jumpToPlaylistStep(targetIdx, autoplay = true) {
  if (targetIdx < 0 || targetIdx >= currentList.length) return;
  clearPlaylistUpNext();
  currentIndex = targetIdx;
  currentItem = currentList[currentIndex];
  currentRequestedMode = 'interactive';
  if (playlistHostState.active) {
    loadAndPlayHostItem(currentItem, autoplay);
  }
  renderCurrentItem();
}

function startPlaylistUpNextCountdown() {
  clearPlaylistUpNext();
  const nextItem = currentList[currentIndex + 1];
  if (!nextItem) return;
  playlistHostState.upNextLeft = 5;
  const nextTitle = nextItem.stepNum ? `Step ${nextItem.stepNum}: ${nextItem.title}` : nextItem.title;
  postToCinemaIframe({ type: 'hh-host-show-upnext', visible: true, nextTitle, secondsLeft: playlistHostState.upNextLeft });
  playlistHostState.upNextTimer = setInterval(() => {
    playlistHostState.upNextLeft -= 1;
    if (playlistHostState.upNextLeft <= 0) {
      clearPlaylistUpNext();
      jumpToPlaylistStep(currentIndex + 1, true);
    } else {
      postToCinemaIframe({ type: 'hh-host-show-upnext', visible: true, nextTitle, secondsLeft: playlistHostState.upNextLeft });
    }
  }, 1000);
}

function ensureHostMessageBridgeBound() {
  if (playlistHostState.msgBound || typeof window === 'undefined') return;
  playlistHostState.msgBound = true;
  window.addEventListener('message', (ev) => {
    if (location.origin && location.origin !== 'null' && ev.origin !== location.origin) return;
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'hh-quick-story-result') {
      saveQuickStoryProgress(msg.unitId || currentItem?.unit, msg.lessonId || currentItem?.lessonId, msg);
    } else if (msg.type === 'hh-player-cmd' && playlistHostState.active) {
      const a = ensureHostPlaylistAudio();
      if (!a) return;
      if (msg.cmd === 'play') {
        clearPlaylistUpNext();
        a.playbackRate = getSavedQuickStorySpeed();
        a.play().catch(() => {});
      } else if (msg.cmd === 'pause') {
        clearPlaylistUpNext();
        a.pause();
      } else if (msg.cmd === 'toggle') {
        clearPlaylistUpNext();
        if (a.paused) {
          a.playbackRate = getSavedQuickStorySpeed();
          a.play().catch(() => {});
        } else {
          a.pause();
        }
      } else if (msg.cmd === 'seek') {
        clearPlaylistUpNext();
        try { a.currentTime = Math.max(0, Number(msg.value || 0)); } catch (_) {}
        syncHostTimeToIframe();
      } else if (msg.cmd === 'speed') {
        const spd = Number(msg.value || 1);
        a.playbackRate = spd;
        if ('preservesPitch' in a) a.preservesPitch = true;
        try { localStorage.setItem('hh_quick_story_speed_v1', String(spd)); } catch (_) {}
        syncHostTimeToIframe();
      } else if (msg.cmd === 'next') {
        if (currentIndex + 1 < currentList.length) jumpToPlaylistStep(currentIndex + 1, true);
      } else if (msg.cmd === 'prev') {
        if (currentIndex > 0) jumpToPlaylistStep(currentIndex - 1, true);
      } else if (msg.cmd === 'cancel-upnext') {
        clearPlaylistUpNext();
      }
    } else if (msg.type === 'hh-cinema-next-step') {
      if (currentIndex + 1 < currentList.length) jumpToPlaylistStep(currentIndex + 1, true);
    } else if (msg.type === 'hh-cinema-open-exam') {
      const targetUnit = msg.unitId || currentItem?.unit || playlistHostState.unitId;
      const targetIdx = Number.isInteger(msg.lessonIndex) ? msg.lessonIndex : currentIndex;
      closeInfographicModal();
      if (targetUnit) {
        const launchOpts = {
          lessonIndex: targetIdx,
          mode: 'okay',
          startStep: 'exam',
          examQuestionId: msg.examQuestionId || null,
          examStem: msg.examStem || '',
        };
        if (typeof window.hhOpenGcseGuidedRevision === 'function') {
          window.hhOpenGcseGuidedRevision(targetUnit, launchOpts);
        } else if (typeof window.launchGcseGuidedRevision === 'function') {
          window.launchGcseGuidedRevision(targetUnit, launchOpts);
        } else {
          import('./gcse_guided_revision.js')
            .then(({ launchGuidedRevisionSession }) => launchGuidedRevisionSession(targetUnit, launchOpts))
            .catch((err) => console.error('[Infographics] Failed to launch guided exam question:', err));
        }
      }
    }
  });
}

function makeQuickStoryCue(str) {
  const KEEP = new Set(['of', 'in', 'to', 'on', 'at', 'by', 'as', 'the', 'and', 'for', 'or']);
  const words = String(str || '').trim().split(/\s+/).filter(Boolean);
  return words
    .map((w) => {
      const m = w.match(/^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9'’.,%+-]*?)([^A-Za-z0-9%]*)$/);
      if (!m) return w;
      const [, pre, core, post] = m;
      if (KEEP.has(core.toLowerCase()) || (core.length <= 2 && !/^\d+$/.test(core))) return w;
      if (/^\d/.test(core)) {
        const pct = core.endsWith('%') ? '%' : '';
        if (core.length === 1) return pre + '?' + post;
        return pre + core[0] + '••' + pct + post;
      }
      return pre + core[0] + '•••' + post;
    })
    .join(' ');
}

function syncIframeTestMeMode(iframeEl, enabled) {
  if (!iframeEl) return;
  try {
    const doc = iframeEl.contentDocument || iframeEl.contentWindow?.document;
    if (!doc || !doc.body) return;
    // If the sheet has its own native setQuickStoryTestMe function, use it directly
    if (typeof iframeEl.contentWindow?.setQuickStoryTestMe === 'function') {
      iframeEl.contentWindow.setQuickStoryTestMe(Boolean(enabled));
      return;
    }
    let styleEl = doc.getElementById('qs-test-me-injected-style');
    if (!styleEl) {
      styleEl = doc.createElement('style');
      styleEl.id = 'qs-test-me-injected-style';
      styleEl.textContent = `
        body.qs-test-me-active .qs-blank {
          color: #92400e !important;
          background: #fef3c7 !important;
          border: 1.5px dashed #d97706 !important;
          border-radius: 4px;
          padding: 0 5px !important;
          font-weight: 800;
          letter-spacing: 0.02em;
          cursor: pointer !important;
          user-select: none;
          transition: all 0.16s ease;
        }
        body.qs-test-me-active .qs-blank.qs-revealed {
          color: #065f46 !important;
          background: #d1fae5 !important;
          border: 1.5px solid #10b981 !important;
          letter-spacing: normal;
        }
        body.qs-test-me-active .caviglioli-svg .svg-recall {
          filter: blur(4.2px);
          cursor: pointer;
          transition: filter 0.18s ease;
        }
        body.qs-test-me-active .caviglioli-svg .svg-recall.qs-revealed {
          filter: none;
          fill: #065f46 !important;
        }
      `;
      doc.head.appendChild(styleEl);
    }
    if (!doc.body.dataset.qsTestMeBound) {
      doc.body.dataset.qsTestMeBound = '1';
      doc.body.addEventListener(
        'click',
        (ev) => {
          if (!doc.body.classList.contains('qs-test-me-active')) return;
          const blank = ev.target.closest('.qs-blank');
          if (blank) {
            ev.stopPropagation();
            ev.preventDefault();
            const nowRevealed = blank.classList.toggle('qs-revealed');
            blank.textContent = nowRevealed ? blank.dataset.qsOrig : makeQuickStoryCue(blank.dataset.qsOrig);
            return;
          }
          const svgRec = ev.target.closest('.svg-recall');
          if (svgRec) {
            ev.stopPropagation();
            ev.preventDefault();
            svgRec.classList.toggle('qs-revealed');
          }
        },
        true,
      );
    }
    const isOn = Boolean(enabled);
    doc.body.classList.toggle('qs-test-me-active', isOn);
    doc.querySelectorAll('.story-card').forEach((card) => {
      const terms = Array.from(card.querySelectorAll('.story-text strong, .story-text b'));
      terms.forEach((el, idx) => {
        if (!el.dataset.qsOrig) el.dataset.qsOrig = el.textContent;
        if (isOn && idx < 2) {
          el.classList.add('qs-blank');
          el.classList.remove('qs-revealed');
          el.textContent = makeQuickStoryCue(el.dataset.qsOrig);
        } else {
          el.classList.remove('qs-blank', 'qs-revealed');
          el.textContent = el.dataset.qsOrig;
        }
      });
    });
    if (!isOn) {
      doc.querySelectorAll('.svg-recall.qs-revealed').forEach((el) => el.classList.remove('qs-revealed'));
    }
  } catch {
    // Ignore cross-origin frame access errors
  }
}

function escapeCarouselAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isNarrowPortraitInfographicViewport() {
  if (typeof window === 'undefined') return false;
  const shortestSide = Math.min(window.innerWidth, window.innerHeight);
  return (
    shortestSide < 520 ||
    (window.innerWidth < 768 && window.innerHeight > window.innerWidth)
  );
}

async function ensureUnitDataLoadedForStorySheet(unitId) {
  if (!unitId || typeof window === 'undefined') return null;
  if (
    window.currentUnitId === unitId &&
    Array.isArray(window.currentUnitData?.lessons) &&
    window.currentUnitData.lessons.length > 0
  ) {
    return window.currentUnitData;
  }
  const dbRaw = window.db?.[unitId] || window.state?.db?.[unitId] || window.unitDatabase?.[unitId];
  const dbUnit = dbRaw?.data || dbRaw;
  if (dbUnit && !dbUnit._isIndexStub && Array.isArray(dbUnit.lessons) && dbUnit.lessons.length > 0) {
    return dbUnit;
  }
  if (mobileStoryUnitCache.has(unitId)) {
    return mobileStoryUnitCache.get(unitId);
  }
  try {
    const res = await fetch(`/data/${encodeURIComponent(unitId)}.json`);
    if (res.ok) {
      const json = await res.json();
      const unwrapped = json?.data || json;
      if (unwrapped && Array.isArray(unwrapped.lessons)) {
        mobileStoryUnitCache.set(unitId, unwrapped);
        return unwrapped;
      }
    }
  } catch (e) {}
  return null;
}

function lookupLessonVisualStorySheet(item) {
  if (!item || typeof window === 'undefined') return null;
  const unitId = item.unit || window.currentUnitId || window.state?.selectedUnitId || '';

  const candidateLessonLists = [];
  if (
    Array.isArray(window.currentUnitData?.lessons) &&
    (!unitId || !window.currentUnitId || window.currentUnitId === unitId)
  ) {
    candidateLessonLists.push(window.currentUnitData.lessons);
  }
  if (
    Array.isArray(window.state?.activeUnitData?.lessons) &&
    (!unitId || !window.state?.selectedUnitId || window.state.selectedUnitId === unitId)
  ) {
    candidateLessonLists.push(window.state.activeUnitData.lessons);
  }
  if (unitId) {
    const rawUnit =
      window.db?.[unitId] ||
      window.state?.db?.[unitId] ||
      window.unitDatabase?.[unitId] ||
      mobileStoryUnitCache.get(unitId);
    const unitObj = rawUnit?.data || rawUnit;
    if (unitObj && Array.isArray(unitObj.lessons)) {
      candidateLessonLists.push(unitObj.lessons);
    }
  }

  const targetSlug = String(item.slug || '').trim();
  const targetLessonNorm = String(item.lessonId || '')
    .trim()
    .replace(/^lesson_/i, '');
  const urlNumMatch = String(item.interactiveUrl || '').match(/lesson_(\d+)_visual_story\.html/i);
  const urlNumRaw = urlNumMatch ? urlNumMatch[1] : null;

  for (const lessons of candidateLessonLists) {
    let matched = null;
    if (targetSlug) {
      matched = lessons.find((l) => l?.visual_story_sheet?.slug === targetSlug);
    }
    if (!matched && targetLessonNorm) {
      matched = lessons.find(
        (l) =>
          l?.id === item.lessonId ||
          String(l?.id || '').replace(/^lesson_/i, '') === targetLessonNorm,
      );
    }
    if (!matched && urlNumRaw !== null) {
      matched = lessons.find((l) => {
        const vNum = l?.visual_story_sheet?.num;
        if (vNum === undefined || vNum === null) return false;
        return (
          String(vNum) === urlNumRaw ||
          parseInt(String(vNum), 10) === parseInt(urlNumRaw, 10)
        );
      });
    }
    if (
      matched &&
      matched.visual_story_sheet &&
      Array.isArray(matched.visual_story_sheet.cards) &&
      matched.visual_story_sheet.cards.length > 0
    ) {
      return {
        lesson: matched,
        sheet: matched.visual_story_sheet,
        unitId: unitId || 'cme_new',
      };
    }
  }
  return null;
}

function buildMobileStorySlides(sheet, unitId) {
  const cards = Array.isArray(sheet?.cards) ? sheet.cards : [];
  const bridges = Array.isArray(sheet?.bridges) ? sheet.bridges : [];
  const sheetNum = String(sheet?.num ?? '01');
  const slides = cards.map((card, idx) => ({
    kind: 'card',
    cardIdx: idx,
    stageCount: cards.length,
    badge: card.badge || `Stage ${idx + 1}`,
    date: card.date || '',
    heading: card.heading || `Stage ${idx + 1}`,
    img: card.img || '',
    stat: card.stat || '',
    html: card.html || '',
    spoken: card.spoken || '',
    bridge:
      bridges[idx] ||
      (idx === cards.length - 1 && sheet?.takeaway ? 'Summary Takeaway' : ''),
    audioSrc: `/audio/visual_sheets/${encodeURIComponent(unitId)}/l${sheetNum}_s${idx + 1}.mp3`,
  }));

  if (sheet?.takeaway) {
    slides.push({
      kind: 'takeaway',
      cardIdx: cards.length,
      stageCount: cards.length,
      badge: 'Key Takeaway',
      date: sheet.datesBadge || sheet.ktBadge || '',
      heading: sheet.title || 'The Big Story in One Sentence',
      img: '',
      stat: sheet.ktBadge || 'Big-Picture Outcome',
      html: sheet.takeaway,
      spoken: sheet.spokenTakeaway || sheet.takeaway || '',
      vocab: Array.isArray(sheet.vocab) ? sheet.vocab : [],
      bridge: '',
      audioSrc: `/audio/visual_sheets/${encodeURIComponent(unitId)}/l${sheetNum}_takeaway.mp3`,
    });
  }

  return slides;
}

function stopMobileCarouselAudio() {
  mobileCarouselState.playToken += 1;
  if (mobileCarouselState.audio) {
    try {
      mobileCarouselState.audio.onended = null;
      mobileCarouselState.audio.onerror = null;
      mobileCarouselState.audio.onloadedmetadata = null;
      mobileCarouselState.audio.pause();
    } catch (e) {}
    mobileCarouselState.audio = null;
  }
  if (mobileCarouselState.isPlaying && typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
  mobileCarouselState.playAllActive = false;
  mobileCarouselState.isPlaying = false;
  syncMobileCarouselAudioButtons();
}

function syncMobileCarouselAudioButtons() {
  const modal = typeof document !== 'undefined' && document.getElementById('hub-infographic-modal');
  if (!modal) return;
  const btnListen = modal.querySelector('#msc-btn-listen-card');
  const btnPlayAll = modal.querySelector('#msc-btn-play-all');
  const slide = mobileCarouselState.slides[mobileCarouselState.slideIdx];
  const stageCount = slide?.stageCount || mobileCarouselState.sheet?.cards?.length || 5;

  if (btnListen) {
    const singleActive = mobileCarouselState.isPlaying && !mobileCarouselState.playAllActive;
    btnListen.classList.toggle('is-playing', singleActive);
    btnListen.innerHTML = singleActive
      ? '<i class="fa-solid fa-pause"></i> <span>Pause Card</span>'
      : `<i class="fa-solid fa-volume-high"></i> <span>${slide?.kind === 'takeaway' ? 'Listen to Takeaway' : 'Listen to Card'}</span>`;
  }
  if (btnPlayAll) {
    const allActive = mobileCarouselState.isPlaying && mobileCarouselState.playAllActive;
    btnPlayAll.classList.toggle('is-playing', allActive);
    btnPlayAll.innerHTML = allActive
      ? '<i class="fa-solid fa-stop"></i> <span>Stop All</span>'
      : `<i class="fa-solid fa-play"></i> <span>Play All ${stageCount} Cards</span>`;
  }
}

function playMobileCarouselCurrentSlide(autoContinueAll = false) {
  const slide = mobileCarouselState.slides[mobileCarouselState.slideIdx];
  if (!slide) return;

  if (typeof window !== 'undefined' && typeof window.cancelSpeech === 'function') {
    window.cancelSpeech();
  }

  // Stop existing clip cleanly before starting next (keep reusable audioEl unlocked on iOS)
  const token = ++mobileCarouselState.playToken;
  if (mobileCarouselState.audio) {
    try {
      mobileCarouselState.audio.onended = null;
      mobileCarouselState.audio.onerror = null;
      mobileCarouselState.audio.onloadedmetadata = null;
      mobileCarouselState.audio.pause();
    } catch (e) {}
    mobileCarouselState.audio = null;
  }

  mobileCarouselState.playAllActive = Boolean(autoContinueAll);
  mobileCarouselState.isPlaying = true;
  syncMobileCarouselAudioButtons();

  const onClipComplete = () => {
    if (!mobileCarouselState.active) {
      stopMobileCarouselAudio();
      return;
    }
    if (
      mobileCarouselState.playAllActive &&
      mobileCarouselState.slideIdx < mobileCarouselState.slides.length - 1
    ) {
      mobileCarouselState.slideIdx += 1;
      renderMobileStoryCarouselSlide();
      playMobileCarouselCurrentSlide(true);
    } else {
      stopMobileCarouselAudio();
    }
  };

  const fallbackTts = () => {
    if (!mobileCarouselState.active || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      stopMobileCarouselAudio();
      return;
    }
    const cleanText = String(slide.spoken || slide.html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanText) {
      stopMobileCarouselAudio();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(`${slide.heading}. ${cleanText}`);
      utt.lang = 'en-GB';
      utt.rate = (typeof window.getSpeechRate === 'function' && window.getSpeechRate()) || 1.0;
      utt.onend = onClipComplete;
      utt.onerror = () => stopMobileCarouselAudio();
      window.speechSynthesis.speak(utt);
    } catch (e) {
      stopMobileCarouselAudio();
    }
  };

  tryConfigureIosPlaybackSession();
  const audio = getMobileCarouselAudioEl();
  if (!audio) {
    fallbackTts();
    return;
  }
  audio.onended = null;
  audio.onerror = null;
  audio.onloadedmetadata = null;
  audio.preload = 'auto';
  mobileCarouselState.audio = audio;
  const preferredRate =
    (typeof window !== 'undefined' &&
      typeof window.getSpeechRate === 'function' &&
      window.getSpeechRate()) ||
    1.0;

  audio.onloadedmetadata = () => {
    if (mobileCarouselState.playToken !== token || mobileCarouselState.audio !== audio) return;
    audio.playbackRate = preferredRate;
    if ('preservesPitch' in audio) audio.preservesPitch = true;
  };
  audio.onended = () => {
    if (mobileCarouselState.playToken !== token || mobileCarouselState.audio !== audio) return;
    onClipComplete();
  };
  audio.onerror = () => {
    if (mobileCarouselState.playToken !== token || mobileCarouselState.audio !== audio) return;
    mobileCarouselState.audio = null;
    fallbackTts();
  };

  // Wire OS Lock-Screen MediaSession for Visual Story Cards as well
  try {
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${slide.badge}: ${slide.heading}`,
        artist: 'HistoryStep',
        album: mobileCarouselState.sheet?.title || 'Visual Story Sheet',
        artwork: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: '/icon-512.svg', sizes: '512x512', type: 'image/svg+xml' },
        ],
      });
      navigator.mediaSession.playbackState = 'playing';
    }
  } catch (e) {}

  audio.src = resolveAudioUrl(slide.audioSrc);
  audio.playbackRate = preferredRate;
  if ('preservesPitch' in audio) audio.preservesPitch = true;
  audio.play().catch((err) => {
    if (mobileCarouselState.playToken !== token || mobileCarouselState.audio !== audio) return;
    if (err && err.name === 'AbortError') return;
    if (err && err.name === 'NotAllowedError') {
      stopMobileCarouselAudio();
      return;
    }
    fallbackTts();
  });
}

function stepMobileCarousel(delta) {
  if (!mobileCarouselState.active || !mobileCarouselState.slides.length) return;
  const nextIdx = mobileCarouselState.slideIdx + delta;
  if (nextIdx < 0 || nextIdx >= mobileCarouselState.slides.length) return;
  const wasPlayingAll = mobileCarouselState.isPlaying && mobileCarouselState.playAllActive;
  stopMobileCarouselAudio();
  mobileCarouselState.slideIdx = nextIdx;
  renderMobileStoryCarouselSlide();
  if (wasPlayingAll) {
    playMobileCarouselCurrentSlide(true);
  }
}

function renderMobileStoryCarouselSlide() {
  const modal = typeof document !== 'undefined' && document.getElementById('hub-infographic-modal');
  const host = modal?.querySelector('#infographic-mobile-story-carousel');
  if (!host || !mobileCarouselState.slides.length) return;

  const slides = mobileCarouselState.slides;
  const idx = Math.max(0, Math.min(slides.length - 1, mobileCarouselState.slideIdx));
  mobileCarouselState.slideIdx = idx;
  const slide = slides[idx];
  const stageCount = slide.stageCount || slides.length;
  const counterLabel =
    slide.kind === 'takeaway'
      ? `Takeaway • ${idx + 1} / ${slides.length}`
      : `${idx + 1} / ${stageCount}`;

  const vocabHtml =
    slide.kind === 'takeaway' && Array.isArray(slide.vocab) && slide.vocab.length > 0
      ? `
      <div class="msc-takeaway-vocab">
        <div class="msc-takeaway-vocab-title"><i class="fa-solid fa-book-bookmark"></i> Core Key Terms</div>
        <div class="msc-takeaway-vocab-list">
          ${slide.vocab
            .map(([term, def]) => {
              const cleanTerm = String(term || '').replace(/^\d+\.\s*/, '');
              return `<div class="msc-vocab-row"><strong>${cleanTerm}:</strong> <span>${def || ''}</span></div>`;
            })
            .join('')}
        </div>
      </div>
    `
      : '';

  host.innerHTML = `
    <div class="msc-shell">
      <div class="msc-topbar">
        <div class="msc-progress-group">
          <span class="msc-step-pill">${counterLabel}</span>
          <div class="msc-dots" role="tablist" aria-label="Story Cards">
            ${slides
              .map(
                (s, sIdx) => `
              <button type="button" class="msc-dot${sIdx === idx ? ' is-active' : ''}${s.kind === 'takeaway' ? ' is-takeaway' : ''}" data-slide-idx="${sIdx}" aria-label="${escapeCarouselAttr(s.badge)}: ${escapeCarouselAttr(s.heading)}" title="${escapeCarouselAttr(s.badge)}"></button>
            `,
              )
              .join('')}
          </div>
        </div>
        <button type="button" id="msc-btn-full-sheet" class="msc-fullsheet-btn" title="Switch to 1-Page Visual Summary">
          <i class="fa-solid fa-table-cells-large"></i> <span>Full Sheet View</span>
        </button>
      </div>

      <div class="msc-audio-bar">
        <button type="button" id="msc-btn-listen-card" class="msc-audio-btn msc-audio-single">
          <i class="fa-solid fa-volume-high"></i> <span>${slide.kind === 'takeaway' ? 'Listen' : 'Listen'}</span>
        </button>
        <button type="button" id="msc-btn-play-all" class="msc-audio-btn msc-audio-all">
          <i class="fa-solid fa-play"></i> <span>Play All ${stageCount}</span>
        </button>
        <button type="button" id="msc-btn-test-me" class="msc-audio-btn msc-test-me-btn${mobileCarouselState.testMeMode ? ' is-active' : ''}" title="Hide key words, dates &amp; stats — tap blanks to test your memory">
          <i class="fa-solid fa-brain"></i> <span>${mobileCarouselState.testMeMode ? 'Show All' : 'Test Me'}</span>
        </button>
      </div>

      <div class="msc-card-scroll">
        <article class="msc-card${slide.kind === 'takeaway' ? ' msc-card-takeaway' : ''}${mobileCarouselState.testMeMode ? ' qs-test-me-active' : ''}">
          <div class="msc-card-meta">
            <span class="msc-badge">${slide.kind === 'takeaway' ? '<i class="fa-solid fa-bolt"></i> ' : ''}${slide.badge}</span>
            ${slide.date ? `<span class="msc-date"><i class="fa-regular fa-clock"></i> ${slide.date}</span>` : ''}
          </div>

          <h4 class="msc-heading">${slide.heading}</h4>

          ${
            slide.img
              ? `
            <div class="msc-img-frame">
              <img src="${escapeCarouselAttr(getAssetUrl(slide.img))}" alt="${escapeCarouselAttr(slide.heading)}" class="msc-archival-img" />
            </div>
          `
              : ''
          }

          ${
            slide.stat
              ? `
            <div class="msc-stat-banner">
              <i class="fa-solid fa-chart-simple"></i>
              <span>${slide.stat}</span>
            </div>
          `
              : ''
          }

          <div class="msc-prose">${slide.html}</div>

          ${vocabHtml}

          ${
            slide.bridge
              ? `
            <button type="button" id="msc-btn-bridge-next" class="msc-bridge-pill" title="Tap for next causal stage">
              <span class="msc-bridge-kicker">Leads to</span>
              <span class="msc-bridge-text">${slide.bridge}</span>
              <i class="fa-solid fa-arrow-right"></i>
            </button>
          `
              : ''
          }
        </article>
      </div>

      <div class="msc-nav-footer">
        <button type="button" id="msc-btn-prev" class="msc-nav-btn" ${idx === 0 ? 'disabled' : ''}>
          <i class="fa-solid fa-chevron-left"></i> <span>Prev</span>
        </button>
        <span class="msc-nav-counter">${idx + 1} / ${slides.length}</span>
        <button type="button" id="msc-btn-next" class="msc-nav-btn msc-nav-btn-primary" ${idx >= slides.length - 1 ? 'disabled' : ''}>
          <span>Next</span> <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    </div>
  `;

  syncMobileCarouselAudioButtons();

  host.querySelector('#msc-btn-prev')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepMobileCarousel(-1);
  });
  host.querySelector('#msc-btn-next')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepMobileCarousel(1);
  });
  host.querySelector('#msc-btn-bridge-next')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepMobileCarousel(1);
  });
  host.querySelectorAll('.msc-dot').forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = parseInt(dot.getAttribute('data-slide-idx'), 10);
      if (!isNaN(target) && target !== mobileCarouselState.slideIdx) {
        stopMobileCarouselAudio();
        mobileCarouselState.slideIdx = target;
        renderMobileStoryCarouselSlide();
      }
    });
  });
  host.querySelector('#msc-btn-listen-card')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (mobileCarouselState.isPlaying && !mobileCarouselState.playAllActive) {
      stopMobileCarouselAudio();
    } else {
      playMobileCarouselCurrentSlide(false);
    }
  });
  host.querySelector('#msc-btn-play-all')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (mobileCarouselState.isPlaying && mobileCarouselState.playAllActive) {
      stopMobileCarouselAudio();
    } else {
      if (mobileCarouselState.slideIdx >= mobileCarouselState.slides.length - 1) {
        mobileCarouselState.slideIdx = 0;
        renderMobileStoryCarouselSlide();
      }
      playMobileCarouselCurrentSlide(true);
    }
  });
  if (mobileCarouselState.testMeMode) {
    const proseTerms = Array.from(host.querySelectorAll('.msc-prose strong, .msc-prose b'));
    proseTerms.slice(0, 2).forEach((el) => {
      el.dataset.qsOrig = el.textContent;
      el.classList.add('qs-blank');
      el.textContent = makeQuickStoryCue(el.dataset.qsOrig);
    });
  }
  host.querySelector('#msc-btn-test-me')?.addEventListener('click', (e) => {
    e.stopPropagation();
    mobileCarouselState.testMeMode = !mobileCarouselState.testMeMode;
    renderMobileStoryCarouselSlide();
  });
  host.querySelector('.msc-card')?.addEventListener('click', (e) => {
    if (!mobileCarouselState.testMeMode) return;
    const blank = e.target.closest('.qs-blank');
    if (blank) {
      e.stopPropagation();
      e.preventDefault();
      const nowRevealed = blank.classList.toggle('qs-revealed');
      blank.textContent = nowRevealed ? blank.dataset.qsOrig : makeQuickStoryCue(blank.dataset.qsOrig);
    }
  });
  host.querySelector('#msc-btn-full-sheet')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stopMobileCarouselAudio();
    mobileCarouselState.userForcedFullSheet = true;
    renderCurrentItem();
  });

  // Horizontal thumb-swipe gesture across Story Cards
  const scrollEl = host.querySelector('.msc-card-scroll');
  if (scrollEl) {
    let swipeStartX = 0;
    let swipeStartY = 0;
    scrollEl.addEventListener(
      'touchstart',
      (ev) => {
        if (!ev.touches || ev.touches.length !== 1) return;
        swipeStartX = ev.touches[0].clientX;
        swipeStartY = ev.touches[0].clientY;
      },
      { passive: true },
    );
    scrollEl.addEventListener(
      'touchend',
      (ev) => {
        if (!ev.changedTouches || ev.changedTouches.length !== 1) return;
        const dx = ev.changedTouches[0].clientX - swipeStartX;
        const dy = ev.changedTouches[0].clientY - swipeStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          stepMobileCarousel(dx < 0 ? 1 : -1);
        }
      },
      { passive: true },
    );
  }
}

/**
 * Fetch and cache the master infographics manifest.
 */
export async function getInfographicsManifest() {
  if (manifestCache) return manifestCache;
  if (typeof window !== 'undefined' && window.__INFOGRAPHICS_MANIFEST__) {
    manifestCache = window.__INFOGRAPHICS_MANIFEST__;
    return manifestCache;
  }
  if (manifestLoadPromise) return manifestLoadPromise;

  manifestLoadPromise = (async () => {
    try {
      if (typeof window !== 'undefined' && window.__infographicsManifestPromise) {
        const prefetched = await window.__infographicsManifestPromise;
        if (prefetched) {
          manifestCache = prefetched;
          window.__INFOGRAPHICS_MANIFEST__ = prefetched;
          window.dispatchEvent(new CustomEvent('hh-infographics-manifest-ready', { detail: prefetched }));
          return manifestCache;
        }
      }
      const res = await fetch('/data/infographics_manifest.json');
      if (res.ok) {
        manifestCache = await res.json();
        if (typeof window !== 'undefined') {
          window.__INFOGRAPHICS_MANIFEST__ = manifestCache;
          window.dispatchEvent(new CustomEvent('hh-infographics-manifest-ready', { detail: manifestCache }));
        }
        return manifestCache;
      }
    } catch (e) {
      console.warn('[Infographics] Could not load manifest:', e);
    } finally {
      manifestLoadPromise = null;
    }
    return { cme_new: [], eee: [] };
  })();

  return manifestLoadPromise;
}

/**
 * Find infographics matching a unit and lesson ID or index synchronously from cache.
 * Enforces strict, exact matching by lessonId or lessonIds array to prevent cross-lesson bleed.
 */
export function getLessonInfographicsSync(unitId, lessonIdOrIndex) {
  const isKs2 = unitId === 'ks2_ww2' || String(unitId || '').startsWith('ks2');
  const manifest = manifestCache || (typeof window !== 'undefined' && window.__INFOGRAPHICS_MANIFEST__);
  const unitList = (manifest && unitId && manifest[unitId]) ? manifest[unitId] : [];

  const targetStr = String(lessonIdOrIndex ?? '').trim();
  const normalizedTarget = targetStr.replace(/^lesson_/i, '');

  if (unitList.length > 0 && targetStr) {
    const matched = unitList.filter((item) => {
      // KS2 primary units only surface native Primary Visual Story Sheets (never legacy GCSE revision mats)
      if (isKs2 && item?.type !== 'visual_story_sheet') return false;
      const hasMedia =
        (item && item.image && String(item.image).trim().length > 0) ||
        (item && item.interactiveUrl && String(item.interactiveUrl).trim().length > 0);
      if (!hasMedia) return false;
      if (item.lessonId) {
        if (item.lessonId === targetStr) return true;
        if (item.lessonId === `lesson_${targetStr}`) return true;
        if (`lesson_${item.lessonId}` === targetStr) return true;
        if (item.lessonId.replace(/^lesson_/i, '') === normalizedTarget) return true;
      }
      if (Array.isArray(item.lessonIds)) {
        if (item.lessonIds.includes(targetStr)) return true;
        if (item.lessonIds.includes(`lesson_${targetStr}`)) return true;
        if (item.lessonIds.some(id => id.replace(/^lesson_/i, '') === normalizedTarget)) return true;
      }
      return false;
    });
    if (matched.length > 0) return matched;
  }

  return [];
}

/**
 * Find count of infographics matching a unit and lesson ID or index synchronously if cached.
 */
export function getLessonInfographicCount(unitId, lessonIdOrIndex) {
  return getLessonInfographicsSync(unitId, lessonIdOrIndex).length;
}

/**
 * Find infographics matching a unit and lesson ID or index.
 */
export async function getLessonInfographics(unitId, lessonIdOrIndex) {
  await getInfographicsManifest();
  return getLessonInfographicsSync(unitId, lessonIdOrIndex);
}

/**
 * Get unit-level roadmaps/overviews.
 */
export async function getUnitRoadmaps(unitId) {
  const manifest = await getInfographicsManifest();
  const unitList = manifest[unitId] || [];
  return unitList.filter((item) => item.type === 'unit_roadmap' || item.type === 'unit_overview');
}

/**
 * Create or get the modal element.
 */
function ensureModalElement() {
  let modal = document.getElementById('hub-infographic-modal');
  if (modal) return modal;

  const isCompactTouch =
    typeof window !== 'undefined' &&
    ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth <= 768);

  modal = document.createElement('div');
  modal.id = 'hub-infographic-modal';
  modal.className = 'hub-infographic-modal';
  modal.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    z-index: 999999;
    background: ${isCompactTouch ? 'rgba(10, 15, 29, 0.98)' : 'rgba(10, 15, 29, 0.95)'};
    ${isCompactTouch ? '' : 'backdrop-filter: blur(10px);'}
    flex-direction: column;
    color: #f8fafc;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    user-select: none;
  `;

  modal.innerHTML = `
    <!-- Top Control Bar -->
    <header class="hub-infographic-header" style="min-height: 56px; padding: calc(4px + env(safe-area-inset-top, 0px)) 10px 4px; background: #070d19; border-bottom: 1px solid #1e293b; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 10; gap: 6px; overflow: hidden; box-sizing: border-box;">
      <!-- Title & Badges -->
      <div class="hub-infographic-title-group" style="display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 0; overflow: hidden;">
        <div class="hub-infographic-icon-badge" style="background: linear-gradient(135deg, #0284c7, #2563eb); color: #ffffff; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; box-shadow: 0 2px 8px rgba(37,99,235,0.4);">
          <i class="fa-solid fa-chart-pie"></i>
        </div>
        <div style="min-width: 0; flex: 1; overflow: hidden;">
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: nowrap; white-space: nowrap; margin-bottom: 2px; overflow: hidden;">
            <span id="infographic-badge-topic" style="font-size: 0.68rem; font-weight: 800; color: #38bdf8; background: rgba(2, 132, 199, 0.2); border: 1px solid rgba(56, 189, 248, 0.35); padding: 1.5px 6px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">Topic</span>
            <span id="infographic-badge-type" style="font-size: 0.66rem; font-weight: 600; color: #94a3b8; background: #1e293b; padding: 1.5px 6px; border-radius: 4px; white-space: nowrap; flex-shrink: 0; border: 1px solid #334155;">2-Min Story</span>
            <span id="infographic-counter" style="font-size: 0.68rem; color: #cbd5e1; font-weight: 700; white-space: nowrap; flex-shrink: 0;">1/1</span>
          </div>
          <h3 id="infographic-title" style="margin: 0; font-size: 0.88rem; font-weight: 700; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: 'Lora', serif; line-height: 1.25;" title="">
            2-Min Story
          </h3>
        </div>
      </div>

      <!-- Multiple Infographics Switcher: Pills for 2–3 lesson mats; Full-Title Dropdown when browsing >3 unit infographics -->
      <div id="infographic-multi-tabs" style="display: none; align-items: center; background: #0b1329; border: 1px solid #1e293b; border-radius: 8px; padding: 2px; flex-shrink: 0; white-space: nowrap; margin: 0 4px;"></div>
      <div id="infographic-jump-wrap" style="display: none; align-items: center; gap: 6px; flex: 0 1 320px; min-width: 190px; max-width: 340px; margin: 0 4px;">
        <select id="infographic-jump-select" aria-label="Jump to Infographic" style="width: 100%; height: 32px; padding: 0 28px 0 10px; background: #0f172a; color: #f8fafc; border: 1px solid #38bdf8; border-radius: 7px; font-size: 0.76rem; font-weight: 700; cursor: pointer; outline: none; text-overflow: ellipsis;"></select>
      </div>

      <!-- Action Toolbar -->
      <div style="display: flex; align-items: center; gap: 5px; flex-shrink: 0;">
        <!-- Auto-Next Playlist Toggle (Playlist Mode only) -->
        <button type="button" id="infographic-btn-autonext" style="display: none; align-items: center; gap: 5px; padding: 4px 10px; background: rgba(245, 158, 11, 0.16); color: #fde68a; border: 1px solid rgba(245, 158, 11, 0.5); border-radius: 6px; font-size: 0.74rem; font-weight: 800; cursor: pointer; white-space: nowrap;" title="Automatically advance to the next Step when audio finishes">
          <i class="fa-solid fa-forward-step" style="color: #fbbf24;"></i> <span>Auto-Next: ON</span>
        </button>

        <!-- 1-Tap Active Recall Test Me Toggle (Legacy Quick Story interactive sheets) -->
        <button type="button" id="infographic-btn-test-me" style="display: none; align-items: center; gap: 5px; padding: 4px 10px; background: rgba(16, 185, 129, 0.16); color: #a7f3d0; border: 1px solid rgba(52, 211, 153, 0.5); border-radius: 6px; font-size: 0.74rem; font-weight: 800; cursor: pointer; white-space: nowrap; transition: all 0.15s ease;" title="Hide key dates, terms &amp; causal links — tap any blank to test your memory">
          <i class="fa-solid fa-brain" style="color: #34d399;"></i> <span>Test Me</span>
        </button>

        <!-- 1-Tap 1-Min Recap Switcher (enabled strictly on units with Rapid Map manifests) -->
        <button type="button" id="infographic-btn-rapid-map" style="display: none; align-items: center; gap: 5px; padding: 4px 10px; background: rgba(16, 185, 129, 0.22); color: #ecfdf5; border: 1px solid #34d399; border-radius: 6px; font-size: 0.74rem; font-weight: 800; cursor: pointer; white-space: nowrap; transition: all 0.15s ease;" title="Switch to 1-Min Recap (3 Key Points + Verdict)">
          <i class="fa-solid fa-bolt" style="color: #34d399;"></i> <span>1-Min Recap</span>
        </button>

        <!-- 1-Card-at-a-Time Story View <-> Full Sheet Toggle (Desktop & Mobile) -->
        <button type="button" id="infographic-btn-mobile-story-toggle" style="display: none; align-items: center; gap: 5px; padding: 4px 10px; background: #0284c7; color: #ffffff; border: 1px solid #38bdf8; border-radius: 6px; font-size: 0.74rem; font-weight: 700; cursor: pointer; white-space: nowrap;" title="Toggle 1-Card-at-a-Time View vs Full Sheet View">
          <i class="fa-solid fa-layer-group"></i> <span>1 Card View</span>
        </button>

        <!-- Dual Mode Segmented Control (Poster vs Interactive) -->
        <div id="infographic-mode-toggle" style="display: none; align-items: center; background: #0f172a; border-radius: 6px; padding: 2px; border: 1px solid rgba(56, 189, 248, 0.4); margin-right: 2px;">
          <button type="button" id="infographic-btn-mode-poster" style="padding: 3.5px 8px; font-size: 0.70rem; font-weight: 700; border-radius: 4px; border: none; cursor: pointer; background: #0284c7; color: #ffffff; display: flex; align-items: center; gap: 4px; transition: all 0.15s ease;" title="View High-Resolution Visual Revision Infographic Poster">
            <i class="fa-solid fa-image"></i> <span>Poster</span>
          </button>
          <button type="button" id="infographic-btn-mode-interactive" style="padding: 3.5px 8px; font-size: 0.70rem; font-weight: 700; border-radius: 4px; border: none; cursor: pointer; background: transparent; color: #94a3b8; display: flex; align-items: center; gap: 4px; transition: all 0.15s ease;" title="Switch to Interactive Presentation Mat &amp; Writing Studio">
            <i class="fa-solid fa-wand-magic-sparkles" style="color: #f59e0b;"></i> <span>Interactive</span>
          </button>
        </div>

        <!-- Zoom Controls -->
        <div id="infographic-zoom-controls" style="display: flex; align-items: center; background: #1e293b; border-radius: 6px; padding: 2px 3px; border: 1px solid #334155;">
          <button type="button" id="infographic-btn-zoom-out" style="background: none; border: none; color: #cbd5e1; width: 24px; height: 24px; cursor: pointer; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 0.78rem;" title="Zoom Out (-)"><i class="fa-solid fa-minus"></i></button>
          <span id="infographic-zoom-label" style="font-size: 0.72rem; font-weight: 700; color: #f8fafc; min-width: 36px; text-align: center; font-family: monospace;">100%</span>
          <button type="button" id="infographic-btn-zoom-in" style="background: none; border: none; color: #cbd5e1; width: 24px; height: 24px; cursor: pointer; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 0.78rem;" title="Zoom In (+)"><i class="fa-solid fa-plus"></i></button>
          <button type="button" id="infographic-btn-zoom-reset" style="background: none; border: none; color: #94a3b8; padding: 0 6px; height: 24px; cursor: pointer; font-size: 0.68rem; font-weight: 700; border-left: 1px solid #334155;" title="Fit Whole Poster on Screen (0)">FIT</button>
          <button type="button" id="infographic-btn-fit-width" style="background: none; border: none; color: #38bdf8; padding: 0 6px; height: 24px; cursor: pointer; font-size: 0.68rem; font-weight: 800; border-left: 1px solid #334155;" title="Zoom to Readable Column Width &amp; Start at Top (W)">WIDTH</button>
        </div>

        <!-- Download Poster Image -->
        <a id="infographic-btn-download" href="#" download style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; background: #1e293b; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; font-size: 0.74rem; font-weight: 700; text-decoration: none; cursor: pointer; transition: all 0.15s ease;" title="Save high-resolution infographic image">
          <i class="fa-solid fa-download" style="color: #38bdf8;"></i>
          <span class="btn-text-desktop">Save</span>
        </a>

        <!-- Whiteboard Fit (KS2 interactive only) -->
        <button type="button" id="infographic-btn-whiteboard-fit" style="display: none; align-items: center; gap: 4px; padding: 4px 8px; background: #0284c7; color: #ffffff; border: 1.5px solid #38bdf8; border-radius: 6px; font-size: 0.74rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease; box-shadow: 0 2px 6px rgba(2, 132, 199, 0.3);" title="Whiteboard Mode: Automatically scales mat to fit 100% on one screen with zero scrolling">
          <i class="fa-solid fa-chalkboard-user"></i>
          <span class="btn-text-desktop">Fit</span>
        </button>

        <!-- Questions & Practice Sidebar Toggle (Hidden in pure Poster Lightbox mode) -->
        <button type="button" id="infographic-btn-toggle-drawer" style="display: none; align-items: center; gap: 5px; padding: 4px 9px; background: #1e293b; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; font-size: 0.74rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease;" title="Toggle Questions &amp; Practice Sidebar">
          <i class="fa-solid fa-circle-question" style="color: #fde047;"></i>
          <span class="btn-text-desktop">Questions &amp; Practice</span>
        </button>

        <!-- Projector Fullscreen (F11 requestFullscreen) -->
        <button type="button" id="infographic-btn-fullscreen" style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; background: #1e293b; color: #f1f5f9; border: 1px solid #334155; border-radius: 6px; font-size: 0.74rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease;" title="Toggle Projector Fullscreen Mode">
          <i class="fa-solid fa-expand" id="infographic-fullscreen-icon"></i>
          <span class="btn-text-desktop" id="infographic-fullscreen-text">Projector</span>
        </button>

        <!-- Close Modal -->
        <button type="button" id="infographic-btn-close" aria-label="Close" style="width: 36px; height: 36px; flex-shrink: 0; background: rgba(239, 68, 68, 0.22); color: #fecaca; border: 1px solid rgba(248, 113, 113, 0.55); border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.05rem; margin-left: 2px; transition: all 0.15s ease;" title="Close (Esc)"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </header>

    <!-- Main Viewport Area -->
    <div style="position: relative; flex: 1; display: flex; overflow: hidden; background: #040812;">
      <!-- Canvas Stage -->
      <div id="infographic-stage" style="flex: 1; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; cursor: grab;">
        <img id="infographic-image" src="" alt="Infographic" style="max-width: 95%; max-height: 95%; object-fit: contain; transform-origin: center center; transition: transform 0.1s ease-out; box-shadow: 0 20px 40px rgba(0,0,0,0.8); border-radius: 8px; pointer-events: none;" />
        <iframe id="infographic-frame" src="" style="display: none; width: 100%; height: 100%; border: none; background: #070d18;"></iframe>
        <div id="infographic-mobile-story-carousel" class="infographic-mobile-story-carousel" style="display: none;"></div>

        <!-- Navigation Arrows (if multiple) -->
        <button type="button" id="infographic-btn-prev" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); width: 44px; height: 44px; border-radius: 50%; background: rgba(15, 23, 42, 0.8); color: #ffffff; border: 1px solid rgba(255,255,255,0.2); font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px); box-shadow: 0 4px 12px rgba(0,0,0,0.5); z-index: 5;" title="Previous (Left Arrow)"><i class="fa-solid fa-chevron-left"></i></button>
        <button type="button" id="infographic-btn-next" style="position: absolute; right: 16px; top: 50%; transform: translateY(-50%); width: 44px; height: 44px; border-radius: 50%; background: rgba(15, 23, 42, 0.8); color: #ffffff; border: 1px solid rgba(255,255,255,0.2); font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px); box-shadow: 0 4px 12px rgba(0,0,0,0.5); z-index: 5;" title="Next (Right Arrow)"><i class="fa-solid fa-chevron-right"></i></button>

        <!-- Floating Quick-Toggle Button for Questions & Practice on Right Edge (Auto-shut / hidden by default) -->
        <button type="button" id="infographic-floating-questions-btn" style="display: none !important; position: absolute; right: 0; top: 50%; transform: translateY(-50%); background: #0284c7; color: #ffffff; padding: 14px 10px; border-radius: 8px 0 0 8px; border: 1.5px solid #38bdf8; border-right: none; cursor: pointer; font-weight: 700; font-size: 0.78rem; align-items: center; gap: 8px; box-shadow: -4px 0 15px rgba(0,0,0,0.5); z-index: 6; transition: all 0.2s ease;" title="Click to open Questions & Practice sidebar">
          <i class="fa-solid fa-circle-question" style="font-size: 1.15rem; color: #fde047;"></i>
          <span style="writing-mode: vertical-rl; text-orientation: mixed; letter-spacing: 0.5px; font-family: 'Inter', sans-serif;">Questions &amp; Practice</span>
          <i class="fa-solid fa-chevron-left" style="font-size: 0.75rem;"></i>
        </button>
      </div>

      <!-- Collapsible Questions & Practice Drawer (Auto-shut / closed by default so infographic is 100% full screen) -->
      <aside id="infographic-drawer" style="display: none; width: 420px; max-width: 92vw; background: #080e1d; border-left: 1px solid #1e293b; flex-direction: column; z-index: 8; transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);">
        <div style="padding: 12px 16px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;">
          <div style="font-weight: 700; font-size: 0.9rem; color: #f8fafc; display: flex; align-items: center; gap: 8px;">
            <i class="fa-solid fa-circle-question" style="color: #fde047;"></i>
            <span>Questions &amp; Practice</span>
          </div>
          <button type="button" id="infographic-btn-drawer-close" style="background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 0.9rem; padding: 4px;" title="Close drawer"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div style="padding: 16px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 14px;">
          <!-- Interactive Study Tools: 3 Pickable Pills (Placed FIRST for fast question access) -->
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <div style="font-size: 0.72rem; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 6px; line-height: 1.3;">
                <i class="fa-solid fa-layer-group" style="color: #f59e0b; flex-shrink: 0;"></i>
                <span id="drawer-exam-header-title" style="word-break: break-word;">Exam Practice &amp; Retrieval Checks</span>
              </div>
            </div>

            <!-- Pill Navigation Tabs -->
            <div id="drawer-pill-nav" style="display: flex; gap: 4px; background: #0b1329; padding: 3px; border-radius: 8px; border: 1px solid #1e293b;">
              <button type="button" id="drawer-tab-exam" class="drawer-pill-btn active" data-tab="exam" style="flex: 1 1 0; min-width: 0; padding: 6px 8px; font-size: 0.72rem; font-weight: 700; border-radius: 6px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease; background: #0284c7; color: #ffffff; white-space: nowrap;">
                <i class="fa-solid fa-pen-nib" style="flex-shrink: 0;"></i> <span class="tab-label">Exam Link</span>
              </button>
              <button type="button" id="drawer-tab-hinge" class="drawer-pill-btn" data-tab="hinge" style="flex: 1 1 0; min-width: 0; padding: 6px 8px; font-size: 0.72rem; font-weight: 700; border-radius: 6px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease; background: transparent; color: #94a3b8; white-space: nowrap;">
                <i class="fa-solid fa-lightbulb" style="flex-shrink: 0;"></i> <span class="tab-label">Quick Check</span>
              </button>
              <button type="button" id="drawer-tab-vocab" class="drawer-pill-btn" data-tab="vocab" style="flex: 1 1 0; min-width: 0; padding: 6px 8px; font-size: 0.72rem; font-weight: 700; border-radius: 6px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease; background: transparent; color: #94a3b8; white-space: nowrap;">
                <i class="fa-solid fa-book-bookmark" style="flex-shrink: 0;"></i> <span class="tab-label">Key Terms</span>
              </button>
            </div>

            <!-- Dynamic Pill Panels -->
            <div id="drawer-pill-panels" style="min-height: 140px;">
              <!-- Panel 1: Exam Target -->
              <div id="drawer-panel-exam" class="drawer-tab-panel" style="display: flex; flex-direction: column; gap: 10px;">
                <!-- Sub-pills for picking between question types -->
                <div>
                  <div id="drawer-subpills-label" style="font-size: 0.68rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px;">
                    Select Exam Question Type:
                  </div>
                  <div id="drawer-exam-subpills" style="display: flex; gap: 5px; flex-wrap: wrap;">
                  </div>
                </div>

                <!-- Exam Question Card -->
                <div style="background: rgba(2, 132, 199, 0.1); border: 1px solid rgba(56, 189, 248, 0.28); border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 8px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
                    <span id="drawer-exam-badge" style="font-size: 0.7rem; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.5px;">Paper 2 • Q2 Narrative Account</span>
                    <span id="drawer-exam-tariff" style="font-size: 0.68rem; font-weight: 700; color: #94a3b8; background: #0f172a; padding: 2px 6px; border-radius: 4px; border: 1px solid #1e293b; white-space: nowrap;">8 Marks</span>
                  </div>

                  <!-- The Real Exam Question Prompt -->
                  <p id="drawer-exam-prompt" style="margin: 0; font-size: 0.86rem; line-height: 1.45; font-weight: 600; color: #ffffff; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
                    Question prompt loading...
                  </p>

                  <!-- Stimulus / Scaffolding points (if present) -->
                  <div id="drawer-exam-stimulus" style="display: none; background: #0b1329; border-left: 3px solid #38bdf8; padding: 6px 10px; font-size: 0.74rem; color: #94a3b8; line-height: 1.4; border-radius: 0 4px 4px 0;">
                  </div>

                  <!-- Examiner Strategy & Formula -->
                  <div style="background: rgba(15, 23, 42, 0.7); border: 1px dashed rgba(56, 189, 248, 0.25); border-radius: 6px; padding: 8px 10px;">
                    <div style="font-size: 0.68rem; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; display: flex; align-items: center; gap: 5px;">
                      <i class="fa-solid fa-graduation-cap"></i> <span id="drawer-exam-formula-title">Examiner Formula</span>
                    </div>
                    <p id="drawer-exam-tip" style="margin: 0; font-size: 0.76rem; line-height: 1.45; color: #cbd5e1;">
                      Apply standard Edexcel criteria: Point, Evidence, and analytical Explanation.
                    </p>
                  </div>
                </div>

                <!-- Toggle Model Answer Button & Box -->
                <button type="button" id="drawer-btn-toggle-exam-model" style="padding: 7px 12px; background: #1e293b; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; font-size: 0.76rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
                  <i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>View Mark Scheme Model Answer</span>
                </button>
                <div id="drawer-exam-model-box" style="display: none; background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.28); border-radius: 8px; padding: 12px;">
                  <div style="font-size: 0.68rem; font-weight: 800; color: #4ade80; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; display: flex; align-items: center; gap: 5px;">
                    <i class="fa-solid fa-check-double"></i> Grade 9 Exemplar Response
                  </div>
                  <p id="drawer-exam-model-text" style="margin: 0; font-size: 0.78rem; line-height: 1.5; color: #dcfce7; max-height: 160px; overflow-y: auto;">
                  </p>
                </div>

                <!-- Practice in Exam Station Button -->
                <button type="button" id="drawer-btn-exam-station" style="padding: 9px 14px; background: linear-gradient(135deg, #0284c7, #2563eb); color: #ffffff; border: none; border-radius: 7px; font-size: 0.8rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.35); transition: transform 0.15s ease;">
                  <i class="fa-solid fa-pen-to-square"></i> Practice in Exam Station
                </button>
              </div>

              <!-- Panel 2: Hinge Check -->
              <div id="drawer-panel-hinge" class="drawer-tab-panel" style="display: none; flex-direction: column; gap: 10px;">
                <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 8px; padding: 12px;">
                  <div style="font-size: 0.7rem; font-weight: 800; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px;">
                    Disciplinary Thinking Check
                  </div>
                  <p id="drawer-hinge-question" style="margin: 0; font-size: 0.82rem; line-height: 1.5; font-style: italic; color: #fef08a; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">
                    Why did the agreement heralded as the dawn of peace trigger intense political violence?
                  </p>
                </div>
                <button type="button" id="drawer-btn-toggle-model" style="padding: 8px 12px; background: #1e293b; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; font-size: 0.78rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
                  <i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>Show Model Answer</span>
                </button>
                <div id="drawer-model-box" style="display: none; background: rgba(34, 197, 94, 0.12); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 8px; padding: 12px;">
                  <div style="font-size: 0.7rem; font-weight: 800; color: #4ade80; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-check-double"></i> Grade 8/9 Examiner Model
                  </div>
                  <p id="drawer-model-text" style="margin: 0; font-size: 0.8rem; line-height: 1.5; color: #dcfce7;">
                    Phased gradualism allowed mutual trust to build through security coordination before confronting existential disputes over Jerusalem and borders.
                  </p>
                </div>
              </div>

              <!-- Panel 3: Key Terms & Quick Launchers -->
              <div id="drawer-panel-vocab" class="drawer-tab-panel" style="display: none; flex-direction: column; gap: 10px;">
                <div>
                  <div style="font-size: 0.7rem; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">
                    Core Lexicon (Click term to inspect)
                  </div>
                  <div id="drawer-vocab-chips" style="display: flex; flex-wrap: wrap; gap: 6px;">
                  </div>
                </div>
                <div id="drawer-vocab-def-box" style="display: none; background: #0b1329; border: 1px solid #334155; border-radius: 6px; padding: 9px 12px; font-size: 0.78rem; line-height: 1.45; color: #38bdf8;">
                </div>
                <div style="display: flex; gap: 8px; margin-top: 4px;">
                  <button type="button" id="drawer-btn-launch-quiz" style="flex: 1; padding: 8px 10px; background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 6px; font-size: 0.76rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px;">
                    <i class="fa-solid fa-bolt"></i> 20-Q Quiz
                  </button>
                  <button type="button" id="drawer-btn-launch-lesson" style="flex: 1; padding: 8px 10px; background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 6px; font-size: 0.76rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px;">
                    <i class="fa-solid fa-book-open"></i> Full Lesson
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Core Knowledge Points (Below Questions & Practice) -->
          <div style="border-top: 1px solid #1e293b; padding-top: 14px;">
            <div style="font-size: 0.72rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-bullseye" style="color: #38bdf8;"></i>
              <span>Specification Core Knowledge</span>
            </div>
            <ul id="infographic-keypoints-list" style="margin: 0; padding-left: 16px; font-size: 0.84rem; line-height: 1.55; color: #cbd5e1; display: flex; flex-direction: column; gap: 8px;">
            </ul>
          </div>
        </div>
      </aside>
    </div>
  `;

  document.body.appendChild(modal);

  // Wire up event listeners
  setupModalEvents(modal);

  return modal;
}

/**
 * Wire up UI and keyboard events for the modal.
 */
function setupModalEvents(modal) {
  const stage = modal.querySelector('#infographic-stage');
  const img = modal.querySelector('#infographic-image');
  const btnClose = modal.querySelector('#infographic-btn-close');
  const btnZoomIn = modal.querySelector('#infographic-btn-zoom-in');
  const btnZoomOut = modal.querySelector('#infographic-btn-zoom-out');
  const btnZoomReset = modal.querySelector('#infographic-btn-zoom-reset');
  const btnPrev = modal.querySelector('#infographic-btn-prev');
  const btnNext = modal.querySelector('#infographic-btn-next');
  const btnToggleDrawer = modal.querySelector('#infographic-btn-toggle-drawer');
  const btnCloseDrawer = modal.querySelector('#infographic-btn-drawer-close');
  const drawer = modal.querySelector('#infographic-drawer');

  // Close handlers
  btnClose.addEventListener('click', closeInfographicModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === stage) {
      if (zoomLevel === 1) closeInfographicModal();
      else resetTransform();
    }
  });

  // Drawer toggle & state coordinator
  const floatingQuestionsBtn = modal.querySelector('#infographic-floating-questions-btn');
  const drawerChevron = modal.querySelector('#infographic-drawer-chevron');

  const updateDrawerStateUI = (isOpen) => {
    if (isOpen) {
      drawer.style.display = 'flex';
      if (btnToggleDrawer) {
        btnToggleDrawer.style.background = '#0284c7';
        btnToggleDrawer.style.color = '#ffffff';
        btnToggleDrawer.style.borderColor = '#38bdf8';
        btnToggleDrawer.style.boxShadow = '0 0 12px rgba(56, 189, 248, 0.5)';
      }
      if (drawerChevron) drawerChevron.style.transform = 'rotate(90deg)';
      if (floatingQuestionsBtn) floatingQuestionsBtn.style.display = 'none';
    } else {
      drawer.style.display = 'none';
      if (btnToggleDrawer) {
        btnToggleDrawer.style.background = '#1e293b';
        btnToggleDrawer.style.color = '#f8fafc';
        btnToggleDrawer.style.borderColor = '#334155';
        btnToggleDrawer.style.boxShadow = 'none';
      }
      if (drawerChevron) drawerChevron.style.transform = 'rotate(0deg)';
      if (floatingQuestionsBtn) floatingQuestionsBtn.style.display = 'none';
    }
    setTimeout(() => {
      if (typeof window.__hubApplyWhiteboardFit === 'function') {
        window.__hubApplyWhiteboardFit();
      }
    }, 120);
  };
  window.__hubUpdateDrawerStateUI = updateDrawerStateUI;

  const toggleDrawer = () => {
    const isCurrentlyClosed = drawer.style.display === 'none';
    updateDrawerStateUI(isCurrentlyClosed);
  };
  if (btnToggleDrawer) btnToggleDrawer.addEventListener('click', toggleDrawer);
  if (btnCloseDrawer) btnCloseDrawer.addEventListener('click', () => updateDrawerStateUI(false));
  if (floatingQuestionsBtn) {
    floatingQuestionsBtn.addEventListener('click', () => updateDrawerStateUI(true));
  }

  // Whiteboard Fit & Fullscreen Actions
  const btnWhiteboardFit = modal.querySelector('#infographic-btn-whiteboard-fit');
  const btnFullscreen = modal.querySelector('#infographic-btn-fullscreen');
  const iconFullscreen = modal.querySelector('#infographic-fullscreen-icon');
  const textFullscreen = modal.querySelector('#infographic-fullscreen-text');
  const iframeEl = modal.querySelector('#infographic-frame');

  let whiteboardFitEnabled = true;

  const applyWhiteboardFit = () => {
    if (!iframeEl || iframeEl.style.display === 'none') return;
    if (!whiteboardFitEnabled) {
      try {
        const doc = iframeEl.contentDocument;
        if (doc && doc.body) {
          doc.body.style.zoom = '1';
          doc.body.style.overflow = '';
        }
      } catch (e) {}
      if (btnWhiteboardFit) {
        btnWhiteboardFit.style.background = '#1e293b';
        btnWhiteboardFit.style.color = '#94a3b8';
        btnWhiteboardFit.style.borderColor = '#334155';
        btnWhiteboardFit.style.boxShadow = 'none';
      }
      return;
    }

    if (btnWhiteboardFit) {
      btnWhiteboardFit.style.background = '#0284c7';
      btnWhiteboardFit.style.color = '#ffffff';
      btnWhiteboardFit.style.borderColor = '#38bdf8';
      btnWhiteboardFit.style.boxShadow = '0 2px 6px rgba(2, 132, 199, 0.3)';
    }

    try {
      const doc = iframeEl.contentDocument;
      const win = iframeEl.contentWindow;
      if (!doc || !doc.body) return;
      if (
        doc.body.getAttribute('data-self-fit') === 'true' ||
        (win && typeof win.fitSheetToViewport === 'function') ||
        doc.getElementById('visual-story-sheet')
      ) {
        doc.body.style.zoom = '';
        if (btnWhiteboardFit) btnWhiteboardFit.style.display = 'none';
        return;
      }

      // Reset zoom first to get true natural scrollHeight
      doc.body.style.zoom = '1';
      doc.body.style.overflow = '';

      const container = doc.querySelector('.mat-container') || doc.body;
      const naturalHeight = doc.body.scrollHeight;
      const naturalWidth = container.offsetWidth || 1440;

      const availableHeight = iframeEl.clientHeight - 6;
      const availableWidth = iframeEl.clientWidth - 12;

      if (availableHeight <= 0 || naturalHeight <= 0) return;

      const scaleH = availableHeight / naturalHeight;
      const scaleW = availableWidth / naturalWidth;
      const scale = Math.min(scaleH, scaleW, 1.0); // Fit completely in both dimensions

      if (scale < 0.99) {
        doc.body.style.zoom = scale;
        doc.body.style.overflow = 'hidden'; // Guarantees zero scrollbar in whiteboard mode!
      } else {
        doc.body.style.zoom = '1';
        doc.body.style.overflow = '';
      }
    } catch (e) {
      // Cross-origin safeguard
    }
  };
  window.__hubApplyWhiteboardFit = applyWhiteboardFit;

  if (btnWhiteboardFit) {
    btnWhiteboardFit.addEventListener('click', () => {
      whiteboardFitEnabled = !whiteboardFitEnabled;
      applyWhiteboardFit();
    });
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        if (modal.requestFullscreen) {
          modal.requestFullscreen().catch(() => {
            document.documentElement.requestFullscreen?.();
          });
        } else if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen();
        }
      } else {
        document.exitFullscreen?.();
      }
    });

    document.addEventListener('fullscreenchange', () => {
      const isFull = Boolean(document.fullscreenElement);
      if (iconFullscreen) {
        iconFullscreen.className = isFull ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
      }
      if (textFullscreen) {
        textFullscreen.textContent = isFull ? 'Exit' : 'Projector';
      }
      setTimeout(applyWhiteboardFit, 150);
    });
  }

  window.addEventListener('resize', () => {
    applyWhiteboardFit();
  });

  if (iframeEl) {
    iframeEl.addEventListener('load', () => {
      setTimeout(applyWhiteboardFit, 60);
      setTimeout(applyWhiteboardFit, 250);
      setTimeout(applyWhiteboardFit, 700);
    });
  }

  // Drawer pill navigation
  const pillNav = modal.querySelector('#drawer-pill-nav');
  if (pillNav) {
    const pillBtns = pillNav.querySelectorAll('.drawer-pill-btn');
    const panels = modal.querySelectorAll('.drawer-tab-panel');
    pillBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        pillBtns.forEach((b) => {
          const isCurrent = b === btn;
          b.style.background = isCurrent ? '#0284c7' : 'transparent';
          b.style.color = isCurrent ? '#ffffff' : '#94a3b8';
          b.classList.toggle('active', isCurrent);
        });
        panels.forEach((p) => {
          p.style.display = p.id === `drawer-panel-${tab}` ? 'flex' : 'none';
        });
      });
    });
  }

  // Zoom handlers
  const applyTransform = () => {
    img.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`;
    const zoomLabel = modal.querySelector('#infographic-zoom-label');
    if (zoomLabel) zoomLabel.textContent = `${Math.round(zoomLevel * 100)}%`;
    if (zoomLevel > 1) {
      stage.style.cursor = 'grab';
    } else {
      stage.style.cursor = 'default';
      panX = 0;
      panY = 0;
    }
  };

  let isWidthReadingMode = false;
  const btnFitWidth = modal.querySelector('#infographic-btn-fit-width');
  const jumpSelect = modal.querySelector('#infographic-jump-select');

  const syncZoomModeButtons = () => {
    if (btnFitWidth) {
      btnFitWidth.style.background = isWidthReadingMode ? '#0284c7' : 'none';
      btnFitWidth.style.color = isWidthReadingMode ? '#ffffff' : '#38bdf8';
    }
    if (btnZoomReset) {
      btnZoomReset.style.color = !isWidthReadingMode && zoomLevel === 1 ? '#f8fafc' : '#94a3b8';
    }
  };

  const setZoom = (newZoom) => {
    isWidthReadingMode = false;
    zoomLevel = Math.max(0.6, Math.min(3.5, newZoom));
    if (zoomLevel === 1) {
      panX = 0;
      panY = 0;
    }
    syncZoomModeButtons();
    applyTransform();
  };

  const resetTransform = () => {
    isWidthReadingMode = false;
    zoomLevel = 1;
    panX = 0;
    panY = 0;
    syncZoomModeButtons();
    applyTransform();
  };

  const applyFitWidthMode = () => {
    const stageW = stage.clientWidth || window.innerWidth || 1280;
    const stageH = stage.clientHeight || (window.innerHeight - 60) || 720;
    const baseW = img.clientWidth || 520;
    const baseH = img.clientHeight || 740;
    const targetWidthPx = Math.min(stageW * 0.76, 1080);
    const computedZoom = Math.max(1.35, Math.min(2.4, targetWidthPx / Math.max(baseW, 200)));
    isWidthReadingMode = true;
    zoomLevel = Number(computedZoom.toFixed(2));
    panX = 0;
    const scaledH = baseH * zoomLevel;
    panY = scaledH > stageH ? Math.round((scaledH - stageH) / 2 - 20) : 0;
    syncZoomModeButtons();
    applyTransform();
  };
  window.__hubResetInfographicZoomState = () => {
    isWidthReadingMode = false;
    syncZoomModeButtons();
  };

  btnZoomIn.addEventListener('click', () => setZoom(zoomLevel + 0.25));
  btnZoomOut.addEventListener('click', () => setZoom(zoomLevel - 0.25));
  btnZoomReset.addEventListener('click', resetTransform);
  if (btnFitWidth) {
    btnFitWidth.addEventListener('click', () => {
      if (isWidthReadingMode) resetTransform();
      else applyFitWidthMode();
    });
  }

  if (jumpSelect) {
    jumpSelect.addEventListener('change', (e) => {
      const idx = parseInt(e.target.value, 10);
      if (!isNaN(idx) && idx >= 0 && idx < currentList.length && idx !== currentIndex) {
        if (playlistHostState.active) {
          jumpToPlaylistStep(idx, true);
          return;
        }
        currentIndex = idx;
        currentItem = currentList[currentIndex];
        currentRequestedMode = (currentItem && currentItem.image && currentItem.image.trim().length > 0) ? 'poster' : 'interactive';
        renderCurrentItem();
      }
    });
  }

  const btnAutoNext = modal.querySelector('#infographic-btn-autonext');
  if (btnAutoNext) {
    btnAutoNext.addEventListener('click', (e) => {
      e.stopPropagation();
      playlistHostState.autoNext = !playlistHostState.autoNext;
      if (!playlistHostState.autoNext) clearPlaylistUpNext();
      btnAutoNext.innerHTML = playlistHostState.autoNext
        ? '<i class="fa-solid fa-forward-step" style="color: #fbbf24;"></i> <span>Auto-Next: ON</span>'
        : '<i class="fa-solid fa-pause" style="color: #94a3b8;"></i> <span>Auto-Next: OFF</span>';
      btnAutoNext.style.background = playlistHostState.autoNext ? 'rgba(245, 158, 11, 0.16)' : '#1e293b';
      btnAutoNext.style.color = playlistHostState.autoNext ? '#fde68a' : '#94a3b8';
      btnAutoNext.style.borderColor = playlistHostState.autoNext ? 'rgba(245, 158, 11, 0.5)' : '#334155';
    });
  }

  // Wheel: smooth vertical scroll in WIDTH reading mode; zoom otherwise (or with Ctrl/Cmd)
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (isWidthReadingMode && !e.ctrlKey && !e.metaKey && zoomLevel > 1) {
        const stageH = stage.clientHeight || 720;
        const scaledH = (img.clientHeight || 720) * zoomLevel;
        const maxPanY = Math.max(0, Math.round((scaledH - stageH) / 2 + 32));
        panY = Math.max(-maxPanY, Math.min(maxPanY, panY - e.deltaY * 0.85));
        applyTransform();
        return;
      }
      const delta = e.deltaY > 0 ? -0.15 : 0.15;
      setZoom(zoomLevel + delta);
    },
    { passive: false }
  );

  // Pan / Drag handlers
  stage.addEventListener('mousedown', (e) => {
    if (zoomLevel <= 1) return;
    isPanning = true;
    stage.style.cursor = 'grabbing';
    startX = e.clientX;
    startY = e.clientY;
    lastPanX = panX;
    lastPanY = panY;
    e.preventDefault();
  });

  window.addEventListener('mousemove', (e) => {
    if (!isPanning) return;
    panX = lastPanX + (e.clientX - startX);
    panY = lastPanY + (e.clientY - startY);
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    if (isPanning) {
      isPanning = false;
      stage.style.cursor = zoomLevel > 1 ? 'grab' : 'default';
    }
  });

  // Mobile Touch Pinch-to-Zoom, Clamped 1-Finger Pan & Double-Tap Toggle for Poster Mats
  let touchPinchDist = null;
  let touchInitialZoom = 1;
  let touchStartPanX = 0;
  let touchStartPanY = 0;
  let lastStageTapTs = 0;
  let touchRafId = 0;

  const clampPosterPan = () => {
    if (zoomLevel <= 1) {
      panX = 0;
      panY = 0;
      return;
    }
    const baseW = img.clientWidth || stage.clientWidth || 360;
    const baseH = img.clientHeight || stage.clientHeight || 520;
    const maxX = Math.max(40, ((baseW * zoomLevel) - (stage.clientWidth || 360) * 0.5) / 2);
    const maxY = Math.max(40, ((baseH * zoomLevel) - (stage.clientHeight || 520) * 0.5) / 2);
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
  };

  stage.addEventListener(
    'touchstart',
    (e) => {
      if (mobileCarouselState.active || img.style.display === 'none') return;
      if (e.touches.length === 2) {
        img.style.transition = 'none';
        touchPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        touchInitialZoom = zoomLevel;
      } else if (e.touches.length === 1) {
        touchStartPanX = e.touches[0].clientX - panX;
        touchStartPanY = e.touches[0].clientY - panY;
        const now = Date.now();
        if (now - lastStageTapTs < 280) {
          img.style.transition = 'transform 0.12s ease-out';
          if (zoomLevel > 1) {
            resetTransform();
          } else {
            setZoom(2);
          }
          lastStageTapTs = 0;
        } else {
          lastStageTapTs = now;
        }
      }
    },
    { passive: true },
  );

  stage.addEventListener(
    'touchmove',
    (e) => {
      if (mobileCarouselState.active || img.style.display === 'none') return;
      if (e.touches.length === 2 && touchPinchDist) {
        if (e.cancelable) e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        zoomLevel = Math.max(1, Math.min(3, touchInitialZoom * (dist / touchPinchDist)));
        clampPosterPan();
        if (!touchRafId) {
          touchRafId = requestAnimationFrame(() => {
            touchRafId = 0;
            applyTransform();
          });
        }
      } else if (e.touches.length === 1 && zoomLevel > 1) {
        if (e.cancelable) e.preventDefault();
        img.style.transition = 'none';
        panX = e.touches[0].clientX - touchStartPanX;
        panY = e.touches[0].clientY - touchStartPanY;
        clampPosterPan();
        if (!touchRafId) {
          touchRafId = requestAnimationFrame(() => {
            touchRafId = 0;
            applyTransform();
          });
        }
      }
    },
    { passive: false },
  );

  const endStageTouch = (e) => {
    if (!e || !e.touches || e.touches.length < 2) {
      touchPinchDist = null;
    }
  };
  stage.addEventListener('touchend', endStageTouch);
  stage.addEventListener('touchcancel', endStageTouch);

  // Prev / Next
  btnPrev.addEventListener('click', () => navigateInfographic(-1));
  btnNext.addEventListener('click', () => navigateInfographic(1));

  // Mobile Story-Card Carousel Header Toggle & Horizontal Swipe Gesture
  const btnMobileStoryToggle = modal.querySelector('#infographic-btn-mobile-story-toggle');
  const mobileCarouselHost = modal.querySelector('#infographic-mobile-story-carousel');
  if (btnMobileStoryToggle) {
    btnMobileStoryToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      stopMobileCarouselAudio();
      mobileCarouselState.userForcedFullSheet = !mobileCarouselState.userForcedFullSheet;
      renderCurrentItem();
    });
  }
  if (mobileCarouselHost) {
    let mscTouchStartX = 0;
    let mscTouchStartY = 0;
    mobileCarouselHost.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        mscTouchStartX = e.touches[0].clientX;
        mscTouchStartY = e.touches[0].clientY;
      },
      { passive: true },
    );
    mobileCarouselHost.addEventListener(
      'touchend',
      (e) => {
        if (!mobileCarouselState.active || !e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - mscTouchStartX;
        const dy = e.changedTouches[0].clientY - mscTouchStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          stepMobileCarousel(dx < 0 ? 1 : -1);
        }
      },
      { passive: true },
    );
  }

  // Global Keydown
  window.addEventListener('keydown', (e) => {
    if (modal.style.display === 'none') return;
    if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      if (e.key === 'Escape') closeInfographicModal();
      return;
    }
    if (e.key === 'Escape') {
      closeInfographicModal();
    } else if (e.key === 'ArrowLeft') {
      if (mobileCarouselState.active) stepMobileCarousel(-1);
      else navigateInfographic(-1);
    } else if (e.key === 'ArrowRight') {
      if (mobileCarouselState.active) stepMobileCarousel(1);
      else navigateInfographic(1);
    } else if (e.key === 'ArrowDown' && zoomLevel > 1) {
      e.preventDefault();
      panY -= 90;
      applyTransform();
    } else if (e.key === 'ArrowUp' && zoomLevel > 1) {
      e.preventDefault();
      panY += 90;
      applyTransform();
    } else if (e.key === 'w' || e.key === 'W') {
      if (isWidthReadingMode) resetTransform();
      else applyFitWidthMode();
    } else if (e.key === '+' || e.key === '=') {
      setZoom(zoomLevel + 0.25);
    } else if (e.key === '-') {
      setZoom(zoomLevel - 0.25);
    } else if (e.key === '0') {
      resetTransform();
    }
  });
}

function navigateInfographic(direction) {
  if (!currentList.length) return;
  stopMobileCarouselAudio();
  mobileCarouselState.userForcedFullSheet = !isNarrowPortraitInfographicViewport();
  mobileCarouselState.slideIdx = 0;
  currentIndex = (currentIndex + direction + currentList.length) % currentList.length;
  currentItem = currentList[currentIndex];
  if (playlistHostState.active) {
    loadAndPlayHostItem(currentItem, true);
  }
  // Default to poster view when cycling mats so new visual plate is immediately shown
  currentRequestedMode = (currentItem && currentItem.image && currentItem.image.trim().length > 0) ? 'poster' : 'interactive';
  renderCurrentItem();
}

function renderCurrentItem() {
  const modal = ensureModalElement();
  if (!currentItem && currentList[currentIndex]) {
    currentItem = currentList[currentIndex];
  } else if (currentList[currentIndex]) {
    currentItem = currentList[currentIndex];
  }
  if (!currentItem) return;

  const img = modal.querySelector('#infographic-image');
  const title = modal.querySelector('#infographic-title');
  const topicBadge = modal.querySelector('#infographic-badge-topic');
  const typeBadge = modal.querySelector('#infographic-badge-type');
  const counter = modal.querySelector('#infographic-counter');
  const downloadBtn = modal.querySelector('#infographic-btn-download');
  const keyPointsList = modal.querySelector('#infographic-keypoints-list');
  const btnPrev = modal.querySelector('#infographic-btn-prev');
  const btnNext = modal.querySelector('#infographic-btn-next');

  // Set image src
  img.src = getAssetUrl(currentItem.image);
  img.alt = currentItem.title || 'Infographic';

  // Set titles and labels
  title.textContent = currentItem.title || 'Visual Revision Mat';
  title.title = currentItem.title || '';

  let topicText = currentItem.topic || 'Curriculum Topic';
  const fullTopic = topicText;
  const ktMatch = topicText.match(/^(?:Key Topic|KT)\s*([0-9\.]+)/i);
  if (ktMatch) {
    topicText = `KEY TOPIC ${ktMatch[1]}`;
  }
  topicBadge.textContent = topicText;
  topicBadge.title = fullTopic;

  let typeLabel = 'Revision Mat';
  if (currentItem.type === 'visual_story_sheet') {
    const isKs2Item = String(currentItem.unit || '').startsWith('ks2');
    typeLabel = isKs2Item ? 'Storytime Cinema' : (currentItem.cinemaMode ? '2-Min Story' : 'Visual Summary');
  }
  else if (currentItem.type === 'unit_roadmap') typeLabel = 'Roadmap';
  else if (currentItem.type === 'thematic_timeline') typeLabel = 'Timeline';
  else if (currentItem.type === 'exam_technique') typeLabel = 'Exam Guide';
  else if (currentItem.type === 'thematic_deep_dive') typeLabel = 'Depth Study';
  typeBadge.textContent = typeLabel;

  const isCinemaSlim = Boolean(currentItem.cinemaMode);
  const headerEl = modal.querySelector('.hub-infographic-header');
  const iconBadge = modal.querySelector('.hub-infographic-icon-badge');
  const closeBtnEl = modal.querySelector('#infographic-btn-close');
  if (headerEl) {
    headerEl.classList.toggle('is-cinema-slim', isCinemaSlim);
    headerEl.style.minHeight = isCinemaSlim ? '40px' : '56px';
    headerEl.style.padding = isCinemaSlim
      ? 'calc(3px + env(safe-area-inset-top, 0px)) 10px 3px'
      : 'calc(4px + env(safe-area-inset-top, 0px)) 10px 4px';
  }
  if (title) {
    title.style.display = isCinemaSlim ? 'none' : 'block';
    if (title.previousElementSibling) {
      title.previousElementSibling.style.marginBottom = isCinemaSlim ? '0' : '2px';
    }
  }
  if (iconBadge) {
    if (isCinemaSlim) {
      iconBadge.style.width = '26px';
      iconBadge.style.height = '26px';
      iconBadge.style.fontSize = '0.82rem';
      iconBadge.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
      iconBadge.style.color = '#0f172a';
      iconBadge.style.boxShadow = '0 2px 6px rgba(245, 158, 11, 0.35)';
      iconBadge.innerHTML = '<i class="fa-solid fa-film"></i>';
    } else {
      iconBadge.style.width = '32px';
      iconBadge.style.height = '32px';
      iconBadge.style.fontSize = '1rem';
      iconBadge.style.background = 'linear-gradient(135deg, #0284c7, #2563eb)';
      iconBadge.style.color = '#ffffff';
      iconBadge.style.boxShadow = '0 2px 8px rgba(37,99,235,0.4)';
      iconBadge.innerHTML = '<i class="fa-solid fa-chart-pie"></i>';
    }
  }
  if (closeBtnEl) {
    closeBtnEl.style.width = isCinemaSlim ? '30px' : '36px';
    closeBtnEl.style.height = isCinemaSlim ? '30px' : '36px';
    closeBtnEl.style.fontSize = isCinemaSlim ? '0.92rem' : '1.05rem';
  }

  if (currentList.length > 1) {
    counter.textContent = `${currentIndex + 1}/${currentList.length}`;
    counter.style.display = 'inline-block';
    btnPrev.style.display = 'flex';
    btnNext.style.display = 'flex';
  } else {
    counter.style.display = 'none';
    btnPrev.style.display = 'none';
    btnNext.style.display = 'none';
  }

  // Switcher UI:
  // - 2–3 items (single-lesson mats): compact side-by-side pills
  // - >3 items ("Browse All Unit Infographics"): clean full-title dropdown so header NEVER overflows
  const multiTabs = modal.querySelector('#infographic-multi-tabs');
  const jumpWrap = modal.querySelector('#infographic-jump-wrap');
  const jumpSelect = modal.querySelector('#infographic-jump-select');

  if (currentList.length > 3 && jumpWrap && jumpSelect) {
    if (multiTabs) {
      multiTabs.style.display = 'none';
      multiTabs.innerHTML = '';
    }
    jumpWrap.style.display = 'inline-flex';
    jumpSelect.innerHTML = '';
    currentList.forEach((item, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      const ktShortMatch = String(item.topic || '').match(/^(?:Key Topic|KT)\s*([0-9\.]+)/i);
      const prefix = ktShortMatch
        ? `KT ${ktShortMatch[1]}`
        : item.type === 'unit_roadmap' || item.type === 'unit_overview'
          ? 'Course Overview'
          : item.type === 'exam_technique'
            ? 'Exam Guide'
            : `Mat ${idx + 1}`;
      opt.textContent = `${idx + 1}/${currentList.length} • ${prefix} — ${item.title || `Infographic ${idx + 1}`}`;
      if (idx === currentIndex) opt.selected = true;
      jumpSelect.appendChild(opt);
    });
  } else {
    if (jumpWrap) jumpWrap.style.display = 'none';
    if (multiTabs) {
      if (currentList.length >= 2 && currentList.length <= 3) {
        multiTabs.style.display = 'inline-flex';
        multiTabs.innerHTML = '';
        currentList.forEach((item, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `infographic-switcher-tab${idx === currentIndex ? ' active' : ''}`;
          const isActive = idx === currentIndex;
          btn.style.cssText = `
            padding: 3.5px 9px;
            font-size: 0.72rem;
            font-weight: 700;
            border-radius: 6px;
            border: none;
            cursor: pointer;
            white-space: nowrap;
            transition: all 0.15s ease;
            background: ${isActive ? '#0284c7' : 'transparent'};
            color: ${isActive ? '#ffffff' : '#94a3b8'};
            box-shadow: ${isActive ? '0 1px 4px rgba(2, 132, 199, 0.4)' : 'none'};
          `;
          let label = `Mat ${idx + 1}`;
          if (item.type === 'thematic_deep_dive') label = 'Depth Study';
          else if (item.type === 'thematic_timeline') label = 'Timeline';
          else if (item.title) {
            let clean = item.title.split(/[:(]/)[0].replace(/^The\s+/i, '').trim();
            if (clean.length > 18) clean = clean.split(/\s+/).slice(0, 2).join(' ');
            if (clean) label = clean;
          }
          btn.innerHTML = `<span style="opacity: 0.7; margin-right: 4px;">${idx + 1}.</span> ${label}`;
          btn.title = item.title || `Switch to Mat ${idx + 1}`;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentIndex === idx) return;
            currentIndex = idx;
            currentItem = currentList[currentIndex];
            currentRequestedMode = (currentItem && currentItem.image && currentItem.image.trim().length > 0) ? 'poster' : 'interactive';
            renderCurrentItem();
          });
          multiTabs.appendChild(btn);
        });
      } else {
        multiTabs.style.display = 'none';
        multiTabs.innerHTML = '';
      }
    }
  }

  // Set download href if button exists
  if (downloadBtn) {
    downloadBtn.href = currentItem.image || '#';
    downloadBtn.setAttribute('download', `${currentItem.slug || 'infographic'}.webp`);
  }

  // Key points
  keyPointsList.innerHTML = '';
  const points = currentItem.keyPoints || [];
  if (points.length > 0) {
    points.forEach((pt) => {
      const li = document.createElement('li');
      li.innerHTML = pt.replace(/\b([A-Z0-9\s–-]{3,}:)/g, '<strong style="color: #38bdf8;">$1</strong>');
      keyPointsList.appendChild(li);
    });
  } else {
    keyPointsList.innerHTML = '<li style="color: #94a3b8; font-style: italic;">Visual summary for classroom revision and dual-coding.</li>';
  }

  // Reset transforms & panning state
  isPanning = false;
  zoomLevel = 1;
  panX = 0;
  panY = 0;
  lastPanX = 0;
  lastPanY = 0;
  img.style.transform = `translate(0px, 0px) scale(1)`;
  const stage = modal.querySelector('#infographic-stage');
  if (stage) stage.style.cursor = 'default';
  const zoomLabel = modal.querySelector('#infographic-zoom-label');
  if (zoomLabel) zoomLabel.textContent = '100%';
  if (typeof window.__hubResetInfographicZoomState === 'function') {
    window.__hubResetInfographicZoomState();
  }

  // Dual-Mode Toggle (Poster vs Interactive)
  const modeToggle = modal.querySelector('#infographic-mode-toggle');
  const btnModePoster = modal.querySelector('#infographic-btn-mode-poster');
  const btnModeInteractive = modal.querySelector('#infographic-btn-mode-interactive');
  const iframe = modal.querySelector('#infographic-frame');
  const zoomControls = modal.querySelector('#infographic-zoom-controls');
  const tabBtn = modal.querySelector('#infographic-btn-tab');
  const drawer = modal.querySelector('#infographic-drawer');
  const btnToggleDrawer = modal.querySelector('#infographic-btn-toggle-drawer');
  const btnWhiteboardFit = modal.querySelector('#infographic-btn-whiteboard-fit');
  const btnTestMe = modal.querySelector('#infographic-btn-test-me');

  function updateDesktopTestMeBtnUI() {
    if (!btnTestMe) return;
    if (desktopTestMeMode) {
      btnTestMe.style.background = '#059669';
      btnTestMe.style.color = '#ffffff';
      btnTestMe.style.borderColor = '#6ee7b7';
      btnTestMe.innerHTML = '<i class="fa-solid fa-eye" style="color: #ffffff;"></i> <span>Show All</span>';
    } else {
      btnTestMe.style.background = 'rgba(16, 185, 129, 0.16)';
      btnTestMe.style.color = '#a7f3d0';
      btnTestMe.style.borderColor = 'rgba(52, 211, 153, 0.5)';
      btnTestMe.innerHTML = '<i class="fa-solid fa-brain" style="color: #34d399;"></i> <span>Test Me</span>';
    }
  }

  if (btnTestMe && !btnTestMe.dataset.qsBound) {
    btnTestMe.dataset.qsBound = '1';
    btnTestMe.addEventListener('click', (e) => {
      e.stopPropagation();
      desktopTestMeMode = !desktopTestMeMode;
      updateDesktopTestMeBtnUI();
      syncIframeTestMeMode(modal.querySelector('#infographic-frame'), desktopTestMeMode);
    });
  }
  if (iframe && !iframe.dataset.qsLoadBound) {
    iframe.dataset.qsLoadBound = '1';
    iframe.addEventListener('load', () => {
      if (desktopTestMeMode) {
        syncIframeTestMeMode(iframe, true);
      }
      if (playlistHostState.active) {
        syncHostTimeToIframe();
      }
      if (pendingInitialCinemaView === 'sheet') {
        try {
          iframe.contentWindow?.switchView?.('sheet');
        } catch (_) {}
        pendingInitialCinemaView = null;
      }
    });
  }
  desktopTestMeMode = false;
  updateDesktopTestMeBtnUI();

  const btnAutoNext = modal.querySelector('#infographic-btn-autonext');
  if (btnAutoNext) {
    btnAutoNext.style.display = playlistHostState.active && currentList.length > 1 ? 'inline-flex' : 'none';
  }

  const btnRapidMap = modal.querySelector('#infographic-btn-rapid-map');
  if (btnRapidMap) {
    const unitForRm = currentItem?.unit || playlistHostState.unitId || '';
    const hasRm = Boolean(typeof window !== 'undefined' && window.hasRapidMapUnit && window.hasRapidMapUnit(unitForRm));
    btnRapidMap.style.display = hasRm ? 'inline-flex' : 'none';
    if (!btnRapidMap.dataset.rmBound) {
      btnRapidMap.dataset.rmBound = '1';
      btnRapidMap.addEventListener('click', (e) => {
        e.stopPropagation();
        const u = currentItem?.unit || playlistHostState.unitId || '';
        const lId = currentItem?.lessonId || null;
        closeInfographicModal();
        if (window.openRapidMapModal) window.openRapidMapModal(u, lId);
      });
    }
  }

  function setViewMode(mode) {
    if (mode === 'interactive' && currentItem.interactiveUrl) {
      img.style.display = 'none';
      if (iframe) {
        iframe.style.display = 'block';
        const baseSrc = currentItem.interactiveUrl;
        const targetSrc =
          playlistHostState.active && currentItem.cinemaMode
            ? `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}playlist=1&autoplay=1`
            : baseSrc;
        if (iframe.getAttribute('data-loaded-src') !== targetSrc) {
          iframe.src = targetSrc;
          iframe.setAttribute('data-loaded-src', targetSrc);
        } else if (pendingInitialCinemaView === 'sheet') {
          try {
            iframe.contentWindow?.switchView?.('sheet');
          } catch (_) {}
          pendingInitialCinemaView = null;
        }
      }
      if (btnTestMe) {
        btnTestMe.style.display =
          currentItem.type === 'visual_story_sheet' && !currentItem.cinemaMode ? 'inline-flex' : 'none';
      }
      if (zoomControls) zoomControls.style.display = 'none';
      if (downloadBtn) downloadBtn.style.display = 'none';
      if (btnWhiteboardFit) {
        btnWhiteboardFit.style.display =
          currentItem.type === 'visual_story_sheet' ? 'none' : 'inline-flex';
      }
      if (tabBtn) {
        tabBtn.href = currentItem.interactiveUrl;
        tabBtn.style.display = 'inline-flex';
      }
      // On first click: STRAIGHT TO FULL SCREEN! Sidebar drawer is collapsed by default.
      if (typeof window.__hubUpdateDrawerStateUI === 'function') {
        window.__hubUpdateDrawerStateUI(false);
      } else if (drawer) {
        drawer.style.display = 'none';
      }
      if (btnModeInteractive) {
        btnModeInteractive.style.background = '#f59e0b';
        btnModeInteractive.style.color = '#000000';
      }
      if (btnModePoster) {
        btnModePoster.style.background = 'transparent';
        btnModePoster.style.color = '#94a3b8';
      }
      stage.style.cursor = 'default';
      setTimeout(() => {
        if (typeof window.__hubApplyWhiteboardFit === 'function') {
          window.__hubApplyWhiteboardFit();
        }
      }, 100);
    } else {
      if (iframe) iframe.style.display = 'none';
      if (btnTestMe) btnTestMe.style.display = 'none';
      img.style.display = 'block';
      if (zoomControls) zoomControls.style.display = 'flex';
      if (downloadBtn) downloadBtn.style.display = 'inline-flex';
      if (btnWhiteboardFit) btnWhiteboardFit.style.display = 'none';
      if (tabBtn) tabBtn.style.display = 'none';
      if (btnModePoster) {
        btnModePoster.style.background = '#0284c7';
        btnModePoster.style.color = '#ffffff';
      }
      if (btnModeInteractive) {
        btnModeInteractive.style.background = 'transparent';
        btnModeInteractive.style.color = '#94a3b8';
      }
      if (drawer && drawer.style.display !== 'flex') {
        drawer.style.display = 'none';
      }
      stage.style.cursor = 'grab';
    }
  }

  const isKs2Item = Boolean(
    currentItem.unit &&
      (currentItem.unit === 'ks2_ww2' || String(currentItem.unit).startsWith('ks2')),
  );
  const hasPosterImage = Boolean(currentItem.image && currentItem.image.trim().length > 0);
  const hasInteractive = Boolean(
    currentItem.interactiveUrl &&
      String(currentItem.interactiveUrl).trim().length > 0 &&
      (isKs2Item || !hasPosterImage),
  );

  if (btnToggleDrawer) {
    btnToggleDrawer.style.display = 'none';
  }
  if (drawer) {
    drawer.style.display = 'none';
  }

  // 1-Card-at-a-Time Story Carousel Check (Desktop & Mobile for non-Cinema lesson.visual_story_sheet.cards)
  // Cinema Quick Stories natively handle single-beat presentation, so render #infographic-frame directly!
  const mobileCarouselHost = modal.querySelector('#infographic-mobile-story-carousel');
  const btnMobileStoryToggle = modal.querySelector('#infographic-btn-mobile-story-toggle');
  const isLegacyVisualStorySheet = Boolean(
    !currentItem.cinemaMode &&
    (currentItem.type === 'visual_story_sheet' ||
      String(currentItem.interactiveUrl || '').includes('_visual_story.html')),
  );
  const storySheetMatch = lookupLessonVisualStorySheet(currentItem);
  if (isLegacyVisualStorySheet && currentItem.unit && !storySheetMatch) {
    const itemSnapshot = currentItem;
    ensureUnitDataLoadedForStorySheet(currentItem.unit).then((loaded) => {
      if (loaded && currentItem === itemSnapshot && modal.style.display !== 'none') {
        renderCurrentItem();
      }
    });
  }
  const canUseStoryCards = Boolean(!currentItem.cinemaMode && storySheetMatch);

  if (btnMobileStoryToggle) {
    if (canUseStoryCards) {
      btnMobileStoryToggle.style.display = 'inline-flex';
      if (mobileCarouselState.userForcedFullSheet) {
        btnMobileStoryToggle.innerHTML = '<i class="fa-solid fa-layer-group"></i> <span>1 Card View</span>';
        btnMobileStoryToggle.title = 'Switch to 1-Card-at-a-Time Story View';
      } else {
        btnMobileStoryToggle.innerHTML = '<i class="fa-solid fa-table-cells-large"></i> <span>Full Sheet View</span>';
        btnMobileStoryToggle.title = 'Switch to 1-Page Visual Summary';
      }
    } else {
      btnMobileStoryToggle.style.display = 'none';
    }
  }

  if (canUseStoryCards && !mobileCarouselState.userForcedFullSheet && mobileCarouselHost) {
    mobileCarouselState.active = true;
    mobileCarouselState.sheet = storySheetMatch.sheet;
    mobileCarouselState.unitId = storySheetMatch.unitId;
    mobileCarouselState.slides = buildMobileStorySlides(storySheetMatch.sheet, storySheetMatch.unitId);
    if (mobileCarouselState.slideIdx >= mobileCarouselState.slides.length) {
      mobileCarouselState.slideIdx = 0;
    }

    img.style.display = 'none';
    if (iframe) iframe.style.display = 'none';
    if (btnTestMe) btnTestMe.style.display = 'none';
    if (zoomControls) zoomControls.style.display = 'none';
    if (downloadBtn) downloadBtn.style.display = 'none';
    if (btnWhiteboardFit) btnWhiteboardFit.style.display = 'none';
    if (modeToggle) modeToggle.style.display = 'none';
    if (btnPrev) btnPrev.style.display = 'none';
    if (btnNext) btnNext.style.display = 'none';
    stage.style.cursor = 'default';

    mobileCarouselHost.style.display = 'block';
    renderMobileStoryCarouselSlide();
    return;
  }

  mobileCarouselState.active = false;
  if (mobileCarouselHost) {
    mobileCarouselHost.style.display = 'none';
  }

  if (hasPosterImage && hasInteractive) {
    if (modeToggle) {
      modeToggle.style.display = 'inline-flex';
      if (btnModePoster) {
        btnModePoster.onclick = () => {
          currentRequestedMode = 'poster';
          setViewMode('poster');
        };
      }
      if (btnModeInteractive) {
        btnModeInteractive.onclick = () => {
          currentRequestedMode = 'interactive';
          setViewMode('interactive');
        };
      }
    }
    if (currentRequestedMode === 'interactive') {
      setViewMode('interactive');
    } else {
      setViewMode('poster');
    }
  } else if (hasInteractive && !hasPosterImage) {
    if (modeToggle) modeToggle.style.display = 'none';
    setViewMode('interactive');
  } else {
    if (modeToggle) modeToggle.style.display = 'none';
    if (tabBtn) tabBtn.style.display = 'none';
    setViewMode('poster');
  }
}

/**
 * Extract up to 3 official Edexcel exam questions for this topic across question types.
 */
function extractTopicExamQuestions(lesson, unitId, item) {
  const isIntroOrRoadmap =
    !item ||
    item.type === 'unit_roadmap' ||
    item.type === 'unit_overview' ||
    item.type === 'roadmap' ||
    item.type === 'intro' ||
    item.lessonId === 'lesson_0' ||
    (item.slug &&
      (item.slug.includes('roadmap') ||
        item.slug.includes('course_overview') ||
        item.slug.includes('spec_roadmap'))) ||
    (item.topic &&
      (item.topic.toLowerCase().includes('specification architecture') ||
        item.topic.toLowerCase().includes("examiner's toolkit") ||
        item.topic.toLowerCase().includes('course roadmap') ||
        item.topic.toLowerCase().includes('course overview'))) ||
    (item.title &&
      (item.title.toLowerCase().includes('specification roadmap') ||
        item.title.toLowerCase().includes('master course overview')));

  // Course roadmaps and syllabus overviews do not have exam questions
  if (isIntroOrRoadmap) {
    return [];
  }

  const hasEp = hasLessonExamPractice(lesson);
  const rawQuestions = getNormalizedExamQuestions(lesson, unitId);
  const results = [];

  if (unitId === 'cme_new' || unitId === 'spain_new_world' || unitId === 'british_america' || unitId === 'american_west' || unitId === 'gcse_cold_war') {
    // 1. Q1 Consequence [4m]
    const q1 = rawQuestions.find(
      (q) => q.type === '4-mark' || (q.tariff && q.tariff.toLowerCase().includes('4 mark'))
    );
    if (q1) {
      results.push({
        id: 'q1',
        pillLabel: 'Q1: Consequence [4m]',
        badge: 'Edexcel Paper 2 • Q1 Consequence',
        tariff: '4 Marks • 5 Mins',
        prompt: q1.question,
        stimulus: q1.prompt || null,
        formulaTitle: 'Consequence PEE Formula',
        formula:
          '1 concise paragraph per consequence (Point + Evidence + Explanation). State the direct consequence and explain its historical impact.',
        tip:
          q1.examiner_tip ||
          'Focus on immediate cause-and-effect. Name specific treaties, casualties, or individuals.',
        model:
          q1.model || q1.model_tiers?.tier_4m?.text || q1.model_tiers?.tier_2m?.text || null,
      });
    }

    // 2. Q2 Narrative Account [8m]
    const q2 = rawQuestions.find(
      (q) =>
        q.type === 'narrative_8' ||
        q.type === '8-mark-narrative' ||
        (q.tariff && q.tariff.toLowerCase().includes('narrative'))
    );
    if (q2) {
      results.push({
        id: 'q2',
        pillLabel: 'Q2: Narrative [8m]',
        badge: 'Edexcel Paper 2 • Q2 Narrative Account',
        tariff: '8 Marks • 12 Mins',
        prompt: q2.question,
        stimulus: q2.prompt || null,
        formulaTitle: 'Chronological Narrative Formula',
        formula:
          '3 linked causal steps (Trigger -> Action -> Consequence). Write an analytical narrative showing how one event directly produced the next.',
        tip:
          q2.examiner_tip ||
          'Examiners reward explicit chronological sequencing and causal connectives bridging events.',
        model:
          q2.model || q2.model_tiers?.tier_8m?.text || q2.model_tiers?.tier_4m?.text || null,
      });
    }

    // 3. Q3 Importance [8m/16m]
    const q3 = rawQuestions.find(
      (q) =>
        q.type === 'importance_8' ||
        q.type === '8-mark-importance' ||
        (q.tariff && (q.tariff.toLowerCase().includes('importance') || q.tariff.includes('16')))
    );
    if (q3) {
      results.push({
        id: 'q3',
        pillLabel: 'Q3: Importance [8m]',
        badge: 'Edexcel Paper 2 • Q3 Explain the Importance',
        tariff: '8 Marks • 12 Mins',
        prompt: q3.question,
        stimulus: q3.prompt || null,
        formulaTitle: 'Analytical Importance Formula',
        formula:
          '2 distinct paragraphs explaining "what difference X made to Y". Finish EVERY paragraph with a mini-judgement linking X directly back to the second half of the question.',
        tip:
          q3.examiner_tip ||
          'Directly answer why this event mattered and how it altered the strategic balance of power.',
        model:
          q3.model || q3.model_tiers?.tier_8m?.text || q3.model_tiers?.tier_4m?.text || null,
      });
    }
  } else if (unitId === 'anglo_saxon_norman' || unitId === 'richard_and_john' || unitId === 'henry_viii_ministers') {
    const optLabel =
      unitId === 'henry_viii_ministers' ? 'Option B3' : unitId === 'richard_and_john' ? 'Option B2' : 'Option B1';
    const bPeriodText =
      unitId === 'richard_and_john'
        ? '1189–1216'
        : unitId === 'henry_viii_ministers'
        ? '1509–40'
        : '1060–88';
    // 1. Q4(a) Two Features [4m]
    const q1 = rawQuestions.find(
      (q) => q.type === '4-mark' || q.type === 'two_features_4m' || (q.tariff && q.tariff.toLowerCase().includes('4 mark'))
    );
    if (q1) {
      results.push({
        id: 'q1',
        pillLabel: 'Q4(a): Two Features [4m]',
        badge: `Edexcel Paper 2 • ${optLabel} Q4(a)`,
        tariff: '4 Marks (2 × 2m) • 6 Mins',
        prompt: q1.question,
        stimulus: q1.prompt || null,
        formulaTitle: 'Two Supported Features Formula',
        formula: `State Feature 1 [1m] + specific ${bPeriodText} factual detail [1m]; then state Feature 2 [1m] + specific factual detail [1m].`,
        tip: q1.examiner_tip || 'Keep both features distinct and back each with an exact historical term, date, or place.',
        model: q1.model || q1.model_tiers?.tier_4m?.text || null,
      });
    }

    // 2. Q4(b) Explain Why [12m]
    const q2 = rawQuestions.find(
      (q) => q.type === 'explain_why_12' || q.type === '12-mark' || (q.tariff && q.tariff.includes('12 mark'))
    );
    if (q2) {
      results.push({
        id: 'q2',
        pillLabel: 'Q4(b): Explain Why [12m]',
        badge: `Edexcel Paper 2 • ${optLabel} Q4(b)`,
        tariff: '12 Marks • 19 Mins',
        prompt: q2.question,
        stimulus: q2.prompt || null,
        formulaTitle: 'Three PEEL Causes Formula',
        formula:
          '3 sustained PEEL paragraphs explaining WHY (2 stimulus bullets + 1 own-knowledge factor; cap 8/12 without). No 4th conclusion — finish every paragraph with a mini-judgement back to the exact question.',
        tip: q2.examiner_tip || 'Going beyond the two stimulus bullets with a third own-knowledge cause (max 8/12 without) and ending every paragraph with a mini-judgement is essential for Level 4.',
        model: q2.model || q2.model_tiers?.tier_12m?.text || null,
      });
    }

    // 3. Q4(c) Statement Evaluation Essay [16m, 0 SPaG]
    const q3 = rawQuestions.find(
      (q) => q.type === 'essay_16' || q.type === 'judgement_essay_16m' || (q.tariff && q.tariff.includes('16 mark'))
    );
    if (q3) {
      results.push({
        id: 'q3',
        pillLabel: 'Q4(c): Essay [16m]',
        badge: `Edexcel Paper 2 • ${optLabel} Q4(c) (0 SPaG)`,
        tariff: '16 Marks (0 SPaG) • 30 Mins',
        prompt: q3.question,
        stimulus: q3.prompt || null,
        formulaTitle: 'Balanced Judgement Essay Formula',
        formula:
          'Weigh arguments FOR and AGAINST the statement across 3 PEEL paragraphs (each ending with a mini-judgement back to the statement) + criteria-based final verdict.',
        tip: q3.examiner_tip || 'Answer ONLY Q4(c)(i) OR Q4(c)(ii) — never both. Paper 2 carries 0 SPaG marks.',
        model: q3.model || q3.model_tiers?.tier_16m?.text || null,
      });
    }
  } else if (unitId === 'usa') {
    // 1. Q1 Inference [4m]
    const q1 = rawQuestions.find(
      (q) => q.type === 'inference_4m' || (q.tariff && q.tariff.toLowerCase().includes('inference'))
    );
    if (q1) {
      results.push({
        id: 'q1',
        pillLabel: 'Q1: Inference [4m]',
        badge: 'Edexcel Paper 3 • Q1 Source Inference',
        tariff: '4 Marks • 6 Mins',
        prompt: q1.question,
        stimulus: q1.prompt || null,
        formulaTitle: 'Two Inferences Formula',
        formula:
          'State inference 1 + support with direct quote or detail from Source A. Repeat for inference 2.',
        tip:
          q1.examiner_tip ||
          'Go beyond surface comprehension. State what you can infer, not merely what the source says.',
        model: q1.model || q1.model_tiers?.tier_4m?.text || null,
      });
    }

    // 2. Q2 Explain Why / Causation [12m]
    const q2 = rawQuestions.find(
      (q) =>
        q.type === 'explain_why_12m' ||
        q.type === 'causation_12m' ||
        (q.tariff && q.tariff.includes('12 mark'))
    );
    if (q2) {
      results.push({
        id: 'q2',
        pillLabel: 'Q2: Causation [12m]',
        badge: 'Edexcel Paper 3 • Q2 Explain Why',
        tariff: '12 Marks • 18 Mins',
        prompt: q2.question,
        stimulus: q2.prompt || null,
        formulaTitle: 'Three PEEL Causal Paragraphs',
        formula:
          '2 stimulus points + 1 own-knowledge point (cap 8/12 without). No 4th conclusion — finish every paragraph with a mini-judgement tying your evidence back to the exact question.',
        tip:
          q2.examiner_tip ||
          'End every paragraph with an analytical mini-judgement showing how/why the evidence answers the exact question.',
        model: q2.model || q2.model_tiers?.tier_12m?.text || null,
      });
    }

    // 3. Q3 Utility / Interpretations [8m / 16m]
    const q3 = rawQuestions.find(
      (q) =>
        q.type === 'utility_8m' ||
        q.type === 'interpretations_16m' ||
        q.type === 'essay_16m' ||
        (q.tariff && (q.tariff.includes('8 mark') || q.tariff.includes('16 mark')))
    );
    if (q3) {
      const is16 = q3.tariff && q3.tariff.includes('16');
      results.push({
        id: 'q3',
        pillLabel: is16 ? 'Q3(d): Views [16m]' : 'Q3(a): Utility [8m]',
        badge: is16 ? 'Edexcel Paper 3 • Q3(d) Interpretation Judgement' : 'Edexcel Paper 3 • Q3(a) Utility of Sources',
        tariff: is16 ? '16 Marks + 4 SPaG • 25 Mins' : '8 Marks • 12 Mins',
        prompt: q3.question,
        stimulus: q3.prompt || null,
        formulaTitle: is16 ? 'Substantiated Evaluation Formula' : 'Content & Provenance (COP) Formula',
        formula: is16
          ? 'Evaluate Interpretation 1 against Interpretation 2 with own knowledge (ending each body paragraph with a mini-judgement); reach a decisive conclusion.'
          : 'Assess Content + Own Knowledge + Provenance (Nature, Origin, Purpose) for the enquiry line.',
        tip: q3.examiner_tip || 'Focus on how author motive and historical context shape usefulness or perspective.',
        model: q3.model || q3.model_tiers?.tier_16m?.text || q3.model_tiers?.tier_8m?.text || null,
      });
    }
  } else if (unitId === 'crime_punishment' || unitId === 'migrants_britain' || unitId === 'warfare_british_society') {
    const q1 = rawQuestions.find(
      (q) =>
        q.type === 'similarity_difference_4m' ||
        q.type === 'two_features_4m' ||
        q.type === 'features' ||
        (q.tariff && q.tariff.toLowerCase().includes('4 mark'))
    );
    if (q1) {
      const isFeatures = /feature/i.test(`${q1.type || ''} ${q1.question || ''}`);
      results.push({
        id: 'q1',
        pillLabel: isFeatures ? 'Q1: Two Features [4m]' : 'Q3: Similarity/Diff [4m]',
        badge: isFeatures ? 'Edexcel Paper 1 (Sec A: Whitechapel) • Q1' : 'Edexcel Paper 1 (Sec B) • Q3 Comparison',
        tariff: '4 Marks • 5 Mins',
        prompt: q1.question,
        stimulus: q1.prompt || null,
        formulaTitle: isFeatures ? 'Two Supported Features Formula' : 'Cross-Era Comparison Formula',
        formula: isFeatures
          ? 'State Feature 1 [1m] + specific Whitechapel c1870–c1900 detail [1m]; repeat for Feature 2 [2m].'
          : 'State one clear point of similarity or difference, backed by specific evidence from both named eras.',
        tip: q1.examiner_tip || 'Keep both eras or features distinct and anchor every claim with precise dates, laws, or places.',
        model: q1.model || q1.model_tiers?.tier_4m?.text || null,
      });
    }

    const q2 = rawQuestions.find(
      (q) =>
        q.type === 'causal_explanation_12m' ||
        q.type === 'explain_why_12' ||
        q.type === 'causation' ||
        (q.tariff && q.tariff.includes('12 mark'))
    );
    if (q2) {
      results.push({
        id: 'q2',
        pillLabel: 'Q4: Explain Why [12m]',
        badge: 'Edexcel Paper 1 (Sec B) • Q4 Explain Why',
        tariff: '12 Marks • 18 Mins',
        prompt: q2.question,
        stimulus: q2.prompt || null,
        formulaTitle: 'Three PEEL Factors Formula',
        formula:
          '2 stimulus points + 1 own-knowledge factor (cap 8/12 without). No 4th conclusion — finish every paragraph with a mini-judgement linking back to the exact question.',
        tip:
          q2.examiner_tip ||
          'Categorise factors clearly and finish every paragraph with a mini-judgement back to the exact question.',
        model: q2.model || q2.model_tiers?.tier_12m?.text || null,
      });
    }

    const q3 = rawQuestions.find(
      (q) =>
        q.type === 'judgement_essay_16m' ||
        q.type === 'source_utility_8m' ||
        q.type === 'utility' ||
        q.type === 'verdict' ||
        (q.tariff && (q.tariff.includes('16 mark') || q.tariff.includes('8 mark')))
    );
    if (q3) {
      const isEssay = /16|essay|verdict/i.test(`${q3.type || ''} ${q3.tariff || ''}`);
      results.push({
        id: 'q3',
        pillLabel: isEssay ? 'Q5/Q6: Essay [16+4m]' : 'Q2(a): Utility [8m]',
        badge: isEssay ? 'Edexcel Paper 1 (Sec B) • Q5/Q6 Judgement Essay' : 'Edexcel Paper 1 (Sec A: Whitechapel) • Q2(a) Utility',
        tariff: isEssay ? '16 Marks + 4 SPaG • 25 Mins' : '8 Marks • 14 Mins',
        prompt: q3.question,
        stimulus: q3.prompt || null,
        formulaTitle: isEssay ? 'Balanced Criteria Judgement Formula' : 'Content, Provenance & Context Formula',
        formula: isEssay
          ? 'Weigh the named factor against two rival factors (ending each body paragraph with a mini-judgement), concluding with a criteria-led verdict.'
          : 'Evaluate utility of both Sources A and B using Content, Provenance (NOP), and Whitechapel c1870–c1900 own knowledge.',
        tip: q3.examiner_tip || 'Reach a sustained judgement explaining why one factor was most decisive.',
        model: q3.model || q3.model_tiers?.tier_16m?.text || q3.model_tiers?.tier_8m?.text || null,
      });
    }
  } else if (unitId === 'edexcel_medicine') {
    const isWesternFront = /^lesson_5_/i.test(String(lesson?.id || ''));
    // 1. Q3 Similarity/Difference [4m] or Western Front Q1 Features [6m / 4m]
    const q1 = rawQuestions.find(
      (q) =>
        q.type === 'similarity_difference_4m' ||
        q.type === 'features_6m' ||
        q.type === 'features_4m' ||
        q.type === 'source_inference_4m' ||
        (q.tariff && (q.tariff.toLowerCase().includes('6 mark') || q.tariff.toLowerCase().includes('4 mark')))
    );
    if (q1) {
      const isSim = q1.type === 'similarity_difference_4m';
      const isFeatures = isWesternFront || /features/i.test(String(q1.type || '')) || /describe one feature/i.test(String(q1.question || ''));
      const is6m = q1.type === 'features_6m' || String(q1.tariff || '').includes('6');
      results.push({
        id: 'q1',
        pillLabel: isSim ? 'Similarity/Diff [4m]' : isFeatures ? (is6m ? 'Q1: Features [6m]' : 'Q1: Features [4m]') : 'Inference [4m]',
        badge: isSim
          ? 'Edexcel Paper 1 • Q3 Similarity/Difference'
          : isFeatures
            ? 'Edexcel Paper 1 (Section A) • Q1 Key Features'
            : 'Edexcel Paper 1 (Section A) • Q1 Inference',
        tariff: isFeatures && is6m ? '6 Marks (3 × 2m) • 7 Mins' : '4 Marks • 5 Mins',
        prompt: q1.question,
        stimulus: q1.prompt || null,
        formulaTitle: isSim ? 'Direct Comparison Formula' : isFeatures ? 'Feature + Specific Fact Formula' : 'Two Inferences Formula',
        formula: isSim
          ? 'State one clear point of similarity/difference, backed by specific evidence from both specified periods.'
          : isFeatures
            ? 'For each 2-mark part, identify 1 valid historical feature [1m] and add 1 specific supporting Western Front fact [1m].'
            : 'State two separate inferences supported by literal details or quotes from the Western Front source.',
        tip: q1.examiner_tip || 'Keep answers concise and directly focused on the criteria.',
        model: q1.model || q1.model_tiers?.tier_6m?.text || q1.model_tiers?.tier_4m?.text || null,
      });
    }

    // 2. Q4/Q5 Causation / Explain Why [12m] OR Western Front Q2(a) Utility [8m]
    const q2 = rawQuestions.find(
      (q) =>
        q.type === 'causal_explanation_12m' ||
        q.type === 'explain_why_12' ||
        (q.tariff && q.tariff.includes('12 mark'))
    );
    if (q2) {
      results.push({
        id: 'q2',
        pillLabel: 'Causation [12m]',
        badge: 'Edexcel Paper 1 • Q4/Q5 Explain Why',
        tariff: '12 Marks • 18 Mins',
        prompt: q2.question,
        stimulus: q2.prompt || null,
        formulaTitle: 'Three PEEL Factors Formula',
        formula:
          '2 stimulus points + 1 own-knowledge factor (cap 8/12 without). No 4th conclusion — finish every paragraph with a mini-judgement back to the exact question.',
        tip:
          q2.examiner_tip ||
          'Categorize factors (Science & Technology, Church, Individual Genius, Government, War) and close every paragraph with a mini-judgement.',
        model: q2.model || q2.model_tiers?.tier_12m?.text || null,
      });
    }

    // 3. Q6 Judgement Essay [16m] or Western Front Utility [8m]
    const q3 = rawQuestions.find(
      (q) =>
        q.type === 'judgement_essay_16m' ||
        q.type === 'source_utility_8m' ||
        q.type === 'utility_8m' ||
        (q.tariff && (q.tariff.includes('16 mark') || q.tariff.includes('8 mark')))
    );
    if (q3) {
      const isEssay = q3.type === 'judgement_essay_16m' || (q3.tariff && q3.tariff.includes('16'));
      results.push({
        id: 'q3',
        pillLabel: isEssay ? 'Judgement [16m]' : 'Q2(a): Utility [8m]',
        badge: isEssay ? 'Edexcel Paper 1 • Q6 Judgement Essay' : 'Edexcel Paper 1 (Section A) • Q2(a) Utility',
        tariff: isEssay ? '16 Marks + 4 SPaG • 25 Mins' : '8 Marks • 12 Mins',
        prompt: q3.question,
        stimulus: q3.prompt || null,
        formulaTitle: isEssay ? 'Balanced Criteria Judgement Formula' : 'Content & Provenance Utility Formula',
        formula: isEssay
          ? 'Argue both sides of the statement across time periods (ending each body paragraph with a mini-judgement), concluding with a sustained criteria-led judgement.'
          : 'Evaluate utility of both Sources A and B using Content, Own Knowledge, and Provenance.',
        tip: q3.examiner_tip || 'Sustained judgement: explain why one factor or period was most decisive.',
        model: q3.model || q3.model_tiers?.tier_16m?.text || q3.model_tiers?.tier_8m?.text || null,
      });
    }

    // 4. Western Front Q2(b) Follow-Up Enquiries [4m each]
    if (isWesternFront) {
      const followUps = rawQuestions.filter(
        (q) => q.type === 'follow_up_4m' || q.type === 'followup_4m'
      );
      followUps.forEach((fu, fIdx) => {
        const roman = fIdx === 0 ? 'i' : 'ii';
        results.push({
          id: `q2b_${fIdx + 1}`,
          pillLabel: `Q2(b)(${roman}): Follow-Up [4m]`,
          badge: `Edexcel Paper 1 (Section A) • Q2(b)(${roman}) Follow-Up`,
          tariff: '4 Marks • 5 Mins',
          prompt: fu.question,
          stimulus: fu.prompt || null,
          formulaTitle: '4-Step Follow-Up Enquiry Formula',
          formula:
            '1. Quote a specific detail from the source. 2. Ask a linked historical question. 3. Name one specific contemporary archival source type. 4. Explain how that source answers your question.',
          tip: fu.examiner_tip || 'Avoid generic answers like "a diary" or "a book" — name a specific wartime RAMC or military archive record.',
          model: fu.model || fu.model_tiers?.tier_4m?.text || null,
        });
      });
    }
  } else if (unitId === 'eee') {
    // 1. Q1 Key Features [4m]
    const q1 = rawQuestions.find(
      (q) =>
        q.type === 'feature_2m' ||
        (q.tariff && (q.tariff.includes('2 mark') || q.tariff.includes('4 mark')))
    );
    if (q1) {
      results.push({
        id: 'q1',
        pillLabel: 'Q1: Features [4m]',
        badge: 'Edexcel Paper 2 (B4) • Q1 Key Features',
        tariff: '4 Marks • 5 Mins',
        prompt: q1.question,
        stimulus: q1.prompt || null,
        formulaTitle: 'Two Features Formula',
        formula:
          'Identify feature 1 + support with specific historical evidence. Repeat for feature 2.',
        tip:
          q1.examiner_tip ||
          'Keep answers concise and factually precise. Two distinct features with factual backing.',
        model: q1.model || q1.model_tiers?.tier_4m?.text || null,
      });
    }

    // 2. Q2 Causation [12m]
    const q2 = rawQuestions.find(
      (q) => q.type === 'explain_why_12' || (q.tariff && q.tariff.includes('12 mark'))
    );
    if (q2) {
      results.push({
        id: 'q2',
        pillLabel: 'Q2: Causation [12m]',
        badge: 'Edexcel Paper 2 (B4) • Q2 Explain Why',
        tariff: '12 Marks • 18 Mins',
        prompt: q2.question,
        stimulus: q2.prompt || null,
        formulaTitle: 'Three PEEL Paragraphs Formula',
        formula:
          '2 stimulus points + 1 own-knowledge point (cap 8/12 without). No 4th conclusion — finish every paragraph with a mini-judgement tying your evidence back to the exact question.',
        tip:
          q2.examiner_tip ||
          'Do not just describe. End every paragraph with a mini-judgement showing how and why that factor caused the historical outcome.',
        model: q2.model || q2.model_tiers?.tier_12m?.text || null,
      });
    }

    // 3. Q3 Essay [16m]
    const q3 = rawQuestions.find(
      (q) => q.type === 'essay_16' || (q.tariff && q.tariff.includes('16 mark'))
    );
    if (q3) {
      results.push({
        id: 'q3',
        pillLabel: 'Q3: Essay [16m]',
        badge: 'Edexcel Paper 2 (B4) • Q3 Statement Judgement',
        tariff: '16 Marks • 25 Mins',
        prompt: q3.question,
        stimulus: q3.prompt || null,
        formulaTitle: 'Balanced Evaluation Formula',
        formula:
          'Argue both sides of the statement (ending each body paragraph with a mini-judgement), then reach a substantiated criteria-led judgement in the conclusion.',
        tip: q3.examiner_tip || 'Criteria-led judgement: explain which factor was most decisive and why.',
        model: q3.model || q3.model_tiers?.tier_16m?.text || null,
      });
    }
  }

  // KS3 & Depth Units (extract tasks and clues instead of GCSE tariffs)
  const isKS3Unit = [
    'medieval_england',
    'medieval_world_connected',
    'monarchy_religion_power',
    'the_shoah',
    'cold_war',
    'great_war',
    'great_war_part2',
    'interwar_ww2',
    'industrialisation_and_empire',
    'first_british_empire',
    'age_of_revolutions',
    'second_british_empire',
    'post_war_britain',
    'us_civil_rights',
    'water_and_sanitation',
    'australia',
    'ks2_ww2',
  ].includes(unitId) || (!hasEp && Array.isArray(lesson?.tasks) && lesson.tasks.length > 0);

  // Universal GCSE adapter fallback for ARRAY units, AQA 8145, OCR J198, and remaining Edexcel units
  if (results.length === 0 && !isKS3Unit && rawQuestions.length > 0) {
    rawQuestions.forEach((q, idx) => {
      const guide = resolveBoardStructureGuide(q, unitId);
      results.push({
        id: `q${idx + 1}`,
        pillLabel: q.pillLabel || `Q${idx + 1} [${q.marksDisplay || `${q.marks}m`}]`,
        badge: `${q.paperCode || 'GCSE Exam Practice'} • ${q.projectorMarksLabel || `${q.marks} Marks`}`,
        tariff: `${q.projectorMarksLabel || `${q.marks} Marks`} • ${q.targetMins || 10} Mins`,
        prompt: q.question,
        stimulus: Array.isArray(q.bullet_points) && q.bullet_points.length ? q.bullet_points.join(' • ') : q.prompt || null,
        formulaTitle: guide?.title || 'Examiner Structure Formula',
        formula: guide?.steps ? guide.steps.map((s) => s.text).join(' ') : 'Support every point with precise historical evidence and causal explanation.',
        tip: q.examiner_tip || guide?.rule || 'Match paragraph count and timing strictly to the mark tariff.',
        model: q.model || null,
      });
    });
  }

  if (isKS3Unit && Array.isArray(lesson?.tasks) && lesson.tasks.length > 0) {
    lesson.tasks.forEach((t, idx) => {
      const cleanTitle = (t.title || t.topic || `Task ${idx + 1}`).replace(/\[.*?\]/g, '').trim();
      const cleanQuestion = (t.question || '').replace(/\[.*?\]/g, '').trim();
      const hintsFormatted = Array.isArray(t.hints)
        ? t.hints.map((h) => `<li style="margin-bottom: 4px;">${h}</li>`).join('')
        : '';
      const stimulusFormatted = Array.isArray(t.stimulus)
        ? t.stimulus.join(' • ')
        : (t.stimulus || null);

      let pillText = cleanTitle;
      if (pillText.length > 40) {
        const sliced = pillText.slice(0, 38);
        const lastSpace = sliced.lastIndexOf(' ');
        pillText = (lastSpace > 15 ? sliced.slice(0, lastSpace) : sliced).trim() + '...';
      }

      results.push({
        id: t.id || `task_${idx + 1}`,
        pillLabel: pillText,
        badge: 'Key Stage 3 • Enquiry Writing Task',
        tariff: 'Writing Clues & Scaffolding',
        prompt: cleanQuestion || t.question,
        stimulus: stimulusFormatted ? `<strong>Key Themes:</strong> ${stimulusFormatted}` : null,
        formulaTitle: 'Writing Clues & Sentence Starters',
        formula: hintsFormatted
          ? `<ul style="margin: 4px 0 0 16px; padding: 0; font-size: 0.76rem; color: #cbd5e1;">${hintsFormatted}</ul>`
          : 'Use PEEL structure: Point -> Evidence from your lesson notes -> Explain how/why -> Link back to the question.',
        tip: '<div style="margin-top: 6px; font-weight: 600; color: #38bdf8;"><i class="fa-solid fa-lightbulb"></i> Tip: Use specific names, dates, and evidence from your lesson notes to support your answer.</div>',
        model: t.model_answer || t.model || null,
        isKS3: true,
      });
    });
  }

  // Fallback: If no structured matches, take any questions from rawQuestions
  if (results.length === 0 && rawQuestions.length > 0) {
    rawQuestions.slice(0, 3).forEach((q, idx) => {
      const shortTariff = q.tariff ? q.tariff.split(':')[0].trim() : `Q${idx + 1}`;
      results.push({
        id: `q${idx + 1}`,
        pillLabel: shortTariff,
        badge: `Edexcel GCSE • ${q.tariff || 'Exam Question'}`,
        tariff: q.tariff || 'Exam Standard',
        prompt: q.question,
        stimulus: q.prompt || null,
        formulaTitle: 'Edexcel Marking Formula',
        formula:
          'State clear point, support with specific chronological evidence, and explain the historical significance.',
        tip: q.examiner_tip || 'Focus on specific facts, dates, and causal consequences.',
        model: q.model || (q.model_tiers && Object.values(q.model_tiers)[0]?.text) || null,
      });
    });
  }

  // If still empty and is a KS3 unit, synthesize authentic KS3 writing prompt
  if (results.length === 0 && isKS3Unit) {
    const topicTitle = item.topic || lesson?.title || 'this topic';
    results.push({
      id: 'task_1',
      pillLabel: 'Writing Clues',
      badge: 'Key Stage 3 • Analytical Writing',
      tariff: 'Writing Clues & Scaffolding',
      prompt: `Explain why the key developments occurred in ${topicTitle}.`,
      stimulus: null,
      formulaTitle: 'Writing Clues & Sentence Starters',
      formula: 'Use PEEL structure: Point -> Evidence from your lesson notes -> Explain how/why -> Link back to the question.',
      tip: '<div style="margin-top: 6px; font-weight: 600; color: #38bdf8;"><i class="fa-solid fa-lightbulb"></i> Tip: Review your lesson notes to select specific historical evidence for your answer.</div>',
      model: item.modelAnswer || 'Deploy precise historical vocabulary from the left-hand page to explain why this outcome happened.',
      isKS3: true,
    });
  }

  // If still empty (e.g. unmigrated lesson topic), synthesize authentic spec question
  if (results.length === 0 && !isIntroOrRoadmap) {
    const topicTitle = item.topic || lesson?.title || 'this topic';
    results.push({
      id: 'q1',
      pillLabel: 'Q1: Consequence [4m]',
      badge: 'Edexcel GCSE Paper 2 • Q1 Consequence',
      tariff: '4 Marks • 5 Mins',
      prompt: `Explain two consequences of the key developments in ${topicTitle}. [4 marks]`,
      stimulus: null,
      formulaTitle: 'Consequence PEE Formula',
      formula:
        '1 concise paragraph per consequence (Point + Evidence + Explanation). Show the immediate consequence and its direct historical impact.',
      tip: 'Focus on immediate cause-and-effect. Name specific treaties, casualties, or individuals.',
      model:
        'One consequence was an immediate shift in the regional balance of power, creating diplomatic friction between key actors.',
    });
    results.push({
      id: 'q2',
      pillLabel: 'Q2: Narrative [8m]',
      badge: 'Edexcel GCSE Paper 2 • Q2 Narrative Account',
      tariff: '8 Marks • 12 Mins',
      prompt: `Write a narrative account analysing the key events in ${topicTitle}. [8 marks]`,
      stimulus: null,
      formulaTitle: 'Chronological Narrative Formula',
      formula:
        '3 linked causal steps (Trigger -> Action -> Consequence). Write an analytical narrative showing chronological causation.',
      tip: 'Examiners reward explicit chronological sequencing and causal connectives bridging events.',
      model:
        'The initial trigger destabilised existing agreements, forcing diplomatic intervention which directly led to the final outcome.',
    });
  }

  return results;
}

/**
 * Render the 3 interactive pill panels (Exam Target, Hinge Check, Key Terms).
 */
function renderDrawerTools(modal, item) {
  if (!modal || !item) return;

  const hingeQuestion = modal.querySelector('#drawer-hinge-question');
  const modelBox = modal.querySelector('#drawer-model-box');
  const modelText = modal.querySelector('#drawer-model-text');
  const btnToggleModel = modal.querySelector('#drawer-btn-toggle-model');
  const vocabChipsContainer = modal.querySelector('#drawer-vocab-chips');
  const vocabDefBox = modal.querySelector('#drawer-vocab-def-box');
  const btnLaunchQuiz = modal.querySelector('#drawer-btn-launch-quiz');
  const btnLaunchLesson = modal.querySelector('#drawer-btn-launch-lesson');

  // Reset model box state
  if (modelBox) modelBox.style.display = 'none';
  if (btnToggleModel) {
    btnToggleModel.innerHTML =
      '<i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>Show Model Answer</span>';
  }
  if (vocabDefBox) {
    vocabDefBox.style.display = 'none';
    vocabDefBox.innerHTML = '';
  }

  // Look up lesson & unit in database
  const db = (typeof window !== 'undefined' && (window.state?.db || window.db)) || {};
  const unitObj = db[item.unit] ? db[item.unit].data || db[item.unit] : null;
  let lesson = null;
  let lessonIdx = -1;

  if (unitObj && Array.isArray(unitObj.lessons)) {
    if (item.lessonId) {
      lessonIdx = unitObj.lessons.findIndex((l) => l.id === item.lessonId);
      if (lessonIdx >= 0) lesson = unitObj.lessons[lessonIdx];
    }
    if (!lesson && typeof item.lessonIndex === 'number') {
      lessonIdx = item.lessonIndex;
      lesson = unitObj.lessons[lessonIdx];
    }
    if (!lesson && item.slug) {
      const cleanSlug = item.slug.toLowerCase();
      lessonIdx = unitObj.lessons.findIndex((l) => {
        if (!l.id) return false;
        return cleanSlug.includes(l.id.replace('lesson_', '')) || cleanSlug.includes(l.id);
      });
      if (lessonIdx >= 0) lesson = unitObj.lessons[lessonIdx];
    }
  }

  // 1. EXAM TARGET DATA (WITH CLICKABLE QUESTION TYPE SUB-PILLS)
  const isIntroOrRoadmap =
    !item ||
    item.type === 'unit_roadmap' ||
    item.type === 'unit_overview' ||
    item.type === 'roadmap' ||
    item.type === 'intro' ||
    item.lessonId === 'lesson_0' ||
    (item.slug &&
      (item.slug.includes('roadmap') ||
        item.slug.includes('course_overview') ||
        item.slug.includes('spec_roadmap'))) ||
    (item.topic &&
      (item.topic.toLowerCase().includes('specification architecture') ||
        item.topic.toLowerCase().includes("examiner's toolkit") ||
        item.topic.toLowerCase().includes('course roadmap') ||
        item.topic.toLowerCase().includes('course overview'))) ||
    (item.title &&
      (item.title.toLowerCase().includes('specification roadmap') ||
        item.title.toLowerCase().includes('master course overview')));

  const examQuestions = extractTopicExamQuestions(lesson, item.unit, item);

  const tabExam = modal.querySelector('#drawer-tab-exam');
  const tabHinge = modal.querySelector('#drawer-tab-hinge');
  const tabVocab = modal.querySelector('#drawer-tab-vocab');
  const panelExam = modal.querySelector('#drawer-panel-exam');
  const panelHinge = modal.querySelector('#drawer-panel-hinge');
  const panelVocab = modal.querySelector('#drawer-panel-vocab');
  const drawerExamHeader = modal.querySelector('#drawer-exam-header-title');

  if (isIntroOrRoadmap || examQuestions.length === 0) {
    if (tabExam) tabExam.style.display = 'none';
    if (panelExam) panelExam.style.display = 'none';
    if (drawerExamHeader) drawerExamHeader.innerHTML = 'Big Picture Enquiry &amp; Syllabus Overview';
    if (tabHinge) {
      tabHinge.click();
    }
  } else {
    if (tabExam) tabExam.style.display = 'flex';
    if (panelExam) panelExam.style.display = 'flex';
    if (tabExam) {
      tabExam.click();
    }
  }

  const subpillsContainer = modal.querySelector('#drawer-exam-subpills');
  const examBadge = modal.querySelector('#drawer-exam-badge');
  const examTariff = modal.querySelector('#drawer-exam-tariff');
  const examPrompt = modal.querySelector('#drawer-exam-prompt');
  const examStimulus = modal.querySelector('#drawer-exam-stimulus');
  const examFormulaTitle = modal.querySelector('#drawer-exam-formula-title');
  const examTip = modal.querySelector('#drawer-exam-tip');
  const btnToggleExamModel = modal.querySelector('#drawer-btn-toggle-exam-model');
  const examModelBox = modal.querySelector('#drawer-exam-model-box');
  const examModelText = modal.querySelector('#drawer-exam-model-text');
  const btnExamStation = modal.querySelector('#drawer-btn-exam-station');

  // Reset exam model box
  if (examModelBox) examModelBox.style.display = 'none';
  if (btnToggleExamModel) {
    btnToggleExamModel.innerHTML =
      '<i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>View Mark Scheme Model Answer</span>';
  }

  function displayExamQuestion(qObj) {
    if (!qObj) return;
    if (examBadge) examBadge.textContent = qObj.badge;
    if (examTariff) examTariff.textContent = qObj.tariff;
    if (examPrompt) examPrompt.innerHTML = qObj.prompt;

    const tabExam = modal.querySelector('#drawer-tab-exam');
    const labelExam = modal.querySelector('#drawer-subpills-label');
    const drawerExamHeader = modal.querySelector('#drawer-exam-header-title');

    if (qObj.isKS3) {
      if (tabExam) tabExam.innerHTML = '<i class="fa-solid fa-pen-nib" style="flex-shrink: 0;"></i> <span class="tab-label">Writing Clues</span>';
      if (labelExam) labelExam.textContent = 'Select Writing Task:';
      if (drawerExamHeader) drawerExamHeader.innerHTML = 'Enquiry Studio &amp; Writing Clues';
    } else {
      if (tabExam) tabExam.innerHTML = '<i class="fa-solid fa-pen-nib" style="flex-shrink: 0;"></i> <span class="tab-label">Exam Link</span>';
      if (labelExam) labelExam.textContent = 'Select Exam Question Type:';
      if (drawerExamHeader) drawerExamHeader.innerHTML = 'Exam Practice &amp; Retrieval Checks';
    }

    if (examStimulus) {
      if (qObj.stimulus) {
        examStimulus.style.display = 'block';
        examStimulus.innerHTML = qObj.stimulus.startsWith('<strong>') ? qObj.stimulus : `<strong>Stimulus guidance:</strong> ${qObj.stimulus}`;
      } else {
        examStimulus.style.display = 'none';
      }
    }

    if (examFormulaTitle) examFormulaTitle.textContent = qObj.formulaTitle || (qObj.isKS3 ? 'Writing Clues & Sentence Starters' : 'Examiner Formula');
    if (examTip) examTip.innerHTML = `${qObj.formula} ${qObj.tip}`;

    if (examModelText) {
      examModelText.innerHTML =
        qObj.model || (qObj.isKS3 ? 'Exemplar write-up will be displayed in the lesson tasks.' : 'Exemplar answer will be displayed in the Exam Station.');
    }

    // Toggle model button visibility
    if (btnToggleExamModel) {
      btnToggleExamModel.style.display = qObj.model ? 'flex' : 'none';
      const revealText = qObj.isKS3 ? 'Reveal Exemplar Historian Paragraph' : 'View Mark Scheme Model Answer';
      const hideText = qObj.isKS3 ? 'Hide Exemplar Paragraph' : 'Hide Model Answer';
      btnToggleExamModel.innerHTML = `<i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>${revealText}</span>`;
      btnToggleExamModel.onclick = () => {
        const isHidden = examModelBox.style.display === 'none';
        examModelBox.style.display = isHidden ? 'block' : 'none';
        btnToggleExamModel.innerHTML = isHidden
          ? `<i class="fa-solid fa-eye-slash" style="color: #94a3b8;"></i> <span>${hideText}</span>`
          : `<i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>${revealText}</span>`;
      };
    }

    if (btnExamStation) {
      btnExamStation.innerHTML = qObj.isKS3
        ? '<i class="fa-solid fa-pen-to-square"></i> Go to Workbook Tasks in Lesson'
        : '<i class="fa-solid fa-pen-to-square"></i> Practice in Exam Station';
      btnExamStation.onclick = () => {
        closeInfographicModal();
        if (lessonIdx >= 0 && typeof window.renderLessonByIndex === 'function') {
          // Render the lesson and scroll down directly to the official Exam Practice Station
          window.renderLessonByIndex(lessonIdx, true);
          setTimeout(() => {
            const targetCard =
              (qObj.id && document.getElementById(`exam-card-${qObj.id}`)) ||
              (qObj.id && document.getElementById(`task-${qObj.id}`)) ||
              document.querySelector('.lesson-task-card') ||
              document.querySelector('.gcse-exam-practice-station') ||
              document.querySelector('.exam-practice-card');
            if (targetCard) {
              targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
              targetCard.style.outline = '3px solid #38bdf8';
              targetCard.style.transition = 'outline 0.3s ease';
              setTimeout(() => {
                targetCard.style.outline = 'none';
              }, 2000);
            }
          }, 350);
        } else if (typeof window.switchView === 'function') {
          const db = (typeof window !== 'undefined' && window.unitDatabase) || {};
          const unitObj = db[item.unit] ? db[item.unit].data || db[item.unit] : null;
          if (unitObj && Array.isArray(unitObj.mock_exams) && unitObj.mock_exams.length > 0) {
            window.switchView('mock-exams', item.unit);
          } else {
            window.switchView('lessons', item.unit);
          }
        }
      };
    }
  }

  // Render sub-pills for picking between question types
  if (subpillsContainer) {
    subpillsContainer.innerHTML = '';
    examQuestions.forEach((q, idx) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'drawer-exam-subpill';
      const isActive = idx === 0;
      pill.style.cssText = `
        padding: 5px 10px;
        font-size: 0.74rem;
        font-weight: 700;
        border-radius: 6px;
        border: 1px solid ${isActive ? '#38bdf8' : '#334155'};
        background: ${isActive ? 'rgba(2, 132, 199, 0.4)' : '#1e293b'};
        color: ${isActive ? '#ffffff' : '#94a3b8'};
        cursor: pointer;
        transition: all 0.15s ease;
        white-space: normal;
        line-height: 1.25;
        text-align: center;
        max-width: 100%;
      `;
      pill.textContent = q.pillLabel;

      pill.onclick = () => {
        subpillsContainer.querySelectorAll('.drawer-exam-subpill').forEach((p) => {
          p.style.borderColor = '#334155';
          p.style.background = '#1e293b';
          p.style.color = '#94a3b8';
        });
        pill.style.borderColor = '#38bdf8';
        pill.style.background = 'rgba(2, 132, 199, 0.4)';
        pill.style.color = '#ffffff';

        // Reset model box when switching question types
        if (examModelBox) examModelBox.style.display = 'none';
        if (btnToggleExamModel) {
          btnToggleExamModel.innerHTML =
            '<i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>View Mark Scheme Model Answer</span>';
        }

        displayExamQuestion(q);
      };

      subpillsContainer.appendChild(pill);
    });

    // Display first question by default
    if (examQuestions.length > 0) {
      displayExamQuestion(examQuestions[0]);
    }
  }

  // 2. HINGE QUESTION & MODEL ANSWER DATA
  let questionText = item.hingeQuestion || item.hinge_question || '';
  let modelAnswerText = item.modelAnswer || item.model_answer || '';

  const ghostRegex = /\b(this source|the source|Source [A-Z]|the photograph|the cartoon|the extract|the author|in the source|according to the source)\b/i;

  // Fallback only if not provided on the manifest item
  if (!questionText || !modelAnswerText) {
    if (lesson && lesson.teacher_notes) {
      const sc = lesson.teacher_notes.source_context;
      const extractHinge = (text) => {
        if (typeof text !== 'string') return '';
        const match = text.match(/\*{0,2}Hinge Question:\*{0,2}\s*(.*)/i);
        const candidate = match && match[1] ? match[1].trim() : '';
        return ghostRegex.test(candidate) ? '' : candidate;
      };

      if (typeof sc === 'string') {
        questionText = extractHinge(sc);
      } else if (sc && typeof sc === 'object') {
        const values = Array.isArray(sc) ? sc : Object.values(sc);
        for (const val of values) {
          const found = extractHinge(val);
          if (found) {
            questionText = found;
            break;
          }
        }
      }

      if (
        !questionText &&
        Array.isArray(lesson.teacher_notes.objectives) &&
        lesson.teacher_notes.objectives.length > 0
      ) {
        for (const obj of lesson.teacher_notes.objectives) {
          if (obj && obj.question && !ghostRegex.test(obj.question)) {
            questionText = obj.question.trim();
            break;
          }
        }
      }
    }

    const candidateEnquiry =
      lesson && (lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || lesson.inquiry_question);
    if (!questionText && candidateEnquiry && !ghostRegex.test(candidateEnquiry)) {
      questionText = candidateEnquiry.trim();
    }

    if (!questionText) {
      questionText = `How did the turning points shown in this visual revision mat transform the trajectory of ${item.topic || 'the topic'}?`;
    }

    // Fallback model answer (ensures no ghost source references)
    if (!modelAnswerText) {
      if (lesson && Array.isArray(lesson.narrative_blocks)) {
        for (const b of lesson.narrative_blocks) {
          if (Array.isArray(b.sources)) {
            for (const s of b.sources) {
              if (s.model_answer && !ghostRegex.test(s.model_answer)) {
                modelAnswerText = s.model_answer.replace(/<[^>]+>/g, '').trim();
                break;
              }
            }
          }
          if (modelAnswerText) break;
        }
      }

      if (!modelAnswerText) {
        modelAnswerText =
          'A high-level response establishes that while immediate tactical or individual actions catalysed events, the decisive causal transformation stemmed from underlying ideological, institutional, and geopolitical dynamics.';
      }
    }
  }

  if (hingeQuestion) hingeQuestion.innerHTML = `"${questionText}"`;
  if (modelText) modelText.innerHTML = modelAnswerText;

  if (btnToggleModel && modelBox) {
    btnToggleModel.onclick = () => {
      const isHidden = modelBox.style.display === 'none';
      modelBox.style.display = isHidden ? 'block' : 'none';
      btnToggleModel.innerHTML = isHidden
        ? '<i class="fa-solid fa-eye-slash" style="color: #94a3b8;"></i> <span>Hide Model Answer</span>'
        : '<i class="fa-solid fa-eye" style="color: #38bdf8;"></i> <span>Show Model Answer</span>';
    };
  }

  // 3. KEY TERMS & QUICK LAUNCHERS DATA
  let vocabList = [];
  if (lesson && Array.isArray(lesson.flashcards) && lesson.flashcards.length > 0) {
    vocabList = lesson.flashcards.slice(0, 6);
  } else if (lesson && Array.isArray(lesson.glossary) && lesson.glossary.length > 0) {
    vocabList = lesson.glossary.slice(0, 6);
  } else if (Array.isArray(item.keyPoints)) {
    item.keyPoints.slice(0, 4).forEach((pt, i) => {
      const parts = pt.split(':');
      if (parts.length > 1) {
        vocabList.push({ term: parts[0].trim(), definition: parts.slice(1).join(':').trim() });
      } else {
        vocabList.push({ term: `Key Point ${i + 1}`, definition: pt });
      }
    });
  }

  if (vocabChipsContainer) {
    vocabChipsContainer.innerHTML = '';
    vocabList.forEach((v) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'hub-vocab-chip';
      chip.style.cssText = `
        padding: 4px 9px;
        background: #1e293b;
        color: #e2e8f0;
        border: 1px solid #334155;
        border-radius: 5px;
        font-size: 0.74rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      `;
      chip.textContent = v.term;
      chip.onclick = () => {
        vocabChipsContainer.querySelectorAll('.hub-vocab-chip').forEach((c) => {
          c.style.background = '#1e293b';
          c.style.color = '#e2e8f0';
          c.style.borderColor = '#334155';
        });
        chip.style.background = 'rgba(2, 132, 199, 0.3)';
        chip.style.color = '#38bdf8';
        chip.style.borderColor = '#38bdf8';
        if (vocabDefBox) {
          vocabDefBox.style.display = 'block';
          vocabDefBox.innerHTML = `<strong>${v.term}:</strong> ${v.definition}`;
        }
      };
      vocabChipsContainer.appendChild(chip);
    });
  }

  if (btnLaunchQuiz) {
    const lessonQuizArr = lesson ? lesson.quiz || lesson.quick_quiz || lesson.quiz_questions || [] : [];
    const resolvedQuizCount = lessonQuizArr.length || (item && String(item.unitId || '').startsWith('ks2') ? 15 : 20);
    btnLaunchQuiz.innerHTML = `<i class="fa-solid fa-bolt"></i> ${resolvedQuizCount}-Q Quiz`;
    btnLaunchQuiz.onclick = () => {
      closeInfographicModal();
      const targetId = lesson?.id || item.lessonId;
      if (targetId && typeof window.startQuiz === 'function') {
        window.startQuiz(targetId, true);
      } else if (typeof window.switchView === 'function') {
        window.switchView('quizzes');
      }
    };
  }

  if (btnLaunchLesson) {
    btnLaunchLesson.onclick = () => {
      closeInfographicModal();
      if (lessonIdx >= 0 && typeof window.renderLessonByIndex === 'function') {
        window.renderLessonByIndex(lessonIdx, true);
      } else if (typeof window.switchView === 'function') {
        window.switchView('lessons');
      }
    };
  }
}

/**
 * Open the infographic modal with a list of items or single item.
 */
export async function openInfographicModal(options) {
  ensureHostMessageBridgeBound();
  const modal = ensureModalElement();
  const manifest = await getInfographicsManifest();

  const wantPlaylist = Boolean(options && typeof options === 'object' && options.playlistMode);
  if (!wantPlaylist && playlistHostState.active) {
    stopHostPlaylistAudio();
    playlistHostState.active = false;
  }

  // Auto-shut drawer & blur bar on opening so infographic is 100% full screen
  if (typeof window.__hubUpdateDrawerStateUI === 'function') {
    window.__hubUpdateDrawerStateUI(false);
  } else {
    const drawer = modal.querySelector('#infographic-drawer');
    if (drawer) drawer.style.display = 'none';
    const floatingQuestionsBtn = modal.querySelector('#infographic-floating-questions-btn');
    if (floatingQuestionsBtn) floatingQuestionsBtn.style.display = 'none';
  }

  currentRequestedMode =
    options && typeof options === 'object'
      ? options.initialMode || options.mode || null
      : null;
  pendingInitialCinemaView =
    options && typeof options === 'object' && options.initialCinemaView
      ? options.initialCinemaView
      : null;

  if (typeof options === 'string' || (options && options.slug && !options.items)) {
    const slugStr = typeof options === 'string' ? options : options.slug;
    const all = Object.values(manifest).filter(Array.isArray).flat();
    const found = all.find((i) => i.slug === slugStr || i.image === slugStr || (Array.isArray(i.aliases) && i.aliases.includes(slugStr)));
    if (found) {
      let siblingItems = [];
      if (found.unit && found.lessonId) {
        siblingItems = await getLessonInfographics(found.unit, found.lessonId);
      }
      if (siblingItems && siblingItems.length > 1) {
        currentList = siblingItems;
        const matchIdx = siblingItems.findIndex((i) => i.slug === found.slug);
        currentIndex = matchIdx >= 0 ? matchIdx : 0;
        currentItem = currentList[currentIndex];
      } else {
        currentList = [found];
        currentIndex = 0;
        currentItem = found;
      }
    } else {
      console.warn('[Infographics] Item not found for slug:', slugStr);
      return;
    }
  } else if (Array.isArray(options)) {
    currentList = options;
    currentIndex = 0;
    currentItem = options[0];
  } else if (options && options.items) {
    currentList = options.items;
    currentIndex = options.startIndex || 0;
    currentItem = currentList[currentIndex];
  } else if (options && options.item) {
    currentList = [options.item];
    currentIndex = 0;
    currentItem = options.item;
  } else if (options && options.unitId && options.lessonId) {
    const lessonItems = await getLessonInfographics(options.unitId, options.lessonId);
    if (lessonItems.length > 0) {
      currentList = lessonItems;
      currentIndex = options.startIndex || 0;
      currentItem = currentList[currentIndex] || lessonItems[0];
    } else {
      console.warn('[Infographics] No items found for lesson:', options.lessonId);
      return;
    }
  }

  if (!currentItem) return;

  stopMobileCarouselAudio();
  const isNarrowViewport = isNarrowPortraitInfographicViewport();
  mobileCarouselState.userForcedFullSheet = Boolean(
    (options && typeof options === 'object' && options.forceFullSheet) ||
    (!isNarrowViewport && !(options && typeof options === 'object' && typeof options.initialCardIndex === 'number')),
  );
  mobileCarouselState.slideIdx =
    options && typeof options === 'object' && typeof options.initialCardIndex === 'number'
      ? Math.max(0, options.initialCardIndex)
      : 0;

  const isLegacyVisualStorySheet = Boolean(
    !currentItem.cinemaMode &&
    (currentItem.type === 'visual_story_sheet' ||
      String(currentItem.interactiveUrl || '').includes('_visual_story.html')),
  );
  if (
    isLegacyVisualStorySheet &&
    currentItem.unit &&
    !lookupLessonVisualStorySheet(currentItem)
  ) {
    await ensureUnitDataLoadedForStorySheet(currentItem.unit);
  }

  renderCurrentItem();
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

/**
 * Global helper to open lesson infographics.
 */
export async function openLessonInfographicModal(lessonIdOrIndex, unitId, options = {}) {
  const activeUnit =
    unitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    'cme_new';
  const targetLesson =
    lessonIdOrIndex ??
    (typeof window !== 'undefined' && (window.currentLessonId ?? window.currentLessonIndex)) ??
    0;
  const isKs2Active = activeUnit === 'ks2_ww2' || String(activeUnit).startsWith('ks2');

  // If worksheet mode is explicitly requested for KS2, route to worksheet modal
  if (isKs2Active && options.mode === 'worksheet') {
    if (typeof window !== 'undefined' && typeof window.openKs2WorksheetModal === 'function') {
      window.openKs2WorksheetModal(targetLesson);
      return;
    }
  }

  let items = await getLessonInfographics(activeUnit, targetLesson);
  if (!items || items.length === 0) {
    const manifest = await getInfographicsManifest();
    const unitList = manifest[activeUnit] || [];
    const targetStr = String(targetLesson).replace(/^lesson_/i, '');
    const matched = unitList.filter((item) => {
      const hasMedia =
        (item && item.image && String(item.image).trim().length > 0) ||
        (item && item.interactiveUrl && String(item.interactiveUrl).trim().length > 0);
      if (!hasMedia) return false;
      const itemLesson = String(item.lessonId || '').replace(/^lesson_/i, '');
      return itemLesson === targetStr;
    });
    if (matched.length > 0) {
      items = matched;
    }
  }

  if (Array.isArray(items) && !isKs2Active) {
    items = items.filter(
      (it) =>
        it &&
        ((it.image && String(it.image).trim().length > 0) ||
          (it.interactiveUrl && String(it.interactiveUrl).trim().length > 0)),
    );
  }

  if (items && items.length > 0) {
    const firstHasPoster = Boolean(items[0].image && String(items[0].image).trim().length > 0);
    openInfographicModal({
      items,
      startIndex: 0,
      ...options,
      initialMode: options.initialMode || (firstHasPoster ? 'poster' : 'interactive'),
    });
  }
}

/**
 * Open lesson infographic directly focused on a specific narrative step (0-indexed).
 */
export async function openLessonInfographicModalToStep(stepIndex, lessonIdOrIndex, unitId) {
  await openLessonInfographicModal(lessonIdOrIndex, unitId, {
    initialMode: 'interactive',
    initialCardIndex: stepIndex,
  });
  if (mobileCarouselState.active) {
    mobileCarouselState.slideIdx = Math.max(
      0,
      Math.min(stepIndex, Math.max(0, mobileCarouselState.slides.length - 1)),
    );
    renderMobileStoryCarouselSlide();
    return;
  }
  const sendStep = () => {
    try {
      const modal = document.getElementById('hub-infographic-modal');
      const iframe = modal?.querySelector('#infographic-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ action: 'setStep', step: stepIndex }, '*');
        if (typeof iframe.contentWindow.goToStep === 'function') {
          iframe.contentWindow.goToStep(stepIndex + 1);
        }
      }
    } catch (e) {}
  };
  setTimeout(sendStep, 60);
  setTimeout(sendStep, 250);
  setTimeout(sendStep, 600);
}

/**
 * Open lesson infographic directly focused on a specific part tab (e.g. Part 3: Writing Studio).
 */
export async function openLessonInfographicModalToPart(partNumber, lessonIdOrIndex, unitId) {
  await openLessonInfographicModal(lessonIdOrIndex, unitId, {
    initialMode: 'interactive',
    forceFullSheet: partNumber === 3,
  });
  const sendTab = () => {
    try {
      const modal = document.getElementById('hub-infographic-modal');
      const iframe = modal?.querySelector('#infographic-frame');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ action: 'switchTab', tab: partNumber }, '*');
        if (typeof iframe.contentWindow.switchPart === 'function') {
          iframe.contentWindow.switchPart(partNumber);
        }
      }
    } catch (e) {}
  };
  setTimeout(sendTab, 60);
  setTimeout(sendTab, 250);
  setTimeout(sendTab, 600);
}

/**
 * Close modal.
 */
export async function openHistoryStepPlaylist({ unitId, items = null, startIndex = 0, autoplay = true } = {}) {
  ensureHostMessageBridgeBound();
  const manifest = await getInfographicsManifest();
  let list = Array.isArray(items) && items.length > 0 ? items : [];
  if (!list.length && unitId && Array.isArray(manifest[unitId])) {
    list = manifest[unitId].filter((it) => it && it.type === 'visual_story_sheet' && it.interactiveUrl);
  }
  if (!list.length) return;

  const safeIdx = Math.max(0, Math.min(list.length - 1, Number(startIndex) || 0));
  playlistHostState.active = true;
  playlistHostState.unitId = unitId || list[safeIdx]?.unit || '';
  playlistHostState.autoplay = Boolean(autoplay);

  // Immediately load & play inside the user tap gesture so iOS Safari / Android Chrome stay unlocked
  loadAndPlayHostItem(list[safeIdx], Boolean(autoplay));

  await openInfographicModal({
    items: list,
    startIndex: safeIdx,
    initialMode: 'interactive',
    forceFullSheet: true,
    playlistMode: true,
  });
}

export function closeInfographicModal() {
  stopMobileCarouselAudio();
  stopHostPlaylistAudio();
  playlistHostState.active = false;
  mobileCarouselState.active = false;
  pendingInitialCinemaView = null;
  const modal = document.getElementById('hub-infographic-modal');
  if (modal) {
    try {
      const img = modal.querySelector('#infographic-image');
      if (img) img.removeAttribute('src');
      const iframe = modal.querySelector('#infographic-frame');
      if (iframe) {
        if (iframe.contentWindow && typeof iframe.contentWindow.stopAllAudio === 'function') {
          iframe.contentWindow.stopAllAudio();
        }
        iframe.src = 'about:blank';
        iframe.removeAttribute('data-loaded-src');
      }
    } catch (e) {}
    modal.style.display = 'none';
  }
  document.body.style.overflow = '';
}

// Bind to window for HTML inline access
if (typeof window !== 'undefined') {
  window.openInfographicModal = openInfographicModal;
  window.openHistoryStepPlaylist = openHistoryStepPlaylist;
  window.openLessonInfographicModal = openLessonInfographicModal;
  window.openLessonInfographicModalToStep = openLessonInfographicModalToStep;
  window.openLessonInfographicModalToPart = openLessonInfographicModalToPart;
  window.openWritingStudioFromTask = () => openLessonInfographicModalToPart(3);
  window.closeInfographicModal = closeInfographicModal;
  window.getLessonInfographics = getLessonInfographics;
  window.getLessonInfographicsSync = getLessonInfographicsSync;
  window.getLessonInfographicCount = getLessonInfographicCount;
  window.getInfographicsManifest = getInfographicsManifest;

  // Pre-load manifest eagerly in background so counts are synchronous
  getInfographicsManifest().then((m) => {
    window.__INFOGRAPHICS_MANIFEST__ = m;
  });
}

