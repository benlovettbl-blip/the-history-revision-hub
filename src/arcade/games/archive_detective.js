/**
 * Archive Detective 2.0 — Full-Screen Source Microscope & Bonus Inference Desk
 *
 * Features:
 *  - Persistent darkroom microscope viewport (4× -> 2.5× -> 1.5× -> 1×) with zero image flicker
 *  - 2D pointer drag-to-pan + keyboard arrow pan + optical spotlight mask (unlocked modal only after answer)
 *  - Stage 1 visual plate identification + Stage 2 curriculum-matched Bonus Historian Check (+100 pts)
 *  - Spaced-repetition Weak-Spot seeding + Top-5 Missed Plates Debrief with lesson deep-links
 */

import { arcadeAudio, getArcadePersonalBest, saveArcadePersonalBest } from '../arcade_audio.js';
import { shuffleList } from '../arcade_data_adapter.js';
import { recordQuestionResult } from '../../storage.js';
import {
  prioritizeDeckWithWeakSpots,
  normalizeMissedFact,
  renderTopMissedDebriefHTML,
  wireTopMissedDebriefHandlers,
} from '../arcade_learning_hub.js';

const ZOOM_STEPS = [
  { scale: 3.8, pts: 200, short: '4× Micro', label: '4× Micro-Detail (200 pts)' },
  { scale: 2.4, pts: 150, short: '2.4× Crop', label: '2.4× Crop (150 pts)' },
  { scale: 1.55, pts: 110, short: '1.5× Context', label: '1.5× Context (110 pts)' },
  { scale: 1.0, pts: 75, short: '1× Full Plate', label: '1× Full Plate (75 pts)' },
];

