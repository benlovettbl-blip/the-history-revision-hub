/**
 * Anti-Spam Active Reader & Study XP Tracker
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - Awards +10 Study XP per unique lesson per day (max 8 unique lessons/day = 80 Study XP)
 *   ONLY after 25+ seconds of active visible dwell AND genuine page engagement (scroll/audio/source/stage).
 * - Automatically syncs to Whole-School Rankings (`action=study_submit`) when Pupil Passport is set,
 *   or queues today's lessons and flushes them as soon as the pupil claims their Passport.
 */

import { awardXp } from '../mobile_gamification.js';
import { getScopedChessEndpoint } from './staff_auth.js';
import { loadUnifiedPupilPassport, upsertLocalSchoolMirror } from './school_rankings.js';
import { checkSafeThreeInitials } from '../arcade/games/siege_leaderboard.js';

const DAILY_STUDY_KEY = 'hh_study_xp_daily_v1';
const REQUIRED_DWELL_SECONDS = 25;
const MAX_DAILY_LESSONS = 8;

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function readDailyStudyLog() {
  const today = getTodayIso();
  try {
    const parsed = JSON.parse(localStorage.getItem(DAILY_STUDY_KEY) || 'null');
    if (parsed && parsed.date === today && Array.isArray(parsed.lessons)) {
      return {
        date: today,
        lessons: parsed.lessons,
        pendingCloud: Array.isArray(parsed.pendingCloud) ? parsed.pendingCloud : [],
      };
    }
  } catch (_) {}
  return { date: today, lessons: [], pendingCloud: [] };
}

function writeDailyStudyLog(log) {
  try {
    localStorage.setItem(DAILY_STUDY_KEY, JSON.stringify(log));
  } catch (_) {}
}

function isLocalDevWithoutFunctions() {
  if (typeof window === 'undefined') return true;
  const h = window.location.hostname;
  return (h === 'localhost' || h === '127.0.0.1') && !window.__FORCE_CLOUD_SYNC__;
}

async function postSingleStudyLessonToCloud(passport, lessonKey, unitId) {
  if (isLocalDevWithoutFunctions()) return true;
  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=study_submit'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'study_submit',
        callsign: passport.callsign || '',
        initials: passport.initials,
        yearGroup: passport.yearGroup,
        house: passport.house,
        claimPin: passport.claimPin,
        lessonKey,
        unitId,
      }),
    });
    return res.ok;
  } catch (_) {
    return false;
  }
}

export async function flushPendingStudyXpToCloud() {
  const passport = loadUnifiedPupilPassport();
  if (!checkSafeThreeInitials(passport.initials).valid || !/^\d{4}$/.test(passport.claimPin)) {
    return;
  }
  const log = readDailyStudyLog();
  if (!log.pendingCloud.length) return;

  const remaining = [];
  for (const item of log.pendingCloud) {
    const [uId] = String(item || '').split('__');
    upsertLocalSchoolMirror({
      callsign: passport.callsign || '',
      initials: passport.initials,
      yearGroup: passport.yearGroup,
      house: passport.house,
      source: 'study',
      grantedPts: 10,
      grantedHousePts: 0,
      lessonsIncrement: 1,
    });
    const ok = await postSingleStudyLessonToCloud(passport, item, uId || '');
    if (!ok) remaining.push(item);
  }
  log.pendingCloud = remaining;
  writeDailyStudyLog(log);
}

function showStudyXpToast(countToday, hasPassport) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('hh-study-xp-toast');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.id = 'hh-study-xp-toast';
  el.style.cssText = [
    'position:fixed',
    'right:16px',
    'bottom:88px',
    'z-index:9990',
    'background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%)',
    'border:1.5px solid rgba(56,189,248,0.55)',
    'color:#f8fafc',
    'padding:10px 14px',
    'border-radius:12px',
    'box-shadow:0 10px 28px rgba(2,6,23,0.45)',
    'font-size:0.8rem',
    'font-weight:700',
    'display:flex',
    'align-items:center',
    'gap:10px',
    'max-width:320px',
    'transition:opacity 0.3s ease,transform 0.3s ease',
  ].join(';');

  el.innerHTML = `
    <span style="font-size:1.25rem;">📖</span>
    <div style="line-height:1.32;">
      <div style="color:#7dd3fc;font-weight:900;">+10 Active Reader XP! (${countToday}/${MAX_DAILY_LESSONS} today)</div>
      <div style="font-size:0.71rem;color:#cbd5e1;">
        ${
          hasPassport
            ? 'Added to your Academic &amp; Active Readers Rank!'
            : '<button type="button" onclick="window.openSchoolRankingsModal && window.openSchoolRankingsModal();" style="border:none;background:none;color:#fbbf24;font-weight:800;padding:0;cursor:pointer;text-decoration:underline;">Claim Handle in School Rankings</button> to bank it!'
        }
      </div>
    </div>
  `;

  document.body.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 320);
    }
  }, 3800);
}

