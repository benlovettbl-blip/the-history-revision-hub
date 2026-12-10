import { getAssetUrl } from './assets.js';
import { WORKBOOK_PAGE_MAP, getWorkbookPageAnchor, getWorkbookTaskAnchor } from './workbook_page_map.js';
import { isStaffModeActive } from '../data/unit_resources_catalog.js';
import { renderKs3ThinkingLabWorkspaceHTML } from './ks3_thinking_lab_preview.js';
import {
  registerUnifiedExamQuestion,
  getCanonicalGcsePaperCode,
  getRecommendedExamMins,
  renderInlineTaskTimerBarHTML,
  renderLevel2ExaminerCapCalloutHTML,
} from './lesson_exam_practice_panel.js';
import { getLessonMockQuestions } from './mock_exam_bank_data.js';
import { isVivaEnabledForSchool } from './school_config.js';
import {
  WEIMAR_WORKBOOK_INTERPRETATIONS,
  buildAqaPeelStampHTML,
  buildFollowUpExamLayoutHTML,
  cleanStemForStripSummary,
  escStimAttr,
  extractEmbeddedStimulusBullets,
  isVocabTermPresentInStimulus,
  parseMockSourceExtractToStimuli,
  renderProjectorPane,
  renderSingleStimulus,
  renderSpeakableVocabChipHTML,
  shortenWorkbookOriginLabel,
} from './lesson_renderer_helpers.js';

/**
 * Render the Exam Practice / Workbook Task section for a lesson.
 * @param {object} ctx
 * @returns {string}
 */
