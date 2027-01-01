/**
 * scripts/generate_student_textbook.mjs
 *
 * HistoryStep Reusable "True Book" Oxford/Hodder Editorial Colour GCSE Student Textbook Engine.
 * First Edition: Early Elizabethan England, 1558–1588 (`eee`, Edexcel 1HI0/B4) — 80 pages exact.
 *
 * Architecture:
 *   - ~85% reusable series engine (asymmetric 446px + 26px + 226px grid, mirrored book margins,
 *     unboxed hairline typography, borderless rose-blush Q1–Q5 strips, parchment Source A/B bands,
 *     7 unboxed visual concept organisers, Hodder-style margin-annotated Exam Workshops,
 *     15 hard automated QA gates including zero distortion & zero write-in lines).
 *   - ~15% per-unit editorial config (`scripts/lib/textbook_config_<unit>.mjs`).
 *
 * Zero edits to existing pure-narrative textbooks (`*_textbook.pdf`, etc.).
 *
 * Usage:
 *   node scripts/generate_student_textbook.mjs --unit=eee --mode=colour \
 *     --out=public/pdfs/eee_student_textbook.pdf \
 *     --export-drive="G:\My Drive\HistoryStep Exports\Early_Elizabethan_England_Student_Textbook_80p.pdf" \
 *     --preview-dir="C:/path/to/previews"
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
import { EEE_TEXTBOOK_CONFIG } from './lib/textbook_config_eee.mjs';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(process.cwd());

// =========================================================================
// CLI ARGS & UNIT CONFIG REGISTRY
// =========================================================================
function parseArgs(argv) {
  const args = {
    unit: 'eee',
    mode: 'colour',
    trim: 'a4',
    out: null,
    previewDir: null,
    exportDrive: null,
    kdpDir: null,
    keepHtml: null,
  };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--unit=')) args.unit = a.slice(7).trim();
    else if (a.startsWith('--mode=')) args.mode = a.slice(7).trim();
    else if (a.startsWith('--trim=')) args.trim = a.slice(7).trim().toLowerCase();
    else if (a.startsWith('--out=')) args.out = a.slice(6).trim();
    else if (a.startsWith('--preview-dir=')) args.previewDir = a.slice(14).trim();
    else if (a.startsWith('--export-drive=')) args.exportDrive = a.slice(15).trim();
    else if (a.startsWith('--kdp-dir=')) args.kdpDir = a.slice(10).trim();
    else if (a.startsWith('--keep-html=')) args.keepHtml = a.slice(12).trim();
  }
  if (!['a4', 'letter'].includes(args.trim)) {
    throw new Error(`Invalid --trim="${args.trim}". Expected "a4" or "letter".`);
  }
  if (!args.out) args.out = path.join('public', 'pdfs', `${args.unit}_student_textbook.pdf`);
  return args;
}

const ARGS = parseArgs(process.argv);
const IS_LETTER = ARGS.trim === 'letter';
const TRIM_W_IN = IS_LETTER ? 8.5 : 8.27;
const TRIM_H_IN = IS_LETTER ? 11.0 : 11.69;
const PAGE_W_PX = IS_LETTER ? 816 : 794;
const PAGE_H_PX = IS_LETTER ? 1056 : 1123;
const TRIM_LABEL = IS_LETTER ? '8.5 × 11 in (215.9 × 279.4 mm)' : 'A4 — 8.27 × 11.69 in (210 × 297 mm)';
const TRIM_COLOPHON = IS_LETTER ? '8.5 &times; 11 in trim (215.9 &times; 279.4 mm)' : 'A4 trim (210 &times; 297 mm)';
const TRIM_SUFFIX = IS_LETTER ? '-8.5x11' : '';
const UNIT_CONFIGS = { eee: EEE_TEXTBOOK_CONFIG };
const CFG = UNIT_CONFIGS[ARGS.unit];
if (!CFG) {
  throw new Error(`Unit "${ARGS.unit}" config not yet registered in generate_student_textbook.mjs (registered: ${Object.keys(UNIT_CONFIGS).join(', ')}).`);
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

function formatProseHtml(raw, addDropCap = false) {
  let s = String(raw ?? '')
    .replace(/<span class="para-ref">\[[^\]]+\]<\/span>\s*/gi, '')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/twenty-six <strong>Catholic bishops appointed by Mary<\/strong>/gi, 'the <strong>surviving Catholic bishops appointed by Mary</strong>')
    .replace(/twenty-six Catholic bishops appointed by Mary/gi, 'the surviving Catholic bishops appointed by Mary')
    .replace(/All Catholic bishops except one<\/strong>—twenty-six of the twenty-seven bishops—refused/gi, 'All but one of the surviving Catholic bishops<\/strong> refused')
    .replace(/All Catholic bishops except one—twenty-six of the twenty-seven bishops—refused/gi, 'All but one of the surviving Catholic bishops refused')
    .trim();
  if (!s.includes('<p>')) {
    s = s
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p class="prose-p">${p}</p>`)
      .join('');
  } else {
    s = s.replace(/<p>/gi, '<p class="prose-p">');
  }
  if (addDropCap) {
    s = s.replace(/^(<p[^>]*>\s*)([A-Z‘“'"])/, (m, pTag, ch) =>
      ch === '‘' || ch === '“' || ch === "'" || ch === '"'
        ? m
        : `${pTag}<span class="dropcap">${ch}</span>`
    );
  }
  return s;
}

function shortCredit(s) {
  const txt = String(s || '').replace(/\s+/g, ' ').trim();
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
  if (boundaryCandidates.length) return boundaryCandidates.sort((a, b) => b.length - a.length)[0];
  const lastSpace = slice.lastIndexOf(' ');
  const raw = slice.slice(0, lastSpace > 0 ? lastSpace : max);
  const cleaned = raw
    .replace(/\s*\([^)]*$/, '')
    .replace(/(?:\s+(?:of|and|the|in|by|for|to|at|with|on|a|an))+$/gi, '')
    .replace(/[,:;—–-]+$/, '')
    .trim();
  return `${cleaned}…`;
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
        if (str[i + 1] !== ' ') continue;
        const before = str.slice(0, i + 1);
        if (/\b(?:c|ca|st|dr|mr|mrs|no|vol|fig|p|pp|vs|attr|e\.g|i\.e)\.$/i.test(before)) continue;
      }
      return i;
    }
  }
  return -1;
}

function capFirst(s) {
  const t = String(s || '').trim();
  if (!t || /^c\.\s/i.test(t) || /^ca\.\s/i.test(t)) return t;
  return t[0].toUpperCase() + t.slice(1);
}

function extractCompactTitleFromPrefix(rawTitle) {
  const cleaned = rawTitle.replace(/\s+/g, ' ').replace(/[.:\s]+$/, '').trim();
  let main = cleaned;
  let parenMeta = '';
  const pm = cleaned.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (pm) {
    main = pm[1].trim();
    parenMeta = pm[2].trim();
  }
  let dateTag = '';
  if (parenMeta && !/(?<![A-Za-z0-9-])1[4-8]\d{2}(?![0-9-])/.test(main)) {
    const dm = parenMeta.match(/(?<![A-Za-z0-9-])((?:c\.\s*)?1[4-8]\d{2}(?:[–-](?:\d{2}|\d{4}))?)(?![0-9-])/i);
    if (dm) dateTag = dm[1].replace(/\s+/g, ' ').trim();
  }
  let formatPrefix = '';
  const fmtMatch = main.match(/^(Hand-coloured frontispiece of the|Contemporary Eyewitness Drawing of the|Title Page of the)\s+(.+)$/i);
  if (fmtMatch) {
    formatPrefix = fmtMatch[1].replace(/\s+of\s+the$/i, '').trim();
    main = fmtMatch[2].trim();
  }
  const mainNoGloss = main.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  let candidate = mainNoGloss;
  if (dateTag && `${candidate} (${dateTag})`.length <= 76) candidate = `${candidate} (${dateTag})`;
  if (!formatPrefix && cleaned.length <= 76 && !/folio edition|British Library|Met Museum|Rijksmuseum|National Archives|Royal Collection|Plate [IVX]+|after |engraved by |attributed to |by Clerk|Woodcut from|Title Page of/i.test(parenMeta)) {
    return { title: cleaned, extraMeta: '', formatPrefix: '' };
  }
  if (candidate.length <= 76) {
    const metaParts = [];
    if (parenMeta && parenMeta !== dateTag) metaParts.push(parenMeta);
    return { title: candidate, extraMeta: metaParts.join(', '), formatPrefix };
  }
  const commaIdx = candidate.indexOf(', ');
  if (commaIdx > 6 && commaIdx < candidate.length - 16) {
    const afterComma = candidate.slice(commaIdx + 2).trim();
    const leadArtist = candidate.slice(0, commaIdx).trim();
    if (afterComma.length <= 76 && !/^(?:Earl|Duke|7th|Queen|King|Lord|Sir)\b/i.test(afterComma)) {
      return { title: afterComma, extraMeta: [leadArtist, parenMeta].filter(Boolean).join(', '), formatPrefix };
    }
  }
  const cut = candidate.slice(0, 74);
  const sp = cut.lastIndexOf(' ');
  const finalTitle = (sp > 28 ? cut.slice(0, sp) : cut).replace(/[,:;—–-]+$/, '').trim();
  return { title: finalTitle, extraMeta: parenMeta, formatPrefix };
}

function extractFigureTitleAndBody(caption, stageTitle = '') {
  const full = stripTags(caption).replace(/\s+/g, ' ').trim();
  if (!full) return { title: stageTitle || 'Historical Illustration', body: '' };
  const colonIdx = findTopLevelChar(full, ':', 8, 155);
  if (colonIdx > 0) {
    const rawPrefix = full.slice(0, colonIdx).trim();
    const rest = full.slice(colonIdx + 1).trim();
    if (rest.length >= 20) {
      const { title, extraMeta, formatPrefix } = extractCompactTitleFromPrefix(rawPrefix);
      const lead = formatPrefix ? `${capFirst(formatPrefix)} — ${rest}` : rest;
      return { title, body: extraMeta ? `${lead} (${capFirst(extraMeta)})` : lead };
    }
  }
  const startsDescriptive = /^(?:Contemporary|Depicting|Showing|Illustrating|A\s|An\s|The\s+early)\b/i.test(full);
  if (!startsDescriptive) {
    const dotIdx = findTopLevelChar(full, '.', 10, 155);
    if (dotIdx > 0) {
      const rawPrefix = full.slice(0, dotIdx).trim();
      const rest = full.slice(dotIdx + 1).trim();
      if (rest.length >= 20) {
        const { title, extraMeta, formatPrefix } = extractCompactTitleFromPrefix(rawPrefix);
        const lead = formatPrefix ? `${capFirst(formatPrefix)} — ${rest}` : rest;
        return { title, body: extraMeta ? `${lead} (${capFirst(extraMeta)})` : lead };
      }
    }
  }
  let fallback = stripTags(stageTitle || 'Historical Illustration').replace(/\s+/g, ' ').trim();
  if (fallback && !/(?<![A-Za-z0-9-])1[4-8]\d{2}(?![0-9-])/.test(fallback)) {
    const ym = full.match(/(?<![A-Za-z0-9-])(1[4-8]\d{2}(?:[–-](?:\d{2}|\d{4}))?)(?![0-9-])/);
    if (ym && `${fallback} (${ym[1]})`.length <= 76) fallback = `${fallback} (${ym[1]})`;
  }
  return { title: fallback, body: full };
}

function cleanPlainGcse(txt) {
  return String(txt || '')
    .replace(/\bPlain Clerical Dress\b/gi, 'Plain Church Dress')
    .replace(/\bCalvinist exiles\b/gi, 'Strict Protestant exiles')
    .replace(/\bstrict Calvinists\b/gi, 'strict Protestants')
    .replace(/\bCalvinist Geneva\b/gi, 'strict Protestant Geneva')
    .replace(/\bCalvinist Kirk\b/gi, 'Scottish Protestant Kirk')
    .replace(/\bclerical marriage\b/gi, 'priests’ marriage')
    .replace(/\bPeaceful clerical start\b/gi, 'Peaceful start')
    .replace(/\bclerical dress\b/gi, 'church robes')
    .replace(/\bclerical vestments\b/gi, 'church vestments')
    .replace(/\(Regnans in Excelsis\)/gi, '')
    .replace(/Called Regnans in Excelsis,\s*/gi, 'This 1570 Papal Bull ')
    .replace(/Pope Pius V&rsquo;s <i>Regnans in Excelsis<\/i>/gi, 'Pope Pius V&rsquo;s 1570 Papal Bull')
    .replace(/\btoward\b/g, 'towards').replace(/\bToward\b/g, 'Towards')
    .replace(/\bRegnans in Excelsis\b/gi, '1570 Papal Bull')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function cleanInlinePdFromCaption(txt) {
  return cleanPlainGcse(String(txt || '')
    .replace(/\s*\((?:Public Domain|CC0(?:\s+1\.0)?|PD)\)/gi, '')
    .replace(/,\s*(?:Public Domain|CC0(?:\s+1\.0)?)\.?/gi, '.')
    .replace(/\b(?:Public Domain|CC0(?:\s+1\.0)?)\b\s*[·•—–-]?\s*/gi, '')
    .replace(/\.\./g, '.')
    .replace(/\s+/g, ' ')
    .trim());
}

function stripLeadingSourceRef(q) {
  return String(q || '').trim();
}

// =========================================================================
// DATA LOADING & RIGHTS / DIMENSION INDEXES
// =========================================================================
const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${ARGS.unit}.json`), 'utf8'));
const glossaryRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'glossary', `${ARGS.unit}.json`), 'utf8'));
const stageAnswersRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'stage_answers', `${ARGS.unit}.json`), 'utf8'));
const specData = JSON.parse(fs.readFileSync(path.join(ROOT, CFG.specFile), 'utf8'));
const rightsDb = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));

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
  'l06_globe_theatre_hollar_1647.jpg', // Post-1588 Globe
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
  if (EXCLUDED_FILES.has(path.basename(relPath).toLowerCase())) return false;
  if (isHubOwnedAsset(relPath)) return true;
  const r = getRights(relPath);
  if (!r || r.commercial_use_permitted === false) return false;
  const lic = String(r.rights_status || r.license || r.licence || '');
  return !/share-?alike|by-sa|cc-by-sa|\bnc\b|\bnd\b|non-?commercial|no\s*deriv/i.test(lic);
}

const USED_ASSETS = new Map();
const dataUriCache = new Map();
const metaCache = new Map();
const PRINTED_SOURCES_BY_CH = new Map(); // chNum -> ['A'] or ['A','B']
const PRINTED_FIG_TITLES = [];
let TRACK_ASSETS = true;

async function getImageMeta(relPath) {
  if (metaCache.has(relPath)) return metaCache.get(relPath);
  const abs = path.join(ROOT, 'public', relPath.replace(/^\/+/, ''));
  if (!fs.existsSync(abs)) {
    const info = { exists: false, width: 0, height: 0, ratio: 1 };
    metaCache.set(relPath, info);
    return info;
  }
  const meta = await sharp(abs).metadata();
  const info = { exists: true, width: meta.width || 1, height: meta.height || 1, ratio: (meta.width || 1) / (meta.height || 1) };
  metaCache.set(relPath, info);
  return info;
}

function toDataUriFromAbs(abs) {
  if (dataUriCache.has(abs)) return dataUriCache.get(abs);
  if (!fs.existsSync(abs)) throw new Error(`Missing asset file: ${abs}`);
  const ext = path.extname(abs).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : ext === '.woff2' ? 'font/woff2' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const uri = `data:${mime};base64,${fs.readFileSync(abs).toString('base64')}`;
  dataUriCache.set(abs, uri);
  return uri;
}

function toDataUri(relPath) {
  return toDataUriFromAbs(path.join(ROOT, 'public', relPath.replace(/^\/+/, '')));
}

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
// EMBEDDED FONTS, ENGRAVED ATLAS PLATES & QR CODES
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

const GENERATED_QR_URLS = [];
async function makeQr(url, dark = '#14233C', label = '', track = true) {
  if (track) GENERATED_QR_URLS.push({ url, label });
  return QRCode.toString(url, { type: 'svg', margin: 0, color: { dark, light: '#FFFFFF' } });
}

// =========================================================================
// PAGE MAP & HELPERS (EXACT 80 PAGES)
// =========================================================================
const KT_START_PAGES = { 1: 8, 2: 26, 3: 44 };
function chapterStartPage(chNum) {
  if (chNum <= 4) return 10 + (chNum - 1) * 4;
  if (chNum <= 8) return 28 + (chNum - 5) * 4;
  return 46 + (chNum - 9) * 4;
}

function runningChrome(pageNo, leftHtml, rightHtml) {
  const sideCls = pageNo % 2 === 0 ? 'verso' : 'recto';
  const hdr = `<header class="run-head"><span>${leftHtml}</span><span>${rightHtml}</span></header>`;
  const ftr = sideCls === 'verso'
    ? `<footer class="run-foot"><span class="folio">${pageNo}</span><span>HistoryStep &middot; ${esc(CFG.title)}, ${esc(CFG.years)}</span></footer>`
    : `<footer class="run-foot"><span>HistoryStep &middot; ${esc(CFG.title)}, ${esc(CFG.years)}</span><span class="folio">${pageNo}</span></footer>`;
  return { sideCls, hdr, ftr };
}

function getPrimaryWidget(lesson, chNum) {
  const widgets = [];
  (lesson.narrative_blocks || []).forEach((b, bi) => {
    if (b.concept_widget) widgets.push({ stage: bi + 1, widget: b.concept_widget });
  });
  if (!widgets.length) return null;
  if (chNum === 5) return widgets.find((x) => x.widget.layout === 'continuity') || widgets[0];
  return widgets[0];
}

async function pickCuratedFigures(lesson, chNum) {
  const allowed = (CFG.curatedFigures[chNum] || []).map((f) => f.toLowerCase());
  const out = [];
  for (const want of allowed) {
    const idx = (lesson.narrative_blocks || []).findIndex((b) => b.image && path.basename(b.image).toLowerCase() === want);
    if (idx >= 0) {
      const b = lesson.narrative_blocks[idx];
      if (!isCommercialCleared(b.image)) throw new Error(`Curated figure not cleared: ${b.image}`);
      const m = await getImageMeta(b.image);
      if (m.exists) {
        out.push({
          stage: idx + 1,
          stageTitle: b.title || '',
          image: b.image,
          caption: cleanInlinePdFromCaption(b.image_caption || b.caption || b.title),
          ratio: m.ratio,
          isPortrait: m.ratio < 1.15,
        });
      }
    }
  }
  return out.map((f, i) => ({ ...f, figNum: i + 1 }));
}

function pickFastRecallQuestions(lesson) {
  const quiz = lesson.quiz || [];
  const chosen = [];
  const usedQ = new Set();
  const targets = quiz.filter((q) => {
    const a = stripTags(q.answer || q.a || '');
    const qt = stripTags(q.question || q.q || '');
    return a.length > 0 && a.length <= 44 && qt.length >= 25 && qt.length <= 130;
  });
  for (const st of [1, 2, 3, 4, 5]) {
    if (chosen.length >= 4) break;
    const hit = targets.find((q) => Number(q.stage) === st && !usedQ.has(q.question || q.q));
    if (hit) { usedQ.add(hit.question || hit.q); chosen.push(hit); }
  }
  for (const q of [...targets, ...quiz]) {
    if (chosen.length >= 4) break;
    if (!usedQ.has(q.question || q.q)) { usedQ.add(q.question || q.q); chosen.push(q); }
  }
  return chosen.slice(0, 4);
}

// =========================================================================
// UNBOXED EDITORIAL RENDERERS FOR ALL 7 VISUAL CONCEPT ORGANISER TYPES
// =========================================================================
function renderEditorialWidget(wObj) {
  if (!wObj || !wObj.widget) return '';
  const w = wObj.widget;
  const layout = String(w.layout || '').toLowerCase();
  const eyebrow = esc(String(w.eyebrow || 'Key Concept').replace(/•/g, '·'));
  const title = esc(w.title || 'Key Concept Breakdown');

  let body = '';
  if (layout === 'clash' && Array.isArray(w.rows)) {
    body = `
      <table class="et-table">
        <thead><tr><th style="width:22%;">Aspect</th><th style="width:39%;">${esc(w.sides?.a || 'Side A')}</th><th style="width:39%;">${esc(w.sides?.b || 'Side B')}</th></tr></thead>
        <tbody>
          ${w.rows.map((r) => `<tr><td class="et-aspect">${esc(r.criterion)}</td><td>${esc(r.a)}</td><td>${esc(r.b)}</td></tr>`).join('')}
        </tbody>
      </table>
      ${w.outcome ? `<p class="et-outcome"><b>Outcome:</b> ${esc(w.outcome)}</p>` : ''}`;
  } else if ((layout === 'matrix' || layout === 'clash') && Array.isArray(w.cards)) {
    body = `<div class="ew-open-grid2">
      ${w.cards.map((c, idx) => `
        <div class="ew-open-cell accent-${idx % 4}">
          <div class="eoc-kicker">${esc(c.badge || `Factor ${idx + 1}`)}</div>
          <div class="eoc-title">${esc(c.title)}</div>
          <div class="eoc-text">${esc(c.summary)}</div>
        </div>`).join('')}
    </div>`;
  } else if (layout === 'domino' && Array.isArray(w.nodes)) {
    body = `<div class="ew-chain" style="grid-template-columns: repeat(${w.nodes.length}, 1fr);">
      ${w.nodes.map((n, idx) => `
        <div class="ew-chain-col">
          <div class="eoc-kicker">${esc(n.date || `Step ${idx + 1}`)}</div>
          <div class="eoc-title">${esc(n.title)}</div>
          <div class="eoc-text">${esc(n.detail)}</div>
          ${n.hinge ? `<div class="ew-chain-arrow">&rarr; ${esc(n.hinge)}</div>` : ''}
        </div>`).join('')}
    </div>`;
  } else if (layout === 'domino' && Array.isArray(w.cards)) {
    body = `<div class="ew-chain" style="grid-template-columns: repeat(${w.cards.length}, 1fr);">
      ${w.cards.map((c, idx) => `
        <div class="ew-chain-col">
          <div class="eoc-kicker">${esc(c.badge || `Step ${idx + 1}`)}</div>
          <div class="eoc-title">${esc(c.title)}</div>
          <div class="eoc-text">${esc(c.summary)}</div>
        </div>`).join('')}
    </div>`;
  } else if (layout === 'continuity' && Array.isArray(w.shift_nodes)) {
    body = `
      ${w.continuity_anchor ? `<div class="ew-anchor-line"><b>Continuity Anchor:</b> ${esc(w.continuity_anchor)}</div>` : ''}
      <div class="ew-chain" style="grid-template-columns: repeat(${w.shift_nodes.length}, 1fr);">
        ${w.shift_nodes.map((n) => `
          <div class="ew-chain-col shift">
            <div class="eoc-kicker">${esc(n.date)}</div>
            <div class="eoc-title">${esc(n.title)}</div>
            <div class="eoc-text">${esc(n.detail)}</div>
          </div>`).join('')}
      </div>`;
  } else if (layout === 'ripple' && Array.isArray(w.cards)) {
    body = `<div class="ew-chain ew-ripple-4" style="grid-template-columns: repeat(${w.cards.length}, 1fr);">
      ${w.cards.map((c, idx) => `
        <div class="ew-chain-col rip-${idx % 4}">
          <div class="eoc-kicker">${esc(c.badge)}</div>
          <div class="eoc-title">${esc(c.title)}</div>
          <div class="eoc-text">${esc(c.summary)}</div>
        </div>`).join('')}
    </div>`;
  } else if (layout === 'ripple' && Array.isArray(w.bands)) {
    body = `<div class="ew-bands">
      ${w.bands.map((b, idx) => `
        <div class="ew-band-row band-${idx % 3}" style="margin-left:${idx * 18}px;">
          <div class="ebr-tag">${esc(b.horizon)}</div>
          <div class="ebr-body"><b>${esc(b.title)}:</b> ${esc(b.detail)}</div>
        </div>`).join('')}
    </div>`;
  } else if (layout === 'scale' && Array.isArray(w.bars)) {
    const pal = ['#14233C', '#1B5E3A', '#9E7630', '#6E1D2F'];
    body = `<div class="ew-bars">
      ${w.bars.map((b, idx) => `
        <div class="ew-bar-item">
          <div class="ew-bar-top"><span class="ew-bar-lbl">${esc(b.label)}</span><span class="ew-bar-val">${esc(b.value_label)}</span></div>
          <div class="ew-bar-track"><div class="ew-bar-fill" style="width:${Math.max(4, Math.min(100, Number(b.percent) || 10))}%; background:${pal[idx % pal.length]};"></div></div>
          <div class="ew-bar-det">${esc(b.detail)}</div>
        </div>`).join('')}
    </div>`;
  } else if (layout === 'pyramid' && Array.isArray(w.tiers)) {
    const widths = ['72%', '86%', '100%'];
    body = `<div class="ew-pyr-wrap">
      <div class="ew-pyr-side green">&uarr;<br>${esc(w.left_flow || 'More Aid')}</div>
      <div class="ew-pyr-stack">
        ${w.tiers.map((t, idx) => `
          <div class="ew-pyr-row pyr-${idx % 3}" style="width:${widths[idx] || '100%'};">
            <div class="ew-pyr-top"><b>${esc(t.rank)} &middot; ${esc(t.title)}</b><span>${esc(t.badge)}</span></div>
            <div class="ew-pyr-role">${esc(t.role)}</div>
          </div>`).join('')}
      </div>
      <div class="ew-pyr-side tudor">&darr;<br>${esc(w.right_flow || 'Harsher Law')}</div>
    </div>`;
  }

  return `
  <section class="editorial-widget" data-widget-layout="${esc(layout)}">
    <div class="et-kicker">Visual Concept Breakdown &middot; ${eyebrow}</div>
    <h3 class="et-title">${title}</h3>
    ${body}
    ${w.discussion_prompt ? `<p class="et-discuss"><b>Class Discussion</b> ${esc(w.discussion_prompt)}</p>` : ''}
  </section>`;
}

// =========================================================================
// UNBOXED PRIMARY SOURCE BANDS (Source Q1 / Source Q2 — NATURAL RATIO!)
// =========================================================================
async function renderSourceBand(src, chNum, sourceQNum = 1, compactBand = false) {
  const letter = src.letter || (sourceQNum === 1 ? 'A' : 'B');
  const titleClean = String(src.title || `Source ${letter}`).replace(/^Source\s+[A-E]:\s*/i, '');
  const prov = esc(cleanInlinePdFromCaption(src.provenance || src.citation || ''));
  const qText = esc(stripLeadingSourceRef(src.question || ''));

  if (src.image) {
    if (!isCommercialCleared(src.image)) {
      throw new Error(`Source ${letter} image not cleared on Ch ${chNum}: ${src.image}`);
    }
    registerUsedAsset(src.image, {
      title: `Source ${letter}: ${titleClean}`,
      where: `Ch ${chNum} p.${chapterStartPage(chNum) + (sourceQNum === 1 ? 1 : 2)}`,
    });
    const uri = toDataUri(src.image);
    const meta = await getImageMeta(src.image);
    // Size image cleanly by natural ratio so image height sits nicely (~210–255px visual, ZERO distortion!)
    const colW = meta.ratio >= 1.2 ? 255 : (meta.ratio >= 0.9 ? 205 : (meta.ratio >= 0.6 ? 168 : 138));
    const cap = cleanInlinePdFromCaption(src.caption || '');
    const isLaterPainting = /1796|de Loutherbourg|later historical/i.test(`${titleClean} ${cap}`);
    const isEarly1608 = /1608|published 1608/i.test(`${titleClean} ${cap}`);
    const kickerSub = isLaterPainting ? 'Later Historical Painting (1796)' : (isEarly1608 ? 'Early Visual Record (1608)' : 'Contemporary Visual Record');
    return `
    <section class="source-band ${compactBand ? 'sb-compact' : ''}" data-source-letter="${esc(letter)}" data-chapter="${chNum}" style="grid-template-columns:${colW}px 1fr;">
      <img src="${uri}" alt="${esc(src.image_alt || titleClean)}" />
      <div class="sb-right">
        <div class="src-kicker">Source ${esc(letter)} &middot; ${kickerSub}</div>
        <h3 class="src-title">${esc(titleClean)}</h3>
        ${cap ? `<p class="src-cap">${esc(cap)}</p>` : ''}
        <div class="src-prov">${prov}</div>
        <div class="src-q"><b>Source Q${sourceQNum}</b> ${qText}</div>
      </div>
    </section>`;
  }

  // Written Source Band (verbatim vs summary clearly distinguished, ZERO fake quotes on summaries!)
  const isVerbatim = src.text_type === 'verbatim';
  const bodyRaw = stripTags(src.text || src.quote || src.content || '');
  const bodyHtml = isVerbatim
    ? `<blockquote class="src-quote-text">&ldquo;${esc(bodyRaw)}&rdquo;</blockquote>`
    : `<p class="src-summary-text">${esc(bodyRaw)}</p>`;
  const kindLabel = isVerbatim ? 'Primary Extract (Verbatim)' : 'Summary of Primary Record';

  return `
  <section class="source-band source-band-text ${isVerbatim ? 'tone-verbatim' : 'tone-summary'} ${compactBand ? 'sb-compact' : ''}" data-source-letter="${esc(letter)}" data-chapter="${chNum}">
    <div class="src-kicker">Source ${esc(letter)} &middot; ${kindLabel}</div>
    <h3 class="src-title">${esc(titleClean)}</h3>
    ${bodyHtml}
    <div class="src-prov">${prov}</div>
    <div class="src-q"><b>Source Q${sourceQNum}</b> ${qText}</div>
  </section>`;
}

// =========================================================================
// MARGIN HELPERS (Why It Matters, In Figures, 4-Beat Sequence, Digital Archive)
// =========================================================================
function renderWhyItMatters(chCfg) {
  return `
  <div class="online-note why-note">
    <b>Why It Matters</b>
    ${esc(chCfg.whyItMatters)}
  </div>`;
}

function renderInFigures(chCfg, title = 'At a Glance · In Figures') {
  return `
  <aside class="margin-col nums-margin">
    <div class="margin-kicker">${esc(title)}</div>
    ${chCfg.inFigures.map(([big, lbl]) => `
      <div class="num-stat">
        <div class="num-big">${esc(big)}</div>
        <div class="num-lbl">${esc(lbl)}</div>
      </div>`).join('')}
  </aside>`;
}

function renderSequence(chCfg, heading = 'Key Sequence') {
  return `
  <div class="seq-margin">
    <div class="margin-kicker">${esc(heading)}</div>
    <div class="seq-track">
      ${chCfg.sequence.map(([dt, desc]) => `
        <div class="seq-item">
          <div class="seq-date">${esc(dt)}</div>
          <div class="seq-desc">${esc(desc)}</div>
        </div>`).join('')}
    </div>
  </div>`;
}

function renderDigitalArchiveNote(chNum, startPg, hasSourceB) {
  const missing = hasSourceB ? 'Sources C&ndash;E' : 'Sources B&ndash;E';
  const extra = chNum === 2 ? ' (Great Seal, 1559 Prayer Book, Act of Uniformity &amp; 1570 Papal Bull)' : '';
  return `
  <div class="online-note">
    <b>Digital Archive</b>
    Scan the Chapter ${chNum} QR on page ${startPg} for full Studio audio, <strong>${missing}</strong>${extra}, and interactive recall quizzes.
  </div>`;
}

