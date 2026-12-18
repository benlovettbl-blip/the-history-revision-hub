/**
 * Universal Revision Arcade — Curriculum Data Adapter (Core 5 Engine)
 * Dynamically extracts clean, unambiguous, zero-truncation pools for the Core 5 Arcade Games
 * across all KS2, KS3, Edexcel, AQA & OCR units (including BC/BCE & Early AD chronologies).
 */

import { generateQuestionId } from '../storage.js';
import { getAssetUrl } from '../engine/assets.js';
import { matchQuestionToNarrativeBlock } from './arcade_learning_hub.js';
import { analyzeSpellingTerm, validateSpellingWord } from './games/lexicon_forge_engine.js';

const MONTH_OFFSETS = {
  jan: 0.01,
  feb: 0.02,
  mar: 0.03,
  apr: 0.04,
  may: 0.05,
  jun: 0.06,
  jul: 0.07,
  aug: 0.08,
  sep: 0.09,
  sept: 0.09,
  oct: 0.1,
  nov: 0.11,
  dec: 0.12,
};

export function stripCleanText(raw) {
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
    .replace(/&bull;/g, '•')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanLessonTitle(rawTitle, fallbackIndex = 0) {
  const clean = stripCleanText(rawTitle || `Enquiry ${fallbackIndex + 1}`);
  return (
    clean
      .replace(/^(?:Key\s*Topic\s*\d+(?:\.\d+)?|KT\s*\d+\.\d+|Topic\s*\d+\.\d+|Enquiry\s*\d+|Lesson\s*\d+)\s*[:\-–—]\s*/i, '')
      .trim() || clean
  );
}

export function shuffleList(arr) {
  const copy = [...(arr || [])];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Strips parenthetical translations/dates ("Lebensborn (Spring of Life)" -> "Lebensborn",
 * "The Enabling Act (1933)" -> "Enabling Act") so Arcade blocks, tiles, and letter slots stay punchy.
 */
export function extractCoreKeyword(rawTerm, stripLeadingArticle = true) {
  if (!rawTerm) return '';
  let t = stripCleanText(rawTerm);
  // If formatted like "DAP (German Workers' Party)" where before-paren is a tiny 2-4 char acronym,
  // keep the short acronym for Tetris, or allow caller to choose.
  const withoutParen = t.replace(/\s*\([^)]*\)/g, '').trim();
  if (withoutParen.length >= 2) {
    t = withoutParen;
  }
  // Remove surrounding or unmatched stray quotes
  t = t.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  if (stripLeadingArticle) {
    t = t.replace(/^(?:The|A|An)\s+/i, '').trim();
    t = t.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  }
  const dq = (t.match(/"/g) || []).length;
  if (dq % 2 === 1) t = t.replace(/"/g, '').trim();
  return t;
}

export function formatHistoricalYearDisplay(baseYear) {
  const num = Math.round(Number(baseYear) || 0);
  if (num < 0) {
    return `${Math.abs(num).toLocaleString('en-GB')} BC`;
  }
  if (num > 0 && num < 400) {
    return `${num} AD`;
  }
  return String(num);
}

export function parseHistoricalDate(rawDate) {
  if (!rawDate) return null;
  const text = stripCleanText(rawDate);
  if (!text) return null;

  // Reject ordinal-only century strings ("8th Century BC", "19th Century") with no exact year
  if (/^\s*(?:early|mid|late|trad\.?|c\.?)?\s*\d{1,2}(?:st|nd|rd|th)\s+century(?:\s+(?:BC|B\.C\.|BCE|B\.C\.E\.|AD|A\.D\.|CE|C\.E\.))?\s*$/i.test(text)) {
    return null;
  }

  let baseYear = null;
  const isBC = /\b(?:BC|B\.C\.|BCE|B\.C\.E\.)\b/i.test(text);
  const isExplicitAD = /\b(?:AD|A\.D\.|CE|C\.E\.)\b/i.test(text);

  if (isBC) {
    const rangeMatch = text.match(
      /(\d{1,3}(?:,\d{3})+|\d{1,4})\s*[–\-—]\s*(?:\d{1,3}(?:,\d{3})+|\d{1,4})\s*(?:BC|B\.C\.|BCE|B\.C\.E\.)\b/i,
    );
    const singleMatch = text.match(/(\d{1,3}(?:,\d{3})+|\d{1,4})\s*(?:BC|B\.C\.|BCE|B\.C\.E\.)\b/i);
    const rawNum = rangeMatch?.[1] || singleMatch?.[1];
    if (!rawNum) return null;
    const yearAbs = parseInt(rawNum.replace(/,/g, ''), 10);
    if (isNaN(yearAbs) || yearAbs < 1 || yearAbs > 2000000) return null;
    baseYear = -yearAbs;
  } else if (isExplicitAD) {
    const preMatch = text.match(/\b(?:AD|A\.D\.|CE|C\.E\.)\s*(\d{1,4})\b/i);
    const postMatch = text.match(/(\d{1,4})\s*(?:AD|A\.D\.|CE|C\.E\.)\b/i);
    const rawNum = preMatch?.[1] || postMatch?.[1];
    if (!rawNum) return null;
    baseYear = parseInt(rawNum, 10);
    if (isNaN(baseYear) || baseYear < 1 || baseYear > 2035) return null;
  } else {
    // Prioritize 4-digit years (1000–2035) first so "Salvarsan 606 (1906–1909)" parses 1906, not 606!
    const fourDigitMatch = text.match(/(?:\bc\.?\s*|\b)(1\d{3}|20\d{2})\b/i);
    const threeDigitC = text.match(/\bc\.?\s*([4-9]\d{2})\b/i);
    const threeDigitBare = text.match(/\b([4-9]\d{2})\b/);
    const chosen =
      fourDigitMatch?.[1] ||
      threeDigitC?.[1] ||
      (/^\s*(?:c\.?\s*)?[4-9]\d{2}(?:\s*[–\-—]\s*\d{2,4})?\s*$|\([4-9]\d{2}\)|\b(?:in|by|from|around|circa)\s+[4-9]\d{2}\b/i.test(text)
        ? threeDigitBare?.[1]
        : null);
    if (!chosen) return null;
    baseYear = parseInt(chosen, 10);
    if (isNaN(baseYear) || baseYear < 400 || baseYear > 2035) return null;
  }

  let offset = 0;
  const monthMatch = text
    .toLowerCase()
    .match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sept|sep|oct|nov|dec)[a-z]*\b/);
  if (monthMatch && MONTH_OFFSETS[monthMatch[1]]) {
    offset += MONTH_OFFSETS[monthMatch[1]];
    const dayMatch = text.match(
      /\b([1-2]?\d|3[01])\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
    );
    if (dayMatch) {
      offset += parseInt(dayMatch[1], 10) * 0.00025;
    }
  }

  return {
    numeric: Number((baseYear + offset).toFixed(5)),
    baseYear,
    isBC: baseYear < 0,
    display: formatHistoricalYearDisplay(baseYear),
  };
}

export function maskDatesInText(text) {
  if (!text) return '';
  const numTok = '(?:\\d{1,3}(?:,\\d{3})+|\\d{1,4})';
  const monthTok =
    '(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\\.?';
  const eraBc = '(?:BC|B\\.C\\.|BCE|B\\.C\\.E\\.)';
  const eraAd = '(?:AD|A\\.D\\.|CE|C\\.E\\.)';

  let out = stripCleanText(text)
    // Remove parenthetical BC/AD/standard dates & ranges like (1348), (c. 460 BC), (c.1250–1500), (43 AD)
    .replace(
      new RegExp(
        `\\(\\s*(?:Trad\\.?\\s*)?(?:c\\.?\\s*)?(?:${eraAd}\\s+)?(?:(?:\\d{1,2}\\s+)?${monthTok}\\s+)?${numTok}(?:\\s*[–\\-—]\\s*${numTok})?(?:\\s*(?:${eraBc}|${eraAd}))?\\s*\\)`,
        'gi',
      ),
      '',
    )
    // Remove prepositional full month + year (including BC/AD) like "On 15 June 1215," or "In October 539 BC,"
    .replace(
      new RegExp(
        `\\b(?:On|In|During|By|From|After|Before|Since|Trad\\.?)\\s+(?:c\\.?\\s*)?(?:\\d{1,2}\\s+)?${monthTok}\\s+${numTok}(?:\\s*(?:${eraBc}|${eraAd}))?\\s*,?\\s*`,
        'gi',
      ),
      '',
    )
    // Remove standalone month + year like "29 Oct 539 BC", "21 April 753 BC", "September 1939"
    .replace(
      new RegExp(
        `\\b(?:\\d{1,2}\\s+)?${monthTok}\\s+${numTok}(?:\\s*(?:${eraBc}|${eraAd}))?\\b`,
        'gi',
      ),
      '',
    )
    // Remove BC/BCE ranges and single BC/BCE dates (including c. 850,000–10,000 BC, c460 BC)
    .replace(
      new RegExp(
        `(?:\\b(?:In|By|During|After|Before|Since|From|Trad\\.?)\\s+)?(?:\\bc\\.?\\s*)?${numTok}(?:\\s*[–\\-—]\\s*${numTok})?\\s*${eraBc}\\b\\s*,?`,
        'gi',
      ),
      '',
    )
    // Remove explicit AD/CE dates ("AD 43", "in 43 AD", "43–84 AD")
    .replace(
      new RegExp(
        `(?:\\b(?:In|By|During|After|Before|Since|From)\\s+)?(?:\\b${eraAd}\\s*${numTok}(?:\\s*[–\\-—]\\s*${numTok})?|${numTok}(?:\\s*[–\\-—]\\s*${numTok})?\\s*${eraAd})\\b\\s*,?`,
        'gi',
      ),
      '',
    )
    // Remove year ranges like 1914–1918 or c.1250–1500
    .replace(/(?:\bc\.?\s*|\b)(?:1\d{3}|20\d{2})\s*[–\-—]\s*(?:1\d{3}|20\d{2}|\d{2})\b/gi, '')
    // Remove leading/inline prepositional years like "In 1066, " or "in c1250"
    .replace(/\b(?:In|By|During|After|Before|Since|From)\s+(?:c\.?\s*)?(?:1\d{3}|20\d{2}|[4-9]\d{2})\s*,?\s*/gi, '')
    // Remove any remaining standalone 4-digit years (1000–2029) or c1250 style tokens
    .replace(/(?:\bc\.?\s*|\b)(?:1\d{3}|20[0-2]\d)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/^[,;:\-–—\s]+/, '')
    .trim();

  if (out.length > 0) {
    out = out.charAt(0).toUpperCase() + out.slice(1);
  }
  return out;
}

/**
 * Extracts ONE complete, grammatically intact sentence (ZERO mid-word or mid-sentence chopping!).
 */
export function extractCompleteSentence(rawText) {
  const clean = maskDatesInText(rawText);
  if (!clean) return '';
  const protectedStr = clean
    .replace(/(\d)\.(\d)/g, '$1_DOT_$2')
    .replace(/\b(c|ca|Dr|Prof|St|Mr|Mrs|Gen|Lt|Col|Capt|Sgt|No|Nr|Cmd|Vol|e\.g|i\.e|vs)\.\s+/gi, '$1_DOT_ ')
    .replace(/\b([A-Z])\.\s+/g, '$1_DOT_ ');

  const match = protectedStr.match(/^([^.!?]+[.!?])/);
  if (match) {
    return match[1].replace(/_DOT_/g, '.').trim();
  }
  return clean.endsWith('.') ? clean : `${clean}.`;
}

/**
 * Cleans lesson title for Timeline Blitz so it NEVER leaks years like "(1348)" or "(1381)" or ": How did..."!
 */
function cleanSpoilerFreeTopic(lessonTitle) {
  const withoutQuestion = String(lessonTitle || '').split(':')[0];
  return maskDatesInText(withoutQuestion).replace(/[?]+$/, '').trim() || 'Historical Turning Point';
}

export function maskTermInClue(clue, rawTerm, coreTerm = '') {
  if (!clue) return '';
  let out = stripCleanText(clue);
  const targets = [rawTerm, coreTerm].filter(Boolean);
  targets.forEach((t) => {
    const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (escaped.length >= 3) {
      out = out.replace(new RegExp(escaped, 'gi'), '[REDACTED]');
    }
    t.split(/[\s\-()]+/)
      .filter((w) => w.length >= 5 && !/^(party|act|law|war|group|system|theory|court)$/i.test(w))
      .forEach((word) => {
        const wEsc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(`\\b${wEsc}\\b`, 'gi'), '[REDACTED]');
      });
  });
  return out;
}

function isQuestionOrVagueHeading(title) {
  if (!title) return true;
  const t = title.trim();
  if (t.endsWith('?')) return true;
  if (/^(?:How|Why|What|Were|Did|Was|Who|Which|To what extent)\b/i.test(t)) return true;
  if (/^(?:Overview|Introduction|Summary|Conclusion|Key Event)$/i.test(t)) return true;
  return false;
}

function classifyVocabCategory(term = '', def = '') {
  const t = String(term || '');
  const d = String(def || '');
  const td = `${t} ${d}`;
  if (
    !/^(?:the |a |an )?(?:act|treaty|law|group|army|party|force|battalion|system|policy|battle|war|movement|league|union|council|court)\b/i.test(
      d,
    ) &&
    (/^(?:the |a |an )?(?:british |german |french |american |russian |soviet |roman |greek |egyptian |tudor |elizabethan |norman |anglo-saxon |medieval |english |scottish |spanish |persian |macedonian |nazi |royal |chief |senior |first |last )?(?:king|queen|lord|lady|general|field marshal|prime minister|president|chancellor|emperor|empress|pharaoh|tsar|duke|earl|baron|archbishop|bishop|pope|cardinal|minister|secretary of state|physician|surgeon|doctor|scientist|inventor|explorer|activist|leader|politician|monarch|ruler|commander|historian|writer|reformer|statesman|soldier|nurse|admiral|colonel|captain|philosopher|prophet|caliph|sultan|chief|mayor|mp|playwright|architect)\b/i.test(
      d,
    ) ||
      /\bwho (?:led|founded|ruled|invented|discovered|launched|proposed|demanded|ordered|signed|created|wrote|fought|served|became|was appointed|built|introduced|campaigned|opposed)\b/i.test(
        d,
      ))
  ) {
    return 'person';
  }
  if (
    /\b(?:act|treaty|law|charter|bill|code|edict|decree|statute|agreement|pact|declaration|petition|amendment|settlement|concordat|constitution|plan)\b/i.test(
      t,
    ) ||
    /^(?:the |a |an )?(?:\d{4}\s+)?(?:act|treaty|law|charter|bill|code|edict|decree|statute|agreement|pact|declaration|petition|amendment|settlement|concordat|constitution)\b/i.test(
      d,
    )
  ) {
    return 'law_treaty';
  }
  if (
    /\b(?:army|force|forces|battalion|battalions|party|league|union|parliament|council|court|movement|empire|church|order|society|company|committee|police|gestapo|regiment|squadron|fleet|alliance|coalition|organisation|organization|ministry|corps|brigade|division|government|senate|cabinet)\b/i.test(
      t,
    ) ||
    /^(?:the |a |an )?(?:specially formed |secret |paramilitary |military |political |revolutionary |imperial )?(?:army|force|forces|battalion|battalions|party|league|union|parliament|council|court|movement|empire|church|order|society|company|committee|police|regiment|squadron|fleet|alliance|coalition|organisation|organization|ministry|corps|brigade|division|government|senate|cabinet)\b/i.test(
      d,
    )
  ) {
    return 'group_org';
  }
  if (
    /\b(?:battle|war|revolt|rebellion|uprising|crisis|massacre|siege|raid|trail|front|route|camp|ghetto|prison|castle|palace|city|region|territory|march|strike|putsch|night|incident|affair|conference|congress|voyage|expedition)\b/i.test(
      td,
    )
  ) {
    return 'event_place';
  }
  return 'concept';
}

function formatPersonPrompt(cleanShortDef) {
  const stem = String(cleanShortDef || '').replace(/[.?!]+$/, '').trim();
  if (!stem) return 'Identify this historical figure:';
  if (/^(?:the|a|an)\s+/i.test(stem)) {
    return `Who was ${stem.charAt(0).toLowerCase() + stem.slice(1)}?`;
  }
  if (/^(?:led|fought|wrote|created|invented|built|signed|founded|campaigned|opposed|served|became|ruled)\b/i.test(stem)) {
    return `Who ${stem.charAt(0).toLowerCase() + stem.slice(1)}?`;
  }
  const keepCap = /^(?:British|German|French|American|Russian|Soviet|Roman|Greek|Egyptian|Tudor|Elizabethan|Norman|Anglo-Saxon|Medieval|English|Scottish|Spanish|Persian|Macedonian|Nazi|US|UK|Prime|President|King|Queen|Lord|Lady|Field|Secretary)\b/.test(
    stem,
  );
  const body = keepCap ? stem : stem.charAt(0).toLowerCase() + stem.slice(1);
  return `Who was the ${body}?`;
}

function normalizeLessonQuizItem(rawQ, unitId, lessonTitle) {
  const qText = stripCleanText(rawQ.question || rawQ.q || '');
  if (!qText || qText === 'Who is this historical figure?') return null;

  let options = Array.isArray(rawQ.options)
    ? rawQ.options.map((o) => stripCleanText(o)).filter(Boolean)
    : [];
  let correctText = '';

  const rawAns = rawQ.answer !== undefined ? rawQ.answer : rawQ.a;
  if (typeof rawAns === 'number' && options[rawAns]) {
    correctText = options[rawAns];
  } else if (typeof rawAns === 'string') {
    correctText = stripCleanText(rawAns);
    if (options.length === 0 && Array.isArray(rawQ.distractors)) {
      options = shuffleList([
        correctText,
        ...rawQ.distractors.map((d) => stripCleanText(d)).filter(Boolean),
      ]);
    }
  }

  if (!correctText) return null;
  if (options.length > 0 && !options.some((o) => o.toLowerCase() === correctText.toLowerCase())) {
    options = [correctText, ...options.slice(0, 3)];
  }
  const distractors = options.filter((o) => o.toLowerCase() !== correctText.toLowerCase());
  if (distractors.length === 0) return null;

  return {
    id: generateQuestionId(unitId, lessonTitle, qText),
    q: qText,
    a: correctText,
    distractors: distractors.slice(0, 3),
    options: [correctText, ...distractors.slice(0, 3)],
    explanation: stripCleanText(rawQ.explanation || rawQ.historian_explanation || ''),
    source: lessonTitle,
  };
}

export function buildArcadePools(unitData, unitId = 'unit', scopeLesson = 'all', options = {}) {
  const allLessons = (unitData && (unitData.lessons || unitData.subtopics)) || [];
  const rawScopeStr = String(scopeLesson ?? 'all');
  const isCumulativeScope = rawScopeStr.startsWith('upto_');
  const cumulativeIdx = isCumulativeScope ? parseInt(rawScopeStr.slice(5), 10) : -1;
  const isValidCumulative = isCumulativeScope && !isNaN(cumulativeIdx) && Boolean(allLessons[cumulativeIdx]);

  const isSingleLesson =
    !isValidCumulative &&
    scopeLesson !== 'all' &&
    scopeLesson !== null &&
    scopeLesson !== undefined &&
    !isNaN(parseInt(scopeLesson, 10)) &&
    Boolean(allLessons[parseInt(scopeLesson, 10)]);

  // On Pearson Edexcel Option P5 (`cme_new`), `lessons[0]` (`lesson_0`: 1915–39) is unexamined
  // background context. Exclude it from full-course (`scopeLesson = 'all'`) GCSE Arcade pools while
  // still allowing teachers/pupils to launch `scopeLesson = 0` explicitly from the dropdown.
  const isExaminedPoolLesson = (idx) => !(unitId === 'cme_new' && !isSingleLesson && !isValidCumulative && idx === 0);

  const selectedLessons = isValidCumulative
    ? allLessons
        .slice(0, cumulativeIdx + 1)
        .map((lesson, idx) => ({ lesson, idx }))
        .filter(({ idx }) => !(unitId === 'cme_new' && cumulativeIdx > 0 && idx === 0))
    : isSingleLesson
      ? [{ lesson: allLessons[parseInt(scopeLesson, 10)], idx: parseInt(scopeLesson, 10) }]
      : allLessons
          .map((lesson, idx) => ({ lesson, idx }))
          .filter(({ idx }) => isExaminedPoolLesson(idx));

  const unitWideVocab = [];
  allLessons.forEach((l, idx) => {
    if (!isExaminedPoolLesson(idx)) return;
    const lTitle = cleanLessonTitle(l.title, idx);
    (l.vocab || []).forEach((v) => {
      const term = stripCleanText(v.term || v.word || '');
      const coreTerm = extractCoreKeyword(term, true);
      const def = stripCleanText(v.definition || v.def || '');
      if (term && coreTerm && def) {
        unitWideVocab.push({
          term,
          coreTerm,
          definition: def,
          category: classifyVocabCategory(coreTerm, def),
          syllables: stripCleanText(v.syllables || ''),
          lessonTitle: lTitle,
          lessonIdx: idx,
        });
      }
    });
  });

  const scopedVocab = [];
  const rawSprintQuiz = [];

  selectedLessons.forEach(({ lesson, idx }) => {
    const lTitle = cleanLessonTitle(lesson.title, idx);
    (lesson.vocab || []).forEach((v) => {
      const term = stripCleanText(v.term || v.word || '');
      const coreTerm = extractCoreKeyword(term, true);
      const def = stripCleanText(v.definition || v.def || '');
      if (term && coreTerm && def) {
        scopedVocab.push({
          id: generateQuestionId(unitId, lTitle, `vocab_${term}`),
          term,
          coreTerm,
          definition: def,
          category: classifyVocabCategory(coreTerm, def),
          syllables: stripCleanText(v.syllables || ''),
          lessonTitle: lTitle,
          lessonIdx: idx,
        });
      }
    });

    const rawQuizzes = [
      ...(Array.isArray(lesson.quiz)
        ? lesson.quiz
        : Array.isArray(lesson.quick_quiz)
          ? lesson.quick_quiz
          : Array.isArray(lesson.quiz_questions)
            ? lesson.quiz_questions
            : []),
      ...(Array.isArray(lesson.exam_clinic) ? lesson.exam_clinic : []),
    ];
    rawQuizzes.forEach((rq) => {
      const norm = normalizeLessonQuizItem(rq, unitId, lTitle);
      if (norm) rawSprintQuiz.push({ ...norm, lessonIdx: idx });
    });
  });

  const uniqueVocab = scopedVocab.filter(
    (v, i, arr) => arr.findIndex((x) => x.coreTerm.toLowerCase() === v.coreTerm.toLowerCase()) === i,
  );
  const uniqueQuiz = rawSprintQuiz.filter(
    (q, i, arr) => arr.findIndex((x) => x.q.toLowerCase() === q.q.toLowerCase()) === i,
  );

  // =========================================================
  // TIMELINE BLITZ POOL (CURATED SIDECAR PRIORITY + FALLBACK, BC/BCE & AD AWARE)
  // =========================================================
  const rawMilestones = [];
  const curatedTimeline = options?.curatedTimeline || null;
  const curatedEras = Array.isArray(curatedTimeline?.eras) ? curatedTimeline.eras : [];
  const curatedStreams = Array.isArray(curatedTimeline?.streamFilters)
    ? curatedTimeline.streamFilters
    : [];
  const curatedEraMap = new Map(curatedEras.map((e) => [e.id, e]));
  const curatedStreamMap = new Map(curatedStreams.map((s) => [s.id, s]));
  const selectedLessonIndices = new Set(selectedLessons.map((s) => s.idx));

  if (curatedTimeline && Array.isArray(curatedTimeline.milestones)) {
    curatedTimeline.milestones.forEach((cm, mIdx) => {
      const lessonIdx = Number.isFinite(Number(cm.lessonIndex)) ? Number(cm.lessonIndex) : -1;
      const inSelected = lessonIdx < 0 || selectedLessonIndices.has(lessonIdx);
      const isUnitBonus = isSingleLesson && !inSelected;
      if (!inSelected && !isUnitBonus) return;
      if (isUnitBonus && unitId === 'cme_new' && lessonIdx === 0) return;

      const parsed =
        parseHistoricalDate(cm.shortDate || cm.date) || parseHistoricalDate(cm.date || '');
      const title = maskDatesInText(cm.shortTitle || cm.title || '');
      if (!parsed || !title || isQuestionOrVagueHeading(title)) return;

      const lessonObj = lessonIdx >= 0 ? allLessons[lessonIdx] : null;
      const safeTopic = lessonObj
        ? cleanSpoilerFreeTopic(cleanLessonTitle(lessonObj.title, lessonIdx))
        : stripCleanText(cm.specTag || curatedTimeline.courseTitle || 'Chronology');
      const eraObj = curatedEraMap.get(cm.era) || {};
      const streamObj = curatedStreamMap.get(cm.stream) || {};
      const detail = stripCleanText(cm.turningPoint || cm.catalyst || '');
      const bridgeToNext = stripCleanText(cm.bridgeToNext || '');

      rawMilestones.push({
        id: String(cm.id || generateQuestionId(unitId, safeTopic, `cur_${mIdx}_${parsed.baseYear}`)),
        numeric: parsed.numeric,
        baseYear: parsed.baseYear,
        isBC: parsed.isBC,
        dateDisplay: parsed.display,
        title,
        detail,
        bridgeToNext,
        catalyst: stripCleanText(cm.catalyst || ''),
        turningPoint: stripCleanText(cm.turningPoint || ''),
        impact: stripCleanText(cm.impact || ''),
        eraId: String(cm.era || ''),
        eraLabel: stripCleanText(eraObj.code || eraObj.pillLabel || cm.era || ''),
        eraColor: String(eraObj.accent || eraObj.color || ''),
        streamId: String(cm.stream || ''),
        streamLabel: stripCleanText(streamObj.label || cm.stream || ''),
        stageNum: Number.isFinite(Number(cm.stageNum)) ? Number(cm.stageNum) : null,
        lessonTitle: safeTopic,
        lessonIdx: lessonIdx >= 0 ? lessonIdx : 0,
        priority: isUnitBonus ? 2 : 0,
        isCuratedTimeline: true,
      });
    });
  }

  const timelineLessonSource = isSingleLesson
    ? [
        ...selectedLessons,
        ...allLessons
          .map((lesson, idx) => ({ lesson, idx, isUnitBonus: true }))
          .filter(({ idx }) => !(unitId === 'cme_new' && idx === 0)),
      ]
    : selectedLessons;

  timelineLessonSource.forEach(({ lesson, idx, isUnitBonus }) => {
    const lTitle = cleanLessonTitle(lesson.title, idx);
    const safeTopic = cleanSpoilerFreeTopic(lTitle);

    (Array.isArray(lesson.timeline_anchor) ? lesson.timeline_anchor : []).forEach((ta) => {
      const parsed = parseHistoricalDate(ta.year || ta.date);
      const title = maskDatesInText(ta.title || ta.event || '');
      const detail = extractCompleteSentence(ta.summary || ta.desc || '');
      if (parsed && title && !isQuestionOrVagueHeading(title)) {
        rawMilestones.push({
          id: generateQuestionId(unitId, lTitle, `tl_${parsed.baseYear}_${title}`),
          numeric: parsed.numeric,
          baseYear: parsed.baseYear,
          isBC: parsed.isBC,
          dateDisplay: parsed.display,
          title,
          detail,
          lessonTitle: safeTopic,
          lessonIdx: idx,
          priority: isUnitBonus ? 2 : 1,
        });
      }
    });

    const dominoStages = lesson.causal_domino_spine?.stages || [];
    dominoStages.forEach((ds) => {
      const parsed = parseHistoricalDate(ds.date);
      const title = maskDatesInText(ds.title || '');
      const detail = extractCompleteSentence(ds.trigger || ds.desc || '');
      if (parsed && title && !isQuestionOrVagueHeading(title)) {
        rawMilestones.push({
          id: generateQuestionId(unitId, lTitle, `dom_${parsed.baseYear}_${title}`),
          numeric: parsed.numeric,
          baseYear: parsed.baseYear,
          isBC: parsed.isBC,
          dateDisplay: parsed.display,
          title,
          detail,
          lessonTitle: safeTopic,
          lessonIdx: idx,
          priority: isUnitBonus ? 2 : 1,
        });
      }
    });

    (lesson.workbook_stages || []).forEach((ws) => {
      const parsed =
        parseHistoricalDate(ws.date || ws.dates) ||
        parseHistoricalDate(ws.title || ws.heading);
      const title = maskDatesInText(ws.title || ws.heading || '');
      const wordTerms = (ws.bullets || (ws.words || []).map((w) => w.term || w)).filter(Boolean);
      const detail = maskDatesInText(wordTerms.join(' • '));
      if (parsed && title && !isQuestionOrVagueHeading(title)) {
        rawMilestones.push({
          id: generateQuestionId(unitId, lTitle, `wb_${parsed.baseYear}_${title}`),
          numeric: parsed.numeric,
          baseYear: parsed.baseYear,
          isBC: parsed.isBC,
          dateDisplay: parsed.display,
          title,
          detail,
          lessonTitle: safeTopic,
          lessonIdx: idx,
          priority: isUnitBonus ? 2 : 1,
        });
      }
    });

    (lesson.narrative_blocks || []).forEach((nb) => {
      const rawHead = nb.title || nb.heading || nb.theme || '';
      const cleanOpening = stripCleanText(nb.text || nb.content || '').slice(0, 220).replace(/\s+\S*$/, '');
      const parsed =
        parseHistoricalDate(rawHead) ||
        parseHistoricalDate(cleanOpening);
      const title = maskDatesInText(rawHead);
      if (parsed && title && title.length >= 5 && !isQuestionOrVagueHeading(title)) {
        rawMilestones.push({
          id: generateQuestionId(unitId, lTitle, `nb_${parsed.baseYear}_${title}`),
          numeric: parsed.numeric,
          baseYear: parsed.baseYear,
          isBC: parsed.isBC,
          dateDisplay: parsed.display,
          title,
          detail: '',
          lessonTitle: safeTopic,
          lessonIdx: idx,
          priority: isUnitBonus ? 3 : 2,
        });
      }
    });
  });

  // Deduplicate strictly by calendar year (`baseYear`) so players NEVER face unfair clashes!
  const seenYears = new Set();
  const timelinePool = [];
  rawMilestones
    .sort((a, b) => a.priority - b.priority)
    .forEach((m) => {
      if (m.title.length < 5 || seenYears.has(m.baseYear)) return;
      seenYears.add(m.baseYear);
      timelinePool.push(m);
    });

  // =========================================================
  // CONNECTIONS WALL POOL (CONCEPTUAL CROSS-UNIT + SPACED ENQUIRY WALLS)
  // =========================================================
  const keyIndividuals = unitData?.key_individuals || unitData?.key_figures || [];
  const connectionsBoards = buildCleanConnectionsBoards(allLessons, unitWideVocab, unitId, keyIndividuals);

  // =========================================================
  // 60s BOSS SPRINT & SIEGE DEFENSE POOL (SNAPPY <= 95 CHAR OPTIONS + 3 TIERS)
  // =========================================================
  const classifyQuestionTier = (qObj, isExamClinic = false) => {
    if (isExamClinic) return 3;
    const stem = String(qObj.q || '');
    if (
      /^(?:why\b|explain\b|to what extent\b|how far\b|evaluate\b|what was the (?:main|primary|key|most significant) (?:cause|reason|consequence|impact|significance|result)|which factor\b)/i.test(
        stem,
      ) ||
      stem.length >= 135
    ) {
      return 3;
    }
    if (
      /^(?:who\b|when\b|in which year\b|what year\b|where\b|how many\b|approximately how many\b|what was the name\b|which (?:year|treaty|act|law|king|queen|monarch|leader|ruler|battle|city|country|empire|weapon|invention|document|organi[sz]ation|group|force|term)\b)/i.test(
        stem,
      ) ||
      stem.length <= 78
    ) {
      return 1;
    }
    return 2;
  };

  const sprintPool = uniqueQuiz
    .filter((q) => q.options.every((o) => o.length <= 95))
    .map((q) => ({
      ...q,
      isAuthenticQuiz: true,
      tier: classifyQuestionTier(q, false),
    }));

  const extractFirstSentenceRaw = (rawStr) => {
    const prot = String(rawStr || '')
      .replace(/(\d)\.(\d)/g, '$1_DOT_$2')
      .replace(/\b(c|ca|Dr|Prof|St|Mr|Mrs|Gen|Lt|Col|Capt|Sgt|No|Nr|Cmd|Vol|e\.g|i\.e|vs)\.\s+/gi, '$1_DOT_ ')
      .replace(/\b([A-Z])\.\s+/g, '$1_DOT_ ');
    const m = prot.match(/^([^.!?]+[.!?])/);
    return m ? m[1].replace(/_DOT_/g, '.').trim() : rawStr;
  };

  const VOCAB_PROMPT_META = {
    person: { tag: '👤 HISTORICAL FIGURE' },
    law_treaty: { tag: '📜 LAW & TREATY', prefix: 'Identify this law or treaty:' },
    group_org: { tag: '⚔️ GROUP & FORCE', prefix: 'Identify this group or force:' },
    event_place: { tag: '🗺️ EVENT & PLACE', prefix: 'Identify this historical event or place:' },
    concept: { tag: '📖 CONCEPT CHECK', prefix: 'Identify this historical concept:' },
  };

  const maxSyntheticVocab = uniqueQuiz.length >= 40 ? 24 : uniqueVocab.length;
  let addedSyntheticVocab = 0;

  shuffleList(uniqueVocab).forEach((v) => {
    if (addedSyntheticVocab >= maxSyntheticVocab) return;
    if (v.coreTerm.length > 32) return;

    let cleanDef = maskTermInClue(v.definition, v.term, v.coreTerm);
    if (cleanDef.includes('[REDACTED]')) {
      if (sprintPool.length >= 30) return;
      cleanDef = cleanDef.replace(/\[REDACTED\]/g, '_____');
    }
    if (cleanDef.length > 135) {
      cleanDef = extractFirstSentenceRaw(cleanDef);
    }
    if (!cleanDef || cleanDef.length > 155) return;

    const vCategory = v.category || classifyVocabCategory(v.coreTerm, v.definition);
    const sameCategoryWrong = shuffleList(
      unitWideVocab
        .filter(
          (uv) =>
            uv.coreTerm.toLowerCase() !== v.coreTerm.toLowerCase() &&
            uv.coreTerm.length <= 32 &&
            (uv.category || classifyVocabCategory(uv.coreTerm, uv.definition)) === vCategory,
        )
        .map((uv) => uv.coreTerm),
    );
    const uniqueSameCat = sameCategoryWrong.filter(
      (t, idx, arr) => arr.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === idx,
    );
    let wrongTerms = uniqueSameCat.slice(0, 3);
    if (wrongTerms.length < 3) {
      const topUp = shuffleList(
        unitWideVocab
          .filter(
            (uv) =>
              uv.coreTerm.toLowerCase() !== v.coreTerm.toLowerCase() &&
              uv.coreTerm.length <= 32 &&
              !wrongTerms.some((w) => w.toLowerCase() === uv.coreTerm.toLowerCase()),
          )
          .map((uv) => uv.coreTerm),
      );
      for (const cand of topUp) {
        if (!wrongTerms.some((w) => w.toLowerCase() === cand.toLowerCase())) {
          wrongTerms.push(cand);
          if (wrongTerms.length === 3) break;
        }
      }
    }

    if (wrongTerms.length === 3) {
      const meta = VOCAB_PROMPT_META[vCategory] || VOCAB_PROMPT_META.concept;
      const promptQ =
        vCategory === 'person' ? formatPersonPrompt(cleanDef) : `${meta.prefix} ${cleanDef}`;
      sprintPool.push({
        id: v.id,
        q: promptQ,
        promptTag: meta.tag,
        isAuthenticQuiz: false,
        a: v.coreTerm,
        distractors: wrongTerms,
        options: [v.coreTerm, ...wrongTerms],
        explanation: `${v.term}: ${v.definition}`,
        source: v.lessonTitle,
        lessonIdx: v.lessonIdx,
        tier: 1,
      });
      addedSyntheticVocab += 1;
    }
  });

  // If pupil is only on Enquiry 1 (small scope < 38 Qs), enrich using ONLY their selected lesson's
  // own vocab (reverse Term->Definition) & timeline_anchor years so zero untaught spoilers leak!
  if (sprintPool.length < 38) {
    uniqueVocab.forEach((v) => {
      const shortDef = extractCompleteSentence(v.definition);
      if (shortDef.length >= 12 && shortDef.length <= 92) {
        const wrongDefs = shuffleList(
          unitWideVocab
            .filter((uv) => uv.coreTerm.toLowerCase() !== v.coreTerm.toLowerCase())
            .map((uv) => extractCompleteSentence(uv.definition))
            .filter((d) => d.length >= 12 && d.length <= 92 && d.toLowerCase() !== shortDef.toLowerCase()),
        ).slice(0, 3);
        if (wrongDefs.length === 3) {
          sprintPool.push({
            id: `${v.id}_rev`,
            q: `What does "${v.coreTerm}" mean?`,
            a: shortDef,
            distractors: wrongDefs,
            options: [shortDef, ...wrongDefs],
            explanation: `${v.term}: ${v.definition}`,
            source: v.lessonTitle,
            lessonIdx: v.lessonIdx,
            tier: 1,
          });
        }
      }
    });

    const selectedYears = [];
    selectedLessons.forEach(({ lesson, idx }) => {
      const lTitle = cleanLessonTitle(lesson.title, idx);
      (Array.isArray(lesson.timeline_anchor) ? lesson.timeline_anchor : []).forEach((ta) => {
        const parsed = parseHistoricalDate(ta.year || ta.date);
        const title = maskDatesInText(ta.title || ta.event || '');
        if (parsed && title && title.length >= 8 && title.length <= 75) {
          selectedYears.push({ year: String(parsed.baseYear), title, lessonTitle: lTitle, lessonIdx: idx });
        }
      });
    });
    const uniqueYearNums = [...new Set(selectedYears.map((y) => y.year))];
    selectedYears.forEach((sy) => {
      const altYears = shuffleList(
        [
          ...uniqueYearNums.filter((y) => y !== sy.year),
          String(Number(sy.year) - 12),
          String(Number(sy.year) + 9),
          String(Number(sy.year) + 23),
        ].filter((y, i, a) => y !== sy.year && a.indexOf(y) === i),
      ).slice(0, 3);
      if (altYears.length === 3) {
        sprintPool.push({
          id: generateQuestionId(unitId, sy.lessonTitle, `year_${sy.year}_${sy.title}`),
          q: `In which year did this happen: "${sy.title}"?`,
          a: sy.year,
          distractors: altYears,
          options: [sy.year, ...altYears],
          explanation: `${sy.year}: ${sy.title}`,
          source: sy.lessonTitle,
          lessonIdx: sy.lessonIdx,
          tier: 1,
        });
      }
    });
  }

  const resolvedUnitTitle = stripCleanText(unitData?.title || 'History Revision');
  const lessonsList = allLessons.map((l, idx) => ({
    index: idx,
    id: l.id || `lesson_${idx + 1}`,
    title: cleanLessonTitle(l.title, idx),
  }));
  const lessonByIdx = new Map(allLessons.map((l, idx) => [idx, l]));
  const enrichItemWithBlockAnchor = (item) => {
    const out = {
      ...item,
      unitId,
      unitTitle: resolvedUnitTitle,
    };
    if (typeof item.lessonIdx === 'number' && lessonByIdx.has(item.lessonIdx)) {
      const matched = matchQuestionToNarrativeBlock(lessonByIdx.get(item.lessonIdx), item);
      out.blockIdx = matched.blockIdx;
      out.blockTitle = matched.blockTitle;
      if (!out.explanation) {
        out.explanation = matched.fallbackExplanation;
      }
    }
    return out;
  };

  for (let i = 0; i < sprintPool.length; i++) {
    sprintPool[i] = enrichItemWithBlockAnchor(sprintPool[i]);
  }

  for (let i = 0; i < timelinePool.length; i++) {
    const m = timelinePool[i];
    const baseExp = m.detail
      ? `${m.dateDisplay}: ${m.title} — ${m.detail}`
      : `${m.dateDisplay}: ${m.title}`;
    timelinePool[i] = enrichItemWithBlockAnchor({
      ...m,
      q: `When did "${m.title}" occur?`,
      a: m.dateDisplay,
      source: m.lessonTitle,
      explanation: m.bridgeToNext ? `${baseExp} Leads to: ${m.bridgeToNext}` : baseExp,
    });
  }

  // =========================================================
  // ARCHIVE DETECTIVE POOL (SOURCE MICROSCOPE + BONUS CHECK)
  // =========================================================
  const detectivePool = buildArchiveDetectivePool(
    allLessons,
    selectedLessons,
    unitId,
    sprintPool,
    lessonsList,
  ).map(enrichItemWithBlockAnchor);

  // =========================================================
  // EXAMINER'S RED PEN POOL (SABOTAGED CLOZE SCRIPTS + SAME-CATEGORY FIXES)
  // =========================================================
  const redPenPool = buildRedPenPool(
    selectedLessons,
    allLessons,
    unitWideVocab,
    unitId,
    resolvedUnitTitle,
    lessonByIdx,
    isSingleLesson,
    isExaminedPoolLesson,
  );

  // =========================================================
  // DOMINO CHAIN POOL (3–5 STAGE CAUSAL SPINES + BROKEN-LINK FOILS)
  // =========================================================
  const dominoPool = buildDominoPool(
    selectedLessons,
    allLessons,
    unitId,
    resolvedUnitTitle,
    lessonByIdx,
    isSingleLesson,
    isExaminedPoolLesson,
  );

  // =========================================================
  // LEXICON FORGE POOL (SPEECH-TO-PRINT ORTHOGRAPHIC SPELLING)
  // =========================================================
  const lexiconForgePool = buildLexiconForgePool(
    selectedLessons,
    allLessons,
    unitId,
    isSingleLesson,
    isExaminedPoolLesson,
  );

  return {
    unitId,
    unitTitle: resolvedUnitTitle,
    scopeLesson,
    isSingleLesson,
    lessonsList,
    timelinePool,
    timelineEras: curatedEras.map((e) => ({
      id: String(e.id || ''),
      code: stripCleanText(e.code || e.id || ''),
      label: stripCleanText(e.pillLabel || e.title || e.code || e.id || ''),
      color: String(e.accent || e.color || ''),
    })),
    timelineStreams: curatedStreams.map((s) => ({
      id: String(s.id || ''),
      label: stripCleanText(s.label || s.id || ''),
    })),
    connectionsBoards,
    sprintPool,
    detectivePool,
    redPenPool,
    dominoPool,
    lexiconForgePool,
  };
}

function extractSolvedDefinition(rawDef) {
  const clean = stripCleanText(rawDef || '');
  if (!clean) return '';
  const protectedStr = clean
    .replace(/(\d)\.(\d)/g, '$1_DOT_$2')
    .replace(/\b(c|ca|Dr|Prof|St|Mr|Mrs|Gen|Lt|Col|Capt|Sgt|No|Nr|Cmd|Vol|e\.g|i\.e|vs)\.\s+/gi, '$1_DOT_ ')
    .replace(/\b([A-Z])\.\s+/g, '$1_DOT_ ');
  const match = protectedStr.match(/^([^.!?]+[.!?])/);
  let sent = match ? match[1].replace(/_DOT_/g, '.').trim() : clean;
  if (sent.length > 160) {
    sent = `${sent.slice(0, 157).replace(/\s+\S*$/, '').trim()}…`;
  }
  return sent;
}

function buildCleanConnectionsBoards(allLessons, unitWideVocab = [], unitId = 'unit', keyIndividuals = []) {
  const TIERS = [
    { tier: 1, tierLabel: 'Straightforward', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.16)', border: '#f59e0b' },
    { tier: 2, tierLabel: 'Thematic', color: '#34d399', bg: 'rgba(16, 185, 129, 0.16)', border: '#10b981' },
    { tier: 3, tierLabel: 'Analytical', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.16)', border: '#3b82f6' },
    { tier: 4, tierLabel: 'Synoptic', color: '#c084fc', bg: 'rgba(168, 85, 247, 0.16)', border: '#a855f7' },
  ];

  const getSigWords = (text) =>
    String(text || '')
      .toLowerCase()
      .split(/[\s\-–—/(),]+/)
      .filter((w) => w.length >= 6);

  // ---------------------------------------------------------
  // FLAVOUR A: CONCEPTUAL CROSS-UNIT BOARDS
  // ---------------------------------------------------------
  const conceptualBoards = [];
  const CATEGORY_META = {
    person: {
      title: 'Key Historical Figures',
      threadSummary: 'All four are key individuals who shaped events across this unit.',
    },
    law_treaty: {
      title: 'Laws, Treaties & Decrees',
      threadSummary: 'All four are official laws, treaties, charters, or settlements.',
    },
    group_org: {
      title: 'Groups, Forces & Institutions',
      threadSummary: 'All four are armies, movements, councils, or organisations.',
    },
    event_place: {
      title: 'Pivotal Events & Places',
      threadSummary: 'All four are turning-point crises, battles, or key locations.',
    },
    concept: {
      title: 'Core Historical Concepts',
      threadSummary: 'All four are foundational ideas, policies, or historical systems.',
    },
  };

  const catBuckets = {
    person: [],
    law_treaty: [],
    group_org: [],
    event_place: [],
    concept: [],
  };
  const seenCatTerms = new Set();

  const classifyConceptualTile = (term, def = '') => {
    const t = String(term || '').trim();
    const d = String(def || '').trim();
    if (
      /\b(?:act|treaty|law|charter|bill|code|edict|decree|statute|agreement|pact|declaration|petition|amendment|settlement|concordat|constitution|plan)\b/i.test(
        t,
      )
    ) {
      return 'law_treaty';
    }
    if (
      /\b(?:army|forces|battalion|party|league|union|parliament|council|court|movement|church|order|society|company|committee|police|gestapo|regiment|squadron|fleet|alliance|coalition|organisation|organization|ministry|corps|brigade|division|government|senate|cabinet|nato|cominform|comecon|excomm|nhs|national health service|solidarity|gang of)\b/i.test(
        t,
      ) ||
      (/^(?:the |a |an )?(?:[\w'’\-]+\s+){0,3}(?:army|party|league|union|parliament|council|court|movement|church|order|society|company|committee|police|alliance|coalition|organisation|organization|ministry|corps|government|senate|cabinet|service)\b/i.test(
        d,
      ) &&
        !/\btraction|lever|pulley|weight\b/i.test(t + ' ' + d))
    ) {
      return 'group_org';
    }
    if (
      /\b(?:battle|war|revolt|rebellion|uprising|crisis|massacre|siege|raid|putsch|night|incident|affair|conference|congress|summit|hospital|trench|camp|ghetto|prison|castle|palace|city|wall|airlift|blockade|cenotaph|commonwealth)\b/i.test(
        t,
      ) ||
      /^(?:the |a |an )?(?:[\w'’\-]+\s+){0,3}(?:battle|war|revolt|rebellion|uprising|crisis|massacre|siege|putsch|conference|congress|summit|camp|ghetto|hospital|palace|city|site|operation)\b(?!\s+policy)/i.test(
        d,
      )
    ) {
      return 'event_place';
    }
    if (
      /\b(?:doctrine|theory|principle|concept|policy|ideology|system|speech|programme|program|manifesto|strategy|method|rationing|conscription|blackout|miasma|vaccination|inoculation|discrimination|bystander|eurocommunism|glasnost|perestroika|transactions|berliner|hyperinflation|containment|traction)\b/i.test(
        t,
      )
    ) {
      return 'concept';
    }
    // Never classify possessives ("President Kennedy's speech...") or physics/abstract phrases as people
    if (/^(?:the |a |an )?[A-Z][\w.'’\-\s]+(?:'|’)s\b/.test(d)) {
      return 'concept';
    }
    const baseCat = classifyVocabCategory(t, d);
    if (
      baseCat === 'person' &&
      /\b(?:speech|report|book|diary|letter|manifesto|woman|warden|coupon|lice|depot|berliner)\b/i.test(t)
    ) {
      return 'concept';
    }
    return baseCat === 'person' ? 'person' : 'concept';
  };

  (unitWideVocab || []).forEach((v) => {
    const cleanT = extractCoreKeyword(v.coreTerm || v.term || '', false);
    const low = cleanT.toLowerCase();
    if (!cleanT || cleanT.length < 2 || cleanT.length > 32 || seenCatTerms.has(low)) return;
    seenCatTerms.add(low);
    const cat = classifyConceptualTile(cleanT, v.definition);
    if (!catBuckets[cat]) return;
    catBuckets[cat].push({
      term: cleanT,
      definition: extractSolvedDefinition(v.definition),
      lessonIdx: typeof v.lessonIdx === 'number' ? v.lessonIdx : null,
      lessonTitle: v.lessonTitle || '',
    });
  });

  (keyIndividuals || []).forEach((kf) => {
    const rawName = extractCoreKeyword(kf?.name || '', false);
    if (!rawName || rawName.length < 3 || rawName.length > 32) return;
    const words = rawName.split(/\s+/);
    if ((/&|\band\b/i.test(rawName)) && words.length > 3) return;
    const low = rawName.toLowerCase();
    if (seenCatTerms.has(low)) return;

    const eType = String(kf?.entity_type || 'person').toLowerCase();
    const rawDef =
      kf?.role ||
      kf?.bio ||
      kf?.significance ||
      (Array.isArray(kf?.achievements) ? kf.achievements[0] : kf?.achievements) ||
      '';
    const def = extractSolvedDefinition(rawDef);

    if (/group|org|institution|movement|party|force|council/i.test(eType)) {
      seenCatTerms.add(low);
      catBuckets.group_org.push({
        term: rawName,
        definition: def,
        lessonIdx: null,
        lessonTitle: '',
      });
    } else if (
      eType === 'person' &&
      !/\b(?:act|treaty|law|charter|battle|war|crisis|putsch|revolt|agreement|pact|declaration)\b/i.test(rawName)
    ) {
      seenCatTerms.add(low);
      catBuckets.person.push({
        term: rawName,
        definition: def,
        lessonIdx: null,
        lessonTitle: '',
      });
    }
  });

  const buildConceptualBoard = (preferredOrder, excludedTermsSet) => {
    const validCats = preferredOrder.filter((c) => (catBuckets[c] || []).length >= 4);
    if (validCats.length < 4) return null;

    const usedTileStrings = new Set();
    const usedWords = new Set();
    const chosenGroups = [];

    for (const catKey of validCats) {
      if (chosenGroups.length === 4) break;
      const freshFirst = shuffleList(
        catBuckets[catKey].filter((item) => !excludedTermsSet.has(item.term.toLowerCase())),
      );
      const fallbackPool = shuffleList(
        catBuckets[catKey].filter((item) => excludedTermsSet.has(item.term.toLowerCase())),
      );
      const candidates = [...freshFirst, ...fallbackPool];
      const picked = [];

      for (const item of candidates) {
        const low = item.term.toLowerCase();
        if (usedTileStrings.has(low)) continue;
        const sigWords = getSigWords(low);
        if (sigWords.some((w) => usedWords.has(w))) continue;
        if (picked.some((p) => getSigWords(p.term).some((w) => sigWords.includes(w)))) continue;

        picked.push(item);
        if (picked.length === 4) break;
      }

      if (picked.length === 4) {
        picked.forEach((p) => {
          const low = p.term.toLowerCase();
          usedTileStrings.add(low);
          getSigWords(low).forEach((w) => usedWords.add(w));
        });
        const meta = CATEGORY_META[catKey];
        chosenGroups.push({
          title: meta.title,
          items: picked.map((p) => p.term),
          itemsDetail: picked,
          threadSummary: meta.threadSummary,
          boardType: 'conceptual',
          lessonIdx: null,
        });
      }
    }

    if (chosenGroups.length !== 4) return null;
    chosenGroups.forEach((g) => g.items.forEach((t) => excludedTermsSet.add(t.toLowerCase())));
    return chosenGroups.map((g, idx) => ({
      ...g,
      ...TIERS[idx],
      id: generateQuestionId(unitId, `cw_con_${g.title}`, g.items.join('|')),
    }));
  };

  const preferredPrimary = ['person', 'law_treaty', 'group_org', 'event_place', 'concept'];
  const richestCats = Object.keys(catBuckets).sort((a, b) => catBuckets[b].length - catBuckets[a].length);
  const conceptualUsedTerms = new Set();

  const conBoard1 = buildConceptualBoard(
    preferredPrimary.filter((c) => catBuckets[c].length >= 4).length >= 4 ? preferredPrimary : richestCats,
    conceptualUsedTerms,
  );
  if (conBoard1) {
    conceptualBoards.push(conBoard1);
    const conBoard2 = buildConceptualBoard(richestCats, conceptualUsedTerms);
    if (conBoard2) conceptualBoards.push(conBoard2);
  }

  // ---------------------------------------------------------
  // FLAVOUR B: SPACED ENQUIRY BOARDS
  // ---------------------------------------------------------
  const enquiryBoards = [];
  const lessonBuckets = [];

  allLessons.forEach((l, idx) => {
    const lTitle = cleanLessonTitle(l.title, idx);
    const items = [];
    const seenTerms = new Set();

    // Primary: authentic lesson.vocab terms (clean, recognisable historical concepts + definitions)
    (l.vocab || []).forEach((v) => {
      const cleanT = extractCoreKeyword(v.term || v.word || '', false);
      const low = cleanT.toLowerCase();
      if (cleanT.length >= 2 && cleanT.length <= 32 && !seenTerms.has(low)) {
        seenTerms.add(low);
        items.push({
          term: cleanT,
          definition: extractSolvedDefinition(v.definition || v.def || ''),
          lessonIdx: idx,
          lessonTitle: lTitle,
        });
      }
    });

    // Fallback only if a lesson has < 4 vocab items: pull named `workbook_stages.words[].term`
    if (items.length < 4) {
      (l.workbook_stages || []).forEach((ws) => {
        (ws.words || []).forEach((w) => {
          const cleanW = extractCoreKeyword(w.term || '', false);
          const low = cleanW.toLowerCase();
          if (cleanW.length >= 3 && cleanW.length <= 30 && !seenTerms.has(low)) {
            seenTerms.add(low);
            items.push({
              term: cleanW,
              definition: extractSolvedDefinition(w.def || w.definition || ''),
              lessonIdx: idx,
              lessonTitle: lTitle,
            });
          }
        });
      });
    }

    if (items.length >= 4) {
      lessonBuckets.push({ title: lTitle, pool: items, lessonIdx: idx });
    }
  });

  if (lessonBuckets.length >= 4) {
    // Pick well-spaced lessons across the unit so adjacent overlapping topics aren't mixed on the same wall
    for (let bIdx = 0; bIdx < 5; bIdx++) {
      const step = Math.max(1, Math.floor(lessonBuckets.length / 4));
      const orderedCandidates = [];
      for (let k = 0; k < lessonBuckets.length; k++) {
        orderedCandidates.push(lessonBuckets[(bIdx + k * step) % lessonBuckets.length]);
      }

      const usedTileStrings = new Set();
      const usedWords = new Set();
      const usedLessonIndices = new Set();
      const groups = [];

      for (const lb of orderedCandidates) {
        if (usedLessonIndices.has(lb.lessonIdx)) continue;
        const uniqueItems = shuffleList(lb.pool)
          .filter((item) => {
            const low = item.term.toLowerCase();
            if (usedTileStrings.has(low)) return false;
            const sigWords = getSigWords(low);
            if (sigWords.some((w) => usedWords.has(w))) return false;
            return true;
          })
          .slice(0, 4);

        if (uniqueItems.length === 4) {
          usedLessonIndices.add(lb.lessonIdx);
          uniqueItems.forEach((item) => {
            const low = item.term.toLowerCase();
            usedTileStrings.add(low);
            getSigWords(low).forEach((w) => usedWords.add(w));
          });
          groups.push({
            title: lb.title,
            items: uniqueItems.map((i) => i.term),
            itemsDetail: uniqueItems,
            threadSummary: `All four specification terms connect to ${lb.title}.`,
            boardType: 'enquiry',
            lessonIdx: lb.lessonIdx,
          });
          if (groups.length === 4) break;
        }
      }

      if (groups.length === 4) {
        enquiryBoards.push(
          groups.map((g, idx) => ({
            ...g,
            ...TIERS[idx],
            id: generateQuestionId(unitId, `cw_enq_${g.title}`, g.items.join('|')),
          })),
        );
      }
    }
  }

  // Interleave Conceptual and Spaced Enquiry boards so Board #1 leads with Conceptual when available
  const boards = [];
  const maxLen = Math.max(conceptualBoards.length, enquiryBoards.length);
  for (let i = 0; i < maxLen; i++) {
    if (conceptualBoards[i]) boards.push(conceptualBoards[i]);
    if (enquiryBoards[i]) boards.push(enquiryBoards[i]);
  }
  return boards;
}

function isValidRasterOrSvgPath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return false;
  const clean = rawPath.split('?')[0].toLowerCase();
  return /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(clean);
}

/**
 * Formats a clean, COMPLETE visual plate title with ZERO mid-word or mid-parenthesis chopping!
 */
function balanceParentheses(str) {
  if (!str) return '';
  let s = str.trim();
  const opens = (s.match(/\(/g) || []).length;
  const closes = (s.match(/\)/g) || []).length;
  if (opens > closes) {
    const lastOpen = s.lastIndexOf('(');
    if (lastOpen !== -1) s = s.slice(0, lastOpen).trim();
  }
  return s.replace(/[,;:\-–—]+$/, '').trim();
}

function formatCompletePlateLabel(rawTitle, fallbackCaption = '') {
  let s = stripCleanText(rawTitle || '');
  s = s
    .replace(/^Source\s+[A-Z]\d*\s*(?:\([^)]+\))?\s*[:\-–—]\s*/i, '')
    .replace(/^Reference\s+Map\s*[:\-–—]\s*/i, 'Map: ')
    .trim();

  if (s.length > 95 && s.includes(' — ')) {
    const left = s.split(' — ')[0].trim();
    if (left.length >= 18) s = left;
  }

  if (s.length > 90 && s.includes(': ') && s.indexOf(': ') >= 10 && s.indexOf(': ') <= 85) {
    s = s.split(': ')[0].trim();
  }

  s = balanceParentheses(s);

  if (!s && fallbackCaption) {
    return extractShortCaptionSubject(fallbackCaption);
  }
  return s;
}

function extractShortCaptionSubject(caption) {
  const clean = stripCleanText(caption || '');
  if (!clean) return '';

  // Remove long parenthetical archive shelfmarks first so periods inside "(c. 1488, MS 3026C, f. 16r)" never break sentences
  let stripped = clean.replace(/\s*\([^)]*\)/g, '').trim();

  // Protect common abbreviations before splitting on sentence end
  const protectedStr = stripped
    .replace(/\b(c|ca|Dr|Prof|St|Mr|Mrs|Gen|Lt|Col|Capt|Sgt|No|Nr|Cmd|Vol|Fig|p|pp|f|fol)\.\s+/gi, '$1_DOT_ ')
    .replace(/\b([A-Z])\.\s+/g, '$1_DOT_ ');

  let first = protectedStr.split(/[.;]\s+/)[0].replace(/_DOT_/g, '.').trim();
  if (first.length > 95) {
    const clauseBreak = first.search(/,\s+(?:showing|depicting|illustrating|published|printed|painted|photographed|where|which)\b/i);
    if (clauseBreak > 16) first = first.slice(0, clauseBreak).trim();
  }
  return formatCompletePlateLabel(first, '');
}

