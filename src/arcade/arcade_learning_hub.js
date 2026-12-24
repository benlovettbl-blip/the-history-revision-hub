/**
 * Arcade Learning Hub — Leaf Utility Module (Zero Circular Imports)
 * Powers:
 *  1. Curriculum Track Suggestions (Prior / Next / Pinned / Same-Track) with KS2 Safeguarding Fence
 *  2. Narrative-Block Matching & Plain-English "Why" Explanations
 *  3. Spaced-Repetition Weak-Spot Deck Seeding & Hub Mastery Telemetry
 *  4. Shared Top-5 Missed Questions Debrief + Narrative Deep-Links + Quick-Drill Mode
 */

import { state } from '../state.js';
import { getWeakSpots, recordQuestionResult } from '../storage.js';
import { getBoardQualifiedUnitTitle } from '../data/unit_titles.js';
import '../engine/confidence_calibration.css';
import { isKs2ActiveContext } from '../utils/ks2_mode.js';
import {
  isCalibrationEnabled,
  setCalibrationEnabled,
  createCalibrationSession,
  renderCalibrationToggleHTML,
  renderConfidenceBarHTML,
  renderCalibrationFeedbackHTML,
  renderCalibrationMirrorHTML,
} from '../engine/confidence_calibration.js';

export const ARCADE_COURSE_DIRECTORY = [
  // Edexcel GCSE Track
  { id: 'crime_punishment', title: 'Crime & Punishment in Britain (c1000–Present)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'edexcel_medicine', title: 'Medicine Through Time (c.1250–Present)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'migrants_britain', title: 'Migrants in Britain (c800–Present & Notting Hill)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'warfare_british_society', title: 'Warfare and British society (c1250–Present & London WWII)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'anglo_saxon_norman', title: 'Anglo-Saxon & Norman England (c1060–88)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'richard_and_john', title: 'King Richard I & King John (1189–1216)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'henry_viii_ministers', title: 'Henry VIII & his Ministers (1509–40)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'eee', title: 'Early Elizabethan England (1558–1588)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'spain_new_world', title: 'Spain & the ‘New World’ (c1490–c1555)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'british_america', title: 'British America (1713–83)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'american_west', title: 'The American West (c1835–c1895)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'gcse_cold_war', title: 'Superpower Relations & the Cold War (1941–1991)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'cme_new', title: 'Conflict in the Middle East (1945–1995)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'russia_soviet_union', title: 'Russia & the Soviet Union (1917–1941)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'maos_china', title: 'Mao’s China (1945–1976)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'weimar_nazi_germany', title: 'Weimar & Nazi Germany (1918–1939)', group: 'GCSE', track: 'edexcel_gcse' },
  { id: 'usa', title: 'USA: Conflict at Home & Abroad (1954–1975)', group: 'GCSE', track: 'edexcel_gcse' },
  // OCR GCSE Track
  { id: 'ocr_persian_empire', title: 'OCR Paper 1: The Persian Empire (559–465 BC)', group: 'GCSE', track: 'ocr_gcse' },
  { id: 'ocr_alexander', title: 'OCR Paper 1: Alexander the Great (356–323 BC)', group: 'GCSE', track: 'ocr_gcse' },
  { id: 'ocr_foundations_of_rome', title: 'OCR Paper 2: Foundations of Rome (753–440 BC)', group: 'GCSE', track: 'ocr_gcse' },
  { id: 'ocr_cleopatra', title: 'OCR Paper 2: Cleopatra — Rome & Egypt (69–30 BC)', group: 'GCSE', track: 'ocr_gcse' },
  // AQA GCSE Track
  { id: 'aqa_germany', title: 'AQA Paper 1A: Germany (1890–1945)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_america_opportunity', title: 'AQA Paper 1A: America (1920–1973)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_conflict_ww1', title: 'AQA Paper 1B: First World War (1894–1918)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_conflict_interwar', title: 'AQA Paper 1B: Conflict & Tension (1918–1939)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_cold_war', title: 'AQA Paper 1B: Cold War East & West (1945–1972)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_conflict_asia', title: 'AQA Paper 1B: Conflict & Tension in Asia (1950–1975)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_health_people', title: 'AQA Paper 2A: Britain: Health & the People (c1000–Present)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_power_people', title: 'AQA Paper 2A: Britain: Power & the People (c1170–Present)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_migration_empires', title: 'AQA Paper 2A: Britain: Migration, Empires & the People (c790–Present)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_elizabethan_england', title: 'AQA Paper 2B: Elizabethan England (c1568–1603)', group: 'GCSE', track: 'aqa_gcse' },
  { id: 'aqa_norman_england', title: 'AQA Paper 2B: Norman England (c1066–c1100)', group: 'GCSE', track: 'aqa_gcse' },
  // Cambridge IGCSE Track
  { id: 'cie_20c_core', title: 'Cambridge IGCSE: 20th Century Core (1919–1989)', group: 'GCSE', track: 'cie_igcse' },
  { id: 'cie_germany', title: 'Cambridge IGCSE: Germany, 1918–45 (Depth B)', group: 'GCSE', track: 'cie_igcse' },
  { id: 'cie_russia', title: 'Cambridge IGCSE: Russia, 1905–41 (Depth C)', group: 'GCSE', track: 'cie_igcse' },
  { id: 'cie_usa', title: 'Cambridge IGCSE: The USA, 1919–41 (Depth D)', group: 'GCSE', track: 'cie_igcse' },
  { id: 'cie_ww1', title: 'Cambridge IGCSE: First World War, 1914–18 (Depth A)', group: 'GCSE', track: 'cie_igcse' },
  // Pearson Edexcel International GCSE (4HI1) Track
  { id: 'igcse_edexcel_germany', title: 'Edexcel 4HI1: Germany, 1918–45 (Opt 3)', group: 'GCSE', track: 'igcse_edexcel' },
  { id: 'igcse_edexcel_cold_war', title: 'Edexcel 4HI1: Cold War, 1943–72 (Opt 6)', group: 'GCSE', track: 'igcse_edexcel' },
  { id: 'igcse_edexcel_ussr', title: 'Edexcel 4HI1: The USSR, 1924–53 (Opt 5)', group: 'GCSE', track: 'igcse_edexcel' },
  { id: 'igcse_edexcel_usa', title: 'Edexcel 4HI1: The USA, 1918–41 (Opt A3)', group: 'GCSE', track: 'igcse_edexcel' },
  { id: 'igcse_edexcel_medicine', title: 'Edexcel 4HI1: Medicine, c1848–c1948 (Opt B2)', group: 'GCSE', track: 'igcse_edexcel' },
  { id: 'igcse_edexcel_ww1', title: 'Edexcel 4HI1: First World War, 1905–18 (Opt A1)', group: 'GCSE', track: 'igcse_edexcel' },
  // KS3 Chronological Track
  { id: 'water_and_sanitation', title: 'Water & Sanitation (1250–Present)', group: 'KS3', track: 'ks3' },
  { id: 'medieval_england', title: 'Medieval England (1066–1485)', group: 'KS3', track: 'ks3' },
  { id: 'monarchy_religion_power', title: 'Crown, Church & Parliament (1517–1689)', group: 'KS3', track: 'ks3' },
  { id: 'first_british_empire', title: 'The First British Empire (1600–1838)', group: 'KS3', track: 'ks3' },
  { id: 'industrialisation_and_empire', title: 'The Industrial Revolution (1750–1900)', group: 'KS3', track: 'ks3' },
  { id: 'second_british_empire', title: 'The Second British Empire (1783–1914)', group: 'KS3', track: 'ks3' },
  { id: 'australia', title: 'Invasion & Survival in Australia', group: 'KS3', track: 'ks3' },
  { id: 'great_war', title: 'Causes of the Great War (1890–1914)', group: 'KS3', track: 'ks3' },
  { id: 'great_war_part2', title: 'The Great War (1914–1919)', group: 'KS3', track: 'ks3' },
  { id: 'the_shoah', title: 'The Shoah (1933–1948)', group: 'KS3', track: 'ks3' },
  { id: 'cold_war', title: 'The Cold War (1945–1991)', group: 'KS3', track: 'ks3' },
  { id: 'post_war_britain', title: 'Rights, Protest & Post-War Britain', group: 'KS3', track: 'ks3' },
  // KS2 Primary Track
  { id: 'ks2_stone_to_iron_age', title: 'Stone Age to Iron Age', group: 'KS2', track: 'ks2' },
  { id: 'ks2_romans', title: 'The Romans in Britain', group: 'KS2', track: 'ks2' },
  { id: 'ks2_anglo_saxons_vikings', title: 'Anglo-Saxons & Vikings', group: 'KS2', track: 'ks2' },
  { id: 'ks2_ww2', title: 'World War II & The Home Front', group: 'KS2', track: 'ks2' },
  { id: 'ks2_ancient_egypt', title: 'Ancient Egypt', group: 'KS2', track: 'ks2' },
  { id: 'ks2_ancient_greece', title: 'Ancient Greece', group: 'KS2', track: 'ks2' },
  { id: 'ks2_early_islamic_baghdad', title: 'Early Islamic Baghdad', group: 'KS2', track: 'ks2' },
  { id: 'ks2_maya_civilisation', title: 'The Ancient Maya', group: 'KS2', track: 'ks2' },
  { id: 'ks2_kingdom_of_benin', title: 'The Kingdom of Benin', group: 'KS2', track: 'ks2' },
  { id: 'ks2_victorian_britain', title: 'Victorian Britain (1837–1901)', group: 'KS2', track: 'ks2' },
  { id: 'ks2_crime_and_punishment', title: 'Crime & Punishment Through Time', group: 'KS2', track: 'ks2' },
  { id: 'ks2_local_history_detective', title: 'History on Our Doorstep (Local Study)', group: 'KS2', track: 'ks2' },
].map((c) => ({ ...c, title: getBoardQualifiedUnitTitle(c.id, c.title) }));

export const COURSE_LOOKUP = new Map(ARCADE_COURSE_DIRECTORY.map((c) => [c.id, c]));

export function readPinnedCourseIds() {
  try {
    const raw = localStorage.getItem('hh_pinned_units');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id, idx, arr) => typeof id === 'string' && id && arr.indexOf(id) === idx);
  } catch (_) {
    return [];
  }
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripBlockText(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\.\d+(?:[–\-]\d+\.\d+)?\]/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&lsquo;|&rsquo;|&#39;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanBlockTitle(raw, fallbackIdx) {
  const clean = stripBlockText(raw || '')
    .replace(/^\[?\d+\.\d+\]?\s*[:\-–—]?\s*/, '')
    .trim();
  if (!clean) return `Part ${fallbackIdx + 1}`;
  return clean.length > 52 ? `${clean.slice(0, 49).trim()}…` : clean;
}

