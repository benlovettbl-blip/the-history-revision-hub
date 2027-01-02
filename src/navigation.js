/**
 * Navigation & Routing Controller for GCSE History Study & Revision Portal
 */

import { appStore } from './engine/store.js';
import { state } from './state.js';
import { ensureUnitLoaded, ensureFullDatabaseLoaded } from './storage.js';
import {
  renderDashboard,
  renderInteractiveQuiz,
  renderTimeline,
  renderMindMapView,
  renderIndividualsView,
  renderBookletView,
  renderMockExamsView,
  renderLessonsView,
  renderMasterpieceView,
  renderDigitalReaderView,
  renderReadingView,
  renderMarkingView,
} from './views.js'; // Trigger HMR
import {
  isStaffModeActive,
  getUnitCatalogEntrySync as getUnitCatalogEntry,
  getUnitRuntimeSliceSync,
  ensureUnitRuntimeSlice,
} from './data/unit_runtime_loader.js';
import { hasVerifiedStaffSession } from './engine/staff_auth.js';
import { MUSEUM_UNIT_EXHIBIT_IDS } from './data/museum_v2/unit_exhibit_ids.js';
import { getStepIntoForUnit } from './data/step_into_catalog.js';
import { isPeopleStudioV2Unit, isSolemnPeopleUnit } from './data/people_v2_units.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';
import { isKs1UnitId, isKs1PortalSession, hasOnlyKs1PinnedUnits } from './utils/ks1_mode.js';
import {
  isUnitAllowedForSchool,
  isGamesHubEnabledForSchool,
  isEscapeRoomsEnabledForSchool,
  applySchoolBrandingAndNavGuards,
} from './engine/school_config.js';
import { getCanonicalUnitTitle, getSidebarUnitTitle, UNIT_TITLE_REGISTRY } from './data/unit_titles.js';
import { syncContextualPostcardsLinks } from './data/postcards_helper.js';
import {
  getCleanPathForUnit,
  getCleanPathForLesson,
  getCleanPathForReading,
  buildCleanReadingPageTitle,
  getSeoRouteForUnit,
  resolveRouteFromPathname,
  resolveReadingPathname,
  resolveUnitIdFromPathname,
  resolveUnlistedPathname,
  isSchoolsPathname,
  isPlannerPathname,
  isRecapsPathname,
  isInternationalPathname,
  isLibraryPathname,
  LIBRARY_HUB_SEO,
  SCHOOLS_SEO_PAGE,
  PLANNER_SEO_PAGE,
  RECAPS_SEO_PAGE,
  INTERNATIONAL_SEO_PAGE,
  ESCAPE_ROOMS_GALLERY_SEO,
  resolveEscapeRoomPathname,
  getEscapeRoomById,
  getEscapeRoomCleanPath,
  RESEARCH_LABS_HUB_SEO,
  getResearchLabByTabId,
  getResearchLabBySlug,
  getResearchLabCleanPath,
  resolveResearchLabPathname,
  SITE_ORIGIN,
} from './data/seo_routes.js';
import { isLessonDone, getManualDoneMap } from './engine/lesson_progress.js';
import {
  initMobileAppShell,
  syncMobileBottomNavActiveState,
  closeAnyOpenMobileModalOrDrawer,
  getPinnedUnits,
  getRecentUnits,
} from './mobile_app_shell.js';
import { getWeeklySessionCount } from './gcse_revision_store.js';

export function refreshSidebarGcseRevisePill() {
  if (typeof document === 'undefined') return;
  const pill = document.getElementById('sidebar-gcse-revise-pill');
  if (!pill) return;
  const wk = getWeeklySessionCount();
  pill.textContent = wk > 0 ? `${wk} this wk` : 'Guided';
}

export async function openGcseGuidedRevision(rawUnitId = null, options = {}) {
  if (typeof document === 'undefined') return;
  const sidebar = document.getElementById('app-sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  if (window.innerWidth < 933 && sidebar) {
    sidebar.classList.remove('mobile-open');
    overlay?.classList.remove('active');
  }
  const targetUnit =
    rawUnitId ||
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    'edexcel_medicine';
  const { launchGuidedRevisionSession } = await import('./gcse_guided_revision.js');
  const userOnComplete = typeof options.onComplete === 'function' ? options.onComplete : null;
  await launchGuidedRevisionSession(targetUnit, {
    ...(options || {}),
    onComplete: () => {
      refreshSidebarGcseRevisePill();
      if (userOnComplete) userOnComplete();
    },
  });
}

if (typeof window !== 'undefined') {
  window.hhOpenGcseGuidedRevision = openGcseGuidedRevision;
  window.hhRefreshGcseRevisePill = refreshSidebarGcseRevisePill;
}

export async function jumpToKeyIndividual(...args) {
  const mod = await import('./key_individuals.js');
  return mod.jumpToKeyIndividual(...args);
}

let lastConsumedRecapKey = '';

const DEFAULT_DOCUMENT_TITLE =
  'HistoryStep | UK KS2, KS3 & GCSE History Revision';
const DEFAULT_META_DESCRIPTION =
  'Interactive UK History learning and revision platform for Key Stage 2, Key Stage 3, and GCSE History (Edexcel, AQA & OCR)—featuring primary sources, studio audio read-alouds, retrieval quizzes, and revision games.';

function syncDynamicSeoMetadata(viewName, unitId, options = {}) {
  if (typeof document === 'undefined') return;
  const isSchools = viewName === 'schools';
  const isPlanner = viewName === 'planner';
  const isRecaps = viewName === 'recaps';
  const isInternational =
    isSchools &&
    Boolean(
      options?.internationalRoute ||
        (!options?.forceSchoolsPath &&
          typeof window !== 'undefined' &&
          isInternationalPathname(window.location.pathname)),
    );
  const isLibrary = viewName === 'library';
  const isEscapeGallery = viewName === 'escape-rooms';
  const isResearchLabs = viewName === 'research-labs';
  const activeEscape =
    viewName === 'arcade' && options?.game ? getEscapeRoomById(options.game) : null;
  const activeResearchLab =
    isResearchLabs && options?.lab && options.lab !== 'overview'
      ? getResearchLabByTabId(options.lab) || getResearchLabBySlug(options.lab)
      : null;
  const route =
    !isSchools &&
    !isPlanner &&
    !isRecaps &&
    !isEscapeGallery &&
    !isResearchLabs &&
    !activeEscape &&
    viewName !== 'dashboard' &&
    unitId
      ? getSeoRouteForUnit(unitId)
      : null;
  const nextTitle = isPlanner
    ? PLANNER_SEO_PAGE.seoTitle
    : isRecaps
      ? RECAPS_SEO_PAGE.seoTitle
      : isInternational
    ? INTERNATIONAL_SEO_PAGE.seoTitle
    : isSchools
      ? SCHOOLS_SEO_PAGE.seoTitle
    : isEscapeGallery
      ? ESCAPE_ROOMS_GALLERY_SEO.seoTitle
      : isResearchLabs
        ? activeResearchLab
          ? activeResearchLab.seoTitle
          : RESEARCH_LABS_HUB_SEO.seoTitle
        : activeEscape
          ? activeEscape.seoTitle
          : route
            ? route.seoTitle
            : DEFAULT_DOCUMENT_TITLE;
  const nextDesc = isPlanner
    ? PLANNER_SEO_PAGE.metaDescription
    : isRecaps
      ? RECAPS_SEO_PAGE.metaDescription
      : isInternational
    ? INTERNATIONAL_SEO_PAGE.metaDescription
    : isSchools
      ? SCHOOLS_SEO_PAGE.metaDescription
    : isEscapeGallery
      ? ESCAPE_ROOMS_GALLERY_SEO.metaDescription
      : isResearchLabs
        ? activeResearchLab
          ? activeResearchLab.metaDescription
          : RESEARCH_LABS_HUB_SEO.metaDescription
        : activeEscape
          ? activeEscape.metaDescription
          : route
            ? route.metaDescription
            : DEFAULT_META_DESCRIPTION;
  const nextCanonical = isPlanner
    ? `${SITE_ORIGIN}/${PLANNER_SEO_PAGE.slug}/`
    : isRecaps
      ? `${SITE_ORIGIN}/${RECAPS_SEO_PAGE.slug}/`
      : isInternational
    ? `${SITE_ORIGIN}/${INTERNATIONAL_SEO_PAGE.slug}/`
    : isSchools
      ? `${SITE_ORIGIN}/schools/`
    : isEscapeGallery
      ? `${SITE_ORIGIN}/escape-rooms/`
      : isLibrary
        ? `${SITE_ORIGIN}/library/`
        : isResearchLabs
        ? `${SITE_ORIGIN}${activeResearchLab ? getResearchLabCleanPath(activeResearchLab) : '/research-labs/'}`
        : activeEscape
          ? `${SITE_ORIGIN}${getEscapeRoomCleanPath(activeEscape)}`
          : route
            ? `${SITE_ORIGIN}/${route.slug}/`
            : `${SITE_ORIGIN}/`;

  document.title = nextTitle;
  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) descEl.setAttribute('content', nextDesc);
  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.setAttribute('href', nextCanonical);
}

function isKs2UnitIdentifier(unitId, unitData = {}) {
  return Boolean(
    unitData?.is_ks2 ||
      unitData?.keyStage === 'KS2' ||
      unitData?.key_stage === 'KS2' ||
      String(unitId || unitData?.id || '').toLowerCase().startsWith('ks2_'),
  );
}

export function syncKs2PortalState(unitId = null, unitData = null, viewName = null) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const urlParams = new URLSearchParams(window.location.search);
  const portalParam = (urlParams.get('portal') || '').toLowerCase();
  const isKs1OrKs2Portal = portalParam === 'ks1' || portalParam === 'ks2';
  const isLockedFlag =
    urlParams.get('locked') === 'true' ||
    urlParams.get('mode') === 'pupil' ||
    urlParams.get('safeguard') === 'true';
  const isLockedKs1 = portalParam === 'ks1' && isLockedFlag;
  const isLockedKs2 = portalParam === 'ks2' && isLockedFlag;

  if (isKs1OrKs2Portal) {
    try {
      sessionStorage.setItem('hh_portal', portalParam);
    } catch (e) {}
  } else if (!isLockedKs2 && !isLockedKs1) {
    try {
      sessionStorage.removeItem('hh_portal');
    } catch (e) {}
  }

  const activeView = viewName || appStore.state.currentView || state.currentView || urlParams.get('view') || 'dashboard';
  const isGlobalHubView =
    activeView === 'dashboard' ||
    activeView === 'schools' ||
    activeView === 'planner' ||
    activeView === 'recaps' ||
    activeView === 'curriculum' ||
    activeView === 'department-portal' ||
    activeView === 'competitions' ||
    activeView === 'library' ||
    activeView === 'masterpiece' ||
    activeView === 'research-labs' ||
    activeView === 'escape-rooms' ||
    activeView === 'step-into';

  const rawUnitParam = isGlobalHubView
    ? null
    : unitId || urlParams.get('unit') || state.selectedUnitId || window.currentUnitId;
  const isGlobalMuseumAll =
    activeView === 'museum' && (!rawUnitParam || String(rawUnitParam).toLowerCase() === 'all');
  const unitParam = isGlobalMuseumAll || String(rawUnitParam || '').toLowerCase() === 'all' ? null : rawUnitParam;
  const resolvedData =
    isGlobalHubView || isGlobalMuseumAll || !unitParam
      ? {}
      : unitData || state.activeUnitData || window.currentUnitData || {};

  const isKs1UnitContext = Boolean(
    isLockedKs1 ||
      (portalParam === 'ks1' && activeView === 'dashboard') ||
      (!isGlobalHubView && !isGlobalMuseumAll && isKs1UnitId(unitParam, resolvedData)),
  );
  const isKs2UnitContext = Boolean(
    !isKs1UnitContext &&
      (isLockedKs2 ||
        (portalParam === 'ks2' && activeView === 'dashboard') ||
        (!isGlobalHubView && !isGlobalMuseumAll && isKs2UnitIdentifier(unitParam, resolvedData))),
  );

  if (document.body) {
    document.body.classList.toggle('ks1-mode-active', isKs1UnitContext);
    document.body.classList.toggle('ks2-mode-active', isKs2UnitContext);
  }

  // Keep search bar placeholder contextual when inside a KS2 unit, normal everywhere else
  const activeKs2Id = unitParam || (resolvedData && resolvedData.id) || '';
  const ks2PillHints = {
    ks2_stone_to_iron_age: 'Search Stone Age...',
    ks2_romans: 'Search Romans...',
    ks2_anglo_saxons_vikings: 'Search Saxons...',
    ks2_ancient_egypt: 'Search Egypt...',
    ks2_ancient_greece: 'Search Greece...',
    ks2_early_islamic_baghdad: 'Search Baghdad...',
    ks2_maya_civilisation: 'Search Maya...',
    ks2_kingdom_of_benin: 'Search Benin...',
    ks2_victorian_britain: 'Search Victorians...',
    ks2_crime_and_punishment: 'Search Crime & Law...',
    ks2_local_history_detective: 'Search Local History...',
  };
  const ks2ModalHints = {
    ks2_stone_to_iron_age: 'Search Stonehenge, Skara Brae, Bronze Age, Hillforts...',
    ks2_romans: 'Search Romans, Celts, Boudicca, Hadrian...',
    ks2_anglo_saxons_vikings: 'Search Saxons, Vikings, Sutton Hoo, Alfred...',
    ks2_ancient_egypt: 'Search Nile, Pyramids, Hieroglyphs, Tutankhamun...',
    ks2_ancient_greece: 'Search Athens, Sparta, Olympics, Alexander...',
    ks2_early_islamic_baghdad: 'Search Baghdad, House of Wisdom, Silk Road, Astrolabe...',
    ks2_maya_civilisation: 'Search Tikal, Palenque, Maya Glyphs, Cacao, Chichén Itzá...',
    ks2_kingdom_of_benin: 'Search Oba Ewuare, Benin Bronzes, Queen Idia, Iya Walls...',
    ks2_victorian_britain: 'Search Victoria, Brunel, Workhouses, Barnardo, Crystal Palace...',
    ks2_crime_and_punishment: 'Search Wergild, Magna Carta, Guy Fawkes, Peelers, DNA...',
    ks2_local_history_detective: 'Search Place-Names, OS Maps, Census, Postboxes, Memorials...',
  };
  const ks2SearchPillHint = ks2PillHints[activeKs2Id] || 'Search WWII...';
  const ks2SearchModalHint = ks2ModalHints[activeKs2Id] || 'Search WWII topics, evacuees, Blitz...';
  const searchPlaceholder = document.querySelector('#header-search-bar .search-placeholder');
  if (searchPlaceholder) {
    searchPlaceholder.textContent = isKs2UnitContext
      ? ks2SearchPillHint
      : 'Search hub...';
  }
  const searchModalInput = document.getElementById('keyword-search-input');
  if (searchModalInput) {
    searchModalInput.placeholder = isKs2UnitContext
      ? ks2SearchModalHint
      : 'Search keywords, lessons, concepts...';
  }

  updateHeaderBackBtn(activeView);

  const footer = document.getElementById('app-global-footer');
  if (footer) footer.style.display = isKs2UnitContext ? 'none' : '';

  return isKs2UnitContext;
}
window.syncKs2PortalState = syncKs2PortalState;

export function getUnitData(unitId) {
  const id =
    unitId ||
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId) ||
    (appStore && appStore.state && appStore.state.selectedUnitId);
  if (!id) {
    return (
      state.activeUnitData ||
      (typeof window !== 'undefined' && window.currentUnitData) ||
      {}
    );
  }
  if (
    state.selectedUnitId === id &&
    state.activeUnitData &&
    Array.isArray(state.activeUnitData.lessons)
  ) {
    return state.activeUnitData;
  }
  if (
    typeof window !== 'undefined' &&
    window.currentUnitId === id &&
    window.currentUnitData &&
    Array.isArray(window.currentUnitData.lessons)
  ) {
    return window.currentUnitData;
  }
  if (state.db && state.db[id]) {
    const payload = state.db[id];
    return payload.data || (payload.lessons ? payload : {});
  }
  return (
    state.activeUnitData ||
    (typeof window !== 'undefined' && window.currentUnitData) ||
    {}
  );
}
if (typeof window !== 'undefined') {
  window.getUnitData = getUnitData;
}

export function saveUnitReturnOrigin(customOrigin = null) {
  if (typeof window === 'undefined') return;
  const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;

  if (window.history && typeof window.history.replaceState === 'function') {
    try {
      const extraHistory = {};
      if (
        (window.currentView === 'timeline' || customOrigin?.view === 'timeline') &&
        typeof (customOrigin?.timelineMilestoneIdx ?? window._cmeActiveMilestoneIdx) === 'number'
      ) {
        extraHistory.timelineMilestoneIdx =
          customOrigin?.timelineMilestoneIdx ?? window._cmeActiveMilestoneIdx;
      }
      window.history.replaceState(
        { ...(window.history.state || {}), scrollY: currentScroll, ...extraHistory },
        '',
        window.location.href,
      );
    } catch (e) {}
  }

  if (customOrigin && typeof customOrigin === 'object') {
    window._unitReturnOrigin = {
      scrollY: currentScroll,
      ...customOrigin,
    };
    window._unitReturnOriginSavedTs = Date.now();
    window._unitReturnOriginCustomTs = Date.now();
    return;
  }

  if (
    window._unitReturnOrigin &&
    window._unitReturnOriginCustomTs &&
    Date.now() - window._unitReturnOriginCustomTs < 140
  ) {
    return;
  }

  const activeView =
    window.currentView ||
    (appStore && appStore.state && appStore.state.currentView) ||
    state.currentView ||
    'dashboard';
  const activeUnit =
    window.currentUnitId ||
    state.selectedUnitId ||
    (appStore && appStore.state && appStore.state.selectedUnitId);

  if (
    activeView === 'lessons' &&
    typeof window.currentLessonIndex === 'number' &&
    window.currentLessonIndex >= 0 &&
    activeUnit
  ) {
    const uData = getUnitData(activeUnit);
    const lessonsList = (uData && (uData.lessons || uData.subtopics)) || [];
    const lesson = lessonsList[window.currentLessonIndex] || null;
    const shortLabel =
      (lesson?.title?.match(/^(KT\s*\d+\.\d+|Lesson\s*\d+|Enquiry\s*\d+)/i)?.[0]) || 'Lesson';
    window._unitReturnOrigin = {
      view: 'lessons',
      unitId: activeUnit,
      lessonIndex: window.currentLessonIndex,
      slug: lesson?.slug || null,
      shortLabel,
      scrollY: currentScroll,
    };
    window._unitReturnOriginSavedTs = Date.now();
  } else if (activeView === 'timeline' && activeUnit) {
    window._unitReturnOrigin = {
      view: 'timeline',
      unitId: activeUnit,
      timelineMilestoneIdx: window._cmeActiveMilestoneIdx ?? 0,
      shortLabel: String(activeUnit || '').startsWith('ks2_') ? 'Story Timeline' : 'Timeline',
      scrollY: currentScroll,
    };
    window._unitReturnOriginSavedTs = Date.now();
  } else if (activeView === 'dashboard') {
    window._unitReturnOrigin = {
      view: 'dashboard',
      unitId: null,
      shortLabel: 'Dashboard',
      scrollY: currentScroll,
    };
    window._unitReturnOriginSavedTs = Date.now();
  } else if (activeView === 'escape-rooms') {
    window._unitReturnOrigin = {
      view: 'escape-rooms',
      unitId: null,
      shortLabel: 'Research Labs',
      scrollY: currentScroll,
    };
    window._unitReturnOriginSavedTs = Date.now();
  } else if (activeView === 'lessons' && activeUnit) {
    window._unitReturnOrigin = null;
  }
}
if (typeof window !== 'undefined') {
  window.saveUnitReturnOrigin = saveUnitReturnOrigin;
}

export function getReturnOriginLabel(unitId, fallback = 'Unit Overview') {
  const targetUnit =
    unitId ||
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId);
  const currentActiveView =
    appStore.state.currentView ||
    state.currentView ||
    (typeof window !== 'undefined' && window.currentView) ||
    '';
  const orig = typeof window !== 'undefined' ? window._unitReturnOrigin : null;
  if (
    orig &&
    orig.shortLabel &&
    orig.view !== currentActiveView &&
    (orig.unitId === targetUnit || orig.view === 'dashboard' || orig.view === 'escape-rooms')
  ) {
    return 'Back to ' + orig.shortLabel;
  }
  return fallback;
}
if (typeof window !== 'undefined') {
  window.getReturnOriginLabel = getReturnOriginLabel;
}

