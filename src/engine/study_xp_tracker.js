/**
 * Active Retrieval Cloud Sync Engine (Quizzing, Flashcards, Gap Fill & Term Match)
 * The History Revision Hub (historyrevisionhub.co.uk)
 *
 * - Passive lesson-page dwell XP is intentionally DISABLED (zero points for merely sitting on a page).
 * - Awards verified School Rankings points ONLY for active retrieval (60%+ accuracy) across:
 *   Quizzing, Flashcard Decks, Topic Gap Fill, and Term Match — capped at 100 pts/day server-side.
 * - Automatically banks to Cloudflare (`action=quiz_submit`) when Pupil Passport is set,
 *   or queues today's qualifying sessions and flushes them as soon as the pupil claims their Callsign.
 */

import { getScopedChessEndpoint } from './staff_auth.js';
import {
  loadUnifiedPupilPassport,
  upsertLocalSchoolMirror,
  writeLocalSchoolBoard,
} from './school_rankings.js';

const DAILY_RETRIEVAL_KEY = 'hh_retrieval_xp_daily_v1';
const DAILY_QUIZ_CAP = 100;

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function readDailyRetrievalLog() {
  const today = getTodayIso();
  try {
    const parsed = JSON.parse(localStorage.getItem(DAILY_RETRIEVAL_KEY) || 'null');
    if (parsed && parsed.date === today) {
      return {
        date: today,
        ptsToday: Math.max(0, Number(parsed.ptsToday) || 0),
        pendingCloud: Array.isArray(parsed.pendingCloud) ? parsed.pendingCloud : [],
      };
    }
  } catch (_) {}
  return { date: today, ptsToday: 0, pendingCloud: [] };
}

function writeDailyRetrievalLog(log) {
  try {
    localStorage.setItem(DAILY_RETRIEVAL_KEY, JSON.stringify(log));
  } catch (_) {}
}

function isLocalDevWithoutFunctions() {
  if (typeof window === 'undefined') return true;
  const h = window.location.hostname;
  return (h === 'localhost' || h === '127.0.0.1') && !window.__FORCE_CLOUD_SYNC__;
}

function computeExpectedRetrievalPts(mode = 'quiz', accuracy = 0, total = 5) {
  if (accuracy < 60) return 0;
  if (mode === 'flashcards') return total >= 10 ? 20 : 15;
  if (accuracy >= 95) return 25;
  if (accuracy >= 80) return 20;
  return 15;
}

async function postRetrievalSessionToCloud(passport, session) {
  if (isLocalDevWithoutFunctions()) {
    const log = readDailyRetrievalLog();
    const expected = computeExpectedRetrievalPts(session.mode, session.accuracy, session.total);
    const remaining = Math.max(0, DAILY_QUIZ_CAP - log.ptsToday);
    const grantedPts = Math.min(expected, remaining);
    const nextTotal = log.ptsToday + grantedPts;
    const grantedHousePts = Math.max(0, Math.floor(nextTotal / 50) - Math.floor(log.ptsToday / 50));
    log.ptsToday = nextTotal;
    writeDailyRetrievalLog(log);
    if (grantedPts > 0) {
      upsertLocalSchoolMirror({
        callsign: passport.callsign,
        yearGroup: passport.yearGroup,
        house: passport.house,
        source: 'quiz',
        grantedPts,
        grantedHousePts,
        quizzesIncrement: 1,
      });
    }
    return {
      ok: true,
      grantedPts,
      grantedHousePts,
      dailyCapped: remaining <= 0,
      dailyTotal: nextTotal,
    };
  }

  try {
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
        unitId: session.unitId || '',
        sessionId: session.sessionId || '',
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not sync quiz points.' };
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
      });
    }
    const log = readDailyRetrievalLog();
    if (typeof data.dailyTotal === 'number') {
      log.ptsToday = data.dailyTotal;
      writeDailyRetrievalLog(log);
    }
    return {
      ok: true,
      grantedPts: Number(data.grantedPts) || 0,
      grantedHousePts: Number(data.grantedHousePts) || 0,
      dailyCapped: Boolean(data.dailyCapped),
      dailyTotal: Number(data.dailyTotal) || log.ptsToday,
    };
  } catch (_) {
    return { ok: false, networkError: true };
  }
}

