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
import {
  CME_META,
  buildCmeQuizSections,
} from './lib/kdp_book_cme.mjs';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
const { selectLessonRetrievalQuestions } = require('./lib/retrieval_selector.cjs');
const { auditKdpCommercialRights } = require('./audit_kdp_commercial_rights.cjs');

const ROOT = path.resolve(process.cwd());
const PUBLIC = path.join(ROOT, 'public');

// =========================================================================
// CLI & UNIT REGISTRY
// =========================================================================
function parseArgs(argv) {
  const args = {
    unit: 'cme_new',
    outDir: path.join('G:\\My Drive\\HistoryStep Exports\\kdp', 'cme_colour_80p_v7'),
    previewDir: null,
    keepHtml: null,
    author: '',
    authorOnFront: false,
  };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--unit=')) args.unit = a.slice(7).trim();
    else if (a.startsWith('--out-dir=')) args.outDir = a.slice(10).trim();
    else if (a.startsWith('--preview-dir=')) args.previewDir = a.slice(14).trim();
    else if (a.startsWith('--keep-html=')) args.keepHtml = a.slice(12).trim();
    else if (a.startsWith('--author=')) args.author = a.slice(9).trim();
    else if (a === '--author-on-front') args.authorOnFront = true;
  }
  return args;
}

const ARGS = parseArgs(process.argv);

const UNIT_REGISTRY = {
  cme_new: {
    cfg: CME_COLOUR_CONFIG,
    meta: CME_META,
    buildQuiz: () => buildCmeQuizSections(ROOT, selectLessonRetrievalQuestions),
  },
};

const UNIT = UNIT_REGISTRY[ARGS.unit];
if (!UNIT) {
  throw new Error(`Unit "${ARGS.unit}" is not registered (available: ${Object.keys(UNIT_REGISTRY).join(', ')}).`);
}

const CFG = UNIT.cfg;
const META = UNIT.meta;
const P = CFG.palette;
const TOTAL_PAGES = 80;
const TRIM_W_IN = 8.5;
const TRIM_H_IN = 11.0;
const PAGE_W_PX = 816;  // 8.5 * 96
const PAGE_H_PX = 1056; // 11.0 * 96
const BLEED_IN = 0.125;
const SPINE_PER_PAGE_IN = 0.002252; // KDP Standard Color white paper

const EXAMINED_TOPICS = CFG.topics.filter((t) => !t.isContextOnly); // 15 examined topics
const CTX_TOPIC = CFG.topics.find((t) => t.isContextOnly); // p. 6

// Precompute exact interleaved Part 1 page numbers (pp. 6–28)
const PART1_SLOTS = [];
{
  let curPg = 6;
  PART1_SLOTS.push({ kind: 'ctx', pgNo: curPg++, topic: CTX_TOPIC });
  for (const t of EXAMINED_TOPICS) {
    PART1_SLOTS.push({ kind: 'topic', pgNo: curPg++, topic: t });
    if (t.mapRef) {
      const m = CFG.atlasMaps.find((am) => am.pageNo === t.mapRef.page);
      if (!m) throw new Error(`Map missing for page ${t.mapRef.page} referenced by ${t.ktCode}`);
      if (m.pageNo !== curPg) throw new Error(`Interleaved map mismatch: ${m.title} expects p.${m.pageNo}, slot is p.${curPg}`);
      PART1_SLOTS.push({ kind: 'map', pgNo: curPg++, map: m });
    }
  }
  if (curPg !== 29) throw new Error(`Expected Part 1 to end at p.28 (next p.29), got p.${curPg}`);
}
const TOPIC_REV_PG = new Map(PART1_SLOTS.filter((s) => s.topic).map((s) => [s.topic.id, s.pgNo]));

// Load SSOT datasets
const rapidRecap = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rapid_recap', `${CFG.unitId}.json`), 'utf8'));
const glossaryRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'glossary', `${CFG.unitId}.json`), 'utf8'));
const mockPresetsAll = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kdp_book_mock_presets.json'), 'utf8'));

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