function restoreSavedScrollPosition(yVal) {
  if (typeof window === 'undefined') return;
  const targetTop = Math.max(0, Number(yVal) || 0);
  const applyScroll = () => {
    const docEl = document.documentElement;
    const prevBehavior = docEl ? docEl.style.scrollBehavior : '';
    if (docEl) docEl.style.scrollBehavior = 'auto';
    try {
      window.scrollTo({ top: targetTop, left: 0, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, targetTop);
    }
    if (docEl) {
      docEl.scrollTop = targetTop;
      docEl.style.scrollBehavior = prevBehavior;
    }
    if (document.body) document.body.scrollTop = targetTop;
  };
  requestAnimationFrame(() => {
    applyScroll();
    requestAnimationFrame(applyScroll);
  });
  setTimeout(applyScroll, 150);
  setTimeout(applyScroll, 280);
}

export function returnToSavedOrigin(unitId) {
  const targetUnit =
    unitId ||
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId);

  const currentActiveView =
    appStore.state.currentView ||
    state.currentView ||
    (typeof window !== 'undefined' && window.currentView) ||
    '';
  const origRef = typeof window !== 'undefined' ? window._unitReturnOrigin : null;
  if (
    origRef &&
    origRef.view !== currentActiveView &&
    (origRef.unitId === targetUnit || origRef.view === 'dashboard' || origRef.view === 'escape-rooms')
  ) {
    const orig = { ...origRef };
    window._unitReturnOrigin = null;
    window._unitReturnOriginCustomTs = 0;

    if (orig.view === 'dashboard') {
      switchView('dashboard', null, false, { returningToOrigin: true });
      return true;
    }

    if (orig.view === 'escape-rooms') {
      switchView('escape-rooms', null, false, { returningToOrigin: true });
      return true;
    }

    if (orig.view === 'lessons' && typeof orig.lessonIndex === 'number') {
      window._suppressLessonAutoScrollTop = true;
      switchView('lessons', orig.unitId, false, {
        skipScrollToTop: true,
        returningToOrigin: true,
      }).then(() => {
        if (typeof window.renderLessonByIndex === 'function') {
          window.renderLessonByIndex(orig.lessonIndex);
        } else if (typeof window.viewLessonDetail === 'function') {
          window.viewLessonDetail(orig.lessonIndex);
        }
        window._suppressLessonAutoScrollTop = false;
        updateHeaderBackBtn('lessons');
        restoreSavedScrollPosition(orig.scrollY || 0);
      });
      return true;
    }

    if (orig.view === 'timeline') {
      window._cmeRestoreMilestoneIdx = orig.timelineMilestoneIdx ?? 0;
      switchView('timeline', orig.unitId, false, {
        skipScrollToTop: Boolean(orig.scrollY),
        returningToOrigin: true,
      }).then(() => {
        updateHeaderBackBtn('timeline');
        restoreSavedScrollPosition(orig.scrollY || 0);
      });
      return true;
    }
  }

  if (typeof window !== 'undefined') {
    window._unitReturnOrigin = null;
    window.currentLessonIndex = null;
  }
  switchView('lessons', targetUnit);
  return false;
}
if (typeof window !== 'undefined') {
  window.returnToSavedOrigin = returnToSavedOrigin;
}

export function updateHeaderBackBtn(explicitView = null) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const backBtn = document.getElementById('header-back-btn');
  const mobileBrand = document.getElementById('header-mobile-brand');
  const appHeader = document.querySelector('.app-header');
  if (!backBtn) return;

  const activeView =
    explicitView ||
    window.currentView ||
    (appStore && appStore.state && appStore.state.currentView) ||
    state.currentView ||
    'dashboard';
  const activeUnit =
    state.selectedUnitId ||
    window.currentUnitId ||
    (appStore && appStore.state && appStore.state.selectedUnitId);

  const urlParams = new URLSearchParams(window.location.search);
  const isLocked =
    urlParams.get('locked') === 'true' ||
    urlParams.get('mode') === 'pupil' ||
    urlParams.get('safeguard') === 'true';

    const isInsideActiveLesson =
    activeView === 'lessons' &&
    typeof window.currentLessonIndex === 'number' &&
    window.currentLessonIndex >= 0;

  if (
    isInsideActiveLesson &&
    activeUnit &&
    typeof sessionStorage !== 'undefined' &&
    !window._suppressLessonAutoScrollTop
  ) {
    // Save reading scroll slot helper on window
    window.__hhActiveLessonKey = `${activeUnit}__${window.currentLessonIndex}`;
  }

  const isUnitOverview = activeView === 'lessons' && !isInsideActiveLesson;

  if (isInsideActiveLesson && activeUnit) {
    window.hhRecordLastLesson?.({
      unitId: activeUnit,
      lessonIndex: window.currentLessonIndex,
    });
  }

  window.__hhLastCommittedNav = {
    view: activeView,
    unitId: activeUnit || null,
    lessonIndex: isInsideActiveLesson ? window.currentLessonIndex : null,
    href: window.location.href,
  };
  syncMobileBottomNavActiveState(activeView);
  if (appHeader) {
    appHeader.classList.toggle('is-unit-overview', Boolean(isUnitOverview));
  }

  if (activeView === 'dashboard' || (isUnitOverview && isLocked)) {
    backBtn.style.display = 'none';
    if (appHeader) appHeader.classList.remove('has-back-btn');
    if (mobileBrand) mobileBrand.style.display = '';
    return;
  }

  backBtn.style.display = 'flex';
  if (appHeader) appHeader.classList.add('has-back-btn');
  if (mobileBrand && window.innerWidth < 933) {
    mobileBrand.style.display = 'none';
  }

  let labelText = 'Dashboard';
  if (isInsideActiveLesson) {
    if (
      activeUnit &&
      window._unitReturnOrigin &&
      window._unitReturnOrigin.view === 'timeline' &&
      window._unitReturnOrigin.unitId === activeUnit
    ) {
      labelText = getReturnOriginLabel(activeUnit, 'Unit Overview');
    } else {
      labelText = 'Unit Overview';
    }
  } else if (isUnitOverview) {
    labelText = 'Dashboard';
  } else if (
    activeUnit &&
    (activeView === 'timeline' ||
      activeView === 'individuals' ||
      activeView === 'mock-exams' ||
      activeView === 'exam-practice' ||
      activeView === 'exam-trainer' ||
      activeView === 'reading' ||
      activeView === 'guided-reading' ||
      activeView === 'interactive' ||
      activeView === 'arcade' ||
      activeView === 'marking' ||
      activeView === 'answers' ||
      activeView === 'reader' ||
      activeView === 'decisions' ||
      activeView === 'taboo')
  ) {
    labelText = getReturnOriginLabel(activeUnit, 'Unit Overview');
  } else {
    labelText = 'Dashboard';
  }

  const labelSpan = backBtn.querySelector('span');
  if (labelSpan) {
    labelSpan.textContent = labelText;
  } else {
    backBtn.innerHTML = `<i class="fa-solid fa-arrow-left"></i> <span>${labelText}</span>`;
  }
  backBtn.title = `← ${labelText}`;
}
if (typeof window !== 'undefined') {
  window.updateHeaderBackBtn = updateHeaderBackBtn;
}

window.handleHeaderBackClick = function () {
  const activeView =
    window.currentView ||
    appStore.state.currentView ||
    state.currentView ||
    'dashboard';
  const activeUnit =
    state.selectedUnitId ||
    window.currentUnitId ||
    (appStore && appStore.state && appStore.state.selectedUnitId);

    const isInsideActiveLesson =
    activeView === 'lessons' &&
    typeof window.currentLessonIndex === 'number' &&
    window.currentLessonIndex >= 0;

  if (
    isInsideActiveLesson &&
    activeUnit &&
    typeof sessionStorage !== 'undefined' &&
    !window._suppressLessonAutoScrollTop
  ) {
    // Save reading scroll slot helper on window
    window.__hhActiveLessonKey = `${activeUnit}__${window.currentLessonIndex}`;
  }

  if (isInsideActiveLesson && activeUnit) {
    if (
      window._unitReturnOrigin &&
      window._unitReturnOrigin.view === 'timeline' &&
      window._unitReturnOrigin.unitId === activeUnit
    ) {
      returnToSavedOrigin(activeUnit);
      return;
    }
    window._unitReturnOrigin = null;
    window.currentLessonIndex = null;
    switchView('lessons', activeUnit);
    return;
  }

  if (
    activeUnit &&
    (activeView === 'timeline' ||
      activeView === 'individuals' ||
      activeView === 'mock-exams' ||
      activeView === 'exam-practice' ||
      activeView === 'exam-trainer' ||
      activeView === 'reading' ||
      activeView === 'guided-reading' ||
      activeView === 'interactive' ||
      activeView === 'arcade' ||
      activeView === 'marking' ||
      activeView === 'answers' ||
      activeView === 'reader' ||
      activeView === 'decisions' ||
      activeView === 'taboo')
  ) {
    returnToSavedOrigin(activeUnit);
    return;
  }

  window._unitReturnOrigin = null;
  window.currentLessonIndex = null;
  switchView('dashboard');
};

// Subscribe to state changes to handle DOM updates independently of the router
export function initNavigationUI() {
  initMobileAppShell();

  const initialBackBtn = document.getElementById('header-back-btn');
  if (initialBackBtn) {
    initialBackBtn.onclick = (e) => {
      e.preventDefault();
      window.handleHeaderBackClick();
    };
  }

  if (typeof window !== 'undefined' && !window.__hhNavPopstateBound) {
    window.__hhNavPopstateBound = true;

    // Seed clean back-stack on cold-boot deep links so Android Back steps Lesson -> Unit -> Home instead of exiting app
    setTimeout(() => {
      try {
        const params = new URLSearchParams(window.location.search || '');
        const isLockedBoot =
          params.get('locked') === 'true' ||
          params.get('mode') === 'pupil' ||
          params.get('safeguard') === 'true';
        const curView = window.currentView || appStore.state.currentView || state.currentView || 'dashboard';
        const curUnit = state.selectedUnitId || window.currentUnitId || null;
        const curLesson =
          curView === 'lessons' && typeof window.currentLessonIndex === 'number' && window.currentLessonIndex >= 0
            ? window.currentLessonIndex
            : null;

        if (
          !isLockedBoot &&
          curView !== 'dashboard' &&
          typeof sessionStorage !== 'undefined' &&
          !sessionStorage.getItem('hh_backstack_seeded')
        ) {
          sessionStorage.setItem('hh_backstack_seeded', '1');
          const activeHref = window.location.href;
          const activeState = {
            ...(window.history.state || {}),
            hhNav: true,
            view: curView,
            unit: curUnit,
            unitId: curUnit,
            lessonIndex: curLesson !== null ? curLesson : undefined,
            opts: curLesson !== null ? { lessonIndex: curLesson } : {},
          };

          window.history.replaceState(
            { hhNav: true, view: 'dashboard', unit: null, unitId: null, opts: {}, scrollY: 0 },
            '',
            '/',
          );
          if (curLesson !== null && curUnit) {
            const unitPath = getCleanPathForUnit(curUnit) || `/?view=lessons&unit=${curUnit}`;
            window.history.pushState(
              { hhNav: true, view: 'lessons', unit: curUnit, unitId: curUnit, opts: {}, scrollY: 0 },
              '',
              unitPath,
            );
          }
          window.history.pushState(activeState, '', activeHref);
        }
      } catch (err) {}
    }, 320);

    window.addEventListener('popstate', (e) => {
      if (typeof window.__hhFlushDraftState === 'function') {
        window.__hhFlushDraftState();
      }
      if (window.__hhSuppressPopstateOnce) {
        window.__hhSuppressPopstateOnce = false;
        e.stopImmediatePropagation();
        return;
      }

      const prevNav = window.__hhLastCommittedNav ? { ...window.__hhLastCommittedNav } : null;
      const poppedState = e.state || {};

      // 1. Always close any open modal or mobile drawer first before navigating back
      const modalCloseResult = closeAnyOpenMobileModalOrDrawer();
      const didCloseLayer =
        typeof modalCloseResult === 'object' ? Boolean(modalCloseResult.closed) : Boolean(modalCloseResult);
      const layerHadHistoryEntry =
        typeof modalCloseResult === 'object' ? Boolean(modalCloseResult.hadHistoryEntry) : Boolean(poppedState.hhModal);
      if (didCloseLayer) {
        e.stopImmediatePropagation();
        if (!layerHadHistoryEntry && prevNav) {
          try {
            window.history.pushState(
              {
                hhNav: true,
                view: prevNav.view,
                unit: prevNav.unitId,
                unitId: prevNav.unitId,
                lessonIndex: prevNav.lessonIndex ?? undefined,
                opts: prevNav.lessonIndex !== null ? { lessonIndex: prevNav.lessonIndex } : {},
                scrollY: window.scrollY || 0,
              },
              '',
              prevNav.href || window.location.href,
            );
          } catch (err) {}
        }
        return;
      }

      // 2. Handle in-page anchor hash jumps cleanly (any valid #id present in the active view)
      if (window.location.hash && /^#[A-Za-z][\w-]*$/.test(window.location.hash)) {
        const sameRoute =
          !prevNav ||
          (() => {
            try {
              const prevUrl = new URL(prevNav.href || window.location.href, window.location.origin);
              return prevUrl.pathname === window.location.pathname && prevUrl.search === window.location.search;
            } catch (_) {
              return true;
            }
          })();
        if (sameRoute) {
          const targetEl = document.getElementById(window.location.hash.slice(1));
          if (targetEl) {
            e.stopImmediatePropagation();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
      }

      e.stopImmediatePropagation();

      const currentUrlParams = new URLSearchParams(window.location.search);
      const popEscape = resolveEscapeRoomPathname(window.location.pathname);
      const popResearchLab = popEscape ? null : resolveResearchLabPathname(window.location.pathname);
      const popReading =
        popEscape || popResearchLab
          ? null
          : resolveReadingPathname(window.location.pathname, state.db || null);
      const popRoute =
        popEscape || popResearchLab || popReading
          ? null
          : resolveRouteFromPathname(window.location.pathname);
      const pathUnit = popEscape?.item
        ? popEscape.item.defaultUnitId
        : popReading
          ? popReading.unitId
          : popRoute
            ? popRoute.unitId
            : resolveUnitIdFromPathname(window.location.pathname);
      const pathIsSchools = isSchoolsPathname(window.location.pathname);
      const pathIsPlanner = isPlannerPathname(window.location.pathname);
      const pathIsRecaps = isRecapsPathname(window.location.pathname);
      const pathIsLibrary = !popReading && isLibraryPathname(window.location.pathname);
      const pathUnlisted = resolveUnlistedPathname(window.location.pathname);
      const urlView =
        currentUrlParams.get('view') ||
        (popEscape
          ? popEscape.isGallery
            ? 'escape-rooms'
            : 'arcade'
          : popResearchLab
            ? 'research-labs'
            : popReading
              ? 'reading'
              : pathIsLibrary
                ? 'library'
                : pathIsPlanner
                  ? 'planner'
                  : pathIsRecaps
                    ? 'recaps'
                    : pathIsSchools
                      ? 'schools'
                      : pathUnlisted || null);
      const urlUnit = currentUrlParams.get('unit') || pathUnit;
      const urlLesson = currentUrlParams.get('lesson') ?? (popRoute ? popRoute.lessonSlug : null);
      const targetScrollY = typeof poppedState.scrollY === 'number' ? poppedState.scrollY : 0;

      let targetView = poppedState.view || urlView || (urlUnit ? 'lessons' : 'dashboard');
      let targetUnit =
        poppedState.unitId !== undefined
          ? poppedState.unitId
          : poppedState.unit !== undefined
            ? poppedState.unit
            : urlUnit;
      const targetOpts =
        poppedState.opts && typeof poppedState.opts === 'object'
          ? { ...poppedState.opts }
          : popEscape?.item
            ? { game: popEscape.item.id, lessonScope: 'all' }
            : popReading && typeof popReading.readingIndex === 'number'
              ? { readingIndex: popReading.readingIndex }
              : {};
      if (targetView === 'research-labs') {
        targetOpts.lab = currentUrlParams.get('lab') || targetOpts.lab || popResearchLab?.labSlug || '';
        targetOpts.caseId = currentUrlParams.get('case') || targetOpts.caseId || '';
        if (targetOpts.caseId) {
          targetOpts.fromUrlBoot = true;
        }
      }

      // 3. Enforce hierarchical step-back: Lesson -> Unit Overview -> Home Dashboard
      if (
        prevNav &&
        prevNav.view === 'lessons' &&
        typeof prevNav.lessonIndex === 'number' &&
        prevNav.lessonIndex >= 0 &&
        prevNav.unitId &&
        targetView === 'dashboard'
      ) {
        const stepUnit = prevNav.unitId;
        window.currentLessonIndex = null;
        window._unitReturnOrigin = null;
        const unitOverviewUrl = getCleanPathForUnit(stepUnit) || `/?view=lessons&unit=${stepUnit}`;
        try {
          window.history.pushState(
            { hhNav: true, view: 'lessons', unit: stepUnit, unitId: stepUnit, opts: {}, scrollY: 0 },
            '',
            unitOverviewUrl,
          );
        } catch (err) {}
        switchView('lessons', stepUnit, true);
        return;
      }

      if (targetView === 'timeline' && typeof poppedState.timelineMilestoneIdx === 'number') {
        window._cmeRestoreMilestoneIdx = poppedState.timelineMilestoneIdx;
      }

      if (targetScrollY > 0) {
        window._suppressLessonAutoScrollTop = true;
      }

      switchView(targetView, targetUnit, true, { ...targetOpts, skipScrollToTop: true }).then(async () => {
        const unitDataObj = getUnitData(targetUnit);
        let lessonIdx = null;
        if (typeof poppedState.lessonIndex === 'number' && poppedState.lessonIndex >= 0) {
          lessonIdx = poppedState.lessonIndex;
        } else if (typeof targetOpts.lessonIndex === 'number' && targetOpts.lessonIndex >= 0) {
          lessonIdx = targetOpts.lessonIndex;
        } else if (urlLesson !== null && String(urlLesson).trim() !== '' && unitDataObj && Array.isArray(unitDataObj.lessons)) {
          const rawStr = String(urlLesson).trim().toLowerCase();
          const hasZero = Boolean(
            unitDataObj.lessons[0] &&
              (unitDataObj.lessons[0].id === 'lesson_0' ||
                (unitDataObj.lessons[0].title && unitDataObj.lessons[0].title.includes('KT 1.0'))),
          );
          if (/^\d+$/.test(rawStr)) {
            const num = parseInt(rawStr, 10);
            lessonIdx = hasZero ? num : Math.max(0, num - 1);
          } else {
            const found = unitDataObj.lessons.findIndex(
              (l) =>
                (l.slug && l.slug.toLowerCase() === rawStr) ||
                (l.id && l.id.toLowerCase() === rawStr),
            );
            if (found !== -1) lessonIdx = found;
          }
        }

        if (targetView === 'lessons') {
          if (lessonIdx !== null && lessonIdx >= 0) {
            if (window.currentLessonIndex !== lessonIdx) {
              if (typeof window.renderLessonByIndex === 'function') {
                await window.renderLessonByIndex(lessonIdx, true);
              } else if (typeof window.viewLessonDetail === 'function') {
                await window.viewLessonDetail(lessonIdx, null, true);
              }
            }
            window.currentLessonIndex = lessonIdx;
          } else {
            const wasInLesson = typeof window.currentLessonIndex === 'number';
            window.currentLessonIndex = null;
            window._unitReturnOrigin = null;
            if (wasInLesson) {
              renderLessonsView();
            }
          }
          updateHeaderBackBtn('lessons');
        } else {
          window.currentLessonIndex = null;
          updateHeaderBackBtn(targetView);
        }

        window._suppressLessonAutoScrollTop = false;
        restoreSavedScrollPosition(targetScrollY);
      });
    });
  }

  appStore.subscribe('currentView', (viewName) => {
    if (typeof window !== 'undefined') {
      window.currentView = viewName;
    }
    syncKs2PortalState(state.selectedUnitId || window.currentUnitId, state.activeUnitData, viewName);
    updateHeaderBackBtn(viewName);
    syncMobileBottomNavActiveState(viewName);

    // Header Right
    const headerRight = document.querySelector('.header-right');
    if (headerRight) {
      headerRight.innerHTML = '';
      headerRight.style.display = 'none';
    }

    // Manage Breadcrumbs
    updateBreadcrumbs();

    // Update active sidebar nav
    document.querySelectorAll('.sidebar-nav .nav-item').forEach((item) => {
      item.classList.remove('active');
    });
    const isUnitBookletActive =
      viewName === 'booklet' && (state.selectedUnitId || window.currentUnitId);
    const activeNavId = isUnitBookletActive
      ? 'nav-unit-booklet'
      : `nav-${viewName}`;
    const navItem =
      document.getElementById(activeNavId) || document.getElementById(`nav-${viewName}`);
    if (navItem) navItem.classList.add('active');

    // Update active mobile bottom nav item
    document.querySelectorAll('.mobile-bottom-nav .mob-nav-item').forEach((item) => {
      item.classList.remove('active');
    });
    let activeMobId = null;
    if (viewName === 'dashboard') activeMobId = 'mob-nav-home';
    else if (
      viewName === 'lessons' ||
      viewName === 'timeline' ||
      viewName === 'mindmap' ||
      viewName === 'booklet' ||
      viewName === 'mock-exams' ||
      viewName === 'exam-practice' ||
      viewName === 'individuals' ||
      viewName === 'reading' ||
      viewName === 'guided-reading' ||
      viewName === 'marking' ||
      viewName === 'decisions' ||
      viewName === 'taboo'
    ) {
      activeMobId = 'mob-nav-units';
    } else if (viewName === 'interactive' || viewName === 'arcade') {
      activeMobId = 'mob-nav-quizzing';
    }

    if (activeMobId) {
      const mobEl = document.getElementById(activeMobId);
      if (mobEl) mobEl.classList.add('active');
    }
  });
}

export function scrollToTop(instant = true) {
  const behavior = instant ? 'instant' : 'smooth';
  const docEl = document.documentElement;
  const prevBehavior = instant && docEl ? docEl.style.scrollBehavior : '';
  if (instant && docEl) {
    docEl.style.scrollBehavior = 'auto';
  }
  try {
    try {
      window.scrollTo({ top: 0, left: 0, behavior });
    } catch (e) {
      window.scrollTo(0, 0);
    }
    if (instant && (window.scrollY || 0) !== 0) {
      if (docEl) docEl.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    }

    const selectors = [
      '#main-content',
      '.content-container',
      '#content-area',
      '.content-area',
      '.app-body',
      'main',
    ];
    selectors.forEach((sel) => {
      const el = document.querySelector(sel);
      if (el && el.scrollTop !== 0) {
        try {
          el.scrollTo({ top: 0, left: 0, behavior });
        } catch (e) {
          el.scrollTop = 0;
        }
      }
    });
  } finally {
    if (instant && docEl) {
      docEl.style.scrollBehavior = prevBehavior;
    }
  }
}
window.scrollToTop = scrollToTop;

export function scrollToSection(sectionId) {
  const currentView =
    state.currentView ||
    (window.appStore && window.appStore.state && window.appStore.state.currentView) ||
    'dashboard';

  const performScroll = () => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const headerOffset = 24;
    const elementPosition = el.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({
      top: Math.max(0, offsetPosition),
      behavior: 'smooth',
    });
    el.classList.add('section-highlight');
    setTimeout(() => el.classList.remove('section-highlight'), 1800);
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + sectionId);
    }
  };

  if (currentView !== 'dashboard') {
    switchView('dashboard').then(() => {
      setTimeout(performScroll, 150);
    });
  } else {
    performScroll();
  }
}
window.scrollToSection = scrollToSection;

