/**
 * HistoryStep — Unified History Escape Rooms & Cinema Engine (v4 Gold Standard)
 *
 * Shared primitives across ALL Escape Rooms & Showcase Simulations:
 *  1. `renderEscapeBrandBarHTML` + `renderEscapeCoverSealHTML`
 *  2. `renderTaskDirectiveBannerHTML` — Crystal-clear "WHAT TO DO & WHY" pupil task instructions
 *  3. `renderArchivalLoupeFrameHTML` + `bindArchivalLoupeDelegation` — 2.4x Brass Magnifying Loupe
 *  4. `renderHistoricalCaseFileHTML` — Historically grounded Evidence Case File (zero random trinkets!)
 *  5. `renderAtmosphericCinemaHTML` + `createEscapeCinemaVoicePlayer` — Full-Bleed Voiced Cinema
 *  6. `renderWorkbookCodeCardHTML` — Official Homework Verification Phrase Card
 *  7. SEND / BDA (2023) Easy-Read & Line Focus Toolbar, Glossary Tooltips, Per-Source Read Aloud
 *  8. Emotionally Safe Soft Pacing Timer (`createSoftPacingTimer` + `renderSoftPacingClockHTML`)
 *  9. Non-Punitive 3-Tier NPC Hint Ladder (`createThreeTierHintController` + `renderThreeTierHintPanelHTML`)
 * 10. Anti-Brute-Force Diagnostic Cooldown (`createDiagnosticCooldown` + `renderDiagnosticCooldownHTML`)
 * 11. Mandatory 4-Step Automated Post-Escape Self-Debrief (`renderAutomatedSelfDebriefHTML` + `bindAutomatedSelfDebrief`)
 */

import './escape_room_brand.css';
import { resolveAudioUrl } from '../engine/assets.js';

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderEscapeBrandBarHTML({
  eraTag = 'HISTORY ESCAPE ROOM',
  seriesLabel = 'Official Escape Room',
  locksCracked = 0,
  totalLocks = 4,
  extraBadge = '',
  timerHTML = '',
  a11yControlsHTML = '',
} = {}) {
  const safeTotal = Math.max(1, Number(totalLocks) || 4);
  const safeCracked = Math.max(0, Math.min(safeTotal, Number(locksCracked) || 0));
  const allDone = safeCracked >= safeTotal;
  const pips = Array.from({ length: safeTotal }, (_, i) => {
    const unlocked = i < safeCracked;
    return `<span class="hh-er-lock-pip ${unlocked ? 'is-unlocked' : ''}" title="Lock ${i + 1}: ${unlocked ? 'Cracked' : 'Sealed'}"></span>`;
  }).join('');

  return `
    <div class="hh-er-brand-bar" role="banner" aria-label="HistoryStep Escape Room Brand Bar">
      <div class="hh-er-brand-left">
        <span class="hh-er-crest" aria-hidden="true"><i class="fa-solid fa-graduation-cap"></i></span>
        <div class="hh-er-wordmark-wrap">
          <span class="hh-er-hub-name">HistoryStep</span>
          <span class="hh-er-series-sub">${escapeHtml(seriesLabel)}</span>
        </div>
        <span class="hh-er-brand-divider" aria-hidden="true"></span>
        <span class="hh-er-era-pill"><i class="fa-solid fa-key" aria-hidden="true"></i> ${eraTag}</span>
      </div>
      <div class="hh-er-brand-right">
        ${a11yControlsHTML || ''}
        ${timerHTML || ''}
        ${extraBadge || ''}
        <div class="hh-er-lock-meter ${allDone ? 'is-complete' : ''}" aria-live="polite">
          <span>${allDone ? '🔓' : '🔒'} ${safeCracked}/${safeTotal} LOCKS</span>
          <span class="hh-er-lock-pips" aria-hidden="true">${pips}</span>
        </div>
      </div>
    </div>
  `;
}

export function renderEscapeCoverSealHTML(seriesLabel = 'HISTORYSTEP • OFFICIAL ESCAPE ROOM') {
  return `
    <div class="hh-er-cover-seal">
      <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
      <span>${seriesLabel}</span>
    </div>
  `;
}

export function renderTaskDirectiveBannerHTML({
  kicker = '🎯 YOUR ESCAPE TASK',
  whatToDo = '',
  whyItMatters = '',
  solved = false,
} = {}) {
  return `
    <div class="hh-er-task-banner ${solved ? 'is-solved' : ''}">
      <div class="hh-er-task-kicker">${solved ? '✅ LOCK COMPLETED' : kicker}</div>
      <div class="hh-er-task-what">${whatToDo}</div>
      ${whyItMatters ? `<div class="hh-er-task-why"><strong>Historical Context:</strong> ${whyItMatters}</div>` : ''}
    </div>
  `;
}

export function renderArchivalLoupeFrameHTML({
  loupeId = 'loupe-main',
  imgSrc,
  imgAlt,
  caption = '',
  clueX = 50,
  clueY = 50,
  clueButtonLabel = '🔍 Zoom Into Source Clue',
  clueFound = false,
  clueFoundLabel = '✓ Source Clue Verified',
  extraToolbarRightHTML = '',
} = {}) {
  return `
    <div class="hh-er-loupe-card" data-loupe-wrap="${loupeId}" data-clue-x="${clueX}" data-clue-y="${clueY}">
      <div class="hh-er-loupe-stage" data-loupe-stage="${loupeId}">
        <img src="${imgSrc}" alt="${imgAlt}" data-loupe-img="${loupeId}" />
        <button type="button"
                class="hh-er-loupe-target-pin ${clueFound ? 'is-found' : ''}"
                style="left:${clueX}%;top:${clueY}%;"
                data-loupe-spot="${loupeId}"
                aria-label="${clueButtonLabel}"
                title="${clueButtonLabel}">
          <i class="fa-solid ${clueFound ? 'fa-check' : 'fa-magnifying-glass'}"></i>
        </button>
        <div class="hh-er-loupe-lens" data-loupe-lens="${loupeId}" style="background-image:url('${imgSrc}');"></div>
      </div>
      <div class="hh-er-loupe-toolbar">
        <button type="button" class="hh-er-loupe-btn ${clueFound ? 'is-active' : ''}" data-loupe-spot="${loupeId}">
          ${clueFound ? clueFoundLabel : clueButtonLabel}
        </button>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <span style="font-size:0.69rem;color:#94a3b8;font-weight:700;">Hover/drag image to magnify 2.4×</span>
          ${extraToolbarRightHTML}
        </div>
      </div>
      ${caption ? `<div class="hh-er-cinema-caption">${caption}</div>` : ''}
    </div>
  `;
}

/**
 * Delegated pointer/click listener for `.hh-er-loupe-stage` & `[data-loupe-spot]`.
 * Call once on a persistent root shell; works seamlessly across re-renders!
 */
export function bindArchivalLoupeDelegation(rootEl, onSpotInspect = null) {
  if (!rootEl || rootEl.__hhLoupeBound) return;
  rootEl.__hhLoupeBound = true;

  const positionLensAtPct = (wrap, pctX, pctY) => {
    const stage = wrap.querySelector('[data-loupe-stage]');
    const lens = wrap.querySelector('[data-loupe-lens]');
    const img = wrap.querySelector('[data-loupe-img]');
    if (!stage || !lens || !img) return;
    const sRect = stage.getBoundingClientRect();
    if (!sRect.width || !sRect.height) return;
    const x = (pctX / 100) * sRect.width;
    const y = (pctY / 100) * sRect.height;
    const zoom = 2.4;
    let drawW = sRect.width;
    let drawH = sRect.height;
    let offX = 0;
    let offY = 0;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const natRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = sRect.width / sRect.height;
      if (natRatio > boxRatio) {
        drawW = sRect.width;
        drawH = sRect.width / natRatio;
        offY = (sRect.height - drawH) / 2;
      } else {
        drawH = sRect.height;
        drawW = sRect.height * natRatio;
        offX = (sRect.width - drawW) / 2;
      }
    }
    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;
    lens.style.backgroundSize = `${drawW * zoom}px ${drawH * zoom}px`;
    lens.style.backgroundPosition = `${-(x - offX) * zoom + 79}px ${-(y - offY) * zoom + 79}px`;
    stage.classList.add('is-zooming');
  };

  rootEl.addEventListener('pointermove', (e) => {
    const stage = e.target.closest('[data-loupe-stage]');
    if (!stage) return;
    const wrap = stage.closest('[data-loupe-wrap]');
    if (!wrap) return;
    const rect = stage.getBoundingClientRect();
    const pctX = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
    const pctY = Math.max(4, Math.min(96, ((e.clientY - rect.top) / rect.height) * 100));
    positionLensAtPct(wrap, pctX, pctY);
  });

  rootEl.addEventListener(
    'pointerleave',
    (e) => {
      const stage = e.target.closest?.('[data-loupe-stage]');
      if (stage && !stage.dataset.pinnedZoom) {
        stage.classList.remove('is-zooming');
      }
    },
    true,
  );

  rootEl.addEventListener('click', (e) => {
    const spotBtn = e.target.closest('[data-loupe-spot]');
    if (!spotBtn) return;
    const loupeId = spotBtn.getAttribute('data-loupe-spot');
    const wrap = rootEl.querySelector(`[data-loupe-wrap="${loupeId}"]`);
    if (wrap) {
      const cx = Number(wrap.getAttribute('data-clue-x')) || 50;
      const cy = Number(wrap.getAttribute('data-clue-y')) || 50;
      const stage = wrap.querySelector('[data-loupe-stage]');
      if (stage) {
        if (stage.dataset.pinnedZoom === '1') {
          delete stage.dataset.pinnedZoom;
          stage.classList.remove('is-zooming');
        } else {
          stage.dataset.pinnedZoom = '1';
          positionLensAtPct(wrap, cx, cy);
        }
      }
    }
    if (typeof onSpotInspect === 'function') {
      onSpotInspect(loupeId);
    }
  });
}

