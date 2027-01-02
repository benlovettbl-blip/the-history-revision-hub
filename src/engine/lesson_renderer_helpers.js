/**
 * src/engine/lesson_renderer_helpers.js
 *
 * Backwards-compatible barrel re-exporting all 75 lesson helper symbols
 * modularized under `src/engine/lesson/*`.
 * Importing this module also executes all top-level window global registrations
 * (e.g. `window.formatBold`, `window.assignQuestionNumbers`, `window.getGoldenSentenceExemplar`,
 * `initLessonGlobalWindowControllers()`) relied upon by modals and external surfaces.
 */

export {
  KS2_CANONICAL_UNITS,
  KS3_CANONICAL_UNITS,
  GCSE_CANONICAL_UNITS,
  OCR_GCSE_CANONICAL_UNITS,
  AQA_GCSE_CANONICAL_UNITS,
  CIE_IGCSE_CANONICAL_UNITS,
  EDEXCEL_IGCSE_CANONICAL_UNITS,
  isGCSEInteractiveUnit,
  checkIsKs2,
  checkIsKs3,
  checkIsGCSE,
  formatBold,
} from './lesson/lesson_taxonomy.js';

export {
  isPoetryOrVerse,
  parsePoetryStanzas,
  renderArchivalVerseHtml,
  renderArchivalSourceBody,
  toggleThinkDiscuss,
  jumpToNarrativeBlock,
  jumpToSpineCard,
  jumpToSourceDrawer,
  getFallbackDiscussionIdeas,
  getArchivalSourceDiscussionComponents,
  renderArchivalSourceDiscussionBox,
  isPaintingSource,
  renderTextbookSpotlightDrawers,
  injectArchivalAudioButtons,
  renderPoetryDossiersHTML,
  ensureSourceEnquiryGlobalsAndStyles,
  resolveSourceEnquiryMode,
} from './lesson/source_drawer_renderer.js';

export {
  lookupLessonVocabEntry,
  renderSpeakableVocabChipHTML,
  getGoldenSentenceExemplar,
  getOddOneOutExemplars,
  getRetrievalStarterActions,
  renderDoNowInlineTimerHTML,
  renderDoNowHeaderWithTimerHTML,
  renderDoNowTimerBarHTML,
  parseDurationMinutes,
  resolveVideoPathway,
  renderCausalDominoSpine,
  renderLessonNoteScaffold,
  renderLessonVideos,
  extractLearningObjectivesData,
  renderLearningObjectivesSidebarHTML,
  renderLearningObjectivesPanelHTML,
  renderLaunchpadInfographicPanelHTML,
  resolveDefaultVocabViewMode,
  renderVocabLaunchpadPanelHTML,
  openLessonEraAtlas,
  renderLessonLaunchpad,
} from './lesson/lesson_launchpad_and_donow.js';

export {
  getWbThinStripStylesHTML,
  cleanStemForStripSummary,
  extractEmbeddedStimulusBullets,
  decodeBasicHtmlEntities,
  parseMockSourceExtractToStimuli,
  shortenWorkbookOriginLabel,
  renderSourceUtilityTaskHTML,
  renderHistoricalInterpretationsTaskHTML,
  renderBecauseButSoTaskHTML,
  cleanSpotLabel,
  cleanSpotTitle,
  openHotspotWhiteboardModal,
  initCrummackInteractiveFeatures,
  assignQuestionNumbers,
  toggleAllAnswers,
  initLessonGlobalWindowControllers,
  WEIMAR_WORKBOOK_INTERPRETATIONS,
  buildUnifiedEdexcelSourceHeader,
  isVocabTermPresentInStimulus,
  escStimAttr,
  renderSingleStimulus,
  renderProjectorPane,
  buildFollowUpExamLayoutHTML,
  buildAqaPeelStampHTML,
  initLessonTripMap,
} from './lesson/exam_and_projector_panes.js';