export function updateBreadcrumbs(customTrail = null) {
  const breadcrumbs = document.getElementById('header-breadcrumbs');
  if (!breadcrumbs) return;

  const viewName = appStore.state.currentView || state.currentView || 'dashboard';
  const unitId = appStore.state.selectedUnitId || state.selectedUnitId;
  const unitData = appStore.state.activeUnitData || state.activeUnitData || {};

  if (viewName === 'dashboard') {
    breadcrumbs.style.display = 'none';
    breadcrumbs.innerHTML = '';
    return;
  }

  let trail = [];

  const getUnitName = (id) => {
    if (!id) return '';
    const activeUnit = unitData?.title ? unitData : appStore.state.activeUnitData || {};
    return getCanonicalUnitTitle(id, activeUnit?.title || '');
  };

  if (Array.isArray(customTrail) && customTrail.length > 0) {
    trail = [...customTrail];
  } else {
    trail.push({ label: 'Dashboard', view: 'dashboard' });

    if (
      unitId &&
      (viewName === 'lessons' ||
        viewName === 'interactive' ||
        viewName === 'arcade' ||
        viewName === 'timeline' ||
        viewName === 'mindmap' ||
        viewName === 'booklet' ||
        viewName === 'mock-exams' ||
        viewName === 'exam-trainer' ||
        viewName === 'decisions' ||
        viewName === 'taboo' ||
        viewName === 'individuals' ||
        viewName === 'reading' ||
        viewName === 'guided-reading' ||
        viewName === 'marking' ||
        viewName === 'answers' ||
        viewName === 'museum' ||
        viewName === 'reader' ||
        viewName === 'textbook-reader')
    ) {
      trail.push({ label: getUnitName(unitId), view: 'lessons', unit: unitId });
    }

    let currentSectionLabel = '';
    if (viewName === 'interactive')
      currentSectionLabel = isKs1UnitId(unitId) ? 'Picture Quiz & Star Words' : 'Quiz & Flashcards';
    else if (viewName === 'arcade')
      currentSectionLabel = String(unitId || '').startsWith('ks2_')
        ? 'History Challenges'
        : 'Games';
    else if (viewName === 'timeline')
      currentSectionLabel =
        isKs1UnitId(unitId) || String(unitId || '').startsWith('ks2_')
          ? 'Story Timeline'
          : 'Timeline';
    else if (viewName === 'mindmap') currentSectionLabel = 'Mind Map';
    else if (viewName === 'booklet') currentSectionLabel = 'Printable Booklet';
    else if (viewName === 'mock-exams' || viewName === 'exam-trainer')
      currentSectionLabel = 'Exam Practice';
    else if (viewName === 'profile') currentSectionLabel = 'Student Profile';
    else if (viewName === 'curriculum') currentSectionLabel = 'Curriculum Map';
    else if (viewName === 'schools') currentSectionLabel = 'For Teachers & Schools';
    else if (viewName === 'planner') currentSectionLabel = 'KS3–GCSE Planner';
    else if (viewName === 'recaps') currentSectionLabel = '1-Min Recaps';
    else if (viewName === 'escape-rooms')
      currentSectionLabel = 'Escape Rooms';
    else if (viewName === 'research-labs')
      currentSectionLabel = 'Research Labs';
    else if (viewName === 'department-portal') currentSectionLabel = 'Department Portal';
    else if (viewName === 'homework-studio') currentSectionLabel = 'Homework Studio & Diary';
    else if (viewName === 'cover-studio') currentSectionLabel = 'Cover Studio';
    else if (viewName === 'competitions') currentSectionLabel = 'Competitions & Awards';
    else if (viewName === 'decisions') currentSectionLabel = 'Decisions Game';
    else if (viewName === 'taboo') currentSectionLabel = 'Taboo Recall';
    else if (viewName === 'individuals') {
      const hasOrgs = Boolean(
        Array.isArray(unitData?.key_individuals) &&
          unitData.key_individuals.some((x) =>
            String(x?.entity_type || x?.type || '')
              .toLowerCase()
              .startsWith('org'),
          ),
      );
      const isKs2Ind = String(unitId || '').toLowerCase().startsWith('ks2_');
      currentSectionLabel = isSolemnPeopleUnit(unitId)
        ? 'Witnesses & Figures'
        : isKs2Ind
          ? 'People in the Story'
          : isPeopleStudioV2Unit(unitId)
            ? hasOrgs
              ? 'People & Groups'
              : 'Key People'
            : hasOrgs
              ? 'Key Individuals & Organisations'
              : 'Key Individuals';
    }
    else if (viewName === 'reading' || viewName === 'guided-reading') currentSectionLabel = 'Literary Companion';
    else if (viewName === 'marking' || viewName === 'answers') currentSectionLabel = 'Self-Checking Marking Bank';
    else if (viewName === 'masterpiece' || viewName === 'gallery')
      currentSectionLabel = 'Masterpiece Studio';
    else if (viewName === 'museum')
      currentSectionLabel =
        unitId === 'the_shoah'
          ? 'Archival Witness'
          : unitId
            ? 'Museum Gallery'
            : 'The Material Archive';
    else if (viewName === 'library')
      currentSectionLabel =
        isKs2PortalSession() || hasOnlyKs2PinnedUnits() ? 'Reading Room' : 'The Library';
    else if (viewName === 'step-into') currentSectionLabel = 'Step Into';
    else if (viewName === 'reader' || viewName === 'textbook-reader')
      currentSectionLabel = 'Dual-Spread Digital Reader';
    else if (
      viewName === 'gcse-tracker' ||
      viewName === 'spec-tracker' ||
      viewName === 'revision-builder' ||
      viewName === 'year11-tracker'
    )
      currentSectionLabel = 'GCSE Spec Tracker & Revision';

    if (currentSectionLabel) {
      trail.push({ label: currentSectionLabel });
    }
  }

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isLocked =
    urlParams && (urlParams.get('locked') === 'true' || urlParams.get('mode') === 'pupil');

  // Guarantee root crumb unless locked
  if (isLocked) {
    trail = trail.filter((t) => t.view !== 'dashboard');
  } else if (trail.length === 0 || trail[0].view !== 'dashboard') {
    trail.unshift({ label: 'Dashboard', view: 'dashboard' });
  } else {
    trail[0].label = 'Dashboard';
  }

  const isDeepTrail = trail.length >= 3;
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('in-lesson-active', isDeepTrail);
  }

  let html = '';
  trail.forEach((item, idx) => {
    const isLast = idx === trail.length - 1;
    const isRoot = idx === 0;
    const isUnit = !isRoot && !isLast;

    if (idx > 0) {
      html += ` <span class="breadcrumb-separator" aria-hidden="true">&rsaquo;</span> `;
    }
    if (isLast) {
      html += `<span class="breadcrumb-item active breadcrumb-lesson-active" aria-current="page" title="${item.tooltip || item.label}">${item.label}</span>`;
    } else if (isRoot) {
      const rootIcon = `<i class="fa-solid fa-house" aria-hidden="true" style="font-size: 0.8rem; margin-right: 4px;"></i>`;
      const rootText = `<span class="breadcrumb-root-text">${item.label}</span>`;
      if (item.action) {
        html += `<span class="breadcrumb-item clickable breadcrumb-root-item" title="${item.label}" onclick="(${item.action.toString()})()">${rootIcon}${rootText}</span>`;
      } else if (item.view) {
        const uParam = item.unit ? `'${item.unit}'` : 'null';
        html += `<span class="breadcrumb-item clickable breadcrumb-root-item" title="${item.label}" onclick="window.switchView('${item.view}', ${uParam})">${rootIcon}${rootText}</span>`;
      } else {
        html += `<span class="breadcrumb-item breadcrumb-root-item" title="${item.label}">${rootIcon}${rootText}</span>`;
      }
    } else if (isUnit) {
      const uParam = item.unit ? `'${item.unit}'` : 'null';
      const displayUnitLabel =
        trail.length >= 3
          ? String(item.label || '')
              .replace(/\s*\([^)]*\)\s*$/, '')
              .trim() || item.label
          : item.label;
      if (item.action) {
        html += `<span class="breadcrumb-item clickable breadcrumb-unit-item" title="${item.label}" onclick="(${item.action.toString()})()">${displayUnitLabel}</span>`;
      } else if (item.view) {
        html += `<span class="breadcrumb-item clickable breadcrumb-unit-item" title="${item.label}" onclick="window.switchView('${item.view}', ${uParam})">${displayUnitLabel}</span>`;
      } else {
        html += `<span class="breadcrumb-item breadcrumb-unit-item" title="${item.label}">${displayUnitLabel}</span>`;
      }
    } else {
      if (item.action) {
        html += `<span class="breadcrumb-item clickable" title="${item.label}" onclick="(${item.action.toString()})()">${item.label}</span>`;
      } else if (item.view) {
        const uParam = item.unit ? `'${item.unit}'` : 'null';
        html += `<span class="breadcrumb-item clickable" title="${item.label}" onclick="window.switchView('${item.view}', ${uParam})">${item.label}</span>`;
      } else {
        html += `<span class="breadcrumb-item" title="${item.label}">${item.label}</span>`;
      }
    }
  });

  breadcrumbs.innerHTML = html;
  breadcrumbs.style.display = 'inline-flex';
}
window.updateBreadcrumbs = updateBreadcrumbs;

export function initDraftPreservation(container = document, scopeKey = 'global') {
  if (!container) return;
  const inputs = container.querySelectorAll(
    '.student-answer-input, .student-task-input, #epz-user-answer, .form-control',
  );
  inputs.forEach((input, idx) => {
    const fieldId = input.id || input.name || `field_${idx}`;
    const storageKey = `hh_draft_${scopeKey}_${fieldId}`;
    input.dataset.draftKey = storageKey;

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved && saved.trim()) {
        input.value = saved;
        let badge = input.parentElement?.querySelector('.draft-restored-badge');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'draft-restored-badge';
          badge.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Draft restored';
          input.parentElement?.insertBefore(badge, input.nextSibling);
        }
      }
    } catch (err) {}

    let saveTimeout = null;
    input.addEventListener('input', () => {
      clearTimeout(saveTimeout);
      saveTimeout = setTimeout(() => {
        try {
          if (input.value && input.value.trim()) {
            localStorage.setItem(storageKey, input.value);
            let badge = input.parentElement?.querySelector('.draft-restored-badge');
            if (badge) {
              badge.innerHTML = '<i class="fa-solid fa-check"></i> Auto-saved';
            }
          } else {
            localStorage.removeItem(storageKey);
          }
        } catch (err) {}
      }, 300);
    });
  });
}
window.initDraftPreservation = initDraftPreservation;

export function handleBrandClick() {
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isLocked =
    urlParams &&
    (urlParams.get('locked') === 'true' ||
      urlParams.get('mode') === 'pupil' ||
      urlParams.get('safeguard') === 'true');
  const lockedUnit =
    (urlParams && urlParams.get('unit')) || state.selectedUnitId || window.currentUnitId;
  if (isLocked && lockedUnit) {
    switchView('lessons', lockedUnit);
  } else {
    switchView('dashboard');
  }
}
window.handleBrandClick = handleBrandClick;

function routeFocusToMainContent() {
  if (typeof document === 'undefined') return;
  const active = document.activeElement;
  if (
    active &&
    (active.closest?.('dialog[open]') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName))
  ) {
    return;
  }
  const mainEl = document.getElementById('main-content');
  if (mainEl && typeof mainEl.focus === 'function') {
    try {
      mainEl.focus({ preventScroll: true });
    } catch (_) {}
  }
}

function getLightweightUnitMuseumProgress(unitId) {
  const exhibitIds = unitId && unitId !== 'the_shoah' ? MUSEUM_UNIT_EXHIBIT_IDS[unitId] : null;
  if (!Array.isArray(exhibitIds) || exhibitIds.length === 0) {
    return { hasCollection: false, unlockedCount: 0, total: 0 };
  }
  let unlockedCount = 0;
  try {
    const raw = JSON.parse(localStorage.getItem('hh_unit_museum_v1') || 'null');
    if (raw && typeof raw === 'object') {
      const unlockedSet = new Set([
        ...(Array.isArray(raw.cloudIds) ? raw.cloudIds : []),
        ...(Array.isArray(raw.byUnit?.[unitId]?.unlockedIds) ? raw.byUnit[unitId].unlockedIds : []),
      ]);
      for (const id of exhibitIds) {
        if (unlockedSet.has(id)) unlockedCount++;
      }
    }
  } catch (_) {}
  return { hasCollection: true, unlockedCount, total: exhibitIds.length };
}

async function prewarmSwitchViewDependencies(viewName, param = null, options = {}) {
  const rawView = (viewName || '').toLowerCase().trim();
  const baseUnit =
    typeof param === 'string' && param.includes(':') ? param.split(':')[0] : param;
  const targetUnit =
    (baseUnit && baseUnit !== 'all' && baseUnit !== 'ALL' ? baseUnit : null) ||
    state.selectedUnitId ||
    (typeof window !== 'undefined' ? window.currentUnitId : null) ||
    null;

  const tasks = [];
  const suppressActive = typeof window !== 'undefined';
  if (suppressActive) {
    window.__hhSuppressPreloadReload = (window.__hhSuppressPreloadReload || 0) + 1;
  }
  try {
    if (rawView === 'schools' || rawView === 'for-schools' || rawView === 'departments') {
      tasks.push(import('./schools_showcase.js'));
    } else if (rawView === 'planner' || rawView === 'ks3-planner' || rawView === 'ks3-gcse-planner') {
      tasks.push(import('./ks3_pathway_planner.js'));
    } else if (rawView === 'recaps' || rawView === '1-min-recaps' || rawView === 'rapid-recaps') {
      tasks.push(import('./rapid_recaps_hub.js'));
    } else if (rawView === 'escape-rooms' || rawView === 'escape-room') {
      tasks.push(import('./escape_rooms_gallery.js'));
    } else if (
      rawView === 'research-labs' ||
      rawView === 'evidence-audit' ||
      rawView === 'historians-cut' ||
      rawView === 'cross-archive'
    ) {
      tasks.push(import('./research_labs_gallery.js'));
    } else if (rawView === 'library' || rawView === 'reading-room') {
      tasks.push(import('./library_hub.js'));
    } else if (rawView === 'step-into' || rawView === 'stepinto') {
      tasks.push(import('./step_into_gallery.js'));
    } else if (rawView === 'museum' || rawView === 'artifacts' || rawView === 'artefacts') {
      tasks.push(import('./engine/museum_v2.js'));
      if (baseUnit && baseUnit !== 'ALL' && baseUnit !== 'all') {
        tasks.push(ensureUnitLoaded(baseUnit));
      }
    } else if (rawView === 'arcade') {
      tasks.push(import('./arcade_zone.js'));
      tasks.push(ensureUnitLoaded(targetUnit || 'edexcel_medicine'));
    } else if (rawView === 'exam-trainer' || rawView === 'exam' || rawView === 'gcse-tracker' || rawView === 'spec-tracker') {
      tasks.push(import('./gcse_exam_spec_hub.js'));
      tasks.push(ensureUnitLoaded(targetUnit || 'cme_new'));
    } else if (rawView === 'lessons' || rawView === 'lesson' || rawView === 'unit') {
      const u = targetUnit || 'edexcel_medicine';
      tasks.push(ensureUnitLoaded(u));
      if (options && (typeof options.lessonIndex === 'number' || options.lessonId)) {
        tasks.push(import('./engine/lesson_renderer.js'));
      }
    } else if (
      targetUnit &&
      ['interactive', 'quiz', 'timeline', 'mindmap', 'individuals', 'mock-exams', 'exam-practice', 'reading', 'guided-reading', 'marking', 'answers', 'reader', 'textbook-reader'].includes(rawView)
    ) {
      tasks.push(ensureUnitLoaded(targetUnit));
    }

    if (tasks.length > 0) {
      await Promise.allSettled(tasks);
    }
  } finally {
    if (suppressActive) {
      window.__hhSuppressPreloadReload = Math.max(
        0,
        (window.__hhSuppressPreloadReload || 1) - 1,
      );
    }
  }
}

export async function switchView(viewName, param = null, skipHistory = false, options = {}) {
  // Gracefully handle calls passing options object as 3rd parameter
  if (typeof skipHistory === 'object' && skipHistory !== null) {
    options = skipHistory;
    skipHistory = false;
  }

  const curtain = typeof document !== 'undefined' ? document.getElementById('page-curtain') : null;
  const isInitialCurtainUp = Boolean(
    (curtain && !curtain.classList.contains('hidden')) ||
      (typeof window !== 'undefined' && !window.__hhInitialRenderComplete),
  );
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canUseViewTransition =
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !isInitialCurtainUp &&
    !prefersReducedMotion &&
    !(options && options.skipTransition);

  if (!canUseViewTransition) {
    await executeSwitchView(viewName, param, skipHistory, options);
    if (!(options && options.skipFocusRoute) && !isInitialCurtainUp) {
      routeFocusToMainContent();
    }
    return;
  }

  // Pre-warm lazy route chunks and unit JSON before snapshotting so View Transitions
  // never freeze the old view on screen across network I/O.
  await prewarmSwitchViewDependencies(viewName, param, options);

  if (document.activeViewTransition && typeof document.activeViewTransition.skipTransition === 'function') {
    try {
      document.activeViewTransition.skipTransition();
    } catch (_) {}
  }

  const transition = document.startViewTransition(async () => {
    await executeSwitchView(viewName, param, skipHistory, options);
  });

  transition.ready.catch(() => {});

  try {
    await transition.updateCallbackDone;
  } catch (_) {}

  if (!(options && options.skipFocusRoute)) {
    transition.finished.catch(() => {}).finally(() => {
      routeFocusToMainContent();
    });
  } else {
    transition.finished.catch(() => {});
  }
}

