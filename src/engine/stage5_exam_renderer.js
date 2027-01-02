/**
 * src/engine/stage5_exam_renderer.js
 *
 * Unified Stage-5 Written & GCSE Exam Practice Component (Edexcel 1HI0, AQA 8145, OCR J198, & KS3).
 *
 * UX & Accessibility Architecture:
 *  - Calm neutral museum-grade cards (`#ffffff` surface, `#cbd5e1` border, subtle board accent)
 *    replacing loud green/blue rainbow row fills.
 *  - Clean 2-line `<summary>` hierarchy: left chevron + compact tariff/origin metadata row on top,
 *    100%-width untruncated verbatim question stem below (zero headings or buttons inside `<summary>`).
 *  - Flat, consistent opened interior across all 28 GCSE units (zero `<details>`-inside-`<details>`):
 *      1. Stimulus Zone (Sources, Interpretations, OCR Passage A, Stimulus Bullets, or Follow-Up Sheet)
 *      2. Single horizontal Action Toolbar (Plan & Word Bank, compact timer, icon-only Projector, Model Answer)
 *      3. On-demand flat panel slot beneath the toolbar (including 3-tier Mark Scheme tabs, AQA mark_scheme notes,
 *         OCR Green Direct-Quote highlighting, and AO1/AO2/AO3 breakdown toggle; Live Reductive-Trap Detector
 *         runs in `writing_workspace.js`).
 *  - Core Workbook/Lesson questions shown immediately; Extra Unseen Mock Bank questions tucked cleanly
 *    under a lightweight "Extra Unseen Exam Practice (+N)" toggle divider.
 */

import { getAssetUrl, hydrateDeferredLessonImages } from './assets.js';
import { getWorkbookTaskAnchorSync as getWorkbookTaskAnchor } from '../data/unit_runtime_loader.js';
import { isExerciseBookMode } from './school_config.js';
import { isStaffModeActive } from '../data/staff_access.js';
import { renderKs3ThinkingLabWorkspaceHTML } from './ks3_thinking_lab_preview.js';
import {
  ensureUnitMockBank,
  isUnitMockBankLoaded,
  unitHasMockBank,
} from './mock_exam_bank_data.js';
import {
  registerUnifiedExamQuestion,
  renderInlineTaskTimerBarHTML,
  renderLevel2ExaminerCapCalloutHTML,
} from './lesson_exam_practice_panel.js';
import { highlightGreenQuotesHtml } from '../ocr_prescribed_sources_vault.js';
import {
  buildFollowUpExamLayoutHTML,
  cleanStemForStripSummary,
  escStimAttr,
  formatBold as defaultFormatBold,
  getWbThinStripStylesHTML,
  isVocabTermPresentInStimulus,
  renderSpeakableVocabChipHTML,
} from './lesson_renderer_helpers.js';
import { normalizeLessonExamPractice } from './exam_practice_adapter.js';
import {
  getStage5BoardConfig,
  resolveBoardStructureGuide,
} from './stage5_board_configs.js';
import { resolveStage5QuestionStimulus } from './stage5_stimulus_resolver.js';
import { formatExamCopyForViewer } from '../utils/pupil_exam_copy.js';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatModelProseHtml(rawText, boardConfig, goldenQuotes, formatBoldFn) {
  const raw = String(rawText || '').trim();
  if (!raw) return '';
  const hasBlockHtml = /<(?:p|div|ul|ol|mark)\b/i.test(raw);
  if (boardConfig?.features?.greenQuoteHighlight) {
    if (hasBlockHtml) {
      return highlightGreenQuotesHtml(raw, goldenQuotes);
    }
    const bolded = formatBoldFn(escHtml(raw)).replace(/\n\s*\n/g, '</p><p>').replace(/\n/g, '<br>');
    return `<p>${highlightGreenQuotesHtml(bolded, goldenQuotes)}</p>`;
  }
  return formatBoldFn(raw).replace(/\n\s*\n/g, '<br><br>').replace(/\n/g, '<br>');
}

function extractFirstWorkbookPage(label) {
  const m = String(label || '').match(/\b(?:Pages?|P{1,2}\.)\s*(\d+)/i);
  return m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER;
}