export function renderHistoricalCaseFileHTML({
  heading = '📂 HISTORICAL CASE FILE — EVIDENCE GATHERED ACROSS THIS ESCAPE ROOM',
  items = [],
} = {}) {
  const collectedCount = items.filter((it) => it.collected).length;
  return `
    <div class="hh-er-casefile-bar" aria-label="Historical Case File">
      <div class="hh-er-casefile-head">
        <span>${heading}</span>
        <span>${collectedCount} / ${items.length} Verified Primary Records</span>
      </div>
      <div class="hh-er-casefile-grid">
        ${items
          .map(
            (it) => `
          <div class="hh-er-casefile-slot ${it.collected ? 'is-collected' : ''}">
            <div class="hh-er-casefile-slot-title">
              ${it.collected ? `✅ ${it.title}` : `🔒 ${it.lockedLabel || 'Sealed Historical Record'}`}
            </div>
            <div class="hh-er-casefile-slot-sub">
              ${it.collected ? it.summary : it.lockedHint || 'Complete this chamber to unlock its historical record.'}
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderAtmosphericCinemaHTML({
  topLeftLabel = 'HISTORYSTEP • ARCHIVE CINEMA',
  topRightLabel = '🎙️ STUDIO VOICEOVER',
  slideIndex = 0,
  totalSlides = 1,
  vignetteTone = 'gold', // 'gold' | 'crimson' | 'emerald'
  imgSrc = '',
  imgAlt = '',
  caption = '',
  credit = '',
  heading = '',
  narrationHTML = '',
  actionsHTML = '',
  dotAttr = 'data-cinema-dot',
  bottomRightLabel = 'British Studio Narration • 100% Authentic Archival Plates',
  extraFooterHTML = '',
} = {}) {
  const vigCls =
    vignetteTone === 'crimson' ? 'is-crimson' : vignetteTone === 'emerald' ? 'is-emerald' : '';
  const camCls = `cam-${slideIndex % 4}`;
  return `
    <div class="hh-er-prologue-stage">
      <div class="hh-er-letterbox-bar">
        <span>${topLeftLabel}</span>
        <span>${topRightLabel}</span>
      </div>

      <div class="hh-er-cinema-canvas">
        <div class="hh-er-cinema-bg-blur" style="background-image:url('${imgSrc}')" aria-hidden="true"></div>
        <div class="hh-er-cinema-vignette ${vigCls}" aria-hidden="true"></div>
        <div class="hh-er-cinema-embers" aria-hidden="true"></div>

        <div class="hh-er-cinema-plate-box">
          <img src="${imgSrc}" alt="${imgAlt}" class="hh-er-cinema-img ${camCls}" />
          ${caption ? `<div class="hh-er-cinema-caption">${caption}</div>` : ''}
        </div>

        <div class="hh-er-cinema-copy">
          ${credit ? `<div class="hh-er-cinema-credit">${credit}</div>` : ''}
          <h2 class="hh-er-cinema-heading">${heading}</h2>
          <div class="hh-er-cinema-narration">${narrationHTML}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;">
            ${actionsHTML}
          </div>
        </div>
      </div>

      <div class="hh-er-letterbox-bar is-bottom">
        <div class="hh-er-cinema-dots">
          ${Array.from(
            { length: totalSlides },
            (_, i) =>
              `<button type="button" class="hh-er-cinema-dot ${i === slideIndex ? 'is-active' : ''}" ${dotAttr}="${i}" aria-label="Cinema Scene ${i + 1}"></button>`,
          ).join('')}
        </div>
        <span style="color:#94a3b8;font-size:0.68rem;">${bottomRightLabel}</span>
      </div>
      ${extraFooterHTML}
    </div>
  `;
}

export function renderWorkbookCodeCardHTML({
  slotLabel = 'OFFICIAL ESCAPE VERIFICATION PHRASE',
  phrase = '',
  instruction = 'Record this unlocked historical verdict in your planner, exercise book, or class assignment to verify completion!',
} = {}) {
  return `
    <div class="hh-er-workbook-code-card" aria-label="Homework Verification Phrase">
      <div class="hh-er-workbook-code-kicker">✍️ HOMEWORK VERIFICATION CODE • ${slotLabel}</div>
      <div class="hh-er-workbook-code-phrase">“${phrase}”</div>
      <div class="hh-er-workbook-code-note">${instruction}</div>
    </div>
  `;
}

const activeCinemaVoicePlayers = new Set();
let cinemaDisconnectObserver = null;

function ensureCinemaDisconnectWatcher() {
  if (cinemaDisconnectObserver || typeof MutationObserver === 'undefined' || typeof document === 'undefined') {
    return;
  }
  const root = document.body || document.documentElement;
  if (!root) return;
  cinemaDisconnectObserver = new MutationObserver(() => {
    activeCinemaVoicePlayers.forEach((entry) => {
      if (entry.isDisconnected()) {
        entry.stop();
      }
    });
    if ([...activeCinemaVoicePlayers].every((entry) => !entry.isPlaying())) {
      cinemaDisconnectObserver?.disconnect();
      cinemaDisconnectObserver = null;
    }
  });
  cinemaDisconnectObserver.observe(root, { childList: true, subtree: true });
}

export function stopAllEscapeCinemaVoices() {
  activeCinemaVoicePlayers.forEach((entry) => {
    try {
      entry.stop();
    } catch (_) {}
  });
  stopEscapeReadAloud();
}

if (typeof window !== 'undefined') {
  window.__hhStopAllEscapeCinemaVoices = stopAllEscapeCinemaVoices;
}

/**
 * Shared Studio Cinema Voiceover Player (`/audio/labs/escape_cinema/<clipId>.mp3`)
 * Used across Domesday 1086, WW2 Home Front, Must Farm, Vindolanda, Tomb KV62, Weimar & Quacks!
 * Tracks active instances in a Set and auto-stops on host DOM disconnect or new playback.
 */
export function createEscapeCinemaVoicePlayer(initialHostEl = null) {
  let activeEl = null;
  let lastClipId = '';
  let lastOnEnded = null;
  let muted = false;
  let boundHostEl = initialHostEl || null;
  let autoDetectedHostEl = null;

  const emitVoiceState = (playing) => {
    if (typeof window === 'undefined') return;
    try {
      window.dispatchEvent(new CustomEvent('hh-escape-voice-state', { detail: { playing: Boolean(playing) } }));
    } catch (_) {}
  };

  const stop = () => {
    const hadActive = Boolean(activeEl);
    if (activeEl) {
      try {
        activeEl.onended = null;
        activeEl.onerror = null;
        activeEl.pause();
        activeEl.currentTime = 0;
        activeEl.removeAttribute('src');
      } catch (_) {}
      activeEl = null;
    }
    autoDetectedHostEl = null;
    if (hadActive) emitVoiceState(false);
  };

  const entry = {
    stop,
    isPlaying: () => Boolean(activeEl && !activeEl.paused),
    isDisconnected: () => {
      const host = boundHostEl || autoDetectedHostEl;
      return Boolean(host && !host.isConnected);
    },
  };
  activeCinemaVoicePlayers.add(entry);

  const bindHost = (el) => {
    boundHostEl = el || null;
  };

  const play = (clipId, onEndedOrOpts = null) => {
    // Stop all other cinema voice players so clips never overlap across views/instances
    activeCinemaVoicePlayers.forEach((other) => {
      if (other !== entry) {
        try {
          other.stop();
        } catch (_) {}
      }
    });
    stop();
    if (!clipId) return;
    const endCb =
      typeof onEndedOrOpts === 'function'
        ? onEndedOrOpts
        : typeof onEndedOrOpts?.onEnded === 'function'
          ? onEndedOrOpts.onEnded
          : null;
    const errCb = typeof onEndedOrOpts?.onError === 'function' ? onEndedOrOpts.onError : null;
    lastClipId = clipId;
    lastOnEnded = onEndedOrOpts;
    if (muted || typeof Audio === 'undefined') return;
    if (boundHostEl && !boundHostEl.isConnected) return;

    if (!boundHostEl && typeof document !== 'undefined') {
      autoDetectedHostEl = document.querySelector('#arcade-active-stage, #hh-classroom-lab-modal');
    }

    const el = new Audio(resolveAudioUrl(`/audio/labs/escape_cinema/${clipId}.mp3`));
    el.volume = 0.96;
    el.onended = () => {
      if (activeEl === el) {
        activeEl = null;
        emitVoiceState(false);
        if (endCb) endCb();
      }
    };
    el.onerror = () => {
      if (activeEl === el) {
        activeEl = null;
        emitVoiceState(false);
        if (errCb) errCb();
        else if (endCb) endCb();
      }
    };
    activeEl = el;
    ensureCinemaDisconnectWatcher();
    emitVoiceState(true);
    el.play().catch(() => {
      if (activeEl === el) {
        activeEl = null;
        emitVoiceState(false);
        if (errCb) errCb();
      }
    });
  };

  const replay = () => {
    if (lastClipId) play(lastClipId, lastOnEnded);
  };

  const setMuted = (flag) => {
    muted = Boolean(flag);
    if (muted) stop();
  };

  const destroy = () => {
    stop();
    activeCinemaVoicePlayers.delete(entry);
  };

  return { play, replay, stop, setMuted, bindHost, destroy };
}

/* ==========================================================================
   7. SEND / BDA (2023) ACCESSIBILITY, GLOSSARY TOOLTIPS & READ ALOUD
   ========================================================================== */
const A11Y_STORAGE_KEYS = {
  bda: 'hh_er_bda_mode',
  lineFocus: 'hh_er_line_focus',
  hideTimer: 'hh_er_hide_timer',
};

function readStorageFlag(key, fallback = false) {
  try {
    if (typeof sessionStorage === 'undefined') return fallback;
    const raw = sessionStorage.getItem(key);
    if (raw === '1') return true;
    if (raw === '0') return false;
  } catch (_) {}
  return fallback;
}

function writeStorageFlag(key, value) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(key, value ? '1' : '0');
    }
  } catch (_) {}
}

