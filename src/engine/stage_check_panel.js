/**
 * src/engine/stage_check_panel.js
 *
 * Unified Inline Stage Question Bar & Progressive Scaffolding Engine:
 * - Default state: Stage Question + quiet `Hints` & `Answers` triggers (zero visible spoilers/scaffolds).
 * - Clicking anywhere along the question bar (outside action buttons) toggles `Hints` when hints exist.
 * - `Hints`: 2–4 short retrieval cues (automatically hides if only placeholder "Key point N" hints exist)
 *   + grounded sentence starter immediately visible beneath (zero double-click friction).
 * - `Answers`: Vertical list of `1–4` Evidence → So What bullets strictly from the narrative (`entry.passage`),
 *   a discrete `+` chip for wider historical stretch context (`entry.context`), and a real-only `Watch out`
 *   misconception alert (automatically suppressed when empty or generic boilerplate).
 */

let _writingWorkspaceStartersFn = null;
let _writingWorkspacePromise = null;
async function ensureGroundedStartersFn() {
  if (_writingWorkspaceStartersFn) return _writingWorkspaceStartersFn;
  if (!_writingWorkspacePromise) {
    _writingWorkspacePromise = import('./writing_workspace.js')
      .then((m) => {
        _writingWorkspaceStartersFn = m.buildQuestionGroundedStarters || null;
        return _writingWorkspaceStartersFn;
      })
      .catch(() => null);
  }
  return _writingWorkspacePromise;
}

const stageAnswersCache = {};
const stageAnswersInflight = {};

const GENERIC_HINT_RX =
  /^(?:Key point \d+|Key outcome|Opening fact|Key detail|Why it mattered|Key link|Wider link|Period Context|Causal Bridge|Point \d+|Fact \d+|Main point|Opening detail|Key reason)$/i;
