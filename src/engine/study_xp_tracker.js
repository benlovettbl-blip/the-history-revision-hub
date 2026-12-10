/**
 * Unified Active Retrieval, Game, Login Check-In & Active Browsing Cloud Sync Engine
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - Bridges ALL local `awardXp()` events:
 *   • Pure Retrieval (Quizzes, Flashcards, Gap Fill, Term Match, Solo Do Now, Exam Practice):
 *     Full XP up to 300 pts/day, then +10 XP Repetition Mastery Bonus up to 600 pts/day (`action=quiz_submit`).
 *   • Arcade Mini-Games & Escape Rooms: Separate 120 pts/day cap so pure quizzing always leads.
 * - Awards +5 Daily Login Check-In points once per day (`__daily_login__`) plus +10 Active Browsing
 *   points per unique lesson/gallery/timeline/mindmap explored (`action=study_submit`, up to 5 pages/day).
 * - Queues points earned BEFORE claiming a Callsign (plus one-time local XP catch-up) and flushes
 *   them automatically as soon as the pupil claims or logs into their Callsign.
 */

import { awardXp } from '../mobile_gamification.js';
import { getScopedChessEndpoint } from './staff_auth.js';
import {
  fetchWholeSchoolRankings,
  formatOrdinalRank,
  getCallsignDossierSync,
  getEffectiveBankingCallsign,
  loadCallsignDossiers,
  loadUnifiedPupilPassport,
  readLocalSchoolBoard,
  upsertLocalSchoolMirror,
  writeLocalSchoolBoard,
} from './school_rankings.js';
import {
  getAllSyncedRelicIds,
  recordUnitRetrievalProgress,
  showExhibitUnlockToast,
} from './museum_archive.js';

const DAILY_RETRIEVAL_KEY = 'hh_retrieval_xp_daily_v1';
const DAILY_STUDY_KEY = 'hh_study_xp_daily_v1';
const LOCAL_CATCHUP_KEY = 'hh_local_xp_caught_up_v1';
const READING_CREDITED_KEY = 'hh_reading_xp_credited_v1';
const READING_PENDING_KEY = 'hh_reading_xp_pending_v1';
const READING_DAILY_KEY = 'hh_reading_xp_daily_v1';
const FLASHCARD_DAILY_KEY = 'hh_flashcard_xp_daily_v1';

const DAILY_QUIZ_FULL_CAP = 300;
const DAILY_QUIZ_SAFETY_MAX = 600;
const DAILY_ARCADE_CAP = 120;
const DAILY_FLASHCARD_CAP = 40;
const FLASHCARD_PTS_PER_BATCH = 10;
const FLASHCARD_BATCH_SIZE = 5;
const FLASHCARD_MIN_CARD_MS = 2000;
const FLASHCARD_MIN_AFTER_FLIP_MS = 600;
const CLIENT_SUBMIT_COOLDOWN_MS = 20000;
const REQUIRED_BROWSE_SECONDS = 12;
const MAX_DAILY_BROWSE_PAGES = 5;
const MAX_DAILY_READING_STORIES = 4;
const DAILY_LOGIN_PTS = 5;
const BROWSE_PTS_PER_PAGE = 10;
const READING_PTS_PER_STORY = 25;

function isArcadeRetrievalMode(mode = '') {
  const m = String(mode || '').toLowerCase();
  return m === 'arcade' || m === 'escape_room';
}

function isFlashcardRetrievalMode(mode = '') {
  return String(mode || '').toLowerCase() === 'flashcards';
}

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function readDailyRetrievalLog() {
  const today = getTodayIso();
  let carriedPending = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(DAILY_RETRIEVAL_KEY) || 'null');
    if (parsed && Array.isArray(parsed.pendingCloud)) {
      carriedPending = parsed.pendingCloud.slice(-10);
    }
    if (parsed && parsed.date === today) {
      const legacyPts = Math.max(0, Number(parsed.ptsToday) || 0);
      return {
        date: today,
        ptsToday: legacyPts,
        quizPtsToday:
          typeof parsed.quizPtsToday === 'number'
            ? Math.max(0, parsed.quizPtsToday)
            : legacyPts,
        arcadePtsToday: Math.max(0, Number(parsed.arcadePtsToday) || 0),
        flashcardPtsToday: Math.max(0, Number(parsed.flashcardPtsToday) || 0),
        lastSubmitAt: Math.max(0, Number(parsed.lastSubmitAt) || 0),
        pendingCloud: carriedPending,
      };
    }
  } catch (_) {}
  return {
    date: today,
    ptsToday: 0,
    quizPtsToday: 0,
    arcadePtsToday: 0,
    flashcardPtsToday: 0,
    lastSubmitAt: 0,
    pendingCloud: carriedPending,
  };
}

function writeDailyRetrievalLog(log) {
  try {
    localStorage.setItem(DAILY_RETRIEVAL_KEY, JSON.stringify(log));
  } catch (_) {}
}

function readDailyFlashcardLog() {
  const today = getTodayIso();
  try {
    const parsed = JSON.parse(localStorage.getItem(FLASHCARD_DAILY_KEY) || 'null');
    if (parsed && parsed.date === today) {
      return {
        date: today,
        creditedCards: Array.isArray(parsed.creditedCards) ? parsed.creditedCards : [],
        pendingCount: Math.max(0, Math.floor(Number(parsed.pendingCount) || 0)),
        ptsToday: Math.max(0, Math.floor(Number(parsed.ptsToday) || 0)),
      };
    }
  } catch (_) {}
  return { date: today, creditedCards: [], pendingCount: 0, ptsToday: 0 };
}

function writeDailyFlashcardLog(log) {
  try {
    localStorage.setItem(
      FLASHCARD_DAILY_KEY,
      JSON.stringify({
        date: log.date || getTodayIso(),
        creditedCards: (Array.isArray(log.creditedCards) ? log.creditedCards : []).slice(-400),
        pendingCount: Math.max(0, Math.floor(Number(log.pendingCount) || 0)),
        ptsToday: Math.max(0, Math.floor(Number(log.ptsToday) || 0)),
      }),
    );
  } catch (_) {}
}

