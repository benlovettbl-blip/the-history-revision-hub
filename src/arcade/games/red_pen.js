/**
 * Examiner's Red Pen — Full-Viewport Misconception Repair & SPaG Game
 * (KS2 skin: "Fix the Story!")
 *
 * Pupils read real curriculum prose containing 2–3 plausible same-category errors
 * mixed with accurate terms/dates, slash the false claims with a red pen, and
 * repair them via 4 same-category choices or GCSE Type-SPaG mode.
 *
 * Every repaired script stays 100% historically true on screen to eliminate the
 * negative-suggestion effect.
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

function normalizeSpagAnswer(raw) {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^(?:the|a|an)\s+/i, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function levenshteinDist(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[b.length];
}

export function mountRedPen(stageEl, pools, ctx) {
  const rawPool = pools.redPenPool || [];
  if (rawPool.length === 0) {
    stageEl.innerHTML = `<div class="arcade-empty">No revision scripts available in this selection yet. Switch scope to "Full Unit Syllabus".</div>`;
    return () => {};
  }

  const isKs2 = String(ctx.unitId || '').toLowerCase().startsWith('ks2_');
  const MAX_STRIKES = 5;
  const MAX_SCRIPTS_PER_RUN = 5;

  let destroyed = false;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let strikesLeft = MAX_STRIKES;
  let marksSecured = 0;
  let totalErrorsInRun = 0;
  let attempts = 0;
  let correctActions = 0;
  let typeMode = false; // false = Picker (1–4), true = Type SPaG (KS3/GCSE)
  let deck = [];
  let currentScript = null;
  let scriptIndex = 0;
  let totalScripts = 0;
  let activeSlotId = null;
  let slotStates = new Map(); // slotId -> 'untouched' | 'slashed' | 'fixed' | 'verified'
  let hintUsedSlots = new Set();
  let missedLog = [];
  let feedbackMsg = '';
  let feedbackTone = 'idle'; // idle | ok | warn | err
  let gameEnded = false;
  let pb = getArcadePersonalBest(ctx.unitId, 'red_pen', ctx.scope);

  function buildRunDeck() {
    const prioritized = prioritizeDeckWithWeakSpots(rawPool, ctx.unitId);
    // prioritizeDeckWithWeakSpots puts priority items at the end for .pop(), so slice from tail
    const chosen = prioritized.slice(-Math.min(MAX_SCRIPTS_PER_RUN, prioritized.length));
    return chosen;
  }

  function getErrorSlots(script) {
    return (script?.tokens || []).filter((t) => t.kind === 'slot' && t.isError);
  }

  function isScriptComplete() {
    const errors = getErrorSlots(currentScript);
    return errors.length > 0 && errors.every((s) => slotStates.get(s.slotId) === 'fixed');
  }

  function countRemainingErrors() {
    return getErrorSlots(currentScript).filter((s) => slotStates.get(s.slotId) !== 'fixed').length;
  }

  function startNewGame() {
    arcadeAudio.ensureContext();
    arcadeAudio.levelUp();
    score = 0;
    streak = 0;
    bestStreak = 0;
    strikesLeft = MAX_STRIKES;
    marksSecured = 0;
    attempts = 0;
    correctActions = 0;
    missedLog = [];
    gameEnded = false;
    deck = buildRunDeck();
    totalScripts = deck.length;
    totalErrorsInRun = deck.reduce((sum, sc) => sum + sc.errorCount, 0);
    scriptIndex = 0;
    loadNextScript();
  }

  function loadNextScript() {
    if (deck.length === 0) {
      renderGameOver(true);
      return;
    }
    currentScript = deck.pop();
    scriptIndex += 1;
    activeSlotId = null;
    slotStates = new Map();
    hintUsedSlots = new Set();
    (currentScript.tokens || []).forEach((t) => {
      if (t.kind === 'slot') {
        slotStates.set(t.slotId, 'untouched');
      }
    });
    feedbackTone = 'idle';
    feedbackMsg = isKs2
      ? `Read the story carefully and tap the ${currentScript.errorCount} silly mistakes with your red pen.`
      : `Read the candidate script carefully. Slash the ${currentScript.errorCount} planted errors with your red pen, then fix each one.`;
    render();
  }

  function handleSlotClick(slotId) {
    if (gameEnded || !currentScript || isScriptComplete()) return;
    const token = (currentScript.tokens || []).find((t) => t.kind === 'slot' && t.slotId === slotId);
    if (!token) return;

    const curState = slotStates.get(slotId) || 'untouched';
    if (curState === 'fixed' || curState === 'verified') return;

    if (!token.isError) {
      // False alarm — pupil slashed an accurate fact!
      attempts += 1;
      streak = 0;
      strikesLeft = Math.max(0, strikesLeft - 1);
      slotStates.set(slotId, 'verified');
      arcadeAudio.wrong();
      feedbackTone = 'warn';
      feedbackMsg = isKs2
        ? `Careful! "${token.trueTerm}" is actually true in this story.`
        : `Hold your pen! "${token.trueTerm}" is historically accurate here.`;

      const btn = stageEl.querySelector(`.rp-token[data-slot-id="${slotId}"]`);
      btn?.classList.add('is-shake');

      if (strikesLeft <= 0) {
        setTimeout(() => {
          if (!destroyed) renderGameOver(false);
        }, 650);
        return;
      }
      render();
      return;
    }

    // Clicked a planted error
    if (curState === 'untouched') {
      slotStates.set(slotId, 'slashed');
      score += 40;
      arcadeAudio.move();
    } else {
      arcadeAudio.move();
    }
    activeSlotId = slotId;
    feedbackTone = 'idle';
    feedbackMsg = isKs2
      ? `Good spot! Now choose the real word to replace "${token.sabotagedText}".`
      : `Error slashed! Replace "${token.sabotagedText}" in the Marking Desk to secure the mark.`;
    render();

    if (typeMode && !isKs2) {
      setTimeout(() => {
        stageEl.querySelector('#rp-spag-input')?.focus();
      }, 30);
    } else if (typeof window !== 'undefined' && window.innerWidth < 933) {
      stageEl.querySelector('.rp-desk')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function recordFixMistake(token) {
    if (!token) return;
    const item = {
      id: `${currentScript.id}_${token.slotId}`,
      q: token.q || `Replace "${token.sabotagedText}" (${currentScript.lessonTitle})`,
      a: token.trueTerm,
      options: token.fixOptions || [token.trueTerm],
      explanation: token.explanation || '',
      source: currentScript.lessonTitle,
      unitId: ctx.unitId,
      unitTitle: currentScript.unitTitle,
      lessonIdx: currentScript.lessonIdx,
      blockIdx: currentScript.blockIdx,
      blockTitle: currentScript.blockTitle,
    };
    recordQuestionResult(item.id, false, {
      unitId: ctx.unitId,
      q: item.q,
      a: item.a,
      source: item.source,
    });
    const norm = normalizeMissedFact(item, ctx.unitId, ctx.unitData, currentScript.unitTitle);
    const existing = missedLog.find((m) => m.id === norm.id);
    if (existing) {
      existing.missCount = (existing.missCount || 1) + 1;
    } else {
      missedLog.push(norm);
    }
  }

  function submitFix(candidateAnswer, isTyped = false) {
    if (gameEnded || !currentScript || !activeSlotId) return;
    const token = (currentScript.tokens || []).find((t) => t.kind === 'slot' && t.slotId === activeSlotId);
    if (!token || !token.isError || slotStates.get(activeSlotId) === 'fixed') return;

    const trimmed = String(candidateAnswer || '').trim();
    if (!trimmed) return;

    attempts += 1;
    let isMatch = false;
    let nearMissTypo = false;

    if (isTyped) {
      const normUser = normalizeSpagAnswer(trimmed);
      const normTrue = normalizeSpagAnswer(token.trueTerm);
      const normCore = normalizeSpagAnswer(token.trueTerm.replace(/\s*\([^)]*\)/g, ''));
      if (normUser && (normUser === normTrue || normUser === normCore)) {
        isMatch = true;
      } else if (normUser && normTrue.length >= 7 && levenshteinDist(normUser, normTrue) <= 1) {
        isMatch = true;
        nearMissTypo = true;
      }
    } else {
      isMatch = trimmed.toLowerCase() === token.trueTerm.toLowerCase();
    }

    if (isMatch) {
      correctActions += 1;
      marksSecured += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;

      const hintPenalty = hintUsedSlots.has(token.slotId) ? 25 : 0;
      const typeBonus = isTyped ? 50 : 0;
      const pts = Math.max(40, 120 + Math.min(streak, 6) * 20 + typeBonus - hintPenalty);
      score += pts;

      slotStates.set(token.slotId, 'fixed');
      recordQuestionResult(`${currentScript.id}_${token.slotId}`, true, { unitId: ctx.unitId });

      // Auto-advance focus to next already-slashed error if one exists, else clear activeSlotId
      const nextSlashed = getErrorSlots(currentScript).find(
        (s) => s.slotId !== token.slotId && slotStates.get(s.slotId) === 'slashed',
      );
      activeSlotId = nextSlashed ? nextSlashed.slotId : null;

      const scriptDoneNow = isScriptComplete();
      if (scriptDoneNow) {
        score += 80;
        arcadeAudio.levelUp();
        feedbackTone = 'ok';
        feedbackMsg = isKs2
          ? `Brilliant! You fixed every mistake in "${currentScript.lessonTitle}" (+${pts + 80} pts)!`
          : `Full marks! Script 100% historically verified (+${pts + 80} pts).${nearMissTypo ? ` Exact spelling: "${token.trueTerm}".` : ''}`;
      } else {
        arcadeAudio.correct();
        feedbackTone = 'ok';
        feedbackMsg = `${nearMissTypo ? `Accepted (exact spelling: "${token.trueTerm}"). ` : ''}Fixed! "${token.trueTerm}" — ${token.definition} (+${pts} pts)`;
      }
      render();
      return;
    }

    // Incorrect fix
    streak = 0;
    strikesLeft = Math.max(0, strikesLeft - 1);
    arcadeAudio.wrong();
    recordFixMistake(token);

    feedbackTone = 'err';
    feedbackMsg = isTyped
      ? `"${trimmed}" does not match the specification term here. Check the clue or switch to 4 Choices!`
      : `Not "${trimmed}"! Look closely at the sentence context and try again.`;

    if (strikesLeft <= 0) {
      render();
      setTimeout(() => {
        if (!destroyed) renderGameOver(false);
      }, 700);
      return;
    }

    render();
    if (isTyped) {
      setTimeout(() => {
        stageEl.querySelector('#rp-spag-input')?.focus();
      }, 30);
    }
  }

  function render() {
    if (destroyed || !currentScript) return;

    const errors = getErrorSlots(currentScript);
    const fixedCount = errors.filter((s) => slotStates.get(s.slotId) === 'fixed').length;
    const remainingCount = errors.length - fixedCount;
    const complete = remainingCount === 0;
    const activeToken = errors.find((s) => s.slotId === activeSlotId) || null;
    const hintShown = activeToken ? hintUsedSlots.has(activeToken.slotId) : false;

    const heartsHtml = Array.from({ length: MAX_STRIKES }, (_, i) => {
      const alive = i < strikesLeft;
      return `<i class="fa-solid fa-pen-nib rp-ink-nib ${alive ? 'alive' : 'lost'}" aria-hidden="true"></i>`;
    }).join('');

    const scriptTokensHtml = (currentScript.tokens || [])
      .map((t) => {
        if (t.kind === 'text') {
          return `<span>${escHtml(t.text)}</span>`;
        }
        const st = slotStates.get(t.slotId) || 'untouched';
        const isSelected = activeSlotId === t.slotId;

        if (st === 'fixed') {
          return `<span class="rp-fixed-wrap"><del class="rp-del-inline">${escHtml(t.sabotagedText)}</del><ins class="rp-ins-inline">${escHtml(t.trueTerm)}</ins></span>`;
        }
        if (st === 'verified') {
          return `<span class="rp-token is-verified" title="Verified accurate"><i class="fa-solid fa-check" aria-hidden="true"></i> ${escHtml(t.trueTerm)}</span>`;
        }
        return `<button type="button" class="rp-token ${st === 'slashed' ? 'is-slashed' : ''} ${isSelected ? 'is-selected' : ''}" data-slot-id="${escHtml(t.slotId)}" data-is-error="${t.isError ? 'true' : 'false'}" aria-label="Check historical term: ${escHtml(t.displayText)}">${escHtml(t.displayText)}</button>`;
      })
      .join('');

    const feedbackClass =
      feedbackTone === 'ok'
        ? 'tlb-banner ok'
        : feedbackTone === 'err'
          ? 'tlb-banner err'
          : feedbackTone === 'warn'
            ? 'tlb-banner warn'
            : 'tlb2-feedback-idle';

    let deskBodyHtml = '';
    if (complete) {
      const isLast = deck.length === 0;
      deskBodyHtml = `
        <div class="rp-stamp-card">
          <div class="rp-red-stamp">${isKs2 ? 'STORY FIXED!' : `MARKED: ${errors.length}/${errors.length} AO1`}</div>
          <p class="rp-stamp-copy">${
            isKs2
              ? 'Every word in this story is now 100% historically true. Great detective reading!'
              : 'All planted errors slashed and corrected. Every sentence on the left is now specification-accurate.'
          }</p>
          <button type="button" class="arcade-btn-primary rp-next-btn" id="rp-next-script-btn">
            <span>${isLast ? (isKs2 ? 'Finish & See Score' : 'View Examiner Report') : (isKs2 ? 'Next Story' : 'Next Exam Script')}</span>
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      `;
    } else if (activeToken) {
      const opts = activeToken.fixOptions || [];
      deskBodyHtml = `
        <div class="rp-desk-active">
          <div class="rp-desk-kicker">
            <span><i class="fa-solid fa-pen-nib" aria-hidden="true"></i> ${isKs2 ? 'FIX THIS MISTAKE' : 'SLASHED CLAIM'}</span>
            ${
              !hintShown && activeToken.definition
                ? `<button type="button" class="rp-hint-btn" id="rp-hint-btn"><i class="fa-regular fa-lightbulb" aria-hidden="true"></i> Clue (-25)</button>`
                : ''
            }
          </div>
          <div class="rp-slashed-preview">
            <del>${escHtml(activeToken.sabotagedText)}</del>
            <span class="rp-arrow-cue"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i> ?</span>
          </div>
          ${
            hintShown && activeToken.definition
              ? `<div class="rp-clue-box"><strong>Clue:</strong> ${escHtml(activeToken.definition)}</div>`
              : ''
          }
          ${
            typeMode && !isKs2
              ? `
                <form class="rp-spag-form" id="rp-spag-form">
                  <label for="rp-spag-input" class="rp-spag-label">Type the accurate specification term or year (+50 SPaG bonus):</label>
                  <input type="text" id="rp-spag-input" class="rp-spag-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type exact term or year..." />
                  <div class="rp-spag-actions">
                    <button type="submit" class="arcade-btn-primary" style="flex:1;">
                      <i class="fa-solid fa-check" aria-hidden="true"></i> Mark Correction
                    </button>
                    <button type="button" class="arcade-btn-ghost" id="rp-fallback-choices-btn">
                      Show 4 Choices
                    </button>
                  </div>
                </form>
              `
              : `
                <div class="rp-fix-prompt">${isKs2 ? 'Tap the true word or date:' : 'Select the accurate replacement (keys 1–4):'}</div>
                <div class="rp-fix-options">
                  ${opts
                    .map(
                      (opt, idx) => `
                    <button type="button" class="rp-fix-btn" data-fix-idx="${idx}">
                      <span class="rp-fix-key">${idx + 1}</span>
                      <span class="rp-fix-label">${escHtml(opt)}</span>
                    </button>
                  `,
                    )
                    .join('')}
                </div>
              `
          }
        </div>
      `;
    } else {
      deskBodyHtml = `
        <div class="rp-desk-idle">
          <div class="rp-desk-checklist-title">
            <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i>
            ${isKs2 ? 'Story Checklist' : 'Examiner Margin Checklist'}
          </div>
          <div class="rp-mark-pips">
            ${errors
              .map((err, idx) => {
                const st = slotStates.get(err.slotId) || 'untouched';
                const label =
                  st === 'fixed'
                    ? `Fixed: ${err.trueTerm}`
                    : st === 'slashed'
                      ? `Slashed "${err.sabotagedText}" — tap to fix`
                      : `${isKs2 ? 'Mistake' : 'Error'} #${idx + 1} — find in script`;
                return `
                  <button type="button" class="rp-mark-pip is-${st}" ${st === 'slashed' ? `data-focus-slot="${escHtml(err.slotId)}"` : 'disabled'}>
                    <i class="fa-solid ${st === 'fixed' ? 'fa-circle-check' : st === 'slashed' ? 'fa-pen-nib' : 'fa-circle-dot'}" aria-hidden="true"></i>
                    <span>${escHtml(label)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          <p class="rp-desk-tip">
            ${
              isKs2
                ? 'Some underlined words on the page are TRUE and some are WRONG! Only tap the wrong ones.'
                : 'Not every underlined term is wrong. Read the prose like an examiner and slash only the historical errors.'
            }
          </p>
        </div>
      `;
    }

    stageEl.innerHTML = `
      <div class="rp-arena">
        <div class="tlb2-hud rp-hud">
          <div class="tlb2-hud-stats">
            <div class="tlb2-stat"><span>${isKs2 ? 'Story' : 'Script'}</span><strong>${scriptIndex}/${totalScripts}</strong></div>
            <div class="tlb2-stat"><span>Score</span><strong class="cyan">${score.toLocaleString()}</strong></div>
            <div class="tlb2-stat"><span>${isKs2 ? 'Fixed' : 'Marks'}</span><strong class="green">${marksSecured}/${totalErrorsInRun}</strong></div>
            <div class="tlb2-stat"><span>Streak</span><strong class="amber">${streak}🔥</strong></div>
            <div class="tlb2-stat"><span>Best</span><strong>${Math.max(pb, score).toLocaleString()}</strong></div>
          </div>
          <div class="tlb2-hud-right">
            ${
              !isKs2
                ? `<button type="button" class="tlb-chill-btn ${typeMode ? 'active' : ''}" id="rp-mode-toggle" title="Switch between 4-choice picker and Type-SPaG mode">
                    <i class="fa-solid ${typeMode ? 'fa-keyboard' : 'fa-list-check'}" aria-hidden="true"></i>
                    ${typeMode ? 'Type SPaG (+50)' : 'Picker Mode'}
                  </button>`
                : ''
            }
            <div class="rp-ink-meter" title="Red Pen Ink Charges Remaining (${strikesLeft}/${MAX_STRIKES})" aria-label="Ink charges remaining: ${strikesLeft} of ${MAX_STRIKES}">
              ${heartsHtml}
            </div>
          </div>
        </div>

        <div class="rp-feedback-slot" role="status" aria-live="polite">
          <div class="${feedbackClass}">${escHtml(feedbackMsg)}</div>
        </div>

        <div class="rp-workspace">
          <section class="rp-paper" aria-label="${isKs2 ? 'History Story Sheet' : 'Candidate Exam Script'}">
            <div class="rp-paper-margin" aria-hidden="true"></div>
            <header class="rp-paper-head">
              <div>
                <span class="rp-paper-kicker">${isKs2 ? 'DETECTIVE STORY CHECK' : 'CANDIDATE SCRIPT'}</span>
                <h2>${escHtml(currentScript.lessonTitle)}</h2>
              </div>
              <span class="rp-errors-badge ${complete ? 'is-done' : ''}">
                ${
                  complete
                    ? `<i class="fa-solid fa-check-double" aria-hidden="true"></i> Verified`
                    : `${remainingCount} ${remainingCount === 1 ? (isKs2 ? 'Mistake' : 'Error') : isKs2 ? 'Mistakes' : 'Errors'} Left`
                }
              </span>
            </header>
            <div class="rp-prose">${scriptTokensHtml}</div>
          </section>

          <aside class="rp-desk" aria-label="${isKs2 ? 'Story Fix Desk' : 'Examiner Marking Desk'}">
            ${deskBodyHtml}
          </aside>
        </div>
      </div>
    `;

    // Wire events
    stageEl.querySelectorAll('.rp-token').forEach((btn) => {
      btn.addEventListener('click', () => handleSlotClick(btn.dataset.slotId));
    });

    stageEl.querySelectorAll('.rp-fix-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.fixIdx, 10);
        const opt = activeToken?.fixOptions?.[idx];
        if (opt) submitFix(opt, false);
      });
    });

    stageEl.querySelector('#rp-spag-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = stageEl.querySelector('#rp-spag-input')?.value || '';
      submitFix(val, true);
    });

    stageEl.querySelector('#rp-fallback-choices-btn')?.addEventListener('click', () => {
      typeMode = false;
      arcadeAudio.move();
      render();
    });

    stageEl.querySelector('#rp-mode-toggle')?.addEventListener('click', () => {
      typeMode = !typeMode;
      arcadeAudio.move();
      render();
      if (typeMode && activeSlotId) {
        setTimeout(() => stageEl.querySelector('#rp-spag-input')?.focus(), 30);
      }
    });

    stageEl.querySelector('#rp-hint-btn')?.addEventListener('click', () => {
      if (!activeToken) return;
      hintUsedSlots.add(activeToken.slotId);
      arcadeAudio.move();
      render();
    });

    stageEl.querySelectorAll('.rp-mark-pip[data-focus-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSlotId = btn.dataset.focusSlot;
        arcadeAudio.move();
        render();
      });
    });

    stageEl.querySelector('#rp-next-script-btn')?.addEventListener('click', () => {
      arcadeAudio.move();
      loadNextScript();
    });
  }

  function renderGameOver(clearedAll) {
    gameEnded = true;
    if (clearedAll) arcadeAudio.levelUp();
    else arcadeAudio.gameOver();

    const { isNewBest, best } = saveArcadePersonalBest(ctx.unitId, 'red_pen', ctx.scope, score);
    ctx.onRoundComplete?.();
    pb = best;

    const acc = attempts > 0 ? Math.round((correctActions / attempts) * 100) : 0;

    stageEl.innerHTML = `
      <div class="arcade-result-panel" style="max-width:840px;margin:0 auto;width:100%;">
        <div style="font-size:2.6rem;margin-bottom:6px;">${clearedAll ? '🖊️' : isNewBest ? '🏆' : '📋'}</div>
        <h3>${
          clearedAll
            ? isNewBest
              ? isKs2
                ? 'New Story-Fix Record!'
                : 'New Chief Examiner Record!'
              : isKs2
                ? 'All Stories Fixed!'
                : 'Exam Paper Marked!'
            : isKs2
              ? 'Out of Red Ink!'
              : 'Red Pen Ink Depleted'
        }</h3>
        <div class="arcade-gameover-stats">
          <div><span>Score</span><strong>${score.toLocaleString()}</strong></div>
          <div><span>${isKs2 ? 'Stories Fixed' : 'Marks Secured'}</span><strong>${marksSecured}/${totalErrorsInRun}</strong></div>
          <div><span>Accuracy</span><strong>${acc}%</strong></div>
          <div><span>Best Streak</span><strong>${bestStreak}🔥</strong></div>
          <div><span>Personal Best</span><strong>${best.toLocaleString()}</strong></div>
        </div>

        ${renderTopMissedDebriefHTML(missedLog, { showZeroState: marksSecured > 0 || attempts > 0 })}

        <button type="button" class="arcade-btn-primary" id="rp-replay-btn">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> ${isKs2 ? 'Fix More Stories' : 'Mark New Exam Paper'}
        </button>
      </div>
    `;

    wireTopMissedDebriefHandlers(stageEl, missedLog);
    stageEl.querySelector('#rp-replay-btn')?.addEventListener('click', startNewGame);
  }

  const onKeyDown = (e) => {
    if (destroyed || gameEnded) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.key === 'Escape' && activeSlotId) {
      e.preventDefault();
      activeSlotId = null;
      render();
      return;
    }

    if (!typeMode && activeSlotId && !isScriptComplete()) {
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= 4) {
        const activeToken = getErrorSlots(currentScript).find((s) => s.slotId === activeSlotId);
        const opt = activeToken?.fixOptions?.[num - 1];
        if (opt) {
          e.preventDefault();
          submitFix(opt, false);
        }
      }
    }
  };

  window.addEventListener('keydown', onKeyDown);
  startNewGame();

  return () => {
    destroyed = true;
    window.removeEventListener('keydown', onKeyDown);
  };
}