export function renderLessonExamPracticeSection(ctx) {
  const {
    lesson,
    unitId,
    activeUnit,
    currentIndex,
    isGCSE,
    isKs2,
    isKs3,
    isCme,
    hasRenderableTasks,
    preFetchedExtraMocks,
    unifiedMapStripItems,
    emitWbStylesOnce,
    formatBold,
  } = ctx;

  let htmlExamPractice = '';

  if ((lesson.exam_practice || preFetchedExtraMocks.length > 0) && (!isKs3 || !hasRenderableTasks)) {
    let epQuestions = [];
    let epStimulus = [];
    if (Array.isArray(lesson.exam_practice)) {
      epQuestions = lesson.exam_practice;
    } else if (lesson.exam_practice) {
      epQuestions = lesson.exam_practice.questions || [];
      epStimulus = lesson.exam_practice.stimulus || [];
    }

    const normalizedExtraMocks = preFetchedExtraMocks.map((mq, mIdx) => ({
      ...mq,
      _isExtraMock: true,
      id: mq.id || `extra_${lesson?.id || 'l'}_${mIdx}`,
      question: mq.questionText || mq.question || '',
      tariff: mq.type ? `${mq.type} [${mq.marks || 4} marks]` : `${mq.marks || 4} marks`,
      type: mq.type || '',
      marks: mq.marks || 4,
      targetMins:
        mq.targetMins ||
        getRecommendedExamMins(mq.marks, `${mq.type || ''} ${mq.questionText || mq.question || ''}`),
      stimulus: Array.isArray(mq.stimulus) ? mq.stimulus : [],
      sourceExtract: mq.sourceExtract || '',
      model: mq.modelAnswer || mq.model || '',
      model_tiers: mq.model_tiers || null,
      mockTitle: mq.mockTitle || 'Extra Unseen Mock Question',
      paperCode: mq.paperCode || getCanonicalGcsePaperCode(unitId),
      qCode: mq.qCode || '',
      pdfUrl: mq.pdfUrl || '',
    }));

    if (epQuestions.length > 0 || normalizedExtraMocks.length > 0 || unifiedMapStripItems.length > 0) {
      const isKs3Unit = isKs3;

      const practiceHeading = isKs3Unit
        ? 'Pupil Workbook Activities &bull; Key Stage 3'
        : 'Pupil Workbook &amp; GCSE Exam Practice';
      const practiceIcon = isKs3Unit ? 'fa-book-open-reader' : 'fa-graduation-cap';
      const examBoardPrefix = String(unitId || '').startsWith('aqa_')
        ? 'AQA GCSE History'
        : String(unitId || '').startsWith('ocr_')
          ? 'OCR GCSE Ancient History'
          : 'Pearson Edexcel GCSE';
      const paperCodeSub = isGCSE
        ? `${examBoardPrefix} &bull; ${getCanonicalGcsePaperCode(unitId)} &bull; Select any strip to view sources, guidance, timers &amp; model answers`
        : 'Select any workbook strip below to view scaffolding &amp; model answers';

      htmlExamPractice += `
          ${emitWbStylesOnce()}
          <div class="wb-unified-station phase-card">
            <div class="wb-station-header">
              <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 auto;">
                <div style="width: 34px; height: 34px; border-radius: 8px; background: #10b981; color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.98rem; flex-shrink: 0; box-shadow: 0 2px 5px rgba(16, 185, 129, 0.25);">
                  <i class="fa-solid ${practiceIcon}"></i>
                </div>
                <div style="min-width: 0;">
                  <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.05rem; font-weight: 800; color: #0f172a; line-height: 1.2;">${practiceHeading}</div>
                  <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">${paperCodeSub}</div>
                </div>
              </div>
              <div class="wb-station-actions" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex-shrink: 1; min-width: 0; max-width: 100%;">
                __WB_COUNT_PILLS_PLACEHOLDER__
                <button type="button" class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-model" data-action="reveal-all-models" style="padding: 5px 10px; font-size: 0.78rem;"><i class="fa-solid fa-magnifying-glass"></i> Reveal Models</button>
                ${
                  !isKs2 && isVivaEnabledForSchool()
                    ? `<button type="button" class="hh-quick-tip" onclick="window.launchLessonViva && window.launchLessonViva('${lesson.id}')" style="background: #eef2ff; color: #312e81; border: 1.5px solid #a5b4fc; border-radius: 6px; padding: 5px 10px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;" data-hh-tip="Talk through your essay in 90s → get a 1-page plan for next lesson (or type quietly)."><i class="fa-solid fa-microphone" style="color: #4f46e5;"></i> 90s Viva Plan</button>`
                    : ''
                }
                <button type="button" onclick="window.toggleAllWorkbookStrips && window.toggleAllWorkbookStrips(this)" style="background: #ffffff; color: #334155; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 10px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                  <i class="fa-solid fa-expand"></i> Expand All
                </button>
              </div>
            </div>
            <div class="wb-strips-stack">
              ${lesson.workbook_recto ? renderKs3ThinkingLabWorkspaceHTML(lesson, unitId, currentIndex, getWorkbookTaskAnchor(unitId, lesson, currentIndex), isStaffModeActive()) : ''}
        `;
      const isPaper3Weimar =
        (typeof unitId !== 'undefined' &&
          (unitId === 'weimar_nazi_germany' || unitId === 'russia_soviet_union' || unitId === 'maos_china' || unitId === 'germany' || unitId === 'usa')) ||
        (typeof activeUnit !== 'undefined' &&
          activeUnit &&
          (activeUnit.id === 'weimar_nazi_germany' || activeUnit.id === 'russia_soviet_union' || activeUnit.id === 'maos_china' || activeUnit.id === 'usa')) ||
        (typeof window !== 'undefined' &&
          (window.currentUnitId === 'weimar_nazi_germany' ||
            window.currentUnitId === 'russia_soviet_union' ||
            window.currentUnitId === 'maos_china' ||
            window.currentUnitId === 'usa' ||
            (window.location &&
              window.location.search &&
              (window.location.search.includes('weimar_nazi_germany') ||
                window.location.search.includes('russia_soviet_union') ||
                window.location.search.includes('maos_china') ||
                window.location.search.includes('usa')))));

      const getWorkbookTaskMeta = (unitId, lessonId, qObj, qText, qIdx, lesson) => {
        if (qObj && qObj.inWorkbook === true && qObj.workbook_badge) {
          return {
            inWorkbook: true,
            label: qObj.workbook_badge,
            note: qObj.workbook_note || '',
          };
        }
        if (qObj && qObj.inWorkbook === false) {
          return {
            inWorkbook: false,
            label:
              qObj.workbook_badge || 'Digital Interactive Extension • Not in Printed Workbook',
            note: qObj.workbook_note || '',
          };
        }

        const type = (qObj?.type || '').toLowerCase();
        const text = (qText || '').toLowerCase();
        const tariff = (qObj?.tariff || '').toLowerCase();

        // Parse lesson ID format: e.g. "lesson_1_3" -> kt=1, num=3 or "lesson_7" -> kt=1, num=7
        const idMatch = (lessonId || '').match(/lesson_([0-9]+)_([0-9]+)/i);
        const singleMatch = !idMatch ? (lessonId || '').match(/^lesson_([0-9]+)$/i) : null;
        const ktNum = idMatch ? parseInt(idMatch[1], 10) : 1;
        const lNum = idMatch
          ? parseInt(idMatch[2], 10)
          : singleMatch
            ? parseInt(singleMatch[1], 10)
            : 1;

        // 1. EDEXCEL MEDICINE
        if (unitId === 'edexcel_medicine') {
          // Key Topic 5: Western Front (4-page spreads, 28-page saddle stitch booklet)
          // Every lesson (KT5.1–5.6): p.startPg=Notes, p.startPg+1=Q2(a), p.startPg+2=Q2(a) cont. + Q1(a)-(c), p.endPg=2×Q2(b)
          if (ktNum === 5) {
            const startPg = 4 + (lNum - 1) * 4;
            const endPg = startPg + 3;

            if (type.includes('features') || text.includes('describe one feature')) {
              return { inWorkbook: true, label: `In Printed Workbook • Page ${startPg + 2}` };
            }
            if (type.includes('utility') || text.includes('how useful are sources') || text.includes('how useful is source')) {
              return {
                inWorkbook: true,
                label: `In Printed Workbook • Pages ${startPg + 1}–${startPg + 2}`,
              };
            }
            if (type.includes('follow_up') || type.includes('followup') || text.includes('follow up source')) {
              return {
                inWorkbook: true,
                label: `In Printed Workbook • Page ${endPg}`,
              };
            }
            return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}` };
          }

          // Key Topics 1–4: Medieval, Renaissance, 18th/19th, Modern (20-page booklets, 3-page spreads)
          if (ktNum >= 1 && ktNum <= 4) {
            const part1Pg = 4 + (lNum - 1) * 3 + 1;
            const part2Pg = part1Pg + 1;

            if (
              type.includes('similarity') ||
              type.includes('difference') ||
              tariff.includes('4 mark') ||
              type.includes('4m')
            ) {
              return { inWorkbook: true, label: `In Printed Workbook • Page ${part2Pg}` };
            }
            if (
              type.includes('causal') ||
              type.includes('essay') ||
              tariff.includes('12 mark') ||
              tariff.includes('16 mark') ||
              type.includes('12m') ||
              type.includes('16m')
            ) {
              return {
                inWorkbook: true,
                label: `In Printed Workbook • Pages ${part1Pg}–${part2Pg}`,
              };
            }
            return { inWorkbook: true, label: `In Printed Workbook • Pages ${part1Pg}–${part2Pg}` };
          }
        }

        // 2. EARLY ELIZABETHAN ENGLAND (eee — 16-page Golden KT1/KT2/KT3 Booklets)
        if (unitId === 'eee') {
          if (qObj?.workbook_badge) {
            return { inWorkbook: true, label: qObj.workbook_badge };
          }
          const mapEntry =
            WORKBOOK_PAGE_MAP?.eee?.[lessonId] ||
            WORKBOOK_PAGE_MAP?.eee?.[`lesson_${ktNum}_${lNum}`];
          const examPg = mapEntry?.endPage || (lNum === 4 ? 11 : 1 + lNum * 2);
          const booklet = mapEntry?.booklet || `Key Topic ${ktNum} Booklet (16p)`;

          if (qIdx === 1 && (type.includes('feature') || type.includes('2m') || tariff.includes('2 mark'))) {
            return {
              inWorkbook: true,
              label: `In Printed Workbook • Page 13 (${booklet})`,
            };
          }
          return {
            inWorkbook: true,
            label: `In Printed Workbook • Page ${examPg} (${booklet})`,
          };
        }

        // 3. WEIMAR & NAZI GERMANY / RUSSIA & SOVIET UNION / MAO'S CHINA (Paper 3 4-enquiry units)
        if (unitId === 'weimar_nazi_germany' || unitId === 'russia_soviet_union' || unitId === 'maos_china') {
          const mapEntry =
            WORKBOOK_PAGE_MAP?.[unitId]?.[lessonId] ||
            WORKBOOK_PAGE_MAP?.[unitId]?.[`lesson_${ktNum}_${lNum}`];
          const startPg = mapEntry?.page ? mapEntry.page + 1 : 2 + lNum * 3;
          const endPg = mapEntry?.endPage || startPg + 1;
          const booklet = mapEntry?.booklet ? ` (${mapEntry.booklet})` : '';

          if (type.includes('inference') || text.includes('two things you can infer')) {
            return { inWorkbook: true, label: `In Printed Workbook • Page ${endPg}${booklet}` };
          }
          if (
            type.includes('causation') ||
            type.includes('explain_why') ||
            tariff.includes('12 mark') ||
            type.includes('12m')
          ) {
            return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}${booklet}` };
          }
          const isWeimarUtility =
            type.includes('utility') ||
            text.includes('how useful') ||
            /\b3\s*\(\s*a\s*\)/i.test(text);
          if (isWeimarUtility) {
            const isPrintedWeimarQ3a =
              qObj?.inWorkbook === true ||
              (ktNum === 1 && lNum === 2) ||
              (ktNum === 2 && lNum === 3) ||
              (ktNum === 3 && lNum === 3) ||
              (ktNum === 4 && lNum === 3);
            if (isPrintedWeimarQ3a) {
              return {
                inWorkbook: true,
                label: qObj?.workbook_badge || 'In Printed Workbook • Pages 16–17',
              };
            }
            return {
              inWorkbook: false,
              label:
                qObj?.workbook_badge || 'Digital Interactive Extension • Not in Printed Workbook',
              note:
                qObj?.workbook_note ||
                'In the printed pupil workbook, Question 2 (12 marks) is the core causation essay. This 8-mark source utility enquiry is provided as an interactive digital extension.',
            };
          }
          if (type.includes('verdict') || tariff.includes('16 mark') || type.includes('16m')) {
            return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}` };
          }
          if (tariff.includes('4 mark') || type.includes('4m') || type.includes('interp')) {
            return { inWorkbook: true, label: `In Printed Workbook • Page ${endPg}` };
          }
          return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}` };
        }

        // 4. CONFLICT IN THE MIDDLE EAST (cme_new)
        if (unitId === 'cme_new') {
          const mapEntry =
            WORKBOOK_PAGE_MAP?.cme_new?.[lessonId] ||
            WORKBOOK_PAGE_MAP?.cme_new?.[`lesson_${lNum}`] ||
            WORKBOOK_PAGE_MAP?.cme_new?.[`lesson_${ktNum}_${lNum}`];
          const examStartPg =
            mapEntry?.examPage || mapEntry?.endPage || (mapEntry?.page ? mapEntry.page + 1 : 3);
          const booklet = mapEntry?.booklet || 'Key Topic Booklet';
          if (mapEntry?.examEndPage && mapEntry.examEndPage > examStartPg) {
            return {
              inWorkbook: true,
              label: `In Printed Workbook • Pages ${examStartPg}–${mapEntry.examEndPage} (${booklet})`,
            };
          }
          return {
            inWorkbook: true,
            label: `In Printed Workbook • Page ${examStartPg} (${booklet})`,
          };
        }

        // 5. USA: CONFLICT AT HOME AND ABROAD (usa)
        if (unitId === 'usa') {
          const mapEntry =
            WORKBOOK_PAGE_MAP?.usa?.[lessonId] ||
            WORKBOOK_PAGE_MAP?.usa?.[`lesson_${ktNum}_${lNum}`];
          const startPg = mapEntry?.page ? mapEntry.page + 1 : 2 + lNum * 3;
          const endPg = mapEntry?.endPage || startPg + 1;
          const booklet = mapEntry?.booklet ? ` (${mapEntry.booklet})` : '';
          const isUsaUtility =
            type.includes('utility') ||
            text.includes('how useful') ||
            /\b3\s*\(\s*a\s*\)/i.test(text);
          if (isUsaUtility) {
            const isPrintedUsaQ3a =
              qObj?.inWorkbook === true ||
              (ktNum === 1 && lNum === 3) ||
              (ktNum === 2 && lNum === 4) ||
              (ktNum === 3 && lNum === 3) ||
              (ktNum === 4 && lNum === 1);
            if (isPrintedUsaQ3a) {
              return {
                inWorkbook: true,
                label: qObj?.workbook_badge || `In Printed Workbook • Pages 16–17${booklet}`,
              };
            }
            return {
              inWorkbook: false,
              label:
                qObj?.workbook_badge || 'Digital Interactive Extension • Not in Printed Workbook',
              note:
                qObj?.workbook_note ||
                'This 8-mark source utility enquiry is provided as an interactive digital extension alongside the printed Key Topic workbook.',
            };
          }
          if (
            type.includes('interp_diff') ||
            text.includes('give different views') ||
            /\b3\s*\(\s*b\s*\)/i.test(text)
          ) {
            return { inWorkbook: true, label: qObj?.workbook_badge || `In Printed Workbook • Page 17${booklet}` };
          }
          if (
            type.includes('interp_why') ||
            text.includes('suggest one reason') ||
            /\b3\s*\(\s*c\s*\)/i.test(text)
          ) {
            return { inWorkbook: true, label: qObj?.workbook_badge || `In Printed Workbook • Page 18${booklet}` };
          }
          if (
            type.includes('verdict') ||
            tariff.includes('16 mark') ||
            text.includes('how far do you agree') ||
            /\b3\s*\(\s*d\s*\)/i.test(text)
          ) {
            return { inWorkbook: true, label: qObj?.workbook_badge || `In Printed Workbook • Page 19${booklet}` };
          }
          if (tariff.includes('4 mark') || type.includes('inference_4m')) {
            return { inWorkbook: true, label: `In Printed Workbook • Page ${endPg}${booklet}` };
          }
          if (
            tariff.includes('8 mark') ||
            tariff.includes('12 mark') ||
            tariff.includes('16 mark')
          ) {
            return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}${booklet}` };
          }
          return { inWorkbook: true, label: `In Printed Workbook • Pages ${startPg}–${endPg}${booklet}` };
        }

        // 6. COLD WAR & OTHER UNITS WITH COMPANION WORKBOOKS
        if (unitId === 'cold_war') {
          const mapEntry =
            WORKBOOK_PAGE_MAP?.cold_war?.[lessonId] ||
            WORKBOOK_PAGE_MAP?.cold_war?.[`lesson_${lNum}`];
          if (mapEntry?.page) {
            const booklet = mapEntry.booklet || 'Pupil Workbook';
            return {
              inWorkbook: true,
              label: `In Printed Workbook • Page ${mapEntry.page + 1} (${booklet})`,
            };
          }
        }

        const unitsWithWorkbooks = [
          'cold_war',
          'medieval_england',
          'great_war',
          'great_war_part2',
          'industrialisation_and_empire',
          'the_shoah',
          'monarchy_religion_power',
          'first_british_empire',
          'second_british_empire',
          'water_and_sanitation',
          'australia',
          'ks2_romans',
          'ks2_ww2',
        ];

        if (String(unitId || '').startsWith('ocr_')) {
          const isPeriod = unitId === 'ocr_persian_empire' || unitId === 'ocr_foundations_of_rome';
          const posInKt = Math.max(0, (lNum - 1) % 3);
          const qi = typeof qIdx === 'number' ? qIdx : 0;
          let page = null;
          if (isPeriod) {
            if (posInKt === 0 && (qi === 0 || qi === 1)) page = 3;
            else if (posInKt === 1 && qi === 2) page = 5;
            else if (posInKt === 2 && qi === 3) page = 9;
            else if (posInKt === 2 && qi === 4) page = 11;
          } else {
            if (posInKt === 0 && (qi === 0 || qi === 3)) page = 3;
            else if (posInKt === 1 && (qi === 1 || qi === 2)) page = 5;
            else if (posInKt === 2 && (qi === 2 || qi === 3)) page = 9;
            else if (posInKt === 2 && qi === 4) page = 11;
          }
          if (page !== null) {
            return {
              inWorkbook: true,
              label: `In Printed Workbook • Page ${page} (Key Topic ${ktNum} Booklet)`,
            };
          }
          return {
            inWorkbook: false,
            label: 'Digital Interactive Extension • Not in Printed Workbook',
          };
        }

        if (WORKBOOK_PAGE_MAP?.[unitId] || unitsWithWorkbooks.includes(unitId)) {
          const anchor = getWorkbookPageAnchor(unitId, lessonId, Math.max(0, lNum - 1));
          if (anchor?.label) {
            return { inWorkbook: true, label: `In Printed Workbook • ${anchor.label}` };
          }
          return { inWorkbook: true, label: 'In Printed Workbook • Companion Spread' };
        }

        if (qObj && qObj.inWorkbook === true) {
          return {
            inWorkbook: true,
            label: 'In Printed Workbook',
            note: qObj.workbook_note || '',
          };
        }

        return null;
      };

      const validEpStimulus = (epStimulus || []).filter((s) => {
        if (!s) return false;
        const txt = typeof s === 'string' ? s : s.content || s.text || s.extract || '';
        const hasImg = typeof s === 'object' && !!(s.image || s.src || s.image_url || s.asset_path);
        if (/^contemporary archival extract\.?$/i.test(String(txt).trim())) return false;
        return Boolean(String(txt).trim() || hasImg);
      });

      const formatStimulusForProjector = (stimList, opts = {}) => {
        if (opts && Array.isArray(opts.quadSources) && opts.quadSources.length > 0) {
          const topInterps = (stimList || []).slice(0, 2).map(ensureInterpItem).filter(Boolean);
          const botSources = opts.quadSources
            .slice(0, 2)
            .map(ensureSupportSourceItem)
            .filter(Boolean);
          const seamLabel =
            opts.seamMode === 'q3c'
              ? '🔗 Evidence Pairing: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C'
              : '📎 Supporting Enquiry Booklet: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C';
          return `
            <div class="proj-quad-matrix">
              <div class="proj-quad-top">
                ${topInterps.map((st, idx) => renderProjectorPane(st, idx)).join('')}
              </div>
              <div class="proj-quad-seam">
                <span>${seamLabel}</span>
                <button type="button" onclick="window.toggleProjectorQuadSources && window.toggleProjectorQuadSources(this)" style="background: #ffffff; color: #1e3a8a; border: 1px solid #93c5fd; border-radius: 5px; padding: 2px 9px; font-size: 0.76rem; font-weight: 700; cursor: pointer;">Hide Sources B &amp; C ▴</button>
              </div>
              <div class="proj-quad-bottom">
                ${botSources.map((st, idx) => renderProjectorPane(st, idx)).join('')}
              </div>
            </div>
          `;
        }
        if (!Array.isArray(stimList) || stimList.length === 0) return '';
        if (stimList.length >= 2) {
          return `<div class="proj-pair-grid">${stimList
            .map((st, idx) => renderProjectorPane(st, idx))
            .join('')}</div>`;
        }
        return `<div class="proj-single-card">${renderProjectorPane(stimList[0], 0)}</div>`;
      };

      const renderStimulusCollection = (items, uid) => {
        if (!Array.isArray(items) || items.length === 0) return '';
        const gridClass = items.length >= 2 ? 'p3-adjoined-pair' : 'exam-stimulus-single';
        return `<div class="${gridClass}">${items
          .map((st, sIdx) => renderSingleStimulus(st, sIdx, uid))
          .join('')}</div>`;
      };

      const ensureInterpItem = (item, idx) => {
        if (!item) return null;
        if (typeof item === 'string') {
          return /Interpretation\s+[0-9]+/i.test(item)
            ? item
            : `**Interpretation ${idx + 1}**: ${item}`;
        }
        const m = String(item.title || item.label || item.id || '').match(
          /(?:Interpretation|interp[_-\s]*)\s*([0-9]+)/i,
        );
        return {
          ...item,
          isInterp: true,
          interpNum: item.interpNum || (m ? m[1] : `${idx + 1}`),
        };
      };

      const ensureSupportSourceItem = (item, idx) => {
        if (!item) return null;
        const defaultLtr = idx === 0 ? 'B' : idx === 1 ? 'C' : String.fromCharCode(66 + idx);
        if (typeof item === 'string') {
          return /^Source\s+[A-Z]/i.test(item.replace(/^\*\*/, '').trim())
            ? item
            : `**Source ${defaultLtr}**: ${item}`;
        }
        const m = String(item.title || item.label || item.id || '').match(
          /(?:^Source\s+|^source[_-\s]*)([A-E])\b/i,
        );
        const ltr =
          (item.letter ? String(item.letter).trim().toUpperCase() : '') ||
          (m ? m[1].toUpperCase() : defaultLtr);
        return {
          ...item,
          isInterp: false,
          letter: ltr,
        };
      };

      const renderQuadMatrix = (interps, supportSources, seamMode, uid) => {
        const normInterps = (interps || []).slice(0, 2).map(ensureInterpItem).filter(Boolean);
        const normSources = (supportSources || [])
          .slice(0, 2)
          .map(ensureSupportSourceItem)
          .filter(Boolean);
        if (normInterps.length === 0 && normSources.length === 0) return '';
        if (normSources.length === 0) {
          return renderStimulusCollection(normInterps, `${uid}_interp`);
        }
        const seamText =
          seamMode === 'q3c'
            ? '🔗 Evidence Pairing: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C'
            : '📎 Supporting Enquiry Booklet: Left = Interp 1 ↔ Source B  •  Right = Interp 2 ↔ Source C (Contextual support — evaluate Interps 1 &amp; 2 + Own Knowledge)';
        return `
          <div class="p3-quad-matrix" data-seam-mode="${seamMode}">
            <div class="p3-quad-top-row">
              ${normInterps.map((st, sIdx) => renderSingleStimulus(st, sIdx, `${uid}_i${sIdx + 1}`)).join('')}
            </div>
            <div class="p3-quad-seam no-print">
              <span class="p3-quad-seam-text">${seamText}</span>
              <div class="p3-quad-seam-actions">
                <button type="button" class="p3-seam-btn" aria-expanded="true" onclick="window.toggleP3QuadSources && window.toggleP3QuadSources(this)">Hide Sources B &amp; C ▴</button>
              </div>
            </div>
            <div class="p3-quad-bottom-row">
              ${normSources.map((st, sIdx) => renderSingleStimulus(st, sIdx, `${uid}_s${sIdx + 1}`)).join('')}
            </div>
          </div>
        `;
      };

      const findSourceItemByLetter = (
        letter,
        { preferLessonSources = false, qObj = null } = {},
      ) => {
        const L = String(letter || '').trim().toUpperCase();
        if (!L) return null;

        const matchesLetter = (s) => {
          if (!s) return false;
          if (typeof s === 'object') {
            if (s.letter && String(s.letter).trim().toUpperCase() === L) return true;
            const rawId = String(s.id || '').trim();
            if (
              rawId.toUpperCase() === L ||
              new RegExp(`^source[_\\-\\s]*${L}$`, 'i').test(rawId)
            ) {
              return true;
            }
          }
          const t = typeof s === 'string' ? s : s.title || s.label || s.id || '';
          return new RegExp(`^(?:\\*\\*)?Source\\s+${L}\\b`, 'i').test(String(t).trim());
        };

        const normalizeSource = (s) => {
          if (!s) return null;
          if (typeof s === 'string') return s;
          const rawTitle = String(s.title || s.label || s.id || '').trim();
          const normalizedTitle = rawTitle
            ? /^Source\s+/i.test(rawTitle)
              ? rawTitle
              : `Source ${L}: ${rawTitle}`
            : `Source ${L}`;
          return {
            ...s,
            isInterp: false,
            letter: L,
            title: normalizedTitle,
            content: s.content || s.text || s.extract || '',
            provenance: s.provenance || s.attribution || s.citation || '',
          };
        };

        // 1. Always check question-level sources / supporting_sources / stimulus first if explicitly provided on qObj
        if (qObj && typeof qObj === 'object') {
          if (Array.isArray(qObj.sources)) {
            const fromQSrcs = qObj.sources.find(matchesLetter);
            if (fromQSrcs) return normalizeSource(fromQSrcs);
          }
          if (Array.isArray(qObj.supporting_sources)) {
            const fromQSup = qObj.supporting_sources.find(matchesLetter);
            if (fromQSup) return normalizeSource(fromQSup);
          }
          if (Array.isArray(qObj.stimulus)) {
            const fromQStim = qObj.stimulus.find(matchesLetter);
            if (fromQStim) return normalizeSource(fromQStim);
          }
        }

        // 2. Check lesson.exam_practice.sources and lesson.exam_practice.supporting_sources
        const epSrcList = Array.isArray(lesson?.exam_practice?.sources)
          ? lesson.exam_practice.sources
          : [];
        const fromEpSrcs = epSrcList.find(matchesLetter);
        if (fromEpSrcs) return normalizeSource(fromEpSrcs);

        const epSupList = Array.isArray(lesson?.exam_practice?.supporting_sources)
          ? lesson.exam_practice.supporting_sources
          : [];
        const fromEpSup = epSupList.find(matchesLetter);
        if (fromEpSup) return normalizeSource(fromEpSup);

        const lookupInLessonSources = () => {
          const lSrcs = Array.isArray(lesson?.sources) ? lesson.sources : [];
          const byMatch = lSrcs.find(matchesLetter);
          if (byMatch) return normalizeSource(byMatch);

          const posIdx = L.charCodeAt(0) - 65;
          if (posIdx >= 0 && posIdx < lSrcs.length) {
            const candidate = lSrcs[posIdx];
            const candLetter = String(candidate?.letter || '').trim().toUpperCase();
            const candTitle = String(candidate?.title || candidate?.label || '').trim();
            const hasConflictingLetter =
              (candLetter && candLetter !== L) ||
              (/^Source\s+[A-Z]\b/i.test(candTitle) &&
                !new RegExp(`^Source\\s+${L}\\b`, 'i').test(candTitle));
            if (!hasConflictingLetter) {
              return normalizeSource(candidate);
            }
          }
          return null;
        };

        const lookupInEpStimulus = () => {
          const fromEp = validEpStimulus.find(matchesLetter);
          return fromEp ? normalizeSource(fromEp) : null;
        };

        // 3. Multi-source enquiries (Q3a / Q3c / Q3d) prefer lesson.sources BEFORE validEpStimulus;
        //    single-source Q1 Inference checks validEpStimulus BEFORE lesson.sources.
        if (preferLessonSources) {
          return lookupInLessonSources() || lookupInEpStimulus();
        }
        return lookupInEpStimulus() || lookupInLessonSources();
      };

      const extractRequestedSourceLetters = (rawStr) => {
        const letters = [];
        const add = (ch) => {
          const up = String(ch || '').trim().toUpperCase();
          if (up && !letters.includes(up)) letters.push(up);
        };
        const text = String(rawStr || '');
        for (const m of text.matchAll(/\bSources\s+([A-E])\s+(?:and|&)\s+([A-E])\b/gi)) {
          add(m[1]);
          add(m[2]);
        }
        for (const m of text.matchAll(/\bSource\s+([A-E])\b/gi)) {
          add(m[1]);
        }
        return letters;
      };

      const resolveLessonInterpretations = (qObj) => {
        const epCanonicalInterps = Array.isArray(lesson?.exam_practice?.interpretations)
          ? lesson.exam_practice.interpretations
          : [];
        const enrichWithCanonicalAudio = (list) =>
          list.map((it, idx) => {
            if (!it || typeof it !== 'object' || it.studio_audio) return it;
            const num = String(it.interpNum || idx + 1);
            const match = epCanonicalInterps.find(
              (c, cIdx) => String(c?.interpNum || cIdx + 1) === num && c?.studio_audio,
            );
            return match
              ? {
                  ...it,
                  studio_audio: match.studio_audio,
                  studio_voice_label: match.studio_voice_label || 'Studio Historian',
                }
              : it;
          });

        if (Array.isArray(qObj?.interpretations) && qObj.interpretations.length > 0) {
          return enrichWithCanonicalAudio(qObj.interpretations.map(ensureInterpItem).filter(Boolean));
        }
        if (
          Array.isArray(qObj?.stimulus) &&
          qObj.stimulus.some((s) =>
            /interpretation/i.test(typeof s === 'string' ? s : s.title || s.label || s.id || ''),
          )
        ) {
          return qObj.stimulus
            .filter((s) =>
              /interpretation/i.test(typeof s === 'string' ? s : s.title || s.label || s.id || ''),
            )
            .map(ensureInterpItem)
            .filter(Boolean);
        }
        if (
          Array.isArray(lesson?.exam_practice?.interpretations) &&
          lesson.exam_practice.interpretations.length > 0
        ) {
          return lesson.exam_practice.interpretations.map(ensureInterpItem).filter(Boolean);
        }
        const epInterps = validEpStimulus.filter((s) =>
          /interpretation/i.test(typeof s === 'string' ? s : s.title || s.label || s.id || ''),
        );
        if (epInterps.length > 0) return epInterps.map(ensureInterpItem).filter(Boolean);
        if (Array.isArray(lesson?.interpretations) && lesson.interpretations.length > 0) {
          return lesson.interpretations.map(ensureInterpItem).filter(Boolean);
        }
        if (
          unitId === 'weimar_nazi_germany' &&
          lesson?.id &&
          WEIMAR_WORKBOOK_INTERPRETATIONS[lesson.id]
        ) {
          return WEIMAR_WORKBOOK_INTERPRETATIONS[lesson.id].map(ensureInterpItem).filter(Boolean);
        }
        return [];
      };

      const resolvePaper3Q3dSupportingSources = (qObj, inlineParsedSources = []) => {
        // 1. Inline non-interpretation blocks from qObj.sourceExtract (>= 2 sources)
        if (inlineParsedSources.length >= 2) {
          return inlineParsedSources.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
        }
        // 2. Explicit qObj.supporting_sources or qObj.sources array on the question itself
        if (Array.isArray(qObj?.supporting_sources) && qObj.supporting_sources.length > 0) {
          return qObj.supporting_sources.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
        }
        if (Array.isArray(qObj?.sources) && qObj.sources.length > 0) {
          return qObj.sources.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
        }
        // 3. Sibling q3a mock in getLessonMockQuestions sharing the same mockId (when qObj._isExtraMock)
        if (qObj?._isExtraMock) {
          const allLessonMocks = getLessonMockQuestions(unitId, lesson?.id) || [];
          const idPrefix = String(qObj.id || '').replace(/_q3[a-d]$/i, '');
          const isQ3aSibling = (m) =>
            m &&
            m.id !== qObj.id &&
            m.sourceExtract &&
            (/q3a$/i.test(String(m.id || '')) ||
              /3\s*\(\s*a\s*\)/i.test(String(m.qCode || '')) ||
              /how useful are sources/i.test(String(m.questionText || '')) ||
              /utility/i.test(String(m.type || '')));
          const samePaperSibling = qObj.mockId
            ? allLessonMocks.find((m) => m.mockId === qObj.mockId && isQ3aSibling(m))
            : idPrefix
              ? allLessonMocks.find(
                  (m) => String(m.id || '').startsWith(idPrefix) && isQ3aSibling(m),
                )
              : allLessonMocks.find(isQ3aSibling);
          if (samePaperSibling) {
            const sibParsed = parseMockSourceExtractToStimuli(samePaperSibling.sourceExtract).filter(
              (it) => !it.isInterp,
            );
            if (sibParsed.length > 0) {
              return sibParsed.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
            }
          }
        }
        // 4. Sibling Q3(a) in lesson.exam_practice.questions or lesson.exam_practice.supporting_sources / sources
        if (!qObj?._isExtraMock) {
          const siblingQ3a = (epQuestions || []).find((cand) => {
            if (!cand || cand === qObj) return false;
            const cStr = `${cand.qCode || ''} ${cand.type || ''} ${cand.question || cand.prompt || ''}`;
            return /\b3\s*\(\s*a\s*\)/i.test(cStr) || /how\s+useful\s+are\s+sources/i.test(cStr);
          });
          if (siblingQ3a) {
            const sibArr =
              (Array.isArray(siblingQ3a.supporting_sources) &&
                siblingQ3a.supporting_sources.length > 0 &&
                siblingQ3a.supporting_sources) ||
              (Array.isArray(siblingQ3a.sources) &&
                siblingQ3a.sources.length > 0 &&
                siblingQ3a.sources) ||
              null;
            if (sibArr) {
              return sibArr.slice(0, 2).map(ensureSupportSourceItem).filter(Boolean);
            }
          }
          if (
            Array.isArray(lesson?.exam_practice?.supporting_sources) &&
            lesson.exam_practice.supporting_sources.length > 0
          ) {
            return lesson.exam_practice.supporting_sources
              .slice(0, 2)
              .map(ensureSupportSourceItem)
              .filter(Boolean);
          }
          if (
            Array.isArray(lesson?.exam_practice?.sources) &&
            lesson.exam_practice.sources.length >= 2
          ) {
            const bcFromEp = ['B', 'C']
              .map((ltr) => findSourceItemByLetter(ltr, { preferLessonSources: false, qObj }))
              .filter(Boolean);
            if (bcFromEp.length >= 2) return bcFromEp;
          }
        }
        if (inlineParsedSources.length === 1) {
          const singleSrc = ensureSupportSourceItem(inlineParsedSources[0], 0);
          const missingLtr = singleSrc?.letter === 'B' ? 'C' : 'B';
          const fallbackOther = findSourceItemByLetter(missingLtr, {
            preferLessonSources: true,
            qObj,
          });
          return fallbackOther
            ? singleSrc?.letter === 'B'
              ? [singleSrc, fallbackOther]
              : [fallbackOther, singleSrc]
            : [singleSrc];
        }
        // 5. Fallback to lesson.sources ('B' and 'C')
        return ['B', 'C']
          .map((ltr) => findSourceItemByLetter(ltr, { preferLessonSources: true, qObj }))
          .filter(Boolean);
      };

      const resolveEmbeddedQuestionStimulus = (q, qIdx, qUid) => {
        const qRaw = String(q.question || q.prompt || '');
        const qLower = qRaw.toLowerCase();
        const qTypeLower = String(q.type || '').toLowerCase();
        const codeAndText = `${q.qCode || ''} ${qRaw}`;
        const isPaper3Unit = ['weimar_nazi_germany', 'russia_soviet_union', 'maos_china', 'usa'].includes(unitId);

        const isPaper3Q3b =
          /main\s+difference\s+between\s+(?:these\s+|the\s+)?views/i.test(qRaw) ||
          (isPaper3Unit &&
            (/\b3\s*\(\s*b\s*\)/i.test(codeAndText) ||
              qTypeLower.includes('3b') ||
              qTypeLower.includes('diff_views') ||
              qTypeLower.includes('interp_diff')));

        const isPaper3Q3c =
          /suggest\s+one\s+reason\s+why\s+interpretations/i.test(qRaw) ||
          /why\s+interpretations\s+1\s+and\s+2\s+give\s+different/i.test(qRaw) ||
          (isPaper3Unit &&
            (/\b3\s*\(\s*c\s*\)/i.test(codeAndText) ||
              qTypeLower.includes('3c') ||
              qTypeLower.includes('why_differ') ||
              qTypeLower.includes('interp_why')));

        const isPaper3Q3d =
          /how\s+far\s+do\s+you\s+agree\s+with\s+interpretation/i.test(qRaw) ||
          (isPaper3Unit &&
            (/\b3\s*\(\s*d\s*\)/i.test(codeAndText) ||
              qTypeLower.includes('3d') ||
              qTypeLower.includes('verdict') ||
              ((parseInt(q.marks, 10) || 0) >= 16 &&
                (qTypeLower.includes('interp') || qLower.includes('interpretation')))));

        // 1. Paper 3 Q3(c) & Q3(d): Adjoined 2 × 2 Quad-Pane Matrix (Interps 1 & 2 on top + Sources B & C below)
        if (isPaper3Q3c || isPaper3Q3d) {
          let interps = [];
          let inlineSources = [];

          const applyMockInterpAudio = (list) => {
            if (!q?.interpretations_audio || !Array.isArray(list)) return list;
            return list.map((it, idx) => {
              const numKey = String(it?.interpNum || idx + 1);
              const meta = q.interpretations_audio[numKey];
              if (!meta || !meta.studio_audio) return it;
              return {
                ...it,
                studio_audio: meta.studio_audio,
                studio_voice_label: meta.studio_voice_label || 'Studio Historian',
              };
            });
          };

          if (q._isExtraMock && q.sourceExtract && String(q.sourceExtract).trim()) {
            const parsed = parseMockSourceExtractToStimuli(q.sourceExtract);
            interps = parsed.filter((it) => it.isInterp);
            inlineSources = parsed.filter((it) => !it.isInterp);
            if (interps.length === 0 && parsed.length >= 2) {
              interps = parsed.slice(0, 2).map((it, idx) => ({
                ...it,
                isInterp: true,
                interpNum: `${idx + 1}`,
              }));
              inlineSources = parsed.slice(2);
            }
            interps = applyMockInterpAudio(interps);
          }
          if (interps.length === 0) {
            interps = resolveLessonInterpretations(q);
          }

          const supportSources = resolvePaper3Q3dSupportingSources(q, inlineSources);
          const seamMode = isPaper3Q3c ? 'q3c' : 'q3d';

          return {
            html: renderQuadMatrix(interps, supportSources, seamMode, qUid),
            projectorHtml: formatStimulusForProjector(interps, {
              quadSources: supportSources,
              seamMode,
            }),
          };
        }

        // 2. Paper 3 Q3(b): Adjoined 1 × 2 Shared-Border Pair of Interpretations 1 & 2
        if (isPaper3Q3b) {
          let interps = [];
          if (q._isExtraMock && q.sourceExtract && String(q.sourceExtract).trim()) {
            const parsed = parseMockSourceExtractToStimuli(q.sourceExtract);
            interps = parsed.filter((it) => it.isInterp);
            if (interps.length === 0 && parsed.length >= 2) {
              interps = parsed.slice(0, 2).map((it, idx) => ({
                ...it,
                isInterp: true,
                interpNum: `${idx + 1}`,
              }));
            }
            if (q.interpretations_audio) {
              interps = interps.map((it, idx) => {
                const numKey = String(it?.interpNum || idx + 1);
                const meta = q.interpretations_audio[numKey];
                if (!meta || !meta.studio_audio) return it;
                return {
                  ...it,
                  studio_audio: meta.studio_audio,
                  studio_voice_label: meta.studio_voice_label || 'Studio Historian',
                };
              });
            }
          }
          if (interps.length === 0) {
            interps = resolveLessonInterpretations(q);
          }
          if (interps.length > 0) {
            return {
              html: renderStimulusCollection(interps.slice(0, 2), qUid),
              projectorHtml: formatStimulusForProjector(interps.slice(0, 2)),
            };
          }
        }

        // 3. Extra Mock Question with HTML sourceExtract (strictly source/interpretation questions only)
        const isMockStimulusQuestion =
          /\bSources?\s+[A-E]\b/i.test(qRaw) ||
          /\bInterpretations?\b/i.test(qRaw) ||
          /\binfer\b|how\s+useful|follow\s+up/i.test(qRaw) ||
          /inference|utility|follow[-_\s]?up|interp/i.test(qTypeLower);
        if (
          q._isExtraMock &&
          isMockStimulusQuestion &&
          q.sourceExtract &&
          String(q.sourceExtract).trim()
        ) {
          let parsedItems = parseMockSourceExtractToStimuli(q.sourceExtract);
          const reqLetters = extractRequestedSourceLetters(qRaw);
          if (
            reqLetters.length === 1 &&
            parsedItems.length === 1 &&
            !parsedItems[0].isInterp &&
            parsedItems[0].letter !== reqLetters[0]
          ) {
            parsedItems[0] = {
              ...parsedItems[0],
              letter: reqLetters[0],
              title: String(parsedItems[0].title || '').replace(
                /^Source\s+[A-Z0-9]+/i,
                `Source ${reqLetters[0]}`,
              ),
            };
          } else if (
            reqLetters.length >= 2 &&
            parsedItems.filter((it) => !it.isInterp).length < reqLetters.length
          ) {
            const existingLetters = new Set(
              parsedItems
                .filter((it) => !it.isInterp)
                .map((it) => String(it.letter || '').toUpperCase()),
            );
            reqLetters.forEach((ltr) => {
              if (!existingLetters.has(ltr)) {
                const fallbackSrc = findSourceItemByLetter(ltr, {
                  preferLessonSources: true,
                  qObj: q,
                });
                if (fallbackSrc) parsedItems.push(fallbackSrc);
              }
            });
          }
          if (parsedItems.length > 0) {
            return {
              html: renderStimulusCollection(parsedItems, qUid),
              projectorHtml: formatStimulusForProjector(parsedItems),
            };
          }
        }

        // 4. Other Interpretation Questions
        const needsInterps =
          /\binterpretation[s]?\s*[12]\b/i.test(qRaw) || qTypeLower.includes('interp');

        if (needsInterps) {
          const interps = resolveLessonInterpretations(q);
          if (interps.length > 0) {
            return {
              html: renderStimulusCollection(interps, qUid),
              projectorHtml: formatStimulusForProjector(interps),
            };
          }
        }

        // 5. Primary Source Questions (Source A, Sources B and C, Sources A and B, Follow-up, Inference, Utility)
        const requestedLetters = extractRequestedSourceLetters(qRaw);
        if (requestedLetters.length > 0) {
          const preferLesson =
            requestedLetters.length >= 2 ||
            qTypeLower.includes('utility') ||
            qLower.includes('how useful');
          const resolvedSrcs = requestedLetters
            .map((ltr) =>
              findSourceItemByLetter(ltr, { preferLessonSources: preferLesson, qObj: q }),
            )
            .filter(Boolean);
          if (resolvedSrcs.length > 0) {
            return {
              html: renderStimulusCollection(resolvedSrcs, qUid),
              projectorHtml: formatStimulusForProjector(resolvedSrcs),
            };
          }
          if (Array.isArray(q.sources) && q.sources.length > 0) {
            return {
              html: renderStimulusCollection(q.sources, qUid),
              projectorHtml: formatStimulusForProjector(q.sources),
            };
          }
          if (Array.isArray(q.supporting_sources) && q.supporting_sources.length > 0) {
            return {
              html: renderStimulusCollection(q.supporting_sources, qUid),
              projectorHtml: formatStimulusForProjector(q.supporting_sources),
            };
          }
        }

        // 6. Fallback if a source-based question carries explicit non-bullet q.sources, q.stimulus, or validEpStimulus
        const isUnnamedSourceQuestion =
          qTypeLower.includes('inference') ||
          qTypeLower.includes('utility') ||
          qTypeLower.includes('follow_up') ||
          qLower.includes('how useful') ||
          qLower.includes('follow up');
        if (isUnnamedSourceQuestion) {
          if (Array.isArray(q.sources) && q.sources.length > 0) {
            return {
              html: renderStimulusCollection(q.sources, qUid),
              projectorHtml: formatStimulusForProjector(q.sources),
            };
          }
          if (
            Array.isArray(q.stimulus) &&
            q.stimulus.length > 0 &&
            q.stimulus.some(
              (s) => typeof s === 'object' || /^(?:\*\*)?Source\b/i.test(String(s).trim()),
            )
          ) {
            return {
              html: renderStimulusCollection(q.stimulus, qUid),
              projectorHtml: formatStimulusForProjector(q.stimulus),
            };
          }
          if (validEpStimulus.length > 0) {
            return {
              html: renderStimulusCollection(validEpStimulus, qUid),
              projectorHtml: formatStimulusForProjector(validEpStimulus),
            };
          }
        }

        return { html: '', projectorHtml: '' };
      };

      const inferQuestionMarksAndCode = (q, qIdx) => {
        const qRaw = String(q.question || '');
        const qTariff = String(q.tariff || '');
        const qType = String(q.type || '');
        const combined = `${qTariff} ${qType} ${qRaw}`;
        const isPaper3Unit = ['weimar_nazi_germany', 'russia_soviet_union', 'maos_china', 'usa'].includes(unitId);

        let marks = parseInt(q.marks, 10) || 0;
        if (!marks) {
          if (/16\s*(?:\+|\(\+)\s*4|verdict_16m|16\s*marks?/i.test(combined)) marks = 16;
          else if (/12\s*marks?|12m|causation|explain\s+why/i.test(combined)) marks = 12;
          else if (
            /8\s*marks?|8m|utility|narrative\s+account|importance\s+of|explain\s+two\s+consequences/i.test(
              combined,
            )
          )
            marks = 8;
          else if (/^2\s*marks?$|feature_2m/i.test(qTariff) || qType === 'feature_2m') marks = 2;
          else marks = 4;
        }
        const cleanMarks = marks === 20 ? 16 : marks;
        const hasSpag =
          ['crime_punishment', 'edexcel_medicine', 'migrants_britain', 'warfare_british_society', 'russia_soviet_union', 'maos_china', 'weimar_nazi_germany', 'usa', 'aqa_conflict_ww1', 'aqa_conflict_interwar', 'aqa_cold_war', 'aqa_health_people', 'aqa_power_people'].includes(unitId) &&
          (/16\s*(?:\+|\(\+)\s*4|verdict_16m/i.test(combined) || marks === 16 || marks === 20);
        const isSplitThreePartFeatures =
          /\(a\)\s*describe\s+one\s+feature/i.test(qRaw) &&
          /\(b\)\s*describe\s+one\s+feature/i.test(qRaw) &&
          /\(c\)\s*describe\s+one\s+feature/i.test(qRaw);
        const isSplitTwoPartFeatures =
          !isSplitThreePartFeatures &&
          /\(a\)\s*describe\s+one\s+feature/i.test(qRaw) &&
          /\(b\)\s*describe\s+one\s+feature/i.test(qRaw);
        const marksDisplay = hasSpag
          ? '16+4m'
          : isSplitThreePartFeatures
            ? '2+2+2m'
            : isSplitTwoPartFeatures
              ? '2+2m'
              : `${cleanMarks}m`;
        const projectorMarksLabel = hasSpag
          ? '16 Marks + 4 SPaG'
          : isSplitThreePartFeatures
            ? '2 + 2 + 2 Marks (6m Total)'
            : isSplitTwoPartFeatures
              ? '2 + 2 Marks (4m Total)'
              : `${cleanMarks} Marks`;

        let qCode = String(q.qCode || '').trim();
        if (isSplitThreePartFeatures && (!qCode || qCode === '1')) {
          qCode = '1(a)–(c)';
        } else if (isSplitTwoPartFeatures && (!qCode || qCode === '1')) {
          qCode = '1(a) & 1(b)';
        } else if (/^3([a-d])$/i.test(qCode)) {
          qCode = `3(${qCode[1].toLowerCase()})`;
        } else if (/^2([a-b])$/i.test(qCode)) {
          qCode = `2(${qCode[1].toLowerCase()})`;
        } else if (/^1([a-b])$/i.test(qCode)) {
          qCode = `1(${qCode[1].toLowerCase()})`;
        }

        if (!qCode) {
          const m3 = qRaw.match(/^(?:(?:Question|Q)\s*)?(?:\d+[\.:\s]+)*(3\s*\([a-d]\))/i);
          const m2 = qRaw.match(/^(?:(?:Question|Q)\s*)?(?:\d+[\.:\s]+)*(2\s*\([a-b]\))/i);
          const m1 = qRaw.match(/^(?:(?:Question|Q)\s*)?(?:\d+[\.:\s]+)*(1\s*\([a-b]\))/i);
          const mQ = qRaw.match(/^(?:Question|Q)\s*(\d+(?:\([a-d]\))?)/i);
          const mLeadNum = qRaw.match(/^(\d+(?:\([a-d]\))?)\.\s+/i);
          const mTariffQ = qTariff.match(/(?:Question|Q)\s*(\d+(?:\([a-d]\))?)/i);
          if (m3) qCode = m3[1].replace(/\s+/g, '');
          else if (m2) qCode = m2[1].replace(/\s+/g, '');
          else if (m1) qCode = m1[1].replace(/\s+/g, '');
          else if (mQ) qCode = mQ[1];
          else if (mLeadNum) qCode = mLeadNum[1];
          else if (mTariffQ) qCode = mTariffQ[1];
          else if (isPaper3Unit) {
            if (
              /main\s+difference\s+between\s+(?:these\s+|the\s+)?views/i.test(qRaw) ||
              /3b|diff_views|interp_diff/i.test(qType)
            ) {
              qCode = '3(b)';
            } else if (
              /suggest\s+one\s+reason\s+why\s+interpretations/i.test(qRaw) ||
              /why\s+interpretations\s+1\s+and\s+2\s+give\s+different/i.test(qRaw) ||
              /3c|why_differ|interp_why/i.test(qType)
            ) {
              qCode = '3(c)';
            } else if (
              /how\s+far\s+do\s+you\s+agree\s+with\s+interpretation/i.test(qRaw) ||
              /3d|verdict/i.test(qType)
            ) {
              qCode = '3(d)';
            } else if (/how\s+useful\s+are\s+sources/i.test(qRaw) || /utility/i.test(qType)) {
              qCode = '3(a)';
            } else if (/give\s+two\s+things\s+you\s+can\s+infer/i.test(qRaw) || /inference/i.test(qType)) {
              qCode = '1';
            } else if (/explain\s+why/i.test(qRaw) || /causation/i.test(qType)) {
              qCode = '2';
            } else if (!q._isExtraMock) {
              qCode = `${qIdx + 1}`;
            }
          } else if (unitId === 'edexcel_medicine' || unitId === 'crime_punishment') {
            if (/describe\s+(?:two|one)\s+features?/i.test(qRaw) || /features/i.test(qType)) {
              qCode = '1';
            } else if (/how\s+useful/i.test(qRaw) || /utility/i.test(qType)) {
              qCode = '2(a)';
            } else if (/follow\s+up/i.test(qRaw) || /follow_up/i.test(qType)) {
              qCode = '2(b)';
            } else if (/explain\s+one\s+way\s+in\s+which/i.test(qRaw) || /similarity|difference/i.test(qType)) {
              qCode = '3';
            } else if (/explain\s+why/i.test(qRaw) || cleanMarks === 12) {
              qCode = '4';
            } else if (/how\s+far\s+do\s+you\s+agree/i.test(qRaw) || cleanMarks >= 16) {
              qCode = '5';
            } else if (!q._isExtraMock) {
              qCode = `${qIdx + 1}`;
            }
          } else if (unitId === 'cme_new') {
            if (/narrative\s+account/i.test(qRaw) || /narrative/i.test(qType)) {
              qCode = '2';
            } else if (/explain\s+the\s+importance/i.test(qRaw) || /importance/i.test(qType)) {
              qCode = '3';
            } else if (/consequence/i.test(qRaw) || /consequence/i.test(qType)) {
              qCode = '1';
            } else if (!q._isExtraMock) {
              qCode = `${qIdx + 1}`;
            }
          } else if (unitId === 'eee') {
            if (/describe\s+(?:one|two)\s+features?/i.test(qRaw) || /feature/i.test(qType)) {
              qCode = '1';
            } else if (/explain\s+why/i.test(qRaw) || cleanMarks === 12) {
              qCode = '2';
            } else if (/how\s+far\s+do\s+you\s+agree/i.test(qRaw) || cleanMarks >= 16) {
              qCode = '3';
            } else if (!q._isExtraMock) {
              qCode = `${qIdx + 1}`;
            }
          } else if (!q._isExtraMock) {
            qCode = `${qIdx + 1}`;
          }
        }

        if (
          unitId === 'cme_new' &&
          /^3\([ab]\)$/i.test(qCode) &&
          (/explain\s+the\s+importance/i.test(qRaw) || /importance/i.test(qType))
        ) {
          qCode = '3';
        }

        const pillLabel = qCode ? `Q${qCode} • ${marksDisplay}` : marksDisplay;
        return { marks: cleanMarks, marksDisplay, projectorMarksLabel, qCode, pillLabel };
      };

      const renderQuestion = (q, qIdx, wbMetaOverride = null) => {
        const qUid = q._isExtraMock
          ? String(q.id || `extra_${qIdx}`).replace(/[^a-zA-Z0-9_-]/g, '_')
          : `ep_${String(lesson?.id || 'l').replace(/[^a-zA-Z0-9_-]/g, '_')}_${qIdx}`;
        const qText = (q.question || '').toLowerCase();
        const qTariff = (q.tariff || '').toLowerCase();
        const qType = (q.type || '').toLowerCase();
        const isGcseCleanExam = [
          'eee',
          'crime_punishment',
          'edexcel_medicine',
          'cme_new',
          'gcse_cold_war',
          'russia_soviet_union',
          'maos_china',
          'weimar_nazi_germany',
          'usa',
        ].includes(unitId) || String(unitId || '').startsWith('aqa_');

        const isConsequence =
          !isPaper3Weimar &&
          !qTariff.includes('8 mark') &&
          !qTariff.includes('12 mark') &&
          !qTariff.includes('16 mark') &&
          !qType.includes('utility') &&
          !qType.includes('causation') &&
          !qType.includes('verdict') &&
          !qText.includes('how useful') &&
          !qText.includes('infer') &&
          !qText.includes('3(a)') &&
          !qText.includes('3(b)') &&
          !qText.includes('3(c)') &&
          !qText.includes('3(d)') &&
          (qType.includes('consequence') ||
            qType === 'consequence_4m' ||
            /explain\s+(?:one\s+|two\s+)?consequences?/i.test(qText));

        const isSpoilerPrompt =
          (q.prompt || '').includes('Point (') ||
          (q.prompt || '').includes('Fact (') ||
          isConsequence;
        const showSpoilerPromptInDrawer = !isGcseCleanExam && isSpoilerPrompt && q.prompt;

        const embeddedStim = resolveEmbeddedQuestionStimulus(q, qIdx, qUid);

        let scaffoldBtnsHtml = '';
        let scaffoldDrawersHtml = '';
        if (q.scaffolding) {
          const sc = q.scaffolding;
          const stepsHtml = (sc.steps || [])
            .map(
              (step) => `
            <div style="background: #ffffff; border: 1px solid #cbd5e1; border-left: 4px solid #2563eb; border-radius: 6px; padding: 10px 14px; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                <span style="background: #1e40af; color: #ffffff; font-weight: 800; font-size: 0.8rem; padding: 2px 8px; border-radius: 4px; font-family: monospace;">${step.letter}</span>
                <strong style="color: #0f172a; font-size: 0.95rem;">${step.name}</strong>
              </div>
              <div style="font-size: 0.9rem; color: #334155; margin-bottom: 4px;">${step.prompt}</div>
              ${step.starter ? `<div style="font-size: 0.85rem; color: #1e40af; font-style: italic; background: #f0f9ff; padding: 4px 8px; border-radius: 4px;"><strong>Starter:</strong> "${step.starter}"</div>` : ''}
            </div>
          `,
            )
            .join('');

          const cleanGuidance =
            sc.guidance && !/[×+]|\[1m\]/i.test(String(sc.guidance)) ? sc.guidance : '';
          const hasHeaderAboveStarters = !!(
            cleanGuidance ||
            showSpoilerPromptInDrawer ||
            (sc.steps && sc.steps.length > 0)
          );
          const startersArr = Array.isArray(sc.sentence_starters)
            ? sc.sentence_starters
            : typeof sc.sentence_starters === 'string' && sc.sentence_starters.trim()
              ? [sc.sentence_starters.trim()]
              : [];
          const startersHtml =
            startersArr.length > 0
              ? `
            <div style="margin-top: ${hasHeaderAboveStarters ? '10px' : '0'};">
              <strong style="font-size: 0.85rem; color: #475569; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-pen-fancy" style="color: #3b82f6;"></i> Sentence Starters:</strong>
              <ul style="margin: 6px 0 0 0; padding-left: 20px; font-size: 0.9rem; color: #334155; line-height: 1.5;">
                ${startersArr.map((st) => `<li><em>"${st}"</em></li>`).join('')}
              </ul>
            </div>
          `
              : '';

          const connectivesArr = Array.isArray(sc.connectives_bank)
            ? sc.connectives_bank
            : typeof sc.connectives_bank === 'string' && sc.connectives_bank.trim()
              ? sc.connectives_bank.split(/\s*[•|]\s*/).filter(Boolean)
              : [];
          const connectivesHtml =
            connectivesArr.length > 0
              ? `
            <div style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
              <span style="font-size: 0.8rem; font-weight: bold; color: #64748b; text-transform: uppercase;">${sc.connectives_label || 'Causal Connective Bank'}:</span>
              ${connectivesArr.map((conn) => `<span class="wb-interactive-chip" data-action="toggle-wb-chip" role="button" tabindex="0" title="Tap to cross off once used" style="background: #e2e8f0; border: 1px solid #cbd5e1; color: #1e293b; font-size: 0.8rem; font-weight: 600; padding: 2px 8px; border-radius: 12px;">${conn}</span>`).join('')}
            </div>
          `
              : '';

          const resolvedVocabBank =
            Array.isArray(sc.vocab_bank) && sc.vocab_bank.length > 0
              ? sc.vocab_bank
              : Array.isArray(sc.word_bank) && sc.word_bank.length > 0
                ? sc.word_bank
                : isKs3Unit
                  ? (lesson?.tasks || []).find(
                      (t) =>
                        Array.isArray(t?.scaffolding?.word_bank) &&
                        t.scaffolding.word_bank.length > 0,
                    )?.scaffolding.word_bank ||
                    (Array.isArray(lesson?.vocab)
                      ? lesson.vocab
                          .map((v) => (typeof v === 'object' ? v.term : v))
                          .filter(Boolean)
                      : [])
                  : [];

          const hasStimulusForVocab = Boolean(embeddedStim && embeddedStim.html);
          const wbSectionHeading = isKs3Unit
            ? 'Core Vocabulary Bank:'
            : 'Specification Word Bank:';
          let vocabBankInnerHtml = '';
          if (resolvedVocabBank.length > 0) {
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
                ? `<span style="font-size: 0.72rem; font-weight: 600; color: #64748b; margin-left: 2px;"><span style="color: #0f766e; font-weight: 700;">&#9679; Own Knowledge</span> &bull; <span style="color: #1d4ed8; font-weight: 700;">&#9679; In Source</span> &bull; Tap to cross off</span>`
                : `<span style="font-size: 0.72rem; font-weight: 600; color: #64748b; margin-left: 2px;">Tap to cross off</span>`;
              vocabBankInnerHtml = `
                <div>
                  <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
                    <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">${wbSectionHeading}</span>
                    ${legendHtml}
                  </div>
                  <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                    ${ordered
                      .map((item) =>
                        renderSpeakableVocabChipHTML(item.term, lesson, {
                          variant: item.inSource ? 'source' : 'own',
                        }),
                      )
                      .join('')}
                  </div>
                </div>
              `;
            } else {
              vocabBankInnerHtml = `
                <div>
                  <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-bottom: 6px;">
                    <span style="font-size: 0.78rem; font-weight: 800; color: #0f766e; text-transform: uppercase;">${wbSectionHeading}</span>
                    <span style="font-size: 0.72rem; font-weight: 600; color: #64748b; margin-left: 2px;">Tap word to cross off &bull; <i class="fa-solid fa-volume-high" style="color: #0d9488;"></i> to hear</span>
                  </div>
                  <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                    ${resolvedVocabBank.map((term) => renderSpeakableVocabChipHTML(term, lesson)).join('')}
                  </div>
                </div>
              `;
            }
          }

          const redFlagsHtml =
            sc.red_flags && sc.red_flags.length > 0
              ? `
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 10px 12px; margin-top: 12px;">
              <strong style="font-size: 0.85rem; color: #b91c1c; text-transform: uppercase; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-triangle-exclamation"></i> Examiner Red Flags:</strong>
              <ul style="margin: 6px 0 0 0; padding-left: 18px; font-size: 0.85rem; color: #991b1b; line-height: 1.4;">
                ${sc.red_flags.map((rf) => `<li>${rf}</li>`).join('')}
              </ul>
            </div>
          `
              : '';

          const checklistHtml =
            sc.checklist && sc.checklist.length > 0
              ? `
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 10px 12px; margin-top: 10px;">
              <strong style="font-size: 0.85rem; color: #15803d; text-transform: uppercase; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-square-check"></i> Self-Audit Checklist:</strong>
              <ul style="margin: 6px 0 0 0; padding-left: 18px; font-size: 0.85rem; color: #166534; line-height: 1.4;">
                ${sc.checklist.map((cl) => `<li>${cl}</li>`).join('')}
              </ul>
            </div>
          `
              : '';

          const hasWordBankDropdown = Boolean(vocabBankInnerHtml);
          const hasStartersDropdown = !!(
            cleanGuidance ||
            showSpoilerPromptInDrawer ||
            (sc.steps && sc.steps.length > 0) ||
            (sc.sentence_starters && sc.sentence_starters.length > 0) ||
            (sc.connectives_bank && sc.connectives_bank.length > 0) ||
            (sc.red_flags && sc.red_flags.length > 0) ||
            (sc.checklist && sc.checklist.length > 0)
          );

          const startersBtnLabel =
            sc.steps && sc.steps.length > 0
              ? 'Sentence Starters &amp; Steps'
              : 'Sentence Starters';

          scaffoldBtnsHtml = [
            hasWordBankDropdown
              ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ep-wordbank-${qUid}" style="background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; padding: 5px 11px; border-radius: 7px; font-size: 0.8rem; font-weight: 700; display: inline-flex; align-items: center; gap: 5px; margin: 0;">
                  <i class="fa-solid fa-tags" style="color: #0d9488;"></i> Word Bank <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.66rem; opacity: 0.75;"></i>
                </button>`
              : '',
            hasStartersDropdown
              ? `<button type="button" class="btn btn-pedagogy btn-pedagogy-sm" data-action="toggle-element" data-target-id="ep-scaffold-${qUid}" style="background: #f1f5f9; color: #1e3a8a; border: 1px solid #cbd5e1; padding: 5px 11px; border-radius: 7px; font-size: 0.8rem; font-weight: 600; display: inline-flex; align-items: center; gap: 5px; margin: 0;">
                  <i class="fa-solid fa-wand-magic-sparkles" style="color: #2563eb;"></i> ${startersBtnLabel} <i class="fa-solid fa-chevron-down wb-dd-chevron" style="font-size: 0.66rem; opacity: 0.75;"></i>
                </button>`
              : '',
          ]
            .filter(Boolean)
            .join('');

          scaffoldDrawersHtml =
            hasWordBankDropdown || hasStartersDropdown
              ? `
              ${
                hasWordBankDropdown
                  ? `<div id="ep-wordbank-${qUid}" class="scaffold-box no-print" style="display: none; background: #f8fafc; border: 1.5px solid #99f6e4; border-radius: 8px; padding: 10px 14px; margin-top: 8px;">
                      ${vocabBankInnerHtml}
                    </div>`
                  : ''
              }
              ${
                hasStartersDropdown
                  ? `<div id="ep-scaffold-${qUid}" class="scaffold-box no-print" style="display: none; background: #f8fafc; border: 1.5px solid #93c5fd; border-radius: 8px; padding: 12px 15px; margin-top: 8px;">
                      ${cleanGuidance ? `<p style="font-size: 0.88rem; color: #475569; margin: 0 0 10px 0; font-style: italic;">${cleanGuidance}</p>` : ''}
                      ${showSpoilerPromptInDrawer ? `<div style="font-size: 0.88rem; color: #334155; margin: 0 0 12px 0; background: #ffffff; border: 1px solid #cbd5e1; border-left: 3px solid #64748b; padding: 8px 12px; border-radius: 4px;"><strong><i class="fa-solid fa-circle-info" style="color: #3b82f6;"></i> Guidance:</strong> ${q.prompt}</div>` : ''}
                      ${stepsHtml}
                      ${startersHtml}
                      ${connectivesHtml}
                      ${redFlagsHtml}
                      ${checklistHtml}
                    </div>`
                  : ''
              }
            `
              : '';
        }

        const isInference =
          qText.includes('infer') ||
          qType.includes('inference') ||
          /give two things you can infer/i.test(q.question || '');

        const isInterpDiff =
          qText.includes('difference between these views') ||
          qText.includes('difference between the views') ||
          qType.includes('3b') ||
          qType.includes('diff_views') ||
          qType.includes('interp_diff') ||
          /\b3\s*\(\s*b\s*\)/i.test(`${q.qCode || ''} ${q.question || ''}`);

        const isInterpWhy =
          qText.includes('reason why interpretations') ||
          qText.includes('why interpretations 1 and 2 give different') ||
          qType.includes('3c') ||
          qType.includes('why_differ') ||
          qType.includes('interp_why') ||
          /\b3\s*\(\s*c\s*\)/i.test(`${q.qCode || ''} ${q.question || ''}`);

        const isFollowUp = qText.includes('follow up source') || qType.includes('follow_up');

        const isFeatures = qText.includes('describe two features') || qType.includes('features');

        const isImportance =
          !isConsequence &&
          (qType.includes('importance') ||
            qText.includes('explain the importance') ||
            /\bimportance of\b/i.test(qText));

        const isNarrative =
          !isConsequence &&
          !isImportance &&
          (qType.includes('narrative') ||
            qText.includes('narrative account') ||
            /\bnarrative account\b/i.test(qText));

        const isCausation12 =
          !isConsequence &&
          !isImportance &&
          !isNarrative &&
          (qType.includes('causation') ||
            qType.includes('explain_why') ||
            qTariff.includes('12 mark') ||
            qType.includes('12m') ||
            /explain why/i.test(q.question || ''));

        const isVerdict16 =
          qType.includes('verdict') ||
          qTariff.includes('16 mark') ||
          qType.includes('16m') ||
          /how far do you agree with interpretation/i.test(q.question || '');

        const isUtility =
          !isConsequence &&
          !isFeatures &&
          !isInference &&
          !isInterpDiff &&
          !isInterpWhy &&
          !isFollowUp &&
          !isImportance &&
          !isNarrative &&
          !isCausation12 &&
          !isVerdict16 &&
          (qType.includes('utility') ||
            qText.includes('how useful') ||
            qText.includes('source utility') ||
            (qTariff.includes('8 mark') && !isCme && !isImportance && !isNarrative));

        const isAqaQuestion =
          String(unitId || '').startsWith('aqa_') || qType.startsWith('aqa_');

        let stampHtml = '';
        if (isAqaQuestion) {
          stampHtml = buildAqaPeelStampHTML(unitId, qType, q);
        } else if (isConsequence) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #0284c7; border-radius: 8px; background: #f0f9ff; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #bae6fd; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-stamp" style="margin-right: 6px;"></i> Edexcel 4-Mark Consequence PEE Structure Strip</span>
                <span style="background: #0284c7; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[4 marks &bull; 5 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">P</span>
                <div><strong>Point (Consequence):</strong> <em>"One significant consequence of [Event] was..."</em> (Directly state the resulting change)</div>
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">E</span>
                <div><strong>Evidence (Historical Detail):</strong> <em>"Specifically, [names, dates, treaties, or figures]..."</em> (Deploy precise factual proof)</div>
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">E</span>
                <div><strong>Explanation (Causal Impact):</strong> <em>"This resulted in... / Consequently, this led to..."</em> (Explain the ongoing historical effect)</div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #e0f2fe; border-left: 3px solid #0284c7; border-radius: 4px; font-size: 0.8rem; color: #0369a1; font-weight: 600;">
                  <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip:</strong> Only write ONE consequence. Explaining two separate consequences wastes time and gains zero extra marks.
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        } else if (isImportance) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #059669; border-radius: 8px; background: #ecfdf5; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #a7f3d0; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #065f46; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-scale-balanced" style="margin-right: 6px;"></i> Edexcel 8-Mark Importance Structure Strip (Paper 2 Q3)</span>
                <span style="background: #059669; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[8 marks &bull; 16 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #059669; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">A1</span>
                <div><strong>Aspect 1 (Direct Impact &amp; Cause) [4m]:</strong> <em>"One key reason [Event] was important for [Outcome] was that..."</em> (Deploy precise factual evidence and explain the direct mechanism of change)</div>
                <span style="background: #059669; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">A2</span>
                <div><strong>Aspect 2 (Long-Term / Broader Impact) [4m]:</strong> <em>"Furthermore, [Event] was decisive for [Outcome] because..."</em> (Explain a second distinct causal development or long-term consequence)</div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #d1fae5; border-left: 3px solid #059669; border-radius: 4px; font-size: 0.8rem; color: #065f46; font-weight: 600;">
                  <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip:</strong> Zero marks are awarded for introductions or conclusions. Dive straight into 2 distinct paragraphs explaining what difference X made to Y.
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        } else if (isNarrative) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #b45309; border-radius: 8px; background: #fffbeb; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #fde68a; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #92400e; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-timeline" style="margin-right: 6px;"></i> Edexcel 8-Mark Narrative Account Structure Strip (Paper 2 Q2)</span>
                <span style="background: #b45309; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[8 marks &bull; 16 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #b45309; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">N1</span>
                <div><strong>Beginning / Catalyst [2–3m]:</strong> State the initial cause or starting condition with precise historical evidence.</div>
                <span style="background: #b45309; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">N2</span>
                <div><strong>Development / Causal Link [3–4m]:</strong> <em>"This directly led to..."</em> (Use chronological connectives to bridge to the next turning point)</div>
                <span style="background: #b45309; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">N3</span>
                <div><strong>Outcome / Consequence [2–3m]:</strong> <em>"Consequently, the decisive result was..."</em> (Explain the final outcome and its immediate consequence)</div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #fef3c7; border-left: 3px solid #b45309; border-radius: 4px; font-size: 0.8rem; color: #92400e; font-weight: 600;">
                  <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip:</strong> Do not just tell a descriptive story. You must cover at least 3 chronological phases and use explicit causal bridges to link them.
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        } else if (isCausation12) {
          const causationPaperLabel = unitId === 'crime_punishment' ? 'Paper 1 Q4' : unitId === 'edexcel_medicine' ? 'Paper 1 Q5/Q6' : unitId === 'eee' ? 'Paper 2 Q2' : 'Paper 3 Q2';
          const p1Copy =
            unitId === 'eee'
              ? `<strong>Paragraph 1 — First Analytical Reason [PEEL]:</strong> State a clear historical reason (you may use Stimulus 1), support with precise names and dates, and explain <em>how</em> it caused the outcome in the question.`
              : `<strong>Aspect 1 (Content &amp; Cause 1) [PEEL]:</strong> Point stating cause &bull; Specific historical evidence (names, dates, data) &bull; Explanation of mechanism &bull; Link directly back to question stem.`;
          const p2Copy =
            unitId === 'eee'
              ? `<strong>Paragraph 2 — Second Analytical Reason [PEEL]:</strong> Develop a second distinct reason (you may use Stimulus 2) with specific Tudor detail and explicit causal explanation.`
              : `<strong>Aspect 2 (Content &amp; Cause 2) [PEEL]:</strong> Second distinct historical cause with precise own knowledge, analysing how it generated change.`;
          const p3Copy =
            unitId === 'eee'
              ? `<strong>Paragraph 3 — Own Knowledge Beyond Stimulus [PEEL]:</strong> Explain a third distinct reason entirely from <strong>your own knowledge</strong> (mandatory to break the Level 2 cap at 6/12 and reach Level 4!).`
              : `<strong>Aspect 3 (Content &amp; Cause 3) [PEEL]:</strong> Third distinct historical aspect (crucial ceiling requirement to access Level 4!).`;
          const tipCopy12 =
            unitId === 'eee'
              ? `Under Pearson Edexcel Paper 2 rules, answers relying solely on the two printed stimulus prompts are <strong>capped at Level 2 (max 6/12)</strong>. Explain 3 distinct reasons (including independent own knowledge) to access Level 4 (10–12 marks). Skip intros and conclusions!`
              : `You MUST cover at least 3 distinct aspects of content to access Level 4 (10–12 marks). Answers with only 2 aspects are capped at 8 marks. Causes do NOT need to be prioritised or linked together, and zero marks are awarded for intros/conclusions!`;
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #0369a1; border-radius: 8px; background: #f0f9ff; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #bae6fd; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #075985; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-sitemap" style="margin-right: 6px;"></i> Edexcel 12-Mark ‘Explain Why’ Structure Strip (${causationPaperLabel})</span>
                <span style="background: #0284c7; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[12 marks &bull; 18 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">P1</span>
                <div>${p1Copy}</div>
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">P2</span>
                <div>${p2Copy}</div>
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">P3</span>
                <div>${p3Copy}</div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #e0f2fe; border-left: 3px solid #0284c7; border-radius: 4px; font-size: 0.8rem; color: #0369a1; font-weight: 600;">
                  <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip:</strong> ${tipCopy12}
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        } else if (isVerdict16) {
          const isThematicEssay = unitId === 'edexcel_medicine' || unitId === 'crime_punishment' || unitId === 'eee';
          if (isThematicEssay) {
            const verdictPaperLabel = unitId === 'crime_punishment' ? 'Paper 1 Q5/Q6' : unitId === 'edexcel_medicine' ? 'Paper 1 Q7/Q8' : 'Paper 2 Q3/Q4';
            const marksLabel = unitId === 'eee' ? '16 marks • Zero SPaG • 25 mins' : '16+4 SPaG &bull; 25 mins';
            const criteriaExample =
              unitId === 'eee'
                ? `(e.g. underlying root cause vs short-term trigger; scale of domestic vs foreign threat; breadth of impact across social ranks)`
                : unitId === 'crime_punishment'
                  ? `(e.g. role of central authorities vs local communities; deterrence & retribution vs reform & rehabilitation; breadth vs durability of change across eras)`
                  : `(e.g. immediate acute clinical treatment vs long-term population-wide prevention; scale vs durability of impact)`;
            const examinerTipHtml =
              unitId === 'crime_punishment'
                ? `You <strong>CANNOT</strong> reach Level 4 without bringing in substantial historical evidence from beyond the two stimulus points! Answer EITHER Q5 OR Q6 (never both), weigh the named factor against at least two rival factors across the whole timeframe, and reach a criteria-led verdict. Deploy precise legal and historical terminology (e.g. <em>murdrum, vagabondage, transportation, retribution, recidivism, conscientious objectors</em>) to secure the full 4/4 SPaG.`
                : unitId === 'edexcel_medicine'
                  ? `You <strong>CANNOT</strong> reach Level 4 without bringing in substantial historical evidence from beyond the stimulus points! Zero marks are awarded for pure narrative storytelling; your conclusion must weigh the factors against clear criteria rather than simply stating "both were equally important". Deploy precise medical terminology (e.g. <em>laparotomy, computed tomography, epidemiology, non-invasive, carcinogens</em>) to secure the full 4/4 SPaG.`
                  : `Answers confined strictly to the two stimulus bullets are <strong>capped at Level 2 (max 8/16)</strong>. Level 4 requires weighing both sides, integrating independent own knowledge beyond the stimulus, and reaching a criteria-led judgement (note: Paper 2 Option B4 carries <strong>zero SPaG marks</strong>).`;

            stampHtml = `
              <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #7c3aed; border-radius: 8px; background: #faf5ff; padding: 12px 16px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #e9d5ff; padding-bottom: 6px;">
                  <span style="font-weight: 800; font-size: 0.92rem; color: #6b21a8; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-scale-unbalanced-flip" style="margin-right: 6px;"></i> Edexcel 16-Mark Evaluative Essay Structure Strip (${verdictPaperLabel})</span>
                  <span style="background: #7c3aed; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[${marksLabel}]</span>
                </div>
                <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">E1</span>
                  <div><strong>Case For the Statement [PEEL]:</strong> Analyse the stated factor in the question using precise dates, figures, and mechanisms to show why it was significant.</div>
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">E2</span>
                  <div><strong>Counter-Argument (Rival Factor) [PEEL]:</strong> Weigh a strong rival factor (using the second stimulus prompt if helpful) to construct a balanced argument.</div>
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">E3</span>
                  <div><strong>Independent Own Knowledge [PEEL]:</strong> Introduce and evaluate a third distinct factor entirely from <strong>your own knowledge</strong> (mandatory to unlock Level 3/4 above 8/16!).</div>
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">E4</span>
                  <div><strong>Criteria-Led Historical Verdict:</strong> Reach a sustained judgement answering <em>"How far do you agree?"</em> using explicit weighing criteria ${criteriaExample}.</div>
                  <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #f3e8ff; border-left: 3px solid #7c3aed; border-radius: 4px; font-size: 0.8rem; color: #6b21a8; font-weight: 600;">
                    <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip (Level 4 Discriminator):</strong> ${examinerTipHtml}
                  </div>
                  ${
                    q.examiner_tip
                      ? `
                    <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                      <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                    </div>
                  `
                      : ''
                  }
                </div>
              </div>
            `;
          } else {
            // Paper 3 Q3(d) Interpretations Evaluative Essay (Weimar Germany & USA 1954–1975)
            const verdictPaperLabel = 'Paper 3 Q3d';
            stampHtml = `
              <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #7c3aed; border-radius: 8px; background: #faf5ff; padding: 12px 16px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #e9d5ff; padding-bottom: 6px;">
                  <span style="font-weight: 800; font-size: 0.92rem; color: #6b21a8; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-scale-unbalanced-flip" style="margin-right: 6px;"></i> Edexcel 16-Mark Evaluative Verdict Structure Strip (${verdictPaperLabel})</span>
                  <span style="background: #7c3aed; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[16+4 SPaG &bull; 25 mins]</span>
                </div>
                <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">V1</span>
                  <div><strong>Interpretation 2 (Core Focus):</strong> Evaluate the named interpretation’s claim, citing specific details from the extract and deploying precise contextual knowledge to test its validity.</div>
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">V2</span>
                  <div><strong>Interpretation 1 (Counter-Perspective):</strong> Evaluate the alternative interpretation, deploying supporting evidence from the text and precise contextual knowledge to provide balance.</div>
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">V3</span>
                  <div><strong>How Views Are Conveyed (Level 4 Key):</strong> Analyse <em>how</em> the authors convey different views through tone, emphasis, or selection of historical evidence.</div>
                  <span style="background: #7c3aed; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">V4</span>
                  <div><strong>Substantiated Historical Verdict:</strong> Provide a sustained overall judgement based on reasoned criteria (e.g. short-term vs long-term, scale of impact). Deploy specialist terminology for the full 4 marks SPaG.</div>
                  <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #f3e8ff; border-left: 3px solid #7c3aed; border-radius: 4px; font-size: 0.8rem; color: #6b21a8; font-weight: 600;">
                    <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip (Level 4 Discriminator):</strong> Top marks require explicitly showing <em>how</em> the different views are conveyed (tone/language/selection). Use specialist vocabulary (e.g. <em>hyperinflation, putsch, Reichstag, segregation</em>) to secure 4/4 SPaG.
                  </div>
                  ${
                    q.examiner_tip
                      ? `
                    <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                      <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                    </div>
                  `
                      : ''
                  }
                </div>
              </div>
            `;
          }
        } else if (isInterpDiff) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #8b5cf6; border-radius: 8px; background: #f5f3ff; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #ddd6fe; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #6d28d9; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-code-compare" style="margin-right: 6px;"></i> Edexcel 4-Mark Interpretation Difference Structure Strip (Paper 3 Q3b)</span>
                <span style="background: #8b5cf6; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[4 marks &bull; 5 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #8b5cf6; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">D</span>
                <div><strong>Identify Main Difference [1–2m]:</strong> <em>"The main difference between Interpretation 1 and Interpretation 2 is that Interpretation 1 suggests [Overall Focus/View X], whereas Interpretation 2 emphasises [Overall Focus/View Y]..."</em></div>
                <span style="background: #8b5cf6; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">I1</span>
                <div><strong>Evidence from Interpretation 1 [1m]:</strong> <em>"Interpretation 1 supports this by stating that '[Quote or detail 1]'..."</em></div>
                <span style="background: #8b5cf6; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">I2</span>
                <div><strong>Evidence from Interpretation 2 [1m]:</strong> <em>"In contrast, Interpretation 2 states that '[Quote or detail 2]'..."</em></div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #ede9fe; border-left: 3px solid #8b5cf6; border-radius: 4px; font-size: 0.8rem; color: #6d28d9; font-weight: 600;">
                  <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip:</strong> Marked by Level of Response, not points. Identify the overall difference of view/attitude/focus, not just surface factual quotes.
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        } else if (isInterpWhy) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #8b5cf6; border-radius: 8px; background: #f5f3ff; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #ddd6fe; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #6d28d9; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-scale-balanced" style="margin-right: 6px;"></i> Edexcel 4-Mark Why Interpretations Differ Structure Strip (Paper 3 Q3c)</span>
                <span style="background: #8b5cf6; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[4 marks &bull; 5 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #8b5cf6; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">R</span>
                <div><strong>Identify Valid Reason [1–2m]:</strong> <em>"One reason why Interpretations 1 and 2 give different views is that the historians have used different sources / focused on different aspects [such as X vs Y]..."</em></div>
                <span style="background: #8b5cf6; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">E</span>
                <div><strong>Explain with Context &amp; Sources [3–4m]:</strong> <em>"Interpretation 1 draws upon [Source/Context] showing that..., whereas Interpretation 2 emphasises [Source/Context] because..."</em></div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #ede9fe; border-left: 3px solid #8b5cf6; border-radius: 4px; font-size: 0.8rem; color: #6d28d9; font-weight: 600;">
                  <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip (Level 2 Key):</strong> Suggest ONE reason based on the historians' research process (e.g. author of Interp 1 gave weight to Source B, while author of Interp 2 gave weight to Source C). To score Level 2 (3–4 marks), you MUST show which specific details from the sources support each interpretation. Do NOT repeat 3(b) and do NOT evaluate the reliability or dates of the historians!
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        } else if (isInference) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #059669; border-radius: 8px; background: #ecfdf5; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #a7f3d0; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #065f46; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-magnifying-glass" style="margin-right: 6px;"></i> Edexcel 4-Mark Source Inference Structure Strip (Paper 3 Q1)</span>
                <span style="background: #059669; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[4 marks &bull; 5 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #059669; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">I1</span>
                <div><strong>Inference 1 [2 Marks]:</strong> <em>"What I can infer from Source A is [clear active deduction]..."</em> [1m] + <em>"Details in the source that tell me this are '[Quote or specific detail]'..."</em> [1m]</div>
                <span style="background: #059669; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">I2</span>
                <div><strong>Inference 2 [2 Marks]:</strong> <em>"Another thing I can infer from Source A is [second distinct deduction]..."</em> [1m] + <em>"Details in the source that tell me this are '[Different quote or detail]'..."</em> [1m]</div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 6px 10px; background: #d1fae5; border-left: 3px solid #059669; border-radius: 4px; font-size: 0.8rem; color: #065f46; font-weight: 600;">
                  <i class="fa-solid fa-lightbulb"></i> <strong>Examiner Tip (Avoid the 'Dealt vs. Felt' Trap):</strong> Answers stating how opponents <em>felt</em> (e.g. scared, intimidated) score 0. Focus strictly on what authorities <em>did</em> to deal with opposition. Avoid literal lifts (e.g. 'came for'); use active analytical words ('targeted', 'eliminated', 'suppressed').
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        } else if (isFollowUp) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #0d9488; border-radius: 8px; background: #f0fdfa; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #99f6e4; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #115e59; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-compass" style="margin-right: 6px;"></i> Edexcel 4-Step Follow-Up Enquiry Structure Strip (Paper 1 Q2b)</span>
                <span style="background: #0d9488; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[4 marks &bull; 5 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #0d9488; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">1</span>
                <div><strong>Detail to Follow Up [1m]:</strong> Quote or select one specific historical detail from the source directly linked to the enquiry.</div>
                <span style="background: #0d9488; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">2</span>
                <div><strong>Question to Ask [1m]:</strong> Pose a focused, precise historical question directly arising from that detail.</div>
                <span style="background: #0d9488; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">3</span>
                <div><strong>Type of Source [1m]:</strong> Name a realistic, authentic contemporary primary record (e.g. medical register, war diary, dispatch log).</div>
                <span style="background: #0d9488; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">4</span>
                <div><strong>How Source Helps [1m]:</strong> Explain specifically how this record answers the question and deepens understanding.</div>
              </div>
            </div>
          `;
        } else if (isFeatures) {
          const isThreePartFeatures =
            parseInt(q.marks, 10) === 6 ||
            /\(c\)\s*describe\s+one\s+feature/i.test(q.question || '');
          stampHtml = isThreePartFeatures
            ? `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #0284c7; border-radius: 8px; background: #f0f9ff; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #bae6fd; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-list-check" style="margin-right: 6px;"></i> Edexcel 6-Mark '3 × Describe One Feature' Structure Strip</span>
                <span style="background: #0284c7; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[6 marks &bull; 7 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">1(a)</span>
                <div><strong>Feature 1(a) [2 Marks]:</strong> <em>"One feature of [topic] was..."</em> [1m] + <em>"Specifically, [supporting historical factual detail]..."</em> [1m]</div>
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">1(b)</span>
                <div><strong>Feature 1(b) [2 Marks]:</strong> <em>"One feature of [topic] was..."</em> [1m] + <em>"Specifically, [supporting historical factual detail]..."</em> [1m]</div>
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">1(c)</span>
                <div><strong>Feature 1(c) [2 Marks]:</strong> <em>"One feature of [topic] was..."</em> [1m] + <em>"Specifically, [supporting historical factual detail]..."</em> [1m]</div>
              </div>
            </div>
          `
            : `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #0284c7; border-radius: 8px; background: #f0f9ff; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #bae6fd; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-list-check" style="margin-right: 6px;"></i> Edexcel 4-Mark 'Describe Two Features' Structure Strip</span>
                <span style="background: #0284c7; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[4 marks &bull; 5 mins]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">F1</span>
                <div><strong>Feature 1 [2 Marks]:</strong> <em>"One key feature was [name feature]..."</em> [1m] + <em>"Specifically, [supporting historical factual detail]..."</em> [1m]</div>
                <span style="background: #0284c7; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">F2</span>
                <div><strong>Feature 2 [2 Marks]:</strong> <em>"A second key feature was [name feature]..."</em> [1m] + <em>"Specifically, [supporting historical factual detail]..."</em> [1m]</div>
              </div>
            </div>
          `;
        } else if (isUtility) {
          stampHtml = `
            <div class="edexcel-peel-stamp" style="margin: 10px 0 16px 0; border: 2px solid #2563eb; border-radius: 8px; background: #eff6ff; padding: 12px 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 1.5px solid #bfdbfe; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 0.92rem; color: #1e40af; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-magnifying-glass-chart" style="margin-right: 6px;"></i> Edexcel 8-Mark Source Utility Structure Strip (Paper 1 Q2a &amp; Paper 3 Q3a)</span>
                <span style="background: #2563eb; color: white; font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 12px;">[8 marks &bull; 10–12 mins &bull; ~180–195 words]</span>
              </div>
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; font-size: 0.88rem; line-height: 1.4; color: #0f172a;">
                <span style="background: #2563eb; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">U1</span>
                <div><strong>Paragraph 1: Source B Dual-Anchor Evaluation (~90 words):</strong><br>
                  &bull; <strong>Quote 1 (Content):</strong> <em>"Source B is useful for investigating [enquiry] because it highlights/shows that '[Quote 1]'..."</em><br>
                  &bull; <strong>Contextual Knowledge Validation:</strong> Deploy precise factual evidence to validate or substantiate the claim.<br>
                  &bull; <strong>Quote 2 + 1-Aspect NOP:</strong> Bridge using <em>"'[Quote 2]' demonstrates the author's purpose/perspective, as it was produced by..."</em> (Evaluate ONE aspect of author or purpose and show <em>how</em> it affects usefulness).
                </div>
                <span style="background: #2563eb; color: white; font-weight: 800; padding: 2px 8px; border-radius: 4px; font-family: monospace; text-align: center; height: fit-content;">U2</span>
                <div><strong>Paragraph 2: Source C Dual-Anchor Evaluation (~90 words):</strong><br>
                  &bull; <strong>Quote 1 (Content):</strong> <em>"Source C is equally useful because it reveals that '[Quote 1]'..."</em><br>
                  &bull; <strong>Contextual Knowledge Validation:</strong> Substantiate with precise historical facts.<br>
                  &bull; <strong>Quote 2 + 1-Aspect NOP:</strong> Bridge using <em>"'[Quote 2]' reflects the author's perspective/aim, as it was..."</em> (Evaluate ONE aspect of author or purpose).
                </div>
                <div style="grid-column: 1 / -1; margin-top: 6px; padding: 8px 12px; background: #dbeafe; border-left: 3px solid #2563eb; border-radius: 4px; font-size: 0.82rem; color: #1e40af; font-weight: 600; line-height: 1.45;">
                  <i class="fa-solid fa-stopwatch"></i> <strong>The '2-Quote Dual Anchor' Rule (10–12 Mins Budget):</strong> Write exactly TWO short paragraphs (Source B, then Source C). Each paragraph weaves 2 direct quotes: Quote 1 anchors what the source literally says; Quote 2 bridges into your historical validation and ONE aspect of provenance (author or purpose). <strong>Zero marks for introductions, comparisons between sources, or conclusions!</strong>
                </div>
                ${
                  q.examiner_tip
                    ? `
                  <div style="grid-column: 1 / -1; margin-top: 4px; padding: 6px 10px; background: #fff1f2; border-left: 3px solid #e11d48; border-radius: 4px; font-size: 0.8rem; color: #9f1239; font-weight: 600;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Topic Trap Alert:</strong> ${q.examiner_tip}
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `;
        }

        const promptHtml =
          q.prompt && !isSpoilerPrompt
            ? `
          <div style="font-size: 0.95rem; color: #334155; margin-bottom: 12px; line-height: 1.5; background: #f8fafc; padding: 10px 14px; border-left: 3px solid #64748b; border-radius: 4px;">
            <strong><i class="fa-solid fa-circle-info" style="color: #3b82f6; margin-right: 6px;"></i> Guidance:</strong> ${q.prompt}
          </div>
        `
            : '';

        const modelAns =
          q.model ||
          q.model_answer ||
          q.model_tiers?.tier_16m?.text ||
          q.model_tiers?.tier_12m?.text ||
          q.model_tiers?.tier_8m?.text ||
          q.model_tiers?.tier_4m?.text ||
          '';
        let modelBoxHtml = '';

        if (q.model_tiers) {
          const tiers = q.model_tiers;
          const tierKeys = Object.keys(tiers);
          const defaultKey = tiers.tier_20m
            ? 'tier_20m'
            : tiers.tier_16m
            ? 'tier_16m'
            : tiers.tier_12m
            ? 'tier_12m'
            : tiers.tier_8m
            ? 'tier_8m'
            : tiers.tier_4m
            ? 'tier_4m'
            : tiers.tier_2m
            ? 'tier_2m'
            : tierKeys[tierKeys.length - 1];

          const tabButtonsHtml = tierKeys
            .map((key, idx) => {
              const rawT = tiers[key];
              const t = typeof rawT === 'string' ? { title: key.replace(/^tier_/, '').toUpperCase(), text: rawT } : (rawT || {});
              const isActive = key === defaultKey;
              const isTop = (key === defaultKey);
              const isMiddle = (!isTop && idx > 0 && idx < tierKeys.length - 1);
              const btnBg = isActive ? '#0f172a' : '#ffffff';
              const btnColor = isActive ? '#ffffff' : '#334155';
              const btnBorder = isActive ? '#0f172a' : '#cbd5e1';
              const btnWeight = isActive ? '700' : '600';
              const badgeIcon = isTop
                ? 'fa-star'
                : isMiddle
                ? 'fa-list-check'
                : 'fa-pen-to-square';
              return `
              <button type="button" class="btn model-tier-tab-btn ${isActive ? 'active' : ''}" data-action="switch-model-tier" data-target-tier="tier-${key}-${qUid}" style="padding: 6px 12px; font-size: 0.8rem; font-weight: ${btnWeight}; border-radius: 6px; border: 1.5px solid ${btnBorder}; background: ${btnBg}; color: ${btnColor}; cursor: pointer; transition: all 0.15s ease; display: inline-flex; align-items: center; gap: 5px;">
                <i class="fa-solid ${badgeIcon}"></i> ${t.title || key}
              </button>
            `;
            })
            .join('');

          const panesHtml = tierKeys
            .map((key, idx) => {
              const rawT = tiers[key];
              const t = typeof rawT === 'string' ? { title: key.replace(/^tier_/, '').toUpperCase(), text: rawT } : (rawT || {});
              const isActive = key === defaultKey;
              const isTop = key === defaultKey;
              const isMiddle = !isTop && idx > 0;
              const hasDualOptions = Array.isArray(t.options) && t.options.length > 0;
              const wordCount = (t.text || '').trim().split(/\s+/).filter(Boolean).length;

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

              const dualOptionsBodyHtml = hasDualOptions
                ? `
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-bottom: 12px;">
                    ${t.options
                      .map((opt, oIdx) => {
                        const optWords = String(opt.text || '')
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean).length;
                        return `
                          <div style="background: #f8fafc; border: 1.5px solid #bbf7d0; border-top: 3.5px solid #10b981; border-radius: 8px; padding: 12px 14px; display: flex; flex-direction: column; justify-content: space-between;">
                            <div>
                              <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #dcfce7;">
                                <span style="font-size: 0.76rem; font-weight: 800; color: #065f46; text-transform: uppercase; letter-spacing: 0.3px;">
                                  ${opt.label || `Option ${String.fromCharCode(65 + oIdx)} (4/4)`}
                                </span>
                                <span style="font-size: 0.72rem; font-weight: 700; color: #047857; background: #ecfdf5; padding: 1.5px 7px; border-radius: 9999px; border: 1px solid #a7f3d0; white-space: nowrap;">
                                  ${optWords} words
                                </span>
                              </div>
                              <div style="font-size: 0.94rem; line-height: 1.58; color: #0f172a;">
                                ${typeof formatBold !== 'undefined' ? formatBold(opt.text) : opt.text}
                              </div>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                `
                : `
                  <div style="font-size: 0.98rem; line-height: 1.6; color: #0f172a; margin-bottom: 12px;">
                    ${typeof formatBold !== 'undefined' ? formatBold(t.text) : t.text}
                  </div>
                `;

              const wordCountPillText = hasDualOptions
                ? `${t.options.length} Full-Mark Angles (~${Math.round(
                    t.options.reduce(
                      (acc, o) =>
                        acc +
                        String(o.text || '')
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean).length,
                      0,
                    ) / t.options.length,
                  )}w each)`
                : `${wordCount} words`;

              return `
              <div id="tier-${key}-${qUid}" class="model-tier-pane" style="display: ${isActive ? 'block' : 'none'};">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid ${themeBorder};">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="background: ${themeBadgeBg}; color: ${themeBadgeColor}; font-weight: 800; font-size: 0.78rem; padding: 2px 8px; border-radius: 4px; letter-spacing: 0.5px; text-transform: uppercase;">
                      ${t.score || t.level}
                    </span>
                    <span style="font-size: 0.8rem; font-weight: 600; color: #64748b;">
                      ${t.level || ''}
                    </span>
                  </div>
                  <span style="font-size: 0.78rem; font-weight: 700; color: #64748b; background: #ffffff; padding: 2px 8px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    ${wordCountPillText}
                  </span>
                </div>
                ${dualOptionsBodyHtml}
                ${
                  t.verdict
                    ? `
                  <div style="background: ${verdictBg}; border-left: 3.5px solid ${verdictBorder}; padding: 10px 14px; border-radius: 0 6px 6px 0; font-size: 0.86rem; line-height: 1.5; color: ${verdictColor};">
                    <strong style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.4px;">
                      <i class="fa-solid fa-clipboard-check"></i> Examiner-Style Assessment Verdict:
                    </strong>
                    <div>${typeof formatBold !== 'undefined' ? formatBold(t.verdict) : t.verdict}</div>
                  </div>
                `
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

          modelBoxHtml = `
            <div id="ep-model-${qUid}" class="scaffold-box model-box model-tier-container" style="display:none; margin-top: 15px; background: #ffffff; border: 1.5px solid #10b981; border-radius: 10px; padding: 16px; box-shadow: 0 4px 16px rgba(16, 185, 129, 0.08);">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
                <span style="font-weight: 800; font-size: 0.82rem; color: #065f46; text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 6px;">
                  <i class="fa-solid fa-scale-balanced" style="color: #10b981;"></i> ${tierKeys.length}-Tier Exam-Style Mark Scheme Ladder
                </span>
                <span style="font-size: 0.74rem; font-weight: 600; color: #64748b;">
                  Toggle rungs to analyse mark boundaries
                </span>
              </div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 5px; border-radius: 8px;">
                ${tabButtonsHtml}
              </div>
              ${panesHtml}
            </div>
          `;
        } else if (modelAns) {
          const flatWordCount = String(modelAns)
            .replace(/<[^>]+>/g, ' ')
            .trim()
            .split(/\s+/)
            .filter(Boolean).length;
          modelBoxHtml = `
            <div id="ep-model-${qUid}" class="scaffold-box model-box" style="display:none; margin-top: 15px; background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 10px; padding: 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #bbf7d0;">
                <span style="background: #16a34a; color: #ffffff; font-size: 0.74rem; font-weight: 800; padding: 3px 9px; border-radius: 5px; letter-spacing: 0.04em; text-transform: uppercase;">
                  <i class="fa-solid fa-star"></i> Examiner Model Answer (Grade 8/9)
                </span>
                <span style="font-size: 0.76rem; font-weight: 700; color: #065f46; background: #ffffff; padding: 2px 8px; border-radius: 12px; border: 1px solid #a7f3d0;">
                  ${flatWordCount} words
                </span>
              </div>
              <div style="font-size: 0.96rem; line-height: 1.65; color: #14532d;">
                ${(typeof formatBold !== 'undefined' ? formatBold(String(modelAns)) : String(modelAns)).replace(/\n/g, '<br>')}
              </div>
            </div>
          `;
        }

        const wbMeta = q._isExtraMock
          ? {
              inWorkbook: false,
              label: `Extra Exam Practice • ${q.mockTitle || 'Unseen Mock Bank'}`,
            }
          : wbMetaOverride || getWorkbookTaskMeta(unitId, lesson?.id, q, q.question, qIdx, lesson);

        const inWorkbook = !wbMeta || wbMeta.inWorkbook !== false;

        const isPaper3InterpVerdict =
          /how far do you agree with interpretation/i.test(q.question || '') ||
          (['weimar_nazi_germany', 'russia_soviet_union', 'maos_china', 'usa'].includes(unitId) && isVerdict16);

        const bulletItems =
          Array.isArray(q.bullet_points) && q.bullet_points.length > 0
            ? q.bullet_points
            : isGcseCleanExam &&
                !isPaper3InterpVerdict &&
                Array.isArray(q.stimulus) &&
                q.stimulus.length > 0 &&
                q.stimulus.every(
                  (s) =>
                    typeof s === 'string' &&
                    s.length < 120 &&
                    !/^(?:\*\*)?(?:Source|Interpretation)\b/i.test(s.trim()),
                )
              ? q.stimulus
              : !isPaper3InterpVerdict
                ? extractEmbeddedStimulusBullets(q.question)
                : null;

        let bulletHtml = '';
        if (bulletItems) {
          const isAqaBullets = String(unitId || '').startsWith('aqa_') || String(q.type || '').startsWith('aqa_');
          bulletHtml = `
            <div class="edexcel-stimulus-bullet-box" style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-left: 4px solid #1e3a8a; border-radius: 6px; padding: 10px 14px; margin: 6px 0 12px 0;">
              <div style="font-size: 0.8rem; font-weight: 700; color: #1e3a8a; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.45px;">
                <i class="fa-solid fa-list-check" style="margin-right: 5px;"></i> ${isAqaBullets ? 'Explain your answer with reference to BOTH bullet points:' : 'You may use the following in your answer:'}
              </div>
              <ul style="margin: 0; padding-left: 22px; font-size: 0.92rem; color: #0f172a; font-weight: 600; line-height: 1.5;">
                ${bulletItems.map((b) => `<li>${b}</li>`).join('')}
              </ul>
              ${isAqaBullets ? '' : `<div style="font-size: 0.8rem; color: #475569; font-weight: 600; margin-top: 5px; font-style: italic;">
                You must also use information of your own.
              </div>`}
            </div>
          `;
        }

        let followUpTemplateHtml = '';
        let fuModelPartsForProjector = null;
        if (isFollowUp) {
          const fuBuilt = buildFollowUpExamLayoutHTML(q, qUid, modelAns);
          followUpTemplateHtml = fuBuilt.html;
          fuModelPartsForProjector = fuBuilt.parts;
        }
        const effectiveStampHtml = isGcseCleanExam ? '' : stampHtml;
        const effectivePromptHtml = isGcseCleanExam ? '' : promptHtml;

        const { marks, projectorMarksLabel, qCode, pillLabel } = inferQuestionMarksAndCode(q, qIdx);
        const targetMins =
          parseInt(q.targetMins, 10) || getRecommendedExamMins(marks, unitId);
        const paperCode = q.paperCode || getCanonicalGcsePaperCode(unitId);

        if (isGCSE) {
          registerUnifiedExamQuestion(qUid, {
            id: qUid,
            qCode,
            type: q.type || q.tariff || (String(unitId || '').startsWith('aqa_') ? 'AQA Exam Question' : 'Edexcel Exam Question'),
            marks,
            marksDisplay: projectorMarksLabel,
            targetMins,
            paperCode,
            inWorkbook,
            mockTitle: inWorkbook ? wbMeta?.label || 'In Printed Workbook' : q.mockTitle || wbMeta?.label || 'Extra Exam Practice',
            questionText: String(q.question || '').replace(/\n/g, '<br>'),
            stimulus: bulletItems || [],
            sourceExtract: embeddedStim.projectorHtml || '',
            followUpParts: fuModelPartsForProjector,
          });
        }

        const mockNumMatch =
          q._isExtraMock && q.mockTitle
            ? String(q.mockTitle).match(/\bMock(?:\s+Paper)?\s+(\d+)\b/i)
            : null;
        const originShort = inWorkbook
          ? shortenWorkbookOriginLabel(wbMeta?.label, true)
          : q._isExtraMock
            ? mockNumMatch
              ? `Extra • Mock ${mockNumMatch[1]}`
              : 'Extra Mock'
            : 'Extension';
        const stemPreview = cleanStemForStripSummary(q.question);
        const hasAnyModel = Boolean(modelAns || q.model_tiers);

        const timerBarHtml = isGCSE ? renderInlineTaskTimerBarHTML(qUid, targetMins) : '';

        const mockPdfLinkHtml =
          q._isExtraMock && q.pdfUrl && String(q.pdfUrl).includes('/mocks/')
            ? `
              <a href="${getAssetUrl(q.pdfUrl)}" target="_blank" rel="noopener noreferrer" style="background: #ffffff; color: #334155; border: 1.5px solid #cbd5e1; padding: 6px 12px; border-radius: 7px; font-weight: 600; font-size: 0.81rem; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; margin-left: auto;">
                <i class="fa-regular fa-file-pdf" style="color: #dc2626;"></i> Mock Booklet PDF
              </a>
            `
            : '';

        const actionBarHtml = `
          <div class="wb-unified-control-bar no-print" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
            ${
              scaffoldBtnsHtml
                ? `<div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px;">${scaffoldBtnsHtml}</div>`
                : ''
            }
            <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-left: ${scaffoldBtnsHtml ? 'auto' : '0'};">
              ${
                hasAnyModel
                  ? `
                <button type="button" id="exam-model-btn-${qUid}" onclick="window.toggleExamCardModelAnswer('${qUid}')" style="background: #f0fdf4; color: #166534; border: 1.5px solid #86efac; padding: 5px 11px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                  <i class="fa-regular fa-eye" style="color: #16a34a;"></i> Model Answer &amp; Mark Scheme
                </button>
              `
                  : ''
              }
              ${
                isGCSE
                  ? `
                <button type="button" onclick="window.toggleExamCardTimer('${qUid}', ${targetMins})" style="background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                  <i class="fa-regular fa-clock" style="color: #2563eb;"></i> Timer (${targetMins}m)
                </button>
                <button type="button" onclick="window.openExamCardProjector('${qUid}')" style="background: #f8fafc; color: #0f172a; border: 1.5px solid #cbd5e1; padding: 5px 10px; border-radius: 7px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;">
                  <i class="fa-solid fa-expand" style="color: #475569;"></i> Projector
                </button>
              `
                  : ''
              }
              ${mockPdfLinkHtml}
            </div>
          </div>
        `;

        return `
          <details class="wb-question-strip wb-thin-strip ${inWorkbook ? 'wb-strip-green' : 'wb-strip-blue'}">
            <summary>
              <div class="wb-strip-left">
                <span class="wb-origin-pill ${inWorkbook ? 'wb-origin-green' : 'wb-origin-blue'}" title="${escStimAttr(wbMeta?.label || '')}">
                  <i class="fa-solid ${inWorkbook ? 'fa-book-open' : 'fa-layer-group'}"></i> ${originShort}
                </span>
                <span class="wb-tariff-pill">${pillLabel}</span>
                <span class="wb-stem-preview wb-strip-stem">${stemPreview}</span>
              </div>
              <div class="wb-strip-right">
                <span class="wb-mins-pill"><i class="fa-regular fa-clock"></i> ${targetMins}m</span>
                <span class="wb-strip-toggle-txt">
                  <span class="wb-lbl-closed">Open</span><span class="wb-lbl-open">Close</span>
                  <i class="fa-solid fa-chevron-down wb-strip-caret"></i>
                </span>
              </div>
            </summary>
            <div class="wb-strip-body">
              ${embeddedStim.html}
              <div class="wb-writing-workspace">
                ${bulletHtml}
                ${followUpTemplateHtml}
                ${effectiveStampHtml}
                ${effectivePromptHtml}
                ${actionBarHtml}
                ${scaffoldDrawersHtml}
                ${timerBarHtml}
                ${modelBoxHtml}
              </div>
            </div>
          </details>
        `;
      };

      const greenQuestionEntries = [];
      const blueQuestionEntries = [];
      const seenEpStems = new Set();

      epQuestions.forEach((q, qIdx) => {
        const rawStem = String(q?.question || q?.prompt || '').trim();
        const isStimulusBased = /\b(?:Sources?\s+[A-E]|Interpretations?\s*[12]|infer|how\s+useful|follow\s+up)\b/i.test(rawStem);
        const normEpStem = rawStem
          .replace(/^(?:q(?:uestion)?\s*)?\d+\s*(?:\([a-d]\))?[\.:\s-]*/i, '')
          .replace(/\[\s*\d+[^\]]*\]|\(\s*\d+\s*marks?\s*\)/gi, '')
          .replace(/[^a-z0-9]+/gi, ' ')
          .trim()
          .toLowerCase();
        if (!isStimulusBased && normEpStem.length >= 12) {
          if (seenEpStems.has(normEpStem)) return;
          seenEpStems.add(normEpStem);
        }

        const meta = getWorkbookTaskMeta(
          unitId,
          lesson?.id,
          q,
          q.question || q.prompt || '',
          qIdx,
          lesson,
        );
        if (meta && meta.inWorkbook === false) {
          blueQuestionEntries.push({ q, qIdx, meta });
        } else {
          greenQuestionEntries.push({ q, qIdx, meta });
        }
      });

      normalizedExtraMocks.forEach((mq, mIdx) => {
        blueQuestionEntries.push({
          q: mq,
          qIdx: epQuestions.length + mIdx,
          meta: {
            inWorkbook: false,
            label: `Extra Exam Practice • ${mq.mockTitle || 'Unseen Mock Bank'}`,
          },
        });
      });

      const totalGreenInWb = greenQuestionEntries.length + unifiedMapStripItems.length;
      const countPillsHtml = [
        totalGreenInWb > 0
          ? `<span class="wb-origin-pill wb-origin-green"><i class="fa-solid fa-book-open"></i> ${totalGreenInWb} in Workbook</span>`
          : '',
        blueQuestionEntries.length > 0
          ? `<span class="wb-origin-pill wb-origin-blue"><i class="fa-solid fa-layer-group"></i> ${blueQuestionEntries.length} Extra Practice</span>`
          : '',
      ]
        .filter(Boolean)
        .join('');

      htmlExamPractice = htmlExamPractice.replace(
        '__WB_COUNT_PILLS_PLACEHOLDER__',
        countPillsHtml,
      );

      unifiedMapStripItems.forEach((st) => {
        htmlExamPractice += `
          <details class="wb-question-strip wb-thin-strip wb-strip-green">
            <summary>
              <div class="wb-strip-left">
                <span class="wb-origin-pill wb-origin-green" title="In Printed Workbook">
                  <i class="fa-solid fa-book-open"></i> Workbook
                </span>
                <span class="wb-tariff-pill">${st.tariffTag}</span>
                <span class="wb-stem-preview wb-strip-stem">${st.stemPreview}</span>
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
        `;
      });

      const extractFirstWorkbookPage = (label) => {
        const m = String(label || '').match(/\b(?:Pages?|P{1,2}\.)\s*(\d+)/i);
        return m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER;
      };
      const sortedGreenEntries = greenQuestionEntries
        .map((entry, idx) => ({ entry, idx, firstPage: extractFirstWorkbookPage(entry.meta?.label) }))
        .sort((a, b) => (a.firstPage !== b.firstPage ? a.firstPage - b.firstPage : a.idx - b.idx))
        .map((x) => x.entry);

      sortedGreenEntries.forEach(({ q, qIdx, meta }) => {
        htmlExamPractice += renderQuestion(q, qIdx, meta);
      });
      blueQuestionEntries.forEach(({ q, qIdx, meta }) => {
        htmlExamPractice += renderQuestion(q, qIdx, meta);
      });

      htmlExamPractice += `</div></div>`;
    }
  }

  return htmlExamPractice;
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
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                  <strong style="color: #0369a1; font-size: 1.05rem;"><i class="fa-solid fa-earth-americas"></i> Interactive Whiteboard Explorer (Middle East):</strong>
                  <div style="display: flex; gap: 8px;">
                    <a href="https://www.google.com/maps/@31.2,35.2,6z" target="_blank" rel="noopener noreferrer" style="font-size: 0.85rem; color: #0284c7; font-weight: 600; text-decoration: none; background: #e0f2fe; padding: 4px 10px; border-radius: 4px; border: 1px solid #7dd3fc;">
                      <i class="fa-brands fa-google"></i> Google Maps Fullscreen
                    </a>
                  </div>
                </div>
                <p style="font-size: 0.85rem; color: #475569; margin: 0 0 10px 0;">Use mouse wheel or touch to zoom in/out on national borders, the Suez Canal, Straits of Tiran, Jerusalem, and regional waterways during classroom discussion.</p>
                <div style="width: 100%; height: 420px; border-radius: 6px; overflow: hidden; border: 1.5px solid #0284c7; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
                  <iframe width="100%" height="100%" frameborder="0" scrolling="no" marginheight="0" marginwidth="0" src="https://www.openstreetmap.org/export/embed.html?bbox=25.0%2C20.0%2C55.0%2C38.0&amp;layer=mapnik&amp;marker=31.5%2C35.0" style="border: 0;"></iframe>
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
                <span>${qNum}Pupil Workbook &bull; ${isAqaTaskCard ? 'AQA GCSE Exam Practice' : 'Edexcel Exam Practice'}</span>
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

            <!-- Student Response Textarea -->
            <div style="margin-bottom: 14px;">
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
            'Workbook Assessment Practice',
        ),
        bodyHtml: gcseHtml,
      });
    }

    if (gcseStripItems.length > 0) {
      const stationHeading =
        lesson.extended && lesson.extended.title && /map\s*task/i.test(lesson.extended.title)
          ? 'Pupil Workbook Activities &bull; Geographical Foundation'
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
                <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.05rem; font-weight: 800; color: #0f172a; line-height: 1.2;">${stationHeading}</div>
                <div style="font-size: 0.73rem; color: #64748b; font-weight: 600;">Select any workbook strip below to open interactive maps, writing space &amp; reference keys</div>
              </div>
            </div>
            <div class="wb-station-actions" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex-shrink: 1; min-width: 0; max-width: 100%;">
              <span class="wb-origin-pill wb-origin-green">
                <i class="fa-solid fa-book-open"></i> ${gcseStripItems.length} in Workbook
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
                      <i class="fa-solid fa-book-open"></i> Workbook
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
