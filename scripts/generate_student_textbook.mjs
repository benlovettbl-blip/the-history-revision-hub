/**
 * scripts/generate_student_textbook.mjs
 *
 * HistoryStep Reusable Standard Editorial Colour GCSE Student Textbook Engine.
 * First Edition: Early Elizabethan England, 1558–1588 (`eee`, Edexcel 1HI0/B4) — 80 pages exact.
 *
 * Usage:
 *   node scripts/generate_student_textbook.mjs --unit=eee --mode=colour \
 *     --out=public/pdfs/eee_student_textbook.pdf \
 *     --preview-dir=C:/path/to/preview_pngs
 *
 * Zero edits to existing pure-narrative textbooks (`eee_textbook.pdf`, etc.).
 * 100% SSOT synced from `data/<unit>.json`, `data/glossary/<unit>.json`,
 * `public/data/stage_answers/<unit>.json`, `scripts/master_rights_database.json`,
 * `public/data/specifications/`, and `temp_backups/kdp_engraved_edexcel_maps/`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import puppeteer from 'puppeteer';
import QRCode from 'qrcode';
import {
  EEE_META,
  EEE_WHOS_WHO_P1,
  EEE_WHOS_WHO_P2,
  EEE_ANCHOR_DATES,
} from './lib/kdp_book_eee.mjs';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(process.cwd());

// =========================================================================
// CLI ARGS
// =========================================================================
function parseArgs(argv) {
  const args = {
    unit: 'eee',
    mode: 'colour',
    out: null,
    previewDir: null,
    exportDrive: null,
    keepHtml: null,
  };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--unit=')) args.unit = a.slice(7).trim();
    else if (a.startsWith('--mode=')) args.mode = a.slice(7).trim();
    else if (a.startsWith('--out=')) args.out = a.slice(6).trim();
    else if (a.startsWith('--preview-dir=')) args.previewDir = a.slice(14).trim();
    else if (a.startsWith('--export-drive=')) args.exportDrive = a.slice(15).trim();
    else if (a.startsWith('--keep-html=')) args.keepHtml = a.slice(12).trim();
  }
  if (!args.out) args.out = path.join('public', 'pdfs', `${args.unit}_student_textbook.pdf`);
  return args;
}

const ARGS = parseArgs(process.argv);
if (ARGS.unit !== 'eee') {
  throw new Error(`Unit "${ARGS.unit}" config not yet registered in generate_student_textbook.mjs (currently supports --unit=eee).`);
}

// =========================================================================
// HELPERS & ESCAPING
// =========================================================================
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html) {
  return String(html ?? '')
    .replace(/<span class="para-ref">\[[^\]]+\]<\/span>\s*/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatProseHtml(raw) {
  let s = String(raw ?? '')
    .replace(/<span class="para-ref">\[[^\]]+\]<\/span>\s*/gi, '')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .trim();
  if (!s.includes('<p>')) {
    s = s
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${p}</p>`)
      .join('');
  }
  return s;
}

function shortCredit(s) {
  let txt = String(s || '').replace(/\s+/g, ' ').trim();
  if (/historystep original|hub ip/i.test(txt)) return 'HistoryStep Original (Hub IP)';
  if (/17\s*u\.?s\.?c\.?\s*§?\s*105|pd-usgov/i.test(txt)) return 'PD (US Gov · 17 U.S.C. § 105)';
  if (/rijks/i.test(txt) && /cc0/i.test(txt)) return 'CC0 1.0 (Rijksmuseum)';
  if (/cc0/i.test(txt)) return 'CC0 1.0 / Public Domain';
  if (/ogl|open government/i.test(txt)) return 'Open Government Licence';
  if (/public domain/i.test(txt)) return 'Public Domain';
  return txt.length > 42 ? `${txt.slice(0, 39).replace(/\s+\S*$/, '')}…` : txt;
}

function cleanTrim(s, max = 140) {
  const t = stripTags(s);
  if (t.length <= max) return t;
  const slice = t.slice(0, max);
  // Only cut at a sentence boundary when parentheses are balanced and not an abbreviation like "(c."
  const boundaryCandidates = [];
  for (const sep of ['. ', '; ']) {
    let idx = slice.lastIndexOf(sep);
    while (idx >= max * 0.52) {
      const cand = slice.slice(0, idx + 1).trim();
      const opens = (cand.match(/\(/g) || []).length;
      const closes = (cand.match(/\)/g) || []).length;
      const isAbbr = /\b(?:c|ca|st|dr|mr|mrs|no|vol|fig|p|pp|vs|attr|e\.g|i\.e)\.$/i.test(cand);
      if (opens === closes && !isAbbr) {
        boundaryCandidates.push(cand);
        break;
      }
      idx = slice.lastIndexOf(sep, idx - 1);
    }
  }
  if (boundaryCandidates.length) {
    return boundaryCandidates.sort((a, b) => b.length - a.length)[0];
  }
  const lastSpace = slice.lastIndexOf(' ');
  const raw = slice.slice(0, lastSpace > 0 ? lastSpace : max);
  const cleaned = raw
    .replace(/\s*\([^)]*$/, '') // drop dangling unclosed parenthesis
    .replace(/(?:\s+(?:of|and|the|in|by|for|to|at|with|on|a|an))+$/gi, '')
    .replace(/[,:;—–-]+$/, '')
    .trim();
  return `${cleaned}…`;
}

function shortenLabel(s, max = 66) {
  return cleanTrim(s, max);
}

function trimCompleteSentences(s, max = 240) {
  const t = stripTags(s).replace(/\s+/g, ' ').trim();
  if (!t) return '';
  if (t.length <= max) return t;
  // Split into sentences without breaking common abbreviations like "c.", "St.", "Dr.", "attr.", "p.", "pp."
  const sentences = [];
  let start = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '.' || t[i] === '!' || t[i] === '?') {
      const next = t[i + 1];
      if (next === undefined || next === ' ') {
        const cand = t.slice(start, i + 1).trim();
        const opens = (cand.match(/\(/g) || []).length;
        const closes = (cand.match(/\)/g) || []).length;
        const isAbbr = /\b(?:c|ca|st|dr|mr|mrs|no|vol|fig|p|pp|vs|attr|e\.g|i\.e)\.$/i.test(cand);
        if (opens === closes && !isAbbr) {
          sentences.push(cand);
          start = i + 1;
        }
      }
    }
  }
  const tail = t.slice(start).trim();
  if (tail) sentences.push(tail);
  if (!sentences.length) return t;
  let out = sentences[0];
  for (let i = 1; i < sentences.length; i++) {
    if ((out + ' ' + sentences[i]).length <= max) {
      out += ' ' + sentences[i];
    } else {
      break;
    }
  }
  return out;
}

function findTopLevelChar(str, target, minIdx = 0, maxIdx = str.length) {
  let depth = 0;
  const limit = Math.min(str.length, maxIdx);
  for (let i = 0; i < limit; i++) {
    const ch = str[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0 && i >= minIdx && ch === target) {
      if (target === '.') {
        const next = str[i + 1];
        if (next !== ' ') continue;
        const before = str.slice(0, i + 1);
        if (/\b(?:c|ca|st|dr|mr|mrs|no|vol|fig|p|pp|vs|attr|e\.g|i\.e)\.$/i.test(before)) continue;
      }
      return i;
    }
  }
  return -1;
}

function extractCompactTitleFromPrefix(rawTitle) {
  const cleaned = rawTitle.replace(/\s+/g, ' ').replace(/[.:\s]+$/, '').trim();
  // Separate trailing parenthetical metadata e.g. "(engraved by Pieter van der Borcht, c. 1581)"
  let main = cleaned;
  let parenMeta = '';
  const pm = cleaned.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (pm) {
    main = pm[1].trim();
    parenMeta = pm[2].trim();
  }
  // Extract a short historical year/date tag (1400–1899 ONLY, never catalogue IDs like RP-P-1987-34-16!)
  let dateTag = '';
  if (parenMeta && !/(?<![A-Za-z0-9-])1[4-8]\d{2}(?![0-9-])/.test(main)) {
    const dm = parenMeta.match(/(?<![A-Za-z0-9-])((?:c\.\s*)?1[4-8]\d{2}(?:[–-](?:\d{2}|\d{4}))?)(?![0-9-])/i);
    if (dm) dateTag = dm[1].replace(/\s+/g, ' ').trim();
  }
  // Strip verbose leading format prefixes so the artwork's actual subject name leads cleanly
  let formatPrefix = '';
  const fmtMatch = main.match(/^(Hand-coloured frontispiece of the|Contemporary Eyewitness Drawing of the|Title Page of the)\s+(.+)$/i);
  if (fmtMatch) {
    formatPrefix = fmtMatch[1].replace(/\s+of\s+the$/i, '').trim();
    main = fmtMatch[2].trim();
  }
  // Also strip verbose parenthetical gloss like " (Exchange)" inside main when keeping title crisp
  const mainNoGloss = main.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  let candidate = mainNoGloss;
  if (dateTag && `${candidate} (${dateTag})`.length <= 76) {
    candidate = `${candidate} (${dateTag})`;
  }
  if (!formatPrefix && cleaned.length <= 76 && !/folio edition|British Library|Met Museum|Rijksmuseum|National Archives|Royal Collection|Plate [IVX]+|after |engraved by |attributed to |by Clerk|Woodcut from|Title Page of/i.test(parenMeta)) {
    return { title: cleaned, extraMeta: '' };
  }
  if (candidate.length <= 76) {
    const metaParts = [];
    if (parenMeta && parenMeta !== dateTag) metaParts.push(parenMeta);
    return { title: candidate, extraMeta: metaParts.join(', '), formatPrefix };
  }
  // If still > 76 chars (e.g. "Artist after Artist, Work Title"), strip leading attribution before ", " if remainder is clear
  const commaIdx = candidate.indexOf(', ');
  if (commaIdx > 6 && commaIdx < candidate.length - 16) {
    const afterComma = candidate.slice(commaIdx + 2).trim();
    const leadArtist = candidate.slice(0, commaIdx).trim();
    if (afterComma.length <= 76 && !/^(?:Earl|Duke|7th|Queen|King|Lord|Sir)\b/i.test(afterComma)) {
      const extraMeta = [leadArtist, parenMeta].filter(Boolean).join(', ');
      return { title: afterComma, extraMeta, formatPrefix };
    }
  }
  // Last resort: shorten at word boundary cleanly (never mid-word)
  const cut = candidate.slice(0, 74);
  const sp = cut.lastIndexOf(' ');
  const finalTitle = (sp > 28 ? cut.slice(0, sp) : cut).replace(/[,:;—–-]+$/, '').trim();
  return { title: finalTitle, extraMeta: parenMeta, formatPrefix };
}

function capFirst(s) {
  const t = String(s || '').trim();
  if (!t || /^c\.\s/i.test(t) || /^ca\.\s/i.test(t)) return t;
  return t[0].toUpperCase() + t.slice(1);
}

function extractFigureTitleAndBody(caption, stageTitle = '') {
  const full = stripTags(caption).replace(/\s+/g, ' ').trim();
  if (!full) return { title: stageTitle || 'Historical Illustration', body: '' };

  // Case 1: Top-level colon prefix between chars 8 and 155
  const colonIdx = findTopLevelChar(full, ':', 8, 155);
  if (colonIdx > 0) {
    const rawPrefix = full.slice(0, colonIdx).trim();
    const rest = full.slice(colonIdx + 1).trim();
    if (rest.length >= 20) {
      const { title, extraMeta, formatPrefix } = extractCompactTitleFromPrefix(rawPrefix);
      const lead = formatPrefix ? `${capFirst(formatPrefix)} — ${rest}` : rest;
      const body = extraMeta ? `${lead} (${capFirst(extraMeta)})` : lead;
      return { title, body };
    }
  }

  // Case 2: Sentence-title prefix (unless it opens with generic descriptive prose)
  const startsDescriptive = /^(?:Contemporary|Depicting|Showing|Illustrating|A\s|An\s|The\s+early)\b/i.test(full);
  if (!startsDescriptive) {
    const dotIdx = findTopLevelChar(full, '.', 10, 155);
    if (dotIdx > 0) {
      const rawPrefix = full.slice(0, dotIdx).trim();
      const rest = full.slice(dotIdx + 1).trim();
      if (rest.length >= 20) {
        const { title, extraMeta, formatPrefix } = extractCompactTitleFromPrefix(rawPrefix);
        const lead = formatPrefix ? `${capFirst(formatPrefix)} — ${rest}` : rest;
        const body = extraMeta ? `${lead} (${capFirst(extraMeta)})` : lead;
        return { title, body };
      }
    }
  }

  // Case 3: Pure descriptive caption — derive clean title from stageTitle (+ historical year 1400–1899 if present)
  let fallback = stripTags(stageTitle || 'Historical Illustration').replace(/\s+/g, ' ').trim();
  if (fallback && !/(?<![A-Za-z0-9-])1[4-8]\d{2}(?![0-9-])/.test(fallback)) {
    const ym = full.match(/(?<![A-Za-z0-9-])(1[4-8]\d{2}(?:[–-](?:\d{2}|\d{4}))?)(?![0-9-])/);
    if (ym && `${fallback} (${ym[1]})`.length <= 76) fallback = `${fallback} (${ym[1]})`;
  }
  return { title: fallback, body: full };
}

const PRINTED_FIG_TITLES = [];

// =========================================================================
// DATA LOADING & RIGHTS / DIMENSION INDEXES
// =========================================================================
const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${ARGS.unit}.json`), 'utf8'));
const glossaryRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'glossary', `${ARGS.unit}.json`), 'utf8'));
const stageAnswersRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'stage_answers', `${ARGS.unit}.json`), 'utf8'));
const specData = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper2_b4_early_elizabethan_england.json'), 'utf8'));
const rightsDb = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));

// Index master_rights_database.json
const rightsByKey = new Map();
for (const u of Object.values(rightsDb.units || {})) {
  for (const entry of u.sources || []) {
    const p = entry.asset_path || entry.local_file || entry.file_path || '';
    if (!p) continue;
    const norm = p.replace(/^\/+/, '').replace(/\\/g, '/').toLowerCase();
    rightsByKey.set(norm, entry);
    const base = path.basename(norm);
    if (!rightsByKey.has(base)) rightsByKey.set(base, entry);
  }
}

const EXCLUDED_FILES = new Set([
  'src_a_l2_elizabeth_great_seal_parchment.jpg', // CC BY-SA 4.0
  'c02_burghley_house_exterior.jpg', // CC BY-SA 4.0
  'l12_el_escorial.jpg', // CC BY-SA 4.0
  'l07_silver_shilling.jpg', // CC BY-SA 4.0
  'l06_globe_theatre_hollar_1647.jpg', // Post-1588 Globe (Edexcel 1558–88 window)
]);

function getRights(relPath) {
  if (!relPath) return null;
  const norm = relPath.replace(/^\/+/, '').replace(/\\/g, '/').toLowerCase();
  return rightsByKey.get(norm) || rightsByKey.get(path.basename(norm)) || null;
}

function isHubOwnedAsset(relPath) {
  const norm = String(relPath || '').replace(/^\/+/, '').replace(/\\/g, '/').toLowerCase();
  if (norm.endsWith('.svg') && norm.startsWith('images/eee/')) return true;
  if (norm.startsWith('temp_backups/kdp_engraved_edexcel_maps/eee_')) return true;
  return false;
}

function isCommercialCleared(relPath) {
  if (!relPath) return false;
  const base = path.basename(relPath).toLowerCase();
  if (EXCLUDED_FILES.has(base)) return false;
  if (isHubOwnedAsset(relPath)) return true;
  const r = getRights(relPath);
  if (!r) return false;
  if (r.commercial_use_permitted === false) return false;
  const lic = String(r.rights_status || r.license || r.licence || '');
  if (/share-?alike|by-sa|cc-by-sa|\bnc\b|\bnd\b|non-?commercial|no\s*deriv/i.test(lic)) return false;
  return true;
}

const USED_ASSETS = new Map(); // relPath -> { label, title, credit, license, page }
const dataUriCache = new Map();
const metaCache = new Map();

async function getImageMeta(relPath) {
  if (metaCache.has(relPath)) return metaCache.get(relPath);
  const abs = path.join(ROOT, 'public', relPath.replace(/^\/+/, ''));
  if (!fs.existsSync(abs)) {
    const info = { exists: false, width: 0, height: 0, ratio: 1, isSvg: false };
    metaCache.set(relPath, info);
    return info;
  }
  if (abs.toLowerCase().endsWith('.svg')) {
    const txt = fs.readFileSync(abs, 'utf8');
    const m = txt.match(/viewBox="[\d.\s-]+?([\d.]+)\s+([\d.]+)"/i);
    const w = m ? parseFloat(m[1]) : 1080;
    const h = m ? parseFloat(m[2]) : 740;
    const info = { exists: true, width: w, height: h, ratio: w / h, isSvg: true };
    metaCache.set(relPath, info);
    return info;
  }
  const meta = await sharp(abs).metadata();
  const info = { exists: true, width: meta.width || 1, height: meta.height || 1, ratio: (meta.width || 1) / (meta.height || 1), isSvg: false };
  metaCache.set(relPath, info);
  return info;
}

function toDataUriFromAbs(abs) {
  if (dataUriCache.has(abs)) return dataUriCache.get(abs);
  if (!fs.existsSync(abs)) throw new Error(`Missing asset file: ${abs}`);
  const ext = path.extname(abs).toLowerCase();
  const mime =
    ext === '.png' ? 'image/png' :
    ext === '.svg' ? 'image/svg+xml' :
    ext === '.woff2' ? 'font/woff2' :
    ext === '.webp' ? 'image/webp' :
    'image/jpeg';
  const uri = `data:${mime};base64,${fs.readFileSync(abs).toString('base64')}`;
  dataUriCache.set(abs, uri);
  return uri;
}

function toDataUri(relPath) {
  return toDataUriFromAbs(path.join(ROOT, 'public', relPath.replace(/^\/+/, '')));
}

let TRACK_ASSETS = true;
function registerUsedAsset(relPath, record) {
  if (!isCommercialCleared(relPath)) {
    throw new Error(`COPYRIGHT GATE VIOLATION: Attempted to embed non-cleared asset: ${relPath}`);
  }
  if (!TRACK_ASSETS) return;
  const r = getRights(relPath);
  const lic = isHubOwnedAsset(relPath)
    ? 'HistoryStep Original Cartography (Hub IP / Natural Earth PD)'
    : String(r?.rights_status || r?.license || 'Public Domain');
  if (!USED_ASSETS.has(relPath)) {
    USED_ASSETS.set(relPath, {
      relPath,
      title: record.title || r?.artifact_title || path.basename(relPath),
      creator: record.creator || r?.creator || 'Historical / English School',
      repo: record.repo || r?.repository || '',
      license: lic,
      where: record.where || '',
    });
  } else if (record.where) {
    const existing = USED_ASSETS.get(relPath);
    if (!existing.where.includes(record.where)) {
      existing.where = existing.where ? `${existing.where}, ${record.where}` : record.where;
    }
  }
}

// =========================================================================
// EMBEDDED FONTS & ATLAS PLATES & QR CODES
// =========================================================================
const FONTS = {
  cinzel: toDataUri('/fonts/cinzel-normal-latin-Vu7gt79mT7.woff2'),
  lora: toDataUri('/fonts/lora-normal-latin-_JOuMwr7Iw.woff2'),
  loraItalic: toDataUri('/fonts/lora-italic-latin-OuMw_LIftL.woff2'),
  inter: toDataUri('/fonts/inter-normal-latin-50SjIa1ZL7.woff2'),
};

const ATLAS_FILES = {
  p1558: path.join(ROOT, 'temp_backups', 'kdp_engraved_edexcel_maps', 'eee_1558.png'),
  p1569: path.join(ROOT, 'temp_backups', 'kdp_engraved_edexcel_maps', 'eee_1569.png'),
  p1588: path.join(ROOT, 'temp_backups', 'kdp_engraved_edexcel_maps', 'eee_1588.png'),
  pVirginia: path.join(ROOT, 'temp_backups', 'kdp_engraved_edexcel_maps', 'eee_virginia.png'),
};
for (const [k, f] of Object.entries(ATLAS_FILES)) {
  if (!fs.existsSync(f)) throw new Error(`Missing engraved atlas plate (${k}): ${f}`);
}
const ATLAS_URIS = {
  p1558: toDataUriFromAbs(ATLAS_FILES.p1558),
  p1569: toDataUriFromAbs(ATLAS_FILES.p1569),
  p1588: toDataUriFromAbs(ATLAS_FILES.p1588),
  pVirginia: toDataUriFromAbs(ATLAS_FILES.pVirginia),
};

async function makeQr(url, dark = '#14233C') {
  return QRCode.toString(url, {
    type: 'svg',
    margin: 0,
    color: { dark, light: '#FFFFFF' },
  });
}

// =========================================================================
// CHAPTER CONFIGURATION (4/4/4 EXAM WORKSHOP ROTATION + CURATED SOURCES)
// =========================================================================
const WORKSHOP_ROTATION = {
  1: 'q1',  // Ch 1 (L01): Q1(a)/(b) 2+2m
  2: 'q2',  // Ch 2 (L02): Q2 12m
  3: 'q3',  // Ch 3 (L03): Q3/Q4 16m
  4: 'q1',  // Ch 4 (L04): Q1(a)/(b) 2+2m
  5: 'q2',  // Ch 5 (L05): Q2 12m
  6: 'q3',  // Ch 6 (L06): Q3/Q4 16m
  7: 'q1',  // Ch 7 (L07): Q1(a)/(b) 2+2m
  8: 'q2',  // Ch 8 (L08): Q2 12m
  9: 'q1',  // Ch 9 (L09): Q1(a)/(b) 2+2m
  10: 'q3', // Ch 10 (L10): Q3/Q4 16m
  11: 'q2', // Ch 11 (L11): Q2 12m
  12: 'q3', // Ch 12 (L12): Q3/Q4 16m
};

// Page map (EXACT 80 PAGES)
const KT_START_PAGES = { 1: 8, 2: 26, 3: 44 };
function chapterStartPage(chNum) {
  if (chNum <= 4) return 10 + (chNum - 1) * 4;
  if (chNum <= 8) return 28 + (chNum - 5) * 4;
  return 46 + (chNum - 9) * 4;
}

function getCuratedSources(lesson, chNum) {
  // Calm textbook diet: strictly 2 Primary Sources (A -> B) per chapter (Ch 2 prints Source A only because Source B is CC BY-SA 4.0).
  const all = (lesson.sources || []).slice();
  if (chNum === 2) {
    return all.filter((s) => s.letter === 'A');
  }
  return all.filter((s) => ['A', 'B'].includes(s.letter)).sort((a, b) => a.letter.localeCompare(b.letter));
}

function getDigitalBridgeText(chNum) {
  if (chNum === 2) {
    return 'Explore Sources B–E (Great Seal, 1559 Prayer Book, Act of Uniformity & 1570 Papal Bull), chapter audio & interactive quizzes via the Chapter QR.';
  }
  return 'Explore Sources C–E, full chapter audio, flashcards & interactive recall quizzes via the Chapter QR.';
}

function getPrimaryWidget(lesson, chNum) {
  const widgets = [];
  (lesson.narrative_blocks || []).forEach((b, bi) => {
    if (b.concept_widget) widgets.push({ stage: bi + 1, widget: b.concept_widget });
  });
  if (!widgets.length) return null;
  if (chNum === 5) {
    return widgets.find((x) => x.widget.layout === 'continuity') || widgets[0];
  }
  return widgets[0];
}

function pickFastRecallQuestions(lesson) {
  const quiz = lesson.quiz || [];
  // Prefer 1 question each from Stages 1, 2, 3, 5 (or 1, 2, 4, 5) with short factual answers
  const chosen = [];
  const usedQ = new Set();
  const stageOrder = [1, 2, 3, 4, 5];
  const targets = quiz.filter((q) => {
    const a = stripTags(q.answer || q.a || '');
    const qt = stripTags(q.question || q.q || '');
    return a.length > 0 && a.length <= 42 && qt.length >= 25 && qt.length <= 125;
  });
  for (const st of stageOrder) {
    if (chosen.length >= 4) break;
    const hit = targets.find((q) => Number(q.stage) === st && !usedQ.has(q.question || q.q));
    if (hit) {
      usedQ.add(hit.question || hit.q);
      chosen.push(hit);
    }
  }
  for (const q of targets) {
    if (chosen.length >= 4) break;
    if (!usedQ.has(q.question || q.q)) {
      usedQ.add(q.question || q.q);
      chosen.push(q);
    }
  }
  for (const q of quiz) {
    if (chosen.length >= 4) break;
    if (!usedQ.has(q.question || q.q)) {
      usedQ.add(q.question || q.q);
      chosen.push(q);
    }
  }
  return chosen.slice(0, 4);
}