export function ensureStage5WindowControllers() {
  if (typeof window === 'undefined' || window.__hhStage5ControllersReady) return;
  window.__hhStage5ControllersReady = true;

  window.hhToggleStage5ExtraMocks = async function (btn) {
    if (!btn || btn.dataset.loading === '1') return;
    const wrap = btn.closest('.hh-s5-extra-section');
    const stack = wrap ? wrap.querySelector('.hh-s5-extra-stack') : null;
    if (!stack) return;
    const hintEl = btn.querySelector('.hh-s5-extra-toggle-hint');
    const willOpen = stack.hasAttribute('hidden');
    if (willOpen) {
      const lazyKey = btn.getAttribute('data-lazy-extra-key');
      if (lazyKey && stack.getAttribute('data-lazy-hydrated') !== '1') {
        const ctxObj = window.__hhStage5LazyExtraCtx && window.__hhStage5LazyExtraCtx[lazyKey];
        if (ctxObj) {
          btn.dataset.loading = '1';
          if (hintEl) hintEl.textContent = 'Loading unseen practice…';
          try {
            await ensureUnitMockBank(ctxObj.unitId);
            const hydratedEp = normalizeLessonExamPractice(ctxObj.lesson, ctxObj.unitId, {
              unitData: ctxObj.activeUnit,
              lessonIndex: ctxObj.currentIndex,
              includeExtraMocks: true,
              dedupeCanonicalStems: true,
            });
            const mocks = hydratedEp.extraMocks || [];
            if (mocks.length > 0) {
              stack.innerHTML = mocks
                .map((mq, mIdx) =>
                  renderSingleQuestionStrip({
                    q: mq,
                    qIdx: ctxObj.coreCount + mIdx,
                    unitId: ctxObj.unitId,
                    lesson: ctxObj.lesson,
                    normalizedEp: hydratedEp,
                    boardConfig: ctxObj.boardConfig,
                    isGCSE: ctxObj.isGCSE,
                    isKs3: ctxObj.isKs3,
                    formatBoldFn: ctxObj.formatBold,
                  }),
                )
                .join('');
              const labelSpan = btn.querySelector('.hh-s5-extra-toggle-label');
              if (labelSpan) {
                labelSpan.textContent = `Extra Unseen Exam Practice (${mocks.length} Unseen Mock ${mocks.length === 1 ? 'Question' : 'Questions'})`;
              }
            } else {
              stack.innerHTML =
                '<p style="margin:8px 0 4px;padding:10px 14px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;color:#475569;font-size:0.86rem;">All practice questions for this lesson are already shown above.</p>';
            }
            stack.setAttribute('data-lazy-hydrated', '1');
            hydrateDeferredLessonImages(stack);
            if (document.body?.classList?.contains('hh-laptop-mode-active')) {
              import('./laptop_mode.js')
                .then((m) => {
                  if (typeof m.initLaptopModeForLesson === 'function') {
                    m.initLaptopModeForLesson({
                      container: document.getElementById('content-area') || document,
                      unitData: ctxObj.activeUnit,
                      unitId: ctxObj.unitId,
                      lesson: ctxObj.lesson,
                      lessonIndex: Number(ctxObj.currentIndex || 0),
                    });
                  }
                })
                .catch(() => {});
            }
          } catch (err) {
            console.warn('[Stage5] Failed to lazy-load unseen mocks:', err);
            if (hintEl) hintEl.textContent = 'Show unseen practice';
            delete btn.dataset.loading;
            return;
          } finally {
            delete btn.dataset.loading;
          }
        }
      }
      stack.removeAttribute('hidden');
      hydrateDeferredLessonImages(stack);
      btn.setAttribute('aria-expanded', 'true');
      if (hintEl) hintEl.textContent = 'Hide unseen practice';
    } else {
      stack.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
      if (hintEl) hintEl.textContent = 'Show unseen practice';
    }
  };

  // AO colour breakdown toggle for OCR Ancient History (J198)
  window.ocrToggleAoBreakdown = function (btnEl) {
    const st =
      (btnEl && btnEl.closest && btnEl.closest('.wb-unified-station')) ||
      document.querySelector('.wb-unified-station.hh-s5-is-ocr') ||
      document.getElementById('ocr-exam-practice-station');
    if (!st) return;
    const on = st.classList.toggle('ocr-ao-mode-active');
    const btn =
      (btnEl && btnEl.id === 'ocr-toggle-ao-colours-btn' ? btnEl : null) ||
      st.querySelector('#ocr-toggle-ao-colours-btn') ||
      document.getElementById('ocr-toggle-ao-colours-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      const staffAo = isStaffModeActive();
      btn.innerHTML = on
        ? `<i class="fa-solid fa-eye-slash" aria-hidden="true"></i> <span>${staffAo ? 'Hide AO Breakdown' : 'Hide Colour Key'}</span>`
        : `<i class="fa-solid fa-palette" aria-hidden="true"></i> <span>${staffAo ? 'AO1/AO2/AO3 Key' : 'Colour-Code Parts'}</span>`;
    }
  };

  // Keep Expand All button aria-expanded synced & auto-unhide extra stack if a strip inside it opens
  if (typeof document !== 'undefined') {
    document.addEventListener(
      'toggle',
      (ev) => {
        const det = ev.target;
        if (!det || !det.matches || !det.matches('details.wb-question-strip')) return;
        if (det.open) {
          const extraStack = det.closest('.hh-s5-extra-stack');
          if (extraStack && extraStack.hasAttribute('hidden')) {
            extraStack.removeAttribute('hidden');
            const toggleBtn = extraStack
              .closest('.hh-s5-extra-section')
              ?.querySelector('.hh-s5-extra-toggle');
            if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
          }
        }
        const station = det.closest('.wb-unified-station');
        if (!station) return;
        const expandBtn = station.querySelector('[data-s5-expand-all]');
        if (!expandBtn) return;
        const visibleStrips = Array.from(
          station.querySelectorAll('details.wb-question-strip'),
        ).filter((s) => !s.closest('[hidden]'));
        const allOpen = visibleStrips.length > 0 && visibleStrips.every((s) => s.open);
        expandBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
        expandBtn.innerHTML = allOpen
          ? '<i class="fa-solid fa-compress" aria-hidden="true"></i> Collapse All'
          : '<i class="fa-solid fa-expand" aria-hidden="true"></i> Expand All';
      },
      { capture: true },
    );
  }
}

function buildStage5WordBankBody(q, lesson, embeddedStim, isKs3) {
  const sc = q.scaffolding || {};
  const explicitBank =
    Array.isArray(sc.vocab_bank) && sc.vocab_bank.length > 0
      ? sc.vocab_bank
      : Array.isArray(sc.word_bank) && sc.word_bank.length > 0
        ? sc.word_bank
        : [];

  const fallbackLessonVocab = Array.isArray(lesson?.vocab)
    ? lesson.vocab
        .map((v) => (typeof v === 'object' ? v?.term : v))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const resolvedVocabBank = explicitBank.length > 0 ? explicitBank : fallbackLessonVocab;
  if (resolvedVocabBank.length === 0) {
    return '';
  }

  const hasStimulusForVocab = Boolean(embeddedStim && embeddedStim.html);
  const heading = isKs3 ? 'Core Vocabulary Bank' : 'Specification Word Bank';

  if (hasStimulusForVocab) {
    const classified = resolvedVocabBank.map((term) => ({
      term,
      inSource: isVocabTermPresentInStimulus(term, embeddedStim.html),
    }));
    const ownTerms = classified.filter((x) => !x.inSource);
    const srcTerms = classified.filter((x) => x.inSource);
    const ordered = [...ownTerms, ...srcTerms];
    const hasBoth = ownTerms.length > 0 && srcTerms.length > 0;
    const legendHtml = hasBoth
      ? `<span class="hh-s5-drawer-hint"><span style="color:#0f766e;font-weight:700;">&#9679; Own Knowledge</span> &bull; <span style="color:#1d4ed8;font-weight:700;">&#9679; In Source</span> &bull; Tap to cross off</span>`
      : `<span class="hh-s5-drawer-hint">Tap term to cross off &bull; <i class="fa-solid fa-volume-high" aria-hidden="true"></i> to hear</span>`;
    return `
      <div class="hh-s5-drawer-head">
        <span class="hh-s5-drawer-kicker">${heading}</span>
        ${legendHtml}
      </div>
      <div class="hh-s5-chip-wrap">
        ${ordered
          .map((item) =>
            renderSpeakableVocabChipHTML(item.term, lesson, {
              variant: item.inSource ? 'source' : 'own',
            }),
          )
          .join('')}
      </div>
    `;
  }

  return `
    <div class="hh-s5-drawer-head">
      <span class="hh-s5-drawer-kicker">${heading}</span>
      <span class="hh-s5-drawer-hint">Tap term to cross off &bull; <i class="fa-solid fa-volume-high" aria-hidden="true"></i> to hear</span>
    </div>
    <div class="hh-s5-chip-wrap">
      ${resolvedVocabBank.map((term) => renderSpeakableVocabChipHTML(term, lesson)).join('')}
    </div>
  `;
}

