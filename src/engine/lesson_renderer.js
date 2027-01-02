import { cleanQuestionText } from '../data_parser.js';

import { appStore } from './store.js';
import {
  getAssetUrl,
  hydrateDeferredLessonImages,
} from './assets.js';
import {
  isUnitSourceToursLoaded,
  preloadUnitSourceTours,
} from './source_tour_engine.js';

import './teach_lesson_flow.js';
import './teacher_classes_strip.js';

import { renderConsolidateStationHTML, initConsolidateStation } from './lesson_consolidate_station.js';
import { getLessonCompletionInfo, toggleLessonManualDone } from './lesson_progress.js';
import {
  hydrateKs2WorkbookStation,
} from './ks2_workbook_station.js';

import {
  applyLocalHistoryTokens,
  bindLocalHistoryCustomiserEvents,
} from './local_history_customiser.js';
import {
  initLessonExamPractice,
  getNonDuplicateExtraMockQuestions,
} from './lesson_exam_practice_panel.js';
import { renderLessonExamPracticeSection, renderLessonPostExamTasksSection } from './lesson_renderer_exam_section.js';
import { getNormalizedExamQuestions, hasLessonExamPractice } from './exam_practice_adapter.js';
import { buildComprehensiveVocabDict } from './disciplinary_glossary.js';
import {
  createLessonNarrativeAnnotator,
} from './narrative_annotator.js';
import { getCleanPathForLesson } from '../data/seo_routes.js';

import {
  getInfographicsManifest,
  isInfographicsManifestLoaded,
} from '../infographic_viewer.js';

import {
  renderFurtherReadingShelfHTML,
  runPendingQuestionDeepLink,
} from './share_utils.js';

import {
  isKs1UnitId,
} from '../utils/ks1_mode.js';
import {
  isExerciseBookMode,
  isFrozenClassroomUnit,
} from './school_config.js';
import {
  ensureArchivalSourceProjectorStyles,
  openArchivalSourceProjector,
} from './lesson/archival_source_projector.js';
import './lesson_chrome_v2.css';
import { initLessonChromeV2 } from './lesson_chrome_v2.js';

import {
  renderEndOfLessonStretchSlotHTML,
  hydrateLessonExtensionSlots,
} from '../extension_registry.js';
import { renderLessonMuseumFieldFindHTML } from './museum_state_lite.js';

function isOcrAncientUnitLite(unitId, activeUnit = null) {
  const id = String(unitId || activeUnit?.id || '').trim().toLowerCase();
  return id.startsWith('ocr_') || String(activeUnit?.exam_board || '').toUpperCase() === 'OCR';
}

import {
  createLessonSourceEnquiryBoxRenderer,
  renderStandaloneLessonSourcesAndStarters,
} from './lesson/source_drawer_renderer.js';

import {
  renderLessonNarrativeStagesSection,
} from './lesson/narrative_stage_renderer.js';
import {
  renderLessonStickyBarAndHeroSection,
  renderLessonDoNowVocabAndVideosSection,
} from './lesson/lesson_launchpad_and_donow.js';
import {
  renderLessonWorkbookTasksAndEssaySection,
} from './lesson/exam_and_projector_panes.js';

if (typeof window !== 'undefined' && !window.openUnifiedTeacherGuidance) {
  window.openUnifiedTeacherGuidance = async (...args) => {
    const mod = await import('./teacher_guidance_modal.js');
    window.openUnifiedTeacherGuidance = mod.openUnifiedTeacherGuidance;
    return mod.openUnifiedTeacherGuidance(...args);
  };
}

import {
  getWbThinStripStylesHTML,
  checkIsKs2,
  checkIsKs3,
  checkIsGCSE,
  formatBold,
  jumpToNarrativeBlock,
  extractLearningObjectivesData,
  renderLearningObjectivesPanelHTML,
  renderLessonLaunchpad,
  renderTextbookSpotlightDrawers,
  injectArchivalAudioButtons,
  initCrummackInteractiveFeatures,
  assignQuestionNumbers,
  renderPoetryDossiersHTML,
  ensureSourceEnquiryGlobalsAndStyles,
  initLessonTripMap,
} from './lesson_renderer_helpers.js';
export * from './lesson_renderer_helpers.js';