const BOILERPLATE_WATCHOUT_RX = /^Link facts directly to the question:/i;

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(html) {
  return String(html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isGenericHint(hint) {
  const clean = stripTags(hint || '');
  return !clean || GENERIC_HINT_RX.test(clean);
}

export function isRealWatchOut(watchOut) {
  const clean = stripTags(watchOut || '');
  return clean.length >= 20 && !BOILERPLATE_WATCHOUT_RX.test(clean);
}

export function quickProseFingerprint(str) {
  const s = String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function formatCausalBulletHTML(rawBullet) {
  const safe = escHtml(stripTags(rawBullet));
  return safe.replace(
    /\s*(&rarr;|→|-&gt;)\s*/g,
    ' <span class="hh-causal-arrow" aria-hidden="true">&rarr;</span> ',
  );
}

async function fetchUnitStageAnswers(unitId) {
  const uid = String(unitId || '').trim();
  if (!uid) return null;
  if (stageAnswersCache[uid] !== undefined) return stageAnswersCache[uid];
  if (stageAnswersInflight[uid]) return stageAnswersInflight[uid];

  stageAnswersInflight[uid] = fetch(`/data/stage_answers/${encodeURIComponent(uid)}.json`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      stageAnswersCache[uid] = data || null;
      return stageAnswersCache[uid];
    })
    .catch(() => {
      stageAnswersCache[uid] = null;
      return null;
    })
    .finally(() => {
      delete stageAnswersInflight[uid];
    });

  return stageAnswersInflight[uid];
}

function resolveStageEntry(bank, { lessonId, lessonIndex, stageNum }) {
  if (!bank || !bank.lessons) return null;
  let list = null;
  if (lessonId && Array.isArray(bank.lessons[lessonId])) {
    list = bank.lessons[lessonId];
  } else if (Array.isArray(bank.lessonsByIndex) && Array.isArray(bank.lessonsByIndex[lessonIndex])) {
    list = bank.lessonsByIndex[lessonIndex];
  } else {
    const keys = Object.keys(bank.lessons);
    if (keys[lessonIndex] && Array.isArray(bank.lessons[keys[lessonIndex]])) {
      list = bank.lessons[keys[lessonIndex]];
    }
  }
  if (!Array.isArray(list)) return null;
  return list.find((s) => Number(s.stage) === Number(stageNum)) || list[stageNum - 1] || null;
}

function extractRealHints(entry) {
  if (!entry) return [];
  const out = [];
  const seen = new Set();
  const push = (raw) => {
    const clean = stripTags(raw || '');
    if (isGenericHint(clean)) return;
    const low = clean.toLowerCase();
    if (seen.has(low)) return;
    seen.add(low);
    out.push(clean);
  };
  (Array.isArray(entry.passage) ? entry.passage : []).forEach((p) => push(p?.hint));
  if (out.length > 0 && out.length < 2) {
    (Array.isArray(entry.context) ? entry.context : []).forEach((c) => push(c?.hint));
  }
  return out.slice(0, 4);
}

function extractStarters(questionText, hints, isKs2) {
  const grounded =
    typeof _writingWorkspaceStartersFn === 'function'
      ? _writingWorkspaceStartersFn(questionText, hints, isKs2)
      : {};
  const starters = [];
  const push = (s) => {
    const clean = String(s || '').trim();
    if (!clean) return;
    if (!starters.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      starters.push(clean);
    }
  };
  if (grounded.primary) push(grounded.primary);
  if (grounded.pairSecond) push(grounded.pairSecond);
  if (starters.length === 0 && grounded.hintFallback) push(grounded.hintFallback);
  if (starters.length === 0) {
    push(
      isKs2
        ? 'One important clue from the story shows that'
        : /^(?:Why|Explain\s+why)/i.test(questionText)
          ? 'One key reason was that'
          : 'This demonstrates that',
    );
  }
  return starters.slice(0, 2);
}

export function renderStageQuestionBarHTML({
  stageNum,
  questionText,
  unitId = '',
  lessonId = '',
  lessonIndex = 0,
  rawText = '',
  fallbackAnswer = '',
  isKs2 = false,
}) {
  const cleanQ = stripTags(questionText || '');
  if (!cleanQ) return '';
  const proseFp = rawText ? quickProseFingerprint(rawText) : '';
  const fallbackClean = stripTags(fallbackAnswer || '');

  return `
    <div class="hh-stage-question-bar no-print"
      data-stage-num="${Number(stageNum) || 1}"
      data-unit-id="${escHtml(unitId)}"
      data-lesson-id="${escHtml(lessonId)}"
      data-lesson-index="${Number(lessonIndex) || 0}"
      data-stage-question="${escHtml(cleanQ)}"
      data-fallback-answer="${escHtml(fallbackClean)}"
      data-prose-fp="${escHtml(proseFp)}"
      data-is-ks2="${isKs2 ? '1' : '0'}">
      <div class="hh-sq-bar-row">
        <div class="hh-sq-left">
          <span class="hh-sq-badge">Stage ${Number(stageNum) || 1} Question</span>
          <span class="stage-question-prompt">${escHtml(cleanQ)}</span>
        </div>
        <div class="hh-sq-actions">
          <button type="button" class="hh-sq-btn hh-sq-btn-hints" data-sq-toggle="hints" aria-expanded="false" title="Show quick clue words &amp; sentence starter">
            <i class="fa-regular fa-lightbulb" aria-hidden="true"></i>
            <span>Hints</span>
            <i class="fa-solid fa-chevron-down hh-sq-hints-caret" aria-hidden="true"></i>
          </button>
          <button type="button" class="hh-sq-btn hh-sq-btn-answers" data-sq-toggle="answers" aria-expanded="false" title="Check your answer">
            <i class="fa-solid fa-check-double" aria-hidden="true"></i>
            <span>Answers</span>
          </button>
        </div>
      </div>
      <div class="hh-sq-drawer hh-sq-hints-panel" hidden></div>
      <div class="hh-sq-drawer hh-sq-answers-panel" hidden></div>
    </div>
  `;
}

function populateBarFromEntry(barEl, entry) {
  const questionText = barEl.getAttribute('data-stage-question') || '';
  const fallbackAnswer = barEl.getAttribute('data-fallback-answer') || '';
  const isKs2 = barEl.getAttribute('data-is-ks2') === '1';
  const barRow = barEl.querySelector('.hh-sq-bar-row');
  const hintsBtn = barEl.querySelector('[data-sq-toggle="hints"]');
  const answersBtn = barEl.querySelector('[data-sq-toggle="answers"]');
  const hintsPanel = barEl.querySelector('.hh-sq-hints-panel');
  const answersPanel = barEl.querySelector('.hh-sq-answers-panel');

  const hints = extractRealHints(entry);
  const starters = hints.length > 0 ? extractStarters(questionText, hints, isKs2) : [];

  barEl.dataset.hasRealHints = hints.length > 0 ? '1' : '0';
  if (hintsBtn) {
    hintsBtn.hidden = false;
  }
  if (barRow) {
    barRow.classList.toggle('has-hints-toggle', hints.length > 0);
    if (hints.length > 0) {
      barRow.setAttribute('title', 'Click anywhere on this bar to show or hide hints');
    } else {
      barRow.removeAttribute('title');
    }
  }

  if (hintsPanel) {
    if (hints.length > 0) {
      const chipsHtml = hints
        .map((h) => `<span class="hh-sq-hint-chip"><i class="fa-solid fa-compass" aria-hidden="true"></i> ${escHtml(h)}</span>`)
        .join('');
      const startersHtml = starters.length
        ? `
          <div class="hh-sq-starters-box">
            <span class="hh-sq-starter-label"><i class="fa-solid fa-pen-nib" aria-hidden="true"></i> Start with:</span>
            <div class="hh-sq-starter-lines">
              ${starters.map((st) => `<div class="hh-sq-starter-line">&ldquo;${escHtml(st)} &hellip;&rdquo;</div>`).join('')}
            </div>
          </div>`
        : '';

      hintsPanel.innerHTML = `
        <div class="hh-sq-hints-wrap">
          <div class="hh-sq-hints-list">${chipsHtml}</div>
          ${startersHtml}
        </div>
      `;
    } else {
      hintsPanel.innerHTML = `
        <div class="hh-sq-hints-wrap">
          <p class="hh-sq-no-hints-note" style="margin:0;font-size:0.84rem;color:#475569;">No extra clue words for this stage — use the reading above or tap <strong>Answers</strong> to check your work.</p>
        </div>
      `;
    }
  }

  if (answersPanel) {
    const passageItems = Array.isArray(entry?.passage) ? entry.passage.filter((p) => stripTags(p?.bullet)) : [];
    const contextItems = Array.isArray(entry?.context) ? entry.context.filter((c) => stripTags(c?.bullet)) : [];
    const hasWatchOut = isRealWatchOut(entry?.watch_out);

    let listHtml = '';
    if (passageItems.length > 0) {
      listHtml = `<ul class="hh-sq-answer-list">
        ${passageItems
          .map(
            (p, idx) => `
          <li>
            <span class="hh-sq-ans-num">${idx + 1}</span>
            <span class="hh-sq-ans-text">${formatCausalBulletHTML(p.bullet)}</span>
          </li>`,
          )
          .join('')}
      </ul>`;
    } else if (fallbackAnswer) {
      listHtml = `<ul class="hh-sq-answer-list">
        <li>
          <span class="hh-sq-ans-num">1</span>
          <span class="hh-sq-ans-text">${formatCausalBulletHTML(fallbackAnswer)}</span>
        </li>
      </ul>`;
    }

    if (!listHtml && answersBtn) {
      answersBtn.hidden = true;
      answersPanel.innerHTML = '';
      return;
    }

    const stretchBtnHtml =
      contextItems.length > 0
        ? `<button type="button" class="hh-sq-stretch-btn" aria-expanded="false" title="Go further: wider historical context" aria-label="Go further: wider historical context"><span class="hh-sq-plus" aria-hidden="true">+</span></button>`
        : '';

    const stretchPanelHtml =
      contextItems.length > 0
        ? `<div class="hh-sq-stretch-panel" hidden>
            <div class="hh-sq-stretch-heading">Go further (wider context)</div>
            <ul class="hh-sq-stretch-list">
              ${contextItems.map((c) => `<li>${formatCausalBulletHTML(c.bullet)}</li>`).join('')}
            </ul>
          </div>`
        : '';

    const watchOutHtml = hasWatchOut
      ? `<div class="hh-sq-watchout">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          <span><strong>Watch out:</strong> ${escHtml(stripTags(entry.watch_out))}</span>
        </div>`
      : '';

    answersPanel.innerHTML = `
      ${listHtml}
      ${stretchPanelHtml}
      ${
        stretchBtnHtml || watchOutHtml
          ? `<div class="hh-sq-answers-footer">
              ${watchOutHtml || '<span></span>'}
              ${stretchBtnHtml}
            </div>`
          : ''
      }
    `;

    const stretchBtn = answersPanel.querySelector('.hh-sq-stretch-btn');
    const stretchPanel = answersPanel.querySelector('.hh-sq-stretch-panel');
    if (stretchBtn && stretchPanel) {
      stretchBtn.addEventListener('click', () => {
        const open = stretchPanel.hidden;
        stretchPanel.hidden = !open;
        stretchBtn.classList.toggle('is-open', open);
        stretchBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        const plusEl = stretchBtn.querySelector('.hh-sq-plus');
        if (plusEl) plusEl.innerHTML = open ? '&minus;' : '+';
      });
    }
  }
}

export async function hydrateStageQuestionBars(container, { unitId = '', lessonId = '', lessonIndex = 0 } = {}) {
  if (!container || typeof document === 'undefined') return;
  const bars = Array.from(container.querySelectorAll('.hh-stage-question-bar'));
  if (bars.length === 0) return;

  ensureStageQuestionsBoardStyles();
  const resolvedUnitId = unitId || bars[0].getAttribute('data-unit-id') || '';

  let lessonBankHydrated = false;
  let lessonBankHydratePromise = null;

  const ensureLessonBarsPopulated = async () => {
    if (lessonBankHydrated) return;
    if (!lessonBankHydratePromise) {
      lessonBankHydratePromise = Promise.all([
        fetchUnitStageAnswers(resolvedUnitId),
        ensureGroundedStartersFn(),
      ])
        .then(([bank]) => {
          bars.forEach((bEl) => {
            if (bEl.dataset.sqPopulated === '1') return;
            bEl.dataset.sqPopulated = '1';
            const sNum = Number(bEl.getAttribute('data-stage-num')) || 1;
            const lId = bEl.getAttribute('data-lesson-id') || lessonId;
            const lIdx = Number(bEl.getAttribute('data-lesson-index') ?? lessonIndex) || 0;
            const pFp = bEl.getAttribute('data-prose-fp') || '';
            const entry = resolveStageEntry(bank, { lessonId: lId, lessonIndex: lIdx, stageNum: sNum, proseFp: pFp });
            populateBarFromEntry(bEl, entry);
          });
          lessonBankHydrated = true;
        })
        .catch(() => {
          lessonBankHydratePromise = null;
        });
    }
    await lessonBankHydratePromise;
  };

  bars.forEach((barEl) => {
    if (barEl.dataset.sqWired === '1') return;
    barEl.dataset.sqWired = '1';

    const barRow = barEl.querySelector('.hh-sq-bar-row');
    const hintsBtn = barEl.querySelector('[data-sq-toggle="hints"]');
    const answersBtn = barEl.querySelector('[data-sq-toggle="answers"]');
    const hintsPanel = barEl.querySelector('.hh-sq-hints-panel');
    const answersPanel = barEl.querySelector('.hh-sq-answers-panel');

    if (barRow) {
      barRow.classList.add('has-hints-toggle');
      barRow.setAttribute('title', 'Click anywhere on this bar to show or hide hints');
    }

    let toggling = false;
    const toggleMode = async (mode) => {
      if (toggling) return;
      toggling = true;
      try {
        await ensureLessonBarsPopulated();
        if (mode === 'hints' && hintsBtn && hintsBtn.hidden) return;
        if (mode === 'answers' && answersBtn && answersBtn.hidden) return;
        const showHints = mode === 'hints' && hintsPanel ? hintsPanel.hidden : false;
        const showAnswers = mode === 'answers' && answersPanel ? answersPanel.hidden : false;

        if (hintsPanel) hintsPanel.hidden = !showHints;
        if (answersPanel) answersPanel.hidden = !showAnswers;
        if (hintsBtn) {
          hintsBtn.classList.toggle('is-open', showHints);
          hintsBtn.setAttribute('aria-expanded', showHints ? 'true' : 'false');
        }
        if (answersBtn) {
          answersBtn.classList.toggle('is-open', showAnswers);
          answersBtn.setAttribute('aria-expanded', showAnswers ? 'true' : 'false');
        }
      } finally {
        toggling = false;
      }
    };

    barRow?.addEventListener('click', (e) => {
      if (!hintsBtn || hintsBtn.hidden) return;
      if (e.target.closest('.hh-sq-actions')) return;
      if (typeof window !== 'undefined' && window.getSelection && window.getSelection().toString().trim()) return;
      toggleMode('hints');
    });

    hintsBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMode('hints');
    });
    answersBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMode('answers');
    });
  });
}