function buildStage5PlanningBody(q, unitId, boardConfig) {
  const sc = q.scaffolding || {};
  const customSteps = Array.isArray(sc.steps) && sc.steps.length > 0 ? sc.steps : null;
  const fallbackGuide = !customSteps ? resolveBoardStructureGuide(q, unitId, boardConfig) : null;

  const cleanGuidance =
    sc.guidance && !/[×+]|\[1m\]/i.test(String(sc.guidance)) ? String(sc.guidance).trim() : '';

  const tipText = String(q.examiner_tip || '').trim();
  const provClue = String(q.provenance_clue || '').trim();

  const stepsHtml = customSteps
    ? `<div class="hh-s5-steps-list">
        ${customSteps
          .map((step, sIdx) => {
            if (typeof step === 'string') {
              return `
            <div class="hh-s5-step-row">
              <span class="hh-s5-step-tag">${sIdx + 1}</span>
              <div class="hh-s5-step-body"><div>${escHtml(step)}</div></div>
            </div>`;
            }
            return `
            <div class="hh-s5-step-row">
              <span class="hh-s5-step-tag">${escHtml(step.letter || '•')}</span>
              <div class="hh-s5-step-body">
                <strong>${escHtml(step.name || '')}</strong>
                <div>${step.prompt || ''}</div>
                ${step.starter ? `<div class="hh-s5-step-starter"><strong>Starter:</strong> “${escHtml(step.starter)}”</div>` : ''}
              </div>
            </div>`;
          })
          .join('')}
      </div>`
    : fallbackGuide
      ? `<div class="hh-s5-guide-block">
          <div class="hh-s5-drawer-kicker" style="margin-bottom:6px;">${escHtml(fallbackGuide.title)}</div>
          <div class="hh-s5-steps-list">
            ${fallbackGuide.steps
              .map(
                (st) => `
                <div class="hh-s5-step-row">
                  <span class="hh-s5-step-tag">${escHtml(!isStaffModeActive() && /^AO[1-4]$/i.test(String(st.tag || '').trim()) ? (String(st.tag).toUpperCase() === 'AO1' ? 'Facts' : String(st.tag).toUpperCase() === 'AO2' ? 'Why' : String(st.tag).toUpperCase() === 'AO3' ? 'Source' : 'View') : st.tag)}</span>
                  <div class="hh-s5-step-body">${escHtml(formatExamCopyForViewer(st.text))}</div>
                </div>`,
              )
              .join('')}
          </div>
          ${fallbackGuide.rule ? `<div class="hh-s5-rule-note"><i class="fa-solid fa-compass" aria-hidden="true"></i> <strong>${isStaffModeActive() ? 'Examiner Rule:' : 'Key Tip:'}</strong> ${escHtml(formatExamCopyForViewer(fallbackGuide.rule))}</div>` : ''}
        </div>`
      : '';

  const startersArr = Array.isArray(sc.sentence_starters)
    ? sc.sentence_starters
    : typeof sc.sentence_starters === 'string' && sc.sentence_starters.trim()
      ? [sc.sentence_starters.trim()]
      : [];
  const startersHtml =
    startersArr.length > 0
      ? `<div class="hh-s5-subblock">
          <div class="hh-s5-subkicker"><i class="fa-solid fa-pen-fancy" aria-hidden="true"></i> Sentence Starters</div>
          <ul class="hh-s5-starter-list">
            ${startersArr.map((st) => `<li><em>“${st}”</em></li>`).join('')}
          </ul>
        </div>`
      : '';

  const connectivesArr = Array.isArray(sc.connectives_bank)
    ? sc.connectives_bank
    : typeof sc.connectives_bank === 'string' && sc.connectives_bank.trim()
      ? sc.connectives_bank.split(/\s*[•|]\s*/).filter(Boolean)
      : [];
  const connectivesHtml =
    connectivesArr.length > 0
      ? `<div class="hh-s5-subblock">
          <div class="hh-s5-chip-wrap">
            <span class="hh-s5-subkicker" style="margin:0;">${escHtml(sc.connectives_label || 'Connectives')}:</span>
            ${connectivesArr
              .map(
                (conn) =>
                  `<span class="wb-interactive-chip hh-s5-conn-chip" data-action="toggle-wb-chip" role="button" tabindex="0" title="Tap to cross off once used">${conn}</span>`,
              )
              .join('')}
          </div>
        </div>`
      : '';

  const redFlagsHtml =
    Array.isArray(sc.red_flags) && sc.red_flags.length > 0
      ? `<div class="hh-s5-alert-box hh-s5-alert-red">
          <strong><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Examiner Watch-Outs:</strong>
          <ul>${sc.red_flags.map((rf) => `<li>${rf}</li>`).join('')}</ul>
        </div>`
      : '';

  const checklistHtml =
    Array.isArray(sc.checklist) && sc.checklist.length > 0
      ? `<div class="hh-s5-alert-box hh-s5-alert-green">
          <strong><i class="fa-solid fa-square-check" aria-hidden="true"></i> Self-Check:</strong>
          <ul>${sc.checklist.map((cl) => `<li>${cl}</li>`).join('')}</ul>
        </div>`
      : '';

  const tipHtml = tipText
    ? `<div class="hh-s5-tip-callout">
        <i class="fa-solid fa-lightbulb" aria-hidden="true"></i>
        <div><strong>Examiner Strategy:</strong> ${escHtml(tipText)}</div>
      </div>`
    : '';

  const provHtml = provClue
    ? `<div class="hh-s5-tip-callout">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <div><strong>Provenance Focus:</strong> ${escHtml(provClue)}</div>
      </div>`
    : '';

  return [
    tipHtml,
    provHtml,
    cleanGuidance ? `<p class="hh-s5-guidance-line">${cleanGuidance}</p>` : '',
    stepsHtml,
    startersHtml,
    connectivesHtml,
    redFlagsHtml,
    checklistHtml,
  ]
    .filter(Boolean)
    .join('');
}

