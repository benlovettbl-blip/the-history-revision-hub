/**
 * Main Application Entry Point
 * Coordinates Authentication, Storage, Layout Binding, and Navigation routing.
 */

import {
  initData,
  loadDatabaseIndex,
  ensureUnitLoaded,
  ensureFullDatabaseLoaded,
} from './storage.js';
import { bindEvents } from './layout.js';
import { switchView, initNavigationUI } from './navigation.js';
import { state } from './state.js';
import { initEventDelegation } from './engine/events.js';
import { initSpeech, cancelSpeech } from './engine/speech.js';
import { initGlossaryPopover } from './engine/modals.js';
import * as staffAuthModule from './engine/staff_auth.js';
if (typeof window !== 'undefined') window.__staffAuthModule = staffAuthModule;
import {
  isStaffModeActive,
  getLessonInfographicsSyncLite,
  getLessonInfographicCountLite,
} from './data/unit_runtime_loader.js';
import { syncContextualPostcardsLinks } from './data/postcards_helper.js';
import {
  initSchoolConfig,
  getActiveSchoolSlug,
  applySchoolBrandingAndNavGuards,
  ensureSchoolAccessGate,
  openSchoolCodeModal,
} from './engine/school_config.js';

let _keywordSearchModPromise = null;
function loadKeywordSearchModule() {
  if (!_keywordSearchModPromise) {
    _keywordSearchModPromise = import('./keyword_search.js').then((mod) => {
      if (typeof mod.initKeywordSearch === 'function') {
        mod.initKeywordSearch(state.db, { deferIndex: true });
      }
      if (typeof window !== 'undefined') {
        window.openKeywordSearch = mod.openKeywordSearch;
        window.highlightTargetKeywordInLesson = mod.highlightTargetKeywordInLesson;
      }
      return mod;
    }).catch((err) => {
      _keywordSearchModPromise = null;
      throw err;
    });
  }
  return _keywordSearchModPromise;
}

async function openKeywordSearchLazy(initialQuery = '') {
  const mod = await loadKeywordSearchModule();
  return mod.openKeywordSearch(initialQuery);
}

async function highlightTargetKeywordInLessonLazy(...args) {
  const mod = await loadKeywordSearchModule();
  return mod.highlightTargetKeywordInLesson(...args);
}

async function openSchoolControlsModalLazy(...args) {
  const mod = await import('./school_controls_modal.js');
  if (typeof window !== 'undefined') window.openSchoolControlsModal = mod.openSchoolControlsModal;
  return mod.openSchoolControlsModal(...args);
}

let _infographicViewerPromise = null;
function loadInfographicViewerModule() {
  if (!_infographicViewerPromise) {
    _infographicViewerPromise = import('./infographic_viewer.js').catch((err) => {
      _infographicViewerPromise = null;
      throw err;
    });
  }
  return _infographicViewerPromise;
}

if (typeof window !== 'undefined') {
  if (!window.getLessonInfographicsSync) {
    window.getLessonInfographicsSync = getLessonInfographicsSyncLite;
  }
  if (!window.getLessonInfographicCount) {
    window.getLessonInfographicCount = getLessonInfographicCountLite;
  }
  if (!window.getLessonInfographics) {
    window.getLessonInfographics = async (...args) => {
      const mod = await loadInfographicViewerModule();
      return mod.getLessonInfographics(...args);
    };
  }
  if (!window.getInfographicsManifest) {
    window.getInfographicsManifest = async (...args) => {
      const mod = await loadInfographicViewerModule();
      return mod.getInfographicsManifest(...args);
    };
  }
  if (!window.openInfographicModal) {
    window.openInfographicModal = async (...args) => {
      const mod = await loadInfographicViewerModule();
      return mod.openInfographicModal(...args);
    };
  }
  if (!window.openLessonInfographicModal) {
    window.openLessonInfographicModal = async (...args) => {
      const mod = await loadInfographicViewerModule();
      return mod.openLessonInfographicModal(...args);
    };
  }
  if (!window.openLessonInfographicModalToStep) {
    window.openLessonInfographicModalToStep = async (...args) => {
      const mod = await loadInfographicViewerModule();
      return mod.openLessonInfographicModalToStep(...args);
    };
  }
  if (!window.openLessonInfographicModalToPart) {
    window.openLessonInfographicModalToPart = async (...args) => {
      const mod = await loadInfographicViewerModule();
      return mod.openLessonInfographicModalToPart(...args);
    };
  }
  if (!window.openWritingStudioFromTask) {
    window.openWritingStudioFromTask = async () => {
      const mod = await loadInfographicViewerModule();
      return mod.openLessonInfographicModalToPart(3);
    };
  }
  if (!window.openHistoryStepPlaylist) {
    window.openHistoryStepPlaylist = async (...args) => {
      const mod = await loadInfographicViewerModule();
      return mod.openHistoryStepPlaylist(...args);
    };
  }
  if (!window.openFbeEmpireAtlasModal) {
    window.openFbeEmpireAtlasModal = async (...args) => {
      const mod = await import('./fbe_empire_atlas.js');
      window.openFbeEmpireAtlasModal = mod.openFbeEmpireAtlasModal;
      return mod.openFbeEmpireAtlasModal(...args);
    };
  }
  if (!window.openAwFrontierAtlasModal) {
    window.openAwFrontierAtlasModal = async (...args) => {
      const mod = await import('./aw_frontier_atlas.js');
      window.openAwFrontierAtlasModal = mod.openAwFrontierAtlasModal;
      return mod.openAwFrontierAtlasModal(...args);
    };
  }
  if (!window.openCmeTheaterMapModal) {
    window.openCmeTheaterMapModal = async (...args) => {
      const mod = await import('./cme_theater_map.js');
      window.openCmeTheaterMapModal = mod.openCmeTheaterMapModal;
      return mod.openCmeTheaterMapModal(...args);
    };
  }
  if (!window.openCpBritainAtlasModal) {
    window.openCpBritainAtlasModal = async (...args) => {
      const mod = await import('./cp_britain_whitechapel_atlas.js');
      window.openCpBritainAtlasModal = mod.openCpBritainAtlasModal;
      return mod.openCpBritainAtlasModal(...args);
    };
  }
  if (!window.openKs1CarpetPresenter) {
    window.openKs1CarpetPresenter = async (...args) => {
      const mod = await import('./ks1_carpet_presenter.js');
      window.openKs1CarpetPresenter = mod.openKs1CarpetPresenter;
      return mod.openKs1CarpetPresenter(...args);
    };
  }
}
import {
  resolveUnitIdFromPathname,
  resolveRouteFromPathname,
  resolveReadingPathname,
  resolveEscapeRoomPathname,
  resolveResearchLabPathname,
  resolveUnlistedPathname,
  isSchoolsPathname,
  isPlannerPathname,
  isRecapsPathname,
  isLibraryPathname,
  getLessonSeoSlugList,
} from './data/seo_routes.js';
import { initShareUtilsGlobals, shareCurrentPage } from './engine/share_utils.js';
import { initIosAudioUnlock } from './engine/ios_audio_unlock.js';
import { yieldToMain } from './engine/yield_helper.js';
import { isKs2ActiveContext } from './utils/ks2_mode.js';
import { initMobileAppShell } from './mobile_app_shell.js';
import './mobile_app_shell.css';
import './mobile_revision_tools.css';
import './mobile_media_touch.css';
import './engine/device_privacy_portability.css';
import { initDevicePrivacyPortability } from './engine/device_privacy_portability.js';
import './rapid_map_player.js';
initShareUtilsGlobals();
if (typeof window !== 'undefined') {
  window.__hhModuleBundleEvaluated = true;
}

// Silent one-time cleanup of retired Callsign, PIN, Rankings & online-chess localStorage keys
(function scrubLegacyCallsignStorage() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  const legacyKeys = [
    'hh_pupil_passport_v1',
    'hh_siege_pupil_profile_v2',
    'hh_school_rankings_v1',
    'hh_recall_leaderboard_v1',
    'hh_siege_leaderboard_v2',
    'hh_term_challenge_dismissed_v1',
    'hh_local_xp_caught_up_v1',
    'hh_reading_xp_credited_v1',
    'hh_reading_xp_pending_v1',
    'chess_active_pupil_id',
    'chess_pending_join_v1',
    'chess_active_online_room_v1',
    'chess_guest_device_id_v1',
    'history_chess_club_v5',
    'history_chess_master_archive',
    'history_chess_backup_snapshot',
    'chess_club_v4',
    'chess_club_v3',
    'chess_club_v2',
    'chess_club_v1',
  ];
  for (const k of legacyKeys) {
    try {
      localStorage.removeItem(k);
    } catch (_) {}
  }
})();

if (typeof window !== 'undefined') {
  window.openUnifiedTeacherGuidance = async (...args) => {
    const mod = await import('./engine/teacher_guidance_modal.js');
    window.openUnifiedTeacherGuidance = mod.openUnifiedTeacherGuidance;
    return mod.openUnifiedTeacherGuidance(...args);
  };
  window.hhOpenMuseumCabinet = async (...args) => {
    const isV1 =
      typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('museum') === 'v1';
    if (!isV1 && typeof window.switchView === 'function') {
      const first = args[0];
      const targetUnit =
        typeof first === 'string'
          ? first.trim() || 'ALL'
          : first && typeof first === 'object' && typeof first.unitId === 'string'
            ? first.unitId.trim() || 'ALL'
            : 'ALL';
      return window.switchView('museum', targetUnit);
    }
    const mod = await import('./engine/museum_archive.js');
    return mod.openMuseumCabinetModal(...args);
  };
  window.hhOpenMuseumExhibit = async (...args) => {
    const isV1 =
      typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('museum') === 'v1';
    if (!isV1) {
      const first = args[0];
      const targetId =
        typeof first === 'string'
          ? first.trim()
          : first && typeof first === 'object' && typeof first.exhibitId === 'string'
            ? first.exhibitId.trim()
            : '';
      const targetUnitId =
        first && typeof first === 'object' && typeof first.unitId === 'string'
          ? first.unitId.trim()
          : '';
      const autoPlayAudio = Boolean(first && typeof first === 'object' && first.autoPlayAudio);
      const mod = await import('./engine/museum_v2.js');
      const opts = {};
      if (targetUnitId) opts.unitId = targetUnitId;
      if (autoPlayAudio) opts.autoPlayAudio = true;
      return mod.openMuseumV2Exhibit(targetId, Object.keys(opts).length ? opts : undefined);
    }
    const mod = await import('./engine/museum_archive.js');
    return mod.openMuseumExhibitLightbox(...args);
  };
  window.hhOpenSeeItReal = async ({ venueId = '', unitId = 'ALL' } = {}) => {
    const cleanUnit = String(unitId || 'ALL').trim() || 'ALL';
    if (typeof window.switchView === 'function') {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('view', 'museum');
      nextUrl.searchParams.set('tab', 'uk');
      if (venueId) nextUrl.searchParams.set('venue', String(venueId));
      else nextUrl.searchParams.delete('venue');
      window.history.replaceState(window.history.state || {}, '', nextUrl.toString());
      return window.switchView('museum', cleanUnit);
    }
    const mod = await import('./engine/museum_v2.js');
    return mod.openSeeItRealView({ venueId, unitId: cleanUnit });
  };
  window.hhOpenStepInto = async (placeId = 'ypres', opts = {}) => {
    const mod = await import('./step_into_gallery.js');
    return mod.openStepIntoPlayer(placeId, opts);
  };

  setTimeout(() => {
    import('./engine/study_xp_tracker.js')
      .then((mod) => mod.initStudyXpTracker?.())
      .catch(() => {});
  }, 250);
  window.mountAqaHistoricEnvironment = async (container, config) => {
    const mod = await import('./aqa_historic_environment.js');
    return mod.renderAqaHistoricEnvironmentStudio(container, config);
  };
  window.openAqaHistoricEnvironmentModal = async (config) => {
    const mod = await import('./aqa_historic_environment.js');
    return mod.openAqaHistoricEnvironmentModal(config);
  };
}

