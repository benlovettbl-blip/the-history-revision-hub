/**
 * src/engine/ks2_workbook_station.js
 *
 * Unified Key Stage 2 Illustrated Pupil Workbook Station:
 *  - Tasks 1–5 synced 1:1 to `pupil_workbook.html` & loose 2-page lesson worksheets
 *
 * Driven by `/data/ks2_workbook_tasks/<unitId>.json` across all 12 KS2 units (77 lessons).
 */

import {
  registerUnifiedExamQuestion,
  renderInlineTaskTimerBarHTML,
} from './lesson_exam_practice_panel.js';
import { renderSpeakableVocabChipHTML } from './lesson/lesson_launchpad_and_donow.js';
import { getAssetUrl, resolvePdfUrl } from './assets.js';
import { canAccessUnitPdfs } from '../data/staff_access.js';

const ks2WbUnitCache = new Map();
const ks2WbPendingFetches = new Map();

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectKs2WorkbookStationStyles() {
  if (typeof document === 'undefined' || document.getElementById('ks2-wb-station-styles')) return;
  const style = document.createElement('style');
  style.id = 'ks2-wb-station-styles';
  style.textContent = `
    .wb-strips-stack[hidden] {
      display: none !important;
    }
    .ks2-wb-subbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 8px 12px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      margin-bottom: 4px;
      font-family: 'Inter', sans-serif;
    }
    .ks2-wb-ref-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.76rem;
      font-weight: 700;
      color: #334155;
    }
    .ks2-wb-pdf-links {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .ks2-wb-pdf-link {
      font-size: 0.74rem;
      font-weight: 700;
      color: #0f766e;
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      border-radius: 6px;
      padding: 4px 9px;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .ks2-wb-pdf-link:hover {
      background: #ccfbf1;
      color: #115e59;
    }
    body.hh-mobile-pupil-mode:not(.staff-mode-active) .ks2-wb-pdf-links {
      display: none !important;
    }
    .ks2-task-prompt-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #0284c7;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 10px;
      color: #0f172a;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      font-size: 0.94rem;
      line-height: 1.55;
    }
    .ks2-visual-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 10px;
      margin-bottom: 10px;
    }
    .ks2-visual-frame {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 9px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
    }
    .ks2-visual-frame img {
      width: 100%;
      max-height: 220px;
      object-fit: contain;
      border-radius: 5px;
      background: #f8fafc;
      cursor: zoom-in;
    }
    .ks2-visual-frame.ks2-visual-svg img {
      max-height: 280px;
      background: #ffffff;
    }
    .ks2-visual-cap {
      font-size: 0.78rem;
      line-height: 1.4;
      color: #334155;
      width: 100%;
      text-align: left;
    }
    .ks2-head-starter-pill {
      margin-top: 6px;
      padding: 6px 9px;
      border-radius: 6px;
      background: #fffbeb;
      border: 1px solid #fcd34d;
      font-size: 0.8rem;
      line-height: 1.4;
      color: #1e293b;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
    }
    .ks2-step-model-btn {
      margin-top: 7px;
      background: #f0fdf4;
      color: #15803d;
      border: 1px solid #86efac;
      border-radius: 6px;
      padding: 4px 9px;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .ks2-step-model-btn:hover {
      background: #dcfce7;
    }
    .ks2-step-model-drawer {
      margin-top: 6px;
      padding: 8px 10px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-left: 3px solid #16a34a;
      border-radius: 6px;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      font-size: 0.83rem;
      line-height: 1.48;
      color: #14532d;
    }
    .ks2-step-model-drawer[hidden] {
      display: none !important;
    }
    .ks2-chrono-interactive-btn {
      width: 100%;
      text-align: left;
      cursor: pointer;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .ks2-chrono-interactive-btn:hover {
      border-color: #0284c7;
      background: #f0f9ff;
    }
    .ks2-chrono-interactive-btn .ks2-chrono-blank-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 0.8rem;
      color: #64748b;
    }
    .ks2-chrono-interactive-btn[data-order]:not([data-order="0"]) .ks2-chrono-blank-box {
      background: #0284c7;
      border-color: #0284c7;
      color: #ffffff;
    }
    .ks2-chrono-interactive-btn.is-correct {
      background: #f0fdf4;
      border-color: #22c55e;
    }
    .ks2-chrono-interactive-btn.is-correct .ks2-chrono-blank-box {
      background: #16a34a;
      border-color: #16a34a;
    }
    .ks2-chrono-interactive-btn.is-wrong {
      background: #fffbeb;
      border-color: #f59e0b;
    }
    .ks2-chrono-interactive-btn.is-wrong .ks2-chrono-blank-box {
      background: #d97706;
      border-color: #d97706;
    }
    .ks2-chrono-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
    }
    .ks2-chrono-check-btn {
      background: #0284c7;
      color: #ffffff;
      border: 1px solid #0369a1;
      border-radius: 6px;
      padding: 5px 11px;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }
    .ks2-chrono-reset-btn {
      background: #ffffff;
      color: #334155;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 5px 10px;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }
    .ks2-chrono-feedback {
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .ks2-ans-wagoll,
    .ks2-step-model-drawer,
    .ks2-ans-part-card,
    .ks2-ans-step-card,
    .ks2-ans-head-bubble {
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
    }
    .ks2-task-caption-note {
      font-size: 0.8rem;
      color: #475569;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 7px 10px;
      margin-bottom: 8px;
      line-height: 1.45;
    }
    .ks2-chrono-prompts {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 8px 0;
    }
    .ks2-chrono-prompt-row {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 7px 10px;
      font-size: 0.86rem;
      color: #1e293b;
    }
    .ks2-chrono-blank-box {
      width: 20px;
      height: 20px;
      border: 1.5px solid #64748b;
      border-radius: 4px;
      background: #ffffff;
      flex-shrink: 0;
    }
    .ks2-ans-chrono-list {
      display: flex;
      flex-direction: column;
      gap: 7px;
      margin: 4px 0 8px 0;
    }
    .ks2-ans-chrono-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: #ffffff;
      border: 1px solid #bbf7d0;
      border-radius: 7px;
      padding: 8px 11px;
      font-size: 0.9rem;
      line-height: 1.45;
      color: #14532d;
    }
    .ks2-ans-num-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 24px;
      border-radius: 999px;
      background: #16a34a;
      color: #ffffff;
      font-family: 'Inter', sans-serif;
      font-size: 0.78rem;
      font-weight: 800;
      flex-shrink: 0;
    }
    .ks2-ans-timeline-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 10px;
      margin-top: 6px;
    }
    .ks2-ans-step-card,
    .ks2-ans-part-card {
      background: #ffffff;
      border: 1px solid #bbf7d0;
      border-top: 3px solid #16a34a;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 0.88rem;
      line-height: 1.48;
      color: #1e293b;
    }
    .ks2-ans-parts-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 6px;
    }
    .ks2-ans-heads-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      margin-top: 6px;
    }
    @media (max-width: 640px) {
      .ks2-ans-heads-grid {
        grid-template-columns: 1fr;
      }
    }
    .ks2-ans-head-bubble {
      background: #ffffff;
      border: 1.5px solid #f9a8d4;
      border-left: 4px solid #db2777;
      border-radius: 10px;
      padding: 11px 13px;
      font-size: 0.9rem;
      line-height: 1.5;
      color: #1e293b;
    }
    .ks2-ans-head-title {
      font-family: 'Inter', sans-serif;
      font-size: 0.78rem;
      font-weight: 800;
      color: #9d174d;
      margin-bottom: 5px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ks2-ans-wagoll {
      background: #ffffff;
      border: 1px solid #bbf7d0;
      border-radius: 8px;
      padding: 12px 14px;
      font-family: 'Georgia', serif;
      font-size: 0.96rem;
      line-height: 1.68;
      color: #0f172a;
    }
    .ks2-ans-wagoll strong {
      background: #dcfce7;
      color: #14532d;
      padding: 0 3px;
      border-radius: 3px;
    }
  `;
  document.head.appendChild(style);
}