async function executeSwitchView(viewName, param = null, skipHistory = false, options = {}) {

  // Comprehensive view alias normalization for QR codes, links, and direct URLs
  let rawView = (viewName || '').toLowerCase().trim();
  if (
    rawView === 'schools' ||
    rawView === 'for-schools' ||
    rawView === 'for_schools' ||
    rawView === 'departments' ||
    rawView === 'for-departments'
  ) {
    viewName = 'schools';
    param = null;
  } else if (
    rawView === 'planner' ||
    rawView === 'ks3-planner' ||
    rawView === 'curriculum-planner' ||
    rawView === 'ks3-gcse-planner'
  ) {
    viewName = 'planner';
    param = null;
  } else if (
    rawView === 'recaps' ||
    rawView === '1-min-recaps' ||
    rawView === 'hide-and-blurt' ||
    rawView === 'rapid-recaps'
  ) {
    viewName = 'recaps';
    param = null;
  } else if (
    rawView === 'escape-rooms' ||
    rawView === 'escape-room' ||
    rawView === 'escape_rooms' ||
    rawView === 'missions' ||
    rawView === 'history-escape-rooms'
  ) {
    viewName = 'escape-rooms';
    param = null;
  } else if (
    rawView === 'research-labs' ||
    rawView === 'research_labs' ||
    rawView === 'research-lab' ||
    rawView === 'evidence-audit' ||
    rawView === 'evidence_audit' ||
    rawView === 'catch-the-ai' ||
    rawView === 'historians-cut' ||
    rawView === 'historians_cut' ||
    rawView === 'cross-archive' ||
    rawView === 'cross_archive' ||
    rawView === 'cross-archive-explorer'
  ) {
    viewName = 'research-labs';
    param = null;
  } else if (
    rawView === 'library' ||
    rawView === 'reading-room' ||
    rawView === 'reading_room' ||
    rawView === 'bookshelf' ||
    rawView === 'stories'
  ) {
    viewName = 'library';
    param = null;
  } else if (
    rawView === 'museum' ||
    rawView === 'artifacts' ||
    rawView === 'artefacts' ||
    rawView === 'museum-archive'
  ) {
    viewName = 'museum';
    param = param || 'ALL';
  } else if (rawView === 'usa' || rawView === 'gcse_usa' || rawView === 'gcse_usa_1954_1975') {
    viewName = 'lessons';
    param = 'usa';
  } else if (
    rawView === 'quiz' ||
    rawView === 'quizzes' ||
    rawView === 'quizzing' ||
    rawView === 'interactive_quiz' ||
    rawView === 'interactive-quiz' ||
    rawView === 'interactive' ||
    rawView === 'retrieval' ||
    rawView === 'practice-quizzes' ||
    rawView === 'practice_quizzes'
  ) {
    viewName = 'interactive';
    param = param || state.selectedUnitId || window.currentUnitId || 'great_war_part2';
  } else if (
    rawView === 'reading' ||
    rawView === 'guided-reading' ||
    rawView === 'guided_reading' ||
    rawView === 'literary' ||
    rawView === 'audio'
  ) {
    viewName = 'reading';
    param = param || state.selectedUnitId || window.currentUnitId || 'great_war_part2';
  } else if (
    rawView === 'marking' ||
    rawView === 'answers' ||
    rawView === 'marking-bank' ||
    rawView === 'marking_bank' ||
    rawView === 'self-check' ||
    rawView === 'self_check'
  ) {
    viewName = 'marking';
    param = param || state.selectedUnitId || window.currentUnitId || 'great_war_part2';
  } else if (
    rawView === 'booklets' ||
    rawView === 'workbooks' ||
    rawView === 'workbook' ||
    rawView === 'pdf' ||
    rawView === 'pdfs' ||
    rawView === 'textbook' ||
    rawView === 'textbooks'
  ) {
    viewName = 'booklet';
  } else if (
    rawView === 'cinema' ||
    rawView === 'playlist' ||
    rawView === 'quick-stories' ||
    rawView === 'quick_stories'
  ) {
    viewName = 'lessons';
    param = param || state.selectedUnitId || window.currentUnitId || 'great_war_part2';
    options = { ...(options || {}), openCinemaDrawer: true };
  } else if (rawView === 'lesson' || rawView === 'lessons' || rawView === 'unit') {
    viewName = 'lessons';
    param = param || state.selectedUnitId || window.currentUnitId || 'great_war_part2';
  } else if (
    rawView === 'trend-radar' ||
    rawView === 'matrix' ||
    rawView === 'exam-matrix' ||
    rawView === 'mock-review' ||
    rawView === 'mock_review' ||
    rawView === 'mock-feedback'
  ) {
    viewName = 'mock-exams';
    if (
      ['mock-review', 'mock_review', 'mock-feedback'].includes(rawView) &&
      (!options || !options.initialTab)
    ) {
      options = { ...(options || {}), initialTab: 'review' };
    }
  } else if (
    rawView === 'exam' ||
    rawView === 'exam-trainer' ||
    rawView === 'exam_trainer' ||
    rawView === 'mobile-exam'
  ) {
    viewName = 'exam-trainer';
    param = param || state.selectedUnitId || window.currentUnitId || 'cme_new';
  } else if (rawView === 'department' || rawView === 'department_portal' || rawView === 'portal') {
    viewName = 'department-portal';
  } else if (rawView === 'curriculum_map' || rawView === 'curriculum') {
    viewName = 'curriculum';
  } else if (rawView === 'arena' || rawView === 'competitions' || rawView === 'competitions_zone') {
    viewName = 'competitions';
  } else if (
    rawView === 'rankings' ||
    rawView === 'school-rankings' ||
    rawView === 'school_rankings' ||
    rawView === 'leaderboard' ||
    rawView === 'house-cup' ||
    rawView === 'house_cup'
  ) {
    viewName = 'dashboard';
    param = null;
  } else if (
    rawView === 'revision_guides' ||
    rawView === 'revision-guides' ||
    rawView === 'exam_technique' ||
    rawView === 'exam-technique'
  ) {
    viewName = 'curriculum';
  } else if (rawView === 'gallery') {
    viewName = 'masterpiece';
  } else if (rawView === 'textbook-reader') {
    viewName = 'reader';
  } else if (
    rawView === 'homework-studio' ||
    rawView === 'homework_studio' ||
    rawView === 'homework' ||
    rawView === 'hw'
  ) {
    viewName = 'homework-studio';
    param = null;
  } else if (
    rawView === 'cover-studio' ||
    rawView === 'cover_studio' ||
    rawView === 'cover'
  ) {
    viewName = 'cover-studio';
    param = null;
  }

  if (
    viewName !== 'lessons' &&
    typeof document !== 'undefined' &&
    document.body &&
    document.body.classList.contains('lesson-full-width')
  ) {
    document.body.classList.remove('lesson-full-width');
    try {
      sessionStorage.removeItem('hh_lesson_full_width');
    } catch (e) {}
  }

  // Safeguard lockdown mode enforcement
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isLocked =
    urlParams &&
    (urlParams.get('locked') === 'true' ||
      urlParams.get('mode') === 'pupil' ||
      urlParams.get('safeguard') === 'true');
  const lockedUnit =
    (urlParams && urlParams.get('unit')) || state.selectedUnitId || window.currentUnitId;

  const isReaderView = viewName === 'reader' || viewName === 'textbook-reader';
  const paramBaseUnit =
    isReaderView && typeof param === 'string' && param.includes(':')
      ? param.split(':')[0]
      : param;

  if (isLocked && lockedUnit) {
    const restrictedViews = [
      'dashboard',
      'schools',
      'planner',
      'recaps',
      'profile',
      'curriculum',
      'department-portal',
      'homework-studio',
      'cover-studio',
      'competitions',
      'masterpiece',
      'gallery',
      'step-into',
      'library',
    ];
    if (restrictedViews.includes(viewName)) {
      console.warn(
        `[Safeguard Mode] Prevented exit to ${viewName} while locked to unit ${lockedUnit}`,
      );
      viewName = 'lessons';
      param = lockedUnit;
    } else if (paramBaseUnit && paramBaseUnit !== lockedUnit && paramBaseUnit !== 'all') {
      console.warn(
        `[Safeguard Mode] Prevented switch to unit ${paramBaseUnit} while locked to ${lockedUnit}`,
      );
      param = lockedUnit;
    }
  }

  // Ensure default GCSE unit fallback when opening Exam & Spec Hub without an explicit unit
  if (
    (viewName === 'mock-exams' || viewName === 'exam-practice' || viewName === 'exam-trainer') &&
    !param
  ) {
    const dbKeys = Object.keys((typeof window !== 'undefined' && window.db) || state.db || {});
    const allowedFallback =
      dbKeys.find((id) => isUnitAllowedForSchool(id) && (id === 'cme_new' || id.startsWith('gcse_') || id.startsWith('aqa_') || id.startsWith('ocr_'))) ||
      dbKeys.find((id) => isUnitAllowedForSchool(id)) ||
      'cme_new';
    param = state.selectedUnitId || window.currentUnitId || allowedFallback;
  }

  // Multi-school tenant feature & course guards
  if (viewName === 'arcade') {
    const requestedGameId = options?.game || urlParams?.get('game') || '';
    const isEscapeGame = Boolean(requestedGameId && getEscapeRoomById(requestedGameId));
    if (isEscapeGame && !isEscapeRoomsEnabledForSchool()) {
      viewName = 'dashboard';
      param = null;
    } else if (!isEscapeGame && !isGamesHubEnabledForSchool()) {
      viewName = 'dashboard';
      param = null;
    }
  } else if (viewName === 'escape-rooms' && !isEscapeRoomsEnabledForSchool()) {
    viewName = 'dashboard';
    param = null;
  } else if (
    viewName === 'research-labs' &&
    !isStaffModeActive() &&
    (isKs2PortalSession() || hasOnlyKs2PinnedUnits())
  ) {
    viewName = 'dashboard';
    param = null;
  } else if (viewName === 'chess') {
    viewName = 'dashboard';
    param = null;
  }

  const unitScopedViews = new Set([
    'lessons',
    'interactive',
    'timeline',
    'mindmap',
    'booklet',
    'reading',
    'marking',
    'exam-trainer',
    'exam-practice',
    'mock-exams',
    'arcade',
    'reader',
    'textbook-reader',
    'decisions',
    'taboo',
    'individuals',
  ]);
  if (unitScopedViews.has(viewName)) {
    const rawParamUnit =
      typeof param === 'string' && param.includes(':') ? param.split(':')[0] : param;
    if (rawParamUnit && rawParamUnit !== 'all' && !isUnitAllowedForSchool(rawParamUnit)) {
      viewName = 'dashboard';
      param = null;
    }
  }

  // Stop active speech playback & sweep any lingering fullscreen modals/backdrops/locks on view transition
  if (typeof window !== 'undefined' && typeof window.cancelSpeech === 'function') {
    window.cancelSpeech();
  }
  if (typeof window !== 'undefined' && typeof window.hideVocabPopover === 'function') {
    window.hideVocabPopover(true);
  }
  if (typeof window !== 'undefined' && typeof window.hideDossierPopover === 'function') {
    window.hideDossierPopover();
  }
  if (typeof window !== 'undefined' && typeof window.closeInfographicModal === 'function') {
    const infoEl = typeof document !== 'undefined' && document.getElementById('hub-infographic-modal');
    if (infoEl && infoEl.style.display !== 'none') {
      window.closeInfographicModal();
    }
  }
  if (typeof document !== 'undefined') {
    const rapidModal = document.getElementById('hh-rapid-map-modal');
    if (rapidModal && rapidModal.classList.contains('open')) {
      if (typeof window !== 'undefined' && typeof window.closeRapidMapModal === 'function') {
        window.closeRapidMapModal();
      } else {
        rapidModal.classList.remove('open');
      }
    }
  }
  if (typeof window !== 'undefined' && typeof window.closeDiagnosticModal === 'function') {
    const diagEl = typeof document !== 'undefined' && document.getElementById('diagnostic-benchmark-modal');
    if (diagEl && diagEl.style.display !== 'none') {
      window.closeDiagnosticModal(true);
    }
  }
  if (typeof document !== 'undefined') {
    const infoModal = document.getElementById('hub-infographic-modal');
    if (infoModal && infoModal.style.display !== 'none') {
      if (typeof window !== 'undefined' && typeof window.closeInfographicModal === 'function') {
        window.closeInfographicModal();
      } else {
        infoModal.style.display = 'none';
      }
    }
    [
      'global-image-modal',
      'unifiedTeacherGuidanceModalOverlay',
      'tmm-print-modal-backdrop',
      'teacherPrintPreviewModal',
      'emergencyCoverModal',
      'teacherGuideModal',
      'parentBriefingModal',
      'ks2WorksheetModalOverlay',
      'ks2GuidanceModalOverlay',
      'hotspot-whiteboard-lightbox',
      'unit-era-atlas-modal',
      'hh-vo-lightbox',
      'ehub-q-drawer-backdrop',
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (typeof el.close === 'function' && el.open) {
        try {
          el.close();
        } catch (_) {}
      }
      if (el.isConnected) el.remove();
    });
    document
      .querySelectorAll(
        '.video-theater-overlay, .slide-compare-lightbox, .cw-fullscreen-lightbox, .sem-modal-backdrop, .masterpiece-projector-overlay, .donow-speedrun-overlay',
      )
      .forEach((el) => el.remove());
    ['quizModal', 'debateModal', 'milestoneModal'].forEach((id) => {
      const m = document.getElementById(id);
      if (m && m.style.display !== 'none') {
        m.style.opacity = '0';
        m.style.pointerEvents = 'none';
        m.style.display = 'none';
      }
    });
    // Keep the initial loading curtain up across all routes until main.js finishes the initial view render;
    // on subsequent post-boot navigations (__hhInitialRenderComplete === true), ensure it stays hidden.
    if (typeof window !== 'undefined' && window.__hhInitialRenderComplete) {
      document.getElementById('page-curtain')?.classList.add('hidden');
    }
    document.querySelector('.sidebar-overlay')?.classList.remove('active');
    document.getElementById('app-sidebar')?.classList.remove('mobile-open');
    if (document.body) {
      document.body.style.overflow = '';
      document.body.classList.remove('mobile-fullscreen-quiz-active', 'search-modal-open', 'donow-whiteboard-active');
      if (viewName !== 'mindmap') {
        document.body.classList.remove('tmm-fullscreen-active');
        if (typeof window !== 'undefined' && typeof window.__hhUnmountMindMapStudio === 'function') {
          window.__hhUnmountMindMapStudio();
        }
        document.getElementById('tmm-print-modal-backdrop')?.remove();
        document.getElementById('unit-standalone-mindmap-mount')?.remove();
      }
      if (viewName !== 'arcade') {
        document.body.classList.remove('hh-arcade-playing', 'cc-fullscreen-body-lock');
      }
      document.body.classList.toggle('hh-schools-view', viewName === 'schools' || viewName === 'planner' || viewName === 'recaps');
      document.body.classList.toggle('hh-planner-view', viewName === 'planner');
    }
  }

  // Capture outgoing view/unit/lesson context before mutating scroll or state
  const previousView =
    (typeof window !== 'undefined' && window.currentView) ||
    appStore.state.currentView ||
    state.currentView ||
    'dashboard';
  const previousUnit =
    state.selectedUnitId ||
    (typeof window !== 'undefined' && window.currentUnitId);

  // Snapshot current scroll position into the current state before leaving if history exists
  if (!skipHistory && typeof window !== 'undefined' && window.history) {
    const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
    const currentState = window.history.state || {};
    try {
      window.history.replaceState(
        { ...currentState, scrollY: currentScroll },
        '',
        window.location.href,
      );
    } catch (e) {}
  }

  // Clean up any running Revision Arcade game loop when leaving arcade view
  if (
    typeof window !== 'undefined' &&
    previousView === 'arcade' &&
    viewName !== 'arcade' &&
    typeof window.cleanupArcadeZone === 'function'
  ) {
    window.cleanupArcadeZone();
  }

  // Auto-save return origin when transitioning from an active lesson (or timeline) into a unit tool
  const isUnitToolTarget =
    viewName === 'timeline' ||
    viewName === 'mindmap' ||
    viewName === 'individuals' ||
    viewName === 'mock-exams' ||
    viewName === 'exam-practice' ||
    viewName === 'exam-trainer' ||
    viewName === 'reading' ||
    viewName === 'guided-reading' ||
    viewName === 'reader' ||
    viewName === 'textbook-reader' ||
    viewName === 'interactive' ||
    viewName === 'arcade' ||
    viewName === 'marking';

  // Persist per-lesson reading scroll position when switching tabs from an active lesson
  if (
    typeof window !== 'undefined' &&
    previousView === 'lessons' &&
    typeof window.currentLessonIndex === 'number' &&
    window.currentLessonIndex >= 0 &&
    previousUnit &&
    isUnitToolTarget
  ) {
    try {
      const yNow = window.scrollY || document.documentElement.scrollTop || 0;
      sessionStorage.setItem(
        `hh_lesson_scroll_${previousUnit}_${window.currentLessonIndex}`,
        String(Math.max(0, Math.round(yNow))),
      );
    } catch (e) {}
  }

  const effectiveTargetUnit =
    (viewName === 'reader' || viewName === 'textbook-reader') && typeof param === 'string'
      ? param.split(':')[0]
      : param;

  if (
    !skipHistory &&
    !options.returningToOrigin &&
    typeof window !== 'undefined' &&
    isUnitToolTarget
  ) {
    const targetUnitForTool = effectiveTargetUnit || previousUnit;
    const recentlySaved =
      window._unitReturnOriginSavedTs && Date.now() - window._unitReturnOriginSavedTs < 150;
    if (!recentlySaved && previousUnit && targetUnitForTool === previousUnit) {
      if (
        (previousView === 'lessons' &&
          typeof window.currentLessonIndex === 'number' &&
          window.currentLessonIndex >= 0) ||
        (previousView === 'timeline' && viewName !== 'timeline')
      ) {
        saveUnitReturnOrigin();
      } else if (previousView === 'lessons') {
        window._unitReturnOrigin = null;
      }
    }
  }

  // Clear stale return origin if switching to a different unit
  if (
    typeof window !== 'undefined' &&
    window._unitReturnOrigin &&
    effectiveTargetUnit &&
    effectiveTargetUnit !== 'all' &&
    window._unitReturnOrigin.unitId &&
    window._unitReturnOrigin.unitId !== effectiveTargetUnit
  ) {
    window._unitReturnOrigin = null;
  }

  // Reset active lesson pointer and clean up lesson chrome when leaving lessons view
  if (typeof window !== 'undefined' && viewName !== 'lessons') {
    window.currentLessonIndex = null;
    if (typeof window.__hhCleanupLessonChromeV2 === 'function') {
      window.__hhCleanupLessonChromeV2();
    }
  }

  // Only reset scroll if not skipping scroll reset (e.g. restoring on popstate)
  if (!options.skipScrollToTop) {
    scrollToTop(true);
  }

  // Update state; the subscriber will handle UI changes
  if (typeof window !== 'undefined') {
    window.currentView = viewName;
  }
  if (typeof document !== 'undefined' && document.body) {
    document.body.setAttribute('data-active-view', viewName);
  }
  syncKs2PortalState(effectiveTargetUnit || state.selectedUnitId, state.activeUnitData, viewName);
  syncDynamicSeoMetadata(viewName, effectiveTargetUnit || state.selectedUnitId, options);
  appStore.state.currentView = viewName;

  if (!skipHistory) {
    const url = new URL(window.location);
    const isLockedSession =
      url.searchParams.get('locked') === 'true' ||
      url.searchParams.get('mode') === 'pupil' ||
      url.searchParams.get('safeguard') === 'true';
    const cleanUnitPath = getCleanPathForUnit(effectiveTargetUnit);
    const isPureDashboard = viewName === 'dashboard' && !effectiveTargetUnit && !isLockedSession;
    const isPureSchools = viewName === 'schools' && !isLockedSession;
    const isPurePlanner = viewName === 'planner' && !isLockedSession;
    const isPureRecaps = viewName === 'recaps' && !isLockedSession;
    const isPureLibrary = viewName === 'library' && !isLockedSession;
    const isPureEscapeRooms = viewName === 'escape-rooms' && !isLockedSession;
    const isPureResearchLabs = viewName === 'research-labs' && !isLockedSession;
    const isPureStepInto = viewName === 'step-into' && !isLockedSession;
    const activeEscapeRoomMeta =
      viewName === 'arcade' && options?.game && !isLockedSession
        ? getEscapeRoomById(options.game)
        : null;
    const isPureUnitOverview =
      viewName === 'lessons' &&
      Boolean(cleanUnitPath) &&
      (!options || (typeof options.lessonIndex !== 'number' && !options.lessonId)) &&
      !isLockedSession;

    if (isPureDashboard) {
      url.pathname = '/';
      url.search = '';
    } else if (isPureSchools) {
      const keepForParam = url.searchParams.get('for') || '';
      const isIntlRoute = Boolean(
        options?.internationalRoute ||
          (!options?.forceSchoolsPath && isInternationalPathname(window.location.pathname)),
      );
      url.pathname = isIntlRoute ? '/international/' : '/schools/';
      url.search = '';
      if (options?.role) {
        if (!isIntlRoute || options.role !== 'international') {
          url.searchParams.set('for', String(options.role));
        }
      } else if (keepForParam) {
        url.searchParams.set('for', keepForParam);
      }
    } else if (isPurePlanner) {
      const keepKeys = ['board', 'papers', 'size', 'mode', 'swaps'];
      const kept = new URLSearchParams();
      keepKeys.forEach((k) => {
        const v = url.searchParams.get(k);
        if (v) kept.set(k, v);
      });
      url.pathname = '/planner/';
      url.search = kept.toString() ? `?${kept.toString()}` : '';
    } else if (isPureRecaps) {
      const keepKeys = ['board', 'unit', 'play'];
      const kept = new URLSearchParams();
      keepKeys.forEach((k) => {
        const v = url.searchParams.get(k);
        if (v) kept.set(k, v);
      });
      url.pathname = '/recaps/';
      url.search = kept.toString() ? `?${kept.toString()}` : '';
    } else if (isPureLibrary) {
      const keepPortal = url.searchParams.get('portal') || url.searchParams.get('stage') || '';
      url.pathname = '/library/';
      url.search = '';
      if (keepPortal.toLowerCase() === 'ks2') {
        url.searchParams.set('portal', 'ks2');
      }
    } else if (isPureEscapeRooms) {
      url.pathname = '/escape-rooms/';
      url.search = '';
    } else if (isPureStepInto) {
      const optPlace = String(options?.place || options?.placeId || '').trim().toLowerCase();
      url.pathname = optPlace ? `/step-into/${encodeURIComponent(optPlace)}/` : '/step-into/';
      url.search = '';
    } else if (isPureResearchLabs) {
      url.pathname = getResearchLabCleanPath(options?.lab || '');
      url.search = '';
      const optCase = String(options?.caseId || options?.case || '').trim();
      if (optCase) {
        url.searchParams.set('case', optCase);
      }
    } else if (activeEscapeRoomMeta) {
      url.pathname = getEscapeRoomCleanPath(activeEscapeRoomMeta);
      url.search = '';
      if (effectiveTargetUnit && effectiveTargetUnit !== activeEscapeRoomMeta.defaultUnitId) {
        url.searchParams.set('unit', effectiveTargetUnit);
      }
    } else if (isPureUnitOverview) {
      url.pathname = cleanUnitPath;
      url.search = '';
      if (options?.openCinemaDrawer) {
        url.searchParams.set('view', 'cinema');
      }
    } else if (viewName === 'lessons' && options && typeof options.lessonIndex === 'number') {
      const uData = getUnitData(param || previousUnit);
      const lList = (uData && (uData.lessons || uData.subtopics)) || [];
      const lObj = lList[options.lessonIndex];
      const cleanLessonPath = getCleanPathForLesson(
        effectiveTargetUnit,
        lObj,
        options.lessonIndex,
        lList,
      );
      if (cleanLessonPath) {
        url.pathname = cleanLessonPath;
        url.search = '';
      } else {
        url.pathname = '/';
        url.searchParams.set('view', 'lessons');
        if (effectiveTargetUnit) url.searchParams.set('unit', effectiveTargetUnit);
        url.searchParams.set('lesson', String(options.lessonIndex + 1));
      }
    } else if (viewName === 'reading' || viewName === 'guided-reading') {
      const uData = getUnitData(effectiveTargetUnit);
      const rList = (uData && Array.isArray(uData.guided_reading) && uData.guided_reading) || [];
      let rIdx =
        typeof options?.lessonIndex === 'number'
          ? options.lessonIndex
          : options?.rawLesson !== undefined && /^\d+$/.test(String(options.rawLesson))
            ? Math.max(0, parseInt(String(options.rawLesson), 10) - 1)
            : 0;
      if (rIdx < 0 || rIdx >= rList.length) rIdx = 0;
      const cleanReadPath = getCleanPathForReading(effectiveTargetUnit, rList[rIdx] || null, rIdx, rList);
      if (cleanReadPath) {
        url.pathname = cleanReadPath;
        url.search = '';
      } else {
        url.pathname = '/';
        url.searchParams.set('view', 'reading');
        if (effectiveTargetUnit) url.searchParams.set('unit', effectiveTargetUnit);
        url.searchParams.set('lesson', String(rIdx + 1));
      }
    } else {
      url.pathname = '/';
      url.searchParams.set('view', viewName);
      url.searchParams.delete('stage');
      if (effectiveTargetUnit) url.searchParams.set('unit', effectiveTargetUnit);
      else url.searchParams.delete('unit');
      if (
        (viewName === 'reader' || viewName === 'textbook-reader') &&
        typeof param === 'string' &&
        param.includes(':')
      ) {
        url.searchParams.set('book', param.split(':').slice(1).join(':'));
      } else {
        url.searchParams.delete('book');
      }
      const curPortal = String(url.searchParams.get('portal') || '').toLowerCase();
      if (!isLockedSession && curPortal !== 'ks1' && curPortal !== 'ks2') {
        url.searchParams.delete('portal');
      }
      if (viewName === 'arcade') {
        if (options?.game && options.game !== 'lobby') {
          url.searchParams.set('game', options.game);
        }
        if (options?.lessonScope !== undefined && String(options.lessonScope) !== 'all') {
          url.searchParams.set('arcadeLesson', String(options.lessonScope));
        }
      } else {
        url.searchParams.delete('game');
        url.searchParams.delete('arcadeLesson');
      }
      if (viewName === 'research-labs') {
        if (options?.lab) {
          const rawLabLower = String(options.lab).toLowerCase();
          const normLab =
            rawLabLower === 'overview'
              ? 'overview'
              : rawLabLower === 'hcut' ||
                  rawLabLower === 'historians-cut' ||
                  rawLabLower === 'historians_cut'
                ? 'historians-cut'
                : rawLabLower === 'xarch' ||
                    rawLabLower === 'cross-archive' ||
                    rawLabLower === 'cross_archive' ||
                    rawLabLower === 'cross-archive-explorer'
                  ? 'cross-archive'
                  : rawLabLower === 'escape-rooms' ||
                      rawLabLower === 'escape_rooms' ||
                      rawLabLower === 'escape' ||
                      rawLabLower === 'missions'
                    ? 'escape-rooms'
                    : 'evidence-audit';
          if (normLab === 'overview') {
            url.searchParams.delete('lab');
          } else {
            url.searchParams.set('lab', normLab);
          }
        } else {
          url.searchParams.delete('lab');
        }
        const optCase = String(options?.caseId || options?.case || '').trim();
        if (optCase) {
          url.searchParams.set('case', optCase);
        } else {
          url.searchParams.delete('case');
        }
      } else {
        url.searchParams.delete('lab');
        url.searchParams.delete('case');
      }
      url.searchParams.delete('lesson');
    }
    const safeHistoryOpts = {};
    if (options && typeof options === 'object') {
      if (typeof options.lessonIndex === 'number') safeHistoryOpts.lessonIndex = options.lessonIndex;
      if (options.rawLesson !== undefined) safeHistoryOpts.rawLesson = options.rawLesson;
      if (options.game !== undefined) safeHistoryOpts.game = options.game;
      if (options.lessonScope !== undefined) safeHistoryOpts.lessonScope = options.lessonScope;
      if (options.lab) safeHistoryOpts.lab = options.lab;
      if (options.caseId || options.case) safeHistoryOpts.caseId = options.caseId || options.case;
    }

    try {
      // When jumping directly from Dashboard (or another unit) into a specific lesson, insert Unit Overview step so Back goes Lesson -> Unit -> Home
      if (
        viewName === 'lessons' &&
        param &&
        typeof options?.lessonIndex === 'number' &&
        (previousView !== 'lessons' || previousUnit !== param)
      ) {
        const overviewHref = cleanUnitPath || `/?view=lessons&unit=${param}`;
        window.history.pushState(
          {
            hhNav: true,
            view: 'lessons',
            unit: param,
            unitId: param,
            opts: {},
            scrollY: 0,
          },
          '',
          overviewHref,
        );
      }

      window.history.pushState(
        {
          hhNav: true,
          view: viewName,
          unit: param,
          unitId: param,
          lesson: options?.lessonIndex,
          lessonIndex: options?.lessonIndex,
          opts: safeHistoryOpts,
          scrollY: 0,
        },
        '',
        url,
      );
      if (viewName === 'lessons' && (!options || typeof options.lessonIndex !== 'number')) {
        window._lastLessonsOverviewPushTs = Date.now();
      }
    } catch (e) {}
  }

  // Always close any open Middle East regional map modal on view transitions
  if (typeof window.closeCmeTheaterMapModal === 'function') {
    window.closeCmeTheaterMapModal();
  }

  // Clean up unit-specific sidebar navigation on global views
  const prevUnitBeforeGlobal = state.selectedUnitId || window.currentUnitId || null;
  const isGlobalView =
    viewName === 'dashboard' ||
    viewName === 'schools' ||
    viewName === 'planner' ||
    viewName === 'recaps' ||
    viewName === 'escape-rooms' ||
    viewName === 'research-labs' ||
    viewName === 'profile' ||
    viewName === 'curriculum' ||
    viewName === 'department-portal' ||
    viewName === 'homework-studio' ||
    viewName === 'cover-studio' ||
    viewName === 'competitions' ||
    viewName === 'masterpiece' ||
    viewName === 'gallery' ||
    viewName === 'library' ||
    viewName === 'step-into' ||
    (viewName === 'museum' && (!param || param === 'ALL')) ||
    (viewName === 'booklet' && (!param || param === 'all'));

  if (isGlobalView) {
    if (typeof window !== 'undefined') {
      window._unitReturnOrigin = null;
      window.currentLessonIndex = null;
    }
    state.selectedUnitId = null;
    window.currentUnitId = null;
    state.activeUnitData = null;
    if (appStore && appStore.state) {
      appStore.state.selectedUnitId = null;
      appStore.state.activeUnitData = null;
    }
    if (typeof window.removeFloatingCmeMapButton === 'function') {
      window.removeFloatingCmeMapButton();
    }

    const globalNav = document.getElementById('sidebar-global-nav');
    const unitWorkspace = document.getElementById('sidebar-unit-workspace');
    const staffSection = document.getElementById('sidebar-staff-section');
    const staffDetails = document.getElementById('sidebar-staff-details');
    const gcseReviseCta = document.getElementById('sidebar-gcse-revise-cta');
    if (globalNav) globalNav.style.display = 'flex';
    if (unitWorkspace) {
      unitWorkspace.style.display = 'none';
      unitWorkspace.classList.remove('is-gcse-workspace');
    }
    if (gcseReviseCta) {
      gcseReviseCta.style.display = 'none';
      gcseReviseCta.onclick = null;
    }
    const unitsHeader = document.getElementById('sidebar-units-header');
    const unitLinksEl = document.getElementById('sidebar-unit-links');
    if (unitsHeader && !isKs2PortalSession() && !hasOnlyKs2PinnedUnits()) {
      unitsHeader.setAttribute('aria-expanded', 'true');
      const headerSpan = unitsHeader.querySelector('span');
      if (headerSpan) headerSpan.textContent = 'Units of Study';
      if (unitLinksEl && unitLinksEl.style.display === 'none') {
        unitLinksEl.style.display = 'flex';
      }
    }

    const isKs2NavMode = isKs2PortalSession() || hasOnlyKs2PinnedUnits();
    const hideRestrictedGlobalForKs2 = !isStaffModeActive() && isKs2NavMode;
    ['nav-global-research-labs', 'nav-teachers-hub', 'nav-ks3-planner'].forEach((navId) => {
      const navEl = document.getElementById(navId);
      if (!navEl) return;
      if (hideRestrictedGlobalForKs2) {
        navEl.dataset.hhHiddenByKs2 = '1';
        navEl.style.display = 'none';
      } else {
        delete navEl.dataset.hhHiddenByKs2;
        if (navEl.dataset.hhHiddenBySchool !== '1') {
          navEl.style.display = '';
        }
      }
    });

    ['nav-masterpiece'].forEach((navId) => {
      const navEl = document.getElementById(navId);
      if (!navEl) return;
      if (isKs2NavMode) {
        navEl.dataset.hhHiddenByKs2 = '1';
        navEl.style.display = 'none';
      } else {
        delete navEl.dataset.hhHiddenByKs2;
        if (navEl.dataset.hhHiddenBySchool !== '1') {
          navEl.style.display = '';
        }
      }
    });
    const navStepIntoEl = document.getElementById('nav-step-into');
    if (navStepIntoEl) {
      delete navStepIntoEl.dataset.hhHiddenByKs2;
      if (navStepIntoEl.dataset.hhHiddenBySchool !== '1') {
        navStepIntoEl.style.display = '';
      }
    }

    const globalChallengesLabel = document.querySelector('#nav-global-games-hub span');
    if (globalChallengesLabel) {
      globalChallengesLabel.textContent = isKs2NavMode ? 'History Challenges' : 'Games';
    }
    const globalLibraryLabel = document.querySelector('#nav-global-library span');
    if (globalLibraryLabel) {
      globalLibraryLabel.textContent = isKs2NavMode ? 'Reading Room' : 'The Library';
    }

    document
      .querySelectorAll('#sidebar-global-nav .nav-item, #sidebar-staff-section .nav-item, #sidebar-public-teacher-links .nav-item')
      .forEach((el) => el.classList.remove('active'));

    const activeGlobalId =
      viewName === 'schools'
        ? 'nav-teachers-hub'
        : viewName === 'planner'
          ? 'nav-ks3-planner'
          : viewName === 'library'
          ? 'nav-global-library'
          : viewName === 'escape-rooms'
            ? 'nav-global-escape-rooms'
            : viewName === 'research-labs'
              ? 'nav-global-research-labs'
              : viewName === 'department-portal' || viewName === 'curriculum'
            ? 'nav-department-portal'
            : viewName === 'masterpiece'
              ? 'nav-masterpiece'
              : viewName === 'step-into'
                ? 'nav-step-into'
                : viewName === 'museum'
                ? 'nav-global-museum'
                : viewName === 'competitions'
                ? 'nav-competitions'
                  : 'nav-dashboard';

    const activeGlobalEl = document.getElementById(activeGlobalId);
    if (activeGlobalEl) activeGlobalEl.classList.add('active');
    if (staffDetails && staffSection) {
      const isStaffActiveView = [
        'nav-department-portal',
        'nav-competitions',
      ].includes(activeGlobalId);
      if (isStaffActiveView) staffDetails.open = true;
    }

    [
      'nav-lessons',
      'nav-interactive',
      'nav-arcade',
      'nav-unit-booklet',
      'nav-unit-infographics',
      'nav-timeline',
      'nav-mindmap',
      'nav-mock-exams',
      'nav-decisions',
      'nav-taboo',
      'nav-individuals',
      'nav-reading',
      'nav-unit-step-into',
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    if (typeof window.syncStaffUiState === 'function') {
      window.syncStaffUiState();
    }
    if (typeof window.highlightActiveSidebarUnit === 'function') {
      window.highlightActiveSidebarUnit(null);
    }
    syncContextualPostcardsLinks(null);
  }

  // Handle view rendering
  const trackActiveNavImport = typeof window !== 'undefined' && viewName !== 'dashboard' && viewName !== 'profile';
  if (trackActiveNavImport) {
    window.__hhActiveNavImport = (window.__hhActiveNavImport || 0) + 1;
  }
  try {
  if (viewName === 'dashboard' || viewName === 'profile') {
    renderDashboard();
  } else if (viewName === 'schools') {
    const isIntlRoute = Boolean(
      options?.internationalRoute ||
        (!options?.forceSchoolsPath &&
          typeof window !== 'undefined' &&
          isInternationalPathname(window.location.pathname)),
    );
    const { renderSchoolsShowcase } = await import('./schools_showcase.js');
    renderSchoolsShowcase({
      ...(options || {}),
      initialRoleOverride: options?.role || (isIntlRoute ? 'international' : undefined),
    });
  } else if (viewName === 'planner') {
    const { renderKs3PathwayPlanner } = await import('./ks3_pathway_planner.js');
    renderKs3PathwayPlanner(options || {});
  } else if (viewName === 'recaps') {
    const { renderRapidRecapsHub } = await import('./rapid_recaps_hub.js');
    renderRapidRecapsHub(options || {});
  } else if (viewName === 'escape-rooms') {
    const { renderEscapeRoomsGallery } = await import('./escape_rooms_gallery.js');
    renderEscapeRoomsGallery(options || {});
  } else if (viewName === 'research-labs') {
    const { renderResearchLabsGallery } = await import('./research_labs_gallery.js');
    renderResearchLabsGallery(options || {});
  } else if (viewName === 'arcade') {
    const targetUnit =
      param || state.selectedUnitId || window.currentUnitId || 'edexcel_medicine';
    const isGlobalArcade =
      Boolean(options?.fromGlobal) ||
      window._unitReturnOrigin?.view === 'dashboard' ||
      window._unitReturnOrigin?.view === 'escape-rooms' ||
      window._unitReturnOrigin?.view === 'research-labs' ||
      Boolean(options?.game && getEscapeRoomById(options.game) && !previousUnit);
    await loadUnit(targetUnit);
    if (isGlobalArcade) {
      if (!window._unitReturnOrigin && options?.game && getEscapeRoomById(options.game)) {
        window._unitReturnOrigin = {
          view: 'escape-rooms',
          unitId: null,
          shortLabel: 'Escape Rooms',
        };
      }
      const globalNav = document.getElementById('sidebar-global-nav');
      const unitWorkspace = document.getElementById('sidebar-unit-workspace');
      if (globalNav) globalNav.style.display = 'flex';
      if (unitWorkspace) unitWorkspace.style.display = 'none';
      document
        .querySelectorAll('#sidebar-global-nav .nav-item, #sidebar-staff-section .nav-item')
        .forEach((el) => el.classList.remove('active'));
      const activeId =
        options?.game && getEscapeRoomById(options.game)
          ? 'nav-global-escape-rooms'
          : 'nav-global-games-hub';
      document.getElementById(activeId)?.classList.add('active');
      if (typeof window.syncStaffUiState === 'function') {
        window.syncStaffUiState();
      }
    }
    if (isKs1UnitId(targetUnit)) {
      await switchView('interactive', targetUnit);
      return;
    }
    const { renderArcadeView } = await import('./arcade_zone.js');
    renderArcadeView({ ...(options || {}), unitId: targetUnit, fromGlobal: isGlobalArcade });
  } else if (viewName === 'interactive' || viewName === 'quiz') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'edexcel_medicine';
    await loadUnit(targetUnit);
    if (isKs1UnitId(targetUnit, state.activeUnitData)) {
      await renderInteractiveQuiz(options || {});
    } else if (
      typeof document !== 'undefined' &&
      document.body &&
      document.body.classList.contains('hh-mobile-pupil-mode') &&
      !options?.forceDesktopQuiz
    ) {
      const { renderMobileQuizArena } = await import('./mobile_quiz_arena.js');
      await renderMobileQuizArena(targetUnit, options || {});
    } else {
      renderInteractiveQuiz(options || {});
    }
  } else if (viewName === 'exam-trainer') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'cme_new';
    await loadUnit(targetUnit);
    const { renderGcseExamSpecHub } = await import('./gcse_exam_spec_hub.js');
    await renderGcseExamSpecHub(targetUnit, { ...(options || {}), preservePupilTab: true });
  } else if (viewName === 'timeline') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'cme_new';
    await loadUnit(targetUnit);
    await renderTimeline();
  } else if (viewName === 'mindmap') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'cme_new';
    if (isKs1UnitId(targetUnit)) {
      await switchView('lessons', targetUnit);
      return;
    }
    await loadUnit(targetUnit);
    await renderMindMapView();
  } else if (viewName === 'individuals') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'cme_new';
    await loadUnit(targetUnit);
    await renderIndividualsView(options || {});
  } else if (viewName === 'booklet') {
    const targetUnit =
      param && param !== 'all'
        ? param
        : state.selectedUnitId || window.currentUnitId || 'edexcel_medicine';
    await switchView('lessons', targetUnit);
    setTimeout(() => {
      if (typeof window.openUnitResourceDrawer === 'function') {
        window.openUnitResourceDrawer(targetUnit, 'booklets');
      }
    }, 80);
    return;
  } else if (viewName === 'mock-exams' || viewName === 'exam-practice') {
    let targetUnit = param || state.selectedUnitId || window.currentUnitId || 'cme_new';
    if (options?.initialTab === 'review') {
      const regEntry = UNIT_TITLE_REGISTRY[targetUnit];
      if (!regEntry || regEntry.board !== 'Edexcel') {
        targetUnit = isUnitAllowedForSchool('cme_new') ? 'cme_new' : 'edexcel_medicine';
      }
    }
    if (targetUnit === 'ks2_ww2') {
      await switchView('lessons', 'ks2_ww2');
      return;
    }
    await loadUnit(targetUnit);
    await renderMockExamsView(options || {});
  } else if (viewName === 'lessons') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'edexcel_medicine';
    const hasBlockTarget = options && typeof options.blockIndex === 'number' && options.blockIndex >= 0;
    if (hasBlockTarget) window._suppressLessonAutoScrollTop = true;
    await loadUnit(targetUnit);
    if (options?.openCinemaDrawer && typeof window.getInfographicsManifest === 'function') {
      await window.getInfographicsManifest();
    }
    let targetLessonIdx =
      options && typeof options.lessonIndex === 'number' ? options.lessonIndex : null;
    if (targetLessonIdx === null && options?.lessonId) {
      const uLessons =
        (state.activeUnitData && (state.activeUnitData.lessons || state.activeUnitData.subtopics)) ||
        [];
      const foundIdx = uLessons.findIndex((l) => l && l.id === options.lessonId);
      if (foundIdx >= 0) targetLessonIdx = foundIdx;
    }
    await renderLessonsView(
      targetLessonIdx !== null && targetLessonIdx >= 0
        ? { initialLessonIndex: targetLessonIdx }
        : {},
    );
    if (targetLessonIdx !== null && targetLessonIdx >= 0) {
      if (window.currentLessonIndex !== targetLessonIdx) {
        if (typeof window.viewLessonDetail === 'function') {
          await window.viewLessonDetail(targetLessonIdx, null, true);
        } else if (typeof window.renderLessonByIndex === 'function') {
          await window.renderLessonByIndex(targetLessonIdx, true);
        }
      }
      window.hhRecordLastLesson?.({
        unitId: targetUnit,
        lessonIndex: targetLessonIdx,
      });
      if (hasBlockTarget) {
        highlightNarrativeBlockWhenReady(options.blockIndex);
      }
    } else if (options?.openCinemaDrawer && typeof window.openUnitResourceDrawer === 'function') {
      window.openUnitResourceDrawer(targetUnit, 'infographics');
    }
    if (hasBlockTarget) {
      setTimeout(() => {
        window._suppressLessonAutoScrollTop = false;
      }, 950);
    }
  } else if (viewName === 'curriculum' || viewName === 'department-portal') {
    if (!hasVerifiedStaffSession()) {
      const unlocked =
        typeof window.promptStaffUnlock === 'function' ? window.promptStaffUnlock() : false;
      if (!unlocked) {
        await switchView('dashboard');
        return;
      }
    }
    await ensureFullDatabaseLoaded();
    const { renderDepartmentPortal } = await import('./department_portal.js');
    const portalTab = viewName === 'curriculum' ? 'curriculum' : param;
    await renderDepartmentPortal();
    if (portalTab && typeof window !== 'undefined' && typeof window.switchPortalTab === 'function') {
      window.switchPortalTab(portalTab);
    }
  } else if (viewName === 'competitions') {
    const { renderCompetitionsView } = await import('./competitions_zone.js');
    renderCompetitionsView();
  } else if (viewName === 'museum') {
    const cleanMuseumUnit =
      typeof param === 'string'
        ? param.trim() || 'ALL'
        : param && typeof param === 'object' && typeof param.unitId === 'string'
          ? param.unitId.trim() || 'ALL'
          : 'ALL';
    const isKs1MuseumContext = Boolean(
      isKs1UnitId(cleanMuseumUnit) ||
        (!isStaffModeActive() && (isKs1PortalSession() || hasOnlyKs1PinnedUnits())),
    );
    const safeMuseumUnit =
      isKs1MuseumContext && cleanMuseumUnit !== 'ALL' && !isKs1UnitId(cleanMuseumUnit)
        ? 'ALL'
        : cleanMuseumUnit;
    if (safeMuseumUnit && safeMuseumUnit !== 'ALL') {
      await loadUnit(safeMuseumUnit);
      document
        .querySelectorAll('#sidebar-unit-workspace .nav-item')
        .forEach((el) => el.classList.remove('active'));
      const museumNavEl = document.getElementById('nav-unit-museum');
      if (museumNavEl) museumNavEl.classList.add('active');
    }
    const urlParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isClassicV1Fallback = urlParams?.get('museum') === 'v1';
    const exhibitParam = urlParams?.get('exhibit') || null;
    const tabParam = urlParams?.get('tab') || null;
    const venueParam = urlParams?.get('venue') || '';

    if (!isClassicV1Fallback) {
      const { renderMuseumV2View, openMuseumV2Exhibit } = await import('./engine/museum_v2.js');
      renderMuseumV2View(safeMuseumUnit, {
        initialView: tabParam === 'uk' ? 'uk' : null,
        initialVenueId: venueParam,
      });
      if (exhibitParam && typeof openMuseumV2Exhibit === 'function') {
        try {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('exhibit');
          window.history.replaceState(window.history.state || {}, '', cleanUrl);
        } catch (_) {}
        setTimeout(() => openMuseumV2Exhibit(exhibitParam), 60);
      }
    } else {
      const { renderMuseumArchiveView, openMuseumExhibitLightbox } = await import('./engine/museum_archive.js');
      renderMuseumArchiveView(safeMuseumUnit);
      if (exhibitParam && typeof openMuseumExhibitLightbox === 'function') {
        try {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('exhibit');
          window.history.replaceState(window.history.state || {}, '', cleanUrl);
        } catch (_) {}
        setTimeout(() => openMuseumExhibitLightbox(exhibitParam, false, false), 60);
      }
    }
  } else if (viewName === 'masterpiece' || viewName === 'gallery') {
    await renderMasterpieceView();
  } else if (viewName === 'library') {
    const { renderLibraryView } = await import('./library_hub.js');
    await renderLibraryView(options || {});
  } else if (viewName === 'step-into') {
    const { renderStepIntoView } = await import('./step_into_gallery.js');
    await renderStepIntoView(options || {});
  } else if (viewName === 'reader' || viewName === 'textbook-reader') {
    const unitTarget =
      (param && typeof param === 'string' && param.split(':')[0]) ||
      state.selectedUnitId ||
      window.currentUnitId ||
      'cme_new';
    if (unitTarget && unitTarget !== state.selectedUnitId) {
      await loadUnit(unitTarget);
    }
    const bookQuery =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('book')
        : null;
    const resolvedReaderSpec =
      param && typeof param === 'string' && param.includes(':')
        ? param
        : bookQuery
          ? `${unitTarget}:${bookQuery}`
          : param || unitTarget;
    await renderDigitalReaderView(resolvedReaderSpec);
  } else if (viewName === 'reading' || viewName === 'guided-reading') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'great_war_part2';
    await loadUnit(targetUnit);
    await renderReadingView(options);
  } else if (viewName === 'marking' || viewName === 'answers') {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'great_war_part2';
    await loadUnit(targetUnit);
    await renderMarkingView(options);
  } else if (
    viewName === 'gcse-tracker' ||
    viewName === 'spec-tracker' ||
    viewName === 'revision-builder' ||
    viewName === 'year11-tracker'
  ) {
    const targetUnit = param || state.selectedUnitId || window.currentUnitId || 'cme_new';
    await loadUnit(targetUnit);
    const { renderGcseExamSpecHub } = await import('./gcse_exam_spec_hub.js');
    await renderGcseExamSpecHub(targetUnit, { ...(options || {}), initialTab: 'spec' });
  } else if (viewName === 'homework-studio') {
    const { renderHomeworkStudioView } = await import('./homework_studio.js');
    const mainArea = document.getElementById('main-content') || document.getElementById('content-area');
    await renderHomeworkStudioView(mainArea, {
      ...(options || {}),
      unitId:
        (options && options.unitId) ||
        (options && options.seedState && options.seedState.unitId) ||
        prevUnitBeforeGlobal ||
        undefined,
    });
  } else if (viewName === 'cover-studio') {
    const { renderCoverStudioView } = await import('./cover_studio.js');
    const mainArea = document.getElementById('main-content') || document.getElementById('content-area');
    await renderCoverStudioView(mainArea, {
      ...(options || {}),
      unitId:
        (options && options.unitId) ||
        prevUnitBeforeGlobal ||
        undefined,
    });
  } else {
    const fallbackUnit = param || state.selectedUnitId || window.currentUnitId;
    if (fallbackUnit === 'ks2_ww2') {
      await switchView('lessons', 'ks2_ww2');
      return;
    }
    console.warn(`[Router] Unrecognized view '${viewName}', gracefully falling back to dashboard.`);
    state.selectedUnitId = null;
    window.currentUnitId = null;
    appStore.state.currentView = 'dashboard';
    renderDashboard();
  }
  } finally {
    if (trackActiveNavImport) {
      window.__hhActiveNavImport = Math.max(0, (window.__hhActiveNavImport || 1) - 1);
    }
  }

  // Update dynamic breadcrumbs, header back button & browser document.title
  updateBreadcrumbs();
  updateHeaderBackBtn(viewName);
  if (typeof document !== 'undefined') {
    const hasOpenLesson =
      viewName === 'lessons' &&
      options &&
      typeof options.lessonIndex === 'number' &&
      state.activeUnitData &&
      state.activeUnitData.lessons &&
      state.activeUnitData.lessons[options.lessonIndex];

    if (!hasOpenLesson) {
      const activeId = state.selectedUnitId || (state.activeUnitData && state.activeUnitData.id) || '';
      const unitTitleClean = activeId
        ? getCanonicalUnitTitle(activeId, state.activeUnitData && state.activeUnitData.title)
        : '';
      if (viewName === 'dashboard') {
        document.title = 'HistoryStep';
      } else if (viewName === 'schools') {
        const isIntlRoute = Boolean(
          options?.internationalRoute ||
            (!options?.forceSchoolsPath &&
              typeof window !== 'undefined' &&
              isInternationalPathname(window.location.pathname)),
        );
        document.title = isIntlRoute ? INTERNATIONAL_SEO_PAGE.seoTitle : SCHOOLS_SEO_PAGE.seoTitle;
      } else if (viewName === 'planner') {
        document.title = PLANNER_SEO_PAGE.seoTitle;
      } else if (viewName === 'recaps') {
        document.title = RECAPS_SEO_PAGE.seoTitle;
      } else if (viewName === 'library') {
        document.title =
          isKs2PortalSession() || hasOnlyKs2PinnedUnits()
            ? 'Reading Room — KS2 History Stories | HistoryStep'
            : LIBRARY_HUB_SEO.seoTitle;
      } else if (viewName === 'escape-rooms') {
        document.title = ESCAPE_ROOMS_GALLERY_SEO.seoTitle;
      } else if (viewName === 'research-labs') {
        const activeLabMeta =
          options?.lab && options.lab !== 'overview'
            ? getResearchLabByTabId(options.lab) || getResearchLabBySlug(options.lab)
            : null;
        document.title = activeLabMeta ? activeLabMeta.seoTitle : RESEARCH_LABS_HUB_SEO.seoTitle;
      } else if (viewName === 'mock-exams' || viewName === 'exam-practice') {
        document.title = unitTitleClean
          ? `Mock Exams & Mark Schemes — ${unitTitleClean}`
          : 'Mock Exams & Mark Schemes — HistoryStep';
      } else if (viewName === 'timeline') {
        const tlLabel = String(effectiveTargetUnit || state.selectedUnitId || '').startsWith('ks2_')
          ? 'Story Timeline'
          : 'Timeline';
        document.title = unitTitleClean
          ? `${tlLabel} — ${unitTitleClean}`
          : `${tlLabel} — HistoryStep`;
      } else if (viewName === 'mindmap') {
        document.title = unitTitleClean
          ? `Mind Map Studio — ${unitTitleClean}`
          : 'Mind Map Studio — HistoryStep';
      } else if (viewName === 'reading' || viewName === 'guided-reading') {
        const grList =
          state.activeUnitData && Array.isArray(state.activeUnitData.guided_reading)
            ? state.activeUnitData.guided_reading
            : [];
        const rIdx = typeof options?.lessonIndex === 'number' ? options.lessonIndex : 0;
        if (grList[rIdx]) {
          document.title = buildCleanReadingPageTitle(grList[rIdx]);
        } else if (unitTitleClean) {
          document.title = `Read-Aloud Companion — ${unitTitleClean}`;
        }
      } else if (viewName === 'interactive') {
        document.title = unitTitleClean
          ? `Quiz & Flashcards — ${unitTitleClean}`
          : 'Quiz & Flashcards — HistoryStep';
      } else if (viewName === 'arcade') {
        const challengeLabel = String(param || state.selectedUnitId || '').startsWith('ks2_')
          ? 'History Challenges'
          : 'Games';
        document.title = unitTitleClean
          ? `${challengeLabel} — ${unitTitleClean}`
          : `${challengeLabel} — HistoryStep`;
      } else if (viewName === 'marking') {
        document.title = unitTitleClean
          ? `Marking Bank & Answers — ${unitTitleClean}`
          : 'Marking Bank & Answers — HistoryStep';
      } else if (viewName === 'museum') {
        document.title =
          unitTitleClean && param && param !== 'ALL'
            ? `Museum Archive — ${unitTitleClean}`
            : 'Museum Archive — HistoryStep';
      } else if (viewName === 'homework-studio') {
        document.title = 'Homework Studio & Diary — HistoryStep';
      } else if (viewName === 'cover-studio') {
        document.title = 'Cover Studio — HistoryStep';
      } else if (viewName === 'lessons' && unitTitleClean) {
        document.title = `${unitTitleClean} — HistoryStep`;
      }
    }
  }

  // Attach safe draft preservation to newly rendered container
  const mainContent = document.getElementById('main-content');
  if (mainContent) {
    initDraftPreservation(mainContent, `${param || viewName}`);
  }

  // Secondary tick to ensure newly injected DOM content stays at top if not restoring scroll
  if (!options.skipScrollToTop) {
    requestAnimationFrame(() => scrollToTop(true));
  }
}

