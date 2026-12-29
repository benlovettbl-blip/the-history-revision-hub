/**
 * Unified Lesson Completion Tracker (device-local, zero accounts)
 * Single source of truth for:
 *  - Quiz / Quick Check (`history_quiz_<lessonId>`)
 *  - Gap Fill / Cloze (`history_cloze_<lessonId> === '1'`)
 *  - 2-Min Quick Story (`hh_quick_story_progress_v1[unitId][lessonId].watched`)
 *  - Manual "Mark Lesson Done" toggle (`hh_manual_done_v1["<unitId>::<lessonId>"] = 1`)
 */

const MANUAL_DONE_KEY = 'hh_manual_done_v1';
const QUICK_STORY_KEY = 'hh_quick_story_progress_v1';

export function makeManualKey(unitId, lessonId) {
  const lId = String(lessonId || '').trim();
  if (!lId) return '';
  const uId = String(unitId || '').trim();
  return `${uId}::${lId}`;
}

export function getManualDoneMap() {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(MANUAL_DONE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

export function setManualDoneMap(map) {
  if (typeof localStorage === 'undefined') return;
  try {
    const safe = map && typeof map === 'object' && !Array.isArray(map) ? map : {};
    localStorage.setItem(MANUAL_DONE_KEY, JSON.stringify(safe));
  } catch (_) {}
}

function readQuickStoryMap() {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(QUICK_STORY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

export function getLessonCompletionInfo(unitId, lessonId, caches = null) {
  const lId = String(lessonId || '').trim();
  const uId = String(unitId || '').trim();
  if (!lId) {
    return {
      done: false,
      autoDone: false,
      viaQuiz: false,
      viaCloze: false,
      viaQuickStory: false,
      viaManual: false,
      label: '',
    };
  }

  let viaQuiz = false;
  let viaCloze = false;
  if (typeof localStorage !== 'undefined') {
    try {
      viaQuiz = Boolean(localStorage.getItem(`history_quiz_${lId}`));
      viaCloze = localStorage.getItem(`history_cloze_${lId}`) === '1';
    } catch (_) {}
  }

  const qsAll = caches?.qsAll && typeof caches.qsAll === 'object' ? caches.qsAll : readQuickStoryMap();
  const viaQuickStory = Boolean(uId && qsAll[uId]?.[lId]?.watched);

  const manualMap =
    caches?.manualMap && typeof caches.manualMap === 'object' ? caches.manualMap : getManualDoneMap();
  const mKey = makeManualKey(uId, lId);
  const viaManual = Boolean(mKey && manualMap[mKey]);

  const autoDone = viaQuiz || viaCloze || viaQuickStory;
  const done = autoDone || viaManual;

  let label = '';
  if (viaQuiz) label = 'Quick Check Done';
  else if (viaCloze) label = 'Gap Fill Done';
  else if (viaQuickStory) label = '2-Min Story Watched';
  else if (viaManual) label = 'Marked Done';

  return {
    done,
    autoDone,
    viaQuiz,
    viaCloze,
    viaQuickStory,
    viaManual,
    label,
  };
}

export function isLessonDone(unitId, lessonId, caches = null) {
  return getLessonCompletionInfo(unitId, lessonId, caches).done;
}

export function notifyLessonProgressUpdated(unitId, lessonId) {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  try {
    window.dispatchEvent(
      new CustomEvent('hh-lesson-progress-updated', {
        detail: { unitId: String(unitId || ''), lessonId: String(lessonId || '') },
      }),
    );
  } catch (_) {}
}

export function setLessonManualDone(unitId, lessonId, isDone) {
  const mKey = makeManualKey(unitId, lessonId);
  if (!mKey) return getLessonCompletionInfo(unitId, lessonId);
  const map = getManualDoneMap();
  if (isDone) {
    map[mKey] = 1;
  } else {
    delete map[mKey];
  }
  setManualDoneMap(map);
  notifyLessonProgressUpdated(unitId, lessonId);
  return getLessonCompletionInfo(unitId, lessonId, { manualMap: map });
}

export function toggleLessonManualDone(unitId, lessonId) {
  const mKey = makeManualKey(unitId, lessonId);
  if (!mKey) return getLessonCompletionInfo(unitId, lessonId);
  const map = getManualDoneMap();
  const next = !map[mKey];
  return setLessonManualDone(unitId, lessonId, next);
}