let activeReadAloudAudio = null;
let activeReadAloudBtn = null;

export function stopEscapeReadAloud() {
  const hadActive = Boolean(activeReadAloudAudio);
  if (activeReadAloudAudio) {
    try {
      activeReadAloudAudio.onended = null;
      activeReadAloudAudio.onerror = null;
      activeReadAloudAudio.pause();
      activeReadAloudAudio.currentTime = 0;
      activeReadAloudAudio.removeAttribute('src');
    } catch (_) {}
    activeReadAloudAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  if (activeReadAloudBtn) {
    activeReadAloudBtn.classList.remove('is-speaking');
    activeReadAloudBtn.setAttribute('aria-pressed', 'false');
    activeReadAloudBtn = null;
  }
  if (hadActive && typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('hh-escape-voice-state', { detail: { playing: false } }));
    } catch (_) {}
  }
}

export function speakEscapeSourceText(_text = '', { audioUrl = '', btnEl = null } = {}) {
  if (typeof window === 'undefined') return;
  const wasSameBtn = Boolean(btnEl && activeReadAloudBtn === btnEl);
  stopEscapeReadAloud();
  if (wasSameBtn) return;

  if (!String(audioUrl || '').trim() || typeof Audio === 'undefined') return;

  if (btnEl) {
    activeReadAloudBtn = btnEl;
    btnEl.classList.add('is-speaking');
    btnEl.setAttribute('aria-pressed', 'true');
  }

  const audio = new Audio(resolveAudioUrl(audioUrl));
  audio.volume = 0.96;
  audio.onended = () => {
    if (activeReadAloudAudio === audio) stopEscapeReadAloud();
  };
  audio.onerror = () => {
    if (activeReadAloudAudio === audio) stopEscapeReadAloud();
  };
  activeReadAloudAudio = audio;
  try {
    window.dispatchEvent(new CustomEvent('hh-escape-voice-state', { detail: { playing: true } }));
  } catch (_) {}
  audio.play().catch(() => {
    if (activeReadAloudAudio === audio) stopEscapeReadAloud();
  });
}

export function renderSourceReadAloudButtonHTML({
  targetSelector = '',
  text = '',
  audioUrl = '',
  label = 'Read Aloud',
} = {}) {
  if (!String(audioUrl || '').trim()) return '';
  return `
    <button type="button"
            class="hh-er-read-aloud-btn"
            data-hh-read-aloud="1"
            data-target-selector="${escapeHtml(targetSelector)}"
            data-read-text="${escapeHtml(text)}"
            data-audio-url="${escapeHtml(audioUrl)}"
            aria-pressed="false"
            title="Listen to this primary source read aloud">
      <i class="fa-solid fa-volume-high" aria-hidden="true"></i>
      <span>${escapeHtml(label)}</span>
    </button>
  `;
}

export function renderGlossaryTermHTML(term, definition) {
  const safeTerm = escapeHtml(term);
  const safeDef = escapeHtml(definition);
  return `<span class="hh-er-glossary-wrap"><button type="button" class="hh-er-glossary-term" data-hh-glossary="1" aria-expanded="false">${safeTerm}</button><span class="hh-er-glossary-pop" role="tooltip"><strong>${safeTerm}:</strong> ${safeDef}</span></span>`;
}

export function renderEscapeA11yToolbarHTML({
  bdaMode = undefined,
  lineFocus = undefined,
  timerHidden = undefined,
  showTimerToggle = true,
} = {}) {
  const bdaActive = bdaMode === undefined ? readStorageFlag(A11Y_STORAGE_KEYS.bda, false) : Boolean(bdaMode);
  const focusActive =
    lineFocus === undefined ? readStorageFlag(A11Y_STORAGE_KEYS.lineFocus, false) : Boolean(lineFocus);
  const timerActive =
    timerHidden === undefined ? readStorageFlag(A11Y_STORAGE_KEYS.hideTimer, false) : Boolean(timerHidden);
  return `
    <div class="hh-er-a11y-bar" role="toolbar" aria-label="Reading and Focus Options">
      <button type="button"
              class="hh-er-a11y-btn ${bdaActive ? 'is-active' : ''}"
              data-hh-a11y="bda"
              aria-pressed="${bdaActive}"
              title="Switch to BDA-compliant Easy Read cream background and clear sans-serif text">
        <i class="fa-solid fa-book-open-reader" aria-hidden="true"></i>
        <span>Easy Read</span>
      </button>
      <button type="button"
              class="hh-er-a11y-btn ${focusActive ? 'is-active' : ''}"
              data-hh-a11y="line-focus"
              aria-pressed="${focusActive}"
              title="Highlight the active reading block to reduce screen distraction">
        <i class="fa-solid fa-align-left" aria-hidden="true"></i>
        <span>Line Focus</span>
      </button>
      ${
        showTimerToggle
          ? `<button type="button"
                     class="hh-er-a11y-btn ${timerActive ? 'is-active' : ''}"
                     data-hh-a11y="timer"
                     aria-pressed="${timerActive}"
                     title="Hide clock pressure and grant extra investigation time">
               <i class="fa-solid fa-clock" aria-hidden="true"></i>
               <span>${timerActive ? 'Extra Time On' : 'Hide Timer / Extra Time'}</span>
             </button>`
          : ''
      }
    </div>
  `;
}

