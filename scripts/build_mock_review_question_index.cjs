#!/usr/bin/env node
/**
 * scripts/build_mock_review_question_index.cjs
 *
 * Builds `public/data/mock_review_question_index.json` covering all 11 full Edexcel (1HI0)
 * GCSE units on HistoryStep.
 *
 * Aggregates questions strictly from original Hub-authored banks:
 *  1. Canonical lesson `exam_practice` (`data/<unit_id>.json`)
 *  2. Unseen mock bank (`src/engine/mock_exam_bank_*.js`)
 *  3. Summative mock HTML papers (`public/units/<unit_id>/*mock*.html`)
 *
 * Maps each question conservatively to its Key Topic (`ktId`), Lesson (`lessonId`),
 * Narrative Block (`blockIndex`/`stageNum` only when a single block genuinely dominates),
 * or multiple lessons (`multi_lesson`) for cross-era essays.
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'data', 'mock_review_index');
const LEGACY_MONOLITH = path.join(ROOT, 'public', 'data', 'mock_review_question_index.json');
const KDP_BOOK_PRESETS_PATH = path.join(ROOT, 'data', 'kdp_book_mock_presets.json');
const KDP_BOOK_PRESETS = fs.existsSync(KDP_BOOK_PRESETS_PATH)
  ? JSON.parse(fs.readFileSync(KDP_BOOK_PRESETS_PATH, 'utf8'))
  : {};

const UNIT_META = [
  { unitId: 'crime_punishment', slot: 'p1', code: '10', specFile: 'paper1_10_crime_punishment.json', isThematic: true },
  { unitId: 'edexcel_medicine', slot: 'p1', code: '11', specFile: 'paper1_11_medicine_britain.json', isThematic: true },
  { unitId: 'warfare_british_society', slot: 'p1', code: '12', specFile: 'paper1_12_warfare_british_society.json', isThematic: true },
  { unitId: 'migrants_britain', slot: 'p1', code: '13', specFile: 'paper1_13_migrants_britain.json', isThematic: true },
  { unitId: 'anglo_saxon_norman', slot: 'p2b', code: 'B1', specFile: 'paper2_b1_anglo_saxon_norman.json', isThematic: false },
  { unitId: 'richard_and_john', slot: 'p2b', code: 'B2', specFile: 'paper2_b2_richard_and_john.json', isThematic: false },
  { unitId: 'henry_viii_ministers', slot: 'p2b', code: 'B3', specFile: 'paper2_b3_henry_viii_ministers.json', isThematic: false },
  { unitId: 'eee', slot: 'p2b', code: 'B4', specFile: 'paper2_b4_early_elizabethan_england.json', isThematic: false },
  { unitId: 'american_west', slot: 'p2p', code: 'P3', specFile: 'paper2_p3_american_west.json', isThematic: false },
  { unitId: 'spain_new_world', slot: 'p2p', code: 'P1', specFile: 'paper2_p1_spain_new_world.json', isThematic: false },
  { unitId: 'british_america', slot: 'p2p', code: 'P2', specFile: 'paper2_p2_british_america.json', isThematic: false },
  { unitId: 'gcse_cold_war', slot: 'p2p', code: 'P4', specFile: 'paper2_p4_superpower_cold_war.json', isThematic: false },
  { unitId: 'cme_new', slot: 'p2p', code: 'P5', specFile: 'paper2_p5_middle_east.json', isThematic: false },
  { unitId: 'russia_soviet_union', slot: 'p3', code: '30', specFile: 'paper3_30_russia_soviet_union.json', isThematic: false },
  { unitId: 'weimar_nazi_germany', slot: 'p3', code: '31', specFile: 'paper3_31_weimar_nazi_germany.json', isThematic: false },
  { unitId: 'maos_china', slot: 'p3', code: '32', specFile: 'paper3_32_maos_china.json', isThematic: false },
  { unitId: 'usa', slot: 'p3', code: '33', specFile: 'paper3_33_usa_conflict_home_abroad.json', isThematic: false },
];

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'into', 'were', 'was', 'are', 'had',
  'have', 'has', 'been', 'being', 'about', 'between', 'during', 'after', 'before', 'under',
  'over', 'through', 'against', 'their', 'there', 'these', 'those', 'which', 'what', 'when',
  'where', 'why', 'how', 'who', 'whom', 'explain', 'describe', 'write', 'narrative', 'account',
  'analysing', 'analyse', 'importance', 'significance', 'consequence', 'consequences', 'feature',
  'features', 'useful', 'sources', 'source', 'enquiry', 'follow', 'find', 'more', 'give', 'two',
  'things', 'infer', 'main', 'difference', 'views', 'interpretations', 'interpretation', 'agree',
  'statement', 'answer', 'using', 'knowledge', 'historical', 'context', 'period', 'years', 'year',
  'britain', 'british', 'england', 'english', 'germany', 'german', 'american', 'west', 'middle',
  'east', 'palestine', 'israel', 'israeli', 'arab', 'elizabeth', 'elizabethan', 'norman', 'henry',
  'nazi', 'weimar', 'vietnam', 'civil', 'rights', 'medicine', 'crime', 'punishment', 'migration',
  'migrants', 'cold', 'war', 'soviet', 'one', 'way', 'similar', 'different', 'mostly', 'factor',
  'reason', 'reasons', 'events', 'key', 'early', 'late', 'later', 'development', 'developments',
  'change', 'changes', 'impact', 'role', 'effect', 'effects', 'both', 'than', 'other', 'such',
]);

function stripHtml(raw) {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&bull;/gi, '•')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanStem(raw) {
  let s = stripHtml(raw);
  s = s.replace(/^(?:question\s*\d+(?:\s*\([a-d]\))?[\s.:–-]*)/i, '');
  s = s.replace(/^(?:\d+\s*(?:\([a-d]\))?(?:\s*\([ivx]+\))?[\s.:–-]+)/i, '');
  s = s.replace(/^\([a-d]\)(?:\s*\([ivx]+\))?[\s.:–-]+/i, '');
  s = s.replace(/^\([ivx]+\)[\s.:–-]+/i, '');
  s = s.replace(/\s*Explain your answer(?:\s*,\s*using[\s\S]*)?\.?$/i, '');
  s = s.replace(/\s*Complete the table below[\s\S]*$/i, '');
  s = s.replace(/\s*You may use (?:Sources|the following)[\s\S]*$/i, '');
  s = s.replace(/\s*In your answer,?\s*you must[\s\S]*$/i, '');
  s = s.replace(/\s*[\[(]\s*(?:Total\s+for\s+Question\s+\d+\s*=\s*)?\d+\s*(?:\+\s*\d+\s*)?marks?(?:\s*\(\+?\d+\s*spag\))?\s*[\])]\.?$/i, '');
  s = s.replace(/\s*\(\d{1,2}\)\.?$/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

function stemNormKey(stem) {
  return cleanStem(stem)
    .toLowerCase()
    .replace(/[‘’'“”"]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokenize(text) {
  const clean = stripHtml(text)
    .toLowerCase()
    .replace(/[‘’'“”"]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!clean) return [];
  return clean.split(/\s+/).filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

function extractYears(text) {
  const s = String(text || '');
  const years = new Set();
  for (const m of s.matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)) {
    years.add(Number(m[1]));
  }
  const ranges = [];
  for (const m of s.matchAll(/\bc?\.?(\d{4})\s*[–-]\s*c?\.?(\d{2,4})\b/gi)) {
    const start = parseInt(m[1], 10);
    let end = parseInt(m[2], 10);
    if (m[2].length === 2) end = Math.floor(start / 100) * 100 + end;
    if (end >= start) ranges.push([start, end]);
  }
  return { years: [...years], ranges };
}

function extractProperPhrases(text) {
  const s = stripHtml(text);
  const phrases = [];
  for (const m of s.matchAll(/\b([A-Z][a-zA-Z’'-]{2,}(?:\s+(?:of|the|in|and|on|to|de|al|el)\s+[A-Z][a-zA-Z’'-]{2,}|\s+[A-Z0-9][a-zA-Z0-9’'-]{1,})+)\b/g)) {
    const p = m[1].trim();
    if (!/^(?:Explain|Write|Describe|How|Give|What|Suggest|Source|Sources|Interpretation|Interpretations|Question)\b/.test(p)) {
      phrases.push(p.toLowerCase());
    }
  }
  return [...new Set(phrases)];
}

const SHORT_HISTORICAL_TOKENS = new Set([
  'mlk', 'plo', 'un', 'usa', 'ss', 'sa', 'nhs', 'tet', 'jfk', 'lbj',
  'ww1', 'ww2', 'kpd', 'spd', 'dap', 'idf', 'raf', 'dna', 'gdp', 'nato', 'nep',
]);

function buildLessonCatalog(lessons, unitMeta, specJson) {
  const catalog = [];
  lessons.forEach((lesson, idx) => {
    if (unitMeta.unitId === 'cme_new' && (idx === 0 || lesson.id === 'lesson_0' || /KT\s*1\.0\b/i.test(lesson.title || ''))) {
      return;
    }
    const meta = getLessonCodeAndCleanTitle(lesson, idx);
    const ktId = resolveLessonKtId(lesson, unitMeta, specJson);
    const blockTitles = (lesson.narrative_blocks || []).map((b) => stripHtml(b.title || '')).filter(Boolean);
    const stageTitles = (lesson.workbook_stages || []).map((s) => stripHtml(s.title || '')).filter(Boolean);
    const vocabTerms = (lesson.vocab || []).map((v) => stripHtml(v.term || '')).filter(Boolean);
    const keyIndivs = (lesson.key_individuals || lesson.key_figures || []).map((k) => stripHtml(k.name || '')).filter(Boolean);

    const priorityText = [
      meta.cleanTitle,
      ...blockTitles,
      ...stageTitles,
      ...vocabTerms,
      ...keyIndivs,
    ].join(' ');

    const bodyText = (lesson.narrative_blocks || []).map((b) => stripHtml(b.text || '')).join(' ');
    const properPhrases = extractProperPhrases(`${priorityText} ${bodyText}`);

    const rawClean = `${priorityText} ${bodyText}`
      .toLowerCase()
      .replace(/[‘’'“”"]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();

    const rawTokens = rawClean ? rawClean.split(/\s+/) : [];
    const freq = new Map();
    for (const t of rawTokens) {
      if ((t.length >= 3 && !STOPWORDS.has(t)) || SHORT_HISTORICAL_TOKENS.has(t)) {
        freq.set(t, (freq.get(t) || 0) + 1);
      }
    }

    const priorityTokens = [
      ...new Set(
        priorityText
          .toLowerCase()
          .replace(/[‘’'“”"]/g, '')
          .replace(/[^a-z0-9]+/g, ' ')
          .trim()
          .split(/\s+/)
          .filter((t) => (t.length >= 3 && !STOPWORDS.has(t)) || SHORT_HISTORICAL_TOKENS.has(t)),
      ),
    ];

    const bodyTopTokens = [...freq.entries()]
      .filter(([t]) => !priorityTokens.includes(t))
      .sort((a, b) => b[1] - a[1])
      .map(([t]) => t);

    const mergedKeywords = [...new Set([...properPhrases.slice(0, 10), ...priorityTokens, ...bodyTopTokens])].slice(0, 32);

    catalog.push({
      lessonIndex: idx,
      lessonId: lesson.id || `lesson_${idx + 1}`,
      lessonCode: meta.code,
      cleanTitle: meta.cleanTitle,
      ktId,
      keywords: mergedKeywords,
    });
  });
  return catalog;
}

function getLessonCodeAndCleanTitle(lesson, idx) {
  const raw = String(lesson?.title || `Lesson ${idx + 1}`).trim();
  const m = raw.match(/^(KT\s*\d+\.\d+(?:[–-]\d+\.\d+)?)\s*[:–-]\s*(.+)$/i);
  if (m) {
    return {
      code: m[1].replace(/\s+/g, ' ').trim(),
      cleanTitle: m[2].trim(),
    };
  }
  return {
    code: `L${idx + 1}`,
    cleanTitle: raw,
  };
}

function resolveLessonKtId(lesson, unitMeta, specJson) {
  const sections = Array.isArray(specJson?.sections) ? specJson.sections : [];
  const rawTitle = String(lesson?.title || '');
  const ktMatch = rawTitle.match(/KT\s*(\d+)/i);
  const ktNum = ktMatch ? parseInt(ktMatch[1], 10) : null;

  if (unitMeta.isThematic) {
    if (ktNum === 5) {
      const he = sections.find((s) => s.id === 'historic-environment');
      return he ? he.id : 'historic-environment';
    }
    if (ktNum >= 1 && ktNum <= 4) {
      const eraId = `thematic-era-${ktNum}`;
      if (sections.some((s) => s.id === eraId)) return eraId;
    }
  } else if (ktNum >= 1 && ktNum <= 4) {
    const ktId = `key-topic-${ktNum}`;
    if (sections.some((s) => s.id === ktId)) return ktId;
  }
  return sections[0]?.id || '';
}

function classifySlotGroup(paperSlot, qObj = {}) {
  const rawType = String(qObj.type || qObj.questionType || '').toLowerCase();
  const rawCode = String(qObj.qCode || qObj.q_number || qObj.qNumber || '').toLowerCase();
  const text = cleanStem(qObj.question || qObj.questionText || qObj.prompt || qObj.question_text || '').toLowerCase();
  const marks = parseInt(qObj.marks || qObj.tariff || 0, 10) || 0;
  const combined = `${rawType} ${rawCode} ${text}`;

  if (paperSlot === 'p1') {
    if (/follow[\s_-]?up|2\s*\(b\)|q2b/.test(combined)) return 'p1_q2b';
    if (/how\s+useful|utility|2\s*\(a\)|q2a/.test(combined)) return 'p1_q2a';
    if (/describe\s+(?:one|two)\s+features?|feature|q1/.test(combined) && marks <= 4) return 'p1_q1';
    if (/similar|different|explain\s+one\s+way|comparison|q3/.test(combined) && marks <= 4) return 'p1_q3';
    if (/how\s+far\s+do\s+you\s+agree|verdict|16|q5|q6/.test(combined) || marks >= 16) return 'p1_q56';
    if (/explain\s+why|causation|q4/.test(combined) || marks === 12) return 'p1_q4';
  }

  if (paperSlot === 'p2b') {
    if (/describe\s+(?:one|two)\s+features?|feature|\b1\s*\([ab]\)|4\s*\(a\)|q1/.test(combined) && marks <= 4) return 'p2b_q1';
    if (/how\s+far\s+do\s+you\s+agree|verdict|4\s*\(c\)|q3|q4/.test(combined) || marks >= 16) return 'p2b_q34';
    if (/explain\s+why|causation|4\s*\(b\)|q2/.test(combined) || marks === 12) return 'p2b_q2';
  }

  if (paperSlot === 'p2p') {
    if (/consequence|\b1\s*\([ab]\)|q1/.test(combined) && marks <= 8) return 'p2p_q1';
    if (/narrative\s+account|\bq2\b/.test(combined)) return 'p2p_q2';
    if (/importance\s+of|significance\s+of|\bq3/.test(combined)) return 'p2p_q3';
  }

  if (paperSlot === 'p3') {
    if (/infer\s+from\s+source|\bq1\b/.test(combined) && marks <= 4) return 'p3_q1';
    if (/how\s+far\s+do\s+you\s+agree\s+with\s+interpretation|interp_verdict|3\s*\(d\)|q3d/.test(combined) || marks >= 16) return 'p3_q3d';
    if (/one\s+reason\s+why\s+interpretations|interp_why|3\s*\(c\)|q3c/.test(combined)) return 'p3_q3c';
    if (/main\s+difference|interp_diff|3\s*\(b\)|q3b/.test(combined)) return 'p3_q3b';
    if (/how\s+useful|utility|3\s*\(a\)|q3a/.test(combined)) return 'p3_q3a';
    if (/explain\s+why|causation|\bq2\b/.test(combined) || marks === 12) return 'p3_q2';
  }

  return null;
}

function scoreTextAgainstTarget(qData, targetText, targetTitle, targetYears, targetIsTitle = false) {
  const lowerTarget = String(targetText || '').toLowerCase();
  const lowerTitle = String(targetTitle || '').toLowerCase();
  let score = 0;

  // 1. Proper phrases (strong signal)
  for (const phrase of qData.properPhrases) {
    if (lowerTitle.includes(phrase)) score += 6;
    else if (lowerTarget.includes(phrase)) score += 3.5;
  }

  // 2. Years & year ranges
  for (const yr of qData.years) {
    if (targetYears.years.includes(yr)) {
      score += targetIsTitle ? 5 : 3;
    } else if (targetYears.ranges.some(([a, b]) => yr >= a && yr <= b)) {
      score += 2.5;
    }
  }
  for (const [qs, qe] of qData.ranges) {
    for (const [ts, te] of targetYears.ranges) {
      const overlap = Math.min(qe, te) - Math.max(qs, ts);
      if (overlap >= 0) score += 2.5;
    }
  }

  // 3. Token overlap
  const titleTokens = new Set(tokenize(lowerTitle));
  const targetTokens = new Set(tokenize(lowerTarget));
  for (const tok of qData.tokens) {
    if (titleTokens.has(tok)) score += targetIsTitle ? 2.6 : 3.5;
    else if (targetTokens.has(tok)) score += 1.0;
  }

  return score;
}

function inferEraRangeHint(stem) {
  const s = String(stem || '').toLowerCase();
  const eras = [];
  if (/medieval|c\.?1000|c\.?1250|c\.?800|wergild|viking|anglo-saxon|norman|four humours|black death/.test(s)) eras.push(1);
  if (/early modern|renaissance|c\.?1500|c\.?1700|witchcraft|huguenot|walloon|vesalius|harvey|great plague|1665/.test(s)) eras.push(2);
  if (/18th|19th|eighteenth|nineteenth|c\.?1700–c\.?1900|c\.?1800|industrial|peel|whitechapel|cholera|pasteur|lister|snow|jenner|nightingale|irish/.test(s)) eras.push(3);
  if (/modern|c\.?1900|20th|twentieth|fleming|penicillin|nhs|dna|windrush|commonwealth|capital punishment|1965|20th/.test(s)) eras.push(4);
  return [...new Set(eras)];
}

function mapQuestionToLessonsAndBlocks(qItem, unitMeta, lessons, specJson) {
  const slotGroup = qItem.slotGroup;
  const searchStr = [qItem.stem, qItem.topicHint, qItem.stimulusHint].filter(Boolean).join(' ');
  const qData = {
    tokens: [...new Set(tokenize(searchStr))],
    properPhrases: extractProperPhrases(searchStr),
    ...extractYears(searchStr),
  };

  // Pure AO3/AO4 source/interpretation stems without factual topic context
  if (['p3_q1', 'p3_q3b', 'p3_q3c'].includes(slotGroup) && qData.tokens.length < 2 && !qItem.lockedLessonId) {
    return {
      ktId: '',
      linkScope: 'none',
      lessonTargets: [],
      blockIndex: null,
      stageNum: null,
      blockTitle: '',
    };
  }

  // Explicit curated multi-lesson lock (e.g. KDP Revision Book unseen practice papers)
  if (Array.isArray(qItem.lockedLessonIds) && qItem.lockedLessonIds.length > 0) {
    const pickedTargets = qItem.lockedLessonIds
      .map((lid) => {
        const idx = lessons.findIndex((l) => l.id === lid);
        if (idx === -1) return null;
        const lObj = lessons[idx];
        const meta = getLessonCodeAndCleanTitle(lObj, idx);
        return {
          lessonIndex: idx,
          lessonId: lObj.id,
          lessonCode: meta.code,
          cleanTitle: meta.cleanTitle,
          ktId: resolveLessonKtId(lObj, unitMeta, specJson),
        };
      })
      .filter(Boolean);
    if (pickedTargets.length > 0) {
      return {
        ktId: qItem.lockedKtId || pickedTargets[0].ktId,
        linkScope: pickedTargets.length > 1 ? 'multi_lesson' : 'lesson',
        lessonTargets: pickedTargets,
        blockIndex: null,
        stageNum: null,
        blockTitle: '',
      };
    }
  }

  const isHistoricEnvOnly = ['p1_q1', 'p1_q2a', 'p1_q2b'].includes(slotGroup);
  const isThematicOnly = unitMeta.isThematic && ['p1_q3', 'p1_q4', 'p1_q56'].includes(slotGroup);

  const candidateLessons = lessons
    .map((lesson, idx) => ({ lesson, idx, ktId: resolveLessonKtId(lesson, unitMeta, specJson) }))
    .filter(({ lesson, idx, ktId }) => {
      if (unitMeta.unitId === 'cme_new' && (idx === 0 || lesson.id === 'lesson_0' || /KT\s*1\.0\b/i.test(lesson.title || ''))) {
        return false;
      }
      if (isHistoricEnvOnly) return ktId === 'historic-environment';
      if (isThematicOnly) return ktId !== 'historic-environment';
      return true;
    });

  // Score every candidate lesson and its 5 narrative blocks
  const scoredLessons = candidateLessons.map(({ lesson, idx, ktId }) => {
    const meta = getLessonCodeAndCleanTitle(lesson, idx);
    const lessonYears = extractYears(lesson.title || '');
    const vocabText = (lesson.vocab || []).map((v) => `${v.term || ''} ${v.definition || ''}`).join(' ');
    const lessonAllText = [
      lesson.title,
      vocabText,
      ...(lesson.narrative_blocks || []).map((b) => `${b.title || ''} ${b.text || ''}`),
      ...(lesson.workbook_stages || []).map((st) => `${st.title || ''} ${st.question || ''}`),
    ].join(' ');

    let lessonScore = scoreTextAgainstTarget(qData, lessonAllText, meta.cleanTitle, lessonYears, true);
    if (qItem.lockedLessonId && lesson.id === qItem.lockedLessonId) {
      lessonScore += 18;
    }

    const blocks = Array.isArray(lesson.narrative_blocks) ? lesson.narrative_blocks : [];
    const stages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
    const blockScores = blocks.map((b, bIdx) => {
      const stage = stages[bIdx] || {};
      const bTitle = stripHtml(b.title || stage.title || `Block ${bIdx + 1}`);
      const bBody = `${bTitle} ${stripHtml(b.text || '')} ${stripHtml(stage.question || '')}`;
      const bYears = extractYears(`${bTitle} ${stripHtml(b.text || '')}`);
      const bScore = scoreTextAgainstTarget(qData, bBody, bTitle, bYears, false);
      return { blockIndex: bIdx, stageNum: bIdx + 1, blockTitle: bTitle, score: bScore };
    });

    const sortedBlocks = [...blockScores].sort((a, b) => b.score - a.score);
    const bestBlock = sortedBlocks[0] || null;
    const secondBlock = sortedBlocks[1] || null;

    if (bestBlock) {
      lessonScore += bestBlock.score * 0.65;
    }

    return {
      lessonIndex: idx,
      lessonId: lesson.id || `lesson_${idx + 1}`,
      lessonCode: meta.code,
      cleanTitle: meta.cleanTitle,
      ktId,
      score: lessonScore,
      bestBlock,
      secondBlock,
    };
  });

  scoredLessons.sort((a, b) => b.score - a.score);
  const top = scoredLessons[0];
  if (!top || top.score < 1.5) {
    return {
      ktId: isHistoricEnvOnly ? 'historic-environment' : '',
      linkScope: 'none',
      lessonTargets: [],
      blockIndex: null,
      stageNum: null,
      blockTitle: '',
    };
  }

  // Detect broad multi-lesson / cross-era questions (especially Paper 1 Q3 comparison, Q4, Q5/6, or broad essays)
  const isBroadEssayOrComparison = ['p1_q3', 'p1_q4', 'p1_q56', 'p2b_q34', 'p3_q3d'].includes(slotGroup);
  const eraHints = isThematicOnly ? inferEraRangeHint(qItem.stem) : [];
  const multiLessonMatches = scoredLessons.filter(
    (sl, i) => i === 0 || (sl.score >= 4 && sl.score >= top.score * 0.58),
  );

  // If thematic cross-era (e.g. "similar to... in medieval England" or c1250–c1700), pick top lesson per hinted era
  let selectedTargets = [];
  if (isThematicOnly && eraHints.length >= 2) {
    for (const eraNum of eraHints) {
      const hit = scoredLessons.find((sl) => sl.ktId === `thematic-era-${eraNum}` && sl.score >= 2);
      if (hit && !selectedTargets.some((t) => t.lessonId === hit.lessonId)) {
        selectedTargets.push(hit);
      }
    }
  }
  if (selectedTargets.length === 0) {
    selectedTargets = isBroadEssayOrComparison && multiLessonMatches.length >= 2
      ? multiLessonMatches.slice(0, 3)
      : [top];
  }

  // Decide ktId (if multi-era thematic, use 'cross_period' unless all hits are in same KT)
  const distinctKts = [...new Set(selectedTargets.map((t) => t.ktId).filter(Boolean))];
  let resolvedKtId = top.ktId;
  if (isThematicOnly && (distinctKts.length >= 2 || (eraHints.length >= 2 && slotGroup === 'p1_q3'))) {
    resolvedKtId = 'cross_period';
  }

  // Determine conservative linkScope: 'block' | 'lesson' | 'multi_lesson'
  const blockEligibleSlot = ['p1_q1', 'p1_q2a', 'p1_q2b', 'p2b_q1', 'p2p_q1', 'p2p_q3', 'p3_q3a'].includes(slotGroup);
  if (selectedTargets.length >= 2) {
    return {
      ktId: resolvedKtId,
      linkScope: 'multi_lesson',
      lessonTargets: selectedTargets.map((t) => ({
        lessonIndex: t.lessonIndex,
        lessonId: t.lessonId,
        lessonCode: t.lessonCode,
        cleanTitle: t.cleanTitle,
        ktId: t.ktId,
      })),
      blockIndex: null,
      stageNum: null,
      blockTitle: '',
    };
  }

  const bestB = top.bestBlock;
  const secondB = top.secondBlock;
  const blockDominates =
    blockEligibleSlot &&
    bestB &&
    bestB.score >= 3.2 &&
    (!secondB || bestB.score >= secondB.score * 1.4 || bestB.score - secondB.score >= 2.5);

  if (blockDominates) {
    return {
      ktId: resolvedKtId,
      linkScope: 'block',
      lessonTargets: [
        {
          lessonIndex: top.lessonIndex,
          lessonId: top.lessonId,
          lessonCode: top.lessonCode,
          cleanTitle: top.cleanTitle,
          ktId: top.ktId,
        },
      ],
      blockIndex: bestB.blockIndex,
      stageNum: bestB.stageNum,
      blockTitle: bestB.blockTitle,
    };
  }

  return {
    ktId: resolvedKtId,
    linkScope: 'lesson',
    lessonTargets: [
      {
        lessonIndex: top.lessonIndex,
        lessonId: top.lessonId,
        lessonCode: top.lessonCode,
        cleanTitle: top.cleanTitle,
        ktId: top.ktId,
      },
    ],
    blockIndex: null,
    stageNum: null,
    blockTitle: '',
  };
}

function parseSummativeMockHtml(filePath, unitMeta) {
  const rawHtml = fs.readFileSync(filePath, 'utf8');
  const titleMatch = rawHtml.match(/<title>([^<]+)<\/title>/i);
  let paperTitle = stripHtml(titleMatch ? titleMatch[1] : path.basename(filePath, '.html'));
  paperTitle = paperTitle
    .replace(/\s*\|\s*HistoryStep.*$/i, '')
    .replace(/\s*[—-]\s*Complete Exam Pack.*$/i, '')
    .replace(/\s*[—-]\s*Collated Exam Pack.*$/i, '')
    .trim();

  // Strip inline emphasis tags without adding newlines so multi-tag stems remain 1 line
  const cleaned = rawHtml
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/?(?:strong|b|em|i|u|span|a)\b[^>]*>/gi, ' ')
    .replace(/<(?:br|p|div|li|h[1-6]|tr|td|th)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&bull;/gi, '•')
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+/g, ' ');

  const lines = cleaned.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const extracted = [];
  const seenLocal = new Set();

  const pushExtracted = (slotId, stem, choiceVal = '') => {
    const clean = cleanStem(stem);
    if (!clean || clean.length < 15) return;
    if (/^(?:Explain two of the following|Complete the table|DO NOT WRITE|BLANK PAGE)/i.test(clean)) return;
    const dedupKey = `${slotId}::${stemNormKey(clean)}`;
    if (seenLocal.has(dedupKey)) return;
    seenLocal.add(dedupKey);
    extracted.push({ slotId, stem: clean, choiceVal });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const nextLine = lines[i + 1] || '';

    if (unitMeta.slot === 'p1') {
      if (/(?:^\(?1\s*\(?a\)?\)?|\(a\))\s*Describe one feature of/i.test(line) || (!seenLocal.has('p1_q1a_seen') && /^Describe one feature of/i.test(line))) {
        seenLocal.add('p1_q1a_seen');
        pushExtracted('p1_q1a', line);
      } else if (/(?:^\(?1\s*\(?b\)?\)?|\(b\))\s*Describe one feature of/i.test(line) || (seenLocal.has('p1_q1a_seen') && /^Describe one feature of/i.test(line))) {
        pushExtracted('p1_q1b', line);
      } else if (/How useful are Sources A and B for an enquiry/i.test(line)) {
        pushExtracted('p1_q2a', line);
      } else if (/How could you follow up Source/i.test(line)) {
        pushExtracted('p1_q2b', line);
      } else if (/Explain one way in which/i.test(line)) {
        pushExtracted('p1_q3', line);
      } else if (/^(?:\d+\s*)?Explain why\b/i.test(line)) {
        pushExtracted('p1_q4', line);
      } else if (/How far do you agree\?/i.test(line)) {
        // Check if quote is on the same line or the previous line
        if (/^[56]\s*['‘"“]|^['‘"“]/.test(line)) {
          pushExtracted('p1_q56', line, /^[5]\b/.test(line) ? 'Q5' : /^[6]\b/.test(line) ? 'Q6' : '');
        } else if (i > 0 && /['‘"“].+['’"”]/.test(lines[i - 1])) {
          const prev = lines[i - 1];
          pushExtracted('p1_q56', `${prev} How far do you agree?`, /^[5]\b/.test(prev) ? 'Q5' : /^[6]\b/.test(prev) ? 'Q6' : '');
        }
      }
    } else if (unitMeta.slot === 'p2b') {
      if (/(?:1\s*\(a\)|4\s*\(a\)|^\(a\))\s*Describe (?:one|two) features? of/i.test(line) || (!seenLocal.has('p2b_q1a_seen') && /^Describe (?:one|two) features? of/i.test(line))) {
        seenLocal.add('p2b_q1a_seen');
        pushExtracted('p2b_q1a', line);
      } else if (/(?:1\s*\(b\)|^\(b\))\s*Describe one feature of/i.test(line) || (seenLocal.has('p2b_q1a_seen') && /^Describe one feature of/i.test(line))) {
        pushExtracted('p2b_q1b', line);
      } else if (/^(?:2|1\s*\(c\)|4\s*\(b\)|\(b\))?\s*Explain why\b/i.test(line)) {
        pushExtracted('p2b_q2', line);
      } else if (/How far do you agree\?/i.test(line)) {
        if (/(?:^\(c\)\([i]+\)|^[34]\s*['‘"“]|^['‘"“])/i.test(line)) {
          pushExtracted('p2b_q34', line, /3|\(i\)/i.test(line.slice(0, 8)) ? 'Q3' : /4|\(ii\)/i.test(line.slice(0, 8)) ? 'Q4' : '');
        } else if (i > 0 && /['‘"“].+['’"”]/.test(lines[i - 1])) {
          const prev = lines[i - 1];
          pushExtracted('p2b_q34', `${prev} How far do you agree?`, /^[3]\b/.test(prev) ? 'Q3' : /^[4]\b/.test(prev) ? 'Q4' : '');
        }
      }
    } else if (unitMeta.slot === 'p2p') {
      if (/(?:1\s*\(a\)|^\(a\))\s*Explain one consequence of/i.test(line) || (!seenLocal.has('p2p_q1a_seen') && /^Explain one consequence of/i.test(line))) {
        seenLocal.add('p2p_q1a_seen');
        pushExtracted('p2p_q1a', line);
      } else if (/(?:1\s*\(b\)|^\(b\))\s*Explain one consequence of/i.test(line) || (seenLocal.has('p2p_q1a_seen') && /^Explain one consequence of/i.test(line))) {
        pushExtracted('p2p_q1b', line);
      } else if (/^(?:2[.)]?\s*)?Write a narrative account/i.test(line)) {
        pushExtracted('p2p_q2', line);
      } else if (/^(?:[•*-]\s*)?(?:Option\s+[A-C]\s*:\s*)?(?:Explain\s+)?[Tt]he importance of\b/i.test(line)) {
        const strippedOpt = line.replace(/^(?:[•*-]\s*)?Option\s+[A-C]\s*:\s*/i, '').trim();
        const cleanImp = /^Explain\b/i.test(strippedOpt) ? strippedOpt : `Explain ${strippedOpt.charAt(0).toLowerCase()}${strippedOpt.slice(1)}`;
        pushExtracted('p2p_q3', cleanImp);
      } else if (/Explain the importance of\b/i.test(line) && nextLine) {
        pushExtracted('p2p_q3', line);
      }
    } else if (unitMeta.slot === 'p3') {
      if (/^(?:1\s*)?Give two things you can infer from Source A/i.test(line)) {
        pushExtracted('p3_q1', line);
      } else if (/^(?:2\s*)?Explain why\b/i.test(line)) {
        pushExtracted('p3_q2', line);
      } else if (/^(?:3\s*\(?a\)?\s*)?How useful are Sources B and C/i.test(line)) {
        pushExtracted('p3_q3a', line);
      } else if (/^(?:3\s*\(?b\)?\s*)?What is the main difference between the views/i.test(line)) {
        pushExtracted('p3_q3b', line);
      } else if (/^(?:3\s*\(?c\)?\s*)?Suggest one reason why Interpretations 1 and 2/i.test(line)) {
        pushExtracted('p3_q3c', line);
      } else if (/^(?:3\s*\(?d\)?\s*)?How far do you agree with Interpretation 2/i.test(line)) {
        pushExtracted('p3_q3d', line);
      }
    }
  }

  return {
    id: path.basename(filePath, '.html'),
    title: paperTitle,
    extracted,
  };
}

