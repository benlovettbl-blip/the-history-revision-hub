#!/usr/bin/env node
/**
 * scripts/audit_mock_calibration_and_hygiene.cjs
 *
 * Permanent Mock Calibration, Rubric Parity & Hygiene Gate across all 43 live GCSE/IGCSE units
 * (155 summative mock mark schemes) + JS mock banks.
 *
 * Usage:
 *   node scripts/audit_mock_calibration_and_hygiene.cjs
 *   node scripts/audit_mock_calibration_and_hygiene.cjs --wave=1a --strict
 *   node scripts/audit_mock_calibration_and_hygiene.cjs --unit=spain_new_world --strict
 *   node scripts/audit_mock_calibration_and_hygiene.cjs --board=aqa_8145
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const RUBRICS_PATH = path.join(ROOT, 'data', 'calibration', 'board_rubric_tables.json');
const MEMORY_PATH = path.join(ROOT, 'data', 'calibration', 'examiner_memory_bank.json');

function parseArgs(argv) {
  const opts = { units: [], board: '', wave: '', strict: false };
  for (const a of argv) {
    if (a.startsWith('--unit=')) opts.units.push(a.slice(7).trim());
    else if (a.startsWith('--units=')) opts.units.push(...a.slice(8).split(',').map((s) => s.trim()).filter(Boolean));
    else if (a.startsWith('--board=')) opts.board = a.slice(8).trim();
    else if (a.startsWith('--wave=')) opts.wave = a.slice(7).trim().toLowerCase();
    else if (a === '--strict') opts.strict = true;
  }
  return opts;
}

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
  { label: 'from own knowledge meta-phrase', rx: /\b(?:Finally|However),\s*from own knowledge\b/i },
];

const OCR_CHAPTER_CITATION_RX =
  /\b(?:Plutarch|Arrian|Diodorus(?:\s+Siculus)?|Herodotus|Livy|Suetonius|(?:Cassius\s+)?Dio|Cicero|Virgil|Horace|Tacitus|Polybius|Appian|Velleius|Thucydides|Xenophon|Aeschylus|Justin|Ctesias)\s+(?:(?:Life\s+of\s+\w+|Alex\.|Ant\.|Caes\.|Pomp\.|Aug\.|Odes|Aeneid)\s+)?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?/;

const GOOGLE_FONTS_RX = /fonts\.(?:googleapis|gstatic)\.com/i;
const SCHOOL_NAME_RX = new RegExp('\\b' + ['meon', 'cross'].join('') + '\\b', 'i');
const LEGACY_BRAND_RX = /The History Revision Hub/i;
const TRADE_DRESS_RX = /DO NOT WRITE IN THIS AREA|there may be more space than you need|\bCentre Number\b|\bCandidate Number\b|\bNotebookLM\b/i;
const RAW_MARKDOWN_RX = /\*\*[^*\s][^*]{0,80}\*\*/;
const COMIC_SANS_RX = /Comic\s+Sans/i;
const DISCLAIMER_RX = /not endorsed by|not affiliated with/i;
const UTILITY_COMPARE_RX = /\b(?:together[,]?\s+sources?\s+[abc]|more useful overall|both sources together|sources?\s+[abc]\s+and\s+[bc]\s+together)\b/i;
const OCR_Q3_PROVENANCE_RX = /\b(?:biased|bias|propaganda|reliable|reliability|unreliable)\b/i;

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
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function normWords(s) {
  return stripTags(s)
    .toLowerCase()
    .replace(/[‘’']/g, "'")
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function countWords(s) {
  const plain = stripTags(s);
  return plain ? plain.split(/\s+/).filter(Boolean).length : 0;
}

const STOP = new Set(['the', 'and', 'for', 'of', 'in', 'to', 'a', 'an', 'on', 'at', 'by', 'as', 'is', 'or', 'that', 'this', 'with', 'from', 'your', 'you', 'how', 'what', 'why', 'answer', 'explain', 'study', 'question', 'marks', 'mark']);

function extractBalancedTag(html, tagName, className) {
  const results = [];
  const openRx = new RegExp(`<${tagName}\\b[^>]*class="(?:[^"]*\\s)?${className}(?:\\s[^"]*)?"[^>]*>`, 'gi');
  let m;
  while ((m = openRx.exec(html))) {
    const attrs = m[0];
    let depth = 1;
    let i = m.index + m[0].length;
    const tagRx = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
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
    results.push({ start: m.index, attrs, inner: html.slice(i, endIdx) });
  }
  return results;
}

function getAttr(attrs, name) {
  const m = String(attrs || '').match(new RegExp(`${name}="([^"]*)"`, 'i'));
  return m ? m[1] : '';
}

function getMeta(html, name) {
  const m = html.match(new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`, 'i'));
  return m ? m[1] : '';
}

function findEnvelope(memory, stemKey) {
  for (const grp of ['stems', 'aqa_stems', 'ocr_stems', 'cie_stems', 'igcse_edexcel_stems']) {
    if (memory[grp] && memory[grp][stemKey] && memory[grp][stemKey].word_budget && memory[grp][stemKey].word_budget.top_tier) {
      return memory[grp][stemKey].word_budget.top_tier;
    }
  }
  return null;
}

function checkProseHygiene(text, marks, label, issues, isOcr) {
  if (!text) return;
  if (marks >= 8 && /\([^)]+\)/.test(text)) {
    const hits = text.match(/\([^)]+\)/g) || [];
    issues.push(`[bracket_in_essay] ${label} (${marks}m): ${hits.slice(0, 3).join(' ')}`);
  }
  EXPANDED_LLM_SHEEN_RX.lastIndex = 0;
  const sHits = [...new Set((text.match(EXPANDED_LLM_SHEEN_RX) || []).map((x) => x.toLowerCase()))];
  if (sHits.length) issues.push(`[expanded_llm_sheen] ${label}: ${sHits.join(',')}`);
  for (const p of AI_SHEEN_PATTERNS) {
    if (p.rx.test(text)) issues.push(`[ai_sheen:${p.label}] ${label}`);
  }
  if (isOcr && OCR_CHAPTER_CITATION_RX.test(text)) {
    const m = text.match(OCR_CHAPTER_CITATION_RX);
    issues.push(`[ocr_chapter_citation] ${label}: ${m && m[0]}`);
  }
}

function auditCanonicalMs(html, paperPlainNorm, paperTokSet, unitCfg, mockCfg, rubricsData, memory, issues, stats) {
  const r = mockCfg.ms_html;
  const board = rubricsData.boards[unitCfg.board];
  const expectedTotal = mockCfg.expected_total_marks ?? unitCfg.expected_total_marks;
  const expectedSpag = mockCfg.spag_marks ?? unitCfg.spag_marks ?? 0;
  const isOcr = unitCfg.board === 'ocr_j198';

  const metaTotal = Number(getMeta(html, 'hs-ms-total-marks'));
  const metaSpag = Number(getMeta(html, 'hs-ms-spag-marks'));
  if (metaTotal !== expectedTotal) {
    issues.push(`[wrong_total_marks] ${r}: meta=${metaTotal}, expected=${expectedTotal}`);
  }
  if (metaSpag !== expectedSpag) {
    issues.push(`[wrong_spag_marks] ${r}: meta=${metaSpag}, expected=${expectedSpag}`);
  }
  const metaBoard = getMeta(html, 'hs-ms-board');
  if (metaBoard !== unitCfg.board) {
    issues.push(`[wrong_board_meta] ${r}: meta=${metaBoard}, expected=${unitCfg.board}`);
  }

  // Check article blocks
  const articles = extractBalancedTag(html, 'article', 'ms-question');
  if (!articles.length) {
    issues.push(`[no_canonical_questions] ${r}`);
    return;
  }

  for (const art of articles) {
    const qId = getAttr(art.attrs, 'data-q-id') || '?';
    const rKey = getAttr(art.attrs, 'data-rubric-key');
    const rubric = rubricsData.rubrics[rKey];
    if (!rubric) {
      issues.push(`[unknown_rubric_key] ${r} q=${qId}: ${rKey}`);
      continue;
    }

    // 1. Rubric table & row count parity
    const rTables = extractBalancedTag(art.inner, 'table', 'ms-rubric-table');
    if (rTables.length !== 1) {
      issues.push(`[missing_rubric_table] ${r} q=${qId}`);
    } else {
      const tbodyM = rTables[0].inner.match(/<tbody>([\s\S]*?)<\/tbody>/i);
      const rowCount = tbodyM ? (tbodyM[1].match(/<tr\b/gi) || []).length : 0;
      if (rowCount !== rubric.rows.length) {
        issues.push(`[partial_level_ladder] ${r} q=${qId}: ${rowCount} rows, expected ${rubric.rows.length}`);
      }
    }

    // 2. SPaG table parity
    const spagTables = extractBalancedTag(art.inner, 'table', 'ms-spag-table');
    if (rubric.spag_marks > 0 && spagTables.length !== 1) {
      issues.push(`[missing_spag_table] ${r} q=${qId} (expected +${rubric.spag_marks} SPaG)`);
    } else if (!rubric.spag_marks && spagTables.length > 0) {
      issues.push(`[unexpected_spag_table] ${r} q=${qId} (0 SPaG question)`);
    }

    // 3. Stem parity vs paired paper
    const stemDivs = extractBalancedTag(art.inner, 'div', 'q-stem');
    const optionHeads = extractBalancedTag(art.inner, 'div', 'ms-option-head');
    const stemsToCheck = optionHeads.length
      ? optionHeads.map((o) => stripTags(o.inner).replace(/^Option\s+[A-Z0-9]+:\s*/i, ''))
      : stemDivs.map((s) => stripTags(s.inner));

    for (const st of stemsToCheck) {
      const norm = normWords(st).join(' ');
      if (paperPlainNorm.includes(norm)) continue;
      const core = [...new Set(normWords(st).filter((t) => t.length >= 3 && !STOP.has(t)))];
      if (!core.length) continue;
      const matched = core.filter((t) => paperTokSet.has(t)).length;
      if (matched / core.length < 0.85) {
        issues.push(`[stem_mismatch] ${r} q=${qId}: ${matched}/${core.length} tokens match paper ("${st.slice(0, 60)}...")`);
      }
    }

    // 4. Indicative Content bullets (4-6 per question / option, >= 8w each)
    const indBoxes = extractBalancedTag(art.inner, 'div', 'ms-indicative');
    const expectedInd = optionHeads.length || 1;
    if (indBoxes.length < expectedInd) {
      issues.push(`[missing_indicative_content] ${r} q=${qId}: found ${indBoxes.length}, expected ${expectedInd}`);
    }
    for (const [idx, ind] of indBoxes.entries()) {
      const lis = [...ind.inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => stripTags(m[1]));
      if (lis.length < 4 || lis.length > 6) {
        issues.push(`[indicative_bullet_count] ${r} q=${qId}#${idx + 1}: ${lis.length} bullets (require 4–6)`);
      }
      for (const li of lis) {
        if (countWords(li) < 8) {
          issues.push(`[indicative_bullet_short] ${r} q=${qId}#${idx + 1}: "${li}" (<8w)`);
        }
      }
    }

    // 5. WAGOLL word count & structural rules
    const wagolls = extractBalancedTag(art.inner, 'div', 'ms-wagoll');
    if (wagolls.length < expectedInd) {
      issues.push(`[missing_wagoll] ${r} q=${qId}: found ${wagolls.length}, expected ${expectedInd}`);
    }
    for (const w of wagolls) {
      stats.msBlocksChecked++;
      const stemKey = getAttr(w.attrs, 'data-stem-key');
      const marks = Number(getAttr(w.attrs, 'data-marks')) || rubric.marks;
      const optLabel = getAttr(w.attrs, 'data-option');
      const proseDiv = extractBalancedTag(w.inner, 'div', 'ms-wagoll-prose')[0];
      const proseHtml = proseDiv ? proseDiv.inner : '';
      const plain = stripTags(proseHtml);
      const wc = countWords(plain);
      const label = `${r} ${qId}${optLabel ? ' ' + optLabel : ''}`;

      const env = (rubric && rubric.word_envelope_override) || findEnvelope(memory, stemKey);
      if (env && (wc < env.min || wc > env.max)) {
        issues.push(`[wagoll_wc] ${label}: ${wc}w (envelope ${env.min}–${env.max}w)`);
      }
      if (stemKey === 'edexcel_utility_8') {
        const pCount = (proseHtml.match(/<p\b/gi) || []).length;
        if (pCount !== 2) {
          issues.push(`[edexcel_utility_para_count] ${label}: ${pCount} <p> tags (must be 2, no comparison)`);
        }
        if (UTILITY_COMPARE_RX.test(plain)) {
          issues.push(`[edexcel_utility_comparison_wrap] ${label}`);
        }
      }
      if (stemKey === 'ocr_passage_10' && OCR_Q3_PROVENANCE_RX.test(plain)) {
        issues.push(`[ocr_q3_provenance_leak] ${label}`);
      }
      checkProseHygiene(plain, marks, label, issues, isOcr);
    }
  }

  // Check cross-board bleed
  const plainAll = stripTags(html);
  for (const pat of board.banned_cross_board_patterns || []) {
    if (new RegExp(pat.regex, 'i').test(plainAll)) {
      issues.push(`[cross_board_bleed:${pat.label}] ${r}`);
    }
  }
}

function auditLegacyMs(html, unitCfg, mockCfg, rubricsData, issues, stats) {
  const r = mockCfg.ms_html;
  const board = rubricsData.boards[unitCfg.board];
  const expectedTotal = mockCfg.expected_total_marks ?? unitCfg.expected_total_marks;
  const plain = stripTags(html);

  // Header total marks check
  if (unitCfg.board === 'edexcel_1hi0' && expectedTotal === 52 && /\b56\s*Marks?\b/i.test(plain)) {
    issues.push(`[wrong_total_marks] ${r}: prints "56 Marks" (expected 52 Marks)`);
  }

  // Table / descriptor check
  const tableCount = (html.match(/<table\b/gi) || []).length;
  if (tableCount === 0) {
    issues.push(`[missing_table] ${r}`);
  } else if (unitCfg.board === 'ocr_j198' && !/Level\s*1/i.test(plain)) {
    issues.push(`[partial_level_ladder] ${r}: missing Level 1–4 descriptors`);
  }

  // Indicative content check
  if (!/indicative\s+content/i.test(plain)) {
    issues.push(`[missing_indicative_content] ${r}`);
  }

  // Cross-board bleed
  for (const pat of board.banned_cross_board_patterns || []) {
    if (new RegExp(pat.regex, 'i').test(plain)) {
      issues.push(`[cross_board_bleed:${pat.label}] ${r}`);
    }
  }

  // Check nested model-answer bug in weimar/medicine legacy HTML
  if (/(?:weimar_nazi_germany|edexcel_medicine)\//.test(r)) {
    for (const d of extractBalancedTag(html, 'div', 'model-answer')) {
      stats.msBlocksChecked++;
      if (/<table\b[^>]*class="[^"]*ms-level-grid/i.test(d.inner)) {
        issues.push(`[nested_model_answer] ${r}`);
      }
      const cleanedInner = d.inner
        .replace(/<div\b[^>]*class="[^"]*model-answer-title[^"]*"[^>]*>[\s\S]*?<\/div>/gi, ' ')
        .replace(/<strong>\s*\d+\([a-d]\)\s*Exemplar\s+Answer\s*\([^)]*\)\s*:?\s*<\/strong>\s*(?:<br\s*\/?>)?/gi, ' ');
      checkProseHygiene(stripTags(cleanedInner), 12, r, issues, false);
    }
  } else if (/aqa_(?:power_people|migration_empires)\//.test(r)) {
    const aqaCaps = [
      { label: 'Q1(8m)', min: 100, max: 140 },
      { label: 'Q2(8m)', min: 120, max: 150 },
      { label: 'Q3(8m)', min: 120, max: 150 },
      { label: 'Q4(16+4m)', min: 270, max: 365 },
    ];
    extractBalancedTag(html, 'div', 'wagoll-prose').forEach((d, i) => {
      stats.msBlocksChecked++;
      const txt = stripTags(d.inner);
      const wc = countWords(txt);
      const cap = aqaCaps[i];
      if (cap && (wc < cap.min || wc > cap.max)) {
        issues.push(`[legacy_wc] ${r} ${cap.label}: ${wc}w (cap ${cap.min}–${cap.max}w)`);
      }
      checkProseHygiene(txt, 8, `${r} block#${i + 1}`, issues, false);
    });
  } else {
    stats.msBlocksChecked++;
    EXPANDED_LLM_SHEEN_RX.lastIndex = 0;
    const sHits = [...new Set((plain.match(EXPANDED_LLM_SHEEN_RX) || []).map((x) => x.toLowerCase()))];
    if (sHits.length) issues.push(`[expanded_llm_sheen] ${r}: ${sHits.join(',')}`);
    if (unitCfg.board === 'ocr_j198' && OCR_CHAPTER_CITATION_RX.test(plain)) {
      const m = plain.match(OCR_CHAPTER_CITATION_RX);
      issues.push(`[ocr_chapter_citation] ${r}: ${m && m[0]}`);
    }
  }
}