function detectCurrentActiveLesson() {
  if (typeof document === 'undefined') return null;
  if (document.body?.classList.contains('staff-mode-active')) return null;

  const donowPanel = document.querySelector('.donow-panel-content[data-unit-id][data-lesson-id]');
  if (donowPanel && donowPanel.offsetParent !== null) {
    const unitId = String(donowPanel.getAttribute('data-unit-id') || '').trim();
    const lessonId = String(donowPanel.getAttribute('data-lesson-id') || '').trim();
    if (unitId && lessonId) {
      return { unitId, lessonId, lessonKey: `${unitId}__${lessonId}` };
    }
  }

  const meta = typeof window !== 'undefined' ? window.currentDoNowUnitMeta : null;
  const narrativeVisible = document.querySelector('.narrative-visual-row, .lesson-narrative-block, .ancient-narrative-card');
  if (meta?.unitId && meta?.lessonId && narrativeVisible && narrativeVisible.offsetParent !== null) {
    return {
      unitId: String(meta.unitId),
      lessonId: String(meta.lessonId),
      lessonKey: `${meta.unitId}__${meta.lessonId}`,
    };
  }
  return null;
}

export function initStudyXpTracker() {
  if (typeof window === 'undefined' || window._hhStudyXpTrackerAttached) return;
  window._hhStudyXpTrackerAttached = true;
  window.hhFlushPendingStudyXp = flushPendingStudyXpToCloud;

  let currentLessonKey = '';
  let currentUnitId = '';
  let currentLessonId = '';
  let dwellSeconds = 0;
  let engagedOnLesson = false;
  let startScrollY = 0;

  const markEngagement = () => {
    engagedOnLesson = true;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (Math.abs((window.scrollY || 0) - startScrollY) >= 200) {
        engagedOnLesson = true;
      }
    },
    { passive: true },
  );

  document.addEventListener(
    'click',
    (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (
        t.closest(
          '.cme-source-drawer, details, .audio-play-btn, .narrative-audio-btn, .hh-solo-card, .donow-sentence-row, .vocab-term-chip, .concept-stepper-btn',
        )
      ) {
        markEngagement();
      }
    },
    { passive: true },
  );

  setInterval(async () => {
    if (document.visibilityState !== 'visible') return;
    const active = detectCurrentActiveLesson();
    if (!active) {
      currentLessonKey = '';
      dwellSeconds = 0;
      engagedOnLesson = false;
      return;
    }

    if (active.lessonKey !== currentLessonKey) {
      currentLessonKey = active.lessonKey;
      currentUnitId = active.unitId;
      currentLessonId = active.lessonId;
      dwellSeconds = 0;
      engagedOnLesson = false;
      startScrollY = window.scrollY || 0;
      return;
    }

    const log = readDailyStudyLog();
    if (log.lessons.includes(currentLessonKey) || log.lessons.length >= MAX_DAILY_LESSONS) {
      return;
    }

    dwellSeconds += 1;
    if (dwellSeconds >= REQUIRED_DWELL_SECONDS && engagedOnLesson) {
      log.lessons.push(currentLessonKey);
      const countToday = log.lessons.length;
      const grantedHousePts = countToday % 2 === 0 ? 1 : 0;

      try {
        awardXp({
          amount: 10,
          source: 'active_reading',
          unitId: currentUnitId,
          lessonId: currentLessonId,
        });
      } catch (_) {}

      const passport = loadUnifiedPupilPassport();
      const hasPassport = checkSafeThreeInitials(passport.initials).valid && /^\d{4}$/.test(passport.claimPin);

      if (hasPassport) {
        upsertLocalSchoolMirror({
          callsign: passport.callsign || '',
          initials: passport.initials,
          yearGroup: passport.yearGroup,
          house: passport.house,
          source: 'study',
          grantedPts: 10,
          grantedHousePts,
          lessonsIncrement: 1,
        });
        writeDailyStudyLog(log);
        showStudyXpToast(countToday, true);
        const ok = await postSingleStudyLessonToCloud(passport, currentLessonKey, currentUnitId);
        if (!ok) {
          const fresh = readDailyStudyLog();
          if (!fresh.pendingCloud.includes(currentLessonKey)) {
            fresh.pendingCloud.push(currentLessonKey);
            writeDailyStudyLog(fresh);
          }
        }
      } else {
        if (!log.pendingCloud.includes(currentLessonKey)) {
          log.pendingCloud.push(currentLessonKey);
        }
        writeDailyStudyLog(log);
        showStudyXpToast(countToday, false);
      }
    }
  }, 1000);
}