// Dynamically fetch and parse the compiled JSON for a unit
async function loadUnit(unitId) {
  const currentLessons = state.activeUnitData
    ? state.activeUnitData.lessons || state.activeUnitData.subtopics
    : null;
  const isStub = Boolean(state.db && state.db[unitId] && state.db[unitId]._isIndexStub);
  const isAlreadyLoaded =
    !isStub && state.selectedUnitId === unitId && currentLessons && currentLessons.length > 0;

  if (!isAlreadyLoaded) {
    state.selectedUnitId = unitId;

    if (!state.db || !state.db[unitId] || state.db[unitId]._isIndexStub) {
      await ensureUnitLoaded(unitId);
    }
    if (!getUnitRuntimeSliceSync(unitId)) {
      await ensureUnitRuntimeSlice(unitId);
    }
    // Lazily hydrate unit-specific bespoke atlas hotkeys / floating map button on unit entry
    if (unitId === 'cme_new' || unitId === 'gcse_middle_east_1945_1995') {
      import('./cme_theater_map.js')
        .then((m) => {
          m.initCmeMapHotkeys?.();
          m.renderFloatingCmeMapButton?.();
        })
        .catch(() => {});
    } else if (unitId === 'first_british_empire') {
      import('./fbe_empire_atlas.js')
        .then((m) => m.initFbeEmpireAtlasHotkeys?.())
        .catch(() => {});
    } else if (unitId === 'american_west') {
      import('./aw_frontier_atlas.js')
        .then((m) => m.initAwFrontierAtlasHotkeys?.())
        .catch(() => {});
    } else if (unitId === 'crime_punishment') {
      import('./cp_britain_whitechapel_atlas.js')
        .then((m) => m.initCpBritainAtlasHotkeys?.())
        .catch(() => {});
    } else if (String(unitId || '').startsWith('ocr_')) {
      import('./ocr_prescribed_sources_vault.js').catch(() => {});
    }

    if (state.db && state.db[unitId]) {
      const unitPayload = state.db[unitId];
      state.activeUnitData = unitPayload.data || (unitPayload.lessons ? unitPayload : {});
      window.currentUnitData = state.activeUnitData;
      window.currentUnitId = unitId;
      if (appStore && appStore.state) {
        appStore.state.activeUnitData = state.activeUnitData;
        appStore.state.selectedUnitId = unitId;
      }
    } else {
      console.error('Unit not found in database.json:', unitId);
      state.activeUnitData = {};
    }

    // Fallback: Dynamically generate quizData from lesson do_now quizzes if missing
    if (!state.activeUnitData.quizData) {
      const extractedQuizData = [];
      const lessonsList = state.activeUnitData.lessons || state.activeUnitData.subtopics || [];
      lessonsList.forEach((lesson, lIdx) => {
        const baseId = lesson.id || `lesson_${lIdx + 1}`;
        const rawQuizzes = lesson.quiz || lesson.quick_quiz || lesson.quiz_questions;
        if (rawQuizzes && Array.isArray(rawQuizzes)) {
          rawQuizzes.forEach((q, idx) => {
            const prompt = q.question || q.q;
            const ans = q.answer || q.a;
            if (prompt && ans && q.options && Array.isArray(q.options)) {
              extractedQuizData.push({
                id: `q_${baseId}_${idx}`,
                question: prompt,
                options: q.options,
                answer: ans,
                distractors: q.options.filter((opt) => opt !== ans),
                explanation:
                  q.explanation || `Core recall question from ${lesson.title || baseId}.`,
              });
            }
          });
        }
        if (lesson.do_now && lesson.do_now.type === 'quiz' && lesson.do_now.questions) {
          lesson.do_now.questions.forEach((q, idx) => {
            extractedQuizData.push({
              id: `q_${baseId}_${idx}`,
              question: q.question,
              options: q.options,
              answer: q.options[q.answer],
              distractors: q.options.filter((opt, i) => i !== q.answer),
              explanation: q.explanation || 'No further explanation provided.',
            });
          });
        }
        if (lesson.part3 && Array.isArray(lesson.part3)) {
          lesson.part3.forEach((stmt, idx) => {
            extractedQuizData.push({
              id: `q_${baseId}_p3_${idx}`,
              question: `True or False: ${stmt.text}`,
              options: ['True', 'False'],
              answer: 'True', // Historically they are all correct core statements
              distractors: ['False'],
              explanation: 'This is a core historical statement from the lesson.',
            });
          });
        }
      });
      if (extractedQuizData.length > 0) {
        state.activeUnitData.quizData = extractedQuizData;
      }
    }

    // Fallback: Map 'timeline' array to 'timelineEvents' if missing but 'timeline' exists
    if (
      !state.activeUnitData.timelineEvents &&
      state.activeUnitData.timeline &&
      Array.isArray(state.activeUnitData.timeline)
    ) {
      state.activeUnitData.timelineEvents = state.activeUnitData.timeline.map((t) => ({
        year: t.date || t.year,
        text: t.detail || t.description || t.text || '',
        title: t.title || t.event || '',
      }));
    }

    // Add loaded questions to general index to support Leitner status mapping
    if (!state.allQuestions) state.allQuestions = [];
    if (state.activeUnitData.quizData) {
      state.activeUnitData.quizData.forEach((q) => {
        if (!state.allQuestions.some((existing) => existing.id === q.id)) {
          state.allQuestions.push(q);
        }
      });
    }
  }

  updateSidebarForUnit(unitId, state.activeUnitData);
  if (typeof window.renderFloatingCmeMapButton === 'function') {
    window.renderFloatingCmeMapButton();
  }
}

