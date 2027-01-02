#!/usr/bin/env node
/**
 * scripts/export_kdp_fixit_quiz_data.mjs
 *
 * Exports compact, zero-GDPR, 100% static JSON datasets for the HistoryStep
 * "Fix-It" Quiz Checker (`public/q/index.html`), sourced 1-to-1 from the 5
 * full-colour KDP Revision Guide configs and quiz builders.
 *
 * Output:
 *   public/q/data/{eee,cw,cme,wng,med}.json
 *   public/q/data/index.json
 *
 * URL format printed on quiz page QRs:
 *   https://historystep.co.uk/q/?b=<code>&p=<1..8>
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { CME_COLOUR_CONFIG } from './lib/colour_rev_config_cme.mjs';
import { COLD_WAR_COLOUR_CONFIG } from './lib/colour_rev_config_cold_war.mjs';
import { MEDICINE_COLOUR_CONFIG } from './lib/colour_rev_config_medicine.mjs';
import { WEIMAR_COLOUR_CONFIG } from './lib/colour_rev_config_weimar.mjs';
import { EEE_COLOUR_CONFIG } from './lib/colour_rev_config_eee.mjs';
import { buildCmeQuizSections } from './lib/kdp_book_cme.mjs';
import { buildColdWarQuizSections } from './lib/kdp_book_cold_war.mjs';
import { buildWeimarQuizSections } from './lib/kdp_book_weimar.mjs';
import { buildEeeQuizSections } from './lib/kdp_book_eee.mjs';

const require = createRequire(import.meta.url);
const { selectLessonRetrievalQuestions } = require('./lib/retrieval_selector.cjs');

const ROOT = path.resolve(process.cwd());
const PUBLIC = path.join(ROOT, 'public');
const OUT_DIR = path.join(PUBLIC, 'q', 'data');

const BOOKS = [
  {
    code: 'eee',
    unitId: 'eee',
    cfg: EEE_COLOUR_CONFIG,
    buildQuiz: () => buildEeeQuizSections(ROOT, selectLessonRetrievalQuestions, () => '').slice(0, 4),
    shortPaper: 'Paper 2B (1HI0/B4)',
  },
  {
    code: 'cw',
    unitId: 'gcse_cold_war',
    cfg: COLD_WAR_COLOUR_CONFIG,
    buildQuiz: () => buildColdWarQuizSections(ROOT, selectLessonRetrievalQuestions),
    shortPaper: 'Paper 2P (1HI0/P4)',
  },
  {
    code: 'cme',
    unitId: 'cme_new',
    cfg: CME_COLOUR_CONFIG,
    buildQuiz: () => buildCmeQuizSections(ROOT, selectLessonRetrievalQuestions),
    shortPaper: 'Paper 2P (1HI0/P5)',
  },
  {
    code: 'wng',
    unitId: 'weimar_nazi_germany',
    cfg: WEIMAR_COLOUR_CONFIG,
    buildQuiz: () => buildWeimarQuizSections(ROOT, selectLessonRetrievalQuestions, () => '').slice(0, 4),
    shortPaper: 'Paper 3 (1HI0/31)',
  },
  {
    code: 'med',
    unitId: 'edexcel_medicine',
    cfg: MEDICINE_COLOUR_CONFIG,
    buildQuiz: () => MEDICINE_COLOUR_CONFIG.buildQuizSections(),
    shortPaper: 'Paper 1 (1HI0/11)',
  },
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'what', 'which', 'when', 'where',
  'were', 'was', 'are', 'had', 'has', 'have', 'how', 'why', 'who', 'did', 'into', 'over',
  'under', 'after', 'before', 'between', 'during', 'about', 'against', 'their', 'there',
  'they', 'them', 'than', 'then', 'also', 'both', 'most', 'more', 'some', 'many', 'such',
  'very', 'name', 'give', 'explain', 'state', 'used', 'made', 'became', 'first', 'year',
  'years', 'main', 'key', 'two', 'one', 'three', 'four', 'five', 'british', 'english',
  'german', 'soviet', 'american', 'elizabethan', 'israeli', 'arab', 'palestinian',
]);

function tokenize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function computeLayout(CFG) {
  const TOTAL_PAGES = Number(CFG.pageCount || 80);
  const QUIZ_PAGE_COUNT = Number(CFG.quizPageCount || 8);
  const ANS_PAGE_COUNT = Number(CFG.answerKeyPageCount || 2);
  const HAS_PART_DIVIDERS = CFG.partDividers !== false;
  const EXAMINED_TOPICS = CFG.topics.filter((t) => !t.isContextOnly);
  const CTX_TOPIC = CFG.topics.find((t) => t.isContextOnly) || null;
  const PART1_SLOTS = [];
  const REF_SLOTS = [];

  let curPg = 6;
  if (Array.isArray(CFG.part1Sequence) && CFG.part1Sequence.length) {
    for (const item of CFG.part1Sequence) {
      if (item.kind === 'ctx') {
        PART1_SLOTS.push({ kind: 'ctx', pgNo: curPg++, topic: CTX_TOPIC });
      } else if (item.kind === 'topic') {
        const t = EXAMINED_TOPICS.find((x) => x.id === item.id);
        if (!t) throw new Error(`part1Sequence topic missing: ${item.id}`);
        PART1_SLOTS.push({ kind: 'topic', pgNo: curPg++, topic: t });
      } else if (item.kind === 'map') {
        const m = CFG.atlasMaps.find((am) => am.num === item.num || am.pageNo === item.pageNo);
        if (!m) throw new Error(`part1Sequence map missing: ${JSON.stringify(item)}`);
        PART1_SLOTS.push({ kind: 'map', pgNo: curPg++, map: m });
      } else if (item.kind === 'custom') {
        PART1_SLOTS.push({ kind: 'custom', pgNo: curPg++, key: item.key, spec: item });
      }
    }
  } else {
    if (CTX_TOPIC) PART1_SLOTS.push({ kind: 'ctx', pgNo: curPg++, topic: CTX_TOPIC });
    for (const t of EXAMINED_TOPICS) {
      PART1_SLOTS.push({ kind: 'topic', pgNo: curPg++, topic: t });
      if (t.mapRef) {
        const m = CFG.atlasMaps.find((am) => am.pageNo === t.mapRef.page);
        if (!m) throw new Error(`Map missing for page ${t.mapRef.page}`);
        PART1_SLOTS.push({ kind: 'map', pgNo: curPg++, map: m });
      }
    }
  }

  if (Array.isArray(CFG.refSequence) && CFG.refSequence.length) {
    for (const item of CFG.refSequence) REF_SLOTS.push({ ...item, pgNo: curPg++ });
  } else {
    REF_SLOTS.push({ kind: 'treaties', pgNo: curPg++ });
    REF_SLOTS.push({ kind: 'whos-who', pIdx: 0, pgNo: curPg++ });
    REF_SLOTS.push({ kind: 'whos-who', pIdx: 1, pgNo: curPg++ });
  }

  const part2DivStart = HAS_PART_DIVIDERS ? curPg : null;
  if (HAS_PART_DIVIDERS) curPg += 2;
  const part2Start = curPg;
  if (part2Start % 2 !== 0) {
    throw new Error(`[${CFG.unitId}] Part 2 must start on even page, got p.${part2Start}`);
  }
  const part2End = part2Start + EXAMINED_TOPICS.length * 2 - 1;
  const part3DivStart = HAS_PART_DIVIDERS ? part2End + 1 : null;
  const quizStart = HAS_PART_DIVIDERS ? part2End + 3 : part2End + 1;
  const quizEnd = quizStart + QUIZ_PAGE_COUNT - 1;
  const ansStart = quizEnd + 1;
  const ansEnd = ansStart + ANS_PAGE_COUNT - 1;
  const examPageCount = Number(CFG.examPageCount || 2);
  const examQuickMapPg = ansEnd + 1;
  const examEnd = examQuickMapPg + examPageCount - 1;
  const orgStart = examEnd + 1;
  const orgCount = CFG.fillableTimelineOrganiser.length;
  const orgEnd = orgStart + orgCount - 1;
  const postOrgSpecs = Array.isArray(CFG.extraPostOrgPages) ? CFG.extraPostOrgPages : [];
  const postOrgEnd = orgEnd + postOrgSpecs.length;
  const provPg = postOrgEnd + 1;
  const hubPg = provPg + 1;
  const backPg = hubPg + 1;

  if (backPg !== TOTAL_PAGES) {
    throw new Error(`[${CFG.unitId}] Page budget mismatch: backPg=${backPg} !== TOTAL_PAGES=${TOTAL_PAGES}`);
  }

  const TOPIC_REV_PG = new Map(PART1_SLOTS.filter((s) => s.topic).map((s) => [s.topic.id, s.pgNo]));
  return {
    TOTAL_PAGES,
    EXAMINED_TOPICS,
    TOPIC_REV_PG,
    part2DivStart,
    part2Start,
    part2End,
    part3DivStart,
    quizStart,
    quizEnd,
    ansStart,
    ansEnd,
    hubPg,
    backPg,
  };
}

function loadCinemaLessonIds(unitId) {
  const fp = path.join(PUBLIC, 'data', 'quick_story_cinema', `${unitId}.json`);
  if (!fs.existsSync(fp)) return new Set();
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const list = Array.isArray(data.lessons) ? data.lessons : [];
  return new Set(list.map((l) => String(l.lessonId || '').trim()).filter(Boolean));
}

function loadRapidRecapMap(unitId) {
  const fp = path.join(ROOT, 'data', 'rapid_recap', `${unitId}.json`);
  if (!fs.existsSync(fp)) return new Map();
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const m = new Map();
  for (const l of data.lessons || []) {
    m.set(l.id, l);
  }
  return m;
}

function allowedKtsForSection(badge, sIdx, unitId) {
  if (sIdx === 3 || /MIXED/i.test(badge)) return null; // any KT
  if (unitId === 'edexcel_medicine') {
    if (sIdx === 0) return new Set([1, 2]); // Medieval & Renaissance
    if (sIdx === 1) return new Set([3]); // 18th-19th
    if (sIdx === 2) return new Set([4]); // Modern
    return null;
  }
  if (unitId === 'weimar_nazi_germany') {
    if (sIdx === 0) return new Set([1]);
    if (sIdx === 1) return new Set([2]);
    if (sIdx === 2) return new Set([3]);
    return new Set([4]);
  }
  const match = String(badge || '').match(/(\d)/);
  if (match) return new Set([Number(match[1])]);
  return null;
}

function buildTopicCorpus(t, recap) {
  const parts = [
    t.title || '',
    t.dates || '',
    ...(t.flow || []).map((f) => `${f.k || ''} ${f.t || ''}`),
    ...(t.sections || []).flatMap((s) => [s.h || '', ...(s.b || [])]),
    ...(t.stats || []).map((st) => st.join(' ')),
    ...(t.terms || []).map((tm) => tm.join(' ')),
    ...(t.figures || []).map((fg) => fg.join(' ')),
    recap?.hookQuestion || '',
    recap?.judgement?.headline || '',
    recap?.judgement?.sub || '',
    ...(recap?.pillars || []).flatMap((p) => [p.title || '', ...(p.items || [])]),
  ];
  const fullText = parts.join(' ').toLowerCase();
  const toks = new Set(tokenize(fullText));
  const titleToks = new Set(tokenize(`${t.title || ''} ${t.ktCode || ''}`));
  return { fullText, toks, titleToks };
}

function matchBestTopic(q, candidates, corpusMap) {
  const explicitId = q.topicId || q.lessonId || null;
  if (explicitId) {
    const exact = candidates.find((t) => t.id === explicitId);
    if (exact) return exact;
    const baseId = String(explicitId).replace(/([0-9])[a-z]$/i, '$1');
    const baseHit = candidates.find((t) => t.id.replace(/([0-9])[a-z]$/i, '$1') === baseId);
    if (baseHit) return baseHit;
  }

  const qRaw = `${q.q || ''} ${q.a || ''} ${(q.keywords || []).join(' ')}`.toLowerCase();
  const qToks = tokenize(qRaw);
  const qYears = (qRaw.match(/\b(?:1[2-9]\d{2}|20\d{2})\b/g) || []);
  const kwPhrases = (q.keywords || []).map((k) => String(k).toLowerCase().trim()).filter((k) => k.length >= 4);

  let best = candidates[0];
  let bestScore = -1;
  for (const t of candidates) {
    const corp = corpusMap.get(t.id);
    let score = 0;
    for (const w of qToks) {
      if (corp.titleToks.has(w)) score += 3.5;
      else if (corp.toks.has(w)) score += 1.4;
    }
    for (const yr of qYears) {
      if (corp.fullText.includes(yr)) score += 3.0;
    }
    for (const kw of kwPhrases) {
      if (corp.fullText.includes(kw)) score += 4.0;
    }
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return best;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const indexSummary = [];

for (const book of BOOKS) {
  const CFG = book.cfg;
  const P = CFG.palette;
  const L = computeLayout(CFG);
  const EXPECTED_QUIZ_QS = Number(CFG.expectedQuizQs || 80);
  const quizSecCount = Math.max(4, Math.ceil(EXPECTED_QUIZ_QS / 20));
  const quizSections4 = (typeof CFG.buildQuizSections === 'function' ? CFG.buildQuizSections() : book.buildQuiz()).slice(0, quizSecCount);

  if (CFG.quizPatches && typeof CFG.quizPatches === 'object') {
    let gIdx = 0;
    for (const sec of quizSections4) {
      sec.questions = sec.questions.map((item) => {
        gIdx++;
        const patch = CFG.quizPatches[gIdx];
        return patch ? { ...item, ...patch } : item;
      });
    }
  }
  if (typeof CFG.patchQuizSections === 'function') {
    CFG.patchQuizSections(quizSections4);
  }

  const totalQs = quizSections4.reduce((a, s) => a + s.questions.length, 0);
  if (totalQs !== EXPECTED_QUIZ_QS) {
    throw new Error(`[${book.unitId}] Expected ${EXPECTED_QUIZ_QS} quiz Qs, got ${totalQs}`);
  }

  const cinemaIds = loadCinemaLessonIds(book.unitId);
  const recapMap = loadRapidRecapMap(book.unitId);
  const corpusMap = new Map();
  const topicIndexMap = new Map();
  L.EXAMINED_TOPICS.forEach((t, idx) => {
    topicIndexMap.set(t.id, idx);
    corpusMap.set(t.id, buildTopicCorpus(t, recapMap.get(t.id)));
  });

  const ktColorForBadge = (b) => {
    if (CFG.quizBadgeColors && CFG.quizBadgeColors[b]) return CFG.quizBadgeColors[b].main;
    if (b === 'KT 1') return P.kt[1].main;
    if (b === 'KT 2') return P.kt[2].main;
    if (b === 'KT 3') return P.kt[3].main;
    return P.navy;
  };

  const pages = [];
  quizSections4.forEach((sec, sIdx) => {
    const color = ktColorForBadge(sec.badge);
    const displayBadge = (Array.isArray(CFG.quizDisplayBadges) && CFG.quizDisplayBadges[sIdx]) || (sIdx === 3 ? 'MIXED' : sec.badge);
    const displayTitle = (Array.isArray(CFG.quizDisplayTitles) && CFG.quizDisplayTitles[sIdx]) || (sIdx === 3 ? (CFG.quizMixedTitle || 'Synoptic Mixed Challenge') : sec.title);
    const allowedKts = allowedKtsForSection(sec.badge, sIdx, book.unitId);
    const pool = allowedKts
      ? L.EXAMINED_TOPICS.filter((t) => allowedKts.has(t.ktNum))
      : L.EXAMINED_TOPICS;
    const candidates = pool.length ? pool : L.EXAMINED_TOPICS;

    for (let h = 0; h < 2; h++) {
      const pageIdx = sIdx * 2 + h + 1; // 1..8
      const bookPg = L.quizStart + sIdx * 2 + h;
      const ansPg = sIdx < 2 ? L.ansStart : L.ansStart + 1;
      const chunk = sec.questions.slice(h * 10, h * 10 + 10);

      const questions = chunk.map((q) => {
        const hit = matchBestTopic(q, candidates, corpusMap);
        const tIdx = topicIndexMap.get(hit.id);
        const part1Pg = L.TOPIC_REV_PG.get(hit.id);
        const recallL = L.part2Start + tIdx * 2;
        const recallR = recallL + 1;
        const webLessonId = Object.prototype.hasOwnProperty.call(hit, 'webLessonId')
          ? String(hit.webLessonId || '')
          : String(hit.id).replace(/([0-9])[a-z]$/i, '$1');
        const hasRecap = recapMap.has(hit.id);
        const recapUrl = hasRecap
          ? `https://historystep.co.uk/${CFG.slug}/?recap=${encodeURIComponent(hit.id)}`
          : `https://historystep.co.uk/?unit=${encodeURIComponent(book.unitId)}${webLessonId ? `&lesson=${encodeURIComponent(webLessonId)}` : ''}`;
        const storyUrl = webLessonId && cinemaIds.has(webLessonId)
          ? `https://historystep.co.uk/?unit=${encodeURIComponent(book.unitId)}&lesson=${encodeURIComponent(webLessonId)}&story=1`
          : '';
        const ktColor = P.kt[hit.ktNum]?.main || P.navy;

        return {
          num: q.num,
          q: String(q.q || '').trim(),
          a: String(q.a || '').trim(),
          keywords: Array.isArray(q.keywords) ? q.keywords : [],
          topicId: hit.id,
          topicCode: hit.ktCode || '',
          topicTitle: hit.title || '',
          ktColor,
          part1Pg,
          recallL,
          recallR,
          recapUrl,
          storyUrl,
        };
      });

      pages.push({
        pageIdx,
        bookPg,
        ansPg,
        badge: displayBadge,
        title: displayTitle,
        color,
        qStart: questions[0]?.num ?? (pageIdx - 1) * 10 + 1,
        qEnd: questions[questions.length - 1]?.num ?? pageIdx * 10,
        questions,
      });
    }
  });

  const payload = {
    code: book.code,
    unitId: book.unitId,
    slug: CFG.slug,
    title: CFG.coverTitle,
    years: CFG.coverYears,
    paper: book.shortPaper,
    editionId: CFG.editionId,
    totalPages: L.TOTAL_PAGES,
    hubUrl: `https://historystep.co.uk/?unit=${encodeURIComponent(book.unitId)}`,
    navy: P.navy,
    accent: P.coverAccent || P.kt[1].main,
    quizStart: L.quizStart,
    quizEnd: L.quizEnd,
    ansStart: L.ansStart,
    ansEnd: L.ansEnd,
    part3DivStart: L.part3DivStart,
    pages,
  };

  const outFile = path.join(OUT_DIR, `${book.code}.json`);
  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`✅ EXPORTED ${book.code}.json (${pages.length} pages, ${totalQs} Qs, quiz pp.${L.quizStart}–${L.quizEnd}, total ${L.TOTAL_PAGES}p)`);

  indexSummary.push({
    code: book.code,
    unitId: book.unitId,
    title: CFG.coverTitle,
    years: CFG.coverYears,
    paper: book.shortPaper,
    totalPages: L.TOTAL_PAGES,
    navy: P.navy,
    accent: P.coverAccent || P.kt[1].main,
    quizRange: `pp. ${L.quizStart}–${L.quizEnd}`,
  });
}

fs.writeFileSync(path.join(OUT_DIR, 'index.json'), JSON.stringify({ books: indexSummary }, null, 2), 'utf8');
console.log(`✅ EXPORTED index.json (${indexSummary.length} books) → ${OUT_DIR}`);