function normalizeTextbookPillLabel(rawLabel) {
  const clean = stripTags(rawLabel || '').trim();
  if (!clean) return '';
  if (/^open\s+textbook\b/i.test(clean)) return clean;
  if (/^textbook\s*:/i.test(clean)) return clean.replace(/^textbook\s*:\s*/i, 'Open Textbook: ');
  if (/^textbook\b/i.test(clean)) return clean.replace(/^textbook\s+/i, 'Open Textbook: ');
  return `Open Textbook: ${clean}`;
}

function formatTimerMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function ensureStageQuestionsBoardStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('hh-sq-board-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-sq-board-styles';
  style.textContent = `
    .hh-sq-board-launch-btn {
      background: #2563eb;
      color: #ffffff;
      border: 1px solid #60a5fa;
      border-radius: 7px;
      padding: 6px 12px;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      font-size: 0.78rem;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.14s ease, border-color 0.14s ease;
    }
    .hh-sq-board-launch-btn:hover {
      background: #1d4ed8;
      border-color: #93c5fd;
    }
    body.hh-mobile-pupil-mode:not(.staff-mode-active) .hh-sq-board-launch-btn {
      display: none !important;
    }
    @media (max-width: 932px) {
      body:not(.staff-mode-active) .hh-sq-board-launch-btn {
        display: none !important;
      }
    }

    dialog.hh-sq-board-dialog {
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: none;
      background: #f1f5f9;
      color: #0f172a;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
    }
    dialog.hh-sq-board-dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog.hh-sq-board-dialog:modal {
      overscroll-behavior: contain;
    }
    dialog.hh-sq-board-dialog::backdrop {
      background: rgba(15, 23, 42, 0.84);
      overflow: hidden;
      overscroll-behavior: contain;
    }

    .hh-sqb-topbar {
      background: #0f172a;
      color: #ffffff;
      padding: 9px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-bottom: 2px solid #334155;
      flex-shrink: 0;
      flex-wrap: nowrap;
    }
    @media (max-width: 1100px) {
      .hh-sqb-topbar {
        flex-wrap: wrap;
      }
    }
    .hh-sqb-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1 1 0;
    }
    .hh-sqb-badge {
      background: #1d4ed8;
      color: #ffffff;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 4px 9px;
      border-radius: 5px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hh-sqb-title {
      margin: 0;
      font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);
      font-size: 1.04rem;
      font-weight: 800;
      color: #f8fafc;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .hh-sqb-controls {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-shrink: 0;
      flex-wrap: nowrap;
    }
    @media (max-width: 1100px) {
      .hh-sqb-controls {
        flex-wrap: wrap;
      }
    }
    .hh-sqb-seg {
      display: inline-flex;
      background: #1e293b;
      border: 1px solid #475569;
      border-radius: 7px;
      padding: 2px;
      gap: 2px;
    }
    .hh-sqb-seg-btn {
      background: transparent;
      color: #cbd5e1;
      border: none;
      border-radius: 5px;
      padding: 4px 10px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      font-family: 'Inter', sans-serif;
    }
    .hh-sqb-seg-btn:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.08);
    }
    .hh-sqb-seg-btn.is-active {
      background: #2563eb;
      color: #ffffff;
    }
    .hh-sqb-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #1e293b;
      border: 1px solid #475569;
      border-radius: 7px;
      padding: 3px 6px;
    }
    .hh-sqb-timer {
      font-family: 'Courier New', monospace;
      font-size: 1.15rem;
      font-weight: 900;
      color: #38bdf8;
      min-width: 56px;
      text-align: center;
      letter-spacing: 0.03em;
    }
    .hh-sqb-timer.is-warning {
      color: #fbbf24;
    }
    .hh-sqb-timer.is-done {
      color: #f87171;
    }
    .hh-sqb-btn {
      background: #334155;
      color: #f8fafc;
      border: 1px solid #475569;
      border-radius: 6px;
      padding: 5px 9px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      font-family: 'Inter', sans-serif;
      transition: background-color 0.14s ease, border-color 0.14s ease;
    }
    .hh-sqb-btn:hover {
      background: #475569;
    }
    .hh-sqb-btn.is-active-hints {
      background: #0284c7;
      border-color: #38bdf8;
      color: #ffffff;
    }
    .hh-sqb-btn.is-active-answers {
      background: #059669;
      border-color: #34d399;
      color: #ffffff;
    }
    .hh-sqb-btn--primary {
      background: #2563eb;
      border-color: #3b82f6;
    }
    .hh-sqb-btn--primary:hover {
      background: #1d4ed8;
    }
    .hh-sqb-btn--exit {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
      padding: 5px 12px;
      font-weight: 800;
    }
    .hh-sqb-btn--exit:hover {
      background: #e2e8f0;
    }

    .hh-sqb-subbar {
      background: #ffffff;
      border-bottom: 1.5px solid #cbd5e1;
      padding: 8px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .hh-sqb-enquiry {
      display: flex;
      align-items: center;
      gap: 9px;
      font-size: 0.92rem;
      color: #1e293b;
      font-weight: 600;
      min-width: 0;
    }
    .hh-sqb-enq-badge {
      background: #0f172a;
      color: #fde68a;
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 4px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hh-sqb-desk-pills {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .hh-sqb-pill-tb {
      background: #eff6ff;
      color: #1e3a8a;
      border: 1.5px solid #93c5fd;
      font-family: inherit;
      font-weight: 800;
      font-size: 0.86rem;
      padding: 4px 12px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    button.hh-sqb-pill-tb {
      cursor: pointer;
      transition: background-color 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, transform 0.12s ease;
    }
    button.hh-sqb-pill-tb:hover {
      background: #dbeafe;
      border-color: #3b82f6;
      color: #1d4ed8;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.18);
      transform: translateY(-1px);
    }
    button.hh-sqb-pill-tb:active {
      transform: translateY(0);
    }
    button.hh-sqb-pill-tb:focus-visible {
      outline: 2px solid #2563eb;
      outline-offset: 2px;
    }
    .hh-sqb-pill-ex {
      background: #ecfdf5;
      color: #065f46;
      border: 1.5px solid #6ee7b7;
      font-weight: 700;
      font-size: 0.82rem;
      padding: 4px 11px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }

    .hh-sqb-stage {
      flex: 1;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 16px 24px 22px;
    }
    .hh-sqb-list {
      max-width: 1260px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }

    .hh-sqb-focus-nav {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 8px 14px;
      margin-bottom: 4px;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-focus-nav {
      display: flex;
    }
    .hh-sqb-focus-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .hh-sqb-step-pill {
      background: #f1f5f9;
      color: #334155;
      border: 1.5px solid #cbd5e1;
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 0.82rem;
      font-weight: 800;
      cursor: pointer;
    }
    .hh-sqb-step-pill.is-active {
      background: #1e3a8a;
      color: #ffffff;
      border-color: #1e3a8a;
    }
    .hh-sqb-nav-btn {
      background: #f8fafc;
      color: #0f172a;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      padding: 6px 13px;
      font-size: 0.82rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .hh-sqb-nav-btn:hover:not(:disabled) {
      background: #eff6ff;
      border-color: #3b82f6;
      color: #1e3a8a;
    }
    .hh-sqb-nav-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .hh-sqb-card {
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-left: 5px solid #1d4ed8;
      border-radius: 10px;
      padding: 13px 18px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
      transition: border-color 0.14s ease, box-shadow 0.14s ease;
    }
    .hh-sqb-card:hover {
      border-color: #93c5fd;
      border-left-color: #1d4ed8;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-card:not(.is-focus-active) {
      display: none;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-card.is-focus-active {
      padding: 24px 28px;
      border-left-width: 7px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.09);
    }

    .hh-sqb-row {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .hh-sqb-num {
      width: 38px;
      height: 38px;
      border-radius: 9px;
      background: #1e3a8a;
      color: #ffffff;
      font-weight: 900;
      font-size: 1.1rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-num {
      width: 50px;
      height: 50px;
      font-size: 1.4rem;
      border-radius: 11px;
    }
    .hh-sqb-main {
      flex: 1;
      min-width: 0;
    }
    .hh-sqb-main.has-hints-click {
      cursor: pointer;
    }
    .hh-sqb-kicker {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 3px;
      font-size: 0.72rem;
      font-weight: 800;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-kicker {
      font-size: calc(0.95rem * var(--sqb-zoom, 1));
      margin-bottom: 8px;
    }
    .hh-sqb-stage-tag {
      color: #1d4ed8;
    }
    .hh-sqb-date-tag {
      background: #fffbeb;
      color: #92400e;
      border: 1px solid #fde68a;
      padding: 1px 7px;
      border-radius: 999px;
      text-transform: none;
      letter-spacing: 0;
      font-weight: 700;
    }
    .hh-sqb-stage-title {
      color: #64748b;
      text-transform: none;
      letter-spacing: 0;
      font-weight: 600;
    }
    .hh-sqb-q {
      font-size: calc(1.3rem * var(--sqb-zoom, 1));
      font-weight: 800;
      color: #0f172a;
      line-height: 1.3;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-q {
      font-size: calc(1.95rem * var(--sqb-zoom, 1));
      line-height: 1.28;
    }

    .hh-sqb-card-actions {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-shrink: 0;
    }
    .hh-sqb-act-btn {
      background: #f8fafc;
      color: #1e293b;
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 0.8rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      font-family: 'Inter', sans-serif;
    }
    .hh-sqb-act-btn:hover {
      background: #eff6ff;
      border-color: #93c5fd;
    }
    .hh-sqb-act-hints.is-open {
      background: #0284c7;
      border-color: #0284c7;
      color: #ffffff;
    }
    .hh-sqb-act-answers.is-open {
      background: #059669;
      border-color: #059669;
      color: #ffffff;
    }
    .hh-sqb-act-focus {
      padding: 6px 9px;
      color: #475569;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-act-focus {
      display: none;
    }

    .hh-sqb-hints {
      margin-top: 10px;
      background: #f0f9ff;
      border: 1.5px solid #bae6fd;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: calc(0.95rem * var(--sqb-zoom, 1));
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-hints {
      margin-top: 16px;
      padding: 14px 18px;
      font-size: calc(1.12rem * var(--sqb-zoom, 1));
    }
    .hh-sqb-hints-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 8px;
    }
    .hh-sqb-chip {
      background: #ffffff;
      color: #0369a1;
      border: 1px solid #7dd3fc;
      border-radius: 999px;
      padding: 3px 10px;
      font-size: 0.9em;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .hh-sqb-starters {
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
      color: #0c4a6e;
      background: #e0f2fe;
      border-radius: 6px;
      padding: 6px 10px;
      font-weight: 600;
    }
    .hh-sqb-starter-lbl {
      font-size: 0.78em;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #075985;
      white-space: nowrap;
    }
    .hh-sqb-starter-item {
      font-style: italic;
      font-weight: 700;
    }

    .hh-sqb-answers {
      margin-top: 10px;
      background: #ecfdf5;
      border: 1.5px solid #6ee7b7;
      border-radius: 8px;
      padding: 11px 15px;
      font-size: calc(0.96rem * var(--sqb-zoom, 1));
      color: #064e3b;
    }
    dialog.hh-sq-board-dialog[data-view="focus"] .hh-sqb-answers {
      margin-top: 16px;
      padding: 16px 20px;
      font-size: calc(1.12rem * var(--sqb-zoom, 1));
    }
    .hh-sqb-ans-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .hh-sqb-ans-list li {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      line-height: 1.4;
      font-weight: 600;
    }
    .hh-sqb-ans-num {
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: #059669;
      color: #ffffff;
      font-size: 0.76em;
      font-weight: 900;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .hh-sqb-ans-footer {
      margin-top: 9px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .hh-sqb-watchout {
      background: #fffbeb;
      color: #92400e;
      border: 1px solid #fcd34d;
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 0.88em;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      flex: 1;
    }
    .hh-sqb-stretch-btn {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      border: 1.5px solid #059669;
      background: #ffffff;
      color: #059669;
      font-weight: 900;
      font-size: 1rem;
      line-height: 1;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .hh-sqb-stretch-btn.is-open {
      background: #059669;
      color: #ffffff;
    }
    .hh-sqb-stretch-panel {
      margin-top: 8px;
      padding: 8px 12px;
      background: #ffffff;
      border: 1px dashed #6ee7b7;
      border-radius: 6px;
      font-size: 0.9em;
    }
    .hh-sqb-stretch-heading {
      font-size: 0.75em;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #047857;
      margin-bottom: 4px;
    }
    .hh-sqb-stretch-panel ul {
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
  `;
  document.head.appendChild(style);
}