function renderStage5SupportDrawer(q, qUid, unitId, lesson, embeddedStim, boardConfig, isKs3) {
  const wbHtml = buildStage5WordBankBody(q, lesson, embeddedStim, isKs3);
  const planHtml = buildStage5PlanningBody(q, unitId, boardConfig);
  if (!wbHtml && !planHtml) return { btnHtml: '', drawerHtml: '' };

  const hasBoth = Boolean(wbHtml && planHtml);
  const btnIcon = hasBoth || planHtml
    ? '<i class="fa-solid fa-compass-drafting" style="color:#2563eb;" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-tags" style="color:#0d9488;" aria-hidden="true"></i>';
  const btnLabel = hasBoth ? 'Plan &amp; Word Bank' : planHtml ? 'Plan &amp; Tips' : 'Word Bank';

  return {
    btnHtml: `
      <button type="button" class="hh-s5-pill-btn" data-action="toggle-element" data-target-id="ep-scaffold-${qUid}" aria-expanded="false">
        ${btnIcon}
        <span>${btnLabel}</span>
        <i class="fa-solid fa-chevron-down wb-dd-chevron" aria-hidden="true"></i>
      </button>
    `,
    drawerHtml: `
      <div id="ep-scaffold-${qUid}" class="scaffold-box hh-s5-panel no-print" style="display:none;">
        ${wbHtml ? `<div class="hh-s5-help-section hh-s5-help-vocab">${wbHtml}</div>` : ''}
        ${planHtml ? `<div class="hh-s5-help-section hh-s5-help-plan">${planHtml}</div>` : ''}
      </div>
    `,
  };
}

