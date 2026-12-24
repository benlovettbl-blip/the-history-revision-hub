/**
 * src/gcse_guided_revision.js
 *
 * Simple "10-Minute Topic Revision" Guided Funnel across all 28 GCSE courses.
 * Stitches together existing verified lesson data (stages, vocab, quiz, optional
 * Quick Story, Phase 1 tariff-honest Exam Card, and Spec Confidence) into a
 * calm, distraction-free linear session with zero fabricated prose.
 */

import './gcse_guided_revision.css';
import { ensureUnitLoaded } from './storage.js';
import {
  resolveGcseExamUnitId,
  buildUnitExamDirectory,
} from './engine/mobile_exam_adapter.js';
import {
  renderSingleExamCard,
  stopExamTrainerAudioAndTimers,
} from './mobile_exam_trainer.js';
import { loadUnitSpecTree } from './spec_explorer_mindmap.js';
import {
  getTopicRevisionRecord,
  getWeeklySessionCount,
  saveRevisionCheckpoint,
  loadRevisionCheckpoint,
  pickRecommendedRevisionTopic,
  recordGuidedSessionOutcome,
} from './gcse_revision_store.js';
import { buildGuidedSessionPlanFromData } from './engine/gcse_guided_plan_builder.js';

export { buildGuidedSessionPlanFromData };

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders the compact "10-Minute Guided Revision" Hero Card at the top of Exam & Spec Hub.
 */