function formatSourceBadgeLabel(rawBadge) {
  const clean = stripCleanText(rawBadge || '').toUpperCase();
  if (!clean || clean === 'VISUAL' || clean === 'IMAGE' || clean === 'PHOTO') {
    return 'PRIMARY ARCHIVE';
  }
  return clean.length > 26 ? `${clean.slice(0, 24).trim()}…` : clean;
}

function buildArchiveDetectivePool(
  allLessons,
  selectedLessons,
  unitId,
  sprintPool = [],
  lessonsList = [],
) {
  const extractPlatesFromLessons = (lessonEntries) => {
    const nonMapPlates = [];
    const mapFallbackPlates = [];
    const seenUrls = new Set();

    lessonEntries.forEach(({ lesson, idx }) => {
      const lTitle = cleanLessonTitle(lesson.title, idx);

      // 1. Primary Archival Visual Sources (Sources A–E) — highest visual specificity!
      (lesson.sources || []).forEach((s) => {
        const rawImg = s.image || s.src || s.img || s.image_url;
        const resolved = getAssetUrl(rawImg, unitId);
        if (!isValidRasterOrSvgPath(resolved) || seenUrls.has(resolved)) return;
        const rawTitle = stripCleanText(s.title || '');
        if (!rawTitle || /^Reference Map/i.test(rawTitle)) return;

        const caption = stripCleanText(s.caption || s.provenance || s.source_context || s.desc || '');
        const label = formatCompletePlateLabel(rawTitle, caption);
        if (!label || label.length < 6) return;

        seenUrls.add(resolved);
        nonMapPlates.push({
          id: generateQuestionId(unitId, lTitle, `srcplate_${resolved}`),
          imageUrl: resolved,
          label,
          caption: caption || `${label} (${lTitle})`,
          provenance: stripCleanText(s.source_context || s.provenance || caption || ''),
          enquiryQuestion: stripCleanText(s.question || s.enquiry_question || ''),
          modelAnswer: stripCleanText(s.model_answer || s.answer || ''),
          sourceBadge: formatSourceBadgeLabel(s.badge || s.type),
          isPrimarySource: true,
          lessonTitle: lTitle,
          lessonIdx: idx,
        });
      });

      // 2. Narrative Visual Support Plates — use literal caption subject (NOT literary section metaphors!)
      (lesson.narrative_blocks || []).forEach((b) => {
        const rawImg = b.image || b.img;
        const resolved = getAssetUrl(rawImg, unitId);
        if (!isValidRasterOrSvgPath(resolved) || seenUrls.has(resolved)) return;
        const caption = stripCleanText(b.caption || b.image_alt || '');
        if (!caption) return;

        const label = extractShortCaptionSubject(caption);
        if (!label || label.length < 8) return;

        seenUrls.add(resolved);
        const plateObj = {
          id: generateQuestionId(unitId, lTitle, `plate_${resolved}`),
          imageUrl: resolved,
          label,
          caption,
          provenance: caption,
          enquiryQuestion: '',
          modelAnswer: '',
          sourceBadge: 'DOCUMENTARY PLATE',
          isPrimarySource: false,
          lessonTitle: lTitle,
          lessonIdx: idx,
        };

        if (/^Reference Map/i.test(caption) || /^Map:/i.test(label)) {
          mapFallbackPlates.push(plateObj);
        } else {
          nonMapPlates.push(plateObj);
        }
      });
    });

    if (nonMapPlates.length >= 6) return nonMapPlates;
    return [...nonMapPlates, ...mapFallbackPlates];
  };

  const allUnitPlates = extractPlatesFromLessons(
    allLessons.map((lesson, idx) => ({ lesson, idx })),
  );
  let activePlates = extractPlatesFromLessons(selectedLessons);
  if (activePlates.length < 4) activePlates = allUnitPlates;

  const allLabels = allUnitPlates
    .map((p) => p.label)
    .filter((lbl, i, arr) => arr.findIndex((x) => x.toLowerCase() === lbl.toLowerCase()) === i);

  const usedBonusIds = new Set();

  const pickBonusCheck = (plate) => {
    const lessonCandidates = sprintPool.filter(
      (q) =>
        q &&
        q.lessonIdx === plate.lessonIdx &&
        Array.isArray(q.options) &&
        q.options.length >= 3 &&
        q.q &&
        q.a,
    );

    if (lessonCandidates.length > 0) {
      const plateWords = new Set(
        `${plate.label} ${plate.caption} ${plate.enquiryQuestion || ''}`
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((w) => w.length >= 5),
      );

      let best = null;
      let bestScore = -1;

      for (const cand of lessonCandidates) {
        const candWords = `${cand.q} ${cand.a} ${cand.explanation || ''}`
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((w) => w.length >= 5);
        let overlap = 0;
        for (const w of candWords) {
          if (plateWords.has(w)) overlap += 1;
        }
        const unusedBoost = usedBonusIds.has(cand.id) ? 0 : 100;
        const authenticBoost = cand.isAuthenticQuiz ? 10 : 0;
        const totalScore = unusedBoost + authenticBoost + overlap * 4;
        if (totalScore > bestScore) {
          bestScore = totalScore;
          best = cand;
        }
      }

      if (best) {
        usedBonusIds.add(best.id);
        return {
          id: best.id,
          q: best.q,
          a: best.a,
          options: shuffleList(best.options.slice(0, 4)),
          explanation: best.explanation || '',
          source: best.source || plate.lessonTitle,
        };
      }
    }

    if (lessonsList.length >= 4 && plate.lessonTitle) {
      const otherTitles = shuffleList(
        lessonsList
          .map((l) => l.title)
          .filter((t) => t && t.toLowerCase() !== plate.lessonTitle.toLowerCase()),
      ).slice(0, 3);
      if (otherTitles.length === 3) {
        return {
          id: `${plate.id}_bonus_ctx`,
          q: `Which enquiry in this unit does "${plate.label}" directly support?`,
          a: plate.lessonTitle,
          options: shuffleList([plate.lessonTitle, ...otherTitles]),
          explanation: plate.caption,
          source: plate.lessonTitle,
        };
      }
    }

    return null;
  };

  return activePlates
    .map((plate) => {
      const distractors = shuffleList(
        allLabels.filter((lbl) => lbl.toLowerCase() !== plate.label.toLowerCase()),
      ).slice(0, 3);
      if (distractors.length < 3) return null;
      return {
        ...plate,
        q: `Archive Detective: Identify this primary visual plate (${plate.lessonTitle})`,
        a: plate.label,
        options: shuffleList([plate.label, ...distractors]),
        explanation: plate.caption,
        source: plate.lessonTitle,
        bonusCheck: pickBonusCheck(plate),
      };
    })
    .filter(Boolean);
}

