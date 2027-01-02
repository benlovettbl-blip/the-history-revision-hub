import { findMasterpieceByExactImagePath } from '../../data/lesson_masterpiece_map.js';
import { generateKeyIndividualEmbedHTML } from '../../key_individuals.js';
import { appStore } from '../store.js';
import { getAssetUrl } from '../assets.js';
import { getSourceTourForAsset } from '../source_tour_engine.js';
import {
  getWorkbookPageAnchorSync as getWorkbookPageAnchor,
  getLessonTextbookLocatorSync as getLessonTextbookLocator,
  findMuseumExhibitByImageSync as findMuseumExhibitByImage,
} from '../../data/unit_runtime_loader.js';
import {
  renderStageQuestionBarHTML,
  hydrateStageQuestionBars,
} from '../stage_check_panel.js';
import { renderAudioPlaybackBar } from '../speech.js';
import { renderColdOpenLede } from '../cold_open_engine.js';
import { renderBlockVideoMicroPillHTML } from '../video_utils.js';
import { formatVisualPlateCaption } from '../narrative_annotator.js';
import { isKs2UnitId } from '../../utils/ks2_mode.js';
import { isLocalHistoryPackEnabledForSchool } from '../school_config.js';
import {
  renderVisualOrganiserDrawerHTML,
  bindVisualOrganiser,
} from '../visual_organiser_engine.js';
import {
  getExtensionsForLessonSync,
  matchExtensionForBlock,
  renderInlineExtensionPillHTML,
} from '../../extension_registry.js';
import {
  LAZY_IMG_PLACEHOLDER,
  escSpineHtml,
  escHtmlSafe,
  escAttrSafe,
  checkIsKs2,
  checkIsKs3,
  formatBold,
} from './lesson_taxonomy.js';
import {
  getArchivalSourceDiscussionComponents,
  createLessonInlineSourceDrawerRenderer,
} from './source_drawer_renderer.js';
import {
  renderSpeakableVocabChipHTML,
  renderLessonNoteScaffold,
} from './lesson_launchpad_and_donow.js';
import {
  renderSourceUtilityTaskHTML,
  renderHistoricalInterpretationsTaskHTML,
  openHotspotWhiteboardModal,
  initCrummackInteractiveFeatures,
  cleanSpotLabel,
  cleanSpotTitle,
} from './exam_and_projector_panes.js';

export function resolveMuseumPlateExhibit(imgPath, activeUnitId, isKs2Mode) {
  const match = findMuseumExhibitByImage(imgPath, activeUnitId);
  if (!match) return null;
  const staffOn =
    typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('staff-mode-active'));
  if (isKs2Mode && !staffOn && !isKs2UnitId(match.unitId)) {
    return null;
  }
  return match;
}

