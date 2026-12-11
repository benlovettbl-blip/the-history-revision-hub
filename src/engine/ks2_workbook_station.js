/**
 * src/engine/ks2_workbook_station.js
 *
 * Unified 2-Tab Key Stage 2 Pupil Workbook Station:
 *  - Tab 1 (Default): Illustrated Workbook (Tasks 1–5, synced 1:1 to `pupil_workbook.html`)
 *  - Tab 2: Spine Workbook (B&W • Tasks 1–2, synced 1:1 to `pupil_workbook_spine.html`)
 *
 * Driven by `/data/ks2_workbook_tasks/<unitId>.json` across all 12 KS2 units (77 lessons).
 */

import {
  registerUnifiedExamQuestion,
  renderInlineTaskTimerBarHTML,
} from './lesson_exam_practice_panel.js';
import { renderSpeakableVocabChipHTML } from './lesson_renderer_helpers.js';

const KS2_WB_TAB_STORAGE_KEY = 'hrh_ks2_wb_tab';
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

function getSavedKs2WorkbookTab() {
  try {
    return typeof localStorage !== 'undefined' &&
      localStorage.getItem(KS2_WB_TAB_STORAGE_KEY) === 'spine'
      ? 'spine'
      : 'illustrated';
  } catch {
    return 'illustrated';
  }
}

function saveKs2WorkbookTab(tabKey) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(KS2_WB_TAB_STORAGE_KEY, tabKey === 'spine' ? 'spine' : 'illustrated');
    }
  } catch {}
}