const STOP_WORDS = new Set([
  'that', 'this', 'with', 'from', 'they', 'were', 'what', 'when', 'where', 'which',
  'their', 'there', 'these', 'those', 'have', 'been', 'into', 'about', 'after',
  'before', 'during', 'under', 'over', 'most', 'more', 'than', 'because', 'between',
  'could', 'would', 'should', 'under', 'only', 'such', 'also', 'many', 'some',
  'fact', 'fallacy', 'true', 'false', 'myth', 'which', 'term', 'matches', 'mean',
  'does', 'year', 'happen', 'called', 'known', 'main', 'reason', 'cause', 'impact',
]);

function extractSearchTokens(text) {
  const clean = stripBlockText(text).toLowerCase();
  const matches = clean.match(/\b[a-z]{4,}\b|\b(?:1\d{3}|20\d{2}|[5-9]\d{2})\b/g) || [];
  return [...new Set(matches.filter((t) => !STOP_WORDS.has(t)))];
}

function splitSentences(text) {
  if (!text) return [];
  const protectedStr = text
    .replace(/(\d)\.(\d)/g, '$1_DOT_$2')
    .replace(/\b(c|ca|Dr|Prof|St|Mr|Mrs|Gen|Lt|Col|Capt|Sgt|No|Nr|Vol|e\.g|i\.e|vs)\.\s+/gi, '$1_DOT_ ')
    .replace(/\b([A-Z])\.\s+/g, '$1_DOT_ ');
  return protectedStr
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/_DOT_/g, '.').trim())
    .filter((s) => s.length >= 18);
}

