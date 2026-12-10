/**
 * Timeline Blitz 2.0 — Full-Screen Horizontal Chronology Track
 *
 * Features:
 *  - Horizontal scrollable chronology axis with magnetic expanding insertion slots
 *  - Pointer drag-and-drop (single pointerId capture, edge auto-scroll, Escape cancel, FLIP animations)
 *  - 1-click slot placement & full keyboard navigation (1–9, ArrowLeft/ArrowRight + Enter/Space)
 *  - Full BC/BCE & Early AD chronology support via arcade_data_adapter.js
 *  - Spaced-repetition Weak-Spot seeding + Top-5 Missed Facts Debrief with narrative deep-links
 */

import { arcadeAudio, getArcadePersonalBest, saveArcadePersonalBest } from '../arcade_audio.js';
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

export function mountTimelineBlitz(stageEl, pools, ctx) {
  const rawPool = pools.timelinePool || [];
  if (rawPool.length < 3) {
    stageEl.innerHTML = `<div class="arcade-empty">Not enough dated milestones in this selection for Timeline Blitz. Switch scope to "Full Unit Syllabus".</div>`;
    return () => {};
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let destroyed = false;
  let timerInterval = null;
  let dealTimeout = null;
  const isSensitiveUnit = new Set(['weimar_nazi_germany', 'aqa_germany', 'the_shoah']).has(
    String(ctx.unitId || '').toLowerCase(),
  );
  let chillMode = isSensitiveUnit;
  let activeEraId = 'all';

  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let lives = 3;
  let correctCount = 0;
  let attemptCount = 0;
  let totalCards = 0;
  let placedChain = [];
  let expandedCardIds = new Set();
  let drawDeck = [];
  let missedLog = [];
  let activeCard = null;
  let maxTime = 18;
  let timeLeft = 18;
  let roundLocked = false;
  let gameEnded = false;
  let keyboardSlotIdx = null;
  let pb = getArcadePersonalBest(ctx.unitId, 'timeline', ctx.scope);

  // Drag state
  let dragState = null;

  // Persistent DOM refs (mounted once per run)
  let arenaEl = null;
  let railEl = null;
  let deckZoneEl = null;
  let feedbackEl = null;
  let minimapEl = null;
  let panLeftBtn = null;
  let panRightBtn = null;

  const eligibleEras = (pools.timelineEras || []).filter((era) => {
    const cnt = rawPool.filter((m) => m.eraId === era.id).length;
    return cnt >= 4;
  });

  function buildFreshDeck() {
    const seenNumeric = new Set();
    const uniqueByYear = [];
    const eraFiltered =
      activeEraId !== 'all' ? rawPool.filter((m) => m.eraId === activeEraId) : rawPool;
    const sourceList = eraFiltered.length >= 4 ? eraFiltered : rawPool;
    for (const m of sourceList) {
      if (!seenNumeric.has(m.baseYear)) {
        seenNumeric.add(m.baseYear);
        uniqueByYear.push(m);
      }
    }
    return prioritizeDeckWithWeakSpots(uniqueByYear, ctx.unitId);
  }

  function clearTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function clearPendingDeal() {
    if (dealTimeout) {
      clearTimeout(dealTimeout);
      dealTimeout = null;
    }
  }

  function cancelDrag(animateSnapBack = true) {
    if (!dragState) return;
    const { cardEl, rafId, pointerId } = dragState;
    if (rafId) cancelAnimationFrame(rafId);
    if (cardEl) {
      cardEl.classList.remove('is-lifted');
      if (pointerId !== null && cardEl.hasPointerCapture?.(pointerId)) {
        try {
          cardEl.releasePointerCapture(pointerId);
        } catch (_) {}
      }
      if (animateSnapBack && !prefersReducedMotion && cardEl.style.transform) {
        const currentTransform = cardEl.style.transform;
        cardEl.style.transform = '';
        cardEl.animate?.([{ transform: currentTransform }, { transform: 'none' }], {
          duration: 200,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        });
      } else {
        cardEl.style.transform = '';
      }
    }
    arenaEl?.classList.remove('is-dragging');
    dragState = null;
    setTargetSlotHighlight(null);
  }

  function setTargetSlotHighlight(slotIdx) {
    if (!railEl) return;
    railEl.querySelectorAll('.tlb2-slot').forEach((btn) => {
      const idx = parseInt(btn.dataset.slot, 10);
      btn.classList.toggle('is-target', slotIdx !== null && idx === slotIdx);
    });
  }

  function updateFuseVisual() {
    const clockEl = stageEl.querySelector('#tlb2-clock');
    const barEl = stageEl.querySelector('#tlb2-fuse-fill');
    const trackEl = stageEl.querySelector('#tlb2-fuse-track');
    if (clockEl) {
      clockEl.textContent = chillMode ? '∞ Chill' : `${timeLeft}s`;
      clockEl.style.color = !chillMode && timeLeft <= 4 ? '#f87171' : '#38bdf8';
    }
    if (trackEl) {
      trackEl.classList.toggle('is-chill', chillMode);
    }
    if (barEl) {
      const pct = chillMode ? 100 : Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));
      barEl.style.width = `${pct}%`;
      barEl.classList.toggle('warn', !chillMode && timeLeft <= 7 && timeLeft > 3);
      barEl.classList.toggle('danger', !chillMode && timeLeft <= 3);
    }
  }

  function startTimer() {
    clearTimer();
    maxTime = Math.max(10, 18 - Math.floor(placedChain.length / 4));
    timeLeft = maxTime;
    updateFuseVisual();
    if (chillMode) return;

    timerInterval = setInterval(() => {
      if (destroyed || roundLocked || gameEnded) return;
      timeLeft -= 1;
      updateFuseVisual();
      if (timeLeft <= 3 && timeLeft > 0) arcadeAudio.tick();
      if (timeLeft <= 0) {
        clearTimer();
        cancelDrag(false);
        handleSlotChoice(-1, true);
      }
    }, 1000);
  }

  function formatYearAwareSlotLabel(slotIdx) {
    if (placedChain.length === 0) return 'Place Here';
    if (slotIdx === 0) return `Before ${placedChain[0].dateDisplay}`;
    if (slotIdx === placedChain.length) {
      return `After ${placedChain[placedChain.length - 1].dateDisplay}`;
    }
    return `${placedChain[slotIdx - 1].dateDisplay} – ${placedChain[slotIdx].dateDisplay}`;
  }

  function createSlotElement(slotIdx) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tlb2-slot';
    btn.dataset.slot = String(slotIdx);
    const keyHint = slotIdx < 9 ? `<kbd>${slotIdx + 1}</kbd>` : '';
    btn.innerHTML = `
      <span class="tlb2-slot-icon" aria-hidden="true"><i class="fa-solid fa-plus"></i></span>
      <span class="tlb2-slot-label">${escHtml(formatYearAwareSlotLabel(slotIdx))}</span>
      <span class="tlb2-slot-cue">Place ${keyHint}</span>
    `;
    btn.addEventListener('click', () => {
      if (roundLocked || !activeCard) return;
      handleSlotChoice(parseInt(btn.dataset.slot, 10), false);
    });
    return btn;
  }

  function createNodeCardElement(card, popText = '') {
    const el = document.createElement('article');
    el.className = `tlb2-node-card ${card.justPlaced ? (card.wasWrong ? 'wrong-reveal' : 'fresh-lock') : ''}`;
    el.dataset.cardId = card.id;
    const isExpanded = expandedCardIds.has(card.id);

    el.innerHTML = `
      ${
        popText
          ? `<div class="tlb2-score-pop ${card.wasWrong ? 'err' : 'ok'}">${escHtml(popText)}</div>`
          : ''
      }
      <div class="tlb2-node-head">
        <span class="tlb2-date-pill">${escHtml(card.dateDisplay)}</span>
        ${card.eraLabel ? `<span class="tlb2-node-era">${escHtml(card.eraLabel)}</span>` : ''}
        ${
          card.detail || card.bridgeToNext
            ? `<button type="button" class="tlb2-node-note-btn" aria-expanded="${isExpanded ? 'true' : 'false'}" title="Toggle event note &amp; causal link" aria-label="Toggle event note">
                 <i class="fa-solid ${isExpanded ? 'fa-chevron-up' : 'fa-circle-info'}" aria-hidden="true"></i>
               </button>`
            : ''
        }
      </div>
      <h4 class="tlb2-node-title">${escHtml(card.title)}</h4>
      ${card.detail && isExpanded ? `<p class="tlb2-node-detail">${escHtml(card.detail)}</p>` : ''}
      ${card.bridgeToNext && isExpanded ? `<p class="tlb2-node-bridge"><strong>Leads to &rarr;</strong> ${escHtml(card.bridgeToNext)}</p>` : ''}
    `;

    el.querySelector('.tlb2-node-note-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (expandedCardIds.has(card.id)) expandedCardIds.delete(card.id);
      else expandedCardIds.add(card.id);
      const nowOpen = expandedCardIds.has(card.id);
      const btn = e.currentTarget;
      btn.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = `fa-solid ${nowOpen ? 'fa-chevron-up' : 'fa-circle-info'}`;
      }
      const existingDetail = el.querySelector('.tlb2-node-detail');
      const existingBridge = el.querySelector('.tlb2-node-bridge');
      if (nowOpen) {
        if (!existingDetail && card.detail) {
          const p = document.createElement('p');
          p.className = 'tlb2-node-detail';
          p.textContent = card.detail;
          el.appendChild(p);
        }
        if (!existingBridge && card.bridgeToNext) {
          const b = document.createElement('p');
          b.className = 'tlb2-node-bridge';
          b.innerHTML = `<strong>Leads to &rarr;</strong> ${escHtml(card.bridgeToNext)}`;
          el.appendChild(b);
        }
      } else {
        existingDetail?.remove();
        existingBridge?.remove();
      }
    });

    return el;
  }

  function updatePanButtons() {
    if (!railEl || !panLeftBtn || !panRightBtn) return;
    const maxScroll = Math.max(0, railEl.scrollWidth - railEl.clientWidth);
    panLeftBtn.disabled = railEl.scrollLeft <= 6;
    panRightBtn.disabled = railEl.scrollLeft >= maxScroll - 6;
  }

  function updateHudAndMinimap() {
    const mult = Math.min(5, 1 + Math.floor(streak / 3));
    const scoreEl = stageEl.querySelector('#tlb2-score');
    const chainEl = stageEl.querySelector('#tlb2-chain');
    const streakEl = stageEl.querySelector('#tlb2-streak');
    const livesEl = stageEl.querySelector('#tlb2-lives');
    const spanEl = stageEl.querySelector('#tlb2-span');
    const bestEl = stageEl.querySelector('#tlb2-best');
    const chillBtn = stageEl.querySelector('#tlb2-chill-btn');

    if (scoreEl) scoreEl.textContent = score.toLocaleString();
    if (chainEl) chainEl.textContent = `${placedChain.length} / ${totalCards + 1}`;
    if (streakEl) streakEl.textContent = mult > 1 ? `${streak}🔥 (${mult}×)` : `${streak}🔥`;
    if (livesEl) {
      livesEl.innerHTML = Array.from({ length: 3 }, (_, idx) => {
        const alive = idx < lives;
        return `<i class="fa-solid fa-heart tlb2-heart ${alive ? 'alive' : 'lost'}" aria-hidden="true"></i>`;
      }).join('');
    }
    if (spanEl && placedChain.length > 0) {
      const first = placedChain[0].dateDisplay;
      const last = placedChain[placedChain.length - 1].dateDisplay;
      spanEl.textContent = first === last ? first : `${first} → ${last}`;
    }
    if (bestEl) bestEl.textContent = Math.max(pb, score).toLocaleString();
    if (chillBtn) {
      chillBtn.classList.toggle('active', chillMode);
      chillBtn.innerHTML = `<i class="fa-solid ${chillMode ? 'fa-mug-hot' : 'fa-bolt'}" aria-hidden="true"></i> ${chillMode ? 'Chill: ON' : 'Timed'}`;
    }

    if (minimapEl) {
      minimapEl.innerHTML = placedChain
        .map((c, idx) => {
          const cls = c.wasWrong ? 'is-err' : 'is-ok';
          const newest = c.justPlaced ? 'is-newest' : '';
          return `<button type="button" class="tlb2-pip ${cls} ${newest}" data-pip-idx="${idx}" title="${escHtml(c.dateDisplay)}: ${escHtml(c.title)}">${escHtml(c.dateDisplay)}</button>`;
        })
        .join('');
      minimapEl.querySelectorAll('.tlb2-pip').forEach((pip) => {
        pip.addEventListener('click', () => {
          const idx = parseInt(pip.dataset.pipIdx, 10);
          const cards = railEl?.querySelectorAll('.tlb2-node-card');
          const target = cards?.[idx];
          target?.scrollIntoView({
            inline: 'center',
            block: 'nearest',
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        });
      });
    }
  }

  function renderRail({ animateFlip = false, scrollTargetId = null, popMap = null } = {}) {
    if (!railEl) return;

    const prevScrollLeft = railEl.scrollLeft;
    const prevLefts = new Map();
    if (animateFlip && !prefersReducedMotion) {
      railEl.querySelectorAll('.tlb2-node-card').forEach((node) => {
        prevLefts.set(node.dataset.cardId, node.getBoundingClientRect().left);
      });
    }

    railEl.innerHTML = `<div class="tlb2-axis-line" aria-hidden="true"></div>`;

    const showSlots = Boolean(activeCard) && !roundLocked;

    const firstSlot = createSlotElement(0);
    if (!showSlots) firstSlot.classList.add('is-hidden');
    railEl.appendChild(firstSlot);

    let scrollTargetEl = null;

    placedChain.forEach((card, idx) => {
      const popText = popMap?.get(card.id) || '';
      const nodeEl = createNodeCardElement(card, popText);
      if (scrollTargetId && card.id === scrollTargetId) {
        scrollTargetEl = nodeEl;
      }
      railEl.appendChild(nodeEl);

      const nextSlot = createSlotElement(idx + 1);
      if (!showSlots) nextSlot.classList.add('is-hidden');
      railEl.appendChild(nextSlot);
    });

    railEl.scrollLeft = prevScrollLeft;

    if (animateFlip && !prefersReducedMotion) {
      railEl.querySelectorAll('.tlb2-node-card').forEach((node) => {
        const oldLeft = prevLefts.get(node.dataset.cardId);
        const newLeft = node.getBoundingClientRect().left;
        if (oldLeft !== undefined) {
          const dx = oldLeft - newLeft;
          if (Math.abs(dx) > 1) {
            node.animate?.([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], {
              duration: 280,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            });
          }
        } else {
          node.animate?.(
            [
              { opacity: 0, transform: 'translateY(-16px) scale(0.92)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          );
        }
      });
    }

    if (scrollTargetEl) {
      requestAnimationFrame(() => {
        scrollTargetEl.scrollIntoView({
          inline: 'center',
          block: 'nearest',
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
        setTimeout(updatePanButtons, 280);
      });
    } else {
      requestAnimationFrame(updatePanButtons);
    }
  }

  function renderActiveCard() {
    if (!deckZoneEl) return;
    deckZoneEl.innerHTML = '';

    if (!activeCard) {
      const waiting = document.createElement('div');
      waiting.className = 'tlb2-active-card is-locked';
      waiting.style.textAlign = 'center';
      waiting.innerHTML = `
        <div style="font-size:1.5rem;margin-bottom:4px;">⏳</div>
        <strong style="color:#fde047;">Dealing Next Turning Point...</strong>
      `;
      deckZoneEl.appendChild(waiting);
      return;
    }

    const cardEl = document.createElement('div');
    cardEl.className = 'tlb2-active-card';
    cardEl.id = 'tlb2-active-card';
    cardEl.setAttribute('aria-label', `Mystery turning point: ${activeCard.title}`);

    cardEl.innerHTML = `
      <div class="tlb2-card-top">
        <span class="tlb2-card-eyebrow">
          <i class="fa-solid fa-grip-vertical" aria-hidden="true"></i>
          MYSTERY TURNING POINT
        </span>
        <div class="tlb2-card-pills">
          <span class="tlb2-topic-pill">${escHtml(activeCard.lessonTitle)}</span>
          <span class="tlb2-progress-pill">Card ${Math.min(attemptCount + 1, totalCards)} / ${totalCards}</span>
        </div>
      </div>
      <h3 class="tlb2-card-title">${escHtml(activeCard.title)}</h3>
      ${activeCard.detail ? `<p class="tlb2-card-detail">${escHtml(activeCard.detail)}</p>` : ''}
      <div class="tlb2-card-hint">
        <span><i class="fa-solid fa-hand-pointer" style="color:#38bdf8;" aria-hidden="true"></i> Drag onto the timeline below or tap any slot</span>
        <span>Keys: <kbd>1</kbd>–<kbd>9</kbd> or <kbd>←</kbd> <kbd>→</kbd> + <kbd>Enter</kbd></span>
      </div>
    `;

    wirePointerDrag(cardEl);
    deckZoneEl.appendChild(cardEl);
  }

  function resolveDropSlotFromPointer(clientX, clientY) {
    if (!railEl) return null;
    const trackZone = stageEl.querySelector('.tlb2-track-zone');
    const zoneRect = (trackZone || railEl).getBoundingClientRect();
    if (clientY < zoneRect.top - 36 || clientY > zoneRect.bottom + 36) {
      return null;
    }

    // Hysteresis on currently targeted slot so expanding flex-basis never oscillates
    if (dragState?.targetSlot !== null && dragState?.targetSlot !== undefined) {
      const activeSlotEl = railEl.querySelector(`.tlb2-slot[data-slot="${dragState.targetSlot}"]`);
      if (activeSlotEl) {
        const sr = activeSlotEl.getBoundingClientRect();
        if (clientX >= sr.left - 10 && clientX <= sr.right + 10) {
          return dragState.targetSlot;
        }
      }
    }

    const cards = Array.from(railEl.querySelectorAll('.tlb2-node-card'));
    for (let i = 0; i < cards.length; i++) {
      const r = cards[i].getBoundingClientRect();
      const midX = r.left + r.width / 2;
      if (clientX < midX) return i;
    }
    return cards.length;
  }

  function startEdgeAutoScrollLoop() {
    if (!dragState) return;
    let lastTs = performance.now();

    const step = (now) => {
      if (!dragState || destroyed) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (railEl) {
        const rr = railEl.getBoundingClientRect();
        const edgeZone = Math.min(96, rr.width * 0.24);
        const zone = stageEl.querySelector('.tlb2-track-zone')?.getBoundingClientRect() || rr;
        let scrollDelta = 0;

        if (dragState.lastClientY >= zone.top - 40 && dragState.lastClientY <= zone.bottom + 40) {
          if (dragState.lastClientX < rr.left + edgeZone) {
            const dist = Math.min(edgeZone * 1.4, rr.left + edgeZone - dragState.lastClientX);
            scrollDelta = -(260 + (dist / edgeZone) * 520) * dt;
          } else if (dragState.lastClientX > rr.right - edgeZone) {
            const dist = Math.min(edgeZone * 1.4, dragState.lastClientX - (rr.right - edgeZone));
            scrollDelta = (260 + (dist / edgeZone) * 520) * dt;
          }
        }

        if (scrollDelta !== 0) {
          const before = railEl.scrollLeft;
          railEl.scrollLeft += scrollDelta;
          if (railEl.scrollLeft !== before) {
            updatePanButtons();
            const nextSlot = resolveDropSlotFromPointer(dragState.lastClientX, dragState.lastClientY);
            if (nextSlot !== dragState.targetSlot) {
              dragState.targetSlot = nextSlot;
              setTargetSlotHighlight(nextSlot);
            }
          }
        }
      }

      dragState.rafId = requestAnimationFrame(step);
    };

    dragState.rafId = requestAnimationFrame(step);
  }

  function wirePointerDrag(cardEl) {
    cardEl.addEventListener('pointerdown', (e) => {
      if (roundLocked || gameEnded || !activeCard) return;
      if (e.button !== 0 || dragState) return;
      if (e.target.closest('button, a, kbd')) return;

      e.preventDefault();
      arcadeAudio.ensureContext();
      keyboardSlotIdx = null;

      dragState = {
        pointerId: e.pointerId,
        cardEl,
        startX: e.clientX,
        startY: e.clientY,
        lastClientX: e.clientX,
        lastClientY: e.clientY,
        moved: false,
        targetSlot: null,
        rafId: null,
      };

      try {
        cardEl.setPointerCapture(e.pointerId);
      } catch (_) {}

      cardEl.classList.add('is-lifted');
      arenaEl?.classList.add('is-dragging');
      startEdgeAutoScrollLoop();
    });

    cardEl.addEventListener('pointermove', (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      dragState.lastClientX = e.clientX;
      dragState.lastClientY = e.clientY;
      if (!dragState.moved && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        dragState.moved = true;
      }
      cardEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.8)`;

      const nextSlot = resolveDropSlotFromPointer(e.clientX, e.clientY);
      if (nextSlot !== dragState.targetSlot) {
        dragState.targetSlot = nextSlot;
        setTargetSlotHighlight(nextSlot);
        if (nextSlot !== null) arcadeAudio.move();
      }
    });

    const finishPointer = (e, cancelled) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const dropSlot = !cancelled ? resolveDropSlotFromPointer(e.clientX, e.clientY) : null;
      const wasMoved = dragState.moved;
      cancelDrag(dropSlot === null || cancelled);
      if (!cancelled && wasMoved && dropSlot !== null && !roundLocked && activeCard) {
        handleSlotChoice(dropSlot, false);
      }
    };

    cardEl.addEventListener('pointerup', (e) => finishPointer(e, false));
    cardEl.addEventListener('pointercancel', (e) => finishPointer(e, true));
    cardEl.addEventListener('lostpointercapture', (e) => {
      if (dragState && e.pointerId === dragState.pointerId) {
        cancelDrag(true);
      }
    });
  }

  function isValidPlacement(card, slotIdx) {
    const prev = slotIdx > 0 ? placedChain[slotIdx - 1] : null;
    const next = slotIdx < placedChain.length ? placedChain[slotIdx] : null;
    const afterPrev = !prev || card.numeric >= prev.numeric;
    const beforeNext = !next || card.numeric <= next.numeric;
    return afterPrev && beforeNext;
  }

  function handleSlotChoice(slotIdx, timedOut = false) {
    if (roundLocked || !activeCard || gameEnded) return;
    roundLocked = true;
    keyboardSlotIdx = null;
    clearTimer();
    cancelDrag(false);

    const card = activeCard;
    attemptCount++;
    const correct = !timedOut && isValidPlacement(card, slotIdx);

    placedChain.forEach((c) => {
      c.justPlaced = false;
      c.wasWrong = false;
    });

    let trueIdx = placedChain.findIndex((c) => card.numeric < c.numeric);
    if (trueIdx === -1) trueIdx = placedChain.length;

    const inserted = {
      ...card,
      justPlaced: true,
      wasWrong: !correct,
    };
    placedChain.splice(trueIdx, 0, inserted);

    const popMap = new Map();

    if (correct) {
      arcadeAudio.correct();
      correctCount++;
      streak++;
      if (streak > bestStreak) bestStreak = streak;
      const mult = Math.min(5, 1 + Math.floor(streak / 3));
      const bonus = chillMode ? 100 * mult : (120 + timeLeft * 8) * mult;
      score += bonus;
      popMap.set(inserted.id, `+${bonus}`);
      if (feedbackEl) {
        const bridgeNote = card.bridgeToNext
          ? `<div class="tlb-banner-bridge"><strong>Leads to &rarr;</strong> ${escHtml(card.bridgeToNext)}</div>`
          : '';
        feedbackEl.innerHTML = `<div class="tlb-banner ok">✅ Locked in <strong>${escHtml(card.dateDisplay)}</strong> — ${escHtml(card.title)} (+${bonus} pts • ${streak}🔥)${bridgeNote}</div>`;
      }
      recordQuestionResult(card.id, true, card, ctx.unitId);
    } else {
      arcadeAudio.wrong();
      lives--;
      streak = 0;
      popMap.set(inserted.id, timedOut ? 'TIME UP' : 'SLIP!');
      if (feedbackEl) {
        const bridgeNote = card.bridgeToNext
          ? `<div class="tlb-banner-bridge"><strong>Leads to &rarr;</strong> ${escHtml(card.bridgeToNext)}</div>`
          : '';
        feedbackEl.innerHTML = `<div class="tlb-banner err">${timedOut ? '⏱️ Time Up!' : '❌ Chronology Slip!'} <strong>${escHtml(card.title)}</strong> belongs in <strong>${escHtml(card.dateDisplay)}</strong> — placed on track.${bridgeNote}</div>`;
      }
      recordQuestionResult(card.id, false, card, ctx.unitId);

      const existingMiss = missedLog.find((m) => m.id === card.id);
      if (existingMiss) {
        existingMiss.missCount = (existingMiss.missCount || 1) + 1;
      } else {
        missedLog.push(
          normalizeMissedFact(card, card.unitId || ctx.unitId, ctx.unitData, pools.unitTitle),
        );
      }
    }

    activeCard = null;
    renderActiveCard();
    renderRail({ animateFlip: true, scrollTargetId: inserted.id, popMap });
    updateHudAndMinimap();

    clearPendingDeal();
    dealTimeout = setTimeout(
      () => {
        if (!destroyed && !gameEnded) dealNextCard();
      },
      correct ? 850 : 1550,
    );
  }

  function dealNextCard() {
    if (lives <= 0 || drawDeck.length === 0) {
      renderGameOver(drawDeck.length === 0 && lives > 0);
      return;
    }
    roundLocked = false;
    activeCard = drawDeck.pop();
    if (feedbackEl) {
      feedbackEl.innerHTML = `<div class="tlb2-feedback-idle">Drag the card onto the timeline or click/tap a glowing <strong>+</strong> slot.</div>`;
    }
    renderActiveCard();
    renderRail({ animateFlip: false });
    updateHudAndMinimap();
    startTimer();
  }

  function renderArenaShell() {
    stageEl.innerHTML = `
      <div class="tlb2-arena" id="tlb2-arena">
        <div class="tlb2-hud">
          <div class="tlb2-hud-stats">
            <div class="tlb2-stat"><span>Score</span><strong class="cyan" id="tlb2-score">0</strong></div>
            <div class="tlb2-stat"><span>Chain</span><strong class="green" id="tlb2-chain">1</strong></div>
            <div class="tlb2-stat"><span>Streak</span><strong class="amber" id="tlb2-streak">0🔥</strong></div>
            <div class="tlb2-stat"><span>Lives</span><div class="tlb2-lives" id="tlb2-lives"></div></div>
            <div class="tlb2-stat"><span>Era Span</span><strong id="tlb2-span">—</strong></div>
          </div>
          <div class="tlb2-hud-right">
            <div class="tlb2-stat"><span>Clock</span><strong id="tlb2-clock">18s</strong></div>
            <button type="button" class="tlb-chill-btn" id="tlb2-chill-btn" title="Toggle untimed Chill Mode">
              <i class="fa-solid fa-bolt" aria-hidden="true"></i> Timed
            </button>
            <div class="tlb2-stat"><span>Best</span><strong id="tlb2-best">${pb.toLocaleString()}</strong></div>
          </div>
        </div>

        <div class="tlb2-fuse-track" id="tlb2-fuse-track" aria-hidden="true">
          <div class="tlb2-fuse-fill" id="tlb2-fuse-fill"></div>
        </div>

        ${
          eligibleEras.length >= 2
            ? `<div class="tlb2-era-bar" role="group" aria-label="Filter timeline by Era">
                 <button type="button" class="tlb2-era-pill ${activeEraId === 'all' ? 'is-active' : ''}" data-tlb-era="all">All Eras</button>
                 ${eligibleEras
                   .map(
                     (era) =>
                       `<button type="button" class="tlb2-era-pill ${activeEraId === era.id ? 'is-active' : ''}" data-tlb-era="${escHtml(era.id)}">${escHtml(era.code || era.label)}</button>`,
                   )
                   .join('')}
               </div>`
            : ''
        }

        <div class="tlb2-deck-zone" id="tlb2-deck-zone"></div>

        <div class="tlb2-feedback-slot" id="tlb2-feedback-slot" role="status" aria-live="polite">
          <div class="tlb2-feedback-idle">Drag the card onto the timeline or click/tap a glowing <strong>+</strong> slot.</div>
        </div>

        <section class="tlb2-track-zone" aria-label="Interactive Horizontal Timeline">
          <div class="tlb2-track-header">
            <span><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> EARLIEST IN HISTORY</span>
            <span class="tlb2-track-header-mid">Click <strong>+</strong> slot or drop card &bull; Scroll wheel pans sideways</span>
            <span>LATEST IN HISTORY <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
          </div>

          <div class="tlb2-rail-viewport">
            <button type="button" class="tlb2-pan-btn left" id="tlb2-pan-left" aria-label="Scroll timeline earlier">
              <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
            </button>

            <div class="tlb2-rail" id="tlb2-rail" tabindex="0" aria-label="Chronology track"></div>

            <button type="button" class="tlb2-pan-btn right" id="tlb2-pan-right" aria-label="Scroll timeline later">
              <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>

          <div class="tlb2-minimap">
            <span class="tlb2-minimap-edge">EARLIER</span>
            <div class="tlb2-minimap-pips" id="tlb2-minimap-pips"></div>
            <span class="tlb2-minimap-edge">LATER</span>
          </div>
        </section>
      </div>
    `;

    arenaEl = stageEl.querySelector('#tlb2-arena');
    deckZoneEl = stageEl.querySelector('#tlb2-deck-zone');
    feedbackEl = stageEl.querySelector('#tlb2-feedback-slot');
    railEl = stageEl.querySelector('#tlb2-rail');
    minimapEl = stageEl.querySelector('#tlb2-minimap-pips');
    panLeftBtn = stageEl.querySelector('#tlb2-pan-left');
    panRightBtn = stageEl.querySelector('#tlb2-pan-right');

    stageEl.querySelectorAll('[data-tlb-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextEra = btn.dataset.tlbEra || 'all';
        if (nextEra === activeEraId) return;
        activeEraId = nextEra;
        startNewGame();
      });
    });

    stageEl.querySelector('#tlb2-chill-btn')?.addEventListener('click', () => {
      chillMode = !chillMode;
      if (chillMode) {
        clearTimer();
      } else if (activeCard && !roundLocked && !gameEnded) {
        startTimer();
      }
      updateFuseVisual();
      updateHudAndMinimap();
    });

    panLeftBtn?.addEventListener('click', () => {
      if (!railEl) return;
      railEl.scrollBy({
        left: -Math.round(railEl.clientWidth * 0.65),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });

    panRightBtn?.addEventListener('click', () => {
      if (!railEl) return;
      railEl.scrollBy({
        left: Math.round(railEl.clientWidth * 0.65),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });

    railEl?.addEventListener('scroll', updatePanButtons, { passive: true });
    railEl?.addEventListener(
      'wheel',
      (e) => {
        if (!railEl || dragState) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          const maxScroll = railEl.scrollWidth - railEl.clientWidth;
          if (maxScroll > 2) {
            e.preventDefault();
            railEl.scrollLeft += e.deltaY;
          }
        }
      },
      { passive: false },
    );
  }

  function startNewGame() {
    arcadeAudio.ensureContext();
    arcadeAudio.levelUp();
    clearTimer();
    clearPendingDeal();
    cancelDrag(false);

    score = 0;
    streak = 0;
    bestStreak = 0;
    lives = 3;
    correctCount = 0;
    attemptCount = 0;
    roundLocked = false;
    gameEnded = false;
    keyboardSlotIdx = null;
    missedLog = [];
    expandedCardIds = new Set();

    const fullDeck = buildFreshDeck();
    // Pick a middle-chronology starting anchor so the first turn is a genuine Before vs After choice
    const sorted = [...fullDeck].sort((a, b) => a.numeric - b.numeric);
    const anchorIdx = Math.floor(sorted.length * 0.48);
    const anchor = sorted[anchorIdx] || fullDeck[0];
    // Keep prioritizeDeckWithWeakSpots() ordering intact so weak spots sit at the end for .pop()
    drawDeck = fullDeck.filter((m) => m.id !== anchor.id);
    totalCards = drawDeck.length;
    placedChain = [{ ...anchor, justPlaced: false, wasWrong: false }];

    renderArenaShell();
    dealNextCard();
  }

  function renderGameOver(clearedAll) {
    gameEnded = true;
    clearTimer();
    clearPendingDeal();
    cancelDrag(false);

    if (clearedAll) arcadeAudio.levelUp();
    else arcadeAudio.gameOver();

    const { isNewBest, best } = saveArcadePersonalBest(ctx.unitId, 'timeline', ctx.scope, score);
    ctx.onRoundComplete?.();
    pb = best;

    const acc = attemptCount > 0 ? Math.round((correctCount / attemptCount) * 100) : 0;

    stageEl.innerHTML = `
      <div class="arcade-result-panel" style="max-width:860px;margin:0 auto;width:100%;">
        <div style="font-size:2.6rem;margin-bottom:6px;">${clearedAll ? '👑' : isNewBest ? '🏆' : '⏳'}</div>
        <h3>${clearedAll ? 'Entire Chronology Mastered!' : isNewBest ? 'New Timeline Record!' : 'Chronology Run Complete'}</h3>
        <div class="arcade-gameover-stats">
          <div><span>Score</span><strong>${score.toLocaleString()}</strong></div>
          <div><span>Chain Built</span><strong>${placedChain.length} Events</strong></div>
          <div><span>Accuracy</span><strong>${correctCount}/${attemptCount} (${acc}%)</strong></div>
          <div><span>Best Streak</span><strong>${bestStreak}🔥</strong></div>
          <div><span>Personal Best</span><strong>${best.toLocaleString()}</strong></div>
        </div>

        <div style="text-align:left;font-size:0.74rem;font-weight:800;letter-spacing:0.05em;color:#94a3b8;text-transform:uppercase;margin-top:6px;">
          Your Completed Chronology (${escHtml(placedChain[0]?.dateDisplay || '')} → ${escHtml(placedChain[placedChain.length - 1]?.dateDisplay || '')})
        </div>
        <div class="tlb2-review-chain">
          ${placedChain
            .map(
              (c) => `
            <div class="tlb2-review-chip ${c.wasWrong ? 'is-err' : ''}">
              <span>${escHtml(c.dateDisplay)}</span>
              <p>${escHtml(c.title)}</p>
            </div>
          `,
            )
            .join('')}
        </div>

        ${renderTopMissedDebriefHTML(missedLog, { showZeroState: attemptCount > 0 })}

        <button type="button" class="arcade-btn-primary" id="tlb-replay-btn">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Deal New Timeline
        </button>
      </div>
    `;

    wireTopMissedDebriefHandlers(stageEl, missedLog);
    stageEl.querySelector('#tlb-replay-btn')?.addEventListener('click', startNewGame);
  }

  const onKeyDown = (e) => {
    if (destroyed || gameEnded) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.key === 'Escape') {
      if (dragState) {
        e.preventDefault();
        cancelDrag(true);
        return;
      }
      if (keyboardSlotIdx !== null) {
        e.preventDefault();
        keyboardSlotIdx = null;
        setTargetSlotHighlight(null);
      }
      return;
    }

    if (!activeCard || roundLocked) return;

    const num = parseInt(e.key, 10);
    if (!isNaN(num) && num >= 1 && num <= Math.min(9, placedChain.length + 1)) {
      e.preventDefault();
      handleSlotChoice(num - 1, false);
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const maxSlot = placedChain.length;
      if (keyboardSlotIdx === null) {
        keyboardSlotIdx = e.key === 'ArrowLeft' ? 0 : maxSlot;
      } else {
        keyboardSlotIdx = Math.max(
          0,
          Math.min(maxSlot, keyboardSlotIdx + (e.key === 'ArrowRight' ? 1 : -1)),
        );
      }
      arcadeAudio.move();
      setTargetSlotHighlight(keyboardSlotIdx);
      const slotEl = railEl?.querySelector(`.tlb2-slot[data-slot="${keyboardSlotIdx}"]`);
      slotEl?.scrollIntoView({
        inline: 'center',
        block: 'nearest',
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      return;
    }

    if ((e.key === 'Enter' || e.code === 'Space') && keyboardSlotIdx !== null) {
      e.preventDefault();
      handleSlotChoice(keyboardSlotIdx, false);
    }
  };

  window.addEventListener('keydown', onKeyDown);

  startNewGame();

  return () => {
    destroyed = true;
    clearTimer();
    clearPendingDeal();
    cancelDrag(false);
    window.removeEventListener('keydown', onKeyDown);
  };
}