function md(s) {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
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
  const cacheKey = `${clean}::${maxWidth}x${maxHeight}::d${density}::${isPortrait ? `p_${cropKey}` : 'n'}`;
  if (imgUriCache.has(cacheKey)) {
    return { uri: imgUriCache.get(cacheKey), ratio: imgRatioCache.get(cacheKey) };
  }
  const full = path.join(PUBLIC, clean);
  if (!fs.existsSync(full)) {
    throw new Error(`Image file missing on disk: ${full}`);
  }

  let buf;
  if (full.toLowerCase().endsWith('.svg')) {
    const svg = fs
      .readFileSync(full, 'utf8')
      .replace(/EDEXCEL GCSE HISTORY\s*·\s*PAPER 2 CARTOGRAPHY/gi, 'GCSE HISTORY · CONFLICT IN THE MIDDLE EAST')
      .replace(/Pearson Edexcel\s*/gi, '')
      .replace(/\bEDEXCEL\b/gi, 'GCSE')
      .replace(/\bPEARSON\b/gi, '');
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
    buf = await sharp(full)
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
  const raw = trimClean(answerText, 108);
  const safe = esc(raw);
  if (Array.isArray(keywords) && keywords.length) {
    let out = safe;
    const sorted = [...keywords].map((k) => String(k || '').trim()).filter((k) => k.length >= 2).sort((a, b) => b.length - a.length);
    for (const kw of sorted) {
      const re = new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i');
      if (re.test(out) && !out.includes(`<strong>${kw}</strong>`)) {
        out = out.replace(re, '<strong>$1</strong>');
      }
    }
    return out;
  }
  const hasDateNum = /\b(\d{4}(?:[–-]\d{2,4})?|\d+%|\$?\d+[kmb]?|Res(?:olution|\.)\s*\d+|Areas?\s+[A-C])\b/i;
  if (raw.length <= 36) return `<strong>${safe}</strong>`;
  if (hasDateNum.test(raw)) {
    return safe.replace(/\b(\d{1,2}\s+[A-Z][a-z]+\s+\d{4}|\d{4}(?:[–-]\d{2,4})?|\d+%|\$?\d+[,.]?\d*[kmb]?|Resolution\s+\d+|Res\.\s*\d+|Areas?\s+A(?:,\s*B)?(?:\s*(?:&|and)\s*C)?)\b/g, '<strong>$1</strong>');
  }
  const m = safe.match(/^([^,;:.—–]+?)(?=[,;:.—–]|$)/);
  if (m && m[1].split(/\s+/).length <= 5) return `<strong>${m[1]}</strong>${safe.slice(m[1].length)}`;
  return `<strong>${safe.split(/\s+/).slice(0, 4).join(' ')}</strong> ${safe.split(/\s+/).slice(4).join(' ')}`;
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
}

@page { size: 8.5in 11in; margin: 0; }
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

/* ---- p. 1 TITLE PAGE + OWNERSHIP NAMEPLATE ---- */
.tp-page { justify-content: space-between; }
.tp-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--navy); padding-bottom: 8px; }
.tp-brand { display: inline-flex; align-items: center; gap: 8px; font-family: 'Cinzel', serif; font-size: 20px; font-weight: 900; letter-spacing: 0.15em; color: var(--navy); }
.tp-brand em { font-style: normal; color: var(--gold); }
.tp-pill { font-size: 8.6px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: var(--navy); border: 1.2px solid var(--navy); padding: 4px 10px; border-radius: 2px; }
.tp-head { text-align: center; padding: 12px 8px 6px; }
.tp-eyebrow { font-size: 8.8px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--kt2); margin-bottom: 6px; }
.tp-title { font-family: 'Cinzel', serif; font-size: 37px; font-weight: 900; line-height: 1.07; color: var(--navy); margin-bottom: 4px; }
.tp-years { font-family: 'Cinzel', serif; font-size: 24px; font-weight: 700; color: var(--gold-bright); letter-spacing: 0.09em; margin-bottom: 5px; }
.tp-sub { font-family: 'Inter', sans-serif; font-size: 11.2px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--kt1); }
.tp-by { font-family: 'Lora', serif; font-style: italic; font-size: 13.5px; color: var(--navy); margin-top: 7px; }
.tp-by b { font-style: normal; font-weight: 700; }
.tp-kt-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 6px 0 8px; }
.tp-kt-chip { padding: 7px 6px 4px; text-align: center; border-top: 2px solid var(--c); background: #fff; font-size: 8.8px; line-height: 1.3; color: #334155; }
.tp-kt-chip b { display: block; color: var(--c); font-size: 9.2px; letter-spacing: 0.07em; margin-bottom: 1px; }
.tp-plate { width: 100%; margin: 2px auto 8px; border-top: 3px solid var(--gold-bright); border-bottom: 3px solid var(--gold-bright); line-height: 0; text-align: center; }
.tp-plate img { width: auto; max-width: 100%; height: auto; max-height: 365px; display: block; margin: 0 auto; }
.tp-pillars { display: grid; grid-template-columns: repeat(3, 1fr); background: var(--ivory); border-top: 2px solid var(--gold-bright); border-bottom: 1px solid var(--rule); padding: 10px 0; margin-bottom: 8px; }
.tp-pillars > div { text-align: center; padding: 0 8px; border-right: 1px solid var(--rule); }
.tp-pillars > div:last-child { border-right: none; }
.tp-pillars b { display: block; font-size: 9.8px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--navy); margin-bottom: 2px; }
.tp-pillars span { font-size: 9px; color: var(--muted); }
.tp-owner {
  display: grid; grid-template-columns: 1.15fr 1fr 0.85fr; gap: 14px;
  padding: 10px 14px 12px; background: var(--ivory); border-top: 2px solid var(--navy); border-bottom: 1px solid #cbd5e1; margin-bottom: 8px;
}
.tp-owner-lbl { grid-column: 1 / -1; font-size: 7.8px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--navy); margin-bottom: -4px; }
.tp-owner-field { border-bottom: 1px dotted #64748b; padding-bottom: 2px; height: 22px; font-size: 9px; font-weight: 700; color: var(--muted); display: flex; align-items: flex-end; }
.tp-foot { display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid var(--rule); padding-top: 7px; font-size: 8.8px; color: var(--muted); }
.tp-foot strong { color: var(--navy); letter-spacing: 0.07em; }

/* ---- p. 2 HOW TO USE (v5 unboxed editorial: Lora numerals, hairline rules) ---- */
.p2-body { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; }
.step-cards { display: flex; flex-direction: column; gap: 0; margin: 8px 0 6px; border-top: 2px solid var(--navy); }
.step-card { display: grid; grid-template-columns: 42px 1fr; gap: 14px; align-items: start; padding: 15px 4px; background: #fff; border-bottom: 1px solid #cbd5e1; }
.step-num { font-family: 'Lora', serif; font-size: 32px; font-weight: 700; line-height: 0.92; color: var(--c); padding-top: 2px; }
.step-card h3 { font-family: 'Lora', serif; font-size: 13.5px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
.step-card p { font-size: 10.4px; line-height: 1.48; color: #1e293b; }
.habit-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; margin: 2px 0 6px; }
.habit-card { display: grid; grid-template-columns: 24px 1fr; gap: 10px; align-items: start; background: #fff; border-top: 1.5px solid var(--c); padding: 10px 0 6px; }
.habit-ico { font-family: 'Lora', serif; font-size: 18px; font-weight: 700; line-height: 1; color: var(--c); }
.habit-card h4 { font-family: 'Lora', serif; font-size: 10.8px; font-weight: 700; color: var(--navy); margin-bottom: 3px; }
.habit-card p { font-size: 9.6px; line-height: 1.42; color: #334155; }
.impartial-rules { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 2px 0 6px; }
.imp-pill { background: #fff; border-top: 1.5px solid var(--c); padding: 9px 0 4px; font-size: 9.1px; line-height: 1.42; color: #1e293b; }
.imp-pill b { display: block; color: var(--c); font-size: 8.2px; margin-bottom: 3px; text-transform: uppercase; letter-spacing: 0.08em; }
.imprint-box { border-top: 2px solid var(--navy); padding-top: 10px; font-size: 8.75px; line-height: 1.44; color: #334155; }
.imprint-box p { margin-bottom: 5px; }
.imprint-box b { color: var(--navy); }
.imprint-note-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 6px; padding-top: 6px; border-top: 0.75px solid var(--rule); }

/* ---- p. 3 UNIFIED SINGLE-TABLE CONTENTS & TRACKER ---- */
.toc-tbl { width: 100%; border-collapse: collapse; margin-top: 4px; flex: 1 1 auto; }
.toc-tbl th { background: var(--navy); color: #fff; font-size: 7.8px; letter-spacing: 0.08em; text-transform: uppercase; padding: 6.5px 6px; text-align: left; }
.toc-tbl th.c, .toc-tbl td.c { text-align: center; width: 42px; }
.toc-tbl td { font-size: 9.45px; padding: 6.6px 6px; border-bottom: 0.75px solid #e2e8f0; vertical-align: middle; }
.toc-tbl tr.ctx-row td { background: #f8fafc; color: #334155; font-style: italic; border-bottom: 1px solid #94a3b8; }
.toc-tbl tr.meta-row td { background: #faf7f0; color: #1e293b; font-size: 9.15px; padding: 6.5px 6px; border-bottom: 0.75px solid #e2e8f0; }
.toc-tbl tr.kt-sep td { background: #fff; color: var(--c); font-weight: 800; font-size: 8.2px; letter-spacing: 0.08em; text-transform: uppercase; padding: 7px 6px 4.5px; border-top: 2px solid var(--c); border-bottom: 1px solid var(--b); }
.toc-code { font-weight: 800; color: var(--c); white-space: nowrap; width: 54px; }
.toc-pg { font-weight: 700; color: var(--muted); white-space: nowrap; text-align: center; width: 64px; font-size: 8.8px; }
.ctx-badge { display: inline-block; font-size: 6.8px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #475569; border: 1px solid #94a3b8; padding: 1px 5px; border-radius: 2px; margin-left: 4px; font-style: normal; }
.score-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 6px; }
.score-cell { border-top: 2px solid var(--c, var(--navy)); border-bottom: 1px solid var(--rule); padding: 10px 6px; text-align: center; background: #fff; }
.score-cell span { display: block; font-size: 7.9px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin-bottom: 3px; }
.score-cell b { font-family: 'Lora', serif; font-size: 13px; color: var(--navy); }

/* ---- p. 4 MASTER TIMELINE & p. 5 ROADMAP (v5 unboxed editorial) ---- */
.tl-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 20px; row-gap: 0; flex: 1 1 auto; margin-top: 6px; padding-bottom: 6px; }
.tl-col { display: flex; flex-direction: column; justify-content: space-between; border-top: 1.5px solid var(--navy); }
.tl-ev { display: grid; grid-template-columns: 78px 1fr; gap: 6px; align-items: center; padding: 9px 0 9px 8px; border-left: 2.5px solid var(--c); border-bottom: 0.65px solid #e2e8f0; }
.tl-ev .y { font-size: 9px; font-weight: 800; color: var(--c); white-space: nowrap; }
.tl-ev .e { font-size: 9.35px; line-height: 1.32; color: #1e293b; }
.tl-legend { display: flex; gap: 16px; font-size: 8.5px; font-weight: 700; margin-bottom: 6px; color: #334155; }
.tl-dot { display: inline-block; width: 9px; height: 9px; border-radius: 1.5px; margin-right: 4px; vertical-align: middle; }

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
  font-size: 9.6px; line-height: 1.44; color: #1e293b;
}
.atlas-take b { color: var(--c); text-transform: uppercase; font-size: 8.2px; letter-spacing: 0.08em; margin-right: 5px; }

/* ---- p. 29 TREATIES ---- */
.ref-tbl { width: 100%; border-collapse: collapse; margin-top: 6px; flex: 1 1 auto; }
.ref-tbl th { background: var(--navy); color: #fff; font-size: 8px; letter-spacing: 0.07em; text-transform: uppercase; padding: 8px 7px; text-align: left; }
.ref-tbl td { font-size: 9.4px; line-height: 1.4; padding: 12.5px 7px; border-bottom: 0.75px solid #e2e8f0; vertical-align: middle; color: #1e293b; }
.ref-tbl tr:nth-child(even) td { background: #fafbfd; }
.ref-tbl td.ag { font-weight: 800; border-left: 2.5px solid var(--c, var(--navy)); white-space: nowrap; color: var(--navy); }
.impartial-bar { margin-top: 10px; background: var(--ivory); border-top: 2px solid var(--kt1); border-bottom: 1px solid #cbd5e1; padding: 10px 12px; font-size: 8.9px; line-height: 1.44; color: #1e293b; }

/* ---- pp. 30–31 WHO'S WHO PORTRAITS (v5 unboxed white editorial gallery) ---- */
.ww-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); gap: 14px 18px; flex: 1 1 auto; margin-top: 9px; }
.ww-card { display: grid; grid-template-columns: 114px 1fr; gap: 12px; border-top: 2px solid var(--c); background: #fff; border-bottom: 1px solid #cbd5e1; padding: 10px 0; align-items: center; }
.ww-card img { width: 114px; height: 142px; object-fit: cover; border: 0.75px solid #cbd5e1; display: block; background: #fff; }
.ww-tx .nm { font-family: 'Lora', serif; font-size: 13.8px; font-weight: 700; color: var(--navy); line-height: 1.15; }
.ww-tx .dt { font-size: 7.9px; font-weight: 800; color: var(--c); margin: 3px 0 6px; text-transform: uppercase; letter-spacing: 0.06em; line-height: 1.25; }
.ww-tx ul { list-style: none; }
.ww-tx li { font-size: 9.45px; line-height: 1.4; padding-left: 10px; position: relative; margin-bottom: 4px; color: #1e293b; }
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
.bl-qr svg { width: 52px; height: 52px; display: block; margin: 0 auto 2px; }
.bl-qr span { font-size: 6.9px; font-weight: 800; letter-spacing: 0.05em; color: var(--c); display: block; }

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
.q-stem { font-size: 11.2px; line-height: 1.34; color: #0f172a; margin-bottom: 2px; display: grid; grid-template-columns: 30px 1fr; gap: 4px; align-items: baseline; }
.q-stem b.qn { font-family: 'Lora', serif; color: var(--c); font-size: 11.5px; font-weight: 700; }
.q-ans-line { height: 23px; border-bottom: 0.85px solid #94a3b8; margin-left: 34px; }
.q-ans-line.tall { height: 24.5px; }

/* ---- pp. 70–71 COMPACT 2-PAGE ANSWER KEY (40 ANSWERS / PAGE · v6 bumped legibility) ---- */
.ak2-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; flex: 1 1 auto; min-height: 0; margin-top: 2px; }
.ak2-col { display: flex; flex-direction: column; min-height: 0; border-top: 2px solid var(--c); background: #fff; }
.ak2-hdr { border-bottom: 1px solid var(--b); padding: 5px 2px 4px; margin-bottom: 2px; }
.ak2-hdr b { display: block; font-size: 9.6px; color: var(--c); letter-spacing: 0.06em; text-transform: uppercase; }
.ak2-hdr span { font-size: 7.7px; color: var(--muted); }
.ak2-list { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; }
.ak2-row { display: grid; grid-template-columns: 23px 1fr; gap: 3px; padding: 3.5px 3px; border-bottom: 0.6px solid #e2e8f0; font-size: 9.4px; line-height: 1.27; align-items: baseline; color: #1e293b; }
.ak2-row:nth-child(even) { background: #fafbfd; }
.ak2-row b.n { font-weight: 800; color: var(--c); font-size: 9.3px; }
.ak2-row strong { color: var(--navy); }

/* ---- pp. 72–73 EXAM QUICK-MAP & PRACTICE BANK (v5 unboxed editorial) ---- */
.eqm-card { border-top: 2px solid var(--c); background: #fff; padding: 14px 0 12px; margin-bottom: 10px; border-bottom: 1px solid #cbd5e1; }
.eqm-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px; }
.eqm-top h3 { font-family: 'Lora', serif; font-size: 15.5px; font-weight: 700; color: var(--navy); }
.eqm-top span { font-size: 8.3px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--c); }
.eqm-stem { font-family: 'Lora', serif; font-style: italic; font-size: 10.6px; color: #1e293b; margin-bottom: 7px; }
.eqm-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 16px; font-size: 9.25px; line-height: 1.42; margin-bottom: 8px; }
.eqm-grid b { color: var(--navy); }
.eqm-starters { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 14px; border-top: 0.85px dashed #cbd5e1; padding-top: 8px; font-size: 8.6px; line-height: 1.36; color: #334155; }
.eqm-starters div { background: var(--ivory); padding: 5.5px 9px; }
.eqm-starters b { color: var(--c); }
.caps-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; margin-top: 6px; }
.cap-item { border-top: 1.5px solid #b45309; padding: 8px 0 4px; font-size: 9px; line-height: 1.4; color: #1e293b; }
.cap-item b { display: block; color: #92400e; margin-bottom: 2px; }

.epb-grp { margin-bottom: 16px; }
.epb-gh { font-size: 8.9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--navy); border-top: 2px solid var(--navy); border-bottom: 1px solid #cbd5e1; padding: 6px 0; margin-bottom: 4px; }
.epb-row { display: grid; grid-template-columns: 74px 1fr 44px; gap: 10px; align-items: start; background: #fff; border-bottom: 0.75px solid #e2e8f0; padding: 12px 0; }
.epb-tag { font-size: 8.2px; font-weight: 800; color: var(--c); text-transform: uppercase; letter-spacing: 0.05em; padding-top: 2px; }
.epb-stem { font-family: 'Lora', serif; font-size: 11.4px; line-height: 1.42; color: var(--ink); }
.epb-bul { margin-top: 5px; padding-left: 16px; font-family: 'Inter', sans-serif; font-size: 9.2px; line-height: 1.38; color: #334155; }
.epb-mks { text-align: right; font-size: 9.4px; font-weight: 800; color: var(--navy); padding-top: 2px; }
.epb-chk { display: flex; justify-content: flex-end; gap: 14px; font-size: 8.1px; font-weight: 700; color: var(--muted); margin: 4px 2px 6px; }
.epb-callout { margin-top: auto; border-top: 2px solid var(--gold-bright); background: var(--ivory); padding: 13px 15px; font-size: 9.6px; line-height: 1.46; color: #1e293b; }

/* ---- pp. 74–77 4-PAGE FILLABLE VISUAL KNOWLEDGE ORGANISER TIMELINE + EXAM CLOCK (v6) ---- */
.fto-stack { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 11px; margin-top: 6px; }
.fto-stack.has-clock { gap: 8px; margin-top: 5px; }
.fto-band { border-top: 2.5px solid var(--c); border-bottom: 1px solid #cbd5e1; padding: 8px 0 9px; background: #fff; }
.fto-stack.has-clock .fto-band { padding: 6px 0 7px; }
.fto-bh { display: grid; grid-template-columns: auto 1fr auto; gap: 10px; align-items: baseline; }
.fto-dates { font-size: 8.2px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #fff; background: var(--c); padding: 2px 7px; border-radius: 2px; white-space: nowrap; }
.fto-bh h2 { font-family: 'Lora', serif; font-size: 13.5px; font-weight: 700; color: var(--navy); line-height: 1.15; }
.fto-meta { font-size: 7.8px; font-weight: 700; color: var(--muted); white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
.fto-chain { display: grid; grid-template-columns: 1fr 16px 1fr 16px 1fr; gap: 3px; align-items: stretch; margin-top: 6px; }
.fto-node { background: #fff; border: 0.8px solid #cbd5e1; border-top: 2px solid var(--c); padding: 6px 8px 7px; display: flex; flex-direction: column; }
.fto-tag { font-size: 7.1px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--c); margin-bottom: 2px; }
.fto-prompt { font-size: 8.9px; font-weight: 700; line-height: 1.24; color: var(--navy); }
.fto-cue { font-family: 'Lora', serif; font-style: italic; font-size: 7.8px; line-height: 1.25; color: #475569; margin: 1px 0 3px; }
.fto-line { height: 29px; border-bottom: 0.85px solid #94a3b8; }
.fto-stack.has-clock .fto-line { height: 27px; }
.fto-arr { display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 800; color: var(--c); }
.fto-link-row { margin-top: 6px; display: grid; grid-template-columns: auto 1fr; gap: 9px; align-items: end; }
.fto-link-lbl { font-size: 8px; font-weight: 800; color: var(--c); line-height: 1.25; padding-bottom: 3px; }
.fto-link-line { height: 23px; border-bottom: 0.85px solid #94a3b8; }
.fto-wb { margin-top: 6px; background: var(--ivory); border-left: 3px solid var(--c); padding: 4.5px 8px; font-size: 7.95px; line-height: 1.38; color: #334155; }
.fto-wb b { color: var(--navy); text-transform: uppercase; font-size: 7.3px; letter-spacing: 0.06em; margin-right: 4px; }
.fto-wb .wb-item { white-space: nowrap; }
.fto-wb .wb-sq { display: inline-block; width: 7.5px; height: 7.5px; border: 1px solid var(--c); border-radius: 1px; margin-right: 3px; vertical-align: -1px; background: #fff; }
.fto-clock { flex: 0 0 auto; margin-top: 7px; border-top: 2px solid var(--navy); padding-top: 6px; }
.fto-clock-hdr { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px; }
.fto-clock-hdr b { font-size: 8.6px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--navy); }
.fto-clock-hdr span { font-family: 'Lora', serif; font-style: italic; font-size: 7.9px; color: var(--muted); }
.fto-clk-bar { display: flex; height: 21px; border-radius: 3px; overflow: hidden; font-size: 7.3px; font-weight: 800; color: #fff; text-align: center; line-height: 21px; margin-bottom: 5px; }
.fto-clk-grid { display: grid; grid-template-columns: 1fr 1.25fr 1.35fr 1.45fr 1fr; gap: 7px; }
.fto-clk-cell { border-top: 1.5px solid var(--c, var(--navy)); padding-top: 3px; font-size: 7.4px; line-height: 1.28; color: #334155; }
.fto-clk-cell b { display: block; color: var(--navy); font-size: 7.6px; margin-bottom: 1px; }

/* ---- p. 78 1-PAGE 2-COLUMN PROVENANCE REGISTER ---- */
.prov2-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; flex: 1 1 auto; margin-top: 5px; }
.prov2-tbl { width: 100%; border-collapse: collapse; font-size: 7px; }
.prov2-tbl th { text-align: left; background: var(--navy); color: #fff; padding: 4.5px 4px; font-size: 6.6px; letter-spacing: 0.04em; text-transform: uppercase; }
.prov2-tbl td { padding: 5.5px 4px; border-bottom: 0.55px solid #cbd5e1; vertical-align: top; line-height: 1.26; color: #1e293b; }
.prov2-tbl tr:nth-child(even) td { background: #fafbfd; }
.prov2-tbl td.pp { white-space: nowrap; font-weight: 800; color: var(--navy); width: 28px; }

/* ---- p. 79 HUB & p. 80 COMMAND WORDS + EDITION DETAILS (v5 unboxed editorial) ---- */
.hub-hero { display: grid; grid-template-columns: 112px 1fr; gap: 18px; align-items: center; background: var(--navy); color: #fff; padding: 22px 24px; border-bottom: 3px solid var(--gold-bright); margin-bottom: 20px; }
.hub-qr { background: #fff; padding: 6px; width: 106px; height: 106px; }
.hub-qr svg { width: 100%; height: 100%; display: block; }
.hub-hero h2 { font-family: 'Lora', serif; font-size: 20px; font-weight: 700; margin-bottom: 5px; }
.hub-hero p { font-family: 'Lora', serif; font-size: 11.2px; line-height: 1.46; color: #e2e8f0; }
.hub-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-bottom: 20px; }
.hub-card { border-top: 2px solid var(--c); background: #fff; padding: 14px 0; border-bottom: 1px solid #cbd5e1; }
.hub-card h3 { font-family: 'Lora', serif; font-size: 13px; font-weight: 700; color: var(--navy); margin-bottom: 5px; }
.hub-card p { font-size: 9.5px; line-height: 1.44; color: #334155; }
.eco-box { background: var(--ivory); border-top: 2px solid var(--gold-bright); padding: 16px 18px; margin-bottom: 18px; }
.eco-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 8px; font-size: 9.5px; line-height: 1.44; }
.eco-grid div { border-top: 1.5px solid var(--c); padding-top: 7px; }
.eco-grid b { display: block; font-family: 'Lora', serif; color: var(--navy); margin-bottom: 2px; font-size: 10.2px; }

.cw-grid { display: flex; flex-direction: column; gap: 0; margin: 10px 0 12px; border-top: 2px solid var(--navy); }
.cw-card { display: grid; grid-template-columns: 130px 1fr; gap: 14px; background: #fff; padding: 26px 0; border-bottom: 1px solid #cbd5e1; align-items: center; }
.cw-badge { font-family: 'Lora', serif; font-size: 15.5px; font-weight: 700; color: var(--c); }
.cw-badge small { display: block; font-family: 'Inter', sans-serif; font-size: 8px; font-weight: 700; color: var(--muted); margin-top: 3px; text-transform: uppercase; letter-spacing: 0.05em; }
.cw-card p { font-size: 9.9px; line-height: 1.46; color: #1e293b; }
`;

// =========================================================================
// PAGE RENDERERS (EXACT 80 PAGES)
// =========================================================================
function wrapDoc(bodyHtml) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${bodyHtml}</body></html>`;
}

const stepLogoSvg = (size = 22, primary = '#F6CF78', secondary = '#FFFFFF') => `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block;flex:0 0 auto;"><rect x="2" y="19" width="24" height="5" rx="1" fill="${secondary}" fill-opacity="0.92"/><rect x="8" y="12" width="18" height="5" rx="1" fill="${primary}"/><rect x="14" y="5" width="12" height="5" rx="1" fill="${primary}"/><rect x="2" y="5" width="9" height="5" rx="1" fill="${secondary}" fill-opacity="0.28"/><rect x="2" y="12" width="3" height="5" rx="1" fill="${secondary}" fill-opacity="0.28"/></svg>`;

const audioSealHtml = (navyHex = '#112038', goldHex = '#F2C15A', sizeMm = '43mm') => `
<div class="hs-audio-seal" style="width:${sizeMm};height:${sizeMm};background:${goldHex};border:2.4pt solid ${navyHex};box-shadow:0 6px 18px rgba(0,0,0,0.34),inset 0 0 0 4px ${goldHex},inset 0 0 0 5.4px rgba(17,32,56,0.52);transform:rotate(-6deg);">
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${navyHex}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin-bottom:2px;">
    <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/>
    <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
  </svg>
  <span class="has-big" style="font-size:9.3pt;color:${navyHex};">AUDIO INCLUDED</span>
  <span class="has-top" style="font-size:7pt;color:${navyHex};">ON EVERY TOPIC</span>
  <span class="has-pill" style="font-size:5.8pt;background:${navyHex};color:#FFFFFF;">SCAN QR TO LISTEN</span>
  <span class="has-sub" style="font-size:6pt;color:${navyHex};">NO APP NEEDED</span>
</div>`;

async function renderPage1Title() {
  const { uri } = await loadImageUri(CFG.coverImage, { maxWidth: 2600, maxHeight: 1800, quality: 92, pageNo: 1, role: 'Title Page Plate' });
  const eraChips = (CFG.coverEras || [
    ['1945–1963', 'Post-War Era & 1956'],
    ['1964–1973', '1967 & 1973 Wars'],
    ['1974–1995', 'Peace Talks to 1995'],
  ]).map(([dates, lbl], idx) => `<div class="tp-kt-chip" style="--c:var(--kt${idx + 1});"><b>${esc(dates)}</b>${esc(lbl)}</div>`).join('');
  return `
  <section class="page recto tp-page" data-page="1" data-kind="title">
    <div class="tp-top">
      <div class="tp-brand">${stepLogoSvg(20, P.goldBright, P.navy)}<span>HISTORY<em>STEP</em></span></div>
      <div class="tp-pill">${esc(CFG.boardPill)}</div>
    </div>
    <div class="tp-head">
      <div class="tp-eyebrow">${esc(CFG.boardEyebrow)}</div>
      <h1 class="tp-title">${balancedTitleHtml(CFG.coverTitle)}</h1>
      <div class="tp-years">${esc(CFG.coverYears)}</div>
      <div class="tp-sub">${esc(CFG.coverStrap)}</div>
      ${ARGS.author ? `<div class="tp-by">By <b>${esc(ARGS.author)}</b></div>` : ''}
    </div>
    <div class="tp-kt-row">${eraChips}</div>
    <div class="tp-plate"><img src="${uri}" alt="${esc(CFG.frontCoverCaption)}"></div>
    <div class="tp-pillars">
      <div><b>Part 1 · Full Colour</b><span>15 Visual Pages + 7 Full Maps</span></div>
      <div><b>Part 2 · Write-In Recall</b><span>15 Recall Spreads + Audio QRs</span></div>
      <div><b>Part 3 · Retrieval</b><span>80 Quiz Qs + 4p Timeline</span></div>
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

function renderPage2CopyrightMethod() {
  const c = runningChrome(2, '<b>How to Use This Book</b>', 'Method &amp; Imprint');
  return `
  <section class="page verso" data-page="2" data-kind="copyright">
    ${c.hdr}
    <div class="p2-body">
      <div>
        <div class="kicker" style="--c:var(--kt1);">One Simple Routine · Write or Speak Aloud</div>
        <h1 class="h-serif" style="font-size:21.5px;margin-bottom:4px;">Three Steps That Lock Facts Into Memory</h1>
        <p class="p-sub">Everything sits in one clear sequence with zero filler: revise visually alongside full-page maps, practise active recall on facing spreads (a method often called &lsquo;blurting&rsquo; in schools), and test yourself with 80 rapid questions.</p>
      </div>

      <div class="step-cards">
        <div class="step-card" style="--c:var(--kt1);--w:var(--kt1-w);--b:var(--kt1-b);">
          <div class="step-num">1</div>
          <div>
            <h3>Part 1 — Visual Pages &amp; Interleaved Full-Page Maps (Pages 6–31)</h3>
            <p>Skim the <b>1915–39 Background Context</b> page (p. 6, not examined directly), then work through all <b>15 examined colour topic pages</b> with uncropped archival photos, balanced perspectives, enriched Key Terms, and <b>7 giant full-page Atlas maps placed right beside their notes</b>. Finish with 14 Treaties (p. 29) and Who&rsquo;s Who (pp. 30–31).</p>
          </div>
        </div>
        <div class="step-card" style="--c:var(--kt2);--w:var(--kt2-w);--b:var(--kt2-b);">
          <div class="step-num">2</div>
          <div>
            <h3>Part 2 — 15 Facing Active Recall Spreads (Pages 32–61)</h3>
            <p>Every spread pairs a <b>Left-Hand 1-Min Recall Key</b> with a matching <b>Right-Hand 1-Min Recall Sheet</b>. Cover the left page (or fold it back), write 3 facts per pillar on the spacious 8.5&nbsp;mm lines — OR scan the top-right <b>1-MIN AUDIO QR</b> and <b>say them out loud</b> — then uncover immediately to check and fix every gap in <b>green pen</b>.</p>
          </div>
        </div>
        <div class="step-card" style="--c:var(--kt3);--w:var(--kt3-w);--b:var(--kt3-b);">
          <div class="step-num">3</div>
          <div>
            <h3>Part 3 — 80 Quiz Qs, Exam Bank &amp; Fillable Timeline (Pages 62–77)</h3>
            <p>Test all <b>80 Quick-Fire Retrieval Questions</b> (KT 1–3 plus a Synoptic Mixed Challenge, pp. 62–69), mark fast with the compact 2-page Answer Key (pp. 70–71), practise the <b>9 Paper 2P Knowledge Stems</b> (p. 73), and complete the <b>4-page Fillable Visual Knowledge Organiser Timeline</b> (pp. 74–77, with the 55-minute Paper 2P Exam Clock).</p>
          </div>
        </div>
      </div>

      <div>
        <div class="sec-band" style="--c:var(--navy);"><span>Four Proven Habits That Double Retention</span><small>Use these every week</small></div>
        <div class="habit-grid">
          <div class="habit-card" style="--c:var(--kt1);--w:var(--kt1-w);--b:var(--kt1-b);">
            <div class="habit-ico">1</div>
            <div><h4>12–15 Min Focused Bursts</h4><p>One Part 1 visual page + one facing Recall spread beats passive re-reading for an hour. Two topics a week locks in dates and links.</p></div>
          </div>
          <div class="habit-card" style="--c:var(--kt2);--w:var(--kt2-w);--b:var(--kt2-b);">
            <div class="habit-ico">2</div>
            <div><h4>Write Links, Not Just Dates</h4><p>Isolated dates earn few marks alone. Practise every &ldquo;This led to&hellip;&rdquo; column so cause and consequence stay connected.</p></div>
          </div>
          <div class="habit-card" style="--c:var(--kt3);--w:var(--kt3-w);--b:var(--kt3-b);">
            <div class="habit-ico">3</div>
            <div><h4>Reuse Clean With Audio QRs</h4><p>Recall <i>out loud</i> using the QR codes (or write in your exercise book) to keep blank sheets ready for a sibling or class reuse.</p></div>
          </div>
          <div class="habit-card" style="--c:var(--gold);--w:var(--gold-wash);--b:#fcd34d;">
            <div class="habit-ico">4</div>
            <div><h4>Cover, Check &amp; Re-Test</h4><p>Write your top missed fact in the bottom box on each Recall sheet and revisit that single spread 3 days later until recalled cold.</p></div>
          </div>
        </div>
      </div>

      <div>
        <div class="sec-band" style="--c:var(--kt1);margin-top:4px;"><span>Three Golden Rules for Calm, Impartial GCSE Writing</span></div>
        <div class="impartial-rules">
          <div class="imp-pill" style="--c:var(--kt1);"><b>1. Name Exact Actors</b>Say <i>Irgun</i>, <i>Nasser&rsquo;s govt</i>, <i>Likud</i>, <i>PFLP</i>, or <i>Hamas</i> &mdash; never &ldquo;all Arabs&rdquo; or &ldquo;all Israelis&rdquo;.</div>
          <div class="imp-pill" style="--c:var(--kt2);"><b>2. Attribute Both Views</b>Explain <i>why</i> perspectives differed (e.g. <i>War of Independence / al-Nakba</i>) without taking sides.</div>
          <div class="imp-pill" style="--c:var(--kt3);"><b>3. Strictly 1945–1995</b>Exam questions start in 1945 and stop at Oslo II / Rabin&rsquo;s death (Nov 1995). Skip current news.</div>
        </div>
      </div>

      <div class="imprint-box">
        <p><b>Published by HistoryStep</b> (historystep.co.uk &middot; contact@historystep.co.uk). First Full-Colour Edition, 2027. Edition ID: <b>${esc(CFG.editionId)}</b>. Format: 8.5 &times; 11 in (215.9 &times; 279.4 mm), Standard Color, 80 pages.</p>
        <p><b>Independent Publication Notice (UK TMA 1994 s.11(2)(c)):</b> Aligned to Pearson Edexcel GCSE (9–1) History Paper 2 Period Study, Option P5 (1HI0/P5), 2026+ revised specification (55 mins, 32 marks, split Q1a/b 4+4m, 0 SPaG). Independent study guide; not endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.</p>
        <p><b>Statutory Impartiality Notice:</b> Written in strict compliance with Sections 406 and 407 of the Education Act 1996 and DfE <i>Political impartiality in schools</i> guidance (updated March 2025). Israeli, Palestinian, Arab state, British, US, and UN perspectives are presented factually and calmly.</p>
        <div class="imprint-note-row">
          <div><b>Commercial Asset Clearance:</b> Every photo, portrait, and GIS map is commercially cleared (PD, US Gov 17 U.S.C. &sect;105, UK Crown PD, CC0, CC BY 4.0, or HistoryStep Natural Earth IP &mdash; zero AI artwork, zero external raster maps). Credits on <b>p. 78</b>.</div>
          <div><b>Companion Rights:</b> &copy; 2027 HistoryStep. All original text, layouts, quizzes, and GIS cartography reserved. School enquiries: contact@historystep.co.uk. Printed via Amazon KDP.</div>
        </div>
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

function renderPage3Contents() {
  const c = runningChrome(3, '<b>Contents &amp; Mastery Tracker</b>', 'Complete Book Map');

  const metaTop = `
    <tr class="meta-row"><td class="toc-code" style="--c:var(--navy);">INTRO</td><td>Master Timeline (1915–1995) &amp; 3-Key-Topic Coverage Roadmap</td><td class="toc-pg">pp. 4–5</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="ctx-row"><td class="toc-code" style="--c:#475569;">CTX</td><td>${esc(CTX_TOPIC.title)} <span class="ctx-badge">Background Only &middot; Not Examined</span></td><td class="toc-pg">p. 6</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:#64748b;"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>`;

  let lastKt = 0;
  const topicRows = EXAMINED_TOPICS.map((t, i) => {
    const k = P.kt[t.ktNum];
    const sep = t.ktNum !== lastKt
      ? `<tr class="kt-sep" style="--c:${k.main};--w:${k.wash};--b:${k.border};"><td colspan="7">${esc(k.title)}</td></tr>`
      : '';
    lastKt = t.ktNum;
    const revP = TOPIC_REV_PG.get(t.id);
    const blL = 32 + i * 2;
    const blR = blL + 1;
    return `${sep}<tr>
      <td class="toc-code" style="--c:${k.main};">${esc(t.ktCode)}</td>
      <td>${esc(t.title)}${t.mapRef ? ` <span style="font-size:7.6px;color:${k.main};font-weight:700;">(Map p. ${t.mapRef.page})</span>` : ''}</td>
      <td class="toc-pg">p. ${revP}</td>
      <td class="toc-pg">pp. ${blL}–${blR}</td>
      <td class="c" style="--c:${k.main};"><span class="chk-sq"></span></td>
      <td class="c" style="--c:${k.main};"><span class="chk-sq"></span></td>
      <td class="c" style="--c:${k.main};"><span class="chk-sq"></span></td>
    </tr>`;
  }).join('');

  const metaBot = `
    <tr class="kt-sep" style="--c:var(--navy);--w:#f1f5f9;--b:#cbd5e1;"><td colspan="7">Reference, Quizzes, Exam Skills &amp; Visual Knowledge Organiser</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--navy);">REF</td><td>14 Essential Treaties (p. 29) &amp; Colour Who&rsquo;s Who — 16 Leaders (pp. 30–31)</td><td class="toc-pg">pp. 29–31</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--navy);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt3);">QUIZ</td><td>80 Quick-Fire Retrieval Qs (pp. 62–69) &amp; Compact Answer Key (pp. 70–71)</td><td class="toc-pg">pp. 62–71</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c" style="--c:var(--kt3);"><span class="chk-sq"></span></td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--gold);">EXAM</td><td>Paper 2P Quick-Map (p. 72) &amp; 9 Exercise-Book Exam Stems (p. 73)</td><td class="toc-pg">pp. 72–73</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--gold);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt1);">ORG 1</td><td>Fillable Visual Knowledge Organiser Timeline: 1945–67 (KT 1–2A)</td><td class="toc-pg">pp. 74–75</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--kt1);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:var(--kt2);">ORG 2</td><td>Fillable Visual Knowledge Organiser Timeline: 1968–95 (KT 2B–3) + Exam Clock</td><td class="toc-pg">pp. 76–77</td><td class="toc-pg">&mdash;</td><td class="c" style="--c:var(--kt2);"><span class="chk-sq"></span></td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>
    <tr class="meta-row"><td class="toc-code" style="--c:#475569;">BACK</td><td>Picture Credits (p. 78) &middot; Free Audio Hub (p. 79) &middot; Command Words &amp; Details (p. 80)</td><td class="toc-pg">pp. 78–80</td><td class="toc-pg">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td><td class="c">&mdash;</td></tr>`;

  return `
  <section class="page recto" data-page="3" data-kind="contents">
    ${c.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--navy);">Single Unified Contents &amp; Mastery Tracker</div>
      <h1 class="h-serif" style="font-size:19.5px;margin-bottom:2px;">Complete Book Map (1945–1995)</h1>
      <p style="font-size:8.9px;color:var(--muted);margin-bottom:4px;"><b>CTX (p. 6)</b> is background context only (no exam Qs). Tick off every stage as you go: <b>Rev</b> = Part 1 &middot; <b>Recall</b> = Facing Spread &middot; <b>Quiz</b> = Part 3.</p>

      <table class="toc-tbl">
        <thead>
          <tr><th>Code</th><th>Section / Topic</th><th style="text-align:center;">Pages</th><th style="text-align:center;">Spread</th><th class="c">Rev</th><th class="c">Recall</th><th class="c">Quiz</th></tr>
        </thead>
        <tbody>${metaTop}${topicRows}${metaBot}</tbody>
      </table>

      <div class="sec-band" style="--c:var(--gold);margin-top:8px;"><span>My 80-Question Quiz Scoreboard</span><small>Log scores from pp. 62–69 (mark fast on pp. 70–71)</small></div>
      <div class="score-grid-4">
        <div class="score-cell" style="--c:var(--kt1);"><span>KT 1 (pp. 62–63)</span><b>___ / 20</b></div>
        <div class="score-cell" style="--c:var(--kt2);"><span>KT 2 (pp. 64–65)</span><b>___ / 20</b></div>
        <div class="score-cell" style="--c:var(--kt3);"><span>KT 3 (pp. 66–67)</span><b>___ / 20</b></div>
        <div class="score-cell" style="--c:var(--navy);"><span>Mixed (pp. 68–69)</span><b>___ / 20</b></div>
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

function renderPage4Timeline() {
  const c = runningChrome(4, '<b>Master Timeline (1915–1995)</b>', 'Whole Course Overview');
  const ktOfYr = (d) => {
    const yr = parseInt(String(d).match(/\d{4}/)[0], 10);
    return yr <= 1963 ? 1 : yr <= 1973 ? 2 : 3;
  };
  const half = Math.ceil(CFG.timeline.length / 2);
  const renderCol = (arr) => arr.map(([y, e]) => {
    const k = P.kt[ktOfYr(y)];
    return `<div class="tl-ev" style="--c:${k.main};"><span class="y">${esc(y)}</span><span class="e">${esc(e)}</span></div>`;
  }).join('');
  return `
  <section class="page verso" data-page="4" data-kind="timeline">
    ${c.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--navy);">Chronological Spine · Background to Oslo II</div>
      <h1 class="h-serif" style="font-size:20px;margin-bottom:5px;">Master Timeline, 1915–1995</h1>
      <div class="tl-legend">
        <span><span class="tl-dot" style="background:var(--kt1);"></span>KT 1 · 1945–63 (incl. 1915–39 context)</span>
        <span><span class="tl-dot" style="background:var(--kt2);"></span>KT 2 · 1964–73</span>
        <span><span class="tl-dot" style="background:var(--kt3);"></span>KT 3 · 1974–95</span>
      </div>
      <div class="tl-grid">
        <div class="tl-col">${renderCol(CFG.timeline.slice(0, half))}</div>
        <div class="tl-col">${renderCol(CFG.timeline.slice(half))}</div>
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

function renderPage5Roadmap() {
  const c = runningChrome(5, '<b>50-Year Big Picture</b>', '3 Key Topics &amp; Coverage Grid');
  const cards = [1, 2, 3].map((n) => {
    const k = P.kt[n];
    return `
    <div class="rm-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="rm-id">KT ${n}<small>${esc(k.dates)}</small></div>
      <div class="rm-body">
        <h3>${esc(k.title.replace(/^Key Topic \d+\s*·\s*/, ''))}</h3>
        <div class="rm-two">
          <div><span class="lbl">Key Turning Points</span>${esc(k.turningPoint)}</div>
          <div><span class="lbl">Persisting Tensions</span>${esc(k.continuity)}</div>
        </div>
      </div>
    </div>`;
  }).join('');

  const specCols = CFG.specCoverage.map((grp) => {
    const k = P.kt[grp.ktNum];
    return `
    <div class="spec-col" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="spec-col-h">KT ${grp.ktNum} &middot; ${esc(k.dates)}</div>
      ${grp.items.map((it) => `
        <div class="spec-sub">
          <b>${esc(it.code)} &middot; ${esc(it.title).replace(/(\(\d{4}[–-]\d{2,4}\))/g, '<span style="white-space:nowrap;">$1</span>')}</b>
          ${esc(it.summary)}
          <span class="pg">Revise ${esc(it.revPages)} &middot; Recall ${esc(it.blurtPages)}</span>
        </div>`).join('')}
    </div>`;
  }).join('');

  return `
  <section class="page recto" data-page="5" data-kind="roadmap">
    ${c.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--gold);">Whole-Course Advance Organiser</div>
      <h1 class="h-serif" style="font-size:21px;margin-bottom:3px;">50-Year Big Picture: 3 Key Topics Roadmap</h1>
      <p class="p-sub">Exam questions cover strictly 1945–1995 (use p. 6 as brief Mandate background only). Every topic maps cleanly to all 9 Paper 2P sub-topics.</p>

      <div class="rm-wrap">
        <div class="rm-list">${cards}</div>

        <div class="sec-band" style="--c:var(--navy);margin:2px 0 0;"><span>Complete 9-Subtopic Coverage Grid</span><small>Independent wording aligned to Edexcel 1HI0/P5 (2026+)</small></div>
        <div class="spec-grid-3">${specCols}</div>

        <div class="p2-bar">
          <div><b>PAPER 2P AT A GLANCE (2026+):</b> 55 mins &middot; 32 marks &middot; 20% of GCSE &middot; <b>Zero Sources</b> &middot; <b>Zero SPaG</b></div>
          <div>Q1a/b (4+4m) &middot; Q2 (8m) &middot; Q3 (2&times;8m)</div>
        </div>
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

// Helper for CTX (p. 6) and 15 Examined Visual Revision Pages (interleaved w/ 7 Full-Page Maps!)
// v5 EDITORIAL LAYOUT: unboxed masthead + enquiry standfirst, flow ribbon, auto-balanced 2-column body
// (3 movable sidebar blocks), and a full-width "Competing Perspectives + Verdict" band at natural height.
function splitSectionHeading(h) {
  const m = String(h || '').match(/^\s*(\d+)\s*·\s*(.+?)\s+—\s+(.+)$/);
  if (!m) return `<span class="t">${esc(h)}</span>`;
  return `<span class="n">${esc(m[1])}</span><span class="d">${esc(m[2])}</span><span class="t">${esc(m[3])}</span>`;
}

async function renderVisualTopicPage(t, pgNo, opts = {}) {
  const isCtx = Boolean(opts.isCtx);
  const blurtL = opts.blurtL || null;
  const blurtR = blurtL ? blurtL + 1 : null;
  const recap = rapidRecap.lessons.find((l) => l.id === t.id);
  if (!recap) throw new Error(`Missing rapid_recap entry for topic id="${t.id}"`);
  const povLabels = CFG.perspectiveLabels?.[t.id];
  if (!Array.isArray(povLabels) || povLabels.length !== 2) throw new Error(`Missing perspectiveLabels for topic id="${t.id}"`);
  const k = isCtx
    ? { main: '#475569', wash: '#f1f5f9', border: '#cbd5e1', title: 'Background Reading · Before the Examined Course' }
    : P.kt[t.ktNum];
  const sideCls = sideClsOf(pgNo);

  const flowCols = t.flow.map(() => '1fr').join(' 18px ');
  const flowHtml = t.flow.map((f, i) => `${i ? '<div class="vf-ar">&rarr;</div>' : ''}<div class="vf-st"><div class="k">${esc(f.k)}</div><div class="t">${md(f.t)}</div></div>`).join('');
  const secsHtml = t.sections.map((s) => `<div class="vr-sec"><h2>${splitSectionHeading(s.h)}</h2><ul>${s.b.map((b) => `<li>${md(b)}</li>`).join('')}</ul></div>`).join('');

  // 3 movable sidebar blocks — the in-browser balancer places each in whichever column leaves the least whitespace.
  const sigHtml = `<div class="vb vb-sig" data-mv="sig"><div class="vb-lbl">Why It Matters &middot; Links</div><ul>${t.sig.map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>`;
  const figsHtml = `<div class="vb vb-figs" data-mv="figs"><div class="vb-lbl">Key Figures</div><div class="vb-dl">${t.figures.map(([n, r]) => `<div><b>${esc(n)}</b> &mdash; ${esc(r)}</div>`).join('')}</div></div>`;
  const termsHtml = `<div class="vb vb-terms" data-mv="terms"><div class="vb-lbl">Key Terms</div><div class="vb-dl">${t.terms.map(([tm, d]) => `<div><b>${esc(tm)}:</b> ${esc(d)}</div>`).join('')}</div></div>`;

  // 1 UNCROPPED HERO PHOTO — ZERO object-fit: cover!
  const hero = t.imgs[0];
  const { uri, ratio } = await loadImageUri(hero.src, { maxWidth: 1000, maxHeight: 1100, pageNo: pgNo, role: `${t.ktCode} Hero Visual` });
  const isTall = ratio > 1.05;
  const heroHtml = `<figure class="vr-fig">
    <div class="im-box"><img class="${isTall ? 'hero-tall' : 'hero-wide'}" src="${uri}" alt="${esc(stripTags(hero.cap))}"></div>
    <figcaption>${md(hero.cap)}</figcaption>
  </figure>`;

  const statsHtml = `<div class="vr-stats">${t.stats.map(([v, lb]) => `<div class="vr-stat"><div class="v">${esc(v)}</div><div class="l">${esc(lb)}</div></div>`).join('')}</div>`;

  const mapLinkHtml = t.mapRef
    ? `<div class="vr-maplink"><span class="ml-k">Full-page map</span><span class="ml-p">${t.mapRef.page === pgNo + 1 && pgNo % 2 === 0 ? 'Opposite page' : 'Next page'} &rarr; p. ${t.mapRef.page}</span><span class="ml-t">${esc(t.mapRef.label)}</span></div>`
    : '';

  const jd = recap.judgement || {};
  const bandHtml = `<section class="vj">
    <div class="vj-head"><b>Competing Perspectives</b><span>Two readings of the same events &mdash; weigh both before you judge</span></div>
    <div class="vj-col a"><h4>${esc(povLabels[0])}</h4><ul>${t.pov[0].map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>
    <div class="vj-col b"><h4>${esc(povLabels[1])}</h4><ul>${t.pov[1].map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>
    <div class="vj-v">
      <div class="vv-k">&#9733; ${esc(jd.badge || 'Verdict')}</div>
      <div class="vv-h">${esc(jd.headline || recap.hookQuestion)}</div>
      ${jd.sub ? `<div class="vv-s">${esc(jd.sub)}</div>` : ''}
      ${jd.counter ? `<div class="vv-c"><b>Or argue:</b> ${esc(jd.counter)}</div>` : ''}
    </div>
  </section>`;

  let ctxBannerHtml = '';
  if (isCtx) {
    const ctxQr = await makeQrSvg(`https://historystep.co.uk/${CFG.slug}/?recap=${encodeURIComponent(t.id)}`, P.navy, `ctx-${t.id}`);
    ctxBannerHtml = `<div class="ctx-banner">
      <div>
        <b>Background Context Only &mdash; Not Examined Directly</b>
        <span>Edexcel Paper 2P exam questions start in <b>1945</b>. Read this page once to understand why Jewish and Arab claims collided before 1945 &mdash; there is no separate recall spread for 1915–39.</span>
      </div>
      <div class="ctx-qr">${ctxQr}<small>AUDIO QR</small></div>
    </div>`;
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
      <span>${isCtx ? 'Background Context (1915–1939)' : `Part 1 Visual Revision &middot; ${esc(t.ktCode)}`}</span>
      <span class="rf-link">${isCtx ? 'Examined course starts on p. 7 &rarr;' : `Recall spread: pp. ${blurtL}–${blurtR} &rarr;`}</span>
      <span class="rf-pg">Page ${pgNo} of ${TOTAL_PAGES}</span>
    </footer>
  </section>`;
}

async function renderAtlasMapPage(m, pgNo) {
  const k = P.kt[m.ktNum];
  const isFacing = pgNo % 2 === 1 && m.backPg === pgNo - 1;
  const c = runningChrome(
    pgNo,
    `<b style="color:${k.main};">${esc(m.badge)}</b> &middot; ${isFacing ? 'Companion Spread' : 'Part 1 Atlas'}`,
    `&larr; Notes: ${esc(m.backLabel)}`,
    k.main,
  );
  const { uri } = await loadImageUri(m.src, {
    maxWidth: 1600,
    maxHeight: 1900,
    density: 260,
    pageNo: pgNo,
    role: `Atlas Map ${m.num}: ${m.title}`,
  });
  return `
  <section class="page ${c.sideCls}" data-page="${pgNo}" data-kind="atlas-map" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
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
      const blurtL = 32 + examIdx * 2;
      examIdx++;
      pages.push(await renderVisualTopicPage(slot.topic, slot.pgNo, { blurtL }));
    } else {
      pages.push(await renderAtlasMapPage(slot.map, slot.pgNo));
    }
  }
  return pages;
}

function renderPage29Treaties() {
  const c = runningChrome(29, '<b>Key Treaties &amp; Resolutions</b>', '1917–1995 Reference');
  const rows = CFG.treaties.map(([a, d, what, res, ktNum]) => {
    const k = P.kt[ktNum];
    return `<tr>
      <td class="ag" style="--c:${k.main};">${esc(a)}</td>
      <td style="white-space:nowrap;font-weight:700;color:${k.main};">${esc(d)}</td>
      <td>${esc(what)}</td>
      <td>${esc(res)}</td>
    </tr>`;
  }).join('');
  return `
  <section class="page recto" data-page="29" data-kind="treaties">
    ${c.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--navy);">Whole-Course Diplomatic Reference</div>
      <h1 class="h-serif" style="font-size:19.5px;margin-bottom:3px;">14 Essential Agreements, Treaties &amp; UN Resolutions</h1>
      <p class="p-sub" style="margin-bottom:6px;">Quote exact resolution numbers and years in Paper 2P answers to move straight into Grade 7–9 precision.</p>
      <table class="ref-tbl">
        <thead><tr><th style="width:22%;">Agreement</th><th style="width:13%;">Date</th><th style="width:33%;">What It Decided</th><th>Historical Consequence</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="impartial-bar" style="margin-top:auto;">
        <b>EXAM MEMORY HOOK — DON&rsquo;T MIX THESE UP:</b>
        <b>UN Res. 181 (1947)</b> = Partition plan (56% / 43%). &nbsp;&middot;&nbsp;
        <b>UN Res. 194 (1948)</b> = Refugee return / compensation. &nbsp;&middot;&nbsp;
        <b>UN Res. 242 (1967)</b> = &ldquo;Land for peace&rdquo; (omits &ldquo;the&rdquo;). &nbsp;&middot;&nbsp;
        <b>UN Res. 338 (1973)</b> = Yom Kippur ceasefire &amp; implement 242.
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

async function renderWhosWhoPages() {
  const pages = [];
  for (let pIdx = 0; pIdx < 2; pIdx++) {
    const pgNo = 30 + pIdx;
    const list = CFG.whosWhoPortraits.slice(pIdx * 8, pIdx * 8 + 8);
    const c = runningChrome(pgNo, '<b>Colour Who&rsquo;s Who Portrait Gallery</b>', pIdx === 0 ? 'KT 1–2 Key Figures (1–8)' : 'KT 2–3 Key Figures (9–16)');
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
    pages.push(`
    <section class="page ${c.sideCls}" data-page="${pgNo}" data-kind="whos-who-${pIdx + 1}">
      ${c.hdr}
      <div class="page-body">
        <div class="kicker" style="--c:var(--gold);">16 Key Individuals Across 1945–1995</div>
        <h1 class="h-serif" style="font-size:19px;margin-bottom:2px;">${pIdx === 0 ? 'Who&rsquo;s Who: Mandate, Statehood &amp; Wars (1945–73)' : 'Who&rsquo;s Who: Diplomacy, Critique &amp; Oslo (1969–95)'}</h1>
        <p style="font-size:9px;color:var(--muted);">Cover the bullet points beneath each portrait to test yourself aloud before attempting Part 3 quizzes.</p>
        <div class="ww-grid">${cards.join('')}</div>
      </div>
      ${c.ftr}
    </section>`);
  }
  return pages;
}

function lensPromptFor(lens) {
  if (lens === 'narrative') return { colR: 'LINK → WHAT IT LED TO', pick: 'Key turning point' };
  if (lens === 'consequence') return { colR: 'IMPACT → WHY IT MATTERED', pick: 'Biggest impact' };
  return { colR: 'WHY IT MATTERED / DIFFERENCE MADE', pick: 'Biggest shift' };
}

// pp. 32–61 — 15 FACING SPREADS: Left = 1-Min Recall Key (V) ↔ Right = 1-Min Blurt Sheet (R)
async function renderPart2FacingSpreads() {
  const htmls = [];
  for (let i = 0; i < EXAMINED_TOPICS.length; i++) {
    const t = EXAMINED_TOPICS[i];
    const recap = rapidRecap.lessons.find((l) => l.id === t.id);
    if (!recap) throw new Error(`Missing rapid_recap entry for topic id="${t.id}"`);
    const leftPg = 32 + i * 2;   // Verso: 1-Min Recall Key
    const rightPg = leftPg + 1;  // Recto: 1-Min Blurt Sheet
    const revPg = TOPIC_REV_PG.get(t.id);
    const k = P.kt[t.ktNum];
    const qrUrl = `https://historystep.co.uk/${CFG.slug}/?recap=${encodeURIComponent(t.id)}`;
    const qrSvg = await makeQrSvg(qrUrl, P.navy, `blurt-${t.id}`);
    const lp = lensPromptFor(recap.lens);
    const jd = recap.judgement || {};
    const winIdx = Number(jd.winningNodeIndex ?? 0);

    const normAreaC = (s) => String(s || '').replace(/60–73%/g, '~60%').replace(/60 to 73%/g, 'about 60%');
    // --- LEFT PAGE: 1-Min Recall Key (v5 editorial: numbered rows on white, hairline rules, zero stretched boxes) ---
    const rkRows = recap.nodes.map((n, j) => {
      const boosts = (n.boostDetails || []).slice(1, 3).map((b) => b?.title).filter(Boolean);
      return `
      <div class="rk-row">
        <div class="rk-n">${j + 1}</div>
        <div class="rk-main">
          <div class="rk-h"><span class="rk-tag">${esc(n.tag)}</span><h2>${esc(n.headline)}</h2></div>
          <div class="rk-g">
            <div>
              <div class="rk-lbl">Key Facts</div>
              <ol class="rk-chips">${(n.chips || []).slice(0, 3).map((ch) => `<li>${esc(normAreaC(ch))}</li>`).join('')}</ol>
              ${n.spoken ? `<p class="rk-spoken">${esc(normAreaC(n.spoken))}</p>` : ''}
            </div>
            <div class="rk-link">
              <div class="rk-lbl">${esc(lp.colR)}</div>
              <p class="rk-jl">${esc(n.judgementLine || '')}</p>
              ${boosts.length ? `<div class="rk-lbl rk-lbl2">Grade 8–9 Detail</div><ul class="rk-boost">${boosts.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            </div>
          </div>
        </div>
      </div>`;
    }).join('');

    const stretchA = recap.nodes[0]?.boostDetails?.[0] || {};
    const stretchB = recap.nodes[1]?.boostDetails?.[0] || recap.nodes[2]?.boostDetails?.[0] || {};
    const quickDates = t.stats.map(([v, lb]) => `<b>${esc(v)}</b> ${esc(lb)}`).join(' &nbsp;&middot;&nbsp; ');
    const nextLinkTxt = stripTags(md(t.sig[1] || t.sig[0] || ''));

    htmls.push(`
    <section class="page verso rk-page" data-page="${leftPg}" data-kind="recall-key" data-topic="${esc(t.id)}" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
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
            <p><b>${esc(jd.headline || '')}</b> &mdash; ${esc(jd.sub || '')}</p>
            <p class="rk-or"><b>Or argue:</b> ${esc(jd.counter || '')}</p>
          </div>
          <div class="rk-panel gold">
            <h3>Going Deeper &mdash; 2 Stretch Answers</h3>
            <p><b>1. ${esc(stretchA.title || '')}:</b> ${esc(stretchA.link || stretchA.detail || '')}</p>
            <p><b>2. ${esc(stretchB.title || '')}:</b> ${esc(stretchB.link || stretchB.detail || '')}</p>
          </div>
        </div>

        <div class="rk-link-box">
          <div>
            <h4>3 Must-Know Stats / Facts</h4>
            <div>${quickDates}</div>
          </div>
          <div>
            <h4>${i === EXAMINED_TOPICS.length - 1 ? 'Final Link (End of Exam Scope)' : 'Forward Link to Next Event'}</h4>
            <div>${esc(nextLinkTxt)}</div>
          </div>
        </div>
      </div>

      <footer class="run-foot">
        <span class="rf-link">&larr; Full visual page: p. ${revPg}${t.mapRef ? ` &middot; Map p. ${t.mapRef.page}` : ''}</span>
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
          <h2>${esc(n.headline)}</h2>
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
          <div class="bl-eq-k">${esc(CFG.coverTitle)} (${esc(t.dates)}) &middot; Check opposite on p. ${leftPg}</div>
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
              <span><span class="chk-sq" style="--c:${k.main};width:10px;height:10px;margin-right:2px;"></span>Shaky</span>
              <span><span class="chk-sq" style="--c:${k.main};width:10px;height:10px;margin-right:2px;"></span>Nearly</span>
              <span><span class="chk-sq" style="--c:${k.main};width:10px;height:10px;margin-right:2px;"></span>Locked!</span>
            </div>
          </div>

          <div class="bl-panel gold">
            <div class="bl-ptitle">GOING DEEPER &mdash; 2 STRETCH FACTS</div>
            <div class="bl-prompt">Extra dates, names, or stats to push past Grade 6:</div>
            <div class="bl-prompt" style="margin-top:2px;font-weight:700;color:var(--navy);">Clue 1:</div>
            <div class="bline"></div>
            <div class="bl-prompt" style="margin-top:4px;font-weight:700;color:var(--navy);">Clue 2:</div>
            <div class="bline"></div>
            <div class="bl-gap-head">TOP GREEN-PEN GAP TO RE-TEST NEXT TIME</div>
            <div class="bline"></div>
          </div>
        </div>

        <div class="bl-link-box">
          <div class="bl-ptitle">QUICK EXAM-LINK RECALL</div>
          <div class="bl-link-grid">
            <div>
              <div class="bl-col-lbl">3 MUST-KNOW DATES / NAMES FROM THIS TOPIC</div>
              <div class="bline"><span class="ln-n">1.</span></div>
              <div class="bline"><span class="ln-n">2.</span></div>
              <div class="bline"><span class="ln-n">3.</span></div>
            </div>
            <div>
              <div class="bl-col-lbl">${i === EXAMINED_TOPICS.length - 1 ? 'FINAL 1-SENTENCE JUDGMENT (1945–95)' : '1-SENTENCE LINK TO THE NEXT EVENT'}</div>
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
function renderQuizAndCompactKeys(quizSections4) {
  const quizPages = [];
  const ktColorForBadge = (b) => {
    if (b === 'KT 1') return P.kt[1];
    if (b === 'KT 2') return P.kt[2];
    if (b === 'KT 3') return P.kt[3];
    return { main: P.navy, wash: P.ivory, border: '#cbd5e1' };
  };

  quizSections4.forEach((sec, sIdx) => {
    const k = ktColorForBadge(sec.badge);
    const ansPg = sIdx < 2 ? 70 : 71;
    const qs = sec.questions;
    const displayBadge = sIdx === 3 ? 'MIXED' : sec.badge;
    const displayTitle = sIdx === 3 ? 'Synoptic Mixed Challenge (1945–1995)' : sec.title;

    for (let h = 0; h < 2; h++) {
      const pgNo = 62 + sIdx * 2 + h;
      const chunk = qs.slice(h * 10, h * 10 + 10);
      const c = runningChrome(pgNo, `<b>Part 3 · Quick-Fire Quiz &middot; ${esc(displayBadge)}</b>`, h === 0 ? 'Questions 1–10' : 'Questions 11–20', k.main);
      const itemsHtml = chunk.map((q) => `
      <div class="q-item">
        <div class="q-stem"><b class="qn">${q.num}.</b><span>${esc(q.q)}</span></div>
        <div class="q-ans-line${h === 1 ? '' : ' tall'}"></div>
        <div class="q-ans-line"></div>
      </div>`).join('');

      quizPages.push(`
      <section class="page ${c.sideCls}" data-page="${pgNo}" data-kind="quiz" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
        ${c.hdr}
        <div class="page-body">
          <div class="q-head-band">
            <div>
              <h2>${esc(displayBadge)} &middot; ${esc(displayTitle)}</h2>
              <p>${esc(sec.subtitle)}</p>
            </div>
            <div style="text-align:right;font-size:8.6px;font-weight:800;color:${k.main};white-space:nowrap;">${h === 0 ? 'Q1–10' : 'Q11–20 · Score ___/20'}</div>
          </div>
          <div class="q-list">${itemsHtml}</div>
        </div>
        <footer class="run-foot">
          <span class="rf-link">Compact Answer Key on p. ${ansPg} &rarr;</span>
          <span>${esc(CFG.coverTitle)} &middot; ${esc(displayBadge)}</span>
          <span class="rf-pg">Page ${pgNo} of ${TOTAL_PAGES}</span>
        </footer>
      </section>`);
    }
  });

  // Compact 2-Page Answer Key: 40 answers per page (no repeated question text!)
  const renderKeyCol = (sec, label, pgRange) => {
    const k = ktColorForBadge(sec.badge === 'MIXED A' ? 'MIXED' : sec.badge);
    return `
    <div class="ak2-col" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="ak2-hdr"><b>${esc(label)}</b><span>Marks ${esc(pgRange)} &middot; Score: ___ / 20</span></div>
      <div class="ak2-list">
        ${sec.questions.map((q) => `<div class="ak2-row"><b class="n">${q.num}.</b><div>${boldAnswerKeywords(q.a, q.keywords)}</div></div>`).join('')}
      </div>
    </div>`;
  };

  const c70 = runningChrome(70, '<b>Compact Quiz Answer Key (1/2)</b>', 'KT 1 &amp; KT 2 (40 Answers)');
  const p70 = `
  <section class="page verso" data-page="70" data-kind="answer-key">
    ${c70.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--kt1);">Fast Green-Pen Checking · Zero Repeated Question Text</div>
      <h1 class="h-serif" style="font-size:18.5px;margin-bottom:2px;">Answer Key: KT 1 &amp; KT 2 (Questions 1–40)</h1>
      <p style="font-size:8.6px;color:var(--muted);margin-bottom:7px;">Bolded dates, names, and terms mark the exact facts needed for full credit. Copy your scores onto <b>p. 3</b>.</p>
      <div class="ak2-grid">
        ${renderKeyCol(quizSections4[0], 'KT 1 · Birth of Israel (1945–63)', 'pp. 62–63')}
        ${renderKeyCol(quizSections4[1], 'KT 2 · Escalating Conflict (1964–73)', 'pp. 64–65')}
      </div>
    </div>
    ${c70.ftr}
  </section>`;

  const c71 = runningChrome(71, '<b>Compact Quiz Answer Key (2/2)</b>', 'KT 3 &amp; Mixed (40 Answers)');
  const p71 = `
  <section class="page recto" data-page="71" data-kind="answer-key">
    ${c71.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--kt3);">Fast Green-Pen Checking · Zero Repeated Question Text</div>
      <h1 class="h-serif" style="font-size:18.5px;margin-bottom:2px;">Answer Key: KT 3 &amp; Synoptic Mixed (Questions 41–80)</h1>
      <p style="font-size:8.6px;color:var(--muted);margin-bottom:7px;">Bolded dates, names, and terms mark the exact facts needed for full credit. Log your total <b>/ 80</b> score on <b>p. 3</b>.</p>
      <div class="ak2-grid">
        ${renderKeyCol(quizSections4[2], 'KT 3 · Attempts at a Solution (1974–95)', 'pp. 66–67')}
        ${renderKeyCol(quizSections4[3], 'Synoptic Mixed Challenge (1945–95)', 'pp. 68–69')}
      </div>
    </div>
    ${c71.ftr}
  </section>`;

  return { quizPages, answerPages: [p70, p71] };
}

function renderPages72And73Exam() {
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

  const c72 = runningChrome(72, '<b>Paper 2P Exam Quick-Map</b>', 'For Edexcel 1HI0/P5 (2026+)', P.kt[2].main);
  const qCards = eqm.questions.map((q, i) => {
    const k = P.kt[i + 1];
    const st = startersByIdx[i] || [];
    return `
    <div class="eqm-card" style="--c:${k.main};--w:${k.wash};--b:${k.border};">
      <div class="eqm-top"><h3>${esc(q.code)}</h3><span>${esc(q.marks)} &middot; ${esc(q.mins)}</span></div>
      <div class="eqm-stem">&ldquo;${esc(q.stem)}&rdquo;</div>
      <div class="eqm-grid">
        <div><b>Top-Band Structure:</b> ${esc(q.formula)}</div>
        <div><b style="color:var(--kt2);">Avoid This Trap:</b> ${esc(q.avoid)}</div>
      </div>
      <div class="eqm-starters">
        ${st.map(([lbl, txt]) => `<div><b>${esc(lbl)}:</b> ${esc(txt)}</div>`).join('')}
      </div>
    </div>`;
  }).join('');

  const p72 = `
  <section class="page verso" data-page="72" data-kind="exam-quick-map">
    ${c72.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--kt2);">2026+ Revised Specification Snapshot</div>
      <h1 class="h-serif" style="font-size:19.5px;margin-bottom:2px;">Paper 2P Quick-Map, Sentence Starters &amp; Traps</h1>
      <p class="p-sub" style="margin-bottom:8px;">${esc(eqm.duration)} &middot; <b>${esc(eqm.totalMarks)}</b></p>
      ${qCards}
      <div class="sec-band" style="--c:var(--gold);margin-top:4px;"><span>Top 6 Reasons Answers Drop Below Level 3</span><small>Check before writing any timed answer</small></div>
      <div class="caps-grid">
        ${eqm.markCaps.map(([h, d]) => `<div class="cap-item"><b>${esc(h)}</b>${esc(d)}</div>`).join('')}
      </div>
      <div class="impartial-bar" style="margin-top:auto;font-size:8.6px;">
        <b>MINI UPGRADE (KT 2.5b):</b> <i>Basic:</i> &ldquo;Oil prices rose in 1973.&rdquo; &rarr; <b>Grade 8–9:</b> &ldquo;By quadrupling crude oil prices after 17 Oct 1973, OAPEC&rsquo;s embargo sparked Western fuel queues and inflation. <b>This meant that</b> the USA faced urgent pressure to broker direct talks, unlocking Kissinger&rsquo;s shuttle diplomacy.&rdquo;
      </div>
    </div>
    ${c72.ftr}
  </section>`;

  const c73 = runningChrome(73, '<b>Knowledge Exam Practice Bank</b>', 'Try in Your Exercise Book', P.kt[3].main);
  const grps = CFG.examPracticeBank.map((g) => `
    <div class="epb-grp">
      <div class="epb-gh">${esc(g.group)}</div>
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
      <div class="epb-chk"><span>Self-check:</span><span>&#9744; Exact date/actor</span><span>&#9744; Causal link</span><span>&#9744; Pre-1995 only</span></div>
    </div>`).join('');

  const p73 = `
  <section class="page recto" data-page="73" data-kind="exam-practice-bank">
    ${c73.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--kt3);">9 Spec-Aligned Practice Stems · Zero Blank Lines</div>
      <h1 class="h-serif" style="font-size:19.5px;margin-bottom:2px;">Try These in Your Exercise Book</h1>
      <p style="font-size:9.1px;color:var(--muted);margin-bottom:9px;">Write timed answers in your exercise book — never copy straight from Part 1. None of these 9 stems repeat our companion Mock Papers.</p>
      ${grps}
      <div class="epb-callout">
        <b>Ready for Full Timed Mock Papers &amp; Grade 9 Feedback?</b><br>
        ${esc(CFG.companionMockNote)}
      </div>
    </div>
    ${c73.ftr}
  </section>`;

  return [p72, p73];
}

// pp. 74–77 — 4-PAGE FILLABLE VISUAL KNOWLEDGE ORGANISER TIMELINE (+ 55-MIN EXAM CLOCK ON p. 77)
function renderFillableTimelineOrganiserPages() {
  const clockSegColors = ['#475569', P.kt[1].main, P.kt[2].main, P.kt[3].main, P.gold];
  return CFG.fillableTimelineOrganiser.map((spec) => {
    const pgNo = spec.pageNum;
    const ak = P.kt[spec.accentKt];
    const lineCount = spec.hasExamClock ? 3 : 4;
    const c = runningChrome(
      pgNo,
      `<b>Fillable Timeline Organiser (${pgNo - 73}/4)</b>`,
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
        .join(' &nbsp;&middot;&nbsp; ');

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
        </div>
        <div class="fto-wb"><b>Word Bank (tick off):</b> ${wbHtml}</div>
      </div>`;
    }).join('');

    const clockHtml = spec.hasExamClock ? `
      <div class="fto-clock">
        <div class="fto-clock-hdr">
          <b>55-Minute Paper 2P Exam Clock</b>
          <span>Then switch straight to your British Depth paper (55 mins) &middot; Stop at Nov 1995</span>
        </div>
        <div class="fto-clk-bar">
          <div style="width:6%;background:#475569;">Plan</div>
          <div style="width:22%;background:var(--kt1);">Q1(a)+(b) &middot; 12m</div>
          <div style="width:27%;background:var(--kt2);">Q2 Narrative &middot; 15m</div>
          <div style="width:40%;background:var(--kt3);">Q3 (Pick 2 &times; 8m) &middot; 22m</div>
          <div style="width:5%;background:var(--gold);">3m</div>
        </div>
        <div class="fto-clk-grid">
          ${CFG.examClock.map(([t, p, d], ci) => `<div class="fto-clk-cell" style="--c:${clockSegColors[ci]};"><b>${esc(t)} &middot; ${esc(p)}</b>${esc(d)}</div>`).join('')}
        </div>
      </div>` : '';

    return `
    <section class="page ${c.sideCls}" data-page="${pgNo}" data-kind="knowledge-org">
      ${c.hdr}
      <div class="page-body">
        <div class="kicker" style="--c:${ak.main};">${esc(spec.ktBadge)}</div>
        <h1 class="h-serif" style="font-size:18.5px;margin-bottom:2px;">${esc(spec.heading)}</h1>
        <p style="font-size:8.5px;color:var(--muted);margin-bottom:1px;">Fill each arrow-linked timeline row from memory first, ticking off exact terms in the Word Bank, then verify against the noted Part 1 pages.</p>
        <div class="fto-stack${spec.hasExamClock ? ' has-clock' : ''}">${bandsHtml}</div>
        ${clockHtml}
      </div>
      ${c.ftr}
    </section>`;
  });
}

// =========================================================================
// SANITISED 1-PAGE 2-COLUMN PROVENANCE REGISTER (p. 78 — zero raw URLs!)
// =========================================================================
function wordTrim(str, max) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.5 ? cut.slice(0, sp) : cut).replace(/[,;:—–-]+$/, '')}…`;
}

function cleanRepo(rawRepo, rawCreator, assetPath) {
  const p = String(assetPath || '').toLowerCase();
  const comb = `${rawRepo || ''} ${rawCreator || ''}`;
  if (p.endsWith('.svg')) return 'HistoryStep GIS';
  if (/national library of israel|dan hadani/i.test(comb)) return 'National Library of Israel';
  if (/nixon|lyndon|lbj|clinton|carter|national archives|nara|white house/i.test(comb)) return 'U.S. National Archives';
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
  return wordTrim(s, 26);
}

function cleanLic(rawLic, assetPath) {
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
  if (TITLE_OVERRIDES[key]) return TITLE_OVERRIDES[key];
  let t = String(rawTitle || path.basename(assetPath))
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/^(source [a-e]:|side [ab]:|photo:|interactive gcse reference map:)\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  t = wordTrim(t, 44);
  const yrMatch = String(rawDate || '').match(/\b(19\d\d|20\d\d)\b/);
  if (yrMatch && !t.includes(yrMatch[1])) t = `${t} (${yrMatch[1]})`;
  return t;
}

function renderPage78Provenance(verifiedImages) {
  const rowsData = verifiedImages.map((im) => {
    const tracked = [...USED_ASSETS.values()].find((u) => u.assetPath.toLowerCase() === im.assetPath.toLowerCase());
    const pgStr = tracked && tracked.pages.size ? [...tracked.pages].sort((a, b) => a - b).join(',') : '—';
    return {
      firstPg: tracked && tracked.pages.size ? Math.min(...tracked.pages) : 999,
      pgStr,
      title: cleanTitle(im.artifactTitle, im.date, im.assetPath),
      repo: cleanRepo(im.repository, im.creator, im.assetPath),
      lic: cleanLic(im.rightsClass || im.rightsStatus, im.assetPath),
    };
  }).sort((a, b) => a.firstPg - b.firstPg || a.title.localeCompare(b.title));

  const mid = Math.ceil(rowsData.length / 2);
  const renderTbl = (slice) => `
    <table class="prov2-tbl">
      <thead><tr><th>Pg</th><th>Work / Original Map</th><th>Archive</th><th>Rights</th></tr></thead>
      <tbody>${slice.map((r) => `<tr><td class="pp">${esc(r.pgStr)}</td><td><b>${esc(r.title)}</b></td><td>${esc(r.repo)}</td><td style="white-space:nowrap;">${esc(r.lic)}</td></tr>`).join('')}</tbody>
    </table>`;

  const c = runningChrome(78, '<b>Commercial Picture Credits &amp; Provenance</b>', `${verifiedImages.length} Verified Assets`);
  return `
  <section class="page verso" data-page="78" data-kind="provenance">
    ${c.hdr}
    <div class="page-body">
      <div class="kicker" style="--c:var(--kt1);">100% Genuine Archives &amp; Original HistoryStep Cartography</div>
      <h1 class="h-serif" style="font-size:17.5px;margin-bottom:2px;">Picture Credits &amp; Rights Register</h1>
      <p style="font-size:8.1px;color:var(--muted);margin-bottom:5px;">All ${verifiedImages.length} unique images and maps below are commercially cleared for worldwide print (zero AI artwork, zero NC/ND, zero ShareAlike, zero external raster maps).</p>
      <div class="prov2-grid">
        ${renderTbl(rowsData.slice(0, mid))}
        ${renderTbl(rowsData.slice(mid))}
      </div>
      <div class="impartial-bar" style="margin-top:auto;font-size:7.9px;padding:8px 11px;">
        <b>Cartographic &amp; Legal Note:</b> All 7 interleaved full-page maps (pp. 8, 11, 13, 17, 22, 25, 28) are original HistoryStep vector plates generated from Natural Earth public-domain coastlines. 2D faithful archival scans are verified under <i>THJ Systems Ltd v Sheridan</i> [2023] EWCA Civ 1354 &amp; applicable UK/US public-domain terms. Some historical CC BY 4.0 plates are resized/cropped in the Who&rsquo;s Who gallery; complete accession IDs &amp; URLs are held in HistoryStep&rsquo;s digital rights register at <b>historystep.co.uk</b>.
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

function renderPage79DigitalHub(hubQr) {
  const c = runningChrome(79, '<b>Free Digital Companion Hub</b>', 'historystep.co.uk');
  return `
  <section class="page recto" data-page="79" data-kind="digital-hub">
    ${c.hdr}
    <div class="page-body" style="justify-content:space-between;">
      <div class="hub-hero" style="margin-bottom:0;">
        <div class="hub-qr">${hubQr}</div>
        <div>
          <h2>Scan to Open Your Free Audio &amp; Revision Hub</h2>
          <p>Point any phone camera at this QR code — or visit <b>historystep.co.uk/?unit=${esc(CFG.unitId)}</b>. Zero logins, zero paywalls, instant browser access alongside this book.</p>
        </div>
      </div>

      <div class="hub-cards" style="margin-bottom:0;">
        <div class="hub-card" style="--c:var(--kt1);--w:var(--kt1-w);padding:16px 0;">
          <h3>1-Min Studio Audio</h3>
          <p>Stream all 16 British two-voice revision recaps — ideal for recalling key facts out loud without looking at the page.</p>
        </div>
        <div class="hub-card" style="--c:var(--kt2);--w:var(--kt2-w);padding:16px 0;">
          <h3>Hide &amp; Recall Player</h3>
          <p>Hide cards one pillar at a time in <i>Cued</i> or <i>Full Blank</i> mode, plus tappable <i>Going Deeper</i> stretch notes.</p>
        </div>
        <div class="hub-card" style="--c:var(--kt3);--w:var(--kt3-w);padding:16px 0;">
          <h3>Online Mock Review</h3>
          <p>Explore extra primary sources, 5-ring mind maps, flashcards, and free browser-private mock feedback tools.</p>
        </div>
      </div>

      <div class="eco-box" style="margin-bottom:0;padding:19px 20px;">
        <div style="font-size:8.6px;font-weight:800;letter-spacing:0.11em;text-transform:uppercase;color:var(--gold);">Build Your Complete Paper 2 Set</div>
        <div class="eco-grid">
          <div style="--c:var(--navy);">
            <b>Companion B&amp;W Exam Practice &amp; Mocks</b>
            Full timed 32-mark unseen Paper 2P mock booklets, ruled exam paper, 4 annotated Grade 9 essays &amp; self-marking guides — printed affordably in monochrome A4.
          </div>
          <div style="--c:var(--kt1);">
            <b>More Units in This Series</b>
            Medicine Through Time (1HI0/11) &middot; Weimar &amp; Nazi Germany (1HI0/31) &middot; Early Elizabethan England (1HI0/B4) &middot; The Cold War (1HI0/P4) &middot; Crime &amp; Punishment (1HI0/10).
          </div>
        </div>
      </div>

      <div>
        <div class="sec-band" style="--c:var(--navy);margin-top:0;"><span>What Else Unlocks Free Online (No Account Needed)</span></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:6px;font-size:9.3px;line-height:1.44;color:#334155;">
          <div style="border-top:2px solid var(--kt1);padding:10px 0;"><b style="font-family:'Lora',serif;color:var(--navy);display:block;margin-bottom:3px;font-size:10.4px;">Guided Source Tours</b>Listen to British historians walk through primary photographs, speeches &amp; maps.</div>
          <div style="border-top:2px solid var(--kt2);padding:10px 0;"><b style="font-family:'Lora',serif;color:var(--navy);display:block;margin-bottom:3px;font-size:10.4px;">5-Ring Mind Maps</b>Toggle layers to test cause, event, consequence &amp; historiography visually.</div>
          <div style="border-top:2px solid var(--kt3);padding:10px 0;"><b style="font-family:'Lora',serif;color:var(--navy);display:block;margin-bottom:3px;font-size:10.4px;">Audio Pronunciation</b>Hear tricky treaty, place &amp; leader names spoken clearly alongside all ${glossaryRaw.length} glossary terms.</div>
        </div>
      </div>

      <div style="background:var(--ivory);border-top:2px solid var(--kt1);border-bottom:1px solid #cbd5e1;padding:15px 17px;font-size:9.5px;line-height:1.46;color:#1e293b;">
        <b style="color:var(--kt1);display:block;margin-bottom:3px;font-size:8.4px;letter-spacing:0.09em;text-transform:uppercase;">Best 10-Minute Daily Routine With Phone + Book</b>
        <b>Minutes 1–3:</b> Read one Part 1 visual page (+ adjacent map). &nbsp;&middot;&nbsp; <b>Minutes 4–7:</b> Flip to its Part 2 Recall spread, scan the QR, and say key facts aloud. &nbsp;&middot;&nbsp; <b>Minutes 8–10:</b> Uncover the left page &amp; green-pen!
      </div>

      <div style="border-top:2px solid var(--navy);padding:14px 0 4px;">
        <b style="font-family:'Lora',serif;color:var(--navy);font-size:11px;display:block;margin-bottom:3px;">Ordering Class Sets for a School or Department?</b>
        <p style="font-size:9.4px;line-height:1.44;color:#334155;">Direct department pricing is available on bulk class orders (30+ copies). Email <b>contact@historystep.co.uk</b> quoting edition <b>${esc(CFG.editionId)}</b>.</p>
      </div>
    </div>
    ${c.ftr}
  </section>`;
}

function renderPage80BackGuide(hubQr, assetCount) {
  const c = runningChrome(80, '<b>Command Words &amp; Edition Details</b>', 'Inside Back Cover');
  return `
  <section class="page verso" data-page="80" data-kind="edition-details">
    ${c.hdr}
    <div class="page-body" style="justify-content:space-between;">
      <div>
        <div class="kicker" style="--c:var(--gold);">Inside Back Cover · Last-Second Exam Check</div>
        <h1 class="h-serif" style="font-size:20px;margin-bottom:4px;">Grade 7–9 Command-Word Cheat Sheet</h1>
        <p style="font-size:9.3px;color:var(--muted);">Check what the question is actually asking before you put pen to paper in Paper 2P (55 mins, 32 marks, 0 sources).</p>
      </div>

      <div class="cw-grid" style="margin:0;">
        <div class="cw-card" style="--c:var(--kt1);--w:var(--kt1-w);--b:var(--kt1-b);">
          <div class="cw-badge">Q1a &amp; Q1b<small>4 + 4 = 8 marks</small></div>
          <p><b>&ldquo;Explain one consequence of&hellip;&rdquo;</b> Write strictly what happened <i>AFTER</i> the event (never causes!). Give one sharp outcome + 2 exact facts/dates + &ldquo;This meant that&hellip;&rdquo;.</p>
        </div>
        <div class="cw-card" style="--c:var(--kt2);--w:var(--kt2-w);--b:var(--kt2-b);">
          <div class="cw-badge">Q2 Narrative<small>8 marks · ~15 mins</small></div>
          <p><b>&ldquo;Write a narrative account analysing&hellip;&rdquo;</b> Link <b>3+ chronological stages</b> (beyond the 2 bullet prompts) using causal glue like &ldquo;As a result&hellip;&rdquo; and &ldquo;This triggered&hellip;&rdquo;.</p>
        </div>
        <div class="cw-card" style="--c:var(--kt3);--w:var(--kt3-w);--b:var(--kt3-b);">
          <div class="cw-badge">Q3 Importance<small>Pick 2 of 3 · 16m</small></div>
          <p><b>&ldquo;Explain the importance of X for Y.&rdquo;</b> Never answer all 3 options. Focus every paragraph on <b>WHAT DIFFERENCE X made for Y</b> &mdash; not just describing what X was.</p>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;text-align:center;">
        <div style="border-top:2px solid var(--kt1);border-bottom:1px solid #cbd5e1;padding:16px 4px;"><b style="display:block;font-family:'Lora',serif;font-size:24px;color:var(--kt1);">15</b><span style="font-size:8.4px;color:#334155;">Examined Visual Pages</span></div>
        <div style="border-top:2px solid var(--kt2);border-bottom:1px solid #cbd5e1;padding:16px 4px;"><b style="display:block;font-family:'Lora',serif;font-size:24px;color:var(--kt2);">7</b><span style="font-size:8.4px;color:#334155;">Full-Page Atlas Maps</span></div>
        <div style="border-top:2px solid var(--kt3);border-bottom:1px solid #cbd5e1;padding:16px 4px;"><b style="display:block;font-family:'Lora',serif;font-size:24px;color:var(--kt3);">15</b><span style="font-size:8.4px;color:#334155;">Facing Recall Spreads</span></div>
        <div style="border-top:2px solid var(--gold);border-bottom:1px solid #cbd5e1;padding:16px 4px;"><b style="display:block;font-family:'Lora',serif;font-size:24px;color:var(--gold);">80</b><span style="font-size:8.4px;color:#334155;">Quiz Qs + Organiser</span></div>
      </div>

      <div style="display:grid;grid-template-columns:86px 1fr;gap:16px;align-items:center;background:var(--navy);color:#f1f5f9;padding:20px 22px;border-bottom:3px solid var(--gold-bright);">
        <div style="background:#fff;padding:5px;width:76px;height:76px;">${hubQr}</div>
        <div style="font-size:9.8px;line-height:1.48;">
          <b style="font-family:'Lora',serif;color:#fde68a;font-size:12.4px;display:block;margin-bottom:3px;">Free British Studio Audio &amp; Active Recall Companion</b>
          Scan with any phone camera to open <b>historystep.co.uk/?unit=${esc(CFG.unitId)}</b> &mdash; free two-voice 1-minute audio recaps, interactive Hide &amp; Recall, flashcards, and ${glossaryRaw.length} audio glossary terms.
        </div>
      </div>

      <div style="border-top:2px solid var(--navy);padding-top:15px;font-size:9.45px;line-height:1.58;color:#334155;">
        <h4 style="font-family:'Lora',serif;font-size:14.5px;font-weight:700;color:var(--navy);margin-bottom:7px;">Edition &amp; Publication Details</h4>
        <p><b>Title:</b> ${esc(CFG.title)} &mdash; <i>${esc(CFG.subtitle)}</i></p>
        <p><b>Publisher:</b> HistoryStep &middot; historystep.co.uk &middot; contact@historystep.co.uk</p>
        <p><b>Edition:</b> ${esc(CFG.editionId)} (First Full-Colour Edition, 2027) &middot; 80 pages &middot; 8.5 &times; 11 in (215.9 &times; 279.4 mm) Standard Color, white paper, matte finish.</p>
        <p><b>Typography:</b> Set in <i>Cinzel</i> (headings), <i>Lora</i> (editorial reading notes), and <i>Inter</i> (tables, labels, and quiz keys).</p>
        <p style="margin-top:7px;"><b>Board Disclaimer:</b> Aligned nominatively to Pearson Edexcel GCSE (9–1) History Paper 2, Option P5 (1HI0/P5), 2026+ revised assessment model. Independent publication; not endorsed by or affiliated with Pearson Education Ltd.</p>
        <p style="margin-top:5px;"><b>Impartiality &amp; Rights:</b> Education Act 1996 ss.406–407 compliant. Zero AI-generated artwork; zero external raster maps; ${assetCount} verified archive assets listed on p. 78.</p>
      </div>
    </div>
    ${c.ftr}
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

  const stepAccents = ['#2DD4BF', '#F87171', '#F6CF78'];
  const stepsHtml = (CFG.coverSteps || [
    ['1. Revise', 'Colour Notes & 7 Full Maps'],
    ['2. Recall', '15 Write-In Recall Spreads'],
    ['3. Test', '80 Quiz Qs + Full Answers'],
  ]).map(([h, sub], i) => `<div class="a-step" style="--c:${stepAccents[i]};"><b>${esc(h)}</b><span>${esc(sub)}</span></div>`).join('');

  const eraPillsHtml = (CFG.coverEras || [
    ['1945–1963', 'Post-War Era & 1956'],
    ['1964–1973', '1967 & 1973 Wars'],
    ['1974–1995', 'Peace Talks to 1995'],
  ]).map(([dates, lbl], i) => `<div class="bk-era" style="background:${P.kt[i + 1].main};"><b>${esc(dates)}</b><span>${esc(lbl)}</span></div>`).join('');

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
.spine-panel { width: ${spineIn}in; height: ${coverHIn}in; background: #112038; border-left: 0.75px solid rgba(255,255,255,0.08); border-right: 0.75px solid rgba(255,255,255,0.08); }
.front-panel { width: ${TRIM_W_IN + BLEED_IN}in; height: ${coverHIn}in; background: #112038; display: flex; flex-direction: column; overflow: hidden; }

/* OPTION 1: MIDNIGHT AUTHORITY (Brand-Only Front · Oxford Revise x Economist Shelf Punch) */
.a-board-bar {
  flex: 0 0 auto; background: ${P.kt[1].main}; color: #fff;
  padding: ${BLEED_IN + 0.14}in ${BLEED_IN + 0.48}in 0.13in 0.48in;
  display: flex; justify-content: space-between; align-items: center;
  border-bottom: 3px solid #D9A441;
}
.a-board-lbl { font-size: 11.4pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #FFFFFF; }
.a-exam-pill {
  background: #F6CF78; color: #112038; font-size: 9pt; font-weight: 800;
  letter-spacing: 0.09em; text-transform: uppercase; padding: 5px 12px; border-radius: 2px;
}
.a-hero {
  flex: 1 1 auto; padding: 0.20in ${BLEED_IN + 0.44}in 0.18in 0.48in;
  display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; text-align: left;
  background: linear-gradient(180deg, #162B4D 0%, #0D1B30 100%);
  min-height: 0;
}
.a-top-row { display: grid; grid-template-columns: 1fr auto; gap: 16px; align-items: center; }
.a-top-left { display: flex; flex-direction: column; align-items: flex-start; gap: 11px; }
.a-brand-lockup {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 0 12px 5px 0; border-bottom: 1.2px solid rgba(246,207,120,0.48);
}
.a-brand-name { font-family: 'Cinzel', serif; font-size: 14.5pt; font-weight: 900; letter-spacing: 0.2em; color: #FFFFFF; }
.a-brand-name em { font-style: normal; color: #F6CF78; }
.a-type-badge {
  display: inline-block; background: ${P.gold}; color: #FFFBEB;
  border: 1px solid rgba(246,207,120,0.45);
  font-size: 8.8pt; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
  padding: 5px 12px; border-radius: 2px; white-space: nowrap;
}
.a-title {
  font-family: 'Cinzel', serif; font-size: 38.5pt; font-weight: 900;
  line-height: 1.03; color: #FFFFFF; letter-spacing: 0.015em;
  text-shadow: 0 2px 10px rgba(0,0,0,0.28);
}
.a-years-row { display: flex; align-items: center; gap: 0.16in; margin-top: 2px; }
.a-years-row i { display: block; width: 0.72in; height: 2px; background: #D9A441; }
.a-years { font-family: 'Cinzel', serif; font-size: 24pt; font-weight: 800; color: #F6CF78; letter-spacing: 0.13em; line-height: 1; }
.a-author { font-family: 'Inter', sans-serif; font-size: 9.2pt; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #E2EBF5; margin-top: 1px; }
.a-author b { color: #F6CF78; font-weight: 800; }

.a-steps { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 13px; }
.a-step {
  background: rgba(255,255,255,0.09); border-top: 3.5px solid var(--c);
  border-bottom: 1px solid rgba(255,255,255,0.18); padding: 9px 10px 10px; text-align: center;
}
.a-step b { display: block; font-size: 10.4pt; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #FFFFFF; margin-bottom: 3px; }
.a-step span { display: block; font-size: 8.4pt; font-weight: 500; color: #E2EBF5; line-height: 1.24; white-space: nowrap; }

.a-frame {
  flex: 0 0 auto; width: 100%; line-height: 0;
  border-top: 4px solid #D9A441; border-bottom: 4px solid #D9A441; background: #112038;
}
.a-frame img { width: 100%; height: auto; display: block; }
.a-cap {
  flex: 0 0 auto; background: #0C1829; text-align: right;
  font-family: 'Lora', serif; font-style: italic; font-size: 8pt; color: #CBD5E1;
  padding: 0.05in ${BLEED_IN + 0.48}in 0.06in 0.48in;
}
.a-foot {
  flex: 0 0 auto; background: ${P.kt[1].main}; color: #fff;
  padding: 0.18in ${BLEED_IN + 0.48}in ${BLEED_IN + 0.25}in 0.48in;
  display: flex; justify-content: space-between; align-items: center; gap: 14px;
}
.a-foot-l b { display: block; font-size: 10.2pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #FFFFFF; white-space: nowrap; }
.a-foot-l span { display: block; font-size: 8pt; color: #E6FFFA; margin-top: 2px; white-space: nowrap; }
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
.bk-top { background: #112038; color: #fff; padding: ${BLEED_IN + 0.22}in 0.45in 0.18in 0.48in; display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid ${P.goldBright}; }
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
.bk-peeks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; }
.bk-peek { text-align: center; }
.bk-peek img { width: auto; max-width: 100%; height: auto; max-height: 2.38in; border: 1px solid #94A3B8; box-shadow: 0 3px 10px rgba(15,23,42,0.14); display: block; margin: 0 auto 4px; background: #fff; }
.bk-peek span { font-size: 7.6pt; font-weight: 800; color: #112038; }
.bk-bens { display: flex; flex-direction: column; gap: 6px; margin-bottom: 9px; }
.bk-ben { border-top: 2px solid var(--c); padding: 7px 0 3px; font-size: 8.4pt; line-height: 1.38; color: #1E293B; }
.bk-ben b { color: #112038; }
.bk-series { background: #FFFFFF; border-top: 1px solid #CBD5E1; border-bottom: 1px solid #CBD5E1; border-left: 3px solid ${P.kt[1].main}; padding: 6px 10px; font-size: 7.6pt; color: #1E293B; }
.bk-zone4 { display: grid; grid-template-columns: 1fr 2.21in; gap: 14px; align-items: end; }
.bk-left4 { display: flex; flex-direction: column; gap: 8px; }
.bk-qr-card { display: grid; grid-template-columns: 60px 1fr; gap: 9px; align-items: center; background: #fff; border-top: 2px solid #112038; border-bottom: 1px solid #CBD5E1; padding: 7px 8px; }
.bk-qr-card svg { width: 56px; height: 56px; display: block; }
.bk-qr-card b { display: block; font-size: 8.3pt; color: #112038; margin-bottom: 2px; }
.bk-qr-card span { font-size: 7.1pt; color: #334155; line-height: 1.3; }
.bk-disclaim { font-size: 6.7pt; line-height: 1.34; color: #475569; }
.kdp-barcode-reserve { width: 56mm; height: 34mm; background: #FFFFFF; justify-self: end; }
</style></head><body>
<div class="wrap">
  <div class="back-panel">
    <div class="bk-top">
      <div style="display:flex;align-items:center;gap:9px;">
        ${stepLogoSvg(20, '#F6CF78', '#FFFFFF')}
        <b>HISTORY<em>STEP</em></b>
      </div>
      <span>${esc(CFG.backCoverSpec)}</span>
    </div>
    <div class="bk-inner">
      <div>
        <div class="bk-hook">REVISE VISUALLY.<br>RECALL FROM MEMORY.<br>LOCK IN EVERY FACT.</div>
        <p class="bk-sub">${esc(CFG.backCoverSub)}</p>
        <div class="bk-eras">${eraPillsHtml}</div>
      </div>

      <div>
        <div class="bk-peek-lbl">Look Inside &mdash; Full-Colour Notes, Giant Maps &amp; Active Recall</div>
        <div class="bk-peeks">
          <div class="bk-peek"><img src="${lookInsideUris.v1}" alt="Full-Colour Topic Page"><span>Full-Colour Topic Page</span></div>
          <div class="bk-peek"><img src="${lookInsideUris.map}" alt="Full-Page 1947 Map"><span>Full-Page 1947 Map</span></div>
          <div class="bk-peek"><img src="${lookInsideUris.blurt}" alt="Active Recall Spread"><span>Active Recall Spread</span></div>
        </div>
      </div>

      <div>
        <div class="bk-bens">
          <div class="bk-ben" style="--c:${P.kt[1].main};"><b>1. Visual Revision Guide + 7 Full-Page Maps:</b> 15 clear full-colour topic pages (plus 1915–39 background context), genuine archive photographs, key historical perspectives, 7 giant maps placed right beside their notes, 14 key treaties &amp; 16 portraits.</div>
          <div class="bk-ben" style="--c:${P.kt[2].main};"><b>2. 15 Facing Write-In Recall Spreads:</b> Every left-hand 1-minute recall summary sits opposite a spacious 8.5&nbsp;mm write-in sheet. Cover the left page, write or say key facts aloud using the free audio QR codes, then check and fix gaps immediately.</div>
          <div class="bk-ben" style="--c:${P.kt[3].main};"><b>3. 80 Quiz Questions, Answers &amp; Fillable Timeline:</b> Rapid non-MCQ retrieval questions with a compact 2-page Answer Key, 9 exam-style prompts for your exercise book, a 4-page fillable visual timeline, and a 55-minute exam clock.</div>
        </div>
        <div class="bk-series"><b>Also in the HistoryStep series:</b> ${esc(CFG.companionMockTitle)} &middot; School orders: <b>contact@historystep.co.uk</b></div>
      </div>

      <div class="bk-zone4">
        <div class="bk-left4">
          <div class="bk-qr-card">${hubQrSvg}<div><b>Free Studio Audio &amp; Interactive Recall</b><span>Scan to hear all 16 two-voice 1-minute audio recaps and explore extra quizzes free at <b>historystep.co.uk</b></span></div></div>
          <div class="bk-disclaim">${esc(CFG.backCoverDisclaimer)}</div>
        </div>
        <div class="kdp-barcode-reserve"></div>
      </div>
    </div>
  </div>
  <div class="spine-panel"></div>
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
          <div class="a-years-row"><div class="a-years">${esc(CFG.coverYears)}</div><i></i></div>
          ${ARGS.author && ARGS.authorOnFront ? `<div class="a-author">Written by <b>${esc(ARGS.author)}</b></div>` : ''}
        </div>
        ${audioSealHtml('#112038', '#F2C15A', '43mm')}
      </div>
      <div class="a-steps">${stepsHtml}</div>
    </div>
    <div class="a-frame"><img src="${coverUri}" alt="${esc(CFG.frontCoverCaption)}"></div>
    <div class="a-cap">${esc(CFG.frontCoverCaption)}</div>
    <div class="a-foot">
      <div class="a-foot-l">
        <b>${esc(CFG.coverFootBold)}</b>
        <span>${esc(CFG.coverFootSub)}</span>
      </div>
      <div class="a-url">HISTORYSTEP.CO.UK</div>
    </div>
  </div>
</div>
</body></html>`;

  return { html, dimensions: { coverWIn, coverHIn, spineIn: Number(spineIn.toFixed(5)), spineMm, bleedIn: BLEED_IN, trimWIn: TRIM_W_IN, trimHIn: TRIM_H_IN } };
}

function buildUploadSheetMd(dims, interiorFile, coverFile, assetCount) {
  const printCost = Number((0.85 + TOTAL_PAGES * 0.027).toFixed(2));
  const net = (price) => (price * 0.6 - printCost).toFixed(2);
  return `# Amazon KDP Upload Sheet — Conflict in the Middle East (80p Full-Colour Master v7)

> **Ready for £${printCost.toFixed(2)} UK Author Proof Copy (8.5 × 11 in Standard Color).** Built by \`scripts/generate_kdp_colour_revision_blurt_book.mjs\`.

---

## 1. Paperback Metadata (Tab 1 in KDP — Distinct from Retired B&W Edition)
| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`${CFG.title}\` |
| **Subtitle** | \`${CFG.subtitle}\` |
| **Combined Title + Subtitle** | ${CFG.title.length + 2 + CFG.subtitle.length} chars *(<= 148 char desktop-safe target)* |
| **Series** | \`${CFG.seriesName}\` |
| **Edition Number** | \`1\` |
| **Publishing Rights** | I own the copyright and hold necessary publishing rights |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Categories (Keep ALL inside Teen & Young Adult!)** | \`Young Adult > Education & Reference > History\` · \`Study Guides > GCSE\` |
| **Reading Age** | Min: \`14\` · Max: \`17\` |

### 7 Backend Keywords
${CFG.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n')}

### Ready-to-Paste Amazon Book Description (HTML)
\`\`\`html
<p><b>Revise visually. Recall from memory. Lock in every fact for exam day.</b></p>
<p>Designed in one seamless study flow inside an <b>80-page full-colour 8.5 &times; 11 in paperback</b>, this HistoryStep guide pairs magazine-clear visual revision pages with <b>7 giant interleaved full-page maps</b>, <b>15 facing Active Recall spreads</b>, 80 quick-fire quiz questions with a compact 2-page Answer Key, and a <b>4-page Fillable Visual Knowledge Organiser Timeline</b>.</p>
<ul>
  <li><b>Part 1 &mdash; Visual Revision Guide + 7 Interleaved Full-Page Maps (pp. 6–31):</b> Clearly labelled 1915–39 Background Context page (p. 6), <b>15 examined visual topic pages</b> with uncropped archival photos, enriched Key Terms &amp; balanced views, <b>7 giant full-page maps placed right beside their notes</b>, 14 treaties &amp; 16 colour portraits.</li>
  <li><b>Part 2 &mdash; 15 Facing Active Recall Spreads (pp. 32–61):</b> Every left-hand <b>1-Min Recall Key</b> sits directly opposite its matching right-hand <b>8.5&nbsp;mm Recall Sheet</b> (with 3-line Quick Exam-Link Recall and free British Studio Audio QRs). Cover the left page, recall written or aloud, then green-pen instantly.</li>
  <li><b>Part 3 &mdash; 80 Quick-Fire Quiz Qs, Exam Bank &amp; 4-Page Fillable Timeline (pp. 62–77):</b> 80 unique non-MCQ questions (KT 1–3 + Synoptic Mixed) with a crisp 2-page Answer Key, Paper 2P quick-map with sentence starters, <b>9 fresh practice stems</b>, a <b>4-page Fillable Visual Knowledge Organiser Timeline</b> with ruled active-recall boxes &amp; Word Banks, and a <b>55-minute Paper 2P Exam Clock</b>.</li>
</ul>
<p><b>Independent study guide aligned to Pearson Edexcel GCSE (9–1) History Paper 2P (Option P5, 1HI0/P5);</b> not endorsed by Pearson Education Ltd. Education Act 1996 ss.406–407 compliant. <b>100% genuine archives &amp; ${assetCount} cleared assets (zero AI artwork, zero external raster maps).</b></p>
\`\`\`

---

## 2. Exact Print Settings (Tab 2 in KDP)
| Setting | Selection |
| :--- | :--- |
| **ISBN** | **New Free KDP ISBN (£0)** *(cannot reuse retired B&W ISBN — ink & trim changed)* |
| **Low-Content Book?** | **LEAVE UNTICKED** |
| **AI-Generated Content** | Text: \`Some sections, with extensive editing\` · **Images: \`None\`** · Translations: \`None\` |
| **Ink & Paper Type** | **Standard color interior with white paper** *(72–600p eligible on 8.5 × 11 in!)* |
| **Trim Size** | **8.5 × 11 in (215.9 × 279.4 mm)** |
| **Bleed Settings** | **No Bleed** |
| **Cover Finish** | **Matte** |
| **Manuscript PDF** | \`${interiorFile}\` (**${TOTAL_PAGES} pages exact**) |
| **Cover PDF** | \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · unlettered navy spine **${dims.spineIn} in / ${dims.spineMm} mm** — cleanly unlettered to guarantee zero KDP spine-shift defect!) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(pure empty white 56 × 34 mm box on back cover)* |

---

## 3. UK Print Cost & Royalty Table (Amazon.co.uk, 60% Tier)
- **Standard Color Print Cost (8.5 × 11 in, 80p):** **£${printCost.toFixed(2)} / copy** (\`£0.85 + 80 × £0.027\`)

| UK List Price | Print Cost | Net Royalty / Sale |
| :---: | :---: | :---: |
| **£8.99** | £${printCost.toFixed(2)} | **£${net(8.99)}** |
| **£9.99** *(Recommended)* | £${printCost.toFixed(2)} | **£${net(9.99)}** |
| **£10.99** | £${printCost.toFixed(2)} | **£${net(10.99)}** |

---

## 4. Physical Proof Copy Checklist (Order Before Publishing!)
1. **Standard Color paper test:** Write on a Part 2 Recall sheet (p. 33) using a biro **and** a fineliner — check ghosting/bleed-through on 80 gsm matte paper.
2. **Interleaved map spreads:** Open \`pp. 10–11\`, \`pp. 12–13\`, \`pp. 16–17\`, and \`pp. 24–25\` flat — verify notes and giant maps read effortlessly side by side.
3. **Facing Recall spreads:** Open \`pp. 32–33\` — confirm covering the left-hand 1-Min Recall Key lets you recall on the right and instantly uncover to green-pen.
4. **Compact Answer Key & Fillable Timeline:** Check legibility of \`pp. 62–71\` (larger quiz stems + 40 answers/page) and \`pp. 74–77\` (4-page Fillable Visual Knowledge Organiser Timeline + Exam Clock) in indoor light.
5. **QR scans:** Scan \`p. 6\` (\`CTX\` audio QR), \`p. 33\` (\`KT 1.1\` audio QR), and \`p. 79\` / \`p. 80\` (Digital Hub QR).
`;
}

// =========================================================================
// MAIN COMPILE & 8 HARD AUTOMATED QUALITY GATES (v4 STRICT)
// =========================================================================
async function main() {
  console.log(`\n=== HistoryStep 80p Full-Colour Visual Revision & Active Recall Book Engine (v7 Master) ===`);
  console.log(`Unit: ${ARGS.unit} | Trim: 8.5×11 in Standard Color | Out: ${ARGS.outDir}`);

  const combinedTitleLen = CFG.title.length + 2 + CFG.subtitle.length;
  if (combinedTitleLen > 148) {
    throw new Error(`Combined Title + Subtitle too long (${combinedTitleLen} > 148 chars).`);
  }

  // First 4 sections = KT 1 (20), KT 2 (20), KT 3 (20), Synoptic Mixed A (20) = 80 Qs exact!
  const quizSections4 = UNIT.buildQuiz().slice(0, 4);
  const totalQs = quizSections4.reduce((a, s) => a + s.questions.length, 0);
  if (totalQs !== 80) throw new Error(`Expected 80 quiz questions, got ${totalQs}`);

  const hubQr = await makeQrSvg(`https://historystep.co.uk/?unit=${CFG.unitId}`, P.navy, 'p79-hub');
  const backQr = await makeQrSvg(`https://historystep.co.uk/?unit=${CFG.unitId}`, P.navy, 'p80-hub');

  // Pre-render all image-bearing pages so USED_ASSETS collects EVERY single asset
  const p1 = await renderPage1Title();
  const p2 = renderPage2CopyrightMethod();
  const p3 = renderPage3Contents();
  const p4 = renderPage4Timeline();
  const p5 = renderPage5Roadmap();
  const p6_28 = await renderInterleavedPart1();
  const p29 = renderPage29Treaties();
  const p30_31 = await renderWhosWhoPages();
  const p32_61 = await renderPart2FacingSpreads();
  const { quizPages: p62_69, answerPages: p70_71 } = renderQuizAndCompactKeys(quizSections4);
  const p72_73 = renderPages72And73Exam();
  const p74_77 = renderFillableTimelineOrganiserPages();
  const p79 = renderPage79DigitalHub(hubQr);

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
  const rasterMapHits = [...USED_ASSETS.values()]
    .map((u) => u.assetPath)
    .filter((p) => /\.(png|jpe?g|webp)$/i.test(p) && /map/i.test(path.basename(p)));

  console.log(`\n  [Gate 1] Commercial Rights: ${rightsReport.ok && rasterMapHits.length === 0 ? 'PASS' : 'FAIL'} (${rightsReport.images.length} unique assets, errors=${rightsReport.errors.length}, rasterMaps=${rasterMapHits.length})`);
  if (!rightsReport.ok || rasterMapHits.length > 0) {
    rightsReport.errors.forEach((e) => console.error('    RIGHTS ERROR:', e));
    rasterMapHits.forEach((m) => console.error('    RASTER MAP BLOCKED:', m));
    process.exit(1);
  }

  const p78 = renderPage78Provenance(rightsReport.images);
  const p80 = renderPage80BackGuide(backQr, rightsReport.images.length);

  const allPages = [
    p1, p2, p3, p4, p5,
    ...p6_28,
    p29,
    ...p30_31,
    ...p32_61,
    ...p62_69,
    ...p70_71,
    ...p72_73,
    ...p74_77,
    p78, p79, p80,
  ];
  if (allPages.length !== TOTAL_PAGES) {
    throw new Error(`Page count mismatch: expected ${TOTAL_PAGES}, got ${allPages.length}`);
  }

  const fullHtml = wrapDoc(allPages.join('\n'));
  if (ARGS.keepHtml) {
    fs.mkdirSync(path.dirname(ARGS.keepHtml), { recursive: true });
    fs.writeFileSync(ARGS.keepHtml, fullHtml, 'utf8');
  }

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: PAGE_W_PX, height: PAGE_H_PX, deviceScaleFactor: 2 });
    await page.emulateMediaType('print');
    await page.setContent(fullHtml, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    // v5 PER-PAGE COLUMN BALANCER (Part 1 visual pages):
    // auto-fits the left narrative font AND places the 3 movable sidebar blocks (Why It Matters, Key Figures,
    // Key Terms) in whichever column leaves the least leftover whitespace — never stretching any box.
    const fitStats = await page.evaluate(() => {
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
        const maxFs = parseFloat(L.dataset.fit || '13.2');
        const minFs = 10.8;
        L.style.justifyContent = 'flex-start';
        R.style.justifyContent = 'flex-start';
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
          let hi = 1.3;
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
        // Spread only the small residual evenly between blocks (no stretched boxes).
        L.style.justifyContent = 'space-between';
        R.style.justifyContent = 'space-between';
        out.push({ pgNo, fs: bestCfg.fs, rs: bestCfg.rs, mask: bestCfg.mask, sL: bestCfg.sL, sR: bestCfg.sR, ok: fits(L) && fits(R) });
      }
      return out;
    });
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

    // HARD DOM AUDITS (v4 STRICT — zero holes, zero crops, zero "Killer Facts" / "Colophon"!)
    const domAudit = await page.evaluate(() => {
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
      ];

      for (const s of secs) {
        const pg = Number(s.getAttribute('data-page'));
        const kind = s.getAttribute('data-kind');
        const ovfY = Math.round(s.scrollHeight - s.clientHeight);
        const ovfX = Math.round(s.scrollWidth - s.clientWidth);
        if (ovfY > 1 || ovfX > 1) overflows.push({ pg, kind, ovfX, ovfY });

        const innerCheck = s.querySelectorAll('.vr-col-l, .vr-col-r, .ak2-grid, .ak2-col, .prov2-grid, .bl-body, .rk-body, .fto-stack, .spec-grid-3');
        for (const ic of innerCheck) {
          if (ic.scrollHeight > ic.clientHeight + 2) overflows.push({ pg, kind: `${kind}:${ic.className}`, ovfY: Math.round(ic.scrollHeight - ic.clientHeight) });
        }

        s.querySelectorAll('img').forEach((im) => {
          if (!im.complete || im.naturalWidth === 0) brokenImgs.push({ pg, alt: im.alt });
        });

        // Strict zero-crop check on Part 1 hero visuals & interleaved Atlas maps!
        if (kind === 'visual-rev' || kind === 'atlas-map') {
          s.querySelectorAll('.vr-fig img, .atlas-fig img').forEach((im) => {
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

        // Strict bottom gap check (<= 85px) across ALL interior pages (incl. blurt, recall-key, p2, p3, p5, ko, ak, edition-details)!
        if (!['title', 'visual-rev'].includes(kind)) {
          const footer = s.querySelector('.run-foot');
          const body = s.querySelector('.page-body, .p2-body, .bl-body, .rk-body');
          if (footer && body) {
            const kids = [...body.children];
            let maxBot = 0;
            for (const ch of kids) {
              const r = ch.getBoundingClientRect();
              if (r.height > 0 && r.bottom > maxBot) maxBot = r.bottom;
            }
            const gap = Math.round(footer.getBoundingClientRect().top - maxBot);
            if (gap > 85) largeGaps.push({ pg, kind, gap });
          }
        }

        const txt = s.innerText || '';
        for (const [label, re] of bannedList) {
          if (re.test(txt)) bannedHits.push({ pg, label });
        }
        if (![2, 78].includes(pg)) {
          if (/\b(?:Public Domain|CC BY-SA|CC0(?:\s+1\.0)?)\b/i.test(txt)) {
            bannedHits.push({ pg, label: 'InlinePD/LicenceTag' });
          }
        }
        if (pg !== 2 && /\bblurt/i.test(txt)) {
          bannedHits.push({ pg, label: 'StrayBlurtLabel' });
        }
      }

      const p78Text = document.querySelector('.page[data-page="78"]')?.innerText || '';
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
      const quizStemFs = parseFloat(getComputedStyle(document.querySelector('.page[data-page="62"] .q-stem')).fontSize);
      const akRowFs = parseFloat(getComputedStyle(document.querySelector('.page[data-page="70"] .ak2-row')).fontSize);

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
        p78RawUrls,
        strayAsterisks: (document.body.innerText.match(/\*\*|\*/g) || []).length,
      };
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

    // Gate 6: Zero topic overlap between p.73 Knowledge Practice Stems & unseen mocks
    const stripCmdPrefix = (str) => String(str || '')
      .toLowerCase()
      .replace(/^explain one consequence of (the )?/i, '')
      .replace(/^write a narrative account analysing the key events (leading to |of |in )?(the )?/i, '')
      .replace(/^explain the importance of (the )?/i, '')
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const stopW = new Set(['the','of','to','in','for','and','a','an','from','leading','key','events','relations','between','israel','egypt','palestine','middle','east','conflict','war','years']);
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
    const colGaps = fitStats.filter((f) => !f.ok || f.sL > 80 || f.sR > 80);
    const rkBad = rkStats.filter((r) => !r.ok || r.residual > 120);
    const g4Pass =
      domAudit.avgBlurtMm >= 8.3 && domAudit.avgBlurtMm <= 8.7 &&
      domAudit.minBlLblFs >= 8.5 && domAudit.minBlH2Fs >= 11.5 &&
      domAudit.minVrFs >= 10.5 && domAudit.cropViolations.length === 0 &&
      colGaps.length === 0 && rkBad.length === 0 && domAudit.largeGaps.length === 0;

    console.log('\n=== 8 HARD AUTOMATED QUALITY GATES (v7 · 80p MASTER) ===');
    console.log(`  1. Rights & 0 Raster Maps:  ${rightsReport.ok && rasterMapHits.length === 0 ? 'PASS' : 'FAIL'} (${rightsReport.images.length} assets, rasterMaps=${rasterMapHits.length})`);
    console.log(`  2. Exact 80-Page Count:     ${domAudit.pageCount === TOTAL_PAGES ? 'PASS' : 'FAIL'} (${domAudit.pageCount})`);
    console.log(`  3. Zero Overflow & Broken:  ${domAudit.overflows.length === 0 && domAudit.brokenImgs.length === 0 ? 'PASS' : 'FAIL'} (ovf=${domAudit.overflows.length}, broken=${domAudit.brokenImgs.length})`, domAudit.overflows, domAudit.brokenImgs);
    console.log(`  4. Gaps, 0-Crop & Fonts:    ${g4Pass ? 'PASS' : 'FAIL'} (blurt=${domAudit.avgBlurtMm}mm, blLbl=${domAudit.minBlLblFs}px, blH2=${domAudit.minBlH2Fs}px, minVrFs=${domAudit.minVrFs}px, p5SubGap=${domAudit.p5MaxSubGap}px, qStem=${domAudit.quizStemFs}px, akRow=${domAudit.akRowFs}px, crops=${domAudit.cropViolations.length}, colGaps=${colGaps.length}, rkBad=${rkBad.length}, gaps=${domAudit.largeGaps.length})`, domAudit.cropViolations, colGaps, rkBad, domAudit.largeGaps);
    console.log(`  5. 80-Q Unique / 0 Pips:    ${totalQs === 80 && dupQs === 0 && pipHits === 0 ? 'PASS' : 'FAIL'} (total=${totalQs}, dupQ=${dupQs}, pips=${pipHits})`);
    console.log(`  6. Zero Mock Stem Overlap:  ${mockOverlaps.length === 0 ? 'PASS' : 'FAIL'} (${mockOverlaps.length})`, mockOverlaps);
    console.log(`  7. Banned / * / p78 URLs:   ${domAudit.bannedHits.length === 0 && badQrs.length === 0 && domAudit.strayAsterisks === 0 && domAudit.p78RawUrls === 0 ? 'PASS' : 'FAIL'} (banned=${domAudit.bannedHits.length}, badQrs=${badQrs.length}, stray*=${domAudit.strayAsterisks}, p78Urls=${domAudit.p78RawUrls})`, domAudit.bannedHits, badQrs);

    if (ARGS.previewDir) {
      fs.mkdirSync(ARGS.previewDir, { recursive: true });
      const shotPages = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 19, 21, 22, 23, 24, 25, 27, 28, 29, 30, 31, 32, 33, 60, 61, 62, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80];
      for (const pgNo of shotPages) {
        const el = await page.$(`.page[data-page="${pgNo}"]`);
        if (el) await el.screenshot({ path: path.join(ARGS.previewDir, `p${String(pgNo).padStart(2, '0')}.png`) });
      }
      console.log(`  Preview PNGs saved → ${ARGS.previewDir} (${shotPages.length} pages)`);
    }

    const intFailed =
      !rightsReport.ok || rasterMapHits.length > 0 || domAudit.pageCount !== TOTAL_PAGES ||
      domAudit.overflows.length > 0 || domAudit.brokenImgs.length > 0 || !g4Pass ||
      domAudit.bannedHits.length > 0 || domAudit.strayAsterisks > 0 || domAudit.p78RawUrls > 0 ||
      mockOverlaps.length > 0 || badQrs.length > 0 || dupQs > 0 || pipHits > 0;

    if (intFailed) {
      console.error('\n❌ INTERIOR GATE FAILED — fix issues before shipping PDFs.');
      process.exitCode = 1;
      return;
    }

    // Capture 3 sharp "Look Inside" miniatures (p.7 Visual, p.8 Full-Page 1947 Map, p.33 Blurt Sheet)
    const snapLookInside = async (pgNo) => {
      const el = await page.$(`.page[data-page="${pgNo}"]`);
      const png = await el.screenshot({ type: 'png' });
      const jpg = await sharp(png).resize({ width: 640 }).jpeg({ quality: 90 }).toBuffer();
      return `data:image/jpeg;base64,${jpg.toString('base64')}`;
    };
    const lookInsideUris = {
      v1: await snapLookInside(7),
      map: await snapLookInside(8),
      blurt: await snapLookInside(33),
    };

    // Emit 80p No-Bleed Interior PDF
    fs.mkdirSync(ARGS.outDir, { recursive: true });
    const intFile = `${CFG.fileBase}-Interior-80p-v7-8.5x11.pdf`;
    const intPath = path.join(ARGS.outDir, intFile);
    const intBuf = await page.pdf({
      width: `${TRIM_W_IN}in`,
      height: `${TRIM_H_IN}in`,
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
    const { uri: coverUri } = await loadImageUri(CFG.coverImage, { maxWidth: 2600, maxHeight: 1800, quality: 92, pageNo: 1, role: 'Wrap Front Plate' });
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
        bcBotMm: Number((((wrapRect.bottom - bc.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
        disBotMm: Number((((wrapRect.bottom - disclaim.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
        frBotMm: Number((((wrapRect.bottom - frFoot.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMm).toFixed(2)),
        upperToPhotoGapPx: Math.round(imgRect.top - hero.getBoundingClientRect().bottom),
        frImgDiff: Number(natDiff.toFixed(4)),
        strayBlurt: /\bblurt/i.test(covTxt),
        hasKT: /\bKT\s*\d/i.test(covTxt),
        hasBirthSuez: /birth of israel|suez/i.test(covTxt),
        hasFrontBalancedImpartial: /balanced|impartial/i.test(frontTxt),
      };
    }, dims.bleedIn * 25.4);

    const covPass =
      covAudit.ovX <= 1 && covAudit.ovY <= 1 &&
      covAudit.bcBg === 'rgb(255, 255, 255)' && covAudit.bcTxt === '' &&
      covAudit.spineTxt === '' &&
      covAudit.bcBotMm >= 6.35 && covAudit.disBotMm >= 6.35 && covAudit.frBotMm >= 6.35 &&
      covAudit.upperToPhotoGapPx >= 0 && covAudit.frImgDiff <= 0.04 &&
      !covAudit.strayBlurt && !covAudit.hasKT && !covAudit.hasBirthSuez && !covAudit.hasFrontBalancedImpartial;

    console.log(`  8. Wrap Cover Gate:         ${covPass ? 'PASS' : 'FAIL'}`, JSON.stringify(covAudit));
    if (ARGS.previewDir) {
      await cPage.screenshot({ path: path.join(ARGS.previewDir, 'kdp_wrap_cover.png') });
    }
    if (!covPass) {
      process.exitCode = 1;
      throw new Error(`Wrap cover gate failed: ${JSON.stringify(covAudit)}`);
    }

    const covFile = `${CFG.fileBase}-Wrap-Cover-80p-v7-8.5x11.pdf`;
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

    const sheetPath = path.join(ARGS.outDir, 'KDP_UPLOAD_SHEET_CME_COLOUR_80P_V7.md');
    fs.writeFileSync(sheetPath, buildUploadSheetMd(dims, intFile, covFile, rightsReport.images.length), 'utf8');
    fs.writeFileSync(path.join(ARGS.outDir, 'COMMERCIAL_RIGHTS_AUDIT.json'), JSON.stringify({ ...rightsReport, creditsHtml: undefined }, null, 2), 'utf8');
    console.log(`✅ UPLOAD SHEET: ${sheetPath}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌ FATAL:', err);
  process.exit(1);
});