function highlightTermsInEscapedText(rawText, terms) {
  let html = escHtml(rawText || '');
  if (!Array.isArray(terms) || terms.length === 0) return html;
  const sorted = [...new Set(terms.map((t) => String(t || '').trim()).filter((t) => t.length >= 3))].sort(
    (a, b) => b.length - a.length,
  );
  // Build single combined regex so nested replacements never corrupt tags
  const escapedPatterns = sorted.map((t) =>
    escHtml(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  );
  if (escapedPatterns.length === 0) return html;
  const rx = new RegExp(`(?<![A-Za-z0-9])(${escapedPatterns.join('|')})(?![A-Za-z0-9])`, 'gi');
  return html.replace(rx, '<strong>$1</strong>');
}

function buildModelAnswerInnerHtml(task) {
  if (!task) return '';

  if (task.type === 'chronology') {
    const rows = (task.chronoOrder || [])
      .map(
        (c) => `
          <div class="ks2-ans-chrono-row">
            <span class="ks2-ans-num-pill">${c.num}</span>
            <span>${escHtml(c.text)}</span>
          </div>
        `,
      )
      .join('');
    const qe = task.quickExplainAnswer
      ? `<div style="background: #fffbeb; border: 1px solid #fde68a; border-left: 3.5px solid #d97706; border-radius: 6px; padding: 8px 11px; margin-top: 8px; font-size: 0.87rem; line-height: 1.48; color: #78350f;"><strong>2b. Quick Explain:</strong> ${escHtml(task.quickExplainAnswer)}</div>`
      : '';
    return `<div class="ks2-ans-chrono-list">${rows}</div>${qe}`;
  }

  if (task.type === 'timeline_3step') {
    const cards = (task.stepAnswers || [])
      .map(
        (s) => `
          <div class="ks2-ans-step-card">
            <div style="font-family: 'Inter', sans-serif; font-size: 0.74rem; font-weight: 800; color: #15803d; text-transform: uppercase; margin-bottom: 4px;">
              Step ${s.step} &bull; ${escHtml(s.title)}
            </div>
            <div>${escHtml(s.text)}</div>
          </div>
        `,
      )
      .join('');
    return `<div class="ks2-ans-timeline-grid">${cards}</div>`;
  }

  if (task.type === 'source_detective_multi' || task.type === 'visual_investigation') {
    const intro = task.introNote
      ? `<div style="background: #fef3c7; border: 1px solid #fcd34d; border-left: 4px solid #b45309; border-radius: 6px; padding: 8px 11px; margin-bottom: 8px; font-size: 0.88rem; font-weight: 700; color: #78350f;">${escHtml(task.introNote)}</div>`
      : '';
    const cards = (task.answerParts || [])
      .map(
        (p) => `
          <div class="ks2-ans-part-card">
            <div style="font-family: 'Inter', sans-serif; font-size: 0.8rem; font-weight: 800; color: #15803d; margin-bottom: 3px;">
              ${p.num}. ${escHtml(p.label)}
            </div>
            <div>${escHtml(p.text)}</div>
          </div>
        `,
      )
      .join('');
    return `${intro}<div class="ks2-ans-parts-list">${cards}</div>`;
  }

  if (task.type === 'thinking_heads') {
    const bubbles = (task.viewpoints || [])
      .map(
        (v, idx) => {
          const cleanName = String(v.name || '').replace(/^Person\s+[AB]\s*:\s*/i, '').trim();
          return `
          <div class="ks2-ans-head-bubble">
            <div class="ks2-ans-head-title">
              <i class="fa-solid fa-comment-dots"></i>
              <span>${idx === 0 ? 'Person A' : 'Person B'}: ${escHtml(cleanName)}</span>
            </div>
            <div>&ldquo;${escHtml(v.text)}&rdquo;</div>
          </div>
        `;
        },
      )
      .join('');
    return `<div class="ks2-ans-heads-grid">${bubbles}</div>`;
  }

  if (task.type === 'big_question' || task.isSpineBigQuestion) {
    const terms = task.wordBank || task.keyTerms || [];
    return `<div class="ks2-ans-wagoll">${highlightTermsInEscapedText(task.modelAnswer, terms)}</div>`;
  }

  return `<p style="margin: 0; line-height: 1.62;">${escHtml(task.modelAnswer)}</p>`;
}

function normalizeChronoText(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function buildStepModelButtonHtml(modelText) {
  const txt = String(modelText || '').trim();
  if (!txt) return '';
  return `
    <div>
      <button type="button" class="ks2-step-model-btn" data-open="0" onclick="window.toggleKs2StepModel && window.toggleKs2StepModel(this)">
        <i class="fa-solid fa-eye"></i> Show Model
      </button>
      <div class="ks2-step-model-drawer" hidden>${escHtml(txt)}</div>
    </div>
  `;
}

function buildTaskVisualInlineHtml(task) {
  if ((task.type === 'visual_investigation' || task.type === 'investigation') && task.visualSvgUrl) {
    return `
      <div class="ks2-visual-row">
        <div class="ks2-visual-frame ks2-visual-svg">
          <img src="${escHtml(getAssetUrl(task.visualSvgUrl))}" alt="${escHtml(task.visualCaption || task.title)}" loading="lazy" decoding="async" data-action="open-modal" data-src="${escHtml(getAssetUrl(task.visualSvgUrl))}" title="Click to enlarge diagram" />
          ${task.visualCaption ? `<div class="ks2-visual-cap"><strong>Diagram Clue:</strong> ${escHtml(task.visualCaption)} <span style="color:#0284c7;font-weight:700;">(Click image to zoom)</span></div>` : ''}
        </div>
      </div>
    `;
  }
  const hasPrimary = Boolean(task.sourceImage);
  const hasSecondary = Boolean(task.sourceImage2);
  if (!hasPrimary && !hasSecondary) return '';
  const cards = [];
  if (hasSecondary) {
    cards.push(`
      <div class="ks2-visual-frame">
        <img src="${escHtml(getAssetUrl(task.sourceImage2))}" alt="${escHtml(task.sourceAlt2 || task.sourceCaption2 || 'Primary Source A')}" loading="lazy" decoding="async" data-action="open-modal" data-src="${escHtml(getAssetUrl(task.sourceImage2))}" title="Click to enlarge source" />
        ${task.sourceCaption2 ? `<div class="ks2-visual-cap">${escHtml(task.sourceCaption2)}</div>` : ''}
      </div>
    `);
  }
  if (hasPrimary) {
    cards.push(`
      <div class="ks2-visual-frame">
        <img src="${escHtml(getAssetUrl(task.sourceImage))}" alt="${escHtml(task.sourceAlt || task.sourceCaption || task.title)}" loading="lazy" decoding="async" data-action="open-modal" data-src="${escHtml(getAssetUrl(task.sourceImage))}" title="Click to enlarge source" />
        ${task.sourceCaption ? `<div class="ks2-visual-cap">${escHtml(task.sourceCaption)}${task.sourceClue ? `<br><span style="color:#78350f;">${escHtml(task.sourceClue)}</span>` : ''}</div>` : ''}
      </div>
    `);
  }
  return `<div class="ks2-visual-row">${cards.join('')}</div>`;
}

function buildProjectorVisualExtractHtml(task) {
  if ((task.type === 'visual_investigation' || task.type === 'investigation') && task.visualSvgUrl) {
    return `
      <div class="proj-ks2-visual" style="display:flex;flex-direction:column;align-items:center;gap:10px;background:#ffffff;border:2px solid #cbd5e1;border-radius:12px;padding:14px;color:#0f172a;">
        <img src="${escHtml(getAssetUrl(task.visualSvgUrl))}" alt="${escHtml(task.visualCaption || task.title)}" loading="lazy" decoding="async" style="max-height:360px;max-width:100%;object-fit:contain;background:#ffffff;" />
        ${task.visualCaption ? `<div style="font-family:'Lexend',sans-serif;font-size:0.95rem;font-weight:700;color:#1e293b;text-align:center;">${escHtml(task.visualCaption)}</div>` : ''}
      </div>
    `;
  }
  if (task.sourceImage || task.sourceImage2) {
    const blocks = [];
    if (task.sourceImage2) {
      blocks.push(`
        <div style="flex:1 1 260px;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#0f172a;">
          <img src="${escHtml(getAssetUrl(task.sourceImage2))}" alt="${escHtml(task.sourceAlt2 || task.sourceCaption2 || 'Source A')}" loading="lazy" decoding="async" style="max-height:280px;max-width:100%;object-fit:contain;" />
          ${task.sourceCaption2 ? `<div style="font-family:'Lexend',sans-serif;font-size:0.86rem;line-height:1.4;color:#334155;">${escHtml(task.sourceCaption2)}</div>` : ''}
        </div>
      `);
    }
    if (task.sourceImage) {
      blocks.push(`
        <div style="flex:1 1 260px;background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#0f172a;">
          <img src="${escHtml(getAssetUrl(task.sourceImage))}" alt="${escHtml(task.sourceAlt || task.sourceCaption || 'Primary Evidence')}" loading="lazy" decoding="async" style="max-height:280px;max-width:100%;object-fit:contain;" />
          ${task.sourceCaption ? `<div style="font-family:'Lexend',sans-serif;font-size:0.86rem;line-height:1.4;color:#334155;">${escHtml(task.sourceCaption)}</div>` : ''}
        </div>
      `);
    }
    return `<div class="proj-ks2-visual" style="display:flex;flex-wrap:wrap;gap:12px;align-items:stretch;">${blocks.join('')}</div>`;
  }
  return task.sourceCaption || '';
}

function buildIllustratedPromptHtml(task, uid) {
  let html = buildTaskVisualInlineHtml(task);

  if (task.sourceCaption && !task.sourceImage && !task.sourceImage2) {
    html += `<div class="ks2-task-caption-note"><strong>Primary Evidence:</strong> ${escHtml(task.sourceCaption)}${task.sourceClue ? `<br><span style="color: #78350f;">${escHtml(task.sourceClue)}</span>` : ''}</div>`;
  }

  if (task.type === 'source_detective_multi' && Array.isArray(task.subQuestions)) {
    html += `
      <div class="ks2-task-prompt-card">
        ${task.subQuestions.map((q, i) => `<div style="margin-bottom: ${i === 0 ? '6px' : '0'};"><strong>${i + 1}.</strong> ${escHtml(q)}</div>`).join('')}
      </div>
    `;
  } else if (task.type === 'chronology') {
    const evOrder = Array.isArray(task.eventOrder) && task.eventOrder.length === 4 ? task.eventOrder : null;
    const expectedMap = {};
    (task.chronoOrder || []).forEach((c) => {
      expectedMap[normalizeChronoText(c.text)] = Number(c.num);
    });
    html += `
      <div class="ks2-task-prompt-card" id="ks2-chrono-${uid}">
        <div style="font-weight: 700; margin-bottom: 4px;">${escHtml(task.prompt)}</div>
        <div style="font-size: 0.78rem; color: #475569; margin-bottom: 8px;">Tap each box in chronological order from <strong>1 (Earliest)</strong> to <strong>4 (Latest)</strong>, then tap <strong>Check Order</strong>.</div>
        <div class="ks2-chrono-prompts">
          ${(task.events || [])
            .map(
              (ev, evIdx) => {
                const want = (evOrder && Number(evOrder[evIdx])) || Number(expectedMap[normalizeChronoText(ev)] || 0);
                return `
                <button type="button" class="ks2-chrono-prompt-row ks2-chrono-interactive-btn" data-order="0" data-want="${want}" onclick="window.cycleKs2ChronoItem && window.cycleKs2ChronoItem(this)">
                  <span class="ks2-chrono-blank-box" aria-hidden="true">?</span>
                  <span>${escHtml(ev)}</span>
                </button>
              `;
              },
            )
            .join('')}
        </div>
        <div class="ks2-chrono-controls">
          <button type="button" class="ks2-chrono-check-btn" onclick="window.checkKs2ChronoOrder && window.checkKs2ChronoOrder('${uid}')">
            <i class="fa-solid fa-check"></i> Check Order
          </button>
          <button type="button" class="ks2-chrono-reset-btn" onclick="window.resetKs2ChronoOrder && window.resetKs2ChronoOrder('${uid}')">
            <i class="fa-solid fa-rotate-left"></i> Reset
          </button>
          <span id="ks2-chrono-feedback-${uid}" class="ks2-chrono-feedback" aria-live="polite"></span>
        </div>
        ${task.quickExplainPrompt ? `<div style="margin-top: 9px; font-size: 0.88rem;"><strong>2b. Quick Explain:</strong> ${escHtml(task.quickExplainPrompt)}</div>` : ''}
      </div>
    `;
  } else if (task.type === 'timeline_3step') {
    const stepAns = Array.isArray(task.stepAnswers) ? task.stepAnswers : [];
    html += `
      <div class="ks2-ans-timeline-grid" style="margin-bottom: 10px;">
        ${(task.steps || [])
          .map(
            (st, idx) => `
              <div style="background: #ffffff; border: 1px solid #cbd5e1; border-top: 3px solid #0284c7; border-radius: 8px; padding: 9px 11px; font-family: 'Lexend', 'Segoe UI', Arial, sans-serif; font-size: 0.85rem; line-height: 1.45;">
                <div style="font-size: 0.7rem; font-weight: 800; color: #0369a1; text-transform: uppercase;">${escHtml(st.badge)}</div>
                <div style="font-weight: 800; color: #0f172a; margin: 2px 0;">${escHtml(st.title)}</div>
                <div style="color: #475569; margin-bottom: 5px;">${escHtml(st.desc)}</div>
                <div style="font-weight: 600; color: #0f172a;">${escHtml(st.prompt)}</div>
                ${buildStepModelButtonHtml(stepAns[idx] && stepAns[idx].text)}
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  } else if (task.type === 'visual_investigation') {
    const ansParts = Array.isArray(task.answerParts) ? task.answerParts : [];
    html += `
      <div class="ks2-ans-timeline-grid" style="margin-bottom: 10px;">
        ${(task.ledgerItems || [])
          .map(
            (item, idx) => `
              <div style="background: #ffffff; border: 1px solid #cbd5e1; border-left: 3.5px solid #0284c7; border-radius: 7px; padding: 8px 11px; font-family: 'Lexend', 'Segoe UI', Arial, sans-serif; font-size: 0.85rem; line-height: 1.45;">
                <div style="font-weight: 800; color: #0f172a;">${idx + 1}. ${escHtml(item.title)}</div>
                <div style="color: #334155; margin-top: 2px;">${escHtml(item.prompt)}</div>
                ${buildStepModelButtonHtml(ansParts[idx] && ansParts[idx].text)}
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  } else if (task.type === 'thinking_heads') {
    const vps = Array.isArray(task.viewpoints) ? task.viewpoints : [];
    html += `
      <div class="ks2-ans-heads-grid" style="margin-bottom: 10px;">
        ${(task.personas || [])
          .map(
            (p, idx) => {
              const cleanName = String(p.name || '').replace(/^Person\s+[AB]\s*:\s*/i, '').trim();
              return `
              <div style="background: #fdf2f8; border: 1px solid #fbcfe8; border-radius: 8px; padding: 9px 12px; font-family: 'Lexend', 'Segoe UI', Arial, sans-serif; font-size: 0.86rem; line-height: 1.48;">
                <div style="font-weight: 800; color: #9d174d; margin-bottom: 3px;">${idx === 0 ? 'Person A' : 'Person B'}: ${escHtml(cleanName)}</div>
                <div style="color: #334155;">${escHtml(p.prompt)}</div>
                ${p.starter ? `<div class="ks2-head-starter-pill"><strong>Starter:</strong> &ldquo;${escHtml(p.starter)}&rdquo;</div>` : ''}
                ${buildStepModelButtonHtml(vps[idx] && vps[idx].text)}
              </div>
            `;
            },
          )
          .join('')}
      </div>
    `;
  } else {
    html += `
      <div class="ks2-task-prompt-card">
        <strong>${escHtml(task.prompt)}</strong>
      </div>
    `;
  }

  return html;
}

function buildProjectorQuestionText(task) {
  if (task.type === 'source_detective_multi' && Array.isArray(task.subQuestions)) {
    return `${task.title}\n${task.subQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
  }
  if (task.type === 'chronology') {
    const evs = (task.events || []).map((e) => `• ${e}`).join('\n');
    return `${task.prompt}\n${evs}${task.quickExplainPrompt ? `\n2b. Quick Explain: ${task.quickExplainPrompt}` : ''}`;
  }
  if (task.type === 'timeline_3step') {
    return `${task.title}\n${(task.steps || []).map((s) => `${s.badge} (${s.title}): ${s.prompt}`).join('\n')}`;
  }
  if (task.type === 'visual_investigation') {
    return `${task.title}\n${(task.ledgerItems || []).map((it, i) => `${i + 1}. ${it.title}: ${it.prompt}`).join('\n')}`;
  }
  if (task.type === 'thinking_heads') {
    return `${task.title}\n${(task.personas || []).map((p, i) => `${i === 0 ? 'Person A' : 'Person B'} (${p.name}): ${p.prompt}`).join('\n')}`;
  }
  return task.prompt || task.question || task.title;
}

function buildIllustratedStripHtml(unitId, lesson, lessonEntry, task, tIdx) {
  const uid = `ks2ill_${String(lesson.id || lessonEntry.lessonId).replace(/[^a-zA-Z0-9_-]/g, '_')}_t${tIdx + 1}`;
  const mins = task.taskNum === 5 ? 8 : 5;
  const wordBank = Array.isArray(task.wordBank) ? task.wordBank : [];
  const hasStarter = Boolean(task.starter);

  const wbBtnHtml =
    wordBank.length > 0
      ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ks3-wb-${uid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
      : '';
  const starterBtnHtml = hasStarter
    ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ks3-scaf-${uid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> Sentence Starter <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
    : '';

  const wbDrawerHtml =
    wordBank.length > 0
      ? `<div id="ks3-wb-${uid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;">
          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
            <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">Historian Word Bank:</span>
            <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
            ${wordBank.map((w) => renderSpeakableVocabChipHTML(w, lesson)).join('')}
          </div>
        </div>`
      : '';

  const starterDrawerHtml = hasStarter
    ? `<div id="ks3-scaf-${uid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 11px 14px; margin-top: 8px; font-size: 0.9rem; color: #1e293b; line-height: 1.5;">
        <strong style="color: #1d4ed8;">Sentence Starter:</strong> <em>&ldquo;${escHtml(task.starter)}&rdquo;</em>
      </div>`
    : '';

  const modelInnerHtml = buildModelAnswerInnerHtml(task);
  const modelBoxHtml = `
    <div id="ks2-model-${uid}" class="scaffold-box model-box" style="display: none; margin-top: 8px; padding: 14px 16px; background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #16a34a; border-radius: 6px; font-size: 0.94rem; color: #1e293b; line-height: 1.6;">
      <div style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #15803d; margin-bottom: 8px; display: inline-flex; align-items: center; gap: 6px;">
        <i class="fa-solid fa-circle-check"></i> Model Answer &bull; Green-Pen Check
      </div>
      ${modelInnerHtml}
    </div>
  `;

  const previewText =
    task.type === 'big_question' || task.type === 'investigation' || task.type === 'source_detective'
      ? task.prompt
      : task.title;

  return {
    projectorConfig: {
      uid,
      data: {
        id: uid,
        qCode: `Task ${task.taskNum}`,
        type: task.badge,
        marksDisplay: `${task.side} • Illustrated Workbook`,
        targetMins: mins,
        inWorkbook: true,
        mockTitle: `Illustrated Workbook (${lessonEntry.bookletSpread})`,
        questionText: buildProjectorQuestionText(task),
        preserveLineBreaks: true,
        starterHtml: hasStarter ? `<strong>Sentence Starter:</strong> <em>&ldquo;${escHtml(task.starter)}&rdquo;</em>` : '',
        wordBank,
        sourceExtract: buildProjectorVisualExtractHtml(task),
        stimulus: [],
        modelAnswerHtml: modelInnerHtml,
        projectorFooter: 'Key Stage 2 History &bull; Illustrated Pupil Workbook &bull; HistoryStep',
      },
    },
    html: `
      <details class="wb-question-strip wb-thin-strip wb-strip-green">
        <summary>
          <div class="wb-strip-left">
            <span class="wb-origin-pill wb-origin-green">
              <i class="fa-solid fa-file-lines"></i> ${escHtml(task.side)}
            </span>
            <span class="wb-tariff-pill">Task ${task.taskNum}</span>
            <span class="wb-stem-preview wb-strip-stem">${escHtml(previewText)}</span>
          </div>
          <div class="wb-strip-right">
            <span class="wb-mins-pill"><i class="fa-regular fa-clock"></i> ${mins}m</span>
            <span class="wb-strip-toggle-txt">
              <span class="wb-lbl-closed">Open</span><span class="wb-lbl-open">Close</span>
              <i class="fa-solid fa-chevron-down wb-strip-caret"></i>
            </span>
          </div>
        </summary>
        <div class="wb-strip-body">
          ${buildIllustratedPromptHtml(task, uid)}
          <div class="wb-unified-control-bar no-print" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-top: 2px;">
            <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px;">
              ${wbBtnHtml}
              ${starterBtnHtml}
            </div>
            <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-left: auto;">
              <button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="toggle-element" data-target-id="ks2-model-${uid}" title="Reveal Model Answer" style="background: #f0fdf4; color: #166534; border: 1.5px solid #86efac; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-eye" style="color: #16a34a;"></i> Reveal Answer</button>
              <button type="button" onclick="window.toggleExamCardTimer('${uid}', ${mins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${mins}m)
              </button>
              <button type="button" onclick="window.openExamCardProjector('${uid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
              </button>
            </div>
          </div>
          ${wbDrawerHtml}
          ${starterDrawerHtml}
          ${renderInlineTaskTimerBarHTML(uid, mins)}
          ${modelBoxHtml}
        </div>
      </details>
    `,
  };
}

function resolveLessonEntry(unitJson, lesson, currentIndex) {
  if (!unitJson || !unitJson.lessons) return null;
  if (lesson && lesson.id && unitJson.lessons[lesson.id]) {
    return unitJson.lessons[lesson.id];
  }
  const fallbackKey = `lesson_${(Number(currentIndex) || 0) + 1}`;
  return unitJson.lessons[fallbackKey] || null;
}

function renderStationInner(unitId, lesson, currentIndex, unitJson) {
  injectKs2WorkbookStationStyles();
  const lessonEntry = resolveLessonEntry(unitJson, lesson, currentIndex);
  if (!lessonEntry) return { html: '', projectorItems: [] };

  const illTasks = (lessonEntry.illustrated && lessonEntry.illustrated.tasks) || [];
  const illBuilt = illTasks.map((t, i) => buildIllustratedStripHtml(unitId, lesson, lessonEntry, t, i));
  const projectorItems = illBuilt.map((b) => b.projectorConfig);

  const allowFullPdfs = canAccessUnitPdfs(unitId);
  const loosePdfLink = lessonEntry.looseWorksheetPdfUrl
    ? `<a class="ks2-wb-pdf-link" href="${escHtml(resolvePdfUrl(lessonEntry.looseWorksheetPdfUrl))}" target="_blank" rel="noopener"><i class="fa-regular fa-file-pdf"></i> Open Loose Lesson PDF</a>`
    : '';
  const fullPdfLink =
    allowFullPdfs && unitJson.illustratedPdfUrl
      ? `<a class="ks2-wb-pdf-link" href="${escHtml(resolvePdfUrl(unitJson.illustratedPdfUrl))}" target="_blank" rel="noopener"><i class="fa-solid fa-book"></i> Full Illustrated PDF</a>`
      : '';

  const illSubbar = `
    <div class="ks2-wb-subbar">
      <span class="ks2-wb-ref-pill">
        <i class="fa-solid fa-book-open" style="color: #059669;"></i>
        Full Booklet: ${escHtml(lessonEntry.bookletSpread)} &bull; Loose Worksheet: 2-sided A4
      </span>
      ${
        loosePdfLink || fullPdfLink
          ? `<span class="ks2-wb-pdf-links no-print">
        ${loosePdfLink}
        ${fullPdfLink}
      </span>`
          : ''
      }
    </div>
  `;

  const html = `
    <div class="wb-station-header">
      <div style="display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto;">
        <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
          <div style="width: 34px; height: 34px; border-radius: 8px; background: #10b981; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.98rem; flex-shrink: 0; box-shadow: 0 2px 5px rgba(16, 185, 129, 0.25);">
            <i class="fa-solid fa-book-open"></i>
          </div>
          <div style="min-width: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.05rem; font-weight: 800; color: #0f172a; line-height: 1.2;">Historian Writing Challenges &bull; Key Stage 2</div>
            <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">Synced 1:1 with your printed Lesson Worksheet &amp; Illustrated Workbook &mdash; open any task for visual clues, word banks, starters, timers &amp; model answers</div>
          </div>
        </div>
      </div>
      <div class="wb-station-actions" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex-shrink: 1; min-width: 0; max-width: 100%;">
        <button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="reveal-all-models" style="padding: 5px 10px; font-size: 0.78rem;"><i class="fa-solid fa-magnifying-glass"></i> Reveal Models</button>
        <button type="button" onclick="window.toggleAllWorkbookStrips && window.toggleAllWorkbookStrips(this)" aria-expanded="false" style="background: #ffffff; color: #334155; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 10px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
          <i class="fa-solid fa-expand"></i> Expand All
        </button>
      </div>
    </div>

    <div id="ks2-wb-panel-illustrated" class="wb-strips-stack">
      ${illSubbar}
      ${illBuilt.map((b) => b.html).join('')}
    </div>
  `;

  return { html, projectorItems };
}

async function fetchKs2WorkbookTasks(unitId) {
  if (ks2WbUnitCache.has(unitId)) return ks2WbUnitCache.get(unitId);
  if (ks2WbPendingFetches.has(unitId)) return ks2WbPendingFetches.get(unitId);

  const p = fetch(`/data/ks2_workbook_tasks/${encodeURIComponent(unitId)}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((json) => {
      ks2WbUnitCache.set(unitId, json);
      ks2WbPendingFetches.delete(unitId);
      return json;
    })
    .catch((err) => {
      ks2WbPendingFetches.delete(unitId);
      throw err;
    });

  ks2WbPendingFetches.set(unitId, p);
  return p;
}

export function renderKs2WorkbookStationPlaceholder(unitId, lesson, currentIndex, emitWbStylesOnce) {
  const styles = typeof emitWbStylesOnce === 'function' ? emitWbStylesOnce() : '';
  if (ks2WbUnitCache.has(unitId)) {
    const unitJson = ks2WbUnitCache.get(unitId);
    const { html } = renderStationInner(unitId, lesson, currentIndex, unitJson);
    if (html) {
      return `
        ${styles}
        <div class="wb-unified-station phase-card" data-ks2-wb-mount="true" data-unit-id="${escHtml(unitId)}" data-lesson-id="${escHtml(lesson?.id || `lesson_${currentIndex + 1}`)}" data-hydrated="1">
          ${html}
        </div>
      `;
    }
  }

  return `
    ${styles}
    <div class="wb-unified-station phase-card" data-ks2-wb-mount="true" data-unit-id="${escHtml(unitId)}" data-lesson-id="${escHtml(lesson?.id || `lesson_${currentIndex + 1}`)}" data-hydrated="0">
      <div class="wb-station-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 34px; height: 34px; border-radius: 8px; background: #10b981; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.98rem;">
            <i class="fa-solid fa-book-open"></i>
          </div>
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.05rem; font-weight: 800; color: #0f172a;">Historian Writing Challenges &bull; Key Stage 2</div>
            <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">Loading Illustrated Workbook tasks&hellip;</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function hydrateKs2WorkbookStation(contentArea, unitId, lesson, currentIndex) {
  if (!contentArea || !unitId) return;
  const mount = contentArea.querySelector('.wb-unified-station[data-ks2-wb-mount="true"]');
  if (!mount) return;

  try {
    const unitJson = await fetchKs2WorkbookTasks(unitId);
    if (!mount.isConnected) return;
    const { html, projectorItems } = renderStationInner(unitId, lesson, currentIndex, unitJson);
    if (mount.dataset.hydrated !== '1' && html) {
      mount.innerHTML = html;
      mount.dataset.hydrated = '1';
    }
    projectorItems.forEach((item) => {
      registerUnifiedExamQuestion(item.uid, item.data);
    });
  } catch (err) {
    console.warn('[ks2_workbook_station] Could not load workbook tasks sidecar:', err);
  }
}

if (typeof window !== 'undefined') {
  window.toggleKs2StepModel = function toggleKs2StepModel(btn) {
    if (!btn) return;
    const card = btn.parentElement;
    const drawer = card && card.querySelector('.ks2-step-model-drawer');
    if (!drawer) return;
    const opening = drawer.hasAttribute('hidden');
    if (opening) {
      drawer.removeAttribute('hidden');
      btn.setAttribute('data-open', '1');
      btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i> Hide Model';
    } else {
      drawer.setAttribute('hidden', '');
      btn.setAttribute('data-open', '0');
      btn.innerHTML = '<i class="fa-solid fa-eye"></i> Show Model';
    }
  };

  window.cycleKs2ChronoItem = function cycleKs2ChronoItem(btn) {
    if (!btn) return;
    const wrap = btn.closest('[id^="ks2-chrono-"]');
    if (!wrap) return;
    const box = btn.querySelector('.ks2-chrono-blank-box');
    const cur = Number(btn.getAttribute('data-order') || '0');
    const allBtns = [...wrap.querySelectorAll('.ks2-chrono-interactive-btn')];
    allBtns.forEach((b) => b.classList.remove('is-correct', 'is-wrong'));
    const fb = wrap.querySelector('.ks2-chrono-feedback');
    if (fb) fb.textContent = '';

    if (cur > 0) {
      btn.setAttribute('data-order', '0');
      if (box) box.textContent = '?';
      return;
    }
    const used = new Set(allBtns.map((b) => Number(b.getAttribute('data-order') || '0')).filter((n) => n > 0));
    let nextNum = 1;
    while (used.has(nextNum) && nextNum <= allBtns.length) nextNum++;
    if (nextNum > allBtns.length) nextNum = 1;
    btn.setAttribute('data-order', String(nextNum));
    if (box) box.textContent = String(nextNum);
  };

  window.checkKs2ChronoOrder = function checkKs2ChronoOrder(uid) {
    const wrap = document.getElementById(`ks2-chrono-${uid}`);
    const fb = document.getElementById(`ks2-chrono-feedback-${uid}`);
    if (!wrap || !fb) return;
    const btns = [...wrap.querySelectorAll('.ks2-chrono-interactive-btn')];
    let correct = 0;
    btns.forEach((b) => {
      b.classList.remove('is-correct', 'is-wrong');
      const got = Number(b.getAttribute('data-order') || '0');
      const want = Number(b.getAttribute('data-want') || '0');
      if (got > 0 && got === want) {
        correct++;
        b.classList.add('is-correct');
      } else {
        b.classList.add('is-wrong');
      }
    });
    fb.style.color = correct === btns.length ? '#15803d' : '#b45309';
    fb.textContent = correct === btns.length ? `All ${btns.length} in order!` : `${correct} / ${btns.length} right — tap to adjust!`;
  };

  window.resetKs2ChronoOrder = function resetKs2ChronoOrder(uid) {
    const wrap = document.getElementById(`ks2-chrono-${uid}`);
    const fb = document.getElementById(`ks2-chrono-feedback-${uid}`);
    if (!wrap) return;
    wrap.querySelectorAll('.ks2-chrono-interactive-btn').forEach((b) => {
      b.setAttribute('data-order', '0');
      b.classList.remove('is-correct', 'is-wrong');
      const box = b.querySelector('.ks2-chrono-blank-box');
      if (box) box.textContent = '?';
    });
    if (fb) fb.textContent = '';
  };
}