export function renderGuidedRevisionHeroCard(
  mountEl,
  rawUnitId,
  directory,
  specTree,
  { onComplete = null } = {},
) {
  if (!mountEl || !directory) return;
  const unitId = resolveGcseExamUnitId(rawUnitId);
  const rec = pickRecommendedRevisionTopic(unitId, directory, specTree);
  const weeklyCount = getWeeklySessionCount();
  const checkpoint = loadRevisionCheckpoint(unitId);

  const lessonsWithQs = (directory.lessons || []).filter((l) => l.questionCount > 0);
  const selectableLessons = lessonsWithQs.length > 0 ? lessonsWithQs : (directory.lessons || []);
  let selectedLessonIndex = rec.lessonIndex;
  let selectedMode = rec.suggestedMode || 'okay';

  const toneLabel = {
    red: 'is-red',
    amber: 'is-amber',
    green: 'is-green',
    blue: 'is-blue',
  }[rec.badgeTone || 'blue'];

  const resumeBtnHtml = checkpoint
    ? `<button type="button" class="grf-resume-btn" id="grf-hero-resume-btn">
        <i class="fa-solid fa-play"></i>
        <span>Resume Saved Session</span>
      </button>`
    : '';

  mountEl.innerHTML = `
    <section class="grf-hero-card" aria-label="10-Minute Guided Revision">
      <div class="grf-hero-main">
        <div class="grf-hero-top">
          <div class="grf-hero-eyebrow">⚡ 10-Minute Guided Revision</div>
          ${
            weeklyCount > 0
              ? `<span class="grf-weekly-pill">✓ ${weeklyCount} ${weeklyCount === 1 ? 'session' : 'sessions'} this week</span>`
              : ''
          }
        </div>

        <div class="grf-hero-rec-row">
          <h2 class="grf-hero-title" id="grf-hero-topic-heading">${escapeHtml(rec.lessonCode)}: ${escapeHtml(rec.cleanTitle)}</h2>
          <span class="grf-reason-pill ${toneLabel}" id="grf-hero-reason">${escapeHtml(rec.reason)}</span>
        </div>

        <div class="grf-hero-controls">
          <label class="grf-select-wrap">
            <span class="grf-sr-only">Choose topic</span>
            <select id="grf-hero-topic-select" class="grf-topic-select" aria-label="Choose GCSE revision topic">
              ${selectableLessons
                .map(
                  (l) => `
                    <option value="${l.lessonIndex}" ${l.lessonIndex === selectedLessonIndex ? 'selected' : ''}>
                      ${escapeHtml(l.lessonCode)}: ${escapeHtml(l.cleanTitle)}
                    </option>
                  `,
                )
                .join('')}
            </select>
          </label>

          <div class="grf-feel-group" role="group" aria-label="How confident do you feel on this topic?">
            <button type="button" class="grf-feel-pill ${selectedMode === 'rusty' ? 'is-active' : ''}" data-grf-mode="rusty">
              Rusty <span class="grf-feel-sub">(+2m recap)</span>
            </button>
            <button type="button" class="grf-feel-pill ${selectedMode === 'okay' ? 'is-active' : ''}" data-grf-mode="okay">
              Okay
            </button>
            <button type="button" class="grf-feel-pill ${selectedMode === 'test_me' ? 'is-active' : ''}" data-grf-mode="test_me">
              Test Me
            </button>
          </div>
        </div>
      </div>

      <div class="grf-hero-cta-col">
        <button type="button" class="grf-start-btn" id="grf-hero-start-btn">
          <i class="fa-solid fa-bolt"></i>
          <span>Start 10-Min Revision</span>
        </button>
        ${resumeBtnHtml}
      </div>
    </section>
  `;

  const selectEl = mountEl.querySelector('#grf-hero-topic-select');
  const headingEl = mountEl.querySelector('#grf-hero-topic-heading');
  const reasonEl = mountEl.querySelector('#grf-hero-reason');
  const feelBtns = mountEl.querySelectorAll('[data-grf-mode]');

  const syncFeelButtons = (nextMode) => {
    selectedMode = nextMode;
    feelBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-grf-mode') === nextMode));
  };

  selectEl?.addEventListener('change', () => {
    selectedLessonIndex = parseInt(selectEl.value, 10) || 0;
    const picked = selectableLessons.find((l) => l.lessonIndex === selectedLessonIndex);
    if (picked && headingEl) {
      headingEl.textContent = `${picked.lessonCode}: ${picked.cleanTitle}`;
    }
    const storedRec = getTopicRevisionRecord(unitId, selectedLessonIndex);
    if (reasonEl) {
      if (selectedLessonIndex === rec.lessonIndex) {
        reasonEl.textContent = rec.reason;
        reasonEl.className = `grf-reason-pill ${toneLabel}`;
      } else if (storedRec?.status === 'red') {
        reasonEl.textContent = 'Last rated Rusty';
        reasonEl.className = 'grf-reason-pill is-red';
        syncFeelButtons('rusty');
      } else if (storedRec?.status === 'green') {
        reasonEl.textContent = 'Last rated Exam-Ready';
        reasonEl.className = 'grf-reason-pill is-green';
        syncFeelButtons('test_me');
      } else {
        reasonEl.textContent = 'Chosen topic';
        reasonEl.className = 'grf-reason-pill is-blue';
        syncFeelButtons('okay');
      }
    }
  });

  feelBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      syncFeelButtons(btn.getAttribute('data-grf-mode') || 'okay');
    }),
  );

  mountEl.querySelector('#grf-hero-start-btn')?.addEventListener('click', () => {
    launchGuidedRevisionSession(unitId, {
      lessonIndex: selectedLessonIndex,
      mode: selectedMode,
      onComplete,
    });
  });

  mountEl.querySelector('#grf-hero-resume-btn')?.addEventListener('click', () => {
    if (!checkpoint) return;
    launchGuidedRevisionSession(unitId, {
      lessonIndex: checkpoint.lessonIndex,
      mode: checkpoint.mode,
      resumeCheckpoint: checkpoint,
      onComplete,
    });
  });
}

/**
 * Opens the distraction-free 10-Minute Guided Revision Focus Tunnel.
 */