function updateSidebarForUnit(unitId, unitData = {}) {
  syncKs2PortalState(unitId, unitData, appStore.state.currentView || state.currentView);
  const globalNav = document.getElementById('sidebar-global-nav');
  const unitWorkspace = document.getElementById('sidebar-unit-workspace');
  if (globalNav) globalNav.style.display = 'none';
  if (unitWorkspace) unitWorkspace.style.display = 'flex';
  if (typeof window.syncStaffUiState === 'function') {
    window.syncStaffUiState();
  }

  // Handle classroom lockdown mode and KS2 portal navigation
  const unitBackBtn = document.getElementById('unit-nav-back');
  const urlParams = new URLSearchParams(window.location.search);
  const isLocked =
    urlParams.get('locked') === 'true' ||
    urlParams.get('mode') === 'pupil' ||
    urlParams.get('safeguard') === 'true';
  let isPortalKs2Stored = false;
  try {
    isPortalKs2Stored =
      typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_portal') === 'ks2';
  } catch (_) {}
  const isKs2Active =
    isPortalKs2Stored ||
    urlParams.get('portal') === 'ks2' ||
    isKs2UnitIdentifier(unitId, unitData);

  const sidebarUnitsContainer = document.getElementById('sidebar-unit-links');
  const sidebarUnitsHeader = document.getElementById('sidebar-units-header');
  const gcseReviseCta = document.getElementById('sidebar-gcse-revise-cta');

  const isTrip = unitData && unitData.type === 'trip';
  const isOcrUnitNav = String(unitId || '').startsWith('ocr_');
  const isAqaUnitNav = String(unitId || '').startsWith('aqa_');
  const isCieUnitNav = String(unitId || '').startsWith('cie_') || String(unitId || '').startsWith('igcse_edexcel_');
  const isGcseUnitNav =
    !isTrip &&
    !isKs2Active &&
    ([
      'crime_punishment',
      'edexcel_medicine',
      'migrants_britain',
      'warfare_british_society',
      'warfare_through_time',
      'anglo_saxon_norman',
      'richard_and_john',
      'henry_viii_ministers',
      'eee',
      'american_west',
      'british_america',
      'spain_new_world',
      'gcse_cold_war',
      'cme_new',
      'russia_soviet_union',
      'maos_china',
      'weimar_nazi_germany',
      'usa',
    ].includes(unitId) ||
      isOcrUnitNav ||
      isAqaUnitNav ||
      isCieUnitNav);

  if (unitWorkspace) {
    unitWorkspace.classList.toggle('is-gcse-workspace', Boolean(isGcseUnitNav));
  }
  if (gcseReviseCta) {
    if (isGcseUnitNav) {
      gcseReviseCta.style.display = 'flex';
      refreshSidebarGcseRevisePill();
      const triggerGuided = (e) => {
        if (e) e.preventDefault();
        const curV = appStore.state.currentView || state.currentView;
        const activeLessonIdx =
          curV === 'lessons' &&
          typeof window.currentLessonIndex === 'number' &&
          window.currentLessonIndex >= 0
            ? window.currentLessonIndex
            : null;
        openGcseGuidedRevision(unitId, { lessonIndex: activeLessonIdx });
      };
      gcseReviseCta.onclick = triggerGuided;
      gcseReviseCta.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') triggerGuided(e);
      };
    } else {
      gcseReviseCta.style.display = 'none';
      gcseReviseCta.onclick = null;
      gcseReviseCta.onkeydown = null;
    }
  }

  if (isLocked) {
    if (unitBackBtn) unitBackBtn.style.display = 'none';
    if (sidebarUnitsContainer) {
      sidebarUnitsContainer.style.display = 'none';
      sidebarUnitsContainer.innerHTML = '';
    }
    if (sidebarUnitsHeader) sidebarUnitsHeader.style.display = 'none';

    // Inject visible Safeguard Active indicator
    let badge = document.getElementById('sidebar-safeguard-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'sidebar-safeguard-badge';
      badge.style.cssText =
        'margin: 6px 12px 10px 12px; background: rgba(30, 58, 138, 0.35); border: 1px solid rgba(96, 165, 250, 0.45); border-radius: 6px; padding: 6px 10px; font-size: 0.72rem; color: #93c5fd; display: flex; align-items: center; gap: 8px; font-family: Inter, sans-serif;';
      badge.innerHTML =
        '<i class="fa-solid fa-shield-halved" style="color: #60a5fa; font-size: 0.85rem;"></i><span><strong>Classroom Safeguard Active</strong></span>';
      const unitCard = document.getElementById('sidebar-unit-card');
      if (unitCard && unitCard.parentNode) {
        unitCard.parentNode.insertBefore(badge, unitCard.nextSibling);
      }
    }
  } else {
    const existingBadge = document.getElementById('sidebar-safeguard-badge');
    if (existingBadge) existingBadge.remove();

    if (unitBackBtn) {
      unitBackBtn.style.display = 'flex';
      unitBackBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i><span>Dashboard</span>';
      unitBackBtn.onclick = (e) => {
        if (e) e.preventDefault();
        switchView('dashboard');
      };
    }
    if (sidebarUnitsHeader) {
      sidebarUnitsHeader.style.display = 'flex';
      sidebarUnitsHeader.setAttribute('aria-expanded', 'false');
      const headerSpan = sidebarUnitsHeader.querySelector('span');
      if (headerSpan) headerSpan.textContent = 'Switch Course';
    }
    if (sidebarUnitsContainer) sidebarUnitsContainer.style.display = 'none';
  }

  const navDecisions = document.getElementById('nav-decisions');
  const navTaboo = document.getElementById('nav-taboo');
  const navLessons = document.getElementById('nav-lessons');
  const navLessonsLabel = document.getElementById('nav-lessons-label');
  const navLessonsCountPill = document.getElementById('nav-lessons-count-pill');
  const navInteractive = document.getElementById('nav-interactive');
  const navArcade = document.getElementById('nav-arcade');
  const navTimeline = document.getElementById('nav-timeline');
  const navMindmap = document.getElementById('nav-mindmap');
  const navUnitBooklet = document.getElementById('nav-unit-booklet');
  const navUnitInfographics = document.getElementById('nav-unit-infographics');
  const navMockExams = document.getElementById('nav-mock-exams');
  const navIndividuals = document.getElementById('nav-individuals');
  const navReading = document.getElementById('nav-reading');

  const unitKeystage = document.getElementById('sidebar-unit-keystage');
  const unitTitleEl = document.getElementById('sidebar-unit-title');

  // Set KeyStage badge
  let ksLabel = 'KS3 HISTORY';
  if (unitId.startsWith('cie_')) {
    ksLabel = 'CAMBRIDGE IGCSE (0470/0977)';
  } else if (unitId.startsWith('igcse_edexcel_')) {
    ksLabel = 'EDEXCEL IGCSE (4HI1)';
  } else if (unitId.startsWith('ocr_')) {
    ksLabel = 'OCR ANCIENT HISTORY (J198)';
  } else if (unitId.startsWith('aqa_')) {
    ksLabel = 'AQA GCSE (8145)';
  } else if (
    unitId.startsWith('gcse_') ||
    unitId === 'spain_new_world' ||
    unitId === 'british_america' ||
    unitId === 'american_west' ||
    unitId === 'anglo_saxon_norman' ||
    unitId === 'richard_and_john' ||
    unitId === 'henry_viii_ministers' ||
    unitId === 'cme_new' ||
    unitId === 'weimar_nazi_germany' ||
    unitId === 'russia_soviet_union' ||
    unitId === 'maos_china' ||
    unitId === 'crime_punishment' ||
    unitId === 'edexcel_medicine' ||
    unitId === 'migrants_britain' ||
    unitId === 'warfare_british_society' ||
    unitId === 'eee' ||
    unitId === 'usa'
  ) {
    ksLabel = 'EDEXCEL GCSE';
  } else if (
    unitData.is_ks1 ||
    unitId.startsWith('ks1_') ||
    (unitData.keyStage && unitData.keyStage.toLowerCase().includes('stage 1'))
  ) {
    ksLabel = 'KEY STAGE 1';
  } else if (
    unitData.is_ks2 ||
    unitId.startsWith('ks2_') ||
    (unitData.keyStage && unitData.keyStage.toLowerCase().includes('stage 2'))
  ) {
    ksLabel = 'KEY STAGE 2';
  } else if (isTrip) {
    ksLabel = 'BATTLEFIELD TOUR';
  }
  if (unitKeystage) unitKeystage.textContent = ksLabel;

  // Populate inline Save to My Courses button on sidebar unit card
  const sidebarSaveBtn = document.getElementById('sidebar-unit-save-btn');
  if (sidebarSaveBtn) {
    const navParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
    const isLockedNav = Boolean(
      navParams &&
        (navParams.get('locked') === 'true' ||
          navParams.get('mode') === 'pupil' ||
          navParams.get('safeguard') === 'true'),
    );
    if (isTrip || isLockedNav || !unitId) {
      sidebarSaveBtn.style.display = 'none';
      sidebarSaveBtn.removeAttribute('data-pin-unit');
    } else {
      const isUnitSaved = getPinnedUnits().includes(unitId);
      sidebarSaveBtn.style.display = 'inline-flex';
      sidebarSaveBtn.setAttribute('data-pin-unit', unitId);
      sidebarSaveBtn.classList.toggle('is-pinned', isUnitSaved);
      sidebarSaveBtn.setAttribute('aria-pressed', isUnitSaved ? 'true' : 'false');
      sidebarSaveBtn.title = isUnitSaved ? 'In My Courses (click to remove)' : 'Save to My Courses';
      sidebarSaveBtn.innerHTML = `<i class="fa-solid ${isUnitSaved ? 'fa-check' : 'fa-thumbtack'}" aria-hidden="true"></i><span>${isUnitSaved ? 'Saved' : 'Save'}</span>`;
      sidebarSaveBtn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (typeof window.hhToggleUnitPin === 'function') {
          window.hhToggleUnitPin(unitId);
        }
      };
    }
  }

  // Set Unit Title
  if (unitTitleEl) {
    const rawTitle = unitData.title || (unitData.meta && unitData.meta.title) || 'Unit Scheme of Work';
    unitTitleEl.textContent = getSidebarUnitTitle(unitId, rawTitle);
  }
  syncContextualPostcardsLinks(unitId);

  // Wire Unit Card click handler (Always returns to Unit Overview)
  // Keep role="button"/tabindex on #sidebar-unit-title so #sidebar-unit-save-btn is never nested inside a button
  const unitCard = document.getElementById('sidebar-unit-card');
  if (unitCard) {
    unitCard.removeAttribute('role');
    unitCard.removeAttribute('tabindex');
    unitCard.title = 'Return to Unit Overview';
    unitCard.onmouseenter = null;

    const handleUnitCardClick = (e) => {
      if (e && e.target && e.target.closest('#sidebar-unit-save-btn')) return;
      if (e) e.preventDefault();
      window._unitReturnOrigin = null;
      window.currentLessonIndex = null;
      if (state) state.activeLessonIndex = null;
      switchView('lessons', unitId);
    };

    unitCard.onclick = handleUnitCardClick;
    unitCard.onkeydown = null;
    if (unitTitleEl) {
      unitTitleEl.setAttribute('role', 'button');
      unitTitleEl.setAttribute('tabindex', '0');
      unitTitleEl.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleUnitCardClick(e);
        }
      };
    }
  }

  // Calculate and display Lesson Count Micro-Badge
  const lessons = unitData.lessons || unitData.subtopics || [];
  const lessonCount = lessons.length;
  if (navLessonsCountPill) {
    navLessonsCountPill.textContent = isTrip ? `${lessonCount} Stops` : `${lessonCount}`;
    navLessonsCountPill.style.display = lessonCount > 0 ? 'inline-flex' : 'none';
  }

  if (isTrip) {
    if (typeof window.highlightActiveSidebarUnit === 'function') {
      window.highlightActiveSidebarUnit(unitId);
    }
    return;
  }

  // Standard Curriculum Unit: Configure consolidated tabs
  const isKs1UnitNav = isKs1UnitId(unitId, unitData);
  const topTree = document.getElementById('sidebar-lessons-tree');
  const chevron = document.getElementById('nav-lessons-chevron');

  if (navLessons) {
    navLessons.style.display = 'flex';
    delete navLessons.dataset.action;
    navLessons.dataset.view = 'lessons';
    navLessons.dataset.unit = unitId;
    if (navLessonsLabel)
      navLessonsLabel.textContent = isTrip ? 'Tour Itinerary' : isKs1UnitNav ? 'Story Lessons' : 'Lessons';

    // Populate Unit Workspace direct lesson tree
    const lessonsList = unitData.lessons || unitData.subtopics || [];
    if (topTree && lessonsList.length > 0) {
      topTree.innerHTML = '';
      let qsAll = {};
      try {
        qsAll = JSON.parse(localStorage.getItem('hh_quick_story_progress_v1') || '{}') || {};
      } catch (_) {}
      const manualMap = getManualDoneMap();
      const hasLessonZero = (lessonsList[0] && (lessonsList[0].id === 'lesson_0' || (lessonsList[0].title && lessonsList[0].title.includes('KT 1.0'))));
      lessonsList.forEach((sub, idx) => {
        const item = document.createElement('div');
        item.className = 'sidebar-lesson-item';
        item.setAttribute('data-lesson-index', idx);
        item.setAttribute('data-lesson-id', sub.id || '');
        item.setAttribute('data-unit-id', unitId || '');
        const rawTitle = sub.title || (hasLessonZero && idx === 0 ? 'Intro Lesson' : `Lesson ${hasLessonZero ? idx : idx + 1}`);
        let cleanTitle = rawTitle.replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '').trim();
        if (isKs1UnitNav) {
          try {
            const p = new URLSearchParams(window.location.search || '');
            const wlSchool = (p.get('school') || '').trim().slice(0, 60);
            const wlTown = (p.get('town') || '').trim().slice(0, 60);
            if (wlSchool) {
              cleanTitle = cleanTitle.replace(/\{\{SCHOOL\}\}/g, wlSchool).replace(/\bour school\b/gi, wlSchool);
            }
            if (wlTown) {
              cleanTitle = cleanTitle.replace(/\{\{TOWN\}\}/g, wlTown).replace(/\bour town\b/gi, wlTown);
            }
          } catch (_) {}
        }
        const badgeText = hasLessonZero ? (idx === 0 ? '0' : idx) : (idx + 1);
        item.setAttribute('data-badge-num', String(badgeText));
        const done = isLessonDone(unitId, sub.id, { qsAll, manualMap });
        if (done) {
          item.classList.add('is-done');
          item.setAttribute('aria-label', `${cleanTitle} (Completed)`);
        }
        item.innerHTML = `
          <span class="sidebar-lesson-badge">${done ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : badgeText}</span>
          <span class="sidebar-lesson-title-text" title="${cleanTitle.replace(/"/g, '&quot;')}">${cleanTitle}</span>
        `;
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          window._unitReturnOrigin = null;
          const currentActiveView = appStore.state.currentView || state.currentView;
          if (currentActiveView === 'lessons' && typeof window.viewLessonDetail === 'function') {
            window.viewLessonDetail(idx);
          } else {
            switchView('lessons', unitId, false, { lessonIndex: idx });
          }
          if (typeof window.highlightActiveSidebarLesson === 'function') {
            window.highlightActiveSidebarLesson(idx);
          }
          // Mobile drawer auto-close
          const sidebar = document.getElementById('app-sidebar');
          const overlay = document.querySelector('.sidebar-overlay');
          if (window.innerWidth < 933 && sidebar && overlay) {
            sidebar.classList.remove('mobile-open');
            overlay.classList.remove('active');
          }
        });
        topTree.appendChild(item);
      });

      // Collapse lesson tree on Unit Overview; auto-expand only when inside a specific lesson
      const curIdx =
        state && typeof state.activeLessonIndex === 'number'
          ? state.activeLessonIndex
          : typeof window.currentLessonIndex === 'number'
            ? window.currentLessonIndex
            : null;
      const startTreeOpen = curIdx !== null && curIdx >= 0;
      topTree.style.display = startTreeOpen ? 'flex' : 'none';
      navLessons.setAttribute('aria-expanded', startTreeOpen ? 'true' : 'false');
      if (chevron) {
        chevron.style.display = 'inline-block';
        chevron.style.transform = startTreeOpen ? 'rotate(180deg)' : 'rotate(0deg)';
      }
      if (typeof window.highlightActiveSidebarLesson === 'function') {
        window.highlightActiveSidebarLesson(curIdx);
      }
    } else if (topTree) {
      topTree.style.display = 'none';
      topTree.innerHTML = '';
      navLessons.setAttribute('aria-expanded', 'false');
      if (chevron) chevron.style.display = 'none';
    }

    // Toggle accordion interaction
    const toggleTree = (e) => {
      if (e) e.stopPropagation();
      if (!topTree || topTree.children.length === 0) return;
      const isHidden = topTree.style.display === 'none';
      topTree.style.display = isHidden ? 'flex' : 'none';
      navLessons.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      if (chevron) chevron.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
    };

    if (chevron) {
      chevron.onclick = toggleTree;
    }

    navLessons.onclick = (e) => {
      if (e) e.stopPropagation();
      window._unitReturnOrigin = null;
      const isCurrentlyLessons =
        (appStore.state.currentView === 'lessons' || (state && state.currentView === 'lessons')) &&
        state.selectedUnitId === unitId;
      const isInsideActiveLesson =
        isCurrentlyLessons &&
        typeof window.currentLessonIndex === 'number' &&
        window.currentLessonIndex >= 0;
      if (isCurrentlyLessons && !isInsideActiveLesson && topTree && topTree.children.length > 0) {
        toggleTree(e);
      } else {
        window.currentLessonIndex = null;
        if (state) state.activeLessonIndex = null;
        switchView('lessons', unitId);
      }
    };
  }

  // Universal Living Chronological Timeline (visible across all 26 curriculum units)
  const hasTimeline = Boolean(unitId);

  if (navTimeline && hasTimeline) {
    navTimeline.style.display = 'flex';
    delete navTimeline.dataset.action;
    navTimeline.dataset.view = 'timeline';
    navTimeline.dataset.unit = unitId;
    navTimeline.innerHTML =
      isKs1UnitNav || String(unitId || '').startsWith('ks2_')
        ? '<i class="fa-solid fa-compass" style="color: #3b82f6;"></i><span>Story Timeline</span>'
        : '<i class="fa-solid fa-clock-rotate-left" style="color: #10b981;"></i><span>Timeline</span>';
    navTimeline.onclick = (e) => {
      if (e) e.stopPropagation();
      const curView = appStore.state.currentView || state.currentView;
      if (curView !== 'timeline') {
        saveUnitReturnOrigin();
      }
      switchView('timeline', unitId);
    };
  } else if (navTimeline) {
    navTimeline.style.display = 'none';
  }

  // Universal 5-Ring Mind Map Studio (GCSE, KS3 & KS2 — hidden on KS1 infant units)
  if (navMindmap && Boolean(unitId) && !isKs1UnitNav) {
    navMindmap.style.display = 'flex';
    delete navMindmap.dataset.action;
    navMindmap.dataset.view = 'mindmap';
    navMindmap.dataset.unit = unitId;
    navMindmap.innerHTML =
      '<i class="fa-solid fa-diagram-project" style="color: #f59e0b;"></i><span>Mind Map</span>';
    navMindmap.onclick = (e) => {
      if (e) e.stopPropagation();
      saveUnitReturnOrigin();
      switchView('mindmap', unitId);
    };
  } else if (navMindmap) {
    navMindmap.style.display = 'none';
  }

  // Universal Games Hub (KS2, KS3 & GCSE — hidden on KS1 infant units & when paused for school)
  if (navArcade) {
    if (!isKs1UnitNav && isGamesHubEnabledForSchool()) {
      navArcade.style.display = 'flex';
      delete navArcade.dataset.hhHiddenBySchool;
    } else {
      navArcade.style.display = 'none';
      if (!isKs1UnitNav) navArcade.dataset.hhHiddenBySchool = '1';
      else delete navArcade.dataset.hhHiddenBySchool;
    }
    delete navArcade.dataset.action;
    navArcade.dataset.view = 'arcade';
    navArcade.dataset.unit = unitId;
    const arcadeLabel = isKs2Active ? 'History Challenges' : 'Games';
    navArcade.innerHTML =
      `<i class="fa-solid fa-gamepad" style="color: #34d399;"></i><span>${arcadeLabel}</span>`;
    navArcade.onclick = (e) => {
      if (e) e.stopPropagation();
      saveUnitReturnOrigin();
      switchView('arcade', unitId, false, { lessonScope: 'all', game: 'lobby' });
    };
  }
  const navUnitResearchLabs =
    document.getElementById('nav-unit-research-labs') ||
    document.getElementById('nav-unit-escape-rooms');
  const hideResearchLabsForKs2 = Boolean((isKs2Active && !isStaffModeActive()) || isKs1UnitNav);
  const showUnitResearchLabs = !isLocked && isEscapeRoomsEnabledForSchool() && !hideResearchLabsForKs2;
  if (navUnitResearchLabs) {
    if (hideResearchLabsForKs2) {
      navUnitResearchLabs.dataset.hhHiddenByKs2 = '1';
    } else {
      delete navUnitResearchLabs.dataset.hhHiddenByKs2;
    }
    navUnitResearchLabs.style.display = showUnitResearchLabs ? 'flex' : 'none';
  }
  const navUnitMuseum = document.getElementById('nav-unit-museum');
  const urlParamsMuseum =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isClassicMuseumV1 = urlParamsMuseum?.get('museum') === 'v1';
  const mProg = unitId ? getLightweightUnitMuseumProgress(unitId) : { hasCollection: false, unlockedCount: 0, total: 0 };
  const showUnitMuseum = Boolean(
    !isLocked &&
      !isKs1UnitNav &&
      unitId &&
      ((!isClassicMuseumV1 && unitId === 'the_shoah') || mProg.hasCollection),
  );
  if (navUnitMuseum) {
    if (showUnitMuseum) {
      const countEl = document.getElementById('nav-unit-museum-count');
      if (unitId === 'the_shoah') {
        if (countEl) {
          countEl.setAttribute('data-museum-unit', 'the_shoah');
          countEl.textContent = '';
        }
      } else if (countEl && mProg.hasCollection) {
        countEl.setAttribute('data-museum-unit', unitId);
        countEl.textContent = isClassicMuseumV1
          ? `(${mProg.unlockedCount}/${mProg.total})`
          : `(${mProg.total})`;
      }
      navUnitMuseum.style.display = 'flex';
      navUnitMuseum.onclick = (e) => {
        if (e) e.stopPropagation();
        switchView('museum', unitId);
      };
    } else {
      navUnitMuseum.style.display = 'none';
      navUnitMuseum.onclick = null;
    }
  }
  const navUnitStepInto = document.getElementById('nav-unit-step-into');
  const rawStepIntoPlace = !isLocked && unitId ? getStepIntoForUnit(unitId) : null;
  const unitStepIntoPlace =
    rawStepIntoPlace &&
    (!isKs1UnitNav || rawStepIntoPlace.ks1Safe === true) &&
    (!isKs2Active || rawStepIntoPlace.ks2Safe === true)
      ? rawStepIntoPlace
      : null;
  const showUnitStepInto = Boolean(unitStepIntoPlace);
  if (navUnitStepInto) {
    if (showUnitStepInto) {
      const lbl = document.getElementById('nav-unit-step-into-label');
      if (lbl) lbl.textContent = unitStepIntoPlace.title;
      navUnitStepInto.style.display = 'flex';
      navUnitStepInto.onclick = (e) => {
        if (e) e.stopPropagation();
        if (typeof window.hhOpenStepInto === 'function') {
          window.hhOpenStepInto(unitStepIntoPlace.id, {
            standIdx: 0,
            backLabel: 'Back to Unit',
            ...(isKs1UnitNav ? { ks1Only: true } : {}),
          });
        }
      };
    } else {
      navUnitStepInto.style.display = 'none';
      navUnitStepInto.onclick = null;
    }
  }
  const learnGroupLbl = document.getElementById('sidebar-unit-group-learn');
  if (learnGroupLbl) {
    learnGroupLbl.textContent = isKs1UnitNav ? 'Our Topic' : isKs2Active ? 'Learn' : 'Study Path';
  }
  const exploreGroupLbl = document.getElementById('sidebar-unit-group-explore');
  if (exploreGroupLbl) {
    exploreGroupLbl.style.display = 'none';
  }
  const reviseGroupLbl = document.getElementById('sidebar-unit-group-revise');
  if (reviseGroupLbl) {
    reviseGroupLbl.style.display = 'none';
  }

  // Interactive Quiz & Flashcards (KS1 uses calm audio-first Picture Quiz & Star Words)
  if (navInteractive) {
    navInteractive.style.display = 'flex';
    delete navInteractive.dataset.action;
    navInteractive.dataset.view = 'interactive';
    navInteractive.dataset.unit = unitId;
    navInteractive.innerHTML = isKs1UnitNav
      ? '<i class="fa-solid fa-star" style="color: #fbbf24;"></i><span>Picture Quiz &amp; Star Words</span>'
      : '<i class="fa-solid fa-bolt" style="color: #a78bfa;"></i><span>Quiz &amp; Flashcards</span>';
    navInteractive.onclick = (e) => {
      if (e) e.stopPropagation();
      saveUnitReturnOrigin();
      switchView('interactive', unitId);
    };
  }

  const catalogEntry = getUnitCatalogEntry(unitId);

  // Rapid Maps (1-Min 2-Pass Revision — strictly scoped to units with a Rapid Map manifest)
  const isKs2UnitNav = isKs2UnitIdentifier(unitId, unitData);
  const navUnitRapidMaps = document.getElementById('nav-unit-rapid-maps');
  const hasRapidMapsUnit = Boolean(
    !isKs1UnitNav &&
      !isKs2UnitNav &&
      typeof window !== 'undefined' &&
      typeof window.hasRapidMapUnit === 'function' &&
      window.hasRapidMapUnit(unitId),
  );
  if (navUnitRapidMaps) {
    navUnitRapidMaps.style.display = hasRapidMapsUnit ? 'flex' : 'none';
    if (hasRapidMapsUnit) {
      const openRapidMaps = (e) => {
        if (e) e.stopPropagation();
        if (window.innerWidth < 933) {
          document.getElementById('app-sidebar')?.classList.remove('mobile-open');
          document.querySelector('.sidebar-overlay')?.classList.remove('active');
        }
        window.openRapidMapModal?.(unitId, null, { autoNext: true });
      };
      navUnitRapidMaps.onclick = openRapidMaps;
      navUnitRapidMaps.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openRapidMaps(e);
        }
      };
    } else {
      navUnitRapidMaps.onclick = null;
      navUnitRapidMaps.onkeydown = null;
    }
  }

  // QR Deep-Link support: /<unit-slug>/?recap=1 or ?recap=<lessonId>
  if (hasRapidMapsUnit && typeof window !== 'undefined') {
    const recapParam = new URLSearchParams(window.location.search || '').get('recap');
    if (recapParam) {
      const key = `${unitId}::${recapParam}`;
      if (lastConsumedRecapKey !== key) {
        lastConsumedRecapKey = key;
        const targetLessonId = recapParam === '1' || recapParam === 'true' ? null : recapParam;
        setTimeout(() => {
          window.openRapidMapModal?.(unitId, targetLessonId, { autoplay: false, autoNext: true });
        }, 120);
      }
    }
  }

  // AQA Historic Environment KDP Book QR Deep-Link: ?unit=aqa_elizabethan_england&lesson=lesson_13&site=2027&blurt=c1..c7
  if (typeof window !== 'undefined') {
    const qParams = new URLSearchParams(window.location.search || '');
    const blurtParam = (qParams.get('blurt') || '').trim().toLowerCase();
    const siteParam = (qParams.get('site') || '').trim();
    if (blurtParam) {
      const heRecapMap = {
        'aqa_elizabethan_england:2027': 'aqa_he_elizabeth_2027_spanish_armada',
        'aqa_norman_england:2027': 'aqa_he_norman_2027_battle_of_hastings',
      };
      const heRecapUnitId = heRecapMap[`${unitId}:${siteParam || '2027'}`];
      if (
        heRecapUnitId &&
        typeof window.hasRapidMapUnit === 'function' &&
        window.hasRapidMapUnit(heRecapUnitId)
      ) {
        const key = `${heRecapUnitId}::${blurtParam}`;
        if (lastConsumedRecapKey !== key) {
          lastConsumedRecapKey = key;
          const m = blurtParam.match(/^(?:c|criterion_?)([1-7])$/);
          const targetCriterionId = m
            ? `criterion_${m[1]}`
            : blurtParam === '1' || blurtParam === 'true'
              ? 'criterion_1'
              : blurtParam;
          setTimeout(() => {
            window.openRapidMapModal?.(heRecapUnitId, targetCriterionId, { autoplay: false, autoNext: true });
          }, 140);
        }
      }
    }
  }

  // Unit Cinema & Visual Overviews (promoted into STUDY PATH on GCSE/KS3; stays inside Explore More on KS2)
  const manifestInfos =
    typeof window !== 'undefined' &&
    window.__INFOGRAPHICS_MANIFEST__ &&
    Array.isArray(window.__INFOGRAPHICS_MANIFEST__[unitId])
      ? window.__INFOGRAPHICS_MANIFEST__[unitId].filter((it) => it && (it.image || it.interactiveUrl))
      : [];
  const hasCatalogInfographics = Boolean(
    (!isKs2UnitNav &&
      catalogEntry &&
      Array.isArray(catalogEntry.courseInfographics) &&
      catalogEntry.courseInfographics.length > 0) ||
      manifestInfos.length > 0,
  );
  if (navUnitInfographics) {
    const unitWorkspaceEl = document.getElementById('sidebar-unit-workspace');
    const reviseCtaEl = document.getElementById('sidebar-gcse-revise-cta');
    const exploreContentEl = document.getElementById('sidebar-unit-explore-content');
    if (!isKs1UnitNav && !isKs2UnitNav && unitWorkspaceEl && reviseCtaEl) {
      if (navUnitInfographics.parentElement !== unitWorkspaceEl || navUnitInfographics.nextElementSibling !== reviseCtaEl) {
        unitWorkspaceEl.insertBefore(navUnitInfographics, reviseCtaEl);
      }
      navUnitInfographics.innerHTML =
        '<i class="fa-solid fa-film" style="color: #fbbf24;"></i><span>2-Min Stories</span>';
    } else {
      if (exploreContentEl && navUnitInfographics.parentElement !== exploreContentEl) {
        exploreContentEl.insertBefore(navUnitInfographics, exploreContentEl.firstChild);
      }
      navUnitInfographics.innerHTML =
        `<i class="fa-solid fa-film" style="color: #fbbf24;"></i><span>${isKs2UnitNav ? 'Storytime Cinema' : '2-Min Stories'}</span>`;
    }
    navUnitInfographics.style.display = hasCatalogInfographics ? 'flex' : 'none';
    delete navUnitInfographics.dataset.action;
    if (
      !hasCatalogInfographics &&
      typeof window !== 'undefined' &&
      !(window.__INFOGRAPHICS_MANIFEST__ && Array.isArray(window.__INFOGRAPHICS_MANIFEST__[unitId])) &&
      typeof window.getInfographicsManifest === 'function'
    ) {
      window.getInfographicsManifest().then((m) => {
        const list = Array.isArray(m?.[unitId]) ? m[unitId].filter((it) => it && (it.image || it.interactiveUrl)) : [];
        if (list.length > 0 && state.selectedUnitId === unitId) {
          navUnitInfographics.style.display = 'flex';
        }
      }).catch(() => {});
    }
    navUnitInfographics.onclick = async (e) => {
      if (e) e.stopPropagation();
      const curView = appStore.state.currentView || state.currentView;
      const inLesson = typeof window.currentLessonIndex === 'number' && window.currentLessonIndex >= 0;
      if (curView !== 'lessons' || inLesson) {
        window.currentLessonIndex = null;
        if (state) state.activeLessonIndex = null;
        await switchView('lessons', unitId);
      }
      document.querySelectorAll('#sidebar-unit-workspace .nav-item').forEach((el) => {
        el.classList.remove('active');
      });
      navUnitInfographics.classList.add('active');
      setTimeout(() => {
        if (typeof window.openUnitResourceDrawer === 'function') {
          window.openUnitResourceDrawer(unitId, 'infographics');
        }
      }, 60);
    };
  }

  // GCSE Exam Practice (visible only on GCSE assessment units)
  const hasMockExams = Boolean(
    isOcrUnitNav ||
      (isGcseUnitNav &&
        unitData.mock_exams &&
        Array.isArray(unitData.mock_exams) &&
        unitData.mock_exams.length > 0),
  );
  if (navMockExams && hasMockExams) {
    navMockExams.style.display = 'flex';
    delete navMockExams.dataset.action;
    navMockExams.dataset.view = 'mock-exams';
    navMockExams.dataset.unit = unitId;
    navMockExams.innerHTML =
      '<i class="fa-solid fa-file-signature" style="color: #6366f1;"></i><span>Exam Practice</span>';
    navMockExams.onclick = (e) => {
      if (e) e.stopPropagation();
      saveUnitReturnOrigin();
      switchView('mock-exams', unitId);
    };
  } else if (navMockExams) {
    navMockExams.style.display = 'none';
  }

  // Literary Companion (KS2–KS3 Guided Reading) OR Read-Aloud Web Storybook (KS1)
  const hasGuidedReading = Boolean(
    !isGcseUnitNav &&
      !isKs1UnitNav &&
      unitData.guided_reading &&
      Array.isArray(unitData.guided_reading) &&
      unitData.guided_reading.length > 0,
  );
  if (navReading && isKs1UnitNav) {
    navReading.style.display = 'flex';
    delete navReading.dataset.action;
    navReading.dataset.view = 'reading';
    navReading.dataset.unit = unitId;
    navReading.innerHTML =
      '<i class="fa-solid fa-book-open-reader" style="color: #fbbf24;"></i><span>Read-Aloud Storybook</span>';
    navReading.onclick = (e) => {
      if (e) e.stopPropagation();
      window.open(`/units/${encodeURIComponent(unitId)}/textbook.html`, '_blank', 'noopener');
    };
  } else if (navReading && hasGuidedReading) {
    navReading.style.display = 'flex';
    delete navReading.dataset.action;
    navReading.dataset.view = 'reading';
    navReading.dataset.unit = unitId;
    navReading.innerHTML =
      '<i class="fa-solid fa-book-open-reader" style="color: #be185d;"></i><span>Literary Companion</span>';
    navReading.onclick = (e) => {
      if (e) e.stopPropagation();
      saveUnitReturnOrigin();
      switchView('reading', unitId);
    };
  } else if (navReading) {
    navReading.style.display = 'none';
  }

  // Key People v2 (KS1/KS2 stay as "People in the Story"; solemn units stay as "Witnesses & Figures";
  // all KS3, GCSE & iGCSE units sit cleanly in Revise & Recall / Exam Practice).
  const unitAgents = Array.isArray(unitData.key_individuals) ? unitData.key_individuals : [];
  const hasAgentsGallery = unitAgents.length > 0;
  const isPeopleV2 = isPeopleStudioV2Unit(unitId);
  const isSolemnUnit = isSolemnPeopleUnit(unitId);
  const moveToRevise = isPeopleV2 && !isKs2Active && !isKs1UnitNav && !isSolemnUnit;
  if (navIndividuals && hasAgentsGallery) {
    const hasOrgDossiers = unitAgents.some((p) =>
      /^org/i.test(String(p?.entity_type || p?.entityType || p?.type || '').trim()),
    );
    navIndividuals.classList.add('nav-item');
    navIndividuals.style.display = 'flex';
    delete navIndividuals.dataset.action;
    navIndividuals.dataset.view = 'individuals';
    navIndividuals.dataset.unit = unitId;
    navIndividuals.innerHTML = isSolemnUnit
      ? '<i class="fa-solid fa-user-shield" style="color: #94a3b8;"></i><span>Witnesses &amp; Figures</span>'
      : isKs1UnitNav || isKs2Active
        ? '<i class="fa-solid fa-users" style="color: #0d9488;"></i><span>People in the Story</span>'
        : isPeopleV2
          ? hasOrgDossiers
            ? '<i class="fa-solid fa-users-rectangle" style="color: #0d9488;"></i><span>People &amp; Groups</span>'
            : '<i class="fa-solid fa-users" style="color: #0d9488;"></i><span>Key People</span>'
          : hasOrgDossiers
            ? '<i class="fa-solid fa-users-rectangle" style="color: #0d9488;"></i><span>People &amp; Organisations</span>'
            : '<i class="fa-solid fa-user-tie" style="color: #0d9488;"></i><span>Key Individuals</span>';
    const exploreContent = document.getElementById('sidebar-unit-explore-content');
    if (exploreContent && navIndividuals.parentElement !== exploreContent) {
      exploreContent.appendChild(navIndividuals);
    }
    navIndividuals.onclick = (e) => {
      if (e) e.stopPropagation();
      saveUnitReturnOrigin();
      switchView('individuals', unitId);
    };
  } else if (navIndividuals) {
    navIndividuals.style.display = 'none';
  }

  // Hide secondary / fragmented tabs to preserve clean hierarchy
  if (navUnitBooklet) navUnitBooklet.style.display = 'none';
  if (navReading && !hasGuidedReading && !isKs1UnitNav) navReading.style.display = 'none';
  if (navDecisions) navDecisions.style.display = 'none';
  if (navTaboo) navTaboo.style.display = 'none';

  // Re-sync active sidebar item for the current view (e.g. timeline, lessons, reading)
  const activeUnitView = appStore.state.currentView || state.currentView || 'lessons';
  document.querySelectorAll('#sidebar-unit-workspace .nav-item').forEach((el) => {
    el.classList.remove('active');
  });
  const activeUnitNavItem = document.getElementById(`nav-${activeUnitView}`);
  if (activeUnitNavItem) activeUnitNavItem.classList.add('active');

  // Highlight active unit in lower sidebar tree
  if (typeof window.highlightActiveSidebarUnit === 'function') {
    window.highlightActiveSidebarUnit(unitId);
  }
  syncSidebarExploreDrawer(activeUnitView, isKs2Active, isKs1UnitNav);
  applySchoolBrandingAndNavGuards();
}