const START_ORIGINS = [
  { x: 42, y: 40 },
  { x: 58, y: 42 },
  { x: 50, y: 48 },
  { x: 44, y: 56 },
  { x: 56, y: 52 },
];

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function mountArchiveDetective(stageEl, pools, ctx) {
  const pool = pools.detectivePool || [];
  if (pool.length < 2) {
    stageEl.innerHTML = `<div class="arcade-empty">Not enough archival visual plates in this selection. Switch scope to "Full Unit Syllabus".</div>`;
    return () => {};
  }

  let destroyed = false;
  let frameResizeObserver = null;
  let deck = [];
  let roundIdx = 0;
  let zoomIdx = 0;
  let panX = 50;
  let panY = 45;
  let topicClueUsed = false;
  let eraClueUsed = false;
  let answered = false;
  let pickedOpt = null;
  let bonusAnswered = false;
  let bonusPicked = null;
  let bonusIsCorrect = false;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let correctTotal = 0;
  let bonusTotal = 0;
  let roundHistory = [];
  let missedLog = [];
  let pb = getArcadePersonalBest(ctx.unitId, 'detective', ctx.scope);

  // Build balanced 8-plate case file prioritizing weak spots + primary archival sources
  function buildCaseDeck() {
    const targetLen = Math.min(8, pool.length);
    const prioritized = prioritizeDeckWithWeakSpots(pool, ctx.unitId);
    // prioritizeDeckWithWeakSpots places due weak spots at the END for `.pop()`
    const weakSlice = prioritized.slice(-Math.min(3, targetLen)).reverse();
    const weakSet = new Set(weakSlice.map((p) => p.id));

    const remaining = prioritized.filter((p) => !weakSet.has(p.id));
    const primaryFresh = shuffleList(remaining.filter((p) => p.isPrimarySource));
    const docFresh = shuffleList(remaining.filter((p) => !p.isPrimarySource));

    const chosen = [...weakSlice];
    while (chosen.length < targetLen && (primaryFresh.length > 0 || docFresh.length > 0)) {
      if (primaryFresh.length > 0) chosen.push(primaryFresh.pop());
      if (chosen.length < targetLen && primaryFresh.length > 0) chosen.push(primaryFresh.pop());
      if (chosen.length < targetLen && docFresh.length > 0) chosen.push(docFresh.pop());
    }
    return chosen.slice(0, targetLen);
  }

  function currentBounty() {
    const base = ZOOM_STEPS[zoomIdx].pts;
    const penalty = (topicClueUsed ? 25 : 0) + (eraClueUsed ? 35 : 0);
    return Math.max(25, base - penalty);
  }

  function disconnectFrameObserver() {
    if (frameResizeObserver) {
      frameResizeObserver.disconnect();
      frameResizeObserver = null;
    }
  }

  function updateMicroscopeVisuals() {
    const imgEl = stageEl.querySelector('#det2-img');
    const frameEl = stageEl.querySelector('#det-image-frame');
    const zoomPillEl = stageEl.querySelector('#det2-zoom-label');
    const panPillEl = stageEl.querySelector('#det2-pan-pill');
    const bountyEl = stageEl.querySelector('#det2-bounty-val');
    const zoomBtn = stageEl.querySelector('#det-zoom-btn');
    const recenterBtn = stageEl.querySelector('#det2-recenter-btn');

    const z = ZOOM_STEPS[zoomIdx];
    const activeScale = answered ? 1.0 : z.scale;
    const isZoomed = !answered && activeScale > 1.01;

    if (imgEl) {
      imgEl.style.transform = `scale(${activeScale})`;
      imgEl.style.transformOrigin = `${panX}% ${panY}%`;
    }

    if (frameEl) {
      frameEl.classList.toggle('unzoomed', answered);
      frameEl.classList.toggle('is-zoomed', isZoomed);
      frameEl.classList.toggle('is-full-unlocked', answered);
      frameEl.setAttribute(
        'aria-label',
        answered
          ? 'Tap to expand full archival plate'
          : 'Magnified archival plate. Drag to pan around the image.',
      );
    }

    if (zoomPillEl) {
      zoomPillEl.textContent = answered ? 'Full Archival Plate' : z.label;
    }

    if (panPillEl) {
      if (answered) {
        panPillEl.innerHTML = `<i class="fa-solid fa-expand" aria-hidden="true"></i> Full View`;
        panPillEl.classList.add('is-unlocked');
      } else if (isZoomed) {
        panPillEl.innerHTML = `<i class="fa-solid fa-arrows-up-down-left-right" aria-hidden="true"></i> Drag to Pan`;
        panPillEl.classList.remove('is-unlocked');
      } else {
        panPillEl.innerHTML = `<i class="fa-solid fa-eye" aria-hidden="true"></i> 1× Full View`;
        panPillEl.classList.remove('is-unlocked');
      }
    }

    if (bountyEl) {
      bountyEl.textContent = answered ? 'Revealed' : `${currentBounty()} pts`;
    }

    if (zoomBtn) {
      zoomBtn.disabled = answered || zoomIdx >= ZOOM_STEPS.length - 1;
      zoomBtn.innerHTML =
        zoomIdx >= ZOOM_STEPS.length - 1
          ? `<i class="fa-solid fa-magnifying-glass-minus" style="color:#fbbf24;" aria-hidden="true"></i> Full View`
          : `<i class="fa-solid fa-magnifying-glass-minus" style="color:#fbbf24;" aria-hidden="true"></i> Zoom Out`;
    }

    if (recenterBtn) {
      recenterBtn.disabled = answered || zoomIdx >= ZOOM_STEPS.length - 1;
    }
  }

  function updateReadout(text, isRevealed = false) {
    const readoutEl = stageEl.querySelector('#det2-readout');
    if (!readoutEl) return;
    readoutEl.classList.toggle('revealed', Boolean(isRevealed));
    readoutEl.innerHTML = `<span>${escHtml(text)}</span>`;
  }

  function updateHudTop() {
    const scoreEl = stageEl.querySelector('#det2-score-val');
    const streakEl = stageEl.querySelector('#det2-streak-val');
    const bestEl = stageEl.querySelector('#det2-best-val');
    const pipsEl = stageEl.querySelector('#det2-pips');

    if (scoreEl) scoreEl.textContent = score.toLocaleString();
    if (streakEl) streakEl.textContent = `${streak}🔥`;
    if (bestEl) bestEl.textContent = Math.max(pb, score).toLocaleString();

    if (pipsEl) {
      pipsEl.innerHTML = deck
        .map((p, idx) => {
          const hist = roundHistory[idx];
          let cls = 'is-pending';
          if (hist) {
            cls = hist.correct ? (hist.bonusCorrect ? 'is-gold' : 'is-ok') : 'is-err';
          } else if (idx === roundIdx) {
            cls = 'is-active';
          }
          return `<span class="det2-pip ${cls}" title="Plate ${idx + 1}: ${escHtml(p.lessonTitle)}">${idx + 1}</span>`;
        })
        .join('');
    }
  }

  function zoomOutStep() {
    if (answered || zoomIdx >= ZOOM_STEPS.length - 1) return;
    zoomIdx++;
    arcadeAudio.zoom();
    updateMicroscopeVisuals();
    updateReadout(`🔍 Zoomed out to ${ZOOM_STEPS[zoomIdx].label}. Drag to inspect wider details.`);
  }

  function recenterLens() {
    if (answered || zoomIdx >= ZOOM_STEPS.length - 1) return;
    const orig = START_ORIGINS[roundIdx % START_ORIGINS.length];
    panX = orig.x;
    panY = orig.y;
    arcadeAudio.move();
    updateMicroscopeVisuals();
  }

  function revealTopicClue() {
    if (answered || topicClueUsed) return;
    topicClueUsed = true;
    arcadeAudio.zoom();
    const item = deck[roundIdx];
    const btn = stageEl.querySelector('#det-topic-clue-btn');
    if (btn) btn.disabled = true;
    updateMicroscopeVisuals();
    updateReadout(`📂 Enquiry Context: ${item.lessonTitle || 'Unit Visual Archive'}`);
  }

  function revealProvenanceClue() {
    if (answered || eraClueUsed) return;
    eraClueUsed = true;
    arcadeAudio.zoom();
    const item = deck[roundIdx];
    const rawCaption = String(item.provenance || item.caption || '');
    const escapedLabel = String(item.label || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const masked = escapedLabel
      ? rawCaption.replace(new RegExp(escapedLabel, 'gi'), '[REDACTED]')
      : rawCaption;
    const btn = stageEl.querySelector('#det-era-clue-btn');
    if (btn) btn.disabled = true;
    updateMicroscopeVisuals();
    updateReadout(`📜 Archive Clue: ${masked.slice(0, 145)}${masked.length > 145 ? '…' : ''}`);
  }

  function submitGuess(optText) {
    if (answered) return;
    const item = deck[roundIdx];
    answered = true;
    pickedOpt = optText;
    const isCorrect = optText.toLowerCase() === item.label.toLowerCase();

    if (isCorrect) {
      const pts = currentBounty();
      score += pts;
      streak++;
      if (streak > bestStreak) bestStreak = streak;
      correctTotal++;
      arcadeAudio.correct();
      recordQuestionResult(item.id, true, item, ctx.unitId);
      roundHistory[roundIdx] = { plate: item, correct: true, bonusCorrect: false };
    } else {
      streak = 0;
      arcadeAudio.wrong();
      recordQuestionResult(item.id, false, item, ctx.unitId);
      roundHistory[roundIdx] = { plate: item, correct: false, bonusCorrect: false };

      const existingMiss = missedLog.find((m) => m.id === item.id);
      if (existingMiss) {
        existingMiss.missCount = (existingMiss.missCount || 1) + 1;
      } else {
        missedLog.push(
          normalizeMissedFact(item, item.unitId || ctx.unitId, ctx.unitData, pools.unitTitle),
        );
      }
    }

    // Update Stage 1 options in place (zero image flicker!)
    stageEl.querySelectorAll('.det2-stage1-opt').forEach((btn) => {
      const val = btn.dataset.opt || '';
      const isRight = val.toLowerCase() === item.label.toLowerCase();
      const isWrongPick = pickedOpt === val && !isRight;
      btn.disabled = true;
      btn.classList.toggle('right', isRight);
      btn.classList.toggle('wrong', isWrongPick);
    });

    // Lock clue chips
    const topicBtn = stageEl.querySelector('#det-topic-clue-btn');
    const eraBtn = stageEl.querySelector('#det-era-clue-btn');
    if (topicBtn) topicBtn.disabled = true;
    if (eraBtn) eraBtn.disabled = true;

    updateMicroscopeVisuals();
    updateHudTop();
    updateReadout(
      `${isCorrect ? `✅ Verified (+${currentBounty()} pts) — ` : '❌ Missed — '}${item.lessonTitle}: ${item.caption}`,
      true,
    );

    renderPostAnswerDesk(item, isCorrect);
  }

  function submitBonusGuess(optText) {
    if (!answered || bonusAnswered) return;
    const item = deck[roundIdx];
    const bonus = item?.bonusCheck;
    if (!bonus) return;

    bonusAnswered = true;
    bonusPicked = optText;
    bonusIsCorrect = optText.toLowerCase() === bonus.a.toLowerCase();

    if (bonusIsCorrect) {
      score += 100;
      bonusTotal++;
      if (roundHistory[roundIdx]) roundHistory[roundIdx].bonusCorrect = true;
      arcadeAudio.levelUp();
      recordQuestionResult(bonus.id, true, bonus, ctx.unitId);
    } else {
      arcadeAudio.wrong();
      recordQuestionResult(bonus.id, false, bonus, ctx.unitId);
    }

    updateHudTop();

    const bonusCard = stageEl.querySelector('#det2-bonus-card');
    if (bonusCard) {
      bonusCard.querySelectorAll('.det2-bonus-opt').forEach((btn) => {
        const val = btn.dataset.opt || '';
        const isRight = val.toLowerCase() === bonus.a.toLowerCase();
        const isWrongPick = bonusPicked === val && !isRight;
        btn.disabled = true;
        btn.classList.toggle('right', isRight);
        btn.classList.toggle('wrong', isWrongPick);
      });
      const feedbackSlot = bonusCard.querySelector('#det2-bonus-feedback');
      if (feedbackSlot) {
        feedbackSlot.className = `det2-bonus-feedback ${bonusIsCorrect ? 'ok' : 'err'}`;
        feedbackSlot.innerHTML = bonusIsCorrect
          ? `<strong>⭐ +100 Bonus Points!</strong> ${escHtml(bonus.explanation || `Confirmed: ${bonus.a}.`)}`
          : `<strong>💡 Historian Answer: ${escHtml(bonus.a)}</strong>${bonus.explanation ? ` — ${escHtml(bonus.explanation)}` : ''}`;
      }
    }
  }

  function renderPostAnswerDesk(item, isCorrect) {
    const bonusWrap = stageEl.querySelector('#det2-bonus-slot');
    const footerSlot = stageEl.querySelector('.det-footer-slot');

    if (bonusWrap && item.bonusCheck) {
      const b = item.bonusCheck;
      bonusWrap.innerHTML = `
        <div class="det2-bonus-card" id="det2-bonus-card">
          <div class="det2-bonus-eyebrow">
            <span><i class="fa-solid fa-star" aria-hidden="true"></i> STAGE 2 BONUS CHECK (+100 pts)</span>
            <span>${escHtml(item.lessonTitle)}</span>
          </div>
          <p class="det2-bonus-q">${escHtml(b.q)}</p>
          <div class="det2-bonus-opts" id="det2-bonus-opts">
            ${b.options
              .map(
                (opt, i) => `
              <button type="button" class="det2-bonus-opt" data-opt="${escHtml(opt)}">
                <span class="bsp-key">${i + 1}</span>
                <span>${escHtml(opt)}</span>
              </button>
            `,
              )
              .join('')}
          </div>
          <div class="det2-bonus-feedback" id="det2-bonus-feedback"></div>
        </div>
      `;
      bonusWrap.querySelectorAll('.det2-bonus-opt').forEach((btn) => {
        btn.addEventListener('click', () => submitBonusGuess(btn.dataset.opt));
      });
    }

    if (footerSlot) {
      footerSlot.innerHTML = `
        <button type="button" class="arcade-btn-primary" id="det-next-btn" style="width:100%;">
          ${roundIdx + 1 >= deck.length ? 'Finish Case File' : 'Next Evidence Plate'} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      `;
      footerSlot.querySelector('#det-next-btn')?.addEventListener('click', () => {
        roundIdx++;
        setupRound();
      });
    }
  }

  function wireMicroscopePan(frameEl, imgEl, item) {
    if (!frameEl || !imgEl) return;

    let frameRect = frameEl.getBoundingClientRect();
    disconnectFrameObserver();
    if (typeof ResizeObserver !== 'undefined') {
      frameResizeObserver = new ResizeObserver(() => {
        if (frameEl.isConnected) {
          frameRect = frameEl.getBoundingClientRect();
        }
      });
      frameResizeObserver.observe(frameEl);
    }

    let activePointerId = null;
    let startClientX = 0;
    let startClientY = 0;
    let startPanX = panX;
    let startPanY = panY;
    let draggedDistance = 0;

    frameEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || activePointerId !== null) return;
      frameRect = frameEl.getBoundingClientRect();
      if (answered) return; // Answered state lets normal click open full archival lightbox

      activePointerId = e.pointerId;
      startClientX = e.clientX;
      startClientY = e.clientY;
      startPanX = panX;
      startPanY = panY;
      draggedDistance = 0;

      try {
        frameEl.setPointerCapture(e.pointerId);
      } catch (_) {}

      imgEl.classList.add('is-panning');
    });

    frameEl.addEventListener('pointermove', (e) => {
      if (frameRect.width > 0 && frameRect.height > 0) {
        const spotX = Math.max(0, Math.min(100, ((e.clientX - frameRect.left) / frameRect.width) * 100));
        const spotY = Math.max(0, Math.min(100, ((e.clientY - frameRect.top) / frameRect.height) * 100));
        frameEl.style.setProperty('--det-mouse-x', `${spotX.toFixed(1)}%`);
        frameEl.style.setProperty('--det-mouse-y', `${spotY.toFixed(1)}%`);
      }

      if (activePointerId === null || e.pointerId !== activePointerId || answered) return;
      const scale = ZOOM_STEPS[zoomIdx].scale;
      if (scale <= 1.01) return;

      const dx = e.clientX - startClientX;
      const dy = e.clientY - startClientY;
      draggedDistance = Math.hypot(dx, dy);

      if (frameRect.width > 0 && frameRect.height > 0) {
        const sensitivity = 100 / Math.max(1.2, scale * 0.85);
        panX = Math.max(8, Math.min(92, startPanX - (dx / frameRect.width) * sensitivity));
        panY = Math.max(8, Math.min(92, startPanY - (dy / frameRect.height) * sensitivity));
        imgEl.style.transformOrigin = `${panX.toFixed(2)}% ${panY.toFixed(2)}%`;
      }
    });

    const endPan = (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      imgEl.classList.remove('is-panning');
      if (frameEl.hasPointerCapture?.(activePointerId)) {
        try {
          frameEl.releasePointerCapture(activePointerId);
        } catch (_) {}
      }
      activePointerId = null;
      if (!answered && draggedDistance < 5 && zoomIdx < ZOOM_STEPS.length - 1) {
        updateReadout('🔍 Microscope locked until answered — drag inside the frame to pan or tap Zoom Out.');
      }
    };

    frameEl.addEventListener('pointerup', endPan);
    frameEl.addEventListener('pointercancel', endPan);
    frameEl.addEventListener('lostpointercapture', endPan);

    // Lightbox is strictly gated behind answered === true
    frameEl.addEventListener('click', (e) => {
      if (!answered) return;
      if (e.target.closest('#det2-pan-pill') || frameEl.contains(e.target)) {
        window.openImageModal?.(item.imageUrl);
      }
    });

    frameEl.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && answered) {
        e.preventDefault();
        window.openImageModal?.(item.imageUrl);
      }
    });
  }

  function setupRound() {
    arcadeAudio.ensureContext();
    disconnectFrameObserver();
    if (roundIdx >= deck.length) {
      renderSummary();
      return;
    }

    const item = deck[roundIdx];
    const startOrigin = START_ORIGINS[roundIdx % START_ORIGINS.length];
    zoomIdx = 0;
    panX = startOrigin.x;
    panY = startOrigin.y;
    topicClueUsed = false;
    eraClueUsed = false;
    answered = false;
    pickedOpt = null;
    bonusAnswered = false;
    bonusPicked = null;
    bonusIsCorrect = false;

    stageEl.innerHTML = `
      <div class="det2-arena">
        <div class="det2-hud">
          <div class="det2-hud-stats">
            <div class="tlb-stat"><span>Score</span><strong class="cyan" id="det2-score-val">${score.toLocaleString()}</strong></div>
            <div class="tlb-stat"><span>Case Plate</span><strong class="green">${roundIdx + 1} / ${deck.length}</strong></div>
            <div class="tlb-stat"><span>Streak</span><strong class="amber" id="det2-streak-val">${streak}🔥</strong></div>
            <div class="tlb-stat"><span>Bounty</span><strong class="amber" id="det2-bounty-val">${currentBounty()} pts</strong></div>
            <div class="tlb-stat"><span>Best</span><strong id="det2-best-val">${Math.max(pb, score).toLocaleString()}</strong></div>
          </div>
          <div class="det2-pips" id="det2-pips" aria-label="Case File Progress"></div>
        </div>

        <div class="det2-stage-grid">
          <!-- Left: Darkroom Source Microscope -->
          <div class="det2-microscope-col">
            <div
              class="det-viewport det2-viewport is-zoomed"
              id="det-image-frame"
              role="button"
              tabindex="0"
              aria-label="Magnified archival plate. Drag to pan around the image."
            >
              <img
                id="det2-img"
                src="${escHtml(item.imageUrl)}"
                alt="Archival Mystery Evidence Plate"
                class="det-img"
                draggable="false"
                style="transform: scale(${ZOOM_STEPS[0].scale}); transform-origin: ${panX}% ${panY}%; object-fit: contain;"
              />
              <div class="det2-vignette-layer" aria-hidden="true"></div>
              <span class="det2-source-badge">${escHtml(item.sourceBadge || 'ARCHIVAL PLATE')}</span>
              <span class="det-zoom-pill">
                <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <span id="det2-zoom-label">${escHtml(ZOOM_STEPS[0].label)}</span>
              </span>
              <span class="det-tap-zoom-pill det2-pan-pill" id="det2-pan-pill">
                <i class="fa-solid fa-arrows-up-down-left-right" aria-hidden="true"></i> Drag to Pan
              </span>
            </div>

            <!-- Optical Control Strip -->
            <div class="det-clue-strip" role="toolbar" aria-label="Microscope and Clue Controls">
              <button type="button" class="det-clue-chip" id="det-zoom-btn">
                <i class="fa-solid fa-magnifying-glass-minus" style="color:#fbbf24;" aria-hidden="true"></i> Zoom Out
              </button>
              <button type="button" class="det-clue-chip det2-hide-mobile" id="det2-recenter-btn" title="Re-center microscope lens">
                <i class="fa-solid fa-crosshairs" style="color:#34d399;" aria-hidden="true"></i> Center
              </button>
              <button type="button" class="det-clue-chip" id="det-topic-clue-btn">
                <i class="fa-solid fa-folder-open" style="color:#38bdf8;" aria-hidden="true"></i> Topic (-25)
              </button>
              <button type="button" class="det-clue-chip" id="det-era-clue-btn">
                <i class="fa-solid fa-scroll" style="color:#a855f7;" aria-hidden="true"></i> Clue (-35)
              </button>
            </div>

            <!-- Fixed-Height Archival Readout (Zero Jump!) -->
            <div class="det-clue-readout" id="det2-readout" role="status" aria-live="polite">
              <span>Drag the 4× microscope to inspect details, or tap Zoom Out / Clue Chips for context.</span>
            </div>
          </div>

          <!-- Right: Identification & Stage 2 Historian Desk -->
          <div class="det-choices-col det2-desk-col">
            <div class="det-prompt-tag">STAGE 1 • IDENTIFY THE PRIMARY PLATE</div>
            <h4 class="det-prompt-h">Which historical source, event, or theme does this plate depict?</h4>

            <div class="det-opts-list">
              ${item.options
                .map(
                  (opt, i) => `
                <button type="button" class="bsp-opt-btn det2-stage1-opt" data-opt="${escHtml(opt)}">
                  <span class="bsp-key">${String.fromCharCode(65 + i)}</span>
                  <span>${escHtml(opt)}</span>
                </button>
              `,
                )
                .join('')}
            </div>

            <div id="det2-bonus-slot"></div>

            <div class="det-footer-slot">
              <div class="det2-desk-hint">Identify early at 4× zoom for maximum bounty · Keys A–D</div>
            </div>
          </div>
        </div>
      </div>
    `;

    updateHudTop();
    updateMicroscopeVisuals();

    const frameEl = stageEl.querySelector('#det-image-frame');
    const imgEl = stageEl.querySelector('#det2-img');
    wireMicroscopePan(frameEl, imgEl, item);

    stageEl.querySelector('#det-zoom-btn')?.addEventListener('click', zoomOutStep);
    stageEl.querySelector('#det2-recenter-btn')?.addEventListener('click', recenterLens);
    stageEl.querySelector('#det-topic-clue-btn')?.addEventListener('click', revealTopicClue);
    stageEl.querySelector('#det-era-clue-btn')?.addEventListener('click', revealProvenanceClue);
    stageEl.querySelectorAll('.det2-stage1-opt').forEach((btn) => {
      btn.addEventListener('click', () => submitGuess(btn.dataset.opt));
    });
  }

  function renderSummary() {
    disconnectFrameObserver();
    arcadeAudio.levelUp();
    const { isNewBest, best } = saveArcadePersonalBest(ctx.unitId, 'detective', ctx.scope, score);
    ctx.onRoundComplete?.();
    pb = best;

    stageEl.innerHTML = `
      <div class="arcade-result-panel" style="max-width:920px;margin:0 auto;width:100%;">
        <div style="font-size:2.6rem;margin-bottom:6px;">${isNewBest ? '🏆' : '🔍'}</div>
        <h3>${isNewBest ? 'New Detective High Score!' : 'Archive Case Closed!'}</h3>
        <div class="arcade-gameover-stats">
          <div><span>Final Score</span><strong>${score.toLocaleString()}</strong></div>
          <div><span>Plates Identified</span><strong>${correctTotal} / ${deck.length}</strong></div>
          <div><span>Bonus Checks</span><strong>${bonusTotal} / ${deck.length}</strong></div>
          <div><span>Best Streak</span><strong>${bestStreak}🔥</strong></div>
          <div><span>Personal Best</span><strong>${best.toLocaleString()}</strong></div>
        </div>

        <div style="text-align:left;font-size:0.74rem;font-weight:800;letter-spacing:0.05em;color:#94a3b8;text-transform:uppercase;margin-top:6px;">
          Investigated Case Plates (Click any plate to inspect full archival view)
        </div>
        <div class="det2-case-strip">
          ${roundHistory
            .map((entry, idx) => {
              const cls = entry.correct ? (entry.bonusCorrect ? 'is-gold' : 'is-ok') : 'is-err';
              return `
                <button type="button" class="det2-case-thumb ${cls}" data-img="${escHtml(entry.plate.imageUrl)}" title="${escHtml(entry.plate.label)}">
                  <img src="${escHtml(entry.plate.imageUrl)}" alt="${escHtml(entry.plate.label)}" loading="lazy" />
                  <span>#${idx + 1} ${escHtml(entry.plate.label)}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${renderTopMissedDebriefHTML(missedLog, { showZeroState: true })}

        <button type="button" class="arcade-btn-primary" id="det-replay-btn">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Investigate New Plates
        </button>
      </div>
    `;

    stageEl.querySelectorAll('.det2-case-thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.openImageModal?.(btn.dataset.img);
      });
    });

    wireTopMissedDebriefHandlers(stageEl, missedLog);
    stageEl.querySelector('#det-replay-btn')?.addEventListener('click', startNewCase);
  }

  function startNewCase() {
    deck = buildCaseDeck();
    roundIdx = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctTotal = 0;
    bonusTotal = 0;
    roundHistory = [];
    missedLog = [];
    setupRound();
  }

  const onKeyDown = (e) => {
    if (destroyed || roundIdx >= deck.length) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const item = deck[roundIdx];
    if (!item) return;

    if (!answered) {
      const k = e.key.toUpperCase();
      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(k);
      const numIdx = ['1', '2', '3', '4'].indexOf(k);
      const pickIdx = letterIdx !== -1 ? letterIdx : numIdx;
      if (pickIdx !== -1 && item.options?.[pickIdx]) {
        e.preventDefault();
        submitGuess(item.options[pickIdx]);
        return;
      }

      if (k === 'Z') {
        e.preventDefault();
        zoomOutStep();
        return;
      }

      if (zoomIdx < ZOOM_STEPS.length - 1) {
        const step = 8;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          panX = Math.max(8, panX - step);
          updateMicroscopeVisuals();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          panX = Math.min(92, panX + step);
          updateMicroscopeVisuals();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          panY = Math.max(8, panY - step);
          updateMicroscopeVisuals();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          panY = Math.min(92, panY + step);
          updateMicroscopeVisuals();
        }
      }
    } else {
      if (!bonusAnswered && item.bonusCheck && ['1', '2', '3', '4'].includes(e.key)) {
        const bIdx = parseInt(e.key, 10) - 1;
        if (item.bonusCheck.options?.[bIdx]) {
          e.preventDefault();
          submitBonusGuess(item.bonusCheck.options[bIdx]);
          return;
        }
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        roundIdx++;
        setupRound();
      }
    }
  };

  window.addEventListener('keydown', onKeyDown);
  startNewCase();

  return () => {
    destroyed = true;
    disconnectFrameObserver();
    window.removeEventListener('keydown', onKeyDown);
  };
}
