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

import { buildQuestionGroundedStarters } from './writing_workspace.js';

const stageAnswersCache = {};
const stageAnswersInflight = {};

const GENERIC_HINT_RX = /^(?:Key point \d+|Key outcome)$/i;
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
  const grounded = buildQuestionGroundedStarters(questionText, hints, isKs2);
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

  // Hide Hints trigger cleanly if this stage only had generic "Key point N" fallbacks
  if (hintsBtn) {
    hintsBtn.hidden = hints.length === 0;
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
      hintsPanel.innerHTML = '';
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

  const resolvedUnitId = unitId || bars[0].getAttribute('data-unit-id') || '';
  const bank = await fetchUnitStageAnswers(resolvedUnitId);

  bars.forEach((barEl) => {
    if (barEl.dataset.sqWired === '1') return;
    barEl.dataset.sqWired = '1';

    const stageNum = Number(barEl.getAttribute('data-stage-num')) || 1;
    const lId = barEl.getAttribute('data-lesson-id') || lessonId;
    const lIdx = Number(barEl.getAttribute('data-lesson-index') ?? lessonIndex) || 0;
    const proseFp = barEl.getAttribute('data-prose-fp') || '';

    const entry = resolveStageEntry(bank, { lessonId: lId, lessonIndex: lIdx, stageNum, proseFp });
    populateBarFromEntry(barEl, entry);

    const barRow = barEl.querySelector('.hh-sq-bar-row');
    const hintsBtn = barEl.querySelector('[data-sq-toggle="hints"]');
    const answersBtn = barEl.querySelector('[data-sq-toggle="answers"]');
    const hintsPanel = barEl.querySelector('.hh-sq-hints-panel');
    const answersPanel = barEl.querySelector('.hh-sq-answers-panel');

    const toggleMode = (mode) => {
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
