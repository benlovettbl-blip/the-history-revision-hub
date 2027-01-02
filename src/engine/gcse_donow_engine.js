/**
 * GCSE 3-MODE "DO NOW" STARTER RETRIEVAL ENGINE
 *
 * Implements the 3-tier cognitive retrieval architecture:
 * 1. "Previous": 10 questions strictly from the immediate previous lesson (Lesson N-1).
 *    - Lesson 1 edge case: Lesson 1 baseline prior knowledge.
 * 2. "Unit": 10 questions interleaved across all prior lessons in the current unit (Lessons 1 to N-1).
 * 3. "All": 10 synoptic questions sampled across user-selected completed GCSE units.
 *    - Inline 1-click unit toggle chips with zero hidden menus and instant local storage persistence.
 *
 * Progressive Disclosure Architecture:
 * - Stage 1 (Starter View): Clean, fast, zero-clutter 1-line question for classroom whiteboard.
 * - Stage 2 (Reveal View): Clean answer badge with subtle jump pill to lesson narrative & specific narrative block.
 * - Stage 3 (Deep Dive on Demand): Click on answer badge expands a 1-sentence historical explanation
 *   and specification link with direct 1-click navigation to the exact narrative block (`para-X`).
 *
 * Adheres strictly to:
 * - Zero Same-Lesson Recall (Do Now never tests the current lesson).
 * - Full Q&A integrity (zero answer truncation, full explanations/answers).
 * - 100% School Anonymity & Commercial Neutrality.
 */

import { updateLeitnerBox, generateQuestionId } from '../storage.js';
import { state } from '../state.js';
import {
  HISTORICAL_RELICS,
  getUnlockedRelicCount,
  handleSoloBlitzKeydown,
  initSoloBlitzSession,
  isSoloBlitzActive,
} from './rapid_fire_blitz.js';
import { selectNonOverlappingRetrieval } from './retrieval_selector.js';
import {
  getUnitRelicCollectionSync as getUnitRelicCollection,
  isMuseumExcludedUnit,
  getLessonTextbookLocatorSync as getLessonTextbookLocator,
} from '../data/unit_runtime_loader.js';
import { getUnitCabinetProgress } from './museum_state_lite.js';

