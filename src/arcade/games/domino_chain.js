/**
 * Domino Chain — Full-Viewport Cause & Consequence Builder (AO2)
 * (KS2 skin: "Story Dominoes")
 *
 * Two intrinsic causation modes powered by `causal_domino_spine.stages`:
 *  1. Rebuild Chain: Snap shuffled causal stages into numbered domino slots via
 *     1-tap, pointer drag-and-drop, or keyboard (1–5, Backspace, Enter), then
 *     trigger the cascade topple.
 *  2. Broken Link Blitz: Diagnose and repair the single missing link inside a
 *     causal chain using cross-lesson foils.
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

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function mountDominoChain(stageEl, pools, ctx) {
  const rawPool = pools.dominoPool || [];
  if (rawPool.length === 0) {
    stageEl.innerHTML = `<div class="arcade-empty">No causal domino chains available in this selection. Switch scope to "Full Unit Syllabus".</div>`;
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isKs2 = String(ctx.unitId || '').toLowerCase().startsWith('ks2_');
  const MAX_LIVES = 5;
  const MAX_CHAINS_PER_RUN = 5;

  let destroyed = false;
  let mode = 'rebuild'; // 'rebuild' | 'broken'
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let lives = MAX_LIVES;
  let chainsCleared = 0;
  let attempts = 0;
  let correctActions = 0;
  let deck = [];
  let totalChains = 0;
  let chainIndex = 0;
  let currentChain = null;
  let firstTryCurrent = true;

  // Rebuild mode state
  let slotValues = []; // Array of stage objects or null
  let lockedMask = []; // Array of booleans
  let trayCards = []; // Array of stage objects
  let selectedSlotIdx = null;
  let cascadeState = 'idle'; // 'idle' | 'broken' | 'complete'
  let brokenAtIdx = -1;

  // Broken-link mode state
  let missingIdx = 1;
  let brokenOptions = [];
  let brokenSolved = false;
  let brokenWrongIds = new Set();

  let feedbackMsg = '';
  let feedbackTone = 'idle'; // idle | ok | err | warn
  let missedLog = [];
  let gameEnded = false;
  let dragState = null;
  let pb = getArcadePersonalBest(ctx.unitId, 'domino_chain', ctx.scope);

  function buildRunDeck() {
    const prioritized = prioritizeDeckWithWeakSpots(rawPool, ctx.unitId);
    return prioritized.slice(-Math.min(MAX_CHAINS_PER_RUN, prioritized.length));
  }

  function cancelDrag() {
    if (!dragState) return;
    if (dragState.ghostEl?.parentNode) {
      dragState.ghostEl.parentNode.removeChild(dragState.ghostEl);
    }
    dragState.sourceEl?.classList.remove('is-drag-origin');
    stageEl.querySelectorAll('.dc-slot.is-drop-hover').forEach((el) => {
      el.classList.remove('is-drop-hover');
    });
    dragState = null;
  }

  function startNewGame() {
    arcadeAudio.ensureContext();
    arcadeAudio.levelUp();
    cancelDrag();
    score = 0;
    streak = 0;
    bestStreak = 0;
    lives = MAX_LIVES;
    chainsCleared = 0;
    attempts = 0;
    correctActions = 0;
    missedLog = [];
    gameEnded = false;
    deck = buildRunDeck();
    totalChains = deck.length;
    chainIndex = 0;
    loadNextChain();
  }

  function setupCurrentChain() {
    if (!currentChain) return;
    cancelDrag();
    firstTryCurrent = true;
    cascadeState = 'idle';
    brokenAtIdx = -1;
    selectedSlotIdx = null;
    brokenSolved = false;
    brokenWrongIds = new Set();

    const stages = currentChain.stages || [];
    if (mode === 'broken') {
      missingIdx = stages.length >= 3 ? Math.floor(stages.length / 2) : 1;
      const targetStage = stages[missingIdx];
      const foils = (currentChain.brokenLinkFoils || [])
        .filter((f) => f.title.toLowerCase() !== targetStage.title.toLowerCase())
        .slice(0, 3);
      // Fallback to other stages in the same chain only if unit has 1 lesson
      if (foils.length < 3) {
        stages.forEach((st) => {
          if (
            foils.length < 3 &&
            st.stepIndex !== missingIdx &&
            !foils.some((f) => f.title.toLowerCase() === st.title.toLowerCase())
          ) {
            foils.push(st);
          }
        });
      }
      brokenOptions = shuffleList([targetStage, ...foils.slice(0, 3)]);
      feedbackTone = 'idle';
      feedbackMsg = isKs2
        ? 'Pick the missing story domino that links Before and After!'
        : 'Diagnose the missing causal link that connects the prior trigger to the consequence.';
      return;
    }

    // Rebuild mode
    slotValues = new Array(stages.length).fill(null);
    lockedMask = new Array(stages.length).fill(false);

    if (isKs2 && stages.length >= 3) {
      // Helpful KS2 scaffolding: lock Stage 1 as the starting trigger
      slotValues[0] = stages[0];
      lockedMask[0] = true;
      trayCards = shuffleList(stages.slice(1));
    } else {
      // Guarantee shuffled tray doesn't accidentally spawn already in exact 0..N-1 order
      let shuffled = shuffleList(stages);
      if (
        shuffled.length > 1 &&
        shuffled.every((s, idx) => s.stepIndex === idx)
      ) {
        [shuffled[0], shuffled[shuffled.length - 1]] = [
          shuffled[shuffled.length - 1],
          shuffled[0],
        ];
      }
      trayCards = shuffled;
    }

    feedbackTone = 'idle';
    feedbackMsg = isKs2
      ? 'Tap or drag the story dominoes into order, then hit Topple Dominoes!'
      : 'Snap the dominoes into cause-and-consequence order (1 → ' +
        stages.length +
        '), then trigger the chain.';
  }

  function loadNextChain() {
    if (deck.length === 0) {
      renderGameOver(true);
      return;
    }
    currentChain = deck.pop();
    chainIndex += 1;
    setupCurrentChain();
    render();
  }

  function recordChainMistake(reasonDetail) {
    if (!currentChain) return;
    const item = {
      id: `${currentChain.id}_${mode}`,
      q: currentChain.q,
      a: currentChain.a,
      options: [currentChain.a],
      explanation: reasonDetail || currentChain.explanation,
      source: currentChain.lessonTitle,
      unitId: ctx.unitId,
      unitTitle: currentChain.unitTitle,
      lessonIdx: currentChain.lessonIdx,
      blockIdx: currentChain.blockIdx,
      blockTitle: currentChain.blockTitle,
    };
    recordQuestionResult(item.id, false, {
      unitId: ctx.unitId,
      q: item.q,
      a: item.a,
      source: item.source,
    });
    const norm = normalizeMissedFact(item, ctx.unitId, ctx.unitData, currentChain.unitTitle);
    const existing = missedLog.find((m) => m.id === norm.id);
    if (existing) {
      existing.missCount = (existing.missCount || 1) + 1;
    } else {
      missedLog.push(norm);
    }
  }

  function placeTrayCardInSlot(cardId, explicitSlotIdx = null) {
    if (gameEnded || cascadeState === 'complete') return;
    const tIdx = trayCards.findIndex((c) => c.id === cardId);
    if (tIdx === -1) return;

    let targetIdx = explicitSlotIdx;
    if (targetIdx === null || targetIdx < 0 || targetIdx >= slotValues.length || lockedMask[targetIdx]) {
      if (selectedSlotIdx !== null && !lockedMask[selectedSlotIdx] && !slotValues[selectedSlotIdx]) {
        targetIdx = selectedSlotIdx;
      } else {
        targetIdx = slotValues.findIndex((v, i) => !v && !lockedMask[i]);
      }
    }
    if (targetIdx === -1) return;

    const card = trayCards[tIdx];
    trayCards.splice(tIdx, 1);

    // If replacing an existing unlocked card in that slot, return it to tray
    if (slotValues[targetIdx] && !lockedMask[targetIdx]) {
      trayCards.push(slotValues[targetIdx]);
    }
    slotValues[targetIdx] = card;
    selectedSlotIdx = null;
    cascadeState = 'idle';
    brokenAtIdx = -1;
    arcadeAudio.move();
    render();
  }

  function moveSlotCardToSlot(fromSlotIdx, toSlotIdx) {
    if (
      gameEnded ||
      cascadeState === 'complete' ||
      fromSlotIdx === toSlotIdx ||
      lockedMask[fromSlotIdx] ||
      lockedMask[toSlotIdx]
    ) {
      return;
    }
    const moving = slotValues[fromSlotIdx];
    if (!moving) return;
    slotValues[fromSlotIdx] = slotValues[toSlotIdx];
    slotValues[toSlotIdx] = moving;
    selectedSlotIdx = null;
    cascadeState = 'idle';
    brokenAtIdx = -1;
    arcadeAudio.move();
    render();
  }

  function returnSlotCardToTray(slotIdx) {
    if (gameEnded || cascadeState === 'complete') return;
    if (lockedMask[slotIdx] || !slotValues[slotIdx]) return;
    const card = slotValues[slotIdx];
    slotValues[slotIdx] = null;
    trayCards.push(card);
    selectedSlotIdx = null;
    cascadeState = 'idle';
    brokenAtIdx = -1;
    arcadeAudio.move();
    render();
  }

  function clearUnlockedSlots() {
    if (gameEnded || cascadeState === 'complete') return;
    let moved = false;
    slotValues.forEach((card, idx) => {
      if (card && !lockedMask[idx]) {
        trayCards.push(card);
        slotValues[idx] = null;
        moved = true;
      }
    });
    if (moved) {
      selectedSlotIdx = null;
      cascadeState = 'idle';
      brokenAtIdx = -1;
      arcadeAudio.move();
      render();
    }
  }

  function triggerCascade() {
    if (gameEnded || cascadeState === 'complete') return;
    if (slotValues.some((v) => !v)) return;

    attempts += 1;
    const n = slotValues.length;
    let firstMismatch = -1;
    const newLocked = [...lockedMask];

    for (let i = 0; i < n; i++) {
      if (slotValues[i].stepIndex === i) {
        newLocked[i] = true;
      } else if (firstMismatch === -1) {
        firstMismatch = i;
      }
    }

    if (firstMismatch === -1) {
      // Full causal chain achieved!
      lockedMask = new Array(n).fill(true);
      cascadeState = 'complete';
      correctActions += 1;
      chainsCleared += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;

      const pts = 180 + (firstTryCurrent ? 90 : 0) + Math.min(streak, 6) * 30;
      score += pts;
      arcadeAudio.levelUp();
      recordQuestionResult(`${currentChain.id}_${mode}`, true, { unitId: ctx.unitId });

      feedbackTone = 'ok';
      feedbackMsg = isKs2
        ? `Timber! Every story domino toppled in order (+${pts} pts)!`
        : `Domino cascade complete! All ${n} causal links verified (+${pts} pts).`;
      render();
      return;
    }

    // Broken link: lock exact matches, bounce misplaced ones back to tray
    firstTryCurrent = false;
    streak = 0;
    lives = Math.max(0, lives - 1);
    cascadeState = 'broken';
    brokenAtIdx = firstMismatch;
    lockedMask = newLocked;

    const bounced = [];
    for (let i = 0; i < n; i++) {
      if (!lockedMask[i] && slotValues[i]) {
        bounced.push(slotValues[i]);
        slotValues[i] = null;
      }
    }
    trayCards = [...trayCards, ...bounced];
    arcadeAudio.wrong();

    const expectedTitle = currentChain.stages[firstMismatch]?.title || `Step ${firstMismatch + 1}`;
    recordChainMistake(`Chain broke at Step ${firstMismatch + 1} (${expectedTitle}). ${currentChain.explanation}`);

    feedbackTone = 'err';
    feedbackMsg = `Chain broke at Step ${firstMismatch + 1}! Green dominoes stay locked — reorder the remaining ${bounced.length} links.`;

    if (lives <= 0) {
      render();
      setTimeout(() => {
        if (!destroyed) renderGameOver(false);
      }, 750);
      return;
    }

    render();
  }

  function handleBrokenOptionClick(stageId) {
    if (gameEnded || brokenSolved || !currentChain) return;
    const chosen = brokenOptions.find((o) => o.id === stageId);
    const target = currentChain.stages[missingIdx];
    if (!chosen || !target) return;

    attempts += 1;
    if (chosen.id === target.id) {
      brokenSolved = true;
      correctActions += 1;
      chainsCleared += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;

      const pts = 140 + (brokenWrongIds.size === 0 ? 50 : 0) + Math.min(streak, 6) * 25;
      score += pts;
      arcadeAudio.levelUp();
      recordQuestionResult(`${currentChain.id}_broken`, true, { unitId: ctx.unitId });

      feedbackTone = 'ok';
      feedbackMsg = `Link repaired! "${target.title}" — ${target.connective} (+${pts} pts)`;
      render();
      return;
    }

    brokenWrongIds.add(chosen.id);
    streak = 0;
    lives = Math.max(0, lives - 1);
    arcadeAudio.wrong();
    recordChainMistake(`Missing Step ${missingIdx + 1}: "${target.title}". ${target.summary}`);

    feedbackTone = 'err';
    feedbackMsg = `Not "${chosen.title}" — check how Step ${missingIdx} triggers Step ${missingIdx + 2}!`;

    if (lives <= 0) {
      render();
      setTimeout(() => {
        if (!destroyed) renderGameOver(false);
      }, 750);
      return;
    }

    render();
  }

  function startPointerDrag(e, payload) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (gameEnded || cascadeState === 'complete') return;

    const sourceEl = e.currentTarget;
    const startX = e.clientX;
    const startY = e.clientY;
    const rect = sourceEl.getBoundingClientRect();
    let moved = false;
    let ghostEl = null;

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 8) return;

      if (!moved) {
        moved = true;
        sourceEl.classList.add('is-drag-origin');
        ghostEl = sourceEl.cloneNode(true);
        ghostEl.classList.remove('is-drag-origin');
        ghostEl.classList.add('dc-drag-ghost');
        ghostEl.style.width = `${Math.min(rect.width, 260)}px`;
        ghostEl.style.left = `${ev.clientX - Math.min(rect.width, 260) / 2}px`;
        ghostEl.style.top = `${ev.clientY - rect.height / 2}px`;
        document.body.appendChild(ghostEl);
        dragState = { ghostEl, sourceEl };
      } else if (ghostEl) {
        ghostEl.style.left = `${ev.clientX - ghostEl.offsetWidth / 2}px`;
        ghostEl.style.top = `${ev.clientY - ghostEl.offsetHeight / 2}px`;
      }

      // Highlight hovered slot
      stageEl.querySelectorAll('.dc-slot').forEach((slotEl) => {
        const idx = parseInt(slotEl.dataset.slotIdx, 10);
        if (lockedMask[idx]) return;
        const r = slotEl.getBoundingClientRect();
        const over =
          ev.clientX >= r.left &&
          ev.clientX <= r.right &&
          ev.clientY >= r.top &&
          ev.clientY <= r.bottom;
        slotEl.classList.toggle('is-drop-hover', over);
      });
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };

    const onCancel = () => {
      cleanup();
      cancelDrag();
    };

    const onUp = (ev) => {
      cleanup();
      if (!moved) {
        cancelDrag();
        if (payload.from === 'tray') {
          placeTrayCardInSlot(payload.cardId, null);
        } else if (payload.from === 'slot') {
          returnSlotCardToTray(payload.slotIdx);
        }
        return;
      }

      let droppedIdx = null;
      stageEl.querySelectorAll('.dc-slot').forEach((slotEl) => {
        const idx = parseInt(slotEl.dataset.slotIdx, 10);
        if (lockedMask[idx]) return;
        const r = slotEl.getBoundingClientRect();
        if (
          ev.clientX >= r.left &&
          ev.clientX <= r.right &&
          ev.clientY >= r.top &&
          ev.clientY <= r.bottom
        ) {
          droppedIdx = idx;
        }
      });

      cancelDrag();
      if (droppedIdx !== null) {
        if (payload.from === 'tray') {
          placeTrayCardInSlot(payload.cardId, droppedIdx);
        } else if (payload.from === 'slot') {
          moveSlotCardToSlot(payload.slotIdx, droppedIdx);
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  }

  function render() {
    if (destroyed || !currentChain) return;

    const heartsHtml = Array.from({ length: MAX_LIVES }, (_, i) => {
      const alive = i < lives;
      return `<i class="fa-solid fa-link dc-life-icon ${alive ? 'alive' : 'lost'}" aria-hidden="true"></i>`;
    }).join('');

    const feedbackClass =
      feedbackTone === 'ok'
        ? 'tlb-banner ok'
        : feedbackTone === 'err'
          ? 'tlb-banner err'
          : 'tlb2-feedback-idle';

    let workspaceHtml = '';

    if (mode === 'rebuild') {
      const allFilled = slotValues.every(Boolean);
      const isDone = cascadeState === 'complete';
      const isLast = deck.length === 0;

      const slotsHtml = slotValues
        .map((card, idx) => {
          const isLocked = lockedMask[idx];
          const isBroken = cascadeState === 'broken' && brokenAtIdx === idx;
          const isTarget = !card && selectedSlotIdx === idx;
          const toppleDelay = prefersReducedMotion ? 0 : idx * 90;

          const bridgeHtml =
            idx < slotValues.length - 1
              ? `
                <div class="dc-bridge ${isLocked && lockedMask[idx + 1] ? 'is-active' : ''}">
                  <i class="fa-solid fa-arrow-right dc-bridge-arrow" aria-hidden="true"></i>
                  ${
                    isLocked && card?.connective
                      ? `<span class="dc-bridge-label">${escHtml(card.connective)}</span>`
                      : ''
                  }
                </div>
              `
              : '';

          if (card) {
            return `
              <div class="dc-slot-node">
                <div
                  class="dc-slot is-filled ${isLocked ? 'is-locked' : 'is-placed'} ${isDone ? 'is-toppled' : ''}"
                  style="--dc-delay: ${toppleDelay}ms;"
                  data-slot-idx="${idx}"
                  ${!isLocked && !isDone ? 'tabindex="0" role="button"' : ''}
                  aria-label="Step ${idx + 1}: ${escHtml(card.title)}${isLocked ? ' (Locked)' : ' (Click to remove)'}"
                >
                  <div class="dc-domino-pips" aria-hidden="true">
                    <span class="dc-step-num">STEP ${idx + 1}</span>
                    ${
                      isLocked && card.dateDisplay
                        ? `<span class="dc-date-chip">${escHtml(card.dateDisplay)}</span>`
                        : `<span class="dc-pip-dots">•••</span>`
                    }
                  </div>
                  <h4 class="dc-domino-title">${escHtml(card.title)}</h4>
                  <p class="dc-domino-summary">${escHtml(card.summary)}</p>
                  ${
                    !isLocked && !isDone
                      ? `<span class="dc-remove-hint"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Tap to swap</span>`
                      : `<span class="dc-locked-badge"><i class="fa-solid fa-lock" aria-hidden="true"></i> Verified Link</span>`
                  }
                </div>
                ${bridgeHtml}
              </div>
            `;
          }

          return `
            <div class="dc-slot-node">
              <button
                type="button"
                class="dc-slot is-empty ${isBroken ? 'is-broken-flash' : ''} ${isTarget ? 'is-target' : ''}"
                data-slot-idx="${idx}"
                aria-label="Empty slot for Step ${idx + 1}"
              >
                <span class="dc-empty-num">${idx + 1}</span>
                <span class="dc-empty-label">${
                  idx === 0
                    ? isKs2
                      ? 'First Domino'
                      : 'Opening Trigger'
                    : idx === slotValues.length - 1
                      ? 'Final Outcome'
                      : `Link ${idx + 1}`
                }</span>
                <span class="dc-empty-cue">${isTarget ? 'Selected — pick domino below' : 'Drop or tap domino'}</span>
              </button>
              ${bridgeHtml}
            </div>
          `;
        })
        .join('');

      const trayHtml = trayCards
        .map(
          (card, idx) => `
          <button
            type="button"
            class="dc-tray-card"
            data-card-id="${escHtml(card.id)}"
            data-tray-idx="${idx}"
          >
            <div class="dc-tray-card-top">
              <span class="dc-tray-key">${idx + 1}</span>
              <span class="dc-tray-grip"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>
            </div>
            <strong class="dc-tray-title">${escHtml(card.title)}</strong>
            <span class="dc-tray-summary">${escHtml(card.summary)}</span>
          </button>
        `,
        )
        .join('');

      workspaceHtml = `
        <div class="dc-chain-header">
          <div>
            <span class="dc-chain-kicker">${isKs2 ? 'STORY CAUSE & EFFECT' : 'CAUSAL SPINE (AO2)'}</span>
            <h2>${escHtml(currentChain.chainTitle)}</h2>
          </div>
          <div class="dc-chain-actions">
            ${
              !isDone
                ? `
                  <button type="button" class="arcade-btn-ghost dc-clear-btn" id="dc-clear-btn" ${slotValues.some((v, i) => v && !lockedMask[i]) ? '' : 'disabled'}>
                    <i class="fa-solid fa-eraser" aria-hidden="true"></i> Reset Unlocked
                  </button>
                  <button type="button" class="arcade-btn-primary dc-trigger-btn ${allFilled ? 'is-ready' : ''}" id="dc-trigger-btn" ${allFilled ? '' : 'disabled'}>
                    <i class="fa-solid fa-bolt" aria-hidden="true"></i> ${isKs2 ? 'Topple Dominoes!' : 'Trigger Dominoes!'}
                  </button>
                `
                : `
                  <button type="button" class="arcade-btn-primary" id="dc-next-btn">
                    <span>${isLast ? (isKs2 ? 'See Final Score' : 'View Causation Report') : (isKs2 ? 'Next Story Chain' : 'Next Causal Chain')}</span>
                    <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                  </button>
                `
            }
          </div>
        </div>

        <div class="dc-track" role="region" aria-label="Causal Domino Track">
          ${slotsHtml}
        </div>

        <section class="dc-tray-section" aria-label="Available Dominoes">
          ${
            isDone
              ? `<div class="dc-tray-complete"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Full causal cascade verified from Trigger to Outcome!</div>`
              : trayCards.length === 0
                ? `<div class="dc-tray-ready"><i class="fa-solid fa-hand-pointer" aria-hidden="true"></i> All dominoes placed! Click <strong>${isKs2 ? 'Topple Dominoes!' : 'Trigger Dominoes!'}</strong> (or press <kbd>Enter</kbd>) to test your chain.</div>`
                : `
                  <div class="dc-tray-head">
                    <span><i class="fa-solid fa-layer-group" aria-hidden="true"></i> Shuffled Dominoes (${trayCards.length} left) — tap or drag onto track<span class="dc-kbd-hint"> (keys 1–${trayCards.length})</span></span>
                  </div>
                  <div class="dc-tray-grid">${trayHtml}</div>
                `
          }
        </section>
      `;
    } else {
      // Broken Link Blitz Mode
      const stages = currentChain.stages || [];
      const isLast = deck.length === 0;
      const trackHtml = stages
        .map((st, idx) => {
          const isMissing = idx === missingIdx;
          const showSolvedCard = isMissing && brokenSolved;
          const bridgeHtml =
            idx < stages.length - 1
              ? `<div class="dc-bridge ${brokenSolved || idx < missingIdx - 1 || idx > missingIdx ? 'is-active' : ''}">
                  <i class="fa-solid fa-arrow-right dc-bridge-arrow" aria-hidden="true"></i>
                  ${(brokenSolved || !isMissing) && st.connective ? `<span class="dc-bridge-label">${escHtml(st.connective)}</span>` : ''}
                </div>`
              : '';

          if (isMissing && !showSolvedCard) {
            return `
              <div class="dc-slot-node">
                <div class="dc-slot is-empty is-target">
                  <span class="dc-empty-num">?</span>
                  <span class="dc-empty-label">BROKEN LINK (STEP ${idx + 1})</span>
                  <span class="dc-empty-cue">Pick the missing domino below</span>
                </div>
                ${bridgeHtml}
              </div>
            `;
          }

          return `
            <div class="dc-slot-node">
              <div class="dc-slot is-filled is-locked ${brokenSolved ? 'is-toppled' : ''}" style="--dc-delay: ${prefersReducedMotion ? 0 : idx * 80}ms;">
                <div class="dc-domino-pips" aria-hidden="true">
                  <span class="dc-step-num">STEP ${idx + 1}</span>
                  ${st.dateDisplay ? `<span class="dc-date-chip">${escHtml(st.dateDisplay)}</span>` : ''}
                </div>
                <h4 class="dc-domino-title">${escHtml(st.title)}</h4>
                <p class="dc-domino-summary">${escHtml(st.summary)}</p>
              </div>
              ${bridgeHtml}
            </div>
          `;
        })
        .join('');

      workspaceHtml = `
        <div class="dc-chain-header">
          <div>
            <span class="dc-chain-kicker">BROKEN LINK DIAGNOSIS</span>
            <h2>${escHtml(currentChain.chainTitle)}</h2>
          </div>
          ${
            brokenSolved
              ? `<button type="button" class="arcade-btn-primary" id="dc-next-btn">
                  <span>${isLast ? 'View Causation Report' : 'Next Broken Link'}</span>
                  <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </button>`
              : ''
          }
        </div>

        <div class="dc-track" role="region" aria-label="Broken Link Causal Track">
          ${trackHtml}
        </div>

        <section class="dc-tray-section" aria-label="Missing Link Choices">
          <div class="dc-tray-head">
            <span><i class="fa-solid fa-puzzle-piece" aria-hidden="true"></i> Choose the missing Step ${missingIdx + 1} domino (keys 1–${brokenOptions.length}):</span>
          </div>
          <div class="dc-broken-opts">
            ${brokenOptions
              .map((opt, idx) => {
                const isTarget = opt.id === stages[missingIdx]?.id;
                const isWrong = brokenWrongIds.has(opt.id);
                const stateCls =
                  brokenSolved && isTarget ? 'is-right' : isWrong ? 'is-wrong' : '';
                return `
                  <button
                    type="button"
                    class="dc-broken-opt ${stateCls}"
                    data-broken-id="${escHtml(opt.id)}"
                    ${brokenSolved || isWrong ? 'disabled' : ''}
                  >
                    <span class="dc-tray-key">${idx + 1}</span>
                    <div class="dc-broken-opt-copy">
                      <strong>${escHtml(opt.title)}</strong>
                      <span>${escHtml(opt.summary)}</span>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </section>
      `;
    }

    stageEl.innerHTML = `
      <div class="dc-arena">
        <div class="tlb2-hud dc-hud">
          <div class="tlb2-hud-stats">
            <div class="tlb2-stat"><span>Chain</span><strong>${chainIndex}/${totalChains}</strong></div>
            <div class="tlb2-stat"><span>Score</span><strong class="cyan">${score.toLocaleString()}</strong></div>
            <div class="tlb2-stat"><span>Cleared</span><strong class="green">${chainsCleared}/${totalChains}</strong></div>
            <div class="tlb2-stat"><span>Streak</span><strong class="amber">${streak}🔥</strong></div>
            <div class="tlb2-stat"><span>Best</span><strong>${Math.max(pb, score).toLocaleString()}</strong></div>
          </div>
          <div class="tlb2-hud-right">
            <div class="dc-mode-switch" role="group" aria-label="Domino Chain Mode">
              <button type="button" class="tlb-chill-btn ${mode === 'rebuild' ? 'active' : ''}" data-dc-mode="rebuild">
                <i class="fa-solid fa-layer-group" aria-hidden="true"></i> Rebuild Chain
              </button>
              <button type="button" class="tlb-chill-btn ${mode === 'broken' ? 'active' : ''}" data-dc-mode="broken">
                <i class="fa-solid fa-link-slash" aria-hidden="true"></i> Broken Link
              </button>
            </div>
            <div class="dc-lives-meter" title="Chain Integrity Remaining (${lives}/${MAX_LIVES})" aria-label="Chain integrity remaining: ${lives} of ${MAX_LIVES}">
              ${heartsHtml}
            </div>
          </div>
        </div>

        <div class="dc-feedback-slot" role="status" aria-live="polite">
          <div class="${feedbackClass}">${escHtml(feedbackMsg)}</div>
        </div>

        <div class="dc-workspace">
          ${workspaceHtml}
        </div>
      </div>
    `;

    // Mode switcher
    stageEl.querySelectorAll('[data-dc-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.dcMode;
        if (!nextMode || nextMode === mode) return;
        mode = nextMode;
        arcadeAudio.move();
        setupCurrentChain();
        render();
      });
    });

    if (mode === 'rebuild') {
      let lastPointerTapTs = 0;

      // Tray domino pointer drag & 1-tap (plus synthetic/keyboard click fallback)
      stageEl.querySelectorAll('.dc-tray-card').forEach((cardEl) => {
        cardEl.addEventListener('pointerdown', (e) => {
          lastPointerTapTs = Date.now();
          startPointerDrag(e, { from: 'tray', cardId: cardEl.dataset.cardId });
        });
        cardEl.addEventListener('click', () => {
          if (Date.now() - lastPointerTapTs < 400) return;
          placeTrayCardInSlot(cardEl.dataset.cardId, null);
        });
      });

      // Placed unlocked slot domino pointer drag & 1-tap removal (plus click fallback)
      stageEl.querySelectorAll('.dc-slot.is-placed').forEach((slotEl) => {
        const sIdx = parseInt(slotEl.dataset.slotIdx, 10);
        slotEl.addEventListener('pointerdown', (e) => {
          lastPointerTapTs = Date.now();
          startPointerDrag(e, { from: 'slot', slotIdx: sIdx });
        });
        slotEl.addEventListener('click', () => {
          if (Date.now() - lastPointerTapTs < 400) return;
          returnSlotCardToTray(sIdx);
        });
      });

      // Empty slot click -> select target slot
      stageEl.querySelectorAll('.dc-slot.is-empty').forEach((slotEl) => {
        slotEl.addEventListener('click', () => {
          const sIdx = parseInt(slotEl.dataset.slotIdx, 10);
          selectedSlotIdx = selectedSlotIdx === sIdx ? null : sIdx;
          arcadeAudio.move();
          render();
        });
      });

      stageEl.querySelector('#dc-clear-btn')?.addEventListener('click', clearUnlockedSlots);
      stageEl.querySelector('#dc-trigger-btn')?.addEventListener('click', triggerCascade);
    } else {
      stageEl.querySelectorAll('.dc-broken-opt').forEach((btn) => {
        btn.addEventListener('click', () => handleBrokenOptionClick(btn.dataset.brokenId));
      });
    }

    stageEl.querySelector('#dc-next-btn')?.addEventListener('click', () => {
      arcadeAudio.move();
      loadNextChain();
    });
  }

  function renderGameOver(clearedAll) {
    gameEnded = true;
    cancelDrag();
    if (clearedAll) arcadeAudio.levelUp();
    else arcadeAudio.gameOver();

    const { isNewBest, best } = saveArcadePersonalBest(ctx.unitId, 'domino_chain', ctx.scope, score);
    ctx.onRoundComplete?.();
    pb = best;

    const acc = attempts > 0 ? Math.round((correctActions / attempts) * 100) : 0;

    stageEl.innerHTML = `
      <div class="arcade-result-panel" style="max-width:860px;margin:0 auto;width:100%;">
        <div style="font-size:2.6rem;margin-bottom:6px;">${clearedAll ? '⛓️' : isNewBest ? '🏆' : '🧱'}</div>
        <h3>${
          clearedAll
            ? isNewBest
              ? 'New Causation Record!'
              : isKs2
                ? 'All Story Dominoes Toppled!'
                : 'Causal Mastery Complete!'
            : 'Chain Integrity Broken'
        }</h3>
        <div class="arcade-gameover-stats">
          <div><span>Score</span><strong>${score.toLocaleString()}</strong></div>
          <div><span>Chains Cleared</span><strong>${chainsCleared}/${totalChains}</strong></div>
          <div><span>Accuracy</span><strong>${acc}%</strong></div>
          <div><span>Best Streak</span><strong>${bestStreak}🔥</strong></div>
          <div><span>Personal Best</span><strong>${best.toLocaleString()}</strong></div>
        </div>

        ${renderTopMissedDebriefHTML(missedLog, { showZeroState: chainsCleared > 0 || attempts > 0 })}

        <button type="button" class="arcade-btn-primary" id="dc-replay-btn">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> ${isKs2 ? 'Play Story Dominoes Again' : 'Build New Chains'}
        </button>
      </div>
    `;

    wireTopMissedDebriefHandlers(stageEl, missedLog);
    stageEl.querySelector('#dc-replay-btn')?.addEventListener('click', startNewGame);
  }

  const onKeyDown = (e) => {
    if (destroyed || gameEnded) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.key === 'Escape') {
      if (dragState) {
        e.preventDefault();
        cancelDrag();
        return;
      }
      if (selectedSlotIdx !== null) {
        e.preventDefault();
        selectedSlotIdx = null;
        render();
      }
      return;
    }

    if (mode === 'broken') {
      if (brokenSolved) return;
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= brokenOptions.length) {
        e.preventDefault();
        handleBrokenOptionClick(brokenOptions[num - 1].id);
      }
      return;
    }

    if (cascadeState === 'complete') return;

    const num = parseInt(e.key, 10);
    if (!isNaN(num) && num >= 1 && num <= trayCards.length) {
      e.preventDefault();
      placeTrayCardInSlot(trayCards[num - 1].id, null);
      return;
    }

    if (e.key === 'Backspace') {
      for (let i = slotValues.length - 1; i >= 0; i--) {
        if (slotValues[i] && !lockedMask[i]) {
          e.preventDefault();
          returnSlotCardToTray(i);
          break;
        }
      }
      return;
    }

    if (e.key === 'Enter' && slotValues.every(Boolean)) {
      e.preventDefault();
      triggerCascade();
    }
  };

  window.addEventListener('keydown', onKeyDown);
  startNewGame();

  return () => {
    destroyed = true;
    cancelDrag();
    window.removeEventListener('keydown', onKeyDown);
  };
}