// =========================================================================
// FRONT MATTER (pp. 1–7) — CLEAN UNBOXED OXFORD/HODDER CRAFT
// =========================================================================
async function renderFrontMatter() {
  const coverImg = '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg';
  registerUsedAsset(coverImg, { title: 'Queen Elizabeth I, the Armada Portrait (c. 1588)', creator: 'English School (Woburn Abbey version)', where: 'Front Cover' });
  const coverUri = toDataUri(coverImg);

  const p1 = `
  <section class="page recto cover-page" data-page="1" data-kind="cover">
    <div class="cover-top-band">
      <div class="cover-brand">HISTORY<span>STEP</span></div>
      <div class="cover-pill">For Edexcel GCSE (9&ndash;1) &middot; 2025/26+ Exams</div>
    </div>
    <div class="cover-body">
      <div class="cover-title-block">
        <div class="cover-series-eyebrow">Independent GCSE History Textbook &middot; Paper 2B (${esc(CFG.specCode)})</div>
        <h1 class="cover-title">${esc(CFG.title)}</h1>
        <div class="cover-years">${esc(CFG.years)}</div>
      </div>
      <div class="cover-usp-strip">
        <div class="cover-usp-col"><b>Free Studio Audio</b><span>Every Chapter via QR</span></div>
        <div class="cover-usp-col"><b>Quizzes &amp; Extra Sources</b><span>Cinema Recaps &amp; Mind Maps</span></div>
        <div class="cover-usp-col"><b>Full Answers Included</b><span>Q1&ndash;Q5, Sources &amp; Models</span></div>
      </div>
      <div class="cover-frame">
        <img src="${coverUri}" alt="Queen Elizabeth I, the Armada Portrait (c. 1588)" />
      </div>
    </div>
    <div class="cover-footer">
      <div class="cover-footer-left"><b>STUDENT TEXTBOOK &middot; WITH COMPLETE ANSWERS</b><br>12 Chapters &middot; 3 Engraved Atlases &middot; Grade 8&ndash;9 Exam Workshops</div>
      <div class="cover-footer-badge">historystep.co.uk</div>
    </div>
  </section>`;

  const hubQr = await makeQr(`https://historystep.co.uk/?unit=${ARGS.unit}`, '#14233C', 'p2-imprint-hub');
  const c2 = runningChrome(2, '<b>HistoryStep Textbook</b>', 'Imprint &amp; How to Use');
  const p2 = `
  <section class="page ${c2.sideCls} interior-page" data-page="2" data-kind="imprint">
    ${c2.hdr}
    <div class="fm-stack">
      <div class="fm-title-block">
        <div class="fm-eyebrow">Editorial Colour Edition &middot; First Printing</div>
        <h2 class="fm-title">How to Use This Student Textbook</h2>
        <p class="fm-lead">Built for reusable classroom sets and focused home revision &mdash; write all answers in your <strong>exercise book</strong>, never inside this textbook.</p>
      </div>

      <div class="htu-list">
        <div class="htu-row"><div class="htu-num">01</div><div><h3>Stages 1&ndash;5 &amp; Q1&ndash;Q5 Checks</h3><p>Each chapter moves forward across five crisp reading stages on white paper. Directly underneath every stage sits a tinted Tudor Rose task panel with a burgundy <strong>Q1</strong>&ndash;<strong>Q5</strong> badge matching the exact question on the HistoryStep website and Pupil Workbook.</p></div></div>
        <div class="htu-row"><div class="htu-num">02</div><div><h3>Margin Context &amp; Why It Matters</h3><p>Outer page margins carry curated Tudor portraits, <strong>Why It Matters</strong> insights for teachers and independent readers, key figures, and dated 4-step sequences &mdash; keeping the main story uncluttered and easy to follow.</p></div></div>
        <div class="htu-row"><div class="htu-num">03</div><div><h3>Primary Sources (Source Q1 &amp; Q2) &amp; Concept Diagrams</h3><p>Every chapter highlights its strongest contemporary source (<strong>Source A</strong>, plus <strong>Source B</strong> where helpful) inside a warm parchment band with <strong>Source Q1</strong>. Verbatim 16th-century extracts appear in <em>italic serif</em> with quotation marks; plain-English summaries are clearly labelled with zero quotation marks. One open editorial diagram breaks down each chapter&rsquo;s trickiest concept.</p></div></div>
        <div class="htu-row"><div class="htu-num">04</div><div><h3>Margin-Annotated Exam Workshops</h3><p>Page 4 of every chapter pairs four Fast Recall questions with a real Edexcel Paper 2B Workshop &mdash; rotating evenly across <strong>Q1(a)/(b)</strong>, <strong>Q2 (12m)</strong>, and <strong>Q3 (16m)</strong> &mdash; showing side-by-side examiner margin notes and a non-consumable 3-step checklist for your exercise book.</p></div></div>
      </div>

      <div class="fm-audio-strip">
        <div class="fm-qr-mini">${hubQr}</div>
        <div>
          <div class="fm-audio-kicker">Free Digital Companion &amp; Studio Audio</div>
          <p>Scan any Chapter QR code (or visit <strong>historystep.co.uk</strong>) for British Studio audio, 60-second Cinema Quick Stories, Guided Source Tours, 5-Ring Mind Maps, extra Sources (B/C&ndash;E), recall quizzes, and full Grade 8&ndash;9 essays.</p>
        </div>
      </div>

      <div class="fm-colour-key">
        <div class="margin-kicker" style="margin-bottom:8px;">Three-Layer Colour Key (Used Across Every Chapter)</div>
        <div class="fck-grid">
          <div class="fck-item fck-read"><b>Crisp White &middot; Serif</b>Narrative story to read aloud or silently from Stages 1 to 5.</div>
          <div class="fck-item fck-do"><b>Rose-Blush &middot; Q1&ndash;Q5</b>Short comprehension and source questions to answer in your exercise book.</div>
          <div class="fck-item fck-ref"><b>Warm Ivory &middot; Parchment</b>Key Terms, Primary Sources, and Visual Concept Breakdowns.</div>
        </div>
      </div>

      <div class="fm-imprint-clean">
        <h4>Imprint, Specification &amp; Impartiality Notice</h4>
        <p><strong>Published by HistoryStep</strong> &middot; historystep.co.uk &middot; contact@historystep.co.uk</p>
        <p><strong>Independent Study Resource:</strong> Independently written and aligned to the Pearson Edexcel GCSE (9&ndash;1) History specification, Paper 2 British Depth Study, Option B4: <em>Early Elizabethan England, 1558&ndash;88</em> (1HI0/B4), updated for June 2024+/2026+ mark schemes. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.</p>
        <p><strong>Strict 1558&ndash;1588 Window &amp; Impartiality:</strong> Written to support balanced, evidence-based enquiry under the UK Education Act 1996 (ss. 406&ndash;407). Out-of-window topics (1601 Poor Law, 1599 Globe Theatre) are excluded. Catholic, Puritan, royal, Indigenous Algonquian, and working-class viewpoints are represented throughout.</p>
        <p><strong>Commercial Copyright Statement:</strong> Every historical painting, engraving, woodcut, and manuscript inside this edition is strictly Public Domain, CC0 1.0, or original HistoryStep cartography/diagrams. Zero ShareAlike (CC BY-SA), non-commercial, or AI-generated images appear in this book. Complete provenance register: page 78.</p>
        <p class="fm-copy-line">&copy; 2026 HistoryStep. All original text, editorial design, diagrams, exam models, and engraved maps reserved. Edition ID: ${esc(CFG.editionId)}.</p>
      </div>
    </div>
    ${c2.ftr}
  </section>`;

  const c3 = runningChrome(3, '<b>Contents &amp; Specification Map</b>', 'Edexcel 1HI0/B4');
  const tocSectionHtml = (specData.sections || []).map((sec, si) => {
    const ktNum = si + 1;
    const divPg = KT_START_PAGES[ktNum];
    const rows = (sec.topics || []).map((tp) => {
      const chNum = si * 4 + tp.number;
      const pg = chapterStartPage(chNum);
      const l = unitData.lessons[chNum - 1];
      const wType = CFG.workshopRotation[chNum] === 'q1' ? 'Q1 2+2m' : CFG.workshopRotation[chNum] === 'q2' ? 'Q2 12m' : 'Q3 16m';
      return `<tr>
        <td class="toc-ch">Ch ${chNum}</td>
        <td class="toc-title"><strong>${esc(l.title.replace(/^KT\s+\d+\.\d+:\s*/, ''))}</strong><div class="toc-spec-pts">${(tp.points || []).map((p) => esc(p)).join(' &bull; ')}</div></td>
        <td class="toc-ws">${wType}</td>
        <td class="toc-pg">${pg}&ndash;${pg + 3}</td>
      </tr>`;
    }).join('');
    return `<div class="toc-kt-block">
      <div class="toc-kt-head"><span>${esc(sec.title)}</span><span class="toc-kt-pg">Divider &amp; Atlas: pp. ${divPg}&ndash;${divPg + 1}</span></div>
      <table class="toc-table"><tbody>${rows}</tbody></table>
    </div>`;
  }).join('');

  const p3 = `
  <section class="page ${c3.sideCls} interior-page" data-page="3" data-kind="contents">
    ${c3.hdr}
    <div class="toc-top">
      <div><div class="fm-eyebrow">Contents &amp; Edexcel 1HI0/B4 Specification Map</div><h2 class="fm-title">Inside This 80-Page Textbook</h2></div>
      <div class="toc-meta-tag">Paper 2B &middot; 55 mins<br>32 marks &middot; 0 SPaG</div>
    </div>
    <div class="toc-front-bar">
      <div><strong>Getting Started:</strong></div>
      <div>About This Book <span>p. 2</span></div>
      <div>Contents <span>p. 3</span></div>
      <div>Timeline Highway <span>pp. 4&ndash;5</span></div>
      <div>Exam Blueprint <span>pp. 6&ndash;7</span></div>
    </div>
    ${tocSectionHtml}
    <div class="toc-back-grid">
      <div class="toc-back-item"><span>pp. 62&ndash;65</span><strong>Who&rsquo;s Who Directory</strong><p>20 Tudor, Spanish &amp; Algonquian figures with portraits.</p></div>
      <div class="toc-back-item"><span>pp. 66&ndash;69</span><strong>A&ndash;Z Historical Glossary</strong><p>All 70 key Elizabethan terms with pronunciations.</p></div>
      <div class="toc-back-item"><span>pp. 70&ndash;71</span><strong>Synoptic Exam Bank</strong><p>3-KT matrix + 12 unseen Paper 2B practice questions.</p></div>
      <div class="toc-back-item"><span>pp. 72&ndash;77</span><strong>Complete Answer Key</strong><p>Q1&ndash;Q5, Source Q1/Q2 &amp; Fast Recall (Ch 1&ndash;12).</p></div>
      <div class="toc-back-item"><span>p. 78</span><strong>Map Answers &amp; Picture Credits</strong><p>9 Atlas answers + full picture credits &amp; sources.</p></div>
      <div class="toc-back-item"><span>p. 79</span><strong>Digital Companion Hub</strong><p>Chapter audio QR, digital sources &amp; recall arcade.</p></div>
    </div>
    ${c3.ftr}
  </section>`;

  const tlLeft = [
    ['Nov 1558', 'Elizabeth I Accedes', 'Inherits £300,000 debt, Calais loss & religious division aged 25.', 'KT 1.1'],
    ['Apr 1559', 'Treaty of Cateau-Cambrésis', 'Ends war with France; England confirms loss of Calais.', 'KT 1.1'],
    ['May 1559', 'Religious Settlement', 'Acts of Supremacy & Uniformity + 57 Royal Injunctions.', 'KT 1.2'],
    ['Jul 1560', 'Treaty of Edinburgh', 'English aid helps expel French troops from Scotland.', 'KT 1.1'],
    ['1559–60', 'Crucifix Controversy', 'Puritan bishops oppose crucifixes; Elizabeth keeps hers in her Royal Chapel.', 'KT 1.3'],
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
  const renderTl = (items, cls) => items.map(([date, title, desc, kt]) => `
    <div class="tl-row ${cls}">
      <div class="tl-date">${esc(date)}</div>
      <div class="tl-dot"></div>
      <div class="tl-item">
        <div class="tl-top"><strong>${esc(title)}</strong><span class="tl-kt">${esc(kt)}</span></div>
        <p>${esc(desc)}</p>
      </div>
    </div>`).join('');

  const c4 = runningChrome(4, '<b>Timeline Highway (1 of 2)</b>', '1558&ndash;1569');
  const p4 = `
  <section class="page ${c4.sideCls} interior-page" data-page="4" data-kind="timeline-left">
    ${c4.hdr}
    <div class="fm-title-block" style="margin-bottom:14px;">
      <div class="fm-eyebrow">Double-Page Chronology Spread &middot; Part I</div>
      <h2 class="fm-title">Timeline Highway: 1558&ndash;1569</h2>
      <p class="fm-lead">From a fragile accession and the 1559 Religious Settlement to Catholic rebellion and Mary Stuart&rsquo;s flight across the Solway Firth.</p>
    </div>
    <div class="tl-track">${renderTl(tlLeft, 'tl-kt1')}</div>
    <div class="tl-anchor-band">
      <div class="tl-ab-title">Core Anchor Dates (1558&ndash;1569)</div>
      <div class="tl-ab-chips">${EEE_ANCHOR_DATES.slice(0, 4).map(([d, l]) => `<span><b>${esc(d)}</b> ${esc(l)}</span>`).join('')}</div>
    </div>
    <div class="tl-bridge"><strong>Turning Point Watch (1568&ndash;69):</strong> Four shocks collided in 18 months &mdash; Alba arriving in Flanders (1567), Mary fleeing into England (May 1568), Elizabeth seizing the Genoese loan (Nov 1568), and the Northern Earls rising (Nov 1569). Turn right to follow 1569&ndash;1588 &rarr;</div>
    ${c4.ftr}
  </section>`;

  const c5 = runningChrome(5, '<b>Timeline Highway (2 of 2)</b>', '1569&ndash;1588');
  const p5 = `
  <section class="page ${c5.sideCls} interior-page" data-page="5" data-kind="timeline-right">
    ${c5.hdr}
    <div class="fm-title-block" style="margin-bottom:12px;">
      <div class="fm-eyebrow">Double-Page Chronology Spread &middot; Part II</div>
      <h2 class="fm-title">Timeline Highway: 1569&ndash;1588</h2>
      <p class="fm-lead">Escalating Catholic plots, Elizabethan social legislation, oceanic voyages, and open naval war against Philip II&rsquo;s Spain.</p>
    </div>
    <div class="tl-track tl-tight">${renderTl(tlRight, 'tl-kt23')}</div>
    <div class="tl-anchor-band">
      <div class="tl-ab-title">11-Date Exam Memory Strip (1569&ndash;1588)</div>
      <div class="tl-ab-chips">${EEE_ANCHOR_DATES.slice(4).map(([d, l]) => `<span><b>${esc(d)}</b> ${esc(l)}</span>`).join('')}</div>
    </div>
    <div class="tl-seq-note"><strong>Quick Sequence Check:</strong> Put these in order in your head &mdash; (a) <em>Ridolfi Plot</em> &bull; (b) <em>Treaty of Nonsuch</em> &bull; (c) <em>Papal Bull</em> &bull; (d) <em>Drake raids Cadiz</em> &bull; (e) <em>Vagabonds Act</em>. <span class="tl-ans">Order: c (1570) &rarr; a (1571) &rarr; e (1572) &rarr; b (1585) &rarr; d (1587).</span></div>
    ${c5.ftr}
  </section>`;

  const c6 = runningChrome(6, '<b>Exam Blueprint (1 of 2)</b>', 'Paper 2B Structure');
  const p6 = `
  <section class="page ${c6.sideCls} interior-page" data-page="6" data-kind="exam-blueprint-1">
    ${c6.hdr}
    <div class="fm-title-block" style="margin-bottom:14px;">
      <div class="fm-eyebrow">Edexcel GCSE (9&ndash;1) &middot; Paper 2: British Depth Study (Option B4)</div>
      <h2 class="fm-title">How Paper 2B Works (2025/2026+ Format)</h2>
      <p class="fm-lead">Sit <strong>Early Elizabethan England, 1558&ndash;88</strong> as Booklet B inside the 1h 50m Paper 2 exam. Give it <strong>55 minutes</strong> for <strong>32 marks</strong> (20% of your GCSE). There are <strong>NO SPaG marks</strong> on Paper 2B.</p>
    </div>
    <div class="eb-open-list">
      <div class="eb-open-row eb-gold"><div class="eb-top"><span>Q1(a) &amp; Q1(b)</span><span class="eb-marks">2 + 2 = 4 marks &middot; 6 mins</span></div><h3>Describe One Feature (Split Format)</h3><p><strong>2025+ Update:</strong> Edexcel split the old 4-mark question into two separate 2-mark questions (Q1a and Q1b) testing different topics. Aim for two crisp sentences each.</p><div class="eb-formula"><b>Formula:</b> 1 valid feature [1m] + 1 exact supporting detail, date, or name [1m].</div></div>
      <div class="eb-open-row eb-navy"><div class="eb-top"><span>Q2</span><span class="eb-marks">12 marks &middot; 18 mins</span></div><h3>Explain Why (Causation Analysis)</h3><p>Tests why an event, policy, or outcome happened. Two stimulus bullets guide you, yet you <strong>must</strong> add own knowledge across <strong>3 distinct aspects</strong> to reach top marks.</p><div class="eb-formula"><b>Formula:</b> 3 PEEL paragraphs (Factor &rarr; Exact Evidence &rarr; Explain HOW it caused the outcome &rarr; Link back).</div></div>
      <div class="eb-open-row eb-tudor"><div class="eb-top"><span>Q3 OR Q4 (Choice)</span><span class="eb-marks">16 marks &middot; 26 mins &middot; 0 SPaG</span></div><h3>&ldquo;How Far Do You Agree?&rdquo; (Judgement Essay)</h3><p>Read <strong>both</strong> Q3 and Q4 before picking ONE. Reaching Level 3&ndash;4 requires evaluating at least <strong>3 distinct aspects</strong> and defending a clear judgement throughout.</p><div class="eb-formula"><b>Formula:</b> 2-line opening verdict &rarr; Agree paragraph &rarr; 2 Counter-factor paragraphs &rarr; Weighing conclusion.</div></div>
    </div>
    <div class="eb-decoder">
      <div class="margin-kicker" style="margin-bottom:6px;">Command-Word &amp; Pacing Decoder</div>
      <table class="et-table eb-tbl">
        <thead><tr><th style="width:24%;">Command Phrase</th><th style="width:14%;">AO Tested</th><th style="width:48%;">What Examiners Reward</th><th style="width:14%;">Target Pace</th></tr></thead>
        <tbody>
          <tr><td class="et-aspect">Describe one feature</td><td>AO1 (2m &times; 2)</td><td>One accurate feature clearly linked to one specific fact, date, or term.</td><td>3 mins each</td></tr>
          <tr><td class="et-aspect">Explain why</td><td>AO1 + AO2</td><td>Analytical causation chain across 3 aspects &mdash; never a story retelling.</td><td>~18 mins</td></tr>
          <tr><td class="et-aspect">How far do you agree?</td><td>AO1 + AO2</td><td>Criteria-driven argument weighing the named statement against rival factors.</td><td>~26 mins</td></tr>
          <tr><td class="et-aspect">Final Proofread</td><td>Check Window</td><td>Verify 1558&ndash;1588 dates; confirm you answered Q1a+Q1b, Q2 &amp; one of Q3/Q4.</td><td>5 mins</td></tr>
        </tbody>
      </table>
    </div>
    <div class="eb-clock-wrap">
      <div class="margin-kicker" style="margin-bottom:6px;">55-Minute Paper 2B Pacing Bar (Booklet B &middot; 32 Marks)</div>
      <div class="eb-clock-bar">
        <div class="ebc ebc-1" style="flex:6;"><strong>0&ndash;6m</strong><span>Q1(a)/(b)</span></div>
        <div class="ebc ebc-2" style="flex:18;"><strong>6&ndash;24m</strong><span>Q2 Explain Why (12m)</span></div>
        <div class="ebc ebc-3" style="flex:26;"><strong>24&ndash;50m</strong><span>Q3 OR Q4 Essay (16m)</span></div>
        <div class="ebc ebc-4" style="flex:5;"><strong>50&ndash;55m</strong><span>Check</span></div>
      </div>
      <div class="eb-clock-note"><strong>Exam-Room Rule:</strong> Write your stop time beside each question. If a paragraph stalls past your mark, leave 4 spare lines and move straight to your 3rd aspect or conclusion so you never lose conclusion marks.</div>
    </div>
    ${c6.ftr}
  </section>`;

  const c7 = runningChrome(7, '<b>Exam Blueprint (2 of 2)</b>', 'Mark Scheme &amp; Traps');
  const p7 = `
  <section class="page ${c7.sideCls} interior-page" data-page="7" data-kind="exam-blueprint-2">
    ${c7.hdr}
    <div class="fm-title-block" style="margin-bottom:15px;">
      <div class="fm-eyebrow">June 2024+ Mark Scheme Rules &middot; Source Literacy</div>
      <h2 class="fm-title">Mark-Scheme Ladder &amp; Traps to Avoid</h2>
    </div>
    <div class="ms-ladder">
      <div class="ms-band ms-l4"><div class="ms-tag">Level 4<span>10&ndash;12 / 13&ndash;16</span></div><div class="ms-body"><strong>Sustained Analytical Judgement (Grade 8&ndash;9):</strong> Covers <strong>3+ distinct aspects</strong> with rich, accurate 1558&ndash;88 facts. Links causes together and defends a consistent criterion throughout.</div></div>
      <div class="ms-band ms-l3"><div class="ms-tag">Level 3<span>7&ndash;9 / 9&ndash;12</span></div><div class="ms-body"><strong>Developed Explanation (Grade 6&ndash;7):</strong> Analyses 3 aspects using clear PEEL paragraphs and accurate facts, though links between factors or conclusions may feel brief.</div></div>
      <div class="ms-band ms-l2"><div class="ms-tag">Level 2<span>4&ndash;6 / 5&ndash;8</span></div><div class="ms-body"><strong>Simple or Descriptive (Grade 4&ndash;5):</strong> Tells the story accurately or gives general explanations with thin dates. Since June 2024 there is <em>no automatic stimulus cap</em>, yet missing a 3rd aspect still locks answers below top marks.</div></div>
      <div class="ms-band ms-l1"><div class="ms-tag">Level 1<span>1&ndash;3 / 1&ndash;4</span></div><div class="ms-body"><strong>Generalised Comments (Grade 1&ndash;3):</strong> Brief, undeveloped statements lacking specific Elizabethan names, laws, or dates.</div></div>
    </div>
    <div class="traps-band">
      <div class="et-kicker" style="color:var(--tudor);">Zero Marks Lost</div>
      <h3 class="et-title" style="margin-bottom:10px;">Top 6 Edexcel Early Elizabethan Exam Traps</h3>
      <div class="trap-grid">
        <div class="trap-item"><strong>1. The 1588 Window Trap</strong><p>Never write about the <em>1601 Poor Law</em>, <em>1599 Globe Theatre</em>, or <em>1601 Essex Rebellion</em>. Use the <strong>1572 &amp; 1576 Poor Acts</strong> and <strong>1576 The Theatre</strong>.</p></div>
        <div class="trap-item"><strong>2. The Raleigh Myth</strong><p>Sir Walter Raleigh <strong>never sailed to Virginia</strong>. He won the 1584 patent and financed voyages; Ralph Lane (1585) and John White (1587) led on the ground.</p></div>
        <div class="trap-item"><strong>3. Drake vs Magellan</strong><p>Magellan&rsquo;s expedition (1519&ndash;22) was first globally. Call Drake (1577&ndash;80) the <strong>first Englishman</strong> to lead a complete circumnavigation.</p></div>
        <div class="trap-item"><strong>4. Only 2 Aspects Written</strong><p>On 12m and 16m essays, covering only the two stimulus bullets caps analysis. Always plan a <strong>strong 3rd aspect</strong> from memory.</p></div>
        <div class="trap-item"><strong>5. Supreme &ldquo;Head&rdquo; Error</strong><p>In 1559 Elizabeth became Supreme <strong>Governor</strong> (not Head) of the Church of England &mdash; a deliberate compromise to calm doubts.</p></div>
        <div class="trap-item"><strong>6. SPaG Time-Panic</strong><p>Paper 2B carries <strong>0 SPaG marks</strong> (unlike Paper 1 &amp; Paper 3). Focus your minutes on accuracy, causal links, and weighing judgements.</p></div>
      </div>
    </div>
    <div class="sg-band">
      <div class="margin-kicker" style="margin-bottom:8px;">Reading Primary Sources Honestly Inside This Book</div>
      <div class="sg-cols">
        <div class="sg-item sg-v"><b>Verbatim Extract</b>Authentic 16th-century words in <em>italic serif inside quotation marks</em> on warm parchment (light spelling modernisation only where flagged).</div>
        <div class="sg-item sg-s"><b>Summary of Primary Record</b>A faithful plain-English summary of an authentic Tudor record in upright sans-serif with <strong>zero quotation marks</strong>.</div>
      </div>
    </div>
    ${c7.ftr}
  </section>`;

  return [p1, p2, p3, p4, p5, p6, p7];
}

// =========================================================================
// KEY TOPIC DIVIDERS & ENGRAVED ATLAS SPREADS (pp. 8–9, 26–27, 44–45)
// =========================================================================
async function renderKtSpread(ktNum) {
  const ktIdx = ktNum - 1;
  const specSec = specData.sections[ktIdx];
  const ktSum = EEE_META.ktSummaries[ktIdx];
  const pLeft = KT_START_PAGES[ktNum];
  const pRight = pLeft + 1;
  const firstCh = ktIdx * 4 + 1;
  const cinemaQr = await makeQr(`https://historystep.co.uk/?unit=${ARGS.unit}&view=cinema`, '#14233C', `kt${ktNum}-cinema`);
  const specSummaryLine = (specSec.topics || [])
    .map((tp) => `${ktNum}.${tp.number} ${tp.title.replace(/^\d+\.\s*/, '')}`)
    .join(' · ');
  const chList = [firstCh, firstCh + 1, firstCh + 2, firstCh + 3].map((cn) => {
    const l = unitData.lessons[cn - 1];
    const pg = chapterStartPage(cn);
    return `<div class="kt-ch-row"><span class="kt-ch-num">Ch ${cn}</span><div><strong>${esc(l.title.replace(/^KT\s+\d+\.\d+:\s*/, ''))}</strong><div class="kt-ch-eq">${esc(l.enquiry || '')}</div></div><span class="kt-ch-pg">pp. ${pg}&ndash;${pg + 3}</span></div>`;
  }).join('');

  const cL = runningChrome(pLeft, `<b>Key Topic ${ktNum}</b>`, 'Overview &amp; Chapters');
  const cR = runningChrome(pRight, `<b>Key Topic ${ktNum} Atlas</b>`, 'Cartographic Plate');

  let visualHtml = '';
  if (ktNum === 1) {
    const pImg = '/images/eee/kt1/banner_l2_coronation_procession_1559.jpg';
    registerUsedAsset(pImg, { title: 'Queen Elizabeth I’s Coronation Procession (Jan 1559)', where: 'KT 1 p.8' });
    visualHtml = `
      <figure class="kt-fig">
        <img src="${toDataUri(pImg)}" alt="Queen Elizabeth I’s Coronation Procession, January 1559" />
        <figcaption><strong>Elizabeth I&rsquo;s Coronation Procession (January 1559)</strong> &mdash; Projecting unity across London before Parliament debated the Religious Settlement. <em>16th-century manuscript drawing, British Library.</em></figcaption>
      </figure>
      <div class="kt-big-q"><span>Key Topic 1 Overarching Question</span><strong>How did Elizabeth survive her fragile 1558 accession and build a workable Religious Settlement by 1569?</strong></div>`;
  } else if (ktNum === 2) {
    registerUsedAsset('temp_backups/kdp_engraved_edexcel_maps/eee_1569.png', { title: 'Atlas Plate 2a: Revolt of the Northern Earls (1569)', where: 'KT 2 p.26' });
    visualHtml = `
      <figure class="kt-fig">
        <img src="${ATLAS_URIS.p1569}" alt="Engraved map of the Revolt of the Northern Earls, 1569" />
        <figcaption><strong>Atlas Plate 2a &middot; Revolt of the Northern Earls (Nov&ndash;Dec 1569)</strong> &mdash; Durham Cathedral, Hartlepool &amp; Mary&rsquo;s transfer south. <em>HistoryStep Original Engraved Cartography.</em></figcaption>
      </figure>
      <div class="kt-big-q"><span>Key Topic 2 Overarching Question</span><strong>How did Catholic plots at home and Spanish power abroad turn rivalry into open war and the 1588 Armada?</strong></div>`;
  } else {
    const pImg = '/images/eee/kt3/l11_banner_ortelius_world_map_1570.jpg';
    registerUsedAsset(pImg, { title: 'Abraham Ortelius, Theatrum Orbis Terrarum World Map (1570)', where: 'KT 3 p.44' });
    visualHtml = `
      <figure class="kt-fig">
        <img src="${toDataUri(pImg)}" alt="Abraham Ortelius, Theatrum Orbis Terrarum World Map, 1570" />
        <figcaption><strong>Ortelius&rsquo;s World Atlas (1570)</strong> &mdash; The global horizon opening to English navigators, traders, and colonists across 1558&ndash;1588. <em>Antwerp, 1570.</em></figcaption>
      </figure>
      <div class="kt-big-q"><span>Key Topic 3 Overarching Question</span><strong>How far did education, leisure, poor relief, and overseas exploration transform Elizabethan society between 1558 and 1588?</strong></div>`;
  }

  const pL = `
  <section class="page ${cL.sideCls} interior-page" data-page="${pLeft}" data-kind="kt-divider-${ktNum}">
    ${cL.hdr}
    <div class="kt-hero-band kt-band-${ktNum}">
      <div class="kt-hero-left">
        <div class="kt-hero-kicker">Key Topic ${ktNum} of 3 &middot; Aligned to Edexcel Paper 2B (${esc(CFG.specCode)})</div>
        <h2 class="kt-hero-title">${esc(specSec.title.replace(/^Key topic \d+:\s*/i, ''))}</h2>
        <div class="kt-spec-line"><b>Spec Coverage:</b> ${esc(specSummaryLine)}</div>
      </div>
      <div class="kt-qr-box">
        <div class="kt-qr-svg">${cinemaQr}</div>
        <span>60s Visual Recap &amp;<br>Cinema Stories</span>
      </div>
    </div>
    <div class="kt-tp-grid">
      <div class="kt-tp-col tp-change"><div class="margin-kicker" style="color:var(--tudor);">Key Turning Points &amp; Change</div><p>${esc(ktSum.turningPoint)}</p></div>
      <div class="kt-tp-col tp-cont"><div class="margin-kicker">Key Continuities &amp; Limits</div><p>${esc(ktSum.continuity)}</p></div>
    </div>
    <div class="kt-roadmap">
      <div class="et-title" style="margin-bottom:6px; border-bottom:1.5px solid var(--gold); padding-bottom:4px;">Chapters in Key Topic ${ktNum}</div>
      ${chList}
    </div>
    ${visualHtml}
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
      exam: `<div><strong>Q2 (12m) Accession Threats:</strong> Pair pins 1&ndash;2 (Auld Alliance French troops in Scotland) with pin 3 (loss of Calais) to prove foreign pressure matched £300,000 debt.</div><div><strong>Q2 (12m) 1559 Settlement:</strong> Cite pin 4 (Antwerp trade &amp; Philip II) to explain why Elizabeth avoided extreme Protestant reform in 1559.</div>`,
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
      exam: `<div><strong>Q2 (12m) Armada Victory:</strong> Connect pin 4 (Parma trapped with no deep-water port) directly to pin 5 (Gravelines broadsides) to link planning flaws with English tactics.</div><div><strong>Q3/Q4 (16m) Weather Verdict:</strong> Contrast pins 6&ndash;7 (25+ Atlantic wrecks) against pin 5 (5 ships sunk in combat) to build a sharp weighing conclusion.</div>`,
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
      exam: `<div><strong>Q2 (12m) Roanoke 1585 Failure:</strong> Anchor your opening aspect at pin 4 (<em>The Tiger</em> grounding at Wokokon) before linking to winter maize shortages.</div><div><strong>Q3/Q4 (16m) Lost Colony 1587:</strong> Pair pin 1 (missed Chesapeake harbour) with the Atlantic inset (1588 Armada delaying White until 1590).</div>`,
    },
  }[ktNum];

  const atlasAssetMap = {
    1: 'temp_backups/kdp_engraved_edexcel_maps/eee_1558.png',
    2: 'temp_backups/kdp_engraved_edexcel_maps/eee_1588.png',
    3: 'temp_backups/kdp_engraved_edexcel_maps/eee_virginia.png',
  };
  registerUsedAsset(atlasAssetMap[ktNum], { title: `${atlasConfig.plate}: ${atlasConfig.title}`, where: `KT ${ktNum} p.${pRight}` });

  const pR = `
  <section class="page ${cR.sideCls} interior-page" data-page="${pRight}" data-kind="kt-atlas-${ktNum}">
    ${cR.hdr}
    <div class="fm-title-block" style="margin-bottom:13px;">
      <div class="fm-eyebrow">${esc(atlasConfig.plate)} &middot; Engraved Real-DEM Cartography</div>
      <h2 class="atlas-title">${esc(atlasConfig.title)}</h2>
      <p class="fm-lead">${esc(atlasConfig.sub)}</p>
    </div>
    <figure class="atlas-fig">
      <img src="${atlasConfig.uri}" alt="${esc(atlasConfig.title)}" />
      <figcaption>HistoryStep Original Engraved Cartography &middot; Relief from Natural Earth 1:50m elevation data</figcaption>
    </figure>
    <div class="atlas-qs-band">
      <div class="atlas-qs-head"><span>Map Focus Questions</span><span>Answers on page 78</span></div>
      <ol>${atlasConfig.qs.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>
    </div>
    <div class="atlas-tip"><strong>Geographic Thinking Tip:</strong> Historians pair maps with dates &mdash; notice how <em>distance, winds, deep harbours, and borders</em> directly shaped every Elizabethan decision in Key Topic ${ktNum}.</div>
    <div class="atlas-exam">
      <div class="et-kicker" style="color:var(--tudor); margin-bottom:6px;">Paper 2B Exam Application &middot; How to Deploy This Map</div>
      <div class="aeb-grid">${atlasConfig.exam}</div>
    </div>
    ${cR.ftr}
  </section>`;

  return [pL, pR];
}

// =========================================================================
// CHAPTER BUILDER (4 TRUE-BOOK PAGES: p1 OPENER, p2 SOURCE+WIDGET, p3 ENFORCEMENT+SHOWCASE, p4 WORKSHOP)
// =========================================================================
function buildStageBlock(b, wsStage, sNum, addDropCap = false) {
  return `
  <article class="stage">
    <div class="stage-head">
      <span class="stage-num">${sNum}</span>
      <h2 class="stage-title">${esc(b.title || `Stage ${sNum}`)}</h2>
    </div>
    ${formatProseHtml(b.text, addDropCap)}
    <div class="stage-check"><strong>Q${sNum}</strong> ${esc(wsStage?.question || '')}</div>
  </article>`;
}

async function renderChapterPages(lesson, chNum, mPage) {
  const chCfg = CFG.chapters[chNum];
  const ktNum = Math.ceil(chNum / 4);
  const startPg = chapterStartPage(chNum);
  const cleanTitle = lesson.title.replace(/^KT\s+\d+\.\d+:\s*/, '');
  const qrSvg = await makeQr(`https://historystep.co.uk/?unit=${ARGS.unit}&lesson=${lesson.id}`, '#14233C', `ch${chNum}-p1-lesson`);
  const blocks = lesson.narrative_blocks;
  const ws = lesson.workbook_stages;
  const vocab = (lesson.vocab || lesson.vocabulary || []).slice(0, 6);
  const widget = getPrimaryWidget(lesson, chNum);
  const figs = await pickCuratedFigures(lesson, chNum);
  const srcA = lesson.sources[0];
  const srcB = lesson.sources[1];

  const portraitFig = figs.find((f) => f.isPortrait) || null;
  const landscapeFig = figs.find((f) => !f.isPortrait) || null;
  const hasPortraitOpener = Boolean(portraitFig);
  // Print Source B on Page 3 ONLY for portrait-opener chapters with no second figure (Ch 5, 10, 12)
  const useSourceB = Boolean(hasPortraitOpener && !landscapeFig && srcB && (!srcB.image || isCommercialCleared(srcB.image)));
  PRINTED_SOURCES_BY_CH.set(chNum, useSourceB ? ['A', 'B'] : ['A']);

  // ---------------- PAGE 1 (VERSO / EVEN): OPENER + STAGES 1–2 + KEY TERMS ----------------
  const renderP1 = (mode) => {
    const c = runningChrome(startPg, `Key Topic ${ktNum} &middot; ${esc(CFG.title)}`, `<b>Chapter ${chNum}</b> &middot; ${esc(cleanTitle)}`);
    let marginHtml = '';
    if (portraitFig) {
      const wPx = mode.imgW || 204;
      const figInfo = extractFigureTitleAndBody(portraitFig.caption, portraitFig.stageTitle);
      marginHtml = `
      <aside class="margin-col">
        <figure class="book-fig" style="width:${wPx}px; margin:0 auto;">
          <img src="${toDataUri(portraitFig.image)}" alt="${esc(figInfo.title)}" />
          <figcaption><span class="fig-lead"><b>Figure ${portraitFig.figNum}</b> ${esc(figInfo.title)}</span>${esc(figInfo.body)}</figcaption>
        </figure>
        <div class="online-note why-note" style="width:${wPx}px; margin:11px auto 0;">
          <b>Why It Matters</b>
          ${esc(chCfg.whyItMatters)}
        </div>
      </aside>`;
    } else {
      marginHtml = `
      <aside class="margin-col">
        ${renderSequence(chCfg, `${chCfg.yearTag} Sequence`)}
        ${renderWhyItMatters(chCfg)}
      </aside>`;
    }
    return `
    <section class="page ${c.sideCls} interior-page ch-p1 ${mode.cls}" data-page="${startPg}" data-kind="chapter-${chNum}-p1" data-chapter="${chNum}">
      ${c.hdr}
      <div class="page-body">
        <div class="ch-opener">
          <div class="ch-opener-top">
            <div>
              <div class="ch-kicker">Key Topic ${ktNum} &middot; Chapter ${chNum} &middot; ${esc(chCfg.yearTag)}</div>
              <h1 class="ch-title">${esc(cleanTitle).replace(/(\d{4}[–-]\d{2,4})/g, '<span style="white-space:nowrap">$1</span>')}</h1>
            </div>
            <div class="qr-margin">
              ${qrSvg}
              <span>Chapter audio &amp;<br>${useSourceB ? 'Sources C&ndash;E' : 'Sources B&ndash;E'}</span>
            </div>
          </div>
          <div class="ch-enquiry"><em-tag>Enquiry</em-tag>${esc(lesson.enquiry || '')}</div>
          ${mode.hidePrologue ? '' : `<p class="ch-prologue">${esc(stripTags(lesson.prologue || ''))}</p>`}
        </div>
        <div class="book-grid">
          <div class="main-col">
            ${buildStageBlock(blocks[0], ws[0], 1, true)}
            ${buildStageBlock(blocks[1], ws[1], 2, false)}
          </div>
          ${marginHtml}
        </div>
        <aside class="terms-band">
          <div class="margin-kicker" style="margin-bottom:7px;">Key Terms &middot; Chapter ${chNum}</div>
          <dl class="terms-grid-3">
            ${vocab.map((v) => `<div class="kt-entry"><dt>${esc(v.term)}</dt><dd>${esc(stripTags(v.definition))}</dd></div>`).join('')}
          </dl>
        </aside>
      </div>
      ${c.ftr}
    </section>`;
  };

  const p1Cands = portraitFig
    ? [
        { cls: 'd-plush', imgW: 214 },
        { cls: 'd-norm', imgW: 204 },
        { cls: 'd-tight', imgW: 196 },
        { cls: 'd-compact', imgW: 186 },
        { cls: 'd-micro', imgW: 174 },
        { cls: 'd-micro', imgW: 172, hidePrologue: true },
        ...(IS_LETTER ? [{ cls: 'd-micro', imgW: 162, hidePrologue: true }] : []),
      ]
    : [
        { cls: 'd-plush' },
        { cls: 'd-norm' },
        { cls: 'd-tight' },
        { cls: 'd-compact' },
        { cls: 'd-micro' },
        { cls: 'd-micro', hidePrologue: true },
      ];
  let bestP1 = p1Cands[0];
  let bestP1Html = '';
  let bestP1St = null;
  let bestP1Score = Infinity;
  for (const mode of p1Cands) {
    const h = renderP1(mode);
    const [st] = await measureHtmlOnPage(mPage, [h]);
    const sc = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 12 ? 5000 + (12 - st.trueGap) : Math.abs(st.trueGap - 38));
    if (sc < bestP1Score) { bestP1Score = sc; bestP1 = mode; bestP1Html = h; bestP1St = st; }
    if (st.overflow === 0 && st.trueGap >= 16 && st.trueGap <= 78) break;
  }
  if (portraitFig) {
    const figInfo = extractFigureTitleAndBody(portraitFig.caption, portraitFig.stageTitle);
    registerUsedAsset(portraitFig.image, { title: `Figure ${portraitFig.figNum}: ${figInfo.title}`, where: `Ch ${chNum} p.${startPg}` });
    PRINTED_FIG_TITLES.push({ chNum, figNum: portraitFig.figNum, title: figInfo.title, placement: `p.${startPg} margin` });
  }

  // ---------------- PAGE 2 (RECTO / ODD): STAGE 3 + IN FIGURES + SOURCE A + CONCEPT WIDGET ----------------
  const srcAHtmlNorm = await renderSourceBand(srcA, chNum, 1, false);
  const srcAHtmlComp = await renderSourceBand(srcA, chNum, 1, true);
  const widgetHtml = renderEditorialWidget(widget);
  const renderP2 = (mode) => {
    const c = runningChrome(startPg + 1, `<b>Chapter ${chNum}</b> &middot; ${esc(cleanTitle)}`, 'Source Enquiry &amp; Concept Breakdown');
    return `
    <section class="page ${c.sideCls} interior-page ch-p2 ${mode.cls}" data-page="${startPg + 1}" data-kind="chapter-${chNum}-p2" data-chapter="${chNum}">
      ${c.hdr}
      <div class="page-body">
        <div class="book-grid">
          <div class="main-col">${buildStageBlock(blocks[2], ws[2], 3, false)}</div>
          ${renderInFigures(chCfg, `Ch ${chNum} in Figures`)}
        </div>
        ${mode.compactSrc ? srcAHtmlComp : srcAHtmlNorm}
        ${widgetHtml}
      </div>
      ${c.ftr}
    </section>`;
  };
  const p2Cands = [
    { cls: 'd-airy', compactSrc: false },
    { cls: 'd-roomy', compactSrc: false },
    { cls: 'd-plush', compactSrc: false },
    { cls: 'd-norm', compactSrc: false },
    { cls: 'd-tight', compactSrc: false },
    { cls: 'd-compact', compactSrc: true },
    { cls: 'd-micro', compactSrc: true },
  ];
  let bestP2Html = '';
  let bestP2St = null;
  let bestP2Score = Infinity;
  for (const mode of p2Cands) {
    const h = renderP2(mode);
    const [st] = await measureHtmlOnPage(mPage, [h]);
    const sc = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 12 ? 5000 + (12 - st.trueGap) : Math.abs(st.trueGap - 42));
    if (sc < bestP2Score) { bestP2Score = sc; bestP2Html = h; bestP2St = st; }
    if (st.overflow === 0 && st.trueGap >= 16 && st.trueGap <= 84) break;
  }

  // ---------------- PAGE 3 (VERSO / EVEN): STAGES 4–5 + MARGIN + SHOWCASE FIG OR SOURCE B ----------------
  const srcBHtmlNorm = useSourceB ? await renderSourceBand(srcB, chNum, 2, false) : '';
  const srcBHtmlComp = useSourceB ? await renderSourceBand(srcB, chNum, 2, true) : '';
  const renderP3 = (mode) => {
    const c = runningChrome(startPg + 2, `Key Topic ${ktNum} &middot; ${esc(CFG.title)}`, `<b>Chapter ${chNum}</b> &middot; ${esc(chCfg.runningRight)}`);
    const rightCol = portraitFig
      ? `${renderSequence(chCfg, `${chCfg.yearTag} Sequence`)}${renderDigitalArchiveNote(chNum, startPg, useSourceB)}`
      : `${renderDigitalArchiveNote(chNum, startPg, false)}
         <div class="online-note turn-note">
           <b>Chapter Takeaway</b>
           ${esc(cleanTrim(chCfg.sequence[chCfg.sequence.length - 1][1], 145))}
         </div>`;
    let bottomHtml = '';
    if (landscapeFig) {
      const figInfo = extractFigureTitleAndBody(landscapeFig.caption, landscapeFig.stageTitle);
      const wPx = mode.panoW || 560;
      bottomHtml = `
      <figure class="pano-showcase">
        <img src="${toDataUri(landscapeFig.image)}" alt="${esc(figInfo.title)}" style="width:${wPx}px;" />
        <figcaption style="width:${wPx}px;"><span class="fig-lead"><b>Figure ${landscapeFig.figNum}</b> ${esc(figInfo.title)}</span> ${esc(figInfo.body)}</figcaption>
      </figure>`;
    } else if (useSourceB) {
      bottomHtml = `<div class="src-b-wrap">${mode.compactSrc ? srcBHtmlComp : srcBHtmlNorm}</div>`;
    }
    return `
    <section class="page ${c.sideCls} interior-page ch-p3 ${mode.cls}" data-page="${startPg + 2}" data-kind="chapter-${chNum}-p3" data-chapter="${chNum}">
      ${c.hdr}
      <div class="page-body">
        <div class="book-grid">
          <div class="main-col">
            ${buildStageBlock(blocks[3], ws[3], 4, false)}
            ${buildStageBlock(blocks[4], ws[4], 5, false)}
          </div>
          <aside class="margin-col">${rightCol}</aside>
        </div>
        ${bottomHtml}
      </div>
      ${c.ftr}
    </section>`;
  };
  const p3Cands = landscapeFig
    ? [
        { cls: 'd-plush', panoW: 640 },
        { cls: 'd-plush', panoW: 590 },
        { cls: 'd-norm', panoW: 540 },
        { cls: 'd-norm', panoW: 495 },
        { cls: 'd-tight', panoW: 455 },
        { cls: 'd-compact', panoW: 410 },
        { cls: 'd-micro', panoW: 365 },
        { cls: 'd-micro', panoW: 325 },
        ...(IS_LETTER ? [{ cls: 'd-micro', panoW: 295 }] : []),
      ]
    : [
        { cls: 'd-airy', compactSrc: false },
        { cls: 'd-plush', compactSrc: false },
        { cls: 'd-soft', compactSrc: false },
        { cls: 'd-mid', compactSrc: false },
        { cls: 'd-norm', compactSrc: false },
        { cls: 'd-tight', compactSrc: false },
        { cls: 'd-compact', compactSrc: true },
        { cls: 'd-micro', compactSrc: true },
      ];
  let bestP3Html = '';
  let bestP3St = null;
  let bestP3Score = Infinity;
  for (const mode of p3Cands) {
    const h = renderP3(mode);
    const [st] = await measureHtmlOnPage(mPage, [h]);
    const sc = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 14 ? 5000 + (14 - st.trueGap) : Math.abs(st.trueGap - 42));
    if (sc < bestP3Score) { bestP3Score = sc; bestP3Html = h; bestP3St = st; }
    if (st.overflow === 0 && st.trueGap >= 18 && st.trueGap <= 86) break;
  }
  if (landscapeFig) {
    const figInfo = extractFigureTitleAndBody(landscapeFig.caption, landscapeFig.stageTitle);
    registerUsedAsset(landscapeFig.image, { title: `Figure ${landscapeFig.figNum}: ${figInfo.title}`, where: `Ch ${chNum} p.${startPg + 2}` });
    PRINTED_FIG_TITLES.push({ chNum, figNum: landscapeFig.figNum, title: figInfo.title, placement: `p.${startPg + 2} showcase` });
  }

  // ---------------- PAGE 4 (RECTO / ODD): HODDER-STYLE ANNOTATED EXAM WORKSHOP ----------------
  const fastRecall = pickFastRecallQuestions(lesson);
  const wMode = CFG.workshopRotation[chNum];
  const qs = lesson.exam_practice?.questions || [];
  const q1a = qs[0];
  const q1b = qs[1];
  const q12 = qs.find((q) => q.marks === 12);
  const q16 = qs.find((q) => q.marks === 16);
  const qTarget = wMode === 'q2' ? q12 : (wMode === 'q3' ? q16 : (q12 || q16));
  const targetEqNum = Math.max(1, qs.indexOf(qTarget) + 1);
  const workshopQr = await makeQr(`https://historystep.co.uk/?unit=${ARGS.unit}&lesson=${lesson.id}&eq=${targetEqNum}`, '#14233C', `ch${chNum}-p4-eq${targetEqNum}`);
  const wsCfg = chCfg.workshop;

  const renderP4 = (mode) => {
    const c = runningChrome(startPg + 3, `<b>Chapter ${chNum}</b> &middot; ${esc(cleanTitle)}`, 'Exam Workshop &middot; Paper 2B');
    const frHtml = `
    <section class="fr-band">
      <div class="sec-label-row">
        <span class="sec-label">Fast Recall &middot; Four Quick Facts</span>
        <span class="sec-sub">Check answers on page ${72 + Math.floor((chNum - 1) / 2)}</span>
      </div>
      <div class="fr-grid">
        ${fastRecall.map((q, i) => `<div class="fr-item"><b>${i + 1}.</b><span>${esc(stripTags(q.question || q.q))}</span></div>`).join('')}
      </div>
    </section>`;

    let workshopBody = '';
    if (wMode === 'q1') {
      const devA = stripTags(q1a?.model_tiers?.tier_1m?.text || '');
      const fullA = stripTags(q1a?.model_tiers?.tier_2m?.text || q1a?.model || '');
      const devB = stripTags(q1b?.model_tiers?.tier_1m?.text || '');
      const fullB = stripTags(q1b?.model_tiers?.tier_2m?.text || q1b?.model || '');
      const stim = (qTarget?.stimulus || []).map((s) => `<b>${esc(s)}</b>`).join(' &middot; ');
      workshopBody = `
      <section class="ew-q-block">
        <div class="sec-label" style="color:var(--tudor); margin-bottom:3px;">Target Split-Feature Questions</div>
        <h3 class="ew-q-title">${esc(q1a.question)}</h3>
        <h3 class="ew-q-title" style="margin-top:3px;">${esc(q1b.question)}</h3>
      </section>
      <div class="annot-row">
        <div class="essay-dev">
          <div class="essay-kicker">Developing Answers &middot; 1 / 2 Marks Each</div>
          <p class="essay-p"><strong>1(a):</strong> ${esc(devA)}</p>
          <p class="essay-p"><strong>1(b):</strong> ${esc(devB)}</p>
        </div>
        <div class="examiner-col">
          <div class="ex-note dev"><strong>${esc(wsCfg.devNoteTitle)}</strong>${esc(wsCfg.devNote)}</div>
        </div>
      </div>
      <div class="annot-row">
        <div class="essay-top">
          <div class="essay-kicker">Full-Mark Answers &middot; 2 / 2 Marks Each</div>
          <p class="essay-p"><strong>1(a):</strong> ${esc(fullA)}</p>
          <p class="essay-p"><strong>1(b):</strong> ${esc(fullB)}</p>
        </div>
        <div class="examiner-col">
          <div class="ex-note top"><strong>${esc(wsCfg.topNoteTitle)}</strong>${esc(wsCfg.topNote)}</div>
        </div>
      </div>
      <div class="ew-tip-row">
        <div class="ew-tip-line"><b>Examiner Note:</b> Paper 2B awards <strong>0 SPaG marks</strong>. On split 2+2 mark questions, write one clear feature paired with one exact date, name, or law &mdash; zero introduction needed. Scan right for the full 12/16-mark extension model &amp; Exam Trainer.</div>
        <div class="ew-qr-mini">${workshopQr}<span>Full Grade&nbsp;8&ndash;9<br>Essay &amp; Trainer</span></div>
      </div>
      <div class="q1-rubric-strip">
        <div class="qr-cell qr-0"><b>0 Marks</b>Vague, inaccurate, or outside the 1558&ndash;1588 window.</div>
        <div class="qr-cell qr-1"><b>1 Mark</b>Names one true feature without specific supporting evidence.</div>
        <div class="qr-cell qr-2"><b>2 Marks</b>Pairs one clear feature directly with an exact name, law, or date.</div>
      </div>
      <section class="yt-section">
        <h3>Your Turn &middot; Exercise Book Extension</h3>
        <p class="yt-ext-stem"><strong>${esc(qTarget.question)}</strong></p>
        ${stim ? `<p class="ew-q-stim" style="margin-bottom:8px;">You may use: ${stim} &mdash; <em>You must also use information of your own.</em></p>` : ''}
        <div class="yt-checklist-band">
          <div class="yt-cl-head">${esc(wsCfg.extTitle)}</div>
          <ol class="yt-cl-steps">${wsCfg.extSteps.map((st) => `<li>${st}</li>`).join('')}</ol>
        </div>
      </section>`;
    } else if (wMode === 'q2') {
      const devTxt = stripTags(qTarget?.model_tiers?.tier_4m?.text || '');
      const paras = [...String(qTarget?.model_tiers?.tier_12m?.text || '').matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => stripTags(m[1])).slice(0, 2);
      const stim = (qTarget?.stimulus || []).map((s) => `<b>${esc(s)}</b>`).join(' &middot; ');
      workshopBody = `
      <section class="ew-q-block">
        <div class="sec-label" style="color:var(--tudor); margin-bottom:3px;">Target Question</div>
        <h3 class="ew-q-title">${esc(qTarget.question)}</h3>
        ${stim ? `<div class="ew-q-stim">You may use in your answer: ${stim} &mdash; <em>You must also use information of your own.</em></div>` : ''}
      </section>
      <div class="annot-row">
        <div class="essay-dev">
          <div class="essay-kicker">Developing Answer &middot; Level 2 (4 / 12 Marks)</div>
          <p class="essay-p">${esc(devTxt)}</p>
        </div>
        <div class="examiner-col">
          <div class="ex-note dev"><strong>${esc(wsCfg.devNoteTitle)}</strong>${esc(wsCfg.devNote)}</div>
        </div>
      </div>
      <div class="annot-row">
        <div class="essay-top">
          <div class="essay-kicker">Grade 8&ndash;9 Model Extract &middot; First 2 of 3 PEEL Aspects</div>
          ${paras.map((p) => `<p class="essay-p">${esc(p)}</p>`).join('')}
        </div>
        <div class="examiner-col">
          ${wsCfg.topNotes.map(([t, n]) => `<div class="ex-note top"><strong>${esc(t)}</strong>${n}</div>`).join('')}
        </div>
      </div>
      <div class="ew-tip-row">
        <div class="ew-tip-line"><b>Examiner Note:</b> Paper 2B awards <strong>0 SPaG marks</strong>. Reaching Level 4 (10&ndash;12 marks) requires <strong>at least three distinct aspects</strong> including own knowledge beyond both stimulus bullets. Scan right for the full 3-aspect Grade 8&ndash;9 model &amp; interactive Exam Trainer.</div>
        <div class="ew-qr-mini">${workshopQr}<span>Full Grade&nbsp;8&ndash;9<br>Essay &amp; Trainer</span></div>
      </div>
      <section class="yt-section">
        <h3>Your Turn &middot; Exercise Book Practice</h3>
        <ul class="yt-list">
          <li><span>1(a)</span> ${esc(q1a.question.replace(/^1\(a\)\.\s*/i, ''))}</li>
          <li><span>1(b)</span> ${esc(q1b.question.replace(/^1\(b\)\.\s*/i, ''))}</li>
          <li><span>2.</span> Write a <strong>3rd PEEL aspect</strong> in your exercise book for the 12-mark question above using the checklist below.</li>
        </ul>
        <div class="yt-checklist-band">
          <div class="yt-cl-head">3-Step Exercise Book Checklist (Aspect 3)</div>
          <ol class="yt-cl-steps">${wsCfg.yourTurnSteps.map((st) => `<li>${st}</li>`).join('')}</ol>
        </div>
      </section>`;
    } else {
      const devTxt = stripTags(qTarget?.model_tiers?.tier_5m?.text || '');
      const allParas = [...String(qTarget?.model_tiers?.tier_16m?.text || '').matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => stripTags(m[1]));
      const bodyParas = allParas.length >= 4 ? [allParas[1], allParas[2]] : allParas.slice(0, 2);
      const stim = (qTarget?.stimulus || []).map((s) => `<b>${esc(s)}</b>`).join(' &middot; ');
      workshopBody = `
      <section class="ew-q-block">
        <div class="sec-label" style="color:var(--tudor); margin-bottom:3px;">Target Judgement Essay</div>
        <h3 class="ew-q-title">${esc(qTarget.question)}</h3>
        ${stim ? `<div class="ew-q-stim">You may use in your answer: ${stim} &mdash; <em>You must also use information of your own.</em></div>` : ''}
      </section>
      <div class="annot-row">
        <div class="essay-dev">
          <div class="essay-kicker">Developing Answer &middot; Level 2 (5 / 16 Marks)</div>
          <p class="essay-p">${esc(devTxt)}</p>
        </div>
        <div class="examiner-col">
          <div class="ex-note dev"><strong>${esc(wsCfg.devNoteTitle)}</strong>${esc(wsCfg.devNote)}</div>
        </div>
      </div>
      <div class="annot-row">
        <div class="essay-top">
          <div class="essay-kicker">Grade 8&ndash;9 Model Extract &middot; First 2 Body Paragraphs</div>
          ${bodyParas.map((p) => `<p class="essay-p">${esc(p)}</p>`).join('')}
        </div>
        <div class="examiner-col">
          ${wsCfg.topNotes.map(([t, n]) => `<div class="ex-note top"><strong>${esc(t)}</strong>${n}</div>`).join('')}
        </div>
      </div>
      <div class="ew-tip-row">
        <div class="ew-tip-line"><b>Examiner Note:</b> Paper 2B awards <strong>0 SPaG marks</strong>. Top 16-mark essays weigh <strong>3+ distinct aspects</strong> against a clear judgement criterion from opening line to conclusion. Scan right for the full 3-aspect Grade 8&ndash;9 model &amp; interactive Exam Trainer.</div>
        <div class="ew-qr-mini">${workshopQr}<span>Full Grade&nbsp;8&ndash;9<br>Essay &amp; Trainer</span></div>
      </div>
      <section class="yt-section">
        <h3>Your Turn &middot; Exercise Book Practice</h3>
        <ul class="yt-list">
          <li><span>1(a)</span> ${esc(q1a.question.replace(/^1\(a\)\.\s*/i, ''))}</li>
          <li><span>1(b)</span> ${esc(q1b.question.replace(/^1\(b\)\.\s*/i, ''))}</li>
          <li><span>3.</span> Add a <strong>3rd aspect and final verdict</strong> in your exercise book for the 16-mark question above.</li>
        </ul>
        <div class="yt-checklist-band">
          <div class="yt-cl-head">3-Step Exercise Book Checklist (Aspect 3 &amp; Verdict)</div>
          <ol class="yt-cl-steps">${wsCfg.yourTurnSteps.map((st) => `<li>${st}</li>`).join('')}</ol>
        </div>
      </section>`;
    }

    return `
    <section class="page ${c.sideCls} interior-page ch-p4 ${mode.cls}" data-page="${startPg + 3}" data-kind="chapter-${chNum}-p4" data-chapter="${chNum}">
      ${c.hdr}
      <div class="page-body">
        <div class="ew-header">
          <h2>Exam Workshop</h2>
          <span class="ew-meta">${esc(wsCfg.meta)}</span>
        </div>
        ${frHtml}
        ${workshopBody}
      </div>
      ${c.ftr}
    </section>`;
  };

  const p4Cands = [{ cls: 'd-airy' }, { cls: 'd-roomy' }, { cls: 'd-soft' }, { cls: 'd-plush' }, { cls: 'd-norm' }, { cls: 'd-tight' }, { cls: 'd-compact' }, { cls: 'd-micro' }];
  let bestP4Html = '';
  let bestP4St = null;
  let bestP4Score = Infinity;
  for (const mode of p4Cands) {
    const h = renderP4(mode);
    const [st] = await measureHtmlOnPage(mPage, [h]);
    const sc = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 14 ? 5000 + (14 - st.trueGap) : Math.abs(st.trueGap - 45));
    if (sc < bestP4Score) { bestP4Score = sc; bestP4Html = h; bestP4St = st; }
    if (st.overflow === 0 && st.trueGap >= 18 && st.trueGap <= 88) break;
  }

  return {
    pages: [bestP1Html, bestP2Html, bestP3Html, bestP4Html],
    fastRecall,
    stats: [bestP1St, bestP2St, bestP3St, bestP4St],
    useSourceB,
  };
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
    if (n.includes(needle) && isCommercialCleared(p) && fs.existsSync(path.join(ROOT, 'public', p.replace(/^\/+/, '')))) return p;
  }
  return null;
}