export const GCSE_RETRIEVAL_UNITS = [
  { id: 'cme_new', label: 'Middle East', title: 'Conflict in the Middle East, 1945–1995', bg: '#f0f9ff', border: '#bae6fd', text: '#0369a1' },
  { id: 'spain_new_world', label: 'Spain & New World', title: 'Spain and the ‘New World’, c1490–c1555', bg: '#fff7ed', border: '#fed7aa', text: '#c2410c' },
  { id: 'british_america', label: 'British America', title: 'British America, 1713–83: empire and revolution', bg: '#f0f9ff', border: '#bae6fd', text: '#0369a1' },
  { id: 'american_west', label: 'American West', title: 'The American West, c1835–c1895', bg: '#fffbeb', border: '#fde68a', text: '#b45309' },
  { id: 'anglo_saxon_norman', label: 'Norman England', title: 'Anglo-Saxon and Norman England, c1060–88', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  { id: 'richard_and_john', label: 'Richard & John', title: 'The reigns of King Richard I and King John, 1189–1216', bg: '#eff6ff', border: '#bfdbfe', text: '#1e3a8a' },
  { id: 'henry_viii_ministers', label: 'Henry VIII', title: 'Henry VIII and his Ministers, 1509–40', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  { id: 'gcse_cold_war', label: 'Cold War P4', title: 'Superpower Relations & the Cold War, 1941–1991', bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
  { id: 'usa', label: 'USA 1954–75', title: 'The USA, 1954–1975', bg: '#f5f3ff', border: '#ddd6fe', text: '#6d28d9' },
  { id: 'russia_soviet_union', label: 'Russia 1917–41', title: 'Russia & the Soviet Union, 1917–1941', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  { id: 'maos_china', label: 'Mao’s China 1945–76', title: 'Mao’s China, 1945–76', bg: '#fef2f2', border: '#fca5a5', text: '#b91c1c' },
  { id: 'weimar_nazi_germany', label: 'Weimar Germany', title: 'Weimar & Nazi Germany, 1918–1939', bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
  { id: 'crime_punishment', label: 'Crime & Punishment', title: 'Crime and Punishment in Britain, c1000–present', bg: '#eef2ff', border: '#c7d2fe', text: '#3730a3' },
  { id: 'migrants_britain', label: 'Migrants in Britain', title: 'Migrants in Britain, c800–present & Notting Hill', bg: '#f0fdfa', border: '#99f6e4', text: '#0f766e' },
  { id: 'warfare_british_society', label: 'Warfare & Britain', title: 'Warfare and British society, c1250–present & London WWII', bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
  { id: 'edexcel_medicine', label: 'Medicine', title: 'Medicine in Britain, c1250–present', bg: '#ecfdf5', border: '#a7f3d0', text: '#047857' },
  { id: 'eee', label: 'Elizabeth', title: 'Early Elizabethan England, 1558–1588', bg: '#fffbeb', border: '#fde68a', text: '#b45309' },
];

export const KS3_RETRIEVAL_UNITS = [
  { id: 'medieval_england', label: 'Medieval England', title: 'Medieval England, 1066–1509', bg: '#fafaf9', border: '#e7e5e4', text: '#44403c' },
  { id: 'monarchy_religion_power', label: 'Monarchy & Power', title: 'Monarchy, Religion & Power, 1509–1745', bg: '#fff7ed', border: '#ffedd5', text: '#9a3412' },
  { id: 'great_war', label: 'The Great War', title: 'The Great War, 1914–1918', bg: '#fef2f2', border: '#fee2e2', text: '#991b1b' },
  { id: 'great_war_part2', label: 'Great War Part 2', title: 'The Great War Part 2, 1916–1918', bg: '#fef2f2', border: '#fee2e2', text: '#991b1b' },
  { id: 'industrialisation_and_empire', label: 'Industrialisation', title: 'Industrialisation & Empire, 1745–1901', bg: '#f0fdf4', border: '#dcfce7', text: '#166534' },
  { id: 'the_shoah', label: 'The Holocaust', title: 'The Holocaust & Nazi Persecution', bg: '#f8fafc', border: '#e2e8f0', text: '#1e293b' },
  { id: 'cold_war', label: 'The Cold War', title: 'The Cold War & Global Flashpoints, 1945–1991', bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
  { id: 'first_british_empire', label: '1st British Empire', title: 'The First British Empire', bg: '#eff6ff', border: '#dbeafe', text: '#1e40af' },
  { id: 'second_british_empire', label: '2nd British Empire', title: 'The Second British Empire', bg: '#f5f3ff', border: '#ede9fe', text: '#5b21b6' },
  { id: 'post_war_britain', label: 'Post-War Britain', title: 'Post-War Britain, 1945–1997', bg: '#fdf2f8', border: '#fce7f3', text: '#9d174d' },
  { id: 'australia', label: 'Australia', title: 'Indigenous & Colonial Australia', bg: '#fffbeb', border: '#fef3c7', text: '#92400e' },
  { id: 'water_and_sanitation', label: 'Water & Sanitation', title: 'Water & Sanitation Through Time', bg: '#f0fdfa', border: '#ccfbf1', text: '#0f766e' },
];

export const OCR_RETRIEVAL_UNITS = [
  { id: 'ocr_persian_empire', label: 'Persian Empire', title: 'OCR Paper 1: The Persian Empire, 559–465 BC', bg: '#fff7ed', border: '#fed7aa', text: '#9a3412' },
  { id: 'ocr_alexander', label: 'Alexander', title: 'OCR Paper 1: Alexander the Great, 356–323 BC', bg: '#fffbeb', border: '#fde68a', text: '#b45309' },
  { id: 'ocr_foundations_of_rome', label: 'Foundations of Rome', title: 'OCR Paper 2: Foundations of Rome, 753–440 BC', bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
  { id: 'ocr_cleopatra', label: 'Cleopatra', title: 'OCR Paper 2: Cleopatra — Rome & Egypt, 69–30 BC', bg: '#f5f3ff', border: '#ddd6fe', text: '#6d28d9' },
  { id: 'aqa_germany', label: 'AQA Germany', title: 'AQA Paper 1A: Germany, 1890–1945 — Democracy & Dictatorship', bg: '#f5f3ff', border: '#c4b5fd', text: '#5b21b6' },
  { id: 'aqa_america_opportunity', label: 'AQA America', title: 'AQA Paper 1A: America, 1920–1973 — Opportunity & Inequality', bg: '#f5f3ff', border: '#c4b5fd', text: '#5b21b6' },
  { id: 'aqa_conflict_ww1', label: 'AQA WWI', title: 'AQA Paper 1B: Conflict & Tension — The First World War, 1894–1918', bg: '#fef2f2', border: '#fecaca', text: '#7f1d1d' },
  { id: 'aqa_conflict_interwar', label: 'AQA Inter-War', title: 'AQA Paper 1B: Conflict & Tension — The Inter-War Years, 1918–1939', bg: '#f5f3ff', border: '#c4b5fd', text: '#5b21b6' },
  { id: 'aqa_cold_war', label: 'AQA Cold War', title: 'AQA Paper 1B: Conflict & Tension — East and West, 1945–1972', bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
  { id: 'aqa_conflict_asia', label: 'AQA Conflict Asia', title: 'AQA Paper 1B: Conflict & Tension in Asia, 1950–1975', bg: '#eff6ff', border: '#93c5fd', text: '#1e3a5f' },
  { id: 'aqa_health_people', label: 'AQA Health & People', title: 'AQA Paper 2A: Britain — Health and the People, c1000–Present', bg: '#f5f3ff', border: '#c4b5fd', text: '#5b21b6' },
  { id: 'aqa_power_people', label: 'AQA Power & People', title: 'AQA Paper 2A: Britain — Power and the People, c1170–Present', bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
  { id: 'aqa_migration_empires', label: 'AQA Migration & Empires', title: 'AQA Paper 2A: Britain — Migration, Empires and the People, c790–Present', bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
  { id: 'aqa_elizabethan_england', label: 'AQA Elizabeth', title: 'AQA Paper 2B: Elizabethan England, c1568–1603', bg: '#fdf2f4', border: '#fbcfe8', text: '#6b1d2f' },
  { id: 'aqa_norman_england', label: 'AQA Norman', title: 'AQA Paper 2B: Norman England, c1066–c1100', bg: '#eff6ff', border: '#bfdbfe', text: '#1e3a8a' },
  { id: 'cie_20c_core', label: 'CIE 20th C. Core', title: 'Cambridge IGCSE Option B: International Relations, 1919–1989', bg: '#f0fdfa', border: '#99f6e4', text: '#0f766e' },
  { id: 'cie_germany', label: 'CIE Germany 1918–45', title: 'Cambridge IGCSE Depth Study B: Germany, 1918–45', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  { id: 'cie_russia', label: 'CIE Russia 1905–41', title: 'Cambridge IGCSE Depth Study C: Russia, 1905–41', bg: '#fef2f2', border: '#fca5a5', text: '#b91c1c' },
  { id: 'cie_usa', label: 'CIE USA 1919–41', title: 'Cambridge IGCSE Depth Study D: The United States, 1919–41', bg: '#eff6ff', border: '#93c5fd', text: '#1e3a8a' },
  { id: 'cie_ww1', label: 'CIE WW1 1914–18', title: 'Cambridge IGCSE Depth Study A: The First World War, 1914–18', bg: '#fef2f2', border: '#fca5a5', text: '#7f1d1d' },
  { id: 'igcse_edexcel_germany', label: '4HI1 Germany 1918–45', title: 'Pearson Edexcel 4HI1/01 Opt 3: Germany, 1918–45', bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
  { id: 'igcse_edexcel_cold_war', label: '4HI1 Cold War 1943–72', title: 'Pearson Edexcel 4HI1/01 Opt 6: Superpower Relations, 1943–72', bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
  { id: 'igcse_edexcel_ussr', label: '4HI1 USSR 1924–53', title: 'Pearson Edexcel 4HI1/01 Opt 5: Dictatorship & Conflict in the USSR, 1924–53', bg: '#fef2f2', border: '#fca5a5', text: '#991b1b' },
  { id: 'igcse_edexcel_usa', label: '4HI1 USA 1918–41', title: 'Pearson Edexcel 4HI1/02 Opt A3: The USA, 1918–41', bg: '#fffbeb', border: '#fde68a', text: '#b45309' },
  { id: 'igcse_edexcel_medicine', label: '4HI1 Medicine 1848–1948', title: 'Pearson Edexcel 4HI1/02 Opt B2: Changes in medicine, c1848–c1948', bg: '#ecfdf5', border: '#a7f3d0', text: '#047857' },
  { id: 'igcse_edexcel_ww1', label: '4HI1 WW1 1905–18', title: 'Pearson Edexcel 4HI1/02 Opt A1: First World War, 1905–18', bg: '#f1f5f9', border: '#cbd5e1', text: '#334155' },
];

export const ALL_RETRIEVAL_UNITS = [...GCSE_RETRIEVAL_UNITS, ...OCR_RETRIEVAL_UNITS, ...KS3_RETRIEVAL_UNITS];

function isOcrUnitId(uid = '') {
  return String(uid || (typeof window !== 'undefined' ? window.currentUnitId : '') || '')
    .trim()
    .toLowerCase()
    .startsWith('ocr_');
}

const LOCAL_STORAGE_KEY_SELECTED_UNITS = 'history_hub_selected_gcse_units';
const LOCAL_STORAGE_KEY_ACTIVE_MODE = 'history_hub_gcse_donow_mode';
const LOCAL_STORAGE_KEY_SELECTED_TARGET = 'history_hub_selected_retrieval_target';
const LOCAL_STORAGE_KEY_SELECTED_KS3_TARGET = 'history_hub_selected_ks3_retrieval_target';
const SESSION_STORAGE_KEY_COUNT_OVERRIDE = 'history_hub_donow_count_override';

/**
 * Accurately determines if a unit belongs to Key Stage 2 (Primary).
 */
export function isKs2Unit(unit, unitId = '') {
  const uid = String(unitId || unit?.id || (typeof window !== 'undefined' ? window.currentUnitId : '')).toLowerCase();
  return Boolean(
    unit?.is_ks2 ||
    unit?.keyStage === 'KS2' ||
    unit?.key_stage === 'KS2' ||
    unit?.category === 'KS2' ||
    uid.startsWith('ks2_')
  );
}

/**
 * Accurately determines if a unit belongs to Key Stage 3.
 */
export function isKs3Unit(unit, unitId = '') {
  if (isKs2Unit(unit, unitId)) return false;
  const uid = unitId || unit?.id || (typeof window !== 'undefined' ? window.currentUnitId : '');
  if (unit?.key_stage === 'KS3' || unit?.category === 'KS3') return true;
  if (['cme_new', 'usa', 'russia_soviet_union', 'maos_china', 'weimar_nazi_germany', 'crime_punishment', 'edexcel_medicine', 'migrants_britain', 'warfare_british_society', 'eee', 'spain_new_world', 'british_america', 'american_west', 'anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'aqa_germany'].includes(uid) || String(uid || '').startsWith('aqa_')) return false;
  if (String(uid).startsWith('gcse_') || unit?.category === 'GCSE' || unit?.key_stage === 'KS4' || unit?.isGCSE) return false;
  return true;
}

/**
 * Accurately determines if a unit belongs to GCSE (Key Stage 4).
 */
export function isGcseUnit(unit, unitId = '') {
  return !isKs2Unit(unit, unitId) && !isKs3Unit(unit, unitId);
}

/**
 * Determines whether a unit defaults to a 5-question starter (KS2 and KS3).
 */
export function usesFiveQuestionDefault(unit, unitId = '') {
  return isKs2Unit(unit, unitId) || isKs3Unit(unit, unitId);
}

/**
 * Cleans a lesson title for concise Do Now subtitles without truncating "Enquiry N: Topic" to "Enquiry N".
 */
export function cleanLessonTopicTitle(raw, fallbackNum = 1) {
  const str = String(raw || '').trim();
  if (!str) return `Lesson ${fallbackNum}`;
  if (/^KT\s*\d+(?:\.\d+)?\s*:/i.test(str)) {
    const stripped = str
      .replace(/^KT\s*\d+(?:\.\d+)?\s*:\s*/i, '')
      .replace(/^Case\s*Study(?:\s*\d+)?\s*:\s*/i, '')
      .replace(/\s*\([^)]*\)\s*$/, '')
      .trim();
    return stripped || str;
  }
  if (/^(?:Enquiry|Lesson)\s*\d+\s*:/i.test(str)) {
    const stripped = str.replace(/^(?:Enquiry|Lesson)\s*\d+\s*:\s*/i, '').trim();
    return stripped.split(':')[0].trim() || stripped;
  }
  return str.split(':')[0].trim() || str;
}

/**
 * Gets active question count based on key stage and retrieval scope.
 * Smart defaults:
 * - KS2: 5 questions across starter modes.
 * - KS3: 5 questions for 'previous', 'current', and 'unit' (5-minute lesson starter); 10 questions for 'other'/'all' (broad synoptic mix).
 * - GCSE: 10 questions across all modes.
 * User manual toggle (5 Qs | 10 Qs | 15 Qs | 20 Qs) explicitly overrides this for the current lesson session.
 */
export function getSavedQuestionCount(usesFiveDefault = false, activeMode = 'previous', isKs2 = false) {
  if (typeof window !== 'undefined' && window.currentDoNowCountOverride) {
    const val = parseInt(window.currentDoNowCountOverride, 10);
    if ([5, 10, 15, 20].includes(val)) return val;
  }

  if (isKs2) {
    return 5;
  }

  if (usesFiveDefault) {
    if (activeMode === 'other' || activeMode === 'all') {
      return 10;
    }
    return 5;
  }
  return 10;
}

/**
 * Saves explicit question count toggle preference (5, 10, 15, or 20) in memory for the active lesson session.
 */
export function saveQuestionCount(count) {
  if (typeof window !== 'undefined') {
    window.currentDoNowCountOverride = count;
  }
}

function cleanSearchTokens(str) {
  return String(str || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[*_#`"'\(\)\[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

/**
 * Automatically computes the best matching narrative block (1-5) for a given retrieval question.
 * Prefers explicit verified `stage` (1..5) metadata whenever present.
 */
export function findMatchingBlockIndex(questionObj, blocks) {
  const maxStage = Array.isArray(blocks) && blocks.length > 0 ? blocks.length : 5;
  const explicitStage = parseInt(questionObj?.stage ?? questionObj?.stageNum, 10);
  if (!isNaN(explicitStage) && explicitStage >= 1 && explicitStage <= maxStage) {
    return explicitStage;
  }
  if (!blocks || !Array.isArray(blocks) || blocks.length === 0) return 1;

  const qText = cleanSearchTokens(questionObj.question || questionObj.q || '');
  let aRaw = questionObj.answer !== undefined ? questionObj.answer : questionObj.a;
  if (typeof aRaw === 'number' && Array.isArray(questionObj.options)) {
    aRaw = questionObj.options[aRaw] || '';
  }
  const aText = cleanSearchTokens(aRaw);
  const aTextNoArticle = aText.replace(/^(the|a|an)\s+/i, '');
  const expText = cleanSearchTokens(
    questionObj.explanation || questionObj.desc || questionObj.context || '',
  );

  const stopWords = new Set([
    'what', 'which', 'when', 'where', 'whom', 'whose', 'this', 'that', 'with', 'from', 'into',
    'during', 'after', 'before', 'their', 'there', 'about', 'under', 'were', 'have', 'been',
    'would', 'could', 'should', 'between', 'according', 'source', 'state', 'term', 'name',
    'take', 'place', 'following', 'called', 'became', 'first', 'second', 'years', 'over'
  ]);
  const words = (qText + ' ' + aText + ' ' + expText)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  // Check for explicit source letter mentions in question: 'Source A', 'Source B', etc.
  const sourceMatch = qText.match(/\bsource\s+([a-e])\b/i);
  const targetSourceLetter = sourceMatch ? sourceMatch[1].toUpperCase() : null;

  let bestIdx = 0;
  let bestScore = -1;

  blocks.forEach((b, bIdx) => {
    const bTitleTheme = cleanSearchTokens(
      (b.title || '') + ' ' +
      (b.heading || '') + ' ' +
      (b.theme || '') + ' ' +
      (b.theme_heading || '') + ' ' +
      (b.act_title || '')
    );
    const rawContent = cleanSearchTokens(
      bTitleTheme + ' ' +
      (b.content || b.text || '') + ' ' +
      (Array.isArray(b.paragraphs) ? b.paragraphs.join(' ') : '') + ' ' +
      (b.caption || '') + ' ' +
      (b.image_alt || '')
    );

    let score = 0;

    // Direct match for explicit source letter
    if (targetSourceLetter) {
      if (Array.isArray(b.sources)) {
        const hasLetter = b.sources.some(
          (s) =>
            (s.letter && s.letter.toUpperCase() === targetSourceLetter) ||
            (s.id && s.id.toUpperCase().includes('SOURCE_' + targetSourceLetter)) ||
            (s.title && s.title.toUpperCase().includes('SOURCE ' + targetSourceLetter))
        );
        if (hasLetter) score += 120;
      }
      const letterIdx = targetSourceLetter.charCodeAt(0) - 65;
      if (bIdx === letterIdx) score += 60;
    }

    // Exact answer string match gives supreme confidence
    if (aText.length >= 3 && rawContent.includes(aText)) {
      score += 100;
    } else if (aTextNoArticle.length >= 3 && rawContent.includes(aTextNoArticle)) {
      score += 90;
    }

    // Direct title / theme matches for answer
    if (aTextNoArticle.length >= 4 && bTitleTheme.includes(aTextNoArticle)) {
      score += 50;
    }

    // Keyword matches
    words.forEach((w) => {
      if (bTitleTheme.includes(w)) {
        score += 20; // High bonus for matching heading/theme
      } else if (rawContent.includes(w)) {
        score += 5;
      }
    });

    if (score > bestScore) {
      bestScore = score;
      bestIdx = bIdx;
    }
  });

  return bestIdx + 1;
}

/**
 * Normalizes and extracts clean question, answer, and explanation text from various database schemas.
 */
export function extractCleanQA(
  q,
  fallbackUnitLabel = '',
  fallbackLessonNum = null,
  lessonTitle = '',
  unitId = '',
  stageNum = 1,
  extraOpts = {},
) {
  if (!q) return null;
  let question = (q.question || q.q || q.event || '').trim();
  let answer = '';

  if (typeof q.answer === 'string') {
    answer = q.answer;
  } else if (typeof q.a === 'string') {
    answer = q.a;
  } else if (typeof q.answer === 'number' && Array.isArray(q.options) && q.options[q.answer] !== undefined) {
    answer = String(q.options[q.answer]);
  } else if (typeof q.a === 'number' && Array.isArray(q.options) && q.options[q.a] !== undefined) {
    answer = String(q.options[q.a]);
  } else if (q.year) {
    answer = String(q.year);
  }

  question = String(question).trim();
  answer = String(answer).trim();

  if (!question || !answer) return null;

  // STRICT PEDAGOGICAL GATE 1: Exclude source-dependent questions (Sources A-E).
  // Do Now retrieval tasks are closed-book recall starters; pupils do NOT have visual/documentary sources visible.
  const sourcePattern = /\b(according to source|look at source|in source [a-e]|from source [a-e]|source [a-e] depicts|shown in source|in this source|based on source|what does source [a-e]|which source|\bsource [a-e]\b)/i;
  if (sourcePattern.test(question)) {
    return null;
  }

  // STRICT PEDAGOGICAL GATE 1B: Exclude out-of-specification pre-1945 introductory questions in CME synoptic/standard recall
  // unless explicitly viewing KT 1.0 or a dedicated Lesson 1 baseline starter.
  if (!extraOpts.allowIntro) {
    const outOfSpecIntroPattern = /\b(herzl|sykes[\s–-]picot|mcmahon[\s–-]hussein|judenstaat|dreyfus|sharif of mecca|1897\s+basel|peel commission|1939\s+white paper|hasbani|banias|ammunition hill|givat)\b/i;
    if (outOfSpecIntroPattern.test(question) || outOfSpecIntroPattern.test(answer)) {
      return null;
    }
  }

  // STRICT PEDAGOGICAL GATE 1C: Exclude negative multiple-choice questions without options (e.g. "Which of the following was NOT...")
  if (/\b(?:which of (?:the following|these))\s+(?:was|were|is|are)\s+NOT\b/i.test(question)) {
    return null;
  }

  // Strip obsolete retrieval metadata phrases
  question = question
    .replace(/\s*\((Last Lesson|Last Week|Prior Topic|Prior Unit|Earlier in Unit|Last Term|Last Year|Synoptic|Immediate Previous Lesson|Prior Learning|Foundational Context)\)\s*$/i, '')
    .replace(/^PAST TOPIC:\s*/i, '')
    .replace(/^(Question|Task|Q)\s*\d+[:.]\s*/i, '')
    .trim();

  // Clean multiple-choice stems into natural, direct recall questions
  question = question
    .replace(/^Which of the following best explains why\b/i, 'What best explains why')
    .replace(/^Which of the following explains why\b/i, 'What explains why')
    .replace(/^Which of the following was the primary consequence of\b/i, 'What was the primary consequence of')
    .replace(/^Which of the following was the most significant consequence of\b/i, 'What was the most significant consequence of')
    .replace(/^Which of the following was a key consequence of\b/i, 'What was a key consequence of')
    .replace(/^Which of the following was the primary cause of\b/i, 'What was the primary cause of')
    .replace(/^Which of the following was the main cause for\b/i, 'What was the main cause for')
    .replace(/^Which of the following was a primary cause for\b/i, 'What was a primary cause for')
    .replace(/^Which of the following was a primary cause of\b/i, 'What was a primary cause of')
    .replace(/^Which of the following best explains the primary cause of\b/i, 'What was the primary cause of')
    .replace(/^Which of the following best explains the main objective of\b/i, 'What was the main objective of')
    .replace(/^Which of the following was the primary reason for\b/i, 'What was the primary reason for')
    .replace(/^Which of the following was the primary reason why\b/i, 'What was the primary reason why')
    .replace(/^Which of the following is the most significant reason why\b/i, 'What was the most significant reason why')
    .replace(/^Which of the following best describes the historical significance of\b/i, 'What was the significance of')
    .replace(/^Which of the following best describes the significance of\b/i, 'What was the significance of')
    .replace(/^Which of the following best describes\b/i, 'What best describes')
    .replace(/^Which of the following best explains\b/i, 'What best explains')
    .replace(/^Which of the following patient groups was\b/i, 'Which patient groups were')
    .replace(/^Which of the following was a mandatory requirement\b/i, 'What was a mandatory requirement')
    .replace(/^Which of the following is a primary lifestyle cause\b/i, 'What is a primary lifestyle cause')
    .replace(/^Which of the following was\b/i, 'What was')
    .replace(/^Which of the following were\b/i, 'What were')
    .replace(/^Which of the following is\b/i, 'What is')
    .replace(/^Which of the following are\b/i, 'What are')
    .replace(/^Which of the following\b/i, 'Which')
    .replace(/^Which of these\b/i, 'Which')
    .trim();

  // Strip leading numbering, letter markers, or 'Option X' from answers (preserving articles like "A ")
  answer = answer
    .replace(/^(?:Option\s+[A-D][:.]?\s*|[A-D][\)\.\:]\s*|\([a-d]\)\s*)/i, '')
    .trim();

  const finalUnitId = q.unitId || unitId || '';
  const finalLessonNum = q.lessonNum || fallbackLessonNum || 1;
  const finalLessonTitle = q.lessonTitle || lessonTitle || '';
  const finalUnitLabel = q.unitLabel || fallbackUnitLabel || '';
  const parsedExplicitStage = parseInt(q.stage ?? q.stageNum, 10);
  const finalStageNum = !isNaN(parsedExplicitStage) && parsedExplicitStage >= 1 ? parsedExplicitStage : (stageNum || 1);
  const isBaselineStarter = Boolean(q.isBaselineStarter || extraOpts.isBaselineStarter);

  // STRICT PEDAGOGICAL GATE 2: Extract authentic historical explanation without tautological echo fallbacks.
  let rawExplanation = (q.explanation || q.desc || q.context || '').trim();
  if (rawExplanation) {
    rawExplanation = rawExplanation
      .replace(/^(?:Hinge Question|Discussion Prompt|Discussion Question|Question)[:.]?\s*/i, '')
      .replace(/^Context:\s*/i, '')
      .trim();
  }

  let hasSubstantiveExplanation = false;
  let explanation = '';

  if (rawExplanation) {
    const cleanAnswer = answer.toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanExp = rawExplanation.toLowerCase().replace(/[^a-z0-9]/g, '');
    // An explanation is tautological if it simply repeats or echoes the answer without adding substantive context
    const isTautological = cleanExp === cleanAnswer ||
      (cleanExp.startsWith(cleanAnswer) && (cleanExp.length - cleanAnswer.length < 25)) ||
      (cleanAnswer.startsWith(cleanExp) && (cleanAnswer.length - cleanExp.length < 25));

    if (!isTautological && rawExplanation.length >= 20) {
      hasSubstantiveExplanation = true;
      explanation = rawExplanation;
    }
  }

  let cleanOptions = null;
  if (Array.isArray(q.options) && q.options.length >= 2) {
    const cleaned = q.options
      .map((opt) =>
        String(opt ?? '')
          .replace(/^(?:Option\s+[A-D][:.]?\s*|[A-D][\)\.\:]\s*|\([a-d]\)\s*)/i, '')
          .trim(),
      )
      .filter(Boolean);
    const seenOpts = new Set();
    const uniqueOpts = [];
    for (const opt of cleaned) {
      const k = opt.toLowerCase();
      if (!seenOpts.has(k)) {
        seenOpts.add(k);
        uniqueOpts.push(opt);
      }
    }
    if (uniqueOpts.length >= 2) {
      cleanOptions = uniqueOpts;
    }
  }

  return {
    question,
    answer,
    options: cleanOptions,
    explanation,
    hasSubstantiveExplanation,
    unitLabel: finalUnitLabel,
    lessonNum: finalLessonNum,
    lessonTitle: finalLessonTitle,
    unitId: finalUnitId,
    stageNum: finalStageNum,
    tier: q.tier || q.cognitive_tier || null,
    isBaselineStarter,
  };
}

/**
 * Deterministic pseudo-random or timestamp-seeded shuffle to ensure fresh variety.
 * CRITICAL: When seed is null, returns canonical array order untouched (100% deterministic).
 */
export function shuffleArray(arr, seed = null) {
  if (seed === null || seed === undefined) {
    return [...arr];
  }
  const copy = [...arr];
  let s = typeof seed === 'number' ? seed : 123456789;
  // Linear congruential generator for reproducible shuffle
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const rnd = s / 233280;
    const j = Math.floor(rnd * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Gets currently selected GCSE units from localStorage or returns sensible defaults.
 */
export function getSelectedGcseUnits(activeUnitId = '') {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY_SELECTED_UNITS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (activeUnitId && !parsed.includes(activeUnitId)) {
            parsed.push(activeUnitId);
          }
          return parsed;
        }
      }
    }
  } catch (e) {
    console.warn('Could not read selected GCSE units:', e);
  }
  // Default: active unit plus first 2 canonical GCSE units
  const defaults = activeUnitId ? [activeUnitId] : ['cme_new'];
  if (!defaults.includes('cme_new')) defaults.push('cme_new');
  if (!defaults.includes('usa')) defaults.push('usa');
  return defaults;
}

/**
 * Saves selected GCSE units to localStorage.
 */
export function saveSelectedGcseUnits(units) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEY_SELECTED_UNITS, JSON.stringify([...new Set(units)]));
    }
  } catch (e) {
    console.warn('Could not save selected GCSE units:', e);
  }
}

/**
 * Gets currently selected retrieval target ('all_gcse', 'all_ks3', or a specific unit ID) from localStorage.
 */
export function getSelectedRetrievalTarget(isKs3 = false) {
  try {
    if (typeof localStorage !== 'undefined') {
      const key = isKs3 ? LOCAL_STORAGE_KEY_SELECTED_KS3_TARGET : LOCAL_STORAGE_KEY_SELECTED_TARGET;
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) return parsed;
        } catch (e) {}
        return stored;
      }
    }
  } catch (e) {}
  return isKs3 ? 'all_ks3' : 'all_gcse';
}

/**
 * Saves selected retrieval target to localStorage.
 */
export function saveSelectedRetrievalTarget(targetId, isKs3 = false) {
  try {
    if (typeof localStorage !== 'undefined') {
      const key = isKs3 ? LOCAL_STORAGE_KEY_SELECTED_KS3_TARGET : LOCAL_STORAGE_KEY_SELECTED_TARGET;
      const valToSave = typeof targetId === 'string' ? targetId : JSON.stringify(targetId);
      localStorage.setItem(key, valToSave);
    }
  } catch (e) {}
}

/**
 * Gets active retrieval mode ('current', 'previous', 'unit', 'other').
 * In-memory per lesson session; defaults to 'current' (This Lesson) in Solo Quiz App Mode
 * and strictly to 'previous' (Spaced Retrieval) in Classroom Board Mode.
 */
export function getSavedDoNowMode() {
  if (typeof window !== 'undefined' && window.currentDoNowMode) {
    return window.currentDoNowMode;
  }
  return 'previous';
}

/**
 * Saves active retrieval mode in memory for the current session.
 */
export function saveDoNowMode(mode) {
  if (typeof window !== 'undefined') {
    window.currentDoNowMode = mode === 'all' ? 'other' : mode;
  }
}

/**
 * Stratifies a pool of stage-tagged questions round-robin across Stages 1–5
 * so a 5-Q starter samples 1 per stage, 10-Q samples 2 per stage, etc.
 */
export function stratifyPoolByStage(pool, seed = null) {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  const buckets = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  const overflow = [];
  pool.forEach((item) => {
    const s = parseInt(item?.stageNum || item?.stage, 10);
    if (s >= 1 && s <= 5) {
      buckets[s].push(item);
    } else {
      overflow.push(item);
    }
  });

  const stageOrder = [1, 2, 3, 4, 5];
  if (seed !== null && seed !== undefined) {
    stageOrder.forEach((s, idx) => {
      buckets[s] = shuffleArray(buckets[s], Number(seed) + idx * 97);
    });
    const shift = Math.abs(Number(seed)) % 5;
    for (let i = 0; i < shift; i++) {
      stageOrder.push(stageOrder.shift());
    }
  }

  const out = [];
  const maxLen = Math.max(...stageOrder.map((s) => buckets[s].length), 0);
  for (let row = 0; row < maxLen; row++) {
    for (const s of stageOrder) {
      if (row < buckets[s].length) {
        out.push(buckets[s][row]);
      }
    }
  }
  if (overflow.length > 0) {
    out.push(...(seed !== null ? shuffleArray(overflow, seed) : overflow));
  }
  return out;
}

/**
 * Mode 0: "This Lesson" (questions directly on the active lesson for pupil self-study).
 */
export function getCurrentLessonQuestions(activeUnit, currentLesson, seed = null, targetCount = null) {
  const isKs2 = isKs2Unit(activeUnit);
  const usesFive = usesFiveQuestionDefault(activeUnit);
  const count = targetCount || getSavedQuestionCount(usesFive, 'current', isKs2);
  const lessons = activeUnit?.lessons || [];
  const currentIndex = lessons.findIndex(
    (l) => (l.id && l.id === currentLesson.id) || l.title === currentLesson.title,
  );
  const hasLessonZero = Boolean(
    lessons[0] &&
      (lessons[0].id === 'lesson_0' || /KT\s*1\.0/i.test(String(lessons[0].title || ''))),
  );
  const lessonNum =
    currentIndex >= 0
      ? hasLessonZero
        ? Math.max(0, currentIndex)
        : currentIndex + 1
      : 1;
  const isCmeIntro =
    (activeUnit?.id === 'cme_new' || currentLesson?.unitId === 'cme_new') &&
    (currentIndex === 0 || String(currentLesson?.title || '').includes('KT 1.0'));
  const pool = [];

  // 1. Single Source of Truth: currentLesson.quiz / quick_quiz / quiz_questions
  const quizSource =
    (Array.isArray(currentLesson.quiz) && currentLesson.quiz) ||
    (Array.isArray(currentLesson.quick_quiz) && currentLesson.quick_quiz) ||
    (Array.isArray(currentLesson.quiz_questions) && currentLesson.quiz_questions) ||
    [];
  quizSource.forEach((q) => {
    const stage = findMatchingBlockIndex(q, currentLesson.narrative_blocks);
    const qa = extractCleanQA(q, 'This Lesson', lessonNum, currentLesson.title, activeUnit?.id, stage, {
      allowIntro: isCmeIntro,
    });
    if (qa && !pool.some((p) => p.question.toLowerCase() === qa.question.toLowerCase())) {
      qa.unitId = activeUnit?.id || '';
      qa.lessonIndex = currentIndex >= 0 ? currentIndex : 0;
      pool.push(qa);
    }
  });

  // 2. Optional current_items fallback if needed
  const currentItems = Array.isArray(currentLesson.do_now?.current_items)
    ? currentLesson.do_now.current_items
    : [];
  if (pool.length < count && currentItems.length > 0) {
    currentItems.forEach((it) => {
      const stage = findMatchingBlockIndex(it, currentLesson.narrative_blocks);
      const qa = extractCleanQA(it, 'This Lesson', lessonNum, currentLesson.title, activeUnit?.id, stage, {
        allowIntro: isCmeIntro,
      });
      if (qa && !pool.some((p) => p.question.toLowerCase() === qa.question.toLowerCase())) {
        qa.unitId = activeUnit?.id || '';
        pool.push(qa);
      }
    });
  }

  // 3. Supplement from flashcards if needed
  if (pool.length < count && Array.isArray(currentLesson.flashcards)) {
    currentLesson.flashcards.forEach((fc) => {
      const stage = findMatchingBlockIndex(fc, currentLesson.narrative_blocks);
      const qa = extractCleanQA(
        { question: fc.front || fc.term || fc.q, answer: fc.back || fc.definition || fc.a, explanation: fc.definition || fc.back },
        'This Lesson',
        lessonNum,
        currentLesson.title,
        activeUnit?.id,
        stage,
        { allowIntro: isCmeIntro },
      );
      if (qa && !pool.some((p) => p.question.toLowerCase() === qa.question.toLowerCase())) {
        qa.unitId = activeUnit?.id || '';
        pool.push(qa);
      }
    });
  }

  const stratified = stratifyPoolByStage(pool, seed);
  const finalQuestions = selectNonOverlappingRetrieval(stratified, count);
  const cleanTitle = cleanLessonTopicTitle(currentLesson.title, lessonNum);

  return {
    mode: 'current',
    subtitle: `Current Lesson Recall • ${finalQuestions.length} Questions from Lesson ${lessonNum}: ${cleanTitle}`,
    questions: finalQuestions,
    isLessonOne: false,
  };
}

/**
 * Resolves the default 'Previous' target ('baseline' or 0-based lesson index) for a lesson.
 */
export function resolveDefaultPreviousTarget(activeUnit, currentLesson, currentIndex) {
  if (currentIndex <= 0) return 'baseline';
  const uid = activeUnit?.id || currentLesson?.unitId || '';
  // CME KT 1.1 (index 1): KT 1.0 (index 0) is optional pre-1945 background, so default to Baseline Starter unless teacher selects KT 1.0
  if (uid === 'cme_new' && currentIndex === 1) {
    return 'baseline';
  }
  return currentIndex - 1;
}

/**
 * Mode 1: "Previous" — Single Source of Truth pulling directly from target previous lesson's stage-tagged quiz pool
 * (or Baseline Prior-Knowledge Starter on Lesson 1 / teacher override).
 */
export function getPreviousLessonQuestions(
  activeUnit,
  currentLesson,
  seed = null,
  targetCount = null,
  overrideTarget = null,
) {
  const isKs2 = isKs2Unit(activeUnit);
  const usesFive = usesFiveQuestionDefault(activeUnit);
  const count = targetCount || getSavedQuestionCount(usesFive, 'previous', isKs2);
  const lessons = activeUnit?.lessons || [];
  const currentIndex = lessons.findIndex(
    (l) => (l.id && l.id === currentLesson.id) || l.title === currentLesson.title,
  );

  const sessionOverride =
    overrideTarget !== null && overrideTarget !== undefined
      ? overrideTarget
      : typeof window !== 'undefined' && window.currentDoNowPrevOverride !== undefined && window.currentDoNowPrevOverride !== null
        ? window.currentDoNowPrevOverride
        : null;

  const resolvedTarget =
    sessionOverride !== null
      ? sessionOverride
      : resolveDefaultPreviousTarget(activeUnit, currentLesson, currentIndex);

  // Baseline Prior Knowledge Starter (Lesson 1, CME KT 1.1 default, or explicit teacher selection)
  if (resolvedTarget === 'baseline' || typeof resolvedTarget !== 'number' || resolvedTarget < 0 || !lessons[resolvedTarget]) {
    const lessonZeroOrSelf =
      currentLesson?.do_now?.is_baseline && Array.isArray(currentLesson?.do_now?.items) && currentLesson.do_now.items.length > 0
        ? currentLesson
        : currentIndex <= 0
          ? currentLesson
          : lessons[0] || currentLesson;
    const baseItems =
      lessonZeroOrSelf?.do_now?.items ||
      lessonZeroOrSelf?.do_now?.questions ||
      lessonZeroOrSelf?.do_now?.tasks ||
      (Array.isArray(lessonZeroOrSelf?.do_now) ? lessonZeroOrSelf.do_now : []);
    const items = [];
    baseItems.forEach((it) => {
      const qa = extractCleanQA(it, 'Prior Knowledge', 1, currentLesson.title, activeUnit?.id, 1, {
        allowIntro: true,
        isBaselineStarter: true,
      });
      if (qa && !items.some((existing) => existing.question.toLowerCase() === qa.question.toLowerCase())) {
        qa.unitId = activeUnit?.id || '';
        items.push(qa);
      }
    });

    const orderedBase = seed !== null ? shuffleArray(items, seed) : items;
    const finalItems = selectNonOverlappingRetrieval(orderedBase, count);
    const displayLessonNum = currentIndex >= 0 ? currentIndex + 1 : 1;
    const cleanTitle = cleanLessonTopicTitle(currentLesson.title, displayLessonNum);
    return {
      mode: 'previous',
      subtitle: `Prior Knowledge Starter • ${finalItems.length} Questions for Lesson ${displayLessonNum}: ${cleanTitle}`,
      questions: finalItems,
      isLessonOne: true,
      resolvedPrevTarget: 'baseline',
    };
  }

  const targetLessonIndex = resolvedTarget;
  const prevLesson = lessons[targetLessonIndex];
  const prevLessonNum = targetLessonIndex + 1;
  const isCmeIntroSelected =
    (activeUnit?.id === 'cme_new' || currentLesson?.unitId === 'cme_new') &&
    (targetLessonIndex === 0 || String(prevLesson?.title || '').includes('KT 1.0'));
  const labelTag = targetLessonIndex === currentIndex - 1 ? 'Last Lesson' : `Lesson ${prevLessonNum}`;
  const pool = [];

  // 1. Single Source of Truth: Pull directly from prevLesson.quiz (stratified across Stages 1–5)
  const prevQuizItems =
    (Array.isArray(prevLesson.quiz) && prevLesson.quiz) ||
    (Array.isArray(prevLesson.quick_quiz) && prevLesson.quick_quiz) ||
    (Array.isArray(prevLesson.quiz_questions) && prevLesson.quiz_questions) ||
    [];
  if (prevQuizItems.length > 0) {
    prevQuizItems.forEach((q) => {
      const stage = findMatchingBlockIndex(q, prevLesson.narrative_blocks);
      const qa = extractCleanQA(q, labelTag, prevLessonNum, prevLesson.title, activeUnit?.id, stage, {
        allowIntro: isCmeIntroSelected,
      });
      if (qa && !pool.some((p) => p.question.toLowerCase() === qa.question.toLowerCase())) {
        qa.unitId = activeUnit?.id || '';
        pool.push(qa);
      }
    });
  }

  // 2. Fallback: only if prevLesson.quiz had fewer items than requested AND target is immediate N-1, supplement from currentLesson.do_now.items
  if (pool.length < count && targetLessonIndex === currentIndex - 1) {
    const currentDoNowItems =
      currentLesson.do_now?.items ||
      currentLesson.do_now?.questions ||
      currentLesson.do_now?.tasks ||
      (Array.isArray(currentLesson.do_now) ? currentLesson.do_now : []);
    if (Array.isArray(currentDoNowItems) && currentDoNowItems.length > 0) {
      currentDoNowItems.forEach((it) => {
        const stage = findMatchingBlockIndex(it, prevLesson.narrative_blocks);
        const qa = extractCleanQA(it, labelTag, prevLessonNum, prevLesson.title, activeUnit?.id, stage, {
          allowIntro: isCmeIntroSelected,
        });
        if (qa && !pool.some((p) => p.question.toLowerCase() === qa.question.toLowerCase())) {
          qa.unitId = activeUnit?.id || '';
          pool.push(qa);
        }
      });
    }
  }

  // 3. Supplement from prevLesson.flashcards if still needed
  if (pool.length < count && Array.isArray(prevLesson.flashcards)) {
    prevLesson.flashcards.forEach((fc) => {
      const stage = findMatchingBlockIndex(fc, prevLesson.narrative_blocks);
      const qa = extractCleanQA(
        { question: fc.front || fc.term || fc.q, answer: fc.back || fc.definition || fc.a, explanation: fc.definition || fc.back },
        labelTag,
        prevLessonNum,
        prevLesson.title,
        activeUnit?.id,
        stage,
        { allowIntro: isCmeIntroSelected },
      );
      if (qa && !pool.some((p) => p.question.toLowerCase() === qa.question.toLowerCase())) {
        qa.unitId = activeUnit?.id || '';
        pool.push(qa);
      }
    });
  }

  const stratified = stratifyPoolByStage(pool, seed);
  const finalQuestions = selectNonOverlappingRetrieval(stratified, count);
  const prevTitle = cleanLessonTopicTitle(prevLesson.title, prevLessonNum);

  return {
    mode: 'previous',
    subtitle: `Immediate Recall • ${finalQuestions.length} Questions from Lesson ${prevLessonNum}: ${prevTitle}`,
    questions: finalQuestions,
    isLessonOne: false,
    resolvedPrevTarget: targetLessonIndex,
  };
}

/**
 * Mode 2: "Unit" (questions interleaved across all prior lessons 1 to N-1).
 */
export function getUnitInterleavedQuestions(activeUnit, currentLesson, seed = null, targetCount = null) {
  const isKs2 = isKs2Unit(activeUnit);
  const usesFive = usesFiveQuestionDefault(activeUnit);
  const count = targetCount || getSavedQuestionCount(usesFive, 'unit', isKs2);
  const lessons = activeUnit?.lessons || [];
  const currentIndex = lessons.findIndex(
    (l) => (l.id && l.id === currentLesson.id) || l.title === currentLesson.title,
  );

  const isCme = activeUnit?.id === 'cme_new' || currentLesson?.unitId === 'cme_new';
  const startIdx = isCme ? 1 : 0; // Exclude pre-1945 intro lesson (KT 1.0) for CME

  if (currentIndex <= startIdx) {
    return getPreviousLessonQuestions(activeUnit, currentLesson, seed, count);
  }

  const priorLessons = lessons.slice(startIdx, currentIndex);
  const qPerLesson = Math.max(1, Math.ceil(count / priorLessons.length));
  const pool = [];

  priorLessons.forEach((pl, relativeIdx) => {
    const actualLessonNum = isCme ? relativeIdx + 2 : relativeIdx + 1;
    const lPool = [];
    if (Array.isArray(pl.quiz)) {
      pl.quiz.forEach((q) => {
        const stage = findMatchingBlockIndex(q, pl.narrative_blocks);
        const qa = extractCleanQA(q, `Lesson ${actualLessonNum}`, actualLessonNum, pl.title, activeUnit?.id, stage);
        if (qa) {
          qa.unitId = activeUnit?.id || '';
          lPool.push(qa);
        }
      });
    }
    if (lPool.length === 0 && pl.do_now) {
      const items = pl.do_now.items || pl.do_now.questions || [];
      items.forEach((it) => {
        const stage = findMatchingBlockIndex(it, pl.narrative_blocks);
        const qa = extractCleanQA(it, `Lesson ${actualLessonNum}`, actualLessonNum, pl.title, activeUnit?.id, stage);
        if (qa) {
          qa.unitId = activeUnit?.id || '';
          lPool.push(qa);
        }
      });
    }
    const sampled = seed !== null ? shuffleArray(lPool, seed).slice(0, qPerLesson) : lPool.slice(0, qPerLesson);
    pool.push(...sampled);
  });

  const interleavedPool =
    seed !== null
      ? shuffleArray(pool, seed)
      : pool.length > count
        ? [
            ...Array.from({ length: count }, (_, i) => pool[Math.floor((i * pool.length) / count)]),
            ...pool,
          ]
        : pool;
  const finalQuestions = selectNonOverlappingRetrieval(interleavedPool, count);

  return {
    mode: 'unit',
    subtitle: `Unit Interleaving • ${finalQuestions.length} Questions across Lessons 1–${currentIndex}`,
    questions: finalQuestions,
    isLessonOne: false,
  };
}

/**
 * Mode 3: "Other Units" (questions sampled from selected target unit or synoptic mix).
 */
export function getSynopticGcseQuestions(activeUnit, currentLesson, db, target = null, seed = null, targetCount = null) {
  const currentUnitId = activeUnit?.id || (typeof window !== 'undefined' ? window.currentUnitId : '');
  const isKs2 = isKs2Unit(activeUnit, currentUnitId);
  const isKs3 = isKs3Unit(activeUnit, currentUnitId);
  const count = targetCount || getSavedQuestionCount(isKs2 || isKs3, 'other', isKs2);

  // STRICT SAFEGUARDING ISOLATION: KS2 units must NEVER sample KS3 (e.g. The Shoah) or GCSE units.
  if (isKs2) {
    const ks2UnitEntries = Object.entries(db || {})
      .map(([uid, entry]) => {
        const uObj = entry?.data || entry;
        return uObj && isKs2Unit(uObj, uid) ? { uid, uObj } : null;
      })
      .filter(Boolean);
    if (ks2UnitEntries.length < 2) {
      return getUnitInterleavedQuestions(activeUnit, currentLesson, seed, count);
    }
    const pool = [];
    const qPerUnit = Math.max(1, Math.ceil(count / ks2UnitEntries.length));
    ks2UnitEntries.forEach(({ uid, uObj }) => {
      const uLessons = uObj.lessons || [];
      const uPool = [];
      uLessons.forEach((l, idx) => {
        (l.quiz || []).forEach((q) => {
          const stage = findMatchingBlockIndex(q, l.narrative_blocks);
          const qa = extractCleanQA(q, uObj.title || 'KS2 History', idx + 1, l.title, uid, stage);
          if (qa) {
            qa.unitId = uid;
            uPool.push(qa);
          }
        });
      });
      pool.push(...(seed !== null ? shuffleArray(uPool, seed) : uPool).slice(0, qPerUnit));
    });
    const finalKs2 = (seed !== null ? shuffleArray(pool, seed) : pool).slice(0, count);
    return {
      mode: 'other',
      subtitle: `KS2 History Mix • ${finalKs2.length} Questions`,
      questions: finalKs2,
      isLessonOne: false,
    };
  }

  const resolvedTarget = target || getSelectedRetrievalTarget(isKs3);
  const isOcr = isOcrUnitId(currentUnitId);
  const activeGcsePool = isOcr ? OCR_RETRIEVAL_UNITS : GCSE_RETRIEVAL_UNITS;

  let selectedUnitIds = [];
  let isAllGcse = false;
  let isAllKs3 = false;

  if (resolvedTarget === 'all_ks3') {
    isAllKs3 = true;
    selectedUnitIds = KS3_RETRIEVAL_UNITS.map((u) => u.id);
  } else if (!resolvedTarget || resolvedTarget === 'all_gcse') {
    if (isKs3 && (!resolvedTarget || resolvedTarget === 'all_ks3')) {
      isAllKs3 = true;
      selectedUnitIds = KS3_RETRIEVAL_UNITS.map((u) => u.id);
    } else {
      isAllGcse = true;
      selectedUnitIds = activeGcsePool.map((u) => u.id);
    }
  } else if (Array.isArray(resolvedTarget)) {
    selectedUnitIds = isOcr ? resolvedTarget.filter((id) => isOcrUnitId(id)) : resolvedTarget;
    if (selectedUnitIds.length === activeGcsePool.length && activeGcsePool.every((u) => selectedUnitIds.includes(u.id))) {
      isAllGcse = true;
    } else if (selectedUnitIds.length === KS3_RETRIEVAL_UNITS.length && KS3_RETRIEVAL_UNITS.every((u) => selectedUnitIds.includes(u.id))) {
      isAllKs3 = true;
    }
  } else if (typeof resolvedTarget === 'string') {
    selectedUnitIds = isOcr && !isOcrUnitId(resolvedTarget) ? [] : [resolvedTarget];
  }

  if (selectedUnitIds.length === 0) {
    if (isKs3) {
      isAllKs3 = true;
      selectedUnitIds = KS3_RETRIEVAL_UNITS.map((u) => u.id);
    } else {
      isAllGcse = true;
      selectedUnitIds = activeGcsePool.map((u) => u.id);
    }
  }

  // Resolve unit objects
  const validUnits = selectedUnitIds
    .map((uid) => {
      const uObj = db?.[uid]?.data || db?.[uid];
      const meta = ALL_RETRIEVAL_UNITS.find((m) => m.id === uid) || { label: uid, id: uid, title: uid, bg: '#f1f5f9', border: '#cbd5e1', text: '#334155' };
      return uObj ? { unitData: uObj, meta } : null;
    })
    .filter(Boolean);

  if (validUnits.length === 0) {
    return getUnitInterleavedQuestions(activeUnit, currentLesson, seed, count);
  }

  // Allocate target question counts across selected units
  const qPerUnit = Math.max(1, Math.ceil(count / validUnits.length));
  const perUnitPools = [];

  validUnits.forEach(({ unitData, meta }) => {
    const isCurrent = meta.id === currentUnitId;
    const lessons = unitData.lessons || [];
    const currIdx = lessons.findIndex(
      (l) => (l.id && l.id === currentLesson.id) || l.title === currentLesson.title,
    );
    // For current unit, only draw up to current lesson to respect Zero Same-Lesson Recall!
    let availableLessons = isCurrent && currIdx > 0 ? lessons.slice(0, currIdx) : lessons;
    if (meta.id === 'cme_new') {
      // Exclude pre-1945 intro lesson (KT 1.0) so no intro questions appear in GCSE synoptic quizzes
      availableLessons = availableLessons.filter((l, idx) => idx > 0 && !String(l.title || '').includes('KT 1.0'));
    }

    const unitPool = [];
    availableLessons.forEach((l, lIdx) => {
      if (Array.isArray(l.quiz)) {
        l.quiz.forEach((q) => {
          const stage = findMatchingBlockIndex(q, l.narrative_blocks);
          const qa = extractCleanQA(q, meta.label, lIdx + 1, l.title, meta.id, stage);
          if (qa) {
            qa.unitId = meta.id;
            qa.unitMeta = meta;
            unitPool.push(qa);
          }
        });
      }
    });

    if (unitPool.length === 0 && availableLessons.length > 0) {
      availableLessons.forEach((l, lIdx) => {
        const items = l.do_now?.items || l.do_now?.questions || [];
        items.forEach((it) => {
          const stage = findMatchingBlockIndex(it, l.narrative_blocks);
          const qa = extractCleanQA(it, meta.label, lIdx + 1, l.title, meta.id, stage);
          if (qa) {
            qa.unitId = meta.id;
            qa.unitMeta = meta;
            unitPool.push(qa);
          }
        });
      });
    }

    const sampled = seed !== null ? shuffleArray(unitPool, seed).slice(0, qPerUnit) : unitPool.slice(0, qPerUnit);
    perUnitPools.push(sampled);
  });

  // Interleave questions evenly across selected units for optimal synoptic variety
  let interleaved = [];
  const maxPoolLen = Math.max(...perUnitPools.map((p) => p.length), 0);
  for (let i = 0; i < maxPoolLen; i++) {
    for (let u = 0; u < perUnitPools.length; u++) {
      if (i < perUnitPools[u].length && interleaved.length < count) {
        interleaved.push(perUnitPools[u][i]);
      }
    }
  }

  const finalQuestions = (seed !== null ? shuffleArray(interleaved, seed) : interleaved).slice(0, count);
  
  let subtitleText = '';
  if (validUnits.length === 1) {
    const singleMeta = validUnits[0].meta;
    subtitleText = `${singleMeta.label} Retrieval &bull; ${finalQuestions.length} Questions from ${singleMeta.title}`;
  } else if (isAllKs3) {
    subtitleText = `Synoptic KS3 Mix &bull; ${finalQuestions.length} Questions across All KS3 Units`;
  } else if (isAllGcse) {
    subtitleText = `Synoptic GCSE Mix &bull; ${finalQuestions.length} Questions across All GCSE Units`;
  } else {
    const unitLabels = validUnits.map((v) => v.meta.label).join(' &bull; ');
    subtitleText = `Synoptic Retrieval &bull; ${finalQuestions.length} Questions across ${unitLabels}`;
  }

  return {
    mode: 'other',
    subtitle: subtitleText,
    questions: finalQuestions,
    isLessonOne: false,
  };
}

/**
 * Renders the rows container HTML for a given list of questions and mode.
 */
export function renderDoNowRowsHTML(questions, mode = 'previous', unitId = '', options = {}) {
  if (!questions || questions.length === 0) {
    return `
      <div style="padding: 20px; text-align: center; color: #64748b; font-size: 0.9rem;">
        <i class="fa-solid fa-circle-info" style="color: #0284c7; margin-right: 6px;"></i>
        No retrieval questions available for this mode.
      </div>
    `;
  }

  const activeUnitRef = options.activeUnit || (typeof window !== 'undefined' ? window.currentGcseActiveUnit : null);
  const isKs2 = options.isKs2 !== undefined ? Boolean(options.isKs2) : isKs2Unit(activeUnitRef, unitId);
  const isGcse = options.isGcse !== undefined ? Boolean(options.isGcse) : isGcseUnit(activeUnitRef, unitId);

  let html = '';
  questions.forEach((item, index) => {
    let qText = item.question;
    let aText = item.answer;
    let expText = item.explanation || '';

    if (unitId) {
      qText = qText.replace(/src=['"]assets\//g, `src="/units/${unitId}/assets/`);
      aText = aText.replace(/src=['"]assets\//g, `src="/units/${unitId}/assets/`);
      expText = expText.replace(/src=['"]assets\//g, `src="/units/${unitId}/assets/`);
    }

    const cardId = `donow-card-${mode}-${index}`;
    const expId = `donow-exp-${mode}-${index}`;
    const badgeId = `donow-badge-${mode}-${index}`;
    const caretId = `donow-caret-${mode}-${index}`;
    const isLast = index === questions.length - 1;

    // Origin badge for 'other' or 'unit'
    let originBadge = '';
    if ((mode === 'other' || mode === 'all') && item.unitMeta) {
      originBadge = `
        <span class="donow-source-badge" style="background: ${item.unitMeta.bg}; border: 1px solid ${item.unitMeta.border}; color: ${item.unitMeta.text};">
          ${item.unitMeta.label}
        </span>
      `;
    } else if (mode === 'unit' && item.lessonNum) {
      originBadge = `
        <span class="donow-source-badge" style="background: #f1f5f9; border: 1px solid #cbd5e1; color: #475569;">
          Lesson ${item.lessonNum}
        </span>
      `;
    }

    // Target unit, lesson, and narrative block (stage)
    const targetUnitId = item.unitId || unitId;
    const lessonNum = item.lessonNum || 1;
    const stageNum = item.stageNum || 1;
    const jumpUrl = `?view=lessons&unit=${targetUnitId}&lesson=${lessonNum}&stage=${stageNum}`;

    let jumpLabel = `Lesson ${lessonNum} • Stage ${stageNum}`;
    if (mode === 'current') {
      jumpLabel = `Stage ${stageNum} Narrative`;
    } else if ((mode === 'other' || mode === 'all') && item.unitMeta) {
      jumpLabel = `${item.unitMeta.label} • L${lessonNum} (Stage ${stageNum})`;
    }

    const cleanLessonTitle = (item.lessonTitle || '')
      .replace(/^(?:KT\s*\d+\.\d+:?|Lesson\s*\d+:?|Enquiry\s*\d+:?)\s*/i, '')
      .trim();

    html += `
      <div class="donow-sentence-row do-now-card" id="do-now-card-${index}" data-action="toggle-element" data-target-id="${cardId}" title="Tap row to reveal answer" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; background: #ffffff; border: none; ${!isLast ? 'border-bottom: 1px solid #f1f5f9;' : ''} border-radius: 0; margin: 0; padding: 8px 14px; min-height: 40px; box-sizing: border-box; cursor: pointer; box-shadow: none;">
        <div style="display: flex; align-items: flex-start; gap: 10px; flex: 1 1 auto; min-width: 0;">
          <span class="donow-num-badge" style="display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 4px; background: #f0f9ff; color: #0284c7; font-size: 0.74rem; font-weight: 800; flex-shrink: 0; border: 1px solid #bae6fd; line-height: 1; margin-top: 1px;">${index + 1}</span>
          <div style="display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 0;">
            <div style="display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px;">
              ${originBadge}
              <span class="donow-q-text" style="font-size: 0.88rem; line-height: 1.38; color: #1e293b; font-weight: 600;">${qText}</span>
            </div>

            <!-- Revealed Answer & Explanation Block -->
            <div class="answer donow-inline-answer" id="${cardId}" style="display: none; margin: 4px 0 0 0; padding: 0; background: transparent; width: 100%;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                ${item.hasSubstantiveExplanation ? `
                  <span class="donow-answer-badge has-explanation" id="${badgeId}" 
                        onclick="event.stopPropagation(); window.toggleDoNowExplanation('${expId}', '${badgeId}', '${caretId}');" 
                        title="Click to view/hide historical explanation">
                    <i class="fa-solid fa-circle-check" style="color: #2563eb; font-size: 0.75rem; flex-shrink: 0;"></i>
                    <span>${aText}</span>
                    <i class="fa-solid fa-chevron-down donow-exp-caret" id="${caretId}" style="font-size: 0.65rem; color: #3b82f6; margin-left: 2px;"></i>
                  </span>
                  <button type="button"
                          class="btn-donow-jump-pill"
                          onclick="event.stopPropagation(); window.toggleDoNowExplanation('${expId}', '${badgeId}', '${caretId}');"
                          title="Show or hide explanation">
                    <i class="fa-solid fa-lightbulb" style="font-size: 0.68rem; color: #0284c7;"></i>
                    <span>Explanation</span>
                  </button>
                ` : `
                  <span class="donow-answer-badge" id="${badgeId}">
                    <i class="fa-solid fa-circle-check" style="color: #2563eb; font-size: 0.75rem; flex-shrink: 0;"></i>
                    <span>${aText}</span>
                  </span>
                  ${!item.isBaselineStarter ? `
                  <button type="button"
                          class="btn-donow-jump-pill"
                          onclick="event.stopPropagation(); window.jumpToLessonFromDoNow('${targetUnitId}', ${lessonNum}, ${stageNum});"
                          title="Jump to ${jumpLabel}">
                    <i class="fa-solid fa-book-open" style="font-size: 0.68rem; color: #0284c7;"></i>
                    <span>${jumpLabel}</span>
                  </button>
                  ` : ''}
                `}
              </div>

              ${item.hasSubstantiveExplanation ? `
                <!-- Collapsible Micro-Explanation Drawer -->
                <div class="donow-explanation-drawer" id="${expId}" style="display: none;">
                  <div class="donow-exp-header">
                    <i class="fa-solid fa-lightbulb" style="color: #0284c7; font-size: 0.8rem; margin-top: 2px; flex-shrink: 0;"></i>
                    <div style="flex: 1; min-width: 0;">
                      <div class="donow-exp-text">${expText}</div>
                      <div class="donow-exp-meta">
                        <span class="donow-exp-spec-tag">${isGcse ? 'Specification Context:' : 'Historical Context:'}</span>
                        ${item.isBaselineStarter ? `
                          <span class="donow-exp-unit-lesson">Foundational Prior Knowledge</span>
                        ` : `
                          <span class="donow-exp-unit-lesson">${item.unitLabel} &bull; Lesson ${lessonNum} (Stage ${stageNum})${cleanLessonTitle ? `: ${cleanLessonTitle}` : ''}</span>
                          <button type="button"
                             class="donow-exp-inline-link"
                             style="background: none; border: none; padding: 0; font: inherit; cursor: pointer;"
                             onclick="event.stopPropagation(); window.jumpToLessonFromDoNow('${targetUnitId}', ${lessonNum}, ${stageNum});"
                             title="Go to Stage ${stageNum} narrative in Lesson ${lessonNum}">
                             Read Stage ${stageNum} Narrative &rarr;
                          </button>
                        `}
                      </div>
                    </div>
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
        <div class="donow-right-status-box" style="display: flex; align-items: center; justify-content: flex-end; flex-shrink: 0; margin-left: 8px;">
          <span class="donow-reveal-pill" style="font-size: 0.72rem; font-weight: 700; color: #0284c7; background: #f0f9ff; border: 1px solid #bae6fd; padding: 2px 8px; border-radius: 12px; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;">
            <i class="fa-solid fa-eye" style="font-size: 0.65rem;"></i> Reveal
          </span>
          <span class="donow-revealed-pill" style="display: none; font-size: 0.72rem; font-weight: 700; color: #0284c7; background: #eff6ff; border: 1px solid #93c5fd; padding: 2px 8px; border-radius: 12px; align-items: center; gap: 4px; white-space: nowrap;">
            <i class="fa-solid fa-check" style="font-size: 0.7rem;"></i> Answered
          </span>
        </div>
      </div>
    `;
  });
  return html;
}

/**
 * Renders the unit filter chips bar when "Other Units" mode is active.
 */
export function renderGcseUnitChipsHTML(activeTarget = '', isKs3 = false) {
  const currentTarget = activeTarget || getSelectedRetrievalTarget(isKs3);
  const isOcr = !isKs3 && isOcrUnitId();
  const activeGcsePool = isOcr ? OCR_RETRIEVAL_UNITS : GCSE_RETRIEVAL_UNITS;
  const allStageUnits = isKs3 ? KS3_RETRIEVAL_UNITS : activeGcsePool;
  const allUnitIds = allStageUnits.map((u) => u.id);
  const otherStageUnits = isKs3 ? GCSE_RETRIEVAL_UNITS : isOcr ? [] : KS3_RETRIEVAL_UNITS;
  const stageAllKey = isKs3 ? 'all_ks3' : 'all_gcse';

  const isAll = !currentTarget ||
    currentTarget === stageAllKey ||
    (Array.isArray(currentTarget) && allUnitIds.every((id) => currentTarget.includes(id)));

  const selectedIds = new Set(
    isAll
      ? []
      : Array.isArray(currentTarget)
        ? currentTarget
        : typeof currentTarget === 'string' && currentTarget
          ? [currentTarget]
          : []
  );

  const stageChips = allStageUnits.map((u) => {
    const isSelected = selectedIds.has(u.id);
    return `
      <button type="button"
        class="btn-donow-unit-chip ${isSelected ? 'selected' : ''}"
        data-unit-id="${u.id}"
        onclick="event.stopPropagation(); window.selectGcseDoNowTarget('${u.id}');"
        title="${isSelected ? 'Click to deselect ' + u.title : 'Click to add ' + u.title + ' to starter mix'}">
        <i class="fa-solid ${isSelected ? 'fa-check' : 'fa-book-bookmark'}" style="font-size: 0.65rem;"></i>
        <span>${u.label}</span>
      </button>
    `;
  }).join('');

  // Selected cross-phase units (from the other key stage)
  const crossPhaseChips = otherStageUnits
    .filter((o) => selectedIds.has(o.id))
    .map((o) => `
      <button type="button"
        class="btn-donow-unit-chip selected"
        data-unit-id="${o.id}"
        onclick="event.stopPropagation(); window.selectGcseDoNowTarget('${o.id}');"
        title="Click to remove ${o.title} from starter mix"
        style="background: #0284c7; color: #ffffff; border-color: #0284c7;">
        <i class="fa-solid fa-check" style="font-size: 0.65rem;"></i>
        <span>${o.label}</span>
        <i class="fa-solid fa-xmark" style="font-size: 0.65rem; margin-left: 3px; opacity: 0.85;"></i>
      </button>
    `)
    .join('');

  const hasCrossPhaseSelected = otherStageUnits.some((o) => selectedIds.has(o.id));

  const otherOptions = otherStageUnits.map((o) => {
    const isSelected = selectedIds.has(o.id);
    return `<option value="${o.id}">${isSelected ? '✓ ' : ''}${o.label}</option>`;
  }).join('');

  const stageAllTitle = isKs3 ? 'All KS3 (Synoptic Mix)' : 'All GCSE (Synoptic Mix)';
  const stageAllDesc = isKs3
    ? 'Questions synoptically sampled across all KS3 units'
    : 'Questions synoptically sampled across all GCSE units';
  const otherDropdownTitle = isKs3 ? 'Cross-Phase GCSE Units ▾' : 'Prior KS3 Units ▾';
  const otherDropdownHelp = isKs3
    ? 'Retrieve questions from cross-phase GCSE units'
    : 'Retrieve questions from prior Key Stage 3 units';

  let statusText = '';
  if (isAll) {
    statusText = 'All units active &bull; Click any unit to start a custom mix';
  } else {
    const count = selectedIds.size;
    statusText = `${count} unit${count === 1 ? '' : 's'} selected &bull; Click to toggle units on/off`;
  }

  return `
    <div class="donow-unit-chips-bar" style="margin: 0 0 10px 0; padding: 10px 14px; background: #f0fdf4; border: 1.2px solid #bbf7d0; border-radius: 8px;">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin-bottom: 8px;">
        <span style="font-size: 0.72rem; font-weight: 800; color: #166534; text-transform: uppercase; letter-spacing: 0.5px; display: inline-flex; align-items: center; gap: 6px;">
          <i class="fa-solid fa-graduation-cap" style="color: #16a34a; font-size: 0.82rem;"></i> Choose Starter Era / Unit:
        </span>
        <span style="font-size: 0.7rem; color: #15803d; font-weight: 600;">
          ${statusText}
        </span>
      </div>
      <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 6px;">
        <button type="button"
          class="btn-donow-unit-chip ${isAll ? 'selected' : ''}"
          data-unit-id="${stageAllKey}"
          onclick="event.stopPropagation(); window.selectGcseDoNowTarget('${stageAllKey}');"
          title="${stageAllDesc}">
          <i class="fa-solid ${isAll ? 'fa-check' : 'fa-sparkles'}" style="font-size: 0.65rem;"></i>
          <span>✨ ${stageAllTitle}</span>
        </button>
        ${stageChips}
        ${crossPhaseChips}
        <div style="display: inline-flex; align-items: center; margin-left: 2px;">
          <select class="donow-ks3-select"
            onchange="event.stopPropagation(); if (this.value) { window.selectGcseDoNowTarget(this.value); this.value = ''; }"
            title="${otherDropdownHelp}"
            style="padding: 4px 10px; font-size: 0.74rem; font-weight: 700; border-radius: 12px; border: 1.2px solid ${hasCrossPhaseSelected ? '#0284c7' : '#cbd5e1'}; background: ${hasCrossPhaseSelected ? '#eff6ff' : '#ffffff'}; color: ${hasCrossPhaseSelected ? '#0284c7' : '#475569'}; cursor: pointer; outline: none; transition: all 0.15s ease;">
            <option value="" style="background: #ffffff; color: #475569;">${otherDropdownTitle}</option>
            ${otherOptions}
          </select>
        </div>
      </div>
    </div>
  `;
}

/**
 * Resolves the active Do Now presentation mode ('solo' vs 'board').
 * - Respects manual user toggle persisted in sessionStorage ('hh_donow_view_mode').
 * - Automatically defaults to 'solo' when viewport < 933px and not in Staff Mode.
 * - Defaults to 'board' on desktop (>= 933px) or when Staff Mode is active.
 */
const SESSION_STORAGE_KEY_DONOW_VIEW = 'hh_donow_view_mode';
const LOCAL_STORAGE_KEY_REVISION_STREAK = 'hh_revision_streak_v1';

export function resolveDefaultDoNowViewMode() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY_DONOW_VIEW);
      if (saved === 'solo' || saved === 'board') {
        return saved;
      }
    }
  } catch (e) {}
  const isStaff =
    typeof document !== 'undefined' &&
    document.body &&
    document.body.classList.contains('staff-mode-active');
  if (typeof window !== 'undefined' && window.innerWidth < 933 && !isStaff) {
    return 'solo';
  }
  return 'board';
}

function getScopeShortLabel(mode) {
  if (mode === 'current') return 'This Lesson';
  if (mode === 'unit') return 'Unit Mix';
  if (mode === 'other' || mode === 'all') return 'All Units';
  return 'Previous';
}

function formatSoloElapsed(ms) {
  const totalSecs = Math.max(1, Math.round((ms || 0) / 1000));
  if (totalSecs < 60) return `${totalSecs}s`;
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function computeDoNowReceiptBadge(payloadStr) {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let h = 2166136261;
  const str = String(payloadStr || 'TheHistoryRevisionHub');
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let code = '';
  let val = h >>> 0;
  for (let j = 0; j < 4; j++) {
    code += alphabet[val % alphabet.length];
    val = Math.floor(val / alphabet.length) ^ ((h >>> ((j + 1) * 5)) & 0xff);
  }
  return code;
}

function recordAndReadLocalStreak() {
  const todayIso = new Date().toISOString().slice(0, 10);
  let streak = 1;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY_REVISION_STREAK);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.lastDate === todayIso) {
          streak = Math.max(1, parseInt(parsed.streak, 10) || 1);
        } else if (parsed && parsed.lastDate) {
          const prevMs = Date.parse(parsed.lastDate + 'T00:00:00Z');
          const curMs = Date.parse(todayIso + 'T00:00:00Z');
          const diffDays = Math.round((curMs - prevMs) / 86400000);
          if (diffDays === 1) {
            streak = (parseInt(parsed.streak, 10) || 1) + 1;
          } else {
            streak = 1;
          }
        }
      }
      localStorage.setItem(
        LOCAL_STORAGE_KEY_REVISION_STREAK,
        JSON.stringify({ streak, lastDate: todayIso }),
      );
    }
  } catch (e) {}
  return streak;
}

function getUnitLeitnerSecuredCount(unitId) {
  const cleanUnit = String(unitId || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_');
  const masteryMap = (state && state.mastery) || {};
  let secured = 0;
  let box5 = 0;
  for (const [k, entry] of Object.entries(masteryMap)) {
    if (!entry) continue;
    if (!cleanUnit || cleanUnit === 'general' || k.startsWith(`${cleanUnit}__`)) {
      if ((entry.leitnerBox || 1) >= 2) secured += 1;
      if ((entry.leitnerBox || 1) >= 5) box5 += 1;
    }
  }
  return { secured, box5 };
}

function createSoloQuizState({
  questions,
  mode = 'previous',
  unitId = '',
  unitTitle = '',
  lessonId = '',
  lessonTitle = '',
  subtitle = '',
  isMissedPracticeRound = false,
}) {
  const cleanList = Array.isArray(questions) ? [...questions] : [];
  return {
    unitId: unitId || 'general',
    unitTitle: unitTitle || 'HistoryStep',
    lessonId: lessonId || '',
    lessonTitle: lessonTitle || '',
    mode,
    subtitle: subtitle || 'Active Recall Quiz',
    baseQuestions: cleanList,
    queue: cleanList.map((item, idx) => ({ item, origIndex: idx, attempt: 1 })),
    cursor: 0,
    isRevealed: false,
    firstTryCorrect: 0,
    firstTryMissedIndices: [],
    masteredIndices: [],
    startedAt: Date.now(),
    finishedAt: null,
    checkCode: '',
    streakDays: 1,
    isMissedPracticeRound: Boolean(isMissedPracticeRound),
  };
}

export function renderSoloQuizStageHTML(soloState, options = {}) {
  if (!soloState || !Array.isArray(soloState.baseQuestions) || soloState.baseQuestions.length === 0) {
    return `
      <div class="hh-solo-empty">
        <i class="fa-solid fa-circle-info"></i>
        <span>No recall questions available for this scope. Tap <strong>Quiz Setup</strong> to select another topic.</span>
      </div>
    `;
  }

  const totalInitial = soloState.baseQuestions.length;
  const masteredCount = soloState.masteredIndices.length;
  const unitId = soloState.unitId || '';
  const isGcse = options.isGcse !== undefined ? Boolean(options.isGcse) : isGcseUnit(options.activeUnit, unitId);

  // End-of-Round Revision Receipt Summary Card
  if (soloState.cursor >= soloState.queue.length) {
    const finishTs = soloState.finishedAt || Date.now();
    const elapsedMs = Math.max(0, finishTs - (soloState.startedAt || finishTs));
    if (
      !soloState._xpAwarded &&
      typeof window !== 'undefined' &&
      soloState.firstTryCorrect >= 1 &&
      elapsedMs >= 4000
    ) {
      soloState._xpAwarded = true;
      window.hhAwardXp?.({
        amount: Math.min(25, Math.max(10, soloState.firstTryCorrect * 4)),
        source: 'solo_recall',
        unitId,
        lessonId: soloState.lessonId || '',
      });
    }
    const elapsedStr = formatSoloElapsed(elapsedMs);
    const pct = totalInitial > 0 ? Math.round((soloState.firstTryCorrect / totalInitial) * 100) : 100;
    const missedCount = soloState.firstTryMissedIndices.length;
    const completedDate = new Date(finishTs);
    const dateTimeStr = `${completedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${completedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
    const leitnerStats = getUnitLeitnerSecuredCount(unitId);
    const streakDays = soloState.streakDays || 1;
    const checkCode =
      soloState.checkCode ||
      computeDoNowReceiptBadge(
        `${unitId}|${soloState.lessonId}|${soloState.mode}|${soloState.firstTryCorrect}/${totalInitial}|${completedDate.toISOString().slice(0, 16)}`,
      );

    return `
      <div class="hh-revision-receipt" id="hh-revision-receipt-card">
        <div class="hh-receipt-header">
          <div class="hh-receipt-brand">
            <i class="fa-solid fa-shield-halved"></i>
            <span>HistoryStep &bull; Revision Receipt</span>
          </div>
          <span class="hh-receipt-check-badge" title="Deterministic verification badge">#${checkCode}</span>
        </div>

        <div class="hh-receipt-body">
          <div class="hh-receipt-score-hero">
            <div class="hh-receipt-score-main">${soloState.firstTryCorrect} / ${totalInitial} <span>First-Try</span></div>
            <span class="hh-receipt-score-pct">${pct}% Accuracy</span>
          </div>
          <div class="hh-receipt-topic-line">${soloState.subtitle || ''}</div>

          <div class="hh-receipt-stats-grid">
            <div class="hh-receipt-stat-tile">
              <span class="hh-receipt-stat-label"><i class="fa-solid fa-stopwatch"></i> Elapsed Time</span>
              <strong class="hh-receipt-stat-val">${elapsedStr}</strong>
            </div>
            <div class="hh-receipt-stat-tile">
              <span class="hh-receipt-stat-label"><i class="fa-solid fa-fire"></i> Leitner Progress</span>
              <strong class="hh-receipt-stat-val">${streakDays}d Streak &bull; ${leitnerStats.secured} Secured</strong>
            </div>
            <div class="hh-receipt-stat-tile">
              <span class="hh-receipt-stat-label"><i class="fa-solid fa-circle-check"></i> Completed</span>
              <strong class="hh-receipt-stat-val">${dateTimeStr}</strong>
            </div>
          </div>

          <div class="hh-receipt-actions">
            <button type="button"
              class="hh-receipt-share-btn"
              onclick="event.stopPropagation(); window.shareOrCopySoloReceipt(this);">
              <i class="fa-solid fa-share-nodes"></i>
              <span>Share / Copy Revision Receipt</span>
            </button>

            <div class="hh-receipt-secondary-row">
              <button type="button"
                class="hh-receipt-missed-btn"
                onclick="event.stopPropagation(); window.startSoloMissedPractice();"
                ${missedCount === 0 ? 'disabled' : ''}>
                <i class="fa-solid ${missedCount > 0 ? 'fa-rotate-left' : 'fa-check'}"></i>
                <span>${missedCount > 0 ? `Practice Missed Questions (${missedCount})` : 'Practice Missed Questions (0)'}</span>
              </button>

              <button type="button"
                class="hh-receipt-restart-btn"
                onclick="event.stopPropagation(); window.restartSoloDoNowRound(true);">
                <i class="fa-solid fa-arrows-rotate"></i>
                <span>New Shuffled Round</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  const currentEntry = soloState.queue[soloState.cursor];
  const item = currentEntry.item;
  const isReviewPass = currentEntry.attempt > 1;
  let qText = item.question || '';
  let aText = item.answer || '';
  let expText = item.explanation || '';

  if (unitId) {
    qText = qText.replace(/src=['"]assets\//g, `src="/units/${unitId}/assets/`);
    aText = aText.replace(/src=['"]assets\//g, `src="/units/${unitId}/assets/`);
    expText = expText.replace(/src=['"]assets\//g, `src="/units/${unitId}/assets/`);
  }

  const stepText = isReviewPass
    ? `Reviewing Missed (${soloState.queue.length - soloState.cursor} left)`
    : `Question ${currentEntry.origIndex + 1} of ${totalInitial}`;
  const progressPct = Math.min(
    100,
    Math.max(
      8,
      Math.round(
        ((isReviewPass ? masteredCount : currentEntry.origIndex + (soloState.isRevealed ? 0.5 : 0)) /
          totalInitial) *
          100,
      ),
    ),
  );

  let originBadgeHtml = '';
  if ((soloState.mode === 'other' || soloState.mode === 'all') && item.unitMeta) {
    originBadgeHtml = `<span class="hh-solo-origin-pill" style="background:${item.unitMeta.bg};border-color:${item.unitMeta.border};color:${item.unitMeta.text};">${item.unitMeta.label}</span>`;
  } else if (item.lessonNum !== undefined && item.lessonNum !== null && !item.isBaselineStarter) {
    const lessonLbl = item.lessonNum === 0 ? 'Prologue' : `Lesson ${item.lessonNum}`;
    originBadgeHtml = `<span class="hh-solo-origin-pill">${lessonLbl}${item.stageNum ? ` &bull; Stage ${item.stageNum}` : ''}</span>`;
  } else if (item.isBaselineStarter) {
    originBadgeHtml = `<span class="hh-solo-origin-pill">Prior Knowledge</span>`;
  }

  const targetUnitId = item.unitId || unitId;
  const lessonNum = item.lessonNum ?? 1;
  const jumpLessonArg = typeof item.lessonIndex === 'number' ? item.lessonIndex + 1 : Math.max(1, lessonNum);
  const stageNum = item.stageNum || 1;

  return `
    <div class="hh-solo-card">
      <div class="hh-solo-top-slot">
        <div class="hh-solo-progress-header">
          <div class="hh-solo-progress-left">
            <span class="hh-solo-q-counter ${isReviewPass ? 'is-review' : ''}">${stepText}</span>
            ${originBadgeHtml}
          </div>
          <div class="hh-solo-progress-right">
            <span class="hh-solo-secured-tag">${masteredCount}/${totalInitial} Secured</span>
            ${
              isReviewPass
                ? `<button type="button" class="hh-solo-finish-early-btn" onclick="event.stopPropagation(); window.finishSoloRoundEarly();" title="Finish round and view Revision Receipt">Finish &rarr;</button>`
                : ''
            }
          </div>
        </div>

        <div class="hh-solo-progress-track" role="progressbar" aria-valuenow="${progressPct}" aria-valuemin="0" aria-valuemax="100">
          <div class="hh-solo-progress-fill" style="width: ${progressPct}%;"></div>
        </div>
      </div>

      <div class="hh-solo-middle-slot">
        <div class="hh-solo-question-stem">${qText}</div>

        ${
          !soloState.isRevealed
            ? `
          <div class="hh-solo-recall-prompt">
            <i class="fa-solid fa-brain"></i>
            <span>Think of your answer first, then tap Reveal</span>
          </div>
        `
            : `
          <div class="hh-solo-answer-panel">
            <div class="hh-solo-answer-label">
              <i class="fa-solid fa-circle-check"></i>
              <span>Model Answer</span>
            </div>
            <div class="hh-solo-answer-text">${aText}</div>
            ${
              item.hasSubstantiveExplanation && expText
                ? `
              <div class="hh-solo-explanation-box">
                <i class="fa-solid fa-lightbulb"></i>
                <div>
                  <div class="hh-solo-explanation-prose">${expText}</div>
                  ${
                    !item.isBaselineStarter
                      ? `<button type="button" class="hh-solo-jump-link" onclick="event.stopPropagation(); window.jumpToLessonFromDoNow('${targetUnitId}', ${jumpLessonArg}, ${stageNum});"><i class="fa-solid fa-book-open"></i> Read Stage ${stageNum} &rarr;</button>`
                      : ''
                  }
                </div>
              </div>
            `
                : !item.isBaselineStarter
                  ? `<div class="hh-solo-jump-row"><button type="button" class="hh-solo-jump-link" onclick="event.stopPropagation(); window.jumpToLessonFromDoNow('${targetUnitId}', ${jumpLessonArg}, ${stageNum});"><i class="fa-solid fa-book-open"></i> Review Stage ${stageNum} &rarr;</button></div>`
                  : ''
            }
          </div>
        `
        }
      </div>

      <div class="hh-solo-bottom-slot">
        ${
          !soloState.isRevealed
            ? `
          <button type="button"
            class="hh-solo-reveal-btn"
            onclick="event.stopPropagation(); window.revealSoloDoNowCard();">
            <i class="fa-solid fa-eye"></i>
            <span>Reveal Answer</span>
          </button>
        `
            : `
          <div class="hh-solo-grade-actions">
            <button type="button"
              class="hh-solo-grade-btn review"
              onclick="event.stopPropagation(); window.gradeSoloDoNowCard(false);">
              <i class="fa-solid fa-rotate-right"></i>
              <span>Review again</span>
            </button>
            <button type="button"
              class="hh-solo-grade-btn gotit"
              onclick="event.stopPropagation(); window.gradeSoloDoNowCard(true);">
              <i class="fa-solid fa-check"></i>
              <span>Got it &#10003;</span>
            </button>
          </div>
        `
        }
      </div>
    </div>
  `;
}

/**
 * Renders the complete 2-Mode (Solo Quiz + Classroom Board) Do Now panel HTML for KS2, KS3, and GCSE.
 */
export function renderGcseDoNowPanelHTML({
  activeUnit,
  lesson,
  unitId = '',
  db = null,
  headerHtml = '',
  timerHtml = '',
  isKs3 = null,
  isKs2 = null,
}) {
  const currentUnitId = unitId || activeUnit?.id || (typeof window !== 'undefined' ? window.currentUnitId : '');
  const isKs2Effective = isKs2 !== null ? Boolean(isKs2) : isKs2Unit(activeUnit, currentUnitId);
  const isKs3Effective = isKs2Effective ? false : (isKs3 !== null ? Boolean(isKs3) : isKs3Unit(activeUnit, currentUnitId));
  const usesFiveDefault = isKs2Effective || isKs3Effective;
  const initialViewMode = resolveDefaultDoNowViewMode();
  // Always default to 'previous' (Prior Knowledge on Lesson 1 / Last Lesson on Lessons 2+) in BOTH Board & Solo modes
  // so Do Now never self-tests content pupils have not been taught yet.
  const activeMode = 'previous';
  const currentTarget = getSelectedRetrievalTarget(isKs3Effective);
  const activeCount = usesFiveDefault ? 5 : 10;

  const unitLessons = activeUnit?.lessons || [];
  const currentLessonIdx = unitLessons.findIndex(
    (l) => (l.id && l.id === lesson?.id) || l.title === lesson?.title,
  );
  const defaultPrevTarget = resolveDefaultPreviousTarget(activeUnit, lesson, currentLessonIdx);

  const safeBannerIdx = Math.max(0, currentLessonIdx);
  const tbLocForBanner = getLessonTextbookLocator(currentUnitId, safeBannerIdx, lesson);
  const todayDateGb = (() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
    } catch (_) {
      return new Date().toDateString();
    }
  })();
  const bannerLessonTitle = String(lesson?.title || '')
    .replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '')
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const rawBannerEnq = String(
    lesson?.enquiry || lesson?.enquiry_question || lesson?.enquiryQuestion || lesson?.inquiry_question || '',
  ).trim();
  const showBannerEnq =
    rawBannerEnq &&
    rawBannerEnq.toLowerCase() !== String(lesson?.title || '').replace(/^(?:Enquiry|Lesson)\s*\d+:\s*/i, '').trim().toLowerCase();
  const bannerEnqSafe = rawBannerEnq
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const bannerTbLabel = tbLocForBanner?.pageLabel
    ? String(tbLocForBanner.pageLabel)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
    : '';

  // Compute initial questions for active mode
  let result;
  if (activeMode === 'current') {
    result = getCurrentLessonQuestions(activeUnit, lesson, null, activeCount);
  } else if (activeMode === 'unit') {
    result = getUnitInterleavedQuestions(activeUnit, lesson, null, activeCount);
  } else if ((activeMode === 'other' || activeMode === 'all') && !isKs2Effective) {
    result = getSynopticGcseQuestions(activeUnit, lesson, db || (typeof window !== 'undefined' ? window.db : {}), currentTarget, null, activeCount);
  } else {
    result = getPreviousLessonQuestions(activeUnit, lesson, null, activeCount, defaultPrevTarget);
  }

  const prevSelectOptionsHtml = [
    `<option value="baseline" ${defaultPrevTarget === 'baseline' ? 'selected' : ''}>From: Prior Knowledge</option>`,
    ...unitLessons.map((ul, idx) => {
      const shortTopic = cleanLessonTopicTitle(ul.title, idx + 1);
      const clipped = shortTopic.length > 26 ? shortTopic.slice(0, 25) + '…' : shortTopic;
      if (idx === currentLessonIdx) {
        return `<option value="${idx}" disabled>L${idx + 1}: ${clipped} (Today)</option>`;
      }
      const isSel = defaultPrevTarget === idx;
      return `<option value="${idx}" ${isSel ? 'selected' : ''}>From L${idx + 1}: ${clipped}</option>`;
    }),
  ].join('');

  const rowsHtml = renderDoNowRowsHTML(result.questions, activeMode, currentUnitId, {
    activeUnit,
    isKs2: isKs2Effective,
    isGcse: !isKs2Effective && !isKs3Effective,
  });
  const chipsHtml = isKs2Effective ? '' : renderGcseUnitChipsHTML(currentTarget, isKs3Effective);

  const initialSoloState = createSoloQuizState({
    questions: result.questions,
    mode: activeMode,
    unitId: currentUnitId,
    unitTitle: activeUnit?.title || 'HistoryStep',
    lessonId: lesson?.id || '',
    lessonTitle: lesson?.title || '',
    subtitle: result.subtitle,
  });
  const soloHtml = renderSoloQuizStageHTML(initialSoloState, {
    activeUnit,
    isKs2: isKs2Effective,
    isGcse: !isKs2Effective && !isKs3Effective,
  });

  if (typeof window !== 'undefined') {
    window.currentDoNowQuestions = result.questions;
    window.currentDoNowSubtitle = result.subtitle;
    window.currentDoNowUnitMeta = { unitId: currentUnitId, lessonId: lesson?.id || '', lessonNum: lesson?.number || '' };
    window._hhSoloQuizState = initialSoloState;
  }

  const setupSummaryText = `${getScopeShortLabel(activeMode)} &bull; ${result.questions.length || activeCount} Qs`;

  return `
    <div class="donow-panel-content gcse-3mode-donow hh-donow-view-${initialViewMode}" data-donow-view="${initialViewMode}" data-unit-id="${currentUnitId}" data-lesson-id="${lesson.id || ''}" data-is-ks3="${isKs3Effective ? 'true' : 'false'}" data-is-ks2="${isKs2Effective ? 'true' : 'false'}">
      <!-- 2-Mode Switcher Row: Solo Quiz vs Classroom Board + Collapsible Solo Quiz Setup Pill -->
      <div class="hh-donow-top-switcher-row no-print">
        <div class="hh-donow-view-toggle" role="tablist" aria-label="Do Now starter mode">
          <button type="button"
            class="hh-donow-view-pill ${initialViewMode === 'solo' ? 'active' : ''}"
            data-donow-view-btn="solo"
            role="tab"
            aria-selected="${initialViewMode === 'solo' ? 'true' : 'false'}"
            onclick="event.stopPropagation(); window.setDoNowViewMode('solo');"
            title="Thumb-friendly 1-card active recall with Leitner memory and Revision Receipt">
            <i class="fa-solid fa-bolt"></i>
            <span>Solo Quiz</span>
          </button>
          <button type="button"
            class="hh-donow-view-pill ${initialViewMode === 'board' ? 'active' : ''}"
            data-donow-view-btn="board"
            role="tab"
            aria-selected="${initialViewMode === 'board' ? 'true' : 'false'}"
            onclick="event.stopPropagation(); window.setDoNowViewMode('board');"
            title="Full numbered list, countdown timer, and classroom whiteboard controls">
            <i class="fa-solid fa-chalkboard-user"></i>
            <span>Classroom Board</span>
          </button>
        </div>

        <div style="display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          <button type="button"
            class="hh-donow-blitz-launch-btn"
            onclick="event.stopPropagation(); window.startDoNowSpeedRun(false, 'blitz');"
            title="Play Gizmo-style active recall with Hearts, Combos, Museum Objects &amp; Term Prize Rankings">
            <i class="fa-solid fa-fire-flame-curved" style="color: #ea580c;"></i>
            <span>Rapid Blitz</span>
          </button>

          ${
            !isMuseumExcludedUnit(currentUnitId) && getUnitRelicCollection(currentUnitId)
              ? (() => {
                  const mProg = getUnitCabinetProgress(currentUnitId);
                  return `<button type="button"
                    class="hh-donow-blitz-launch-btn"
                    style="border-color: #d97706; background: #fffbeb; color: #78350f; box-shadow: none;"
                    onclick="event.stopPropagation(); window.hhOpenMuseumCabinet && window.hhOpenMuseumCabinet({ unitId: '${currentUnitId}' });"
                    title="View your ${mProg.collection.title} Museum Exhibition Archive">
                    <span>🏛️ Museum (<span class="hh-donow-museum-pill-count" data-museum-unit="${currentUnitId}">${mProg.unlockedCount}/${mProg.total}</span>)</span>
                  </button>`;
                })()
              : ''
          }

          <button type="button"
            class="hh-solo-setup-pill"
            id="hh-solo-setup-btn"
            aria-expanded="false"
            onclick="event.stopPropagation(); window.toggleSoloQuizSetup();"
            style="${initialViewMode === 'solo' ? 'display: inline-flex;' : 'display: none;'}"
            title="Configure quiz scope, topic &amp; number of questions">
            <i class="fa-solid fa-gear"></i>
            <span>Quiz Setup</span>
            <span class="hh-solo-setup-summary" id="hh-solo-setup-summary">${setupSummaryText}</span>
          </button>
        </div>
      </div>

      <!-- Fullscreen Whiteboard Presentation Top Bar (Active only in Whiteboard mode) -->
      <div class="donow-presentation-top-bar">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <span class="donow-pres-badge"><i class="fa-solid fa-chalkboard-user"></i> Whiteboard Mode</span>
          <span style="font-size: 0.78rem; color: #cbd5e1; font-weight: 600;" id="donow-pres-subtitle-mirror">${result.subtitle}</span>
        </div>
        <div class="donow-pres-center">
          <span class="donow-pres-hint"><kbd>Space</kbd> or <kbd>&rarr;</kbd> Clicker: Reveal Next &bull; <kbd>R</kbd>: Reveal All &bull; <kbd>Esc</kbd>: Exit</span>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <button type="button" class="btn-donow-speedrun" onclick="event.stopPropagation(); window.startDoNowSpeedRun();" title="Start Rapid-Fire Showdown (Whiteboard Drill)" style="padding: 5px 12px; font-size: 0.78rem; font-weight: 800; border-radius: 999px; border: 1px solid #eab308; background: linear-gradient(135deg, #fef08a 0%, #fde047 100%); color: #713f12; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 3px rgba(234, 179, 8, 0.4);">
            <i class="fa-solid fa-bolt" style="color: #ca8a04;"></i> Rapid Fire
          </button>
          <button type="button" class="btn-donow-pres-titlebar" id="btn-donow-titlebar-toggle" onclick="event.stopPropagation(); window.toggleDoNowLessonBanner && window.toggleDoNowLessonBanner();" aria-pressed="true" title="Show or hide the Date, Lesson Title &amp; Textbook Page strip">
            <i class="fa-solid fa-heading"></i> Title Bar
          </button>
          <button type="button" class="btn-donow-pres-reveal-all" onclick="event.stopPropagation(); window.toggleDoNowAllAnswers();" title="Toggle reveal/hide all answers (Key 'R')">
            <i class="fa-solid fa-eye"></i> Reveal All
          </button>
          <button type="button" class="btn-donow-pres-exit" onclick="event.stopPropagation(); window.toggleDoNowPresentationMode(false);" title="Exit Whiteboard Mode (Esc)">
            <i class="fa-solid fa-compress"></i> Exit (Esc)
          </button>
        </div>
      </div>

      <!-- Classroom Lesson-Start Banner (Visible in Whiteboard Mode: Date, Title, Big Enquiry & Textbook Page) -->
      <div class="donow-lesson-start-banner" id="donow-lesson-start-banner" role="region" aria-label="Lesson title and date for books">
        <div class="donow-lsb-main">
          <div class="donow-lsb-meta-row">
            <span class="donow-lsb-date"><i class="fa-regular fa-calendar" aria-hidden="true"></i> ${todayDateGb}</span>
            ${
              bannerTbLabel
                ? tbLocForBanner
                  ? `<button type="button" class="donow-lsb-tb" onclick="event.stopPropagation(); window.openDigitalTextbookOverlay && window.openDigitalTextbookOverlay({ unitId: '${String(tbLocForBanner.unitId || '').replace(/[^a-zA-Z0-9_-]/g, '')}', ktId: '${String(tbLocForBanner.ktId || '').replace(/[^a-zA-Z0-9_-]/g, '')}', spreadIndex: ${Number(tbLocForBanner.spreadIndex) || 0}, page: ${Number(tbLocForBanner.page) || 1}, backLabel: 'Back to Do Now' });" title="Click to preview textbook (${bannerTbLabel}) on screen"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Open Textbook: ${bannerTbLabel}</button>`
                  : `<span class="donow-lsb-tb"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Open Textbook: ${bannerTbLabel}</span>`
                : ''
            }
          </div>
          ${bannerLessonTitle ? `<div class="donow-lsb-title">${bannerLessonTitle}</div>` : ''}
          ${showBannerEnq ? `<div class="donow-lsb-enquiry">&ldquo;${bannerEnqSafe}&rdquo;</div>` : ''}
        </div>
      </div>

      ${(() => {
        const subtitlePillHtml = `<div id="donow-mode-subtitle" style="font-size: 0.71rem; font-weight: 700; color: #0369a1; background: #e0f2fe; border: 1px solid #bae6fd; padding: 2px 9px; border-radius: 999px; display: inline-flex; align-items: center; gap: 5px; max-width: 340px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${result.subtitle}"><i class="fa-solid fa-bullseye" style="color: #0284c7; font-size: 0.66rem; flex-shrink: 0;"></i><span id="donow-mode-subtitle-text" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${result.subtitle}</span></div>`;
        return headerHtml && headerHtml.includes('<!--DONOW_SUBTITLE_SLOT-->')
          ? headerHtml.replace('<!--DONOW_SUBTITLE_SLOT-->', subtitlePillHtml)
          : `${headerHtml || ''}`;
      })()}

      <!-- Scope Control Deck (Always visible in Classroom Board; collapsible via Quiz Setup in Solo Quiz) -->
      <div class="donow-mode-deck" id="donow-mode-deck">
        <div class="donow-deck-scope-cluster">
          <span class="donow-scope-label">
            <i class="fa-solid fa-sliders" style="color: #0284c7;"></i> Scope:
          </span>
          <div class="donow-mode-btn-group">
            <button type="button"
              class="btn-donow-mode ${activeMode === 'previous' ? 'active' : ''}"
              data-donow-mode="previous"
              onclick="event.stopPropagation(); window.setGcseDoNowMode('previous');"
              title="Questions strictly from the immediate previous lesson">
              <i class="fa-solid fa-arrow-rotate-left"></i> Previous
            </button>
            <button type="button"
              class="btn-donow-mode ${activeMode === 'current' ? 'active' : ''}"
              data-donow-mode="current"
              onclick="event.stopPropagation(); window.setGcseDoNowMode('current');"
              title="Questions directly on this current lesson">
              <i class="fa-solid fa-book-open"></i> This Lesson
            </button>
            <button type="button"
              class="btn-donow-mode ${activeMode === 'unit' ? 'active' : ''}"
              data-donow-mode="unit"
              onclick="event.stopPropagation(); window.setGcseDoNowMode('unit');"
              title="Questions interleaved across this unit up to now">
              <i class="fa-solid fa-layer-group"></i> Unit
            </button>
            ${!isKs2Effective ? `
            <button type="button"
              class="btn-donow-mode ${activeMode === 'other' || activeMode === 'all' ? 'active' : ''}"
              data-donow-mode="other"
              onclick="event.stopPropagation(); window.setGcseDoNowMode('other');"
              title="Questions from another unit or synoptic mix">
              <i class="fa-solid fa-earth-americas"></i> All
            </button>
            ` : ''}
          </div>

          <!-- Discreet 'From: Lesson X' Picker (Active in 'Previous' mode for out-of-order teaching) -->
          ${unitLessons.length > 1 ? `
          <span id="donow-prev-picker-wrap" style="display: ${activeMode === 'previous' ? 'inline-flex' : 'none'}; align-items: center;">
            <select id="donow-prev-lesson-select"
              onchange="event.stopPropagation(); window.setDoNowPreviousLessonOverride(this.value);"
              onclick="event.stopPropagation();"
              title="Choose which lesson to retrieve from when teaching topics out of order">
              ${prevSelectOptionsHtml}
            </select>
          </span>
          ` : ''}

          <!-- Question Count Pill Toggle: 5 Qs | 10 Qs | 15 Qs | 20 Qs -->
          <div class="donow-count-btn-group">
            <button type="button"
              class="btn-donow-count ${activeCount === 5 ? 'active' : ''}"
              data-donow-count="5"
              onclick="event.stopPropagation(); window.setDoNowQuestionCount(5);"
              title="Set to 5 recall questions (standard 5-minute starter)">
              5 Qs
            </button>
            <button type="button"
              class="btn-donow-count ${activeCount === 10 ? 'active' : ''}"
              data-donow-count="10"
              onclick="event.stopPropagation(); window.setDoNowQuestionCount(10);"
              title="Set to 10 recall questions (standard retrieval drill)">
              10 Qs
            </button>
            <button type="button"
              class="btn-donow-count ${activeCount === 15 ? 'active' : ''}"
              data-donow-count="15"
              onclick="event.stopPropagation(); window.setDoNowQuestionCount(15);"
              title="Set to 15 recall questions (extended retrieval drill)">
              15 Qs
            </button>
            <button type="button"
              class="btn-donow-count ${activeCount === 20 ? 'active' : ''}"
              data-donow-count="20"
              onclick="event.stopPropagation(); window.setDoNowQuestionCount(20);"
              title="Set to 20 recall questions (full topic mastery challenge)">
              20 Qs
            </button>
          </div>
        </div>

        <div class="donow-deck-actions-cluster">
          <button type="button"
            class="btn-donow-shuffle"
            onclick="event.stopPropagation(); window.refreshCurrentGcseDoNow(true);"
            title="Roll a fresh randomized set of questions for this scope">
            <i class="fa-solid fa-arrows-rotate" style="color: #0284c7;"></i> Shuffle
          </button>

          <button type="button"
            class="btn-donow-presentation"
            id="btn-donow-presentation-toggle"
            onclick="event.stopPropagation(); window.toggleDoNowPresentationMode();"
            title="Full-Screen Whiteboard Presentation Mode (Press 'P' or 'F')">
            <i class="fa-solid fa-expand" style="color: #0284c7;"></i> Whiteboard
          </button>

          <button type="button"
            class="btn-donow-speedrun"
            onclick="event.stopPropagation(); window.startDoNowSpeedRun();"
            title="Start 90-Second Rapid-Fire Showdown (Whiteboard Drill)">
            <i class="fa-solid fa-bolt" style="color: #ca8a04;"></i> Rapid Fire
          </button>
        </div>

        ${timerHtml ? `<div class="donow-mode-timer-slot">${timerHtml}</div>` : ''}
        ${!(headerHtml && headerHtml.includes('<!--DONOW_SUBTITLE_SLOT-->')) ? `<div id="donow-mode-subtitle" style="font-size: 0.71rem; font-weight: 700; color: #0369a1; background: #e0f2fe; border: 1px solid #bae6fd; padding: 2px 9px; border-radius: 999px; display: inline-flex; align-items: center; gap: 5px; margin-left: auto; max-width: 340px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${result.subtitle}"><i class="fa-solid fa-bullseye" style="color: #0284c7; font-size: 0.66rem; flex-shrink: 0;"></i><span id="donow-mode-subtitle-text" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${result.subtitle}</span></div>` : ''}
      </div>

      <!-- Unit Chips Bar (Visible when 'Other Units' is active on KS3/GCSE) -->
      ${!isKs2Effective ? `
      <div id="donow-gcse-unit-chips-wrapper" style="display: ${activeMode === 'other' || activeMode === 'all' ? 'block' : 'none'};">
        ${chipsHtml}
      </div>
      ` : ''}

      <!-- Mode A: Solo Quiz Active Recall Stage (Visible in 'solo' mode) -->
      <div class="hh-solo-quiz-container" id="hh-solo-quiz-container" style="display: ${initialViewMode === 'solo' ? 'block' : 'none'};">
        ${soloHtml}
      </div>

      <!-- Mode B: Classroom Board Numbered List Container (Visible in 'board' mode) -->
      <div class="donow-rows-container" id="donow-rows-container" style="display: ${initialViewMode === 'board' ? 'flex' : 'none'}; flex-direction: column; gap: 0; margin-top: 6px; background: #ffffff; border: 1.2px solid #e2e8f0; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);">
        ${rowsHtml}
      </div>
    </div>
  `;
}

/**
 * Initializes global window event handlers for dynamic mode switching, Solo Quiz Leitner active recall,
 * Revision Receipt sharing, unit toggling, question count switching, shuffling, explanation drawers, and narrative navigation.
 */
export function initGcseDoNowEngine(currentLesson, activeUnit, db, isKs3 = null, isKs2 = null) {
  if (typeof window === 'undefined') return;

  // Reset session overrides to guarantee fresh canonical lesson default state on load
  window.currentDoNowMode = 'previous';
  window.currentDoNowCountOverride = null;
  window.currentDoNowPrevOverride = null;

  window.currentGcseLesson = currentLesson;
  window.currentGcseActiveUnit = activeUnit;
  window.currentGcseDb = db || window.db || {};
  const isKs2Effective = isKs2 !== null ? Boolean(isKs2) : isKs2Unit(activeUnit);
  const isKs3Effective = isKs2Effective ? false : (isKs3 !== null ? Boolean(isKs3) : isKs3Unit(activeUnit));
  window.isCurrentUnitKs2 = isKs2Effective;
  window.isCurrentUnitKs3 = isKs3Effective;

  const refreshSoloQuizDOM = () => {
    if (typeof document === 'undefined') return;
    const soloContainer = document.getElementById('hh-solo-quiz-container');
    if (!soloContainer || !window._hhSoloQuizState) return;
    const curUnit = window.currentGcseActiveUnit;
    const curUid = curUnit?.id || window.currentUnitId || '';
    const isCurKs2 = !!window.isCurrentUnitKs2 || isKs2Unit(curUnit, curUid);
    const isCurKs3 = !isCurKs2 && (!!window.isCurrentUnitKs3 || isKs3Unit(curUnit, curUid));
    soloContainer.innerHTML = renderSoloQuizStageHTML(window._hhSoloQuizState, {
      activeUnit: curUnit,
      isKs2: isCurKs2,
      isGcse: !isCurKs2 && !isCurKs3,
    });
  };

  window.setDoNowViewMode = function (viewMode, persistManual = true) {
    const cleanView = viewMode === 'solo' ? 'solo' : 'board';
    if (persistManual) {
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem(SESSION_STORAGE_KEY_DONOW_VIEW, cleanView);
        }
      } catch (e) {}
    }
    if (typeof document === 'undefined') return;
    const panel = document.querySelector('.donow-panel-content.gcse-3mode-donow');
    if (!panel) return;

    panel.setAttribute('data-donow-view', cleanView);
    panel.classList.toggle('hh-donow-view-solo', cleanView === 'solo');
    panel.classList.toggle('hh-donow-view-board', cleanView === 'board');
    if (cleanView === 'board') {
      panel.classList.remove('solo-setup-open');
    }

    panel.querySelectorAll('.hh-donow-view-pill').forEach((pill) => {
      const isAct = pill.dataset.donowViewBtn === cleanView;
      pill.classList.toggle('active', isAct);
      pill.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    const setupBtn = document.getElementById('hh-solo-setup-btn');
    if (setupBtn) {
      setupBtn.style.display = cleanView === 'solo' ? 'inline-flex' : 'none';
      setupBtn.setAttribute('aria-expanded', panel.classList.contains('solo-setup-open') ? 'true' : 'false');
    }

    const soloContainer = document.getElementById('hh-solo-quiz-container');
    const rowsContainer = document.getElementById('donow-rows-container');
    if (soloContainer) soloContainer.style.display = cleanView === 'solo' ? 'block' : 'none';
    if (rowsContainer) rowsContainer.style.display = cleanView === 'board' ? 'flex' : 'none';

    // When switching between Solo Quiz and Classroom Board without an explicit scope override,
    // keep spaced retrieval ('previous') as the safe default across both modes (zero self-testing).
    if (persistManual && typeof window.switchGcseDoNowMode === 'function') {
      const curScope = window.currentDoNowMode || (panel.getAttribute('data-active-mode') || '');
      if (!curScope) {
        window.switchGcseDoNowMode('previous');
        window.currentDoNowMode = null;
      }
    }
  };

  window.toggleSoloQuizSetup = function (forceState = null) {
    if (typeof document === 'undefined') return;
    const panel = document.querySelector('.donow-panel-content.gcse-3mode-donow');
    if (!panel) return;
    const nextOpen = typeof forceState === 'boolean' ? forceState : !panel.classList.contains('solo-setup-open');
    panel.classList.toggle('solo-setup-open', nextOpen);
    const setupBtn = document.getElementById('hh-solo-setup-btn');
    if (setupBtn) {
      setupBtn.classList.toggle('is-open', nextOpen);
      setupBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    }
  };

  window.revealSoloDoNowCard = function () {
    const solo = window._hhSoloQuizState;
    if (!solo || solo.cursor >= solo.queue.length || solo.isRevealed) return;
    if (solo.cursor === 0 && solo.queue[0]?.attempt === 1 && !solo._firstInteractionLogged) {
      solo._firstInteractionLogged = true;
    }
    solo.isRevealed = true;
    refreshSoloQuizDOM();
  };

  window.gradeSoloDoNowCard = function (isCorrect) {
    const solo = window._hhSoloQuizState;
    if (!solo || solo.cursor >= solo.queue.length) return;
    const entry = solo.queue[solo.cursor];
    const item = entry.item || {};
    const qUnitId = item.unitId || solo.unitId || window.currentUnitId || 'general';
    const qPlain = String(item.question || item.q || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (qPlain) {
      try {
        updateLeitnerBox(generateQuestionId(qUnitId, 'donow', qPlain), Boolean(isCorrect));
      } catch (e) {}
    }

    if (entry.attempt === 1) {
      if (isCorrect) {
        solo.firstTryCorrect += 1;
      } else if (!solo.firstTryMissedIndices.includes(entry.origIndex)) {
        solo.firstTryMissedIndices.push(entry.origIndex);
      }
    }

    if (isCorrect) {
      if (!solo.masteredIndices.includes(entry.origIndex)) {
        solo.masteredIndices.push(entry.origIndex);
      }
    } else {
      solo.queue.push({
        item: entry.item,
        origIndex: entry.origIndex,
        attempt: entry.attempt + 1,
      });
    }

    solo.cursor += 1;
    solo.isRevealed = false;

    if (solo.cursor >= solo.queue.length) {
      solo.finishedAt = Date.now();
      solo.streakDays = recordAndReadLocalStreak();
      const totalQ = solo.baseQuestions.length;
      const isoMin = new Date(solo.finishedAt).toISOString().slice(0, 16);
      solo.checkCode = computeDoNowReceiptBadge(
        `${solo.unitId}|${solo.lessonId}|${solo.mode}|${solo.firstTryCorrect}/${totalQ}|${isoMin}`,
      );
    }

    refreshSoloQuizDOM();
  };

  window.finishSoloRoundEarly = function () {
    const solo = window._hhSoloQuizState;
    if (!solo) return;
    solo.cursor = solo.queue.length;
    solo.isRevealed = false;
    solo.finishedAt = Date.now();
    solo.streakDays = recordAndReadLocalStreak();
    const totalQ = solo.baseQuestions.length;
    const isoMin = new Date(solo.finishedAt).toISOString().slice(0, 16);
    solo.checkCode = computeDoNowReceiptBadge(
      `${solo.unitId}|${solo.lessonId}|${solo.mode}|${solo.firstTryCorrect}/${totalQ}|${isoMin}`,
    );
    refreshSoloQuizDOM();
  };

  window.startSoloMissedPractice = function () {
    const solo = window._hhSoloQuizState;
    if (!solo || !Array.isArray(solo.firstTryMissedIndices) || solo.firstTryMissedIndices.length === 0) {
      return;
    }
    const missedQuestions = solo.firstTryMissedIndices
      .map((idx) => solo.baseQuestions[idx])
      .filter(Boolean);
    if (missedQuestions.length === 0) return;

    window._hhSoloQuizState = createSoloQuizState({
      questions: missedQuestions,
      mode: solo.mode,
      unitId: solo.unitId,
      unitTitle: solo.unitTitle,
      lessonId: solo.lessonId,
      lessonTitle: solo.lessonTitle,
      subtitle: `Missed Questions Drill • ${missedQuestions.length} Item${missedQuestions.length === 1 ? '' : 's'}`,
      isMissedPracticeRound: true,
    });
    refreshSoloQuizDOM();
  };

  window.restartSoloDoNowRound = function (forceShuffle = false) {
    if (typeof window.refreshCurrentGcseDoNow === 'function') {
      window.refreshCurrentGcseDoNow(Boolean(forceShuffle));
    }
  };

  window.shareOrCopySoloReceipt = async function (btnEl) {
    const solo = window._hhSoloQuizState;
    if (!solo) return;
    const finishTs = solo.finishedAt || Date.now();
    const totalQ = solo.baseQuestions.length;
    const pct = totalQ > 0 ? Math.round((solo.firstTryCorrect / totalQ) * 100) : 100;
    const elapsedStr = formatSoloElapsed(finishTs - (solo.startedAt || finishTs));
    const completedDate = new Date(finishTs);
    const dateTimeStr = `${completedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${completedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
    const leitnerStats = getUnitLeitnerSecuredCount(solo.unitId);
    const streakDays = solo.streakDays || 1;
    const checkCode =
      solo.checkCode ||
      computeDoNowReceiptBadge(
        `${solo.unitId}|${solo.lessonId}|${solo.mode}|${solo.firstTryCorrect}/${totalQ}|${completedDate.toISOString().slice(0, 16)}`,
      );
    const cleanSub = String(solo.subtitle || 'Active Recall Starter')
      .replace(/&bull;/g, '•')
      .replace(/<[^>]*>/g, '')
      .trim();
    const cleanCourse = String(solo.unitTitle || 'HistoryStep')
      .replace(/<[^>]*>/g, '')
      .trim();

    const receiptText = [
      'HISTORYSTEP — REVISION RECEIPT',
      `Course: ${cleanCourse}`,
      `Starter: ${cleanSub}`,
      `Score: ${solo.firstTryCorrect} / ${totalQ} First-Try (${pct}%)`,
      `Time: ${elapsedStr} | Leitner: ${leitnerStats.secured} Secured (${streakDays}d Streak)`,
      `Completed: ${dateTimeStr}`,
      `Check Badge: #${checkCode}`,
    ].join('\n');

    let copied = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(receiptText);
        copied = true;
      }
    } catch (e) {}

    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = receiptText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        copied = true;
      } catch (e) {}
    }

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof window !== 'undefined' &&
      window.innerWidth < 933
    ) {
      try {
        await navigator.share({
          title: 'HistoryStep — Revision Receipt',
          text: receiptText,
        });
      } catch (e) {}
    }

    if (btnEl) {
      const origHtml = btnEl.innerHTML;
      btnEl.innerHTML = '<i class="fa-solid fa-check"></i> <span>Receipt Copied!</span>';
      btnEl.classList.add('is-copied');
      setTimeout(() => {
        btnEl.innerHTML = origHtml;
        btnEl.classList.remove('is-copied');
      }, 2400);
    }
  };

  window.setDoNowPreviousLessonOverride = function (val) {
    if (val === 'baseline') {
      window.currentDoNowPrevOverride = 'baseline';
    } else {
      const parsed = parseInt(val, 10);
      window.currentDoNowPrevOverride = !isNaN(parsed) && parsed >= 0 ? parsed : null;
    }
    window.refreshCurrentGcseDoNow(false);
  };

  window.setDoNowQuestionCount = function (count) {
    saveQuestionCount(count);
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.btn-donow-count').forEach((btn) => {
        const isCur = parseInt(btn.dataset.donowCount, 10) === count;
        btn.classList.toggle('active', isCur);
      });
    }
    window.refreshCurrentGcseDoNow(false);
  };

  window.setGcseDoNowMode = function (mode) {
    const isCurKs2 = !!window.isCurrentUnitKs2;
    const isCurKs3 = !!window.isCurrentUnitKs3;
    let cleanMode = mode === 'all' ? 'other' : mode;
    if (isCurKs2 && cleanMode === 'other') {
      cleanMode = 'unit';
    }
    saveDoNowMode(cleanMode);

    if (typeof document !== 'undefined') {
      // 1. Update button active states
      document.querySelectorAll('.btn-donow-mode').forEach((btn) => {
        const isCur = btn.dataset.donowMode === cleanMode || (cleanMode === 'other' && btn.dataset.donowMode === 'all');
        btn.classList.toggle('active', isCur);
      });

      // 2. Toggle unit chips visibility and refresh chips HTML
      const chipsWrapper = document.getElementById('donow-gcse-unit-chips-wrapper');
      if (chipsWrapper && !isCurKs2) {
        chipsWrapper.style.display = cleanMode === 'other' ? 'block' : 'none';
        if (cleanMode === 'other') {
          const curTarget = getSelectedRetrievalTarget(isCurKs3);
          chipsWrapper.innerHTML = renderGcseUnitChipsHTML(curTarget, isCurKs3);
        }
      }

      // 2b. Toggle 'From: Lesson X' picker visibility
      const prevPickerWrap = document.getElementById('donow-prev-picker-wrap');
      if (prevPickerWrap) {
        prevPickerWrap.style.display = cleanMode === 'previous' ? 'inline-flex' : 'none';
      }

      // 3. Sync count button active states (in case smart default adjusted)
      const curCount = getSavedQuestionCount(isCurKs2 || isCurKs3, cleanMode, isCurKs2);
      document.querySelectorAll('.btn-donow-count').forEach((btn) => {
        const isCur = parseInt(btn.dataset.donowCount, 10) === curCount;
        btn.classList.toggle('active', isCur);
      });
    }

    // 4. Re-generate questions in canonical deterministic order
    window.refreshCurrentGcseDoNow(false);
  };

  window.selectGcseDoNowTarget = function (targetId) {
    const isCurKs3 = !!window.isCurrentUnitKs3;
    const isOcr = !isCurKs3 && isOcrUnitId();
    const allStageUnits = isCurKs3 ? KS3_RETRIEVAL_UNITS : isOcr ? OCR_RETRIEVAL_UNITS : GCSE_RETRIEVAL_UNITS;
    const allUnitIds = allStageUnits.map((u) => u.id);
    const stageAllKey = isCurKs3 ? 'all_ks3' : 'all_gcse';

    const currentTarget = getSelectedRetrievalTarget(isCurKs3);

    let nextTarget;

    if (targetId === 'all_gcse' || targetId === 'all_ks3') {
      nextTarget = stageAllKey;
    } else {
      const wasAll = !currentTarget ||
        currentTarget === stageAllKey ||
        (Array.isArray(currentTarget) && allUnitIds.every((id) => currentTarget.includes(id)));

      if (wasAll) {
        // From "All", clicking a specific unit isolates that unit so teacher can build a custom mix
        nextTarget = [targetId];
      } else {
        // Teacher has an active custom subset
        let currentList = [];
        if (Array.isArray(currentTarget)) {
          currentList = [...currentTarget];
        } else if (typeof currentTarget === 'string' && currentTarget) {
          currentList = [currentTarget];
        }

        if (currentList.includes(targetId)) {
          // Deselect targetId
          const remaining = currentList.filter((id) => id !== targetId);
          if (remaining.length === 0) {
            // Revert to all if none remaining
            nextTarget = stageAllKey;
          } else {
            nextTarget = remaining;
          }
        } else {
          // Add targetId
          const updated = [...currentList, targetId];
          // If all stage units are now included, convert to stageAllKey
          if (allUnitIds.every((id) => updated.includes(id))) {
            nextTarget = stageAllKey;
          } else {
            nextTarget = updated;
          }
        }
      }
    }

    saveSelectedRetrievalTarget(nextTarget, isCurKs3);

    // Update chips HTML
    if (typeof document !== 'undefined') {
      const chipsWrapper = document.getElementById('donow-gcse-unit-chips-wrapper');
      if (chipsWrapper) {
        chipsWrapper.innerHTML = renderGcseUnitChipsHTML(nextTarget, isCurKs3);
      }
    }

    // Re-generate questions in canonical deterministic order
    window.refreshCurrentGcseDoNow(false);
  };

  window.toggleGcseDoNowUnit = function (toggledUnitId) {
    window.selectGcseDoNowTarget(toggledUnitId);
  };

  window.toggleDoNowExplanation = function (expId, badgeId, caretId) {
    const expEl = document.getElementById(expId);
    const caretEl = document.getElementById(caretId);
    const badgeEl = document.getElementById(badgeId);
    if (!expEl) return;

    const isHidden = expEl.style.display === 'none' || !expEl.style.display;
    if (isHidden) {
      expEl.style.display = 'block';
      if (caretEl) caretEl.style.transform = 'rotate(180deg)';
      if (badgeEl) badgeEl.classList.add('expanded');
    } else {
      expEl.style.display = 'none';
      if (caretEl) caretEl.style.transform = 'rotate(0deg)';
      if (badgeEl) badgeEl.classList.remove('expanded');
    }
  };

  window.jumpToLessonFromDoNow = function (targetUnitId, lessonNum, stageNum = 1) {
    const lessonIdx = Math.max(0, parseInt(lessonNum, 10) - 1);
    const targetStage = parseInt(stageNum, 10) || 1;
    const cleanUnitId = targetUnitId || window.currentGcseActiveUnit?.id || window.currentUnitId || 'cme_new';

    const curUnitId = window.currentUnitId || window.currentGcseActiveUnit?.id;
    const curLessonIdx = (typeof window.currentLessonIndex === 'number')
      ? window.currentLessonIndex
      : (window.appStore && window.appStore.state ? window.appStore.state.currentLessonIndex : -1);

    if (curUnitId === cleanUnitId && curLessonIdx === lessonIdx) {
      if (typeof window.jumpToNarrativeBlock === 'function') {
        window.jumpToNarrativeBlock(targetStage);
      }
      return;
    }

    try {
      sessionStorage.setItem('hh_pending_narrative_jump', JSON.stringify({ stageNum: targetStage }));
    } catch (e) {}

    // Navigate smoothly in the SAME tab without appending ?stage= to the URL or opening a new browser tab
    if (curUnitId === cleanUnitId && typeof window.viewLessonDetail === 'function') {
      window.viewLessonDetail(lessonIdx);
    } else if (typeof window.switchView === 'function') {
      window.switchView('lessons', cleanUnitId, false, { lessonIndex: lessonIdx });
    } else {
      window.location.href = `?view=lessons&unit=${cleanUnitId}&lesson=${lessonIdx + 1}`;
    }
  };

  window.refreshCurrentGcseDoNow = function (forceShuffle = false) {
    const lesson = window.currentGcseLesson;
    const activeUnit = window.currentGcseActiveUnit;
    const db = window.currentGcseDb || window.db || {};
    const curUnitId = activeUnit?.id || window.currentUnitId;
    const isCurKs2 = !!window.isCurrentUnitKs2 || isKs2Unit(activeUnit, curUnitId);
    const isCurKs3 = !isCurKs2 && (!!window.isCurrentUnitKs3 || isKs3Unit(activeUnit, curUnitId));
    let mode = getSavedDoNowMode();
    if (isCurKs2 && (mode === 'other' || mode === 'all')) {
      mode = 'unit';
    }
    const target = getSelectedRetrievalTarget(isCurKs3);
    const count = getSavedQuestionCount(isCurKs2 || isCurKs3, mode, isCurKs2);
    const seed = forceShuffle ? Math.floor(Math.random() * 1000000) : null;

    let result;
    if (mode === 'current') {
      result = getCurrentLessonQuestions(activeUnit, lesson, seed, count);
    } else if (mode === 'unit') {
      result = getUnitInterleavedQuestions(activeUnit, lesson, seed, count);
    } else if ((mode === 'other' || mode === 'all') && !isCurKs2) {
      result = getSynopticGcseQuestions(activeUnit, lesson, db, target, seed, count);
    } else {
      result = getPreviousLessonQuestions(activeUnit, lesson, seed, count);
    }

    if (typeof window !== 'undefined') {
      window.currentDoNowQuestions = result.questions;
      window.currentDoNowSubtitle = result.subtitle;
      window._hhSoloQuizState = createSoloQuizState({
        questions: result.questions,
        mode,
        unitId: curUnitId,
        unitTitle: activeUnit?.title || 'HistoryStep',
        lessonId: lesson?.id || '',
        lessonTitle: lesson?.title || '',
        subtitle: result.subtitle,
      });
    }

    if (typeof document !== 'undefined') {
      // Update subtitle
      const subTextEl = document.getElementById('donow-mode-subtitle-text');
      if (subTextEl) subTextEl.innerHTML = result.subtitle;

      // Update subtitle mirror in presentation top bar
      const presSubMirror = document.getElementById('donow-pres-subtitle-mirror');
      if (presSubMirror) presSubMirror.innerHTML = result.subtitle;

      // Update Solo Quiz Setup pill summary
      const setupSummary = document.getElementById('hh-solo-setup-summary');
      if (setupSummary) {
        setupSummary.innerHTML = `${getScopeShortLabel(mode)} &bull; ${result.questions.length || count} Qs`;
      }

      // Update Solo Quiz container
      const soloContainer = document.getElementById('hh-solo-quiz-container');
      if (soloContainer && window._hhSoloQuizState) {
        soloContainer.innerHTML = renderSoloQuizStageHTML(window._hhSoloQuizState, {
          activeUnit,
          isKs2: isCurKs2,
          isGcse: !isCurKs2 && !isCurKs3,
        });
      }

      // Update rows container
      const rowsContainer = document.getElementById('donow-rows-container');
      if (rowsContainer) {
        rowsContainer.innerHTML = renderDoNowRowsHTML(result.questions, mode, curUnitId, {
          activeUnit,
          isKs2: isCurKs2,
          isGcse: !isCurKs2 && !isCurKs3,
        });
      }

      // Reset Reveal All button state
      const revealAllBtn = document.querySelector('[data-action="toggle-all-answers"]');
      if (revealAllBtn) {
        revealAllBtn.innerHTML = '<i class="fa-solid fa-eye" style="color: #0284c7; font-size: 0.72rem;"></i> <span>Reveal All Answers</span>';
      }
    }
  };

  window.revealNextDoNowAnswer = function () {
    if (typeof document === 'undefined') return false;
    const panel = document.querySelector('.donow-panel-content');
    if (!panel) return false;
    const rows = panel.querySelectorAll('.donow-sentence-row');
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const ans = row.querySelector('.answer');
      const isHidden = !row.classList.contains('revealed') || (ans && (ans.style.display === 'none' || !ans.style.display));
      if (isHidden) {
        row.classList.add('revealed');
        if (ans) ans.style.display = 'block';
        row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return true;
      }
    }
    return false;
  };

  window.hidePreviousDoNowAnswer = function () {
    if (typeof document === 'undefined') return false;
    const panel = document.querySelector('.donow-panel-content');
    if (!panel) return false;
    const rows = panel.querySelectorAll('.donow-sentence-row');
    for (let i = rows.length - 1; i >= 0; i--) {
      const row = rows[i];
      const ans = row.querySelector('.answer');
      const isRevealed = row.classList.contains('revealed') || (ans && ans.style.display !== 'none');
      if (isRevealed) {
        row.classList.remove('revealed');
        if (ans) ans.style.display = 'none';
        row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return true;
      }
    }
    return false;
  };

  window.toggleDoNowAllAnswers = function () {
    if (typeof document === 'undefined') return;
    const panel = document.querySelector('.donow-panel-content');
    if (!panel) return;
    const rows = panel.querySelectorAll('.donow-sentence-row');
    if (rows.length === 0) return;

    const anyUnrevealed = Array.from(rows).some((r) => {
      const ans = r.querySelector('.answer');
      return !r.classList.contains('revealed') || (ans && (ans.style.display === 'none' || !ans.style.display));
    });

    rows.forEach((r) => {
      const ans = r.querySelector('.answer');
      if (anyUnrevealed) {
        r.classList.add('revealed');
        if (ans) ans.style.display = 'block';
      } else {
        r.classList.remove('revealed');
        if (ans) ans.style.display = 'none';
      }
    });

    const presRevealBtn = panel.querySelector('.btn-donow-pres-reveal-all');
    if (presRevealBtn) {
      presRevealBtn.innerHTML = anyUnrevealed
        ? '<i class="fa-solid fa-eye-slash"></i> Hide All'
        : '<i class="fa-solid fa-eye"></i> Reveal All';
    }

    const mainRevealBtn = document.querySelector('[data-action="toggle-all-answers"]');
    if (mainRevealBtn) {
      mainRevealBtn.innerHTML = anyUnrevealed
        ? '<i class="fa-solid fa-eye-slash" style="color: #0284c7; font-size: 0.72rem;"></i> <span>Hide All Answers</span>'
        : '<i class="fa-solid fa-eye" style="color: #0284c7; font-size: 0.72rem;"></i> <span>Reveal All Answers</span>';
    }
  };

  window.toggleDoNowLessonBanner = function () {
    if (typeof document === 'undefined') return;
    const panel = document.querySelector('.donow-panel-content');
    if (!panel) return;
    const hidden = panel.classList.toggle('hide-lesson-start-banner');
    const btn = document.getElementById('btn-donow-titlebar-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', hidden ? 'false' : 'true');
      btn.classList.toggle('is-muted', hidden);
    }
  };

  window.toggleDoNowPresentationMode = function (forceState = null) {
    if (typeof document === 'undefined') return;
    const panel = document.querySelector('.donow-panel-content');
    if (!panel) return;

    const isCurrentlyPres = panel.classList.contains('donow-presentation-mode');
    const enable = forceState !== null ? forceState : !isCurrentlyPres;

    const btn = document.getElementById('btn-donow-presentation-toggle');

    if (enable) {
      panel.classList.add('donow-presentation-mode');
      document.body?.classList.add('donow-whiteboard-active');
      if (typeof window !== 'undefined' && typeof window.mountTeachFlowBar === 'function') {
        window.mountTeachFlowBar(panel, 'donow');
      }
      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-compress" style="color: #ffffff;"></i> Exit (Esc)';
        btn.classList.add('active');
        btn.style.background = '#0284c7';
        btn.style.color = '#ffffff';
      }

      // Try native browser fullscreen if supported (desktop/projector only)
      try {
        const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 932;
        if (!isMobileViewport && !document.fullscreenElement) {
          if (panel.requestFullscreen) {
            panel.requestFullscreen().catch(() => {});
          } else if (panel.webkitRequestFullscreen) {
            panel.webkitRequestFullscreen();
          }
        }
      } catch (e) {}
    } else {
      panel.classList.remove('donow-presentation-mode');
      document.body?.classList.remove('donow-whiteboard-active');
      panel.querySelectorAll('.hh-tf-bar').forEach((el) => el.remove());
      if (btn) {
        btn.innerHTML = '<i class="fa-solid fa-expand" style="color: #0284c7;"></i> <span>Whiteboard</span>';
        btn.classList.remove('active');
        btn.style.removeProperty('background');
        btn.style.removeProperty('color');
      }

      // Exit native browser fullscreen if active
      try {
        if (document.fullscreenElement) {
          if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        }
      } catch (e) {}
    }
  };

  /* ==========================================================================
     90-SECOND RAPID-FIRE SHOWDOWN (WHITEBOARD DRILL ENGINE)
     ========================================================================== */
  let speedRunQuestions = [];
  let speedRunCurrentIndex = 0;
  let speedRunIsRevealed = false;
  let speedRunTimeLeft = 10;
  let speedRunTimerInterval = null;
  let speedRunAutoAdvanceTimer = null;
  let speedRunIsPaused = false;
  let speedRunPace = 10;

  function playSpeedRunSound(type) {
    if (typeof window === 'undefined' || window._speedRunMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!window._speedRunAudioCtx) {
        window._speedRunAudioCtx = new AudioCtx();
      }
      const ctx = window._speedRunAudioCtx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      if (type === 'tick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      } else if (type === 'urgent') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'reveal') {
        [523.25, 659.25].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.05);
          gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.05 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.05);
          osc.stop(ctx.currentTime + idx * 0.05 + 0.35);
        });
      } else if (type === 'complete') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);
          gain.gain.setValueAtTime(0.14, ctx.currentTime + idx * 0.09);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.5);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.09);
          osc.stop(ctx.currentTime + idx * 0.09 + 0.5);
        });
      }
    } catch (e) {}
  }

  function renderSpeedRunCurrentQuestionDOM() {
    if (typeof document === 'undefined') return;
    const stage = document.getElementById('speedrun-stage');
    const bottomBar = document.getElementById('speedrun-bottom-bar');
    if (!stage || !bottomBar) return;

    if (speedRunCurrentIndex >= speedRunQuestions.length) {
      renderSpeedRunResultsDOM();
      return;
    }

    const q = speedRunQuestions[speedRunCurrentIndex];
    const qText = q.question || q.q || '';
    const aText = q.answer || q.a || '';
    const expText = q.explanation || (q.hasSubstantiveExplanation ? q.explanation : '');

    let originHtml = '';
    if (q.unitLabel) {
      originHtml = `<span class="speedrun-origin-tag" style="background: rgba(148, 163, 184, 0.15); border: 1px solid rgba(148, 163, 184, 0.3); color: #cbd5e1;"><i class="fa-solid fa-tag" style="font-size: 0.7rem; color: #38bdf8;"></i> ${q.unitLabel}${q.lessonNum ? ` • L${q.lessonNum}` : ''}</span>`;
    }

    stage.innerHTML = `
      <div class="speedrun-meta-row">
        <span class="speedrun-q-counter">Question ${speedRunCurrentIndex + 1} of ${speedRunQuestions.length}</span>
        ${originHtml}
      </div>

      <h2 class="speedrun-question-text">${qText}</h2>

      <div class="speedrun-timer-circle-wrap" id="speedrun-timer-wrap">
        <svg class="speedrun-timer-svg" viewBox="0 0 100 100">
          <circle class="speedrun-timer-bg" cx="50" cy="50" r="44"></circle>
          <circle class="speedrun-timer-bar" id="speedrun-timer-bar" cx="50" cy="50" r="44"></circle>
        </svg>
        <div class="speedrun-timer-num" id="speedrun-timer-num">
          ${speedRunPace > 0 ? speedRunTimeLeft : '<i class="fa-solid fa-infinity" style="font-size: 1.2rem; color: #38bdf8;"></i>'}
        </div>
      </div>

      <div class="speedrun-answer-card ${speedRunIsRevealed ? 'is-revealed' : ''}" id="speedrun-answer-card" aria-hidden="${speedRunIsRevealed ? 'false' : 'true'}">
        <div class="speedrun-answer-header">
          <i class="fa-solid fa-circle-check"></i> Model Recall Answer
        </div>
        <div class="speedrun-answer-text">${aText}</div>
        ${expText ? `<div class="speedrun-explanation-text"><i class="fa-solid fa-lightbulb" style="color: #6ee7b7; margin-right: 5px;"></i> ${expText}</div>` : ''}
      </div>
    `;

    // Bottom action bar
    const isLast = speedRunCurrentIndex >= speedRunQuestions.length - 1;
    bottomBar.innerHTML = `
      <button type="button" class="btn-speedrun-action prev" onclick="window.speedRunPrevQuestion();" ${speedRunCurrentIndex === 0 ? 'disabled style="opacity: 0.35; cursor: not-allowed; background: #334155; color: #94a3b8;"' : 'style="background: #334155; color: #f1f5f9;"'} title="Previous Question (Arrow Left / PageUp)">
        <i class="fa-solid fa-arrow-left"></i> Back
      </button>

      <div class="speedrun-clicker-hint">
        <kbd>Space</kbd> or <kbd>&rarr;</kbd> Clicker: ${!speedRunIsRevealed ? 'Reveal Answer' : 'Next Question'} &bull; <kbd>P</kbd>: Pause &bull; <kbd>Esc</kbd>: Exit
      </div>

      ${!speedRunIsRevealed ? `
        <button type="button" class="btn-speedrun-action reveal" onclick="window.speedRunRevealNow();" title="Reveal Answer (Spacebar / Clicker)">
          <i class="fa-solid fa-eye"></i> Reveal Answer
        </button>
      ` : `
        <button type="button" class="btn-speedrun-action next" onclick="window.speedRunNextQuestion();" title="${isLast ? 'Finish Drill & View Results' : 'Advance to Next Question (Spacebar / Clicker)'}">
          <span>${isLast ? 'View Results 🏁' : 'Next Question'}</span>
          <i class="fa-solid ${isLast ? 'fa-flag-checkered' : 'fa-arrow-right'}"></i>
        </button>
      `}
    `;
  }

  function startSpeedRunCountdown() {
    clearInterval(speedRunTimerInterval);
    clearTimeout(speedRunAutoAdvanceTimer);

    if (speedRunPace <= 0) {
      speedRunTimeLeft = 0;
      updateSpeedRunTimerDisplay();
      return;
    }

    speedRunTimeLeft = speedRunPace;
    updateSpeedRunTimerDisplay();

    speedRunTimerInterval = setInterval(() => {
      if (speedRunIsPaused || !window._speedRunIsActive) return;

      speedRunTimeLeft--;
      updateSpeedRunTimerDisplay();

      if (speedRunTimeLeft > 3) {
        playSpeedRunSound('tick');
      } else if (speedRunTimeLeft <= 3 && speedRunTimeLeft > 0) {
        playSpeedRunSound('urgent');
      }

      if (speedRunTimeLeft <= 0) {
        clearInterval(speedRunTimerInterval);
        window.speedRunRevealNow(true);
      }
    }, 1000);
  }

  function updateSpeedRunTimerDisplay() {
    if (typeof document === 'undefined') return;
    const bar = document.getElementById('speedrun-timer-bar');
    const num = document.getElementById('speedrun-timer-num');
    if (!bar || !num) return;

    if (speedRunPace <= 0) {
      bar.style.strokeDashoffset = '0';
      bar.setAttribute('class', 'speedrun-timer-bar');
      num.innerHTML = '<i class="fa-solid fa-infinity" style="font-size: 1.2rem; color: #38bdf8;"></i>';
      return;
    }

    const fraction = Math.max(0, speedRunTimeLeft / speedRunPace);
    const offset = 276.46 * (1 - fraction);
    bar.style.strokeDashoffset = String(offset);
    num.textContent = String(speedRunTimeLeft);

    if (speedRunTimeLeft <= 3) {
      bar.setAttribute('class', 'speedrun-timer-bar urgent');
    } else if (speedRunTimeLeft <= 5) {
      bar.setAttribute('class', 'speedrun-timer-bar warning');
    } else {
      bar.setAttribute('class', 'speedrun-timer-bar');
    }
  }

  function renderSpeedRunResultsDOM() {
    clearInterval(speedRunTimerInterval);
    clearTimeout(speedRunAutoAdvanceTimer);
    playSpeedRunSound('complete');

    const overlay = document.getElementById('donow-speedrun-overlay');
    if (!overlay) return;

    const itemsHtml = speedRunQuestions.map((q, idx) => {
      const qText = q.question || q.q || '';
      const aText = q.answer || q.a || '';
      return `
        <div class="speedrun-result-item">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <span style="font-size: 0.72rem; font-weight: 800; color: #38bdf8; text-transform: uppercase;">Q${idx + 1}${q.unitLabel ? ` &bull; ${q.unitLabel}` : ''}</span>
          </div>
          <div class="item-q">${qText}</div>
          <div class="item-a"><i class="fa-solid fa-circle-check" style="font-size: 0.76rem; margin-right: 4px;"></i>${aText}</div>
        </div>
      `;
    }).join('');

    overlay.innerHTML = `
      ${renderSpeedRunTopBarHTML('whiteboard', 'Summary & Green Pen Check')}

      <div class="speedrun-stage" id="speedrun-stage" style="justify-content: flex-start; padding-top: 10px;">
        <div class="speedrun-results-card">
          <div class="speedrun-results-header">
            <div style="font-size: 2.5rem; margin-bottom: 6px;">⚡🏆</div>
            <h2 class="speedrun-results-title">Drill Complete!</h2>
            <div class="speedrun-results-subtitle">
              Retrieved ${speedRunQuestions.length} ${isGcseUnit(window.currentGcseActiveUnit, window.currentUnitId) ? 'specification recall items' : 'historical recall items'} &bull; Check your answers with a green pen
            </div>
          </div>

          <div class="speedrun-results-grid">
            ${itemsHtml}
          </div>

          <div class="speedrun-results-footer">
            <button type="button" class="btn-speedrun-action next" onclick="window.startDoNowSpeedRun(false, 'whiteboard');" style="background: #0284c7;">
              <i class="fa-solid fa-rotate-left"></i> Re-run Drill
            </button>
            <button type="button" class="btn-speedrun-action next" onclick="window.startDoNowSpeedRun(true, 'whiteboard');" style="background: #eab308; color: #713f12;">
              <i class="fa-solid fa-shuffle"></i> Shuffle &amp; Re-run
            </button>
            <button type="button" class="btn-speedrun-action" onclick="window.stopDoNowSpeedRun();" style="background: #334155; color: #ffffff;">
              <i class="fa-solid fa-check"></i> Return to Lesson
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function resolveDefaultSpeedRunMode(requestedMode = null) {
    if (requestedMode === 'blitz' || requestedMode === 'whiteboard') return requestedMode;
    if (typeof document !== 'undefined') {
      if (document.body?.classList.contains('staff-mode-active')) return 'whiteboard';
      const panel = document.querySelector('.donow-panel-content');
      if (panel?.classList.contains('donow-presentation-mode')) return 'whiteboard';
    }
    return 'blitz';
  }

  function renderSpeedRunTopBarHTML(mode, subtitle) {
    const isBlitz = mode === 'blitz';
    const activeUnitId = window.currentDoNowUnitMeta?.unitId || window.currentUnitId || '';
    const isExcluded = isMuseumExcludedUnit(activeUnitId);
    const unitMuseumCol = !isExcluded ? getUnitRelicCollection(activeUnitId) : null;
    const unitMuseumProg = unitMuseumCol ? getUnitCabinetProgress(activeUnitId) : null;
    const unlockedRelics = getUnlockedRelicCount();
    const safeTitleAttr = String(subtitle || '').replace(/"/g, '&quot;');
    const museumPillHtml = isExcluded
      ? ''
      : unitMuseumProg
        ? `<button type="button" class="rfb-top-pill-btn" onclick="window.rfbSwitchSubTab('relics');" title="View your Unit Museum Exhibition Archive">
             🏛️ Museum (<span id="rfb-top-relic-count" data-museum-unit="${activeUnitId}">${unitMuseumProg.unlockedCount}/${unitMuseumProg.total}</span>)
           </button>`
        : `<button type="button" class="rfb-top-pill-btn" onclick="window.rfbSwitchSubTab('relics');" title="View your unlocked Historical Relics">
             🏛️ Relics (<span id="rfb-top-relic-count">${unlockedRelics}/${HISTORICAL_RELICS.length}</span>)
           </button>`;
    return `
      <div class="speedrun-top-bar">
        <div class="speedrun-brand">
          <span class="speedrun-bolt-badge"><i class="fa-solid fa-bolt"></i> Rapid Fire</span>
          <div class="rfb-mode-switch-group" role="tablist" aria-label="Rapid Fire mode">
            <button type="button" class="rfb-mode-switch-btn blitz ${isBlitz ? 'active' : ''}" onclick="window.setSpeedRunMode('blitz');">
              <i class="fa-solid fa-gamepad"></i> Solo Blitz
            </button>
            <button type="button" class="rfb-mode-switch-btn whiteboard ${!isBlitz ? 'active' : ''}" onclick="window.setSpeedRunMode('whiteboard');">
              <i class="fa-solid fa-chalkboard-user"></i> Whiteboard Drill
            </button>
          </div>
          <span class="speedrun-unit-title" id="speedrun-top-subtitle" title="${safeTitleAttr}">${subtitle}</span>
        </div>

        <div class="speedrun-top-right">
          ${
            !isBlitz
              ? `
            <div class="speedrun-pace-group">
              <button type="button" class="speedrun-pace-btn ${speedRunPace === 8 ? 'active' : ''}" onclick="window.setSpeedRunPace(8);">8s</button>
              <button type="button" class="speedrun-pace-btn ${speedRunPace === 10 ? 'active' : ''}" onclick="window.setSpeedRunPace(10);">10s</button>
              <button type="button" class="speedrun-pace-btn ${speedRunPace === 15 ? 'active' : ''}" onclick="window.setSpeedRunPace(15);">15s</button>
              <button type="button" class="speedrun-pace-btn ${speedRunPace === 0 ? 'active' : ''}" onclick="window.setSpeedRunPace(0);">Manual</button>
            </div>
          `
              : `
            <div class="rfb-top-pills-group">
              ${museumPillHtml}
            </div>
          `
          }

          <div class="speedrun-top-actions">
            <button type="button" class="btn-speedrun-sound" onclick="window.toggleSpeedRunMute();" id="btn-speedrun-sound-top">
              ${window._speedRunMuted ? '<i class="fa-solid fa-volume-xmark" style="color: #ef4444;"></i> Muted' : '<i class="fa-solid fa-volume-high" style="color: #38bdf8;"></i> Sound On'}
            </button>
            ${
              !isBlitz
                ? `
              <button type="button" class="btn-speedrun-pause-top" onclick="window.toggleSpeedRunPause();" id="btn-speedrun-pause-top">
                <i class="fa-solid fa-pause"></i> Pause<span class="speedrun-kbd-label"> (P)</span>
              </button>
            `
                : ''
            }
            <button type="button" class="btn-speedrun-close" onclick="window.stopDoNowSpeedRun();" title="Exit Rapid Fire (Esc)">
              <i class="fa-solid fa-xmark"></i> Exit<span class="speedrun-kbd-label"> (Esc)</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  window.setSpeedRunMode = function (nextMode, initialBlitzTab = 'play') {
    const overlay = document.getElementById('donow-speedrun-overlay');
    if (!overlay || !window._speedRunIsActive) return;
    clearInterval(speedRunTimerInterval);
    clearTimeout(speedRunAutoAdvanceTimer);

    const resolved = nextMode === 'whiteboard' ? 'whiteboard' : 'blitz';
    window._speedRunMode = resolved;
    const subtitle = window.currentDoNowSubtitle || 'Rapid-Fire Retrieval Drill';

    overlay.innerHTML = `
      ${renderSpeedRunTopBarHTML(resolved, subtitle)}
      <div class="speedrun-stage" id="speedrun-stage"></div>
      <div class="speedrun-bottom-bar" id="speedrun-bottom-bar" style="${resolved === 'blitz' ? 'display:none;' : ''}"></div>
    `;

    if (resolved === 'blitz') {
      initSoloBlitzSession({
        questions: speedRunQuestions,
        activeUnit: window.currentGcseActiveUnit,
        unitId: window.currentDoNowUnitMeta?.unitId || window.currentUnitId || '',
        subtitle,
        isKs2: isKs2Unit(window.currentGcseActiveUnit, window.currentDoNowUnitMeta?.unitId || window.currentUnitId || ''),
        initialTab: initialBlitzTab,
      });
    } else {
      speedRunCurrentIndex = 0;
      speedRunIsRevealed = false;
      speedRunIsPaused = false;
      renderSpeedRunCurrentQuestionDOM();
      if (speedRunPace > 0) {
        startSpeedRunCountdown();
      }
    }
  };

  window.startDoNowSpeedRun = function (forceShuffle = false, requestedMode = null, initialBlitzTab = 'play') {
    if (typeof document === 'undefined') return;

    // Load active questions or generate from current scope or DOM
    let questions = Array.isArray(window.currentDoNowQuestions) && window.currentDoNowQuestions.length > 0
      ? [...window.currentDoNowQuestions]
      : [];

    if (questions.length === 0 && typeof window.refreshCurrentGcseDoNow === 'function') {
      window.refreshCurrentGcseDoNow(false);
      questions = Array.isArray(window.currentDoNowQuestions) ? [...window.currentDoNowQuestions] : [];
    }

    if (questions.length === 0) {
      const rows = document.querySelectorAll('.donow-sentence-row');
      rows.forEach((row, idx) => {
        const qEl = row.querySelector('.donow-q-text');
        const aEl = row.querySelector('.donow-answer-badge span') || row.querySelector('.answer');
        const expEl = row.querySelector('.donow-exp-text');
        const badgeEl = row.querySelector('.donow-source-badge');
        if (qEl && aEl) {
          questions.push({
            question: qEl.textContent.trim(),
            answer: aEl.textContent.trim(),
            explanation: expEl ? expEl.textContent.trim() : '',
            unitLabel: badgeEl ? badgeEl.textContent.trim() : '',
            lessonNum: idx + 1
          });
        }
      });
    }

    if (questions.length === 0) {
      alert('No recall questions available for the current scope.');
      return;
    }

    if (forceShuffle) {
      questions = shuffleArray(questions, Date.now());
    }

    // Load saved preferences
    try {
      const savedPace = localStorage.getItem('donow_speedrun_pace');
      speedRunPace = savedPace !== null ? parseInt(savedPace, 10) : 10;
      if (isNaN(speedRunPace)) speedRunPace = 10;
      window._speedRunMuted = localStorage.getItem('donow_speedrun_muted') === 'true';
    } catch (e) {
      speedRunPace = 10;
      window._speedRunMuted = false;
    }

    speedRunQuestions = questions;
    speedRunCurrentIndex = 0;
    speedRunIsRevealed = false;
    speedRunIsPaused = false;
    window._speedRunIsActive = true;

    // Create or reset overlay and lock background body scroll
    let overlay = document.getElementById('donow-speedrun-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'donow-speedrun-overlay';
      overlay.className = 'donow-speedrun-overlay';
      document.body.appendChild(overlay);
    }
    if (typeof document !== 'undefined' && document.body) {
      if (window._hhPrevBodyOverflowForBlitz === undefined) {
        window._hhPrevBodyOverflowForBlitz = document.body.style.overflow || '';
      }
      document.body.style.overflow = 'hidden';
    }

    const activeMode = resolveDefaultSpeedRunMode(requestedMode);
    window.setSpeedRunMode(activeMode, initialBlitzTab);
  };

  window.speedRunRevealNow = function (fromTimer = false) {
    if (speedRunIsRevealed) return;
    speedRunIsRevealed = true;
    clearInterval(speedRunTimerInterval);
    playSpeedRunSound('reveal');

    const card = document.getElementById('speedrun-answer-card');
    if (card) {
      card.classList.add('is-revealed');
      card.setAttribute('aria-hidden', 'false');
    }

    const bottomBar = document.getElementById('speedrun-bottom-bar');
    const isLast = speedRunCurrentIndex >= speedRunQuestions.length - 1;
    if (bottomBar) {
      const prevDisabled = speedRunCurrentIndex === 0;
      bottomBar.innerHTML = `
        <button type="button" class="btn-speedrun-action prev" onclick="window.speedRunPrevQuestion();" ${prevDisabled ? 'disabled style="opacity: 0.35; cursor: not-allowed; background: #334155; color: #94a3b8;"' : 'style="background: #334155; color: #f1f5f9;"'} title="Previous Question (Arrow Left / PageUp)">
          <i class="fa-solid fa-arrow-left"></i> Back
        </button>

        <div class="speedrun-clicker-hint">
          <kbd>Space</kbd> or <kbd>&rarr;</kbd> Clicker: ${isLast ? 'View Results' : 'Next Question'} &bull; <kbd>P</kbd>: Pause &bull; <kbd>Esc</kbd>: Exit
        </div>

        <button type="button" class="btn-speedrun-action next" onclick="window.speedRunNextQuestion();" title="${isLast ? 'Finish Drill & View Results' : 'Advance to Next Question (Spacebar / Clicker)'}">
          <span>${isLast ? 'View Results 🏁' : 'Next Question'}</span>
          <i class="fa-solid ${isLast ? 'fa-flag-checkered' : 'fa-arrow-right'}"></i>
        </button>
      `;
    }

    // Auto-advance if timer expired and pace is active
    if (fromTimer && speedRunPace > 0) {
      speedRunAutoAdvanceTimer = setTimeout(() => {
        if (window._speedRunIsActive && !speedRunIsPaused) {
          window.speedRunNextQuestion();
        }
      }, 3500);
    }
  };

  window.speedRunNextQuestion = function () {
    clearInterval(speedRunTimerInterval);
    clearTimeout(speedRunAutoAdvanceTimer);

    if (!speedRunIsRevealed) {
      window.speedRunRevealNow();
      return;
    }

    if (speedRunCurrentIndex >= speedRunQuestions.length - 1) {
      renderSpeedRunResultsDOM();
      return;
    }

    speedRunCurrentIndex++;
    speedRunIsRevealed = false;
    renderSpeedRunCurrentQuestionDOM();

    if (speedRunPace > 0) {
      startSpeedRunCountdown();
    }
  };

  window.speedRunPrevQuestion = function () {
    if (speedRunCurrentIndex <= 0) return;
    clearInterval(speedRunTimerInterval);
    clearTimeout(speedRunAutoAdvanceTimer);

    speedRunCurrentIndex--;
    speedRunIsRevealed = false;
    renderSpeedRunCurrentQuestionDOM();

    if (speedRunPace > 0) {
      startSpeedRunCountdown();
    }
  };

  window.speedRunClickerAdvance = function () {
    if (!speedRunIsRevealed) {
      window.speedRunRevealNow();
    } else {
      window.speedRunNextQuestion();
    }
  };

  window.setSpeedRunPace = function (seconds) {
    speedRunPace = seconds;
    try {
      localStorage.setItem('donow_speedrun_pace', String(seconds));
    } catch (e) {}

    // Update pace buttons
    if (typeof document !== 'undefined') {
      const paceBtns = document.querySelectorAll('.speedrun-pace-btn');
      paceBtns.forEach((btn) => {
        const text = btn.textContent.trim().toLowerCase();
        if (seconds === 0 && text === 'manual') {
          btn.classList.add('active');
        } else if (seconds > 0 && text === `${seconds}s`) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }

    if (!speedRunIsRevealed) {
      if (speedRunPace > 0) {
        startSpeedRunCountdown();
      } else {
        clearInterval(speedRunTimerInterval);
        updateSpeedRunTimerDisplay();
      }
    }
  };

  window.toggleSpeedRunMute = function () {
    window._speedRunMuted = !window._speedRunMuted;
    try {
      localStorage.setItem('donow_speedrun_muted', window._speedRunMuted ? 'true' : 'false');
    } catch (e) {}

    const soundBtn = document.getElementById('btn-speedrun-sound-top');
    if (soundBtn) {
      soundBtn.innerHTML = window._speedRunMuted
        ? '<i class="fa-solid fa-volume-xmark" style="color: #ef4444;"></i> Muted'
        : '<i class="fa-solid fa-volume-high" style="color: #38bdf8;"></i> Sound On';
    }
  };

  window.toggleSpeedRunPause = function () {
    speedRunIsPaused = !speedRunIsPaused;
    const pauseBtn = document.getElementById('btn-speedrun-pause-top');
    if (pauseBtn) {
      pauseBtn.innerHTML = speedRunIsPaused
        ? '<i class="fa-solid fa-play" style="color: #10b981;"></i> Resume'
        : '<i class="fa-solid fa-pause"></i> Pause (P)';
    }
  };

  window.stopDoNowSpeedRun = function () {
    clearInterval(speedRunTimerInterval);
    clearTimeout(speedRunAutoAdvanceTimer);
    window._speedRunIsActive = false;

    if (typeof document !== 'undefined') {
      const overlay = document.getElementById('donow-speedrun-overlay');
      if (overlay) {
        overlay.remove();
      }
      if (document.body && window._hhPrevBodyOverflowForBlitz !== undefined) {
        document.body.style.overflow = window._hhPrevBodyOverflowForBlitz;
        delete window._hhPrevBodyOverflowForBlitz;
      }
    }
  };

  if (typeof window !== 'undefined' && !window._donowKeyHandlerAttached) {
    window._donowKeyHandlerAttached = true;

    window.addEventListener('keydown', (e) => {
      if (
        document.getElementById('hh-textbook-overlay-dialog')?.open ||
        (e.key === 'Escape' &&
          window.__hhTextbookOverlayClosedAt &&
          Date.now() - window.__hhTextbookOverlayClosedAt < 250)
      ) {
        return;
      }
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      // 1. Rapid-Fire Speedrun Overlay Shortcuts
      if (window._speedRunIsActive) {
        const key = e.key;
        const code = e.code;

        // Exit: Escape (works in both Solo Blitz and Whiteboard Drill)
        if (key === 'Escape') {
          e.preventDefault();
          window.stopDoNowSpeedRun();
          return;
        }

        // Mute toggle: 'm' or 'M'
        if ((key === 'm' || key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          window.toggleSpeedRunMute();
          return;
        }

        // Delegate Solo Blitz shortcuts (1-4 options, Enter/Space next)
        if (isSoloBlitzActive()) {
          handleSoloBlitzKeydown(e);
          return;
        }

        // Next/Advance: Space, Enter, PageDown, ArrowRight, ArrowDown
        if (code === 'Space' || key === 'Enter' || key === 'PageDown' || key === 'ArrowRight' || key === 'ArrowDown') {
          e.preventDefault();
          window.speedRunClickerAdvance();
          return;
        }

        // Back: PageUp, ArrowLeft, ArrowUp
        if (key === 'PageUp' || key === 'ArrowLeft' || key === 'ArrowUp') {
          e.preventDefault();
          window.speedRunPrevQuestion();
          return;
        }

        // Pause/Resume toggle: 'p' or 'P'
        if ((key === 'p' || key === 'P') && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          window.toggleSpeedRunPause();
          return;
        }

        return;
      }

      const panel = document.querySelector('.donow-panel-content');
      if (!panel) return;

      const isPresMode = panel.classList.contains('donow-presentation-mode');
      const rect = panel.getBoundingClientRect();
      const isVisibleOnScreen = isPresMode || (rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0);
      if (!isVisibleOnScreen) return;

      const key = e.key;
      const code = e.code;

      // Solo Quiz keyboard shortcuts when Solo Quiz view is active
      if (!isPresMode && panel.getAttribute('data-donow-view') === 'solo') {
        const solo = window._hhSoloQuizState;
        if (!solo || solo.cursor >= solo.queue.length) return;
        if (!solo.isRevealed && (code === 'Space' || key === 'Enter')) {
          if (target?.tagName?.toLowerCase() !== 'button') {
            e.preventDefault();
            window.revealSoloDoNowCard();
          }
          return;
        }
        if (solo.isRevealed) {
          if (key === 'ArrowRight' || key === '1') {
            e.preventDefault();
            window.gradeSoloDoNowCard(true);
            return;
          }
          if (key === 'ArrowLeft' || key === '2') {
            e.preventDefault();
            window.gradeSoloDoNowCard(false);
            return;
          }
        }
        return;
      }

      // Presenter Clicker Next: Space, PageDown, ArrowRight, ArrowDown
      if (code === 'Space' || key === 'PageDown' || key === 'ArrowRight' || key === 'ArrowDown') {
        if (code === 'Space' || key === 'PageDown') {
          e.preventDefault();
        }
        window.revealNextDoNowAnswer();
        return;
      }

      // Presenter Clicker Back: PageUp, ArrowLeft, ArrowUp
      if (key === 'PageUp' || key === 'ArrowLeft' || key === 'ArrowUp') {
        if (key === 'PageUp') {
          e.preventDefault();
        }
        window.hidePreviousDoNowAnswer();
        return;
      }

      // Reveal All toggle: 'r' or 'R'
      if ((key === 'r' || key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        window.toggleDoNowAllAnswers();
        return;
      }

      // Presentation Mode toggle: 'p' or 'P' or 'f' or 'F'
      if ((key === 'p' || key === 'P' || key === 'f' || key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        window.toggleDoNowPresentationMode();
        return;
      }

      // Escape key to exit presentation mode
      if (key === 'Escape' && isPresMode) {
        e.preventDefault();
        window.toggleDoNowPresentationMode(false);
        return;
      }
    });

    const syncAutoResponsiveViewMode = () => {
      try {
        if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_STORAGE_KEY_DONOW_VIEW)) {
          return;
        }
      } catch (e) {}
      if (typeof window.setDoNowViewMode === 'function') {
        window.setDoNowViewMode(resolveDefaultDoNowViewMode(), false);
      }
    };

    window.addEventListener('resize', syncAutoResponsiveViewMode);
    if (typeof MutationObserver !== 'undefined' && document.body) {
      const staffObserver = new MutationObserver(syncAutoResponsiveViewMode);
      staffObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    document.addEventListener('fullscreenchange', () => {
      const panel = document.querySelector('.donow-panel-content');
      if (!panel) return;
      const isFs = !!document.fullscreenElement;
      if (!isFs && panel.classList.contains('donow-presentation-mode')) {
        const tbOverlay = document.getElementById('hh-textbook-overlay-dialog');
        if (tbOverlay && tbOverlay.open) {
          try {
            tbOverlay.close();
          } catch (_) {}
          return;
        }
        if (
          window.__hhTextbookOverlayClosedAt &&
          Date.now() - window.__hhTextbookOverlayClosedAt < 300
        ) {
          return;
        }
        window.toggleDoNowPresentationMode(false);
      }
    });
  }
}
