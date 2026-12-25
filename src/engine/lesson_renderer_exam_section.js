import { getAssetUrl } from './assets.js';
import { getCanonicalGcsePaperCode } from './lesson_exam_practice_panel.js';
import {
  cleanStemForStripSummary,
  renderSpeakableVocabChipHTML,
} from './lesson_renderer_helpers.js';
import { renderStage5ExamSection } from './stage5_exam_renderer.js';
import { isExerciseBookMode } from './school_config.js';

/**
 * Render the Stage-5 Exam Practice / Workbook Task section for a lesson.
 * Delegates to the shared board-config-driven `stage5_exam_renderer.js` component.
 * @param {object} ctx
 * @returns {string}
 */
export function renderLessonExamPracticeSection(ctx) {
  return renderStage5ExamSection(ctx);
}

/**
 * Render the post-exam GCSE / Extended / Extracted workbook task section for a lesson.
 * @param {object} ctx
 * @returns {string}
 */
export function renderLessonPostExamTasksSection(ctx) {
  const {
    lesson,
    unitId,
    currentIndex,
    shouldRenderGcseTask,
    hasUnrenderedExtendedQuestion,
    extractedExamTasks,
    emitWbStylesOnce,
    formatBold,
    formatQuestion,
  } = ctx;

  let html = '';
  const exerciseBookOn = isExerciseBookMode(unitId);

  if (
    shouldRenderGcseTask ||
    hasUnrenderedExtendedQuestion ||
    extractedExamTasks.length > 0
  ) {
    const gcseStripItems = [];
    let gcseHtml = '';

    if (hasUnrenderedExtendedQuestion) {
      let hintsHtml = '';
      if (lesson.extended.hints && lesson.extended.hints.length > 0) {
        hintsHtml = `<div style="margin-top: 15px; padding: 10px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px;"><strong style="color: #d97706;">Hints &amp; Structure Guide:</strong><ul style="margin: 5px 0 0 0; padding-left: 20px; color: #92400e;">${lesson.extended.hints.map((h) => `<li>${formatBold(h)}</li>`).join('')}</ul></div>`;
      }
      if (
        lesson.extended.teacher_guidance &&
        lesson.extended.teacher_guidance.tiered_stems &&
        lesson.extended.teacher_guidance.tiered_stems.length > 0
      ) {
        hintsHtml += `
          <div style="margin-top: 12px; padding: 12px 16px; background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 6px;">
            <strong style="color: #166534; display: flex; align-items: center; gap: 8px; font-size: 0.95rem;">
              <i class="fa-solid fa-pen-fancy"></i> Sentence Starters:
            </strong>
            <ul style="margin: 8px 0 0 0; padding-left: 20px; color: #15803d; line-height: 1.6; font-size: 0.92rem;">
              ${lesson.extended.teacher_guidance.tiered_stems.map((s) => `<li>${formatBold(s)}</li>`).join('')}
            </ul>
          </div>`;
      }

      let wordBankHtml = '';
      if (lesson.extended.word_bank && lesson.extended.word_bank.length > 0) {
        wordBankHtml = `
          <div style="margin-top: 12px; padding: 10px 14px; background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 6px;">
            <strong style="color: #166534; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 6px;">
              Key Word Bank:
            </strong>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${lesson.extended.word_bank.map((w) => renderSpeakableVocabChipHTML(w, lesson, { interactive: false })).join('')}
            </div>
          </div>
        `;
      }

      let connectivesHtml = '';
      if (lesson.extended.connective_bank && lesson.extended.connective_bank.length > 0) {
        connectivesHtml = `
          <div style="margin-top: 10px; padding: 10px 14px; background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 6px;">
            <strong style="color: #1e40af; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px;">
              Causal Connective Bank:
            </strong>
            <div style="font-size: 0.85rem; color: #1e3a8a; font-style: italic; line-height: 1.5;">
              ${lesson.extended.connective_bank.map((c) => `&ldquo;${c}&rdquo;`).join(' &bull; ')}
            </div>
          </div>
        `;
      }

      let startersHtml = '';
      const extStartersArr = Array.isArray(lesson.extended.sentence_starters)
        ? lesson.extended.sentence_starters
        : typeof lesson.extended.sentence_starters === 'string' && lesson.extended.sentence_starters.trim()
          ? [lesson.extended.sentence_starters.trim()]
          : [];
      if (extStartersArr.length > 0) {
        startersHtml = `
          <div style="margin-top: 10px; padding: 10px 14px; background: #faf5ff; border: 1.5px solid #d8b4fe; border-radius: 6px;">
            <strong style="color: #6b21a8; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 6px;">
              Model Sentence Starters:
            </strong>
            <ul style="margin: 0; padding-left: 20px; font-size: 0.88rem; color: #581c87; line-height: 1.5;">
              ${extStartersArr.map((st) => `<li><em>"${st}"</em></li>`).join('')}
            </ul>
          </div>
        `;
      }

      let sourceHtml = '';
      if (lesson.extended.source_a || lesson.extended.source_b) {
        sourceHtml = `<div style="display: flex; flex-wrap: wrap; gap: 20px; margin: 15px 0;">`;
        if (lesson.extended.source_a) {
          const prov =
            typeof lesson.extended.source_a === 'string' ? '' : lesson.extended.source_a.provenance;
          const content =
            typeof lesson.extended.source_a === 'string'
              ? lesson.extended.source_a
              : lesson.extended.source_a.content;
          const isImageA =
            typeof content === 'string' &&
            (content.toLowerCase().endsWith('.png') ||
              content.toLowerCase().endsWith('.jpg') ||
              content.toLowerCase().endsWith('.jpeg') ||
              content.toLowerCase().endsWith('.webp'));
          const renderedA = isImageA
            ? `<div style="text-align: center;"><img src="${getAssetUrl(content)}" loading="lazy" decoding="async" style="max-width: 100%; max-height: 480px; object-fit: contain; border-radius: 6px; border: 1.5px solid #cbd5e1;" alt="Source A"></div>`
            : content.replace(/\n/g, '<br>');
          sourceHtml += `
               <div style="flex: 1 1 250px; display: flex; flex-direction: column; font-size: 0.95rem; line-height: 1.5;">
                 <strong style="color: #1e3a8a; display: block; margin-bottom: 8px; font-size: 1.1rem;">Source A</strong>
                 ${prov ? `<span style="color: #334155; display: block; margin-bottom: 15px; font-style: italic;">${prov}</span>` : ''}
                 <div style="border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 20px; background: #ffffff; color: #0f172a; flex-grow: 1;">
                   ${renderedA}
                 </div>
               </div>`;
        }
        if (lesson.extended.source_b) {
          const prov =
            typeof lesson.extended.source_b === 'string' ? '' : lesson.extended.source_b.provenance;
          const content =
            typeof lesson.extended.source_b === 'string'
              ? lesson.extended.source_b
              : lesson.extended.source_b.content;
          const isImageB =
            typeof content === 'string' &&
            (content.toLowerCase().endsWith('.png') ||
              content.toLowerCase().endsWith('.jpg') ||
              content.toLowerCase().endsWith('.jpeg') ||
              content.toLowerCase().endsWith('.webp'));
          const renderedB = isImageB
            ? `<div style="text-align: center;"><img src="${getAssetUrl(content)}" loading="lazy" decoding="async" style="max-width: 100%; max-height: 480px; object-fit: contain; border-radius: 6px; border: 1.5px solid #cbd5e1;" alt="Source B"></div>`
            : content.replace(/\n/g, '<br>');
          sourceHtml += `
               <div style="flex: 1 1 250px; display: flex; flex-direction: column; font-size: 0.95rem; line-height: 1.5;">
                 <strong style="color: #1e3a8a; display: block; margin-bottom: 8px; font-size: 1.1rem;">Source B</strong>
                 ${prov ? `<span style="color: #334155; display: block; margin-bottom: 15px; font-style: italic;">${prov}</span>` : ''}
                 <div style="border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 20px; background: #ffffff; color: #0f172a; flex-grow: 1;">
                   ${renderedB}
                 </div>
               </div>`;
        }
        sourceHtml += `</div>`;
        if (lesson.extended.provenance_clue) {
          sourceHtml += `<details style="margin-top: 15px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; overflow: hidden;">
              <summary style="padding: 12px; cursor: pointer; color: #166534; font-weight: bold; list-style: none;">
                <i class="fa-solid fa-magnifying-glass" style="margin-right: 5px;"></i> Click to Reveal Provenance Scaffolding Clues
              </summary>
              <div style="padding: 0 12px 12px 12px; color: #15803d; border-top: 1px solid #bbf7d0; margin-top: 5px; padding-top: 12px;">
                ${lesson.extended.provenance_clue}
              </div>
            </details>`;
        }
      }

      gcseStripItems.push({
        tariffTag:
          lesson.extended.title && /map\s*task/i.test(lesson.extended.title)
            ? 'Map Task 1'
            : 'Task 1',
        stemPreview: cleanStemForStripSummary(
          lesson.extended.title || lesson.extended.question || 'Workbook Activity 1',
        ),
        bodyHtml: `
          <div class="do-now-card" style="background: #ffffff; border: 1px solid #e2e8f0; margin-bottom: 0;">
            <div style="font-weight: 700; margin-bottom: 12px; font-size: 1.06rem; color: #0f172a;">
              ${lesson.extended.qNum ? `Q${lesson.extended.qNum}. ` : ''}${formatQuestion(lesson.extended.question, !lesson.extended.qNum)}
              <span style="display: inline-flex; vertical-align: middle; gap: 6px;">
                ${lesson.extended.model || lesson.extended.model_answer || lesson.extended.answer ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-icon-only btn-pedagogy-model" title="Reveal Model Answer" data-action="toggle-element" data-target-id="extended-model-${lesson.id}"><i class="fa-solid fa-eye"></i></button>` : ''}
                ${lesson.extended.answer_image ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" title="Reveal Reference Map" data-action="toggle-element" data-target-id="extended-map-answer-${lesson.id}"><i class="fa-solid fa-map-location-dot"></i> Reveal Reference Map</button>` : ''}
                ${lesson.extended.title && lesson.extended.title.toLowerCase().includes('map task') ? `<button class="btn btn-pedagogy btn-pedagogy-sm" style="background: #0284c7; color: #ffffff; border: 1px solid #0369a1;" title="Interactive Classroom Map" data-action="toggle-element" data-target-id="extended-map-interactive-${lesson.id}"><i class="fa-solid fa-earth-americas"></i> Interactive Classroom Map</button>` : ''}
              </span>
            </div>
            ${sourceHtml}
            ${(() => {
              const extUid = `ext_${String(lesson.id || currentIndex).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
              const hasExtWb =
                Array.isArray(lesson.extended.word_bank) && lesson.extended.word_bank.length > 0;
              const extScafBody = `${startersHtml}${connectivesHtml}${hintsHtml}`.trim();
              const hasExtScaf = Boolean(extScafBody);
              if (!hasExtWb && !hasExtScaf) return '';
              return `
                <div class="no-print" style="margin: 10px 0 6px 0;">
                  <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
                    ${hasExtWb ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ext-wb-${extUid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>` : ''}
                    ${hasExtScaf ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ext-scaf-${extUid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> Sentence Starters <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>` : ''}
                  </div>
                  ${
                    hasExtWb
                      ? `<div id="ext-wb-${extUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;">
                          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
                            <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">Key Word Bank:</span>
                            <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
                          </div>
                          <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                            ${lesson.extended.word_bank.map((w) => renderSpeakableVocabChipHTML(w, lesson)).join('')}
                          </div>
                        </div>`
                      : ''
                  }
                  ${
                    hasExtScaf
                      ? `<div id="ext-scaf-${extUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 12px 14px; margin-top: 8px;">${extScafBody}</div>`
                      : ''
                  }
                </div>
              `;
            })()}
            ${lesson.extended.answer_image
          ? `
              <div id="extended-map-answer-${lesson.id}" class="scaffold-box model-box" style="display:none; margin-top: 15px; border: 2px solid #16a34a; border-radius: 8px; padding: 15px; background: #f0fdf4;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <strong style="color: #166534; font-size: 1.05rem;"><i class="fa-solid fa-circle-check"></i> Authoritative Reference Map (CIA World Factbook):</strong>
                  <a href="https://www.google.com/maps/@31.2,35.2,6z" target="_blank" rel="noopener noreferrer" style="font-size: 0.85rem; color: #166534; font-weight: 600; text-decoration: none; background: #dcfce7; padding: 3px 8px; border-radius: 4px; border: 1px solid #86efac;">
                    <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Google Maps Satellite
                  </a>
                </div>
                <div style="text-align: center;"><img src="${getAssetUrl(lesson.extended.answer_image)}" loading="lazy" fetchpriority="low" decoding="async" style="max-width: 100%; max-height: 520px; object-fit: contain; border-radius: 6px; border: 1px solid #86efac;" /></div>
              </div>
            `
          : ''
        }
            ${lesson.extended.title && lesson.extended.title.toLowerCase().includes('map task')
          ? `
              <div id="extended-map-interactive-${lesson.id}" style="display:none; margin-top: 15px; border: 2px solid #0284c7; border-radius: 8px; padding: 15px; background: #f0f9ff;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
                  <strong style="color: #0369a1; font-size: 1.05rem;"><i class="fa-solid fa-earth-americas"></i> Interactive Whiteboard Explorer (Middle East):</strong>
                </div>
                <p style="font-size: 0.85rem; color: #475569; margin: 0 0 12px 0;">Open an external map in a new tab to inspect national borders, the Suez Canal, Straits of Tiran, Jerusalem, and regional waterways during classroom discussion:</p>
                <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                  <a href="https://www.openstreetmap.org/#map=6/31.5/35.0" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 7px; font-size: 0.88rem; color: #ffffff; font-weight: 700; text-decoration: none; background: #0369a1; padding: 8px 14px; border-radius: 6px;">
                    <i class="fa-solid fa-map" aria-hidden="true"></i> OpenStreetMap (External Site)
                  </a>
                  <a href="https://www.google.com/maps/@31.2,35.2,6z" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 7px; font-size: 0.88rem; color: #0284c7; font-weight: 700; text-decoration: none; background: #e0f2fe; padding: 8px 14px; border-radius: 6px; border: 1px solid #7dd3fc;">
                    <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Google Maps (External Site)
                  </a>
                </div>
              </div>
            `
          : ''
        }
            <textarea class="student-answer-input" style="min-height: 160px;" placeholder="Write your extended response here..." oninput="window.updateProgress && window.updateProgress()"></textarea>
            ${lesson.extended.model || lesson.extended.model_answer || lesson.extended.answer ? `<div id="extended-model-${lesson.id}" class="scaffold-box model-box" style="display:none; margin-top: 15px;">${formatBold(lesson.extended.model || lesson.extended.model_answer || lesson.extended.answer)}</div>` : ''}
          </div>
        `,
      });
    }

    // Note: lesson.secondary_map is now rendered inside the single unified Workbook & Exam Practice station above.

    if (shouldRenderGcseTask) {
      if (lesson.gcse_task.tasks) {
        lesson.gcse_task.tasks.forEach((task, tIdx) => {
          const taskPrompt = task.stem || task.text || task.question || '';
          const taskModel = task.model_answer || task.model || '';
          const isUtility =
            (task.tariff && task.tariff.includes('2(a)')) || /utility|how useful/i.test(taskPrompt);
          const isFollowUp =
            (task.tariff && task.tariff.includes('2(b)')) ||
            /follow up/i.test(taskPrompt) ||
            !!task.table;

          let matrixHtml = '';
          if (isUtility) {
            matrixHtml = `
              <!-- 3-Step Utility Planning Matrix: Content • Provenance • Limitations -->
              <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; margin: 12px 0 14px 0;">
                <div style="font-weight: 700; font-size: 0.85rem; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                  <i class="fa-solid fa-table-columns"></i> 3-Step Utility Planning Matrix: Content &bull; Provenance &bull; Limitations
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
                  <div style="background: #ffffff; border: 1px solid #94a3b8; border-top: 3px solid #1e3a8a; border-radius: 6px; padding: 10px;">
                    <strong style="color: #1e3a8a; font-size: 0.84rem; display: block; margin-bottom: 4px;">1. CONTENT &amp; UTILITY</strong>
                    <div style="font-size: 0.8rem; color: #475569; line-height: 1.4;">Analyse what specific historical details the source reveals about the enquiry topic and corroborate with facts.</div>
                  </div>
                  <div style="background: #ffffff; border: 1px solid #94a3b8; border-top: 3px solid #1e3a8a; border-radius: 6px; padding: 10px;">
                    <strong style="color: #1e3a8a; font-size: 0.84rem; display: block; margin-bottom: 4px;">2. PROVENANCE &amp; MOTIVE</strong>
                    <div style="font-size: 0.8rem; color: #475569; line-height: 1.4;">Evaluate the author, origin, date, and purpose of the source to judge its reliability and typicality.</div>
                  </div>
                  <div style="background: #ffffff; border: 1px solid #94a3b8; border-top: 3px solid #1e3a8a; border-radius: 6px; padding: 10px;">
                    <strong style="color: #1e3a8a; font-size: 0.84rem; display: block; margin-bottom: 4px;">3. CONTEXT &amp; LIMITATIONS</strong>
                    <div style="font-size: 0.8rem; color: #475569; line-height: 1.4;">Cross-reference with own contextual knowledge to identify what crucial aspects the source omits.</div>
                  </div>
                </div>
              </div>
            `;
          }

          let tableHtml = '';
          if (task.table && Array.isArray(task.table)) {
            tableHtml = `
              <div style="margin: 12px 0 14px 0; overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse; border: 1.5px solid #0f172a; font-size: 0.88rem; background: #ffffff;">
                  <thead>
                    <tr style="background: #0f172a; color: #ffffff;">
                      <th style="padding: 8px 12px; text-align: left; width: 36%;">Official Prompt</th>
                      <th style="padding: 8px 12px; text-align: left;">Your Response / Target Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${task.table
                .map(
                  (row, rIdx) => `
                      <tr style="border-bottom: 1px solid #cbd5e1;">
                        <td style="padding: 8px 12px; font-weight: 700; background: #f8fafc; border-right: 1.5px solid #0f172a;">${row.row}</td>
                        <td style="padding: 6px 10px;">
                          <input type="text" class="student-answer-input" style="width: 100%; margin: 0; padding: 6px 8px; font-size: 0.86rem;" placeholder="Complete prompt...">
                          ${row.model ? `<div id="row-model-${tIdx}-${rIdx}" class="scaffold-box model-box" style="display:none; margin-top: 6px; font-size: 0.82rem;"><strong>Model:</strong> ${row.model}</div>` : ''}
                        </td>
                      </tr>
                    `,
                )
                .join('')}
                  </tbody>
                </table>
              </div>
            `;
          }

          gcseHtml += `
              <div class="do-now-card" style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; margin-bottom: 20px; padding: 18px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
                  ${task.tariff ? `<span style="background: #1e3a8a; color: #ffffff; font-size: 0.76rem; font-weight: 800; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">${task.tariff}</span>` : ''}
                  <span style="display: inline-flex; vertical-align: middle;">
                    ${taskModel ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-icon-only btn-pedagogy-model" title="Reveal Model Answer" data-action="toggle-element" data-target-id="gcse-model-${tIdx}"><i class="fa-solid fa-eye"></i></button>` : ''}
                  </span>
                </div>
                <div style="font-weight: 700; margin-bottom: 10px; font-size: 1.05rem; color: #0f172a; line-height: 1.45;">
                  ${lesson.gcse_task.qNum && tIdx === 0 ? `Q${lesson.gcse_task.qNum}. ` : ''}${formatQuestion(taskPrompt, !(lesson.gcse_task.qNum && tIdx === 0))}
                </div>
                ${task.provenance_clue
              ? `
                  <div style="padding: 10px 14px; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 4px; font-size: 0.88rem; color: #1e40af; margin: 10px 0 14px 0; line-height: 1.45;">
                    <strong style="color: #1e3a8a;"><i class="fa-solid fa-lightbulb"></i> Provenance Clue:</strong> ${task.provenance_clue}
                  </div>
                `
              : ''
            }
                ${matrixHtml}
                ${tableHtml}
                ${!task.table ? `<textarea class="student-answer-input" style="min-height: ${taskPrompt.includes('12 marks') || taskPrompt.includes('16 marks') ? '200px' : '110px'};" placeholder="Write your examination response here..." oninput="window.updateProgress()"></textarea>` : ''}
                ${taskModel ? `<div id="gcse-model-${tIdx}" class="scaffold-box model-box" style="display:none; margin-top: 15px; padding: 12px 16px; background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 6px; color: #166534; font-size: 0.92rem; line-height: 1.5;">${formatBold(taskModel)}</div>` : ''}
              </div>
            `;
        });
      } else if (lesson.gcse_task.sources) {
        let topicText = lesson.gcse_task.topic || '';
        let isNarrative = topicText.toLowerCase().includes('write a narrative account');

        if (isNarrative) {
          gcseHtml += `<p style="font-weight: bold; font-size: 1.15rem; color: #1e3a8a;">${lesson.gcse_task.qNum ? `Q${lesson.gcse_task.qNum}. ` : ''}${topicText}</p>`;
          gcseHtml += `<p style="font-size: 1rem; color: #475569; margin-bottom: 10px;"><em>Read the historical sources below before writing your narrative account:</em></p>`;
        } else {
          gcseHtml += `<p style="font-weight: bold; font-size: 1.15rem; color: #1e3a8a;">${lesson.gcse_task.qNum ? `Q${lesson.gcse_task.qNum}. ` : ''}How useful are Sources A and B for an enquiry into ${topicText}?</p>`;
        }

        gcseHtml += `<div style="display: flex; gap: 20px; margin-bottom: 20px; flex-wrap: wrap;">`;
        lesson.gcse_task.sources.forEach((srcObj) => {
          gcseHtml += `<div style="flex: 1; min-width: 300px; background: white; border: 1px solid #cbd5e1; padding: 15px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">`;
          if (srcObj.type === 'visual') {
            gcseHtml += `<img src="${getAssetUrl(srcObj.src)}" style="max-width: 100%; max-height: 250px; border-radius: 4px; margin-bottom: 10px;">`;
          } else {
            gcseHtml += `<blockquote style="font-size: 1.05rem; font-style: italic; color: #475569; margin: 0 0 15px 0; border-left: 4px solid #94a3b8; padding-left: 10px;">${formatBold(srcObj.text)}</blockquote>`;
          }
          gcseHtml += `<p style="font-size: 0.95rem; font-weight: bold; color: #334155; margin: 0;">${srcObj.title}</p>`;
          gcseHtml += `</div>`;
        });
        gcseHtml += `</div>`;

        if (lesson.gcse_task.scaffolding && lesson.gcse_task.scaffolding.utility_stems && lesson.gcse_task.scaffolding.utility_stems.length > 0) {
          const sc = lesson.gcse_task.scaffolding;
          gcseHtml += `
            <div class="provenance-scaffold-box" style="margin: 15px 0 20px 0; padding: 14px 18px; background: #fffbeb; border: 1.5px solid #fcd34d; border-left: 5px solid #d97706; border-radius: 6px;">
              <strong style="color: #92400e; display: flex; align-items: center; gap: 8px; font-size: 1rem; margin-bottom: 8px;">
                <i class="fa-solid fa-magnifying-glass"></i> Source Utility Sentence Starters (Edexcel 8-Mark Focus)
              </strong>
              <div>
                <span style="font-weight: 700; color: #b45309; font-size: 0.88rem; text-transform: uppercase; letter-spacing: 0.5px;">Tiered Sentence Starters:</span>
                <ul style="margin: 4px 0 0 0; padding-left: 20px; color: #92400e; font-size: 0.92rem; line-height: 1.5;">
                  ${sc.utility_stems.map((s) => `<li>${formatBold(s)}</li>`).join('')}
                </ul>
              </div>
            </div>
          `;
        }

        let placeholder = isNarrative
          ? 'Write your 8-mark narrative account here...'
          : 'Type your 8-mark utility evaluation here...';
        gcseHtml += `<textarea class="student-answer-input" style="min-height: 200px;" placeholder="${placeholder}" oninput="window.updateProgress()"></textarea>`;

        const gcseModel = lesson.gcse_task.model || lesson.gcse_task.model_answer;
        if (gcseModel) {
          gcseHtml += `<div style="margin-top: 15px;"><button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="toggle-element" data-target-id="gcse-model-src"><i class="fa-solid fa-eye"></i> Reveal Model Answer</button></div>`;
          gcseHtml += `<div id="gcse-model-src" class="scaffold-box model-box" style="display:none; margin-top: 15px;">${formatBold(gcseModel)}</div>`;
        }
      } else if (lesson.gcse_task.question || lesson.gcse_task.prompt) {
        const renderGcseExamCard = (gt, cardSuffix = '') => {
          const qText = gt.question || gt.prompt || '';
          const qNum = gt.qNum ? `Q${gt.qNum}. ` : '';
          const typeStr = (gt.type || '').toLowerCase();
          const isAqaTaskCard = String(unitId || '').startsWith('aqa_');
          let tariffBadge = 'GCSE Exam Practice';
          if (gt.tariff) {
            tariffBadge = gt.tariff;
          } else if (isAqaTaskCard) {
            tariffBadge = getCanonicalGcsePaperCode(unitId);
          } else if (typeStr.includes('12_mark') || qText.includes('12 marks')) {
            tariffBadge = 'Edexcel Paper 1: Explain Why [12 Marks]';
          } else if (
            typeStr.includes('16_mark') ||
            qText.includes('16 marks') ||
            qText.includes('16+4 marks')
          ) {
            tariffBadge = 'Edexcel Paper 1: Evaluative Essay [16+4 Marks]';
          } else if (typeStr.includes('difference') || qText.toLowerCase().includes('different')) {
            tariffBadge = 'Edexcel Paper 1: Explain One Difference [4 Marks]';
          } else if (typeStr.includes('similarity') || qText.toLowerCase().includes('similar')) {
            tariffBadge = 'Edexcel Paper 1: Explain One Similarity [4 Marks]';
          } else if (typeStr.includes('4_mark') || qText.includes('4 marks')) {
            tariffBadge = 'Edexcel GCSE: Explain One Feature [4 Marks]';
          }

          const stimulusList = Array.isArray(gt.stimulus) ? gt.stimulus : [];
          const structureStrip = Array.isArray(gt.structure_strip) ? gt.structure_strip : [];
          const rawConnectives =
            gt.causal_connectives || gt.connective_bank || gt.sentence_stems || gt.stems || [];
          const connectives = Array.isArray(rawConnectives) ? rawConnectives : [];
          const vocabList = Array.isArray(gt.word_bank)
            ? gt.word_bank
            : Array.isArray(gt.vocab_bank)
              ? gt.vocab_bank
              : Array.isArray(lesson.vocab)
                ? lesson.vocab.map((v) => (typeof v === 'object' ? v.term : v)).filter(Boolean)
                : [];
          const modelAns = gt.model_answer || gt.model || '';
          const minHeight =
            typeStr.includes('12_mark') ||
              typeStr.includes('16_mark') ||
              qText.includes('12 marks') ||
              qText.includes('16 marks')
              ? '240px'
              : '140px';
          const cardId = `gcse-model-task-${lesson.id}${cardSuffix ? '-' + cardSuffix : ''}`;

          return `
          <div class="gcse-exam-task-box" style="background: #ffffff; border: 2px solid #1e3a8a; border-radius: 10px; padding: 22px; margin-bottom: 25px; box-shadow: 0 4px 14px rgba(30, 58, 138, 0.08);">
            <!-- Card Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 2px solid #e0f2fe; padding-bottom: 12px; flex-wrap: wrap; gap: 8px;">
              <h4 style="margin: 0; color: #1e3a8a; font-size: 1.18rem; font-weight: 800; display: flex; align-items: center; gap: 8px;">
                <i class="fa-solid fa-book-open" style="color: #2563eb;"></i>
                <span>${qNum}${exerciseBookOn ? 'Exercise Book' : 'Pupil Workbook'} &bull; ${isAqaTaskCard ? 'AQA GCSE Exam Practice' : 'Edexcel Exam Practice'}</span>
              </h4>
              <span style="background: #1e3a8a; color: #ffffff; font-size: 0.75rem; font-weight: 800; padding: 4px 12px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-award" style="color: #93c5fd;"></i> ${tariffBadge}
              </span>
            </div>

            <!-- Question Stem -->
            <div style="background: #f8fafc; border-left: 4px solid #1e3a8a; padding: 14px 18px; border-radius: 6px; margin-bottom: 16px;">
              <div style="font-size: 1.1rem; font-weight: 700; color: #0f172a; line-height: 1.5; margin-bottom: ${stimulusList.length > 0 ? '12px' : '0'};">
                ${formatBold(qText)}
              </div>
              ${stimulusList.length > 0
              ? `
                <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-radius: 6px; padding: 10px 14px;">
                  <div style="font-size: 0.8rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-circle-info" style="color: #3b82f6;"></i> ${isAqaTaskCard ? 'Stimulus Points' : 'Edexcel Stimulus Points'} (You must also use information of your own):
                  </div>
                  <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    ${stimulusList
                .map(
                  (s) =>
                    `<span style="background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; font-size: 0.88rem; font-weight: 600; padding: 4px 10px; border-radius: 4px;">• ${s}</span>`,
                )
                .join('')}
                  </div>
                </div>
              `
              : ''
            }
            </div>

            <!-- Pedagogical Guidance / Clue Box (if present) -->
            ${gt.hint || gt.clue
              ? `
              <div style="margin-bottom: 16px; background: #fffbeb; border: 1.2px solid #fde68a; border-left: 4px solid #f59e0b; border-radius: 6px; padding: 12px 16px;">
                <div style="font-size: 0.8rem; font-weight: 800; text-transform: uppercase; color: #b45309; letter-spacing: 0.5px; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
                  <i class="fa-solid fa-lightbulb" style="color: #f59e0b;"></i> Pedagogical Examination Guidance &amp; Clue:
                </div>
                <div style="font-size: 0.92rem; color: #78350f; line-height: 1.5;">${formatBold(gt.hint || gt.clue)}</div>
              </div>
            `
              : ''
            }

            <!-- Word Bank & Sentence Starters Dropdowns -->
            ${(() => {
              const gtUid = String(cardId).replace(/[^a-zA-Z0-9_-]/g, '_');
              const hasGtWb = vocabList.length > 0;
              const hasGtScaf = structureStrip.length > 0 || connectives.length > 0;
              if (!hasGtWb && !hasGtScaf) return '';
              return `
              <div class="no-print" style="margin-bottom: 14px;">
                <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
                  ${hasGtWb ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="gt-wb-${gtUid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>` : ''}
                  ${hasGtScaf ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="gt-scaf-${gtUid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> Sentence Starters &amp; Structure <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.68rem; opacity: 0.75;"></i></button>` : ''}
                </div>
                ${
                  hasGtWb
                    ? `<div id="gt-wb-${gtUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 11px 14px; margin-top: 8px;">
                        <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
                          <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">GCSE Key Vocabulary Bank:</span>
                          <span style="font-size: 0.72rem; font-weight: 600; color: #64748b;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
                        </div>
                        <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                          ${vocabList.map((w) => renderSpeakableVocabChipHTML(w, lesson)).join('')}
                        </div>
                      </div>`
                    : ''
                }
                ${
                  hasGtScaf
                    ? `<div id="gt-scaf-${gtUid}" class="scaffold-box" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 13px 16px; margin-top: 8px;">
                        ${
                          structureStrip.length > 0
                            ? `<div style="margin-bottom: ${connectives.length > 0 ? '12px' : '0'};">
                                <div style="font-size: 0.8rem; font-weight: 800; text-transform: uppercase; color: #0369a1; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                                  <i class="fa-solid fa-layer-group"></i> Analytical Structure Strip (Paragraph Breakdown):
                                </div>
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px;">
                                  ${structureStrip
                                    .map(
                                      (st, sIdx) => `
                                    <div style="background: #ffffff; border: 1.2px solid #bae6fd; border-radius: 6px; padding: 10px 12px;">
                                      <div style="font-size: 0.8rem; font-weight: 800; color: #0369a1; text-transform: uppercase; margin-bottom: 4px; border-bottom: 1px solid #e0f2fe; padding-bottom: 3px;">
                                        ${st.para || `Paragraph ${sIdx + 1}`}
                                      </div>
                                      <div style="font-size: 0.85rem; color: #1e293b; line-height: 1.4;">
                                        ${st.focus || st.detail || ''}
                                      </div>
                                    </div>
                                  `,
                                    )
                                    .join('')}
                                </div>
                              </div>`
                            : ''
                        }
                        ${
                          connectives.length > 0
                            ? `<div>
                                <div style="font-size: 0.8rem; font-weight: 800; text-transform: uppercase; color: #15803d; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                                  <i class="fa-solid fa-pen-fancy"></i> Causal Connective Bank &amp; Tiered Sentence Starters:
                                </div>
                                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                  ${connectives.map((c) => `<span class="wb-interactive-chip" data-action="toggle-wb-chip" role="button" tabindex="0" title="Tap to cross off once used" style="background: #ffffff; border: 1px solid #86efac; color: #166534; font-size: 0.81rem; font-weight: 600; padding: 3px 9px; border-radius: 12px;">${c}</span>`).join('')}
                                </div>
                              </div>`
                            : ''
                        }
                      </div>`
                    : ''
                }
              </div>`;
            })()}

            <!-- Student Response Textarea (Typing Mode Only) -->
            <div class="laptop-only-response-box" style="margin-bottom: 14px;">
              <label style="display: block; font-size: 0.85rem; font-weight: 700; color: #334155; margin-bottom: 6px;">
                Your Examination Response:
              </label>
              <textarea class="student-answer-input" style="width: 100%; box-sizing: border-box; min-height: ${minHeight}; padding: 12px; border: 1.5px solid #cbd5e1; border-radius: 6px; font-size: 0.95rem; line-height: 1.6; font-family: inherit; resize: vertical;" placeholder="Write your full exam response here..." oninput="if(window.updateProgress) window.updateProgress()"></textarea>
            </div>

            <!-- Model Answer Reveal -->
            ${modelAns
              ? `
              <div style="margin-top: 14px;">
                <button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="toggle-element" data-target-id="${cardId}">
                  <i class="fa-solid fa-eye"></i> Reveal Examiner Model Answer
                </button>
                <div id="${cardId}" class="scaffold-box model-box" style="display:none; margin-top: 14px; background: #f8fafc; border: 1.5px solid #94a3b8; border-radius: 8px; padding: 16px; font-size: 0.95rem; line-height: 1.6; color: #0f172a;">
                  <div style="font-weight: 800; color: #1e3a8a; margin-bottom: 8px; text-transform: uppercase; font-size: 0.82rem; letter-spacing: 0.5px; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-award"></i> Examiner-Grade Model Answer:
                  </div>
                  <div>${formatBold(modelAns)}</div>
                </div>
              </div>
            `
              : ''
            }
          </div>
        `;
        };

        if (lesson.four_mark_task) {
          gcseHtml += renderGcseExamCard(lesson.four_mark_task, 'q3');
        }
        gcseHtml += renderGcseExamCard(lesson.gcse_task, 'q4');
      }
    }

    if (extractedExamTasks.length > 0) {
      extractedExamTasks.forEach((task, tIdx) => {
        gcseHtml += `
            <div class="do-now-card" style="background: #ffffff; border: 1px solid #e2e8f0; margin-bottom: 20px;">
              <div style="font-weight: 700; margin-bottom: 12px; font-size: 1.1rem; color: #0f172a;">
                ${formatQuestion(task.text || task.question)}
                <span style="display: inline-flex; vertical-align: middle;">
                  ${task.model ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-icon-only btn-pedagogy-model" title="Reveal Model Answer" data-action="toggle-element" data-target-id="extracted-model-${tIdx}"><i class="fa-solid fa-eye"></i></button>` : ''}
                </span>
              </div>
              <textarea class="student-answer-input" style="min-height: 200px;" placeholder="Write your response here..." oninput="window.updateProgress()"></textarea>
              ${task.model ? `<div id="extracted-model-${tIdx}" class="scaffold-box model-box" style="display:none; margin-top: 15px;">${formatBold(task.model)}</div>` : ''}
            </div>
          `;
      });
    }
    if (gcseHtml.trim()) {
      gcseStripItems.push({
        tariffTag: `Task ${gcseStripItems.length + 1}`,
        stemPreview: cleanStemForStripSummary(
          lesson.gcse_task?.question ||
            lesson.gcse_task?.prompt ||
            lesson.gcse_task?.topic ||
            extractedExamTasks[0]?.question ||
            (exerciseBookOn ? 'Exam Assessment Practice' : 'Workbook Assessment Practice'),
        ),
        bodyHtml: gcseHtml,
      });
    }

    if (gcseStripItems.length > 0) {
      const stationHeading =
        lesson.extended && lesson.extended.title && /map\s*task/i.test(lesson.extended.title)
          ? exerciseBookOn
            ? 'Lesson Activities &bull; Geographical Foundation'
            : 'Pupil Workbook Activities &bull; Geographical Foundation'
          : exerciseBookOn
            ? 'Lesson Activities &bull; Assessment Practice'
            : 'Pupil Workbook Activities &bull; Assessment Practice';

      html += `
        ${emitWbStylesOnce()}
        <div class="wb-unified-station phase-card">
          <div class="wb-station-header">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 auto;">
              <div style="width: 34px; height: 34px; border-radius: 8px; background: #10b981; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.98rem; flex-shrink: 0; box-shadow: 0 2px 5px rgba(16, 185, 129, 0.25);">
                <i class="fa-solid fa-book-open"></i>
              </div>
              <div style="min-width: 0;">
                <div style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.05rem; font-weight: 800; color: #0f172a; line-height: 1.2;">${stationHeading}</div>
                <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">${exerciseBookOn ? 'Select any activity strip below to open interactive maps, writing space &amp; reference keys' : 'Select any workbook strip below to open interactive maps, writing space &amp; reference keys'}</div>
              </div>
            </div>
            <div class="wb-station-actions" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex-shrink: 1; min-width: 0; max-width: 100%;">
              <span class="wb-origin-pill wb-origin-green">
                <i class="fa-solid fa-book-open"></i> ${gcseStripItems.length} ${exerciseBookOn ? 'Lesson Tasks' : 'in Workbook'}
              </span>
              <button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="reveal-all-models" style="padding: 5px 10px; font-size: 0.78rem;"><i class="fa-solid fa-magnifying-glass"></i> Reveal Models</button>
              <button type="button" onclick="window.toggleAllWorkbookStrips && window.toggleAllWorkbookStrips(this)" style="background: #ffffff; color: #334155; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 10px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid fa-expand"></i> Expand All
              </button>
            </div>
          </div>
          <div class="wb-strips-stack">
            ${gcseStripItems
              .map(
                (st) => `
              <details class="wb-question-strip wb-strip-green">
                <summary>
                  <div class="wb-strip-left">
                    <span class="wb-origin-pill wb-origin-green">
                      <i class="fa-solid fa-book-open"></i> ${exerciseBookOn ? 'Lesson Task' : 'Workbook'}
                    </span>
                    <span class="wb-tariff-pill">${st.tariffTag}</span>
                    <span class="wb-stem-preview">${st.stemPreview}</span>
                  </div>
                  <div class="wb-strip-right">
                    <span class="wb-strip-toggle-txt">
                      <span class="wb-lbl-closed">Open</span><span class="wb-lbl-open">Close</span>
                      <i class="fa-solid fa-chevron-down wb-strip-caret"></i>
                    </span>
                  </div>
                </summary>
                <div class="wb-strip-body">
                  ${st.bodyHtml}
                </div>
              </details>
            `,
              )
              .join('')}
          </div>
        </div>
      `;
    }
  }

  return html;
}
