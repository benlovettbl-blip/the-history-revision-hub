#!/usr/bin/env node
/**
 * scripts/audit_kdp_exam_authenticity.cjs
 *
 * Hard-fail automated exam-authenticity, 2025/2026+ structure,
 * model-calibration, and Mock Review Studio parity validator for
 * HistoryStep Amazon KDP A4 Paperback Revision Books.
 *
 * Usage:
 *   node scripts/audit_kdp_exam_authenticity.cjs --all
 *   node scripts/audit_kdp_exam_authenticity.cjs --unit=cme_new
 *
 * Exported API:
 *   auditKdpInteriorHtml({ unitId, html, presetsPath, mockIndexDir })
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_PRESETS_PATH = path.join(ROOT, 'data', 'kdp_book_mock_presets.json');
const DEFAULT_MOCK_INDEX_DIR = path.join(ROOT, 'public', 'data', 'mock_review_index');

const PAPER_RULES = {
  // Paper 1 (Thematic + Historic Environment)
  edexcel_medicine: { paper: 'p1', label: 'Paper 1 (Option 11)', maxYear: 2026 },
  crime_punishment: { paper: 'p1', label: 'Paper 1 (Option 10)', maxYear: 2026 },
  warfare_british_society: { paper: 'p1', label: 'Paper 1 (Option 12)', maxYear: 2026 },
  migrants_britain: { paper: 'p1', label: 'Paper 1 (Option 13)', maxYear: 2026 },
  // Paper 2B (British Depth Study)
  eee: { paper: 'p2b', label: 'Paper 2B (Option B4)', maxYear: 1588 },
  anglo_saxon_norman: { paper: 'p2b', label: 'Paper 2B (Option B1)', maxYear: 1088 },
  richard_and_john: { paper: 'p2b', label: 'Paper 2B (Option B2)', maxYear: 1216 },
  henry_viii_ministers: { paper: 'p2b', label: 'Paper 2B (Option B3)', maxYear: 1540 },
  // Paper 2P (Period Study)
  cme_new: { paper: 'p2p', label: 'Paper 2P (Option P5)', maxYear: 1995 },
  gcse_cold_war: { paper: 'p2p', label: 'Paper 2P (Option P4)', maxYear: 1991 },
  spain_new_world: { paper: 'p2p', label: 'Paper 2P (Option P1)', maxYear: 1555 },
  british_america: { paper: 'p2p', label: 'Paper 2P (Option P2)', maxYear: 1783 },
  american_west: { paper: 'p2p', label: 'Paper 2P (Option P3)', maxYear: 1895 },
  // Paper 3 (Modern Depth Study)
  weimar_nazi_germany: { paper: 'p3', label: 'Paper 3 (Option 31)', maxYear: 1939 },
  russia_soviet_union: { paper: 'p3', label: 'Paper 3 (Option 30)', maxYear: 1941 },
  maos_china: { paper: 'p3', label: 'Paper 3 (Option 32)', maxYear: 1976 },
  usa: { paper: 'p3', label: 'Paper 3 (Option 33)', maxYear: 1975 },
};

const BANNED_AI_SHEEN = [
  { label: 'tapestry', re: /\btapestry\b/i },
  { label: 'catalysed', re: /\bcatalys(?:ed|ing|e)\b/i },
  { label: 'galvanised', re: /\bgalvanis(?:ed|ing|e)\b/i },
  { label: 'cornerstone', re: /\bcornerstone\b/i },
  { label: 'bedrock', re: /\bbedrock\b/i },
  { label: 'monolithic', re: /\bmonolithic\b/i },
  { label: 'indispensable', re: /\bindispensable\b/i },
  { label: 'wrecking ball', re: /\bwrecking ball\b/i },
  { label: 'trailblazers', re: /\btrailblazers?\b/i },
  { label: 'undeniably', re: /\bundeniably\b/i },
  { label: 'unquestionably', re: /\bunquestionably\b/i },
  { label: 'etiology', re: /\betiology\b/i },
  { label: 'nuanced', re: /\bnuanced\b/i },
  { label: 'glittering', re: /\bglittering\b/i },
  { label: 'from own knowledge,', re: /\bfrom own knowledge,/i },
];

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'into', 'were', 'was', 'are', 'had',
  'have', 'has', 'been', 'being', 'about', 'between', 'during', 'after', 'before', 'under',
  'over', 'through', 'against', 'their', 'there', 'these', 'those', 'which', 'what', 'when',
  'where', 'why', 'how', 'who', 'whom', 'explain', 'one', 'two', 'consequence', 'consequences',
  'describe', 'feature', 'features', 'years', 'year', 'western', 'front', 'middle', 'east',
  'palestine', 'israel', 'israeli', 'arab', 'international', 'attitudes', 'towards', 'involvement',
  'superpower', 'development', 'period', 'britain', 'british', 'england', 'english', 'elizabeth',
  'elizabethan', 'germany', 'german', 'nazi', 'weimar', 'state', 'used', 'use', 'key', 'events',
  'main', 'role', 'impact', 'effect', 'effects', 'change', 'changes', 'relations', 'early', 'late',
]);

function decodeEntities(raw) {
  return String(raw || '')
    .replace(/&rsquo;|&lsquo;|&#39;|&#8217;|&#8216;/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;|&#8220;|&#8221;/g, '"')
    .replace(/&ndash;|&#8211;/g, '–')
    .replace(/&mdash;|&#8212;/g, '—')
    .replace(/&middot;|&#183;/g, '·')
    .replace(/&bull;|&#8226;/g, '•')
    .replace(/&times;|&#215;/g, '×')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&auml;/g, 'ä')
    .replace(/&ouml;/g, 'ö')
    .replace(/&uuml;/g, 'ü')
    .replace(/&egrave;/g, 'è')
    .replace(/&eacute;/g, 'é')
    .replace(/&ccedil;/g, 'ç')
    .replace(/&pound;/g, '£');
}

function stripTags(html) {
  return decodeEntities(
    String(html || '')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/div>|<\/li>|<\/tr>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]*/g, '\n')
    .trim();
}

