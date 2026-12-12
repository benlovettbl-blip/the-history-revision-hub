/**
 * src/gcse_revision_store.js
 *
 * Zero-Account LocalStorage Store & Spaced Recommender for the
 * 10-Minute Guided GCSE Revision Funnel.
 *
 * Syncs smoothly with `src/spec_status_store.js` (Red / Amber / Verified Green)
 * while working seamlessly on Day 1 with zero prior history.
 */

import {
  getSpecStatus,
  setSpecStatus,
  markSubTopicProvenGreen,
} from './spec_status_store.js';

const HISTORY_KEY = 'hh_gcse_revision_history_v1';
const CHECKPOINT_KEY = 'hh_gcse_revision_checkpoint_v1';
const CHECKPOINT_TTL_MS = 48 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

let memoryHistoryCache = null;

function emptyHistory() {
  return {
    topics: {},
    completedTimestamps: [],
  };
}

function loadHistory() {
  if (memoryHistoryCache) return memoryHistoryCache;
  if (typeof localStorage === 'undefined') {
    memoryHistoryCache = emptyHistory();
    return memoryHistoryCache;
  }
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        memoryHistoryCache = {
          topics: parsed.topics && typeof parsed.topics === 'object' ? parsed.topics : {},
          completedTimestamps: Array.isArray(parsed.completedTimestamps)
            ? parsed.completedTimestamps.filter((n) => typeof n === 'number' && !isNaN(n))
            : [],
        };
        return memoryHistoryCache;
      }
    }
  } catch (e) {}
  memoryHistoryCache = emptyHistory();
  return memoryHistoryCache;
}

function persistHistory() {
  if (typeof localStorage === 'undefined' || !memoryHistoryCache) return;
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(memoryHistoryCache));
  } catch (e) {}
}

function topicKey(unitId, lessonIndex) {
  return `${String(unitId || '').trim()}::${Number(lessonIndex)}`;
}

export function getTopicRevisionRecord(unitId, lessonIndex) {
  const hist = loadHistory();
  return hist.topics[topicKey(unitId, lessonIndex)] || null;
}

export function getWeeklySessionCount(nowMs = Date.now()) {
  const hist = loadHistory();
  const cutoff = nowMs - 7 * DAY_MS;
  return hist.completedTimestamps.filter((ts) => ts >= cutoff && ts <= nowMs + 60000).length;
}

export function saveRevisionCheckpoint(checkpoint) {
  if (typeof localStorage === 'undefined' || !checkpoint || !checkpoint.unitId) return;
  try {
    localStorage.setItem(
      CHECKPOINT_KEY,
      JSON.stringify({
        ...checkpoint,
        savedAt: Date.now(),
      }),
    );
  } catch (e) {}
}

