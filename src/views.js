/**
 * Views Renderer for GCSE History Study & Revision Portal
 * Handles rendering the Dashboard, Interactive Quizzes, Timelines, Printable Booklets, and Student Profiles.
 */

import { state } from './state.js';
import {
  getMasteryStatus,
  updateLeitnerBox,
  toggleBookmark,
  saveProgress,
  getWeakSpots,
  generateQuestionId,
} from './storage.js';
import {
  renderMobileHomeHeroHTML,
  buildDashboardChromeParts,
  getPinnedUnits,
  isShowAllCoursesEnabled,
  recordLastVisitedLesson,
  getDueWeakSpotSummary,
} from './mobile_app_shell.js';
import { renderCoverSourcesHTML } from './cover_sources.js';
import { renderKeyTopicLessonsHTML } from './lesson_cards.js';
import { renderUnitSynopsis } from './unit_synopses.js';
import { renderUnitVideoLibraryHTML } from './engine/video_utils.js';
import { renderUnitHomeTabHTML, hydrateUnitHomeCoverTour } from './engine/home_renderer.js';
import { UNITS_WITH_OVERTURES, SOLEMN_ATROCITY_UNITS } from './engine/source_tour_engine.js';
import { isPeopleStudioV2Unit } from './people_v2_data.js';
import { isKs1UnitId, isKs1PortalSession, hasOnlyKs1PinnedUnits } from './utils/ks1_mode.js';
import { formatExamCopyForViewer } from './utils/pupil_exam_copy.js';
import { getAssetUrl, resolvePdfUrl } from './engine/assets.js';
import {
  renderHeroCurricularLaunchpad,
  renderStickyUnitResourceBar,
  CURRICULAR_PILLARS_CATALOG,
} from './engine/hero_launchpad.js';
import { getUnitCatalogEntry, isStaffModeActive } from './data/unit_resources_catalog.js';
import {
  isUnitAllowedForSchool,
  getActiveSchoolConfig,
  getActiveSchoolSlug,
  isStaffShowAllOverride,
  setStaffShowAllOverride,
  applySchoolBrandingAndNavGuards,
} from './engine/school_config.js';
import { getCanonicalUnitTitle } from './data/unit_titles.js';
import { getCleanPathForLesson as buildCleanLessonPath } from './data/seo_routes.js';
import { isVerifiedPdf } from './verified_pdf_manifest.js';
import './engine/modals.js'; // Side-effect: registers window.renderQuizQuestion, openGallery, etc.
import {
  renderDiagnosticLauncherHTML,
  launchUnitBenchmark,
  startDiagnosticBenchmark,
  sampleDiagnosticQuestions,
} from './diagnostic_benchmark.js';
import {
  renderTeacherClassesStripHTML,
  hydrateTeacherClassesStrip,
} from './engine/teacher_classes_strip.js';

export function getUnits({ includeHidden = false } = {}) {
  if (!window.db) return [];
  return Object.keys(window.db)
    .filter((k) => includeHidden || isUnitAllowedForSchool(k))
    .map((k) => {
      const raw = window.db[k] || {};
      const unitObj = raw.data || raw;
      return {
        id: k,
        ...unitObj,
      };
    });
}