function scanJsBank(filePath, issues) {
  const src = fs.readFileSync(filePath, 'utf8');
  const r = rel(filePath);
  const isOcr = /mock_exam_bank_ocr\.js$/i.test(r);
  if (GOOGLE_FONTS_RX.test(src)) issues.push(`[google_fonts] ${r}`);
  if (SCHOOL_NAME_RX.test(src)) issues.push(`[school_name] ${r}`);

  const sandbox = { window: {}, globalThis: {}, module: { exports: {} }, exports: {} };
  sandbox.global = sandbox;
  let loadedObjects = [];
  try {
    const code = src
      .replace(/\bexport\s+default\s+/g, 'module.exports.default = ')
      .replace(/\bexport\s+(const|let|var)\s+(\w+)\s*=/g, 'globalThis.$2 = ')
      .replace(/\bexport\s*\{[^}]*\};?/g, '');
    vm.runInNewContext(code, sandbox, { timeout: 2000, filename: r });
    loadedObjects = [sandbox.module.exports, sandbox.window, sandbox.globalThis];
  } catch {
    return 0;
  }

  const visited = new WeakSet();
  let modelFieldsChecked = 0;

  function parseMarksVal(obj) {
    if (typeof obj.marks === 'number') return obj.marks;
    const raw = String(obj.marks || obj.tariff || '');
    const m = raw.match(/\b(\d+)\s*(?:m|marks?)\b/i) || raw.match(/\b(4|5|6|7|8|9|10|12|15|16|20|25)\b/);
    return m ? Number(m[1]) : 0;
  }

  function walk(node, inheritedMarks, ctx) {
    if (!node || typeof node !== 'object' || visited.has(node)) return;
    visited.add(node);
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, inheritedMarks, `${ctx}[${idx}]`));
      return;
    }
    const localMarks = parseMarksVal(node) || inheritedMarks;
    for (const k of ['model', 'model_answer', 'exemplar', 'wagoll', 'indicative_exemplar']) {
      if (typeof node[k] === 'string' && node[k].trim().length >= 15) {
        modelFieldsChecked++;
        checkProseHygiene(stripTags(node[k]), localMarks, `${r} ${ctx}.${k}`, issues, isOcr);
      }
    }
    if (node.model_tiers && typeof node.model_tiers === 'object') {
      for (const [tk, tv] of Object.entries(node.model_tiers)) {
        const txt = typeof tv === 'string' ? tv : tv && typeof tv.text === 'string' ? tv.text : '';
        if (txt.trim().length >= 15) {
          modelFieldsChecked++;
          checkProseHygiene(stripTags(txt), localMarks, `${r} ${ctx}.model_tiers.${tk}`, issues, isOcr);
        }
      }
    }
    for (const [k, v] of Object.entries(node)) {
      if (['model', 'model_answer', 'exemplar', 'wagoll', 'indicative_exemplar', 'model_tiers'].includes(k)) continue;
      if (v && typeof v === 'object') walk(v, localMarks, `${ctx}.${k}`);
    }
  }
  for (const root of loadedObjects) walk(root, 0, 'root');
  return modelFieldsChecked;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rubricsData = JSON.parse(fs.readFileSync(RUBRICS_PATH, 'utf8'));
  const memory = JSON.parse(fs.readFileSync(MEMORY_PATH, 'utf8'));
  const isFiltered = opts.units.length > 0 || Boolean(opts.board) || Boolean(opts.wave);

  const issues = [];
  const stats = {
    unitsAudited: 0,
    mocksAudited: 0,
    canonicalCount: 0,
    legacyCount: 0,
    msBlocksChecked: 0,
    banksChecked: 0,
    bankModelsChecked: 0,
    workbookFontWarnings: 0,
  };
  const boardSummary = {};

  for (const [unitId, unitCfg] of Object.entries(rubricsData.units)) {
    if (opts.units.length && !opts.units.includes(unitId)) continue;
    if (opts.board && unitCfg.board !== opts.board) continue;

    const unitMocks = unitCfg.mocks.filter((m) => {
      if (!opts.wave) return true;
      return (m.wave || unitCfg.wave) === opts.wave;
    });
    if (!unitMocks.length) continue;

    stats.unitsAudited++;
    boardSummary[unitCfg.board] = boardSummary[unitCfg.board] || { total: 0, canonical: 0, issues: 0 };

    for (const mockCfg of unitMocks) {
      stats.mocksAudited++;
      boardSummary[unitCfg.board].total++;
      const before = issues.length;

      const msAbs = path.join(ROOT, mockCfg.ms_html);
      const pAbs = path.join(ROOT, mockCfg.paper_html);
      if (!fs.existsSync(pAbs)) {
        issues.push(`[missing_paper] ${mockCfg.paper_html}`);
      }
      if (!fs.existsSync(msAbs)) {
        issues.push(`[missing_ms] ${mockCfg.ms_html}`);
        boardSummary[unitCfg.board].issues += issues.length - before;
        continue;
      }

      const html = fs.readFileSync(msAbs, 'utf8');
      const plain = stripTags(html);

      // Universal hygiene checks across every summative mock MS HTML
      if (GOOGLE_FONTS_RX.test(html)) issues.push(`[google_fonts] ${mockCfg.ms_html}`);
      if (SCHOOL_NAME_RX.test(html)) issues.push(`[school_name] ${mockCfg.ms_html}`);
      if (LEGACY_BRAND_RX.test(plain)) issues.push(`[legacy_branding] ${mockCfg.ms_html}`);
      if (TRADE_DRESS_RX.test(plain)) issues.push(`[trade_dress] ${mockCfg.ms_html}`);
      if (RAW_MARKDOWN_RX.test(plain)) issues.push(`[raw_markdown] ${mockCfg.ms_html}`);
      if (COMIC_SANS_RX.test(html)) issues.push(`[comic_sans] ${mockCfg.ms_html}`);
      if (!DISCLAIMER_RX.test(plain)) issues.push(`[missing_disclaimer] ${mockCfg.ms_html}`);

      const isCanonical = getMeta(html, 'hs-ms-schema') === 'canonical-v1';
      if (isCanonical) {
        stats.canonicalCount++;
        boardSummary[unitCfg.board].canonical++;
        const paperRaw = fs.existsSync(pAbs) ? fs.readFileSync(pAbs, 'utf8') : '';
        const pToks = normWords(paperRaw);
        auditCanonicalMs(html, pToks.join(' '), new Set(pToks), unitCfg, mockCfg, rubricsData, memory, issues, stats);
      } else {
        stats.legacyCount++;
        auditLegacyMs(html, unitCfg, mockCfg, rubricsData, issues, stats);
      }

      if (issues.length > before) {
        boardSummary[unitCfg.board].issues += issues.length - before;
      }
    }
  }

  // Only check JS mock banks & workbook font warnings on full unfiltered audit
  if (!isFiltered) {
    const engineDir = path.join(ROOT, 'src', 'engine');
    for (const f of fs.readdirSync(engineDir).sort()) {
      if (!/^mock_exam_bank_.*\.js$/.test(f)) continue;
      stats.banksChecked++;
      stats.bankModelsChecked += scanJsBank(path.join(engineDir, f), issues);
    }

    // Separate non-summative workbook markscheme Google Font count
    function walkUnits(dir, out = []) {
      if (!fs.existsSync(dir)) return out;
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walkUnits(full, out);
        else if (e.name.endsWith('.html') && /(workbook.*mark.?scheme|minimock)/i.test(e.name)) out.push(full);
      }
      return out;
    }
    for (const wb of walkUnits(path.join(ROOT, 'public', 'units'))) {
      if (GOOGLE_FONTS_RX.test(fs.readFileSync(wb, 'utf8'))) stats.workbookFontWarnings++;
    }
  }

  console.log('======================================================================');
  console.log(`MOCK CALIBRATION & HYGIENE AUDIT${opts.wave ? ` (wave=${opts.wave})` : opts.board ? ` (board=${opts.board})` : opts.units.length ? ` (units=${opts.units.join(',')})` : ' (ALL 43 UNITS)'}`);
  console.log('======================================================================');
  console.log(`Units audited:             ${stats.unitsAudited}`);
  console.log(`Summative MS HTMLs:        ${stats.mocksAudited} (canonical-v1=${stats.canonicalCount}, legacy=${stats.legacyCount})`);
  console.log(`Model blocks checked:      ${stats.msBlocksChecked}`);
  if (!isFiltered) {
    console.log(`JS mock banks checked:     ${stats.banksChecked} (${stats.bankModelsChecked} model fields)`);
    console.log(`Workbook font warnings:    ${stats.workbookFontWarnings} (non-summative, tracked separately)`);
  }
  console.log('\nBY BOARD:');
  for (const [b, s] of Object.entries(boardSummary)) {
    console.log(`  ${b.padEnd(16)} mocks=${String(s.total).padEnd(4)} canonical=${String(s.canonical).padEnd(4)} issues=${s.issues}`);
  }
  console.log(`\nTotal summative issues:    ${issues.length}`);

  if (issues.length > 0) {
    console.log('\nISSUES (first 120):');
    for (const iss of issues.slice(0, 120)) console.log('  • ' + iss);
    if (issues.length > 120) console.log(`  ... and ${issues.length - 120} more.`);
    if (opts.strict) process.exit(1);
  } else {
    console.log('\nPASS: 0 issues across selected scope.');
  }
}

main();
