/**
 * Local Active Retrieval, Flashcard & Museum Archive Progress Tracker
 * HistoryStep (historystep.co.uk)
 *
 * 100% local-device only (zero user accounts, zero callsigns, zero server sync).
 * Bridges active retrieval rounds into local XP (`awardXp`) and the Unit Museum Archive.
 */

import { awardXp } from '../mobile_gamification.js';
import {
  recordUnitRetrievalProgress,
  showExhibitUnlockToast,
} from './museum_state_lite.js';

const DAILY_RETRIEVAL_KEY = 'hh_retrieval_xp_daily_v1';
const FLASHCARD_DAILY_KEY = 'hh_flashcard_xp_daily_v1';
const LITERARY_COMPLETED_KEY = 'hh_literary_completed_v1';

const DAILY_QUIZ_FULL_CAP = 300;
const DAILY_ARCADE_CAP = 120;
const DAILY_FLASHCARD_CAP = 40;
const FLASHCARD_PTS_PER_BATCH = 10;
const FLASHCARD_BATCH_SIZE = 5;
const FLASHCARD_MIN_CARD_MS = 2000;
const FLASHCARD_MIN_AFTER_FLIP_MS = 600;
const CLIENT_SUBMIT_COOLDOWN_MS = 20000;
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
  try {
    const parsed = JSON.parse(localStorage.getItem(DAILY_RETRIEVAL_KEY) || 'null');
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

function computeExpectedRetrievalPts(mode = 'quiz', accuracy = 100, requestedPts = 0) {
  const m = String(mode || 'quiz').toLowerCase();
  const req = Math.max(0, Math.round(Number(requestedPts) || 0));
  if (m === 'arcade' || m === 'escape_room') return Math.max(10, Math.min(30, req || 20));
  if (m === 'flashcards') return FLASHCARD_PTS_PER_BATCH;
  if (accuracy >= 95) return Math.max(25, Math.min(30, req || 25));
  if (accuracy >= 80) return Math.max(20, Math.min(25, req || 20));
  if (accuracy >= 60) return Math.max(15, Math.min(20, req || 15));
  return Math.max(5, Math.min(15, req || 10));
}

function readCompletedLiteraryStories() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LITERARY_COMPLETED_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function isReadingStoryCreditedLocally(storyKey) {
  const cleanKey = String(storyKey || '').trim();
  if (!cleanKey) return false;
  return readCompletedLiteraryStories().includes(cleanKey);
}

// Backwards-compatible signature alias
export function isReadingStoryCreditedForCallsign(_unused, storyKey) {
  return isReadingStoryCreditedLocally(storyKey);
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
  lessonIndex = null,
  alsoAwardLocalXp = false,
} = {}) {
  const cleanAcc = Math.max(0, Math.min(100, Math.round(Number(accuracy) || 0)));
  const cleanTotal = Math.max(1, Math.round(Number(total) || 5));
  const safeScore = Number.isFinite(Number(score)) ? Math.max(0, Math.round(Number(score))) : 0;
  const safeCombo = Math.max(0, Math.round(Number(maxCombo) || 0));
  const cleanReqPts = Math.max(0, Math.min(50, Math.round(Number(requestedPts) || 0)));
  const resolvedMode = String(mode || 'quiz').toLowerCase();
  const resolvedUnitId = String(
    unitId || (typeof window !== 'undefined' ? window.currentUnitId || '' : ''),
  );

  const flashcardMode = isFlashcardRetrievalMode(resolvedMode);
  const arcadeMode = isArcadeRetrievalMode(resolvedMode);

  // Progress Unit Museum Exhibition Archive on genuine unit retrieval rounds
  if (
    resolvedUnitId &&
    resolvedMode !== 'local_catchup' &&
    !flashcardMode &&
    !arcadeMode
  ) {
    const museumRes = recordUnitRetrievalProgress({
      unitId: resolvedUnitId,
      cardsAnswered: cleanTotal,
      correctCount: safeScore,
      accuracy: cleanAcc,
      maxCombo: safeCombo,
      totalCards: cleanTotal,
      source: resolvedMode,
      lessonIndex,
    });
    if (Array.isArray(museumRes?.newlyUnlocked) && museumRes.newlyUnlocked.length > 0) {
      showExhibitUnlockToast(museumRes.newlyUnlocked);
    }
  }

  const log = readDailyRetrievalLog();
  const nowMs = Date.now();
  if (
    resolvedMode !== 'local_catchup' &&
    nowMs - Number(log.lastSubmitAt || 0) < CLIENT_SUBMIT_COOLDOWN_MS
  ) {
    return { ok: true, cooldown: true, grantedPts: 0 };
  }

  const expected = computeExpectedRetrievalPts(resolvedMode, cleanAcc, cleanReqPts);
  let grantedPts = 0;
  let dailyCapped = false;

  if (flashcardMode) {
    const remFc = Math.max(0, DAILY_FLASHCARD_CAP - log.flashcardPtsToday);
    grantedPts = Math.min(expected, remFc);
    dailyCapped = remFc <= 0;
    log.flashcardPtsToday += grantedPts;
    log.quizPtsToday += grantedPts;
  } else if (arcadeMode) {
    const remArc = Math.max(0, DAILY_ARCADE_CAP - log.arcadePtsToday);
    grantedPts = Math.min(expected, remArc);
    dailyCapped = remArc <= 0;
    log.arcadePtsToday += grantedPts;
  } else {
    const remQuiz = Math.max(0, DAILY_QUIZ_FULL_CAP - log.quizPtsToday);
    grantedPts = Math.min(expected, remQuiz);
    dailyCapped = remQuiz <= 0;
    log.quizPtsToday += grantedPts;
  }

  log.ptsToday = log.quizPtsToday + log.arcadePtsToday;
  if (grantedPts > 0) {
    log.lastSubmitAt = nowMs;
  }
  writeDailyRetrievalLog(log);

  if (alsoAwardLocalXp && grantedPts > 0) {
    try {
      awardXp({
        amount: grantedPts,
        source: resolvedMode,
        unitId: resolvedUnitId,
        skipCloudSync: true,
      });
    } catch (_) {}
  }

  return {
    ok: true,
    grantedPts,
    dailyCapped,
    isArcadeMode: arcadeMode,
    isFlashcardMode: flashcardMode,
    dailyTotal: arcadeMode
      ? log.arcadePtsToday
      : flashcardMode
        ? log.flashcardPtsToday
        : log.quizPtsToday,
  };
}