function cleanParityStem(raw) {
  return decodeEntities(raw)
    .replace(/^Study\s+Sources?\s+[A-C](?:\s+and\s+[A-C])?\.\s*/i, '')
    .replace(/^Study\s+Interpretations?\s+1\s+and\s+2\.\s*/i, '')
    .replace(/\s*Explain your answer(?:\s*,?\s*using[\s\S]*)?\.?$/i, '')
    .replace(/\s*In your answer,?\s*you must[\s\S]*$/i, '')
    .replace(/\s*Complete the \d+ rows[\s\S]*$/i, '')
    .replace(/\s*Explain using details[\s\S]*$/i, '')
    .replace(/\s*Explain using (?:Sources|both interpretations)[\s\S]*$/i, '')
    .replace(/\s*You may use Sources[\s\S]*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normText(s) {
  return decodeEntities(s)
    .toLowerCase()
    .replace(/[‘’'“”"]/g, '')
    .replace(/[–—-]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractSections(html) {
  const sections = [];
  const re = /<section\b([^>]*)>([\s\S]*?)<\/section>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1];
    const pageM = attrs.match(/data-page="([^"]+)"/i);
    const kindM = attrs.match(/data-kind="([^"]+)"/i);
    sections.push({
      page: pageM ? Number(pageM[1]) : null,
      kind: kindM ? kindM[1] : '',
      attrs,
      inner: m[2],
      text: stripTags(m[2]),
    });
  }
  return sections;
}

function stripQ1Boilerplate(stem) {
  let s = decodeEntities(stem)
    .replace(/^\(?[ab]\)\s*/i, '')
    .replace(/^\d+\s*\(?[ab]\)?\s*/i, '')
    .replace(/^explain one (?:territorial |human |political |social |economic )?consequence of\s+/i, '')
    .replace(/^describe one feature of\s+(?:the\s+)?(?:use of\s+)?/i, '')
    .replace(/\s*\[\d+(?:\s*marks?)?\]\.?$/i, '')
    .replace(/\s+for\s+[\s\S]+$/i, '')
    .replace(/\s+in the years\s+\d{4}[–-]\d{2,4}\.?$/i, '')
    .replace(/\s+on the western front\.?$/i, '')
    .replace(/[.,;:?!]+$/g, '')
    .trim();
  return s;
}

function contentTokens(stem) {
  const core = stripQ1Boilerplate(stem)
    .toLowerCase()
    .replace(/['’"“”]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!core) return new Set();
  const toks = core.split(/\s+/).filter((t) => t.length >= 3 && !STOPWORDS.has(t) && !/^\d{4}$/.test(t));
  return new Set(toks);
}

function extractYears(str) {
  return [...new Set([...String(str || '').matchAll(/\b(1[0-9]{3}|20[0-2][0-9])\b/g)].map((m) => Number(m[1])))];
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  return inter / (a.size + b.size - inter);
}

function checkQ1Pair(label, q1aRaw, q1bRaw, errors) {
  const q1a = decodeEntities(q1aRaw).replace(/\s+/g, ' ').trim();
  const q1b = decodeEntities(q1bRaw).replace(/\s+/g, ' ').trim();
  if (!q1a || !q1b) {
    errors.push(`[${label}] Missing Q1(a) or Q1(b) text.`);
    return;
  }

  const coreA = normText(stripQ1Boilerplate(q1a));
  const coreB = normText(stripQ1Boilerplate(q1b));
  if (coreA && coreB && coreA === coreB) {
    errors.push(`[${label}] Q1(a) and Q1(b) target the exact same event/subject: "${q1a}" vs "${q1b}".`);
    return;
  }

  const yearsA = new Set(extractYears(stripQ1Boilerplate(q1a)));
  const yearsB = extractYears(stripQ1Boilerplate(q1b));
  const sharedYears = yearsB.filter((y) => yearsA.has(y));
  if (sharedYears.length > 0) {
    errors.push(`[${label}] Q1(a) and Q1(b) share the same 4-digit year (${sharedYears.join(', ')}): "${q1a}" vs "${q1b}".`);
  }

  const tokA = contentTokens(q1a);
  const tokB = contentTokens(q1b);
  const sim = jaccard(tokA, tokB);
  if (sim >= 0.35) {
    errors.push(`[${label}] Q1(a) and Q1(b) overlap too closely (Jaccard=${sim.toFixed(2)} >= 0.35): "${q1a}" vs "${q1b}".`);
  }
}

function extractPracticeQ1Pair(sec) {
  const inner = sec.inner;
  // Pattern A: Paper 2P / 2B combined card: <b>(a)</b> ... <b>(b)</b> ...
  let m = inner.match(/<b>\(a\)<\/b>\s*([\s\S]*?)(?:<b>\[\d+\]<\/b>|\[2\]|\[4\])\s*<br\s*\/?>\s*<b>\(b\)<\/b>\s*([\s\S]*?)(?:<b>\[\d+\]<\/b>|\[2\]|\[4\])/i);
  if (m) return [stripTags(m[1]), stripTags(m[2])];

  // Pattern B: Separate cards with pr-qnum 1(a) and 1(b)
  const cardRe = /<span class="pr-qnum">\s*1\s*\(?([ab])\)?\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/gi;
  const found = {};
  let cm;
  while ((cm = cardRe.exec(inner)) !== null) {
    found[cm[1].toLowerCase()] = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
  }
  if (found.a && found.b) return [found.a, found.b];
  return null;
}

function extractModelQ1Pair(sec) {
  const text = sec.text.replace(/\s+/g, ' ').trim();
  // Legacy bundled wording
  const bundledM = text.match(/Explain one [a-z]+ consequence\s*\[\d+\]\s*and one [a-z]+ consequence\s*\[\d+\]/i);
  if (bundledM) return { bundled: bundledM[0] };

  // Split wording inside md-stem: "1(a) Explain ... [4] 1(b) Explain ... [4]" or "1(a) Describe ... [2] 1(b) Describe ... [2]"
  const m = text.match(/(?:Question\s*)?1\s*\(a\)[:\s]*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]\s*(?:Question\s*)?1\s*\(b\)[:\s]*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]/i);
  if (m) return { pair: [m[1].trim(), m[2].trim()] };

  // Alternate wording: "Question 1: (a) Describe ... [2] (b) Describe ... [2]"
  const m2 = text.match(/Question\s*1[:\s]*\(a\)\s*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]\s*\(b\)\s*((?:Explain|Describe)[\s\S]{10,180}?)\[\d+(?:\s*marks?)?\]/i);
  if (m2) return { pair: [m2[1].trim(), m2[2].trim()] };

  return null;
}

function extractPracticeStemsFromSection(sec, paperType) {
  const stems = [];
  const inner = sec.inner;

  if (paperType === 'p2p') {
    const q1 = extractPracticeQ1Pair(sec);
    if (q1) {
      stems.push({ slot: 'p2p_q1a', text: q1[0] });
      stems.push({ slot: 'p2p_q1b', text: q1[1] });
    }
    const q2m = inner.match(/<span class="pr-qnum">\s*2\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/i);
    if (q2m) stems.push({ slot: 'p2p_q2', text: stripTags(q2m[1]).replace(/\s+/g, ' ').trim() });

    const optRe = /<div class="cme-q3-opt">[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>\s*<\/div>/gi;
    let om;
    while ((om = optRe.exec(inner)) !== null) {
      const cleaned = stripTags(om[1]).replace(/\s*\[\d+\s*marks?\]\.?$/i, '').replace(/\s+/g, ' ').trim();
      stems.push({ slot: 'p2p_q3', text: cleaned });
    }
  } else if (paperType === 'p2b') {
    const q1 = extractPracticeQ1Pair(sec);
    if (q1) {
      stems.push({ slot: 'p2b_q1a', text: q1[0] });
      stems.push({ slot: 'p2b_q1b', text: q1[1] });
    }
    const cardRe = /<span class="pr-qnum">\s*([234])\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/gi;
    let cm;
    while ((cm = cardRe.exec(inner)) !== null) {
      const num = cm[1];
      const txt = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
      stems.push({ slot: num === '2' ? 'p2b_q2' : 'p2b_q34', text: txt });
    }
    // EEE renders Q3 & Q4 inside .eee-ec-h blocks
    const eeeRe = /<div class="eee-ec-h">[\s\S]*?<b>(?:EITHER|OR)\s+Question\s*[34]:<\/b>\s*([\s\S]*?)<b>\[\d+\s*marks?\]<\/b>/gi;
    let em;
    while ((em = eeeRe.exec(inner)) !== null) {
      stems.push({ slot: 'p2b_q34', text: stripTags(em[1]).replace(/\s+/g, ' ').trim() });
    }
  } else if (paperType === 'p1') {
    const q1 = extractPracticeQ1Pair(sec);
    if (q1) {
      stems.push({ slot: 'p1_q1a', text: q1[0] });
      stems.push({ slot: 'p1_q1b', text: q1[1] });
    }
    const cardRe = /<span class="pr-qnum">\s*(2\s*\([ab]\)|[3456])\s*<\/span>\s*<span class="pr-qtxt">([\s\S]*?)<\/span>/gi;
    let cm;
    while ((cm = cardRe.exec(inner)) !== null) {
      const lbl = cm[1].replace(/\s+/g, '').toLowerCase();
      const txt = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
      const slot =
        lbl === '2(a)' ? 'p1_q2a' :
        lbl === '2(b)' ? 'p1_q2b' :
        lbl === '3' ? 'p1_q3' :
        lbl === '4' ? 'p1_q4' : 'p1_q56';
      stems.push({ slot, text: txt });
    }
  } else if (paperType === 'p3') {
    const cardRe = /<span class="pr-qnum"[^>]*>\s*(1|2\s*\(?[ab]\)?|2|3\s*\([abcd]\))\s*<\/span>\s*<span class="pr-qtxt"[^>]*>([\s\S]*?)<\/span>/gi;
    let cm;
    while ((cm = cardRe.exec(inner)) !== null) {
      const lbl = cm[1].replace(/\s+/g, '').toLowerCase();
      let txt = stripTags(cm[2]).replace(/\s+/g, ' ').trim();
      // Remove italic helper instruction lines inside p3 prompt cards
      txt = txt.replace(/\s*(?:Complete the two inference frames[\s\S]*|Explain using Sources[\s\S]*|Explain using both interpretations[\s\S]*|You may use Sources[\s\S]*)$/i, '').trim();
      const slot =
        lbl === '1' ? 'p3_q1' :
        lbl.startsWith('2') ? 'p3_q2' :
        `p3_q${lbl.replace(/[^a-d]/g, '')}`;
      stems.push({ slot, label: lbl, text: txt });
    }
  }

  return stems;
}

function extractModelStemsFromSection(sec) {
  const out = [];
  const mdStemRe = /<div class="md-stem[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = mdStemRe.exec(sec.inner)) !== null) {
    const t = stripTags(m[1]).replace(/\s*\[\d+[\s\S]*?\]\.?$/i, '').replace(/\s+/g, ' ').trim();
    if (t) out.push(t);
  }
  return out;
}

function auditAwkwardStem(label, stem, rules, errors) {
  const t = decodeEntities(stem).replace(/\s+/g, ' ').trim();

  // Bundled legacy wording
  if (/Explain two consequences of/i.test(t)) {
    errors.push(`[${label}] Legacy pre-2025 stem "Explain two consequences of": "${t}"`);
  }
  if (/Describe two features of/i.test(t)) {
    errors.push(`[${label}] Legacy pre-2025 stem "Describe two features of": "${t}"`);
  }

  // Clunky double-noun narrative stem
  if (/Write a narrative account analysing the key events in the (?:end|rise|growth|fall) of .+ and the (?:creation|growth|fall|end) of/i.test(t)) {
    errors.push(`[${label}] Clunky double-noun narrative stem: "${t}"`);
  }

  // Bundled two-event Paper 2P Q3 stem before "for"
  if (rules.paper === 'p2p' && /^Explain the importance of /i.test(t)) {
    const beforeFor = t.split(/\bfor\b/i)[0] || '';
    if (/\band\s+(?:the\s+(?:Munich|growth|rise|formation|invasion|outbreak|fall|creation)|Black September|Fatah|PLO)\b/i.test(beforeFor)) {
      errors.push(`[${label}] Bundled two-event Q3 stem (isolate ONE event before "for"): "${t}"`);
    }
  }

  // Out-of-window years
  const years = extractYears(t);
  for (const y of years) {
    if (y > rules.maxYear) {
      errors.push(`[${label}] Out-of-window year ${y} (> ${rules.maxYear}) in stem: "${t}"`);
    }
  }
}

function isEightPlusModelHeading(sec, blockHtml) {
  const kind = sec.kind || '';
  if (/q1\b|secA-q1|models-q1/i.test(kind) && !/q2|q3|q4|q5|q6/i.test(kind)) return false;
  // Determine block header if inside .md-block
  const headM = blockHtml.match(/<span class="ex-qnum">([\s\S]*?)<\/span>/i);
  const marksM = blockHtml.match(/<span class="ex-marks">([\s\S]*?)<\/span>/i);
  const head = headM ? stripTags(headM[1]).trim() : '';
  const marks = marksM ? stripTags(marksM[1]).trim() : '';
  if (/^Q1\s*\(?[ab]?\)?$/i.test(head) || /^Q2\s*\(b\)$/i.test(head) || /^Q3\s*\([bc]\)$/i.test(head)) return false;
  if (/^Q2$|^Q2\s*\([ab]\)$|^Q3|^Q4|^Q5|^Q6|ALT VERDICT/i.test(head)) return true;
  if (/^(?:8|12|16)\s*\/\s*(?:8|12|16)|(?:8|12|16)\s*marks/i.test(marks)) return true;
  return /models-q2|models-q3|models-q4|models-q5|models-q6|models-secB-q3a|models-secB-q3d|practice[AB]?-models-[234]/i.test(kind);
}

function auditMdAnswers(sec, errors) {
  // Split by .md-block when present, else treat whole section as one block
  const blocks = [];
  const blockRe = /<div class="md-block[^"]*"[^>]*>([\s\S]*?)<\/div>\s*(?=<div class="(?:md-block|md-compare|md-cap|md-check|cme-upgrade|cme-plan|weimar-phrase|eee-)|<footer)/gi;
  let bm;
  let foundBlocks = false;
  while ((bm = blockRe.exec(sec.inner)) !== null) {
    foundBlocks = true;
    blocks.push(bm[1]);
  }
  const targets = foundBlocks ? blocks : [sec.inner];

  for (const blk of targets) {
    const isLongModel = isEightPlusModelHeading(sec, blk);
    const ansRe = /<div class="md-answer[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
    let am;
    while ((am = ansRe.exec(blk)) !== null) {
      const ansText = stripTags(am[1]).replace(/\s+/g, ' ').trim();
      // Remove inline phase tags like "1 · TRIGGER" or "INTRO + VERDICT"
      const cleaned = ansText
        .replace(/^\d+\s*·\s*[A-Z &/-]+\s+/g, '')
        .replace(/^(?:POINT \d+|ASPECT \d+|INTRO(?: \+ VERDICT)?|VERDICT|SUPPORT INT \d|EVALUATE INT \d|ALT INTRO|ALT PROOF|ALT CONCLUSION|OPENING \+ VERDICT|REASON \d|SIDE \d)\s*[·-]?\s*/gi, '');

      // Check AI sheen on ALL models (any mark tariff)
      for (const ban of BANNED_AI_SHEEN) {
        if (ban.re.test(cleaned)) {
          errors.push(`[p.${sec.page} ${sec.kind}] Banned AI-sheen term "${ban.label}" in model answer.`);
        }
      }

      // Check parentheses strictly on >= 8m essays (excluding short bold labels like "Inference 1 [2/2]:")
      if (isLongModel) {
        const parenMatches = cleaned.match(/\([^)]{1,80}\)/g) || [];
        // Ignore pure mark annotations like (8m) or (12/12) if ever present, flag prose parens
        const realParens = parenMatches.filter((p) => !/^\(\d+\s*m\)$|^\(\d+\/\d+\)$/.test(p.trim()));
        if (realParens.length > 0) {
          errors.push(`[p.${sec.page} ${sec.kind}] Parentheses inside >=8m essay prose: ${realParens.slice(0, 4).join(', ')}`);
        }
      }
    }
  }
}