const SECONDARY_EXPLORE_VIEWS = new Set([
  'arcade',
  'timeline',
  'mindmap',
  'individuals',
  'reading',
  'museum',
  'research-labs',
  'escape-rooms',
]);

export function syncSidebarExploreDrawer(viewOverride = null, isKs2Override = null, isKs1Override = null) {
  if (typeof document === 'undefined') return;
  const details = document.getElementById('sidebar-unit-explore-details');
  const content = document.getElementById('sidebar-unit-explore-content');
  const lbl = document.getElementById('sidebar-unit-explore-label');
  if (!details || !content) return;

  const isKs1 =
    typeof isKs1Override === 'boolean'
      ? isKs1Override
      : Boolean(
          document.body?.classList.contains('ks1-mode-active') ||
            isKs1UnitId(state.selectedUnitId || window.currentUnitId),
        );
  const isKs2 =
    !isKs1 &&
    (typeof isKs2Override === 'boolean'
      ? isKs2Override
      : Boolean(
          document.body?.classList.contains('ks2-mode-active') ||
            String(state.selectedUnitId || '').startsWith('ks2_'),
        ));
  if (lbl) {
    lbl.textContent = isKs1 ? 'More to Explore' : isKs2 ? 'Explore More' : 'More Ways to Revise';
  }

  const visibleCount = Array.from(content.querySelectorAll('.nav-item')).filter((el) => {
    return el.style.display !== 'none' && !el.hidden;
  }).length;
  details.style.display = visibleCount > 0 ? 'block' : 'none';

  const curView = String(viewOverride || appStore.state.currentView || state.currentView || 'lessons');
  const shouldOpen = isStaffModeActive() || isKs1 || isKs2 || SECONDARY_EXPLORE_VIEWS.has(curView);
  details.open = Boolean(shouldOpen);
}
if (typeof window !== 'undefined') {
  window.syncSidebarExploreDrawer = syncSidebarExploreDrawer;
}