function purgeGDPRHistoricalCache() {
  try {
    const PURGE_KEY = 'history_hub_gdpr_cache_purged_v2';
    if (!localStorage.getItem(PURGE_KEY)) {
      if (typeof caches !== 'undefined' && caches.keys) {
        caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
      }
      const keysToRemove = [
        'history_chess_club_v5',
        'history_chess_master_archive',
        'history_chess_backup_snapshot',
        'history_chess_active_session',
        'history_chess_export_history',
        'history_chess_teacher_auth',
        'history_chess_active_players',
      ];
      keysToRemove.forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      });
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && (key.includes('chess') || key.includes('leaderboard'))) {
          try {
            localStorage.removeItem(key);
          } catch (e) {}
        }
      }
      if (typeof sessionStorage !== 'undefined') {
        try {
          const savedPreviewPupil = sessionStorage.getItem('hh_preview_as_pupil');
          sessionStorage.clear();
          if (savedPreviewPupil !== null) {
            sessionStorage.setItem('hh_preview_as_pupil', savedPreviewPupil);
          }
        } catch (e) {}
      }
      if (typeof indexedDB !== 'undefined' && indexedDB.deleteDatabase) {
        try {
          indexedDB.deleteDatabase('HistoryChessDB');
        } catch (e) {}
      }
      if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          for (const r of registrations) r.unregister();
        });
      }
      localStorage.setItem(PURGE_KEY, 'true');
    }
  } catch (err) {
    console.warn('GDPR cache purge notice:', err);
  }
}

export function syncStaffUiState() {
  const active = isStaffModeActive();
  window.isTeacherMode = active;
  const staffVerified =
    typeof staffAuthModule.hasVerifiedStaffSession === 'function' &&
    staffAuthModule.hasVerifiedStaffSession();
  const paramsNow =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
  const isLockedPupilSession =
    (typeof window !== 'undefined' && window.innerWidth < 740) ||
    Boolean(
      paramsNow &&
        (paramsNow.get('locked') === 'true' ||
          (paramsNow.get('mode') || '').toLowerCase() === 'pupil' ||
          paramsNow.get('safeguard') === 'true'),
    );
  let isPreviewPupil = false;
  try {
    isPreviewPupil =
      typeof sessionStorage !== 'undefined' &&
      sessionStorage.getItem('hh_preview_as_pupil') === 'true';
  } catch (e) {}

  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.remove('teacher-mode-active');
    document.body.classList.toggle('staff-mode-active', Boolean(active));
    document.body.classList.toggle('hh-staff-verified', Boolean(staffVerified));
    if (typeof window !== 'undefined') {
      const isNarrow = window.innerWidth < 933;
      document.body.classList.toggle('hh-mobile-pupil-mode', Boolean(isNarrow && !active));
    }
    document.querySelectorAll('.teacher-only-plenary-btn').forEach((btn) => {
      btn.style.display = active ? 'inline-flex' : 'none';
    });
    document.querySelectorAll('.btn-teacher-guidance-launcher').forEach((btn) => {
      btn.style.display = active ? 'inline-flex' : 'none';
    });
    document.querySelectorAll('.hh-staff-only-sticky-btn').forEach((btn) => {
      btn.style.display = active ? 'inline-flex' : 'none';
    });
    document.querySelectorAll('.teacher-only-guidance-drawer').forEach((det) => {
      det.style.display = active ? 'block' : 'none';
    });
    if (typeof window !== 'undefined' && typeof window.refreshTeacherClassesStrip === 'function') {
      window.refreshTeacherClassesStrip();
    }
  }
  try {
    localStorage.removeItem('teacherMode');
  } catch (e) {}

  const unitWorkspace = document.getElementById('sidebar-unit-workspace');
  const inUnit = Boolean(unitWorkspace && unitWorkspace.style.display !== 'none');

  const staffSection = document.getElementById('sidebar-staff-section');
  if (staffSection) {
    if (active && !inUnit) {
      if (!staffSection.querySelector('#sidebar-staff-details')) {
        staffSection.innerHTML = `
          <details id="sidebar-staff-details" class="sidebar-staff-details">
            <summary class="sidebar-staff-summary">
              <span>Faculty &amp; Staff</span>
              <i class="fa-solid fa-chevron-down sidebar-staff-chevron" aria-hidden="true"></i>
            </summary>
            <div class="sidebar-staff-content">
              <div class="sidebar-unit-group-label">Administration</div>
              <div
                class="nav-item"
                id="nav-department-portal"
                onclick="window.switchView('department-portal')"
                style="opacity: 0.92"
              >
                <i class="fa-solid fa-landmark" style="color: #60a5fa" aria-hidden="true"></i>
                <span>Department Portal</span>
              </div>
              <a
                class="nav-item"
                id="nav-praise-postcards"
                href="/praise-postcards/"
                style="opacity: 0.92; text-decoration: none; color: inherit"
              >
                <i class="fa-solid fa-award" style="color: #fbbf24" aria-hidden="true"></i>
                <span>Praise Postcards</span>
              </a>
              <div
                class="nav-item"
                id="nav-homework-studio"
                onclick="window.openHomeworkStudio && window.openHomeworkStudio()"
                style="opacity: 0.92"
              >
                <i class="fa-solid fa-clipboard-list" style="color: #60a5fa" aria-hidden="true"></i>
                <span>Homework Studio</span>
              </div>
              <div
                class="nav-item"
                id="nav-cover-studio"
                onclick="window.openCoverStudio && window.openCoverStudio()"
                style="opacity: 0.92"
              >
                <i class="fa-solid fa-envelope-open-text" style="color: #fbbf24" aria-hidden="true"></i>
                <span>Cover Studio</span>
              </div>
              <div
                id="sidebar-verified-staff-tools"
                style="display: flex; flex-direction: column; gap: 2px"
              ></div>
            </div>
          </details>
        `;
      }
      staffSection.style.display = 'flex';
    } else {
      staffSection.style.display = 'none';
    }
  }

  if (typeof window !== 'undefined' && typeof window.syncSidebarExploreDrawer === 'function') {
    window.syncSidebarExploreDrawer();
  }

  const headerBtn = document.getElementById('btn-cover-modal');
  if (headerBtn) headerBtn.style.display = active ? 'inline-flex' : 'none';
  const copyClassBtn = document.getElementById('btn-copy-class-link');
  if (copyClassBtn) {
    copyClassBtn.style.display = 'inline-flex';
    copyClassBtn.classList.remove('staff-hidden');
    copyClassBtn.title = active
      ? 'Copy or share direct link to this page (includes class pass)'
      : 'Share or copy direct link to this page';
  }
  const sidebarBtn = document.getElementById('nav-cover-generator');
  if (sidebarBtn) sidebarBtn.style.display = active ? 'flex' : 'none';

  const toggleBtn = document.getElementById('btn-sidebar-staff-toggle');
  const headerStaffBtn = document.getElementById('btn-header-staff-toggle');
  const headerStaffIcon = document.getElementById('btn-header-staff-toggle-icon');
  const headerStaffLabel = document.getElementById('btn-header-staff-toggle-label');
  if (toggleBtn) toggleBtn.style.display = 'none';
  if (headerStaffBtn) {
    headerStaffBtn.classList.toggle('is-locked-hidden', Boolean(isLockedPupilSession));
    headerStaffBtn.style.display = isLockedPupilSession ? 'none' : 'inline-flex';
    headerStaffBtn.classList.toggle('is-active', Boolean(active));
    headerStaffBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    headerStaffBtn.title = active
      ? 'Teacher Mode is ON — click to return to Student View'
      : 'Switch to Teacher Mode — unlock Presenter, Teacher Guides & Class QR (no login required)';
    if (headerStaffIcon) {
      headerStaffIcon.className = active ? 'fa-solid fa-check' : 'fa-solid fa-chalkboard-user';
    }
    if (headerStaffLabel) {
      headerStaffLabel.textContent = 'Teacher Mode';
    }
  }
  if (typeof document !== 'undefined') {
    const isFullWidthNow = document.body?.classList?.contains('lesson-full-width');
    document.querySelectorAll('.btn-fullwidth-toggle .fw-btn-label').forEach((lbl) => {
      lbl.textContent = isFullWidthNow ? 'Exit Focus' : active ? 'Present' : 'Focus';
    });
  }

  const teacherToolsWrap = document.getElementById('header-teacher-tools-wrap');
  if (teacherToolsWrap) {
    teacherToolsWrap.style.display = active && !isLockedPupilSession ? 'inline-flex' : 'none';
  }
  const hwStudioHeaderBtn = document.getElementById('btn-header-homework-studio');
  if (hwStudioHeaderBtn) {
    hwStudioHeaderBtn.style.display = staffVerified ? 'inline-flex' : 'none';
  }
  const coverStudioHeaderBtn = document.getElementById('btn-header-cover-studio');
  if (coverStudioHeaderBtn) {
    coverStudioHeaderBtn.style.display = staffVerified ? 'inline-flex' : 'none';
  }
  const verifiedStaffMount = document.getElementById('sidebar-verified-staff-tools');
  if (verifiedStaffMount) {
    if (staffVerified) {
      if (!verifiedStaffMount.querySelector('#nav-school-controls')) {
        verifiedStaffMount.innerHTML = `
          <div class="nav-item" id="nav-school-controls" onclick="window.openSchoolControlsModal && window.openSchoolControlsModal()" style="opacity: 0.92">
            <i class="fa-solid fa-sliders" style="color: #34d399"></i>
            <span>School Controls</span>
          </div>
          <div class="nav-item" id="nav-competitions" onclick="window.switchView('competitions')" style="opacity: 0.92">
            <i class="fa-solid fa-trophy" style="color: #fbbf24"></i>
            <span>Competitions &amp; Awards</span>
          </div>
        `;
      }
    } else if (!verifiedStaffMount.querySelector('#nav-sidebar-staff-login')) {
      verifiedStaffMount.innerHTML = `
        <div class="nav-item" id="nav-sidebar-staff-login" onclick="window.toggleVerifiedStaffLogin && window.toggleVerifiedStaffLogin()" style="opacity: 0.78">
          <i class="fa-solid fa-lock" style="color: #94a3b8"></i>
          <span>Staff Login</span>
        </div>
      `;
    }
  }
  if (typeof applySchoolBrandingAndNavGuards === 'function') {
    applySchoolBrandingAndNavGuards();
  }
  const staffAuthBtn = document.getElementById('btn-header-staff-auth');
  const staffAuthIcon = document.getElementById('btn-header-staff-auth-icon');
  const staffAuthLabel = document.getElementById('btn-header-staff-auth-label');
  if (staffAuthBtn) {
    if (staffVerified) {
      staffAuthBtn.style.display = 'inline-flex';
      staffAuthBtn.title = 'Signed in as Staff — click to sign out';
      staffAuthBtn.setAttribute('aria-label', 'Signed in as Staff — click to sign out');
      staffAuthBtn.style.borderColor = 'rgba(16, 185, 129, 0.5)';
      staffAuthBtn.style.color = '#047857';
      staffAuthBtn.style.background = 'rgba(236, 253, 245, 0.9)';
      staffAuthBtn.style.opacity = '1';
      staffAuthBtn.style.padding = '';
      if (staffAuthIcon) staffAuthIcon.className = 'fa-solid fa-lock-open';
      if (staffAuthLabel) {
        staffAuthLabel.style.display = '';
        staffAuthLabel.textContent = 'Staff';
      }
    } else {
      staffAuthBtn.style.display = 'none';
      staffAuthBtn.title = 'Staff Login — Unlock Homework Studio & Teacher Diary';
      staffAuthBtn.setAttribute('aria-label', 'Staff Login');
      staffAuthBtn.style.borderColor = 'transparent';
      staffAuthBtn.style.color = '#94a3b8';
      staffAuthBtn.style.background = 'transparent';
      staffAuthBtn.style.opacity = '0.65';
      staffAuthBtn.style.padding = '6px 8px';
      if (staffAuthIcon) staffAuthIcon.className = 'fa-solid fa-lock';
      if (staffAuthLabel) {
        staffAuthLabel.style.display = 'none';
        staffAuthLabel.textContent = 'Staff';
      }
    }
  }
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.btn-fullwidth-staff-toggle').forEach((b) => {
      b.style.display = 'none';
    });
  }
  applySchoolBrandingAndNavGuards();
  const activeUnitCtx =
    (typeof state !== 'undefined' && state?.currentView && !['dashboard', 'profile', 'schools', 'planner', 'recaps', 'escape-rooms', 'research-labs', 'department-portal', 'curriculum', 'library', 'museum', 'masterpiece', 'step-into', 'competitions'].includes(state.currentView)
      ? state.selectedUnitId || window.currentUnitId
      : null);
  syncContextualPostcardsLinks(activeUnitCtx || null);
}