/**
 * Matches a question/term object against a lesson's narrative_blocks to locate:
 * - exact blockIdx (0-based)
 * - clean blockTitle
 * - fallbackExplanation (1-2 grounded sentences from that narrative block)
 */
export function matchQuestionToNarrativeBlock(lesson, qObj) {
  const blocks = Array.isArray(lesson?.narrative_blocks) ? lesson.narrative_blocks : [];
  if (blocks.length === 0) {
    return {
      blockIdx: 0,
      blockTitle: '',
      fallbackExplanation: stripBlockText(qObj?.explanation || '') || (qObj?.a ? `Correct answer: ${qObj.a}.` : ''),
    };
  }

  const ansStr = stripBlockText(qObj?.a || '').toLowerCase();
  const ansTokens = extractSearchTokens(qObj?.a || '');
  const qTokens = extractSearchTokens(`${qObj?.q || ''} ${qObj?.headline || ''} ${qObj?.explanation || ''}`);

  let bestIdx = 0;
  let bestScore = -1;
  let bestPlain = '';

  blocks.forEach((b, idx) => {
    const plain = stripBlockText(b?.content || b?.text || '');
    const heading = stripBlockText(b?.heading || b?.title || b?.theme || '');
    const hay = `${heading} ${plain}`.toLowerCase();
    let score = 0;

    if (ansStr.length >= 4 && !/^(fact|fallacy)/.test(ansStr) && hay.includes(ansStr)) {
      score += 12;
    }
    for (const tok of ansTokens) {
      if (hay.includes(tok)) score += 4;
    }
    for (const tok of qTokens) {
      if (hay.includes(tok)) score += 1.5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
      bestPlain = plain;
    }
  });

  const matchedBlock = blocks[bestIdx] || blocks[0];
  const blockTitle = cleanBlockTitle(
    matchedBlock?.heading || matchedBlock?.title || matchedBlock?.theme || '',
    bestIdx,
  );

  const existingExp = stripBlockText(qObj?.explanation || '');
  let fallbackExplanation = existingExp;
  if (!fallbackExplanation) {
    const sentences = splitSentences(bestPlain || stripBlockText(matchedBlock?.content || matchedBlock?.text || ''));
    if (sentences.length > 0) {
      let bestSent = sentences[0];
      let bestSentScore = -1;
      for (const s of sentences) {
        const low = s.toLowerCase();
        let sc = 0;
        if (ansStr.length >= 4 && low.includes(ansStr)) sc += 10;
        for (const t of ansTokens) if (low.includes(t)) sc += 3;
        for (const t of qTokens) if (low.includes(t)) sc += 1;
        if (sc > bestSentScore) {
          bestSentScore = sc;
          bestSent = s;
        }
      }
      fallbackExplanation = bestSent.length > 215 ? `${bestSent.slice(0, 212).trim()}…` : bestSent;
    } else if (qObj?.a) {
      fallbackExplanation = `Verified in Lesson: ${qObj.a}.`;
    }
  }

  return { blockIdx: bestIdx, blockTitle, fallbackExplanation };
}

