/**
 * Game 3: Connections Wall 2.0 ("Only Connect" / Historical Concept & Enquiry 4x4 Grid)
 * Full-viewport 2-column theatre: kinetic 4x4 grid + Live Historical Connections & Definitions Drawer.
 */

import { arcadeAudio, getArcadePersonalBest, saveArcadePersonalBest } from '../arcade_audio.js';
import { shuffleList } from '../arcade_data_adapter.js';
import { recordQuestionResult } from '../../storage.js';
import {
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

export function mountConnectionsWall(stageEl, pools, ctx) {
  const boards = pools.connectionsBoards || [];
  if (boards.length === 0) {
    stageEl.innerHTML = `<div class="arcade-empty">Not enough 4-part category clusters in this single lesson. Switch scope above to "Full Unit Syllabus" to unlock the 4×4 Connections Wall!</div>`;
    return () => {};
  }

  let destroyed = false;
  let pendingTimer = null;
  let boardIdx = 0;
  let activeGroups = [];
  let solvedGroups = [];
  let remainingTiles = [];
  let selectedOrder = [];
  let triedCombos = new Set();
  let missedLog = [];
  let mistakesLeft = 4;
  let score = 0;
  let playerSolvedCount = 0;
  let isAnimating = false;
  let lastSolvedGroupId = null;
  let toastMsg = 'Select 4 historically connected tiles and click Submit (4/4).';
  let toastTone = 'neutral';
  let pb = getArcadePersonalBest(ctx.unitId, 'connections', ctx.scope);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clearPendingTimer() {
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
  }

  function initBoard(idx) {
    clearPendingTimer();
    isAnimating = false;
    arcadeAudio.ensureContext();
    activeGroups = boards[idx % boards.length];
    solvedGroups = [];
    selectedOrder = [];
    triedCombos = new Set();
    missedLog = [];
    mistakesLeft = 4;
    playerSolvedCount = 0;
    lastSolvedGroupId = null;
    const isConceptual = activeGroups[0]?.boardType === 'conceptual';
    toastMsg = isConceptual
      ? 'Conceptual Wall: spot 4 distinct categories of historical figures, laws, groups, or concepts.'
      : 'Enquiry Wall: spot the 4 hidden groups of 4 connected specification terms.';
    toastTone = 'neutral';

    const allTiles = [];
    activeGroups.forEach((g, gIndex) => {
      g.items.forEach((text, tIndex) => {
        allTiles.push({
          id: `g${gIndex}_t${tIndex}`,
          groupIndex: gIndex,
          text,
        });
      });
    });
    remainingTiles = shuffleList(allTiles);
    render();
  }

  function toggleTile(tileId) {
    if (isAnimating || mistakesLeft <= 0 || remainingTiles.length === 0) return;
    const existingIdx = selectedOrder.indexOf(tileId);
    if (existingIdx !== -1) {
      selectedOrder.splice(existingIdx, 1);
      arcadeAudio.move();
    } else if (selectedOrder.length < 4) {
      selectedOrder.push(tileId);
      arcadeAudio.move();
    }
    render();
  }

  function shuffleRemaining() {
    if (isAnimating || remainingTiles.length === 0) return;
    remainingTiles = shuffleList(remainingTiles);
    arcadeAudio.move();
    render();
  }

  function clearSelection() {
    if (isAnimating || selectedOrder.length === 0) return;
    selectedOrder = [];
    render();
  }

  function getGroupFactPayload(g) {
    return {
      id: g.id || `${ctx.unitId}_cw_${g.title}`,
      q: `Which 4 clues belong to "${g.title}"?`,
      a: (g.items || []).join(' • '),
      options: null,
      explanation: g.threadSummary || `All four clues connect under ${g.title}.`,
      lessonIdx: typeof g.lessonIdx === 'number' ? g.lessonIdx : undefined,
      source: g.title,
    };
  }

  function commitWrongGuess(maxMatch) {
    mistakesLeft -= 1;
    if (maxMatch === 3) {
      toastMsg = '🔥 One Away! 3 of your 4 selected tiles belong to the exact same category.';
      toastTone = 'warn';
    } else {
      toastMsg = '❌ Not a matching quartet — rethink the historical thread.';
      toastTone = 'err';
    }

    if (mistakesLeft <= 0) {
      // Reveal remaining groups & record weak-spot misses
      activeGroups.forEach((g) => {
        if (!solvedGroups.some((sg) => sg.group === g)) {
          const fact = getGroupFactPayload(g);
          recordQuestionResult(fact.id, false, fact, ctx.unitId);
          missedLog.push(normalizeMissedFact(fact, ctx.unitId, ctx.unitData, pools.unitTitle));
          solvedGroups.push({ group: g, status: 'revealed' });
        }
      });
      remainingTiles = [];
      selectedOrder = [];
      const { best } = saveArcadePersonalBest(ctx.unitId, 'connections', ctx.scope, score);
      ctx.onRoundComplete?.();
      pb = best;
      toastMsg = 'Wall unlocked — review the decoded historical connections on the right before dealing the next board.';
      toastTone = 'warn';
    }
    render();
  }

  function submitSelection() {
    if (isAnimating || selectedOrder.length !== 4 || mistakesLeft <= 0) return;
    const selectedSet = new Set(selectedOrder);
    const picked = remainingTiles.filter((t) => selectedSet.has(t.id));
    if (picked.length !== 4) return;

    const comboKey = picked
      .map((t) => t.id)
      .sort()
      .join('|');

    // Duplicate-guess guard (no attempt lost!)
    if (triedCombos.has(comboKey)) {
      toastMsg = '⚠️ Already checked that exact quartet — no attempt lost!';
      toastTone = 'warn';
      const toastEl = stageEl.querySelector('.cw-toast');
      if (toastEl) {
        toastEl.className = `cw-toast warn`;
        toastEl.textContent = toastMsg;
      }
      stageEl.querySelectorAll('.cw-tile.selected').forEach((el) => {
        el.classList.remove('is-wobbling');
        void el.offsetWidth;
        el.classList.add('is-wobbling');
      });
      return;
    }

    // Tally group counts to detect exact match or "One Away!"
    const counts = {};
    picked.forEach((t) => {
      counts[t.groupIndex] = (counts[t.groupIndex] || 0) + 1;
    });
    const maxMatch = Math.max(...Object.values(counts));

    if (maxMatch === 4) {
      const gIdx = picked[0].groupIndex;
      const solved = activeGroups[gIdx];
      const delay = prefersReducedMotion() ? 0 : 320;
      arcadeAudio.correct();

      const commitSolve = () => {
        if (destroyed) return;
        isAnimating = false;
        solvedGroups.push({ group: solved, status: 'solved' });
        lastSolvedGroupId = solved.id || solved.title;
        playerSolvedCount += 1;
        remainingTiles = remainingTiles.filter((t) => t.groupIndex !== gIdx);
        selectedOrder = [];

        const groupPts = 200 + mistakesLeft * 40;
        score += groupPts;
        const fact = getGroupFactPayload(solved);
        recordQuestionResult(fact.id, true, fact, ctx.unitId);

        toastMsg = `✅ Connection Solved: "${solved.title}" (+${groupPts} pts)`;
        toastTone = 'ok';

        if (remainingTiles.length === 0) {
          score += mistakesLeft * 100;
          arcadeAudio.levelUp();
          const { best } = saveArcadePersonalBest(ctx.unitId, 'connections', ctx.scope, score);
          ctx.onRoundComplete?.();
          pb = best;
        }
        render();
      };

      if (delay === 0) {
        commitSolve();
      } else {
        isAnimating = true;
        stageEl.querySelectorAll('.cw-tile.selected').forEach((el, idx) => {
          el.style.animationDelay = `${idx * 55}ms`;
          el.classList.add('is-solving');
        });
        pendingTimer = setTimeout(commitSolve, delay);
      }
      return;
    }

    // Wrong guess: record combo, play audio, animate shake before decrementing life & re-rendering
    triedCombos.add(comboKey);
    arcadeAudio.wrong();
    const delay = prefersReducedMotion() ? 0 : 380;

    if (delay === 0) {
      commitWrongGuess(maxMatch);
    } else {
      isAnimating = true;
      stageEl.querySelectorAll('.cw-tile.selected').forEach((el) => {
        el.classList.add('is-shaking');
        if (maxMatch === 3) el.classList.add('is-one-away');
      });
      const toastEl = stageEl.querySelector('.cw-toast');
      if (toastEl) {
        toastEl.className = `cw-toast ${maxMatch === 3 ? 'warn' : 'err'}`;
        toastEl.textContent =
          maxMatch === 3
            ? '🔥 One Away! 3 of your 4 selected tiles belong to the exact same category.'
            : '❌ Not a matching quartet — rethink the historical thread.';
      }
      pendingTimer = setTimeout(() => {
        if (destroyed) return;
        isAnimating = false;
        commitWrongGuess(maxMatch);
      }, delay);
    }
  }

  function giveHint() {
    if (isAnimating || remainingTiles.length === 0 || mistakesLeft <= 0) return;
    const targetGroupIdx = remainingTiles[0].groupIndex;
    const two = remainingTiles.filter((t) => t.groupIndex === targetGroupIdx).slice(0, 2);
    selectedOrder = two.map((t) => t.id);
    score = Math.max(0, score - 50);
    arcadeAudio.zoom();
    toastMsg = `💡 Hint Active: These 2 tiles share a category (-50 pts). Find the other 2!`;
    toastTone = 'warn';
    render();
  }

  function render() {
    const isFinished = remainingTiles.length === 0;
    const isConceptualBoard = activeGroups[0]?.boardType === 'conceptual';
    const attemptsUsed = Math.max(0, 4 - mistakesLeft);
    const selectedSet = new Set(selectedOrder);

    const pipsHtml = Array.from({ length: 4 }, (_, i) => {
      const alive = i < mistakesLeft;
      return `<span class="cw2-pip ${alive ? 'is-alive' : 'is-lost'}" aria-hidden="true"></span>`;
    }).join('');

    stageEl.innerHTML = `
      <div class="cw2-arena">
        <div class="cw2-board-col">
          <div class="cw2-hud">
            <div class="tlb-stat"><span>Score</span><strong class="cyan">${score}</strong></div>
            <div class="tlb-stat"><span>Groups</span><strong class="green">${playerSolvedCount} / 4</strong></div>
            <div class="tlb-stat">
              <span>Attempts</span>
              <strong class="cw2-pips" aria-label="${mistakesLeft} of 4 attempts remaining">${pipsHtml}</strong>
            </div>
            <div class="tlb-stat">
              <span>Wall #${(boardIdx % boards.length) + 1}/${boards.length}</span>
              <strong class="purple">${isConceptualBoard ? 'Conceptual' : 'Enquiry'}</strong>
            </div>
            <div class="tlb-stat"><span>Best</span><strong>${Math.max(pb, score)}</strong></div>
          </div>

          <div class="cw-toast ${toastTone}" role="status" aria-live="polite">${escHtml(toastMsg)}</div>

          ${
            pools.isSingleLesson
              ? `<div class="cw2-scope-note"><i class="fa-solid fa-layer-group"></i> <strong>Synoptic Unit Wall:</strong> Connect 16 clues from ${escHtml(pools.unitTitle)} while unlocking definitions on the right.</div>`
              : ''
          }

          <div class="cw-solved-stack">
            ${solvedGroups
              .map(({ group: g, status }) => {
                const isNew = (g.id || g.title) === lastSolvedGroupId;
                return `
                  <div class="cw-solved-banner ${isNew ? 'is-newly-solved' : ''} ${status === 'revealed' ? 'is-revealed' : ''}" style="background:${g.bg}; border-color:${g.border};">
                    <div class="cw-solved-head-row">
                      <span class="cw2-tier-pill" style="color:${g.color}; border-color:${g.border};">
                        Tier ${g.tier || 1} · ${escHtml(g.tierLabel || 'Connection')}
                      </span>
                      ${status === 'revealed' ? '<span class="cw2-revealed-pill">Revealed</span>' : '<span class="cw2-solved-pill"><i class="fa-solid fa-check"></i> Solved</span>'}
                    </div>
                    <div class="cw-solved-title" style="color:${g.color};">
                      <i class="fa-solid fa-link"></i> ${escHtml(g.title)}
                    </div>
                    <div class="cw-solved-items">${g.items.map(escHtml).join('  •  ')}</div>
                  </div>
                `;
              })
              .join('')}
          </div>

          ${
            !isFinished
              ? `
            <div class="cw-grid" role="group" aria-label="16 historical concept tiles">
              ${remainingTiles
                .map((tile) => {
                  const isSel = selectedSet.has(tile.id);
                  const orderNum = isSel ? selectedOrder.indexOf(tile.id) + 1 : 0;
                  return `
                    <button type="button" class="cw-tile ${isSel ? 'selected' : ''}" data-id="${tile.id}" aria-pressed="${isSel ? 'true' : 'false'}">
                      ${isSel ? `<span class="cw2-sel-badge" aria-hidden="true">${orderNum}</span>` : ''}
                      <span>${escHtml(tile.text)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>

            <div class="cw-actions">
              <button type="button" class="arcade-btn-ghost" id="cw-shuffle-btn" title="Shuffle tiles (S)">
                <i class="fa-solid fa-shuffle"></i> Shuffle
              </button>
              <button type="button" class="arcade-btn-ghost" id="cw-hint-btn" title="Highlight 2 connected tiles (-50 pts)">
                <i class="fa-solid fa-lightbulb" style="color:#fbbf24;"></i> Hint <span class="cw2-cost">-50</span>
              </button>
              <button type="button" class="arcade-btn-ghost" id="cw-clear-btn" title="Clear selection (Esc)" ${selectedOrder.length === 0 ? 'disabled' : ''}>
                Deselect
              </button>
              <button type="button" class="arcade-btn-primary" id="cw-submit-btn" title="Submit quartet (Enter)" ${selectedOrder.length !== 4 ? 'disabled' : ''}>
                Submit (${selectedOrder.length}/4)
              </button>
            </div>
          `
              : `
            <div class="cw2-end-panel">
              <div class="cw2-end-stats">
                <div><span>Solved</span><strong>${playerSolvedCount} / 4</strong></div>
                <div><span>Mistakes Used</span><strong>${attemptsUsed} / 4</strong></div>
                <div><span>Score</span><strong class="cyan">${score}</strong></div>
              </div>
              <div class="cw2-end-actions">
                <button type="button" class="arcade-btn-primary" id="cw-next-board-btn">
                  <i class="fa-solid fa-forward"></i> Deal Next 4×4 Wall
                </button>
                <button type="button" class="arcade-btn-ghost" id="cw-replay-board-btn">
                  <i class="fa-solid fa-rotate-left"></i> Replay This Wall
                </button>
              </div>
              ${missedLog.length > 0 ? renderTopMissedDebriefHTML(missedLog, { showZeroState: false }) : ''}
            </div>
          `
          }
        </div>

        <aside class="cw2-drawer-col" aria-label="Historical Connections Guide">
          <div class="cw2-drawer-head">
            <div>
              <div class="cw2-drawer-kicker">EXAMINER CONNECTIONS GUIDE</div>
              <h3>${isConceptualBoard ? 'Concept & Category Links' : 'Enquiry Term Definitions'}</h3>
            </div>
            <span class="cw2-unlocked-pill">${solvedGroups.length} / 4 Unlocked</span>
          </div>

          ${
            solvedGroups.length === 0
              ? `
            <div class="cw2-guide-card">
              <p class="cw2-guide-lead">
                Every solved quartet unlocks its historical definitions and lesson link here so you build genuine synoptic understanding—not guesswork.
              </p>
              <div class="cw2-tier-legend">
                <div class="cw2-tier-row"><span class="cw2-dot" style="background:#f59e0b;"></span><strong>Tier 1 · Straightforward</strong><span>Direct shared group</span></div>
                <div class="cw2-tier-row"><span class="cw2-dot" style="background:#10b981;"></span><strong>Tier 2 · Thematic</strong><span>Common historical thread</span></div>
                <div class="cw2-tier-row"><span class="cw2-dot" style="background:#3b82f6;"></span><strong>Tier 3 · Analytical</strong><span>Requires deeper link</span></div>
                <div class="cw2-tier-row"><span class="cw2-dot" style="background:#a855f7;"></span><strong>Tier 4 · Synoptic</strong><span>Cross-theme connection</span></div>
              </div>
              <div class="cw2-shortcut-row">
                <span><kbd>Enter</kbd> Submit 4</span>
                <span><kbd>S</kbd> Shuffle</span>
                <span><kbd>Esc</kbd> Deselect</span>
              </div>
            </div>
          `
              : `
            <div class="cw2-threads-list">
              ${solvedGroups
                .map(({ group: g, status }) => {
                  const details = Array.isArray(g.itemsDetail) && g.itemsDetail.length > 0
                    ? g.itemsDetail
                    : g.items.map((t) => ({ term: t, definition: '' }));
                  const hasLesson = typeof g.lessonIdx === 'number' && g.lessonIdx >= 0;
                  return `
                    <article class="cw2-thread-card" style="border-left-color:${g.border};">
                      <div class="cw2-thread-top">
                        <span class="cw2-tier-pill" style="color:${g.color}; border-color:${g.border};">
                          Tier ${g.tier || 1} · ${escHtml(g.tierLabel || 'Link')}
                        </span>
                        <span class="cw2-status-tag ${status === 'solved' ? 'is-ok' : 'is-rev'}">
                          ${status === 'solved' ? 'Solved ✓' : 'Revealed'}
                        </span>
                      </div>
                      <h4 style="color:${g.color};">${escHtml(g.title)}</h4>
                      ${g.threadSummary ? `<p class="cw2-thread-summary">${escHtml(g.threadSummary)}</p>` : ''}
                      <ul class="cw2-def-list">
                        ${details
                          .map(
                            (d) => `
                          <li>
                            <strong>${escHtml(d.term)}:</strong>
                            <span>${escHtml(d.definition || 'Key term connected to this enquiry.')}</span>
                          </li>
                        `,
                          )
                          .join('')}
                      </ul>
                      ${
                        hasLesson
                          ? `<button type="button" class="cw2-jump-btn" data-lesson-idx="${g.lessonIdx}">
                              📖 Relearn in Lesson ${g.lessonIdx + 1} →
                            </button>`
                          : ''
                      }
                    </article>
                  `;
                })
                .join('')}
            </div>
          `
          }
        </aside>
      </div>
    `;

    stageEl.querySelectorAll('.cw-tile').forEach((btn) => {
      btn.addEventListener('click', () => toggleTile(btn.dataset.id));
    });
    stageEl.querySelector('#cw-shuffle-btn')?.addEventListener('click', shuffleRemaining);
    stageEl.querySelector('#cw-clear-btn')?.addEventListener('click', clearSelection);
    stageEl.querySelector('#cw-hint-btn')?.addEventListener('click', giveHint);
    stageEl.querySelector('#cw-submit-btn')?.addEventListener('click', submitSelection);
    stageEl.querySelector('#cw-next-board-btn')?.addEventListener('click', () => {
      boardIdx += 1;
      initBoard(boardIdx);
    });
    stageEl.querySelector('#cw-replay-board-btn')?.addEventListener('click', () => {
      initBoard(boardIdx);
    });
    stageEl.querySelectorAll('.cw2-jump-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lIdx = parseInt(btn.dataset.lessonIdx || '0', 10);
        if (typeof window.jumpToLessonNarrativeBlock === 'function') {
          window.jumpToLessonNarrativeBlock(ctx.unitId, isNaN(lIdx) ? 0 : lIdx, 0);
        } else if (typeof window.switchView === 'function') {
          window.cleanupArcadeZone?.();
          window.switchView('lessons', ctx.unitId, false, {
            lessonIndex: isNaN(lIdx) ? 0 : lIdx,
            blockIndex: 0,
          });
        }
      });
    });

    if (missedLog.length > 0 && isFinished) {
      wireTopMissedDebriefHandlers(stageEl, missedLog);
    }
  }

  const onKeyDown = (e) => {
    if (destroyed || isAnimating) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (remainingTiles.length === 0) return;

    if (e.key === 'Enter' && selectedOrder.length === 4) {
      e.preventDefault();
      submitSelection();
    } else if (e.key === 'Escape' && selectedOrder.length > 0) {
      e.preventDefault();
      clearSelection();
    } else if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      shuffleRemaining();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  initBoard(0);

  return () => {
    destroyed = true;
    clearPendingTimer();
    window.removeEventListener('keydown', onKeyDown);
  };
}