export function bindEscapeA11yDelegation(
  rootEl,
  { onToggleBda = null, onToggleLineFocus = null, onToggleTimer = null, onToggleExtraTime = null } = {},
) {
  if (!rootEl) return;

  const syncButtons = (type, active) => {
    rootEl.querySelectorAll(`[data-hh-a11y="${type}"]`).forEach((btn) => {
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (type === 'timer') {
        const span = btn.querySelector('span');
        if (span) span.textContent = active ? 'Extra Time On' : 'Hide Timer / Extra Time';
      }
    });
  };

  const applyFromStorage = () => {
    const storedBda = readStorageFlag(A11Y_STORAGE_KEYS.bda, false);
    const storedFocus = readStorageFlag(A11Y_STORAGE_KEYS.lineFocus, false);
    const storedHideTimer = readStorageFlag(A11Y_STORAGE_KEYS.hideTimer, false);
    rootEl.classList.toggle('hh-er-bda-mode', storedBda);
    rootEl.classList.toggle('hh-er-line-focus', storedFocus);
    syncButtons('bda', storedBda);
    syncButtons('line-focus', storedFocus);
    syncButtons('timer', storedHideTimer);
  };

  applyFromStorage();

  if (rootEl.__hhA11yBound) return;
  rootEl.__hhA11yBound = true;

  const closeGlossaries = (exceptWrap = null) => {
    rootEl.querySelectorAll('.hh-er-glossary-wrap.is-open').forEach((wrap) => {
      if (wrap !== exceptWrap) {
        wrap.classList.remove('is-open');
        const btn = wrap.querySelector('[data-hh-glossary]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  };

  rootEl.addEventListener('click', (e) => {
    const a11yBtn = e.target.closest('[data-hh-a11y]');
    if (a11yBtn) {
      const mode = a11yBtn.getAttribute('data-hh-a11y');
      if (mode === 'bda') {
        const next = !rootEl.classList.contains('hh-er-bda-mode');
        rootEl.classList.toggle('hh-er-bda-mode', next);
        writeStorageFlag(A11Y_STORAGE_KEYS.bda, next);
        syncButtons('bda', next);
        if (typeof onToggleBda === 'function') onToggleBda(next);
      } else if (mode === 'line-focus') {
        const next = !rootEl.classList.contains('hh-er-line-focus');
        rootEl.classList.toggle('hh-er-line-focus', next);
        writeStorageFlag(A11Y_STORAGE_KEYS.lineFocus, next);
        syncButtons('line-focus', next);
        if (typeof onToggleLineFocus === 'function') onToggleLineFocus(next);
      } else if (mode === 'timer') {
        const next = a11yBtn.getAttribute('aria-pressed') !== 'true';
        writeStorageFlag(A11Y_STORAGE_KEYS.hideTimer, next);
        syncButtons('timer', next);
        if (typeof onToggleTimer === 'function') onToggleTimer(next);
      }
      return;
    }

    const extraBtn = e.target.closest('[data-hh-timer-extra]');
    if (extraBtn) {
      if (typeof onToggleExtraTime === 'function') {
        onToggleExtraTime();
      }
      return;
    }

    const glossaryBtn = e.target.closest('[data-hh-glossary]');
    if (glossaryBtn) {
      const wrap = glossaryBtn.closest('.hh-er-glossary-wrap');
      if (wrap) {
        const willOpen = !wrap.classList.contains('is-open');
        closeGlossaries(wrap);
        if (willOpen) {
          const rect = wrap.getBoundingClientRect();
          wrap.classList.toggle('is-align-right', rect.left + 310 > window.innerWidth - 12);
        }
        wrap.classList.toggle('is-open', willOpen);
        glossaryBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      }
      return;
    }

    if (!e.target.closest('.hh-er-glossary-wrap')) {
      closeGlossaries();
    }

    const readBtn = e.target.closest('[data-hh-read-aloud]');
    if (readBtn) {
      const audioUrl = readBtn.getAttribute('data-audio-url') || '';
      const selector = readBtn.getAttribute('data-target-selector') || '';
      let text = readBtn.getAttribute('data-read-text') || '';
      if (!text && selector) {
        const targetEl = rootEl.querySelector(selector);
        if (targetEl) text = targetEl.textContent || '';
      }
      speakEscapeSourceText(text, { audioUrl, btnEl: readBtn });
    }
  });

  rootEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeGlossaries();
    }
  });
}

/* ==========================================================================
   8. EMOTIONALLY SAFE SOFT PACING TIMER
   ========================================================================== */
function formatClockMMSS(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function createSoftPacingTimer({
  targetMinutes = 20,
  mode = 'countup',
  startHidden = false,
  extraTime = false,
  onTick = null,
  onTargetReached = null,
} = {}) {
  const targetSec = Math.max(60, Math.round((Number(targetMinutes) || 20) * 60));
  let elapsedSec = 0;
  const storedHideTimer = readStorageFlag(A11Y_STORAGE_KEYS.hideTimer, false);
  let hidden = Boolean(startHidden || storedHideTimer);
  let hasExtraTime = Boolean(extraTime || storedHideTimer);
  let targetReachedFired = false;
  let intervalId = null;

  const getSnapshot = () => {
    const targetReached = elapsedSec >= targetSec;
    const remainingSec = Math.max(0, targetSec - elapsedSec);
    const displaySec = mode === 'target' ? remainingSec : elapsedSec;
    const formatted = formatClockMMSS(displaySec);
    const targetMins = Math.round(targetSec / 60);
    const label = hidden
      ? 'Timer Hidden • Extra Time'
      : hasExtraTime
        ? `Elapsed ${formatClockMMSS(elapsedSec)} • Extra Time`
        : mode === 'target'
          ? `Target Window ${formatted}`
          : `Elapsed ${formatted} • Target ${targetMins}m`;
    return {
      elapsedSec,
      targetSec,
      hidden,
      extraTime: hasExtraTime,
      targetReached,
      mode,
      formatted,
      label,
    };
  };

  const start = () => {
    if (intervalId !== null) return;
    intervalId = setInterval(() => {
      elapsedSec += 1;
      const snap = getSnapshot();
      if (snap.targetReached && !hasExtraTime && !targetReachedFired) {
        targetReachedFired = true;
        if (typeof onTargetReached === 'function') onTargetReached(snap);
      }
      if (typeof onTick === 'function') onTick(snap);
    }, 1000);
  };

  const pause = () => {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const reset = () => {
    elapsedSec = 0;
    targetReachedFired = false;
    if (typeof onTick === 'function') onTick(getSnapshot());
  };

  const setHidden = (flag) => {
    hidden = Boolean(flag);
    hasExtraTime = hidden;
    writeStorageFlag(A11Y_STORAGE_KEYS.hideTimer, hidden);
    if (typeof onTick === 'function') onTick(getSnapshot());
  };

  const toggleHidden = () => {
    setHidden(!hidden);
    return hidden;
  };

  const setExtraTime = (flag) => {
    hasExtraTime = Boolean(flag);
    if (typeof onTick === 'function') onTick(getSnapshot());
  };

  const toggleExtraTime = () => {
    setExtraTime(!hasExtraTime);
    return hasExtraTime;
  };

  const destroy = () => {
    pause();
  };

  return {
    start,
    pause,
    reset,
    setHidden,
    toggleHidden,
    setExtraTime,
    toggleExtraTime,
    getSnapshot,
    destroy,
  };
}

export function renderSoftPacingClockHTML(snapshot = {}, { allowExtraTimeToggle = true } = {}) {
  const label = snapshot.label || 'Target 20m';
  const extraOn = Boolean(snapshot.extraTime || snapshot.hidden);
  return `
    <div class="hh-er-soft-clock ${extraOn ? 'is-extra-time' : ''}" aria-live="off">
      <i class="fa-regular fa-clock" aria-hidden="true"></i>
      <span>${escapeHtml(label)}</span>
      ${
        allowExtraTimeToggle
          ? `<button type="button"
                     class="hh-er-soft-clock-btn ${extraOn ? 'is-active' : ''}"
                     data-hh-timer-extra="1"
                     aria-pressed="${extraOn}"
                     title="Grant extra investigation time without timer pressure">
               ${extraOn ? 'Extra Time Active' : '+ Extra Time'}
             </button>`
          : ''
      }
    </div>
  `;
}

/* ==========================================================================
   9. NON-PUNITIVE 3-TIER NPC HINT LADDER
   ========================================================================== */
export function createThreeTierHintController({
  stages = {},
  waitGateSeconds = 45,
  onUpdate = null,
} = {}) {
  const gateSec = Math.max(10, Number(waitGateSeconds) || 45);
  const store = {};

  const ensureStage = (stageId, label = '') => {
    if (!store[stageId]) {
      const cfg = stages[stageId] || {};
      store[stageId] = {
        stageId,
        label: label || cfg.label || stageId,
        startedAt: 0,
        lastRevealAt: 0,
        wrongAttempts: 0,
        revealedTier: 0,
        completed: false,
        completionMode: 'independent',
        misconceptions: [],
      };
    }
    return store[stageId];
  };

  Object.keys(stages || {}).forEach((id) => ensureStage(id));

  const computeStageState = (stageId, now = Date.now()) => {
    const rec = ensureStage(stageId);
    if (!rec.startedAt) rec.startedAt = now;
    const elapsedStart = Math.floor((now - rec.startedAt) / 1000);
    const elapsedSinceReveal = rec.lastRevealAt ? Math.floor((now - rec.lastRevealAt) / 1000) : elapsedStart;
    const nextTier = rec.revealedTier < 3 ? rec.revealedTier + 1 : null;

    let canRevealNext = false;
    let waitRemainingSec = 0;
    if (nextTier === 1) {
      const unlockedByErr = rec.wrongAttempts >= 1;
      const unlockedByTime = elapsedStart >= gateSec;
      canRevealNext = unlockedByErr || unlockedByTime;
      waitRemainingSec = canRevealNext ? 0 : Math.max(0, gateSec - elapsedStart);
    } else if (nextTier === 2) {
      const unlockedByErr = rec.wrongAttempts >= 2;
      const unlockedByTime = elapsedSinceReveal >= gateSec;
      canRevealNext = unlockedByErr || unlockedByTime;
      waitRemainingSec = canRevealNext ? 0 : Math.max(0, gateSec - elapsedSinceReveal);
    } else if (nextTier === 3) {
      const unlockedByErr = rec.wrongAttempts >= 3;
      const unlockedByTime = elapsedSinceReveal >= gateSec;
      canRevealNext = unlockedByErr || unlockedByTime;
      waitRemainingSec = canRevealNext ? 0 : Math.max(0, gateSec - elapsedSinceReveal);
    }

    return {
      ...rec,
      misconceptions: [...rec.misconceptions],
      nextTier,
      canRevealNext,
      waitRemainingSec,
      waitGateSeconds: gateSec,
    };
  };

  const enterStage = (stageId, label = '') => {
    const rec = ensureStage(stageId, label);
    if (!rec.startedAt) rec.startedAt = Date.now();
    const state = computeStageState(stageId);
    if (typeof onUpdate === 'function') onUpdate(state);
    return state;
  };

  const recordWrongAttempt = (stageId, misconception = '') => {
    const rec = ensureStage(stageId);
    if (!rec.startedAt) rec.startedAt = Date.now();
    rec.wrongAttempts += 1;
    const clean = String(misconception || '').trim();
    if (clean && !rec.misconceptions.includes(clean)) {
      rec.misconceptions.push(clean);
    }
    const state = computeStageState(stageId);
    if (typeof onUpdate === 'function') onUpdate(state);
    return state;
  };

  const revealNextTier = (stageId) => {
    const state = computeStageState(stageId);
    if (!state.nextTier || !state.canRevealNext) return state;
    const rec = ensureStage(stageId);
    rec.revealedTier = state.nextTier;
    rec.lastRevealAt = Date.now();
    const nextState = computeStageState(stageId);
    if (typeof onUpdate === 'function') onUpdate(nextState);
    return nextState;
  };

  const markSolved = (stageId) => {
    const rec = ensureStage(stageId);
    rec.completed = true;
    rec.completionMode =
      rec.revealedTier === 0
        ? rec.wrongAttempts > 0
          ? 'self_corrected'
          : 'independent'
        : rec.revealedTier === 1
          ? 'nudge'
          : rec.revealedTier === 2
            ? 'modelled'
            : 'guided';
    const state = computeStageState(stageId);
    if (typeof onUpdate === 'function') onUpdate(state);
    return state;
  };

  const getTelemetrySummary = () => {
    const stageList = Object.values(store).map((rec) => computeStageState(rec.stageId));
    const firstTryStages = stageList
      .filter((s) => s.completed && s.completionMode === 'independent')
      .map((s) => s.label);
    const selfCorrectedStages = stageList
      .filter((s) => s.completed && s.completionMode === 'self_corrected')
      .map((s) => s.label);
    const nudgeStages = stageList
      .filter((s) => s.completed && s.completionMode === 'nudge')
      .map((s) => s.label);
    const independentCount = firstTryStages.length;
    const selfCorrectedCount = selfCorrectedStages.length;
    const nudgeCount = nudgeStages.length;
    const modelledCount = stageList.filter((s) => s.completed && s.completionMode === 'modelled').length;
    const guidedCount = stageList.filter((s) => s.completed && s.completionMode === 'guided').length;
    const scaffoldedCount = nudgeCount + modelledCount + guidedCount;
    const strengths = [...firstTryStages, ...selfCorrectedStages, ...nudgeStages];
    const misconceptions = stageList
      .filter((s) => Array.isArray(s.misconceptions) && s.misconceptions.length > 0)
      .map((s) => {
        const msg = String(s.misconceptions[0] || '').trim();
        const label = String(s.label || s.stageId || '').trim();
        if (!label) return msg;
        return msg.toLowerCase().startsWith(label.toLowerCase()) ? msg : `${label}: ${msg}`;
      })
      .filter(Boolean);
    return {
      stages: stageList,
      totalStages: stageList.length,
      independentCount,
      selfCorrectedCount,
      nudgeCount,
      modelledCount,
      guidedCount,
      scaffoldedCount,
      firstTryStages,
      selfCorrectedStages,
      nudgeStages,
      strengths,
      misconceptions,
      topMisconception: misconceptions[0] || '',
    };
  };

  const reset = () => {
    Object.keys(store).forEach((id) => {
      store[id].startedAt = 0;
      store[id].lastRevealAt = 0;
      store[id].wrongAttempts = 0;
      store[id].revealedTier = 0;
      store[id].completed = false;
      store[id].completionMode = 'independent';
      store[id].misconceptions = [];
    });
  };

  const restoreStage = (stageId, snap = {}) => {
    const rec = ensureStage(stageId, snap.label || '');
    rec.startedAt = Number(snap.startedAt) || Date.now();
    rec.lastRevealAt = Number(snap.lastRevealAt) || 0;
    rec.wrongAttempts = Math.max(0, Number(snap.wrongAttempts) || 0);
    rec.revealedTier = Math.max(0, Math.min(3, Number(snap.revealedTier) || 0));
    rec.completed = Boolean(snap.completed);
    rec.completionMode = snap.completionMode || 'independent';
    rec.misconceptions = Array.isArray(snap.misconceptions) ? [...snap.misconceptions] : [];
  };

  return {
    enterStage,
    recordWrongAttempt,
    getStageState: (stageId) => computeStageState(stageId),
    revealNextTier,
    markSolved,
    getTelemetrySummary,
    restoreStage,
    reset,
  };
}

export function renderThreeTierHintPanelHTML({
  stageId,
  npcName = 'Senior Archivist',
  npcRole = 'Archive Guide',
  stageState = {},
  tiers = {},
  guidedActionLabel = 'Confirm Guided Link & Unlock Stage',
  guidedBypassAttr = 'data-hh-guided-unlock',
} = {}) {
  const revealedTier = Number(stageState.revealedTier) || 0;
  const nextTier = stageState.nextTier || null;
  const canReveal = Boolean(stageState.canRevealNext);
  const waitSec = Number(stageState.waitRemainingSec) || 0;

  const tierEntries = [
    { num: 1, title: 'Tier 1 • Heuristic Nudge', text: tiers.tier1 || '' },
    { num: 2, title: 'Tier 2 • Worked Micro-Example', text: tiers.tier2 || '' },
    { num: 3, title: 'Tier 3 • Guided Walkthrough', text: tiers.tier3 || '' },
  ].filter((t) => revealedTier >= t.num && t.text);

  const revealedHTML = tierEntries
    .map(
      (t) => `
      <div class="hh-er-hint-tier is-tier-${t.num}">
        <div class="hh-er-hint-tier-label">${t.title}</div>
        <div class="hh-er-hint-tier-text">${t.text}</div>
      </div>
    `,
    )
    .join('');

  let actionHTML = '';
  if (nextTier && canReveal) {
    actionHTML = `
      <button type="button"
              class="hh-er-hint-ask-btn"
              data-hh-hint-reveal="${escapeHtml(stageId)}">
        <i class="fa-solid fa-compass" aria-hidden="true"></i>
        <span>Ask ${escapeHtml(npcName)}: Tier ${nextTier} Hint (No Penalty)</span>
      </button>
    `;
  } else if (nextTier && waitSec > 0) {
    actionHTML = `
      <div class="hh-er-hint-wait-chip">
        <i class="fa-regular fa-hourglass-half" aria-hidden="true"></i>
        <span>Next ${escapeHtml(npcName)} nudge ready in ${waitSec}s (or after checking your answer)</span>
      </div>
    `;
  }

  const guidedBtnHTML =
    revealedTier >= 3 && !stageState.completed
      ? `
      <button type="button"
              class="hh-er-hint-guided-btn"
              ${guidedBypassAttr}="${escapeHtml(stageId)}">
        <i class="fa-solid fa-key" aria-hidden="true"></i>
        <span>${escapeHtml(guidedActionLabel)}</span>
      </button>
    `
      : '';

  return `
    <div class="hh-er-hint-desk" aria-label="Archive Guide Scaffolding Desk">
      <div class="hh-er-hint-head">
        <div>
          <span class="hh-er-hint-npc">${escapeHtml(npcName)}</span>
          <span class="hh-er-hint-role">• ${escapeHtml(npcRole)}</span>
        </div>
        <span class="hh-er-hint-badge">Zero-Penalty Support • ${revealedTier}/3</span>
      </div>
      ${revealedHTML ? `<div class="hh-er-hint-list">${revealedHTML}</div>` : ''}
      <div class="hh-er-hint-actions">
        ${actionHTML}
        ${guidedBtnHTML}
      </div>
    </div>
  `;
}

/* ==========================================================================
   10. ANTI-BRUTE-FORCE DIAGNOSTIC COOLDOWN
   ========================================================================== */
export function createDiagnosticCooldown({
  cooldownSeconds = 6,
  onTick = null,
  onReady = null,
} = {}) {
  const clampedSeconds = Math.max(5, Math.min(10, Math.round(Number(cooldownSeconds) || 6)));
  let remaining = 0;
  let feedback = '';
  let timerId = null;

  const stopTimer = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const trigger = (feedbackMessage = '') => {
    stopTimer();
    remaining = clampedSeconds;
    feedback = String(feedbackMessage || '').trim();
    if (typeof onTick === 'function') onTick(remaining, feedback);
    timerId = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (typeof onTick === 'function') onTick(remaining, feedback);
      if (remaining <= 0) {
        stopTimer();
        if (typeof onReady === 'function') onReady(feedback);
      }
    }, 1000);
  };

  const reset = () => {
    stopTimer();
    remaining = 0;
    feedback = '';
  };

  return {
    trigger,
    isCoolingDown: () => remaining > 0,
    getRemainingSeconds: () => remaining,
    getFeedback: () => feedback,
    reset,
    destroy: stopTimer,
  };
}

export function renderDiagnosticCooldownHTML({
  remainingSec = 0,
  feedbackMessage = '',
  heading = 'Pause & Check the Evidence',
} = {}) {
  const sec = Math.max(0, Math.ceil(Number(remainingSec) || 0));
  const msg = String(feedbackMessage || '').trim();
  if (sec <= 0 && !msg) return '';
  return `
    <div class="hh-er-cooldown-box" role="status" aria-live="polite">
      <div class="hh-er-cooldown-head">
        <span><i class="fa-solid fa-magnifying-glass-chart" aria-hidden="true"></i> ${escapeHtml(heading)}</span>
        ${sec > 0 ? `<span class="hh-er-cooldown-pill">Ready to retry in ${sec}s</span>` : ''}
      </div>
      ${msg ? `<div class="hh-er-cooldown-msg">${escapeHtml(msg)}</div>` : ''}
    </div>
  `;
}

/* ==========================================================================
   11. MANDATORY 4-STEP AUTOMATED POST-ESCAPE SELF-DEBRIEF
   ========================================================================== */
const COMPLETION_LABELS = {
  independent: { text: 'Solved Independently', cls: 'is-independent' },
  self_corrected: { text: 'Self-Corrected (No Hints)', cls: 'is-self-corrected' },
  nudge: { text: 'Archivist Nudge', cls: 'is-nudge' },
  modelled: { text: 'Worked Example', cls: 'is-modelled' },
  guided: { text: 'Guided Walkthrough', cls: 'is-guided' },
  pending: { text: 'Not Completed Yet', cls: 'is-pending' },
};

export function renderAutomatedSelfDebriefHTML({
  title = 'Historian’s Case Report',
  stageMode = 'gcse',
  telemetry = {},
  evidenceLocker = [],
  beyondTheRoom = '',
  coldTransfer = {},
  revisionCard = {},
  verificationPhrase = '',
  verificationSlotLabel = 'OFFICIAL ESCAPE VERIFICATION PHRASE',
  unitBridge = null,
  savedResponse = '',
  selectedChoice = '',
  submitted = false,
  selfChecks = [],
} = {}) {
  const isGcse = !['ks1', 'ks2', 'ks3'].includes(String(stageMode).toLowerCase());
  const stageRows = Array.isArray(telemetry.stages) ? telemetry.stages : [];
  const completedRows = stageRows.filter((s) => s.completed);
  const allComplete = stageRows.length > 0 && completedRows.length === stageRows.length;
  const firstTryStages = Array.isArray(telemetry.firstTryStages)
    ? telemetry.firstTryStages
    : stageRows.filter((s) => s.completed && s.completionMode === 'independent').map((s) => s.label || s.stageId);
  const selfCorrectedStages = Array.isArray(telemetry.selfCorrectedStages)
    ? telemetry.selfCorrectedStages
    : stageRows.filter((s) => s.completed && s.completionMode === 'self_corrected').map((s) => s.label || s.stageId);
  const nudgeStages = Array.isArray(telemetry.nudgeStages)
    ? telemetry.nudgeStages
    : stageRows.filter((s) => s.completed && s.completionMode === 'nudge').map((s) => s.label || s.stageId);
  const strengthParts = [];
  if (firstTryStages.length > 0) strengthParts.push(`Solved first-try on: ${firstTryStages.join(', ')}.`);
  if (selfCorrectedStages.length > 0) strengthParts.push(`Self-corrected from evidence on: ${selfCorrectedStages.join(', ')}.`);
  if (nudgeStages.length > 0) strengthParts.push(`Cracked with a light nudge on: ${nudgeStages.join(', ')}.`);
  const strengthsText =
    strengthParts.length > 0
      ? strengthParts.join(' ')
      : Array.isArray(telemetry.strengths) && telemetry.strengths.length > 0
        ? `Strong independent/scaffolded reasoning on: ${telemetry.strengths.join(', ')}.`
        : allComplete
          ? 'Completed the full historical investigation and reviewed every evidence file.'
          : completedRows.length > 0
            ? `Progress saved on ${completedRows.length} of ${stageRows.length} stages — finish the remaining locks to earn your full report.`
            : 'No locks completed yet — return to any stage above to investigate and unlock it.';
  const misconceptionItems =
    Array.isArray(telemetry.misconceptions) && telemetry.misconceptions.length > 0
      ? telemetry.misconceptions
      : telemetry.topMisconception
        ? [telemetry.topMisconception]
        : [];
  const misconceptionText =
    misconceptionItems.length > 0
      ? `Points to double-check (${misconceptionItems.length}): ${misconceptionItems.slice(0, 3).join(' • ')}`
      : 'Zero misconception flags recorded — every lock cracked cleanly on the evidence.';

  const masteryStripHTML = stageRows.length
    ? `
      <div class="hh-er-mastery-strip">
        ${stageRows
          .map((s) => {
            const meta = !s.completed
              ? COMPLETION_LABELS.pending
              : COMPLETION_LABELS[s.completionMode] || COMPLETION_LABELS.independent;
            return `
              <div class="hh-er-mastery-chip ${meta.cls}">
                <span class="hh-er-mastery-stage">${escapeHtml(s.label || s.stageId)}</span>
                <span class="hh-er-mastery-mode">${meta.text}</span>
              </div>
            `;
          })
          .join('')}
      </div>
    `
    : '';

  const lockerHTML = (Array.isArray(evidenceLocker) ? evidenceLocker : [])
    .map(
      (item) => `
      <div class="hh-er-locker-card">
        <div class="hh-er-locker-top">
          <span class="hh-er-locker-stage">${escapeHtml(item.stageLabel || '')}</span>
          ${
            isGcse && item.aoTag
              ? `<span class="hh-er-locker-ao">${escapeHtml(item.aoTag)}</span>`
              : !isGcse
                ? `<span class="hh-er-locker-ao">How Historians Know</span>`
                : ''
          }
        </div>
        <div class="hh-er-locker-line"><strong>Substantive Knowledge:</strong> ${escapeHtml(item.substantive || '')}</div>
        <div class="hh-er-locker-line"><strong>Disciplinary Habit:</strong> ${escapeHtml(item.disciplinary || '')}</div>
      </div>
    `,
    )
    .join('');

  const isRankJustify = coldTransfer.type === 'rank_justify';
  const startersHTML =
    Array.isArray(coldTransfer.sentenceStarters) && coldTransfer.sentenceStarters.length > 0
      ? `
      <div class="hh-er-starter-row">
        <span class="hh-er-starter-label">Optional starters:</span>
        ${coldTransfer.sentenceStarters
          .map(
            (st) =>
              `<button type="button" class="hh-er-starter-pill" data-hh-debrief-starter="${escapeHtml(st)}">${escapeHtml(st)}</button>`,
          )
          .join('')}
      </div>
    `
      : '';

  const rankOptionsHTML =
    isRankJustify && Array.isArray(coldTransfer.options)
      ? `
      <div class="hh-er-rank-options">
        ${coldTransfer.options
          .map((opt) => {
            const val = typeof opt === 'string' ? opt : opt.value || opt.label || '';
            const lbl = typeof opt === 'string' ? opt : opt.label || opt.value || '';
            const checked = selectedChoice === val ? 'checked' : '';
            return `
              <label class="hh-er-rank-option ${checked ? 'is-selected' : ''}">
                <input type="radio" name="hh-er-cold-choice" value="${escapeHtml(val)}" ${checked} />
                <span>${escapeHtml(lbl)}</span>
              </label>
            `;
          })
          .join('')}
      </div>
    `
      : '';

  const checkPrompts = Array.isArray(coldTransfer.selfCheckPrompts)
    ? coldTransfer.selfCheckPrompts
    : [
        'Did you explain what the source or event reveals in context?',
        'Did you back up your claim with one specific historical detail?',
      ];

  const modelRevealHTML = submitted
    ? `
      <div class="hh-er-model-box">
        <div class="hh-er-model-kicker">Model Historian’s Response</div>
        <div class="hh-er-model-text">${escapeHtml(coldTransfer.modelAnswer || '')}</div>
        <div class="hh-er-selfcheck-list">
          ${checkPrompts
            .map((promptText, idx) => {
              const checked = Boolean(selfChecks[idx]);
              return `
                <label class="hh-er-selfcheck-item ${idx % 2 === 0 ? 'is-tone-a' : 'is-tone-b'} ${checked ? 'is-checked' : ''}">
                  <input type="checkbox" data-hh-debrief-check="${idx}" ${checked ? 'checked' : ''} />
                  <span>${escapeHtml(promptText)}</span>
                </label>
              `;
            })
            .join('')}
        </div>
      </div>
    `
    : '';

  const factsHTML = (Array.isArray(revisionCard.facts) ? revisionCard.facts : [])
    .map((f) => `<li>${escapeHtml(f)}</li>`)
    .join('');

  const codeCardHTML = verificationPhrase
    ? renderWorkbookCodeCardHTML({
        slotLabel: verificationSlotLabel,
        phrase: verificationPhrase,
      })
    : '';

  const bridgeHTML =
    unitBridge && unitBridge.unitId
      ? `
      <div class="hh-er-unit-bridge" role="region" aria-label="Continue revising this topic">
        <div class="hh-er-unit-bridge-copy">
          <strong>Keep Learning This Topic</strong>
          <span>Jump straight into the full ${escapeHtml(unitBridge.unitLabel || 'HistoryStep')} lessons or test yourself with a quick quiz.</span>
        </div>
        <div class="hh-er-unit-bridge-actions">
          <button type="button" class="hh-er-bridge-btn is-primary" data-hh-bridge-unit="${escapeHtml(unitBridge.unitId)}">
            <i class="fa-solid fa-book-open" aria-hidden="true"></i>
            <span>Revise Full ${escapeHtml(unitBridge.unitLabel || 'Unit')} Lessons &rarr;</span>
          </button>
          <button type="button" class="hh-er-bridge-btn" data-hh-bridge-quiz="${escapeHtml(unitBridge.unitId)}">
            <i class="fa-solid fa-bolt" aria-hidden="true"></i>
            <span>${escapeHtml(unitBridge.quizLabel || 'Play Quick Unit Quiz')}</span>
          </button>
        </div>
      </div>
    `
      : '';

  return `
    <section class="hh-er-debrief-shell" aria-label="${escapeHtml(title)}">
      <div class="hh-er-debrief-banner">
        <div class="hh-er-debrief-kicker">FILING THE HISTORIAN’S REPORT • AUTOMATED SELF-DEBRIEF</div>
        <h2 class="hh-er-debrief-title">${escapeHtml(title)}</h2>
      </div>

      <div class="hh-er-debrief-step">
        <div class="hh-er-debrief-step-head">Step 1 — Mastery Profile</div>
        ${masteryStripHTML}
        <div class="hh-er-telemetry-notes">
          <div class="hh-er-telemetry-ok"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${escapeHtml(strengthsText)}</div>
          <div class="hh-er-telemetry-flag"><i class="fa-solid fa-flag" aria-hidden="true"></i> ${escapeHtml(misconceptionText)}</div>
        </div>
      </div>

      <div class="hh-er-debrief-step">
        <div class="hh-er-debrief-step-head">Step 2 — Evidence Locker Replay &amp; Beyond the Room</div>
        <div class="hh-er-locker-grid">${lockerHTML}</div>
        ${
          beyondTheRoom
            ? `<div class="hh-er-beyond-box"><strong>Beyond the Room:</strong> ${escapeHtml(beyondTheRoom)}</div>`
            : ''
        }
      </div>

      <div class="hh-er-debrief-step">
        <div class="hh-er-debrief-step-head">Step 3 — Cold-Transfer Check (Step Out of the Archive)</div>
        <p class="hh-er-transfer-prompt">${escapeHtml(coldTransfer.prompt || '')}</p>
        <form class="hh-er-transfer-form" data-hh-debrief-form="1">
          ${rankOptionsHTML}
          ${startersHTML}
          <textarea class="hh-er-transfer-textarea"
                    name="hh-er-cold-response"
                    rows="3"
                    placeholder="${escapeHtml(
                      isRankJustify
                        ? 'Write one clear sentence explaining your choice...'
                        : 'Write two concise sentences in plain historical English...',
                    )}">${escapeHtml(savedResponse)}</textarea>
          <div class="hh-er-transfer-actions">
            <button type="submit" class="hh-er-debrief-submit-btn" data-hh-debrief-submit="1">
              ${submitted ? 'Update & Compare Model Answer' : 'Submit & Compare Model Answer'}
            </button>
          </div>
        </form>
        ${modelRevealHTML}
      </div>

      <div class="hh-er-debrief-step">
        <div class="hh-er-debrief-step-head">Step 4 — Portable Case File Revision Card</div>
        <div class="hh-er-revision-card" data-hh-revision-card="1">
          <ul class="hh-er-revision-facts">${factsHTML}</ul>
          ${
            revisionCard.disciplinaryRule
              ? `<div class="hh-er-revision-rule"><strong>Key Historical Rule:</strong> ${escapeHtml(revisionCard.disciplinaryRule)}</div>`
              : ''
          }
          ${(() => {
            if (!savedResponse && !selectedChoice) return '';
            const opts = Array.isArray(coldTransfer.options) ? coldTransfer.options : [];
            const matchedOpt = opts.find((o) => (typeof o === 'string' ? o : o.value) === selectedChoice);
            const friendlyChoice = matchedOpt
              ? typeof matchedOpt === 'string'
                ? matchedOpt
                : matchedOpt.label || matchedOpt.value
              : selectedChoice && !/^[a-z0-9_]+$/i.test(selectedChoice)
                ? selectedChoice
                : selectedChoice
                  ? String(selectedChoice).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                  : '';
            const parts = [];
            if (friendlyChoice) parts.push(`Selected: ${friendlyChoice}`);
            if (savedResponse) parts.push(`Notes: ${savedResponse}`);
            return `<div class="hh-er-revision-pupil"><strong>Your Draft Response:</strong> ${escapeHtml(parts.join(' • '))}</div>`;
          })()}
        </div>
        ${codeCardHTML}
        <div class="hh-er-revision-actions">
          <button type="button" class="hh-er-debrief-action-btn" data-hh-debrief-copy="1">
            <i class="fa-regular fa-copy" aria-hidden="true"></i>
            <span>Copy Revision Card</span>
          </button>
          <button type="button" class="hh-er-debrief-action-btn" data-hh-debrief-print="1">
            <i class="fa-solid fa-print" aria-hidden="true"></i>
            <span>Print Revision Card</span>
          </button>
        </div>
        ${bridgeHTML}
      </div>
    </section>
  `;
}

export function bindAutomatedSelfDebrief(
  rootEl,
  {
    onSubmitColdTransfer = null,
    onToggleSelfCheck = null,
    buildRevisionCardText = null,
    buildPrintableHTML = null,
  } = {},
) {
  if (!rootEl || rootEl.__hhDebriefBound) return;
  rootEl.__hhDebriefBound = true;

  rootEl.addEventListener('click', (e) => {
    const starterBtn = e.target.closest('[data-hh-debrief-starter]');
    if (starterBtn) {
      const starter = starterBtn.getAttribute('data-hh-debrief-starter') || '';
      const textarea = rootEl.querySelector('.hh-er-transfer-textarea');
      if (textarea) {
        const cur = textarea.value.trim();
        textarea.value = cur ? `${cur} ${starter}` : `${starter} `;
        textarea.focus();
      }
      return;
    }

    const copyBtn = e.target.closest('[data-hh-debrief-copy]');
    if (copyBtn) {
      const cardEl = rootEl.querySelector('[data-hh-revision-card]');
      const text =
        typeof buildRevisionCardText === 'function'
          ? buildRevisionCardText()
          : (cardEl?.innerText || '').trim();
      if (text) {
        const labelEl = copyBtn.querySelector('span');
        const confirmCopied = () => {
          if (labelEl) {
            const orig = labelEl.textContent;
            labelEl.textContent = 'Copied!';
            setTimeout(() => {
              labelEl.textContent = orig || 'Copy Revision Card';
            }, 1800);
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(confirmCopied).catch(() => {});
        } else {
          try {
            const tmp = document.createElement('textarea');
            tmp.value = text;
            tmp.style.position = 'fixed';
            tmp.style.opacity = '0';
            document.body.appendChild(tmp);
            tmp.select();
            document.execCommand('copy');
            tmp.remove();
            confirmCopied();
          } catch (_) {}
        }
      }
      return;
    }

    const printBtn = e.target.closest('[data-hh-debrief-print]');
    if (printBtn) {
      const cardEl = rootEl.querySelector('[data-hh-revision-card]');
      const html =
        typeof buildPrintableHTML === 'function'
          ? buildPrintableHTML()
          : `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>HistoryStep — Case File Revision Card</title><style>body{font-family:Arial,sans-serif;color:#1e293b;padding:28px;line-height:1.55;}h1{font-size:20px;margin:0 0 12px;}li{margin-bottom:6px;}</style></head><body><h1>HistoryStep — Case File Revision Card</h1>${cardEl ? cardEl.innerHTML : ''}<script>window.print();</script></body></html>`;
      const win = window.open('', '_blank', 'width=760,height=640');
      if (win) {
        win.document.open();
        win.document.write(html);
        win.document.close();
      }
      return;
    }

    const bridgeUnitBtn = e.target.closest('[data-hh-bridge-unit]');
    if (bridgeUnitBtn) {
      const targetUnit = bridgeUnitBtn.getAttribute('data-hh-bridge-unit');
      if (targetUnit && typeof window.switchView === 'function') {
        stopAllEscapeCinemaVoices();
        window.switchView('lessons', targetUnit);
      }
      return;
    }

    const bridgeQuizBtn = e.target.closest('[data-hh-bridge-quiz]');
    if (bridgeQuizBtn) {
      const targetUnit = bridgeQuizBtn.getAttribute('data-hh-bridge-quiz');
      if (targetUnit && typeof window.switchView === 'function') {
        stopAllEscapeCinemaVoices();
        window.switchView('quiz', targetUnit);
      }
    }
  });

  rootEl.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-hh-debrief-form]');
    if (!form) return;
    e.preventDefault();
    const textarea = form.querySelector('.hh-er-transfer-textarea');
    const selectedRadio = form.querySelector('input[name="hh-er-cold-choice"]:checked');
    const responseText = textarea ? textarea.value.trim() : '';
    const choiceVal = selectedRadio ? selectedRadio.value : '';
    if (typeof onSubmitColdTransfer === 'function') {
      onSubmitColdTransfer({ responseText, selectedChoice: choiceVal });
    }
  });

  rootEl.addEventListener('change', (e) => {
    const chk = e.target.closest('[data-hh-debrief-check]');
    if (chk && typeof onToggleSelfCheck === 'function') {
      const idx = Number(chk.getAttribute('data-hh-debrief-check'));
      onToggleSelfCheck(idx, Boolean(chk.checked));
    }
  });
}