export function resolveNarrativeBlockForQuestion(unitData, qObj) {
  const lessons = Array.isArray(unitData?.lessons) ? unitData.lessons : Array.isArray(unitData?.subtopics) ? unitData.subtopics : [];
  let lessonIdx = typeof qObj?.lessonIdx === 'number' && qObj.lessonIdx >= 0 ? qObj.lessonIdx : -1;

  if (lessonIdx < 0 && qObj?.source && lessons.length > 0) {
    const srcLow = stripBlockText(qObj.source).toLowerCase();
    lessonIdx = lessons.findIndex((l) => {
      const titleLow = stripBlockText(l?.title || '').toLowerCase();
      return titleLow && (titleLow.includes(srcLow) || srcLow.includes(titleLow));
    });
  }
  if (lessonIdx < 0 && lessons.length > 0) {
    lessonIdx = 0;
  }

  const lesson = lessonIdx >= 0 ? lessons[lessonIdx] : null;
  const lessonTitle = stripBlockText(lesson?.title || qObj?.source || (lessonIdx >= 0 ? `Lesson ${lessonIdx + 1}` : ''));
  const matched = matchQuestionToNarrativeBlock(lesson, qObj);

  return {
    lessonIdx,
    lessonTitle,
    blockIdx: matched.blockIdx,
    blockTitle: matched.blockTitle,
    fallbackExplanation: matched.fallbackExplanation,
  };
}

const GAMIFIED_DRAFT_EXCLUDED_IDS = new Set(['the_shoah']);

/**
 * Returns KS2-safe adjacent & pinned unit suggestions for Siege Defense Campaign Draft.
 */
export function getUnitTrackSuggestions(currentUnitId, draftedUnitIds = new Set(), isKs2Context = false) {
  const isKs2 = Boolean(isKs2Context || String(currentUnitId || '').toLowerCase().startsWith('ks2_'));
  const currentMeta = COURSE_LOOKUP.get(currentUnitId);
  const targetTrack = isKs2 ? 'ks2' : currentMeta?.track || 'edexcel_gcse';
  const targetGroup = isKs2 ? 'KS2' : currentMeta?.group || 'GCSE';

  const trackUnits = ARCADE_COURSE_DIRECTORY.filter(
    (c) => c.track === targetTrack && !GAMIFIED_DRAFT_EXCLUDED_IDS.has(c.id),
  );
  const groupUnits = ARCADE_COURSE_DIRECTORY.filter(
    (c) => (isKs2 ? c.group === 'KS2' : c.group === targetGroup) && !GAMIFIED_DRAFT_EXCLUDED_IDS.has(c.id),
  );
  const curIdx = trackUnits.findIndex((c) => c.id === currentUnitId);
  const trackOrderMap = new Map(trackUnits.map((c, idx) => [c.id, idx]));

  const pickedIds = new Set(draftedUnitIds);
  const cards = [];

  const pushCard = (course, role, tag, badge, goldMult, accent) => {
    if (!course || pickedIds.has(course.id) || GAMIFIED_DRAFT_EXCLUDED_IDS.has(course.id)) return false;
    pickedIds.add(course.id);
    cards.push({
      id: course.id,
      title: course.title,
      group: course.group,
      track: course.track,
      role,
      tag,
      badge,
      goldMult,
      accent,
    });
    return true;
  };

  const pinnedIds = readPinnedCourseIds().filter(
    (id) => !GAMIFIED_DRAFT_EXCLUDED_IDS.has(id) && (isKs2 ? String(id).toLowerCase().startsWith('ks2_') : true),
  );
  const pinnedSet = new Set(pinnedIds);

  if (targetGroup === 'GCSE') {
    if (pinnedIds.length > 0) {
      // Strict GCSE Pinned-Course Fence: only offer pinned GCSE courses taught by the school
      for (const pid of pinnedIds) {
        const pCourse = COURSE_LOOKUP.get(pid);
        if (pCourse && pCourse.group === 'GCSE') {
          pushCard(pCourse, 'pinned', '📌 Pinned Paper • 70/30 Mix', '+30% Gold', 1.3, '#f59e0b');
          if (cards.length >= 2) break;
        }
      }
      const dropdownUnits = pinnedIds
        .map((id) => COURSE_LOOKUP.get(id))
        .filter((c) => c && c.group === 'GCSE' && !draftedUnitIds.has(c.id));
      return { cards: cards.slice(0, 2), dropdownUnits };
    }
    // No pinned units set: stay strictly within the same exam board (zero cross-board papers)
    for (const c of trackUnits) {
      if (pushCard(c, 'sibling', '🏛️ Same-Board Paper • 70/30 Mix', '+25% Gold', 1.25, '#38bdf8')) {
        if (cards.length >= 2) break;
      }
    }
    const dropdownUnits = trackUnits.filter((c) => !draftedUnitIds.has(c.id));
    return { cards: cards.slice(0, 2), dropdownUnits };
  }

  // KS3 & KS2: Prior-only spaced retrieval + pinned courses (ZERO untaught Next-Unit bribes!)
  // 1. Immediate prior unit in same track
  if (curIdx > 0) {
    for (let i = curIdx - 1; i >= 0; i--) {
      if (pushCard(trackUnits[i], 'prior', '⏪ Prior Unit • 70/30 Spaced Mix', '+25% Gold', 1.25, '#38bdf8')) break;
    }
  } else {
    const rawCurIdx = ARCADE_COURSE_DIRECTORY.findIndex((c) => c.id === currentUnitId);
    for (let i = rawCurIdx - 1; i >= 0; i--) {
      const cand = ARCADE_COURSE_DIRECTORY[i];
      if (
        cand.track === targetTrack &&
        pushCard(cand, 'prior', '⏪ Prior Unit • 70/30 Spaced Mix', '+25% Gold', 1.25, '#38bdf8')
      ) {
        break;
      }
    }
  }

  // 2. Pinned course in same group (KS2-fenced)
  for (const pid of pinnedIds) {
    const pCourse = COURSE_LOOKUP.get(pid);
    if (pCourse && (isKs2 ? pCourse.group === 'KS2' : pCourse.group === targetGroup)) {
      if (pushCard(pCourse, 'pinned', '📌 Pinned Course • 70/30 Mix', '+30% Gold', 1.3, '#f59e0b')) {
        break;
      }
    }
  }

  // 3. Fallback to an earlier prior unit in the same track if fewer than 2 cards exist
  if (cards.length < 2 && curIdx > 1) {
    for (let i = curIdx - 1; i >= 0; i--) {
      if (pushCard(trackUnits[i], 'prior', '⏪ Earlier Unit • 70/30 Mix', '+25% Gold', 1.25, '#38bdf8')) {
        if (cards.length >= 2) break;
      }
    }
  }

  // Dropdown prioritizes pinned & prior units in same track/group
  const dropdownUnits = groupUnits
    .filter((c) => !draftedUnitIds.has(c.id))
    .sort((a, b) => {
      const aPin = pinnedSet.has(a.id) ? 0 : 1;
      const bPin = pinnedSet.has(b.id) ? 0 : 1;
      if (aPin !== bPin) return aPin - bPin;
      const aIdx = trackOrderMap.has(a.id) ? trackOrderMap.get(a.id) : 999;
      const bIdx = trackOrderMap.has(b.id) ? trackOrderMap.get(b.id) : 999;
      const aPrior = curIdx >= 0 && aIdx < curIdx ? 0 : 1;
      const bPrior = curIdx >= 0 && bIdx < curIdx ? 0 : 1;
      if (aPrior !== bPrior) return aPrior - bPrior;
      const aTrack = a.track === targetTrack ? 0 : 1;
      const bTrack = b.track === targetTrack ? 0 : 1;
      return aTrack - bTrack;
    });

  return { cards: cards.slice(0, 2), dropdownUnits };
}