export async function openStageQuestionsBoard(opts = {}) {
  if (typeof document === 'undefined') return;
  const scopeRoot = document.getElementById('lesson-content-area') || document;
  const bars = Array.from(scopeRoot.querySelectorAll('.hh-stage-question-bar'));
  if (bars.length === 0) return;

  ensureStageQuestionsBoardStyles();

  const meta = Object.assign(
    {},
    (typeof window !== 'undefined' && window.__HH_ACTIVE_STAGE_BOARD_META__) || {},
    opts,
  );
  const unitId = meta.unitId || bars[0].getAttribute('data-unit-id') || '';
  const boardLessonIndex =
    Number(meta.lessonIndex ?? bars[0].getAttribute('data-lesson-index') ?? 0) || 0;
  const bank = await fetchUnitStageAnswers(unitId);

  const items = bars.map((barEl, idx) => {
    const stageNum = Number(barEl.getAttribute('data-stage-num')) || idx + 1;
    const questionText = stripTags(barEl.getAttribute('data-stage-question') || '');
    const fallbackAnswer = stripTags(barEl.getAttribute('data-fallback-answer') || '');
    const lessonId = barEl.getAttribute('data-lesson-id') || meta.lessonId || '';
    const lessonIndex = Number(barEl.getAttribute('data-lesson-index') ?? meta.lessonIndex ?? 0) || 0;
    const isKs2 = barEl.getAttribute('data-is-ks2') === '1';

    const cardRoot = barEl.closest('.standard-narrative-container');
    const titleEl = cardRoot?.querySelector('.stage-banner-title');
    const rawStageTitle = stripTags(
      titleEl?.getAttribute('data-stage-title') || titleEl?.textContent || '',
    );
    const stageTitle =
      rawStageTitle && rawStageTitle.toLowerCase() !== questionText.toLowerCase()
        ? rawStageTitle
        : '';
    const dateBadgeEl = cardRoot?.querySelector('.stage-date-badge, .stage-theme-badge');
    const dateLabel = stripTags(dateBadgeEl?.textContent || '');

    const entry = resolveStageEntry(bank, { lessonId, lessonIndex, stageNum });
    const hints = extractRealHints(entry);
    const starters = hints.length > 0 ? extractStarters(questionText, hints, isKs2) : [];
    const passageItems = Array.isArray(entry?.passage)
      ? entry.passage.filter((p) => stripTags(p?.bullet))
      : [];
    const contextItems = Array.isArray(entry?.context)
      ? entry.context.filter((c) => stripTags(c?.bullet))
      : [];
    const hasWatchOut = isRealWatchOut(entry?.watch_out);
    const watchOutText = hasWatchOut ? stripTags(entry.watch_out) : '';
    const hasAnswers = passageItems.length > 0 || Boolean(fallbackAnswer);

    return {
      stageNum,
      questionText,
      stageTitle,
      dateLabel,
      hints,
      starters,
      passageItems,
      fallbackAnswer,
      contextItems,
      watchOutText,
      hasAnswers,
    };
  });

  const existing = document.getElementById('hh-sq-board-dialog');
  if (existing) {
    try {
      existing.close();
    } catch {}
    existing.remove();
  }

  const lessonTitle = stripTags(meta.lessonTitle || 'Stage Questions');
  const enquiryQuestion = stripTags(meta.enquiryQuestion || '');
  const textbookLocator =
    meta.textbookLocator ||
    (unitId && typeof window !== 'undefined' && typeof window.getLessonTextbookLocator === 'function'
      ? window.getLessonTextbookLocator(unitId, boardLessonIndex)
      : null);
  const textbookPill = normalizeTextbookPillLabel(
    meta.textbookLabel || textbookLocator?.fullLabel || '',
  );
  const exerciseBookOn = Boolean(meta.exerciseBookOn);
  const count = items.length;

  const dialog = document.createElement('dialog');
  dialog.id = 'hh-sq-board-dialog';
  dialog.className = 'hh-sq-board-dialog no-print';
  dialog.setAttribute('aria-labelledby', 'hh-sq-board-heading');
  dialog.setAttribute('data-view', 'all');
  dialog.style.setProperty('--sqb-zoom', '1');

  const cardsHtml = items
    .map((it, idx) => {
      const hasHints = it.hints.length > 0;
      const hintsDrawerHtml = hasHints
        ? `<div class="hh-sqb-hints" data-sqb-hints-panel="${idx}" hidden>
            <div class="hh-sqb-hints-chips">
              ${it.hints.map((h) => `<span class="hh-sqb-chip"><i class="fa-solid fa-compass" aria-hidden="true"></i> ${escHtml(h)}</span>`).join('')}
            </div>
            ${
              it.starters.length
                ? `<div class="hh-sqb-starters">
                    <span class="hh-sqb-starter-lbl"><i class="fa-solid fa-pen-nib" aria-hidden="true"></i> Start with:</span>
                    ${it.starters.map((st) => `<span class="hh-sqb-starter-item">&ldquo;${escHtml(st)} &hellip;&rdquo;</span>`).join('<span aria-hidden="true"> &middot; </span>')}
                  </div>`
                : ''
            }
          </div>`
        : '';

      const ansBulletsHtml = it.passageItems.length
        ? it.passageItems
            .map(
              (p, bIdx) =>
                `<li><span class="hh-sqb-ans-num">${bIdx + 1}</span><span>${formatCausalBulletHTML(p.bullet)}</span></li>`,
            )
            .join('')
        : it.fallbackAnswer
          ? `<li><span class="hh-sqb-ans-num">1</span><span>${formatCausalBulletHTML(it.fallbackAnswer)}</span></li>`
          : '';

      const stretchPanelHtml = it.contextItems.length
        ? `<div class="hh-sqb-stretch-panel" hidden>
            <div class="hh-sqb-stretch-heading">Go further (wider context)</div>
            <ul>${it.contextItems.map((c) => `<li>${formatCausalBulletHTML(c.bullet)}</li>`).join('')}</ul>
          </div>`
        : '';

      const stretchBtnHtml = it.contextItems.length
        ? `<button type="button" class="hh-sqb-stretch-btn" data-sqb-stretch="${idx}" aria-expanded="false" title="Go further: wider historical context" aria-label="Go further: wider historical context">+</button>`
        : '';

      const answersDrawerHtml = it.hasAnswers
        ? `<div class="hh-sqb-answers" data-sqb-answers-panel="${idx}" hidden>
            <ul class="hh-sqb-ans-list">${ansBulletsHtml}</ul>
            ${stretchPanelHtml}
            ${
              it.watchOutText || stretchBtnHtml
                ? `<div class="hh-sqb-ans-footer">
                    ${
                      it.watchOutText
                        ? `<div class="hh-sqb-watchout"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i><span><strong>Watch out:</strong> ${escHtml(it.watchOutText)}</span></div>`
                        : '<span></span>'
                    }
                    ${stretchBtnHtml}
                  </div>`
                : ''
            }
          </div>`
        : '';

      return `
        <article class="hh-sqb-card${idx === 0 ? ' is-focus-active' : ''}" data-sqb-card="${idx}">
          <div class="hh-sqb-row">
            <div class="hh-sqb-num" aria-hidden="true">${it.stageNum}</div>
            <div class="hh-sqb-main${hasHints ? ' has-hints-click' : ''}" data-sqb-main="${idx}">
              <div class="hh-sqb-kicker">
                <span class="hh-sqb-stage-tag">Stage ${it.stageNum}</span>
                ${it.dateLabel ? `<span class="hh-sqb-date-tag">${escHtml(it.dateLabel)}</span>` : ''}
                ${it.stageTitle ? `<span class="hh-sqb-stage-title">&middot; ${escHtml(it.stageTitle)}</span>` : ''}
              </div>
              <div class="hh-sqb-q">${escHtml(it.questionText)}</div>
            </div>
            <div class="hh-sqb-card-actions">
              ${
                hasHints
                  ? `<button type="button" class="hh-sqb-act-btn hh-sqb-act-hints" data-sqb-hints-btn="${idx}" aria-expanded="false">
                      <i class="fa-regular fa-lightbulb" aria-hidden="true"></i><span>Hints</span>
                    </button>`
                  : ''
              }
              ${
                it.hasAnswers
                  ? `<button type="button" class="hh-sqb-act-btn hh-sqb-act-answers" data-sqb-answers-btn="${idx}" aria-expanded="false">
                      <i class="fa-solid fa-check-double" aria-hidden="true"></i><span>Answers</span>
                    </button>`
                  : ''
              }
              <button type="button" class="hh-sqb-act-btn hh-sqb-act-focus" data-sqb-focus-btn="${idx}" title="Spotlight Stage ${it.stageNum}" aria-label="Spotlight Stage ${it.stageNum}">
                <i class="fa-solid fa-expand" aria-hidden="true"></i>
              </button>
            </div>
          </div>
          ${hintsDrawerHtml}
          ${answersDrawerHtml}
        </article>`;
    })
    .join('');

  const focusPillsHtml = items
    .map(
      (it, idx) =>
        `<button type="button" class="hh-sqb-step-pill${idx === 0 ? ' is-active' : ''}" data-sqb-step="${idx}">Stage ${it.stageNum}</button>`,
    )
    .join('');

  const anyHints = items.some((it) => it.hints.length > 0);
  const anyAnswers = items.some((it) => it.hasAnswers);

  dialog.innerHTML = `
    <div class="hh-sqb-topbar">
      <div class="hh-sqb-title-wrap">
        <span class="hh-sqb-badge">${count} Stage Questions</span>
        <h1 id="hh-sq-board-heading" class="hh-sqb-title">${escHtml(lessonTitle)}</h1>
      </div>
      <div class="hh-sqb-controls">
        <div class="hh-sqb-seg" role="group" aria-label="Board view mode">
          <button type="button" class="hh-sqb-seg-btn is-active" data-sqb-mode="all">All ${count}</button>
          <button type="button" class="hh-sqb-seg-btn" data-sqb-mode="focus">Focus 1</button>
        </div>
        ${
          anyHints
            ? `<button type="button" class="hh-sqb-btn" data-sqb-all-hints="1"><i class="fa-regular fa-lightbulb" aria-hidden="true"></i><span>All Hints</span></button>`
            : ''
        }
        ${
          anyAnswers
            ? `<button type="button" class="hh-sqb-btn" data-sqb-all-answers="1"><i class="fa-solid fa-check-double" aria-hidden="true"></i><span>All Answers</span></button>`
            : ''
        }
        <div class="hh-sqb-group" aria-label="Countdown timer">
          <button type="button" class="hh-sqb-btn" data-sqb-timer-adj="-60" title="Subtract 1 minute" aria-label="Subtract 1 minute">&minus;</button>
          <span class="hh-sqb-timer" data-sqb-timer-display>15:00</span>
          <button type="button" class="hh-sqb-btn hh-sqb-btn--primary" data-sqb-timer-toggle>Start</button>
          <button type="button" class="hh-sqb-btn" data-sqb-timer-adj="60" title="Add 1 minute" aria-label="Add 1 minute">+</button>
          <button type="button" class="hh-sqb-btn" data-sqb-timer-reset title="Reset timer to 15:00" aria-label="Reset timer to 15 minutes"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i></button>
        </div>
        <div class="hh-sqb-group" aria-label="Text size">
          <button type="button" class="hh-sqb-btn" data-sqb-zoom-adj="-0.1" title="Decrease text size">A&minus;</button>
          <button type="button" class="hh-sqb-btn" data-sqb-zoom-adj="0.1" title="Increase text size">A+</button>
        </div>
        <button type="button" class="hh-sqb-btn hh-sqb-btn--exit" data-sqb-close="1" autofocus title="Close board (Esc)">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i><span>Exit</span>
        </button>
      </div>
    </div>
    ${
      enquiryQuestion || textbookPill || exerciseBookOn
        ? `<div class="hh-sqb-subbar">
            ${
              enquiryQuestion
                ? `<div class="hh-sqb-enquiry"><span class="hh-sqb-enq-badge">Key Enquiry</span><span>&ldquo;${escHtml(enquiryQuestion)}&rdquo;</span></div>`
                : '<span></span>'
            }
            <div class="hh-sqb-desk-pills">
              ${
                textbookPill
                  ? textbookLocator
                    ? `<button type="button" class="hh-sqb-pill-tb" data-sqb-open-textbook="1" title="Click to preview ${escHtml(textbookLocator.fullLabel || textbookPill)} on screen (timer stays running)"><i class="fa-solid fa-book-open" aria-hidden="true"></i><span>${escHtml(textbookPill)}</span></button>`
                    : `<span class="hh-sqb-pill-tb"><i class="fa-solid fa-book-open" aria-hidden="true"></i><span>${escHtml(textbookPill)}</span></span>`
                  : ''
              }
              ${
                exerciseBookOn
                  ? `<span class="hh-sqb-pill-ex"><i class="fa-solid fa-pen-to-square" aria-hidden="true"></i><span>Write full sentences in your exercise book</span></span>`
                  : ''
              }
            </div>
          </div>`
        : ''
    }
    <div class="hh-sqb-stage">
      <div class="hh-sqb-list">
        <div class="hh-sqb-focus-nav">
          <button type="button" class="hh-sqb-nav-btn" data-sqb-prev="1"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i><span>Previous</span></button>
          <div class="hh-sqb-focus-pills">${focusPillsHtml}</div>
          <button type="button" class="hh-sqb-nav-btn" data-sqb-next="1"><span>Next</span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
        </div>
        ${cardsHtml}
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  dialog.showModal();
  if (typeof window !== 'undefined' && typeof window.mountTeachFlowBar === 'function') {
    window.mountTeachFlowBar(dialog, 'questions');
  }

  let currentView = 'all';
  let focusIdx = 0;
  let zoom = 1.0;
  const DEFAULT_SECONDS = 15 * 60;
  let remainingSeconds = DEFAULT_SECONDS;
  let timerId = null;

  const timerDisplay = dialog.querySelector('[data-sqb-timer-display]');
  const timerToggleBtn = dialog.querySelector('[data-sqb-timer-toggle]');
  const allHintsBtn = dialog.querySelector('[data-sqb-all-hints]');
  const allAnswersBtn = dialog.querySelector('[data-sqb-all-answers]');
  const prevBtn = dialog.querySelector('[data-sqb-prev]');
  const nextBtn = dialog.querySelector('[data-sqb-next]');

  const syncTimerUI = () => {
    if (!timerDisplay) return;
    timerDisplay.textContent = formatTimerMMSS(remainingSeconds);
    timerDisplay.classList.toggle('is-warning', remainingSeconds > 0 && remainingSeconds < 60);
    timerDisplay.classList.toggle('is-done', remainingSeconds === 0);
  };

  const stopTimer = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    if (timerToggleBtn) timerToggleBtn.textContent = 'Start';
  };

  const syncGlobalRevealButtons = () => {
    if (allHintsBtn) {
      const hintPanels = Array.from(dialog.querySelectorAll('[data-sqb-hints-panel]'));
      const allOpen = hintPanels.length > 0 && hintPanels.every((p) => !p.hidden);
      allHintsBtn.classList.toggle('is-active-hints', allOpen);
      const lbl = allHintsBtn.querySelector('span');
      if (lbl) lbl.textContent = allOpen ? 'Hide Hints' : 'All Hints';
    }
    if (allAnswersBtn) {
      const ansPanels = Array.from(dialog.querySelectorAll('[data-sqb-answers-panel]'));
      const allOpen = ansPanels.length > 0 && ansPanels.every((p) => !p.hidden);
      allAnswersBtn.classList.toggle('is-active-answers', allOpen);
      const lbl = allAnswersBtn.querySelector('span');
      if (lbl) lbl.textContent = allOpen ? 'Hide Answers' : 'All Answers';
    }
  };

  const setCardDrawer = (idx, kind, open) => {
    const panel = dialog.querySelector(`[data-sqb-${kind}-panel="${idx}"]`);
    const btn = dialog.querySelector(`[data-sqb-${kind}-btn="${idx}"]`);
    if (panel) panel.hidden = !open;
    if (btn) {
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    syncGlobalRevealButtons();
  };

  const setFocusIndex = (nextIdx) => {
    focusIdx = Math.max(0, Math.min(count - 1, nextIdx));
    dialog.querySelectorAll('[data-sqb-card]').forEach((card) => {
      card.classList.toggle('is-focus-active', Number(card.getAttribute('data-sqb-card')) === focusIdx);
    });
    dialog.querySelectorAll('[data-sqb-step]').forEach((pill) => {
      pill.classList.toggle('is-active', Number(pill.getAttribute('data-sqb-step')) === focusIdx);
    });
    if (prevBtn) prevBtn.disabled = focusIdx <= 0;
    if (nextBtn) nextBtn.disabled = focusIdx >= count - 1;
  };

  const setViewMode = (mode, targetIdx = focusIdx) => {
    currentView = mode === 'focus' ? 'focus' : 'all';
    dialog.setAttribute('data-view', currentView);
    dialog.querySelectorAll('[data-sqb-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-sqb-mode') === currentView);
    });
    if (currentView === 'focus') {
      setFocusIndex(targetIdx);
      const stageEl = dialog.querySelector('.hh-sqb-stage');
      if (stageEl) stageEl.scrollTop = 0;
    }
  };

  setFocusIndex(0);
  syncTimerUI();

  dialog.querySelectorAll('[data-sqb-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setViewMode(btn.getAttribute('data-sqb-mode')));
  });

  dialog.querySelectorAll('[data-sqb-hints-btn]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = btn.getAttribute('data-sqb-hints-btn');
      const panel = dialog.querySelector(`[data-sqb-hints-panel="${idx}"]`);
      if (panel) setCardDrawer(idx, 'hints', panel.hidden);
    });
  });

  dialog.querySelectorAll('[data-sqb-answers-btn]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = btn.getAttribute('data-sqb-answers-btn');
      const panel = dialog.querySelector(`[data-sqb-answers-panel="${idx}"]`);
      if (panel) setCardDrawer(idx, 'answers', panel.hidden);
    });
  });

  dialog.querySelectorAll('[data-sqb-main].has-hints-click').forEach((mainEl) => {
    mainEl.addEventListener('click', () => {
      if (typeof window !== 'undefined' && window.getSelection && window.getSelection().toString().trim()) {
        return;
      }
      const idx = mainEl.getAttribute('data-sqb-main');
      const panel = dialog.querySelector(`[data-sqb-hints-panel="${idx}"]`);
      if (panel) setCardDrawer(idx, 'hints', panel.hidden);
    });
  });

  dialog.querySelectorAll('[data-sqb-focus-btn]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setViewMode('focus', Number(btn.getAttribute('data-sqb-focus-btn')) || 0);
    });
  });

  dialog.querySelectorAll('[data-sqb-step]').forEach((pill) => {
    pill.addEventListener('click', () => setFocusIndex(Number(pill.getAttribute('data-sqb-step')) || 0));
  });

  prevBtn?.addEventListener('click', () => setFocusIndex(focusIdx - 1));
  nextBtn?.addEventListener('click', () => setFocusIndex(focusIdx + 1));

  dialog.querySelectorAll('[data-sqb-stretch]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = btn.closest('.hh-sqb-answers')?.querySelector('.hh-sqb-stretch-panel');
      if (!panel) return;
      const open = panel.hidden;
      panel.hidden = !open;
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = open ? '&minus;' : '+';
    });
  });

  allHintsBtn?.addEventListener('click', () => {
    const panels = Array.from(dialog.querySelectorAll('[data-sqb-hints-panel]'));
    const shouldOpen = panels.some((p) => p.hidden);
    panels.forEach((p) => {
      setCardDrawer(p.getAttribute('data-sqb-hints-panel'), 'hints', shouldOpen);
    });
  });

  allAnswersBtn?.addEventListener('click', () => {
    const panels = Array.from(dialog.querySelectorAll('[data-sqb-answers-panel]'));
    const shouldOpen = panels.some((p) => p.hidden);
    panels.forEach((p) => {
      setCardDrawer(p.getAttribute('data-sqb-answers-panel'), 'answers', shouldOpen);
    });
  });

  dialog.querySelectorAll('[data-sqb-timer-adj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-sqb-timer-adj')) || 0;
      remainingSeconds = Math.max(60, remainingSeconds + delta);
      syncTimerUI();
    });
  });

  timerToggleBtn?.addEventListener('click', () => {
    if (timerId !== null) {
      stopTimer();
      return;
    }
    if (remainingSeconds <= 0) remainingSeconds = DEFAULT_SECONDS;
    timerToggleBtn.textContent = 'Pause';
    timerId = setInterval(() => {
      remainingSeconds = Math.max(0, remainingSeconds - 1);
      syncTimerUI();
      if (remainingSeconds === 0) stopTimer();
    }, 1000);
  });

  dialog.querySelector('[data-sqb-timer-reset]')?.addEventListener('click', () => {
    stopTimer();
    remainingSeconds = DEFAULT_SECONDS;
    syncTimerUI();
  });

  dialog.querySelectorAll('[data-sqb-zoom-adj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-sqb-zoom-adj')) || 0;
      zoom = Math.max(0.85, Math.min(1.45, Math.round((zoom + delta) * 10) / 10));
      dialog.style.setProperty('--sqb-zoom', String(zoom));
    });
  });

  dialog.querySelector('[data-sqb-open-textbook]')?.addEventListener('click', async () => {
    if (!textbookLocator) return;
    const overlayPayload = {
      unitId: textbookLocator.unitId,
      ktId: textbookLocator.ktId,
      spreadIndex: textbookLocator.spreadIndex,
      page: textbookLocator.page,
      backLabel: 'Back to 5 Questions',
    };
    if (typeof window !== 'undefined' && typeof window.openDigitalTextbookOverlay === 'function') {
      window.openDigitalTextbookOverlay(overlayPayload);
      return;
    }
    try {
      const mod = await import('../digital_textbook_reader.js');
      if (typeof mod.openDigitalTextbookOverlay === 'function') {
        mod.openDigitalTextbookOverlay(overlayPayload);
      }
    } catch (err) {
      console.warn('[StageQuestionsBoard] Could not open textbook overlay:', err);
    }
  });

  dialog.querySelector('[data-sqb-close]')?.addEventListener('click', () => dialog.close());

  const onArrowKey = (e) => {
    if (document.getElementById('hh-textbook-overlay-dialog')?.open) return;
    if (currentView !== 'focus') return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') {
      setFocusIndex(focusIdx - 1);
    } else if (e.key === 'ArrowRight') {
      setFocusIndex(focusIdx + 1);
    }
  };
  document.addEventListener('keydown', onArrowKey);

  dialog.addEventListener('close', () => {
    stopTimer();
    document.removeEventListener('keydown', onArrowKey);
    dialog.returnValue = '';
    dialog.remove();
  });
}

if (typeof window !== 'undefined') {
  window.openStageQuestionsBoard = openStageQuestionsBoard;
}