function collectUnitYears(allLessons, isExaminedPoolLesson) {
  const years = new Set();
  (allLessons || []).forEach((lesson, idx) => {
    if (isExaminedPoolLesson && !isExaminedPoolLesson(idx)) return;
    (Array.isArray(lesson.timeline_anchor) ? lesson.timeline_anchor : []).forEach((ta) => {
      const p = parseHistoricalDate(ta.year || ta.date);
      if (p && p.baseYear >= 400 && p.baseYear <= 2030) years.add(String(p.baseYear));
    });
    (lesson.causal_domino_spine?.stages || []).forEach((st) => {
      const p = parseHistoricalDate(st.date);
      if (p && p.baseYear >= 400 && p.baseYear <= 2030) years.add(String(p.baseYear));
    });
    const cloze = stripCleanText(lesson.vocab_cloze_text || '');
    const yrMatches = cloze.match(/\b(1\d{3}|20[0-2]\d)\b/g) || [];
    yrMatches.forEach((y) => years.add(y));
  });
  return [...years].sort((a, b) => Number(a) - Number(b));
}

function findMatchingVocabEntry(rawSlotText, unitWideVocab, lessonIdx) {
  const target = stripCleanText(rawSlotText || '').toLowerCase();
  const targetNoParen = target.replace(/\s*\([^)]*\)/g, '').trim();
  const targetCore = extractCoreKeyword(rawSlotText, true).toLowerCase();

  let fallback = null;
  for (const uv of unitWideVocab) {
    const uvTerm = uv.term.toLowerCase();
    const uvNoParen = uvTerm.replace(/\s*\([^)]*\)/g, '').trim();
    const uvCore = uv.coreTerm.toLowerCase();
    const isMatch =
      uvTerm === target ||
      uvNoParen === targetNoParen ||
      uvCore === targetCore ||
      uvCore === target;
    if (isMatch) {
      if (uv.lessonIdx === lessonIdx) return uv;
      if (!fallback) fallback = uv;
    }
  }
  return fallback;
}

