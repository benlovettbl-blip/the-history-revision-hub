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
  initKeywordSearch,
  openKeywordSearch,
  highlightTargetKeywordInLesson,
} from './keyword_search.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import {
  initSchoolConfig,
  applySchoolBrandingAndNavGuards,
  ensureSchoolAccessGate,
  openSchoolCodeModal,
  isRankingsBannerEnabledForSchool,
} from './engine/school_config.js';
import { openSchoolControlsModal } from './school_controls_modal.js';
import {
  resolveUnitIdFromPathname,
  resolveRouteFromPathname,
  resolveReadingPathname,
  resolveEscapeRoomPathname,
  resolveResearchLabPathname,
  resolveUnlistedPathname,
  isSchoolsPathname,
  getLessonSeoSlugList,
} from './data/seo_routes.js';
import { initShareUtilsGlobals, shareCurrentPage } from './engine/share_utils.js';
import { initIosAudioUnlock } from './engine/ios_audio_unlock.js';
import { yieldToMain } from './engine/yield_helper.js';
import { isKs2ActiveContext } from './utils/ks2_mode.js';
import { MASTER_HISTORICAL_CALLSIGNS } from './data/historical_callsigns.js';
import { initMobileAppShell } from './mobile_app_shell.js';
import './mobile_app_shell.css';
import './mobile_revision_tools.css';
import './mobile_media_touch.css';
initShareUtilsGlobals();
if (typeof window !== 'undefined') {
  window.openUnifiedTeacherGuidance = async (...args) => {
    const mod = await import('./engine/teacher_guidance_modal.js');
    window.openUnifiedTeacherGuidance = mod.openUnifiedTeacherGuidance;
    return mod.openUnifiedTeacherGuidance(...args);
  };
  window.openSchoolRankingsModal = async (...args) => {
    if (!isRankingsBannerEnabledForSchool()) return null;
    const mod = await import('./engine/school_rankings.js');
    window.openSchoolRankingsModal = (...innerArgs) => {
      if (!isRankingsBannerEnabledForSchool()) return null;
      return mod.openSchoolRankingsModal(...innerArgs);
    };
    return mod.openSchoolRankingsModal(...args);
  };
  window.openSchoolRankingsPage = async (opts = {}) => {
    if (!isRankingsBannerEnabledForSchool()) return null;
    const isAlreadyOnRankings =
      (window.currentView === 'rankings' || document.getElementById('wsr-page-root')) &&
      typeof window.wsrOpenPassportEditor === 'function';
    if (isAlreadyOnRankings && opts?.openPassport) {
      window.wsrOpenPassportEditor();
      return;
    }
    if (typeof window.switchView === 'function') {
      return window.switchView('rankings', null, false, opts || {});
    }
    return window.openSchoolRankingsModal(opts?.year || 'ALL');
  };
  window.hhOpenMuseumCabinet = async (...args) => {
    const mod = await import('./engine/museum_archive.js');
    return mod.openMuseumCabinetModal(...args);
  };
  window.hhOpenMuseumExhibit = async (...args) => {
    const mod = await import('./engine/museum_archive.js');
    return mod.openMuseumExhibitLightbox(...args);
  };

  const escapePillHtml = (val) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  window.refreshHeaderPupilPill = function refreshHeaderPupilPill({ pulse = false } = {}) {
    if (typeof document === 'undefined') return;
    const btn = document.getElementById('btn-header-pupil-pill');
    const textEl = document.getElementById('hh-header-pupil-pill-text');
    if (!btn || !textEl) return;

    let passport = null;
    try {
      passport = JSON.parse(localStorage.getItem('hh_pupil_passport_v1') || 'null');
    } catch (_) {}

    let gami = { xp: 0, streak: 0 };
    try {
      const rawG = JSON.parse(localStorage.getItem('hh_gamification_v1') || 'null');
      if (rawG && typeof rawG === 'object') {
        gami.xp = Math.max(0, Math.floor(Number(rawG.xp) || 0));
        gami.streak = Math.max(0, Math.floor(Number(rawG.streak) || 0));
      } else {
        const rawLeg = JSON.parse(localStorage.getItem('hh_revision_streak_v1') || 'null');
        if (rawLeg && typeof rawLeg === 'object') {
          gami.streak = Math.max(0, Math.floor(Number(rawLeg.streak) || 0));
        }
      }
    } catch (_) {}

    const rawCallsign = String(passport?.callsign || '').trim();
    const hasHandle = Boolean(rawCallsign && rawCallsign.toLowerCase() !== 'sophie scholl');
    const isLegacyHandle = hasHandle && !MASTER_HISTORICAL_CALLSIGNS.includes(rawCallsign);
    const streakHtml =
      gami.streak > 0 ? `<span class="hh-hp-streak">🔥${gami.streak}d</span>` : '';

    if (hasHandle) {
      let seasonPts = 0;
      let chessPts = 0;
      let matchedOnBoard = false;
      try {
        const board = JSON.parse(localStorage.getItem('hh_school_rankings_v1') || 'null');
        const entries = Array.isArray(board?.entries) ? board.entries : [];
        const match = entries.find(
          (e) =>
            e &&
            e.callsign &&
            e.callsign.toLowerCase() === rawCallsign.toLowerCase(),
        );
        if (match) {
          matchedOnBoard = true;
          seasonPts = Math.max(
            0,
            Math.floor(
              (Number(match.blitzPts) || 0) +
                (Number(match.siegePts) || 0) +
                (Number(match.quizPts) || 0) +
                (Number(match.studyPts) || 0) +
                (Number(match.readingPts) || 0),
            ),
          );
          chessPts = Math.max(0, Math.floor(Number(match.chessPts) || 0));
        }
      } catch (_) {}

      const useChessOnly = matchedOnBoard && seasonPts === 0 && chessPts > 0;
      const displayPts = useChessOnly ? chessPts : seasonPts;
      const ptsSuffix = useChessOnly ? 'Chess XP' : 'pts';
      const ptsSegmentHtml = matchedOnBoard
        ? `<span class="hh-hp-callsign" aria-hidden="true"> &middot; </span><span class="hh-hp-pts">${displayPts.toLocaleString()}<span class="hh-hp-unit"> ${ptsSuffix}</span></span>`
        : '';
      const ptsTitlePart = matchedOnBoard ? ` • ${displayPts} ${ptsSuffix}` : '';
      const legacyBadgeHtml = isLegacyHandle
        ? `<span class="hh-hp-legacy" style="background:#f59e0b;color:#111827;padding:1px 6px;border-radius:999px;font-size:0.68rem;font-weight:800;margin-left:4px;">Swap Title</span>`
        : '';

      btn.classList.add('is-logged-in');
      btn.removeAttribute('aria-label');
      btn.title = isLegacyHandle
        ? `Logged in as ${rawCallsign} (${passport.yearGroup || ''})${ptsTitlePart} — your points are still banking! Click to swap to a new Historical Title with zero point loss.`
        : `Logged in as ${rawCallsign} (${passport.yearGroup || ''})${ptsTitlePart}${gami.streak > 0 ? ` • ${gami.streak}d streak` : ''} — Click to view School Rankings`;
      textEl.innerHTML = `<span class="hh-hp-callsign">${escapePillHtml(rawCallsign)}</span>${ptsSegmentHtml}${streakHtml ? `<span class="hh-hp-sep"> &middot; </span>${streakHtml}` : ''}${legacyBadgeHtml}`;
    } else {
      btn.classList.remove('is-logged-in');
      if (gami.xp > 0 || gami.streak > 0) {
        btn.removeAttribute('aria-label');
        btn.title = `Local progress: ${gami.xp} XP${gami.streak > 0 ? ` • ${gami.streak}d streak` : ''} — Click to Log In or Claim Handle for School Rankings`;
        textEl.innerHTML = `<span class="hh-hp-pts">${gami.xp.toLocaleString()}<span class="hh-hp-unit"> XP</span></span>${streakHtml ? `<span class="hh-hp-sep"> &middot; </span>${streakHtml}` : ''}<span class="hh-hp-callsign"> &middot; Log In</span>`;
      } else {
        btn.setAttribute('aria-label', 'Log In — School Rankings and Pupil Handle');
        btn.title = 'Log in with your Historical Callsign & 4-digit PIN, or claim a new handle for School Rankings';
        textEl.innerHTML = `Log In<span class="hh-hp-callsign"> / Rankings</span>`;
      }
    }

    if (pulse) {
      btn.classList.remove('hh-hp-pop');
      void btn.offsetWidth;
      btn.classList.add('hh-hp-pop');
      setTimeout(() => btn.classList.remove('hh-hp-pop'), 550);
    }

    // Keep Dashboard Term Challenge strip in sync immediately after login/claim (zero page reload needed)
    const termStrip = document.querySelector('.hh-term-challenge-strip');
    if (termStrip && hasHandle) {
      const copyEl = termStrip.querySelector('div > div');
      const ctaSpan = termStrip.querySelector('button span');
      if (copyEl) {
        const lbl = `${escapePillHtml(passport.callsign)} • ${escapePillHtml(passport.yearGroup || '')}`;
        copyEl.innerHTML = `<strong style="color: #92400e;">Term Revision Challenge Active</strong> &bull; Playing as <strong>${lbl}</strong> &mdash; earn Academic points via <strong>Rapid Blitz</strong>, <strong>Reading Lessons</strong> &amp; <strong>Siege Defense</strong> to hold <strong>#1</strong> by the last day of term!`;
      }
      if (ctaSpan) ctaSpan.textContent = 'View School Rankings';
    }
  };

  window.addEventListener('hh-gamification-updated', () => window.refreshHeaderPupilPill({ pulse: true }));
  window.addEventListener('hh-rankings-updated', () => window.refreshHeaderPupilPill({ pulse: true }));
  window.addEventListener('hh-passport-updated', () => window.refreshHeaderPupilPill({ pulse: true }));
  window.addEventListener('storage', (ev) => {
    if (
      ev.key === 'hh_pupil_passport_v1' ||
      ev.key === 'hh_school_rankings_v1' ||
      ev.key === 'hh_gamification_v1'
    ) {
      window.refreshHeaderPupilPill();
    }
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.refreshHeaderPupilPill(), { once: true });
  } else {
    window.refreshHeaderPupilPill();
  }
  setTimeout(() => {
    import('./engine/study_xp_tracker.js')
      .then((mod) => mod.initStudyXpTracker?.())
      .catch(() => {});
  }, 250);
  window.openLiveWarRoomJoin = async (...args) => {
    const mod = await import('./live_war_room.js');
    mod.registerLiveWarRoomGlobals();
    return window.openLiveWarRoomJoin(...args);
  };
  window.openLiveWarRoomHost = async (...args) => {
    const mod = await import('./live_war_room.js');
    mod.registerLiveWarRoomGlobals();
    return window.openLiveWarRoomHost(...args);
  };
  window.openLiveThinkingLabPupil = async (...args) => {
    const mod = await import('./live_thinking_lab.js');
    mod.registerLiveThinkingLabGlobals();
    return window.openLiveThinkingLabPupil(...args);
  };
  window.openLiveThinkingLabHost = async (...args) => {
    const mod = await import('./live_thinking_lab.js');
    mod.registerLiveThinkingLabGlobals();
    return window.openLiveThinkingLabHost(...args);
  };
  window.mountAqaHistoricEnvironment = async (container, config) => {
    const mod = await import('./aqa_historic_environment.js');
    return mod.renderAqaHistoricEnvironmentStudio(container, config);
  };
  window.openAqaHistoricEnvironmentModal = async (config) => {
    const mod = await import('./aqa_historic_environment.js');
    return mod.openAqaHistoricEnvironmentModal(config);
  };
  // Auto-recover stale Safari/PWA tabs if a deploy rotates lazy Vite chunk hashes (never reload while offline!)
  window.addEventListener('vite:preloadError', (event) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        event.preventDefault?.();
        return;
      }
      const lastReload = Number(sessionStorage.getItem('hh_preload_reload_ts') || 0);
      if (Date.now() - lastReload > 15000) {
        event.preventDefault?.();
        sessionStorage.setItem('hh_preload_reload_ts', String(Date.now()));
        window.location.reload();
      }
    } catch (e) {}
  });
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
  const staffVerified =
    typeof staffAuthModule.hasVerifiedStaffSession === 'function' &&
    staffAuthModule.hasVerifiedStaffSession();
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
  }
  try {
    localStorage.removeItem('teacherMode');
  } catch (e) {}

  const unitWorkspace = document.getElementById('sidebar-unit-workspace');
  const inUnit = Boolean(unitWorkspace && unitWorkspace.style.display !== 'none');

  const staffSection = document.getElementById('sidebar-staff-section');
  if (staffSection) staffSection.style.display = active && !inUnit ? 'flex' : 'none';

  const unitShortcut = document.getElementById('nav-staff-portal-shortcut');
  if (unitShortcut) {
    unitShortcut.style.display = active && inUnit ? 'flex' : 'none';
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
  if (toggleBtn) toggleBtn.style.display = 'none';
  if (headerStaffBtn) headerStaffBtn.style.display = 'none';

  const hwStudioHeaderBtn = document.getElementById('btn-header-homework-studio');
  if (hwStudioHeaderBtn) {
    hwStudioHeaderBtn.style.display = staffVerified ? 'inline-flex' : 'none';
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
          <div class="nav-item" id="nav-chess" onclick="window.switchView('chess')" style="opacity: 0.92">
            <i class="fa-solid fa-chess-knight" style="color: #a78bfa"></i>
            <span>Chess Club</span>
          </div>
        `;
      }
    } else if (verifiedStaffMount.innerHTML) {
      verifiedStaffMount.innerHTML = '';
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
      staffAuthBtn.title = 'Signed in as Staff — click to sign out';
      staffAuthBtn.setAttribute('aria-label', 'Signed in as Staff — click to sign out');
      staffAuthBtn.style.borderColor = 'rgba(16, 185, 129, 0.5)';
      staffAuthBtn.style.color = '#047857';
      staffAuthBtn.style.background = 'rgba(236, 253, 245, 0.9)';
      if (staffAuthIcon) staffAuthIcon.className = 'fa-solid fa-lock-open';
      if (staffAuthLabel) staffAuthLabel.textContent = 'Staff';
    } else {
      staffAuthBtn.title = 'Staff Login — Unlock Homework Studio & Teacher Diary';
      staffAuthBtn.setAttribute('aria-label', 'Staff Login');
      staffAuthBtn.style.borderColor = 'rgba(148, 163, 184, 0.45)';
      staffAuthBtn.style.color = '#64748b';
      staffAuthBtn.style.background = '';
      if (staffAuthIcon) staffAuthIcon.className = 'fa-solid fa-lock';
      if (staffAuthLabel) staffAuthLabel.textContent = 'Staff';
    }
  }
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.btn-fullwidth-staff-toggle').forEach((b) => {
      b.style.display = 'none';
    });
  }
  applySchoolBrandingAndNavGuards();
}

if (typeof window !== 'undefined' && !window.__hhStaffResizeBound) {
  window.__hhStaffResizeBound = true;
  let lastWasDesktop = window.innerWidth >= 933;
  window.addEventListener('resize', () => {
    const nowDesktop = window.innerWidth >= 933;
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
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocal) {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('hh_preview_as_pupil', 'true');
      }
    } else {
      try {
        localStorage.removeItem('history_hub_teacher_mode');
        localStorage.removeItem('history_chess_teacher_auth');
      } catch (e) {}
    }
    window.isTeacherMode = false;
    syncStaffUiState();
    refreshCurrent();
  } else if (promptStaffUnlock()) {
    refreshCurrent();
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
    if (params.has('s') || params.has('access')) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('s');
      cleanUrl.searchParams.delete('access');
      window.history.replaceState(window.history.state || {}, '', cleanUrl);
    }
  } catch (e) {}
}

export function initTeacherMode() {
  try {
    const { verifyStaffPasskeySync } = window.__staffAuthModule || {};
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const params = new URLSearchParams(window.location.search);
    const passkey = (params.get('passkey') || params.get('staff') || params.get('teacher') || '')
      .toLowerCase()
      .trim();

    const hasStoredAuth =
      localStorage.getItem('history_hub_teacher_mode') === 'true' ||
      localStorage.getItem('history_chess_teacher_auth') === 'true';

    const passkeyValid = Boolean(
      passkey && typeof verifyStaffPasskeySync === 'function' && verifyStaffPasskeySync(passkey),
    );

    const isPreviewPupil =
      typeof sessionStorage !== 'undefined' &&
      sessionStorage.getItem('hh_preview_as_pupil') === 'true';

    const isAuthorized = !isPreviewPupil && (isLocal || hasStoredAuth || passkeyValid);

    if (isAuthorized) {
      localStorage.setItem('history_hub_teacher_mode', 'true');
      window.isTeacherMode = true;
    } else {
      window.isTeacherMode = false;
    }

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
        if (isStaffModeActive()) {
          if (typeof window.openEmergencyCoverModal === 'function') {
            window.openEmergencyCoverModal();
          }
        } else if (promptStaffUnlock()) {
          if (typeof window.openEmergencyCoverModal === 'function') {
            window.openEmergencyCoverModal();
          }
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
  window.openSchoolControlsModal = openSchoolControlsModal;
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
  const bootTargetUnit = rawBootUnit ? String(rawBootUnit).split(':')[0] : null;

  await Promise.all([
    initSchoolConfig(),
    loadDatabaseIndex(),
    bootTargetUnit ? ensureUnitLoaded(bootTargetUnit) : Promise.resolve(),
    bootTargetUnit ? import('./engine/lesson_renderer.js') : Promise.resolve(),
    String(bootTargetUnit || '').startsWith('ks2_')
      ? import('./engine/ks2_guidance.js')
      : Promise.resolve(),
    String(bootTargetUnit || '').startsWith('ocr_')
      ? import('./ocr_prescribed_sources_vault.js')
      : Promise.resolve(),
  ]);

  applySchoolBrandingAndNavGuards();
  ensureSchoolAccessGate();

  // Register Ctrl+K / '/' search shortcut immediately; full curriculum index builds in idle time
  initKeywordSearch(state.db, { deferIndex: true });
  window.openKeywordSearch = openKeywordSearch;
  window.highlightTargetKeywordInLesson = highlightTargetKeywordInLesson;

  bindEvents();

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
  if (!isLockedBoot && urlParams.has('portal')) {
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
      normView = 'rankings';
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
    } else if (!normView && normUnit) {
      normView = 'lessons';
    } else if (!normView) {
      normView = 'dashboard';
    }

    return { view: normView, unit: normUnit };
  };

  const initialRawView = (view || '').toLowerCase().trim();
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
  } else if (['mock-review', 'mock_review', 'mock-feedback'].includes(initialRawView)) {
    await switchView(view, unit, true, { initialTab: 'review' });
  } else {
    await switchView(view, unit, true);
  }

  const warroomParam = urlParams.get('warroom');
  if (warroomParam && typeof window.openLiveWarRoomJoin === 'function') {
    setTimeout(() => window.openLiveWarRoomJoin(warroomParam), 250);
  }
  const tlabParam = urlParams.get('tlab');
  if (tlabParam && typeof window.openLiveThinkingLabPupil === 'function') {
    setTimeout(() => window.openLiveThinkingLabPupil(tlabParam), 250);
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

  // Direct Emergency Cover Generator Modal Experience
  const isCoverRequested =
    urlParams.get('cover') === 'true' ||
    urlParams.get('cover') === '1' ||
    urlParams.get('view') === 'cover';

  if (isCoverRequested && typeof window.openEmergencyCoverModal === 'function') {
    const uId = unit || 'cme_new';
    setTimeout(() => {
      window.openEmergencyCoverModal(uId);
    }, 150);
  }

  if (typeof window !== 'undefined') {
    window.syncVerifiedStaffUi = () => syncStaffUiState();
    window.toggleVerifiedStaffLogin = () => {
      if (staffAuthModule.hasVerifiedStaffSession()) {
        const ok = window.confirm(
          'Sign out of Staff Login? Homework Studio and lesson HW pills will be hidden.',
        );
        if (!ok) return;
        staffAuthModule.clearStaffSyncAuthDigest();
        syncStaffUiState();
        const curView = (window.state && window.state.currentView) || '';
        if (curView === 'homework-studio' && typeof window.switchView === 'function') {
          window.switchView('dashboard');
        }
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
            Enter your Staff Passkey to unlock the <strong>Homework Studio</strong>, lesson <strong>HW</strong> pills, and your cloud-synced classes.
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

  if (window.location.hash && window.location.hash.includes('-section')) {
    setTimeout(() => {
      const target = document.querySelector(window.location.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  }

  // Fallback Popstate Handler (only attached if navigation.js unified popstate router is not active)
  if (!window.__hhNavPopstateBound) {
    window.addEventListener('popstate', (e) => {
      flushDraftState();

    // Check if triggered by an in-page hash jump (e.g. #year11-section)
    if (window.location.hash && window.location.hash.includes('-section')) {
      const targetEl = document.querySelector(window.location.hash);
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
    const pathUnlisted = resolveUnlistedPathname(window.location.pathname);
    const urlView =
      currentUrlParams.get('view') ||
      (popEscape
        ? popEscape.isGallery
          ? 'escape-rooms'
          : 'arcade'
        : popResearchLab
          ? 'research-labs'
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
    const curtain = document.getElementById('page-curtain');
    if (curtain) {
      curtain.classList.add('hidden');
    }

    // Pre-warm full search corpus only if the user hovers/focuses the header search bar
    const headerSearchEl = document.getElementById('header-search-bar');
    if (headerSearchEl) {
      const warmSearchOnce = () => {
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

      const secondaryHydrators = [
        () => import('./engine/narrative_annotator.js').then((m) => m.initDossierPopover?.()),
        () =>
          import('./cme_theater_map.js').then((m) => {
            m.initCmeMapHotkeys?.();
            m.renderFloatingCmeMapButton?.();
          }),
        () => import('./fbe_empire_atlas.js').then((m) => m.initFbeEmpireAtlasHotkeys?.()),
        () => import('./aw_frontier_atlas.js').then((m) => m.initAwFrontierAtlasHotkeys?.()),
        () => import('./cp_britain_whitechapel_atlas.js').then((m) => m.initCpBritainAtlasHotkeys?.()),
        () => import('./ocr_prescribed_sources_vault.js'),
      ];
      let deadline = performance.now() + 50;
      for (const hydrate of secondaryHydrators) {
        try {
          await hydrate();
        } catch (_) {}
        if (performance.now() >= deadline) {
          await yieldToMain();
          deadline = performance.now() + 50;
        }
      }

      if (typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData) {
        return;
      }
      const runIdleWarmup = async () => {
        const idleChunks = [
          () => import('./engine/lesson_renderer.js'),
          () => import('./infographic_viewer.js'),
          () => import('./digital_textbook_reader.js'),
          () => import('./engine/ks2_guidance.js'),
          () => import('./langemarck_myth.js'),
        ];
        let idleDeadline = performance.now() + 50;
        for (const loadChunk of idleChunks) {
          try {
            await loadChunk();
          } catch (_) {}
          if (performance.now() >= idleDeadline) {
            await yieldToMain();
            idleDeadline = performance.now() + 50;
          }
        }
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runIdleWarmup, { timeout: 3000 });
      } else {
        setTimeout(runIdleWarmup, 400);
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

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootHistoryHubApp, { once: true });
} else {
  bootHistoryHubApp();
}
