// scripts/audit_mock_calibration_and_hygiene.cjs
// Permanent Mock Calibration & Hygiene Gate across printable mock HTMLs & JS mock banks.
//
// Usage:
//   node scripts/audit_mock_calibration_and_hygiene.cjs
//   node scripts/audit_mock_calibration_and_hygiene.cjs --strict

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const STRICT = process.argv.includes('--strict');

const EXPANDED_LLM_SHEEN_RX =
  /\b(nuanced|glittering|undeniably|unquestionably|wrecking ball|trailblazers?|(?<!Bayeux\s)tapestry|catalysed|catalyzed|galvanised|galvanized|cornerstone|bedrock|monolithic|indispensable)\b/gi;

const AI_SHEEN_PATTERNS = [
  { label: 'etiology', rx: /\betiology\b/i },
  { label: 'manifestations', rx: /\bmanifestations?\b/i },
  { label: 'top-down relationship', rx: /\btop-down relationship\b/i },
  { label: 'overarching', rx: /\boverarching\b/i },
  { label: 'baseline punishment', rx: /\bbaseline punishments?\b/i },
  { label: 'criminalising rural survival', rx: /\bcriminalising rural survival\b/i },
  { label: 'holistic', rx: /\bholistic\b/i },
  { label: 'paradigm', rx: /\bparadigm\b/i },
  { label: 'hegemony', rx: /\bhegemony\b/i },
  { label: 'multifaceted', rx: /\bmultifaceted\b/i },
  { label: 'systemic framework', rx: /\bsystemic framework\b/i },
  { label: 'explanatory framework', rx: /\bexplanatory framework\b/i },
  { label: 'institutional monopoly', rx: /\binstitutional monopoly\b/i },
  { label: 'theological framework', rx: /\btheological framework\b/i },
];

const OCR_CHAPTER_CITATION_RX =
  /\b(?:Plutarch|Arrian|Diodorus(?:\s+Siculus)?|Herodotus|Livy|Suetonius|(?:Cassius\s+)?Dio|Cicero|Virgil|Horace|Tacitus|Polybius|Appian|Velleius|Thucydides|Xenophon|Aeschylus|Justin|Ctesias)\s+(?:(?:Life\s+of\s+\w+|Alex\.|Ant\.|Caes\.|Pomp\.|Aug\.|Odes|Aeneid)\s+)?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?/;

const GOOGLE_FONTS_RX = /fonts\.(?:googleapis|gstatic)\.com/i;
const SCHOOL_NAME_RX = new RegExp('\\b' + ['meon', 'cross'].join('') + '\\b', 'i');

function rel(p) {
  return path.relative(ROOT, p).replace(/\\/g, '/');
}