/* ==========================================================================
   8. SHARED ?preview=1 / ?room= PARSER & ACTIVE DOORWAY PUSH CONTROLLER
   ========================================================================== */
export function parseEscapePreviewParams(roomMap = {}) {
  try {
    const qs =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const rawFlag = (qs.get('preview') || qs.get('unlock') || '').toLowerCase();
    const previewAll = ['1', 'true', 'all'].includes(rawFlag);
    const rawRoom = (qs.get('room') || '').toLowerCase().trim();
    const requestedRoom = rawRoom && Object.prototype.hasOwnProperty.call(roomMap, rawRoom) ? roomMap[rawRoom] : '';
    return { previewAll, requestedRoom };
  } catch (_) {
    return { previewAll: false, requestedRoom: '' };
  }
}

export function createDoorwayPushController({
  durationMs = 3200,
  canAutoPush = () => true,
  onAdvance = () => {},
} = {}) {
  let timer = null;
  let state = { active: false, targetStep: '', line: '' };

  const clear = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    state = { active: false, targetStep: '', line: '' };
  };

  const cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    state = { ...state, active: false };
  };

  const trigger = (targetStep, line = '') => {
    clear();
    if (!targetStep) return;
    const shouldAuto = Boolean(canAutoPush());
    state = { active: shouldAuto, targetStep, line };
    if (shouldAuto) {
      timer = setTimeout(() => {
        timer = null;
        if (!canAutoPush()) {
          state = { ...state, active: false };
          return;
        }
        const next = state.targetStep;
        state = { active: false, targetStep: '', line: '' };
        onAdvance(next);
      }, durationMs);
    }
  };

  const getState = () => ({ ...state });
  const destroy = () => clear();

  return { trigger, cancel, clear, getState, destroy };
}