window.renderLessonByIndex = function (index, skipHistory = false) {
  if (typeof window !== 'undefined' && typeof window.cancelSpeech === 'function') {
    window.cancelSpeech();
  }

  const unitDataObj =
    (appStore && appStore.state && appStore.state.activeUnitData) ||
    (typeof window !== 'undefined' && window.currentUnitData) ||
    (typeof window !== 'undefined' && typeof window.getUnitData === 'function'
      ? window.getUnitData(window.currentUnitId)
      : null);

  if (unitDataObj && unitDataObj.lessons && unitDataObj.lessons[index]) {
    const unitId =
      (appStore && appStore.state && appStore.state.selectedUnitId) ||
      (typeof window !== 'undefined' && window.currentUnitId) ||
      unitDataObj.id;
    const lesson = unitDataObj.lessons[index];

    if (typeof window !== 'undefined') {
      window.currentLessonIndex = index;
      window.currentView = 'lessons';
    }
    if (appStore && appStore.state) {
      appStore.state.activeLessonIndex = index;
    }

    if (!skipHistory && typeof window !== 'undefined' && window.history) {
      try {
        const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
        const currentState = window.history.state || {};
        const currentUrlObj = new URL(window.location.href);
        const shouldMergeOverviewPush = Boolean(
          window._lastLessonsOverviewPushTs &&
            Date.now() - window._lastLessonsOverviewPushTs < 220 &&
            ((currentUrlObj.searchParams.get('view') === 'lessons' &&
              !currentUrlObj.searchParams.get('lesson')) ||
              (currentState.view === 'lessons' && typeof currentState.lessonIndex !== 'number')),
        );

        if (!shouldMergeOverviewPush) {
          const recentOriginScroll =
            window._unitReturnOriginSavedTs &&
            Date.now() - window._unitReturnOriginSavedTs < 300 &&
            typeof window._unitReturnOrigin?.scrollY === 'number'
              ? window._unitReturnOrigin.scrollY
              : null;
          const preservedScroll =
            recentOriginScroll !== null && currentScroll === 0
              ? recentOriginScroll
              : currentScroll;
          const extraOutgoing = {};
          if (
            currentState.view === 'timeline' &&
            typeof window._unitReturnOrigin?.timelineMilestoneIdx === 'number'
          ) {
            extraOutgoing.timelineMilestoneIdx = window._unitReturnOrigin.timelineMilestoneIdx;
          }
          window.history.replaceState(
            {
              ...currentState,
              scrollY: preservedScroll,
              ...extraOutgoing,
            },
            '',
            window.location.href,
          );
        }

        const url = new URL(window.location);
        const isLockedSession =
          url.searchParams.get('locked') === 'true' ||
          url.searchParams.get('mode') === 'pupil' ||
          url.searchParams.get('safeguard') === 'true';
        const cleanLessonPath = !isLockedSession
          ? getCleanPathForLesson(unitId, lesson, index, unitDataObj.lessons)
          : null;
        if (cleanLessonPath) {
          url.pathname = cleanLessonPath;
          url.search = '';
        } else {
          url.pathname = '/';
          url.searchParams.set('view', 'lessons');
          const hasLessonZero =
            unitDataObj.lessons[0] &&
            (unitDataObj.lessons[0].id === 'lesson_0' ||
              (unitDataObj.lessons[0].title &&
                unitDataObj.lessons[0].title.includes('KT 1.0')));
          url.searchParams.set(
            'lesson',
            lesson.slug || (hasLessonZero ? (index === 0 ? '0' : index) : index + 1),
          );
          if (unitId) url.searchParams.set('unit', unitId);
        }

        const nextState = {
          view: 'lessons',
          unit: unitId,
          lessonIndex: index,
          scrollY: 0,
        };

        if (shouldMergeOverviewPush) {
          window._lastLessonsOverviewPushTs = 0;
          window.history.replaceState(nextState, '', url);
        } else {
          window.history.pushState(nextState, '', url);
        }
      } catch (e) {
        console.warn('History routing disabled (e.g. file:// protocol):', e);
      }
    }

    if (typeof document !== 'undefined') {
      const unitTitleRaw = unitDataObj.title || 'HistoryStep';
      const cleanUnitName = unitTitleRaw
        .replace(/^(?:Paper \d+:?|KS3:?|KS2:?|GCSE[^:]*:?)\s*/i, '')
        .trim();
      document.title = `${(lesson.title || `Lesson ${index + 1}`).trim()} — ${cleanUnitName}`;
    }

    if (typeof window.updateBreadcrumbs === 'function') {
      const rawTitle = lesson.title || `Lesson ${index + 1}`;
      let shortLabel = rawTitle;
      const matchPrefix = rawTitle.match(/^(KT\s*\d+\.\d+|Enquiry\s+\d+|Lesson\s+\d+|Stage\s+\d+)/i);
      if (matchPrefix) {
        shortLabel = matchPrefix[1];
      } else if (rawTitle.length > 25) {
        shortLabel = `Lesson ${index + 1}`;
      }
      let unitTitle = unitDataObj.title
        ? unitDataObj.title.replace(/^(?:Paper \d+:?|KS3:?|KS2:?|GCSE[^:]*:?)\s*/i, '').trim()
        : 'Unit';
      if (unitId === 'ks2_stone_to_iron_age') {
        unitTitle = 'Stone Age to Iron Age';
      } else if (unitId === 'ks2_romans') {
        unitTitle = 'The Romans in Britain';
      } else if (unitId === 'ks2_anglo_saxons_vikings') {
        unitTitle = 'Anglo-Saxons & Vikings';
      } else if (unitId === 'ks2_ww2') {
        unitTitle = 'Britain at War (WWII)';
      } else if (unitId === 'ks2_ancient_egypt') {
        unitTitle = 'Ancient Egypt';
      } else if (unitId === 'ks2_ancient_greece') {
        unitTitle = 'Ancient Greece';
      } else if (unitId === 'ks2_early_islamic_baghdad') {
        unitTitle = 'Baghdad c. AD 900';
      } else if (unitId === 'ks2_maya_civilisation') {
        unitTitle = 'The Ancient Maya';
      } else if (unitId === 'ks2_kingdom_of_benin') {
        unitTitle = 'Kingdom of Benin';
      } else if (unitId === 'ks2_victorian_britain') {
        unitTitle = 'Victorian Britain';
      } else if (unitId === 'ks2_crime_and_punishment') {
        unitTitle = 'Crime & Punishment';
      } else if (unitId === 'ks2_local_history_detective') {
        unitTitle = 'Local History Study';
      }
      window.updateBreadcrumbs([
        { label: 'Dashboard', view: 'dashboard' },
        { label: unitTitle, view: 'lessons', unit: unitId },
        { label: shortLabel, tooltip: rawTitle },
      ]);
    }

    if (typeof window.highlightActiveSidebarLesson === 'function') {
      window.highlightActiveSidebarLesson(index);
    }

    document.querySelectorAll('.lesson-link').forEach((l) => l.classList.remove('active'));
    // Try to activate the corresponding sidebar link
    const matchLink = document.querySelector(`.lesson-link[data-index="${index}"]`);
    if (matchLink) {
      matchLink.classList.add('active');
    } else {
      const links = document.querySelectorAll('.lesson-link');
      const isKS3 = unitDataObj.title && unitDataObj.title.includes('KS3');
      if (!isKS3 && links.length > index + 1) {
        // +1 because the first link is Unit Homepage
        links[index + 1].classList.add('active');
      }
    }

    const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const hasStageJump =
      (urlParams && (urlParams.get('stage') || urlParams.get('q'))) ||
      (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_pending_narrative_jump')) ||
      Boolean(window._hhPendingLaptopDeepLink);

    if (window._hhPendingLaptopDeepLink) {
      window._hhPendingLaptopDeepLink = false;
    }

    const snapToTopNow = () => {
      if (window.scrollToTop) {
        window.scrollToTop(true);
      } else {
        try {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        } catch (_) {
          window.scrollTo(0, 0);
        }
      }
    };

    if (!hasStageJump && !window._suppressLessonAutoScrollTop) {
      snapToTopNow();
    }

    renderLesson(lesson);

    if (typeof window.updateHeaderBackBtn === 'function') {
      window.updateHeaderBackBtn('lessons');
    }

    // Auto-save student draft inputs for this lesson
    if (typeof window.initDraftPreservation === 'function') {
      window.initDraftPreservation(
        document.getElementById('content-area') || document,
        `${unitId}_${lesson.id || index}`,
      );
    }

    if (!hasStageJump && !window._suppressLessonAutoScrollTop && (window.scrollY || 0) > 0) {
      snapToTopNow();
    }
  }
};

export function renderLesson(lesson) {
  if (window.doNowTimers) {
    Object.values(window.doNowTimers).forEach((t) => {
      if (t && t.interval) clearInterval(t.interval);
    });
    window.doNowTimers = {};
  }
  window.postRenderHooks = [];

  // Defensive Normalization: ensure all narrative blocks have consistent text & heading properties
  if (lesson && Array.isArray(lesson.narrative_blocks)) {
    lesson.narrative_blocks.forEach((b) => {
      if (!b.text && b.content) b.text = b.content;
      if (!b.content && b.text) b.content = b.text;
      if (!b.theme_heading && (b.theme || b.title)) b.theme_heading = b.theme || b.title;
      if (!b.theme && b.theme_heading) b.theme = b.theme_heading;
      if (!b.title && b.theme_heading) b.title = b.theme_heading;
    });
  }

  const activeUnit =
    window.currentUnitData || (appStore && appStore.state && appStore.state.activeUnitData) || {};
  const tourUnitId = activeUnit?.id || window.currentUnitId || appStore?.state?.activeUnitId;
  if (tourUnitId && !isUnitSourceToursLoaded(tourUnitId)) {
    preloadUnitSourceTours(tourUnitId).then((loaded) => {
      if (loaded && (window.currentUnitId === tourUnitId || appStore?.state?.activeUnitId === tourUnitId)) {
        renderLesson(lesson);
      }
    });
  }
  if (!isInfographicsManifestLoaded(tourUnitId)) {
    getInfographicsManifest().then((loadedManifest) => {
      if (
        loadedManifest &&
        Object.keys(loadedManifest).length > 0 &&
        (window.currentUnitId === tourUnitId || appStore?.state?.activeUnitId === tourUnitId)
      ) {
        renderLesson(lesson);
      }
    });
  }
  if (typeof window !== 'undefined' && Array.isArray(activeUnit.lessons) && lesson) {
    const foundLessonIdx = activeUnit.lessons.findIndex(
      (l) => l === lesson || (l && lesson.id && l.id === lesson.id),
    );
    if (foundLessonIdx !== -1) {
      window.currentLessonIndex = foundLessonIdx;
      if (appStore && appStore.state) appStore.state.activeLessonIndex = foundLessonIdx;
    }
  }
  const unitId =
    activeUnit.id ||
    (typeof window !== 'undefined' && window.location && window.location.search
      ? new URLSearchParams(window.location.search).get('id') ||
      new URLSearchParams(window.location.search).get('unit')
      : null) ||
    window.currentUnitId;
  if (isOcrAncientUnitLite(unitId, activeUnit)) {
    const expectedLessonIdx = window.currentLessonIndex;
    return import('./ancient_lesson_renderer.js').then((m) => {
      if (window.currentUnitId !== unitId || window.currentLessonIndex !== expectedLessonIdx) return;
      return m.renderAncientLesson(lesson, activeUnit, unitId);
    });
  }
  if (isKs1UnitId(unitId, activeUnit)) {
    const expectedLessonIdx = window.currentLessonIndex;
    return import('./ks1_lesson_renderer.js').then((m) => {
      if (window.currentUnitId !== unitId || window.currentLessonIndex !== expectedLessonIdx) return;
      return m.renderKs1Lesson(lesson, activeUnit, unitId);
    });
  }
  const isCme =
    unitId === 'cme_new' ||
    (typeof window !== 'undefined' && window.currentUnitId === 'cme_new');
  const isKs1 = isKs1UnitId(unitId, activeUnit);
  const isKs2 = !isKs1 && checkIsKs2(unitId, activeUnit);
  const isKs3 = checkIsKs3(unitId, activeUnit);
  const isGCSE = checkIsGCSE(unitId, activeUnit);
  const exerciseBookOn = isExerciseBookMode(unitId);
  const isUnitFrozen = isFrozenClassroomUnit(unitId);
  if (typeof window !== 'undefined') {
    window.unifiedLessonExamRegistry = {};
    ensureSourceEnquiryGlobalsAndStyles();
  }

  const renderSourceEnquiryBox = createLessonSourceEnquiryBoxRenderer({
    unitId,
    isCme,
    isKs1,
    isKs2,
  });

  const hasInlineNarrativeSources =
    (Array.isArray(lesson.narrative_blocks) &&
      lesson.narrative_blocks.some((b) => b && (b.source || b.sources))) ||
    (Array.isArray(lesson.narrative_blocks) &&
      Array.isArray(lesson.sources) &&
      lesson.sources.length > 0);
  let htmlDoNow = '',
    htmlDoNowInner = '',
    htmlVocabInner = '',
    htmlSpineInner = '',
    htmlLearningObjectives = '',
    objectivesData = null,
    htmlPrimary = '',
    htmlSources1 = '',
    htmlNarrative = '',
    htmlSpotlightDrawers = '',
    htmlVideo = '',
    htmlPairShare = '',
    htmlHistorian = '',
    htmlTasks = '',
    htmlExamPractice = '',
    htmlVocabDeck = '',
    htmlExtended = '';
  const formatBold = window.formatBold;
  let globalQuestionNum = 1;
  const formatQuestion = (qText, prependNumber = true) => {
    if (!qText) return '';
    let cleaned = cleanQuestionText(qText);
    if (prependNumber) return `Question ${globalQuestionNum++}: ${formatBold(cleaned)}`;
    return formatBold(cleaned);
  };
  lesson = JSON.parse(JSON.stringify(lesson));
  if (!lesson.vocab && lesson.vocabulary) {
    lesson.vocab = lesson.vocabulary;
  }
  assignQuestionNumbers(lesson, unitId);
  objectivesData = extractLearningObjectivesData(lesson);

  // Normalize do_now format
  if (Array.isArray(lesson.do_now)) {
    lesson.do_now = {
      type: 'retrieval_starter',
      title: 'Recall & Retrieval',
      instructions: 'Answer these questions in full sentences.',
      items: lesson.do_now.map((t) => ({ question: t.q || t.question, answer: t.a || t.answer })),
    };
  } else if (
    lesson.do_now &&
    (lesson.do_now.type === 'questions' || lesson.do_now.type === 'retrieval_starter') &&
    lesson.do_now.tasks
  ) {
    lesson.do_now.items = lesson.do_now.tasks.map((t) => ({
      question: t.q || t.question,
      answer: t.a || t.answer,
    }));
  }

  // Extract exam tasks from tasks array so they are not rendered inline
  let extractedExamTasks = [];
  const isSpecialTaskType = (t) =>
    t &&
    (t.type === 'source_utility' ||
      t.taskType === 'source_utility' ||
      t.type === 'historical_interpretations' ||
      t.taskType === 'historical_interpretations' ||
      t.type === 'two_sided_argument' ||
      t.source_a ||
      t.sourceA ||
      t.interp1 ||
      t.interpretation_1);

  if (lesson.narrative_blocks) {
    lesson.narrative_blocks.forEach((block) => {
      if (block.tasks) {
        const eTasks = block.tasks.filter(
          (t) => !isSpecialTaskType(t) && (t.text || t.question || '').includes('marks)'),
        );
        extractedExamTasks.push(...eTasks);
        block.tasks = block.tasks.filter(
          (t) => isSpecialTaskType(t) || !(t.text || t.question || '').includes('marks)'),
        );
      }
    });
  }
  if (!isKs3 && !(isGCSE && hasLessonExamPractice(lesson)) && lesson.tasks) {
    const eTasks = lesson.tasks.filter(
      (t) => !isSpecialTaskType(t) && (t.text || t.question || '').includes('marks)'),
    );
    extractedExamTasks.push(...eTasks);
    lesson.tasks = lesson.tasks.filter(
      (t) => isSpecialTaskType(t) || !(t.text || t.question || '').includes('marks)'),
    );
  }

  if (lesson.exam_practice && Array.isArray(lesson.exam_practice)) {
    // Duplication removed: exam_practice is rendered directly below.
  }

  assignQuestionNumbers(lesson, unitId);
  objectivesData = extractLearningObjectivesData(lesson);
  lesson.unitId = unitId;
  window.currentActiveLesson = lesson;

  let contentArea = document.getElementById('content-area');
  if (!contentArea) {
    const mainContent =
      document.getElementById('main-content') ||
      document.querySelector('.content-container') ||
      document.body;
    contentArea = document.createElement('div');
    contentArea.id = 'content-area';
    contentArea.style.cssText =
      'animation: fadeInUp 0.3s ease-out; background-color: var(--bg-app); min-height: 100vh;';
    mainContent.innerHTML = '';
    mainContent.appendChild(contentArea);
  }
  if (contentArea) contentArea.style.paddingTop = '0'; // Fix gap

  let html = `<div class="lesson-content">`;
  let wbStylesEmitted = false;
  const emitWbStylesOnce = () => {
    if (wbStylesEmitted) return '';
    wbStylesEmitted = true;
    return getWbThinStripStylesHTML();
  };

  const {
    stickyAndHeroHtml,
    isTrip,
    currentIndex,
    allUnitLessons,
    cleanLessonHeading,
    lessonMasterpieces,
    enquiryText,
    isNarrativeAudioPending,
  } = renderLessonStickyBarAndHeroSection({
    lesson,
    activeUnit,
    unitId,
    isKs1,
    isKs2,
    isGCSE,
    exerciseBookOn,
    isUnitFrozen,
  });
  html += stickyAndHeroHtml;

  const activeUnitData =
    (appStore && appStore.state && appStore.state.activeUnitData) ||
    window.currentUnitData ||
    {};
  const vocabDict = buildComprehensiveVocabDict(lesson, activeUnitData);
  if (typeof window !== 'undefined') {
    window.__HH_ACTIVE_VOCAB_DICT__ = vocabDict;
  }

  const narrativeAnnotator = createLessonNarrativeAnnotator({
    lesson,
    unitData: activeUnitData,
    unitId: window.currentUnitId || unitId || activeUnitData?.id || 'unit',
    vocabDict,
    formatBoldFn: formatBold,
  });

  ({ htmlSources1, htmlPrimary } = renderStandaloneLessonSourcesAndStarters({
    lesson,
    unitId,
    hasInlineNarrativeSources,
    isKs1,
    isKs2,
    isTrip,
    renderSourceEnquiryBox,
    formatQuestion,
  }));

  let videos = [];
  ({
    htmlDoNow,
    htmlDoNowInner,
    htmlVocabInner,
    videos,
    htmlVideo,
  } = renderLessonDoNowVocabAndVideosSection({
    lesson,
    activeUnit,
    unitId,
    isTrip,
    isGCSE,
    isKs2,
  }));

  let stageQuestionCount = 0;
  if (lesson.narrative_blocks && lesson.narrative_blocks.length > 0) {
    ({ htmlNarrative, htmlSpineInner, stageQuestionCount } = renderLessonNarrativeStagesSection({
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
    }));

    ({ htmlTasks, htmlHistorian } = renderLessonWorkbookTasksAndEssaySection({
      lesson,
      activeUnit,
      unitId,
      currentIndex,
      isKs2,
      isKs3,
      isGCSE,
      isTrip,
      exerciseBookOn,
      emitWbStylesOnce,
    }));
  }

  if (false && lesson.pair_share) {
    const ps = lesson.pair_share;
    const thinkText = ps.think || 'Consider the key historical factors discussed in this lesson.';
    const pairText =
      ps.pair ||
      'Discuss your ideas with your partner. Compare your reasons and evidence, and refine your explanation.';
    const shareText =
      ps.share ||
      'Be prepared to share your argument with the class using analytical sentence starters.';
    const startersHtml =
      ps.starters && ps.starters.length > 0
        ? `<div style="margin-top: 15px; background: white; padding: 12px 16px; border-radius: 6px; border-left: 4px solid #10b981; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
             <strong style="color: #065f46; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px;">Sentence Starters:</strong>
             ${ps.starters.map((s) => `<div style="font-size: 0.95rem; color: #166534; margin-top: 4px;">• <em>${s}</em></div>`).join('')}
           </div>`
        : '';
    htmlPairShare += `
        <details style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 6px; margin-bottom: 15px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.05);" closed>
            <summary style="padding: 10px 15px; cursor: pointer; color: #059669; font-weight: bold; font-size: 1.05rem; background: #ecfdf5; list-style: none; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #a7f3d0;">
              <span><i class="fa-solid fa-users" style="color: #059669; margin-right: 10px;"></i> Think, Pair, Share</span>
            </summary>
            <div style="padding: 20px; background: #ecfdf5;">
              <p style="font-size: 1.15rem; font-weight: 700; color: #065f46; margin-top: 0;">${ps.qNum ? `Q${ps.qNum}. ` : ''}${ps.prompt}</p>
              ${ps.dilemma_scale
        ? `
                <div class="dilemma-scale-box" style="margin: 15px 0 20px 0; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.04);">
                  <div style="text-align: center; font-weight: 800; color: #1e3a8a; font-size: 1rem; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                    <i class="fa-solid fa-scale-balanced" style="color: #0284c7;"></i> ${ps.dilemma_scale.title}
                  </div>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; align-items: stretch;">
                    <div style="background: #fef2f2; border: 1px solid #fecaca; border-top: 3px solid #ef4444; border-radius: 6px; padding: 12px;">
                      <div style="font-weight: 700; color: #b91c1c; font-size: 0.92rem; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: center;">
                        <span>${ps.dilemma_scale.side_a.actor}</span>
                        <span style="font-size: 0.75rem; background: #fee2e2; color: #991b1b; padding: 2px 6px; border-radius: 4px;">${ps.dilemma_scale.side_a.tag}</span>
                      </div>
                      <ul style="margin: 6px 0 0 0; padding-left: 16px; font-size: 0.85rem; color: #7f1d1d; line-height: 1.45;">
                        ${ps.dilemma_scale.side_a.points.map((p) => `<li style="margin-bottom: 4px;">${p}</li>`).join('')}
                      </ul>
                    </div>
                    <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-top: 3px solid #3b82f6; border-radius: 6px; padding: 12px;">
                      <div style="font-weight: 700; color: #1d4ed8; font-size: 0.92rem; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: center;">
                        <span>${ps.dilemma_scale.side_b.actor}</span>
                        <span style="font-size: 0.75rem; background: #dbeafe; color: #1e40af; padding: 2px 6px; border-radius: 4px;">${ps.dilemma_scale.side_b.tag}</span>
                      </div>
                      <ul style="margin: 6px 0 0 0; padding-left: 16px; font-size: 0.85rem; color: #1e3a8a; line-height: 1.45;">
                        ${ps.dilemma_scale.side_b.points.map((p) => `<li style="margin-bottom: 4px;">${p}</li>`).join('')}
                      </ul>
                    </div>
                  </div>
                  <div style="text-align: center; margin-top: 10px; font-size: 0.82rem; font-weight: 700; color: #64748b;">
                    <i class="fa-solid fa-arrows-split-up-and-left" style="color: #0f172a; margin-right: 4px;"></i> Pivot: ${ps.dilemma_scale.pivot}
                  </div>
                </div>
              `
        : ''
      }
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 20px;">
                <div style="background: white; padding: 15px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <div style="font-weight: bold; color: #059669; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                    <span><i class="fa-solid fa-brain"></i> 1. Think</span>
                    <button data-action="start-tps-timer" style="background: #10b981; color: white; border: none; border-radius: 4px; padding: 3px 8px; cursor: pointer; font-size: 0.85rem; font-weight: bold;"><i class="fa-regular fa-clock"></i> 60s</button>
                  </div>
                  <p style="margin: 0; font-size: 0.95rem; color: #475569;">${thinkText}</p>
                </div>
                <div style="background: white; padding: 15px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <div style="font-weight: bold; color: #059669; margin-bottom: 8px;"><i class="fa-solid fa-comments"></i> 2. Pair</div>
                  <p style="margin: 0; font-size: 0.95rem; color: #475569;">${pairText}</p>
                </div>
                <div style="background: white; padding: 15px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <div style="font-weight: bold; color: #059669; margin-bottom: 8px;"><i class="fa-solid fa-users"></i> 3. Share</div>
                  <p style="margin: 0; font-size: 0.95rem; color: #475569;">${shareText}</p>
                 </div>
              </div>
              ${startersHtml}
            </div>
          </details>
      `;
  }

  // In KS3 units, lesson.tasks already renders the canonical Pupil Workbook Activity (Recto) accordion.
  // On GCSE units with canonical exam_practice, legacy lesson.tasks Verso/Recto metadata descriptors are suppressed.
  const hasRenderableTasks =
    !(isGCSE && hasLessonExamPractice(lesson)) &&
    Array.isArray(lesson.tasks) &&
    lesson.tasks.length > 0;
  const preFetchedExtraMocks =
    isGCSE && (!isKs3 || !hasRenderableTasks)
      ? getNonDuplicateExtraMockQuestions(
          unitId,
          lesson,
          getNormalizedExamQuestions(lesson, unitId),
        )
      : [];

  const unifiedMapStripItems = [];

  htmlExamPractice += renderLessonExamPracticeSection({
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
  });

  // Note: Legacy static "Consolidation & Recall" vocabulary grid removed.
  // End-of-lesson vocabulary consolidation is now handled cleanly by the unified
  // Consolidate Station terminal (renderConsolidateStationHTML -> Vocab Cards tab).

  if (lesson.extended || lesson.debate_prep) {
    let extHtml = `
        <div class="phase-card">
          <div style="display: flex; justify-content: flex-start; align-items: center; margin-bottom: 20px;">
            <div class="phase-title" style="border-bottom: none; margin-bottom: 0; padding-bottom: 0;">Extended Scholarship</div>
          </div>
      `;

    if (lesson.debate_prep) {
      const dp = lesson.debate_prep;
      const allArgs = [
        ...dp.arguments_for.map((a) => ({ t: a, s: 'for' })),
        ...dp.arguments_against.map((a) => ({ t: a, s: 'against' })),
      ].sort(() => Math.random() - 0.5);
      const argsHtml = allArgs
        .map(
          (arg, idx) =>
            `<div class="debate-card" draggable="true" ondragstart="window.dragDebate(event)" id="debate-arg-${lesson.id}-${idx}" data-side="${arg.s}" style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; margin-bottom: 8px; border-radius: 6px; cursor: grab;">${arg.t}</div>`,
        )
        .join('');

      extHtml += `
          <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
            <h3 style="margin-top: 0; color: #1e3a8a;"><i class="fa-solid fa-scale-balanced"></i> Debate Prep: ${dp.question}</h3>
            <p style="color: #475569; font-size: 0.95rem;">Drag and drop the evidence cards below into the correct columns to prepare your arguments before writing your essay.</p>
            
            <div id="debate-bank-${lesson.id}" class="debate-dropzone" ondragover="window.allowDrop(event)" ondrop="window.dropDebate(event)" style="background: white; border: 2px dashed #94a3b8; padding: 15px; border-radius: 8px; margin-bottom: 20px; min-height: 80px;">
              ${argsHtml}
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div>
                <h4 style="text-align: center; color: #16a34a; margin-top: 0;">Agree</h4>
                <div id="debate-for-${lesson.id}" class="debate-dropzone" data-target="for" ondragover="window.allowDrop(event)" ondrop="window.dropDebate(event)" style="background: white; border: 2px dashed #86efac; padding: 15px; border-radius: 8px; min-height: 150px;"></div>
              </div>
              <div>
                <h4 style="text-align: center; color: #dc2626; margin-top: 0;">Disagree</h4>
                <div id="debate-against-${lesson.id}" class="debate-dropzone" data-target="against" ondragover="window.allowDrop(event)" ondrop="window.dropDebate(event)" style="background: white; border: 2px dashed #fca5a5; padding: 15px; border-radius: 8px; min-height: 150px;"></div>
              </div>
            </div>
            <div style="text-align: center; margin-top: 15px;">
              <button class="btn-pedagogy-primary" data-action="check-debate" data-id="${lesson.id}">Check Answers</button>
              <div id="debate-feedback-${lesson.id}" style="margin-top: 10px; font-weight: bold;"></div>
            </div>
          </div>
        `;
    }

    if (lesson.extended && lesson.extended.paragraphs) {
      if (lesson.extended.title) {
        extHtml += `<h3 style="color: #0f172a;">${lesson.extended.title}</h3>`;
      }
      lesson.extended.paragraphs.forEach((p) => {
        extHtml += `<p style="color: #334155; font-size: 1.05rem; line-height: 1.6;">${formatBold(p)}</p>`;
      });
    }
    extHtml += `</div>`;

    if (lesson.debate_prep || (lesson.extended && lesson.extended.paragraphs)) {
      htmlExtended += extHtml;
    }
  }

  let htmlCwgc = '';
  if (isTrip && lesson.cwgc_data) {
    const cd = lesson.cwgc_data;
    htmlCwgc = `
      <div class="cwgc-plaque-container" style="margin-bottom: 25px; background: #fff; border: 2px solid #b45309; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(180, 83, 9, 0.12);">
        <div style="background: linear-gradient(135deg, #78350f, #92400e); color: white; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <i class="fa-solid fa-monument" style="font-size: 1.4rem; color: #fde68a;"></i>
            <div>
              <div style="font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase; color: #fde68a; font-weight: 700;">Commonwealth War Graves Commission</div>
              <div style="font-size: 1.15rem; font-weight: 700; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif);">Official Record of the Fallen · Ypres Salient</div>
            </div>
          </div>
          <div style="background: rgba(254, 243, 199, 0.15); border: 1px solid rgba(253, 230, 138, 0.4); color: #fde68a; font-weight: 600; font-size: 0.82rem; padding: 6px 14px; border-radius: 20px; display: inline-flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-cross"></i> <span>CWGC Memorial Record</span>
          </div>
        </div>
        <div style="padding: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; background: #fff;">
          <div style="border-left: 3px solid #b45309; padding-left: 12px;">
            <div style="font-size: 0.75rem; text-transform: uppercase; color: #78350f; font-weight: 700;">Rank &amp; Service Number</div>
            <div style="font-size: 1rem; color: #1e293b; font-weight: 600; margin-top: 2px;">${cd.rank || 'Private'} · #${cd.service_number}</div>
          </div>
          <div style="border-left: 3px solid #b45309; padding-left: 12px;">
            <div style="font-size: 0.75rem; text-transform: uppercase; color: #78350f; font-weight: 700;">Regiment &amp; Battalion</div>
            <div style="font-size: 1rem; color: #1e293b; font-weight: 600; margin-top: 2px;">${cd.regiment}</div>
          </div>
          <div style="border-left: 3px solid #b45309; padding-left: 12px;">
            <div style="font-size: 0.75rem; text-transform: uppercase; color: #78350f; font-weight: 700;">Date of Death &amp; Age</div>
            <div style="font-size: 1rem; color: #1e293b; font-weight: 600; margin-top: 2px;">${cd.date_of_death} (Age ${cd.age})</div>
          </div>
          <div style="border-left: 3px solid #dc2626; padding-left: 12px; background: #fef2f2; border-radius: 0 6px 6px 0; padding-top: 6px; padding-bottom: 6px;">
            <div style="font-size: 0.75rem; text-transform: uppercase; color: #991b1b; font-weight: 700;">Official Memorial Location</div>
            <div style="font-size: 1.02rem; color: #7f1d1d; font-weight: 700; margin-top: 2px;">${cd.memorial} · <span style="background: #dc2626; color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.85rem;">${cd.panel}</span></div>
          </div>
          ${cd.hometown
        ? `
          <div style="border-left: 3px solid #64748b; padding-left: 12px; grid-column: 1 / -1;">
            <div style="font-size: 0.75rem; text-transform: uppercase; color: #475569; font-weight: 700;">Home Connection</div>
            <div style="font-size: 0.95rem; color: #334155; margin-top: 2px;">${cd.hometown} ${cd.parents ? `(Son of ${cd.parents})` : ''}</div>
          </div>`
        : ''
      }
          ${cd.tablet_inscription
        ? `
          <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 12px; grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
            <div>
              <span style="font-size: 0.82rem; font-weight: 700; color: #1e3a8a;"><i class="fa-solid fa-church" style="margin-right: 6px;"></i>Holy Rood Church Crofton Parish Memorial Tablet:</span>
              <span style="font-family: 'Courier New', monospace; font-weight: 700; background: #e2e8f0; padding: 2px 8px; border-radius: 4px; margin-left: 8px; font-size: 1rem; color: #0f172a;">${cd.tablet_inscription}</span>
            </div>
            <span style="font-size: 0.8rem; color: #64748b;"><i class="fa-solid fa-location-dot" style="margin-right: 4px;"></i>Stubbington Village Center</span>
          </div>`
        : ''
      }
        </div>
      </div>
    `;
  }

  let htmlPoetry = '';
  if (isTrip && lesson.poetry_dossiers && lesson.poetry_dossiers.length > 0) {
    htmlPoetry = renderPoetryDossiersHTML(lesson.poetry_dossiers);
  }

  if (!htmlSpotlightDrawers) {
    htmlSpotlightDrawers = renderTextbookSpotlightDrawers(lesson);
  }

  const htmlObjectivesInner = renderLearningObjectivesPanelHTML(objectivesData, lesson);

  const hasDoNow = Boolean(
    (lesson &&
      lesson.do_now &&
      ((lesson.do_now.items && lesson.do_now.items.length > 0) ||
        (lesson.do_now.questions && lesson.do_now.questions.length > 0) ||
        (lesson.do_now.tasks && lesson.do_now.tasks.length > 0) ||
        (lesson.do_now.events && lesson.do_now.events.length > 0))) ||
    (htmlDoNowInner && htmlDoNowInner.trim().length > 0),
  );

  // Closed by default so lessons load with launchpad collapsed
  const defaultTab = '';

  const htmlLaunchpad = renderLessonLaunchpad({
    lesson,
    unitId,
    lessonIndex: currentIndex,
    videos,
    htmlVideo,
    htmlDoNowInner,
    htmlVocabInner,
    htmlSpineInner,
    htmlObjectivesInner,
    defaultTab,
    stageQuestionCount,
  });

  if (isTrip) {
    html +=
      htmlCwgc +
      htmlNarrative +
      htmlSpotlightDrawers +
      htmlLaunchpad +
      htmlPoetry +
      htmlPrimary +
      htmlSources1 +
      htmlPairShare +
      htmlExamPractice +
      htmlExtended +
      htmlHistorian;
  } else if (
    unitId === 'great_war' ||
    unitId === 'great_war_part2' ||
    unitId === 'water_and_sanitation' ||
    unitId === 'medieval_england' ||
    unitId === 'industrialisation_and_empire' ||
    Boolean(typeof unit !== 'undefined' && unit && unit.is_ks3)
  ) {
    // Universal KS3 Unified Engine Layout
    html +=
      htmlLaunchpad +
      htmlNarrative +
      htmlSpotlightDrawers +
      (lesson.narrative_blocks && lesson.narrative_blocks.length > 0 ? '' : htmlPrimary) +
      (typeof isGCSE !== 'undefined' && isGCSE ? '' : htmlSources1) +
      htmlExamPractice +
      htmlTasks +
      htmlExtended +
      htmlPairShare +
      htmlHistorian;
  } else {
    // Universal GCSE Unified Layout
    let htmlDominoSpine = '';

    html +=
      htmlLaunchpad +
      htmlNarrative +
      htmlSpotlightDrawers +
      (lesson.narrative_blocks && lesson.narrative_blocks.length > 0 ? '' : htmlPrimary) +
      htmlSources1 +
      htmlExamPractice +
      htmlDominoSpine +
      htmlTasks +
      htmlExtended +
      htmlPairShare +
      htmlHistorian;
  }
  const hasExamPractice = hasLessonExamPractice(lesson);
  const shouldRenderGcseTask = !!(lesson.gcse_task && !hasExamPractice);

  const hasUnrenderedExtendedQuestion = Boolean(
    !isKs3 &&
      lesson.extended &&
      lesson.extended.question &&
      !/map\s*task/i.test(lesson.extended.title || ''),
  );

  html += renderLessonPostExamTasksSection({
    lesson,
    unitId,
    currentIndex,
    shouldRenderGcseTask,
    hasUnrenderedExtendedQuestion,
    extractedExamTasks,
    emitWbStylesOnce,
    formatBold,
    formatQuestion,
  });

  // Extension Task
  if (lesson.extension_task) {
    html += `
        <div class="phase-card extension-task-card no-print" style="padding: 25px; background: linear-gradient(to right, #f8fafc, #f1f5f9); border: 2px dashed #cbd5e1; border-radius: 8px; margin-bottom: 30px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02); position: relative; overflow: hidden;">
          <div style="position: absolute; top: -15px; right: -15px; opacity: 0.05; font-size: 10rem; color: #1e3a8a;"><i class="fa-solid fa-laptop-code"></i></div>
          <div style="position: relative; z-index: 2;">
            <h3 style="margin-top: 0; color: #1e3a8a; font-size: 1.3rem; display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <i class="fa-solid fa-magnifying-glass-plus" style="color: #facc15;"></i> ${lesson.extension_task.title}
            </h3>
            <p style="color: #334155; font-size: 1.05rem; line-height: 1.6; margin-bottom: 20px;">
              ${lesson.extension_task.instructions}
            </p>
            ${lesson.extension_task.search_terms && lesson.extension_task.search_terms.length > 0
        ? `
            <div style="background: white; border: 1px solid #cbd5e1; border-radius: 6px; padding: 15px; margin-bottom: 15px;">
              <strong style="color: #0f172a; display: block; margin-bottom: 8px;"><i class="fa-brands fa-google" style="color: #ea4335; margin-right: 5px;"></i> Suggested Search Terms:</strong>
              <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                ${lesson.extension_task.search_terms.map((t) => `<span style="background: #f1f5f9; padding: 4px 10px; border-radius: 4px; border: 1px solid #e2e8f0; font-family: monospace; font-size: 0.95rem; color: #475569; user-select: all;">"${t}"</span>`).join('')}
              </div>
            </div>
            `
        : ''
      }
            ${lesson.extension_task.hyperlinks && lesson.extension_task.hyperlinks.length > 0
        ? `
            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
              ${lesson.extension_task.hyperlinks.map((l) => `<a href="${l.url}" target="_blank" class="btn btn-secondary" style="text-decoration: none; display: inline-flex; align-items: center; gap: 8px; border: 1px solid #94a3b8;"><i class="fa-solid fa-arrow-up-right-from-square" style="color: #3b82f6;"></i> ${l.text}</a>`).join('')}
            </div>
            `
        : ''
      }
          </div>
        </div>
    `;
  }

  // --- EMBEDDED CHECK & CONSOLIDATE STATION (Quick Check 5 Qs / Deep Challenge 20 Qs / Vocab Flip Cards) ---
  if (appStore.state.activeUnitData.type !== 'trip') {
    html += renderConsolidateStationHTML(lesson);
  }

  // Quiet 1-line Archaeologist's Field Find bridge (driven purely by unit_relics.js)
  if (!isTrip && currentIndex >= 0) {
    html += renderLessonMuseumFieldFindHTML(unitId, currentIndex);
  }

  // Further Reading Cover-Card Row ('Further reading: two narratives')
  html += renderFurtherReadingShelfHTML(lesson, getAssetUrl);

  // Sidecar "Go Deeper" / KS2 "History Detective" Extension Sheet Stretch Bar (strict KS2 allow-list in registry)
  if (!isTrip) {
    html += renderEndOfLessonStretchSlotHTML(unitId, currentIndex);
  }

  // Note: Exit Ticket is now unified directly into the Consolidate Station terminal above.

  // Previous / Next Lesson Navigation — Upgraded Finish Card
  if (currentIndex !== -1) {
    const totalLessons = allUnitLessons.length;
    const compInfo = getLessonCompletionInfo(unitId, lesson.id);
    const isLastLesson = currentIndex >= totalLessons - 1;
    const escUnitAttr = String(unitId || '').replace(/"/g, '&quot;');
    const escUnitJs = String(unitId || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const escLessonAttr = String(lesson.id || '').replace(/"/g, '&quot;');
    const escLessonJs = String(lesson.id || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const hasQuickCheckQuiz = Boolean(!isKs1 && Array.isArray(lesson.quiz) && lesson.quiz.length > 0);

    if (typeof window !== 'undefined' && !window.__hhFinishCardHelpersBound) {
      window.__hhFinishCardHelpersBound = true;
      window.hhJumpToLessonQuickCheck = function (lId) {
        const st = window.consolidateStations?.[lId];
        if (st && !(st.isOpen && st.mode === 'quiz') && typeof window.switchConsolidateTab === 'function') {
          window.switchConsolidateTab(lId, 'quiz');
        }
        const el = document.getElementById(`consolidate-station-${lId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      window.hhToggleLessonManualDone = function (uId, lId) {
        toggleLessonManualDone(uId, lId);
      };
      window.hhRefreshLessonFinishCard = function () {
        const card = document.querySelector('.hh-lesson-finish-card');
        if (!card) return;
        const uId = card.getAttribute('data-unit-id') || '';
        const lId = card.getAttribute('data-lesson-id') || '';
        const cardKs2 = card.getAttribute('data-is-ks2') === '1';
        const hasQuiz = card.getAttribute('data-has-quiz') === '1';
        const info = getLessonCompletionInfo(uId, lId);
        const statusEl = card.querySelector('#hh-lfc-status');
        if (statusEl) {
          statusEl.className = `hh-lfc-status${info.done ? ' is-done' : ''}`;
          statusEl.innerHTML = info.done
            ? `<i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${info.label}`
            : 'Not ticked off yet';
        }
        const rowEl = card.querySelector('.hh-lfc-complete-row');
        if (rowEl) {
          if (info.autoDone) {
            rowEl.style.display = 'none';
            rowEl.innerHTML = '';
          } else {
            const uJs = uId.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const lJs = lId.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            rowEl.style.display = 'flex';
            rowEl.innerHTML = `
              ${
                hasQuiz
                  ? `<button type="button" class="hh-lfc-tool-btn hh-lfc-quickcheck-btn" onclick="window.hhJumpToLessonQuickCheck && window.hhJumpToLessonQuickCheck('${lJs}')"><i class="fa-solid fa-bolt" aria-hidden="true"></i> <span>Try Quick Check</span></button>`
                  : ''
              }
              <button type="button" class="hh-lfc-tool-btn hh-lfc-manual-btn${info.viaManual ? ' is-done' : ''}" aria-pressed="${info.viaManual ? 'true' : 'false'}" onclick="window.hhToggleLessonManualDone && window.hhToggleLessonManualDone('${uJs}', '${lJs}')"><i class="${info.viaManual ? 'fa-solid' : 'fa-regular'} fa-circle-check" aria-hidden="true"></i> <span>${info.viaManual ? 'Marked Done (Undo)' : cardKs2 ? 'Mark Story Done' : 'Mark Lesson Done'}</span></button>
            `;
          }
        }
      };
      window.addEventListener('hh-lesson-progress-updated', () => {
        window.hhRefreshLessonFinishCard?.();
      });
    }

    if (isTrip) {
      html += `<div style="display: flex; justify-content: space-between; margin-top: 40px; padding-top: 20px; border-top: 2px solid #e2e8f0; margin-bottom: 40px;">`;
      if (currentIndex > 0) {
        const prevLesson = allUnitLessons[currentIndex - 1];
        let prevLabel = 'Previous';
        if (prevLesson?.id === 'day_0') prevLabel = 'Pre-Trip Briefing';
        else if (prevLesson?.id?.startsWith('day_')) prevLabel = `Previous Day (${prevLesson.title.split(':')[0]})`;
        else if (prevLesson?.id === 'hero_crummack') prevLabel = 'Pupil Family Hero: 2nd Lt Crummack';
        else if (prevLesson?.id?.startsWith('hero_lowry_')) prevLabel = `Previous Study: ${prevLesson.title.split('(')[0].trim()}`;
        else if (prevLesson?.id?.startsWith('hero_')) prevLabel = `Previous Hero: ${prevLesson.title.split('(')[0].trim()}`;
        html += `<button class="btn btn-secondary" data-action="render-lesson" data-index="${currentIndex - 1}"><i class="fa-solid fa-arrow-left"></i> ${prevLabel}</button>`;
      } else {
        html += `<div></div>`;
      }
      if (!isLastLesson) {
        const nextLesson = allUnitLessons[currentIndex + 1];
        let nextLabel = 'Next';
        if (nextLesson?.id === 'day_0') nextLabel = 'Pre-Trip Briefing';
        else if (nextLesson?.id?.startsWith('day_')) nextLabel = `Next Day (${nextLesson.title.split(':')[0]})`;
        else if (nextLesson?.id === 'hero_crummack') nextLabel = 'Family Hero: 2nd Lt Crummack';
        else if (nextLesson?.id?.startsWith('hero_lowry_')) nextLabel = `Home Front: ${nextLesson.title.split('(')[0].trim()}`;
        else if (nextLesson?.id?.startsWith('hero_')) nextLabel = `Local Hero: ${nextLesson.title.split('(')[0].trim()}`;
        html += `<button class="btn-pedagogy-primary" data-action="render-lesson" data-index="${currentIndex + 1}">${nextLabel} <i class="fa-solid fa-arrow-right"></i></button>`;
      } else {
        html += `<div></div>`;
      }
      html += `</div>`;
    } else {
      const nextLesson = !isLastLesson ? allUnitLessons[currentIndex + 1] : null;
      const cleanNextTitle = nextLesson
        ? String(nextLesson.title || '')
            .replace(/^(?:KT\s*\d+\.\d+\s*(?:Enquiry)?:\s*|Enquiry\s*\d+:\s*|Lesson\s*\d+:\s*)/i, '')
            .trim()
        : '';

      const leftBtnHtml =
        currentIndex > 0
          ? `<button type="button" class="btn btn-secondary" data-action="render-lesson" data-index="${currentIndex - 1}"><i class="fa-solid fa-arrow-left"></i> Previous Lesson</button>`
          : `<button type="button" class="btn btn-secondary" onclick="window.exitFullWidthToUnit && window.exitFullWidthToUnit()"><i class="fa-solid fa-arrow-left"></i> All Lessons</button>`;

      const rightBtnHtml = !isLastLesson
        ? `<button type="button" class="btn-pedagogy-primary hh-lfc-next-btn" data-action="render-lesson" data-index="${currentIndex + 1}"><span>Next Lesson${cleanNextTitle ? `: ${cleanNextTitle}` : ''}</span> <i class="fa-solid fa-arrow-right"></i></button>`
        : isKs2
          ? `<button type="button" class="btn-pedagogy-primary hh-lfc-next-btn is-complete btn-ks2-complete-unit" onclick="if(window.switchView){ window.switchView('quiz', '${unitId}'); }"><i class="fa-solid fa-trophy" style="color: #fde047;"></i> <span>Complete Unit &amp; Open Quiz Challenge</span> <i class="fa-solid fa-arrow-right"></i></button>`
          : isGCSE
            ? `<button type="button" class="btn-pedagogy-primary hh-lfc-next-btn is-complete" onclick="if(window.switchView){ window.switchView('mock-exams', '${unitId}'); }"><i class="fa-solid fa-circle-check"></i> <span>Course Complete &mdash; Start Exam Practice</span> <i class="fa-solid fa-arrow-right"></i></button>`
            : `<button type="button" class="btn-pedagogy-primary hh-lfc-next-btn is-complete" onclick="if(window.switchView){ window.switchView('interactive', '${unitId}'); }"><i class="fa-solid fa-circle-check"></i> <span>Unit Complete &mdash; Take Unit Quiz</span> <i class="fa-solid fa-arrow-right"></i></button>`;

      const completeRowHtml = compInfo.autoDone
        ? `<div class="hh-lfc-complete-row" style="display: none;"></div>`
        : `<div class="hh-lfc-complete-row">
            ${
              hasQuickCheckQuiz
                ? `<button type="button" class="hh-lfc-tool-btn hh-lfc-quickcheck-btn" onclick="window.hhJumpToLessonQuickCheck && window.hhJumpToLessonQuickCheck('${escLessonJs}')"><i class="fa-solid fa-bolt" aria-hidden="true"></i> <span>Try Quick Check</span></button>`
                : ''
            }
            <button type="button" class="hh-lfc-tool-btn hh-lfc-manual-btn${compInfo.viaManual ? ' is-done' : ''}" aria-pressed="${compInfo.viaManual ? 'true' : 'false'}" onclick="window.hhToggleLessonManualDone && window.hhToggleLessonManualDone('${escUnitJs}', '${escLessonJs}')"><i class="${compInfo.viaManual ? 'fa-solid' : 'fa-regular'} fa-circle-check" aria-hidden="true"></i> <span>${compInfo.viaManual ? 'Marked Done (Undo)' : isKs2 ? 'Mark Story Done' : 'Mark Lesson Done'}</span></button>
          </div>`;

      html += `
        <section class="hh-lesson-finish-card no-print" aria-label="End of lesson" data-unit-id="${escUnitAttr}" data-lesson-id="${escLessonAttr}" data-is-ks2="${isKs2 ? '1' : '0'}" data-has-quiz="${hasQuickCheckQuiz ? '1' : '0'}">
          <div class="hh-lfc-meta">
            <span class="hh-lfc-step">Lesson ${currentIndex + 1} of ${totalLessons}</span>
            <span class="hh-lfc-status${compInfo.done ? ' is-done' : ''}" id="hh-lfc-status" role="status" aria-live="polite">
              ${
                compInfo.done
                  ? `<i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${compInfo.label}`
                  : 'Not ticked off yet'
              }
            </span>
          </div>
          ${completeRowHtml}
          <div class="hh-lfc-actions">
            ${leftBtnHtml}
            ${rightBtnHtml}
          </div>
        </section>
      `;
    }
  }

  const activeUnitEdition = (activeUnit && activeUnit.edition) || '2026.1';
  const hubPrefix = isKs2
    ? 'HistoryStep &bull; Key Stage 2 History'
    : isKs3
      ? 'HistoryStep &bull; Key Stage 3'
      : 'GCSE History Hub';
  html += `
    <div class="lesson-footer-meta" style="text-align: center; margin-top: 50px; padding: 16px; font-size: 0.8rem; color: #475569; border-top: 1px solid #e2e8f0; font-family: 'Inter', sans-serif;">
      ${hubPrefix} &bull; Unit: ${activeUnit?.shortTitle || activeUnit?.title || unitId} &bull; Edition ${activeUnitEdition}
    </div>
  `;

  html += `</div>`; // End lesson-content wrapper

  contentArea.innerHTML = html;
  hydrateDeferredLessonImages(contentArea);

  try {
    initConsolidateStation(lesson);
    initLessonExamPractice(unitId, lesson);
    if (isKs2) {
      hydrateKs2WorkbookStation(contentArea, unitId, lesson, currentIndex);
    }
    if (!isTrip && !isKs2) {
      hydrateLessonExtensionSlots(contentArea, unitId, currentIndex);
    }
    if (unitId === 'ks3_local_history_detective' || lesson.local_workbench) {
      applyLocalHistoryTokens(contentArea);
      bindLocalHistoryCustomiserEvents(contentArea);
    }
    let laptopEnabledSaved = false;
    try {
      laptopEnabledSaved = localStorage.getItem('hh_laptop_mode_enabled') === 'true';
    } catch (_) {}
    if (typeof window === 'undefined' || window.innerWidth >= 768 || laptopEnabledSaved) {
      import('./laptop_mode.js')
        .then((m) => {
          if (typeof m.initLaptopModeForLesson === 'function') {
            m.initLaptopModeForLesson({
              container: document.getElementById('content-area') || document,
              unitData: activeUnit,
              unitId,
              lesson,
              lessonIndex: Number(window.currentLessonIndex || 0),
            });
          }
        })
        .catch(() => {});
    }
    initLessonChromeV2({
      container: contentArea,
      isOcr: false,
    });
  } catch (err) {
    console.error('Failed to initialize consolidate station:', err);
  }

  window.vocabMatchesFound = 0;
  if (window.resetVocabSelection) window.resetVocabSelection();
  setTimeout(() => {
    if (window.mermaid) {
      try {
        mermaid.init(undefined, document.querySelectorAll('.mermaid'));
      } catch (e) {
        console.error('Mermaid render error:', e);
      }
    }
    if (window.postRenderHooks) {
      window.postRenderHooks.forEach((hook) => hook());
      window.postRenderHooks = [];
    }

    // Execute pending narrative block jump if set (one-shot, immediately scrubbed from URL/sessionStorage)
    try {
      let stageToJump = null;
      if (typeof window !== 'undefined') {
        const cleanUrl = new URL(window.location.href);
        const urlStage = cleanUrl.searchParams.get('stage');
        if (urlStage) {
          stageToJump = parseInt(urlStage, 10);
          cleanUrl.searchParams.delete('stage');
          try {
            window.history.replaceState(window.history.state || {}, '', cleanUrl);
          } catch (err) {}
        }
        const pendingJump = sessionStorage.getItem('hh_pending_narrative_jump');
        if (pendingJump) {
          sessionStorage.removeItem('hh_pending_narrative_jump');
          const parsed = JSON.parse(pendingJump);
          if (parsed && parsed.stageNum) {
            stageToJump = parsed.stageNum;
          }
        }
      }
      if (stageToJump) {
        setTimeout(() => {
          if (typeof window.jumpToNarrativeBlock === 'function') {
            window.jumpToNarrativeBlock(stageToJump);
          }
        }, 150);
      }
    } catch (e) {}

    if (typeof window.renderFloatingCmeMapButton === 'function') {
      window.renderFloatingCmeMapButton();
    }

    initLessonTripMap(lesson);

    // Initialize Crummack Lesson 13 Interactive Map Pins & Paleography Features
    if (unitId === 'trip_ypres' && lesson.id === 'hero_crummack') {
      initCrummackInteractiveFeatures();
    }

    // Auto-inject read-aloud buttons into all primary source excerpt cards
    injectArchivalAudioButtons();
    runPendingQuestionDeepLink();
  }, 100);
}
export { ensureArchivalSourceProjectorStyles, openArchivalSourceProjector };

