/**
 * Cohort-aware quiz filter for AQA Paper 2B Rotating Historic Environment Lesson 13.
 * Prevents 2027 Armada / Hastings students from being quizzed on 2028/2029 sites
 * (Kenilworth, Burghley, White Tower, Castle Acre) while keeping all general HE
 * technique questions and respecting Teacher Mode when all 3 years are shown.
 */

import { isStaffModeActive } from '../data/unit_resources_catalog.js';

const AQA_HE_UNITS = new Set(['aqa_elizabethan_england', 'aqa_norman_england']);

const SITE_PATTERNS = {
  aqa_elizabethan_england: {
    '2027': /\b2027\b|armada|gravelines|calais|tilbury|medina sidonia|plymouth sound|cadiz|parma|dunkirk|flyboats|weather gauge|fireship/i,
    '2028': /\b2028\b|kenilworth|laneham|1575 progress|leicester['’]s building|gatehouse|pleasaunce|robert dudley/i,
    '2029': /\b2029\b|burghley|almshouse|stamford|st martin['’]s hospital|1597 statutes|bedesmen|william cecil/i,
  },
  aqa_norman_england: {
    '2027': /\b2027\b|hastings|senlac|pevensey|battle abbey|stamford bridge|telham|carmen de hastingae|housecarl|fyrd|feigned retreat|bayeux/i,
    '2028': /\b2028\b|white tower|gundulf|st john['’]s chapel|tower of london|caen limestone|caen stone|keep in london/i,
    '2029': /\b2029\b|castle acre|warenne|cluniac|river nar|prior['’]s lodging|norfolk priory/i,
  },
};

export function getActiveAqaHeCohortYear(unitId) {
  if (!AQA_HE_UNITS.has(String(unitId || ''))) return null;
  if (typeof window === 'undefined') return '2027';
  try {
    const params = new URLSearchParams(window.location.search || '');
    const urlYear = params.get('site');
    if (urlYear && /^(2027|2028|2029)$/.test(urlYear)) return urlYear;
    const saved = localStorage.getItem(`hh_aqa_he_year_${unitId}`);
    if (saved && /^(2027|2028|2029)$/.test(saved)) return saved;
  } catch (e) {}
  // Default students to the live 2027 exam site unless Teacher Mode is active
  if (isStaffModeActive() || (typeof document !== 'undefined' && document.body?.classList.contains('staff-mode-active'))) {
    return null;
  }
  return '2027';
}

function detectQuestionCohortYears(unitId, q) {
  const rules = SITE_PATTERNS[unitId];
  if (!rules || !q) return [];
  const correctAns =
    Array.isArray(q.options) && typeof q.answer === 'number'
      ? q.options[q.answer] || ''
      : typeof q.a === 'string'
        ? q.a
        : typeof q.answer === 'string'
          ? q.answer
          : '';
  // Scan stem, correct answer, and explanation only — never wrong distractors
  const hay = [q.question || q.q || '', correctAns, q.explanation || ''].join(' ');
  const hits = [];
  for (const [yr, rx] of Object.entries(rules)) {
    if (rx.test(hay)) hits.push(yr);
  }
  return hits;
}

/**
 * Filter a Lesson 13 quiz array to the student's active AQA Historic Environment year.
 * Keeps general Q4 technique questions (0 site hits) + questions strictly matching
 * targetYear, dropping any question that references another exam year's rotating site.
 * Safe no-op for all other lessons and all non-AQA-HE units.
 */
export function filterAqaHeLessonQuiz(unitId, lessonId, rawQuiz) {
  if (!Array.isArray(rawQuiz) || rawQuiz.length === 0) return rawQuiz;
  const uId = String(unitId || '');
  const lId = String(lessonId || '');
  if (!AQA_HE_UNITS.has(uId) || lId !== 'lesson_13') return rawQuiz;

  const targetYear = getActiveAqaHeCohortYear(uId);
  if (!targetYear) return rawQuiz;

  const filtered = rawQuiz.filter((q) => {
    const years = detectQuestionCohortYears(uId, q);
    return years.length === 0 || years.every((yr) => yr === targetYear);
  });

  return filtered.length >= 5 ? filtered : rawQuiz;
}