export function renderDashboard() {
  const container = document.getElementById('main-content');
  const contentArea = document.getElementById('content-area');
  if (contentArea) contentArea.style.paddingTop = '0.9rem';

  const units = getUnits();
  const dashParams = new URLSearchParams(window.location.search || '');
  const isLockedKs2Dash =
    (dashParams.get('portal') || '').toLowerCase() === 'ks2' &&
    (dashParams.get('locked') === 'true' ||
      dashParams.get('mode') === 'pupil' ||
      dashParams.get('safeguard') === 'true');
  const isLockedKs1Dash =
    (dashParams.get('portal') || '').toLowerCase() === 'ks1' &&
    (dashParams.get('locked') === 'true' ||
      dashParams.get('mode') === 'pupil' ||
      dashParams.get('safeguard') === 'true');
  const isLockedPrimaryDash = isLockedKs1Dash || isLockedKs2Dash;
  const pinnedList = getPinnedUnits();
  const pinnedSet = new Set(pinnedList);
  const pinnedFocusClass =
    !isLockedPrimaryDash && pinnedList.length > 0 && !isShowAllCoursesEnabled()
      ? 'hh-pinned-only-mode'
      : '';
  const parts = buildDashboardChromeParts(units, { isLockedKs2: isLockedPrimaryDash });

  const activeSchoolCfg = getActiveSchoolConfig();
  const activeSchoolSlug = getActiveSchoolSlug();
  const totalCatalogueUnits = Object.keys(window.db || {}).length || units.length;
  const staffShowingAll = isStaffShowAllOverride();
  const schoolBannerHtml =
    isStaffModeActive() &&
    !isLockedPrimaryDash &&
    (Array.isArray(activeSchoolCfg?.enabledUnits) || activeSchoolSlug !== 'default')
      ? `
      <div class="hh-school-portal-banner no-print" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:11px;padding:8px 14px;margin-bottom:12px;font-size:0.8rem;color:#065f46;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <i class="fa-solid fa-school" style="color:#059669;"></i>
          <strong>${String(activeSchoolCfg?.schoolName || 'School Portal').replace(/</g, '&lt;')}</strong>
          <span>&bull; ${staffShowingAll ? `Staff View: All ${totalCatalogueUnits} courses` : `Showing ${units.length} of ${totalCatalogueUnits} courses`}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button type="button" id="hh-toggle-staff-show-all" style="padding:4px 10px;font-size:0.74rem;font-weight:700;background:#ffffff;color:#047857;border:1px solid #6ee7b7;border-radius:7px;cursor:pointer;">
            ${staffShowingAll ? 'Filter to School Courses' : 'Show All Courses (Staff)'}
          </button>
          <button type="button" onclick="window.openSchoolControlsModal && window.openSchoolControlsModal()" style="padding:4px 10px;font-size:0.74rem;font-weight:700;background:#059669;color:#ffffff;border:none;border-radius:7px;cursor:pointer;">
            School Controls
          </button>
        </div>
      </div>
    `
      : '';

  // Key Stage 1 Grouping (Infant Primary — Ages 5–7)
  const ks1Order = [
    'ks1_toys_homes_seaside',
    'ks1_local_history_doorstep',
    'ks1_castles_and_monarchs',
    'ks1_great_fire_of_london',
    'ks1_nurses_who_changed_history',
    'ks1_pioneers_flight_exploration',
  ];
  const ks1Units = units
    .filter((u) => ks1Order.includes(u.id) || String(u.id || '').startsWith('ks1_'))
    .sort((a, b) => {
      const ia = ks1Order.indexOf(a.id);
      const ib = ks1Order.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

  // Key Stage 2 Grouping (7 British Chronological/Thematic/Local Units + 5 World/Ancient Civilisation Units = 12-Unit Symmetrical Grid)
  const ks2Order = [
    'ks2_stone_to_iron_age',
    'ks2_romans',
    'ks2_anglo_saxons_vikings',
    'ks2_victorian_britain',
    'ks2_ww2',
    'ks2_crime_and_punishment',
    'ks2_local_history_detective',
    'ks2_ancient_egypt',
    'ks2_ancient_greece',
    'ks2_early_islamic_baghdad',
    'ks2_kingdom_of_benin',
    'ks2_maya_civilisation',
  ];
  const ks2Units = units
    .filter((u) => ks2Order.includes(u.id) || String(u.id || '').startsWith('ks2_'))
    .sort((a, b) => {
      const ia = ks2Order.indexOf(a.id);
      const ib = ks2Order.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

  // KS3 Grouping (All 22 Live KS3 Units — Period-Band Agnostic for Flexible 2-Year or 3-Year School Adoption)
  const ks3Meta = {
    pre_1066_britain: { year: 7, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Before 1066', stageLabel: 'KS3 • Early Britain' },
    water_and_sanitation: { year: 7, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Thematic', stageLabel: 'KS3 • Thematic Study' },
    medieval_england: { year: 7, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Medieval', stageLabel: 'KS3 • Medieval' },
    medieval_lives_and_wars: { year: 7, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Medieval', stageLabel: 'KS3 • Medieval Britain' },
    medieval_world_connected: { year: 7, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • World Study', stageLabel: 'KS3 • World Study' },
    ks3_migration_britain: { year: 7, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Migration', stageLabel: 'KS3 • Migration Through Time' },
    monarchy_religion_power: { year: 8, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Early Modern', stageLabel: 'KS3 • Early Modern' },
    stuarts_civil_war: { year: 8, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Three Kingdoms', stageLabel: 'KS3 • Early Modern Britain' },
    early_modern_empires: { year: 8, eraGroup: 'ks3-empire', stage: 'ks3', eraBadge: 'KS3 • Global Study', stageLabel: 'KS3 • Global Empires' },
    ks3_local_history_detective: { year: 7, eraGroup: 'ks3-early', stage: 'ks3', eraBadge: 'KS3 • Local Study', stageLabel: 'KS3 • Statutory Local Study' },
    first_british_empire: { year: 8, eraGroup: 'ks3-empire', stage: 'ks3', eraBadge: 'KS3 • Slavery & Abolition', stageLabel: 'KS3 • Empire, Slavery & Abolition' },
    age_of_revolutions: { year: 8, eraGroup: 'ks3-empire', stage: 'ks3', eraBadge: 'KS3 • Revolutions & Rights', stageLabel: 'KS3 • Revolutions & Rights' },
    industrialisation_and_empire: { year: 8, eraGroup: 'ks3-empire', stage: 'ks3', eraBadge: 'KS3 • Industry & Reform', stageLabel: 'KS3 • Industry & Reform' },
    second_british_empire: { year: 8, eraGroup: 'ks3-empire', stage: 'ks3', eraBadge: 'KS3 • Global & Empire', stageLabel: 'KS3 • Global & Empire' },
    australia: { year: 8, eraGroup: 'ks3-empire', stage: 'ks3', eraBadge: 'KS3 • World Study', stageLabel: 'KS3 • World Study' },
    great_war: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Modern World', stageLabel: 'KS3 • Modern World' },
    great_war_part2: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Modern World', stageLabel: 'KS3 • Modern World' },
    interwar_ww2: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Modern World', stageLabel: 'KS3 • Modern World' },
    the_shoah: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Holocaust Study', stageLabel: 'KS3 • Holocaust Study' },
    cold_war: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Modern World', stageLabel: 'KS3 • Modern World' },
    russia_china_revolutions: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Modern World', stageLabel: 'KS3 • Modern World' },
    post_war_britain: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Modern Britain', stageLabel: 'KS3 • Modern Britain' },
    us_civil_rights: { year: 9, eraGroup: 'ks3-modern', stage: 'ks3', eraBadge: 'KS3 • Modern World', stageLabel: 'KS3 • Modern World' },
  };
  const ks3Order = Object.keys(ks3Meta);
  const ks3Units = units
    .filter((u) => ks3Order.includes(u.id))
    .sort((a, b) => ks3Order.indexOf(a.id) - ks3Order.indexOf(b.id));

  // GCSE Grouping (In official Edexcel Paper Order: Paper 1, Paper 2, Paper 3)
  const gcseMeta = {
    crime_punishment: { paper: '1', paperNumber: 1, stage: 'gcse', paperBadge: 'Edexcel • Paper 1', stageLabel: 'Edexcel Paper 1' },
    edexcel_medicine: { paper: '1', paperNumber: 1, stage: 'gcse', paperBadge: 'Edexcel • Paper 1', stageLabel: 'Edexcel Paper 1' },
    migrants_britain: { paper: '1', paperNumber: 1, stage: 'gcse', paperBadge: 'Edexcel • Paper 1', stageLabel: 'Edexcel Paper 1' },
    warfare_british_society: { paper: '1', paperNumber: 1, stage: 'gcse', paperBadge: 'Edexcel • Paper 1', stageLabel: 'Edexcel Paper 1' },
    anglo_saxon_norman: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Depth', stageLabel: 'Edexcel Paper 2' },
    richard_and_john: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Depth', stageLabel: 'Edexcel Paper 2' },
    henry_viii_ministers: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Depth', stageLabel: 'Edexcel Paper 2' },
    eee: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Depth', stageLabel: 'Edexcel Paper 2' },
    spain_new_world: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Period', stageLabel: 'Edexcel Paper 2' },
    british_america: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Period', stageLabel: 'Edexcel Paper 2' },
    american_west: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Period', stageLabel: 'Edexcel Paper 2' },
    gcse_cold_war: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Period', stageLabel: 'Edexcel Paper 2' },
    cme_new: { paper: '2', paperNumber: 2, stage: 'gcse', paperBadge: 'Edexcel • Paper 2 Period', stageLabel: 'Edexcel Paper 2' },
    weimar_nazi_germany: { paper: '3', paperNumber: 3, stage: 'gcse', paperBadge: 'Edexcel • Paper 3', stageLabel: 'Edexcel Paper 3' },
    russia_soviet_union: { paper: '3', paperNumber: 3, stage: 'gcse', paperBadge: 'Edexcel • Paper 3', stageLabel: 'Edexcel Paper 3' },
    maos_china: { paper: '3', paperNumber: 3, stage: 'gcse', paperBadge: 'Edexcel • Paper 3', stageLabel: 'Edexcel Paper 3' },
    usa: { paper: '3', paperNumber: 3, stage: 'gcse', paperBadge: 'Edexcel • Paper 3', stageLabel: 'Edexcel Paper 3' },
  };
  const gcseOrder = Object.keys(gcseMeta);
  const gcseUnits = units
    .filter((u) => gcseOrder.includes(u.id))
    .sort((a, b) => gcseOrder.indexOf(a.id) - gcseOrder.indexOf(b.id));

  // AQA GCSE History (8145) Grouping — Auto-Displayed Only When AQA Units Are Present
  const aqaGcseMeta = {
    aqa_germany: {
      paper: '8145/1A/B',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 1A',
      stageLabel: 'AQA Paper 1 (Sec A)',
    },
    aqa_america_opportunity: {
      paper: '8145/1A/D',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 1A',
      stageLabel: 'AQA Paper 1 (Sec A)',
    },
    aqa_conflict_ww1: {
      paper: '8145/1B/A',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 1B',
      stageLabel: 'AQA Paper 1 (Sec B)',
    },
    aqa_conflict_interwar: {
      paper: '8145/1B/B',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 1B',
      stageLabel: 'AQA Paper 1 (Sec B)',
    },
    aqa_cold_war: {
      paper: '8145/1B/C',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 1B',
      stageLabel: 'AQA Paper 1 (Sec B)',
    },
    aqa_conflict_asia: {
      paper: '8145/1B/D',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 1B',
      stageLabel: 'AQA Paper 1 (Sec B)',
    },
    aqa_health_people: {
      paper: '8145/2A/A',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 2A',
      stageLabel: 'AQA Paper 2 (Sec A)',
    },
    aqa_power_people: {
      paper: '8145/2A/B',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 2A',
      stageLabel: 'AQA Paper 2 (Sec A)',
    },
    aqa_migration_empires: {
      paper: '8145/2A/C',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 2A',
      stageLabel: 'AQA Paper 2 (Sec A)',
    },
    aqa_elizabethan_england: {
      paper: '8145/2B/C',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 2B',
      stageLabel: 'AQA Paper 2 (Sec B)',
    },
    aqa_norman_england: {
      paper: '8145/2B/A',
      stage: 'aqa-gcse',
      paperBadge: 'AQA • Paper 2B',
      stageLabel: 'AQA Paper 2 (Sec B)',
    },
  };
  const aqaGcseOrder = Object.keys(aqaGcseMeta);
  const aqaGcseUnits = units
    .filter((u) => aqaGcseOrder.includes(u.id) || String(u.id || '').startsWith('aqa_'))
    .sort((a, b) => {
      const ia = aqaGcseOrder.indexOf(a.id);
      const ib = aqaGcseOrder.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

  // Cambridge OCR GCSE (9–1) Ancient History (J198) Grouping — Separate Bottom Section
  const ocrAncientMeta = {
    ocr_persian_empire: {
      paper: 'J198/01',
      stage: 'ocr-ancient',
      paperBadge: 'OCR J198 • Comp 1',
      stageLabel: 'OCR Component 1',
    },
    ocr_alexander: {
      paper: 'J198/01',
      stage: 'ocr-ancient',
      paperBadge: 'OCR J198 • Comp 1',
      stageLabel: 'OCR Component 1',
    },
    ocr_foundations_of_rome: {
      paper: 'J198/02',
      stage: 'ocr-ancient',
      paperBadge: 'OCR J198 • Comp 2',
      stageLabel: 'OCR Component 2',
    },
    ocr_cleopatra: {
      paper: 'J198/02',
      stage: 'ocr-ancient',
      paperBadge: 'OCR J198 • Comp 2',
      stageLabel: 'OCR Component 2',
    },
  };
  const ocrAncientOrder = Object.keys(ocrAncientMeta);
  const ocrAncientUnits = units
    .filter((u) => ocrAncientOrder.includes(u.id))
    .sort((a, b) => ocrAncientOrder.indexOf(a.id) - ocrAncientOrder.indexOf(b.id));

  const cieIgcseMeta = {
    cie_20c_core: {
      paper: '0470/0977',
      stage: 'cie-igcse',
      paperBadge: 'CIE 0470/0977 • Core B',
      stageLabel: 'Cambridge IGCSE',
    },
    cie_germany: {
      paper: '0470/0977',
      stage: 'cie-igcse',
      paperBadge: 'CIE 0470/0977 • Depth B',
      stageLabel: 'Cambridge IGCSE',
    },
    cie_russia: {
      paper: '0470/0977',
      stage: 'cie-igcse',
      paperBadge: 'CIE 0470/0977 • Depth C',
      stageLabel: 'Cambridge IGCSE',
    },
    cie_usa: {
      paper: '0470/0977',
      stage: 'cie-igcse',
      paperBadge: 'CIE 0470/0977 • Depth D',
      stageLabel: 'Cambridge IGCSE',
    },
    cie_ww1: {
      paper: '0470/0977',
      stage: 'cie-igcse',
      paperBadge: 'CIE 0470/0977 • Depth A',
      stageLabel: 'Cambridge IGCSE',
    },
  };
  const cieIgcseOrder = Object.keys(cieIgcseMeta);
  const cieIgcseUnits = units
    .filter((u) => cieIgcseOrder.includes(u.id))
    .sort((a, b) => cieIgcseOrder.indexOf(a.id) - cieIgcseOrder.indexOf(b.id));

  const igcseEdexcelMeta = {
    igcse_edexcel_germany: { paper: '4HI1/01', stage: 'igcse-edexcel', paperBadge: '4HI1/01 • Opt 3', stageLabel: 'Edexcel IGCSE' },
    igcse_edexcel_cold_war: { paper: '4HI1/01', stage: 'igcse-edexcel', paperBadge: '4HI1/01 • Opt 6', stageLabel: 'Edexcel IGCSE' },
    igcse_edexcel_ussr: { paper: '4HI1/01', stage: 'igcse-edexcel', paperBadge: '4HI1/01 • Opt 5', stageLabel: 'Edexcel IGCSE' },
    igcse_edexcel_usa: { paper: '4HI1/02', stage: 'igcse-edexcel', paperBadge: '4HI1/02 • Opt A3', stageLabel: 'Edexcel IGCSE' },
    igcse_edexcel_medicine: { paper: '4HI1/02', stage: 'igcse-edexcel', paperBadge: '4HI1/02 • Opt B2', stageLabel: 'Edexcel IGCSE' },
    igcse_edexcel_ww1: { paper: '4HI1/02', stage: 'igcse-edexcel', paperBadge: '4HI1/02 • Opt A1', stageLabel: 'Edexcel IGCSE' },
  };
  const igcseEdexcelOrder = Object.keys(igcseEdexcelMeta);
  const igcseEdexcelUnits = units
    .filter((u) => igcseEdexcelOrder.includes(u.id))
    .sort((a, b) => igcseEdexcelOrder.indexOf(a.id) - igcseEdexcelOrder.indexOf(b.id));

  const ks1Count = ks1Units.length;
  const ks2Count = ks2Units.length;
  const primaryCount = ks1Count + ks2Count;
  const ks3Count = ks3Units.length;
  const gcseTotalCount = gcseUnits.length + aqaGcseUnits.length + ocrAncientUnits.length + cieIgcseUnits.length + igcseEdexcelUnits.length;
  const allCount = units.length;
  const initialKs2Calm = isLockedPrimaryDash || parts.isKs2OnlyPinned;

  const filterBarHtml = `
    <div class="homepage-nav-toolbar hh-filter-bar no-print">
      <div class="hh-filter-tier1" role="tablist" aria-label="Filter courses by Key Stage">
        <button type="button" role="tab" class="course-filter-pill hh-filter-tab" data-tier1="all" data-filter="all" aria-selected="true" tabindex="0">
          <span class="lbl-desk">All Courses</span><span class="lbl-mob">All</span> <span class="hh-tab-cnt">${allCount}</span>
        </button>
        <button type="button" role="tab" class="course-filter-pill hh-filter-tab" data-tier1="gcse-all" data-filter="gcse-all" aria-selected="false" tabindex="-1">
          <span class="lbl-desk">GCSE</span><span class="lbl-mob">GCSE</span> <span class="hh-tab-cnt">${gcseTotalCount}</span>
        </button>
        <button type="button" role="tab" class="course-filter-pill hh-filter-tab" data-tier1="ks3" data-filter="ks3" aria-selected="false" tabindex="-1">
          <span class="lbl-desk">Secondary &middot; KS3</span><span class="lbl-mob">KS3</span> <span class="hh-tab-cnt">${ks3Count}</span>
        </button>
        <button type="button" role="tab" class="course-filter-pill hh-filter-tab" data-tier1="primary" data-filter="primary" aria-selected="false" tabindex="-1">
          <span class="lbl-desk">Primary &middot; KS1&ndash;2</span><span class="lbl-mob">Primary</span> <span class="hh-tab-cnt">${primaryCount}</span>
        </button>
      </div>
      <div class="hh-filter-tier2" id="hh-filter-tier2" hidden>
        <div class="hh-tier2-group" id="hh-tier2-ks3" role="group" aria-label="Filter KS3 by era" hidden>
          <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="ks3">All KS3</button>
          <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="ks3-early">Medieval &amp; Tudors</button>
          <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="ks3-empire">Empire &amp; Industry</button>
          <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="ks3-modern">Modern World</button>
        </div>
        <div class="hh-tier2-group hh-tier2-gcse" id="hh-tier2-gcse" role="group" aria-label="Filter GCSE by exam board" hidden>
          <div class="hh-tier2-pills">
            <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="gcse-all">All GCSE</button>
            <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="gcse">Edexcel 1HI0</button>
            <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="aqa-gcse">AQA 8145</button>
            <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="ocr-ancient">OCR J198 Ancient</button>
            <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="cie-igcse">Cambridge IGCSE</button>
            <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="igcse-edexcel">Edexcel 4HI1</button>
          </div>
          <button type="button" class="hh-gcse-hub-link" onclick="window.switchView && window.switchView('mock-exams', null, false, { preservePupilTab: true })" title="Open Year 11 GCSE Paper Blueprint, Quick Questions, Grade 9 Answers &amp; Spec Mind Map">
            <span>Open GCSE Exam Hub</span>
            <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
        <div class="hh-tier2-group" id="hh-tier2-primary" role="group" aria-label="Filter Primary by Key Stage" hidden>
          <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="primary">All Primary</button>
          <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="ks2">KS2 (Ages 7&ndash;11)</button>
          <button type="button" class="course-filter-pill hh-filter-subpill" data-filter="ks1">KS1 (Ages 5&ndash;7)</button>
        </div>
      </div>
    </div>
  `;

  let html = `
    <div class="homepage-dashboard-container ${pinnedFocusClass} ${pinnedList.length > 0 ? 'has-pinned-courses' : ''} ${parts.isReturning ? 'hh-dash-returning' : 'hh-dash-cold'} ${parts.hasColdStarter && !isLockedPrimaryDash ? 'hh-has-cold-starter' : ''} ${initialKs2Calm ? 'hh-dash-ks2-calm' : ''}">
      ${!isLockedPrimaryDash ? renderTeacherClassesStripHTML() : ''}
      ${schoolBannerHtml}
      <div class="hh-dash-layout">
        <div class="hh-dash-main">
          ${parts.hasColdStarter && !isLockedPrimaryDash ? '' : '<h1 class="visually-hidden">HistoryStep — UK KS1, KS2, KS3 &amp; GCSE History Courses</h1>'}
          <h2 class="visually-hidden">Browse History Courses by Key Stage and Exam Board</h2>
          ${!isLockedPrimaryDash ? parts.coldStarterHtml : ''}
          ${!isLockedPrimaryDash ? parts.utilityStripHtml : ''}
          ${!isLockedPrimaryDash ? parts.resumeStripHtml : ''}
          ${!isLockedPrimaryDash ? parts.pinnedShelfHtml : ''}
          ${!isLockedPrimaryDash ? `<div id="hh-main-quick-warmups-slot">${parts.promoteQuickPracticeToMain ? parts.quickWarmupsRailCardHtml : ''}</div>` : ''}
          ${!isLockedPrimaryDash ? parts.recentShelfHtml : ''}
          ${filterBarHtml}
  `;

  const renderUnitCard = (unit, index, meta) => {
    const isUnlocked = true;
    const rawTitle = unit.title || unit.id;
    const rawImageUrl = unit.homepage_background || unit.cover_image || '';
    const imageUrl = rawImageUrl ? getAssetUrl(rawImageUrl, unit.id) : '';
    const thumbUrl = imageUrl ? getAssetUrl(`/images/thumbs/${unit.id}.webp?v=2`, unit.id) : '';

    const displayTitle = getCanonicalUnitTitle(unit.id, rawTitle);

    let displayEnquiry =
      unit.enquiry_question ||
      unit.enquiry ||
      unit.desc ||
      'Key disciplinary knowledge and historical enquiry.';
    if (displayEnquiry === rawTitle || displayEnquiry.toLowerCase() === rawTitle.toLowerCase()) {
      displayEnquiry = 'Key concepts, primary source analysis, and historical enquiry.';
    }

    const positionFallbacks = {
      the_shoah: 'center 20%',
      pre_1066_britain: 'center 42%',
      medieval_lives_and_wars: 'center 42%',
      ks3_migration_britain: 'center 38%',
      stuarts_civil_war: 'center 45%',
      early_modern_empires: 'center 35%',
      russia_china_revolutions: 'center 38%',
      ks3_local_history_detective: 'center 42%',
      monarchy_religion_power: 'center 12%',
      first_british_empire: 'center 52%',
      medieval_england: 'center 38%',
      eee: 'center 10%',
      crime_punishment: 'center 32%',
      edexcel_medicine: 'center 42%',
      cme_new: 'center 18%',
      great_war: 'center 52%',
      great_war_part2: 'center 25%',
      interwar_ww2: 'center 14%',
      medieval_world_connected: 'center 35%',
      age_of_revolutions: 'center 35%',
      australia: 'center 50%',
      weimar_nazi_germany: 'center 48%',
      russia_soviet_union: 'center 25%',
      maos_china: 'center 35%',
      usa: 'center 22%',
      cold_war: 'center 25%',
      post_war_britain: 'center 48%',
      us_civil_rights: 'center 45%',
      ks2_crime_and_punishment: '24% 38%',
      ks2_romans: 'center 50%',
      american_west: 'center 52%',
      spain_new_world: 'center 35%',
      british_america: 'center 35%',
      aqa_america_opportunity: 'center 52%',
      aqa_conflict_asia: 'center 85%',
      aqa_elizabethan_england: 'center 48%',
      aqa_migration_empires: 'center 45%',
      aqa_norman_england: 'center 45%',
      ocr_cleopatra: 'center 45%',
      ocr_foundations_of_rome: 'center 52%',
      richard_and_john: 'center 38%',
      water_and_sanitation: 'center 45%',
      cie_20c_core: 'center 42%',
      cie_germany: 'center 35%',
      cie_russia: 'center 25%',
      cie_usa: 'center 45%',
      cie_ww1: 'center 50%',
      igcse_edexcel_germany: 'center 35%',
      igcse_edexcel_cold_war: 'center 22%',
      igcse_edexcel_ussr: 'center 18%',
      igcse_edexcel_usa: 'center 45%',
      igcse_edexcel_medicine: 'center 42%',
      igcse_edexcel_ww1: 'center 50%',
    };
    const bgPos = String(unit.cover_image_position || positionFallbacks[unit.id] || 'center 22%').replace(/\bcentre\b/gi, 'center');

    const isGcse = meta.stage === 'gcse';
    const isAqaGcse = meta.stage === 'aqa-gcse';
    const isOcrAncient = meta.stage === 'ocr-ancient';
    const isCieIgcse = meta.stage === 'cie-igcse';
    const isIgcseEdexcel = meta.stage === 'igcse-edexcel';
    const isKs2 = meta.stage === 'ks2';
    const isKs1 = meta.stage === 'ks1' || String(unit.id || '').startsWith('ks1_');
    const badgeText = isIgcseEdexcel ? (meta.paperBadge || 'Edexcel 4HI1') : isCieIgcse ? (meta.paperBadge || 'CIE 0470/0977') : isOcrAncient ? (meta.paperBadge || 'OCR J198') : isAqaGcse ? (meta.paperBadge || 'AQA 8145') : isGcse ? (meta.paperBadge || 'Edexcel Paper') : isKs2 ? (meta.eraBadge || meta.stageLabel || 'Key Stage 2') : (meta.eraBadge || meta.stageLabel || 'Key Stage 3');

    const cardTopBorder = isIgcseEdexcel ? 'border-top: 3.5px solid #1d4ed8;' : isCieIgcse ? 'border-top: 3.5px solid #0f766e;' : isOcrAncient ? 'border-top: 3.5px solid #c2410c;' : isAqaGcse ? 'border-top: 3.5px solid #7c3aed;' : isGcse ? 'border-top: 3.5px solid #d97706;' : isKs2 ? 'border-top: 3.5px solid #4f46e5;' : 'border-top: 3.5px solid #2563eb;';
    const cardBadgeBg = isIgcseEdexcel ? 'rgba(29, 78, 216, 0.95)' : isCieIgcse ? 'rgba(15, 118, 110, 0.95)' : isOcrAncient ? 'rgba(154, 52, 18, 0.95)' : isAqaGcse ? 'rgba(107, 33, 168, 0.95)' : isGcse ? 'rgba(146, 64, 14, 0.95)' : isKs2 ? (meta.badgeBg || 'rgba(67, 56, 202, 0.95)') : 'rgba(30, 58, 138, 0.95)';
    const launchColor = isIgcseEdexcel ? '#1d4ed8' : isCieIgcse ? '#0f766e' : isOcrAncient ? '#9a3412' : isAqaGcse ? '#6b21a8' : isGcse ? '#b45309' : isKs2 ? '#4f46e5' : '#2563eb';

    const isAboveFoldCard = (isLockedKs1Dash ? isKs1 : (isLockedKs2Dash ? isKs2 : isGcse)) && index < 3;
    const isLcpHeroCard = (isLockedKs1Dash ? isKs1 : (isLockedKs2Dash ? isKs2 : isGcse)) && index < 2;
    const imgLoadingAttr = isLcpHeroCard
      ? ' fetchpriority="high" decoding="async"'
      : isAboveFoldCard
        ? ' decoding="async"'
        : ' loading="lazy" decoding="async"';
    const bgLoadingAttr = ' loading="lazy" decoding="async"';
    const hasOverture = UNITS_WITH_OVERTURES.has(unit.id);
    const isSolemnOverture = hasOverture && SOLEMN_ATROCITY_UNITS.has(unit.id);
    const trailerBadgeHtml = hasOverture
      ? isSolemnOverture
        ? `<span class="module-card-trailer-badge is-solemn" title="Includes Solemn Archival Context Introduction"><i class="fa-solid fa-headphones" aria-hidden="true"></i><span>Archival Context</span></span>`
        : `<span class="module-card-trailer-badge" title="Includes Scored Unit Trailer"><i class="fa-solid fa-play" aria-hidden="true"></i><span>Trailer</span></span>`
      : '';
    const isMobileCardViewport = typeof window !== 'undefined' && window.innerWidth < 933;
    const cardImgHtml = imageUrl
      ? isMobileCardViewport
        ? `
        <div class="module-card-img">
          <img class="module-card-img-fg" src="${thumbUrl}" width="320" height="180" alt="" aria-hidden="true"${imgLoadingAttr} onerror="this.onerror=null;this.src='${imageUrl}';" style="position: relative; z-index: 2; width: 100%; height: 100%; object-fit: cover; object-position: ${bgPos}; display: block;" />
        </div>
      `
        : `
        <div class="module-card-img">
          <img class="module-card-img-bg" src="${thumbUrl}" width="320" height="180" alt="" aria-hidden="true"${bgLoadingAttr} onerror="this.onerror=null;this.src='${imageUrl}';" style="position: absolute; top: -10px; left: -10px; right: -10px; bottom: -10px; width: calc(100% + 20px); height: calc(100% + 20px); object-fit: cover; object-position: ${bgPos}; filter: blur(12px) brightness(0.35); opacity: 0.7; transform: scale(1.1); pointer-events: none;" />
          <img class="module-card-img-fg" src="${thumbUrl}" width="320" height="180" alt="" aria-hidden="true"${imgLoadingAttr} onerror="this.onerror=null;this.src='${imageUrl}';" onload="if(this.naturalWidth > this.naturalHeight * 1.18){this.style.objectFit='cover';this.style.objectPosition='${bgPos}';}" style="position: relative; z-index: 2; width: 100%; height: 100%; object-fit: contain; object-position: center; display: block; filter: drop-shadow(0 3px 8px rgba(0,0,0,0.5)); transition: transform 0.3s ease;" />
        </div>
      `
      : `<div class="module-card-img" style="background: var(--primary);"></div>`;

    const isPinned = pinnedSet.has(unit.id);
    const pinBtnHtml = !isLockedPrimaryDash
      ? `<button
          type="button"
          class="hh-card-pin-btn ${isPinned ? 'is-pinned' : ''}"
          data-pin-unit="${unit.id}"
          aria-pressed="${isPinned ? 'true' : 'false'}"
          aria-label="${isPinned ? `Remove ${displayTitle} from My Courses` : `Save ${displayTitle} to My Courses`}"
          title="${isPinned ? 'In My Courses (click to remove)' : 'Save to My Courses'}"
          onclick="event.stopPropagation(); event.preventDefault(); window.hhToggleUnitPin && window.hhToggleUnitPin('${unit.id}');"
        >
          <i class="fa-solid ${isPinned ? 'fa-check' : 'fa-thumbtack'}" aria-hidden="true"></i>
          <span class="hh-pin-lbl">${isPinned ? 'Saved' : 'Save'}</span>
        </button>`
      : '';

    return `
      <div class="module-card ${isUnlocked ? '' : 'locked'}" data-year="${meta.year || ''}" data-era="${meta.eraGroup || ''}" data-paper="${meta.paper || ''}" data-stage="${meta.stage}" style="animation-delay: ${index * 0.04}s; cursor: pointer; position: relative; ${cardTopBorder}" data-action="launch-subapp" data-unit="${unit.id}">
        <div class="module-card-top-meta">
          <span class="module-card-corner-badge" style="background: ${cardBadgeBg};">
            ${badgeText}
          </span>
          ${pinBtnHtml}
        </div>
        ${cardImgHtml}
        <div class="module-card-body" style="position: relative; z-index: 2; padding: 0; flex-grow: 1; display: flex; flex-direction: column; min-width: 0;">
          <div style="flex-grow: 1; min-width: 0;">
            <span class="hh-card-inline-stage-tag" data-badge="${badgeText.replace(/"/g, '&quot;')}" aria-hidden="true" style="background: ${cardBadgeBg};"></span>
            <h4 style="margin: 0 0 5px 0; font-size: 0.94rem; font-weight: 700; line-height: 1.25; color: var(--text-main, #0f172a); font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); min-height: 2.5em;" title="${displayTitle}">${displayTitle}</h4>
            <p style="margin: 0; font-size: 0.77rem; line-height: 1.38; color: var(--text-muted, #64748b); font-style: italic; min-height: 4.15em;" title="${displayEnquiry}">"${displayEnquiry}"</p>
          </div>
          <div class="module-card-footer" style="margin-top: auto; padding-top: 8px; border-top: 1px solid var(--border-glass, #e2e8f0); display: flex; align-items: center; justify-content: space-between; font-size: 0.74rem; position: relative; z-index: 2;">
            <span class="module-card-footer-meta">
              <span>${(unit.lessons && unit.lessons.length) ? `${unit.lessons.length} Lessons` : 'Enquiry Unit'}</span>
              ${trailerBadgeHtml}
            </span>
            <span class="module-launch-link" style="font-weight: 700; color: ${launchColor}; display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem;">
              <span>Explore</span>
              <i class="fa-solid fa-arrow-right" style="font-size: 0.66rem;"></i>
            </span>
          </div>
        </div>
      </div>
    `;
  };

  // Edexcel GCSE History (1HI0) — Standardized GCSE Exam Board Section (First for Core Secondary/GCSE TAM)
  if (gcseUnits.length > 0 && !isLockedKs1Dash && !isLockedKs2Dash) {
    html += `
      <div class="dashboard-curriculum-block stage-block-gcse" id="block-gcse" style="margin-bottom: 24px;">
        <div id="gcse-section" style="position: relative; top: -14px;"></div>
        <div id="year10-section" style="position: relative; top: -14px;"></div>
        <div id="year11-section" style="position: relative; top: -14px;"></div>
        <div id="paper1-section" style="position: relative; top: -14px;"></div>
        <div id="paper2-section" style="position: relative; top: -14px;"></div>
        <div id="paper3-section" style="position: relative; top: -14px;"></div>

        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--border-glass, #e2e8f0);">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span style="background: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">Edexcel GCSE &bull; 1HI0</span>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.22rem; font-weight: 700; color: var(--text-main, #0f172a);">
              Edexcel GCSE History (Papers 1&ndash;3)
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #64748b;">Specification 1HI0 &bull; ${gcseUnits.length} ${gcseUnits.length === 1 ? 'Unit' : 'Units'}</span>
        </div>

        <div class="modules-grid gcse-modules-grid" style="margin-bottom: 1.5rem;">
    `;
    gcseUnits.forEach((u, idx) => {
      const meta = gcseMeta[u.id] || { paper: '3', stage: 'gcse', paperBadge: 'Paper 3', stageLabel: 'Edexcel Paper 3' };
      html += renderUnitCard(u, idx, meta);
    });
    html += `
        </div>
      </div>
    `;
  }

  // AQA GCSE History (8145) — Standardized GCSE Exam Board Section (auto-hidden when 0 AQA units exist)
  if (aqaGcseUnits.length > 0) {
    html += `
      <div class="dashboard-curriculum-block stage-block-aqa-gcse" id="block-aqa-gcse" style="margin-bottom: 24px;">
        <div id="aqa-gcse-section" style="position: relative; top: -14px;"></div>
        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--border-glass, #e2e8f0);">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span style="background: #f3e8ff; color: #6b21a8; border: 1px solid #d8b4fe; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">AQA GCSE &bull; 8145</span>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.22rem; font-weight: 700; color: var(--text-main, #0f172a);">
              AQA GCSE History (Papers 1 &amp; 2)
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #64748b;">Specification 8145 &bull; ${aqaGcseUnits.length} ${aqaGcseUnits.length === 1 ? 'Unit' : 'Units'}</span>
        </div>

        <div class="modules-grid aqa-gcse-modules-grid" style="margin-bottom: 1.5rem;">
          ${aqaGcseUnits
            .map((u, idx) => {
              const meta = aqaGcseMeta[u.id] || { stage: 'aqa-gcse', paperBadge: 'AQA 8145' };
              return renderUnitCard(u, idx, meta);
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // OCR GCSE (9–1) Ancient History (J198) — Standardized GCSE Exam Board Section
  if (ocrAncientUnits.length > 0) {
    html += `
      <div class="dashboard-curriculum-block stage-block-ocr-ancient" id="block-ocr-ancient" style="margin-bottom: 24px;">
        <div id="ocr-ancient-section" style="position: relative; top: -14px;"></div>
        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--border-glass, #e2e8f0);">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span style="background: #ffedd5; color: #9a3412; border: 1px solid #fdba74; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">OCR GCSE &bull; J198</span>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.22rem; font-weight: 700; color: var(--text-main, #0f172a);">
              OCR GCSE Ancient History (Components 1 &amp; 2)
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #64748b;">Specification J198 &bull; ${ocrAncientUnits.length} ${ocrAncientUnits.length === 1 ? 'Unit' : 'Units'}</span>
        </div>

        <div class="modules-grid ocr-ancient-modules-grid" style="margin-bottom: 1.5rem;">
          ${ocrAncientUnits
            .map((u, idx) => {
              const meta = ocrAncientMeta[u.id] || { stage: 'ocr-ancient', paperBadge: 'OCR J198' };
              return renderUnitCard(u, idx, meta);
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // Cambridge IGCSE History (0470 / 0977) — International & UK Independent Board Section
  if (cieIgcseUnits.length > 0) {
    html += `
      <div class="dashboard-curriculum-block stage-block-cie-igcse" id="block-cie-igcse" style="margin-bottom: 24px;">
        <div id="cie-igcse-section" style="position: relative; top: -14px;"></div>
        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--border-glass, #e2e8f0);">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span style="background: #ccfbf1; color: #0f766e; border: 1px solid #5eead4; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">Cambridge IGCSE &bull; 0470 / 0977</span>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.22rem; font-weight: 700; color: var(--text-main, #0f172a);">
              Cambridge IGCSE History (2027–2029 Syllabus)
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #64748b;">Core &amp; Depth Studies &bull; ${cieIgcseUnits.length} ${cieIgcseUnits.length === 1 ? 'Unit' : 'Units'}</span>
        </div>

        <div class="modules-grid cie-igcse-modules-grid" style="margin-bottom: 1.5rem;">
          ${cieIgcseUnits
            .map((u, idx) => {
              const meta = cieIgcseMeta[u.id] || { stage: 'cie-igcse', paperBadge: 'CIE 0470/0977' };
              return renderUnitCard(u, idx, meta);
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // Pearson Edexcel International GCSE History (4HI1) — International & UK Independent Board Section
  if (igcseEdexcelUnits.length > 0) {
    html += `
      <div class="dashboard-curriculum-block stage-block-igcse-edexcel" id="block-igcse-edexcel" style="margin-bottom: 24px;">
        <div id="igcse-edexcel-section" style="position: relative; top: -14px;"></div>
        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--border-glass, #e2e8f0);">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span style="background: #dbeafe; color: #1e40af; border: 1px solid #93c5fd; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">Edexcel IGCSE &bull; 4HI1</span>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.22rem; font-weight: 700; color: var(--text-main, #0f172a);">
              Pearson Edexcel International GCSE History (4HI1 &bull; 2027–2029)
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #64748b;">Paper 1 &amp; Paper 2 &bull; ${igcseEdexcelUnits.length} ${igcseEdexcelUnits.length === 1 ? 'Unit' : 'Units'}</span>
        </div>

        <div class="modules-grid igcse-edexcel-modules-grid" style="margin-bottom: 1.5rem;">
          ${igcseEdexcelUnits
            .map((u, idx) => {
              const meta = igcseEdexcelMeta[u.id] || { stage: 'igcse-edexcel', paperBadge: 'Edexcel 4HI1' };
              return renderUnitCard(u, idx, meta);
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // Key Stage 3 Section (Continuous 12-Unit Grid with Instant Era Filters)
  if (ks3Units.length > 0 && !isLockedKs1Dash && !isLockedKs2Dash) {
    html += `
      <div class="dashboard-curriculum-block stage-block-ks3" id="block-ks3" style="margin-bottom: 24px;">
        <div id="ks3-section" style="position: relative; top: -14px;"></div>
        <div id="year7-section" style="position: relative; top: -14px;"></div>
        <div id="year8-section" style="position: relative; top: -14px;"></div>
        <div id="year9-section" style="position: relative; top: -14px;"></div>

        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--border-glass, #e2e8f0);">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">Key Stage 3</span>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.22rem; font-weight: 700; color: var(--text-main, #0f172a);">
              Medieval, Early Modern &amp; Modern World
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #64748b;">${ks3Units.length} Curriculum ${ks3Units.length === 1 ? 'Unit' : 'Units'}</span>
        </div>

        <div class="modules-grid ks3-modules-grid" style="margin-bottom: 1.5rem;">
    `;
    ks3Units.forEach((u, idx) => {
      const meta = ks3Meta[u.id] || { year: 7, stage: 'ks3', stageLabel: 'KS3' };
      html += renderUnitCard(u, idx, meta);
    });
    if (units.some((u) => u.id === 'ks2_local_history_detective') && !ks3Units.some((u) => u.id === 'ks3_local_history_detective')) {
      const lhThumb = getAssetUrl('/images/thumbs/ks2_local_history_detective.webp?v=2', 'ks2_local_history_detective');
      const lhHero = getAssetUrl('/units/ks2_local_history_detective/assets/banner_unit_hero.jpg', 'ks2_local_history_detective');
      html += `
        <div class="module-card" data-year="7" data-era="ks3-early" data-bridge-local="true" data-stage="ks3" style="animation-delay: ${ks3Units.length * 0.04}s; cursor: pointer; position: relative; border-top: 3.5px solid #0f766e;" data-action="launch-subapp" data-unit="ks2_local_history_detective">
          <div class="module-card-top-meta">
            <span class="module-card-corner-badge" style="background: rgba(17, 94, 89, 0.95);">
              KS3 &bull; Statutory Local Study
            </span>
          </div>
          <div class="module-card-img">
            ${
              typeof window !== 'undefined' && window.innerWidth < 933
                ? `<img class="module-card-img-fg" src="${lhThumb}" width="320" height="180" alt="" aria-hidden="true" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${lhHero}';" style="position: relative; z-index: 2; width: 100%; height: 100%; object-fit: cover; object-position: center 42%; display: block;" />`
                : `<img class="module-card-img-bg" src="${lhThumb}" width="320" height="180" alt="" aria-hidden="true" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${lhHero}';" style="position: absolute; top: -10px; left: -10px; right: -10px; bottom: -10px; width: calc(100% + 20px); height: calc(100% + 20px); object-fit: cover; object-position: center 42%; filter: blur(12px) brightness(0.35); opacity: 0.7; transform: scale(1.1); pointer-events: none;" />
            <img class="module-card-img-fg" src="${lhThumb}" width="320" height="180" alt="" aria-hidden="true" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${lhHero}';" onload="if(this.naturalWidth > this.naturalHeight * 1.18){this.style.objectFit='cover';this.style.objectPosition='center 42%';}" style="position: relative; z-index: 2; width: 100%; height: 100%; object-fit: contain; object-position: center; display: block; filter: drop-shadow(0 3px 8px rgba(0,0,0,0.5)); transition: transform 0.3s ease;" />`
            }
          </div>
          <div class="module-card-body" style="position: relative; z-index: 2; padding: 0; flex-grow: 1; display: flex; flex-direction: column; min-width: 0;">
            <div style="flex-grow: 1; min-width: 0;">
              <span class="hh-card-inline-stage-tag" data-badge="KS3 • Statutory Local Study" aria-hidden="true" style="background: rgba(17, 94, 89, 0.95);"></span>
              <h4 style="margin: 0 0 5px 0; font-size: 0.94rem; font-weight: 700; line-height: 1.25; color: var(--text-main, #0f172a); font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); min-height: 2.5em;" title="Local History Detective Toolkit &amp; Regional Packs">Local History Detective Toolkit &amp; Regional Packs</h4>
              <p style="margin: 0; font-size: 0.77rem; line-height: 1.38; color: var(--text-muted, #64748b); font-style: italic; min-height: 4.15em;" title="How can place-names, historic OS maps, census records, and war memorials unlock the history on our own doorstep?">&ldquo;How can place-names, historic OS maps, census records, and war memorials unlock the history on our own doorstep?&rdquo;</p>
            </div>
            <div class="module-card-footer" style="margin-top: auto; padding-top: 8px; border-top: 1px solid var(--border-glass, #e2e8f0); display: flex; align-items: center; justify-content: space-between; font-size: 0.74rem; position: relative; z-index: 2;">
              <span style="color: var(--text-muted, #64748b); font-size: 0.72rem; font-weight: 600;">
                6 Lessons &bull; KS3 Bridge
              </span>
              <span class="module-launch-link" style="font-weight: 700; color: #0f766e; display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem;">
                <span>Explore</span>
                <i class="fa-solid fa-arrow-right" style="font-size: 0.66rem;"></i>
              </span>
            </div>
          </div>
        </div>
      `;
    }
    html += `</div></div>`;
  }

  // Key Stage 1 Section (Infant Primary — Ages 5–7)
  if (ks1Units.length > 0 && !isLockedKs2Dash) {
    const ks1Meta = {
      ks1_toys_homes_seaside: { stage: 'ks1', eraBadge: 'KS1 • Year 1', badgeBg: 'rgba(124, 58, 237, 0.95)' },
      ks1_local_history_doorstep: { stage: 'ks1', eraBadge: 'KS1 • Year 1', badgeBg: 'rgba(21, 128, 61, 0.95)' },
      ks1_castles_and_monarchs: { stage: 'ks1', eraBadge: 'KS1 • Year 1', badgeBg: 'rgba(126, 34, 206, 0.95)' },
      ks1_great_fire_of_london: { stage: 'ks1', eraBadge: 'KS1 • Year 2', badgeBg: 'rgba(194, 65, 12, 0.95)' },
      ks1_nurses_who_changed_history: { stage: 'ks1', eraBadge: 'KS1 • Year 2', badgeBg: 'rgba(15, 118, 110, 0.95)' },
      ks1_pioneers_flight_exploration: { stage: 'ks1', eraBadge: 'KS1 • Year 2', badgeBg: 'rgba(29, 78, 216, 0.95)' },
    };
    html += `
      <div class="dashboard-curriculum-block stage-block-ks1" id="block-ks1" style="margin-bottom: 24px;">
        <div id="ks1-section" style="position: relative; top: -14px;"></div>
        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 2px solid #fed7aa;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="background: #ffedd5; color: #9a3412; border: 1px solid #fdba74; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">Key Stage 1</span>
            <h3 style="margin: 0; font-family: 'Lexend', sans-serif; font-size: 1.2rem; font-weight: 700; color: #7c2d12;">
              Infant Primary History (Ages 5–7)
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #9a3412;">Carpet Story Mode &bull; Zero Student Logins</span>
        </div>

        <div class="modules-grid ks1-modules-grid" style="margin-bottom: 1.5rem;">
          ${ks1Units
            .map((ks1Unit, idx) => {
              const meta = ks1Meta[ks1Unit.id] || { stage: 'ks1', eraBadge: 'Key Stage 1' };
              return renderUnitCard(ks1Unit, idx, meta);
            })
            .join('')}
        </div>
      </div>
    `;
  }

  // Key Stage 2 Section (Unified Compact Card Grid — Primary Enquiries)
  if (ks2Units.length > 0 && !isLockedKs1Dash) {
    const ks2Meta = {
      ks2_stone_to_iron_age: { stage: 'ks2', eraBadge: 'KS2 • Prehistory', badgeBg: 'rgba(146, 64, 14, 0.95)' },
      ks2_romans: { stage: 'ks2', eraBadge: 'KS2 • Roman Britain', badgeBg: 'rgba(146, 64, 14, 0.95)' },
      ks2_anglo_saxons_vikings: { stage: 'ks2', eraBadge: 'KS2 • Early Medieval', badgeBg: 'rgba(6, 95, 70, 0.95)' },
      ks2_ww2: { stage: 'ks2', eraBadge: 'KS2 • Modern Study', badgeBg: 'rgba(67, 56, 202, 0.95)' },
      ks2_ancient_egypt: { stage: 'ks2', eraBadge: 'KS2 • Ancient Egypt', badgeBg: 'rgba(133, 77, 14, 0.95)' },
      ks2_ancient_greece: { stage: 'ks2', eraBadge: 'KS2 • Ancient Greece', badgeBg: 'rgba(3, 105, 161, 0.95)' },
      ks2_early_islamic_baghdad: { stage: 'ks2', eraBadge: 'KS2 • World c. AD 900', badgeBg: 'rgba(15, 118, 110, 0.95)' },
      ks2_maya_civilisation: { stage: 'ks2', eraBadge: 'KS2 • World c. AD 900', badgeBg: 'rgba(22, 101, 52, 0.95)' },
      ks2_kingdom_of_benin: { stage: 'ks2', eraBadge: 'KS2 • World c. AD 900', badgeBg: 'rgba(154, 52, 18, 0.95)' },
      ks2_victorian_britain: { stage: 'ks2', eraBadge: 'KS2 • Post-1066 Study', badgeBg: 'rgba(55, 48, 163, 0.95)' },
      ks2_crime_and_punishment: { stage: 'ks2', eraBadge: 'KS2 • Post-1066 Theme', badgeBg: 'rgba(29, 78, 216, 0.95)' },
      ks2_local_history_detective: { stage: 'ks2', eraBadge: 'KS2 • Local History', badgeBg: 'rgba(17, 94, 89, 0.95)' },
    };

    html += `
      <div class="dashboard-curriculum-block stage-block-ks2" id="block-ks2" style="margin-bottom: 24px;">
        <div id="ks2-section" style="position: relative; top: -14px;"></div>
        <div class="curriculum-stage-header" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1.5px solid var(--border-glass, #e2e8f0);">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; padding: 3px 10px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;">Key Stage 2</span>
            <h3 style="margin: 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.22rem; font-weight: 700; color: var(--text-main, #0f172a);">
              Primary History Enquiries
            </h3>
          </div>
          <span style="font-size: 0.76rem; font-weight: 600; color: #64748b;">${ks2Units.length} Curriculum ${ks2Units.length === 1 ? 'Unit' : 'Units'}</span>
        </div>

        <div class="modules-grid ks2-modules-grid" style="margin-bottom: 1.5rem;">
          ${ks2Units
            .map((ks2Unit, idx) => {
              const meta = ks2Meta[ks2Unit.id] || { stage: 'ks2', eraBadge: 'Key Stage 2' };
              return renderUnitCard(ks2Unit, idx, meta);
            })
            .join('')}
        </div>
      </div>
    `;
  }

  const gallerySpotlightPlaceholderHtml =
    !isLockedKs2Dash && !isLockedKs1Dash
      ? `<div id="homepage-gallery-spotlight-root" class="hh-rail-slot-gallery">${
          !initialKs2Calm
            ? '<div class="hh-rail-gallery-skeleton" aria-hidden="true"><div class="hh-skel-img"></div><div class="hh-skel-line hh-skel-eyebrow"></div><div class="hh-skel-line hh-skel-title"></div><div class="hh-skel-line hh-skel-sub"></div><div class="hh-skel-btns"><span></span><span></span></div></div>'
            : ''
        }</div>`
      : '';

  html += `
        </div>
        <aside class="hh-dash-rail no-print" aria-label="Study Tools &amp; Daily Spotlight">
          ${!isLockedKs2Dash && !isLockedKs1Dash ? parts.progressRailCardHtml : ''}
          ${gallerySpotlightPlaceholderHtml}
          ${!isLockedKs2Dash && !isLockedKs1Dash ? `<div id="hh-rail-quick-warmups-slot">${!parts.promoteQuickPracticeToMain ? parts.quickWarmupsRailCardHtml : ''}</div>` : ''}
          ${!isLockedKs2Dash && !isLockedKs1Dash ? parts.installScreenful2CardHtml : ''}
        </aside>
      </div>
    </div>
  `;
  container.innerHTML = html;
  hydrateTeacherClassesStrip(container);

  const showAllBtn = container.querySelector('#hh-toggle-staff-show-all');
  if (showAllBtn) {
    showAllBtn.addEventListener('click', () => {
      setStaffShowAllOverride(!isStaffShowAllOverride());
      if (typeof window.refreshSidebarUnits === 'function') window.refreshSidebarUnits();
      renderDashboard();
      applySchoolBrandingAndNavGuards();
    });
  }

  // Dynamically hide empty filter pills & GCSE Exam Hub link when units are filtered out for this school
  const hasKs1Any = ks1Units.length > 0;
  const hasKs2Any = ks2Units.length > 0;
  const hasPrimaryAny = hasKs1Any || hasKs2Any;
  const hasKs3Any = ks3Units.length > 0;
  const hasKs3Early = ks3Units.some((u) => ks3Meta[u.id]?.eraGroup === 'ks3-early');
  const hasKs3Empire = ks3Units.some((u) => ks3Meta[u.id]?.eraGroup === 'ks3-empire');
  const hasKs3Modern = ks3Units.some((u) => ks3Meta[u.id]?.eraGroup === 'ks3-modern');
  const hasEdexcelGcse = gcseUnits.length > 0;
  const hasAqaGcse = aqaGcseUnits.length > 0;
  const hasOcrGcse = ocrAncientUnits.length > 0;
  const hasCieIgcse = cieIgcseUnits.length > 0;
  const hasIgcseEdexcel = igcseEdexcelUnits.length > 0;
  const hasAnyGcse = hasEdexcelGcse || hasAqaGcse || hasOcrGcse || hasCieIgcse || hasIgcseEdexcel;
  const pillAvailability = {
    primary: hasPrimaryAny, ks1: hasKs1Any, ks2: hasKs2Any, ks3: hasKs3Any,
    'ks3-early': hasKs3Early, 'ks3-empire': hasKs3Empire, 'ks3-modern': hasKs3Modern,
    'gcse-all': hasAnyGcse, gcse: hasEdexcelGcse, 'aqa-gcse': hasAqaGcse,
    'ocr-ancient': hasOcrGcse, 'cie-igcse': hasCieIgcse, 'igcse-edexcel': hasIgcseEdexcel,
  };
  container.querySelectorAll('.course-filter-pill').forEach((pill) => {
    const key = pill.dataset.filter;
    if (key && key !== 'all' && Object.prototype.hasOwnProperty.call(pillAvailability, key)) {
      pill.style.display = pillAvailability[key] ? '' : 'none';
    }
  });
  const gcseHubLink = container.querySelector('.hh-gcse-hub-link');
  if (gcseHubLink && !hasAnyGcse) {
    gcseHubLink.style.display = 'none';
  }

  const importMasterpieceStudioSafe = async () => {
    if (typeof window !== 'undefined') {
      window.__hhSuppressPreloadReload = (window.__hhSuppressPreloadReload || 0) + 1;
    }
    try {
      return await import('./masterpiece_studio.js');
    } finally {
      if (typeof window !== 'undefined') {
        window.__hhSuppressPreloadReload = Math.max(
          0,
          (window.__hhSuppressPreloadReload || 1) - 1,
        );
      }
    }
  };

  const stripRoot = document.getElementById('masterpiece-starter-strip-root');
  if (stripRoot) {
    importMasterpieceStudioSafe()
      .then(({ attachStarterStripEvents }) => {
        attachStarterStripEvents(stripRoot);
      })
      .catch(() => {});
  }

  let lastGalleryKs2State = null;
  let galleryHydrated = false;
  let galleryHydrating = false;
  let pendingGalleryKs2Flag = initialKs2Calm;

  const syncGallerySidebarVisibility = (ks2OnlyFlag) => {
    const navGallery = document.getElementById('nav-masterpiece');
    if (navGallery) {
      if (ks2OnlyFlag) {
        navGallery.dataset.hhHiddenByKs2 = '1';
        navGallery.style.display = 'none';
      } else {
        delete navGallery.dataset.hhHiddenByKs2;
        if (navGallery.dataset.hhHiddenBySchool !== '1') {
          navGallery.style.display = '';
        }
      }
    }
    const navStepInto = document.getElementById('nav-step-into');
    if (navStepInto) {
      delete navStepInto.dataset.hhHiddenByKs2;
      if (navStepInto.dataset.hhHiddenBySchool !== '1') {
        navStepInto.style.display = '';
      }
    }
  };

  syncGallerySidebarVisibility(initialKs2Calm);

  const hydrateGallerySpotlight = (ks2OnlyFlag, retryAttempt = 0) => {
    const isKs2Mode = Boolean(ks2OnlyFlag);
    pendingGalleryKs2Flag = isKs2Mode;
    syncGallerySidebarVisibility(isKs2Mode);

    const gallerySpotRoot = document.getElementById('homepage-gallery-spotlight-root');
    if (!gallerySpotRoot) return;

    if (isKs2Mode) {
      lastGalleryKs2State = true;
      galleryHydrated = true;
      galleryHydrating = false;
      gallerySpotRoot.innerHTML = '';
      return;
    }

    if (
      lastGalleryKs2State === false &&
      gallerySpotRoot.querySelector('.hrh-home-gallery-strip')
    ) {
      return;
    }
    if (galleryHydrating && retryAttempt === 0) return;
    lastGalleryKs2State = false;
    galleryHydrated = true;
    galleryHydrating = true;
    importMasterpieceStudioSafe()
      .then(({ getHomepageGallerySpotlightHtml, attachHomepageGallerySpotlightEvents }) => {
        galleryHydrating = false;
        if (!document.body.contains(gallerySpotRoot) || pendingGalleryKs2Flag) return;
        gallerySpotRoot.innerHTML = getHomepageGallerySpotlightHtml({ ks2Only: false });
        attachHomepageGallerySpotlightEvents(gallerySpotRoot);
      })
      .catch(() => {
        galleryHydrating = false;
        if (!document.body.contains(gallerySpotRoot) || pendingGalleryKs2Flag) return;
        if (retryAttempt < 1 && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
          setTimeout(() => {
            if (document.body.contains(gallerySpotRoot) && !pendingGalleryKs2Flag) {
              hydrateGallerySpotlight(false, retryAttempt + 1);
            }
          }, 1200);
          return;
        }
        // Gracefully collapse placeholder if chunk could not be loaded (never trigger a reload loop)
        gallerySpotRoot.innerHTML = '';
      });
  };

  const gallerySpotRoot = document.getElementById('homepage-gallery-spotlight-root');
  if (gallerySpotRoot) {
    const isDesktopRailVisible =
      typeof window !== 'undefined' && window.innerWidth >= 1160;
    if (isDesktopRailVisible || typeof IntersectionObserver !== 'function') {
      hydrateGallerySpotlight(pendingGalleryKs2Flag);
    } else {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            obs.disconnect();
            hydrateGallerySpotlight(pendingGalleryKs2Flag);
          }
        },
        { rootMargin: '250px' },
      );
      obs.observe(gallerySpotRoot);
    }
  }

  // Attach Two-Tier Stage Filter interactivity + KS2 Safeguarding
  attachDashboardStageFilter(container, {
    isKs2OnlyPinned: parts.isKs2OnlyPinned,
    onKs2ModeChange: (ks2OnlyFlag) => {
      pendingGalleryKs2Flag = Boolean(ks2OnlyFlag);
      syncGallerySidebarVisibility(pendingGalleryKs2Flag);
      if (typeof window !== 'undefined' && typeof window.hhSyncMuseumSpotlightScope === 'function') {
        window.hhSyncMuseumSpotlightScope(pendingGalleryKs2Flag);
      }
      if (galleryHydrated || pendingGalleryKs2Flag) {
        hydrateGallerySpotlight(pendingGalleryKs2Flag);
      }
    },
  });
}

function attachDashboardStageFilter(container, { isKs2OnlyPinned = false, onKs2ModeChange = null } = {}) {
  if (!container) return;
  const filterBtns = container.querySelectorAll('.course-filter-pill');
  if (!filterBtns.length) return;
  const tier1List = container.querySelector('.hh-filter-tier1');
  const tier1Tabs = Array.from(container.querySelectorAll('.hh-filter-tab'));
  const tier2Wrap = container.querySelector('#hh-filter-tier2');
  const tier2Ks3 = container.querySelector('#hh-tier2-ks3');
  const tier2Gcse = container.querySelector('#hh-tier2-gcse');
  const tier2Primary = container.querySelector('#hh-tier2-primary');

  const urlParams = new URLSearchParams(window.location.search);
  const portalParam = (urlParams.get('portal') || '').toLowerCase();
  const isKs2Portal = portalParam === 'ks2';
  const isLockedKs1Portal = portalParam === 'ks1';

  if (isKs2Portal || isLockedKs1Portal) {
    try {
      sessionStorage.setItem('hh_portal', portalParam);
    } catch (e) {}
  } else {
    try {
      sessionStorage.removeItem('hh_portal');
      if (urlParams.has('portal') || urlParams.has('stage')) {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('portal');
        cleanUrl.searchParams.delete('stage');
        window.history.replaceState(window.history.state || {}, '', cleanUrl);
      }
    } catch (e) {}
  }

  const ks1Blocks = container.querySelectorAll('.stage-block-ks1');
  const ks2Blocks = container.querySelectorAll('.stage-block-ks2');
  const ks3Blocks = container.querySelectorAll('.stage-block-ks3');
  const gcseBlocks = container.querySelectorAll('.stage-block-gcse');
  const aqaBlocks = container.querySelectorAll('.stage-block-aqa-gcse');
  const ocrBlocks = container.querySelectorAll('.stage-block-ocr-ancient');
  const cieBlocks = container.querySelectorAll('.stage-block-cie-igcse');
  const igcseEdexcelBlocks = container.querySelectorAll('.stage-block-igcse-edexcel');
  const ks3Cards = container.querySelectorAll('.ks3-modules-grid .module-card');
  const gcseCards = container.querySelectorAll('.gcse-modules-grid .module-card');

  const resolveTier1ForMode = (mode) => {
    if (mode === 'primary' || mode === 'ks2' || mode === 'ks1') return 'primary';
    if (mode === 'ks3' || mode.startsWith('ks3-') || mode.startsWith('y')) return 'ks3';
    if (mode === 'gcse-all' || mode === 'gcse' || mode === 'aqa-gcse' || mode === 'ocr-ancient' || mode === 'cie-igcse' || mode === 'igcse-edexcel' || mode === 'p1' || mode === 'p2' || mode === 'p3') return 'gcse-all';
    return 'all';
  };

  const applyUnifiedFilter = (mode, { persist = true } = {}) => {
    const legacyMap = { y7: 'ks3-early', y8: 'ks3-empire', y9: 'ks3-modern' };
    const normalizedMode = legacyMap[mode] || mode || 'all';
    const activeTier1 = resolveTier1ForMode(normalizedMode);

    tier1Tabs.forEach((t) => {
      const isAct = t.dataset.tier1 === activeTier1;
      t.setAttribute('aria-selected', isAct ? 'true' : 'false');
      t.tabIndex = isAct ? 0 : -1;
      t.classList.toggle('active', isAct);
    });

    container.querySelectorAll('.hh-filter-subpill').forEach((sp) => {
      sp.classList.toggle('active', sp.dataset.filter === normalizedMode);
    });

    if (tier2Wrap && tier2Ks3 && tier2Gcse) {
      const showKs3Sub = activeTier1 === 'ks3';
      const showGcseSub = activeTier1 === 'gcse-all';
      const showPrimarySub = activeTier1 === 'primary';
      tier2Ks3.hidden = !showKs3Sub;
      tier2Gcse.hidden = !showGcseSub;
      if (tier2Primary) tier2Primary.hidden = !showPrimarySub;
      tier2Wrap.hidden = !(showKs3Sub || showGcseSub || showPrimarySub);
    }

    if (normalizedMode === 'all') {
      ks1Blocks.forEach((el) => (el.style.display = '')); ks2Blocks.forEach((el) => (el.style.display = '')); ks3Blocks.forEach((el) => (el.style.display = '')); gcseBlocks.forEach((el) => (el.style.display = '')); aqaBlocks.forEach((el) => (el.style.display = '')); ocrBlocks.forEach((el) => (el.style.display = '')); cieBlocks.forEach((el) => (el.style.display = '')); igcseEdexcelBlocks.forEach((el) => (el.style.display = ''));
      ks3Cards.forEach((c) => (c.style.display = '')); gcseCards.forEach((c) => (c.style.display = ''));
    } else if (normalizedMode === 'gcse-all') {
      ks1Blocks.forEach((el) => (el.style.display = 'none')); ks2Blocks.forEach((el) => (el.style.display = 'none')); ks3Blocks.forEach((el) => (el.style.display = 'none')); gcseBlocks.forEach((el) => (el.style.display = '')); aqaBlocks.forEach((el) => (el.style.display = '')); ocrBlocks.forEach((el) => (el.style.display = '')); cieBlocks.forEach((el) => (el.style.display = '')); igcseEdexcelBlocks.forEach((el) => (el.style.display = ''));
      gcseCards.forEach((c) => (c.style.display = ''));
    } else if (normalizedMode === 'aqa-gcse') {
      [ks1Blocks, ks2Blocks, ks3Blocks, gcseBlocks, ocrBlocks, cieBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none'))); aqaBlocks.forEach((el) => (el.style.display = ''));
    } else if (normalizedMode === 'ocr-ancient') {
      [ks1Blocks, ks2Blocks, ks3Blocks, gcseBlocks, aqaBlocks, cieBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none'))); ocrBlocks.forEach((el) => (el.style.display = ''));
    } else if (normalizedMode === 'cie-igcse') {
      [ks1Blocks, ks2Blocks, ks3Blocks, gcseBlocks, aqaBlocks, ocrBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none'))); cieBlocks.forEach((el) => (el.style.display = ''));
    } else if (normalizedMode === 'igcse-edexcel') {
      [ks1Blocks, ks2Blocks, ks3Blocks, gcseBlocks, aqaBlocks, ocrBlocks, cieBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none'))); igcseEdexcelBlocks.forEach((el) => (el.style.display = ''));
    } else if (normalizedMode === 'primary') {
      ks1Blocks.forEach((el) => (el.style.display = '')); ks2Blocks.forEach((el) => (el.style.display = ''));
      [ks3Blocks, gcseBlocks, aqaBlocks, ocrBlocks, cieBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none')));
    } else if (normalizedMode === 'ks1') {
      ks1Blocks.forEach((el) => (el.style.display = ''));
      [ks2Blocks, ks3Blocks, gcseBlocks, aqaBlocks, ocrBlocks, cieBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none')));
    } else if (normalizedMode === 'ks2') {
      ks2Blocks.forEach((el) => (el.style.display = ''));
      [ks1Blocks, ks3Blocks, gcseBlocks, aqaBlocks, ocrBlocks, cieBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none')));
    } else if (normalizedMode === 'ks3' || normalizedMode === 'ks3-early' || normalizedMode === 'ks3-empire' || normalizedMode === 'ks3-modern') {
      [ks1Blocks, ks2Blocks, gcseBlocks, aqaBlocks, ocrBlocks, cieBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none'))); ks3Blocks.forEach((el) => (el.style.display = ''));
      ks3Cards.forEach((c) => { const show = normalizedMode === 'ks3' || c.dataset.era === normalizedMode || (mode.startsWith('y') && c.dataset.year === mode.slice(1)); c.style.display = show ? '' : 'none'; });
    } else if (normalizedMode === 'p1' || normalizedMode === 'p2' || normalizedMode === 'p3' || normalizedMode === 'gcse') {
      const pNum = normalizedMode === 'gcse' ? 'all' : normalizedMode.slice(1);
      [ks1Blocks, ks2Blocks, ks3Blocks, aqaBlocks, ocrBlocks, cieBlocks, igcseEdexcelBlocks].forEach((list) => list.forEach((el) => (el.style.display = 'none'))); gcseBlocks.forEach((el) => (el.style.display = ''));
      gcseCards.forEach((c) => (c.style.display = pNum === 'all' || c.dataset.paper === pNum ? '' : 'none'));
    }

    if (persist && !isKs2Portal && !isLockedKs1Portal) {
      try {
        localStorage.setItem('hh_dash_filter_v1', normalizedMode);
      } catch (_) {}
      if (typeof window !== 'undefined' && typeof window.hhRefreshPersonalShelves === 'function') {
        window.hhRefreshPersonalShelves();
      }
    }

    const dashRoot = container.querySelector('.homepage-dashboard-container');
    const isKs2CalmNow =
      isKs2Portal ||
      isLockedKs1Portal ||
      normalizedMode === 'ks2' ||
      normalizedMode === 'ks1' ||
      normalizedMode === 'primary' ||
      (normalizedMode === 'all' && isKs2OnlyPinned);
    if (dashRoot) {
      dashRoot.classList.toggle('hh-dash-ks2-calm', isKs2CalmNow);
    }
    if (typeof onKs2ModeChange === 'function') {
      onKs2ModeChange(isKs2CalmNow);
    }
  };

  if (typeof window !== 'undefined') {
    window.__hhApplyDashboardStageFilter = (mode) => applyUnifiedFilter(mode, { persist: true });
  }

  filterBtns.forEach((btn) => {
    btn.onclick = () => applyUnifiedFilter(btn.dataset.filter);
  });

  if (tier1List) {
    tier1List.addEventListener('keydown', (e) => {
      const visibleTabs = tier1Tabs.filter((t) => t.style.display !== 'none');
      const idx = visibleTabs.indexOf(document.activeElement);
      if (idx === -1) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % visibleTabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + visibleTabs.length) % visibleTabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = visibleTabs.length - 1;
      if (nextIdx >= 0 && visibleTabs[nextIdx]) {
        e.preventDefault();
        visibleTabs[nextIdx].focus();
        applyUnifiedFilter(visibleTabs[nextIdx].dataset.filter);
      }
    });
  }

  window.quickFilterPaper = function (paper) {
    applyUnifiedFilter(paper === 'all' ? 'gcse' : `p${paper}`);
  };
  window.quickFilterYear = function (stage, year) {
    if (stage === 'ks2') applyUnifiedFilter('ks2');
    else if (stage === 'ks3') applyUnifiedFilter(year === 'all' ? 'ks3' : `y${year}`);
    else if (stage === 'gcse') applyUnifiedFilter(year === 'all' ? 'gcse' : `p${year}`);
  };

  if (isKs2Portal || isLockedKs1Portal) {
    if (document.body) {
      document.body.classList.toggle('ks2-mode-active', isKs2Portal);
      document.body.classList.toggle('ks1-mode-active', isLockedKs1Portal);
    }
    applyUnifiedFilter(isLockedKs1Portal ? 'ks1' : 'ks2', { persist: false });
    const toolbar = container.querySelector('.homepage-nav-toolbar');
    if (toolbar) toolbar.style.display = 'none';

    // Hide Secondary/GCSE enrichment banners, sidebar items, non-Primary unit links, and exam-board footer in locked Primary portal mode
    [
      'nav-competitions',
      'app-global-footer',
      'sidebar-units-header',
      'sidebar-unit-links',
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    // In locked KS1 infant portal, also suppress upper-stage global hubs (Museum, Library, Gallery, Research Labs, Games, Schools)
    [
      'nav-global-museum',
      'nav-global-library',
      'nav-masterpiece',
      'nav-global-research-labs',
      'nav-global-games-hub',
      'nav-schools',
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = isLockedKs1Portal ? 'none' : '';
    });
    document.querySelectorAll('#sidebar-global-nav .sidebar-nav-group-label').forEach((lbl) => {
      lbl.style.display = isLockedKs1Portal ? 'none' : '';
    });
    const navDashboardLabel = document.querySelector('#nav-dashboard span');
    if (navDashboardLabel) navDashboardLabel.textContent = isLockedKs1Portal ? 'KS1 Story Hub' : 'KS2 Junior Hub';
    const searchPlaceholder = document.querySelector('#header-search-bar .search-placeholder');
    if (searchPlaceholder) {
      searchPlaceholder.textContent = isLockedKs1Portal
        ? 'Search KS1 stories, clues & words...'
        : window.currentUnitId === 'ks2_romans'
          ? 'Search Romans, Celts, Boudicca...'
          : 'Search KS2 topics, lessons...';
    }
  } else {
    if (document.body) {
      document.body.classList.remove('ks2-mode-active');
      document.body.classList.remove('ks1-mode-active');
    }
    [
      'nav-competitions',
      'app-global-footer',
      'sidebar-units-header',
      'sidebar-unit-links',
      'nav-global-museum',
      'nav-global-library',
      'nav-masterpiece',
      'nav-global-research-labs',
      'nav-global-games-hub',
      'nav-schools',
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = '';
    });
    document.querySelectorAll('#sidebar-global-nav .sidebar-nav-group-label').forEach((lbl) => {
      lbl.style.display = '';
    });
    const navDashboardLabel = document.querySelector('#nav-dashboard span');
    if (navDashboardLabel) navDashboardLabel.textContent = 'Dashboard';
    const searchPlaceholder = document.querySelector('#header-search-bar .search-placeholder');
    if (searchPlaceholder) {
      searchPlaceholder.textContent = 'Search courses & lessons...';
    }

    // Restore persisted dashboard filter
    let restored = false;
    try {
      const savedMode = localStorage.getItem('hh_dash_filter_v1');
      if (savedMode) {
        const matchBtn = container.querySelector(`.course-filter-pill[data-filter="${savedMode}"]`);
        if (matchBtn && matchBtn.style.display !== 'none') {
          applyUnifiedFilter(savedMode, { persist: false });
          restored = true;
        }
      }
    } catch (_) {}

    if (!restored) {
      applyUnifiedFilter('all', { persist: false });
    }
  }
  applySchoolBrandingAndNavGuards();
}

export async function renderMasterpieceView() {
  const container = document.getElementById('main-content');
  const contentArea = document.getElementById('content-area');
  if (contentArea) contentArea.style.paddingTop = '0';

  if (!isStaffModeActive() && (isKs1PortalSession() || hasOnlyKs1PinnedUnits())) {
    const { renderKs1SafeguardGate } = await import('./engine/ks1_study_views.js');
    renderKs1SafeguardGate(container, 'The Gallery');
    return;
  }

  const { getMasterpieceStudioHtml, attachStudioEvents } = await import('./masterpiece_studio.js');

  container.innerHTML = `
    <div style="margin: 0; padding: 0; background: #070a11;">
      <button id="masterpiece-back-to-dashboard-btn" style="display:none;" onclick="window.switchView('dashboard')"></button>
      <div id="masterpiece-studio-root">
        ${getMasterpieceStudioHtml()}
      </div>
    </div>
  `;

  const studioRoot = document.getElementById('masterpiece-studio-root');
  if (studioRoot) {
    attachStudioEvents(studioRoot);
  }
}

// Global force update function for mobile devices
window.forceAppUpdate = async function (e) {
  const btn = document.getElementById('btn-force-update');
  if (btn) btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Checking for updates...';
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const r of registrations) {
        await r.unregister();
      }
    }
    if ('caches' in window) {
      const names = await caches.keys();
      for (const name of names) {
        await caches.delete(name);
      }
    }
  } catch (err) {
    console.warn('Error purging caches:', err);
  }
  // Force reload with cache buster
  const url = new URL(window.location.href);
  url.searchParams.set('_v', Date.now());
  window.location.href = url.toString();
};

window.launchSubApp = function (subAppName) {
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isLocked =
    urlParams &&
    (urlParams.get('locked') === 'true' ||
      urlParams.get('mode') === 'pupil' ||
      urlParams.get('safeguard') === 'true');
  const currentUnit = state.selectedUnitId || window.currentUnitId;

  if (isLocked && currentUnit && subAppName !== currentUnit) {
    console.warn(
      `[Safeguard Mode] Blocked unauthorized attempt to switch from locked unit ${currentUnit} to ${subAppName}`,
    );
    if (window.showToast) {
      window.showToast(
        'Classroom Safeguard Active: Navigation to other units is locked.',
        'warning',
      );
    }
    return;
  }

  const curtain = document.getElementById('page-curtain');

  (async () => {
    try {
      if (subAppName === 'gcse_middle_east_1945_1995') {
        window.location.href = '/cme/';
        return;
      }
      let mappedName = subAppName;
      if (subAppName === 'gcse_middle_east_1945_1995_new') mappedName = 'cme_new';
      if (subAppName === 'gcse_usa_1954_1975') mappedName = 'usa';
      if (subAppName === 'gcse_elizabethan_england') mappedName = 'eee';
      if (subAppName === 'great_war_v2') mappedName = 'great_war';

      if (!isLocked && typeof window !== 'undefined' && typeof window.hhRecordRecentUnit === 'function') {
        window.hhRecordRecentUnit(mappedName);
      }

      if (window.switchView) {
        await window.switchView('lessons', mappedName);
      } else {
        window.location.href = `/?view=lessons&unit=${mappedName}`;
      }
    } catch (err) {
      console.error('[launchSubApp] Unit switch error:', err);
    } finally {
      if (curtain) {
        curtain.classList.add('hidden');
      }
    }
  })();
};

export function extractUnitSelfQuizCards(unitData, topicFilter = 'all') {
  if (!unitData) return [];
  const lessons = unitData.lessons || unitData.subtopics || [];
  const workbooks = unitData.workbooks || [];
  const cards = [];
  const seen = new Set();

  lessons.forEach((l, idx) => {
    // Topic filtering
    if (topicFilter && topicFilter !== 'all' && topicFilter !== 'full') {
      let matched = false;

      // 1. Exact ID match (prevents lesson_1 colliding with lesson_10)
      if (l.id && (l.id === topicFilter || l.id.toLowerCase() === topicFilter.toLowerCase())) {
        matched = true;
      }

      // 2. Key topic / workbook prefix matching
      if (!matched && workbooks && workbooks.length > 0) {
        const cleanFilter = topicFilter.toLowerCase().replace(/[\s_:-]+/g, '');
        for (const wb of workbooks) {
          const wbId = (wb.id || wb.name || '').toLowerCase().replace(/[\s_:-]+/g, '');
          if (wbId === cleanFilter) {
            const prefix = (wb.prefix || wb.id || '').toLowerCase().replace(/[\s_:-]+/g, '');
            const lTitle = (l.title || '').toLowerCase().replace(/[\s_:-]+/g, '');
            const lId = (l.id || '').toLowerCase().replace(/[\s_:-]+/g, '');
            if (lTitle.startsWith(prefix) || lId.startsWith(prefix) || lId.includes(prefix)) {
              matched = true;
              break;
            }
          }
        }
      }

      // 3. Fallback: Title matching
      if (!matched) {
        const cleanFilter = topicFilter.toLowerCase().replace(/[\s_:-]+/g, '');
        const lTitle = (l.title || '').toLowerCase().replace(/[\s_:-]+/g, '');
        if (lTitle.includes(cleanFilter)) {
          matched = true;
        }
      }

      if (!matched) return;
    }

    const topicLabel = l.title
      ? l.title.replace(/^(?:enquiry|lesson)\s*\d+[:.]\s*/i, '').trim()
      : `Lesson ${idx + 1}`;

    // 1. Dedicated Flashcards
    if (Array.isArray(l.flashcards)) {
      l.flashcards.forEach((fc) => {
        const q = fc.question || fc.term || fc.q;
        const a = fc.answer || fc.definition || fc.a;
        if (q && a) {
          const key = q.trim().toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            cards.push({
              q:
                q.startsWith('What') ||
                q.startsWith('Who') ||
                q.startsWith('Why') ||
                q.startsWith('How')
                  ? q
                  : `Define: ${q}`,
              a,
              topic: topicLabel,
              lessonId: l.id,
              type: 'flashcard',
            });
          }
        }
      });
    }

    // 2. Vocabulary Terms
    const vocabList = Array.isArray(l.vocab)
      ? l.vocab
      : Array.isArray(l.vocabulary)
        ? l.vocabulary
        : Array.isArray(l.key_vocab)
          ? l.key_vocab
          : [];

    if (vocabList.length > 0) {
      vocabList.forEach((v) => {
        const term = v.term || v.word || v.concept;
        const def = v.definition || v.def || v.meaning;
        if (term && def) {
          const key = term.trim().toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            cards.push({
              q: `Define: "${term}"`,
              a: def,
              topic: topicLabel,
              lessonId: l.id,
              type: 'vocab',
            });
          }
        }
      });
    }
  });

  return cards;
}

export async function renderInteractiveQuiz(options = {}) {
  const container = document.getElementById('main-content');
  const unitId = state.selectedUnitId || window.currentUnitId;
  const data = state.activeUnitData;

  if (!data || !unitId) {
    container.innerHTML = `
      <div class="card text-center" style="padding: 40px;">
        <h3><i class="fa-solid fa-circle-question" style="color: #f59e0b;"></i> Self-Quiz &amp; Knowledge Check</h3>
        <p>Please select a unit to access its interactive flashcards and timed diagnostic quizzes.</p>
        <button class="btn-pedagogy-primary" data-action="switch-view" data-view="dashboard">Back to Dashboard</button>
      </div>
    `;
    return;
  }

  if (isKs1UnitId(unitId, data)) {
    const { renderKs1PictureQuizView } = await import('./engine/ks1_study_views.js');
    renderKs1PictureQuizView(container, data, unitId, options);
    return;
  }

  const lessons = data.lessons || data.subtopics || [];
  const validWorkbooks = (Array.isArray(data.workbooks) ? data.workbooks : []).filter(
    (wb) => wb && wb.id !== 'full' && wb.name !== 'full',
  );

  let allCards = extractUnitSelfQuizCards(data, 'all');
  if (typeof window !== 'undefined' && window._hhWeakSpotsPracticeActive) {
    window._hhWeakSpotsPracticeActive = false;
    const dueSummary = getDueWeakSpotSummary();
    const unitWeak = getWeakSpots(unitId);
    const prioritized = [];
    const seenQuestions = new Set();

    unitWeak.forEach((ws) => {
      if (ws && ws.q && ws.a) {
        const k = ws.q.trim().toLowerCase();
        if (!seenQuestions.has(k)) {
          seenQuestions.add(k);
          prioritized.push({
            q: ws.q,
            a: ws.a,
            topic: ws.source || 'Due Weak-Spot Review',
            type: 'weak-spot',
          });
        }
      }
    });

    const remaining = [];
    allCards.forEach((c) => {
      const k = String(c.q || '').trim().toLowerCase();
      if (seenQuestions.has(k)) return;
      const cardQId = generateQuestionId(unitId, c.topic, c.q);
      if (dueSummary.dueIds.has(cardQId)) {
        prioritized.push({ ...c, type: 'due-today' });
      } else {
        remaining.push(c);
      }
    });

    if (prioritized.length > 0) {
      allCards = [...prioritized, ...remaining];
    }
  }
  const allDiagQuestions =
    typeof sampleDiagnosticQuestions === 'function'
      ? sampleDiagnosticQuestions(unitId, data, 'all')
      : [];
  const initialDiagCount = allDiagQuestions.length || 20;

  // Initialize self quiz global state
  window._selfQuizState = {
    unitId,
    data,
    topicFilter: 'all',
    activeMode: 'flashcards', // 'flashcards' | 'quiz'
    cards: allCards,
    currentIndex: 0,
    isFlipped: false,
    hasFlippedCurrent: false,
    cardShownAt: Date.now(),
    cardFlippedAt: 0,
    isWhiteboard: false,
    masteredSet: new Set(),
    learningSet: new Set(),
  };

  const isKs2Quiz = Boolean(
    data.is_ks2 || unitId === 'ks2_ww2' || String(unitId || '').toLowerCase().startsWith('ks2_'),
  );
  const catalogRetrieval = CURRICULAR_PILLARS_CATALOG[unitId]?.retrieval || {};
  const retrievalTitle =
    catalogRetrieval.title ||
    `${data.title || (isKs2Quiz ? 'Key Stage 2' : 'Curriculum')} Master Knowledge Retrieval Companion`;
  const retrievalPdf = catalogRetrieval.pdfUrl || `/pdfs/${unitId}_quiz_pack.pdf`;

  // Build topic dropdown options
  let topicOptionsHtml = `
    <option value="all">⭐ Complete Unit (All ${lessons.length > 0 ? lessons.length + ' Lessons • ' : ''}${allCards.length} Cards)</option>
  `;

  if (validWorkbooks.length > 0) {
    topicOptionsHtml += `
      <optgroup label="Key Topics / Modules">
        ${validWorkbooks
          .map((wb, i) => {
            const id = wb.id || wb.name;
            const wbCards = extractUnitSelfQuizCards(data, id);
            return `<option value="${id}">${wb.title || wb.name || `Key Topic ${i + 1}`} (${wbCards.length} Cards)</option>`;
          })
          .join('')}
      </optgroup>
    `;
  }

  if (lessons.length > 0) {
    const groupLabel = isKs2Quiz
      ? 'Enquiry Lessons (Key Stage 2)'
      : data.isGCSE
        ? 'Individual Enquiry Lessons'
        : 'Enquiry Lessons';

    topicOptionsHtml += `
      <optgroup label="${groupLabel}">
        ${lessons
          .map((l, idx) => {
            const lCards = extractUnitSelfQuizCards(data, l.id);
            const rawTitle = l.title || `Lesson ${idx + 1}`;
            return `<option value="${l.id}">${rawTitle} (${lCards.length} Cards)</option>`;
          })
          .join('')}
      </optgroup>
    `;
  }

  const html = `
    <div id="self-quiz-arena" class="self-quiz-arena" style="max-width: 960px; margin: 0 auto; padding-bottom: 60px; animation: fadeInUp 0.25s ease-out;">
      <style>
        .self-quiz-arena {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .self-quiz-card-wrapper {
          perspective: 1200px;
          width: 100%;
          max-width: 740px;
          margin: 0 auto;
          min-height: 310px;
          cursor: pointer;
          user-select: none;
        }
        .self-quiz-card-inner {
          position: relative;
          width: 100%;
          min-height: 310px;
          transition: transform 0.42s cubic-bezier(0.4, 0, 0.2, 1);
          transform-style: preserve-3d;
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
        }
        .self-quiz-card-inner.is-flipped {
          transform: rotateY(180deg);
        }
        .self-quiz-face {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          border-radius: 16px;
          padding: 28px 28px 20px 28px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-sizing: border-box;
        }
        .self-quiz-front {
          background: #ffffff;
          border: 2px solid #e2e8f0;
          color: #0f172a;
        }
        .self-quiz-front:hover {
          border-color: #cbd5e1;
          box-shadow: 0 12px 35px rgba(99, 102, 241, 0.12);
        }
        .self-quiz-back {
          background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
          border: 2px solid #6366f1;
          color: #0f172a;
          transform: rotateY(180deg);
        }
        .self-quiz-mode-pill {
          padding: 9px 18px;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          border: 1.5px solid transparent;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }
        .self-quiz-mode-pill.active {
          background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%);
          color: #ffffff;
          border-color: #4338ca;
          box-shadow: 0 4px 14px rgba(79, 70, 229, 0.35);
        }
        .self-quiz-mode-pill:not(.active) {
          background: #f1f5f9;
          color: #334155;
          border-color: #cbd5e1;
        }
        .self-quiz-mode-pill:not(.active):hover {
          background: #e2e8f0;
          color: #0f172a;
        }
        .self-quiz-mode-pill .mode-count-pill {
          font-size: 0.74rem;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 999px;
          margin-left: 2px;
          transition: background-color 0.2s ease, color 0.2s ease;
        }
        .self-quiz-mode-pill.active .mode-count-pill {
          background: rgba(255, 255, 255, 0.25);
          color: #ffffff;
        }
        .self-quiz-mode-pill:not(.active) .mode-count-pill {
          background: #e2e8f0;
          color: #1e293b;
        }
        .whiteboard-mode .self-quiz-card-wrapper {
          max-width: 100%;
          min-height: 420px;
        }
        .whiteboard-mode .self-quiz-card-inner {
          min-height: 420px;
        }
        .whiteboard-mode .self-quiz-front-text {
          font-size: 1.7rem !important;
          line-height: 1.4 !important;
        }
        .whiteboard-mode .self-quiz-back-text {
          font-size: 1.4rem !important;
          line-height: 1.5 !important;
        }
      </style>
      
      <!-- Unified Hero Header -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%); border-radius: 16px; padding: 26px 24px; margin-bottom: 22px; text-align: center; color: #ffffff; box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.25), 0 8px 10px -6px rgba(15, 23, 42, 0.2); position: relative; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.1);">
        <div style="position: absolute; top: -60px; right: -60px; width: 200px; height: 200px; background: radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, transparent 70%); border-radius: 50%; pointer-events: none;"></div>
        
        <div style="position: relative; z-index: 2;">
          <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(255, 255, 255, 0.12); color: #e0e7ff; border: 1px solid rgba(255, 255, 255, 0.2); padding: 5px 16px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; backdrop-filter: blur(8px);">
            <i class="fa-solid fa-graduation-cap" style="color: #fde047;"></i> ${data.title || 'Curriculum Revision'}
          </div>
          <h1 style="font-family: 'Montserrat', sans-serif; font-size: 2.1rem; font-weight: 800; color: #ffffff; margin: 0 0 8px 0; letter-spacing: -0.5px;">
            ${isKs2Quiz ? 'Interactive Flashcards &amp; Unit Quiz Challenge' : 'Self-Quiz &amp; Knowledge Check'}
          </h1>
          <p style="color: #cbd5e1; font-size: 0.95rem; margin: 0 auto; max-width: 640px; line-height: 1.5; font-weight: 400;">
            ${
              isKs2Quiz
                ? 'Practise key historical vocabulary with interactive 3D flip cards, or test your historical detective skills in a 10-minute unit knowledge challenge!'
                : 'Master core factual recall and key vocabulary through interactive 3D flashcards, or benchmark your exam readiness with a timed diagnostic knowledge check.'
            }
          </p>
        </div>
      </div>

      <!-- Unified Control Panel (Topic Selector + Mode Switcher) -->
      <div style="background: white; border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 14px 18px; margin-bottom: 20px; box-shadow: 0 4px 18px rgba(0,0,0,0.04); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px;">
        
        <!-- Topic Dropdown -->
        <div style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 260px;">
          <div style="width: 36px; height: 36px; border-radius: 8px; background: #eef2ff; color: #4f46e5; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0;">
            <i class="fa-solid fa-layer-group"></i>
          </div>
          <div style="flex: 1;">
            <label for="select-recall-deck" style="display: block; font-size: 0.72rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px;">
              Topic Scope:
            </label>
            <select id="select-recall-deck" class="form-select" style="width: 100%; padding: 7px 10px; font-size: 0.86rem; font-weight: 600; border: 1.5px solid #cbd5e1; border-radius: 8px; background: #ffffff; color: #0f172a; cursor: pointer;" onchange="window.selfQuizSetTopic(this.value)">
              ${topicOptionsHtml}
            </select>
          </div>
        </div>

        <!-- Mode Toggle Pills -->
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <button id="btn-mode-flashcards" type="button" class="self-quiz-mode-pill active" onclick="window.selfQuizSetMode('flashcards')">
            <i class="fa-solid fa-layer-group" style="color: #6ee7b7;"></i>
            <span>Vocab Cards</span>
            <span id="deck-card-count" class="mode-count-pill">
              ${allCards.length}
            </span>
          </button>
          
          <button id="btn-mode-quiz" type="button" class="self-quiz-mode-pill" onclick="window.selfQuizSetMode('quiz')">
            <i class="fa-solid fa-bullseye" style="color: #d97706;"></i>
            <span>10-Minute Knowledge Quiz</span>
            <span id="quiz-deck-q-count" class="mode-count-pill">
              ${initialDiagCount} Qs
            </span>
          </button>
        </div>

      </div>

      <!-- MODE A: ACTIVE RECALL FLASHCARDS (IN-APP) -->
      <div id="self-quiz-flashcards-view" style="display: block;">
        
        <!-- Flashcard Deck Header Bar -->
        <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 10px 16px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.02);">
          <div style="display: flex; align-items: center; gap: 8px; flex: 1 1 auto; min-width: 0; overflow: hidden;">
            <span id="fc-progress-badge" style="background: #4f46e5; color: white; font-size: 0.76rem; font-weight: 800; padding: 4px 8px; border-radius: 6px; letter-spacing: 0.5px; flex-shrink: 0; white-space: nowrap;">
              Card 1 of ${allCards.length}
            </span>
            <span id="fc-topic-chip" style="color: #334155; font-size: 0.82rem; font-weight: 700; flex: 1 1 auto; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
              ${allCards[0]?.topic || 'Core Knowledge'}
            </span>
          </div>

          <div style="display: flex; align-items: center; gap: 8px;">
            <button type="button" onclick="window.selfQuizShuffle()" style="background: #f8fafc; border: 1px solid #cbd5e1; color: #1e293b; padding: 6px 12px; border-radius: 7px; font-size: 0.78rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#f1f5f9';" onmouseout="this.style.background='#f8fafc';" title="Shuffle Deck">
              <i class="fa-solid fa-shuffle"></i> <span>Shuffle</span>
            </button>
            <button type="button" onclick="window.selfQuizReset()" style="background: #f8fafc; border: 1px solid #cbd5e1; color: #1e293b; padding: 6px 12px; border-radius: 7px; font-size: 0.78rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#f1f5f9';" onmouseout="this.style.background='#f8fafc';" title="Reset to Start">
              <i class="fa-solid fa-rotate-left"></i> <span>Reset</span>
            </button>
            <button id="btn-fc-whiteboard" type="button" onclick="window.selfQuizToggleWhiteboard()" style="background: #f8fafc; border: 1px solid #cbd5e1; color: #1e293b; padding: 6px 12px; border-radius: 7px; font-size: 0.78rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#f1f5f9';" onmouseout="this.style.background='#f8fafc';" title="Toggle Classroom Large Display Mode">
              <i class="fa-solid fa-chalkboard-user"></i> <span>Smartboard Mode</span>
            </button>
          </div>
        </div>

        <!-- The 3D Flip Flashcard -->
        <div id="self-quiz-card-wrapper" class="self-quiz-card-wrapper" onclick="window.selfQuizFlipCard()">
          <div id="self-quiz-card-inner" class="self-quiz-card-inner">
            
            <!-- Front Face: Question / Term -->
            <div class="self-quiz-face self-quiz-front">
              <div>
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
                  <span style="background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; font-size: 0.72rem; font-weight: 800; padding: 3px 9px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                    <i class="fa-solid fa-book-bookmark"></i> Key Vocabulary &amp; Concept
                  </span>
                  <span style="font-size: 0.74rem; font-weight: 600; color: #94a3b8;">
                    Click to flip
                  </span>
                </div>
                <div id="fc-front-text" class="self-quiz-front-text" style="font-size: 1.25rem; font-weight: 700; color: #0f172a; line-height: 1.5; margin-top: 8px;">
                  ${allCards[0]?.q || 'No cards found for this topic.'}
                </div>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #f1f5f9; padding-top: 12px; margin-top: 14px;">
                <span style="color: #64748b; font-size: 0.78rem;">
                  <i class="fa-solid fa-arrows-rotate" style="color: #059669; margin-right: 5px;"></i> Click card or press <strong>Space</strong> to reveal definition
                </span>
                <span id="fc-type-badge" style="font-size: 0.72rem; color: #059669; font-weight: 700; text-transform: uppercase; background: #ecfdf5; padding: 2px 6px; border-radius: 4px;">
                  ${allCards[0]?.type || 'vocab'}
                </span>
              </div>
            </div>

            <!-- Back Face: Answer / Historical Facts -->
            <div class="self-quiz-face self-quiz-back">
              <div>
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
                  <span style="background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; font-size: 0.72rem; font-weight: 800; padding: 3px 9px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px;">
                    <i class="fa-solid fa-circle-check"></i> Definition &amp; Context
                  </span>
                  <span style="font-size: 0.74rem; font-weight: 600; color: #64748b;">
                    Click to flip back
                  </span>
                </div>
                <div id="fc-back-text" class="self-quiz-back-text" style="font-size: 1.1rem; font-weight: 500; color: #1e293b; line-height: 1.6; margin-top: 8px;">
                  ${allCards[0]?.a || 'Select a different topic to view flashcards.'}
                </div>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #e0e7ff; padding-top: 12px; margin-top: 14px;">
                <span style="color: #4338ca; font-size: 0.78rem; font-weight: 600;">
                  <i class="fa-solid fa-book-open" style="margin-right: 5px;"></i> Curriculum Key Vocabulary
                </span>
                <span style="color: #64748b; font-size: 0.78rem;">
                  Rate your recall below ↓
                </span>
              </div>
            </div>

          </div>
        </div>

        <!-- Flashcard Navigation & Assessment Controls -->
        <div style="max-width: 740px; margin: 18px auto 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
          
          <button id="fc-btn-prev" type="button" onclick="window.selfQuizPrevCard()" style="background: white; border: 1.5px solid #cbd5e1; color: #1e293b; padding: 9px 18px; border-radius: 9px; font-weight: 700; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; transition: all 0.15s ease; box-shadow: 0 2px 6px rgba(0,0,0,0.04);" onmouseover="this.style.background='#f8fafc';" onmouseout="this.style.background='white';">
            <i class="fa-solid fa-arrow-left"></i> Previous
          </button>

          <!-- Self-Assessment Rating Buttons (locked until card is flipped) -->
          <div style="display: flex; align-items: center; gap: 8px;">
            <button id="fc-btn-learning" type="button" disabled onclick="window.selfQuizMarkLearning()" style="background: #fef2f2; border: 1.5px solid #fecaca; color: #991b1b; padding: 8px 14px; border-radius: 8px; font-weight: 700; font-size: 0.82rem; cursor: not-allowed; opacity: 0.45; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;" onmouseover="if(!this.disabled)this.style.background='#fee2e2';" onmouseout="this.style.background='#fef2f2';" title="Flip the card first to check your answer">
              <i class="fa-solid fa-circle-xmark" style="color: #dc2626;"></i> <span>Still Learning</span>
            </button>
            <button id="fc-btn-mastered" type="button" disabled onclick="window.selfQuizMarkMastered()" style="background: #ecfdf5; border: 1.5px solid #a7f3d0; color: #065f46; padding: 8px 14px; border-radius: 8px; font-weight: 700; font-size: 0.82rem; cursor: not-allowed; opacity: 0.45; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;" onmouseover="if(!this.disabled)this.style.background='#d1fae5';" onmouseout="this.style.background='#ecfdf5';" title="Flip the card first to check your answer">
              <i class="fa-solid fa-circle-check" style="color: #059669;"></i> <span>Mastered</span>
            </button>
          </div>

          <button id="fc-btn-next" type="button" onclick="window.selfQuizNextCard()" style="background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%); border: none; color: white; padding: 9px 20px; border-radius: 9px; font-weight: 700; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; transition: all 0.15s ease; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);" onmouseover="this.style.filter='brightness(1.1)';" onmouseout="this.style.filter='brightness(1)';">
            Next <i class="fa-solid fa-arrow-right"></i>
          </button>

        </div>

        <!-- Session Confidence Stats & Keyboard Helpers -->
        <div style="max-width: 740px; margin: 14px auto 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 0.8rem; color: #334155; padding: 0 4px;">
          <div>
            Session: <span id="fc-mastered-count" style="color: #059669; font-weight: 800;">0</span> Mastered • <span id="fc-learning-count" style="color: #dc2626; font-weight: 800;">0</span> Review
          </div>
          <div id="fc-rating-status" style="color: #4f46e5; font-weight: 600; font-size: 0.78rem;">
            Flip the card first to check your answer before rating
          </div>
          <div style="color: #475569; font-weight: 500;">
            <i class="fa-regular fa-keyboard" style="margin-right: 4px;"></i> <strong>Space</strong> Flip • <strong>← / →</strong> Next / Prev • <strong>1</strong> Review • <strong>2</strong> Mastered
          </div>
        </div>

      </div>

      <!-- MODE B: 10-MINUTE KNOWLEDGE QUIZ (DIAGNOSTIC BENCHMARK) -->
      <div id="self-quiz-quiz-view" style="display: none;">
        <div style="background: white; border: 2px solid #e2e8f0; border-radius: 16px; padding: 32px 28px; box-shadow: 0 6px 24px rgba(0,0,0,0.04); text-align: center; max-width: 740px; margin: 0 auto;">
          
          <div style="width: 56px; height: 56px; border-radius: 16px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; display: inline-flex; align-items: center; justify-content: center; font-size: 1.6rem; box-shadow: 0 6px 16px rgba(217, 119, 6, 0.3); margin-bottom: 14px;">
            <i class="fa-solid fa-bullseye" style="color: #fef08a;"></i>
          </div>

          <h2 style="font-family: 'Montserrat', sans-serif; font-size: 1.4rem; font-weight: 800; color: #0f172a; margin: 0 0 6px 0;">
            ${isKs2Quiz ? '10-Minute WWII Unit Knowledge Challenge' : '10-Minute Knowledge Diagnostic Quiz'}
          </h2>
          <p style="color: #64748b; font-size: 0.9rem; max-width: 540px; margin: 0 auto 22px auto; line-height: 1.5;">
            ${
              isKs2Quiz
                ? `${initialDiagCount} questions across Second World War enquiries checking dates, primary sources, and key vocabulary.`
                : 'Sampled questions testing factual recall and chronological accuracy under timed exam conditions.'
            }
          </p>

          <!-- 3-Metric Spec Breakdown -->
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 12px; margin-bottom: 24px; display: grid; grid-template-columns: 1fr 1fr 1fr; text-align: center;">
            <div>
              <div id="diag-metric-q-count" style="font-weight: 800; font-size: 1.25rem; color: #0f172a;">${initialDiagCount}</div>
              <div style="font-size: 0.72rem; color: #64748b; text-transform: uppercase; font-weight: 700; margin-top: 2px;">Questions</div>
            </div>
            <div style="border-left: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0;">
              <div style="font-weight: 800; font-size: 1.25rem; color: #d97706;">10:00</div>
              <div style="font-size: 0.72rem; color: #64748b; text-transform: uppercase; font-weight: 700; margin-top: 2px;">Countdown</div>
            </div>
            <div>
              <div style="font-weight: 800; font-size: 1.25rem; color: #10b981;">Instant</div>
              <div style="font-size: 0.72rem; color: #64748b; text-transform: uppercase; font-weight: 700; margin-top: 2px;">Topic Diagnosis</div>
            </div>
          </div>

          <button id="btn-start-diagnostic" class="btn-pedagogy-primary" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #000000; font-weight: 800; font-size: 1rem; padding: 13px 28px; border-radius: 10px; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 4px 16px rgba(245, 158, 11, 0.35); transition: all 0.15s ease;" onclick="window.launchUnitBenchmark('${unitId}')" onmouseover="this.style.filter='brightness(1.08)';" onmouseout="this.style.filter='brightness(1)';">
            <i class="fa-solid fa-play"></i>
            <span>Start 10-Minute Quiz Now</span>
          </button>

          <div style="margin-top: 14px; font-size: 0.8rem; color: #64748b;">
            <i class="fa-solid fa-circle-check" style="color: #10b981; margin-right: 5px;"></i> Provides immediate topic-by-topic score analysis and targeted revision steps.
          </div>
        </div>
      </div>

      <!-- Direct Cross-Reference to Printable Curricular Booklets -->
      <div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin-top: 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 38px; height: 38px; border-radius: 8px; background: #fee2e2; color: #dc2626; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0;">
            <i class="fa-solid fa-file-pdf"></i>
          </div>
          <div>
            <strong style="color: #0f172a; font-size: 0.92rem; display: block;">Prefer physical printed booklets or classroom workbooks?</strong>
            <span style="color: #64748b; font-size: 0.82rem;">${
              isKs2Quiz
                ? 'The 16-page full-colour textbook, 28-page pupil workbook, and printable A4 enquiry worksheets are ready in the Unit Hub.'
                : `${retrievalTitle} and complete pupil workbooks with full teacher mark schemes are available in Workbooks &amp; Textbooks.`
            }</span>
          </div>
        </div>
        <button type="button" onclick="window.switchView('lessons', '${unitId}')" style="background: #f8fafc; border: 1.5px solid #cbd5e1; color: #0f172a; padding: 8px 16px; border-radius: 8px; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s ease;" onmouseover="this.style.background='#e2e8f0';" onmouseout="this.style.background='#f8fafc';">
          <span>View Unit Textbooks &amp; Workbooks</span> <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>

      <!-- Universal Practice Challenges Banner -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); border: 1.5px solid #334155; border-radius: 12px; padding: 14px 18px; margin-top: 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <i class="fa-solid fa-puzzle-piece" style="color: #94a3b8; font-size: 1.3rem;"></i>
          <div>
            <strong style="color: #ffffff; font-size: 0.92rem; display: block;">Games</strong>
            <span style="color: #cbd5e1; font-size: 0.8rem;">Play Siege Defence, Examiner's Red Pen, Domino Chain, Timeline Blitz, Connections Wall, 60s Boss Sprint &amp; Archive Detective.</span>
          </div>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" onclick="if(window.launchUnitArcade){window.launchUnitArcade('${unitId}', 'all', 'lobby');}else if(window.switchView){window.switchView('arcade', '${unitId}');}" style="background: #2563eb; color: #ffffff; font-weight: 800; border-radius: 7px; padding: 8px 15px; font-size: 0.82rem; border: 1px solid #60a5fa; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-puzzle-piece"></i> Open Games
          </button>
        </div>
      </div>

    </div>
  `;

  container.innerHTML = html;
  hydrateTeacherClassesStrip(container);

  // Bind Keyboard navigation
  if (!window._selfQuizKeyHandlerAttached) {
    window._selfQuizKeyHandlerAttached = true;
    window.addEventListener('keydown', (e) => {
      const arena = document.getElementById('self-quiz-arena');
      if (!arena) return;

      // Ignore if user is inside a select or input
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'select' || tag === 'input' || tag === 'textarea') return;

      if (e.code === 'Space' || e.key === ' ' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        e.preventDefault();
        window.selfQuizFlipCard();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        window.selfQuizNextCard();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        window.selfQuizPrevCard();
      } else if (e.key === '1') {
        e.preventDefault();
        window.selfQuizMarkLearning();
      } else if (e.key === '2') {
        e.preventDefault();
        window.selfQuizMarkMastered();
      }
    });
  }

  // Auto-launch Diagnostic Benchmark if requested via URL param (e.g. from targeted QR code)
  const urlParams = new URLSearchParams(window.location.search);
  const requestedLessonParam = urlParams.get('lesson');
  const isCumulativeParam = urlParams.get('cumulative') === '1' || urlParams.get('spaced') === '1';
  let resolvedLessonId = null;
  if (requestedLessonParam) {
    const reqLower = requestedLessonParam.trim().toLowerCase();
    const matched = lessons.find(
      (l) =>
        (l.id && l.id.toLowerCase() === reqLower) ||
        (l.slug && l.slug.toLowerCase() === reqLower) ||
        (Array.isArray(l.alias_ids) && l.alias_ids.some((a) => String(a).toLowerCase() === reqLower)),
    );
    if (matched) {
      resolvedLessonId = matched.id;
      const dSel = document.getElementById('select-recall-deck');
      const mSel = document.getElementById('select-recall-deck-mobile');
      if (dSel) dSel.value = matched.id;
      if (mSel) mSel.value = matched.id;
      if (typeof window.selfQuizSetTopic === 'function') {
        window.selfQuizSetTopic(matched.id);
      }
    }
  }
  if (
    urlParams.get('start') === 'quiz' ||
    urlParams.get('autostart') === 'quiz' ||
    urlParams.get('quiz') === '1'
  ) {
    setTimeout(() => {
      if (resolvedLessonId && typeof window.startDiagnosticBenchmark === 'function') {
        window.startDiagnosticBenchmark(unitId, resolvedLessonId, {
          cumulative: isCumulativeParam,
        });
      } else if (typeof window.launchUnitBenchmark === 'function') {
        window.launchUnitBenchmark(unitId);
      } else if (typeof window.startDiagnosticBenchmark === 'function') {
        window.startDiagnosticBenchmark(unitId);
      }
    }, 150);
  }
}

// ----------------------------------------------------
// Self-Quiz Interactive Arena Event Handlers
// ----------------------------------------------------

window.selfQuizSyncRatingButtons = function (statusMsg = '', statusColor = '#4f46e5') {
  const s = window._selfQuizState;
  const learnBtn = document.getElementById('fc-btn-learning');
  const mastBtn = document.getElementById('fc-btn-mastered');
  const statusEl = document.getElementById('fc-rating-status');
  const unlocked = Boolean(s && s.hasFlippedCurrent && s.cards && s.cards.length > 0);
  [learnBtn, mastBtn].forEach((btn) => {
    if (!btn) return;
    btn.disabled = !unlocked;
    btn.style.opacity = unlocked ? '1' : '0.45';
    btn.style.cursor = unlocked ? 'pointer' : 'not-allowed';
    btn.title = unlocked
      ? btn.id === 'fc-btn-mastered'
        ? 'Mark as mastered'
        : 'Mark as needing review'
      : 'Flip the card first to check your answer';
  });
  if (statusEl) {
    if (statusMsg) {
      statusEl.textContent = statusMsg;
      statusEl.style.color = statusColor;
    } else if (!unlocked) {
      statusEl.textContent = 'Flip the card first to check your answer before rating';
      statusEl.style.color = '#4f46e5';
    } else {
      statusEl.textContent = 'Rate your recall honestly below';
      statusEl.style.color = '#059669';
    }
  }
};

window.selfQuizUpdateCardDisplay = function (preserveStatusMsg = '', preserveStatusColor = '#4f46e5') {
  const s = window._selfQuizState;
  if (!s) return;

  const cardInner = document.getElementById('self-quiz-card-inner');
  const frontText = document.getElementById('fc-front-text');
  const backText = document.getElementById('fc-back-text');
  const progressBadge = document.getElementById('fc-progress-badge');
  const topicChip = document.getElementById('fc-topic-chip');
  const typeBadge = document.getElementById('fc-type-badge');
  const prevBtn = document.getElementById('fc-btn-prev');
  const nextBtn = document.getElementById('fc-btn-next');

  // Ensure card is flipped to front on card change & reset active-recall timer
  if (cardInner) {
    cardInner.classList.remove('is-flipped');
  }
  s.isFlipped = false;
  s.hasFlippedCurrent = false;
  s.cardShownAt = Date.now();
  s.cardFlippedAt = 0;

  if (!s.cards || s.cards.length === 0) {
    if (frontText) frontText.textContent = 'No cards available for the selected topic.';
    if (backText) backText.textContent = 'Please choose another topic or select Complete Course.';
    if (progressBadge) progressBadge.textContent = 'Card 0 of 0';
    if (topicChip) topicChip.textContent = 'No cards';
    window.selfQuizSyncRatingButtons();
    return;
  }

  const current = s.cards[s.currentIndex];
  if (frontText && current) frontText.textContent = current.q;
  if (backText && current) backText.textContent = current.a;
  if (progressBadge) progressBadge.textContent = `Card ${s.currentIndex + 1} of ${s.cards.length}`;
  if (topicChip && current) topicChip.textContent = current.topic || 'Core Knowledge';
  if (typeBadge && current) typeBadge.textContent = current.type || 'core';

  if (prevBtn) prevBtn.disabled = s.currentIndex === 0;
  if (nextBtn) {
    nextBtn.innerHTML =
      s.currentIndex === s.cards.length - 1
        ? 'Restart <i class="fa-solid fa-rotate-left"></i>'
        : 'Next <i class="fa-solid fa-arrow-right"></i>';
  }
  window.selfQuizSyncRatingButtons(preserveStatusMsg, preserveStatusColor);
};

window.selfQuizFlipCard = function () {
  const s = window._selfQuizState;
  if (!s) return;
  const cardInner = document.getElementById('self-quiz-card-inner');
  if (!cardInner) return;
  s.isFlipped = !s.isFlipped;
  if (s.isFlipped) {
    cardInner.classList.add('is-flipped');
    if (!s.hasFlippedCurrent) {
      s.hasFlippedCurrent = true;
      s.cardFlippedAt = Date.now();
    }
  } else {
    cardInner.classList.remove('is-flipped');
  }
  window.selfQuizSyncRatingButtons();
};

window.selfQuizNextCard = function (preserveStatusMsg = '', preserveStatusColor = '#4f46e5') {
  const s = window._selfQuizState;
  if (!s || !s.cards || s.cards.length === 0) return;
  if (s.currentIndex >= s.cards.length - 1) {
    s.currentIndex = 0;
  } else {
    s.currentIndex++;
  }
  window.selfQuizUpdateCardDisplay(preserveStatusMsg, preserveStatusColor);
};

window.selfQuizPrevCard = function () {
  const s = window._selfQuizState;
  if (!s || !s.cards || s.cards.length === 0) return;
  if (s.currentIndex > 0) {
    s.currentIndex--;
    window.selfQuizUpdateCardDisplay();
  }
};

window.selfQuizShuffle = function () {
  const s = window._selfQuizState;
  if (!s || !s.cards || s.cards.length === 0) return;
  const arr = [...s.cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  s.cards = arr;
  s.currentIndex = 0;
  if (s.masteredSet) s.masteredSet.clear();
  if (s.learningSet) s.learningSet.clear();
  const mEl = document.getElementById('fc-mastered-count');
  const lEl = document.getElementById('fc-learning-count');
  if (mEl) mEl.textContent = '0';
  if (lEl) lEl.textContent = '0';
  window.selfQuizUpdateCardDisplay();
};

window.selfQuizReset = function () {
  const s = window._selfQuizState;
  if (!s) return;
  s.currentIndex = 0;
  if (s.masteredSet) s.masteredSet.clear();
  if (s.learningSet) s.learningSet.clear();
  const mEl = document.getElementById('fc-mastered-count');
  const lEl = document.getElementById('fc-learning-count');
  if (mEl) mEl.textContent = '0';
  if (lEl) lEl.textContent = '0';
  window.selfQuizUpdateCardDisplay();
};

window.selfQuizMarkMastered = function () {
  const s = window._selfQuizState;
  if (!s || !s.cards || s.cards.length === 0) return;
  if (!s.hasFlippedCurrent) {
    window.selfQuizSyncRatingButtons('Flip the card first (Space) to check your answer!', '#d97706');
    return;
  }
  const current = s.cards[s.currentIndex];
  s.masteredSet.add(s.currentIndex);
  s.learningSet.delete(s.currentIndex);
  const countEl = document.getElementById('fc-mastered-count');
  const learnEl = document.getElementById('fc-learning-count');
  if (countEl) countEl.textContent = s.masteredSet.size;
  if (learnEl) learnEl.textContent = s.learningSet.size;

  let nextStatusMsg = '';
  let nextStatusColor = '#4f46e5';
  if (current && typeof window.hhRecordFlashcardMastery === 'function') {
    const res = window.hhRecordFlashcardMastery({
      unitId: s.unitId || '',
      cardKey: `${current.q || ''}||${current.a || ''}`,
      hasFlipped: s.hasFlippedCurrent,
      cardShownAt: s.cardShownAt,
      cardFlippedAt: s.cardFlippedAt,
      flushDeck: s.masteredSet.size === s.cards.length,
      minFlushCards: 3,
    });
    if (res?.reason === 'too_fast') {
      nextStatusMsg = 'Take a moment to read & check each answer carefully';
      nextStatusColor = '#d97706';
    } else if (res?.batchAwarded) {
      nextStatusMsg = 'Great recall — progress saved!';
      nextStatusColor = '#059669';
    }
  }
  window.selfQuizNextCard(nextStatusMsg, nextStatusColor);
};

window.selfQuizMarkLearning = function () {
  const s = window._selfQuizState;
  if (!s || !s.cards || s.cards.length === 0) return;
  if (!s.hasFlippedCurrent) {
    window.selfQuizSyncRatingButtons('Flip the card first (Space) to check your answer!', '#d97706');
    return;
  }
  s.learningSet.add(s.currentIndex);
  s.masteredSet.delete(s.currentIndex);
  const countEl = document.getElementById('fc-learning-count');
  const mastEl = document.getElementById('fc-mastered-count');
  if (countEl) countEl.textContent = s.learningSet.size;
  if (mastEl) mastEl.textContent = s.masteredSet.size;
  window.selfQuizNextCard();
};

window.selfQuizSetTopic = function (topicId) {
  const s = window._selfQuizState;
  if (!s) return;
  s.topicFilter = topicId;
  s.cards = extractUnitSelfQuizCards(s.data, topicId);
  s.currentIndex = 0;
  s.masteredSet.clear();
  s.learningSet.clear();

  const countEl = document.getElementById('deck-card-count');
  if (countEl) countEl.textContent = s.cards.length;

  const mCountEl = document.getElementById('fc-mastered-count');
  if (mCountEl) mCountEl.textContent = '0';
  const lCountEl = document.getElementById('fc-learning-count');
  if (lCountEl) lCountEl.textContent = '0';

  if (typeof sampleDiagnosticQuestions === 'function') {
    const qSample = sampleDiagnosticQuestions(s.unitId, s.data, topicId);
    const qCountBadge = document.getElementById('quiz-deck-q-count');
    if (qCountBadge) qCountBadge.textContent = `${qSample.length} Qs`;
    const qMetricEl = document.getElementById('diag-metric-q-count');
    if (qMetricEl) qMetricEl.textContent = qSample.length;
  }

  window.selfQuizUpdateCardDisplay();
};

window.selfQuizSetMode = function (mode) {
  const s = window._selfQuizState;
  if (!s) return;
  s.activeMode = mode;

  const flashcardBtn = document.getElementById('btn-mode-flashcards');
  const quizBtn = document.getElementById('btn-mode-quiz');
  const flashcardsView = document.getElementById('self-quiz-flashcards-view');
  const quizView = document.getElementById('self-quiz-quiz-view');

  if (mode === 'flashcards') {
    if (flashcardBtn) flashcardBtn.classList.add('active');
    if (quizBtn) quizBtn.classList.remove('active');
    if (flashcardsView) flashcardsView.style.display = 'block';
    if (quizView) quizView.style.display = 'none';
  } else {
    if (flashcardBtn) flashcardBtn.classList.remove('active');
    if (quizBtn) quizBtn.classList.add('active');
    if (flashcardsView) flashcardsView.style.display = 'none';
    if (quizView) quizView.style.display = 'block';
  }
};

window.selfQuizToggleWhiteboard = function () {
  const s = window._selfQuizState;
  if (!s) return;
  s.isWhiteboard = !s.isWhiteboard;
  const arena = document.getElementById('self-quiz-arena');
  const btn = document.getElementById('btn-fc-whiteboard');
  if (arena) {
    if (s.isWhiteboard) {
      arena.classList.add('whiteboard-mode');
      if (btn) btn.innerHTML = '<i class="fa-solid fa-compress"></i> <span>Normal View</span>';
    } else {
      arena.classList.remove('whiteboard-mode');
      if (btn)
        btn.innerHTML = '<i class="fa-solid fa-chalkboard-user"></i> <span>Smartboard Mode</span>';
    }
  }
};

window.handleRecallDeckChange = function (unitId, value) {
  window.selfQuizSetTopic(value);
};

window.handleMobileRecallDeckChange = function (unitId, value) {
  window.selfQuizSetTopic(value);
};

window.toggleBookmarkQuestion = function (qid) {
  toggleBookmark(qid);
  renderInteractiveQuiz();
};

window.submitQuizAnswer = function (qid, chosen, btnElement) {
  const data = state.activeUnitData;
  const q = data.quizData.find((item) => item.id === qid);
  if (!q) return;

  const isCorrect = chosen === q.answer;
  updateLeitnerBox(qid, isCorrect);

  // Disable all options
  document.querySelectorAll('.btn-quiz-opt').forEach((btn) => {
    btn.disabled = true;
    if (btn.innerText.trim() === q.answer) {
      btn.classList.add('btn-success');
    } else if (btn === btnElement && !isCorrect) {
      btn.classList.add('btn-danger');
    }
  });

  const feedback = document.getElementById('quiz-feedback');
  feedback.innerHTML = `
    <strong>${isCorrect ? '✅ Correct Answer!' : '❌ Incorrect.'}</strong>
    <p>${q.explanation}</p>
  `;
  feedback.classList.remove('hidden');
};

export async function renderTimeline() {
  const container = document.getElementById('main-content');
  const unitId = state.selectedUnitId || window.currentUnitId;
  try {
    const { renderUniversalLivingTimeline } = await import('./universal_living_timeline.js');
    await renderUniversalLivingTimeline(container, unitId, state.activeUnitData);
  } catch (err) {
    console.error('[renderTimeline] Failed to render timeline:', err);
    if (container) {
      container.innerHTML = `
        <div style="max-width:680px;margin:32px auto;padding:24px;background:#fff;border:1.5px solid #cbd5e1;border-radius:14px;text-align:center;">
          <h3 style="margin:0 0 8px 0;color:#0f172a;">Timeline could not be loaded</h3>
          <p style="margin:0 0 16px 0;color:#475569;font-size:0.92rem;">Something went wrong while preparing this timeline.</p>
          <button type="button" onclick="window.switchView && window.switchView('lessons', '${unitId || ''}')" style="background:#1e3a8a;color:#fff;border:none;border-radius:8px;padding:9px 18px;font-weight:700;cursor:pointer;">
            Return to Unit Overview
          </button>
        </div>
      `;
    }
  }
}

export async function renderMindMapView() {
  const container = document.getElementById('main-content');
  if (!container) return;
  const unitId = state.selectedUnitId || window.currentUnitId || 'cme_new';
  const unitData = state.activeUnitData || window.currentUnitData || {};
  const unitTitle = unitData.title || unitId;
  const returnBtnLabel =
    typeof window !== 'undefined' && typeof window.getReturnOriginLabel === 'function'
      ? window.getReturnOriginLabel(unitId, 'Course Lessons')
      : 'Course Lessons';

  container.innerHTML = `
    <div style="max-width: 1460px; margin: 0 auto; padding: 12px 16px 32px;">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 10px;">
        <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
          <span style="width: 32px; height: 32px; border-radius: 8px; background: #0f172a; color: #fbbf24; display: inline-flex; align-items: center; justify-content: center; font-size: 0.9rem; flex-shrink: 0;">
            <i class="fa-solid fa-diagram-project"></i>
          </span>
          <div style="min-width: 0;">
            <h1 style="margin: 0; font-size: 1.05rem; font-weight: 900; color: #0f172a; line-height: 1.2;">${unitTitle} — Interactive Mind Map</h1>
            <div style="font-size: 0.75rem; color: #64748b;">Explore turning points, analytical lenses, RAG confidence &amp; printable A3 revision packs</div>
          </div>
        </div>
        <button
          type="button"
          onclick="if(window.returnToSavedOrigin){window.returnToSavedOrigin('${unitId}');}else if(window.switchView){window.switchView('lessons', '${unitId}');}"
          style="background: #ffffff; color: #0f172a; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 6px 12px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;"
        >
          <i class="fa-solid fa-arrow-left"></i>
          <span>${returnBtnLabel}</span>
        </button>
      </div>
      <div id="unit-standalone-mindmap-mount"></div>
    </div>
  `;

  const [{ mountTrueMindMapStudio }, { isSupportedGcseUnit }] = await Promise.all([
    import('./true_mindmap_engine.js'),
    import('./engine/mobile_exam_adapter.js'),
  ]);
  const mountEl = document.getElementById('unit-standalone-mindmap-mount');
  if (!mountEl || !mountEl.isConnected || state.currentView !== 'mindmap') return;
  const isGcse = isSupportedGcseUnit(unitId);

  await mountTrueMindMapStudio(mountEl, unitId, {
    onOpenQuestionDrawer: isGcse
      ? ({ searchTerm, lessonIndex }) => {
          if (window.switchView) {
            window.switchView('exam-trainer', unitId, false, {
              lessonIndex,
              searchQuery: searchTerm,
            });
          }
        }
      : null,
  });
}

export async function renderIndividualsView(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;
  const unitId = state.selectedUnitId || window.currentUnitId;
  const data = state.activeUnitData || window.currentUnitData || {};
  const agents = data.key_individuals || data.biographies || [];
  const returnBtnLabel =
    typeof window !== 'undefined' && typeof window.getReturnOriginLabel === 'function'
      ? window.getReturnOriginLabel(unitId, 'Return to Unit Overview')
      : 'Return to Unit Overview';

  container.innerHTML = '';
  if (!agents || agents.length === 0) {
    container.innerHTML = `
      <div class="card text-center" style="max-width: 680px; margin: 40px auto; padding: 32px;">
        <h3><i class="fa-solid fa-user-tie"></i> Key Individuals &amp; Organisations</h3>
        <p style="color: var(--text-muted);">No historical agent dossiers are listed for this unit yet.</p>
        <button type="button" class="btn-pedagogy-primary" onclick="if(window.returnToSavedOrigin){window.returnToSavedOrigin('${unitId || ''}');}else if(window.switchView){window.switchView('lessons', '${unitId || ''}');}">${returnBtnLabel}</button>
      </div>
    `;
    return;
  }

  if (isKs1UnitId(unitId, data)) {
    const { renderKs1PeopleView } = await import('./engine/ks1_study_views.js');
    renderKs1PeopleView(container, data, unitId);
    return;
  }

  if (isPeopleStudioV2Unit(unitId)) {
    const { renderPeopleStudioV2 } = await import('./people_studio_v2.js');
    renderPeopleStudioV2(container, data, unitId, options);
    return;
  }

  const { initKeyIndividualsTask } = await import('./key_individuals.js');
  initKeyIndividualsTask(container, agents);
}

export async function renderLessonsView(options = {}) {
  const container = document.getElementById('main-content');
  const unitId = state.selectedUnitId || 'gcse_usa_1954_1975';
  const data = state.activeUnitData;
  window.currentUnitData = data;
  window.currentUnitId = unitId;

  if (String(unitId).startsWith('ocr_')) {
    import('./engine/mock_exam_bank_data.js')
      .then(({ ensureOcrMockBank }) => ensureOcrMockBank())
      .catch(() => {});
  }

  const lessonsList = data.lessons || data.subtopics;
  if (!data || !lessonsList || lessonsList.length === 0) {
    container.innerHTML = `
      <div class="card text-center">
        <h3><i class="fa-solid fa-book-open"></i> Lessons Study Guide</h3>
        <p>No lessons available for this unit.</p>
        <button class="btn-pedagogy-primary" data-action="switch-view" data-view="dashboard">Back to Dashboard</button>
      </div>
    `;
    return;
  }

  window.viewLessonDetail = async function (index, targetStopId = null, skipPush = false) {
    const lessonsList = data.lessons || data.subtopics;
    const sub = lessonsList[index];
    if (!sub) return;

    window.currentLessonIndex = index;
    window.currentView = 'lessons';
    if (state) state.activeLessonIndex = index;

    if (typeof window.highlightActiveSidebarLesson === 'function') {
      window.highlightActiveSidebarLesson(index);
    }

    // Snapshot scroll on outgoing page and push (or merge immediate overview) history state for this lesson
    if (!skipPush && typeof window !== 'undefined' && window.history) {
      const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
      const currentState = window.history.state || {};
      try {
        const url = new URL(window.location);
        const wasImmediateOverviewPush = Boolean(
          window._lastLessonsOverviewPushTs &&
            Date.now() - window._lastLessonsOverviewPushTs < 220 &&
            !url.searchParams.has('lesson'),
        );
        window._lastLessonsOverviewPushTs = 0;

        const isSafeguardLocked =
          url.searchParams.get('locked') === 'true' ||
          url.searchParams.get('mode') === 'pupil' ||
          url.searchParams.get('safeguard') === 'true';
        const cleanLessonPath = !isSafeguardLocked
          ? buildCleanLessonPath(unitId, sub, index, lessonsList)
          : null;

        if (cleanLessonPath) {
          url.pathname = cleanLessonPath;
          ['view', 'unit', 'lesson', 'stage', 'portal', 'q'].forEach((k) =>
            url.searchParams.delete(k),
          );
        } else {
          url.pathname = '/';
          url.searchParams.set('view', 'lessons');
          url.searchParams.set('unit', unitId);
          url.searchParams.delete('stage');
          url.searchParams.delete('q');
          if (!isSafeguardLocked) {
            url.searchParams.delete('portal');
          }
          const hasLessonZero =
            lessonsList[0] &&
            (lessonsList[0].id === 'lesson_0' ||
              (lessonsList[0].title && lessonsList[0].title.includes('KT 1.0')));
          const lessonQueryVal =
            sub.slug || (hasLessonZero ? (index === 0 ? '0' : index) : index + 1);
          url.searchParams.set('lesson', lessonQueryVal);
        }

        if (wasImmediateOverviewPush) {
          window.history.replaceState(
            {
              hhNav: true,
              view: 'lessons',
              unit: unitId,
              unitId: unitId,
              lessonIndex: index,
              opts: { lessonIndex: index },
              scrollY: 0,
            },
            '',
            url,
          );
        } else {
          window.history.replaceState(
            {
              ...currentState,
              scrollY: currentScroll,
            },
            '',
            window.location.href,
          );
          window.history.pushState(
            {
              hhNav: true,
              view: 'lessons',
              unit: unitId,
              unitId: unitId,
              lessonIndex: index,
              opts: { lessonIndex: index },
              scrollY: 0,
            },
            '',
            url,
          );
        }
      } catch (err) {}
    }

    if (typeof window.updateHeaderBackBtn === 'function') {
      window.updateHeaderBackBtn('lessons');
    }

    try {
      if (unitId && typeof index === 'number' && index >= 0) {
        localStorage.setItem(`hh_last_lesson_${unitId}`, String(index));
        recordLastVisitedLesson({
          unitId,
          unitTitle: data.title || '',
          lessonIndex: index,
          lessonId: sub.id || '',
          lessonTitle: sub.title || '',
        });
      }
    } catch (e) {}

    // Update document.title so copied/shared browser links display the exact lesson & unit name
    if (typeof document !== 'undefined') {
      const cleanUnitName = data.title
        ? data.title.replace(/^(?:Paper \d+:?|KS3:?|GCSE[^:]*:?)\s*/i, '').trim()
        : 'HistoryStep';
      const cleanLessonTitle = (sub.title || `Lesson ${index + 1}`).trim();
      document.title = `${cleanLessonTitle} — ${cleanUnitName}`;
    }

    // Update breadcrumbs to show Dashboard > Unit > Lesson Title
    if (typeof window.updateBreadcrumbs === 'function') {
      const hasLessonZero = (lessonsList[0] && (lessonsList[0].id === 'lesson_0' || (lessonsList[0].title && lessonsList[0].title.includes('KT 1.0'))));
      const rawTitle = sub.title || (hasLessonZero && index === 0 ? 'Intro Lesson' : `Lesson ${hasLessonZero ? index : index + 1}`);
      let shortLabel = rawTitle;
      const matchPrefix = rawTitle.match(/^(Enquiry\s+\d+|Lesson\s+\d+|Stage\s+\d+|KT\s*\d+\.\d+)/i);
      if (matchPrefix) {
        if (hasLessonZero && index === 0) {
          shortLabel = `${matchPrefix[1]} • Intro`;
        } else if (hasLessonZero) {
          shortLabel = `${matchPrefix[1]} • L${index}`;
        } else {
          shortLabel = matchPrefix[1];
        }
      } else if (rawTitle.length > 25) {
        shortLabel = hasLessonZero && index === 0 ? 'Intro Lesson' : `Lesson ${hasLessonZero ? index : index + 1}`;
      }
      let unitTitle =
        data.shortTitle ||
        (data.title
          ? data.title.replace(/^(?:Paper \d+:?|KS3:?|KS2:?|GCSE[^:]*:?)\s*/i, '').trim()
          : 'Unit');
      if (unitId === 'ks2_stone_to_iron_age') unitTitle = 'Stone Age to Iron Age';
      if (unitId === 'ks2_romans') unitTitle = 'The Romans in Britain';
      if (unitId === 'ks2_anglo_saxons_vikings') unitTitle = 'Anglo-Saxons & Vikings';
      if (unitId === 'ks2_ww2') unitTitle = 'Britain at War (WWII)';
      if (unitId === 'ks2_ancient_egypt') unitTitle = 'Ancient Egypt';
      if (unitId === 'ks2_ancient_greece') unitTitle = 'Ancient Greece';
      if (unitId === 'ks2_early_islamic_baghdad') unitTitle = 'Baghdad c. AD 900';
      if (unitId === 'ks2_maya_civilisation') unitTitle = 'The Ancient Maya';
      if (unitId === 'ks2_kingdom_of_benin') unitTitle = 'Kingdom of Benin';
      if (unitId === 'ks2_victorian_britain') unitTitle = 'Victorian Britain';
      if (unitId === 'ks2_crime_and_punishment') unitTitle = 'Crime & Punishment';
      if (unitId === 'ks2_local_history_detective') unitTitle = 'Local History Study';
      window.updateBreadcrumbs([
        { label: 'Dashboard', view: 'dashboard' },
        {
          label: unitTitle,
          view: 'lessons',
          unit: unitId,
        },
        { label: shortLabel, tooltip: rawTitle },
      ]);
    }

    const preCheckUrl = typeof window !== 'undefined' ? new URL(window.location.href) : null;
    const hasPendingJump = Boolean(
      targetStopId ||
      (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('hh_pending_narrative_jump')) ||
      (preCheckUrl && preCheckUrl.searchParams.get('stage')),
    );
    if (!hasPendingJump && !window._suppressLessonAutoScrollTop) {
      if (window.scrollToTop) window.scrollToTop(true);
      else {
        try {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        } catch (_) {
          window.scrollTo(0, 0);
        }
      }
    }

    // Inject the content-area wrapper if it doesn't exist, since the legacy renderer expects it!
    container.innerHTML = `
      <div id="content-area" style="background-color: var(--bg-app); min-height: 100vh;">
      </div>
    `;

    // Call the lesson renderer on demand (pre-warmed after boot for instant tap response)
    const { renderLesson } = await import('./engine/lesson_renderer.js');
    renderLesson(sub);

    // Attach draft preservation to student response boxes in this lesson
    if (typeof window.initDraftPreservation === 'function') {
      window.initDraftPreservation(
        document.getElementById('content-area'),
        `${unitId}_${sub.id || index}`,
      );
    }

    // Check if a target keyword was requested from search
    try {
      const pendingKeyword = sessionStorage.getItem('hh_highlight_keyword');
      if (pendingKeyword && typeof window.highlightTargetKeywordInLesson === 'function') {
        sessionStorage.removeItem('hh_highlight_keyword');
        window.highlightTargetKeywordInLesson(pendingKeyword);
      }
    } catch (e) {}

    // Check if a target narrative block jump was requested (one-shot; lesson_renderer also handles initial ?stage= cleanly)
    let hasNarrativeJump = false;
    try {
      const pendingJump = sessionStorage.getItem('hh_pending_narrative_jump');
      if (pendingJump) {
        sessionStorage.removeItem('hh_pending_narrative_jump');
        const parsedJump = JSON.parse(pendingJump);
        if (parsedJump && parsedJump.stageNum) {
          hasNarrativeJump = true;
          let attempts = 0;
          const pollJump = () => {
            attempts++;
            const ok = typeof window.jumpToNarrativeBlock === 'function' && window.jumpToNarrativeBlock(parsedJump.stageNum);
            if (!ok && attempts < 12) {
              setTimeout(pollJump, 100);
            }
          };
          setTimeout(pollJump, 120);
        }
      } else {
        const cleanUrl = new URL(window.location.href);
        const stageParam = cleanUrl.searchParams.get('stage');
        if (stageParam) {
          const parsedStage = parseInt(stageParam, 10);
          cleanUrl.searchParams.delete('stage');
          try {
            window.history.replaceState(window.history.state || {}, '', cleanUrl);
          } catch (err) {}
          if (!isNaN(parsedStage)) {
            hasNarrativeJump = true;
            let attempts = 0;
            const pollJump = () => {
              attempts++;
              const ok = typeof window.jumpToNarrativeBlock === 'function' && window.jumpToNarrativeBlock(parsedStage);
              if (!ok && attempts < 12) {
                setTimeout(pollJump, 100);
              }
            };
            setTimeout(pollJump, 120);
          }
        }
      }
    } catch (e) {}

    if (targetStopId) {
      setTimeout(() => {
        if (window.jumpToStop) window.jumpToStop(targetStopId);
      }, 180);
    } else if (!hasNarrativeJump && !window._suppressLessonAutoScrollTop && (window.scrollY || 0) > 0) {
      if (window.scrollToTop) window.scrollToTop(true);
      else {
        try {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        } catch (_) {
          window.scrollTo(0, 0);
        }
      }
    }
  };

  const floatingBtn = document.getElementById('floating-stop-navigator-btn');
  if (floatingBtn) floatingBtn.remove();

  // Direct lesson index passed by router/boot: skip painting Unit Overview to avoid double-render flash
  if (
    options &&
    typeof options.initialLessonIndex === 'number' &&
    options.initialLessonIndex >= 0 &&
    options.initialLessonIndex < lessonsList.length
  ) {
    await window.viewLessonDetail(options.initialLessonIndex, null, true);
    return;
  }

  // Check if a specific lesson was requested via URL query params (e.g. from QR code ?lesson=1)
  const urlParams = new URLSearchParams(window.location.search);
  const requestedLesson = urlParams.get('lesson');
  if (requestedLesson !== null && requestedLesson !== undefined && requestedLesson !== '') {
    let targetIndex = -1;
    const hasLessonZero = (lessonsList[0] && (lessonsList[0].id === 'lesson_0' || (lessonsList[0].title && lessonsList[0].title.includes('KT 1.0'))));
    const parsed = parseInt(requestedLesson, 10);
    if (!isNaN(parsed) && String(parsed) === requestedLesson.trim()) {
      if (hasLessonZero) {
        targetIndex = parsed >= 0 && parsed < lessonsList.length ? parsed : -1;
      } else {
        targetIndex = parsed >= 1 ? parsed - 1 : parsed;
      }
    } else if (requestedLesson.toLowerCase() === 'intro' && hasLessonZero) {
      targetIndex = 0;
    } else {
      const reqLower = requestedLesson.toLowerCase();
      targetIndex = lessonsList.findIndex(
        (l) =>
          (l.id && l.id.toLowerCase() === reqLower) ||
          (l.slug && l.slug.toLowerCase() === reqLower) ||
          (l.alias_ids && l.alias_ids.some((a) => String(a).toLowerCase() === reqLower)) ||
          (l.title && l.title.toLowerCase().includes(reqLower)),
      );
    }
    // Backward-compatibility alias: Water & Sanitation Summative Assessment was previously Lesson 7
    if (
      (unitId === 'water_and_sanitation' || window.currentUnitId === 'water_and_sanitation') &&
      (parsed === 7 ||
        requestedLesson === 'lesson_7' ||
        requestedLesson === '7' ||
        targetIndex >= lessonsList.length)
    ) {
      targetIndex = lessonsList.length - 1; // Seamlessly routes to Summative Assessment Masterclass (Lesson 6)
    }
    if (targetIndex >= 0 && targetIndex < lessonsList.length) {
      await window.viewLessonDetail(targetIndex, null, true);
      return;
    }
  }

  // Ensure Unit Overview always restores sidebar & header if returning from a Full-Width lesson
  if (typeof document !== 'undefined' && document.body && document.body.classList.contains('lesson-full-width')) {
    document.body.classList.remove('lesson-full-width');
    try {
      sessionStorage.removeItem('hh_lesson_full_width');
    } catch (e) {}
  }

  // Rendering Unit Overview (not inside a lesson)
  if (typeof window !== 'undefined' && typeof window.__hhCleanupLessonChromeV2 === 'function') {
    window.__hhCleanupLessonChromeV2();
  }
  window.currentLessonIndex = null;
  window.currentView = 'lessons';
  if (state) state.activeLessonIndex = null;
  if (typeof window.highlightActiveSidebarLesson === 'function') {
    window.highlightActiveSidebarLesson(null);
  }
  if (typeof window.updateHeaderBackBtn === 'function') {
    window.updateHeaderBackBtn('lessons');
  }

  container.innerHTML = renderUnitHomeTabHTML(data, unitId, {
    videoLibraryHTML: renderUnitVideoLibraryHTML(data, unitId),
  });
  hydrateUnitHomeCoverTour(unitId, container);
}

export async function renderBookletView() {
  const contentArea = document.getElementById('main-content');
  if (!contentArea) return;
  contentArea.innerHTML = '';

  const { renderWorkbooksZone } = await import('./workbooks_zone.js');
  renderWorkbooksZone(contentArea, state.activeUnitData);

  if (window.scrollToTop) window.scrollToTop(true);
  else contentArea.scrollTo({ top: 0, behavior: 'smooth' });
}

function playExamPacingChime(frequency = 659.25, duration = 1.0) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn('Audio chime unavailable:', e);
  }
}

function playDoubleChime() {
  playExamPacingChime(659.25, 0.7); // E5
  setTimeout(() => {
    playExamPacingChime(880, 1.2); // A5
  }, 300);
}

window.hubExamTimerState = window.hubExamTimerState || {
  interval: null,
  totalSeconds: 4800,
  initialSeconds: 4800,
  isRunning: false,
  soundEnabled: true,
};

window.toggleHubExamClock = function (action, defaultMinutes = 80) {
  const state = window.hubExamTimerState;
  const display = document.getElementById('hub-exam-clock-display');
  const startBtn = document.getElementById('hub-exam-clock-start');
  const pauseBtn = document.getElementById('hub-exam-clock-pause');
  const soundBtn = document.getElementById('hub-exam-clock-sound');
  const alertBanner = document.getElementById('hub-exam-clock-pacing-alert');

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const updateDisplay = () => {
    if (display) {
      display.textContent = formatTime(state.totalSeconds);
      if (state.totalSeconds === 0) {
        display.style.color = '#f87171';
        display.textContent = "00:00 (TIME'S UP)";
      } else if (state.totalSeconds <= 300) {
        display.style.color = '#facc15';
      } else {
        display.style.color = '#ffffff';
      }
    }
  };

  if (action === 'start') {
    if (state.isRunning) return;
    if (state.totalSeconds === 0) {
      state.totalSeconds = state.initialSeconds || defaultMinutes * 60;
    }
    state.isRunning = true;
    if (startBtn) startBtn.style.display = 'none';
    if (pauseBtn) pauseBtn.style.display = 'inline-flex';

    if (state.interval) clearInterval(state.interval);
    state.interval = setInterval(() => {
      if (state.totalSeconds > 0) {
        state.totalSeconds--;
        updateDisplay();

        // Section A milestone check
        if (
          state.initialSeconds === 4800 &&
          (state.totalSeconds === 3300 || state.totalSeconds === 3000)
        ) {
          if (state.soundEnabled) playDoubleChime();
          if (alertBanner) {
            const secInfo =
              state.totalSeconds === 3300
                ? 'Section A (Western Front) complete &bull; 55m remaining for Section B (Thematic Study)'
                : 'Section A complete &bull; 50m remaining for Section B';
            alertBanner.innerHTML = `
              <div style="background: #000000; color: #ffffff; padding: 10px 18px; border-radius: 4px; font-weight: 700; font-size: 0.9rem; display: flex; align-items: center; justify-content: space-between; gap: 12px; border: 2px solid #ffffff;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span style="background: #ffffff; color: #000000; padding: 2px 6px; font-weight: 800; font-size: 0.75rem; text-transform: uppercase;">PACING NOTICE</span>
                  <span><strong>SECTION TRANSITION:</strong> ${secInfo}</span>
                </div>
                <button type="button" onclick="this.parentElement.parentElement.style.display='none'" style="background: #374151; border: 1px solid #9ca3af; color: white; padding: 4px 10px; border-radius: 3px; cursor: pointer; font-size: 0.8rem; font-weight: 700;">Dismiss</button>
              </div>
            `;
            alertBanner.style.display = 'block';
          }
        } else if (state.initialSeconds === 5400 && state.totalSeconds === 3600) {
          if (state.soundEnabled) playDoubleChime();
          if (alertBanner) {
            alertBanner.innerHTML = `
              <div style="background: #000000; color: #ffffff; padding: 10px 18px; border-radius: 4px; font-weight: 700; font-size: 0.9rem; display: flex; align-items: center; justify-content: space-between; gap: 12px; border: 2px solid #ffffff;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span style="background: #ffffff; color: #000000; padding: 2px 6px; font-weight: 800; font-size: 0.75rem; text-transform: uppercase;">PACING NOTICE</span>
                  <span><strong>SECTION TRANSITION:</strong> Section A complete &bull; 60m remaining for Section B (Source Enquiry &amp; Interpretations)</span>
                </div>
                <button type="button" onclick="this.parentElement.parentElement.style.display='none'" style="background: #374151; border: 1px solid #9ca3af; color: white; padding: 4px 10px; border-radius: 3px; cursor: pointer; font-size: 0.8rem; font-weight: 700;">Dismiss</button>
              </div>
            `;
            alertBanner.style.display = 'block';
          }
        }

        // 5-Minute warning check
        if (state.totalSeconds === 300) {
          if (state.soundEnabled) playDoubleChime();
          if (alertBanner) {
            alertBanner.innerHTML = `
              <div style="background: #000000; color: #ffffff; padding: 10px 18px; border-radius: 4px; font-weight: 700; font-size: 0.9rem; display: flex; align-items: center; justify-content: space-between; gap: 12px; border: 2px solid #facc15;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span style="background: #facc15; color: #000000; padding: 2px 6px; font-weight: 800; font-size: 0.75rem; text-transform: uppercase;">WARNING</span>
                  <span><strong>5 MINUTES REMAINING:</strong> Conclude final evaluations, verify sustained criteria judgements, and check SPaG.</span>
                </div>
                <button type="button" onclick="this.parentElement.parentElement.style.display='none'" style="background: #374151; border: 1px solid #9ca3af; color: white; padding: 4px 10px; border-radius: 3px; cursor: pointer; font-size: 0.8rem; font-weight: 700;">Dismiss</button>
              </div>
            `;
            alertBanner.style.display = 'block';
          }
        }

        // Time's Up
        if (state.totalSeconds === 0) {
          if (state.soundEnabled) playDoubleChime();
          clearInterval(state.interval);
          state.interval = null;
          state.isRunning = false;
          if (alertBanner) {
            alertBanner.innerHTML = `
              <div style="background: #000000; color: #ffffff; padding: 12px 18px; border-radius: 4px; font-weight: 800; font-size: 0.95rem; display: flex; align-items: center; gap: 10px; border: 2px solid #ef4444;">
                <span style="background: #ef4444; color: #ffffff; padding: 3px 8px; font-weight: 900; font-size: 0.78rem; text-transform: uppercase;">EXAM CONCLUDED</span>
                <span>TIME IS UP: All pens down. Examination concluded.</span>
              </div>
            `;
            alertBanner.style.display = 'block';
          }
          if (startBtn) {
            startBtn.style.display = 'inline-flex';
            startBtn.textContent = 'Restart Clock';
          }
          if (pauseBtn) pauseBtn.style.display = 'none';
        }
      }
    }, 1000);
  } else if (action === 'pause') {
    if (!state.isRunning) return;
    clearInterval(state.interval);
    state.interval = null;
    state.isRunning = false;
    if (startBtn) {
      startBtn.style.display = 'inline-flex';
      startBtn.textContent = 'Resume Clock';
    }
    if (pauseBtn) pauseBtn.style.display = 'none';
  } else if (action === 'reset') {
    if (state.interval) clearInterval(state.interval);
    state.interval = null;
    state.isRunning = false;
    state.totalSeconds = defaultMinutes * 60;
    state.initialSeconds = defaultMinutes * 60;
    updateDisplay();
    if (alertBanner) alertBanner.style.display = 'none';
    if (startBtn) {
      startBtn.style.display = 'inline-flex';
      startBtn.textContent = 'Start Clock';
    }
    if (pauseBtn) pauseBtn.style.display = 'none';
  } else if (action === 'add5') {
    state.totalSeconds += 300;
    updateDisplay();
  } else if (action === 'add20') {
    state.totalSeconds += 1200;
    updateDisplay();
  } else if (action === 'toggleSound') {
    state.soundEnabled = !state.soundEnabled;
    if (soundBtn) {
      soundBtn.textContent = state.soundEnabled ? '🔊 Sound: On' : '🔇 Sound: Off';
    }
  }
};

window.toggleHubTimingStrategy = function () {
  const drawer = document.getElementById('hub-timing-strategy-drawer');
  const arrow = document.getElementById('hub-strategy-arrow');
  if (!drawer) return;
  const isHidden = drawer.style.display === 'none' || drawer.style.display === '';
  drawer.style.display = isHidden ? 'block' : 'none';
  if (arrow) {
    arrow.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
  }
};

window.setHubExamClockMinutes = function (mins, label) {
  mins = parseInt(mins, 10);
  if (isNaN(mins) || mins <= 0) return;
  const state = window.hubExamTimerState;
  if (state.interval) {
    clearInterval(state.interval);
    state.interval = null;
    state.isRunning = false;
  }
  state.totalSeconds = mins * 60;
  state.initialSeconds = state.totalSeconds;

  const display = document.getElementById('hub-exam-clock-display');
  const startBtn = document.getElementById('hub-exam-clock-start');
  const pauseBtn = document.getElementById('hub-exam-clock-pause');
  if (display) {
    const m = Math.floor(state.totalSeconds / 60);
    const s = state.totalSeconds % 60;
    display.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    display.style.color = '#38bdf8';
  }
  if (startBtn) {
    startBtn.style.display = 'none';
  }
  if (pauseBtn) {
    pauseBtn.style.display = 'inline-flex';
  }
  window.toggleHubExamClock('start', mins);
};

function getHubTimingStrategyRows(unitId) {
  let rows = [];
  if (String(unitId || '').startsWith('igcse_edexcel_')) {
    const isP2A = /_usa$|_ww1$/.test(unitId);
    const isP2B = /_medicine$/.test(unitId);
    rows = isP2A
      ? [
          { tariff: '6 Marks (0 SPaG)', type: 'Paper 2A (a): Describe two features (AO1)', totalTime: '8 mins', planSplit: '<strong>1 min</strong> recall 2 distinct features', writeSplit: '<strong>7 mins</strong> 2 clear features with specific detail', actionMins: 8, actionLabel: '6-Mark Features (8m)' },
          { tariff: '8 Marks (0 SPaG)', type: 'Paper 2A (b): Cross-reference support (AO3)', totalTime: '12 mins', planSplit: '<strong>2 mins</strong> mark agreement & difference', writeSplit: '<strong>10 mins</strong> compare sources + extent judgement', actionMins: 12, actionLabel: '8-Mark Cross-Ref (12m)' },
          { tariff: '16 Marks (0 SPaG)', type: 'Paper 2A (c): Evaluate interpretation (AO3+AO4)', totalTime: '25 mins', planSplit: '<strong>4 mins</strong> group sources + own knowledge', writeSplit: '<strong>21 mins</strong> integrate sources, context & verdict', actionMins: 25, actionLabel: '16-Mark Interp (25m)' },
        ]
      : isP2B
        ? [
            { tariff: '6 Marks (0 SPaG)', type: 'Paper 2B (a): Two similarities/differences (AO1+AO2)', totalTime: '8 mins', planSplit: '<strong>1 min</strong> pick 2 comparisons across both periods', writeSplit: '<strong>7 mins</strong> factual detail from both named periods', actionMins: 8, actionLabel: '6-Mark Compare (8m)' },
            { tariff: '8 Marks (0 SPaG)', type: 'Paper 2B (b): Explain two causes (AO1+AO2)', totalTime: '11 mins', planSplit: '<strong>2 mins</strong> pick 2 distinct causes', writeSplit: '<strong>9 mins</strong> 2 developed causal paragraphs', actionMins: 11, actionLabel: '8-Mark Causes (11m)' },
            { tariff: '16 Marks (0 SPaG)', type: 'Paper 2B (c): How far do you agree? (AO1+AO2)', totalTime: '24 mins', planSplit: '<strong>4 mins</strong> plan 3 aspects + criteria', writeSplit: '<strong>20 mins</strong> 3 aspects + reasoned judgement', actionMins: 24, actionLabel: '16-Mark Essay (24m)' },
          ]
        : [
            { tariff: '6 Marks (0 SPaG)', type: 'Paper 1 (a): Extract impression (AO4/AO3)', totalTime: '8 mins', planSplit: '<strong>2 mins</strong> underline tone, language & selection', writeSplit: '<strong>6 mins</strong> short quotes analysing impression only', actionMins: 8, actionLabel: '6-Mark Impression (8m)' },
            { tariff: '8 Marks (0 SPaG)', type: 'Paper 1 (b): Explain two effects (AO1+AO2)', totalTime: '11 mins', planSplit: '<strong>2 mins</strong> choose 2 distinct effects', writeSplit: '<strong>9 mins</strong> 2 developed causal paragraphs', actionMins: 11, actionLabel: '8-Mark Effects (11m)' },
            { tariff: '16 Marks (0 SPaG)', type: 'Paper 1 (c): How far do you agree? (AO1+AO2)', totalTime: '24 mins', planSplit: '<strong>4 mins</strong> plan 3 aspects + criteria', writeSplit: '<strong>20 mins</strong> 2 stimulus + 1 own aspect + verdict', actionMins: 24, actionLabel: '16-Mark Essay (24m)' },
          ];
  } else if (String(unitId || '').startsWith('cie_')) {
    const isCore = unitId === 'cie_20c_core';
    rows = [
      {
        tariff: '4 Marks (0 SPaG)',
        type: 'Paper 1 (a): Describe / What were…? (AO1)',
        totalTime: '5 mins',
        planSplit: '<strong>1 min</strong> recall 4 accurate facts or 2 developed points',
        writeSplit: '<strong>4 mins</strong> concise factual sentences directly answering the prompt',
        actionMins: 5,
        actionLabel: '4-Mark Describe (5m)',
      },
      {
        tariff: '6 Marks (0 SPaG)',
        type: 'Paper 1 (b): Why did…? (AO1 + AO2)',
        totalTime: '10 mins',
        planSplit: '<strong>2 mins</strong> pick 2 distinct causal reasons',
        writeSplit: '<strong>8 mins</strong> 2 explained paragraphs with explicit causal links',
        actionMins: 10,
        actionLabel: '6-Mark Explain (10m)',
      },
      {
        tariff: '10 Marks (0 SPaG)',
        type: 'Paper 1 (c): How far do you agree…? (AO1 + AO2)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> plan both sides + judgement',
        writeSplit: '<strong>12 mins</strong> balanced FOR + AGAINST paragraphs + substantiated verdict',
        actionMins: 14,
        actionLabel: '10-Mark Agree (14m)',
      },
      ...(isCore
        ? [
            {
              tariff: '7–9 Marks (0 SPaG)',
              type: 'Paper 2 Q1–Q5: Document Analysis & Hypothesis (AO3)',
              totalTime: '15–22 mins',
              planSplit: '<strong>3 mins</strong> read provenance, purpose & cross-references',
              writeSplit: '<strong>12–19 mins</strong> quote details + evaluate context (test ALL sources on Q5)',
              actionMins: 18,
              actionLabel: 'Paper 2 Source Q (18m)',
            },
          ]
        : [
            {
              tariff: '15 Marks (0 SPaG)',
              type: 'Paper 4 (a): Write an account of… (AO1)',
              totalTime: '20 mins',
              planSplit: '<strong>3 mins</strong> sequence 3 analytical phases chronologically',
              writeSplit: '<strong>17 mins</strong> focused analytical narrative with precise dates & facts',
              actionMins: 20,
              actionLabel: 'Paper 4 (a) Account (20m)',
            },
            {
              tariff: '25 Marks (0 SPaG)',
              type: 'Paper 4 (b): Discuss the extent / impact… (AO2)',
              totalTime: '35 mins',
              planSplit: '<strong>5 mins</strong> balance named factor vs wider facets + verdict',
              writeSplit: '<strong>30 mins</strong> 4+ analytical paragraphs with sustained judgement',
              actionMins: 35,
              actionLabel: 'Paper 4 (b) Discuss (35m)',
            },
          ]),
    ];
  } else if (unitId === 'cme_new' || unitId === 'spain_new_world' || unitId === 'british_america' || unitId === 'american_west' || unitId === 'gcse_cold_war' || unitId === 'cold_war') {
    rows = [
      {
        tariff: '4 Marks (×2)',
        type: 'Explain one consequence of... (Q1a & Q1b)',
        totalTime: '6 mins each (12m total)',
        planSplit: '<strong>1 min</strong> identify 1 direct consequence + context',
        writeSplit:
          '<strong>5 mins</strong> single sustained analytical paragraph with precise factual detail',
        actionMins: 6,
        actionLabel: '4-Mark Consequence (6m)',
      },
      {
        tariff: '8 Marks',
        type: 'Write a narrative account analysing... (Q2)',
        totalTime: '15 mins',
        planSplit:
          '<strong>2 mins</strong> outline 3-phase chronological flow (start &rarr; dev &rarr; outcome)',
        writeSplit:
          '<strong>13 mins</strong> 3 linked analytical paragraphs showing causation and change',
        actionMins: 15,
        actionLabel: '8-Mark Narrative (15m)',
      },
      {
        tariff: '8 Marks',
        type: 'Explain the importance of [Choice 1] for... (Q3 Option 1)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> define criteria + 2 distinct impacts/consequences',
        writeSplit:
          '<strong>12 mins</strong> 2 structured PEEL paragraphs, each closing with a mini-judgement linking X to Y',
        actionMins: 14,
        actionLabel: '8-Mark Importance Choice 1 (14m)',
      },
      {
        tariff: '8 Marks',
        type: 'Explain the importance of [Choice 2] for... (Q3 Option 2)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> define criteria + 2 distinct impacts/consequences',
        writeSplit:
          '<strong>12 mins</strong> 2 structured PEEL paragraphs, each closing with a mini-judgement linking X to Y',
        actionMins: 14,
        actionLabel: '8-Mark Importance Choice 2 (14m)',
      },
    ];
  } else if (unitId === 'anglo_saxon_norman' || unitId === 'richard_and_john' || unitId === 'henry_viii_ministers') {
    const bDates = unitId === 'richard_and_john' ? '1189–1216' : unitId === 'henry_viii_ministers' ? '1509–40' : '1060–88';
    rows = [
      {
        tariff: '4 Marks (2 × 2m)',
        type: 'Describe two features of... (Q4a)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> identify 2 distinct features + supporting details',
        writeSplit:
          `<strong>5 mins</strong> 2 crisp features with specific ${bDates} factual support`,
        actionMins: 6,
        actionLabel: '4-Mark Two Features (6m)',
      },
      {
        tariff: '12 Marks',
        type: 'Explain why... (Causation / Analytical Account - Q4b)',
        totalTime: '19 mins',
        planSplit: '<strong>3 mins</strong> select 3 distinct causes (2 stimulus + 1 own point)',
        writeSplit: '<strong>16 mins</strong> 3 PEEL paragraphs (no 4th conclusion — end every paragraph with a mini-judgement back to the exact question)',
        actionMins: 19,
        actionLabel: '12-Mark Causation (19m)',
      },
      {
        tariff: '16 Marks (0 SPaG)',
        type: 'Statement Evaluation Essay ("How far do you agree?" - Q4c(i) or Q4c(ii))',
        totalTime: '30 mins',
        planSplit: '<strong>5 mins</strong> define criteria + balance arguments + reach judgement',
        writeSplit:
          '<strong>25 mins</strong> Intro + Agree + Counter + Own Factor (mini-judgement per paragraph) + Justified Judgement',
        actionMins: 30,
        actionLabel: '16-Mark Essay (30m)',
      },
    ];
  } else if (unitId === 'eee') {
    rows = [
      {
        tariff: '2 Marks (×2)',
        type: 'Describe one feature of... (Q1a & Q1b)',
        totalTime: '3 mins each (6m total)',
        planSplit: '<strong>30s</strong> target feature recall',
        writeSplit:
          '<strong>2.5m</strong> 2 precise sentences (feature identification + supporting detail)',
        actionMins: 3,
        actionLabel: '2-Mark Feature (3m)',
      },
      {
        tariff: '12 Marks',
        type: 'Explain why... (Causation / Analytical Account - Q2)',
        totalTime: '19 mins',
        planSplit: '<strong>3 mins</strong> select 3 distinct causes (2 stimulus + 1 own point)',
        writeSplit: '<strong>16 mins</strong> 3 PEEL paragraphs (no 4th conclusion — end every paragraph with a mini-judgement back to the exact question)',
        actionMins: 19,
        actionLabel: '12-Mark Causation (19m)',
      },
      {
        tariff: '16 Marks',
        type: 'Statement Evaluation Essay ("How far do you agree?" - Q3 or Q4)',
        totalTime: '30 mins',
        planSplit: '<strong>5 mins</strong> define criteria + balance arguments + reach judgement',
        writeSplit:
          '<strong>25 mins</strong> Intro + Agree + Counter + Own Factor (mini-judgement per paragraph) + Justified Judgement',
        actionMins: 30,
        actionLabel: '16-Mark Essay (30m)',
      },
    ];
  } else if (unitId === 'migrants_britain') {
    rows = [
      {
        tariff: '4 Marks (2 × 2m)',
        type: 'Describe two features of... (Sec A: Notting Hill - Q1)',
        totalTime: '5 mins total',
        planSplit: '<strong>30s</strong> recall 2 distinct Notting Hill features',
        writeSplit:
          '<strong>4.5 mins</strong> 2 × 2-sentence features (feature + specific W11 housing, culture, policing, or activism detail)',
        actionMins: 5,
        actionLabel: '4-Mark Two Features (5m)',
      },
      {
        tariff: '8 Marks',
        type: 'How useful are Sources A and B for an enquiry into... (Sec A: Q2a)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> annotate provenance (NOP) + Notting Hill context',
        writeSplit:
          '<strong>12 mins</strong> 2 balanced paragraphs evaluating utility on content, NOP, and own knowledge',
        actionMins: 14,
        actionLabel: '8-Mark Utility (14m)',
      },
      {
        tariff: '4 Marks',
        type: 'How could you follow up Source A/B... (Sec A: Q2b Table)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> pick specific detail from Source A/B to investigate',
        writeSplit:
          '<strong>5 mins</strong> 4-step table: detail, question, contemporary Notting Hill / national record, how it helps',
        actionMins: 6,
        actionLabel: '4-Mark Follow-up (6m)',
      },
      {
        tariff: '4 Marks',
        type: 'Explain one similarity or difference between two eras (Sec B: Q3)',
        totalTime: '6 mins',
        planSplit:
          '<strong>1 min</strong> identify precise historical criteria across both periods',
        writeSplit:
          '<strong>5 mins</strong> single sustained comparative paragraph with cross-era evidence',
        actionMins: 6,
        actionLabel: '4-Mark Comparison (6m)',
      },
      {
        tariff: '12 Marks',
        type: 'Explain why... (Causation / Analytical Account - Sec B: Q4)',
        totalTime: '18 mins',
        planSplit: '<strong>3 mins</strong> select 3 distinct factors (2 stimulus + 1 own point)',
        writeSplit: '<strong>15 mins</strong> 3 PEEL paragraphs (no 4th conclusion — end every paragraph with a mini-judgement back to the exact question)',
        actionMins: 18,
        actionLabel: '12-Mark Causation (18m)',
      },
      {
        tariff: '16 Marks + 4 SPaG',
        type: 'Statement Evaluation Essay ("How far do you agree?" - Sec B: Q5 or Q6)',
        totalTime: '31 mins',
        planSplit: '<strong>5 mins</strong> define criteria + balance factors + reach judgement',
        writeSplit:
          '<strong>26 mins</strong> Intro + Agree + Counter + 3rd Factor (mini-judgement per body paragraph) + Sustained Judgement (SPaG)',
        actionMins: 31,
        actionLabel: '16+4 SPaG Essay (31m)',
      },
    ];
  } else if (unitId === 'warfare_british_society') {
    rows = [
      {
        tariff: '4 Marks (2 × 2m)',
        type: 'Describe two features of... (Sec A: London & WWII - Q1)',
        totalTime: '5 mins total',
        planSplit: '<strong>30s</strong> recall 2 distinct London 1939–45 features',
        writeSplit:
          '<strong>4.5 mins</strong> 2 × 2-sentence features (feature + specific London shelter, bomb, morale, or evacuation detail)',
        actionMins: 5,
        actionLabel: '4-Mark Two Features (5m)',
      },
      {
        tariff: '8 Marks',
        type: 'How useful are Sources A and B for an enquiry into... (Sec A: Q2a)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> annotate provenance (NOP) + London 1939–45 context',
        writeSplit:
          '<strong>12 mins</strong> 2 balanced paragraphs evaluating utility on content, NOP, and own knowledge',
        actionMins: 14,
        actionLabel: '8-Mark Utility (14m)',
      },
      {
        tariff: '4 Marks',
        type: 'How could you follow up Source A/B... (Sec A: Q2b Table)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> pick specific detail from Source A/B to investigate',
        writeSplit:
          '<strong>5 mins</strong> 4-step table: detail, question, contemporary London / national wartime record, how it helps',
        actionMins: 6,
        actionLabel: '4-Mark Follow-up (6m)',
      },
      {
        tariff: '4 Marks',
        type: 'Explain one similarity or difference between two eras (Sec B: Q3)',
        totalTime: '6 mins',
        planSplit:
          '<strong>1 min</strong> identify precise historical criteria across both periods',
        writeSplit:
          '<strong>5 mins</strong> single sustained comparative paragraph with cross-era evidence',
        actionMins: 6,
        actionLabel: '4-Mark Comparison (6m)',
      },
      {
        tariff: '12 Marks',
        type: 'Explain why... (Causation / Analytical Account - Sec B: Q4)',
        totalTime: '18 mins',
        planSplit: '<strong>3 mins</strong> select 3 distinct factors (2 stimulus + 1 own point)',
        writeSplit: '<strong>15 mins</strong> 3 PEEL paragraphs (no 4th conclusion — end every paragraph with a mini-judgement back to the exact question)',
        actionMins: 18,
        actionLabel: '12-Mark Causation (18m)',
      },
      {
        tariff: '16 Marks + 4 SPaG',
        type: 'Statement Evaluation Essay ("How far do you agree?" - Sec B: Q5 or Q6)',
        totalTime: '31 mins',
        planSplit: '<strong>5 mins</strong> define criteria + balance factors + reach judgement',
        writeSplit:
          '<strong>26 mins</strong> Intro + Agree + Counter + 3rd Factor (mini-judgement per body paragraph) + Sustained Judgement (SPaG)',
        actionMins: 31,
        actionLabel: '16+4 SPaG Essay (31m)',
      },
    ];
  } else if (unitId === 'crime_punishment') {
    rows = [
      {
        tariff: '4 Marks (2 × 2m)',
        type: 'Describe two features of... (Sec A: Whitechapel - Q1)',
        totalTime: '5 mins total',
        planSplit: '<strong>30s</strong> recall 2 distinct Whitechapel features',
        writeSplit:
          '<strong>4.5 mins</strong> 2 × 2-sentence features (feature + specific street/policing detail)',
        actionMins: 5,
        actionLabel: '4-Mark Two Features (5m)',
      },
      {
        tariff: '8 Marks',
        type: 'How useful are Sources A and B for an enquiry into... (Sec A: Q2a)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> annotate provenance (NOP) + Whitechapel context',
        writeSplit:
          '<strong>12 mins</strong> 2 balanced paragraphs evaluating utility on content, NOP, and own knowledge',
        actionMins: 14,
        actionLabel: '8-Mark Utility (14m)',
      },
      {
        tariff: '4 Marks',
        type: 'How could you follow up Source A/B... (Sec A: Q2b Table)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> pick specific detail from Source A/B to investigate',
        writeSplit:
          '<strong>5 mins</strong> 4-step table: detail, question, contemporary Whitechapel record, how it helps',
        actionMins: 6,
        actionLabel: '4-Mark Follow-up (6m)',
      },
      {
        tariff: '4 Marks',
        type: 'Explain one similarity or difference between two eras (Sec B: Q3)',
        totalTime: '6 mins',
        planSplit:
          '<strong>1 min</strong> identify precise historical criteria across both periods',
        writeSplit:
          '<strong>5 mins</strong> single sustained comparative paragraph with cross-era evidence',
        actionMins: 6,
        actionLabel: '4-Mark Comparison (6m)',
      },
      {
        tariff: '12 Marks',
        type: 'Explain why... (Causation / Analytical Account - Sec B: Q4)',
        totalTime: '18 mins',
        planSplit: '<strong>3 mins</strong> select 3 distinct factors (2 stimulus + 1 own point)',
        writeSplit:
          '<strong>15 mins</strong> 3 PEEL paragraphs (no 4th conclusion — end every paragraph with a mini-judgement back to the exact question)',
        actionMins: 18,
        actionLabel: '12-Mark Causation (18m)',
      },
      {
        tariff: '16+4 Marks',
        type: 'Statement Evaluation Essay ("How far do you agree?" - Sec B: Q5 or Q6)',
        totalTime: '31 mins',
        planSplit: '<strong>5 mins</strong> define criteria + balance both sides + plan judgement',
        writeSplit:
          '<strong>26 mins</strong> Intro + Agree + Counter + 3rd Factor (mini-judgement per body paragraph) + Justified Judgement + SPaG check',
        actionMins: 31,
        actionLabel: '16+4 Mark Essay (31m)',
      },
    ];
  } else if (unitId === 'edexcel_medicine') {
    rows = [
      {
        tariff: '2 Marks (×2)',
        type: 'Describe one feature of... (Sec A: Western Front - Q1a & Q1b)',
        totalTime: '2.5 mins each (5m total)',
        planSplit: '<strong>30s</strong> target feature recall',
        writeSplit:
          '<strong>2 mins</strong> 2 precise sentences (feature + clinical/contextual detail)',
        actionMins: 5,
        actionLabel: '4-Mark Feature (5m)',
      },
      {
        tariff: '8 Marks',
        type: 'How useful are Sources A and B for an enquiry into... (Sec A: Q2a)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> annotate provenance (NOP) + own knowledge context',
        writeSplit:
          '<strong>12 mins</strong> 2 balanced paragraphs evaluating utility on content and NOP',
        actionMins: 14,
        actionLabel: '8-Mark Utility (14m)',
      },
      {
        tariff: '4 Marks',
        type: 'How could you follow up Source B... (Sec A: Q2b Table)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> select specific detail from Source B to investigate',
        writeSplit:
          '<strong>5 mins</strong> complete 4-part enquiry table: detail, question, source, purpose',
        actionMins: 6,
        actionLabel: '4-Mark Follow-up (6m)',
      },
      {
        tariff: '4 Marks',
        type: 'Explain one similarity or difference between two eras (Sec B: Q3)',
        totalTime: '6 mins',
        planSplit:
          '<strong>1 min</strong> identify precise historical criteria across both periods',
        writeSplit:
          '<strong>5 mins</strong> single sustained comparative paragraph with cross-era evidence',
        actionMins: 6,
        actionLabel: '4-Mark Comparison (6m)',
      },
      {
        tariff: '12 Marks',
        type: 'Explain why... (Causation / Analytical Account - Sec B: Q4)',
        totalTime: '18 mins',
        planSplit: '<strong>3 mins</strong> select 3 distinct factors (2 stimulus + 1 own point)',
        writeSplit:
          '<strong>15 mins</strong> 3 PEEL paragraphs (no 4th conclusion — end every paragraph with a mini-judgement back to the exact question)',
        actionMins: 18,
        actionLabel: '12-Mark Causation (18m)',
      },
      {
        tariff: '16+4 Marks',
        type: 'Statement Evaluation Essay ("How far do you agree?" - Sec B: Q5 or Q6)',
        totalTime: '31 mins',
        planSplit: '<strong>5 mins</strong> define criteria + balance both sides + plan judgement',
        writeSplit:
          '<strong>26 mins</strong> Intro + Agree + Counter + 3rd Factor (mini-judgement per body paragraph) + Justified Judgement + SPaG check',
        actionMins: 31,
        actionLabel: '16+4 Mark Essay (31m)',
      },
    ];
  } else if (unitId === 'ocr_persian_empire' || unitId === 'ocr_foundations_of_rome') {
    const isRome = unitId === 'ocr_foundations_of_rome';
    rows = [
      {
        tariff: '4 Marks',
        type: 'Q1(a)–(c) Recall / Identify Factual Knowledge (Period Study Sec A)',
        totalTime: '4 mins',
        planSplit: '<strong>30s</strong> check exact ancient names, peoples &amp; dates BC',
        writeSplit: '<strong>3.5 mins</strong> crisp factual answers (1m per point)',
        actionMins: 4,
        actionLabel: '4-Mark Recall (4m)',
      },
      {
        tariff: '6 Marks',
        type: 'Q2 Outline the main events / features of... (Period Study Sec A)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> sequence 3 chronological beats',
        writeSplit: '<strong>5 mins</strong> continuous analytical narrative with precise dates',
        actionMins: 6,
        actionLabel: '6-Mark Outline (6m)',
      },
      {
        tariff: '10 Marks',
        type: 'Q3 Using Passage A and your own knowledge, explain how far... (AO1 + AO3 Limb 1)',
        totalTime: '12 mins',
        planSplit: '<strong>2 mins</strong> pick Passage A details + counter-examples',
        writeSplit: '<strong>10 mins</strong> balanced paragraphs with direct quotes &amp; own knowledge (0 provenance marks)',
        actionMins: 12,
        actionLabel: '10-Mark Passage (12m)',
      },
      {
        tariff: '15 Marks',
        type: 'Q4 Using Passage A and your own knowledge, explain how / how far... (AO1/AO2/AO3)',
        totalTime: '18 mins',
        planSplit: '<strong>3 mins</strong> plan change/continuity &amp; Passage A links',
        writeSplit: '<strong>15 mins</strong> 3 developed paragraphs weaving quotes &amp; Period Study knowledge (0 provenance marks)',
        actionMins: 18,
        actionLabel: '15-Mark Passage (18m)',
      },
      {
        tariff: '20+5 SPaG',
        type: `Q5* Period Study Essay${isRome ? ' (must refer to >= 2 eras)' : ''} (Sec A)`,
        totalTime: '25 mins',
        planSplit: `<strong>5 mins</strong> balance 3 themes${isRome ? ' across at least two Roman eras' : ''}`,
        writeSplit: '<strong>20 mins</strong> Intro + 3 thematic paragraphs + sustained judgement + SPaG check',
        actionMins: 25,
        actionLabel: '20+5 SPaG Essay (25m)',
      },
    ];
  } else if (unitId === 'ocr_alexander' || unitId === 'ocr_cleopatra') {
    const isAlex = unitId === 'ocr_alexander';
    const q0 = isAlex ? '16' : '11';
    const q1 = isAlex ? '17' : '12';
    const q2 = isAlex ? '18' : '13';
    const q3 = isAlex ? '19' : '14';
    const q4 = isAlex ? '20*' : '15*';
    rows = [
      {
        tariff: '5 Marks',
        type: `Q${q0}(a)–(c) Discrete Factual Recall (Depth Study)`,
        totalTime: '5 mins',
        planSplit: '<strong>30s</strong> verify ancient names, places &amp; key events',
        writeSplit: '<strong>4.5 mins</strong> accurate, direct answers (1m per point)',
        actionMins: 5,
        actionLabel: '5-Mark Recall (5m)',
      },
      {
        tariff: '5 Marks',
        type: `Q${q1} What can we learn from Source A about...? (AO3 Limb 1 Inference)`,
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> select 2–3 key details in Source A',
        writeSplit: '<strong>5 mins</strong> supported inferences with brief quotes (0 provenance evaluation)',
        actionMins: 6,
        actionLabel: '5-Mark Learn (6m)',
      },
      {
        tariff: '5 Marks',
        type: `Q${q2} Evaluate how accurate Source B is... (AO3 Limb 2 Provenance)`,
        totalTime: '7 mins',
        planSplit: '<strong>1 min</strong> check author, date, genre &amp; cross-references',
        writeSplit: '<strong>6 mins</strong> accurate strengths + context/purpose limits using ancient sources',
        actionMins: 7,
        actionLabel: '5-Mark Accuracy (7m)',
      },
      {
        tariff: '10 Marks',
        type: `Q${q3} Explain why / How important... (AO1 + AO2 Explanation, 0 AO3)`,
        totalTime: '10 mins',
        planSplit: '<strong>2 mins</strong> organise 3 causal/analytical points',
        writeSplit: '<strong>8 mins</strong> focused historical explanation with second-order links',
        actionMins: 10,
        actionLabel: '10-Mark Explain (10m)',
      },
      {
        tariff: '20 Marks',
        type: `Q${q4} Depth Essay using Source C &amp; prescribed sources (10m AO3, 0 SPaG)`,
        totalTime: '17 mins',
        planSplit: '<strong>3 mins</strong> map Source C + 3–4 prescribed texts/coins',
        writeSplit: '<strong>14 mins</strong> evaluate nature/origin/purpose of ancient sources throughout + sustained judgement',
        actionMins: 17,
        actionLabel: '20-Mark Essay (17m)',
      },
    ];
  } else {
    // Paper 3 Modern Depth Study: USA 1954-75 & Weimar and Nazi Germany (90 Mins Total - Summer 2025+ Spec)
    rows = [
      {
        tariff: '4 Marks',
        type: 'Give two things you can infer from Source A... (Sec A: Q1)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> identify quotes and details in Source A',
        writeSplit: '<strong>5 mins</strong> 2 separate inference + evidence pairs (2× 2 marks)',
        actionMins: 6,
        actionLabel: '4-Mark Inference (6m)',
      },
      {
        tariff: '12 Marks',
        type: 'Explain why... (Causation / Analytical Account - Sec A: Q2)',
        totalTime: '24 mins',
        planSplit: '<strong>4 mins</strong> select 3 distinct causes (2 stimulus + 1 own point)',
        writeSplit: '<strong>20 mins</strong> 3 PEEL paragraphs (no 4th conclusion — end every paragraph with a mini-judgement back to the exact question)',
        actionMins: 24,
        actionLabel: '12-Mark Causation (24m)',
      },
      {
        tariff: '8 Marks',
        type: 'How useful are Sources B and C for an enquiry into... (Sec B: Q3a)',
        totalTime: '14 mins',
        planSplit: '<strong>2 mins</strong> annotate provenance (NOP) + own knowledge context',
        writeSplit:
          '<strong>12 mins</strong> 2 balanced paragraphs evaluating utility on content and NOP',
        actionMins: 14,
        actionLabel: '8-Mark Utility (14m)',
      },
      {
        tariff: '4 Marks',
        type: 'What is the main difference between Interpretations 1 and 2? (Sec B: Q3b)',
        totalTime: '6 mins',
        planSplit:
          '<strong>1 min</strong> compare historical perspectives in Interpretations 1 & 2',
        writeSplit:
          '<strong>5 mins</strong> identify primary divergence supported by direct quotations',
        actionMins: 6,
        actionLabel: '4-Mark Difference (6m)',
      },
      {
        tariff: '4 Marks',
        type: 'Suggest one reason why Interpretations 1 and 2 give different views (Sec B: Q3c)',
        totalTime: '6 mins',
        planSplit: '<strong>1 min</strong> match with Sources B/C or author focus/emphasis',
        writeSplit:
          '<strong>5 mins</strong> explain reason for divergence (different sources/motives)',
        actionMins: 6,
        actionLabel: '4-Mark Reason (6m)',
      },
      {
        tariff: '16+4 Marks',
        type: 'How far do you agree with Interpretation 2... (Sec B: Q3d)',
        totalTime: '34 mins',
        planSplit:
          '<strong>6 mins</strong> define criteria + balance views against Interpretation 1',
        writeSplit:
          '<strong>28 mins</strong> Intro + evaluate Int 2 + evaluate Int 1/context (mini-judgement per body paragraph) + Judgement + SPaG',
        actionMins: 34,
        actionLabel: '16+4 Mark Essay (34m)',
      },
    ];
  }

  return rows
    .map((row, idx) => {
      const isLast = idx === rows.length - 1;
      const borderStyle = isLast ? '' : 'border-bottom: 1px solid #1f2937;';
      return `<tr style="${borderStyle}">
        <td style="padding: 8px 12px; font-weight: 800; color: #38bdf8;">${formatExamCopyForViewer(row.tariff)}</td>
        <td style="padding: 8px 12px; color: #e5e7eb;">${formatExamCopyForViewer(row.type)}</td>
        <td style="padding: 8px 12px; font-weight: 700; color: #facc15;">${row.totalTime}</td>
        <td style="padding: 8px 12px; color: #9ca3af;">${formatExamCopyForViewer(row.planSplit)}</td>
        <td style="padding: 8px 12px; color: #d1d5db;">${formatExamCopyForViewer(row.writeSplit)}</td>
        <td style="padding: 8px 12px; text-align: right;">
          <button type="button" onclick="window.setHubExamClockMinutes(${row.actionMins}, '${row.actionLabel}')" style="background: #111827; color: #38bdf8; border: 1px solid #0284c7; padding: 4px 8px; border-radius: 3px; font-weight: 700; font-size: 0.72rem; cursor: pointer;">⏱ Time (${row.actionMins}m)</button>
        </td>
      </tr>`;
    })
    .join('\n');
}

const PEARSON_PORTAL_UNITS = {
  migrants_britain: {
    paperCode: '1HI0/13',
    paperName: 'Paper 1: Migrants in Britain, c800–present & Notting Hill, c1948–c1970',
    searchHint: 'Select Paper 1 Option 13 (1HI0/13) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  warfare_british_society: {
    paperCode: '1HI0/12',
    paperName: 'Paper 1: Warfare and British society, c1250–present & London and WWII, 1939–45',
    searchHint: 'Select Paper 1 Option 12 (1HI0/12) for Question Papers, Sources Booklets, Mark Schemes, and Examiner Reports.',
  },
  crime_punishment: {
    paperCode: '1HI0/10',
    paperName: 'Paper 1: Crime and punishment in Britain, c1000–present & Whitechapel, c1870–c1900',
    searchHint: 'Select Paper 1 Option 10 (1HI0/10) for Question Papers, Sources Booklets, Mark Schemes, and Examiner Reports.',
  },
  edexcel_medicine: {
    paperCode: '1HI0/11',
    paperName: 'Paper 1: Medicine in Britain, c1250–present & Western Front, 1914–18',
    searchHint: 'Select Paper 1 Option 11 (1HI0/11) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  eee: {
    paperCode: '1HI0/B4',
    paperName: 'Paper 2 (Booklet B): Early Elizabethan England, 1558–88',
    searchHint: 'Select Paper 2 Booklet B4 (1HI0/B4) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  cme_new: {
    paperCode: '1HI0/P5',
    paperName: 'Paper 2 (Booklet P): Conflict in the Middle East, 1945–95',
    searchHint: 'Select Paper 2 Booklet P5 (1HI0/P5) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  anglo_saxon_norman: {
    paperCode: '1HI0/B1',
    paperName: 'Paper 2 (Booklet B): Anglo-Saxon and Norman England, c1060–88',
    searchHint: 'Select Paper 2 Booklet B1 (1HI0/B1) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  richard_and_john: {
    paperCode: '1HI0/B2',
    paperName: 'Paper 2 (Booklet B): The reigns of King Richard I and King John, 1189–1216',
    searchHint: 'Select Paper 2 Booklet B2 (1HI0/B2) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  henry_viii_ministers: {
    paperCode: '1HI0/B3',
    paperName: 'Paper 2 (Booklet B): Henry VIII and his Ministers, 1509–40',
    searchHint: 'Select Paper 2 Booklet B3 (1HI0/B3) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  spain_new_world: {
    paperCode: '1HI0/P1',
    paperName: 'Paper 2 (Booklet P): Spain and the ‘New World’, c1490–c1555',
    searchHint: 'Select Paper 2 Booklet P1 (1HI0/P1) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  british_america: {
    paperCode: '1HI0/P2',
    paperName: 'Paper 2 (Booklet P): British America, 1713–83: empire and revolution',
    searchHint: 'Select Paper 2 Booklet P2 (1HI0/P2) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  american_west: {
    paperCode: '1HI0/P3',
    paperName: 'Paper 2 (Booklet P): The American West, c1835–c1895',
    searchHint: 'Select Paper 2 Booklet P3 (1HI0/P3) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  gcse_cold_war: {
    paperCode: '1HI0/P4',
    paperName: 'Paper 2 (Booklet P): Superpower Relations and the Cold War, 1941–91',
    searchHint: 'Select Paper 2 Booklet P4 (1HI0/P4) for Question Papers, Mark Schemes, and Examiner Reports.',
  },
  weimar_nazi_germany: {
    paperCode: '1HI0/31',
    paperName: 'Paper 3: Weimar and Nazi Germany, 1918–39',
    searchHint: 'Select Paper 3 Option 31 (1HI0/31) for Question Papers, Sources Booklets, Mark Schemes, and Examiner Reports.',
  },
  russia_soviet_union: {
    paperCode: '1HI0/30',
    paperName: 'Paper 3: Russia and the Soviet Union, 1917–41',
    searchHint: 'Select Paper 3 Option 30 (1HI0/30) for Question Papers, Sources Booklets, Mark Schemes, and Examiner Reports.',
  },
  maos_china: {
    paperCode: '1HI0/32',
    paperName: 'Paper 3: Mao’s China, 1945–76',
    searchHint: 'Select Paper 3 Option 32 (1HI0/32) for Question Papers, Sources Booklets, Mark Schemes, and Examiner Reports.',
  },
  usa: {
    paperCode: '1HI0/33',
    paperName: 'Paper 3: The USA, 1954–75: Conflict at Home and Abroad',
    searchHint: 'Select Paper 3 Option 33 (1HI0/33) for Question Papers, Sources Booklets, Mark Schemes, and Examiner Reports.',
  },
};

const AQA_PORTAL_UNITS = {
  aqa_germany: {
    paperCode: '8145/1A/B',
    paperName: 'Paper 1 Section A (AB): Germany, 1890–1945: Democracy and dictatorship',
    searchHint: 'Select GCSE History (8145) → Paper 1 Section A (AB: Germany, 1890–1945) for Question Papers, Interpretations Booklets, and Mark Schemes.',
  },
  aqa_america_opportunity: {
    paperCode: '8145/1A/D',
    paperName: 'Paper 1 Section A (AD): America, 1920–1973: Opportunity and inequality',
    searchHint: 'Select GCSE History (8145) → Paper 1 Section A (AD: America, 1920–1973) for Question Papers, Interpretations Booklets, and Mark Schemes.',
  },
  aqa_conflict_ww1: {
    paperCode: '8145/1B/A',
    paperName: 'Paper 1 Section B (BA): Conflict and tension: The First World War, 1894–1918',
    searchHint: 'Select GCSE History (8145) → Paper 1 Section B (BA: First World War, 1894–1918) for Question Papers, Sources Booklets, and Mark Schemes.',
  },
  aqa_conflict_interwar: {
    paperCode: '8145/1B/B',
    paperName: 'Paper 1 Section B (BB): Conflict and tension: The inter-war years, 1918–1939',
    searchHint: 'Select GCSE History (8145) → Paper 1 Section B (BB: Inter-war years, 1918–1939) for Question Papers, Sources Booklets, and Mark Schemes.',
  },
  aqa_cold_war: {
    paperCode: '8145/1B/C',
    paperName: 'Paper 1 Section B (BC): Conflict and tension between East and West, 1945–1972',
    searchHint: 'Select GCSE History (8145) → Paper 1 Section B (BC: East and West, 1945–1972) for Question Papers, Sources Booklets, and Mark Schemes.',
  },
  aqa_conflict_asia: {
    paperCode: '8145/1B/D',
    paperName: 'Paper 1 Section B (BD): Conflict and tension in Asia, 1950–1975',
    searchHint: 'Select GCSE History (8145) → Paper 1 Section B (BD: Conflict and tension in Asia, 1950–1975) for Question Papers, Sources Booklets, and Mark Schemes.',
  },
  aqa_health_people: {
    paperCode: '8145/2A/A',
    paperName: 'Paper 2 Section A (AA): Britain: Health and the people: c1000 to the present day',
    searchHint: 'Select GCSE History (8145) → Paper 2 Section A (AA: Health and the people) for Question Papers, Sources Booklets, and Mark Schemes.',
  },
  aqa_power_people: {
    paperCode: '8145/2A/B',
    paperName: 'Paper 2 Section A (AB): Britain: Power and the people: c1170 to the present day',
    searchHint: 'Select GCSE History (8145) → Paper 2 Section A (AB: Power and the people) for Question Papers, Sources Booklets, and Mark Schemes.',
  },
  aqa_migration_empires: {
    paperCode: '8145/2A/C',
    paperName: 'Paper 2 Section A (AC): Britain: Migration, empires and the people: c790 to the present day',
    searchHint: 'Select GCSE History (8145) → Paper 2 Section A (AC: Migration, empires and the people) for Question Papers, Sources Booklets, and Mark Schemes.',
  },
  aqa_elizabethan_england: {
    paperCode: '8145/2B/C',
    paperName: 'Paper 2 Section B (BC): Elizabethan England, c1568–1603',
    searchHint: 'Select GCSE History (8145) → Paper 2 Section B (BC: Elizabethan England) for Question Papers, Interpretations Booklets, and Mark Schemes.',
  },
  aqa_norman_england: {
    paperCode: '8145/2B/A',
    paperName: 'Paper 2 Section B (BA): Norman England, c1066–c1100',
    searchHint: 'Select GCSE History (8145) → Paper 2 Section B (BA: Norman England) for Question Papers, Interpretations Booklets, and Mark Schemes.',
  },
};

const OCR_PORTAL_UNITS = {
  ocr_persian_empire: {
    paperCode: 'J198/01 Sec A',
    paperName: 'Component 01 Section A: The Persian Empire, 559–465 BC',
    searchHint: 'Select GCSE (9–1) Ancient History (J198) → Component 01 (Greece & Persia) Question Papers and Mark Schemes.',
  },
  ocr_alexander: {
    paperCode: 'J198/01 Sec D',
    paperName: 'Component 01 Section D: Alexander the Great, 356–323 BC',
    searchHint: 'Select GCSE (9–1) Ancient History (J198) → Component 01 (Greece & Persia) Question Papers and Mark Schemes.',
  },
  ocr_foundations_of_rome: {
    paperCode: 'J198/02 Sec A',
    paperName: 'Component 02 Section A: The Foundations of Rome, 753–440 BC',
    searchHint: 'Select GCSE (9–1) Ancient History (J198) → Component 02 (Rome and its Neighbours) Question Papers and Mark Schemes.',
  },
  ocr_cleopatra: {
    paperCode: 'J198/02 Sec C',
    paperName: 'Component 02 Section C: Cleopatra: Rome and Egypt, 69–30 BC',
    searchHint: 'Select GCSE (9–1) Ancient History (J198) → Component 02 (Rome and its Neighbours) Question Papers and Mark Schemes.',
  },
};

function renderOfficialPastPapers(container, unitId) {
  const ocrMeta = OCR_PORTAL_UNITS[unitId];
  if (ocrMeta) {
    const ocrResourcesUrl = 'https://www.ocr.org.uk/qualifications/gcse/ancient-history-j198-from-2017/assessment/';
    container.innerHTML = `
      <div style="background: #ffffff; border: 2px solid #000000; border-radius: 4px; padding: 26px 28px; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; border-bottom: 2px solid #000000; padding-bottom: 16px; margin-bottom: 18px;">
          <div>
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #000000;">
              External Awarding-Body Portal &bull; ${ocrMeta.paperCode}
            </div>
            <h2 style="margin: 4px 0 6px 0; font-size: 1.45rem; font-weight: 900; font-family: 'Outfit', sans-serif; color: #000000;">
              OCR Ancient History (J198) Past Papers Portal
            </h2>
            <p style="margin: 0; font-size: 0.9rem; color: #374151; max-width: 820px; line-height: 1.5;">
              Official OCR GCSE (9–1) Ancient History (J198) question papers and mark schemes are hosted directly by OCR. Independent Practice Papers above are authored by HistoryStep and are not endorsed by OCR.
            </p>
          </div>
          <div>
            <span style="display: inline-block; background: #000000; color: #ffffff; padding: 6px 14px; border-radius: 3px; font-weight: 800; font-size: 0.8rem; letter-spacing: 0.5px;">
              CODE: ${ocrMeta.paperCode}
            </span>
          </div>
        </div>
        <div style="background: #f8fafc; border: 1.5px solid #000000; border-radius: 4px; padding: 18px 20px; margin-bottom: 20px; font-size: 0.85rem; color: #1f2937;">
          <strong>${ocrMeta.paperName}:</strong> ${ocrMeta.searchHint}
        </div>
        <a href="${ocrResourcesUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 11px 18px; border-radius: 4px; font-size: 0.86rem; font-weight: 800; display: inline-flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open OCR Assessment Materials (J198)
        </a>
      </div>
    `;
    return;
  }

  const aqaMeta = AQA_PORTAL_UNITS[unitId];
  if (aqaMeta) {
    const aqaResourcesUrl = 'https://www.aqa.org.uk/subjects/history/gcse/history-8145/assessment-resources';
    container.innerHTML = `
      <div style="background: #ffffff; border: 2px solid #000000; border-radius: 4px; padding: 26px 28px; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; border-bottom: 2px solid #000000; padding-bottom: 16px; margin-bottom: 18px;">
          <div>
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #000000;">
              External Awarding-Body Portal &bull; ${aqaMeta.paperCode}
            </div>
            <h2 style="margin: 4px 0 6px 0; font-size: 1.45rem; font-weight: 900; font-family: 'Outfit', sans-serif; color: #000000;">
              AQA Assessment Resources &amp; Past Papers Portal
            </h2>
            <p style="margin: 0; font-size: 0.9rem; color: #374151; max-width: 820px; line-height: 1.5;">
              Official AQA GCSE History (8145) question papers, interpretations/sources inserts, and mark schemes are hosted directly by AQA. Independent Practice Papers above are authored by HistoryStep and are not endorsed by AQA.
            </p>
          </div>
          <div>
            <span style="display: inline-block; background: #000000; color: #ffffff; padding: 6px 14px; border-radius: 3px; font-weight: 800; font-size: 0.8rem; letter-spacing: 0.5px;">
              CODE: ${aqaMeta.paperCode}
            </span>
          </div>
        </div>
        <div style="background: #f8fafc; border: 1.5px solid #000000; border-radius: 4px; padding: 18px 20px; margin-bottom: 20px; font-size: 0.85rem; color: #1f2937;">
          <strong>${aqaMeta.paperName}:</strong> ${aqaMeta.searchHint}
        </div>
        <a href="${aqaResourcesUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 11px 18px; border-radius: 4px; font-size: 0.86rem; font-weight: 800; display: inline-flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open AQA Assessment Resources (8145)
        </a>
      </div>
    `;
    return;
  }

  if (String(unitId || '').startsWith('igcse_edexcel_')) {
    const edMetaMap = {
      igcse_edexcel_germany: { code: '4HI1/01 Opt 3', name: 'Paper 1 Depth Study Option 3: Germany: development of dictatorship, 1918–45', hint: 'Assessed in Paper 1 (90 mins, 2 options × 30m): (a) 6m Extract impression, (b) 8m Explain two effects, (c) 16m Essay. Zero SPaG marks.' },
      igcse_edexcel_cold_war: { code: '4HI1/01 Opt 6', name: 'Paper 1 Depth Study Option 6: A world divided: superpower relations, 1943–72', hint: 'Assessed in Paper 1 (90 mins, 2 options × 30m): (a) 6m Extract impression, (b) 8m Explain two effects, (c) 16m Essay. Zero SPaG marks.' },
      igcse_edexcel_ussr: { code: '4HI1/01 Opt 5', name: 'Paper 1 Depth Study Option 5: Dictatorship and conflict in the USSR, 1924–53', hint: 'Assessed in Paper 1 (90 mins, 2 options × 30m): (a) 6m Extract impression, (b) 8m Explain two effects, (c) 16m Essay. Zero SPaG marks.' },
      igcse_edexcel_usa: { code: '4HI1/02 Opt A3', name: 'Paper 2 Investigation Option A3: The USA, 1918–41', hint: 'Assessed in Paper 2 Section A (30m): (a) 6m Describe two features, (b) 8m Cross-reference support, (c) 16m Evaluate interpretation. Zero SPaG marks.' },
      igcse_edexcel_medicine: { code: '4HI1/02 Opt B2', name: 'Paper 2 Breadth Study Option B2: Changes in medicine, c1848–c1948', hint: 'Assessed in Paper 2 Section B (30m): (a) 6m Compare two periods, (b) 8m Explain two causes, (c) 16m Essay. Zero SPaG marks.' },
      igcse_edexcel_ww1: { code: '4HI1/02 Opt A1', name: 'Paper 2 Investigation Option A1: The origins and course of the First World War, 1905–18', hint: 'Assessed in Paper 2 Section A (30m): (a) 6m Describe two features, (b) 8m Cross-reference support, (c) 16m Evaluate interpretation. Zero SPaG marks.' },
    };
    const edMeta = edMetaMap[unitId] || edMetaMap.igcse_edexcel_germany;
    const edPastPapersUrl = 'https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/international-gcse-history-2017.html';
    container.innerHTML = `<div style="background: #ffffff; border: 2px solid #000000; border-radius: 4px; padding: 26px 28px; margin-bottom: 24px;"><div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; border-bottom: 2px solid #000000; padding-bottom: 16px; margin-bottom: 18px;"><div><div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #000000;">External Awarding-Body Portal &bull; ${edMeta.code}</div><h2 style="margin: 4px 0 6px 0; font-size: 1.45rem; font-weight: 900; font-family: 'Outfit', sans-serif; color: #000000;">Pearson Edexcel International GCSE (4HI1) Past Papers Portal</h2><p style="margin: 0; font-size: 0.9rem; color: #374151; max-width: 820px; line-height: 1.5;">Official Pearson Edexcel International GCSE History (4HI1) question papers and mark schemes are published directly by Pearson Education Limited. Independent Practice Papers above are authored by HistoryStep and are not affiliated with or endorsed by Pearson.</p></div><div><span style="display: inline-block; background: #000000; color: #ffffff; padding: 6px 14px; border-radius: 3px; font-weight: 800; font-size: 0.8rem; letter-spacing: 0.5px;">CODE: ${edMeta.code}</span></div></div><div style="background: #f8fafc; border: 1.5px solid #000000; border-radius: 4px; padding: 18px 20px; margin-bottom: 20px; font-size: 0.85rem; color: #1f2937;"><strong>${edMeta.name}:</strong> ${edMeta.hint}</div><a href="${edPastPapersUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 11px 18px; border-radius: 4px; font-size: 0.86rem; font-weight: 800; display: inline-flex; align-items: center; gap: 8px;"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Pearson Edexcel 4HI1 Past Papers</a></div>`;
    return;
  }

  if (String(unitId || '').startsWith('cie_')) {
    const cieMetaMap = {
      cie_20c_core: {
        code: '0470/0977 Option B',
        name: 'Cambridge IGCSE Core Content Option B: International Relations, 1919–c.1989',
        hint: 'Paper 1 (2h, 60m) assesses 2 Core Option B + 1 Depth Study (4m/6m/10m). Paper 2 (1h 45m, 40m) tests 5 Document Questions on a rotating topic (June 2027 Eastern Europe, Nov 2027 Versailles, June 2028 Hitler’s Foreign Policy). Zero SPaG marks.',
      },
      cie_germany: {
        code: '0470/0977 Depth B',
        name: 'Cambridge IGCSE Depth Study B: Germany, 1918–45',
        hint: 'Assessed in Paper 1 Section B (20m: 4m/6m/10m) and Paper 4 (60 mins, 40m: 15m Write an account + 25m Discuss). Zero SPaG marks.',
      },
      cie_russia: {
        code: '0470/0977 Depth C',
        name: 'Cambridge IGCSE Depth Study C: Russia, 1905–41',
        hint: 'Assessed in Paper 1 Section B (20m: 4m/6m/10m) and Paper 4 (60 mins, 40m: 15m Write an account + 25m Discuss). Zero SPaG marks.',
      },
      cie_usa: {
        code: '0470/0977 Depth D',
        name: 'Cambridge IGCSE Depth Study D: The United States, 1919–41',
        hint: 'Assessed in Paper 1 Section B (20m: 4m/6m/10m) and Paper 4 (60 mins, 40m: 15m Write an account + 25m Discuss). Zero SPaG marks.',
      },
      cie_ww1: {
        code: '0470/0977 Depth A',
        name: 'Cambridge IGCSE Depth Study A: The First World War, 1914–18',
        hint: 'Assessed in Paper 1 Section B (20m: 4m/6m/10m) and Paper 4 (60 mins, 40m: 15m Write an account + 25m Discuss). Zero SPaG marks.',
      },
    };
    const cieMeta = cieMetaMap[unitId] || cieMetaMap.cie_20c_core;
    const ciePastPapersUrl =
      'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-history-0470/past-papers/';
    container.innerHTML = `
      <div style="background: #ffffff; border: 2px solid #000000; border-radius: 4px; padding: 26px 28px; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; border-bottom: 2px solid #000000; padding-bottom: 16px; margin-bottom: 18px;">
          <div>
            <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #000000;">
              External Awarding-Body Portal &bull; ${cieMeta.code}
            </div>
            <h2 style="margin: 4px 0 6px 0; font-size: 1.45rem; font-weight: 900; font-family: 'Outfit', sans-serif; color: #000000;">
              Cambridge IGCSE (0470/0977) Past Papers Portal
            </h2>
            <p style="margin: 0; font-size: 0.9rem; color: #374151; max-width: 820px; line-height: 1.5;">
              Official Cambridge IGCSE History (0470/0977) question papers, inserts, and mark schemes are published directly by Cambridge International Education. Independent Practice Papers above are authored by HistoryStep and are not affiliated with or endorsed by Cambridge International Education.
            </p>
          </div>
          <div>
            <span style="display: inline-block; background: #000000; color: #ffffff; padding: 6px 14px; border-radius: 3px; font-weight: 800; font-size: 0.8rem; letter-spacing: 0.5px;">
              CODE: ${cieMeta.code}
            </span>
          </div>
        </div>
        <div style="background: #f8fafc; border: 1.5px solid #000000; border-radius: 4px; padding: 18px 20px; margin-bottom: 20px; font-size: 0.85rem; color: #1f2937;">
          <strong>${cieMeta.name}:</strong> ${cieMeta.hint}
        </div>
        <a href="${ciePastPapersUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 11px 18px; border-radius: 4px; font-size: 0.86rem; font-weight: 800; display: inline-flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Cambridge IGCSE Past Papers (0470)
        </a>
      </div>
    `;
    return;
  }

  const portalMeta = PEARSON_PORTAL_UNITS[unitId];
  const pastPapersPortalUrl =
    'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html';
  const historyMaterialsUrl =
    'https://qualifications.pearson.com/en/qualifications/edexcel-gcses/history-2016.coursematerials.html';

  if (!portalMeta) {
    container.innerHTML = `
      <div style="background: #ffffff; border: 2px solid #000000; border-radius: 4px; padding: 40px 30px; text-align: center; margin: 20px 0;">
        <div style="font-size: 2.2rem; margin-bottom: 10px;">📦</div>
        <h3 style="margin: 0 0 8px 0; font-family: 'Outfit', sans-serif; font-size: 1.3rem;">External Past Papers Portal</h3>
        <p style="color: #4b5563; font-size: 0.92rem; max-width: 650px; margin: 0 auto 18px auto; line-height: 1.5;">
          GCSE past examination series are published externally on Pearson Qualifications for Key Stage 4 units. For KS3 units, use HistoryStep's Pupil Workbooks, Master Textbooks, and Retrieval Companions.
        </p>
        <a href="${pastPapersPortalUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 10px 18px; border-radius: 4px; font-size: 0.85rem; font-weight: 800; display: inline-flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Visit Pearson Past Papers Portal
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div style="background: #ffffff; border: 2px solid #000000; border-radius: 4px; padding: 26px 28px; margin-bottom: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; border-bottom: 2px solid #000000; padding-bottom: 16px; margin-bottom: 18px;">
        <div>
          <div style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #000000;">
            External Awarding-Body Portal &bull; ${portalMeta.paperCode}
          </div>
          <h2 style="margin: 4px 0 6px 0; font-size: 1.45rem; font-weight: 900; font-family: 'Outfit', sans-serif; color: #000000;">
            Pearson Qualifications Public Past Papers Portal
          </h2>
          <p style="margin: 0; font-size: 0.9rem; color: #374151; max-width: 820px; line-height: 1.5;">
            In compliance with copyright law and JCQ secure-series regulations, Pearson Edexcel question papers, mark schemes, and examiner reports are hosted directly by Pearson Qualifications rather than redistributed on third-party websites.
          </p>
        </div>
        <div>
          <span style="display: inline-block; background: #000000; color: #ffffff; padding: 6px 14px; border-radius: 3px; font-weight: 800; font-size: 0.8rem; letter-spacing: 0.5px;">
            CODE: ${portalMeta.paperCode}
          </span>
        </div>
      </div>

      <div style="background: #f8fafc; border: 1.5px solid #000000; border-radius: 4px; padding: 18px 20px; margin-bottom: 20px;">
        <div style="font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; color: #0f172a; margin-bottom: 8px;">
          Quick Filter Steps on qualifications.pearson.com:
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; font-size: 0.85rem; color: #1f2937;">
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 10px 12px;">
            <strong>1. Qualification:</strong> GCSE (9–1) History (2016)
          </div>
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 10px 12px;">
            <strong>2. Paper Code:</strong> <code style="font-weight: 800;">${portalMeta.paperCode}</code>
          </div>
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 10px 12px;">
            <strong>3. Unit:</strong> ${portalMeta.paperName}
          </div>
        </div>
        <div style="font-size: 0.82rem; color: #475569; margin-top: 10px;">
          <i class="fa-solid fa-circle-info"></i> ${portalMeta.searchHint} Recent secure series remain Edexcel Online (EOL) padlocked for registered examination centres in accordance with JCQ rules.
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
        <a href="${pastPapersPortalUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 11px 18px; border-radius: 4px; font-size: 0.86rem; font-weight: 800; display: inline-flex; align-items: center; gap: 8px;" onmouseover="this.style.background='#27272a';" onmouseout="this.style.background='#000000';">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Pearson Past Papers Finder
        </a>
        <a href="${historyMaterialsUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; background: #ffffff; color: #000000; border: 2px solid #000000; padding: 11px 18px; border-radius: 4px; font-size: 0.86rem; font-weight: 800; display: inline-flex; align-items: center; gap: 8px;" onmouseover="this.style.background='#f4f4f5';" onmouseout="this.style.background='#ffffff';">
          <i class="fa-solid fa-book-bookmark"></i> GCSE History (1HI0) Course Materials
        </a>
      </div>
    </div>
  `;
}

export async function renderMockExamsView(options = {}) {
  const unitId = state.selectedUnitId || window.currentUnitId || 'cme_new';
  const { renderGcseExamSpecHub } = await import('./gcse_exam_spec_hub.js');
  return renderGcseExamSpecHub(unitId, options);
}

export async function renderMockExamsIntoContainer(contentArea, explicitUnitId = null) {
  if (!contentArea) return;
  contentArea.innerHTML = '';

  const unitId = explicitUnitId || state.selectedUnitId || window.currentUnitId || 'cme_new';
  const rawDbEntry = (window.db && window.db[unitId]) || {};
  const unitData =
    (state.selectedUnitId === unitId && state.activeUnitData && state.activeUnitData.mock_exams
      ? state.activeUnitData
      : rawDbEntry.data || rawDbEntry) || state.activeUnitData || {};
  const mocks = unitData.mock_exams || [];

  if (!mocks || mocks.length === 0) {
    contentArea.innerHTML = `
      <div style="padding: 40px; text-align: center; background: #ffffff; border: 2px solid #000000; border-radius: 4px; margin: 40px auto; max-width: 800px;">
        <h2 style="color: #000000; margin-top: 0; font-family: 'Outfit', sans-serif;">No Mock Exam Papers Registered</h2>
        <p style="color: #374151; font-size: 1rem;">There are currently no mock exam papers registered for this unit.</p>
        <button class="btn" data-action="switch-view" data-view="dashboard" style="margin-top: 15px; padding: 10px 20px; background: #000000; color: #ffffff; border: 2px solid #000000; border-radius: 4px; cursor: pointer; font-weight: 700;">Back to Dashboard</button>
      </div>
    `;
    return;
  }

  // Determine unit-specific exam metadata
  let specTitle = 'Edexcel GCSE (9–1) History';
  let specPaperRef = '1HI0';
  let defaultTime = '1 Hour 20 Mins';
  let defaultMarks = '52 Marks';
  let pacingSummary = 'Section A: 28 mins &bull; Section B: 52 mins';

  if (unitId === 'cme_new') {
    specTitle = 'Paper 2: Conflict in the Middle East, 1945–1995';
    specPaperRef = '1HI0/P5';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q1(a)/(b) Consequence (12m total) &bull; Q2 Narrative (15m) &bull; Q3 Importance (28m)';
  } else if (unitId === 'spain_new_world') {
    specTitle = 'Paper 2: Spain and the ‘New World’, c1490–c1555';
    specPaperRef = '1HI0/P1';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q1(a)/(b) Consequence (12m total) &bull; Q2 Narrative (15m) &bull; Q3 Importance (28m)';
  } else if (unitId === 'british_america') {
    specTitle = 'Paper 2: British America, 1713–83: empire and revolution';
    specPaperRef = '1HI0/P2';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q1(a)/(b) Consequence (12m total) &bull; Q2 Narrative (15m) &bull; Q3 Importance (28m)';
  } else if (unitId === 'american_west') {
    specTitle = 'Paper 2: The American West, c1835–c1895';
    specPaperRef = '1HI0/P3';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q1(a)/(b) Consequence (12m total) &bull; Q2 Narrative (15m) &bull; Q3 Importance (28m)';
  } else if (unitId === 'gcse_cold_war' || unitId === 'cold_war') {
    specTitle = 'Paper 2: Superpower Relations and the Cold War, 1941–91';
    specPaperRef = '1HI0/P4';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q1(a)/(b) Consequence (12m total) &bull; Q2 Narrative (15m) &bull; Q3 Importance (28m)';
  } else if (unitId === 'weimar_nazi_germany') {
    specTitle = 'Paper 3: Weimar and Nazi Germany, 1918–1939';
    specPaperRef = '1HI0/31';
    defaultTime = '1 Hour 30 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary =
      'Section A: 30 mins (Q1 6m, Q2 24m) &bull; Section B: 60 mins (Q3a 14m, Q3b 6m, Q3c 6m, Q3d 34m)';
  } else if (unitId === 'russia_soviet_union') {
    specTitle = 'Paper 3: Russia and the Soviet Union, 1917–1941';
    specPaperRef = '1HI0/30';
    defaultTime = '1 Hour 20 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary =
      'Section A: 26 mins (Q1 6m, Q2 20m) &bull; Section B: 54 mins (Q3a 12m, Q3b 6m, Q3c 6m, Q3d 30m)';
  } else if (unitId === 'maos_china') {
    specTitle = 'Paper 3: Mao’s China, 1945–76';
    specPaperRef = '1HI0/32';
    defaultTime = '1 Hour 20 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary =
      'Section A: 26 mins (Q1 6m, Q2 20m) &bull; Section B: 54 mins (Q3a 12m, Q3b 6m, Q3c 6m, Q3d 30m)';
  } else if (unitId === 'anglo_saxon_norman') {
    specTitle = 'Paper 2: Anglo-Saxon and Norman England, c1060–88';
    specPaperRef = '1HI0/B1';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q4(a) Two Features (6m) &bull; Q4(b) Explain Why (19m) &bull; Q4(c) Essay (30m · 0 SPaG)';
  } else if (unitId === 'richard_and_john') {
    specTitle = 'Paper 2: The reigns of King Richard I and King John, 1189–1216';
    specPaperRef = '1HI0/B2';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q4(a) Two Features (6m) &bull; Q4(b) Explain Why (19m) &bull; Q4(c) Essay (30m · 0 SPaG)';
  } else if (unitId === 'henry_viii_ministers') {
    specTitle = 'Paper 2: Henry VIII and his Ministers, 1509–40';
    specPaperRef = '1HI0/B3';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q4(a) Two Features (6m) &bull; Q4(b) Explain Why (19m) &bull; Q4(c) Essay (30m · 0 SPaG)';
  } else if (unitId === 'eee') {
    specTitle = 'Paper 2: Early Elizabethan England, 1558–1588';
    specPaperRef = '1HI0/B4';
    defaultTime = '55 Minutes';
    defaultMarks = '32 Marks';
    pacingSummary =
      'Single Booklet Duration: 55 mins &bull; Q1 Features (6m total) &bull; Q2 Causation (19m) &bull; Q3/4 Essay (30m)';
  } else if (unitId === 'migrants_britain') {
    specTitle = 'Paper 1: Migrants in Britain, c800–present & Notting Hill, c1948–c1970';
    specPaperRef = '1HI0/13';
    defaultTime = '1 Hour 20 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary = 'Section A (Notting Hill): 25 mins &bull; Section B (Thematic Study): 55 mins';
  } else if (unitId === 'warfare_british_society') {
    specTitle = 'Paper 1: Warfare and British society, c1250–present & London and WWII, 1939–45';
    specPaperRef = '1HI0/12';
    defaultTime = '1 Hour 20 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary = 'Section A (London & WWII): 25 mins &bull; Section B (Thematic Study): 55 mins';
  } else if (unitId === 'crime_punishment') {
    specTitle = 'Paper 1: Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900';
    specPaperRef = '1HI0/10';
    defaultTime = '1 Hour 20 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary = 'Section A (Whitechapel): 25 mins &bull; Section B (Thematic Study): 55 mins';
  } else if (unitId === 'edexcel_medicine') {
    specTitle = 'Paper 1: Medicine in Britain, c1250–present and Western Front';
    specPaperRef = '1HI0/11';
    defaultTime = '1 Hour 20 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary = 'Section A (Western Front): 25 mins &bull; Section B (Thematic Study): 55 mins';
  } else if (unitId === 'usa') {
    specTitle = 'Paper 3: Conflict at Home and Abroad: the USA, 1954–75';
    specPaperRef = '1HI0/33';
    defaultTime = '1 Hour 30 Mins';
    defaultMarks = '52 Marks + 4 SPaG';
    pacingSummary =
      'Section A (Civil Rights): 30 mins (Q1 6m, Q2 24m) &bull; Section B (Vietnam): 60 mins (Q3a 14m, Q3b 6m, Q3c 6m, Q3d 34m)';
  } else if (unitId === 'aqa_america_opportunity') {
    specTitle = 'AQA Paper 1 Sec A (AD): America, 1920–1973: Opportunity and inequality';
    specPaperRef = '8145/1A/D';
    defaultTime = '60 Minutes';
    defaultMarks = '40 Marks (0 SPaG)';
    pacingSummary =
      'Section A Duration: 60 mins &bull; Q1–Q3 Interpretations A &amp; B (4m + 4m + 8m = 16m) &bull; Q4 Describe (4m) &bull; Q5 In What Ways (8m) &bull; Q6 Two-Bullet Essay (12m, 0 SPaG)';
  } else if (unitId === 'aqa_germany') {
    specTitle = 'AQA Paper 1 Sec A (AB): Germany, 1890–1945: Democracy and dictatorship';
    specPaperRef = '8145/1A/B';
    defaultTime = '60 Minutes';
    defaultMarks = '40 Marks (0 SPaG)';
    pacingSummary =
      'Section A Duration: 60 mins &bull; Q1–Q3 Interpretations A &amp; B (16m) &bull; Q4 Describe (4m) &bull; Q5 In What Ways (8m) &bull; Q6 Two-Bullet Essay (12m, 0 SPaG)';
  } else if (unitId === 'aqa_conflict_ww1' || unitId === 'aqa_conflict_interwar' || unitId === 'aqa_cold_war' || unitId === 'aqa_conflict_asia') {
    specTitle = unitId === 'aqa_cold_war'
      ? 'AQA Paper 1 Sec B (BC): Conflict and tension between East and West, 1945–1972'
      : unitId === 'aqa_conflict_asia'
        ? 'AQA Paper 1 Sec B (BD): Conflict and tension in Asia, 1950–1975'
        : unitId === 'aqa_conflict_ww1'
          ? 'AQA Paper 1 Sec B (BA): Conflict and tension: The First World War, 1894–1918'
          : 'AQA Paper 1 Sec B (BB): Conflict and tension: The inter-war years, 1918–1939';
    specPaperRef = unitId === 'aqa_cold_war' ? '8145/1B/C' : unitId === 'aqa_conflict_asia' ? '8145/1B/D' : unitId === 'aqa_conflict_ww1' ? '8145/1B/A' : '8145/1B/B';
    defaultTime = '60 Minutes';
    defaultMarks = '40 Marks + 4 SPaG';
    pacingSummary =
      'Section B Duration: 60 mins &bull; Q1 Source A (4m) &bull; Q2 Sources B &amp; C Utility (12m) &bull; Q3 Write an Account (8m) &bull; Q4 Essay (16m + 4 SPaG)';
  } else if (unitId === 'aqa_health_people' || unitId === 'aqa_power_people' || unitId === 'aqa_migration_empires' || unitId === 'aqa_elizabethan_england' || unitId === 'aqa_norman_england') {
    if (unitId === 'aqa_health_people') {
      specTitle = 'AQA Paper 2 Sec A (AA): Britain: Health and the people: c1000 to the present day';
      specPaperRef = '8145/2A/A';
      defaultMarks = '40 Marks + 4 SPaG';
    } else if (unitId === 'aqa_power_people') {
      specTitle = 'AQA Paper 2 Sec A (AB): Britain: Power and the people: c1170 to the present day';
      specPaperRef = '8145/2A/B';
      defaultMarks = '40 Marks + 4 SPaG';
    } else if (unitId === 'aqa_migration_empires') {
      specTitle = 'AQA Paper 2 Sec A (AC): Britain: Migration, empires and the people: c790 to the present day';
      specPaperRef = '8145/2A/C';
      defaultMarks = '40 Marks + 4 SPaG';
    } else if (unitId === 'aqa_norman_england') {
      specTitle = 'AQA Paper 2 Sec B (BA): Norman England, c1066–c1100';
      specPaperRef = '8145/2B/A';
      defaultMarks = '40 Marks (0 SPaG)';
    } else {
      specTitle = 'AQA Paper 2 Sec B (BC): Elizabethan England, c1568–1603';
      specPaperRef = '8145/2B/C';
      defaultMarks = '40 Marks (0 SPaG)';
    }
    defaultTime = '60 Minutes';
    pacingSummary = 'Single Section Duration: 60 mins &bull; Q1 (8m) &bull; Q2 (8m) &bull; Q3 (8m) &bull; Q4 (16m)';
  } else if (unitId === 'ocr_persian_empire') {
    specTitle = 'OCR Paper 1 Sec A: The Persian Empire, 559–465 BC';
    specPaperRef = 'J198/01 Sec A';
    defaultTime = '65 Minutes';
    defaultMarks = '65 Marks (60 + 5 SPaG)';
    pacingSummary =
      'Period Study Duration: 65 mins &bull; Q1 (4m) &bull; Q2 (6m) &bull; Q3 (10m) &bull; Q4 (15m) &bull; Q5* (20m + 5 SPaG)';
  } else if (unitId === 'ocr_foundations_of_rome') {
    specTitle = 'OCR Paper 2 Sec A: The Foundations of Rome, 753–440 BC';
    specPaperRef = 'J198/02 Sec A';
    defaultTime = '65 Minutes';
    defaultMarks = '65 Marks (60 + 5 SPaG)';
    pacingSummary =
      'Period Study Duration: 65 mins &bull; Q1 (4m) &bull; Q2 (6m) &bull; Q3 (10m) &bull; Q4 (15m) &bull; Q5* (20m + 5 SPaG, >=2 eras)';
  } else if (unitId === 'ocr_alexander') {
    specTitle = 'OCR Paper 1 Sec D: Alexander the Great, 356–323 BC';
    specPaperRef = 'J198/01 Sec D';
    defaultTime = '45 Minutes';
    defaultMarks = '45 Marks (0 SPaG)';
    pacingSummary =
      'Depth Study Duration: 45 mins &bull; Q16 (5m) &bull; Q17 (5m) &bull; Q18 (5m) &bull; Q19 (10m) &bull; Q20* (20m)';
  } else if (unitId === 'ocr_cleopatra') {
    specTitle = 'OCR Paper 2 Sec C: Cleopatra: Rome and Egypt, 69–30 BC';
    specPaperRef = 'J198/02 Sec C';
    defaultTime = '45 Minutes';
    defaultMarks = '45 Marks (0 SPaG)';
    pacingSummary =
      'Depth Study Duration: 45 mins &bull; Q11 (5m) &bull; Q12 (5m) &bull; Q13 (5m) &bull; Q14 (10m) &bull; Q15* (20m)';
  } else if (unitId === 'cie_20c_core') {
    specTitle = 'Cambridge IGCSE History (0470/0977) — Core Option B: International Relations, 1919–c.1989';
    specPaperRef = 'CIE 0470/0977';
    defaultTime = '2 Hours';
    defaultMarks = '60m (P1) / 40m (P2) · 0 SPaG';
    pacingSummary =
      'Paper 1 (2h): 2 Core + 1 Depth (4m/6m/10m) &bull; Paper 2 (1h 45m): 5 Document Qs (40m) &bull; Zero SPaG';
  } else if (String(unitId || '').startsWith('igcse_edexcel_')) {
    const edTitles = {
      igcse_edexcel_germany: 'Pearson Edexcel 4HI1/01 Option 3 — Germany: development of dictatorship, 1918–45',
      igcse_edexcel_cold_war: 'Pearson Edexcel 4HI1/01 Option 6 — A world divided: superpower relations, 1943–72',
      igcse_edexcel_ussr: 'Pearson Edexcel 4HI1/01 Option 5 — Dictatorship and conflict in the USSR, 1924–53',
      igcse_edexcel_usa: 'Pearson Edexcel 4HI1/02 Option A3 — The USA, 1918–41',
      igcse_edexcel_medicine: 'Pearson Edexcel 4HI1/02 Option B2 — Changes in medicine, c1848–c1948',
      igcse_edexcel_ww1: 'Pearson Edexcel 4HI1/02 Option A1 — First World War, 1905–18',
    };
    const isP2 = /_usa$|_medicine$|_ww1$/.test(unitId);
    specTitle = edTitles[unitId] || 'Pearson Edexcel International GCSE History (4HI1)';
    specPaperRef = isP2 ? '4HI1/02' : '4HI1/01';
    defaultTime = '45 Minutes';
    defaultMarks = '30m (Option) · 0 SPaG';
    pacingSummary = isP2
      ? '4HI1/02 (45m per option): (a) 6m (8m) &bull; (b) 8m (11–12m) &bull; (c) 16m (24–25m) &bull; Zero SPaG'
      : '4HI1/01 (45m per option): (a) 6m Impression (8m) &bull; (b) 8m Two Effects (11m) &bull; (c) 16m Essay (24m) &bull; Zero SPaG';
  } else if (String(unitId || '').startsWith('cie_')) {
    const cieTitles = {
      cie_germany: 'Cambridge IGCSE History (0470/0977) — Depth Study B: Germany, 1918–45',
      cie_russia: 'Cambridge IGCSE History (0470/0977) — Depth Study C: Russia, 1905–41',
      cie_usa: 'Cambridge IGCSE History (0470/0977) — Depth Study D: The United States, 1919–41',
      cie_ww1: 'Cambridge IGCSE History (0470/0977) — Depth Study A: The First World War, 1914–18',
    };
    specTitle = cieTitles[unitId] || 'Cambridge IGCSE History (0470/0977) Depth Study';
    specPaperRef = 'CIE 0470/0977 Depth';
    defaultTime = '60 Minutes';
    defaultMarks = '40m (P4) / 20m (P1 Sec B) · 0 SPaG';
    pacingSummary =
      'Paper 4 (60m): (a) 15m Account (20m) + (b) 25m Discuss (35m) &bull; Paper 1 Sec B: 4m/6m/10m &bull; Zero SPaG';
  }

  const defaultMins = defaultTime.includes('2 Hours')
    ? 120
    : defaultTime.includes('45')
      ? 45
      : defaultTime.includes('55')
        ? 55
        : defaultTime.includes('60')
          ? 60
          : defaultTime.includes('65')
            ? 65
            : defaultTime.includes('30') || defaultTime.includes('90')
              ? 90
              : 80;
  if (window.hubExamTimerState && window.hubExamTimerState.interval) {
    clearInterval(window.hubExamTimerState.interval);
  }
  window.hubExamTimerState = {
    interval: null,
    totalSeconds: defaultMins * 60,
    initialSeconds: defaultMins * 60,
    isRunning: false,
    soundEnabled: true,
  };

  const mockReturnLabel =
    typeof window !== 'undefined' && typeof window.getReturnOriginLabel === 'function'
      ? window.getReturnOriginLabel(unitId, 'Return to Unit Overview')
      : 'Return to Unit Overview';

  const formattedDefaultClock =
    defaultMins === 120
      ? '02:00:00'
      : defaultMins === 45
        ? '45:00'
        : defaultMins === 55
          ? '55:00'
          : defaultMins === 60
            ? '01:00:00'
            : defaultMins === 65
              ? '01:05:00'
              : defaultMins === 90
                ? '01:30:00'
                : '01:20:00';

  let html = `
    <!-- Collapsible On-Demand Invigilator Exam Hall Clock -->
    <div id="docked-invigilator-hud" style="position: relative; z-index: 40; background: #0f172a; color: #ffffff; border: 1.5px solid #1e293b; border-radius: 10px; padding: 10px 16px; margin-bottom: 14px; box-shadow: 0 4px 14px rgba(15,23,42,0.12);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <span style="font-size: 0.72rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #93c5fd; display: inline-flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-stopwatch"></i> Exam Hall Clock &bull; ${specPaperRef}
          </span>
          <span id="hub-exam-clock-display" style="font-size: 1.15rem; font-weight: 900; font-family: 'Courier New', Courier, monospace; letter-spacing: 1.5px; color: #ffffff; background: #000000; border: 1px solid #334155; padding: 2px 9px; border-radius: 5px;">
            ${formattedDefaultClock}
          </span>
          <span style="font-size: 0.75rem; color: #cbd5e1;">${pacingSummary}</span>
        </div>

        <button type="button" id="hub-exam-clock-drawer-toggle" onclick="(function(b){var body=document.getElementById('hub-exam-clock-body');var hud=document.getElementById('docked-invigilator-hud');if(!body)return;var open=body.style.display==='none';body.style.display=open?'block':'none';if(hud){hud.style.position=open?'sticky':'relative';hud.style.top=open?'0':'';}b.innerHTML=open?'Hide Clock Controls &#9652;':'Open Clock &amp; +20m (25%) &#9662;';})(this)" style="background: #1e293b; color: #f8fafc; border: 1px solid #475569; border-radius: 7px; padding: 6px 12px; font-size: 0.77rem; font-weight: 800; cursor: pointer; white-space: nowrap;">
          Open Clock &amp; +20m (25%) &#9662;
        </button>
      </div>

      <div id="hub-exam-clock-body" style="display: none; margin-top: 12px; padding-top: 12px; border-top: 1px solid #334155;">
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <button type="button" class="btn" id="hub-exam-clock-start" onclick="window.toggleHubExamClock('start', ${defaultMins})" style="background: #ffffff; color: #000000; padding: 7px 18px; border-radius: 5px; font-weight: 800; font-size: 0.84rem; border: 2px solid #ffffff; cursor: pointer;">
            Start Clock
          </button>
          <button type="button" class="btn" id="hub-exam-clock-pause" onclick="window.toggleHubExamClock('pause')" style="background: #facc15; color: #000000; padding: 7px 14px; border-radius: 5px; font-weight: 800; font-size: 0.84rem; border: 2px solid #facc15; cursor: pointer; display: none;">
            Pause
          </button>
          <button type="button" class="btn" id="hub-exam-clock-reset" onclick="window.toggleHubExamClock('reset', ${defaultMins})" style="background: transparent; color: #d1d5db; padding: 7px 12px; border-radius: 5px; font-weight: 700; font-size: 0.82rem; border: 1.5px solid #4b5563; cursor: pointer;">
            Reset
          </button>
          <button type="button" class="btn" onclick="window.toggleHubExamClock('add5')" style="background: transparent; color: #ffffff; border: 1.5px solid #6b7280; padding: 7px 11px; border-radius: 5px; font-weight: 700; font-size: 0.82rem; cursor: pointer;" title="Add 5 Minutes Extra Time">
            +5m
          </button>
          <button type="button" class="btn" onclick="window.toggleHubExamClock('add20')" style="background: transparent; color: #ffffff; border: 1.5px solid #6b7280; padding: 7px 11px; border-radius: 5px; font-weight: 700; font-size: 0.82rem; cursor: pointer;" title="Add 20 Minutes (25% Access Arrangements)">
            +20m (25%)
          </button>
          <button type="button" class="btn" id="hub-exam-clock-sound" onclick="window.toggleHubExamClock('toggleSound')" style="background: transparent; color: #ffffff; border: 1.5px solid #6b7280; padding: 7px 11px; border-radius: 5px; font-weight: 700; font-size: 0.82rem; cursor: pointer;">
            🔊 Sound: On
          </button>
          <button type="button" class="btn" id="hub-timing-strategy-btn" onclick="window.toggleHubTimingStrategy()" style="background: #111827; color: #38bdf8; border: 1.5px solid #0284c7; padding: 7px 14px; border-radius: 5px; font-weight: 800; font-size: 0.82rem; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" title="View Exam Timing Strategy & Pacing Breakdown">
            <span>⏱ Timing Strategy</span> <span id="hub-strategy-arrow" style="font-size: 9px; transition: transform 0.2s ease;">▼</span>
          </button>
        </div>

        <div id="hub-exam-clock-pacing-alert" style="margin: 10px auto 0 auto; display: none;"></div>

        <!-- Collapsible Timing Strategy Drawer (Pacing Matrix: 1 Mark ≈ 1.25 Mins) -->
        <div id="hub-timing-strategy-drawer" style="display: none; margin: 12px auto 0 auto; border-top: 1px solid #374151; padding-top: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
            <div>
              <div style="font-size: 0.78rem; font-weight: 800; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.8px;">
                ⏱ ${String(unitId || '').startsWith('aqa_') ? 'AQA GCSE History (8145)' : String(unitId || '').startsWith('ocr_') ? 'OCR Ancient History (J198)' : String(unitId || '').startsWith('cie_') ? 'Cambridge IGCSE History (0470/0977)' : 'Pearson GCSE History'} &bull; Exam Timing Strategy &amp; Pacing Matrix
              </div>
              <div style="font-size: 0.78rem; color: #d1d5db; margin-top: 2px;">
                <strong>The Golden Rule:</strong> 1 Mark &asymp; 1.25 Minutes. Protect your marks by adhering strictly to the recommended planning vs. writing splits below.
              </div>
            </div>
            <div style="font-size: 0.72rem; color: #9ca3af; background: #111827; padding: 4px 10px; border-radius: 3px; border: 1px solid #374151;">
              💡 Tip: Click any row's <strong>[⏱ Time (Xm)]</strong> button to set the invigilator clock immediately.
            </div>
          </div>

          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 0.78rem; text-align: left; background: #000000; border: 1px solid #374151; border-radius: 4px;">
              <thead>
                <tr style="background: #111827; color: #93c5fd; border-bottom: 1px solid #374151; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.5px;">
                  <th style="padding: 8px 12px;">Tariff</th>
                  <th style="padding: 8px 12px;">${String(unitId || '').startsWith('aqa_') ? 'Question Type (AQA Specification)' : String(unitId || '').startsWith('ocr_') ? 'Question Type (OCR J198 Specification)' : String(unitId || '').startsWith('cie_') ? 'Question Type (Cambridge IGCSE 0470/0977)' : 'Question Type (Edexcel Specification)'}</th>
                  <th style="padding: 8px 12px;">Total Time</th>
                  <th style="padding: 8px 12px;">Planning &amp; Prep Split</th>
                  <th style="padding: 8px 12px;">Writing &amp; Evidence Split</th>
                  <th style="padding: 8px 12px; text-align: right;">Quick Action</th>
                </tr>
              </thead>
              <tbody>
                ${getHubTimingStrategyRows(unitId)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div style="max-width: 1200px; margin: 0 auto; padding: 0 0 40px 0;">
      <!-- Compact Hub Examination Masthead -->
      <div style="background: #ffffff; color: #000000; border: 2px solid #000000; border-radius: 6px; padding: 16px 20px; margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 10px; flex-wrap: wrap; gap: 10px;">
          <div>
            <div style="font-size: 0.72rem; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; color: #334155;">
              HISTORYSTEP &bull; INDEPENDENT PRACTICE FOR ${specTitle}
            </div>
            <h2 style="margin: 2px 0 0 0; font-size: 1.45rem; font-weight: 900; line-height: 1.2; font-family: 'Outfit', sans-serif; color: #000000;">
              Mastery &amp; Mock Examination Papers
            </h2>
          </div>
          <div style="text-align: right;">
            <span style="display: inline-block; background: #000000; color: #ffffff; font-weight: 800; font-size: 0.73rem; letter-spacing: 0.8px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase;">
              ${specPaperRef} &bull; ${defaultTime.toUpperCase()}
            </span>
            <div style="font-size: 0.78rem; font-weight: 700; color: #334155; margin-top: 3px;">
              ${mocks.length} Practice Papers Available
            </div>
          </div>
        </div>
        <p style="margin: 0; font-size: 0.84rem; color: #334155; max-width: 900px; line-height: 1.45;">
          Original Hub exam-style practice papers featuring full source booklets, question papers, and teacher mark schemes calibrated for timed classroom mock conditions and A4 printing. Independent educational publisher — not affiliated with or endorsed by Pearson Education Ltd, AQA, OCR, or Cambridge International Education.
        </p>
      </div>

      <!-- Sub Navigation Tabs: High-Contrast Monochrome -->
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; border-bottom: 2px solid #000000; padding-bottom: 2px;">
        <button id="tab-btn-official-mocks" class="btn" style="background: #000000; color: #ffffff; border: 2px solid #000000; border-bottom: none; padding: 9px 14px; border-radius: 4px 4px 0 0; font-weight: 800; cursor: pointer; font-size: 0.84rem; display: flex; align-items: center; gap: 7px; white-space: nowrap;">
          <i class="fa-solid fa-graduation-cap"></i> Mock Papers &amp; Mark Schemes
        </button>
        <button id="tab-btn-official-past-papers" class="btn" style="background: #ffffff; color: #000000; border: 2px solid #000000; border-bottom: none; padding: 9px 14px; border-radius: 4px 4px 0 0; font-weight: 700; cursor: pointer; font-size: 0.84rem; display: flex; align-items: center; gap: 7px; white-space: nowrap;">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> ${String(unitId || '').startsWith('aqa_') ? 'AQA Past Papers Portal' : String(unitId || '').startsWith('ocr_') ? 'OCR Past Papers Portal' : String(unitId || '').startsWith('cie_') ? 'Cambridge IGCSE Past Papers Portal' : 'Pearson Past Papers Portal'}
        </button>
        ${
          ['edexcel_medicine', 'eee', 'cme_new', 'weimar_nazi_germany', 'usa'].includes(unitId)
            ? `<button id="tab-btn-trend-radar" class="btn" style="background: #ffffff; color: #000000; border: 2px solid #000000; border-bottom: none; padding: 9px 14px; border-radius: 4px 4px 0 0; font-weight: 700; cursor: pointer; font-size: 0.84rem; display: flex; align-items: center; gap: 7px; white-space: nowrap;">
          <i class="fa-solid fa-chart-line"></i> Topic Frequency Heatmap &amp; Overdue Radar
        </button>`
            : ''
        }
      </div>

      <div id="mock-papers-wrapper">
        ${(() => {
          const catEntry = getUnitCatalogEntry(unitId);
          if (!catEntry) return '';
          const exInfo = catEntry.examInfographic;
          if (!exInfo) return '';
          const exSlug = exInfo.slug || exInfo.id || '';
          const exLabel = exInfo.label || exInfo.title || 'Specification Exam Strategy Guide';
          if (!exSlug) return '';
          return `
            <div style="background: #f8fafc; border: 2px solid #000000; border-radius: 4px; padding: 16px 22px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
              <div style="flex: 1; min-width: 260px;">
                <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #1e3a8a; margin-bottom: 4px;">
                  EXAM STRATEGY &amp; TIMING GUIDE
                </div>
                <div style="font-size: 1.1rem; font-weight: 900; color: #000000;">
                  ${exLabel}
                </div>
                <div style="font-size: 0.84rem; color: #334155; margin-top: 4px;">
                  Question-by-question timing, mark allocation, and examiner technique.
                </div>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button type="button" onclick="if(window.openInfographicModal){window.openInfographicModal('${exSlug}');}" style="background:#eff6ff;color:#1e3a8a;border:2px solid #1e3a8a;padding:9px 14px;border-radius:4px;font-size:0.8rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;"><i class="fa-solid fa-graduation-cap"></i> ${exLabel}</button>
              </div>
            </div>
          `;
        })()}
        <!-- Assessment Specification Quick Audit -->
        <div style="background: #ffffff; border: 2px solid #000000; border-radius: 4px; padding: 16px 20px; margin-bottom: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 15px;">
          <div>
            <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; color: #000000; letter-spacing: 1px;">Exam Timing</div>
            <div style="font-size: 1.1rem; font-weight: 900; color: #000000; margin-top: 2px;">${defaultTime}</div>
          </div>
          <div>
            <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; color: #000000; letter-spacing: 1px;">Total Marks</div>
            <div style="font-size: 1.1rem; font-weight: 900; color: #000000; margin-top: 2px;">${defaultMarks}</div>
          </div>
          <div>
            <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; color: #000000; letter-spacing: 1px;">Print Format</div>
            <div style="font-size: 1.1rem; font-weight: 900; color: #000000; margin-top: 2px;">A4 Exam-Style Practice</div>
          </div>
          <div>
            <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; color: #000000; letter-spacing: 1px;">Marking Support</div>
            <div style="font-size: 1.1rem; font-weight: 900; color: #000000; margin-top: 2px;">Full Indicative Content</div>
          </div>
        </div>

        <!-- Mock Papers Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;">
  `;

  mocks.forEach((mock, idx) => {
    const resolveMockLink = (raw) => {
      if (!raw) return '';
      const s = String(raw).trim();
      if (s.startsWith('/pdfs/') || s.startsWith('pdfs/')) {
        return resolvePdfUrl(s.startsWith('/') ? s : `/${s}`);
      }
      if (/\.html(\?|$)/i.test(s)) {
        const clean = s.split('?')[0].split('#')[0];
        const base = clean.split('/').pop().replace(/\.html$/i, '');
        const miniMatch = base.match(/^eee_workbook_minimock_kt([123])_mark_scheme$/i);
        if (miniMatch) {
          const ktMsPdf = `/pdfs/eee_pupil_workbook_KT${miniMatch[1]}_markscheme.pdf`;
          if (isVerifiedPdf(ktMsPdf)) return resolvePdfUrl(ktMsPdf);
        }
        const altUnit = unitId === 'gcse_cold_war' ? 'cold_war' : unitId;
        const pdfCandidates = [
          `/pdfs/mocks/${unitId}/${base}.pdf`,
          `/pdfs/mocks/${altUnit}/${base}.pdf`,
          `/pdfs/${base}.pdf`,
          `/pdfs/${unitId}_${base}.pdf`,
        ];
        for (const cand of pdfCandidates) {
          if (isVerifiedPdf(cand)) {
            return resolvePdfUrl(cand);
          }
        }
      }
      return s;
    };
    const paperUrl = mock.url || `${mock.id}.html`;
    const fullPaperUrl = resolveMockLink(
      paperUrl.startsWith('/') || /^https?:\/\//i.test(paperUrl)
        ? paperUrl
        : `/units/${unitId}/${paperUrl}`,
    );

    const rawPaperIsPdf = /\.pdf(\?|$)/i.test(String(paperUrl || ''));
    const explicitMsRaw = mock.mark_scheme_url || mock.markscheme_url || '';
    const msFileName =
      explicitMsRaw || (rawPaperIsPdf ? '' : `${paperUrl.replace(/\.html$/, '')}_mark_scheme.html`);
    const fullMsUrl = msFileName
      ? resolveMockLink(
          msFileName.startsWith('/') || /^https?:\/\//i.test(msFileName)
            ? msFileName
            : `/units/${unitId}/${msFileName}`,
        )
      : '';
    const fullMsPdfUrl = mock.mark_scheme_pdf_url
      ? resolveMockLink(
          mock.mark_scheme_pdf_url.startsWith('/') || /^https?:\/\//i.test(mock.mark_scheme_pdf_url)
            ? mock.mark_scheme_pdf_url
            : `/pdfs/mocks/${unitId}/${mock.mark_scheme_pdf_url}`,
        )
      : fullMsUrl;
    const hasMs = Boolean(
      (fullMsPdfUrl || fullMsUrl) &&
        (mock.has_mark_scheme ||
          mock.mark_scheme_url ||
          mock.markscheme_url ||
          mock.mark_scheme_pdf_url ||
          (!rawPaperIsPdf &&
            (unitId === 'weimar_nazi_germany' ||
              unitId === 'russia_soviet_union' ||
              unitId === 'maos_china' ||
              unitId === 'eee' ||
              unitId === 'anglo_saxon_norman' ||
              unitId === 'richard_and_john' ||
              unitId === 'henry_viii_ministers' ||
              unitId === 'usa' ||
              unitId === 'spain_new_world' ||
              unitId === 'british_america' ||
              unitId === 'american_west' ||
              unitId === 'gcse_cold_war' ||
              unitId === 'cold_war' ||
              unitId === 'crime_punishment' ||
              unitId === 'migrants_britain' ||
              unitId === 'warfare_british_society' ||
              String(unitId || '').startsWith('aqa_') ||
              String(unitId || '').startsWith('ocr_') ||
              unitId === 'edexcel_medicine'))),
    );
    const paperPdfUrl = resolveMockLink(mock.paper_pdf_url || '');
    const modelAnswersPdfUrl = resolveMockLink(mock.model_answers_pdf_url || '');
    const isPdfPaper = /\.pdf(\?|$)/i.test(fullPaperUrl) && !paperPdfUrl;
    const isPdfMs = /\.pdf(\?|$)/i.test(fullMsPdfUrl || fullMsUrl);

    const qBookletCandidate = `/pdfs/mocks/${unitId}/${mock.id}_question_booklet.pdf`;
    const sBookletCandidate = `/pdfs/mocks/${unitId}/${mock.id}_sources_booklet.pdf`;
    const hasSeparateBooklets =
      isVerifiedPdf(qBookletCandidate) && isVerifiedPdf(sBookletCandidate);
    const qBookletUrl = hasSeparateBooklets ? resolvePdfUrl(qBookletCandidate) : '';
    const sBookletUrl = hasSeparateBooklets ? resolvePdfUrl(sBookletCandidate) : '';
    const isRadarMock =
      mock.title.includes('Radar') ||
      mock.title.includes('Heat Map') ||
      mock.title.includes('Forecast');
    const isWorkbookMiniMock = Boolean(mock.workbook_badge);
    const badgeText = isWorkbookMiniMock
      ? mock.workbook_badge
      : mock.title.includes('NotebookLM')
        ? 'PREDICTION MODEL'
        : isRadarMock
          ? 'RADAR SPEC GAP'
          : `MOCK PAPER ${idx + 1}`;
    const badgeBg = isWorkbookMiniMock ? '#047857' : '#000000';

    html += `
      <div style="background: #ffffff; border: 2px solid ${isWorkbookMiniMock ? '#047857' : '#000000'}; border-radius: 4px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
        <div>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-size: 0.7rem; font-weight: 800; background: ${badgeBg}; color: #ffffff; padding: 3px 8px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.5px;">
              ${badgeText}
            </span>
            <span style="font-size: 0.8rem; font-weight: 800; color: #000000;">
              ${mock.paper_reference || specPaperRef}
            </span>
          </div>

          <h3 style="margin: 8px 0 10px 0; color: #000000; font-size: 1.15rem; font-weight: 800; line-height: 1.35; font-family: 'Outfit', sans-serif;">
            ${mock.title}
          </h3>

          ${
            isRadarMock
              ? `
            <div style="font-size: 0.78rem; color: #000000; background: #f9fafb; border: 1.5px solid #000000; border-radius: 3px; padding: 8px 10px; margin-bottom: 12px; line-height: 1.45; font-style: italic;">
              <strong>Topic Forecast:</strong> Original Hub practice paper targeting high-priority syllabus topics based on historical topic coverage.
            </div>
          `
              : ''
          }

          <div style="background: #f4f4f5; border: 1px solid #d1d5db; border-radius: 3px; padding: 8px 12px; font-size: 0.82rem; color: #000000; margin-bottom: 12px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; font-weight: 600;">
            <span><strong>Time:</strong> ${mock.time_minutes ? mock.time_minutes + ' mins' : defaultTime}</span>
            <span><strong>Marks:</strong> ${mock.total_marks ? mock.total_marks + ' marks' : defaultMarks}</span>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${
            hasSeparateBooklets
              ? `
            <!-- Saddle-Stitch Architecture (Pearson Reprographics) -->
            <div style="font-size: 0.68rem; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: -2px;">
              Exam Hall Saddle-Stitch Booklets:
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
              <a href="${qBookletUrl}" target="_blank" rel="noopener" style="text-align: center; text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 8px 6px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#27272a';" onmouseout="this.style.background='#000000';" title="Open 16-page saddle-stitch Question & Answer Booklet PDF in new tab (Print-ready A4)">
                <i class="fa-solid fa-file-lines" style="color: #60a5fa;"></i> 16p Question Booklet
              </a>
              <a href="${sBookletUrl}" target="_blank" rel="noopener" style="text-align: center; text-decoration: none; background: #f8fafc; color: #0f172a; border: 2px solid #000000; padding: 8px 6px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#e2e8f0';" onmouseout="this.style.background='#f8fafc';" title="Open 4-page loose Sources/Interpretations Booklet PDF in new tab (Print-ready A4)">
                <i class="fa-solid fa-book-open" style="color: #f59e0b;"></i> 4p Sources Insert
              </a>
            </div>
            <a href="${paperPdfUrl || fullPaperUrl}" target="_blank" rel="noopener" style="text-align: center; text-decoration: none; background: #ffffff; color: #000000; border: 1.5px solid #71717a; padding: 7px 8px; border-radius: 4px; font-size: 0.76rem; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#f4f4f5';" onmouseout="this.style.background='#ffffff';" title="Open complete collated exam pack PDF in new tab">
              <i class="fa-solid fa-file-pdf" style="color: #dc2626;"></i> 20p Complete Pack (PDF)
            </a>
          `
              : `
            <!-- Question Paper Actions: Interactive Simulator & Authentic A4 Paper -->
            ${
              isPdfPaper
                ? `
            <a href="${fullPaperUrl}" target="_blank" rel="noopener" style="text-align: center; text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 9px 10px; border-radius: 4px; font-size: 0.8rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.15s ease;" onmouseover="this.style.background='#27272a';" onmouseout="this.style.background='#000000';" title="Open printable A4 Exam Paper PDF">
              <i class="fa-solid fa-file-pdf" style="color: #f87171;"></i> Open Printable Exam Paper PDF
            </a>
            `
                : `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
              <a href="${fullPaperUrl}" target="_blank" style="text-align: center; text-decoration: none; background: #000000; color: #ffffff; border: 2px solid #000000; padding: 9px 6px; border-radius: 4px; font-size: 0.8rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#27272a';" onmouseout="this.style.background='#000000';" title="Open interactive exam simulator with timer">
                <i class="fa-solid fa-laptop"></i> Interactive
              </a>
              <a href="${paperPdfUrl || fullPaperUrl}" target="_blank" style="text-align: center; text-decoration: none; background: #ffffff; color: #000000; border: 2px solid #000000; padding: 9px 6px; border-radius: 4px; font-size: 0.8rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s ease;" onmouseover="this.style.background='#f4f4f5';" onmouseout="this.style.background='#ffffff';" title="${paperPdfUrl ? 'Open printable A4 Exam Paper PDF' : 'Open printable A4 Question Paper'}">
                <i class="fa-solid ${paperPdfUrl ? 'fa-file-pdf' : 'fa-file-lines'}" style="color: #dc2626;"></i> ${paperPdfUrl ? 'Exam Paper PDF' : 'Paper View'}
              </a>
            </div>
            `
            }
            ${
              modelAnswersPdfUrl
                ? `
            <a href="${modelAnswersPdfUrl}" target="_blank" style="text-align: center; text-decoration: none; background: #ecfdf5; color: #065f46; border: 2px solid #059669; padding: 9px 10px; border-radius: 4px; font-size: 0.8rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.15s ease;" onmouseover="this.style.background='#d1fae5';" onmouseout="this.style.background='#ecfdf5';" title="Open printable A4 Model Answers &amp; Mark Scheme PDF">
              <i class="fa-solid fa-file-pdf" style="color: #059669;"></i> Model Answers PDF
            </a>
            `
                : ''
            }
          `
          }

          ${
            isRadarMock
              ? `
            <button class="btn btn-jump-to-radar" style="text-align: center; text-decoration: none; background: #fee2e2; color: #991b1b; border: 2px solid #000000; padding: 8px 12px; border-radius: 4px; font-size: 0.82rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; transition: all 0.15s ease;" onmouseover="this.style.background='#fecaca';" onmouseout="this.style.background='#fee2e2';">
              <i class="fa-solid fa-fire" style="color: #dc2626;"></i> Drill Overdue Radar Gaps
            </button>
          `
              : ''
          }

          <!-- Mark Scheme Actions (Staff Mode Only) -->
          ${
            hasMs && isStaffModeActive()
              ? isPdfMs
                ? `
            <a href="${fullMsPdfUrl}" target="_blank" rel="noopener" style="text-align: center; text-decoration: none; background: #ecfdf5; color: #065f46; border: 1.5px solid #059669; padding: 8px 10px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.15s ease;" title="Staff Only: Open printable A4 Mark Scheme PDF">
              <i class="fa-solid fa-file-pdf" style="color: #059669;"></i> Printable Mark Scheme PDF
            </a>
          `
                : `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
              <a href="${fullMsUrl}" target="_blank" style="text-align: center; text-decoration: none; background: #ecfdf5; color: #065f46; border: 1.5px solid #059669; padding: 8px 6px; border-radius: 4px; font-size: 0.76rem; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 4px; transition: all 0.15s ease;" title="Staff Only: Open interactive mark scheme with model answers">
                <i class="fa-solid fa-lock-open"></i> Interactive MS
              </a>
              <a href="${fullMsPdfUrl}" target="_blank" style="text-align: center; text-decoration: none; background: #ffffff; color: #065f46; border: 1.5px solid #059669; padding: 8px 6px; border-radius: 4px; font-size: 0.76rem; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 4px; transition: all 0.15s ease;" title="Staff Only: Open printable A4 Mark Scheme">
                <i class="fa-solid fa-file-lines" style="color: #16a34a;"></i> Printable MS
              </a>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;
  });

  html += `
        </div>
      </div> <!-- End #mock-papers-wrapper -->

      <!-- Edexcel Past Papers Archive Archive Container -->
      <div id="official-past-papers-container" style="display: none;"></div>

      <!-- Past Paper Question Matrix & Overdue Radar Container -->
      <div id="mock-trend-matrix-container" style="display: none;"></div>

      <!-- Bottom Actions Bar -->
      <div style="margin-top: 35px; padding-top: 20px; border-top: 2px solid #000000; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
        <button type="button" class="btn" onclick="if(window.returnToSavedOrigin){window.returnToSavedOrigin('${unitId}');}else if(window.switchView){window.switchView('lessons', '${unitId}');}" style="padding: 9px 18px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-weight: 700; background: #ffffff; color: #000000; border: 2px solid #000000;">
          &larr; ${mockReturnLabel}
        </button>
        <button type="button" class="btn" onclick="if(window.switchView){window.switchView('booklet', '${unitId}');}" style="padding: 9px 18px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-weight: 700; background: #000000; color: #ffffff; border: 2px solid #000000;">
          Open PDFs &amp; Booklets
        </button>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Sub Navigation Tabs Logic
  const tabBtnMocks = document.getElementById('tab-btn-official-mocks');
  const tabBtnOfficial = document.getElementById('tab-btn-official-past-papers');
  const tabBtnTrend = document.getElementById('tab-btn-trend-radar');
  const mockWrapper = document.getElementById('mock-papers-wrapper');
  const officialContainer = document.getElementById('official-past-papers-container');
  const trendContainer = document.getElementById('mock-trend-matrix-container');

  const activateTab = (activeBtn, showContainer) => {
    [tabBtnMocks, tabBtnOfficial, tabBtnTrend].forEach((btn) => {
      if (!btn) return;
      if (btn === activeBtn) {
        btn.style.background = '#000000';
        btn.style.color = '#ffffff';
      } else {
        btn.style.background = '#ffffff';
        btn.style.color = '#000000';
      }
    });
    [mockWrapper, officialContainer, trendContainer].forEach((c) => {
      if (!c) return;
      c.style.display = c === showContainer ? 'block' : 'none';
    });
  };

  if (tabBtnMocks) {
    tabBtnMocks.addEventListener('click', () => {
      activateTab(tabBtnMocks, mockWrapper);
    });
  }

  if (tabBtnOfficial) {
    tabBtnOfficial.addEventListener('click', () => {
      activateTab(tabBtnOfficial, officialContainer);
      if (officialContainer) renderOfficialPastPapers(officialContainer, unitId);
    });
  }

  if (tabBtnTrend) {
    tabBtnTrend.addEventListener('click', async () => {
      activateTab(tabBtnTrend, trendContainer);
      if (trendContainer) {
        const { renderExamTrendMatrix } = await import('./exam_trend_matrix.js');
        renderExamTrendMatrix(trendContainer, unitId);
      }
    });
  }

  const urlParams = new URLSearchParams(window.location.search);
  const targetTab = urlParams.get('tab');
  const curView = urlParams.get('view');
  if (
    targetTab === 'official' ||
    targetTab === 'past-papers' ||
    targetTab === 'archive' ||
    targetTab === 'pastpapers'
  ) {
    if (tabBtnOfficial) tabBtnOfficial.click();
  } else if (
    targetTab === 'radar' ||
    targetTab === 'trend' ||
    targetTab === 'matrix' ||
    curView === 'trend-radar' ||
    curView === 'matrix'
  ) {
    if (tabBtnTrend) tabBtnTrend.click();
  }

  contentArea.querySelectorAll('.btn-jump-to-radar').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (tabBtnTrend) tabBtnTrend.click();
      setTimeout(() => {
        const radarTab = document.querySelector('.etm-tab-btn[data-tab="radar"]');
        if (radarTab) radarTab.click();
      }, 150);
    });
  });

  if (window.scrollToTop) window.scrollToTop(true);
  else contentArea.scrollTo({ top: 0, behavior: 'smooth' });
}

export async function renderDigitalReaderView(param) {
  const { renderDigitalReaderView: renderReader } = await import('./digital_textbook_reader.js');
  await renderReader(param);
}

export async function renderReadingView(options = {}) {
  const container = document.getElementById('main-content');
  const unitId = state.selectedUnitId || window.currentUnitId || 'great_war_part2';
  const unitData = state.activeUnitData || {};

  if (['crime_punishment', 'edexcel_medicine', 'migrants_britain', 'warfare_british_society', 'anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'eee', 'spain_new_world', 'british_america', 'american_west', 'gcse_cold_war', 'cme_new', 'russia_soviet_union', 'maos_china', 'weimar_nazi_germany', 'usa'].includes(unitId) || String(unitId || '').startsWith('aqa_') || String(unitId || '').startsWith('ocr_')) {
    if (container) {
      container.innerHTML = `
        <div style="max-width: 780px; margin: 40px auto; padding: 28px; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 12px; text-align: center; font-family: 'Inter', sans-serif; box-shadow: 0 4px 16px rgba(15,23,42,0.06);">
          <div style="font-size: 0.78rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #0284c7; margin-bottom: 8px;">Key Stage 2 &amp; Key Stage 3 Feature</div>
          <h2 style="margin: 0 0 10px 0; font-family: var(--font-display, 'Outfit', 'Inter', sans-serif); font-size: 1.45rem; color: #0f172a;">Guided Reading is Reserved for KS2 &amp; KS3 Units</h2>
          <p style="margin: 0 0 18px 0; color: #475569; font-size: 0.94rem; line-height: 1.6;">GCSE courses already include full 28-page Master Classroom Textbooks, Visual Story Sheets, and Primary Source / Interpretation banks inside every lesson.</p>
          <button type="button" onclick="window.switchView && window.switchView('lessons', '${unitId}')" style="background: #2563eb; color: #ffffff; border: none; font-weight: 700; font-size: 0.88rem; padding: 10px 18px; border-radius: 8px; cursor: pointer;">Back to GCSE Lessons</button>
        </div>
      `;
    }
    return;
  }

  const guidedReadingData = Array.isArray(unitData.guided_reading) ? unitData.guided_reading : [];

  const urlParams = new URLSearchParams(window.location.search);
  const rawLesson = options && options.rawLesson ? options.rawLesson : urlParams.get('lesson');
  let lessonParam = options && options.lessonIndex !== undefined ? options.lessonIndex : null;
  if (lessonParam === null && rawLesson !== null) {
    const parsed = parseInt(rawLesson, 10);
    if (!isNaN(parsed)) {
      // e.g. ?lesson=1 -> index 0
      lessonParam = parsed > 0 ? parsed - 1 : 0;
    }
  }
  const currentLessonIndex = typeof lessonParam === 'number' ? lessonParam : 0;

  import('./guided_reading.js').then(({ initGuidedReadingTask }) => {
    initGuidedReadingTask(container, guidedReadingData, { currentLessonIndex, rawLesson, unitId, unitData });
  });
}

export async function renderMarkingView(options = {}) {
  const container = document.getElementById('main-content');
  const unitId = state.selectedUnitId || window.currentUnitId || 'great_war_part2';
  const unitData = state.activeUnitData || {};

  const { renderDepartmentMarkingBank } = await import('./marking_bank.js');
  renderDepartmentMarkingBank(container, unitId, unitData);
}