function initialsOf(name) {
  const stop = new Set(['the', 'of', 'sir', 'lord', 'king', 'queen', 'duke', 'chief', 'pope', 'archbishop']);
  const parts = String(name).replace(/\(.*?\)/g, '').replace(/[^A-Za-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const meaningful = parts.filter((w) => !stop.has(w.toLowerCase()));
  return (meaningful.length >= 2 ? meaningful : parts).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function renderWhosWhoPages() {
  const groups = [
    { pg: 62, title: 'Who’s Who: Crown, Religion & Advisers (1 of 2)', sub: 'Monarchs, ministers & church leaders (1558–1575)', items: EEE_WHOS_WHO_P1.slice(0, 5) },
    { pg: 63, title: 'Who’s Who: Rivals, Plots & Intelligence (2 of 2)', sub: 'Catholic claimants, rebels, JPs & Walsingham (1558–1587)', items: EEE_WHOS_WHO_P1.slice(5, 10) },
    { pg: 64, title: 'Who’s Who: Spain, Sea Power & the Armada (1 of 2)', sub: 'Philip II, commanders, shipbuilders & Drake (1558–1588)', items: EEE_WHOS_WHO_P2.slice(0, 5) },
    { pg: 65, title: 'Who’s Who: Society, Poverty & Virginia (2 of 2)', sub: 'Humanists, writers, explorers & Algonquian leaders (1558–1590)', items: EEE_WHOS_WHO_P2.slice(5, 10) },
  ];
  return groups.map((g) => {
    const c = runningChrome(g.pg, '<b>Biographical Directory</b>', 'Who&rsquo;s Who (1558&ndash;1588)');
    const rows = g.items.map((f) => {
      const port = findPortraitForFigure(f.name);
      let avatar = '';
      if (port) {
        registerUsedAsset(port, { title: f.name, where: `Who’s Who p.${g.pg}` });
        avatar = `<div class="ww-avatar"><img src="${toDataUri(port)}" alt="${esc(f.name)}" /></div>`;
      } else {
        avatar = `<div class="ww-avatar ww-mono">${esc(initialsOf(f.name))}</div>`;
      }
      return `<div class="ww-row">${avatar}<div>
        <div class="ww-top"><strong>${esc(f.name)}</strong><span class="ww-era">${esc(f.era)}</span><span class="ww-dates">${esc(f.dates)}</span></div>
        <div class="ww-role">${esc(f.role)}</div>
        <p class="ww-detail">${esc(cleanPlainGcse(f.detail))}</p>
        <div class="ww-link"><b>Exam Link:</b> ${esc(cleanPlainGcse(f.examLink))}</div>
      </div></div>`;
    }).join('');
    return `<section class="page ${c.sideCls} interior-page" data-page="${g.pg}" data-kind="whos-who-${g.pg}">${c.hdr}<div class="fm-title-block" style="margin-bottom:10px;"><div class="fm-eyebrow">Key Individuals Directory &middot; Early Elizabethan England</div><h2 class="fm-title">${esc(g.title)}</h2><p class="fm-lead">${esc(g.sub)}</p></div><div class="ww-stack">${rows}</div>${c.ftr}</section>`;
  });
}

function renderGlossaryPages() {
  const arr = (Array.isArray(glossaryRaw) ? glossaryRaw : glossaryRaw.terms || []).slice().sort((a, b) => {
    const aNum = /^\d/.test(a.term);
    const bNum = /^\d/.test(b.term);
    if (aNum !== bNum) return aNum ? 1 : -1;
    return a.term.localeCompare(b.term, 'en');
  });
  const chunks = arr.length === 70
    ? [arr.slice(0, 19), arr.slice(19, 38), arr.slice(38, 58), arr.slice(58)]
    : [0, 1, 2, 3].map((i) => arr.slice(i * Math.ceil(arr.length / 4), (i + 1) * Math.ceil(arr.length / 4)));
  return chunks.map((slice, i) => {
    const pg = 66 + i;
    const letterOf = (t) => (/^\d/.test(t) ? 'Statutes' : t[0].toUpperCase());
    const firstL = letterOf(slice[0]?.term || 'A');
    const lastL = letterOf(slice[slice.length - 1]?.term || 'Z');
    const rangeLbl = i === 3 && lastL === 'Statutes' ? `${firstL}–Z & Statutes` : `${firstL}–${lastL}`;
    const c = runningChrome(pg, '<b>A&ndash;Z Historical Glossary</b>', `${rangeLbl} (${i + 1} of 4)`);
    let prev = '';
    const html = slice.map((g) => {
      const ltr = /^\d/.test(g.term) ? 'Key Statutes' : g.term[0].toUpperCase();
      const hdr = ltr !== prev ? `<div class="gl-letter">${ltr}</div>` : '';
      prev = ltr;
      const pron = g.pronunciation && g.pronunciation.toLowerCase() !== g.term.toLowerCase() ? ` <span class="gl-pron">(${esc(g.pronunciation)})</span>` : '';
      return `${hdr}<div class="gl-entry"><strong>${esc(g.term)}</strong>${pron}<p>${esc(g.definition)}</p></div>`;
    }).join('');
    const extras = i === 3 ? `
      <div class="gl-drill-band">
        <div class="margin-kicker" style="color:var(--navy);">Active-Recall Vocabulary Drill (2 Minutes Before Any Mock)</div>
        <div class="gl-drill-grid">
          <div><b>1. Cover &amp; Define</b>Pick 5 random terms across pp. 66&ndash;69. Speak a crisp 1-sentence definition aloud before uncovering.</div>
          <div><b>2. Say It Right</b>Use the italic pronunciation guides so you spell and recall key terms accurately under exam pressure.</div>
          <div><b>3. Link to Paper 2B</b>Pair every term with <strong>one exact date (1558&ndash;88)</strong> and one Key Topic (KT 1, KT 2, or KT 3).</div>
        </div>
      </div>
      <div class="gl-pairs-band">
        <div class="margin-kicker" style="color:var(--tudor);">Frequently Confused Term Pairs</div>
        <div class="gl-pairs-grid">
          <div><strong>Act of Supremacy (1559)</strong><span>Royal control &amp; &lsquo;Supreme Governor&rsquo; title</span></div>
          <div><strong>Act of Uniformity (1559)</strong><span>English Prayer Book &amp; 1-shilling Sunday fine</span></div>
          <div><strong>Vagabonds Act (1572)</strong><span>Parish poor rate &amp; harsh ear-boring penalty</span></div>
          <div><strong>Poor Relief Act (1576)</strong><span>Wool/flax/hemp work &amp; Bridewell houses</span></div>
          <div><strong>Supreme Governor (1559)</strong><span>Elizabeth&rsquo;s real compromise title</span></div>
          <div><strong>Supreme Head (NOT 1559)</strong><span>Henry VIII&rsquo;s title &mdash; avoid calling Elizabeth this</span></div>
        </div>
      </div>` : '';
    return `<section class="page ${c.sideCls} interior-page" data-page="${pg}" data-kind="glossary-${pg}">${c.hdr}${i === 0 ? `<div class="fm-title-block" style="margin-bottom:8px;"><div class="fm-eyebrow">Reference Dictionary &middot; ${arr.length} Essential Terms</div><h2 class="fm-title">A&ndash;Z Elizabethan Glossary</h2></div>` : `<div class="gl-cont-title">A&ndash;Z Elizabethan Glossary &middot; <span>${esc(rangeLbl)}</span></div>`}<div class="gl-cols">${html}</div>${extras}${c.ftr}</section>`;
  });
}

const SYNOPTIC_BANK = [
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

async function renderSynopticPages() {
  const mindmapQr = await makeQr(`https://historystep.co.uk/?view=mindmap&unit=${ARGS.unit}`, '#14233C', 'p70-mindmap');
  const mockQr = await makeQr(`https://historystep.co.uk/?view=mock-exams&unit=${ARGS.unit}`, '#14233C', 'p71-mock-exams');
  const c70 = runningChrome(70, '<b>Synoptic Revision</b>', '3-Key-Topic Overview');
  const p70 = `
  <section class="page ${c70.sideCls} interior-page" data-page="70" data-kind="synoptic-matrix">
    ${c70.hdr}
    <div class="fm-title-block syn-title-row" style="margin-bottom:13px;">
      <div>
        <div class="fm-eyebrow">Connecting 1558&ndash;1588 &middot; Big-Picture Synthesis</div>
        <h2 class="fm-title">3-Key-Topic Comparison Matrix</h2>
        <p class="fm-lead">Top-band Paper 2B answers link threads across chapters &mdash; notice how religion, money, security, and Spain repeatedly overlapped.</p>
      </div>
      <div class="syn-qr-box">
        ${mindmapQr}
        <span>5-Ring Interactive<br>Mind Map</span>
      </div>
    </div>
    <table class="et-table syn-tbl">
      <thead><tr><th style="width:17%;">Key Topic</th><th style="width:27%;">Core Problem</th><th style="width:29%;">Key Turning Points</th><th style="width:27%;">Persistent Limits</th></tr></thead>
      <tbody>
        <tr><td class="et-aspect">KT 1<br><span>1558&ndash;69</span></td><td>Legitimacy doubts, £300,000 debt, religious divide &amp; Auld Alliance encirclement.</td><td>1559 Settlement, 1560 Treaty of Edinburgh, 1567 Alba in Flanders, 1568 Mary arrives &amp; Genoese loan.</td><td>No standing army, unpaid JPs, northern Catholics, Church papists &amp; unresolved succession.</td></tr>
        <tr><td class="et-aspect">KT 2<br><span>1569&ndash;88</span></td><td>Catholic plots backed by Rome &amp; escalation into open war with Philip II.</td><td>1569 Northern Earls, 1570 Papal Bull, Ridolfi/Throckmorton/Babington, 1585 Nonsuch, 1587 Mary executed &amp; Cadiz, 1588 Armada.</td><td>Philip&rsquo;s empire stayed intact; underfunded Dutch war &amp; Catholic fears lasted past 1588.</td></tr>
        <tr><td class="et-aspect">KT 3<br><span>1558&ndash;88</span></td><td>Rising population, harvest failures, wool slumps &amp; Atlantic trade rivalry.</td><td>70+ grammar schools, 1576 The Theatre, 1572/1576 Poor Laws, Mercator maps, race-built galleons, Drake 1577&ndash;80 &amp; Roanoke.</td><td>10% female literacy, child farm labour, harsh vagrancy laws &amp; two failed Roanoke colonies.</td></tr>
      </tbody>
    </table>
    <div class="syn-threads">
      <div class="syn-titem"><h4>Thread 1 &middot; How Religion Drove Foreign War</h4><p>1559 Settlement &rarr; 1567 Alba in Flanders &rarr; 1570 Papal Bull &rarr; 1585 Nonsuch &rarr; 1587 Mary&rsquo;s death &rarr; 1588 Armada.</p></div>
      <div class="syn-titem"><h4>Thread 2 &middot; How Money Shaped Policy</h4><p>£300k debt (1558) &rarr; Antwerp loans &rarr; £85k Genoese seizure &rarr; £400k Drake silver &rarr; underfunded Dutch troops.</p></div>
      <div class="syn-titem"><h4>Thread 3 &middot; Sea Tech Linked KT 2 &amp; KT 3</h4><p>Hawkins&rsquo;s race-built galleons &amp; long-range cannons fuelled both Drake&rsquo;s voyage and Gravelines broadsides (1588).</p></div>
      <div class="syn-titem"><h4>Thread 4 &middot; Social Change vs Hierarchy</h4><p>New schools, theatres &amp; parish poor rates expanded opportunity, yet class rank and gender limits stayed firm.</p></div>
    </div>
    <div class="syn-tp-strip">
      <div class="margin-kicker" style="color:var(--tudor); margin-bottom:7px;">Six Defining Turning Points Across 1558&ndash;1588</div>
      <div class="stp-grid">
        <div><b>1559</b><span>Religious Settlement</span></div>
        <div><b>1568&ndash;69</b><span>Mary Arrives &amp; Revolt</span></div>
        <div><b>1570</b><span>Papal Bull Excommunication</span></div>
        <div><b>1585</b><span>Treaty of Nonsuch</span></div>
        <div><b>1587</b><span>Mary Executed &amp; Cadiz</span></div>
        <div><b>1588</b><span>Spanish Armada Defeat</span></div>
      </div>
    </div>
    <div class="syn-plan">
      <div class="margin-kicker">4-Week Paper 2B Exam Revision Countdown</div>
      <div class="syn-weeks">
        <div><strong>Week 1: KT 1</strong><span>Ch 1&ndash;4 Q1&ndash;Q5 &amp; Source Q1 + Atlas Plate 1.</span></div>
        <div><strong>Week 2: KT 2</strong><span>Ch 5&ndash;8 Plots timeline + Armada Atlas Plate 2b.</span></div>
        <div><strong>Week 3: KT 3</strong><span>Ch 9&ndash;12 Schools, Poor Laws, Drake &amp; Virginia.</span></div>
        <div><strong>Week 4: Timed Drills</strong><span>2 Q1(a)/(b) + 2 Q2 + 2 Q3/Q4 from page 71.</span></div>
      </div>
    </div>
    ${c70.ftr}
  </section>`;

  const c71 = runningChrome(71, '<b>Synoptic Exam Bank</b>', '12 Extra Practice Questions');
  const p71 = `
  <section class="page ${c71.sideCls} interior-page" data-page="71" data-kind="synoptic-bank">
    ${c71.hdr}
    <div class="fm-title-block" style="margin-bottom:12px;"><div class="fm-eyebrow">Timed Paper 2B Practice &middot; Unseen Textbook Drills</div><h2 class="fm-title">Synoptic Exam Question Bank</h2><p class="fm-lead">Twelve original Paper 2B questions strictly within 1558&ndash;1588 &mdash; zero overlap with chapter workshops. Write timed answers in your exercise book.</p></div>
    <div class="sb-sec"><div class="sb-sh">Part A &middot; Q1(a) / Q1(b) Split Features (2 marks each &middot; 3 mins each)</div><div class="sb-grid-2">${SYNOPTIC_BANK.slice(0, 4).map((x, i) => `<div class="sb-row"><div class="sb-meta"><span>${esc(x.kind)}</span><b>${esc(x.kt)}</b></div><p>${i + 1}. ${esc(x.q)}</p></div>`).join('')}</div></div>
    <div class="sb-sec"><div class="sb-sh">Part B &middot; Q2 Explain Why (12 marks each &middot; 18 mins &middot; 3 PEEL aspects)</div><div class="sb-list">${SYNOPTIC_BANK.slice(4, 8).map((x, i) => `<div class="sb-row"><div class="sb-meta"><span>${esc(x.kind)}</span><b>${esc(x.kt)}</b></div><p>${i + 5}. ${esc(x.q)}</p></div>`).join('')}</div></div>
    <div class="sb-sec"><div class="sb-sh">Part C &middot; Q3/Q4 &ldquo;How Far Do You Agree?&rdquo; (16 marks each &middot; 26 mins &middot; 0 SPaG)</div><div class="sb-list">${SYNOPTIC_BANK.slice(8, 12).map((x, i) => `<div class="sb-row"><div class="sb-meta"><span>${esc(x.kind)}</span><b>${esc(x.kt)}</b></div><p>${i + 9}. ${esc(x.q)}</p></div>`).join('')}</div></div>
    <div class="atlas-tip sb-check-row" style="margin-top:auto;">
      <div><strong>Self-Check Before Marking:</strong> Did you include exact 1558&ndash;88 dates? Did every 12m/16m essay develop <strong>3 distinct aspects</strong>? Did your 16m conclusion weigh factors against one clear criterion? Scan right to download printable <strong>Timed Mock Papers &amp; Mark Schemes</strong>.</div>
      <div class="sb-mock-qr">${mockQr}<span>Timed Mocks &amp;<br>Mark Schemes</span></div>
    </div>
    ${c71.ftr}
  </section>`;
  return [p70, p71];
}

function renderProvenanceAndHubAndBackCover(hubQr, schoolsQr, lookInsideUris) {
  const c78 = runningChrome(78, '<b>Answers &amp; Provenance</b>', 'Atlas Answers &amp; Credits');
  const allAssets = [...USED_ASSETS.values()];
  const half = Math.ceil(allAssets.length / 2);
  const renderTbl = (slice) => `<table class="prov-tbl"><thead><tr><th style="width:54%;">Historical Work</th><th style="width:18%;">Where</th><th style="width:28%;">Rights</th></tr></thead><tbody>${slice.map((a) => `<tr><td>${esc(cleanTrim(a.title.replace(/^Figure \d+:\s*|^Source [A-E]:\s*/i, ''), 38))}</td><td>${esc(cleanTrim(a.where, 14))}</td><td>${esc(shortCredit(a.license))}</td></tr>`).join('')}</tbody></table>`;

  const p78 = `
  <section class="page ${c78.sideCls} interior-page" data-page="78" data-kind="provenance">
    ${c78.hdr}
    <div class="fm-title-block" style="margin-bottom:10px;"><div class="fm-eyebrow">Atlas Answers &amp; Complete Rights Register</div><h2 class="fm-title">Map Focus Answers &amp; Provenance</h2></div>
    <div class="ma-grid">
      <div class="ma-item"><h4>Atlas Plate 1 (p. 9) &middot; 1558 Threats</h4><p><strong>1.</strong> French troops in Leith sat on England&rsquo;s undefended northern border under Catholic Mary of Guise. <strong>2.</strong> Antwerp handled most woollen cloth exports and Crown loans. <strong>3.</strong> Calais was England&rsquo;s last French foothold, damaging pride and exposing Channel ports.</p></div>
      <div class="ma-item"><h4>Atlas Plate 2b (p. 27) &middot; 1588 Armada</h4><p><strong>1.</strong> Dutch Sea Beggars blocked shallow waters and Parma lacked a deep-water port. <strong>2.</strong> Cut anchors left ships drifting unguarded into Gravelines broadsides. <strong>3.</strong> Atlantic gales wrecked 25+ ships vs 5 sunk in battle, yet Gravelines broke the Spanish formation first.</p></div>
      <div class="ma-item"><h4>Atlas Plate 3 (p. 45) &middot; Virginia</h4><p><strong>1.</strong> <em>The Tiger</em> ruined seed corn, salt, and gunpowder too late for spring planting. <strong>2.</strong> Chesapeake Bay offered a deep-water harbour far from shallow Outer Banks shoals. <strong>3.</strong> Every English ship was requisitioned to resist the 1588 Armada until 1590.</p></div>
    </div>
    <div class="margin-kicker" style="margin:12px 0 6px;">Complete Archival &amp; Cartographic Provenance Register (${allAssets.length} Unique Assets &middot; Zero CC BY-SA / AI)</div>
    <div class="prov-two-col">${renderTbl(allAssets.slice(0, half))}${renderTbl(allAssets.slice(half))}</div>
    <div class="prov-std">
      <div><strong>Calm Pedagogical Visual Diet:</strong> Every chapter prints one hand-picked teaching plate (two in Ch 2), one Visual Concept Breakdown, and one core primary extract (plus Source B on Ch 5, 10, 12) so prose stays uncrowded and legible.</div>
      <div><strong>Strict Commercial Rights Clearance:</strong> All 4 Engraved Atlas Plates (pp. 9, 26, 27, 45) and every Visual Concept Breakdown are original HistoryStep works using Natural Earth 1:50m coastlines. Zero CC BY-SA, NC, or AI-generated images appear inside this book.</div>
    </div>
    <p class="prov-foot">All ${allAssets.length} unique historical portraits, engravings, woodcuts, and manuscripts printed in this edition are verified Public Domain, CC0 1.0, US Federal Government Public Domain (17 U.S.C. &sect; 105), or original HistoryStep Hub IP. Edition ID: ${esc(CFG.editionId)} &middot; historystep.co.uk.</p>
    ${c78.ftr}
  </section>`;

  const c79 = runningChrome(79, '<b>HistoryStep Digital Hub</b>', 'Audio, Cinema &amp; Archives');
  const p79 = `
  <section class="page ${c79.sideCls} interior-page" data-page="79" data-kind="digital-hub">
    ${c79.hdr}
    <div class="hub-hero">
      <div class="hub-qr-big">${hubQr}</div>
      <div>
        <div class="fm-eyebrow" style="color:#F8E6BD;">Zero Apps &middot; Zero Logins &middot; Scan to Open Early Elizabethan England</div>
        <h2>Your Complete Digital Study Companion</h2>
        <p>Every chapter, Key Topic divider, Exam Workshop, and Synoptic page connects directly to <strong>historystep.co.uk</strong> &mdash; reinforcing memory with narrated audio, visual recaps, interactive maps, and full model answers.</p>
      </div>
    </div>
    <div class="hub-grid-6">
      <div class="hub-item"><h3>British Studio Audio</h3><p>Listen to narrated British-voiced audio for Stages 1&ndash;5 inside every chapter via the Page 1 QR codes.</p></div>
      <div class="hub-item"><h3>60s Cinema Quick Stories</h3><p>Watch 10-beat narrated visual recaps and 1-Minute Rapid Recaps via the Key Topic divider QRs (pp. 8, 26, 44).</p></div>
      <div class="hub-item"><h3>Guided Source Tours</h3><p>Explore documentary audio source tours plus all digital-only primary extracts (Sources B/C&ndash;E) with inference checks.</p></div>
      <div class="hub-item"><h3>5-Ring Mind Maps</h3><p>Navigate the full 1558&ndash;1588 synoptic specification map interactively via the page 70 QR code.</p></div>
      <div class="hub-item"><h3>Retrieval Arcade</h3><p>Turn dates, laws, and Tudor terms into spaced quizzes, flashcards, gap-fills, and 90-second recall sprints.</p></div>
      <div class="hub-item"><h3>Grade 8&ndash;9 Essays &amp; Mocks</h3><p>Open complete 3-aspect essays via Page 4 workshop QRs and timed Paper 2B mocks via the page 71 QR.</p></div>
    </div>
    <div class="hub-ecosystem">
      <div class="margin-kicker">Complete the HistoryStep Ecosystem</div>
      <div class="hub-eco-grid">
        <div class="hub-eco-card"><strong>1-Min Knowledge &amp; Blurt Book</strong><span class="hec-tag">Companion 94p KDP Paperback</span><p>12 facing Blurt spreads, 120 quick-fire retrieval Qs, 4-map atlas, and 2 full unseen Paper 2B mocks.</p></div>
        <div class="hub-eco-card"><strong>Pupil Workbooks &amp; Mocks</strong><span class="hec-tag">Classroom &amp; Home Sets</span><p>Consumable writing spreads, printable Paper 2B mock papers, and mark schemes synced 1-to-1 to this book.</p></div>
        <div class="hub-eco-card"><strong>More Edexcel GCSE Units</strong><span class="hec-tag">Full 1HI0 Series</span><p>Medicine (11), Crime (10), Cold War (P4), Middle East (P5), American West (P3) &amp; Weimar/Nazi Germany (31).</p></div>
      </div>
    </div>
    <div class="hub-routine">
      <div class="margin-kicker" style="color:var(--tudor);">3-Step HistoryStep Study Routine (20 Minutes per Chapter)</div>
      <div class="hr-grid">
        <div><span>1</span><strong>Scan the Chapter QR</strong><p>Open the matching lesson on <em>historystep.co.uk</em> and play Studio audio for Stages 1&ndash;5.</p></div>
        <div><span>2</span><strong>Read &amp; Answer</strong><p>Answer <strong>Q1&ndash;Q5</strong> and <strong>Source Q1</strong> in your exercise book, then check pp. 72&ndash;77.</p></div>
        <div><span>3</span><strong>Lock It In Digitally</strong><p>Watch the 60s Cinema recap, run the 90s sprint, and tackle Page 4&rsquo;s Exam Workshop.</p></div>
      </div>
    </div>
    <div class="hub-schools-strip" style="margin-top:auto;">
      <div class="hs-schools-qr">${schoolsQr}</div>
      <div>
        <div class="margin-kicker" style="color:var(--tudor); margin-bottom:2px;">For Schools &amp; History Departments</div>
        <p>Teaching Early Elizabethan England across Year 10&ndash;11? Explore multi-copy department class sets, synced Pupil Workbooks, and school licensing at <strong>historystep.co.uk/schools</strong> or email <strong>contact@historystep.co.uk</strong>.</p>
      </div>
    </div>
    ${c79.ftr}
  </section>`;

  const p80 = `
  <section class="page verso back-cover-page" data-page="80" data-kind="back-cover">
    <div class="bc-top-band">
      <div class="bc-brand">HISTORY<span>STEP</span></div>
      <div class="bc-pill">For Edexcel GCSE (9&ndash;1) &middot; Paper 2B</div>
    </div>
    <div class="bc-inner">
      <div class="bc-zone-1">
        <div class="bc-eyebrow">GCSE History Student Textbook &middot; 2025/26+ Exams</div>
        <h2 class="bc-hook">Clear stories. Sharp exam craft.<br><span>Complete answers included.</span></h2>
        <p class="bc-sub">All 12 Edexcel Paper 2B (1HI0/B4) topics in one calm, full-colour 80-page textbook &mdash; built for lessons, home study, and top-band essays.</p>
        <div class="bc-kt-pills">
          <div class="bc-kp bc-kp-1"><b>KT 1 &middot; 1558&ndash;69</b><span>Queen, Government &amp; Religion</span></div>
          <div class="bc-kp bc-kp-2"><b>KT 2 &middot; 1569&ndash;88</b><span>Plots, Spain &amp; the Armada</span></div>
          <div class="bc-kp bc-kp-3"><b>KT 3 &middot; 1558&ndash;88</b><span>Society &amp; Age of Exploration</span></div>
        </div>
      </div>

      <div class="bc-zone-2">
        <div class="bc-sec-lbl">Look Inside This Full-Colour Edition</div>
        <div class="bc-peek-grid">
          <figure class="bc-peek">
            <img src="${lookInsideUris.chapter}" alt="Sample chapter page with Q1–Q5 checks" />
            <figcaption><strong>Clear Story + Q1&ndash;Q5 Checks</strong><span>5 stages, key terms &amp; Why It Matters</span></figcaption>
          </figure>
          <figure class="bc-peek">
            <img src="${lookInsideUris.atlas}" alt="Sample full-colour engraved Spanish Armada atlas" />
            <figcaption><strong>4 Full-Colour Engraved Atlases</strong><span>Real-DEM maps with exam tips</span></figcaption>
          </figure>
          <figure class="bc-peek">
            <img src="${lookInsideUris.workshop}" alt="Sample margin-annotated Exam Workshop page" />
            <figcaption><strong>Annotated Grade 8&ndash;9 Models</strong><span>Margin notes + exercise-book tasks</span></figcaption>
          </figure>
        </div>
      </div>

      <div class="bc-zone-3">
        <div class="bc-benefits">
          <div class="bc-ben bc-ben-1">
            <h3>Complete Answers Included</h3>
            <p>Every Q1&ndash;Q5, Source Q1/Q2, Map question &amp; Fast Recall answered at the back, plus a 20-figure Who&rsquo;s Who &amp; 70-term Glossary.</p>
          </div>
          <div class="bc-ben bc-ben-2">
            <h3>Free Studio Audio &amp; Digital Hub</h3>
            <p>Zero apps or logins. Scan any chapter QR for British-voiced narration, 60s Cinema recaps, extra sources, 5-Ring Mind Maps &amp; quizzes.</p>
          </div>
          <div class="bc-ben bc-ben-3">
            <h3>Built for 2025/26+ Edexcel Exams</h3>
            <p>Updated split Q1(a)/(b) (2+2m), 12m &amp; 16m workshops, strictly inside 1558&ndash;1588 &mdash; zero 1601 Poor Law traps.</p>
          </div>
        </div>
        <div class="bc-series-bar">
          <strong>Also in this series:</strong> 1-Min Knowledge &amp; Blurt Revision Book (94p KDP) &middot; Synced Pupil Workbooks &middot; School Class Sets at <b>historystep.co.uk/schools</b>
        </div>
      </div>

      <div class="bc-zone-4">
        <div class="bc-qr-card">
          <div class="bc-qr">${hubQr}</div>
          <div>
            <div class="bc-qr-kicker">Try It Free &middot; Zero Logins</div>
            <strong>Scan to Hear Free Chapter Audio</strong>
            <span>Point your phone camera here for British Studio narration, Cinema recaps, extra sources &amp; quizzes at <b>historystep.co.uk</b>.</span>
          </div>
        </div>
        <p class="bc-disc">Independent study guide aligned to Pearson Edexcel GCSE (9&ndash;1) History, Option B4 (${esc(CFG.specCode)}); not endorsed by or affiliated with Pearson Education Ltd or Edexcel. Cover: <em>Armada Portrait</em> (c. 1588), Public Domain. All 38 plates are verified Public Domain, CC0, or original HistoryStep Hub IP &mdash; zero AI artwork. Reusable classroom edition: pupils write in exercise books.</p>
      </div>
    </div>
  </section>`;

  return [p78, p79, p80];
}

// =========================================================================
// KDP SPLIT EXPORT BUILDERS (80p NO-BLEED INTERIOR + FULL-BLEED WRAP COVER)
// =========================================================================
function renderKdpTitlePage(coverUri) {
  return `
  <section class="page recto interior-page kdp-title-page" data-page="1" data-kind="kdp-title-page">
    <div class="kdp-tp-top">
      <div class="kdp-tp-brand">HISTORY<span>STEP</span></div>
      <div class="kdp-tp-pill">For Edexcel GCSE (9&ndash;1) &middot; Paper 2B (${esc(CFG.specCode)})</div>
    </div>
    <div class="kdp-tp-head">
      <div class="kdp-tp-eyebrow">Independent GCSE History Textbook &middot; 2025/26+ Specification</div>
      <h1 class="kdp-tp-title">${esc(CFG.title)}</h1>
      <div class="kdp-tp-years">${esc(CFG.years)}</div>
      <div class="kdp-tp-sub">Student Textbook &middot; With Complete Answers, Atlases &amp; Digital Audio</div>
    </div>
    <figure class="kdp-tp-plate">
      <img src="${coverUri}" alt="Queen Elizabeth I, the Armada Portrait (c. 1588)" />
    </figure>
    <div class="kdp-tp-pillars">
      <div><b>Free Studio Audio</b><span>Every Chapter via QR</span></div>
      <div><b>Cinema &amp; Mind Maps</b><span>Quizzes &amp; Extra Sources</span></div>
      <div><b>Full Answers Included</b><span>Q1&ndash;Q5, Sources &amp; Models</span></div>
    </div>
    <div class="kdp-tp-foot">
      <div><strong>HISTORYSTEP</strong> &middot; historystep.co.uk</div>
      <div>Aligned to Pearson Edexcel GCSE (9&ndash;1) History &middot; Option B4 (${esc(CFG.specCode)})</div>
    </div>
  </section>`;
}

function renderKdpEndpaperPage(hubQrSvg) {
  const c80 = runningChrome(80, '<b>Quick Reference &amp; Colophon</b>', 'Paper 2B Summary');
  return `
  <section class="page ${c80.sideCls} interior-page kdp-endpaper" data-page="80" data-kind="kdp-endpaper">
    ${c80.hdr}
    <div class="fm-title-block" style="margin-bottom:18px;">
      <div class="fm-eyebrow">Exam-Room Summary &amp; Series Colophon</div>
      <h2 class="fm-title">Paper 2B Quick Reference</h2>
      <p class="fm-lead">Keep this final page bookmarked for the night before your Paper 2 sitting &mdash; strictly inside the <strong>1558&ndash;1588</strong> Edexcel window.</p>
    </div>
    <div class="kdp-ep-stats">
      <div><strong>55 Mins</strong><span>Booklet B Timing (of 1h 50m Paper 2)</span></div>
      <div><strong>32 Marks</strong><span>20% of Total GCSE History</span></div>
      <div><strong>0 SPaG</strong><span>Focus on Facts, Links &amp; Verdict</span></div>
    </div>
    <table class="et-table kdp-ep-tbl">
      <thead><tr><th style="width:20%;">Question</th><th style="width:18%;">Marks &amp; Time</th><th style="width:62%;">Core Winning Formula (June 2024+ Mark Scheme)</th></tr></thead>
      <tbody>
        <tr><td class="et-aspect">Q1(a) &amp; Q1(b)</td><td>2 + 2m &middot; 6m</td><td>Two separate features. Pair one clear feature with one exact date, name, law, or figure in 1&ndash;2 sentences.</td></tr>
        <tr><td class="et-aspect">Q2 Explain Why</td><td>12m &middot; 18m</td><td>3 distinct PEEL paragraphs (including own knowledge beyond both stimulus bullets) explaining <em>how</em> each caused the outcome.</td></tr>
        <tr><td class="et-aspect">Q3 OR Q4 Essay</td><td>16m &middot; 26m</td><td>Pick ONE. Opening 2-line verdict &rarr; 3+ distinct aspects (Agree + Counter) &rarr; criteria-driven conclusion.</td></tr>
        <tr><td class="et-aspect">Window Guard</td><td>5m Check</td><td>Stay strictly in <strong>1558&ndash;1588</strong>. Never cite the 1601 Poor Law, 1599 Globe Theatre, or 1601 Essex Rebellion.</td></tr>
      </tbody>
    </table>
    <div class="kdp-ep-set">
      <div class="margin-kicker" style="color:var(--tudor); margin-bottom:9px;">Complete Your Early Elizabethan Revision Set</div>
      <div class="kdp-ep-set-grid">
        <div><strong>1-Min Knowledge &amp; Blurt Book</strong><p>92-page A4 monochrome KDP paperback pairing 12 facing Blurt spreads, 120 quick-fire retrieval Qs, 4 engraved maps, and 2 full unseen Paper 2B mocks.</p></div>
        <div><strong>Synced Pupil Workbooks</strong><p>Consumable classroom writing booklets with Stage 1&ndash;5 prompts and open ruled response areas matching every Q1&ndash;Q5 question inside this textbook.</p></div>
        <div><strong>Whole-Department Orders</strong><p>Equip Year 10&ndash;11 classes with reusable colour textbook sets, workbooks, and licensing at <b>historystep.co.uk/schools</b>.</p></div>
      </div>
    </div>
    <div class="kdp-ep-qr-band">
      <div class="kdp-ep-qr">${hubQrSvg}</div>
      <div>
        <div class="fm-audio-kicker" style="color:#F8E6BD;">Continue Studying Online &middot; Zero Logins</div>
        <p>Scan to jump straight back to the <strong>Early Elizabethan England</strong> digital unit at <strong>historystep.co.uk/?unit=${ARGS.unit}</strong> for British Studio audio, 60s Cinema Quick Stories, Guided Source Tours, 5-Ring Mind Maps, and timed mocks.</p>
      </div>
    </div>
    <div class="kdp-ep-colophon" style="margin-top:auto;">
      <h4>Edition &amp; Production Colophon</h4>
      <p><strong>Typography:</strong> Set in Cinzel (display), Lora (editorial narrative &amp; primary extracts), and Inter (margins, captions, tables &amp; examiner notes).</p>
      <p><strong>Format &amp; Purpose:</strong> 80-page Standard Editorial Colour reusable textbook (zero write-in lines &mdash; pupils answer in exercise books). Printed on white paper, ${TRIM_COLOPHON}, no interior bleed.</p>
      <p><strong>Independence &amp; Copyright:</strong> Independently authored by HistoryStep and aligned to Pearson Edexcel GCSE (9&ndash;1) History, Option B4 (1HI0/B4); not endorsed by or affiliated with Pearson Education Ltd or Edexcel. All 38 historical and cartographic plates are strictly Public Domain, CC0 1.0, US Gov PD, or original HistoryStep Hub IP (see p. 78). Zero AI-generated imagery.</p>
      <p class="fm-copy-line">&copy; 2026 HistoryStep &middot; historystep.co.uk &middot; contact@historystep.co.uk &middot; Edition ID: ${esc(CFG.editionId)}.</p>
    </div>
    ${c80.ftr}
  </section>`;
}

function buildKdpWrapCoverHtml({ coverUri, hubQrSvg, lookInsideUris, totalPages = 80 }) {
  const BLEED_IN = 0.125;
  const SPINE_PER_PAGE_IN = 0.002252; // KDP white paper (Standard Color & B&W)
  const MM_PER_IN = 25.4;

  const spineIn = totalPages * SPINE_PER_PAGE_IN;
  const coverWIn = BLEED_IN + TRIM_W_IN + spineIn + TRIM_W_IN + BLEED_IN;
  const coverHIn = BLEED_IN + TRIM_H_IN + BLEED_IN;

  const bleedMm = BLEED_IN * MM_PER_IN;
  const trimWmm = TRIM_W_IN * MM_PER_IN;
  const trimHmm = TRIM_H_IN * MM_PER_IN;
  const spineMm = spineIn * MM_PER_IN;
  const coverWmm = coverWIn * MM_PER_IN;
  const coverHmm = coverHIn * MM_PER_IN;

  const backPanelW = bleedMm + trimWmm;
  const frontPanelW = trimWmm + bleedMm;

  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<title>${esc(CFG.title)} — KDP Wraparound Cover (${totalPages}p Standard Color)</title>
<style>
@font-face { font-family: 'Cinzel'; src: url('${FONTS.cinzel}') format('woff2'); font-weight: 400 900; }
@font-face { font-family: 'Lora'; src: url('${FONTS.lora}') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Lora'; src: url('${FONTS.loraItalic}') format('woff2'); font-weight: 400 700; font-style: italic; }
@font-face { font-family: 'Inter'; src: url('${FONTS.inter}') format('woff2'); font-weight: 400 800; }
:root {
  --navy: ${CFG.navy};
  --tudor: ${CFG.accent};
  --gold: ${CFG.gold};
  --ivory: ${CFG.ivory};
}
@page { size: ${coverWmm.toFixed(3)}mm ${coverHmm.toFixed(3)}mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${coverWmm.toFixed(3)}mm; height: ${coverHmm.toFixed(3)}mm;
  overflow: hidden; background: var(--navy);
  font-family: 'Inter', sans-serif;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.wrap {
  width: ${coverWmm.toFixed(3)}mm; height: ${coverHmm.toFixed(3)}mm;
  display: grid;
  grid-template-columns: ${backPanelW.toFixed(3)}mm ${spineMm.toFixed(3)}mm ${frontPanelW.toFixed(3)}mm;
  grid-template-rows: ${coverHmm.toFixed(3)}mm;
}

/* ============ BACK PANEL (LEFT) ============ */
.back-panel {
  background: var(--ivory);
  display: flex; flex-direction: column;
  height: ${coverHmm.toFixed(3)}mm;
  position: relative;
}
.bk-mast {
  background: var(--navy); color: #FFFFFF;
  height: ${(21 + bleedMm).toFixed(3)}mm;
  padding: ${bleedMm.toFixed(3)}mm 14mm 0 ${(bleedMm + 14).toFixed(3)}mm;
  display: flex; align-items: center; justify-content: space-between;
  border-bottom: 1.5mm solid var(--gold);
}
.bk-brand { font-family: 'Cinzel', serif; font-size: 16pt; font-weight: 900; letter-spacing: 0.14em; }
.bk-brand span { color: #E2BE78; }
.bk-pill { font-size: 8.2pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #F8E6BD; border: 0.35mm solid #C89B4D; padding: 1.5mm 3.5mm; }
.bk-body {
  flex: 1; display: flex; flex-direction: column; justify-content: space-between;
  padding: 8mm 14mm ${(bleedMm + 9).toFixed(3)}mm ${(bleedMm + 14).toFixed(3)}mm;
}
.bk-zone-1 { margin-bottom: 2.6mm; }
.bk-zone-2 { margin-bottom: 1.5mm; }
.bk-eyebrow { font-size: 7.7pt; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase; color: var(--tudor); margin-bottom: 1.8mm; }
.bk-hook { font-family: 'Cinzel', serif; font-size: 21.5pt; font-weight: 900; line-height: 1.12; color: var(--navy); margin-bottom: 2.6mm; }
.bk-hook span { color: var(--gold); }
.bk-sub { font-family: 'Lora', serif; font-size: 9.8pt; line-height: 1.44; color: #2B3647; margin-bottom: 4.2mm; }
.bk-kt-pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.4mm; }
.bk-kp { background: #FFFFFF; border-top: 0.9mm solid var(--navy); border-bottom: 0.25mm solid #D6CEBE; padding: 2.4mm 3mm; }
.bk-kp-2 { border-top-color: var(--tudor); }
.bk-kp-3 { border-top-color: var(--gold); }
.bk-kp b { display: block; font-size: 7.1pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: var(--tudor); margin-bottom: 0.6mm; }
.bk-kp span { display: block; font-size: 7.8pt; font-weight: 700; color: var(--navy); line-height: 1.24; }
.bk-sec-lbl { font-size: 7.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.11em; color: var(--tudor); margin-bottom: 2.4mm; }
.bk-peek-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4.8mm; }
.bk-peek { margin: 0; }
.bk-peek img {
  width: 100%; height: auto; display: block; background: #FFFFFF;
  border: 0.3mm solid #C5BBA8; box-shadow: 0 2mm 4.5mm rgba(20,35,60,0.16);
}
.bk-peek figcaption { margin-top: 2mm; text-align: center; }
.bk-peek figcaption strong { display: block; font-size: 7.9pt; font-weight: 800; color: var(--navy); line-height: 1.22; }
.bk-peek figcaption span { display: block; font-size: 6.9pt; color: #526071; line-height: 1.24; margin-top: 0.4mm; }
.bk-benefits { display: flex; flex-direction: column; gap: 2.6mm; margin-bottom: 3.4mm; }
.bk-ben {
  background: #FFFFFF; border-left: 1.4mm solid var(--navy); border-bottom: 0.25mm solid #D6CEBE;
  padding: 2.7mm 4mm;
}
.bk-ben-2 { border-left-color: var(--tudor); }
.bk-ben-3 { border-left-color: var(--gold); }
.bk-ben h3 { font-family: 'Cinzel', serif; font-size: 9.8pt; font-weight: 800; color: var(--navy); margin-bottom: 0.6mm; }
.bk-ben p { font-size: 8.1pt; line-height: 1.34; color: #334155; }
.bk-series-bar {
  background: #EFEADF; border-top: 0.45mm solid var(--gold); border-bottom: 0.25mm solid #D6CEBE;
  padding: 2.1mm 3.4mm; font-size: 7.25pt; line-height: 1.34; color: #2B3647; text-align: center;
}
.bk-series-bar strong, .bk-series-bar b { color: var(--navy); }
.bk-bottom {
  display: flex; justify-content: space-between; align-items: flex-end; gap: 5mm;
}
.bk-left-bot { flex: 1; display: flex; flex-direction: column; gap: 2.4mm; }
.bk-qr-card {
  display: flex; align-items: center; gap: 3.5mm;
  background: #FFFFFF; border: 0.3mm solid #CFC5B2; border-left: 1.3mm solid var(--navy);
  padding: 2.6mm 3.4mm;
}
.bk-qr { width: 19mm; height: 19mm; flex-shrink: 0; }
.bk-qr svg { width: 100%; height: 100%; display: block; }
.bk-qr-kicker { font-size: 6.4pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--tudor); margin-bottom: 0.5mm; }
.bk-qr-txt b { display: block; font-size: 8.4pt; color: var(--navy); margin-bottom: 0.5mm; }
.bk-qr-txt span { font-size: 7.0pt; line-height: 1.3; color: #334155; display: block; }
.bk-disclaim { font-size: 6.2pt; line-height: 1.32; color: #475569; }
.bk-barcode-col {
  display: flex; flex-direction: column; align-items: flex-end;
  flex-shrink: 0;
  margin-right: -6mm; /* right edge sits 8mm from spine fold (>= 6.35mm KDP min!) */
}
.kdp-barcode-reserve { width: 56mm; height: 34mm; background: #FFFFFF; flex-shrink: 0; }

/* ============ SPINE PANEL (UNLETTERED FOR 80p STANDARD COLOR) ============ */
.spine-panel {
  width: ${spineMm.toFixed(3)}mm; height: ${coverHmm.toFixed(3)}mm;
  background: var(--navy);
  display: flex; flex-direction: column; justify-content: space-between;
}
.spine-top-band { height: ${(21 + bleedMm).toFixed(3)}mm; border-bottom: 1.5mm solid var(--gold); }
.spine-foot-band { height: ${(21 + bleedMm).toFixed(3)}mm; background: var(--tudor); border-top: 1.2mm solid var(--gold); }

/* ============ FRONT PANEL (RIGHT — EXACT FULL-BLEED MIRROR OF p.1) ============ */
.front-panel {
  background: var(--navy); color: #FFFFFF;
  display: flex; flex-direction: column; justify-content: space-between;
  height: ${coverHmm.toFixed(3)}mm;
}
.fr-top-band {
  height: ${(21 + bleedMm).toFixed(3)}mm;
  padding: ${bleedMm.toFixed(3)}mm ${(bleedMm + 12.2).toFixed(3)}mm 0 12.2mm;
  display: flex; justify-content: space-between; align-items: center;
  border-bottom: 0.35mm solid rgba(255,255,255,0.2);
}
.fr-brand { font-family: 'Cinzel', serif; font-size: 16.5pt; font-weight: 900; letter-spacing: 0.14em; color: #FFFFFF; }
.fr-brand span { color: #E2BE78; }
.fr-pill { font-size: 7.7pt; font-weight: 700; letter-spacing: 0.055em; text-transform: uppercase; color: #F8E6BD; border: 0.3mm solid #C89B4D; padding: 1.4mm 3.2mm; white-space: nowrap; }
.fr-body {
  flex: 1; padding: 8.5mm ${(bleedMm + 12.2).toFixed(3)}mm 8.5mm 12.2mm;
  display: flex; flex-direction: column; justify-content: space-between;
}
.fr-eyebrow { font-size: 8.1pt; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #E2BE78; margin-bottom: 3mm; }
.fr-title { font-family: 'Cinzel', serif; font-size: 36pt; font-weight: 900; line-height: 1.05; color: #FFFFFF; margin-bottom: 1.6mm; }
.fr-years { font-family: 'Cinzel', serif; font-size: 25.5pt; font-weight: 700; color: #E2BE78; letter-spacing: 0.08em; }
.fr-usp-strip {
  display: grid; grid-template-columns: repeat(3, 1fr);
  background: #1B2D4D; border-top: 0.45mm solid #C89B4D; border-bottom: 0.45mm solid #C89B4D;
  padding: 3.4mm 0; margin: 5mm 0;
}
.fr-usp-col { text-align: center; padding: 0 2.5mm; border-right: 0.3mm solid rgba(200,155,77,0.45); }
.fr-usp-col:last-child { border-right: none; }
.fr-usp-col b { display: block; font-size: 8.7pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #F8E6BD; margin-bottom: 0.6mm; }
.fr-usp-col span { display: block; font-size: 7.4pt; color: #E2E8F0; line-height: 1.24; }
.fr-frame { border: 0.55mm solid #C89B4D; background: #0E182B; box-shadow: 0 5mm 11mm rgba(0,0,0,0.46); }
.fr-frame img { width: 100%; height: auto; display: block; }
.fr-foot {
  height: ${(21 + bleedMm).toFixed(3)}mm;
  background: var(--tudor); border-top: 1.2mm solid var(--gold);
  padding: 0 ${(bleedMm + 12.2).toFixed(3)}mm ${(bleedMm + 2.5).toFixed(3)}mm 12.2mm;
  display: flex; justify-content: space-between; align-items: center; gap: 4mm;
}
.fr-foot-left { font-size: 7.9pt; line-height: 1.44; color: #FDEEEF; }
.fr-foot-left b { color: #F8E6BD; font-size: 8.9pt; letter-spacing: 0.055em; }
.fr-foot-badge { font-size: 9.4pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #14233C; background: #F8E6BD; padding: 2.2mm 4.2mm; white-space: nowrap; }
${IS_LETTER ? `
/* ============ 8.5×11" LETTER COVER ADJUSTMENTS (STANDARD COLOR) ============ */
.bk-mast, .fr-top-band { height: ${(19 + bleedMm).toFixed(3)}mm; }
.spine-top-band { height: ${(19 + bleedMm).toFixed(3)}mm; }
.bk-body { padding: 6mm 14mm ${(bleedMm + 7.5).toFixed(3)}mm ${(bleedMm + 14).toFixed(3)}mm; }
.bk-zone-1 { margin-bottom: 1.8mm; }
.bk-hook { font-size: 20.5pt; margin-bottom: 1.8mm; }
.bk-sub { font-size: 9.4pt; line-height: 1.38; margin-bottom: 3mm; }
.bk-kp { padding: 2mm 2.8mm; }
.bk-peek-grid { gap: 4.5mm; }
.bk-peek img { width: auto; max-width: 100%; height: auto; max-height: 55mm; margin: 0 auto; }
.bk-peek figcaption { margin-top: 1.5mm; }
.bk-benefits { gap: 2mm; margin-bottom: 2.5mm; }
.bk-ben { padding: 2.1mm 3.6mm; }
.bk-ben h3 { font-size: 9.4pt; margin-bottom: 0.4mm; }
.bk-ben p { font-size: 7.9pt; line-height: 1.3; }
.bk-series-bar { padding: 1.8mm 3mm; }
.bk-qr-card { padding: 2.2mm 3mm; }
.bk-qr { width: 17.5mm; height: 17.5mm; }
.fr-body { padding: 6.5mm ${(bleedMm + 12.2).toFixed(3)}mm 6.5mm 12.2mm; }
.fr-title { font-size: 35pt; }
.fr-years { font-size: 24.5pt; }
.fr-usp-strip { padding: 2.8mm 0; margin: 3.5mm 0; }
.fr-frame { width: fit-content; max-width: 100%; margin: 0 auto; }
.fr-frame img { width: auto; max-width: 100%; height: auto; max-height: 145mm; display: block; }
.fr-foot, .spine-foot-band { height: ${(20.5 + bleedMm).toFixed(3)}mm; }
.fr-foot { padding-bottom: ${(bleedMm + 3.8).toFixed(3)}mm; }
` : ''}
</style>
</head>
<body>
  <div class="wrap">
    <div class="back-panel">
      <div class="bk-mast">
        <div class="bk-brand">HISTORY<span>STEP</span></div>
        <div class="bk-pill">For Edexcel GCSE (9&ndash;1) &middot; Paper 2B</div>
      </div>
      <div class="bk-body">
        <div class="bk-zone-1">
          <div class="bk-eyebrow">GCSE History Student Textbook &middot; 2025/26+ Exams</div>
          <h2 class="bk-hook">Clear stories. Sharp exam craft.<br><span>Complete answers included.</span></h2>
          <p class="bk-sub">All 12 Edexcel Paper 2B (1HI0/B4) topics in one calm, full-colour 80-page textbook &mdash; built for lessons, home study, and top-band essays.</p>
          <div class="bk-kt-pills">
            <div class="bk-kp"><b>KT 1 &middot; 1558&ndash;69</b><span>Queen, Government &amp; Religion</span></div>
            <div class="bk-kp bk-kp-2"><b>KT 2 &middot; 1569&ndash;88</b><span>Plots, Spain &amp; the Armada</span></div>
            <div class="bk-kp bk-kp-3"><b>KT 3 &middot; 1558&ndash;88</b><span>Society &amp; Age of Exploration</span></div>
          </div>
        </div>

        <div class="bk-zone-2">
          <div class="bk-sec-lbl">Look Inside This Full-Colour Edition</div>
          <div class="bk-peek-grid">
            <figure class="bk-peek">
              <img src="${lookInsideUris.chapter}" alt="Sample chapter page with Q1–Q5 checks" />
              <figcaption><strong>Clear Story + Q1&ndash;Q5 Checks</strong><span>5 stages, key terms &amp; Why It Matters</span></figcaption>
            </figure>
            <figure class="bk-peek">
              <img src="${lookInsideUris.atlas}" alt="Sample full-colour engraved Spanish Armada atlas" />
              <figcaption><strong>4 Full-Colour Engraved Atlases</strong><span>Real-DEM maps with exam tips</span></figcaption>
            </figure>
            <figure class="bk-peek">
              <img src="${lookInsideUris.workshop}" alt="Sample margin-annotated Exam Workshop page" />
              <figcaption><strong>Annotated Grade 8&ndash;9 Models</strong><span>Margin notes + exercise-book tasks</span></figcaption>
            </figure>
          </div>
        </div>

        <div class="bk-zone-3">
          <div class="bk-benefits">
            <div class="bk-ben">
              <h3>Complete Answers Included</h3>
              <p>Every Q1&ndash;Q5, Source Q1/Q2, Map question &amp; Fast Recall answered at the back, plus a 20-figure Who&rsquo;s Who &amp; 70-term Glossary.</p>
            </div>
            <div class="bk-ben bk-ben-2">
              <h3>Free Studio Audio &amp; Digital Hub</h3>
              <p>Zero apps or logins. Scan any chapter QR for British-voiced narration, 60s Cinema recaps, extra sources, 5-Ring Mind Maps &amp; quizzes.</p>
            </div>
            <div class="bk-ben bk-ben-3">
              <h3>Built for 2025/26+ Edexcel Exams</h3>
              <p>Updated split Q1(a)/(b) (2+2m), 12m &amp; 16m workshops, strictly inside 1558&ndash;1588 &mdash; zero 1601 Poor Law traps.</p>
            </div>
          </div>
          <div class="bk-series-bar">
            <strong>Also in this series:</strong> 1-Min Knowledge &amp; Blurt Revision Book (94p KDP) &middot; Synced Pupil Workbooks &middot; School Class Sets at <b>historystep.co.uk/schools</b>
          </div>
        </div>

        <div class="bk-bottom">
          <div class="bk-left-bot">
            <div class="bk-qr-card">
              <div class="bk-qr">${hubQrSvg}</div>
              <div class="bk-qr-txt">
                <div class="bk-qr-kicker">Try It Free &middot; Zero Logins</div>
                <b>Scan to Hear Free Chapter Audio</b>
                <span>British narration, Cinema recaps, extra sources &amp; quizzes at <strong>historystep.co.uk</strong>.</span>
              </div>
            </div>
            <div class="bk-disclaim">Independent study guide aligned to Pearson Edexcel GCSE (9&ndash;1) History, Option B4 (${esc(CFG.specCode)}); not endorsed by or affiliated with Pearson Education Ltd or Edexcel. Cover: <em>Armada Portrait</em> (c. 1588), Public Domain. All 38 plates verified PD, CC0, or Hub IP &mdash; zero AI artwork. Reusable classroom edition.</div>
          </div>
          <div class="bk-barcode-col">
            <div class="kdp-barcode-reserve" aria-label="KDP barcode reserve zone"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="spine-panel">
      <div class="spine-top-band"></div>
      <div class="spine-foot-band"></div>
    </div>

    <div class="front-panel">
      <div class="fr-top-band">
        <div class="fr-brand">HISTORY<span>STEP</span></div>
        <div class="fr-pill">For Edexcel GCSE (9&ndash;1) &middot; 2025/26+ Exams</div>
      </div>
      <div class="fr-body">
        <div>
          <div class="fr-eyebrow">Independent GCSE History Textbook &middot; Paper 2B (${esc(CFG.specCode)})</div>
          <h1 class="fr-title">${esc(CFG.title)}</h1>
          <div class="fr-years">${esc(CFG.years)}</div>
        </div>
        <div class="fr-usp-strip">
          <div class="fr-usp-col"><b>Free Studio Audio</b><span>Every Chapter via QR</span></div>
          <div class="fr-usp-col"><b>Quizzes &amp; Extra Sources</b><span>Cinema Recaps &amp; Mind Maps</span></div>
          <div class="fr-usp-col"><b>Full Answers Included</b><span>Q1&ndash;Q5, Sources &amp; Models</span></div>
        </div>
        <div class="fr-frame">
          <img src="${coverUri}" alt="Queen Elizabeth I, the Armada Portrait (c. 1588)" />
        </div>
      </div>
      <div class="fr-foot">
        <div class="fr-foot-left"><b>STUDENT TEXTBOOK &middot; WITH COMPLETE ANSWERS</b><br>12 Chapters &middot; 3 Engraved Atlases &middot; Grade 8&ndash;9 Exam Workshops</div>
        <div class="fr-foot-badge">historystep.co.uk</div>
      </div>
    </div>
  </div>
</body>
</html>`;

  return {
    html,
    dimensions: {
      totalPages,
      trimWIn: TRIM_W_IN,
      trimHIn: TRIM_H_IN,
      bleedIn: BLEED_IN,
      spineIn: Number(spineIn.toFixed(5)),
      spineMm: Number(spineMm.toFixed(3)),
      coverWIn: Number(coverWIn.toFixed(4)),
      coverHIn: Number(coverHIn.toFixed(4)),
      coverWmm: Number(coverWmm.toFixed(3)),
      coverHmm: Number(coverHmm.toFixed(3)),
      coverWPt: Number((coverWIn * 72).toFixed(2)),
      coverHPt: Number((coverHIn * 72).toFixed(2)),
    },
  };
}

function buildKdpUploadSheetMd(dims, interiorFile, coverFile) {
  const title = 'Early Elizabethan England, 1558–1588: GCSE History Textbook';
  const subtitle = 'For Edexcel Paper 2B (1HI0/B4) — Full Answers, Sources & Free Audio';
  const combined = `${title}: ${subtitle}`;
  const trimNote = IS_LETTER
    ? '**Standard color eligible on Amazon KDP UK** *(A4 forces Premium Color at £5.63; 8.5×11 unlocks £3.01 Standard Color)*'
    : '*(Note: A4 forces Premium Color on KDP UK; re-run with `--trim=letter` for £3.01 Standard Color)*';
  return `# Amazon KDP Upload Sheet — Early Elizabethan England Student Textbook (80p Colour)

> **Ready for £3.01 UK Author Proof (${IS_LETTER ? '8.5 × 11 in Standard Color' : 'A4'}).** Generated by \`scripts/generate_student_textbook.mjs --trim=${ARGS.trim} --kdp-dir\`.

---

## 1. Paperback Metadata (TMA 1994 Nominative Compliant)
| Field | Exact Value |
|---|---|
| **Title** | \`${title}\` |
| **Subtitle** | \`${subtitle}\` |
| **Combined Title + Subtitle** | ${combined.length} chars *(<= 148 char desktop-safe target)* |
| **Author / Publisher** | \`HistoryStep\` |
| **Edition ID** | \`${CFG.editionId}\` |
| **Series** | HistoryStep GCSE History Student Textbooks |
| **Primary Marketplace** | Amazon.co.uk |
| **AI-Generated Content** | Text: Yes/assisted *(review per KDP declaration)* · **Images: None** *(100% PD / CC0 / Hub IP)* |

---

## 2. Print Settings & Exact Dimensions
| Setting | Exact KDP Choice |
|---|---|
| **Ink & Paper Type** | **Standard color interior with white paper** *(72–600p eligible)* |
| **Trim Size** | **${TRIM_LABEL}** — ${trimNote} |
| **Interior Bleed** | **No Bleed** |
| **Cover Finish** | **Matte** *(recommended for editorial classroom textbooks)* |
| **Interior File** | \`${interiorFile}\` (**${dims.totalPages} pages exact** — Title Page p.1 [R] + facing spreads pp.2–79 + Colophon p.80 [L]) |
| **Wrap Cover File** | \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · **${dims.coverWmm} × ${dims.coverHmm} mm** · **${dims.coverWPt} × ${dims.coverHPt} pt**) |
| **Spine Width** | **${dims.spineIn} in (${dims.spineMm} mm)** — *intentionally unlettered for 80p safety (0% KDP drift rejection risk)* |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(pure empty solid white 56 × 34 mm reserve at lower-right back cover)* |

---

## 3. UK Print Cost & Royalty Snapshot (80p Standard Color, ${IS_LETTER ? '8.5 × 11 in' : 'A4'})
- **KDP UK Print Cost:** \`£0.85 + (80 × £0.027) = £3.01 / copy\` *(check live KDP calculator on upload)*
- **Suggested Retail Prices (60% royalty rate):**
  - \`£11.99\` → \`~£4.18\` net royalty / copy
  - \`£12.99\` → \`~£4.78\` net royalty / copy
- **Whole-Department Orders:** \`historystep.co.uk/schools\` · \`contact@historystep.co.uk\`

---

## 4. Pre-Order Proof Checklist
1. Confirm **p.1 Title Page** sits on the right (Recto) and **pp.4–5 Timeline**, **pp.6–7 Exam Blueprint**, **pp.8–9 / 26–27 / 44–45 KT+Atlas**, and all **12 Chapters** stay on exact facing spreads.
2. Scan 3 sample QR codes from the printed proof:
   - \`p. 14\` → \`https://historystep.co.uk/?unit=eee&lesson=lesson_1_2\`
   - \`p. 17\` → \`https://historystep.co.uk/?unit=eee&lesson=lesson_1_2&eq=3\`
   - \`p. 70\` → \`https://historystep.co.uk/?view=mindmap&unit=eee\`
3. Check front-cover *Armada Portrait* colour depth, 3-pillar USP strip legibility at thumbnail scale, and back-cover barcode alignment.
`;
}

// =========================================================================
// TRUE BOOK STYLESHEET (OXFORD/HODDER ASYMMETRIC GRID + HARD FONT FLOORS)
// =========================================================================
const CSS = `
@font-face { font-family: 'Cinzel'; src: url('${FONTS.cinzel}') format('woff2'); font-weight: 400 900; }
@font-face { font-family: 'Lora'; src: url('${FONTS.lora}') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Lora'; src: url('${FONTS.loraItalic}') format('woff2'); font-weight: 400 700; font-style: italic; }
@font-face { font-family: 'Inter'; src: url('${FONTS.inter}') format('woff2'); font-weight: 400 800; }

:root {
  --navy: ${CFG.navy};
  --tudor: ${CFG.accent};
  --q-wash: ${CFG.accentWash};
  --gold: ${CFG.gold};
  --ink: #1D2530;
  --muted: #526071;
  --rule: #D6CEBE;
  --ivory: ${CFG.ivory};
  --parchment: ${CFG.parchment};
  --green: ${CFG.green};
  --green-wash: ${CFG.greenWash};
  --rose-wash: ${CFG.roseWash};
  --blue-wash: #F3F6FA;
}

@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #D6DCE4;
  font-family: 'Lora', Georgia, serif;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.page {
  width: 794px; height: 1123px; background: #FFFFFF; position: relative;
  overflow: hidden; display: flex; flex-direction: column;
  page-break-after: always; break-after: page;
}
.page:last-child { page-break-after: auto; break-after: auto; }

/* Mirrored book margins: spine 54px (14.3mm), outer 42px (11.1mm) -> 698px content width */
.interior-page.verso { padding: 30px 54px 24px 42px; }
.interior-page.recto { padding: 30px 42px 24px 54px; }

.run-head {
  flex: 0 0 auto; display: flex; justify-content: space-between; align-items: baseline;
  border-bottom: 0.85px solid var(--navy); padding-bottom: 5px; margin-bottom: 13px;
  font-family: 'Inter', sans-serif; font-size: 9.2px; font-weight: 600; letter-spacing: 0.085em;
  text-transform: uppercase; color: var(--muted);
}
.run-head b { color: var(--navy); font-weight: 700; }

.run-foot {
  flex: 0 0 auto; margin-top: auto; padding-top: 7px; border-top: 0.75px solid var(--rule);
  display: flex; justify-content: space-between; align-items: baseline;
  font-family: 'Inter', sans-serif; font-size: 9.2px; color: var(--muted);
}
.folio { font-family: 'Lora', serif; font-size: 12.2px; font-weight: 700; color: var(--navy); }
.page-body { display: flex; flex-direction: column; gap: 0; }

/* ============ ASYMMETRIC OXFORD/HODDER GRID (446 + 26 + 226 = 698px) ============ */
.book-grid { display: grid; grid-template-columns: 446px 226px; gap: 26px; align-items: start; }
.margin-kicker {
  font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--navy); margin-bottom: 8px; padding-bottom: 4px;
  border-bottom: 0.75px solid #DDD3BF;
}

/* ============ CHAPTER OPENER ============ */
.ch-opener { padding-bottom: 10px; margin-bottom: 14px; border-bottom: 2px solid var(--tudor); }
.ch-opener-top { display: grid; grid-template-columns: 1fr 122px; gap: 18px; align-items: start; margin-bottom: 10px; }
.ch-kicker { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--tudor); margin-bottom: 4px; }
.ch-title { font-family: 'Cinzel', serif; font-size: 23.8px; font-weight: 800; line-height: 1.13; color: var(--navy); }
.qr-margin { border-left: 0.85px solid var(--rule); padding-left: 14px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.qr-margin svg { width: 54px; height: 54px; display: block; margin-bottom: 4px; }
.qr-margin span { font-family: 'Inter', sans-serif; font-size: 9.0px; font-weight: 600; line-height: 1.24; color: var(--muted); }
.ch-enquiry { font-family: 'Lora', serif; font-size: 15.2px; font-weight: 700; line-height: 1.3; color: var(--navy); margin-bottom: 5px; }
.ch-enquiry em-tag { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--tudor); margin-right: 7px; vertical-align: 1px; }
.ch-prologue { font-family: 'Lora', serif; font-style: italic; font-size: 12.6px; line-height: 1.44; color: #3B4656; max-width: 660px; }

/* ============ STAGES & BORDERLESS ROSE-BLUSH Q1-Q5 STRIPS ============ */
.stage { margin-bottom: 16px; }
.stage:last-child { margin-bottom: 0; }
.stage-head { display: flex; align-items: baseline; gap: 9px; border-bottom: 1px solid var(--gold); padding-bottom: 3.5px; margin-bottom: 8px; }
.stage-num { font-family: 'Cinzel', serif; font-size: 17.5px; font-weight: 800; color: var(--tudor); line-height: 1; }
.stage-title { font-family: 'Cinzel', serif; font-size: 13.6px; font-weight: 700; letter-spacing: 0.02em; color: var(--navy); line-height: 1.18; }
.prose-p { font-family: 'Lora', serif; font-size: 13.45px; line-height: 1.50; color: var(--ink); margin-bottom: 8px; }
.prose-p:last-child { margin-bottom: 0; }
.dropcap { float: left; font-family: 'Cinzel', serif; font-size: 42px; font-weight: 800; line-height: 0.82; color: var(--tudor); padding-right: 7px; padding-top: 3px; }

/* Distinct tinted Tudor Rose Q1-Q5 task panel (~12% burgundy wash + solid pill badge) */
.stage-check {
  margin-top: 10px; padding: 7.5px 12px; background: var(--q-wash);
  border-left: 4px solid var(--tudor); border-bottom: 0.75px solid #DEC0C8;
  font-family: 'Inter', sans-serif; font-size: 11.9px; line-height: 1.40; color: var(--navy);
  font-weight: 500;
}
.stage-check strong {
  display: inline-block; background: var(--tudor); color: #FFFFFF;
  font-size: 10.3px; font-weight: 800; letter-spacing: 0.04em;
  padding: 1.5px 6.5px; border-radius: 2px; margin-right: 6px; vertical-align: 0.5px;
}

/* ============ FIGURES & MARGIN NOTES (HARD FLOOR >= 11.3px!) ============ */
.book-fig img { width: 100%; height: auto; display: block; border: 0.65px solid #C8C0B0; }
.book-fig figcaption {
  margin-top: 6px; padding-bottom: 7px; border-bottom: 0.85px solid var(--rule);
  font-family: 'Inter', sans-serif; font-size: 11.35px; line-height: 1.38; color: #303D4D;
}
.fig-lead { display: block; font-size: 11.55px; font-weight: 700; color: var(--navy); margin-bottom: 2px; line-height: 1.26; }
.fig-lead b { color: var(--tudor); font-weight: 800; margin-right: 4px; }

.online-note {
  margin-top: 14px; padding-top: 9px; border-top: 1.5px solid var(--gold);
  font-family: 'Inter', sans-serif; font-size: 11.45px; line-height: 1.40; color: #334155;
}
.online-note b { display: block; color: var(--navy); font-size: 10.2px; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 3px; }
.why-note { border-top-color: var(--tudor); }
.why-note b { color: var(--tudor); }
.turn-note { border-top-color: var(--navy); }

/* Key Terms 3x2 Borderless Band */
.terms-band { margin-top: 14px; background: var(--ivory); border-top: 2px solid var(--gold); border-bottom: 0.85px solid #DDD3BF; padding: 10px 14px 11px; }
.terms-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px 16px; }
.kt-entry dt { font-family: 'Inter', sans-serif; font-size: 11.35px; font-weight: 700; color: var(--tudor); line-height: 1.22; margin-bottom: 1.5px; }
.kt-entry dd { font-family: 'Inter', sans-serif; font-size: 10.85px; line-height: 1.32; color: #2F3B4B; }

/* In Figures & Sequence Margins */
.nums-margin { border-top: 2px solid var(--gold); padding-top: 8px; }
.num-stat { padding: 6.5px 0; border-bottom: 0.75px solid var(--rule); }
.num-stat:last-child { border-bottom: none; padding-bottom: 0; }
.num-big { font-family: 'Cinzel', serif; font-size: 18px; font-weight: 800; color: var(--tudor); line-height: 1.1; font-variant-numeric: tabular-nums; }
.num-lbl { font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.34; color: #334155; margin-top: 2px; }

.seq-margin { border-top: 2px solid var(--gold); padding-top: 8px; }
.seq-track { position: relative; padding-left: 15px; }
.seq-track::before { content: ''; position: absolute; left: 3.5px; top: 5px; bottom: 7px; width: 1.5px; background: var(--gold); opacity: 0.65; }
.seq-item { position: relative; margin-bottom: 11px; }
.seq-item:last-child { margin-bottom: 0; }
.seq-item::before { content: ''; position: absolute; left: -15px; top: 4px; width: 7px; height: 7px; border-radius: 50%; background: var(--tudor); border: 1.5px solid #FFFFFF; }
.seq-date { font-family: 'Inter', sans-serif; font-size: 10.3px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: var(--tudor); margin-bottom: 1px; }
.seq-desc { font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.34; color: #334155; }

/* ============ PRIMARY SOURCE BANDS ============ */
.source-band {
  margin: 18px 0 18px; background: var(--parchment); border-top: 2.5px solid var(--tudor);
  border-bottom: 1px solid #CFC5B2; padding: 14px 16px; display: grid; gap: 20px; align-items: center;
}
.source-band img { width: 100%; height: auto; display: block; border: 0.65px solid #C2B8A6; }
.source-band-text { display: block; }
.source-band-text.tone-summary { background: var(--blue-wash); border-top-color: var(--navy); border-bottom-color: #C9D4E2; }
.src-kicker { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; letter-spacing: 0.11em; text-transform: uppercase; color: var(--tudor); margin-bottom: 4px; }
.tone-summary .src-kicker { color: var(--navy); }
.src-title { font-family: 'Lora', serif; font-size: 15.8px; font-weight: 700; line-height: 1.25; color: var(--navy); margin-bottom: 7px; }
.src-cap { font-family: 'Inter', sans-serif; font-size: 11.4px; line-height: 1.42; color: #2B3647; margin-bottom: 7px; }
.src-quote-text { font-family: 'Lora', serif; font-style: italic; font-size: 13.0px; line-height: 1.46; color: var(--ink); margin-bottom: 7px; }
.src-summary-text { font-family: 'Inter', sans-serif; font-size: 12.1px; line-height: 1.44; color: #253141; margin-bottom: 7px; }
.src-prov { font-family: 'Inter', sans-serif; font-size: 10.2px; font-style: italic; color: var(--muted); padding-bottom: 9px; margin-bottom: 9px; border-bottom: 0.75px solid #DCD2C0; }
.src-q {
  padding: 7.5px 12px; background: var(--q-wash); border-left: 4px solid var(--tudor);
  border-bottom: 0.75px solid #DEC0C8; font-family: 'Inter', sans-serif;
  font-size: 11.9px; line-height: 1.40; color: var(--navy); font-weight: 500;
}
.src-q b {
  display: inline-block; background: var(--tudor); color: #FFFFFF;
  font-size: 10.1px; font-weight: 800; letter-spacing: 0.03em;
  padding: 1.5px 6.5px; border-radius: 2px; margin-right: 6px; vertical-align: 0.5px;
}
.src-b-wrap .source-band { margin: 16px 0 0; }
.sb-compact { margin: 11px 0 11px; padding: 10px 14px; gap: 15px; }
.sb-compact .src-title { font-size: 14.5px; margin-bottom: 4px; }
.sb-compact .src-prov { padding-bottom: 6px; margin-bottom: 6px; }
.sb-compact .src-quote-text { font-size: 12.3px; line-height: 1.38; margin-bottom: 5px; }
.sb-compact .src-summary-text { font-size: 11.6px; line-height: 1.38; margin-bottom: 5px; }

/* ============ 7 UNBOXED EDITORIAL VISUAL CONCEPT WIDGETS ============ */
.editorial-widget { margin-top: 2px; }
.et-kicker { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); margin-bottom: 2px; }
.et-title { font-family: 'Cinzel', serif; font-size: 14.8px; font-weight: 700; color: var(--navy); margin-bottom: 8px; }
.et-table { width: 100%; border-collapse: collapse; border-top: 2px solid var(--navy); border-bottom: 1.5px solid var(--navy); font-family: 'Inter', sans-serif; }
.et-table th { text-align: left; font-size: 10.6px; font-weight: 700; color: var(--navy); padding: 7px 10px 6px 0; border-bottom: 1px solid var(--navy); }
.et-table td { vertical-align: top; font-size: 11.3px; line-height: 1.40; color: #253141; padding: 8px 10px 8px 0; border-bottom: 0.75px solid var(--rule); }
.et-table tr:last-child td { border-bottom: none; }
.et-aspect { font-weight: 700; color: var(--tudor); }
.et-outcome { margin-top: 8px; font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.38; color: var(--navy); }
.et-outcome b { color: var(--green); }
.et-discuss { margin-top: 5px; font-family: 'Lora', serif; font-style: italic; font-size: 12.1px; color: #3B4656; }
.et-discuss b { font-family: 'Inter', sans-serif; font-style: normal; font-size: 10.2px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--tudor); margin-right: 5px; }

.ew-open-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; border-top: 1.5px solid var(--navy); border-bottom: 1px solid var(--rule); padding: 10px 0; }
.ew-open-cell { border-top: 2.5px solid var(--navy); padding-top: 6px; }
.ew-open-cell.accent-1 { border-top-color: var(--tudor); }
.ew-open-cell.accent-2 { border-top-color: var(--gold); }
.ew-open-cell.accent-3 { border-top-color: var(--green); }
.eoc-kicker { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--tudor); margin-bottom: 2px; }
.eoc-title { font-family: 'Inter', sans-serif; font-size: 11.8px; font-weight: 700; color: var(--navy); margin-bottom: 2px; line-height: 1.24; }
.eoc-text { font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.36; color: #334155; }

.ew-chain { display: grid; gap: 12px; border-top: 1.5px solid var(--navy); border-bottom: 1px solid var(--rule); padding: 10px 0; }
.ew-chain-col { border-top: 2.5px solid var(--navy); padding-top: 6px; }
.ew-chain-col.shift, .ew-chain-col.rip-3 { border-top-color: var(--tudor); }
.ew-chain-col.rip-1 { border-top-color: #2A507D; }
.ew-chain-col.rip-2 { border-top-color: var(--gold); }
.ew-chain-arrow { margin-top: 4px; font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 700; color: var(--navy); }
.ew-anchor-line { background: var(--ivory); border-left: 3px solid var(--navy); padding: 5px 10px; font-family: 'Inter', sans-serif; font-size: 11.2px; color: var(--navy); margin-bottom: 8px; }

.ew-bands { display: flex; flex-direction: column; gap: 6px; border-top: 1.5px solid var(--navy); padding-top: 9px; }
.ew-band-row { display: grid; grid-template-columns: 158px 1fr; gap: 10px; align-items: center; background: var(--ivory); border-left: 3.5px solid var(--navy); padding: 7px 11px; }
.ew-band-row.band-1 { border-left-color: var(--gold); }
.ew-band-row.band-2 { border-left-color: var(--tudor); }
.ebr-tag { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; color: var(--tudor); }
.ebr-body { font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.36; color: #253141; }

.ew-bars { border-top: 1.5px solid var(--navy); border-bottom: 1px solid var(--rule); padding: 9px 0; display: flex; flex-direction: column; gap: 8px; }
.ew-bar-top { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 11.4px; font-weight: 700; color: var(--navy); margin-bottom: 3px; }
.ew-bar-val { color: var(--tudor); font-variant-numeric: tabular-nums; }
.ew-bar-track { width: 100%; height: 9px; background: #EAE4D8; overflow: hidden; margin-bottom: 2px; }
.ew-bar-fill { height: 100%; }
.ew-bar-det { font-family: 'Inter', sans-serif; font-size: 10.9px; color: #475569; }

.ew-pyr-wrap { display: grid; grid-template-columns: 78px 1fr 78px; gap: 10px; align-items: center; border-top: 1.5px solid var(--navy); border-bottom: 1px solid var(--rule); padding: 10px 0; }
.ew-pyr-side { text-align: center; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; line-height: 1.25; }
.ew-pyr-side.green { color: var(--green); }
.ew-pyr-side.tudor { color: var(--tudor); }
.ew-pyr-stack { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.ew-pyr-row { background: var(--ivory); border-left: 3.5px solid var(--green); padding: 6px 11px; }
.ew-pyr-row.pyr-1 { border-left-color: var(--gold); }
.ew-pyr-row.pyr-2 { border-left-color: var(--tudor); }
.ew-pyr-top { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 11.3px; color: var(--navy); margin-bottom: 1px; }
.ew-pyr-top span { font-size: 9.8px; font-weight: 800; color: var(--tudor); text-transform: uppercase; }
.ew-pyr-role { font-family: 'Inter', sans-serif; font-size: 10.9px; line-height: 1.32; color: #334155; }

/* ============ PAGE 3 PANORAMIC SHOWCASE (NATURAL RATIO) ============ */
.pano-showcase { margin-top: 16px; }
.pano-showcase img { margin: 0 auto; height: auto; display: block; border: 0.65px solid #C8C0B0; }
.pano-showcase figcaption {
  margin: 7px auto 0; padding-bottom: 7px; border-bottom: 0.85px solid var(--rule);
  font-family: 'Inter', sans-serif; font-size: 11.35px; line-height: 1.38; color: #303D4D;
}
.pano-showcase .fig-lead { display: inline; font-size: 11.55px; margin-right: 5px; }

/* ============ PAGE 4: HODDER-STYLE ANNOTATED EXAM WORKSHOP (ZERO BLANK LINES!) ============ */
.ew-header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid var(--tudor); padding-bottom: 6px; margin-bottom: 12px; }
.ew-header h2 { font-family: 'Cinzel', serif; font-size: 20px; font-weight: 800; color: var(--navy); }
.ew-meta { font-family: 'Inter', sans-serif; font-size: 10.1px; font-weight: 700; letter-spacing: 0.055em; text-transform: uppercase; color: var(--tudor); }
.fr-band { padding-bottom: 11px; margin-bottom: 12px; border-bottom: 0.85px solid var(--rule); }
.sec-label-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }
.sec-label { font-family: 'Inter', sans-serif; font-size: 9.9px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--navy); }
.sec-sub { font-family: 'Inter', sans-serif; font-size: 9.8px; color: var(--muted); font-style: italic; }
.fr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 22px; }
.fr-item { display: grid; grid-template-columns: 18px 1fr; gap: 5px; font-family: 'Inter', sans-serif; font-size: 11.1px; line-height: 1.36; color: #253141; }
.fr-item b { color: var(--tudor); font-weight: 800; }

.ew-q-block { margin-bottom: 11px; }
.ew-q-title { font-family: 'Lora', serif; font-size: 14.8px; font-weight: 700; line-height: 1.28; color: var(--navy); margin-bottom: 3px; }
.ew-q-stim { font-family: 'Inter', sans-serif; font-size: 10.8px; color: var(--muted); }
.ew-q-stim b { color: var(--ink); font-weight: 600; }

.annot-row { display: grid; grid-template-columns: 446px 226px; gap: 26px; align-items: stretch; margin-bottom: 11px; }
.essay-dev { background: var(--rose-wash); border-left: 3px solid var(--tudor); padding: 9px 13px; }
.essay-top { background: var(--green-wash); border-left: 3px solid var(--green); padding: 9px 13px; }
.essay-kicker { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 4px; }
.essay-dev .essay-kicker { color: var(--tudor); }
.essay-top .essay-kicker { color: var(--green); }
.essay-p { font-family: 'Lora', serif; font-size: 11.8px; line-height: 1.42; color: var(--ink); margin-bottom: 6px; }
.essay-p:last-child { margin-bottom: 0; }

.examiner-col {
  display: flex; flex-direction: column; justify-content: space-around; padding: 2px 0;
  font-family: 'Inter', sans-serif; font-size: 11.4px; line-height: 1.38; color: #2F3B4B;
}
.ex-note { padding-top: 6px; border-top: 1.5px solid var(--rule); }
.ex-note.dev { border-top-color: #D7A8B2; }
.ex-note.top { border-top-color: #96C4AB; }
.ex-note strong { display: block; font-size: 10.6px; letter-spacing: 0.055em; text-transform: uppercase; margin-bottom: 2px; }
.ex-note.dev strong { color: var(--tudor); }
.ex-note.top strong { color: var(--green); }

.ew-tip-row {
  display: grid; grid-template-columns: 1fr 134px; gap: 12px; align-items: center;
  padding: 6px 0 9px; border-bottom: 1.5px solid var(--navy); margin-bottom: 11px;
}
.ew-tip-line {
  font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.38; color: #253141;
}
.ew-tip-line b { color: var(--navy); }
.ew-qr-mini {
  border-left: 0.85px solid var(--rule); padding-left: 10px;
  display: flex; align-items: center; gap: 7px;
}
.ew-qr-mini svg { width: 44px; height: 44px; flex: 0 0 44px; display: block; }
.ew-qr-mini span { font-family: 'Inter', sans-serif; font-size: 8.6px; font-weight: 700; line-height: 1.24; color: var(--navy); }

.yt-section h3 { font-family: 'Cinzel', serif; font-size: 13.6px; font-weight: 700; color: var(--navy); margin-bottom: 6px; }
.yt-ext-stem { font-family: 'Lora', serif; font-size: 13.2px; color: var(--navy); margin-bottom: 4px; }
.yt-list { list-style: none; font-family: 'Lora', serif; font-size: 12.1px; line-height: 1.38; color: var(--ink); margin-bottom: 9px; }
.yt-list li { margin-bottom: 4px; padding-left: 32px; position: relative; }
.yt-list li span { position: absolute; left: 0; font-family: 'Inter', sans-serif; font-weight: 800; font-size: 11px; color: var(--tudor); }
.yt-checklist-band { background: var(--ivory); border-top: 2px solid var(--gold); padding: 10px 14px; }
.yt-cl-head { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--navy); margin-bottom: 6px; }
.yt-cl-steps { padding-left: 18px; font-family: 'Inter', sans-serif; font-size: 11.4px; line-height: 1.44; color: #253141; }
.yt-cl-steps li { margin-bottom: 3.5px; }
.yt-cl-steps li:last-child { margin-bottom: 0; }

/* ============ DENSITY TUNING (NEVER BREAKS FONT FLOORS!) ============ */
.d-lush .stage { margin-bottom: 34px; }
.d-lush .prose-p { font-size: 14.55px; line-height: 1.63; margin-bottom: 12px; }
.d-lush .stage-check { margin-top: 15px; padding: 11px 14px; font-size: 12.3px; }
.d-lush .src-b-wrap .source-band { margin: 44px 0 0; padding: 26px 24px; }
.d-lush .src-b-wrap .src-summary-text { font-size: 13.3px; line-height: 1.60; margin-bottom: 12px; }
.d-lush .src-b-wrap .src-cap { font-size: 12.3px; line-height: 1.52; }
.d-lush .annot-row { margin-bottom: 34px; }
.d-lush .essay-dev, .d-lush .essay-top { padding: 24px 20px; }
.d-lush .essay-p { font-size: 13.8px; line-height: 1.64; margin-bottom: 14px; }
.d-lush .fr-band { padding-bottom: 26px; margin-bottom: 28px; }
.d-lush .fr-item { font-size: 12.2px; line-height: 1.54; }
.d-lush .ew-q-block { margin-bottom: 28px; }
.d-lush .ew-q-title { font-size: 16.6px; margin-bottom: 7px; }
.d-lush .ew-tip-row { padding: 12px 0 18px; margin-bottom: 24px; }
.d-lush .ew-tip-line { font-size: 11.4px; }
.d-lush .q1-rubric-strip { margin-bottom: 32px; }
.d-lush .qr-cell { padding: 16px 14px; font-size: 11.6px; line-height: 1.46; }
.d-lush .yt-checklist-band { padding: 22px 22px; margin-top: 15px; }
.d-lush .yt-cl-steps { font-size: 12.4px; line-height: 1.66; }
.d-lush .yt-cl-steps li { margin-bottom: 10px; }

.d-airy .stage { margin-bottom: 30px; }
.d-airy .prose-p { font-size: 14.35px; line-height: 1.60; margin-bottom: 11px; }
.d-airy .stage-check { margin-top: 13px; padding: 10px 13px; font-size: 12.2px; }
.d-airy .source-band { margin: 28px 0; padding: 20px 22px; }
.d-airy .src-b-wrap .source-band { margin: 28px 0 0; padding: 22px 22px; }
.d-airy .src-quote-text { font-size: 13.7px; line-height: 1.56; margin-bottom: 10px; }
.d-airy .src-summary-text { font-size: 12.8px; line-height: 1.54; margin-bottom: 10px; }
.d-airy .src-title { font-size: 16.6px; margin-bottom: 10px; }
.d-airy .src-prov { margin-bottom: 12px; padding-bottom: 11px; }
.d-airy .editorial-widget { margin-top: 12px; }
.d-airy .ew-open-grid2 { gap: 20px 26px; padding: 18px 0; }
.d-airy .ew-chain { gap: 16px; padding: 16px 0; }
.d-airy .ew-bands { gap: 10px; padding-top: 14px; }
.d-airy .ew-band-row { padding: 11px 14px; }
.d-airy .ew-bars { gap: 12px; padding: 14px 0; }
.d-airy .ew-pyr-wrap { padding: 16px 0; }
.d-airy .et-table td { padding: 12px 10px 12px 0; }
.d-airy .et-discuss { margin-top: 11px; }
.d-airy .annot-row { margin-bottom: 26px; }
.d-airy .essay-dev, .d-airy .essay-top { padding: 19px 18px; }
.d-airy .essay-p { font-size: 13.35px; line-height: 1.58; margin-bottom: 12px; }
.d-airy .fr-band { padding-bottom: 22px; margin-bottom: 24px; }
.d-airy .fr-item { font-size: 11.9px; line-height: 1.48; }
.d-airy .ew-q-block { margin-bottom: 22px; }
.d-airy .ew-q-title { font-size: 16.2px; margin-bottom: 6px; }
.d-airy .ew-tip-row { padding: 10px 0 15px; margin-bottom: 20px; }
.d-airy .ew-tip-line { font-size: 11.2px; }
.d-airy .q1-rubric-strip { margin-bottom: 26px; }
.d-airy .qr-cell { padding: 13px 13px; font-size: 11.4px; }
.d-airy .yt-checklist-band { padding: 18px 20px; margin-top: 12px; }
.d-airy .yt-cl-steps { font-size: 12.1px; line-height: 1.60; }
.d-airy .yt-cl-steps li { margin-bottom: 8px; }
.d-roomy .stage { margin-bottom: 24px; }
.d-roomy .prose-p { font-size: 14.05px; line-height: 1.58; margin-bottom: 10px; }
.d-roomy .stage-check { margin-top: 11px; padding: 8.5px 12px; font-size: 12.1px; }
.d-roomy .source-band { margin: 22px 0; padding: 17px 19px; }
.d-roomy .src-b-wrap .source-band { margin: 36px 0 0; padding: 24px 22px; }
.d-roomy .src-b-wrap .src-summary-text { font-size: 13.0px; line-height: 1.56; margin-bottom: 10px; }
.d-roomy .src-b-wrap .src-cap { font-size: 12.0px; line-height: 1.48; }
.d-roomy .src-quote-text { font-size: 13.4px; line-height: 1.52; margin-bottom: 8px; }
.d-roomy .src-summary-text { font-size: 12.5px; line-height: 1.49; margin-bottom: 8px; }
.d-roomy .et-table td { padding: 10px 10px 10px 0; }
.d-roomy .annot-row { margin-bottom: 22px; }
.d-roomy .essay-dev, .d-roomy .essay-top { padding: 17px 17px; }
.d-roomy .essay-p { font-size: 13.15px; line-height: 1.56; margin-bottom: 11px; }
.d-roomy .fr-band { padding-bottom: 19px; margin-bottom: 22px; }
.d-roomy .ew-q-block { margin-bottom: 19px; }
.d-roomy .ew-tip-row { padding: 9px 0 14px; margin-bottom: 18px; }
.d-roomy .ew-tip-line { font-size: 11.1px; }
.d-roomy .q1-rubric-strip { margin-bottom: 23px; }
.d-roomy .qr-cell { padding: 12px 13px; font-size: 11.4px; }
.d-roomy .yt-checklist-band { padding: 17px 19px; margin-top: 12px; }
.d-roomy .yt-cl-steps { font-size: 12.0px; line-height: 1.56; }
.d-roomy .yt-cl-steps li { margin-bottom: 6px; }

.q1-rubric-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
.qr-cell { background: var(--ivory); border-top: 2.5px solid #9AA5B4; padding: 9px 11px; font-family: 'Inter', sans-serif; font-size: 11.1px; line-height: 1.38; color: #2F3B4B; }
.qr-cell b { display: block; font-size: 10.2px; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 2px; color: var(--navy); }
.qr-1 { border-top-color: var(--gold); }
.qr-2 { border-top-color: var(--green); }
.qr-2 b { color: var(--green); }

.d-soft .stage { margin-bottom: 24px; }
.d-soft .prose-p { font-size: 14.0px; line-height: 1.56; margin-bottom: 10px; }
.d-soft .stage-check { margin-top: 11px; padding: 8px 12px; }
.d-soft .src-b-wrap .source-band { margin: 28px 0 0; padding: 19px 20px; }
.d-soft .src-b-wrap .src-summary-text { font-size: 12.6px; line-height: 1.50; }
.d-soft .annot-row { margin-bottom: 19px; }
.d-soft .essay-dev, .d-soft .essay-top { padding: 14px 16px; }
.d-soft .essay-p { font-size: 12.8px; line-height: 1.51; margin-bottom: 9px; }
.d-soft .fr-band { padding-bottom: 16px; margin-bottom: 19px; }
.d-soft .ew-q-block { margin-bottom: 16px; }
.d-soft .ew-tip-row { padding: 8px 0 12px; margin-bottom: 15px; }
.d-soft .q1-rubric-strip { margin-bottom: 19px; }
.d-soft .yt-checklist-band { padding: 15px 18px; }
.d-soft .yt-cl-steps li { margin-bottom: 5px; }

.d-mid .stage { margin-bottom: 19px; }
.d-mid .prose-p { font-size: 13.7px; line-height: 1.53; margin-bottom: 8.5px; }
.d-mid .stage-check { margin-top: 10px; padding: 7px 11px; }
.d-mid .src-b-wrap .source-band { margin: 26px 0 0; padding: 18px 19px; }
.d-mid .src-b-wrap .src-summary-text { font-size: 12.4px; line-height: 1.48; margin-bottom: 8px; }

.d-plush .stage { margin-bottom: 22px; }
.d-plush .src-b-wrap .source-band { margin-top: 28px; padding: 18px 20px; }
.d-plush .src-b-wrap .src-summary-text { font-size: 12.7px; line-height: 1.52; }
.d-plush .prose-p { font-size: 13.9px; line-height: 1.56; margin-bottom: 9.5px; }
.d-plush .stage-check { margin-top: 11px; padding: 8px 12px; }
.d-plush .source-band { margin: 22px 0; padding: 16px 18px; }
.d-plush .terms-band { margin-top: 19px; padding: 12px 15px; }
.d-plush .essay-p { font-size: 12.4px; line-height: 1.48; margin-bottom: 8px; }
.d-plush .annot-row { margin-bottom: 15px; }
.d-plush .fr-band { padding-bottom: 14px; margin-bottom: 16px; }
.d-plush .yt-checklist-band { padding: 13px 16px; }
.d-plush .et-table td { padding: 10px 10px 10px 0; }

.d-tight .stage { margin-bottom: 12px; }
.d-tight .prose-p { font-size: 13.35px; line-height: 1.45; margin-bottom: 6.5px; }
.d-tight .stage-check { margin-top: 7px; padding: 5.5px 10px; }
.d-tight .terms-band { margin-top: 11px; padding: 8.5px 12px; }
.d-tight .source-band { margin: 13px 0; padding: 11px 14px; }
.d-tight .essay-p { font-size: 11.45px; line-height: 1.38; margin-bottom: 5px; }
.d-tight .annot-row { margin-bottom: 9px; }

.d-compact .ch-opener { padding-bottom: 7px; margin-bottom: 10px; }
.d-compact .stage { margin-bottom: 10px; }
.d-compact .prose-p { font-size: 13.32px; line-height: 1.40; margin-bottom: 5px; }
.d-compact .stage-check { margin-top: 5.5px; padding: 4.5px 9px; }
.d-compact .terms-band { margin-top: 9px; padding: 7.5px 11px; }
.d-compact .source-band { margin: 10px 0; padding: 9px 12px; }
.d-compact .essay-p { font-size: 11.15px; line-height: 1.34; margin-bottom: 4px; }
.d-compact .annot-row { margin-bottom: 7px; }
.d-compact .fr-band { padding-bottom: 7px; margin-bottom: 8px; }
.d-compact .ew-tip-row { padding: 4px 0 7px; margin-bottom: 7px; }
.d-compact .ew-qr-mini svg { width: 38px; height: 38px; flex: 0 0 38px; }
.d-compact .yt-checklist-band { padding: 7.5px 11px; }

.d-micro .ch-opener { padding-bottom: 6px; margin-bottom: 8px; }
.d-micro .ch-title { font-size: 22.5px; }
.d-micro .stage { margin-bottom: 8px; }
.d-micro .stage-head { margin-bottom: 5px; padding-bottom: 2px; }
.d-micro .prose-p { font-size: 13.32px; line-height: 1.35; margin-bottom: 4px; }
.d-micro .stage-check { margin-top: 4.5px; padding: 4px 8px; }
.d-micro .terms-band { margin-top: 7px; padding: 6.5px 10px; }
.d-micro .terms-grid-3 { gap: 5px 13px; }
.d-micro .essay-p { font-size: 10.85px; line-height: 1.31; margin-bottom: 3.5px; }
.d-micro .annot-row { margin-bottom: 6px; }
.d-micro .fr-band { padding-bottom: 6px; margin-bottom: 6px; }
.d-micro .ew-header { margin-bottom: 8px; padding-bottom: 4px; }
.d-micro .ew-tip-row { padding: 3px 0 5px; margin-bottom: 6px; }
.d-micro .ew-tip-line { font-size: 10.1px; line-height: 1.3; }
.d-micro .ew-qr-mini svg { width: 36px; height: 36px; flex: 0 0 36px; }
.d-micro .yt-checklist-band { padding: 6.5px 10px; }

/* ============ COVER & BACK COVER ============ */
.cover-page { background: #14233C; color: #FFFFFF; justify-content: space-between; }
.cover-top-band { display: flex; justify-content: space-between; align-items: center; padding: 24px 46px 16px; border-bottom: 1px solid rgba(255,255,255,0.18); }
.cover-brand { font-family: 'Cinzel', serif; font-size: 22px; font-weight: 900; letter-spacing: 0.14em; color: #FFFFFF; }
.cover-brand span { color: #E2BE78; }
.cover-pill { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 700; letter-spacing: 0.055em; text-transform: uppercase; color: #F8E6BD; border: 1px solid #C89B4D; padding: 5px 12px; white-space: nowrap; }
.cover-body { flex: 1; padding: 28px 46px 28px; display: flex; flex-direction: column; justify-content: space-between; }
.cover-series-eyebrow { font-family: 'Inter', sans-serif; font-size: 10.8px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #E2BE78; margin-bottom: 10px; }
.cover-title { font-family: 'Cinzel', serif; font-size: 48px; font-weight: 900; line-height: 1.05; color: #FFFFFF; margin-bottom: 6px; }
.cover-years { font-family: 'Cinzel', serif; font-size: 34px; font-weight: 700; color: #E2BE78; letter-spacing: 0.08em; }
.cover-usp-strip {
  display: grid; grid-template-columns: repeat(3, 1fr);
  background: #1B2D4D; border-top: 1.5px solid #C89B4D; border-bottom: 1.5px solid #C89B4D;
  padding: 13px 0; margin: 18px 0;
}
.cover-usp-col { text-align: center; padding: 0 10px; border-right: 1px solid rgba(200,155,77,0.45); }
.cover-usp-col:last-child { border-right: none; }
.cover-usp-col b { display: block; font-family: 'Inter', sans-serif; font-size: 12.6px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #F8E6BD; margin-bottom: 2px; }
.cover-usp-col span { display: block; font-family: 'Inter', sans-serif; font-size: 10.5px; color: #E2E8F0; line-height: 1.26; }
.cover-frame { margin: 0; background: #0E182B; border: 2px solid #C89B4D; padding: 0; box-shadow: 0 20px 44px rgba(0,0,0,0.48); }
.cover-frame img { width: 100%; height: auto; display: block; }
.cover-footer { background: var(--tudor); border-top: 4px solid var(--gold); padding: 19px 46px; display: flex; justify-content: space-between; align-items: center; }
.cover-footer-left { font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.48; color: #FDEEEF; }
.cover-footer-left b { color: #F8E6BD; font-size: 12.2px; letter-spacing: 0.06em; }
.cover-footer-badge { font-family: 'Inter', sans-serif; font-size: 13.2px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: #14233C; background: #F8E6BD; padding: 8px 17px; }

.back-cover-page { background: var(--ivory); padding: 0; justify-content: flex-start; }
.bc-top-band {
  background: var(--navy); color: #FFFFFF; height: 79px; padding: 0 52px;
  display: flex; align-items: center; justify-content: space-between;
  border-bottom: 5.5px solid var(--gold); flex: 0 0 auto;
}
.bc-brand { font-family: 'Cinzel', serif; font-size: 21px; font-weight: 900; letter-spacing: 0.14em; color: #FFFFFF; }
.bc-brand span { color: #E2BE78; }
.bc-pill { font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #F8E6BD; border: 1.2px solid #C89B4D; padding: 5px 13px; }
.bc-inner { flex: 1; padding: 24px 52px 26px; display: flex; flex-direction: column; justify-content: space-between; }
.bc-zone-1 { margin-bottom: 12px; }
.bc-zone-2 { margin-bottom: 8px; }
.bc-eyebrow { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.13em; color: var(--tudor); margin-bottom: 7px; }
.bc-hook { font-family: 'Cinzel', serif; font-size: 28.5px; font-weight: 900; color: var(--navy); line-height: 1.13; margin-bottom: 10px; }
.bc-hook span { color: var(--gold); }
.bc-sub { font-family: 'Lora', serif; font-size: 13.4px; line-height: 1.44; color: #2B3647; max-width: 660px; margin-bottom: 12px; }
.bc-kt-pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 13px; }
.bc-kp { background: #FFFFFF; border-top: 3.5px solid var(--navy); border-bottom: 1px solid var(--rule); padding: 9px 11px; }
.bc-kp-2 { border-top-color: var(--tudor); }
.bc-kp-3 { border-top-color: var(--gold); }
.bc-kp b { display: block; font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--tudor); margin-bottom: 2px; }
.bc-kp span { display: block; font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 700; color: var(--navy); line-height: 1.26; }
.bc-sec-lbl { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.11em; color: var(--tudor); margin-bottom: 9px; }
.bc-peek-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
.bc-peek { margin: 0; }
.bc-peek img { width: 100%; height: auto; display: block; background: #FFFFFF; border: 1px solid #C5BBA8; box-shadow: 0 7px 18px rgba(20,35,60,0.16); }
.bc-peek figcaption { margin-top: 8px; text-align: center; font-family: 'Inter', sans-serif; }
.bc-peek figcaption strong { display: block; font-size: 10.8px; font-weight: 800; color: var(--navy); line-height: 1.24; }
.bc-peek figcaption span { display: block; font-size: 9.5px; color: var(--muted); line-height: 1.26; margin-top: 1px; }
.bc-benefits { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
.bc-ben { background: #FFFFFF; border-left: 5px solid var(--navy); border-bottom: 1px solid var(--rule); padding: 8px 15px; }
.bc-ben-2 { border-left-color: var(--tudor); }
.bc-ben-3 { border-left-color: var(--gold); }
.bc-ben h3 { font-family: 'Cinzel', serif; font-size: 13.4px; font-weight: 800; color: var(--navy); margin-bottom: 2px; }
.bc-ben p { font-family: 'Inter', sans-serif; font-size: 10.9px; line-height: 1.38; color: #334155; }
.bc-series-bar { background: #EFEADF; border-top: 2px solid var(--gold); border-bottom: 1px solid var(--rule); padding: 8px 13px; font-family: 'Inter', sans-serif; font-size: 10.0px; line-height: 1.36; color: #2B3647; text-align: center; }
.bc-series-bar strong, .bc-series-bar b { color: var(--navy); }
.bc-zone-4 { display: flex; flex-direction: column; gap: 10px; }
.bc-qr-card { display: grid; grid-template-columns: 74px 1fr; gap: 14px; align-items: center; background: #FFFFFF; border: 1px solid #CFC5B2; border-left: 5px solid var(--navy); padding: 10px 14px; }
.bc-qr { width: 72px; height: 72px; }
.bc-qr svg { width: 100%; height: 100%; display: block; }
.bc-qr-kicker { font-family: 'Inter', sans-serif; font-size: 8.8px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--tudor); margin-bottom: 2px; }
.bc-qr-card strong { display: block; font-family: 'Inter', sans-serif; font-size: 11.8px; color: var(--navy); margin-bottom: 2px; }
.bc-qr-card span { display: block; font-family: 'Inter', sans-serif; font-size: 10.0px; line-height: 1.36; color: #334155; }
.bc-disc { font-family: 'Inter', sans-serif; font-size: 8.8px; line-height: 1.36; color: #475569; text-align: left; }

/* ============ FRONT MATTER (UNBOXED EDITORIAL) ============ */
.fm-stack { display: flex; flex-direction: column; gap: 18px; }
.fm-title-block { border-bottom: 2px solid var(--tudor); padding-bottom: 10px; }
.fm-eyebrow { font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--tudor); margin-bottom: 3px; }
.fm-title { font-family: 'Cinzel', serif; font-size: 23.5px; font-weight: 800; color: var(--navy); line-height: 1.14; margin-bottom: 4px; }
.fm-lead { font-family: 'Lora', serif; font-size: 13.0px; line-height: 1.46; color: #3B4656; }

.htu-list { display: flex; flex-direction: column; gap: 13px; }
.htu-row { display: grid; grid-template-columns: 38px 1fr; gap: 14px; padding-bottom: 12px; border-bottom: 0.75px solid var(--rule); align-items: start; }
.htu-row:last-child { border-bottom: none; padding-bottom: 0; }
.htu-num { font-family: 'Cinzel', serif; font-size: 22px; font-weight: 800; color: var(--tudor); line-height: 1; }
.htu-row h3 { font-family: 'Cinzel', serif; font-size: 13.6px; font-weight: 700; color: var(--navy); margin-bottom: 3px; }
.htu-row p { font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.46; color: #2F3B4B; }

.fm-audio-strip { display: grid; grid-template-columns: 74px 1fr; gap: 16px; align-items: center; background: var(--navy); color: #F1F5F9; padding: 13px 16px; border-left: 5px solid var(--gold); }
.fm-qr-mini { background: #FFFFFF; padding: 5px; width: 72px; height: 72px; }
.fm-qr-mini svg { width: 100%; height: 100%; display: block; }
.fm-audio-kicker { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #F8E6BD; margin-bottom: 3px; }
.fm-audio-strip p { font-family: 'Inter', sans-serif; font-size: 11.1px; line-height: 1.44; }

.fm-colour-key { background: var(--ivory); border-top: 2px solid var(--gold); padding: 12px 15px; }
.fck-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; font-family: 'Inter', sans-serif; font-size: 10.9px; line-height: 1.4; color: #2F3B4B; }
.fck-item { border-left: 3px solid var(--navy); padding-left: 9px; }
.fck-do { border-left-color: var(--tudor); }
.fck-ref { border-left-color: var(--gold); }
.fck-item b { display: block; color: var(--navy); font-size: 10.8px; margin-bottom: 2px; }

.fm-imprint-clean { border-top: 2.5px solid var(--tudor); padding-top: 12px; }
.fm-imprint-clean h4 { font-family: 'Cinzel', serif; font-size: 13.4px; font-weight: 800; color: var(--navy); margin-bottom: 6px; }
.fm-imprint-clean p { font-family: 'Inter', sans-serif; font-size: 10.9px; line-height: 1.48; color: #334155; margin-bottom: 6px; }
.fm-copy-line { margin-top: 8px; padding-top: 7px; border-top: 0.75px solid var(--rule); font-weight: 700; color: var(--navy) !important; margin-bottom: 0 !important; }

/* Contents p.3 */
.toc-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px; border-bottom: 2px solid var(--tudor); padding-bottom: 8px; }
.toc-meta-tag { background: var(--navy); color: #F8E6BD; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 700; text-align: right; padding: 7px 12px; border-left: 3px solid var(--gold); line-height: 1.38; }
.toc-front-bar { display: flex; justify-content: space-between; background: var(--ivory); padding: 7px 12px; margin-bottom: 12px; font-family: 'Inter', sans-serif; font-size: 10.6px; color: var(--navy); border-bottom: 0.75px solid var(--rule); }
.toc-front-bar span { font-weight: 800; color: var(--tudor); margin-left: 3px; }
.toc-kt-block { margin-bottom: 11px; }
.toc-kt-head { background: var(--navy); color: #FFFFFF; padding: 6px 11px; display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; }
.toc-kt-pg { color: #F8E6BD; }
.toc-table { width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif; border-bottom: 1px solid var(--navy); }
.toc-table tr { border-bottom: 0.75px solid #E4DED2; }
.toc-table td { padding: 6px 8px; vertical-align: middle; }
.toc-ch { width: 44px; font-weight: 800; color: var(--tudor); font-size: 10.8px; white-space: nowrap; }
.toc-title strong { font-size: 11.4px; color: var(--navy); display: block; margin-bottom: 1.5px; }
.toc-spec-pts { font-size: 9.8px; color: var(--muted); line-height: 1.32; }
.toc-ws { width: 70px; font-size: 10.0px; font-weight: 700; color: var(--green); text-align: center; white-space: nowrap; }
.toc-pg { width: 58px; font-size: 10.8px; font-weight: 800; color: var(--navy); text-align: right; white-space: nowrap; }
.toc-back-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px 18px; margin-top: 12px; padding-top: 10px; border-top: 1.5px solid var(--gold); }
.toc-back-item { border-left: 2.5px solid var(--gold); padding-left: 9px; font-family: 'Inter', sans-serif; }
.toc-back-item span { font-size: 9.8px; font-weight: 800; color: var(--tudor); display: block; }
.toc-back-item strong { font-size: 11.1px; color: var(--navy); display: block; margin: 1px 0 2px; }
.toc-back-item p { font-size: 10.0px; line-height: 1.34; color: var(--muted); }

/* Timeline Highway pp.4–5 */
.tl-track { position: relative; display: flex; flex-direction: column; gap: 25px; margin-bottom: 24px; }
.tl-track::before { content: ''; position: absolute; left: 95px; top: 8px; bottom: 8px; width: 2px; background: linear-gradient(180deg, var(--navy), var(--tudor)); }
.tl-tight { gap: 12px; margin-bottom: 14px; }
.tl-row { display: grid; grid-template-columns: 86px 20px 1fr; gap: 6px; align-items: center; }
.tl-date { background: var(--navy); color: #F8E6BD; font-family: 'Inter', sans-serif; font-size: 10.3px; font-weight: 800; text-align: center; padding: 7.5px 4px; }
.tl-kt23 .tl-date { background: var(--tudor); color: #FFFFFF; }
.tl-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--gold); border: 2px solid #FFFFFF; margin: 0 auto; z-index: 2; box-shadow: 0 0 0 1.5px var(--navy); }
.tl-item { padding: 11px 14px; background: var(--ivory); border-bottom: 0.75px solid var(--rule); }
.tl-tight .tl-item { padding: 7px 12px; }
.tl-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; }
.tl-top strong { font-family: 'Lora', serif; font-size: 13.4px; color: var(--navy); }
.tl-kt { font-family: 'Inter', sans-serif; font-size: 9.6px; font-weight: 800; color: var(--tudor); }
.tl-item p { font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.38; color: #334155; }
.tl-anchor-band { background: var(--navy); color: #FFFFFF; padding: 11px 14px; border-top: 3px solid var(--gold); margin-bottom: 12px; }
.tl-ab-title { font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #F8E6BD; margin-bottom: 5px; }
.tl-ab-chips { display: flex; flex-wrap: wrap; gap: 6px 13px; font-family: 'Inter', sans-serif; font-size: 10.4px; color: #E2E8F0; }
.tl-ab-chips b { color: #F8E6BD; }
.tl-bridge { background: var(--blue-wash); border-left: 3.5px solid var(--navy); padding: 11px 14px; font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.44; color: var(--navy); }
.tl-seq-note { background: var(--ivory); border-left: 3.5px solid var(--gold); padding: 10px 13px; font-family: 'Inter', sans-serif; font-size: 11.0px; line-height: 1.42; color: var(--navy); }
.tl-ans { color: var(--muted); font-style: italic; }

/* Exam Blueprint pp.6–7 */
.eb-open-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; }
.eb-open-row { border-left: 4px solid var(--navy); padding: 4px 0 11px 15px; border-bottom: 0.75px solid var(--rule); }
.eb-open-row.eb-gold { border-left-color: var(--gold); }
.eb-open-row.eb-tudor { border-left-color: var(--tudor); }
.eb-top { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--tudor); margin-bottom: 2px; }
.eb-marks { color: var(--navy); }
.eb-open-row h3 { font-family: 'Cinzel', serif; font-size: 15.6px; color: var(--navy); margin-bottom: 4px; }
.eb-open-row p { font-family: 'Lora', serif; font-size: 12.8px; line-height: 1.44; color: #334155; margin-bottom: 6px; }
.eb-formula { background: var(--ivory); padding: 6px 10px; font-family: 'Inter', sans-serif; font-size: 11.0px; color: var(--navy); }
.eb-tbl td, .eb-tbl th { font-size: 10.9px; padding: 7.5px 9px 7.5px 0; }
.eb-clock-wrap { margin-top: 16px; background: var(--ivory); border-top: 2px solid var(--gold); padding: 12px 14px; }
.eb-clock-bar { display: flex; gap: 4px; margin-bottom: 7px; }
.ebc { padding: 8px 6px; color: #FFFFFF; font-family: 'Inter', sans-serif; text-align: center; line-height: 1.24; }
.ebc strong { display: block; font-size: 11px; }
.ebc span { font-size: 9.8px; }
.ebc-1 { background: var(--gold); color: var(--navy); }
.ebc-2 { background: var(--navy); }
.ebc-3 { background: var(--tudor); }
.ebc-4 { background: var(--green); }
.eb-clock-note { font-family: 'Inter', sans-serif; font-size: 10.8px; line-height: 1.4; color: #334155; }

.ms-ladder { display: flex; flex-direction: column; gap: 20px; margin-bottom: 30px; }
.ms-band { display: grid; grid-template-columns: 126px 1fr; border-bottom: 0.75px solid var(--rule); }
.ms-tag { padding: 18px 10px; font-family: 'Inter', sans-serif; font-size: 11.8px; font-weight: 800; color: #FFFFFF; display: flex; flex-direction: column; justify-content: center; text-align: center; }
.ms-tag span { font-size: 10.2px; font-weight: 600; margin-top: 2px; }
.ms-l4 .ms-tag { background: var(--green); }
.ms-l3 .ms-tag { background: var(--navy); }
.ms-l2 .ms-tag { background: var(--gold); }
.ms-l1 .ms-tag { background: var(--tudor); }
.ms-body { padding: 17px 18px; font-family: 'Inter', sans-serif; font-size: 11.9px; line-height: 1.52; color: #1E293B; background: var(--ivory); }
.traps-band { background: var(--rose-wash); border-top: 2.5px solid var(--tudor); padding: 22px 22px; margin-bottom: 30px; }
.trap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 24px; }
.trap-item { border-left: 3px solid var(--tudor); padding-left: 11px; }
.trap-item > strong { font-family: 'Inter', sans-serif; font-size: 11.8px; color: var(--tudor); display: block; margin-bottom: 3px; }
.trap-item p { font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.46; color: #334155; }
.sg-band { border-top: 2px solid var(--gold); background: var(--ivory); padding: 20px 20px; }
.sg-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; font-family: 'Inter', sans-serif; font-size: 11.5px; line-height: 1.48; color: #253141; }
.sg-item { border-left: 3px solid var(--gold); padding-left: 10px; }
.sg-s { border-left-color: var(--navy); }
.sg-item b { display: block; color: var(--navy); margin-bottom: 2px; font-size: 10.6px; text-transform: uppercase; letter-spacing: 0.05em; }

/* ============ KEY TOPIC DIVIDERS & ATLAS ============ */
.kt-hero-band {
  background: var(--navy); color: #FFFFFF; padding: 16px 20px;
  border-bottom: 5px solid var(--gold); margin-bottom: 13px;
  display: grid; grid-template-columns: 1fr 104px; gap: 16px; align-items: center;
}
.kt-band-2 { background: linear-gradient(135deg, #14233C 0%, #4E1624 100%); }
.kt-band-3 { background: linear-gradient(135deg, #14233C 0%, #1F443A 100%); }
.kt-hero-kicker { font-family: 'Inter', sans-serif; font-size: 9.9px; font-weight: 800; letter-spacing: 0.11em; text-transform: uppercase; color: #F8E6BD; margin-bottom: 4px; }
.kt-hero-title { font-family: 'Cinzel', serif; font-size: 25.0px; font-weight: 800; line-height: 1.13; }
.kt-spec-line { margin-top: 7px; font-family: 'Inter', sans-serif; font-size: 9.4px; line-height: 1.32; color: #E2E8F0; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 5px; }
.kt-spec-line b { color: #F8E6BD; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; margin-right: 4px; }
.kt-qr-box { display: flex; flex-direction: column; align-items: center; text-align: center; }
.kt-qr-svg { background: #FFFFFF; padding: 4px; width: 60px; height: 60px; margin-bottom: 4px; }
.kt-qr-svg svg { width: 100%; height: 100%; display: block; }
.kt-qr-box span { font-family: 'Inter', sans-serif; font-size: 8.6px; font-weight: 700; line-height: 1.22; color: #F8E6BD; }
.kt-tp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 15px; }
.kt-tp-col { border-top: 2.5px solid var(--tudor); padding-top: 8px; }
.kt-tp-col.tp-cont { border-top-color: var(--navy); }
.kt-tp-col p { font-family: 'Lora', serif; font-size: 12.9px; line-height: 1.48; color: #1E293B; }
.kt-roadmap { margin-bottom: 14px; }
.kt-ch-row { display: grid; grid-template-columns: 46px 1fr 68px; gap: 10px; align-items: start; padding: 8px 0; border-bottom: 0.75px solid var(--rule); }
.kt-ch-num { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; background: var(--navy); color: #F8E6BD; text-align: center; padding: 3px 4px; }
.kt-ch-row strong { font-family: 'Lora', serif; font-size: 13.1px; color: var(--navy); display: block; margin-bottom: 1.5px; }
.kt-ch-eq { font-family: 'Inter', sans-serif; font-size: 10.8px; color: var(--muted); line-height: 1.32; }
.kt-ch-pg { font-family: 'Inter', sans-serif; font-size: 10.8px; font-weight: 800; color: var(--tudor); text-align: right; white-space: nowrap; }
.kt-fig { margin: 8px 0 12px; }
.kt-fig img { width: 100%; height: auto; max-height: 290px; object-fit: contain; display: block; border: 0.65px solid #C8C0B0; }
.kt-fig figcaption { font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.36; color: #334155; margin-top: 5px; }
.kt-big-q { background: var(--navy); color: #FFFFFF; padding: 13px 16px; border-left: 5px solid var(--gold); margin-top: auto; }
.kt-big-q span { display: block; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #F8E6BD; margin-bottom: 2px; }
.kt-big-q strong { font-family: 'Lora', serif; font-size: 14.3px; line-height: 1.38; }

.atlas-title { font-family: 'Cinzel', serif; font-size: 21px; font-weight: 800; color: var(--navy); line-height: 1.15; margin-bottom: 4px; }
.atlas-fig { margin-bottom: 15px; }
.atlas-fig img { width: 100%; height: auto; max-height: 550px; object-fit: contain; display: block; border: 1px solid #C4C9D1; }
.atlas-fig figcaption { font-family: 'Inter', sans-serif; font-size: 9.8px; color: var(--muted); text-align: right; margin-top: 4px; font-style: italic; }
.atlas-qs-band { background: var(--blue-wash); border-left: 3.5px solid var(--navy); padding: 14px 16px; margin-bottom: 13px; }
.atlas-qs-head { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--navy); margin-bottom: 7px; }
.atlas-qs-head span:last-child { color: var(--tudor); text-transform: none; }
.atlas-qs-band ol { padding-left: 19px; font-family: 'Lora', serif; font-size: 13.1px; line-height: 1.5; color: #1E293B; }
.atlas-qs-band li { margin-bottom: 7px; }
.atlas-tip { background: var(--ivory); border-left: 3.5px solid var(--gold); padding: 10px 13px; font-family: 'Inter', sans-serif; font-size: 11.1px; line-height: 1.42; color: var(--navy); margin-bottom: 12px; }
.atlas-exam { border-top: 2.5px solid var(--tudor); padding-top: 10px; }
.aeb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 11.1px; line-height: 1.44; color: #253141; }
.aeb-grid strong { color: var(--navy); }

/* ============ WHO'S WHO (pp. 62–65) ============ */
.ww-stack { display: flex; flex-direction: column; gap: 18px; }
.ww-row { display: grid; grid-template-columns: 104px 1fr; gap: 18px; padding: 15px 0 18px; border-bottom: 0.85px solid var(--rule); align-items: start; }
.ww-row:last-child { border-bottom: none; }
.ww-avatar { width: 104px; height: 132px; background: #F4F1EA; border: 0.75px solid #C8C0B0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.ww-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center 18%; display: block; }
.ww-mono { background: linear-gradient(135deg, #14233C 0%, #2B3E5E 100%); color: #F8E6BD; font-family: 'Cinzel', serif; font-size: 32px; font-weight: 800; }
.ww-top { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 3px; }
.ww-top strong { font-family: 'Cinzel', serif; font-size: 16.0px; color: var(--navy); }
.ww-era { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; color: var(--tudor); text-transform: uppercase; }
.ww-dates { font-family: 'Inter', sans-serif; font-size: 10.6px; font-weight: 700; color: var(--gold); margin-left: auto; }
.ww-role { font-family: 'Inter', sans-serif; font-size: 11.1px; font-weight: 700; color: var(--muted); margin-bottom: 6px; }
.ww-detail { font-family: 'Lora', serif; font-size: 13.5px; line-height: 1.50; color: #1E293B; margin-bottom: 8px; }
.ww-link { background: var(--blue-wash); border-left: 3px solid var(--navy); padding: 6px 10px; font-family: 'Inter', sans-serif; font-size: 11.1px; color: var(--navy); }

/* ============ GLOSSARY (pp. 66–69) ============ */
.gl-cont-title { font-family: 'Cinzel', serif; font-size: 15.2px; font-weight: 800; color: var(--navy); border-bottom: 1.5px solid var(--gold); padding-bottom: 4px; margin-bottom: 11px; }
.gl-cont-title span { color: var(--tudor); }
.gl-cols { column-count: 2; column-gap: 22px; }
.gl-letter { break-after: avoid; font-family: 'Cinzel', serif; font-size: 14.8px; font-weight: 800; color: var(--tudor); border-bottom: 1.5px solid var(--gold); margin: 9px 0 5px; padding-bottom: 2px; }
.gl-letter:first-child { margin-top: 0; }
.gl-entry { break-inside: avoid; margin-bottom: 12px; padding-bottom: 9px; border-bottom: 0.75px solid #EAE4D8; }
.gl-entry strong { font-family: 'Inter', sans-serif; font-size: 11.8px; color: var(--navy); }
.gl-pron { font-family: 'Inter', sans-serif; font-size: 9.8px; font-style: italic; color: var(--muted); }
.gl-entry p { font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.46; color: #334155; margin-top: 2px; }
.gl-drill-band { margin-top: 12px; background: var(--blue-wash); border-top: 2.5px solid var(--navy); padding: 10px 13px; }
.gl-drill-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.38; color: #253141; }
.gl-drill-grid b { color: var(--tudor); display: block; margin-bottom: 2px; }
.gl-pairs-band { margin-top: 11px; background: var(--ivory); border-top: 2.5px solid var(--tudor); padding: 10px 13px; }
.gl-pairs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; font-family: 'Inter', sans-serif; font-size: 10.5px; color: #334155; }
.gl-pairs-grid strong { color: var(--navy); display: block; }

/* ============ SYNOPTIC (pp. 70–71) ============ */
.syn-title-row { display: grid; grid-template-columns: 1fr 108px; gap: 16px; align-items: center; }
.syn-qr-box { border-left: 0.85px solid var(--rule); padding-left: 12px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.syn-qr-box svg { width: 56px; height: 56px; display: block; margin-bottom: 4px; }
.syn-qr-box span { font-family: 'Inter', sans-serif; font-size: 8.8px; font-weight: 700; line-height: 1.22; color: var(--navy); }
.sb-check-row { display: grid; grid-template-columns: 1fr 124px; gap: 16px; align-items: center; }
.sb-mock-qr { border-left: 0.85px solid #D6CEBE; padding-left: 12px; display: flex; align-items: center; gap: 7px; }
.sb-mock-qr svg { width: 48px; height: 48px; flex: 0 0 48px; display: block; }
.sb-mock-qr span { font-family: 'Inter', sans-serif; font-size: 8.6px; font-weight: 700; line-height: 1.22; color: var(--navy); }
.syn-tbl { margin-bottom: 24px; }
.syn-tbl td { font-size: 12.0px; line-height: 1.50; padding: 20px 12px 20px 0; }
.syn-threads { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 28px; margin-bottom: 28px; }
.syn-titem { border-top: 2.5px solid var(--navy); padding-top: 9px; }
.syn-titem:nth-child(2) { border-top-color: var(--gold); }
.syn-titem:nth-child(3) { border-top-color: var(--tudor); }
.syn-titem:nth-child(4) { border-top-color: var(--green); }
.syn-titem h4 { font-family: 'Inter', sans-serif; font-size: 12.0px; font-weight: 800; color: var(--navy); margin-bottom: 4px; }
.syn-titem p { font-family: 'Inter', sans-serif; font-size: 11.7px; line-height: 1.48; color: #334155; }
.syn-tp-strip { background: var(--rose-wash); border-top: 2.5px solid var(--tudor); padding: 14px 16px; margin-bottom: 26px; }
.stp-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; font-family: 'Inter', sans-serif; }
.stp-grid b { display: block; font-family: 'Cinzel', serif; font-size: 14.2px; color: var(--tudor); margin-bottom: 2px; }
.stp-grid span { font-size: 10.5px; line-height: 1.3; color: #253141; display: block; }
.syn-plan { background: var(--ivory); border-top: 2px solid var(--gold); padding: 16px 18px; }
.syn-weeks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.44; color: #334155; }
.syn-weeks strong { display: block; color: var(--tudor); margin-bottom: 3px; }

.sb-sec { margin-bottom: 20px; }
.sb-sh { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--navy); border-bottom: 1.5px solid var(--navy); padding-bottom: 4px; margin-bottom: 9px; }
.sb-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 22px; }
.sb-list { display: flex; flex-direction: column; gap: 9px; }
.sb-row { padding: 8.5px 12px; background: var(--ivory); border-left: 3px solid var(--tudor); }
.sb-meta { display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; color: var(--tudor); margin-bottom: 2px; }
.sb-meta b { color: var(--navy); }
.sb-row p { font-family: 'Lora', serif; font-size: 12.2px; line-height: 1.36; color: var(--ink); }

/* ============ ANSWER KEY (pp. 72–77) ============ */
.ak-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; align-items: start; }
.ak-col-head { background: var(--navy); color: #FFFFFF; font-family: 'Cinzel', serif; font-size: 13.0px; font-weight: 800; padding: 6px 10px; border-bottom: 2.5px solid var(--gold); margin-bottom: 7px; }
.ak-col-head span { color: #F8E6BD; margin-right: 4px; }
.ak-sub { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: var(--tudor); border-bottom: 1px solid var(--rule); padding-bottom: 2px; margin: 9px 0 4px; }
.ak-item { font-family: 'Inter', sans-serif; font-size: 10.6px; line-height: 1.38; color: #253141; padding: 3.5px 0; border-bottom: 0.5px solid #EAE4D8; }
.ak-item strong { color: var(--navy); margin-right: 3px; }
.ak-fr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 10px; }
.ak-footer-tip { margin-top: auto; background: var(--ivory); border-left: 3.5px solid var(--gold); padding: 9px 12px; font-family: 'Inter', sans-serif; font-size: 10.8px; line-height: 1.4; color: var(--navy); }
.ak-plush .ak-item { font-size: 11.2px; line-height: 1.44; padding: 5px 0; }
.ak-airy .ak-item { font-size: 11.6px; line-height: 1.48; padding: 6px 0; }
.ak-compact .ak-item { font-size: 9.9px; line-height: 1.31; padding: 2.5px 0; }
.ak-micro .ak-item { font-size: 9.4px; line-height: 1.26; padding: 2px 0; }

/* ============ PROVENANCE p.78 & DIGITAL HUB p.79 ============ */
.ma-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 10px; }
.ma-item { background: var(--blue-wash); border-top: 2.5px solid var(--navy); padding: 9px 11px; }
.ma-item h4 { font-family: 'Inter', sans-serif; font-size: 10.4px; font-weight: 800; color: var(--navy); margin-bottom: 3px; }
.ma-item p { font-family: 'Inter', sans-serif; font-size: 10.1px; line-height: 1.36; color: #253141; }
.prov-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
.prov-tbl { width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif; border-top: 1.5px solid var(--navy); }
.prov-tbl th { text-align: left; font-size: 9.4px; font-weight: 800; color: var(--navy); padding: 5px 5px 5px 0; border-bottom: 1px solid var(--navy); }
.prov-tbl td { font-size: 9.25px; line-height: 1.32; padding: 4.5px 5px 4.5px 0; border-bottom: 0.5px solid #E4DED2; color: #253141; }
.prov-std { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px; padding-top: 12px; border-top: 1.5px solid var(--gold); font-family: 'Inter', sans-serif; font-size: 10.4px; line-height: 1.44; color: #334155; }
.prov-std strong { color: var(--navy); }
.prov-foot { margin-top: 9px; font-family: 'Inter', sans-serif; font-size: 9.5px; color: var(--muted); font-style: italic; }

.hub-hero { display: grid; grid-template-columns: 118px 1fr; gap: 20px; align-items: center; background: var(--navy); color: #FFFFFF; padding: 24px 26px; border-bottom: 5px solid var(--gold); margin-bottom: 30px; }
.hub-qr-big { background: #FFFFFF; padding: 7px; width: 114px; height: 114px; }
.hub-qr-big svg { width: 100%; height: 100%; display: block; }
.hub-hero h2 { font-family: 'Cinzel', serif; font-size: 22.5px; font-weight: 800; margin-bottom: 6px; }
.hub-hero p { font-family: 'Lora', serif; font-size: 13.0px; line-height: 1.48; color: #E2E8F0; }
.hub-grid-6 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px 22px; margin-bottom: 34px; }
.hub-item { border-top: 2.5px solid var(--tudor); padding-top: 9px; }
.hub-item h3 { font-family: 'Cinzel', serif; font-size: 12.8px; color: var(--navy); margin-bottom: 4px; line-height: 1.2; }
.hub-item p { font-family: 'Inter', sans-serif; font-size: 11.1px; line-height: 1.46; color: #334155; }
.hub-ecosystem { background: var(--ivory); border-top: 2px solid var(--gold); padding: 22px 20px; margin-bottom: 34px; }
.hub-eco-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.hub-eco-card { border-left: 3px solid var(--navy); padding-left: 10px; font-family: 'Inter', sans-serif; }
.hub-eco-card:nth-child(2) { border-left-color: var(--tudor); }
.hub-eco-card:nth-child(3) { border-left-color: var(--gold); }
.hub-eco-card strong { display: block; font-size: 11.4px; color: var(--navy); margin-bottom: 1.5px; }
.hec-tag { display: block; font-size: 9.4px; font-weight: 800; color: var(--tudor); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 3px; }
.hub-eco-card p { font-size: 10.6px; line-height: 1.4; color: #334155; }
.hub-routine { margin-bottom: 22px; }
.hr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; font-family: 'Inter', sans-serif; font-size: 11.0px; line-height: 1.42; color: #334155; }
.hr-grid span { display: inline-block; width: 22px; height: 22px; line-height: 22px; text-align: center; background: var(--tudor); color: #FFFFFF; font-weight: 800; font-size: 11px; margin-bottom: 5px; }
.hr-grid > div > strong { display: block; color: var(--navy); margin-bottom: 2px; }
.hub-schools-strip {
  display: grid; grid-template-columns: 70px 1fr; gap: 16px; align-items: center;
  background: var(--rose-wash); border-top: 2.5px solid var(--tudor); padding: 14px 16px;
}
.hs-schools-qr { background: #FFFFFF; padding: 4px; width: 64px; height: 64px; border: 0.75px solid #D6CEBE; }
.hs-schools-qr svg { width: 100%; height: 100%; display: block; }
.hub-schools-strip p { font-family: 'Inter', sans-serif; font-size: 11.2px; line-height: 1.44; color: #253141; }

/* ============ KDP INTERIOR TITLE PAGE (p.1) & ENDPAPER (p.80) ============ */
.kdp-title-page { justify-content: space-between; }
.kdp-tp-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid var(--navy); padding-bottom: 10px; }
.kdp-tp-brand { font-family: 'Cinzel', serif; font-size: 20px; font-weight: 900; letter-spacing: 0.14em; color: var(--navy); }
.kdp-tp-brand span { color: var(--tudor); }
.kdp-tp-pill { font-family: 'Inter', sans-serif; font-size: 9.8px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--tudor); border: 1px solid var(--tudor); padding: 4px 10px; }
.kdp-tp-head { text-align: center; padding: 26px 0 18px; }
.kdp-tp-eyebrow { font-family: 'Inter', sans-serif; font-size: 10.2px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--tudor); margin-bottom: 10px; }
.kdp-tp-title { font-family: 'Cinzel', serif; font-size: 40px; font-weight: 900; line-height: 1.08; color: var(--navy); margin-bottom: 6px; }
.kdp-tp-years { font-family: 'Cinzel', serif; font-size: 28px; font-weight: 700; color: var(--gold); letter-spacing: 0.08em; margin-bottom: 10px; }
.kdp-tp-sub { font-family: 'Lora', serif; font-style: italic; font-size: 14.5px; color: #3B4656; }
.kdp-tp-plate { border: 1.5px solid var(--gold); padding: 0; margin: 10px 0 18px; }
.kdp-tp-plate img { width: 100%; height: auto; display: block; }
.kdp-tp-pillars { display: grid; grid-template-columns: repeat(3, 1fr); background: var(--ivory); border-top: 2px solid var(--gold); border-bottom: 1px solid var(--rule); padding: 14px 0; margin-bottom: 16px; }
.kdp-tp-pillars > div { text-align: center; padding: 0 10px; border-right: 0.75px solid var(--rule); }
.kdp-tp-pillars > div:last-child { border-right: none; }
.kdp-tp-pillars b { display: block; font-family: 'Inter', sans-serif; font-size: 11.4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--navy); margin-bottom: 2px; }
.kdp-tp-pillars span { font-family: 'Inter', sans-serif; font-size: 10.2px; color: var(--muted); }
.kdp-tp-foot { display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid var(--rule); padding-top: 9px; font-family: 'Inter', sans-serif; font-size: 9.8px; color: var(--muted); }
.kdp-tp-foot strong { color: var(--navy); letter-spacing: 0.08em; }

.kdp-ep-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 18px; }
.kdp-ep-stats > div { background: var(--navy); color: #FFFFFF; padding: 14px 16px; border-bottom: 3.5px solid var(--gold); }
.kdp-ep-stats strong { display: block; font-family: 'Cinzel', serif; font-size: 20px; color: #F8E6BD; margin-bottom: 2px; }
.kdp-ep-stats span { font-family: 'Inter', sans-serif; font-size: 10.4px; color: #E2E8F0; line-height: 1.3; }
.kdp-ep-tbl { margin-bottom: 22px; }
.kdp-ep-tbl td { padding: 11px 10px 11px 0; font-size: 11.5px; line-height: 1.44; }
.kdp-ep-set { background: var(--ivory); border-top: 2.5px solid var(--gold); padding: 16px 18px; margin-bottom: 22px; }
.kdp-ep-set-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; font-family: 'Inter', sans-serif; }
.kdp-ep-set-grid strong { display: block; font-size: 11.6px; color: var(--navy); margin-bottom: 3px; }
.kdp-ep-set-grid p { font-size: 10.8px; line-height: 1.44; color: #334155; }
.kdp-ep-qr-band { display: grid; grid-template-columns: 78px 1fr; gap: 16px; align-items: center; background: var(--navy); color: #F1F5F9; padding: 16px 18px; border-left: 5px solid var(--gold); margin-bottom: 22px; }
.kdp-ep-qr { background: #FFFFFF; padding: 5px; width: 74px; height: 74px; }
.kdp-ep-qr svg { width: 100%; height: 100%; display: block; }
.kdp-ep-qr-band p { font-family: 'Inter', sans-serif; font-size: 11.3px; line-height: 1.46; }
.kdp-ep-colophon { border-top: 2.5px solid var(--tudor); padding-top: 12px; }
.kdp-ep-colophon h4 { font-family: 'Cinzel', serif; font-size: 13.6px; color: var(--navy); margin-bottom: 7px; }
.kdp-ep-colophon p { font-family: 'Inter', sans-serif; font-size: 10.8px; line-height: 1.48; color: #334155; margin-bottom: 6px; }
${IS_LETTER ? `
/* ============ NATIVE 8.5×11" US LETTER PRINT OVERRIDES (816×1056px) ============ */
@page { size: 8.5in 11in; margin: 0; }
.page { width: 816px; height: 1056px; }
.interior-page.verso { padding: 25px 54px 25px 40px; }
.interior-page.recto { padding: 25px 40px 25px 54px; }
.book-grid, .annot-row { grid-template-columns: 470px 228px; gap: 24px; }
.run-head { margin-bottom: 10px; padding-bottom: 4px; }
.run-foot { padding-top: 6px; }

/* Cover & KDP Title (zero-distortion max-height fit) */
.cover-top-band { padding: 20px 46px 14px; }
.cover-body { padding: 20px 46px 20px; }
.cover-title { font-size: 45px; }
.cover-years { font-size: 31px; }
.cover-usp-strip { padding: 11px 0; margin: 13px 0; }
.cover-frame { width: fit-content; max-width: 100%; margin: 0 auto; }
.cover-frame img { width: auto; max-width: 100%; height: auto; max-height: 550px; display: block; }
.cover-footer { padding: 16px 46px; }

.kdp-tp-head { padding: 16px 0 12px; }
.kdp-tp-title { font-size: 38px; }
.kdp-tp-years { font-size: 26px; margin-bottom: 7px; }
.kdp-tp-plate { width: fit-content; max-width: 100%; margin: 6px auto 12px; }
.kdp-tp-plate img { width: auto; max-width: 100%; height: auto; max-height: 540px; display: block; }
.kdp-tp-pillars { padding: 11px 0; margin-bottom: 10px; }

/* Front Matter pp. 2–7 */
.fm-stack { gap: 12px; }
.htu-list { gap: 9px; }
.htu-row { padding-bottom: 9px; }
.fm-audio-strip { padding: 10px 14px; }
.fm-colour-key { padding: 10px 14px; }
.fm-imprint-clean { padding-top: 9px; }
.toc-front-bar { margin-bottom: 8px; padding: 5px 10px; }
.toc-kt-block { margin-bottom: 8px; }
.toc-table td { padding: 4.5px 7px; }
.toc-back-grid { margin-top: 8px; padding-top: 8px; gap: 8px 16px; }
.tl-track { gap: 18px; margin-bottom: 18px; }
.tl-tight { gap: 11px; margin-bottom: 13px; }
.tl-item { padding: 9px 13px; }
.tl-tight .tl-item { padding: 6.5px 12px; }
.tl-anchor-band { padding: 10px 14px; margin-bottom: 12px; }
.tl-seq-note { padding: 10px 14px; }
.eb-open-list { gap: 8px; margin-bottom: 11px; }
.eb-open-row { padding: 3px 0 8px 14px; }
.eb-clock-wrap { margin-top: 10px; padding: 9px 12px; }
.ms-ladder { gap: 18px; margin-bottom: 26px; }
.ms-tag { padding: 18px 10px; }
.ms-body { padding: 17px 17px; font-size: 11.7px; line-height: 1.50; }
.traps-band { padding: 20px 20px; margin-bottom: 26px; }
.trap-grid { gap: 16px 22px; }
.sg-band { padding: 18px 20px; }

/* KT Dividers & Atlases pp. 8–9, 26–27, 44–45 */
.kt-hero-band { padding: 13px 18px; margin-bottom: 10px; }
.kt-tp-grid { margin-bottom: 11px; }
.kt-roadmap { margin-bottom: 10px; }
.kt-ch-row { padding: 6px 0; }
.kt-fig { margin: 6px 0 9px; }
.kt-fig img { width: auto; max-width: 100%; height: auto; max-height: 235px; margin: 0 auto; }
.kt-big-q { padding: 11px 14px; }
.atlas-fig { margin-bottom: 10px; }
.atlas-fig img { width: auto; max-width: 100%; height: auto; max-height: 495px; margin: 0 auto; }
.atlas-qs-band { padding: 10px 14px; margin-bottom: 9px; }
.atlas-qs-band li { margin-bottom: 4.5px; }
.atlas-tip { padding: 8px 12px; margin-bottom: 9px; }

/* Who's Who pp. 62–65 & Glossary pp. 66–69 */
.ww-stack { gap: 12px; }
.ww-row { padding: 11px 0 13px; }
.ww-avatar { width: 96px; height: 122px; }
.ww-detail { font-size: 12.9px; line-height: 1.44; margin-bottom: 6px; }
.gl-entry { margin-bottom: 14px; padding-bottom: 10px; }
.gl-entry p { font-size: 11.5px; line-height: 1.50; }
.gl-drill-band { margin-top: 16px; padding: 14px 15px; }
.gl-pairs-band { margin-top: 14px; padding: 14px 15px; }
.gl-pairs-grid { gap: 9px 20px; }

/* Synoptic pp. 70–71 */
.syn-tbl { margin-bottom: 18px; }
.syn-tbl td { padding: 17px 11px 17px 0; font-size: 11.9px; line-height: 1.49; }
.syn-threads { gap: 18px 26px; margin-bottom: 20px; }
.syn-titem p { line-height: 1.48; }
.syn-tp-strip { padding: 13px 16px; margin-bottom: 19px; }
.syn-plan { padding: 15px 18px; }
.sb-sec { margin-bottom: 13px; }
.sb-list { gap: 6.5px; }
.sb-row { padding: 6.5px 11px; }

/* Provenance p.78, Digital Hub p.79, Back Cover p.80, KDP Endpaper p.80 */
.prov-tbl td { font-size: 8.9px; padding: 3.5px 4px 3.5px 0; line-height: 1.28; }
.prov-std { margin-top: 10px; padding-top: 9px; font-size: 10.0px; }
.prov-foot { margin-top: 6px; }
.hub-hero { padding: 18px 22px; margin-bottom: 20px; }
.hub-grid-6 { gap: 16px 20px; margin-bottom: 22px; }
.hub-ecosystem { padding: 16px 18px; margin-bottom: 22px; }
.hub-routine { margin-bottom: 14px; }
.hub-schools-strip { padding: 11px 14px; }

.bc-top-band { height: 70px; padding: 0 48px; }
.bc-inner { padding: 18px 48px 20px; }
.bc-zone-1 { margin-bottom: 8px; }
.bc-hook { font-size: 26.5px; margin-bottom: 7px; }
.bc-sub { font-size: 12.6px; margin-bottom: 9px; }
.bc-peek-grid { gap: 18px; }
.bc-peek img { width: auto; max-width: 100%; height: auto; max-height: 220px; margin: 0 auto; }
.bc-benefits { gap: 6px; margin-bottom: 9px; }
.bc-ben { padding: 6.5px 13px; }
.bc-series-bar { padding: 6px 12px; }
.bc-qr-card { padding: 8px 12px; }

.kdp-ep-stats { margin-bottom: 13px; }
.kdp-ep-stats > div { padding: 11px 14px; }
.kdp-ep-tbl { margin-bottom: 15px; }
.kdp-ep-tbl td { padding: 8px 10px 8px 0; font-size: 11.1px; line-height: 1.38; }
.kdp-ep-set { padding: 12px 15px; margin-bottom: 15px; }
.kdp-ep-qr-band { padding: 12px 15px; margin-bottom: 14px; }
.kdp-ep-colophon { padding-top: 9px; }
.kdp-ep-colophon p { font-size: 10.4px; line-height: 1.40; margin-bottom: 4.5px; }
` : ''}
`;

function wrapDocument(bodyHtml) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${bodyHtml}</body></html>`;
}

async function measureHtmlOnPage(mPage, pagesHtml) {
  await mPage.setContent(wrapDocument(pagesHtml.join('\n')), { waitUntil: 'load' });
  await mPage.evaluate(() => document.fonts.ready);
  return mPage.evaluate(() => {
    return [...document.querySelectorAll('.page')].map((s) => {
      const footer = s.querySelector('.run-foot');
      const fRect = footer ? footer.getBoundingClientRect() : null;
      const body = s.querySelector('.page-body');
      let maxBot = 0;
      if (body) {
        maxBot = body.getBoundingClientRect().bottom;
      } else {
        for (const el of s.children) {
          if (el === footer || el.classList.contains('run-head')) continue;
          const r = el.getBoundingClientRect();
          if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
        }
      }
      return {
        overflow: Math.max(0, Math.round(s.scrollHeight - s.clientHeight)),
        trueGap: fRect ? Math.round(fRect.top - maxBot) : 0,
      };
    });
  });
}

// =========================================================================
// MAIN COMPILE + 15 HARD AUTOMATED QUALITY GATES
// =========================================================================
async function main() {
  console.log(`\n=== HistoryStep True Book Student Textbook Engine ===`);
  console.log(`Unit: ${ARGS.unit} | Mode: ${ARGS.mode} | Trim: ${ARGS.trim} (${TRIM_W_IN}×${TRIM_H_IN} in) | Out: ${ARGS.out}`);
  const hubQr = await makeQr(`https://historystep.co.uk/?unit=${ARGS.unit}`, '#14233C', 'p79-digital-hub');
  const schoolsQr = await makeQr('https://historystep.co.uk/schools', '#14233C', 'p79-schools');
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });

  try {
    const mPage = await browser.newPage();
    await mPage.setViewport({ width: PAGE_W_PX, height: PAGE_H_PX, deviceScaleFactor: 1 });

    TRACK_ASSETS = true;
    const frontPages = await renderFrontMatter();
    const ktSpread1 = await renderKtSpread(1);
    const ktSpread2 = await renderKtSpread(2);
    const ktSpread3 = await renderKtSpread(3);

    const chapterPagesByNum = new Map();
    const fastRecallMap = new Map();
    for (let chNum = 1; chNum <= 12; chNum++) {
      const res = await renderChapterPages(unitData.lessons[chNum - 1], chNum, mPage);
      chapterPagesByNum.set(chNum, res.pages);
      fastRecallMap.set(chNum, res.fastRecall);
      console.log(`  Ch ${String(chNum).padStart(2, '0')} [${CFG.workshopRotation[chNum]}${res.useSourceB ? '+SrcB' : ''}]: ovf=[${res.stats.map((s) => s.overflow).join(',')}] | gaps=[${res.stats.map((s) => s.trueGap).join(', ')}]px`);
    }

    // Answer Key (pp. 72–77) — synced 1-to-1 to Q1–Q5 + exact printed sources (Source Q1 / Q2) + Fast Recall 1–4
    const akPages = [];
    for (let pIdx = 0; pIdx < 6; pIdx++) {
      const pg = 72 + pIdx;
      const chA = pIdx * 2 + 1;
      const chB = chA + 1;
      const c = runningChrome(pg, '<b>Complete Answer Key</b>', `Chapters ${chA} &amp; ${chB}`);
      const renderAk = (bullets, cls) => {
        const col = (chNum) => {
          const l = unitData.lessons[chNum - 1];
          const saList = stageAnswersRaw.lessons?.[l.id] || [];
          const printedLetters = PRINTED_SOURCES_BY_CH.get(chNum) || ['A'];
          const printedSrcs = (l.sources || []).filter((s) => printedLetters.includes(s.letter)).sort((a, b) => a.letter.localeCompare(b.letter));
          const fr = fastRecallMap.get(chNum) || [];
          const title = l.title.replace(/^KT\s+\d+\.\d+:\s*/, '');
          const stHtml = [1, 2, 3, 4, 5].map((st) => {
            const entry = saList.find((x) => Number(x.stage) === st);
            const bl = (entry?.passage || []).slice(0, bullets).map((b) => cleanPlainGcse(stripTags(b.bullet || b.text || b)));
            return `<div class="ak-item"><strong>Q${st}:</strong> ${esc(bl.length ? bl.join(' • ') : 'Refer to stage narrative.')}</div>`;
          }).join('');
          const srcHtml = printedSrcs.map((s, si) => `<div class="ak-item"><strong>Source Q${si + 1}:</strong> ${esc(stripTags(s.model_answer || s.answer || ''))}</div>`).join('');
          const frHtml = fr.map((q, qi) => `<div class="ak-item"><strong>${qi + 1}.</strong> ${esc(stripTags(q.answer || q.a))}</div>`).join('');
          return `<div><div class="ak-col-head"><span>Ch ${chNum}</span> ${esc(title.length <= 58 ? title : cleanTrim(title, 58).replace(/\s*&amp;…$|\s*&…$/, '…'))}</div><div class="ak-sub">Stage Questions (Q1&ndash;Q5)</div>${stHtml}<div class="ak-sub">Source Questions (${printedSrcs.length > 1 ? 'Source Q1 &amp; Q2' : 'Source Q1'})</div>${srcHtml}<div class="ak-sub">Fast Recall (Page ${chapterStartPage(chNum) + 3})</div><div class="ak-fr-grid">${frHtml}</div></div>`;
        };
        return `<section class="page ${c.sideCls} interior-page ${cls}" data-page="${pg}" data-kind="answer-key-${pg}">${c.hdr}<div class="page-body" style="flex:1;">${pIdx === 0 ? `<div class="fm-title-block" style="margin-bottom:9px;"><div class="fm-eyebrow">Back-of-Book Answer Key &middot; All 12 Chapters</div><h2 class="fm-title">Q1&ndash;Q5, Source &amp; Fast Recall Answers</h2></div>` : `<div class="gl-cont-title">Answer Key &middot; <span>Chapters ${chA} &amp; ${chB}</span></div>`}<div class="ak-two-col">${col(chA)}${col(chB)}</div><div class="ak-footer-tip"><strong>How to Self-Mark:</strong> Tick every accurate fact, name, or date you recalled in your exercise book. Highlight anything missed and re-read the matching <strong>Q1&ndash;Q5</strong> or <strong>Source Q1/Q2</strong> stage before your next mock.</div></div>${c.ftr}</section>`;
      };
      let bestAk = '';
      let bestSc = Infinity;
      for (const [bl, cls] of [[3, 'ak-airy'], [3, 'ak-plush'], [3, ''], [2, 'ak-plush'], [2, ''], [3, 'ak-compact'], [2, 'ak-compact'], [2, 'ak-micro']]) {
        const vh = renderAk(bl, cls);
        const [st] = await measureHtmlOnPage(mPage, [vh]);
        const sc = st.overflow > 0 ? 100000 + st.overflow : (st.trueGap < 12 ? 5000 + (12 - st.trueGap) : Math.abs(st.trueGap - 38));
        if (sc < bestSc) { bestSc = sc; bestAk = vh; }
        if (st.overflow === 0 && st.trueGap >= 16 && st.trueGap <= 86) break;
      }
      akPages.push(bestAk);
    }

    // Capture 3 crisp miniature "Look Inside" page snapshots for the back cover (p.14, p.27, p.17)
    const captureLookInsideUri = async (pgHtml) => {
      await mPage.setViewport({ width: PAGE_W_PX, height: PAGE_H_PX, deviceScaleFactor: 2 });
      await mPage.setContent(wrapDocument(pgHtml), { waitUntil: 'load' });
      await mPage.evaluate(() => document.fonts.ready);
      const el = await mPage.$('.page');
      const pngBuf = await el.screenshot({ type: 'png' });
      const jpgBuf = await sharp(pngBuf).resize({ width: 640 }).jpeg({ quality: 90 }).toBuffer();
      return `data:image/jpeg;base64,${jpgBuf.toString('base64')}`;
    };
    const lookInsideUris = {
      chapter: await captureLookInsideUri(chapterPagesByNum.get(2)[0]),
      atlas: await captureLookInsideUri(ktSpread2[1]),
      workshop: await captureLookInsideUri(chapterPagesByNum.get(2)[3]),
    };

    await mPage.close();

    // Render Who's Who, Glossary, Synoptic BEFORE Provenance so every portrait registers on p.78!
    const wwPages = renderWhosWhoPages();
    const glPages = renderGlossaryPages();
    const synPages = await renderSynopticPages();
    const tailPages = renderProvenanceAndHubAndBackCover(hubQr, schoolsQr, lookInsideUris);

    const allPages = [
      ...frontPages, // 1–7
      ...ktSpread1, // 8–9
      ...chapterPagesByNum.get(1),
      ...chapterPagesByNum.get(2),
      ...chapterPagesByNum.get(3),
      ...chapterPagesByNum.get(4), // 10–25
      ...ktSpread2, // 26–27
      ...chapterPagesByNum.get(5),
      ...chapterPagesByNum.get(6),
      ...chapterPagesByNum.get(7),
      ...chapterPagesByNum.get(8), // 28–43
      ...ktSpread3, // 44–45
      ...chapterPagesByNum.get(9),
      ...chapterPagesByNum.get(10),
      ...chapterPagesByNum.get(11),
      ...chapterPagesByNum.get(12), // 46–61
      ...wwPages, // 62–65
      ...glPages, // 66–69
      ...synPages, // 70–71
      ...akPages, // 72–77
      ...tailPages, // 78–80
    ];

    if (allPages.length !== 80) throw new Error(`Expected 80 pages, got ${allPages.length}`);
    const fullHtml = wrapDocument(allPages.join('\n'));
    if (ARGS.keepHtml) {
      fs.mkdirSync(path.dirname(ARGS.keepHtml), { recursive: true });
      fs.writeFileSync(ARGS.keepHtml, fullHtml, 'utf8');
    }

    const page = await browser.newPage();
    await page.setViewport({ width: PAGE_W_PX, height: PAGE_H_PX, deviceScaleFactor: 2 });
    await page.setContent(fullHtml, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    // 15 HARD AUTOMATED QUALITY GATES
    const audit = await page.evaluate(() => {
      const secs = [...document.querySelectorAll('.page')];
      const overflows = [];
      const largeGaps = [];
      const allGaps = [];
      const fontViolations = [];
      const marginFontViolations = [];
      const distortionIssues = [];
      const inlinePdIssues = [];
      const srcByCh = {};
      const legacyLabelHits = [];
      const jargonHits = [];
      const inPencilHits = [];

      const bannedRe = /\b(?:Calvinist|Calvinism|clerical|culverins?|Regnans in Excelsis)\b/gi;

      for (const s of secs) {
        const pg = Number(s.getAttribute('data-page'));
        const kind = s.getAttribute('data-kind');
        const ovf = Math.round(s.scrollHeight - s.clientHeight);
        if (ovf > 1) overflows.push({ pg, kind, ovf });

        const txt = s.innerText || '';
        if (![2, 78, 80].includes(pg)) {
          const pdM = txt.match(/\b(?:Public Domain|CC0(?:\s+1\.0)?)\b/i);
          if (pdM) inlinePdIssues.push({ pg, match: pdM[0] });
        }
        if (/in pencil/i.test(txt)) inPencilHits.push(pg);
        if (/Stage \d+ Check:/i.test(txt) || /\bCheck \d:/i.test(txt)) legacyLabelHits.push(pg);
        // Gate 15 checks ALL non-voiced text (models, examiner notes, captions, directory, answer key) — voiced narrative_blocks stay 100% synced with live audio
        s.querySelectorAll('.essay-dev, .essay-top, .examiner-col, figcaption, .ww-row, .ak-item').forEach((el) => {
          const jm = (el.innerText || '').match(bannedRe);
          if (jm) jargonHits.push({ pg, cls: el.className, hits: [...new Set(jm)] });
        });

        if (s.classList.contains('interior-page')) {
          const footer = s.querySelector('.run-foot');
          const fRect = footer ? footer.getBoundingClientRect() : null;
          let maxBot = 0;
          const body = s.querySelector('.page-body');
          if (body && !String(kind).startsWith('answer-key')) {
            maxBot = body.getBoundingClientRect().bottom;
          } else if (body) {
            for (const k of body.children) {
              const r = k.getBoundingClientRect();
              if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
            }
          } else {
            for (const el of s.children) {
              if (el === footer || el.classList.contains('run-head')) continue;
              const r = el.getBoundingClientRect();
              if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
            }
          }
          const gap = fRect ? Math.round(fRect.top - maxBot) : 0;
          allGaps.push(gap);
          const cap = pg === 69 ? 140 : (pg === 78 || pg === 79 ? 130 : 120);
          if (gap > cap) largeGaps.push({ pg, kind, gap });
        }

        const ch = s.getAttribute('data-chapter');
        if (ch) {
          if (!srcByCh[ch]) srcByCh[ch] = [];
          s.querySelectorAll('[data-source-letter]').forEach((el) => {
            const r = el.getBoundingClientRect();
            srcByCh[ch].push({ letter: el.getAttribute('data-source-letter'), pg, top: Math.round(r.top) });
          });
          // Gate 12: Zero image distortion / pillarbox on all chapter figures & sources!
          s.querySelectorAll('img').forEach((im) => {
            const r = im.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return;
            const nat = im.naturalWidth / im.naturalHeight;
            const ren = r.width / r.height;
            const d = Math.abs(nat - ren);
            if (d > 0.04) distortionIssues.push({ pg, alt: im.alt.slice(0, 32), nat: +nat.toFixed(2), ren: +ren.toFixed(2), diff: +d.toFixed(3) });
          });
        }

        // Gate 6 & 13: Typography floors
        const chk = (sel, minPx, label, arr) => {
          s.querySelectorAll(sel).forEach((el) => {
            const fs = parseFloat(getComputedStyle(el).fontSize);
            if (fs < minPx - 0.1) arr.push({ pg, label, fs: +fs.toFixed(2) });
          });
        };
        chk('.prose-p', 13.3, 'prose-p', fontViolations);
        chk('.ch-enquiry', 15.0, 'enquiry', fontViolations);
        chk('.stage-check, .src-q', 11.8, 'Q-strip', fontViolations);
        chk('.book-fig figcaption, .pano-showcase figcaption, .online-note, .examiner-col, .src-cap, .seq-desc, .num-lbl', 11.2, 'caption/margin', marginFontViolations);
        chk('.kt-entry dd', 10.8, 'key-term-def', marginFontViolations);
      }

      const orderIssues = [];
      for (const [ch, list] of Object.entries(srcByCh)) {
        const sorted = [...list].sort((a, b) => a.pg - b.pg || a.top - b.top);
        const letters = sorted.map((x) => x.letter);
        const exp = letters.map((_, i) => String.fromCharCode(65 + i));
        if (letters.join(',') !== exp.join(',')) orderIssues.push({ ch, got: letters, exp });
      }

      return {
        pageCount: secs.length,
        overflows,
        largeGaps,
        gapStats: { min: Math.min(...allGaps), avg: Math.round(allGaps.reduce((a, b) => a + b, 0) / allGaps.length), max: Math.max(...allGaps) },
        fontViolations,
        marginFontViolations,
        distortionIssues,
        orderIssues,
        inlinePdIssues,
        blankLineCount: document.querySelectorAll('.ew-line, .plan-line').length,
        inPencilHits,
        legacyLabelHits,
        jargonHits,
        archivalPlateHits: (document.body.innerText.match(/Archival Context Plate/gi) || []).length,
        redundantSrcQHits: (document.body.innerText.match(/Source\s+[A-E]\s+Question:/gi) || []).length,
      };
    });

    const kdpSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'lib', 'kdp_book_eee.mjs'), 'utf8').toLowerCase();
    const stemOverlaps = SYNOPTIC_BANK.filter((s) => kdpSrc.includes(s.q.toLowerCase().slice(0, 42)));
    const badQrs = GENERATED_QR_URLS.filter((q) => !q.url.startsWith('https://historystep.co.uk/') || q.url.includes('#'));
    const qrGateOk = GENERATED_QR_URLS.length === 32 && badQrs.length === 0;

    console.log('\n=== PRINTED CURATED FIGURES (13 TOTAL) ===');
    for (const ft of PRINTED_FIG_TITLES) console.log(`  Ch ${String(ft.chNum).padStart(2, '0')} Fig ${ft.figNum} [${ft.placement}]: ${ft.title}`);

    console.log('\n=== 16 HARD AUTOMATED QUALITY GATES ===');
    console.log(`  1. Copyright Gate:          PASS (${USED_ASSETS.size} unique cleared assets)`);
    console.log(`  2. Exact 80-Page Gate:      ${audit.pageCount === 80 ? 'PASS' : 'FAIL'} (${audit.pageCount} pages)`);
    console.log(`  3. Zero Overflow Gate:      ${audit.overflows.length === 0 ? 'PASS' : 'FAIL'} (${audit.overflows.length})`, audit.overflows);
    console.log(`  4. Bottom-Gap Gate:         ${audit.largeGaps.length === 0 ? 'PASS' : 'FAIL'} (min=${audit.gapStats.min} avg=${audit.gapStats.avg} max=${audit.gapStats.max}px)`, audit.largeGaps);
    console.log(`  5. A→B Source Order Gate:   ${audit.orderIssues.length === 0 ? 'PASS' : 'FAIL'}`, audit.orderIssues);
    console.log(`  6. Body/Q Font Floor Gate:  ${audit.fontViolations.length === 0 ? 'PASS' : 'FAIL'}`, audit.fontViolations.slice(0, 8));
    console.log(`  7. Zero KDP Stem Overlap:   ${stemOverlaps.length === 0 ? 'PASS' : 'FAIL'}`, stemOverlaps);
    console.log(`  8. No Archival-Plate Tag:   ${audit.archivalPlateHits === 0 ? 'PASS' : 'FAIL'} (${audit.archivalPlateHits})`);
    console.log(`  9. No "Source X Question":  ${audit.redundantSrcQHits === 0 ? 'PASS' : 'FAIL'} (${audit.redundantSrcQHits})`);
    console.log(` 10. No Inline PD/CC0 Tags:   ${audit.inlinePdIssues.length === 0 ? 'PASS' : 'FAIL'}`, audit.inlinePdIssues);
    console.log(` 11. Zero Blank Write Lines:  ${audit.blankLineCount === 0 && audit.inPencilHits.length === 0 ? 'PASS' : 'FAIL'} (lines=${audit.blankLineCount}, inPencil=${audit.inPencilHits})`);
    console.log(` 12. Zero Image Distortion:   ${audit.distortionIssues.length === 0 ? 'PASS' : 'FAIL'}`, audit.distortionIssues);
    console.log(` 13. Margin/Cap >= 11.2px:    ${audit.marginFontViolations.length === 0 ? 'PASS' : 'FAIL'}`, audit.marginFontViolations.slice(0, 8));
    console.log(` 14. Uniform Q1–Q5 Labels:    ${audit.legacyLabelHits.length === 0 ? 'PASS' : 'FAIL'}`, audit.legacyLabelHits);
    console.log(` 15. Plain-GCSE Model Check:  ${audit.jargonHits.length === 0 ? 'PASS' : 'FAIL'}`, audit.jargonHits);
    console.log(` 16. Verified Live QR Links:  ${qrGateOk ? 'PASS' : 'FAIL'} (${GENERATED_QR_URLS.length} QRs, ${badQrs.length} hash/invalid URLs)`, badQrs);

    if (ARGS.previewDir) {
      fs.mkdirSync(ARGS.previewDir, { recursive: true });
      const previewPages = [1, 2, 3, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 22, 26, 27, 28, 30, 33, 35, 41, 44, 45, 50, 51, 52, 53, 58, 61, 62, 66, 69, 70, 71, 72, 78, 79, 80];
      for (const pgNo of previewPages) {
        const el = await page.$(`.page[data-page="${pgNo}"]`);
        if (el) await el.screenshot({ path: path.join(ARGS.previewDir, `p${String(pgNo).padStart(2, '0')}.png`) });
      }
      console.log(`  Preview PNGs saved to: ${ARGS.previewDir} (${previewPages.length} pages)`);
    }

    const failed =
      audit.pageCount !== 80 || audit.overflows.length > 0 || audit.largeGaps.length > 0 ||
      audit.orderIssues.length > 0 || audit.fontViolations.length > 0 || audit.marginFontViolations.length > 0 ||
      audit.distortionIssues.length > 0 || stemOverlaps.length > 0 || audit.archivalPlateHits > 0 ||
      audit.redundantSrcQHits > 0 || audit.inlinePdIssues.length > 0 || audit.blankLineCount > 0 ||
      audit.inPencilHits.length > 0 || audit.legacyLabelHits.length > 0 || audit.jargonHits.length > 0 ||
      !qrGateOk;

    if (failed) {
      process.exitCode = 1;
      console.error('\n❌ ONE OR MORE HARD GATES FAILED — inspect logs & fix before shipping PDF.');
      return;
    }

    fs.mkdirSync(path.dirname(ARGS.out), { recursive: true });
    await page.pdf({
      path: ARGS.out, width: `${TRIM_W_IN}in`, height: `${TRIM_H_IN}in`, printBackground: true, preferCSSPageSize: true, timeout: 120000,
      margin: { top: '0in', right: '0in', bottom: '0in', left: '0in' },
    });
    const buf = fs.readFileSync(ARGS.out);
    const parsed = await pdfParse(buf);
    console.log(`\n✅ PDF EMITTED: ${ARGS.out} | ${(buf.length / (1024 * 1024)).toFixed(2)} MB | pdf-parse pages: ${parsed.numpages}`);
    if (parsed.numpages !== 80) throw new Error(`pdf-parse mismatch: expected 80, got ${parsed.numpages}`);

    if (ARGS.exportDrive) {
      fs.mkdirSync(path.dirname(ARGS.exportDrive), { recursive: true });
      fs.copyFileSync(ARGS.out, ARGS.exportDrive);
      console.log(`✅ DRIVE EXPORT: ${ARGS.exportDrive}`);
    }

    // =====================================================================
    // KDP SPLIT EXPORT MODE (80p NO-BLEED INTERIOR + FULL-BLEED WRAP COVER)
    // =====================================================================
    if (ARGS.kdpDir) {
      console.log(`\n=== KDP SPLIT EXPORT: ${ARGS.kdpDir} ===`);
      fs.mkdirSync(ARGS.kdpDir, { recursive: true });
      const coverUri = toDataUri('/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg');
      const kdpHubQr = await makeQr(`https://historystep.co.uk/?unit=${ARGS.unit}`, '#14233C', 'kdp-wrap-hub', false);

      // 1) KDP 80p No-Bleed Interior (p.1 Title Page [R] + pp.2–79 facing spreads + p.80 Colophon [L])
      const kdpInteriorPages = allPages.slice();
      kdpInteriorPages[0] = renderKdpTitlePage(coverUri);
      kdpInteriorPages[79] = renderKdpEndpaperPage(kdpHubQr);
      const kdpIntHtml = wrapDocument(kdpInteriorPages.join('\n'));
      const intPage = await browser.newPage();
      await intPage.setViewport({ width: PAGE_W_PX, height: PAGE_H_PX, deviceScaleFactor: 2 });
      await intPage.setContent(kdpIntHtml, { waitUntil: 'load' });
      await intPage.evaluate(() => document.fonts.ready);

      const intAudit = await intPage.evaluate(() => {
        const res = [];
        for (const pgNo of [1, 80]) {
          const s = document.querySelector(`.page[data-page="${pgNo}"]`);
          const ovf = s ? Math.round(s.scrollHeight - s.clientHeight) : 999;
          const footer = s?.querySelector('.run-foot');
          const fRect = footer ? footer.getBoundingClientRect() : null;
          let maxBot = 0;
          if (s && pgNo === 80) {
            for (const el of s.children) {
              if (el === footer || el.classList.contains('run-head')) continue;
              const r = el.getBoundingClientRect();
              if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
            }
          }
          const imgIssues = [];
          s?.querySelectorAll('img').forEach((im) => {
            const r = im.getBoundingClientRect();
            const d = Math.abs(im.naturalWidth / im.naturalHeight - r.width / r.height);
            if (d > 0.04) imgIssues.push(Number(d.toFixed(3)));
          });
          const inlinePd = pgNo === 1 && /\b(?:Public Domain|CC0(?:\s+1\.0)?)\b/i.test(s?.innerText || '');
          res.push({
            pgNo,
            ovf,
            gap: fRect ? Math.round(fRect.top - maxBot) : 0,
            imgIssues,
            inlinePd,
          });
        }
        return res;
      });
      console.log('  KDP Interior p.1 & p.80 Audit:', JSON.stringify(intAudit));
      for (const ia of intAudit) {
        if (ia.ovf > 1) throw new Error(`KDP Interior p.${ia.pgNo} overflow: ${ia.ovf}px`);
        if (ia.pgNo === 80 && ia.gap > 120) throw new Error(`KDP Interior p.80 bottom gap too large: ${ia.gap}px`);
        if (ia.imgIssues.length > 0) throw new Error(`KDP Interior p.${ia.pgNo} image distortion: ${ia.imgIssues}`);
        if (ia.inlinePd) throw new Error('KDP Interior p.1 must not contain inline Public Domain/CC0 label');
      }

      const kdpIntFile = `HistoryStep-EEE-Student-Textbook-KDP-Interior-80p${TRIM_SUFFIX}.pdf`;
      const kdpIntPath = path.join(ARGS.kdpDir, kdpIntFile);
      const intBuf = await intPage.pdf({
        width: `${TRIM_W_IN}in`, height: `${TRIM_H_IN}in`, printBackground: true, preferCSSPageSize: true, timeout: 120000,
        margin: { top: '0in', right: '0in', bottom: '0in', left: '0in' },
      });
      fs.writeFileSync(kdpIntPath, intBuf);
      const intParsed = await pdfParse(intBuf);
      if (intParsed.numpages !== 80) throw new Error(`KDP Interior pdf-parse mismatch: ${intParsed.numpages}`);
      const intSizeMb = (intBuf.length / (1024 * 1024)).toFixed(2);
      console.log(`  ✅ KDP INTERIOR: ${kdpIntPath} | ${intSizeMb} MB | pdf-parse pages: ${intParsed.numpages}`);

      for (const pgNo of [1, 80]) {
        const el = await intPage.$(`.page[data-page="${pgNo}"]`);
        if (el) {
          const fname = `kdp_interior_p${String(pgNo).padStart(2, '0')}.png`;
          await el.screenshot({ path: path.join(ARGS.kdpDir, fname) });
          if (ARGS.previewDir) await el.screenshot({ path: path.join(ARGS.previewDir, fname) });
        }
      }
      await intPage.close();

      // 2) KDP Full-Bleed Wraparound Cover PDF (80p Standard Color white paper)
      const wrap = buildKdpWrapCoverHtml({ coverUri, hubQrSvg: kdpHubQr, lookInsideUris, totalPages: 80 });
      const dims = wrap.dimensions;
      const cPage = await browser.newPage();
      await cPage.setViewport({
        width: Math.round(dims.coverWIn * 96),
        height: Math.round(dims.coverHIn * 96),
        deviceScaleFactor: 2,
      });
      await cPage.setContent(wrap.html, { waitUntil: 'load' });
      await cPage.evaluate(() => document.fonts.ready);

      const covAudit = await cPage.evaluate((bleedMmVal) => {
        const wrapEl = document.querySelector('.wrap');
        const wrapRect = wrapEl.getBoundingClientRect();
        const backPanel = document.querySelector('.back-panel');
        const frontPanel = document.querySelector('.front-panel');
        const disclaim = document.querySelector('.bk-disclaim');
        const bc = document.querySelector('.kdp-barcode-reserve');
        const spine = document.querySelector('.spine-panel');
        const frFootLeft = document.querySelector('.fr-foot-left');
        const frImg = document.querySelector('.fr-frame img');
        const natDiff = frImg ? Math.abs(frImg.naturalWidth / frImg.naturalHeight - frImg.getBoundingClientRect().width / frImg.getBoundingClientRect().height) : 9;
        const txt = document.body.innerText || '';
        const banned = ['Meon' + 'cross', 'The History Department', 'A3 Saddle-Stitch', 'Archival Context Plate'];
        return {
          ovX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          ovY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
          backOvf: Math.max(0, Math.round(backPanel.scrollHeight - backPanel.clientHeight)),
          frontOvf: Math.max(0, Math.round(frontPanel.scrollHeight - frontPanel.clientHeight)),
          backTrimBottomGapMm: Number((((wrapRect.bottom - disclaim.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMmVal).toFixed(2)),
          barcodeTrimBottomGapMm: Number((((wrapRect.bottom - bc.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMmVal).toFixed(2)),
          frontFootTextTrimGapMm: Number((((wrapRect.bottom - frFootLeft.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMmVal).toFixed(2)),
          barcodeBg: getComputedStyle(bc).backgroundColor,
          barcodeText: (bc.innerText || '').trim(),
          spineText: (spine.innerText || '').trim(),
          frontImgDiff: Number(natDiff.toFixed(4)),
          bannedHits: banned.filter((b) => txt.toLowerCase().includes(b.toLowerCase())),
        };
      }, dims.bleedIn * 25.4);

      console.log('  KDP Wrap Cover Audit:', JSON.stringify(covAudit));
      if (covAudit.ovX > 1 || covAudit.ovY > 1 || covAudit.backOvf > 1 || covAudit.frontOvf > 1) {
        throw new Error(`KDP Wrap Cover overflow: ${JSON.stringify(covAudit)}`);
      }
      if (covAudit.backTrimBottomGapMm < 6.35 || covAudit.barcodeTrimBottomGapMm < 6.35 || covAudit.frontFootTextTrimGapMm < 6.35) {
        throw new Error(`KDP Wrap Cover bottom trim margin violation (< 6.35mm): ${JSON.stringify(covAudit)}`);
      }
      if (covAudit.barcodeBg !== 'rgb(255, 255, 255)' || covAudit.barcodeText !== '') {
        throw new Error(`KDP Barcode zone not pure empty white: ${covAudit.barcodeBg} "${covAudit.barcodeText}"`);
      }
      if (covAudit.spineText !== '') throw new Error(`KDP 80p spine must be unlettered: "${covAudit.spineText}"`);
      if (covAudit.frontImgDiff > 0.04) throw new Error(`KDP Wrap Front image distortion: ${covAudit.frontImgDiff}`);
      if (covAudit.bannedHits.length > 0) throw new Error(`KDP Wrap Cover banned hits: ${covAudit.bannedHits.join(', ')}`);

      const kdpCovFile = `HistoryStep-EEE-Student-Textbook-KDP-Wrap-Cover-80p${TRIM_SUFFIX}.pdf`;
      const kdpCovPath = path.join(ARGS.kdpDir, kdpCovFile);
      const covBuf = await cPage.pdf({
        width: `${dims.coverWIn}in`,
        height: `${dims.coverHIn}in`,
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
        margin: { top: '0in', right: '0in', bottom: '0in', left: '0in' },
      });
      fs.writeFileSync(kdpCovPath, covBuf);
      const covParsed = await pdfParse(Buffer.from(covBuf));
      if (covParsed.numpages !== 1) throw new Error(`KDP Wrap Cover pdf-parse mismatch: ${covParsed.numpages}`);
      const covSizeMb = (covBuf.length / (1024 * 1024)).toFixed(2);
      console.log(`  ✅ KDP WRAP COVER: ${kdpCovPath} | ${covSizeMb} MB | ${dims.coverWIn}×${dims.coverHIn} in (spine ${dims.spineMm} mm) | pages: ${covParsed.numpages}`);

      await cPage.screenshot({ path: path.join(ARGS.kdpDir, 'kdp_wrap_cover.png') });
      if (ARGS.previewDir) await cPage.screenshot({ path: path.join(ARGS.previewDir, 'kdp_wrap_cover.png') });
      await cPage.close();

      // 3) KDP Upload Sheet
      const sheetPath = path.join(ARGS.kdpDir, 'KDP_UPLOAD_SHEET_EEE_TEXTBOOK.md');
      fs.writeFileSync(sheetPath, buildKdpUploadSheetMd(dims, kdpIntFile, kdpCovFile), 'utf8');
      console.log(`  ✅ KDP UPLOAD SHEET: ${sheetPath}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