async function main() {
  const bankModule = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'mock_exam_bank_data.js')).href);
  const UNIT_LESSON_MOCK_QUESTIONS = bankModule.UNIT_LESSON_MOCK_QUESTIONS || {};

  const indexOut = {
    generatedAt: new Date().toISOString(),
    units: {},
  };

  let totalQuestions = 0;
  let totalMockPapers = 0;

  for (const unitMeta of UNIT_META) {
    const { unitId, slot, specFile } = unitMeta;
    const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${unitId}.json`), 'utf8'));
    const specJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', specFile), 'utf8'));
    const lessons = Array.isArray(unitData.lessons) ? unitData.lessons : [];

    const byNormKey = new Map();
    const rawMockPapers = [];

    const registerQuestion = ({
      slotGroup,
      stem,
      sourceTag,
      lockedLessonId = null,
      lockedLessonIds = null,
      lockedKtId = null,
      preferSourceFirst = false,
      topicHint = '',
      stimulusHint = '',
      eqNum = null,
    }) => {
      const cleaned = cleanStem(stem);
      if (!cleaned || cleaned.length < 15 || !slotGroup) return null;
      const dedupKey = `${slotGroup}::${stemNormKey(cleaned)}`;
      if (byNormKey.has(dedupKey)) {
        const existing = byNormKey.get(dedupKey);
        if (sourceTag) {
          if (preferSourceFirst) {
            existing.sources = [sourceTag, ...existing.sources.filter((s) => s !== sourceTag)];
          } else if (!existing.sources.includes(sourceTag)) {
            existing.sources.push(sourceTag);
          }
        }
        if (eqNum && !existing.eqNum) existing.eqNum = eqNum;
        if (lockedLessonId && !existing.lockedLessonId) existing.lockedLessonId = lockedLessonId;
        if (Array.isArray(lockedLessonIds) && lockedLessonIds.length > 0) {
          existing.lockedLessonIds = lockedLessonIds;
        }
        if (lockedKtId) existing.lockedKtId = lockedKtId;
        return existing;
      }

      const qItem = {
        slotGroup,
        stem: cleaned,
        sources: sourceTag ? [sourceTag] : [],
        lockedLessonId,
        lockedLessonIds,
        lockedKtId,
        topicHint,
        stimulusHint,
        eqNum,
      };
      byNormKey.set(dedupKey, qItem);
      return qItem;
    };

    // 1. Canonical lesson exam_practice
    lessons.forEach((lesson, lIdx) => {
      if (unitId === 'cme_new' && (lIdx === 0 || lesson.id === 'lesson_0' || /KT\s*1\.0\b/i.test(lesson.title || ''))) {
        return;
      }
      const epList = Array.isArray(lesson.exam_practice)
        ? lesson.exam_practice
        : Array.isArray(lesson.exam_practice?.questions)
          ? lesson.exam_practice.questions
          : [];
      epList.forEach((q, qIdx) => {
        const sg = classifySlotGroup(slot, q);
        if (!sg) return;
        const stim = Array.isArray(q.bullet_points) ? q.bullet_points.join(' ') : Array.isArray(q.stimulus) ? q.stimulus.join(' ') : '';
        registerQuestion({
          slotGroup: sg,
          stem: q.question || q.prompt || q.questionText || '',
          sourceTag: 'Hub Practice',
          lockedLessonId: lesson.id,
          stimulusHint: stim,
          eqNum: qIdx + 1,
        });
      });
    });

    // 2. Unseen mock bank (`UNIT_LESSON_MOCK_QUESTIONS[unitId]`)
    const unitBank = UNIT_LESSON_MOCK_QUESTIONS[unitId] || {};
    for (const [lessonId, qs] of Object.entries(unitBank)) {
      if (unitId === 'cme_new' && lessonId === 'lesson_0') continue;
      const lessonObj = lessons.find((l) => l.id === lessonId);
      const epList = lessonObj
        ? Array.isArray(lessonObj.exam_practice)
          ? lessonObj.exam_practice
          : lessonObj.exam_practice?.questions || []
        : [];

      (qs || []).forEach((mq, mIdx) => {
        const sg = classifySlotGroup(slot, mq);
        if (!sg) return;
        const stim = Array.isArray(mq.stimulus) ? mq.stimulus.join(' ') : '';
        registerQuestion({
          slotGroup: sg,
          stem: mq.questionText || mq.question || '',
          sourceTag: mq.mockTitle && !/Practice Station/i.test(mq.mockTitle) ? mq.mockTitle : 'Hub Mock Bank',
          lockedLessonId: lessonId,
          stimulusHint: stim,
          eqNum: epList.length + mIdx + 1,
        });
      });
    }

    // 3. Summative Mock Paper HTMLs (`public/units/<unitId>/*mock*.html`)
    const htmlDir = path.join(ROOT, 'public', 'units', unitId);
    if (fs.existsSync(htmlDir)) {
      const files = fs
        .readdirSync(htmlDir)
        .filter(
          (f) =>
            /mock/i.test(f) &&
            !/mark_?scheme|model_?answer|sources_booklet|question_booklet/i.test(f) &&
            f.endsWith('.html'),
        )
        .sort();

      for (const file of files) {
        const parsed = parseSummativeMockHtml(path.join(htmlDir, file), unitMeta);
        if (parsed.extracted.length === 0) continue;

        const paperSlots = {};
        const q3Options = [];

        parsed.extracted.forEach((ex) => {
          const sg =
            ex.slotId === 'p1_q1a' || ex.slotId === 'p1_q1b'
              ? 'p1_q1'
              : ex.slotId === 'p2b_q1a' || ex.slotId === 'p2b_q1b'
                ? 'p2b_q1'
                : ex.slotId === 'p2p_q1a' || ex.slotId === 'p2p_q1b'
                  ? 'p2p_q1'
                  : ex.slotId;

          const item = registerQuestion({
            slotGroup: sg,
            stem: ex.stem,
            sourceTag: parsed.title,
          });
          if (!item) return;

          if (ex.slotId === 'p2p_q3') {
            q3Options.push(item);
          } else if (ex.slotId === 'p1_q56' || ex.slotId === 'p2b_q34' || ex.slotId === 'p3_q2') {
            paperSlots[ex.slotId] = paperSlots[ex.slotId] || [];
            paperSlots[ex.slotId].push(item);
          } else if (!paperSlots[ex.slotId]) {
            paperSlots[ex.slotId] = item;
          }
        });

        // Only expose full paper quick-fill presets for genuine multi-question mock papers (not single mini-mocks unless >= 3 questions)
        const isMiniMock = /minimock/i.test(parsed.id);
        if (!isMiniMock && parsed.extracted.length >= 3) {
          rawMockPapers.push({
            id: parsed.id,
            title: parsed.title,
            paperSlots,
            q3Options,
          });
        }
      }
    }

    // 4. KDP Revision Book Unseen Practice Papers (`data/kdp_book_mock_presets.json`)
    const bookPresets = Array.isArray(KDP_BOOK_PRESETS[unitId]) ? KDP_BOOK_PRESETS[unitId] : [];
    for (let bi = bookPresets.length - 1; bi >= 0; bi -= 1) {
      const preset = bookPresets[bi];
      const paperSlots = {};
      const q3Options = [];
      for (const q of preset.questions || []) {
        const item = registerQuestion({
          slotGroup: q.slotGroup,
          stem: q.stem,
          sourceTag: preset.title,
          lockedLessonId: q.lockedLessonId || null,
          lockedLessonIds: q.lockedLessonIds || null,
          lockedKtId: q.lockedKtId || null,
          preferSourceFirst: true,
          stimulusHint: q.stimulusHint || '',
        });
        if (!item) continue;
        if (q.slotId === 'p2p_q3') {
          q3Options.push(item);
        } else if (q.slotId === 'p1_q56' || q.slotId === 'p2b_q34' || q.slotId === 'p3_q2') {
          paperSlots[q.slotId] = paperSlots[q.slotId] || [];
          paperSlots[q.slotId].push(item);
        } else if (!paperSlots[q.slotId]) {
          paperSlots[q.slotId] = item;
        }
      }
      if (Object.keys(paperSlots).length > 0 || q3Options.length > 0) {
        rawMockPapers.unshift({
          id: preset.id,
          title: preset.title,
          bookPages: preset.bookPages || '',
          selfMarkPage: preset.selfMarkPage || '',
          paperSlots,
          q3Options,
        });
      }
    }

    // Finalize IDs, lesson/block mappings, and group by slotGroup
    const questionsBySlot = {};
    let qCounter = 1;
    for (const item of byNormKey.values()) {
      const mapping = mapQuestionToLessonsAndBlocks(item, unitMeta, lessons, specJson);
      const qId = `${unitId}_q${qCounter++}`;
      item.id = qId;

      const outObj = {
        id: qId,
        slotGroup: item.slotGroup,
        stem: item.stem,
        sources: item.sources.slice(0, 3),
        ktId: mapping.ktId,
        linkScope: mapping.linkScope,
        lessonTargets: mapping.lessonTargets,
        ...(mapping.blockIndex !== null ? { blockIndex: mapping.blockIndex, stageNum: mapping.stageNum, blockTitle: mapping.blockTitle } : {}),
        ...(item.eqNum ? { eqNum: item.eqNum } : {}),
      };

      if (!questionsBySlot[item.slotGroup]) questionsBySlot[item.slotGroup] = [];
      questionsBySlot[item.slotGroup].push(outObj);
      totalQuestions += 1;
    }

    // Sort questions within each slotGroup cleanly (Mock Papers first, then Past Papers, then Hub Practice)
    for (const sg of Object.keys(questionsBySlot)) {
      questionsBySlot[sg].sort((a, b) => a.stem.localeCompare(b.stem));
    }

    // Resolve mockPapers slot references to final question IDs
    const mockPapers = rawMockPapers.map((mp) => {
      const slotsOut = {};
      for (const [k, v] of Object.entries(mp.paperSlots)) {
        if (Array.isArray(v)) {
          slotsOut[k] = k === 'p3_q2' && v.length === 1 ? v[0].id : v.map((x) => x.id);
        } else if (v && v.id) {
          slotsOut[k] = v.id;
        }
      }
      if (mp.q3Options.length > 0) {
        slotsOut.p2p_q3_options = mp.q3Options.map((x) => x.id);
      }
      totalMockPapers += 1;
      return {
        id: mp.id,
        title: mp.title,
        ...(mp.bookPages ? { bookPages: mp.bookPages } : {}),
        ...(mp.selfMarkPage ? { selfMarkPage: mp.selfMarkPage } : {}),
        slots: slotsOut,
      };
    });

    const lessonCatalog = buildLessonCatalog(lessons, unitMeta, specJson);

    indexOut.units[unitId] = {
      unitId,
      slot,
      mockPapers,
      lessonCatalog,
      questionsBySlot,
    };
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  if (fs.existsSync(LEGACY_MONOLITH)) {
    fs.unlinkSync(LEGACY_MONOLITH);
  }
  let maxShardKb = 0;
  for (const [unitId, unitObj] of Object.entries(indexOut.units)) {
    const shardPath = path.join(OUT_DIR, `${unitId}.json`);
    const payload = { generatedAt: indexOut.generatedAt, ...unitObj };
    fs.writeFileSync(shardPath, JSON.stringify(payload), 'utf8');
    const kb = fs.statSync(shardPath).size / 1024;
    if (kb > maxShardKb) maxShardKb = kb;
  }
  console.log(`Built ${Object.keys(indexOut.units).length} shards in ${OUT_DIR} (max ${maxShardKb.toFixed(1)} KB): ${totalQuestions} unique questions, ${totalMockPapers} summative mock paper presets.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