function stripTags(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&bull;|&#8226;/gi, '•')
    .replace(/&ndash;|&#8211;/gi, '–')
    .replace(/&mdash;|&#8212;/gi, '—')
    .replace(/&lsquo;|&rsquo;|&#8216;|&#8217;/gi, "'")
    .replace(/&ldquo;|&rdquo;|&#8220;|&#8221;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function normStem(s) {
  return stripTags(s)
    .toLowerCase()
    .replace(/^\(?(?:q?\d+[a-z]*|\([a-z]+\)|\([ivx]+\))\s*[).:\-•]?\s*/i, '')
    .replace(/\[\d+\s*marks?\]|\(\d+\s*marks?\)/gi, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractBalancedDivs(html, className) {
  const results = [];
  const openRx = new RegExp(`<div\\b[^>]*class="(?:[^"]*\\s)?${className}(?:\\s[^"]*)?"[^>]*>`, 'gi');
  let m;
  while ((m = openRx.exec(html))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const tagRx = /<\/?div\b[^>]*>/gi;
    tagRx.lastIndex = i;
    let t;
    let endIdx = html.length;
    while ((t = tagRx.exec(html))) {
      if (t[0].startsWith('</')) depth--;
      else depth++;
      if (depth === 0) {
        endIdx = t.index;
        break;
      }
    }
    results.push({ start: m.index, inner: html.slice(i, endIdx) });
  }
  return results;
}

// Extract model prose blocks from each mark-scheme HTML family, along with marks if detectable.
function extractHtmlModelBlocks(html, family) {
  const blocks = [];
  const detectMarksBefore = (pos) => {
    const before = html.slice(Math.max(0, pos - 3000), pos);
    const mm = [...before.matchAll(/\[(\d+)\s*marks?\]|(\d+)\s*marks?\b/gi)];
    return mm.length ? Number(mm[mm.length - 1][1] || mm[mm.length - 1][2]) : 0;
  };

  if (family === 'igcse_edexcel') {
    for (const d of extractBalancedDivs(html, 'ms-exemplar')) {
      const cleaned = d.inner.replace(/<strong[^>]*>[^<]*(?:Exemplar|Indicative|Model|Level|Band|Word Count)[^<]*<\/strong>/gi, ' ');
      blocks.push({ marks: detectMarksBefore(d.start), text: stripTags(cleaned) });
    }
  } else if (family === 'cie') {
    const cardParts = html.split(/<div class="ms-card"[^>]*>/i).slice(1);
    for (const part of cardParts) {
      if (/Generic Level Descriptors/i.test(part.slice(0, 300))) continue;
      const pillM = part.match(/class="mark-pill"[^>]*>\s*(\d+)\s*m\b/i);
      const marks = pillM ? Number(pillM[1]) : 0;
      const divM = part.match(/Indicative[^<]*<\/strong><\/p>\s*<div>([\s\S]*?)<\/div>/i);
      if (divM) {
        blocks.push({ marks, text: stripTags(divM[1]) });
      }
    }
  } else if (family === 'aqa_p2a') {
    for (const d of extractBalancedDivs(html, 'wagoll-prose')) {
      blocks.push({ marks: detectMarksBefore(d.start) || 8, text: stripTags(d.inner) });
    }
  } else if (family === 'edexcel_medicine' || family === 'weimar_nazi_germany') {
    for (const d of extractBalancedDivs(html, 'model-answer')) {
      const titleM = d.inner.match(/class="[^"]*model-answer-title[^"]*"[^>]*>[\s\S]*?(\d+)\s*\/\s*\d+\s*Marks/i)
        || d.inner.match(/Exemplar\s+Answer\s*\((\d+)\s*(?:\+\s*\d+\s*SPaG\s*)?marks?\)/i);
      const marks = titleM ? Number(titleM[1]) : detectMarksBefore(d.start);
      const cleaned = d.inner
        .replace(/<div\b[^>]*class="[^"]*model-answer-title[^"]*"[^>]*>[\s\S]*?<\/div>/gi, ' ')
        .replace(/<strong>\s*\d+\([a-d]\)\s*Exemplar\s+Answer\s*\([^)]*\)\s*:?\s*<\/strong>\s*(?:<br\s*\/?>)?/gi, ' ');
      blocks.push({ marks, text: stripTags(cleaned), rawInner: d.inner });
    }
  } else if (family === 'usa' || family === 'cme_new') {
    for (const d of extractBalancedDivs(html, 'model-box')) {
      const cleaned = d.inner
        .replace(/<div\b[^>]*class="[^"]*(?:title|label|badge|header)[^"]*"[^>]*>[\s\S]*?<\/div>/gi, ' ')
        .replace(/<strong[^>]*>[^<]*(?:Model|Exemplar|Level|Band|Grade|WAGOLL)[^<]*<\/strong>/gi, ' ');
      blocks.push({ marks: detectMarksBefore(d.start), text: stripTags(cleaned) });
    }
  }
  return blocks;
}

// Parse JS mock bank strings by finding model fields (model, model_answer, exemplar, text inside model_tiers)
function scanJsBank(filePath, issues) {
  const src = fs.readFileSync(filePath, 'utf8');
  const r = rel(filePath);
  const isOcr = /mock_exam_bank_ocr\.js$/i.test(r);

  if (GOOGLE_FONTS_RX.test(src)) issues.push(`[google_fonts] ${r}`);
  if (SCHOOL_NAME_RX.test(src)) issues.push(`[school_name] ${r}`);

  // Attempt safe VM execution to inspect exact JS objects & marks!
  const vm = require('vm');
  const sandbox = { window: {}, globalThis: {}, module: { exports: {} }, exports: {} };
  sandbox.global = sandbox;
  let loadedObjects = [];
  try {
    // Strip ES module exports cleanly for inspection
    const code = src
      .replace(/\bexport\s+default\s+/g, 'module.exports.default = ')
      .replace(/\bexport\s+(const|let|var)\s+(\w+)\s*=/g, 'globalThis.$2 = ')
      .replace(/\bexport\s*\{[^}]*\};?/g, '');
    vm.runInNewContext(code, sandbox, { timeout: 2000, filename: r });
    loadedObjects = [sandbox.module.exports, sandbox.window, sandbox.globalThis];
  } catch {
    // Fallback regex check on raw source if file has ESM imports
    EXPANDED_LLM_SHEEN_RX.lastIndex = 0;
    const sheen = [...new Set((src.match(EXPANDED_LLM_SHEEN_RX) || []).map((x) => x.toLowerCase()))];
    if (sheen.length) issues.push(`[expanded_llm_sheen_raw] ${r}: ${sheen.join(',')}`);
    if (isOcr && OCR_CHAPTER_CITATION_RX.test(src)) {
      issues.push(`[ocr_chapter_citation_raw] ${r}`);
    }
    return;
  }

  const visited = new WeakSet();
  let modelFieldsChecked = 0;

  function checkProse(text, marks, ctx) {
    if (typeof text !== 'string' || !text.trim()) return;
    const plain = stripTags(text);
    if (plain.length < 15) return;
    modelFieldsChecked++;

    if (marks >= 8 && /\([^)]+\)/.test(plain)) {
      const hits = plain.match(/\([^)]+\)/g) || [];
      issues.push(`[bracket_in_essay] ${r} ${ctx} (${marks}m): ${hits.slice(0, 3).join(' ')}`);
    }
    EXPANDED_LLM_SHEEN_RX.lastIndex = 0;
    const sHits = [...new Set((plain.match(EXPANDED_LLM_SHEEN_RX) || []).map((x) => x.toLowerCase()))];
    if (sHits.length) {
      issues.push(`[expanded_llm_sheen] ${r} ${ctx}: ${sHits.join(',')}`);
    }
    for (const p of AI_SHEEN_PATTERNS) {
      if (p.rx.test(plain)) {
        issues.push(`[ai_sheen:${p.label}] ${r} ${ctx}`);
      }
    }
    if (isOcr && OCR_CHAPTER_CITATION_RX.test(plain)) {
      const m = plain.match(OCR_CHAPTER_CITATION_RX);
      issues.push(`[ocr_chapter_citation] ${r} ${ctx}: ${m && m[0]}`);
    }
  }

  function parseMarksVal(obj) {
    if (typeof obj.marks === 'number') return obj.marks;
    const raw = String(obj.marks || obj.tariff || '');
    const m = raw.match(/\b(\d+)\s*(?:m|marks?)\b/i) || raw.match(/\b(4|5|6|7|8|9|10|12|15|16|20|25)\b/);
    return m ? Number(m[1]) : 0;
  }

  function walk(node, inheritedMarks, ctx) {
    if (!node || typeof node !== 'object') return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, inheritedMarks, `${ctx}[${idx}]`));
      return;
    }

    const localMarks = parseMarksVal(node) || inheritedMarks;
    for (const k of ['model', 'model_answer', 'exemplar', 'wagoll', 'indicative_exemplar']) {
      if (typeof node[k] === 'string') {
        checkProse(node[k], localMarks, `${ctx}.${k}`);
      }
    }
    if (node.model_tiers && typeof node.model_tiers === 'object') {
      for (const [tk, tv] of Object.entries(node.model_tiers)) {
        if (typeof tv === 'string') checkProse(tv, localMarks, `${ctx}.model_tiers.${tk}`);
        else if (tv && typeof tv.text === 'string') checkProse(tv.text, localMarks, `${ctx}.model_tiers.${tk}`);
      }
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'model' || k === 'model_answer' || k === 'exemplar' || k === 'wagoll' || k === 'indicative_exemplar' || k === 'model_tiers') continue;
      if (v && typeof v === 'object') {
        walk(v, localMarks, `${ctx}.${k}`);
      }
    }
  }

  for (const root of loadedObjects) walk(root, 0, 'root');
  return modelFieldsChecked;
}