function showRetrievalXpToast({ grantedPts = 0, grantedHousePts = 0, dailyCapped = false, dailyTotal = 0, hasPassport = false, queuedPts = 0 }) {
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

  let headline = '';
  let subline = '';
  if (!hasPassport) {
    headline = `🧠 +${queuedPts} Revision Pts Ready!`;
    subline = `<button type="button" onclick="window.openSchoolRankingsPage ? window.openSchoolRankingsPage({ openPassport: true }) : (window.switchView && window.switchView('rankings'));" style="border:none;background:none;color:#fbbf24;font-weight:800;padding:0;cursor:pointer;text-decoration:underline;">Claim your Callsign in School Rankings</button> to bank them!`;
  } else if (dailyCapped || grantedPts <= 0) {
    headline = `✅ Great Revision! (${DAILY_QUIZ_CAP}/${DAILY_QUIZ_CAP} Daily Quiz Cap)`;
    subline = 'Try Rapid Blitz or Siege Defense to earn even more Academic points today!';
  } else {
    headline = `🧠 +${grantedPts} Academic Pts${grantedHousePts > 0 ? ` & +${grantedHousePts} House Pt` : ''}!`;
    subline = `Auto-banked to School Rankings (${dailyTotal}/${DAILY_QUIZ_CAP} quiz pts today)`;
  }

  el.innerHTML = `
    <span style="font-size:1.3rem;">🏆</span>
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
  }, 4200);
}

/**
 * Call whenever a pupil finishes a genuine active retrieval session (Quiz, Flashcards, Cloze, Term Match).
 * Requires >= 60% accuracy. Skips automatically in Staff Mode.
 */
export async function recordRetrievalXp({
  mode = 'quiz',
  accuracy = 0,
  score = 0,
  total = 5,
  unitId = '',
} = {}) {
  if (typeof document !== 'undefined' && document.body?.classList.contains('staff-mode-active')) {
    return { ok: false, skippedStaff: true };
  }
  const cleanAcc = Math.max(0, Math.min(100, Math.round(Number(accuracy) || 0)));
  const cleanTotal = Math.max(1, Math.round(Number(total) || 5));
  if (cleanAcc < 60) {
    return { ok: false, belowThreshold: true };
  }

  const session = {
    mode: String(mode || 'quiz').toLowerCase(),
    accuracy: cleanAcc,
    score: Math.round(Number(score) || 0),
    total: cleanTotal,
    unitId: String(unitId || (typeof window !== 'undefined' ? window.currentUnitId || '' : '')),
    sessionId: `rq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  };

  const passport = loadUnifiedPupilPassport();
  const hasPassport = Boolean(passport.callsign && /^\d{4}$/.test(passport.claimPin));

  if (!hasPassport) {
    const log = readDailyRetrievalLog();
    if (log.pendingCloud.length < 5) {
      log.pendingCloud.push(session);
      writeDailyRetrievalLog(log);
    }
    const queuedPts = computeExpectedRetrievalPts(session.mode, cleanAcc, cleanTotal);
    showRetrievalXpToast({ hasPassport: false, queuedPts });
    return { ok: true, queued: true, queuedPts };
  }

  const res = await postRetrievalSessionToCloud(passport, session);
  if (res.ok) {
    showRetrievalXpToast({
      hasPassport: true,
      grantedPts: res.grantedPts,
      grantedHousePts: res.grantedHousePts,
      dailyCapped: res.dailyCapped,
      dailyTotal: res.dailyTotal,
    });
    return res;
  }

  if (res.networkError) {
    const log = readDailyRetrievalLog();
    if (log.pendingCloud.length < 5) {
      log.pendingCloud.push(session);
      writeDailyRetrievalLog(log);
    }
  }
  return res;
}

export async function flushPendingStudyXpToCloud() {
  const passport = loadUnifiedPupilPassport();
  if (!passport.callsign || !/^\d{4}$/.test(passport.claimPin)) {
    return;
  }
  const log = readDailyRetrievalLog();
  if (!log.pendingCloud.length) return;

  const remaining = [];
  for (const session of log.pendingCloud) {
    if (!session || typeof session !== 'object') continue;
    const res = await postRetrievalSessionToCloud(passport, session);
    if (!res.ok && res.networkError) {
      remaining.push(session);
    }
  }
  const updated = readDailyRetrievalLog();
  updated.pendingCloud = remaining;
  writeDailyRetrievalLog(updated);
}

export function initStudyXpTracker() {
  if (typeof window === 'undefined' || window._hhStudyXpTrackerAttached) return;
  window._hhStudyXpTrackerAttached = true;
  window.hhFlushPendingStudyXp = flushPendingStudyXpToCloud;
  window.hhRecordRetrievalXp = recordRetrievalXp;
  // Passive lesson-page dwell timer intentionally removed: only active retrieval earns School Rankings XP.
}