function normalizeFlashcardKey(unitId = '', cardKey = '') {
  const u = String(unitId || 'unit').trim().toLowerCase().slice(0, 40);
  const k = String(cardKey || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 120);
  return k ? `${u}::${k}` : '';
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

function computeExpectedRetrievalPts(mode = 'quiz', accuracy = 100, total = 5, requestedPts = 0) {
  const m = String(mode || 'quiz').toLowerCase();
  const req = Math.max(0, Math.round(Number(requestedPts) || 0));
  if (m === 'local_catchup') return Math.max(5, Math.min(45, req || 15));
  if (m === 'arcade' || m === 'escape_room') return Math.max(10, Math.min(30, req || 20));
  if (m === 'flashcards') return FLASHCARD_PTS_PER_BATCH;
  if (accuracy >= 95) return Math.max(25, Math.min(30, req || 25));
  if (accuracy >= 80) return Math.max(20, Math.min(25, req || 20));
  if (accuracy >= 60) return Math.max(15, Math.min(20, req || 15));
  return Math.max(5, Math.min(15, req || 10));
}

async function postRetrievalSessionToCloud(passport, session) {
  if (isLocalDevWithoutFunctions()) {
    const log = readDailyRetrievalLog();
    const arcadeMode = isArcadeRetrievalMode(session.mode);
    const flashcardMode = isFlashcardRetrievalMode(session.mode);
    const nowMs = Date.now();
    if (session.mode !== 'local_catchup' && nowMs - Number(log.lastSubmitAt || 0) < CLIENT_SUBMIT_COOLDOWN_MS) {
      return {
        ok: true,
        cooldown: true,
        grantedPts: 0,
        grantedHousePts: 0,
        isArcadeMode: arcadeMode,
        isFlashcardMode: flashcardMode,
        dailyTotal: arcadeMode
          ? log.arcadePtsToday
          : flashcardMode
            ? log.flashcardPtsToday
            : log.quizPtsToday,
      };
    }
    const expected = computeExpectedRetrievalPts(
      session.mode,
      session.accuracy,
      session.total,
      session.requestedPts,
    );
    let grantedPts = 0;
    let dailyCapped = false;
    let isRepetitionBonus = false;

    if (arcadeMode) {
      const rem = Math.max(0, DAILY_ARCADE_CAP - log.arcadePtsToday);
      grantedPts = Math.min(expected, rem);
      dailyCapped = rem <= 0;
      log.arcadePtsToday += grantedPts;
    } else if (flashcardMode) {
      const remFc = Math.max(0, DAILY_FLASHCARD_CAP - log.flashcardPtsToday);
      grantedPts = Math.min(expected, remFc);
      dailyCapped = remFc <= 0;
      log.flashcardPtsToday += grantedPts;
      log.quizPtsToday += grantedPts;
    } else if (log.quizPtsToday < DAILY_QUIZ_FULL_CAP) {
      const remFull = DAILY_QUIZ_FULL_CAP - log.quizPtsToday;
      grantedPts = Math.min(expected, Math.max(10, remFull));
      log.quizPtsToday += grantedPts;
    } else if (log.quizPtsToday < DAILY_QUIZ_SAFETY_MAX) {
      const repBonus = Number(session.accuracy) >= 60 ? 10 : 5;
      grantedPts = Math.min(repBonus, DAILY_QUIZ_SAFETY_MAX - log.quizPtsToday);
      isRepetitionBonus = grantedPts > 0;
      dailyCapped = grantedPts <= 0;
      log.quizPtsToday += grantedPts;
    } else {
      dailyCapped = true;
    }

    const prevCombined = log.ptsToday;
    const nextCombined = log.quizPtsToday + log.arcadePtsToday;
    const grantedHousePts = Math.max(0, Math.floor(nextCombined / 60) - Math.floor(prevCombined / 60));
    log.ptsToday = nextCombined;
    if (grantedPts > 0) log.lastSubmitAt = nowMs;
    writeDailyRetrievalLog(log);
    if (grantedPts > 0) {
      const syncedIds = getAllSyncedRelicIds();
      upsertLocalSchoolMirror({
        callsign: passport.callsign,
        yearGroup: passport.yearGroup,
        house: passport.house,
        source: 'quiz',
        grantedPts,
        grantedHousePts,
        quizzesIncrement: 1,
        relicIds: syncedIds,
        relicsCount: syncedIds.length,
      });
    }
    return {
      ok: true,
      grantedPts,
      grantedHousePts,
      dailyCapped,
      isArcadeMode: arcadeMode,
      isFlashcardMode: flashcardMode,
      isRepetitionBonus,
      dailyTotal: arcadeMode
        ? log.arcadePtsToday
        : flashcardMode
          ? log.flashcardPtsToday
          : log.quizPtsToday,
    };
  }

  try {
    const syncedIds = getAllSyncedRelicIds();
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=quiz_submit'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'quiz_submit',
        callsign: passport.callsign || '',
        yearGroup: passport.yearGroup,
        house: passport.house,
        claimPin: passport.claimPin,
        mode: session.mode || 'quiz',
        accuracy: Math.round(Number(session.accuracy) || 0),
        total: Math.round(Number(session.total) || 5),
        requestedPts: Math.round(Number(session.requestedPts) || 0),
        unitId: session.unitId || '',
        sessionId: session.sessionId || '',
        relicIds: syncedIds,
        relicsCount: syncedIds.length,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not sync points.' };
    }
    if (Array.isArray(data.entries)) {
      writeLocalSchoolBoard(data);
    } else if (data.grantedPts > 0) {
      upsertLocalSchoolMirror({
        callsign: passport.callsign,
        yearGroup: passport.yearGroup,
        house: passport.house,
        source: 'quiz',
        grantedPts: data.grantedPts,
        grantedHousePts: data.grantedHousePts || 0,
        quizzesIncrement: 1,
        relicIds: syncedIds,
        relicsCount: syncedIds.length,
      });
    }
    const log = readDailyRetrievalLog();
    if (typeof data.quizPtsToday === 'number') log.quizPtsToday = data.quizPtsToday;
    if (typeof data.arcadePtsToday === 'number') log.arcadePtsToday = data.arcadePtsToday;
    if (typeof data.flashcardPtsToday === 'number') log.flashcardPtsToday = data.flashcardPtsToday;
    if (typeof data.dailyTotal === 'number') {
      log.ptsToday =
        typeof data.quizPtsToday === 'number'
          ? data.quizPtsToday + (data.arcadePtsToday || 0)
          : data.dailyTotal;
    }
    if (Number(data.grantedPts) > 0) {
      log.lastSubmitAt = Date.now();
    }
    writeDailyRetrievalLog(log);
    return {
      ok: true,
      duplicate: Boolean(data.duplicate),
      cooldown: Boolean(data.cooldown),
      grantedPts: Number(data.grantedPts) || 0,
      grantedHousePts: Number(data.grantedHousePts) || 0,
      dailyCapped: Boolean(data.dailyCapped),
      isArcadeMode: Boolean(data.isArcadeMode ?? isArcadeRetrievalMode(session.mode)),
      isFlashcardMode: Boolean(data.isFlashcardMode ?? isFlashcardRetrievalMode(session.mode)),
      isRepetitionBonus: Boolean(data.isRepetitionBonus),
      dailyTotal: Number(data.dailyTotal) || log.quizPtsToday,
    };
  } catch (_) {
    return { ok: false, networkError: true };
  }
}