function buildRedPenPool(
  selectedLessons,
  allLessons,
  unitWideVocab,
  unitId,
  resolvedUnitTitle,
  lessonByIdx,
  isSingleLesson,
  isExaminedPoolLesson,
) {
  const isKs2 = String(unitId || '').toLowerCase().startsWith('ks2_');
  const unitYears = collectUnitYears(allLessons, isExaminedPoolLesson);

  const buildFromLessonList = (lessonEntries) => {
    const scripts = [];

    lessonEntries.forEach(({ lesson, idx }) => {
      const rawCloze = stripCleanText(lesson.vocab_cloze_text || '');
      if (!rawCloze || rawCloze.length < 30) return;

      const lTitle = cleanLessonTitle(lesson.title, idx);
      const segments = [];
      const bracketRe = /\[([^\]]+)\]/g;
      let lastPos = 0;
      let match;

      while ((match = bracketRe.exec(rawCloze)) !== null) {
        if (match.index > lastPos) {
          segments.push({ kind: 'text', text: rawCloze.slice(lastPos, match.index) });
        }
        const inner = stripCleanText(match[1]);
        if (inner) {
          segments.push({ kind: 'slot', trueTerm: inner, slotKind: 'vocab' });
        }
        lastPos = match.index + match[0].length;
      }
      if (lastPos < rawCloze.length) {
        segments.push({ kind: 'text', text: rawCloze.slice(lastPos) });
      }

      let slotCount = segments.filter((s) => s.kind === 'slot').length;
      if (slotCount < 3) {
        const expanded = [];
        for (const seg of segments) {
          if (seg.kind !== 'text' || slotCount >= 5) {
            expanded.push(seg);
            continue;
          }
          const yearRe = /\b(1\d{3}|20[0-2]\d)\b/g;
          let yLast = 0;
          let ym;
          while ((ym = yearRe.exec(seg.text)) !== null) {
            if (slotCount >= 5) break;
            if (ym.index > yLast) {
              expanded.push({ kind: 'text', text: seg.text.slice(yLast, ym.index) });
            }
            expanded.push({ kind: 'slot', trueTerm: ym[1], slotKind: 'date' });
            slotCount += 1;
            yLast = ym.index + ym[0].length;
          }
          if (yLast < seg.text.length) {
            expanded.push({ kind: 'text', text: seg.text.slice(yLast) });
          }
        }
        segments.length = 0;
        segments.push(...expanded);
      }

      // Deduplicate & cap at 6 active interactive slots per script
      const seenSlotTerms = new Set();
      const activeSlotIndices = [];
      const normalizedSegments = [];

      segments.forEach((seg) => {
        if (seg.kind !== 'slot') {
          normalizedSegments.push(seg);
          return;
        }
        const key = seg.trueTerm.toLowerCase();
        if (seenSlotTerms.has(key) || activeSlotIndices.length >= 6) {
          normalizedSegments.push({ kind: 'text', text: seg.trueTerm });
          return;
        }
        seenSlotTerms.add(key);
        const segIdx = normalizedSegments.length;
        normalizedSegments.push(seg);
        activeSlotIndices.push(segIdx);
      });

      if (activeSlotIndices.length < 2) return;

      const plainScriptLower = normalizedSegments
        .map((s) => (s.kind === 'slot' ? s.trueTerm : s.text))
        .join('')
        .toLowerCase();

      const targetErrors =
        isKs2 || activeSlotIndices.length <= 3
          ? Math.min(2, activeSlotIndices.length)
          : Math.min(3, Math.max(2, activeSlotIndices.length - 1));

      // Precompute candidate sabotage + fix options for each slot so we only plant credible errors
      const slotMetaBySegIdx = new Map();
      const usedSabotageLower = new Set();

      activeSlotIndices.forEach((segIdx) => {
        const seg = normalizedSegments[segIdx];
        const trueTerm = seg.trueTerm;
        const trueLower = trueTerm.toLowerCase();

        if (seg.slotKind === 'date' || /^\d{4}$/.test(trueTerm)) {
          const trueY = Number(trueTerm);
          const nearUnitYears = shuffleList(
            unitYears.filter(
              (y) =>
                y !== trueTerm &&
                !plainScriptLower.includes(y) &&
                !usedSabotageLower.has(y),
            ),
          ).sort((a, b) => Math.abs(Number(a) - trueY) - Math.abs(Number(b) - trueY));

          const syntheticOffsets = [-12, 9, -7, 14, -18, 21]
            .map((d) => String(trueY + d))
            .filter(
              (y) =>
                Number(y) >= 400 &&
                Number(y) <= 2025 &&
                y !== trueTerm &&
                !plainScriptLower.includes(y),
            );

          const sabotageCandidates = [...nearUnitYears, ...syntheticOffsets];
          const sabotagedText = sabotageCandidates[0] || String(trueY + 10);
          const foilPool = [...nearUnitYears, ...syntheticOffsets].filter(
            (y, i, arr) =>
              y !== trueTerm &&
              y !== sabotagedText &&
              arr.indexOf(y) === i,
          );
          while (foilPool.length < 3) {
            const extra = String(trueY + (foilPool.length + 1) * 6);
            if (extra !== trueTerm && extra !== sabotagedText && !foilPool.includes(extra)) {
              foilPool.push(extra);
            }
          }

          slotMetaBySegIdx.set(segIdx, {
            slotKind: 'date',
            category: 'date',
            definition: `Exact chronological year for this event in ${lTitle}.`,
            sabotagedText,
            fixOptions: shuffleList([trueTerm, ...foilPool.slice(0, 3)]),
          });
          return;
        }

        const matchedVocab = findMatchingVocabEntry(trueTerm, unitWideVocab, idx);
        const category = matchedVocab?.category || classifyVocabCategory(trueTerm, '');
        const definition = matchedVocab?.definition || '';

        const buildCandidateList = (sameCatOnly) =>
          shuffleList(
            unitWideVocab
              .filter((uv) => !sameCatOnly || uv.category === category)
              .map((uv) => extractCoreKeyword(uv.term, false))
              .filter((cand) => {
                const low = cand.toLowerCase();
                return (
                  cand.length >= 2 &&
                  cand.length <= 36 &&
                  low !== trueLower &&
                  !plainScriptLower.includes(low) &&
                  !usedSabotageLower.has(low)
                );
              }),
          ).filter((c, i, arr) => arr.findIndex((x) => x.toLowerCase() === c.toLowerCase()) === i);

        const sameCat = buildCandidateList(true);
        const anyCat = buildCandidateList(false);
        const combinedSabotage = [
          ...sameCat,
          ...anyCat.filter((c) => !sameCat.some((s) => s.toLowerCase() === c.toLowerCase())),
        ];

        const sabotagedText = combinedSabotage[0] || '';
        const foilCandidates = [
          ...sameCat,
          ...anyCat.filter((c) => !sameCat.some((s) => s.toLowerCase() === c.toLowerCase())),
        ].filter(
          (c) =>
            c.toLowerCase() !== trueLower &&
            c.toLowerCase() !== sabotagedText.toLowerCase(),
        );

        slotMetaBySegIdx.set(segIdx, {
          slotKind: 'vocab',
          category,
          definition,
          sabotagedText,
          fixOptions:
            sabotagedText && foilCandidates.length >= 3
              ? shuffleList([trueTerm, ...foilCandidates.slice(0, 3)])
              : [],
        });
      });

      // Choose error slots (prefer slots with full 4-option same-category pools)
      const eligibleErrorIndices = shuffleList(
        activeSlotIndices.filter((segIdx) => {
          const meta = slotMetaBySegIdx.get(segIdx);
          return meta && meta.sabotagedText && meta.fixOptions.length >= 4;
        }),
      );

      const chosenErrorSet = new Set();
      for (const segIdx of eligibleErrorIndices) {
        if (chosenErrorSet.size >= targetErrors) break;
        const meta = slotMetaBySegIdx.get(segIdx);
        const sabLow = meta.sabotagedText.toLowerCase();
        if (usedSabotageLower.has(sabLow)) continue;
        usedSabotageLower.add(sabLow);
        chosenErrorSet.add(segIdx);
      }

      if (chosenErrorSet.size === 0) return;

      const verifiedText = normalizedSegments
        .map((s) => (s.kind === 'slot' ? s.trueTerm : s.text))
        .join('');

      const matchedBlock = lessonByIdx.has(idx)
        ? matchQuestionToNarrativeBlock(lessonByIdx.get(idx), {
            q: verifiedText,
            a: normalizedSegments[eligibleErrorIndices[0]]?.trueTerm || '',
            explanation: verifiedText,
          })
        : { blockIdx: 0, blockTitle: '', fallbackExplanation: verifiedText };

      let slotSerial = 0;
      const tokens = normalizedSegments.map((seg, segIdx) => {
        if (seg.kind !== 'slot') return seg;
        const meta = slotMetaBySegIdx.get(segIdx);
        const isError = chosenErrorSet.has(segIdx);
        const slotId = `slot_${idx}_${slotSerial++}`;
        const trueTerm = seg.trueTerm;
        const sabotagedText = isError ? meta.sabotagedText : '';
        const definition =
          meta.definition ||
          matchedBlock.fallbackExplanation ||
          `Verified specification term: ${trueTerm}.`;

        return {
          kind: 'slot',
          slotId,
          trueTerm,
          displayText: isError ? sabotagedText : trueTerm,
          sabotagedText,
          isError,
          slotKind: meta.slotKind,
          category: meta.category,
          definition,
          fixOptions: isError ? meta.fixOptions : [],
          q: isError
            ? `Examiner's Red Pen (${lTitle}): Replace "${sabotagedText}" with the accurate term.`
            : '',
          a: trueTerm,
          explanation: isError
            ? `"${sabotagedText}" is wrong here. The accurate answer is "${trueTerm}" — ${definition}`
            : `"${trueTerm}" is historically accurate.`,
          source: lTitle,
          unitId,
          unitTitle: resolvedUnitTitle,
          lessonIdx: idx,
          blockIdx: matchedBlock.blockIdx,
          blockTitle: matchedBlock.blockTitle,
        };
      });

      scripts.push({
        id: generateQuestionId(unitId, lTitle, `redpen_${idx}`),
        unitId,
        unitTitle: resolvedUnitTitle,
        lessonIdx: idx,
        lessonTitle: lTitle,
        blockIdx: matchedBlock.blockIdx,
        blockTitle: matchedBlock.blockTitle,
        tokens,
        errorCount: chosenErrorSet.size,
        totalSlots: activeSlotIndices.length,
        verifiedText,
        source: lTitle,
      });
    });

    return scripts;
  };

  let pool = buildFromLessonList(selectedLessons);
  if (pool.length === 0 && !isSingleLesson) {
    const fallbackEntries = allLessons
      .map((lesson, idx) => ({ lesson, idx }))
      .filter(({ idx }) => !isExaminedPoolLesson || isExaminedPoolLesson(idx));
    pool = buildFromLessonList(fallbackEntries);
  }
  return pool;
}

