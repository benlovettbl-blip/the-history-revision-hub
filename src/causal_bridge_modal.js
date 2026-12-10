/**
 * Lazy-Loaded Research Lab: "Causal Bridge Lab"
 * (Analytical Narrative Sequencer & Causal Link Inspector)
 *
 * Dynamically imported when launching Causal Bridge Lab from Research Labs.
 * Consumes `data/timelines/*.json` directly with zero live LLM calls.
 */

import './causal_bridge_modal.css';
import { getAssetUrl } from './engine/assets.js';
import { shareResearchLabCase } from './engine/share_utils.js';
import {
  isLabFeedbackAllowed,
  renderLabFeedbackStripHtml,
  bindLabFeedbackContainer,
} from './engine/lab_feedback_widget.js';
import {
  buildCausalBridgeRounds,
  evaluateSequenceAttempt,
  evaluateBridgeChoice,
  evaluateStimulusChoice,
  buildModelNarrativeParagraph,
  getSensitivityTier,
} from './engine/causal_bridge_engine.js';

const STORAGE_PREFIX = 'hh_cbridge_completed_v1_';
const timelineCache = new Map();

let dialogEl = null;
let lightDismissFallbackBound = false;
let activeRestoreContext = null;
let activeKeyHandler = null;

function escHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stopSpeech() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch (_) {}
}

function speakTextUk(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    const voices = window.speechSynthesis.getVoices?.() || [];
    const ukVoice =
      voices.find((v) => /^en-GB/i.test(v.lang) && /female|libby|sonia|ryan|george|hazel|daniel/i.test(v.name)) ||
      voices.find((v) => /^en-GB/i.test(v.lang));
    if (ukVoice) utter.voice = ukVoice;
    utter.lang = 'en-GB';
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

export async function loadCausalBridgeTimeline(unitId) {
  const cleanId = String(unitId || '').trim();
  if (!cleanId) return null;
  if (timelineCache.has(cleanId)) return timelineCache.get(cleanId);
  try {
    const res = await fetch(`/data/timelines/${encodeURIComponent(cleanId)}.json`);
    if (!res.ok) {
      timelineCache.set(cleanId, null);
      return null;
    }
    const json = await res.json();
    if (json && Array.isArray(json.milestones)) {
      timelineCache.set(cleanId, json);
      return json;
    }
  } catch (_) {}
  timelineCache.set(cleanId, null);
  return null;
}

function saveRoundCompletion(roundId, rung, bridgesCount) {
  try {
    if (typeof localStorage === 'undefined' || !roundId) return;
    localStorage.setItem(
      `${STORAGE_PREFIX}${roundId}`,
      JSON.stringify({ rung, bridgesCount, completedAt: Date.now() }),
    );
  } catch (_) {}
}

function isRoundCompleted(roundId) {
  try {
    if (typeof localStorage === 'undefined' || !roundId) return false;
    return Boolean(localStorage.getItem(`${STORAGE_PREFIX}${roundId}`));
  } catch (_) {
    return false;
  }
}

function getOrCreateDialog() {
  if (dialogEl && document.body.contains(dialogEl)) return dialogEl;
  const dlg = document.createElement('dialog');
  dlg.id = 'hh-causal-bridge-dialog';
  dlg.className = 'hh-cbridge-dialog';
  dlg.setAttribute('closedby', 'any');
  dlg.setAttribute('aria-labelledby', 'hh-cb-modal-title');
  document.body.appendChild(dlg);
  dialogEl = dlg;

  if (!lightDismissFallbackBound && !('closedBy' in HTMLDialogElement.prototype)) {
    lightDismissFallbackBound = true;
    const isOutside = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dlg.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dlg);
    });
    dlg.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dlg)) dlg.close();
      pressedOutside = false;
    });
  }

  dlg.addEventListener('close', () => {
    stopSpeech();
    if (activeKeyHandler && typeof document !== 'undefined') {
      document.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
    dlg.returnValue = '';
    const ctx = activeRestoreContext;
    activeRestoreContext = null;
    if (!ctx) return;
    if (ctx.prevTitle) {
      document.title = ctx.prevTitle;
    }

    const pushed = Boolean(window.__hhResearchLabPushedHistory);
    window.__hhResearchLabPushedHistory = false;

    if (!ctx.fromPopstate) {
      try {
        if (pushed && window.history?.back) {
          window.__hhSuppressPopstateOnce = true;
          window.history.back();
        } else if (window.history?.replaceState) {
          const cleanUrl = new URL(window.location.href);
          if (cleanUrl.searchParams.has('case')) {
            cleanUrl.searchParams.delete('case');
            window.history.replaceState(
              { ...(window.history.state || {}) },
              '',
              cleanUrl.pathname + cleanUrl.search + cleanUrl.hash,
            );
          }
        }
      } catch (_) {}
    }
  });

  return dlg;
}

export function closeCausalBridgeModal({ fromPopstate = false } = {}) {
  const dlg = dialogEl;
  stopSpeech();
  if (!dlg || !dlg.open) return;
  if (fromPopstate && activeRestoreContext) {
    activeRestoreContext.fromPopstate = true;
  }
  dlg.close();
}

if (typeof window !== 'undefined') {
  window.__hhCloseCausalBridgeModal = closeCausalBridgeModal;
}

function buildRoundState(round, rung = 1) {
  const isWorked = rung === 1;
  const isFiveCardExam =
    Number(rung) === 3 && Array.isArray(round?.examChain) && round.examChain.length === 5;
  const middleCount = isFiveCardExam ? 3 : 2;
  const seqExampleText =
    round.bridges?.[0]?.options?.find((o) => o.kind === 'sequence_only')?.text ||
    `Following ${round.bridges[0].fromTitle}, ${round.bridges[0].toTitle} happened next.`;
  const correctExampleText =
    round.bridges?.[0]?.options?.find((o) => o.kind === 'correct')?.text || '';

  return {
    rung,
    middleSlotIds: Array(middleCount).fill(null),
    sequenceVerified: false,
    sequenceFeedback: null,
    rung3HintShown: false,
    activeBridgeIdx: isWorked ? 1 : 0,
    bridgesSolved: isWorked ? { 0: true } : {},
    bridgeWrongPick: {},
    bridgeFeedback: isWorked
      ? {
          0: {
            ok: true,
            heading: 'Worked Example Bridge',
            message: `Notice why "${correctExampleText}" is stronger than "${seqExampleText}": it explains the causal mechanism that altered conditions rather than listing order.`,
            repairPrompt: '',
          },
        }
      : {},
    chosenVerbs: isWorked ? { 0: round.verbSet[0]?.id || 'triggered' } : {},
    stimulusSolved: false,
    stimulusPickedId: null,
    stimulusFeedback: null,
    showBonusStimulus: false,
    openTermKey: '',
  };
}