async function postStudyItemToCloud(passport, lessonKey, unitId = '') {
  const isDailyLogin = lessonKey === '__daily_login__';
  if (isLocalDevWithoutFunctions()) {
    const log = readDailyStudyLog();
    if (log.lessons.includes(lessonKey)) {
      return { ok: true, alreadyCredited: true, grantedPts: 0 };
    }
    const browsedCount = log.lessons.filter((k) => k !== '__daily_login__').length;
    if (!isDailyLogin && browsedCount >= MAX_DAILY_BROWSE_PAGES) {
      return { ok: true, dailyCapped: true, grantedPts: 0 };
    }
    log.lessons.push(lessonKey);
    writeDailyStudyLog(log);
    const nextBrowsed = isDailyLogin ? browsedCount : browsedCount + 1;
    const localGrantedPts = isDailyLogin ? DAILY_LOGIN_PTS : BROWSE_PTS_PER_PAGE;
    const grantedHousePts = !isDailyLogin && nextBrowsed === MAX_DAILY_BROWSE_PAGES ? 1 : 0;
    upsertLocalSchoolMirror({
      callsign: passport.callsign,
      yearGroup: passport.yearGroup,
      house: passport.house,
      source: 'study',
      grantedPts: localGrantedPts,
      grantedHousePts,
      lessonsIncrement: isDailyLogin ? 0 : 1,
    });
    return {
      ok: true,
      grantedPts: localGrantedPts,
      grantedHousePts,
      lessonsToday: nextBrowsed,
    };
  }

  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=study_submit'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'study_submit',
        callsign: passport.callsign || '',
        yearGroup: passport.yearGroup,
        house: passport.house,
        claimPin: passport.claimPin,
        lessonKey,
        unitId: unitId || '',
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not sync study points.' };
    }
    if (Array.isArray(data.entries)) {
      writeLocalSchoolBoard(data);
    } else if (data.grantedPts > 0) {
      upsertLocalSchoolMirror({
        callsign: passport.callsign,
        yearGroup: passport.yearGroup,
        house: passport.house,
        source: 'study',
        grantedPts: data.grantedPts,
        grantedHousePts: data.grantedHousePts || 0,
        lessonsIncrement: isDailyLogin ? 0 : 1,
      });
    }
    const log = readDailyStudyLog();
    if (!log.lessons.includes(lessonKey)) {
      log.lessons.push(lessonKey);
      writeDailyStudyLog(log);
    }
    return {
      ok: true,
      alreadyCredited: Boolean(data.alreadyCredited),
      dailyCapped: Boolean(data.dailyCapped),
      grantedPts: Number(data.grantedPts) || 0,
      grantedHousePts: Number(data.grantedHousePts) || 0,
      lessonsToday: Number(data.lessonsToday) || 0,
    };
  } catch (_) {
    return { ok: false, networkError: true };
  }
}