function buildDominoPool(
  selectedLessons,
  allLessons,
  unitId,
  resolvedUnitTitle,
  lessonByIdx,
  isSingleLesson,
  isExaminedPoolLesson,
) {
  const extractLessonChain = (lesson, idx) => {
    const rawStages = lesson.causal_domino_spine?.stages || [];
    if (rawStages.length < 3) return null;

    const lTitle = cleanLessonTitle(lesson.title, idx);
    const stages = [];
    const seenTitles = new Set();

    rawStages.slice(0, 5).forEach((st, sIdx) => {
      const title = maskDatesInText(stripCleanText(st.title || st.heading || ''))
        .replace(/^Stage\s*\d+\s*[:\-–—]\s*/i, '')
        .trim();
      if (!title || title.length < 4) return;
      const tLow = title.toLowerCase();
      if (seenTitles.has(tLow)) return;
      seenTitles.add(tLow);

      const rawSummary =
        st.trigger ||
        st.desc ||
        lesson.workbook_stages?.[sIdx]?.summary ||
        '';
      let summary = extractCompleteSentence(rawSummary);
      if (!summary || summary.length < 10) {
        summary = `${title}.`;
      } else if (summary.length > 260) {
        summary = `${summary.slice(0, 256).replace(/\s+\S*$/, '')}…`;
      }

      const connective =
        stripCleanText(st.connective || '') ||
        'Which directly triggered the next turning point.';

      stages.push({
        id: generateQuestionId(unitId, lTitle, `dom_stage_${sIdx}_${title}`),
        stepIndex: stages.length,
        title,
        summary,
        connective,
        dateDisplay: stripCleanText(st.date || ''),
        actor: stripCleanText(st.actor || ''),
        lessonIdx: idx,
        lessonTitle: lTitle,
      });
    });

    if (stages.length < 3) return null;

    const matchedBlock = lessonByIdx.has(idx)
      ? matchQuestionToNarrativeBlock(lessonByIdx.get(idx), {
          q: `${lTitle} ${stages[0].title}`,
          a: stages[0].title,
          explanation: stages.map((s) => s.title).join(' -> '),
        })
      : { blockIdx: 0, blockTitle: '', fallbackExplanation: '' };

    return {
      id: generateQuestionId(unitId, lTitle, `domino_chain_${idx}`),
      unitId,
      unitTitle: resolvedUnitTitle,
      lessonIdx: idx,
      lessonTitle: lTitle,
      chainTitle: lTitle,
      blockIdx: matchedBlock.blockIdx,
      blockTitle: matchedBlock.blockTitle,
      stages,
      source: lTitle,
      q: `Causal Chain (${lTitle}): Order the turning points from first cause to final consequence.`,
      a: stages.map((s) => s.title).join(' → '),
      explanation: stages
        .map((s, i) => `${i + 1}. ${s.title}${s.dateDisplay ? ` (${s.dateDisplay})` : ''}`)
        .join(' → '),
    };
  };

  let activeChains = selectedLessons
    .map(({ lesson, idx }) => extractLessonChain(lesson, idx))
    .filter(Boolean);

  if (activeChains.length === 0 && !isSingleLesson) {
    activeChains = allLessons
      .map((lesson, idx) =>
        !isExaminedPoolLesson || isExaminedPoolLesson(idx)
          ? extractLessonChain(lesson, idx)
          : null,
      )
      .filter(Boolean);
  }

  // Build unit-wide stage bank for Broken Link Blitz cross-lesson distractors
  const allUnitStages = [];
  allLessons.forEach((lesson, idx) => {
    if (isExaminedPoolLesson && !isExaminedPoolLesson(idx)) return;
    const ch = extractLessonChain(lesson, idx);
    if (ch) {
      ch.stages.forEach((st) => allUnitStages.push(st));
    }
  });

  return activeChains.map((chain) => {
    const chainTitleSet = new Set(chain.stages.map((s) => s.title.toLowerCase()));
    const distractors = shuffleList(
      allUnitStages.filter(
        (st) => st.lessonIdx !== chain.lessonIdx && !chainTitleSet.has(st.title.toLowerCase()),
      ),
    ).filter(
      (st, i, arr) => arr.findIndex((x) => x.title.toLowerCase() === st.title.toLowerCase()) === i,
    );

    return {
      ...chain,
      brokenLinkFoils: distractors.slice(0, 6),
    };
  });
}