export async function openCausalBridgeRound(roundIdOrUnitId, options = {}) {
  const raw = String(roundIdOrUnitId || '').trim();
  const [parsedUnit, parsedEra] = raw.includes('::') ? raw.split('::') : [raw, options.eraId || ''];
  const unitId = options.unitId || parsedUnit || 'gcse_cold_war';
  const targetEraId = parsedEra || options.eraId || '';

  const dlg = getOrCreateDialog();
  if (typeof document !== 'undefined') {
    if (!activeRestoreContext) {
      activeRestoreContext = {
        prevTitle: document.title,
        fromPopstate: false,
      };
    }
  }

  dlg.innerHTML = `
    <div style="padding:40px 24px;text-align:center;">
      <p style="font-weight:700;margin:0;"><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Loading Causal Bridge Lab…</p>
    </div>
  `;
  if (!dlg.open) {
    try {
      dlg.showModal();
    } catch (_) {
      dlg.setAttribute('open', 'open');
    }
  }

  const timelineJson = await loadCausalBridgeTimeline(unitId);
  const sensitivityTier = getSensitivityTier(unitId);
  const rounds = buildCausalBridgeRounds(timelineJson, { unitId, sensitivityTier });

  if (!rounds.length) {
    dlg.innerHTML = `
      <div class="hh-cb-header">
        <div class="hh-cb-header-main">
          <h2 id="hh-cb-modal-title" class="hh-cb-title">Causal Bridge Lab</h2>
        </div>
        <button type="button" class="hh-cb-close-btn" data-cb-close aria-label="Close lab">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <div class="hh-cb-body">
        <div class="hh-cb-container">
          <div class="hh-cb-section">
            <h3 class="hh-cb-section-title">No Causal Bridge rounds available for this course</h3>
            <p class="hh-cb-section-sub">Choose one of the 28 GCSE courses from Research Labs to launch an era round.</p>
            <div>
              <button type="button" class="hh-cb-btn-primary" data-cb-close>Back to Research Labs</button>
            </div>
          </div>
        </div>
      </div>
    `;
    dlg.querySelectorAll('[data-cb-close]').forEach((btn) =>
      btn.addEventListener('click', () => closeCausalBridgeModal()),
    );
    return;
  }

  let activeRoundIdx = Math.max(
    0,
    rounds.findIndex((r) => r.eraId === targetEraId),
  );
  let activeRung = Number(options.rung) >= 1 && Number(options.rung) <= 3 ? Number(options.rung) : 1;
  let isIwbMode = Boolean(options.iwb);
  let isComfortSpacing = false;
  let hideDatesIwb = false;
  let showThinkPromptIwb = false;
  let isSpeaking = false;

  const roundStates = new Map();
  const getRound = () => rounds[activeRoundIdx] || rounds[0];
  const getState = (round) => {
    const key = `${round.roundId}::r${activeRung}`;
    if (!roundStates.has(key)) {
      roundStates.set(key, buildRoundState(round, activeRung));
    }
    return roundStates.get(key);
  };

  if (typeof window !== 'undefined' && window.history?.pushState && !options.fromUrlBoot) {
    try {
      const curUrl = new URL(window.location.href);
      curUrl.searchParams.set('case', getRound().roundId);
      if (curUrl.pathname.startsWith('/research-labs')) {
        curUrl.pathname = '/research-labs/causal-bridge/';
      }
      window.history.pushState(
        { ...(window.history.state || {}), hhNav: true, hhLabModal: 'causal-bridge' },
        '',
        curUrl.pathname + curUrl.search + curUrl.hash,
      );
      window.__hhResearchLabPushedHistory = true;
    } catch (_) {}
  }

  const syncDialogClasses = (round) => {
    dlg.classList.toggle('is-reflective', Boolean(round.isReflective));
    dlg.classList.toggle('is-iwb', Boolean(isIwbMode));
    dlg.classList.toggle('is-comfort-spacing', Boolean(isComfortSpacing));
  };

  const renderTermChipsHtml = (ms, openTermKey) => {
    if (!ms?.keyTerms?.length || activeRung === 3) return '';
    return `
      <div class="hh-cb-terms-row" aria-label="Key historical terms">
        ${ms.keyTerms
          .slice(0, 3)
          .map((kt, idx) => {
            const tKey = `${ms.id}::${idx}`;
            const isOpen = openTermKey === tKey;
            return `
              <button
                type="button"
                class="hh-cb-term-chip ${isOpen ? 'is-open' : ''}"
                data-cb-term="${escHtml(tKey)}"
                aria-expanded="${isOpen ? 'true' : 'false'}"
              >
                <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                <span>${escHtml(kt.term)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      ${ms.keyTerms
        .slice(0, 3)
        .map((kt, idx) => {
          const tKey = `${ms.id}::${idx}`;
          if (openTermKey !== tKey) return '';
          return `<div class="hh-cb-term-popover" role="note"><strong>${escHtml(kt.term)}:</strong> ${escHtml(kt.definition)}</div>`;
        })
        .join('')}
    `;
  };

  const getSpeakableText = (round, st) => {
    const useExamChain = activeRung === 3 && Array.isArray(round.examChain) && round.examChain.length === 5;
    const activeChain = useExamChain ? round.examChain : round.chain;
    if (!st.sequenceVerified) {
      const startMs = activeChain[0];
      const endMs = activeChain[activeChain.length - 1];
      const midCount = activeChain.length - 2;
      return `Step 1. Anchor and sequence ${round.eraTitle}. Start anchor: ${startMs.shortTitle}. ${startMs.catalyst}. End outcome: ${endMs.shortTitle}. Place the ${midCount} middle milestones in causal order.`;
    }
    const bridgeIdx = st.activeBridgeIdx;
    const bridge = round.bridges[bridgeIdx];
    const allBridgesDone = [0, 1, 2].every((idx) => st.bridgesSolved[idx] && st.chosenVerbs[idx]);
    if (!allBridgesDone && bridge) {
      return `Step 2, Bridge ${bridgeIdx + 1} of 3. From ${bridge.fromTitle} to ${bridge.toTitle}. Choose the causal link that explains how conditions changed.`;
    }
    if ((activeRung === 3 || st.showBonusStimulus) && !st.stimulusSolved) {
      return `Step 3. Beat the stimulus cap. Which missing milestone bridges ${round.stimulusChallenge.stimulusA.shortTitle} to ${round.stimulusChallenge.stimulusB.shortTitle}?`;
    }
    const paras = buildModelNarrativeParagraph(round, st.chosenVerbs);
    return `Completed causal narrative for ${round.eraTitle}. ${paras.map((p) => `${p.sentence} ${p.connectorText}`).join(' ')}`;
  };

  const renderModal = () => {
    const round = getRound();
    const st = getState(round);
    syncDialogClasses(round);

    if (typeof document !== 'undefined') {
      document.title = `${round.courseTitle} (${round.eraCode}) — Causal Bridge Lab | The History Revision Hub`;
    }

    const showDatesInStep1 = activeRung === 1 && !(isIwbMode && hideDatesIwb);
    const showCueInStep1 = activeRung <= 2 || st.rung3HintShown;
    const bridgesCompletedCount = [0, 1, 2].filter((idx) => st.bridgesSolved[idx] && st.chosenVerbs[idx]).length;
    const allBridgesDone = bridgesCompletedCount === 3;
    const requiresStimulus = activeRung === 3 || st.showBonusStimulus;
    const roundFinished = st.sequenceVerified && allBridgesDone && (!requiresStimulus || st.stimulusSolved);

    if (roundFinished) {
      saveRoundCompletion(round.roundId, activeRung, bridgesCompletedCount);
    }

    const useExamChain =
      activeRung === 3 && Array.isArray(round.examChain) && round.examChain.length === 5;
    const activeChain = useExamChain ? round.examChain : round.chain;
    const activeStart = activeChain[0];
    const activeEnd = activeChain[activeChain.length - 1];
    const activeMovables = useExamChain ? round.examMovableCards : round.movableCards;
    const middleSlotsCount = activeChain.length - 2;
    const msById = new Map(activeChain.map((m) => [m.id, m]));
    const middleMsList = st.middleSlotIds.map((id) => (id ? msById.get(id) || null : null));

    const renderFixedAnchorCard = (ms, labelText) => `
      <div class="hh-cb-slot-card is-anchor">
        <div class="hh-cb-slot-label-row">
          <span class="hh-cb-slot-tag"><i class="fa-solid fa-anchor" aria-hidden="true"></i> ${escHtml(labelText)}</span>
          ${showDatesInStep1 || st.sequenceVerified ? `<span class="hh-cb-date-badge">${escHtml(ms.shortDate)}</span>` : ''}
        </div>
        <h4 class="hh-cb-ms-title">${escHtml(ms.shortTitle)}</h4>
        ${showCueInStep1 || st.sequenceVerified ? `<p class="hh-cb-ms-cue">${escHtml(ms.catalyst)}</p>` : ''}
        ${renderTermChipsHtml(ms, st.openTermKey)}
      </div>
    `;

    const renderMiddleSlotCard = (slotIdx, ms) => {
      const slotNum = slotIdx + 2;
      const stateCls = st.sequenceVerified ? 'is-verified' : ms ? 'is-filled' : 'is-slot-target';
      const canMoveLeft = slotIdx > 0;
      const canMoveRight = slotIdx < middleSlotsCount - 1;
      return `
        <div class="hh-cb-slot-card ${stateCls}">
          <div class="hh-cb-slot-label-row">
            <span class="hh-cb-slot-tag">
              <i class="fa-solid ${st.sequenceVerified ? 'fa-circle-check' : 'fa-arrow-down-short-wide'}" aria-hidden="true"></i>
              Slot ${slotNum}
            </span>
            ${ms && (showDatesInStep1 || st.sequenceVerified) ? `<span class="hh-cb-date-badge">${escHtml(ms.shortDate)}</span>` : ''}
          </div>
          ${
            ms
              ? `
                <h4 class="hh-cb-ms-title">${escHtml(ms.shortTitle)}</h4>
                ${showCueInStep1 || st.sequenceVerified ? `<p class="hh-cb-ms-cue">${escHtml(ms.catalyst)}</p>` : ''}
                ${
                  !st.sequenceVerified
                    ? `<div class="hh-cb-slot-actions">
                         ${
                           middleSlotsCount === 2
                             ? `<button type="button" class="hh-cb-btn-secondary" data-cb-swap-slots="0,1">
                                  <i class="fa-solid fa-arrows-up-down" aria-hidden="true"></i> Swap Slots 2 &amp; 3
                                </button>`
                             : `${
                                  canMoveLeft
                                    ? `<button type="button" class="hh-cb-btn-secondary" data-cb-swap-slots="${slotIdx},${slotIdx - 1}">
                                         <i class="fa-solid fa-arrow-up" aria-hidden="true"></i> Earlier
                                       </button>`
                                    : ''
                                }
                                ${
                                  canMoveRight
                                    ? `<button type="button" class="hh-cb-btn-secondary" data-cb-swap-slots="${slotIdx},${slotIdx + 1}">
                                         <i class="fa-solid fa-arrow-down" aria-hidden="true"></i> Later
                                       </button>`
                                    : ''
                                }`
                         }
                         <button type="button" class="hh-cb-btn-secondary" data-cb-clear-slot="${slotIdx}">
                           Remove
                         </button>
                       </div>`
                    : ''
                }
              `
              : `<p class="hh-cb-ms-cue">Tap a card below to place it into Slot ${slotNum}.</p>`
          }
        </div>
      `;
    };

    const trayHtml = !st.sequenceVerified
      ? `
        <div class="hh-cb-tray" aria-label="Unplaced milestone cards">
          ${activeMovables
            .map((ms) => {
              const placedIdx = st.middleSlotIds.indexOf(ms.id);
              const placedAt = placedIdx >= 0 ? placedIdx + 2 : 0;
              return `
                <div class="hh-cb-tray-card ${placedAt ? 'is-placed' : ''}">
                  <div class="hh-cb-slot-label-row">
                    <span class="hh-cb-slot-tag">${placedAt ? `Placed in Slot ${placedAt}` : 'Choose Slot'}</span>
                    ${showDatesInStep1 ? `<span class="hh-cb-date-badge">${escHtml(ms.shortDate)}</span>` : ''}
                  </div>
                  <h4 class="hh-cb-ms-title">${escHtml(ms.shortTitle)}</h4>
                  ${showCueInStep1 ? `<p class="hh-cb-ms-cue">${escHtml(ms.catalyst)}</p>` : ''}
                  ${renderTermChipsHtml(ms, st.openTermKey)}
                  <div class="hh-cb-slot-actions">
                    ${Array.from({ length: middleSlotsCount }, (_, sIdx) => {
                      const slotNum = sIdx + 2;
                      return `
                        <button
                          type="button"
                          class="hh-cb-btn-secondary"
                          data-cb-place-card="${escHtml(ms.id)}"
                          data-cb-target-slot="${sIdx}"
                          ${st.middleSlotIds[sIdx] === ms.id ? 'disabled' : ''}
                        >
                          Slot ${slotNum}
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="hh-cb-slot-actions">
          <button type="button" class="hh-cb-btn-primary" data-cb-check-seq>
            <i class="fa-solid fa-check" aria-hidden="true"></i>
            Check Causal Sequence
          </button>
          ${
            activeRung === 3 && !st.rung3HintShown
              ? `<button type="button" class="hh-cb-btn-secondary" data-cb-show-rung3-hint>
                   <i class="fa-regular fa-lightbulb" aria-hidden="true"></i> Show Catalyst Cue
                 </button>`
              : ''
          }
        </div>
      `
      : '';

    const seqFeedbackHtml = st.sequenceFeedback
      ? `
        <div class="hh-cb-feedback ${st.sequenceFeedback.ok ? 'is-ok' : 'is-complicate'}" role="status" aria-live="polite">
          <div class="hh-cb-feedback-head">
            <i class="fa-solid ${st.sequenceFeedback.ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}" aria-hidden="true"></i>
            <span>${escHtml(st.sequenceFeedback.heading)}</span>
          </div>
          <p>${escHtml(st.sequenceFeedback.message)}</p>
          ${st.sequenceFeedback.repairPrompt ? `<p class="hh-cb-repair-cue">${escHtml(st.sequenceFeedback.repairPrompt)}</p>` : ''}
        </div>
      `
      : '';

    const activeBridge = round.bridges[st.activeBridgeIdx];
    const activeBridgeSolved = Boolean(st.bridgesSolved[st.activeBridgeIdx]);
    const activeBridgeFb = st.bridgeFeedback[st.activeBridgeIdx];
    const activeVerbId = st.chosenVerbs[st.activeBridgeIdx] || '';
    const activeWrongSet = new Set(st.bridgeWrongPick[st.activeBridgeIdx] || []);

    const step2Html = st.sequenceVerified
      ? `
        <section class="hh-cb-section" aria-label="Step 2: Build the Causal Bridges">
          <div class="hh-cb-section-head">
            <div>
              <h3 class="hh-cb-section-title">Step 2: Build the Causal Bridges (${bridgesCompletedCount}/3 analysed)</h3>
              <p class="hh-cb-section-sub">Choose the mechanism that explains how one turning point altered conditions for the next—never settle for mere timeline order.</p>
            </div>
          </div>

          <div class="hh-cb-bridge-tabs" role="tablist" aria-label="Select causal bridge">
            ${round.bridges
              .map((b, idx) => {
                const done = Boolean(st.bridgesSolved[idx] && st.chosenVerbs[idx]);
                const isCur = st.activeBridgeIdx === idx;
                return `
                  <button
                    type="button"
                    role="tab"
                    class="hh-cb-pill-btn ${isCur ? 'is-active' : ''} ${done ? 'is-done' : ''}"
                    aria-selected="${isCur ? 'true' : 'false'}"
                    data-cb-select-bridge="${idx}"
                  >
                    <i class="fa-solid ${done ? 'fa-circle-check' : 'fa-link'}" aria-hidden="true"></i>
                    <span>Bridge ${idx + 1}${activeRung === 1 && idx === 0 ? ' (Model)' : ''}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            activeBridge
              ? `
                <div class="hh-cb-bridge-card">
                  <div class="hh-cb-bridge-endpoints">
                    <span>${escHtml(activeBridge.fromTitle)} (${escHtml(activeBridge.fromDate)})</span>
                    <span class="hh-cb-bridge-arrow"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i> Leads to</span>
                    <span>${escHtml(activeBridge.toTitle)} (${escHtml(activeBridge.toDate)})</span>
                  </div>

                  <div class="hh-cb-option-list">
                    ${activeBridge.options
                      .map((opt, oIdx) => {
                        const letter = ['A', 'B', 'C'][oIdx] || String(oIdx + 1);
                        const isOkSelected = activeBridgeSolved && opt.kind === 'correct';
                        const isWrongSelected = activeWrongSet.has(opt.id);
                        return `
                          <button
                            type="button"
                            class="hh-cb-option-btn ${isOkSelected ? 'is-selected-ok' : ''} ${isWrongSelected ? 'is-selected-wrong' : ''}"
                            data-cb-pick-bridge="${escHtml(opt.id)}"
                            ${activeBridgeSolved ? 'disabled' : ''}
                          >
                            <span class="hh-cb-option-letter">${letter}</span>
                            <span>${escHtml(opt.text)}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>

                  ${
                    activeBridgeFb
                      ? `
                        <div class="hh-cb-feedback ${activeBridgeFb.ok ? 'is-ok' : 'is-complicate'}" role="status" aria-live="polite">
                          <div class="hh-cb-feedback-head">
                            <i class="fa-solid ${activeBridgeFb.ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}" aria-hidden="true"></i>
                            <span>${escHtml(activeBridgeFb.heading)}</span>
                          </div>
                          <p>${escHtml(activeBridgeFb.message)}</p>
                          ${activeBridgeFb.repairPrompt ? `<p class="hh-cb-repair-cue">${escHtml(activeBridgeFb.repairPrompt)}</p>` : ''}
                        </div>
                      `
                      : ''
                  }

                  ${
                    activeBridgeSolved
                      ? `
                        <div>
                          <p class="hh-cb-section-sub" style="margin-bottom:8px;"><strong>Select the precise causal verb</strong> (Woodcock, 2005) to frame this link in an exam paragraph:</p>
                          <div class="hh-cb-verb-row">
                            ${round.verbSet
                              .map(
                                (v) => `
                                  <button
                                    type="button"
                                    class="hh-cb-verb-btn ${activeVerbId === v.id ? 'is-selected' : ''}"
                                    data-cb-pick-verb="${escHtml(v.id)}"
                                  >
                                    <strong>${escHtml(v.label)}</strong>
                                    <span>${escHtml(v.desc)}</span>
                                  </button>
                                `,
                              )
                              .join('')}
                          </div>
                        </div>
                      `
                      : ''
                  }
                </div>
              `
              : ''
          }
        </section>
      `
      : '';

    const stim = round.stimulusChallenge;
    const step3Html =
      st.sequenceVerified && allBridgesDone && requiresStimulus
        ? `
          <section class="hh-cb-section" aria-label="Step 3: Beat the Stimulus Cap">
            <div class="hh-cb-section-head">
              <div>
                <h3 class="hh-cb-section-title">Step 3: Beat the Exam Stimulus Cap</h3>
                <p class="hh-cb-section-sub">
                  Exam questions give you two stimulus points (<strong>${escHtml(stim.stimulusA.shortTitle)}</strong> and <strong>${escHtml(stim.stimulusB.shortTitle)}</strong>).
                  Relying only on those two caps marks at Level 2. Select the missing third milestone inside <strong>${escHtml(round.eraCode)}</strong> that links them.
                </p>
              </div>
            </div>

            <div class="hh-cb-tray">
              ${stim.cards
                .map((c) => {
                  const ms = c.milestone;
                  const isPicked = st.stimulusPickedId === c.id;
                  const stateCls =
                    st.stimulusSolved && c.kind === 'valid_bridge'
                      ? 'is-verified'
                      : isPicked && !st.stimulusSolved
                        ? 'is-slot-target'
                        : '';
                  return `
                    <div class="hh-cb-tray-card ${stateCls}">
                      <div class="hh-cb-slot-label-row">
                        <span class="hh-cb-slot-tag">${escHtml(ms.eraCode || round.eraCode)}</span>
                        <span class="hh-cb-date-badge">${escHtml(ms.shortDate)}</span>
                      </div>
                      <h4 class="hh-cb-ms-title">${escHtml(ms.shortTitle)}</h4>
                      <p class="hh-cb-ms-cue">${escHtml(ms.turningPoint)}</p>
                      <div class="hh-cb-slot-actions">
                        <button
                          type="button"
                          class="hh-cb-btn-primary"
                          data-cb-pick-stim="${escHtml(c.id)}"
                          ${st.stimulusSolved ? 'disabled' : ''}
                        >
                          ${st.stimulusSolved && c.kind === 'valid_bridge' ? 'Selected Third Link' : 'Add as Third Link'}
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>

            ${
              st.stimulusFeedback
                ? `
                  <div class="hh-cb-feedback ${st.stimulusFeedback.ok ? 'is-ok' : 'is-complicate'}" role="status" aria-live="polite">
                    <div class="hh-cb-feedback-head">
                      <i class="fa-solid ${st.stimulusFeedback.ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}" aria-hidden="true"></i>
                      <span>${escHtml(st.stimulusFeedback.heading)}</span>
                    </div>
                    <p>${escHtml(st.stimulusFeedback.message)}</p>
                    ${st.stimulusFeedback.repairPrompt ? `<p class="hh-cb-repair-cue">${escHtml(st.stimulusFeedback.repairPrompt)}</p>` : ''}
                  </div>
                `
                : ''
            }
          </section>
        `
        : '';

    const bonusToggleHtml =
      st.sequenceVerified && allBridgesDone && activeRung === 2 && !st.showBonusStimulus
        ? `
          <div class="hh-cb-slot-actions">
            <button type="button" class="hh-cb-btn-secondary" data-cb-enable-bonus-stim>
              <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
              Try Step 3: Beat the Exam Stimulus Cap
            </button>
          </div>
        `
        : '';

    const narrativeBlocks = roundFinished ? buildModelNarrativeParagraph(round, st.chosenVerbs) : [];
    const plates = round.chain.filter((m) => m.imageUrl);
    const nextEraIdx = activeRoundIdx + 1 < rounds.length ? activeRoundIdx + 1 : -1;

    const synthesisHtml = roundFinished
      ? `
        <section class="hh-cb-synthesis-box" aria-label="Completed Analytical Narrative">
          <div class="hh-cb-section-head">
            <div>
              <h3 class="hh-cb-section-title">Model 3-Beat Analytical Narrative (${escHtml(round.eraCode)})</h3>
              <p class="hh-cb-section-sub">Read how your verified causal bridges and verbs turn 4 milestones into Level 3/4 analytical prose—with zero sequence-only listing.</p>
            </div>
            ${
              nextEraIdx >= 0
                ? `<button type="button" class="hh-cb-btn-primary" data-cb-next-era="${nextEraIdx}">
                     Next Era: ${escHtml(rounds[nextEraIdx].eraCode)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                   </button>`
                : ''
            }
          </div>

          <div class="hh-cb-narrative-block">
            ${narrativeBlocks
              .map(
                (nb) => `
                  <p>
                    <strong>[${nb.stepNum}. ${escHtml(nb.milestone.shortTitle)} · ${escHtml(nb.milestone.shortDate)}]</strong>
                    ${escHtml(nb.sentence)}
                    <strong>${escHtml(nb.connectorText)}</strong>
                  </p>
                `,
              )
              .join('')}
          </div>

          ${bonusToggleHtml}

          ${
            plates.length > 0
              ? `
                <details class="hh-cb-media-drawer">
                  <summary>
                    <span><i class="fa-regular fa-images" aria-hidden="true"></i> Inspect Archival Plates &amp; Context (${plates.length})</span>
                    <span style="font-size:0.85rem;color:#475569;">Collapsed by default for clean reading</span>
                  </summary>
                  <div class="hh-cb-media-grid">
                    ${plates
                      .map(
                        (m) => `
                          <figure class="hh-cb-media-card" style="margin:0;">
                            <img src="${escHtml(getAssetUrl(m.imageUrl))}" alt="${escHtml(m.shortTitle)}" loading="lazy" />
                            <figcaption><strong>${escHtml(m.shortTitle)} (${escHtml(m.shortDate)}):</strong> ${escHtml(m.imageCaption || m.impact)}</figcaption>
                          </figure>
                        `,
                      )
                      .join('')}
                  </div>
                </details>
              `
              : ''
          }

          ${
            isLabFeedbackAllowed()
              ? renderLabFeedbackStripHtml({
                  labId: 'causal-bridge',
                  caseId: round.roundId,
                  title: 'How did this Causal Bridge round work in class or revision?',
                  profile: 'prototype',
                  isSensitive: round.isReflective,
                })
              : ''
          }
        </section>
      `
      : bonusToggleHtml;

    dlg.innerHTML = `
      <header class="hh-cb-header">
        <div class="hh-cb-header-main">
          <div class="hh-cb-kicker-row">
            <span class="hh-cb-badge"><i class="fa-solid fa-link" aria-hidden="true"></i> Causal Bridge Lab</span>
            <span class="hh-cb-meta-pill">${escHtml(round.eraCode)} · ${escHtml(round.dateSpan)}</span>
            ${
              round.isReflective
                ? `<span class="hh-cb-meta-pill"><i class="fa-solid fa-feather" aria-hidden="true"></i> Reflective Study Mode</span>`
                : ''
            }
          </div>
          <h2 id="hh-cb-modal-title" class="hh-cb-title">${escHtml(round.courseTitle)} — ${escHtml(round.eraTitle)}</h2>
        </div>

        <div class="hh-cb-header-actions">
          <button
            type="button"
            class="hh-cb-icon-btn ${isIwbMode ? 'is-active' : ''}"
            data-cb-toggle-iwb
            aria-pressed="${isIwbMode ? 'true' : 'false'}"
            aria-label="IWB Board mode"
            title="Switch to Interactive Whiteboard classroom mode"
          >
            <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
            <span class="hh-cb-btn-label">IWB Board</span>
          </button>
          <button
            type="button"
            class="hh-cb-icon-btn ${isComfortSpacing ? 'is-active' : ''}"
            data-cb-toggle-spacing
            aria-pressed="${isComfortSpacing ? 'true' : 'false'}"
            aria-label="Comfort Spacing"
            title="Toggle BDA 2023 comfort letter and line spacing"
          >
            <i class="fa-solid fa-text-height" aria-hidden="true"></i>
            <span class="hh-cb-btn-label">Comfort Spacing</span>
          </button>
          <button
            type="button"
            class="hh-cb-icon-btn ${isSpeaking ? 'is-active' : ''}"
            data-cb-toggle-audio
            aria-pressed="${isSpeaking ? 'true' : 'false'}"
            aria-label="${isSpeaking ? 'Stop Audio' : 'Read Aloud'}"
            title="Read current step aloud"
          >
            <i class="fa-solid fa-volume-high" aria-hidden="true"></i>
            <span class="hh-cb-btn-label">${isSpeaking ? 'Stop Audio' : 'Read Aloud'}</span>
          </button>
          <button type="button" class="hh-cb-icon-btn" data-cb-share aria-label="Share round" title="Copy direct link">
            <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
            <span class="hh-cb-btn-label">Share</span>
          </button>
          <button type="button" class="hh-cb-close-btn" data-cb-close aria-label="Close Causal Bridge Lab">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      </header>

      <div class="hh-cb-toolbar">
        <div class="hh-cb-toolbar-group" role="group" aria-label="Scaffold rung">
          <span class="hh-cb-toolbar-label">Scaffold:</span>
          ${[
            { r: 1, label: 'Rung 1: Worked' },
            { r: 2, label: 'Rung 2: Cued' },
            { r: 3, label: 'Rung 3: Exam Mode' },
          ]
            .map(
              (item) => `
                <button
                  type="button"
                  class="hh-cb-pill-btn ${activeRung === item.r ? 'is-active' : ''}"
                  data-cb-set-rung="${item.r}"
                >
                  ${escHtml(item.label)}
                </button>
              `,
            )
            .join('')}
        </div>

        <div class="hh-cb-toolbar-group" role="group" aria-label="Switch course era">
          <span class="hh-cb-toolbar-label">Era:</span>
          ${rounds
            .map((r, idx) => {
              const done = isRoundCompleted(r.roundId);
              return `
                <button
                  type="button"
                  class="hh-cb-pill-btn ${idx === activeRoundIdx ? 'is-active' : ''} ${done ? 'is-done' : ''}"
                  data-cb-switch-era="${idx}"
                >
                  ${done ? '<i class="fa-solid fa-circle-check" aria-hidden="true"></i>' : ''}
                  <span>${escHtml(r.eraCode)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="hh-cb-body">
        <div class="hh-cb-container">
          ${
            round.isReflective
              ? `
                <div class="hh-cb-reflective-banner" role="note">
                  <i class="fa-solid fa-feather" aria-hidden="true" style="margin-top:4px;"></i>
                  <p><strong>Reflective Study Mode:</strong> Untimed and unranked. Focus on how human and institutional choices created conditions for later events—nothing in this unit was inevitable.</p>
                </div>
              `
              : ''
          }

          ${
            isIwbMode
              ? `
                <div class="hh-cb-iwb-bar" role="region" aria-label="Interactive Whiteboard Controls">
                  <div class="hh-cb-iwb-keys">
                    <strong>IWB Controls:</strong>
                    <span><kbd>Space</kbd> Toggle dates / advance bridge</span>
                    <span><kbd>←</kbd><kbd>→</kbd> Switch bridge</span>
                    <span><kbd>H</kbd> Hide dates (${hideDatesIwb ? 'Hidden' : 'Shown'})</span>
                    <span><kbd>P</kbd> Pair talk prompt</span>
                  </div>
                  <div class="hh-cb-slot-actions">
                    <button type="button" class="hh-cb-btn-secondary" data-cb-iwb-dates>
                      ${hideDatesIwb ? 'Show Dates' : 'Hide Dates'}
                    </button>
                    <button type="button" class="hh-cb-btn-secondary" data-cb-iwb-think>
                      ${showThinkPromptIwb ? 'Hide Talk Prompt' : '60s Think → Pair Prompt'}
                    </button>
                  </div>
                </div>
                ${
                  showThinkPromptIwb
                    ? `<div class="hh-cb-think-strip" role="note">60s Think → Pair → Mini-Whiteboard: Before revealing, write one causal verb explaining how the earlier milestone changed conditions for the next.</div>`
                    : ''
                }
              `
              : ''
          }

          <div class="hh-cb-progress-strip">
            <span class="hh-cb-progress-text">
              Mastery progress: ${bridgesCompletedCount}/3 Era Bridges Analysed
            </span>
            <div class="hh-cb-step-pills">
              <span class="hh-cb-step-chip ${st.sequenceVerified ? 'is-complete' : 'is-current'}">
                1. Anchor &amp; Sequence
              </span>
              <span class="hh-cb-step-chip ${allBridgesDone ? 'is-complete' : st.sequenceVerified ? 'is-current' : ''}">
                2. Causal Bridges
              </span>
              ${
                requiresStimulus
                  ? `<span class="hh-cb-step-chip ${st.stimulusSolved ? 'is-complete' : allBridgesDone ? 'is-current' : ''}">
                       3. Stimulus Cap
                     </span>`
                  : ''
              }
            </div>
          </div>

          <section class="hh-cb-section" aria-label="Step 1: Anchor and Sequence">
            <div class="hh-cb-section-head">
              <div>
                <h3 class="hh-cb-section-title">Step 1: Anchor &amp; Sequence (${escHtml(round.eraCode)})</h3>
                <p class="hh-cb-section-sub">
                  ${
                    st.sequenceVerified
                      ? 'Sequence verified — dates are now revealed to anchor your causal bridges below.'
                      : activeRung === 1
                        ? 'Rung 1 (Worked): Dates are visible. Slot the 2 middle milestones between Start Anchor and End Outcome.'
                        : activeRung === 2
                          ? 'Rung 2 (Cued): Dates are hidden. Use each catalyst clue to place Slot 2 and Slot 3 in causal order.'
                          : `Rung 3 (Exam Mode): Titles only. Sequence all ${middleSlotsCount} middle milestones before breaking the 2-stimulus ceiling.`
                  }
                </p>
              </div>
              ${
                st.sequenceVerified
                  ? `<span class="hh-cb-step-chip is-complete"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Sequence Locked</span>`
                  : ''
              }
            </div>

            <div class="hh-cb-sequence-grid ${activeChain.length === 5 ? 'is-5-cards' : ''}">
              ${renderFixedAnchorCard(activeStart, '1. Start Anchor')}
              ${middleMsList.map((ms, idx) => renderMiddleSlotCard(idx, ms)).join('')}
              ${renderFixedAnchorCard(activeEnd, `${activeChain.length}. End Outcome`)}
            </div>

            ${trayHtml}
            ${seqFeedbackHtml}
          </section>

          ${step2Html}
          ${step3Html}
          ${synthesisHtml}
        </div>
      </div>
    `;

    bindModalEvents();
  };

  const bindModalEvents = () => {
    const round = getRound();
    const st = getState(round);

    dlg.querySelectorAll('[data-cb-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeCausalBridgeModal());
    });

    dlg.querySelector('[data-cb-share]')?.addEventListener('click', (e) => {
      shareResearchLabCase({
        lab: 'causal-bridge',
        caseId: round.roundId,
        title: `${round.courseTitle} (${round.eraCode})`,
        btnEl: e.currentTarget,
      });
    });

    dlg.querySelector('[data-cb-toggle-iwb]')?.addEventListener('click', () => {
      isIwbMode = !isIwbMode;
      renderModal();
    });

    dlg.querySelector('[data-cb-toggle-spacing]')?.addEventListener('click', () => {
      isComfortSpacing = !isComfortSpacing;
      renderModal();
    });

    dlg.querySelector('[data-cb-toggle-audio]')?.addEventListener('click', () => {
      if (isSpeaking) {
        stopSpeech();
        isSpeaking = false;
      } else {
        isSpeaking = true;
        speakTextUk(getSpeakableText(round, st));
      }
      renderModal();
    });

    dlg.querySelector('[data-cb-iwb-dates]')?.addEventListener('click', () => {
      hideDatesIwb = !hideDatesIwb;
      renderModal();
    });

    dlg.querySelector('[data-cb-iwb-think]')?.addEventListener('click', () => {
      showThinkPromptIwb = !showThinkPromptIwb;
      renderModal();
    });

    dlg.querySelectorAll('[data-cb-set-rung]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRung = Number(btn.dataset.cbSetRung || 1);
        stopSpeech();
        isSpeaking = false;
        renderModal();
      });
    });

    dlg.querySelectorAll('[data-cb-switch-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.dataset.cbSwitchEra || 0);
        if (nextIdx >= 0 && nextIdx < rounds.length) {
          activeRoundIdx = nextIdx;
          stopSpeech();
          isSpeaking = false;
          renderModal();
        }
      });
    });

    dlg.querySelectorAll('[data-cb-next-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.dataset.cbNextEra || 0);
        if (nextIdx >= 0 && nextIdx < rounds.length) {
          activeRoundIdx = nextIdx;
          stopSpeech();
          isSpeaking = false;
          dlg.querySelector('.hh-cb-body')?.scrollTo?.({ top: 0, behavior: 'smooth' });
          renderModal();
        }
      });
    });

    dlg.querySelectorAll('[data-cb-term]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.cbTerm || '';
        st.openTermKey = st.openTermKey === k ? '' : k;
        renderModal();
      });
    });

    dlg.querySelectorAll('[data-cb-place-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cardId = btn.dataset.cbPlaceCard;
        const targetIdx = Number(btn.dataset.cbTargetSlot);
        if (!cardId || isNaN(targetIdx) || targetIdx < 0 || targetIdx >= st.middleSlotIds.length) return;

        const existingIdx = st.middleSlotIds.indexOf(cardId);
        const displacedId = st.middleSlotIds[targetIdx];
        st.middleSlotIds[targetIdx] = cardId;
        if (existingIdx >= 0 && existingIdx !== targetIdx) {
          st.middleSlotIds[existingIdx] = displacedId || null;
        }
        // In 2-slot mode (Rungs 1-2), placing 1 card cleanly auto-fills the remaining slot
        if (st.middleSlotIds.length === 2) {
          const otherIdx = targetIdx === 0 ? 1 : 0;
          if (!st.middleSlotIds[otherIdx]) {
            const otherId = round.movableCards.find((m) => m.id !== cardId)?.id || null;
            st.middleSlotIds[otherIdx] = otherId;
          }
        }
        st.sequenceFeedback = null;
        renderModal();
      });
    });

    dlg.querySelectorAll('[data-cb-clear-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotIdx = Number(btn.dataset.cbClearSlot);
        if (slotIdx >= 0 && slotIdx < st.middleSlotIds.length) {
          st.middleSlotIds[slotIdx] = null;
        }
        st.sequenceFeedback = null;
        renderModal();
      });
    });

    dlg.querySelectorAll('[data-cb-swap-slots]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [a, b] = String(btn.dataset.cbSwapSlots || '0,1')
          .split(',')
          .map((n) => Number(n));
        if (
          a >= 0 &&
          b >= 0 &&
          a < st.middleSlotIds.length &&
          b < st.middleSlotIds.length &&
          a !== b
        ) {
          const tmp = st.middleSlotIds[a];
          st.middleSlotIds[a] = st.middleSlotIds[b];
          st.middleSlotIds[b] = tmp;
        }
        st.sequenceFeedback = null;
        renderModal();
      });
    });

    dlg.querySelector('[data-cb-show-rung3-hint]')?.addEventListener('click', () => {
      st.rung3HintShown = true;
      renderModal();
    });

    dlg.querySelector('[data-cb-check-seq]')?.addEventListener('click', () => {
      const res = evaluateSequenceAttempt(round, st.middleSlotIds, { rung: activeRung });
      st.sequenceFeedback = res;
      if (res.ok) {
        st.sequenceVerified = true;
      } else if (activeRung === 3) {
        st.rung3HintShown = true;
      }
      renderModal();
    });

    dlg.querySelectorAll('[data-cb-select-bridge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.activeBridgeIdx = Number(btn.dataset.cbSelectBridge || 0);
        renderModal();
      });
    });

    dlg.querySelectorAll('[data-cb-pick-bridge]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const optId = btn.dataset.cbPickBridge || '';
        const idx = st.activeBridgeIdx;
        const res = evaluateBridgeChoice(round, idx, optId);
        st.bridgeFeedback[idx] = res;
        if (res.ok) {
          st.bridgesSolved[idx] = true;
        } else {
          const list = st.bridgeWrongPick[idx] || [];
          if (!list.includes(optId)) list.push(optId);
          st.bridgeWrongPick[idx] = list;
        }
        renderModal();
      });
    });

    dlg.querySelectorAll('[data-cb-pick-verb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const verbId = btn.dataset.cbPickVerb || '';
        const idx = st.activeBridgeIdx;
        st.chosenVerbs[idx] = verbId;
        const nextUnsolved = [0, 1, 2].find((i) => !st.bridgesSolved[i] || !st.chosenVerbs[i]);
        if (nextUnsolved !== undefined && nextUnsolved !== idx) {
          st.activeBridgeIdx = nextUnsolved;
        }
        renderModal();
      });
    });

    dlg.querySelector('[data-cb-enable-bonus-stim]')?.addEventListener('click', () => {
      st.showBonusStimulus = true;
      renderModal();
    });

    dlg.querySelectorAll('[data-cb-pick-stim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cardId = btn.dataset.cbPickStim || '';
        st.stimulusPickedId = cardId;
        const res = evaluateStimulusChoice(round, cardId);
        st.stimulusFeedback = res;
        if (res.ok) {
          st.stimulusSolved = true;
        }
        renderModal();
      });
    });

    dlg.querySelectorAll('[data-cb-media-drawer], .hh-cb-media-drawer').forEach(() => {});
    dlg.querySelectorAll('.hh-cb-media-card img').forEach((img) => {
      img.addEventListener('error', () => {
        const card = img.closest('.hh-cb-media-card');
        if (card) card.style.display = 'none';
      });
    });

    bindLabFeedbackContainer(dlg);
  };

  if (activeKeyHandler && typeof document !== 'undefined') {
    document.removeEventListener('keydown', activeKeyHandler);
  }
  activeKeyHandler = (e) => {
    if (!dlg.open || !isIwbMode) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) return;
    const round = getRound();
    const st = getState(round);

    if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      hideDatesIwb = !hideDatesIwb;
      renderModal();
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      showThinkPromptIwb = !showThinkPromptIwb;
      renderModal();
    } else if (e.key === 'ArrowRight' && st.sequenceVerified) {
      e.preventDefault();
      st.activeBridgeIdx = Math.min(2, st.activeBridgeIdx + 1);
      renderModal();
    } else if (e.key === 'ArrowLeft' && st.sequenceVerified) {
      e.preventDefault();
      st.activeBridgeIdx = Math.max(0, st.activeBridgeIdx - 1);
      renderModal();
    } else if (e.code === 'Space' && !e.target?.closest('button, summary, a')) {
      e.preventDefault();
      if (hideDatesIwb) {
        hideDatesIwb = false;
      } else if (st.sequenceVerified && st.activeBridgeIdx < 2) {
        st.activeBridgeIdx += 1;
      } else {
        showThinkPromptIwb = !showThinkPromptIwb;
      }
      renderModal();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', activeKeyHandler);
  }

  renderModal();
}