function localShuffle(arr) {
  const copy = [...(arr || [])];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Seeds weak spots (previously missed questions from storage.js) at the END of the array
 * because Siege Defense, 60s Boss Sprint, and Timeline Blitz draw via `.pop()`.
 */
export function prioritizeDeckWithWeakSpots(pool, unitId, maxPriority = 8) {
  const list = Array.isArray(pool) ? pool : [];
  if (list.length <= 1) return [...list];

  const weakList = getWeakSpots(unitId || null);
  if (!weakList.length) return localShuffle(list);

  const weakIds = new Map();
  const weakQuestions = new Map();
  weakList.forEach((w, idx) => {
    if (w.id) weakIds.set(w.id, idx);
    if (w.q) weakQuestions.set(stripBlockText(w.q).toLowerCase(), idx);
  });

  const dueWeak = [];
  const fresh = [];

  for (const item of list) {
    const qKey = stripBlockText(item?.q || '').toLowerCase();
    const rankById = item?.id && weakIds.has(item.id) ? weakIds.get(item.id) : null;
    const rankByQ = qKey && weakQuestions.has(qKey) ? weakQuestions.get(qKey) : null;
    const rank = rankById !== null ? rankById : rankByQ;
    if (rank !== null) {
      dueWeak.push({ item, rank });
    } else {
      fresh.push(item);
    }
  }

  dueWeak.sort((a, b) => a.rank - b.rank);
  const priorityItems = dueWeak.slice(0, maxPriority).map((x) => x.item);
  const overflowWeak = dueWeak.slice(maxPriority).map((x) => x.item);

  // Reverse priorityItems so highest-priority weak spot is at the very end for `.pop()`
  return [...localShuffle([...fresh, ...overflowWeak]), ...priorityItems.reverse()];
}

/**
 * Computes unit mastery telemetry for the Games Hub header strip.
 */
export function getUnitHubTelemetry(unitId, pools) {
  const sprintPool = Array.isArray(pools?.sprintPool) ? pools.sprintPool : [];
  const masteryMap = state.mastery || {};
  let masteredCount = 0;

  for (const q of sprintPool) {
    const m = q?.id ? masteryMap[q.id] : null;
    if (m && (m.status === 'mastered' || m.status === 'secured')) {
      masteredCount += 1;
    }
  }

  const weakSpots = getWeakSpots(unitId || null);
  const lessonsList = Array.isArray(pools?.lessonsList) ? pools.lessonsList : [];

  let weakestLesson = null;
  if (weakSpots.length > 0 && lessonsList.length > 0) {
    const countsByIdx = new Map();
    for (const w of weakSpots) {
      const src = stripBlockText(w?.source || '').toLowerCase();
      if (!src) continue;
      const match = lessonsList.find((l) => {
        const lt = stripBlockText(l?.title || '').toLowerCase();
        return lt && (lt.includes(src) || src.includes(lt));
      });
      if (match) {
        countsByIdx.set(match.index, (countsByIdx.get(match.index) || 0) + (w.missCount || 1));
      }
    }
    let bestIdx = -1;
    let bestCount = 0;
    for (const [idx, cnt] of countsByIdx.entries()) {
      if (cnt > bestCount) {
        bestCount = cnt;
        bestIdx = idx;
      }
    }
    if (bestIdx >= 0) {
      const lessonMeta = lessonsList.find((l) => l.index === bestIdx);
      weakestLesson = {
        lessonIdx: bestIdx,
        title: lessonMeta?.title || `Lesson ${bestIdx + 1}`,
        count: bestCount,
      };
    }
  }

  return {
    totalQuestions: sprintPool.length,
    masteredCount,
    weakSpots,
    weakestLesson,
  };
}

/**
 * Normalizes a missed question or myth card for the Top-5 Debrief & Quick-Drill.
 */
export function normalizeMissedFact(qObj, unitId, unitData = null, unitTitle = '') {
  const resolved = unitData
    ? resolveNarrativeBlockForQuestion(unitData, qObj)
    : {
        lessonIdx: typeof qObj?.lessonIdx === 'number' ? qObj.lessonIdx : -1,
        lessonTitle: stripBlockText(qObj?.source || ''),
        blockIdx: typeof qObj?.blockIdx === 'number' ? qObj.blockIdx : 0,
        blockTitle: stripBlockText(qObj?.blockTitle || ''),
        fallbackExplanation: stripBlockText(qObj?.explanation || ''),
      };

  const lessonIdx =
    typeof qObj?.lessonIdx === 'number' && qObj.lessonIdx >= 0
      ? qObj.lessonIdx
      : resolved.lessonIdx;
  const blockIdx =
    typeof qObj?.blockIdx === 'number' && qObj.blockIdx >= 0
      ? qObj.blockIdx
      : resolved.blockIdx;
  const blockTitle = stripBlockText(qObj?.blockTitle || resolved.blockTitle || '');
  const explanation =
    stripBlockText(qObj?.explanation || '') ||
    resolved.fallbackExplanation ||
    `Verified answer: ${stripBlockText(qObj?.a || '')}.`;

  const options =
    Array.isArray(qObj?.options) && qObj.options.length >= 2
      ? qObj.options.map((o) => stripBlockText(o)).filter(Boolean)
      : [];

  return {
    id: qObj?.id || `${unitId || 'unit'}_${Date.now()}`,
    q: stripBlockText(qObj?.q || qObj?.headline || ''),
    a: stripBlockText(qObj?.a || ''),
    options,
    explanation,
    unitId: qObj?.unitId || unitId || '',
    unitTitle: stripBlockText(qObj?.unitTitle || unitTitle || COURSE_LOOKUP.get(unitId)?.title || ''),
    lessonIdx,
    lessonTitle: stripBlockText(qObj?.source || resolved.lessonTitle || ''),
    blockIdx,
    blockTitle,
    tier: qObj?.tier || 2,
    missCount: qObj?.missCount || 1,
  };
}

function getRankedTopMistakes(missedItems) {
  return [...(missedItems || [])]
    .sort((a, b) => (b.missCount || 1) - (a.missCount || 1) || (b.tier || 2) - (a.tier || 2))
    .slice(0, 5);
}

/**
 * Renders the shared Top-5 Missed Questions Debrief card with "Why" explanations,
 * Lesson Narrative Block Jump Links, and Quick-Drill trigger.
 */
export function renderTopMissedDebriefHTML(missedItems, options = {}) {
  const top = getRankedTopMistakes(missedItems);
  if (top.length === 0) {
    if (options.showZeroState === false) return '';
    return `
      <div class="hh-debrief-card is-perfect">
        <div class="hh-debrief-head">
          <strong>✨ Zero Mistakes This Run — Rock-Solid Recall!</strong>
          <span>Every question answered cleanly without a single slip.</span>
        </div>
      </div>
    `;
  }

  const hasDrillable = top.some((m) => Array.isArray(m.options) && m.options.length >= 2);
  const showUnit = Boolean(options.showUnitBadge);

  return `
    <div class="hh-debrief-card">
      <div class="hh-debrief-head">
        <strong>🧠 Top ${top.length} ${top.length === 1 ? 'Question' : 'Questions'} to Lock In</strong>
        <span>Review why each answer is right, jump straight into the lesson text, or quick-drill them now.</span>
      </div>
      <div class="hh-debrief-list">
        ${top
          .map((item, idx) => {
            const hasLessonLink = typeof item.lessonIdx === 'number' && item.lessonIdx >= 0 && item.unitId;
            const jumpLabel = hasLessonLink
              ? `📖 Relearn in Lesson ${item.lessonIdx + 1}${item.blockTitle ? ` · ${item.blockTitle}` : ''} →`
              : '';
            return `
              <div class="hh-debrief-item">
                <div class="hh-debrief-q-row">
                  <span class="hh-debrief-num">${idx + 1}</span>
                  <div class="hh-debrief-q-body">
                    ${showUnit && item.unitTitle ? `<span class="hh-debrief-unit-pill">${escHtml(item.unitTitle)}</span>` : ''}
                    <div class="hh-debrief-q">${escHtml(item.q)}</div>
                  </div>
                </div>
                <div class="hh-debrief-ans">✅ Correct answer: <strong>${escHtml(item.a)}</strong></div>
                <div class="hh-debrief-why">💡 <strong>Why:</strong> ${escHtml(item.explanation)}</div>
                ${
                  hasLessonLink
                    ? `<button type="button" class="hh-debrief-jump-btn" data-jump-unit="${escHtml(item.unitId)}" data-jump-lesson="${item.lessonIdx}" data-jump-block="${typeof item.blockIdx === 'number' && item.blockIdx >= 0 ? item.blockIdx : 0}">${escHtml(jumpLabel)}</button>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      </div>
      ${
        hasDrillable
          ? `
        <div class="hh-debrief-actions">
          <button type="button" class="hh-debrief-drill-btn" data-action="start-quick-drill">
            🎯 Quick-Drill These ${top.length} ${top.length === 1 ? 'Mistake' : 'Mistakes'}
          </button>
        </div>
        <div class="hh-debrief-drill-stage" hidden></div>
      `
          : ''
      }
    </div>
  `;
}

/**
 * Wires Narrative-Block Jump Links & Inline Quick-Drill inside any debrief container.
 */
export function wireTopMissedDebriefHandlers(containerEl, missedItems) {
  if (!containerEl) return;
  const top = getRankedTopMistakes(missedItems);

  containerEl.querySelectorAll('.hh-debrief-jump-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetUnit = btn.dataset.jumpUnit;
      const lessonIdx = parseInt(btn.dataset.jumpLesson || '0', 10);
      const blockIdx = parseInt(btn.dataset.jumpBlock || '0', 10);
      if (typeof window.jumpToLessonNarrativeBlock === 'function') {
        window.jumpToLessonNarrativeBlock(targetUnit, isNaN(lessonIdx) ? 0 : lessonIdx, isNaN(blockIdx) ? 0 : blockIdx);
      } else if (typeof window.switchView === 'function') {
        window.cleanupArcadeZone?.();
        window.switchView('lessons', targetUnit, false, {
          lessonIndex: isNaN(lessonIdx) ? 0 : lessonIdx,
          blockIndex: isNaN(blockIdx) ? 0 : blockIdx,
        });
      }
    });
  });

  const drillBtn = containerEl.querySelector('[data-action="start-quick-drill"]');
  const drillStage = containerEl.querySelector('.hh-debrief-drill-stage');
  if (!drillBtn || !drillStage) return;

  const drillable = top.filter((m) => Array.isArray(m.options) && m.options.length >= 2);
  if (drillable.length === 0) return;

  const isKs2 = isKs2ActiveContext(drillable[0]?.unitId);
  let activePool = drillable;
  let calSession = createCalibrationSession(isKs2);
  let drillIdx = 0;
  let drillHits = 0;
  let locked = false;

  const renderDrillComplete = () => {
    const calSummary = calSession ? calSession.getSummary() : null;
    const trapPractice = calSession ? calSession.getTrapPracticeItems() : [];
    const mirrorHtml = calSummary
      ? renderCalibrationMirrorHTML({
          summary: calSummary,
          isKs2,
          compact: true,
          trapReplayBtnId: trapPractice.length > 0 ? 'hh-drill-traps-btn' : '',
        })
      : '';

    drillStage.innerHTML = `
      <div class="hh-drill-complete" style="flex-direction:column;align-items:stretch;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <strong>🎯 Quick-Drill Complete: ${drillHits}/${activePool.length} Locked In!</strong>
          <button type="button" class="hh-debrief-drill-btn" id="hh-drill-restart-btn" style="padding:7px 14px;font-size:0.78rem;">
            ↺ Drill Again
          </button>
        </div>
        ${mirrorHtml}
      </div>
    `;
    drillStage.querySelector('#hh-drill-restart-btn')?.addEventListener('click', () => {
      activePool = drillable;
      calSession = createCalibrationSession(isKs2);
      drillIdx = 0;
      drillHits = 0;
      locked = false;
      renderDrillStep();
    });
    drillStage.querySelector('#hh-drill-traps-btn')?.addEventListener('click', () => {
      if (trapPractice.length === 0) return;
      activePool = trapPractice.map((t) => ({
        ...t,
        options: Array.isArray(t.options) && t.options.length >= 2 ? t.options : [t.a],
      }));
      calSession = createCalibrationSession(isKs2);
      drillIdx = 0;
      drillHits = 0;
      locked = false;
      renderDrillStep();
    });
  };

  const renderDrillStep = () => {
    if (drillIdx >= activePool.length) {
      renderDrillComplete();
      return;
    }
    locked = false;
    let pendingIdx = null;
    const item = activePool[drillIdx];
    const opts = localShuffle(item.options);
    const calEnabled = isCalibrationEnabled();

    drillStage.hidden = false;
    drillStage.innerHTML = `
      <div class="hh-drill-box">
        <div class="hh-drill-meta" style="align-items:center;flex-wrap:wrap;gap:6px;">
          <span>🎯 ${isKs2 ? 'Question' : 'Mistake'} ${drillIdx + 1} of ${activePool.length}</span>
          <div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${renderCalibrationToggleHTML({
              enabled: calEnabled,
              isKs2,
              id: 'hh-drill-cal-toggle',
              compact: true,
            })}
            <span>Locked in: ${drillHits}</span>
          </div>
        </div>
        <div class="hh-drill-q">${escHtml(item.q)}</div>
        <div class="hh-drill-opts">
          ${opts
            .map(
              (o, i) => `<button type="button" class="hh-drill-opt" data-opt-idx="${i}" aria-pressed="false">${escHtml(o)}</button>`,
            )
            .join('')}
        </div>
        <div class="hh-cal-slot" id="hh-drill-cal-slot">${
          calEnabled ? renderConfidenceBarHTML({ isKs2, hasSelection: false, compact: true }) : ''
        }</div>
        <div class="hh-drill-fb" aria-live="polite"></div>
      </div>
    `;

    const calSlot = drillStage.querySelector('#hh-drill-cal-slot');
    const fbEl = drillStage.querySelector('.hh-drill-fb');
    const btns = drillStage.querySelectorAll('.hh-drill-opt');
    const toggleBtn = drillStage.querySelector('#hh-drill-cal-toggle');

    const gradeDrillSelection = (chosenIdx, confidence = null) => {
      if (locked) return;
      locked = true;
      const chosen = opts[chosenIdx] || '';
      const isCorrect = chosen.toLowerCase() === item.a.toLowerCase();

      recordQuestionResult(item.id, isCorrect, item, item.unitId, { confidence });
      const outcome = calSession.record({
        id: item.id,
        unitId: item.unitId,
        q: item.q,
        a: item.a,
        options: item.options,
        source: item.source,
        explanation: item.explanation,
        chosen,
        confidence,
        isCorrect,
      });

      if (calSlot) calSlot.innerHTML = '';

      btns.forEach((optBtn, j) => {
        optBtn.disabled = true;
        optBtn.classList.remove('hh-cal-option-pending');
        if (opts[j].toLowerCase() === item.a.toLowerCase()) optBtn.classList.add('is-right');
        else if (j === chosenIdx && !isCorrect) optBtn.classList.add('is-wrong');
      });

      if (isCorrect) drillHits += 1;

      if (fbEl) {
        const fbContent =
          outcome && !outcome.uncalibrated
            ? renderCalibrationFeedbackHTML({
                outcome,
                chosen,
                correctAnswer: item.a,
                explanation: item.explanation,
                isKs2,
                compact: true,
              })
            : `
              <div style="color:${isCorrect ? '#4ade80' : '#fca5a5'};font-weight:800;margin-bottom:4px;">
                ${isCorrect ? '✅ Locked in!' : `❌ Answer: ${escHtml(item.a)}`}
              </div>
              <div style="color:#cbd5e1;font-size:0.76rem;line-height:1.4;margin-bottom:8px;">
                ${escHtml(item.explanation)}
              </div>
            `;

        fbEl.innerHTML = `
          ${fbContent}
          <button type="button" class="hh-debrief-drill-btn" id="hh-drill-next-btn" style="margin-top:8px;padding:6px 14px;font-size:0.76rem;">
            ${drillIdx + 1 >= activePool.length ? 'Finish Drill →' : 'Next Question →'}
          </button>
        `;
        fbEl.querySelector('#hh-drill-next-btn')?.addEventListener('click', () => {
          drillIdx += 1;
          renderDrillStep();
        });
      }
    };

    const bindDrillCalBar = () => {
      if (!calSlot) return;
      calSlot.querySelectorAll('.hh-cal-btn[data-confidence]').forEach((cBtn) => {
        cBtn.addEventListener('click', () => {
          if (locked || pendingIdx === null) return;
          gradeDrillSelection(pendingIdx, cBtn.dataset.confidence);
        });
      });
    };

    toggleBtn?.addEventListener('click', () => {
      if (locked) return;
      const nextVal = !isCalibrationEnabled();
      setCalibrationEnabled(nextVal);
      toggleBtn.setAttribute('aria-checked', nextVal ? 'true' : 'false');
      toggleBtn.classList.toggle('is-on', nextVal);
      toggleBtn.classList.toggle('is-off', !nextVal);
      const sEl = toggleBtn.querySelector('strong');
      if (sEl) sEl.textContent = nextVal ? 'On' : 'Off';

      if (!nextVal) {
        if (calSlot) calSlot.innerHTML = '';
        if (pendingIdx !== null) {
          gradeDrillSelection(pendingIdx, null);
        }
      } else if (calSlot) {
        calSlot.innerHTML = renderConfidenceBarHTML({
          isKs2,
          hasSelection: pendingIdx !== null,
          compact: true,
        });
        bindDrillCalBar();
      }
    });

    btns.forEach((b) => {
      b.addEventListener('click', () => {
        if (locked) return;
        const chosenIdx = parseInt(b.dataset.optIdx || '0', 10);
        if (!isCalibrationEnabled()) {
          gradeDrillSelection(chosenIdx, null);
          return;
        }
        pendingIdx = chosenIdx;
        btns.forEach((optBtn) => {
          const isThis = optBtn === b;
          optBtn.classList.toggle('hh-cal-option-pending', isThis);
          optBtn.setAttribute('aria-pressed', isThis ? 'true' : 'false');
        });
        if (calSlot) {
          calSlot.innerHTML = renderConfidenceBarHTML({
            isKs2,
            hasSelection: true,
            compact: true,
          });
          bindDrillCalBar();
        }
      });
    });
  };

  drillBtn.addEventListener('click', () => {
    drillBtn.hidden = true;
    drillIdx = 0;
    drillHits = 0;
    renderDrillStep();
  });
}