export function loadRevisionCheckpoint(unitId) {
  if (typeof localStorage === 'undefined' || !unitId) return null;
  try {
    const raw = localStorage.getItem(CHECKPOINT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.unitId !== unitId) return null;
    if (!parsed.savedAt || Date.now() - parsed.savedAt > CHECKPOINT_TTL_MS) {
      localStorage.removeItem(CHECKPOINT_KEY);
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

export function clearRevisionCheckpoint(unitId = null) {
  if (typeof localStorage === 'undefined') return;
  try {
    if (!unitId) {
      localStorage.removeItem(CHECKPOINT_KEY);
      return;
    }
    const raw = localStorage.getItem(CHECKPOINT_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.unitId === unitId) {
      localStorage.removeItem(CHECKPOINT_KEY);
    }
  } catch (e) {}
}

function collectLessonSpecSignals(unitId, specTree) {
  const redLessons = new Set();
  const amberLessons = new Set();
  const greenLessons = new Set();
  const lessonToSubTopics = new Map();

  if (!specTree || !Array.isArray(specTree.keyTopics)) {
    return { redLessons, amberLessons, greenLessons, lessonToSubTopics };
  }

  specTree.keyTopics.forEach((kt) => {
    (kt.subTopics || []).forEach((st) => {
      const linked = new Set(Array.isArray(st.linkedLessonIndices) ? st.linkedLessonIndices : []);
      const anchorIds = [];
      (st.anchors || []).forEach((a) => {
        if (a?.id) anchorIds.push(a.id);
        if (typeof a?.lessonIndex === 'number') linked.add(a.lessonIndex);
      });

      const stStatus = getSpecStatus(unitId, st.id);
      const anchorStatuses = anchorIds.map((id) => getSpecStatus(unitId, id));
      const isRed = stStatus === 'red' || anchorStatuses.includes('red');
      const isAmber = !isRed && (stStatus === 'amber' || anchorStatuses.includes('amber'));
      const isGreen =
        !isRed &&
        !isAmber &&
        (stStatus === 'verified_green' ||
          (anchorStatuses.length > 0 && anchorStatuses.every((s) => s === 'verified_green')));

      linked.forEach((idx) => {
        if (!lessonToSubTopics.has(idx)) lessonToSubTopics.set(idx, []);
        lessonToSubTopics.get(idx).push({ subTopicId: st.id, anchorIds });

        if (isRed) redLessons.add(idx);
        else if (isAmber) amberLessons.add(idx);
        else if (isGreen) greenLessons.add(idx);
      });
    });
  });

  return { redLessons, amberLessons, greenLessons, lessonToSubTopics };
}

/**
 * Recommends the single highest-value topic for a 10-minute revision session
 * without overwhelming the pupil with settings.
 */
export function pickRecommendedRevisionTopic(unitId, directory, specTree = null, nowMs = Date.now()) {
  const lessons = Array.isArray(directory?.lessons) ? directory.lessons : [];
  const validLessons = lessons.filter((l) => l && l.questionCount > 0);
  const candidates = validLessons.length > 0 ? validLessons : lessons;
  if (candidates.length === 0) {
    return {
      lessonIndex: 0,
      lessonCode: 'L1',
      cleanTitle: 'Topic Overview',
      reason: 'Start your 10-min blast',
      suggestedMode: 'okay',
      badgeTone: 'blue',
    };
  }

  const { redLessons, amberLessons } = collectLessonSpecSignals(unitId, specTree);

  const pickFirst = (predicate, reason, suggestedMode, badgeTone) => {
    const hit = candidates.find(predicate);
    if (!hit) return null;
    return {
      lessonIndex: hit.lessonIndex,
      lessonCode: hit.lessonCode,
      cleanTitle: hit.cleanTitle,
      reason,
      suggestedMode,
      badgeTone,
    };
  };

  // 1. Flagged Red on Spec Checklist
  const redHit = pickFirst(
    (l) => redLessons.has(l.lessonIndex),
    'Flagged Red on Spec Checklist',
    'rusty',
    'red',
  );
  if (redHit) return redHit;

  // 2. Spaced return due now
  const dueHit = pickFirst(
    (l) => {
      const rec = getTopicRevisionRecord(unitId, l.lessonIndex);
      return rec && typeof rec.nextDueAt === 'number' && rec.nextDueAt <= nowMs;
    },
    'Due for spaced refresh',
    'okay',
    'amber',
  );
  if (dueHit) return dueHit;

  // 3. Marked Shaky / Amber on Spec
  const amberHit = pickFirst(
    (l) => amberLessons.has(l.lessonIndex),
    'Marked Shaky on Spec',
    'okay',
    'amber',
  );
  if (amberHit) return amberHit;

  // 4. Never revised yet
  const freshHit = pickFirst(
    (l) => !getTopicRevisionRecord(unitId, l.lessonIndex),
    'Start your 10-min blast',
    'okay',
    'blue',
  );
  if (freshHit) return freshHit;

  // 5. Fallback: oldest revised topic
  let oldest = candidates[0];
  let oldestTs = Infinity;
  for (const l of candidates) {
    const rec = getTopicRevisionRecord(unitId, l.lessonIndex);
    const ts = rec?.lastRevisedAt || 0;
    if (ts < oldestTs) {
      oldestTs = ts;
      oldest = l;
    }
  }
  return {
    lessonIndex: oldest.lessonIndex,
    lessonCode: oldest.lessonCode,
    cleanTitle: oldest.cleanTitle,
    reason: 'Keep sharp — quick refresh',
    suggestedMode: 'test_me',
    badgeTone: 'green',
  };
}

/**
 * Selects the next un-rotated exam question for a topic, preferring shorter
 * 2m–8m questions when the pupil picks "Rusty".
 */
export function pickNextSessionQuestion(lessonEntry, seenIds = [], mode = 'okay') {
  const qs = Array.isArray(lessonEntry?.questions) ? lessonEntry.questions : [];
  if (qs.length === 0) return null;

  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  let pool = qs.filter((q) => !seenSet.has(q.id));
  if (pool.length === 0) {
    pool = qs;
  }

  if (mode === 'rusty') {
    const accessible = pool.filter((q) => (q.marks || 4) <= 8);
    if (accessible.length > 0) return accessible[0];
  } else if (mode === 'test_me') {
    const extended = pool.filter((q) => (q.marks || 4) >= 8);
    if (extended.length > 0) return extended[0];
  }

  return pool[0];
}

/**
 * Records completed session rating, schedules the spaced return,
 * and syncs Red/Amber/Verified Green into `spec_status_store.js`.
 */
export function recordGuidedSessionOutcome({
  unitId,
  lessonIndex,
  rating = 'amber',
  recallPct = 0,
  questionId = null,
  specTree = null,
  nowMs = Date.now(),
}) {
  const hist = loadHistory();
  const key = topicKey(unitId, lessonIndex);
  const prev = hist.topics[key] || {
    status: 'amber',
    lastRevisedAt: 0,
    lastRecallPct: 0,
    nextDueAt: 0,
    seenQuestionIds: [],
    sessionsCount: 0,
  };

  let effectiveStatus = rating;
  if (rating === 'green' && recallPct < 80) {
    // Prevent fluency illusions: require >=80% recall for Verified Green
    effectiveStatus = 'amber';
  }

  const nextDueDays = effectiveStatus === 'red' ? 2 : effectiveStatus === 'green' ? 14 : 7;
  const nextDueAt = nowMs + nextDueDays * DAY_MS;

  const seenList = Array.isArray(prev.seenQuestionIds) ? [...prev.seenQuestionIds] : [];
  if (questionId && !seenList.includes(questionId)) {
    seenList.push(questionId);
  }
  const trimmedSeen = seenList.slice(-12);

  hist.topics[key] = {
    status: effectiveStatus,
    lastRevisedAt: nowMs,
    lastRecallPct: Math.round(Number(recallPct) || 0),
    nextDueAt,
    seenQuestionIds: trimmedSeen,
    sessionsCount: (prev.sessionsCount || 0) + 1,
  };

  const fourteenDaysAgo = nowMs - 14 * DAY_MS;
  hist.completedTimestamps = [
    ...hist.completedTimestamps.filter((ts) => ts >= fourteenDaysAgo),
    nowMs,
  ];
  persistHistory();

  // Sync confidence rating into Spec Checklist (`spec_status_store.js`)
  if (specTree) {
    const { lessonToSubTopics } = collectLessonSpecSignals(unitId, specTree);
    const linkedSubTopics = lessonToSubTopics.get(Number(lessonIndex)) || [];
    linkedSubTopics.forEach(({ subTopicId, anchorIds }) => {
      if (effectiveStatus === 'green') {
        markSubTopicProvenGreen(unitId, subTopicId, anchorIds);
      } else if (effectiveStatus === 'red') {
        setSpecStatus(unitId, subTopicId, 'red');
      } else {
        setSpecStatus(unitId, subTopicId, 'amber');
      }
    });
  }

  clearRevisionCheckpoint(unitId);

  return {
    nextDueDays,
    effectiveStatus,
    requestedStatus: rating,
    weeklyCount: getWeeklySessionCount(nowMs),
  };
}