export async function launchGuidedRevisionSession(
  rawUnitId,
  { lessonIndex = null, mode = null, startStep = null, examQuestionId = null, examStem = '', resumeCheckpoint = null, onComplete = null } = {},
) {
  if (typeof document === 'undefined') return;
  stopExamTrainerAudioAndTimers();
  document.getElementById('grf-focus-overlay')?.remove();

  const unitId = resolveGcseExamUnitId(rawUnitId);
  const [unitData, directory, specTree] = await Promise.all([
    ensureUnitLoaded(unitId),
    buildUnitExamDirectory(unitId),
    loadUnitSpecTree(unitId),
  ]);

  const rec = pickRecommendedRevisionTopic(unitId, directory, specTree);
  const targetLessonIndex =
    typeof resumeCheckpoint?.lessonIndex === 'number'
      ? resumeCheckpoint.lessonIndex
      : typeof lessonIndex === 'number'
        ? lessonIndex
        : rec.lessonIndex;
  const resolvedMode = resumeCheckpoint?.mode || mode || rec.suggestedMode || 'okay';
  const prevTopicRec = getTopicRevisionRecord(unitId, targetLessonIndex);

  const plan = buildGuidedSessionPlanFromData(
    unitId,
    unitData,
    directory,
    targetLessonIndex,
    resolvedMode,
    prevTopicRec?.seenQuestionIds || [],
  );

  if (examQuestionId || examStem) {
    const lessonQs = directory?.lessons?.[targetLessonIndex]?.questions || [];
    const normExamText = (raw) =>
      String(raw || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[’‘]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/[–—]/g, '-')
        .replace(/^\s*(?:Q?\d+(?:\([a-z0-9]+\))?\.?\s*)/i, '')
        .replace(/\s*[\[(]\d+\s*marks?[\])]\s*$/i, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
    const normStem = normExamText(examStem);
    const matchedQ =
      (examQuestionId && lessonQs.find((q) => q && q.id === examQuestionId)) ||
      (normStem &&
        lessonQs.find((q) => {
          const qText = normExamText(q?.question || q?.prompt || '');
          return qText && (qText.includes(normStem) || normStem.includes(qText));
        }));
    if (matchedQ) plan.examQuestion = matchedQ;
  }

  const requestedStep =
    startStep === 'exam' && plan.examQuestion
      ? 'exam'
      : startStep === 'recall'
        ? 'recall'
        : null;

  const sessionState = {
    step: requestedStep || resumeCheckpoint?.step || (plan.includeRecap ? 'recap' : 'recall'),
    includeRecap: requestedStep ? false : resumeCheckpoint?.step === 'recap' ? true : plan.includeRecap,
    recallIdx: Number(resumeCheckpoint?.recallIdx) || 0,
    recallAnswers: Array.isArray(resumeCheckpoint?.recallAnswers)
      ? resumeCheckpoint.recallAnswers
      : [],
    inRetryRound: false,
    retryQueue: [],
    retryIdx: 0,
    retrySelected: null,
    examActivity: {
      compared: false,
      selfCheckedCount: 0,
      totalSelfChecks: plan.examQuestion?.tryIt?.selfChecks?.length || 0,
      capChecked: false,
    },
    ratingSaved: null,
  };

  if (sessionState.step === 'recall' && sessionState.recallIdx >= plan.recallQuestions.length) {
    sessionState.recallIdx = 0;
  }
  if (sessionState.step === 'exam' && !plan.examQuestion) {
    sessionState.step = 'confidence';
  }

  const overlay = document.createElement('div');
  overlay.id = 'grf-focus-overlay';
  overlay.className = 'grf-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `10-Minute Revision: ${plan.lessonCode} ${plan.cleanTitle}`);
  document.body.classList.add('hh-guided-focus-open');
  document.body.appendChild(overlay);

  const persistCheckpointNow = () => {
    if (sessionState.ratingSaved) return;
    saveRevisionCheckpoint({
      unitId,
      lessonIndex: plan.lessonIndex,
      mode: plan.mode,
      step: sessionState.step,
      recallIdx: sessionState.recallIdx,
      recallAnswers: sessionState.recallAnswers,
      examQuestionId: plan.examQuestion?.id || null,
    });
  };

  let keyListener = null;

  const closeOverlay = ({ save = true } = {}) => {
    if (save) persistCheckpointNow();
    stopExamTrainerAudioAndTimers();
    if (keyListener) document.removeEventListener('keydown', keyListener);
    document.body.classList.remove('hh-guided-focus-open');
    overlay.remove();
  };

  const getRecallStats = () => {
    const total = Math.max(1, plan.recallQuestions.length);
    const correctCount = sessionState.recallAnswers.filter((a) => a && a.isCorrect).length;
    const pct = Math.round((correctCount / total) * 100);
    const missedItems = sessionState.recallAnswers
      .filter((a) => a && !a.isCorrect)
      .map((a) => plan.recallQuestions[a.qIdx])
      .filter(Boolean);
    return { total, correctCount, pct, missedItems };
  };

  const getStepMeta = () => {
    const steps = [];
    if (sessionState.includeRecap) steps.push({ key: 'recap', label: 'Recap' });
    steps.push({ key: 'recall', label: '1. Quick Recall' });
    if (plan.examQuestion) steps.push({ key: 'exam', label: '2. Exam Question' });
    steps.push({ key: 'confidence', label: '3. Confidence' });
    const minsLeft =
      sessionState.step === 'recap'
        ? '~10m left'
        : sessionState.step === 'recall'
          ? '~8m left'
          : sessionState.step === 'exam'
            ? '~5m left'
            : '~1m left';
    return { steps, minsLeft };
  };

  const renderTunnel = () => {
    const { steps, minsLeft } = getStepMeta();
    const activeIdx = Math.max(
      0,
      steps.findIndex((s) => s.key === sessionState.step),
    );

    const stepperHtml = steps
      .map((s, idx) => {
        const cls = idx < activeIdx ? 'is-done' : idx === activeIdx ? 'is-active' : '';
        return `<span class="grf-step-pill ${cls}">${idx < activeIdx ? '✓ ' : ''}${escapeHtml(s.label)}</span>`;
      })
      .join('');

    let bodyHtml = '';

    // --- STEP 0: OPTIONAL RECAP (RUSTY MODE OR USER TOGGLE) ---
    if (sessionState.step === 'recap') {
      const hasStory =
        typeof window !== 'undefined' &&
        typeof window.getLessonInfographicCount === 'function' &&
        window.getLessonInfographicCount(unitId, plan.lessonId) > 0;
      const hasRapidMap = Boolean(
        typeof window !== 'undefined' &&
          typeof window.hasRapidMapUnit === 'function' &&
          window.hasRapidMapUnit(unitId) &&
          plan.lessonId,
      );

      bodyHtml = `
        <div class="grf-card">
          <div class="grf-card-head">
            <div>
              <div class="grf-step-kicker">2-Minute Story Recap</div>
              <h2 class="grf-card-title">${escapeHtml(plan.lessonCode)}: ${escapeHtml(plan.cleanTitle)}</h2>
            </div>
            ${
              hasRapidMap || hasStory
                ? `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    ${
                      hasRapidMap
                        ? `<button type="button" class="grf-story-btn" data-grf-action="open-rapid-map" style="background:rgba(16,185,129,0.14);border-color:#10b981;color:#065f46;">
                            <i class="fa-solid fa-bolt" style="color:#059669;"></i>
                            <span>1-Min Recap</span>
                          </button>`
                        : ''
                    }
                    ${
                      hasStory
                        ? `<button type="button" class="grf-story-btn" data-grf-action="open-story">
                            <i class="fa-solid fa-film"></i>
                            <span>Open 2-Min Story</span>
                          </button>`
                        : ''
                    }
                  </div>`
                : ''
            }
          </div>

          <div class="grf-stage-list">
            ${plan.recapStages
              .map(
                (st) => `
                  <div class="grf-stage-row">
                    <span class="grf-stage-num">${st.num}</span>
                    <div>
                      <div class="grf-stage-title">${escapeHtml(st.title)}</div>
                      ${st.summary ? `<div class="grf-stage-summary">${escapeHtml(st.summary)}</div>` : ''}
                    </div>
                  </div>
                `,
              )
              .join('')}
          </div>

          ${
            plan.vocab.length > 0
              ? `
                <div class="grf-vocab-box">
                  <div class="grf-vocab-head">Key Terms to Watch Out For</div>
                  <div class="grf-vocab-grid">
                    ${plan.vocab
                      .map(
                        (v) => `
                          <div class="grf-vocab-chip">
                            <strong>${escapeHtml(v.term)}:</strong> ${escapeHtml(v.definition)}
                          </div>
                        `,
                      )
                      .join('')}
                  </div>
                </div>
              `
              : ''
          }

          <div class="grf-card-footer">
            <button type="button" class="grf-primary-btn" data-grf-action="go-recall">
              <span>Start Quick Recall (5 Questions)</span>
              <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      `;
    }

    // --- STEP 1: QUICK RECALL (5 QUESTIONS + 1 GENTLE RETRY ROUND) ---
    else if (sessionState.step === 'recall') {
      const isRetry = sessionState.inRetryRound;
      const qIdx = isRetry ? sessionState.retryQueue[sessionState.retryIdx] : sessionState.recallIdx;
      const q = plan.recallQuestions[qIdx];

      if (!q) {
        sessionState.step = plan.examQuestion ? 'exam' : 'confidence';
        renderTunnel();
        return;
      }

      const existingAns = isRetry
        ? sessionState.retrySelected
        : sessionState.recallAnswers[sessionState.recallIdx] || null;
      const answered = Boolean(existingAns);
      const totalInPhase = isRetry ? sessionState.retryQueue.length : plan.recallQuestions.length;
      const currentNum = isRetry ? sessionState.retryIdx + 1 : sessionState.recallIdx + 1;

      const letters = ['A', 'B', 'C', 'D', 'E'];
      const optionsHtml = q.shuffledOptions
        .map((opt, oIdx) => {
          let cls = '';
          if (answered) {
            if (opt === q.correctAnswer) cls = 'is-correct';
            else if (existingAns.picked === opt) cls = 'is-wrong';
          }
          return `
            <button
              type="button"
              class="grf-opt-btn ${cls}"
              data-grf-action="pick-recall-opt"
              data-opt-idx="${oIdx}"
              ${answered ? 'disabled' : ''}
            >
              <span class="grf-opt-key">${letters[oIdx] || oIdx + 1}</span>
              <span class="grf-opt-text">${escapeHtml(opt)}</span>
            </button>
          `;
        })
        .join('');

      bodyHtml = `
        <div class="grf-card">
          <div class="grf-recall-meta">
            <span class="grf-step-kicker">${
              isRetry
                ? `Quick Second Chance (${currentNum} of ${totalInPhase})`
                : `Quick Recall · Question ${currentNum} of ${totalInPhase}`
            }</span>
            <div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
              ${
                q.sourceBadge
                  ? `<span class="grf-interleave-pill">${escapeHtml(q.sourceBadge)}</span>`
                  : ''
              }
              ${
                !sessionState.includeRecap && !isRetry
                  ? `<button type="button" class="grf-text-link" data-grf-action="open-recap">Feels rusty? 2m Recap</button>`
                  : ''
              }
            </div>
          </div>

          <h2 class="grf-recall-question">${escapeHtml(q.question)}</h2>

          <div class="grf-opt-list">
            ${optionsHtml}
          </div>

          ${
            answered
              ? `
                <div class="grf-recall-feedback ${existingAns.isCorrect ? 'is-correct' : 'is-wrong'}">
                  <div class="grf-feedback-title">${existingAns.isCorrect ? '✓ Spot on!' : `Not quite — Answer: ${escapeHtml(q.correctAnswer)}`}</div>
                  ${q.explanation ? `<div class="grf-feedback-exp">${escapeHtml(q.explanation)}</div>` : ''}
                </div>
                <div class="grf-card-footer">
                  <button type="button" class="grf-primary-btn" data-grf-action="next-recall">
                    <span>${
                      isRetry
                        ? sessionState.retryIdx + 1 < sessionState.retryQueue.length
                          ? 'Next Retry'
                          : plan.examQuestion
                            ? 'Continue to Exam Question'
                            : 'Continue to Confidence Check'
                        : sessionState.recallIdx + 1 < plan.recallQuestions.length
                          ? 'Next Question'
                          : 'Continue'
                    }</span>
                    <i class="fa-solid fa-arrow-right"></i>
                  </button>
                </div>
              `
              : ''
          }
        </div>
      `;
    }

    // --- STEP 2: ONE TARIFF-MATCHED EXAM CARD ---
    else if (sessionState.step === 'exam') {
      bodyHtml = `
        <div class="grf-exam-step-wrap">
          <div class="grf-exam-banner">
            <div>
              <div class="grf-step-kicker">Step 2 · Apply It to 1 Real Exam Question</div>
              <div class="grf-exam-sub">Draft or jot on paper, compare with the Grade 9 model, then rate your confidence.</div>
            </div>
          </div>
          <div id="grf-exam-card-mount"></div>
          <div class="grf-exam-bottom-bar">
            <button type="button" class="grf-secondary-btn" data-grf-action="back-to-recall">
              <i class="fa-solid fa-arrow-left"></i> Back
            </button>
            <button type="button" class="grf-primary-btn" data-grf-action="go-confidence">
              <span>Finish &amp; Rate Confidence</span>
              <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      `;
    }

    // --- STEP 3: METACOGNITIVE CONFIDENCE CHECK & SPACED RETURN ---
    else {
      const { total, correctCount, pct, missedItems } = getRecallStats();
      const ea = sessionState.examActivity;
      const examSummary = !plan.examQuestion
        ? 'No exam question linked'
        : ea.selfCheckedCount > 0
          ? `${ea.selfCheckedCount} / ${ea.totalSelfChecks} examiner checks ticked`
          : ea.compared
            ? 'Compared with Grade 9 Answer'
            : ea.capChecked
              ? 'Spot the Cap completed'
              : 'Reviewed question';

      const saved = sessionState.ratingSaved;
      const nextRec = pickRecommendedRevisionTopic(unitId, directory, specTree);
      const gamesEnabled =
        typeof document !== 'undefined' &&
        !document.getElementById('nav-unit-arcade')?.dataset?.hhHiddenBySchool;

      bodyHtml = `
        <div class="grf-card">
          <div class="grf-step-kicker">Step 3 · How Solid Is ${escapeHtml(plan.lessonCode)} Now?</div>
          <h2 class="grf-card-title">${escapeHtml(plan.cleanTitle)}</h2>

          <div class="grf-summary-strip">
            <div class="grf-summary-stat">
              <span class="grf-stat-label">Quick Recall</span>
              <strong class="grf-stat-value">${correctCount} / ${total} (${pct}%)</strong>
            </div>
            <div class="grf-summary-stat">
              <span class="grf-stat-label">Exam Practice</span>
              <strong class="grf-stat-value">${escapeHtml(examSummary)}</strong>
            </div>
          </div>

          ${
            missedItems.length > 0
              ? `
                <div class="grf-missed-box">
                  <div class="grf-missed-head">Watch out next time:</div>
                  ${missedItems
                    .slice(0, 2)
                    .map(
                      (m) => `
                        <div class="grf-missed-row">
                          <strong>${escapeHtml(m.correctAnswer)}:</strong>
                          <span>${escapeHtml(m.explanation || m.question)}</span>
                        </div>
                      `,
                    )
                    .join('')}
                </div>
              `
              : ''
          }

          ${
            !saved
              ? `
                <div class="grf-rating-prompt">Tap your confidence rating to schedule your next spaced refresh &amp; update the Spec Checklist:</div>
                <div class="grf-rating-grid">
                  <button type="button" class="grf-rate-btn is-red" data-grf-action="save-rating" data-rating="red">
                    <span class="grf-rate-dot">🔴</span>
                    <strong>Still Rusty</strong>
                    <span>Revisit in 2 days</span>
                  </button>
                  <button type="button" class="grf-rate-btn is-amber" data-grf-action="save-rating" data-rating="amber">
                    <span class="grf-rate-dot">🟡</span>
                    <strong>Getting There</strong>
                    <span>Revisit in 7 days</span>
                  </button>
                  <button type="button" class="grf-rate-btn is-green" data-grf-action="save-rating" data-rating="green">
                    <span class="grf-rate-dot">🟢</span>
                    <strong>Exam-Ready</strong>
                    <span>Revisit in 14 days</span>
                  </button>
                </div>
              `
              : `
                <div class="grf-saved-banner">
                  <div class="grf-saved-title">✓ Session Saved! (${saved.weeklyCount} ${saved.weeklyCount === 1 ? 'session' : 'sessions'} this week)</div>
                  <div class="grf-saved-sub">
                    ${
                      saved.requestedStatus === 'green' && saved.effectiveStatus !== 'green'
                        ? `Recall was ${pct}% (< 80%), so we marked this <strong>Amber</strong> and scheduled a fresh check in <strong>${saved.nextDueDays} days</strong>.`
                        : `${escapeHtml(plan.lessonCode)} scheduled for refresh in <strong>${saved.nextDueDays} days</strong> &amp; synced with your Spec Checklist.`
                    }
                  </div>
                </div>
                <div class="grf-done-actions">
                  <button type="button" class="grf-primary-btn" data-grf-action="done-close">
                    <i class="fa-solid fa-check"></i>
                    <span>Done for Today</span>
                  </button>
                  ${
                    nextRec && nextRec.lessonIndex !== plan.lessonIndex
                      ? `<button type="button" class="grf-secondary-btn" data-grf-action="next-topic" data-lesson-index="${nextRec.lessonIndex}" data-mode="${escapeHtml(nextRec.suggestedMode)}">
                          <span>Next Topic: ${escapeHtml(nextRec.lessonCode)} →</span>
                        </button>`
                      : ''
                  }
                </div>
                ${
                  gamesEnabled
                    ? `<div class="grf-winddown-row">
                        <button type="button" class="grf-text-link" data-grf-action="open-games">
                          🎮 Optional 3-Min Games Hub Wind-Down →
                        </button>
                      </div>`
                    : ''
                }
              `
          }
        </div>
      `;
    }

    overlay.innerHTML = `
      <div class="grf-shell">
        <header class="grf-topbar">
          <div class="grf-topbar-left">
            <span class="grf-topic-badge">${escapeHtml(plan.lessonCode)}</span>
            <div class="grf-stepper">${stepperHtml}</div>
          </div>
          <div class="grf-topbar-right">
            <span class="grf-time-left">${escapeHtml(minsLeft)}</span>
            <button type="button" class="grf-exit-btn" data-grf-action="exit">
              <i class="fa-solid fa-xmark"></i>
              <span>${sessionState.ratingSaved ? 'Close' : 'Save & Exit'}</span>
            </button>
          </div>
        </header>
        <main class="grf-stage-wrap">
          ${bodyHtml}
        </main>
      </div>
    `;

    // Mount isolated Phase 1 Exam Card on Step 2
    if (sessionState.step === 'exam' && plan.examQuestion) {
      const mount = overlay.querySelector('#grf-exam-card-mount');
      if (mount) {
        const defaultPanel =
          plan.mode === 'rusty' && plan.examQuestion.examinerCap ? 'cap' : 'try';
        renderSingleExamCard(mount, unitId, plan.examQuestion, {
          openPanel: defaultPanel,
          onActivity: (act) => {
            sessionState.examActivity = act;
          },
        });
      }
    }
  };

  keyListener = (e) => {
    if (sessionState.step !== 'recall') return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (/^[1-4]$/.test(e.key)) {
      const idx = parseInt(e.key, 10) - 1;
      const btn = overlay.querySelector(`[data-grf-action="pick-recall-opt"][data-opt-idx="${idx}"]`);
      if (btn && !btn.disabled) btn.click();
    }
  };
  document.addEventListener('keydown', keyListener);

  overlay.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-grf-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-grf-action');

    if (action === 'exit') {
      closeOverlay({ save: !sessionState.ratingSaved });
      if (typeof window !== 'undefined' && typeof window.hhRefreshGcseRevisePill === 'function') {
        window.hhRefreshGcseRevisePill();
      }
      if (typeof onComplete === 'function') await onComplete();
      return;
    }

    if (action === 'open-story') {
      window.openLessonInfographicModal?.(plan.lessonId, unitId);
      return;
    }

    if (action === 'open-rapid-map') {
      window.openRapidMapModal?.(unitId, plan.lessonId, { autoNext: false });
      return;
    }

    if (action === 'open-recap') {
      sessionState.includeRecap = true;
      sessionState.step = 'recap';
      persistCheckpointNow();
      renderTunnel();
      return;
    }

    if (action === 'go-recall') {
      sessionState.step = 'recall';
      persistCheckpointNow();
      renderTunnel();
      return;
    }

    if (action === 'pick-recall-opt') {
      const oIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
      const isRetry = sessionState.inRetryRound;
      const qIdx = isRetry ? sessionState.retryQueue[sessionState.retryIdx] : sessionState.recallIdx;
      const q = plan.recallQuestions[qIdx];
      if (!q || isNaN(oIdx)) return;

      const picked = q.shuffledOptions[oIdx];
      const isCorrect = picked === q.correctAnswer;
      if (isRetry) {
        sessionState.retrySelected = { qIdx, picked, isCorrect };
      } else {
        sessionState.recallAnswers[sessionState.recallIdx] = { qIdx, picked, isCorrect };
      }
      persistCheckpointNow();
      renderTunnel();
      return;
    }

    if (action === 'next-recall') {
      if (!sessionState.inRetryRound) {
        if (sessionState.recallIdx + 1 < plan.recallQuestions.length) {
          sessionState.recallIdx += 1;
          persistCheckpointNow();
          renderTunnel();
          return;
        }
        const missed = sessionState.recallAnswers
          .filter((a) => a && !a.isCorrect)
          .map((a) => a.qIdx)
          .slice(0, 2);
        if (missed.length > 0) {
          sessionState.inRetryRound = true;
          sessionState.retryQueue = missed;
          sessionState.retryIdx = 0;
          sessionState.retrySelected = null;
          renderTunnel();
          return;
        }
      } else if (sessionState.retryIdx + 1 < sessionState.retryQueue.length) {
        sessionState.retryIdx += 1;
        sessionState.retrySelected = null;
        renderTunnel();
        return;
      }

      sessionState.step = plan.examQuestion ? 'exam' : 'confidence';
      persistCheckpointNow();
      renderTunnel();
      return;
    }

    if (action === 'back-to-recall') {
      stopExamTrainerAudioAndTimers();
      sessionState.step = 'recall';
      sessionState.inRetryRound = false;
      sessionState.recallIdx = Math.max(0, plan.recallQuestions.length - 1);
      renderTunnel();
      return;
    }

    if (action === 'go-confidence') {
      stopExamTrainerAudioAndTimers();
      sessionState.step = 'confidence';
      persistCheckpointNow();
      renderTunnel();
      return;
    }

    if (action === 'save-rating') {
      const rating = btn.getAttribute('data-rating') || 'amber';
      const { pct } = getRecallStats();
      sessionState.ratingSaved = recordGuidedSessionOutcome({
        unitId,
        lessonIndex: plan.lessonIndex,
        rating,
        recallPct: pct,
        questionId: plan.examQuestion?.id || null,
        specTree,
      });
      window.hhAwardXp?.({
        amount: 50,
        source: 'guided_revision_session',
        unitId,
      });
      if (typeof window !== 'undefined' && typeof window.hhRefreshGcseRevisePill === 'function') {
        window.hhRefreshGcseRevisePill();
      }
      renderTunnel();
      return;
    }

    if (action === 'done-close') {
      closeOverlay({ save: false });
      if (typeof window !== 'undefined' && typeof window.hhRefreshGcseRevisePill === 'function') {
        window.hhRefreshGcseRevisePill();
      }
      if (typeof onComplete === 'function') await onComplete();
      return;
    }

    if (action === 'next-topic') {
      const nextIdx = parseInt(btn.getAttribute('data-lesson-index'), 10);
      const nextMode = btn.getAttribute('data-mode') || 'okay';
      closeOverlay({ save: false });
      if (typeof onComplete === 'function') await onComplete();
      await launchGuidedRevisionSession(unitId, {
        lessonIndex: isNaN(nextIdx) ? null : nextIdx,
        mode: nextMode,
        onComplete,
      });
      return;
    }

    if (action === 'open-games') {
      closeOverlay({ save: false });
      window.switchView?.('arcade', unitId, false, { lessonScope: 'all', game: 'lobby' });
    }
  });

  renderTunnel();
}

if (typeof window !== 'undefined') {
  window.launchGcseGuidedRevision = launchGuidedRevisionSession;
}
