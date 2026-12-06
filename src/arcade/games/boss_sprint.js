/**
 * Game 5: 60s Boss Sprint 2.0 ("Examiner Gauntlet" Time-Attack Retrieval)
 * Full-viewport widescreen arena with compositor-driven Countdown Fuse Bar,
 * Escalating Boss Tiers (or KS2 Star Ranks), 2x2 tactile answer pads,
 * snappy non-blocking wrong-pick reveals, and Top-5 Weak-Spot Debrief.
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

const GCSE_BOSS_TIERS = [
  { name: 'Script Marker', badge: 'TIER I', icon: 'fa-pen-ruler', accent: '#38bdf8' },
  { name: 'Senior Examiner', badge: 'TIER II', icon: 'fa-scale-balanced', accent: '#f59e0b' },
  { name: 'Chief Moderator', badge: 'TIER III', icon: 'fa-gavel', accent: '#a855f7' },
  { name: 'Archive Grandmaster', badge: 'OVERDRIVE', icon: 'fa-crown', accent: '#ef4444' },
];

const KS2_STAR_RANKS = [
  { name: 'Time Explorer', badge: 'RANK 1', icon: 'fa-compass', accent: '#38bdf8' },
  { name: 'Clue Detective', badge: 'RANK 2', icon: 'fa-magnifying-glass', accent: '#10b981' },
  { name: 'History Champion', badge: 'RANK 3', icon: 'fa-medal', accent: '#f59e0b' },
  { name: 'Master Historian', badge: 'STAR RANK', icon: 'fa-star', accent: '#a855f7' },
];

export function mountBossSprint(stageEl, pools, ctx) {
  const pool = pools.sprintPool || [];
  if (pool.length === 0) {
    stageEl.innerHTML = `<div class="arcade-empty">No sprint questions available in this selection.</div>`;
    return () => {};
  }

  const isKs2 = String(ctx.unitId || '').toLowerCase().startsWith('ks2_');
  const SPRINT_DURATION = isKs2 ? 90 : 60;
  const BONUS_SECS = isKs2 ? 5 : 4;
  const MAX_CLOCK = isKs2 ? 120 : 90;
  const BOSS_HP_MAX = 5;

  let destroyed = false;
  let timerInterval = null;
  let advanceTimer = null;
  let phase = 'READY'; // READY | LIVE | OVER
  let timeLeft = SPRINT_DURATION;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let answeredCount = 0;
  let correctCount = 0;
  let bossesDefeated = 0;
  let cooldownLocked = false;
  let bonusFlashUntil = 0;
  let bossHitPulse = false;
  let deck = [];
  let missedLog = [];
  let currentQ = null;
  let shuffledOpts = [];
  let feedbackBanner = '';
  let pb = getArcadePersonalBest(ctx.unitId, 'sprint', ctx.scope);

  const tierList = isKs2 ? KS2_STAR_RANKS : GCSE_BOSS_TIERS;

  function getActiveTier() {
    const idx = Math.min(tierList.length - 1, bossesDefeated);
    return tierList[idx];
  }

  function stopTimers() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (advanceTimer) {
      clearTimeout(advanceTimer);
      advanceTimer = null;
    }
  }

  function syncClockAndFuse() {
    const clockEl = stageEl.querySelector('#bsp-clock');
    if (clockEl) {
      clockEl.textContent = `${timeLeft}s`;
      clockEl.style.color = timeLeft <= 8 ? '#f87171' : timeLeft <= 15 ? '#fbbf24' : '#38bdf8';
    }
    const fuseEl = stageEl.querySelector('.bsp2-fuse-fill');
    if (fuseEl) {
      const ratio = Math.max(0, Math.min(1, timeLeft / SPRINT_DURATION));
      fuseEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
      fuseEl.classList.toggle('is-warn', timeLeft <= 15 && timeLeft > 8);
      fuseEl.classList.toggle('is-critical', timeLeft <= 8);
      fuseEl.classList.toggle('is-bonus', Date.now() < bonusFlashUntil);
    }
  }

  function startSprint() {
    stopTimers();
    arcadeAudio.ensureContext();
    arcadeAudio.levelUp();
    phase = 'LIVE';
    timeLeft = SPRINT_DURATION;
    score = 0;
    streak = 0;
    bestStreak = 0;
    answeredCount = 0;
    correctCount = 0;
    bossesDefeated = 0;
    cooldownLocked = false;
    bonusFlashUntil = 0;
    bossHitPulse = false;
    feedbackBanner = '';
    missedLog = [];
    deck = prioritizeDeckWithWeakSpots(pool, ctx.unitId);
    loadNextQ();

    timerInterval = setInterval(() => {
      if (destroyed || phase !== 'LIVE') return;
      timeLeft -= 1;
      syncClockAndFuse();
      if (timeLeft <= 5 && timeLeft > 0) arcadeAudio.tick();
      if (timeLeft <= 0) {
        stopTimers();
        finishSprint();
      }
    }, 1000);
  }

  function loadNextQ() {
    if (deck.length === 0) deck = shuffleList(pool);
    currentQ = deck.pop();
    shuffledOpts = shuffleList(currentQ.options);
    renderLive();
  }

  function chooseOption(idx) {
    if (phase !== 'LIVE' || cooldownLocked || !currentQ) return;
    const chosen = shuffledOpts[idx];
    if (!chosen) return;

    answeredCount += 1;
    const isCorrect = chosen.toLowerCase() === currentQ.a.toLowerCase();

    if (isCorrect) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      const mult = Math.min(5, 1 + Math.floor(streak / 3));
      let pts = 100 * mult;
      score += pts;
      bossHitPulse = true;
      recordQuestionResult(currentQ.id, true, currentQ, ctx.unitId);

      const clearedBossNow = correctCount > 0 && correctCount % BOSS_HP_MAX === 0;
      if (clearedBossNow) {
        bossesDefeated += 1;
        score += 250;
      }

      if (streak > 0 && streak % 3 === 0) {
        timeLeft = Math.min(MAX_CLOCK, timeLeft + BONUS_SECS);
        bonusFlashUntil = Date.now() + 950;
        arcadeAudio.levelUp();
        feedbackBanner = clearedBossNow
          ? `<div class="tlb-banner ok">🏆 <strong>${isKs2 ? 'Rank Up!' : 'Examiner Defeated!'} +250</strong> &amp; ⚡ <strong>+${BONUS_SECS}s Streak Bonus</strong> (+${pts} pts)</div>`
          : `<div class="tlb-banner ok">⚡ <strong>${streak}-IN-A-ROW OVERDRIVE! +${BONUS_SECS}s</strong> &amp; +${pts} pts (${mult}×)</div>`;
      } else if (clearedBossNow) {
        arcadeAudio.levelUp();
        const nextTier = getActiveTier();
        feedbackBanner = `<div class="tlb-banner ok">🏆 <strong>${isKs2 ? `Promoted to ${nextTier.name}!` : `Boss Cleared → ${nextTier.name}!`}</strong> +250 Clear Bonus &amp; +${pts} pts</div>`;
      } else {
        arcadeAudio.correct();
        feedbackBanner = `<div class="tlb-banner ok">✅ Direct Hit! +${pts} pts (${mult}×)</div>`;
      }
      loadNextQ();
      bossHitPulse = false;
    } else {
      streak = 0;
      cooldownLocked = true;
      bossHitPulse = false;
      arcadeAudio.wrong();
      recordQuestionResult(currentQ.id, false, currentQ, ctx.unitId);

      const existingMiss = missedLog.find((m) => m.id === currentQ.id);
      if (existingMiss) {
        existingMiss.missCount = (existingMiss.missCount || 1) + 1;
      } else {
        missedLog.push(
          normalizeMissedFact(currentQ, currentQ.unitId || ctx.unitId, ctx.unitData, pools.unitTitle),
        );
      }

      const expSnippet = currentQ.explanation ? ` — ${escHtml(currentQ.explanation)}` : '';
      feedbackBanner = `<div class="tlb-banner err">💡 Answer: <strong>${escHtml(currentQ.a)}</strong>${expSnippet}</div>`;
      renderLive(idx);

      advanceTimer = setTimeout(() => {
        if (destroyed || phase !== 'LIVE') return;
        cooldownLocked = false;
        loadNextQ();
      }, isKs2 ? 750 : 850);
    }
  }

  function renderReady() {
    phase = 'READY';
    stageEl.innerHTML = `
      <div class="bsp2-ready-card">
        <div class="bsp2-ready-hero">
          <div class="bsp2-ready-icon"><i class="fa-solid ${isKs2 ? 'fa-stopwatch' : 'fa-bolt'}"></i></div>
          <div>
            <div class="bsp2-kicker">${isKs2 ? 'CLOCK CHALLENGE ARENA' : 'EXAMINER GAUNTLET ARENA'}</div>
            <h3>${isKs2 ? '90-Second Clock Challenge' : '60-Second Boss Sprint'}</h3>
          </div>
        </div>

        <p class="bsp2-ready-desc">
          ${
            isKs2
              ? `Answer rapid-fire history questions in <strong>${SPRINT_DURATION} seconds</strong>! Every <strong>3 correct answers in a row adds +${BONUS_SECS}s</strong> to your clock, and every 5 hits unlocks the next Historian Rank.`
              : `Strike down escalating Examiner Bosses across rapid-fire specification stems in <strong>${SPRINT_DURATION} seconds</strong>. Every <strong>3-answer streak adds +${BONUS_SECS}s</strong> and stacks up to <strong>5× Overdrive</strong>!`
          }
        </p>

        <div class="bsp2-tier-preview">
          ${tierList
            .map(
              (t, i) => `
            <div class="bsp2-tier-chip" style="border-color:${t.accent}44;">
              <i class="fa-solid ${t.icon}" style="color:${t.accent};"></i>
              <div>
                <span>${t.badge}</span>
                <strong>${escHtml(t.name)}</strong>
              </div>
              <em>${(i + 1) * 5} Hits</em>
            </div>
          `,
            )
            .join('')}
        </div>

        <div class="arcade-gameover-stats">
          <div><span>Question Bank</span><strong>${pool.length} ${isKs2 ? 'Questions' : 'Stems'}</strong></div>
          <div><span>Streak Bonus</span><strong>+${BONUS_SECS}s / 3 Hits</strong></div>
          <div><span>Personal Best</span><strong>${pb}</strong></div>
        </div>

        <button type="button" class="arcade-btn-primary bsp2-start-cta" id="bsp-start-btn">
          <i class="fa-solid fa-bolt"></i> Start ${SPRINT_DURATION}s ${isKs2 ? 'Challenge' : 'Gauntlet'}
        </button>
      </div>
    `;
    stageEl.querySelector('#bsp-start-btn')?.addEventListener('click', startSprint);
  }

  function renderLive(wrongIdx = -1) {
    if (!currentQ) return;
    const tier = getActiveTier();
    const hitsInTier = correctCount % BOSS_HP_MAX;
    const hpRemain = BOSS_HP_MAX - hitsInTier;
    const barRatio = isKs2 ? hitsInTier / BOSS_HP_MAX : hpRemain / BOSS_HP_MAX;
    const mult = Math.min(5, 1 + Math.floor(streak / 3));
    const fuseRatio = Math.max(0, Math.min(1, timeLeft / SPRINT_DURATION));
    const fuseClass = `${timeLeft <= 15 && timeLeft > 8 ? 'is-warn' : ''} ${timeLeft <= 8 ? 'is-critical' : ''} ${Date.now() < bonusFlashUntil ? 'is-bonus' : ''}`.trim();

    stageEl.innerHTML = `
      <div class="bsp2-arena">
        <div class="bsp2-fuse-wrap" aria-hidden="true">
          <div class="bsp2-fuse-fill ${fuseClass}" style="transform:scaleX(${fuseRatio.toFixed(4)})"></div>
        </div>

        <div class="bsp2-header">
          <div class="bsp2-boss-panel ${bossHitPulse ? 'is-hit' : ''}" style="--boss-accent:${tier.accent};">
            <div class="bsp2-boss-avatar">
              <i class="fa-solid ${tier.icon}"></i>
            </div>
            <div class="bsp2-boss-meta">
              <div class="bsp2-boss-title-row">
                <span class="bsp2-boss-badge">${tier.badge}</span>
                <strong class="bsp2-boss-name">${escHtml(tier.name)}</strong>
                <span class="bsp2-cleared-pill">${isKs2 ? `⭐ ${bossesDefeated} Ranks` : `⚔️ ${bossesDefeated} Cleared`}</span>
              </div>
              <div class="bsp2-boss-bar-row">
                <div class="bsp2-boss-bar-track" aria-label="${isKs2 ? `Rank progress ${hitsInTier} of ${BOSS_HP_MAX}` : `Boss HP ${hpRemain} of ${BOSS_HP_MAX}`}">
                  <div class="bsp2-boss-bar" style="transform:scaleX(${barRatio.toFixed(3)})"></div>
                </div>
                <span class="bsp2-hp-label">${isKs2 ? `${hitsInTier}/${BOSS_HP_MAX} Stars` : `${hpRemain}/${BOSS_HP_MAX} HP`}</span>
              </div>
            </div>
          </div>

          <div class="bsp2-stats-strip">
            <div class="tlb-stat bsp2-clock-stat">
              <span>Clock</span>
              <strong id="bsp-clock" style="color:${timeLeft <= 8 ? '#f87171' : timeLeft <= 15 ? '#fbbf24' : '#38bdf8'};">${timeLeft}s</strong>
            </div>
            <div class="tlb-stat"><span>Score</span><strong class="cyan">${score}</strong></div>
            <div class="tlb-stat">
              <span>Combo</span>
              <strong class="amber">${streak}🔥 <em>${mult}×</em></strong>
            </div>
            <div class="tlb-stat"><span>Hits</span><strong class="green">${correctCount}/${answeredCount}</strong></div>
            <div class="tlb-stat bsp2-best-stat"><span>Best</span><strong>${Math.max(pb, score)}</strong></div>
          </div>
        </div>

        <div class="bsp-feedback-slot bsp2-feedback-slot" role="status" aria-live="polite">
          ${feedbackBanner || `<div class="bsp-feedback-idle">⚡ Hit 3-in-a-row for <strong>+${BONUS_SECS}s</strong> · Press keys <strong>1–4</strong> for instant strikes!</div>`}
        </div>

        <div class="bsp2-stage-card">
          <div class="bsp-question-slot">
            <div class="bsp2-q-meta">
              <span class="bsp-topic">${escHtml(currentQ.source || (isKs2 ? 'History Quiz Check' : 'Rapid Specification Check'))}</span>
              ${currentQ.promptTag ? `<span class="bsp2-tag-pill">${escHtml(currentQ.promptTag)}</span>` : ''}
            </div>
            <h3 class="bsp-question">${escHtml(currentQ.q)}</h3>
          </div>

          <div class="bsp-options bsp2-options-grid">
            ${shuffledOpts
              .map((opt, idx) => {
                const isRightReveal = cooldownLocked && opt.toLowerCase() === currentQ.a.toLowerCase();
                const isWrongPick = cooldownLocked && idx === wrongIdx;
                return `
                  <button type="button" class="bsp-opt-btn ${isRightReveal ? 'right' : ''} ${isWrongPick ? 'wrong' : ''}" data-idx="${idx}" ${cooldownLocked ? 'disabled' : ''}>
                    <span class="bsp-key">${idx + 1}</span>
                    <span class="bsp2-opt-text">${escHtml(opt)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

    stageEl.querySelectorAll('.bsp-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => chooseOption(parseInt(btn.dataset.idx, 10)));
    });
  }

  function finishSprint() {
    phase = 'OVER';
    cooldownLocked = false;
    arcadeAudio.gameOver();
    const { isNewBest, best } = saveArcadePersonalBest(ctx.unitId, 'sprint', ctx.scope, score);
    ctx.onRoundComplete?.();
    pb = best;
    const acc = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    const finalTier = getActiveTier();

    stageEl.innerHTML = `
      <div class="arcade-result-panel bsp2-over-card">
        <div class="bsp2-over-icon">${isNewBest ? '🏆' : '⚡'}</div>
        <h3>${isNewBest ? 'New Gauntlet Record!' : 'Buzzer Sounded — Time Up!'}</h3>
        <div class="arcade-gameover-stats">
          <div><span>Final Score</span><strong>${score}</strong></div>
          <div><span>${isKs2 ? 'Rank Reached' : 'Bosses Cleared'}</span><strong>${isKs2 ? escHtml(finalTier.name) : `${bossesDefeated} (${escHtml(finalTier.name)})`}</strong></div>
          <div><span>Correct</span><strong>${correctCount}/${answeredCount} (${acc}%)</strong></div>
          <div><span>Best Streak</span><strong>${bestStreak}🔥</strong></div>
          <div><span>Personal Best</span><strong>${best}</strong></div>
        </div>
        ${renderTopMissedDebriefHTML(missedLog, { showZeroState: answeredCount > 0 })}
        <button type="button" class="arcade-btn-primary" id="bsp-replay-btn">
          <i class="fa-solid fa-rotate-right"></i> Play Another ${SPRINT_DURATION}s Round
        </button>
      </div>
    `;
    wireTopMissedDebriefHandlers(stageEl, missedLog);
    stageEl.querySelector('#bsp-replay-btn')?.addEventListener('click', startSprint);
  }

  const onKeyDown = (e) => {
    if (destroyed) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (phase === 'READY' && e.key === 'Enter' && tag !== 'button') {
      e.preventDefault();
      startSprint();
      return;
    }

    if (phase !== 'LIVE' || cooldownLocked) return;

    const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, A: 0, b: 1, B: 1, c: 2, C: 2, d: 3, D: 3 };
    if (Object.prototype.hasOwnProperty.call(keyMap, e.key)) {
      const idx = keyMap[e.key];
      if (idx < shuffledOpts.length) {
        e.preventDefault();
        chooseOption(idx);
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  renderReady();

  return () => {
    destroyed = true;
    stopTimers();
    window.removeEventListener('keydown', onKeyDown);
  };
}