if (typeof window !== 'undefined' && !window.__hhStaffResizeBound) {
  window.__hhStaffResizeBound = true;
  let lastWasDesktop = window.innerWidth >= 740;
  window.addEventListener('resize', () => {
    const nowDesktop = window.innerWidth >= 740;
    if (nowDesktop !== lastWasDesktop) {
      lastWasDesktop = nowDesktop;
      syncStaffUiState();
    }
  });
}

export function promptStaffUnlock() {
  const isLocal =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (
    isLocal &&
    typeof sessionStorage !== 'undefined' &&
    sessionStorage.getItem('hh_preview_as_pupil') === 'true'
  ) {
    sessionStorage.removeItem('hh_preview_as_pupil');
    window.isTeacherMode = true;
    syncStaffUiState();
    return true;
  }

  const code = prompt('History Department Staff Login — Enter Passkey:');
  const { verifyStaffPasskeySync } = window.__staffAuthModule || {};
  if (code && typeof verifyStaffPasskeySync === 'function' && verifyStaffPasskeySync(code)) {
    localStorage.setItem('history_hub_teacher_mode', 'true');
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('hh_preview_as_pupil');
    }
    window.isTeacherMode = true;
    syncStaffUiState();
    return true;
  }
  if (code !== null) {
    alert('Staff passkey not recognised.');
  }
  return false;
}

export function toggleGlobalStaffMode() {
  const refreshCurrent = () => {
    const curView = (window.state && window.state.currentView) || 'dashboard';
    const curUnit = (window.state && window.state.selectedUnitId) || window.currentUnitId;
    if (!isStaffModeActive() && (curView === 'department-portal' || curView === 'curriculum')) {
      switchView('dashboard');
      return;
    }
    if (curView === 'lessons' && curUnit) {
      if (typeof window.currentLessonIndex === 'number' && window.currentLessonIndex >= 0 && typeof window.viewLessonDetail === 'function') {
        window.viewLessonDetail(window.currentLessonIndex);
      } else {
        switchView('lessons', curUnit);
      }
    } else if (curView === 'mock-exams' && curUnit) {
      switchView('mock-exams', curUnit);
    }
  };

  if (isStaffModeActive()) {
    try {
      localStorage.removeItem('hh_teacher_view_v1');
    } catch (e) {}
    const hasAdminSession =
      typeof staffAuthModule.hasVerifiedStaffSession === 'function' &&
      staffAuthModule.hasVerifiedStaffSession();
    if (hasAdminSession && typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.setItem('hh_preview_as_pupil', 'true');
      } catch (e) {}
    }
    window.isTeacherMode = false;
    syncStaffUiState();
    refreshCurrent();
    if (typeof window !== 'undefined' && typeof window.showMobileShellToast === 'function') {
      window.showMobileShellToast('Student View — clean distraction-free layout');
    }
  } else {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('hh_preview_as_pupil');
      }
      localStorage.setItem('hh_teacher_view_v1', 'true');
    } catch (e) {}
    window.isTeacherMode = true;
    syncStaffUiState();
    refreshCurrent();
    if (typeof window !== 'undefined' && typeof window.showMobileShellToast === 'function') {
      window.showMobileShellToast('Teacher Mode ON — guides, presenter & class QR unlocked');
    }
  }
}

if (typeof window !== 'undefined') {
  window.syncStaffUiState = syncStaffUiState;
  window.promptStaffUnlock = promptStaffUnlock;
  window.toggleGlobalStaffMode = toggleGlobalStaffMode;
}

if (typeof window !== 'undefined') {
  window.copyStaffClassLink = function (btnEl) {
    return shareCurrentPage(btnEl);
  };
}

function stripLegacyPupilSeedParams() {
  try {
    if (typeof window === 'undefined' || !window.history || !window.history.replaceState) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('s') || params.has('access') || params.has('_r')) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('s');
      cleanUrl.searchParams.delete('access');
      cleanUrl.searchParams.delete('_r');
      window.history.replaceState(window.history.state || {}, '', cleanUrl);
    }
  } catch (e) {}
}

export function initTeacherMode() {
  try {
    window.isTeacherMode = isStaffModeActive();

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncStaffUiState);
    } else {
      syncStaffUiState();
    }

    // Keyboard shortcut for staff: Ctrl + Shift + C or Ctrl + Shift + T
    window.addEventListener('keydown', (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        (e.key === 'C' || e.key === 'c' || e.key === 'T' || e.key === 't')
      ) {
        e.preventDefault();
        if (staffAuthModule.hasVerifiedStaffSession()) {
          if (typeof window.openCoverStudio === 'function') {
            window.openCoverStudio();
          }
        } else if (typeof window.toggleVerifiedStaffLogin === 'function') {
          window.toggleVerifiedStaffLogin();
        }
      }
    });
  } catch (err) {
    console.warn('Teacher mode initialization warning:', err);
  }
}