function findNarrativeContextSentence(lesson, targetTerm, originalTerm = '', allLessons = []) {
  if (!lesson || !targetTerm) return '';

  const splitSentencesClean = (rawText) =>
    stripCleanText(rawText)
      .replace(/\[\d+(?:\.\d+)*(?:[–\-]\d+(?:\.\d+)*)?\]/g, '')
      .replace(/(\d)\.(\d)/g, '$1_DOT_$2')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.replace(/_DOT_/g, '.').replace(/^\s*\d+\]\s*/, '').trim());

  const candidateWords = [];
  if (targetTerm.includes(' ')) {
    targetTerm
      .split(/\s+/)
      .filter((w) => w.length >= 5)
      .sort((a, b) => b.length - a.length)
      .forEach((w) => candidateWords.push(w));
  }
  candidateWords.unshift(targetTerm);
  if (originalTerm && originalTerm !== targetTerm) candidateWords.push(originalTerm);

  const wordPatterns = candidateWords.map((w) => {
    const esc = String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${esc}(?:s|es)?\\b`, 'i');
  });

  const scanLesson = (targetLesson) => {
    if (!targetLesson) return '';
    // 1. Check lesson.vocab_cloze_text first
    if (targetLesson.vocab_cloze_text) {
      const clozeSentences = splitSentencesClean(targetLesson.vocab_cloze_text);
      for (const re of wordPatterns) {
        const hit = clozeSentences.find((s) => {
          const unbracketed = s.replace(/[\[\]]/g, '');
          return unbracketed.length >= 24 && unbracketed.length <= 280 && re.test(unbracketed);
        });
        if (hit) {
          return hit.replace(/[\[\]]/g, '');
        }
      }
    }

    // 2. Fall back to lesson.narrative_blocks
    const blocks = Array.isArray(targetLesson.narrative_blocks) ? targetLesson.narrative_blocks : [];
    for (const blk of blocks) {
      const plain = stripCleanText(blk?.text || '');
      if (!plain) continue;
      const sentences = splitSentencesClean(plain);
      for (const re of wordPatterns) {
        const hit = sentences.find((s) => s.length >= 24 && s.length <= 280 && re.test(s));
        if (hit) return hit;
      }
    }

    // 3. Fall back to lesson.sources (quote or caption)
    const sources = Array.isArray(targetLesson.sources) ? targetLesson.sources : [];
    for (const src of sources) {
      const plain = stripCleanText([src?.quote, src?.caption].filter(Boolean).join(' '));
      if (!plain) continue;
      const sentences = splitSentencesClean(plain);
      for (const re of wordPatterns) {
        const hit = sentences.find((s) => s.length >= 24 && s.length <= 280 && re.test(s));
        if (hit) return hit;
      }
    }
    return '';
  };

  const directHit = scanLesson(lesson);
  if (directHit) return directHit;

  for (const other of allLessons || []) {
    if (!other || other === lesson) continue;
    const unitHit = scanLesson(other);
    if (unitHit) return unitHit;
  }
  return '';
}

function buildLexiconForgePool(
  selectedLessons,
  allLessons,
  unitId,
  isSingleLesson,
  isExaminedPoolLesson,
) {
  const seenTerms = new Set();
  const pool = [];

  const addFromLessons = (lessonEntries) => {
    lessonEntries.forEach(({ lesson, idx }) => {
      const lTitle = cleanLessonTitle(lesson.title, idx);
      (lesson.vocab || []).forEach((v) => {
        const rawTerm = stripCleanText(v.term || v.word || '');
        const coreTerm = extractCoreKeyword(rawTerm, true);
        if (!coreTerm) return;

        const def = stripCleanText(v.definition || v.def || '');
        const contextSentence = findNarrativeContextSentence(lesson, coreTerm, rawTerm, allLessons);
        const item = analyzeSpellingTerm({
          id: generateQuestionId(unitId, lTitle, `lf_${coreTerm}`),
          term: rawTerm,
          coreTerm,
          definition: def,
          syllables: stripCleanText(v.syllables || ''),
          phonetic: stripCleanText(v.phonetic || v.pronunciation || ''),
          contextSentence,
          lessonTitle: lTitle,
          lessonIdx: idx,
          audio: v.audio || null,
        });
        if (!item) return;
        const lowKey = item.term.toLowerCase();
        if (seenTerms.has(lowKey)) return;

        const check = validateSpellingWord(item);
        if (!check.ok) return;

        seenTerms.add(lowKey);
        pool.push(item);
      });
    });
  };

  addFromLessons(selectedLessons);

  if (pool.length < 5 && !isSingleLesson) {
    const fallbackEntries = allLessons
      .map((lesson, idx) => ({ lesson, idx }))
      .filter(({ idx }) => !isExaminedPoolLesson || isExaminedPoolLesson(idx));
    addFromLessons(fallbackEntries);
  }

  return pool;
}