function auditKdpInteriorHtml({ unitId, html, presetsPath = DEFAULT_PRESETS_PATH, mockIndexDir = DEFAULT_MOCK_INDEX_DIR }) {
  const errors = [];
  const warnings = [];
  const rules = PAPER_RULES[unitId];
  if (!rules) {
    return { ok: false, unitId, errors: [`Unknown unitId "${unitId}" in PAPER_RULES.`], warnings };
  }

  const sections = extractSections(html);
  const fullText = stripTags(html);
  const examTechSecs = sections.filter((s) => s.kind === 'exam-technique');
  const practiceSecAs = sections.filter((s) => s.kind === 'practice-secA');
  const practiceSecBs = sections.filter((s) => s.kind === 'practice-secB');
  const modelSecs = sections.filter((s) => /^models-/i.test(s.kind) || /^practice[AB]?-models-/i.test(s.kind));

  // 1. Check stale global wording & exam durations
  if (rules.paper === 'p3') {
    if (/No Optional Questions/i.test(fullText)) {
      errors.push(`[${unitId}] Stale pre-2025 wording found: "No Optional Questions" (Paper 3 has Q2(a) OR Q2(b) from 2025+).`);
    }
    if (/in case two optional 12-mark prompts/i.test(fullText)) {
      errors.push(`[${unitId}] Hedged Paper 3 Q2 wording found: "in case two optional 12-mark prompts" (must state Q2(a) OR Q2(b) explicitly).`);
    }
    if (/\b1\s*hr\s*20\s*mins?\b|\b80\s*mins?\b/i.test(examTechSecs.map((s) => s.text).join(' '))) {
      errors.push(`[${unitId}] Outdated Paper 3 duration (1 hr 20 mins / 80 mins); must be 1 hr 30 mins / 90 mins.`);
    }
    const techText = examTechSecs.map((s) => s.text).join(' ');
    if (!/1\s*(?:hr|hour)\s*30\s*min/i.test(techText) && !/90\s*mins?/i.test(techText)) {
      errors.push(`[${unitId}] Paper 3 Exam Technique page missing "1 hr 30 mins" / "90 mins".`);
    }
  } else if (rules.paper === 'p1') {
    const techText = examTechSecs.map((s) => s.text).join(' ');
    if (!/1\s*(?:hr|hour)\s*20\s*min/i.test(techText) && !/80\s*mins?/i.test(techText)) {
      errors.push(`[${unitId}] Paper 1 Exam Technique page missing "1 hr 20 mins" / "80 mins".`);
    }
  } else if (rules.paper === 'p2p' || rules.paper === 'p2b') {
    const techText = examTechSecs.map((s) => s.text).join(' ');
    if (/\b1\s*hr\s*45\s*min/i.test(techText) || /\b52\s*mins?\b/i.test(techText)) {
      errors.push(`[${unitId}] Outdated Paper 2 timing found (1h 45m / 52m); must be 1 hr 50 mins / 55 mins.`);
    }
    if (/\+\s*4\s*SPaG|\b4\s*marks?\s*SPaG\b/i.test(practiceSecAs.map((s) => s.text).join(' '))) {
      errors.push(`[${unitId}] Paper 2 Practice Paper erroneously claims SPaG marks (0 SPaG on Paper 2).`);
    }
  }

  // 2. Worked Model Q1(a) vs Q1(b) check (p1, p2b, p2p)
  if (rules.paper === 'p1' || rules.paper === 'p2b' || rules.paper === 'p2p') {
    for (const sec of modelSecs) {
      if (!/^models-.*q1|^models-secA/i.test(sec.kind)) continue;
      const res = extractModelQ1Pair(sec);
      if (res?.bundled) {
        errors.push(`[p.${sec.page} ${sec.kind}] Bundled single-event Q1 model wording: "${res.bundled}" — Q1(a) and Q1(b) MUST test two distinct events/features.`);
      } else if (res?.pair) {
        checkQ1Pair(`p.${sec.page} ${sec.kind}`, res.pair[0], res.pair[1], errors);
      }
    }
  }

  // 3. Unseen Practice Papers structural & stem checks
  if (practiceSecAs.length === 0) {
    errors.push(`[${unitId}] No data-kind="practice-secA" sections found.`);
  }

  const practiceStemsAll = [];
  practiceSecAs.forEach((sec, idx) => {
    const label = `Mock ${idx + 1} p.${sec.page}`;
    const stems = extractPracticeStemsFromSection(sec, rules.paper);
    const secB = practiceSecBs[idx];
    const secBStems = secB ? extractPracticeStemsFromSection(secB, rules.paper) : [];
    const combined = [...stems, ...secBStems];
    practiceStemsAll.push({ label, page: sec.page, stems: combined });

    if (rules.paper === 'p1' || rules.paper === 'p2b' || rules.paper === 'p2p') {
      const q1a = combined.find((s) => s.slot.endsWith('_q1a'));
      const q1b = combined.find((s) => s.slot.endsWith('_q1b'));
      if (!q1a || !q1b) {
        errors.push(`[${label}] Missing split Q1(a) and Q1(b) prompts.`);
      } else {
        checkQ1Pair(label, q1a.text, q1b.text, errors);
      }
    }

    if (rules.paper === 'p2p') {
      const q2 = combined.filter((s) => s.slot === 'p2p_q2');
      const q3 = combined.filter((s) => s.slot === 'p2p_q3');
      if (q2.length !== 1) errors.push(`[${label}] Paper 2P requires exactly 1 Q2 narrative prompt, found ${q2.length}.`);
      if (q3.length !== 3) errors.push(`[${label}] Paper 2P requires exactly 3 Q3 options, found ${q3.length}.`);
    } else if (rules.paper === 'p2b') {
      const q2 = combined.filter((s) => s.slot === 'p2b_q2');
      const q34 = combined.filter((s) => s.slot === 'p2b_q34');
      if (q2.length !== 1) errors.push(`[${label}] Paper 2B requires exactly 1 Q2 Explain why prompt, found ${q2.length}.`);
      if (q34.length !== 2) errors.push(`[${label}] Paper 2B requires Q3 AND Q4 essay options (2 total), found ${q34.length}.`);
      if (!/\bOR\b/.test(sec.text)) errors.push(`[${label}] Paper 2B missing explicit OR choice divider between Q3 and Q4.`);
    } else if (rules.paper === 'p1') {
      for (const req of ['p1_q2a', 'p1_q2b', 'p1_q3', 'p1_q4']) {
        if (!combined.some((s) => s.slot === req)) errors.push(`[${label}] Paper 1 missing ${req}.`);
      }
      const q56 = combined.filter((s) => s.slot === 'p1_q56');
      if (q56.length !== 2) errors.push(`[${label}] Paper 1 requires Q5 AND Q6 essay options (2 total), found ${q56.length}.`);
      if (!/\bOR\b/.test((secB?.text || '') + sec.text)) errors.push(`[${label}] Paper 1 missing explicit OR choice divider between Q5 and Q6.`);
    } else if (rules.paper === 'p3') {
      const q2s = combined.filter((s) => s.slot === 'p3_q2');
      if (q2s.length !== 2) {
        errors.push(`[${label}] Paper 3 (2025/2026+) MUST offer EITHER Q2(a) OR Q2(b) (2 distinct 12m "Explain why" prompts), found ${q2s.length}.`);
      } else {
        if (!/\bEITHER\b/i.test(sec.text) || !/\bOR\b/.test(sec.text)) {
          errors.push(`[${label}] Paper 3 Q2(a)/Q2(b) missing explicit EITHER / OR choice wording.`);
        }
        const tokA = contentTokens(q2s[0].text);
        const tokB = contentTokens(q2s[1].text);
        const sim = jaccard(tokA, tokB);
        if (sim >= 0.35) {
          errors.push(`[${label}] Paper 3 Q2(a) and Q2(b) overlap too closely (Jaccard=${sim.toFixed(2)} >= 0.35).`);
        }
        const yearsA = q2s[0].text.match(/\d{4}[–-]\d{2,4}/g) || [];
        const yearsB = new Set(q2s[1].text.match(/\d{4}[–-]\d{2,4}/g) || []);
        const sharedRanges = yearsA.filter((r) => yearsB.has(r));
        if (sharedRanges.length > 0) {
          errors.push(`[${label}] Paper 3 Q2(a) and Q2(b) share identical date range (${sharedRanges.join(', ')}).`);
        }
      }
      for (const req of ['p3_q1', 'p3_qa', 'p3_qb', 'p3_qc', 'p3_qd']) {
        if (!combined.some((s) => s.slot === req)) errors.push(`[${label}] Paper 3 missing ${req}.`);
      }
    }

    for (const s of combined) {
      auditAwkwardStem(`${label} ${s.slot}`, s.text, rules, errors);
    }
  });

  // 4. Worked Models stem hygiene, calibration, and duplicate check against Unseen Mocks
  const taughtModelStems = new Set();
  const practiceNormSet = new Set();
  for (const mock of practiceStemsAll) {
    for (const s of mock.stems) {
      const k = normText(s.text);
      if (k.length > 20) practiceNormSet.add(k);
    }
  }

  for (const sec of modelSecs) {
    auditMdAnswers(sec, errors);
    if (/^models-/i.test(sec.kind)) {
      const mStems = extractModelStemsFromSection(sec);
      for (const st of mStems) {
        auditAwkwardStem(`Model p.${sec.page}`, st, rules, errors);
        const k = normText(st);
        if (k.length > 25) {
          taughtModelStems.add(k);
          if (practiceNormSet.has(k)) {
            errors.push(`[Model p.${sec.page}] Exact same question repeated in Unseen Practice Paper: "${st}"`);
          }
        }
      }
    }
  }

  // 5. Mock Review Studio Preset & Shard Parity Gate
  if (fs.existsSync(presetsPath)) {
    const presets = JSON.parse(fs.readFileSync(presetsPath, 'utf8'));
    const unitPresets = presets[unitId];
    if (!Array.isArray(unitPresets) || unitPresets.length === 0) {
      errors.push(`[${unitId}] Missing preset entries in ${path.relative(ROOT, presetsPath)}.`);
    } else {
      if (unitPresets.length !== practiceStemsAll.length) {
        errors.push(`[${unitId}] Preset count (${unitPresets.length}) !== Practice Papers in book (${practiceStemsAll.length}).`);
      }
      unitPresets.forEach((preset, idx) => {
        const bookMock = practiceStemsAll[idx];
        if (!bookMock) return;
        const pQs = preset.questions || [];
        const bQs = bookMock.stems;
        if (pQs.length !== bQs.length) {
          errors.push(`[${unitId} ${preset.id}] Question count mismatch: preset has ${pQs.length}, book ${bookMock.label} has ${bQs.length}.`);
        }
        const presetNorms = pQs.map((q) => normText(cleanParityStem(q.stem)));
        for (const bq of bQs) {
          const bn = normText(cleanParityStem(bq.text));
          if (!presetNorms.includes(bn)) {
            // Check if a close match exists so error message is actionable
            const best = pQs.find((pq) => jaccard(contentTokens(pq.stem), contentTokens(bq.text)) > 0.65);
            errors.push(
              `[${unitId} ${preset.id}] Book stem NOT exact match in presets:\n    Book:   "${bq.text}"${best ? `\n    Preset: "${best.stem}"` : ''}`,
            );
          }
        }
      });

      // Verify shard exists and includes preset IDs + normalized stems
      const shardPath = path.join(mockIndexDir, `${unitId}.json`);
      if (!fs.existsSync(shardPath)) {
        errors.push(`[${unitId}] Missing mock review index shard: ${path.relative(ROOT, shardPath)}.`);
      } else {
        const shard = JSON.parse(fs.readFileSync(shardPath, 'utf8'));
        const byId = new Map();
        for (const arr of Object.values(shard.questionsBySlot || {})) {
          for (const q of arr) byId.set(q.id, q);
        }
        for (const preset of unitPresets) {
          const mp = (shard.mockPapers || []).find((p) => p.id === preset.id);
          if (!mp) {
            errors.push(`[${unitId}] Preset "${preset.id}" missing from mock_review_index/${unitId}.json.`);
            continue;
          }
          if (rules.paper === 'p3') {
            const p3q2Slot = mp.slots?.p3_q2;
            if (!Array.isArray(p3q2Slot) || p3q2Slot.length !== 2) {
              errors.push(`[${unitId}] Shard "${preset.id}" slots.p3_q2 must be a 2-element array for Q2(a)/Q2(b). Got: ${JSON.stringify(p3q2Slot)}`);
            }
          }
          const shardStems = new Set();
          for (const v of Object.values(mp.slots || {})) {
            const ids = Array.isArray(v) ? v : [v];
            for (const id of ids) {
              const qObj = byId.get(id);
              if (qObj?.stem) shardStems.add(normText(cleanParityStem(qObj.stem)));
            }
          }
          for (const pq of preset.questions || []) {
            if (!shardStems.has(normText(cleanParityStem(pq.stem)))) {
              errors.push(`[${unitId}] Preset "${preset.id}" stem missing from compiled shard mock_review_index/${unitId}.json: "${pq.stem}"`);
            }
          }
        }
      }
    }
  } else {
    warnings.push(`Presets file not found: ${presetsPath}`);
  }

  return {
    ok: errors.length === 0,
    unitId,
    paper: rules.paper,
    errors,
    warnings,
    practiceCount: practiceStemsAll.length,
    modelSectionCount: modelSecs.length,
  };
}