export function renderMuseumPlateActionHTML(exhibit, activeUnitId) {
  if (!exhibit || !exhibit.id) return '';
  const safeId = String(exhibit.id).replace(/[^a-zA-Z0-9_-]/g, '');
  const preferredUnit = String(activeUnitId || exhibit.unitId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const isSolemn = exhibit.tone === 'solemn';
  const label = isSolemn ? 'Archival Witness &middot; Listen' : 'Open in Museum &middot; Listen';
  const srTitle = escSpineHtml(exhibit.name || 'this museum object');
  return `<button type="button" class="hh-plate-museum-btn${isSolemn ? ' is-solemn' : ''}" data-museum-exhibit-id="${safeId}" onclick="window.hhOpenMuseumExhibit && window.hhOpenMuseumExhibit({ exhibitId: '${safeId}', unitId: '${preferredUnit}', autoPlayAudio: true });"><i class="fa-solid fa-landmark" aria-hidden="true"></i><span>${label}</span><span class="hh-sr-only"> to ${srTitle}</span></button>`;
}


export function renderLessonNarrativeStagesSection({
  lesson,
  activeUnit,
  unitId,
  isCme,
  isKs2,
  isKs3,
  isTrip,
  exerciseBookOn,
  currentIndex,
  cleanLessonHeading,
  lessonMasterpieces,
  enquiryText,
  isNarrativeAudioPending,
  narrativeAnnotator,
  renderSourceEnquiryBox,
}) {
  let htmlNarrative = '';
  let htmlSpineInner = '';
  let stageQuestionCount = 0;
    htmlNarrative += `
        <div class="phase-card">
      `;

    htmlNarrative += renderColdOpenLede(lesson, { isKs2, renderAudioPlaybackBar });

    if (lesson.aqa_historic_environment) {
      const mountId = `aqa-he-studio-mount-${lesson.id || 'current'}`;
      htmlNarrative += `<div id="${mountId}" class="aqa-he-lesson-mount"></div>`;
      window.postRenderHooks.push(() => {
        const el = document.getElementById(mountId);
        if (el && typeof window.mountAqaHistoricEnvironment === 'function') {
          window.mountAqaHistoricEnvironment(el, {
            unitId,
            ...(lesson.aqa_historic_environment || {}),
          });
        }
      });
    }

    if (lesson.note_scaffold) {
      htmlNarrative += renderLessonNoteScaffold(lesson, unitId);
      window.postRenderHooks.push(() => {
        if (lesson.note_scaffold && Array.isArray(lesson.note_scaffold.blocks)) {
          lesson.note_scaffold.blocks.forEach((_, idx) => {
            const textarea = document.getElementById(`note-text-${lesson.id}-${idx}`);
            if (textarea) {
              const saved = localStorage.getItem(`med_note_${lesson.id}_${idx}`);
              if (saved) textarea.value = saved;
            }
          });
        }
      });
    }

    if (Array.isArray(lesson.contested_terms) && lesson.contested_terms.length > 0) {
      const escCt = (val) =>
        String(val || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      const termCount = lesson.contested_terms.length;
      htmlNarrative += `
        <details class="contested-terms-strip" id="contested-terms-${lesson.id || 'current'}">
          <summary class="contested-terms-summary">
            <div class="contested-terms-summary-left">
              <span class="contested-terms-badge">
                <i class="fa-solid fa-language"></i>
                <span>One Land, Two Vocabularies</span>
              </span>
              <span class="contested-terms-subtitle">
                ${termCount} paired historical ${termCount === 1 ? 'term' : 'terms'} &middot; Why historians encounter different names for the same events
              </span>
            </div>
            <span class="contested-terms-toggle">
              <span class="ct-lbl-closed">View Guide</span>
              <span class="ct-lbl-open">Close</span>
              <span class="ct-caret">&#9662;</span>
            </span>
          </summary>
          <div class="contested-terms-body">
            ${lesson.contested_terms
              .map(
                (ct) => `
              <div class="contested-term-item">
                <div class="contested-term-pair-grid">
                  <div class="contested-term-box">
                    ${ct.used_by_a ? `<span class="contested-used-by">${escCt(ct.used_by_a)}</span>` : ''}
                    <div class="contested-term-label">${escCt(ct.term_a || '')}</div>
                  </div>
                  <div class="contested-term-arrow" aria-hidden="true">&harr;</div>
                  <div class="contested-term-box">
                    ${ct.used_by_b ? `<span class="contested-used-by">${escCt(ct.used_by_b)}</span>` : ''}
                    <div class="contested-term-label">${escCt(ct.term_b || '')}</div>
                  </div>
                </div>
                ${ct.note ? `<p class="contested-term-note">${typeof formatBold === 'function' ? formatBold(escCt(ct.note)) : escCt(ct.note)}</p>` : ''}
              </div>
            `,
              )
              .join('')}
          </div>
        </details>
      `;
    }

    // --- UNIVERSAL TWO-BEAT CHRONOLOGY SPINE / ENQUIRY ROADMAP (KS2, KS3, GCSE) ---
    const isThematicSpine = lesson.spine_mode === 'thematic';
    let spineItems = [];
    if (
      lesson.causal_domino_spine &&
      Array.isArray(lesson.causal_domino_spine.stages) &&
      lesson.causal_domino_spine.stages.length > 0
    ) {
      spineItems = lesson.causal_domino_spine.stages.map((s, i) => {
        let catalystText = s.trigger || s.desc || '';
        if (s.because && !catalystText.includes(s.because)) {
          if (catalystText && !/[.?!]$/.test(catalystText.trim())) {
            catalystText = catalystText.trim() + '.';
          }
          catalystText = catalystText ? `${catalystText} ${s.because}` : s.because;
        }
        return {
          step: s.step || i + 1,
          date: s.date || '',
          theme: s.theme || (isThematicSpine ? s.date || '' : ''),
          title: s.title || '',
          desc: s.trigger || s.desc || '',
          actor: s.actor || '',
          tag: s.tag || '',
          catalyst: catalystText,
          consequence: s.therefore || s.outcome || s.significance || '',
          question: s.question || s.workbook_question || '',
          para_ref: s.para_ref || s.paraRef || '',
          connective: s.connective || '',
        };
      });
    } else if (
      lesson.workbook_stages &&
      Array.isArray(lesson.workbook_stages) &&
      lesson.workbook_stages.length > 0
    ) {
      spineItems = lesson.workbook_stages.map((st, i) => {
        const bulletText = st.bullets && Array.isArray(st.bullets) ? st.bullets.join('. ') : '';
        let catalystText = bulletText || st.desc || st.focus_clue || '';
        if (st.focus_clue && !catalystText.includes(st.focus_clue)) {
          catalystText = catalystText ? `${catalystText}. ${st.focus_clue}` : st.focus_clue;
        }
        return {
          step: st.step || i + 1,
          date: st.date || st.dates || '',
          theme: st.theme || (isThematicSpine ? st.date || st.dates || '' : ''),
          title: st.heading || st.questionHeading || `Enquiry Stage ${i + 1}`,
          desc: bulletText || st.desc || '',
          actor: st.actor || '',
          tag: '',
          catalyst: catalystText,
          consequence: st.therefore || st.outcome || st.significance || '',
          question: st.question || st.prompt || '',
          para_ref: st.para_ref || st.paraRef || '',
          connective: st.connective || '',
        };
      });
    } else if (
      lesson.timeline_anchor &&
      Array.isArray(lesson.timeline_anchor) &&
      lesson.timeline_anchor.length > 0
    ) {
      spineItems = lesson.timeline_anchor.map((a, i) => ({
        step: i + 1,
        date: a.date || '',
        theme: a.theme || (isThematicSpine ? a.date || '' : ''),
        title: a.title || '',
        desc: a.desc || '',
        actor: '',
        tag: '',
        catalyst: a.desc || a.trigger || '',
        consequence: a.therefore || a.outcome || a.significance || '',
        question: a.question || '',
        para_ref: a.para_ref || a.paraRef || '',
        connective: '',
      }));
    }

    if (spineItems.length > 0) {
      let lIdx = 0;
      if (typeof unitData !== 'undefined' && unitData && Array.isArray(unitData.lessons)) {
        lIdx = unitData.lessons.findIndex((l) =>
          l.id && lesson.id ? l.id === lesson.id : l.title === lesson.title,
        );
        if (lIdx === -1) lIdx = 0;
      }
      const pageAnchor = getWorkbookPageAnchor(
        unitId || (typeof window !== 'undefined' ? window.currentUnitId : ''),
        lesson,
        lIdx,
      );

      htmlSpineInner += `
        <div id="lesson-chronology-spine" class="timeline-anchor-details cme-chronology-spine universal-chronology-spine" style="background: #ffffff; border: 1.5px solid #cbd5e1; border-top: 4px solid #0284c7; border-radius: 8px; margin-bottom: 36px; box-shadow: 0 2px 6px rgba(0,0,0,0.04); overflow: hidden;">
          <!-- Master Header Bar -->
          <div style="padding: 12px 18px; font-weight: 700; color: #0f172a; display: flex; align-items: center; justify-content: space-between; user-select: none; background: #f8fafc; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span style="background: ${isThematicSpine ? '#0f766e' : '#0284c7'}; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 0.68rem; font-weight: 800; padding: 2.5px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">${isThematicSpine ? `${spineItems.length}-Stage Enquiry Roadmap` : 'Chronology Spine'}</span>
              <span style="font-weight: 800; font-size: 0.98rem; color: #0f172a; font-family: 'Inter', sans-serif;">${isThematicSpine ? 'Core Thematic Pillars &amp; Enquiry Focus' : 'Key Turning Points &amp; Causal Dominoes'}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              ${pageAnchor ? `<span style="font-size: 0.74rem; font-weight: 700; color: #0369a1; background: #f0f9ff; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 12px;"><i class="fa-solid fa-book-open" style="color: #0284c7; margin-right: 4px;"></i> Workbook Spread: ${pageAnchor.label}</span>` : ''}
              <button type="button" class="btn btn-toggle-all-stages btn-toggle-all-consequences" onclick="event.stopPropagation(); window.toggleAllSpineStages(this);" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 700; color: #0369a1; background: #ffffff; border: 1.2px solid #bae6fd; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Expand or collapse all historical answer stages across all cards">
                <i class="fa-solid fa-eye" style="font-size: 0.70rem;"></i> <span class="toggle-stage-text toggle-consequence-text">Reveal All Stages</span>
              </button>
              ${unitId === 'cme_new' ||
          (typeof window !== 'undefined' &&
            (window.currentUnitId === 'cme_new' ||
              window.currentUnitId === 'gcse_middle_east_1945_1995'))
          ? `
              <button type="button" class="btn btn-timeline-jump" onclick="event.stopPropagation(); if(typeof window.saveUnitReturnOrigin==='function'){window.saveUnitReturnOrigin();} if(typeof window.switchView==='function'){window.switchView('timeline', 'cme_new');}else if(typeof window.navigateTo==='function'){window.navigateTo('timeline');}" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 700; color: #1e3a8a; background: #eff6ff; border: 1.2px solid #bfdbfe; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Jump to interactive chronological Living Timeline">
                <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb;"></i> Full Living Timeline &rarr;
              </button>
              `
          : unitId === 'first_british_empire' ||
              (typeof window !== 'undefined' && window.currentUnitId === 'first_british_empire')
            ? `
              <button type="button" class="btn btn-atlas-spine-jump no-print" onclick="event.stopPropagation(); if(window.openFbeEmpireAtlasModal){window.openFbeEmpireAtlasModal({ lessonIndex: ${lIdx} });}" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #0c4a6e; background: #e0f2fe; border: 1.2px solid #7dd3fc; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Open high-resolution 7-Era Historical Atlas synced to this enquiry (Shortcut: M)">
                <i class="fa-solid fa-earth-americas" style="color: #0284c7;"></i> Era Map &amp; Atlas
              </button>
              <button type="button" class="btn btn-timeline-jump no-print" onclick="event.stopPropagation(); if(typeof window.saveUnitReturnOrigin==='function'){window.saveUnitReturnOrigin();} if(typeof window.switchView==='function'){window.switchView('timeline', 'first_british_empire');}else if(typeof window.navigateTo==='function'){window.navigateTo('timeline');}" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 700; color: #1e3a8a; background: #eff6ff; border: 1.2px solid #bfdbfe; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Jump to interactive chronological Living Timeline (1600–1838)">
                <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb;"></i> Living Timeline &rarr;
              </button>
              `
            : unitId === 'american_west' ||
                (typeof window !== 'undefined' && window.currentUnitId === 'american_west')
              ? `
              <button type="button" class="btn btn-atlas-spine-jump no-print" onclick="event.stopPropagation(); if(window.openAwFrontierAtlasModal){window.openAwFrontierAtlasModal({ lessonIndex: ${lIdx} });}" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #92400e; background: #fffbeb; border: 1.2px solid #fcd34d; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Open 3-Era Chronological American West Atlas synced to this Key Topic (Shortcut: M)">
                <i class="fa-solid fa-compass" style="color: #b45309;"></i> Era Map &amp; Atlas
              </button>
              <button type="button" class="btn btn-timeline-jump no-print" onclick="event.stopPropagation(); if(typeof window.saveUnitReturnOrigin==='function'){window.saveUnitReturnOrigin();} if(typeof window.switchView==='function'){window.switchView('timeline', 'american_west');}else if(typeof window.navigateTo==='function'){window.navigateTo('timeline');}" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 700; color: #1e3a8a; background: #eff6ff; border: 1.2px solid #bfdbfe; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Jump to Chronological &amp; 4-Strand Thematic Living Timeline (c1835–c1895)">
                <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb;"></i> Living Timeline &rarr;
              </button>
              `
              : unitId === 'crime_punishment' ||
                  (typeof window !== 'undefined' && window.currentUnitId === 'crime_punishment')
                ? `
              ${
                lIdx >= 16
                  ? `<button type="button" class="btn btn-atlas-spine-jump no-print" onclick="event.stopPropagation(); if(window.openCpBritainAtlasModal){window.openCpBritainAtlasModal({ lessonIndex: ${lIdx} });}" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #312e81; background: #eef2ff; border: 1.2px solid #a5b4fc; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Open Whitechapel Historic Environment Street &amp; Booth 1889 Explorer (Shortcut: M)">
                <i class="fa-solid fa-map-location-dot" style="color: #4338ca;"></i> Whitechapel Street Map
              </button>`
                  : ''
              }
              <button type="button" class="btn btn-timeline-jump no-print" onclick="event.stopPropagation(); if(typeof window.saveUnitReturnOrigin==='function'){window.saveUnitReturnOrigin();} if(typeof window.switchView==='function'){window.switchView('timeline', 'crime_punishment');}else if(typeof window.navigateTo==='function'){window.navigateTo('timeline');}" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 700; color: #1e3a8a; background: #eff6ff; border: 1.2px solid #bfdbfe; padding: 3px 12px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s ease;" title="Jump to Chronological &amp; Factor Living Timeline (c1000–present)">
                <i class="fa-solid fa-clock-rotate-left" style="color: #2563eb;"></i> Living Timeline &rarr;
              </button>
              `
                : ''
        }
              <span style="font-size: 0.74rem; font-weight: 700; color: #475569; background: #e2e8f0; padding: 2px 8px; border-radius: 12px;">${spineItems.length} ${isThematicSpine ? 'Themes' : 'Milestones'}</span>
            </div>
          </div>

          <!-- Dynamic Columns Grid -->
          <div class="cme-chronology-spine-grid" style="--spine-cols: ${spineItems.length};">
            ${spineItems
          .map((item, idx) => {
            const isLast = idx === spineItems.length - 1;
            const displayDate = isThematicSpine
              ? item.theme || item.date || ''
              : item.date
                ? item.date.replace('October–November', 'Oct–Nov')
                : '';
            const hasConsequence = Boolean(
              item.consequence && item.consequence.trim().length > 0,
            );
            const cleanQ = item.question ? item.question.replace(/^"|"$/g, '').trim() : '';
            const targetParaMatch = item.para_ref && item.para_ref.match(/\d+\.\d+/);
            const targetFirstPara = targetParaMatch ? targetParaMatch[0] : `${item.step}.1`;
            const dominoTooltip = item.connective
              ? item.connective
              : `Stage ${item.step} triggers Stage ${item.step + 1}`;

            return `
                <div class="cme-spine-card universal-spine-card" data-stage="${item.step}">
                  ${!isLast
                ? `
                  <div class="cme-domino-pipeline-node" title="${escSpineHtml(dominoTooltip)}">
                    <i class="fa-solid fa-arrow-right"></i>
                  </div>`
                : ''
              }

                  <!-- Dedicated Stage Top Bar: Step Node + Date Badge -->
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #f1f5f9;">
                    <span class="spine-stage-number-node" onclick="event.stopPropagation(); if(window.jumpToNarrativeBlock){window.jumpToNarrativeBlock(${item.step});}" title="Stage ${item.step} (Click to jump to reading)" style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: #0284c7; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 900; line-height: 1; flex-shrink: 0; box-shadow: 0 1px 3px rgba(2, 132, 199, 0.3); cursor: pointer; transition: transform 0.15s ease;">
                      ${item.step}
                    </span>
                    ${displayDate
                ? isThematicSpine
                  ? `
                    <span class="cme-spine-date-badge cme-spine-theme-badge" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 2px 7px; border-radius: 4px; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px;" title="${escSpineHtml(displayDate)}"><i class="fa-solid fa-layer-group" style="font-size: 0.62rem;"></i> ${escSpineHtml(displayDate)}</span>
                  `
                  : `
                    <span class="cme-spine-date-badge" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #0369a1; background: #e0f2fe; padding: 2px 7px; border-radius: 4px; white-space: nowrap;" title="${escSpineHtml(item.date)}">${escSpineHtml(displayDate)}</span>
                  `
                : ''
              }
                  </div>

                  <!-- Historical Actor Row -->
                  ${item.actor
                ? `
                  <div style="margin-bottom: 6px; font-family: 'Inter', sans-serif; font-size: 0.66rem; font-weight: 700; color: #475569; display: flex; align-items: flex-start; gap: 5px; line-height: 1.28; min-height: 28px;" title="Historical Actor: ${escSpineHtml(item.actor)}">
                    <i class="fa-solid fa-users" style="color: #0284c7; font-size: 0.60rem; flex-shrink: 0; margin-top: 2px;"></i>
                    <span style="line-height: 1.28; word-break: normal;">${escSpineHtml(item.actor)}</span>
                  </div>`
                : ''
              }

                  <!-- Milestone Title -->
                  <h5 class="cme-spine-title" style="margin: 0 0 8px 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.94rem; font-weight: 800; color: #0f172a; line-height: 1.30;">
                    ${item.title}
                  </h5>

                  <!-- Interactive Enquiry Question Card (Click to Reveal Turning Point & Consequence) -->
                  ${cleanQ
                ? `
                  <button type="button" class="spine-question-toggle-card" onclick="event.stopPropagation(); window.toggleCardSpineStage(this);" aria-expanded="false" style="width: 100%; text-align: left; background: #f8fafc; border: 1.2px solid #cbd5e1; border-left: 4px solid #0284c7; padding: 8px 10px; border-radius: 6px; cursor: pointer; transition: all 0.2s ease; margin-bottom: 8px; display: flex; flex-direction: column; gap: 5px; box-shadow: 0 1px 2px rgba(0,0,0,0.03);" title="Click to test your memory and reveal the turning point &amp; consequence">
                    <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-family: 'Inter', sans-serif; font-size: 0.64rem; font-weight: 800; color: #0284c7; letter-spacing: 0.4px;">
                        <i class="fa-solid fa-circle-question" style="font-size: 0.68rem;"></i>
                        <span>Key Enquiry</span>
                      </span>
                      <span class="stage-toggle-indicator" style="font-size: 0.66rem; font-weight: 800; color: #0284c7; background: #e0f2fe; padding: 1.5px 6px; border-radius: 4px; display: inline-flex; align-items: center; gap: 4px; transition: all 0.15s ease;">
                        <span class="stage-toggle-label">Reveal</span> <i class="fa-solid fa-chevron-down stage-chevron" style="font-size: 0.58rem; transition: transform 0.2s ease;"></i>
                      </span>
                    </div>
                    <div style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.83rem; color: #0f284e; line-height: 1.40; font-style: italic;">
                      "${cleanQ}"
                    </div>
                  </button>`
                : ''
              }

                  <!-- Collapsible Stage Answer Body (Action, Motive & Consequence) -->
                  <div class="spine-stage-body" style="display: none; animation: spineSlideDown 0.22s ease-out; flex-direction: column; gap: 8px; margin-top: auto;">
                    <!-- Beat 1: The Turning Point / Catalyst -->
                    <div class="spine-catalyst-block" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px;">
                      <div style="font-family: 'Inter', sans-serif; font-size: 0.63rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                        <i class="fa-solid fa-play" style="color: #0284c7; font-size: 0.55rem;"></i> The Turning Point
                      </div>
                      <div style="font-size: 0.81rem; color: #334155; line-height: 1.46;">
                        ${item.catalyst}
                      </div>
                    </div>

                    <!-- Beat 2: Consequence & Significance (Amber Dual-Coding Identity) -->
                    ${hasConsequence
                ? `
                    <div class="spine-consequence-block" style="background: #fffdf5; border: 1px solid #fef3c7; border-left: 3.5px solid #d97706; border-radius: 6px; padding: 8px 10px;">
                      <div style="font-family: 'Inter', sans-serif; font-size: 0.63rem; font-weight: 800; color: #b45309; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                        <i class="fa-solid fa-bolt" style="color: #d97706; font-size: 0.60rem;"></i> Consequence &amp; Significance
                      </div>
                      <div style="font-size: 0.81rem; color: #451a03; line-height: 1.45;">
                        ${item.consequence}
                      </div>
                    </div>`
                : ''
              }
                  </div>
                </div>
                ${!isLast
                ? `
                <div class="cme-domino-vertical-connector" title="${escSpineHtml(dominoTooltip)}">
                  <div class="cme-connector-line"></div>
                  <div class="cme-connector-badge">
                    <i class="fa-solid fa-arrow-down"></i>
                    <span>Next Stage</span>
                  </div>
                  <div class="cme-connector-line"></div>
                </div>`
                : ''
              }
                `;
          })
          .join('')}
          </div>
        </div>
      `;
    }

    let renderedOralHinge = false;
    let visualPlateCounter = 0;
    const renderedInlineExtSlugs = new Set();
    const cachedLessonExts = !isTrip ? getExtensionsForLessonSync(unitId, currentIndex) : [];

    const bindSlideCompareInstance = (rootEl, scMeta = {}) => {
      if (!rootEl || rootEl.dataset.scBound === '1') return;
      rootEl.dataset.scBound = '1';
      const stage = rootEl.querySelector('.slide-compare-stage');
      const beforeImg = rootEl.querySelector('.slide-compare-before-img');
      const divider = rootEl.querySelector('.slide-compare-divider');
      const rangeInput = rootEl.querySelector('.slide-compare-range');
      const enlargeBtn = rootEl.querySelector('.slide-compare-enlarge-btn');
      const presetBtns = rootEl.querySelectorAll('[data-sc-preset]');
      const leftPill = rootEl.querySelector('.sc-stage-pill.is-left');
      const rightPill = rootEl.querySelector('.sc-stage-pill.is-right');
      if (!stage || !beforeImg || !divider) return;

      let currentSplit = Number.isFinite(Number(scMeta.initialSplit)) ? Number(scMeta.initialSplit) : 50;
      const setSplit = (pct) => {
        const clamped = Math.max(0, Math.min(100, Number.isFinite(Number(pct)) ? Number(pct) : 50));
        currentSplit = clamped;
        const clipVal = `inset(0 ${100 - clamped}% 0 0)`;
        beforeImg.style.clipPath = clipVal;
        beforeImg.style.webkitClipPath = clipVal;
        divider.style.left = `${clamped}%`;
        stage.setAttribute('aria-valuenow', String(Math.round(clamped)));
        if (rangeInput) rangeInput.value = String(Math.round(clamped));
        if (leftPill) leftPill.style.opacity = clamped < 12 ? '0.42' : '1';
        if (rightPill) rightPill.style.opacity = clamped > 88 ? '0.42' : '1';
        presetBtns.forEach((btn) => {
          const pVal = Number(btn.dataset.scPreset);
          btn.classList.toggle('is-active', Math.abs(clamped - pVal) <= 4);
        });
      };

      const updateFromClientX = (clientX) => {
        const rect = stage.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;
        const pct = ((clientX - rect.left) / rect.width) * 100;
        setSplit(pct);
      };

      let isDragging = false;
      const onWinMove = (ev) => {
        if (!isDragging) return;
        updateFromClientX(ev.clientX);
      };
      const onWinUp = () => {
        if (!isDragging) return;
        isDragging = false;
        window.removeEventListener('pointermove', onWinMove);
        window.removeEventListener('pointerup', onWinUp);
        window.removeEventListener('pointercancel', onWinUp);
      };

      stage.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        isDragging = true;
        try {
          stage.setPointerCapture?.(e.pointerId);
        } catch (_) {}
        updateFromClientX(e.clientX);
        try {
          stage.focus({ preventScroll: true });
        } catch (_) {
          stage.focus();
        }
        window.addEventListener('pointermove', onWinMove);
        window.addEventListener('pointerup', onWinUp);
        window.addEventListener('pointercancel', onWinUp);
      });

      let touchStartX = 0;
      let touchStartY = 0;
      stage.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          updateFromClientX(touchStartX);
        },
        { passive: true },
      );
      stage.addEventListener(
        'touchmove',
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          const dx = Math.abs(e.touches[0].clientX - touchStartX);
          const dy = Math.abs(e.touches[0].clientY - touchStartY);
          if (dx >= dy) {
            if (e.cancelable) e.preventDefault();
            updateFromClientX(e.touches[0].clientX);
          }
        },
        { passive: false },
      );

      const onKey = (e) => {
        const step = e.shiftKey ? 10 : 5;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setSplit(currentSplit - step);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setSplit(currentSplit + step);
        } else if (e.key === 'Home') {
          e.preventDefault();
          setSplit(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          setSplit(100);
        } else if (e.key === 'Enter' && scMeta.allowEnlarge) {
          e.preventDefault();
          openSlideCompareLightboxModal({ ...scMeta, initialSplit: currentSplit });
        }
      };
      stage.addEventListener('keydown', onKey);

      if (rangeInput) {
        rangeInput.addEventListener('input', () => setSplit(Number(rangeInput.value)));
        rangeInput.addEventListener('change', () => setSplit(Number(rangeInput.value)));
      }

      presetBtns.forEach((btn) => {
        btn.addEventListener('click', () => setSplit(Number(btn.dataset.scPreset)));
      });

      if (enlargeBtn && scMeta.allowEnlarge) {
        enlargeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openSlideCompareLightboxModal({ ...scMeta, initialSplit: currentSplit });
        });
      }
      if (scMeta.allowEnlarge) {
        stage.addEventListener('dblclick', () =>
          openSlideCompareLightboxModal({ ...scMeta, initialSplit: currentSplit }),
        );
      }
      setSplit(currentSplit);
    };

    const openSlideCompareLightboxModal = (scMeta) => {
      if (typeof document === 'undefined' || !scMeta) return;
      const existing = document.getElementById('slide-compare-lightbox');
      if (existing) {
        try {
          if (typeof existing.close === 'function' && existing.open) existing.close();
        } catch (_) {}
        existing.remove();
      }

      const shortSideName = (lbl) => String(lbl || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
      const beforeShort = shortSideName(scMeta.beforeLabel || 'Before');
      const afterShort = shortSideName(scMeta.afterLabel || 'After');
      const startSplit = Number.isFinite(Number(scMeta.initialSplit)) ? Number(scMeta.initialSplit) : 50;

      const modal = document.createElement('dialog');
      modal.id = 'slide-compare-lightbox';
      modal.className = 'slide-compare-lightbox sc-map-dialog no-print';
      modal.setAttribute('closedby', 'any');
      modal.setAttribute('aria-labelledby', 'sc-lightbox-title');
      modal.innerHTML = `
        <div class="sc-lightbox-shell">
          <div class="sc-lightbox-header">
            <div class="sc-lightbox-title-wrap">
              <span class="sc-lightbox-badge"><i class="fa-solid fa-arrows-left-right" aria-hidden="true"></i> ${escHtmlSafe(scMeta.eyebrow || 'Slide-Across Comparison')}</span>
              <h1 id="sc-lightbox-title" class="sc-lightbox-title">${escHtmlSafe(scMeta.title || '')}</h1>
            </div>
            <div class="sc-lightbox-actions">
              <div class="sc-preset-group" role="group" aria-label="Comparison Presets">
                <button type="button" class="sc-preset-btn" data-sc-preset="100">Full ${escHtmlSafe(beforeShort)}</button>
                <button type="button" class="sc-preset-btn" data-sc-preset="50">50 / 50</button>
                <button type="button" class="sc-preset-btn" data-sc-preset="0">Full ${escHtmlSafe(afterShort)}</button>
              </div>
            </div>
            <button type="button" class="sc-lightbox-close-btn" aria-label="Close Comparison" title="Close (Esc)" autofocus>
              <span class="wb-close-esc-lbl">Esc</span> <span style="font-size: 1.15rem; line-height: 1;" aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="sc-side-legend-bar sc-side-legend-lightbox no-print">
            <span class="sc-stage-pill is-left"><i class="fa-solid fa-caret-left" aria-hidden="true"></i> LEFT: ${escHtmlSafe(beforeShort)}</span>
            <span class="sc-stage-pill is-right">RIGHT: ${escHtmlSafe(afterShort)} <i class="fa-solid fa-caret-right" aria-hidden="true"></i></span>
          </div>
          <div class="sc-lightbox-body">
            <div class="slide-compare-viewport is-lightbox">
              <div class="slide-compare-stage" tabindex="0" role="slider" aria-label="${escAttrSafe(scMeta.title || 'Visual comparison')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(startSplit)}">
                <img src="${scMeta.afterUrl}" alt="${escAttrSafe(scMeta.afterLabel || 'After')}" loading="lazy" decoding="async" class="archival-image slide-compare-img slide-compare-after-img" draggable="false" />
                <img src="${scMeta.beforeUrl}" alt="${escAttrSafe(scMeta.beforeLabel || 'Before')}" loading="lazy" decoding="async" class="archival-image slide-compare-img slide-compare-before-img" draggable="false" style="clip-path: inset(0 ${100 - startSplit}% 0 0); -webkit-clip-path: inset(0 ${100 - startSplit}% 0 0);" />
                <div class="slide-compare-divider" style="left: ${startSplit}%;">
                  <div class="slide-compare-handle" title="Drag curtain left/right or use ArrowLeft / ArrowRight keys">
                    <i class="fa-solid fa-arrows-left-right" aria-hidden="true"></i>
                  </div>
                </div>
              </div>
            </div>
            <div class="slide-compare-controls-bar is-lightbox">
              <span class="slide-compare-side-label is-before"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${escHtmlSafe(afterShort)}</span>
              <input type="range" min="0" max="100" value="${Math.round(startSplit)}" step="1" class="slide-compare-range" aria-label="Drag curtain between ${escAttrSafe(scMeta.beforeLabel || 'Before')} and ${escAttrSafe(scMeta.afterLabel || 'After')}" />
              <span class="slide-compare-side-label is-after">${escHtmlSafe(beforeShort)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
            </div>
            ${scMeta.caption ? `<p class="slide-compare-caption is-lightbox">${typeof formatBold === 'function' ? formatBold(escHtmlSafe(scMeta.caption)) : escHtmlSafe(scMeta.caption)}</p>` : ''}
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      const closeModal = () => {
        try {
          if (modal.open) modal.close();
          else modal.remove();
        } catch (_) {
          modal.remove();
        }
      };

      modal.addEventListener('close', () => {
        modal.remove();
      });

      if (!('closedBy' in HTMLDialogElement.prototype)) {
        const isOutside = (e) => {
          const r = modal.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        modal.addEventListener('pointerdown', (e) => {
          pressedOutside = isOutside(e);
        });
        modal.addEventListener('pointerup', (e) => {
          if (pressedOutside && isOutside(e)) closeModal();
          pressedOutside = false;
        });
      }

      modal.querySelector('.sc-lightbox-close-btn')?.addEventListener('click', closeModal);

      bindSlideCompareInstance(modal, { ...scMeta, allowEnlarge: false, initialSplit: startSplit });
      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', 'open');
      }
      const lbStage = modal.querySelector('.slide-compare-stage');
      if (lbStage) {
        try {
          lbStage.focus({ preventScroll: true });
        } catch (_) {
          lbStage.focus();
        }
      }
    };

    const renderSlideCompareHTML = (scBlock, sIndex) => {
      if (!scBlock || typeof scBlock !== 'object') return '';
      const beforeObj = scBlock.before || {};
      const afterObj = scBlock.after || {};
      const rawBefore = beforeObj.image || beforeObj.src || scBlock.before_image || '';
      const rawAfter = afterObj.image || afterObj.src || scBlock.after_image || '';
      if (!rawBefore || !rawAfter) return '';

      const beforeUrl = getAssetUrl(rawBefore);
      const afterUrl = getAssetUrl(rawAfter);
      const beforeLabel = beforeObj.label || scBlock.before_label || 'Before';
      const afterLabel = afterObj.label || scBlock.after_label || 'After';
      const beforeShort = String(beforeLabel).replace(/\s*\([^)]*\)\s*/g, '').trim();
      const afterShort = String(afterLabel).replace(/\s*\([^)]*\)\s*/g, '').trim();
      const scTitle = scBlock.title || `${beforeLabel} \u2194 ${afterLabel}`;
      const scCaption = scBlock.caption || '';
      const scEyebrow = scBlock.eyebrow || 'Slide-Across Map Comparison';
      const scId = `slide-compare-${String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${sIndex}`;

      window.postRenderHooks.push(() => {
        const el = document.getElementById(scId);
        if (el) {
          bindSlideCompareInstance(el, {
            title: scTitle,
            eyebrow: scEyebrow,
            beforeUrl,
            afterUrl,
            beforeLabel,
            afterLabel,
            caption: scCaption,
            allowEnlarge: true,
          });
        }
      });

      return `
        <div class="slide-compare-card" id="${scId}">
          <div class="slide-compare-header">
            <div class="slide-compare-title-group">
              <span class="slide-compare-eyebrow">
                <i class="fa-solid fa-arrows-left-right"></i> ${escHtmlSafe(scEyebrow)}
              </span>
              <h3 class="slide-compare-title">${escHtmlSafe(scTitle)}</h3>
            </div>
            <button type="button" class="hotspot-whiteboard-btn slide-compare-enlarge-btn no-print" title="Enlarge Slide-Across Comparison for Whiteboard">
              <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
              <span>Enlarge</span>
            </button>
          </div>
          <div class="sc-inline-presets no-print" role="group" aria-label="Quick view buttons">
            <button type="button" class="sc-preset-btn" data-sc-preset="100">Full ${escHtmlSafe(beforeShort)}</button>
            <button type="button" class="sc-preset-btn is-active" data-sc-preset="50">50 / 50 Split</button>
            <button type="button" class="sc-preset-btn" data-sc-preset="0">Full ${escHtmlSafe(afterShort)}</button>
          </div>
          <div class="sc-side-legend-bar no-print">
            <span class="sc-stage-pill is-left"><i class="fa-solid fa-caret-left" aria-hidden="true"></i> LEFT: ${escHtmlSafe(beforeShort)}</span>
            <span class="sc-stage-pill is-right">RIGHT: ${escHtmlSafe(afterShort)} <i class="fa-solid fa-caret-right" aria-hidden="true"></i></span>
          </div>
          <div class="slide-compare-viewport">
            <div class="slide-compare-stage" tabindex="0" role="slider" aria-label="${escAttrSafe(scTitle)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" title="Drag curtain left/right or press ArrowLeft / ArrowRight">
              <img src="${afterUrl}" alt="${escAttrSafe(afterLabel)}" loading="lazy" decoding="async" class="archival-image slide-compare-img slide-compare-after-img" draggable="false" />
              <img src="${beforeUrl}" alt="${escAttrSafe(beforeLabel)}" loading="lazy" decoding="async" class="archival-image slide-compare-img slide-compare-before-img" draggable="false" style="clip-path: inset(0 50% 0 0); -webkit-clip-path: inset(0 50% 0 0);" />
              <div class="slide-compare-divider no-print" style="left: 50%;">
                <div class="slide-compare-handle">
                  <i class="fa-solid fa-arrows-left-right"></i>
                </div>
              </div>
            </div>
          </div>
          <div class="slide-compare-controls-bar">
            <span class="slide-compare-side-label is-before"><i class="fa-solid fa-arrow-left"></i> Slide left: ${escHtmlSafe(afterShort)}</span>
            <input type="range" min="0" max="100" value="50" step="1" class="slide-compare-range no-print" aria-label="Slide curtain between ${escAttrSafe(beforeLabel)} and ${escAttrSafe(afterLabel)}" />
            <span class="slide-compare-side-label is-after">Slide right: ${escHtmlSafe(beforeShort)} <i class="fa-solid fa-arrow-right"></i></span>
          </div>
          ${scCaption ? `<p class="slide-compare-caption">${typeof formatBold === 'function' ? formatBold(escHtmlSafe(scCaption)) : escHtmlSafe(scCaption)}</p>` : ''}
        </div>
      `;
    };

    const getConceptWidgetSignpostGlyph = (glyphKey) => {
      const map = {
        leader: 'fa-solid fa-crown',
        language: 'fa-solid fa-book-open',
        church: 'fa-solid fa-place-of-worship',
        clothes: 'fa-solid fa-shirt',
        law: 'fa-solid fa-scale-balanced',
        people: 'fa-solid fa-users',
      };
      return map[glyphKey] || 'fa-solid fa-circle-dot';
    };

    const bindConceptWidgetInstance = (rootEl, cwBlock, allowEnlarge = true) => {
      if (!rootEl || !cwBlock) return;
      const wType = cwBlock.type || 'spectrum_slider';

      if (wType === 'spectrum_slider') {
        const stops = Array.isArray(cwBlock.stops) ? cwBlock.stops : [];
        if (!stops.length) return;
        const btns = rootEl.querySelectorAll('[data-cw-stop]');
        const rangeEl = rootEl.querySelector('.cw-spectrum-range');
        const summaryEl = rootEl.querySelector('.cw-active-summary');
        const gridEl = rootEl.querySelector('.cw-trait-grid');

        const setStop = (idx) => {
          const safeIdx = Math.max(0, Math.min(stops.length - 1, Number(idx) || 0));
          const stop = stops[safeIdx];
          const accent = stop.color || '#38bdf8';
          const accentBg = stop.bg_color || 'rgba(56, 189, 248, 0.18)';
          rootEl.style.setProperty('--cw-accent', accent);
          rootEl.style.setProperty('--cw-accent-bg', accentBg);

          btns.forEach((b, bi) => {
            const active = bi === safeIdx;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          if (rangeEl) rangeEl.value = String(safeIdx);
          if (summaryEl) {
            summaryEl.innerHTML = `<strong>${escHtmlSafe(stop.label)}:</strong> ${escHtmlSafe(stop.summary || '')}`;
          }
          if (gridEl && Array.isArray(stop.traits)) {
            gridEl.innerHTML = stop.traits
              .map(
                (tr) => `
              <div class="cw-trait-card">
                <div class="cw-trait-icon" aria-hidden="true"><i class="${escAttrSafe(getConceptWidgetSignpostGlyph(tr.glyph || tr.icon))}"></i></div>
                <div class="cw-trait-meta">
                  <div class="cw-trait-cat">${escHtmlSafe(tr.category || '')}</div>
                  <div class="cw-trait-val">${escHtmlSafe(tr.value || '')}</div>
                </div>
              </div>
            `,
              )
              .join('');
          }
        };

        btns.forEach((b) => {
          b.addEventListener('click', () => setStop(Number(b.getAttribute('data-cw-stop'))));
        });
        if (rangeEl) {
          rangeEl.addEventListener('input', () => setStop(Number(rangeEl.value)));
        }
        const defaultIdx =
          typeof cwBlock.default_index === 'number'
            ? cwBlock.default_index
            : Math.floor(stops.length / 2);
        setStop(defaultIdx);
      } else if (wType === 'profile_deck') {
        const items = Array.isArray(cwBlock.items) ? cwBlock.items : [];
        if (!items.length) return;
        const tabs = rootEl.querySelectorAll('[data-cw-tab]');
        const stageEl = rootEl.querySelector('.cw-deck-stage');

        const setItem = (idx) => {
          const safeIdx = Math.max(0, Math.min(items.length - 1, Number(idx) || 0));
          const it = items[safeIdx];
          const accent = it.color || '#f59e0b';
          const accentBg = it.bg_color || 'rgba(245, 158, 11, 0.2)';
          rootEl.style.setProperty('--cw-accent', accent);
          rootEl.style.setProperty('--cw-accent-bg', accentBg);

          tabs.forEach((t, ti) => {
            const active = ti === safeIdx;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          if (stageEl) {
            const metricsHtml = (it.metrics || [])
              .map(
                (m) => `
              <div class="cw-deck-metric">
                <div class="cw-deck-metric-lbl">${escHtmlSafe(m.label || '')}</div>
                <div class="cw-deck-metric-val">${escHtmlSafe(m.value || '')}</div>
              </div>
            `,
              )
              .join('');
            const portraitHtml = it.portrait
              ? `<div class="cw-deck-portrait"><img src="${getAssetUrl(it.portrait)}" alt="${escAttrSafe(it.title || '')}" loading="lazy" decoding="async" /></div>`
              : `<div class="cw-deck-num-badge">${safeIdx + 1}</div>`;
            stageEl.innerHTML = `
              <div class="cw-deck-top">
                ${portraitHtml}
                <div class="cw-deck-heading-wrap">
                  <div class="cw-deck-title-row">
                    <h4 class="cw-deck-name">${escHtmlSafe(it.title || '')}</h4>
                    ${it.badge ? `<span class="cw-deck-fate-pill">${escHtmlSafe(it.badge)}</span>` : ''}
                  </div>
                  ${it.dates ? `<div class="cw-deck-dates">${escHtmlSafe(it.dates)}</div>` : ''}
                </div>
              </div>
              <div class="cw-deck-metrics">${metricsHtml}</div>
              <div class="cw-deck-takeaway">${escHtmlSafe(it.takeaway || '')}</div>
            `;
          }
        };

        tabs.forEach((t) => {
          t.addEventListener('click', () => setItem(Number(t.getAttribute('data-cw-tab'))));
        });
        setItem(cwBlock.default_index || 0);
      } else if (wType === 'power_seesaw') {
        const eras = Array.isArray(cwBlock.eras) ? cwBlock.eras : [];
        if (!eras.length) return;
        const tabs = rootEl.querySelectorAll('[data-cw-era]');
        const barsEl = rootEl.querySelector('.cw-power-bars');
        const summaryEl = rootEl.querySelector('.cw-active-summary');

        const setEra = (idx) => {
          const safeIdx = Math.max(0, Math.min(eras.length - 1, Number(idx) || 0));
          const era = eras[safeIdx];
          const accent = era.color || '#38bdf8';
          rootEl.style.setProperty('--cw-accent', accent);

          tabs.forEach((t, ti) => {
            const active = ti === safeIdx;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          if (barsEl && Array.isArray(era.pillars)) {
            barsEl.innerHTML = era.pillars
              .map(
                (p) => `
              <div class="cw-power-row">
                <div class="cw-power-row-top">
                  <span>${escHtmlSafe(p.actor)}</span>
                  <span>${Number(p.share) || 0}% — ${escHtmlSafe(p.status || '')}</span>
                </div>
                <div class="cw-power-track">
                  <div class="cw-power-fill" style="width: ${Math.max(2, Number(p.share) || 0)}%; background: ${escAttrSafe(p.color || '#38bdf8')};"></div>
                </div>
              </div>
            `,
              )
              .join('');
          }
          if (summaryEl) {
            summaryEl.innerHTML = `<strong>${escHtmlSafe(era.year)} (${escHtmlSafe(era.headline || '')}):</strong> ${escHtmlSafe(era.summary || '')}`;
          }
        };

        tabs.forEach((t) => {
          t.addEventListener('click', () => setEra(Number(t.getAttribute('data-cw-era'))));
        });
        setEra(typeof cwBlock.default_index === 'number' ? cwBlock.default_index : eras.length - 1);
      } else if (wType === 'stepper_cards') {
        const steps = Array.isArray(cwBlock.steps) ? cwBlock.steps : [];
        if (!steps.length) return;
        const stack = rootEl.querySelector('[data-sc-stack]');
        const cards = rootEl.querySelectorAll('[data-sc-card]');
        const pills = rootEl.querySelectorAll('[data-sc-pill]');
        const showAllBtn = rootEl.querySelector('[data-sc-show-all]');
        const navBar = rootEl.querySelector('[data-sc-nav]');
        const prevBtn = rootEl.querySelector('[data-sc-prev]');
        const nextBtn = rootEl.querySelector('[data-sc-next]');
        let curIdx = typeof cwBlock.default_index === 'number' ? cwBlock.default_index : 0;
        let showAll = false;

        const syncCards = () => {
          if (stack) {
            if (showAll) {
              stack.style.display = 'flex';
              stack.style.flexDirection = 'column';
            } else {
              stack.style.display = 'grid';
              stack.style.gridTemplateColumns = 'minmax(0, 1fr)';
              stack.style.flexDirection = '';
            }
          }
          cards.forEach((c, ci) => {
            const visible = showAll || ci === curIdx;
            c.style.display = 'flex';
            c.style.flexDirection = 'column';
            c.style.gridArea = showAll ? 'auto' : '1 / 1';
            c.style.visibility = visible ? 'visible' : 'hidden';
            c.style.opacity = visible ? '1' : '0';
            c.style.pointerEvents = visible ? 'auto' : 'none';
            c.style.zIndex = showAll ? 'auto' : visible ? '1' : '0';
            if (showAll) {
              c.removeAttribute('aria-hidden');
            } else {
              c.setAttribute('aria-hidden', visible ? 'false' : 'true');
            }
            c.inert = !visible;
            const hint = c.querySelector('.sc-tap-hint');
            if (hint) hint.style.display = showAll ? 'none' : 'inline';
            c.style.cursor = showAll ? 'default' : 'pointer';
          });
          pills.forEach((p, pi) => {
            const active = !showAll && pi === curIdx;
            p.style.background = active ? '#ea580c' : '#ffffff';
            p.style.color = active ? '#ffffff' : '#334155';
            p.style.borderColor = active ? '#ea580c' : '#cbd5e1';
          });
          if (navBar) navBar.style.display = showAll ? 'none' : 'flex';
          if (showAllBtn) {
            showAllBtn.textContent = showAll ? 'Single Step View' : `Show All (${steps.length})`;
            showAllBtn.style.background = showAll ? '#0f172a' : '#f8fafc';
            showAllBtn.style.color = showAll ? '#ffffff' : '#0f172a';
          }
        };

        cards.forEach((c) => {
          c.addEventListener('click', () => {
            if (showAll) return;
            if (window.getSelection && String(window.getSelection()).length > 0) return;
            curIdx = (curIdx + 1) % steps.length;
            syncCards();
          });
        });
        pills.forEach((p) => {
          p.addEventListener('click', () => {
            showAll = false;
            curIdx = Number(p.getAttribute('data-sc-pill')) || 0;
            syncCards();
          });
        });
        if (prevBtn) {
          prevBtn.addEventListener('click', () => {
            showAll = false;
            curIdx = (curIdx - 1 + steps.length) % steps.length;
            syncCards();
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener('click', () => {
            showAll = false;
            curIdx = (curIdx + 1) % steps.length;
            syncCards();
          });
        }
        if (showAllBtn) {
          showAllBtn.addEventListener('click', () => {
            showAll = !showAll;
            syncCards();
          });
        }
        syncCards();
      } else if (wType === 'causal_stepper' || Array.isArray(cwBlock.steps)) {
        const steps = Array.isArray(cwBlock.steps) ? cwBlock.steps : [];
        if (!steps.length) return;
        const stepBtns = rootEl.querySelectorAll('[data-cw-step]');
        const showAllBtn = rootEl.querySelector('[data-cw-show-all]');
        const prevBtn = rootEl.querySelector('[data-cw-step-prev]');
        const nextBtn = rootEl.querySelector('[data-cw-step-next]');
        const stageEl = rootEl.querySelector('.cw-stepper-stage');
        let curIdx = typeof cwBlock.default_index === 'number' ? cwBlock.default_index : 0;
        let showAll = false;

        const renderStepper = () => {
          stepBtns.forEach((b, bi) => {
            const active = !showAll && bi === curIdx;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          if (showAllBtn) {
            showAllBtn.classList.toggle('is-active', showAll);
            showAllBtn.setAttribute('aria-pressed', showAll ? 'true' : 'false');
            showAllBtn.textContent = showAll ? 'Single Step' : 'Show All';
          }
          if (prevBtn) prevBtn.disabled = showAll || curIdx <= 0;
          if (nextBtn) nextBtn.disabled = showAll || curIdx >= steps.length - 1;
          if (!stageEl) return;

          const cardHtml = (st, idx) => `
            <div style="background: rgba(15,23,42,0.65); border: 1px solid rgba(148,163,184,0.28); border-left: 4px solid ${escAttrSafe(st.color || '#38bdf8')}; border-radius: 8px; padding: 11px 13px; ${showAll ? 'margin-bottom: 8px;' : ''}">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 5px;">
                <span style="font-size: 0.72rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; color: #38bdf8;">Step ${idx + 1} of ${steps.length}${st.date ? ` &bull; ${escHtmlSafe(st.date)}` : ''}</span>
                ${st.badge ? `<span style="font-size: 0.68rem; font-weight: 800; background: rgba(245,158,11,0.18); color: #fde68a; border: 1px solid rgba(245,158,11,0.35); padding: 1px 7px; border-radius: 999px;">${escHtmlSafe(st.badge)}</span>` : ''}
              </div>
              <h4 style="margin: 0 0 6px 0; font-size: 0.98rem; font-weight: 800; color: #f8fafc; line-height: 1.3;">${escHtmlSafe(st.title || '')}</h4>
              <p style="margin: 0; font-size: 0.88rem; line-height: 1.56; color: #e2e8f0;">${escHtmlSafe(st.prose || st.summary || st.detail || '')}</p>
            </div>`;

          stageEl.innerHTML = showAll
            ? steps.map((st, idx) => cardHtml(st, idx)).join('')
            : cardHtml(steps[curIdx], curIdx);
        };

        stepBtns.forEach((b) => {
          b.addEventListener('click', () => {
            showAll = false;
            curIdx = Number(b.getAttribute('data-cw-step')) || 0;
            renderStepper();
          });
        });
        if (showAllBtn) {
          showAllBtn.addEventListener('click', () => {
            showAll = !showAll;
            renderStepper();
          });
        }
        if (prevBtn) {
          prevBtn.addEventListener('click', () => {
            if (curIdx > 0) {
              showAll = false;
              curIdx--;
              renderStepper();
            }
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener('click', () => {
            if (curIdx < steps.length - 1) {
              showAll = false;
              curIdx++;
              renderStepper();
            }
          });
        }
        renderStepper();
      } else if (wType === 'archival_ledger') {
        const records = Array.isArray(cwBlock.records) ? cwBlock.records : [];
        if (!records.length) return;
        const recBtns = rootEl.querySelectorAll('[data-cw-rec]');
        const showAllBtn = rootEl.querySelector('[data-cw-ledger-all]');
        const stageEl = rootEl.querySelector('.cw-ledger-stage');
        let curIdx = typeof cwBlock.default_index === 'number' ? cwBlock.default_index : 0;
        let showAll = false;

        const renderRecordCard = (rec, idx) => {
          const metaHtml = (rec.fields || [])
            .map(
              (f) => `
              <div style="background: rgba(15,23,42,0.85); border: 1px solid rgba(148,163,184,0.22); border-radius: 6px; padding: 5px 8px;">
                <div style="font-size: 0.64rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; color: #94a3b8;">${escHtmlSafe(f.label || '')}</div>
                <div style="font-size: 0.80rem; font-weight: 800; color: #f8fafc; margin-top: 1px;">${escHtmlSafe(f.value || '')}</div>
              </div>`,
            )
            .join('');
          return `
            <div style="background: rgba(15,23,42,0.68); border: 1px solid rgba(148,163,184,0.3); border-left: 4px solid ${escAttrSafe(rec.color || '#f59e0b')}; border-radius: 8px; padding: 11px 13px; ${showAll ? 'margin-bottom: 10px;' : ''}">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
                <span style="font-family: monospace; font-size: 0.71rem; font-weight: 800; color: #fbbf24; background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.35); padding: 2px 7px; border-radius: 4px;">${escHtmlSafe(rec.ref || `Entry ${idx + 1}`)}</span>
                ${rec.category ? `<span style="font-size: 0.68rem; font-weight: 800; color: #bae6fd; background: rgba(2,132,199,0.22); border: 1px solid rgba(56,189,248,0.35); padding: 2px 8px; border-radius: 999px;">${escHtmlSafe(rec.category)}</span>` : ''}
              </div>
              <h4 style="margin: 0 0 6px 0; font-size: 0.96rem; font-weight: 800; color: #ffffff; line-height: 1.3;">${escHtmlSafe(rec.title || '')}</h4>
              ${rec.quote ? `<blockquote style="margin: 0 0 8px 0; padding: 8px 10px; background: #fefce8; color: #1e293b; border-left: 3.5px solid #b45309; border-radius: 5px; font-family: 'Inter', sans-serif; font-size: 0.82rem; line-height: 1.46; font-weight: 600;">&ldquo;${escHtmlSafe(rec.quote)}&rdquo;</blockquote>` : ''}
              ${metaHtml ? `<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-bottom: 8px;">${metaHtml}</div>` : ''}
              ${rec.significance ? `<div style="font-size: 0.83rem; line-height: 1.48; color: #e2e8f0;"><strong style="color: #7dd3fc;">What this proves:</strong> ${escHtmlSafe(rec.significance)}</div>` : ''}
            </div>`;
        };

        const renderLedger = () => {
          recBtns.forEach((b, bi) => {
            const active = !showAll && bi === curIdx;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          if (showAllBtn) {
            showAllBtn.classList.toggle('is-active', showAll);
            showAllBtn.textContent = showAll ? 'Single Record' : `Compare All (${records.length})`;
          }
          if (stageEl) {
            stageEl.innerHTML = showAll
              ? records.map((r, idx) => renderRecordCard(r, idx)).join('')
              : renderRecordCard(records[curIdx], curIdx);
          }
        };

        recBtns.forEach((b) => {
          b.addEventListener('click', () => {
            showAll = false;
            curIdx = Number(b.getAttribute('data-cw-rec')) || 0;
            renderLedger();
          });
        });
        if (showAllBtn) {
          showAllBtn.addEventListener('click', () => {
            showAll = !showAll;
            renderLedger();
          });
        }
        renderLedger();
      }

      const enlargeBtn = rootEl.querySelector('.cw-enlarge-btn');
      if (allowEnlarge && enlargeBtn) {
        enlargeBtn.addEventListener('click', () => {
          const existing = document.getElementById('concept-widget-lightbox');
          if (existing) existing.remove();
          const prevOverflow = document.body.style.overflow || '';
          document.body.style.overflow = 'hidden';
          const modal = document.createElement('div');
          modal.id = 'concept-widget-lightbox';
          modal.className = 'slide-compare-lightbox concept-widget-lightbox no-print';
          modal.setAttribute('role', 'dialog');
          modal.setAttribute('aria-modal', 'true');
          modal.innerHTML = `
            <div class="sc-lightbox-header">
              <div class="sc-lightbox-title-wrap">
                <span class="sc-lightbox-badge"><i class="fa-solid fa-sliders"></i> ${escHtmlSafe(cwBlock.eyebrow || 'Interactive Concept Explorer')}</span>
                <h2 class="sc-lightbox-title">${escHtmlSafe(cwBlock.title || '')}</h2>
              </div>
              <div class="sc-lightbox-actions">
                <button type="button" class="sc-lightbox-close-btn" data-cw-close="1" title="Close (Esc)">
                  <span>Esc</span> <span style="font-size: 1.15rem; line-height: 1;">&times;</span>
                </button>
              </div>
            </div>
            <div class="sc-lightbox-body">
              <div id="cw-lightbox-mount" class="${cwBlock.type === 'stepper_cards' ? 'cw-stepper-enlarged-mount' : 'concept-widget-card cw-is-enlarged'}" ${cwBlock.type === 'stepper_cards' ? 'style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:14px;padding:20px 22px;width:min(820px, 94vw);max-height:82vh;overflow-y:auto;box-shadow:0 18px 40px rgba(15,23,42,0.28);"' : ''}></div>
            </div>
          `;
          document.body.appendChild(modal);
          const mount = modal.querySelector('#cw-lightbox-mount');
          if (mount) {
            mount.innerHTML =
              cwBlock.type === 'stepper_cards'
                ? buildStepperCardsInnerHTML(cwBlock, { isEnlarged: true })
                : buildConceptWidgetBodyHTML(cwBlock);
            bindConceptWidgetInstance(mount, cwBlock, false);
          }
          const closeModal = () => {
            document.removeEventListener('keydown', onEsc);
            document.body.style.overflow = prevOverflow;
            modal.remove();
          };
          const onEsc = (ev) => {
            if (ev.key === 'Escape') {
              ev.preventDefault();
              closeModal();
            }
          };
          document.addEventListener('keydown', onEsc);
          modal.querySelectorAll('[data-cw-close]').forEach((c) =>
            c.addEventListener('click', closeModal),
          );
          modal.addEventListener('click', (ev) => {
            if (ev.target === modal) closeModal();
          });
        });
      }
    };

    const buildConceptWidgetBodyHTML = (cwBlock) => {
      const wType = cwBlock.type || 'spectrum_slider';
      if (wType === 'spectrum_slider') {
        const stops = Array.isArray(cwBlock.stops) ? cwBlock.stops : [];
        return `
          <div class="concept-widget-body">
            <div class="cw-spectrum-stops" role="group" aria-label="${escAttrSafe(cwBlock.title || 'Spectrum stops')}">
              ${stops
                .map(
                  (st, si) => `
                <button type="button" class="cw-stop-btn" data-cw-stop="${si}" aria-pressed="false">
                  ${escHtmlSafe(st.short_label || st.label)}
                </button>
              `,
                )
                .join('')}
            </div>
            <div class="cw-spectrum-range-row no-print">
              <span style="font-size:0.68rem;font-weight:800;color:#94a3b8;">◀</span>
              <input type="range" class="cw-spectrum-range" min="0" max="${Math.max(0, stops.length - 1)}" step="1" value="1" aria-label="Slide across ${escAttrSafe(cwBlock.title || 'spectrum')}" />
              <span style="font-size:0.68rem;font-weight:800;color:#94a3b8;">▶</span>
            </div>
            <div class="cw-active-summary"></div>
            <div class="cw-trait-grid"></div>
          </div>
          ${cwBlock.caption ? `<p class="concept-widget-caption">${escHtmlSafe(cwBlock.caption)}</p>` : ''}
        `;
      }
      if (wType === 'profile_deck') {
        const items = Array.isArray(cwBlock.items) ? cwBlock.items : [];
        return `
          <div class="concept-widget-body">
            <div class="cw-deck-tabs" role="tablist" aria-label="${escAttrSafe(cwBlock.title || 'Comparison tabs')}">
              ${items
                .map(
                  (it, ii) => `
                <button type="button" role="tab" class="cw-deck-tab" data-cw-tab="${ii}" aria-selected="false">
                  ${escHtmlSafe(it.tab_label || it.title)}
                </button>
              `,
                )
                .join('')}
            </div>
            <div class="cw-deck-stage" role="tabpanel"></div>
          </div>
          ${cwBlock.caption ? `<p class="concept-widget-caption">${escHtmlSafe(cwBlock.caption)}</p>` : ''}
        `;
      }
      if (wType === 'power_seesaw') {
        const eras = Array.isArray(cwBlock.eras) ? cwBlock.eras : [];
        return `
          <div class="concept-widget-body">
            <div class="cw-deck-tabs" role="group" aria-label="${escAttrSafe(cwBlock.title || 'Chronological milestones')}">
              ${eras
                .map(
                  (er, ei) => `
                <button type="button" class="cw-deck-tab" data-cw-era="${ei}" aria-pressed="false">
                  ${escHtmlSafe(er.year)}
                </button>
              `,
                )
                .join('')}
            </div>
            <div class="cw-power-bars"></div>
            <div class="cw-active-summary" style="margin-bottom:0;"></div>
          </div>
          ${cwBlock.caption ? `<p class="concept-widget-caption">${escHtmlSafe(cwBlock.caption)}</p>` : ''}
        `;
      }
      if (wType === 'causal_stepper' || Array.isArray(cwBlock.steps)) {
        const steps = Array.isArray(cwBlock.steps) ? cwBlock.steps : [];
        return `
          <div class="concept-widget-body">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; margin-bottom: 8px;">
              <div class="cw-deck-tabs" role="tablist" style="margin-bottom: 0; flex: 1;">
                ${steps
                  .map(
                    (st, si) => `
                  <button type="button" role="tab" class="cw-deck-tab" data-cw-step="${si}" aria-selected="false">
                    ${escHtmlSafe(st.tab_label || `Step ${si + 1}`)}
                  </button>`,
                  )
                  .join('')}
              </div>
              <button type="button" class="cw-deck-tab no-print" data-cw-show-all="1" aria-pressed="false" style="background: rgba(2,132,199,0.22); border-color: #38bdf8; color: #e0f2fe; font-weight: 800;">Show All</button>
            </div>
            <div class="cw-stepper-stage"></div>
            <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; gap: 8px;">
              <button type="button" class="cw-deck-tab" data-cw-step-prev="1" style="padding: 4px 10px;">&larr; Prev</button>
              <button type="button" class="cw-deck-tab" data-cw-step-next="1" style="padding: 4px 10px;">Next &rarr;</button>
            </div>
          </div>
          ${cwBlock.caption ? `<p class="concept-widget-caption">${escHtmlSafe(cwBlock.caption)}</p>` : ''}
        `;
      }
      if (wType === 'archival_ledger') {
        const records = Array.isArray(cwBlock.records) ? cwBlock.records : [];
        return `
          <div class="concept-widget-body">
            ${cwBlock.archive_source ? `<div style="background: rgba(245,158,11,0.14); border: 1px solid rgba(245,158,11,0.35); border-radius: 6px; padding: 6px 10px; margin-bottom: 8px; font-size: 0.74rem; color: #fde68a; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;"><span><i class="fa-solid fa-building-columns"></i> <strong>Archive:</strong> ${escHtmlSafe(cwBlock.archive_source)}</span><button type="button" class="cw-deck-tab no-print" data-cw-ledger-all="1" style="padding: 2px 8px; font-size: 0.69rem; background: rgba(15,23,42,0.8); border-color: #fbbf24; color: #fef08a;">Compare All (${records.length})</button></div>` : ''}
            <div class="cw-deck-tabs" role="tablist" aria-label="${escAttrSafe(cwBlock.title || 'Archive entries')}">
              ${records
                .map(
                  (r, ri) => `
                <button type="button" role="tab" class="cw-deck-tab" data-cw-rec="${ri}" aria-selected="false">
                  ${escHtmlSafe(r.tab_label || `Record ${ri + 1}`)}
                </button>`,
                )
                .join('')}
            </div>
            <div class="cw-ledger-stage" role="tabpanel"></div>
          </div>
          ${cwBlock.caption ? `<p class="concept-widget-caption">${escHtmlSafe(cwBlock.caption)}</p>` : ''}
        `;
      }
      return '';
    };

    const normalizeConceptWidgetToStepper = (cwBlock) => {
      if (!cwBlock || typeof cwBlock !== 'object') return cwBlock;
      const wType = cwBlock.type || 'spectrum_slider';
      if (wType === 'stepper_cards') return cwBlock;

      const base = {
        type: 'stepper_cards',
        eyebrow: cwBlock.eyebrow || 'Historical Mechanism',
        title: cwBlock.title || '',
        caption: cwBlock.caption || '',
        archive_source: cwBlock.archive_source || '',
        default_index: 0,
        steps: [],
      };

      if (wType === 'profile_deck' && Array.isArray(cwBlock.items) && cwBlock.items.length > 0) {
        base.steps = cwBlock.items.map((it, idx) => {
          const kickerParts = [it.badge, it.dates].filter(Boolean);
          return {
            kicker: kickerParts.join(' • ') || it.tab_label || `Part ${idx + 1}`,
            pill_title: it.tab_label || it.title || `Step ${idx + 1}`,
            heading: it.title || it.tab_label || '',
            portrait: it.portrait || '',
            facts: Array.isArray(it.metrics)
              ? it.metrics
                  .filter((m) => m && (m.label || m.value))
                  .map((m) => ({ label: m.label || '', value: m.value || '' }))
              : [],
            body: it.summary || it.prose || '',
            so_what: it.takeaway || '',
            so_what_label: 'Key Takeaway:',
          };
        });
        return base;
      }

      if (wType === 'spectrum_slider' && Array.isArray(cwBlock.stops) && cwBlock.stops.length > 0) {
        base.steps = cwBlock.stops.map((st, idx) => ({
          kicker: st.short_label || `Stage ${idx + 1}`,
          pill_title: st.short_label || st.label || `Step ${idx + 1}`,
          heading: st.label || st.short_label || '',
          body: st.summary || '',
          facts: Array.isArray(st.traits)
            ? st.traits
                .filter((tr) => tr && (tr.category || tr.value))
                .map((tr) => ({ label: tr.category || '', value: tr.value || '' }))
            : [],
          so_what: st.takeaway || st.so_what || '',
          so_what_label: 'Why this matters:',
        }));
        return base;
      }

      if ((wType === 'causal_stepper' || Array.isArray(cwBlock.steps)) && Array.isArray(cwBlock.steps) && cwBlock.steps.length > 0) {
        base.steps = cwBlock.steps.map((st, idx) => ({
          kicker: [st.date, st.badge].filter(Boolean).join(' • ') || st.tab_label || `Step ${idx + 1}`,
          pill_title: st.tab_label || st.title || `Step ${idx + 1}`,
          heading: st.heading || st.title || '',
          body: st.body || st.prose || st.summary || st.detail || '',
          so_what: st.so_what || '',
        }));
        return base;
      }

      if (wType === 'power_seesaw' && Array.isArray(cwBlock.eras) && cwBlock.eras.length > 0) {
        base.steps = cwBlock.eras.map((er, idx) => ({
          kicker: er.year || `Era ${idx + 1}`,
          pill_title: er.year || er.headline || `Era ${idx + 1}`,
          heading: er.headline || er.title || er.year || '',
          body: er.summary || '',
          pillars: Array.isArray(er.pillars) ? er.pillars : [],
        }));
        return base;
      }

      if (wType === 'archival_ledger' && Array.isArray(cwBlock.records) && cwBlock.records.length > 0) {
        base.steps = cwBlock.records.map((rec, idx) => ({
          kicker: [rec.ref, rec.category].filter(Boolean).join(' • ') || rec.tab_label || `Record ${idx + 1}`,
          pill_title: rec.tab_label || rec.title || `Record ${idx + 1}`,
          heading: rec.title || '',
          quote: rec.quote || '',
          facts: Array.isArray(rec.fields)
            ? rec.fields
                .filter((f) => f && (f.label || f.value))
                .map((f) => ({ label: f.label || '', value: f.value || '' }))
            : [],
          so_what: rec.significance || '',
          so_what_label: 'What this proves:',
        }));
        return base;
      }

      return cwBlock;
    };

    const buildStepperCardsInnerHTML = (cwBlock, { isEnlarged = false } = {}) => {
      const eyebrow = cwBlock.eyebrow || 'Historical Mechanism';
      const steps = Array.isArray(cwBlock.steps) ? cwBlock.steps : [];
      const total = steps.length;
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span style="font-size:0.73rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#9a3412;">
            <i class="fa-solid fa-layer-group"></i> ${escHtmlSafe(eyebrow)}
          </span>
          <div class="no-print" style="display:flex;align-items:center;gap:6px;">
            <button type="button" data-sc-show-all="1" style="background:#f8fafc;border:1px solid #94a3b8;color:#0f172a;border-radius:7px;padding:4px 10px;font-size:0.75rem;font-weight:800;cursor:pointer;">
              Show All (${total})
            </button>
            ${
              !isEnlarged
                ? `<button type="button" class="cw-enlarge-btn" title="Enlarge for Whiteboard" style="background:#f8fafc;border:1px solid #cbd5e1;color:#334155;border-radius:7px;padding:4px 9px;font-size:0.74rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:5px;">
                    <i class="fa-solid fa-up-right-and-down-left-from-center"></i> Enlarge
                  </button>`
                : ''
            }
          </div>
        </div>
        ${cwBlock.title ? `<div style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);font-size:${isEnlarged ? '1.22rem' : '1.05rem'};font-weight:800;color:#0f172a;margin-bottom:${cwBlock.archive_source ? '6px' : '10px'};line-height:1.3;">${escHtmlSafe(cwBlock.title)}</div>` : ''}
        ${cwBlock.archive_source ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:5px 10px;margin-bottom:10px;font-size:0.76rem;color:#92400e;font-weight:700;"><i class="fa-solid fa-building-columns" style="margin-right:5px;"></i>Archive: ${escHtmlSafe(cwBlock.archive_source)}</div>` : ''}
        <div data-sc-stack="1" style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px;">
          ${steps
            .map((st, idx) => {
              const factsHtml =
                Array.isArray(st.facts) && st.facts.length > 0
                  ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:7px;margin:${st.body || st.quote ? '9px 0' : '8px 0 0 0'};">
                      ${st.facts
                        .map(
                          (f) => `
                        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px;padding:6px 9px;">
                          <div style="font-size:0.65rem;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;line-height:1.25;">${escHtmlSafe(f.label)}</div>
                          <div style="font-size:0.84rem;font-weight:800;color:#0f172a;margin-top:2px;line-height:1.3;">${escHtmlSafe(f.value)}</div>
                        </div>`,
                        )
                        .join('')}
                    </div>`
                  : '';
              const pillarsHtml =
                Array.isArray(st.pillars) && st.pillars.length > 0
                  ? `<div style="display:flex;flex-direction:column;gap:7px;margin:9px 0;">
                      ${st.pillars
                        .map(
                          (p) => `
                        <div>
                          <div style="display:flex;justify-content:space-between;gap:8px;font-size:0.78rem;font-weight:700;color:#1e293b;margin-bottom:3px;">
                            <span>${escHtmlSafe(p.actor || '')}</span>
                            <span style="color:#475569;">${Number(p.share) || 0}%${p.status ? ` &mdash; ${escHtmlSafe(p.status)}` : ''}</span>
                          </div>
                          <div style="height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
                            <div style="height:100%;width:${Math.max(2, Number(p.share) || 0)}%;background:${escAttrSafe(p.color || '#ea580c')};border-radius:999px;"></div>
                          </div>
                        </div>`,
                        )
                        .join('')}
                    </div>`
                  : '';
              const quoteHtml = st.quote
                ? `<blockquote style="margin:6px 0 8px 0;padding:8px 11px;background:#fefce8;color:#1e293b;border-left:3.5px solid #b45309;border-radius:5px;font-size:0.86rem;line-height:1.48;font-style:italic;">&ldquo;${escHtmlSafe(st.quote)}&rdquo;</blockquote>`
                : '';
              const portraitHtml = st.portrait
                ? `<img src="${getAssetUrl(st.portrait)}" alt="${escAttrSafe(st.heading || st.title || '')}" loading="lazy" decoding="async" style="width:52px;height:52px;border-radius:9px;object-fit:cover;object-position:center 20%;border:1.5px solid #fed7aa;flex-shrink:0;background:#f8fafc;" onerror="this.style.display='none'" />`
                : '';
              const bodyText = st.body || st.prose || st.summary || '';
              return `
            <div data-sc-card="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}"${idx === 0 ? '' : ' inert'} style="display:flex;flex-direction:column;grid-area:1/1;visibility:${idx === 0 ? 'visible' : 'hidden'};opacity:${idx === 0 ? '1' : '0'};pointer-events:${idx === 0 ? 'auto' : 'none'};z-index:${idx === 0 ? '1' : '0'};background:linear-gradient(180deg,#fffaf5 0%,#ffffff 100%);border:1.5px solid #fed7aa;border-left:5px solid #ea580c;border-radius:11px;padding:${isEnlarged ? '18px 20px' : '15px 17px'};cursor:pointer;transition:border-color 0.15s ease,opacity 0.15s ease;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                <span style="background:#ffedd5;color:#9a3412;font-size:0.72rem;font-weight:800;padding:2px 9px;border-radius:999px;text-transform:uppercase;letter-spacing:0.04em;">
                  Step ${idx + 1} of ${total}${st.kicker || st.date ? ` &bull; ${escHtmlSafe(st.kicker || st.date)}` : ''}
                </span>
                <span class="sc-tap-hint no-print" style="font-size:0.72rem;color:#64748b;font-weight:700;">Tap card for next &#9656;</span>
              </div>
              <div style="display:flex;align-items:center;gap:11px;margin-bottom:${bodyText || factsHtml || pillarsHtml || quoteHtml ? '6px' : '0'};">
                ${portraitHtml}
                <div style="font-size:${isEnlarged ? '1.12rem' : '1.02rem'};font-weight:800;color:#0f172a;line-height:1.35;">
                  ${escHtmlSafe(st.heading || st.title || '')}
                </div>
              </div>
              ${quoteHtml}
              ${bodyText ? `<p style="margin:0;font-size:${isEnlarged ? '1.02rem' : '0.94rem'};line-height:1.6;color:#1e293b;">${escHtmlSafe(bodyText)}</p>` : ''}
              ${pillarsHtml}
              ${factsHtml}
              ${
                st.so_what
                  ? `<div style="margin-top:9px;padding:7px 10px;background:#fff7ed;border-left:3px solid #c2410c;border-radius:6px;font-size:0.86rem;line-height:1.45;color:#7c2d12;"><strong style="text-transform:uppercase;font-size:0.71rem;letter-spacing:0.04em;color:#9a3412;margin-right:4px;">&#10132; ${escHtmlSafe(st.so_what_label || 'Why it mattered:')}</strong>${escHtmlSafe(st.so_what)}</div>`
                  : ''
              }
            </div>
          `;
            })
            .join('')}
        </div>
        <div class="no-print" data-sc-nav="1" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:11px;padding-top:9px;border-top:1px solid #f1f5f9;">
          <button type="button" data-sc-prev="1" style="background:#f8fafc;border:1px solid #cbd5e1;color:#334155;border-radius:7px;padding:5px 11px;font-size:0.78rem;font-weight:800;cursor:pointer;">
            &#9664; Prev
          </button>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;">
            ${steps
              .map(
                (st, idx) => `
              <button type="button" data-sc-pill="${idx}" title="Step ${idx + 1}: ${escAttrSafe(st.pill_title || st.heading || st.title || '')}" style="width:28px;height:28px;border-radius:999px;border:1.5px solid ${idx === 0 ? '#ea580c' : '#cbd5e1'};background:${idx === 0 ? '#ea580c' : '#ffffff'};color:${idx === 0 ? '#ffffff' : '#334155'};font-size:0.78rem;font-weight:800;cursor:pointer;">
                ${idx + 1}
              </button>
            `,
              )
              .join('')}
          </div>
          <button type="button" data-sc-next="1" style="background:#9a3412;border:1px solid #9a3412;color:#ffffff;border-radius:7px;padding:5px 11px;font-size:0.78rem;font-weight:800;cursor:pointer;">
            Next &#9654;
          </button>
        </div>
        ${cwBlock.caption ? `<div style="margin-top:9px;font-size:0.86rem;line-height:1.48;color:#475569;">${escHtmlSafe(cwBlock.caption)}</div>` : ''}
      `;
    };

    const renderConceptWidgetHTML = (cwBlock, sIndex) => {
      if (!cwBlock || typeof cwBlock !== 'object') return '';
      const normBlock = normalizeConceptWidgetToStepper(cwBlock);
      const cwId = `concept-widget-${String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${sIndex}`;
      const eyebrow = normBlock.eyebrow || 'Historical Mechanism';

      window.postRenderHooks.push(() => {
        const el = document.getElementById(cwId);
        if (el) {
          bindConceptWidgetInstance(el, normBlock, true);
        }
      });

      if (normBlock.type === 'stepper_cards') {
        return `
          <div id="${cwId}" style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:14px;padding:15px 16px;box-shadow:0 4px 12px rgba(15,23,42,0.05);">
            ${buildStepperCardsInnerHTML(normBlock, { isEnlarged: false })}
          </div>
        `;
      }

      return `
        <div class="concept-widget-card" id="${cwId}">
          <div class="concept-widget-header">
            <div class="slide-compare-title-group">
              <span class="concept-widget-eyebrow">
                <i class="fa-solid fa-sliders"></i> ${escHtmlSafe(eyebrow)}
              </span>
              <h3 class="concept-widget-title">${escHtmlSafe(normBlock.title || '')}</h3>
            </div>
            <button type="button" class="hotspot-whiteboard-btn cw-enlarge-btn no-print" title="Enlarge Interactive Concept Diagram for Whiteboard">
              <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
              <span>Enlarge</span>
            </button>
          </div>
          ${buildConceptWidgetBodyHTML(normBlock)}
        </div>
      `;
    };

    const renderStopTheClockHingeHTML = (ps, afterStageNum) => {
      if (!ps || typeof ps !== 'object') return '';
      const timerSecs = Number(ps.timer_seconds) || 90;
      const altSecs = timerSecs === 60 ? 90 : 60;
      const firstSecs = Math.min(timerSecs, altSecs);
      const secondSecs = Math.max(timerSecs, altSecs);
      const promptText = ps.prompt || '';
      const ds = ps.dilemma_scale && typeof ps.dilemma_scale === 'object' ? ps.dilemma_scale : null;
      const starters = Array.isArray(ps.starters) ? ps.starters.filter(Boolean).slice(0, 2) : [];
      const connectives = Array.isArray(ps.connectives) ? ps.connectives.filter(Boolean) : [];

      return `
        <details class="oral-hinge-strip stop-the-clock-hinge no-print" id="oral-hinge-${String((lesson && lesson.id) || 'current').replace(/[^a-zA-Z0-9_-]/g, '-')}-s${afterStageNum}" data-after-stage="${afterStageNum}">
          <summary class="oral-hinge-summary">
            <div class="oral-hinge-summary-main">
              <span class="oral-hinge-badge">\uD83D\uDCAC Stop-the-Clock &middot; Turn &amp; Talk</span>
              <span class="oral-hinge-duration-chip">${timerSecs}s</span>
              <span class="oral-hinge-prompt">${typeof formatBold === 'function' ? formatBold(escHtmlSafe(promptText)) : escHtmlSafe(promptText)}</span>
            </div>
            <span class="oral-hinge-toggle">
              <span class="hinge-lbl-closed">Open Turn &amp; Talk</span>
              <span class="hinge-lbl-open">Collapse</span>
              <span class="hinge-caret">&#9662;</span>
            </span>
          </summary>
          <div class="oral-hinge-body">
            <div class="oral-hinge-toolbar">
              <div class="oral-hinge-prompt-col">
                <div class="oral-hinge-phase-pill" aria-live="polite">
                  <span class="phase-lbl-talk"><i class="fa-solid fa-comments"></i> Step 1: Turn &amp; Talk &middot; Discuss before revealing</span>
                  <span class="phase-lbl-live"><i class="fa-solid fa-hourglass-half"></i> Timer Running &middot; Discuss with your partner</span>
                  <span class="phase-lbl-timesup"><i class="fa-solid fa-bell"></i> Time&rsquo;s Up &middot; Cold-call pairs, then reveal</span>
                  <span class="phase-lbl-revealed"><i class="fa-solid fa-circle-check"></i> Step 2: Class Debrief &middot; Debate Scale Revealed</span>
                </div>
                <div class="oral-hinge-expanded-prompt">
                  ${typeof formatBold === 'function' ? formatBold(escHtmlSafe(promptText)) : escHtmlSafe(promptText)}
                </div>
              </div>
              <div class="oral-hinge-timers">
                <button type="button" class="oral-hinge-timer-btn ${timerSecs === firstSecs ? 'is-primary' : ''}" data-action="start-tps-timer" data-seconds="${firstSecs}">
                  <i class="fa-regular fa-clock"></i> ${firstSecs}s
                </button>
                <button type="button" class="oral-hinge-timer-btn ${timerSecs === secondSecs ? 'is-primary' : ''}" data-action="start-tps-timer" data-seconds="${secondSecs}">
                  <i class="fa-regular fa-clock"></i> ${secondSecs}s
                </button>
              </div>
            </div>
            ${
              ds && ds.side_a && ds.side_b
                ? `
              <div class="oral-hinge-scale">
                <div class="oral-hinge-scale-hdr">
                  ${ds.title ? `<div class="oral-hinge-scale-title"><i class="fa-solid fa-scale-balanced"></i> <span>${escHtmlSafe(ds.title)}</span></div>` : '<div class="oral-hinge-scale-title"><i class="fa-solid fa-scale-balanced"></i> <span>Debate Scale</span></div>'}
                  <div class="oral-hinge-lock-chip">
                    <span class="lock-lbl-hidden"><i class="fa-solid fa-lock"></i> Evidence hidden during pair talk</span>
                    <span class="lock-lbl-shown"><i class="fa-solid fa-lock-open"></i> Debrief evidence shown</span>
                  </div>
                </div>
                <div class="oral-hinge-scale-grid">
                  <div class="oral-hinge-side side-a">
                    <div class="oral-hinge-side-hdr">
                      <div class="oral-hinge-side-title-group">
                        <span class="oral-hinge-corner-kicker">Side A</span>
                        <strong class="oral-hinge-actor">${escHtmlSafe(ds.side_a.actor || '')}</strong>
                      </div>
                      ${ds.side_a.tag ? `<span class="oral-hinge-tag oral-hinge-reveal-item">${escHtmlSafe(ds.side_a.tag)}</span>` : ''}
                    </div>
                    <p class="oral-hinge-think-cue">What evidence from this lesson backs this side? Discuss with your partner first.</p>
                    ${
                      Array.isArray(ds.side_a.points) && ds.side_a.points.length > 0
                        ? `<ul class="oral-hinge-points oral-hinge-reveal-item">${ds.side_a.points.map((pt) => `<li>${typeof formatBold === 'function' ? formatBold(escHtmlSafe(pt)) : escHtmlSafe(pt)}</li>`).join('')}</ul>`
                        : ''
                    }
                  </div>
                  <div class="oral-hinge-side side-b">
                    <div class="oral-hinge-side-hdr">
                      <div class="oral-hinge-side-title-group">
                        <span class="oral-hinge-corner-kicker">Side B</span>
                        <strong class="oral-hinge-actor">${escHtmlSafe(ds.side_b.actor || '')}</strong>
                      </div>
                      ${ds.side_b.tag ? `<span class="oral-hinge-tag oral-hinge-reveal-item">${escHtmlSafe(ds.side_b.tag)}</span>` : ''}
                    </div>
                    <p class="oral-hinge-think-cue">What evidence from this lesson backs this counter-argument? Discuss first.</p>
                    ${
                      Array.isArray(ds.side_b.points) && ds.side_b.points.length > 0
                        ? `<ul class="oral-hinge-points oral-hinge-reveal-item">${ds.side_b.points.map((pt) => `<li>${typeof formatBold === 'function' ? formatBold(escHtmlSafe(pt)) : escHtmlSafe(pt)}</li>`).join('')}</ul>`
                        : ''
                    }
                  </div>
                </div>
                ${
                  ds.pivot
                    ? `<div class="oral-hinge-pivot oral-hinge-reveal-item"><span class="oral-hinge-pivot-badge"><i class="fa-solid fa-compass"></i> Key Pivot</span><span class="oral-hinge-pivot-text">${typeof formatBold === 'function' ? formatBold(escHtmlSafe(ds.pivot)) : escHtmlSafe(ds.pivot)}</span></div>`
                    : ''
                }
                <div class="oral-hinge-reveal-bar">
                  <button type="button" class="oral-hinge-reveal-btn" data-action="toggle-oral-hinge-reveal" aria-expanded="false">
                    <span class="reveal-lbl-show"><i class="fa-solid fa-eye"></i> Reveal Debate Scale &amp; Pivot</span>
                    <span class="reveal-lbl-nudge">Time&rsquo;s up!</span>
                    <span class="reveal-lbl-hide"><i class="fa-solid fa-eye-slash"></i> Hide Debate Scale &amp; Pivot</span>
                  </button>
                </div>
              </div>
            `
                : ''
            }
            ${
              starters.length > 0 || connectives.length > 0
                ? `
              <div class="oral-hinge-scaffolds">
                ${
                  starters.length > 0
                    ? `
                  <div class="oral-hinge-starters">
                    <div class="oral-hinge-subhdr">Oral Sentence Stems</div>
                    <ul>
                      ${starters.map((st) => `<li>&ldquo;${typeof formatBold === 'function' ? formatBold(escHtmlSafe(st)) : escHtmlSafe(st)}&rdquo;</li>`).join('')}
                    </ul>
                  </div>
                `
                    : ''
                }
                ${
                  connectives.length > 0
                    ? `
                  <div class="oral-hinge-connectives">
                    <div class="oral-hinge-subhdr">Causal Connectives</div>
                    <div class="oral-hinge-chips">
                      ${connectives.map((c) => `<span class="oral-hinge-chip">${escHtmlSafe(c)}</span>`).join('')}
                    </div>
                  </div>
                `
                    : ''
                }
              </div>
            `
                : ''
            }
          </div>
        </details>
      `;
    };

    const renderInteractiveHotspotMapHTML = (mapBlock, mIndex, opts = {}) => {
      const isStageHook = Boolean(opts && opts.isStageHook);
      const escMapAttr = (v) =>
        String(v || '')
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      const mapId = String(
        mapBlock.id || `hotspot-map-${mIndex}${isStageHook ? '-hook' : ''}`,
      ).replace(/[^a-zA-Z0-9_-]/g, '-');
      const mapImgSrc = getAssetUrl(mapBlock.image || mapBlock.src || mapBlock.image_url || '');
      const rawHotspots = Array.isArray(mapBlock.hotspots)
        ? mapBlock.hotspots
        : Array.isArray(mapBlock.pins)
          ? mapBlock.pins
          : [];
      const hotspots = rawHotspots.map(
        (s, sIdx) => {
          const x = Number.isFinite(Number(s.x)) ? Number(s.x) : 50;
          const y = Number.isFinite(Number(s.y)) ? Number(s.y) : 50;
          const rawTitle = cleanSpotTitle(s.title || s.label || `Location ${sIdx + 1}`);
          const rawLabel = cleanSpotLabel(s.label || rawTitle.split(':')[0] || `Location ${sIdx + 1}`);
          return {
            ...s,
            id: String(s.id || `spot-${sIdx + 1}`),
            num: sIdx + 1,
            x,
            y,
            color: s.color || '#0284c7',
            label: rawLabel || `Location ${sIdx + 1}`,
            badge: s.badge || 'Historical Flashpoint',
            date: s.date || '',
            title: rawTitle || rawLabel || `Location ${sIdx + 1}`,
            details: s.details || s.description || s.summary || '',
            hinge: s.hinge || s.hinge_question || s.question || '',
            align: s.align || '',
          };
        },
      );
      const initialSpot = hotspots[0] || null;
      const viewportMaxH = isStageHook ? '300px' : '520px';
      const viewportMinH = isStageHook ? '160px' : '320px';
      const stageImgMaxH = isStageHook ? '284px' : '492px';
      const cleanSubtitle = mapBlock.subtitle
        ? String(mapBlock.subtitle)
            .replace(/\s*[·•|-]\s*Tap numbered pins[\s\S]*$/i, '')
            .trim()
        : '';

      const renderInlineIntelHtml = (spot) => {
        if (!spot) return '';
        const cleanHinge = spot.hinge
          ? String(spot.hinge)
              .replace(
                /^(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\s*/i,
                '',
              )
              .trim()
          : '';
        return `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 6px; margin-bottom: ${isStageHook ? '6px' : '8px'};">
            <div style="min-width: 0; flex: 1;">
              <div style="display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span style="background: ${spot.color}; color: #ffffff; font-size: 0.66rem; font-weight: 800; padding: 2px 7px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.5px;">Pin ${spot.num} &middot; ${spot.badge}</span>
                ${spot.date ? `<span style="font-size: 0.76rem; font-weight: 800; color: #fbbf24;">${spot.date}</span>` : ''}
              </div>
              <h4 style="margin: 4px 0 0 0; font-size: ${isStageHook ? '1.02rem' : '1.15rem'}; color: #ffffff; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); line-height: 1.3;">${spot.title}</h4>
            </div>
          </div>
          <p style="margin: 0 ${cleanHinge ? '0 8px 0' : '0'}; font-size: ${isStageHook ? '0.88rem' : '0.95rem'}; line-height: ${isStageHook ? '1.52' : '1.6'}; color: #cbd5e1;">${spot.details}</p>
          ${cleanHinge ? `<div style="background: rgba(245, 158, 11, 0.14); border-left: 3px solid #f59e0b; padding: ${isStageHook ? '6px 10px' : '8px 12px'}; border-radius: 4px; font-size: ${isStageHook ? '0.82rem' : '0.88rem'}; color: #fde68a; line-height: 1.45;"><strong style="color: #fbbf24; font-style: normal; font-family: 'Inter', sans-serif; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; margin-right: 5px;">Class Discussion:</strong><span style="font-style: italic;">${cleanHinge}</span></div>` : ''}
        `;
      };

      const pinCountLabel =
        hotspots.length > 0
          ? `Explore Interactive Map (${hotspots.length} ${hotspots.length === 1 ? 'Pin' : 'Pins'})`
          : 'Enlarge Map';

      let mapHtml = isStageHook
        ? `
        <figure class="interactive-hotspot-map-container stage-hook-map-card stage-hook-map-compact" id="${mapId}-wrapper">
          <div class="hotspot-map-viewport stage-hook-compact-viewport" id="${mapId}-viewport" title="Click map or any pin to open Interactive Map">
            <div class="hotspot-map-stage" style="position: relative; display: inline-block; max-width: 100%; max-height: ${stageImgMaxH}; line-height: 0; cursor: zoom-in;">
              <img src="${Number(mIndex) > 0 ? LAZY_IMG_PLACEHOLDER : mapImgSrc}" ${Number(mIndex) > 0 ? `data-lazy-src="${mapImgSrc}" ` : ''}alt="${escMapAttr(mapBlock.title || 'Historical Map')}" width="1080" height="740" loading="lazy" fetchpriority="low" decoding="async" class="archival-image hotspot-stage-img" style="max-height: ${stageImgMaxH}; max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; border-radius: 6px; user-select: none; -webkit-user-drag: none;" />
              ${hotspots
                .map((spot, sIdx) => {
                  const isFirst = sIdx === 0;
                  const isLeftAligned = spot.x > 58 || spot.align === 'left';
                  const isBelowAligned = spot.y < 18;
                  const isAboveAligned = spot.y > 82;
                  const posClasses = [
                    isFirst ? 'active-pin' : '',
                    isLeftAligned ? 'pin-align-left' : '',
                    isBelowAligned ? 'pin-align-below' : '',
                    isAboveAligned ? 'pin-align-above' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return `
                <button type="button" class="map-hotspot-pin numbered-hotspot-pin ${posClasses}" id="${mapId}-pin-${spot.id}" data-spot-id="${escMapAttr(spot.id)}" data-spot-num="${spot.num}" aria-label="Open Pin ${spot.num}: ${escMapAttr(spot.label)}" style="left: ${spot.x}%; top: ${spot.y}%;" title="${escMapAttr(spot.title)}">
                  <span class="pin-pulse" style="background: ${spot.color};"></span>
                  <span class="pin-marker" style="background: ${spot.color};">${spot.num}</span>
                </button>
                `;
                })
                .join('')}
            </div>
          </div>
          <figcaption class="stage-hook-compact-footer">
            <div class="stage-hook-compact-meta">
              <div class="stage-hook-compact-title">${mapBlock.title || 'Historical Map'}</div>
              ${cleanSubtitle ? `<div class="stage-hook-compact-caption">${cleanSubtitle}</div>` : ''}
            </div>
            <button type="button" class="stage-hook-explore-btn no-print" id="${mapId}-whiteboard-btn" title="Open Fullscreen Interactive Map">
              <i class="fa-solid fa-map-location-dot" aria-hidden="true"></i>
              <span>${pinCountLabel}</span>
              <i class="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true" style="font-size: 0.72em; opacity: 0.85;"></i>
            </button>
          </figcaption>
        </figure>
      `
        : `
        <div class="interactive-hotspot-map-container" id="${mapId}-wrapper" style="margin: 32px 0; background: #0f172a; border: 1.5px solid #334155; border-radius: 12px; padding: 22px; color: #f8fafc; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.35);">
          <div class="hotspot-map-header" style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 12px; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
            <div style="flex: 1 1 220px; min-width: 0;">
              <span style="display: inline-flex; align-items: center; gap: 5px; background: rgba(14, 165, 233, 0.2); border: 1px solid #0ea5e9; color: #38bdf8; padding: 2px 9px; border-radius: 4px; font-size: 0.68rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                <i class="fa-solid fa-map-location-dot"></i> Interactive Primary Map
              </span>
              <h3 style="margin: 5px 0 0 0; font-size: 1.35rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); color: #ffffff; line-height: 1.28;">${mapBlock.title || 'Historical Map'}</h3>
              ${mapBlock.subtitle ? `<div style="font-size: 0.85rem; color: #94a3b8; margin-top: 3px; line-height: 1.35;">${mapBlock.subtitle}</div>` : ''}
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0; flex-wrap: wrap;">
              ${mapBlock.shelfmark ? `<span style="font-family: monospace; font-size: 0.68rem; color: #94a3b8; background: rgba(255,255,255,0.06); padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);">${mapBlock.shelfmark}</span>` : ''}
              <button type="button" class="hotspot-whiteboard-btn no-print" id="${mapId}-whiteboard-btn" title="Open Fullscreen Classroom Whiteboard Mode">
                <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
                <span class="lp-lbl-desktop">Enlarge Whiteboard Map</span>
                <span class="lp-lbl-mobile">Zoom Map</span>
              </button>
            </div>
          </div>

          <!-- Map Viewport with Numbered Hotspots -->
          <div class="hotspot-map-viewport" id="${mapId}-viewport" title="Tap a numbered pin or click map to open Classroom Whiteboard Mode" style="position: relative; width: 100%; min-height: ${viewportMinH}; max-height: ${viewportMaxH}; background: #1e293b; border-radius: 8px; overflow: hidden; border: 1px solid #334155; margin-bottom: 16px; display: flex; justify-content: center; align-items: center; padding: 14px 10px; cursor: zoom-in; box-sizing: border-box;">
            <div class="hotspot-map-stage" style="position: relative; display: inline-block; max-width: 100%; max-height: ${stageImgMaxH}; line-height: 0; cursor: zoom-in;">
              <img src="${mapImgSrc}" alt="${escMapAttr(mapBlock.title || 'Historical Map')}" loading="lazy" decoding="async" class="archival-image hotspot-stage-img" style="max-height: ${stageImgMaxH}; max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; border-radius: 6px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); user-select: none; -webkit-user-drag: none;" />
              ${hotspots
                .map((spot, sIdx) => {
                  const isFirst = sIdx === 0;
                  const isLeftAligned = spot.x > 58 || spot.align === 'left';
                  const isBelowAligned = spot.y < 18;
                  const isAboveAligned = spot.y > 82;
                  const posClasses = [
                    isFirst ? 'active-pin' : '',
                    isLeftAligned ? 'pin-align-left' : '',
                    isBelowAligned ? 'pin-align-below' : '',
                    isAboveAligned ? 'pin-align-above' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return `
                <button type="button" class="map-hotspot-pin numbered-hotspot-pin ${posClasses}" id="${mapId}-pin-${spot.id}" data-spot-id="${escMapAttr(spot.id)}" data-spot-num="${spot.num}" aria-label="Pin ${spot.num}: ${escMapAttr(spot.label)}" style="left: ${spot.x}%; top: ${spot.y}%;" title="${escMapAttr(spot.title)}">
                  <span class="pin-pulse" style="background: ${spot.color};"></span>
                  <span class="pin-marker" style="background: ${spot.color};">${spot.num}</span>
                  <span class="pin-label">${spot.label}</span>
                </button>
                `;
                })
                .join('')}
            </div>
          </div>

          <!-- Hotspot Dispatch Banner -->
          <div id="${mapId}-intel-card" class="hotspot-intel-card" style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.12); border-left: 4px solid ${initialSpot ? initialSpot.color : '#38bdf8'}; border-radius: 8px; padding: 16px 20px;">
            ${renderInlineIntelHtml(initialSpot)}
          </div>

          <!-- Hotspot Buttons Row -->
          <div class="hotspot-nav-pills-row no-print" style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 14px; justify-content: center;">
            ${hotspots
              .map((spot, sIdx) => {
                const isFirst = sIdx === 0;
                return `
              <button type="button" class="btn btn-sm ${mapId}-nav-btn hotspot-location-pill" data-spot-id="${escMapAttr(spot.id)}" style="background: ${isFirst ? spot.color : 'rgba(255,255,255,0.08)'}; color: #ffffff; border: 1px solid ${isFirst ? '#ffffff' : 'rgba(255,255,255,0.18)'}; border-radius: 20px; padding: 4px 12px; font-size: 0.74rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.2s ease;">
                <span style="display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; background: ${spot.color}; color: #fff; font-size: 0.64rem; font-weight: 900; border: 1px solid rgba(255,255,255,0.75); flex-shrink: 0;">${spot.num}</span>
                <span>${spot.label}</span>
              </button>
              `;
              })
              .join('')}
          </div>
        </div>
      `;

      window.postRenderHooks.push(() => {
        if (!document.getElementById('crummack-interactive-styles')) {
          initCrummackInteractiveFeatures();
        }
        const container = document.getElementById(`${mapId}-wrapper`);
        if (!container) return;
        const pins = container.querySelectorAll('.map-hotspot-pin');
        const navBtns = container.querySelectorAll(`.${mapId}-nav-btn`);
        const card = document.getElementById(`${mapId}-intel-card`);
        const wbBtn = document.getElementById(`${mapId}-whiteboard-btn`);
        const viewportEl = document.getElementById(`${mapId}-viewport`);

        const spotMap = {};
        hotspots.forEach((s) => {
          spotMap[s.id] = s;
        });

        let activeSpotId = initialSpot ? initialSpot.id : null;
        const exploredIds = new Set(activeSpotId ? [activeSpotId] : []);

        function selectSpot(spotId) {
          const spot = spotMap[spotId];
          if (!spot) return;
          activeSpotId = spotId;
          exploredIds.add(spotId);

          pins.forEach((p) => p.classList.toggle('active-pin', p.dataset.spotId === spotId));
          navBtns.forEach((b) => {
            const active = b.dataset.spotId === spotId;
            const bSpot = spotMap[b.dataset.spotId];
            b.style.background = active
              ? (bSpot ? bSpot.color : spot.color)
              : 'rgba(255,255,255,0.08)';
            b.style.borderColor = active ? '#ffffff' : 'rgba(255,255,255,0.18)';
          });

          if (card) {
            card.style.borderLeftColor = spot.color || '#38bdf8';
            card.innerHTML = renderInlineIntelHtml(spot);
          }
        }

        const launchWhiteboard = () => {
          openHotspotWhiteboardModal(
            {
              ...mapBlock,
              id: mapId,
              imageUrl: mapImgSrc,
              hotspots,
            },
            {
              getActiveSpotId: () => activeSpotId,
              getExploredIds: () => exploredIds,
              onSelectSpot: (spotId) => selectSpot(spotId),
            },
          );
        };

        pins.forEach((p) => {
          p.addEventListener('click', (e) => {
            e.stopPropagation();
            selectSpot(p.dataset.spotId);
            if (isStageHook) {
              launchWhiteboard();
            }
          });
        });
        navBtns.forEach((b) => {
          b.addEventListener('click', () => selectSpot(b.dataset.spotId));
        });
        if (wbBtn) {
          wbBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            launchWhiteboard();
          });
        }
        if (viewportEl) {
          viewportEl.addEventListener('click', (e) => {
            if (e.target.closest('.map-hotspot-pin')) return;
            launchWhiteboard();
          });
        }
      });

      return mapHtml;
    };

    const renderPhotoSliderHTML = (sliderBlock) => {
      if (!sliderBlock) return '';
      if (sliderBlock.localPack && !isLocalHistoryPackEnabledForSchool(sliderBlock.localPack)) {
        return '';
      }
      const sliderId = 'slider-' + Math.random().toString(36).substr(2, 9);
      const hasSat = !!sliderBlock.satellite_image;
      const isCollapsible = !!sliderBlock.collapsible;

      let sliderHtml = `
          <div class="photo-slider-container" id="${sliderId}-container" style="margin: ${isCollapsible ? '16px 0 8px 0' : '32px 0'}; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 24px; text-align: center; box-shadow: 0 4px 16px rgba(0,0,0,0.06);">
            <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 6px;">
              <span class="archival-meta-tag" style="background: #e0e7ff; color: #3730a3; padding: 3px 10px; border-radius: 4px; font-weight: 700; font-size: 0.72rem; letter-spacing: 0.05em; text-transform: uppercase;">${sliderBlock.tag || 'Cartographic Analysis'}</span>
            </div>
            <h3 style="margin: 6px 0 10px 0; color: #0f172a; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.45rem;">
              <i class="fa-solid fa-map-location-dot" style="margin-right: 8px; color: #1e3a8a;"></i> ${sliderBlock.title || 'Then & Now: Map Slider'}
            </h3>
            ${sliderBlock.description ? `<p style="font-size: 0.92rem; color: #475569; margin: 0 auto 16px auto; max-width: 760px; line-height: 1.5;">${sliderBlock.description}</p>` : ''}
            
            ${hasSat
          ? `
            <div style="display: flex; justify-content: center; gap: 10px; margin-bottom: 14px;">
              <button type="button" class="btn btn-sm" id="${sliderId}-btn-street" onclick="
                const container = document.getElementById('${sliderId}-container');
                const baseImg = container.querySelector('.slider-base-img');
                baseImg.src = '${getAssetUrl(sliderBlock.after_image)}';
                container.querySelector('#${sliderId}-after-text').innerHTML = '${sliderBlock.after_label || 'Modern Street Map'} <i class=\\'fa-solid fa-arrow-right\\' style=\\'margin-left: 4px;\\'></i>';
                this.style.background = '#1e3a8a'; this.style.color = '#fff';
                document.getElementById('${sliderId}-btn-sat').style.background = '#f1f5f9';
                document.getElementById('${sliderId}-btn-sat').style.color = '#475569';
              " style="padding: 6px 14px; font-size: 0.82rem; font-weight: 700; border-radius: 6px; background: #1e3a8a; color: #ffffff; border: 1px solid #1e3a8a; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s;">
                <i class="fa-solid fa-road"></i> Modern Street Map
              </button>
              <button type="button" class="btn btn-sm" id="${sliderId}-btn-sat" onclick="
                const container = document.getElementById('${sliderId}-container');
                const baseImg = container.querySelector('.slider-base-img');
                baseImg.src = '${getAssetUrl(sliderBlock.satellite_image)}';
                container.querySelector('#${sliderId}-after-text').innerHTML = '${sliderBlock.satellite_label || 'Modern Satellite Aerial'} <i class=\\'fa-solid fa-arrow-right\\' style=\\'margin-left: 4px;\\'></i>';
                this.style.background = '#1e3a8a'; this.style.color = '#fff';
                document.getElementById('${sliderId}-btn-street').style.background = '#f1f5f9';
                document.getElementById('${sliderId}-btn-street').style.color = '#475569';
              " style="padding: 6px 14px; font-size: 0.82rem; font-weight: 700; border-radius: 6px; background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s;">
                <i class="fa-solid fa-satellite"></i> Satellite Aerial Photo
              </button>
            </div>`
          : ''
        }

            <!-- Viewport -->
            <div style="position: relative; width: 100%; max-width: 720px; aspect-ratio: ${sliderBlock.aspect_ratio || '1 / 1'}; margin: 0 auto; overflow: hidden; border-radius: 10px; border: 2px solid #94a3b8; background: #0f172a; box-shadow: 0 4px 14px rgba(0,0,0,0.18); user-select: none;">
              <!-- After (Base) Image -->
              <img class="slider-base-img" src="${getAssetUrl(sliderBlock.after_image)}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: ${sliderBlock.object_fit || 'cover'}; pointer-events: none;" alt="${sliderBlock.after_label || 'After'}">
              
              <!-- Before (Top) Image clipped -->
              <img class="slider-before-img" src="${getAssetUrl(sliderBlock.before_image)}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: ${sliderBlock.object_fit || 'cover'}; pointer-events: none; clip-path: inset(0 50% 0 0); -webkit-clip-path: inset(0 50% 0 0);" alt="${sliderBlock.before_label || 'Before'}">
              
              <!-- Center Divider Line -->
              <div class="slider-divider" style="position: absolute; top: 0; bottom: 0; left: 50%; width: 3px; background: #2563eb; box-shadow: 0 0 10px rgba(0,0,0,0.6); pointer-events: none; z-index: 2;"></div>

              <!-- Slider Handle Visual -->
              <div class="slider-handle" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 44px; height: 44px; background: #ffffff; border: 2.5px solid #2563eb; border-radius: 50%; display: flex; justify-content: center; align-items: center; box-shadow: 0 3px 12px rgba(0,0,0,0.45); pointer-events: none; z-index: 3;">
                <i class="fa-solid fa-arrows-left-right" style="color: #2563eb; font-size: 15px;"></i>
              </div>

              <!-- Invisible Range Input covering entire viewport -->
              <input type="range" min="0" max="100" value="50" class="photo-range-slider" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; z-index: 4; margin: 0; padding: 0;" oninput="
                const p = this.parentElement;
                const before = p.querySelector('.slider-before-img');
                const div = p.querySelector('.slider-divider');
                const h = p.querySelector('.slider-handle');
                const v = this.value;
                before.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)';
                before.style.webkitClipPath = 'inset(0 ' + (100 - v) + '% 0 0)';
                div.style.left = v + '%';
                h.style.left = v + '%';
              ">
            </div>

            <!-- Labels Bar -->
            <div class="hh-map-slider-labels" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; max-width: 720px; margin: 12px auto 0 auto; color: #1e293b; font-size: 0.88rem; font-weight: 700;">
              <span class="hh-map-slider-label-before" style="color: #1e3a8a; text-align: left; flex: 1 1 50%; min-width: 0;"><i class="fa-solid fa-arrow-left" style="margin-right: 4px;"></i> ${sliderBlock.before_label || 'Before'}</span>
              <span id="${sliderId}-after-text" class="hh-map-slider-label-after" style="color: #0f172a; text-align: right; flex: 1 1 50%; min-width: 0;">${sliderBlock.after_label || 'After'} <i class="fa-solid fa-arrow-right" style="margin-left: 4px;"></i></span>
            </div>

            ${sliderBlock.links && sliderBlock.links.length
          ? `
            <div style="margin-top: 16px; padding-top: 14px; border-top: 1px dashed #cbd5e1; display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
              ${sliderBlock.links
            .map(
              (l) => `
                <a href="${l.url}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 600; color: #1e3a8a; background: #eff6ff; border: 1px solid #bfdbfe; padding: 6px 12px; border-radius: 6px; text-decoration: none; transition: all 0.15s ease;" onmouseover="this.style.background='#dbeafe';" onmouseout="this.style.background='#eff6ff';">
                  <i class="${l.icon || 'fa-solid fa-arrow-up-right-from-square'}"></i> ${l.label}
                </a>
              `,
            )
            .join('')}
            </div>`
          : ''
        }
          </div>
      `;

      if (isCollapsible) {
        return `
          <details class="local-study-accordion" style="margin: 24px 0; background: #ffffff; border: 1.5px solid #cbd5e1; border-left: 4px solid #16a34a; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); overflow: hidden;">
            <summary style="padding: 14px 20px; font-weight: 700; color: #166534; cursor: pointer; display: flex; align-items: center; justify-content: space-between; user-select: none; background: #f0fdf4;">
              <span style="display: flex; align-items: center; gap: 10px; font-size: 0.98rem; text-transform: uppercase; letter-spacing: 0.5px;">
                <i class="fa-solid fa-location-dot" style="color: #16a34a;"></i> ${sliderBlock.accordion_title || 'Local Fieldwork Study &bull; Interactive Cartography'}
              </span>
              <span style="font-size: 0.82rem; font-weight: 600; color: #15803d; display: inline-flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-map"></i> View Map &amp; Links <i class="fa-solid fa-chevron-down"></i>
              </span>
            </summary>
            <div style="padding: 8px 16px 16px 16px;">
              ${sliderHtml}
            </div>
          </details>
        `;
      }
      return sliderHtml;
    };

    const renderBlockArchivalSources = createLessonInlineSourceDrawerRenderer({
      lesson,
      unitId,
      isKs2,
      isKs3,
      renderSourceEnquiryBox,
    });


    const postStage5Organisers = [];
    lesson.narrative_blocks.forEach((block, index) => {
      if (block.type === 'interactive_hotspot_map') {
        htmlNarrative += renderInteractiveHotspotMapHTML(block, index);
        return;
      }

      if (block.type === 'causal_diagram') {
        htmlNarrative += `
          <div class="causal-diagram-container" style="margin: 35px 0; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); border-radius: 12px; padding: 25px; color: #f8fafc; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25); border: 1px solid #334155;">
            <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 15px;">
              <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(14, 165, 233, 0.2); border: 1px solid #0ea5e9; color: #38bdf8; padding: 4px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">
                <i class="fa-solid fa-code-fork"></i> Interactive Causal Convergence
              </div>
              <h3 style="margin: 0; font-size: 1.5rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); color: #ffffff;">${block.title}</h3>
              <p style="margin: 8px auto 0 auto; max-width: 650px; font-size: 0.95rem; color: #94a3b8; font-style: italic;">"${block.lead}"</p>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 25px;">
              ${block.branches
            .map(
              (b) => `
                <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-top: 4px solid ${b.color}; border-radius: 8px; padding: 14px; display: flex; flex-direction: column;">
                  <div style="font-weight: 700; font-size: 0.9rem; color: ${b.color}; margin-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 6px;">${b.category}</div>
                  <ul style="margin: 0; padding-left: 18px; font-size: 0.84rem; line-height: 1.5; color: #cbd5e1; flex-grow: 1;">
                    ${b.steps.map((s) => `<li style="margin-bottom: 8px;">${s}</li>`).join('')}
                  </ul>
                  <div style="text-align: center; margin-top: 10px; color: ${b.color}; font-size: 1.1rem;">
                    <i class="fa-solid fa-arrow-down"></i>
                  </div>
                </div>
              `,
            )
            .join('')}
            </div>

            <div style="background: rgba(2, 132, 199, 0.15); border: 2px solid #0284c7; border-radius: 10px; padding: 18px 24px; text-align: center; max-width: 700px; margin: 0 auto; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.2);">
              <div style="font-size: 0.8rem; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Point of Causal Convergence &bull; ${block.convergence.date}</div>
              <div style="font-size: 1.25rem; font-weight: 800; color: #ffffff; margin-bottom: 6px; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">${block.convergence.title}</div>
              <p style="margin: 0; font-size: 0.92rem; line-height: 1.5; color: #e2e8f0;">${block.convergence.desc}</p>
            </div>
          </div>
        `;
        return;
      }

      if (block.type === 'interactive_map') {
        htmlNarrative += `
            <div class="interactive-map-container" style="margin: 30px 0; background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <h3 style="margin-top: 0; color: #1e293b; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);"><i class="fa-solid fa-compass" style="color: #1e3a8a; margin-right: 8px;"></i> ${block.title || 'Interactive Historical Map & Eyewitness Record'}</h3>
              <div class="map-img-wrapper" style="position: relative; height: 500px; width: 100%; display: flex; justify-content: center; align-items: center; overflow: hidden; margin-bottom: 20px; background: #fff; border-radius: 8px; border: 1px solid #e2e8f0;">
          `;

        block.maps.forEach((m, idx) => {
          htmlNarrative += `<img src="${getAssetUrl(m.src)}" id="map-img-${m.id}" data-action="open-modal" data-src="${getAssetUrl(m.src)}" alt="${m.label}" style="position: absolute; max-width: 100%; max-height: 100%; object-fit: contain; opacity: ${idx === 0 ? '1' : '0'}; pointer-events: ${idx === 0 ? 'auto' : 'none'}; transition: opacity 0.6s ease-in-out; border-radius: 6px; cursor: zoom-in;" title="Click to enlarge map">`;
        });

        htmlNarrative += `
              </div>
              <div id="map-caption-display" style="font-size: 1.1rem; font-style: italic; color: #334155; min-height: 3em; margin-bottom: 20px;">${block.maps[0].caption}</div>
              <div class="map-controls" style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;">
          `;

        block.maps.forEach((m, idx) => {
          const activeClass = idx === 0 ? 'active-map-btn' : '';
          const activeStyle =
            idx === 0
              ? 'background-color: #1e40af; color: #ffffff; border: 1px solid #1e40af;'
              : 'background-color: #f1f5f9; color: #334155; border: 1px solid #cbd5e1;';
          htmlNarrative += `
                <button class="btn btn-secondary map-toggle-btn ${activeClass}" data-map-id="${m.id}" data-caption="${m.caption.replace(/"/g, '&quot;')}" data-action="toggle-map" style="border-radius: 30px; padding: 8px 18px; font-weight: 600; cursor: pointer; transition: all 0.2s ease; ${activeStyle}">
                  ${m.year} ${m.label}
                </button>
            `;
        });

        htmlNarrative += `
              </div>
            </div>
          `;
        return;
      }

      if (block.type === 'photo_slider') {
        htmlNarrative += renderPhotoSliderHTML(block);
        return;
      }

      if (block.type === 'flip_card_gallery') {
        const searchId = 'search-cards-' + Math.random().toString(36).substr(2, 9);

        htmlNarrative += `
            <div class="flip-card-gallery-wrapper" style="margin: 40px 0; background: #1e293b; border: 2px solid #0f172a; border-radius: 12px; padding: 25px; box-shadow: inset 0 2px 10px rgba(0,0,0,0.5);">
              <h3 style="margin-top: 0; color: #f8fafc; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); text-align: center; border-bottom: 1px solid #475569; padding-bottom: 15px; margin-bottom: 20px;">
                <i class="fa-solid fa-users-viewfinder"></i> The Fallen
              </h3>
              ${block.cards && block.cards.length > 10
            ? `
              <div style="text-align: center; margin-bottom: 30px;">
                <input type="text" id="${searchId}" placeholder="Search names..." onkeyup="
                  const filter = this.value.toUpperCase();
                  const gallery = this.parentElement.nextElementSibling;
                  const cards = gallery.getElementsByClassName('flip-card-wrapper');
                  for (let i = 0; i < cards.length; i++) {
                    const name = cards[i].getAttribute('data-name');
                    if (name.toUpperCase().indexOf(filter) > -1) {
                      cards[i].style.display = '';
                    } else {
                      cards[i].style.display = 'none';
                    }
                  }
                " style="padding: 12px 20px; width: 80%; max-width: 400px; border-radius: 25px; border: 1px solid #334155; background: #0f172a; color: white; outline: none; font-size: 1.1rem; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
              </div>`
            : ''
          }
              
              <div class="flip-card-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 25px;">
          `;

        if (block.cards && Array.isArray(block.cards)) {
          block.cards.forEach((card) => {
            htmlNarrative += `
                <div class="flip-card-wrapper" data-name="${card.name.replace(/"/g, '&quot;')}" style="background-color: transparent; height: 350px; perspective: 1000px; cursor: pointer;" data-action="flip-card">
                  <div class="flip-card-inner" style="position: relative; width: 100%; height: 100%; text-align: center; transition: transform 0.8s; transform-style: preserve-3d;">
                    
                    <!-- Front of card -->
                    <div class="flip-card-front" style="position: absolute; width: 100%; height: 100%; backface-visibility: hidden; background-color: #334155; color: white; border-radius: 10px; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.4); border: 1px solid #475569;">
                      <h4 style="margin: 0 0 15px 0; font-size: 1.4rem; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); color: #f8fafc; border-bottom: 2px solid #1e293b; padding-bottom: 10px; width: 100%;">${card.name}</h4>
                      <p style="font-size: 1.05rem; font-style: italic; color: #cbd5e1; margin: 0;">${card.background}</p>
                      <div style="margin-top: auto; color: #94a3b8; font-size: 0.85rem;"><i class="fa-solid fa-hand-pointer"></i> Tap to flip</div>
                    </div>
                    
                    <!-- Back of card -->
                    <div class="flip-card-back" style="position: absolute; width: 100%; height: 100%; backface-visibility: hidden; background-color: #0f172a; color: white; transform: rotateY(180deg); border-radius: 10px; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 25px; box-shadow: 0 4px 15px rgba(0,0,0,0.5); border: 2px solid #065f46; overflow-y: auto;">
                      <i class="fa-solid fa-cross" style="color: #059669; font-size: 2rem; margin-bottom: 15px;"></i>
                      <p style="font-size: 1rem; line-height: 1.5; color: #e2e8f0; margin: 0;">${card.story}</p>
                    </div>
                    
                  </div>
                </div>
              `;
          });
        }

        htmlNarrative += `
              </div>
            </div>
          `;
        return;
      }

      const bg = index % 2 === 0 ? '#ffffff' : '#f0f9ff';

      const rawKiText = block.text || block.content || '';
      if (
        typeof rawKiText === 'string' &&
        rawKiText.match(/^\[Key (?:Individual|Organisation|Organization):\s*(.+)\]$/i)
      ) {
        const kiMatch = rawKiText.match(
          /^\[Key (?:Individual|Organisation|Organization):\s*(.+)\]$/i,
        );
        const personName = kiMatch[1].trim();
        let person = null;
        if (window.db && window.currentUnitId) {
          const unitDb = window.db[window.currentUnitId];
          person = unitDb.data?.key_individuals?.find((p) =>
            p.name.toLowerCase().includes(personName.toLowerCase()),
          );
          if (!person)
            person = unitDb.biographies?.find((p) =>
              p.name.toLowerCase().includes(personName.toLowerCase()),
            );
        }
        if (
          !person &&
          typeof appStore !== 'undefined' &&
          appStore?.state?.activeUnitData?.key_individuals
        ) {
          person = appStore.state.activeUnitData.key_individuals.find((p) =>
            p.name.toLowerCase().includes(personName.toLowerCase()),
          );
        }
        if (person) {
          const cardHtml = generateKeyIndividualEmbedHTML
            ? generateKeyIndividualEmbedHTML(person)
            : `<div>${person.name}</div>`;
          htmlNarrative += `
               <div class="key-individual-embed" style="margin: 6px 0;">
                 ${cardHtml}
               </div>
             `;
          if (block.tasks && block.tasks.length > 0) {
            htmlNarrative += `<div class="embedded-tasks-container" style="margin-bottom: 25px; padding: 15px; background: #fffbeb; border: 2px dashed #fcd34d; border-radius: 6px;">`;
            block.tasks.forEach((task, tIdx) => {
              if (task.type === 'source_utility' || task.taskType === 'source_utility') {
                htmlNarrative += renderSourceUtilityTaskHTML(
                  task,
                  index,
                  task.qNum || tIdx,
                  unitId,
                );
                return;
              }
              if (
                task.type === 'historical_interpretations' ||
                task.taskType === 'historical_interpretations'
              ) {
                htmlNarrative += renderHistoricalInterpretationsTaskHTML(
                  task,
                  index,
                  task.qNum || tIdx,
                  unitId,
                );
                return;
              }
              if (task.type === 'two_sided_argument') {
                const qNumPrefix = task.qNum ? `Q${task.qNum}. ` : '';
                const adv = task.advancement || {};
                const lim = task.limitations || {};
                const advTitle = adv.title || 'Advancement & Progress (Change)';
                const limTitle = lim.title || 'Critical Limitations & Stagnation (Continuity)';
                const advPoints = adv.points || [];
                const limPoints = lim.points || [];
                const advStarter = adv.starter || adv.sentence_starter || '';
                const limStarter = lim.starter || lim.sentence_starter || '';
                const synthesisPrompt =
                  task.synthesis_prompt ||
                  (isKs3
                    ? 'Write a balanced analytical paragraph evaluating both sides.'
                    : isKs2
                      ? 'Write your historian explanation evaluating both sides.'
                      : 'Write a balanced GCSE exam paragraph evaluating both sides.');
                const connectives = task.synthesis_connectives || [
                  'Although...',
                  'However, in practical terms...',
                  'Consequently...',
                  'Overall...',
                ];
                const modelAnswer =
              task.model_answer || task.model || task.exemplar || task.wagoll || task.answer || '';

                htmlNarrative += `
                  <div class="task-box two-sided-argument-interactive" style="margin-bottom: 16px; background: #ffffff; padding: 16px; border-radius: 8px; border: 2px solid #0f766e; box-shadow: 0 3px 10px rgba(15, 118, 110, 0.08);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #ccfbf1; padding-bottom: 8px;">
                      <h4 style="margin: 0; color: #0f766e; font-size: 1.1rem;"><i class="fa-solid fa-scale-balanced" style="margin-right: 8px;"></i> ${qNumPrefix}${task.topic || task.text || 'Two-Sided Argument Analysis'}</h4>
                      <span style="background: #0f766e; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">${isKs3 ? 'KS3 Two-Sided Argument' : isKs2 ? 'Historian Argument' : 'GCSE Two-Sided Argument'}</span>
                    </div>
                    ${task.instruction ? `<p style="font-size: 0.95rem; color: #475569; font-style: italic; margin-top: 0; margin-bottom: 14px;">${task.instruction}</p>` : ''}
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin-bottom: 14px;">
                      <!-- Side 1: Advancement / Progress -->
                      <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 6px; padding: 12px;">
                        <h5 style="margin: 0 0 8px 0; color: #166534; font-size: 0.95rem; border-bottom: 1.5px solid #86efac; padding-bottom: 4px; display: flex; align-items: center; gap: 6px;">
                          <i class="fa-solid fa-arrow-trend-up"></i> ${advTitle}
                        </h5>
                        <ul style="margin: 0 0 10px 0; padding-left: 16px; color: #1e293b; font-size: 0.88rem; line-height: 1.45;">
                          ${advPoints.map((pt) => `<li style="margin-bottom: 5px;">${pt}</li>`).join('')}
                        </ul>
                        ${advStarter ? `<div style="padding: 6px 8px; background: #ffffff; border-left: 3px solid #22c55e; border-radius: 4px; font-size: 0.82rem; color: #15803d; font-style: italic;"><strong>Evidence Stem:</strong> &ldquo;${advStarter}&rdquo;</div>` : ''}
                      </div>

                      <!-- Side 2: Limitations / Continuity -->
                      <div style="background: #fff1f2; border: 1.5px solid #fecdd3; border-radius: 6px; padding: 12px;">
                        <h5 style="margin: 0 0 8px 0; color: #9f1239; font-size: 0.95rem; border-bottom: 1.5px solid #fecdd3; padding-bottom: 4px; display: flex; align-items: center; gap: 6px;">
                          <i class="fa-solid fa-hand"></i> ${limTitle}
                        </h5>
                        <ul style="margin: 0 0 10px 0; padding-left: 16px; color: #1e293b; font-size: 0.88rem; line-height: 1.45;">
                          ${limPoints.map((pt) => `<li style="margin-bottom: 5px;">${pt}</li>`).join('')}
                        </ul>
                        ${limStarter ? `<div style="padding: 6px 8px; background: #ffffff; border-left: 3px solid #f43f5e; border-radius: 4px; font-size: 0.82rem; color: #be123c; font-style: italic;"><strong>Counter-Stem:</strong> &ldquo;${limStarter}&rdquo;</div>` : ''}
                      </div>
                    </div>

                    <!-- Synthesis: Paragraph Builder -->
                    <div style="background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 6px; padding: 12px;">
                      <h5 style="margin: 0 0 6px 0; color: #92400e; font-size: 0.95rem; display: flex; align-items: center; gap: 6px;">
                        <i class="fa-solid fa-pen-nib"></i> ${isKs3 ? 'Paragraph Builder: Evaluative Synthesis' : isKs2 ? 'Historian Paragraph Builder' : 'GCSE Paragraph Builder: Evaluative Synthesis'}
                      </h5>
                      <p style="font-size: 0.9rem; color: #78350f; font-weight: 600; margin: 0 0 8px 0;">${synthesisPrompt}</p>
                      
                      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; align-items: center;">
                        <span style="font-size: 0.75rem; font-weight: 700; color: #92400e; text-transform: uppercase;">Connectives:</span>
                        ${connectives.map((c) => `<span style="background: #ffffff; border: 1px solid #fde68a; color: #b45309; padding: 2px 7px; border-radius: 10px; font-size: 0.78rem; font-weight: 600;">${c}</span>`).join('')}
                      </div>

                      ${modelAnswer
                    ? `
                        <details style="margin-top: 8px;">
                          <summary style="cursor: pointer; color: #b45309; font-weight: 600; font-size: 0.85rem;"><i class="fa-solid fa-eye"></i> View Level 4 Model Paragraph</summary>
                          <div class="scaffold-box model-box" style="margin-top: 6px; padding: 10px 12px; background: #ffffff; border-left: 3px solid #f59e0b; border-radius: 4px; font-size: 0.9rem; color: #78350f; line-height: 1.5;">
                            ${modelAnswer}
                          </div>
                        </details>
                      `
                    : ''
                  }
                    </div>
                  </div>
                `;
                return;
              }

              const qNumPrefix = task.qNum ? `Q${task.qNum}. ` : '';
              const taskPrompt =
                task.text || task.question || task.instructions || task.prompt || '';
              const cleanTaskText = taskPrompt.replace(/^Q\d+[\.\:]\s*/i, '');
              const taskTitle =
                task.title && task.title !== taskPrompt && !cleanTaskText.startsWith(task.title)
                  ? task.title
                  : '';
              const titleHtml = taskTitle
                ? `<div style="font-weight: 800; font-size: 0.88rem; color: #92400e; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">${taskTitle}</div>`
                : '';
              const taskStarter =
                task.starter ||
                task.sentence_starter ||
                (task.scaffolding &&
                  (task.scaffolding.starter || task.scaffolding.sentence_starter));
              const taskModel = task.model || task.model_answer || task.answer;
              htmlNarrative += `
                <div class="task-box" style="margin-bottom: 12px; background: white; padding: 12px 15px; border-radius: 6px; border: 1px solid #fde68a;">
                  ${titleHtml}
                  <strong style="color: #92400e; font-size: 1.05rem;">${qNumPrefix}${cleanTaskText}</strong>
                  ${taskStarter ? `<details style="margin-top: 8px;"><summary style="cursor: pointer; color: #0284c7; font-weight: 600; font-size: 0.9rem;"><i class="fa-solid fa-pen"></i> Sentence Starter</summary><div class="scaffold-box starter-box" style="margin-top: 8px; padding: 10px; background: #f0f9ff; border-left: 3px solid #0284c7; border-radius: 4px; font-size: 0.95rem; color: #0c4a6e; font-style: italic;">${taskStarter}</div></details>` : ''}
                  ${taskModel ? `<details style="margin-top: 8px;"><summary style="cursor: pointer; color: #b45309; font-weight: 600; font-size: 0.9rem;"><i class="fa-solid fa-eye"></i> View Model Answer</summary><div class="scaffold-box model-box" style="margin-top: 8px; padding: 10px; background: #fef3c7; border-left: 3px solid #b45309; border-radius: 4px; font-size: 0.95rem; color: #78350f;">${taskModel}</div></details>` : ''}
                </div>
              `;
            });
            htmlNarrative += `</div>`;
          }
          if (block.hinge_question) {
            const hingeId = `hinge-${index}`;
            const hingeQuestionText = block.hinge_question.text || block.hinge_question.question;
            const correctIndex =
              block.hinge_question.correct_index !== undefined
                ? block.hinge_question.correct_index
                : block.hinge_question.answer;
            htmlNarrative += `
                <div class="hinge-question-container no-print" style="margin-bottom: 25px; margin-top: -5px;">
                  <button class="btn btn-secondary" id="btn-${hingeId}" data-action="reveal-hinge" data-target="${hingeId}" style="background: #0ea5e9; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer; transition: background 0.2s;"><i class="fa-solid fa-person-circle-question" style="margin-right: 6px;"></i> Reveal Discussion Prompt</button>
                  <div id="${hingeId}" style="display: none; background: #f0f9ff; border: 2px solid #38bdf8; padding: 15px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                    <div style="color: #0284c7; font-weight: bold; font-size: 0.9rem; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-circle-question"></i> Interactive Discussion Question</div>
                    <div style="color: #0f172a; font-size: 1.1rem; font-weight: bold; margin-bottom: 15px;">"${hingeQuestionText}"</div>
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                      ${block.hinge_question.options
                .map(
                  (opt, i) => `
                        <button data-action="hinge-mcq-select" data-correct="${correctIndex}" data-index="${i}" style="text-align: left; background: white; border: 1px solid #bae6fd; padding: 12px 15px; border-radius: 6px; cursor: pointer; transition: all 0.2s; font-size: 1rem; color: #334155;">
                          <strong>${String.fromCharCode(65 + i)}:</strong> ${opt}
                        </button>
                      `,
                )
                .join('')}
                    </div>
                    <div style="display: none; margin-top: 15px; padding: 12px; background: #dcfce7; border-left: 4px solid #22c55e; color: #166534; font-size: 1rem; border-radius: 0 6px 6px 0;">
                      <strong>Explanation:</strong> ${block.hinge_question.explanation}
                    </div>
                  </div>
                </div>
              `;
          }
          return;
        }
      }

      const blockText = block.text || block.content || '';
      const isQuote = typeof blockText === 'string' && blockText.startsWith('"');

      // Decimal reference and paragraph number resolution
      const rawTextForMatch = block.text || block.content || '';
      const paraMatch = rawTextForMatch.match(/\[\s*(\d+\.\d+)\s*\]/);
      let decimalRef = '';
      if (paraMatch) {
        decimalRef = paraMatch[1];
      } else {
        let lNum = 1;
        if (lesson && lesson.id && lesson.id.startsWith('lesson_')) {
          const parsed = parseInt(lesson.id.split('_')[1], 10);
          if (!isNaN(parsed)) lNum = parsed;
        } else if (lesson && typeof lesson.lesson_number === 'number') {
          lNum = lesson.lesson_number;
        }
        decimalRef = `${lNum}.${index + 1}`;
      }

      const showParaNumber = Boolean(
        rawTextForMatch &&
        rawTextForMatch.trim() &&
        !(typeof rawTextForMatch === 'string' && rawTextForMatch.includes('side-quest-box')) &&
        !(block.title && block.title.toLowerCase().includes('lesson reflection')),
      );

      // Unified Stage 1–5 Architecture: Strip legacy [X.Y] / para-ref decimals so App, Textbook & Workbook all align on Stage 1–5
      const formatParagraphPills = (str) => {
        if (!str || typeof str !== 'string') return str;
        // 1. Strip <span class="para-ref">[3.1]</span> while preserving an invisible anchor for deep links
        str = str.replace(
          /<span\s+class=["']para-ref["']>\s*\[?\s*([\d\.]+)\s*\]?\s*<\/span>\s*/gi,
          (match, num) => `<span id="para-${num.replace('.', '-')}" data-para="${num}" style="display:none;"></span>`,
        );
        // 2. Strip raw [X.Y] bracket numbers at the start of paragraphs/tags
        str = str.replace(
          /(^|>|\s)\[\s*(\d+\.\d+)\s*\]\s*/g,
          (match, prefix, num) => `${prefix}<span id="para-${num.replace('.', '-')}" data-para="${num}" style="display:none;"></span>`,
        );
        return str;
      };

      let themeHeadingHtml = '';
      const rawHeading = block.theme_heading || block.theme || block.title;

      const stagesList =
        (lesson &&
          lesson.causal_domino_spine &&
          Array.isArray(lesson.causal_domino_spine.stages) &&
          lesson.causal_domino_spine.stages) ||
        [];

      // Prefer canonical 1:1 index alignment when stages count matches narrative blocks count
      let matchedStage = null;
      if (stagesList.length === (lesson?.narrative_blocks?.length || 0)) {
        matchedStage = stagesList[index] || null;
      } else if (decimalRef) {
        matchedStage =
          stagesList.find(
            (s) =>
              (s.para_ref &&
                (s.para_ref === decimalRef ||
                  s.para_ref === `[${decimalRef}]` ||
                  s.para_ref.includes(`[${decimalRef}]`))) ||
              (s.paraRef &&
                (s.paraRef === decimalRef ||
                  s.paraRef === `[${decimalRef}]` ||
                  s.paraRef.includes(`[${decimalRef}]`))),
          ) ||
          stagesList[index] ||
          null;
      } else {
        matchedStage = stagesList[index] || null;
      }

      // Synchronize 1:1 with lesson.workbook_stages for pupil workbook alignment
      const wbStagesList =
        (lesson &&
          lesson.workbook_stages &&
          Array.isArray(lesson.workbook_stages) &&
          lesson.workbook_stages) ||
        [];

      let matchedWbStage = null;
      if (wbStagesList.length === (lesson?.narrative_blocks?.length || 0)) {
        matchedWbStage = wbStagesList[index] || null;
      } else if (decimalRef) {
        matchedWbStage =
          wbStagesList.find(
            (s) =>
              (s.para_ref &&
                (s.para_ref === decimalRef ||
                  s.para_ref === `[${decimalRef}]` ||
                  s.para_ref.includes(`[${decimalRef}]`))) ||
              (s.paraRef &&
                (s.paraRef === decimalRef ||
                  s.paraRef === `[${decimalRef}]` ||
                  s.paraRef.includes(`[${decimalRef}]`))) ||
              (s.step && s.step === index + 1),
          ) ||
          wbStagesList[index] ||
          null;
      } else {
        matchedWbStage = wbStagesList[index] || null;
      }

      // Unified Narrative Annotation Engine (App-Wide: Dossier Pills + Lesson-Scoped Vocab + Balanced Bolding)
      let contentStr = narrativeAnnotator.annotateBlock(blockText, {
        wbStage: matchedWbStage,
        isQuote,
        isExtension: false,
      });
      contentStr = contentStr.replace(
        /src=["'](\.\/)?assets\//g,
        'src="/units/' + window.currentUnitId + '/assets/',
      );
      contentStr = formatParagraphPills(contentStr);
      if (isKs2 && typeof contentStr === 'string' && contentStr.includes('[')) {
        // Soften inline pronunciation guides like [HAPSB-ruh] or [pal-ee-oh-LITH-ik] without altering spoken text nodes
        contentStr = contentStr
          .split(/(<[^>]+>)/g)
          .map((part) =>
            part.startsWith('<')
              ? part
              : part.replace(
                  /\[(?=[^\]]*[A-Z]{2,})(?=[^\]]*[-a-z])[A-Za-z'\-\s]{3,36}\]/g,
                  (match) => `<span class="hh-inline-phonetic">${match}</span>`,
                ),
          )
          .join('');
      }
      let styledContent = contentStr;

      const isAncientPolishPrototype =
        (window.currentUnitId || unitId) === 'first_british_empire' ||
        Boolean(activeUnit && activeUnit.prototype_ancient_polish);

      if (isAncientPolishPrototype && Array.isArray(lesson && lesson.vocab) && lesson.vocab.length > 0) {
        if (typeof window !== 'undefined' && !window.hubSpeakVocabTerm) {
          window.hubSpeakVocabTerm = function (termText) {
            try {
              if (!window.speechSynthesis || !termText) return;
              window.speechSynthesis.cancel();
              const utt = new SpeechSynthesisUtterance(String(termText));
              utt.lang = 'en-GB';
              utt.rate = 0.94;
              window.speechSynthesis.speak(utt);
            } catch (_) {}
          };
        }
        for (const v of lesson.vocab) {
          const term = String((v && v.term) || '').trim();
          if (term.length < 4) continue;
          const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          // Match first occurrence outside HTML tags only
          const parts = styledContent.split(/(<[^>]+>)/g);
          let wrappedOnce = false;
          const rx = new RegExp(`\\b(${escapedTerm})\\b`, 'i');
          for (let pIdx = 0; pIdx < parts.length; pIdx++) {
            if (pIdx % 2 === 1) continue; // HTML tag
            // Skip if inside an existing interactive/tooltip span
            const prevTag = parts[pIdx - 1] || '';
            if (/hub-proto-vocab-term|para-ref/i.test(prevTag)) continue;
            if (rx.test(parts[pIdx])) {
              const pron = v.phonetic || v.pronunciation || '';
              const rawTip = `${pron ? `[${pron}] ` : ''}${v.definition || ''}`
                .replace(/&/g, '&amp;')
                .replace(/"/g, '&quot;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
              const safeSpeak = term.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
              parts[pIdx] = parts[pIdx].replace(
                rx,
                `<span class="hub-proto-vocab-term" role="button" tabindex="0" title="${rawTip}" onclick="event.stopPropagation(); if(window.hubSpeakVocabTerm){window.hubSpeakVocabTerm('${safeSpeak}');}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();if(window.hubSpeakVocabTerm){window.hubSpeakVocabTerm('${safeSpeak}');}}" style="border-bottom: 1.5px dashed #d97706; cursor: pointer; font-weight: 600; padding: 0 1px;">$1<i class="fa-solid fa-volume-high no-print" aria-hidden="true" style="font-size: 0.62rem; color: #d97706; margin-left: 3px; vertical-align: super;"></i></span>`,
              );
              wrappedOnce = true;
              break;
            }
          }
          if (wrappedOnce) styledContent = parts.join('');
        }
      }

      let l4StyledContent = '';
      if (block.level_4) {
        let l4ContentStr = narrativeAnnotator.annotateBlock(block.level_4, {
          wbStage: matchedWbStage,
          isQuote,
          isExtension: true,
        });
        l4ContentStr = formatParagraphPills(l4ContentStr);
        l4StyledContent = l4ContentStr;
      }

      const isThematicStage = lesson.spine_mode === 'thematic';
      let stageThemeVal =
        (matchedStage && matchedStage.theme) ||
        (matchedWbStage && matchedWbStage.theme) ||
        (isThematicStage
          ? (matchedStage && matchedStage.date) ||
            (matchedWbStage && (matchedWbStage.date || matchedWbStage.dates)) ||
            ''
          : '');
      let stageDateVal = isThematicStage
        ? ''
        : (matchedStage && matchedStage.date) ||
          (matchedWbStage && (matchedWbStage.date || matchedWbStage.dates)) ||
          '';
      const stageObj = matchedStage;
      const stageNum = stageObj ? (stageObj.step || index + 1) : index + 1;
      let cleanHeadingTitle = '';
      let headingAnchorId = '';

      if (rawHeading) {
        let displayHeading = rawHeading;
        if (/^Act\s*\d+/i.test(rawHeading)) {
          const bracketMatch = rawHeading.match(/\(([^)]+)\)/);
          if (bracketMatch) {
            displayHeading = bracketMatch[1].trim();
          } else {
            displayHeading = displayHeading
              .replace(/^Act\s*\d+\s*:\s*[^:\-–—]+[:\-–—]\s*/i, '')
              .replace(/^Act\s*\d+\s*:\s*/i, '')
              .trim();
          }
        }

        // Date deduplication: If stageDateVal is present or heading ends with parenthesised date
        cleanHeadingTitle = displayHeading;
        if (!isThematicStage) {
          const trailingDateMatch = displayHeading.match(/\s*\(([^)]*\d{2,4}[^)]*)\)\s*$/);
          if (stageDateVal) {
            cleanHeadingTitle = cleanHeadingTitle.replace(/\s*\([^)]*\d{2,4}[^)]*\)\s*$/, '').trim();
          } else if (trailingDateMatch) {
            stageDateVal = trailingDateMatch[1].trim();
            cleanHeadingTitle = cleanHeadingTitle.replace(/\s*\([^)]*\d{2,4}[^)]*\)\s*$/, '').trim();
          }
          const leadingDateMatch = cleanHeadingTitle.match(
            /^((?:c\.\s*)?(?:\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+)?(?:AD\s+|BC\s+)?\d[\d,]*s?(?:st|nd|rd|th)?(?:\s*(?:BC|BCE|AD|CE))?(?:\s*[–-]\s*(?:Present|Today|(?:c\.\s*)?(?:\d{1,2}\s+)?(?:January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+\d{2,4})?|(?:c\.\s*)?(?:AD\s+|BC\s+)?\d[\d,]*s?(?:st|nd|rd|th)?)(?:\s*(?:BC|BCE|AD|CE))?)?(?:\s+Century(?:\s+(?:BC|BCE|AD|CE))?)?)\s*:\s+(.+)$/i,
          );
          if (leadingDateMatch) {
            const candidateDate = leadingDateMatch[1].trim();
            if (!stageDateVal) {
              stageDateVal = candidateDate;
            }
            cleanHeadingTitle = leadingDateMatch[2].trim();
          }
        }

        headingAnchorId = cleanHeadingTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const blockVideoPillHtml = renderBlockVideoMicroPillHTML(lesson, index + 1);
        themeHeadingHtml = `<h4 class="narrative-heading" id="${headingAnchorId}" style="margin: 0; color: #1e3a8a; font-size: 1.05rem; font-weight: 700; display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; white-space: normal; overflow-wrap: break-word;"><i class="fa-solid fa-bookmark" style="color: #64748b; font-size: 0.90rem;"></i><span>${cleanHeadingTitle}</span>${blockVideoPillHtml}</h4>`;
      }

      let imageHtml = '';
      if (block.images && Array.isArray(block.images) && block.images.length > 0) {
        const galleryData = encodeURIComponent(
          JSON.stringify(
            block.images.map((img) => ({
              src: getAssetUrl(img.src || img.image),
              alt: img.alt || img.image_alt || '',
            })),
          ),
        ).replace(/'/g, '%27');
        imageHtml = `
             <style>
               .image-hint-caption {
                 font-size: 0.9rem; color: #64748b; margin-top: 8px; font-style: italic; cursor: pointer; user-select: none; transition: all 0.3s ease; padding: 4px; border-radius: 4px; display: inline-block;
               }
               .image-hint-caption:hover {
                 background: rgba(0,0,0,0.02);
               }
               .image-hint-caption.blurred {
                 color: transparent !important; text-shadow: 0 0 10px rgba(100,116,139,0.8) !important;
               }
             </style>
             <div class="narrative-images-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin: 20px 0;">
               ${block.images
            .map((img, idx) => {
              if (img.image_context) {
                const isWeimar =
                  window.currentUnitId === 'weimar_nazi_germany' ||
                  unitId === 'weimar_nazi_germany';

                let contextText = img.image_context || '';
                let hingeText = '';
                if (
                  /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i.test(
                    contextText,
                  )
                ) {
                  const parts = contextText.split(
                    /\*{0,2}(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*{0,2}/i,
                  );
                  contextText = parts[0].trim();
                  hingeText = parts[1].trim();
                } else if (contextText.includes('Hinge Question:')) {
                  const parts = contextText.split('Hinge Question:');
                  contextText = parts[0].trim();
                  hingeText = parts[1].trim();
                }

                if (isWeimar) {
                  const displayCaption =
                    img.caption || img.image_caption || 'Archival Primary Record';
                  const imgSrc = getAssetUrl(img.src || img.image);
                  return `
                       <div style="width: 100%; grid-column: 1 / -1; margin: 6px 0;">
                         <details class="cme-source-drawer weimar-source-drawer archival-drawer gcse-source-container archival-source-box" id="source-card-A" data-source-letter="A" style="margin: 0; border: 1px solid #cbd5e1; border-radius: 6px; background: #f8fafc; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); transition: all 0.25s ease;">
                           <summary style="padding: 5px 12px; min-height: 40px; padding: 7px 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: space-between; background: #f1f5f9; color: #0f172a; list-style: none; user-select: none; transition: background 0.15s ease;">
                             <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                               <span class="archival-meta-tag" style="background: #1e40af; color: #ffffff; padding: 2px 6px; border-radius: 3px; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.4px; line-height: 1.2;">PRIMARY VISUAL RECORD</span>
                               <span class="archival-drawer-title" style="font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 0.84rem; color: #1e293b; font-weight: 700; line-height: 1.2;">${displayCaption}</span>
                             </div>
                             <span class="drawer-toggle-indicator" style="font-size: 0.68rem; color: #64748b; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; flex-shrink: 0;">
                               Archival Evidence &bull; Expand <span class="drawer-caret">&#9660;</span>
                             </span>
                           </summary>
                           <div class="weimar-source-content" style="padding: 18px; background: #ffffff; border-top: 1px solid #e2e8f0;">
                             ${(() => {
                      const disc = getArchivalSourceDiscussionComponents(
                        hingeText,
                        img,
                        isKs2,
                        '10px',
                      );
                      return `
                             <div class="archival-source-split-layout">
                               <div class="archival-source-media-col">
                                 <img src="${imgSrc}" alt="${displayCaption}" loading="lazy" fetchpriority="low" decoding="async" style="width: 100%; max-height: 380px; object-fit: contain; background: #fff; border-radius: 6px; box-shadow: 0 2px 5px rgba(0,0,0,0.08); border: 1px solid #cbd5e1; cursor: zoom-in;" data-action="open-gallery" data-gallery="${galleryData}" data-index="${idx}">
                                 ${!isKs2
                          ? `<div class="archival-media-provenance" style="margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.14); padding-top: 8px; font-size: 0.74rem; line-height: 1.35; color: #94a3b8; text-align: left;">
                                   <strong style="color: #cbd5e1;">Accession:</strong> Edexcel GCSE Paper 3 Primary Visual Evidence
                                 </div>`
                          : ''
                        }
                               </div>
                               <div class="archival-source-details-col">
                                 ${displayCaption ? `<div style="font-size: 0.95rem; color: #475569; margin-bottom: 12px; font-style: italic;">${displayCaption}</div>` : ''}
                                 ${contextText
                          ? `
                                   <div style="background: #f8fafc; border-left: 4px solid #64748b; padding: 12px 16px; border-radius: 0 4px 4px 0; margin-bottom: 12px; color: #334155; font-size: 0.98rem; line-height: 1.6;">
                                     <strong>${isKs2 ? 'What this tells us:' : 'Historical Context:'}</strong> ${typeof window !== 'undefined' && window.formatBold ? window.formatBold(contextText) : contextText}
                                   </div>
                                 `
                          : ''
                        }
                                 ${disc.promptHtml}
                               </div>
                             </div>
                             ${disc.panelHtml}
                             `;
                    })()}
                           </div>
                         </details>
                       </div>
                       `;
                }

                return `
                     <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch; justify-content: center; margin: 20px 0; width: 100%; grid-column: 1 / -1;">
                       <div style="flex: 1 1 300px; text-align: center; display: flex; flex-direction: column; justify-content: center;">
                         <img src="${getAssetUrl(img.src || img.image)}" alt="${img.alt || img.image_alt || 'Narrative Image'}" loading="lazy" decoding="async" style="width: 100%; max-height: 400px; object-fit: contain; background: #fff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #cbd5e1; cursor: zoom-in;" data-action="open-gallery" data-gallery="${galleryData}" data-index="${idx}">
                         ${img.caption || img.image_caption || img.alt || img.image_alt ? `<div class="narrative-plate-caption" style="font-size: 0.82rem; color: #64748b; margin-top: 8px; font-style: italic; line-height: 1.45;">${formatVisualPlateCaption(img.caption || img.image_caption || img.alt || img.image_alt, img.source_letter)}</div>` : ''}
                       </div>
                       <div style="flex: 1 1 300px; background: #f8fafc; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; box-shadow: 0 2px 4px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: center;">
                         <h4 style="margin-top: 0; margin-bottom: 12px; color: #b45309; display: flex; align-items: center; gap: 8px; font-size: 1.1rem;">
                           <i class="fa-solid fa-magnifying-glass-plus"></i> Historical Context
                         </h4>
                         <p style="margin: 0; font-size: 1rem; color: #334155; line-height: 1.6;">
                           ${img.image_context.replace(/\*\*(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*\*/gi, '<br><br><strong style="color: #b45309;">Discussion Prompt:</strong>')}
                         </p>
                       </div>
                     </div>
                   `;
              } else {
                return `
                     <div class="narrative-image-container" style="text-align: center;">
                       <img src="${getAssetUrl(img.src || img.image)}" alt="${img.alt || img.image_alt || 'Narrative Image'}" loading="lazy" decoding="async" style="width: 100%; max-height: 400px; object-fit: contain; background: #fff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #cbd5e1; cursor: zoom-in;" data-action="open-gallery" data-gallery="${galleryData}" data-index="${idx}">
                       ${img.caption || img.image_caption || img.alt || img.image_alt ? `<div class="narrative-plate-caption" style="font-size: 0.82rem; color: #64748b; margin-top: 8px; font-style: italic; line-height: 1.45;">${formatVisualPlateCaption(img.caption || img.image_caption || img.alt || img.image_alt, img.source_letter)}</div>` : ''}
                     </div>
                   `;
              }
            })
            .join('')}
             </div>
           `;
      } else if (
        typeof block.image === 'string' &&
        block.image.trim() &&
        block.image.trim() !== 'undefined' &&
        block.image.trim() !== 'null' &&
        !(window.currentUnitId === 'water_and_sanitation' && block.source_letter)
      ) {
        let containerStyle = block.image_context
          ? 'display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch; justify-content: center; margin: 20px 0;'
          : 'text-align: center; margin: 20px 0;';
        let imgWrapperStyle = block.image_context
          ? 'flex: 1 1 300px; text-align: center; display: flex; flex-direction: column; justify-content: center;'
          : '';
        let contextHtml = block.image_context
          ? `
               <div style="flex: 1 1 300px; background: #f8fafc; padding: 18px 20px; border-radius: 8px; border-left: 4px solid #f59e0b; box-shadow: 0 2px 4px rgba(0,0,0,0.05); display: flex; flex-direction: column; justify-content: center;">
                 <p style="margin: 0; color: #334155; line-height: 1.65; font-size: 0.98rem;">${block.image_context.replace(/\*\*(?:Hinge Question|Discussion Prompt|Discussion Question|Question):\*\*/gi, '<br><br><strong style="color: #b45309;"><i class="fa-solid fa-circle-question" style="margin-right: 5px;"></i>Discussion Prompt:</strong> ')}</p>
               </div>
               `
          : '';

        imageHtml = `
             <div class="narrative-image-container" style="${containerStyle}">
               <div style="${imgWrapperStyle}">
                 <img src="${getAssetUrl(block.image)}" alt="${block.image_alt || 'Narrative Image'}" loading="lazy" decoding="async" style="max-width: 100%; max-height: 240px; object-fit: contain; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #cbd5e1; cursor: zoom-in; display: block; margin: 0 auto;" data-action="open-modal" data-src="${getAssetUrl(block.image)}">
                 ${block.caption || block.image_caption || block.image_alt ? `<div class="narrative-plate-caption" style="font-size: 0.82rem; color: #64748b; margin-top: 8px; font-style: italic; line-height: 1.45;">${formatVisualPlateCaption(block.caption || block.image_caption || block.image_alt, block.source_letter)}</div>` : ''}

               </div>
               ${contextHtml}
             </div>
           `;
      }

      const { blockSourceHtml, isOptionAExplicitStage } = renderBlockArchivalSources(
        block,
        index,
        stageNum,
      );


      let effectiveImage =
        typeof block.image === 'string' &&
        block.image.trim() &&
        block.image.trim() !== 'undefined' &&
        block.image.trim() !== 'null'
          ? block.image.trim()
          : '';
      let effectiveCaption = block.caption || block.image_caption || block.image_alt || '';
      let effectiveAlt = block.image_alt || 'Archival Plate';

      const hasStageHookMap = Boolean(
        block.stage_hook_map &&
          typeof block.stage_hook_map === 'object' &&
          (block.stage_hook_map.image || block.stage_hook_map.src || block.stage_hook_map.image_url),
      );
      const hasSlideCompare = Boolean(
        block.slide_compare &&
          typeof block.slide_compare === 'object' &&
          ((block.slide_compare.before &&
            (block.slide_compare.before.image || block.slide_compare.before.src)) ||
            block.slide_compare.before_image) &&
          ((block.slide_compare.after &&
            (block.slide_compare.after.image || block.slide_compare.after.src)) ||
            block.slide_compare.after_image),
      );
      const hasConceptWidget = Boolean(
        block.concept_widget &&
          typeof block.concept_widget === 'object' &&
          (block.concept_widget.type || block.concept_widget.layout),
      );
      const plateTabs = Array.isArray(block.plate_tabs)
        ? block.plate_tabs.filter((t) => t && typeof t.image === 'string' && t.image.trim())
        : [];
      const hasPlateTabs = plateTabs.length >= 2;
      const hasPureVisual = Boolean(
        !hasStageHookMap &&
          !hasSlideCompare &&
          (effectiveImage || hasPlateTabs) &&
          (!block.image_context || isCme),
      );
      const hasSideMedia = hasPureVisual || hasStageHookMap || hasSlideCompare;
      const isReversed = hasSideMedia ? visualPlateCounter++ % 2 === 1 : index % 2 === 1;

      let blockOrganiserDrawerHtml = '';
      if (hasConceptWidget) {
        if (block.concept_widget.placement === 'post_stage_5') {
          postStage5Organisers.push({ cw: block.concept_widget, stageIdx: index });
        } else {
          const voId = `hh-vo-${String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${index}`;
          blockOrganiserDrawerHtml = renderVisualOrganiserDrawerHTML(block.concept_widget, {
            id: voId,
            isKs2,
            isPostStage5: false,
          });
          const cwRef = block.concept_widget;
          window.postRenderHooks.push(() => {
            const el = document.getElementById(voId);
            if (el) bindVisualOrganiser(el, cwRef, { isKs2 });
          });
        }
      }

      let stageQ = stageObj ? (stageObj.question || '') : '';
      if (!stageQ && matchedWbStage) {
        stageQ =
          matchedWbStage.question ||
          matchedWbStage.focus_clue ||
          matchedWbStage.prompt ||
          matchedWbStage.heading ||
          matchedWbStage.title ||
          '';
      }
      const matchingLetter = ['A', 'B', 'C', 'D', 'E'][index];
      const isFiveBlockUnit = [
        'cme_new',
        'gcse_cold_war',
        'usa',
        'weimar_nazi_germany',
        'russia_soviet_union',
        'maos_china',
        'eee',
        'cold_war',
        'crime_punishment',
        'edexcel_medicine',
        'british_america',
      ].includes(window.currentUnitId || unitId) || String(window.currentUnitId || unitId || '').startsWith('aqa_');

      // Option B2 Editorial Stage Card: Light Title-Top Header + Docked Bottom Stage Question Bar
      const isHeaderUnified = Boolean(stageQ);
      const cleanStageQForSpotlight = stageQ
        ? String(stageQ).replace(/^[“"']+|[”"']+$/g, '').trim()
        : '';
      const stageVideoPillHtml = renderBlockVideoMicroPillHTML(lesson, index + 1);

      let headerBlockHtml = '';
      if (isHeaderUnified) {
        const cleanStageQ = cleanStageQForSpotlight;
        const topBannerHeadline = cleanHeadingTitle || cleanStageQ;
        headerBlockHtml = `
          <div class="workbook-stage-question-banner unified-stage-header-card slim-stage-banner" id="stage-banner-${stageNum}">
            <div class="stage-header-top-row">
              <div class="stage-header-meta" onclick="if(window.jumpToSpineCard){window.jumpToSpineCard(${stageNum});}" title="Jump to Stage ${stageNum} in Story Spine">
                <span class="stage-decimal-pill">Stage ${stageNum}</span>
                ${
                  isThematicStage && stageThemeVal
                    ? `<span class="stage-theme-badge"><i class="fa-solid fa-layer-group"></i> ${escSpineHtml(stageThemeVal)}</span>`
                    : stageDateVal
                      ? `<span class="stage-date-badge"><i class="fa-regular fa-clock"></i> ${escSpineHtml(stageDateVal)}</span>`
                      : ''
                }
                ${stageVideoPillHtml}
              </div>
              <div class="narrative-chunk-audio">
                ${
                  matchingLetter && isFiveBlockUnit && !isOptionAExplicitStage && !blockSourceHtml.trim()
                    ? `
                  <button type="button" class="stage-source-jump-btn" onclick="event.stopPropagation(); if(window.jumpToSourceDrawer){window.jumpToSourceDrawer('${matchingLetter}');}" title="Jump directly to Source ${matchingLetter} Evidence Drawer below">
                    <i class="fa-solid fa-scroll"></i> Source ${matchingLetter}
                  </button>
                `
                    : ''
                }
                ${renderAudioPlaybackBar('Listen to Stage Narrative', 'stage-header-listen-bar')}
              </div>
            </div>
            <h3 class="stage-banner-title"${headingAnchorId ? ` id="${headingAnchorId}"` : ''} data-stage-title="${escAttrSafe(topBannerHeadline)}">${escSpineHtml(topBannerHeadline)}</h3>
          </div>
        `;
      } else {
        headerBlockHtml = `
          <div class="narrative-chunk-header" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 8px;">
            <div class="narrative-chunk-meta" style="flex: 1 1 auto; min-width: 0; display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span class="stage-header-title-row" style="display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                ${showParaNumber ? `<span class="stage-decimal-pill" style="background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; font-family: 'Inter', sans-serif; font-size: 0.74rem; font-weight: 900; padding: 2px 8px; border-radius: 4px; letter-spacing: 0.3px;">Stage ${stageNum}</span>` : ''}
                ${themeHeadingHtml}
              </span>
              ${
                isThematicStage && stageThemeVal
                  ? `<span class="stage-theme-badge" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #0f766e; background: #f0fdfa; border: 1px solid #99f6e4; padding: 2px 8px; border-radius: 4px; display: inline-flex; align-items: center; gap: 4px;"><i class="fa-solid fa-layer-group" style="font-size: 0.68rem;"></i> ${escSpineHtml(stageThemeVal)}</span>`
                  : stageDateVal
                    ? `<span class="stage-date-badge" style="font-family: 'Inter', sans-serif; font-size: 0.72rem; font-weight: 800; color: #b45309; background: #fffbeb; border: 1px solid #fde68a; padding: 2px 8px; border-radius: 4px; display: inline-flex; align-items: center; gap: 4px;"><i class="fa-regular fa-clock" style="font-size: 0.68rem;"></i> ${escSpineHtml(stageDateVal)}</span>`
                    : ''
              }
            </div>
            <div class="narrative-chunk-audio" style="flex-shrink: 0; margin-left: 6px; margin-top: 1px; display: inline-flex; align-items: center; gap: 6px;">
              ${renderAudioPlaybackBar('Read Aloud Paragraph')}
            </div>
          </div>
        `;
      }

      const stageEyebrowHtml = '';

      const hasHookOrSlideCol = hasStageHookMap || hasSlideCompare;
      const chunkFrameStyle = isHeaderUnified
        ? `display: flex; flex-direction: column; margin-bottom: 0; padding: 18px 22px; background: ${bg}; border: 0; border-radius: 0; box-shadow: none; min-width: 0;`
        : `display: flex; flex-direction: column; margin-bottom: ${hasSideMedia ? '0' : '6px'}; padding: 14px 18px; background: ${bg}; border-radius: 8px; border: 1px solid #e2e8f0; border-left: 4px solid #3b82f6; box-shadow: 0 2px 5px rgba(0,0,0,0.04); flex: ${hasHookOrSlideCol ? '1 1 46%' : '1 1 58%'}; min-width: 0;`;
      const matchedBlockExt =
        cachedLessonExts.length > 0 ? matchExtensionForBlock(cachedLessonExts, block) : null;
      let inlineExtCalloutHtml = '';
      if (matchedBlockExt && !renderedInlineExtSlugs.has(matchedBlockExt.slug)) {
        renderedInlineExtSlugs.add(matchedBlockExt.slug);
        inlineExtCalloutHtml = `
            <div class="hh-ext-inline-callout no-print">
              ${renderInlineExtensionPillHTML(matchedBlockExt, 'block')}
            </div>
          `;
      }
      const proseParagraphCount = !hasSideMedia
        ? (styledContent.match(/<p(?:\s|>)/gi) || []).length
        : 0;
      const proseColClass = hasSideMedia
        ? ''
        : proseParagraphCount === 2
          ? ' is-two-col-editorial'
          : proseParagraphCount >= 3
            ? ' is-multi-col-editorial'
            : ' is-single-col-editorial';
      const narrativeChunkHtml = `
              <div id="para-${index + 1}" class="narrative-chunk ${hasSideMedia ? '' : 'standalone-narrative-chunk'}${hasHookOrSlideCol ? ' stage-hook-narrative-chunk' : ''}" style="${chunkFrameStyle} transition: background-color 0.25s ease, box-shadow 0.25s ease;">
                ${isHeaderUnified ? stageEyebrowHtml : headerBlockHtml}
                <div class="narrative-text${proseColClass}" style="width: 100%; line-height: ${hasSideMedia ? '1.68' : '1.70'}; color: #0f172a; font-size: 1.12rem;">${styledContent}</div>
                ${inlineExtCalloutHtml}
              </div>
      `;

      let topNarrativeHtml = '';
      if (hasStageHookMap && hasSlideCompare) {
        const hookMapHtml = renderInteractiveHotspotMapHTML(block.stage_hook_map, index, {
          isStageHook: true,
        });
        const slideCompareHtml = renderSlideCompareHTML(block.slide_compare, index);
        const dualHookId = `dual-stage-hook-${String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${index}`;

        window.postRenderHooks.push(() => {
          const wrap = document.getElementById(dualHookId);
          if (!wrap || wrap.dataset.modeBound === '1') return;
          wrap.dataset.modeBound = '1';
          const btns = wrap.querySelectorAll('[data-hook-mode-btn]');
          const panes = wrap.querySelectorAll('[data-hook-mode-pane]');
          btns.forEach((btn) => {
            btn.addEventListener('click', () => {
              const targetMode = btn.getAttribute('data-hook-mode-btn');
              btns.forEach((b) => {
                const active = b.getAttribute('data-hook-mode-btn') === targetMode;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
              });
              panes.forEach((p) => {
                const show = p.getAttribute('data-hook-mode-pane') === targetMode;
                p.classList.toggle('is-hidden', !show);
                if (show) {
                  p.removeAttribute('hidden');
                  p.querySelectorAll('img[data-lazy-src]').forEach((im) => {
                    const real = im.getAttribute('data-lazy-src');
                    if (real) {
                      im.src = real;
                      im.removeAttribute('data-lazy-src');
                    }
                  });
                } else {
                  p.setAttribute('hidden', 'hidden');
                }
              });
              if (targetMode === 'slide') {
                const scStage = wrap.querySelector('.slide-compare-stage');
                if (scStage) {
                  try {
                    scStage.focus({ preventScroll: true });
                  } catch (_) {
                    scStage.focus();
                  }
                }
              }
            });
          });
        });

        topNarrativeHtml = `
          ${isHeaderUnified ? headerBlockHtml : ''}
          <div class="stage-hook-map-row has-dual-hook-modes${isReversed ? ' row-reversed' : ''}">
            ${narrativeChunkHtml}
            <div class="stage-hook-map-col" id="${dualHookId}">
              <div class="stage-hook-mode-bar no-print" role="group" aria-label="Stage visual mode">
                <button type="button" class="stage-hook-mode-btn is-active" data-hook-mode-btn="pins" aria-pressed="true">Interactive pins</button>
                <span class="stage-hook-mode-sep" aria-hidden="true">|</span>
                <button type="button" class="stage-hook-mode-btn" data-hook-mode-btn="slide" aria-pressed="false">Slide-across</button>
              </div>
              <div class="stage-hook-mode-pane" data-hook-mode-pane="pins">
                ${hookMapHtml}
              </div>
              <div class="stage-hook-mode-pane is-hidden" data-hook-mode-pane="slide" hidden="hidden">
                ${slideCompareHtml}
              </div>
            </div>
          </div>
        `;
      } else if (hasStageHookMap) {
        const hookMapHtml = renderInteractiveHotspotMapHTML(block.stage_hook_map, index, {
          isStageHook: true,
        });
        const hookMapImg = block.stage_hook_map.image || block.stage_hook_map.src || '';
        const hasDistinctPlate = Boolean(effectiveImage && effectiveImage !== hookMapImg);
        if (hasDistinctPlate) {
          const isSvgPlate = /\.svg(?:[?#]|$)/i.test(effectiveImage);
          const plateMaxImgHeight = isSvgPlate ? '360px' : '305px';
          const dualHookId = `dual-map-plate-${String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${index}`;
          const plateSlotId = `${unitId || window.currentUnitId || ''}_${(lesson && lesson.id) || `lesson_${(window.currentLessonIndex || 0) + 1}`}_plate_${index + 1}`;
          const rawPlateTour = getSourceTourForAsset(effectiveImage, plateSlotId);
          const plateMatchedMp = findMasterpieceByExactImagePath(effectiveImage);
          const plateTour =
            rawPlateTour &&
            !(
              (rawPlateTour.mode === 'portrait_audio' || rawPlateTour.mode === 'cameo_intro') &&
              plateMatchedMp &&
              lessonMasterpieces.some((mp) => mp.id === plateMatchedMp.id)
            )
              ? rawPlateTour
              : null;
          const defaultToPlate = block.default_visual_mode === 'plate';
          const dualPlateStyle = isHeaderUnified
            ? 'width: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 0; text-align: center;'
            : 'width: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; box-shadow: 0 2px 5px rgba(0,0,0,0.04); text-align: center;';
          const plateMuseumEx = resolveMuseumPlateExhibit(effectiveImage, unitId || window.currentUnitId, isKs2);
          const plateMuseumBtnHtml = renderMuseumPlateActionHTML(plateMuseumEx, unitId || window.currentUnitId);
          const plateTourBtnHtml = plateTour
            ? `<button type="button" data-action="open-source-tour" data-tour-id="${plateTour.id}" style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #fef3c7; border: 1px solid #f59e0b; border-radius: 999px; padding: 5px 13px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(15,23,42,0.16);"><i class="fas fa-headphones"></i> Guided Audio Tour</button>`
            : '';
          const visualPlatePaneHtml = `
            <div class="narrative-visual-plate plate-standard${isSvgPlate ? ' plate-svg-map' : ''}" style="${dualPlateStyle}">
              <img class="archival-image" src="${!defaultToPlate || index > 0 ? LAZY_IMG_PLACEHOLDER : getAssetUrl(effectiveImage)}" ${!defaultToPlate || index > 0 ? `data-lazy-src="${getAssetUrl(effectiveImage)}" ` : ''}alt="${escAttrSafe(effectiveAlt)}" loading="lazy" fetchpriority="low" decoding="async" style="max-width: 100%; max-height: ${plateMaxImgHeight}; object-fit: contain; border-radius: 6px; box-shadow: 0 2px 6px rgba(0,0,0,0.12); border: 1px solid #cbd5e1; cursor: ${plateTour ? 'pointer' : 'zoom-in'}; display: block; margin: 0 auto;" data-action="${plateTour ? 'open-source-tour' : 'open-modal'}" ${plateTour ? `data-tour-id="${plateTour.id}"` : ''} data-src="${getAssetUrl(effectiveImage)}">
              ${plateTourBtnHtml || plateMuseumBtnHtml ? `<div class="hh-plate-action-row no-print">${plateTourBtnHtml}${plateMuseumBtnHtml}</div>` : ''}
              ${effectiveCaption ? `<div class="narrative-plate-caption" style="font-size: 0.80rem; color: #475569; margin-top: 9px; font-style: italic; line-height: 1.42; max-width: 44ch; user-select: none;">${formatVisualPlateCaption(effectiveCaption)}</div>` : ''}
            </div>
          `;

          window.postRenderHooks.push(() => {
            const wrap = document.getElementById(dualHookId);
            if (!wrap || wrap.dataset.modeBound === '1') return;
            wrap.dataset.modeBound = '1';
            const btns = wrap.querySelectorAll('[data-hook-mode-btn]');
            const panes = wrap.querySelectorAll('[data-hook-mode-pane]');
            btns.forEach((btn) => {
              btn.addEventListener('click', () => {
                const targetMode = btn.getAttribute('data-hook-mode-btn');
                btns.forEach((b) => {
                  const active = b.getAttribute('data-hook-mode-btn') === targetMode;
                  b.classList.toggle('is-active', active);
                  b.setAttribute('aria-pressed', active ? 'true' : 'false');
                });
                panes.forEach((p) => {
                  const show = p.getAttribute('data-hook-mode-pane') === targetMode;
                  p.classList.toggle('is-hidden', !show);
                  if (show) {
                    p.removeAttribute('hidden');
                    p.querySelectorAll('img[data-lazy-src]').forEach((im) => {
                      const real = im.getAttribute('data-lazy-src');
                      if (real) {
                        im.src = real;
                        im.removeAttribute('data-lazy-src');
                      }
                    });
                  } else {
                    p.setAttribute('hidden', 'hidden');
                  }
                });
              });
            });
          });

          topNarrativeHtml = `
            ${isHeaderUnified ? headerBlockHtml : ''}
            <div class="stage-hook-map-row has-dual-hook-modes${isReversed ? ' row-reversed' : ''}"${isHeaderUnified ? '' : ` style="${isReversed ? 'flex-direction: row-reverse;' : ''}"`}>
              ${narrativeChunkHtml}
              <div class="stage-hook-map-col" id="${dualHookId}">
                <div class="stage-hook-mode-bar no-print" role="group" aria-label="Stage visual mode">
                  <button type="button" class="stage-hook-mode-btn${defaultToPlate ? '' : ' is-active'}" data-hook-mode-btn="pins" aria-pressed="${defaultToPlate ? 'false' : 'true'}">Interactive map</button>
                  <span class="stage-hook-mode-sep" aria-hidden="true">|</span>
                  <button type="button" class="stage-hook-mode-btn${defaultToPlate ? ' is-active' : ''}" data-hook-mode-btn="plate" aria-pressed="${defaultToPlate ? 'true' : 'false'}">Archival photo</button>
                </div>
                <div class="stage-hook-mode-pane${defaultToPlate ? ' is-hidden' : ''}" data-hook-mode-pane="pins"${defaultToPlate ? ' hidden="hidden"' : ''}>
                  ${hookMapHtml}
                </div>
                <div class="stage-hook-mode-pane${defaultToPlate ? '' : ' is-hidden'}" data-hook-mode-pane="plate"${defaultToPlate ? '' : ' hidden="hidden"'}>
                  ${visualPlatePaneHtml}
                </div>
              </div>
            </div>
          `;
        } else {
          topNarrativeHtml = `
            ${isHeaderUnified ? headerBlockHtml : ''}
            <div class="stage-hook-map-row${isReversed ? ' row-reversed' : ''}">
              ${narrativeChunkHtml}
              <div class="stage-hook-map-col">
                ${hookMapHtml}
              </div>
            </div>
          `;
        }
      } else if (hasSlideCompare) {
        const slideCompareHtml = renderSlideCompareHTML(block.slide_compare, index);
        topNarrativeHtml = `
          ${isHeaderUnified ? headerBlockHtml : ''}
          <div class="stage-hook-map-row slide-compare-only-row${isReversed ? ' row-reversed' : ''}"${isHeaderUnified ? '' : ` style="${isReversed ? 'flex-direction: row-reverse;' : ''}"`}>
            ${narrativeChunkHtml}
            <div class="stage-hook-map-col slide-compare-col">
              ${slideCompareHtml}
            </div>
          </div>
        `;
      } else if (hasPureVisual) {
        const rawContent = (block.content || block.text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        const rawWordCount = rawContent.split(/\s+/).filter(Boolean).length;
        const hasMultipleParagraphs = /<br\s*\/?>\s*<br\s*\/?>|<\/p>\s*<p>/i.test(block.content || block.text || '');
        const primaryPlateSrc = hasPlateTabs ? plateTabs[0].image.trim() : effectiveImage;
        const isSvgPlate = /\.svg(?:[?#]|$)/i.test(primaryPlateSrc);
        const isCompactNarrative = !isSvgPlate && (!hasMultipleParagraphs || rawWordCount < 165);
        const plateMaxImgHeight = isSvgPlate ? '360px' : isCompactNarrative ? '295px' : '310px';
        const plateFlexBasis = isSvgPlate ? '380px' : isCompactNarrative ? '320px' : '360px';
        const plateMaxWidth = isSvgPlate ? '420px' : isCompactNarrative ? '355px' : '400px';
        const platePadding = isHeaderUnified ? '0' : isCompactNarrative ? '14px 16px' : '16px 18px';
        const plateClass = `${isCompactNarrative ? 'narrative-visual-plate plate-compact' : 'narrative-visual-plate plate-standard'}${isSvgPlate ? ' plate-svg-map' : ''}`;
        const legacyPlateInlineStyle = isHeaderUnified
          ? `display: flex; flex-direction: column; justify-content: center; align-items: center; padding: ${platePadding}; text-align: center;`
          : `flex: 0 0 ${plateFlexBasis}; max-width: ${plateMaxWidth}; display: flex; flex-direction: column; justify-content: center; align-items: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: ${platePadding}; box-shadow: 0 2px 5px rgba(0,0,0,0.04); text-align: center;`;
        const legacyRowInlineStyle = isHeaderUnified
          ? ''
          : ` style="display: flex; gap: 18px; align-items: flex-start; margin-bottom: 6px; ${isReversed ? 'flex-direction: row-reverse;' : ''}"`;

        let visualPlateHtml = '';
        if (hasPlateTabs) {
          const activePlateUnitId = unitId || window.currentUnitId || '';
          const plateTabsId = `hh-plate-tabs-${String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${index}`;
          const tabMuseumMatches = plateTabs.map((tab) =>
            resolveMuseumPlateExhibit(tab.image.trim(), activePlateUnitId, isKs2),
          );
          const tabBtnsHtml = plateTabs
            .map((tab, tIdx) => {
              const tabLabel = String(tab.label || `Plate ${tIdx + 1}`).trim();
              const isMuseumTab = Boolean(tabMuseumMatches[tIdx]);
              return `<button type="button" class="stage-hook-mode-btn hh-plate-tab-btn${tIdx === 0 ? ' is-active' : ''}${isMuseumTab ? ' is-museum-tab' : ''}" role="tab" id="${plateTabsId}-tab-${tIdx}" aria-selected="${tIdx === 0 ? 'true' : 'false'}" aria-controls="${plateTabsId}-pane-${tIdx}" tabindex="${tIdx === 0 ? '0' : '-1'}" data-plate-tab-idx="${tIdx}">${isMuseumTab ? '<span class="hh-plate-tab-museum-dot" aria-hidden="true"></span>' : ''}${escSpineHtml(tabLabel)}</button>`;
            })
            .join('');
          const tabPanesHtml = plateTabs
            .map((tab, tIdx) => {
              const tabImg = tab.image.trim();
              const tabAlt = tab.image_alt || tab.alt || tab.label || effectiveAlt;
              const tabCaption = tab.caption || tab.image_caption || '';
              const tabIsSvg = /\.svg(?:[?#]|$)/i.test(tabImg);
              const tabMaxH = tabIsSvg ? '360px' : plateMaxImgHeight;
              const tabSlotId = `${activePlateUnitId}_${(lesson && lesson.id) || `lesson_${(window.currentLessonIndex || 0) + 1}`}_plate_${index + 1}_tab_${tIdx + 1}`;
              const rawTabTour = getSourceTourForAsset(tabImg, tabSlotId);
              const tabMatchedMp = findMasterpieceByExactImagePath(tabImg);
              const tabTour =
                rawTabTour &&
                !(
                  (rawTabTour.mode === 'portrait_audio' || rawTabTour.mode === 'cameo_intro') &&
                  tabMatchedMp &&
                  lessonMasterpieces.some((mp) => mp.id === tabMatchedMp.id)
                )
                  ? rawTabTour
                  : null;
              const tabTourBtnHtml = tabTour
                ? `<button type="button" data-action="open-source-tour" data-tour-id="${tabTour.id}" style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #fef3c7; border: 1px solid #f59e0b; border-radius: 999px; padding: 5px 13px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(15,23,42,0.16);"><i class="fas fa-headphones"></i> Guided Audio Tour</button>`
                : '';
              const tabMuseumBtnHtml = renderMuseumPlateActionHTML(tabMuseumMatches[tIdx], activePlateUnitId);
              return `
                <div class="hh-plate-tab-pane${tIdx === 0 ? '' : ' is-hidden'}" id="${plateTabsId}-pane-${tIdx}" role="tabpanel" aria-labelledby="${plateTabsId}-tab-${tIdx}" data-plate-tab-pane="${tIdx}"${tIdx === 0 ? '' : ' hidden="hidden"'}>
                  <img class="archival-image" src="${index > 0 || tIdx > 0 ? LAZY_IMG_PLACEHOLDER : getAssetUrl(tabImg)}" ${index > 0 || tIdx > 0 ? `data-lazy-src="${getAssetUrl(tabImg)}" ` : ''}alt="${escAttrSafe(tabAlt)}" loading="lazy" fetchpriority="low" decoding="async" style="max-width: 100%; max-height: ${tabMaxH}; object-fit: contain; border-radius: 6px; box-shadow: 0 2px 6px rgba(0,0,0,0.12); border: 1px solid #cbd5e1; cursor: ${tabTour ? 'pointer' : 'zoom-in'}; display: block; margin: 0 auto;" data-action="${tabTour ? 'open-source-tour' : 'open-modal'}" ${tabTour ? `data-tour-id="${tabTour.id}"` : ''} data-src="${getAssetUrl(tabImg)}">
                  ${tabTourBtnHtml || tabMuseumBtnHtml ? `<div class="hh-plate-action-row no-print">${tabTourBtnHtml}${tabMuseumBtnHtml}</div>` : ''}
                  ${tabCaption ? `<div class="narrative-plate-caption" style="font-size: 0.80rem; color: #475569; margin-top: 9px; font-style: italic; line-height: 1.42; max-width: 44ch; user-select: none;">${formatVisualPlateCaption(tabCaption)}</div>` : ''}
                </div>
              `;
            })
            .join('');

          window.postRenderHooks.push(() => {
            const wrap = document.getElementById(plateTabsId);
            if (!wrap || wrap.dataset.plateTabsBound === '1') return;
            wrap.dataset.plateTabsBound = '1';
            const btns = Array.from(wrap.querySelectorAll('[data-plate-tab-idx]'));
            const panes = Array.from(wrap.querySelectorAll('[data-plate-tab-pane]'));
            const activateTab = (targetIdx, focusBtn = false) => {
              btns.forEach((b) => {
                const active = Number(b.getAttribute('data-plate-tab-idx')) === targetIdx;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-selected', active ? 'true' : 'false');
                b.setAttribute('tabindex', active ? '0' : '-1');
                if (active && focusBtn) b.focus();
              });
              panes.forEach((p) => {
                const show = Number(p.getAttribute('data-plate-tab-pane')) === targetIdx;
                p.classList.toggle('is-hidden', !show);
                if (show) {
                  p.removeAttribute('hidden');
                  p.querySelectorAll('img[data-lazy-src]').forEach((im) => {
                    const real = im.getAttribute('data-lazy-src');
                    if (real) {
                      im.src = real;
                      im.removeAttribute('data-lazy-src');
                    }
                  });
                } else {
                  p.setAttribute('hidden', 'hidden');
                }
              });
            };
            btns.forEach((btn, idx) => {
              btn.addEventListener('click', () => activateTab(idx, false));
              btn.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  const dir = e.key === 'ArrowRight' ? 1 : -1;
                  const nextIdx = (idx + dir + btns.length) % btns.length;
                  activateTab(nextIdx, true);
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  activateTab(0, true);
                } else if (e.key === 'End') {
                  e.preventDefault();
                  activateTab(btns.length - 1, true);
                }
              });
            });
          });

          visualPlateHtml = `
            <div class="${plateClass} has-plate-tabs" id="${plateTabsId}" style="${legacyPlateInlineStyle}">
              <div class="stage-hook-mode-bar hh-plate-tabs-bar no-print" role="tablist" aria-label="Archival visual plates">
                ${tabBtnsHtml}
              </div>
              ${tabPanesHtml}
            </div>
          `;
        } else {
          const plateSlotId = `${unitId || window.currentUnitId || ''}_${(lesson && lesson.id) || `lesson_${(window.currentLessonIndex || 0) + 1}`}_plate_${index + 1}`;
          const rawPlateTour = getSourceTourForAsset(effectiveImage, plateSlotId);
          const plateMatchedMp = findMasterpieceByExactImagePath(effectiveImage);
          const plateTour =
            rawPlateTour &&
            !(
              (rawPlateTour.mode === 'portrait_audio' || rawPlateTour.mode === 'cameo_intro') &&
              plateMatchedMp &&
              lessonMasterpieces.some((mp) => mp.id === plateMatchedMp.id)
            )
              ? rawPlateTour
              : null;
          const singleMuseumEx = resolveMuseumPlateExhibit(effectiveImage, unitId || window.currentUnitId, isKs2);
          const singleMuseumBtnHtml = renderMuseumPlateActionHTML(singleMuseumEx, unitId || window.currentUnitId);
          const singleTourBtnHtml = plateTour
            ? `<button type="button" data-action="open-source-tour" data-tour-id="${plateTour.id}" style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #fef3c7; border: 1px solid #f59e0b; border-radius: 999px; padding: 5px 13px; font-size: 0.78rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(15,23,42,0.16);"><i class="fas fa-headphones"></i> Guided Audio Tour</button>`
            : '';
          visualPlateHtml = `
            <div class="${plateClass}" style="${legacyPlateInlineStyle}">
              <img class="archival-image" src="${index > 0 ? LAZY_IMG_PLACEHOLDER : getAssetUrl(effectiveImage)}" ${index > 0 ? `data-lazy-src="${getAssetUrl(effectiveImage)}" ` : ''}alt="${escAttrSafe(effectiveAlt)}" loading="lazy" fetchpriority="low" decoding="async" style="max-width: 100%; max-height: ${plateMaxImgHeight}; object-fit: contain; border-radius: 6px; box-shadow: 0 2px 6px rgba(0,0,0,0.12); border: 1px solid #cbd5e1; cursor: ${plateTour ? 'pointer' : 'zoom-in'}; display: block; margin: 0 auto;" data-action="${plateTour ? 'open-source-tour' : 'open-modal'}" ${plateTour ? `data-tour-id="${plateTour.id}"` : ''} data-src="${getAssetUrl(effectiveImage)}">
              ${singleTourBtnHtml || singleMuseumBtnHtml ? `<div class="hh-plate-action-row no-print">${singleTourBtnHtml}${singleMuseumBtnHtml}</div>` : ''}
              ${effectiveCaption ? `<div class="narrative-plate-caption" style="font-size: 0.80rem; color: #475569; margin-top: 9px; font-style: italic; line-height: 1.42; max-width: 44ch; user-select: none;">${formatVisualPlateCaption(effectiveCaption)}</div>` : ''}
            </div>
          `;
        }
        topNarrativeHtml = `
          ${isHeaderUnified ? headerBlockHtml : ''}
          <div class="narrative-visual-row${isReversed ? ' row-reversed' : ''}${isSvgPlate ? ' has-svg-plate' : ''}"${legacyRowInlineStyle}>
            ${narrativeChunkHtml}
            ${visualPlateHtml}
          </div>
        `;
      } else {
        topNarrativeHtml = `
          ${isHeaderUnified ? headerBlockHtml : ''}
          ${narrativeChunkHtml}
          ${imageHtml}
        `;
      }

      const resolvedStudioUnit = String(window.currentUnitId || unitId || '').trim();
      const resolvedStudioLesson = lesson && lesson.id ? String(lesson.id).trim() : '';
      const studioAudioAttr =
        !isNarrativeAudioPending && !block.audio_pending && resolvedStudioUnit && resolvedStudioLesson
          ? ` data-studio-audio="/audio/lessons/${encodeURIComponent(resolvedStudioUnit)}/${encodeURIComponent(resolvedStudioLesson)}_b${index + 1}.mp3"`
          : '';

      const bottomStageAnswer =
        (matchedWbStage && (matchedWbStage.model_sentence || matchedWbStage.answer || matchedWbStage.summary)) ||
        (matchedStage && (matchedStage.summary || matchedStage.consequence)) ||
        '';
      const bottomStageCheckHtml =
        isHeaderUnified && cleanStageQForSpotlight
          ? renderStageQuestionBarHTML({
              stageNum,
              questionText: cleanStageQForSpotlight,
              unitId: resolvedStudioUnit || unitId,
              lessonId: resolvedStudioLesson || (lesson && lesson.id) || '',
              lessonIndex: Math.max(0, Number(currentIndex) || 0),
              rawText: String(block.text || block.content || ''),
              fallbackAnswer: bottomStageAnswer,
              isKs2,
            })
          : '';
      if (bottomStageCheckHtml) stageQuestionCount += 1;

      const stageContainerClasses = [
        'standard-narrative-container',
        isHeaderUnified ? 'is-unified-stage-card' : '',
        hasSideMedia ? 'has-side-media' : 'is-prose-only-stage',
      ]
        .filter(Boolean)
        .join(' ');

      htmlNarrative += `
            <div class="${stageContainerClasses}" data-narrative-block-idx="${index}"${studioAudioAttr}>
              ${topNarrativeHtml}
              ${bottomStageCheckHtml}
              ${blockOrganiserDrawerHtml}
              ${blockSourceHtml}
            </div>
          `;

      let extrasHtml = '';
      if (block.level_4) {
        extrasHtml += `
            <div class="level4-narrative-container" style="display: none;">
              <div id="para-l4-${index + 1}" class="narrative-chunk" style="display: flex; flex-direction: column; margin-bottom: 15px; padding: 16px 18px; background: ${bg}; border-radius: 8px; border: 1px solid #e2e8f0; border-left: 4px solid #10b981; transition: all 0.3s ease; box-shadow: 0 2px 5px rgba(0,0,0,0.04);">
                <div class="narrative-chunk-header" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 10px;">
                  <div class="narrative-chunk-meta" style="flex: 1 1 auto; min-width: 0; display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <span class="stage-decimal-pill" style="background:#ecfdf5; color:#047857; border: 1px solid #a7f3d0; font-family: 'Inter', sans-serif; font-size: 0.74rem; font-weight: 900; padding: 2px 8px; border-radius: 4px; letter-spacing: 0.3px;">${decimalRef}</span>
                    <h4 class="narrative-heading" style="margin: 0; color: #065f46; font-size: 1.05rem; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-bookmark" style="color: #10b981; font-size: 0.88rem;"></i><span>${cleanHeadingTitle}</span></h4>
                    <span style="font-family: 'Inter', sans-serif; font-size: 0.68rem; font-weight: 800; background: #d1fae5; color: #047857; padding: 2px 6px; border-radius: 3px; text-transform: uppercase;">Extension Tier</span>
                  </div>
                  <div class="narrative-chunk-audio" style="flex-shrink: 0; margin-left: 6px; margin-top: 1px;">
                    ${renderAudioPlaybackBar('Read Aloud Paragraph (Level 4)')}
                  </div>
                </div>
                <div class="narrative-text" style="width: 100%; line-height: 1.65; font-size: 1.15rem; color:#1e293b;">${l4StyledContent}</div>
              </div>
            </div>
          `;
      }

      if (block.hinge_question) {
        const hingeId = `hinge-${index}`;
        const hingeQuestionText = block.hinge_question.text || block.hinge_question.question;
        const correctIndex =
          block.hinge_question.correct_index !== undefined
            ? block.hinge_question.correct_index
            : block.hinge_question.answer;
        extrasHtml += `
            <div class="hinge-question-container no-print" style="margin-left: 40px; margin-bottom: 25px; margin-top: -5px;">
              <button class="btn btn-secondary" id="btn-${hingeId}" data-action="reveal-hinge" data-target="${hingeId}" style="background: #0ea5e9; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer; transition: background 0.2s;"><i class="fa-solid fa-person-circle-question" style="margin-right: 6px;"></i> Reveal Discussion Prompt</button>
              <div id="${hingeId}" style="display: none; background: #f0f9ff; border: 2px solid #38bdf8; padding: 15px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                <div style="color: #0284c7; font-weight: bold; font-size: 0.9rem; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;"><i class="fa-solid fa-circle-question"></i> Interactive Discussion Question</div>
                <div style="color: #0f172a; font-size: 1.1rem; font-weight: bold; margin-bottom: 15px;">"${hingeQuestionText}"</div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  ${block.hinge_question.options
            .map(
              (opt, i) => `
                    <button data-action="hinge-mcq-select" data-correct="${correctIndex}" data-index="${i}" style="text-align: left; background: white; border: 1px solid #bae6fd; padding: 12px 15px; border-radius: 6px; cursor: pointer; transition: all 0.2s; font-size: 1rem; color: #334155;">
                      <strong>${String.fromCharCode(65 + i)}:</strong> ${opt}
                    </button>
                  `,
            )
            .join('')}
                </div>
                <div style="display: none; margin-top: 15px; padding: 12px; background: #dcfce7; border-left: 4px solid #22c55e; color: #166534; font-size: 1rem; border-radius: 0 6px 6px 0;">
                  <strong>Explanation:</strong> ${block.hinge_question.explanation}
                </div>
              </div>
            </div>
          `;
      }

      if (block.tasks && block.tasks.length > 0) {
        extrasHtml += `<div class="embedded-tasks-container" style="margin-left: 40px; margin-bottom: 25px; margin-top: -5px; padding: 15px; background: #fffbeb; border: 2px dashed #fcd34d; border-radius: 6px;">`;
        block.tasks.forEach((task, tIdx) => {
          if (task.type === 'source_utility' || task.taskType === 'source_utility') {
            extrasHtml += renderSourceUtilityTaskHTML(task, index, tIdx, unitId);
            return;
          }
          if (
            task.type === 'historical_interpretations' ||
            task.taskType === 'historical_interpretations'
          ) {
            extrasHtml += renderHistoricalInterpretationsTaskHTML(task, index, tIdx, unitId);
            return;
          }
          if (task.type === 'convict_game') {
            const gameId = `convict-game-emb-${index}-${tIdx}`;
            extrasHtml += `<div id="${gameId}" style="margin-bottom: 20px;"></div>`;
            window.postRenderHooks.push(() => {
              import('../../convict_game.js').then((mod) => {
                mod.initConvictGame(document.getElementById(gameId), task);
              });
            });
            return;
          }
          if (task.type === 'physician_game') {
            const gameId = `physician-game-emb-${index}-${tIdx}`;
            extrasHtml += `<div id="${gameId}" style="margin-bottom: 20px;"></div>`;
            window.postRenderHooks.push(() => {
              import('../../physician_game.js').then((mod) => {
                mod.initPhysicianGame(document.getElementById(gameId), task);
              });
            });
            return;
          }
          if (task.type === 'drag_drop_timeline') {
            const timelineId = `dd-timeline-emb-${index}-${tIdx}`;
            extrasHtml += `<div id="${timelineId}" style="margin-bottom: 20px;"></div>`;
            window.postRenderHooks.push(() => {
              import('../../drag_drop_timeline.js').then((mod) => {
                mod.initDragDropTimeline(document.getElementById(timelineId), task);
              });
            });
            return;
          }
          if (task.type === 'interactive_map') {
            const mapId = `interactive-map-emb-${index}-${tIdx}`;
            extrasHtml += `<div id="${mapId}" style="margin-bottom: 20px;"></div>`;
            window.postRenderHooks.push(() => {
              import('../../interactive_map.js').then((mod) => {
                mod.initInteractiveMap(document.getElementById(mapId), task);
              });
            });
            return;
          }
          if (task.type === 'spectrum_mapper') {
            const spectrumId = `spectrum-emb-${index}-${tIdx}`;
            extrasHtml += `<div id="${spectrumId}" style="margin-bottom: 20px;"></div>`;
            window.postRenderHooks.push(() => {
              import('../../spectrum_mapper.js').then((mod) => {
                mod.initSpectrumMapper(document.getElementById(spectrumId), task);
              });
            });
            return;
          }
          if (task.type === 'multiple_choice') {
            const mcPrefix = task.qNum ? `Q${task.qNum}. ` : '';
            extrasHtml += `<div style="margin-bottom: 20px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
                 <h4 style="margin-top:0; color:#0f172a;"><i class="fa-solid fa-list-check"></i> ${mcPrefix}${task.text || task.question || ''}</h4>
                 ${task.questions
                .map(
                  (q, qIdx) => `
                   <div style="margin-top: 15px;">
                     <strong>${q.q}</strong>
                     <div style="margin-top: 8px; display: flex; flex-direction: column; gap: 6px;">
                       ${q.options
                      .map(
                        (opt, oIdx) => `
                         <label style="cursor:pointer; display:flex; align-items:center; gap:8px;">
                           <input type="radio" name="mc-${index}-${tIdx}-${qIdx}" value="${oIdx}">
                           <span>${opt}</span>
                         </label>
                       `,
                      )
                      .join('')}
                     </div>
                   </div>
                 `,
                )
                .join('')}
               </div>`;
            return;
          }
          if (task.type === 'sorting') {
            extrasHtml += `<div style="margin-bottom: 20px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
                 <h4 style="margin-top:0; color:#0f172a;"><i class="fa-solid fa-arrow-down-1-9"></i> ${task.text || task.question || ''}</h4>
                 <div style="display:flex; flex-direction:column; gap:10px; margin-top:10px;">
                   ${task.events
                .map(
                  (ev, eIdx) => `
                     <div style="display:flex; align-items:center; gap:10px;">
                       <input type="number" min="1" max="${task.events.length}" style="width:50px; padding:5px; border:1px solid #ccc; border-radius:4px;">
                       <span>${ev}</span>
                     </div>
                   `,
                )
                .join('')}
                 </div>
               </div>`;
            return;
          }
          if (task.type === 'cloze') {
            let renderedCloze = task.cloze_text.replace(
              /\[([^\]]+)\]/g,
              '<input type="text" placeholder="..." style="border:none; border-bottom:2px solid #3b82f6; background:transparent; width:100px; text-align:center; margin:0 5px;" />',
            );
            extrasHtml += `<div style="margin-bottom: 20px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
                 <h4 style="margin-top:0; color:#0f172a;"><i class="fa-solid fa-pen-clip"></i> ${task.text || task.question || ''}</h4>
                 <div style="margin-bottom: 15px; padding:10px; background:#e0f2fe; border-radius:6px; font-weight:bold; color:#0369a1;">Word Bank: ${task.words.join(' | ')}</div>
                 <p style="line-height:1.8; font-size:1.05rem;">${renderedCloze}</p>
               </div>`;
            return;
          }
          if (task.type === 'matching') {
            extrasHtml += `<div style="margin-bottom: 20px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
                 <h4 style="margin-top:0; color:#0f172a;"><i class="fa-solid fa-link"></i> ${task.text}</h4>
                 <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-top:15px;">
                   <div style="display:flex; flex-direction:column; gap:10px;">
                     ${task.pairs.map((p) => `<div style="padding:10px; background:white; border:1px solid #cbd5e1; border-radius:6px; font-weight:bold;">${p.left}</div>`).join('')}
                   </div>
                   <div style="display:flex; flex-direction:column; gap:10px;">
                     ${[...task.pairs]
                .sort(() => Math.random() - 0.5)
                .map(
                  (p) =>
                    `<div style="padding:10px; background:white; border:1px solid #cbd5e1; border-radius:6px;">${p.right}</div>`,
                )
                .join('')}
                   </div></div></div>`;
            return;
          }
          if (task.type === 'table_planner') {
            extrasHtml += `<div style="margin-bottom: 20px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; overflow-x:auto;">
                  <h4 style="margin-top:0; color:#0f172a;"><i class="fa-solid fa-table"></i> ${task.text || task.question || 'Planner'}</h4>
                 <table style="width:100%; border-collapse:collapse; margin-top:10px; background:white;">
                   <thead><tr>${task.columns.map((c) => `<th style="border:1px solid #cbd5e1; padding:10px; background:#e2e8f0; color:#1e293b; text-align:left;">${c}</th>`).join('')}</tr></thead>
                   <tbody>
                     ${Array.from({ length: task.rows })
                .map(
                  () =>
                    `<tr>${task.columns.map(() => `<td style="border:1px solid #cbd5e1; padding:14px; height: 42px; color:#94a3b8; font-size:0.82rem; font-style:italic;">[Complete in workbook]</td>`).join('')}</tr>`,
                )
                .join('')}
                   </tbody>
                 </table>
               </div>`;
            return;
          }
          if (task.type === 'think_pair_share') {
            return;
          }
          if (task.type === 'drawing') {
            const drawPrefix = task.qNum ? `Q${task.qNum}. ` : '';
            extrasHtml += `<div style="margin-bottom: 20px; background: #fffbeb; padding: 15px; border-radius: 8px; border: 2px dashed #f59e0b; text-align:center;">
                 <h4 style="margin-top:0; color:#b45309;"><i class="fa-solid fa-palette"></i> ${drawPrefix}Drawing Task</h4>
                 <p style="font-weight:bold; color:#0f172a; font-size:1.05rem;">${task.text || task.question}</p>
                 <div style="margin:20px auto; width:80%; height:200px; background:white; border:1px solid #d1d5db; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#9ca3af; font-style:italic;">
                   [Draw your response in your workbook]
                 </div>
               </div>`;
            return;
          }
          if (task.type === 'visual_annotation' || task.type === 'diagram_annotation') {
            const rawImg = task.image || task.src || (block && block.image ? block.image : null);
            const imgSrc = rawImg ? getAssetUrl(rawImg) : '';
            extrasHtml += `
              <div class="task-box visual-annotation-interactive" style="margin-bottom: 25px; background: #ffffff; padding: 20px; border-radius: 10px; border: 2px solid #0f172a; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #0f172a; font-size: 1.15rem;"><i class="fa-solid fa-microscope" style="color: #0284c7; margin-right: 8px;"></i> ${task.text || task.question || 'Visual Blueprint & Archival Anatomy'}</h4>
                  <span style="background: #0f172a; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Visual Anatomy</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #475569; font-style: italic; margin-top: 0; margin-bottom: 15px;">${task.instruction}</p>` : ''}
                ${imgSrc
                ? `
                  <div style="text-align: center; margin-bottom: 20px; background: #0f172a; border-radius: 8px; padding: 10px; position: relative;">
                    <img src="${imgSrc}" alt="Historical Diagram" loading="lazy" decoding="async" style="max-height: 380px; max-width: 100%; object-fit: contain; border-radius: 4px; cursor: zoom-in;" data-action="open-modal" data-src="${imgSrc}" title="Click to zoom">
                    ${task.caption ? `<div style="color: #94a3b8; font-size: 0.85rem; font-style: italic; margin-top: 8px;">${task.caption}</div>` : ''}
                  </div>
                `
                : ''
              }
                ${task.annotations && task.annotations.length > 0
                ? `
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
                    ${task.annotations
                  .map((ann, aIdx) => {
                    const num = ann.num || aIdx + 1;
                    return `
                        <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 14px;">
                          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                            <span style="background: #0f172a; color: #ffffff; font-weight: 800; font-size: 0.85rem; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${num}</span>
                            <strong style="color: #1e293b; font-size: 0.95rem;">${ann.label || ann.target || 'Feature ' + num}</strong>
                          </div>
                          <p style="font-size: 0.88rem; color: #475569; margin: 0; line-height: 1.4;">${ann.prompt || ann.question || 'Identify and explain significance:'}</p>
                          ${ann.starter ? `<div style="font-size: 0.82rem; color: #0369a1; font-style: italic; margin-top: 6px;">Starter: &ldquo;${ann.starter}&rdquo;</div>` : ''}
                          ${ann.model
                        ? `
                            <details style="margin-top: 8px;">
                              <summary style="cursor: pointer; color: #b45309; font-weight: 600; font-size: 0.82rem;"><i class="fa-solid fa-eye"></i> View Expert Historical Note</summary>
                              <div style="margin-top: 6px; padding: 8px 10px; background: #fef3c7; border-left: 3px solid #b45309; border-radius: 4px; font-size: 0.85rem; color: #78350f;">${ann.model}</div>
                            </details>
                          `
                        : ''
                      }
                        </div>
                      `;
                  })
                  .join('')}
                  </div>
                `
                : ''
              }
              </div>
            `;
            return;
          }
          if (task.type === 'causal_domino') {
            extrasHtml += `
              <div class="task-box causal-domino-interactive" style="margin-bottom: 25px; background: #f0f9ff; padding: 20px; border-radius: 10px; border: 2px solid #0284c7; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #bae6fd; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #0369a1; font-size: 1.15rem;"><i class="fa-solid fa-cubes-stacked" style="color: #0284c7; margin-right: 8px;"></i> ${task.text || task.question || 'Causal Domino Chain'}</h4>
                  <span style="background: #0284c7; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Causal Chain</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #075985; font-style: italic; margin-top: 0; margin-bottom: 15px;">${task.instruction}</p>` : ''}
                ${task.steps && task.steps.length > 0
                ? `
                  <div style="display: flex; flex-direction: column; gap: 12px;">
                    ${task.steps
                  .map(
                    (step, sIdx) => `
                      <div style="background: #ffffff; border: 1.5px solid ${step.blank ? '#0284c7' : '#cbd5e1'}; border-left: 5px solid ${sIdx === 0 ? '#0284c7' : sIdx === task.steps.length - 1 ? '#0369a1' : '#0ea5e9'}; border-radius: 8px; padding: 14px; display: flex; align-items: flex-start; gap: 14px;">
                        <div style="background: #e0f2fe; color: #0369a1; font-weight: 800; font-size: 0.9rem; padding: 4px 10px; border-radius: 6px; white-space: nowrap;">
                          ${step.stage || 'Step ' + (sIdx + 1)}
                        </div>
                        <div style="flex: 1;">
                          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                            <strong style="color: #0f172a; font-size: 1rem;">${step.title || ''}</strong>
                            ${step.year ? `<span style="font-size: 0.85rem; color: #64748b; font-weight: 600;">${step.year}</span>` : ''}
                          </div>
                          ${step.desc ? `<p style="margin: 0 0 8px 0; font-size: 0.92rem; color: #475569; line-height: 1.4;">${step.desc}</p>` : ''}
                          ${step.blank
                        ? `
                            <div style="padding: 8px 10px; border: 1.5px dashed #0284c7; border-radius: 6px; font-size: 0.88rem; color: #0369a1; font-style: italic; background: #f8fafc;">${step.prompt || 'Explain the causal link connecting this step in your workbook.'}</div>
                          `
                        : ''
                      }
                        </div>
                      </div>
                    `,
                  )
                  .join('')}
                  </div>
                `
                : ''
              }
              </div>
            `;
            return;
          }
          if (task.type === 'word_scalpel' || task.type === 'forensic_autopsy') {
            extrasHtml += `
              <div class="task-box word-scalpel-interactive" style="margin-bottom: 25px; background: #fffbeb; padding: 20px; border-radius: 10px; border: 2px solid #d97706; box-shadow: 0 4px 12px rgba(217, 119, 6, 0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #fed7aa; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #92400e; font-size: 1.15rem;"><i class="fa-solid fa-scissors" style="color: #d97706; margin-right: 8px;"></i> ${task.text || task.question || 'Forensic Scalpel: Micro-Quotation Extraction'}</h4>
                  <span style="background: #d97706; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Forensic Scalpel</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #78350f; font-style: italic; margin-top: 0; margin-bottom: 12px;">${task.instruction}</p>` : ''}
                ${task.source_excerpt
                ? `
                  <div style="font-family: Georgia, serif; font-size: 1rem; color: #1e293b; font-style: italic; background: #ffffff; border-left: 4px solid #d97706; padding: 12px 16px; margin-bottom: 15px; border-radius: 0 6px 6px 0; line-height: 1.6;">
                    &ldquo;${task.source_excerpt}&rdquo;
                  </div>
                `
                : ''
              }
                <div style="background: #ffffff; border: 2px dashed #b45309; border-radius: 8px; padding: 14px; margin-bottom: 14px;">
                  <div style="font-size: 0.88rem; font-weight: 700; color: #92400e; margin-bottom: 6px;">Extract the Exact 3–6 Word "Smoking Gun" Quote:</div>
                  <input type="text" style="width: 100%; box-sizing: border-box; padding: 10px 14px; font-family: Georgia, serif; font-size: 1.05rem; border: 1px solid #fed7aa; border-radius: 6px; color: #1e293b;" placeholder='e.g. "[ . . . 3 to 6 words . . . ]"'>
                </div>
                ${task.justification_prompt
                ? `
                  <div style="margin-bottom: 10px; font-size: 0.9rem; font-weight: 700; color: #78350f;">
                    Why is this phrase decisive? ${task.justification_prompt}
                  </div>
                `
                : ''
              }
                ${task.model_quote
                ? `
                  <details style="margin-top: 10px;">
                    <summary style="cursor: pointer; color: #b45309; font-weight: 600; font-size: 0.85rem;"><i class="fa-solid fa-eye"></i> Reveal Historian's Scalpel Selection</summary>
                    <div style="margin-top: 6px; padding: 10px 14px; background: #fef3c7; border-left: 3px solid #b45309; border-radius: 4px; font-size: 0.92rem; color: #78350f;">
                      <strong>Smoking Gun:</strong> <em>&ldquo;${task.model_quote}&rdquo;</em><br>
                      ${task.model_answer ? `<span style="font-size: 0.88rem; display: block; margin-top: 4px;">${task.model_answer}</span>` : ''}
                    </div>
                  </details>
                `
                : ''
              }
              </div>
            `;
            return;
          }
          if (task.type === 'ledger_audit' || task.type === 'balance_sheet') {
            const col1 = task.col1 || { title: 'Column A' };
            const col2 = task.col2 || { title: 'Column B' };
            const rowCount = task.rows || 3;
            extrasHtml += `
              <div class="task-box ledger-audit-interactive" style="margin-bottom: 25px; background: #f8fafc; padding: 20px; border-radius: 10px; border: 2px solid #475569; box-shadow: 0 4px 12px rgba(71, 85, 105, 0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #cbd5e1; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #1e293b; font-size: 1.15rem;"><i class="fa-solid fa-scale-balanced" style="color: #475569; margin-right: 8px;"></i> ${task.text || task.question || 'Forensic Ledger'}</h4>
                  <span style="background: #475569; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Forensic Ledger</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #475569; font-style: italic; margin-top: 0; margin-bottom: 15px;">${task.instruction}</p>` : ''}
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                  <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px;">
                    <h5 style="margin: 0 0 10px 0; color: #0f172a; font-size: 1rem; border-bottom: 2px solid #cbd5e1; padding-bottom: 6px;">${col1.title}</h5>
                    ${Array.from({ length: rowCount })
                .map(
                  (_, r) => `
                      <input type="text" style="width: 100%; box-sizing: border-box; margin-bottom: 8px; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px; font-size: 0.88rem;" placeholder="${col1.hints && col1.hints[r] ? col1.hints[r] : 'Evidence point ' + (r + 1)}">
                    `,
                )
                .join('')}
                  </div>
                  <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px;">
                    <h5 style="margin: 0 0 10px 0; color: #0f172a; font-size: 1rem; border-bottom: 2px solid #cbd5e1; padding-bottom: 6px;">${col2.title}</h5>
                    ${Array.from({ length: rowCount })
                .map(
                  (_, r) => `
                      <input type="text" style="width: 100%; box-sizing: border-box; margin-bottom: 8px; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px; font-size: 0.88rem;" placeholder="${col2.hints && col2.hints[r] ? col2.hints[r] : 'Evidence point ' + (r + 1)}">
                    `,
                )
                .join('')}
                  </div>
                </div>
              </div>
            `;
            return;
          }
          if (task.type === 'two_sided_argument') {
            const qNumPrefix = task.qNum ? `Q${task.qNum}. ` : '';
            const adv = task.advancement || {};
            const lim = task.limitations || {};
            const advTitle = adv.title || 'Advancement & Progress (Change)';
            const limTitle = lim.title || 'Critical Limitations & Stagnation (Continuity)';
            const advPoints = adv.points || [];
            const limPoints = lim.points || [];
            const advStarter = adv.starter || adv.sentence_starter || '';
            const limStarter = lim.starter || lim.sentence_starter || '';
            const synthesisPrompt =
              task.synthesis_prompt ||
              (isKs3
                ? 'Write a balanced analytical paragraph evaluating both sides.'
                : isKs2
                  ? 'Write your historian explanation evaluating both sides.'
                  : 'Write a balanced GCSE exam paragraph evaluating both sides.');
            const connectives = task.synthesis_connectives || [
              'Although...',
              'However, in practical terms...',
              'Consequently...',
              'Overall...',
            ];
            const modelAnswer =
              task.model_answer || task.model || task.exemplar || task.wagoll || task.answer || '';

            extrasHtml += `
              <div class="task-box two-sided-argument-interactive" style="margin-bottom: 25px; background: #ffffff; padding: 20px; border-radius: 10px; border: 2px solid #0f766e; box-shadow: 0 4px 12px rgba(15, 118, 110, 0.08);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #ccfbf1; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #0f766e; font-size: 1.15rem;"><i class="fa-solid fa-scale-balanced" style="margin-right: 8px;"></i> ${qNumPrefix}${task.topic || task.text || 'Two-Sided Argument Analysis'}</h4>
                  <span style="background: #0f766e; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 6px;"><i class="fa-solid fa-bullseye" style="color: #5eead4;"></i> ${isKs3 ? 'Target: Key Stage 3 Evaluative Essay' : isKs2 ? 'Target: Key Stage 2 Historian Enquiry' : 'Target: Paper 1 Q5/Q6 Evaluative Essay [16+4 Marks]'}</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #475569; font-style: italic; margin-top: 0; margin-bottom: 15px;">${task.instruction}</p>` : ''}
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 16px;">
                  <!-- Side 1: Advancement / Progress -->
                  <div style="background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; padding: 14px;">
                    <h5 style="margin: 0 0 10px 0; color: #166534; font-size: 1rem; border-bottom: 2px solid #86efac; padding-bottom: 6px; display: flex; align-items: center; gap: 6px;">
                      <i class="fa-solid fa-arrow-trend-up"></i> ${advTitle}
                    </h5>
                    <ul style="margin: 0 0 12px 0; padding-left: 18px; color: #1e293b; font-size: 0.9rem; line-height: 1.45;">
                      ${advPoints.map((pt) => `<li style="margin-bottom: 6px;">${pt}</li>`).join('')}
                    </ul>
                    ${advStarter ? `<div style="padding: 8px 10px; background: #ffffff; border-left: 3px solid #22c55e; border-radius: 4px; font-size: 0.85rem; color: #15803d; font-style: italic;"><strong>Evidence Stem:</strong> &ldquo;${advStarter}&rdquo;</div>` : ''}
                  </div>

                  <!-- Side 2: Limitations / Continuity -->
                  <div style="background: #fff1f2; border: 1.5px solid #fecdd3; border-radius: 8px; padding: 14px;">
                    <h5 style="margin: 0 0 10px 0; color: #9f1239; font-size: 1rem; border-bottom: 2px solid #fecdd3; padding-bottom: 6px; display: flex; align-items: center; gap: 6px;">
                      <i class="fa-solid fa-hand"></i> ${limTitle}
                    </h5>
                    <ul style="margin: 0 0 12px 0; padding-left: 18px; color: #1e293b; font-size: 0.9rem; line-height: 1.45;">
                      ${limPoints.map((pt) => `<li style="margin-bottom: 6px;">${pt}</li>`).join('')}
                    </ul>
                    ${limStarter ? `<div style="padding: 8px 10px; background: #ffffff; border-left: 3px solid #f43f5e; border-radius: 4px; font-size: 0.85rem; color: #be123c; font-style: italic;"><strong>Counter-Stem:</strong> &ldquo;${limStarter}&rdquo;</div>` : ''}
                  </div>
                </div>

                <!-- Synthesis: Paragraph Builder -->
                <div style="background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 8px; padding: 14px;">
                  <h5 style="margin: 0 0 8px 0; color: #92400e; font-size: 1rem; display: flex; align-items: center; gap: 6px;">
                    <i class="fa-solid fa-pen-nib"></i> ${isKs3 ? 'Paragraph Builder: Evaluative Synthesis' : isKs2 ? 'Historian Paragraph Builder' : 'GCSE Paragraph Builder: Evaluative Synthesis'}
                  </h5>
                  <p style="font-size: 0.92rem; color: #78350f; font-weight: 600; margin: 0 0 10px 0;">${synthesisPrompt}</p>
                  
                  <details class="support-connectives-drawer no-print" style="margin-bottom: 10px; background: #ffffff; border: 1px solid #fde68a; border-radius: 6px; padding: 6px 12px;" closed>
                    <summary style="cursor: pointer; font-size: 0.8rem; font-weight: 700; color: #92400e; display: flex; align-items: center; justify-content: space-between; user-select: none;">
                      <span><i class="fa-solid fa-lightbulb"></i> Analytical Connectives (Click to Expand)</span>
                      <span style="font-size: 0.72rem; color: #b45309;"><i class="fa-solid fa-chevron-down"></i> Expand</span>
                    </summary>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
                      ${connectives.map((c) => `<span class="wb-interactive-chip" data-action="toggle-wb-chip" role="button" tabindex="0" style="background: #fffbeb; border: 1px solid #fde68a; color: #b45309; padding: 3px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${c}</span>`).join('')}
                    </div>
                  </details>

                  ${modelAnswer
                ? `
                    <details class="model-paragraph-reveal" style="margin-top: 12px; border: 1px dashed #d97706; border-radius: 6px; padding: 8px 12px; background: #fffbeb;">
                      <summary style="cursor: pointer; color: #b45309; font-weight: 700; font-size: 0.88rem; outline: none; display: flex; align-items: center; gap: 6px;"><i class="fa-solid fa-eye"></i> ${isKs2 ? '[ Show Model Historian Answer ]' : isKs3 ? '[ Show Model Analytical Response ]' : '[ Show Examiner-Grade Model Paragraph ]'}</summary>
                      <div class="scaffold-box model-box" style="margin-top: 10px; padding: 12px 15px; background: #ffffff; border-left: 3px solid #f59e0b; border-radius: 4px; font-size: 0.92rem; color: #78350f; line-height: 1.6; border: 1px solid #fde68a;">
                        ${modelAnswer}
                      </div>
                    </details>
                  `
                : ''
              }
                </div>
              </div>
            `;
            return;
          }
          if (task.type === 'historiographical_spectrum' || task.type === 'spectrum') {
            const leftPole = task.pole_left || 'Interpretation A';
            const rightPole = task.pole_right || 'Interpretation B';
            const specId = `spec-slider-${index}-${tIdx}`;
            extrasHtml += `
              <div class="task-box spectrum-interactive" style="margin-bottom: 25px; background: #faf5ff; padding: 20px; border-radius: 10px; border: 2px solid #7c3aed; box-shadow: 0 4px 12px rgba(124, 58, 237, 0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #ddd6fe; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #5b21b6; font-size: 1.15rem;"><i class="fa-solid fa-arrows-left-right" style="color: #7c3aed; margin-right: 8px;"></i> ${task.text || task.question || 'Historiographical Spectrum'}</h4>
                  <span style="background: #7c3aed; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Interpretation Spectrum</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #6b21a8; font-style: italic; margin-top: 0; margin-bottom: 15px;">${task.instruction}</p>` : ''}
                <div style="background: #ffffff; border: 1px solid #ddd6fe; border-radius: 8px; padding: 18px; margin-bottom: 15px;">
                  <div style="display: flex; justify-content: space-between; font-size: 0.95rem; font-weight: 700; color: #4c1d95; margin-bottom: 12px;">
                    <span style="max-width: 45%;">${leftPole}</span>
                    <span style="max-width: 45%; text-align: right;">${rightPole}</span>
                  </div>
                  <input type="range" min="0" max="100" value="50" id="${specId}" style="width: 100%; cursor: pointer;" oninput="document.getElementById('${specId}-val').innerText = this.value + '%';">
                  <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: #6b7280; margin-top: 6px;">
                    <span>0%</span><span>25%</span><span id="${specId}-val" style="font-weight: bold; color: #7c3aed;">50%</span><span>75%</span><span>100%</span>
                  </div>
                </div>
                <div style="margin-bottom: 6px; font-size: 0.9rem; font-weight: 700; color: #5b21b6;">
                  Justify your placement along this spectrum${task.starter ? `: <span style="font-weight:500;font-style:italic;">&ldquo;${task.starter}&rdquo;</span>` : '.'}
                </div>
              </div>
            `;
            return;
          }
          if (task.type === 'crucible_fork') {
            extrasHtml += `
              <div class="task-box crucible-fork-interactive" style="margin-bottom: 25px; background: #fff7ed; padding: 20px; border-radius: 10px; border: 2px solid #ea580c; box-shadow: 0 4px 12px rgba(234, 88, 12, 0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #fed7aa; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #9a3412; font-size: 1.15rem;"><i class="fa-solid fa-code-branch" style="color: #ea580c; margin-right: 8px;"></i> ${task.text || task.question || 'The Crucible Fork: Decision Dilemma'}</h4>
                  <span style="background: #ea580c; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Decision Dilemma</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #c2410c; font-style: italic; margin-top: 0; margin-bottom: 15px;">${task.instruction}</p>` : ''}
                ${task.options && task.options.length > 0
                ? `
                  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 15px;">
                    ${task.options
                  .map(
                    (opt, oIdx) => `
                      <label style="background: #ffffff; border: 1.5px solid #fed7aa; border-radius: 8px; padding: 12px; display: flex; align-items: flex-start; gap: 10px; cursor: pointer; transition: all 0.2s ease;">
                        <input type="radio" name="fork-${index}-${tIdx}" value="${oIdx}" style="margin-top: 3px;">
                        <div>
                          <strong style="color: #9a3412; font-size: 0.95rem;">Option ${String.fromCharCode(65 + oIdx)}: ${opt.title}</strong>
                          <p style="margin: 4px 0 0 0; font-size: 0.88rem; color: #475569; line-height: 1.4;">${opt.desc}</p>
                        </div>
                      </label>
                    `,
                  )
                  .join('')}
                  </div>
                `
                : ''
              }
                ${task.risk_prompt
                ? `
                  <div style="margin-bottom: 10px; font-size: 0.9rem; font-weight: 700; color: #9a3412;">
                    Calculated Risk: ${task.risk_prompt}
                  </div>
                `
                : ''
              }
                ${task.historical_outcome
                ? `
                  <details style="margin-top: 10px;">
                    <summary style="cursor: pointer; color: #ea580c; font-weight: 600; font-size: 0.85rem;"><i class="fa-solid fa-clock-rotate-left"></i> Reveal Historical Reality</summary>
                    <div style="margin-top: 6px; padding: 10px 14px; background: #ffedd5; border-left: 3px solid #ea580c; border-radius: 4px; font-size: 0.92rem; color: #9a3412;">
                      <strong>What Actually Happened:</strong> ${task.historical_outcome}
                    </div>
                  </details>
                `
                : ''
              }
              </div>
            `;
            return;
          }
          if (
            task.type === 'significance_diamond' ||
            task.type === 'priority_matrix' ||
            task.type === 'factor_hierarchy'
          ) {
            extrasHtml += `
              <div class="task-box significance-diamond-interactive" style="margin-bottom: 25px; background: #ecfdf5; padding: 20px; border-radius: 10px; border: 2px solid #059669; box-shadow: 0 4px 12px rgba(5, 150, 105, 0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid #a7f3d0; padding-bottom: 10px;">
                  <h4 style="margin: 0; color: #065f46; font-size: 1.15rem;"><i class="fa-solid fa-gem" style="color: #059669; margin-right: 8px;"></i> ${task.text || task.question || 'The Significance Diamond: Prioritising Catalysts'}</h4>
                  <span style="background: #059669; color: #ffffff; font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Priority Diamond</span>
                </div>
                ${task.instruction ? `<p style="font-size: 0.95rem; color: #047857; font-style: italic; margin-top: 0; margin-bottom: 15px;">${task.instruction}</p>` : ''}
                ${task.factors && task.factors.length > 0
                ? `
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                    <div style="background: #ffffff; border: 1.5px solid #a7f3d0; border-radius: 8px; padding: 12px;">
                      <strong style="color: #065f46; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 8px;">Historical Factors Bank:</strong>
                      <div style="display: flex; flex-direction: column; gap: 6px;">
                        ${task.factors
                  .map(
                    (f, fIdx) => `
                          <div style="background: #f0fdf4; border: 1px solid #6ee7b7; border-radius: 6px; padding: 8px 10px; display: flex; align-items: center; gap: 8px; font-size: 0.9rem; color: #065f46;">
                            <span style="background: #059669; color: #ffffff; font-weight: bold; font-size: 0.75rem; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">${String.fromCharCode(65 + fIdx)}</span>
                            <span>${typeof f === 'string' ? f : f.title || f.name}</span>
                          </div>
                        `,
                  )
                  .join('')}
                      </div>
                    </div>
                    <div style="background: #ffffff; border: 1.5px solid #a7f3d0; border-radius: 8px; padding: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
                      <div style="text-align: center; width: 100%;">
                        <div style="font-size: 0.72rem; font-weight: 700; color: #047857; text-transform: uppercase;">Top Catalyst (#1 Decisive)</div>
                        <div style="max-width: 180px; margin: 4px auto 0 auto; height: 32px; border: 2px solid #059669; background: #d1fae5; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #065f46; font-size: 0.88rem;">#1 (Slot Factor)</div>
                      </div>
                      <div style="display: flex; gap: 10px; width: 100%; justify-content: center;">
                        <div style="text-align: center; flex: 1;">
                          <div style="font-size: 0.7rem; color: #047857;">Contributing Factor</div>
                          <div style="height: 30px; border: 1.5px dashed #059669; background: #f0fdf4; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 0.82rem; color: #047857;">#2</div>
                        </div>
                        <div style="text-align: center; flex: 1;">
                          <div style="font-size: 0.7rem; color: #047857;">Contributing Factor</div>
                          <div style="height: 30px; border: 1.5px dashed #059669; background: #f0fdf4; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 0.82rem; color: #047857;">#3</div>
                        </div>
                      </div>
                      <div style="text-align: center; width: 100%;">
                        <div style="font-size: 0.7rem; color: #64748b;">Marginal / Secondary Factor</div>
                        <div style="max-width: 180px; margin: 4px auto 0 auto; height: 30px; border: 1.5px dashed #94a3b8; background: #f8fafc; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 0.82rem; color: #64748b;">#4</div>
                      </div>
                    </div>
                  </div>
                `
                : ''
              }
                <div style="margin-top: 8px; font-size: 0.9rem; font-weight: 700; color: #065f46;">
                  Evaluative Justification: ${task.justification_prompt || 'Explain why your #1 factor outweighs the others in your workbook.'}
                </div>
              </div>
            `;
            return;
          }
          if (task.type === 'extended_writing' && task.scaffolding) {
            const ansId = `ans-emb-${index}-${tIdx}`;
            const scaf = task.scaffolding || {};
            const structureStrip =
              scaf.structure_strip && scaf.structure_strip.length > 0
                ? scaf.structure_strip
                : task.hints && task.hints.length > 0
                  ? task.hints.map((h) => ({
                    col: h.label || (isLocalKs3 ? 'Analytical Step' : 'PEEL Step'),
                    prompt: h.prompt || h.text || h,
                  }))
                  : (scaf.matrix || []).map((m) => ({ col: m.col, prompt: m.text || m.prompt }));
            const starters = scaf.sentence_starters || [];
            const rawConnectives = scaf.connective_bank || scaf.causal_connectives || [];
            const connectives = Array.isArray(rawConnectives)
              ? rawConnectives
              : typeof rawConnectives === 'string'
                ? rawConnectives
                  .split('•')
                  .map((s) => s.trim())
                  .filter(Boolean)
                : [];
            const words = scaf.word_bank || [];
            const criteria = scaf.evaluative_criteria || [];
            const isLocalKs2 = checkIsKs2(unitId, activeUnit);
            const isLocalKs3 = checkIsKs3(unitId, activeUnit);
            const badgeText = isLocalKs2
              ? 'Key Stage 2 Historian Challenge'
              : isLocalKs3
                ? 'KS3 Analytical Masterclass'
                : 'GCSE Analytical Masterclass';
            const vocabBadgeText = isLocalKs2
              ? 'Historian Word Bank'
              : isLocalKs3
                ? 'Core Disciplinary Vocabulary'
                : 'GCSE Key Vocabulary Bank';
            const questionTitle =
              task.title ||
              task.question ||
              task.text ||
              (isKs2 ? 'Historian Writing Challenge' : 'Extended Analytical Writing');
            const actualPrompt = task.prompt || task.question || task.text || '';

            extrasHtml += `
              <div class="task-box extended-writing-box" style="margin-bottom: 25px; background: #ffffff; padding: 22px; border-radius: 10px; border: 2px solid #0284c7; box-shadow: 0 4px 14px rgba(2, 132, 199, 0.12);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 2px solid #e0f2fe; padding-bottom: 12px;">
                  <h4 style="margin: 0; color: #0369a1; font-size: 1.15rem; font-weight: 800; display: flex; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-feather-pointed" style="color: #0284c7;"></i>
                    <span>${window.formatBold ? window.formatBold(questionTitle) : questionTitle}</span>
                  </h4>
                  <span style="background: #0284c7; color: #ffffff; font-size: 0.72rem; font-weight: 800; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">${badgeText}</span>
                </div>

                ${actualPrompt
                ? `
                  <div class="extended-writing-prompt" style="font-size: 1.08rem; font-weight: 700; color: #0f172a; margin-bottom: 16px; line-height: 1.5; background: #f0f9ff; padding: 14px 18px; border-left: 4px solid #0284c7; border-radius: 6px;">
                    <span style="display: block; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px; color: #0284c7; margin-bottom: 4px; font-weight: 800;">Enquiry Question:</span>
                    <div>${window.formatBold ? window.formatBold(actualPrompt) : actualPrompt}</div>
                    ${task.stimulus && task.stimulus.length > 0
                  ? `
                      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; font-size: 0.85rem; color: #334155;">
                        <strong style="color: #0369a1; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px;">Stimulus:</strong>
                        ${task.stimulus.map((st) => `<span style="background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 4px; font-weight: 700; font-size: 0.82rem;">${st}</span>`).join('')}
                        <span style="font-style: italic; font-size: 0.78rem; color: #64748b;">(You must also use information of your own)</span>
                      </div>
                    `
                  : ''
                }
                  </div>
                `
                : ''
              }

                ${scaf.guidance ? `<p style="font-size: 0.95rem; color: #334155; margin-top: 0; margin-bottom: 16px; line-height: 1.5;">${scaf.guidance}</p>` : ''}

                ${isLocalKs3 && scaf.oracy_prompt
                ? (() => {
                  const rawOracy = String(scaf.oracy_prompt || '').trim();
                  const om = rawOracy.match(/^Partner\s+Talk\s*(?:\(([^)]+)\))?\s*[:—–-]\s*([\s\S]+)$/i);
                  const oLabel = om && om[1] ? `Partner Talk (${om[1].trim()}) — Rehearse Aloud:` : 'Partner Talk (Rehearse Aloud):';
                  const oBody = om ? om[2].trim() : rawOracy;
                  return `
                  <div class="ks3-oracy-rehearsal-bar" style="background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #15803d; border-radius: 6px; padding: 8px 12px; margin-bottom: 14px; font-size: 0.85rem; color: #14532d; line-height: 1.45; display: flex; align-items: flex-start; gap: 8px;">
                    <i class="fa-solid fa-comments" style="color: #15803d; margin-top: 2px; flex-shrink: 0;"></i>
                    <div><strong>${oLabel}</strong> ${window.formatBold ? window.formatBold(oBody) : oBody}</div>
                  </div>
                `;
                })()
                : ''
              }

                ${structureStrip.length > 0
                ? `
                  <div style="margin-bottom: 18px;">
                    <div style="font-size: 0.8rem; font-weight: 800; text-transform: uppercase; color: #0284c7; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                      <i class="fa-solid fa-layer-group"></i> Analytical Structure Strip
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px;">
                      ${structureStrip
                  .map((step, sIdx) => {
                    const isScholar =
                      step.col && (step.col.includes('Scholar') || step.col.includes('★'));
                    const borderCol = isScholar
                      ? '#8b5cf6'
                      : sIdx === 0
                        ? '#0284c7'
                        : sIdx === 1
                          ? '#059669'
                          : '#d97706';
                    const bgCol = isScholar ? '#fbf7ff' : '#f8fafc';
                    const badgeCol = isScholar ? '#7c3aed' : borderCol;
                    return `
                          <div style="background: ${bgCol}; border: 1.5px solid ${borderCol}; border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; justify-content: space-between;">
                            <div>
                              <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: ${badgeCol}; margin-bottom: 4px;">
                                ${step.col}
                              </div>
                              <div style="font-size: 0.84rem; color: #1e293b; line-height: 1.4; margin-bottom: 8px;">
                                ${step.prompt || step.text}
                              </div>
                            </div>
                            ${step.starter
                        ? `
                              <div style="font-size: 0.78rem; font-style: italic; color: #475569; border-left: 2px solid ${badgeCol}; padding-left: 6px; margin-top: 4px;">
                                "${step.starter}"
                              </div>
                            `
                        : ''
                      }
                          </div>
                        `;
                  })
                  .join('')}
                    </div>
                  </div>
                `
                : ''
              }

                ${criteria.length > 0
                ? `
                  <div style="margin-bottom: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 14px;">
                    <strong style="display: block; font-size: 0.78rem; text-transform: uppercase; color: #475569; letter-spacing: 0.5px; margin-bottom: 6px;">
                      <i class="fa-solid fa-scale-balanced" style="color: #0284c7; margin-right: 6px;"></i> Evaluative Criteria &amp; Evidence Checklist
                    </strong>
                    <ul style="margin: 0; padding-left: 18px; font-size: 0.85rem; color: #334155; line-height: 1.5;">
                      ${criteria.map((c) => `<li style="margin-bottom: 4px;">${window.formatBold ? window.formatBold(c) : c}</li>`).join('')}
                    </ul>
                  </div>
                `
                : ''
              }

                ${starters.length > 0 || connectives.length > 0 || words.length > 0
                ? `
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-bottom: 16px;">
                    ${words.length > 0
                  ? `
                      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px;">
                        <strong style="display: block; font-size: 0.75rem; text-transform: uppercase; color: #475569; letter-spacing: 0.5px; margin-bottom: 6px;">
                          ${vocabBadgeText}
                        </strong>
                        <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                          ${words.map((w) => renderSpeakableVocabChipHTML(w, lesson, { interactive: false })).join('')}
                        </div>
                      </div>
                    `
                  : ''
                }
                    ${connectives.length > 0
                  ? `
                      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 12px;">
                        <strong style="display: block; font-size: 0.75rem; text-transform: uppercase; color: #15803d; letter-spacing: 0.5px; margin-bottom: 6px;">
                          Causal Connectives Bank
                        </strong>
                        <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                          ${connectives.map((c) => `<span style="background: #dcfce7; color: #166534; font-size: 0.74rem; font-weight: 600; padding: 2px 7px; border-radius: 4px;">${c}</span>`).join('')}
                        </div>
                      </div>
                    `
                  : ''
                }
                  </div>
                `
                : ''
              }

                ${starters.length > 0
                ? `
                  <details style="margin-bottom: 14px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 8px 12px;">
                    <summary style="cursor: pointer; font-size: 0.84rem; font-weight: 700; color: #1d4ed8;"><i class="fa-solid fa-pen-fancy"></i> Expand Master Sentence Starters Bank (${starters.length} prompts)</summary>
                    <ul style="margin: 8px 0 0 0; padding-left: 20px; font-size: 0.85rem; color: #1e40af; line-height: 1.5;">
                      ${starters.map((s) => `<li style="margin-bottom: 4px;">${s}</li>`).join('')}
                    </ul>
                  </details>
                `
                : ''
              }

                <div>
                  <button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-reveal" data-action="toggle-element" data-target-id="${ansId}"><i class="fa-solid fa-eye"></i> Reveal Master Model Answer</button>
                  <div class="answer" id="${ansId}" style="display: none; margin-top: 12px; background: #fffbeb; padding: 14px 16px; border-left: 4px solid #b45309; border-radius: 4px; color: #451a03; line-height: 1.7; font-size: 0.95rem;">
                    <div style="font-weight: 800; font-size: 0.8rem; text-transform: uppercase; color: #92400e; margin-bottom: 6px; letter-spacing: 0.5px;">Master Model Answer:</div>
                    ${task.model_answer || task.model || task.answer || ''}
                  </div>
                </div>
              </div>
            `;
            return;
          }
          const qPrefix = task.qNum ? `Q${task.qNum}. ` : '';
          const taskPrompt = task.text || task.question || task.instructions || task.prompt || '';
          const cleanTaskText = taskPrompt.replace(/^Q\d+[\.\:]\s*/i, '');
          const taskTitle =
            task.title && task.title !== taskPrompt && !cleanTaskText.startsWith(task.title)
              ? task.title
              : '';
          const titleHtml = taskTitle
            ? `<div style="font-weight: 800; font-size: 0.92rem; color: #92400e; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">${window.formatBold(taskTitle)}</div>`
            : '';
          const ansId = `ans-emb-${index}-${tIdx}`;
          const starterText =
            task.starter ||
            task.sentence_starter ||
            (task.scaffolding && (task.scaffolding.starter || task.scaffolding.sentence_starter));
          const starterBtn = starterText
            ? `<button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-starter" data-action="toggle-element" data-target-id="starter-${ansId}"><i class="fa-solid fa-pen"></i> Starter</button>`
            : '';
          const starterDiv = starterText
            ? `<div class="starter-box" id="starter-${ansId}" style="display: none; margin-top: 8px; background: #f0f9ff; padding: 10px; border-left: 3px solid #0284c7; font-style: italic; color: #0c4a6e; transition: all 0.3s ease;">${starterText}</div>`
            : '';
          let flowchartHtml = '';
          if (task.flowchart) {
            const fc = task.flowchart;
            flowchartHtml = `
              <div class="dual-coding-flowchart" style="margin: 10px 0 16px 0; padding: 12px 14px; background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px;">
                <div style="font-weight: 800; font-size: 0.92rem; color: #0f172a; margin-bottom: 10px; display: flex; align-items: center; gap: 8px;">
                  <span>${fc.title}</span>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
                  ${fc.steps
                .map(
                  (s, sIdx) => `
                    <div style="background: white; border: 1px solid #cbd5e1; border-top: 3.5px solid ${sIdx === 0 ? '#0284c7' : sIdx === 1 ? '#d97706' : '#dc2626'}; border-radius: 6px; padding: 10px;">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                        <span style="font-weight: 800; font-size: 0.78rem; background: #f1f5f9; color: #334155; width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">${s.num}</span>
                        <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: ${sIdx === 0 ? '#0284c7' : sIdx === 1 ? '#d97706' : '#dc2626'}; background: #f8fafc; padding: 2px 6px; border-radius: 4px; border: 1px solid #e2e8f0;">${s.badge}</span>
                      </div>
                      <div style="font-weight: 700; font-size: 0.85rem; color: #0f172a; margin-bottom: 3px;">${s.title}</div>
                      <div style="font-size: 0.78rem; color: #475569; line-height: 1.35;">${s.desc}</div>
                    </div>
                  `,
                )
                .join('')}
                </div>
              </div>
            `;
          }
          extrasHtml += `
               <div style="margin-bottom: 14px;">
                 ${flowchartHtml}
                 ${titleHtml}
                 <div style="font-size: 1.05rem; line-height: 1.6; color: #1e293b; margin-bottom: 8px;">${window.formatBold(qPrefix + cleanTaskText)}</div>
                 <button class="btn btn-pedagogy btn-pedagogy-sm btn-pedagogy-reveal" data-action="toggle-element" data-target-id="${ansId}"><i class="fa-solid fa-eye"></i> Show</button>
                 ${starterBtn}
                 ${starterDiv}
                 <div class="answer" id="${ansId}" style="display: none; margin-top: 8px; background: white; padding: 10px; border-left: 3px solid #b45309; font-style: italic; color: #451a03; line-height: 1.6;">${window.formatBold(task.model || task.model_answer || task.answer || '')}</div>
               </div>
             `;
        });
        extrasHtml += `</div>`;

        if (block.flashcards && block.flashcards.length > 0) {
          extrasHtml += `<div style="margin-top: 20px; padding: 20px; background: rgba(59, 130, 246, 0.05); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 8px;"><div class="flashcard-deck">`;
          block.flashcards.forEach((fc) => {
            let t = fc.term || fc.word || fc.title || '';
            let d = fc.definition || fc.meaning || fc.desc || '';
            extrasHtml += `
                <div class="flashcard-wrapper" data-action="flip-card-wrapper">
                  <div class="flashcard-inner">
                    <div class="flashcard-face flashcard-front">
                      <h4>${t}</h4>
                      <p style="font-size: 0.9rem; margin-top: 10px;">Tap to reveal</p>
                    </div>
                    <div class="flashcard-face flashcard-back">
                      ${d}
                    </div>
                  </div>
                </div>
              `;
          });
          extrasHtml += `</div></div>`;
        }
      }

      let isSideQuest =
        styledContent.includes('</details>') && block.title && block.title.includes('Side Quest');
      if (isSideQuest) {
        styledContent = styledContent.replace('</details>', extrasHtml + '</details>');
        extrasHtml = '';
        // Rewrite the actual styledContent in the narrative chunk manually below
      }

      htmlNarrative += extrasHtml;

      if (block.interactive_hotspot_map && !block.stage_hook_map) {
        htmlNarrative += renderInteractiveHotspotMapHTML(block.interactive_hotspot_map, index);
      }
      if (block.photo_slider) {
        htmlNarrative += renderPhotoSliderHTML(block.photo_slider);
      }

      // Stop-the-Clock Oral Hinge between narrative stage N and N+1 when lesson.pair_share.after_stage is set
      if (
        !renderedOralHinge &&
        lesson.pair_share &&
        typeof lesson.pair_share === 'object' &&
        Number.isFinite(Number(lesson.pair_share.after_stage)) &&
        Number(lesson.pair_share.after_stage) >= 1 &&
        lesson.narrative_blocks.length > 1
      ) {
        const clampedAfterStage = Math.min(
          Math.max(1, Math.round(Number(lesson.pair_share.after_stage))),
          lesson.narrative_blocks.length - 1,
        );
        if (index + 1 === clampedAfterStage) {
          htmlNarrative += renderStopTheClockHingeHTML(lesson.pair_share, clampedAfterStage);
          renderedOralHinge = true;
        }
      }
    });
    window.postRenderHooks.push(() => {
      const rootEl = document.getElementById('lesson-content-area') || document;
      const tbLocForBoard = getLessonTextbookLocator(unitId, Math.max(0, Number(currentIndex) || 0), lesson);
      const rawVocabForBoard = Array.isArray(lesson?.vocab)
        ? lesson.vocab
        : Array.isArray(lesson?.vocabulary)
          ? lesson.vocabulary
          : [];
      const cleanVocabForBoard = rawVocabForBoard
        .map((v) => ({
          term: String(v?.term || v?.word || '').trim(),
          definition: String(v?.definition || v?.def || '').trim(),
          phonetic: String(v?.phonetic || v?.pronunciation || '').trim(),
        }))
        .filter((v) => v.term && v.definition);
      window.__HH_ACTIVE_STAGE_BOARD_META__ = {
        unitId,
        lessonId: (lesson && lesson.id) || '',
        lessonIndex: Math.max(0, Number(currentIndex) || 0),
        lessonTitle: cleanLessonHeading || (lesson && lesson.title) || '',
        enquiryQuestion: enquiryText || '',
        textbookLabel: tbLocForBoard ? tbLocForBoard.fullLabel || `Textbook ${tbLocForBoard.pageLabel}` : '',
        textbookLocator: tbLocForBoard || null,
        exerciseBookOn,
        vocab: cleanVocabForBoard,
      };
      hydrateStageQuestionBars(rootEl, {
        unitId,
        lessonId: (lesson && lesson.id) || '',
        lessonIndex: Math.max(0, Number(currentIndex) || 0),
      });
    });
    const allBigPictureOrganisers = [
      ...postStage5Organisers.map((entry, i) => ({ cw: entry.cw, suffix: `s${entry.stageIdx}-${i}` })),
      ...(Array.isArray(lesson.concept_organisers)
        ? lesson.concept_organisers.filter((x) => x && typeof x === 'object').map((cw, i) => ({ cw, suffix: `l-${i}` }))
        : []),
    ];
    if (allBigPictureOrganisers.length > 0) {
      const bpHtml = allBigPictureOrganisers
        .map(({ cw, suffix }) => {
          const bpId = `hh-vo-bp-${String((lesson && lesson.id) || 'lesson').replace(/[^a-zA-Z0-9_-]/g, '-')}-${suffix}`;
          const drawerHtml = renderVisualOrganiserDrawerHTML(cw, {
            id: bpId,
            isKs2,
            isPostStage5: true,
          });
          window.postRenderHooks.push(() => {
            const el = document.getElementById(bpId);
            if (el) bindVisualOrganiser(el, cw, { isKs2 });
          });
          return drawerHtml;
        })
        .join('\n');
      htmlNarrative += `<div class="hh-vo-big-picture-stack no-print">${bpHtml}</div>`;
    }
    htmlNarrative += '</div>';
  return { htmlNarrative, htmlSpineInner, stageQuestionCount };
}