/**
 * Anti-spam flashcard mastery gate shared by Desktop Self-Quiz, Mobile Quiz Arena,
 * and Quiz Zone Flashcard Frenzy.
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
 * Records local completion & XP when a pupil completes all 3 Quick Checks on a Literary Companion story.
 */
export async function recordLiteraryCompanionXp({
  unitId = '',
  lessonIndex = 0,
  storyKey = '',
  alsoAwardLocalXp = true,
} = {}) {
  const cleanUnit = String(
    unitId || (typeof window !== 'undefined' ? window.currentUnitId || '' : ''),
  ).trim();
  const cleanIdx = Number.isFinite(Number(lessonIndex)) ? Number(lessonIndex) : 0;
  const cleanKey = String(storyKey || `lc:${cleanUnit}__${cleanIdx}`).trim();

  if (isReadingStoryCreditedLocally(cleanKey)) {
    return { ok: true, alreadyCredited: true, grantedPts: 0, storyKey: cleanKey };
  }

  const list = readCompletedLiteraryStories();
  list.push(cleanKey);
  try {
    localStorage.setItem(LITERARY_COMPLETED_KEY, JSON.stringify(list.slice(-240)));
  } catch (_) {}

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

  return { ok: true, grantedPts: READING_PTS_PER_STORY, storyKey: cleanKey };
}

export function initStudyXpTracker() {
  if (typeof window === 'undefined' || window._hhStudyXpTrackerAttached) return;
  window._hhStudyXpTrackerAttached = true;
  window.hhRecordRetrievalXp = recordRetrievalXp;
  window.hhRecordFlashcardMastery = recordFlashcardCardMastery;
  window.hhGetFlashcardXpStatus = getFlashcardDailyXpStatus;
  window.hhRecordLiteraryCompanionXp = recordLiteraryCompanionXp;

  // Bridge local `awardXp()` events into Unit Museum Archive & daily retrieval caps
  window.addEventListener('hh-gamification-updated', (ev) => {
    const detail = ev?.detail;
    if (!detail || detail.skipCloudSync) return;
    const src = String(detail.source || 'quiz').toLowerCase();
    if (
      [
        'daily_login',
        'active_reading',
        'browsing',
        'recall_blitz',
        'blitz',
        'literary_reading',
        'restore',
      ].includes(src)
    ) {
      return;
    }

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
}