function runCli() {
  const args = process.argv.slice(2);
  const runAll = args.includes('--all');
  const unitArg = args.find((a) => a.startsWith('--unit='));
  const units = runAll
    ? ['edexcel_medicine', 'weimar_nazi_germany', 'cme_new', 'gcse_cold_war', 'eee']
    : unitArg
      ? [unitArg.split('=')[1]]
      : [];

  if (units.length === 0) {
    console.error('Usage: node scripts/audit_kdp_exam_authenticity.cjs --all | --unit=<unitId>');
    process.exit(2);
  }

  let failed = 0;
  for (const unitId of units) {
    const htmlPath = path.join(ROOT, 'temp_backups', `kdp_tmp_${unitId}`, 'interior.html');
    if (!fs.existsSync(htmlPath)) {
      console.error(`❌ [${unitId}] Missing ${htmlPath}`);
      failed += 1;
      continue;
    }
    const html = fs.readFileSync(htmlPath, 'utf8');
    const res = auditKdpInteriorHtml({ unitId, html });
    if (res.ok) {
      console.log(`✅ [${unitId}] (${res.paper}) PASS — ${res.practiceCount} mock(s), ${res.modelSectionCount} model section(s), 0 errors`);
    } else {
      failed += 1;
      console.log(`❌ [${unitId}] (${res.paper}) FAIL — ${res.errors.length} error(s):`);
      res.errors.forEach((e, i) => console.log(`   ${i + 1}. ${e}`));
    }
    res.warnings.forEach((w) => console.log(`   ⚠️ ${w}`));
  }

  console.log(`\nSummary: ${units.length - failed}/${units.length} passed.`);
  if (failed > 0) process.exit(1);
}

module.exports = { auditKdpInteriorHtml, PAPER_RULES };

if (require.main === module) {
  runCli();
}