function renderStage5ModelDrawer(q, qUid, unitId, boardConfig, formatBoldFn) {
  const modelAns = q.model || '';
  const tiers = q.model_tiers;
  const markSchemeNote = q.mark_scheme
    ? `<div class="hh-s5-markscheme-band">
        <strong><i class="fa-solid fa-list-ol" aria-hidden="true"></i> Mark Scheme Band Summary:</strong>
        <div>${escHtml(typeof q.mark_scheme === 'string' ? q.mark_scheme : JSON.stringify(q.mark_scheme))}</div>
      </div>`
    : '';

  if (tiers && typeof tiers === 'object' && Object.keys(tiers).length > 0) {
    const tierKeys = Object.keys(tiers);
    const preferredTop = [
      'tier_20m',
      'tier_16m',
      'tier_15m',
      'tier_12m',
      'tier_10m',
      'tier_8m',
      'tier_6m',
      'tier_5m',
      'tier_4m',
      'tier_2m',
    ];
    const defaultKey =
      preferredTop.find((k) => Boolean(tiers[k])) || tierKeys[tierKeys.length - 1];

    const tabButtonsHtml = tierKeys
      .map((key, idx) => {
        const rawT = tiers[key];
        const t =
          typeof rawT === 'string'
            ? { title: key.replace(/^tier_/, '').toUpperCase(), text: rawT }
            : rawT || {};
        const isActive = key === defaultKey;
        const isTop = key === defaultKey;
        const isMiddle = !isTop && idx > 0 && idx < tierKeys.length - 1;
        const btnBg = isActive ? '#0f172a' : '#ffffff';
        const btnColor = isActive ? '#ffffff' : '#334155';
        const btnBorder = isActive ? '#0f172a' : '#cbd5e1';
        const badgeIcon = isTop ? 'fa-star' : isMiddle ? 'fa-list-check' : 'fa-pen-to-square';
        return `
          <button type="button" class="btn model-tier-tab-btn ${isActive ? 'active' : ''}" data-action="switch-model-tier" data-target-tier="tier-${key}-${qUid}" style="padding: 6px 12px; font-size: 0.79rem; font-weight: ${isActive ? '700' : '600'}; border-radius: 6px; border: 1.5px solid ${btnBorder}; background: ${btnBg}; color: ${btnColor}; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
            <i class="fa-solid ${badgeIcon}" aria-hidden="true"></i> ${escHtml(t.title || key.replace(/^tier_/, '').toUpperCase())}
          </button>
        `;
      })
      .join('');

    const panesHtml = tierKeys
      .map((key, idx) => {
        const rawT = tiers[key];
        const t =
          typeof rawT === 'string'
            ? { title: key.replace(/^tier_/, '').toUpperCase(), text: rawT }
            : rawT || {};
        const isActive = key === defaultKey;
        const isTop = key === defaultKey;
        const isMiddle = !isTop && idx > 0;
        const hasDualOptions = Array.isArray(t.options) && t.options.length > 0;
        const plainWords = String(t.text || '')
          .replace(/<[^>]+>/g, ' ')
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;

        let themeBorder = '#fed7aa';
        let themeBadgeBg = '#ffedd5';
        let themeBadgeColor = '#c2410c';
        let verdictBorder = '#f97316';
        let verdictBg = '#fffaf5';
        let verdictColor = '#9a3412';

        if (isTop) {
          themeBorder = '#bbf7d0';
          themeBadgeBg = '#dcfce7';
          themeBadgeColor = '#15803d';
          verdictBorder = '#10b981';
          verdictBg = '#f0fdf4';
          verdictColor = '#065f46';
        } else if (isMiddle) {
          themeBorder = '#bae6fd';
          themeBadgeBg = '#e0f2fe';
          themeBadgeColor = '#0369a1';
          verdictBorder = '#0284c7';
          verdictBg = '#f0f9ff';
          verdictColor = '#075985';
        }

        const bodyHtml = hasDualOptions
          ? `<div class="hh-s5-dual-options-grid">
              ${t.options
                .map((opt, oIdx) => {
                  const optWords = String(opt.text || '')
                    .replace(/<[^>]+>/g, ' ')
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean).length;
                  return `
                    <div class="hh-s5-dual-option-card">
                      <div class="hh-s5-dual-option-head">
                        <span>${escHtml(opt.label || `Option ${String.fromCharCode(65 + oIdx)}`)}</span>
                        <span class="hh-s5-wordcount-pill">${optWords} words</span>
                      </div>
                      <div class="hh-s5-model-prose ${boardConfig.isOcr ? 'ocr-wagoll-prose' : ''}">
                        ${formatModelProseHtml(opt.text, boardConfig, q.golden_quotes, formatBoldFn)}
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="hh-s5-model-prose ${boardConfig.isOcr ? 'ocr-wagoll-prose' : ''}">
              ${formatModelProseHtml(t.text, boardConfig, q.golden_quotes, formatBoldFn)}
            </div>`;

        const wordCountPillText = hasDualOptions
          ? `${t.options.length} Full-Mark Angles (~${Math.round(
              t.options.reduce(
                (acc, o) =>
                  acc +
                  String(o.text || '')
                    .replace(/<[^>]+>/g, ' ')
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean).length,
                0,
              ) / t.options.length,
            )}w each)`
          : `${plainWords} words`;

        const scorePill = t.score || t.level || t.title || key.replace(/^tier_/, '').toUpperCase();
        const subLevel = t.score && t.level ? t.level : '';

        return `
          <div id="tier-${key}-${qUid}" class="model-tier-pane" style="display: ${isActive ? 'block' : 'none'};">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid ${themeBorder};">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="background: ${themeBadgeBg}; color: ${themeBadgeColor}; font-weight: 800; font-size: 0.76rem; padding: 2px 8px; border-radius: 4px; letter-spacing: 0.4px; text-transform: uppercase;">
                  ${escHtml(scorePill)}
                </span>
                ${subLevel ? `<span style="font-size: 0.79rem; font-weight: 600; color: #64748b;">${escHtml(subLevel)}</span>` : ''}
              </div>
              <span class="hh-s5-wordcount-pill">${wordCountPillText}</span>
            </div>
            ${bodyHtml}
            ${
              t.verdict
                ? `<div style="margin-top: 10px; background: ${verdictBg}; border-left: 3.5px solid ${verdictBorder}; padding: 9px 13px; border-radius: 0 6px 6px 0; font-size: 0.85rem; line-height: 1.5; color: ${verdictColor};">
                    <strong style="display: flex; align-items: center; gap: 6px; margin-bottom: 3px; font-size: 0.79rem; text-transform: uppercase; letter-spacing: 0.4px;">
                      <i class="fa-solid fa-clipboard-check" aria-hidden="true"></i> Examiner Verdict:
                    </strong>
                    <div>${formatBoldFn(t.verdict)}</div>
                  </div>`
                : ''
            }
            ${renderLevel2ExaminerCapCalloutHTML({
              unitId,
              q,
              tierKey: key,
              tierObj: t,
              tierIndex: idx,
              totalTiers: tierKeys.length,
              isTop,
            })}
          </div>
        `;
      })
      .join('');

    return `
      <div id="ep-model-${qUid}" class="scaffold-box model-box model-tier-container hh-s5-model-panel" style="display:none;">
        ${markSchemeNote}
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
          <span class="hh-s5-drawer-kicker" style="color:#065f46;">
            <i class="fa-solid fa-scale-balanced" style="color:#10b981;" aria-hidden="true"></i>
            ${tierKeys.length}-Tier Mark Scheme Exemplar Ladder${boardConfig.features.greenQuoteHighlight ? ' (Green = Direct Source Support)' : ''}
          </span>
          <span class="hh-s5-drawer-hint">Select a tier to compare mark boundaries</span>
        </div>
        <div class="hh-s5-tier-tabs">
          ${tabButtonsHtml}
        </div>
        ${panesHtml}
      </div>
    `;
  }

  if (modelAns) {
    const flatWordCount = String(modelAns)
      .replace(/<[^>]+>/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    return `
      <div id="ep-model-${qUid}" class="scaffold-box model-box hh-s5-model-panel" style="display:none;">
        ${markSchemeNote}
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #cbd5e1;">
          <span class="hh-s5-drawer-kicker" style="color:#065f46;">
            <i class="fa-solid fa-award" style="color:#10b981;" aria-hidden="true"></i>
            Full-Mark Examiner Exemplar${boardConfig.features.greenQuoteHighlight ? ' (Green = Direct Source Support)' : ''}
          </span>
          <span class="hh-s5-wordcount-pill">${flatWordCount} words</span>
        </div>
        <div class="hh-s5-model-prose ${boardConfig.isOcr ? 'ocr-wagoll-prose' : ''}">
          ${formatModelProseHtml(modelAns, boardConfig, q.golden_quotes, formatBoldFn)}
        </div>
      </div>
    `;
  }

  return '';
}

function renderSingleQuestionStrip({
  q,
  qIdx,
  unitId,
  lesson,
  normalizedEp,
  boardConfig,
  isGCSE,
  isKs3,
  formatBoldFn,
}) {
  const qUid = q.qUid;
  const embeddedStim = resolveStage5QuestionStimulus({
    q,
    qIdx,
    qUid,
    unitId,
    lesson,
    normalizedEp,
    boardConfig,
  });

  const isFollowUp =
    /follow\s+up\s+source/i.test(q.question) ||
    String(q.type || '').toLowerCase().includes('follow_up');
  let followUpTemplateHtml = '';
  let fuModelPartsForProjector = null;
  if (isFollowUp) {
    const fuBuilt = buildFollowUpExamLayoutHTML(q, qUid, q.model);
    followUpTemplateHtml = fuBuilt.html;
    fuModelPartsForProjector = fuBuilt.parts;
  }

  const bulletItems = q.bullet_points;
  const bulletHtml =
    Array.isArray(bulletItems) && bulletItems.length > 0
      ? `<div class="edexcel-stimulus-bullet-box hh-s5-bullet-box">
          <div class="hh-s5-bullet-head">
            <i class="fa-solid fa-list-check" aria-hidden="true"></i> ${escHtml(boardConfig.bulletHeading)}
          </div>
          <ul class="hh-s5-bullet-list">
            ${bulletItems.map((b) => `<li>${escHtml(b)}</li>`).join('')}
          </ul>
          ${boardConfig.showBulletOwnKnowledgeNote ? `<div class="hh-s5-bullet-foot">You must also use information of your own.</div>` : ''}
        </div>`
      : '';

  const exerciseBookOn = isExerciseBookMode(unitId);

  if (isGCSE) {
    registerUnifiedExamQuestion(qUid, {
      id: qUid,
      qCode: q.qCode,
      type:
        q.type ||
        q.tariff ||
        (boardConfig.isAqa
          ? 'AQA Exam Question'
          : boardConfig.isOcr
            ? 'OCR J198 Exam Question'
            : 'Edexcel Exam Question'),
      marks: q.marks,
      marksDisplay: q.projectorMarksLabel,
      targetMins: q.targetMins,
      paperCode: q.paperCode,
      inWorkbook: q.inWorkbook,
      mockTitle: q.inWorkbook
        ? exerciseBookOn
          ? 'Exercise Book • Exam Practice'
          : q.workbook_badge || 'In Printed Workbook'
        : q.mockTitle || q.workbook_badge || 'Extra Exam Practice',
      questionText: String(q.question || '').replace(/\n/g, '<br>'),
      stimulus: bulletItems || [],
      sourceExtract: embeddedStim.projectorHtml || '',
      followUpParts: fuModelPartsForProjector,
    });
  }

  const stemSummaryHtml = cleanStemForStripSummary(q.question);
  const supportUi = renderStage5SupportDrawer(
    q,
    qUid,
    unitId,
    lesson,
    embeddedStim,
    boardConfig,
    isKs3,
  );
  const modelBoxHtml = renderStage5ModelDrawer(q, qUid, unitId, boardConfig, formatBoldFn);
  const hasAnyModel = Boolean(modelBoxHtml);
  const timerBarHtml = isGCSE ? renderInlineTaskTimerBarHTML(qUid, q.targetMins) : '';

  const mockPdfLinkHtml =
    q._isExtraMock && q.pdfUrl && String(q.pdfUrl).includes('/mocks/')
      ? `<a href="${getAssetUrl(q.pdfUrl)}" target="_blank" rel="noopener noreferrer" class="hh-s5-ghost-btn" title="Open Mock Paper PDF">
          <i class="fa-regular fa-file-pdf" style="color:#dc2626;" aria-hidden="true"></i>
          <span>PDF</span>
        </a>`
      : '';

  const actionBarHtml = `
    <div class="wb-unified-control-bar hh-s5-toolbar no-print">
      ${supportUi.btnHtml ? `<div class="hh-s5-toolbar-group">${supportUi.btnHtml}</div>` : ''}
      <div class="hh-s5-toolbar-group hh-s5-toolbar-right">
        ${
          isGCSE
            ? `<button type="button" class="hh-s5-ghost-btn" onclick="window.toggleExamCardTimer('${qUid}', ${q.targetMins})" title="Start ${q.targetMins}-minute countdown timer" aria-label="Start ${q.targetMins}-minute countdown timer">
                <i class="fa-regular fa-clock" style="color:#2563eb;" aria-hidden="true"></i>
                <span>${q.targetMins}m</span>
              </button>
              <button type="button" class="hh-s5-ghost-btn hh-s5-icon-btn" onclick="window.openExamCardProjector('${qUid}')" title="Open in Classroom Projector" aria-label="Open in Classroom Projector">
                <i class="fa-solid fa-expand" aria-hidden="true"></i>
              </button>`
            : ''
        }
        ${isGCSE && hasAnyModel ? `<span class="hh-s5-toolbar-sep" aria-hidden="true"></span>` : ''}
        ${
          hasAnyModel
            ? `<button type="button" id="exam-model-btn-${qUid}" class="hh-s5-pill-btn hh-s5-pill-btn-model" data-label-show="Model Answer" data-label-hide="Hide Model" onclick="window.toggleExamCardModelAnswer('${qUid}')">
                <i class="fa-regular fa-eye" style="color:#059669;" aria-hidden="true"></i>
                <span>Model Answer</span>
              </button>`
            : ''
        }
        ${mockPdfLinkHtml}
      </div>
    </div>
  `;

  const isCoreWorkbook = q.inWorkbook && !q._isExtraMock;
  const legacyColorHook = isCoreWorkbook ? 'wb-strip-green hh-s5-strip-core' : 'wb-strip-blue hh-s5-strip-extra';
  const legacyPillHook = isCoreWorkbook ? 'wb-origin-green' : 'wb-origin-blue';
  const originIcon = isCoreWorkbook ? 'fa-book-open' : 'fa-layer-group';

  return `
    <details class="wb-question-strip wb-thin-strip hh-s5-strip ${legacyColorHook}" data-q-uid="${escStimAttr(qUid)}">
      <summary>
        <div class="wb-strip-left hh-s5-summary-grid">
          <div class="hh-s5-summary-meta">
            <span class="hh-s5-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-right"></i></span>
            <span class="wb-tariff-pill">${escHtml(q.pillLabel)}</span>
            <span class="wb-origin-pill ${legacyPillHook}" title="${escStimAttr(isCoreWorkbook && exerciseBookOn ? 'Core Lesson Exam Question' : q.workbook_badge || '')}">
              <i class="fa-solid ${originIcon}" aria-hidden="true"></i> ${escHtml(isCoreWorkbook && exerciseBookOn ? 'Core Question' : q.originShort)}${isGCSE && q.targetMins ? ` <span class="hh-s5-meta-dot" aria-hidden="true">&middot;</span> ${q.targetMins} min` : ''}
            </span>
          </div>
          <span class="wb-stem-preview wb-strip-stem">${stemSummaryHtml}</span>
        </div>
        <div class="wb-strip-right"></div>
      </summary>
      <div class="wb-strip-body">
        ${embeddedStim.html}
        <div class="wb-writing-workspace">
          ${bulletHtml}
          ${followUpTemplateHtml}
          ${actionBarHtml}
          ${supportUi.drawerHtml}
          ${timerBarHtml}
          ${modelBoxHtml}
        </div>
      </div>
    </details>
  `;
}

/**
 * Shared Stage-5 station renderer for all GCSE boards (Edexcel, AQA, OCR) & KS3 fallback.
 */
export function renderStage5ExamSection(ctx = {}) {
  ensureStage5WindowControllers();

  const {
    lesson,
    unitId,
    activeUnit = null,
    currentIndex = 0,
    isGCSE = true,
    isKs2 = false,
    isKs3 = false,
    hasRenderableTasks = false,
    preFetchedExtraMocks = null,
    unifiedMapStripItems = [],
    emitWbStylesOnce = () => getWbThinStripStylesHTML(),
    formatBold = defaultFormatBold,
  } = ctx;

  if (!lesson) return '';
  if (isKs3 && hasRenderableTasks) return '';

  const normalizedEp = normalizeLessonExamPractice(lesson, unitId, {
    unitData: activeUnit,
    lessonIndex: currentIndex,
    includeExtraMocks: Boolean(isGCSE),
    preFetchedExtraMocks: Array.isArray(preFetchedExtraMocks) ? preFetchedExtraMocks : null,
    dedupeCanonicalStems: true,
  });

  if (!normalizedEp.hasQuestions && unifiedMapStripItems.length === 0) {
    return '';
  }

  const boardConfig = getStage5BoardConfig(unitId, activeUnit, { isKs3 });

  // Partition into Core Lesson Questions (canonical workbook + lesson extensions) vs Extra Unseen Mock Bank
  const coreQuestions = normalizedEp.questions
    .map((q, idx) => ({ q, idx, firstPage: q.inWorkbook ? extractFirstWorkbookPage(q.workbook_badge) : Number.MAX_SAFE_INTEGER }))
    .sort((a, b) => (a.firstPage !== b.firstPage ? a.firstPage - b.firstPage : a.idx - b.idx))
    .map((x) => x.q);

  const extraMockQuestions = normalizedEp.extraMocks;

  const totalCoreCount = coreQuestions.length + unifiedMapStripItems.length;
  const headingId = `hh-s5-heading-${String(lesson.id || currentIndex).replace(/[^a-zA-Z0-9_-]/g, '_')}`;

  const staffAoActive = isStaffModeActive();
  const ocrHeaderExtrasHtml = boardConfig.features.greenQuoteHighlight
    ? `<span class="hh-s5-ocr-quote-key">Green = “Direct Source Quote / Artefact”</span>
       ${
         boardConfig.features.aoBreakdownToggle
           ? `<button type="button" id="ocr-toggle-ao-colours-btn" class="hh-s5-header-btn" aria-pressed="false" onclick="window.ocrToggleAoBreakdown && window.ocrToggleAoBreakdown(this)">
               <i class="fa-solid fa-palette" aria-hidden="true"></i> <span>${staffAoActive ? 'AO1/AO2/AO3 Key' : 'Colour-Code Parts'}</span>
             </button>`
           : ''
       }`
    : '';

  const ocrPeriodBannerHtml = boardConfig.features.periodStudyPassageRuleBanner
    ? `<div class="hh-s5-ocr-period-rule">
        <i class="fa-solid fa-bolt" aria-hidden="true"></i>
        <div><strong>Period-Study Exam Rule (Q3 10m &amp; Q4 15m):</strong> Lift 2–3 short <strong>“direct quotes”</strong> from Passage A and test them with your own knowledge — <strong>no author-provenance evaluation</strong> is required, and you may reuse Q3 quotes in Q4.</div>
      </div>`
    : '';

  const ocrAoLegendHtml = boardConfig.features.aoBreakdownToggle
    ? `<div class="ocr-ao-legend hh-s5-ao-legend">
        <strong>${staffAoActive ? 'AO Colour Key:' : 'Colour Key:'}</strong>
        <span style="background:#dcfce7;color:#065f46;border:1px solid #86efac;padding:2px 8px;border-radius:5px;font-weight:700;">${staffAoActive ? 'Green = Source Quotes / Artefacts (AO3)' : 'Green = Sources &amp; Quotes'}</span>
        <span style="background:#dbeafe;color:#1e3a8a;padding:2px 8px;border-radius:5px;font-weight:700;">${staffAoActive ? 'Blue = Own Historical Knowledge (AO1)' : 'Blue = Own Knowledge'}</span>
        <span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:5px;font-weight:700;">${staffAoActive ? 'Amber = Explanation &amp; Verdict (AO2)' : 'Amber = Judgement &amp; Verdict'}</span>
      </div>`
    : '';

  const sectionExerciseBookOn = isExerciseBookMode(unitId);
  const mapStripsHtml = unifiedMapStripItems
    .map(
      (st) => `
        <details class="wb-question-strip wb-thin-strip hh-s5-strip wb-strip-green hh-s5-strip-core">
          <summary>
            <div class="wb-strip-left hh-s5-summary-grid">
              <div class="hh-s5-summary-meta">
                <span class="hh-s5-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-right"></i></span>
                <span class="wb-tariff-pill">${st.tariffTag}</span>
                <span class="wb-origin-pill wb-origin-green" title="${sectionExerciseBookOn ? 'Exercise Book Activity' : 'In Printed Workbook'}">
                  <i class="fa-solid fa-book-open" aria-hidden="true"></i> ${sectionExerciseBookOn ? 'Exercise Book' : 'Workbook'}
                </span>
              </div>
              <span class="wb-stem-preview wb-strip-stem">${st.stemPreview}</span>
            </div>
          </summary>
          <div class="wb-strip-body">
            ${st.bodyHtml}
          </div>
        </details>
      `,
    )
    .join('');

  const coreStripsHtml = coreQuestions
    .map((q, idx) =>
      renderSingleQuestionStrip({
        q,
        qIdx: idx,
        unitId,
        lesson,
        normalizedEp,
        boardConfig,
        isGCSE,
        isKs3,
        formatBoldFn: formatBold,
      }),
    )
    .join('');

  const canLazyLoadExtraMocks =
    extraMockQuestions.length === 0 &&
    Boolean(isGCSE) &&
    unitHasMockBank(unitId) &&
    !isUnitMockBankLoaded(unitId);

  let lazyExtraKey = '';
  if (canLazyLoadExtraMocks && typeof window !== 'undefined') {
    lazyExtraKey = `${unitId}::${lesson.id || currentIndex}`;
    window.__hhStage5LazyExtraCtx = window.__hhStage5LazyExtraCtx || {};
    window.__hhStage5LazyExtraCtx[lazyExtraKey] = {
      unitId,
      lesson,
      activeUnit,
      currentIndex,
      coreCount: coreQuestions.length,
      boardConfig,
      isGCSE,
      isKs3,
      formatBold,
    };
  }

  const extraSectionHtml =
    extraMockQuestions.length > 0 || canLazyLoadExtraMocks
      ? `<div class="hh-s5-extra-section">
          <button type="button" class="hh-s5-extra-toggle no-print" aria-expanded="false"${lazyExtraKey ? ` data-lazy-extra-key="${escStimAttr(lazyExtraKey)}"` : ''} onclick="window.hhToggleStage5ExtraMocks && window.hhToggleStage5ExtraMocks(this)">
            <span class="hh-s5-extra-toggle-left">
              <i class="fa-solid fa-chevron-right hh-s5-extra-caret" aria-hidden="true"></i>
              <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
              <span class="hh-s5-extra-toggle-label">${extraMockQuestions.length > 0 ? `Extra Unseen Exam Practice (${extraMockQuestions.length} Unseen Mock ${extraMockQuestions.length === 1 ? 'Question' : 'Questions'})` : 'Extra Unseen Exam Practice'}</span>
            </span>
            <span class="hh-s5-extra-toggle-hint">Show unseen practice</span>
          </button>
          <div class="hh-s5-extra-stack" hidden>
            ${extraMockQuestions
              .map((mq, mIdx) =>
                renderSingleQuestionStrip({
                  q: mq,
                  qIdx: coreQuestions.length + mIdx,
                  unitId,
                  lesson,
                  normalizedEp,
                  boardConfig,
                  isGCSE,
                  isKs3,
                  formatBoldFn: formatBold,
                }),
              )
              .join('')}
          </div>
        </div>`
      : '';

  return `
    ${emitWbStylesOnce()}
    <section
      id="lesson-wb-station"
      class="wb-unified-station phase-card hh-s5-station${boardConfig.isOcr ? ' hh-s5-is-ocr' : ''}"
      aria-labelledby="${escStimAttr(headingId)}"
      style="--hh-s5-accent: ${boardConfig.accentColor}; --hh-s5-accent-soft: ${boardConfig.accentSoftBg}; --hh-s5-accent-border: ${boardConfig.accentSoftBorder};"
    >
      <div class="wb-station-header">
        <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 auto;">
          <div class="hh-s5-station-icon">
            <i class="fa-solid ${boardConfig.iconClass}" aria-hidden="true"></i>
          </div>
          <div style="min-width: 0;">
            <h2 id="${escStimAttr(headingId)}" class="hh-s5-station-title">${escHtml(boardConfig.heading)}</h2>
            <div class="hh-s5-station-sub">${escHtml(boardConfig.subtitle)}</div>
          </div>
        </div>
        <div class="wb-station-actions" style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap; flex-shrink: 1; min-width: 0; max-width: 100%;">
          ${totalCoreCount > 0 ? `<span class="hh-s5-count-badge">${totalCoreCount} Lesson ${totalCoreCount === 1 ? 'Question' : 'Questions'}</span>` : ''}
          ${ocrHeaderExtrasHtml}
          <button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model hh-s5-header-btn" data-action="reveal-all-models">
            <i class="fa-solid fa-eye" aria-hidden="true"></i> <span>Reveal Models</span>
          </button>
          <button type="button" class="hh-s5-header-btn" data-s5-expand-all aria-expanded="false" onclick="window.toggleAllWorkbookStrips && window.toggleAllWorkbookStrips(this)">
            <i class="fa-solid fa-expand" aria-hidden="true"></i> <span>Expand All</span>
          </button>
        </div>
      </div>

      <div class="wb-strips-stack">
        ${lesson.workbook_recto ? renderKs3ThinkingLabWorkspaceHTML(lesson, unitId, currentIndex, getWorkbookTaskAnchor(unitId, lesson, currentIndex), isStaffModeActive()) : ''}
        ${ocrPeriodBannerHtml}
        ${ocrAoLegendHtml}
        ${mapStripsHtml}
        ${coreStripsHtml}
        ${extraSectionHtml}
      </div>
    </section>
  `;
}