function readReadingCreditedList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(READING_CREDITED_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function markReadingStoryCredited(callsign, storyKey) {
  const lower = String(callsign || '').trim().toLowerCase();
  if (!lower || !storyKey) return;
  const token = `${lower}:${storyKey}`;
  const list = readReadingCreditedList();
  if (!list.includes(token)) {
    list.push(token);
    try {
      localStorage.setItem(READING_CREDITED_KEY, JSON.stringify(list.slice(-240)));
    } catch (_) {}
  }
}

export function isReadingStoryCreditedForCallsign(callsign, storyKey) {
  const lower = String(callsign || '').trim().toLowerCase();
  if (!lower || !storyKey) return false;
  return readReadingCreditedList().includes(`${lower}:${storyKey}`);
}

function readPendingReadingStories() {
  try {
    const parsed = JSON.parse(localStorage.getItem(READING_PENDING_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writePendingReadingStories(items) {
  try {
    localStorage.setItem(READING_PENDING_KEY, JSON.stringify((items || []).slice(-10)));
  } catch (_) {}
}

function readDailyReadingLog() {
  const today = getTodayIso();
  try {
    const parsed = JSON.parse(localStorage.getItem(READING_DAILY_KEY) || 'null');
    if (parsed && parsed.date === today && typeof parsed.counts === 'object') {
      return { date: today, counts: parsed.counts || {} };
    }
  } catch (_) {}
  return { date: today, counts: {} };
}

function writeDailyReadingLog(log) {
  try {
    localStorage.setItem(READING_DAILY_KEY, JSON.stringify(log));
  } catch (_) {}
}

async function postReadingStoryToCloud(passport, storyKey, unitId = '') {
  const lower = String(passport?.callsign || '').trim().toLowerCase();
  if (!lower || !storyKey) {
    return { ok: false, error: 'Missing Callsign or story key.' };
  }
  if (String(unitId || '').toLowerCase().startsWith('ks2_') && ['Y7', 'Y8', 'Y9', 'Y10', 'Y11'].includes(passport.yearGroup)) {
    return { ok: true, ks2CrossStageBlocked: true, grantedPts: 0, grantedHousePts: 0 };
  }

  if (isLocalDevWithoutFunctions()) {
    if (isReadingStoryCreditedForCallsign(passport.callsign, storyKey)) {
      return { ok: true, alreadyCredited: true, grantedPts: 0, grantedHousePts: 0 };
    }
    const dailyLog = readDailyReadingLog();
    const todayCount = Number(dailyLog.counts[lower]) || 0;
    if (todayCount >= MAX_DAILY_READING_STORIES) {
      return { ok: true, dailyCapped: true, grantedPts: 0, grantedHousePts: 0, storiesToday: todayCount };
    }
    dailyLog.counts[lower] = todayCount + 1;
    writeDailyReadingLog(dailyLog);
    markReadingStoryCredited(passport.callsign, storyKey);
    const totalCreditedForUser = readReadingCreditedList().filter((t) => t.startsWith(`${lower}:`)).length;
    const grantedHousePts = totalCreditedForUser % 2 === 0 ? 1 : 0;
    upsertLocalSchoolMirror({
      callsign: passport.callsign,
      yearGroup: passport.yearGroup,
      house: passport.house,
      source: 'reading',
      grantedPts: READING_PTS_PER_STORY,
      grantedHousePts,
      storiesIncrement: 1,
    });
    return {
      ok: true,
      grantedPts: READING_PTS_PER_STORY,
      grantedHousePts,
      storiesToday: todayCount + 1,
    };
  }

  try {
    const res = await fetch(getScopedChessEndpoint('/api/chess_sync', 'action=reading_submit'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'reading_submit',
        callsign: passport.callsign || '',
        yearGroup: passport.yearGroup,
        house: passport.house,
        claimPin: passport.claimPin,
        storyKey,
        unitId: unitId || '',
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not sync Reading points.' };
    }
    if (Array.isArray(data.entries)) {
      writeLocalSchoolBoard(data);
    } else if (data.grantedPts > 0) {
      upsertLocalSchoolMirror({
        callsign: passport.callsign,
        yearGroup: passport.yearGroup,
        house: passport.house,
        source: 'reading',
        grantedPts: data.grantedPts,
        grantedHousePts: data.grantedHousePts || 0,
        storiesIncrement: 1,
      });
    }
    if (data.alreadyCredited || Number(data.grantedPts) > 0) {
      markReadingStoryCredited(passport.callsign, storyKey);
    }
    return {
      ok: true,
      alreadyCredited: Boolean(data.alreadyCredited),
      dailyCapped: Boolean(data.dailyCapped),
      ks2CrossStageBlocked: Boolean(data.ks2CrossStageBlocked),
      grantedPts: Number(data.grantedPts) || 0,
      grantedHousePts: Number(data.grantedHousePts) || 0,
      storiesToday: Number(data.storiesToday) || 0,
    };
  } catch (_) {
    return { ok: false, networkError: true };
  }
}

function shouldSuppressRankingsToast() {
  if (typeof document === 'undefined' || !document.body) return true;
  if (document.fullscreenElement) return true;
  if (document.querySelector('.donow-presentation-mode')) return true;

  // On desktop/classroom smartboards (Staff Mode), never pop up XP or Callsign prompts unless a pupil Callsign+PIN is signed in
  if (document.body.classList.contains('staff-mode-active')) {
    const passport = loadUnifiedPupilPassport();
    const activeCallsign = getEffectiveBankingCallsign(passport);
    const hasSignedInPupil = Boolean(activeCallsign && /^\d{4}$/.test(passport.claimPin));
    if (!hasSignedInPupil) return true;
  }
  return false;
}

function showRankingsSyncToast({
  icon = '🏆',
  headline = '',
  subline = '',
  durationMs = 4200,
}) {
  if (typeof document === 'undefined' || !headline) return;
  if (shouldSuppressRankingsToast()) return;
  const existing = document.getElementById('hh-study-xp-toast');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.id = 'hh-study-xp-toast';
  el.className = 'no-print';
  el.style.cssText = [
    'position:fixed',
    'right:16px',
    'bottom:88px',
    'z-index:9990',
    'background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%)',
    'border:1.5px solid rgba(56,189,248,0.55)',
    'color:#f8fafc',
    'padding:11px 15px',
    'border-radius:13px',
    'box-shadow:0 10px 28px rgba(2,6,23,0.48)',
    'font-size:0.81rem',
    'font-weight:700',
    'display:flex',
    'align-items:center',
    'gap:10px',
    'max-width:340px',
    'transition:opacity 0.3s ease,transform 0.3s ease',
  ].join(';');

  el.innerHTML = `
    <span style="font-size:1.3rem;">${icon}</span>
    <div style="line-height:1.35;">
      <div style="color:#7dd3fc;font-weight:900;">${headline}</div>
      <div style="font-size:0.72rem;color:#cbd5e1;">${subline}</div>
    </div>
  `;

  document.body.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 320);
    }
  }, durationMs);
}

function getEntryAcademicPts(entry) {
  if (!entry) return 0;
  const sum =
    (Number(entry.blitzPts) || 0) +
    (Number(entry.siegePts) || 0) +
    (Number(entry.quizPts) || 0) +
    (Number(entry.studyPts) || 0) +
    (Number(entry.readingPts) || 0);
  return sum > 0 ? sum : Math.max(0, (Number(entry.seasonPts) || 0) - (Number(entry.chessPts) || 0));
}

function snapshotAcademicStanding(callsign) {
  const lower = String(callsign || '').trim().toLowerCase();
  if (!lower) return { rank: 0, ordered: [] };
  const board = readLocalSchoolBoard();
  const ordered = (Array.isArray(board?.entries) ? board.entries : [])
    .filter((e) => e && e.callsign && getEntryAcademicPts(e) > 0)
    .sort((a, b) => getEntryAcademicPts(b) - getEntryAcademicPts(a));
  const idx = ordered.findIndex((e) => String(e.callsign || '').trim().toLowerCase() === lower);
  return {
    rank: idx >= 0 ? idx + 1 : 0,
    ordered: ordered.map((e) => ({ callsign: String(e.callsign), stealth: Boolean(e.stealth) })),
  };
}

function isKs2SafeguardActive() {
  if (typeof window === 'undefined') return false;
  if (typeof document !== 'undefined' && document.body?.classList.contains('ks2-mode-active')) return true;
  const uid = String(window.currentUnitId || '').toLowerCase();
  return uid.startsWith('ks2_') || window.location.search.includes('portal=ks2');
}

async function computeRivalOvertakeNote(prevSnap, callsign) {
  const lower = String(callsign || '').trim().toLowerCase();
  if (!lower || !prevSnap || prevSnap.ordered.length === 0) return '';
  const curSnap = snapshotAcademicStanding(callsign);
  if (!curSnap.rank) return '';

  const climbed =
    (prevSnap.rank > 0 && curSnap.rank < prevSnap.rank) ||
    (prevSnap.rank === 0 && curSnap.rank <= prevSnap.ordered.length);
  if (!climbed) return '';

  const prevSet = new Set(prevSnap.ordered.map((item) => item.callsign));
  const passedIdx = curSnap.ordered.findIndex(
    (item, idx) => idx >= curSnap.rank && item.callsign.toLowerCase() !== lower && prevSet.has(item.callsign),
  );
  const overtaken = passedIdx >= 0 ? curSnap.ordered[passedIdx] : null;
  if (!overtaken?.callsign) return '';

  const ordinal = formatOrdinalRank(curSnap.rank);
  if (overtaken.stealth) {
    return `You just passed a Mystery Scholar for ${ordinal} on School Rankings.`;
  }

  await loadCallsignDossiers().catch(() => ({}));
  const dossier = getCallsignDossierSync(overtaken.callsign);
  const ks2Lock = isKs2SafeguardActive();
  const teaserOk =
    dossier?.teaser && (!ks2Lock || !dossier.unitId || String(dossier.unitId).startsWith('ks2_'));
  return teaserOk
    ? `You just passed ${overtaken.callsign} for ${ordinal} — ${dossier.teaser}`
    : `You just passed ${overtaken.callsign} for ${ordinal} on School Rankings.`;
}

function appendLegacySwapPrompt(subline, isLegacyCallsign = false) {
  if (!isLegacyCallsign) return subline;
  return `${subline} &bull; <button type="button" onclick="window.openSchoolRankingsPage ? window.openSchoolRankingsPage({ openPassport: true }) : (window.switchView && window.switchView('rankings'));" style="border:none;background:none;color:#fbbf24;font-weight:800;padding:0;cursor:pointer;text-decoration:underline;">Swap to a new title &rarr;</button>`;
}

function showRetrievalXpToast({
  grantedPts = 0,
  grantedHousePts = 0,
  dailyCapped = false,
  dailyTotal = 0,
  isArcadeMode = false,
  isFlashcardMode = false,
  isRepetitionBonus = false,
  hasPassport = false,
  isLegacyCallsign = false,
  queuedPts = 0,
  overtakeNote = '',
}) {
  if (!hasPassport) {
    showRankingsSyncToast({
      icon: '🏆',
      headline: `🧠 +${queuedPts} Rankings Pts Ready!`,
      subline: `<button type="button" onclick="window.openSchoolRankingsPage ? window.openSchoolRankingsPage({ openPassport: true }) : (window.switchView && window.switchView('rankings'));" style="border:none;background:none;color:#fbbf24;font-weight:800;padding:0;cursor:pointer;text-decoration:underline;">Claim or Log In to your Callsign</button> to bank them onto School Rankings!`,
    });
    return;
  }
  if (dailyCapped || grantedPts <= 0) {
    if (isFlashcardMode) {
      showRankingsSyncToast({
        icon: '🃏',
        headline: `Flashcard XP Cap Reached (${DAILY_FLASHCARD_CAP}/${DAILY_FLASHCARD_CAP} Pts Today)`,
        subline: 'Switch to Quick Quiz, Gap Fill or Term Match to keep earning full Academic Points!',
      });
    } else if (isArcadeMode) {
      showRankingsSyncToast({
        icon: '🕹️',
        headline: `Arcade Cap Reached (${DAILY_ARCADE_CAP}/${DAILY_ARCADE_CAP} Pts Today)`,
        subline: 'Practise Quizzes, Gap Fill or explore Lessons to keep earning Academic Points!',
      });
    } else {
      showRankingsSyncToast({
        icon: '🌟',
        headline: `Incredible Revision Marathon! (${dailyTotal} Quiz Pts Today)`,
        subline: 'Every extra round still sharpens your Weak Spots & long-term memory!',
      });
    }
    return;
  }
  if (isRepetitionBonus) {
    showRankingsSyncToast({
      icon: '🔁',
      headline: `+${grantedPts} Repetition Mastery Pts${grantedHousePts > 0 ? ` & +${grantedHousePts} House Pt` : ''}!`,
      subline: appendLegacySwapPrompt(`Spaced repetition banked to School Rankings (${dailyTotal} Quiz Pts today)`, isLegacyCallsign),
      durationMs: isLegacyCallsign ? 5600 : 4200,
    });
    return;
  }
  const baseSub = isFlashcardMode
    ? `Flashcards banked to School Rankings (${dailyTotal}/${DAILY_FLASHCARD_CAP} Flashcard pts today)`
    : isArcadeMode
      ? `Auto-banked to School Rankings (${dailyTotal}/${DAILY_ARCADE_CAP} Arcade pts today)`
      : `Auto-banked to School Rankings (${dailyTotal}/${DAILY_QUIZ_FULL_CAP} full-rate Quiz pts today, then +10/round)`;
  showRankingsSyncToast({
    icon: isFlashcardMode ? '🃏' : '🏆',
    headline: `🧠 +${grantedPts} Academic Pts${grantedHousePts > 0 ? ` & +${grantedHousePts} House Pt` : ''}!`,
    subline: appendLegacySwapPrompt(overtakeNote || baseSub, isLegacyCallsign),
    durationMs: overtakeNote || isLegacyCallsign ? 5600 : 4200,
  });
}

/**
 * Call whenever a pupil finishes an active retrieval, quiz, flashcard, gap-fill, or arcade round.
 */
export async function recordRetrievalXp({
  mode = 'quiz',
  accuracy = 100,
  score = 0,
  total = 5,
  maxCombo = 0,
  requestedPts = 0,
  unitId = '',
  alsoAwardLocalXp = false,
} = {}) {
  const cleanAcc = Math.max(0, Math.min(100, Math.round(Number(accuracy) || 0)));
  const cleanTotal = Math.max(1, Math.round(Number(total) || 5));
  const safeScore = Number.isFinite(Number(score)) ? Math.max(0, Math.round(Number(score))) : 0;
  const safeCombo = Math.max(0, Math.round(Number(maxCombo) || 0));
  const cleanReqPts = Math.max(0, Math.min(50, Math.round(Number(requestedPts) || 0)));

  const session = {
    mode: String(mode || 'quiz').toLowerCase(),
    accuracy: cleanAcc,
    score: safeScore,
    total: cleanTotal,
    requestedPts: cleanReqPts,
    unitId: String(unitId || (typeof window !== 'undefined' ? window.currentUnitId || '' : '')),
    sessionId: `rq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  };

  const flashcardMode = isFlashcardRetrievalMode(session.mode);
  const expectedPts = computeExpectedRetrievalPts(
    session.mode,
    cleanAcc,
    cleanTotal,
    cleanReqPts,
  );

  // Progress Unit Museum Exhibition Archive on genuine unit retrieval rounds (Blitz, Quiz, Cloze, Match, Do Now)
  if (
    session.unitId &&
    session.mode !== 'local_catchup' &&
    !flashcardMode &&
    !isArcadeRetrievalMode(session.mode)
  ) {
    const museumRes = recordUnitRetrievalProgress({
      unitId: session.unitId,
      cardsAnswered: cleanTotal,
      correctCount: safeScore,
      accuracy: cleanAcc,
      maxCombo: safeCombo,
      totalCards: cleanTotal,
      source: session.mode,
    });
    if (Array.isArray(museumRes?.newlyUnlocked) && museumRes.newlyUnlocked.length > 0) {
      showExhibitUnlockToast(museumRes.newlyUnlocked);
    }
  }

  // Client-side pre-flight anti-spam guard for cooldowns & daily flashcard cap
  const preLog = readDailyRetrievalLog();
  const nowMs = Date.now();
  if (
    session.mode !== 'local_catchup' &&
    nowMs - Number(preLog.lastSubmitAt || 0) < CLIENT_SUBMIT_COOLDOWN_MS
  ) {
    return { ok: true, cooldown: true, grantedPts: 0 };
  }
  if (flashcardMode && preLog.flashcardPtsToday >= DAILY_FLASHCARD_CAP) {
    showRetrievalXpToast({
      hasPassport: true,
      grantedPts: 0,
      dailyCapped: true,
      dailyTotal: preLog.flashcardPtsToday,
      isFlashcardMode: true,
    });
    return { ok: true, dailyCapped: true, grantedPts: 0, isFlashcardMode: true };
  }

  const passport = loadUnifiedPupilPassport();
  const activeCallsign = getEffectiveBankingCallsign(passport);
  const isLegacyCallsign = !passport.callsign && Boolean(passport.legacyCallsign);
  const hasPassport = Boolean(activeCallsign && /^\d{4}$/.test(passport.claimPin));

  if (!hasPassport) {
    const log = readDailyRetrievalLog();
    const grantedLocal = flashcardMode
      ? Math.min(expectedPts, Math.max(0, DAILY_FLASHCARD_CAP - log.flashcardPtsToday))
      : expectedPts;
    if (grantedLocal <= 0) {
      showRetrievalXpToast({
        hasPassport: true,
        grantedPts: 0,
        dailyCapped: true,
        dailyTotal: log.flashcardPtsToday,
        isFlashcardMode: flashcardMode,
      });
      return { ok: true, dailyCapped: true, grantedPts: 0, isFlashcardMode: flashcardMode };
    }
    log.lastSubmitAt = nowMs;
    if (flashcardMode) {
      log.flashcardPtsToday += grantedLocal;
    }
    if (log.pendingCloud.length < 10) {
      log.pendingCloud.push(session);
    }
    writeDailyRetrievalLog(log);
    if (alsoAwardLocalXp) {
      try {
        awardXp({
          amount: grantedLocal,
          source: session.mode,
          unitId: session.unitId,
          skipCloudSync: true,
        });
      } catch (_) {}
    }
    showRetrievalXpToast({ hasPassport: false, queuedPts: grantedLocal });
    return { ok: true, queued: true, queuedPts: grantedLocal, grantedPts: grantedLocal };
  }

  const effectivePassport = { ...passport, callsign: activeCallsign };
  const prevStanding = snapshotAcademicStanding(activeCallsign);
  const res = await postRetrievalSessionToCloud(effectivePassport, session);
  if (res.ok) {
    if (!res.duplicate && !res.cooldown) {
      if (alsoAwardLocalXp && res.grantedPts > 0) {
        try {
          awardXp({
            amount: res.grantedPts,
            source: session.mode,
            unitId: session.unitId,
            skipCloudSync: true,
          });
        } catch (_) {}
      }
      const overtakeNote = res.grantedPts > 0 ? await computeRivalOvertakeNote(prevStanding, activeCallsign) : '';
      showRetrievalXpToast({
        hasPassport: true,
        isLegacyCallsign,
        grantedPts: res.grantedPts,
        grantedHousePts: res.grantedHousePts,
        dailyCapped: res.dailyCapped,
        dailyTotal: res.dailyTotal,
        isArcadeMode: res.isArcadeMode,
        isFlashcardMode: res.isFlashcardMode,
        isRepetitionBonus: res.isRepetitionBonus,
        overtakeNote,
      });
    }
    return res;
  }

  if (res.networkError || isLegacyCallsign) {
    const log = readDailyRetrievalLog();
    const grantedOffline = flashcardMode
      ? Math.min(expectedPts, Math.max(0, DAILY_FLASHCARD_CAP - log.flashcardPtsToday))
      : expectedPts;
    if (grantedOffline > 0) {
      log.lastSubmitAt = nowMs;
      if (flashcardMode) log.flashcardPtsToday += grantedOffline;
      if (log.pendingCloud.length < 10) {
        log.pendingCloud.push(session);
      }
      writeDailyRetrievalLog(log);
      if (alsoAwardLocalXp) {
        try {
          awardXp({
            amount: grantedOffline,
            source: session.mode,
            unitId: session.unitId,
            skipCloudSync: true,
          });
        } catch (_) {}
      }
      if (!res.networkError && isLegacyCallsign) {
        showRetrievalXpToast({ hasPassport: false, queuedPts: grantedOffline });
      }
    }
  }
  return res;
}

/**
 * Anti-spam flashcard mastery gate shared by Desktop Self-Quiz, Mobile Quiz Arena,
 * and Quiz Zone Flashcard Frenzy.
 *
 * Prevents spamming 'Mastered' / 'Got It' for XP by enforcing:
 * 1. Flip-first verification (must reveal answer before rating).
 * 2. Minimum active-recall dwell time (>= 2.0s on card, >= 0.6s after flip).
 * 3. Daily unique-card deduplication (Reset/Shuffle/Toggle cannot re-farm same cards).
 * 4. Shared daily Flashcard XP cap (40 pts/day = 4 batches of 5 genuine cards).
 */
export function recordFlashcardCardMastery({
  unitId = '',
  cardKey = '',
  hasFlipped = false,
  cardShownAt = 0,
  cardFlippedAt = 0,
  flushDeck = false,
  minFlushCards = 3,
} = {}) {
  const fcLog = readDailyFlashcardLog();
  const retLog = readDailyRetrievalLog();
  const effectivePtsToday = Math.max(fcLog.ptsToday, retLog.flashcardPtsToday);
  if (effectivePtsToday >= DAILY_FLASHCARD_CAP) {
    return {
      countedForXp: false,
      reason: 'daily_cap_reached',
      batchAwarded: false,
      awardedPts: 0,
      dailyCapped: true,
      dailyPts: effectivePtsToday,
      dailyCap: DAILY_FLASHCARD_CAP,
      pendingCount: fcLog.pendingCount,
      batchSize: FLASHCARD_BATCH_SIZE,
    };
  }

  let countedForXp = false;
  let reason = 'ok';

  if (cardKey) {
    const now = Date.now();
    const totalMs = cardShownAt > 0 ? now - cardShownAt : 0;
    const afterFlipMs = cardFlippedAt > 0 ? now - cardFlippedAt : 0;
    const normKey = normalizeFlashcardKey(unitId, cardKey);

    if (!hasFlipped) {
      reason = 'not_flipped';
    } else if (totalMs < FLASHCARD_MIN_CARD_MS || afterFlipMs < FLASHCARD_MIN_AFTER_FLIP_MS) {
      reason = 'too_fast';
    } else if (!normKey || fcLog.creditedCards.includes(normKey)) {
      reason = 'already_credited_today';
    } else {
      fcLog.creditedCards.push(normKey);
      fcLog.pendingCount += 1;
      countedForXp = true;
    }
  }

  const shouldAwardBatch =
    fcLog.pendingCount >= FLASHCARD_BATCH_SIZE ||
    (flushDeck && fcLog.pendingCount >= Math.max(1, minFlushCards));

  let batchAwarded = false;
  let awardedPts = 0;

  if (shouldAwardBatch) {
    const remPts = Math.max(0, DAILY_FLASHCARD_CAP - effectivePtsToday);
    const batchPts = Math.min(FLASHCARD_PTS_PER_BATCH, remPts);
    const batchCount = fcLog.pendingCount;
    if (batchPts > 0) {
      // Only consume batch & fire XP if outside the 20s cooldown; otherwise keep cards banked for the next eligible card
      const sinceLast = Date.now() - Number(retLog.lastSubmitAt || 0);
      if (sinceLast >= CLIENT_SUBMIT_COOLDOWN_MS) {
        fcLog.pendingCount = 0;
        fcLog.ptsToday = effectivePtsToday + batchPts;
        batchAwarded = true;
        awardedPts = batchPts;
        writeDailyFlashcardLog(fcLog);
        recordRetrievalXp({
          mode: 'flashcards',
          accuracy: 100,
          score: batchCount,
          total: batchCount,
          requestedPts: batchPts,
          unitId,
          alsoAwardLocalXp: true,
        });
        return {
          countedForXp,
          reason: countedForXp ? 'batch_awarded' : reason,
          batchAwarded: true,
          awardedPts: batchPts,
          dailyCapped: fcLog.ptsToday >= DAILY_FLASHCARD_CAP,
          dailyPts: fcLog.ptsToday,
          dailyCap: DAILY_FLASHCARD_CAP,
          pendingCount: 0,
          batchSize: FLASHCARD_BATCH_SIZE,
        };
      } else {
        reason = countedForXp ? 'cooldown_queued' : reason;
      }
    }
  }

  writeDailyFlashcardLog(fcLog);
  return {
    countedForXp,
    reason,
    batchAwarded,
    awardedPts,
    dailyCapped: effectivePtsToday >= DAILY_FLASHCARD_CAP,
    dailyPts: effectivePtsToday,
    dailyCap: DAILY_FLASHCARD_CAP,
    pendingCount: fcLog.pendingCount,
    batchSize: FLASHCARD_BATCH_SIZE,
  };
}

export function getFlashcardDailyXpStatus() {
  const fcLog = readDailyFlashcardLog();
  const retLog = readDailyRetrievalLog();
  const ptsToday = Math.max(fcLog.ptsToday, retLog.flashcardPtsToday);
  return {
    ptsToday,
    cap: DAILY_FLASHCARD_CAP,
    remainingPts: Math.max(0, DAILY_FLASHCARD_CAP - ptsToday),
    pendingCount: fcLog.pendingCount,
    batchSize: FLASHCARD_BATCH_SIZE,
    dailyCapped: ptsToday >= DAILY_FLASHCARD_CAP,
  };
}

/**
 * Call when a pupil completes all 3 Quick Checks on a Literary Companion story.
 * Queues +25 Reading Pts if completed on a logged-out parent's phone, then flushes on login.
 */
export async function recordLiteraryCompanionXp({
  unitId = '',
  lessonIndex = 0,
  storyKey = '',
  alsoAwardLocalXp = true,
} = {}) {
  const cleanUnit = String(unitId || (typeof window !== 'undefined' ? window.currentUnitId || '' : '')).trim();
  const cleanIdx = Number.isFinite(Number(lessonIndex)) ? Number(lessonIndex) : 0;
  const cleanKey = String(storyKey || `lc:${cleanUnit}__${cleanIdx}`).trim();

  const passport = loadUnifiedPupilPassport(cleanUnit.toLowerCase().startsWith('ks2_'));
  const activeCallsign = getEffectiveBankingCallsign(passport);
  const isLegacyCallsign = !passport.callsign && Boolean(passport.legacyCallsign);
  const hasPassport = Boolean(activeCallsign && /^\d{4}$/.test(passport.claimPin));

  if (!hasPassport) {
    const pending = readPendingReadingStories();
    if (!pending.some((item) => item && item.storyKey === cleanKey)) {
      pending.push({ storyKey: cleanKey, unitId: cleanUnit });
      writePendingReadingStories(pending);
      if (alsoAwardLocalXp) {
        try {
          awardXp({
            amount: READING_PTS_PER_STORY,
            source: 'literary_reading',
            unitId: cleanUnit,
            skipCloudSync: true,
          });
        } catch (_) {}
      }
    }
    return { ok: true, queued: true, queuedPts: READING_PTS_PER_STORY, storyKey: cleanKey };
  }

  if (isReadingStoryCreditedForCallsign(activeCallsign, cleanKey)) {
    return { ok: true, alreadyCredited: true, grantedPts: 0, callsign: activeCallsign, storyKey: cleanKey };
  }

  const effectivePassport = { ...passport, callsign: activeCallsign };
  const prevStanding = snapshotAcademicStanding(activeCallsign);
  const res = await postReadingStoryToCloud(effectivePassport, cleanKey, cleanUnit);
  if (res.ok) {
    if (res.grantedPts > 0) {
      if (alsoAwardLocalXp) {
        try {
          awardXp({
            amount: res.grantedPts,
            source: 'literary_reading',
            unitId: cleanUnit,
            skipCloudSync: true,
          });
        } catch (_) {}
      }
      const overtakeNote = await computeRivalOvertakeNote(prevStanding, activeCallsign);
      showRankingsSyncToast({
        icon: '📖',
        headline: `+${res.grantedPts} Reading Pts${res.grantedHousePts > 0 ? ` & +${res.grantedHousePts} House Pt` : ''}!`,
        subline: appendLegacySwapPrompt(
          overtakeNote || `Banked to ${activeCallsign} for completing the Read-Aloud!`,
          isLegacyCallsign,
        ),
        durationMs: overtakeNote || isLegacyCallsign ? 5400 : 4000,
      });
    }
    return { ...res, callsign: activeCallsign, storyKey: cleanKey };
  }

  if (res.networkError || isLegacyCallsign) {
    const pending = readPendingReadingStories();
    if (!pending.some((item) => item && item.storyKey === cleanKey)) {
      pending.push({ storyKey: cleanKey, unitId: cleanUnit });
      writePendingReadingStories(pending);
    }
  }
  return { ...res, callsign: activeCallsign, storyKey: cleanKey };
}

async function syncOneTimePreLoginLocalXpCatchup(passport) {
  const activeCallsign = getEffectiveBankingCallsign(passport);
  if (!activeCallsign || !/^\d{4}$/.test(passport?.claimPin || '')) return;
  const effectivePassport = { ...passport, callsign: activeCallsign };
  const callsignLower = activeCallsign.toLowerCase();
  try {
    const alreadyCaughtUp = localStorage.getItem(LOCAL_CATCHUP_KEY) || '';
    if (alreadyCaughtUp.toLowerCase() === callsignLower) return;

    const rawGami = JSON.parse(localStorage.getItem('hh_gamification_v1') || 'null');
    const localXp = Math.max(0, Math.floor(Number(rawGami?.xp) || 0));
    if (localXp < 5) {
      localStorage.setItem(LOCAL_CATCHUP_KEY, callsignLower);
      return;
    }

    const board = readLocalSchoolBoard();
    const myEntry = (Array.isArray(board?.entries) ? board.entries : []).find(
      (e) => e && e.callsign && e.callsign.toLowerCase() === callsignLower,
    );
    const existingQuizPts = Number(myEntry?.quizPts) || 0;
    if (existingQuizPts >= localXp) {
      localStorage.setItem(LOCAL_CATCHUP_KEY, callsignLower);
      return;
    }

    const catchupPts = Math.max(5, Math.min(45, localXp - existingQuizPts));
    const res = await postRetrievalSessionToCloud(effectivePassport, {
      mode: 'local_catchup',
      accuracy: 100,
      score: 5,
      total: 5,
      requestedPts: catchupPts,
      unitId: '',
      sessionId: 'local_catchup',
    });
    if (res.ok) {
      localStorage.setItem(LOCAL_CATCHUP_KEY, callsignLower);
    }
  } catch (_) {}
}

export async function runDailyLoginCheckIn() {
  const passport = loadUnifiedPupilPassport();
  const activeCallsign = getEffectiveBankingCallsign(passport);
  if (!activeCallsign || !/^\d{4}$/.test(passport.claimPin)) return;

  const log = readDailyStudyLog();
  if (log.lessons.includes('__daily_login__')) return;

  const res = await postStudyItemToCloud({ ...passport, callsign: activeCallsign }, '__daily_login__', '');
  if (res.ok && res.grantedPts > 0) {
    try {
      awardXp({
        amount: res.grantedPts,
        source: 'daily_login',
        skipCloudSync: true,
        silent: true,
      });
    } catch (_) {}
  }
}

export async function flushPendingStudyXpToCloud() {
  const passport = loadUnifiedPupilPassport();
  const activeCallsign = getEffectiveBankingCallsign(passport);
  if (!activeCallsign || !/^\d{4}$/.test(passport.claimPin)) {
    return;
  }
  const effectivePassport = { ...passport, callsign: activeCallsign };

  // 1. Flush queued active-retrieval / game sessions
  const rLog = readDailyRetrievalLog();
  if (rLog.pendingCloud.length > 0) {
    const remaining = [];
    for (const session of rLog.pendingCloud) {
      if (!session || typeof session !== 'object') continue;
      const res = await postRetrievalSessionToCloud(effectivePassport, session);
      if (!res.ok && res.networkError) {
        remaining.push(session);
      }
    }
    const updatedR = readDailyRetrievalLog();
    updatedR.pendingCloud = remaining;
    writeDailyRetrievalLog(updatedR);
  }

  // 2. Flush queued active-browsing pages
  const sLog = readDailyStudyLog();
  if (sLog.pendingCloud.length > 0) {
    const remainingPages = [];
    for (const item of sLog.pendingCloud) {
      const lessonKey = typeof item === 'string' ? item : item?.lessonKey || '';
      const unitId = typeof item === 'object' ? item?.unitId || '' : '';
      if (!lessonKey) continue;
      const res = await postStudyItemToCloud(effectivePassport, lessonKey, unitId);
      if (!res.ok && res.networkError) {
        remainingPages.push(item);
      }
    }
    const updatedS = readDailyStudyLog();
    updatedS.pendingCloud = remainingPages;
    writeDailyStudyLog(updatedS);
  }

  // 2.5 Flush queued Literary Companion Read-Aloud stories (e.g. completed on parent's phone before login)
  const pendingReading = readPendingReadingStories();
  if (pendingReading.length > 0) {
    const remainingReading = [];
    let bankedCount = 0;
    for (const item of pendingReading) {
      const sKey = typeof item === 'string' ? item : item?.storyKey || '';
      const uId = typeof item === 'object' ? item?.unitId || '' : '';
      if (!sKey) continue;
      const res = await postReadingStoryToCloud(effectivePassport, sKey, uId);
      if (res.ok && res.grantedPts > 0) {
        bankedCount += 1;
      } else if (!res.ok && res.networkError) {
        remainingReading.push(item);
      } else if (!res.ok && !res.networkError && !res.error) {
        remainingReading.push(item);
      }
    }
    writePendingReadingStories(remainingReading);
    if (bankedCount > 0 && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('hh-reading-xp-banked', {
          detail: { callsign: activeCallsign, bankedCount },
        }),
      );
    }
  }

  // 3. One-time catch-up for pupils who earned local +15 XP before logging into their Callsign
  await syncOneTimePreLoginLocalXpCatchup(effectivePassport);
}

function detectCurrentBrowseContext() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;

  // 1. Active Lesson page
  const donowPanel = document.querySelector('.donow-panel-content[data-unit-id][data-lesson-id]');
  if (donowPanel && donowPanel.offsetParent !== null) {
    const unitId = String(donowPanel.getAttribute('data-unit-id') || '').trim();
    const lessonId = String(donowPanel.getAttribute('data-lesson-id') || '').trim();
    if (unitId && lessonId) {
      return { unitId, pageKey: `lesson:${unitId}__${lessonId}` };
    }
  }

  const meta = window.currentDoNowUnitMeta;
  const narrativeVisible = document.querySelector(
    '.narrative-visual-row, .lesson-narrative-block, .ancient-narrative-card',
  );
  if (meta?.unitId && meta?.lessonId && narrativeVisible && narrativeVisible.offsetParent !== null) {
    return {
      unitId: String(meta.unitId),
      pageKey: `lesson:${meta.unitId}__${meta.lessonId}`,
    };
  }

  // 2. Per-story Literary Companion active reading card (grants unique per-story Explore XP)
  const storyCard = document.querySelector('.reading-story-check-card[data-unit-id][data-lesson-index]');
  if (storyCard && storyCard.offsetParent !== null) {
    const uId = String(storyCard.getAttribute('data-unit-id') || '').trim();
    const lIdx = String(storyCard.getAttribute('data-lesson-index') || '').trim();
    if (uId && lIdx !== '') {
      return { unitId: uId, pageKey: `reading:${uId}__${lIdx}` };
    }
  }

  // 3. Gallery, Living Timeline, Mind Map, Key Individuals, or Unit Reading Hub
  const view = String(window.currentView || '').toLowerCase();
  const unitId = String(window.currentUnitId || '').trim();
  if (view === 'masterpiece') {
    return { unitId, pageKey: `gallery:${unitId || 'hub'}` };
  }
  if (['timeline', 'mindmap', 'individuals', 'reading', 'booklet'].includes(view) && unitId) {
    return { unitId, pageKey: `${view}:${unitId}` };
  }

  return null;
}

export function initStudyXpTracker() {
  if (typeof window === 'undefined' || window._hhStudyXpTrackerAttached) return;
  window._hhStudyXpTrackerAttached = true;
  window.hhFlushPendingStudyXp = flushPendingStudyXpToCloud;
  window.hhRecordRetrievalXp = recordRetrievalXp;
  window.hhRecordFlashcardMastery = recordFlashcardCardMastery;
  window.hhGetFlashcardXpStatus = getFlashcardDailyXpStatus;
  window.hhRecordLiteraryCompanionXp = recordLiteraryCompanionXp;

  // 1. Bridge all local `awardXp()` events (Arcade, Escape Rooms, Solo Do Now, Exam Practice) to Cloud Rankings
  window.addEventListener('hh-gamification-updated', (ev) => {
    const detail = ev?.detail;
    if (!detail || detail.skipCloudSync) return;
    const src = String(detail.source || 'quiz').toLowerCase();
    if (['daily_login', 'active_reading', 'browsing', 'recall_blitz', 'blitz', 'literary_reading', 'restore'].includes(src)) return;

    let mode = 'quiz';
    if (['blitz_enigma', 'quacks_and_cures', 'weimar_desk'].includes(src)) {
      mode = 'escape_room';
    } else if (src === 'arcade') {
      mode = 'arcade';
    } else {
      mode = src;
    }

    recordRetrievalXp({
      mode,
      accuracy: 80,
      score: 4,
      total: 5,
      requestedPts: Number(detail.amount) || 15,
      unitId: detail.unitId || '',
    });
  });

  // 2. Refresh live board, flush any pre-login XP, and run Daily Login Check-In (+5 pts/day)
  (async () => {
    await fetchWholeSchoolRankings().catch(() => null);
    await flushPendingStudyXpToCloud();
    await runDailyLoginCheckIn();
  })();

  window.addEventListener('hh-passport-updated', () => {
    flushPendingStudyXpToCloud().catch(() => {});
  });

  // Passive lesson-browsing XP timer & floating Callsign pop-ups intentionally disabled
  // so live lessons and deep reading stay 100% distraction-free. XP is awarded strictly
  // on active retrieval (Quizzes, Flashcards, Rapid Blitz, Arcade, Escape Rooms, Literary Companions).
}
