#!/usr/bin/env node
/**
 * scripts/generate_kdp_colour_revision_blurt_book.mjs
 *
 * HistoryStep Reusable 80-Page Full-Colour 8.5 × 11 in (Standard Color)
 * Amazon KDP Visual Revision Guide & Active Recall Book Engine (v7 Master).
 *
 * Pilot Edition: Conflict in the Middle East, 1945–1995 (`cme_new`, Edexcel 1HI0/P5)
 * Architecture:
 *   - ~85% reusable engine (this file)
 *   - ~15% per-unit editorial config (`scripts/lib/colour_rev_config_<slug>.mjs`)
 *
 * Exact 80-Page Architecture (mirrored 14.3 mm KDP inside gutters):
 *   p. 1      No-Bleed Colour Title Page + Ownership Nameplate (R)
 *   p. 2      How to Use This Book, 2×2 Habits, 3 Rules & Imprint (V)
 *   p. 3      Unified Single-Table Contents & Mastery Tracker (R)
 *   p. 4      Full-Colour Master Timeline, 1915–1995 (V)
 *   p. 5      50-Year Big Picture + 9-Subtopic Coverage Grid (R)
 *   pp. 6–28  PART 1 · CTX (p. 6) + 15 Examined Visual Pages + 7 INTERLEAVED Full-Page Maps
 *   p. 29     14 Essential Agreements, Treaties & UN Resolutions (R)
 *   pp. 30–31 Colour Who's Who Portrait Gallery — 16 Balanced Figures (V–R)
 *   pp. 32–61 PART 2 · 15 Facing Spreads (L: 1-Min Recall Key ↔ R: 1-Min Recall Sheet)
 *   pp. 62–69 PART 3 · 80 Quick-Fire Retrieval Quiz Questions (KT 1–3 + Mixed, 4 spreads)
 *   pp. 70–71 Compact 2-Page Quiz Answer Key (40 answers/page, V–R)
 *   pp. 72–73 Paper 2P Quick-Map + Sentence Starters (V) + 9 Exam Stems (R)
 *   pp. 74–77 4-Page Fillable Visual Knowledge Organiser Timeline + Exam Clock (V–R–V–R)
 *   p. 78     Commercial Picture Credits & Provenance Register (1-page 2-col, V)
 *   p. 79     Free Digital Audio Hub & Companion B&W Mock Book (R)
 *   p. 80     Grade 7–9 Command-Word Mini-Check, Audio QR & Edition Details (V)
 *
 * Strictly read-only on existing B&W KDP files, rapid_recap JSONs, and source SVGs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import puppeteer from 'puppeteer';
import QRCode from 'qrcode';
import { CME_COLOUR_CONFIG } from './lib/colour_rev_config_cme.mjs';
import { COLD_WAR_COLOUR_CONFIG } from './lib/colour_rev_config_cold_war.mjs';
import { MEDICINE_COLOUR_CONFIG } from './lib/colour_rev_config_medicine.mjs';
import { WEIMAR_COLOUR_CONFIG } from './lib/colour_rev_config_weimar.mjs';
import { EEE_COLOUR_CONFIG } from './lib/colour_rev_config_eee.mjs';
import {
  CME_META,
  buildCmeQuizSections,
} from './lib/kdp_book_cme.mjs';
import {
  COLD_WAR_META,
  buildColdWarQuizSections,
} from './lib/kdp_book_cold_war.mjs';
import {
  WEIMAR_META,
  buildWeimarQuizSections,
} from './lib/kdp_book_weimar.mjs';
import {
  EEE_META,
  buildEeeQuizSections,
} from './lib/kdp_book_eee.mjs';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
const { selectLessonRetrievalQuestions } = require('./lib/retrieval_selector.cjs');
const { auditKdpCommercialRights } = require('./audit_kdp_commercial_rights.cjs');

const ROOT = path.resolve(process.cwd());
const PUBLIC = path.join(ROOT, 'public');

// =========================================================================
// CLI & UNIT REGISTRY
// =========================================================================
function loadDefaultKdpAuthor() {
  const envName = String(process.env.KDP_AUTHOR_NAME || '').trim();
  if (envName) return { author: envName, authorOnFront: true };
  const localPaths = [
    path.join('G:\\My Drive\\HistoryStep Exports\\kdp', '.kdp_author.json'),
    path.join(ROOT, 'temp_backups', '.kdp_author.json'),
  ];
  for (const fp of localPaths) {
    try {
      if (fs.existsSync(fp)) {
        const parsed = JSON.parse(fs.readFileSync(fp, 'utf8'));
        const name = String(parsed?.author || '').trim();
        if (name) return { author: name, authorOnFront: parsed.authorOnFront !== false };
      }
    } catch {
      // Ignore unreadable optional local author config
    }
  }
  return { author: '', authorOnFront: false };
}

function parseArgs(argv) {
  const authorDefaults = loadDefaultKdpAuthor();
  const args = {
    unit: 'cme_new',
    outDir: '',
    previewDir: null,
    allPreviews: false,
    keepHtml: null,
    author: authorDefaults.author,
    authorOnFront: authorDefaults.authorOnFront,
    dumpQrs: '',
    dumpQrsOnly: '',
    uploadSheetOnly: false,
    coverAndSheetOnly: false,
  };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--unit=')) args.unit = a.slice(7).trim();
    else if (a.startsWith('--out-dir=')) args.outDir = a.slice(10).trim();
    else if (a.startsWith('--preview-dir=')) args.previewDir = a.slice(14).trim();
    else if (a.startsWith('--keep-html=')) args.keepHtml = a.slice(12).trim();
    else if (a.startsWith('--author=')) args.author = a.slice(9).trim();
    else if (a.startsWith('--dump-qrs=')) args.dumpQrs = a.slice(11).trim();
    else if (a.startsWith('--dump-qrs-only=')) args.dumpQrsOnly = a.slice(16).trim();
    else if (a === '--author-on-front') args.authorOnFront = true;
    else if (a === '--no-author-on-front') args.authorOnFront = false;
    else if (a === '--all-previews') args.allPreviews = true;
    else if (a === '--upload-sheet-only') args.uploadSheetOnly = true;
    else if (a === '--cover-and-sheet-only') args.coverAndSheetOnly = true;
  }
  return args;
}

const ARGS = parseArgs(process.argv);

const UNIT_REGISTRY = {
  cme_new: {
    cfg: CME_COLOUR_CONFIG,
    meta: CME_META,
    fixItCode: 'cme',
    defaultOutDir: path.join('G:\\My Drive\\HistoryStep Exports\\kdp', 'cme_colour_90p_v15'),
    buildQuiz: () => buildCmeQuizSections(ROOT, selectLessonRetrievalQuestions),
  },
  gcse_cold_war: {
    cfg: COLD_WAR_COLOUR_CONFIG,
    meta: COLD_WAR_META,
    fixItCode: 'cw',
    defaultOutDir: path.join('G:\\My Drive\\HistoryStep Exports\\kdp', 'cold_war_colour_90p_v8'),
    buildQuiz: () => buildColdWarQuizSections(ROOT, selectLessonRetrievalQuestions),
  },
  edexcel_medicine: {
    cfg: MEDICINE_COLOUR_CONFIG,
    meta: { unitId: 'edexcel_medicine', specCode: '1HI0/11', examPaper: 'Paper 1' },
    fixItCode: 'med',
    defaultOutDir: path.join('G:\\My Drive\\HistoryStep Exports\\kdp', 'medicine_colour_132p_v11'),
    buildQuiz: () => MEDICINE_COLOUR_CONFIG.buildQuizSections(),
  },
  weimar_nazi_germany: {
    cfg: WEIMAR_COLOUR_CONFIG,
    meta: WEIMAR_META,
    fixItCode: 'wng',
    defaultOutDir: path.join('G:\\My Drive\\HistoryStep Exports\\kdp', 'weimar_colour_96p_v4'),
    buildQuiz: () => buildWeimarQuizSections(ROOT, selectLessonRetrievalQuestions, () => '').slice(0, 4),
  },
  eee: {
    cfg: EEE_COLOUR_CONFIG,
    meta: EEE_META,
    fixItCode: 'eee',
    defaultOutDir: path.join('G:\\My Drive\\HistoryStep Exports\\kdp', 'eee_colour_90p_v2'),
    buildQuiz: () => buildEeeQuizSections(ROOT, selectLessonRetrievalQuestions, () => '').slice(0, 4),
  },
};

const UNIT = UNIT_REGISTRY[ARGS.unit];
if (!UNIT) {
  throw new Error(`Unit "${ARGS.unit}" is not registered (available: ${Object.keys(UNIT_REGISTRY).join(', ')}).`);
}
if (!ARGS.outDir) ARGS.outDir = UNIT.defaultOutDir;

const CFG = UNIT.cfg;
const META = UNIT.meta;
const P = CFG.palette;
const COVER_ACCENT = P.coverAccent || P.kt[1].main;
const COVER_ACCENT_SOFT = P.coverFootSubColor || '#E6FFFA';
const TOTAL_PAGES = Number(CFG.pageCount || 80);
const PAPER_TYPE = CFG.paperType || 'p2p';
const VERSION_LABEL = CFG.versionLabel || 'v7';
const EXPECTED_QUIZ_QS = Number(CFG.expectedQuizQs || 80);
const QUIZ_PAGE_COUNT = Number(CFG.quizPageCount || 8);
const ANS_PAGE_COUNT = Number(CFG.answerKeyPageCount || 2);
const TRIM_W_IN = 8.5;
const TRIM_H_IN = 11.0;
const BLEED_IN = 0.125;
const HAS_INT_BLEED = Boolean(CFG.interiorBleed);
const IS_THEME_C = CFG.designTheme === 'C';
const INT_W_IN = HAS_INT_BLEED ? Number((TRIM_W_IN + BLEED_IN).toFixed(4)) : TRIM_W_IN;
const INT_H_IN = HAS_INT_BLEED ? Number((TRIM_H_IN + 2 * BLEED_IN).toFixed(4)) : TRIM_H_IN;
const PAGE_W_PX = Math.round(INT_W_IN * 96);  // 816 (no-bleed) or 828 (bleed 8.625in)
const PAGE_H_PX = Math.round(INT_H_IN * 96);  // 1056 (no-bleed) or 1080 (bleed 11.25in)
const SPINE_PER_PAGE_IN = 0.002252; // KDP Standard Color white paper

// Default Paper-Type Presets (p2p, p2b, p3, p1) for Wave 1 multi-paper reuse
const PAPER_PRESETS = {
  p2p: {
    label: 'Paper 2P',
    commandIntro: 'Check what the question is actually asking before you put pen to paper in Paper 2P (55 mins, 32 marks, 0 sources).',
    commandWords: [
      { badge: 'Q1a & Q1b', sub: '4 + 4 = 8 marks', html: '<b>&ldquo;Explain one consequence of&hellip;&rdquo;</b> Write strictly what happened <i>AFTER</i> the event (never causes!). Give one sharp outcome + 2 exact facts/dates + &ldquo;This meant that&hellip;&rdquo;.', watchOut: 'Never write causes or retell the event itself — marks are strictly for outcomes.' },
      { badge: 'Q2 Narrative', sub: '8 marks · ~15 mins', html: '<b>&ldquo;Write a narrative account analysing&hellip;&rdquo;</b> Link <b>3+ chronological stages</b> (beyond the 2 bullet prompts) using causal glue like &ldquo;As a result&hellip;&rdquo; and &ldquo;This triggered&hellip;&rdquo;.', watchOut: 'Never write an unlinked diary of dates; add a 3rd aspect beyond the 2 bullets.' },
      { badge: 'Q3 Importance', sub: 'Pick 2 of 3 · 16m', html: '<b>&ldquo;Explain the importance of X for Y.&rdquo;</b> Never answer all 3 options. Focus every paragraph on <b>WHAT DIFFERENCE X made for Y</b> &mdash; not just describing what X was.', watchOut: 'Never answer all 3 options; tie every paragraph directly to Y in the question.' },
    ],
    hallCheck: [
      ['1 · Check Your Date Window', 'Stick strictly to the official spec years — cut out background drift or modern news outside the paper.'],
      ['2 · Match Every Command', 'Q1 = consequence AFTER. Q2 = 3+ linked stages. Q3 = pick 2 of 3 and explain difference made.'],
      ['3 · Nail Precision & Links', 'Name exact actors, treaties, and months/years; close every paragraph with “This meant that…”'],
    ],
    clockBars: [
      { w: '6%', bg: '#475569', txt: 'Plan' },
      { w: '22%', bg: 'var(--kt1)', txt: 'Q1(a)+(b) · 12m' },
      { w: '27%', bg: 'var(--kt2)', txt: 'Q2 Narrative · 15m' },
      { w: '40%', bg: 'var(--kt3)', txt: 'Q3 (Pick 2 × 8m) · 22m' },
      { w: '5%', bg: 'var(--gold)', txt: '3m' },
    ],
  },
  p2b: {
    label: 'Paper 2B',
    commandIntro: 'Check what the question is actually asking in Paper 2B British Depth Study (55 mins, 32 marks, 0 sources, 0 SPaG).',
    commandWords: [
      { badge: 'Q1a & Q1b', sub: '2 + 2 = 4 marks', html: '<b>&ldquo;Describe one feature of&hellip;&rdquo;</b> Name one precise historical feature + one specific supporting detail.', watchOut: 'Give two completely separate features — never blend Q1a and Q1b.' },
      { badge: 'Q2 Explain Why', sub: '12 marks · ~18 mins', html: '<b>&ldquo;Explain why&hellip;&rdquo;</b> Write 3 developed PEEL paragraphs (3+ aspects required past 8/12), linking back to the exact stem words.', watchOut: 'Sticking only to the 2 bullet prompts caps your mark at 8/12.' },
      { badge: 'Q3 OR Q4', sub: '16 marks · ~25 mins', html: '<b>&ldquo;How far do you agree?&rdquo;</b> Pick ONE statement. Balanced thesis, 3 distinct aspects, and a balanced conclusion.', watchOut: 'Pick ONE essay only and reach a clear, weighed judgement.' },
    ],
    hallCheck: [
      ['1 · Separate Q1a & Q1b', 'One sharp feature + one exact detail in each box; zero overlap.'],
      ['2 · Beat the 2-Bullet Cap', 'Add your own 3rd aspect in Q2 and Q3/Q4 to unlock Level 4.'],
      ['3 · Weigh Both Sides', 'Name exact actors, laws, and dates; end with a clear judgement on “how far”.'],
    ],
    clockBars: [
      { w: '6%', bg: '#475569', txt: 'Plan' },
      { w: '13%', bg: 'var(--kt1)', txt: 'Q1a+b · 7m' },
      { w: '33%', bg: 'var(--kt2)', txt: 'Q2 Explain · 18m' },
      { w: '43%', bg: 'var(--kt3)', txt: 'Q3 OR Q4 · 25m' },
      { w: '5%', bg: 'var(--gold)', txt: '2m' },
    ],
  },
  p3: {
    label: 'Paper 3',
    commandIntro: 'Check Paper 3 Modern Depth Study timings and stems (1 hr 30 mins, 52 marks + 4 SPaG on Q3d).',
    commandWords: [
      { badge: 'Q1 Inference', sub: '4 marks · ~6 mins', html: '<b>&ldquo;Give two things you can infer&hellip;&rdquo;</b> Two distinct own-word inferences backed by Source A quotes only (zero own knowledge).', watchOut: 'Never copy the quote straight into the inference line — infer in your own words.' },
      { badge: 'Q2a OR Q2b', sub: '12 marks · ~18 mins', html: '<b>&ldquo;Explain why&hellip;&rdquo;</b> Pick ONE of the two prompts. Three developed PEEL paragraphs with Bookend links.', watchOut: 'Pick ONE prompt only and include a 3rd aspect beyond the 2 bullets.' },
      { badge: 'Q3a–d', sub: '8+4+4+16(+4 SPaG)', html: '<b>Sources &amp; Interpretations:</b> Q3a utility (2 sources), Q3b how views differ, Q3c why views differ, Q3d how far do you agree (+4 SPaG).', watchOut: 'Q3c explains WHY views differ via Sources B/C; Q3d checks SPaG (+4 marks).' },
    ],
    hallCheck: [
      ['1 · Source Quotes Only in Q1', 'Pair two distinct inferences with exact details directly from Source A.'],
      ['2 · Keep Q3b & Q3c Distinct', 'Q3b = WHAT differs; Q3c = WHY (link Interpretation 1 & 2 to Sources B & C).'],
      ['3 · Guard +4 SPaG on Q3d', 'Proofread specialist terms, capitals, and clear criteria in your final 4 mins.'],
    ],
    clockBars: [
      { w: '7%', bg: '#475569', txt: 'Q1 · 6m' },
      { w: '20%', bg: 'var(--kt1)', txt: 'Q2a/b · 18m' },
      { w: '24%', bg: 'var(--kt2)', txt: 'Q3a–c · 22m' },
      { w: '42%', bg: 'var(--kt3)', txt: 'Q3d Essay · 38m' },
      { w: '7%', bg: 'var(--gold)', txt: 'Check' },
    ],
  },
  p1: {
    label: 'Paper 1',
    commandIntro: 'Check Paper 1 Thematic Study & Historic Environment timings (1 hr 20 mins, 52 marks including 4 SPaG on Q5/Q6).',
    commandWords: [
      { badge: 'Q1–Q2b', sub: '2+2+8+4 = 16m', html: '<b>Historic Environment:</b> Two features (Q1a+b), source utility (Q2a), and 4-step follow-up enquiry naming a real archive (Q2b).', watchOut: 'Name a specific real archive in Q2b — never “Google” or generic “diaries”.' },
      { badge: 'Q3 & Q4', sub: '4 + 12 = 16 marks', html: '<b>Comparison &amp; Explain:</b> Q3 one explained similarity/difference across both periods; Q4 three PEEL paragraphs (3+ aspects).', watchOut: 'Q3 needs explicit comparison across BOTH periods; Q4 needs 3+ aspects past 8/12.' },
      { badge: 'Q5 OR Q6', sub: '16 (+4 SPaG) · ~25m', html: '<b>&ldquo;How far do you agree?&rdquo;</b> Pick ONE statement across 3+ distinct aspects with sustained criteria and weighed judgement.', watchOut: 'Pick ONE essay only; keep +4 SPaG crisp with exact period names.' },
    ],
    hallCheck: [
      ['1 · Lock Exact Eras', 'Keep c1250–1500, c1500–1700, c1700–1900 & c1900–present sharply separated.'],
      ['2 · Section A Discipline', 'Q2a judges BOTH sources’ utility & limits; Q2b names a real WW1 archive & exact data.'],
      ['3 · Factors & +4 SPaG', 'Weigh 3+ aspects/factors in Q4 & Q5/6; proofread specialist spellings in your final 5 mins.'],
    ],
    clockBars: [
      { w: '20%', bg: 'var(--kt1)', txt: 'Q1–2b · 16m' },
      { w: '25%', bg: 'var(--kt2)', txt: 'Q3–4 · 20m' },
      { w: '45%', bg: 'var(--kt3)', txt: 'Q5 OR Q6 · 36m' },
      { w: '10%', bg: 'var(--gold)', txt: 'Check 8m' },
    ],
  },
};
const PAPER_PRESET = PAPER_PRESETS[PAPER_TYPE] || PAPER_PRESETS.p2p;

const EXAMINED_TOPICS = CFG.topics.filter((t) => !t.isContextOnly);
const CTX_TOPIC = CFG.topics.find((t) => t.isContextOnly);

// Build dynamic Part 1 slots & exact page layout
// Default (CME v7): ctx (p.6) + interleaved topics & maps (pp. 7–28) + treaties (p.29) + Who's Who (pp. 30–31)
// Custom (`CFG.part1Sequence`): supports `ctx`, `topic`, `map`, and `custom` editorial pages!
const PART1_SLOTS = [];
const REF_SLOTS = [];
{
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
      } else {
        throw new Error(`Unknown part1Sequence kind: ${item.kind}`);
      }
    }
  } else {
    if (CTX_TOPIC) PART1_SLOTS.push({ kind: 'ctx', pgNo: curPg++, topic: CTX_TOPIC });
    for (const t of EXAMINED_TOPICS) {
      PART1_SLOTS.push({ kind: 'topic', pgNo: curPg++, topic: t });
      if (t.mapRef) {
        const m = CFG.atlasMaps.find((am) => am.pageNo === t.mapRef.page);
        if (!m) throw new Error(`Map missing for page ${t.mapRef.page} referenced by ${t.ktCode}`);
        if (m.pageNo !== curPg) throw new Error(`Interleaved map mismatch: ${m.title} expects p.${m.pageNo}, slot is p.${curPg}`);
        PART1_SLOTS.push({ kind: 'map', pgNo: curPg++, map: m });
      }
    }
  }

  if (Array.isArray(CFG.refSequence) && CFG.refSequence.length) {
    for (const item of CFG.refSequence) {
      REF_SLOTS.push({ ...item, pgNo: curPg++ });
    }
  } else {
    REF_SLOTS.push({ kind: 'treaties', pgNo: curPg++ });
    REF_SLOTS.push({ kind: 'whos-who', pIdx: 0, pgNo: curPg++ });
    REF_SLOTS.push({ kind: 'whos-who', pIdx: 1, pgNo: curPg++ });
  }

  const HAS_PART_DIVIDERS = CFG.partDividers !== false;
  const part2DivStart = HAS_PART_DIVIDERS ? curPg : null;
  if (HAS_PART_DIVIDERS) curPg += 2;
  const part2Start = curPg;
  if (part2Start % 2 !== 0) throw new Error(`Part 2 Active Recall MUST start on an even (Verso) page; got p.${part2Start}`);
  const part2End = part2Start + EXAMINED_TOPICS.length * 2 - 1;
  const part3DivStart = HAS_PART_DIVIDERS ? part2End + 1 : null;
  const quizStart = HAS_PART_DIVIDERS ? part2End + 3 : part2End + 1;
  const quizEnd = quizStart + QUIZ_PAGE_COUNT - 1;
  const ansStart = quizEnd + 1;
  const ansEnd = ansStart + ANS_PAGE_COUNT - 1;
  const examPageCount = Number(CFG.examPageCount || 2);
  const examQuickMapPg = ansEnd + 1;
  const examPracticePg = examQuickMapPg + 1;
  const examEnd = examQuickMapPg + examPageCount - 1;
  const orgStart = examEnd + 1;
  const orgCount = CFG.fillableTimelineOrganiser.length;
  const orgEnd = orgStart + orgCount - 1;
  const postOrgSpecs = Array.isArray(CFG.extraPostOrgPages) ? CFG.extraPostOrgPages : [];
  const postOrgStart = orgEnd + 1;
  const postOrgEnd = orgEnd + postOrgSpecs.length;
  const provPg = postOrgEnd + 1;
  const hubPg = provPg + 1;
  const backPg = hubPg + 1;

  if (backPg !== TOTAL_PAGES) {
    throw new Error(`Page budget mismatch: computed backPg=${backPg} !== TOTAL_PAGES=${TOTAL_PAGES}`);
  }
  globalThis.__HS_LAYOUT__ = { HAS_PART_DIVIDERS, part2DivStart, part2Start, part2End, part3DivStart, quizStart, quizEnd, ansStart, ansEnd, examQuickMapPg, examPracticePg, examEnd, examPageCount, orgStart, orgEnd, orgCount, postOrgStart, postOrgEnd, postOrgCount: postOrgSpecs.length, provPg, hubPg, backPg };
}
const L = globalThis.__HS_LAYOUT__;
const TOPIC_REV_PG = new Map(PART1_SLOTS.filter((s) => s.topic).map((s) => [s.topic.id, s.pgNo]));
const MAP_PG_BY_NUM = new Map(PART1_SLOTS.filter((s) => s.map).map((s) => [s.map.num, s.pgNo]));
const FIRST_TOPIC_PG = TOPIC_REV_PG.get(EXAMINED_TOPICS[0].id);
const LOOK_INSIDE_PGS = CFG.lookInsidePages || { v1: FIRST_TOPIC_PG, map: MAP_PG_BY_NUM.get(1) || FIRST_TOPIC_PG + 1, blurt: L.part2Start + 1 };
const LOOK_INSIDE_LABELS = CFG.lookInsideLabels || ['Full-Colour Topic Page', 'Full-Page 1947 Map', 'Active Recall Spread'];

// Load SSOT datasets
const rapidRecap = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rapid_recap', `${CFG.unitId}.json`), 'utf8'));
const glossaryRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'glossary', `${CFG.unitId}.json`), 'utf8'));
const mockPresetsAll = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kdp_book_mock_presets.json'), 'utf8'));

// Optional Source Tour Audio Registry (public/data/source_tours/<unitId>.json)
const SOURCE_TOURS_BY_BASENAME = new Map();
let UNIT_OVERTURE_TOUR_ID = null;
{
  const stPath = path.join(PUBLIC, 'data', 'source_tours', `${CFG.unitId}.json`);
  if (fs.existsSync(stPath)) {
    const stJson = JSON.parse(fs.readFileSync(stPath, 'utf8'));
    const prio = { source_tour: 3, banner_intro: 2, portrait_audio: 1 };
    for (const [tourId, t] of Object.entries(stJson.tours || {})) {
      if (!t) continue;
      if (t.isOverture || t.mode === 'unit_cover_intro' || /_unit_cover$/i.test(tourId)) {
        if (!UNIT_OVERTURE_TOUR_ID && t.audio) UNIT_OVERTURE_TOUR_ID = tourId;
      }
      if (!t.audio || !t.image) continue;
      if (['unit_cover_intro', 'archived_cameo', 'written_utility_note'].includes(t.mode)) continue;
      const base = path.basename(String(t.image)).toLowerCase();
      const prev = SOURCE_TOURS_BY_BASENAME.get(base);
      const rank = prio[t.mode] || 0;
      if (!prev || rank > prev.rank) {
        SOURCE_TOURS_BY_BASENAME.set(base, { tourId, mode: t.mode, title: t.title || tourId, audio: t.audio, rank });
      }
    }
  }
}

// Optional Cinema Quick Story Registry (public/data/quick_story_cinema/<unitId>.json)
const CINEMA_LESSON_IDS = new Set();
{
  const qsPath = path.join(PUBLIC, 'data', 'quick_story_cinema', `${CFG.unitId}.json`);
  if (fs.existsSync(qsPath)) {
    const qsJson = JSON.parse(fs.readFileSync(qsPath, 'utf8'));
    const list = Array.isArray(qsJson.lessons) ? qsJson.lessons : [];
    for (const l of list) {
      if (l && l.lessonId) CINEMA_LESSON_IDS.add(String(l.lessonId).trim());
    }
  }
}

function findSourceTour(imgSrc) {
  if (!imgSrc || CFG.disableSourceAudioQr) return null;
  const base = path.basename(String(imgSrc)).toLowerCase();
  const local = SOURCE_TOURS_BY_BASENAME.get(base);
  if (local) return { ...local, unitId: CFG.unitId };
  const extra = CFG.extraSourceTours?.[base];
  if (extra && extra.tourId) return { unitId: extra.unitId || CFG.unitId, tourId: extra.tourId, mode: 'source_tour' };
  return null;
}

const edgeStripHtml = (colorHex = '') =>
  IS_THEME_C
    ? `<div class="c-edge-strip" aria-hidden="true"${colorHex ? ` style="background:${colorHex};"` : ''}></div>`
    : '';

// =========================================================================
// ESCAPING, MARKDOWN & ASSET HELPERS
// =========================================================================
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatCircaHtml(str) {
  return esc(str).replace(/\bc(\d{4})/g, '<span class="circa-c">c</span>$1');
}

function md(s) {
  return esc(s)
    .replace(/\*\*\*([^*\n]+)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*((?:(?!\*\*).)+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
}

function fileToDataUri(absPath, mime) {
  const buf = fs.readFileSync(absPath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

const FONTS = {
  cinzel: fileToDataUri(path.join(PUBLIC, 'fonts', 'cinzel-normal-latin-Vu7gt79mT7.woff2'), 'font/woff2'),
  lora: fileToDataUri(path.join(PUBLIC, 'fonts', 'lora-normal-latin-_JOuMwr7Iw.woff2'), 'font/woff2'),
  loraItalic: fileToDataUri(path.join(PUBLIC, 'fonts', 'lora-italic-latin-OuMw_LIftL.woff2'), 'font/woff2'),
  inter: fileToDataUri(path.join(PUBLIC, 'fonts', 'inter-normal-latin-50SjIa1ZL7.woff2'), 'font/woff2'),
};

const imgUriCache = new Map();
const imgRatioCache = new Map();
const USED_ASSETS = new Map();

function registerAsset(relPath, pageNo, role, opts = {}) {
  const clean = String(relPath).replace(/\\/g, '/').replace(/^\/+/, '').replace(/^public\//i, '');
  if (!USED_ASSETS.has(clean)) {
    USED_ASSETS.set(clean, {
      id: `asset_${USED_ASSETS.size + 1}`,
      assetPath: clean,
      role,
      pages: new Set(),
      grayscale: Boolean(opts.grayscale),
      cropped: Boolean(opts.cropped),
    });
  }
  const rec = USED_ASSETS.get(clean);
  if (pageNo != null) rec.pages.add(pageNo);
  if (opts.cropped) rec.cropped = true;
  return clean;
}

async function loadImageUri(
  relPath,
  { maxWidth = 1200, maxHeight = 1200, quality = 88, density = 260, pageNo = null, role = 'Plate', cropped = false, isPortrait = false, crop = null, cropBox = null } = {},
) {
  const clean = registerAsset(relPath, pageNo, role, { cropped: cropped || Boolean(cropBox) || Boolean(crop) });
  const cropKey = cropBox ? `box_${cropBox.join('_')}` : (crop || 'attention');
  const cacheKey = `${clean}::${maxWidth}x${maxHeight}::d${density}::${isPortrait ? `p_${cropKey}` : (cropBox ? `n_${cropKey}` : 'n')}`;
  if (imgUriCache.has(cacheKey)) {
    return { uri: imgUriCache.get(cacheKey), ratio: imgRatioCache.get(cacheKey) };
  }
  const pubFull = path.join(PUBLIC, clean);
  const rootFull = path.join(ROOT, clean);
  const full = fs.existsSync(pubFull) ? pubFull : rootFull;
  if (!fs.existsSync(full)) {
    throw new Error(`Image file missing on disk: ${pubFull} (or ${rootFull})`);
  }

  let buf;
  if (full.toLowerCase().endsWith('.svg')) {
    let svg = fs.readFileSync(full, 'utf8');
    if (typeof CFG.svgTransform === 'function') {
      svg = CFG.svgTransform(svg, clean);
    } else {
      svg = svg
        .replace(/EDEXCEL GCSE HISTORY\s*·\s*PAPER 2 CARTOGRAPHY/gi, 'GCSE HISTORY · CONFLICT IN THE MIDDLE EAST')
        .replace(/Pearson Edexcel\s*/gi, '')
        .replace(/\bEDEXCEL\b/gi, 'GCSE')
        .replace(/\bPEARSON\b/gi, '');
    }
    buf = await sharp(Buffer.from(svg, 'utf8'), { density })
      .resize({ width: maxWidth, height: maxHeight, fit: 'inside', withoutEnlargement: false })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 92 })
      .toBuffer();
  } else if (isPortrait) {
    let pipe = sharp(full);
    if (Array.isArray(cropBox) && cropBox.length === 4) {
      const m = await pipe.metadata();
      const left = Math.max(0, Math.min(m.width - 10, Math.round(cropBox[0] * m.width)));
      const top = Math.max(0, Math.min(m.height - 10, Math.round(cropBox[1] * m.height)));
      const width = Math.max(10, Math.min(m.width - left, Math.round(cropBox[2] * m.width)));
      const height = Math.max(10, Math.min(m.height - top, Math.round(cropBox[3] * m.height)));
      pipe = pipe.extract({ left, top, width, height });
    }
    const pos = crop === 'left' ? 'left' : crop === 'right' ? 'right' : crop === 'top' ? 'north' : crop === 'center' ? 'centre' : 'attention';
    buf = await pipe
      .resize({ width: 320, height: 390, fit: 'cover', position: pos })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 88 })
      .toBuffer();
  } else {
    let pipe = sharp(full);
    if (Array.isArray(cropBox) && cropBox.length === 4) {
      const m = await pipe.metadata();
      const left = Math.max(0, Math.min(m.width - 10, Math.round(cropBox[0] * m.width)));
      const top = Math.max(0, Math.min(m.height - 10, Math.round(cropBox[1] * m.height)));
      const width = Math.max(10, Math.min(m.width - left, Math.round(cropBox[2] * m.width)));
      const height = Math.max(10, Math.min(m.height - top, Math.round(cropBox[3] * m.height)));
      pipe = pipe.extract({ left, top, width, height });
    }
    buf = await pipe
      .resize({ width: maxWidth, height: maxHeight, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality })
      .toBuffer();
  }
  const meta = await sharp(buf).metadata();
  const ratio = meta.height / meta.width;
  const uri = `data:image/jpeg;base64,${buf.toString('base64')}`;
  imgUriCache.set(cacheKey, uri);
  imgRatioCache.set(cacheKey, ratio);
  return { uri, ratio };
}

async function extractSvgRegionUri(
  relPath,
  { viewBox, startMarker, endMarker, width = 1080, height = 600, maxWidth = 1100, maxHeight = 640, density = 260, quality = 92, pageNo = null, role = 'Map Inset', transformSlice = null } = {},
) {
  const clean = registerAsset(relPath, pageNo, role, { cropped: true });
  const cacheKey = `region::${clean}::${viewBox}::${maxWidth}x${maxHeight}::d${density}::${transformSlice ? 'tx' : 'raw'}`;
  if (imgUriCache.has(cacheKey)) {
    return { uri: imgUriCache.get(cacheKey), ratio: imgRatioCache.get(cacheKey) };
  }
  const pubFull = path.join(PUBLIC, clean);
  const rootFull = path.join(ROOT, clean);
  const full = fs.existsSync(pubFull) ? pubFull : rootFull;
  if (!fs.existsSync(full)) {
    throw new Error(`SVG file missing on disk: ${pubFull} (or ${rootFull})`);
  }
  const raw = fs.readFileSync(full, 'utf8');
  const iDefs = raw.indexOf('<defs>');
  const iDefsEnd = raw.indexOf('</defs>');
  const defs = iDefs >= 0 && iDefsEnd > iDefs ? raw.slice(iDefs, iDefsEnd + 7) : '';
  const iStart = raw.indexOf(startMarker);
  const iEnd = raw.indexOf(endMarker, iStart >= 0 ? iStart : 0);
  if (iStart < 0 || iEnd <= iStart) {
    throw new Error(`SVG region markers not found in ${clean} (start=${iStart}, end=${iEnd})`);
  }
  let fragment = raw.slice(iStart, iEnd);
  if (typeof transformSlice === 'function') fragment = transformSlice(fragment);
  const snippet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">${defs}${fragment}</svg>`;
  const buf = await sharp(Buffer.from(snippet, 'utf8'), { density })
    .resize({ width: maxWidth, height: maxHeight, fit: 'inside', withoutEnlargement: false })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality })
    .toBuffer();
  const meta = await sharp(buf).metadata();
  const ratio = meta.height / meta.width;
  const uri = `data:image/jpeg;base64,${buf.toString('base64')}`;
  imgUriCache.set(cacheKey, uri);
  imgRatioCache.set(cacheKey, ratio);
  return { uri, ratio };
}

const GENERATED_QR_URLS = [];
async function makeQrSvg(url, dark = P.navy, label = 'qr', track = true) {
  if (track) GENERATED_QR_URLS.push({ label, url });
  return QRCode.toString(url, {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark, light: '#FFFFFF' },
  });
}

async function makeSourceQrHtml(imgSrc, opts = {}) {
  const hit = findSourceTour(imgSrc);
  if (!hit) return '';
  const targetUnit = hit.unitId || CFG.unitId;
  // Map split KDP topics (e.g. lesson_2a -> lesson_2) to their web lesson ID
  const webLessonId = opts.topicId ? String(opts.topicId).replace(/([0-9])[a-z]$/i, '$1') : '';
  const lessonQS = CFG.compactSourceQrUrl === false && targetUnit === CFG.unitId && webLessonId && webLessonId !== 'lesson_0'
    ? `&lesson=${encodeURIComponent(webLessonId)}`
    : '';
  const url = `https://historystep.co.uk/?unit=${encodeURIComponent(targetUnit)}${lessonQS}&tour=${encodeURIComponent(hit.tourId)}`;
  const qr = await makeQrSvg(url, P.navy, `tour-${opts.idSuffix || hit.tourId}`);
  const lbl = esc(opts.label || 'SOURCE AUDIO');
  const cls = opts.compact ? 'src-qr compact' : 'src-qr';
  return `<div class="${cls}" data-tour="${esc(hit.tourId)}">${qr}<span>${lbl}</span></div>`;
}

async function makeLessonQrHtml(topicId, opts = {}) {
  const webLessonId = topicId ? String(topicId).replace(/([0-9])[a-z]$/i, '$1') : '';
  const lessonQS = webLessonId && webLessonId !== 'lesson_0' ? `&lesson=${encodeURIComponent(webLessonId)}` : '';
  const url = `https://historystep.co.uk/?unit=${encodeURIComponent(CFG.unitId)}${lessonQS}`;
  const qr = await makeQrSvg(url, P.navy, `vh-${opts.idSuffix || webLessonId || 'unit'}`);
  return `<div class="vh-qr"><div class="vh-qr-svg">${qr}</div><span>${esc(opts.label || 'OPEN LESSON')}</span></div>`;
}

async function makeQuickStoryQrHtml(topicId, opts = {}) {
  const webLessonId = topicId ? String(topicId).replace(/([0-9])[a-z]$/i, '$1') : '';
  if (!webLessonId || !CINEMA_LESSON_IDS.has(webLessonId)) return '';
  const url = `https://historystep.co.uk/?unit=${encodeURIComponent(CFG.unitId)}&lesson=${encodeURIComponent(webLessonId)}&story=1`;
  const qr = await makeQrSvg(url, P.navy, `qs-${opts.idSuffix || webLessonId}`);
  return `<div class="vh-qr vh-qr-story"><div class="vh-qr-svg">${qr}</div><span>${esc(opts.label || 'QUICK STORY')}</span></div>`;
}

function figureInitials(rawName) {
  const base = String(rawName || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[’']/g, '')
    .trim();
  const stripped = base.replace(/^(?:Sir|Lady|Dr\.?|Capt\.?|Prof\.?|King|Queen|Emperor|St\.?)\s+/i, '').trim();
  const clean = stripped.split(/\s+/).length >= 2 ? stripped : base;
  if (!clean) return '•';
  // Keep crisp acronyms (e.g. RAMC, FANY, BMJ) compact (2–3 uppercase letters)
  const firstTok = clean.split(/[\s,/&]+/)[0] || '';
  if (/^[A-Z]{2,3}$/.test(firstTok)) return firstTok;
  // Handle Roman numerals (e.g. Edward III -> E3, Charles II -> C2; King Abdullah I -> KA)
  const parts = clean.split(/[\s,&]+/).filter((w) => w && !/^(?:of|the|and|vs|de|di|van|von|li|al)$/i.test(w));
  if (parts.length >= 2) {
    const roman = { I: '1', II: '2', III: '3', IV: '4', V: '5', VI: '6', VII: '7', VIII: '8' };
    if (parts[parts.length - 1] === 'I' && /^(?:King|Queen|Emperor)\s+/i.test(base)) {
      return (base[0] + parts[0][0]).toUpperCase();
    }
    if (roman[parts[parts.length - 1]]) return (parts[0][0] + roman[parts[parts.length - 1]]).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

const THEME_C_ICONS = {
  pencil: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.6 2.2l2.2 2.2-8.2 8.2-3 .8.8-3 8.2-8.2z"/><path d="M10 3.8l2.2 2.2"/></svg>`,
  speech: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.5h11a1 1 0 011 1v6a1 1 0 01-1 1H6.5L3 14v-2.5H2.5a1 1 0 01-1-1v-6a1 1 0 011-1z"/><line x1="5" y1="6.4" x2="11" y2="6.4"/><line x1="5" y1="9" x2="9" y2="9"/></svg>`,
  scale: `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="2.2" x2="8" y2="13.5"/><line x1="4.8" y1="13.5" x2="11.2" y2="13.5"/><line x1="2.6" y1="4.8" x2="13.4" y2="4.8"/><path d="M2.6 4.8l-1.5 4h3z"/><path d="M13.4 4.8l-1.5 4h3z"/></svg>`,
  link: `<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="#1E3A8A" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 9.2a3.2 3.2 0 004.5 0l2-2a3.2 3.2 0 00-4.5-4.5l-1 1"/><path d="M9.2 6.8a3.2 3.2 0 00-4.5 0l-2 2a3.2 3.2 0 004.5 4.5l1-1"/></svg>`,
};

function stripTags(html) {
  return String(html ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function trimClean(s, maxLen) {
  const txt = String(s ?? '').replace(/\s+/g, ' ').trim();
  if (txt.length <= maxLen) return txt;
  const cut = txt.slice(0, maxLen - 1);
  const dot = cut.lastIndexOf('. ');
  if (dot > maxLen * 0.5) return cut.slice(0, dot + 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > maxLen * 0.55 ? cut.slice(0, sp) : cut).replace(/[,;:—–-]+$/, '')}.`;
}

function boldAnswerKeywords(answerText, keywords) {
  let raw = trimClean(answerText, 128).replace(/"([^"]+)"/g, '“$1”').replace(/'/g, '’');
  if (raw && !/[.!?’”)]$/.test(raw) && raw.split(/\s+/).length >= 6) raw += '.';
  const safe = esc(raw);
  if (Array.isArray(keywords) && keywords.length) {
    let out = safe;
    const sorted = [...keywords].map((k) => String(k || '').trim()).filter((k) => k.length >= 2).sort((a, b) => b.length - a.length);
    for (const kw of sorted) {
      const escKw = esc(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?![^<]*>)(${escKw})`, 'i');
      if (re.test(out)) {
        out = out.replace(re, '<strong>$1</strong>');
      }
    }
    return out;
  }
  if (raw.length <= 36) return `<strong>${safe}</strong>`;
  // Smart highlight: bold key quoted phrases, acronym+gloss definitions, dates/numbers/resolutions, and proper nouns without splitting parens or quotes.
  const tokenRe = /(“[^”]+”|\b[A-Z]{2,}\s*\([^)]+\)|\b\d{1,2}\s+[A-Z][a-z]+\s+\d{4}\b|\b\d{4}(?:[–-]\d{2,4})?\b|\b\d+%|\$\d+[,.]?\d*[kmb]?\b|\bResolution\s+\d+\b|\bRes\.\s*\d+\b|\bAreas?\s+A(?:,\s*B)?(?:\s*(?:&amp;|and)\s*C)?\b)/g;
  if (tokenRe.test(safe)) {
    return safe.replace(tokenRe, '<strong>$1</strong>');
  }
  // Fallback: bold first clean phrase (never leaving unclosed "(" or "“", skipping leading stop words when long)
  const clauseMatch = safe.match(/^([^,;:.—–]+?)(?=[,;:.—–]|$)/);
  if (clauseMatch) {
    const words = clauseMatch[1].trim().split(/\s+/);
    const opens = (clauseMatch[1].match(/\(/g) || []).length;
    const closes = (clauseMatch[1].match(/\)/g) || []).length;
    if (words.length <= 6 && opens === closes) {
      return `<strong>${clauseMatch[1]}</strong>${safe.slice(clauseMatch[1].length)}`;
    }
  }
  const allWords = safe.split(/\s+/);
  let start = /^(the|a|an|he|she|it|they|to|by|that|this)$/i.test(allWords[0]) && allWords.length > 5 ? 1 : 0;
  // Prefer a consecutive multi-word proper-noun span inside the answer
  const pnMatch = safe.slice(start > 0 ? allWords[0].length + 1 : 0).match(/\b([A-Z][a-zA-Z’]+(?:\s+(?:of|the|and|for|de|al)?\s*[A-Z][a-zA-Z’]+)+)\b/);
  if (pnMatch && pnMatch[1].split(/\s+/).length <= 5) {
    return safe.replace(pnMatch[1], `<strong>${pnMatch[1]}</strong>`);
  }
  let end = Math.min(allWords.length, start + 4);
  while (end < allWords.length) {
    const seg = allWords.slice(start, end).join(' ');
    if ((seg.match(/\(/g) || []).length === (seg.match(/\)/g) || []).length && (seg.match(/“/g) || []).length === (seg.match(/”/g) || []).length) break;
    end++;
  }
  const pre = start > 0 ? `${allWords.slice(0, start).join(' ')} ` : '';
  const mid = allWords.slice(start, end).join(' ');
  const post = end < allWords.length ? ` ${allWords.slice(end).join(' ')}` : '';
  return `${pre}<strong>${mid}</strong>${post}`;
}

// Balanced 2-line display title (never orphans a single word, never splits a capitalised proper noun
// such as "Middle East", and avoids starting line 2 with a lowercase function word).
function balancedTitleHtml(title) {
  const words = String(title || '').trim().split(/\s+/);
  if (words.length < 3) return esc(title);
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    let score = Math.abs(a.length - b.length);
    if (/^[a-z]/.test(words[i])) score += 3;
    if (/^[A-Z]/.test(words[i - 1]) && /^[A-Z]/.test(words[i]) && i > 1) score += 6;
    if (!best || score < best.score) best = { a, b, score };
  }
  return `${esc(best.a)}<br>${esc(best.b)}`;
}

const sideClsOf = (pg) => (pg % 2 === 1 ? 'recto' : 'verso');

function runningChrome(pg, leftLabel, rightLabel, accentHex = P.navy) {
  const sideCls = sideClsOf(pg);
  return {
    sideCls,
    hdr: `<header class="run-head" style="border-bottom-color:${accentHex};"><span>${leftLabel}</span><span class="rh-r">${rightLabel}</span></header>`,
    ftr: `<footer class="run-foot"><span>HistoryStep &middot; ${esc(CFG.coverTitle)} (${esc(CFG.coverYears)}) &middot; historystep.co.uk</span><span class="rf-pg">Page ${pg} of ${TOTAL_PAGES}</span></footer>`,
  };
}

// =========================================================================
// SHARED EDITORIAL CSS (8.5 × 11 in = 816 × 1056 px · Matte 80 gsm Safe)
// =========================================================================
const CSS = `
@font-face { font-family: 'Cinzel'; src: url('${FONTS.cinzel}') format('woff2'); font-weight: 400 900; font-style: normal; }
@font-face { font-family: 'Lora'; src: url('${FONTS.lora}') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Lora'; src: url('${FONTS.loraItalic}') format('woff2'); font-weight: 400 700; font-style: italic; }
@font-face { font-family: 'Inter'; src: url('${FONTS.inter}') format('woff2'); font-weight: 400 800; font-style: normal; }

:root {
  --navy: ${P.navy};
  --navy-soft: ${P.navySoft};
  --ink: ${P.ink};
  --muted: ${P.muted};
  --rule: ${P.rule};
  --ivory: ${P.ivory};
  --parch: ${P.parchment};
  --gold: ${P.gold};
  --gold-bright: ${P.goldBright};
  --gold-wash: ${P.goldWash};
  --kt1: ${P.kt[1].main};
  --kt1-w: ${P.kt[1].wash};
  --kt1-b: ${P.kt[1].border};
  --kt2: ${P.kt[2].main};
  --kt2-w: ${P.kt[2].wash};
  --kt2-b: ${P.kt[2].border};
  --kt3: ${P.kt[3].main};
  --kt3-w: ${P.kt[3].wash};
  --kt3-b: ${P.kt[3].border};
  --kt4: ${(P.kt[4] || P.kt[1]).main};
  --kt4-w: ${(P.kt[4] || P.kt[1]).wash};
  --kt4-b: ${(P.kt[4] || P.kt[1]).border};
  --kt5: ${(P.kt[5] || P.kt[2]).main};
  --kt5-w: ${(P.kt[5] || P.kt[2]).wash};
  --kt5-b: ${(P.kt[5] || P.kt[2]).border};
}

@page { size: ${INT_W_IN}in ${INT_H_IN}in; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #ffffff; color: var(--ink); font-family: 'Inter', Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }

.page {
  width: ${PAGE_W_PX}px;
  height: ${PAGE_H_PX}px;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  page-break-after: always;
  break-after: page;
}
.page:last-child { page-break-after: auto; break-after: auto; }
.page.verso { padding: 24px 54px 20px 36px; }  /* right = 14.3 mm inside gutter */
.page.recto { padding: 24px 36px 20px 54px; }  /* left  = 14.3 mm inside gutter */
body.has-bleed .page.verso { padding: 36px 54px 34px 48px; }  /* >=36px top/outer bleed-safe, 54px spine */
body.has-bleed .page.recto { padding: 36px 48px 34px 54px; }  /* >=36px top/outer bleed-safe, 54px spine */

/* ---- Opt-In Design C (v5d Option B+): Seam-Free Masthead + OPEN LESSON QR + 5-Band Hierarchy ---- */
.c-edge-strip { position: absolute; top: 0; bottom: 0; height: 100%; min-height: 100%; width: 18px; background: var(--c, var(--navy)); z-index: 2; pointer-events: none; }
.page.verso .c-edge-strip { left: 0; }
.page.recto .c-edge-strip { right: 0; }

body.theme-c .page.vr-page,
body.theme-c .page.cf-page { padding: 0 !important; }
body.theme-c .vr-page .vh,
body.theme-c .cf-page .vh {
  position: relative; z-index: 5;
  display: grid; grid-template-columns: 1fr auto; column-gap: 16px; align-items: center;
  background: linear-gradient(125deg, var(--c, var(--navy)) 0%, color-mix(in srgb, var(--c, var(--navy)) 68%, #0F172A) 100%);
  color: #FFFFFF; border-bottom: 2.5px solid #C9932F;
}
body.theme-c .page.verso .vh { padding: 36px 54px 12px 48px; }
body.theme-c .page.recto .vh { padding: 36px 48px 12px 54px; }
body.theme-c .vh-main { grid-column: 1 !important; min-width: 0; }
body.theme-c .vh-kt { color: #F6CF78; font-size: 8.6px; letter-spacing: 0.14em; margin-bottom: 3.5px; }
body.theme-c .vh h1 { color: #FFFFFF; font-size: 21.6px; line-height: 1.09; letter-spacing: -0.005em; }
body.theme-c .vh-q { color: #FDE68A; font-size: 11.0px; margin-top: 2.5px; line-height: 1.26; opacity: 0.96; }
body.theme-c .vh-hub { grid-column: 2; display: flex; align-items: stretch; gap: 8px; flex: 0 0 auto; }
body.theme-c .vh-num-pill {
  background: rgba(255,255,255,0.14); border: 1.4px solid rgba(253,230,138,0.62);
  border-radius: 9px; padding: 5px 12px; text-align: center; flex: 0 0 auto; min-width: 82px;
  display: flex; flex-direction: column; justify-content: center;
}
body.theme-c .vh-num-pill b { display: block; font-family: 'Lora', serif; font-size: 22.5px; color: #FFFFFF; line-height: 0.95; }
body.theme-c .vh-num-pill span { display: block; font-size: 7.7px; font-weight: 800; letter-spacing: 0.06em; color: #FDE68A; margin-top: 3px; white-space: nowrap; }
body.theme-c .vh-qr {
  background: #FFFFFF; border-radius: 8px; padding: 3.5px 4px 2.5px; width: 64px; flex: 0 0 auto;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  box-shadow: 0 1px 4px rgba(15,23,42,0.22);
}
body.theme-c .vh-qr-svg svg { width: 48px; height: 48px; display: block; }
body.theme-c .vh-qr span { display: block; font-size: 6.5px; font-weight: 800; letter-spacing: 0.035em; color: #14233C; margin-top: 1.5px; line-height: 1; white-space: nowrap; }

body.theme-c .c-body-wrap { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
body.theme-c .c-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
body.theme-c .page.verso .c-inner { padding: 10px 54px 36px 48px; }
body.theme-c .page.recto .c-inner { padding: 10px 48px 36px 54px; }

/* Band 2: Upgraded 4-Step Story Chain */
body.theme-c .vf-chain {
  flex: 0 0 auto; display: grid;
  grid-template-columns: 1fr 14px 1fr 14px 1fr 14px 1fr;
  align-items: stretch; margin-bottom: 10px;
}
body.theme-c .vf-ch-card { border-radius: 6px; overflow: hidden; border: 1.1px solid #CBD5E1; display: flex; flex-direction: column; }
body.theme-c .vf-ch-cap { font-size: 9.3px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; padding: 3.5px 6px; text-align: center; line-height: 1.1; white-space: nowrap; }
body.theme-c .vf-ch-body { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; text-align: center; padding: 5.5px 7px 6px; font-size: 9.5px; line-height: 1.27; color: #1E293B; }
body.theme-c .vf-ch-body strong { color: #0B1324; font-weight: 700; }
body.theme-c .vf-ch-arr { display: flex; align-items: center; justify-content: center; }
body.theme-c .vr-page .ctx-banner {
  margin-top: 0; margin-bottom: 6px; padding: 4px 8px;
  background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 3.5px solid #475569;
  border-radius: 0 5px 5px 0; gap: 10px;
}
body.theme-c .vr-page .ctx-banner > div > b { font-size: 7.9px; margin-bottom: 0.5px; }
body.theme-c .vr-page .ctx-banner span { font-size: 8.2px; line-height: 1.24; }
body.theme-c .vr-page .ctx-qr svg { width: 30px; height: 30px; }
body.theme-c .vr-page .ctx-qr small { font-size: 5.8px; }

/* Band 3: Refined 2-Column Notes + Design C Magazine Header Strips */
body.theme-c .vr-page .vr-main { margin-top: 0; margin-bottom: 9px; column-gap: 20px; }
body.theme-c .vr-page .vr-col-l { gap: 8px; }
body.theme-c .vr-page .vr-col-r { gap: calc(7.5px * var(--rs)); }
body.theme-c .vr-page .vr-sec h2 {
  display: flex; align-items: center; gap: 7px;
  padding: 3.5px 8px 3.5px 4px; border-radius: 5px;
  border-bottom: none; font-family: 'Lora', serif; font-weight: 700;
  font-size: calc(var(--fs) * 1.05); margin-bottom: 4.5px;
}
body.theme-c .vr-page .vr-sec:nth-of-type(1) h2 { background: #F1F5F9; color: #1E293B; }
body.theme-c .vr-page .vr-sec:nth-of-type(2) h2 { background: var(--w); color: color-mix(in srgb, var(--c) 82%, #0F172A); }
body.theme-c .vr-page .vr-sec:nth-of-type(3) h2 { background: #E8EEF7; color: #14233C; }
body.theme-c .vr-page .vr-sec h2 .n {
  min-width: 20px; height: 18px; padding: 0 5px; border-radius: 3.5px;
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto;
  font-family: 'Inter', sans-serif; font-size: 9.4px; font-weight: 800;
  color: #FFFFFF; line-height: 1;
}
body.theme-c .vr-page .vr-sec:nth-of-type(1) h2 .n { background: #475569; }
body.theme-c .vr-page .vr-sec:nth-of-type(2) h2 .n { background: var(--c); }
body.theme-c .vr-page .vr-sec:nth-of-type(3) h2 .n { background: #14233C; }
body.theme-c .vr-page .vr-sec h2 .d {
  font-size: 7.4px; font-weight: 800; letter-spacing: 0.09em; margin-left: auto; order: 3; white-space: nowrap;
}
body.theme-c .vr-page .vr-sec:nth-of-type(1) h2 .d { color: #475569; }
body.theme-c .vr-page .vr-sec:nth-of-type(2) h2 .d { color: var(--c); }
body.theme-c .vr-page .vr-sec:nth-of-type(3) h2 .d { color: #1E3A8A; }
body.theme-c .vr-page .vr-sec ul { margin-top: 2px; padding-left: 2px; }
body.theme-c .vr-page .vr-sec li { margin-bottom: 3px; line-height: 1.35; }
body.theme-c .vr-page .vr-sec li:last-child { margin-bottom: 0; }
body.theme-c .vr-page .vr-sec li::before { width: 0; height: 0; content: '▸'; background: transparent; color: var(--c); top: 0; font-size: 0.9em; }
body.theme-c .vr-page .vr-sec:nth-of-type(1) li::before { color: #64748B; }
body.theme-c .vr-page .vr-sec:nth-of-type(2) li::before { color: var(--c); }
body.theme-c .vr-page .vr-sec:nth-of-type(3) li::before { color: #14233C; }

body.theme-c .vr-page .vr-fig { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 7px; padding: 7px; }
body.theme-c .vr-page .vr-fig img.hero-wide { border-radius: 4px; max-height: calc(182px * var(--rs)); width: auto; max-width: 100%; height: auto; display: block; margin: 0 auto; }
body.theme-c .vr-page .vr-fig img.hero-tall { border-radius: 4px; max-height: calc(194px * var(--rs)); width: auto; max-width: 100%; height: auto; display: block; margin: 0 auto; }
body.theme-c .vr-page .vr-fig figcaption { border-top: 1px solid #E2E8F0; border-bottom: none; margin-top: 5px; padding: 5px 1px 0; font-size: calc(8.7px * var(--rs)); }
body.theme-c .vr-page .vr-fig:not(.is-split) figcaption.has-qr { align-items: start; gap: 9px; }
body.theme-c .vr-page .vr-fig .src-qr { background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 5px; padding: 2px 2px 1px; }
body.theme-c .vr-page .vr-fig .src-qr svg { width: 49px; height: 49px; margin: 0 auto 1px; }
/* Option C: Side-by-side Museum Plate for portrait & voiced square heroes */
body.theme-c .vr-page .vr-fig.is-split { display: grid; grid-template-columns: minmax(0, 1.58fr) minmax(88px, 1fr); gap: 9px; align-items: stretch; }
body.theme-c .vr-page .vr-fig.is-split .im-box { display: flex; align-items: center; justify-content: center; min-width: 0; }
body.theme-c .vr-page .vr-fig.is-split img.hero-tall,
body.theme-c .vr-page .vr-fig.is-split img.hero-wide { border-radius: 4px; max-height: calc(230px * var(--rs)); width: auto; max-width: 100%; height: auto; display: block; margin: 0 auto; }
body.theme-c .vr-page .vr-fig.is-split figcaption,
body.theme-c .vr-page .vr-fig.is-split figcaption.has-qr { border-top: none; border-bottom: none; border-left: 1px solid #E2E8F0; margin-top: 0; padding: 1px 0 1px 9px; display: flex; flex-direction: column; justify-content: space-between; align-items: stretch; gap: 7px; font-size: calc(8.6px * min(var(--rs), 1.12)); line-height: 1.34; }
body.theme-c .vr-page .vr-fig.is-split figcaption:not(.has-qr) { justify-content: center; }
body.theme-c .vr-page .vr-fig.is-split .src-qr { margin-top: auto; width: 100%; padding: 5px 4px 3px; }
body.theme-c .vr-page .vr-fig.is-split .src-qr svg { width: 56px; height: 56px; margin: 0 auto 2px; }

/* 3-Stat Top-Ruled Mini-Tiles */
body.theme-c .vr-page .vr-stats {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
  background: transparent; padding: 0; border-radius: 0;
}
body.theme-c .vr-page .vr-stat {
  background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 2.5px solid var(--c, var(--navy));
  border-radius: 5px; padding: 5px 4px 5.5px; text-align: center;
}
body.theme-c .vr-page .vr-stat + .vr-stat { border-left: 1px solid #CBD5E1; }
body.theme-c .vr-page .vr-stat .v { font-size: 15.8px; line-height: 1.08; letter-spacing: -0.02em; }
body.theme-c .vr-page .vr-stat .l { font-size: 7.6px; line-height: 1.24; color: #334155; margin-top: 2px; }

/* Cool Indigo-Slate EXAM LINK · WHY IT MATTERS */
body.theme-c .vr-page .vb-lbl { border-bottom: none; padding-bottom: 0; margin-bottom: 3.5px; }
body.theme-c .vr-page .vb-sig.v5d-sig {
  background: #F1F5F9; border: 1px solid #CBD5E1; border-left: 3.5px solid #1E3A8A;
  border-radius: 0 6px 6px 0; padding: 6.5px 9.5px 7px;
}
body.theme-c .v5d-sig-lbl {
  display: flex; align-items: center; gap: 4.5px; color: #1E3A8A; font-size: 8.5px;
  font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 3.5px;
}
body.theme-c .vr-page .vb-sig.v5d-sig li { font-size: calc(9.4px * min(var(--rs), 1.12)); line-height: 1.34; margin-bottom: 2.5px; }
body.theme-c .vr-page .vr-col-l .vb-sig.v5d-sig li { font-size: calc(var(--fs) * 0.80); line-height: 1.32; }
body.theme-c .vr-page .vb-sig.v5d-sig li:last-child { margin-bottom: 0; }
body.theme-c .vr-page .vb-sig.v5d-sig li::before { color: #1E3A8A; }

/* Standout 2-Column 6-Term KEY TERMS Glossary Card (Era-Tinted) */
body.theme-c .vr-page .vb-terms.v5c-kt {
  background: var(--w); border: 1px solid var(--b); border-left: 4px solid var(--c);
  border-radius: 0 6px 6px 0; padding: 6px 9.5px 6.5px;
}
body.theme-c .kt-hdr {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 4px; padding-bottom: 3px; border-bottom: 1px solid var(--b);
}
body.theme-c .kt-pill {
  display: inline-block; background: var(--c); color: #FFFFFF; font-size: 9.3px; font-weight: 800;
  letter-spacing: 0.07em; text-transform: uppercase; padding: 1.5px 7px; border-radius: 4px; line-height: 1.15;
}
body.theme-c .kt-sub { font-size: 9.3px; font-weight: 700; color: var(--c); letter-spacing: 0.02em; }
body.theme-c .vb-terms.v5c-kt .kt-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5px 12px; }
body.theme-c .vr-col-l .vb-terms.v5c-kt .kt-grid2 div,
body.theme-c .vb-terms.v5c-kt .kt-grid2 div { font-size: 9.45px; line-height: 1.27; color: #1E293B; margin-bottom: 0; }
body.theme-c .vb-terms.v5c-kt .kt-grid2 strong { color: color-mix(in srgb, var(--c) 82%, #0F172A); font-weight: 800; }

/* Authoritative KEY FIGURES Card with Navy Top Bar + Monogram Badges */
body.theme-c .vr-page .vb-figs.v5d-figs {
  background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 3px solid #14233C;
  border-radius: 0 0 6px 6px; padding: 6px 8.5px 6.5px;
}
body.theme-c .kf-hdr {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 4.5px; padding-bottom: 3px; border-bottom: 1px solid #E2E8F0;
}
body.theme-c .kf-pill {
  display: inline-block; background: #14233C; color: #FFFFFF; font-size: 9.3px; font-weight: 800;
  letter-spacing: 0.07em; text-transform: uppercase; padding: 1.5px 7px; border-radius: 4px; line-height: 1.15;
}
body.theme-c .kf-sub { font-size: 9.3px; font-weight: 700; color: #475569; letter-spacing: 0.02em; }
body.theme-c .kf-list { display: flex; flex-direction: column; gap: 3.8px; }
body.theme-c .kf-row { display: flex; align-items: center; gap: 6px; }
body.theme-c .kf-mono {
  min-width: 17px; height: 17px; padding: 0 2px; border-radius: 50%; flex: 0 0 auto;
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 6.8px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.01em;
}
body.theme-c .kf-txt { font-size: calc(9.1px * min(var(--rs), 1.12)); line-height: 1.24; color: #1E293B; }
body.theme-c .vr-col-l .kf-txt { font-size: calc(var(--fs) * 0.78); }
body.theme-c .kf-txt strong { color: #14233C; font-weight: 700; }

body.theme-c .vr-page .vr-maplink { border-top: none; border-left: 3.5px solid var(--c); background: var(--w); border-radius: 0 6px 6px 0; padding: 5.5px 9px; font-size: 8.4px; }

/* Band 4: Aligned 1.46fr : 20px : 1fr Swiss Grid — Open VS Debate + Midnight Navy EXAM VERDICT */
body.theme-c .vr-page .vj {
  flex: 0 0 auto; display: grid;
  grid-template-columns: 1.46fr 20px 1fr;
  column-gap: 0; margin-top: 0; margin-bottom: 9px; align-items: stretch;
}
body.theme-c .vr-page .vj-debate {
  grid-column: 1; display: grid;
  grid-template-columns: 1fr 14px 1fr; grid-template-rows: auto 1fr;
  column-gap: 0; row-gap: 4px; align-items: stretch; min-width: 0;
}
body.theme-c .vr-page .vj-head {
  grid-column: 1 / 4; grid-row: 1; border-top: none; padding: 0 0 2px;
  display: flex; justify-content: space-between; align-items: baseline; gap: 8px;
}
body.theme-c .vr-page .vj-head b { font-size: 8.4px; letter-spacing: 0.11em; color: #14233C; white-space: nowrap; }
body.theme-c .vr-page .vj-head span { font-size: 8.45px; color: #64748B; white-space: nowrap; }
body.theme-c .vr-page .vj-col {
  grid-row: 2; background: transparent; border-left: none; border-radius: 0;
  padding: 6.5px 4px 2px 0; display: flex; flex-direction: column; justify-content: flex-start; align-self: stretch;
}
body.theme-c .vr-page .vj-col.a { grid-column: 1; border-top: 2.5px solid var(--c); padding: 6.5px 12px 2px 0; }
body.theme-c .vr-page .vj-col.b { grid-column: 3; border-top: 2.5px solid #64748B; padding: 6.5px 2px 2px 12px; }
body.theme-c .vr-page .vj-mid {
  grid-column: 2; grid-row: 2; position: relative; z-index: 3;
  display: flex; align-items: center; justify-content: center;
}
body.theme-c .vr-page .vj-mid::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2.5px;
  background: linear-gradient(90deg, var(--c) 0%, #64748B 100%);
}
body.theme-c .vr-page .vj-beam-dot {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 2;
  width: 22px; height: 22px; border-radius: 50%;
  background: #14233C; border: 2px solid #E5B246; color: #FFFFFF;
  font-size: 7.6px; font-weight: 800; letter-spacing: 0.02em;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 1px 2px rgba(15,23,42,0.20);
}
body.theme-c .vr-page .vj-fulcrum-dash {
  position: absolute; top: 3px; bottom: 2px; left: 50%; transform: translateX(-50%);
  width: 0; border-left: 1.2px dashed #CBD5E1; z-index: 1;
}
body.theme-c .vr-page .vj-to-v {
  grid-column: 2; display: flex; align-items: center; justify-content: center;
}
body.theme-c .vr-page .vj-col h4 { font-size: 8.0px; margin-bottom: 4px; color: #14233C; letter-spacing: 0.07em; }
body.theme-c .vr-page .vj-col.a h4 { color: var(--c); }
body.theme-c .vr-page .vj-col li { font-size: 9.35px; line-height: 1.33; margin-bottom: 3px; }
body.theme-c .vr-page .vj-col li::before { content: '▸'; color: #64748B; font-size: 0.85em; top: 0.03em; }
body.theme-c .vr-page .vj-col.a li::before { color: var(--c); }
body.theme-c .vr-page .vj-v {
  grid-column: 3; grid-row: 1; margin-left: 0;
  background: #14233C; border-top: none; border-left: 4px solid #E5B246; border-radius: 0 7px 7px 0;
  padding: 8.5px 12px 9px; display: flex; flex-direction: column; justify-content: center; gap: 3px;
  box-shadow: 0 1px 3px rgba(15,23,42,0.16);
}
body.theme-c .vr-page .vj-v .vv-k { color: #FDE68A; font-size: 7.6px; font-weight: 800; letter-spacing: 0.085em; }
body.theme-c .vr-page .vj-v .vv-h { color: #FFFFFF; font-size: 12.2px; line-height: 1.18; }
body.theme-c .vr-page .vj-v .vv-s { color: #E2E8F0; font-size: 8.95px; line-height: 1.30; }
body.theme-c .vr-page .vj-v .vv-c {
  background: rgba(255,255,255,0.09); border-top: none; border-left: 2.5px solid #FDE68A;
  border-radius: 0 4px 4px 0; padding: 4.5px 7px; margin-top: 2.5px;
  font-size: 8.85px; line-height: 1.30; color: #F1F5F9;
}
body.theme-c .vr-page .vj-v .vv-c b { color: #FDE68A; font-size: 7.6px; }

/* Band 5: Option B Warm Dot-Grid “Revision Desk” */
body.theme-c .v5c-studio.st-mode-b {
  flex: 0 0 auto; border-radius: 7px; overflow: hidden; margin-bottom: 7px;
  border: 1.2px solid #DFCFA8;
  background-color: #FAF4E4;
  background-image: radial-gradient(#D5C49E 0.85px, transparent 0.85px);
  background-size: 10px 10px;
}
body.theme-c .st-mode-b .st-hdr { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 4.5px 10px; background: var(--c, var(--navy)); }
body.theme-c .st-mode-b .st-hdr-l { font-size: 9.3px; font-weight: 800; letter-spacing: 0.055em; text-transform: uppercase; color: #FFFFFF; white-space: nowrap; }
body.theme-c .st-mode-b .st-hdr-r { font-family: 'Lora', serif; font-style: italic; font-size: 9.3px; color: #FDE68A; white-space: nowrap; }
body.theme-c .st-mode-b .st-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 6.5px 8px 7px; align-items: stretch; }
body.theme-c .st-mode-b .st-card {
  background: #FFFFFF; border: 1px solid #E2D5B5; border-radius: 6px; padding: 6px 8px;
  display: flex; flex-direction: column; gap: 2.5px;
}
body.theme-c .st-mode-b .st-top-b { display: flex; align-items: center; gap: 4.5px; color: var(--sc, var(--c)); }
body.theme-c .st-mode-b .st-ico { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; }
body.theme-c .st-mode-b .st-tag-b { font-size: 9.3px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; line-height: 1.1; }
body.theme-c .st-mode-b .st-title { font-family: 'Lora', serif; font-size: 11.1px; font-weight: 700; color: #14233C; line-height: 1.14; }
body.theme-c .st-mode-b .st-body { font-size: 9.35px; line-height: 1.26; color: #1E293B; }
body.theme-c .st-mode-b .st-body strong { color: #0B1324; font-weight: 700; }
body.theme-c .st-mode-b .st-cue { margin-top: auto; background: #FAF5E8; border-radius: 4px; padding: 3.5px 6.5px; font-size: 9.3px; line-height: 1.22; color: #334155; }
body.theme-c .st-mode-b .st-cue strong { color: var(--sc, var(--c)); font-weight: 800; }

body.theme-c .run-foot { border-top: 1px solid #E2E8F0; padding-top: 5px; margin-top: auto; }
body.theme-c .cf-page:is([data-kind="copyright"],[data-kind="contents"],[data-kind="exam-practice-bank"],[data-kind="digital-hub"],[data-kind="edition-details"]) .run-foot { margin-top: 10px !important; }
body.theme-c .run-foot .rf-pg { background: var(--navy); color: #FFFFFF; padding: 2px 8.5px; border-radius: 99px; font-size: 8.1px; }

/* ---- 90°-Rotated Full-Page Atlas Map (p. 33) ---- */
.rot-map-page { display: block; }
.rot-stage {
  position: absolute; inset: 0; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.page.recto .rot-stage { padding: 36px 48px 52px 54px; }
.page.verso .rot-stage { padding: 36px 54px 52px 48px; }
.rot-box {
  width: 946px; height: 626px;
  transform: rotate(-90deg);
  transform-origin: center center;
  flex: 0 0 auto;
  border: 1.5px solid var(--navy);
  border-radius: 4px;
  overflow: hidden;
  background: #FFFFFF;
}
.rot-box.rot-has-meta { display: flex; flex-direction: column; }
.rot-img-wrap { flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #FFFFFF; }
.rot-img-wrap img, .rot-box > img { width: 100%; height: 100%; object-fit: contain; display: block; }
.rot-key {
  flex: 0 0 auto; display: grid; gap: 5px 12px;
  background: #F8FAFC; border-top: 1.2px solid #CBD5E1;
  padding: 5.5px 12px;
}
.rot-key-item { display: flex; align-items: center; gap: 7px; min-width: 0; }
.rot-key-sw { flex: 0 0 auto; display: flex; align-items: center; }
.rot-key-sw svg { width: 22px; height: 18px; display: block; flex: 0 0 auto; }
.rot-key-tx { min-width: 0; line-height: 1.18; }
.rot-key-tx b { display: block; font-size: 8.8px; font-weight: 800; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rot-key-tx span { display: block; font-size: 7.7px; color: #475569; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rot-take {
  flex: 0 0 auto; background: #14233C; color: #F1F5F9;
  padding: 5px 12px; font-size: 8.9px; line-height: 1.28;
  border-top: 1.5px solid #C9932F;
}
.rot-take b { color: #F6CF78; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase; font-size: 8.2px; margin-right: 4px; }
.rot-foot {
  position: absolute; bottom: 34px;
  display: flex; justify-content: space-between; align-items: center;
  font-size: 8.3px; color: #475569;
}
.page.recto .rot-foot { left: 54px; right: 48px; }
.page.verso .rot-foot { left: 48px; right: 54px; }
.rot-foot b { color: var(--c, var(--navy)); }
.rot-foot .rf-pg { background: var(--navy); color: #FFFFFF; padding: 2px 8.5px; border-radius: 99px; font-size: 8.0px; font-weight: 800; }

.run-head {
  flex: 0 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1.5px solid var(--navy);
  padding-bottom: 4px;
  margin-bottom: 9px;
  font-size: 8.8px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
}
.run-head b, .run-head .rh-r { color: var(--navy); }
.run-foot {
  flex: 0 0 auto;
  margin-top: auto;
  border-top: 1px solid #cbd5e1;
  padding-top: 5px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 8.4px;
  color: var(--muted);
}
.run-foot .rf-pg { font-weight: 800; color: var(--navy); }
.run-foot .rf-link { font-weight: 800; color: var(--c, var(--navy)); }
.page-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }

/* ---- Shared Headings (v5 Oxford/Hodder Editorial System: Lora headings, hairline rules) ---- */
.kicker { font-size: 8.4px; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase; color: var(--c, var(--gold)); margin-bottom: 3px; }
.h-serif { font-family: 'Lora', serif; font-weight: 700; color: var(--navy); line-height: 1.14; }
.p-sub { font-family: 'Lora', serif; font-style: italic; font-size: 11px; line-height: 1.4; color: #475569; }
.sec-band {
  font-size: 9px; font-weight: 800; letter-spacing: 0.11em; text-transform: uppercase;
  color: var(--navy); border-top: 2px solid var(--c, var(--navy)); padding-top: 5px; margin: 10px 0 6px;
  display: flex; justify-content: space-between; align-items: baseline;
}
.sec-band small { font-size: 8px; font-weight: 600; text-transform: none; letter-spacing: 0.02em; color: var(--muted); font-family: 'Lora', serif; font-style: italic; }
.kt-pill {
  display: inline-block; font-size: 7.6px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase;
  padding: 2px 7px; border-radius: 2px; color: #fff; background: var(--c, var(--navy));
}
.chk-sq { display: inline-block; width: 11px; height: 11px; border: 1.25px solid var(--c, var(--navy)); border-radius: 1.5px; vertical-align: middle; background: #fff; }

/* ---- p. 1 TITLE PAGE + OWNERSHIP NAMEPLATE (Theme C Museum Mat) ---- */
.tp-page { justify-content: flex-start; gap: 9px; }
.tp-top { display: flex; justify-content: space-between; align-items: center; background: var(--navy); color: #fff; padding: 9px 14px; border-radius: 6px; border-bottom: 3px solid var(--gold-bright); }
.tp-brand { display: inline-flex; align-items: center; gap: 9px; font-family: 'Cinzel', serif; font-size: 19px; font-weight: 900; letter-spacing: 0.16em; color: #FFFFFF; }
.tp-brand em { font-style: normal; color: #F6CF78; }
.tp-pill { font-size: 8.3px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #FDE68A; border: 1.2px solid rgba(246,207,120,0.65); background: rgba(255,255,255,0.08); padding: 4px 10px; border-radius: 4px; white-space: nowrap; }
.tp-head { text-align: center; padding: 10px 10px 6px; background: #F8FAFC; border: 1px solid #E2E8F0; border-top: 3px solid var(--cover-ac, var(--navy)); border-radius: 0 0 6px 6px; }
.tp-eyebrow { font-size: 8.4px; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase; color: var(--cover-ac, var(--kt2)); margin-bottom: 5px; }
.tp-title { font-family: 'Cinzel', serif; font-size: 35px; font-weight: 900; line-height: 1.07; color: var(--navy); margin-bottom: 4px; }
.tp-years { font-family: 'Cinzel', serif; font-size: 23px; font-weight: 700; color: var(--gold-bright); letter-spacing: 0.09em; margin-bottom: 4px; }
.tp-sub { font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--navy-soft); }
.tp-by { font-family: 'Inter', sans-serif; font-size: 9.4px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; color: #334155; margin-top: 6px; }
.tp-by b { color: var(--navy); font-weight: 800; }
.tp-kt-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.tp-kt-chip { padding: 7px 6px 6px; text-align: center; background: var(--w); border: 1px solid var(--b); border-top: 3px solid var(--c); border-radius: 0 0 6px 6px; font-size: 8.5px; line-height: 1.28; color: #334155; }
.tp-kt-chip b { display: block; color: var(--c); font-size: 9.2px; font-weight: 800; letter-spacing: 0.06em; margin-bottom: 1.5px; }
.tp-era-card { background: var(--w); border: 1px solid var(--b); border-top: 3.5px solid var(--c); border-radius: 0 0 6px 6px; padding: 8.5px 10px; text-align: left; }
.tp-era-card .ec-d { font-size: 9.4px; font-weight: 800; color: var(--c); letter-spacing: 0.045em; }
.tp-era-card .ec-t { font-family: 'Lora', serif; font-size: 10.1px; font-weight: 700; color: var(--navy); margin: 1.5px 0 4px; line-height: 1.16; }
.tp-era-card ul { list-style: none; font-size: 8.8px; line-height: 1.36; color: #334155; }
.tp-era-card li { padding-left: 9px; position: relative; margin-bottom: 1.5px; }
.tp-era-card li:last-child { margin-bottom: 0; }
.tp-era-card li::before { content: '▸'; position: absolute; left: 0; color: var(--c); font-size: 8.0px; top: 0.4px; }
.tp-kt-row.dense-5 .tp-era-card { padding: 7px 7px 6.5px; }
.tp-kt-row.dense-5 .tp-era-card .ec-d { font-size: 7.8px; letter-spacing: 0.02em; }
.tp-kt-row.dense-5 .tp-era-card .ec-t { font-size: 9.1px; margin: 1.5px 0 3.5px; }
.tp-kt-row.dense-5 .tp-era-card ul { font-size: 7.8px; line-height: 1.29; }
.tp-kt-row.dense-5 .tp-era-card li { padding-left: 7.5px; margin-bottom: 1.5px; }
.tp-kt-row.dense-5 .tp-era-card li::before { font-size: 7.2px; }
.tp-plate {
  width: 100%; flex: 1 1 auto; min-height: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: var(--ivory); border: 1px solid #D6CEBE;
  border-top: 3px solid var(--gold-bright); border-bottom: 3px solid var(--gold-bright);
  border-radius: 6px; padding: 10px 15px 8px;
}
.tp-plate-imgwrap { flex: 1 1 auto; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
.tp-plate img { width: auto; max-width: 100%; height: auto; max-height: 365px; display: block; border-radius: 3px; border: 1px solid #CBD5E1; box-shadow: 0 3px 10px rgba(15,23,42,0.14); background: #fff; }
.tp-plate-cap { flex: 0 0 auto; font-family: 'Lora', serif; font-style: italic; font-size: 8.9px; color: #475569; margin-top: 7px; text-align: center; line-height: 1.25; }
.tp-pillars { display: grid; grid-template-columns: repeat(3, 1fr); background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 2.5px solid var(--navy); border-radius: 0 0 6px 6px; padding: 9px 4px; }
.tp-pillars > div { text-align: center; padding: 0 8px; border-right: 1px solid #CBD5E1; }
.tp-pillars > div:last-child { border-right: none; }
.tp-pillars b { display: block; font-size: 9.4px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--navy); margin-bottom: 2px; }
.tp-pillars span { font-size: 9.6px; color: #475569; }
.tp-owner {
  display: grid; grid-template-columns: 1.2fr 1fr 0.8fr; gap: 14px;
  padding: 10px 14px 12px; background: var(--ivory);
  border: 1px solid #D6CEBE; border-left: 4px solid var(--navy); border-radius: 0 6px 6px 0;
}
.tp-owner-lbl { grid-column: 1 / -1; font-size: 8.8px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--navy); margin-bottom: -4px; }
.tp-owner-field { border-bottom: 1.2px solid #64748B; padding-bottom: 2px; height: 22px; font-size: 9.6px; font-weight: 700; color: #475569; display: flex; align-items: flex-end; }
.tp-foot { margin-top: auto; display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid #CBD5E1; padding-top: 6px; font-size: 8.5px; color: var(--muted); }
.tp-foot strong { color: var(--navy); letter-spacing: 0.08em; }

/* ---- p. 2 HOW TO USE — v2 Illustrated 3-Step Journey (Jan 2027: bigger type, picture-led, less text) ---- */
.p2x-inner { gap: 13px !important; }
.p2x-journey { flex: 1 1 auto; display: grid; grid-template-columns: 1fr 14px 1fr 14px 1fr; grid-template-rows: auto 1fr auto; align-items: stretch; min-height: 0; }
.p2x-step { grid-row: 1 / span 3; display: grid; grid-template-rows: subgrid; row-gap: 0; min-width: 0; border: 1.3px solid var(--b); border-radius: 10px; overflow: hidden; background: #FFFFFF; box-shadow: 0 1.5px 4px rgba(15,23,42,0.10); }
.p2x-hd { display: flex; align-items: center; gap: 10px; padding: 10px 12px; color: #FFFFFF; background: linear-gradient(125deg, var(--c) 0%, color-mix(in srgb, var(--c) 68%, #0F172A) 100%); }
.p2x-num { width: 40px; height: 40px; border-radius: 50%; flex: 0 0 auto; background: #FFFFFF; color: var(--c); border: 2.5px solid #E5B246; display: flex; align-items: center; justify-content: center; font-family: 'Lora', serif; font-weight: 700; font-size: 23px; line-height: 1; }
.p2x-verb { font-family: 'Lora', serif; font-weight: 700; font-size: 22px; letter-spacing: 0.07em; line-height: 1; }
.p2x-pp { display: block; margin-top: 4px; font-size: 9.8px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #FDE68A; white-space: nowrap; }
.p2x-art {
  flex: 1 1 auto; min-height: 100px; display: flex; align-items: center; justify-content: center; padding: 6px 8px;
  background-color: var(--w); border-bottom: 1px solid var(--b);
  background-image: radial-gradient(color-mix(in srgb, var(--c) 24%, transparent) 0.9px, transparent 0.9px); background-size: 11px 11px;
}
.p2x-art svg { width: 100%; max-width: 236px; height: auto; max-height: 150px; display: block; }
.p2x-body { padding: 10px 11px 11px 12px; display: flex; flex-direction: column; gap: 7px; }
.p2x-sub { font-family: 'Lora', serif; font-weight: 700; font-size: 13.6px; line-height: 1.2; color: var(--navy); text-wrap: balance; }
.p2x-list { list-style: none; display: flex; flex-direction: column; gap: 5px; }
.p2x-list li { position: relative; padding-left: 20px; font-size: 12.2px; line-height: 1.3; color: #0F172A; text-wrap: pretty; }
.p2x-list .nw { white-space: nowrap; }
.p2x-list li::before {
  content: ''; position: absolute; left: 0; top: 1.5px; width: 15px; height: 15px; border-radius: 50%; background-color: var(--c);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.6 6.3l2.3 2.3 4.6-4.9' fill='none' stroke='white' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: center; background-size: 10px 10px;
}
.p2x-list b { color: color-mix(in srgb, var(--c) 86%, #0F172A); font-weight: 800; }
.p2x-tip { margin-top: auto; border-top: 1.2px dashed var(--b); padding-top: 7px; font-family: 'Lora', serif; font-style: italic; font-size: 11.2px; line-height: 1.3; color: color-mix(in srgb, var(--c) 82%, #0F172A); }
.p2x-arrow { grid-row: 1 / span 3; display: flex; align-items: flex-start; justify-content: center; padding-top: 19px; position: relative; z-index: 3; }
.p2x-arrow span { width: 26px; height: 26px; flex: 0 0 auto; border-radius: 50%; background: #E5B246; border: 2px solid #FFFFFF; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 3px rgba(15,23,42,0.28); }
.p2x-lbl { display: flex; align-items: center; gap: 9px; margin-bottom: 8px; }
.p2x-lbl::before { content: ''; width: 9px; height: 9px; background: #E5B246; border-radius: 2px; transform: rotate(45deg); flex: 0 0 auto; }
.p2x-lbl b { font-size: 10.6px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--navy); white-space: nowrap; }
.p2x-lbl i { flex: 1 1 auto; height: 2px; background: linear-gradient(90deg, #E5B246 0%, rgba(229,178,70,0) 100%); }
.p2x-lbl small { font-family: 'Lora', serif; font-style: italic; font-weight: 600; font-size: 10.6px; color: var(--muted); white-space: nowrap; }
.p2x-habits { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.p2x-habit { background: var(--w); border: 1px solid var(--b); border-top: 3px solid var(--c); border-radius: 0 0 9px 9px; padding: 10px 10px 11px; display: flex; flex-direction: column; gap: 5px; }
.p2x-habit-top { display: flex; align-items: center; gap: 8px; }
.p2x-hico { width: 32px; height: 32px; border-radius: 50%; flex: 0 0 auto; background: var(--c); display: flex; align-items: center; justify-content: center; }
.p2x-hico svg { width: 18px; height: 18px; display: block; }
.p2x-habit h4 { font-family: 'Lora', serif; font-size: 13px; font-weight: 700; line-height: 1.14; color: var(--navy); }
.p2x-habit p { font-size: 10.9px; line-height: 1.36; color: #1E293B; }
.p2x-rules { background: linear-gradient(125deg, #14233C 0%, #0D1B30 100%); border-left: 5px solid #E5B246; border-radius: 0 10px 10px 0; padding: 11px 15px 12px; }
.p2x-rules-hd { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 9px; padding-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,0.16); }
.p2x-rules-hd b { font-size: 10.6px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #F6CF78; }
.p2x-rules-hd span { font-family: 'Lora', serif; font-style: italic; font-size: 10.6px; color: #CBD5E1; white-space: nowrap; }
.p2x-rules-grid { display: grid; grid-template-columns: repeat(3, 1fr); }
.p2x-rule { display: grid; grid-template-columns: 26px 1fr; gap: 8px; padding: 0 12px; border-left: 1px solid rgba(255,255,255,0.16); }
.p2x-rule:first-child { border-left: none; padding-left: 0; }
.p2x-rule:last-child { padding-right: 0; }
.p2x-rule-n { font-family: 'Lora', serif; font-size: 31px; font-weight: 700; color: #E5B246; line-height: 0.9; }
.p2x-rule h5 { font-family: 'Lora', serif; font-size: 12.8px; font-weight: 700; color: #FFFFFF; line-height: 1.18; margin-bottom: 3px; }
.p2x-rule p { font-size: 10.6px; line-height: 1.37; color: #E2E8F0; }
.p2x-rule p i { color: #FDE68A; }
.p2x-imprint { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 20px; padding-top: 8px; border-top: 1.5px solid var(--navy); font-size: 8.5px; line-height: 1.42; color: #475569; }
.p2x-imprint b { color: var(--navy); }
.p2x-imprint .full { grid-column: 1 / -1; }
/* Shared section label (pp. 72 Exam Quick-Map, Digital Hub & config pages) — restored after p. 2 v2 */
.p2-sec-lbl {
  display: flex; justify-content: space-between; align-items: baseline;
  font-size: 8.9px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--navy); border-bottom: 1.5px solid var(--navy); padding-bottom: 3.5px; margin-bottom: 8px;
}
.p2-sec-lbl small { font-family: 'Lora', serif; font-style: italic; font-weight: 600; font-size: 8.3px; text-transform: none; letter-spacing: 0.02em; color: var(--muted); }

/* ---- p. 4 MASTER TIMELINE — v2 Colour Spine (Jan 2027) ---- */
.p4x-inner { gap: 10px !important; }
.p4x-legend { flex: 0 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 7px 12px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; }
.p4x-legend span { display: inline-flex; align-items: center; gap: 6px; font-size: 10.4px; font-weight: 700; color: #1E293B; }
.p4x-legend i { width: 12px; height: 12px; border-radius: 50%; border: 3px solid var(--c); background: #FFFFFF; flex: 0 0 auto; }
.p4x-legend .st { margin-left: auto; color: #92400E; }
.p4x-legend .st b { width: 17px; height: 17px; border-radius: 50%; background: #C9932F; color: #FFFFFF; font-size: 10px; display: inline-flex; align-items: center; justify-content: center; }
.p4x-grid { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; column-gap: 22px; }
.p4x-col { display: flex; flex-direction: column; min-height: 0; }
.p4x-ev { position: relative; flex: 1 1 auto; display: grid; grid-template-columns: 102px 1fr; column-gap: 8px; align-items: center; padding: 3px 6px 3px 26px; }
.p4x-ev::before { content: ''; position: absolute; left: 8px; top: 0; bottom: 0; width: 3.5px; background: var(--c); }
.p4x-col .p4x-ev:first-child::before { top: 50%; }
.p4x-col .p4x-ev:last-child::before { bottom: 50%; }
.p4x-dot { position: absolute; left: 2.5px; top: 50%; transform: translateY(-50%); width: 14.5px; height: 14.5px; border-radius: 50%; background: #FFFFFF; border: 3.5px solid var(--c); box-sizing: border-box; z-index: 2; }
.p4x-y { justify-self: start; background: var(--c); color: #FFFFFF; font-size: 10.3px; font-weight: 800; letter-spacing: 0.01em; padding: 3px 7px; border-radius: 4px; white-space: nowrap; line-height: 1.15; }
.p4x-e { font-size: 11.9px; line-height: 1.27; color: #0F172A; text-wrap: pretty; }
.p4x-ev:not(:last-child)::after { content: ''; position: absolute; left: 26px; right: 4px; bottom: 0; border-bottom: 0.7px solid #E8EDF3; }
.p4x-ev.star { background: linear-gradient(90deg, rgba(229,178,70,0.0) 0px, rgba(229,178,70,0.0) 20px, #FBF3DF 20px); border-radius: 0 7px 7px 0; }
.p4x-ev.star::after { display: none; }
.p4x-ev.star .p4x-dot { width: 19px; height: 19px; left: 0.5px; border: 2px solid #FFFFFF; background: #C9932F; box-shadow: 0 0 0 1.5px #C9932F; display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-size: 11px; line-height: 1; }
.p4x-ev.star .p4x-e { font-weight: 700; color: #0B1324; }

/* ---- PART 3 QUIZ — v2 Score-Header Quiz Pages (Jan 2027) ---- */
.qx-inner { gap: 9px !important; }
.qx-score { min-width: 92px !important; }
.vh-num-pill.qx-score b em.qx-blank { display: inline-block; width: 30px; height: 2px; background: #FDE68A; margin: 0 5px 0 0; vertical-align: baseline; }
.qx-prog { flex: 0 0 auto; display: flex; align-items: center; gap: 10px; }
.qx-segs { display: flex; gap: 3.5px; flex: 0 0 auto; }
.qx-segs i { width: 22px; height: 8px; border-radius: 3px; background: var(--s); opacity: 0.22; }
.qx-segs i.done { opacity: 0.55; }
.qx-segs i.on { opacity: 1; box-shadow: 0 0 0 1.5px #FFFFFF, 0 0 0 3px var(--s); }
.qx-prog-t { flex: 1 1 auto; font-size: 10.4px; font-weight: 700; color: #334155; }
.qx-prog-t b { color: var(--c); }
.qx-prog-r { font-size: 10.4px; font-weight: 800; color: var(--c); white-space: nowrap; }
.qx-list { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; }
.qx-item { flex: 1 1 auto; display: grid; grid-template-columns: 30px 1fr 50px; column-gap: 10px; align-items: stretch; padding: 7px 10px 8px 8px; background: var(--w); border: 1px solid var(--b); border-left: 4px solid var(--c); border-radius: 0 8px 8px 0; }
.qx-num { width: 28px; height: 28px; border-radius: 50%; background: var(--c); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-family: 'Lora', serif; font-weight: 700; font-size: 13.5px; line-height: 1; margin-top: 1px; }
.qx-page .q-stem { display: block; font-size: 12px; line-height: 1.34; color: #0F172A; margin: 0 0 6px; font-weight: 500; }
.qx-box { flex: 1 1 auto; min-height: 34px; background: #FFFFFF; border: 1px solid var(--b); border-radius: 6px; position: relative; }
.qx-body { display: flex; flex-direction: column; min-height: 0; }
.qx-num, .qx-ticks { align-self: start; }
.qx-box::after { content: ''; position: absolute; left: 10px; right: 10px; bottom: 9px; border-bottom: 0.8px dashed #CBD5E1; }
.qx-ticks { display: flex; flex-direction: column; gap: 5px; align-items: stretch; padding-top: 2px; }
.qx-ticks span { display: flex; align-items: center; justify-content: flex-end; gap: 5px; font-size: 10.5px; font-weight: 800; }
.qx-ticks span i { width: 15px; height: 15px; border: 1.4px solid #94A3B8; border-radius: 3px; background: #FFFFFF; }
.qx-ticks .ok { color: #15803D; }
.qx-ticks .no { color: #B91C1C; }

/* ---- ANSWER KEY — v2 banded columns (Jan 2027) ---- */
.akx-inner { gap: 8px !important; }
.akx-note { flex: 0 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 10.2px; color: #334155; background: #F8FAFC; border: 1px solid #E2E8F0; border-left: 4px solid #15803D; border-radius: 0 7px 7px 0; padding: 6px 10px; }
.akx-note b { color: #15803D; }
.akx-page .ak2-grid { gap: 16px; margin-top: 0; }
.akx-page .ak2-col { border-top: none; border: 1px solid var(--b); border-radius: 8px; overflow: hidden; background: #FFFFFF; }
.akx-page .ak2-hdr { display: flex; justify-content: space-between; align-items: center; gap: 8px; background: linear-gradient(125deg, var(--c) 0%, color-mix(in srgb, var(--c) 70%, #0F172A) 100%); border-bottom: none; padding: 7px 10px; margin-bottom: 0; }
.akx-page .ak2-hdr b { color: #FFFFFF; font-size: 9.1px; letter-spacing: 0.02em; }
.akx-page .ak2-hdr span { color: #FDE68A; font-size: 9.2px; font-weight: 700; white-space: nowrap; }
.akx-page .ak2-list { justify-content: stretch; }
.akx-page .ak2-row { flex: 1 1 auto; align-items: center; grid-template-columns: 24px 1fr; padding: 2px 8px 2px 6px; font-size: 10.2px; line-height: 1.24; border-bottom: 0.6px solid #EDF1F6; }
.akx-page .ak2-row:nth-child(even) { background: var(--w); }
.akx-page .ak2-row b.n { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 17px; border-radius: 4px; background: var(--c); color: #FFFFFF; font-size: 8.8px; }

/* ---- LAWS, TREATIES & DOCUMENTS — v2 card grid (Jan 2027) ---- */
.trx-inner { gap: 10px !important; }
.trx-legend { flex: 0 0 auto; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; font-size: 10.2px; font-weight: 700; color: #1E293B; }
.trx-legend span { display: inline-flex; align-items: center; gap: 6px; }
.trx-legend i { width: 11px; height: 11px; border-radius: 3px; background: var(--c); }
.trx-grid { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 8px 12px; }
.trx-card { display: flex; flex-direction: column; justify-content: center; gap: 5px; min-height: 0; padding: 8px 11px 8px 11px; background: #FFFFFF; border: 1px solid var(--b); border-left: 4.5px solid var(--c); border-radius: 0 8px 8px 0; box-shadow: 0 1px 2px rgba(15,23,42,0.06); }
.trx-top { display: flex; align-items: center; gap: 8px; }
.trx-date { flex: 0 0 auto; background: var(--c); color: #FFFFFF; font-size: 10.4px; font-weight: 800; padding: 2.5px 7px; border-radius: 4px; white-space: nowrap; }
.trx-name { font-family: 'Lora', serif; font-size: 14px; font-weight: 700; color: var(--navy); line-height: 1.15; }
.trx-row { display: grid; grid-template-columns: 60px 1fr; gap: 6px; font-size: 11.3px; line-height: 1.32; color: #1E293B; align-items: baseline; }
.trx-row b { font-size: 8.4px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: color-mix(in srgb, var(--c) 85%, #0F172A); }
.trx-row.imp { background: var(--w); border-radius: 5px; padding: 3px 5px; margin: 0 -5px; }
.trx-hook { flex: 0 0 auto; background: linear-gradient(125deg, #14233C 0%, #0D1B30 100%); border-left: 5px solid #E5B246; border-radius: 0 10px 10px 0; padding: 9px 14px; font-size: 10.4px; line-height: 1.42; color: #E2E8F0; }
.trx-hook b { color: #F6CF78; }

/* ---- p. 3 SINGLE MASTER CONTENTS & SHADED R·A·G SPECIFICATION CHECKLIST ---- */
.rag-inner { gap: 7px !important; padding: 8px 46px 28px 52px !important; }
.rag-guide { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #FAF7F0; border: 1px solid #DFD5C0; border-left: 4px solid var(--gold-bright); border-radius: 0 6px 6px 0; padding: 5.5px 11px; font-size: 9.2px; line-height: 1.26; color: #334155; flex: 0 0 auto; }
.rag-guide b { color: var(--navy); }
.rag-legend { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; font-weight: 700; color: var(--navy); font-size: 8.8px; flex: 0 0 auto; }
.rag-legend .dot { display: inline-flex; align-items: center; gap: 3px; }
.rag-card { border: 1.2px solid var(--b); border-radius: 6px; overflow: hidden; background: #FFFFFF; flex: 1 1 auto; display: flex; flex-direction: column; min-height: 0; }
.rag-hd { background: var(--c); color: #FFFFFF; padding: 5px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex: 0 0 auto; }
.rag-hd-l { display: flex; align-items: center; gap: 7px; min-width: 0; }
.rag-hd-l b { font-size: 9.8px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #FFFFFF; }
.rag-yr { background: rgba(255,255,255,0.18); border: 0.7px solid rgba(253,230,138,0.55); color: #FDE68A; font-size: 8.2px; font-weight: 800; padding: 1px 6px; border-radius: 3px; white-space: nowrap; letter-spacing: 0.025em; }
.rag-hd-r { font-size: 8.6px; font-weight: 700; color: rgba(255,255,255,0.92); white-space: nowrap; }
.rag-clusters { flex: 1 1 auto; display: flex; flex-direction: column; min-height: 0; }
.rag-cluster { display: grid; grid-template-columns: 134px 1fr; flex: 1 1 auto; border-top: 1.1px solid var(--b); min-height: 0; }
.rag-cluster:first-child { border-top: none; }
.rag-sub-gutter { background: var(--w); border-left: 3.5px solid var(--c); border-right: 1px solid var(--b); display: flex; flex-direction: column; justify-content: center; gap: 2.5px; padding: 4px 8px; }
.rag-cluster.alt .rag-sub-gutter { background: var(--w2, var(--w)); }
.rag-code-pill { align-self: flex-start; font-size: 7.8px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: #FFFFFF; background: var(--c); border-radius: 3px; padding: 1.6px 5.5px; line-height: 1.1; }
.rag-sub-lbl { font-size: 8.9px; font-weight: 800; line-height: 1.18; color: var(--c); }
.rag-rows { background: #FFFFFF; display: flex; flex-direction: column; justify-content: space-evenly; min-width: 0; }
.rag-cluster.alt .rag-rows { background: var(--w); }
.rag-item { display: grid; grid-template-columns: 1fr auto auto; gap: 7px; align-items: center; padding: 3.4px 9px; border-bottom: 0.65px solid rgba(15,23,42,0.09); font-size: 10.2px; line-height: 1.22; color: #0F172A; flex: 1 1 auto; }
.rag-item:last-child { border-bottom: none; }
.rag-pgs { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; }
.rag-pgs strong { font-size: 9.2px; color: var(--navy); font-weight: 800; }
.rag-rpill { font-size: 8.0px; font-weight: 800; color: var(--c); background: #FFFFFF; border: 0.85px solid var(--b); border-radius: 99px; padding: 1.3px 5.5px; line-height: 1.1; }
.rag-circles { display: inline-flex; gap: 2.8px; align-items: center; }
.rag-c { width: 15px; height: 15px; border-radius: 50%; font-size: 8.2px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; line-height: 1; }
.rag-c.r { border: 1.2px solid #DC2626; color: #DC2626; background: #FEF2F2; }
.rag-c.a { border: 1.2px solid #D97706; color: #B45309; background: #FFFBEB; }
.rag-c.g { border: 1.2px solid #059669; color: #047857; background: #ECFDF5; }
.book-map-bar { flex: 0 0 auto; background: #14233C; border-left: 4px solid #E5B246; border-radius: 0 6px 6px 0; padding: 6.5px 11px; font-size: 8.9px; line-height: 1.3; color: #E2E8F0; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.book-map-bar b { color: #FDE68A; }
/* 4-KT p. 3 density modifier (Weimar) */
.kt4-rag .rag-inner { gap: 6px !important; padding: 8px 46px 28px 52px !important; }
.kt4-rag .rag-guide { padding: 5px 10.5px; font-size: 9.0px; }
.kt4-rag .rag-legend { font-size: 8.6px; }
.kt4-rag .rag-hd { padding: 4.5px 10px; }
.kt4-rag .rag-hd-l b { font-size: 9.5px; }
.kt4-rag .rag-yr { font-size: 8.0px; }
.kt4-rag .rag-hd-r { font-size: 8.4px; }
.kt4-rag .rag-cluster { grid-template-columns: 128px 1fr; }
.kt4-rag .rag-sub-gutter { padding: 3.5px 7.5px; gap: 2px; }
.kt4-rag .rag-code-pill { font-size: 7.6px; padding: 1.5px 5px; }
.kt4-rag .rag-sub-lbl { font-size: 8.6px; line-height: 1.16; }
.kt4-rag .rag-item { padding: 2.9px 8.5px; font-size: 10.0px; line-height: 1.20; gap: 6.5px; }
.kt4-rag .rag-pgs strong { font-size: 9.0px; }
.kt4-rag .rag-rpill { font-size: 7.8px; padding: 1.2px 5px; }
.kt4-rag .rag-c { width: 14.5px; height: 14.5px; font-size: 8.0px; }
.kt4-rag .book-map-bar { padding: 6px 10.5px; font-size: 8.6px; }
/* Medicine 5-era p. 3 density modifier */
.med-rag .rag-inner { gap: 5px !important; padding: 7px 46px 28px 52px !important; }
.med-rag .rag-guide { padding: 4.2px 9.5px; font-size: 8.5px; }
.med-rag .rag-legend { font-size: 8.2px; }
.med-rag .rag-hd { padding: 3.6px 9.5px; }
.med-rag .rag-hd-l b { font-size: 8.9px; }
.med-rag .rag-yr { font-size: 7.6px; }
.med-rag .rag-hd-r { font-size: 8.0px; }
.med-rag .rag-cluster { grid-template-columns: 118px 1fr; }
.med-rag .rag-sub-gutter { padding: 2.5px 6.5px; gap: 1.6px; }
.med-rag .rag-code-pill { font-size: 7.2px; padding: 1.2px 4.5px; }
.med-rag .rag-sub-lbl { font-size: 8.1px; line-height: 1.14; }
.med-rag .rag-item { padding: 2.2px 8px; font-size: 9.4px; line-height: 1.16; gap: 6px; }
.med-rag .rag-pgs strong { font-size: 8.6px; }
.med-rag .rag-rpill { font-size: 7.4px; padding: 0.9px 4.2px; }
.med-rag .rag-c { width: 13.5px; height: 13.5px; font-size: 7.4px; }
.med-rag .book-map-bar { padding: 5.5px 10px; font-size: 8.2px; }

/* ---- p. 5 BIG-PICTURE VISUAL MAPS & SCOREBOARD ---- */
.circa-c { font-family: 'Lora', serif; font-style: italic; font-weight: 700; text-transform: none; font-size: 0.88em; letter-spacing: 0; margin-right: 1px; }
.bp-inner { gap: 8px !important; padding: 9px 46px 32px 52px !important; }
.viz-stage {
  flex: 1 1 auto; min-height: 0;
  background-color: #FAF7F0;
  background-image: radial-gradient(#CBD5E1 0.85px, transparent 0.85px);
  background-size: 14px 14px;
  border: 1.2px solid #DFD5C0;
  border-radius: 7px;
  overflow: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 5px;
}
.bp-list { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
.bp-list.dense-5 { gap: 6.5px; }
.bp-card { flex: 1 1 auto; min-height: 0; border: 1.2px solid var(--b); border-radius: 6px; overflow: hidden; background: #FFFFFF; display: flex; flex-direction: column; }
.bp-hd { background: var(--c); color: #FFFFFF; padding: 6px 12px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex: 0 0 auto; }
.bp-hd-l { display: flex; align-items: center; gap: 8px; min-width: 0; }
.bp-hd-l b { font-size: 8.85px; font-weight: 800; letter-spacing: 0.055em; text-transform: uppercase; color: #FFFFFF; }
.bp-hd-r { font-size: 7.6px; font-weight: 700; color: #FDE68A; white-space: nowrap; }
.bp-grid { flex: 1 1 auto; display: grid; grid-template-columns: 1.08fr 1fr; min-height: 0; }
.bp-col-l { background: var(--w); border-right: 1px solid var(--b); padding: 11px 13px; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
.bp-col-r { background: #FFFFFF; padding: 11px 13px; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
.bp-lbl { font-size: 7.7px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--c); }
.bp-txt { font-size: 9.85px; line-height: 1.46; color: #1E293B; }
.bp-takeaway { flex: 0 0 auto; background: #FAF7F0; border-top: 1px solid var(--b); padding: 6.5px 13px; font-size: 8.65px; line-height: 1.34; color: #334155; }
.bp-takeaway b { color: var(--c); text-transform: uppercase; font-size: 7.4px; letter-spacing: 0.07em; margin-right: 4px; }
.bp-list.dense-5 .bp-hd { padding: 4.5px 10px; }
.bp-list.dense-5 .bp-hd-l b { font-size: 8.15px; }
.bp-list.dense-5 .bp-hd-r { font-size: 7.2px; }
.bp-list.dense-5 .bp-col-l, .bp-list.dense-5 .bp-col-r { padding: 7px 11px; gap: 2.5px; }
.bp-list.dense-5 .bp-lbl { font-size: 7.05px; }
.bp-list.dense-5 .bp-txt { font-size: 8.65px; line-height: 1.36; }
.exam-bar { flex: 0 0 auto; background: #14233C; border-left: 4px solid #E5B246; border-radius: 0 6px 6px 0; padding: 7px 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 9.2px; color: #E2E8F0; }
.exam-bar b.gold { color: #FDE68A; }
.exam-bar span.right { font-weight: 800; color: #FDE68A; white-space: nowrap; font-size: 8.9px; }
.toc2-sb {
  margin-top: 0 !important; flex: 0 0 auto; background: var(--ivory); border: 1px solid #DFD5C0;
  border-left: 4px solid var(--gold-bright); border-radius: 0 6px 6px 0;
  padding: 7.5px 11px;
}
.toc2-sb-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5.5px; }
.toc2-sb-hd b { font-size: 9.5px; font-weight: 800; letter-spacing: 0.085em; text-transform: uppercase; color: var(--navy); }
.toc2-sb-hd span { font-size: 8.8px; font-weight: 700; color: var(--muted); }
.toc2-sb-hd em { font-style: normal; font-weight: 800; color: var(--navy); background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 4px; padding: 1.8px 7px; margin-left: 7px; }
.score-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.score-cell { border: 1px solid #CBD5E1; border-top: 2.5px solid var(--c, var(--navy)); border-radius: 0 0 5px 5px; padding: 6px 5px; text-align: center; background: #FFFFFF; }
.score-cell span { display: block; font-size: 8.2px; font-weight: 800; letter-spacing: 0.025em; text-transform: uppercase; color: var(--muted); margin-bottom: 1.5px; }
.score-cell b { font-family: 'Lora', serif; font-size: 12.0px; color: var(--navy); }

/* Compact Provenance modifier (used only for high-topic-count units like 118p Medicine) */
.prov2-tbl.compact { font-size: 6.45px; }
.prov2-tbl.compact th { padding: 3.5px 3.5px; font-size: 6.3px; }
.prov2-tbl.compact td { padding: 3.2px 3.5px; line-height: 1.2; }
.prov2-tbl.compact td.pp { width: 25px; }
/* ---- p. 4 MASTER TIMELINE & p. 5 ROADMAP (v5 unboxed editorial) ---- */
.tl-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 20px; row-gap: 0; flex: 1 1 auto; margin-top: 6px; padding-bottom: 6px; }
.tl-col { display: flex; flex-direction: column; justify-content: space-between; border-top: 1.5px solid var(--navy); }
.tl-ev { display: grid; grid-template-columns: 94px 1fr; gap: 8px; align-items: center; padding: 7.5px 0 7.5px 10px; border-left: 2.5px solid var(--c); border-bottom: 0.65px solid #e2e8f0; }
.tl-ev .y { font-size: 11.0px; font-weight: 800; color: var(--c); white-space: nowrap; }
.tl-ev .e { font-size: 11.6px; line-height: 1.32; color: #1e293b; }
.tl-grid.dense .tl-ev { grid-template-columns: 90px 1fr; gap: 7px; padding: 5px 0 5px 9px; }
.tl-grid.dense .tl-ev .y { font-size: 10.4px; }
.tl-grid.dense .tl-ev .e { font-size: 10.9px; line-height: 1.26; }
.tl-legend { display: flex; gap: 15px; font-size: 10.2px; font-weight: 700; margin-bottom: 8px; color: #334155; }
.tl-dot { display: inline-block; width: 10px; height: 10px; border-radius: 1.5px; margin-right: 4px; vertical-align: middle; }

.rm-wrap { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; margin-top: 6px; }
.rm-list { display: flex; flex-direction: column; gap: 0; border-top: 2px solid var(--navy); }
.rm-card { display: grid; grid-template-columns: 88px 1fr; border-bottom: 1px solid #cbd5e1; background: #fff; padding: 18px 0; column-gap: 14px; align-items: start; }
.rm-id { font-family: 'Lora', serif; font-size: 24px; font-weight: 700; line-height: 1; color: var(--c); padding-top: 2px; }
.rm-id small { display: block; font-family: 'Inter', sans-serif; font-size: 8px; font-weight: 800; letter-spacing: 0.09em; color: #64748b; margin-top: 4px; }
.rm-body h3 { font-family: 'Lora', serif; font-size: 15.2px; font-weight: 700; color: var(--navy); margin-bottom: 7px; }
.rm-two { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; font-size: 10.3px; line-height: 1.48; color: #1e293b; }
.rm-two .lbl { display: block; font-size: 7.7px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--c); margin-bottom: 3px; }
.spec-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; flex: 1 1 auto; min-height: 0; }
.spec-col { border-top: 2px solid var(--c); background: #fff; border-bottom: 1px solid #cbd5e1; padding: 10px 0 6px; display: flex; flex-direction: column; justify-content: flex-start; gap: 0; }
.spec-col-h { font-size: 8.6px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--c); border-bottom: 1px solid var(--b); padding-bottom: 5px; }
.spec-sub { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; font-size: 9.8px; line-height: 1.46; color: #1e293b; padding: 10px 0; border-bottom: 0.6px dotted #cbd5e1; }
.spec-sub:last-child { border-bottom: none; padding-bottom: 4px; }
.spec-sub b { display: block; font-family: 'Lora', serif; color: var(--navy); font-size: 10.5px; font-weight: 700; margin-bottom: 3px; }
.spec-sub span.pg { display: inline-block; margin-top: 5px; font-size: 8.2px; font-weight: 800; color: var(--c); letter-spacing: 0.03em; }
.p2-bar { background: var(--ivory); color: var(--navy); padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; font-size: 9px; border-top: 2px solid var(--gold-bright); border-bottom: 1px solid #cbd5e1; }
.p2-bar b { color: var(--gold); }

/* ---- pp. 6–28 PART 1: VISUAL REVISION PAGES (v5 EDITORIAL · UNBOXED · NATURAL HEIGHT · ZERO STRETCHED BOXES) ---- */
.ctx-banner {
  flex: 0 0 auto; margin-top: 8px;
  display: grid; grid-template-columns: 1fr 52px; gap: 14px; align-items: center;
  background: #f8fafc; border-top: 1px solid #94a3b8; border-bottom: 1px solid #94a3b8;
  padding: 7px 10px;
}
.ctx-banner > div > b { font-size: 8.6px; letter-spacing: 0.08em; text-transform: uppercase; color: #0f172a; display: block; margin-bottom: 2px; }
.ctx-banner span { font-size: 9px; line-height: 1.4; color: #334155; }
.ctx-qr { text-align: center; }
.ctx-qr svg { width: 42px; height: 42px; display: block; margin: 0 auto 1px; }
.ctx-qr small { font-size: 6.2px; font-weight: 800; color: #475569; display: block; letter-spacing: 0.06em; }

/* Masthead: large accent numeral + mixed-case serif title + enquiry standfirst (no badge blocks, no pills) */
.vh { flex: 0 0 auto; display: grid; grid-template-columns: auto 1fr auto; column-gap: 15px; align-items: end; padding-bottom: 8px; border-bottom: 2px solid var(--c); }
.vh-num { font-family: 'Lora', serif; font-weight: 700; font-size: 44px; line-height: 0.84; color: var(--c); letter-spacing: -0.02em; padding-bottom: 3px; }
.vh-num.ctx { font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 800; letter-spacing: 0.16em; line-height: 1.2; text-transform: uppercase; padding-bottom: 5px; }
.vh-kt { font-size: 8.1px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--c); margin-bottom: 3px; }
.vh h1 { font-family: 'Lora', serif; font-size: 23px; font-weight: 700; line-height: 1.12; color: var(--navy); }
.vh-q { font-family: 'Lora', serif; font-style: italic; font-size: 11.6px; line-height: 1.3; color: #475569; margin-top: 3px; }
.vh-dt { font-size: 9.4px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--c); white-space: nowrap; padding-bottom: 4px; }

/* Flow ribbon: 4 connected stages on white, separated only by arrows and one hairline */
.vf { flex: 0 0 auto; display: grid; align-items: start; margin-top: 8px; padding-bottom: 8px; border-bottom: 1px solid #cbd5e1; }
.vf-st .k { font-size: 7.3px; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase; color: var(--c); margin-bottom: 2px; }
.vf-st .t { font-size: 9px; line-height: 1.34; color: #1e293b; }
.vf-st .t strong { color: #0b1324; font-weight: 700; }
.vf-ar { color: var(--c); font-size: 12px; font-weight: 700; text-align: center; padding-top: 10px; opacity: 0.75; }

/* Two-column body: left = narrative bullets (auto-fit); right = hero, stats, sidebar blocks (auto-placed) */
.vr-main { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1.46fr 1fr; column-gap: 22px; margin-top: 10px; margin-bottom: 10px; overflow: hidden; }
.vr-col-l { --fs: 12.4px; display: flex; flex-direction: column; justify-content: flex-start; min-height: 0; overflow: hidden; gap: 9px; }
.vr-sec h2 { display: flex; align-items: baseline; gap: 7px; font-size: calc(var(--fs) * 0.98); line-height: 1.25; font-weight: 800; color: var(--navy); padding-bottom: 3px; border-bottom: 1px solid var(--b); }
.vr-sec h2 .n { font-family: 'Lora', serif; font-weight: 700; color: var(--c); font-size: 1.18em; line-height: 1; }
.vr-sec h2 .d { font-size: 0.7em; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--c); white-space: nowrap; }
.vr-sec ul { list-style: none; margin-top: 5px; }
.vr-sec li { font-size: var(--fs); line-height: 1.42; padding-left: 12px; position: relative; margin-bottom: 4px; color: #1e293b; }
.vr-sec li::before { content: ''; position: absolute; left: 1px; top: calc(var(--fs) * 0.6); width: 4.5px; height: 4.5px; border-radius: 50%; background: var(--c); }
.vr-sec li b, .vr-sec li strong { color: #0b1324; font-weight: 700; }

.vr-col-r { display: flex; flex-direction: column; justify-content: flex-start; gap: 11px; min-height: 0; overflow: hidden; }
.vr-fig { flex: 0 0 auto; display: flex; flex-direction: column; }
.vr-fig .im-box { line-height: 0; display: flex; justify-content: center; }
.vr-fig img.hero-wide { width: 100%; height: auto; display: block; }
.vr-fig img.hero-tall { width: auto; max-width: 100%; height: auto; max-height: 330px; display: block; margin: 0 auto; }
.vr-fig figcaption { font-size: 8.5px; line-height: 1.36; color: #475569; padding: 5px 0; border-bottom: 1px solid #e2e8f0; }
.vr-fig figcaption.has-qr, .atlas-photo figcaption.has-qr { display: grid; grid-template-columns: 1fr 60px; gap: 7px; align-items: center; }
.src-qr { text-align: center; flex: 0 0 auto; }
.src-qr svg { width: 56px; height: 56px; display: block; margin: 0 auto 1px; background: #fff; }
.src-qr span { display: block; font-size: 7.0px; font-weight: 800; letter-spacing: 0.03em; color: var(--c, var(--navy)); line-height: 1.05; text-transform: uppercase; white-space: nowrap; margin-top: 2px; }
.src-qr.compact svg { width: 52px; height: 52px; }
.vr-fig figcaption strong { color: var(--c); font-weight: 700; }

.vr-stats { flex: 0 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); }
.vr-stat { text-align: center; padding: 1px 4px; }
.vr-stat + .vr-stat { border-left: 1px solid #cbd5e1; }
.vr-stat .v { font-family: 'Lora', serif; font-size: 18px; font-weight: 700; line-height: 1.1; color: var(--c); white-space: nowrap; }
.vr-stat .l { font-size: 7.8px; line-height: 1.28; color: #475569; margin-top: 2px; }

/* Movable sidebar blocks (natural height — never stretched) */
.vb { flex: 0 0 auto; }
.vb-lbl { font-size: 7.8px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--c); padding-bottom: 3px; border-bottom: 1px solid var(--b); margin-bottom: 5px; }
.vb-sig .vb-lbl { color: #92400e; border-bottom-color: #e7c98f; }
.vb-sig ul { list-style: none; }
.vb-sig li { font-size: 9.8px; line-height: 1.42; padding-left: 11px; position: relative; margin-bottom: 3px; color: #1e293b; }
.vb-sig li::before { content: '▸'; position: absolute; left: 0; top: 0.05em; color: #b45309; font-size: 0.85em; }
.vb-sig li b, .vb-sig li strong { color: #0b1324; font-weight: 700; }
.vb-dl div { font-size: 9.5px; line-height: 1.38; margin-bottom: 3px; color: #1e293b; }
.vb-dl b { color: var(--navy); font-weight: 700; }
.vb-terms .vb-dl b { color: var(--c); }
.vr-col-l .vb-sig li { font-size: calc(var(--fs) * 0.86); }
.vr-col-l .vb-dl div { font-size: calc(var(--fs) * 0.8); }
.vr-maplink { flex: 0 0 auto; display: grid; grid-template-columns: 1fr auto; column-gap: 8px; row-gap: 1px; align-items: baseline; border-top: 1.5px solid var(--navy); padding-top: 5px; font-size: 8.6px; font-weight: 700; color: var(--navy); }
.vr-maplink .ml-k { font-size: 0.86em; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #64748b; }
.vr-maplink .ml-t { grid-column: 1 / -1; font-family: 'Lora', serif; font-size: 1.12em; font-weight: 700; }
.vr-maplink .ml-p { color: var(--c); font-weight: 800; white-space: nowrap; }

/* Right-column density scale (--rs): the balancer grows sidebar type/photo until the column is genuinely full */
.vr-col-r { --rs: 1; gap: calc(11px * var(--rs)); }
.vr-col-r .vr-fig img.hero-tall { max-height: calc(330px * var(--rs)); }
.vr-col-r .vr-fig figcaption { font-size: calc(8.5px * var(--rs)); }
.vr-col-r .vr-stat .v { font-size: calc(18px * min(var(--rs), 1.1)); }
.vr-col-r .vr-stat .l { font-size: calc(7.8px * var(--rs)); }
.vr-col-r .vb-lbl { font-size: calc(7.8px * var(--rs)); }
.vr-col-r .vb-sig li { font-size: calc(9.8px * var(--rs)); }
.vr-col-r .vb-dl div { font-size: calc(9.5px * var(--rs)); }
.vr-col-r .vj-head b, .vr-col-r .vj-col h4 { font-size: calc(8.3px * var(--rs)); }
.vr-col-r .vj-col li { font-size: calc(9.7px * var(--rs)); }
.vr-col-r .vj-v .vv-k { font-size: calc(7.5px * var(--rs)); }
.vr-col-r .vj-v .vv-h { font-size: calc(13px * var(--rs)); }
.vr-col-r .vj-v .vv-s { font-size: calc(9.2px * var(--rs)); }
.vr-col-r .vj-v .vv-c { font-size: calc(9px * var(--rs)); }
.vr-col-r .vr-maplink { font-size: calc(8.6px * var(--rs)); }

/* Full-width Competing Perspectives + Verdict band (natural height, identical neutral styling for both sides) */
.vj { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 1fr 1.06fr; grid-template-rows: auto 1fr; margin-bottom: 9px; }
.vj-head { grid-column: 1 / 3; grid-row: 1; display: flex; justify-content: space-between; align-items: baseline; gap: 10px; border-top: 2px solid var(--navy); padding: 6px 14px 6px 0; }
.vj-head b { font-size: 8.8px; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase; color: var(--navy); white-space: nowrap; }
.vj-head span { font-family: 'Lora', serif; font-style: italic; font-size: 9.2px; color: #64748b; }
.vj-col { grid-row: 2; padding: 0 14px 2px; }
.vj-col.a { grid-column: 1; padding-left: 0; }
.vj-col.b { grid-column: 2; border-left: 1px solid #cbd5e1; }
.vj-col h4 { font-size: 8.2px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--navy); margin-bottom: 5px; }
.vj-col ul { list-style: none; }
.vj-col li { font-size: 9.7px; line-height: 1.45; padding-left: 10px; position: relative; margin-bottom: 4px; color: #1e293b; }
.vj-col li::before { content: '–'; position: absolute; left: 0; color: #64748b; }
.vj-col li:last-child { margin-bottom: 0; }
.vj-col li b, .vj-col li strong { color: #0b1324; font-weight: 700; }
.vj-v { grid-column: 3; grid-row: 1 / 3; margin-left: 4px; background: var(--ivory); border-top: 3px solid var(--gold-bright); padding: 9px 12px 10px; display: flex; flex-direction: column; gap: 4px; }
.vj-v .vv-k { font-size: 7.5px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); }
.vj-v .vv-h { font-family: 'Lora', serif; font-size: 13px; font-weight: 700; line-height: 1.22; color: var(--navy); }
.vj-v .vv-s { font-size: 9.2px; line-height: 1.38; color: #334155; }
.vj-v .vv-c { border-top: 0.8px dashed #cbd5e1; padding-top: 5px; margin-top: 1px; font-size: 9px; line-height: 1.4; color: #1e293b; }
.vj-v .vv-c b { color: var(--c); text-transform: uppercase; font-size: 7.6px; letter-spacing: 0.06em; }
/* Sidebar form: when the balancer moves the band into the right column (wide-photo pages), stack it at natural height */
.vr-col-r .vj { flex: 0 0 auto; grid-template-columns: 1fr; grid-template-rows: none; margin-bottom: 0; }
.vr-col-r .vj-head { grid-column: 1; grid-row: auto; padding: 5px 0 6px; }
.vr-col-r .vj-head span { display: none; }
.vr-col-r .vj-col, .vr-col-r .vj-col.a, .vr-col-r .vj-col.b { grid-column: 1; grid-row: auto; padding: 0; border-left: none; }
.vr-col-r .vj-col.b { border-top: 1px solid #cbd5e1; margin-top: 7px; padding-top: 7px; }
.vr-col-r .vj-v { grid-column: 1; grid-row: auto; margin: 9px 0 0; }

/* ---- INTERLEAVED FULL-SIZE COLOUR ATLAS MAPS (v5: slim header, unbordered SVG, zero duplicate title) ---- */
.atlas-fig {
  flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center;
  background: #fff; padding: 0; overflow: hidden; margin-top: 2px;
}
.atlas-fig img { max-width: 100%; max-height: 100%; width: auto; height: auto; display: block; object-fit: contain; }
.atlas-take {
  flex: 0 0 auto; margin-top: 10px; background: var(--ivory); border-top: 2px solid var(--c);
  border-bottom: 1px solid #d6cebe; padding: 9px 12px;
  font-size: 10.2px; line-height: 1.42; color: #1e293b;
}
.atlas-take b { color: var(--c); text-transform: uppercase; font-size: 8.8px; letter-spacing: 0.07em; margin-right: 5px; }

/* Landscape Map Companion Layout (DK/Oxford Atlas double-story feature plate — zero dead space) */
.atlas-land-fig { flex: 0 0 auto; width: 100%; line-height: 0; border-top: 2px solid var(--c); background: #fff; margin-top: 2px; }
.atlas-land-fig img { width: 100%; height: auto; display: block; }
.atlas-key {
  flex: 0 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 12px;
  background: #f8fafc; border: 1px solid #cbd5e1; border-top: none; padding: 7px 10px 8px;
}
.atlas-key-item { display: flex; align-items: flex-start; gap: 7px; min-width: 0; }
.atlas-key-sw { flex: 0 0 auto; width: 22px; height: 18px; margin-top: 1px; display: flex; align-items: center; }
.atlas-key-sw svg { width: 22px; height: 18px; display: block; }
.atlas-key-tx { min-width: 0; line-height: 1.24; }
.atlas-key-tx b { display: block; font-size: 10.5px; font-weight: 800; color: #0f172a; }
.atlas-key-tx span { display: block; font-size: 9.8px; color: #475569; margin-top: 1px; }
.atlas-key-badge {
  display: flex; flex-direction: column; justify-content: center;
  border-left: 2px solid var(--c); padding-left: 8px;
  font-size: 9.5px; line-height: 1.28; color: #475569;
}
.atlas-key-badge b { font-size: 9.6px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--c); display: block; margin-bottom: 1px; }
.atlas-comp { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1.05fr 1fr; gap: 18px; margin-top: 10px; align-items: center; }
.atlas-photo { display: flex; flex-direction: column; align-items: center; }
.atlas-photo img { width: auto; max-width: 100%; height: auto; max-height: 236px; display: block; margin: 0 auto; background: #fff; border: 0.75px solid #cbd5e1; }
.atlas-photo figcaption { width: 100%; font-size: 9.8px; line-height: 1.34; color: #475569; padding-top: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 7px; }
.atlas-photo figcaption b { color: var(--c); }
.atlas-notes { display: flex; flex-direction: column; gap: 10px; }
.atlas-steps { display: flex; flex-direction: column; gap: 7px; border-top: 1.5px solid var(--c); padding-top: 7px; }
.atlas-step { display: grid; grid-template-columns: 68px 1fr; gap: 8px; font-size: 10.2px; line-height: 1.36; color: #1e293b; border-bottom: 0.6px solid #e2e8f0; padding-bottom: 6px; }
.atlas-step:last-child { border-bottom: none; padding-bottom: 0; }
.atlas-step b { font-size: 8.6px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--c); padding-top: 1px; }
.atlas-pins { border-top: 1.5px solid var(--navy); padding-top: 6px; }
.atlas-pins h4 { font-size: 8.6px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--navy); margin-bottom: 4px; }
.atlas-pins ul { list-style: none; }
.atlas-pins li { font-size: 10.0px; line-height: 1.36; padding-left: 11px; position: relative; margin-bottom: 4px; color: #1e293b; }
.atlas-pins li::before { content: '▸'; position: absolute; left: 0; color: var(--c); }
.atlas-quick { margin-top: 8px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; padding: 8px 12px; font-size: 9.6px; line-height: 1.34; color: #334155; }
.atlas-quick b { color: var(--navy); }
.atlas-strip { flex: 0 0 auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 8px; }
.atlas-strip-item { background: #fff; border: 0.9px solid #cbd5e1; border-top: 2.5px solid var(--c); padding: 6px 8px; display: flex; flex-direction: column; gap: 2px; }
.atlas-strip-item b { font-size: 10.2px; font-weight: 800; color: var(--c); line-height: 1.2; }
.atlas-strip-item span { font-size: 10.0px; line-height: 1.28; color: #1e293b; }
.atlas-has-strip .atlas-photo img { max-height: 192px; }
.atlas-tbl-wrap { border-top: 1.8px solid var(--c); }
.atlas-tbl-title { font-size: 9.8px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: var(--navy); padding: 5px 0 4px; }
.atlas-tbl { width: 100%; border-collapse: collapse; font-size: 10.0px; }
.atlas-tbl th { background: var(--navy); color: #fff; text-align: left; padding: 5px 6px; font-size: 8.2px; letter-spacing: 0.04em; text-transform: uppercase; }
.atlas-tbl td { padding: 6px 6px; border-bottom: 0.7px solid #cbd5e1; line-height: 1.3; color: #1e293b; vertical-align: top; }
.atlas-tbl tr:nth-child(even) td { background: #fafbfd; }
.atlas-tbl td:first-child { font-weight: 700; color: var(--c); white-space: nowrap; }
${CFG.extraCss || ''}

/* ---- p. 29 TREATIES ---- */
.ref-tbl { width: 100%; border-collapse: collapse; margin-top: 6px; flex: 1 1 auto; }
.ref-tbl th { background: var(--navy); color: #fff; font-size: 8px; letter-spacing: 0.07em; text-transform: uppercase; padding: 8px 7px; text-align: left; }
.ref-tbl td { font-size: 9.4px; line-height: 1.4; padding: 12.5px 7px; border-bottom: 0.75px solid #e2e8f0; vertical-align: middle; color: #1e293b; }
.ref-tbl tr:nth-child(even) td { background: #fafbfd; }
.ref-tbl td.ag { font-weight: 800; border-left: 2.5px solid var(--c, var(--navy)); white-space: nowrap; color: var(--navy); }
.impartial-bar { margin-top: 10px; background: var(--ivory); border-top: 2px solid var(--kt1); border-bottom: 1px solid #cbd5e1; padding: 10px 12px; font-size: 8.9px; line-height: 1.44; color: #1e293b; }

/* ---- pp. 30–31 WHO'S WHO PORTRAITS (v5 unboxed white editorial gallery) ---- */
.ww-head { display: grid; grid-template-columns: 1fr 70px; gap: 12px; align-items: center; }
.ww-head.no-qr { grid-template-columns: 1fr; }
.ww-qr { text-align: center; }
.ww-qr svg { width: 56px; height: 56px; display: block; margin: 0 auto 2px; }
.ww-qr span { display: block; font-size: 7.1px; font-weight: 800; letter-spacing: 0.04em; color: var(--navy); text-transform: uppercase; line-height: 1.05; white-space: nowrap; }
.ww-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); gap: 14px 18px; flex: 1 1 auto; margin-top: 9px; }
.ww-card { display: grid; grid-template-columns: 114px 1fr; gap: 12px; border-top: 2px solid var(--c); background: #fff; border-bottom: 1px solid #cbd5e1; padding: 10px 0; align-items: center; }
.ww-card img { width: 114px; height: 142px; object-fit: cover; border: 0.75px solid #cbd5e1; display: block; background: #fff; }
.ww-tx .nm { font-family: 'Lora', serif; font-size: 13.8px; font-weight: 700; color: var(--navy); line-height: 1.15; }
.ww-tx .dt { font-size: 8.4px; font-weight: 800; color: var(--c); margin: 3px 0 6px; text-transform: uppercase; letter-spacing: 0.06em; line-height: 1.25; }
.ww-tx ul { list-style: none; }
.ww-tx li { font-size: 9.8px; line-height: 1.36; padding-left: 10px; position: relative; margin-bottom: 4px; color: #1e293b; }
.ww-tx li::before { content: '▸'; position: absolute; left: 0; color: var(--c); font-size: 8.5px; }

/* ---- pp. 32–61 PART 2: 15 FACING SPREADS (LEFT: 1-MIN RECALL KEY ↔ RIGHT: 1-MIN BLURT SHEET) ---- */
.bl-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--c); padding-bottom: 4px; margin-bottom: 7px; }
.bl-hdr .bl-l { font-size: 9.3px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: var(--c); display: flex; align-items: center; gap: 6px; }
.bl-checks { display: flex; gap: 10px; font-size: 9.0px; font-weight: 700; color: var(--muted); }
.bl-checks span { display: inline-flex; align-items: center; gap: 3px; }
.bl-eq { display: grid; grid-template-columns: 1fr 64px; gap: 10px; align-items: center; margin-bottom: 7px; padding-bottom: 5px; border-bottom: 1px solid var(--rule); }
.bl-eq-k { font-size: 8.7px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
.bl-eq h1 { font-family: 'Lora', serif; font-weight: 700; font-size: 20px; line-height: 1.16; color: var(--navy); margin: 2px 0 3px; }
.bl-eq .rt { font-size: 9.3px; color: #334155; }
.bl-qr { text-align: center; }
.bl-qr svg { width: 60px; height: 60px; display: block; margin: 0 auto 2px; }
.bl-qr span { font-size: 7.5px; font-weight: 800; letter-spacing: 0.05em; color: var(--c); display: block; }

/* LEFT-HAND 1-MIN RECALL KEY (v5 editorial: numbered rows on white, hairline rules, zero stretched boxes) */
.rk-page { --rk: 1; }
.rk-page .bl-eq { border-bottom: none; padding-bottom: 0; margin-bottom: 12px; }
.rk-cover { font-size: 8.4px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #b45309; white-space: nowrap; }
.rk-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: calc(14px * var(--rk)); }
.rk-rows { flex: 1 1 auto; display: flex; flex-direction: column; border-top: 2px solid var(--c); border-bottom: 1px solid #cbd5e1; }
.rk-row { flex: 1 1 auto; display: grid; grid-template-columns: calc(36px * var(--rk)) 1fr; column-gap: 12px; align-content: center; align-items: start; padding: calc(11px * var(--rk)) 0; }
.rk-rows.measuring .rk-row { flex: 0 0 auto; }
.rk-row + .rk-row { border-top: 1px solid #cbd5e1; }
.rk-n { font-family: 'Lora', serif; font-weight: 700; font-size: calc(32px * var(--rk)); line-height: 0.92; color: var(--c); }
.rk-h { display: flex; align-items: baseline; gap: 9px; margin-bottom: calc(6px * var(--rk)); }
.rk-tag { font-size: calc(8.3px * var(--rk)); font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--c); white-space: nowrap; }
.rk-h h2 { font-family: 'Lora', serif; font-size: calc(14.6px * var(--rk)); font-weight: 700; color: var(--navy); line-height: 1.2; }
.rk-g { display: grid; grid-template-columns: 1.12fr 1fr; column-gap: 18px; }
.rk-lbl { font-size: 7.6px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #64748b; margin-bottom: 3px; }
.rk-lbl2 { margin-top: calc(8px * var(--rk)); }
.rk-chips { list-style: none; counter-reset: rk; }
.rk-chips li { counter-increment: rk; font-size: calc(10.8px * var(--rk)); font-weight: 700; line-height: 1.42; color: var(--navy); padding-left: 16px; position: relative; }
.rk-chips li::before { content: counter(rk) '.'; position: absolute; left: 0; top: 0.08em; font-size: 0.84em; font-weight: 800; color: var(--c); }
.rk-spoken { font-family: 'Lora', serif; font-style: italic; font-size: calc(9.9px * var(--rk)); line-height: 1.5; color: #334155; margin-top: calc(6px * var(--rk)); }
.rk-link { border-left: 1px solid #e2e8f0; padding-left: 15px; }
.rk-jl { font-size: calc(10.5px * var(--rk)); font-weight: 600; line-height: 1.42; color: #0f172a; }
.rk-boost { list-style: none; margin-top: 2px; }
.rk-boost li { font-size: calc(9.4px * var(--rk)); line-height: 1.44; color: #334155; padding-left: 11px; position: relative; margin-bottom: 1px; }
.rk-boost li::before { content: '▸'; position: absolute; left: 0; top: 0.1em; color: var(--c); font-size: 0.85em; }
.rk-bottom { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 1fr; column-gap: 22px; }
.rk-panel { border-top: 2px solid var(--navy); padding-top: 7px; font-size: calc(9.4px * var(--rk)); line-height: 1.48; color: #1e293b; }
.rk-panel.gold { border-top-color: var(--gold-bright); }
.rk-panel h3 { font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.11em; color: var(--navy); margin-bottom: 5px; }
.rk-panel.gold h3 { color: #92400e; }
.rk-panel p { margin-bottom: 5px; }
.rk-panel p:last-child { margin-bottom: 0; }
.rk-panel .rk-or { border-top: 0.75px dashed #cbd5e1; padding-top: 5px; }
.rk-link-box { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 1.25fr; column-gap: 22px; background: var(--w); padding: 10px 13px; font-size: calc(9.3px * var(--rk)); line-height: 1.46; color: #1e293b; }
.rk-link-box h4 { font-size: 7.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: var(--c); margin-bottom: 3px; }

/* RIGHT-HAND 1-MIN RECALL SHEET (v5 editorial styling; preserves EXACT 8.5 mm / 32.1px pitch + >= 8.5px lbl + >= 11.5px h2!) */
.bl-body { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; }
.bl-rows { display: flex; flex-direction: column; gap: 8px; }
.bl-row { border-top: 2px solid var(--c); padding-top: 5px; }
.bl-rhead { display: flex; align-items: baseline; gap: 8px; margin-bottom: 3px; }
.bl-num { font-family: 'Lora', serif; font-size: 19px; font-weight: 700; line-height: 0.95; color: var(--c); flex-shrink: 0; min-width: 14px; }
.bl-tag { font-size: 8.2px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--c); white-space: nowrap; }
.bl-rhead h2 { font-family: 'Lora', serif; font-size: 12.6px; font-weight: 700; color: var(--navy); line-height: 1.2; }
.bl-rgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.bl-col-lbl { font-size: 8.5px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin-bottom: 1px; }
.bline { height: 32.1px; /* EXACT 8.5 mm pitch @ 96 dpi */ border-bottom: 0.85px solid #94a3b8; position: relative; }
.bline .ln-n { position: absolute; left: 0; bottom: 4px; font-size: 9.2px; font-weight: 700; color: #64748b; }

.bl-bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.bl-panel { border-top: 2px solid var(--navy); background: #fff; padding-top: 5px; }
.bl-panel.gold { border-top-color: var(--gold-bright); }
.bl-ptitle { font-size: 8.8px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--navy); margin-bottom: 2px; }
.bl-prompt { font-size: 9.2px; line-height: 1.3; color: #334155; margin-bottom: 1px; }
.bl-picks { display: inline-flex; gap: 8px; margin: 0 4px; font-weight: 800; color: var(--navy); }
.bl-conf { display: flex; gap: 10px; align-items: center; margin-top: 6px; font-size: 9px; color: #334155; }
.bl-gap-head { font-size: 8.6px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--kt2); margin-top: 6px; }

.bl-link-box {
  border-top: 2px solid var(--c); background: var(--w);
  padding: 8px 11px 9px; border-bottom: 1px solid var(--b);
}
.bl-link-box .bl-ptitle { color: var(--c); margin-bottom: 3px; }
.bl-link-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

/* ---- pp. 62–69 PART 3: 80-Q QUIZ (v6 larger readable stems) ---- */
.q-head-band { border-top: 2.5px solid var(--c); border-bottom: 1px solid #cbd5e1; background: #fff; padding: 6px 0 5px; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: baseline; }
.q-head-band h2 { font-family: 'Lora', serif; font-size: 16px; font-weight: 700; color: var(--navy); }
.q-head-band p { font-family: 'Lora', serif; font-style: italic; font-size: 9.2px; color: var(--muted); }
.q-list { display: flex; flex-direction: column; gap: 0; flex: 1 1 auto; justify-content: space-between; }
.q-item { border-bottom: 0.65px solid #e2e8f0; padding: 5px 0 3px; }
.q-stem { font-size: 11.7px; line-height: 1.36; color: #0f172a; margin-bottom: 2px; display: grid; grid-template-columns: 30px 1fr; gap: 4px; align-items: baseline; }
.q-stem b.qn { font-family: 'Lora', serif; color: var(--c); font-size: 12.0px; font-weight: 700; }
.q-ans-line { height: 23px; border-bottom: 0.85px solid #94a3b8; margin-left: 34px; }
.q-ans-line.tall { height: 24.5px; }

/* ---- pp. 70–71 COMPACT 2-PAGE ANSWER KEY (40 ANSWERS / PAGE · v6 bumped legibility) ---- */
.ak2-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; flex: 1 1 auto; min-height: 0; margin-top: 2px; }
.ak2-col { display: flex; flex-direction: column; min-height: 0; border-top: 2px solid var(--c); background: #fff; }
.ak2-hdr { border-bottom: 1px solid var(--b); padding: 5px 2px 4px; margin-bottom: 2px; }
.ak2-hdr b { display: block; font-size: 10.2px; color: var(--c); letter-spacing: 0.06em; text-transform: uppercase; }
.ak2-hdr span { font-size: 8.8px; color: var(--muted); }
.ak2-list { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; }
.ak2-row { display: grid; grid-template-columns: 23px 1fr; gap: 3px; padding: 3.5px 3px; border-bottom: 0.6px solid #e2e8f0; font-size: 9.9px; line-height: 1.25; align-items: baseline; color: #1e293b; }
.ak2-row:nth-child(even) { background: #fafbfd; }
.ak2-row b.n { font-weight: 800; color: var(--c); font-size: 9.3px; }
.ak2-row strong { color: var(--navy); }

/* ---- pp. 72–73 EXAM QUICK-MAP & PRACTICE BANK (Theme C cards matching p. 115) ---- */
.eqm-inner, .epb-inner { gap: 11px !important; }
.eqm-card {
  flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center;
  background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 4px solid var(--c);
  border-radius: 0 7px 7px 0; padding: 13px 15px;
}
.eqm-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; gap: 8px; }
.eqm-top h3 { font-family: 'Lora', serif; font-size: 15.2px; font-weight: 700; color: var(--navy); }
.eqm-top span {
  font-size: 7.9px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
  color: #FFFFFF; background: var(--c); padding: 2.5px 8px; border-radius: 99px; white-space: nowrap;
}
.eqm-stem { font-family: 'Lora', serif; font-style: italic; font-size: 10.4px; color: #334155; margin-bottom: 7px; }
.eqm-grid { display: grid; grid-template-columns: 1.28fr 1fr; gap: 14px; font-size: 9.25px; line-height: 1.4; margin-bottom: 8px; color: #1E293B; }
.eqm-grid b { color: var(--navy); }
.eqm-starters { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; border-top: 1px solid #CBD5E1; padding-top: 7px; font-size: 8.65px; line-height: 1.34; color: #334155; }
.eqm-starters div { background: #FFFFFF; border: 0.85px solid #E2E8F0; border-left: 2.5px solid var(--c); border-radius: 0 4px 4px 0; padding: 5px 8px; }
.eqm-starters b { color: var(--c); }
.caps-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 11px; }
.cap-item {
  background: #FFFBEB; border: 1px solid #FDE68A; border-left: 3.5px solid #B45309;
  border-radius: 0 5px 5px 0; padding: 10px 11px; font-size: 9.2px; line-height: 1.38; color: #1e293b;
}
.cap-item b { display: block; color: #92400e; margin-bottom: 2px; font-size: 9.0px; }

.c-navy-bar {
  margin-top: 0; background: #14233C; border-left: 4px solid #E5B246;
  border-radius: 0 7px 7px 0; padding: 11px 14px; color: #F1F5F9;
  display: flex; flex-direction: column; gap: 4px;
}
.c-navy-bar .cnb-k { font-size: 8.5px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #FDE68A; }
.c-navy-bar .cnb-b { font-size: 9.45px; line-height: 1.42; color: #E2E8F0; }
.c-navy-bar .cnb-b b, .c-navy-bar .cnb-b strong { color: #FFFFFF; }
.c-navy-bar .cnb-b i { color: #FDE68A; }

.epb-groups { display: flex; flex-direction: column; gap: 12px; flex: 1 1 auto; min-height: 0; }
.epb-grp { flex: 1 1 auto; display: flex; flex-direction: column; border: 1px solid #CBD5E1; border-radius: 6px; overflow: hidden; background: #FFFFFF; }
.epb-gh {
  font-size: 8.4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;
  color: #FFFFFF; background: var(--navy); padding: 7.5px 12px;
  display: flex; justify-content: space-between; align-items: center;
}
.epb-row {
  flex: 1 1 auto;
  display: grid; grid-template-columns: 76px 1fr 48px; gap: 10px; align-items: center;
  background: #FFFFFF; border-bottom: 0.75px solid #E2E8F0; padding: 12px 12px;
}
.epb-row:nth-of-type(even) { background: #F8FAFC; }
.epb-row:last-of-type { border-bottom: none; }
.epb-tag {
  font-size: 7.5px; font-weight: 800; color: #FFFFFF; background: var(--c);
  text-transform: uppercase; letter-spacing: 0.05em; padding: 2.5px 6px;
  border-radius: 4px; text-align: center; white-space: nowrap; margin-top: 2px;
}
.epb-stem { font-family: 'Lora', serif; font-size: 11.2px; line-height: 1.38; color: var(--ink); }
.epb-bul { margin-top: 4px; padding-left: 16px; font-family: 'Inter', sans-serif; font-size: 9.0px; line-height: 1.36; color: #334155; }
.epb-mks {
  text-align: center; font-size: 8.6px; font-weight: 800; color: var(--navy);
  background: #F1F5F9; border: 1px solid #CBD5E1; border-radius: 4px; padding: 2px 4px; margin-top: 2px;
}
.epb-chk {
  display: flex; justify-content: flex-end; gap: 14px; font-size: 8.0px; font-weight: 700;
  color: #475569; background: #F8FAFC; border-top: 0.8px solid #E2E8F0; padding: 5px 12px;
}
.epb-callout { margin-top: 0; background: #14233C; border-left: 4px solid #E5B246; border-radius: 0 7px 7px 0; padding: 12px 15px; font-size: 9.4px; line-height: 1.44; color: #E2E8F0; }
.epb-callout b { color: #FDE68A; }

/* ---- pp. 74–77 4-PAGE FILLABLE VISUAL KNOWLEDGE ORGANISER TIMELINE + EXAM CLOCK (v6) ---- */
.fto-stack { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; margin-top: 5px; }
.fto-stack.has-clock { gap: 6px; margin-top: 4px; }
.fto-band { border-top: 2.5px solid var(--c); border-bottom: 1px solid #cbd5e1; padding: 6px 0 7px; background: #fff; }
.fto-stack.has-clock .fto-band { padding: 4.5px 0 5.5px; }
.fto-bh { display: grid; grid-template-columns: auto 1fr auto; gap: 10px; align-items: baseline; }
.fto-dates { font-size: 9.4px; font-weight: 800; letter-spacing: 0.06em; color: #fff; background: var(--c); padding: 2px 7.5px; border-radius: 2px; white-space: nowrap; }
.fto-bh h2 { font-family: 'Lora', serif; font-size: 14.2px; font-weight: 700; color: var(--navy); line-height: 1.15; }
.fto-meta { font-size: 9.2px; font-weight: 700; color: var(--muted); white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
.fto-chain { display: grid; grid-template-columns: 1fr 16px 1fr 16px 1fr; gap: 3px; align-items: stretch; margin-top: 5px; }
.fto-node { background: #fff; border: 0.8px solid #cbd5e1; border-top: 2px solid var(--c); padding: 5.5px 8px 6px; display: flex; flex-direction: column; }
.fto-stack.has-clock .fto-node { padding: 4.5px 7.5px 5px; }
.fto-tag { font-size: 8.6px; font-weight: 800; letter-spacing: 0.06em; color: var(--c); margin-bottom: 1.5px; }
.fto-prompt { font-size: 10.6px; font-weight: 700; line-height: 1.22; color: var(--navy); }
.fto-cue { font-family: 'Lora', serif; font-style: italic; font-size: 9.2px; line-height: 1.24; color: #475569; margin: 1px 0 2px; }
.fto-line { height: 25.5px; border-bottom: 0.85px solid #94a3b8; }
.fto-stack.has-clock .fto-line { height: 22px; }
.fto-arr { display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 800; color: var(--c); }
.fto-link-row { margin-top: 6px; display: flex; flex-direction: column; gap: 0; }
.fto-stack.has-clock .fto-link-row { margin-top: 4.5px; }
.fto-link-lbl { font-size: 10.4px; font-weight: 800; color: var(--c); line-height: 1.26; padding-bottom: 1px; }
.fto-stack.has-clock .fto-link-lbl { font-size: 9.8px; }
.fto-link-line { height: 22.5px; border-bottom: 0.85px solid #94a3b8; }
.fto-stack.has-clock .fto-link-line { height: 19.5px; }
.fto-wb { margin-top: 6px; background: var(--ivory); border-left: 3px solid var(--c); padding: 4.5px 8.5px; font-size: 9.3px; line-height: 1.36; color: #334155; }
.fto-stack.has-clock .fto-wb { margin-top: 4.5px; padding: 3.5px 8px; font-size: 8.8px; }
.fto-wb b { color: var(--navy); text-transform: uppercase; font-size: 8.6px; letter-spacing: 0.06em; margin-right: 4px; }
.fto-wb .wb-item { white-space: nowrap; }
.fto-wb .wb-sq { display: inline-block; width: 8.5px; height: 8.5px; border: 1px solid var(--c); border-radius: 1px; margin-right: 3px; vertical-align: -1px; background: #fff; }
.fto-clock { flex: 0 0 auto; margin-top: 7px; border-top: 2px solid var(--navy); padding-top: 6px; }
.fto-clock-hdr { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px; }
.fto-clock-hdr b { font-size: 9.6px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--navy); }
.fto-clock-hdr span { font-family: 'Lora', serif; font-style: italic; font-size: 8.8px; color: var(--muted); }
.fto-clk-bar { display: flex; height: 21px; border-radius: 3px; overflow: hidden; font-size: 8.3px; font-weight: 800; color: #fff; text-align: center; line-height: 21px; margin-bottom: 5px; }
.fto-clk-grid { display: grid; grid-template-columns: 1fr 1.25fr 1.35fr 1.45fr 1fr; gap: 7px; }
.fto-clk-cell { border-top: 1.5px solid var(--c, var(--navy)); padding-top: 3px; font-size: 8.3px; line-height: 1.28; color: #334155; }
.fto-clk-cell b { display: block; color: var(--navy); font-size: 8.6px; margin-bottom: 1px; }

/* ---- p. 78 1-PAGE 2-COLUMN PROVENANCE REGISTER ---- */
.prov2-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; flex: 1 1 auto; margin-top: 5px; }
.prov2-tbl { width: 100%; border-collapse: collapse; font-size: 7px; }
.prov2-tbl th { text-align: left; background: var(--navy); color: #fff; padding: 4.5px 4px; font-size: 6.6px; letter-spacing: 0.04em; text-transform: uppercase; }
.prov2-tbl td { padding: 5.5px 4px; border-bottom: 0.55px solid #cbd5e1; vertical-align: top; line-height: 1.26; color: #1e293b; }
.prov2-tbl tr:nth-child(even) td { background: #fafbfd; }
.prov2-tbl td.pp { white-space: nowrap; font-weight: 800; color: var(--navy); width: 28px; }

/* ---- p. 79 DIGITAL HUB & p. 80 INSIDE BACK COVER (Theme C · zero internal gaps) ---- */
.hub-inner { gap: 15px !important; }
.bk80-inner { gap: 12px !important; }
.hub-qr-card {
  display: grid; grid-template-columns: 108px 1fr; gap: 18px; align-items: center;
  background: var(--ivory); border: 1px solid #DFD5C0; border-left: 4.5px solid var(--gold-bright);
  border-radius: 0 7px 7px 0; padding: 20px 22px;
}
.hub-qr { background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 5px; width: 102px; height: 102px; box-shadow: 0 1px 4px rgba(15,23,42,0.1); }
.hub-qr svg { width: 100%; height: 100%; display: block; }
.hub-qr-card h2 { font-family: 'Lora', serif; font-size: 19px; font-weight: 700; color: var(--navy); margin-bottom: 6px; line-height: 1.15; }
.hub-qr-card p { font-size: 10.1px; line-height: 1.46; color: #1E293B; margin-bottom: 9px; }
.hub-url-pill {
  display: inline-block; background: var(--navy); color: #FDE68A; font-family: 'Inter', sans-serif;
  font-size: 9.5px; font-weight: 800; letter-spacing: 0.04em; padding: 4.5px 12px; border-radius: 99px;
}
.hub-ticks { display: flex; flex-wrap: wrap; gap: 5px 14px; margin-top: 9px; font-size: 8.7px; font-weight: 700; color: #334155; }
.hub-ticks span b { color: var(--kt1); margin-right: 3px; }
.hub-feat-wrap { flex: 0 0 auto; display: flex; flex-direction: column; min-height: 0; }
.hub-feat-grid { flex: 0 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.hub-fcard {
  background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid var(--c);
  border-radius: 0 0 6px 6px; padding: 15px 15px 13px; min-height: 162px; display: flex; flex-direction: column; justify-content: flex-start; gap: 6px;
}
.hub-ftag {
  margin-top: auto; padding-top: 6px; border-top: 0.75px solid #E2E8F0;
  font-size: 8.6px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: var(--c);
}
.hub-inner .st-mode-b .st-card { padding: 12px 13px; gap: 5.5px; }
.hub-inner .st-mode-b .st-grid { padding: 11px 11px 12px; gap: 11px; }
.hub-inner .st-mode-b .st-hdr { padding: 6.5px 12px; }
.hub-fnum {
  display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 19px;
  border-radius: 4px; background: var(--c); color: #FFFFFF; font-size: 8.3px; font-weight: 800; letter-spacing: 0.04em;
}
.hub-fcard h3 { font-family: 'Lora', serif; font-size: 14.0px; font-weight: 700; color: var(--navy); line-height: 1.18; }
.hub-fcard p { font-size: 10.9px; line-height: 1.48; color: #334155; }
.hub-bot-grid { display: grid; grid-template-columns: 1.18fr 1fr; gap: 13px; margin-top: 0; }
.hub-series-card {
  background: var(--ivory); border: 1px solid #DFD5C0; border-left: 4px solid var(--kt1);
  border-radius: 0 7px 7px 0; padding: 19px 20px;
}
.hub-series-card .k { font-size: 8.2px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--kt1); margin-bottom: 4px; display: block; }
.hub-series-card h4 { font-family: 'Lora', serif; font-size: 12.8px; color: var(--navy); margin-bottom: 5px; }
.hub-series-card p { font-size: 9.65px; line-height: 1.46; color: #334155; }
.hub-school-card {
  background: #14233C; border-left: 4px solid #E5B246;
  border-radius: 0 7px 7px 0; padding: 19px 20px; color: #E2E8F0;
}
.hub-school-card .k { font-size: 8.2px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #FDE68A; margin-bottom: 4px; display: block; }
.hub-school-card h4 { font-family: 'Lora', serif; font-size: 12.8px; color: #FFFFFF; margin-bottom: 5px; }
.hub-school-card p { font-size: 9.65px; line-height: 1.48; color: #E2E8F0; }
.hub-school-card b { color: #FFFFFF; }

.cw-grid { flex: 1 1 auto; display: flex; flex-direction: column; gap: 10px; min-height: 0; }
.cw-card {
  flex: 1 1 auto;
  display: grid; grid-template-columns: 140px 1fr; gap: 15px; align-items: center;
  background: var(--w); border: 1px solid var(--b); border-left: 4.5px solid var(--c);
  border-radius: 0 7px 7px 0; padding: 14px 17px;
}
.cw-badge { font-family: 'Lora', serif; font-size: 16.4px; font-weight: 700; color: var(--c); line-height: 1.15; }
.cw-badge small { display: block; font-family: 'Inter', sans-serif; font-size: 7.9px; font-weight: 800; color: #475569; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.05em; }
.cw-body p { font-size: 10.15px; line-height: 1.48; color: #1E293B; }
.cw-watch {
  margin-top: 7px; background: #FFFFFF; border: 0.85px solid var(--b); border-left: 2.5px solid #B45309;
  border-radius: 0 4px 4px 0; padding: 5.5px 9px; font-size: 9.05px; line-height: 1.36; color: #334155;
}
.cw-watch b { color: #92400E; text-transform: uppercase; font-size: 7.9px; letter-spacing: 0.05em; margin-right: 4px; }
.hall-chk-bar {
  background: #14233C; border-left: 4px solid #E5B246; border-radius: 0 7px 7px 0;
  padding: 16px 17px; color: #F1F5F9;
}
.hall-chk-k { font-size: 8.8px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #FDE68A; margin-bottom: 9px; }
.hall-chk-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 13px; }
.hall-chk-item { background: rgba(255,255,255,0.08); border-top: 2px solid #E5B246; border-radius: 0 0 5px 5px; padding: 11px 11px; }
.hall-chk-item b { display: block; font-size: 9.5px; color: #FFFFFF; margin-bottom: 3.5px; }
.hall-chk-item span { font-size: 8.9px; line-height: 1.42; color: #E2E8F0; }
.bk-stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; text-align: center; }
.bk-stat-tile {
  background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 3px solid var(--c);
  border-radius: 0 0 6px 6px; padding: 16px 8px;
}
.bk-stat-tile b { display: block; font-family: 'Lora', serif; font-size: 25px; color: var(--c); line-height: 1.05; }
.bk-stat-tile span { display: block; font-size: 8.6px; font-weight: 600; color: #334155; margin-top: 3px; }
.bk-pub-card {
  margin-top: 0; background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 2.5px solid var(--navy);
  border-radius: 0 0 6px 6px; padding: 15px 17px; font-size: 9.35px; line-height: 1.52; color: #334155;
}
.bk-pub-card h4 { font-family: 'Lora', serif; font-size: 14px; font-weight: 700; color: var(--navy); margin-bottom: 6px; }
.bk-pub-card b { color: var(--navy); }

/* ---- SHARED READABLE PRIMARY-SOURCE DOCUMENT CARD (.hs-doc-card) ---- */
.hs-doc-card { background: var(--w, #FAF7F0); border: 1.1px solid #CBD5E1; border-left: 4.5px solid var(--c, #14233C); border-radius: 0 7px 7px 0; padding: 8px 11px; display: flex; flex-direction: column; justify-content: center; gap: 4.5px; }
.hs-dc-tag { font-family: 'Inter', sans-serif; font-size: 7.9px; font-weight: 800; letter-spacing: 0.055em; text-transform: uppercase; color: var(--c, #14233C); border-bottom: 1px solid rgba(20,35,60,0.16); padding-bottom: 2.5px; }
.hs-dc-q { font-family: 'Lora', serif; font-size: 9.65px; line-height: 1.36; color: #0F172A; font-style: italic; }
.hs-dc-q b { font-style: normal; color: #14233C; }
.hs-dc-foot { font-family: 'Inter', sans-serif; font-size: 8.0px; line-height: 1.3; color: #475569; border-top: 0.8px solid rgba(20,35,60,0.14); padding-top: 3px; }

/* ---- SHARED NON-REPETITIVE INSIDE BACK COVER (.hs-ibc-*) ---- */
.hs-ibc-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 17px; }
.hs-ibc-rems { display: flex; flex-direction: column; gap: 13px; }
.hs-ibc-rem { background: var(--w); border: 1px solid #CBD5E1; border-left: 4.5px solid var(--c); border-radius: 0 7px 7px 0; padding: 17px 20px; }
.hs-ibc-rem b { display: block; font-family: 'Lora', serif; font-size: 14.5px; color: #14233C; margin-bottom: 5px; }
.hs-ibc-rem p { font-size: 11.2px; line-height: 1.50; color: #1E293B; }
.hs-ibc-idx-card { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #14233C; border-radius: 0 0 7px 7px; padding: 15px 18px; }
.hs-ibc-idx-hd { font-size: 8.8px; font-weight: 800; letter-spacing: 0.06em; color: #14233C; margin-bottom: 10px; }
.hs-ibc-idx-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 22px; }
.hs-ibc-idx-grid > div { border-bottom: 0.75px solid #DFD5C0; padding-bottom: 7px; }
.hs-ibc-idx-grid .ix-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.hs-ibc-idx-grid .ix-top b { font-size: 10.6px; color: #14233C; }
.hs-ibc-idx-grid .ix-top span { font-size: 9.8px; font-weight: 800; color: var(--c, #14233C); white-space: nowrap; }
.hs-ibc-idx-grid small { display: block; font-size: 9.2px; color: #475569; margin-top: 2px; line-height: 1.32; }
.hs-ibc-pub { margin-top: 0; padding: 17px 20px !important; }
.hs-ibc-pub p { font-size: 10.2px !important; line-height: 1.48 !important; }

/* ---- SHARED OXFORD EDITORIAL MOCK EXAM PAPER & COLOUR-ANNOTATED MODEL ANSWERS ---- */
.wng-ex-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.wng-ex-note { background: #14233C; border-left: 4.5px solid #C9932F; border-radius: 0 6px 6px 0; padding: 13px 16px; font-size: 10.8px; line-height: 1.46; color: #E2E8F0; flex: 0 0 auto; }
.wng-ex-note b { color: #FDE68A; }
.wng-ex-note-lt { color: #14233C; }
.wng-ex-note-lt b { color: inherit; }
.wng-plan-strip { background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid #1E4D6B; border-radius: 0 0 6px 6px; padding: 11px 14px; flex: 0 0 auto; }
.wng-src-mini { background: #FAF7F0; border: 1px solid #DFD5C0; border-left: 4px solid #1E4D6B; border-radius: 0 6px 6px 0; padding: 11px 14px; flex: 0 0 auto; }
.wng-src-mini p { font-family: 'Lora', serif; font-size: 12.0px; line-height: 1.50; color: #1E293B; font-style: italic; }
.wng-src-card { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid var(--c, #1E4D6B); border-radius: 0 0 6px 6px; padding: 13px 15px; }
.wng-src-tag { font-size: 8.5px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: var(--c, #1E4D6B); margin-bottom: 3px; }
.wng-src-prov { font-size: 9.35px; line-height: 1.35; color: #475569; margin-bottom: 7px; }
.wng-src-card blockquote { font-family: 'Lora', serif; font-size: 11.4px; line-height: 1.52; color: #0F172A; font-style: normal; border-left: 3px solid var(--c, #1E4D6B); padding-left: 12px; }
.wng-stim-img-wrap { width: 100%; height: 202px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 0.8px solid #CBD5E1; border-radius: 4px; padding: 4px; }
.wng-stim-img-wrap img { max-height: 192px; max-width: 100%; width: auto; height: auto; object-fit: contain; display: block; }
.wng-duo-stim { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; align-items: stretch; }
.wng-duo-stim .wng-src-card blockquote { font-size: 10.65px; line-height: 1.50; padding-left: 10px; }
.wng-int-card { background: var(--w, #F8FAFC); border: 1px solid #CBD5E1; border-left: 4px solid var(--c, #5B2349); border-radius: 0 6px 6px 0; padding: 10px 13px; }
.wng-int-card p { font-family: 'Lora', serif; font-size: 11.2px; line-height: 1.52; color: #0F172A; }
.wng-stem-box { background: #FFFFFF; border: 1.2px solid #CBD5E1; border-left: 4.5px solid var(--c, #1E4D6B); border-radius: 0 7px 7px 0; padding: 13px 16px; }
.wng-q2-wrap { flex: 0 0 auto; display: flex; flex-direction: column; justify-content: flex-start; gap: 12px; padding: 13px 16px; }
.wng-q2-rule { background: #14233C; color: #FDE68A; font-size: 9.0px; font-weight: 800; letter-spacing: 0.06em; text-align: center; padding: 7px 10px; border-radius: 4px; }
.wng-q2-opt { display: flex; flex-direction: column; gap: 6px; padding: 5px 6px; }
.wng-stem-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 3px; }
.wng-qpill { background: #1E4D6B; color: #FFFFFF; font-size: 9.2px; font-weight: 800; letter-spacing: 0.05em; padding: 2.5px 9px; border-radius: 99px; }
.wng-qmeta { font-size: 9.0px; font-weight: 700; color: #475569; }
.wng-stem-txt { font-family: 'Lora', serif; font-size: 13.0px; line-height: 1.42; color: #0F172A; }
.wng-stem-sub { font-size: 9.8px; line-height: 1.40; color: #475569; margin-top: 4px; }
.wng-bul-box { background: #F8FAFC; border: 0.9px solid #CBD5E1; border-radius: 5px; padding: 8px 13px; font-size: 10.1px; line-height: 1.44; color: #1E293B; }
.wng-bul-box ul { margin: 4px 0 4px 18px; font-weight: 700; color: #14233C; }
.wng-bul-box small { font-style: italic; color: #475569; font-size: 9.4px; }
.wng-or-div { text-align: center; font-size: 10.2px; font-weight: 800; letter-spacing: 0.16em; color: #5B2349; padding: 2px 0; }
.wng-q3-list { display: flex; flex-direction: column; gap: 9px; flex: 1 1 auto; justify-content: flex-start; }
.wng-q3-row { display: grid; grid-template-columns: 48px 1fr 88px; gap: 10px; align-items: center; background: #FFFFFF; border: 0.9px solid #CBD5E1; border-left: 3.5px solid #5B2349; border-radius: 0 5px 5px 0; padding: 12px 12px; font-size: 10.6px; line-height: 1.40; color: #1E293B; }
.wng-q3-row small { display: block; font-size: 9.15px; color: #475569; margin-top: 3px; font-weight: 600; }
.wng-q3-row:nth-child(even) { background: #F8FAFC; border-left-color: #3F4D36; }
.wng-q3-row b:first-child { font-family: 'Lora', serif; font-size: 11.8px; color: #14233C; }
.wng-q3-row em { font-style: normal; font-size: 8.8px; font-weight: 800; color: #5B2349; text-align: right; white-space: nowrap; }
.wng-mod-inner { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 13px; }
.wm-legend { display: flex; flex-wrap: wrap; gap: 8px 16px; background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 5px; padding: 8px 13px; flex: 0 0 auto; }
.wm-leg-item { display: inline-flex; align-items: center; gap: 6px; font-size: 9.4px; font-weight: 700; color: #1E293B; }
.wm-swatch { display: inline-block; width: 13px; height: 11px; border-radius: 2px; border: 0.8px solid rgba(15,23,42,0.2); }
.wm-swatch.b { background: #DBEAFE; }
.wm-swatch.y { background: #FEF3C7; }
.wm-swatch.p { background: #F3E8FF; }
.wm-swatch.g { background: #DCFCE7; }
.wm-layout { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: 1.66fr 1fr; gap: 18px; align-items: stretch; }
.wm-prose { background: #FFFFFF; border-top: 2.5px solid #14233C; border-bottom: 1px solid #CBD5E1; padding: 15px 6px 14px 2px; display: flex; flex-direction: column; justify-content: flex-start; gap: 14px; }
.wm-prose p { font-family: 'Lora', serif; font-size: 14.9px; line-height: 1.64; color: #0F172A; }
.wm-prose-12 p { font-size: 14.3px; line-height: 1.56; }
.wm-prose-essay p { font-size: 15.2px; line-height: 1.68; }
.wm-sec-tag { font-family: 'Inter', sans-serif; font-size: 9.0px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: var(--c, #5B2349); margin-bottom: -5px; }
.wm-lbl-in { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; color: #14233C; }
.wm-divider { height: 1px; background: #CBD5E1; margin: 5px 0; }
mark.hl-b, mark.hl-y, mark.hl-p, mark.hl-g { padding: 1px 2.5px; border-radius: 2.5px; color: #0F172A; }
mark.hl-b { background: #DBEAFE; }
mark.hl-y { background: #FEF3C7; }
mark.hl-p { background: #F3E8FF; }
mark.hl-g { background: #DCFCE7; }
.wm-rail { display: flex; flex-direction: column; justify-content: space-between; gap: 14px; padding-top: 4px; padding-bottom: 4px; }
.wm-call { background: var(--cw, #F8FAFC); border: 1px solid #E2E8F0; border-left: 4px solid var(--cc, #14233C); border-radius: 0 6px 6px 0; padding: 14px 14px; }
.wm-call > b { display: block; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.045em; color: var(--cc, #14233C); margin-bottom: 4.5px; }
.wm-call p b { display: inline; }
.wm-call p { font-size: 11.0px; line-height: 1.48; color: #1E293B; }
.wng-spag-mini { background: #FAF7F0; border: 1px solid #DFD5C0; border-top: 3px solid #3F4D36; border-radius: 0 0 6px 6px; padding: 12px 15px; flex: 0 0 auto; margin-top: auto; }
.wng-spag-mini-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; font-size: 9.75px; line-height: 1.42; color: #334155; }
.wng-spag-mini-grid b { display: block; color: #3F4D36; margin-bottom: 2px; font-size: 9.8px; }

/* =====================================================================
   WAVE 3 (Jan 2027) — Part 2 Recall Keys & Sheets, Who's Who, Fillable
   Organiser, Picture Credits & Inside Back Cover (appended last = wins)
   ===================================================================== */

/* ---- Part 2 shared colour header band ---- */
.page.rk-page .bl-hdr, .page.blurt-page .bl-hdr {
  background: linear-gradient(125deg, var(--c) 0%, color-mix(in srgb, var(--c) 68%, #0F172A) 100%);
  border-bottom: none; border-radius: 8px; padding: 6px 11px; margin-bottom: 9px;
}
.page.rk-page .bl-hdr .bl-l, .page.blurt-page .bl-hdr .bl-l { color: #FFFFFF; font-size: 9.6px; }
.page.rk-page .bl-hdr .kt-pill, .page.blurt-page .bl-hdr .kt-pill { background: #FFFFFF; color: var(--c); font-size: 9.2px; border-radius: 4px; padding: 2px 7px; }
.page.rk-page .rk-cover { color: #FDE68A; font-size: 8.8px; }
.page.blurt-page .bl-checks { color: #FFFFFF; font-size: 9.2px; }
.page.blurt-page .bl-checks .chk-sq { border-color: #FFFFFF; background: rgba(255,255,255,0.15); border-radius: 3px; }
.page.rk-page .bl-eq-k, .page.blurt-page .bl-eq-k { color: var(--c); }

/* ---- Part 2 Recall Key (left page) ---- */
.page.rk-page .rk-rows { border-top: none; border-bottom: none; gap: 6px; }
.page.rk-page .rk-row { padding-left: 10px; padding-right: 12px; border-radius: 9px; border: 1px solid transparent; }
.page.rk-page .rk-row + .rk-row { border-top: 1px solid transparent; }
.page.rk-page .rk-row:nth-child(odd) { background: var(--w); border-color: var(--b); }
.page.rk-page .rk-n { width: calc(34px * var(--rk)); height: calc(34px * var(--rk)); border-radius: 50%; background: var(--c); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: calc(19px * var(--rk)); line-height: 1; }
.page.rk-page .rk-lbl { color: var(--c); }
.page.rk-page .rk-link { border-left: 2px solid var(--b); }
.page.rk-page .rk-panel { border-top: none; background: #EEF2F8; border-left: 4px solid var(--navy); border-radius: 0 8px 8px 0; padding: 8px 11px; }
.page.rk-page .rk-panel.gold { background: #FBF3DF; border-left-color: var(--gold-bright); }
.page.rk-page .rk-link-box { border-radius: 8px; border: 1px solid var(--b); border-left: 4px solid var(--c); }

/* ---- Part 2 Recall Sheet (right page) — 8.5 mm .bline pitch untouched ---- */
.page.blurt-page .bl-eq { border-bottom: none; }
.page.blurt-page .bl-rows { flex: 1 1 auto; justify-content: space-between; gap: 7px; }
.page.blurt-page .bl-body { justify-content: flex-start; gap: 9px; }
.page.blurt-page .bl-row { border-top: none; padding: 0; border: 1px solid var(--b); border-radius: 9px; overflow: hidden; background: #FFFFFF; }
.page.blurt-page .bl-rhead { background: var(--w); padding: 5px 10px; margin-bottom: 0; border-bottom: 1px solid var(--b); align-items: center; }
.page.blurt-page .bl-num { width: 22px; height: 22px; min-width: 22px; border-radius: 50%; background: var(--c); color: #FFFFFF; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; line-height: 1; }
.page.blurt-page .bl-rgrid { padding: 1px 11px 5px; }
.page.blurt-page .bl-col-lbl { color: var(--c); margin-top: 3px; }
.page.blurt-page .bl-panel { border-top: none; border: 1px solid #CBD5E1; border-left: 4px solid var(--navy); border-radius: 0 9px 9px 0; padding: 6px 11px 6px; }
.page.blurt-page .bl-panel.gold { border-left-color: var(--gold-bright); background: #FFFCF4; }
.page.blurt-page .bl-ptitle { color: var(--navy); }
.page.blurt-page .bl-panel.gold .bl-ptitle, .page.blurt-page .bl-gap-head { color: #92400E; }
.page.blurt-page .bl-link-box { border-top: none; border: 1px solid var(--b); border-left: 4px solid var(--c); border-radius: 0 9px 9px 0; }
.page.blurt-page .bl-conf { gap: 7px; margin-top: 7px; }
.bl-conf .rag { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px 2px 3px; border-radius: 99px; font-size: 9.2px; font-weight: 800; border: 1.2px solid; }
.bl-conf .rag i { width: 12px; height: 12px; border-radius: 50%; background: #FFFFFF; border: 1.4px solid currentColor; }
.bl-conf .rag.r { color: #B91C1C; background: #FEF2F2; }
.bl-conf .rag.a { color: #B45309; background: #FFFBEB; }
.bl-conf .rag.g { color: #15803D; background: #F0FDF4; }

/* ---- Who's Who trading-card gallery ---- */
.wwx-inner { gap: 10px !important; }
.wwx-page .ww-grid { margin-top: 0; gap: 10px 14px; min-height: 0; }
.wwx-page .ww-card { grid-template-columns: 136px 1fr; gap: 14px; align-items: center; padding: 0; border: 1px solid var(--b); border-top: none; border-radius: 10px; overflow: hidden; background: linear-gradient(180deg, var(--w) 0%, #FFFFFF 70%); box-shadow: 0 1px 3px rgba(15,23,42,0.08); }
.wwx-page .ww-card img { width: 112px; height: 140px; margin-left: 11px; border: 3px solid #FFFFFF; border-radius: 6px; box-shadow: 0 0 0 1.5px var(--c), 0 2px 5px rgba(15,23,42,0.18); object-fit: cover; }
.wwx-page .ww-tx { padding: 9px 11px 9px 0; display: flex; flex-direction: column; justify-content: center; min-width: 0; }
.wwx-page .ww-tx .nm { font-size: 14.6px; }
.wwx-page .ww-tx .dt { align-self: flex-start; background: var(--c); color: #FFFFFF; border-radius: 4px; padding: 2px 6px; font-size: 8.2px; margin: 4px 0 7px; letter-spacing: 0.04em; }
.wwx-page .ww-tx li { font-size: 10.6px; line-height: 1.34; padding-left: 12px; margin-bottom: 3.5px; }
.wwx-page .ww-tx li::before { font-size: 9px; }

/* ---- Fillable Timeline Organiser ---- */
.ftx-inner { gap: 8px !important; }
.ftx-page .fto-stack { margin-top: 0; justify-content: flex-start; gap: 7px; }
.ftx-page .fto-band, .ftx-page .fto-stack.has-clock .fto-band { flex: 1 1 auto; display: flex; flex-direction: column; border-top: none; border: 1px solid var(--b); border-radius: 10px; padding: 0 10px 7px; background: #FFFFFF; }
.ftx-page .fto-bh { margin: 0 -10px; padding: 5px 10px; background: var(--w); border-bottom: 1px solid var(--b); border-radius: 10px 10px 0 0; align-items: center; }
.ftx-page .fto-dates { border-radius: 4px; padding: 3px 8px; font-size: 9.8px; }
.ftx-page .fto-bh h2 { font-size: 15px; }
.ftx-page .fto-chain { flex: 1 1 auto; margin-top: 7px; grid-template-columns: 1fr 20px 1fr 20px 1fr; }
.ftx-page .fto-node, .ftx-page .fto-stack.has-clock .fto-node { border: 1px solid var(--b); border-top: 4px solid var(--c); border-radius: 0 0 8px 8px; background: linear-gradient(180deg, var(--w) 0%, #FFFFFF 38%); justify-content: flex-start; }
.ftx-page .fto-node .fto-line, .ftx-page .fto-stack.has-clock .fto-node .fto-line { flex: 1 1 0; height: auto; min-height: 15px; max-height: 32px; }
.ftx-page .fto-link-line { height: 20px; }
.ftx-page .fto-stack.has-clock .fto-link-line { height: 17.5px; }
.ftx-page .fto-arr { font-size: 0; }
.ftx-page .fto-arr::before { content: ''; width: 18px; height: 18px; border-radius: 50%; background: var(--c); box-shadow: 0 1px 2px rgba(15,23,42,0.2); }
.ftx-page .fto-arr { position: relative; }
.ftx-page .fto-arr::after { content: ''; position: absolute; left: 50%; top: 50%; width: 5px; height: 5px; border-top: 2px solid #FFFFFF; border-right: 2px solid #FFFFFF; transform: translate(-65%, -50%) rotate(45deg); }
.ftx-page .fto-link-lbl { color: color-mix(in srgb, var(--c) 85%, #0F172A); }
.ftx-page .fto-wb, .ftx-page .fto-stack.has-clock .fto-wb { border-left: none; background: transparent; padding: 0; margin-top: 5px; display: flex; flex-wrap: wrap; gap: 3px 4px; align-items: center; }
.ftx-page .fto-wb b { margin-right: 2px; color: var(--c); }
.ftx-page .fto-wb .wb-item { display: inline-flex; align-items: center; background: var(--w); border: 1px solid var(--b); border-radius: 99px; padding: 1px 7px 1px 3px; font-size: 8.9px; color: #1E293B; }
.ftx-page .fto-stack.has-clock .fto-wb .wb-item { font-size: 8.5px; padding: 1px 6px 1px 3px; }
.ftx-page .fto-wb b { font-size: 8.2px !important; }
.ftx-page .fto-wb .wb-sq { width: 10px; height: 10px; border-radius: 50%; border-color: var(--c); margin-right: 4px; }
.ftx-page .fto-clock { margin-top: 0; border-top: none; padding: 9px 12px 10px; background: linear-gradient(125deg, #14233C 0%, #0D1B30 100%); border-left: 5px solid #E5B246; border-radius: 0 10px 10px 0; }
.ftx-page .fto-clock-hdr b { color: #F6CF78; }
.ftx-page .fto-clock-hdr span { color: #CBD5E1; }
.ftx-page .fto-clk-bar { height: 24px; line-height: 24px; font-size: 9px; border-radius: 5px; }
.ftx-page .fto-clk-cell { color: #E2E8F0; border-top-color: var(--c); }
.ftx-page .fto-clk-cell b { color: #FFFFFF; }

/* ---- Picture Credits & Rights Register ---- */
.pvx-inner { gap: 8px !important; }
.pvx-page .prov2-grid { margin-top: 0; min-height: 0; }
.pvx-page .prov2-tbl th { background: linear-gradient(125deg, var(--navy) 0%, #0D1B30 100%); }
.pvx-page .prov2-tbl td.pp { color: var(--navy); }
.pvx-lic { display: inline-block; padding: 1px 5px; border-radius: 3px; font-weight: 800; font-size: 0.95em; color: #FFFFFF; background: #15803D; }
.pvx-lic.cc0 { background: #0F766E; }
.pvx-lic.ccby { background: #1D4ED8; }
.pvx-lic.gis { background: #14233C; }
.pvx-lic.crown { background: #7E22CE; }
.pvx-lic.usgov { background: #B45309; }
.pvx-note { flex: 0 0 auto; background: #FAF7F0; border: 1px solid #DFD5C0; border-left: 4px solid #C9932F; border-radius: 0 8px 8px 0; padding: 7px 11px; font-size: 8.2px; line-height: 1.42; color: #1E293B; }

/* ---- Inside Back Cover (engine hs-ibc + Weimar wng-ibc) ---- */
.hs-ibc-inner, .wng-ibc-inner { gap: 12px !important; }
.hs-ibc-rems, .wng-ibc-rems { flex: 0 0 auto; display: grid !important; grid-template-columns: repeat(3, 1fr); gap: 0 !important; align-items: start; background: linear-gradient(125deg, #14233C 0%, #0D1B30 100%); border-left: 5px solid #E5B246; border-radius: 0 12px 12px 0; padding: 20px 18px; }
.hs-ibc-rem, .wng-ibc-rem { background: transparent !important; border: none !important; border-left: 1px solid rgba(255,255,255,0.18) !important; border-radius: 0 !important; padding: 2px 14px !important; }
.hs-ibc-rem:first-child, .wng-ibc-rem:first-child { border-left: none !important; padding-left: 2px !important; }
.hs-ibc-rem b, .wng-ibc-rem b { color: #F6CF78 !important; font-size: 17px !important; line-height: 1.22; margin-bottom: 6px !important; }
.hs-ibc-rem p, .wng-ibc-rem p { color: #E2E8F0 !important; font-size: 13px !important; line-height: 1.46 !important; }
.hs-ibc-idx-card, .wng-ibc-idx-card { flex: 0 0 auto; display: flex; flex-direction: column; min-height: 0; }
.hs-ibc-idx-grid, .wng-ibc-idx-grid { flex: 0 0 auto; grid-auto-rows: minmax(76px, auto); align-content: start; }
.hs-ibc-idx-grid > div, .wng-ibc-idx-grid > div { display: flex; flex-direction: column; justify-content: center; }
.hs-ibc-idx-grid small, .wng-ibc-idx-grid small { font-size: 11px !important; }
.hs-ibc-idx-hd, .wng-ibc-idx-hd { font-size: 10px !important; }
.hs-ibc-idx-card, .wng-ibc-idx-card { background: #FFFFFF !important; border: 1px solid #E2E8F0 !important; border-top: none !important; border-radius: 10px !important; padding: 11px 13px !important; }
.hs-ibc-idx-grid > div, .wng-ibc-idx-grid > div { background: #F8FAFC; border: 1px solid #E2E8F0 !important; border-left: 4px solid var(--kt1) !important; border-radius: 0 7px 7px 0; padding: 7px 10px !important; }
.hs-ibc-idx-grid > div:nth-child(4n+2), .wng-ibc-idx-grid > div:nth-child(4n+2) { border-left-color: var(--kt2) !important; }
.hs-ibc-idx-grid > div:nth-child(4n+3), .wng-ibc-idx-grid > div:nth-child(4n+3) { border-left-color: var(--kt3) !important; }
.hs-ibc-idx-grid > div:nth-child(4n), .wng-ibc-idx-grid > div:nth-child(4n) { border-left-color: var(--gold) !important; }
.hs-ibc-idx-grid .ix-top span, .wng-ibc-idx-grid .ix-top span { background: #14233C; color: #FFFFFF !important; border-radius: 99px; padding: 1.5px 8px; font-size: 9.4px !important; }
.hs-ibc-idx-grid .ix-top b, .wng-ibc-idx-grid .ix-top b { font-size: 12.6px !important; }
.cf-page .bk-stat-tile { background: linear-gradient(140deg, var(--c) 0%, color-mix(in srgb, var(--c) 70%, #0F172A) 100%) !important; border: none !important; border-radius: 10px !important; padding: 15px 8px !important; box-shadow: 0 1px 3px rgba(15,23,42,0.15); }
.cf-page .bk-stat-tile b { color: #FFFFFF !important; font-size: 31px !important; }
.cf-page .bk-stat-tile span { color: #FDE68A !important; font-weight: 700 !important; font-size: 9px !important; }

/* ---- PAIRED PART 1 HEADER QRs (OPEN LESSON + QUICK STORY), p.5 TRAILER & QUIZ MARK & FIX ---- */
body.theme-c .vr-page .vh { column-gap: 10px; }
body.theme-c .vr-page .vh h1 { font-size: 19.6px; }
body.theme-c .vr-page .vh-hub { gap: 5px; }
body.theme-c .vr-page .vh-num-pill { min-width: 58px; padding: 4px 7px; }
body.theme-c .vr-page .vh-num-pill b { font-size: 20px; }
body.theme-c .vr-page .vh-num-pill span { font-size: 6.9px; }
body.theme-c .vr-page .vh-qr { width: 56px; padding: 3px 3px 2px; }
body.theme-c .vr-page .vh-qr-svg svg { width: 44px; height: 44px; }
body.theme-c .vr-page .vh-qr span { font-size: 5.7px; letter-spacing: 0.015em; }
body.theme-c .vr-page .vh-qr-story { border: 1.2px solid #F6CF78; }
body.theme-c .qx-page .vh-hub { gap: 7px; }
body.theme-c .qx-page .vh-qr { width: 62px; padding: 3px 3.5px 2px; border: 1.2px solid #F6CF78; }
body.theme-c .qx-page .vh-qr-svg svg { width: 48px; height: 48px; }
body.theme-c .qx-page .vh-qr span { font-size: 6.1px; letter-spacing: 0.02em; }
body.theme-c .page[data-page="5"] .vh-hub { gap: 7px; }
body.theme-c .page[data-page="5"] .vh-qr { width: 66px; padding: 3.5px 4px 2.5px; border: 1.2px solid #F6CF78; }
body.theme-c .page[data-page="5"] .vh-qr-svg svg { width: 50px; height: 50px; }
body.theme-c .page[data-page="5"] .vh-qr span { font-size: 5.7px; letter-spacing: 0.015em; }

/* ---- PART 2 & PART 3 FULL-COLOUR DIVIDER SPREADS (+4p) ---- */
.pd-page { padding: 0 !important; }
.pd-hero {
  position: relative;
  background: linear-gradient(132deg, #0D1B30 0%, var(--navy) 46%, var(--c, var(--kt1)) 100%);
  color: #FFFFFF;
  border-bottom: 3.5px solid #C9932F;
  overflow: hidden;
  flex: 0 0 auto;
}
.page.verso .pd-hero { padding: 52px 54px 38px 52px; }
.page.recto .pd-hero { padding: 52px 52px 38px 54px; }
.pd-hero-wm {
  position: absolute; right: 48px; top: 38px;
  font-family: 'Cinzel', serif; font-size: 128px; font-weight: 800;
  color: rgba(246,207,120,0.10); line-height: 0.9; pointer-events: none;
}
.pd-hero-grid { position: relative; z-index: 2; display: grid; grid-template-columns: 1fr auto; gap: 22px; align-items: center; }
.pd-kicker {
  display: inline-block; font-size: 9.2px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase;
  color: #F6CF78; border: 1px solid rgba(246,207,120,0.48); background: rgba(246,207,120,0.10);
  border-radius: 999px; padding: 3.5px 11px; margin-bottom: 12px;
}
.pd-hero h1 { font-family: 'Cinzel', serif; font-size: 35px; font-weight: 800; letter-spacing: 0.02em; line-height: 1.04; color: #FFFFFF; margin-bottom: 8px; }
.pd-hero h1 span { display: block; font-family: 'Lora', serif; font-size: 18px; font-weight: 600; letter-spacing: 0; color: #FDE68A; margin-top: 5px; }
.pd-hero-sub { font-family: 'Lora', serif; font-style: italic; font-size: 12.6px; line-height: 1.46; color: #E2E8F0; max-width: 465px; }
.pd-hero-stats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 15px; }
.pd-stat-pill { background: rgba(255,255,255,0.11); border: 1px solid rgba(255,255,255,0.22); border-radius: 7px; padding: 5px 11px; font-size: 10px; font-weight: 700; color: #FFFFFF; }
.pd-stat-pill b { color: #F6CF78; }

.pd-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 26px; }
.page.verso .pd-body { padding: 26px 54px 36px 52px; }
.page.recto .pd-body { padding: 14px 52px 36px 54px; gap: 13px; }
.pd-sec-hdr { display: flex; align-items: baseline; justify-content: space-between; border-bottom: 1.5px solid #CBD5E1; padding-bottom: 5px; margin-bottom: 10px; }
.pd-sec-hdr h2 { font-size: 10px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--navy); }
.pd-sec-hdr span { font-size: 9.6px; font-weight: 600; color: #64748B; }

.pd-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.pd-steps.cols-3 { grid-template-columns: repeat(3, 1fr); gap: 12px; }
.pd-step {
  background: #FAF8F4; border: 1.2px solid #D9D2C5; border-top: 3.5px solid var(--sc, var(--kt1));
  border-radius: 8px; padding: 18px 13px 20px; display: flex; flex-direction: column; gap: 9px;
}
.pd-step-top { display: flex; align-items: center; justify-content: space-between; }
.pd-step-num { width: 22px; height: 22px; border-radius: 50%; background: var(--sc, var(--kt1)); color: #FFFFFF; font-size: 10.6px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
.pd-step-time { font-size: 8.6px; font-weight: 800; color: var(--sc, var(--kt1)); background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 999px; padding: 2px 7px; }
.pd-step h3 { font-size: 11px; font-weight: 800; color: var(--navy); line-height: 1.2; }
.pd-step p { font-size: 10.2px; line-height: 1.4; color: #334155; }

.pd-kt-grid { display: flex; flex-direction: column; gap: 14px; }
.pd-kt-grid.dense-4 { gap: 12px; }
.pd-kt-grid.dense-5 { gap: 7px; }
.pd-kt-card {
  display: grid; grid-template-columns: 94px 1fr auto; align-items: center; gap: 13px;
  background: var(--kw); border: 1.2px solid var(--kb); border-left: 5px solid var(--km);
  border-radius: 8px; padding: 22px 16px;
}
.pd-kt-grid.dense-4 .pd-kt-card { padding: 14px 15px; }
.pd-kt-grid.dense-5 .pd-kt-card { padding: 8px 13px; grid-template-columns: 84px 1fr auto; gap: 10px; }
.pd-kt-badge { background: var(--km); color: #FFFFFF; border-radius: 6px; padding: 5px 7px; text-align: center; }
.pd-kt-badge b { display: block; font-size: 10.8px; letter-spacing: 0.05em; }
.pd-kt-badge span { display: block; font-size: 8.2px; color: #FDE68A; font-weight: 700; margin-top: 1px; }
.pd-kt-info h3 { font-family: 'Lora', serif; font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 2px; }
.pd-kt-grid.dense-5 .pd-kt-info h3 { font-size: 11.2px; margin-bottom: 1px; }
.pd-kt-info p { font-size: 10.1px; color: #334155; line-height: 1.34; }
.pd-kt-grid.dense-5 .pd-kt-info p { font-size: 9.0px; line-height: 1.24; }
.pd-kt-pg { background: #FFFFFF; border: 1.2px solid var(--kb); border-radius: 999px; padding: 4px 10px; font-size: 9.8px; font-weight: 800; color: var(--km); white-space: nowrap; }

.pd-rule-band {
  background: linear-gradient(125deg, var(--navy) 0%, #1E3A5F 100%);
  border-radius: 10px; border: 1.5px solid #C9932F;
  padding: 15px 18px; color: #FFFFFF;
  display: grid; grid-template-columns: auto 1fr; gap: 14px; align-items: center;
}
.pd-rule-tag { background: #C9932F; color: #0F172A; font-size: 8.8px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; padding: 6px 9px; border-radius: 6px; text-align: center; line-height: 1.24; }
.pd-rule-band p { font-size: 10.8px; line-height: 1.44; color: #F1F5F9; }
.pd-rule-band p b { color: #FDE68A; }

/* Divider Right-Page Trackers */
.tr-legend { display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #FAF8F4; border: 1px solid #DDD6C7; border-radius: 7px; padding: 6.5px 11px; font-size: 9.8px; color: #334155; flex: 0 0 auto; }
.tr-rag-key { display: flex; gap: 12px; align-items: center; font-weight: 700; white-space: nowrap; }
.tr-rag-dot { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; font-size: 8.2px; font-weight: 800; margin-right: 3px; }
.tr-r { background: #FEE2E2; color: #B91C1C; border: 1.2px solid #EF4444; }
.tr-a { background: #FEF3C7; color: #B45309; border: 1.2px solid #F59E0B; }
.tr-g { background: #DCFCE7; color: #15803D; border: 1.2px solid #22C55E; }

.tr-table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1.2px solid #CBD5E1; border-radius: 8px; overflow: hidden; font-size: 10.1px; }
.tr-table thead th { background: var(--navy); color: #FFFFFF; font-size: 8.2px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; padding: 7.5px 7px; text-align: left; border-bottom: 2px solid #C9932F; }
.tr-table thead th.c { text-align: center; }
.tr-table tbody tr td { padding: 14.5px 7px; border-bottom: 1px solid #E2E8F0; vertical-align: middle; }
.tr-table.rows-16 tbody tr td { padding: 8.6px 7px; }
.tr-table.rows-15 tbody tr td { padding: 9.8px 7px; }
.tr-table.rows-quiz tbody tr td { padding: 13.4px 7px; }
.tr-table.rows-exam tbody tr td { padding: 11.6px 7px; }
.tr-table tbody tr:last-child td { border-bottom: none; }
.tr-table tbody tr.kt-sep td { border-top: 2px solid #CBD5E1; }
.tr-code { display: inline-block; min-width: 28px; text-align: center; font-size: 8.7px; font-weight: 800; color: #FFFFFF; border-radius: 4px; padding: 2px 5px; margin-right: 5px; }
.tr-title { font-weight: 700; color: #0F172A; }
.tr-pp { font-size: 9.2px; font-weight: 700; color: #475569; text-align: center; white-space: nowrap; }
.tr-rag-cell { text-align: center; white-space: nowrap; }
.tr-rag-c { display: inline-flex; align-items: center; justify-content: center; width: 17px; height: 17px; border-radius: 50%; font-size: 8px; font-weight: 800; margin: 0 1.5px; }
.tr-date-line { display: inline-block; width: 54px; border-bottom: 1px dotted #94A3B8; margin-right: 6px; vertical-align: middle; height: 12px; }
.tr-score-line { display: inline-block; width: 22px; border-bottom: 1.15px solid #64748B; margin-right: 3px; vertical-align: middle; height: 12px; }
.tr-chk { display: inline-block; width: 16px; height: 16px; border-radius: 4px; border: 1.4px solid #64748B; background: #FFFFFF; vertical-align: middle; }
.tr-pill-blank { display: inline-block; width: 28px; border-bottom: 1.8px solid #FDE68A; margin-right: 4px; transform: translateY(-2px); }

/* 2-col Medicine 27-topic tracker */
.tr-split-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; flex: 1 1 auto; min-height: 0; align-content: start; }
.tr-table.compact { font-size: 8.6px; }
.tr-table.compact thead th { padding: 6px 4.5px; font-size: 7.3px; }
.tr-table.compact tbody tr td { padding: 11.6px 4.5px; }
.tr-table.compact .tr-code { min-width: 24px; font-size: 7.6px; padding: 1.5px 3.5px; margin-right: 4px; }
.tr-table.compact .tr-pp { font-size: 7.8px; }
.tr-table.compact .tr-rag-c { width: 13.5px; height: 13.5px; font-size: 6.9px; margin: 0 1px; }
.tr-table.compact .tr-chk { width: 13.5px; height: 13.5px; }

.tr-gaps { background: #FAF8F4; border: 1.3px solid #D9C9A3; border-radius: 9px; overflow: hidden; flex: 0 0 auto; }
.tr-gaps-hdr { background: linear-gradient(90deg, #92400E 0%, #B45309 100%); color: #FFFFFF; padding: 6.5px 13px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.tr-gaps-hdr b { font-size: 9.4px; letter-spacing: 0.07em; text-transform: uppercase; }
.tr-gaps-hdr span { font-size: 8.8px; color: #FDE68A; font-style: italic; font-family: 'Lora', serif; }
.tr-gaps-body { padding: 11px 14px 14px; display: flex; flex-direction: column; gap: 12px; }
.tr-gap-row { display: grid; grid-template-columns: 20px 1fr 84px; align-items: end; gap: 10px; height: 34px; }
.tr-gap-num { width: 19px; height: 19px; border-radius: 50%; background: #92400E; color: #FFFFFF; font-size: 9.4px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
.tr-gap-line { border-bottom: 1.1px solid #94A3B8; height: 100%; }
.tr-gap-pg { border: 1px solid #CBD5E1; background: #FFFFFF; border-radius: 4px; font-size: 8.2px; font-weight: 700; color: #64748B; padding: 3px 6px; }
.pd-page .run-foot { margin-top: auto; }
`;

// =========================================================================
// PAGE RENDERERS (EXACT 80 PAGES)
// =========================================================================
function wrapDoc(bodyHtml) {
  const cls = [IS_THEME_C ? 'theme-c' : '', HAS_INT_BLEED ? 'has-bleed' : ''].filter(Boolean).join(' ');
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>${CSS}</style></head><body${cls ? ` class="${cls}"` : ''}>${bodyHtml}</body></html>`;
}

const stepLogoSvg = (size = 22, primary = '#F6CF78', secondary = '#FFFFFF') => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block;flex:0 0 auto;"><rect x="2" y="19" width="24" height="5" rx="1" fill="${secondary}" fill-opacity="0.92"/><rect x="8" y="12" width="18" height="5" rx="1" fill="${primary}"/><rect x="14" y="5" width="12" height="5" rx="1" fill="${primary}"/><rect x="2" y="5" width="9" height="5" rx="1" fill="${secondary}" fill-opacity="0.28"/><rect x="2" y="12" width="3" height="5" rx="1" fill="${secondary}" fill-opacity="0.28"/></svg>`;

const audioSealHtml = (navyHex = '#112038', goldHex = '#F2C15A', sizeMm = '45mm') => `
<div class="hs-audio-seal" style="width:${sizeMm};height:${sizeMm};background:${goldHex};border:2.6pt solid ${navyHex};box-shadow:0 6px 18px rgba(0,0,0,0.34),inset 0 0 0 4px ${goldHex},inset 0 0 0 5.6px rgba(17,32,56,0.52);transform:rotate(-5deg);">
  <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="${navyHex}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin-bottom:4px;">
    <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/>
    <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
  </svg>
  <span style="font-family:'Cinzel','Inter',sans-serif;font-size:13.5pt;font-weight:900;line-height:1.04;letter-spacing:0.03em;color:${navyHex};text-align:center;">AUDIO<br>INCLUDED</span>
</div>`;

async function prepareCoverPlateUri(relPath, { cropBox = null, photoPos = 'centre', brighten = false } = {}) {
  const clean = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const pubFull = path.join(PUBLIC, clean);
  const rootFull = path.join(ROOT, clean);
  const full = fs.existsSync(pubFull) ? pubFull : rootFull;
  if (!fs.existsSync(full)) {
    throw new Error(`Cover image missing on disk: ${pubFull} (or ${rootFull})`);
  }
  let pipe = sharp(full);
  if (Array.isArray(cropBox) && cropBox.length === 4) {
    const m = await pipe.metadata();
    const left = Math.max(0, Math.min(m.width - 10, Math.round(cropBox[0] * m.width)));
    const top = Math.max(0, Math.min(m.height - 10, Math.round(cropBox[1] * m.height)));
    const width = Math.max(10, Math.min(m.width - left, Math.round(cropBox[2] * m.width)));
    const height = Math.max(10, Math.min(m.height - top, Math.round(cropBox[3] * m.height)));
    pipe = pipe.extract({ left, top, width, height });
  }
  if (brighten) {
    pipe = pipe.modulate({ brightness: 1.08 }).linear(1.07, -7);
  }
  const pos = photoPos === 'top' ? 'north' : (photoPos === 'bottom' ? 'south' : (photoPos || 'centre'));
  const buf = await pipe
    .resize({ width: 2588, height: 1545, fit: 'cover', position: pos })
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

async function renderPage1Title() {
  const { uri } = await loadImageUri(CFG.coverImage, { maxWidth: 2600, maxHeight: 1800, quality: 92, pageNo: 1, role: 'Title Page Plate', cropBox: CFG.coverCropBox || null });
  const richCards = Array.isArray(CFG.p1EraCards) && CFG.p1EraCards.length ? CFG.p1EraCards : null;
  const eraCount = richCards ? richCards.length : (CFG.coverEras?.length || 3);
  const eraChips = richCards
    ? richCards.map((ec, idx) => {
        const k = P.kt[ec.ktNum || (idx + 1)] || P.kt[1];
        return `<div class="tp-era-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
          <div class="ec-d">${esc(ec.dates)}</div>
          <div class="ec-t">${esc(ec.title)}</div>
          <ul>${ec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
        </div>`;
      }).join('')
    : (CFG.coverEras || [
        ['1945–1963', 'Post-War Era & 1956'],
        ['1964–1973', '1967 & 1973 Wars'],
        ['1974–1995', 'Peace Talks to 1995'],
      ]).map(([dates, lbl], idx) => {
        const k = P.kt[idx + 1] || P.kt[1];
        return `<div class="tp-kt-chip" style="--c:${k.main};--w:${k.wash};--b:${k.border};"><b>${esc(dates)}</b>${esc(lbl)}</div>`;
      }).join('');
  return `
  <section class="page recto tp-page" data-page="1" data-kind="title" style="--cover-ac:${COVER_ACCENT};">
    ${edgeStripHtml(COVER_ACCENT)}
    <div class="tp-top">
      <div class="tp-brand">${stepLogoSvg(20, '#F6CF78', '#FFFFFF')}<span>HISTORY<em>STEP</em></span></div>
      <div class="tp-pill">${esc(CFG.boardPill)}</div>
    </div>
    <div class="tp-head">
      <div class="tp-eyebrow">${esc(CFG.boardEyebrow)}</div>
      <h1 class="tp-title">${balancedTitleHtml(CFG.coverTitle)}</h1>
      <div class="tp-years">${formatCircaHtml(CFG.coverYears)}</div>
      <div class="tp-sub">${esc(CFG.coverStrap)}</div>
      ${ARGS.author ? `<div class="tp-by">Written by <b>${esc(ARGS.author)}</b></div>` : ''}
    </div>
    <div class="tp-kt-row${eraCount > 3 ? ' dense-5' : ''}" style="grid-template-columns:repeat(${eraCount}, 1fr);gap:${eraCount > 3 ? '6px' : '10px'};">${eraChips}</div>
    <div class="tp-plate">
      <div class="tp-plate-imgwrap"><img src="${uri}" alt="${esc(CFG.frontCoverCaption)}"></div>
      <div class="tp-plate-cap">${esc(CFG.frontCoverCaption)}</div>
    </div>
    <div class="tp-pillars">
      ${(CFG.p1Pillars || [
        ['Part 1 · Full Colour', '15 Visual Pages + 7 Full Maps'],
        ['Part 2 · Write-In Recall', '15 Recall Spreads + Audio QRs'],
        ['Part 3 · Retrieval', '80 Quiz Qs + 4p Timeline'],
      ]).map(([h, sub]) => `<div><b>${esc(h)}</b><span>${esc(sub)}</span></div>`).join('')}
    </div>
    <div class="tp-owner">
      <div class="tp-owner-lbl">This Revision Book Belongs To</div>
      <div class="tp-owner-field">Name:</div>
      <div class="tp-owner-field">Class / Target Grade:</div>
      <div class="tp-owner-field">Exam Date:</div>
    </div>
    <div class="tp-foot">
      <span>${esc(CFG.seriesName)} &middot; ${esc(CFG.editionId)}</span>
      <strong>HISTORYSTEP.CO.UK</strong>
    </div>
  </section>`;
}

// ---- p. 2 v2 illustration helpers (HistoryStep original line art · zero AI imagery) ----
function p2ArtRead(c, navy, gold) {
  return `<svg viewBox="0 0 200 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="100" cy="100" rx="84" ry="5" fill="${navy}" opacity="0.10"/>
    <path d="M100 20 C80 11 48 11 20 17 V93 C48 87 80 87 100 96 Z" fill="#FFFFFF" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M100 20 C120 11 152 11 180 17 V93 C152 87 120 87 100 96 Z" fill="#FFFFFF" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="100" y1="20" x2="100" y2="96" stroke="${c}" stroke-width="1.6" opacity="0.6"/>
    <rect x="30" y="24" width="58" height="33" rx="2.5" fill="${c}" opacity="0.13" stroke="${c}" stroke-width="1.8"/>
    <path d="M32 55 L50 37 L61 48 L69 41 L86 55 Z" fill="${c}" opacity="0.62"/>
    <circle cx="77" cy="32" r="4.2" fill="${gold}"/>
    <path d="M30 66 H88 M30 74 H80 M30 82 H86" stroke="${c}" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>
    <path d="M111 27 q9 -4 17 1 t18 0 t23 2 v30 q-9 -4 -18 0 t-18 -2 t-22 2 Z" fill="${c}" opacity="0.13" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M118 44 q8 -6 15 -1 t16 2" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.8"/>
    <path d="M152 29 c-6.5 0 -10 5 -10 10 c0 7 10 15 10 15 s10 -8 10 -15 c0 -5 -3.5 -10 -10 -10 z" fill="${gold}" stroke="${navy}" stroke-width="1.2"/>
    <circle cx="152" cy="39" r="3.4" fill="#FFFFFF"/>
    <path d="M111 72 H169 M111 80 H158" stroke="${c}" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>
  </svg>`;
}
function p2ArtRecall(c, navy, gold) {
  return `<svg viewBox="0 0 200 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="100" cy="102" rx="84" ry="5" fill="${navy}" opacity="0.10"/>
    <rect x="20" y="12" width="76" height="84" rx="3.5" fill="#FFFFFF" stroke="${c}" stroke-width="2.4"/>
    <path d="M29 26 H86 M29 35 H80 M29 44 H86" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity="0.35"/>
    <g transform="rotate(-7 52 62)">
      <rect x="15" y="36" width="76" height="54" rx="5" fill="${c}"/>
      <text x="53" y="74" text-anchor="middle" font-family="Lora, serif" font-size="34" font-weight="700" fill="#FFFFFF">?</text>
    </g>
    <rect x="104" y="12" width="76" height="84" rx="3.5" fill="#FFFFFF" stroke="${c}" stroke-width="2.4"/>
    <rect x="163" y="17" width="12" height="12" rx="1.5" fill="${navy}"/>
    <rect x="165.5" y="19.5" width="3" height="3" fill="#FFFFFF"/><rect x="170" y="24" width="3" height="3" fill="#FFFFFF"/>
    <path d="M111 38 H173 M111 48 H173 M111 58 H173 M111 68 H173 M111 78 H173 M111 88 H173" stroke="${c}" stroke-width="1.3" opacity="0.35"/>
    <path d="M113 35 q4 -5 8 0 t8 0 t8 0 t8 0 M113 45 q4 -5 8 0 t8 0 t8 0 M113 55 q4 -5 8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="${navy}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M113 65 q4 -5 8 0 t8 0" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/>
    <g transform="translate(160 76) rotate(38)">
      <rect x="-4.5" y="-30" width="9" height="34" rx="1.5" fill="${gold}" stroke="${navy}" stroke-width="1.1"/>
      <rect x="-4.5" y="-34" width="9" height="5" rx="1.5" fill="#F9A8D4" stroke="${navy}" stroke-width="1.1"/>
      <path d="M-4.5 4 L0 13 L4.5 4 Z" fill="#FDE7C2" stroke="${navy}" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M-1.6 9.5 L0 13 L1.6 9.5 Z" fill="${navy}"/>
    </g>
  </svg>`;
}
function p2ArtTest(c, navy, gold) {
  const rows = [0, 1, 2, 3].map((i) => {
    const y = 28 + i * 17;
    const mark = i === 2
      ? `<path d="M${42} ${y - 4} l7 7 M${49} ${y - 4} l-7 7" stroke="#B91C1C" stroke-width="2.4" stroke-linecap="round"/>`
      : `<path d="M${41} ${y} l3.5 3.5 l7 -7.5" fill="none" stroke="#15803D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<rect x="38" y="${y - 7}" width="15" height="15" rx="3" fill="#FFFFFF" stroke="${c}" stroke-width="1.6"/>${mark}
      <path d="M60 ${y - 2} H${i % 2 ? 100 : 110} M60 ${y + 4} H${i % 2 ? 92 : 86}" stroke="${c}" stroke-width="2.3" stroke-linecap="round" opacity="${i === 2 ? 0.3 : 0.45}"/>`;
  }).join('');
  return `<svg viewBox="0 0 200 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="100" cy="102" rx="84" ry="5" fill="${navy}" opacity="0.10"/>
    <rect x="28" y="8" width="94" height="90" rx="4" fill="#FFFFFF" stroke="${c}" stroke-width="2.4"/>
    <rect x="58" y="4" width="34" height="9" rx="3" fill="${c}"/>
    ${rows}
    <circle cx="154" cy="62" r="29" fill="#FFFFFF" stroke="${navy}" stroke-width="3"/>
    <rect x="148" y="25" width="12" height="7" rx="2" fill="${navy}"/>
    <path d="M154 62 L154 38 A24 24 0 0 1 174.8 74 Z" fill="${gold}" opacity="0.9"/>
    <circle cx="154" cy="62" r="24" fill="none" stroke="${navy}" stroke-width="1" stroke-dasharray="1.5 4.78" opacity="0.6"/>
    <line x1="154" y1="62" x2="154" y2="44" stroke="${navy}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="154" cy="62" r="3.2" fill="${navy}"/>
  </svg>`;
}
const P2_HABIT_ICONS = {
  timer: `<svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2M9.5 2.8h5M19 6.5l-1.5 1.5"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>`,
  voice: `<svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4.5" height="7" rx="1.8"/><rect x="16.5" y="13" width="4.5" height="7" rx="1.8"/></svg>`,
  repeat: `<svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.6L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.6L20 16"/><path d="M20 20.5V16h-4.5"/></svg>`,
};

function renderPage2CopyrightMethod() {
  const c = runningChrome(2, '<b>How to Use This Book</b>', 'Method &amp; Imprint');
  const navy = P.navy;
  const gold = '#E5B246';
  const fallbackTitles = [
    `Part 1 — Visual Pages & Full-Page Maps (Pages 6–${L.part2Start - 1})`,
    `Part 2 — ${EXAMINED_TOPICS.length} Facing Active Recall Spreads (Pages ${L.part2Start}–${L.part2End})`,
    `Part 3 — ${EXPECTED_QUIZ_QS} Quiz Questions & Exam Practice (Pages ${L.quizStart}–${L.orgEnd})`,
  ];
  const defaultBullets = [
    [`<b>${EXAMINED_TOPICS.length}</b> colour topic pages + Key Terms`, 'Full-page maps beside the notes', 'QR codes for lessons &amp; quick story audio', 'Laws, treaties &amp; Who&rsquo;s Who portraits'],
    ['Cover the left-hand <b>Recall Key</b>', 'Write <b>3 facts</b> per pillar from memory', 'Or scan the <b>Audio QR</b> &amp; say it aloud', 'Uncover, then fix gaps in <b>green pen</b>'],
    [`<b>${EXPECTED_QUIZ_QS}</b> quiz questions + Answer Key`, 'A full mock exam paper', 'Colour-annotated Grade 8–9 models', 'A fillable timeline to finish the course'],
  ];
  const verbs = ['Read', 'Recall', 'Test'];
  const tips = CFG.p2Tips || [
    'Read one topic, then turn straight to its Recall spread.',
    'Blank pillars are not failures &mdash; they show what to revise next.',
    'Log every quiz score, then re-test your weakest topic first.',
  ];
  const arts = [p2ArtRead, p2ArtRecall, p2ArtTest];
  const chevron = `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M4.2 2.2 L8 6 L4.2 9.8" fill="none" stroke="${navy}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const steps = [0, 1, 2].map((i) => {
    const kt = P.kt[i + 1];
    const rawTitle = CFG.p2Steps?.[i]?.[0] || fallbackTitles[i];
    const pages = (rawTitle.match(/\(Pages?\s+([^)]+)\)/) || [])[1] || '';
    const sub = rawTitle.replace(/^Part\s*\d+\s*[—–-]\s*/, '').replace(/\s*\(Pages?\s+[^)]+\)\s*$/, '');
    const bullets = CFG.p2StepBullets?.[i] || defaultBullets[i];
    return `
          <div class="p2x-step" style="--c:var(--kt${i + 1});--w:var(--kt${i + 1}-w);--b:var(--kt${i + 1}-b);">
            <div class="p2x-hd">
              <div class="p2x-num">${i + 1}</div>
              <div><div class="p2x-verb">${verbs[i].toUpperCase()}</div>${pages ? `<span class="p2x-pp">Part ${i + 1} &middot; Pages ${esc(pages)}</span>` : ''}</div>
            </div>
            <div class="p2x-art">${arts[i](kt.main, navy, gold)}</div>
            <div class="p2x-body">
              <div class="p2x-sub">${esc(sub)}</div>
              <ul class="p2x-list">${bullets.map((b) => `<li>${String(b).replace(/\((pp?\.)\s*([^)]+)\)/g, '<span class="nw">($1&nbsp;$2)</span>').replace(/Grade (\d+–\d+)/g, '<span class="nw">Grade $1</span>')}</li>`).join('')}</ul>
              <div class="p2x-tip">${tips[i]}</div>
            </div>
          </div>`;
  });

  const habits = [
    { ico: 'timer', c: 'var(--kt1)', w: 'var(--kt1-w)', b: 'var(--kt1-b)', h: '15-Minute Bursts', p: 'One topic page + its Recall spread beats an hour of re-reading.' },
    { ico: 'link', c: 'var(--kt2)', w: 'var(--kt2-w)', b: 'var(--kt2-b)', h: 'Link, Don&rsquo;t List', p: 'Dates alone earn few marks. Always add &ldquo;this led to&hellip;&rdquo;.' },
    { ico: 'voice', c: 'var(--kt3)', w: 'var(--kt3-w)', b: 'var(--kt3-b)', h: 'Say It Out Loud', p: 'Scan the Audio QR and speak each pillar before you write.' },
    { ico: 'repeat', c: 'var(--gold)', w: 'var(--gold-wash)', b: '#E6D3A3', h: 'Re-Test in 3 Days', p: 'Note your top missed fact. Test it again three days later.' },
  ];

  const rules = CFG.p2Rules || [
    ['1. Name Exact Actors', 'Say <i>Irgun</i>, <i>Nasser&rsquo;s government</i>, <i>Likud</i>, <i>PFLP</i>, or <i>Hamas</i> &mdash; never &ldquo;all Arabs&rdquo; or &ldquo;all Israelis&rdquo;.'],
    ['2. Attribute Both Views', 'Explain <i>why</i> perspectives differed (e.g. <i>War of Independence / al-Nakba</i>) without taking sides.'],
    ['3. Strictly 1945–1995', 'Exam questions start in 1945 and stop at Oslo II / Rabin&rsquo;s death (Nov 1995). Skip current news.'],
  ];
  const impartial = CFG.p2ImprintImpartial === false || CFG.p2ImprintImpartial === ''
    ? ''
    : `<p class="full">${CFG.p2ImprintImpartial || '<b>Statutory Impartiality Notice:</b> Written in strict compliance with Sections 406 and 407 of the Education Act 1996 and DfE <i>Political impartiality in schools</i> guidance (updated March 2025). Israeli, Palestinian, Arab state, British, US, and UN perspectives are presented factually and calmly.'}</p>`;

  return `
  <section class="page verso cf-page" data-page="2" data-kind="copyright" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">How to Use This Book &middot; One Simple Routine</div>
        <h1>Three Steps That Lock Facts Into Memory</h1>
        <div class="vh-q">Revise visually, practise active recall (often called &lsquo;blurting&rsquo; in schools), and test with ${EXPECTED_QUIZ_QS} rapid questions.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>3</b><span>READ &middot; RECALL &middot; TEST</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner p2x-inner">
        <div class="p2x-journey">
          ${steps[0]}
          <div class="p2x-arrow"><span>${chevron}</span></div>
          ${steps[1]}
          <div class="p2x-arrow"><span>${chevron}</span></div>
          ${steps[2]}
        </div>

        <div>
          <div class="p2x-lbl"><b>Four Habits That Make It Stick</b><i></i><small>Use these every week</small></div>
          <div class="p2x-habits">
            ${habits.map((h) => `<div class="p2x-habit" style="--c:${h.c};--w:${h.w};--b:${h.b};">
              <div class="p2x-habit-top"><div class="p2x-hico">${P2_HABIT_ICONS[h.ico]}</div><h4>${h.h}</h4></div>
              <p>${h.p}</p>
            </div>`).join('')}
          </div>
        </div>

        <div class="p2x-rules">
          <div class="p2x-rules-hd"><b>${esc(CFG.p2RulesHeading || 'Three Golden Rules for Calm, Impartial GCSE Writing')}</b><span>Check before every answer</span></div>
          <div class="p2x-rules-grid">
            ${rules.map(([h, txt], i) => `<div class="p2x-rule"><div class="p2x-rule-n">${i + 1}</div><div><h5>${esc(String(h).replace(/^\s*\d+\.\s*/, ''))}</h5><p>${txt}</p></div></div>`).join('')}
          </div>
        </div>

        <div class="p2x-imprint">
          <p>${ARGS.author ? `<b>Written by ${esc(ARGS.author)}</b> &middot; ` : ''}<b>Published by HistoryStep</b> (historystep.co.uk &middot; contact@historystep.co.uk). First Full-Colour Edition, 2027. Edition ID: <b>${esc(CFG.editionId)}</b>. Format: 8.5 &times; 11 in (215.9 &times; 279.4 mm), Standard Colour, ${TOTAL_PAGES} pages. ${ARGS.author ? `&copy; 2027 ${esc(ARGS.author)}, trading as HistoryStep. ${esc(ARGS.author)} asserts the moral right to be identified as the author of this work (CDPA 1988).` : '&copy; 2027 HistoryStep. All original text, layouts, quizzes, and GIS cartography reserved.'} Printed via Amazon KDP.</p>
          <p>${CFG.p2ImprintBoard || '<b>Independent Publication Notice (UK TMA 1994 s.11(2)(c)):</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 2 Period Study, Option P5 (1HI0/P5), 2026+ revised specification (55 mins, 32 marks, split Q1a/b 4+4m, 0 SPaG). Independent study guide; not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.'}</p>
          ${impartial}
          <p class="full"><b>Commercial Asset Clearance:</b> Every photo, portrait, and GIS map is commercially cleared (PD, US Gov 17 U.S.C. &sect;105, UK Crown PD, CC0, CC BY 4.0, or HistoryStep Natural Earth IP &mdash; zero AI artwork, zero external raster maps). Full credits on <b>p. ${L.provPg}</b>.</p>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

function renderPage3Contents() {
  const c = runningChrome(3, '<b>Contents &amp; Specification Checklist</b>', 'Master Book Map');
  const sc = CFG.specChecklist;
  if (!sc || !Array.isArray(sc.groups) || !sc.groups.length) {
    throw new Error(`Missing CFG.specChecklist for unit ${CFG.unitId} — required for Option 1-swap p. 3.`);
  }
  const topicIndexMap = new Map(EXAMINED_TOPICS.map((t, idx) => [t.id, idx]));
  const densityCls = sc.groups.length >= 5 ? ' med-rag' : sc.groups.length === 4 ? ' kt4-rag' : '';

  const formatPageAndRecall = (topicIds, extraRef) => {
    if (!Array.isArray(topicIds) || !topicIds.length) {
      throw new Error(`specChecklist row missing topicIds in unit ${CFG.unitId}`);
    }
    const revPgs = [];
    const blIdxs = [];
    for (const id of topicIds) {
      const rp = TOPIC_REV_PG.get(id);
      const ti = topicIndexMap.get(id);
      if (rp === undefined || ti === undefined) {
        throw new Error(`specChecklist unknown topicId "${id}" in unit ${CFG.unitId}`);
      }
      revPgs.push(rp);
      blIdxs.push(ti);
    }
    const minRev = Math.min(...revPgs);
    const maxRev = Math.max(...revPgs);
    const pgLabel = minRev === maxRev ? `p.&nbsp;${minRev}` : `pp.&nbsp;${minRev}–${maxRev}`;
    const minBl = L.part2Start + Math.min(...blIdxs) * 2;
    const maxBl = L.part2Start + Math.max(...blIdxs) * 2 + 1;
    const rLabel = `R&nbsp;${minBl}–${maxBl}`;
    return { pgLabel, rLabel, extra: extraRef ? ` (${esc(extraRef)})` : '' };
  };

  const ragCircles = `<span class="rag-circles"><span class="rag-c r">R</span><span class="rag-c a">A</span><span class="rag-c g">G</span></span>`;

  const groupsHtml = sc.groups.map((grp) => {
    const k = P.kt[grp.ktNum];
    const rowTotal = grp.clusters.reduce((sum, cl) => sum + cl.rows.length, 0);
    const w2 = k.w2 || k.wash;
    return `
      <div class="rag-card" style="--c:${k.main};--w:${k.wash};--w2:${w2};--b:${k.border};flex:${rowTotal} 1 auto;">
        <div class="rag-hd">
          <div class="rag-hd-l"><b>${esc(grp.heading)}</b><span class="rag-yr">${esc(grp.years)}</span></div>
          <span class="rag-hd-r">${esc(grp.rightMeta || `${rowTotal} Spec Points · Circle R / A / G`)}</span>
        </div>
        <div class="rag-clusters">
          ${grp.clusters.map((cl) => `
          <div class="rag-cluster${cl.alt ? ' alt' : ''}" style="flex:${cl.rows.length} 1 auto;">
            <div class="rag-sub-gutter">
              <span class="rag-code-pill">${esc(cl.code)}</span>
              <span class="rag-sub-lbl">${esc(cl.label)}</span>
            </div>
            <div class="rag-rows">
              ${cl.rows.map((r) => {
                const { pgLabel, rLabel, extra } = formatPageAndRecall(r.topicIds, r.extraRef);
                return `
              <div class="rag-item">
                <span>${esc(r.text)}${extra}</span>
                <span class="rag-pgs"><strong>${pgLabel}</strong><span class="rag-rpill">${rLabel}</span></span>
                ${ragCircles}
              </div>`;
              }).join('')}
            </div>
          </div>`).join('')}
        </div>
      </div>`;
  }).join('');

  const refStart = REF_SLOTS[0]?.pgNo;
  const refEnd = REF_SLOTS[REF_SLOTS.length - 1]?.pgNo;
  const mapBarRight = sc.mapBarRight
    || `Part 2 Recall pp.&nbsp;${L.part2DivStart ?? L.part2Start}–${L.part2End} &middot; Quizzes pp.&nbsp;${L.part3DivStart ?? L.quizStart}–${L.ansEnd} &middot; Exam pp.&nbsp;${L.examQuickMapPg}–${L.examPracticePg} &middot; Timeline pp.&nbsp;${L.orgStart}–${L.orgEnd} &middot; Reference pp.&nbsp;${refStart}–${refEnd} &middot; Back pp.&nbsp;${L.provPg}–${L.backPg}`;

  return `
  <section class="page recto cf-page${densityCls}" data-page="3" data-kind="contents" style="--c:${COVER_ACCENT};">
    <header class="vh" style="--c:${COVER_ACCENT};">
      <div class="vh-main">
        <div class="vh-kt">Master Contents &amp; Specification Checklist &middot; ${esc(sc.boardLine)}</div>
        <h1>Every Exam Point &amp; Where to Revise It</h1>
        <div class="vh-q">${esc(sc.subtitle || 'Circle R (re-read), A (practise), or G (exam-ready) — every point jumps directly to Part 1 and its Part 2 Recall spread (R).')}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>${esc(String(sc.totalPts))}</b><span>PTS &middot; R&middot;A&middot;G</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(COVER_ACCENT)}
      <div class="c-inner rag-inner">
        <div class="rag-guide">
          <span>${sc.startHereHtml || `<b>Start Here:</b> Master Timeline (<b>p.&nbsp;4</b>) &middot; Big Picture &amp; Quiz Scoreboard (<b>p.&nbsp;5</b>)${CTX_TOPIC ? ` &middot; Background Context (<b>p.&nbsp;6</b>)` : ''}.`}</span>
          <span class="rag-legend">
            <span class="dot"><span class="rag-c r">R</span>Re-read</span>
            <span class="dot"><span class="rag-c a">A</span>Practise</span>
            <span class="dot"><span class="rag-c g">G</span>Exam-ready</span>
          </span>
        </div>
        ${groupsHtml}
        <div class="book-map-bar">
          <span><b>FULL BOOK MAP:</b></span>
          <span>${mapBarRight}</span>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

function renderPage4Timeline() {
  const c = runningChrome(4, `<b>${esc(CFG.p4RunTitle || 'Master Timeline (1915–1995)')}</b>`, 'Whole Course Overview');
  const ktOfYr = CFG.p4KtOfYear || ((d) => {
    const yr = parseInt(String(d).match(/\d{4}/)[0], 10);
    return yr <= 1963 ? 1 : yr <= 1973 ? 2 : 3;
  });
  const stars = new Set(CFG.p4Stars || []);
  const half = Math.ceil(CFG.timeline.length / 2);
  const renderCol = (arr) => arr.map(([y, e, ktOverride]) => {
    const k = P.kt[ktOverride || ktOfYr(y, e)];
    const isStar = stars.has(y);
    return `<div class="p4x-ev${isStar ? ' star' : ''}" style="--c:${k.main};"><span class="p4x-dot">${isStar ? '&#9733;' : ''}</span><span class="p4x-y">${esc(y)}</span><span class="p4x-e">${esc(e)}</span></div>`;
  }).join('');
  const legend = CFG.p4Legend || [
    'KT 1 · 1945–63 (including 1915–39 context)',
    'KT 2 · 1964–73',
    'KT 3 · 1974–95',
  ];
  const legendHtml = legend.map((lbl, i) => `<span style="--c:var(--kt${i + 1});"><i></i>${esc(lbl)}</span>`).join('')
    + (stars.size ? '<span class="st"><b>&#9733;</b>Turning point</span>' : '');
  return `
  <section class="page verso cf-page" data-page="4" data-kind="timeline" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">${esc(CFG.p4Kicker || 'Chronological Spine · Background to Oslo II')}</div>
        <h1>${esc(CFG.p4Title || 'Master Timeline, 1915–1995')}</h1>
        <div class="vh-q">Follow the line down each column &mdash; the colour of each dot shows its Key Topic${stars.size ? ', and gold stars mark the big turning points' : ''}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>${CFG.timeline.length}</b><span>KEY EVENTS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner p4x-inner">
        <div class="p4x-legend">${legendHtml}</div>
        <div class="p4x-grid">
          <div class="p4x-col">${renderCol(CFG.timeline.slice(0, half))}</div>
          <div class="p4x-col">${renderCol(CFG.timeline.slice(half))}</div>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

function buildStoryRouteSvg(rc, P) {
  const k1 = P.kt[1], k2 = P.kt[2], k3 = P.kt[3];
  const cardShDef = `<defs>
    <filter id="p5CardSh" x="-6%" y="-6%" width="112%" height="118%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.2" flood-color="#0F172A" flood-opacity="0.10"/>
    </filter>
  </defs>`;
  const stopCard = (cx, y, above, color, border, date, title, sub) => {
    const w = 146, h = 72;
    const x = Math.max(8, Math.min(718 - w - 8, cx - w / 2));
    const cardY = above ? y - 20 - h : y + 20;
    const stemY1 = above ? y - 9 : y + 9;
    const stemY2 = above ? cardY + h : cardY;
    return `
    <line x1="${cx}" y1="${stemY1}" x2="${cx}" y2="${stemY2}" stroke="${color}" stroke-width="2"/>
    <g filter="url(#p5CardSh)">
      <rect x="${x}" y="${cardY}" width="${w}" height="${h}" rx="6" fill="#FFFFFF" stroke="${border}" stroke-width="1.25"/>
      <rect x="${x}" y="${cardY}" width="${w}" height="18.5" rx="5" fill="${color}"/>
      <rect x="${x}" y="${cardY + 12.5}" width="${w}" height="6" fill="${color}"/>
      <text x="${x + w / 2}" y="${cardY + 12.8}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.6" font-weight="800" fill="#FDE68A" letter-spacing="0.04em">${esc(date)}</text>
      <text x="${x + w / 2}" y="${cardY + 35}" text-anchor="middle" font-family="Lora,serif" font-size="9.8" font-weight="700" fill="#14233C">${esc(title)}</text>
      <text x="${x + w / 2}" y="${cardY + 49.5}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.0" fill="#1E293B">${esc(sub[0] || '')}</text>
      <text x="${x + w / 2}" y="${cardY + 61.5}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.0" fill="#1E293B">${esc(sub[1] || '')}</text>
    </g>
    <circle cx="${cx}" cy="${y}" r="9.5" fill="#FFFFFF" stroke="${color}" stroke-width="3.6"/>
    <circle cx="${cx}" cy="${y}" r="3.4" fill="${color}"/>`;
  };
  const xs1 = [118, 272, 426, 580];
  const xs2 = [580, 426, 272, 118];
  const xs3 = [118, 272, 426, 574];
  const trackStops = (arr, xs, y, k) => arr.map((s, idx) => stopCard(xs[idx], y, idx % 2 === 0, k.main, k.border, s[0], s[1], s[2])).join('');

  return `<svg viewBox="0 0 718 716" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;">
    ${cardShDef}
    <rect x="12" y="8" width="694" height="24" rx="5" fill="#14233C"/>
    <text x="24" y="23.5" font-family="Inter,Arial,sans-serif" font-size="7.4" font-weight="800" fill="#FDE68A" letter-spacing="0.08em">STORY ROUTE:</text>
    <circle cx="112" cy="20" r="4.5" fill="${k1.main}" stroke="#fff" stroke-width="1.2"/><text x="122" y="23.5" font-family="Inter,Arial,sans-serif" font-size="7.15" font-weight="700" fill="#FFFFFF">${esc(rc.legend[0])}</text>
    <circle cx="294" cy="20" r="4.5" fill="${k2.main}" stroke="#fff" stroke-width="1.2"/><text x="304" y="23.5" font-family="Inter,Arial,sans-serif" font-size="7.15" font-weight="700" fill="#FFFFFF">${esc(rc.legend[1])}</text>
    <circle cx="486" cy="20" r="4.5" fill="${k3.main}" stroke="#fff" stroke-width="1.2"/><text x="496" y="23.5" font-family="Inter,Arial,sans-serif" font-size="7.15" font-weight="700" fill="#FFFFFF">${esc(rc.legend[2])}</text>

    <rect x="12" y="42" width="694" height="202" rx="8" fill="${k1.wash}" opacity="0.62"/>
    <rect x="12" y="264" width="694" height="202" rx="8" fill="${k2.wash}" opacity="0.62"/>
    <rect x="12" y="486" width="694" height="202" rx="8" fill="${k3.wash}" opacity="0.62"/>

    <rect x="514" y="50" width="180" height="16" rx="8" fill="${k1.main}" opacity="0.14"/>
    <text x="604" y="60.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.7" font-weight="800" fill="${k1.main}" letter-spacing="0.055em">${esc(rc.tracks[0])}</text>
    <rect x="24" y="272" width="184" height="16" rx="8" fill="${k2.main}" opacity="0.14"/>
    <text x="116" y="282.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.7" font-weight="800" fill="${k2.main}" letter-spacing="0.055em">${esc(rc.tracks[1])}</text>
    <rect x="514" y="494" width="180" height="16" rx="8" fill="${k3.main}" opacity="0.14"/>
    <text x="604" y="504.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.7" font-weight="800" fill="${k3.main}" letter-spacing="0.055em">${esc(rc.tracks[2])}</text>

    <path d="M 38,144 L 642,144 A 42,42 0 0 1 684,186 L 684,324 A 42,42 0 0 1 642,366 L 76,366 A 42,42 0 0 0 34,408 L 34,546 A 42,42 0 0 0 76,588 L 654,588" fill="none" stroke="#CBD5E1" stroke-width="15" stroke-linecap="round"/>
    <path d="M 38,144 L 642,144 A 42,42 0 0 1 684,186 L 684,254" fill="none" stroke="${k1.main}" stroke-width="11" stroke-linecap="round"/>
    <path d="M 684,254 L 684,324 A 42,42 0 0 1 642,366 L 76,366 A 42,42 0 0 0 34,408 L 34,476" fill="none" stroke="${k2.main}" stroke-width="11" stroke-linecap="round"/>
    <path d="M 34,476 L 34,546 A 42,42 0 0 0 76,588 L 654,588" fill="none" stroke="${k3.main}" stroke-width="11" stroke-linecap="round"/>
    <path d="M 38,144 L 642,144 A 42,42 0 0 1 684,186 L 684,324 A 42,42 0 0 1 642,366 L 76,366 A 42,42 0 0 0 34,408 L 34,546 A 42,42 0 0 0 76,588 L 654,588" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.5"/>

    <g filter="url(#p5CardSh)">
      <rect x="16" y="131" width="44" height="26" rx="13" fill="#14233C" stroke="#C9932F" stroke-width="2"/>
      <text x="38" y="146.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.8" font-weight="800" fill="#FDE68A">${esc(rc.startLabel)}</text>
    </g>
    <g filter="url(#p5CardSh)">
      <rect x="638" y="572" width="66" height="32" rx="16" fill="#14233C" stroke="#C9932F" stroke-width="2.4"/>
      <text x="671" y="586" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.1" font-weight="800" fill="#FDE68A">${esc(rc.endTop)}</text>
      <text x="671" y="596.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.0" font-weight="700" fill="#FFFFFF">${esc(rc.endSub)}</text>
    </g>

    <g filter="url(#p5CardSh)">
      <rect x="442" y="242" width="266" height="24" rx="12" fill="#FFFBEB" stroke="#C9932F" stroke-width="1.4"/>
      <text x="575" y="256.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.95" font-weight="800" fill="#92400E">${esc(rc.interchange1)}</text>
    </g>
    <g filter="url(#p5CardSh)">
      <rect x="10" y="464" width="290" height="24" rx="12" fill="#FFFBEB" stroke="#C9932F" stroke-width="1.4"/>
      <text x="155" y="478.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.95" font-weight="800" fill="#92400E">${esc(rc.interchange2)}</text>
    </g>

    ${trackStops(rc.stops.slice(0, 4), xs1, 144, k1)}
    ${trackStops(rc.stops.slice(4, 8), xs2, 366, k2)}
    ${trackStops(rc.stops.slice(8, 12), xs3, 588, k3)}

    <text x="359" y="705" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="8.9" fill="#1E293B">${esc(rc.footnote)}</text>
  </svg>`;
}

function buildStoryRoute4Svg(rc, P) {
  const k1 = P.kt[1], k2 = P.kt[2], k3 = P.kt[3], k4 = P.kt[4];
  const cardW = 186;
  const cardH = 82;
  const xsL2R = [152, 359, 566];
  const xsR2L = [566, 359, 152];
  const stopCard = (cx, railY, cardY, color, border, date, title, sub) => {
    const x = cx - cardW / 2;
    return `
    <line x1="${cx}" y1="${cardY + cardH}" x2="${cx}" y2="${railY - 8}" stroke="${color}" stroke-width="2"/>
    <g filter="url(#p5CardSh4)">
      <rect x="${x}" y="${cardY}" width="${cardW}" height="${cardH}" rx="6" fill="#FFFFFF" stroke="${border}" stroke-width="1.25"/>
      <rect x="${x}" y="${cardY}" width="${cardW}" height="19" rx="5" fill="${color}"/>
      <rect x="${x}" y="${cardY + 13}" width="${cardW}" height="6" fill="${color}"/>
      <text x="${cx}" y="${cardY + 13}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.5" font-weight="800" fill="#FDE68A" letter-spacing="0.045em">${esc(date)}</text>
      <text x="${cx}" y="${cardY + 37}" text-anchor="middle" font-family="Lora,serif" font-size="10.2" font-weight="700" fill="#14233C">${esc(title)}</text>
      <text x="${cx}" y="${cardY + 53}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.65" fill="#334155">${esc(sub[0] || '')}</text>
      <text x="${cx}" y="${cardY + 67}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.65" fill="#334155">${esc(sub[1] || '')}</text>
    </g>
    <circle cx="${cx}" cy="${railY}" r="8.2" fill="#FFFFFF" stroke="${color}" stroke-width="3.2"/>
    <circle cx="${cx}" cy="${railY}" r="2.9" fill="${color}"/>`;
  };
  const trackRow = (stops, xs, railY, cardY, k) => stops.map((s, i) => stopCard(xs[i], railY, cardY, k.main, k.border, s[0], s[1], s[2])).join('');
  return `<svg viewBox="0 0 718 716" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;">
    <defs>
      <filter id="p5CardSh4" x="-6%" y="-6%" width="112%" height="118%">
        <feDropShadow dx="0" dy="1.6" stdDeviation="2.0" flood-color="#0F172A" flood-opacity="0.10"/>
      </filter>
    </defs>
    <rect x="12" y="6" width="694" height="24" rx="5" fill="#14233C"/>
    <text x="24" y="21.5" font-family="Inter,Arial,sans-serif" font-size="7.2" font-weight="800" fill="#FDE68A" letter-spacing="0.07em">4 KEY TOPICS:</text>
    <circle cx="116" cy="18" r="4.2" fill="${k1.main}" stroke="#fff" stroke-width="1"/><text x="124" y="21.5" font-family="Inter,Arial,sans-serif" font-size="6.95" font-weight="700" fill="#FFFFFF">${esc(rc.legend[0])}</text>
    <circle cx="264" cy="18" r="4.2" fill="${k2.main}" stroke="#fff" stroke-width="1"/><text x="272" y="21.5" font-family="Inter,Arial,sans-serif" font-size="6.95" font-weight="700" fill="#FFFFFF">${esc(rc.legend[1])}</text>
    <circle cx="408" cy="18" r="4.2" fill="${k3.main}" stroke="#fff" stroke-width="1"/><text x="416" y="21.5" font-family="Inter,Arial,sans-serif" font-size="6.95" font-weight="700" fill="#FFFFFF">${esc(rc.legend[2])}</text>
    <circle cx="556" cy="18" r="4.2" fill="${k4.main}" stroke="#fff" stroke-width="1"/><text x="564" y="21.5" font-family="Inter,Arial,sans-serif" font-size="6.95" font-weight="700" fill="#FFFFFF">${esc(rc.legend[3])}</text>

    <rect x="12" y="40" width="694" height="146" rx="8" fill="${k1.wash}" opacity="0.72"/>
    <rect x="12" y="204" width="694" height="146" rx="8" fill="${k2.wash}" opacity="0.72"/>
    <rect x="12" y="368" width="694" height="146" rx="8" fill="${k3.wash}" opacity="0.72"/>
    <rect x="12" y="532" width="694" height="146" rx="8" fill="${k4.wash}" opacity="0.72"/>

    <text x="64" y="50.5" font-family="Inter,Arial,sans-serif" font-size="6.5" font-weight="800" fill="${k1.main}" letter-spacing="0.06em">${esc(rc.tracks[0])}</text>
    <text x="654" y="214.5" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="6.5" font-weight="800" fill="${k2.main}" letter-spacing="0.06em">${esc(rc.tracks[1])}</text>
    <text x="64" y="378.5" font-family="Inter,Arial,sans-serif" font-size="6.5" font-weight="800" fill="${k3.main}" letter-spacing="0.06em">${esc(rc.tracks[2])}</text>
    <text x="654" y="542.5" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="6.5" font-weight="800" fill="${k4.main}" letter-spacing="0.06em">${esc(rc.tracks[3])}</text>

    <path d="M 38,158 L 652,158 A 34,34 0 0 1 686,192 L 686,288 A 34,34 0 0 1 652,322 L 66,322 A 34,34 0 0 0 32,356 L 32,452 A 34,34 0 0 0 66,486 L 652,486 A 34,34 0 0 1 686,520 L 686,616 A 34,34 0 0 1 652,650 L 42,650" fill="none" stroke="#CBD5E1" stroke-width="13" stroke-linecap="round"/>
    <path d="M 38,158 L 652,158 A 34,34 0 0 1 686,192 L 686,238" fill="none" stroke="${k1.main}" stroke-width="9.5" stroke-linecap="round"/>
    <path d="M 686,238 L 686,288 A 34,34 0 0 1 652,322 L 66,322 A 34,34 0 0 0 32,356 L 32,402" fill="none" stroke="${k2.main}" stroke-width="9.5" stroke-linecap="round"/>
    <path d="M 32,402 L 32,452 A 34,34 0 0 0 66,486 L 652,486 A 34,34 0 0 1 686,520 L 686,566" fill="none" stroke="${k3.main}" stroke-width="9.5" stroke-linecap="round"/>
    <path d="M 686,566 L 686,616 A 34,34 0 0 1 652,650 L 42,650" fill="none" stroke="${k4.main}" stroke-width="9.5" stroke-linecap="round"/>
    <path d="M 38,158 L 652,158 A 34,34 0 0 1 686,192 L 686,288 A 34,34 0 0 1 652,322 L 66,322 A 34,34 0 0 0 32,356 L 32,452 A 34,34 0 0 0 66,486 L 652,486 A 34,34 0 0 1 686,520 L 686,616 A 34,34 0 0 1 652,650 L 42,650" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity="0.45"/>

    <rect x="424" y="187" width="236" height="16" rx="8" fill="#FFFBEB" stroke="#C9932F" stroke-width="1.15"/>
    <text x="542" y="197.6" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.4" font-weight="800" fill="#92400E">${esc(rc.interchanges[0])}</text>
    <rect x="58" y="351" width="256" height="16" rx="8" fill="#FFFBEB" stroke="#C9932F" stroke-width="1.15"/>
    <text x="186" y="361.6" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.4" font-weight="800" fill="#92400E">${esc(rc.interchanges[1])}</text>
    <rect x="410" y="515" width="250" height="16" rx="8" fill="#FFFBEB" stroke="#C9932F" stroke-width="1.15"/>
    <text x="535" y="525.6" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.4" font-weight="800" fill="#92400E">${esc(rc.interchanges[2])}</text>

    <g filter="url(#p5CardSh4)">
      <rect x="14" y="146" width="42" height="24" rx="12" fill="#14233C" stroke="#C9932F" stroke-width="1.8"/>
      <text x="35" y="160.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.7" font-weight="800" fill="#FDE68A">${esc(rc.startLabel)}</text>
    </g>
    <g filter="url(#p5CardSh4)">
      <rect x="14" y="635" width="58" height="30" rx="15" fill="#14233C" stroke="#C9932F" stroke-width="2.1"/>
      <text x="43" y="648.4" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.8" font-weight="800" fill="#FDE68A">${esc(rc.endTop)}</text>
      <text x="43" y="658.2" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="5.6" font-weight="700" fill="#FFFFFF">${esc(rc.endSub)}</text>
    </g>

    ${trackRow(rc.stops.slice(0, 3), xsL2R, 158, 56, k1)}
    ${trackRow(rc.stops.slice(3, 6), xsR2L, 322, 220, k2)}
    ${trackRow(rc.stops.slice(6, 9), xsL2R, 486, 384, k3)}
    ${trackRow(rc.stops.slice(9, 12), xsR2L, 650, 548, k4)}

    <text x="359" y="704" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="8.0" fill="#475569">${esc(rc.footnote)}</text>
  </svg>`;
}

function buildFiveEraMindMapSvg(mm, P) {
  const eraPetal = (x, y, w, h, { color, wash, border, title, dates, pages, change, limit }) => `
  <g filter="url(#p5MmSh)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#FFFFFF" stroke="${border}" stroke-width="1.3"/>
    <path d="M${x},${y + 7} Q${x},${y} ${x + 7},${y} L${x + w - 7},${y} Q${x + w},${y} ${x + w},${y + 7} L${x + w},${y + 26} L${x},${y + 26} Z" fill="${color}"/>
    <text x="${x + 10}" y="${y + 16.5}" font-family="Inter,Arial,sans-serif" font-size="8.0" font-weight="800" fill="#FFFFFF" letter-spacing="0.03em">${esc(title)}</text>
    <text x="${x + w - 9}" y="${y + 16.5}" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="6.9" font-weight="700" fill="#FDE68A">${esc(dates)} · ${esc(pages)}</text>

    <rect x="${x + 8}" y="${y + 34}" width="${w > 280 ? (w - 22) * 0.56 : w - 16}" height="${w > 280 ? h - 42 : Math.round((h - 48) * 0.58)}" rx="5" fill="${wash}" stroke="${border}" stroke-width="0.9"/>
    <text x="${x + 16}" y="${y + 46.5}" font-family="Inter,Arial,sans-serif" font-size="6.8" font-weight="800" fill="${color}" letter-spacing="0.06em">KEY CHANGES &amp; FEATURES</text>
    ${change.map((ln, i) => `
      <circle cx="${x + 17}" cy="${y + (w > 280 ? 59 : 55.0) + i * (w > 280 ? 17.5 : 11.4)}" r="1.9" fill="${color}"/>
      <text x="${x + 23}" y="${y + (w > 280 ? 61.8 : 57.8) + i * (w > 280 ? 17.5 : 11.4)}" font-family="Inter,Arial,sans-serif" font-size="${w > 280 ? '7.55' : '7.25'}" font-weight="500" fill="#1E293B">${esc(ln)}</text>`).join('')}

    ${(() => {
      const lx = w > 280 ? x + 8 + (w - 22) * 0.56 + 6 : x + 8;
      const ly = w > 280 ? y + 34 : y + 34 + Math.round((h - 48) * 0.58) + 5;
      const lw = w > 280 ? (w - 22) * 0.44 : w - 16;
      const lh = w > 280 ? h - 42 : Math.round((h - 48) * 0.42);
      return `
      <rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="5" fill="#FFFBEB" stroke="#D97706" stroke-width="1.15" stroke-dasharray="4,2.5"/>
      <text x="${lx + 8}" y="${ly + 13}" font-family="Inter,Arial,sans-serif" font-size="6.7" font-weight="800" fill="#B45309" letter-spacing="0.06em">LIMITS &amp; CONTINUITY</text>
      ${limit.map((ln, i) => `
        <circle cx="${lx + 9}" cy="${ly + 23.0 + i * (w > 280 ? 17 : 12.2)}" r="1.8" fill="#D97706"/>
        <text x="${lx + 15}" y="${ly + 25.8 + i * (w > 280 ? 17 : 12.2)}" font-family="Inter,Arial,sans-serif" font-size="7.2" fill="#334155">${esc(ln)}</text>`).join('')}`;
    })()}
  </g>`;

  const e1 = mm.eras[0], e2 = mm.eras[1], e3 = mm.eras[2], e4 = mm.eras[3];
  const wf = mm.bottomAnchor;
  return `<svg viewBox="0 0 718 716" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;">
    <defs>
      <filter id="p5MmSh" x="-6%" y="-6%" width="112%" height="118%">
        <feDropShadow dx="0" dy="1.8" stdDeviation="2.2" flood-color="#0F172A" flood-opacity="0.10"/>
      </filter>
      <filter id="p5HubSh" x="-12%" y="-12%" width="124%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0F172A" flood-opacity="0.22"/>
      </filter>
      <marker id="p5GoldArr" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M0 1.2 L8.8 5 L0 8.8 Z" fill="#C9932F"/>
      </marker>
    </defs>

    <path d="M 284,284 C 245,235 205,212 178,180" fill="none" stroke="${P.kt[1].main}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 434,284 C 473,235 513,212 540,180" fill="none" stroke="${P.kt[2].main}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 263,324 L 238,324" fill="none" stroke="${P.kt[3].main}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 455,324 L 480,324" fill="none" stroke="${P.kt[4].main}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 359,372 C 359,412 359,438 359,468" fill="none" stroke="${P.kt[5].main}" stroke-width="6.5" stroke-linecap="round"/>

    <path d="M 346,96 L 372,96" fill="none" stroke="#C9932F" stroke-width="2.6" marker-end="url(#p5GoldArr)"/>
    <path d="M 540,182 L 540,218" fill="none" stroke="#C9932F" stroke-width="2.4" marker-end="url(#p5GoldArr)"/>
    <path d="M 178,220 L 178,184" fill="none" stroke="#C9932F" stroke-width="2" stroke-dasharray="4,2.5"/>
    <g filter="url(#p5MmSh)">
      <rect x="255" y="206" width="208" height="22" rx="11" fill="#FFFBEB" stroke="#C9932F" stroke-width="1.25"/>
      <text x="359" y="220.2" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.1" font-weight="800" fill="#92400E">${esc(mm.topLink)}</text>
    </g>
    <g filter="url(#p5MmSh)">
      <rect x="236" y="422" width="246" height="22" rx="11" fill="#FFFBEB" stroke="#C9932F" stroke-width="1.25"/>
      <text x="359" y="436.2" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.1" font-weight="800" fill="#92400E">${esc(mm.bottomLink)}</text>
    </g>

    ${eraPetal(10, 10, 332, 168, { color: P.kt[1].main, wash: P.kt[1].wash, border: P.kt[1].border, ...e1 })}
    ${eraPetal(376, 10, 332, 168, { color: P.kt[2].main, wash: P.kt[2].wash, border: P.kt[2].border, ...e2 })}
    ${eraPetal(10, 224, 228, 200, { color: P.kt[3].main, wash: P.kt[3].wash, border: P.kt[3].border, ...e3 })}
    ${eraPetal(480, 224, 228, 200, { color: P.kt[4].main, wash: P.kt[4].wash, border: P.kt[4].border, ...e4 })}

    <g filter="url(#p5HubSh)">
      <rect x="263" y="276" width="192" height="96" rx="48" fill="#14233C" stroke="#C9932F" stroke-width="3"/>
      <rect x="270" y="283" width="178" height="82" rx="41" fill="none" stroke="#F6CF78" stroke-width="1" stroke-dasharray="3.5,2.5" opacity="0.75"/>
      <text x="359" y="303" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.2" font-weight="800" fill="#F6CF78" letter-spacing="0.14em">BIG-PICTURE MIND MAP</text>
      <text x="359" y="324" text-anchor="middle" font-family="Lora,serif" font-size="15.0" font-weight="700" fill="#FFFFFF">${esc(mm.hubTitle)}</text>
      <text x="359" y="342" text-anchor="middle" font-family="Cinzel,serif" font-size="11.2" font-weight="700" fill="#FDE68A" letter-spacing="0.06em">${formatCircaHtml(mm.hubDates).replace('<span class="circa-c">c</span>', '<tspan font-family="Lora,serif" font-style="italic" font-size="10.2" letter-spacing="0">c</tspan>')}</text>
      <text x="359" y="356" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.9" font-weight="600" fill="#CBD5E1">${esc(mm.hubSub)}</text>
    </g>

    <g filter="url(#p5MmSh)">
      <rect x="10" y="468" width="698" height="148" rx="7" fill="#FFFFFF" stroke="${P.kt[5].border}" stroke-width="1.35"/>
      <path d="M10,475 Q10,468 17,468 L701,468 Q708,468 708,475 L708,494 L10,494 Z" fill="${P.kt[5].main}"/>
      <text x="22" y="484.5" font-family="Inter,Arial,sans-serif" font-size="8.2" font-weight="800" fill="#FFFFFF" letter-spacing="0.04em">${esc(wf.header)}</text>
      <text x="696" y="484.5" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="7.4" font-weight="700" fill="#FDE68A">${esc(wf.pages)}</text>
      ${wf.boxes.map((bx, i) => {
        const bxX = [20, 195, 370, 545][i];
        const bxW = i === 3 ? 153 : 166;
        const isWarn = i === 3;
        return `
      <rect x="${bxX}" y="504" width="${bxW}" height="101" rx="5" fill="${isWarn ? '#FFFBEB' : P.kt[5].wash}" stroke="${isWarn ? '#D97706' : P.kt[5].border}"${isWarn ? ' stroke-width="1.2" stroke-dasharray="4,2.5"' : ''}/>
      <text x="${bxX + 10}" y="519" font-family="Inter,Arial,sans-serif" font-size="7.25" font-weight="800" fill="${isWarn ? '#B45309' : P.kt[5].main}">${esc(bx.title)}</text>
      ${bx.bullets.map((ln, j) => `<text x="${bxX + 10}" y="${535 + j * 15}" font-family="Inter,Arial,sans-serif" font-size="7.35" fill="${isWarn ? '#334155' : '#1E293B'}">▸ ${esc(ln)}</text>`).join('')}
      <text x="${bxX + 10}" y="596" font-family="Inter,Arial,sans-serif" font-size="6.9" font-weight="700" fill="${isWarn ? '#B45309' : P.kt[5].main}">${esc(bx.foot)}</text>`;
      }).join('')}
    </g>

    <g filter="url(#p5MmSh)">
      <rect x="10" y="630" width="698" height="74" rx="7" fill="#14233C"/>
      <rect x="10" y="630" width="5" height="74" rx="2" fill="#C9932F"/>
      <text x="28" y="647" font-family="Inter,Arial,sans-serif" font-size="7.35" font-weight="800" fill="#FDE68A" letter-spacing="0.095em">${esc(mm.factorsHeader)}</text>
      ${mm.factors.map((fc, i) => {
        const fx = [28, 198, 368, 538][i];
        const fw = i === 3 ? 154 : 160;
        return `
      <rect x="${fx}" y="656" width="${fw}" height="36" rx="5" fill="${fc.color}"/>
      <text x="${fx + fw / 2}" y="671.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="7.4" font-weight="800" fill="#FFFFFF">${esc(fc.title)}</text>
      <text x="${fx + fw / 2}" y="683.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="6.6" fill="${fc.subColor}">${esc(fc.sub)}</text>`;
      }).join('')}
    </g>
  </svg>`;
}

async function renderPage5Roadmap() {
  const ktNums = [...new Set(EXAMINED_TOPICS.map((t) => t.ktNum))].sort((a, b) => a - b);
  const isDense = ktNums.length > 3;
  const hasStoryRoute = Boolean(CFG.p5StoryRoute);
  const hasStoryRoute4 = Boolean(CFG.p5StoryRoute4);
  const hasMindMap = Boolean(CFG.p5MindMap);
  const hdrAccent = hasMindMap ? COVER_ACCENT : (hasStoryRoute4 ? COVER_ACCENT : P.navy);
  const c = runningChrome(5, '<b>Big Picture &amp; Quiz Scoreboard</b>', (hasStoryRoute || hasStoryRoute4) ? '12 Key Stops' : (hasMindMap ? '5 Eras · 1 Map' : `${ktNums.length} ${isDense ? 'Eras' : 'Key Topics'}`), hdrAccent);
  const trailerQrHtml = UNIT_OVERTURE_TOUR_ID
    ? `<div class="vh-qr"><div class="vh-qr-svg">${await makeQrSvg(`https://historystep.co.uk/?unit=${encodeURIComponent(CFG.unitId)}&tour=${encodeURIComponent(UNIT_OVERTURE_TOUR_ID)}`, P.navy, 'p5-unit-trailer')}</div><span>${esc(CFG.unitId === 'weimar_nazi_germany' ? 'UNIT OVERVIEW' : 'UNIT TRAILER')}</span></div>`
    : '';

  let stageHtml = '';
  let kickerTxt = 'Big-Picture Overview · Turning Points, Continuity & Score Tracker';
  let pillBig = String(ktNums.length);
  let pillSub = isDense ? 'ERAS' : 'KEY TOPICS';
  if (hasStoryRoute) {
    stageHtml = `<div class="viz-stage">${buildStoryRouteSvg(CFG.p5StoryRoute, P)}</div>`;
    kickerTxt = CFG.p5StoryRoute.kicker || 'Big-Picture Story Route · 12 Key Stops';
    pillBig = '12';
    pillSub = 'KEY STOPS';
  } else if (hasStoryRoute4) {
    stageHtml = `<div class="viz-stage">${buildStoryRoute4Svg(CFG.p5StoryRoute4, P)}</div>`;
    kickerTxt = CFG.p5StoryRoute4.kicker || 'Big-Picture Story Route · 12 Key Stops';
    pillBig = '12';
    pillSub = 'KEY STOPS';
  } else if (hasMindMap) {
    stageHtml = `<div class="viz-stage">${buildFiveEraMindMapSvg(CFG.p5MindMap, P)}</div>`;
    kickerTxt = CFG.p5MindMap.kicker || 'Big-Picture Mind Map · 5 Connected Eras & 4 Factors';
    pillBig = '5';
    pillSub = 'ERAS · 1 MAP';
  } else {
    const topicIndexMap = new Map(EXAMINED_TOPICS.map((t, idx) => [t.id, idx]));
    const cardsHtml = ktNums.map((n) => {
      const k = P.kt[n];
      const list = EXAMINED_TOPICS.filter((t) => t.ktNum === n);
      const revPgs = list.map((t) => TOPIC_REV_PG.get(t.id));
      const minRev = Math.min(...revPgs);
      const maxRev = Math.max(...revPgs);
      const firstIdx = topicIndexMap.get(list[0].id);
      const lastIdx = topicIndexMap.get(list[list.length - 1].id);
      const blL = L.part2Start + firstIdx * 2;
      const blR = L.part2Start + lastIdx * 2 + 1;
      const rangeMeta = `Part 1 pp. ${minRev}–${maxRev} · Recall pp. ${blL}–${blR}`;
      const leftLbl = isDense ? 'Key Turning Points &amp; Breakthroughs' : 'Key Turning Points';
      const rightLbl = isDense ? 'Continuity &amp; Limits' : 'Persisting Tensions &amp; Continuity';
      const takeawayHtml = !isDense && k.takeaway
        ? `<div class="bp-takeaway"><b>Big-Picture Takeaway:</b>${esc(k.takeaway)}</div>`
        : '';
      return `
      <div class="bp-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
        <div class="bp-hd">
          <div class="bp-hd-l"><b>${esc(k.title)}</b></div>
          <span class="bp-hd-r">${esc(rangeMeta)}</span>
        </div>
        <div class="bp-grid">
          <div class="bp-col-l">
            <span class="bp-lbl">${leftLbl}</span>
            <p class="bp-txt">${esc(k.turningPoint)}</p>
          </div>
          <div class="bp-col-r">
            <span class="bp-lbl">${rightLbl}</span>
            <p class="bp-txt">${esc(k.continuity)}</p>
          </div>
        </div>
        ${takeawayHtml}
      </div>`;
    }).join('');
    stageHtml = `<div class="bp-list${isDense ? ' dense-5' : ''}">${cardsHtml}</div>`;
  }

  const sbHtml = Array.isArray(CFG.quizScoreboard) && CFG.quizScoreboard.length === 4
    ? CFG.quizScoreboard.map(([lbl, col]) => `<div class="score-cell" style="--c:${col};"><span>${esc(lbl)}</span><b>___ / 20</b></div>`).join('')
    : `
        <div class="score-cell" style="--c:var(--kt1);"><span>Key Topic 1 (pp. ${L.quizStart}–${L.quizStart + 1})</span><b>___ / 20</b></div>
        <div class="score-cell" style="--c:var(--kt2);"><span>Key Topic 2 (pp. ${L.quizStart + 2}–${L.quizStart + 3})</span><b>___ / 20</b></div>
        <div class="score-cell" style="--c:var(--kt3);"><span>Key Topic 3 (pp. ${L.quizStart + 4}–${L.quizStart + 5})</span><b>___ / 20</b></div>
        <div class="score-cell" style="--c:var(--navy);"><span>Mixed Round (pp. ${L.quizStart + 6}–${L.quizEnd})</span><b>___ / 20</b></div>`;

  const barLeft = CFG.p5BarLeft || '<b>PAPER 2P AT A GLANCE (2026+):</b> 55 mins &middot; 32 marks &middot; 20% of GCSE &middot; <b style="color:#fff;">Zero Sources &middot; Zero SPaG</b>';
  const barRight = CFG.p5BarRight || 'Q1a/b (4+4m) &middot; Q2 (8m) &middot; Q3 (2&times;8m)';

  return `
  <section class="page recto cf-page" data-page="5" data-kind="roadmap" style="--c:${hdrAccent};">
    <header class="vh" style="--c:${hdrAccent};">
      <div class="vh-main">
        <div class="vh-kt">${esc(kickerTxt)}</div>
        <h1>${esc(CFG.p5Title || '50 Years at a Glance: Turning Points & Continuity')}</h1>
        <div class="vh-q">${esc(CFG.p5Subtitle || 'See the whole story before zooming into individual pages — then log your 80-question quiz scores below.')}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>${pillBig}</b><span>${esc(pillSub)}</span></div>
        ${trailerQrHtml}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(hdrAccent)}
      <div class="c-inner bp-inner">
        ${stageHtml}
        <div class="exam-bar">
          <span>${barLeft}</span>
          <span class="right">${barRight}</span>
        </div>
        <div class="toc2-sb">
          <div class="toc2-sb-hd">
            <b>My ${EXPECTED_QUIZ_QS}-Question Quiz Scoreboard</b>
            <span>Log scores from pp. ${L.quizStart}&ndash;${L.quizEnd} (mark on pp. ${L.ansStart}&ndash;${L.ansEnd}) <em>Total: ___ / ${EXPECTED_QUIZ_QS}</em></span>
          </div>
          <div class="score-grid-4">${sbHtml}</div>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

// Helper for CTX (p. 6) and 15 Examined Visual Revision Pages (interleaved w/ 7 Full-Page Maps!)
// v5 EDITORIAL LAYOUT: unboxed masthead + enquiry standfirst, flow ribbon, auto-balanced 2-column body
// (3 movable sidebar blocks), and a full-width "Competing Perspectives + Verdict" band at natural height.
function splitSectionHeading(h) {
  const m = String(h || '').match(/^\s*(\d+)\s*·\s*(.+?)\s+—\s+(.+)$/);
  if (m) return `<span class="n">${esc(m[1])}</span><span class="d">${esc(m[2])}</span><span class="t">${md(m[3])}</span>`;
  const m2 = String(h || '').match(/^\s*(\d+)\s*·\s*(.+)$/);
  if (m2) return `<span class="n">${esc(m2[1])}</span><span class="t">${md(m2[2])}</span>`;
  return `<span class="t">${md(h)}</span>`;
}

async function renderVisualTopicPage(t, pgNo, opts = {}) {
  const isCtx = Boolean(opts.isCtx);
  const blurtL = opts.blurtL || null;
  const blurtR = blurtL ? blurtL + 1 : null;
  const recap = rapidRecap.lessons.find((l) => l.id === t.id) || (isCtx ? { hookQuestion: t.hookQuestion, judgement: t.judgement } : null);
  if (!recap) throw new Error(`Missing rapid_recap entry for topic id="${t.id}"`);
  const povLabels = CFG.perspectiveLabels?.[t.id];
  if (!Array.isArray(povLabels) || povLabels.length !== 2) throw new Error(`Missing perspectiveLabels for topic id="${t.id}"`);
  const k = isCtx
    ? { main: '#475569', wash: '#f1f5f9', border: '#cbd5e1', title: 'Background Reading · Before the Examined Course' }
    : P.kt[t.ktNum];
  const sideCls = sideClsOf(pgNo);

  const flowCols = IS_THEME_C
    ? t.flow.map(() => '1fr').join(' ')
    : t.flow.map(() => '1fr').join(' 18px ');
  const flowHtml = IS_THEME_C
    ? t.flow.map((f) => `<div class="vf-st"><div class="k">${esc(f.k)}</div><div class="t">${md(f.t)}</div></div>`).join('')
    : t.flow.map((f, i) => `${i ? '<div class="vf-ar">&rarr;</div>' : ''}<div class="vf-st"><div class="k">${esc(f.k)}</div><div class="t">${md(f.t)}</div></div>`).join('');
  const secsHtml = t.sections.map((s) => `<div class="vr-sec"><h2>${splitSectionHeading(s.h)}</h2><ul>${s.b.map((b) => `<li>${md(b)}</li>`).join('')}</ul></div>`).join('');

  // 3 movable sidebar blocks — the in-browser balancer places each in whichever column leaves the least whitespace.
  const sigHtml = `<div class="vb vb-sig" data-mv="sig"><div class="vb-lbl">Why It Matters &middot; Links</div><ul>${t.sig.map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>`;
  const figsHtml = `<div class="vb vb-figs" data-mv="figs"><div class="vb-lbl">Key Figures</div><div class="vb-dl">${t.figures.map(([n, r]) => `<div><b>${esc(n)}</b> &mdash; ${esc(r)}</div>`).join('')}</div></div>`;
  const termsHtml = `<div class="vb vb-terms" data-mv="terms"><div class="vb-lbl">Key Terms</div><div class="vb-dl">${t.terms.map(([tm, d]) => `<div><b>${esc(tm)}:</b> ${esc(d)}</div>`).join('')}</div></div>`;

  // 1 UNCROPPED HERO PHOTO — OR readable translated primary-source document card (zero object-fit: cover!)
  let heroHtml = '';
  if (t.docCard) {
    const dc = t.docCard;
    const heroQr = dc.qrAssetSrc ? await makeSourceQrHtml(dc.qrAssetSrc, { topicId: t.id, idSuffix: `hero-${t.id}`, label: 'AUDIO' }) : '';
    heroHtml = `<figure class="vr-fig">
      <div class="hs-doc-card" style="--c:${k.main};--w:${k.wash};">
        <div class="hs-dc-tag">${esc(dc.tag)}</div>
        <p class="hs-dc-q">${dc.quoteHtml}</p>
        <div class="hs-dc-foot">${dc.footer}</div>
      </div>
      <figcaption${heroQr ? ' class="has-qr"' : ''}><div>${md(dc.cap)}</div>${heroQr}</figcaption>
    </figure>`;
  } else {
    const hero = t.imgs[0];
    const { uri, ratio } = await loadImageUri(hero.src, { maxWidth: 1000, maxHeight: 1100, pageNo: pgNo, role: `${t.ktCode} Hero Visual`, cropBox: hero.cropBox || null });
    const isTall = ratio > 1.05;
    const heroQr = await makeSourceQrHtml(hero.src, { topicId: t.id, idSuffix: `hero-${t.id}`, label: 'AUDIO' });
    const isSplit = Boolean(heroQr) ? ratio >= 0.95 : ratio >= 1.15;
    heroHtml = `<figure class="vr-fig${isSplit ? ' is-split' : ''}">
      <div class="im-box"><img class="${isTall ? 'hero-tall' : 'hero-wide'}" src="${uri}" alt="${esc(stripTags(hero.cap))}"></div>
      <figcaption${heroQr ? ' class="has-qr"' : ''}><div>${md(hero.cap)}</div>${heroQr}</figcaption>
    </figure>`;
  }

  const statsHtml = `<div class="vr-stats">${t.stats.map(([v, lb]) => `<div class="vr-stat"><div class="v">${esc(v)}</div><div class="l">${esc(lb)}</div></div>`).join('')}</div>`;

  const mapDirLbl = t.mapRef
    ? (t.mapRef.page < pgNo
      ? `&larr; See ${t.mapRef.isFocus ? 'focus' : 'map'} &middot; p. ${t.mapRef.page}`
      : `${t.mapRef.page === pgNo + 1 && pgNo % 2 === 0 ? 'Opposite page' : 'Next page'} &rarr; p. ${t.mapRef.page}`)
    : '';
  const mapLinkHtml = t.mapRef
    ? `<div class="vr-maplink"><span class="ml-k">${t.mapRef.isFocus ? 'Visual focus' : 'Full-page map'}</span><span class="ml-p">${mapDirLbl}</span><span class="ml-t">${esc(t.mapRef.label)}</span></div>`
    : '';

  const jd = recap.judgement || {};
  const bandHtml = `<section class="vj">
    <div class="vj-head"><b>Competing Perspectives</b><span>Two readings of the same events &mdash; weigh both before you judge</span></div>
    <div class="vj-col a"><h4>${esc(povLabels[0])}</h4><ul>${t.pov[0].map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>
    <div class="vj-col b"><h4>${esc(povLabels[1])}</h4><ul>${t.pov[1].map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>
    <div class="vj-v">
      <div class="vv-k">&#9733; ${esc(jd.badge || 'Verdict')}</div>
      <div class="vv-h">${esc(CFG.applyRecapPatchesToVerdict && Array.isArray(CFG.recapPatches) ? CFG.recapPatches.reduce((a, [re, rep]) => a.replace(re, rep), String(jd.headline || recap.hookQuestion)) : (jd.headline || recap.hookQuestion))}</div>
      ${jd.sub ? `<div class="vv-s">${esc(CFG.applyRecapPatchesToVerdict && Array.isArray(CFG.recapPatches) ? CFG.recapPatches.reduce((a, [re, rep]) => a.replace(re, rep), String(jd.sub)) : jd.sub)}</div>` : ''}
      ${jd.counter ? `<div class="vv-c"><b>Or argue:</b> ${esc(CFG.applyRecapPatchesToVerdict && Array.isArray(CFG.recapPatches) ? CFG.recapPatches.reduce((a, [re, rep]) => a.replace(re, rep), String(jd.counter)) : jd.counter)}</div>` : ''}
    </div>
  </section>`;

  const ctxBoxCopy = CFG.ctxBannerHtml || `<b>Background Context Only &mdash; Not Examined Directly</b>
        <span>Edexcel Paper 2P exam questions start in <b>1945</b>. Read this page once to understand why Jewish and Arab claims collided before 1945 &mdash; there is no separate recall spread for 1915–39.</span>`;
  let ctxBannerHtml = '';
  if (isCtx) {
    const ctxQr = CFG.ctxHasQr === false ? '' : await makeQrSvg(`https://historystep.co.uk/${CFG.slug}/?recap=${encodeURIComponent(t.id)}`, P.navy, `ctx-${t.id}`);
    ctxBannerHtml = ctxQr
      ? `<div class="ctx-banner"><div>${ctxBoxCopy}</div><div class="ctx-qr">${ctxQr}<small>AUDIO QR</small></div></div>`
      : `<div class="ctx-banner" style="grid-template-columns:1fr;"><div>${ctxBoxCopy}</div></div>`;
  }

  if (IS_THEME_C) {
    const resolvedWebId = Object.prototype.hasOwnProperty.call(t, 'webLessonId') ? t.webLessonId : t.id;
    const lessonQrHtml = await makeLessonQrHtml(resolvedWebId, { idSuffix: t.id, label: t.webLessonId === '' ? 'UNIT HUB' : undefined });
    const quickStoryQrHtml = isCtx ? '' : await makeQuickStoryQrHtml(resolvedWebId, { idSuffix: t.id });
    const useWarmStep3 = t.ktNum > 2 || /^#(?:1[dDeE]4|1[eE]3)/i.test(String(k.main || ''));
    const stepThemes = [
      { cap: '#64748B', capTxt: '#FFFFFF', bg: '#F8FAFC', bdr: '#CBD5E1' },
      { cap: k.main, capTxt: '#FFFFFF', bg: k.wash, bdr: k.border },
      { cap: useWarmStep3 ? '#B45309' : '#1E3A8A', capTxt: '#FFFFFF', bg: useWarmStep3 ? '#FDF4F0' : '#EFF6FF', bdr: useWarmStep3 ? '#F0C7B5' : '#BFDBFE' },
      { cap: '#14233C', capTxt: '#FDE68A', bg: k.wash, bdr: '#14233C' },
    ];
    const chainArrow = `<div class="vf-ch-arr" aria-hidden="true"><svg viewBox="0 0 12 12" width="10" height="10"><path d="M2 1.5 L10.5 6 L2 10.5 Z" fill="${esc(k.main)}"/></svg></div>`;
    const chainHtml = `<div class="vf-chain">${t.flow.map((f, i) => {
      const st = stepThemes[i % stepThemes.length];
      return `${i ? chainArrow : ''}<div class="vf-ch-card" style="background:${st.bg};border-color:${st.bdr};"><div class="vf-ch-cap" style="background:${st.cap};color:${st.capTxt};">${i + 1} &middot; ${esc(f.k)}</div><div class="vf-ch-body"><span>${md(f.t)}</span></div></div>`;
    }).join('')}</div>`;

    const sigV5 = `<div class="vb vb-sig v5d-sig" data-mv="sig"><div class="vb-lbl v5d-sig-lbl">${THEME_C_ICONS.link}<span>Exam Link &middot; Why It Matters</span></div><ul>${t.sig.map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>`;
    const monoBgs = ['#14233C', k.main, '#1E3A8A'];
    const figPlural = CFG.keyFiguresNoun || (CFG.unitId === 'edexcel_medicine' ? 'Pioneers' : 'Figures');
    const figsV5 = `<div class="vb vb-figs v5d-figs" data-mv="figs"><div class="kf-hdr"><span class="kf-pill">KEY FIGURES</span><span class="kf-sub">${t.figures.length} Named ${t.figures.length === 1 ? 'Figure' : esc(figPlural)}</span></div><div class="kf-list">${t.figures.map(([n, r], fi) => `<div class="kf-row"><span class="kf-mono" style="background:${monoBgs[fi % monoBgs.length]};">${esc(figureInitials(n))}</span><span class="kf-txt"><strong>${esc(n)}</strong> &mdash; ${esc(r)}</span></div>`).join('')}</div></div>`;
    const termsV5 = `<div class="vb vb-terms v5c-kt" data-mv="terms"><div class="kt-hdr"><span class="kt-pill">KEY TERMS</span><span class="kt-sub">${t.terms.length} Exam Terms</span></div><div class="vb-dl kt-grid2">${t.terms.map(([tm, d]) => `<div><strong>${esc(tm)}:</strong> ${esc(d)}</div>`).join('')}</div></div>`;

    const [vjHeadTitle, vjHeadSub] = typeof CFG.getPerspectivesHeader === 'function'
      ? CFG.getPerspectivesHeader(t)
      : ['Competing Perspectives', 'Two readings of the same events — weigh both before you judge'];

    const bandV5 = `<section class="vj">
    <div class="vj-debate">
      <div class="vj-head"><b>${esc(vjHeadTitle)}</b><span>${esc(vjHeadSub)}</span></div>
      <div class="vj-col a"><h4>${esc(povLabels[0])}</h4><ul>${t.pov[0].map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>
      <div class="vj-mid" aria-hidden="true"><div class="vj-beam-dot">VS</div><div class="vj-fulcrum-dash"></div></div>
      <div class="vj-col b"><h4>${esc(povLabels[1])}</h4><ul>${t.pov[1].map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>
    </div>
    <div class="vj-to-v" aria-hidden="true"><svg viewBox="0 0 10 14" width="8" height="11"><path d="M1.5 1.5 L8.5 7 L1.5 12.5 Z" fill="#14233C"/></svg></div>
    <div class="vj-v">
      <div class="vv-k">&#9733; EXAM VERDICT &bull; ${esc(String(jd.badge || 'Verdict').replace(/^Verdict\s*[•·]\s*/i, ''))}</div>
      <div class="vv-h">${esc(CFG.applyRecapPatchesToVerdict && Array.isArray(CFG.recapPatches) ? CFG.recapPatches.reduce((a, [re, rep]) => a.replace(re, rep), String(jd.headline || recap.hookQuestion)) : (jd.headline || recap.hookQuestion))}</div>
      ${jd.sub ? `<div class="vv-s">${esc(CFG.applyRecapPatchesToVerdict && Array.isArray(CFG.recapPatches) ? CFG.recapPatches.reduce((a, [re, rep]) => a.replace(re, rep), String(jd.sub)) : jd.sub)}</div>` : ''}
      ${jd.counter ? `<div class="vv-c"><b>Or argue:</b> ${esc(CFG.applyRecapPatchesToVerdict && Array.isArray(CFG.recapPatches) ? CFG.recapPatches.reduce((a, [re, rep]) => a.replace(re, rep), String(jd.counter)) : jd.counter)}</div>` : ''}
    </div>
  </section>`;

    const studioColours = [k.main, '#B45309', '#1E3A8A'];
    const studioHtml = Array.isArray(t.studio) && t.studio.length === 3
      ? `<div class="v5c-studio st-mode-b">
          <div class="st-hdr">
            <span class="st-hdr-l">Active Revision Studio &middot; Try on Scrap Paper</span>
            <span class="st-hdr-r">Keep Part 1 clean &middot; Write in Part 2 (pp. ${L.part2Start}&ndash;${L.part2End})</span>
          </div>
          <div class="st-grid">
            ${t.studio.map(([tag, icoKey, stTitle, stBody, stCue], si) => `
            <div class="st-card" style="--sc:${studioColours[si % 3]};">
              <div class="st-top-b"><span class="st-ico">${THEME_C_ICONS[icoKey] || THEME_C_ICONS.pencil}</span><span class="st-tag-b">${esc(tag)}</span></div>
              <div class="st-title">${esc(stTitle)}</div>
              <div class="st-body">${md(stBody)}</div>
              <div class="st-cue">${md(stCue)}</div>
            </div>`).join('')}
          </div>
        </div>`
      : '';

    return `
    <section class="page ${sideCls} vr-page" data-page="${pgNo}" data-kind="visual-rev" data-topic="${esc(t.id)}" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <header class="vh">
        <div class="vh-main">
          <div class="vh-kt">${esc(k.title)}</div>
          <h1>${esc(t.title)}</h1>
          <div class="vh-q">${esc(recap.hookQuestion)}</div>
        </div>
        <div class="vh-hub">
          <div class="vh-num-pill"><b>${isCtx ? 'CTX' : esc(t.ktCode.replace(/^KT\s*/i, ''))}</b><span>${esc(t.dates)}</span></div>
          ${lessonQrHtml}${quickStoryQrHtml}
        </div>
      </header>
      <div class="c-body-wrap">
        ${edgeStripHtml()}
        <div class="c-inner">
          ${ctxBannerHtml}
          ${chainHtml}
          <div class="vr-main">
            <div class="vr-col-l" data-fit="12.6">${secsHtml}${termsV5}</div>
            <div class="vr-col-r">${heroHtml}${statsHtml}${sigV5}${figsV5}${mapLinkHtml}</div>
          </div>
          ${bandV5}
          ${studioHtml}
          <footer class="run-foot">
            <span>${isCtx ? esc(CFG.ctxFootLabel || 'Background Context (1915–1939)') : `Part 1 Visual Revision &middot; ${esc(t.ktCode)}`}</span>
            <span class="rf-link">${isCtx ? `Examined course starts on p. ${FIRST_TOPIC_PG} &rarr;` : `Recall spread: pp. ${blurtL}–${blurtR} &rarr;`}</span>
            <span class="rf-pg">Page ${pgNo} of ${TOTAL_PAGES}</span>
          </footer>
        </div>
      </div>
    </section>`;
  }

  return `
  <section class="page ${sideCls} vr-page" data-page="${pgNo}" data-kind="visual-rev" data-topic="${esc(t.id)}" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
    <header class="vh">
      <div class="vh-num${isCtx ? ' ctx' : ''}">${isCtx ? 'Context' : esc(t.ktCode.replace(/^KT\s*/i, ''))}</div>
      <div class="vh-main">
        <div class="vh-kt">${esc(k.title)}</div>
        <h1>${esc(t.title)}</h1>
        <div class="vh-q">${esc(recap.hookQuestion)}</div>
      </div>
      <div class="vh-dt">${esc(t.dates)}</div>
    </header>
    ${ctxBannerHtml}
    <div class="vf" style="grid-template-columns:${flowCols};">${flowHtml}</div>
    <div class="vr-main">
      <div class="vr-col-l" data-fit="13.8">${secsHtml}${sigHtml}</div>
      <div class="vr-col-r">${heroHtml}${statsHtml}${figsHtml}${termsHtml}${mapLinkHtml}</div>
    </div>
    ${bandHtml}
    <footer class="run-foot">
      <span>${isCtx ? esc(CFG.ctxFootLabel || 'Background Context (1915–1939)') : `Part 1 Visual Revision &middot; ${esc(t.ktCode)}`}</span>
      <span class="rf-link">${isCtx ? `Examined course starts on p. ${FIRST_TOPIC_PG} &rarr;` : `Recall spread: pp. ${blurtL}–${blurtR} &rarr;`}</span>
      <span class="rf-pg">Page ${pgNo} of ${TOTAL_PAGES}</span>
    </footer>
  </section>`;
}

async function renderAtlasMapPage(m, pgNo) {
  const k = P.kt[m.ktNum];
  const backPg = m.backPg || (m.topicId ? TOPIC_REV_PG.get(m.topicId) : pgNo - 1);
  const backLbl = m.backLabel || `p. ${backPg}`;
  const isFacing = pgNo % 2 === 1 && backPg === pgNo - 1;
  if (m.rotatedFullPage) {
    const sideCls = sideClsOf(pgNo);
    const hasLeg = Array.isArray(m.htmlLegend) && m.htmlLegend.length > 0;
    const hasTake = Boolean(m.takeaway && m.rotatedShowMeta !== false && (hasLeg || m.rotatedShowMeta === true));
    const hasMeta = hasLeg || hasTake;
    const { uri } = await loadImageUri(m.src, {
      maxWidth: 2200,
      maxHeight: 1500,
      density: 280,
      pageNo: pgNo,
      role: `Atlas Map ${m.num}: ${m.title}`,
    });
    const cols = hasLeg ? Math.min(4, m.htmlLegend.length <= 3 ? m.htmlLegend.length : (m.htmlLegend.length === 4 ? 4 : 3)) : 0;
    const legHtml = hasLeg
      ? `<div class="rot-key" style="grid-template-columns:repeat(${cols}, 1fr);">${m.htmlLegend.map(([sw, title, sub]) => `<div class="rot-key-item"><div class="rot-key-sw">${sw}</div><div class="rot-key-tx"><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>`).join('')}</div>`
      : '';
    const takeHtml = hasTake ? `<div class="rot-take"><b>Exam Key Takeaway:</b> ${esc(m.takeaway)}</div>` : '';
    const inner = hasMeta
      ? `<div class="rot-img-wrap"><img src="${uri}" alt="${esc(m.title)}"></div>${legHtml}${takeHtml}`
      : `<img src="${uri}" alt="${esc(m.title)}">`;
    return `
    <section class="page ${sideCls} rot-map-page" data-page="${pgNo}" data-kind="atlas-map" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${edgeStripHtml()}
      <div class="rot-stage"><div class="rot-box${hasMeta ? ' rot-has-meta' : ''}">${inner}</div></div>
      <div class="rot-foot">
        <span><b>↻ Turn book 90° clockwise</b> to read full-page ${esc(m.shortLabel || m.title)} &nbsp;&middot;&nbsp; &larr; Notes: ${esc(backLbl)}</span>
        <span class="rf-pg">Page ${pgNo} of ${TOTAL_PAGES}</span>
      </div>
    </section>`;
  }
  const c = runningChrome(
    pgNo,
    `<b style="color:${k.main};">${esc(m.badge)}</b> &middot; ${isFacing ? 'Companion Spread' : 'Part 1 Atlas'}`,
    `&larr; Notes: ${esc(backLbl)}`,
    k.main,
  );
  const { uri } = await loadImageUri(m.src, {
    maxWidth: 1600,
    maxHeight: 1900,
    density: 260,
    pageNo: pgNo,
    role: `Atlas Map ${m.num}: ${m.title}`,
  });

  if (m.companion) {
    const comp = m.companion;
    const { uri: photoUri } = await loadImageUri(comp.photo.src, {
      maxWidth: 1000,
      maxHeight: 700,
      pageNo: pgNo,
      role: `Atlas Map ${m.num} Companion Photo`,
      cropBox: comp.photo.cropBox || null,
    });
    const compQr = await makeSourceQrHtml(comp.photo.src, { topicId: m.topicId, idSuffix: `map-${m.num}`, label: 'AUDIO' });
    const stepsHtml = (comp.steps || []).map(([dt, txt]) => `<div class="atlas-step"><b>${esc(dt)}</b><span>${md(txt)}</span></div>`).join('');
    const pinsHtml = (comp.pins || []).map((p) => `<li>${md(p)}</li>`).join('');
    const htmlKey = Array.isArray(m.htmlLegend) && m.htmlLegend.length
      ? `<div class="atlas-key">${m.htmlLegend.map(([sw, title, sub]) => `<div class="atlas-key-item"><div class="atlas-key-sw">${sw}</div><div class="atlas-key-tx"><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>`).join('')}${m.htmlLegend.length === 5 ? `<div class="atlas-key-badge"><b>Map Key · Map ${m.num}</b><span>Original HistoryStep GIS cartography</span></div>` : ''}</div>`
      : '';
    const hasStrip = Array.isArray(comp.strip) && comp.strip.length > 0;
    const stripHtml = hasStrip
      ? `<div class="atlas-strip" style="grid-template-columns:repeat(${comp.strip.length}, 1fr);">${comp.strip.map(([hd, bd, col]) => `<div class="atlas-strip-item" style="--c:${col || k.main};"><b>${esc(hd)}</b><span>${md(bd)}</span></div>`).join('')}</div>`
      : '';
    const notesInner = comp.table
      ? `<div class="atlas-tbl-wrap">${comp.table.title ? `<div class="atlas-tbl-title">${esc(comp.table.title)}</div>` : ''}<table class="atlas-tbl"><thead><tr>${comp.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${comp.table.rows.map((r) => `<tr>${r.map((cell) => `<td>${md(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${comp.pins?.length ? `<div class="atlas-pins"><h4>${esc(comp.pinsTitle || 'Key Map Locations to Read')}</h4><ul>${pinsHtml}</ul></div>` : ''}`
      : `${stepsHtml ? `<div class="atlas-steps">${stepsHtml}</div>` : ''}${pinsHtml ? `<div class="atlas-pins"><h4>${esc(comp.pinsTitle || 'Key Map Locations to Read')}</h4><ul>${pinsHtml}</ul></div>` : ''}`;
    return `
    <section class="page ${c.sideCls}" data-page="${pgNo}" data-kind="atlas-map" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${edgeStripHtml()}
      ${c.hdr}
      <div class="page-body">
        <figure class="atlas-land-fig">
          <img src="${uri}" alt="${esc(m.title)}">
        </figure>
        ${htmlKey}
        ${stripHtml}
        <div class="atlas-comp${hasStrip ? ' atlas-has-strip' : ''}">
          <figure class="atlas-photo">
            <img src="${photoUri}" alt="${esc(stripTags(comp.photo.cap))}">
            <figcaption${compQr ? ' class="has-qr"' : ''}><div>${md(comp.photo.cap)}</div>${compQr}</figcaption>
          </figure>
          <div class="atlas-notes">
            ${notesInner}
          </div>
        </div>
        ${comp.quickCheck ? `<div class="atlas-quick"><div><b>Spot on the Map:</b> ${esc(comp.quickCheck[0])}</div><div><b>Exam Trap:</b> ${esc(comp.quickCheck[1])}</div></div>` : ''}
        <div class="atlas-take" style="margin-top:auto;"><b>Exam Key Takeaway:</b> ${esc(m.takeaway)}</div>
      </div>
      ${c.ftr}
    </section>`;
  }

  return `
  <section class="page ${c.sideCls}" data-page="${pgNo}" data-kind="atlas-map" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
    ${edgeStripHtml()}
    ${c.hdr}
    <div class="page-body">
      <figure class="atlas-fig">
        <img src="${uri}" alt="${esc(m.title)}">
      </figure>
      <div class="atlas-take"><b>Exam Key Takeaway:</b> ${esc(m.takeaway)}</div>
    </div>
    ${c.ftr}
  </section>`;
}

async function renderInterleavedPart1() {
  const pages = [];
  let examIdx = 0;
  for (const slot of PART1_SLOTS) {
    if (slot.kind === 'ctx') {
      pages.push(await renderVisualTopicPage(slot.topic, slot.pgNo, { isCtx: true }));
    } else if (slot.kind === 'topic') {
      const blurtL = L.part2Start + examIdx * 2;
      examIdx++;
      pages.push(await renderVisualTopicPage(slot.topic, slot.pgNo, { blurtL }));
    } else if (slot.kind === 'map') {
      pages.push(await renderAtlasMapPage(slot.map, slot.pgNo));
    } else if (slot.kind === 'custom') {
      pages.push(await CFG.renderCustomPage(slot, slot.pgNo, {
        esc, md, loadImageUri, extractSvgRegionUri, makeQrSvg, makeSourceQrHtml, makeLessonQrHtml, findSourceTour, runningChrome, P, CFG, TOTAL_PAGES, L, TOPIC_REV_PG, MAP_PG_BY_NUM,
      }));
    }
  }
  return pages;
}

function renderTreatiesPage(pgNo) {
  const c = runningChrome(pgNo, `<b>${esc(CFG.treatiesRunTitle || 'Key Treaties & Resolutions')}</b>`, esc(CFG.treatiesRunSub || '1917–1995 Reference'));
  const legend = CFG.p4Legend || ['KT 1 · 1945–63', 'KT 2 · 1964–73', 'KT 3 · 1974–95'];
  const usedKts = [...new Set(CFG.treaties.map((t) => t[4]))].sort((a, b) => a - b);
  const ctxStyle = { main: '#475569', wash: '#F1F5F9', border: '#CBD5E1' };
  const cards = CFG.treaties.map(([a, d, what, res, ktNum]) => {
    const k = ktNum === 0 ? ctxStyle : P.kt[ktNum];
    return `<div class="trx-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="trx-top"><span class="trx-date">${esc(d)}</span><span class="trx-name">${esc(a)}</span></div>
      <div class="trx-row"><b>Decided</b><span>${esc(what)}</span></div>
      <div class="trx-row imp"><b>Impact</b><span>${esc(res)}</span></div>
    </div>`;
  }).join('');
  return `
  <section class="page ${c.sideCls} cf-page" data-page="${pgNo}" data-kind="treaties" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">${esc(CFG.treatiesKicker || 'Whole-Course Diplomatic Reference')}</div>
        <h1>${esc(CFG.treatiesHeading || '14 Essential Agreements, Treaties & UN Resolutions')}</h1>
        <div class="vh-q">${esc(CFG.treatiesSub || 'Quote exact resolution numbers and years in Paper 2P answers to move straight into Grade 7–9 precision.')}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>${CFG.treaties.length}</b><span>TO QUOTE</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner trx-inner">
        <div class="trx-legend">${usedKts.map((n) => `<span style="--c:${n === 0 ? ctxStyle.main : `var(--kt${n})`};"><i></i>${esc(n === 0 ? 'Context · 1915–39' : (legend[n - 1] || `KT ${n}`))}</span>`).join('')}</div>
        <div class="trx-grid">${cards}</div>
        <div class="trx-hook">
          ${CFG.treatiesHook || '<b>EXAM MEMORY HOOK — DON&rsquo;T MIX THESE UP:</b> <b>UN Resolution 181 (1947)</b> = Partition plan (56% / 43%). &nbsp;&middot;&nbsp; <b>UN Resolution 194 (1948)</b> = Refugee return / compensation. &nbsp;&middot;&nbsp; <b>UN Resolution 242 (1967)</b> = &ldquo;Land for peace&rdquo; (omits &ldquo;the&rdquo;). &nbsp;&middot;&nbsp; <b>UN Resolution 338 (1973)</b> = Yom Kippur ceasefire &amp; implement 242.'}
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

async function renderWhosWhoSinglePage(pIdx, pgNo) {
  const list = CFG.whosWhoPortraits.slice(pIdx * 8, pIdx * 8 + 8);
  const c = runningChrome(
    pgNo,
    CFG.whosWhoRunLeft || '<b>Colour Who&rsquo;s Who Portrait Gallery</b>',
    CFG.whosWhoRunSub?.[pIdx] || (pIdx === 0 ? 'KT 1–2 Key Figures (1–8)' : 'KT 2–3 Key Figures (9–16)'),
  );
  const cards = [];
  for (const f of list) {
    const k = P.kt[f.ktNum];
    const { uri } = await loadImageUri(f.img, {
      pageNo: pgNo,
      role: `Portrait: ${f.name}`,
      cropped: true,
      isPortrait: true,
      crop: f.crop || null,
      cropBox: f.cropBox || null,
    });
    cards.push(`
    <div class="ww-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <img src="${uri}" alt="${esc(f.name)}">
      <div class="ww-tx">
        <div class="nm">${esc(f.name)}</div>
        <div class="dt">${esc(f.role)} &middot; ${esc(f.dates)}</div>
        <ul>${f.facts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </div>`);
  }
  const heading = CFG.whosWhoTitles?.[pIdx] || (pIdx === 0 ? 'Who’s Who: Mandate, Statehood & Wars (1945–73)' : 'Who’s Who: Diplomacy, Critique & Oslo (1969–95)');
  const wwQrSvg = CFG.disableWhosWhoAudioQr
    ? ''
    : await makeQrSvg(`https://historystep.co.uk/?unit=${encodeURIComponent(CFG.unitId)}&whoswho=${pIdx + 1}`, P.navy, `whoswho-${pIdx + 1}`);
  return `
  <section class="page ${c.sideCls} cf-page wwx-page" data-page="${pgNo}" data-kind="whos-who-${pIdx + 1}" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">${esc(CFG.whosWhoKicker || '16 Key Individuals Across 1945–1995')} &middot; Gallery ${pIdx + 1} of 2</div>
        <h1>${esc(heading)}</h1>
        <div class="vh-q">Cover the bullet points beside each portrait to test yourself aloud${wwQrSvg ? ', or scan the QR to hear all 8 spoken bios' : ' before attempting Part 3 quizzes'}.</div>
      </div>
      <div class="vh-hub">
        ${wwQrSvg ? `<div class="vh-qr"><div class="vh-qr-svg">${wwQrSvg}</div><span>AUDIO BIOS</span></div>` : `<div class="vh-num-pill"><b>8</b><span>KEY PEOPLE</span></div>`}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.gold)}
      <div class="c-inner wwx-inner">
        <div class="ww-grid">${cards.join('')}</div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

async function renderRefSectionPages() {
  const out = [];
  for (const slot of REF_SLOTS) {
    if (slot.kind === 'treaties') out.push(renderTreatiesPage(slot.pgNo));
    else if (slot.kind === 'whos-who') out.push(await renderWhosWhoSinglePage(slot.pIdx, slot.pgNo));
    else if (slot.kind === 'custom') {
      out.push(await CFG.renderCustomPage(slot, slot.pgNo, {
        esc, md, loadImageUri, extractSvgRegionUri, makeQrSvg, makeSourceQrHtml, makeLessonQrHtml, findSourceTour, runningChrome, P, CFG, TOTAL_PAGES, L, TOPIC_REV_PG, MAP_PG_BY_NUM,
      }));
    }
  }
  return out;
}

function lensPromptFor(lens, topicId) {
  if (topicId && CFG.customLensPick?.[topicId]) return { colR: 'IMPACT → WHY IT MATTERED', pick: CFG.customLensPick[topicId] };
  if (lens === 'narrative') return { colR: 'LINK → WHAT IT LED TO', pick: 'Key turning point' };
  if (lens === 'consequence') return { colR: 'IMPACT → WHY IT MATTERED', pick: 'Biggest impact' };
  return { colR: 'WHY IT MATTERED / DIFFERENCE MADE', pick: 'Main factor' };
}

function miniRecallSpreadSvg(accentHex, navyHex) {
  return `<svg viewBox="0 0 210 132" xmlns="http://www.w3.org/2000/svg" style="width:186px;height:auto;display:block;">
    <rect x="6" y="8" width="198" height="114" rx="7" fill="#0D1B30" stroke="#F6CF78" stroke-width="1.3"/>
    <rect x="12" y="13" width="91" height="104" rx="3" fill="#FFFFFF"/>
    <rect x="12" y="13" width="91" height="18" rx="2" fill="${accentHex}"/>
    <text x="57" y="25" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.6" font-weight="800" fill="#FDE68A" letter-spacing="0.06em">LEFT &middot; RECALL KEY</text>
    <rect x="18" y="37" width="79" height="18" rx="3" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="0.9"/>
    <line x1="24" y1="44" x2="88" y2="44" stroke="${accentHex}" stroke-width="1.6" stroke-linecap="round"/>
    <line x1="24" y1="49" x2="76" y2="49" stroke="#64748B" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="18" y="59" width="79" height="18" rx="3" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="0.9"/>
    <line x1="24" y1="66" x2="85" y2="66" stroke="${accentHex}" stroke-width="1.6" stroke-linecap="round"/>
    <line x1="24" y1="71" x2="72" y2="71" stroke="#64748B" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="18" y="81" width="79" height="18" rx="3" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="0.9"/>
    <line x1="24" y1="88" x2="82" y2="88" stroke="${accentHex}" stroke-width="1.6" stroke-linecap="round"/>
    <line x1="24" y1="93" x2="74" y2="93" stroke="#64748B" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="26" y="102" width="63" height="11" rx="5.5" fill="${navyHex}"/>
    <text x="57.5" y="109.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.0" font-weight="800" fill="#FDE68A">COVER FIRST</text>
    <line x1="105" y1="12" x2="105" y2="118" stroke="#94A3B8" stroke-width="1.4"/>
    <rect x="107" y="13" width="91" height="104" rx="3" fill="#FFFFFF"/>
    <rect x="107" y="13" width="91" height="18" rx="2" fill="${accentHex}"/>
    <text x="152" y="25" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.6" font-weight="800" fill="#FFFFFF" letter-spacing="0.06em">RIGHT &middot; WRITE IN</text>
    <line x1="115" y1="42" x2="190" y2="42" stroke="#CBD5E1" stroke-width="1.1"/>
    <line x1="115" y1="51" x2="190" y2="51" stroke="#CBD5E1" stroke-width="1.1"/>
    <line x1="115" y1="62" x2="190" y2="62" stroke="#CBD5E1" stroke-width="1.1"/>
    <line x1="115" y1="71" x2="190" y2="71" stroke="#CBD5E1" stroke-width="1.1"/>
    <line x1="115" y1="82" x2="190" y2="82" stroke="#CBD5E1" stroke-width="1.1"/>
    <line x1="115" y1="91" x2="190" y2="91" stroke="#CBD5E1" stroke-width="1.1"/>
    <circle cx="136" cy="107" r="4.2" fill="#FEE2E2" stroke="#DC2626" stroke-width="1"/>
    <circle cx="152" cy="107" r="4.2" fill="#FEF3C7" stroke="#D97706" stroke-width="1"/>
    <circle cx="168" cy="107" r="4.2" fill="#DCFCE7" stroke="#16A34A" stroke-width="1"/>
  </svg>`;
}

function miniPart3Svg(accentHex, navyHex) {
  return `<svg viewBox="0 0 210 132" xmlns="http://www.w3.org/2000/svg" style="width:186px;height:auto;display:block;">
    <rect x="6" y="8" width="198" height="114" rx="7" fill="#0D1B30" stroke="#F6CF78" stroke-width="1.3"/>
    <rect x="14" y="16" width="84" height="98" rx="4" fill="#FFFFFF"/>
    <rect x="14" y="16" width="84" height="18" rx="3" fill="${accentHex}"/>
    <text x="56" y="28" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.4" font-weight="800" fill="#FFFFFF">80-Q RAPID QUIZ</text>
    <circle cx="26" cy="48" r="5" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.1"/>
    <path d="M23.6 48 l1.8 1.8 l3.2 -3.4" fill="none" stroke="#15803D" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="36" y1="48" x2="88" y2="48" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
    <circle cx="26" cy="65" r="5" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.1"/>
    <path d="M23.6 65 l1.8 1.8 l3.2 -3.4" fill="none" stroke="#15803D" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="36" y1="65" x2="82" y2="65" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
    <circle cx="26" cy="82" r="5" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.1"/>
    <path d="M24 80 l4 4 M28 80 l-4 4" fill="none" stroke="#B91C1C" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="36" y1="82" x2="85" y2="82" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
    <rect x="24" y="95" width="64" height="12" rx="6" fill="${navyHex}"/>
    <text x="56" y="103" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.0" font-weight="800" fill="#FDE68A">SCAN MARK &amp; FIX</text>
    <rect x="110" y="16" width="86" height="45" rx="4" fill="#FAF8F4" stroke="#F6CF78" stroke-width="1.2"/>
    <text x="153" y="33" text-anchor="middle" font-family="Lora,serif" font-size="13" font-weight="700" fill="${navyHex}">MOCK</text>
    <text x="153" y="46" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.4" font-weight="700" fill="#475569">+ GRADE 8–9 MODELS</text>
    <rect x="110" y="69" width="86" height="45" rx="4" fill="#EFF4FA" stroke="#B6CCE4" stroke-width="1.2"/>
    <text x="153" y="86" text-anchor="middle" font-family="Lora,serif" font-size="11.5" font-weight="700" fill="${navyHex}">TIMELINE</text>
    <text x="153" y="99" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.4" font-weight="700" fill="#475569">+ EXAM CLOCK</text>
  </svg>`;
}

function renderPart2DividerSpread() {
  if (!L.HAS_PART_DIVIDERS) return [];
  const leftPg = L.part2DivStart;
  const rightPg = leftPg + 1;
  const topicCount = EXAMINED_TOPICS.length;
  const ktNums = [...new Set(EXAMINED_TOPICS.map((t) => t.ktNum))].sort((a, b) => a - b);
  const densityCls = ktNums.length >= 5 ? ' dense-5' : ktNums.length === 4 ? ' dense-4' : '';
  const ktCardsHtml = ktNums.map((n) => {
    const k = P.kt[n];
    const group = EXAMINED_TOPICS.filter((t) => t.ktNum === n);
    const idxs = group.map((t) => EXAMINED_TOPICS.indexOf(t));
    const pgL = L.part2Start + Math.min(...idxs) * 2;
    const pgR = L.part2Start + Math.max(...idxs) * 2 + 1;
    const badgeShort = group[0]?.ktCode ? group[0].ktCode.replace(/\.\d+$/, '') : `KT ${n}`;
    const yrMatch = String(k.title || '').match(/\(([^)]+)\)/) || String(k.title || '').match(/(c?\d{4}\s*[–-]\s*(?:\d{2,4}|present))/i);
    const yrs = yrMatch ? yrMatch[1] : '';
    const titleClean = String(k.title || `Key Topic ${n}`).replace(/^.*?[:·]\s*/, '').replace(/\s*\([^)]+\)\s*$/, '');
    const listTxt = group.map((t) => `${t.ktCode.replace(/^KT\s*/i, '')} ${t.title.replace(/\s*\([^)]+\)$/, '')}`).join(' · ');
    return `<div class="pd-kt-card" style="--km:${k.main};--kw:${k.wash};--kb:${k.border};">
      <div class="pd-kt-badge"><b>${esc(badgeShort)}</b><span>${esc(CFG.unitId === 'edexcel_medicine' ? (n === 5 ? '1914–18' : 'Core Unit') : (yrs || 'Core Unit'))}</span></div>
      <div class="pd-kt-info"><h3>${esc(titleClean)}</h3><p>${esc(listTxt)}</p></div>
      <div class="pd-kt-pg">pp. ${pgL}–${pgR}</div>
    </div>`;
  }).join('');

  const cL = runningChrome(leftPg, '<b>Part Two · Active Recall</b>', 'Section Opener', P.kt[1].main);
  const leftHtml = `
  <section class="page ${cL.sideCls} pd-page" data-page="${leftPg}" data-kind="part-divider" style="--c:${P.kt[1].main};">
    <div class="c-edge-strip" style="background:${P.navy};"></div>
    <header class="pd-hero" style="--c:${P.kt[1].main};">
      <div class="pd-hero-wm">02</div>
      <div class="pd-hero-grid">
        <div>
          <div class="pd-kicker">Part Two &middot; Pages ${L.part2Start}–${L.part2End} &middot; Active Recall</div>
          <h1>Active Recall<span>${topicCount} Facing Key &amp; Write-In Spreads</span></h1>
          <p class="pd-hero-sub">Close Part 1. Every spread pairs a complete 1-Minute Recall Key on the left with spacious 8.5 mm write-in lines on the right — turning reading into exam-ready memory.</p>
          <div class="pd-hero-stats">
            <div class="pd-stat-pill"><b>${topicCount}</b> Facing Spreads</div>
            <div class="pd-stat-pill"><b>${topicCount}</b> Green-Pen Keys</div>
            <div class="pd-stat-pill"><b>8.5 mm</b> Ruled Lines</div>
          </div>
        </div>
        <div>${miniRecallSpreadSvg(P.kt[1].main, P.navy)}</div>
      </div>
    </header>
    <div class="pd-body">
      <div>
        <div class="pd-sec-hdr"><h2>The 10-Minute Active Recall Loop</h2><span>Repeat once per topic, twice a week</span></div>
        <div class="pd-steps">
          <div class="pd-step" style="--sc:${P.kt[1].main};"><div class="pd-step-top"><span class="pd-step-num">1</span><span class="pd-step-time">2 mins</span></div><h3>Read &amp; Prime</h3><p>Read the Left-Hand Recall Key once carefully to prime all three pillars &mdash; or play the Part 1 Quick Story QR first.</p></div>
          <div class="pd-step" style="--sc:${P.kt[2].main};"><div class="pd-step-top"><span class="pd-step-num">2</span><span class="pd-step-time">5 mins</span></div><h3>Cover &amp; Write</h3><p>Cover the left page completely. Write 3 exact dates, names, or links per pillar from memory.</p></div>
          <div class="pd-step" style="--sc:${P.kt[3].main};"><div class="pd-step-top"><span class="pd-step-num">3</span><span class="pd-step-time">2 mins</span></div><h3>Green-Pen Fix</h3><p>Uncover the Key. Tick what stuck and add every missing fact or date in a different colour pen.</p></div>
          <div class="pd-step" style="--sc:${P.navy};"><div class="pd-step-top"><span class="pd-step-num">4</span><span class="pd-step-time">1 min</span></div><h3>Log &amp; Re-Test</h3><p>Colour your R&middot;A&middot;G confidence strip and record it on the facing tracker. Re-test 3 days later.</p></div>
        </div>
      </div>
      <div>
        <div class="pd-sec-hdr"><h2>What’s Inside Part 2</h2><span>Colour-coded to match Part 1</span></div>
        <div class="pd-kt-grid${densityCls}">${ktCardsHtml}</div>
      </div>
      <div class="pd-rule-band">
        <div class="pd-rule-tag">Top-Band<br/>Habit</div>
        <p><b>Struggling to recall is the whole point.</b> Every time you pause, search your memory, and fix a gap in green pen, that exact date, ${CFG.unitId === 'gcse_cold_war' ? 'treaty' : 'law'}, or turning point sticks far better than re-highlighting Part 1. Keep Part 1 clean — do your testing here.</p>
      </div>
      ${cL.ftr}
    </div>
  </section>`;

  const rowCls = topicCount >= 16 ? ' rows-16' : topicCount >= 15 ? ' rows-15' : '';
  const buildRow = (t, i, compact = false) => {
    const k = P.kt[t.ktNum];
    const spL = L.part2Start + i * 2;
    const spR = spL + 1;
    const sep = i > 0 && EXAMINED_TOPICS[i - 1].ktNum !== t.ktNum && !compact ? ' class="kt-sep"' : '';
    const shortTitle = compact ? t.title.replace(/\s*\([^)]+\)$/, '').replace(/^Case Study:\s*/i, '') : t.title;
    const rag3 = '<span class="tr-rag-c tr-r">R</span><span class="tr-rag-c tr-a">A</span><span class="tr-rag-c tr-g">G</span>';
    if (compact) {
      return `<tr style="background:${i % 2 === 1 ? '#F8FAFC' : '#FFFFFF'};">
        <td><span class="tr-code" style="background:${k.main};">${esc(t.ktCode.replace(/^KT\s*/i, ''))}</span><span class="tr-title">${esc(shortTitle)}</span></td>
        <td class="tr-pp">${spL}–${spR}</td>
        <td class="tr-rag-cell">${rag3}</td>
        <td class="tr-rag-cell"><span class="tr-chk"></span></td>
      </tr>`;
    }
    return `<tr${sep} style="background:${i % 2 === 1 ? '#F8FAFC' : '#FFFFFF'};">
      <td><span class="tr-code" style="background:${k.main};">${esc(t.ktCode.replace(/^KT\s*/i, ''))}</span><span class="tr-title">${esc(t.title)}</span></td>
      <td class="tr-pp">pp. ${spL}–${spR}</td>
      <td class="tr-rag-cell"><span class="tr-date-line"></span>${rag3}</td>
      <td class="tr-rag-cell">${rag3}</td>
      <td class="tr-rag-cell"><span class="tr-chk"></span></td>
    </tr>`;
  };

  let trackerHtml = '';
  let gapRows = 4;
  if (topicCount > 18) {
    gapRows = 3;
    const mid = Math.ceil(topicCount / 2);
    const tbl = (slice, offset) => `<table class="tr-table compact">
      <thead><tr><th style="width:55%;">Topic</th><th class="c" style="width:15%;">Pages</th><th class="c" style="width:20%;">R/A/G</th><th class="c" style="width:10%;">Lock</th></tr></thead>
      <tbody>${slice.map((t, j) => buildRow(t, offset + j, true)).join('')}</tbody>
    </table>`;
    trackerHtml = `<div class="tr-split-grid">${tbl(EXAMINED_TOPICS.slice(0, mid), 0)}${tbl(EXAMINED_TOPICS.slice(mid), mid)}</div>`;
  } else {
    trackerHtml = `<table class="tr-table${rowCls}">
      <thead><tr><th style="width:42%;">Examined Topic</th><th class="c" style="width:11%;">Spread</th><th class="c" style="width:25%;">1st Try (Date &middot; R/A/G)</th><th class="c" style="width:13%;">3-Day Re-Test</th><th class="c" style="width:9%;">Locked</th></tr></thead>
      <tbody>${EXAMINED_TOPICS.map((t, i) => buildRow(t, i, false)).join('')}</tbody>
    </table>`;
  }

  const gapItems = Array.from({ length: gapRows }, (_, gi) => `<div class="tr-gap-row"><span class="tr-gap-num">${gi + 1}</span><div class="tr-gap-line"></div><div class="tr-gap-pg">Topic p. ___</div></div>`).join('');
  const cR = runningChrome(rightPg, '<b>Part 2 · Active Recall Tracker</b>', 'Spaced Practice Log', P.kt[1].main);
  const rightHtml = `
  <section class="page ${cR.sideCls} cf-page pd-page" data-page="${rightPg}" data-kind="part-divider" style="--c:${P.kt[1].main};">
    <header class="vh" style="--c:${P.kt[1].main};">
      <div class="vh-main">
        <div class="vh-kt">Part 2 &middot; Spaced Practice &amp; Confidence Log</div>
        <h1>My ${topicCount}-Topic Active Recall Tracker</h1>
        <div class="vh-q">Colour R, A, or G after each spread &mdash; aim for ${topicCount} Green locks before ${esc(PAPER_PRESET.label)}.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b><em class="tr-pill-blank"></em>/${topicCount}</b><span>TOPICS LOCKED</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      <div class="c-edge-strip" style="background:${P.navy};"></div>
      <div class="pd-body" >
        <div class="tr-legend">
          <span><b>How to score yourself:</b> Colour one circle after each timed attempt.</span>
          <div class="tr-rag-key">
            <span><span class="tr-rag-dot tr-r">R</span>0–4 facts</span>
            <span><span class="tr-rag-dot tr-a">A</span>5–7 facts</span>
            <span><span class="tr-rag-dot tr-g">G</span>8–9+ exact facts</span>
          </div>
        </div>
        ${trackerHtml}
        <div class="tr-gaps">
          <div class="tr-gaps-hdr">
            <b>My Top ${gapRows} Stubborn Gaps to Re-Test Before ${esc(PAPER_PRESET.label)}</b>
            <span>Write any dates, ${CFG.unitId === 'gcse_cold_war' ? 'treaties' : 'laws'}, or names you keep mixing up</span>
          </div>
          <div class="tr-gaps-body">${gapItems}</div>
        </div>
        <footer class="run-foot">
          <span>Part 2 Active Recall Tracker &middot; Start Spread 1 on pp. ${L.part2Start}–${L.part2Start + 1} &rarr;</span>
          <span class="rf-pg">Page ${rightPg} of ${TOTAL_PAGES}</span>
        </footer>
      </div>
    </div>
  </section>`;

  return [leftHtml, rightHtml];
}

function renderPart3DividerSpread(quizSections4) {
  if (!L.HAS_PART_DIVIDERS) return [];
  const leftPg = L.part3DivStart;
  const rightPg = leftPg + 1;
  const p3Accent = P.kt[3]?.main || P.navy;
  const ktColorForBadge = (b) => {
    if (CFG.quizBadgeColors && CFG.quizBadgeColors[b]) return CFG.quizBadgeColors[b];
    if (b === 'KT 1') return P.kt[1];
    if (b === 'KT 2') return P.kt[2];
    if (b === 'KT 3') return P.kt[3];
    return { main: P.navy, wash: P.ivory, border: '#cbd5e1' };
  };

  const cL = runningChrome(leftPg, '<b>Part Three · Quiz &amp; Exam Practice</b>', 'Section Opener', p3Accent);
  const leftHtml = `
  <section class="page ${cL.sideCls} pd-page" data-page="${leftPg}" data-kind="part-divider" style="--c:${p3Accent};">
    <div class="c-edge-strip" style="background:${P.navy};"></div>
    <header class="pd-hero" style="--c:${p3Accent};">
      <div class="pd-hero-wm">03</div>
      <div class="pd-hero-grid">
        <div>
          <div class="pd-kicker">Part Three &middot; Pages ${L.quizStart}–${L.orgEnd} &middot; Test &amp; Exam Masterclass</div>
          <h1>Test &amp; Exam<span>Quiz, Mock Paper, Models &amp; Timeline</span></h1>
          <p class="pd-hero-sub">Now prove it under pressure. Score all ${EXPECTED_QUIZ_QS} rapid questions, scan the new Fix-It QR for your personal revision plan, then practise real ${esc(PAPER_PRESET.label)} questions.</p>
          <div class="pd-hero-stats">
            <div class="pd-stat-pill"><b>${EXPECTED_QUIZ_QS}</b> Quiz Questions</div>
            <div class="pd-stat-pill"><b>8</b> Fix-It QR Pages</div>
            <div class="pd-stat-pill"><b>${L.orgCount}p</b> Fillable Timeline</div>
          </div>
        </div>
        <div>${miniPart3Svg(p3Accent, P.navy)}</div>
      </div>
    </header>
    <div class="pd-body">
      <div>
        <div class="pd-sec-hdr"><h2>How to Turn Quiz Scores Into Exam Marks</h2><span>Work through Part 3 in order</span></div>
        <div class="pd-steps cols-3">
          <div class="pd-step" style="--sc:${P.kt[1].main};"><div class="pd-step-top"><span class="pd-step-num">1</span><span class="pd-step-time">pp. ${L.quizStart}–${L.ansEnd}</span></div><h3>Quiz + Mark &amp; Fix QR</h3><p>Complete 10 questions from memory, then scan the top-right <b>MARK &amp; FIX</b> QR (or check pp. ${L.ansStart}–${L.ansEnd}) to pinpoint missed topics.</p></div>
          <div class="pd-step" style="--sc:${P.kt[2].main};"><div class="pd-step-top"><span class="pd-step-num">2</span><span class="pd-step-time">pp. ${L.examQuickMapPg}–${L.examEnd}</span></div><h3>Mock &amp; Grade 8–9 Models</h3><p>Read the Exam Quick-Map, write the timed mock on lined paper, and compare every paragraph against the colour-annotated models.</p></div>
          <div class="pd-step" style="--sc:${p3Accent};"><div class="pd-step-top"><span class="pd-step-num">3</span><span class="pd-step-time">pp. ${L.orgStart}–${L.orgEnd}</span></div><h3>Timeline &amp; Exam Clock</h3><p>Build the full-course causal spine in the fillable organiser using the Word Banks, then lock your final ${esc(PAPER_PRESET.label)} timings.</p></div>
        </div>
      </div>
      <div>
        <div class="pd-sec-hdr"><h2>What’s Inside Part 3</h2><span>Every page from rapid recall to exam hall</span></div>
        <div class="pd-kt-grid dense-4">
          <div class="pd-kt-card" style="--km:${P.kt[1].main};--kw:${P.kt[1].wash};--kb:${P.kt[1].border};">
            <div class="pd-kt-badge"><b>QUIZ</b><span>${EXPECTED_QUIZ_QS} Questions</span></div>
            <div class="pd-kt-info"><h3>80-Question Quick-Fire Quiz</h3><p>8 timed rounds of 10 short-answer questions — zero multiple-choice guessing. Each page carries a free <b>MARK &amp; FIX</b> QR code.</p></div>
            <div class="pd-kt-pg">pp. ${L.quizStart}–${L.quizEnd}</div>
          </div>
          <div class="pd-kt-card" style="--km:${P.navy};--kw:#F1F5F9;--kb:#CBD5E1;">
            <div class="pd-kt-badge"><b>KEY</b><span>Bold Facts</span></div>
            <div class="pd-kt-info"><h3>Compact 2-Page Answer Key</h3><p>40 mark-earning answers per page with key facts bolded for rapid green-pen checking — zero scrolling required.</p></div>
            <div class="pd-kt-pg">pp. ${L.ansStart}–${L.ansEnd}</div>
          </div>
          <div class="pd-kt-card" style="--km:${P.kt[2].main};--kw:${P.kt[2].wash};--kb:${P.kt[2].border};">
            <div class="pd-kt-badge"><b>MOCK</b><span>${esc(PAPER_PRESET.label)}</span></div>
            <div class="pd-kt-info"><h3>Exam Masterclass, Mock Paper &amp; Annotated Models</h3><p>Command-word formulas, a clean timed mock paper, colour-annotated Grade 8–9 answers, and an Examiner Upgrade Clinic.</p></div>
            <div class="pd-kt-pg">pp. ${L.examQuickMapPg}–${L.examEnd}</div>
          </div>
          <div class="pd-kt-card" style="--km:${p3Accent};--kw:${P.kt[3]?.wash || '#EFF4FA'};--kb:${P.kt[3]?.border || '#B6CCE4'};">
            <div class="pd-kt-badge"><b>SPINE</b><span>${L.orgCount} Pages</span></div>
            <div class="pd-kt-info"><h3>Fillable Visual Timeline &amp; Exam Clock</h3><p>Arrow-linked whole-course knowledge organiser with tick-off Word Banks and exact minute-by-minute exam pacing.</p></div>
            <div class="pd-kt-pg">pp. ${L.orgStart}–${L.orgEnd}</div>
          </div>
        </div>
      </div>
      <div class="pd-rule-band">
        <div class="pd-rule-tag">New &middot; Free<br/>Fix-It QR</div>
        <p><b>Scan “MARK &amp; FIX” on any quiz page</b> with a phone camera (no login, no app, zero tracking). Tap answers one at a time, mark <b>Got it</b> or <b>Missed it</b>, and instantly get a personal list of the exact <b>Part 1 &amp; Part 2 pages</b> and audio recaps to fix.</p>
      </div>
      ${cL.ftr}
    </div>
  </section>`;

  const quizRowsHtml = [];
  for (let sIdx = 0; sIdx < quizSections4.length; sIdx++) {
    const sec = quizSections4[sIdx];
    const k = ktColorForBadge(sec.badge);
    const displayBadge = (Array.isArray(CFG.quizDisplayBadges) && CFG.quizDisplayBadges[sIdx]) || (sIdx === 3 ? 'MIXED' : sec.badge);
    for (let h = 0; h < 2; h++) {
      const pgNo = L.quizStart + sIdx * 2 + h;
      const chunk = sec.questions.slice(h * 10, h * 10 + 10);
      const qS = chunk[0]?.num ?? (sIdx * 20 + h * 10 + 1);
      const qE = chunk[chunk.length - 1]?.num ?? qS + 9;
      quizRowsHtml.push(`<tr style="background:${(sIdx * 2 + h) % 2 === 1 ? '#F8FAFC' : '#FFFFFF'};">
        <td><span class="tr-code" style="background:${k.main};">${esc(displayBadge)}</span><span class="tr-title">Questions ${qS}–${qE}</span></td>
        <td class="tr-pp">p. ${pgNo}</td>
        <td class="tr-rag-cell"><span class="tr-score-line"></span><b>/ 10</b></td>
        <td class="tr-rag-cell"><span class="tr-chk"></span></td>
        <td class="tr-rag-cell"><span class="tr-score-line"></span><b>/ 10</b></td>
      </tr>`);
    }
  }

  const mockIs2p = CFG.unitId === 'edexcel_medicine' || CFG.unitId === 'weimar_nazi_germany';
  const modelStartPg = mockIs2p ? L.examPracticePg + 2 : L.examPracticePg + 1;
  const modelEndPg = CFG.unitId === 'eee' ? L.examEnd - 2 : (CFG.unitId === 'edexcel_medicine' || CFG.unitId === 'weimar_nazi_germany' ? L.examEnd : L.examEnd - 1);
  const examChecklist = CFG.unitId === 'edexcel_medicine'
    ? [
        ['Quick-Map &amp; Formulas', `p. ${L.examQuickMapPg}`, 'Read every command word &amp; trap'],
        ['Timed Mock Exam Paper', `pp. ${L.examPracticePg}–${L.examPracticePg + 1}`, 'Write blind under exam clock timing'],
        ['Grade 8–9 Annotated Models', `pp. ${modelStartPg}–${modelEndPg}`, 'Highlight where links earn top band'],
        ['Fillable Timeline &amp; Exam Clock', `pp. ${L.orgStart}–${L.orgEnd}`, 'Complete links &amp; tick every Word Bank'],
        ['Q2(b) Archive Bank &amp; 7 Factors', `p. ${L.postOrgStart}`, 'Memorise real archives for 4/4 marks'],
      ]
    : (CFG.unitId === 'weimar_nazi_germany'
      ? [
          ['Quick-Map &amp; Formulas', `p. ${L.examQuickMapPg}`, 'Read every command word &amp; trap'],
          ['Timed Mock Exam Paper', `pp. ${L.examPracticePg}–${L.examPracticePg + 1}`, 'Write blind under exam clock timing'],
          ['Grade 8–9 Models (Q1–Q3c)', `pp. ${modelStartPg}–${modelEndPg - 2}`, 'Highlight inference, cause &amp; utility'],
          ['Q3(d) 16+4 SPaG Essay Model', `pp. ${modelEndPg - 1}–${modelEndPg}`, 'Both views, HOW tone &amp; verdict'],
          ['Fillable Timeline &amp; Exam Clock', `pp. ${L.orgStart}–${L.orgEnd}`, 'Complete links &amp; tick every Word Bank'],
        ]
      : [
          ['Quick-Map &amp; Formulas', `p. ${L.examQuickMapPg}`, 'Read every command word &amp; trap'],
          ['Timed Mock Exam Paper', `p. ${L.examPracticePg}`, 'Write blind under exam clock timing'],
          ['Grade 8–9 Annotated Models', `pp. ${modelStartPg}–${modelEndPg}`, 'Highlight where links earn top band'],
          CFG.unitId === 'eee'
            ? ['Upgrade Clinic &amp; Bonus Stems', `pp. ${L.examEnd - 1}–${L.examEnd}`, 'Lift Grade 5 to 8–9 &amp; drill 6 stems']
            : ['Examiner Upgrade Clinic', `p. ${L.examEnd}`, 'Turn Grade 5 answers into Grade 8–9'],
          ['Fillable Timeline &amp; Exam Clock', `pp. ${L.orgStart}–${L.orgEnd}`, 'Complete links &amp; tick every Word Bank'],
        ]);

  const cR = runningChrome(rightPg, '<b>Part 3 · Quiz &amp; Exam Readiness Log</b>', 'Score &amp; Timing Tracker', p3Accent);
  const rightHtml = `
  <section class="page ${cR.sideCls} cf-page pd-page" data-page="${rightPg}" data-kind="part-divider" style="--c:${p3Accent};">
    <header class="vh" style="--c:${p3Accent};">
      <div class="vh-main">
        <div class="vh-kt">Part 3 &middot; Scores, Fix-It Progress &amp; Mock Prep</div>
        <h1>My Quiz, Mock &amp; Exam Readiness Log</h1>
        <div class="vh-q">Track all 8 quiz pages, tick off each Fix-It review, and copy your final total onto p. 5.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b><em class="tr-pill-blank"></em>/${EXPECTED_QUIZ_QS}</b><span>QUIZ TOTAL</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      <div class="c-edge-strip" style="background:${P.navy};"></div>
      <div class="pd-body" >
        <div>
          <div class="pd-sec-hdr"><h2>Quick-Fire Quiz Score &amp; Fix-It Tracker</h2><span>Target: 8/10+ on every round before the exam</span></div>
          <table class="tr-table rows-quiz">
            <thead><tr><th style="width:43%;">Quiz Round</th><th class="c" style="width:10%;">Page</th><th class="c" style="width:16%;">1st Score</th><th class="c" style="width:14%;">Fix-It Done</th><th class="c" style="width:17%;">Re-Test</th></tr></thead>
            <tbody>${quizRowsHtml.join('')}</tbody>
          </table>
        </div>
        <div>
          <div class="pd-sec-hdr"><h2>Exam Masterclass &amp; Timeline Checklist</h2><span>Tick each milestone as you complete it</span></div>
          <table class="tr-table rows-exam">
            <thead><tr><th style="width:39%;">Section</th><th class="c" style="width:17%;">Pages</th><th style="width:27%;">Goal</th><th class="c" style="width:9%;">Date</th><th class="c" style="width:8%;">Done</th></tr></thead>
            <tbody>${examChecklist.map(([t, pp, goal], i) => `<tr style="background:${i % 2 === 1 ? '#F8FAFC' : '#FFFFFF'};"><td><b>${t}</b></td><td class="tr-pp">${pp}</td><td style="font-size:9.1px;color:#475569;">${goal}</td><td class="tr-rag-cell"><span class="tr-date-line" style="width:30px;margin:0;"></span></td><td class="tr-rag-cell"><span class="tr-chk"></span></td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="tr-gaps">
          <div class="tr-gaps-hdr">
            <b>My Top 3 Exam-Day Priority Fixes</b>
            <span>Write the 3 weakest facts, skills, or timings to check the night before ${esc(PAPER_PRESET.label)}</span>
          </div>
          <div class="tr-gaps-body">
            <div class="tr-gap-row"><span class="tr-gap-num">1</span><div class="tr-gap-line"></div><div class="tr-gap-pg">Book p. ___</div></div>
            <div class="tr-gap-row"><span class="tr-gap-num">2</span><div class="tr-gap-line"></div><div class="tr-gap-pg">Book p. ___</div></div>
            <div class="tr-gap-row"><span class="tr-gap-num">3</span><div class="tr-gap-line"></div><div class="tr-gap-pg">Book p. ___</div></div>
          </div>
        </div>
        <footer class="run-foot">
          <span>Part 3 Readiness Log &middot; Start Quiz Page 1 on p. ${L.quizStart} &rarr;</span>
          <span class="rf-pg">Page ${rightPg} of ${TOTAL_PAGES}</span>
        </footer>
      </div>
    </div>
  </section>`;

  return [leftHtml, rightHtml];
}

// pp. 32–61 — 15 FACING SPREADS: Left = 1-Min Recall Key (V) ↔ Right = 1-Min Blurt Sheet (R)
async function renderPart2FacingSpreads() {
  const htmls = [];
  for (let i = 0; i < EXAMINED_TOPICS.length; i++) {
    const t = EXAMINED_TOPICS[i];
    let recap = rapidRecap.lessons.find((l) => l.id === t.id);
    if (!recap) throw new Error(`Missing rapid_recap entry for topic id="${t.id}"`);
    if (typeof CFG.patchRecapObject === 'function') {
      recap = CFG.patchRecapObject(structuredClone(recap), t.id) || recap;
    }
    const leftPg = L.part2Start + i * 2;   // Verso: 1-Min Recall Key
    const rightPg = leftPg + 1;  // Recto: 1-Min Blurt Sheet
    const revPg = TOPIC_REV_PG.get(t.id);
    const k = P.kt[t.ktNum];
    const qrUrl = `https://historystep.co.uk/${CFG.slug}/?recap=${encodeURIComponent(t.id)}`;
    const qrSvg = await makeQrSvg(qrUrl, P.navy, `blurt-${t.id}`);
    const lp = lensPromptFor(recap.lens, t.id);
    const jd = recap.judgement || {};
    const winIdx = Number(jd.winningNodeIndex ?? 0);

    const expandRecapDisplay = (s) => {
      let out = String(s || '')
        .replace(/60–73%/g, '~60%')
        .replace(/60 to 73%/g, 'about 60%')
        .replace(/\bPop\./g, 'Population')
        .replace(/\b(\d+)\s+wks\b/g, '$1 weeks')
        .replace(/\b(\d+)\s+yrs\b/g, '$1 years');
      if (Array.isArray(CFG.recapPatches)) {
        for (const [re, rep] of CFG.recapPatches) out = out.replace(re, rep);
      }
      out = out
        .replace(/\btoward\b/g, 'towards')
        .replace(/\bToward\b/g, 'Towards')
        .replace(/\bpercent\b/g, 'per cent')
        .replace(/\bfueling\b/g, 'fuelling')
        .replace(/\beastward\b/g, 'eastwards')
        .replace(/\bairplane\b/g, 'aircraft')
        .replace(/\bAirplane\b/g, 'Aircraft')
        .replace(/\bshrunk\b/g, 'shrank');
      return out;
    };
    // --- LEFT PAGE: 1-Min Recall Key (v5 editorial: numbered rows on white, hairline rules, zero stretched boxes) ---
    const rkRows = recap.nodes.map((n, j) => {
      const boosts = (n.boostDetails || []).slice(1, 3).map((b) => expandRecapDisplay(b?.title)).filter(Boolean);
      return `
      <div class="rk-row">
        <div class="rk-n">${j + 1}</div>
        <div class="rk-main">
          <div class="rk-h"><span class="rk-tag">${esc(n.tag)}</span><h2>${esc(expandRecapDisplay(n.headline))}</h2></div>
          <div class="rk-g">
            <div>
              <div class="rk-lbl">Key Facts</div>
              <ol class="rk-chips">${(n.chips || []).slice(0, 3).map((ch) => `<li>${esc(expandRecapDisplay(ch))}</li>`).join('')}</ol>
              ${n.spoken ? `<p class="rk-spoken">${esc(expandRecapDisplay(n.spoken))}</p>` : ''}
            </div>
            <div class="rk-link">
              <div class="rk-lbl">${esc(lp.colR)}</div>
              <p class="rk-jl">${esc(expandRecapDisplay(n.judgementLine || ''))}</p>
              ${boosts.length ? `<div class="rk-lbl rk-lbl2">Grade 8–9 Detail</div><ul class="rk-boost">${boosts.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            </div>
          </div>
        </div>
      </div>`;
    }).join('');

    const stretchA = recap.nodes[0]?.boostDetails?.[0] || {};
    const stretchB = recap.nodes[1]?.boostDetails?.[0] || recap.nodes[2]?.boostDetails?.[0] || {};
    const quickDates = t.stats.map(([v, lb]) => `<b>${esc(v)}</b> ${esc(lb)}`).join(' &nbsp;&middot;&nbsp; ');
    const nextLinkTxt = stripTags(md(t.sig[1] || t.sig[0] || '')).replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘');

    htmls.push(`
    <section class="page verso rk-page" data-page="${leftPg}" data-kind="recall-key" data-topic="${esc(t.id)}" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${edgeStripHtml()}
      <header class="bl-hdr">
        <div class="bl-l"><span class="kt-pill">${esc(t.ktCode)}</span> Part 2 &middot; 1-Min Recall Key</div>
        <div class="rk-cover">Cover this page for Active Recall &rarr;</div>
      </header>
      <div class="bl-eq" style="grid-template-columns:1fr;">
        <div>
          <div class="bl-eq-k">Green-Pen Check Sheet (${esc(t.dates)}) &middot; Full notes on p. ${revPg}</div>
          <h1>${esc(recap.hookQuestion)}</h1>
          <div class="rt">Hide this page while completing <b>p. ${rightPg}</b> opposite, then uncover to mark &amp; upgrade in green pen.</div>
        </div>
      </div>

      <div class="rk-body">
        <div class="rk-rows">${rkRows}</div>

        <div class="rk-bottom">
          <div class="rk-panel">
            <h3>&#9733; Model Verdict (Pillar ${winIdx + 1})</h3>
            <p><b>${esc(expandRecapDisplay(jd.headline || ''))}</b> &mdash; ${esc(expandRecapDisplay(jd.sub || ''))}</p>
            <p class="rk-or"><b>Or argue:</b> ${esc(expandRecapDisplay(jd.counter || ''))}</p>
          </div>
          <div class="rk-panel gold">
            <h3>Going Deeper &mdash; 2 Stretch Answers</h3>
            <p><b>1. ${esc(expandRecapDisplay(stretchA.title || ''))}:</b> ${esc(expandRecapDisplay(stretchA.link || stretchA.detail || ''))}</p>
            <p><b>2. ${esc(expandRecapDisplay(stretchB.title || ''))}:</b> ${esc(expandRecapDisplay(stretchB.link || stretchB.detail || ''))}</p>
          </div>
        </div>

        <div class="rk-link-box">
          <div>
            <h4>3 Must-Know Figures &amp; Facts</h4>
            <div>${quickDates}</div>
          </div>
          <div>
            <h4>${CFG.recallForwardHeading?.[t.id] || (i === EXAMINED_TOPICS.length - 1 ? 'Final Link (End of Exam Scope)' : 'Forward Link to Next Event')}</h4>
            <div>${CFG.recallForwardLinks?.[t.id] ? CFG.recallForwardLinks[t.id] : esc(nextLinkTxt)}</div>
          </div>
        </div>
      </div>

      <footer class="run-foot">
        <span class="rf-link">&larr; Full visual page: p. ${revPg}${t.mapRef ? (t.mapRef.isFocus ? ` &middot; Focus p. ${t.mapRef.page}` : ` &middot; Map p. ${MAP_PG_BY_NUM.get(t.mapRef.num) || t.mapRef.page}`) : ''}</span>
        <span>HistoryStep &middot; ${esc(t.ktCode)}</span>
        <span class="rf-pg">Page ${leftPg} of ${TOTAL_PAGES}</span>
      </footer>
    </section>`);

    // --- RIGHT PAGE: 1-Min Blurt Sheet (NO gap + 3 lines on Quick Exam-Link Recall!) ---
    const blRows = recap.nodes.map((n, j) => `
      <div class="bl-row">
        <div class="bl-rhead">
          <span class="bl-num">${j + 1}</span>
          <span class="bl-tag">${esc(n.tag)}</span>
          <h2>${esc(expandRecapDisplay(n.headline))}</h2>
        </div>
        <div class="bl-rgrid">
          <div>
            <div class="bl-col-lbl">KEY FACTS (WRITE OR SAY ALOUD)</div>
            <div class="bline"><span class="ln-n">1.</span></div>
            <div class="bline"><span class="ln-n">2.</span></div>
            <div class="bline"><span class="ln-n">3.</span></div>
          </div>
          <div>
            <div class="bl-col-lbl">${esc(lp.colR)}</div>
            <div class="bline"></div>
            <div class="bline"></div>
            <div class="bline"></div>
          </div>
        </div>
      </div>`).join('');

    htmls.push(`
    <section class="page recto blurt-page" data-page="${rightPg}" data-kind="blurt" data-topic="${esc(t.id)}" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      ${edgeStripHtml()}
      <header class="bl-hdr">
        <div class="bl-l"><span class="kt-pill">${esc(t.ktCode)}</span> Part 2 &middot; 1-Min Recall Sheet</div>
        <div class="bl-checks">
          <span><span class="chk-sq" style="--c:${k.main};"></span>Written</span>
          <span><span class="chk-sq" style="--c:${k.main};"></span>Green Pen</span>
          <span><span class="chk-sq" style="--c:${k.main};"></span>Out Loud</span>
        </div>
      </header>
      <div class="bl-eq">
        <div>
          <div class="bl-eq-k">${esc(t.recallHeaderTitle || CFG.coverTitle)} (${esc(t.dates)}) &middot; Check opposite on p. ${leftPg}</div>
          <h1>${esc(recap.hookQuestion)}</h1>
          <div class="rt">Cover p. ${leftPg}, recall 3 facts per pillar + link (or scan QR &amp; say aloud), then green-pen.</div>
        </div>
        <div class="bl-qr">${qrSvg}<span>1-MIN AUDIO</span></div>
      </div>

      <div class="bl-body">
        <div class="bl-rows">${blRows}</div>

        <div class="bl-bottom">
          <div class="bl-panel">
            <div class="bl-ptitle">MY VERDICT</div>
            <div class="bl-prompt">${esc(lp.pick)}:
              <span class="bl-picks">
                <span><span class="chk-sq" style="--c:${k.main};width:10px;height:10px;margin-right:2px;"></span>1</span>
                <span><span class="chk-sq" style="--c:${k.main};width:10px;height:10px;margin-right:2px;"></span>2</span>
                <span><span class="chk-sq" style="--c:${k.main};width:10px;height:10px;margin-right:2px;"></span>3</span>
              </span> &mdash; Why?
            </div>
            <div class="bline"></div>
            <div class="bline"></div>
            <div class="bl-prompt" style="margin-top:5px;"><b>Or argue:</b> Give one balanced counter-point:</div>
            <div class="bline"></div>
            <div class="bline"></div>
            <div class="bl-conf">
              <b>Confidence:</b>
              <span class="rag r"><i></i>Shaky</span>
              <span class="rag a"><i></i>Nearly</span>
              <span class="rag g"><i></i>Locked!</span>
            </div>
          </div>

          <div class="bl-panel gold">
            <div class="bl-ptitle">GOING DEEPER &mdash; 2 STRETCH FACTS</div>
            <div class="bl-prompt">Extra dates, names, or figures to push past Grade 6:</div>
            <div class="bl-prompt" style="margin-top:2px;font-weight:700;color:var(--navy);">Stretch fact 1:</div>
            <div class="bline"></div>
            <div class="bl-prompt" style="margin-top:4px;font-weight:700;color:var(--navy);">Stretch fact 2:</div>
            <div class="bline"></div>
            <div class="bl-gap-head">TOP GREEN-PEN GAP TO RE-TEST NEXT TIME</div>
            <div class="bline"></div>
          </div>
        </div>

        <div class="bl-link-box">
          <div class="bl-ptitle">QUICK EXAM-LINK RECALL</div>
          <div class="bl-link-grid">
            <div>
              <div class="bl-col-lbl">${esc(CFG.recallDatesLabelByTopic?.[t.id] || CFG.recallDatesLabel || '3 MUST-KNOW FIGURES & FACTS')}</div>
              <div class="bline"><span class="ln-n">1.</span></div>
              <div class="bline"><span class="ln-n">2.</span></div>
              <div class="bline"><span class="ln-n">3.</span></div>
            </div>
            <div>
              <div class="bl-col-lbl">${esc(CFG.recallLinkLabelByTopic?.[t.id] || '') || (i === EXAMINED_TOPICS.length - 1 ? esc(CFG.finalRecallColLabel || `FINAL 1-SENTENCE JUDGEMENT (${CFG.coverYears})`) : '1-SENTENCE LINK TO THE NEXT EVENT')}</div>
              <div class="bline"></div>
              <div class="bline"></div>
              <div class="bline"></div>
            </div>
          </div>
        </div>
      </div>

      <footer class="run-foot">
        <span class="rf-link">&larr; Check answers opposite on p. ${leftPg}</span>
        <span>HistoryStep &middot; ${esc(t.ktCode)}</span>
        <span class="rf-pg">Page ${rightPg} of ${TOTAL_PAGES}</span>
      </footer>
    </section>`);
  }
  return htmls;
}

// pp. 62–69 (80 Quiz Qs = KT 1, KT 2, KT 3, MIXED) + pp. 70–71 (Compact 2-Page Answer Key: 40/page!)
async function renderQuizAndCompactKeys(quizSections4) {
  const quizPages = [];
  const ktColorForBadge = (b) => {
    if (CFG.quizBadgeColors && CFG.quizBadgeColors[b]) return CFG.quizBadgeColors[b];
    if (b === 'KT 1') return P.kt[1];
    if (b === 'KT 2') return P.kt[2];
    if (b === 'KT 3') return P.kt[3];
    return { main: P.navy, wash: P.ivory, border: '#cbd5e1' };
  };
  const totalQuizPages = quizSections4.length * 2;
  const segColors = quizSections4.flatMap((s) => { const kk = ktColorForBadge(s.badge); return [kk.main, kk.main]; });

  for (let sIdx = 0; sIdx < quizSections4.length; sIdx++) {
    const sec = quizSections4[sIdx];
    const k = ktColorForBadge(sec.badge);
    const ansPg = sIdx < 2 ? L.ansStart : L.ansStart + 1;
    const qs = sec.questions;
    const displayBadge = (Array.isArray(CFG.quizDisplayBadges) && CFG.quizDisplayBadges[sIdx]) || (sIdx === 3 ? 'MIXED' : sec.badge);
    const displayTitle = (Array.isArray(CFG.quizDisplayTitles) && CFG.quizDisplayTitles[sIdx]) || (sIdx === 3 ? (CFG.quizMixedTitle || 'Synoptic Mixed Challenge (1945–1995)') : sec.title);
    const heading = displayTitle.toLowerCase().startsWith(displayBadge.toLowerCase().split(/[&·]/)[0].trim()) ? displayTitle : `${displayBadge} · ${displayTitle}`;

    for (let h = 0; h < 2; h++) {
      const pgNo = L.quizStart + sIdx * 2 + h;
      const pageIdx = sIdx * 2 + h;
      const chunk = qs.slice(h * 10, h * 10 + 10);
      const qStartNum = chunk[0]?.num ?? (sIdx * 20 + h * 10 + 1);
      const qEndNum = chunk[chunk.length - 1]?.num ?? (qStartNum + chunk.length - 1);
      const c = runningChrome(pgNo, `<b>Part 3 · Quick-Fire Quiz &middot; ${esc(displayBadge)}</b>`, `Questions ${qStartNum}–${qEndNum}`, k.main);
      const itemsHtml = chunk.map((q) => `
          <div class="qx-item q-item">
            <div class="qx-num">${q.num}</div>
            <div class="qx-body"><div class="q-stem">${esc(String(q.q || '').replace(/'/g, '’'))}</div><div class="qx-box"></div></div>
            <div class="qx-ticks"><span class="ok">&#10003;<i></i></span><span class="no">&#10007;<i></i></span></div>
          </div>`).join('');
      const segs = segColors.map((col, i) => `<i class="${i === pageIdx ? 'on' : i < pageIdx ? 'done' : ''}" style="--s:${col};"></i>`).join('');
      const rightTxt = h === 0
        ? `Answers on p. ${ansPg}`
        : (typeof CFG.quizScoreHalfRight === 'function'
          ? CFG.quizScoreHalfRight({ displayBadge, qStartNum, qEndNum, h })
          : `Q${Math.max(1, qStartNum - 10)}–${qEndNum} · Score ___/20`);
      const fixItQrSvg = await makeQrSvg(`https://historystep.co.uk/q/?b=${UNIT.fixItCode}&p=${pageIdx + 1}`, P.navy, `quiz-fixit-p${pageIdx + 1}`);

      quizPages.push(`
      <section class="page ${c.sideCls} cf-page qx-page" data-page="${pgNo}" data-kind="quiz" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
        <header class="vh" style="--c:${k.main};">
          <div class="vh-main">
            <div class="vh-kt">Part 3 &middot; Quick-Fire Quiz &middot; Page ${pageIdx + 1} of ${totalQuizPages}</div>
            <h1>${esc(heading)}</h1>
            <div class="vh-q">${esc(sec.subtitle)}</div>
          </div>
          <div class="vh-hub">
            <div class="vh-num-pill qx-score"><b><em class="qx-blank"></em>/10</b><span>MY SCORE</span></div>
            <div class="vh-qr"><div class="vh-qr-svg">${fixItQrSvg}</div><span>MARK &amp; FIX</span></div>
          </div>
        </header>
        <div class="c-body-wrap">
          ${edgeStripHtml()}
          <div class="c-inner qx-inner">
            <div class="qx-prog">
              <div class="qx-segs">${segs}</div>
              <div class="qx-prog-t">Questions <b>${qStartNum}–${qEndNum}</b> &middot; answer from memory, then tick &#10003; or &#10007;</div>
              <div class="qx-prog-r">${esc(rightTxt)}</div>
            </div>
            <div class="qx-list">${itemsHtml}</div>
            <footer class="run-foot">
              <span class="rf-link">Compact Answer Key on p. ${ansPg} &rarr;</span>
              <span>${esc(CFG.coverTitle)} &middot; ${esc(displayBadge)}</span>
              <span class="rf-pg">Page ${pgNo} of ${TOTAL_PAGES}</span>
            </footer>
          </div>
        </div>
      </section>`);
    }
  }

  // Compact 2-Page Answer Key: 40 answers per page (no repeated question text!)
  const renderKeyCol = (sec, label, pgRange) => {
    const k = ktColorForBadge(sec.badge === 'MIXED A' ? 'MIXED' : sec.badge);
    return `
    <div class="ak2-col" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="ak2-hdr"><b>${esc(label).replace(/\((Q[\d]+[–-][\d]+)\)/g, '<em style="font-style:normal;white-space:nowrap;">($1)</em>')}</b><span>${esc(pgRange)} &middot; ___ / 20</span></div>
      <div class="ak2-list">
        ${sec.questions.map((q) => `<div class="ak2-row"><b class="n">${q.num}</b><div>${boldAnswerKeywords(q.a, q.keywords)}</div></div>`).join('')}
      </div>
    </div>`;
  };

  const kl = CFG.quizKeyLabels || [
    'KT 1 · Birth of Israel (1945–63)',
    'KT 2 · Escalating Conflict (1964–73)',
    'KT 3 · Attempts at a Solution (1974–95)',
    'Synoptic Mixed Challenge (1945–95)',
  ];
  const keyPage = (pg, idx, runSub, heading, cols, note) => {
    const cc = runningChrome(pg, `<b>Compact Quiz Answer Key (${idx}/2)</b>`, runSub);
    return `
  <section class="page ${cc.sideCls} cf-page akx-page" data-page="${pg}" data-kind="answer-key" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Answer Key ${idx} of 2 &middot; Green-Pen Checking</div>
        <h1>${esc(heading)}</h1>
        <div class="vh-q">Bold words are the exact facts you need for the mark.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>40</b><span>ANSWERS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner akx-inner">
        <div class="akx-note"><span><b>&#10003; Mark in green pen.</b> Tick each answer you got right, then write the correct fact beside any you missed.</span><span>${note}</span></div>
        <div class="ak2-grid">${cols}</div>
        ${cc.ftr}
      </div>
    </div>
  </section>`;
  };

  const p70 = keyPage(
    L.ansStart, 1, CFG.quizKeySub?.[0] || 'KT 1 &amp; KT 2 (40 Answers)',
    CFG.quizKeyHeadings?.[0] || 'Answer Key: KT 1 & KT 2 (Questions 1–40)',
    renderKeyCol(quizSections4[0], kl[0], `pp. ${L.quizStart}–${L.quizStart + 1}`) + renderKeyCol(quizSections4[1], kl[1], `pp. ${L.quizStart + 2}–${L.quizStart + 3}`),
    'Copy scores onto <b>p. 5</b>',
  );
  const p71 = keyPage(
    L.ansStart + 1, 2, CFG.quizKeySub?.[1] || 'KT 3 &amp; Mixed (40 Answers)',
    CFG.quizKeyHeadings?.[1] || 'Answer Key: KT 3 & Synoptic Mixed (Questions 41–80)',
    renderKeyCol(quizSections4[2], kl[2], `pp. ${L.quizStart + 4}–${L.quizStart + 5}`) + renderKeyCol(quizSections4[3], kl[3], `pp. ${L.quizStart + 6}–${L.quizEnd}`),
    `Log your total <b>/ ${EXPECTED_QUIZ_QS}</b> on <b>p. 5</b>`,
  );

  return { quizPages, answerPages: [p70, p71] };
}

async function renderPages72And73Exam() {
  if (typeof CFG.renderExamPages === 'function') {
    return await CFG.renderExamPages({ esc, md, runningChrome, P, CFG, TOTAL_PAGES, L, PAPER_PRESET, edgeStripHtml, makeLessonQrHtml, loadImageUri, makeSourceQrHtml, makeQrSvg, TOPIC_REV_PG, MAP_PG_BY_NUM });
  }
  const eqm = CFG.examQuickMap;
  const startersByIdx = [
    [
      ['Opening', '“One major consequence of [event] was that…”'],
      ['Fact', '“For example, in [month/year], [figure / law]…”'],
      ['Impact', '“This meant that [who] now faced…”'],
      ['Finish', '“As a result, relations between [A] and [B]…”'],
    ],
    [
      ['Link 1→2', '“This triggered / directly led to… because…”'],
      ['Turn Pt', '“Tensions escalated when [actor] decided to…”'],
      ['Own Fact', '“Furthermore, a third crucial step was…”'],
      ['End Link', '“By [year], this chain had brought about…”'],
    ],
    [
      ['Answer', '“[X] was crucial for [Y] because it changed…”'],
      ['Shift', '“Before [X], … Afterwards, [concrete shift]…”'],
      ['Nuance', '“However, its impact was limited because…”'],
      ['Target', '“Overall, this mattered for [Y] because…”'],
    ],
  ];

  const c72 = runningChrome(L.examQuickMapPg, `<b>${esc(PAPER_PRESET.label)} Exam Quick-Map</b>`, esc(CFG.examHeaderRight || 'For Edexcel 1HI0/P5 (2026+)'), P.kt[2].main);
  const p72Qr = await makeLessonQrHtml('', { label: 'EXAM HUB', idSuffix: `p${L.examQuickMapPg}-hub` });
  const qCards = eqm.questions.map((q, i) => {
    const k = P.kt[i + 1];
    const st = startersByIdx[i] || [];
    return `
    <div class="eqm-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="eqm-top"><h3>${esc(q.code)}</h3><span>${esc(q.marks)} &middot; ${esc(q.mins)}</span></div>
      <div class="eqm-stem">&ldquo;${esc(q.stem)}&rdquo;</div>
      <div class="eqm-grid">
        <div><b>Top-Band Structure:</b> ${esc(q.formula)}</div>
        <div><b style="color:#991B1B;">Avoid This Trap:</b> ${esc(q.avoid)}</div>
      </div>
      <div class="eqm-starters">
        ${st.map(([lbl, txt]) => `<div><b>${esc(lbl)}:</b> ${esc(txt)}</div>`).join('')}
      </div>
    </div>`;
  }).join('');

  const p72 = `
  <section class="page ${c72.sideCls} cf-page" data-page="${L.examQuickMapPg}" data-kind="exam-quick-map" style="--c:${P.kt[2].main};">
    <header class="vh" style="--c:${P.kt[2].main};">
      <div class="vh-main">
        <div class="vh-kt">2026+ Revised Specification Snapshot &middot; ${esc(CFG.examHeaderRight || 'For Edexcel 1HI0/P5')}</div>
        <h1>${esc(PAPER_PRESET.label)} Quick-Map, Starters &amp; Traps</h1>
        <div class="vh-q">${esc(eqm.duration)} &middot; ${esc(eqm.totalMarks)}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>P2P</b><span>55 MINS</span></div>
        ${p72Qr}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[2].main)}
      <div class="c-inner eqm-inner">
        ${qCards}
        <div>
          <div class="p2-sec-lbl" style="border-bottom-color:var(--gold);color:#92400E;"><span>Top 6 Reasons Answers Drop Below Level 3</span><small>Check before writing any timed answer</small></div>
          <div class="caps-grid">
            ${eqm.markCaps.map(([h, d]) => `<div class="cap-item"><b>${esc(h)}</b>${esc(d)}</div>`).join('')}
          </div>
        </div>
        <div class="c-navy-bar">
          <div class="cnb-k">&#9733; Mini Grade 8–9 Upgrade</div>
          <div class="cnb-b">${CFG.examUpgradeHtml || '<b>KT 2.5b:</b> <i>Basic:</i> &ldquo;Oil prices rose in 1973.&rdquo; &rarr; <b>Grade 8–9:</b> &ldquo;By quadrupling crude oil prices after 17 Oct 1973, OAPEC&rsquo;s embargo sparked Western fuel queues and inflation. <b>This meant that</b> the USA faced urgent pressure to broker direct talks, unlocking Kissinger&rsquo;s shuttle diplomacy.&rdquo;'}</div>
        </div>
        ${c72.ftr}
      </div>
    </div>
  </section>`;

  const c73 = runningChrome(L.examPracticePg, '<b>Knowledge Exam Practice Bank</b>', 'Try in Your Exercise Book', P.kt[3].main);
  const p73Qr = await makeLessonQrHtml('', { label: 'MOCK REVIEW', idSuffix: `p${L.examPracticePg}-hub` });
  const grps = CFG.examPracticeBank.map((g) => `
    <div class="epb-grp">
      <div class="epb-gh"><span>${esc(g.group)}</span><span>TIMED</span></div>
      ${g.items.map((it, ii) => {
        const k = P.kt[(ii % 3) + 1];
        return `
        <div class="epb-row" style="--c:${k.main};">
          <div class="epb-tag">${esc(it.q)}</div>
          <div>
            <div class="epb-stem">${esc(it.stem)}</div>
            ${it.bullets ? `<ul class="epb-bul"><li>You may use: ${esc(it.bullets[0])}</li><li>${esc(it.bullets[1])}</li><li>You must also use information of your own.</li></ul>` : ''}
          </div>
          <div class="epb-mks">[${esc(it.marks)}]</div>
        </div>`;
      }).join('')}
      <div class="epb-chk"><span>Self-check:</span><span>&#9744; Exact date/actor</span><span>&#9744; Causal link</span><span>&#9744; ${esc(CFG.examSelfCheckScope || 'Pre-1995 only')}</span></div>
    </div>`).join('');

  const p73 = `
  <section class="page ${c73.sideCls} cf-page" data-page="${L.examPracticePg}" data-kind="exam-practice-bank" style="--c:${P.kt[3].main};">
    <header class="vh" style="--c:${P.kt[3].main};">
      <div class="vh-main">
        <div class="vh-kt">9 Spec-Aligned Practice Stems &middot; Zero Blank Lines</div>
        <h1>Try These in Your Exercise Book</h1>
        <div class="vh-q">Write timed answers on lined paper without peeking at Part 1, then self-mark online.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>9</b><span>STEMS</span></div>
        ${p73Qr}
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.kt[3].main)}
      <div class="c-inner epb-inner">
        <div class="epb-groups">${grps}</div>
        <div class="epb-callout">
          <b>&#9733; Self-Marking &amp; Free Online Mock Review</b><br>
          ${esc(CFG.companionMockNote)}
        </div>
        ${c73.ftr}
      </div>
    </div>
  </section>`;

  return [p72, p73];
}

// pp. 74–77 — 4-PAGE FILLABLE VISUAL KNOWLEDGE ORGANISER TIMELINE (+ 55-MIN EXAM CLOCK ON p. 77)
function renderFillableTimelineOrganiserPages() {
  const clockSegColors = ['#475569', P.kt[1].main, P.kt[2].main, P.kt[3].main, P.gold];
  return CFG.fillableTimelineOrganiser.map((spec, idx) => {
    const pgNo = L.orgStart + idx;
    const ak = P.kt[spec.accentKt];
    const lineCount = spec.hasExamClock ? 3 : 4;
    const c = runningChrome(
      pgNo,
      `<b>Fillable Timeline Organiser (${idx + 1}/${L.orgCount})</b>`,
      esc(spec.range),
      ak.main,
    );

    const bandsHtml = spec.rows.map((r) => {
      const k = P.kt[r.ktNum];
      const nodesHtml = r.stages.map((st, si) => `
        <div class="fto-node" style="--c:${k.main};">
          <div class="fto-tag">${esc(st.tag)}</div>
          <div class="fto-prompt">${esc(st.prompt)}</div>
          <div class="fto-cue">${esc(st.cue)}</div>
          ${'<div class="fto-line"></div>'.repeat(lineCount)}
        </div>${si < r.stages.length - 1 ? `<div class="fto-arr" style="--c:${k.main};">&rarr;</div>` : ''}`).join('');

      const wbHtml = r.wordBank
        .map((w) => `<span class="wb-item"><span class="wb-sq"></span>${esc(w)}</span>`)
        .join(' ');

      return `
      <div class="fto-band" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
        <div class="fto-bh">
          <span class="fto-dates">${esc(r.code)} &middot; ${esc(r.dates)}</span>
          <h2>${esc(r.title)}</h2>
          <span class="fto-meta">${esc(r.checkPages)} <span class="chk-sq" style="--c:${k.main};width:10px;height:10px;"></span></span>
        </div>
        <div class="fto-chain">${nodesHtml}</div>
        <div class="fto-link-row">
          <div class="fto-link-lbl">${esc(r.linkPrompt)}</div>
          <div class="fto-link-line"></div>
          <div class="fto-link-line"></div>
        </div>
        <div class="fto-wb"><b>Word Bank (tick off):</b> ${wbHtml}</div>
      </div>`;
    }).join('');

    const clockBars = (CFG.examClockBars || PAPER_PRESET.clockBars)
      .map((b) => `<div style="width:${b.w};background:${b.bg};">${esc(b.txt)}</div>`).join('');
    const clockHtml = spec.hasExamClock ? `
      <div class="fto-clock">
        <div class="fto-clock-hdr">
          <b>${esc(CFG.examClockTitle || '55-Minute Paper 2P Exam Clock')}</b>
          <span>${esc(CFG.examClockSub || 'Then switch straight to your British Depth paper (55 mins) · Stop at Nov 1995')}</span>
        </div>
        <div class="fto-clk-bar">${clockBars}</div>
        <div class="fto-clk-grid"${CFG.examClockGridCols ? ` style="grid-template-columns:${CFG.examClockGridCols};"` : ''}>
          ${CFG.examClock.map(([t, p, d], ci) => `<div class="fto-clk-cell" style="--c:${clockSegColors[ci % clockSegColors.length]};"><b>${esc(t)} &middot; ${esc(p)}</b>${esc(d)}</div>`).join('')}
        </div>
      </div>` : '';

    return `
    <section class="page ${c.sideCls} cf-page ftx-page" data-page="${pgNo}" data-kind="knowledge-org" style="--c:${ak.main};">
      <header class="vh" style="--c:${ak.main};">
        <div class="vh-main">
          <div class="vh-kt">${esc(spec.ktBadge)}</div>
          <h1>${esc(spec.heading)}</h1>
          <div class="vh-q">Fill each arrow-linked row from memory, tick off the Word Bank, then check against the Part 1 pages.</div>
        </div>
        <div class="vh-hub">
          <div class="vh-num-pill"><b>${idx + 1}/${L.orgCount}</b><span>ORGANISER</span></div>
        </div>
      </header>
      <div class="c-body-wrap">
        ${edgeStripHtml(ak.main)}
        <div class="c-inner ftx-inner">
          <div class="fto-stack${spec.hasExamClock ? ' has-clock' : ''}">${bandsHtml}</div>
          ${clockHtml}
          ${c.ftr}
        </div>
      </div>
    </section>`;
  });
}

// =========================================================================
// SANITISED 1-PAGE 2-COLUMN PROVENANCE REGISTER (p. 78 — zero raw URLs!)
// =========================================================================
function wordTrim(str, max) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  let cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  cut = (sp > max * 0.5 ? cut.slice(0, sp) : cut).replace(/[,;:—–\-/]+$/, '').trim();
  const opens = (cut.match(/\(/g) || []).length;
  const closes = (cut.match(/\)/g) || []).length;
  if (opens > closes) {
    const idx = cut.lastIndexOf('(');
    if (idx > 12) cut = cut.slice(0, idx).replace(/[,;:—–\-/]+$/, '').trim();
  }
  return `${cut}…`;
}

function cleanRepo(rawRepo, rawCreator, assetPath) {
  const key = String(assetPath || '').replace(/\\/g, '/').toLowerCase();
  if (CFG.repoOverrides?.[key]) return CFG.repoOverrides[key];
  const p = String(assetPath || '').toLowerCase();
  const comb = `${rawRepo || ''} ${rawCreator || ''}`;
  if (p.endsWith('.svg')) return 'HistoryStep GIS';
  if (/wellcome/i.test(comb)) return 'Wellcome Collection';
  if (/british library/i.test(comb)) return 'British Library';
  if (/national portrait gallery|\bnpg\b/i.test(comb)) return 'National Portrait Gallery';
  if (/national library of israel|dan hadani/i.test(comb)) return 'National Library of Israel';
  if (/nixon|lyndon|lbj|clinton|carter|reagan|national archives|nara|white house/i.test(comb)) return 'U.S. National Archives';
  if (/10648\/|nationaal archief|dutch national/i.test(comb)) return 'Nationaal Archief (NL)';
  if (/imperial war museum|\biwm\b/i.test(comb)) return 'Imperial War Museum';
  if (/library of congress/i.test(comb)) return 'Library of Congress';
  if (/israel government press office|\bgpo\b/i.test(comb)) return 'Israel GPO';
  if (/unrwa/i.test(comb)) return 'UNRWA Archive';
  if (/egyptian national military/i.test(comb)) return 'Egyptian Military Archive';
  if (/royal hashemite/i.test(comb)) return 'Royal Hashemite Archive';
  if (/egyptian press/i.test(comb)) return 'Egyptian Press Archive';
  if (/london review|edward said/i.test(comb)) return 'Wikimedia Commons';
  if (/british|crown|foreign office|mod\b/i.test(comb)) return 'UK Crown Archive';
  let s = String(rawRepo || rawCreator || 'Archival record')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/^(this image is available from|summary of|side [ab]:|photo:)\s*/i, '')
    .replace(/\s*\/\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (/^wikimedia commons/i.test(s)) return 'Wikimedia Commons';
  if (!s || s.length < 4) s = 'Wikimedia Commons';
  return wordTrim(s, 30);
}

function cleanLic(rawLic, assetPath) {
  const key = String(assetPath || '').replace(/\\/g, '/').toLowerCase();
  if (CFG.licOverrides?.[key]) return CFG.licOverrides[key];
  if (String(assetPath || '').toLowerCase().endsWith('.svg')) return 'Hub GIS IP';
  const s = String(rawLic || '').trim();
  if (/US Federal/i.test(s)) return 'US Gov PD';
  if (/CC0/i.test(s)) return 'CC0 1.0';
  if (/CC BY/i.test(s)) return 'CC BY 4.0';
  if (/Crown/i.test(s)) return 'Crown PD';
  if (/Public Domain/i.test(s)) return 'Public Domain';
  return wordTrim(s.replace(/https?:\/\/\S+/gi, ''), 18);
}

const TITLE_OVERRIDES = {
  'images/cme_gcse_map_1947_partition.svg': 'Map 1: UN Partition Plan (1947)',
  'images/cme_gcse_map_1949_green_line.svg': 'Map 2: 1949 Green Line',
  'images/cme_gcse_map_1956_suez_crisis.svg': 'Map 3: Suez Crisis (1956)',
  'images/cme_gcse_map_1967_six_day_war.svg': 'Map 4: Six-Day War (1967)',
  'images/cme_gcse_map_1973_yom_kippur_war.svg': 'Map 5: Yom Kippur War (1973)',
  'images/cme_gcse_map_1982_lebanon_invasion.svg': 'Map 6: Lebanon Invasion (1982)',
  'images/cme_gcse_map_1995_oslo_accords.svg': 'Map 7: Oslo II Areas A–C (1995)',
  'images/cme_edward_said_2002.jpg': 'Portrait of Edward Said (2002)',
  'images/cme_golda_meir_knesset_oct_1972.jpg': 'Golda Meir at the Knesset (1972)',
  'units/cme_new/assets/dayan_rabin_lions_gate_1967.jpg': 'Dayan & Rabin at Old City (1967)',
  'images/cme_nixon_hussein_dec1970_nara.jpg': 'King Hussein & Nixon, Oval Office (1970)',
  'images/cme_lbj_eban_white_house_may_1967.jpg': 'Johnson & Abba Eban, White House (1967)',
};

function cleanTitle(rawTitle, rawDate, assetPath) {
  const key = String(assetPath || '').replace(/\\/g, '/').toLowerCase();
  if (CFG.titleOverrides?.[key]) return CFG.titleOverrides[key];
  if (TITLE_OVERRIDES[key]) return TITLE_OVERRIDES[key];
  let t = String(rawTitle || path.basename(assetPath))
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/^(source [a-e]:|side [ab]:|photo:|interactive gcse reference map:)\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  t = wordTrim(t, 58);
  const yrMatch = String(rawDate || '').match(/\b(19\d\d|20\d\d)\b/);
  if (yrMatch && !t.includes(yrMatch[1])) t = `${t} (${yrMatch[1]})`;
  return t;
}

function renderPage78Provenance(verifiedImages) {
  const rowsData = verifiedImages.map((im) => {
    const tracked = [...USED_ASSETS.values()].find((u) => u.assetPath.toLowerCase() === im.assetPath.toLowerCase());
    const pgStr = tracked && tracked.pages.size ? [...tracked.pages].sort((a, b) => a - b).join(CFG.provSpacePages ? ', ' : ',') : '—';
    return {
      firstPg: tracked && tracked.pages.size ? Math.min(...tracked.pages) : 999,
      pgStr,
      title: cleanTitle(im.artifactTitle, im.date, im.assetPath),
      repo: cleanRepo(im.repository, im.creator, im.assetPath),
      lic: cleanLic(im.rightsClass || im.rightsStatus, im.assetPath),
    };
  }).sort((a, b) => a.firstPg - b.firstPg || a.title.localeCompare(b.title));

  const mid = Math.ceil(rowsData.length / 2);
  const provCompactCls = rowsData.length > 42 ? ' compact' : '';
  const renderTbl = (slice) => `
    <table class="prov2-tbl${provCompactCls}">
      <thead><tr><th>Pg</th><th>Work / Original Map</th><th>Archive</th><th>Rights</th></tr></thead>
      <tbody>${slice.map((r) => `<tr><td class="pp">${esc(r.pgStr)}</td><td><b>${esc(r.title)}</b></td><td>${esc(r.repo)}</td><td style="white-space:nowrap;"><span class="pvx-lic ${/GIS/i.test(r.lic) ? 'gis' : /CC0/i.test(r.lic) ? 'cc0' : /CC BY/i.test(r.lic) ? 'ccby' : /Crown|OGL/i.test(r.lic) ? 'crown' : /US Gov/i.test(r.lic) ? 'usgov' : 'pd'}">${esc(r.lic)}</span></td></tr>`).join('')}</tbody>
    </table>`;

  const c = runningChrome(L.provPg, '<b>Commercial Picture Credits &amp; Provenance</b>', `${verifiedImages.length} Verified Assets`);
  return `
  <section class="page ${c.sideCls} cf-page pvx-page" data-page="${L.provPg}" data-kind="provenance" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">100% Genuine Archives &amp; Original HistoryStep Cartography</div>
        <h1>Picture Credits &amp; Rights Register</h1>
        <div class="vh-q">Every photo and map is commercially cleared &mdash; zero AI artwork, zero NC/ND, zero ShareAlike, zero raster maps.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>${verifiedImages.length}</b><span>VERIFIED ASSETS</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner pvx-inner">
      <div class="prov2-grid">
        ${renderTbl(rowsData.slice(0, mid))}
        ${renderTbl(rowsData.slice(mid))}
      </div>
      <div class="pvx-note">
        ${CFG.provLegalNote || '<b>Cartographic &amp; Legal Note:</b> All 7 interleaved full-page maps (pp. 8, 11, 13, 17, 22, 25, 28) are original HistoryStep vector plates generated from Natural Earth public-domain coastlines. 2D faithful archival scans are verified under <i>THJ Systems Ltd v Sheridan</i> [2023] EWCA Civ 1354 &amp; applicable UK/US public-domain terms. Some historical CC BY 4.0 plates are resized/cropped in the Who&rsquo;s Who gallery; complete accession IDs &amp; URLs are held in HistoryStep&rsquo;s digital rights register at <b>historystep.co.uk</b>.'}
      </div>
      ${c.ftr}
      </div>
    </div>
  </section>`;
}

function renderPage79DigitalHub(hubQr) {
  const c = runningChrome(L.hubPg, '<b>Free Digital Companion Hub</b>', 'historystep.co.uk');
  const features = [
    ['01', P.kt[1].main, '1-Min Studio Audio', CFG.p79AudioText || `Stream all ${EXAMINED_TOPICS.length} British two-voice revision recaps — ideal for recalling key facts out loud without looking at the page.`, 'British 2-Voice Audio'],
    ['02', P.kt[2].main, 'Hide & Recall Player', 'Hide cards one pillar at a time in Cued or Full Blank mode, plus tappable Going Deeper stretch notes.', 'Self-Test Mode'],
    ['03', P.kt[3].main, CFG.p79Card3Title || 'Guided Source Tours', CFG.p79Card3Text || 'Listen to British historians walk through primary photographs, speeches, maps, and archival museum plates.', 'Archival Audio Guides'],
    ['04', P.navy, '5-Ring Mind Maps', 'Toggle layers to connect cause, key event, consequence, and historical debate visually across every topic.', 'Interactive Links'],
    ['05', P.gold, 'Online Mock Review', CFG.p79Card5Text || 'Practise exam stems, explore extra primary sources, and check browser-private Grade 8–9 model feedback.', 'Zero-Login Practice'],
    ['06', P.kt[4]?.main || P.kt[1].main, 'Audio Pronunciation', CFG.p79Card6Text || `Hear tricky treaty, place, and leader names spoken clearly alongside all ${glossaryRaw.length} glossary terms.`, `${glossaryRaw.length} Glossary Terms`],
  ];
  return `
  <section class="page ${c.sideCls} cf-page" data-page="${L.hubPg}" data-kind="digital-hub" style="--c:${P.navy};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Free Online Companion &middot; Zero Logins &middot; Zero Paywalls</div>
        <h1>Your Free British Studio Audio &amp; Revision Hub</h1>
        <div class="vh-q">Point any phone camera at the QR code below for instant browser access alongside this book.</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>FREE</b><span>NO APP NEEDED</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.navy)}
      <div class="c-inner hub-inner">
        <div class="hub-qr-card">
          <div class="hub-qr">${hubQr}</div>
          <div>
            <h2>Scan to Open Your Unit Hub Instantly</h2>
            <p>Everything is matched directly to the pages in this guide — listen, hide and recall, and self-test straight from your phone or tablet browser.</p>
            <span class="hub-url-pill">historystep.co.uk/?unit=${esc(CFG.unitId)}</span>
            <div class="hub-ticks">
              <span><b>&#10003;</b>Zero logins or accounts</span>
              <span><b>&#10003;</b>Works on any phone or tablet</span>
              <span><b>&#10003;</b>100% matched to every topic</span>
            </div>
          </div>
        </div>

        <div class="hub-feat-wrap">
          <div class="p2-sec-lbl"><span>Six Free Digital Tools Included With This Book</span><small>Open directly in your browser</small></div>
          <div class="hub-feat-grid">
            ${features.map(([num, col, h, body, tag]) => `<div class="hub-fcard" style="--c:${col};"><span class="hub-fnum">${num}</span><h3>${esc(h)}</h3><p>${esc(body)}</p><div class="hub-ftag">${esc(tag)}</div></div>`).join('')}
          </div>
        </div>

        <div class="v5c-studio st-mode-b" style="--c:${P.navy};margin-bottom:0;">
          <div class="st-hdr">
            <span class="st-hdr-l">Best 10-Minute Daily Routine With Phone + Book</span>
            <span class="st-hdr-r">Two topics a week locks in every fact</span>
          </div>
          <div class="st-grid">
            <div class="st-card" style="--sc:${P.kt[1].main};">
              <div class="st-top-b"><span class="st-ico">${THEME_C_ICONS.pencil}</span><span class="st-tag-b">Min 1&ndash;3 &middot; Read</span></div>
              <div class="st-title">Spot the Story Chain</div>
              <div class="st-body">Open one Part 1 visual page (+ adjacent map or deep dive) and trace the 4-step chain across the top.</div>
              <div class="st-cue"><strong>Focus:</strong> Dates &amp; links</div>
            </div>
            <div class="st-card" style="--sc:${P.kt[2].main};">
              <div class="st-top-b"><span class="st-ico">${THEME_C_ICONS.speech}</span><span class="st-tag-b">Min 4&ndash;7 &middot; Recall</span></div>
              <div class="st-title">Audio + Active Recall</div>
              <div class="st-body">Flip to the Part 2 Recall spread, scan the 1-Min Audio QR, say key facts aloud, then write from memory.</div>
              <div class="st-cue"><strong>${esc(CFG.p79RoutineMidHighlight || 'No peeking at the left page!')}</strong></div>
            </div>
            <div class="st-card" style="--sc:${P.kt[3].main};">
              <div class="st-top-b"><span class="st-ico">${THEME_C_ICONS.scale}</span><span class="st-tag-b">Min 8&ndash;10 &middot; Fix</span></div>
              <div class="st-title">Green-Pen &amp; Re-Test</div>
              <div class="st-body">Uncover the left-hand Recall Key, add missing facts in green pen, and log your top gap for 3 days later.</div>
              <div class="st-cue"><strong>Tick:</strong> Shaky / Locked!</div>
            </div>
          </div>
        </div>

        <div class="hub-bot-grid">
          <div class="hub-series-card">
            <span class="k">Explore More Editions</span>
            <h4>More Full-Colour Guides in the Series</h4>
            <p>${esc(CFG.p79SeriesList || 'Medicine in Britain (1HI0/11) · Superpower Relations & the Cold War (1HI0/P4) · Weimar & Nazi Germany (1HI0/31) · Early Elizabethan England (1HI0/B4) · Crime & Punishment (1HI0/10).')}</p>
          </div>
          <div class="hub-school-card">
            <span class="k">For Parents &amp; Carers</span>
            <h4>How to Help in 5 Minutes</h4>
            <p>No history degree needed: hold the left-hand <b>1-Min Recall Key</b> while your teenager speaks the three pillars aloud, then tick off their quiz answers at the back.</p>
          </div>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

function renderPage80BackGuide(assetCount) {
  if (typeof CFG.renderBackGuide === 'function') {
    return CFG.renderBackGuide({ assetCount, L, P, CFG, PAPER_PRESET, TOTAL_PAGES, EXAMINED_TOPICS, EXPECTED_QUIZ_QS, esc, runningChrome, edgeStripHtml, author: ARGS.author });
  }
  if (Array.isArray(CFG.p80Reminders) && Array.isArray(CFG.p80IndexCols)) {
    const c = runningChrome(L.backPg, '<b>Exam-Day Checklist &amp; Edition Details</b>', 'Inside Back Cover');
    const remColors = [P.kt[1].main, P.kt[2].main, P.kt[3].main];
    const remWashes = [P.kt[1].wash, P.kt[2].wash, P.kt[3].wash];
    const tiles = CFG.p80Tiles || [
      [String(EXAMINED_TOPICS.length), 'Examined Visual Pages'],
      [String(CFG.atlasMaps.length), 'Full-Page Atlas Maps'],
      [String(EXAMINED_TOPICS.length), 'Facing Recall Spreads'],
      [String(EXPECTED_QUIZ_QS), 'Quiz Qs + Organiser'],
    ];
    return `
  <section class="page ${c.sideCls} cf-page" data-page="${L.backPg}" data-kind="edition-details" style="--c:${P.goldBright};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Inside Back Cover &middot; Final Reminders &amp; Edition Details</div>
        <h1>Exam-Day Checklist &amp; Edition Details</h1>
        <div class="vh-q">${esc(CFG.p80Subtitle || `Three calm final checks before opening your ${PAPER_PRESET.label} exam booklet.`)}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>${esc(PAPER_PRESET.label.replace(/^Paper\s+/i, 'P'))}</b><span>${TOTAL_PAGES} PAGES</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.goldBright)}
      <div class="c-inner hs-ibc-inner">
        <div class="hs-ibc-rems">
          ${CFG.p80Reminders.map(([hd, body], i) => `<div class="hs-ibc-rem" style="--c:${remColors[i % remColors.length]};--w:${remWashes[i % remWashes.length]};"><b>${hd}</b><p>${body}</p></div>`).join('')}
        </div>

        <div class="hs-ibc-idx-card">
          <div class="hs-ibc-idx-hd">AT-A-GLANCE BOOK INDEX &mdash; JUMP STRAIGHT TO WHAT YOU NEED</div>
          <div class="hs-ibc-idx-grid" style="--c:${P.kt[1].main};">
            ${CFG.p80IndexCols.map(([t, pp, sub]) => `<div><div class="ix-top"><b>${t}</b><span>${pp}</span></div><small>${sub}</small></div>`).join('')}
          </div>
        </div>

        <div class="bk-stat-grid">
          ${tiles.map(([big, lbl], i) => {
            const col = i < 3 ? `var(--kt${i + 1})` : 'var(--gold)';
            return `<div class="bk-stat-tile" style="--c:${col};"><b>${esc(big)}</b><span>${esc(lbl)}</span></div>`;
          }).join('')}
        </div>

        <div class="bk-pub-card hs-ibc-pub">
          <h4>Edition &amp; Publication Details</h4>
          <p><b>Title:</b> ${esc(CFG.title)} &mdash; <i>${esc(CFG.subtitle)}</i></p>
          <p>${ARGS.author ? `<b>Written by:</b> ${esc(ARGS.author)} &middot; ` : ''}<b>Publisher:</b> HistoryStep &middot; historystep.co.uk &middot; contact@historystep.co.uk</p>
          <p><b>Free Audio &amp; Revision Hub:</b> historystep.co.uk/?unit=${esc(CFG.unitId)} (scan the QR code on <b>p. ${L.hubPg}</b>)</p>
          <p><b>Edition:</b> ${esc(CFG.editionId)} (First Full-Colour Edition, 2027) &middot; ${TOTAL_PAGES} pages &middot; 8.5 &times; 11 in (215.9 &times; 279.4 mm) Standard Colour, white paper, matte finish.</p>
          <p><b>Typography:</b> Set in <i>Lora</i> (headings &amp; editorial reading notes), <i>Inter</i> (tables, labels, and quiz keys), and <i>Cinzel</i> (display accents).</p>
          <p style="margin-top:6px;">${CFG.p80Disclaimer || '<b>Board Disclaimer:</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 2, Option P5 (1HI0/P5), 2026+ revised assessment model. Independent publication; not endorsed by or affiliated with Pearson Education Ltd.'}</p>
          <p style="margin-top:4px;">${typeof CFG.p80RightsNote === 'function' ? CFG.p80RightsNote(assetCount, L.provPg) : (CFG.p80RightsNote || `<b>Impartiality &amp; Rights:</b> Education Act 1996 ss.406–407 compliant. Zero AI-generated artwork; zero external raster maps; ${assetCount} verified archive assets listed on p.&nbsp;${L.provPg}.`)}</p>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
  }
  const c = runningChrome(L.backPg, '<b>Command Words &amp; Edition Details</b>', 'Inside Back Cover');
  const cwRows = (CFG.commandWords || PAPER_PRESET.commandWords).map((row, idx) => `
        <div class="cw-card" style="--c:var(--kt${(idx % 3) + 1});--w:var(--kt${(idx % 3) + 1}-w);--b:var(--kt${(idx % 3) + 1}-b);">
          <div class="cw-badge">${esc(row.badge)}<small>${esc(row.sub)}</small></div>
          <div class="cw-body">
            <p>${row.html}</p>
            ${row.watchOut ? `<div class="cw-watch"><b>Watch-Out:</b>${esc(row.watchOut)}</div>` : ''}
          </div>
        </div>`).join('');
  const hallItems = CFG.p80HallCheck || PAPER_PRESET.hallCheck || [];
  const tiles = CFG.p80Tiles || [
    [String(EXAMINED_TOPICS.length), 'Examined Visual Pages'],
    [String(CFG.atlasMaps.length), 'Full-Page Atlas Maps'],
    [String(EXAMINED_TOPICS.length), 'Facing Recall Spreads'],
    [String(EXPECTED_QUIZ_QS), 'Quiz Qs + Organiser'],
  ];
  return `
  <section class="page ${c.sideCls} cf-page" data-page="${L.backPg}" data-kind="edition-details" style="--c:${P.goldBright};">
    <header class="vh" style="--c:${P.navy};">
      <div class="vh-main">
        <div class="vh-kt">Inside Back Cover &middot; Last-Second Exam-Hall Check</div>
        <h1>Grade 7–9 Command-Word Cheat Sheet</h1>
        <div class="vh-q">${esc(CFG.p80CommandIntro || PAPER_PRESET.commandIntro)}</div>
      </div>
      <div class="vh-hub">
        <div class="vh-num-pill"><b>${esc(PAPER_PRESET.label.replace(/^Paper\s+/i, 'P'))}</b><span>${TOTAL_PAGES} PAGES</span></div>
      </div>
    </header>
    <div class="c-body-wrap">
      ${edgeStripHtml(P.goldBright)}
      <div class="c-inner bk80-inner">
        <div class="cw-grid">${cwRows}</div>

        <div class="hall-chk-bar">
          <div class="hall-chk-k">&#9733; 60-Second Exam-Hall Checklist</div>
          <div class="hall-chk-grid">
            ${hallItems.map(([h, txt]) => `<div class="hall-chk-item"><b>${esc(h)}</b><span>${esc(txt)}</span></div>`).join('')}
          </div>
        </div>

        <div class="bk-stat-grid">
          ${tiles.map(([big, lbl], i) => {
            const col = i < 3 ? `var(--kt${i + 1})` : 'var(--gold)';
            return `<div class="bk-stat-tile" style="--c:${col};"><b>${esc(big)}</b><span>${esc(lbl)}</span></div>`;
          }).join('')}
        </div>

        <div class="bk-pub-card">
          <h4>Edition &amp; Publication Details</h4>
          <p><b>Title:</b> ${esc(CFG.title)} &mdash; <i>${esc(CFG.subtitle)}</i></p>
          <p>${ARGS.author ? `<b>Written by:</b> ${esc(ARGS.author)} &middot; ` : ''}<b>Publisher:</b> HistoryStep &middot; historystep.co.uk &middot; contact@historystep.co.uk</p>
          <p><b>Free Audio &amp; Revision Hub:</b> historystep.co.uk/?unit=${esc(CFG.unitId)} (scan the QR code on <b>p. ${L.hubPg}</b>)</p>
          <p><b>Edition:</b> ${esc(CFG.editionId)} (First Full-Colour Edition, 2027) &middot; ${TOTAL_PAGES} pages &middot; 8.5 &times; 11 in (215.9 &times; 279.4 mm) Standard Colour, white paper, matte finish.</p>
          <p><b>Typography:</b> Set in <i>Lora</i> (headings &amp; editorial reading notes), <i>Inter</i> (tables, labels, and quiz keys), and <i>Cinzel</i> (display accents).</p>
          <p style="margin-top:6px;">${CFG.p80Disclaimer || '<b>Board Disclaimer:</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 2, Option P5 (1HI0/P5), 2026+ revised assessment model. Independent publication; not endorsed by or affiliated with Pearson Education Ltd.'}</p>
          <p style="margin-top:4px;">${typeof CFG.p80RightsNote === 'function' ? CFG.p80RightsNote(assetCount, L.provPg) : (CFG.p80RightsNote || `<b>Impartiality &amp; Rights:</b> Education Act 1996 ss.406–407 compliant. Zero AI-generated artwork; zero external raster maps; ${assetCount} verified archive assets listed on p.&nbsp;${L.provPg}.`)}</p>
        </div>
        ${c.ftr}
      </div>
    </div>
  </section>`;
}

// =========================================================================
// FULL-BLEED WRAPAROUND COVER (8.5 × 11 in + 0.125 in bleed + 4.576 mm spine)
// =========================================================================
function buildWrapCoverHtml({ coverUri, hubQrSvg, lookInsideUris }) {
  const spineIn = TOTAL_PAGES * SPINE_PER_PAGE_IN; // 0.18016 in
  const spineMm = Number((spineIn * 25.4).toFixed(3));
  const coverWIn = Number((BLEED_IN + TRIM_W_IN + spineIn + TRIM_W_IN + BLEED_IN).toFixed(4)); // 17.4302 in
  const coverHIn = Number((BLEED_IN + TRIM_H_IN + BLEED_IN).toFixed(4)); // 11.25 in

  const coverErasList = CFG.coverEras || [
    ['1945–1963', 'Post-War Era & 1956'],
    ['1964–1973', '1967 & 1973 Wars'],
    ['1974–1995', 'Peace Talks to 1995'],
  ];
  const eraPillsHtml = coverErasList.map(([dates, lbl], i) => `<div class="bk-era" style="background:${P.kt[i + 1].main};${coverErasList.length > 3 ? 'padding:6px 4px;' : ''}"><b>${esc(dates)}</b><span>${esc(lbl)}</span></div>`).join('');

  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Cinzel'; src: url('${FONTS.cinzel}') format('woff2'); font-weight: 400 900; }
@font-face { font-family: 'Lora'; src: url('${FONTS.lora}') format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Lora'; src: url('${FONTS.loraItalic}') format('woff2'); font-weight: 400 700; font-style: italic; }
@font-face { font-family: 'Inter'; src: url('${FONTS.inter}') format('woff2'); font-weight: 400 800; }
@page { size: ${coverWIn}in ${coverHIn}in; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { margin: 0; padding: 0; background: #fff; font-family: 'Inter', Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.wrap { width: ${coverWIn}in; height: ${coverHIn}in; display: flex; overflow: hidden; background: #112038; }
.back-panel { width: ${BLEED_IN + TRIM_W_IN}in; height: ${coverHIn}in; background: #FAF7F0; display: flex; flex-direction: column; overflow: hidden; padding-left: ${BLEED_IN}in; }
.spine-panel { width: ${spineIn}in; height: ${coverHIn}in; background: #112038; border-left: 0.75px solid rgba(255,255,255,0.08); border-right: 0.75px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.spine-txt { writing-mode: vertical-rl; text-orientation: mixed; font-family: 'Cinzel', serif; font-size: ${CFG.spineFontPt || 7.6}pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #F6CF78; line-height: 1; white-space: nowrap; }
.front-panel { width: ${TRIM_W_IN + BLEED_IN}in; height: ${coverHIn}in; background: #112038; display: flex; flex-direction: column; overflow: hidden; }

/* OPTION 1: MIDNIGHT AUTHORITY (Brand-Only Front · Oxford Revise x Economist Shelf Punch) */
.a-board-bar {
  flex: 0 0 auto; height: ${BLEED_IN + 0.58}in; box-sizing: border-box; background: ${COVER_ACCENT}; color: #fff;
  padding: ${BLEED_IN + 0.10}in ${BLEED_IN + 0.50}in 0.10in 0.48in;
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  border-bottom: 3px solid #D9A441;
}
.a-board-lbl { font-size: 15.2pt; font-weight: 800; letter-spacing: 0.055em; text-transform: uppercase; color: #FFFFFF; white-space: nowrap; }
.a-exam-pill {
  background: #F6CF78; color: #112038; font-size: 10.8pt; font-weight: 800;
  letter-spacing: 0.07em; text-transform: uppercase; padding: 6px 14px; border-radius: 2px; white-space: nowrap;
}
.a-hero {
  flex: 1 1 auto; padding: 0.24in ${BLEED_IN + 0.44}in 0.22in 0.48in;
  display: flex; flex-direction: column; align-items: stretch; justify-content: center; text-align: left;
  background: linear-gradient(180deg, #162B4D 0%, #0D1B30 100%);
  min-height: 0;
}
.a-top-row { display: grid; grid-template-columns: 1fr auto; gap: 18px; align-items: center; }
.a-top-left { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
.a-brand-lockup {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 0 12px 5px 0; border-bottom: 1.2px solid rgba(246,207,120,0.48);
}
.a-brand-name { font-family: 'Cinzel', serif; font-size: 15pt; font-weight: 900; letter-spacing: 0.2em; color: #FFFFFF; }
.a-brand-name em { font-style: normal; color: #F6CF78; }
.a-type-badge {
  display: inline-block; background: ${P.gold}; color: #FFFBEB;
  border: 1px solid rgba(246,207,120,0.45);
  font-size: 9.8pt; font-weight: 800; letter-spacing: 0.085em; text-transform: uppercase;
  padding: 5.5px 13px; border-radius: 2px; white-space: nowrap;
}
.a-title {
  font-family: 'Cinzel', serif; font-size: ${CFG.coverTitleFontPt || 41.5}pt; font-weight: 900;
  line-height: 1.03; color: #FFFFFF; letter-spacing: 0.015em;
  text-shadow: 0 2px 10px rgba(0,0,0,0.28);
}
.a-years-row { display: flex; align-items: center; gap: 0.16in; margin-top: 2px; }
.a-years-row i { display: block; width: 0.72in; height: 2px; background: #D9A441; }
.a-years { font-family: 'Cinzel', serif; font-size: 25pt; font-weight: 800; color: #F6CF78; letter-spacing: 0.13em; line-height: 1; }
.circa-c { font-family: 'Lora', serif; font-style: italic; font-weight: 700; text-transform: none; font-size: 0.88em; letter-spacing: 0; margin-right: 1px; }
.a-author { display: inline-block; font-family: 'Inter', sans-serif; font-size: 9.2pt; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: #E2EBF5; margin-top: 2px; padding: 3.5px 9.5px; border: 1.2px solid rgba(246,207,120,0.68); border-radius: 3px; background: rgba(246,207,120,0.09); line-height: 1.1; }
.a-author b { color: #F6CF78; font-weight: 800; }

.a-frame {
  flex: 0 0 auto; width: 100%; height: 5.15in; line-height: 0;
  border-top: 4px solid #D9A441; border-bottom: 4px solid #D9A441; background: #0C1829;
  overflow: hidden;
}
.a-frame img { width: 100%; height: 100%; display: block; }
.a-cap {
  flex: 0 0 auto; background: #0C1829; text-align: right;
  font-family: 'Lora', serif; font-style: italic; font-size: 7.9pt; color: #CBD5E1;
  padding: 0.05in ${BLEED_IN + 0.50}in 0.06in 0.48in;
}
.a-foot {
  flex: 0 0 auto; background: ${COVER_ACCENT}; color: #fff;
  padding: 0.18in ${BLEED_IN + 0.50}in ${BLEED_IN + 0.25}in 0.48in;
  display: flex; justify-content: space-between; align-items: center; gap: 14px;
}
.a-foot-l b { display: block; font-size: 10.2pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #FFFFFF; white-space: nowrap; }
.a-foot-l span { display: block; font-size: 8pt; color: ${COVER_ACCENT_SOFT}; margin-top: 2px; white-space: nowrap; }
.a-url {
  font-family: 'Cinzel', serif; font-size: 10.8pt; font-weight: 800; letter-spacing: 0.08em;
  color: #F6CF78; background: #112038; border: 1.4px solid #D9A441; padding: 7px 14px; white-space: nowrap;
}

.hs-audio-seal {
  border-radius: 50%;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; padding: 6px; flex: 0 0 auto;
}
.has-big { font-weight: 800; line-height: 1; letter-spacing: 0.015em; white-space: nowrap; }
.has-top { font-weight: 800; line-height: 1.1; letter-spacing: 0.03em; margin-top: 2px; white-space: nowrap; }
.has-pill { display: inline-block; font-weight: 800; letter-spacing: 0.04em; padding: 2.5px 7px; border-radius: 99px; margin: 4px 0 3px; white-space: nowrap; }
.has-sub { font-weight: 800; letter-spacing: 0.08em; white-space: nowrap; }

/* ZERO-JARGON BACK COVER */
.bk-top { flex: 0 0 auto; height: ${BLEED_IN + 0.58}in; box-sizing: border-box; background: #112038; color: #fff; padding: ${BLEED_IN + 0.10}in 0.45in 0.10in 0.48in; display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #D9A441; }
.bk-top b { font-family: 'Cinzel', serif; font-size: 13.5pt; letter-spacing: 0.13em; color: #FFFFFF; }
.bk-top b em { font-style: normal; color: #F6CF78; }
.bk-top > span { font-size: 7.7pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #E2E8F0; }
.bk-inner { flex: 1; padding: 0.28in 0.45in ${BLEED_IN + 0.30}in 0.48in; display: flex; flex-direction: column; justify-content: space-between; }
.bk-hook { font-family: 'Cinzel', serif; font-size: 20pt; font-weight: 900; line-height: 1.13; color: #112038; margin-bottom: 8px; }
.bk-sub { font-family: 'Lora', serif; font-size: 9.7pt; line-height: 1.44; color: #1E293B; margin-bottom: 11px; }
.bk-eras { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.bk-era { color: #fff; padding: 7.5px 8px; border-radius: 3px; text-align: center; }
.bk-era b { display: block; font-size: 9pt; font-weight: 800; letter-spacing: 0.05em; margin-bottom: 1.5px; }
.bk-era span { display: block; font-size: 7.3pt; opacity: 0.95; letter-spacing: 0.02em; }
.bk-peek-lbl { font-size: 7.5pt; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #475569; margin-bottom: 6px; }
.bk-peeks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; align-items: end; }
.bk-peek { text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
.bk-peek img { width: auto; max-width: 100%; height: auto; max-height: 2.24in; object-fit: contain; border: 1px solid #94A3B8; box-shadow: 0 3px 10px rgba(15,23,42,0.14); display: block; margin: 0 auto; background: #fff; }
.bk-peek span { font-size: 7.5pt; font-weight: 800; color: #112038; }
.bk-bens { display: flex; flex-direction: column; gap: 5.5px; margin-bottom: 8px; }
.bk-ben { border-top: 2px solid var(--c); padding: 6.5px 0 2.5px; font-size: 8.3pt; line-height: 1.36; color: #1E293B; }
.bk-ben b { color: #112038; }
.bk-value { background: #FFFBEB; border-top: 1px solid #FDE68A; border-bottom: 1px solid #FDE68A; border-left: 3px solid #C9932F; padding: 5.5px 10px; font-size: 7.45pt; color: #1E293B; margin-bottom: 5px; }
.bk-value b { color: #92400E; }
.bk-series { background: #FFFFFF; border-top: 1px solid #CBD5E1; border-bottom: 1px solid #CBD5E1; border-left: 3px solid ${COVER_ACCENT}; padding: 5.5px 10px; font-size: 7.5pt; color: #1E293B; }
.bk-zone4 { display: grid; grid-template-columns: 1fr 2.21in; gap: 14px; align-items: end; }
.bk-left4 { display: flex; flex-direction: column; gap: 8px; }
.bk-qr-card { display: grid; grid-template-columns: 60px 1fr; gap: 9px; align-items: center; background: #fff; border-top: 2px solid #112038; border-bottom: 1px solid #CBD5E1; padding: 7px 8px; }
.bk-qr-card svg { width: 56px; height: 56px; display: block; }
.bk-qr-card b { display: block; font-size: 8.3pt; color: #112038; margin-bottom: 2px; }
.bk-qr-card span { font-size: 7.1pt; color: #334155; line-height: 1.3; }
.bk-disclaim { font-size: 6.7pt; line-height: 1.34; color: #475569; }
.kdp-barcode-reserve { width: 56mm; height: 34mm; background: #FFFFFF; justify-self: end; }
${CFG.extraCoverCss || ''}
</style></head><body>
<div class="wrap">
  <div class="back-panel">
    <div class="bk-top">
      <div style="display:flex;align-items:center;gap:9px;">
        ${stepLogoSvg(20, '#F6CF78', '#FFFFFF')}
        <b>HISTORY<em>STEP</em></b>
      </div>
      <span>${formatCircaHtml(CFG.backCoverSpec)}</span>
    </div>
    <div class="bk-inner">
      <div>
        <div class="bk-hook">REVISE VISUALLY.<br>RECALL FROM MEMORY.<br>LOCK IN EVERY FACT.</div>
        <p class="bk-sub">${esc(CFG.backCoverSub)}</p>
        <div class="bk-eras" style="grid-template-columns:repeat(${coverErasList.length}, 1fr);gap:${coverErasList.length > 3 ? '5px' : '8px'};">${eraPillsHtml}</div>
      </div>

      <div>
        <div class="bk-peek-lbl">${esc(CFG.lookInsideHeading || 'Look Inside — Full-Colour Notes, Giant Maps & Grade 8–9 Models')}</div>
        <div class="bk-peeks">
          <div class="bk-peek"><img src="${lookInsideUris.v1}" alt="${esc(LOOK_INSIDE_LABELS[0])}"><span>${esc(LOOK_INSIDE_LABELS[0])}</span></div>
          <div class="bk-peek"><img src="${lookInsideUris.map}" alt="${esc(LOOK_INSIDE_LABELS[1])}"><span>${esc(LOOK_INSIDE_LABELS[1])}</span></div>
          <div class="bk-peek"><img src="${lookInsideUris.blurt}" alt="${esc(LOOK_INSIDE_LABELS[2])}"><span>${esc(LOOK_INSIDE_LABELS[2])}</span></div>
        </div>
      </div>

      <div>
        <div class="bk-bens">
          ${(CFG.backCoverBenefits || [
            `<b>1. Visual Revision Guide + 7 Full-Page Maps:</b> 15 clear full-colour topic pages (plus 1915–39 background context), genuine archive photographs, key historical perspectives, 7 giant maps placed right beside their notes, 14 key treaties &amp; 16 portraits.`,
            `<b>2. 15 Facing Write-In Recall Spreads:</b> Every left-hand 1-minute recall summary sits opposite a spacious 8.5&nbsp;mm write-in sheet. Cover the left page, write or say key facts aloud using the free audio QR codes, then check and fix gaps immediately.`,
            `<b>3. 80 Quiz Questions, Answers &amp; Fillable Timeline:</b> Rapid short-answer retrieval questions with a compact 2-page Answer Key, a full Mock Exam Paper with colour-annotated Grade 8–9 models, and a 4-page fillable visual timeline.`,
          ]).map((b, i) => `<div class="bk-ben" style="--c:${P.kt[i + 1].main};">${b}</div>`).join('')}
        </div>
        <div class="bk-value"><b>All-in-One Value:</b> Replaces a separate revision guide, write-in workbook, mock paper &amp; audio app &middot; Genuine museum archives (zero AI artwork).</div>
        <div class="bk-series"><b>Also in the HistoryStep series:</b> ${esc(CFG.backCoverSeriesText || 'Full-Colour GCSE Visual Revision & Active Recall Guides across Edexcel Papers 1, 2 & 3')}.</div>
      </div>

      <div class="bk-zone4">
        <div class="bk-left4">
          <div class="bk-qr-card">${hubQrSvg}<div><b>Free Studio Audio &amp; Interactive Recall</b><span>${esc(CFG.backCoverQrText || 'Scan to hear all 16 two-voice 1-minute audio recaps and explore extra quizzes free at')} <b>historystep.co.uk</b></span></div></div>
          <div class="bk-disclaim">${esc(CFG.backCoverDisclaimer)}</div>
        </div>
        <div class="kdp-barcode-reserve"></div>
      </div>
    </div>
  </div>
  <div class="spine-panel">${CFG.spineText ? `<span class="spine-txt">${formatCircaHtml(CFG.spineText)}</span>` : ''}</div>
  <div class="front-panel">
    <div class="a-board-bar">
      <div class="a-board-lbl">${esc(CFG.coverBoardBar)}</div>
      <div class="a-exam-pill">${esc(CFG.coverExamPill)}</div>
    </div>
    <div class="a-hero">
      <div class="a-top-row">
        <div class="a-top-left">
          <div class="a-brand-lockup">
            ${stepLogoSvg(22, '#F6CF78', '#FFFFFF')}
            <div class="a-brand-name">HISTORY<em>STEP</em></div>
          </div>
          <div class="a-type-badge">${esc(CFG.coverTypeBadge)}</div>
          <h1 class="a-title">${balancedTitleHtml(CFG.coverTitle)}</h1>
          <div class="a-years-row"><div class="a-years">${formatCircaHtml(CFG.coverYears)}</div><i></i></div>
          ${ARGS.author && ARGS.authorOnFront ? `<div class="a-author">Written by <b>${esc(ARGS.author)}</b></div>` : ''}
        </div>
        ${audioSealHtml('#112038', '#F2C15A', '45mm')}
      </div>
    </div>
    <div class="a-frame"><img src="${coverUri}" alt="${esc(CFG.frontCoverCaption)}"></div>
    <div class="a-cap">${esc(CFG.frontCoverCaption)}</div>
    <div class="a-foot">
      <div class="a-foot-l">
        <b>${esc(CFG.coverFootBold)}</b>
        <span>${esc(CFG.coverFootSub)}</span>
      </div>
      <div class="a-url">${TOTAL_PAGES} COLOUR PAGES</div>
    </div>
  </div>
</div>
</body></html>`;

  return { html, dimensions: { coverWIn, coverHIn, spineIn: Number(spineIn.toFixed(5)), spineMm, bleedIn: BLEED_IN, trimWIn: TRIM_W_IN, trimHIn: TRIM_H_IN } };
}

function buildUploadSheetMd(dims, interiorFile, coverFile, assetCount) {
  const printCost = Number((0.85 + TOTAL_PAGES * 0.027).toFixed(2));
  const net = (price) => (price * 0.6 - printCost).toFixed(2);
  const article = ([8, 11, 18].includes(TOTAL_PAGES) || /^8/.test(String(TOTAL_PAGES))) ? 'an' : 'a';
  const descHtml = CFG.amazonDescriptionHtml || `<p><b>Stop passive highlighting &mdash; turn every 10-minute revision session into active exam recall.</b></p>
<p>Designed in one calm, structured study flow inside ${article} <b>${TOTAL_PAGES}-page full-colour 8.5 &times; 11 in paperback</b>, this HistoryStep guide combines visual revision notes, <b>${CFG.atlasMaps.length} custom full-page historical maps</b>, <b>${EXAMINED_TOPICS.length} facing Active Recall spreads</b>, ${EXPECTED_QUIZ_QS} quick-fire retrieval questions with a compact 2-page Answer Key, a built-in <b>${PAPER_PRESET.label} Mock Exam Paper with colour-annotated Grade 8&ndash;9 model answers</b>, and a <b>${L.orgCount}-page Fillable Visual Knowledge Organiser Timeline</b>.</p>
<ul>
  <li><b>Full-Colour Visual Notes &amp; Giant Maps (pp. 6&ndash;${L.part2Start - 1}):</b> Clear background context (p. 6), <b>${EXAMINED_TOPICS.length} visual topic pages</b> with genuine archival photographs, <b>${CFG.atlasMaps.length} full-page custom maps placed right beside their notes</b>, essential treaties &amp; 16 colour portraits.</li>
  <li><b>${EXAMINED_TOPICS.length} Facing Active Recall Spreads + 5-Minute Parent Check (pp. ${L.part2Start}&ndash;${L.part2End}):</b> Every left-hand <b>1-Min Recall Key</b> sits directly opposite a spacious right-hand <b>8.5&nbsp;mm write-in Recall Sheet</b>. Parents with zero History background can hold the left key while their teenager recalls aloud, then green-pen gaps immediately.</li>
  <li><b>Built-In ${PAPER_PRESET.label} Mock Exam, Annotated Models, ${EXPECTED_QUIZ_QS}-Q Quiz &amp; Timeline (pp. ${L.quizStart}&ndash;${L.orgEnd}):</b> ${EXPECTED_QUIZ_QS} quick-fire questions with a bolded 2-page Answer Key, a calm ${PAPER_PRESET.label} Quick-Map, Mock Exam Paper and colour-annotated Grade 8&ndash;9 model answers, plus a <b>${L.orgCount}-page Fillable Visual Timeline</b> &amp; Exam Clock.</li>
  <li><b>Included British Two-Voice Studio Audio &amp; Online Companion:</b> Scan inside the book with any phone camera for calm two-voice topic recaps, guided source audio tours, interactive 5-ring mind maps &amp; extra practice &mdash; no app, no login, no subscription.</li>
</ul>
<p><b>Independent study guide aligned to ${esc(CFG.coverBoardBar.replace(/^For\s+/i, ''))} (${esc(META.specCode)});</b> not endorsed by Pearson Education Ltd. ${CFG.omitStatutoryImpartiality ? '' : 'Education Act 1996 balanced historical perspectives. '}<b>Genuine museum photographs and crisp custom historical maps (zero AI artwork).</b></p>`;

  return `# Amazon KDP Upload Sheet — ${CFG.coverTitle} (${TOTAL_PAGES}p Full-Colour Master ${VERSION_LABEL})

> **Ready for £${printCost.toFixed(2)} UK Author Proof Copy (8.5 × 11 in Standard Color).** Built by \`scripts/generate_kdp_colour_revision_blurt_book.mjs --unit=${CFG.unitId}\`.

---

## 1. Paperback Metadata (Tab 1 in KDP)
| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`${CFG.title}\` |
| **Subtitle** | \`${CFG.subtitle}\` |
| **Combined Title + Subtitle** | ${CFG.title.length + 2 + CFG.subtitle.length} chars *(<= 148 char desktop-safe target)* |
| **Series** | \`${CFG.seriesName}\` |${ARGS.author ? `\n| **Primary Author** | \`${ARGS.author}\` |` : ''}
| **Publisher / Imprint** | \`HistoryStep\` |
| **Edition Number** | \`1\` |
| **Publishing Rights** | I own the copyright and hold necessary publishing rights |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Categories (Keep ALL inside Teen & Young Adult!)** | \`Young Adult > Education & Reference > History\` · \`Study Guides > GCSE\` |
| **Reading Age** | Min: \`14\` · Max: \`17\` |

### 7 Backend Keywords
${CFG.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n')}

### Ready-to-Paste Amazon Book Description (HTML)
\`\`\`html
${descHtml}
\`\`\`

---

## 2. Exact Print Settings (Tab 2 in KDP)
| Setting | Selection |
| :--- | :--- |
| **ISBN** | **New Free KDP ISBN (£0)** *(cannot reuse B&W ISBN — ink & trim changed)* |
| **Low-Content Book?** | **LEAVE UNTICKED** |
| **AI-Generated Content** | Text: \`Some sections, with extensive editing\` · **Images: \`None\`** · Translations: \`None\` |
| **Ink & Paper Type** | **Standard color interior with white paper** *(72–600p eligible on 8.5 × 11 in!)* |
| **Trim Size** | **8.5 × 11 in (215.9 × 279.4 mm)** |
| **Bleed Settings** | **${HAS_INT_BLEED ? 'Bleed (PDF only)' : 'No Bleed'}** |
| **Interior PDF Dimensions** | **${INT_W_IN} × ${INT_H_IN} in**${HAS_INT_BLEED ? ' *(for 8.5 × 11 in trim with 0.125 in top/bottom/outer bleed)*' : ''} |
| **Cover Finish** | **Matte** |
| **Manuscript PDF** | \`${interiorFile}\` (**${TOTAL_PAGES} pages exact**) |
| **Cover PDF** | \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · ${CFG.spineText ? `centred spine text` : 'unlettered navy spine'} **${dims.spineIn} in / ${dims.spineMm} mm**) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(pure empty white 56 × 34 mm box on back cover)* |

---

## 3. UK Print Cost & Royalty Table (Amazon.co.uk, 60% Tier)
- **Standard Color Print Cost (8.5 × 11 in, ${TOTAL_PAGES}p):** **£${printCost.toFixed(2)} / copy** (\`£0.85 + ${TOTAL_PAGES} × £0.027\`)

| UK List Price | Print Cost | Net Royalty / Sale |
| :---: | :---: | :---: |
${(CFG.uploadPrices || [[8.99, ''], [9.99, ' *(Recommended)*'], [10.99, '']]).map(([pr, note]) => `| **£${pr.toFixed(2)}**${note} | £${printCost.toFixed(2)} | **£${net(pr)}** |`).join('\n')}

---

## 4. Physical Proof Copy Checklist (Order Before Publishing!)
1. **Standard Color paper & bleed-through test:** Write on a Part 2 Recall sheet (p. ${L.part2Start + 1}) using a biro **and** a fineliner — check ghosting/bleed-through on 80 gsm matte paper.
2. **Real phone-camera QR scan test:** Scan the smallest Part 1 \`AUDIO\` QR (e.g., p. 7 or map companion), a Part 2 Recall QR (p. ${L.part2Start + 1}), a Who's Who Audio QR, and the Digital Hub QR (p. ${L.hubPg}) on uncoated paper under normal indoor light.
3. **Pale map fills & pastel diagrams:** Check Atlas maps, charts, and diagrams (e.g., pastel zone fills, boundary lines, data bars) to ensure labels and borders print cleanly without washing out.
4. **Grade 8–9 model highlight contrast:** Open the colour-annotated model answers and confirm yellow, blue, purple, and green highlights keep serif text razor-sharp and legible.
5. **Spine & cover alignment:** Verify trim centring, ${CFG.spineText ? `centred lettered spine (${dims.spineMm} mm)` : `unlettered navy spine (${dims.spineMm} mm)`}, and pure empty white barcode reserve.
6. **Facing Recall spreads & Answer Key:** Open \`pp. ${L.part2Start}–${L.part2Start + 1}\` flat and check \`pp. ${L.quizStart}–${L.ansEnd}\` quiz stems + 40 answers/page + \`pp. ${L.orgStart}–${L.orgEnd}\` Fillable Timeline writing lines.
`;
}

// =========================================================================
// MAIN COMPILE & 8 HARD AUTOMATED QUALITY GATES (v4 STRICT)
// =========================================================================
async function main() {
  console.log(`\n=== HistoryStep ${TOTAL_PAGES}p Full-Colour Visual Revision & Active Recall Book Engine (${VERSION_LABEL} · ${PAPER_PRESET.label}) ===`);
  console.log(`Unit: ${ARGS.unit} | Trim: 8.5×11 in Standard Color | Out: ${ARGS.outDir}`);

  const combinedTitleLen = CFG.title.length + 2 + CFG.subtitle.length;
  if (combinedTitleLen > 148) {
    throw new Error(`Combined Title + Subtitle too long (${combinedTitleLen} > 148 chars).`);
  }

  if (ARGS.uploadSheetOnly) {
    const spineIn = TOTAL_PAGES * SPINE_PER_PAGE_IN;
    const spineMm = Number((spineIn * 25.4).toFixed(3));
    const coverWIn = Number((BLEED_IN + TRIM_W_IN + spineIn + TRIM_W_IN + BLEED_IN).toFixed(4));
    const coverHIn = Number((BLEED_IN + TRIM_H_IN + BLEED_IN).toFixed(4));
    const dims = { coverWIn, coverHIn, spineIn: Number(spineIn.toFixed(5)), spineMm, bleedIn: BLEED_IN, trimWIn: TRIM_W_IN, trimHIn: TRIM_H_IN };
    const intFile = `${CFG.fileBase}-Interior-${TOTAL_PAGES}p-${VERSION_LABEL}-8.5x11.pdf`;
    const covFile = `${CFG.fileBase}-Wrap-Cover-${TOTAL_PAGES}p-${VERSION_LABEL}-8.5x11.pdf`;
    const auditPath = path.join(ARGS.outDir, 'COMMERCIAL_RIGHTS_AUDIT.json');
    let assetCount = 0;
    if (fs.existsSync(auditPath)) {
      const auditJson = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
      assetCount = Array.isArray(auditJson.images) ? auditJson.images.length : 0;
    }
    const sheetFile = CFG.uploadSheetFile || (CFG.unitId === 'cme_new' ? 'KDP_UPLOAD_SHEET_CME_COLOUR_80P_V7.md' : `KDP_UPLOAD_SHEET_${CFG.unitId.toUpperCase()}_COLOUR_${TOTAL_PAGES}P_${VERSION_LABEL.toUpperCase()}.md`);
    const sheetPath = path.join(ARGS.outDir, sheetFile);
    fs.writeFileSync(sheetPath, buildUploadSheetMd(dims, intFile, covFile, assetCount), 'utf8');
    console.log(`✅ UPLOAD SHEET ONLY (0 PDFs modified): ${sheetPath}`);
    return;
  }

  if (ARGS.coverAndSheetOnly) {
    if (!ARGS.previewDir) throw new Error('--cover-and-sheet-only requires --preview-dir=<dir> containing pXX.png previews.');
    const readLookUri = async (pgNo, rotateMap = false) => {
      const fp = path.join(ARGS.previewDir, `p${String(pgNo).padStart(2, '0')}.png`);
      if (!fs.existsSync(fp)) throw new Error(`Missing look-inside preview PNG: ${fp}`);
      let pipe = sharp(fp);
      if (rotateMap) {
        const m = await pipe.metadata();
        const left = Math.round(m.width * 0.122);
        const top = Math.round(m.height * 0.052);
        const width = Math.min(Math.round(m.width * 0.760), m.width - left);
        const height = Math.min(Math.round(m.height * 0.879), m.height - top);
        const cropped = await pipe.extract({ left, top, width, height }).png().toBuffer();
        pipe = sharp(cropped).rotate(90);
      }
      const jpg = await pipe.resize({ width: 720, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 90 }).toBuffer();
      return `data:image/jpeg;base64,${jpg.toString('base64')}`;
    };
    const lookInsideUris = {
      v1: await readLookUri(LOOK_INSIDE_PGS.v1, false),
      map: await readLookUri(LOOK_INSIDE_PGS.map, Boolean(CFG.lookInsideRotateMap)),
      blurt: await readLookUri(LOOK_INSIDE_PGS.blurt, false),
    };
    const coverUri = await prepareCoverPlateUri(CFG.coverImage, {
      cropBox: CFG.coverCropBox || null,
      photoPos: CFG.coverPhotoPos || 'centre',
      brighten: Boolean(CFG.coverBrighten),
    });
    const wrapQr = await makeQrSvg(`https://historystep.co.uk/?unit=${CFG.unitId}`, P.navy, 'wrap-hub', false);
    const wrap = buildWrapCoverHtml({ coverUri, hubQrSvg: wrapQr, lookInsideUris });
    const dims = wrap.dimensions;

    const browser = await puppeteer.launch({
      headless: 'new',
      executablePath: fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
        ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
        : undefined,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    try {
      const cPage = await browser.newPage();
      await cPage.setViewport({ width: Math.round(dims.coverWIn * 96), height: Math.round(dims.coverHIn * 96), deviceScaleFactor: 2 });
      await cPage.setContent(wrap.html, { waitUntil: 'load' });
      await cPage.evaluate(() => document.fonts.ready);

      const covAudit = await cPage.evaluate((bleedMm) => {
        const wrapRect = document.querySelector('.wrap').getBoundingClientRect();
        const bc = document.querySelector('.kdp-barcode-reserve');
        const disclaim = document.querySelector('.bk-disclaim');
        const frFoot = document.querySelector('.a-foot-l');
        const hero = document.querySelector('.a-hero');
        const spine = document.querySelector('.spine-panel');
        const spineEl = spine.querySelector('.spine-txt');
        const spineRect = spine.getBoundingClientRect();
        const spineTxtRect = spineEl ? spineEl.getBoundingClientRect() : null;
        const spineMarginLMm = spineTxtRect ? Number((((spineTxtRect.left - spineRect.left) * 25.4) / 96).toFixed(2)) : null;
        const spineMarginRMm = spineTxtRect ? Number((((spineRect.right - spineTxtRect.right) * 25.4) / 96).toFixed(2)) : null;
        const spineFontPt = spineEl ? Number(((parseFloat(getComputedStyle(spineEl).fontSize) * 72) / 96).toFixed(2)) : 0;
        const frImg = document.querySelector('.a-frame img');
        const imgRect = frImg.getBoundingClientRect();
        const natDiff = Math.abs(frImg.naturalWidth / frImg.naturalHeight - imgRect.width / imgRect.height);
        const covTxt = document.body.innerText || '';
        const frontTxt = document.querySelector('.front-panel')?.innerText || '';
        return {
          ovX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          ovY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
          bcBg: getComputedStyle(bc).backgroundColor,
          bcTxt: (bc.innerText || '').trim(),
          spineTxt: (spine.innerText || '').trim(),
          spineMarginLMm,
          spineMarginRMm,
          spineFontPt,
          bcBotMm: Number((((wrapRect.bottom - bc.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
          disBotMm: Number((((wrapRect.bottom - disclaim.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
          frBotMm: Number((((wrapRect.bottom - frFoot.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
          upperToPhotoGapPx: Math.round(imgRect.top - hero.getBoundingClientRect().bottom),
          frImgDiff: Number(natDiff.toFixed(4)),
          strayBlurt: /\bblurt/i.test(covTxt),
          hasKT: /\bKT\s*\d/i.test(covTxt),
          hasCompleteCourse: /complete\s+course/i.test(covTxt),
          hasBirthSuez: /birth of israel|suez/i.test(covTxt),
          hasFrontBalancedImpartial: /balanced|impartial/i.test(frontTxt),
        };
      }, dims.bleedIn * 25.4);

      const spineOk = CFG.spineText
        ? (covAudit.spineTxt !== '' && covAudit.spineFontPt >= 7.5 && covAudit.spineMarginLMm >= 1.6 && covAudit.spineMarginRMm >= 1.6)
        : (covAudit.spineTxt === '');
      const covPass =
        covAudit.ovX <= 1 && covAudit.ovY <= 1 &&
        covAudit.bcBg === 'rgb(255, 255, 255)' && covAudit.bcTxt === '' &&
        spineOk &&
        covAudit.bcBotMm >= 6.35 && covAudit.disBotMm >= 6.35 && covAudit.frBotMm >= 6.35 &&
        covAudit.upperToPhotoGapPx >= 0 && covAudit.frImgDiff <= 0.04 &&
        !covAudit.strayBlurt && !covAudit.hasKT && !covAudit.hasCompleteCourse &&
        !covAudit.hasBirthSuez && !covAudit.hasFrontBalancedImpartial;

      console.log(`  8. Wrap Cover Gate:         ${covPass ? 'PASS' : 'FAIL'}`, JSON.stringify(covAudit));
      await cPage.screenshot({ path: path.join(ARGS.previewDir, 'kdp_wrap_cover.png') });
      if (!covPass) {
        process.exitCode = 1;
        throw new Error(`Wrap cover gate failed: ${JSON.stringify(covAudit)}`);
      }
      fs.mkdirSync(ARGS.outDir, { recursive: true });
      const covFile = `${CFG.fileBase}-Wrap-Cover-${TOTAL_PAGES}p-${VERSION_LABEL}-8.5x11.pdf`;
      const covPath = path.join(ARGS.outDir, covFile);
      const covBuf = await cPage.pdf({
        width: `${dims.coverWIn}in`,
        height: `${dims.coverHIn}in`,
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
        margin: { top: '0in', right: '0in', bottom: '0in', left: '0in' },
      });
      fs.writeFileSync(covPath, covBuf);
      const covParsed = await pdfParse(Buffer.from(covBuf));
      if (covParsed.numpages !== 1) throw new Error(`Cover pdf-parse mismatch: ${covParsed.numpages}`);
      console.log(`✅ WRAP COVER ONLY (0 interior PDF changes): ${covPath} | ${(covBuf.length / (1024 * 1024)).toFixed(2)} MB | ${dims.coverWIn}×${dims.coverHIn} in (spine ${dims.spineMm} mm)`);
      await cPage.close();

      const intFile = `${CFG.fileBase}-Interior-${TOTAL_PAGES}p-${VERSION_LABEL}-8.5x11.pdf`;
      const auditPath = path.join(ARGS.outDir, 'COMMERCIAL_RIGHTS_AUDIT.json');
      let assetCount = 0;
      if (fs.existsSync(auditPath)) {
        const auditJson = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
        assetCount = Array.isArray(auditJson.images) ? auditJson.images.length : 0;
      }
      const sheetFile = CFG.uploadSheetFile || (CFG.unitId === 'cme_new' ? 'KDP_UPLOAD_SHEET_CME_COLOUR_80P_V7.md' : `KDP_UPLOAD_SHEET_${CFG.unitId.toUpperCase()}_COLOUR_${TOTAL_PAGES}P_${VERSION_LABEL.toUpperCase()}.md`);
      const sheetPath = path.join(ARGS.outDir, sheetFile);
      fs.writeFileSync(sheetPath, buildUploadSheetMd(dims, intFile, covFile, assetCount), 'utf8');
      console.log(`✅ UPLOAD SHEET: ${sheetPath}`);
    } finally {
      await browser.close();
    }
    return;
  }

  // First 4 sections = KT 1 (20), KT 2 (20), KT 3 (20), Synoptic Mixed A (20) = 80 Qs exact (configurable)!
  const quizSecCount = Math.max(4, Math.ceil(EXPECTED_QUIZ_QS / 20));
  const quizSections4 = (typeof CFG.buildQuizSections === 'function' ? CFG.buildQuizSections() : UNIT.buildQuiz()).slice(0, quizSecCount);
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
  if (totalQs !== EXPECTED_QUIZ_QS) throw new Error(`Expected ${EXPECTED_QUIZ_QS} quiz questions, got ${totalQs}`);

  const hubQr = await makeQrSvg(`https://historystep.co.uk/?unit=${CFG.unitId}`, P.navy, `p${L.hubPg}-hub`);

  // Pre-render all image-bearing pages so USED_ASSETS collects EVERY single asset
  const p1 = await renderPage1Title();
  const p2 = renderPage2CopyrightMethod();
  const p3 = renderPage3Contents();
  const p4 = renderPage4Timeline();
  const p5 = await renderPage5Roadmap();
  const part1Pages = await renderInterleavedPart1();
  const refPages = await renderRefSectionPages();
  const part2DivPages = renderPart2DividerSpread();
  const part2Pages = await renderPart2FacingSpreads();
  const part3DivPages = renderPart3DividerSpread(quizSections4);
  const { quizPages, answerPages } = await renderQuizAndCompactKeys(quizSections4);
  const examPages = await renderPages72And73Exam();
  const orgPages = renderFillableTimelineOrganiserPages();
  const postOrgPages = [];
  if (Array.isArray(CFG.extraPostOrgPages) && CFG.extraPostOrgPages.length) {
    for (let pi = 0; pi < CFG.extraPostOrgPages.length; pi++) {
      const spec = CFG.extraPostOrgPages[pi];
      postOrgPages.push(await CFG.renderCustomPage(spec, L.postOrgStart + pi, {
        esc, md, loadImageUri, extractSvgRegionUri, makeQrSvg, makeSourceQrHtml, makeLessonQrHtml, findSourceTour, runningChrome, P, CFG, TOTAL_PAGES, L, TOPIC_REV_PG, MAP_PG_BY_NUM,
      }));
    }
  }
  const hubPage = renderPage79DigitalHub(hubQr);

  // GATE 1 — Hard Commercial Copyright Audit + ZERO external raster maps
  const rightsImages = [...USED_ASSETS.values()].map((u) => ({
    id: u.id,
    role: u.role,
    assetPath: u.assetPath,
    grayscale: u.grayscale,
    cropped: u.cropped,
  }));
  const rightsReport = auditKdpCommercialRights({
    unitId: CFG.unitId,
    format: 'paperback',
    market: 'WORLD',
    images: rightsImages,
    disclaimerText: CFG.backCoverDisclaimer,
    strictPaths: true,
  });
  const allowedPdMaps = new Set((CFG.allowHistoricalPdMaps || []).map((p) => String(p).replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase()));
  const rasterMapHits = [...USED_ASSETS.values()]
    .map((u) => u.assetPath)
    .filter((p) => /\.(png|jpe?g|webp)$/i.test(p) && /map/i.test(path.basename(p)) && !allowedPdMaps.has(p.toLowerCase()));

  console.log(`\n  [Gate 1] Commercial Rights: ${rightsReport.ok && rasterMapHits.length === 0 ? 'PASS' : 'FAIL'} (${rightsReport.images.length} unique assets, errors=${rightsReport.errors.length}, rasterMaps=${rasterMapHits.length})`);
  if (!rightsReport.ok || rasterMapHits.length > 0) {
    rightsReport.errors.forEach((e) => console.error('    RIGHTS ERROR:', e));
    rasterMapHits.forEach((m) => console.error('    RASTER MAP BLOCKED:', m));
    process.exit(1);
  }

  const provPage = renderPage78Provenance(rightsReport.images);
  const backPage = renderPage80BackGuide(rightsReport.images.length);

  const allPages = [
    p1, p2, p3, p4, p5,
    ...part1Pages,
    ...refPages,
    ...part2DivPages,
    ...part2Pages,
    ...part3DivPages,
    ...quizPages,
    ...answerPages,
    ...examPages,
    ...orgPages,
    ...postOrgPages,
    provPage, hubPage, backPage,
  ];
  if (allPages.length !== TOTAL_PAGES) {
    throw new Error(`Page count mismatch: expected ${TOTAL_PAGES}, got ${allPages.length}`);
  }

  const fullHtml = wrapDoc(allPages.join('\n'));
  if (ARGS.keepHtml) {
    fs.mkdirSync(path.dirname(ARGS.keepHtml), { recursive: true });
    fs.writeFileSync(ARGS.keepHtml, fullHtml, 'utf8');
  }

  if (ARGS.dumpQrsOnly) {
    fs.mkdirSync(path.dirname(path.resolve(ARGS.dumpQrsOnly)), { recursive: true });
    fs.writeFileSync(path.resolve(ARGS.dumpQrsOnly), JSON.stringify({ unitId: CFG.unitId, totalPages: TOTAL_PAGES, count: GENERATED_QR_URLS.length, qrs: GENERATED_QR_URLS }, null, 2), 'utf8');
    console.log(`✅ QR MANIFEST ONLY (${GENERATED_QR_URLS.length} QRs, 0 PDFs modified): ${ARGS.dumpQrsOnly}`);
    return;
  }

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: PAGE_W_PX, height: PAGE_H_PX, deviceScaleFactor: 2 });
    await page.emulateMediaType('print');
    await page.setContent(fullHtml, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    // v5/v4 PER-PAGE COLUMN BALANCER (Part 1 visual pages):
    // Design C locks narrative spacing tightly (`flex-start; gap: 13px`) — NEVER `space-between` between Sections 1–3!
    const fitStats = await page.evaluate((isThemeC) => {
      const out = [];
      for (const pageEl of document.querySelectorAll('.vr-page')) {
        const pgNo = Number(pageEl.getAttribute('data-page'));
        const L = pageEl.querySelector('.vr-col-l');
        const R = pageEl.querySelector('.vr-col-r');
        const anchorR = R.querySelector('.vr-maplink');
        const vrMain = pageEl.querySelector('.vr-main');
        const movers = ['sig', 'judge', 'figs', 'terms']
          .map((k) => (k === 'judge' ? pageEl.querySelector('.vj') : pageEl.querySelector(`[data-mv="${k}"]`)))
          .filter(Boolean);
        const maxFs = isThemeC ? 14.4 : parseFloat(L.dataset.fit || '13.2');
        const minFs = 10.8;
        L.style.justifyContent = 'flex-start';
        R.style.justifyContent = 'flex-start';
        if (isThemeC) {
          L.style.gap = '13px';
          R.style.gap = '10px';
        }
        const used = (col) => {
          const kids = [...col.children].filter((c) => c.getBoundingClientRect().height > 0);
          if (!kids.length) return 0;
          return kids[kids.length - 1].getBoundingClientRect().bottom - col.getBoundingClientRect().top;
        };
        const fits = (col) => col.scrollHeight <= col.clientHeight + 0.5;
        const place = (mask) => {
          movers.forEach((m, i) => {
            if (mask & (1 << i)) {
              if (anchorR) R.insertBefore(m, anchorR); else R.appendChild(m);
            } else if (m.classList.contains('vj')) {
              vrMain.after(m); // full-width band beneath both columns
            } else {
              L.appendChild(m);
            }
          });
        };
        const fitLeft = () => {
          L.style.setProperty('--fs', `${minFs}px`);
          if (!fits(L)) return null;
          let lo = minFs;
          let hi = maxFs;
          let best = minFs;
          for (let i = 0; i < 18; i++) {
            const mid = (lo + hi) / 2;
            L.style.setProperty('--fs', `${mid}px`);
            if (fits(L)) { best = mid; lo = mid; } else hi = mid;
          }
          best = Math.floor(best * 20) / 20;
          L.style.setProperty('--fs', `${best}px`);
          return best;
        };
        const fitRight = () => {
          R.style.setProperty('--rs', '1');
          if (!fits(R)) return null;
          let lo = 1;
          let hi = isThemeC ? 1.34 : 1.3;
          let best = 1;
          for (let i = 0; i < 14; i++) {
            const mid = (lo + hi) / 2;
            R.style.setProperty('--rs', String(mid));
            if (fits(R)) { best = mid; lo = mid; } else hi = mid;
          }
          best = Math.floor(best * 100) / 100;
          R.style.setProperty('--rs', String(best));
          return best;
        };
        if (isThemeC) {
          // v5d Option B+: keep .vj full-width below .vr-main, pin .v5c-kt at bottom of L, balance sig & figs cleanly!
          const termsEl = L.querySelector('.vb-terms.v5c-kt') || R.querySelector('.vb-terms.v5c-kt');
          if (termsEl) L.appendChild(termsEl);
          const mC = ['sig', 'figs'].map((k) => pageEl.querySelector(`[data-mv="${k}"]`)).filter(Boolean);
          L.style.justifyContent = 'flex-start';
          R.style.justifyContent = 'flex-start';
          L.style.gap = '8px';
          R.style.gap = '7.5px';
          const placeC = (mask) => {
            mC.forEach((m, i) => {
              if (mask & (1 << i)) {
                if (anchorR) R.insertBefore(m, anchorR); else R.appendChild(m);
              } else if (termsEl) {
                L.insertBefore(m, termsEl);
              } else {
                L.appendChild(m);
              }
            });
          };
          const fitLeftC = () => {
            L.style.setProperty('--fs', '10.6px');
            if (!fits(L)) return null;
            let lo = 10.6, hi = 12.6, best = 10.6;
            for (let i = 0; i < 18; i++) {
              const mid = (lo + hi) / 2;
              L.style.setProperty('--fs', `${mid}px`);
              if (fits(L)) { best = mid; lo = mid; } else hi = mid;
            }
            best = Math.floor(best * 20) / 20;
            L.style.setProperty('--fs', `${best}px`);
            return best;
          };
          const fitRightC = () => {
            R.style.setProperty('--rs', '0.90');
            if (!fits(R)) return null;
            let lo = 0.90, hi = 1.18, best = 0.90;
            for (let i = 0; i < 14; i++) {
              const mid = (lo + hi) / 2;
              R.style.setProperty('--rs', String(mid));
              if (fits(R)) { best = mid; lo = mid; } else hi = mid;
            }
            best = Math.floor(best * 100) / 100;
            R.style.setProperty('--rs', String(best));
            return best;
          };
          let bestC = null;
          for (let mask = 0; mask < (1 << mC.length); mask++) {
            placeC(mask);
            const rs = fitRightC();
            if (rs == null) continue;
            const fs = fitLeftC();
            if (fs == null) continue;
            const sL = L.clientHeight - used(L);
            const sR = R.clientHeight - used(R);
            // Slightly prefer sig+figs in R (mask === 3) when tight & clean
            const maskBonus = mask === 3 ? 6 : 0;
            const score = fs * 40 + rs * 50 + maskBonus - (Math.max(0, sL) + Math.max(0, sR)) * 1.4;
            if (!bestC || score > bestC.score) bestC = { mask, fs, rs, sL: Math.round(sL), sR: Math.round(sR), score };
          }
          if (!bestC) {
            placeC(3);
            R.style.setProperty('--rs', '0.90');
            const fs = fitLeftC() ?? 10.6;
            L.style.setProperty('--fs', `${fs}px`);
            bestC = { mask: 3, fs, rs: 0.90, sL: Math.round(L.clientHeight - used(L)), sR: Math.round(R.clientHeight - used(R)), score: -1 };
          } else {
            placeC(bestC.mask);
            R.style.setProperty('--rs', String(bestC.rs));
            L.style.setProperty('--fs', `${bestC.fs}px`);
          }
          // Anchor ONLY the bottom reference card when residual <= 55px (sections stay uniformly spaced!)
          if (termsEl && bestC.sL > 6 && bestC.sL <= 55) termsEl.style.marginTop = 'auto';
          const lastR = R.lastElementChild;
          if (bestC.sR > 38) {
            // Wide landscape photo pages: gently expand right-column spacing & card padding (never leave an awkward middle gap!)
            const rGap = Math.min(20, 7.5 + (bestC.sR - 30) / 4.5);
            R.style.gap = `${rGap.toFixed(1)}px`;
            const padBoost = Math.min(6, Math.floor((bestC.sR - 38) / 13));
            if (padBoost > 0) {
              R.querySelectorAll('.vr-fig.is-split, .vr-stat, .vb-sig.v5d-sig, .vb-figs.v5d-figs').forEach((el) => {
                const cs = getComputedStyle(el);
                el.style.paddingTop = `${parseFloat(cs.paddingTop) + padBoost}px`;
                el.style.paddingBottom = `${parseFloat(cs.paddingBottom) + padBoost}px`;
              });
            }
          } else if (lastR && (lastR.classList.contains('vb') || lastR.classList.contains('vr-maplink')) && bestC.sR > 6 && bestC.sR <= 38) {
            lastR.style.marginTop = 'auto';
          }
          const finalSR = Math.round(R.clientHeight - used(R));
          out.push({ pgNo, fs: bestC.fs, rs: bestC.rs, mask: bestC.mask, sL: bestC.sL, sR: finalSR, ok: fits(L) && fits(R) });
          continue;
        }
        let bestCfg = null;
        for (let mask = 0; mask < (1 << movers.length); mask++) {
          place(mask);
          const rs = fitRight();
          if (rs == null) continue;
          const fs = fitLeft();
          if (fs == null) continue;
          const sL = L.clientHeight - used(L);
          const sR = R.clientHeight - used(R);
          const score = fs * 40 + rs * 50 - (Math.max(0, sL) + Math.max(0, sR)) * 0.6;
          if (!bestCfg || score > bestCfg.score) bestCfg = { mask, fs, rs, sL: Math.round(sL), sR: Math.round(sR), score };
        }
        if (!bestCfg) {
          place(0);
          R.style.setProperty('--rs', '1');
          const fs = fitLeft() ?? minFs;
          L.style.setProperty('--fs', `${fs}px`);
          bestCfg = { mask: 0, fs, rs: 1, sL: -1, sR: -1, score: -1 };
        } else {
          place(bestCfg.mask);
          R.style.setProperty('--rs', String(bestCfg.rs));
          L.style.setProperty('--fs', `${bestCfg.fs}px`);
        }
        if (isThemeC) {
          // LOCKED RHYTHMIC SPACING: keep narrative Sections 1–3 glued uniformly; anchor ONLY bottom card if small residual
          L.style.justifyContent = 'flex-start';
          R.style.justifyContent = 'flex-start';
          const lastL = L.lastElementChild;
          if (lastL && lastL.classList.contains('vb') && bestCfg.sL > 10 && bestCfg.sL <= 48) {
            lastL.style.marginTop = 'auto';
          }
          const lastR = R.lastElementChild;
          if (lastR && bestCfg.sR > 12 && bestCfg.sR <= 58) {
            lastR.style.marginTop = 'auto';
          }
        } else {
          // Legacy Design A (CME v8 / Cold War v1)
          L.style.justifyContent = 'space-between';
          R.style.justifyContent = 'space-between';
        }
        out.push({ pgNo, fs: bestCfg.fs, rs: bestCfg.rs, mask: bestCfg.mask, sL: bestCfg.sL, sR: bestCfg.sR, ok: fits(L) && fits(R) });
      }
      return out;
    }, IS_THEME_C);
    console.log('  Part 1 balancer:', fitStats.map((f) => `p${f.pgNo}:${f.fs}px/rs${f.rs}/m${f.mask}/L${f.sL}R${f.sR}${f.ok ? '' : '!'}`).join(' '));

    // v5 Recall Key typographic scale-to-fit (pp. 32–60): grow type proportionally until the page is full.
    const rkStats = await page.evaluate(() => [...document.querySelectorAll('.rk-page')].map((pg) => {
      const body = pg.querySelector('.rk-body');
      const rows = pg.querySelector('.rk-rows');
      const fits = () => body.scrollHeight <= body.clientHeight + 0.5;
      rows.classList.add('measuring');
      let lo = 0.85;
      let hi = 1.25;
      let best = 0.85;
      for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) / 2;
        pg.style.setProperty('--rk', String(mid));
        if (fits()) { best = mid; lo = mid; } else hi = mid;
      }
      best = Math.floor(best * 100) / 100;
      pg.style.setProperty('--rk', String(best));
      const used = [...rows.children].reduce((a, c) => a + c.getBoundingClientRect().height, 0);
      const residual = Math.round(body.clientHeight - (body.scrollHeight - rows.clientHeight + used));
      rows.classList.remove('measuring');
      return { pg: Number(pg.getAttribute('data-page')), rk: best, residual, ok: fits() };
    }));
    console.log('  Recall Key scale:', rkStats.map((r) => `p${r.pg}:${r.rk}/res${r.residual}${r.ok ? '' : '!'}`).join(' '));

    // HARD DOM AUDITS (dynamic across pageCount & unit!)
    const domAudit = await page.evaluate((auditCfg) => {
      const secs = [...document.querySelectorAll('.page')];
      const overflows = [];
      const brokenImgs = [];
      const cropViolations = [];
      const vrVerdictGaps = [];
      const blurtPitches = [];
      const blurtFontChecks = [];
      const largeGaps = [];
      const bannedHits = [];
      const bannedList = [
        ['Blocked school name', new RegExp('meon' + 'cross', 'i')],
        ['History Revision Hub', /the\s+history\s+revision\s+hub/i],
        ['The History Department', /the\s+history\s+department/i],
        ['Official Edexcel', /official\s+edexcel/i],
        ['Pass 1 / Pass 2', /\bpass\s+[12]\b/i],
        ['Chip:', /\bchip:/i],
        ['Quick Navigation', /quick\s+navigation:/i],
        ['Killer Facts', /killer\s+facts/i],
        ['Colophon', /\bcolophon\b/i],
        ['Israeli / Zionist slash label', /israeli\s*\/\s*zionist/i],
        ['Singular "View" perspective label', /\b(?:israeli|zionist|arab|palestinian)\s+view\b/i],
        ...auditCfg.bannedExtra.map(([lbl, src, flags]) => [lbl, new RegExp(src, flags)]),
      ];

      for (const s of secs) {
        const pg = Number(s.getAttribute('data-page'));
        const kind = s.getAttribute('data-kind');
        const ovfY = Math.round(s.scrollHeight - s.clientHeight);
        const ovfX = Math.round(s.scrollWidth - s.clientWidth);
        if (ovfY > 1 || ovfX > 1) overflows.push({ pg, kind, ovfX, ovfY });

        const innerCheck = s.querySelectorAll('.vr-col-l, .vr-col-r, .ak2-grid, .ak2-col, .prov2-grid, .bl-body, .rk-body, .fto-stack, .spec-grid-3, .rag-card, .bp-card');
        for (const ic of innerCheck) {
          if (ic.scrollHeight > ic.clientHeight + 2) overflows.push({ pg, kind: `${kind}:${ic.className}`, ovfY: Math.round(ic.scrollHeight - ic.clientHeight) });
        }

        s.querySelectorAll('img').forEach((im) => {
          if (!im.complete || im.naturalWidth === 0) brokenImgs.push({ pg, alt: im.alt });
        });

        // Strict zero-crop check on Part 1 hero visuals, interleaved Atlas maps & Exam stimulus/model plates!
        if (['visual-rev', 'atlas-map', 'exam-stimulus', 'exam-model'].includes(kind)) {
          s.querySelectorAll('.vr-fig img, .atlas-fig img, .atlas-land-fig img, .atlas-photo img, .ex-stim-fig img').forEach((im) => {
            const fit = getComputedStyle(im).objectFit;
            const r = im.getBoundingClientRect();
            const natRatio = im.naturalWidth / im.naturalHeight;
            const renRatio = r.width / r.height;
            const diff = Math.abs(natRatio - renRatio);
            if (fit === 'cover' || diff > 0.04) {
              cropViolations.push({ pg, alt: im.alt, fit, diff: Number(diff.toFixed(4)) });
            }
          });
        }

        // Strict ZERO white-hole check above Verdict box on EVERY visual revision page!
        if (kind === 'visual-rev') {
          const pov = s.querySelector('.vr-pov-stack');
          const verd = s.querySelector('.vr-verdict');
          if (pov && verd) {
            const hole = Math.round(verd.getBoundingClientRect().top - pov.getBoundingClientRect().bottom);
            if (hole > 55) vrVerdictGaps.push({ pg, hole });
          }
        }

        if (kind === 'blurt') {
          s.querySelectorAll('.bline').forEach((bl) => {
            blurtPitches.push(bl.getBoundingClientRect().height);
          });
          const lbl = s.querySelector('.bl-col-lbl');
          const rh2 = s.querySelector('.bl-rhead h2');
          if (lbl) blurtFontChecks.push({ pg, lblFs: parseFloat(getComputedStyle(lbl).fontSize), h2Fs: rh2 ? parseFloat(getComputedStyle(rh2).fontSize) : 0 });
        }

        // Strict bottom gap check across ALL interior pages! (Tightened to <= 60px for .c-inner custom-focus/exam pages)
        if (!['title', 'visual-rev'].includes(kind)) {
          const footer = s.querySelector('.run-foot');
          const body = s.querySelector('.page-body, .p2-body, .bl-body, .rk-body, .c-inner');
          if (footer && body) {
            const kids = [...body.children].filter((ch) => ch.tagName !== 'FOOTER');
            let maxBot = 0;
            for (const ch of kids) {
              const r = ch.getBoundingClientRect();
              if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
            }
            const gap = Math.round(footer.getBoundingClientRect().top - maxBot);
            const maxAllowed = auditCfg.isThemeC && ['custom-focus', 'exam-stimulus', 'exam-model'].includes(kind) ? 60 : 85;
            if (gap > maxAllowed) largeGaps.push({ pg, kind, gap });
          }
        }
        // Permanent hard-fail inter-child vertical gap lock (prevents hidden margin-top:auto canyons!)
        if (['copyright', 'contents', 'roadmap', 'exam-quick-map', 'exam-practice-bank', 'exam-stimulus', 'exam-model', 'digital-hub', 'edition-details', 'custom-focus'].includes(kind)) {
          const cont = s.querySelector('.c-inner, .page-body');
          if (cont) {
            const kids = [...cont.children].filter((ch) => {
              const r = ch.getBoundingClientRect();
              return r.height > 0 && ch.tagName !== 'FOOTER';
            });
            for (let ki = 1; ki < kids.length; ki++) {
              const ig = Math.round(kids[ki].getBoundingClientRect().top - kids[ki - 1].getBoundingClientRect().bottom);
              if (ig > 38) largeGaps.push({ pg, kind, gap: ig, type: 'internalGap' });
            }
          }
        }
        // Theme C seam-free masthead + zero dangling vertical perspective border checks
        if (auditCfg.isThemeC && (kind === 'visual-rev' || kind === 'custom-focus')) {
          const vhEl = s.querySelector('header.vh');
          const stripEl = s.querySelector('.c-edge-strip');
          if (vhEl && stripEl) {
            const sGap = Math.round((stripEl.getBoundingClientRect().top - vhEl.getBoundingClientRect().bottom) * 10) / 10;
            if (Math.abs(sGap) > 0.5) overflows.push({ pg, kind: `${kind}:stripSeam`, ovfY: sGap });
          }
        }
        if (auditCfg.isThemeC && kind === 'visual-rev') {
          for (const col of s.querySelectorAll('.vj-col')) {
            const cs = getComputedStyle(col);
            const hasBg = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
            if (!hasBg && parseFloat(cs.borderLeftWidth) > 0) {
              overflows.push({ pg, kind: 'visual-rev:vjDeadBar', ovfY: 1 });
            }
          }
        }

        const txt = s.innerText || '';
        for (const [label, re] of bannedList) {
          if (re.test(txt)) bannedHits.push({ pg, label });
        }
        if (![2, auditCfg.provPg].includes(pg)) {
          if (/\b(?:Public Domain|CC BY-SA|CC0(?:\s+1\.0)?)\b/i.test(txt)) {
            bannedHits.push({ pg, label: 'InlinePD/LicenceTag' });
          }
        }
        if (pg !== 2 && /\bblurt/i.test(txt)) {
          bannedHits.push({ pg, label: 'StrayBlurtLabel' });
        }
      }

      const p78Text = document.querySelector(`.page[data-page="${auditCfg.provPg}"]`)?.innerText || '';
      const p78RawUrls = (p78Text.match(/https?:\/\/\S+/gi) || []).length;

      const avgBlurtPx = blurtPitches.length ? blurtPitches.reduce((a, b) => a + b, 0) / blurtPitches.length : 0;
      const avgBlurtMm = (avgBlurtPx * 25.4) / 96;
      const minBlLblFs = blurtFontChecks.length ? Math.min(...blurtFontChecks.map((x) => x.lblFs)) : 0;
      const minBlH2Fs = blurtFontChecks.length ? Math.min(...blurtFontChecks.map((x) => x.h2Fs)) : 0;
      const minVrFs = Math.min(...[...document.querySelectorAll('.vr-col-l')].map((el) => parseFloat(el.style.getPropertyValue('--fs')) || 0));
      const p5MaxSubGap = (() => {
        let maxG = 0;
        document.querySelectorAll('.page[data-page="5"] .spec-col').forEach((col) => {
          const subs = [...col.querySelectorAll('.spec-sub')];
          for (let i = 1; i < subs.length; i++) {
            const g = Math.round(subs[i].getBoundingClientRect().top - subs[i - 1].getBoundingClientRect().bottom);
            if (g > maxG) maxG = g;
          }
        });
        return maxG;
      })();
      const quizStemFs = parseFloat(getComputedStyle(document.querySelector(`.page[data-page="${auditCfg.quizStart}"] .q-stem`)).fontSize);
      const akRowFs = parseFloat(getComputedStyle(document.querySelector(`.page[data-page="${auditCfg.ansStart}"] .ak2-row`)).fontSize);

      const bleedViolations = [];
      if (auditCfg.hasIntBleed) {
        for (const s of secs) {
          const pg = Number(s.getAttribute('data-page'));
          const sr = s.getBoundingClientRect();
          const isRecto = s.classList.contains('recto');
          const minL = isRecto ? 46 : 34;
          const minR = isRecto ? 34 : 46;
          const walker = document.createTreeWalker(s, NodeFilter.SHOW_TEXT, null);
          let node;
          while ((node = walker.nextNode())) {
            const val = (node.nodeValue || '').trim();
            if (!val) continue;
            const par = node.parentElement;
            if (!par || par.closest('.c-edge-strip') || par.closest('.pd-hero-wm')) continue;
            if (getComputedStyle(par).display === 'none' || getComputedStyle(par).visibility === 'hidden') continue;
            const rng = document.createRange();
            rng.selectNodeContents(node);
            const rects = [...rng.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
            for (const r of rects) {
              const dL = r.left - sr.left;
              const dR = sr.right - r.right;
              const dT = r.top - sr.top;
              const dB = sr.bottom - r.bottom;
              if (dL < minL || dR < minR || dT < 32 || dB < 30) {
                bleedViolations.push({ pg, txt: val.slice(0, 28), dL: Math.round(dL), dR: Math.round(dR), dT: Math.round(dT), dB: Math.round(dB) });
                if (bleedViolations.length >= 25) break;
              }
            }
            if (bleedViolations.length >= 25) break;
          }
          if (bleedViolations.length >= 25) break;
        }
      }

      return {
        pageCount: secs.length,
        overflows,
        brokenImgs,
        cropViolations,
        vrVerdictGaps,
        avgBlurtMm: Number(avgBlurtMm.toFixed(2)),
        minBlLblFs: Number(minBlLblFs.toFixed(1)),
        minBlH2Fs: Number(minBlH2Fs.toFixed(1)),
        minVrFs: Number(minVrFs.toFixed(2)),
        p5MaxSubGap,
        quizStemFs: Number(quizStemFs.toFixed(1)),
        akRowFs: Number(akRowFs.toFixed(1)),
        largeGaps,
        bannedHits,
        bleedViolations,
        p78RawUrls,
        strayAsterisks: (document.body.innerText.match(/\*\*|\*/g) || []).length,
      };
    }, {
      provPg: L.provPg,
      quizStart: L.quizStart,
      ansStart: L.ansStart,
      hasIntBleed: HAS_INT_BLEED,
      isThemeC: IS_THEME_C,
      bannedExtra: CFG.bannedExtra || [],
    });

    // Gate 5: 80-Q uniqueness & zero pips
    const seenQ = new Set();
    let dupQs = 0;
    let pipHits = 0;
    quizSections4.forEach((s) => s.questions.forEach((q) => {
      const k = q.q.toLowerCase().trim();
      if (seenQ.has(k)) dupQs++;
      seenQ.add(k);
      if (q.pips || /▸/.test(q.q) || /▸/.test(q.a)) pipHits++;
    }));

    // Gate 6: Zero topic overlap between Knowledge Practice Stems & unseen mocks
    const stripCmdPrefix = (str) => String(str || '')
      .toLowerCase()
      .replace(/^explain one consequence of (the )?/i, '')
      .replace(/^write a narrative account analysing the key events (leading to |of |in )?(the )?/i, '')
      .replace(/^explain the importance of (the )?/i, '')
      .replace(/^describe one feature of (the )?/i, '')
      .replace(/^give two things you can infer from source [abc] about (the )?/i, '')
      .replace(/^explain why (the )?/i, '')
      .replace(/^how useful are sources [abc] and [abc] for an enquiry into (the )?/i, '')
      .replace(/^study interpretations 1 and 2\.?\s*they give different views about (the )?/i, '')
      .replace(/^suggest one reason why interpretations 1 and 2 give different views about (the )?/i, '')
      .replace(/^how far do you agree with interpretation [12] about (the )?/i, '')
      .replace(/^how could you follow up source [ab] to find out more about (the )?/i, '')
      .replace(/\s*what is the main difference between these views\??/i, '')
      .replace(/\s*in the years\s*/gi, ' ')
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const stopW = new Set(['the','of','to','in','for','and','a','an','from','leading','key','events','relations','between','israel','egypt','palestine','middle','east','conflict','war','years','policies','towards','germany','german']);
    const tokSet = (s) => new Set(stripCmdPrefix(s).split(' ').filter((w) => w.length >= 3 && !stopW.has(w)));
    const unitMocks = mockPresetsAll[CFG.unitId] || [];
    const mockStems = unitMocks.flatMap((m) => (m.questions || []).map((q) => String(q.stem || '')));
    const practiceStems = CFG.examPracticeBank.flatMap((g) => g.items.map((it) => it.stem));
    const mockOverlaps = practiceStems.filter((st) => {
      const a = stripCmdPrefix(st);
      const ta = tokSet(st);
      return mockStems.some((ms) => {
        const b = stripCmdPrefix(ms);
        if (a === b) return true;
        const tb = tokSet(ms);
        if (ta.size < 2 || tb.size < 2) return false;
        let hit = 0;
        for (const w of ta) if (tb.has(w)) hit++;
        return hit / Math.min(ta.size, tb.size) >= 0.75;
      });
    });

    const badQrs = GENERATED_QR_URLS.filter((q) => !q.url.startsWith('https://historystep.co.uk/') || q.url.includes('#'));

    // v5 balance gates: no visual page may leave > 80px unused in either column; Recall Key rows are unboxed
    // (hairline rules only), so up to 120px of residual reads as row leading rather than a visible hole.
    const maxColGap = IS_THEME_C ? 65 : 80;
    const colGaps = fitStats.filter((f) => !f.ok || f.sL > maxColGap || f.sR > maxColGap);
    const rkBad = rkStats.filter((r) => !r.ok || r.residual > 120);
    const g4Pass =
      domAudit.avgBlurtMm >= 8.3 && domAudit.avgBlurtMm <= 8.7 &&
      domAudit.minBlLblFs >= 8.5 && domAudit.minBlH2Fs >= 11.5 &&
      domAudit.minVrFs >= 10.5 && domAudit.cropViolations.length === 0 &&
      colGaps.length === 0 && rkBad.length === 0 && domAudit.largeGaps.length === 0;

    const bleedOk = !HAS_INT_BLEED || domAudit.bleedViolations.length === 0;
    console.log(`\n=== 8 HARD AUTOMATED QUALITY GATES (${VERSION_LABEL} · ${TOTAL_PAGES}p MASTER) ===`);
    console.log(`  1. Rights & 0 Raster Maps:  ${rightsReport.ok && rasterMapHits.length === 0 ? 'PASS' : 'FAIL'} (${rightsReport.images.length} assets, rasterMaps=${rasterMapHits.length})`);
    console.log(`  2. Exact ${TOTAL_PAGES}-Page Count:     ${domAudit.pageCount === TOTAL_PAGES ? 'PASS' : 'FAIL'} (${domAudit.pageCount})`);
    console.log(`  3. Zero Overflow & Broken:  ${domAudit.overflows.length === 0 && domAudit.brokenImgs.length === 0 ? 'PASS' : 'FAIL'} (ovf=${domAudit.overflows.length}, broken=${domAudit.brokenImgs.length})`, domAudit.overflows, domAudit.brokenImgs);
    console.log(`  4. Gaps, 0-Crop & Fonts:    ${g4Pass ? 'PASS' : 'FAIL'} (blurt=${domAudit.avgBlurtMm}mm, blLbl=${domAudit.minBlLblFs}px, blH2=${domAudit.minBlH2Fs}px, minVrFs=${domAudit.minVrFs}px, p5SubGap=${domAudit.p5MaxSubGap}px, qStem=${domAudit.quizStemFs}px, akRow=${domAudit.akRowFs}px, crops=${domAudit.cropViolations.length}, colGaps=${colGaps.length}, rkBad=${rkBad.length}, gaps=${domAudit.largeGaps.length})`, domAudit.cropViolations, colGaps, rkBad, domAudit.largeGaps);
    console.log(`  5. ${EXPECTED_QUIZ_QS}-Q Unique / 0 Pips:    ${totalQs === EXPECTED_QUIZ_QS && dupQs === 0 && pipHits === 0 ? 'PASS' : 'FAIL'} (total=${totalQs}, dupQ=${dupQs}, pips=${pipHits})`);
    console.log(`  6. Zero Mock Stem Overlap:  ${mockOverlaps.length === 0 ? 'PASS' : 'FAIL'} (${mockOverlaps.length})`, mockOverlaps);
    console.log(`  7. Banned / * / p${L.provPg} URLs:   ${domAudit.bannedHits.length === 0 && badQrs.length === 0 && domAudit.strayAsterisks === 0 && domAudit.p78RawUrls === 0 && bleedOk ? 'PASS' : 'FAIL'} (banned=${domAudit.bannedHits.length}, badQrs=${badQrs.length}, stray*=${domAudit.strayAsterisks}, p${L.provPg}Urls=${domAudit.p78RawUrls}, bleedTxt=${domAudit.bleedViolations.length})`, domAudit.bannedHits, badQrs, domAudit.bleedViolations);

    if (ARGS.previewDir) {
      fs.mkdirSync(ARGS.previewDir, { recursive: true });
      const shotPages = ARGS.allPreviews
        ? Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1)
        : (CFG.previewShotPages || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 19, 21, 22, 23, 24, 25, 27, 28, 29, 30, 31, 32, 33, 60, 61, 62, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80]);
      for (const pgNo of shotPages) {
        const el = await page.$(`.page[data-page="${pgNo}"]`);
        if (el) await el.screenshot({ path: path.join(ARGS.previewDir, `p${String(pgNo).padStart(2, '0')}.png`) });
      }
      console.log(`  Preview PNGs saved → ${ARGS.previewDir} (${shotPages.length} pages)`);
    }

    const intFailed =
      !rightsReport.ok || rasterMapHits.length > 0 || domAudit.pageCount !== TOTAL_PAGES ||
      domAudit.overflows.length > 0 || domAudit.brokenImgs.length > 0 || !g4Pass || !bleedOk ||
      domAudit.bannedHits.length > 0 || domAudit.strayAsterisks > 0 || domAudit.p78RawUrls > 0 ||
      mockOverlaps.length > 0 || badQrs.length > 0 || dupQs > 0 || pipHits > 0;

    if (intFailed) {
      console.error('\n❌ INTERIOR GATE FAILED — fix issues before shipping PDFs.');
      process.exitCode = 1;
      return;
    }

    // Capture 3 sharp "Look Inside" miniatures
    const snapLookInside = async (pgNo, rotateMap = false) => {
      const el = await page.$(`.page[data-page="${pgNo}"]`);
      const png = await el.screenshot({ type: 'png' });
      let pipe = sharp(png);
      if (rotateMap) {
        const m = await pipe.metadata();
        const left = Math.round(m.width * 0.122);
        const top = Math.round(m.height * 0.052);
        const width = Math.min(Math.round(m.width * 0.760), m.width - left);
        const height = Math.min(Math.round(m.height * 0.879), m.height - top);
        const cropped = await pipe.extract({ left, top, width, height }).png().toBuffer();
        pipe = sharp(cropped).rotate(90);
      }
      const jpg = await pipe.resize({ width: 720, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 90 }).toBuffer();
      return `data:image/jpeg;base64,${jpg.toString('base64')}`;
    };
    const lookInsideUris = {
      v1: await snapLookInside(LOOK_INSIDE_PGS.v1, false),
      map: await snapLookInside(LOOK_INSIDE_PGS.map, Boolean(CFG.lookInsideRotateMap)),
      blurt: await snapLookInside(LOOK_INSIDE_PGS.blurt, false),
    };

    // Emit Interior PDF (8.5×11 in No-Bleed, or 8.625×11.25 in KDP Bleed)
    fs.mkdirSync(ARGS.outDir, { recursive: true });
    const intFile = `${CFG.fileBase}-Interior-${TOTAL_PAGES}p-${VERSION_LABEL}-8.5x11.pdf`;
    const intPath = path.join(ARGS.outDir, intFile);
    const intBuf = await page.pdf({
      width: `${INT_W_IN}in`,
      height: `${INT_H_IN}in`,
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
      margin: { top: '0in', right: '0in', bottom: '0in', left: '0in' },
    });
    fs.writeFileSync(intPath, intBuf);
    const intParsed = await pdfParse(Buffer.from(intBuf));
    if (intParsed.numpages !== TOTAL_PAGES) throw new Error(`Interior pdf-parse mismatch: expected ${TOTAL_PAGES}, got ${intParsed.numpages}`);
    console.log(`\n✅ INTERIOR PDF: ${intPath} | ${(intBuf.length / (1024 * 1024)).toFixed(2)} MB | pdf-parse pages: ${intParsed.numpages}`);

    // Build & Audit Full-Bleed Wraparound Cover PDF
    registerAsset(CFG.coverImage, 1, 'Wrap Front Plate', { cropped: true });
    const coverUri = await prepareCoverPlateUri(CFG.coverImage, {
      cropBox: CFG.coverCropBox || null,
      photoPos: CFG.coverPhotoPos || 'centre',
      brighten: Boolean(CFG.coverBrighten),
    });
    const wrapQr = await makeQrSvg(`https://historystep.co.uk/?unit=${CFG.unitId}`, P.navy, 'wrap-hub', false);
    const wrap = buildWrapCoverHtml({ coverUri, hubQrSvg: wrapQr, lookInsideUris });
    const dims = wrap.dimensions;

    const cPage = await browser.newPage();
    await cPage.setViewport({ width: Math.round(dims.coverWIn * 96), height: Math.round(dims.coverHIn * 96), deviceScaleFactor: 2 });
    await cPage.setContent(wrap.html, { waitUntil: 'load' });
    await cPage.evaluate(() => document.fonts.ready);

    const covAudit = await cPage.evaluate((bleedMm) => {
      const wrapRect = document.querySelector('.wrap').getBoundingClientRect();
      const bc = document.querySelector('.kdp-barcode-reserve');
      const disclaim = document.querySelector('.bk-disclaim');
      const frFoot = document.querySelector('.a-foot-l');
      const hero = document.querySelector('.a-hero');
      const spine = document.querySelector('.spine-panel');
      const spineEl = spine.querySelector('.spine-txt');
      const spineRect = spine.getBoundingClientRect();
      const spineTxtRect = spineEl ? spineEl.getBoundingClientRect() : null;
      const spineMarginLMm = spineTxtRect ? Number((((spineTxtRect.left - spineRect.left) * 25.4) / 96).toFixed(2)) : null;
      const spineMarginRMm = spineTxtRect ? Number((((spineRect.right - spineTxtRect.right) * 25.4) / 96).toFixed(2)) : null;
      const spineFontPt = spineEl ? Number(((parseFloat(getComputedStyle(spineEl).fontSize) * 72) / 96).toFixed(2)) : 0;
      const frImg = document.querySelector('.a-frame img');
      const imgRect = frImg.getBoundingClientRect();
      const natDiff = Math.abs(frImg.naturalWidth / frImg.naturalHeight - imgRect.width / imgRect.height);
      const covTxt = document.body.innerText || '';
      const frontTxt = document.querySelector('.front-panel')?.innerText || '';
      return {
        ovX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        ovY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        bcBg: getComputedStyle(bc).backgroundColor,
        bcTxt: (bc.innerText || '').trim(),
        spineTxt: (spine.innerText || '').trim(),
        spineMarginLMm,
        spineMarginRMm,
        spineFontPt,
        bcBotMm: Number((((wrapRect.bottom - bc.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
        disBotMm: Number((((wrapRect.bottom - disclaim.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
        frBotMm: Number((((wrapRect.bottom - frFoot.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
        upperToPhotoGapPx: Math.round(imgRect.top - hero.getBoundingClientRect().bottom),
        frImgDiff: Number(natDiff.toFixed(4)),
        strayBlurt: /\bblurt/i.test(covTxt),
        hasKT: /\bKT\s*\d/i.test(covTxt),
        hasCompleteCourse: /complete\s+course/i.test(covTxt),
        hasBirthSuez: /birth of israel|suez/i.test(covTxt),
        hasFrontBalancedImpartial: /balanced|impartial/i.test(frontTxt),
      };
    }, dims.bleedIn * 25.4);

    const spineOk = CFG.spineText
      ? (covAudit.spineTxt !== '' && covAudit.spineFontPt >= 7.5 && covAudit.spineMarginLMm >= 1.6 && covAudit.spineMarginRMm >= 1.6)
      : (covAudit.spineTxt === '');
    const covPass =
      covAudit.ovX <= 1 && covAudit.ovY <= 1 &&
      covAudit.bcBg === 'rgb(255, 255, 255)' && covAudit.bcTxt === '' &&
      spineOk &&
      covAudit.bcBotMm >= 6.35 && covAudit.disBotMm >= 6.35 && covAudit.frBotMm >= 6.35 &&
      covAudit.upperToPhotoGapPx >= 0 && covAudit.frImgDiff <= 0.04 &&
      !covAudit.strayBlurt && !covAudit.hasKT && !covAudit.hasCompleteCourse &&
      !covAudit.hasBirthSuez && !covAudit.hasFrontBalancedImpartial;

    console.log(`  8. Wrap Cover Gate:         ${covPass ? 'PASS' : 'FAIL'}`, JSON.stringify(covAudit));
    if (ARGS.previewDir) {
      await cPage.screenshot({ path: path.join(ARGS.previewDir, 'kdp_wrap_cover.png') });
    }
    if (!covPass) {
      process.exitCode = 1;
      throw new Error(`Wrap cover gate failed: ${JSON.stringify(covAudit)}`);
    }

    const covFile = `${CFG.fileBase}-Wrap-Cover-${TOTAL_PAGES}p-${VERSION_LABEL}-8.5x11.pdf`;
    const covPath = path.join(ARGS.outDir, covFile);
    const covBuf = await cPage.pdf({
      width: `${dims.coverWIn}in`,
      height: `${dims.coverHIn}in`,
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
      margin: { top: '0in', right: '0in', bottom: '0in', left: '0in' },
    });
    fs.writeFileSync(covPath, covBuf);
    const covParsed = await pdfParse(Buffer.from(covBuf));
    if (covParsed.numpages !== 1) throw new Error(`Cover pdf-parse mismatch: ${covParsed.numpages}`);
    console.log(`✅ WRAP COVER PDF: ${covPath} | ${(covBuf.length / (1024 * 1024)).toFixed(2)} MB | ${dims.coverWIn}×${dims.coverHIn} in (spine ${dims.spineMm} mm)`);
    await cPage.close();

    const sheetFile = CFG.uploadSheetFile || (CFG.unitId === 'cme_new' ? 'KDP_UPLOAD_SHEET_CME_COLOUR_80P_V7.md' : `KDP_UPLOAD_SHEET_${CFG.unitId.toUpperCase()}_COLOUR_${TOTAL_PAGES}P_${VERSION_LABEL.toUpperCase()}.md`);
    const sheetPath = path.join(ARGS.outDir, sheetFile);
    fs.writeFileSync(sheetPath, buildUploadSheetMd(dims, intFile, covFile, rightsReport.images.length), 'utf8');
    fs.writeFileSync(path.join(ARGS.outDir, 'COMMERCIAL_RIGHTS_AUDIT.json'), JSON.stringify({ ...rightsReport, creditsHtml: undefined }, null, 2), 'utf8');
    if (ARGS.dumpQrs) {
      fs.mkdirSync(path.dirname(path.resolve(ARGS.dumpQrs)), { recursive: true });
      fs.writeFileSync(path.resolve(ARGS.dumpQrs), JSON.stringify({ unitId: CFG.unitId, totalPages: TOTAL_PAGES, count: GENERATED_QR_URLS.length, qrs: GENERATED_QR_URLS }, null, 2), 'utf8');
      console.log(`✅ QR MANIFEST (${GENERATED_QR_URLS.length} QRs): ${ARGS.dumpQrs}`);
    }
    console.log(`✅ UPLOAD SHEET: ${sheetPath}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌ FATAL:', err);
  process.exit(1);
});