export function renderDoorwayPushBannerHTML({
  active = false,
  kickerActive = 'Door Opening • Moving Deeper…',
  kickerPaused = 'Path Unsealed',
  line = '',
  continueLabel = 'Enter Now →',
  continueId = '',
  continueClass = '',
  continueAttrs = '',
  stayLabel = 'Stay & Inspect',
  stayAttrs = 'data-hh-cancel-push="1"',
} = {}) {
  const idAttr = continueId ? `id="${escapeHtml(continueId)}"` : '';
  const btnCls = ['hh-er-door-btn is-primary', continueClass].filter(Boolean).join(' ');
  return `
    <div class="hh-er-door-push" role="status" aria-live="polite">
      <div class="hh-er-door-push-head">
        <span class="hh-er-door-push-kicker">${escapeHtml(active ? kickerActive : kickerPaused)}</span>
        <div class="hh-er-door-actions">
          ${
            active
              ? `<button type="button" class="hh-er-door-btn" ${stayAttrs}>${escapeHtml(stayLabel)}</button>`
              : ''
          }
          <button type="button" class="${btnCls}" ${idAttr} ${continueAttrs}>${escapeHtml(continueLabel)}</button>
        </div>
      </div>
      ${line ? `<p class="hh-er-door-push-line">${escapeHtml(line)}</p>` : ''}
      <div class="hh-er-door-bar"><div class="hh-er-door-bar-fill ${active ? '' : 'is-paused'}"></div></div>
    </div>
  `;
}