function injectKs2WorkbookStationStyles() {
  if (typeof document === 'undefined' || document.getElementById('ks2-wb-station-styles')) return;
  const style = document.createElement('style');
  style.id = 'ks2-wb-station-styles';
  style.textContent = `
    .wb-strips-stack[hidden],
    #ks2-wb-panel-illustrated[hidden],
    #ks2-wb-panel-spine[hidden] {
      display: none !important;
    }
    .ks2-wb-tabs {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 4px;
      background: #e2e8f0;
      border-radius: 10px;
      margin-top: 8px;
    }
    .ks2-wb-tab {
      border: 1px solid transparent;
      background: transparent;
      color: #334155;
      font-family: 'Inter', sans-serif;
      font-size: 0.8rem;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: 7px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    }
    .ks2-wb-tab:hover {
      background: rgba(255, 255, 255, 0.7);
      color: #0f172a;
    }
    .ks2-wb-tab.is-active {
      background: #ffffff;
      color: #065f46;
      border-color: #a7f3d0;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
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
      font-size: 0.94rem;
      line-height: 1.5;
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

function buildIllustratedPromptHtml(task) {
  let html = '';

  if (task.sourceCaption) {
    html += `<div class="ks2-task-caption-note"><strong>Primary Evidence:</strong> ${escHtml(task.sourceCaption)}${task.sourceClue ? `<br><span style="color: #78350f;">${escHtml(task.sourceClue)}</span>` : ''}</div>`;
  }

  if (task.type === 'source_detective_multi' && Array.isArray(task.subQuestions)) {
    html += `
      <div class="ks2-task-prompt-card">
        ${task.subQuestions.map((q, i) => `<div style="margin-bottom: ${i === 0 ? '6px' : '0'};"><strong>${i + 1}.</strong> ${escHtml(q)}</div>`).join('')}
      </div>
    `;
  } else if (task.type === 'chronology') {
    html += `
      <div class="ks2-task-prompt-card">
        <div style="font-weight: 700; margin-bottom: 6px;">${escHtml(task.prompt)}</div>
        <div class="ks2-chrono-prompts">
          ${(task.events || [])
            .map(
              (ev) => `
                <div class="ks2-chrono-prompt-row">
                  <span class="ks2-chrono-blank-box" aria-hidden="true"></span>
                  <span>${escHtml(ev)}</span>
                </div>
              `,
            )
            .join('')}
        </div>
        ${task.quickExplainPrompt ? `<div style="margin-top: 8px; font-size: 0.88rem;"><strong>2b. Quick Explain:</strong> ${escHtml(task.quickExplainPrompt)}</div>` : ''}
      </div>
    `;
  } else if (task.type === 'timeline_3step') {
    html += `
      <div class="ks2-ans-timeline-grid" style="margin-bottom: 10px;">
        ${(task.steps || [])
          .map(
            (st) => `
              <div style="background: #ffffff; border: 1px solid #cbd5e1; border-top: 3px solid #0284c7; border-radius: 8px; padding: 9px 11px; font-size: 0.85rem; line-height: 1.42;">
                <div style="font-family: 'Inter', sans-serif; font-size: 0.7rem; font-weight: 800; color: #0369a1; text-transform: uppercase;">${escHtml(st.badge)}</div>
                <div style="font-weight: 800; color: #0f172a; margin: 2px 0;">${escHtml(st.title)}</div>
                <div style="color: #475569; margin-bottom: 5px;">${escHtml(st.desc)}</div>
                <div style="font-weight: 600; color: #0f172a;">${escHtml(st.prompt)}</div>
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  } else if (task.type === 'visual_investigation') {
    html += `
      <div class="ks2-ans-timeline-grid" style="margin-bottom: 10px;">
        ${(task.ledgerItems || [])
          .map(
            (item, idx) => `
              <div style="background: #ffffff; border: 1px solid #cbd5e1; border-left: 3.5px solid #0284c7; border-radius: 7px; padding: 8px 11px; font-size: 0.85rem; line-height: 1.42;">
                <div style="font-weight: 800; color: #0f172a;">${idx + 1}. ${escHtml(item.title)}</div>
                <div style="color: #334155; margin-top: 2px;">${escHtml(item.prompt)}</div>
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  } else if (task.type === 'thinking_heads') {
    html += `
      <div class="ks2-ans-heads-grid" style="margin-bottom: 10px;">
        ${(task.personas || [])
          .map(
            (p, idx) => {
              const cleanName = String(p.name || '').replace(/^Person\s+[AB]\s*:\s*/i, '').trim();
              return `
              <div style="background: #fdf2f8; border: 1px solid #fbcfe8; border-radius: 8px; padding: 9px 12px; font-size: 0.86rem; line-height: 1.45;">
                <div style="font-weight: 800; color: #9d174d; margin-bottom: 3px;">${idx === 0 ? 'Person A' : 'Person B'}: ${escHtml(cleanName)}</div>
                <div style="color: #334155;">${escHtml(p.prompt)}</div>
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
        sourceExtract: task.sourceCaption || '',
        stimulus: [],
        modelAnswerHtml: modelInnerHtml,
        projectorFooter: 'Key Stage 2 History &bull; Illustrated Pupil Workbook &bull; The History Revision Hub',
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
          ${buildIllustratedPromptHtml(task)}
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

function buildSpineStripHtml(unitId, lesson, lessonEntry, task, tIdx) {
  const uid = `ks2sp_${String(lesson.id || lessonEntry.lessonId).replace(/[^a-zA-Z0-9_-]/g, '_')}_t${tIdx + 1}`;
  const mins = tIdx === 1 ? 8 : 6;
  const keyTerms = Array.isArray(task.keyTerms) ? task.keyTerms : [];
  const hasConnectives = Boolean(task.connectives);
  const spineMeta = lessonEntry.spine || {};

  const ktBtnHtml =
    keyTerms.length > 0
      ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ks3-wb-${uid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Key Terms <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
      : '';
  const connBtnHtml = hasConnectives
    ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ks3-scaf-${uid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> Connectives <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>`
    : '';

  const ktDrawerHtml =
    keyTerms.length > 0
      ? `<div id="ks3-wb-${uid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;">
          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
            <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">Key Terms:</span>
            <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
            ${keyTerms.map((w) => renderSpeakableVocabChipHTML(w, lesson)).join('')}
          </div>
        </div>`
      : '';

  const connDrawerHtml = hasConnectives
    ? `<div id="ks3-scaf-${uid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 11px 14px; margin-top: 8px; font-size: 0.9rem; color: #1e293b; line-height: 1.5;">
        <strong style="color: #1d4ed8;">Helpful Connectives:</strong> <em>${escHtml(task.connectives)}</em>
      </div>`
    : '';

  const modelInnerHtml = buildModelAnswerInnerHtml({
    ...task,
    isSpineBigQuestion: true,
    keyTerms,
  });

  const modelBoxHtml = `
    <div id="ks2-model-${uid}" class="scaffold-box model-box" style="display: none; margin-top: 8px; padding: 14px 16px; background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #16a34a; border-radius: 6px; font-size: 0.94rem; color: #1e293b; line-height: 1.6;">
      <div style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #15803d; margin-bottom: 8px; display: inline-flex; align-items: center; gap: 6px;">
        <i class="fa-solid fa-circle-check"></i> Model Answer &bull; Green-Pen Check
      </div>
      ${modelInnerHtml}
    </div>
  `;

  return {
    projectorConfig: {
      uid,
      data: {
        id: uid,
        qCode: `Task ${task.taskNum}`,
        type: task.badge || 'Structured Paragraph',
        marksDisplay: `${spineMeta.rectoPageLabel || 'Right Page'} • B&W Spine Workbook`,
        targetMins: mins,
        inWorkbook: true,
        mockTitle: `Spine Workbook (${spineMeta.spreadLabel || 'Right Page'})`,
        questionText: task.question,
        starterHtml: hasConnectives ? `<strong>Helpful Connectives:</strong> <em>${escHtml(task.connectives)}</em>` : '',
        wordBank: keyTerms,
        sourceExtract: '',
        stimulus: [],
        modelAnswerHtml: modelInnerHtml,
        projectorFooter: 'Key Stage 2 History &bull; Structured Spine Workbook &bull; The History Revision Hub',
      },
    },
    html: `
      <details class="wb-question-strip wb-thin-strip wb-strip-green">
        <summary>
          <div class="wb-strip-left">
            <span class="wb-origin-pill wb-origin-green">
              <i class="fa-solid fa-book-open"></i> Right Page
            </span>
            <span class="wb-tariff-pill">Task ${task.taskNum}</span>
            <span class="wb-stem-preview wb-strip-stem">${escHtml(task.question)}</span>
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
          <div class="ks2-task-prompt-card">
            <div style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #0369a1; text-transform: uppercase; margin-bottom: 4px;">${escHtml(task.title)} &bull; ${escHtml(task.badge)}</div>
            <div style="color: #334155; font-size: 0.9rem;">Write your response on the lined section of <strong>${escHtml(spineMeta.rectoPageLabel || 'Right Page')}</strong> in your B&amp;W Spine Workbook, using the Key Terms &amp; Connectives below before green-pen checking.</div>
          </div>
          <div class="wb-unified-control-bar no-print" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-top: 2px;">
            <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px;">
              ${ktBtnHtml}
              ${connBtnHtml}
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
          ${ktDrawerHtml}
          ${connDrawerHtml}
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

  const activeTab = getSavedKs2WorkbookTab();
  const isIllActive = activeTab !== 'spine';
  const illTasks = (lessonEntry.illustrated && lessonEntry.illustrated.tasks) || [];
  const spTasks = (lessonEntry.spine && lessonEntry.spine.tasks) || [];

  const illBuilt = illTasks.map((t, i) => buildIllustratedStripHtml(unitId, lesson, lessonEntry, t, i));
  const spBuilt = spTasks.map((t, i) => buildSpineStripHtml(unitId, lesson, lessonEntry, t, i));
  const projectorItems = [
    ...illBuilt.map((b) => b.projectorConfig),
    ...spBuilt.map((b) => b.projectorConfig),
  ];

  const illSubbar = `
    <div class="ks2-wb-subbar">
      <span class="ks2-wb-ref-pill">
        <i class="fa-solid fa-book-open" style="color: #059669;"></i>
        Full Booklet: ${escHtml(lessonEntry.bookletSpread)} &bull; Loose Worksheet: 2-sided A4
      </span>
      <span class="ks2-wb-pdf-links no-print">
        ${lessonEntry.looseWorksheetPdfUrl ? `<a class="ks2-wb-pdf-link" href="${escHtml(lessonEntry.looseWorksheetPdfUrl)}" target="_blank" rel="noopener"><i class="fa-regular fa-file-pdf"></i> Open Loose Lesson PDF</a>` : ''}
        ${unitJson.illustratedPdfUrl ? `<a class="ks2-wb-pdf-link" href="${escHtml(unitJson.illustratedPdfUrl)}" target="_blank" rel="noopener"><i class="fa-solid fa-book"></i> Full Illustrated PDF</a>` : ''}
      </span>
    </div>
  `;

  const spSpread = (lessonEntry.spine && lessonEntry.spine.spreadLabel) || '';
  const spSubbar = `
    <div class="ks2-wb-subbar">
      <span class="ks2-wb-ref-pill">
        <i class="fa-solid fa-table-columns" style="color: #0f172a;"></i>
        B&amp;W Spine Booklet: ${escHtml(spSpread || '2-Page Spread')} &bull; 2 Structured Paragraphs
      </span>
      <span class="ks2-wb-pdf-links no-print">
        ${unitJson.spinePdfUrl ? `<a class="ks2-wb-pdf-link" href="${escHtml(unitJson.spinePdfUrl)}" target="_blank" rel="noopener"><i class="fa-regular fa-file-pdf"></i> Open Spine Booklet PDF</a>` : ''}
      </span>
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
            <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">Choose your printed workbook below, then open any task for word banks, starters, timers &amp; model answers</div>
          </div>
        </div>
        <div class="ks2-wb-tabs" role="tablist" aria-label="KS2 Pupil Workbook Edition">
          <button type="button" role="tab" id="ks2-wb-tab-illustrated" aria-selected="${isIllActive ? 'true' : 'false'}" aria-controls="ks2-wb-panel-illustrated" class="ks2-wb-tab ${isIllActive ? 'is-active' : ''}" onclick="window.switchKs2WorkbookTab && window.switchKs2WorkbookTab('illustrated', this)">
            <i class="fa-solid fa-images"></i> Illustrated Workbook (Tasks 1–5)
          </button>
          <button type="button" role="tab" id="ks2-wb-tab-spine" aria-selected="${!isIllActive ? 'true' : 'false'}" aria-controls="ks2-wb-panel-spine" class="ks2-wb-tab ${!isIllActive ? 'is-active' : ''}" onclick="window.switchKs2WorkbookTab && window.switchKs2WorkbookTab('spine', this)">
            <i class="fa-solid fa-align-left"></i> Spine Workbook (B&amp;W &bull; Tasks 1–2)
          </button>
        </div>
      </div>
      <div class="wb-station-actions" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex-shrink: 1; min-width: 0; max-width: 100%;">
        <button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="reveal-all-models" style="padding: 5px 10px; font-size: 0.78rem;"><i class="fa-solid fa-magnifying-glass"></i> Reveal Models</button>
        <button type="button" onclick="window.toggleAllWorkbookStrips && window.toggleAllWorkbookStrips(this)" aria-expanded="false" style="background: #ffffff; color: #334155; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 10px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
          <i class="fa-solid fa-expand"></i> Expand All
        </button>
      </div>
    </div>

    <div id="ks2-wb-panel-illustrated" role="tabpanel" aria-labelledby="ks2-wb-tab-illustrated" class="wb-strips-stack" ${isIllActive ? '' : 'hidden'}>
      ${illSubbar}
      ${illBuilt.map((b) => b.html).join('')}
    </div>

    <div id="ks2-wb-panel-spine" role="tabpanel" aria-labelledby="ks2-wb-tab-spine" class="wb-strips-stack" ${!isIllActive ? '' : 'hidden'}>
      ${spSubbar}
      ${spBuilt.map((b) => b.html).join('')}
    </div>
  `;

  return { html, projectorItems };
}

if (typeof window !== 'undefined') {
  window.switchKs2WorkbookTab = function (tabKey, btn) {
    const normalized = tabKey === 'spine' ? 'spine' : 'illustrated';
    saveKs2WorkbookTab(normalized);
    const station = btn ? btn.closest('.wb-unified-station') : document.querySelector('.wb-unified-station[data-ks2-wb-mount="true"]');
    if (!station) return;

    const illPanel = station.querySelector('#ks2-wb-panel-illustrated');
    const spPanel = station.querySelector('#ks2-wb-panel-spine');
    const illTab = station.querySelector('#ks2-wb-tab-illustrated');
    const spTab = station.querySelector('#ks2-wb-tab-spine');

    if (illPanel) illPanel.hidden = normalized !== 'illustrated';
    if (spPanel) spPanel.hidden = normalized !== 'spine';
    if (illTab) {
      illTab.classList.toggle('is-active', normalized === 'illustrated');
      illTab.setAttribute('aria-selected', normalized === 'illustrated' ? 'true' : 'false');
    }
    if (spTab) {
      spTab.classList.toggle('is-active', normalized === 'spine');
      spTab.setAttribute('aria-selected', normalized === 'spine' ? 'true' : 'false');
    }

    // Sync Expand All & Reveal Models button state with the newly visible panel
    const activePanel = normalized === 'spine' ? spPanel : illPanel;
    const expandBtn = station.querySelector('[onclick*="toggleAllWorkbookStrips"]');
    if (expandBtn && activePanel) {
      const strips = Array.from(activePanel.querySelectorAll('details.wb-question-strip'));
      const allOpen = strips.length > 0 && strips.every((d) => d.open);
      expandBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
      expandBtn.innerHTML = allOpen
        ? '<i class="fa-solid fa-compress" aria-hidden="true"></i> Collapse All'
        : '<i class="fa-solid fa-expand" aria-hidden="true"></i> Expand All';
    }
    const revealAllBtn = station.querySelector('[data-action="reveal-all-models"]');
    if (revealAllBtn && activePanel) {
      const boxes = Array.from(activePanel.querySelectorAll('.model-box'));
      const allShown = boxes.length > 0 && boxes.every((b) => b.style.display === 'block');
      revealAllBtn.innerHTML = allShown
        ? '<i class="fa-solid fa-eye-slash"></i> Hide Models'
        : '<i class="fa-solid fa-eye"></i> Reveal Models';
    }
  };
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
            <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">Loading Illustrated Workbook &amp; Spine tasks&hellip;</div>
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