function collectLessonStems(unitId) {
  const p = path.join(ROOT, 'data', `${unitId}.json`);
  if (!fs.existsSync(p)) return new Set();
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  const stems = new Set();
  for (const l of data.lessons || []) {
    const eps = Array.isArray(l.exam_practice) ? l.exam_practice : l.exam_practice ? [l.exam_practice] : [];
    for (const ep of eps) {
      const qs = ep.questions || (ep.question ? [ep] : []);
      for (const q of qs) {
        const n = normStem(q.question || q.prompt || '');
        if (n.length >= 35) stems.add(n);
      }
    }
  }
  return stems;
}

function extractPaperQuestionStems(html) {
  const out = [];
  const rx = /<(?:div|p|td|li)\b[^>]*class="[^"]*\b(?:q-text|question-text|q-stem|q-prompt|prompt|q-body)\b[^"]*"[^>]*>([\s\S]*?)<\/(?:div|p|td|li)>/gi;
  let m;
  while ((m = rx.exec(html))) {
    const n = normStem(m[1]);
    if (n.length >= 35) out.push(n);
  }
  // Also scan bold-prefixed sub-question lines like (a) ... / (b) ... / (c) ...
  const rx2 = /<(?:p|div)\b[^>]*>\s*(?:<strong>|<b>)\s*\([a-c]\)(?:\s*\([ivx]+\))?\s*(?:<\/strong>|<\/b>)([\s\S]*?)<\/(?:p|div)>/gi;
  while ((m = rx2.exec(html))) {
    const n = normStem(m[1]);
    if (n.length >= 35) out.push(n);
  }
  return out;
}