function ensureRelearnHighlightStyles() {
  if (typeof document === 'undefined' || document.getElementById('hh-relearn-highlight-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-relearn-highlight-styles';
  style.textContent = `
    .hh-relearn-highlight {
      outline: 2.5px solid #f59e0b !important;
      outline-offset: 6px;
      border-radius: 12px;
      box-shadow: 0 0 0 6px rgba(245, 158, 11, 0.16), 0 10px 28px rgba(245, 158, 11, 0.18) !important;
      transition: outline-color 0.4s ease, box-shadow 0.4s ease;
    }
    .hh-relearn-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: #1c1917;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.74rem;
      font-weight: 900;
      letter-spacing: 0.03em;
      padding: 4px 11px;
      border-radius: 999px;
      margin-bottom: 10px;
      box-shadow: 0 3px 10px rgba(245, 158, 11, 0.35);
    }
  `;
  document.head.appendChild(style);
}

function highlightNarrativeBlockWhenReady(blockIndex) {
  if (typeof document === 'undefined' || typeof blockIndex !== 'number' || blockIndex < 0) return;
  ensureRelearnHighlightStyles();
  let attempts = 0;
  const maxAttempts = 12;

  const tryFindAndHighlight = () => {
    attempts += 1;
    let target =
      document.querySelector(`.standard-narrative-container[data-narrative-block-idx="${blockIndex}"]`) ||
      document.querySelector(`#para-${blockIndex + 1}`);
    if (!target) {
      const all = document.querySelectorAll('.standard-narrative-container');
      if (all && all[blockIndex]) target = all[blockIndex];
    }

    if (target) {
      document.querySelectorAll('.hh-relearn-highlight').forEach((el) => el.classList.remove('hh-relearn-highlight'));
      document.querySelectorAll('.hh-relearn-badge').forEach((el) => el.remove());

      target.classList.add('hh-relearn-highlight');
      const badge = document.createElement('div');
      badge.className = 'hh-relearn-badge';
      badge.innerHTML = '📌 Review Focus — Jump from Games';
      target.prepend(badge);

      try {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (_) {
        target.scrollIntoView(true);
      }

      setTimeout(() => {
        target.classList.remove('hh-relearn-highlight');
        badge.remove();
      }, 7000);
      return;
    }

    if (attempts < maxAttempts) {
      setTimeout(tryFindAndHighlight, 75);
    }
  };

  requestAnimationFrame(() => setTimeout(tryFindAndHighlight, 60));
}

if (typeof window !== 'undefined') {
  window.jumpToKeyIndividual = jumpToKeyIndividual;
  window.jumpToLessonNarrativeBlock = async function (unitId, lessonIndex, blockIndex = 0) {
    if (typeof window.cleanupArcadeZone === 'function') {
      window.cleanupArcadeZone();
    }
    const targetUnit =
      unitId || state.selectedUnitId || window.currentUnitId || 'edexcel_medicine';
    await switchView('lessons', targetUnit, false, {
      lessonIndex: typeof lessonIndex === 'number' ? lessonIndex : 0,
      blockIndex: typeof blockIndex === 'number' ? blockIndex : 0,
    });
  };
  window.openGlobalGamesHub = function () {
    if (!isGamesHubEnabledForSchool()) return;
    if (!isStaffModeActive() && isKs1PortalSession()) {
      switchView('dashboard');
      return;
    }
    const curView = window.currentView || appStore?.state?.currentView || state.currentView || 'dashboard';
    saveUnitReturnOrigin(
      curView === 'escape-rooms'
        ? { view: 'escape-rooms', unitId: null, shortLabel: 'Escape Rooms' }
        : { view: 'dashboard', unitId: null, shortLabel: 'Dashboard' },
    );
    let pinned = [];
    try {
      const parsed = JSON.parse(localStorage.getItem('hh_pinned_units') || '[]');
      if (Array.isArray(parsed)) {
        pinned = parsed.filter((id) => typeof id === 'string' && id && isUnitAllowedForSchool(id));
      }
    } catch (_) {}
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isKs2Portal = params?.get('portal') === 'ks2' || document.body?.classList.contains('ks2-mode-active');
    const dbKeys = Object.keys((typeof window !== 'undefined' && window.db) || state.db || {}).filter((id) =>
      isUnitAllowedForSchool(id),
    );
    const ks2Pinned = pinned.find((id) => id.toLowerCase().startsWith('ks2_'));
    const ks2Fallback = dbKeys.find((id) => id.toLowerCase().startsWith('ks2_')) || 'ks2_romans';
    const curUnit = state.selectedUnitId || window.currentUnitId || '';
    const allowedCurUnit = curUnit && isUnitAllowedForSchool(curUnit) ? curUnit : '';
    const recentUnits = getRecentUnits(1);
    const targetUnit = isKs2Portal
      ? (allowedCurUnit.toLowerCase().startsWith('ks2_') ? allowedCurUnit : ks2Pinned || ks2Fallback)
      : allowedCurUnit || pinned[0] || recentUnits[0]?.unitId || '';

    const sidebar = document.getElementById('app-sidebar');
    if (sidebar) sidebar.classList.remove('mobile-open', 'open');
    document.querySelector('.sidebar-overlay')?.classList.remove('active');

    if (!targetUnit && typeof window.hhOpenQuickCoursePicker === 'function') {
      window.hhOpenQuickCoursePicker({
        title: 'Choose a Course for Games',
        subtitle: 'Pick your History course to load its retrieval games.',
        onSelect: (chosenUnitId) => {
          switchView('arcade', chosenUnitId, false, {
            lessonScope: 'all',
            game: 'lobby',
            fromGlobal: true,
          });
        },
      });
      return;
    }

    switchView('arcade', targetUnit || dbKeys[0] || 'edexcel_medicine', false, {
      lessonScope: 'all',
      game: 'lobby',
      fromGlobal: true,
    });
  };
  window.launchUnitArcade = function (unitId, lessonIndex = 'all', gameId = 'lobby') {
    saveUnitReturnOrigin();
    const targetUnit =
      unitId || state.selectedUnitId || window.currentUnitId || 'edexcel_medicine';
    switchView('arcade', targetUnit, false, {
      lessonScope: lessonIndex,
      game: gameId,
    });
  };
  window.syncSidebarLessonCompletion = function (targetUnitId) {
    const items = document.querySelectorAll('#sidebar-lessons-tree .sidebar-lesson-item');
    if (!items || items.length === 0) return;
    let qsAll = {};
    try {
      qsAll = JSON.parse(localStorage.getItem('hh_quick_story_progress_v1') || '{}') || {};
    } catch (_) {}
    const manualMap = getManualDoneMap();
    items.forEach((el) => {
      const uId = el.getAttribute('data-unit-id') || targetUnitId || '';
      const lId = el.getAttribute('data-lesson-id') || '';
      if (!lId) return;
      if (targetUnitId && uId && uId !== targetUnitId) return;
      const done = isLessonDone(uId, lId, { qsAll, manualMap });
      el.classList.toggle('is-done', done);
      const badgeEl = el.querySelector('.sidebar-lesson-badge');
      if (badgeEl) {
        const numText = el.getAttribute('data-badge-num') || '';
        badgeEl.innerHTML = done ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : numText;
      }
      const titleEl = el.querySelector('.sidebar-lesson-title-text');
      const titleText = titleEl?.getAttribute('title') || titleEl?.textContent?.trim() || '';
      if (done && titleText) {
        el.setAttribute('aria-label', `${titleText} (Completed)`);
      } else {
        el.removeAttribute('aria-label');
      }
    });
  };
  if (typeof window !== 'undefined' && !window.__hhSidebarCompletionListenerBound) {
    window.__hhSidebarCompletionListenerBound = true;
    const syncHandler = (evt) => {
      window.syncSidebarLessonCompletion?.(evt?.detail?.unitId || '');
    };
    window.addEventListener('hh-lesson-progress-updated', syncHandler);
    window.addEventListener('hh-quick-story-progress-updated', syncHandler);
  }
}
