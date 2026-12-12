/**
 * src/mobile_exam_trainer.js
 *
 * Simplified, Tariff-Honest GCSE Exam Trainer (Edexcel 1HI0, AQA 8145, OCR J198).
 * Provides:
 *  - 3-Second Topic Finder (Course Pills, 16px Instant Search, Tariff Filter Pills)
 *  - View State A: Key Topic & Lesson Directory (< 50ms drill-down)
 *  - View State B: Clean 3-Tool Question Cards:
 *      1. Try It (tariff-matched micro-slots + Paper / Say Aloud toggle + side-by-side WAGOLL compare)
 *      2. Grade 9 Answer (active-recall blur toggle + binary examiner self-check)
 *      3. Spot the Cap (only shown when a genuine lower-band `model_tiers` script exists)
 *  - Native Deep-Link Support (`?eq=<n>` & `window.shareHubExamQuestion`)
 */

import './mobile_exam_trainer.css';
import { state } from './state.js';
import {
  GCSE_EXAM_COURSES,
  TARIFF_FILTERS,
  getPinnedGcseCourseIds,
  resolveGcseExamUnitId,
  buildUnitExamDirectory,
} from './engine/mobile_exam_adapter.js';

const trainerState = {
  unitId: 'cme_new',
  mountId: 'main-content',
  embeddedInHub: false,
  directory: null,
  selectedLessonIndex: null,
  searchQuery: '',
  activeTariff: 'all',
  familyFilter: null,
  familySlotLabel: '',
  weakLessonSet: null,
  weakFilterLabel: '',
  // Map<questionId, { openPanel: 'try'|'wagoll'|'cap'|null, recallMode, revealedChips, selfCheckedIds, tryIt, cap }>
  cardUi: new Map(),
  earnedXpSet: new Set(),
  activeRecognition: null,
  listeningQuestionId: null,
  tryTimers: new Map(),
};

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function deterministicShuffle(items, seedStr = '') {
  const arr = [...items];
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const j = Math.abs(seed) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length >= 3 && arr.every((it, idx) => it === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function formatCountdown(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function stopActiveMic() {
  if (trainerState.activeRecognition) {
    try {
      trainerState.activeRecognition.onend = null;
      trainerState.activeRecognition.stop();
    } catch (e) {}
    trainerState.activeRecognition = null;
  }
  trainerState.listeningQuestionId = null;
}

function clearAllTryTimers() {
  trainerState.tryTimers.forEach((intervalId) => clearInterval(intervalId));
  trainerState.tryTimers.clear();
}

function awardDrillXpOnce(questionId, drillKey, amount, sourceName) {
  const token = `${questionId}:${drillKey}`;
  if (trainerState.earnedXpSet.has(token)) return false;
  trainerState.earnedXpSet.add(token);
  if (typeof window !== 'undefined') {
    window.hhAwardXp?.({
      amount,
      source: sourceName,
      unitId: trainerState.unitId,
    });
  }
  return true;
}

function getOrCreateCardState(q) {
  if (!trainerState.cardUi.has(q.id)) {
    const isNarrowMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const defaultMode = isNarrowMobile && q.marks >= 8 ? 'paper' : 'type';
    const capOptsShuffled = q.examinerCap
      ? deterministicShuffle(q.examinerCap.options, `${q.id}_cap`)
      : null;

    trainerState.cardUi.set(q.id, {
      openPanel: null, // 'try' | 'wagoll' | 'cap' | null
      recallMode: false,
      revealedChips: new Set(),
      selfCheckedIds: new Set(),
      tryIt: {
        mode: defaultMode,
        slotValues: {},
        activeSlotId: q.tryIt?.slots?.[0]?.id || 'slot_1',
        compared: false,
        matchedLabels: [],
        missedTargets: [],
        secondsLeft: q.tryIt?.timerSeconds || 300,
        timerRunning: false,
      },
      cap: capOptsShuffled
        ? {
            shuffledOptions: capOptsShuffled,
            selectedOptionId: null,
            checked: false,
          }
        : null,
    });
  }
  return trainerState.cardUi.get(q.id);
}

function renderStickyDeckHTML() {
  const pinnedSet = new Set(getPinnedGcseCourseIds());
  const counts = trainerState.directory?.tariffCounts || {
    all: 0,
    '4m': 0,
    '8m': 0,
    '12m': 0,
    '16m': 0,
  };

  const coursePillsHtml = GCSE_EXAM_COURSES.map((c) => {
    const isActive = c.id === trainerState.unitId;
    const isPinned = pinnedSet.has(c.id);
    return `
      <button
        type="button"
        class="met-course-pill ${isActive ? 'is-active' : ''}"
        data-met-action="select-course"
        data-unit-id="${escapeHtml(c.id)}"
        aria-pressed="${isActive ? 'true' : 'false'}"
      >
        ${isPinned ? '<span class="met-pin-badge" title="Pinned Course">📌</span>' : ''}
        <span>${escapeHtml(c.pillLabel)}</span>
      </button>
    `;
  }).join('');

  const tariffPillsHtml = TARIFF_FILTERS.filter(
    (tf) => tf.key === 'all' || (counts[tf.key] ?? 0) > 0 || trainerState.activeTariff === tf.key,
  )
    .map((tf) => {
      const isActive = trainerState.activeTariff === tf.key;
      const countVal = counts[tf.key] ?? 0;
      return `
      <button
        type="button"
        class="met-tariff-pill ${isActive ? 'is-active' : ''}"
        data-met-action="select-tariff"
        data-tariff="${escapeHtml(tf.key)}"
        aria-pressed="${isActive ? 'true' : 'false'}"
      >
        <span>${escapeHtml(tf.label)}</span>
        <span class="met-tariff-count">(${countVal})</span>
      </button>
    `;
    })
    .join('');

  return `
    <div class="met-sticky-deck" role="region" aria-label="GCSE Exam Course and Topic Controls">
      ${
        trainerState.embeddedInHub
          ? ''
          : `<div class="met-course-strip" role="tablist" aria-label="GCSE Courses">
              ${coursePillsHtml}
            </div>`
      }
      <div class="met-search-tariff-row">
        <div class="met-search-wrap">
          <i class="fa-solid fa-magnifying-glass met-search-icon" aria-hidden="true"></i>
          <input
            type="search"
            id="met-search-input"
            class="met-search-input"
            placeholder="Search topic or question (e.g. Gas, Cholera, Berlin, Munich)..."
            value="${escapeHtml(trainerState.searchQuery)}"
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            aria-label="Search GCSE exam questions or topics"
          />
          <button
            type="button"
            id="met-search-clear-btn"
            class="met-search-clear"
            data-met-action="clear-search"
            aria-label="Clear search"
            style="${trainerState.searchQuery ? '' : 'display:none;'}"
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="met-tariff-strip" role="group" aria-label="Filter by question marks">
          ${tariffPillsHtml}
        </div>
      </div>
    </div>
  `;
}

function renderDirectoryViewHTML() {
  const dir = trainerState.directory;
  if (!dir) return '';

  const tf = trainerState.activeTariff;
  const ktCardsHtml = dir.keyTopics
    .map((kt) => {
      const visibleLessons = kt.lessons.filter((l) => {
        if (tf === 'all') return l.questionCount > 0;
        return l.questions.some((q) => q.tariffKey === tf);
      });
      if (visibleLessons.length === 0) return '';

      const rowsHtml = visibleLessons
        .map((l) => {
          const matchCount =
            tf === 'all'
              ? l.questionCount
              : l.questions.filter((q) => q.tariffKey === tf).length;
          const badgeText =
            tf === 'all'
              ? `${matchCount} ${matchCount === 1 ? 'Q' : 'Qs'} →`
              : `${matchCount} × ${tf} →`;

          return `
            <button
              type="button"
              class="met-lesson-row"
              data-met-action="open-lesson"
              data-lesson-index="${l.lessonIndex}"
            >
              <div class="met-lesson-row-main">
                <div class="met-lesson-row-title">
                  <span class="met-lesson-code-inline">${escapeHtml(l.lessonCode)}:</span>${escapeHtml(l.cleanTitle)}
                </div>
              </div>
              <span class="met-lesson-qbadge">${escapeHtml(badgeText)}</span>
            </button>
          `;
        })
        .join('');

      return `
        <section class="met-kt-card" aria-label="${escapeHtml(kt.ktLabel)}">
          <div class="met-kt-header">
            <span class="met-kt-badge">${escapeHtml(kt.ktBadge)}</span>
            <span class="met-kt-title">${escapeHtml(kt.ktTitle)}</span>
          </div>
          <div class="met-lesson-list">
            ${rowsHtml}
          </div>
        </section>
      `;
    })
    .filter(Boolean)
    .join('');

  return `
    ${
      trainerState.embeddedInHub
        ? ''
        : `<div class="met-course-banner">
            <div>
              <div class="met-course-banner-title">${escapeHtml(dir.courseMeta.fullTitle)}</div>
              <div class="met-course-banner-sub">${escapeHtml(dir.courseMeta.paperLabel)} &middot; ${dir.totalQuestions} Verified Questions &amp; Grade 9 Answers</div>
            </div>
          </div>`
    }
    ${
      ktCardsHtml
        ? `<div class="met-kt-grid-wrap">${ktCardsHtml}</div>`
        : `<div class="met-empty-state">
            <p style="margin:0 0 8px;font-weight:700;">No ${escapeHtml(tf)} questions in this course.</p>
            <button type="button" class="met-nav-pill" data-met-action="select-tariff" data-tariff="all">Show All Tariffs</button>
          </div>`
    }
  `;
}

function getRoleBadgeToneClass(role = '') {
  const upper = String(role || '').trim().toUpperCase();
  if (upper.startsWith('LINK') || upper === 'JUDGEMENT' || upper === 'ALTERNATIVES') return 'link';
  if (upper === 'EXPLAIN' || upper === 'HOW IT HELPS') return 'explain';
  if (upper === 'EVIDENCE' || upper.includes('DETAIL') || upper === 'SOURCE') return 'evidence';
  return 'point';
}

function highlightMatchedSpecTermsHTML(rawText, specTargets) {
  let safe = escapeHtml(rawText);
  const allVariants = [];
  (specTargets || []).forEach((t) => {
    (t.variants || []).forEach((v) => {
      if (v && v.length >= 3) allVariants.push(v);
    });
  });
  allVariants.sort((a, b) => b.length - a.length);
  if (allVariants.length === 0) return safe;

  const pattern = allVariants
    .map((v) => escapeHtml(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const rx = new RegExp(`(${pattern})`, 'gi');
  return safe.replace(rx, '<span class="met-spec-hit">$1</span>');
}

function renderSelfCheckStripHTML(q, ui) {
  const checks = q.tryIt?.selfChecks || [];
  if (checks.length === 0) return '';

  const checkedCount = checks.filter((_, idx) => ui.selfCheckedIds.has(String(idx))).length;
  const allDone = checkedCount === checks.length;

  return `
    <div class="met-selfcheck-box">
      <div class="met-selfcheck-head">
        <span><i class="fa-solid fa-list-check" aria-hidden="true"></i> Examiner Self-Check</span>
        <span class="met-selfcheck-count ${allDone ? 'is-complete' : ''}">${checkedCount} / ${checks.length} checked</span>
      </div>
      <div class="met-selfcheck-list">
        ${checks
          .map((label, idx) => {
            const key = String(idx);
            const checked = ui.selfCheckedIds.has(key);
            return `
              <button
                type="button"
                class="met-selfcheck-item ${checked ? 'is-checked' : ''}"
                data-met-action="toggle-selfcheck"
                data-q-id="${escapeHtml(q.id)}"
                data-check-idx="${key}"
                aria-pressed="${checked ? 'true' : 'false'}"
              >
                <span class="met-selfcheck-tick">${checked ? '✓' : ''}</span>
                <span>${escapeHtml(label)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderWagollBodyHTML(q, ui, { showSelfChecks = true, titleLabel = '' } = {}) {
  const segmentsHtml = q.wagollSegments
    .map((seg, idx) => {
      const roleLower = getRoleBadgeToneClass(seg.role);
      let segHtml = seg.html;
      let chipCounter = 0;
      segHtml = segHtml.replace(/class="met-recall-chip"/g, () => {
        const key = `${idx}_${chipCounter++}`;
        return ui.recallMode && ui.revealedChips.has(key)
          ? `class="met-recall-chip is-revealed" data-chip-key="${key}"`
          : `class="met-recall-chip" data-chip-key="${key}"`;
      });

      return `
        <div class="met-wagoll-seg">
          <span class="met-role-badge role-${roleLower}">[${escapeHtml(seg.role)}]</span>
          <span>${segHtml}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="met-wagoll-inner ${ui.recallMode ? 'is-recall-mode' : ''}" data-wagoll-q="${escapeHtml(q.id)}">
      <div class="met-wagoll-toolbar">
        ${
          titleLabel
            ? `<span class="met-wagoll-heading">${escapeHtml(titleLabel)}</span>`
            : `<span class="met-wagoll-heading">🏆 Grade 9 Model Answer</span>`
        }
        <button
          type="button"
          class="met-wagoll-pill ${ui.recallMode ? 'is-active' : ''}"
          data-met-action="toggle-recall-blur"
          data-q-id="${escapeHtml(q.id)}"
        >
          <span>🎯</span>
          <span>${ui.recallMode ? 'Show All Dates & Terms' : 'Hide Key Dates & Terms'}</span>
        </button>
      </div>

      ${
        ui.recallMode
          ? '<div class="met-recall-hint">Tap any blurred date or term below to test yourself and reveal it:</div>'
          : ''
      }

      <div class="met-wagoll-segments">
        ${segmentsHtml}
      </div>

      <div class="met-examiner-tip">
        <strong>💡 Examiner Tip:</strong> ${escapeHtml(q.examinerTip)}
      </div>

      ${showSelfChecks ? renderSelfCheckStripHTML(q, ui) : ''}
    </div>
  `;
}

function renderTryItDrawerHTML(q, ui) {
  if (ui.openPanel !== 'try') return '';
  const tr = ui.tryIt;
  const cfg = q.tryIt;
  const isListening = trainerState.listeningQuestionId === q.id;
  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const earned = trainerState.earnedXpSet.has(`${q.id}:try`) || trainerState.earnedXpSet.has(`${q.id}:selfcheck`);

  const slotsBodyHtml =
    tr.mode === 'type'
      ? `
        <div class="met-try-slots">
          ${cfg.slots
            .map(
              (sl) => `
                <div class="met-try-slot">
                  <label class="met-try-label" for="met-try-input-${escapeHtml(q.id)}-${escapeHtml(sl.id)}">${escapeHtml(sl.label)}</label>
                  <textarea
                    id="met-try-input-${escapeHtml(q.id)}-${escapeHtml(sl.id)}"
                    class="met-try-input"
                    data-q-id="${escapeHtml(q.id)}"
                    data-slot-id="${escapeHtml(sl.id)}"
                    rows="${sl.rows || 2}"
                    placeholder="${escapeHtml(sl.placeholder)}"
                  >${escapeHtml(tr.slotValues[sl.id] || '')}</textarea>
                </div>
              `,
            )
            .join('')}
        </div>
      `
      : `
        <div class="met-paper-prompts">
          <div class="met-paper-intro">Jot short notes on paper or rehearse aloud for each step below, then tap <strong>Compare with Grade 9 Answer</strong>:</div>
          <ol class="met-paper-list">
            ${cfg.slots
              .map(
                (sl) => `
                  <li>
                    <strong>${escapeHtml(sl.label)}</strong>
                    <span>${escapeHtml(sl.placeholder)}</span>
                  </li>
                `,
              )
              .join('')}
          </ol>
        </div>
      `;

  let compareHtml = '';
  if (tr.compared) {
    const filledSlots = cfg.slots.filter((sl) => String(tr.slotValues[sl.id] || '').trim().length > 0);
    const hasStudentNotes = tr.mode === 'type' && filledSlots.length > 0;
    const totalTargets = Math.max(1, cfg.specTargets.length);

    const yourColumnHtml = hasStudentNotes
      ? `
        <div class="met-compare-yours">
          <div class="met-compare-col-head">
            <span>Your Notes</span>
            <span class="met-xp-pill ${tr.matchedLabels.length >= 2 ? 'is-earned' : ''}">${tr.matchedLabels.length} / ${totalTargets} key terms hit</span>
          </div>
          <div class="met-compare-notes-list">
            ${filledSlots
              .map(
                (sl) => `
                  <div class="met-compare-note-item">
                    <div class="met-compare-note-lbl">${escapeHtml(sl.label)}</div>
                    <div class="met-blurt-highlighted">${highlightMatchedSpecTermsHTML(tr.slotValues[sl.id], cfg.specTargets)}</div>
                  </div>
                `,
              )
              .join('')}
          </div>
          ${
            tr.missedTargets.length > 0
              ? `
                <div class="met-next-terms">
                  <div class="met-next-terms-head">High-tariff details to check in your answer:</div>
                  ${tr.missedTargets
                    .slice(0, 3)
                    .map(
                      (t) => `
                        <div class="met-next-term-row">
                          <strong>+ ${escapeHtml(t.label)}:</strong> ${escapeHtml(t.hint)}
                        </div>
                      `,
                    )
                    .join('')}
                </div>
              `
              : ''
          }
        </div>
      `
      : '';

    const gentleTipHtml = !hasStudentNotes
      ? `<div class="met-gentle-recall-tip">💡 ${tr.mode === 'paper' ? 'Check your paper notes or spoken points against the Grade 9 model below.' : 'Tip: jotting even 2 keywords before revealing boosts recall — try hiding key dates below to test yourself.'}</div>`
      : '';

    compareHtml = `
      <div class="met-compare-wrap">
        ${gentleTipHtml}
        <div class="met-compare-grid ${hasStudentNotes ? 'has-student-notes' : ''}">
          ${yourColumnHtml}
          <div class="met-compare-model">
            ${renderWagollBodyHTML(q, ui, { showSelfChecks: true, titleLabel: '🏆 Grade 9 Answer & Self-Check' })}
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="met-drill-drawer" role="region" aria-label="Try It Exam Practice">
      <div class="met-try-header">
        <div class="met-try-heading-row">
          <span class="met-try-heading">${escapeHtml(cfg.heading)}</span>
          <span class="met-xp-pill ${earned ? 'is-earned' : ''}">${earned ? '✓ +25 XP Earned' : '+25 XP'}</span>
        </div>

        <div class="met-try-controls">
          <div class="met-mode-switch" role="group" aria-label="Practice mode">
            <button
              type="button"
              class="met-mode-pill ${tr.mode === 'type' ? 'is-active' : ''}"
              data-met-action="switch-try-mode"
              data-mode="type"
              data-q-id="${escapeHtml(q.id)}"
            >
              ✍️ Type
            </button>
            <button
              type="button"
              class="met-mode-pill ${tr.mode === 'paper' ? 'is-active' : ''}"
              data-met-action="switch-try-mode"
              data-mode="paper"
              data-q-id="${escapeHtml(q.id)}"
            >
              📝 Paper / Say Aloud
            </button>
          </div>

          <div class="met-try-tools-right">
            <button
              type="button"
              class="met-timer-pill ${tr.timerRunning ? 'is-running' : ''}"
              data-met-action="toggle-try-timer"
              data-q-id="${escapeHtml(q.id)}"
            >
              ⏱️ <span id="met-try-timer-${escapeHtml(q.id)}">${formatCountdown(tr.secondsLeft)}</span> ${tr.timerRunning ? 'Pause' : 'Start'}
            </button>
            ${
              speechSupported && tr.mode === 'type'
                ? `<button
                    type="button"
                    class="met-dictate-btn ${isListening ? 'is-listening' : ''}"
                    data-met-action="toggle-dictate"
                    data-q-id="${escapeHtml(q.id)}"
                  >
                    🎙️ <span>${isListening ? 'Stop' : 'Dictate'}</span>
                  </button>`
                : ''
            }
          </div>
        </div>
      </div>

      <div class="met-try-body">
        ${slotsBodyHtml}

        <div class="met-drill-footer">
          <button type="button" class="met-btn-secondary" data-met-action="clear-try-it" data-q-id="${escapeHtml(q.id)}">
            <i class="fa-solid fa-rotate-left"></i> Reset
          </button>
          <button type="button" class="met-btn-action" data-met-action="compare-try-it" data-q-id="${escapeHtml(q.id)}">
            <i class="fa-solid fa-code-compare"></i> ${tr.compared ? 'Update Comparison' : 'Compare with Grade 9 Answer'}
          </button>
        </div>

        ${compareHtml}
      </div>
    </div>
  `;
}

function renderWagollDrawerHTML(q, ui) {
  if (ui.openPanel !== 'wagoll') return '';
  return `
    <div class="met-wagoll-drawer" data-wagoll-q="${escapeHtml(q.id)}">
      ${renderWagollBodyHTML(q, ui, { showSelfChecks: true })}
    </div>
  `;
}

function renderCapDrawerHTML(q, ui) {
  if (ui.openPanel !== 'cap' || !q.examinerCap || !ui.cap) return '';
  const cap = ui.cap;
  const data = q.examinerCap;
  const earned = trainerState.earnedXpSet.has(`${q.id}:cap`);

  const optsHtml = cap.shuffledOptions
    .map((opt) => {
      const isSelected = cap.selectedOptionId === opt.id;
      let cls = isSelected ? 'is-selected' : '';
      if (cap.checked) {
        if (opt.isCorrect) cls = 'is-correct';
        else if (isSelected && !opt.isCorrect) cls = 'is-wrong';
      }
      return `
        <button
          type="button"
          class="met-choice-item ${cls}"
          data-met-action="pick-cap-flaw"
          data-q-id="${escapeHtml(q.id)}"
          data-opt-id="${escapeHtml(opt.id)}"
        >
          <span>${isSelected ? '●' : '○'}</span>
          <span>${escapeHtml(opt.label)}</span>
        </button>
      `;
    })
    .join('');

  let revealHtml = '';
  if (cap.checked) {
    const picked = cap.shuffledOptions.find((o) => o.id === cap.selectedOptionId);
    revealHtml = `
      <div class="met-feedback-banner ${picked?.isCorrect ? 'is-success' : 'is-warn'}">
        <strong>${picked?.isCorrect ? 'Exact Examiner Diagnosis!' : 'Mark Scheme Diagnosis:'}</strong>
        ${escapeHtml(data.examinerVerdict)}
      </div>
      <div class="met-upgrade-box">
        <strong>🌟 Grade 9 Upgrade:</strong>
        ${data.upgradeSnippetHtml}
      </div>
    `;
  }

  return `
    <div class="met-cap-drawer" role="region" aria-label="Spot the Examiner Cap">
      <div class="met-drill-prompt">
        <span>Read this lower-band attempt &amp; spot what caps its mark:</span>
        <span class="met-xp-pill ${earned ? 'is-earned' : ''}">${earned ? '✓ +25 XP Earned' : '+25 XP'}</span>
      </div>

      <div class="met-student-script">
        <span class="met-student-script-badge">${escapeHtml(data.attemptBadge)}</span>
        ${data.studentTextHtml}
      </div>

      <div class="met-choice-list">
        ${optsHtml}
      </div>

      ${revealHtml}

      ${
        cap.checked
          ? `<div class="met-drill-footer">
              <button type="button" class="met-btn-secondary" data-met-action="reset-cap" data-q-id="${escapeHtml(q.id)}">
                <i class="fa-solid fa-rotate-left"></i> Try Again
              </button>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderStimulusBlockHTML(q) {
  const hasBullets = q.stimulusBullets && q.stimulusBullets.length > 0;
  const hasSources = q.sources && q.sources.length > 0;
  if (!hasBullets && !hasSources) return '';

  const summaryLabel = hasSources
    ? `📜 View ${q.sources.map((s) => s.label).join(' & ')} (${q.sources.length})`
    : `📌 Exam Prompt Points (${q.stimulusBullets.length})`;

  const isAqaBullets =
    String(q.unitId || '').startsWith('aqa_') ||
    String(q.type || '').startsWith('aqa_') ||
    String(q.family || '').startsWith('aqa_');

  const bulletsHtml = hasBullets
    ? `
      <div>
        <div style="font-size:0.75rem;font-weight:800;margin-bottom:4px;opacity:0.85;">${isAqaBullets ? 'Explain your answer with reference to BOTH bullet points:' : 'You may use the following in your answer:'}</div>
        <ul class="met-stimulus-bullets">
          ${q.stimulusBullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </div>
    `
    : '';

  const sourcesHtml = hasSources
    ? q.sources
        .map(
          (src) => `
            <div class="met-source-box ${src.isInterp ? 'is-interp' : ''}">
              <div class="met-source-title">${escapeHtml(src.title)}</div>
              ${src.provenance ? `<div class="met-source-prov">${escapeHtml(src.provenance)}</div>` : ''}
              ${
                src.image
                  ? `<img src="${escapeHtml(src.image)}" alt="${escapeHtml(src.title)}" class="met-source-img archival-image" loading="lazy" />`
                  : ''
              }
              <div class="met-source-content">${src.contentHtml}</div>
            </div>
          `,
        )
        .join('')
    : '';

  const defaultOpen = hasSources;

  return `
    <details class="met-stimulus-details" ${defaultOpen ? 'open' : ''}>
      <summary>
        <span>${escapeHtml(summaryLabel)}</span>
        <i class="fa-solid fa-chevron-down" style="font-size:0.74rem;"></i>
      </summary>
      <div class="met-stimulus-body">
        ${bulletsHtml}
        ${
          sourcesHtml
            ? `<div class="met-sources-grid ${q.sources.length > 1 ? 'has-multiple-sources' : ''}">${sourcesHtml}</div>`
            : ''
        }
      </div>
    </details>
  `;
}

function renderQuestionCardHTML(q, cardIdx, showFullLessonTag = false) {
  const ui = getOrCreateCardState(q);
  const spagSuffix = q.spagMarks ? ` (+${q.spagMarks} SPaG)` : '';
  const stemHtml = q.stemHighlight?.html || escapeHtml(q.question);
  const hasCap = Boolean(q.examinerCap);

  const scopePillHtml = q.scopePill
    ? `<div class="met-scope-pill"><i class="fa-solid fa-bullseye" aria-hidden="true"></i><span>${escapeHtml(q.scopePill)}</span></div>`
    : '';

  return `
    <article
      class="met-question-card"
      id="met-q-${cardIdx + 1}"
      data-q-id="${escapeHtml(q.id)}"
    >
      <div class="met-qcard-header">
        <div class="met-qcard-badges">
          <span class="met-tariff-badge t-${escapeHtml(q.tariffKey)}">
            ${escapeHtml(q.badgeLabel)}${escapeHtml(spagSuffix)} &middot; ~${q.minsSuggested}m${q.paceHint ? ` &middot; ${escapeHtml(q.paceHint)}` : ''}
          </span>
          <span class="met-lesson-tag" title="${escapeHtml(q.lessonTitle)}">
            ${escapeHtml(showFullLessonTag ? q.lessonShortTag : q.lessonCode)}
          </span>
        </div>
        <button
          type="button"
          class="met-share-btn"
          data-met-action="share-question"
          data-q-id="${escapeHtml(q.id)}"
          title="Share direct link to this question and Grade 9 answer"
        >
          <i class="fa-solid fa-arrow-up-from-bracket" style="color:#2563eb;font-size:0.78rem;"></i>
          <span>Share</span>
        </button>
      </div>

      <p class="met-qstem">${stemHtml}</p>
      ${scopePillHtml}

      ${renderStimulusBlockHTML(q)}

      <div class="met-cta-row ${hasCap ? 'has-3-btns' : ''}">
        <button
          type="button"
          class="met-cta-btn met-cta-try ${ui.openPanel === 'try' ? 'is-open' : ''}"
          data-met-action="toggle-try"
          data-q-id="${escapeHtml(q.id)}"
          aria-expanded="${ui.openPanel === 'try' ? 'true' : 'false'}"
        >
          <i class="fa-solid fa-pen-to-square"></i>
          <span>Try It</span>
        </button>
        <button
          type="button"
          class="met-cta-btn met-cta-wagoll ${ui.openPanel === 'wagoll' ? 'is-open' : ''}"
          data-met-action="toggle-wagoll"
          data-q-id="${escapeHtml(q.id)}"
          aria-expanded="${ui.openPanel === 'wagoll' ? 'true' : 'false'}"
        >
          <i class="fa-solid fa-award" style="color:#d97706;"></i>
          <span>Grade 9 Answer</span>
        </button>
        ${
          hasCap
            ? `<button
                type="button"
                class="met-cta-btn met-cta-cap ${ui.openPanel === 'cap' ? 'is-open' : ''}"
                data-met-action="toggle-cap"
                data-q-id="${escapeHtml(q.id)}"
                aria-expanded="${ui.openPanel === 'cap' ? 'true' : 'false'}"
              >
                <i class="fa-solid fa-magnifying-glass-chart"></i>
                <span>Spot the Cap</span>
              </button>`
            : ''
        }
      </div>

      ${renderTryItDrawerHTML(q, ui)}
      ${renderWagollDrawerHTML(q, ui)}
      ${renderCapDrawerHTML(q, ui)}
    </article>
  `;
}

function renderCardsViewHTML() {
  const dir = trainerState.directory;
  if (!dir) return '';

  const qSearch = trainerState.searchQuery.trim().toLowerCase();
  const tf = trainerState.activeTariff;
  const hasLessonSelected =
    typeof trainerState.selectedLessonIndex === 'number' &&
    trainerState.selectedLessonIndex >= 0 &&
    dir.lessons[trainerState.selectedLessonIndex];

  const activeLesson = hasLessonSelected ? dir.lessons[trainerState.selectedLessonIndex] : null;
  const isSearchMode = Boolean(qSearch);
  const hasFamilyFilter = Array.isArray(trainerState.familyFilter) && trainerState.familyFilter.length > 0;
  const hasWeakFilter = trainerState.weakLessonSet instanceof Set && trainerState.weakLessonSet.size > 0;

  let pool = [];
  if (isSearchMode) {
    const terms = qSearch.split(/\s+/).filter(Boolean);
    pool = dir.allQuestions.filter((q) =>
      terms.every((term) => q.searchHaystack.includes(term)),
    );
  } else if (activeLesson) {
    pool = activeLesson.questions;
  } else {
    pool = dir.allQuestions;
  }

  if (hasFamilyFilter) {
    const famSet = new Set(trainerState.familyFilter);
    pool = pool.filter((q) => famSet.has(q.family));
  }
  if (hasWeakFilter) {
    pool = pool.filter((q) => trainerState.weakLessonSet.has(q.lessonIndex));
  }
  if (tf !== 'all') {
    pool = pool.filter((q) => q.tariffKey === tf);
  }

  const backLabel = `← All Topics in ${dir.courseMeta.pillLabel}`;
  const readLessonIdx =
    activeLesson?.lessonIndex ?? (pool[0] ? pool[0].lessonIndex : 0);

  const slotBannerHtml =
    hasFamilyFilter || hasWeakFilter
      ? `
        <div class="met-active-slot-banner">
          <span>🎯 ${escapeHtml(trainerState.familySlotLabel || trainerState.weakFilterLabel || 'Filtered Questions')} (${pool.length} ${pool.length === 1 ? 'question' : 'questions'})</span>
          <button type="button" class="met-slot-clear-btn" data-met-action="reset-filters">✕ Show All Topics</button>
        </div>
      `
      : '';

  const headingHtml = isSearchMode
    ? `
      <div class="met-lesson-focus-heading">
        <div class="met-lesson-focus-eyebrow">${escapeHtml(dir.courseMeta.shortTitle)} &middot; Instant Search</div>
        <h2 class="met-lesson-focus-title">${pool.length} matching ${pool.length === 1 ? 'question' : 'questions'} for “${escapeHtml(trainerState.searchQuery.trim())}”</h2>
      </div>
    `
    : activeLesson
      ? `
        <div class="met-lesson-focus-heading">
          <div class="met-lesson-focus-eyebrow">${escapeHtml(activeLesson.ktLabel)}</div>
          <h2 class="met-lesson-focus-title">${escapeHtml(activeLesson.lessonTitle)}</h2>
        </div>
      `
      : '';

  const cardsHtml =
    pool.length > 0
      ? `<div class="met-cards-stack">${pool
          .map((q, idx) => renderQuestionCardHTML(q, idx, isSearchMode || !activeLesson))
          .join('')}</div>`
      : `
        <div class="met-empty-state">
          <p style="margin:0 0 10px;font-weight:700;">No matching questions found${tf !== 'all' ? ` for ${escapeHtml(tf)}` : ''}.</p>
          <button type="button" class="met-nav-pill" data-met-action="reset-filters">Reset Search &amp; Filters</button>
        </div>
      `;

  return `
    ${slotBannerHtml}
    <div class="met-viewb-topbar">
      <button type="button" class="met-nav-pill" data-met-action="back-to-directory">
        <span>${escapeHtml(backLabel)}</span>
      </button>
      <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
        ${
          activeLesson
            ? `<button
                type="button"
                class="met-nav-pill met-nav-pill-revise"
                data-met-action="launch-guided-lesson"
                data-lesson-index="${activeLesson.lessonIndex}"
              >
                <span>⚡</span>
                <span>10m Revise</span>
              </button>`
            : ''
        }
        <button
          type="button"
          class="met-nav-pill met-nav-pill-lesson"
          data-met-action="read-lesson"
          data-lesson-index="${readLessonIdx}"
        >
          <span>📖</span>
          <span>Read Lesson</span>
        </button>
      </div>
    </div>
    ${headingHtml}
    ${cardsHtml}
  `;
}

function isInViewStateB() {
  return (
    Boolean(trainerState.searchQuery.trim()) ||
    (Array.isArray(trainerState.familyFilter) && trainerState.familyFilter.length > 0) ||
    (trainerState.weakLessonSet instanceof Set && trainerState.weakLessonSet.size > 0) ||
    (typeof trainerState.selectedLessonIndex === 'number' && trainerState.selectedLessonIndex >= 0)
  );
}

function updateBodyRegionOnly() {
  const bodyEl = document.getElementById('met-dynamic-body');
  if (!bodyEl) return;
  bodyEl.innerHTML = isInViewStateB() ? renderCardsViewHTML() : renderDirectoryViewHTML();
}

function rerenderSingleQuestionCard(qId, scopeRoot = document, extraQuestion = null) {
  const dir = trainerState.directory;
  const q =
    (extraQuestion && extraQuestion.id === qId ? extraQuestion : null) ||
    dir?.allQuestions.find((item) => item.id === qId);
  const queryBase = scopeRoot && typeof scopeRoot.querySelector === 'function' ? scopeRoot : document;
  const existingEl = queryBase.querySelector(`.met-question-card[data-q-id="${qId}"]`);
  if (!q || !existingEl) {
    if (queryBase === document) updateBodyRegionOnly();
    return;
  }
  const idAttr = existingEl.id || 'met-q-1';
  const cardIdx = Math.max(0, (parseInt(idAttr.replace('met-q-', ''), 10) || 1) - 1);
  const showFullTag = Boolean(trainerState.searchQuery.trim()) || trainerState.selectedLessonIndex === null;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderQuestionCardHTML(q, cardIdx, showFullTag).trim();
  const nextEl = wrapper.firstElementChild;
  if (nextEl) {
    existingEl.replaceWith(nextEl);
  }
}

function renderFullTrainerDOM() {
  const mainEl = document.getElementById(trainerState.mountId || 'main-content');
  if (!mainEl) return;

  mainEl.innerHTML = `
    <div class="met-root ${trainerState.embeddedInHub ? 'is-hub-embedded' : ''}" id="met-trainer-root">
      ${renderStickyDeckHTML()}
      <div id="met-dynamic-body">
        ${isInViewStateB() ? renderCardsViewHTML() : renderDirectoryViewHTML()}
      </div>
    </div>
  `;

  attachTrainerDelegatedEvents(mainEl);
}

function findQuestionById(qId, extraQuestion = null) {
  if (extraQuestion && extraQuestion.id === qId) return extraQuestion;
  return trainerState.directory?.allQuestions.find((q) => q.id === qId) || null;
}

function handleToggleDictation(q, scopeRoot = document) {
  const SpeechRec =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SpeechRec) return;

  if (trainerState.listeningQuestionId === q.id && trainerState.activeRecognition) {
    stopActiveMic();
    rerenderSingleQuestionCard(q.id, scopeRoot, q);
    return;
  }

  stopActiveMic();
  const ui = getOrCreateCardState(q);
  const targetSlotId = ui.tryIt.activeSlotId || q.tryIt?.slots?.[0]?.id || 'slot_1';

  try {
    const rec = new SpeechRec();
    rec.lang = 'en-GB';
    rec.continuous = true;
    rec.interimResults = true;

    const existingVal = ui.tryIt.slotValues[targetSlotId] || '';
    const basePrefix = existingVal ? `${existingVal.trim()} ` : '';
    let finalAccum = '';

    rec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalAccum += `${transcript.trim()} `;
        } else {
          interim += transcript;
        }
      }
      const nextText = `${basePrefix}${finalAccum}${interim}`.trimStart();
      ui.tryIt.slotValues[targetSlotId] = nextText;
      const queryBase = scopeRoot && typeof scopeRoot.querySelector === 'function' ? scopeRoot : document;
      const ta = queryBase.querySelector(`textarea[data-q-id="${q.id}"][data-slot-id="${targetSlotId}"]`);
      if (ta) ta.value = nextText;
    };

    rec.onerror = () => {
      stopActiveMic();
      rerenderSingleQuestionCard(q.id, scopeRoot, q);
    };

    rec.onend = () => {
      trainerState.activeRecognition = null;
      trainerState.listeningQuestionId = null;
      rerenderSingleQuestionCard(q.id, scopeRoot, q);
    };

    trainerState.activeRecognition = rec;
    trainerState.listeningQuestionId = q.id;
    rec.start();
    rerenderSingleQuestionCard(q.id, scopeRoot, q);
  } catch (e) {
    stopActiveMic();
  }
}

function handleToggleTryTimer(q, scopeRoot = document) {
  const ui = getOrCreateCardState(q);
  const tr = ui.tryIt;

  if (tr.timerRunning) {
    tr.timerRunning = false;
    const existing = trainerState.tryTimers.get(q.id);
    if (existing) clearInterval(existing);
    trainerState.tryTimers.delete(q.id);
    rerenderSingleQuestionCard(q.id, scopeRoot, q);
    return;
  }

  if (tr.secondsLeft <= 0) tr.secondsLeft = q.tryIt?.timerSeconds || 300;
  tr.timerRunning = true;
  rerenderSingleQuestionCard(q.id, scopeRoot, q);

  const queryBase = scopeRoot && typeof scopeRoot.querySelector === 'function' ? scopeRoot : document;
  const intervalId = setInterval(() => {
    const liveSpan = queryBase.querySelector(`[data-q-id="${q.id}"] [id^="met-try-timer-"]`);
    if (!liveSpan) {
      clearInterval(intervalId);
      trainerState.tryTimers.delete(q.id);
      tr.timerRunning = false;
      return;
    }
    tr.secondsLeft = Math.max(0, tr.secondsLeft - 1);
    liveSpan.textContent = formatCountdown(tr.secondsLeft);
    if (tr.secondsLeft <= 0) {
      clearInterval(intervalId);
      trainerState.tryTimers.delete(q.id);
      tr.timerRunning = false;
      rerenderSingleQuestionCard(q.id, scopeRoot, q);
    }
  }, 1000);

  trainerState.tryTimers.set(q.id, intervalId);
}

function emitCardActivity(q, ui, onActivity) {
  if (typeof onActivity !== 'function') return;
  const totalSelfChecks = q.tryIt?.selfChecks?.length || 0;
  onActivity({
    questionId: q.id,
    compared: Boolean(ui.tryIt?.compared),
    selfCheckedCount: ui.selfCheckedIds?.size || 0,
    totalSelfChecks,
    capChecked: Boolean(ui.cap?.checked),
  });
}

function attachTrainerDelegatedEvents(mainEl, { scopedQuestion = null, onActivity = null } = {}) {
  const root = mainEl.querySelector('.met-root');
  if (!root) return;
  const scopeRoot = mainEl;

  const searchInput = root.querySelector('#met-search-input');
  const clearBtn = root.querySelector('#met-search-clear-btn');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      trainerState.searchQuery = e.target.value || '';
      if (clearBtn) {
        clearBtn.style.display = trainerState.searchQuery ? '' : 'none';
      }
      updateBodyRegionOnly();
    });
  }

  root.addEventListener('focusin', (e) => {
    const target = e.target;
    if (target && target.classList && target.classList.contains('met-try-input')) {
      const qId = target.getAttribute('data-q-id');
      const slotId = target.getAttribute('data-slot-id');
      const q = findQuestionById(qId, scopedQuestion);
      if (q && slotId) {
        getOrCreateCardState(q).tryIt.activeSlotId = slotId;
      }
    }
  });

  root.addEventListener('input', (e) => {
    const target = e.target;
    if (target && target.classList && target.classList.contains('met-try-input')) {
      const qId = target.getAttribute('data-q-id');
      const slotId = target.getAttribute('data-slot-id');
      const q = findQuestionById(qId, scopedQuestion);
      if (q && slotId) {
        const ui = getOrCreateCardState(q);
        ui.tryIt.slotValues[slotId] = target.value;
      }
    }
  });

  root.addEventListener('click', async (e) => {
    // 1. Tap-to-reveal individual blurred recall chips inside Grade 9 WAGOLL
    const recallChip = e.target.closest('.met-recall-chip');
    if (recallChip) {
      const wagollWrap = recallChip.closest('.met-wagoll-inner');
      if (wagollWrap && wagollWrap.classList.contains('is-recall-mode')) {
        const qId = wagollWrap.getAttribute('data-wagoll-q');
        const q = findQuestionById(qId, scopedQuestion);
        const chipKey = recallChip.getAttribute('data-chip-key');
        const willReveal = !recallChip.classList.contains('is-revealed');
        recallChip.classList.toggle('is-revealed', willReveal);
        if (q && chipKey) {
          const ui = getOrCreateCardState(q);
          if (willReveal) ui.revealedChips.add(chipKey);
          else ui.revealedChips.delete(chipKey);
        }
        return;
      }
    }

    const actionEl = e.target.closest('[data-met-action]');
    if (!actionEl) return;

    const action = actionEl.getAttribute('data-met-action');

    if (action === 'select-course') {
      const nextUnit = actionEl.getAttribute('data-unit-id');
      if (nextUnit && nextUnit !== trainerState.unitId) {
        stopActiveMic();
        clearAllTryTimers();
        if (typeof window !== 'undefined' && typeof window.switchView === 'function') {
          await window.switchView('exam-trainer', nextUnit, false, {});
        } else {
          await renderMobileExamTrainer(nextUnit, {});
        }
      }
      return;
    }

    if (action === 'clear-search') {
      trainerState.searchQuery = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      if (clearBtn) clearBtn.style.display = 'none';
      updateBodyRegionOnly();
      return;
    }

    if (action === 'select-tariff') {
      const nextTf = actionEl.getAttribute('data-tariff') || 'all';
      trainerState.activeTariff = nextTf;
      root.querySelectorAll('.met-tariff-pill').forEach((btn) => {
        const active = btn.getAttribute('data-tariff') === nextTf;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      updateBodyRegionOnly();
      return;
    }

    if (action === 'reset-filters') {
      trainerState.searchQuery = '';
      trainerState.activeTariff = 'all';
      trainerState.familyFilter = null;
      trainerState.familySlotLabel = '';
      trainerState.weakLessonSet = null;
      trainerState.weakFilterLabel = '';
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hh:exam-slot-filter-cleared'));
      }
      renderFullTrainerDOM();
      return;
    }

    if (action === 'open-lesson') {
      const idx = parseInt(actionEl.getAttribute('data-lesson-index'), 10);
      if (!isNaN(idx) && idx >= 0) {
        trainerState.selectedLessonIndex = idx;
        updateBodyRegionOnly();
        if (trainerState.embeddedInHub) {
          requestAnimationFrame(() => {
            (root.querySelector('.met-viewb-topbar') || root)?.scrollIntoView?.({
              block: 'start',
              behavior: 'instant',
            });
          });
        } else {
          window.scrollTo?.({ top: 0, behavior: 'instant' });
        }
      }
      return;
    }

    if (action === 'back-to-directory') {
      stopActiveMic();
      trainerState.selectedLessonIndex = null;
      trainerState.searchQuery = '';
      trainerState.familyFilter = null;
      trainerState.familySlotLabel = '';
      trainerState.weakLessonSet = null;
      trainerState.weakFilterLabel = '';
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hh:exam-slot-filter-cleared'));
      }
      renderFullTrainerDOM();
      if (!trainerState.embeddedInHub) {
        window.scrollTo?.({ top: 0, behavior: 'instant' });
      }
      return;
    }

    if (action === 'read-lesson') {
      stopActiveMic();
      const idx = parseInt(actionEl.getAttribute('data-lesson-index'), 10) || 0;
      if (typeof window !== 'undefined' && typeof window.switchView === 'function') {
        window.switchView('lessons', trainerState.unitId, false, { lessonIndex: idx });
      }
      return;
    }

    if (action === 'launch-guided-lesson') {
      stopActiveMic();
      const idx = parseInt(actionEl.getAttribute('data-lesson-index'), 10) || 0;
      if (typeof window !== 'undefined' && typeof window.launchGcseGuidedRevision === 'function') {
        window.launchGcseGuidedRevision(trainerState.unitId, { lessonIndex: idx });
      }
      return;
    }

    // Question-scoped actions
    const qId =
      actionEl.getAttribute('data-q-id') ||
      actionEl.closest('.met-question-card')?.getAttribute('data-q-id');
    const q = findQuestionById(qId, scopedQuestion);
    if (!q) return;
    const ui = getOrCreateCardState(q);

    if (action === 'share-question') {
      window.shareHubExamQuestion?.({
        btnEl: actionEl,
        unitId: trainerState.unitId,
        lessonIndex: q.lessonIndex,
        questionNum: q.lessonQuestionNum,
        questionText: q.question,
        marks: q.marks,
      });
      return;
    }

    if (action === 'toggle-try') {
      stopActiveMic();
      ui.openPanel = ui.openPanel === 'try' ? null : 'try';
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      return;
    }

    if (action === 'toggle-wagoll') {
      stopActiveMic();
      ui.openPanel = ui.openPanel === 'wagoll' ? null : 'wagoll';
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      return;
    }

    if (action === 'toggle-cap') {
      stopActiveMic();
      if (!q.examinerCap) return;
      ui.openPanel = ui.openPanel === 'cap' ? null : 'cap';
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      return;
    }

    // --- Tool 1: Try It ---
    if (action === 'switch-try-mode') {
      stopActiveMic();
      const nextMode = actionEl.getAttribute('data-mode') === 'paper' ? 'paper' : 'type';
      ui.tryIt.mode = nextMode;
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      return;
    }

    if (action === 'toggle-try-timer') {
      handleToggleTryTimer(q, scopeRoot);
      return;
    }

    if (action === 'toggle-dictate') {
      handleToggleDictation(q, scopeRoot);
      return;
    }

    if (action === 'clear-try-it') {
      stopActiveMic();
      ui.tryIt.slotValues = {};
      ui.tryIt.compared = false;
      ui.tryIt.matchedLabels = [];
      ui.tryIt.missedTargets = [];
      ui.tryIt.secondsLeft = q.tryIt?.timerSeconds || 300;
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      emitCardActivity(q, ui, onActivity);
      return;
    }

    if (action === 'compare-try-it') {
      stopActiveMic();
      (q.tryIt?.slots || []).forEach((sl) => {
        const ta = scopeRoot.querySelector(`textarea[data-q-id="${q.id}"][data-slot-id="${sl.id}"]`);
        if (ta) ui.tryIt.slotValues[sl.id] = ta.value;
      });

      const combinedText = (q.tryIt?.slots || [])
        .map((sl) => ui.tryIt.slotValues[sl.id] || '')
        .join(' ')
        .trim();
      const lowerDraft = combinedText.toLowerCase();

      const matched = [];
      const missed = [];
      for (const target of q.tryIt?.specTargets || []) {
        const hit = target.variants.some((v) => v && lowerDraft.includes(v));
        if (hit) matched.push(target.label);
        else missed.push(target);
      }

      ui.tryIt.compared = true;
      ui.tryIt.matchedLabels = matched;
      ui.tryIt.missedTargets = missed;

      if (combinedText.length >= 12) {
        awardDrillXpOnce(q.id, 'try', 25, 'exam_try');
      }
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      emitCardActivity(q, ui, onActivity);
      return;
    }

    // --- Tool 2: Grade 9 Answer & Self-Check ---
    if (action === 'toggle-recall-blur') {
      ui.recallMode = !ui.recallMode;
      ui.revealedChips.clear();
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      return;
    }

    if (action === 'toggle-selfcheck') {
      const idxKey = actionEl.getAttribute('data-check-idx');
      if (idxKey === null) return;
      if (ui.selfCheckedIds.has(idxKey)) {
        ui.selfCheckedIds.delete(idxKey);
      } else {
        ui.selfCheckedIds.add(idxKey);
        awardDrillXpOnce(q.id, 'selfcheck', 25, 'exam_selfcheck');
      }
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      emitCardActivity(q, ui, onActivity);
      return;
    }

    // --- Tool 3: Spot the Cap ---
    if (action === 'pick-cap-flaw' && ui.cap) {
      const optId = actionEl.getAttribute('data-opt-id');
      if (!optId) return;
      ui.cap.selectedOptionId = optId;
      ui.cap.checked = true;
      const opt = ui.cap.shuffledOptions.find((o) => o.id === optId);
      if (opt?.isCorrect) {
        awardDrillXpOnce(q.id, 'cap', 25, 'exam_cap');
      }
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      emitCardActivity(q, ui, onActivity);
      return;
    }

    if (action === 'reset-cap' && ui.cap) {
      ui.cap.selectedOptionId = null;
      ui.cap.checked = false;
      rerenderSingleQuestionCard(q.id, scopeRoot, scopedQuestion);
      emitCardActivity(q, ui, onActivity);
      return;
    }
  });
}

function highlightDeepLinkedCard(questionNum) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const qNum = parseInt(questionNum, 10);
  const cards = Array.from(document.querySelectorAll('.met-question-card'));
  const target = cards[(!isNaN(qNum) && qNum >= 1 ? qNum : 1) - 1] || cards[0];

  if (!target) {
    const urlParams = new URLSearchParams(window.location.search || '');
    const hasUrlEq = Boolean(urlParams.get('eq') || urlParams.get('q'));
    if (hasUrlEq && typeof window.runPendingQuestionDeepLink === 'function') {
      window.runPendingQuestionDeepLink();
    }
    return;
  }

  setTimeout(() => {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const prevShadow = target.style.boxShadow;
    target.style.transition = 'box-shadow 0.35s ease';
    target.style.boxShadow = '0 0 0 3px #f59e0b, 0 10px 26px rgba(245, 158, 11, 0.25)';
    setTimeout(() => {
      target.style.boxShadow = prevShadow || '';
    }, 2800);
  }, 120);
}

/**
 * Main entrypoint wired into `src/navigation.js` (`viewName === 'exam-trainer'`).
 */
export async function renderMobileExamTrainer(rawUnitId, options = {}) {
  stopActiveMic();
  clearAllTryTimers();

  const resolvedUnitId = resolveGcseExamUnitId(rawUnitId);
  const switchedCourse = trainerState.unitId !== resolvedUnitId;
  trainerState.unitId = resolvedUnitId;
  trainerState.mountId = options.mountId || 'main-content';
  trainerState.embeddedInHub = Boolean(options.embeddedInHub);

  state.selectedUnitId = resolvedUnitId;
  if (typeof window !== 'undefined') {
    window.currentUnitId = resolvedUnitId;
  }

  if (switchedCourse) {
    trainerState.searchQuery = '';
    trainerState.activeTariff = 'all';
    trainerState.selectedLessonIndex = null;
    trainerState.familyFilter = null;
    trainerState.familySlotLabel = '';
    trainerState.weakLessonSet = null;
    trainerState.weakFilterLabel = '';
  }

  const mainEl =
    typeof document !== 'undefined'
      ? document.getElementById(trainerState.mountId || 'main-content')
      : null;
  if (mainEl && !trainerState.directory) {
    mainEl.innerHTML = `
      <div class="met-root ${trainerState.embeddedInHub ? 'is-hub-embedded' : ''}" style="padding-top:24px;text-align:center;opacity:0.75;">
        <i class="fa-solid fa-spinner fa-spin"></i> Loading GCSE Exam Questions...
      </div>
    `;
  }

  let directory;
  try {
    directory = await buildUnitExamDirectory(resolvedUnitId);
  } catch (err) {
    console.error('[MobileExamTrainer] Failed to build unit exam directory:', resolvedUnitId, err);
    if (mainEl) {
      mainEl.innerHTML = `
        <div class="met-root ${trainerState.embeddedInHub ? 'is-hub-embedded' : ''}" style="padding:28px 16px;text-align:center;">
          <p style="font-weight:700;color:#b91c1c;margin-bottom:10px;">Could not load exam questions for this unit.</p>
          <button type="button" class="met-btn met-btn-primary" onclick="window.location.reload()">Reload Page</button>
        </div>
      `;
    }
    return;
  }
  trainerState.directory = directory;

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
  const urlEq = urlParams ? parseInt(urlParams.get('eq') || '', 10) : NaN;
  const targetQuestionNum =
    typeof options.questionNum === 'number' && options.questionNum >= 1
      ? options.questionNum
      : !isNaN(urlEq) && urlEq >= 1
        ? urlEq
        : null;

  let resolvedLessonIndex =
    typeof options.lessonIndex === 'number' &&
    options.lessonIndex >= 0 &&
    options.lessonIndex < directory.lessons.length
      ? options.lessonIndex
      : null;

  if (resolvedLessonIndex === null && urlParams) {
    const rawUrlLesson = (urlParams.get('lesson') || '').trim().toLowerCase();
    if (rawUrlLesson) {
      const matchedLesson = directory.lessons.find(
        (l) => String(l.lessonId || '').toLowerCase() === rawUrlLesson,
      );
      if (matchedLesson) {
        resolvedLessonIndex = matchedLesson.lessonIndex;
      } else if (/^\d+$/.test(rawUrlLesson)) {
        const num = parseInt(rawUrlLesson, 10);
        if (num >= 0 && num < directory.lessons.length) {
          resolvedLessonIndex = num;
        }
      }
    }
  }

  if (resolvedLessonIndex !== null) {
    trainerState.selectedLessonIndex = resolvedLessonIndex;
    if (targetQuestionNum) {
      trainerState.activeTariff = 'all';
      trainerState.searchQuery = '';
    }
  } else if (targetQuestionNum !== null && trainerState.selectedLessonIndex === null) {
    trainerState.selectedLessonIndex = 0;
    trainerState.activeTariff = 'all';
    trainerState.searchQuery = '';
  } else if (options.lessonIndex === undefined && !targetQuestionNum) {
    trainerState.selectedLessonIndex = null;
  }

  if (typeof options.searchQuery === 'string') {
    trainerState.searchQuery = options.searchQuery;
  }
  if (typeof options.tariff === 'string' && ['all', '4m', '5m', '6m', '8m', '10m', '12m', '15m', '16m', '20m'].includes(options.tariff)) {
    trainerState.activeTariff = options.tariff;
  }
  if (Array.isArray(options.familyFilter)) {
    trainerState.familyFilter = options.familyFilter.length > 0 ? options.familyFilter : null;
    trainerState.familySlotLabel = options.familySlotLabel || '';
  } else if (options.familyFilter === null) {
    trainerState.familyFilter = null;
    trainerState.familySlotLabel = '';
  }
  if (options.weakLessonSet instanceof Set) {
    trainerState.weakLessonSet = options.weakLessonSet.size > 0 ? options.weakLessonSet : null;
    trainerState.weakFilterLabel = options.weakFilterLabel || '';
  } else if (options.weakLessonSet === null) {
    trainerState.weakLessonSet = null;
    trainerState.weakFilterLabel = '';
  }

  const urlSlot = urlParams?.get('slot') || '';
  if (targetQuestionNum !== null && typeof trainerState.selectedLessonIndex === 'number') {
    const lessonQs = directory.lessons[trainerState.selectedLessonIndex]?.questions || [];
    const targetQ = lessonQs[targetQuestionNum - 1] || lessonQs[0];
    if (targetQ) {
      getOrCreateCardState(targetQ).openPanel = 'wagoll';
    }
  } else if ((urlSlot || Array.isArray(options.familyFilter)) && Array.isArray(trainerState.familyFilter) && trainerState.familyFilter.length > 0) {
    const firstSlotMatch = directory.allQuestions.find((q) =>
      trainerState.familyFilter.includes(q.family),
    );
    if (firstSlotMatch) {
      getOrCreateCardState(firstSlotMatch).openPanel = 'wagoll';
    }
  }

  renderFullTrainerDOM();

  if (targetQuestionNum !== null) {
    highlightDeepLinkedCard(targetQuestionNum);
  }
}

/**
 * Renders live interactive Question & Grade 9 WAGOLL cards directly inside a Slide-Over Drawer
 * (used by Tab 2 Spec Checklist & Mind Map so pupils never lose their map position).
 */
export async function renderSlideOverQuestionCards(
  containerEl,
  rawUnitId,
  { lessonIndex = null, searchTerm = '', openMode = 'try' } = {},
) {
  if (!containerEl) return;
  const resolvedUnitId = resolveGcseExamUnitId(rawUnitId);
  trainerState.unitId = resolvedUnitId;
  let directory;
  try {
    directory = await buildUnitExamDirectory(resolvedUnitId);
  } catch (err) {
    console.error('[MobileExamTrainer] Failed to build slide-over exam directory:', resolvedUnitId, err);
    containerEl.innerHTML = `
      <div class="met-root" style="padding:24px 16px;text-align:center;">
        <p style="font-weight:700;color:#b91c1c;margin-bottom:10px;">Could not load exam questions for this unit.</p>
        <button type="button" class="met-btn met-btn-primary" onclick="window.location.reload()">Reload Page</button>
      </div>
    `;
    return;
  }
  trainerState.directory = directory;

  let matches = [];
  const cleanTerm = String(searchTerm || '').trim().toLowerCase();

  if (cleanTerm) {
    const tokens = cleanTerm
      .split(/\s+/)
      .map((t) => t.replace(/[^a-z0-9-]/g, ''))
      .filter((t) => t.length >= 3);
    if (tokens.length > 0) {
      matches = directory.allQuestions.filter((q) =>
        tokens.some((tok) => q.searchHaystack.includes(tok)),
      );
    }
  }

  if (
    matches.length === 0 &&
    typeof lessonIndex === 'number' &&
    directory.lessons[lessonIndex]?.questions?.length
  ) {
    matches = directory.lessons[lessonIndex].questions;
  } else if (typeof lessonIndex === 'number' && matches.length > 0) {
    matches.sort((a, b) => {
      const aHit = a.lessonIndex === lessonIndex ? 0 : 1;
      const bHit = b.lessonIndex === lessonIndex ? 0 : 1;
      return aHit - bHit;
    });
  }

  if (matches.length === 0) {
    matches = directory.allQuestions.slice(0, 4);
  }

  const topMatches = matches.slice(0, 6);
  const mappedOpenMode = openMode === 'practise' ? 'try' : openMode;
  if (topMatches[0] && ['try', 'wagoll', 'cap'].includes(mappedOpenMode)) {
    const firstUi = getOrCreateCardState(topMatches[0]);
    firstUi.openPanel =
      mappedOpenMode === 'cap' && !topMatches[0].examinerCap ? 'try' : mappedOpenMode;
  }

  containerEl.innerHTML = `
    <div class="met-root is-hub-embedded" id="met-trainer-root" style="padding:0;">
      <div class="met-cards-stack">
        ${topMatches.map((q, idx) => renderQuestionCardHTML(q, idx, true)).join('')}
      </div>
    </div>
  `;

  attachTrainerDelegatedEvents(containerEl);
}

/**
 * Mounts a single Phase 1 exam card cleanly inside an isolated container
 * (used by Step 2 of the 10-Minute Guided Revision Funnel).
 */
export function renderSingleExamCard(
  containerEl,
  rawUnitId,
  questionObj,
  { openPanel = 'try', onActivity = null } = {},
) {
  if (!containerEl || !questionObj) return;
  trainerState.unitId = resolveGcseExamUnitId(rawUnitId);
  const ui = getOrCreateCardState(questionObj);
  if (['try', 'wagoll', 'cap'].includes(openPanel)) {
    ui.openPanel = openPanel === 'cap' && !questionObj.examinerCap ? 'try' : openPanel;
  }

  containerEl.innerHTML = `
    <div class="met-root is-hub-embedded" style="padding:0;">
      ${renderQuestionCardHTML(questionObj, 0, false)}
    </div>
  `;

  attachTrainerDelegatedEvents(containerEl, {
    scopedQuestion: questionObj,
    onActivity,
  });
  emitCardActivity(questionObj, ui, onActivity);
}

export function stopExamTrainerAudioAndTimers() {
  stopActiveMic();
  clearAllTryTimers();
}

if (typeof window !== 'undefined') {
  window.renderMobileExamTrainer = renderMobileExamTrainer;
}