function main() {
  const issues = [];
  const summary = {
    msHtmlChecked: 0,
    msBlocksChecked: 0,
    allHtmlFontChecked: 0,
    banksChecked: 0,
    bankModelsChecked: 0,
    recycledStemChecks: 0,
    choiceChecks: 0,
  };

  // 1. Define exact HTML inventories
  const igcseUnits = [
    'igcse_edexcel_germany',
    'igcse_edexcel_cold_war',
    'igcse_edexcel_ussr',
    'igcse_edexcel_usa',
    'igcse_edexcel_medicine',
    'igcse_edexcel_ww1',
  ];
  const igcseChoiceUnits = new Set([
    'igcse_edexcel_germany',
    'igcse_edexcel_cold_war',
    'igcse_edexcel_ussr',
    'igcse_edexcel_medicine',
  ]);
  const cieUnits = ['cie_20c_core', 'cie_germany', 'cie_russia', 'cie_usa', 'cie_ww1'];
  const aqaP2aUnits = ['aqa_power_people', 'aqa_migration_empires'];
  const ocrUnits = ['ocr_alexander', 'ocr_cleopatra', 'ocr_foundations_of_rome', 'ocr_persian_empire'];

  const msEntries = [];
  const fontOnlyPapers = [];

  // 18 4HI1 papers + 18 MS
  for (const u of igcseUnits) {
    for (const n of [1, 2, 3]) {
      fontOnlyPapers.push(`public/units/${u}/mocks/${u}_mock_${n}_paper.html`);
      msEntries.push({ unit: u, family: 'igcse_edexcel', file: `public/units/${u}/mocks/${u}_mock_${n}_markscheme.html` });
    }
  }

  // 15 CIE papers + 15 MS
  for (const u of cieUnits) {
    for (const n of [1, 2, 3]) {
      const base = u === 'cie_20c_core' ? `public/units/${u}/mocks/mock_${n}` : `public/units/${u}/mocks/${u}_mock_${n}`;
      fontOnlyPapers.push(`${base}_paper.html`);
      msEntries.push({ unit: u, family: 'cie', file: `${base}_markscheme.html` });
    }
  }

  // 6 AQA P2A papers + 6 MS
  for (const u of aqaP2aUnits) {
    for (const n of [1, 2, 3]) {
      fontOnlyPapers.push(`public/units/${u}/${u}_mock_${n}_paper.html`);
      msEntries.push({ unit: u, family: 'aqa_p2a', file: `public/units/${u}/${u}_mock_${n}_markscheme.html` });
    }
  }

  // 3 edexcel_medicine MS
  for (const k of ['a', 'b', 'c']) {
    msEntries.push({ unit: 'edexcel_medicine', family: 'edexcel_medicine', file: `public/units/edexcel_medicine/mock_${k}_2026_predict_mark_scheme.html` });
  }
  // 3 weimar_nazi_germany MS
  for (const n of [1, 2, 3]) {
    msEntries.push({ unit: 'weimar_nazi_germany', family: 'weimar_nazi_germany', file: `public/units/weimar_nazi_germany/mock_notebook_${n}_mark_scheme.html` });
  }
  // 13 usa MS
  for (let n = 1; n <= 13; n++) {
    msEntries.push({ unit: 'usa', family: 'usa', file: `public/units/usa/usa_mock_${n}_mark_scheme.html` });
  }
  // 4 cme_new MS
  for (const k of ['b', 'c', 'd', 'e']) {
    msEntries.push({ unit: 'cme_new', family: 'cme_new', file: `public/units/cme_new/cme_mock_${k}_mark_scheme.html` });
  }

  // Also check OCR mock HTMLs for ancient chapter citations & Google Fonts
  const ocrHtmls = [];
  for (const u of ocrUnits) {
    for (const n of [1, 2, 3]) {
      ocrHtmls.push(`public/units/${u}/${u}_mock_${n}_paper.html`);
      ocrHtmls.push(`public/units/${u}/${u}_mock_${n}_markscheme.html`);
    }
  }

  // Check ALL MS HTMLs: table + Level Descriptor, brackets in >=8m prose, expanded LLM sheen, Google Fonts, school name
  const levelRx = /\bLevel\s*[1-5]\b|\bL[1-5]\s*\(/i;
  for (const { family, file } of msEntries) {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs)) {
      issues.push(`[missing_file] ${file}`);
      continue;
    }
    const html = fs.readFileSync(abs, 'utf8');
    summary.msHtmlChecked++;
    summary.allHtmlFontChecked++;

    if (GOOGLE_FONTS_RX.test(html)) issues.push(`[google_fonts] ${file}`);
    if (SCHOOL_NAME_RX.test(html)) issues.push(`[school_name] ${file}`);

    if (!/<table\b/i.test(html)) issues.push(`[missing_table] ${file}`);
    if (!levelRx.test(html)) issues.push(`[missing_level_descriptor] ${file}`);

    const blocks = extractHtmlModelBlocks(html, family);
    for (const [i, blk] of blocks.entries()) {
      summary.msBlocksChecked++;
      const wc = blk.text ? blk.text.split(/\s+/).filter(Boolean).length : 0;

      // Detect malformed/nested model-answer wrappers that swallow level descriptor tables
      if ((family === 'weimar_nazi_germany' || family === 'edexcel_medicine') && blk.rawInner && /<table\b[^>]*class="[^"]*ms-level-grid/i.test(blk.rawInner)) {
        issues.push(`[nested_model_answer] ${file} block#${i + 1} wraps ms-level-grid table (${wc}w)`);
      }

      // Calibrated HTML word-count gates for AQA Paper 2A and Edexcel Medicine predicted MS
      if (family === 'aqa_p2a') {
        const aqaCaps = [
          { label: 'Q1(8m utility)', min: 100, max: 140 },
          { label: 'Q2(8m sig)', min: 120, max: 150 },
          { label: 'Q3(8m compare)', min: 120, max: 150 },
          { label: 'Q4(16+4m)', min: 270, max: 365 },
        ];
        const cap = aqaCaps[i];
        if (cap && (wc < cap.min || wc > cap.max)) {
          issues.push(`[html_wc] ${file} ${cap.label}: ${wc}w (cap ${cap.min}-${cap.max}w)`);
        }
      } else if (family === 'edexcel_medicine') {
        const medCaps = [
          { label: 'Q1a(2m)', min: 22, max: 38 },
          { label: 'Q1b(2m)', min: 22, max: 38 },
          { label: 'Q2a(8m utility)', min: 210, max: 265 },
          { label: 'Q2b(4m follow-up)', min: 65, max: 135 },
          { label: 'Q3(4m compare)', min: 65, max: 95 },
          { label: 'Q4(12m)', min: 250, max: 310 },
          { label: 'Q5(16+4m)', min: 330, max: 410 },
          { label: 'Q6(16+4m)', min: 330, max: 410 },
        ];
        const cap = medCaps[i];
        if (cap && (wc < cap.min || wc > cap.max)) {
          issues.push(`[html_wc] ${file} ${cap.label}: ${wc}w (cap ${cap.min}-${cap.max}w)`);
        }
        if (i === 2 && blk.rawInner) {
          const pCount = (blk.rawInner.match(/<p\b/gi) || []).length;
          if (pCount > 2) {
            issues.push(`[edexcel_utility_extra_para] ${file} Q2a has ${pCount} <p> blocks (expect 2, no comparison para)`);
          }
        }
      }

      if (blk.marks >= 8 && /\([^)]+\)/.test(blk.text)) {
        const hits = blk.text.match(/\([^)]+\)/g) || [];
        issues.push(`[bracket_in_essay] ${file} block#${i + 1} (${blk.marks}m): ${hits.slice(0, 3).join(' ')}`);
      }
      EXPANDED_LLM_SHEEN_RX.lastIndex = 0;
      const sHits = [...new Set((blk.text.match(EXPANDED_LLM_SHEEN_RX) || []).map((x) => x.toLowerCase()))];
      if (sHits.length) {
        issues.push(`[expanded_llm_sheen] ${file} block#${i + 1}: ${sHits.join(',')}`);
      }
      for (const p of AI_SHEEN_PATTERNS) {
        if (p.rx.test(blk.text)) {
          issues.push(`[ai_sheen:${p.label}] ${file} block#${i + 1}`);
        }
      }
    }
  }

  // Check font-only papers (18 4HI1, 15 CIE, 6 AQA P2A) + 4HI1 EITHER/(c)(i)/(c)(ii) + verbatim recycled stems
  const lessonStemCache = new Map();
  const getStems = (u) => {
    if (!lessonStemCache.has(u)) lessonStemCache.set(u, collectLessonStems(u));
    return lessonStemCache.get(u);
  };

  for (const file of fontOnlyPapers) {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs)) {
      issues.push(`[missing_file] ${file}`);
      continue;
    }
    const html = fs.readFileSync(abs, 'utf8');
    summary.allHtmlFontChecked++;

    if (GOOGLE_FONTS_RX.test(html)) issues.push(`[google_fonts] ${file}`);
    if (SCHOOL_NAME_RX.test(html)) issues.push(`[school_name] ${file}`);

    // 4HI1 choice checks
    const igMatch = file.match(/public\/units\/(igcse_edexcel_[^/]+)\//);
    if (igMatch) {
      const u = igMatch[1];
      summary.choiceChecks++;
      const hasEither = /\bEITHER\b/.test(html);
      const hasCi = /\(c\)\s*\(i\)/.test(html);
      const hasCii = /\(c\)\s*\(ii\)/.test(html);
      if (igcseChoiceUnits.has(u)) {
        if (!hasEither || !hasCi || !hasCii) {
          issues.push(`[4hi1_missing_choice] ${file} EITHER=${hasEither} (c)(i)=${hasCi} (c)(ii)=${hasCii}`);
        }
      } else {
        if (hasEither) {
          issues.push(`[4hi1_unexpected_either] ${file}`);
        }
      }

      // Recycled lesson stem check
      summary.recycledStemChecks++;
      const lessonStems = getStems(u);
      const paperStems = extractPaperQuestionStems(html);
      for (const ps of paperStems) {
        if (lessonStems.has(ps)) {
          issues.push(`[recycled_lesson_stem] ${file}: "${ps.slice(0, 70)}..."`);
        }
      }
    }

    // 10 CIE Paper 1 checks (cie_20c_core mock_1 + cie_germany/russia/usa/ww1 mock_1 & mock_2 = 9, plus check mock_2/3 if P1)
    const cieMatch = file.match(/public\/units\/(cie_[^/]+)\/mocks\/(?:cie_[^_]+_)?mock_(\d+)_paper\.html$/);
    if (cieMatch) {
      const u = cieMatch[1];
      const num = Number(cieMatch[2]);
      if ((u === 'cie_20c_core' && num === 1) || (u !== 'cie_20c_core' && (num === 1 || num === 2))) {
        summary.recycledStemChecks++;
        const lessonStems = getStems(u);
        const paperStems = extractPaperQuestionStems(html);
        for (const ps of paperStems) {
          if (lessonStems.has(ps)) {
            issues.push(`[recycled_lesson_stem] ${file}: "${ps.slice(0, 70)}..."`);
          }
        }
      }
    }
  }

  // Check OCR mock HTMLs for ancient chapter citations & Google Fonts
  for (const file of ocrHtmls) {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs)) continue;
    const html = fs.readFileSync(abs, 'utf8');
    const plain = stripTags(html);
    if (GOOGLE_FONTS_RX.test(html)) issues.push(`[google_fonts] ${file}`);
    if (OCR_CHAPTER_CITATION_RX.test(plain)) {
      const m = plain.match(OCR_CHAPTER_CITATION_RX);
      issues.push(`[ocr_chapter_citation] ${file}: ${m && m[0]}`);
    }
    if (/,,/.test(plain)) {
      const m = plain.match(/.{0,20},,.{0,20}/);
      issues.push(`[double_comma] ${file}: ${m && m[0]}`);
    }
  }

  // Full-coverage Google Fonts & school-name scan across ALL mock/markscheme/model_answers HTMLs under public/units/
  const checkedFontFiles = new Set([...msEntries.map((e) => e.file), ...fontOnlyPapers, ...ocrHtmls]);
  function walkUnitHtmls(dir, out = []) {
    if (!fs.existsSync(dir)) return out;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walkUnitHtmls(full, out);
      else if (ent.name.endsWith('.html')) out.push(full);
    }
    return out;
  }
  const allMockHtmls = walkUnitHtmls(path.join(ROOT, 'public', 'units')).filter((f) =>
    /(mock|mark.?scheme|model_answers)/i.test(f),
  );
  for (const abs of allMockHtmls) {
    const r = rel(abs);
    if (checkedFontFiles.has(r)) continue;
    const html = fs.readFileSync(abs, 'utf8');
    summary.allHtmlFontChecked++;
    if (GOOGLE_FONTS_RX.test(html)) issues.push(`[google_fonts] ${r}`);
    if (SCHOOL_NAME_RX.test(html)) issues.push(`[school_name] ${r}`);
  }

  // Check all src/engine/mock_exam_bank_*.js
  const engineDir = path.join(ROOT, 'src', 'engine');
  for (const f of fs.readdirSync(engineDir).sort()) {
    if (!/^mock_exam_bank_.*\.js$/.test(f)) continue;
    summary.banksChecked++;
    const checked = scanJsBank(path.join(engineDir, f), issues) || 0;
    summary.bankModelsChecked += checked;
  }

  console.log('======================================================================');
  console.log('MOCK CALIBRATION & HYGIENE AUDIT');
  console.log('======================================================================');
  console.log(`MS HTMLs checked:          ${summary.msHtmlChecked} (${summary.msBlocksChecked} model blocks)`);
  console.log(`Total HTML font checks:    ${summary.allHtmlFontChecked}`);
  console.log(`JS mock banks checked:     ${summary.banksChecked} (${summary.bankModelsChecked} model fields)`);
  console.log(`Recycled-stem checks:      ${summary.recycledStemChecks}`);
  console.log(`4HI1 EITHER choice checks: ${summary.choiceChecks}`);
  console.log(`Total issues:              ${issues.length}`);
  if (issues.length > 0) {
    console.log('\nISSUES:');
    for (const iss of issues.slice(0, 120)) console.log('  • ' + iss);
    if (issues.length > 120) console.log(`  ... and ${issues.length - 120} more.`);
    if (STRICT) process.exit(1);
  } else {
    console.log('\nPASS: 100% clean across all mock HTMLs & JS banks.');
  }
}

main();