// =========================================================================
// EDITORIAL RENDERERS FOR ALL 7 CONCEPT WIDGETS
// =========================================================================
function renderConceptWidget(wObj) {
  if (!wObj || !wObj.widget) return '';
  const w = wObj.widget;
  const layout = String(w.layout || '').toLowerCase();
  const eyebrow = esc(w.eyebrow || 'Visual Concept Breakdown');
  const title = esc(w.title || 'Key Concept Breakdown');
  const disc = w.discussion_prompt
    ? `<div class="cw-discuss"><strong>Class Discussion:</strong> ${esc(w.discussion_prompt)}</div>`
    : '';

  let body = '';

  if (layout === 'matrix' && Array.isArray(w.cards)) {
    body = `<div class="cw-grid-2">${w.cards
      .map(
        (c, idx) => `
      <div class="cw-card cw-accent-${idx % 4}">
        <div class="cw-badge">${esc(c.badge || `Factor ${idx + 1}`)}</div>
        <div class="cw-card-title">${esc(c.title)}</div>
        <div class="cw-card-text">${esc(c.summary)}</div>
      </div>`
      )
      .join('')}</div>`;
  } else if (layout === 'clash' && Array.isArray(w.rows)) {
    body = `
      <table class="cw-table">
        <thead>
          <tr>
            <th style="width:22%;">Aspect</th>
            <th style="width:39%;">${esc(w.sides?.a || 'Side A')}</th>
            <th style="width:39%;">${esc(w.sides?.b || 'Side B')}</th>
          </tr>
        </thead>
        <tbody>
          ${w.rows
            .map(
              (r) => `
            <tr>
              <td class="cw-crit">${esc(r.criterion)}</td>
              <td>${esc(r.a)}</td>
              <td>${esc(r.b)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
      ${w.outcome ? `<div class="cw-outcome"><strong>Settlement Outcome:</strong> ${esc(w.outcome)}</div>` : ''}`;
  } else if (layout === 'clash' && Array.isArray(w.cards)) {
    body = `<div class="cw-grid-2">${w.cards
      .map(
        (c, idx) => `
      <div class="cw-card cw-clash-${idx % 2 === 0 ? 'a' : 'b'}">
        <div class="cw-badge">${esc(c.badge || 'Pressure')}</div>
        <div class="cw-card-title">${esc(c.title)}</div>
        <div class="cw-card-text">${esc(c.summary)}</div>
      </div>`
      )
      .join('')}</div>`;
  } else if (layout === 'domino' && Array.isArray(w.nodes)) {
    const cols = w.nodes.length;
    body = `<div class="cw-chain" style="grid-template-columns: repeat(${cols}, 1fr);">
      ${w.nodes
        .map(
          (n, idx) => `
        <div class="cw-step">
          <div class="cw-step-date">${esc(n.date || `Step ${idx + 1}`)}</div>
          <div class="cw-step-title">${esc(n.title)}</div>
          <div class="cw-step-text">${esc(n.detail)}</div>
          ${n.hinge ? `<div class="cw-step-hinge">&rarr; ${esc(n.hinge)}</div>` : ''}
        </div>`
        )
        .join('')}
    </div>`;
  } else if (layout === 'domino' && Array.isArray(w.cards)) {
    const cols = w.cards.length;
    body = `<div class="cw-chain" style="grid-template-columns: repeat(${cols}, 1fr);">
      ${w.cards
        .map(
          (c, idx) => `
        <div class="cw-step">
          <div class="cw-step-date">${esc(c.badge || `Step ${idx + 1}`)}</div>
          <div class="cw-step-title">${esc(c.title)}</div>
          <div class="cw-step-text">${esc(c.summary)}</div>
        </div>`
        )
        .join('')}
    </div>`;
  } else if (layout === 'continuity' && Array.isArray(w.shift_nodes)) {
    body = `
      ${w.continuity_anchor ? `<div class="cw-anchor"><strong>Continuity Anchor:</strong> ${esc(w.continuity_anchor)}</div>` : ''}
      <div class="cw-chain cw-chain-shift" style="grid-template-columns: repeat(${w.shift_nodes.length}, 1fr);">
        ${w.shift_nodes
          .map(
            (n) => `
          <div class="cw-step cw-shift">
            <div class="cw-step-date">${esc(n.date)}</div>
            <div class="cw-step-title">${esc(n.title)}</div>
            <div class="cw-step-text">${esc(n.detail)}</div>
          </div>`
          )
          .join('')}
      </div>`;
  } else if (layout === 'ripple' && Array.isArray(w.cards)) {
    body = `<div class="cw-ripple-row">${w.cards
      .map(
        (c, idx) => `
      <div class="cw-ripple-card cw-rip-${idx}">
        <div class="cw-rip-badge">${esc(c.badge)}</div>
        <div class="cw-step-title">${esc(c.title)}</div>
        <div class="cw-step-text">${esc(c.summary)}</div>
      </div>`
      )
      .join('')}</div>`;
  } else if (layout === 'ripple' && Array.isArray(w.bands)) {
    body = `<div class="cw-ripple-bands">${w.bands
      .map(
        (b, idx) => `
      <div class="cw-band cw-band-${idx}" style="margin-left:${idx * 16}px;">
        <div class="cw-band-tag">${esc(b.horizon)}</div>
        <div class="cw-band-body"><strong>${esc(b.title)}:</strong> ${esc(b.detail)}</div>
      </div>`
      )
      .join('')}</div>`;
  } else if (layout === 'scale' && Array.isArray(w.bars)) {
    const palette = ['#14233C', '#1B5E3A', '#9E7630', '#6E1D2F'];
    body = `<div class="cw-bars">${w.bars
      .map(
        (b, idx) => `
      <div class="cw-bar-row">
        <div class="cw-bar-meta">
          <span class="cw-bar-lbl">${esc(b.label)}</span>
          <span class="cw-bar-val">${esc(b.value_label)}</span>
        </div>
        <div class="cw-bar-track">
          <div class="cw-bar-fill" style="width:${Math.max(4, Math.min(100, Number(b.percent) || 10))}%; background:${palette[idx % palette.length]};"></div>
        </div>
        <div class="cw-bar-detail">${esc(b.detail)}</div>
      </div>`
      )
      .join('')}</div>`;
  } else if (layout === 'pyramid' && Array.isArray(w.tiers)) {
    const widths = ['68%', '84%', '100%'];
    body = `<div class="cw-pyramid-wrap">
      <div class="cw-pyr-side cw-pyr-left"><span>&uarr;</span><br>${esc(w.left_flow || 'More Aid')}</div>
      <div class="cw-pyr-tiers">
        ${w.tiers
          .map(
            (t, idx) => `
          <div class="cw-pyr-tier cw-pyr-${idx}" style="width:${widths[idx] || '100%'};">
            <div class="cw-pyr-top">
              <span class="cw-pyr-rank">${esc(t.rank)} &middot; ${esc(t.title)}</span>
              <span class="cw-pyr-badge">${esc(t.badge)}</span>
            </div>
            <div class="cw-pyr-role">${esc(t.role)}</div>
          </div>`
          )
          .join('')}
      </div>
      <div class="cw-pyr-side cw-pyr-right"><span>&darr;</span><br>${esc(w.right_flow || 'Harsher Law')}</div>
    </div>`;
  } else {
    body = `<div class="cw-card-text">${esc(w.title)}</div>`;
  }

  return `
  <div class="concept-widget" data-widget-layout="${esc(layout)}">
    <div class="cw-head">
      <span class="cw-kicker">Visual Concept Breakdown &middot; ${eyebrow}</span>
      <span class="cw-title">${title}</span>
    </div>
    ${body}
    ${disc}
  </div>`;
}

// =========================================================================
// SOURCE & FIGURE RENDERERS (3-BUCKET TAXONOMY + VERBATIM VS SUMMARY)
// =========================================================================
async function renderSourceCard(src, chNum, compact = false, imgMaxH = 165) {
  const isImage = !!src.image;
  const isVerbatim = src.text_type === 'verbatim';
  const isSummary = src.text_type === 'summary';
  const titleClean = String(src.title || `Source ${src.letter}`).replace(/^Source\s+[A-E]:\s*/i, '');
  const badge = esc(src.question_badge || 'Source Evidence');
  const prov = esc(src.provenance || src.citation || '');
  const qText = esc(src.question || '');

  let inner = '';
  if (isImage) {
    registerUsedAsset(src.image, {
      title: `Source ${src.letter}: ${titleClean}`,
      creator: src.creator || undefined,
      where: `Ch ${chNum} p.${chapterStartPage(chNum)}+`,
    });
    const uri = toDataUri(src.image);
    const meta = await getImageMeta(src.image);
    const isTall = meta.ratio < 1.15;
    const hPx = isTall ? Math.min(imgMaxH + 18, compact ? 132 : 185) : imgMaxH;
    inner = `
      <div class="src-media-frame" style="height:${compact ? Math.min(hPx, Math.max(92, imgMaxH - 10)) : hPx}px;">
        <img src="${uri}" alt="${esc(src.image_alt || titleClean)}" class="src-img" style="object-fit:contain;" />
      </div>
      ${src.caption ? `<div class="src-caption">${esc(src.caption)}</div>` : ''}`;
  } else {
    const bodyText = esc(src.text || src.quote || src.content || '');
    if (isVerbatim) {
      inner = `<div class="source-body src-verbatim">&ldquo;${bodyText}&rdquo;</div>`;
    } else if (isSummary) {
      inner = `
        <div class="src-summary-pill">Summary of Primary Record</div>
        <div class="source-body src-summary">${bodyText}</div>`;
    } else {
      inner = `<div class="source-body src-summary">${bodyText}</div>`;
    }
  }

  return `
  <div class="source-card ${compact ? 'src-compact' : ''} ${isVerbatim ? 'src-tone-verbatim' : isSummary ? 'src-tone-summary' : 'src-tone-visual'}" data-source-letter="${esc(src.letter)}" data-chapter="${chNum}">
    <div class="src-head">
      <div class="src-tag">Source ${esc(src.letter)}</div>
      <div class="src-title">${esc(titleClean)}</div>
      <div class="src-badge">${badge}</div>
    </div>
    ${inner}
    <div class="src-prov">${prov}</div>
    <div class="src-q"><strong>Question:</strong> ${qText}</div>
  </div>`;
}

async function renderFigureBox(fig, chNum, maxH = 160) {
  registerUsedAsset(fig.image, {
    title: `Figure ${fig.figNum}: ${fig.caption}`,
    where: `Ch ${chNum}`,
  });
  const uri = toDataUri(fig.image);
  const meta = await getImageMeta(fig.image);
  const fit = meta.ratio < 1.15 ? 'contain' : 'cover';
  const cleanCap = trimCompleteSentences(fig.caption, 240);
  return `
  <figure class="fig-box">
    <div class="fig-img-wrap" style="height:${maxH}px;">
      <img src="${uri}" alt="${esc(fig.caption)}" style="object-fit:${fit};${fit === 'cover' ? ' object-position: center 22%;' : ''}" />
    </div>
    <figcaption><strong>Figure ${fig.figNum}:</strong> ${esc(cleanCap)}</figcaption>
  </figure>`;
}

// =========================================================================
// PICK LAYER 2 FIGURES (PD ONLY, NEVER DUPLICATING A SOURCE IMAGE)
// =========================================================================
// Hand-picked teaching figures (strict calm diet: 1 per chapter, 2 for Ch 2 = 13 total!)
const CURATED_CHAPTER_FIGURES = {
  1: ['family_of_henry_viii_c1545.jpg'],
  2: ['b0_l2_bishops_bible_elizabeth_frontispiece.jpg', 'c23_lambeth_palace_hollar.jpg'],
  3: ['b1_l3_foxe_latimer_preaching_woodcut.jpg'],
  4: ['kirk_o_field_darnley_1567.jpg'],
  5: ['execution_fotheringhay_beale_1587.png'],
  6: ['seville_spanish_treasure_fleet_16c.jpg'],
  7: ['l12_siege_of_antwerp_1585.jpg'],
  8: ['armada_fireships_calais_1588.jpg'],
  9: ['l9_s1_tudor_schoolroom_woodcut.jpg'],
  10: ['l10_s3_harman_caveat_vagabonds_1567.jpg'],
  11: ['l08_banner_vroom_galleons.jpg'],
  12: ['john_white_village_secotan.jpg'],
};

async function pickChapterFigures(lesson, curatedSources, chNum) {
  const allowed = new Set((CURATED_CHAPTER_FIGURES[chNum] || []).map((f) => f.toLowerCase()));
  const srcImgs = new Set(curatedSources.map((s) => path.basename(s.image || '').toLowerCase()).filter(Boolean));
  const candidates = [];
  (lesson.narrative_blocks || []).forEach((b, bi) => {
    if (!b.image) return;
    const base = path.basename(b.image).toLowerCase();
    if (!allowed.has(base)) return;
    if (srcImgs.has(base)) return;
    if (!isCommercialCleared(b.image)) return;
    candidates.push({
      stage: bi + 1,
      stageTitle: b.title || '',
      image: b.image,
      caption: b.image_caption || b.caption || `${b.title} (contemporary visual record)`,
    });
  });
  const valid = [];
  for (const c of candidates) {
    const m = await getImageMeta(c.image);
    if (m.exists) valid.push({ ...c, ratio: m.ratio });
  }
  return valid.map((f, i) => ({ ...f, figNum: i + 1 }));
}

// =========================================================================
// RUNNING HEADER / FOOTER HELPERS
// =========================================================================
function runningChrome(pageNo, leftLabel, rightLabel, showFooter = true) {
  const sideCls = pageNo % 2 === 0 ? 'verso' : 'recto';
  const hdr = `
    <header class="running-header">
      <span>${esc(leftLabel)}</span>
      <span class="rh-right">${esc(rightLabel)}</span>
    </header>`;
  const ftr = showFooter
    ? `<footer class="running-footer">
        ${sideCls === 'verso'
          ? `<span class="pg-num">${pageNo}</span><span class="rf-mid">HistoryStep &middot; Early Elizabethan England, 1558&ndash;1588 &middot; Edexcel GCSE (1HI0/B4)</span><span>historystep.co.uk</span>`
          : `<span>historystep.co.uk</span><span class="rf-mid">HistoryStep &middot; Early Elizabethan England, 1558&ndash;1588 &middot; Edexcel GCSE (1HI0/B4)</span><span class="pg-num">${pageNo}</span>`
        }
      </footer>`
    : '';
  return { sideCls, hdr, ftr };
}

// =========================================================================
// FRONT MATTER (pp. 1–7)
// =========================================================================
async function renderFrontMatter() {
  // p.1 Cover (R)
  const coverImg = '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg';
  registerUsedAsset(coverImg, {
    title: 'Queen Elizabeth I, the Armada Portrait (c. 1588)',
    creator: 'English School (Woburn Abbey version)',
    where: 'Front Cover',
  });
  const coverUri = toDataUri(coverImg);
  const p1 = `
  <section class="page recto cover-page" data-page="1" data-kind="cover">
    <div class="cover-top-band">
      <div class="cover-brand">HISTORY<span>STEP</span></div>
      <div class="cover-pill">For Edexcel GCSE &middot; Paper 2B (1HI0/B4)</div>
    </div>
    <div class="cover-body">
      <div>
        <div class="cover-series-eyebrow">GCSE History Student Textbook</div>
        <h1 class="cover-title">Early Elizabethan England</h1>
        <div class="cover-years">1558&ndash;1588</div>
        <p class="cover-subtitle">A complete narrative, visual concept &amp; source-enquiry textbook for the Edexcel British Depth Study &mdash; synchronised with HistoryStep digital audio and interactive archives.</p>
      </div>
      <div class="cover-frame">
        <img src="${coverUri}" alt="Queen Elizabeth I, the Armada Portrait (c. 1588)" />
        <div class="cover-caption">
          <span>Queen Elizabeth I, the <em>Armada Portrait</em> (c. 1588), Woburn Abbey version, English School</span>
        </div>
      </div>
      <div class="cover-tagline-bar">
        <span>12 Enquiry Chapters</span><span class="dot">&bull;</span>
        <span>Visual Concept Breakdowns</span><span class="dot">&bull;</span>
        <span>Curated Primary Sources</span><span class="dot">&bull;</span>
        <span>Exam Workshops &amp; Answer Key</span>
      </div>
    </div>
    <div class="cover-footer">
      <div class="cover-footer-left"><b>STANDARD EDITORIAL COLOUR EDITION</b><br>Aligned strictly to Pearson Edexcel GCSE (9&ndash;1) History, 1558&ndash;1588</div>
      <div class="cover-footer-badge">80 Pages &middot; With Answers</div>
    </div>
  </section>`;

  // p.2 Imprint, Statutory Notice & How to Use (L)
  const hubQr = await makeQr('https://historystep.co.uk/#unit=eee');
  const c2 = runningChrome(2, 'HistoryStep Textbook', 'Imprint & How to Use');
  const p2 = `
  <section class="page ${c2.sideCls} interior-page" data-page="2" data-kind="imprint">
    ${c2.hdr}
    <div class="fm-stack">
      <div class="fm-banner">
        <div class="fm-eyebrow">Editorial Edition &middot; First Printing</div>
        <h2 class="fm-title">How to Use This Student Textbook</h2>
        <p class="fm-lead">Every chapter mirrors the HistoryStep website word-for-word &mdash; pairing calm, chronological narrative with visual concept breakdowns, verified Tudor primary evidence, and Edexcel Paper 2B exam workshops.</p>
      </div>

      <div class="htu-grid">
        <div class="htu-card">
          <div class="htu-num">01</div>
          <div>
            <h3>Stages 1&ndash;5 &amp; Stage Checks</h3>
            <p>Each chapter builds forward across five structured narrative stages. Answer every tinted <strong>Stage Check</strong> immediately after reading to lock key dates, names, and causes into memory before turning the page.</p>
          </div>
        </div>
        <div class="htu-card">
          <div class="htu-num">02</div>
          <div>
            <h3>Visual Concept Breakdowns</h3>
            <p>Instead of repeating rows of paintings, every chapter translates one tricky historical idea &mdash; comparison clashes, plot timelines, Armada losses, or Poor Law tiers &mdash; into a crisp editorial diagram.</p>
          </div>
        </div>
        <div class="htu-card">
          <div class="htu-num">03</div>
          <div>
            <h3>Curated Sources A&ndash;B + QR Archive</h3>
            <p>Each chapter focuses on two core primary extracts in strict alphabetical order (A &rarr; B). Authentic 16th-century quotes appear in <em>italic serif</em> inside quotation marks; historical summaries are clearly labelled <strong>Summary of Primary Record</strong>. Scan the Chapter QR for Sources C&ndash;E.</p>
          </div>
        </div>
        <div class="htu-card">
          <div class="htu-num">04</div>
          <div>
            <h3>Fast Recall &amp; Exam Workshops</h3>
            <p>Page 4 of every chapter opens with a 4-question Fast Recall Sprint, followed by a stacked Paper 2B Workshop comparing a developing answer with a Grade 8&ndash;9 model &mdash; rotating evenly across Q1(a)/(b), Q2 (12m), and Q3/Q4 (16m).</p>
          </div>
        </div>
      </div>

      <div class="fm-audio-strip">
        <div class="fm-qr-mini">${hubQr}</div>
        <div>
          <div class="fm-audio-kicker">Free Digital Companion &amp; Studio Audio</div>
          <p>Scan any Chapter QR code (or visit <strong>historystep.co.uk</strong>) to listen to narrated Studio audio for every stage, inspect digital-only Sources C&ndash;E, and test yourself with interactive retrieval quizzes and flashcards.</p>
        </div>
      </div>

      <div class="fm-visual-key">
        <div class="fvk-title">3-Bucket Visual Key (Used Across All 12 Chapters)</div>
        <div class="fvk-row">
          <div><span class="fvk-pill fvk-fig">Figure 1 / 2</span> Contextual Tudor painting or engraving illustrating the narrative.</div>
          <div><span class="fvk-pill fvk-cw">Visual Concept</span> HistoryStep editorial diagram breaking down cause, change, or hierarchy.</div>
          <div><span class="fvk-pill fvk-src">Source A&ndash;B</span> Primary evidence matching the exact website source letter &amp; question.</div>
        </div>
      </div>

      <div class="fm-imprint-box">
        <h4>Imprint, Specification &amp; Impartiality Notice</h4>
        <p><strong>Published by HistoryStep</strong> &middot; historystep.co.uk &middot; contact@historystep.co.uk</p>
        <p><strong>Independent Study Resource:</strong> This textbook is independently written and aligned to the Pearson Edexcel GCSE (9&ndash;1) History specification, Paper 2 British Depth Study, Option B4: <em>Early Elizabethan England, 1558&ndash;88</em> (1HI0/B4), updated for June 2024+/2026+ mark schemes. It is not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.</p>
        <p><strong>Strict 1558&ndash;1588 Window &amp; Impartiality:</strong> Written to support balanced, evidence-based historical enquiry in accordance with the UK Education Act 1996 (ss. 406&ndash;407). Late-Elizabethan topics outside Edexcel&rsquo;s examined window (such as the 1601 Poor Law or the 1599 Globe Theatre) are intentionally excluded. Multiple perspectives &mdash; Catholic, Puritan, royal, Indigenous Algonquian, and working-class &mdash; are represented throughout.</p>
        <p><strong>Commercial Copyright Statement:</strong> Every historical painting, engraving, woodcut, and archival plate printed in this edition is strictly Public Domain, CC0, or HistoryStep-original cartography/diagrams. Zero ShareAlike (CC BY-SA), non-commercial, or AI-generated images appear inside this book. Full provenance register: page 78.</p>
        <p class="fm-copy-line">&copy; 2026 HistoryStep. All original text, editorial design, diagrams, exam models, and engraved maps reserved. Edition ID: HS-TB-EEE-COLOUR-80P.</p>
      </div>
    </div>
    ${c2.ftr}
  </section>`;

  // p.3 Contents & Edexcel 1HI0/B4 Specification Map (R)
  const c3 = runningChrome(3, 'Contents & Specification Map', 'Edexcel 1HI0/B4');
  const tocSectionHtml = (specData.sections || [])
    .map((sec, si) => {
      const ktNum = si + 1;
      const divPg = KT_START_PAGES[ktNum];
      const rows = (sec.topics || [])
        .map((tp) => {
          const chNum = si * 4 + tp.number;
          const pg = chapterStartPage(chNum);
          const l = unitData.lessons[chNum - 1];
          const wType = WORKSHOP_ROTATION[chNum] === 'q1' ? 'Q1 2+2m' : WORKSHOP_ROTATION[chNum] === 'q2' ? 'Q2 12m' : 'Q3/4 16m';
          return `
            <tr>
              <td class="toc-ch">Ch ${chNum}</td>
              <td class="toc-title">
                <strong>${esc(l.title.replace(/^KT\s+\d+\.\d+:\s*/, ''))}</strong>
                <div class="toc-spec-pts">${(tp.points || []).map((p) => esc(p)).join(' &bull; ')}</div>
              </td>
              <td class="toc-ws">${wType}</td>
              <td class="toc-pg">${pg}&ndash;${pg + 3}</td>
            </tr>`;
        })
        .join('');
      return `
        <div class="toc-kt-block">
          <div class="toc-kt-head">
            <span>${esc(sec.title)}</span>
            <span class="toc-kt-pg">Divider &amp; Atlas: pp. ${divPg}&ndash;${divPg + 1}</span>
          </div>
          <table class="toc-table"><tbody>${rows}</tbody></table>
        </div>`;
    })
    .join('');

  const p3 = `
  <section class="page ${c3.sideCls} interior-page" data-page="3" data-kind="contents">
    ${c3.hdr}
    <div class="toc-top">
      <div>
        <div class="fm-eyebrow">Contents &amp; Edexcel 1HI0/B4 Specification Map</div>
        <h2 class="fm-title">Inside This 80-Page Textbook</h2>
      </div>
      <div class="toc-meta-pill">Paper 2B &middot; 55 mins<br>32 marks &middot; 0 SPaG</div>
    </div>

    <div class="toc-front-bar">
      <div><strong>Front Matter:</strong></div>
      <div>Imprint &amp; Guide <span>p. 2</span></div>
      <div>Contents <span>p. 3</span></div>
      <div>Timeline Highway <span>pp. 4&ndash;5</span></div>
      <div>Exam Blueprint <span>pp. 6&ndash;7</span></div>
    </div>

    ${tocSectionHtml}

    <div class="toc-back-grid">
      <div class="toc-back-card"><span>pp. 62&ndash;65</span><strong>Who&rsquo;s Who Directory</strong><p>20 key Tudor, Spanish &amp; Indigenous figures with historical portraits.</p></div>
      <div class="toc-back-card"><span>pp. 66&ndash;69</span><strong>A&ndash;Z Historical Glossary</strong><p>All 70 essential Elizabethan terms with pronunciation guides.</p></div>
      <div class="toc-back-card"><span>pp. 70&ndash;71</span><strong>Synoptic Exam Bank</strong><p>3-KT matrix + 12 unseen practice questions &amp; revision tracker.</p></div>
      <div class="toc-back-card"><span>pp. 72&ndash;77</span><strong>Complete Answer Key</strong><p>All Stage Checks, Sources A&ndash;B &amp; Fast Recall Sprints (Ch 1&ndash;12).</p></div>
      <div class="toc-back-card"><span>p. 78</span><strong>Map Answers &amp; Provenance</strong><p>9 Atlas answers + complete archival &amp; cartographic rights register.</p></div>
      <div class="toc-back-card"><span>p. 79</span><strong>Digital Companion Hub</strong><p>Chapter audio QR, Sources C&ndash;E &amp; interactive recall tools.</p></div>
    </div>
    ${c3.ftr}
  </section>`;

  // pp.4–5 Double-Page Timeline Highway (1558–1588)
  const tlLeft = [
    ['Nov 1558', 'Elizabeth I Accedes', 'Inherits £300,000 debt, Calais loss & religious division aged 25.', 'KT 1.1'],
    ['Apr 1559', 'Treaty of Cateau-Cambrésis', 'Ends war with France; England confirms loss of Calais.', 'KT 1.1'],
    ['May 1559', 'Religious Settlement', 'Acts of Supremacy & Uniformity + 57 Royal Injunctions.', 'KT 1.2'],
    ['Jul 1560', 'Treaty of Edinburgh', 'English aid helps expel French troops from Scotland.', 'KT 1.1'],
    ['1562', 'Crucifix Controversy', 'Puritan bishops pressure Elizabeth over her chapel crucifix.', 'KT 1.3'],
    ['1566', 'Vestments Crisis', 'Parker’s Book of Advertisements; 37 London ministers suspended.', 'KT 1.3'],
    ['1567', 'Duke of Alba in Flanders', '10,000 Spanish troops reach the Netherlands across the Channel.', 'KT 1.3'],
    ['May 1568', 'Mary Flees to England', 'Defeated at Langside; Elizabeth opens the York inquiry.', 'KT 1.4'],
    ['Nov 1568', 'Genoese Loan Seized', 'Elizabeth impounds £85,000 of Spanish-bound bullion.', 'KT 1.3'],
  ];
  const tlRight = [
    ['Nov 1569', 'Revolt of Northern Earls', '4,600 rebels restore Mass in Durham; ~450 executed after failure.', 'KT 2.1'],
    ['Feb 1570', 'Papal Bull Issued', 'Pope Pius V excommunicates Elizabeth as a heretic and urges disobedience.', 'KT 2.1'],
    ['1571', 'Ridolfi Plot', 'Banker Ridolfi, Duke of Norfolk & Spain plot invasion.', 'KT 2.1'],
    ['1572', 'Vagabonds Act', 'Compulsory parish poor rate paired with harsh ear-boring law.', 'KT 3.2'],
    ['1576', 'Poor Relief Act & Theatre', 'Work materials for able poor; Burbage opens The Theatre.', 'KT 3.1/2'],
    ['1577–80', 'Drake’s Circumnavigation', 'First Englishman around globe; £400k Spanish silver taken.', 'KT 3.3'],
    ['1583', 'Throckmorton Plot', 'Walsingham foils French Guise & Spanish envoy plot.', 'KT 2.1'],
    ['Aug 1585', 'Nonsuch & Roanoke I', '7,400 troops sent to Flanders; Lane’s 108 men reach Roanoke.', 'KT 2.3/3.4'],
    ['1586–87', 'Babington & Mary Executed', 'Coded letters trap Mary; beheaded at Fotheringhay (Feb 1587).', 'KT 2.1'],
    ['Apr 1587', 'Drake Raids Cadiz', 'Destroys 30 ships — delays the Spanish Armada by one year.', 'KT 2.3'],
    ['Jul–Aug 1588', 'Spanish Armada Defeated', 'Fireships, Gravelines & Atlantic gales shatter 130 ships.', 'KT 2.4'],
  ];
  const renderTlItems = (items, cls) =>
    items
      .map(
        ([date, title, desc, kt], i) => `
      <div class="tl-row ${cls}">
        <div class="tl-date-pill">${esc(date)}</div>
        <div class="tl-node-dot"></div>
        <div class="tl-card">
          <div class="tl-card-top"><strong>${esc(title)}</strong><span class="tl-kt">${esc(kt)}</span></div>
          <p>${esc(desc)}</p>
        </div>
      </div>`
      )
      .join('');

  const c4 = runningChrome(4, 'Timeline Highway (1 of 2)', '1558–1569');
  const p4 = `
  <section class="page ${c4.sideCls} interior-page" data-page="4" data-kind="timeline-left">
    ${c4.hdr}
    <div class="tl-header">
      <div class="fm-eyebrow">Double-Page Chronology Spread &middot; Part I</div>
      <h2 class="fm-title">Timeline Highway: 1558&ndash;1569</h2>
      <p class="fm-lead">From a fragile accession and the 1559 Religious Settlement to Catholic rebellion and Mary Stuart&rsquo;s flight across the Solway Firth.</p>
    </div>
    <div class="tl-track">${renderTlItems(tlLeft, 'tl-kt1')}</div>
    <div class="tl-anchor-box">
      <div class="tl-ab-title">Core Anchor Dates (1558&ndash;1569)</div>
      <div class="tl-ab-chips">${EEE_ANCHOR_DATES.slice(0, 4).map(([d, l]) => `<span><b>${esc(d)}</b> ${esc(l)}</span>`).join('')}</div>
    </div>
    <div class="tl-bridge-note"><strong>Turning Point Watch (1568&ndash;69):</strong> Notice how four events collided within 18 months &mdash; Alba arriving in Flanders (1567), Mary fleeing into England (May 1568), Elizabeth seizing the Genoese loan (Nov 1568), and the Northern Earls rising (Nov 1569). Turn right to track 1569&ndash;1588 &rarr;</div>
    ${c4.ftr}
  </section>`;

  const c5 = runningChrome(5, 'Timeline Highway (2 of 2)', '1569–1588');
  const p5 = `
  <section class="page ${c5.sideCls} interior-page" data-page="5" data-kind="timeline-right">
    ${c5.hdr}
    <div class="tl-header">
      <div class="fm-eyebrow">Double-Page Chronology Spread &middot; Part II</div>
      <h2 class="fm-title">Timeline Highway: 1569&ndash;1588</h2>
      <p class="fm-lead">Escalating Catholic plots, Elizabethan social legislation, oceanic voyages, and open naval war against Philip II&rsquo;s Spain.</p>
    </div>
    <div class="tl-track tl-track-tight">${renderTlItems(tlRight, 'tl-kt23')}</div>
    <div class="tl-anchor-box">
      <div class="tl-ab-title">15-Date Exam Memory Strip (1569&ndash;1588)</div>
      <div class="tl-ab-chips">${EEE_ANCHOR_DATES.slice(4).map(([d, l]) => `<span><b>${esc(d)}</b> ${esc(l)}</span>`).join('')}</div>
    </div>
    <div class="tl-seq-check">
      <strong>Quick Sequence Check:</strong> Cover the cards above and put these in order &mdash; (a) <em>Ridolfi Plot</em> &bull; (b) <em>Treaty of Nonsuch</em> &bull; (c) <em>Papal Bull</em> &bull; (d) <em>Drake raids Cadiz</em> &bull; (e) <em>Vagabonds Act</em>. <span class="tl-seq-ans">Answer: c (1570) &rarr; a (1571) &rarr; e (1572) &rarr; b (1585) &rarr; d (1587).</span>
    </div>
    ${c5.ftr}
  </section>`;

  // pp.6–7 Paper 2B Exam Blueprint & Mark-Scheme Mastery
  const c6 = runningChrome(6, 'Exam Blueprint (1 of 2)', 'Paper 2B Structure');
  const p6 = `
  <section class="page ${c6.sideCls} interior-page" data-page="6" data-kind="exam-blueprint-1">
    ${c6.hdr}
    <div class="fm-banner">
      <div class="fm-eyebrow">Edexcel GCSE (9&ndash;1) &middot; Paper 2: British Depth Study (Option B4)</div>
      <h2 class="fm-title">How Paper 2B Works (2025/2026+ Format)</h2>
      <p class="fm-lead">You sit <strong>Early Elizabethan England, 1558&ndash;88</strong> as Booklet B inside the 1h 50m Paper 2 exam. Give it <strong>55 minutes</strong> for <strong>32 marks</strong> (20% of your GCSE). There are <strong>NO SPaG marks</strong> on Paper 2B.</p>
    </div>

    <div class="eb-cards">
      <div class="eb-card eb-q1">
        <div class="eb-top"><span>Q1(a) &amp; Q1(b)</span><span class="eb-marks">2 + 2 = 4 marks &middot; 6 mins</span></div>
        <h3>Describe One Feature (Split Format)</h3>
        <p><strong>2025+ Update:</strong> Edexcel split the old 4-mark question into two separate 2-mark questions (Q1a and Q1b) testing different topics. Do <em>not</em> write an essay.</p>
        <div class="eb-formula"><strong>Formula per 2-mark part:</strong> 1 valid feature [1m] + 1 exact supporting detail, date, or name [1m]. Aim for 2 crisp sentences each.</div>
      </div>

      <div class="eb-card eb-q2">
        <div class="eb-top"><span>Q2</span><span class="eb-marks">12 marks &middot; 18 mins</span></div>
        <h3>Explain Why (Causation Analysis)</h3>
        <p>Tests why an event, policy, or outcome happened. Two stimulus bullet points are provided &mdash; you may use them, but you <strong>must</strong> bring in your own knowledge across <strong>3 distinct aspects</strong> to reach top marks.</p>
        <div class="eb-formula"><strong>Formula:</strong> 3 developed PEEL paragraphs (Factor &rarr; Exact Evidence &rarr; Explain HOW it caused the outcome &rarr; Link back to question).</div>
      </div>

      <div class="eb-card eb-q3">
        <div class="eb-top"><span>Q3 OR Q4 (Choice)</span><span class="eb-marks">16 marks &middot; 26 mins &middot; 0 SPaG</span></div>
        <h3>&ldquo;How Far Do You Agree?&rdquo; (Judgement Essay)</h3>
        <p>Read <strong>both</strong> Q3 and Q4 carefully before picking ONE. Two stimulus bullet points guide you, but reaching Level 3&ndash;4 requires evaluating at least <strong>3 distinct aspects</strong> and sustaining a clear judgement from start to finish.</p>
        <div class="eb-formula"><strong>Formula:</strong> 2-line opening verdict (set criteria) &rarr; Agree paragraph &rarr; 2 Counter-factor paragraphs &rarr; Sustained weighing conclusion.</div>
      </div>
    </div>

    <div class="eb-decoder">
      <h4>Command-Word &amp; Pacing Decoder</h4>
      <table class="cw-table eb-tbl">
        <thead><tr><th style="width:24%;">Command Phrase</th><th style="width:14%;">AO Tested</th><th style="width:48%;">What Examiners Actually Reward</th><th style="width:14%;">Target Pace</th></tr></thead>
        <tbody>
          <tr><td class="cw-crit">Describe one feature</td><td>AO1 (2m &times; 2)</td><td>One accurate feature clearly linked to one specific fact, date, or term.</td><td>3 mins each</td></tr>
          <tr><td class="cw-crit">Explain why</td><td>AO1 + AO2</td><td>Analytical causation chain across 3 aspects &mdash; never just a story retelling!</td><td>~18 mins</td></tr>
          <tr><td class="cw-crit">How far do you agree?</td><td>AO1 + AO2</td><td>Criteria-driven argument weighing the named statement against rival factors.</td><td>~26 mins</td></tr>
          <tr><td class="cw-crit">Final Proofread</td><td>Check Window</td><td>Verify 1558&ndash;1588 dates, check you answered Q1a+Q1b, Q2 &amp; 1 of Q3/Q4.</td><td>5 mins</td></tr>
        </tbody>
      </table>
    </div>

    <div class="eb-clock-wrap">
      <div class="eb-clock-title">55-Minute Paper 2B Pacing Bar (Booklet B &middot; 32 Marks Total)</div>
      <div class="eb-clock-bar">
        <div class="ebc ebc-1" style="flex:6;"><strong>0&ndash;6m</strong><span>Q1(a)/(b)</span></div>
        <div class="ebc ebc-2" style="flex:18;"><strong>6&ndash;24m</strong><span>Q2 Explain Why (12m)</span></div>
        <div class="ebc ebc-3" style="flex:26;"><strong>24&ndash;50m</strong><span>Q3 OR Q4 Essay (16m)</span></div>
        <div class="ebc ebc-4" style="flex:5;"><strong>50&ndash;55m</strong><span>Check</span></div>
      </div>
      <div class="eb-clock-note"><strong>Exam-Room Rule:</strong> Write the time you will stop beside each question. If a paragraph stalls past your mark, leave 4 spare lines and move straight to your 3rd aspect or conclusion so you never forfeit easy conclusion marks.</div>
    </div>
    ${c6.ftr}
  </section>`;

  const c7 = runningChrome(7, 'Exam Blueprint (2 of 2)', 'Mark Scheme & Traps');
  const p7 = `
  <section class="page ${c7.sideCls} interior-page" data-page="7" data-kind="exam-blueprint-2">
    ${c7.hdr}
    <div class="fm-eyebrow">June 2024+ Mark Scheme Rules &middot; Source Literacy</div>
    <h2 class="fm-title" style="margin-bottom:10px;">Mark-Scheme Ladder &amp; Traps to Avoid</h2>

    <div class="ms-ladder">
      <div class="ms-band ms-l4">
        <div class="ms-tag">Level 4<br><span>10&ndash;12 / 13&ndash;16</span></div>
        <div class="ms-body"><strong>Sustained Analytical Judgement (Grade 8&ndash;9):</strong> Covers <strong>3+ distinct aspects</strong> with rich, accurate 1558&ndash;88 facts. Links causes together (e.g. Cadiz delaying the Armada while Mary&rsquo;s execution triggered Philip&rsquo;s sail order) and defends a consistent criterion throughout.</div>
      </div>
      <div class="ms-band ms-l3">
        <div class="ms-tag">Level 3<br><span>7&ndash;9 / 9&ndash;12</span></div>
        <div class="ms-body"><strong>Developed Explanation (Grade 6&ndash;7):</strong> Analyses 3 aspects using clear PEEL paragraphs and accurate facts, though conclusions or links between factors may feel brief or repetitive.</div>
      </div>
      <div class="ms-band ms-l2">
        <div class="ms-tag">Level 2<br><span>4&ndash;6 / 5&ndash;8</span></div>
        <div class="ms-body"><strong>Simple or Descriptive (Grade 4&ndash;5):</strong> Tells the story accurately or gives general explanations with thin dates. Note: since June 2024, there is <em>no automatic stimulus cap</em>, yet missing a 3rd aspect still locks answers below the top marks!</div>
      </div>
      <div class="ms-band ms-l1">
        <div class="ms-tag">Level 1<br><span>1&ndash;3 / 1&ndash;4</span></div>
        <div class="ms-body"><strong>Generalised Comments (Grade 1&ndash;3):</strong> Brief, undeveloped statements lacking specific Elizabethan names, laws, or dates.</div>
      </div>
    </div>

    <div class="traps-box">
      <h4>Top 6 Edexcel Early Elizabethan Exam Traps (Zero Marks Lost!)</h4>
      <div class="trap-grid">
        <div class="trap-item"><strong>1. The 1588 Window Trap</strong><p>Never write about the <em>1601 Poor Law</em>, <em>1599 Globe Theatre</em>, or <em>1601 Essex Rebellion</em>. Use the <strong>1572 &amp; 1576 Poor Acts</strong> and <strong>1576 The Theatre</strong>.</p></div>
        <div class="trap-item"><strong>2. The Raleigh Myth</strong><p>Sir Walter Raleigh <strong>never sailed to Virginia</strong>. He won the 1584 patent and financed the voyages; Ralph Lane (1585) and John White (1587) led on the ground.</p></div>
        <div class="trap-item"><strong>3. Drake vs Magellan</strong><p>Magellan&rsquo;s expedition (1519&ndash;22) was first globally. Call Drake (1577&ndash;80) the <strong>first Englishman</strong> to lead a complete circumnavigation.</p></div>
        <div class="trap-item"><strong>4. Only 2 Aspects Written</strong><p>On 12m and 16m questions, writing only about the two stimulus bullets caps your analysis. Always plan a <strong>strong 3rd aspect</strong> from memory!</p></div>
        <div class="trap-item"><strong>5. Supreme &ldquo;Head&rdquo; Error</strong><p>In 1559 Elizabeth became Supreme <strong>Governor</strong> (not Head) of the Church of England &mdash; a deliberate compromise to ease Catholic and Puritan doubts.</p></div>
        <div class="trap-item"><strong>6. SPaG Time-Panic</strong><p>Paper 2B carries <strong>0 SPaG marks</strong> (unlike Paper 1 &amp; Paper 3). Focus your minutes on historical accuracy, causal links, and weighing judgements.</p></div>
      </div>
    </div>

    <div class="src-guide-box">
      <h4>Reading Primary Sources Honestly Inside This Book</h4>
      <div class="sg-cols">
        <div class="sg-card sg-v">
          <div class="sg-pill">Verbatim Extract</div>
          <p>Authentic 16th-century words printed in <em>italic serif inside quotation marks</em> on warm parchment (light spelling modernisation only where flagged).</p>
        </div>
        <div class="sg-card sg-s">
          <div class="sg-pill sg-pill-s">Summary of Primary Record</div>
          <p>A faithful plain-English summary of an authentic Tudor record, printed in upright sans-serif with <strong>zero quotation marks</strong> so you never confuse summary with verbatim speech.</p>
        </div>
      </div>
    </div>
    ${c7.ftr}
  </section>`;

  return [p1, p2, p3, p4, p5, p6, p7];
}

// =========================================================================
// KEY TOPIC DIVIDER & ENGRAVED ATLAS SPREADS (pp. 8–9, 26–27, 44–45)
// =========================================================================
function renderKtSpread(ktNum) {
  const ktIdx = ktNum - 1;
  const specSec = specData.sections[ktIdx];
  const ktSum = EEE_META.ktSummaries[ktIdx];
  const pLeft = KT_START_PAGES[ktNum];
  const pRight = pLeft + 1;
  const firstCh = ktIdx * 4 + 1;
  const chList = [firstCh, firstCh + 1, firstCh + 2, firstCh + 3]
    .map((cn) => {
      const l = unitData.lessons[cn - 1];
      const pg = chapterStartPage(cn);
      return `<div class="kt-ch-row"><span class="kt-ch-num">Ch ${cn}</span><div><strong>${esc(l.title.replace(/^KT\s+\d+\.\d+:\s*/, ''))}</strong><div class="kt-ch-eq">${esc(l.enquiry || '')}</div></div><span class="kt-ch-pg">pp. ${pg}&ndash;${pg + 3}</span></div>`;
    })
    .join('');

  const cL = runningChrome(pLeft, `Key Topic ${ktNum}`, 'Overview & Chapters');
  const cR = runningChrome(pRight, `Key Topic ${ktNum} Atlas`, 'Cartographic Plate');

  let extraLeftMap = '';
  if (ktNum === 1) {
    const pImg = '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg';
    registerUsedAsset(pImg, { title: 'Queen Elizabeth I’s Coronation Procession (Jan 1559)', where: 'KT 1 p.8' });
    extraLeftMap = `
      <div class="kt-inline-map kt-inline-pano">
        <div class="kt-im-cap"><strong>Historical Panorama &middot; Elizabeth I&rsquo;s Coronation Procession (January 1559)</strong> &mdash; Projecting unity across London before Parliament debated the Religious Settlement</div>
        <img src="${toDataUri(pImg)}" alt="Queen Elizabeth I’s Coronation Procession, January 1559" />
        <div class="kt-im-credit">16th-century manuscript drawing (British Library)</div>
      </div>
      <div class="kt-big-q"><span>Key Topic 1 Overarching Question</span><strong>How did Elizabeth survive her fragile 1558 accession and build a workable Religious Settlement by 1569?</strong></div>`;
  } else if (ktNum === 2) {
    extraLeftMap = `
      <div class="kt-inline-map">
        <div class="kt-im-cap"><strong>Atlas Plate 2a &middot; Revolt of the Northern Earls (Nov&ndash;Dec 1569)</strong> &mdash; Durham Cathedral, Hartlepool &amp; Mary&rsquo;s transfer south</div>
        <img src="${ATLAS_URIS.p1569}" alt="Engraved map of the Revolt of the Northern Earls, 1569" />
        <div class="kt-im-credit">HistoryStep Original Engraved Cartography</div>
      </div>
      <div class="kt-big-q"><span>Key Topic 2 Overarching Question</span><strong>How did Catholic plots at home and Spanish power abroad turn rivalry into open war and the 1588 Armada?</strong></div>`;
  } else {
    const pImg = '/images/eee/kt3/l11_banner_ortelius_world_map_1570.jpg';
    registerUsedAsset(pImg, { title: 'Abraham Ortelius, Theatrum Orbis Terrarum World Map (1570)', where: 'KT 3 p.44' });
    extraLeftMap = `
      <div class="kt-inline-map kt-inline-pano">
        <div class="kt-im-cap"><strong>Historical Panorama &middot; Ortelius&rsquo;s World Atlas (1570)</strong> &mdash; The global horizon opening to English navigators, traders, and colonists across 1558&ndash;1588</div>
        <img src="${toDataUri(pImg)}" alt="Abraham Ortelius, Theatrum Orbis Terrarum World Map, 1570" />
        <div class="kt-im-credit">Abraham Ortelius, Theatrum Orbis Terrarum, Antwerp (1570)</div>
      </div>
      <div class="kt-big-q"><span>Key Topic 3 Overarching Question</span><strong>How far did education, leisure, poor relief, and overseas exploration transform Elizabethan society between 1558 and 1588?</strong></div>`;
  }

  const pL = `
  <section class="page ${cL.sideCls} interior-page kt-divider-page" data-page="${pLeft}" data-kind="kt-divider-${ktNum}">
    ${cL.hdr}
    <div class="kt-hero-band kt-band-${ktNum}">
      <div class="kt-hero-kicker">Key Topic ${ktNum} of 3 &middot; Edexcel Paper 2B (1HI0/B4)</div>
      <h2 class="kt-hero-title">${esc(specSec.title.replace(/^Key topic \d+:\s*/i, ''))}</h2>
    </div>

    <div class="kt-tp-grid">
      <div class="kt-tp-card kt-tp-change">
        <div class="kt-tp-label">Key Turning Points &amp; Change</div>
        <p>${esc(ktSum.turningPoint)}</p>
      </div>
      <div class="kt-tp-card kt-tp-cont">
        <div class="kt-tp-label">Key Continuities &amp; Limits</div>
        <p>${esc(ktSum.continuity)}</p>
      </div>
    </div>

    <div class="kt-roadmap">
      <div class="kt-rm-title">Chapters in Key Topic ${ktNum}</div>
      ${chList}
    </div>

    ${extraLeftMap}
    ${cL.ftr}
  </section>`;

  const atlasConfig = {
    1: {
      plate: 'Atlas Plate 1',
      title: 'Foreign Threats on Elizabeth’s Accession (1558–1560)',
      uri: ATLAS_URIS.p1558,
      sub: 'How the Franco-Scottish Auld Alliance encircled England after the loss of Calais (Jan 1558), alongside vital Antwerp wool and loan links.',
      qs: [
        'Using pins 1 and 2, explain why Mary of Guise’s French garrisons in Scotland posed a sharper threat than Spain in 1558.',
        'Trace the dashed sea link between London and Antwerp (pin 4). Why did Elizabeth hesitate to anger Philip II in the late 1550s?',
        'How did the loss of Calais (pin 3) shape both English national pride and southern coastal defence in 1558–59?',
      ],
    },
    2: {
      plate: 'Atlas Plate 2b',
      title: 'The Spanish Armada Campaign (May–October 1588)',
      uri: ATLAS_URIS.p1588,
      sub: 'From Corunna through the English Channel, Calais fireships, and Gravelines broadsides to Atlantic shipwrecks around Scotland and Ireland.',
      qs: [
        'Explain why the Duke of Parma’s 27,000 Flanders troops could not board Medina Sidonia’s fleet off Calais and Dunkirk (pin 4).',
        'Why did cutting anchor cables after the Calais fireships prove disastrous once the fleet fought at Gravelines (pin 5)?',
        'Compare losses in the Channel with the 25+ wrecks along Scotland and Ireland (pins 6–7). Which mattered most to England’s survival?',
      ],
    },
    3: {
      plate: 'Atlas Plate 3',
      title: 'Raleigh & the Colonisation of Virginia (1584–1590)',
      uri: ATLAS_URIS.pVirginia,
      sub: 'Roanoke Island, Secotan Algonquian lands, the shallow Outer Banks shoals where The Tiger grounded, and the 1587–90 trade-wind supply gap.',
      qs: [
        'Locate Wokokon / Ocracoke Inlet (pin 4). How did running The Tiger aground in 1585 ruin the colony before winter began?',
        'Why did John White’s 1587 expedition intend to sail to Chesapeake Bay (pin 1) instead of returning to Roanoke (pin 2)?',
        'Use the North Atlantic inset to explain why the 1588 Spanish Armada prevented White from relieving the colony until 1590.',
      ],
    },
  }[ktNum];

  const pR = `
  <section class="page ${cR.sideCls} interior-page atlas-page" data-page="${pRight}" data-kind="kt-atlas-${ktNum}">
    ${cR.hdr}
    <div class="atlas-header">
      <div class="fm-eyebrow">${esc(atlasConfig.plate)} &middot; Engraved Real-DEM Cartography</div>
      <h2 class="atlas-title">${esc(atlasConfig.title)}</h2>
      <p class="atlas-sub">${esc(atlasConfig.sub)}</p>
    </div>

    <div class="atlas-frame">
      <img src="${atlasConfig.uri}" alt="${esc(atlasConfig.title)}" />
      <div class="atlas-credit">HistoryStep Original Engraved Cartography &middot; Relief from Natural Earth 1:50m elevation data</div>
    </div>

    <div class="atlas-qs-box">
      <div class="atlas-qs-head"><span>Map Focus Questions</span><span class="atlas-ans-ref">Answers on page 78</span></div>
      <ol>
        ${atlasConfig.qs.map((q) => `<li>${esc(q)}</li>`).join('')}
      </ol>
    </div>

    <div class="atlas-skill-strip">
      <strong>Geographic Thinking Tip:</strong> Historians pair maps with chronology &mdash; notice how <em>distance, sea winds, harbours, and borders</em> directly shaped every Elizabethan decision in Key Topic ${ktNum}.
    </div>

    <div class="atlas-exam-box">
      <div class="aeb-head">Paper 2B Exam Application &middot; How to Deploy This Map</div>
      <div class="aeb-grid">
        ${ktNum === 1
          ? `<div><strong>Q2 (12m) Accession Threats:</strong> Pair pins 1&ndash;2 (Auld Alliance French troops in Scotland) with pin 3 (loss of Calais) to prove foreign pressure matched £300,000 debt.</div><div><strong>Q2 (12m) 1559 Settlement:</strong> Cite pin 4 (Antwerp trade &amp; Philip II) to explain why Elizabeth avoided extreme Protestant reform in 1559.</div>`
          : ktNum === 2
            ? `<div><strong>Q2 (12m) Armada Victory:</strong> Connect pin 4 (Parma trapped with no deep-water port) directly to pin 5 (Gravelines broadsides) to link planning flaws with English tactics.</div><div><strong>Q3/Q4 (16m) Weather Verdict:</strong> Contrast pins 6&ndash;7 (25+ Atlantic wrecks) against pin 5 (5 ships sunk in combat) to build a sharp weighing conclusion.</div>`
            : `<div><strong>Q2 (12m) Roanoke 1585 Failure:</strong> Anchor your opening aspect at pin 4 (<em>The Tiger</em> grounding at Wokokon) before linking to winter maize shortages.</div><div><strong>Q3/Q4 (16m) Lost Colony 1587:</strong> Pair pin 1 (missed Chesapeake harbour) with the Atlantic inset (1588 Armada delaying White until 1590).</div>`}
      </div>
    </div>
    ${cR.ftr}
  </section>`;

  return [pL, pR];
}

// =========================================================================
// CHAPTER BUILDER (4 PAGES: p1–p3 DYNAMIC BALANCED + p4 WORKSHOP)
// =========================================================================
function buildStageHtml(lesson, sIdx, extra = {}) {
  const b = lesson.narrative_blocks[sIdx];
  const st = lesson.workbook_stages[sIdx];
  const sNum = sIdx + 1;
  const heading = esc(b.title || `Stage ${sNum}`);
  const prose = formatProseHtml(b.text);
  const checkQ = esc(st?.question || `What were the key developments in Stage ${sNum}?`);

  const stageBlock = `
    <div class="stage-prose-col">
      <div class="stage-head">
        <span class="stage-pill">Stage ${sNum}</span>
        <h3 class="stage-title">${heading}</h3>
      </div>
      <div class="stage-prose">${prose}</div>
      <div class="stage-check"><strong>Stage ${sNum} Check:</strong> ${checkQ}</div>
    </div>`;

  if (extra.vocabTerms && extra.vocabTerms.length) {
    const termsHtml = extra.vocabTerms
      .map(
        (v) => `
      <div class="kt-item">
        <div class="kt-term">${esc(v.term)}</div>
        <div class="kt-def">${esc(stripTags(v.definition))}</div>
      </div>`
      )
      .join('');
    return `
    <div class="stage-band stage-with-vocab-band">
      ${stageBlock}
      <aside class="vocab-band">
        <div class="vb-head"><span>Key Terms &middot; Chapter ${extra.chNum}</span><span class="vb-sub">Essential vocabulary for this enquiry</span></div>
        <div class="vb-grid">${termsHtml}</div>
      </aside>
    </div>`;
  }

  if (extra.figHtml) {
    const figLeft = extra.figLeft === true;
    return `
    <div class="stage-band stage-with-fig ${figLeft ? 'fig-left' : 'fig-right'}">
      ${figLeft ? `${extra.figHtml}${stageBlock}` : `${stageBlock}${extra.figHtml}`}
    </div>`;
  }

  return `<div class="stage-band">${stageBlock}</div>`;
}

async function renderPlateBand(fig, chNum, maxH = 165) {
  registerUsedAsset(fig.image, {
    title: `Figure ${fig.figNum}: ${fig.caption}`,
    where: `Ch ${chNum}`,
  });
  const uri = toDataUri(fig.image);
  const meta = await getImageMeta(fig.image);
  const fit = meta.ratio < 1.15 ? 'contain' : 'cover';
  const { title, body } = extractFigureTitleAndBody(fig.caption, fig.stageTitle);
  if (TRACK_ASSETS) {
    PRINTED_FIG_TITLES.push({ chNum, figNum: fig.figNum, title, bodyPreview: body.slice(0, 72) });
  }
  return `
  <figure class="plate-band">
    <div class="pb-img-wrap" style="height:${maxH}px;">
      <img src="${uri}" alt="${esc(title)}" style="object-fit:${fit};${fit === 'cover' ? ' object-position: center 22%;' : ''}" />
    </div>
    <figcaption class="pb-cap">
      <div class="pb-kicker">Figure ${fig.figNum} &middot; ${esc(title)}</div>
      <div class="pb-text">${esc(body)}</div>
    </figcaption>
  </figure>`;
}

function renderChronoStrip(lesson) {
  const stages = (lesson.causal_domino_spine?.stages || []).slice(0, 5);
  if (!stages.length) return '';
  return `
  <div class="chrono-strip">
    <div class="cs-head"><span>Chapter Chronology &amp; Turning Points</span><span class="cs-sub">Stages 1&ndash;5 at a glance</span></div>
    <div class="cs-grid" style="grid-template-columns: repeat(${stages.length}, 1fr);">
      ${stages
        .map(
          (st) => {
            const trig = stripTags(st.trigger || st.actor || '').replace(/,\s*leading to\s+/gi, ' → ');
            return `
        <div class="cs-cell">
          <div class="cs-step-row"><span class="cs-num">${esc(st.step || '')}</span><span class="cs-date">${esc(cleanTrim(st.date || '', 22))}</span></div>
          <div class="cs-title">${esc(stripTags(st.title || ''))}</div>
          <div class="cs-trig">${esc(trig)}</div>
        </div>`;
          }
        )
        .join('')}
    </div>
  </div>`;
}

async function renderChapterSinglePage(lesson, chNum, pIdx, pageStages, srcByStage, widget, widgetMode, qrSvg, opt, vocabTerms) {
  const startPg = chapterStartPage(chNum);
  const pgNo = startPg + pIdx;
  const ktNum = Math.ceil(chNum / 4);
  const cleanTitle = lesson.title.replace(/^KT\s+\d+\.\d+:\s*/, '');
  const chPart = `Chapter ${chNum} · Page ${pIdx + 1} of 4`;
  const c = runningChrome(pgNo, `Key Topic ${ktNum} · ${cleanTitle}`, chPart);
  const densityCls = opt.density === 'airy' ? 'ch-airy' : (opt.density === 'plush' ? 'ch-plush' : (opt.density === 'comfy' ? 'ch-comfy' : (opt.density === 'compact' ? 'ch-compact' : '')));
  const items = [];

  if (pIdx === 0) {
    items.push(`
    <div class="chapter-hero">
      <div>
        <div class="ch-eyebrow">Key Topic ${ktNum} &middot; Chapter ${chNum} &middot; ${esc(lesson.title.match(/^KT\s+\d+\.\d+/)?.[0] || '')}</div>
        <h2 class="ch-title">${esc(cleanTitle)}</h2>
        <div class="ch-eq-box"><span>Key Enquiry Question</span>${esc(lesson.enquiry || '')}</div>
      </div>
      <div class="qr-card">
        <div class="qr-svg-wrap">${qrSvg}</div>
        <div class="qr-lbl">Free Chapter Audio<br>&amp; Sources ${chNum === 2 ? 'B&ndash;E' : 'C&ndash;E'}</div>
      </div>
    </div>`);
    if (opt.showPrologue && lesson.prologue) {
      items.push(`
      <div class="ch-prologue">
        <span class="cp-tag">Historical Scene</span>
        <p>${esc(stripTags(lesson.prologue))}</p>
      </div>`);
    }
  }

  if (widget && widgetMode === 'top') {
    items.push(renderConceptWidget(widget));
  }

  const figMap = opt.figMap || new Map();
  for (const sIdx of pageStages[pIdx]) {
    const sNum = sIdx + 1;
    const stageExtra = { chNum };
    if (sNum === 1) {
      stageExtra.vocabTerms = vocabTerms;
    } else if (figMap.has(sNum) && !figMap.get(sNum).asBand) {
      const f = figMap.get(sNum);
      stageExtra.figHtml = await renderFigureBox(f.fig, chNum, opt.figMaxH);
      stageExtra.figLeft = f.fig.figNum % 2 === 0;
    }
    items.push(buildStageHtml(lesson, sIdx, stageExtra));

    // Attached primary sources strictly in ascending alphabetical order!
    const attached = srcByStage.get(sNum) || [];
    if (attached.length === 1) {
      items.push(await renderSourceCard(attached[0], chNum, false, opt.srcMaxH));
    } else if (attached.length >= 2) {
      const pairCards = [];
      for (const s of attached) {
        pairCards.push(await renderSourceCard(s, chNum, true, Math.max(94, opt.srcMaxH - 16)));
      }
      items.push(`<div class="source-pair">${pairCards.join('')}</div>`);
    }

    if (figMap.has(sNum) && figMap.get(sNum).asBand) {
      items.push(await renderPlateBand(figMap.get(sNum).fig, chNum, opt.bandH || 175));
    }

    if (widget && widget.stage === sNum && widgetMode === 'anchor') {
      items.push(renderConceptWidget(widget));
    }
  }

  // Optional bottom Museum Plate Band on any page that still has open room
  if (opt.extraBandFig) {
    items.push(await renderPlateBand(opt.extraBandFig, chNum, opt.bandH || 175));
  }

  if (pIdx === 2) {
    items.push(`
    <div class="digital-bridge">
      <span class="db-pill">+ Digital Archive</span>
      <span>${esc(getDigitalBridgeText(chNum))}</span>
    </div>`);
  }

  return `
  <section class="page ${c.sideCls} interior-page chapter-page ${densityCls}" data-page="${pgNo}" data-kind="chapter-${chNum}-p${pIdx + 1}" data-chapter="${chNum}">
    ${c.hdr}
    <div class="ch-flow">${items.join('')}</div>
    ${c.ftr}
  </section>`;
}

function getTrimmedModelParas(html, count = 2, keepLast = false) {
  const matches = [...String(html || '').matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => m[1].trim()).filter(Boolean);
  if (!matches.length) return `<p>${esc(stripTags(html))}</p>`;
  if (keepLast && matches.length >= 3) {
    return `<p>${matches[0]}</p><p>${matches[matches.length - 1]}</p>`;
  }
  return matches.slice(0, count).map((p) => `<p>${p}</p>`).join('');
}

function renderChapterPage4(lesson, chNum, fastRecall, wsMode = {}) {
  const pgNo = chapterStartPage(chNum) + 3;
  const ktNum = Math.ceil(chNum / 4);
  const cleanTitle = lesson.title.replace(/^KT\s+\d+\.\d+:\s*/, '');
  const mode = WORKSHOP_ROTATION[chNum];
  const qs = lesson.exam_practice?.questions || [];
  const q1a = qs[0];
  const q1b = qs[1];
  const qEssay = qs[2];
  const wsDensity = wsMode.plush ? 'ws-plush' : (wsMode.compact ? 'ws-compact' : '');
  const essayParas = wsMode.essayParas || 2;

  const c = runningChrome(pgNo, `Chapter ${chNum} · ${cleanTitle}`, 'Fast Recall & Exam Workshop');

  const recallHtml = `
    <div class="fr-box">
      <div class="fr-head">
        <span>Fast Recall Sprint &middot; 4 Quick Facts</span>
        <span class="fr-ans-ref">Answers on page ${72 + Math.floor((chNum - 1) / 2)}</span>
      </div>
      <div class="fr-grid">
        ${fastRecall
          .map(
            (q, i) => `
          <div class="fr-item">
            <span class="fr-num">Q${i + 1}</span>
            <span>${esc(stripTags(q.question || q.q))}</span>
          </div>`
          )
          .join('')}
      </div>
    </div>`;

  let workshopHtml = '';

  if (mode === 'q1') {
    const devA = stripTags(q1a?.model_tiers?.tier_1m?.text || '');
    const fullA = stripTags(q1a?.model_tiers?.tier_2m?.text || q1a?.model || '');
    const devB = stripTags(q1b?.model_tiers?.tier_1m?.text || '');
    const fullB = stripTags(q1b?.model_tiers?.tier_2m?.text || q1b?.model || '');
    const v1 = stripTags(q1a?.model_tiers?.tier_1m?.verdict || 'Names a valid feature, but lacks a specific supporting date, name, or statute.');
    const v2 = stripTags(q1a?.model_tiers?.tier_2m?.verdict || 'Pairs one clear feature directly with exact Elizabethan supporting detail.');
    const stim = (qEssay?.stimulus || qEssay?.bullet_points || []).map((x) => `<li>${esc(x)}</li>`).join('');
    workshopHtml = `
      <div class="ew-head">
        <span class="ew-pill">Paper 2B Exam Workshop &middot; Q1(a) &amp; Q1(b) Split Features</span>
        <span class="ew-meta">2 + 2 = 4 marks &middot; 6 mins</span>
      </div>
      <div class="ew-stem-pair">
        <div class="ew-stem"><strong>${esc(q1a.question)}</strong></div>
        <div class="ew-stem"><strong>${esc(q1b.question)}</strong></div>
      </div>

      <div class="ew-stack">
        <div class="ew-model ew-dev">
          <div class="ew-mlbl">Developing Answers &middot; 1 / 2 Marks Each (Feature Only, Missing Specific Support)</div>
          <p><strong>1(a):</strong> ${esc(devA)}</p>
          <p><strong>1(b):</strong> ${esc(devB)}</p>
        </div>
        <div class="ew-model ew-grade9">
          <div class="ew-mlbl">Full-Mark Answers &middot; 2 / 2 Marks Each (Feature + Exact Supporting Detail)</div>
          <p><strong>1(a):</strong> ${esc(fullA)}</p>
          <p><strong>1(b):</strong> ${esc(fullB)}</p>
        </div>
      </div>

      <div class="ew-verdict-row">
        <div class="ew-v-bad"><strong>Why 1/2 caps:</strong> ${esc(cleanTrim(v1, 130))}</div>
        <div class="ew-v-good"><strong>Why 2/2 wins:</strong> ${esc(cleanTrim(v2, 130))}</div>
      </div>
      <div class="ew-tip"><strong>Examiner Tip:</strong> ${esc(stripTags(q1a.examiner_tip || 'Pair one clear feature with one exact date, name, or law — no long introduction needed.'))}</div>

      <div class="ew-your-turn">
        <div class="ew-yt-head">Your Turn &middot; Exercise Book Extension (${qEssay.marks} marks)</div>
        <div class="ew-yt-stem">${esc(qEssay.question)}</div>
        ${stim ? `<div class="ew-stim-wrap"><span>You may use in your answer:</span><ul>${stim}</ul></div>` : ''}
        <div class="ew-yt-checklist">
          <div>&#9744; <strong>Aspect 1</strong> (first stimulus or factor + exact date)</div>
          <div>&#9744; <strong>Aspect 2</strong> (second stimulus or factor + exact evidence)</div>
          <div>&#9744; <strong>Aspect 3</strong> (your own knowledge &mdash; mandatory for top marks!)</div>
        </div>
        <div class="ew-plan-lines">
          <div><span>Aspect 1 Plan:</span><i class="ew-line"></i></div>
          <div><span>Aspect 2 Plan:</span><i class="ew-line"></i></div>
          <div><span>Aspect 3 Plan:</span><i class="ew-line"></i></div>
          <div><span>Dates / Terms:</span><i class="ew-line"></i></div>
          <div><span>Opening Verdict:</span><i class="ew-line"></i></div>
        </div>
      </div>`;
  } else if (mode === 'q2') {
    const devText = formatProseHtml(qEssay?.model_tiers?.tier_4m?.text || '');
    const g9Html = getTrimmedModelParas(qEssay?.model_tiers?.tier_12m?.text || qEssay?.model || '', essayParas, false);
    const stim = (qEssay?.stimulus || qEssay?.bullet_points || []).map((x) => `<li>${esc(x)}</li>`).join('');
    workshopHtml = `
      <div class="ew-head">
        <span class="ew-pill">Paper 2B Exam Workshop &middot; Q2 Explain Why</span>
        <span class="ew-meta">12 marks &middot; 18 mins &middot; 3 Aspects</span>
      </div>
      <div class="ew-stem"><strong>${esc(qEssay.question)}</strong>${stim ? `<ul class="ew-inline-stim">${stim}</ul>` : ''}</div>

      <div class="ew-stack">
        <div class="ew-model ew-dev">
          <div class="ew-mlbl">Developing Answer &middot; Level 2 (4 / 12 Marks &mdash; Descriptive, Thin Causal Links)</div>
          ${devText}
        </div>
        <div class="ew-model ew-grade9">
          <div class="ew-mlbl">Grade 8&ndash;9 Model Extract &middot; ${essayParas >= 3 ? 'All 3 PEEL Aspects (Full Model)' : 'First 2 of 3 PEEL Aspects (Full Essay via Chapter QR)'}</div>
          ${g9Html}
        </div>
      </div>
      <div class="ew-tip"><strong>Examiner Tip:</strong> ${esc(stripTags(qEssay.examiner_tip || 'Always link each factor explicitly back to why the outcome happened — and add a 3rd aspect from own knowledge.'))}</div>

      <div class="ew-your-turn">
        <div class="ew-yt-head">Your Turn &middot; Exercise Book Practice</div>
        <ol class="ew-yt-list">
          <li><strong>${esc(q1a.question)}</strong></li>
          <li><strong>${esc(q1b.question)}</strong></li>
          <li>Plan a <strong>3rd PEEL aspect</strong> for Q2 above that is NOT listed in the two stimulus bullets. Write one topic sentence + two exact 1558&ndash;88 facts.</li>
        </ol>
        <div class="ew-plan-lines ew-plan-compact">
          <div><span>My 3rd Aspect:</span><i class="ew-line"></i></div>
          <div><span>Key Fact / Date:</span><i class="ew-line"></i></div>
          <div><span>Causal Link:</span><i class="ew-line"></i></div>
        </div>
      </div>`;
  } else {
    const devText = formatProseHtml(qEssay?.model_tiers?.tier_5m?.text || '');
    const raw16 = qEssay?.model_tiers?.tier_16m?.text || qEssay?.model || '';
    const paras16 = [...String(raw16).matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => m[1].trim()).filter(Boolean);
    const g9Html =
      essayParas >= 3 && paras16.length >= 3
        ? `<p>${paras16[0]}</p><p>${paras16[1]}</p><p>${paras16[paras16.length - 1]}</p>`
        : getTrimmedModelParas(raw16, 2, true);
    const g9Label =
      essayParas >= 3 && paras16.length >= 3
        ? 'Grade 8–9 Model Extract · 3 of 4 Essay Paragraphs (Full Essay via QR)'
        : 'Grade 8–9 Model Extract · Opening Factor + Final Verdict (Full 3-Aspect Essay via QR)';
    const stim = (qEssay?.stimulus || qEssay?.bullet_points || []).map((x) => `<li>${esc(x)}</li>`).join('');
    workshopHtml = `
      <div class="ew-head">
        <span class="ew-pill ew-pill-16">Paper 2B Exam Workshop &middot; Q3/Q4 &ldquo;How Far Do You Agree?&rdquo;</span>
        <span class="ew-meta">16 marks &middot; 26 mins &middot; 0 SPaG</span>
      </div>
      <div class="ew-stem"><strong>${esc(qEssay.question)}</strong>${stim ? `<ul class="ew-inline-stim">${stim}</ul>` : ''}</div>

      <div class="ew-stack">
        <div class="ew-model ew-dev">
          <div class="ew-mlbl">Developing Answer &middot; Level 2 (5 / 16 Marks &mdash; One-Sided or Missing Sustained Judgement)</div>
          ${devText}
        </div>
        <div class="ew-model ew-grade9">
          <div class="ew-mlbl">${esc(g9Label)}</div>
          ${g9Html}
        </div>
      </div>
      <div class="ew-tip"><strong>Examiner Tip:</strong> ${esc(stripTags(qEssay.examiner_tip || 'Weigh the statement against two rival aspects and state clearly which criterion decides your verdict. Zero SPaG marks on Paper 2B.'))}</div>

      <div class="ew-your-turn">
        <div class="ew-yt-head">Your Turn &middot; Exercise Book Practice</div>
        <ol class="ew-yt-list">
          <li><strong>${esc(q1a.question)}</strong></li>
          <li><strong>${esc(q1b.question)}</strong></li>
          <li>Write a <strong>3-sentence counter-argument verdict</strong> answering Q3 above using a different factor from the statement named in the question.</li>
        </ol>
        <div class="ew-plan-lines ew-plan-compact">
          <div><span>Counter Factor:</span><i class="ew-line"></i></div>
          <div><span>Key Fact / Date:</span><i class="ew-line"></i></div>
          <div><span>Verdict Criterion:</span><i class="ew-line"></i></div>
        </div>
      </div>`;
  }

  return `
  <section class="page ${c.sideCls} interior-page workshop-page ${wsDensity}" data-page="${pgNo}" data-kind="chapter-${chNum}-p4" data-chapter="${chNum}">
    ${c.hdr}
    <div class="ws-flow">
      ${recallHtml}
      ${workshopHtml}
    </div>
    ${c.ftr}
  </section>`;
}

// =========================================================================
// BACK MATTER (pp. 62–80)
// =========================================================================
function findPortraitForFigure(figName) {
  const n = figName.toLowerCase();
  const matchRules = [
    ['queen elizabeth i', '/images/queen_elizabeth_i.jpg'],
    ['william cecil', '/images/sir_william_cecil_lord_burghley.jpg'],
    ['robert dudley', '/images/robert_dudley_earl_of_leicester.jpg'],
    ['mary, queen of scots', '/images/mary_queen_of_scots_mary_stuart.jpg'],
    ['francis walsingham', '/images/sir_francis_walsingham.jpg'],
    ['philip ii', '/images/king_philip_ii_of_spain.jpg'],
    ['alba & parma', '/images/the_duke_of_alba.jpg'],
    ['medina sidonia', '/images/the_duke_of_medina_sidonia.jpg'],
    ['john hawkins', '/images/sir_john_hawkins.JPG'],
    ['francis drake', '/images/sir_francis_drake.jpg'],
    ['walter raleigh', '/images/sir_walter_raleigh.jpg'],
    ['chief wingina', '/images/chief_wingina.jpg'],
    ['duke of norfolk', '/images/the_duke_of_norfolk_thomas_howard.jpg'],
  ];
  for (const [needle, p] of matchRules) {
    if (n.includes(needle) && isCommercialCleared(p) && fs.existsSync(path.join(ROOT, 'public', p.replace(/^\/+/, '')))) {
      return p;
    }
  }
  return null;
}

function initialsOf(name) {
  const parts = String(name).replace(/\(.*?\)/g, '').replace(/[^A-Za-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const stop = new Set(['the', 'of', 'sir', 'lord', 'king', 'queen', 'duke', 'chief', 'pope', 'archbishop']);
  const meaningful = parts.filter((w) => !stop.has(w.toLowerCase()));
  const src = meaningful.length >= 2 ? meaningful : parts;
  return src.slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function renderWhosWhoPages() {
  const groups = [
    { pg: 62, title: 'Who’s Who: Crown, Religion & Advisers (1 of 2)', sub: 'Monarchs, ministers & church leaders (1558–1575)', items: EEE_WHOS_WHO_P1.slice(0, 5) },
    { pg: 63, title: 'Who’s Who: Rivals, Plots & Intelligence (2 of 2)', sub: 'Catholic claimants, rebels, JPs & Walsingham (1558–1587)', items: EEE_WHOS_WHO_P1.slice(5, 10) },
    { pg: 64, title: 'Who’s Who: Spain, Sea Power & the Armada (1 of 2)', sub: 'Philip II, commanders, shipbuilders & Drake (1558–1588)', items: EEE_WHOS_WHO_P2.slice(0, 5) },
    { pg: 65, title: 'Who’s Who: Society, Poverty & Virginia (2 of 2)', sub: 'Humanists, writers, explorers & Algonquian leaders (1558–1590)', items: EEE_WHOS_WHO_P2.slice(5, 10) },
  ];
  return groups.map((g) => {
    const c = runningChrome(g.pg, 'Biographical Directory', 'Who’s Who (1558–1588)');
    const cards = g.items
      .map((f) => {
        const port = findPortraitForFigure(f.name);
        let avatar = '';
        if (port) {
          registerUsedAsset(port, { title: f.name, where: `Who’s Who p.${g.pg}` });
          avatar = `<div class="ww-avatar"><img src="${toDataUri(port)}" alt="${esc(f.name)}" /></div>`;
        } else {
          avatar = `<div class="ww-avatar ww-mono">${esc(initialsOf(f.name))}</div>`;
        }
        return `
        <div class="ww-card">
          ${avatar}
          <div class="ww-body">
            <div class="ww-top">
              <strong>${esc(f.name)}</strong>
              <span class="ww-era">${esc(f.era)}</span>
              <span class="ww-dates">${esc(f.dates)}</span>
            </div>
            <div class="ww-role">${esc(f.role)}</div>
            <p class="ww-detail">${esc(f.detail)}</p>
            <div class="ww-link"><strong>Exam Link:</strong> ${esc(f.examLink)}</div>
          </div>
        </div>`;
      })
      .join('');
    return `
    <section class="page ${c.sideCls} interior-page" data-page="${g.pg}" data-kind="whos-who-${g.pg}">
      ${c.hdr}
      <div class="fm-eyebrow">Key Individuals Directory &middot; Early Elizabethan England</div>
      <h2 class="fm-title">${esc(g.title)}</h2>
      <p class="fm-lead" style="margin-bottom:12px;">${esc(g.sub)}</p>
      <div class="ww-stack">${cards}</div>
      ${c.ftr}
    </section>`;
  });
}

function renderGlossaryPages() {
  const arr = (Array.isArray(glossaryRaw) ? glossaryRaw : glossaryRaw.terms || [])
    .slice()
    .sort((a, b) => {
      const aNum = /^\d/.test(a.term);
      const bNum = /^\d/.test(b.term);
      if (aNum !== bNum) return aNum ? 1 : -1;
      return a.term.localeCompare(b.term, 'en');
    });
  // Distribute 70 terms as [18, 19, 19, 14] so pp.66-68 fill cleanly AND p.69 fits the Drill Box!
  const chunks = arr.length === 70
    ? [arr.slice(0, 19), arr.slice(19, 38), arr.slice(38, 58), arr.slice(58)]
    : [0, 1, 2, 3].map((i) => arr.slice(i * Math.ceil(arr.length / 4), (i + 1) * Math.ceil(arr.length / 4)));
  const pages = [];
  for (let i = 0; i < 4; i++) {
    const pg = 66 + i;
    const slice = chunks[i];
    const letterOf = (t) => (/^\d/.test(t) ? 'Statutes' : t[0].toUpperCase());
    const firstL = letterOf(slice[0]?.term || 'A');
    const lastL = letterOf(slice[slice.length - 1]?.term || 'Z');
    const rangeLbl = i === 3 && lastL === 'Statutes' ? `${firstL}–Z & Statutes` : `${firstL}–${lastL}`;
    const c = runningChrome(pg, 'A–Z Historical Glossary', `${rangeLbl} (Page ${i + 1} of 4)`);
    let prevLetter = '';
    const html = slice
      .map((g) => {
        const ltr = /^\d/.test(g.term) ? 'Key Statutes' : g.term[0].toUpperCase();
        const hdr = ltr !== prevLetter ? `<div class="gl-letter">${ltr}</div>` : '';
        prevLetter = ltr;
        const pron = g.pronunciation && g.pronunciation.toLowerCase() !== g.term.toLowerCase()
          ? ` <span class="gl-pron">(${esc(g.pronunciation)})</span>`
          : '';
        return `${hdr}<div class="gl-entry"><strong>${esc(g.term)}</strong>${pron}<p>${esc(g.definition)}</p></div>`;
      })
      .join('');
    const glDrill =
      i === 3
        ? `<div class="gl-drill-box">
            <h4>Active-Recall Vocabulary Drill (2 Minutes Before Any Mock)</h4>
            <div class="gl-drill-grid">
              <div><strong>1. Cover &amp; Define:</strong> Pick 5 random terms across pp. 66&ndash;69. Speak a crisp 1-sentence definition aloud before uncovering.</div>
              <div><strong>2. Say It Right:</strong> Use the italic pronunciation guides so you write and recall key terms accurately under exam pressure.</div>
              <div><strong>3. Link to Paper 2B:</strong> Pair every term you test with <b>one exact date (1558&ndash;88)</b> and one Key Topic (KT 1, KT 2, or KT 3).</div>
            </div>
            <div class="gl-drill-tip"><strong>Quick Starter Trio:</strong> Explain the difference between a <em>Recusant</em>, a <em>Puritan</em>, and a <em>Church Papist</em> &mdash; then check pp. 66&ndash;69!</div>
          </div>
          <div class="gl-pairs-box">
            <h4>Frequently Confused Term Pairs (Paper 2B Precision Check)</h4>
            <div class="gl-pairs-grid">
              <div><strong>Act of Supremacy (1559)</strong><span>Royal control &amp; &lsquo;Supreme Governor&rsquo; title</span></div>
              <div><strong>Act of Uniformity (1559)</strong><span>English Prayer Book &amp; 1-shilling Sunday fine</span></div>
              <div><strong>Vagabonds Act (1572)</strong><span>Parish poor register, poor rate &amp; ear-boring</span></div>
              <div><strong>Poor Relief Act (1576)</strong><span>Wool/flax/hemp work &amp; Bridewell houses</span></div>
              <div><strong>Supreme Governor (1559)</strong><span>Elizabeth&rsquo;s real compromise title</span></div>
              <div><strong>Supreme Head (NOT 1559)</strong><span>Henry VIII&rsquo;s title &mdash; avoid calling Elizabeth this</span></div>
            </div>
          </div>`
        : '';
    pages.push(`
    <section class="page ${c.sideCls} interior-page" data-page="${pg}" data-kind="glossary-${pg}">
      ${c.hdr}
      ${i === 0 ? `<div class="fm-eyebrow">Reference Dictionary &middot; ${arr.length} Essential Terms</div><h2 class="fm-title" style="margin-bottom:8px;">A&ndash;Z Elizabethan Glossary</h2>` : `<div class="gl-cont-title">A&ndash;Z Elizabethan Glossary &middot; <span>${esc(rangeLbl)}</span></div>`}
      <div class="gl-cols">${html}</div>
      ${glDrill}
      ${c.ftr}
    </section>`);
  }
  return pages;
}

const SYNOPTIC_BANK = [
  // Strictly ZERO overlap with KDP Mock 1 / Mock 2 stems!
  { kind: 'Q1(a) · 2m', kt: 'KT 1', q: 'Describe one feature of Elizabeth’s Act of Uniformity (1559).' },
  { kind: 'Q1(b) · 2m', kt: 'KT 1', q: 'Describe one feature of the Vestment Controversy (1566).' },
  { kind: 'Q1(a) · 2m', kt: 'KT 2', q: 'Describe one feature of the Ridolfi Plot (1571).' },
  { kind: 'Q1(b) · 2m', kt: 'KT 3', q: 'Describe one feature of the Poor Relief Act (1576).' },
  { kind: 'Q2 · 12m', kt: 'KT 1', q: 'Explain why Puritan clergy challenged Elizabeth’s religious settlement in the 1560s.' },
  { kind: 'Q2 · 12m', kt: 'KT 2', q: 'Explain why relations between England and Spain deteriorated in the years 1569–85.' },
  { kind: 'Q2 · 12m', kt: 'KT 3', q: 'Explain why poverty and vagabondage increased in England in the years 1558–88.' },
  { kind: 'Q2 · 12m', kt: 'KT 3', q: 'Explain why English sailors embarked on voyages of exploration in the years 1558–88.' },
  { kind: 'Q3 · 16m', kt: 'KT 1', q: '‘The 1559 Religious Settlement succeeded in healing religious divisions in England by 1569.’ How far do you agree?' },
  { kind: 'Q3 · 16m', kt: 'KT 2', q: '‘The Throckmorton Plot (1583) was the most dangerous Catholic plot Elizabeth faced in 1569–86.’ How far do you agree?' },
  { kind: 'Q4 · 16m', kt: 'KT 2', q: '‘English ship design was the main reason Spain’s Armada failed in 1588.’ How far do you agree?' },
  { kind: 'Q4 · 16m', kt: 'KT 3', q: '‘The grounding of The Tiger was the main reason the first Virginia colony failed in 1585–86.’ How far do you agree?' },
];

function renderSynopticPages() {
  const c70 = runningChrome(70, 'Synoptic Revision', '3-Key-Topic Overview');
  const p70 = `
  <section class="page ${c70.sideCls} interior-page" data-page="70" data-kind="synoptic-matrix">
    ${c70.hdr}
    <div class="fm-eyebrow">Connecting 1558&ndash;1588 &middot; Big-Picture Synthesis</div>
    <h2 class="fm-title">3-Key-Topic Comparison Matrix</h2>
    <p class="fm-lead" style="margin-bottom:10px;">Top-band Paper 2B answers link threads across chapters &mdash; notice how religion, money, security, and Spain repeatedly overlapped.</p>
    <table class="cw-table syn-table">
      <thead>
        <tr><th style="width:18%;">Key Topic</th><th style="width:27%;">Core Problem</th><th style="width:28%;">Key Turning Points</th><th style="width:27%;">Persistent Limits</th></tr>
      </thead>
      <tbody>
        <tr>
          <td class="cw-crit">KT 1<br><span>1558&ndash;69</span></td>
          <td>Legitimacy doubts, £300,000 debt, religious divide &amp; Auld Alliance encirclement.</td>
          <td>1559 Settlement (Supremacy/Uniformity), 1560 Treaty of Edinburgh, 1567 Alba in Flanders, 1568 Mary arrives &amp; Genoese loan.</td>
          <td>No standing army, unpaid JPs, stubborn northern Catholics, Church papists &amp; unresolved succession.</td>
        </tr>
        <tr>
          <td class="cw-crit">KT 2<br><span>1569&ndash;88</span></td>
          <td>Catholic plots at home backed by Rome &amp; escalation into open war with Philip II.</td>
          <td>1569 Northern Earls, 1570 Papal Bull, Ridolfi/Throckmorton/Babington, 1585 Nonsuch, 1587 Mary executed &amp; Cadiz, 1588 Armada.</td>
          <td>Philip&rsquo;s empire remained intact; underfunded Dutch campaign &amp; deep fear of Catholic subversion lasted past 1588.</td>
        </tr>
        <tr>
          <td class="cw-crit">KT 3<br><span>1558&ndash;88</span></td>
          <td>Rising population, harvest failures, wool slumps &amp; fierce competition for Atlantic trade.</td>
          <td>70+ grammar schools, 1576 The Theatre, 1572/1576 Poor Laws, Mercator maps, race-built galleons, Drake 1577&ndash;80 &amp; Roanoke 1585&ndash;87.</td>
          <td>10% female literacy, child farm labour, harsh vagrancy punishments &amp; two failed Roanoke colonies.</td>
        </tr>
      </tbody>
    </table>

    <div class="syn-thread-grid">
      <div class="syn-tcard"><h4>Thread 1: How Religion Drove Foreign War</h4><p>1559 Settlement &rarr; 1567 Alba in Flanders &rarr; 1570 Papal Bull &rarr; 1585 Nonsuch &rarr; 1587 Mary&rsquo;s death &rarr; 1588 Armada.</p></div>
      <div class="syn-tcard"><h4>Thread 2: How Money Shaped Policy</h4><p>£300k debt (1558) &rarr; Antwerp loans &rarr; £85k Genoese seizure &rarr; £400k Drake silver &rarr; underfunded Dutch troops.</p></div>
      <div class="syn-tcard"><h4>Thread 3: How Sea Tech Linked KT 2 &amp; KT 3</h4><p>Hawkins&rsquo;s race-built galleons &amp; long-range cannons fuelled both Drake&rsquo;s circumnavigation and Gravelines broadsides (1588).</p></div>
      <div class="syn-tcard"><h4>Thread 4: Social Change vs Hierarchy</h4><p>New schools, theatres &amp; parish poor rates expanded opportunity, yet class rank and gender limits stayed firm.</p></div>
    </div>

    <div class="syn-plan-box">
      <h4>4-Week Paper 2B Exam Revision Countdown</h4>
      <div class="syn-weeks">
        <div><strong>Week 1: KT 1</strong><span>Ch 1&ndash;4 Stages &amp; Source A&ndash;B checks + Atlas Plate 1.</span></div>
        <div><strong>Week 2: KT 2</strong><span>Ch 5&ndash;8 Plots timeline + Armada Atlas Plate 2b.</span></div>
        <div><strong>Week 3: KT 3</strong><span>Ch 9&ndash;12 Schools, Poor Laws, Drake &amp; Virginia.</span></div>
        <div><strong>Week 4: Timed Drills</strong><span>2 Q1(a)/(b) + 2 Q2 + 2 Q3/Q4 from page 71.</span></div>
      </div>
    </div>
    ${c70.ftr}
  </section>`;

  const c71 = runningChrome(71, 'Synoptic Exam Bank', '12 Extra Practice Questions');
  const p71 = `
  <section class="page ${c71.sideCls} interior-page" data-page="71" data-kind="synoptic-bank">
    ${c71.hdr}
    <div class="fm-eyebrow">Timed Paper 2B Practice &middot; Unseen Textbook Drills</div>
    <h2 class="fm-title">Synoptic Exam Question Bank</h2>
    <p class="fm-lead" style="margin-bottom:10px;">Twelve original Paper 2B questions strictly within 1558&ndash;1588 &mdash; zero overlap with chapter workshops. Write full timed responses in your exercise book.</p>

    <div class="sb-section">
      <div class="sb-sh">Part A &middot; Q1(a) / Q1(b) Split Features (2 marks each &middot; 3 mins each)</div>
      <div class="sb-grid-2">
        ${SYNOPTIC_BANK.slice(0, 4).map((x, i) => `<div class="sb-card"><div class="sb-meta"><span>${esc(x.kind)}</span><span class="sb-kt">${esc(x.kt)}</span></div><p>${i + 1}. ${esc(x.q)}</p></div>`).join('')}
      </div>
    </div>

    <div class="sb-section">
      <div class="sb-sh">Part B &middot; Q2 Explain Why (12 marks each &middot; 18 mins each &middot; 3 PEEL aspects)</div>
      <div class="sb-list">
        ${SYNOPTIC_BANK.slice(4, 8).map((x, i) => `<div class="sb-card"><div class="sb-meta"><span>${esc(x.kind)}</span><span class="sb-kt">${esc(x.kt)}</span></div><p>${i + 5}. ${esc(x.q)}</p></div>`).join('')}
      </div>
    </div>

    <div class="sb-section">
      <div class="sb-sh">Part C &middot; Q3/Q4 &ldquo;How Far Do You Agree?&rdquo; (16 marks each &middot; 26 mins &middot; 0 SPaG)</div>
      <div class="sb-list">
        ${SYNOPTIC_BANK.slice(8, 12).map((x, i) => `<div class="sb-card"><div class="sb-meta"><span>${esc(x.kind)}</span><span class="sb-kt">${esc(x.kt)}</span></div><p>${i + 9}. ${esc(x.q)}</p></div>`).join('')}
      </div>
    </div>

    <div class="sb-selfcheck"><strong>Self-Check Before Marking:</strong> Did you include exact 1558&ndash;88 dates? Did every 12m/16m essay develop <strong>3 distinct aspects</strong>? Did your 16m conclusion weigh factors against one clear criterion?</div>
    ${c71.ftr}
  </section>`;
  return [p70, p71];
}

function renderAnswerKeyPages(fastRecallMap) {
  const pages = [];
  for (let pIdx = 0; pIdx < 6; pIdx++) {
    const pg = 72 + pIdx;
    const chA = pIdx * 2 + 1;
    const chB = chA + 1;
    const c = runningChrome(pg, 'Complete Answer Key', `Chapters ${chA} & ${chB}`);

    const renderCol = (chNum, bulletCount = 3) => {
      const l = unitData.lessons[chNum - 1];
      const saList = stageAnswersRaw.lessons?.[l.id] || [];
      const curSrc = getCuratedSources(l, chNum);
      const fr = fastRecallMap.get(chNum) || [];
      const cleanTitle = l.title.replace(/^KT\s+\d+\.\d+:\s*/, '');

      const stHtml = [1, 2, 3, 4, 5]
        .map((stNum) => {
          const entry = saList.find((x) => Number(x.stage) === stNum);
          const bullets = (entry?.passage || []).slice(0, bulletCount).map((b) => stripTags(b.bullet || b.text || b));
          const txt = bullets.length ? bullets.join(' • ') : 'Refer to narrative stage.';
          return `<div class="ak-item"><strong>S${stNum}:</strong> ${esc(txt)}</div>`;
        })
        .join('');

      const srcHtml = curSrc
        .map((s) => {
          const ans = stripTags(s.model_answer || s.answer || '');
          return `<div class="ak-item"><strong>Source ${esc(s.letter)}:</strong> ${esc(ans)}</div>`;
        })
        .join('');

      const frHtml = fr
        .map((q, i) => `<div class="ak-item"><strong>Q${i + 1}:</strong> ${esc(stripTags(q.answer || q.a))}</div>`)
        .join('');

      return `
      <div class="ak-col">
        <div class="ak-col-head"><span>Ch ${chNum}</span> ${esc(cleanTrim(cleanTitle, 44))}</div>
        <div class="ak-sub">Stage 1&ndash;5 Checks</div>
        ${stHtml}
        <div class="ak-sub">Sources ${curSrc.length === 1 ? 'A' : `A&ndash;${curSrc[curSrc.length - 1].letter}`}</div>
        ${srcHtml}
        <div class="ak-sub">Fast Recall Sprint (Page ${chapterStartPage(chNum) + 3})</div>
        <div class="ak-fr-grid">${frHtml}</div>
      </div>`;
    };

    const tipHtml = `
      <div class="ak-footer-tip">
        <strong>How to Self-Mark Effectively:</strong> Tick every accurate fact, name, or date you recalled. Highlight any missing detail in yellow and revisit the matching <strong>Stage Check</strong> or <strong>Source Question</strong> before your next timed mock.
      </div>`;

    pages.push(`
    <section class="page ${c.sideCls} interior-page ak-page" data-page="${pg}" data-kind="answer-key-${pg}">
      ${c.hdr}
      ${pIdx === 0 ? `<div class="fm-eyebrow">Back-of-Book Answer Key &middot; All 12 Chapters</div><h2 class="fm-title" style="margin-bottom:8px;">Stage Checks, Sources &amp; Fast Recall Answers</h2>` : `<div class="gl-cont-title">Answer Key &middot; <span>Chapters ${chA} &amp; ${chB}</span></div>`}
      <div class="ak-two-col">
        ${renderCol(chA, 3)}
        ${renderCol(chB, 3)}
      </div>
      ${tipHtml}
      ${c.ftr}
    </section>`);
  }
  return pages;
}

function renderProvenanceAndHubAndBackCover(hubQr) {
  // p.78 Map Focus Answers & Provenance Register (L) — ALL printed assets in 2 neat compact columns!
  const c78 = runningChrome(78, 'Answers & Provenance', 'Atlas Answers & Credits');
  const allAssets = [...USED_ASSETS.values()];
  const half = Math.ceil(allAssets.length / 2);
  const renderProvTable = (slice) => `
    <table class="prov-tbl">
      <thead><tr><th style="width:54%;">Historical Work</th><th style="width:18%;">Where</th><th style="width:28%;">Rights</th></tr></thead>
      <tbody>${slice.map((a) => `<tr><td>${esc(cleanTrim(a.title.replace(/^Figure \d+:\s*|^Source [A-E]:\s*/i, ''), 38))}</td><td>${esc(cleanTrim(a.where, 14))}</td><td>${esc(shortCredit(a.license))}</td></tr>`).join('')}</tbody>
    </table>`;

  const p78 = `
  <section class="page ${c78.sideCls} interior-page" data-page="78" data-kind="provenance">
    ${c78.hdr}
    <div class="fm-eyebrow">Atlas Answers &amp; Complete Rights Register</div>
    <h2 class="fm-title" style="margin-bottom:8px;">Map Focus Answers &amp; Provenance</h2>

    <div class="map-ans-grid">
      <div class="ma-card">
        <h4>Atlas Plate 1 (p. 9) &middot; 1558 Threats</h4>
        <p><strong>1.</strong> French troops in Leith sat on England&rsquo;s undefended northern border under Catholic Mary of Guise. <strong>2.</strong> Antwerp handled most woollen cloth exports and Crown loans. <strong>3.</strong> Calais was England&rsquo;s last French foothold, damaging pride and exposing Channel ports.</p>
      </div>
      <div class="ma-card">
        <h4>Atlas Plate 2b (p. 27) &middot; 1588 Armada</h4>
        <p><strong>1.</strong> Dutch Sea Beggars blocked shallow waters and Parma lacked a deep-water port. <strong>2.</strong> Cut anchors left ships drifting unguarded into Gravelines broadsides. <strong>3.</strong> Atlantic gales wrecked 25+ ships vs 5 sunk in battle, yet Gravelines broke the Spanish formation first.</p>
      </div>
      <div class="ma-card">
        <h4>Atlas Plate 3 (p. 45) &middot; Virginia</h4>
        <p><strong>1.</strong> <em>The Tiger</em> ruined seed corn, salt, and gunpowder too late for spring planting. <strong>2.</strong> Chesapeake Bay offered a deep-water harbour far from shallow Outer Banks shoals. <strong>3.</strong> Every English ship was requisitioned to resist the 1588 Armada until 1590.</p>
      </div>
    </div>

    <div class="prov-title">Complete Archival &amp; Cartographic Provenance Register (All ${allAssets.length} Unique Assets &mdash; Zero CC BY-SA / AI)</div>
    <div class="prov-two-col">
      ${renderProvTable(allAssets.slice(0, half))}
      ${renderProvTable(allAssets.slice(half))}
    </div>
    <div class="prov-standards-box">
      <h4>Editorial Curation &amp; Commercial Licensing Standard</h4>
      <div class="psb-grid">
        <div><strong>Calm Pedagogical Visual Diet</strong><p>Every chapter prints one hand-picked teaching plate (two in Chapter 2), one Visual Concept Breakdown, and two core primary extracts (Sources A&ndash;B) so prose stays readable and uncrowded. Additional primary sources (Sources C&ndash;E) live behind each Chapter QR.</p></div>
        <div><strong>Strict Commercial Rights Clearance</strong><p>All 4 Engraved Atlas Plates (pp. 9, 26, 27, 45) and every Visual Concept Breakdown are original HistoryStep works built from Natural Earth 1:50m public-domain coastlines and open Terrarium elevation data. Zero ShareAlike (CC BY-SA), non-commercial, or AI-generated images appear anywhere in this book.</p></div>
      </div>
    </div>
    <p class="prov-foot">All ${allAssets.length} unique historical portraits, engravings, woodcuts, and manuscripts printed in this edition are verified Public Domain, CC0 1.0, US Federal Government Public Domain (17 U.S.C. &sect; 105), or original HistoryStep Hub IP. Edition ID: HS-TB-EEE-COLOUR-80P &middot; historystep.co.uk.</p>
    ${c78.ftr}
  </section>`;

  // p.79 Digital Companion & Audio Hub (R)
  const c79 = runningChrome(79, 'HistoryStep Digital Hub', 'Audio & Archives');
  const p79 = `
  <section class="page ${c79.sideCls} interior-page hub-page" data-page="79" data-kind="digital-hub">
    ${c79.hdr}
    <div class="hub-hero">
      <div class="hub-qr-big">${hubQr}</div>
      <div>
        <div class="fm-eyebrow" style="color:#F8E6BD;">Scan to Open Early Elizabethan England</div>
        <h2>Your Complete Digital Study Companion</h2>
        <p>Every chapter in this textbook connects directly to <strong>historystep.co.uk</strong> &mdash; built to reinforce memory, deepen source judgement, and keep revision calm and structured.</p>
      </div>
    </div>

    <div class="hub-grid">
      <div class="hub-card"><h3>Studio Chapter Audio</h3><p>Listen to British-voiced narration for every narrative stage (Stages 1&ndash;5) plus primary source readings as you follow along in print.</p></div>
      <div class="hub-card"><h3>Digital Sources C&ndash;E</h3><p>Unlock the remaining curated primary sources beyond this textbook&rsquo;s A&ndash;B selection, complete with interactive inference checks.</p></div>
      <div class="hub-card"><h3>Interactive Retrieval Arcade</h3><p>Turn chapter dates, statutes, and Tudor vocabulary into spaced quizzes, flashcards, gap-fills, and 90-second recall sprints.</p></div>
      <div class="hub-card"><h3>Full Grade 9 Essay Models</h3><p>Read complete 3-aspect 12-mark and 16-mark essays extending every workshop extract printed on Page 4 of Chapters 1&ndash;12.</p></div>
    </div>

    <div class="hub-series">
      <h4>Companion Edexcel GCSE History Editions from HistoryStep</h4>
      <div class="hub-series-grid">
        <div><strong>Crime &amp; Punishment, c1000&ndash;present</strong><span>Paper 1 &middot; Option 10</span></div>
        <div><strong>Medicine Through Time, c1250&ndash;present</strong><span>Paper 1 &middot; Option 11</span></div>
        <div><strong>Conflict in the Middle East, 1945&ndash;95</strong><span>Paper 2 &middot; Option P5</span></div>
        <div><strong>Superpower Relations &amp; Cold War, 1941&ndash;91</strong><span>Paper 2 &middot; Option P4</span></div>
        <div><strong>The American West, c1835&ndash;c1895</strong><span>Paper 2 &middot; Option P3</span></div>
        <div><strong>Weimar &amp; Nazi Germany, 1918&ndash;39</strong><span>Paper 3 &middot; Option 31</span></div>
      </div>
    </div>

    <div class="hub-routine">
      <h4>3-Step HistoryStep Study Routine (20 Minutes per Chapter)</h4>
      <div class="hr-grid">
        <div><span>1</span><strong>Scan the Chapter QR</strong><p>Open the matching lesson page on <em>historystep.co.uk</em> and press play on the Studio audio narration for Stages 1&ndash;5.</p></div>
        <div><span>2</span><strong>Read, Check &amp; Compare</strong><p>Answer each printed Stage Check and Source Question in pencil, then check the complete Answer Key on pp. 72&ndash;77.</p></div>
        <div><span>3</span><strong>Lock It In Digitally</strong><p>Inspect digital-only Sources C&ndash;E, run the 90-second Retrieval Arcade sprint, and attempt Page 4&rsquo;s timed Exam Workshop.</p></div>
      </div>
    </div>

    <div class="hub-note"><strong>Private Study Note:</strong> This Colour Student Textbook edition is designed for individual classroom and revision use alongside HistoryStep Pupil Workbooks, Pure-Narrative Classroom Readers, and Mock Exam Papers. Visit <strong>historystep.co.uk</strong> or contact <strong>contact@historystep.co.uk</strong>.</div>
    ${c79.ftr}
  </section>`;

  // p.80 Back Cover (L)
  const p80 = `
  <section class="page verso back-cover-page" data-page="80" data-kind="back-cover">
    <div class="bc-top-rule"></div>
    <div class="bc-body">
      <div class="bc-brand">HISTORY<span>STEP</span></div>
      <div class="bc-eyebrow">Standard Editorial Colour &middot; Student Textbook</div>
      <h2 class="bc-title">Early Elizabethan England<br><span>1558&ndash;1588</span></h2>
      <p class="bc-lead">A calm, deeply researched GCSE textbook that refuses to drown you in walls of text or endless portrait grids. Every stage, source question, and exam model mirrors the HistoryStep website word-for-word.</p>

      <div class="bc-kts">
        <div class="bc-kt"><strong>Key Topic 1</strong><span>Queen, Government &amp; Religion, 1558&ndash;69</span></div>
        <div class="bc-kt"><strong>Key Topic 2</strong><span>Challenges at Home &amp; Abroad, 1569&ndash;88</span></div>
        <div class="bc-kt"><strong>Key Topic 3</strong><span>Society &amp; Age of Exploration, 1558&ndash;88</span></div>
      </div>

      <div class="bc-bullets">
        <div>&#10003; 12 enquiry chapters synced 1-to-1 with HistoryStep Stage Checks &amp; Studio audio</div>
        <div>&#10003; Custom Visual Concept Breakdowns across 7 analytical diagrams</div>
        <div>&#10003; Curated Primary Sources (A&ndash;B) in strict reading order + Sources C&ndash;E via QR</div>
        <div>&#10003; 3 engraved Real-DEM historical Atlas spreads &amp; 15-date Timeline Highway</div>
        <div>&#10003; Rotating Paper 2B Workshops (4&times;Q1, 4&times;Q2 12m, 4&times;Q3/Q4 16m, 0 SPaG)</div>
        <div>&#10003; 20-figure Who&rsquo;s Who, 70-term A&ndash;Z Glossary &amp; complete 6-page Answer Key</div>
      </div>

      <div class="bc-meta-strip">
        <div><strong>Specification</strong><span>Edexcel 1HI0/B4 (Paper 2B)</span></div>
        <div><strong>Window</strong><span>Strictly 1558&ndash;1588</span></div>
        <div><strong>Edition</strong><span>80-Page Editorial Colour</span></div>
        <div><strong>Rights</strong><span>100% PD / CC0 / Hub IP</span></div>
      </div>
    </div>
    <div class="bc-footer">
      <div><strong>historystep.co.uk</strong> &middot; contact@historystep.co.uk</div>
      <div class="bc-disc">Independent study guide aligned to Pearson Edexcel GCSE (9&ndash;1) History; not endorsed by Pearson Education Ltd. Cover plate: <em>Armada Portrait</em> (c. 1588), Woburn Abbey version, Public Domain.</div>
    </div>
  </section>`;

  return [p78, p79, p80];
}

// =========================================================================
// STYLESHEET (STANDARD EDITORIAL COLOUR · MIRRORED GUTTERS · HARD FLOORS)
// =========================================================================
const CSS = `
@font-face { font-family: 'Cinzel'; src: url('${FONTS.cinzel}') format('woff2'); font-weight: 400 900; }
@font-face { font-family: 'Lora'; src: url('${FONTS.lora}') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Lora'; src: url('${FONTS.loraItalic}') format('woff2'); font-weight: 400 700; font-style: italic; }
@font-face { font-family: 'Inter'; src: url('${FONTS.inter}') format('woff2'); font-weight: 400 800; }

:root {
  --navy: #14233C;
  --navy-soft: #223557;
  --tudor: #6E1D2F;
  --gold: #9E7630;
  --gold-soft: #F6EFE1;
  --ivory: #FAF8F3;
  --slate: #1E293B;
  --muted: #4E5B6B;
  --border: #D8D0C2;
  --blue-tint: #EFF4FA;
  --rose-tint: #FAF1F3;
  --green-tint: #EDF6F0;
  --green: #1B5E3A;
}

@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #DCE2EA;
  font-family: 'Lora', Georgia, serif;
  color: var(--slate);
  -webkit-font-smoothing: antialiased;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.page {
  width: 794px;
  height: 1123px;
  background: #FFFFFF;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  page-break-after: always;
  break-after: page;
}
.page:last-child { page-break-after: auto; break-after: auto; }

/* Mirrored binding gutters: inside ~14.3mm (54px), outside ~10.1mm (38px) */
.interior-page.verso { padding: 26px 54px 20px 38px; }
.interior-page.recto { padding: 26px 38px 20px 54px; }

/* Running Header & Footer */
.running-header {
  flex: 0 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1.5px solid var(--navy);
  padding-bottom: 5px;
  margin-bottom: 11px;
  font-family: 'Inter', sans-serif;
  font-size: 9.8px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--navy);
}
.running-header .rh-right { color: var(--tudor); }
.running-footer {
  flex: 0 0 auto;
  margin-top: auto;
  padding-top: 6px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Inter', sans-serif;
  font-size: 9.6px;
  color: var(--muted);
}
.running-footer .pg-num { font-weight: 800; color: var(--navy); font-size: 10.6px; min-width: 24px; }
.running-footer .rf-mid { text-align: center; flex: 1; }

/* ============ PAGE 1: CLEAN ICONIC COVER ============ */
.cover-page { background: linear-gradient(180deg, #FBF9F4 0%, #F2ECDF 100%); }
.cover-top-band {
  background: var(--navy); color: #FFFFFF; padding: 24px 48px 20px;
  display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid var(--gold);
}
.cover-brand { font-family: 'Cinzel', serif; font-size: 22px; font-weight: 800; letter-spacing: 0.14em; }
.cover-brand span { color: #E5C17B; }
.cover-pill {
  font-family: 'Inter', sans-serif; font-size: 10.8px; font-weight: 700; letter-spacing: 0.09em;
  text-transform: uppercase; background: rgba(255,255,255,0.12); border: 1px solid rgba(229,193,123,0.7);
  color: #F8E6BD; padding: 6px 14px; border-radius: 3px;
}
.cover-body { flex: 1; padding: 38px 50px 28px; display: flex; flex-direction: column; justify-content: space-between; }
.cover-series-eyebrow {
  font-family: 'Inter', sans-serif; font-size: 12.2px; font-weight: 800; letter-spacing: 0.17em;
  text-transform: uppercase; color: var(--tudor); margin-bottom: 10px; display: flex; align-items: center; gap: 12px;
}
.cover-series-eyebrow::after { content: ''; flex: 1; height: 1.5px; background: var(--gold); opacity: 0.6; }
.cover-title { font-family: 'Cinzel', serif; font-size: 49px; font-weight: 800; line-height: 1.06; color: var(--navy); }
.cover-years { font-family: 'Cinzel', serif; font-size: 27px; font-weight: 700; letter-spacing: 0.24em; color: var(--gold); margin: 9px 0 12px; }
.cover-subtitle { font-family: 'Lora', serif; font-style: italic; font-size: 16.2px; line-height: 1.46; color: #334155; max-width: 660px; }
.cover-frame { background: #FFFFFF; border: 1.5px solid #D5C8B0; padding: 13px 13px 11px; box-shadow: 0 14px 34px rgba(20,35,60,0.10); }
.cover-frame img { width: 100%; height: 525px; object-fit: cover; object-position: center 14%; display: block; border: 1px solid #E5DFD3; }
.cover-caption { font-family: 'Inter', sans-serif; font-size: 10px; color: var(--muted); margin-top: 8px; display: flex; justify-content: center; text-align: center; gap: 12px; }
.cover-tagline-bar {
  display: flex; justify-content: space-between; align-items: center; border-top: 1.5px solid #D5C8B0;
  padding-top: 13px; font-family: 'Inter', sans-serif; font-size: 9.7px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--navy); white-space: nowrap; gap: 8px;
}
.cover-tagline-bar .dot { color: var(--gold); }
.cover-footer {
  background: var(--navy); color: #E2E8F0; padding: 17px 50px; display: flex; justify-content: space-between; align-items: center; border-top: 3px solid var(--gold);
}
.cover-footer-left { font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.45; }
.cover-footer-left b { color: #F8E6BD; letter-spacing: 0.05em; }
.cover-footer-badge {
  font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;
  background: var(--tudor); border: 1px solid rgba(229,193,123,0.55); color: #FFFFFF; padding: 7px 15px; border-radius: 3px;
}

/* ============ FRONT MATTER ============ */
.fm-eyebrow { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; letter-spacing: 0.11em; text-transform: uppercase; color: var(--tudor); margin-bottom: 3px; }
.fm-title { font-family: 'Cinzel', serif; font-size: 22.5px; font-weight: 800; color: var(--navy); line-height: 1.15; margin-bottom: 6px; }
.fm-lead { font-family: 'Lora', serif; font-size: 13px; line-height: 1.48; color: #334155; }
.fm-banner { background: var(--ivory); border: 1px solid #DFD7C8; border-left: 5px solid var(--tudor); padding: 15px 17px; margin-bottom: 14px; }
.fm-stack { display: flex; flex-direction: column; gap: 13.5px; }

.htu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }
.htu-card { display: flex; gap: 12px; border: 1px solid var(--border); border-top: 3.5px solid var(--navy); padding: 15px 15px; background: #FFFFFF; }
.htu-num { font-family: 'Cinzel', serif; font-size: 22px; font-weight: 800; color: var(--gold); line-height: 1; }
.htu-card h3 { font-family: 'Inter', sans-serif; font-size: 12.6px; font-weight: 800; color: var(--navy); margin-bottom: 5px; }
.htu-card p { font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.5; color: #334155; }

.fm-audio-strip {
  display: grid; grid-template-columns: 82px 1fr; gap: 16px; align-items: center;
  background: var(--navy); color: #FFFFFF; padding: 15px 18px; border-left: 5px solid var(--gold);
}
.fm-qr-mini { background: #FFFFFF; padding: 5px; width: 82px; height: 82px; }
.fm-qr-mini svg { width: 100%; height: 100%; display: block; }
.fm-audio-kicker { font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #F8E6BD; margin-bottom: 4px; }
.fm-audio-strip p { font-family: 'Inter', sans-serif; font-size: 11.4px; line-height: 1.5; color: #E2E8F0; }

.fm-visual-key { border: 1px solid var(--border); background: var(--ivory); padding: 13px 15px; }
.fvk-title { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: var(--navy); margin-bottom: 9px; }
.fvk-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.44; color: #334155; }
.fvk-pill { display: inline-block; font-size: 9.6px; font-weight: 800; text-transform: uppercase; padding: 2px 6px; border-radius: 2px; margin-bottom: 4px; margin-right: 4px; color: #FFFFFF; }
.fvk-fig { background: #4E5B6B; }
.fvk-cw { background: var(--gold); }
.fvk-src { background: var(--tudor); }

.fm-imprint-box { border: 1px solid var(--border); border-top: 3.5px solid var(--tudor); padding: 14px 16px; background: #FDFCFA; }
.fm-imprint-box h4 { font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 800; color: var(--navy); margin-bottom: 7px; }
.fm-imprint-box p { font-family: 'Inter', sans-serif; font-size: 10.8px; line-height: 1.5; color: #334155; margin-bottom: 7px; }
.fm-copy-line { margin-top: 10px; padding-top: 8px; border-top: 1px solid #E2DDD2; font-weight: 700; color: var(--navy) !important; margin-bottom: 0 !important; }

/* Contents p.3 */
.toc-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
.toc-meta-pill {
  background: var(--navy); color: #F8E6BD; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 700;
  text-align: right; padding: 8px 13px; border-radius: 3px; line-height: 1.38; border-left: 3px solid var(--gold);
}
.toc-front-bar {
  display: flex; justify-content: space-between; align-items: center; background: var(--ivory); border: 1px solid var(--border);
  padding: 8px 13px; margin-bottom: 13px; font-family: 'Inter', sans-serif; font-size: 10.4px; color: var(--navy);
}
.toc-front-bar span { font-weight: 800; color: var(--tudor); margin-left: 3px; }
.toc-kt-block { margin-bottom: 10px; border: 1px solid var(--border); }
.toc-kt-head {
  background: var(--navy); color: #FFFFFF; padding: 6px 11px; display: flex; justify-content: space-between;
  font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; letter-spacing: 0.04em;
}
.toc-kt-pg { color: #F8E6BD; font-weight: 700; }
.toc-table { width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif; }
.toc-table tr { border-top: 1px solid #E8E3D9; }
.toc-table td { padding: 5.5px 9px; vertical-align: middle; }
.toc-ch { width: 44px; font-weight: 800; color: var(--tudor); font-size: 10.6px; white-space: nowrap; }
.toc-title strong { font-size: 11.2px; color: var(--navy); display: block; margin-bottom: 2px; }
.toc-spec-pts { font-size: 9.8px; color: var(--muted); line-height: 1.34; }
.toc-ws { width: 72px; font-size: 9.8px; font-weight: 700; color: var(--green); text-align: center; white-space: nowrap; }
.toc-pg { width: 60px; font-size: 10.6px; font-weight: 800; color: var(--navy); text-align: right; white-space: nowrap; }
.toc-back-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 11px; }
.toc-back-card { border: 1px solid var(--border); border-left: 3.5px solid var(--gold); padding: 10px 11px; background: var(--ivory); font-family: 'Inter', sans-serif; }
.toc-back-card span { font-size: 9.8px; font-weight: 800; color: var(--tudor); display: block; }
.toc-back-card strong { font-size: 11px; color: var(--navy); display: block; margin: 2px 0 3px; }
.toc-back-card p { font-size: 9.8px; line-height: 1.36; color: var(--muted); }

/* Timeline Highway pp.4–5 */
.tl-header { border-left: 5px solid var(--gold); padding-left: 13px; margin-bottom: 16px; }
.tl-track { position: relative; display: flex; flex-direction: column; gap: 16px; margin-bottom: 18px; }
.tl-track::before { content: ''; position: absolute; left: 97px; top: 8px; bottom: 8px; width: 3px; background: linear-gradient(180deg, var(--navy), var(--tudor)); }
.tl-track-tight { gap: 11px; margin-bottom: 14px; }
.tl-row { display: grid; grid-template-columns: 88px 20px 1fr; gap: 6px; align-items: center; }
.tl-date-pill {
  background: var(--navy); color: #F8E6BD; font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800;
  text-align: center; padding: 7px 4px; border-radius: 3px;
}
.tl-kt23 .tl-date-pill { background: var(--tudor); color: #FFFFFF; }
.tl-node-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--gold); border: 2px solid #FFFFFF; margin: 0 auto; z-index: 2; box-shadow: 0 0 0 1.5px var(--navy); }
.tl-card { border: 1px solid var(--border); background: var(--ivory); padding: 11px 14px; border-radius: 2px; }
.tl-track-tight .tl-card { padding: 8px 12px; }
.tl-card-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px; }
.tl-card-top strong { font-family: 'Lora', serif; font-size: 13.4px; color: var(--navy); }
.tl-kt { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; color: var(--tudor); background: #FFFFFF; border: 1px solid #DFD7C8; padding: 1px 6px; border-radius: 2px; }
.tl-card p { font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.4; color: #334155; }
.tl-anchor-box { background: var(--navy); color: #FFFFFF; padding: 12px 14px; border-top: 3.5px solid var(--gold); margin-bottom: 13px; }
.tl-ab-title { font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #F8E6BD; margin-bottom: 6px; }
.tl-ab-chips { display: flex; flex-wrap: wrap; gap: 7px 12px; font-family: 'Inter', sans-serif; font-size: 10.2px; color: #E2E8F0; }
.tl-ab-chips b { color: #F8E6BD; margin-right: 2px; }
.tl-bridge-note { background: var(--blue-tint); border: 1px solid #C8D7EA; border-left: 4px solid var(--navy); padding: 12px 14px; font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.46; color: var(--navy); }
.tl-seq-check { background: var(--gold-soft); border: 1px solid #DFCEAD; border-left: 4px solid var(--gold); padding: 10px 13px; font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.44; color: var(--navy); }
.tl-seq-ans { color: #4E5B6B; font-style: italic; }

/* Exam Blueprint pp.6–7 */
.eb-cards { display: flex; flex-direction: column; gap: 10px; margin-bottom: 11px; }
.eb-card { border: 1px solid var(--border); padding: 11px 14px; background: #FFFFFF; border-left: 5px solid var(--navy); }
.eb-q1 { border-left-color: var(--gold); }
.eb-q2 { border-left-color: var(--navy); }
.eb-q3 { border-left-color: var(--tudor); }
.eb-top { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--tudor); margin-bottom: 3px; }
.eb-marks { color: var(--navy); }
.eb-card h3 { font-family: 'Cinzel', serif; font-size: 15.6px; color: var(--navy); margin-bottom: 4px; }
.eb-card p { font-family: 'Lora', serif; font-size: 12.6px; line-height: 1.44; color: #334155; margin-bottom: 6px; }
.eb-formula { background: var(--ivory); border: 1px solid #DFD7C8; padding: 6.5px 10px; font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.4; color: var(--navy); }
.eb-decoder h4, .traps-box h4, .src-guide-box h4 { font-family: 'Cinzel', serif; font-size: 13.8px; color: var(--navy); margin-bottom: 7px; }
.eb-tbl td, .eb-tbl th { font-size: 10.6px !important; padding: 7px 9px !important; }
.eb-clock-wrap { margin-top: 11px; border: 1px solid var(--border); background: var(--ivory); padding: 10px 13px; }
.eb-clock-title { font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: var(--navy); margin-bottom: 7px; }
.eb-clock-bar { display: flex; gap: 4px; margin-bottom: 7px; }
.ebc { padding: 8px 7px; color: #FFFFFF; font-family: 'Inter', sans-serif; text-align: center; border-radius: 2px; line-height: 1.24; }
.ebc strong { display: block; font-size: 10.8px; }
.ebc span { font-size: 9.6px; opacity: 0.94; }
.ebc-1 { background: var(--gold); color: var(--navy); }
.ebc-2 { background: var(--navy); }
.ebc-3 { background: var(--tudor); }
.ebc-4 { background: var(--green); }
.eb-clock-note { font-family: 'Inter', sans-serif; font-size: 10.3px; line-height: 1.4; color: #334155; }

.ms-ladder { display: flex; flex-direction: column; gap: 13px; margin-bottom: 22px; }
.ms-band { display: grid; grid-template-columns: 122px 1fr; border: 1px solid var(--border); overflow: hidden; }
.ms-tag { padding: 13px 10px; font-family: 'Inter', sans-serif; font-size: 11.6px; font-weight: 800; color: #FFFFFF; display: flex; flex-direction: column; justify-content: center; text-align: center; line-height: 1.28; }
.ms-tag span { font-size: 10px; font-weight: 600; opacity: 0.92; margin-top: 2px; }
.ms-l4 .ms-tag { background: var(--green); }
.ms-l3 .ms-tag { background: var(--navy); }
.ms-l2 .ms-tag { background: var(--gold); }
.ms-l1 .ms-tag { background: var(--tudor); }
.ms-body { padding: 13px 14px; font-family: 'Inter', sans-serif; font-size: 11.4px; line-height: 1.48; color: #1E293B; background: #FFFFFF; }

.traps-box { border: 1px solid #DFC4CA; background: var(--rose-tint); padding: 16px 16px; margin-bottom: 22px; }
.trap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; }
.trap-item { background: #FFFFFF; border: 1px solid #E8D5DA; border-left: 3.5px solid var(--tudor); padding: 11px 12px; }
.trap-item > strong { font-family: 'Inter', sans-serif; font-size: 11.2px; color: var(--tudor); display: block; margin-bottom: 4px; }
.trap-item p { font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.44; color: #334155; }
.trap-item p strong { color: var(--navy); font-weight: 700; display: inline; }

.src-guide-box { border: 1px solid var(--border); background: var(--ivory); padding: 14px 16px; }
.sg-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.sg-card { padding: 12px 13px; border: 1px solid #DCD4C5; background: #FFFFFF; }
.sg-v { border-left: 4px solid var(--gold); background: #FBF8F1; }
.sg-s { border-left: 4px solid var(--navy); background: var(--blue-tint); }
.sg-pill { display: inline-block; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; background: var(--gold); color: #FFFFFF; padding: 2px 7px; border-radius: 2px; margin-bottom: 6px; }
.sg-pill-s { background: var(--navy); }
.sg-card p { font-family: 'Inter', sans-serif; font-size: 11px; line-height: 1.46; color: #1E293B; }

/* ============ KEY TOPIC DIVIDERS & ATLAS ============ */
.kt-hero-band { background: var(--navy); color: #FFFFFF; padding: 18px 22px; border-bottom: 5px solid var(--gold); margin-bottom: 12px; }
.kt-band-2 { background: linear-gradient(135deg, #14233C 0%, #4E1624 100%); }
.kt-band-3 { background: linear-gradient(135deg, #14233C 0%, #1F443A 100%); }
.kt-hero-kicker { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #F8E6BD; margin-bottom: 5px; }
.kt-hero-title { font-family: 'Cinzel', serif; font-size: 27px; font-weight: 800; line-height: 1.15; }
.kt-tp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 15px; }
.kt-tp-card { border: 1px solid var(--border); padding: 13px 15px; background: var(--ivory); }
.kt-tp-change { border-top: 4px solid var(--tudor); }
.kt-tp-cont { border-top: 4px solid var(--navy); }
.kt-tp-label { font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--tudor); margin-bottom: 5px; }
.kt-tp-cont .kt-tp-label { color: var(--navy); }
.kt-tp-card p { font-family: 'Lora', serif; font-size: 12.8px; line-height: 1.48; color: #1E293B; }

.kt-roadmap { border: 1px solid var(--border); padding: 12px 14px; background: #FFFFFF; margin-bottom: 14px; }
.kt-rm-title { font-family: 'Cinzel', serif; font-size: 14px; font-weight: 800; color: var(--navy); border-bottom: 1.5px solid var(--gold); padding-bottom: 4px; margin-bottom: 8px; }
.kt-ch-row { display: grid; grid-template-columns: 48px 1fr 70px; gap: 10px; align-items: start; padding: 8px 0; border-bottom: 1px solid #EAE4D8; }
.kt-ch-row:last-child { border-bottom: none; padding-bottom: 2px; }
.kt-ch-num { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; background: var(--navy); color: #F8E6BD; text-align: center; padding: 3px 4px; border-radius: 2px; }
.kt-ch-row strong { font-family: 'Lora', serif; font-size: 13px; color: var(--navy); display: block; margin-bottom: 2px; }
.kt-ch-eq { font-family: 'Inter', sans-serif; font-size: 10.2px; color: var(--muted); line-height: 1.34; }
.kt-ch-pg { font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 800; color: var(--tudor); text-align: right; white-space: nowrap; }

.kt-inline-map { border: 1px solid #CFC6B6; background: #FFFFFF; padding: 7px 9px; margin-bottom: 10px; }
.kt-im-cap { font-family: 'Inter', sans-serif; font-size: 10.2px; color: var(--navy); margin-bottom: 5px; line-height: 1.35; }
.kt-inline-map img { width: 100%; height: 270px; object-fit: contain; display: block; background: #F4F1EA; border: 1px solid #E5DFD3; }
.kt-inline-pano img { height: 242px; object-fit: contain; background: #F4F1EA; }
.kt-im-credit { font-family: 'Inter', sans-serif; font-size: 9.6px; color: var(--muted); margin-top: 4px; text-align: right; }
.kt-big-q { background: var(--navy); color: #FFFFFF; padding: 13px 16px; border-left: 5px solid var(--gold); }
.kt-big-q span { display: block; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #F8E6BD; margin-bottom: 3px; }
.kt-big-q strong { font-family: 'Lora', serif; font-size: 14.4px; line-height: 1.38; color: #FFFFFF; }

.atlas-header { border-left: 5px solid var(--navy); padding-left: 13px; margin-bottom: 14px; }
.atlas-title { font-family: 'Cinzel', serif; font-size: 21.5px; font-weight: 800; color: var(--navy); line-height: 1.15; margin-bottom: 5px; }
.atlas-sub { font-family: 'Lora', serif; font-size: 13px; line-height: 1.46; color: #334155; }
.atlas-frame { border: 1.5px solid #BFC7D2; background: #FFFFFF; padding: 11px; margin-bottom: 16px; box-shadow: 0 6px 18px rgba(20,35,60,0.06); }
.atlas-frame img { width: 100%; height: auto; max-height: 560px; object-fit: contain; display: block; }
.atlas-credit { font-family: 'Inter', sans-serif; font-size: 9.6px; color: var(--muted); margin-top: 7px; padding-top: 5px; border-top: 1px solid #E5E7EB; text-align: right; }
.atlas-qs-box { border: 1px solid #C8D7EA; border-left: 4px solid var(--navy); background: var(--blue-tint); padding: 15px 17px; margin-bottom: 14px; }
.atlas-qs-head { display: flex; justify-content: space-between; align-items: baseline; font-family: 'Inter', sans-serif; font-size: 10.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--navy); margin-bottom: 8px; }
.atlas-ans-ref { font-size: 9.8px; color: var(--tudor); font-weight: 700; text-transform: none; }
.atlas-qs-box ol { padding-left: 19px; font-family: 'Lora', serif; font-size: 13.2px; line-height: 1.52; color: #1E293B; }
.atlas-qs-box li { margin-bottom: 8px; }
.atlas-qs-box li:last-child { margin-bottom: 0; }
.atlas-skill-strip { background: var(--gold-soft); border: 1px solid #E2D2B1; border-left: 4px solid var(--gold); padding: 11px 14px; font-family: 'Inter', sans-serif; font-size: 10.9px; line-height: 1.44; color: var(--navy); margin-bottom: 14px; }
.atlas-exam-box { border: 1px solid var(--border); border-top: 3.5px solid var(--tudor); background: #FFFFFF; padding: 13px 15px; }
.aeb-head { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: var(--tudor); margin-bottom: 8px; }
.aeb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-family: 'Inter', sans-serif; font-size: 10.8px; line-height: 1.46; color: #1E293B; }
.aeb-grid strong { color: var(--navy); }

/* ============ CHAPTER PAGES 1–3 (CALM, SPACIOUS BOOK DIET) ============ */
.ch-flow { display: flex; flex-direction: column; gap: 17px; }
.ch-compact .ch-flow { gap: 11px; }
.ch-comfy .ch-flow { gap: 25px; }
.ch-plush .ch-flow { gap: 22px; }
.ch-airy .ch-flow { gap: 26px; }
.ch-comfy .stage-prose p { font-size: 14.45px; line-height: 1.57; margin-bottom: 9px; }
.ch-plush .stage-prose p { font-size: 14.8px; line-height: 1.60; margin-bottom: 10px; }
.ch-airy .stage-prose p { font-size: 15.2px; line-height: 1.64; margin-bottom: 11px; }
.ch-comfy .stage-check { padding: 7.5px 11px; margin-top: 9px; }
.ch-comfy .concept-widget { padding: 15px 16px; }
.ch-comfy .cw-head { padding-bottom: 7px; margin-bottom: 10px; }
.ch-comfy .cw-table td { padding: 10px 11px; line-height: 1.46; }
.ch-comfy .cw-outcome { padding: 9px 12px; margin-top: 10px; }
.ch-comfy .cw-discuss { padding: 9px 12px; margin-top: 10px; }
.ch-comfy .digital-bridge { padding: 11px 14px; }
.ch-plush .stage-check { padding: 8.5px 12px; margin-top: 10px; }
.ch-airy .stage-check { padding: 9.5px 13px; margin-top: 11px; }
.ch-plush .source-card { padding: 12px 14px; gap: 8px; }
.ch-airy .source-card { padding: 14px 16px; gap: 9px; }
.ch-plush .src-q { padding: 7.5px 11px; }
.ch-airy .src-q { padding: 8.5px 12px; }
.ch-plush .concept-widget { padding: 15px 16px; }
.ch-airy .concept-widget { padding: 17px 18px; }
.ch-plush .cw-head { padding-bottom: 7px; margin-bottom: 10px; }
.ch-airy .cw-head { padding-bottom: 8px; margin-bottom: 11px; }
.ch-plush .cw-outcome { padding: 9px 12px; margin-top: 10px; }
.ch-airy .cw-outcome { padding: 10px 13px; margin-top: 11px; }
.ch-plush .cw-discuss { padding: 9px 12px; margin-top: 10px; }
.ch-airy .cw-discuss { padding: 10px 13px; margin-top: 11px; }
.ch-plush .digital-bridge { padding: 10.5px 13px; }
.ch-airy .digital-bridge { padding: 12px 14px; }
.ch-plush .cw-table td { padding: 10px 11px; line-height: 1.46; }
.ch-airy .cw-table td { padding: 11px 12px; line-height: 1.50; }
.ch-airy .ch-prologue { padding: 12px 15px; }
.ch-airy .ch-prologue p { font-size: 13.6px; line-height: 1.52; }
.ch-airy .chapter-hero { padding: 13px 16px; }

.ch-prologue {
  background: #FBF8F1; border: 1px solid #DFD3BA; border-left: 4px solid var(--gold);
  padding: 9px 13px; display: flex; gap: 11px; align-items: baseline;
}
.cp-tag {
  font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase;
  letter-spacing: 0.07em; color: var(--gold); white-space: nowrap; flex: 0 0 auto;
}
.ch-prologue p { font-family: 'Lora', serif; font-style: italic; font-size: 13.0px; line-height: 1.45; color: #2B3647; }

.plate-band {
  display: grid; grid-template-columns: 275px 1fr; gap: 15px; align-items: center;
  border: 1px solid #D5C8B0; background: #FDFBF7; padding: 10px 13px;
}
.pb-img-wrap { width: 100%; background: #F0ECE2; border: 1px solid #DDD5C4; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.pb-img-wrap img { width: 100%; height: 100%; display: block; }
.pb-cap { display: flex; flex-direction: column; gap: 5px; }
.pb-kicker { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--tudor); }
.pb-text { font-family: 'Lora', serif; font-size: 12.6px; line-height: 1.46; color: #1E293B; }
.pb-credit { font-family: 'Inter', sans-serif; font-size: 9.8px; color: var(--muted); font-style: italic; }

.chrono-strip { border: 1px solid #C8D7EA; background: var(--blue-tint); padding: 9px 11px; }
.cs-head { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: var(--navy); margin-bottom: 6px; }
.cs-sub { color: var(--tudor); text-transform: none; }
.cs-grid { display: grid; gap: 6px; }
.cs-cell { background: #FFFFFF; border: 1px solid #D4DFEC; border-top: 3px solid var(--navy); padding: 6px 7px; }
.cs-step-row { display: flex; align-items: center; gap: 4px; margin-bottom: 3px; }
.cs-num { background: var(--tudor); color: #FFFFFF; font-family: 'Inter', sans-serif; font-size: 9.4px; font-weight: 800; padding: 1px 4px; border-radius: 2px; }
.cs-date { font-family: 'Inter', sans-serif; font-size: 9.4px; font-weight: 800; color: var(--gold); line-height: 1.1; }
.cs-title { font-family: 'Inter', sans-serif; font-size: 10.0px; font-weight: 800; color: var(--navy); line-height: 1.22; margin-bottom: 2px; }
.cs-trig { font-family: 'Inter', sans-serif; font-size: 9.4px; line-height: 1.26; color: #475569; }

.chapter-hero {
  display: grid; grid-template-columns: 1fr 108px; gap: 13px; align-items: stretch;
  background: var(--ivory); border: 1px solid #DFD7C8; border-left: 5px solid var(--tudor); padding: 10px 13px;
}
.ch-eyebrow { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--tudor); margin-bottom: 2px; }
.ch-title { font-family: 'Cinzel', serif; font-size: 19px; font-weight: 800; line-height: 1.14; color: var(--navy); margin-bottom: 6px; }
.ch-eq-box {
  background: #FFFFFF; border: 1px solid #DDD4C2; border-left: 3.5px solid var(--navy); padding: 6px 10px;
  font-family: 'Lora', serif; font-size: 15.2px; font-weight: 700; line-height: 1.28; color: var(--navy);
}
.ch-eq-box span { display: block; font-family: 'Inter', sans-serif; font-size: 9.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--tudor); margin-bottom: 1px; }
.qr-card { background: #FFFFFF; border: 1px solid #D5C8B0; padding: 5px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.qr-svg-wrap { width: 68px; height: 68px; }
.qr-svg-wrap svg { width: 100%; height: 100%; display: block; }
.qr-lbl { font-family: 'Inter', sans-serif; font-size: 9.5px; font-weight: 700; color: var(--navy); line-height: 1.18; margin-top: 3px; }

.stage-band { display: block; }
.stage-with-vocab-band { display: flex; flex-direction: column; gap: 9px; }
.ch-plush .stage-with-vocab-band { gap: 12px; }
.ch-airy .stage-with-vocab-band { gap: 15px; }
.ch-compact .stage-with-vocab-band { gap: 6px; }
.stage-with-fig.fig-right { display: grid; grid-template-columns: 1fr 240px; gap: 13px; align-items: start; }
.stage-with-fig.fig-left { display: grid; grid-template-columns: 240px 1fr; gap: 13px; align-items: start; }

.stage-head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; border-bottom: 1.5px solid var(--gold); padding-bottom: 3px; }
.stage-pill { background: var(--navy); color: #F8E6BD; font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; padding: 2px 7px; border-radius: 2px; white-space: nowrap; }
.stage-title { font-family: 'Cinzel', serif; font-size: 13.8px; font-weight: 800; color: var(--navy); line-height: 1.16; }

/* Hard body prose floor: >= 13.3px (10.0pt) */
.stage-prose p { font-family: 'Lora', serif; font-size: 14.1px; line-height: 1.54; color: #1E293B; margin-bottom: 8px; }
.stage-prose p:last-child { margin-bottom: 0; }
.ch-compact .stage-prose p { font-size: 13.5px; line-height: 1.46; margin-bottom: 5px; }

/* Hard Stage Check floor: >= 12.0px (9.0pt) */
.stage-check {
  margin-top: 8px; background: var(--blue-tint); border: 1px solid #C8D7EA; border-left: 3.5px solid var(--navy);
  padding: 7px 11px; font-family: 'Inter', sans-serif; font-size: 12.1px; line-height: 1.36; color: var(--navy);
}
.ch-compact .stage-check { margin-top: 5px; padding: 5px 9px; }
.stage-check strong { color: var(--tudor); }

.vocab-band { background: var(--ivory); border: 1px solid #DCD4C5; border-top: 3px solid var(--gold); padding: 9px 12px; }
.ch-plush .vocab-band { padding: 11px 14px; }
.ch-airy .vocab-band { padding: 13px 15px; }
.ch-compact .vocab-band { padding: 6.5px 9.5px; }
.vb-head { display: flex; justify-content: space-between; align-items: baseline; font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: var(--navy); border-bottom: 1px solid #DFD7C8; padding-bottom: 4px; margin-bottom: 7px; }
.vb-sub { color: var(--muted); font-weight: 600; text-transform: none; letter-spacing: 0; font-size: 9.4px; }
.vb-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 14px; align-items: start; }
.kt-item { min-width: 0; }
.kt-term { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; color: var(--tudor); line-height: 1.2; margin-bottom: 1px; }
.kt-def { font-family: 'Inter', sans-serif; font-size: 9.6px; line-height: 1.26; color: #334155; }

.fig-box { border: 1px solid #D5C8B0; background: #FFFFFF; padding: 6px; }
.fig-img-wrap { width: 100%; background: #F4F1EA; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid #E5DFD3; }
.fig-img-wrap img { width: 100%; height: 100%; display: block; }
.fig-box figcaption { font-family: 'Inter', sans-serif; font-size: 9.8px; line-height: 1.3; color: #334155; margin-top: 4px; }
.fig-credit { color: var(--muted); font-style: italic; }

/* Primary Source Cards (A -> B -> C strict reading order) */
.source-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; align-items: stretch; }
.source-card { border: 1px solid #D3C8B6; border-top: 3px solid var(--tudor); background: #FFFFFF; padding: 8px 11px; display: flex; flex-direction: column; gap: 5px; }
.src-tone-verbatim { background: #FBF8F1; }
.src-tone-summary { background: #F6F8FB; border-top-color: var(--navy); }
.src-head { display: flex; align-items: center; gap: 7px; border-bottom: 1px solid #E5DDD0; padding-bottom: 4px; }
.src-tag { background: var(--tudor); color: #FFFFFF; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 2px 6px; border-radius: 2px; white-space: nowrap; }
.src-tone-summary .src-tag { background: var(--navy); }
.src-title { font-family: 'Inter', sans-serif; font-size: 11.2px; font-weight: 800; color: var(--navy); flex: 1; line-height: 1.22; }
.src-badge { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 700; color: var(--gold); border: 1px solid #DCCAA6; background: #FFFFFF; padding: 1px 6px; border-radius: 2px; white-space: nowrap; }
.src-compact .src-badge { display: none; }

.src-media-frame { width: 100%; background: #F4F1EA; border: 1px solid #E2DCD0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.src-img { width: 100%; height: 100%; object-fit: contain; display: block; }
.src-caption { font-family: 'Inter', sans-serif; font-size: 9.8px; line-height: 1.3; color: #334155; }

/* Hard Source Quote Floor: >= 12.6px (9.5pt) */
.source-body { font-size: 12.7px; line-height: 1.42; color: #1E293B; }
.src-verbatim { font-family: 'Lora', serif; font-style: italic; }
.src-summary { font-family: 'Inter', sans-serif; font-style: normal; }
.src-summary-pill { display: inline-block; align-self: flex-start; font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--navy); background: #E3EAF4; padding: 1px 6px; border-radius: 2px; }
.src-prov { font-family: 'Inter', sans-serif; font-size: 9.6px; color: var(--muted); font-style: italic; }
.src-q { margin-top: auto; background: #FFFFFF; border: 1px solid #DFD7C8; border-left: 3px solid var(--gold); padding: 4.5px 8px; font-family: 'Inter', sans-serif; font-size: 12.0px; line-height: 1.32; color: var(--navy); }
.src-compact .src-q { padding: 4px 7px; }

/* Digital Archive Bridge */
.digital-bridge {
  display: flex; align-items: center; gap: 9px; background: var(--navy); color: #F1F5F9;
  padding: 6.5px 11px; border-left: 4px solid var(--gold); font-family: 'Inter', sans-serif; font-size: 10.2px; line-height: 1.3;
}
.db-pill { background: var(--gold); color: var(--navy); font-weight: 800; font-size: 9.6px; text-transform: uppercase; padding: 2px 6px; border-radius: 2px; white-space: nowrap; }

/* ============ 7 VISUAL CONCEPT BREAKDOWN WIDGETS ============ */
.concept-widget { border: 1.5px solid #D3C5AB; border-top: 4px solid var(--gold); background: var(--ivory); padding: 9px 11px; }
.cw-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; border-bottom: 1px solid #DFD4BF; padding-bottom: 4px; margin-bottom: 7px; flex-wrap: wrap; }
.cw-kicker { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--tudor); }
.cw-title { font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 800; color: var(--navy); }
.cw-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.cw-card { background: #FFFFFF; border: 1px solid #DDD4C4; border-left: 3.5px solid var(--navy); padding: 6.5px 9px; }
.cw-accent-1, .cw-clash-b { border-left-color: var(--tudor); }
.cw-accent-2 { border-left-color: var(--gold); }
.cw-accent-3 { border-left-color: var(--green); }
.cw-badge { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; color: var(--tudor); margin-bottom: 2px; }
.cw-card-title { font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 800; color: var(--navy); margin-bottom: 2px; }
.cw-card-text { font-family: 'Inter', sans-serif; font-size: 10.2px; line-height: 1.32; color: #334155; }

.cw-table { width: 100%; border-collapse: collapse; background: #FFFFFF; font-family: 'Inter', sans-serif; }
.cw-table th { background: var(--navy); color: #F8E6BD; font-size: 10px; font-weight: 800; text-align: left; padding: 5px 8px; }
.cw-table td { border: 1px solid #DDD6C8; padding: 5.5px 8px; font-size: 10.2px; line-height: 1.32; vertical-align: top; color: #1E293B; }
.cw-crit { font-weight: 800; color: var(--navy); background: #F5F2EA; }
.cw-outcome { margin-top: 6px; background: var(--green-tint); border: 1px solid #BCD9C7; border-left: 3px solid var(--green); padding: 5px 8px; font-family: 'Inter', sans-serif; font-size: 10.2px; color: #1B4332; }

.cw-chain { display: grid; gap: 7px; }
.cw-step { background: #FFFFFF; border: 1px solid #DCD4C5; border-top: 3px solid var(--navy); padding: 6.5px 8px; }
.cw-shift { border-top-color: var(--tudor); }
.cw-step-date { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; color: var(--tudor); margin-bottom: 2px; }
.cw-step-title { font-family: 'Inter', sans-serif; font-size: 10.8px; font-weight: 800; color: var(--navy); margin-bottom: 2px; line-height: 1.2; }
.cw-step-text { font-family: 'Inter', sans-serif; font-size: 9.9px; line-height: 1.3; color: #334155; }
.cw-step-hinge { margin-top: 4px; padding-top: 3px; border-top: 1px dashed #DFD6C5; font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 700; color: var(--navy); }
.cw-anchor { background: var(--navy); color: #F8E6BD; padding: 5px 9px; font-family: 'Inter', sans-serif; font-size: 10.2px; margin-bottom: 7px; }

.cw-ripple-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.cw-ripple-card { background: #FFFFFF; border: 1px solid #DCD4C5; padding: 6.5px 8px; border-top: 4px solid var(--navy); }
.cw-rip-1 { border-top-color: #2A507D; }
.cw-rip-2 { border-top-color: var(--gold); }
.cw-rip-3 { border-top-color: var(--tudor); }
.cw-rip-badge { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; color: var(--tudor); margin-bottom: 2px; }

.cw-ripple-bands { display: flex; flex-direction: column; gap: 5px; }
.cw-band { display: grid; grid-template-columns: 158px 1fr; gap: 8px; align-items: center; background: #FFFFFF; border: 1px solid #DCD4C5; border-left: 5px solid var(--navy); padding: 6px 9px; }
.cw-band-1 { border-left-color: var(--gold); }
.cw-band-2 { border-left-color: var(--tudor); }
.cw-band-tag { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; color: var(--tudor); }
.cw-band-body { font-family: 'Inter', sans-serif; font-size: 10.2px; line-height: 1.32; color: #1E293B; }

.cw-bars { display: flex; flex-direction: column; gap: 6px; }
.cw-bar-row { background: #FFFFFF; border: 1px solid #E1D9CB; padding: 5px 8px; }
.cw-bar-meta { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; color: var(--navy); margin-bottom: 3px; }
.cw-bar-val { color: var(--tudor); }
.cw-bar-track { width: 100%; height: 10px; background: #E9E4DA; border-radius: 2px; overflow: hidden; margin-bottom: 3px; }
.cw-bar-fill { height: 100%; }
.cw-bar-detail { font-family: 'Inter', sans-serif; font-size: 9.8px; color: #475569; }

.cw-pyramid-wrap { display: grid; grid-template-columns: 74px 1fr 74px; gap: 8px; align-items: center; }
.cw-pyr-side { text-align: center; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; color: var(--navy); line-height: 1.25; }
.cw-pyr-side span { font-size: 20px; }
.cw-pyr-left { color: var(--green); }
.cw-pyr-right { color: var(--tudor); }
.cw-pyr-tiers { display: flex; flex-direction: column; align-items: center; gap: 5px; }
.cw-pyr-tier { background: #FFFFFF; border: 1px solid #D8CDBA; border-left: 4px solid var(--green); padding: 6px 10px; }
.cw-pyr-1 { border-left-color: var(--gold); }
.cw-pyr-2 { border-left-color: var(--tudor); }
.cw-pyr-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; }
.cw-pyr-rank { font-family: 'Inter', sans-serif; font-size: 10.8px; font-weight: 800; color: var(--navy); }
.cw-pyr-badge { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; background: var(--gold-soft); color: var(--navy); padding: 1px 6px; border-radius: 2px; }
.cw-pyr-role { font-family: 'Inter', sans-serif; font-size: 10.1px; line-height: 1.3; color: #334155; }

.cw-discuss { margin-top: 6px; background: #FFFFFF; border: 1px solid #E2DACB; border-left: 3px solid var(--tudor); padding: 4.5px 8px; font-family: 'Inter', sans-serif; font-size: 10.2px; line-height: 1.32; color: var(--navy); }

/* ============ CHAPTER PAGE 4: FAST RECALL + STACKED EXAM WORKSHOP ============ */
.ws-flow { display: flex; flex-direction: column; gap: 13px; }
.ws-plush .ws-flow { gap: 17px; }
.ws-plush .ew-model { padding: 13px 15px; }
.ws-plush .ew-model p { font-size: 13.3px; line-height: 1.50; }
.ws-plush .ew-your-turn { padding: 14px 16px; }
.ws-plush .ew-plan-lines { gap: 15px; }
.ws-compact .ws-flow { gap: 8.5px; }
.ws-compact .ew-model { padding: 7.5px 11px; }
.ws-compact .ew-model p { font-size: 12.2px; line-height: 1.38; margin-bottom: 4px; }
.ws-compact .ew-your-turn { padding: 8.5px 11px; }
.ws-compact .ew-plan-lines { gap: 8px; }
.ew-verdict-row { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; font-family: 'Inter', sans-serif; font-size: 10.4px; line-height: 1.38; }
.ew-v-bad { background: var(--rose-tint); border: 1px solid #E3C3CA; padding: 7px 10px; color: #4A1C26; }
.ew-v-good { background: var(--green-tint); border: 1px solid #B7D7C2; padding: 7px 10px; color: #163E29; }
.fr-box { border: 1px solid #C8D7EA; background: var(--blue-tint); padding: 9px 12px; }
.fr-head { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--navy); margin-bottom: 6px; }
.fr-ans-ref { color: var(--tudor); text-transform: none; }
.fr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; }
.fr-item { display: flex; gap: 6px; align-items: flex-start; font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.34; color: #1E293B; background: #FFFFFF; border: 1px solid #DCE5F0; padding: 5.5px 8px; }
.fr-num { background: var(--navy); color: #F8E6BD; font-size: 9.8px; font-weight: 800; padding: 1px 5px; border-radius: 2px; flex: 0 0 auto; }

.ew-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--navy); padding-bottom: 4px; }
.ew-pill { background: var(--tudor); color: #FFFFFF; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; padding: 3px 9px; border-radius: 2px; }
.ew-pill-16 { background: var(--navy); color: #F8E6BD; }
.ew-meta { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; color: var(--navy); }
.ew-stem-pair { display: flex; flex-direction: column; gap: 6px; }
.ew-stem { background: var(--ivory); border: 1px solid #DCD4C5; border-left: 4px solid var(--gold); padding: 8px 11px; font-family: 'Lora', serif; font-size: 13.4px; line-height: 1.38; color: var(--navy); }
.ew-inline-stim { display: flex; gap: 18px; margin-top: 4px; padding-left: 18px; font-family: 'Inter', sans-serif; font-size: 10.8px; color: #334155; }

.ew-stack { display: flex; flex-direction: column; gap: 9px; }
.ew-model { flex: 0 0 auto; border: 1px solid var(--border); padding: 9px 12px; }
.ew-dev { background: var(--rose-tint); border-color: #E3C3CA; border-left: 4px solid var(--tudor); }
.ew-grade9 { background: var(--green-tint); border-color: #B7D7C2; border-left: 4px solid var(--green); }
.ew-mlbl { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--tudor); margin-bottom: 5px; }
.ew-grade9 .ew-mlbl { color: var(--green); }
.ew-model p { font-family: 'Lora', serif; font-size: 12.8px; line-height: 1.44; color: #1E293B; margin-bottom: 5px; }
.ew-model p:last-child { margin-bottom: 0; }

.ew-tip { background: var(--gold-soft); border: 1px solid #E1D1B0; border-left: 4px solid var(--gold); padding: 7px 11px; font-family: 'Inter', sans-serif; font-size: 11px; line-height: 1.38; color: var(--navy); }

.ew-your-turn { border: 1.5px solid var(--navy); background: #FFFFFF; padding: 10px 13px; }
.ew-yt-head { font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 800; color: var(--navy); border-bottom: 1px solid var(--border); padding-bottom: 4px; margin-bottom: 7px; }
.ew-yt-stem { font-family: 'Lora', serif; font-size: 13.2px; font-weight: 700; color: var(--navy); margin-bottom: 6px; line-height: 1.36; }
.ew-stim-wrap { font-family: 'Inter', sans-serif; font-size: 10.6px; color: #334155; margin-bottom: 7px; }
.ew-stim-wrap ul { display: flex; gap: 20px; padding-left: 18px; margin-top: 2px; font-weight: 700; color: var(--navy); }
.ew-yt-checklist { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-family: 'Inter', sans-serif; font-size: 10.4px; line-height: 1.35; color: #1E293B; background: var(--ivory); border: 1px solid #E2DACB; padding: 8px 10px; }
.ew-yt-list { padding-left: 19px; font-family: 'Inter', sans-serif; font-size: 11.4px; line-height: 1.46; color: #1E293B; }
.ew-yt-list li { margin-bottom: 5px; }

.ew-plan-lines { margin-top: 9px; display: flex; flex-direction: column; gap: 12px; }
.ew-plan-lines > div { display: flex; align-items: baseline; gap: 8px; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 700; color: var(--navy); }
.ew-plan-lines span { white-space: nowrap; min-width: 92px; }
.ew-line { flex: 1; border-bottom: 1px solid #9AA5B4; height: 14px; display: inline-block; }
.ew-plan-compact { gap: 10px; }

/* ============ WHO'S WHO (pp. 62–65) ============ */
.ww-stack { display: flex; flex-direction: column; gap: 17px; }
.ww-card { display: grid; grid-template-columns: 102px 1fr; gap: 15px; border: 1px solid var(--border); border-left: 4.5px solid var(--navy); padding: 15px 16px; background: #FFFFFF; align-items: start; }
.ww-avatar { width: 102px; height: 128px; background: #F4F1EA; border: 1px solid #D5C8B0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.ww-avatar img { width: 100%; height: 100%; object-fit: contain; display: block; }
.ww-mono { background: linear-gradient(135deg, #14233C 0%, #2B3E5E 100%); color: #F8E6BD; font-family: 'Cinzel', serif; font-size: 32px; font-weight: 800; }
.ww-top { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 3px; }
.ww-top strong { font-family: 'Cinzel', serif; font-size: 15.6px; color: var(--navy); }
.ww-era { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; background: var(--tudor); color: #FFFFFF; padding: 1.5px 6px; border-radius: 2px; }
.ww-dates { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 700; color: var(--gold); margin-left: auto; }
.ww-role { font-family: 'Inter', sans-serif; font-size: 10.8px; font-weight: 700; color: var(--muted); margin-bottom: 6px; }
.ww-detail { font-family: 'Lora', serif; font-size: 13.1px; line-height: 1.48; color: #1E293B; margin-bottom: 8px; }
.ww-link { background: var(--blue-tint); border-left: 3px solid var(--navy); padding: 5.5px 9px; font-family: 'Inter', sans-serif; font-size: 10.6px; color: var(--navy); }

/* ============ GLOSSARY (pp. 66–69) ============ */
.gl-cont-title { font-family: 'Cinzel', serif; font-size: 15.5px; font-weight: 800; color: var(--navy); border-bottom: 1.5px solid var(--gold); padding-bottom: 5px; margin-bottom: 12px; }
.gl-cont-title span { color: var(--tudor); }
.gl-cols { column-count: 2; column-gap: 20px; }
.gl-letter { break-after: avoid; font-family: 'Cinzel', serif; font-size: 15px; font-weight: 800; color: var(--tudor); border-bottom: 1.5px solid var(--gold); margin: 10px 0 6px; padding-bottom: 2px; }
.gl-letter:first-child { margin-top: 0; }
.gl-entry { break-inside: avoid; margin-bottom: 13.5px; padding-bottom: 10px; border-bottom: 1px solid #ECE7DC; }
.gl-entry strong { font-family: 'Inter', sans-serif; font-size: 12px; color: var(--navy); }
.gl-pron { font-family: 'Inter', sans-serif; font-size: 9.9px; font-style: italic; color: var(--muted); }
.gl-entry p { font-family: 'Inter', sans-serif; font-size: 11.5px; line-height: 1.5; color: #334155; margin-top: 2.5px; }
.gl-drill-box { margin-top: 9px; border: 1px solid #C8D7EA; border-top: 4px solid var(--navy); background: var(--blue-tint); padding: 9px 12px; }
.gl-drill-box h4 { font-family: 'Cinzel', serif; font-size: 13px; color: var(--navy); margin-bottom: 6px; }
.gl-drill-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; font-family: 'Inter', sans-serif; font-size: 10.2px; line-height: 1.38; color: #1E293B; margin-bottom: 7px; }
.gl-drill-grid strong { color: var(--tudor); display: block; margin-bottom: 2px; }
.gl-drill-tip { background: #FFFFFF; border-left: 3.5px solid var(--gold); padding: 5.5px 9px; font-family: 'Inter', sans-serif; font-size: 10.2px; color: var(--navy); }
.gl-pairs-box { margin-top: 9px; border: 1px solid var(--border); border-top: 3.5px solid var(--tudor); background: var(--ivory); padding: 9px 12px; }
.gl-pairs-box h4 { font-family: 'Cinzel', serif; font-size: 12.6px; color: var(--navy); margin-bottom: 6px; }
.gl-pairs-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 9px; font-family: 'Inter', sans-serif; }
.gl-pairs-grid > div { background: #FFFFFF; border: 1px solid #E2DACB; border-left: 3px solid var(--gold); padding: 5px 7px; }
.gl-pairs-grid strong { display: block; font-size: 9.8px; color: var(--tudor); }
.gl-pairs-grid span { font-size: 9.5px; color: #334155; }

/* ============ SYNOPTIC (pp. 70–71) ============ */
.syn-table td, .syn-table th { font-size: 11.6px !important; padding: 17px 13px !important; line-height: 1.52 !important; }
.syn-table .cw-crit span { font-size: 10px; color: var(--tudor); font-weight: 700; }
.syn-thread-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 24px 0; }
.syn-tcard { border: 1px solid var(--border); border-top: 4px solid var(--navy); background: var(--ivory); padding: 18px 18px; }
.syn-tcard h4 { font-family: 'Inter', sans-serif; font-size: 12.2px; font-weight: 800; color: var(--tudor); margin-bottom: 7px; }
.syn-tcard p { font-family: 'Lora', serif; font-size: 13.4px; line-height: 1.52; color: #1E293B; }
.syn-plan-box { background: var(--navy); color: #FFFFFF; padding: 20px 20px; border-top: 4px solid var(--gold); }
.syn-plan-box h4 { font-family: 'Cinzel', serif; font-size: 15px; color: #F8E6BD; margin-bottom: 10px; }
.syn-weeks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; font-family: 'Inter', sans-serif; }
.syn-weeks > div { background: rgba(255,255,255,0.09); border: 1px solid rgba(229,193,123,0.4); padding: 11px 10px; }
.syn-weeks strong { display: block; font-size: 11px; color: #F8E6BD; margin-bottom: 4px; }
.syn-weeks span { font-size: 10.2px; line-height: 1.38; color: #E2E8F0; }

.sb-section { margin-bottom: 16px; }
.sb-sh { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #FFFFFF; background: var(--navy); padding: 6.5px 11px; margin-bottom: 9px; }
.sb-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.sb-list { display: flex; flex-direction: column; gap: 8px; }
.sb-card { border: 1px solid var(--border); border-left: 4px solid var(--gold); padding: 10px 12px; background: var(--ivory); }
.sb-meta { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; color: var(--tudor); margin-bottom: 3px; }
.sb-kt { color: var(--navy); }
.sb-card p { font-family: 'Lora', serif; font-size: 12.8px; line-height: 1.44; color: #1E293B; }
.sb-selfcheck { background: var(--green-tint); border: 1px solid #BCD9C7; border-left: 4px solid var(--green); padding: 11px 13px; font-family: 'Inter', sans-serif; font-size: 11px; line-height: 1.44; color: #1B4332; }

/* ============ ANSWER KEY (pp. 72–77) ============ */
.ak-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }
.ak-col { border: 1px solid var(--border); padding: 11px 12px; background: #FDFCFA; }
.ak-col-head { background: var(--navy); color: #FFFFFF; padding: 6.5px 9px; font-family: 'Inter', sans-serif; font-size: 11.2px; font-weight: 800; margin-bottom: 8px; display: flex; gap: 7px; align-items: baseline; }
.ak-col-head span { color: #F8E6BD; white-space: nowrap; }
.ak-sub { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--tudor); border-bottom: 1px solid #DFD7C8; margin: 8px 0 5px; padding-bottom: 2px; }
.ak-item { font-family: 'Inter', sans-serif; font-size: 10.4px; line-height: 1.42; color: #1E293B; margin-bottom: 6.5px; }
.ak-item strong { color: var(--navy); }
.ak-fr-grid { display: flex; flex-direction: column; gap: 3px; }
.ak-plush .ak-col { padding: 14px 15px; }
.ak-plush .ak-sub { margin: 11px 0 6px; }
.ak-plush .ak-item { font-size: 11.1px; line-height: 1.50; margin-bottom: 8.5px; }
.ak-plush .ak-fr-grid { gap: 5px; }
.ak-plush .ak-footer-tip { margin-top: 16px; padding: 11px 14px; font-size: 10.8px; }
.ak-airy .ak-col { padding: 16px 17px; }
.ak-airy .ak-sub { margin: 13px 0 7px; }
.ak-airy .ak-item { font-size: 11.5px; line-height: 1.56; margin-bottom: 10px; }
.ak-airy .ak-fr-grid { gap: 6px; }
.ak-airy .ak-footer-tip { margin-top: 18px; padding: 12px 15px; font-size: 11.0px; }
.ak-mid .ak-item { font-size: 10.0px; line-height: 1.38; margin-bottom: 5.5px; }
.ak-compact .ak-item { font-size: 9.7px; line-height: 1.32; margin-bottom: 4.5px; }
.ak-compact .ak-col { padding: 8px 10px; }
.ak-footer-tip { margin-top: 12px; background: var(--blue-tint); border: 1px solid #C8D7EA; border-left: 4px solid var(--navy); padding: 9px 12px; font-family: 'Inter', sans-serif; font-size: 10.4px; line-height: 1.4; color: var(--navy); }

/* ============ PROVENANCE (p. 78), HUB (p. 79), BACK COVER (p. 80) ============ */
.map-ans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-bottom: 11px; }
.ma-card { border: 1px solid #C8D7EA; border-top: 3px solid var(--navy); background: var(--blue-tint); padding: 9px 11px; }
.ma-card h4 { font-family: 'Inter', sans-serif; font-size: 10.3px; font-weight: 800; color: var(--navy); margin-bottom: 4px; }
.ma-card p { font-family: 'Inter', sans-serif; font-size: 9.8px; line-height: 1.38; color: #1E293B; }
.prov-title { font-family: 'Inter', sans-serif; font-size: 10.0px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--tudor); margin-bottom: 5px; }
.prov-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; align-items: start; margin-bottom: 11px; }
.prov-tbl { width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif; }
.prov-tbl th { background: var(--navy); color: #F8E6BD; font-size: 9.4px; padding: 4px 5px; text-align: left; }
.prov-tbl td { border-bottom: 1px solid #E6E0D4; font-size: 9.2px; padding: 3.1px 5px; color: #334155; line-height: 1.24; vertical-align: top; }
.prov-standards-box { border: 1px solid var(--border); border-top: 3.5px solid var(--gold); background: var(--ivory); padding: 10px 13px; margin-bottom: 9px; }
.prov-standards-box h4 { font-family: 'Cinzel', serif; font-size: 12.2px; font-weight: 800; color: var(--navy); margin-bottom: 6px; }
.psb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-family: 'Inter', sans-serif; font-size: 9.7px; line-height: 1.4; color: #334155; }
.psb-grid strong { display: block; color: var(--tudor); font-size: 9.9px; margin-bottom: 2px; }
.prov-foot { font-family: 'Inter', sans-serif; font-size: 9.5px; line-height: 1.38; color: var(--muted); border-top: 1px solid #DFD7C8; padding-top: 6px; }

.hub-hero { display: grid; grid-template-columns: 154px 1fr; gap: 20px; align-items: center; background: var(--navy); color: #FFFFFF; padding: 24px 24px; border-bottom: 5px solid var(--gold); margin-bottom: 20px; }
.hub-qr-big { background: #FFFFFF; padding: 10px; width: 154px; height: 154px; }
.hub-qr-big svg { width: 100%; height: 100%; display: block; }
.hub-hero h2 { font-family: 'Cinzel', serif; font-size: 25px; margin-bottom: 8px; line-height: 1.16; }
.hub-hero p { font-family: 'Lora', serif; font-size: 13.4px; line-height: 1.5; color: #E2E8F0; }
.hub-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
.hub-card { border: 1px solid var(--border); border-top: 4px solid var(--tudor); background: var(--ivory); padding: 17px 18px; }
.hub-card h3 { font-family: 'Cinzel', serif; font-size: 15.5px; color: var(--navy); margin-bottom: 6px; }
.hub-card p { font-family: 'Lora', serif; font-size: 13.1px; line-height: 1.5; color: #334155; }
.hub-series { border: 1px solid var(--border); padding: 16px 18px; margin-bottom: 18px; }
.hub-series h4 { font-family: 'Cinzel', serif; font-size: 14.5px; color: var(--navy); border-bottom: 1.5px solid var(--gold); padding-bottom: 5px; margin-bottom: 11px; }
.hub-series-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px 16px; font-family: 'Inter', sans-serif; }
.hub-series-grid > div { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px dashed #DFD6C5; padding-bottom: 6px; font-size: 11px; }
.hub-series-grid strong { color: var(--navy); }
.hub-series-grid span { color: var(--tudor); font-weight: 700; font-size: 10px; }
.hub-routine { border: 1px solid var(--border); border-top: 4px solid var(--gold); background: var(--ivory); padding: 15px 17px; margin-bottom: 18px; }
.hub-routine h4 { font-family: 'Cinzel', serif; font-size: 14px; color: var(--navy); margin-bottom: 10px; }
.hr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; font-family: 'Inter', sans-serif; }
.hr-grid > div { background: #FFFFFF; border: 1px solid #DFD7C8; padding: 10px 11px; }
.hr-grid span { display: inline-flex; width: 20px; height: 20px; border-radius: 50%; background: var(--navy); color: #F8E6BD; font-weight: 800; font-size: 10.5px; align-items: center; justify-content: center; margin-right: 6px; }
.hr-grid strong { font-size: 11px; color: var(--navy); }
.hr-grid p { font-size: 10.2px; line-height: 1.4; color: #334155; margin-top: 5px; }
.hub-note { background: var(--blue-tint); border: 1px solid #C8D7EA; border-left: 4px solid var(--navy); padding: 14px 16px; font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.48; color: var(--navy); }

.back-cover-page { background: var(--navy); color: #FFFFFF; justify-content: space-between; }
.bc-top-rule { height: 10px; background: var(--gold); }
.bc-body { padding: 54px 58px 34px; display: flex; flex-direction: column; gap: 22px; flex: 1; }
.bc-brand { font-family: 'Cinzel', serif; font-size: 24px; font-weight: 800; letter-spacing: 0.16em; }
.bc-brand span { color: #E5C17B; }
.bc-eyebrow { font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #E5C17B; }
.bc-title { font-family: 'Cinzel', serif; font-size: 40px; line-height: 1.1; }
.bc-title span { color: #E5C17B; font-size: 28px; letter-spacing: 0.18em; }
.bc-lead { font-family: 'Lora', serif; font-size: 15.6px; line-height: 1.56; color: #E2E8F0; max-width: 620px; }
.bc-kts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.bc-kt { background: rgba(255,255,255,0.08); border: 1px solid rgba(229,193,123,0.45); border-top: 4px solid var(--gold); padding: 14px; }
.bc-kt strong { font-family: 'Inter', sans-serif; font-size: 11.4px; text-transform: uppercase; letter-spacing: 0.08em; color: #F8E6BD; display: block; margin-bottom: 5px; }
.bc-kt span { font-family: 'Lora', serif; font-size: 13px; line-height: 1.38; color: #FFFFFF; }
.bc-bullets { display: grid; grid-template-columns: 1fr 1fr; gap: 11px 18px; font-family: 'Inter', sans-serif; font-size: 12.2px; line-height: 1.44; color: #F1F5F9; padding: 18px 20px; background: rgba(255,255,255,0.05); border-left: 4px solid var(--tudor); }
.bc-meta-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; border-top: 1px solid rgba(229,193,123,0.4); padding-top: 16px; font-family: 'Inter', sans-serif; }
.bc-meta-strip strong { display: block; font-size: 9.8px; text-transform: uppercase; letter-spacing: 0.08em; color: #E5C17B; margin-bottom: 3px; }
.bc-meta-strip span { font-size: 11.4px; color: #FFFFFF; font-weight: 700; }
.bc-footer { background: #0E192B; border-top: 2px solid var(--gold); padding: 20px 58px; font-family: 'Inter', sans-serif; font-size: 10.6px; color: #CBD5E1; line-height: 1.48; }
.bc-footer strong { color: #F8E6BD; }
.bc-disc { margin-top: 5px; font-size: 9.6px; color: #94A3B8; }
`;

function wrapDocument(bodyHtml) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><style>${CSS}</style></head><body>${bodyHtml}</body></html>`;
}

// =========================================================================
// MAIN COMPILE + FAST 2-PHASE PER-PAGE BALANCER + 8 HARD GATES
// =========================================================================
async function measureHtmlOnPage(mPage, pagesHtml) {
  await mPage.setContent(wrapDocument(pagesHtml.join('\n')), { waitUntil: 'load' });
  await mPage.evaluate(() => document.fonts.ready);
  return mPage.evaluate(() => {
    const secs = [...document.querySelectorAll('.page')];
    return secs.map((s) => {
      const sRect = s.getBoundingClientRect();
      const footer = s.querySelector('.running-footer');
      const fRect = footer ? footer.getBoundingClientRect() : null;
      let maxBot = 0;
      const flow = s.querySelector('.ch-flow, .ws-flow');
      if (flow) {
        for (const el of flow.children) {
          const r = el.getBoundingClientRect();
          if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
        }
      } else {
        for (const el of s.children) {
          if (el === footer || el.classList.contains('running-header')) continue;
          const r = el.getBoundingClientRect();
          if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
        }
      }
      const overflow = Math.max(0, Math.round(s.scrollHeight - s.clientHeight));
      const trueGap = fRect ? Math.round(fRect.top - maxBot) : Math.round(sRect.bottom - maxBot);
      return { overflow, trueGap };
    });
  });
}

function buildSrcByStage(curatedSources) {
  const srcByStage = new Map();
  for (const s of curatedSources) {
    const st = Math.max(1, Math.min(5, Number(s.target_stage) || 1));
    if (!srcByStage.has(st)) srcByStage.set(st, []);
    srcByStage.get(st).push(s);
  }
  for (const arr of srcByStage.values()) arr.sort((a, b) => a.letter.localeCompare(b.letter));
  return srcByStage;
}

async function main() {
  console.log(`\n=== HistoryStep Student Textbook Engine ===`);
  console.log(`Unit: ${ARGS.unit} | Mode: ${ARGS.mode} | Out: ${ARGS.out}`);

  const hubQr = await makeQr('https://historystep.co.uk/#unit=eee');
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });

  try {
    const mPage = await browser.newPage();
    await mPage.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });

    // 1. Front Matter (pp. 1–7) & KT Dividers (record exact assets cleanly)
    TRACK_ASSETS = true;
    const frontPages = await renderFrontMatter();
    const ktSpread1 = renderKtSpread(1);
    const ktSpread2 = renderKtSpread(2);
    const ktSpread3 = renderKtSpread(3);

    // 2. Chapters 1–12 with 2-Phase Independent Per-Page Balancing
    const chapterPagesByNum = new Map();
    const fastRecallMap = new Map();

    const SPLIT_PLANS = [
      { split: [1, 2], widgetShift: false },
      { split: [1, 2], widgetShift: true },
      { split: [2, 1], widgetShift: false },
      { split: [2, 1], widgetShift: true },
      { split: [2, 2], widgetShift: false },
      { split: [2, 2], widgetShift: true },
    ];

    for (let chNum = 1; chNum <= 12; chNum++) {
      const lesson = unitData.lessons[chNum - 1];
      const qrSvg = await makeQr(`https://historystep.co.uk/#unit=eee&lesson=${lesson.id}`);
      const curatedSources = getCuratedSources(lesson, chNum);
      const srcByStage = buildSrcByStage(curatedSources);
      const figures = await pickChapterFigures(lesson, curatedSources, chNum);
      const widget = getPrimaryWidget(lesson, chNum);
      const fastRecall = pickFastRecallQuestions(lesson);
      fastRecallMap.set(chNum, fastRecall);
      const vocabTerms = (lesson.vocab || lesson.vocabulary || []).slice(0, 6);

      // Phase A: Choose best stage split where EVERY page fits at 0px overflow (and balanced natural load)
      TRACK_ASSETS = false;
      let chosenSplit = null;
      for (const plan of SPLIT_PLANS) {
        const [n1, n2] = plan.split;
        const pageStages = [
          [...Array(n1).keys()],
          [...Array(n2).keys()].map((x) => x + n1),
          [...Array(5 - n1 - n2).keys()].map((x) => x + n1 + n2),
        ];
        const homeP = widget ? pageStages.findIndex((arr) => arr.includes(Math.max(0, widget.stage - 1))) : -1;
        const wTargetP = widget ? (plan.widgetShift && homeP >= 0 && homeP < 2 ? homeP + 1 : homeP) : -1;
        const baseOpt = { density: 'compact', figMaxH: 130, srcMaxH: 108, showPrologue: false, showChrono: false, figMap: new Map() };
        const htmls = [];
        for (let pIdx = 0; pIdx < 3; pIdx++) {
          const wMode = widget && pIdx === wTargetP ? (plan.widgetShift && homeP !== wTargetP ? 'top' : 'anchor') : null;
          htmls.push(await renderChapterSinglePage(lesson, chNum, pIdx, pageStages, srcByStage, widget, wMode, qrSvg, baseOpt, vocabTerms));
        }
        const stats = await measureHtmlOnPage(mPage, htmls);
        const maxOvf = Math.max(...stats.map((s) => s.overflow));
        const maxGap = Math.max(...stats.map((s) => s.trueGap));
        const spread = maxGap - Math.min(...stats.map((s) => s.trueGap));
        const score = maxOvf > 0 ? 100000 + maxOvf : maxGap * 0.7 + spread * 0.3;
        if (!chosenSplit || score < chosenSplit.score) {
          chosenSplit = { plan, pageStages, homeP, wTargetP, baseStats: stats, maxOvf, score };
        }
      }

      const { pageStages, homeP, wTargetP, plan } = chosenSplit;

      // Phase B: Measure unloaded gap per page first, then assign curated figure(s) to the LIGHTEST page(s)!
      // Ensures Ch 4/5/7/9/10/11 place their single curated figure where the page actually needs balance (never stranding p2 empty!).
      const baseNoFigOpt = { density: 'normal', showPrologue: true, figMaxH: 185, srcMaxH: 185, figMap: new Map() };
      const unloadedGaps = [];
      for (let pIdx = 0; pIdx < 3; pIdx++) {
        const wMode = widget && pIdx === wTargetP ? (plan.widgetShift && homeP !== wTargetP ? 'top' : 'anchor') : null;
        const h = await renderChapterSinglePage(lesson, chNum, pIdx, pageStages, srcByStage, widget, wMode, qrSvg, baseNoFigOpt, vocabTerms);
        const [st] = await measureHtmlOnPage(mPage, [h]);
        unloadedGaps.push({ pIdx, gap: st.overflow > 0 ? -st.overflow : st.trueGap });
      }
      const pagesByLightest = [...unloadedGaps].sort((a, b) => b.gap - a.gap).map((x) => x.pIdx);
      const figAssignedByPage = new Map([[0, []], [1, []], [2, []]]);
      const usedFigIdxs = new Set();
      figures.forEach((fig, fIdx) => {
        // Assign figure to lightest page that doesn't already hold a curated figure (or lightest overall if >3 figs)
        const target = pagesByLightest.find((p) => figAssignedByPage.get(p).length === 0) ?? pagesByLightest[0];
        figAssignedByPage.get(target).push(fig);
        usedFigIdxs.add(fIdx);
      });
      // Re-run candidate search in lightest-first or 0..2 order using ONLY each page's assigned curated figure(s)
      const winningOpts = [];
      const winningStats = [];
      for (let pIdx = 0; pIdx < 3; pIdx++) {
        const wMode = widget && pIdx === wTargetP ? (plan.widgetShift && homeP !== wTargetP ? 'top' : 'anchor') : null;
        const pStages1 = pageStages[pIdx].map((s) => s + 1);
        const freeSideStage = pStages1.find((s) => s !== 1 && !srcByStage.has(s)) || null;
        const assigned = figAssignedByPage.get(pIdx) || [];
        const stageFig = freeSideStage && assigned.length ? assigned[0] : null;
        const bandFig = assigned.length > 1 ? assigned[1] : (!stageFig && assigned.length ? assigned[0] : (assigned.length ? assigned[0] : null));

        const cands = [];
        const addC = (o) => cands.push(o);
        if (pIdx === 0) {
          if (bandFig && !assigned.includes(stageFig)) {
            addC({ density: 'airy', showPrologue: true, extraBandFig: bandFig, bandH: 265, figMaxH: 215, srcMaxH: 205 });
            addC({ density: 'plush', showPrologue: true, extraBandFig: bandFig, bandH: 270, figMaxH: 215, srcMaxH: 210 });
            addC({ density: 'plush', showPrologue: true, extraBandFig: bandFig, bandH: 225, figMaxH: 205, srcMaxH: 195 });
            addC({ density: 'plush', showPrologue: true, extraBandFig: bandFig, bandH: 185, figMaxH: 195, srcMaxH: 180 });
            addC({ density: 'normal', showPrologue: true, extraBandFig: bandFig, bandH: 225, figMaxH: 195, srcMaxH: 185 });
            addC({ density: 'normal', showPrologue: true, extraBandFig: bandFig, bandH: 185, figMaxH: 180, srcMaxH: 170 });
            addC({ density: 'normal', showPrologue: true, extraBandFig: bandFig, bandH: 155, figMaxH: 165, srcMaxH: 150 });
            addC({ density: 'compact', showPrologue: true, extraBandFig: bandFig, bandH: 145, figMaxH: 150, srcMaxH: 140 });
            addC({ density: 'compact', showPrologue: false, extraBandFig: bandFig, bandH: 140, figMaxH: 145, srcMaxH: 130 });
          } else if (stageFig) {
            const fm1 = new Map(); fm1.set(freeSideStage, { fig: stageFig, asBand: false });
            addC({ density: 'airy', showPrologue: true, figMap: fm1, figMaxH: 225, srcMaxH: 205 });
            addC({ density: 'plush', showPrologue: true, figMap: fm1, figMaxH: 210, srcMaxH: 195 });
            addC({ density: 'normal', showPrologue: true, figMap: fm1, figMaxH: 190, srcMaxH: 175 });
            addC({ density: 'compact', showPrologue: true, figMap: fm1, figMaxH: 160, srcMaxH: 145 });
            addC({ density: 'airy', showPrologue: true, extraBandFig: stageFig, bandH: 255, figMaxH: 210, srcMaxH: 205 });
            addC({ density: 'plush', showPrologue: true, extraBandFig: stageFig, bandH: 220, figMaxH: 200, srcMaxH: 190 });
            addC({ density: 'normal', showPrologue: true, extraBandFig: stageFig, bandH: 180, figMaxH: 180, srcMaxH: 165 });
          }
          if (!assigned.length) {
            addC({ density: 'airy', showPrologue: true, figMaxH: 225, srcMaxH: 210 });
            addC({ density: 'plush', showPrologue: true, figMaxH: 210, srcMaxH: 195 });
            addC({ density: 'normal', showPrologue: true, figMaxH: 185, srcMaxH: 175 });
            addC({ density: 'normal', showPrologue: false, figMaxH: 175, srcMaxH: 165 });
            addC({ density: 'compact', showPrologue: true, figMaxH: 150, srcMaxH: 140 });
            addC({ density: 'compact', showPrologue: false, figMaxH: 135, srcMaxH: 112 });
          }
        } else if (pIdx === 1) {
          const fm1 = new Map();
          if (stageFig) fm1.set(freeSideStage, { fig: stageFig, asBand: false });
          if (stageFig && bandFig && stageFig !== bandFig) {
            addC({ density: 'airy', figMap: fm1, extraBandFig: bandFig, bandH: 215, figMaxH: 235, srcMaxH: 195 });
            addC({ density: 'plush', figMap: fm1, extraBandFig: bandFig, bandH: 205, figMaxH: 230, srcMaxH: 185 });
            addC({ density: 'normal', figMap: fm1, extraBandFig: bandFig, bandH: 185, figMaxH: 220, srcMaxH: 165 });
            addC({ density: 'compact', figMap: fm1, extraBandFig: bandFig, bandH: 145, figMaxH: 195, srcMaxH: 135 });
          }
          if (bandFig && stageFig !== bandFig) {
            addC({ density: 'airy', extraBandFig: bandFig, bandH: 245, figMaxH: 205, srcMaxH: 200 });
            addC({ density: 'plush', extraBandFig: bandFig, bandH: 225, figMaxH: 195, srcMaxH: 185 });
            addC({ density: 'normal', extraBandFig: bandFig, bandH: 190, figMaxH: 180, srcMaxH: 165 });
            addC({ density: 'compact', extraBandFig: bandFig, bandH: 150, figMaxH: 145, srcMaxH: 135 });
          }
          if (stageFig) {
            const fmBand = new Map();
            fmBand.set(freeSideStage, { fig: stageFig, asBand: true });
            addC({ density: 'airy', extraBandFig: stageFig, bandH: 265, figMaxH: 225, srcMaxH: 205 });
            addC({ density: 'plush', extraBandFig: stageFig, bandH: 235, figMaxH: 215, srcMaxH: 195 });
            addC({ density: 'normal', extraBandFig: stageFig, bandH: 195, figMaxH: 190, srcMaxH: 175 });
            addC({ density: 'airy', figMap: fmBand, bandH: 240, figMaxH: 225, srcMaxH: 205 });
            addC({ density: 'plush', figMap: fmBand, bandH: 210, figMaxH: 215, srcMaxH: 195 });
            addC({ density: 'airy', figMap: fm1, figMaxH: 240, srcMaxH: 210 });
            addC({ density: 'plush', figMap: fm1, figMaxH: 225, srcMaxH: 195 });
            addC({ density: 'normal', figMap: fm1, figMaxH: 205, srcMaxH: 175 });
            addC({ density: 'compact', figMap: fm1, figMaxH: 165, srcMaxH: 145 });
          }
          if (!assigned.length) {
            addC({ density: 'airy', figMaxH: 225, srcMaxH: 225 });
            addC({ density: 'plush', figMaxH: 205, srcMaxH: 205 });
            addC({ density: 'normal', figMaxH: 185, srcMaxH: 175 });
            addC({ density: 'compact', figMaxH: 150, srcMaxH: 145 });
            addC({ density: 'compact', figMaxH: 120, srcMaxH: 105 });
          }
        } else {
          // pIdx === 2 (NO redundant chronology strip!)
          const fm1 = new Map();
          if (stageFig) fm1.set(freeSideStage, { fig: stageFig, asBand: false });
          if (stageFig && bandFig && stageFig !== bandFig) {
            addC({ density: 'airy', figMap: fm1, extraBandFig: bandFig, bandH: 245, figMaxH: 230, srcMaxH: 195 });
            addC({ density: 'plush', figMap: fm1, extraBandFig: bandFig, bandH: 225, figMaxH: 220, srcMaxH: 180 });
            addC({ density: 'normal', figMap: fm1, extraBandFig: bandFig, bandH: 195, figMaxH: 200, srcMaxH: 165 });
            addC({ density: 'compact', figMap: fm1, extraBandFig: bandFig, bandH: 150, figMaxH: 160, srcMaxH: 140 });
          }
          if (bandFig && stageFig !== bandFig) {
            addC({ density: 'airy', extraBandFig: bandFig, bandH: 265, figMaxH: 215, srcMaxH: 205 });
            addC({ density: 'plush', extraBandFig: bandFig, bandH: 245, figMaxH: 205, srcMaxH: 190 });
            addC({ density: 'plush', extraBandFig: bandFig, bandH: 205, figMaxH: 190, srcMaxH: 175 });
            addC({ density: 'normal', extraBandFig: bandFig, bandH: 220, figMaxH: 190, srcMaxH: 175 });
            addC({ density: 'normal', extraBandFig: bandFig, bandH: 175, figMaxH: 170, srcMaxH: 155 });
            addC({ density: 'compact', extraBandFig: bandFig, bandH: 145, figMaxH: 145, srcMaxH: 135 });
          }
          if (stageFig) {
            const fmBand = new Map();
            fmBand.set(freeSideStage, { fig: stageFig, asBand: true });
            addC({ density: 'airy', extraBandFig: stageFig, bandH: 265, figMaxH: 220, srcMaxH: 205 });
            addC({ density: 'plush', extraBandFig: stageFig, bandH: 235, figMaxH: 210, srcMaxH: 190 });
            addC({ density: 'normal', extraBandFig: stageFig, bandH: 195, figMaxH: 190, srcMaxH: 175 });
            addC({ density: 'airy', figMap: fmBand, bandH: 255, figMaxH: 220, srcMaxH: 205 });
            addC({ density: 'plush', figMap: fmBand, bandH: 225, figMaxH: 210, srcMaxH: 190 });
            addC({ density: 'airy', figMap: fm1, figMaxH: 255, srcMaxH: 210 });
            addC({ density: 'plush', figMap: fm1, figMaxH: 235, srcMaxH: 195 });
            addC({ density: 'normal', figMap: fm1, figMaxH: 205, srcMaxH: 175 });
            addC({ density: 'compact', figMap: fm1, figMaxH: 165, srcMaxH: 145 });
          }
          if (!assigned.length) {
            addC({ density: 'airy', figMaxH: 220, srcMaxH: 220 });
            addC({ density: 'plush', figMaxH: 200, srcMaxH: 200 });
            addC({ density: 'comfy', figMaxH: 190, srcMaxH: 190 });
            addC({ density: 'normal', figMaxH: 180, srcMaxH: 175 });
            addC({ density: 'compact', figMaxH: 145, srcMaxH: 135 });
            addC({ density: 'compact', figMaxH: 120, srcMaxH: 105 });
          }
        }

        let bestP = null;
        for (const opt of cands) {
          const h = await renderChapterSinglePage(lesson, chNum, pIdx, pageStages, srcByStage, widget, wMode, qrSvg, opt, vocabTerms);
          const [st] = await measureHtmlOnPage(mPage, [h]);
          const targetPenalty = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 16 ? 3000 + (16 - st.trueGap) : (st.trueGap <= 115 ? Math.abs(st.trueGap - 56) : st.trueGap * 4));
          if (!bestP || targetPenalty < bestP.score) {
            bestP = { opt, st, score: targetPenalty };
          }
          if (st.overflow === 0 && st.trueGap >= 22 && st.trueGap <= 88) break;
        }
        // Return unused figures back to pool if bestP didn't use them!
        if (stageFig && !(bestP.opt.figMap && [...bestP.opt.figMap.values()].some((x) => x.fig === stageFig))) {
          usedFigIdxs.delete(figures.indexOf(stageFig));
        }
        if (bandFig && bestP.opt.extraBandFig !== bandFig) {
          usedFigIdxs.delete(figures.indexOf(bandFig));
        }
        winningOpts.push(bestP.opt);
        winningStats.push(bestP.st);
      }

      // Render final winning 3 pages with sequential Figure 1, Figure 2... numbering & exact asset tracking!
      let figSeq = 1;
      for (const opt of winningOpts) {
        if (opt.figMap) {
          for (const val of opt.figMap.values()) val.fig.figNum = figSeq++;
        }
        if (opt.extraBandFig) opt.extraBandFig.figNum = figSeq++;
      }
      TRACK_ASSETS = true;
      const finalChPages = [];
      for (let pIdx = 0; pIdx < 3; pIdx++) {
        const wMode = widget && pIdx === wTargetP ? (plan.widgetShift && homeP !== wTargetP ? 'top' : 'anchor') : null;
        finalChPages.push(await renderChapterSinglePage(lesson, chNum, pIdx, pageStages, srcByStage, widget, wMode, qrSvg, winningOpts[pIdx], vocabTerms));
      }

      // Pick best Workshop (Page 4) density automatically!
      const wsCands = [
        { plush: false, essayParas: 3 },
        { plush: true, essayParas: 2 },
        { plush: false, essayParas: 2 },
        { compact: true, essayParas: 2 },
      ];
      let bestWs = null;
      for (const wc of wsCands) {
        const p4Html = renderChapterPage4(lesson, chNum, fastRecall, wc);
        const [st] = await measureHtmlOnPage(mPage, [p4Html]);
        const sc = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 12 ? 3000 + (12 - st.trueGap) : (st.trueGap <= 95 ? Math.abs(st.trueGap - 45) : st.trueGap * 4));
        if (!bestWs || sc < bestWs.sc) bestWs = { p4Html, st, sc, wc };
        if (st.overflow === 0 && st.trueGap >= 16 && st.trueGap <= 72) break;
      }

      chapterPagesByNum.set(chNum, [...finalChPages, bestWs.p4Html]);
      console.log(
        `  Ch ${String(chNum).padStart(2, '0')}: split=${plan.split[0]}-${plan.split[1]}-${5 - plan.split[0] - plan.split[1]} figs=${figSeq - 1} | ovf=[${[...winningStats, bestWs.st].map((s) => s.overflow).join(',')}] | gaps=[${[...winningStats, bestWs.st].map((s) => s.trueGap).join(', ')}]px`
      );
    }

    // Check Answer Key pages (auto-tune bullets/compact per 2-chapter spread for 0px overflow & <=95px gap!)
    const akPages = [];
    for (let pIdx = 0; pIdx < 6; pIdx++) {
      const pg = 72 + pIdx;
      const chA = pIdx * 2 + 1;
      const chB = chA + 1;
      const c = runningChrome(pg, 'Complete Answer Key', `Chapters ${chA} & ${chB}`);
      const renderAkVariant = (bullets, compactCls) => {
        const renderCol = (chNum) => {
          const l = unitData.lessons[chNum - 1];
          const saList = stageAnswersRaw.lessons?.[l.id] || [];
          const curSrc = getCuratedSources(l, chNum);
          const fr = fastRecallMap.get(chNum) || [];
          const cleanTitle = l.title.replace(/^KT\s+\d+\.\d+:\s*/, '');
          const stHtml = [1, 2, 3, 4, 5]
            .map((stNum) => {
              const entry = saList.find((x) => Number(x.stage) === stNum);
              const bl = (entry?.passage || []).slice(0, bullets).map((b) => stripTags(b.bullet || b.text || b));
              return `<div class="ak-item"><strong>S${stNum}:</strong> ${esc(bl.length ? bl.join(' • ') : 'Refer to narrative stage.')}</div>`;
            }).join('');
          const srcHtml = curSrc.map((s) => `<div class="ak-item"><strong>Source ${esc(s.letter)}:</strong> ${esc(stripTags(s.model_answer || s.answer || ''))}</div>`).join('');
          const frHtml = fr.map((q, i) => `<div class="ak-item"><strong>Q${i + 1}:</strong> ${esc(stripTags(q.answer || q.a))}</div>`).join('');
          return `<div class="ak-col"><div class="ak-col-head"><span>Ch ${chNum}</span> ${esc(cleanTrim(cleanTitle, 44))}</div><div class="ak-sub">Stage 1&ndash;5 Checks</div>${stHtml}<div class="ak-sub">Sources ${curSrc.length === 1 ? 'A' : `A&ndash;${curSrc[curSrc.length - 1].letter}`}</div>${srcHtml}<div class="ak-sub">Fast Recall Sprint (Page ${chapterStartPage(chNum) + 3})</div><div class="ak-fr-grid">${frHtml}</div></div>`;
        };
        return `<section class="page ${c.sideCls} interior-page ak-page ${compactCls}" data-page="${pg}" data-kind="answer-key-${pg}">${c.hdr}${pIdx === 0 ? `<div class="fm-eyebrow">Back-of-Book Answer Key &middot; All 12 Chapters</div><h2 class="fm-title" style="margin-bottom:8px;">Stage Checks, Sources &amp; Fast Recall Answers</h2>` : `<div class="gl-cont-title">Answer Key &middot; <span>Chapters ${chA} &amp; ${chB}</span></div>`}<div class="ak-two-col">${renderCol(chA)}${renderCol(chB)}</div><div class="ak-footer-tip"><strong>How to Self-Mark Effectively:</strong> Tick every accurate fact, name, or date you recalled. Highlight any missing detail in yellow and revisit the matching <strong>Stage Check</strong> or <strong>Source Question</strong> before your next timed mock.</div>${c.ftr}</section>`;
      };
      const variants = [
        renderAkVariant(3, 'ak-airy'),
        renderAkVariant(3, 'ak-plush'),
        renderAkVariant(3, ''),
        renderAkVariant(3, 'ak-mid'),
        renderAkVariant(2, 'ak-plush'),
        renderAkVariant(2, ''),
        renderAkVariant(3, 'ak-compact'),
      ];
      let bestAk = variants[0];
      let bestScore = Infinity;
      for (const vh of variants) {
        const [st] = await measureHtmlOnPage(mPage, [vh]);
        const sc = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 16 ? 3000 + (16 - st.trueGap) : (st.trueGap <= 115 ? Math.abs(st.trueGap - 55) : st.trueGap * 4));
        if (sc < bestScore) { bestScore = sc; bestAk = vh; }
        if (st.overflow === 0 && st.trueGap >= 20 && st.trueGap <= 95) break;
      }
      akPages.push(bestAk);
    }

    await mPage.close();

    // 3. Assemble ALL 80 pages in exact facing-spread order
    const allPages = [
      ...frontPages, // pp. 1–7
      ...ktSpread1, // pp. 8–9
      ...chapterPagesByNum.get(1),
      ...chapterPagesByNum.get(2),
      ...chapterPagesByNum.get(3),
      ...chapterPagesByNum.get(4), // pp. 10–25
      ...ktSpread2, // pp. 26–27
      ...chapterPagesByNum.get(5),
      ...chapterPagesByNum.get(6),
      ...chapterPagesByNum.get(7),
      ...chapterPagesByNum.get(8), // pp. 28–43
      ...ktSpread3, // pp. 44–45
      ...chapterPagesByNum.get(9),
      ...chapterPagesByNum.get(10),
      ...chapterPagesByNum.get(11),
      ...chapterPagesByNum.get(12), // pp. 46–61
      ...renderWhosWhoPages(), // pp. 62–65
      ...renderGlossaryPages(), // pp. 66–69
      ...renderSynopticPages(), // pp. 70–71
      ...akPages, // pp. 72–77
      ...renderProvenanceAndHubAndBackCover(hubQr), // pp. 78–80
    ];

    if (allPages.length !== 80) {
      throw new Error(`EXACT PAGE COUNT GATE FAILED: Expected 80 pages, got ${allPages.length}`);
    }

    const fullHtml = wrapDocument(allPages.join('\n'));
    if (ARGS.keepHtml) {
      fs.mkdirSync(path.dirname(ARGS.keepHtml), { recursive: true });
      fs.writeFileSync(ARGS.keepHtml, fullHtml, 'utf8');
    }

    // 4. Full-Document Verification Pass (All 8 Hard Automated Gates!)
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.setContent(fullHtml, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    const audit = await page.evaluate(() => {
      const secs = [...document.querySelectorAll('.page')];
      const overflows = [];
      const largeGaps = [];
      const allGaps = [];
      const fontViolations = [];
      const srcByCh = {};
      const inlinePdIssues = [];
      const figEllipsisIssues = [];
      const sideMismatches = [];

      for (const s of secs) {
        const pg = Number(s.getAttribute('data-page'));
        const kind = s.getAttribute('data-kind');
        const ovf = Math.round(s.scrollHeight - s.clientHeight);
        if (ovf > 1) overflows.push({ pg, kind, ovf });

        // Regression check: zero inline Public Domain / CC0 labels outside p.2 (Imprint), p.78 (Provenance), p.80 (Back Cover legal line)
        if (![2, 78, 80].includes(pg)) {
          const txt = s.innerText || '';
          const m = txt.match(/\b(?:Public Domain|CC0(?:\s+1\.0)?)\b/i);
          if (m) inlinePdIssues.push({ pg, kind, match: m[0] });
        }

        // Regression check: zero mid-sentence ellipsis cuts on .fig-box figcaption
        s.querySelectorAll('.fig-box figcaption').forEach((fc) => {
          const t = (fc.innerText || '').trim();
          if (/(?:…|\.{3})$/.test(t)) figEllipsisIssues.push({ pg, text: t.slice(-60) });
        });

        // Side figure vs prose height balance telemetry
        s.querySelectorAll('.stage-with-fig').forEach((row) => {
          const proseEl = row.querySelector('.stage-prose-col');
          const figEl = row.querySelector('.fig-box');
          if (proseEl && figEl) {
            const pH = Math.round(proseEl.getBoundingClientRect().height);
            const fH = Math.round(figEl.getBoundingClientRect().height);
            sideMismatches.push({ pg, pH, fH, diff: Math.abs(pH - fH) });
          }
        });

        // TRUE leaf gap check on ALL 78 interior pages (pp. 2–79)!
        if (s.classList.contains('interior-page')) {
          const footer = s.querySelector('.running-footer');
          const fRect = footer ? footer.getBoundingClientRect() : null;
          let maxBot = 0;
          const flow = s.querySelector('.ch-flow, .ws-flow, .fm-stack');
          if (flow) {
            for (const k of flow.children) {
              const r = k.getBoundingClientRect();
              if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
            }
          } else {
            for (const el of s.children) {
              if (el === footer || el.classList.contains('running-header')) continue;
              const r = el.getBoundingClientRect();
              if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
            }
          }
          const gap = fRect ? Math.round(fRect.top - maxBot) : 0;
          allGaps.push(gap);
          const cap = pg === 69 ? 140 : 125;
          if (gap > cap) largeGaps.push({ pg, kind, gap });
        }

        // Source reading order collection
        const ch = s.getAttribute('data-chapter');
        if (ch) {
          if (!srcByCh[ch]) srcByCh[ch] = [];
          s.querySelectorAll('[data-source-letter]').forEach((el) => {
            const r = el.getBoundingClientRect();
            srcByCh[ch].push({
              letter: el.getAttribute('data-source-letter'),
              pg,
              top: Math.round(r.top),
              left: Math.round(r.left),
            });
          });
        }

        // Typography floors
        const checkMin = (sel, minPx, label) => {
          s.querySelectorAll(sel).forEach((el) => {
            const fs = parseFloat(getComputedStyle(el).fontSize);
            if (fs < minPx - 0.1) fontViolations.push({ pg, label, fs });
          });
        };
        checkMin('.stage-prose p', 13.3, 'body');
        checkMin('.ch-eq-box', 15.0, 'enquiry');
        checkMin('.source-body', 12.6, 'source');
        checkMin('.stage-check, .src-q', 12.0, 'question');
        checkMin('.fig-box figcaption, .src-caption, .running-footer', 9.4, 'caption/footer');
      }

      // Verify strict alphabetical order & contiguous prefix A..N per chapter
      const orderIssues = [];
      for (const [ch, list] of Object.entries(srcByCh)) {
        const sorted = [...list].sort((a, b) => {
          if (a.pg !== b.pg) return a.pg - b.pg;
          if (Math.abs(a.top - b.top) > 18) return a.top - b.top;
          return a.left - b.left;
        });
        const letters = sorted.map((x) => x.letter);
        const expected = letters.map((_, i) => String.fromCharCode(65 + i));
        if (letters.join(',') !== expected.join(',')) {
          orderIssues.push({ ch, got: letters, expected, sorted });
        }
      }

      const archivalPlateHits = (document.body.innerText.match(/Archival Context Plate/gi) || []).length;
      const redundantSrcQHits = (document.body.innerText.match(/Source\s+[A-E]\s+Question:/gi) || []).length;
      const minGap = Math.min(...allGaps);
      const maxGap = Math.max(...allGaps);
      const avgGap = Math.round(allGaps.reduce((a, b) => a + b, 0) / allGaps.length);
      return {
        pageCount: secs.length,
        overflows,
        largeGaps,
        gapStats: { minGap, avgGap, maxGap },
        fontViolations,
        orderIssues,
        archivalPlateHits,
        redundantSrcQHits,
        inlinePdIssues,
        figEllipsisIssues,
        sideMismatches,
      };
    });

    // Gate 7: Zero KDP Mock Stem Overlap
    const kdpSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'lib', 'kdp_book_eee.mjs'), 'utf8').toLowerCase();
    const stemOverlaps = SYNOPTIC_BANK.filter((s) => kdpSrc.includes(s.q.toLowerCase().slice(0, 42)));

    console.log('\n=== WIDE FIGURE BAND TITLES (ALL PRINTED) ===');
    for (const ft of PRINTED_FIG_TITLES) {
      console.log(`  Ch ${String(ft.chNum).padStart(2, '0')} · Figure ${ft.figNum} · ${ft.title}`);
    }
    if (audit.sideMismatches.length) {
      const worstSide = [...audit.sideMismatches].sort((a, b) => b.diff - a.diff);
      console.log(`\n=== SIDE-FIGURE HEIGHT BALANCE (${worstSide.length} pairs | max diff=${worstSide[0].diff}px) ===`);
      for (const sm of worstSide.slice(0, 6)) {
        console.log(`  p.${sm.pg}: prose=${sm.pH}px vs fig=${sm.fH}px (diff=${sm.diff}px)`);
      }
    }

    console.log('\n=== AUTOMATED QUALITY GATES ===');
    console.log(`  1. Copyright Gate:        PASS (${USED_ASSETS.size} unique cleared assets; 0 CC BY-SA / NC / ND)`);
    console.log(`  2. HTML Page Count Gate:  ${audit.pageCount === 80 ? 'PASS' : 'FAIL'} (${audit.pageCount} pages)`);
    console.log(`  3. Zero Overflow Gate:    ${audit.overflows.length === 0 ? 'PASS' : 'FAIL'} (${audit.overflows.length} overflowing pages)`, audit.overflows);
    console.log(`  4. Hard Bottom-Gap Gate:  ${audit.largeGaps.length === 0 ? 'PASS' : 'FAIL'} (min=${audit.gapStats.minGap}px avg=${audit.gapStats.avgGap}px max=${audit.gapStats.maxGap}px | ${audit.largeGaps.length} over limit)`, audit.largeGaps);
    console.log(`  5. A→B→C Source Order:    ${audit.orderIssues.length === 0 ? 'PASS' : 'FAIL'} (${audit.orderIssues.length} issues)`, audit.orderIssues);
    console.log(`  6. Hard Font Floors:      ${audit.fontViolations.length === 0 ? 'PASS' : 'FAIL'} (${audit.fontViolations.length} violations)`, audit.fontViolations.slice(0, 10));
    console.log(`  7. Zero KDP Mock Overlap: ${stemOverlaps.length === 0 ? 'PASS' : 'FAIL'} (${stemOverlaps.length} overlaps)`, stemOverlaps);
    console.log(`  8. No Archival-Plate Tag: ${audit.archivalPlateHits === 0 ? 'PASS' : 'FAIL'} (${audit.archivalPlateHits} hits)`);
    console.log(`  9. No "Source X Question":${audit.redundantSrcQHits === 0 ? 'PASS' : 'FAIL'} (${audit.redundantSrcQHits} hits)`);
    console.log(` 10. No Inline PD/CC0 Tag:  ${audit.inlinePdIssues.length === 0 ? 'PASS' : 'FAIL'} (${audit.inlinePdIssues.length} hits)`, audit.inlinePdIssues);
    console.log(` 11. No Side-Cap Ellipsis:  ${audit.figEllipsisIssues.length === 0 ? 'PASS' : 'FAIL'} (${audit.figEllipsisIssues.length} hits)`, audit.figEllipsisIssues);

    // Optional Preview PNG Screenshots BEFORE exiting
    if (ARGS.previewDir) {
      fs.mkdirSync(ARGS.previewDir, { recursive: true });
      const previewPages = [1, 2, 4, 5, 6, 7, 8, 9, 10, 13, 14, 16, 17, 18, 26, 27, 42, 44, 45, 52, 56, 57, 62, 66, 69, 70, 71, 72, 78, 79, 80];
      for (const pgNo of previewPages) {
        const el = await page.$(`.page[data-page="${pgNo}"]`);
        if (el) {
          await el.screenshot({ path: path.join(ARGS.previewDir, `p${String(pgNo).padStart(2, '0')}.png`) });
        }
      }
      console.log(`  Preview PNGs saved to: ${ARGS.previewDir} (${previewPages.length} pages)`);
    }

    if (
      audit.pageCount !== 80 ||
      audit.overflows.length > 0 ||
      audit.largeGaps.length > 0 ||
      audit.orderIssues.length > 0 ||
      audit.fontViolations.length > 0 ||
      stemOverlaps.length > 0 ||
      audit.archivalPlateHits > 0 ||
      audit.redundantSrcQHits > 0 ||
      audit.inlinePdIssues.length > 0 ||
      audit.figEllipsisIssues.length > 0
    ) {
      process.exitCode = 1;
      console.error('\n❌ ONE OR MORE HARD GATES FAILED — aborting final PDF write.');
      return;
    }

    // 5. Emit PDF
    fs.mkdirSync(path.dirname(ARGS.out), { recursive: true });
    await page.pdf({
      path: ARGS.out,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    // Verify pdf-parse page count
    const pdfBuf = fs.readFileSync(ARGS.out);
    const parsed = await pdfParse(pdfBuf);
    console.log(`\n✅ PDF EMITTED: ${ARGS.out} | ${(pdfBuf.length / (1024 * 1024)).toFixed(2)} MB | pdf-parse pages: ${parsed.numpages}`);
    if (parsed.numpages !== 80) {
      throw new Error(`pdf-parse page count mismatch! Expected 80, got ${parsed.numpages}`);
    }

    if (ARGS.exportDrive) {
      fs.mkdirSync(path.dirname(ARGS.exportDrive), { recursive: true });
      fs.copyFileSync(ARGS.out, ARGS.exportDrive);
      console.log(`✅ DRIVE EXPORT: ${ARGS.exportDrive}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