const bootHistoryHubApp = async () => {
  if (typeof window !== 'undefined') {
    if (window.__hhMainAppBooted) return;
    window.__hhMainAppBooted = true;
  }
  // Execute GDPR cache, storage, and service worker scrub
  purgeGDPRHistoricalCache();

  // Bind global helper routing BEFORE mounting navigation / mobile bottom bar
  window.switchView = switchView;
  window.state = state;
  window.openSchoolControlsModal = openSchoolControlsModalLazy;
  window.openSchoolCodeModal = openSchoolCodeModal;

  // Initialize iOS audio session & UI subscribers
  initIosAudioUnlock();
  initNavigationUI();
  initEventDelegation();
  initSpeech();
  initGlossaryPopover();
  initTeacherMode();
  stripLegacyPupilSeedParams();

  initData();

  // Load ~5 KB course index immediately (plus target unit JSON & lesson renderer in parallel on direct unit/reading URLs)
  const bootUrlParams = new URLSearchParams(window.location.search);
  const preseededReadingRoute =
    typeof window !== 'undefined' && window.__initialReadingRoute
      ? window.__initialReadingRoute
      : null;
  const rawBootUnit =
    bootUrlParams.get('unit') ||
    (preseededReadingRoute && preseededReadingRoute.unitId) ||
    resolveUnitIdFromPathname(window.location.pathname);
  const rawBootUnitBase = rawBootUnit ? String(rawBootUnit).split(':')[0] : null;
  const bootTargetUnit =
    rawBootUnitBase && rawBootUnitBase.toLowerCase() !== 'all' ? rawBootUnitBase : null;

  const activeBootSchoolSlug = getActiveSchoolSlug();
  const shouldBlockOnSchoolConfig = activeBootSchoolSlug && activeBootSchoolSlug !== 'default';
  if (!shouldBlockOnSchoolConfig) {
    initSchoolConfig('default')
      .then((cfg) => {
        applySchoolBrandingAndNavGuards();
        ensureSchoolAccessGate();
        if (Array.isArray(cfg?.enabledUnits) && state.currentView === 'dashboard') {
          switchView('dashboard', null, true, { skipTransition: true });
        }
      })
      .catch(() => {});
  }

  await Promise.all([
    shouldBlockOnSchoolConfig ? initSchoolConfig(activeBootSchoolSlug) : Promise.resolve(),
    loadDatabaseIndex(),
    bootTargetUnit ? ensureUnitLoaded(bootTargetUnit) : Promise.resolve(),
    bootTargetUnit ? import('./engine/lesson_renderer.js') : Promise.resolve(),
    String(bootTargetUnit || '').startsWith('ks2_') && isStaffModeActive()
      ? import('./engine/ks2_guidance.js')
      : Promise.resolve(),
    String(bootTargetUnit || '').startsWith('ocr_')
      ? import('./ocr_prescribed_sources_vault.js')
      : Promise.resolve(),
  ]);

  applySchoolBrandingAndNavGuards();
  ensureSchoolAccessGate();

  // Register Ctrl+K / '/' search shortcut lazily so keyword_search.js loads only on first use
  window.openKeywordSearch = openKeywordSearchLazy;
  window.highlightTargetKeywordInLesson = highlightTargetKeywordInLessonLazy;
  if (!window.__hhLazySearchHotkeyBound) {
    window.__hhLazySearchHotkeyBound = true;
    document.addEventListener('keydown', (e) => {
      if (window.__hhKeywordSearchLoaded) return;
      if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        openKeywordSearchLazy();
      } else if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '') &&
        !document.activeElement?.isContentEditable
      ) {
        e.preventDefault();
        openKeywordSearchLazy();
      }
    });
  }

  bindEvents();
  await initDevicePrivacyPortability();

  // Set default theme styling active button state
  const currentTheme = state.theme || 'desert';
  const themeBtn = document.querySelector(`.theme-btn[data-theme="${currentTheme}"]`);
  if (themeBtn) {
    themeBtn.classList.add('active');
  }

  // Load view based on URL or fallback to dashboard
  const urlParams = new URLSearchParams(window.location.search);
  const isLockedBoot =
    urlParams.get('locked') === 'true' ||
    urlParams.get('mode') === 'pupil' ||
    urlParams.get('safeguard') === 'true';
  const rawBootPortal = String(urlParams.get('portal') || '').toLowerCase();
  const isPrimaryPortalBoot = rawBootPortal === 'ks1' || rawBootPortal === 'ks2';
  if (isPrimaryPortalBoot) {
    try {
      sessionStorage.setItem('hh_portal', rawBootPortal);
    } catch (e) {}
  }
  const isLibraryKs2Boot =
    isLibraryPathname(window.location.pathname) &&
    String(urlParams.get('portal') || urlParams.get('stage') || '').toLowerCase() === 'ks2';
  if (!isLockedBoot && !isLibraryKs2Boot && !isPrimaryPortalBoot && urlParams.has('portal')) {
    urlParams.delete('portal');
    try {
      const cleanedBootUrl = new URL(window.location.href);
      cleanedBootUrl.searchParams.delete('portal');
      if ((cleanedBootUrl.searchParams.get('view') || 'dashboard') === 'dashboard') {
        cleanedBootUrl.searchParams.delete('stage');
        urlParams.delete('stage');
      }
      window.history.replaceState(window.history.state || {}, '', cleanedBootUrl);
    } catch (e) {}
  }
  const pathReadingRoute = resolveReadingPathname(window.location.pathname, state.db);
  if (pathReadingRoute && pathReadingRoute.unitId && pathReadingRoute.unitId !== bootTargetUnit) {
    await ensureUnitLoaded(pathReadingRoute.unitId);
  }
  const pathEscapeRoute = resolveEscapeRoomPathname(window.location.pathname);
  const pathResearchLabRoute = pathEscapeRoute
    ? null
    : resolveResearchLabPathname(window.location.pathname);
  const pathRoute =
    pathEscapeRoute || pathReadingRoute || pathResearchLabRoute
      ? null
      : resolveRouteFromPathname(window.location.pathname);
  const pathUnit = pathEscapeRoute?.item
    ? pathEscapeRoute.item.defaultUnitId
    : pathReadingRoute
      ? pathReadingRoute.unitId
      : pathRoute
        ? pathRoute.unitId
        : resolveUnitIdFromPathname(window.location.pathname);
  const pathLessonSlug = pathReadingRoute
    ? String((pathReadingRoute.readingIndex || 0) + 1)
    : pathRoute
      ? pathRoute.lessonSlug
      : null;
  const pathIsSchools = isSchoolsPathname(window.location.pathname);
  const pathIsPlanner = isPlannerPathname(window.location.pathname);
  const pathIsRecaps = isRecapsPathname(window.location.pathname);
  const pathIsLibrary = !pathReadingRoute && isLibraryPathname(window.location.pathname);
  const pathStepIntoMatch = String(window.location.pathname || '').match(/^\/step-into(?:\/([^/]+))?\/?$/i);
  const pathStepIntoPlace = pathStepIntoMatch ? (pathStepIntoMatch[1] || '').trim().toLowerCase() : null;
  const pathUnlistedView = resolveUnlistedPathname(window.location.pathname);
  let view =
    urlParams.get('view') ||
    (pathEscapeRoute
      ? pathEscapeRoute.isGallery
        ? 'escape-rooms'
        : 'arcade'
      : pathResearchLabRoute
        ? 'research-labs'
        : pathReadingRoute
          ? 'reading'
          : pathIsLibrary
            ? 'library'
            : pathStepIntoMatch
              ? 'step-into'
              : pathIsPlanner
                ? 'planner'
                : pathIsRecaps
                  ? 'recaps'
                  : pathIsSchools
                    ? 'schools'
                    : pathUnlistedView || null);
  let unit = urlParams.get('unit') || pathUnit;
  const initialArcadeGame = urlParams.get('game') || (pathEscapeRoute?.item ? pathEscapeRoute.item.id : null);
  const initialLesson = urlParams.get('lesson') ?? pathLessonSlug;

  // Comprehensive view alias normalization for QR codes, links, and direct URLs
  const normalizeViewAndUnit = (v, u) => {
    let normView = (v || '').toLowerCase().trim();
    let normUnit = u;

    if (
      normView === 'schools' ||
      normView === 'for-schools' ||
      normView === 'for_schools' ||
      normView === 'departments' ||
      normView === 'for-departments'
    ) {
      normView = 'schools';
      normUnit = null;
    } else if (
      normView === 'planner' ||
      normView === 'ks3-planner' ||
      normView === 'curriculum-planner' ||
      normView === 'ks3-gcse-planner'
    ) {
      normView = 'planner';
      normUnit = null;
    } else if (
      normView === 'recaps' ||
      normView === '1-min-recaps' ||
      normView === 'hide-and-blurt' ||
      normView === 'rapid-recaps'
    ) {
      normView = 'recaps';
      normUnit = null;
    } else if (
      normView === 'escape-rooms' ||
      normView === 'escape-room' ||
      normView === 'escape_rooms' ||
      normView === 'missions' ||
      normView === 'history-escape-rooms'
    ) {
      normView = 'escape-rooms';
      normUnit = null;
    } else if (
      normView === 'research-labs' ||
      normView === 'research_labs' ||
      normView === 'research-lab' ||
      normView === 'evidence-audit' ||
      normView === 'evidence_audit' ||
      normView === 'catch-the-ai' ||
      normView === 'historians-cut' ||
      normView === 'historians_cut' ||
      normView === 'cross-archive' ||
      normView === 'cross_archive' ||
      normView === 'cross-archive-explorer'
    ) {
      normView = 'research-labs';
      normUnit = null;
    } else if (
      normView === 'library' ||
      normView === 'reading-room' ||
      normView === 'reading_room' ||
      normView === 'bookshelf' ||
      normView === 'stories'
    ) {
      normView = 'library';
      normUnit = null;
    } else if (
      normView === 'museum' ||
      normView === 'artifacts' ||
      normView === 'artefacts' ||
      normView === 'museum-archive'
    ) {
      normView = 'museum';
      normUnit = normUnit || 'ALL';
    } else if (normView === 'usa' || normView === 'gcse_usa' || normView === 'gcse_usa_1954_1975') {
      normView = 'lessons';
      normUnit = 'usa';
    } else if (
      normView === 'quiz' ||
      normView === 'quizzes' ||
      normView === 'quizzing' ||
      normView === 'interactive_quiz' ||
      normView === 'interactive-quiz' ||
      normView === 'interactive' ||
      normView === 'retrieval' ||
      normView === 'practice-quizzes' ||
      normView === 'practice_quizzes'
    ) {
      normView = 'interactive';
      normUnit = normUnit || 'great_war_part2';
    } else if (
      normView === 'reading' ||
      normView === 'guided-reading' ||
      normView === 'guided_reading' ||
      normView === 'literary' ||
      normView === 'audio'
    ) {
      normView = 'reading';
      normUnit = normUnit || 'great_war_part2';
    } else if (
      normView === 'marking' ||
      normView === 'answers' ||
      normView === 'marking-bank' ||
      normView === 'marking_bank' ||
      normView === 'self-check' ||
      normView === 'self_check'
    ) {
      normView = 'marking';
      normUnit = normUnit || 'great_war_part2';
    } else if (
      normView === 'booklets' ||
      normView === 'workbooks' ||
      normView === 'workbook' ||
      normView === 'pdf' ||
      normView === 'pdfs' ||
      normView === 'textbook' ||
      normView === 'textbooks'
    ) {
      normView = 'booklet';
    } else if (normView === 'lesson' || normView === 'lessons' || normView === 'unit') {
      normView = 'lessons';
      normUnit = normUnit || 'great_war_part2';
    } else if (
      normView === 'trend-radar' ||
      normView === 'matrix' ||
      normView === 'exam-matrix' ||
      normView === 'mock-review' ||
      normView === 'mock_review' ||
      normView === 'mock-feedback'
    ) {
      normView = 'mock-exams';
    } else if (
      normView === 'exam' ||
      normView === 'exam-trainer' ||
      normView === 'exam_trainer' ||
      normView === 'mobile-exam'
    ) {
      normView = 'exam-trainer';
      normUnit = normUnit || 'cme_new';
    } else if (normView === 'department' || normView === 'department_portal' || normView === 'portal') {
      normView = 'department-portal';
    } else if (normView === 'curriculum_map' || normView === 'curriculum') {
      normView = 'curriculum';
    } else if (normView === 'arena' || normView === 'competitions' || normView === 'competitions_zone') {
      normView = 'competitions';
    } else if (
      normView === 'rankings' ||
      normView === 'school-rankings' ||
      normView === 'school_rankings' ||
      normView === 'leaderboard' ||
      normView === 'house-cup' ||
      normView === 'house_cup'
    ) {
      normView = 'dashboard';
      normUnit = null;
    } else if (
      normView === 'revision_guides' ||
      normView === 'revision-guides' ||
      normView === 'exam_technique' ||
      normView === 'exam-technique'
    ) {
      normView = 'curriculum';
    } else if (normView === 'gallery') {
      normView = 'masterpiece';
    } else if (
      normView === 'step-into' ||
      normView === 'step_into' ||
      normView === 'stepinto' ||
      normView === 'places'
    ) {
      normView = 'step-into';
      normUnit = null;
    } else if (normView === 'mind-map' || normView === 'mind_map' || normView === 'mindmap') {
      normView = 'mindmap';
      normUnit = normUnit || 'cme_new';
    } else if (normView === 'textbook-reader') {
      normView = 'reader';
    } else if (
      normView === 'homework-studio' ||
      normView === 'homework_studio' ||
      normView === 'homework' ||
      normView === 'hw'
    ) {
      normView = 'homework-studio';
      normUnit = null;
    } else if (
      normView === 'cinema' ||
      normView === 'playlist' ||
      normView === 'quick-stories' ||
      normView === 'quick_stories'
    ) {
      normView = 'lessons';
    } else if (!normView && normUnit) {
      normView = 'lessons';
    } else if (!normView) {
      normView = 'dashboard';
    }

    return { view: normView, unit: normUnit };
  };

  const initialRawView = (view || '').toLowerCase().trim();
  const wantsCinemaDrawer =
    ['cinema', 'playlist', 'quick-stories', 'quick_stories'].includes(initialRawView) ||
    urlParams.get('playlist') === '1';
  const initialNorm = normalizeViewAndUnit(view, unit);
  view = initialNorm.view;
  unit = initialNorm.unit;

  // Seed the initial history state so e.state is never null on popstate back to initial landing
  if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
    try {
      window.history.replaceState(
        {
          view: view,
          unit: unit,
          lessonIndex:
            initialLesson !== null && !isNaN(parseInt(initialLesson, 10))
              ? parseInt(initialLesson, 10)
              : undefined,
          scrollY: window.scrollY || 0,
        },
        '',
        window.location.href,
      );
    } catch (err) {}
  }

  // Global draft preservation flush before navigation or page unload
  const flushDraftState = () => {
    try {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.classList?.contains('student-answer-input') ||
          activeEl.classList?.contains('student-task-input') ||
          activeEl.id === 'epz-user-answer' ||
          activeEl.classList?.contains('form-control'))
      ) {
        const key = activeEl.dataset.draftKey || activeEl.id;
        if (key && activeEl.value) {
          localStorage.setItem(key, activeEl.value);
        }
      }
    } catch (err) {}
  };
  window.__hhFlushDraftState = flushDraftState;
  window.addEventListener('beforeunload', () => {
    cancelSpeech();
    flushDraftState();
  });

  // Shared URL lesson resolver (supports slugs like 'kt1.1-end-of-mandate', 'intro', hasLessonZero-aware numbers, IDs & aliases)
  const resolveLessonTarget = (paramLesson, unitData) => {
    if (!unitData || !Array.isArray(unitData.lessons) || unitData.lessons.length === 0) {
      return { index: -1, lesson: null, id: null };
    }
    if (paramLesson !== null && paramLesson !== undefined && String(paramLesson).trim() !== '') {
      const rawStr = String(paramLesson).trim();
      const hasLessonZero = Boolean(
        unitData.lessons[0] &&
          (unitData.lessons[0].id === 'lesson_0' ||
            (unitData.lessons[0].title && unitData.lessons[0].title.includes('KT 1.0'))),
      );
      if (rawStr.toLowerCase() === 'intro' && hasLessonZero) {
        return { index: 0, lesson: unitData.lessons[0], id: unitData.lessons[0].id };
      }
      // 1. Pure numeric index handling (hasLessonZero-aware)
      if (/^\d+$/.test(rawStr)) {
        const num = parseInt(rawStr, 10);
        const idx = hasLessonZero
          ? num >= 0 && num < unitData.lessons.length
            ? num
            : -1
          : num >= 1 && num <= unitData.lessons.length
            ? num - 1
            : num === 0
              ? 0
              : -1;
        if (idx !== -1 && unitData.lessons[idx]) {
          return { index: idx, lesson: unitData.lessons[idx], id: unitData.lessons[idx].id };
        }
      }
      // 2. Direct exact ID, readable slug, computed SEO slug, or alias_ids match
      const lowerRaw = rawStr.toLowerCase();
      const computedSeoSlugs = getLessonSeoSlugList(unitData.lessons);
      let idx = unitData.lessons.findIndex(
        (l, lIdx) =>
          computedSeoSlugs[lIdx] === lowerRaw ||
          (l.id && l.id.toLowerCase() === lowerRaw) ||
          (l.slug && l.slug.toLowerCase() === lowerRaw) ||
          (Array.isArray(l.alias_ids) &&
            l.alias_ids.some((a) => String(a).toLowerCase() === lowerRaw)),
      );
      if (idx !== -1) {
        return { index: idx, lesson: unitData.lessons[idx], id: unitData.lessons[idx].id };
      }
      // 3. Match by lesson number in ID prefix: e.g. 'lesson_2_trenches' or 'lesson_2'
      const numMatch = rawStr.match(/lesson[_-]?(\d+)/i) || rawStr.match(/^enquiry[_-]?(\d+)/i);
      if (numMatch) {
        const targetNum = parseInt(numMatch[1], 10);
        idx = unitData.lessons.findIndex(
          (l) =>
            l.id &&
            (l.id.toLowerCase().startsWith(`lesson_${targetNum}_`) ||
              l.id.toLowerCase() === `lesson_${targetNum}`),
        );
        if (idx !== -1) {
          return { index: idx, lesson: unitData.lessons[idx], id: unitData.lessons[idx].id };
        }
        const fallbackIdx = hasLessonZero ? targetNum : targetNum - 1;
        if (fallbackIdx >= 0 && fallbackIdx < unitData.lessons.length && unitData.lessons[fallbackIdx]) {
          return {
            index: fallbackIdx,
            lesson: unitData.lessons[fallbackIdx],
            id: unitData.lessons[fallbackIdx].id,
          };
        }
      }
      // 4. Substring / partial match on ID or slug
      idx = unitData.lessons.findIndex(
        (l) =>
          (l.id &&
            (l.id.toLowerCase().includes(lowerRaw) || lowerRaw.includes(l.id.toLowerCase()))) ||
          (l.slug &&
            (l.slug.toLowerCase().includes(lowerRaw) || lowerRaw.includes(l.slug.toLowerCase()))),
      );
      if (idx !== -1) {
        return { index: idx, lesson: unitData.lessons[idx], id: unitData.lessons[idx].id };
      }
      // 5. Title match
      idx = unitData.lessons.findIndex(
        (l) => l.title && l.title.toLowerCase().includes(lowerRaw),
      );
      if (idx !== -1) {
        return { index: idx, lesson: unitData.lessons[idx], id: unitData.lessons[idx].id };
      }
    }
    return { index: -1, lesson: null, id: null };
  };

  const eqParam = urlParams.get('eq');
  if (eqParam && unit && (!urlParams.get('view') || view === 'lessons' || view === 'exam-trainer')) {
    const unitDataForEq =
      window.currentUnitData ||
      (window.appStore && window.appStore.state && window.appStore.state.activeUnitData) ||
      (typeof window.getUnitData === 'function' ? window.getUnitData(unit) : null);
    const resolvedEqLesson = initialLesson !== null ? resolveLessonTarget(initialLesson, unitDataForEq) : { index: -1 };
    const eqNum = Math.max(1, parseInt(eqParam, 10) || 1);
    await switchView('exam-trainer', unit, true, {
      lessonIndex: resolvedEqLesson.index >= 0 ? resolvedEqLesson.index : undefined,
      questionNum: eqNum,
    });
  } else if (view === 'reader' && unit) {
    const bookBoot = urlParams.get('book');
    const readerBootSpec =
      String(unit).includes(':') || !bookBoot ? unit : `${unit}:${bookBoot}`;
    await switchView('reader', readerBootSpec, true);
  } else if (view === 'reading' && unit && initialLesson !== null) {
    const parsedReadingNum = parseInt(String(initialLesson), 10);
    await switchView('reading', unit, true, {
      rawLesson: initialLesson,
      lessonIndex: !isNaN(parsedReadingNum) && parsedReadingNum >= 1 ? parsedReadingNum - 1 : undefined,
    });
  } else if (view === 'arcade') {
    await switchView('arcade', unit, true, {
      ...(initialArcadeGame ? { game: initialArcadeGame } : {}),
      lessonScope: urlParams.get('arcadeLesson') || 'all',
    });
  } else if (view === 'research-labs') {
    const rawLab =
      urlParams.get('lab') ||
      pathResearchLabRoute?.labSlug ||
      (initialRawView === 'historians-cut' || initialRawView === 'historians_cut'
        ? 'historians-cut'
        : initialRawView === 'cross-archive' ||
            initialRawView === 'cross_archive' ||
            initialRawView === 'cross-archive-explorer'
          ? 'cross-archive'
          : '');
    const rawCase = (urlParams.get('case') || '').trim();
    await switchView('research-labs', null, true, {
      lab: rawLab,
      caseId: rawCase,
      fromUrlBoot: Boolean(rawCase),
    });
  } else if (view === 'library') {
    const rawPortal = String(urlParams.get('portal') || urlParams.get('stage') || '').toLowerCase();
    if (rawPortal === 'ks2') {
      try {
        sessionStorage.setItem('hh_portal', 'ks2');
      } catch (_) {}
    }
    await switchView('library', null, true, {
      mode: urlParams.get('tab') || '',
      ks: rawPortal === 'ks2' ? 'KS2' : urlParams.get('ks') || '',
      era: urlParams.get('era') || '',
    });
  } else if (view === 'step-into') {
    const rawPlace = (urlParams.get('place') || pathStepIntoPlace || '').trim().toLowerCase();
    const rawStand = urlParams.get('stand');
    const parsedStand = rawStand !== null && rawStand !== '' ? parseInt(rawStand, 10) : null;
    const isKs1ShareRoute = rawPlace === 'london_1666' || String(urlParams.get('portal') || urlParams.get('stage') || '').toLowerCase() === 'ks1';
    if (isKs1ShareRoute && rawPlace === 'london_1666') {
      try {
        sessionStorage.setItem('hh_portal', 'ks1');
      } catch (_) {}
    }
    await switchView('step-into', null, true, {
      place: rawPlace || null,
      standIdx: Number.isInteger(parsedStand) ? parsedStand : null,
      ...(isKs1ShareRoute ? { ks1Only: true } : {}),
    });
  } else if (['mock-review', 'mock_review', 'mock-feedback'].includes(initialRawView)) {
    await switchView(view, unit, true, { initialTab: 'review' });
  } else if (view === 'lessons' && initialLesson !== null && !eqParam) {
    const preloadedUnitData =
      (unit && state.db && state.db[unit] && (state.db[unit].data || state.db[unit])) ||
      window.currentUnitData ||
      (window.appStore && window.appStore.state && window.appStore.state.activeUnitData) ||
      null;
    const preResolved = resolveLessonTarget(initialLesson, preloadedUnitData);
    await switchView('lessons', unit, true, {
      ...(wantsCinemaDrawer ? { openCinemaDrawer: true } : {}),
      ...(preResolved.index >= 0 ? { lessonIndex: preResolved.index } : {}),
    });
  } else if (wantsCinemaDrawer && view === 'lessons' && unit) {
    await switchView(view, unit, true, { openCinemaDrawer: true });
  } else {
    await switchView(view, unit, true);
  }

  if (view === 'lessons' && initialLesson !== null && !eqParam) {
    const unitDataObj =
      window.currentUnitData ||
      (window.appStore && window.appStore.state && window.appStore.state.activeUnitData) ||
      (typeof window.getUnitData === 'function' ? window.getUnitData(unit) : null);
    const resolved = resolveLessonTarget(initialLesson, unitDataObj);
    if (resolved.index !== -1) {
      if (window.currentLessonIndex !== resolved.index) {
        if (typeof window.viewLessonDetail === 'function') {
          await window.viewLessonDetail(resolved.index, null, true);
        } else if (typeof window.renderLessonByIndex === 'function') {
          await window.renderLessonByIndex(resolved.index, true);
        }
      }
      try {
        window.history.replaceState(
          {
            ...(window.history.state || {}),
            view: 'lessons',
            unit: unit,
            lessonIndex: resolved.index,
          },
          '',
          window.location.href,
        );
      } catch (err) {}
      if (typeof window.updateHeaderBackBtn === 'function') {
        window.updateHeaderBackBtn('lessons');
      }
      const stageParam = urlParams.get('stage');
      if (stageParam && typeof window.jumpToNarrativeBlock === 'function') {
        try {
          const cleanStageUrl = new URL(window.location.href);
          cleanStageUrl.searchParams.delete('stage');
          window.history.replaceState(window.history.state || {}, '', cleanStageUrl);
        } catch (e) {}
        setTimeout(() => {
          window.jumpToNarrativeBlock(stageParam);
        }, 220);
      }
      if (
        (urlParams.get('q') ||
          urlParams.get('eq') ||
          urlParams.get('task') ||
          urlParams.get('section')) &&
        typeof window.runPendingQuestionDeepLink === 'function'
      ) {
        setTimeout(() => {
          window.runPendingQuestionDeepLink();
        }, 240);
      }
    }
  }

  // Direct Fullscreen Mobile QR Quiz Experience
  const quizParam = (urlParams.get('quiz') || '').toLowerCase();
  const isQuizRequested =
    quizParam === 'true' ||
    quizParam === '1' ||
    quizParam === 'kt1' ||
    quizParam === 'kt2' ||
    quizParam === 'kt3' ||
    quizParam.startsWith('lesson');

  if (isQuizRequested && typeof window.startQuiz === 'function') {
    const unitData =
      window.currentUnitData ||
      (window.appStore && window.appStore.state && window.appStore.state.activeUnitData);
    const resolved = resolveLessonTarget(initialLesson, unitData);
    let targetLesson = resolved.lesson;
    let lessonId = resolved.id;

    if (
      !targetLesson &&
      unitData &&
      Array.isArray(unitData.lessons) &&
      unitData.lessons.length > 0
    ) {
      const fallbackIdx = quizParam === 'kt2' ? 4 : quizParam === 'kt3' ? 9 : 0;
      targetLesson = unitData.lessons[fallbackIdx] || unitData.lessons[0];
      lessonId = targetLesson ? targetLesson.id : `lesson_${fallbackIdx + 1}`;
    }

    if (lessonId) {
      setTimeout(() => {
        window.startQuiz(lessonId, true);
      }, 120);
    }
  }

  // Direct Cover Studio Experience
  const isCoverRequested =
    urlParams.get('cover') === 'true' ||
    urlParams.get('cover') === '1' ||
    urlParams.get('view') === 'cover';

  if (isCoverRequested && typeof window.openCoverStudio === 'function') {
    const uId = unit || undefined;
    setTimeout(() => {
      window.openCoverStudio(uId ? { unitId: uId } : {});
    }, 150);
  }

  // Direct Gallery Artwork Deep-Link (?view=gallery&piece=holbein_ambassadors)
  const galleryPieceParam = (urlParams.get('piece') || '').trim();
  if (view === 'masterpiece' && galleryPieceParam) {
    import('./masterpiece_studio.js')
      .then((mod) => {
        if (typeof mod.openProjectorMode === 'function') {
          setTimeout(() => mod.openProjectorMode(galleryPieceParam), 140);
        }
      })
      .catch(() => {});
  }

  if (typeof window !== 'undefined') {
    window.syncVerifiedStaffUi = () => syncStaffUiState();
    const refreshCurrentViewAfterAuthChange = () => {
      const curView = (window.state && window.state.currentView) || '';
      const curUnit =
        (window.state && window.state.selectedUnitId) || window.currentUnitId || null;
      const verified =
        typeof staffAuthModule.hasVerifiedStaffSession === 'function' &&
        staffAuthModule.hasVerifiedStaffSession();
      if (
        !verified &&
        (curView === 'homework-studio' ||
          curView === 'department-portal' ||
          curView === 'curriculum')
      ) {
        if (typeof window.switchView === 'function') window.switchView('dashboard');
        return;
      }
      if (curView === 'lessons' && curUnit) {
        if (
          typeof window.currentLessonIndex === 'number' &&
          window.currentLessonIndex >= 0 &&
          typeof window.viewLessonDetail === 'function'
        ) {
          window.viewLessonDetail(window.currentLessonIndex);
        } else if (typeof window.switchView === 'function') {
          window.switchView('lessons', curUnit);
        }
      } else if (
        (curView === 'mock-exams' || curView === 'aqa-he') &&
        curUnit &&
        typeof window.switchView === 'function'
      ) {
        window.switchView(curView, curUnit);
      } else if (curView === 'library' && typeof window.switchView === 'function') {
        window.switchView('library');
      }
    };
    window.toggleVerifiedStaffLogin = () => {
      if (staffAuthModule.hasVerifiedStaffSession()) {
        const ok = window.confirm(
          'Sign out of Staff Login? Full-book PDFs, Homework Studio, and lesson HW pills will be hidden.',
        );
        if (!ok) return;
        staffAuthModule.clearStaffSyncAuthDigest();
        syncStaffUiState();
        refreshCurrentViewAfterAuthChange();
        return;
      }

      const existing = document.getElementById('hh-staff-login-modal-backdrop');
      if (existing) existing.remove();

      const backdrop = document.createElement('div');
      backdrop.id = 'hh-staff-login-modal-backdrop';
      backdrop.style.cssText =
        'position:fixed;inset:0;z-index:10095;background:rgba(15,23,42,0.5);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:16px;';
      backdrop.innerHTML = `
        <div role="dialog" aria-modal="true" aria-labelledby="hh-staff-login-title" style="width:min(400px,100%);background:#ffffff;color:#0f172a;border-radius:14px;border:1px solid #cbd5e1;box-shadow:0 20px 50px rgba(15,23,42,0.28);padding:24px;font-family:'Inter',system-ui,sans-serif;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="width:36px;height:36px;border-radius:10px;background:#eff6ff;color:#1d4ed8;display:inline-flex;align-items:center;justify-content:center;font-size:1rem;">
                <i class="fa-solid fa-lock"></i>
              </span>
              <h2 id="hh-staff-login-title" style="margin:0;font-size:1.05rem;font-weight:800;color:#0f172a;">Staff Login</h2>
            </div>
            <button type="button" id="hh-staff-login-close" aria-label="Close" style="background:transparent;border:none;color:#64748b;font-size:1.1rem;cursor:pointer;padding:4px 8px;">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <p style="margin:0 0 14px 0;font-size:0.84rem;color:#475569;line-height:1.5;">
            Enter your Staff Passkey to unlock <strong>full-book PDFs</strong>, the <strong>Homework Studio</strong>, lesson <strong>HW</strong> pills, and your cloud-synced classes.
          </p>
          <form id="hh-staff-login-form" style="display:flex;flex-direction:column;gap:10px;">
            <input type="password" id="hh-staff-login-input" placeholder="Enter Staff Passkey" autocomplete="current-password" required style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:16px;color:#0f172a;outline:none;" />
            <div id="hh-staff-login-error" style="display:none;font-size:0.8rem;color:#b91c1c;font-weight:600;"></div>
            <button type="submit" id="hh-staff-login-submit" style="width:100%;padding:10px 14px;border:none;border-radius:8px;background:#1d4ed8;color:#ffffff;font-weight:700;font-size:0.9rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;">
              <i class="fa-solid fa-key"></i> <span>Unlock Staff Tools</span>
            </button>
          </form>
        </div>
      `;

      const close = () => backdrop.remove();
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) close();
      });
      document.body.appendChild(backdrop);

      const closeBtn = backdrop.querySelector('#hh-staff-login-close');
      const form = backdrop.querySelector('#hh-staff-login-form');
      const input = backdrop.querySelector('#hh-staff-login-input');
      const errEl = backdrop.querySelector('#hh-staff-login-error');
      const submitBtn = backdrop.querySelector('#hh-staff-login-submit');
      if (closeBtn) closeBtn.addEventListener('click', close);
      if (input) setTimeout(() => input.focus(), 30);

      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const key = String(input?.value || '').trim();
          if (!key) return;
          if (submitBtn) submitBtn.disabled = true;
          if (errEl) errEl.style.display = 'none';
          const result = await staffAuthModule.verifyStaffPasskeyAsync(key, { persist: true });
          if (result?.ok) {
            close();
            syncStaffUiState();
            refreshCurrentViewAfterAuthChange();
            import('./homework_studio.js')
              .then((m) => m.syncTeacherHomeworkCloudOnLogin?.())
              .catch(() => {});
          } else {
            if (submitBtn) submitBtn.disabled = false;
            if (errEl) {
              errEl.textContent = result?.error || 'Staff passkey not recognised.';
              errEl.style.display = 'block';
            }
          }
        });
      }
    };

    window.openCoverStudio = (opts = {}) => {
      const resolvedOpts = { ...(opts || {}) };
      const hasExplicitTarget = Boolean(
        resolvedOpts.unitId || typeof resolvedOpts.lessonIndex === 'number',
      );
      if (!hasExplicitTarget) {
        const activeUnitId = state.selectedUnitId || null;
        const activeLessonIndex =
          typeof window.currentLessonIndex === 'number' && window.currentLessonIndex >= 0
            ? window.currentLessonIndex
            : null;
        if (activeUnitId) {
          resolvedOpts.unitId = activeUnitId;
          if (activeLessonIndex !== null) resolvedOpts.lessonIndex = activeLessonIndex;
        }
      }
      if (typeof window.switchView === 'function') {
        window.switchView('cover-studio', null, false, resolvedOpts);
      }
    };
    window.openEmergencyCoverModal = (unitId) =>
      window.openCoverStudio(unitId ? { unitId } : {});
    window.openLessonHomeworkDrawer = async (opts = {}) => {
      const m = await import('./homework_studio.js');
      return m.openLessonHomeworkDrawer(opts);
    };
    window.openHomeworkStudio = (opts = {}) => {
      const resolvedOpts = { ...(opts || {}) };
      const hasExplicitTarget = Boolean(
        resolvedOpts.seedState ||
          resolvedOpts.unitId ||
          resolvedOpts.initialTab ||
          typeof resolvedOpts.lessonIndex === 'number',
      );
      if (!hasExplicitTarget) {
        const activeUnitId = state.selectedUnitId || null;
        const activeLessonIndex =
          typeof window.currentLessonIndex === 'number' && window.currentLessonIndex >= 0
            ? window.currentLessonIndex
            : null;
        if (activeUnitId) {
          resolvedOpts.unitId = activeUnitId;
          resolvedOpts.lessonIndex = activeLessonIndex;
          resolvedOpts.initialTab = 'lesson';
          resolvedOpts.fromContext = true;
        } else {
          resolvedOpts.initialTab = 'diary';
        }
      }
      if (typeof window.switchView === 'function') {
        window.switchView('homework-studio', null, false, resolvedOpts);
      }
    };
    if (staffAuthModule.hasVerifiedStaffSession()) {
      import('./homework_studio.js')
        .then((m) => m.syncTeacherHomeworkCloudOnLogin?.())
        .catch(() => {});
    }
  }

  let hasActiveHwMission = Boolean(urlParams.get('hw'));
  if (!hasActiveHwMission) {
    try {
      hasActiveHwMission = Boolean(sessionStorage.getItem('hh_active_hw_mission_v1'));
    } catch (_) {}
  }
  if (hasActiveHwMission) {
    import('./homework_studio.js')
      .then((m) => m.initPupilHomeworkMissionBanner?.())
      .catch(() => {});
  }

  // Direct Guided Audio Source Tour QR Deep-Link (?unit=...&tour=...)
  const tourParam = (urlParams.get('tour') || '').trim();
  if (tourParam) {
    const tourUnit = unit || 'water_and_sanitation';
    import('./engine/source_tour_engine.js')
      .then(async ({ preloadUnitSourceTours, openSourceTour }) => {
        await preloadUnitSourceTours(tourUnit);
        setTimeout(() => {
          openSourceTour(tourParam);
        }, 180);
      })
      .catch(() => {});
  }

  // Direct Museum V2 Exhibit Audio Deep-Link (?unit=...&view=museum&exhibit=...)
  const exhibitParam = (urlParams.get('exhibit') || '').trim();
  if (exhibitParam && !tourParam) {
    const exUnit = unit || '';
    let exTries = 0;
    const launchExhibit = () => {
      import('./engine/museum_v2.js')
        .then(({ openMuseumV2Exhibit }) => {
          openMuseumV2Exhibit(exhibitParam, exUnit ? { unitId: exUnit } : undefined);
        })
        .catch(() => {
          if (++exTries < 4) setTimeout(launchExhibit, 250);
        });
    };
    setTimeout(launchExhibit, 260);
  }

  // Direct Key Figure ("Who's Who") Audio Companion Deep-Link (?unit=...&whoswho=1|2|all)
  const whosWhoParam = (urlParams.get('whoswho') || '').trim().toLowerCase();
  if (whosWhoParam && !tourParam && !exhibitParam) {
    const wwUnit = unit || 'edexcel_medicine';
    const wwSet = whosWhoParam === '2' || whosWhoParam === 'all' ? whosWhoParam : '1';
    import('./engine/whos_who_audio_player.js')
      .then(({ openWhosWhoAudioPlayer }) => {
        setTimeout(() => openWhosWhoAudioPlayer(wwUnit, wwSet), 240);
      })
      .catch(() => {});
  }

  // Direct Primary Source Drawer QR Deep-Link (?unit=...&lesson=...&source=D)
  const sourceParam = (urlParams.get('source') || '').trim().toUpperCase();
  if (sourceParam) {
    let sourceTries = 0;
    const openSourceDrawerWhenReady = () => {
      const targetId = sourceParam.replace(/^SOURCE_/i, '');
      const drawer =
        document.getElementById(`source-card-${targetId}`) ||
        document.querySelector(`[data-source-letter="${targetId}"]`);
      if (drawer) {
        if (drawer.tagName === 'DETAILS') drawer.open = true;
        drawer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (++sourceTries < 30) {
        setTimeout(openSourceDrawerWhenReady, 150);
      }
    };
    setTimeout(openSourceDrawerWhenReady, 220);
  }

  // Direct Infographic / Revision Mat Modal Experience
  const matParam = urlParams.get('mat') || urlParams.get('infographic');
  if (matParam) {
    const uId = unit || 'edexcel_medicine';
    const targetMat =
      matParam === 'true' || matParam === '1'
        ? initialLesson || 'lesson_3_5'
        : matParam;
    import('./infographic_viewer.js').then(() => {
      setTimeout(() => {
        if (typeof window.openLessonInfographicModal === 'function') {
          window.openLessonInfographicModal(targetMat, uId);
        } else if (typeof window.openInfographicModal === 'function') {
          window.openInfographicModal({ slug: targetMat, unitId: uId });
        }
      }, 120);
    });
  }

  // Direct Cinema Quick Story Deep-Link (?unit=...&lesson=...&story=1)
  const storyParam = (urlParams.get('story') || urlParams.get('cinema') || '').trim();
  if (storyParam && !matParam) {
    const uId = unit || 'eee';
    const targetStory =
      storyParam === 'true' || storyParam === '1'
        ? initialLesson || 'lesson_1'
        : storyParam;
    import('./infographic_viewer.js').then(() => {
      setTimeout(() => {
        if (typeof window.openLessonInfographicModal === 'function') {
          window.openLessonInfographicModal(targetStory, uId, { initialMode: 'interactive' });
        }
      }, 140);
    });
  }

  // Direct "Go Deeper" / KS2 "History Detective" Extension Sheet Overlay (?extension=<slug>)
  // Strict KS2 allow-list is enforced inside loadExtensionSheetData() against the loaded sheet's keyStage + unitId.
  const extensionParam = (urlParams.get('extension') || '').trim();
  if (extensionParam) {
    import('./extension_sheet_modal.js')
      .then(({ openExtensionSheetModal }) => {
        setTimeout(() => {
          openExtensionSheetModal(extensionParam, {
            unitId: unit || '',
            fromUrlBoot: true,
          });
        }, 180);
      })
      .catch(() => {});
  }

  if (window.location.hash && /^#[A-Za-z][\w-]*$/.test(window.location.hash)) {
    const hashStageMap = {
      '#ks1-section': 'ks1',
      '#ks2-section': 'ks2',
      '#ks3-section': 'ks3',
      '#gcse-section': 'gcse',
      '#aqa-gcse-section': 'aqa-gcse',
      '#ocr-ancient-section': 'ocr-ancient',
    };
    const stageJump = hashStageMap[window.location.hash.toLowerCase()];
    if (stageJump && typeof window.__hhApplyDashboardStageFilter === 'function') {
      setTimeout(() => window.__hhApplyDashboardStageFilter(stageJump), 80);
    }
    setTimeout(() => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  }

  // Fallback Popstate Handler (only attached if navigation.js unified popstate router is not active)
  if (!window.__hhNavPopstateBound) {
    window.addEventListener('popstate', (e) => {
      flushDraftState();

    // Check if triggered by an in-page hash jump (e.g. #year11-section or #schools-try-tomorrow)
    if (window.location.hash && /^#[A-Za-z][\w-]*$/.test(window.location.hash)) {
      const targetEl = document.getElementById(window.location.hash.slice(1));
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    const currentUrlParams = new URLSearchParams(window.location.search);
    const popEscape = resolveEscapeRoomPathname(window.location.pathname);
    const popResearchLab = popEscape ? null : resolveResearchLabPathname(window.location.pathname);
    const popRoute =
      popEscape || popResearchLab ? null : resolveRouteFromPathname(window.location.pathname);
    const pathUnit = popEscape?.item
      ? popEscape.item.defaultUnitId
      : popRoute
        ? popRoute.unitId
        : resolveUnitIdFromPathname(window.location.pathname);
    const pathIsSchools = isSchoolsPathname(window.location.pathname);
    const pathIsPlanner = isPlannerPathname(window.location.pathname);
    const pathIsRecaps = isRecapsPathname(window.location.pathname);
    const pathIsLibrary = isLibraryPathname(window.location.pathname);
    const popStepIntoMatch = String(window.location.pathname || '').match(
      /^\/step-into(?:\/([^/]+))?\/?$/i,
    );
    const pathUnlisted = resolveUnlistedPathname(window.location.pathname);
    const urlView =
      currentUrlParams.get('view') ||
      (popEscape
        ? popEscape.isGallery
          ? 'escape-rooms'
          : 'arcade'
        : popResearchLab
          ? 'research-labs'
          : pathIsLibrary
            ? 'library'
            : popStepIntoMatch
              ? 'step-into'
              : pathIsPlanner
                ? 'planner'
                : pathIsRecaps
                  ? 'recaps'
                  : pathIsSchools
                    ? 'schools'
                    : pathUnlisted || null);
    const urlUnit = currentUrlParams.get('unit') || pathUnit;
    const urlLesson = currentUrlParams.get('lesson') ?? (popRoute ? popRoute.lessonSlug : null);
    const targetScrollY = e.state && typeof e.state.scrollY === 'number' ? e.state.scrollY : 0;

    let targetView = (e.state && e.state.view) || urlView;
    let targetUnit = e.state && e.state.unit !== undefined ? e.state.unit : urlUnit;

    const norm = normalizeViewAndUnit(targetView, targetUnit);
    targetView = norm.view;
    targetUnit = norm.unit;

    if (
      targetView === 'timeline' &&
      e.state &&
      typeof e.state.timelineMilestoneIdx === 'number'
    ) {
      window._cmeRestoreMilestoneIdx = e.state.timelineMilestoneIdx;
    }

    if (targetScrollY > 0) {
      window._suppressLessonAutoScrollTop = true;
    }

    const popSwitchOpts = {
      skipScrollToTop: true,
      ...(popEscape?.item ? { game: popEscape.item.id, lessonScope: 'all' } : {}),
    };
    switchView(targetView, targetUnit, true, popSwitchOpts).then(async () => {
      const unitDataObj =
        window.currentUnitData ||
        (window.appStore && window.appStore.state && window.appStore.state.activeUnitData) ||
        (typeof window.getUnitData === 'function' ? window.getUnitData(targetUnit) : null);

      let lessonIdx = null;
      if (e.state && typeof e.state.lessonIndex === 'number' && e.state.lessonIndex >= 0) {
        lessonIdx = e.state.lessonIndex;
      } else if (urlLesson !== null && String(urlLesson).trim() !== '') {
        const resolved = resolveLessonTarget(urlLesson, unitDataObj);
        if (resolved.index !== -1) {
          lessonIdx = resolved.index;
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
          if (wasInLesson && typeof window.renderLessonsView === 'function') {
            window.renderLessonsView();
          }
        }
        if (typeof window.updateHeaderBackBtn === 'function') {
          window.updateHeaderBackBtn('lessons');
        }
      } else {
        window.currentLessonIndex = null;
        if (typeof window.updateHeaderBackBtn === 'function') {
          window.updateHeaderBackBtn(targetView);
        }
      }

      window._suppressLessonAutoScrollTop = false;

      // Restore custom tab if requested
      if (e.state && e.state.customTab) {
        const links = document.querySelectorAll('.lesson-link');
        links.forEach((l) => {
          if (l.innerText.toLowerCase().includes(e.state.customTab.replace('_', ' '))) {
            l.click();
          }
        });
      }

      // Restore scroll position reliably after view/lesson layout via rAF + 180ms timeout
      const applyPopScroll = () => {
        const docEl = document.documentElement;
        const prevBehavior = docEl ? docEl.style.scrollBehavior : '';
        if (docEl) docEl.style.scrollBehavior = 'auto';
        try {
          window.scrollTo({ top: targetScrollY, left: 0, behavior: 'instant' });
        } catch (err) {
          window.scrollTo(0, targetScrollY);
        }
        if (docEl) {
          docEl.scrollTop = targetScrollY;
          docEl.style.scrollBehavior = prevBehavior;
        }
        if (document.body) document.body.scrollTop = targetScrollY;
        const contentArea =
          document.getElementById('content-area') || document.getElementById('main-content');
        if (contentArea && contentArea.scrollTop !== undefined && contentArea !== document.body) {
          const style = window.getComputedStyle(contentArea);
          if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
            contentArea.scrollTop = targetScrollY;
          }
        }
      };

      requestAnimationFrame(() => {
        applyPopScroll();
        requestAnimationFrame(applyPopScroll);
      });
      setTimeout(applyPopScroll, 180);
    });
    });
  }

  // Offline / Online Connectivity Indicator for Battlefield Tour
  let offlineHideTimer = null;
  let wasOffline = false;
  const updateNetworkStatus = () => {
    let offlinePill = document.getElementById('offline-status-pill');
    if (!navigator.onLine) {
      if (offlineHideTimer) {
        clearTimeout(offlineHideTimer);
        offlineHideTimer = null;
      }
      wasOffline = true;
      if (!offlinePill) {
        offlinePill = document.createElement('div');
        offlinePill.id = 'offline-status-pill';
        offlinePill.className = 'offline-status-pill no-print';
        document.body.appendChild(offlinePill);
      }
      offlinePill.innerHTML =
        '<i class="fa-solid fa-plane-slash"></i> <span>Offline Mode · Field Guide Available</span>';
      offlinePill.style.background = '#b91c1c';
      offlinePill.style.display = 'flex';
    } else if (wasOffline && offlinePill) {
      wasOffline = false;
      if (offlineHideTimer) {
        clearTimeout(offlineHideTimer);
        offlineHideTimer = null;
      }
      offlinePill.innerHTML = '<i class="fa-solid fa-check"></i> <span>Online Reconnected</span>';
      offlinePill.style.background = '#059669';
      offlinePill.style.display = 'flex';
      offlineHideTimer = setTimeout(() => {
        if (offlinePill) offlinePill.style.display = 'none';
        offlineHideTimer = null;
      }, 2500);
    }
  };

  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);
  if (!navigator.onLine) updateNetworkStatus();

  // Lift the loading curtain on the very next paint frame once initial view is rendered
  requestAnimationFrame(() => {
    window.__hhInitialRenderComplete = true;
    const curtain = document.getElementById('page-curtain');
    if (curtain) {
      curtain.classList.add('hidden');
    }
    const fallbackCard = document.getElementById('hh-boot-fallback-card');
    if (fallbackCard) {
      fallbackCard.remove();
    }
    // Keep hh_boot_recovery_count / hh_boot_recovery_ts intact for their 60s TTL window
    // so a repeating post-boot vite:preloadError can never reset the circuit breaker into a reload loop.
    try {
      sessionStorage.removeItem('pwa_module_recovery_triggered');
    } catch (_) {}

    // Pre-warm full search corpus only on desktop hover/focus (never download 60 MB / 200 MB RAM on mobile phones)
    const headerSearchEl = document.getElementById('header-search-bar');
    if (headerSearchEl) {
      const warmSearchOnce = () => {
        if (window.innerWidth < 933) return;
        ensureFullDatabaseLoaded();
        headerSearchEl.removeEventListener('mouseenter', warmSearchOnce);
        headerSearchEl.removeEventListener('focus', warmSearchOnce);
      };
      headerSearchEl.addEventListener('mouseenter', warmSearchOnce, { passive: true });
      headerSearchEl.addEventListener('focus', warmSearchOnce, { passive: true });
    }

    // Defer secondary hydrators & idle chunk warmups until first user interaction on cold homepage boot
    // so mobile LCP / TTI never contend with offscreen atlases or lesson modules.
    let deferredHydrationStarted = false;
    const runDeferredHydration = async () => {
      if (deferredHydrationStarted) return;
      deferredHydrationStarted = true;
      window.removeEventListener('pointerdown', runDeferredHydration);
      window.removeEventListener('keydown', runDeferredHydration);
      window.removeEventListener('scroll', runDeferredHydration);

      const activeUid = String(
        window.currentUnitId || state.selectedUnitId || resolveUnitIdFromPathname(window.location.pathname) || '',
      ).trim();

      const secondaryHydrators = [
        () => import('./engine/narrative_annotator.js').then((m) => m.initDossierPopover?.()),
        () => import('./unit_era_atlas_modal.js').then((m) => m.initUnitEraAtlasHotkeys?.()),
      ];
      if (activeUid === 'cme_new' || activeUid === 'gcse_middle_east_1945_1995') {
        secondaryHydrators.push(() =>
          import('./cme_theater_map.js').then((m) => {
            m.initCmeMapHotkeys?.();
            m.renderFloatingCmeMapButton?.();
          }),
        );
      }
      if (activeUid === 'first_british_empire') {
        secondaryHydrators.push(() =>
          import('./fbe_empire_atlas.js').then((m) => m.initFbeEmpireAtlasHotkeys?.()),
        );
      }
      if (activeUid === 'american_west') {
        secondaryHydrators.push(() =>
          import('./aw_frontier_atlas.js').then((m) => m.initAwFrontierAtlasHotkeys?.()),
        );
      }
      if (activeUid === 'crime_punishment') {
        secondaryHydrators.push(() =>
          import('./cp_britain_whitechapel_atlas.js').then((m) => m.initCpBritainAtlasHotkeys?.()),
        );
      }
      if (activeUid.startsWith('ocr_')) {
        secondaryHydrators.push(() => import('./ocr_prescribed_sources_vault.js'));
      }

      let deadline = performance.now() + 50;
      for (const hydrate of secondaryHydrators) {
        window.__hhSuppressPreloadReload = (window.__hhSuppressPreloadReload || 0) + 1;
        try {
          await hydrate();
        } catch (_) {
        } finally {
          window.__hhSuppressPreloadReload = Math.max(
            0,
            (window.__hhSuppressPreloadReload || 1) - 1,
          );
        }
        if (performance.now() >= deadline) {
          await yieldToMain();
          deadline = performance.now() + 50;
        }
      }
    };

    const isDirectUnitOrSubView =
      Boolean(new URLSearchParams(window.location.search || '').get('unit')) ||
      (window.location.pathname || '/').replace(/\/+$/, '') !== '' ||
      (window.currentView && window.currentView !== 'dashboard');

    if (isDirectUnitOrSubView) {
      setTimeout(runDeferredHydration, 150);
    } else {
      window.addEventListener('pointerdown', runDeferredHydration, { once: true, passive: true });
      window.addEventListener('keydown', runDeferredHydration, { once: true, passive: true });
      window.addEventListener('scroll', runDeferredHydration, { once: true, passive: true });
    }
  });
};

const runBoot = () => {
  bootHistoryHubApp().catch((err) => {
    console.error('[HistoryStep Boot Error]', err);
    if (typeof window !== 'undefined') {
      window.__hhMainAppBooted = false;
      if (typeof window.__hhShowBootFallbackUI === 'function') {
        window.__hhShowBootFallbackUI();
      }
    }
  });
};

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', runBoot, { once: true });
} else {
  runBoot();
}
