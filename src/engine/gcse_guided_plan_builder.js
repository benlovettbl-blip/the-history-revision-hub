/**
 * src/engine/gcse_guided_plan_builder.js
 *
 * Pure, CSS-free Guided Session Plan Builder for the 10-Minute GCSE Topic
 * Revision Funnel. Shared by `src/gcse_guided_revision.js` and Node audits.
 */

import { resolveGcseExamUnitId } from './mobile_exam_adapter.js';
import { pickNextSessionQuestion } from '../gcse_revision_store.js';

function stripHtml(raw) {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/\[\d+\.\d+\]\s*/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstSentence(raw) {
  const clean = stripHtml(raw);
  if (!clean) return '';
  const m = clean.match(/^.{18,175}?[.!?](?=\s|$)/);
  if (m) return m[0];
  return clean.length <= 165 ? clean : `${clean.slice(0, 160).trim()}…`;
}

function deterministicShuffle(items, seedStr = '') {
  const arr = [...items];
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const j = Math.abs(seed) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeQuizQuestion(rawQ, sourceBadge = '') {
  if (!rawQ || typeof rawQ !== 'object') return null;
  const question = stripHtml(rawQ.question || rawQ.q || '');
  if (!question) return null;

  const rawOpts = Array.isArray(rawQ.options) ? rawQ.options : [];
  const options = rawOpts.map((o) => stripHtml(o)).filter(Boolean);
  if (options.length < 2) return null;

  const rawAns =
    rawQ.answer !== undefined
      ? rawQ.answer
      : rawQ.correct !== undefined
        ? rawQ.correct
        : rawQ.a;

  let correctAnswer = null;
  if (typeof rawAns === 'number' && rawAns >= 0 && rawAns < options.length) {
    correctAnswer = options[rawAns];
  } else if (typeof rawAns === 'string') {
    const cleanAns = stripHtml(rawAns);
    if (options.includes(cleanAns)) {
      correctAnswer = cleanAns;
    } else {
      const lowerAns = cleanAns.toLowerCase();
      const ciHit = options.find((o) => o.toLowerCase() === lowerAns);
      if (ciHit) {
        correctAnswer = ciHit;
      } else if (/^[a-d]$/i.test(cleanAns)) {
        const idx = cleanAns.toUpperCase().charCodeAt(0) - 65;
        if (idx >= 0 && idx < options.length) correctAnswer = options[idx];
      } else if (/^\d+$/.test(cleanAns)) {
        const idx = parseInt(cleanAns, 10);
        if (idx >= 0 && idx < options.length) correctAnswer = options[idx];
      }
    }
  }

  if (!correctAnswer) return null;

  return {
    question,
    options,
    correctAnswer,
    explanation: stripHtml(rawQ.explanation || ''),
    stage: Number(rawQ.stage) || 1,
    sourceBadge,
  };
}

function selectBalancedLessonQuestions(rawList, count = 5, sourceBadge = '') {
  const normalized = (Array.isArray(rawList) ? rawList : [])
    .map((q) => normalizeQuizQuestion(q, sourceBadge))
    .filter(Boolean);
  if (normalized.length <= count) return normalized;

  const picked = [];
  const usedIdx = new Set();

  for (let st = 1; st <= 5 && picked.length < count; st++) {
    const idx = normalized.findIndex((q, i) => !usedIdx.has(i) && q.stage === st);
    if (idx !== -1) {
      usedIdx.add(idx);
      picked.push(normalized[idx]);
    }
  }

  if (picked.length < count) {
    const step = Math.max(1, Math.floor(normalized.length / count));
    for (let i = 0; i < normalized.length && picked.length < count; i += step) {
      if (!usedIdx.has(i)) {
        usedIdx.add(i);
        picked.push(normalized[i]);
      }
    }
  }
  for (let i = 0; i < normalized.length && picked.length < count; i++) {
    if (!usedIdx.has(i)) {
      usedIdx.add(i);
      picked.push(normalized[i]);
    }
  }

  return picked;
}

/**
 * Pure session-plan builder used by both the live Focus Tunnel and Node audits.
 */
export function buildGuidedSessionPlanFromData(
  rawUnitId,
  unitData = {},
  directory = null,
  rawLessonIndex = 0,
  mode = 'okay',
  seenQuestionIds = [],
) {
  const unitId = resolveGcseExamUnitId(rawUnitId);
  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  const lessonIndex = Math.max(0, Math.min(Number(rawLessonIndex) || 0, Math.max(0, lessons.length - 1)));
  const lesson = lessons[lessonIndex] || {};
  const dirLesson = directory?.lessons?.[lessonIndex] || null;

  const lessonId = lesson.id || `lesson_${lessonIndex + 1}`;
  const lessonCode = dirLesson?.lessonCode || `L${lessonIndex + 1}`;
  const cleanTitle =
    dirLesson?.cleanTitle ||
    String(lesson.title || `Lesson ${lessonIndex + 1}`).replace(/^KT\s*\d+(?:\.\d+)?\s*[:–-]\s*/i, '').trim();
  const ktLabel = dirLesson?.ktLabel || String(lesson.key_topic || '');

  const rawStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const rawBlocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
  const recapStages = rawStages.slice(0, 5).map((st, idx) => {
    const block = rawBlocks[idx];
    const summary =
      firstSentence(st.summary) ||
      firstSentence(block?.text || block?.content) ||
      stripHtml(st.question || '');
    return {
      num: idx + 1,
      title: stripHtml(st.title || block?.heading || `Stage ${idx + 1}`),
      summary,
    };
  });

  const vocab = (Array.isArray(lesson.vocab) ? lesson.vocab : [])
    .filter((v) => v && v.term)
    .slice(0, 5)
    .map((v) => ({
      term: String(v.term).trim(),
      definition: stripHtml(v.definition || v.def || v.meaning || ''),
    }));

  const ownQuiz = lesson.quiz || lesson.quick_quiz || [];
  let recallQuestions = [];

  if (mode === 'test_me' && lessons.length > 1) {
    const core = selectBalancedLessonQuestions(ownQuiz, 3, '');
    const neighbourIndices = [];
    const targetKtId = dirLesson?.ktId || null;

    if (directory?.lessons) {
      directory.lessons.forEach((dl) => {
        if (dl.lessonIndex !== lessonIndex && (!targetKtId || dl.ktId === targetKtId)) {
          neighbourIndices.push(dl.lessonIndex);
        }
      });
    }
    if (neighbourIndices.length === 0) {
      if (lessonIndex > 0) neighbourIndices.push(lessonIndex - 1);
      if (lessonIndex + 1 < lessons.length) neighbourIndices.push(lessonIndex + 1);
    }

    const interleaved = [];
    for (const nIdx of neighbourIndices) {
      if (interleaved.length >= 2) break;
      const nLesson = lessons[nIdx];
      const nCode = directory?.lessons?.[nIdx]?.lessonCode || `L${nIdx + 1}`;
      const nQuiz = nLesson?.quiz || nLesson?.quick_quiz || [];
      const picked = selectBalancedLessonQuestions(nQuiz, 1, `${nCode} · Interleaved`);
      if (picked[0]) interleaved.push(picked[0]);
    }

    recallQuestions = [...core, ...interleaved];
    if (recallQuestions.length < 5) {
      const extra = selectBalancedLessonQuestions(ownQuiz, 5, '').filter(
        (q) => !recallQuestions.some((existing) => existing.question === q.question),
      );
      recallQuestions.push(...extra.slice(0, 5 - recallQuestions.length));
    }
  } else {
    recallQuestions = selectBalancedLessonQuestions(ownQuiz, 5, '');
  }

  recallQuestions = recallQuestions.map((rq, idx) => ({
    ...rq,
    shuffledOptions: deterministicShuffle(rq.options, `${unitId}_${lessonIndex}_${mode}_${idx}`),
  }));

  const examQuestion = pickNextSessionQuestion(dirLesson, seenQuestionIds, mode);

  return {
    unitId,
    lessonIndex,
    lessonId,
    lessonCode,
    cleanTitle,
    ktLabel,
    mode,
    includeRecap: mode === 'rusty',
    recapStages,
    vocab,
    recallQuestions,
    examQuestion,
  };
}
