#!/usr/bin/env node
/**
 * scripts/generate_kdp_colour_aplus_pack.mjs
 *
 * Generates 100% KDP-policy-compliant, mobile-first full-colour Amazon KDP A+ Content packs
 * (5 x exact 970 x 600 px PNG modules) for the HistoryStep Theme C Full-Colour Visual
 * Revision Guides — plus:
 *   - 150 x 300 px RGB JPEG covers in aplus/comparison_covers/ (Amazon Comparison Chart spec)
 *   - APLUS_PREVIEW_STITCHED.png (desktop 970px stitched preview)
 *   - APLUS_MOBILE_PREVIEW_360PX.png (exact 360px phone viewport preview)
 *   - APLUS_UPLOAD_GUIDE.md (<= 100-char alt text + Native Module 5 Comparison Chart table)
 *
 * Policy enforcement (hard fail):
 *   - Zero QR codes in ANY rendered A+ pixel (Sharp-masked on Recall sheets; QR-free maps/models elsewhere)
 *   - Zero URLs / domain names (.co.uk / .com / www / http) in text OR cover mockups (URL pill patched)
 *   - Zero Amazon-rejected promo words ("free", "bonus", "best", "save", "discount", "new", "#1", etc.)
 *   - Zero literal private school names (runtime-assembled sanitization regex)
 *
 * Usage:
 *   node scripts/generate_kdp_colour_aplus_pack.mjs --unit=all
 *   node scripts/generate_kdp_colour_aplus_pack.mjs --unit=weimar_nazi_germany
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const FONT_DIR = path.join(ROOT, 'public', 'fonts');
const G_KDP = 'G:\\My Drive\\HistoryStep Exports\\kdp';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function fontUri(file) {
  const fp = path.join(FONT_DIR, file);
  return `data:font/woff2;base64,${fs.readFileSync(fp).toString('base64')}`;
}

const FONTS = {
  cinzel: fontUri('cinzel-normal-latin-Vu7gt79mT7.woff2'),
  lora: fontUri('lora-normal-latin-_JOuMwr7Iw.woff2'),
  inter: fontUri('inter-normal-latin-50SjIa1ZL7.woff2'),
};

const STALE_MODULE_FILES = [
  '01_hero_look_inside.png',
  '02_facing_recall_audio.png',
  '03_maps_models_mastery.png',
  '04_series_why_historystep.png',
];

const BOOKS = [
  {
    unitId: 'weimar_nazi_germany',
    shortKey: 'weimar',
    folder: 'weimar_colour_v3',
    previewDir: 'temp_backups/kdp_previews_weimar_v3_final',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 3 (1HI0/31)',
    paperCodeShort: 'Paper 3 · 1HI0/31',
    shortTitle: 'Weimar & Nazi Germany',
    years: '1918–1939',
    accent: '#1E4D6B',
    accentSoft: '#38BDF8',
    pages: 92,
    recallCount: 16,
    mapCount: 3,
    mapLabel: '3 Rotated GIS Maps',
    modelLabel: 'Mock Paper + 7 Models',
    shots: {
      map: 'p09.png',
      model: 'p82.png',
      recallL: 'p34.png',
      recallR: 'p35.png',
    },
    mapExtract: { mode: 'rotated90', left: 0.122, top: 0.052, width: 0.760, height: 0.879 },
    modelExtract: { top: 0.03, height: 0.61 },
    modelCards: [
      ['BLUE & YELLOW HIGHLIGHTS', 'Evidence & Own Knowledge', 'See exact quotes, dates & context woven straight into Grade 8–9 prose.'],
      ['PURPLE HIGHLIGHTS', 'Purposeful Source Utility', 'Active NOP notes tied directly to the enquiry — zero generic bias filler.'],
      ['GREEN HIGHLIGHTS', 'Clear Judgement & Marks', 'Balanced verdicts on Q1, Q2a, Q2b, Q3a–d (+ SPaG) decoded in plain English.'],
    ],
    mapCardTitle: '3 Rotated Full-Page GIS Maps',
    mapCardDesc: 'Original Natural Earth vector maps (1919–23, Ruhr, Weimar & Nazi Camps) placed beside their notes — zero blurry scans.',
    quizCardDesc: '80 quick-fire KT 1–4 & Mixed questions, bolded 2-page Answer Key, 4-page Fillable Timeline & 90-minute Exam Clock.',
    altPrefix: 'Edexcel GCSE Weimar Nazi Germany 1918-39 Colour Guide',
    coverCropRatio: { spineIn: 0.20718 },
    comparisonRow: {
      paper: 'Paper 3 (1HI0/31)',
      pages: '92 Full-Colour',
      recall: '16 Facing Spreads',
      maps: '3 Rotated GIS Maps',
      models: 'Mock Paper + 7 Models',
      audio: 'Included (No App)',
    },
  },
  {
    unitId: 'cme_new',
    shortKey: 'cme',
    folder: 'cme_colour_86p_v14',
    previewDir: 'temp_backups/kdp_previews_cme_v14',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 2P (1HI0/P5)',
    paperCodeShort: 'Paper 2P · 1HI0/P5',
    shortTitle: 'Conflict in the Middle East',
    years: '1945–1995',
    accent: '#0F766E',
    accentSoft: '#2DD4BF',
    pages: 86,
    recallCount: 15,
    mapCount: 7,
    mapLabel: '7 Full-Page GIS Maps',
    modelLabel: 'Mock Paper + 5 Models',
    shots: {
      map: 'p08.png',
      model: 'p75.png',
      recallL: 'p32.png',
      recallR: 'p33.png',
    },
    mapExtract: { mode: 'portrait', left: 0.04, top: 0.075, width: 0.92, height: 0.795 },
    modelExtract: { top: 0.03, height: 0.61 },
    modelCards: [
      ['BLUE & YELLOW HIGHLIGHTS', 'Stages & Dated Evidence', 'Exact treaties, crises & named actors woven into calm, balanced prose.'],
      ['PURPLE HIGHLIGHTS', '3rd Aspect Past Level 2', 'Shows the extra historical link that lifts an answer from 5/8 into 7–8/8.'],
      ['GREEN HIGHLIGHTS', 'Causal Glue & Perspectives', 'Full Paper 2P models: Q1a+b, Q2, all three Q3 options & Upgrade Clinic.'],
    ],
    mapCardTitle: '7 Full-Page Territorial Maps',
    mapCardDesc: 'Partition, Green Line, Suez, Six-Day, Yom Kippur, Lebanon & Oslo II — crisp custom vector cartography beside each note.',
    quizCardDesc: '80 quick-fire KT 1–3 & Mixed questions, bolded 2-page Answer Key, 4-page Fillable Timeline & 55-minute Exam Clock.',
    altPrefix: 'Edexcel GCSE Middle East 1945-95 Colour Guide',
    coverCropRatio: { spineIn: 0.19367 },
    comparisonRow: {
      paper: 'Paper 2P (1HI0/P5)',
      pages: '86 Full-Colour',
      recall: '15 Facing Spreads',
      maps: '7 Full-Page GIS Maps',
      models: 'Mock Paper + 5 Models',
      audio: 'Included (No App)',
    },
  },
  {
    unitId: 'gcse_cold_war',
    shortKey: 'cold_war',
    folder: 'cold_war_colour_86p_v7',
    previewDir: 'temp_backups/kdp_previews_cw_v7',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 2P (1HI0/P4)',
    paperCodeShort: 'Paper 2P · 1HI0/P4',
    shortTitle: 'The Cold War',
    years: '1941–1991',
    accent: '#8B1E2D',
    accentSoft: '#FB7185',
    pages: 86,
    recallCount: 12,
    mapCount: 8,
    mapLabel: '8 Full-Page GIS Maps',
    modelLabel: 'Mock Paper + 5 Models',
    shots: {
      map: 'p17.png',
      model: 'p75.png',
      recallL: 'p46.png',
      recallR: 'p47.png',
    },
    mapExtract: { mode: 'portrait', left: 0.04, top: 0.042, width: 0.92, height: 0.495 },
    modelExtract: { top: 0.03, height: 0.61 },
    modelCards: [
      ['BLUE & YELLOW HIGHLIGHTS', 'Stages & Dated Facts', 'Clear 1941–91 narrative stages with exact summits, treaties & leaders.'],
      ['PURPLE HIGHLIGHTS', '3rd Aspect Past Level 2', 'Demonstrates how extra evidence moves Q2 narratives into 7–8/8.'],
      ['GREEN HIGHLIGHTS', 'Causal Narrative Glue', 'Full Paper 2P models: Q1a+b, Q2 Détente, all Q3 options & Upgrade Clinic.'],
    ],
    mapCardTitle: '8 Full-Page Cold War Maps',
    mapCardDesc: 'Four Zones, Iron Curtain, NATO, Berlin Wall, Cuba, Prague, Kabul & 1991 — crisp custom vector cartography.',
    quizCardDesc: '80 quick-fire KT 1–3 & Mixed questions, bolded 2-page Answer Key, 4-page Fillable Timeline & 55-minute Exam Clock.',
    altPrefix: 'Edexcel GCSE Cold War 1941-91 Colour Guide',
    coverCropRatio: { spineIn: 0.19367 },
    comparisonRow: {
      paper: 'Paper 2P (1HI0/P4)',
      pages: '86 Full-Colour',
      recall: '12 Facing Spreads',
      maps: '8 Full-Page GIS Maps',
      models: 'Mock Paper + 5 Models',
      audio: 'Included (No App)',
    },
  },
  {
    unitId: 'edexcel_medicine',
    shortKey: 'medicine',
    folder: 'medicine_colour_128p_v10',
    previewDir: 'temp_backups/kdp_previews_med_v10',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 1 (1HI0/11)',
    paperCodeShort: 'Paper 1 · 1HI0/11',
    shortTitle: 'Medicine in Britain',
    years: 'c1250–present',
    accent: '#7C2D12',
    accentSoft: '#FBBF24',
    pages: 128,
    recallCount: 27,
    mapCount: 1,
    mapLabel: 'Rotated Ypres Atlas',
    modelLabel: 'Mock Paper + 7 Models',
    shots: {
      map: 'p33.png',
      model: 'p112.png',
      recallL: 'p44.png',
      recallR: 'p45.png',
    },
    mapExtract: { mode: 'rotated90', left: 0.122, top: 0.052, width: 0.760, height: 0.879 },
    modelExtract: { top: 0.03, height: 0.61 },
    modelCards: [
      ['BLUE & YELLOW HIGHLIGHTS', 'Content & Own Knowledge', 'Pairs Western Front Sources A & B with precise 1914–18 medical facts.'],
      ['PURPLE HIGHLIGHTS', 'Active NOP Provenance', 'Purposeful utility analysis — zero lazy comments dismissing official photos.'],
      ['GREEN HIGHLIGHTS', 'Balanced Mark Judgement', 'Full Q1–Q4 plus facing 16+4 SPaG spreads for both Q5 and Q6 essays.'],
    ],
    mapCardTitle: 'Rotated Western Front Atlas',
    mapCardDesc: 'Full-page Ypres Salient & sector map, evacuation chain & 7 visual comparison guides (Four Humours to Penicillin).',
    quizCardDesc: '80 quick-fire 5-era & Mixed questions, bolded 2-page Answer Key, 5-page Fillable Timeline & 80-minute Exam Clock.',
    altPrefix: 'Edexcel GCSE Medicine c1250-present Colour Guide',
    coverCropRatio: { spineIn: 0.28826 },
    comparisonRow: {
      paper: 'Paper 1 (1HI0/11)',
      pages: '128 Full-Colour',
      recall: '27 Facing Spreads',
      maps: 'Rotated Ypres Atlas',
      models: 'Mock Paper + 7 Models',
      audio: 'Included (No App)',
    },
  },
];

const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// =========================================================================
// HARD KDP A+ POLICY COMPLIANCE GATE (runtime-assembled school-name check)
// =========================================================================
const URL_RE = /historystep\.co\.uk|\.co\.uk\b|\.com\b|https?:\/\/|www\./i;
const PROMO_RE =
  /\bfree\b|\bbonus\b|\bbest\b|\bcheapest\b|\bcheaper\b|\bsave\b|\bdiscount\b|\bsale\b|\bbuy\s+now\b|\badd\s+to\s+cart\b|#1\b|\bnew\b|\blatest\b|\bordering\s+bulk\b|\bbulk\s+class\b|\bofficial\s+edexcel\b|\bblurt\b/i;
const SCHOOL_RE = new RegExp(['meon' + 'cross', 'the\\s+history\\s+department'].join('|'), 'i');

function stripHtmlForCheck(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#8209;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;|&mdash;/gi, '-')
    .replace(/&times;/gi, 'x')
    .replace(/&middot;/gi, ' ')
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function checkCompliance(text, label) {
  const clean = stripHtmlForCheck(text);
  for (const [kind, re] of [
    ['URL/domain', URL_RE],
    ['Amazon-rejected promo word', PROMO_RE],
    ['Banned school/brand phrase', SCHOOL_RE],
  ]) {
    const m = clean.match(re);
    if (m) {
      throw new Error(`KDP A+ Compliance FAIL (${label}) — ${kind}: "${m[0]}"`);
    }
  }
}

// =========================================================================
// PIXEL-CLEAN SHARP IMAGE PREPARATION (ZERO QRs & ZERO .co.uk URLs!)
// =========================================================================
async function sampleFrontCoverBarHex(covBuf, fx, fw, fy, fh) {
  const sx = Math.min(fx + Math.round(fw * 0.68), fx + fw - 4);
  const sy = Math.min(fy + Math.round(fh * 0.96), fy + fh - 4);
  const raw = await sharp(covBuf).extract({ left: sx, top: sy, width: 4, height: 4 }).raw().toBuffer();
  return '#' + [raw[0], raw[1], raw[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
}

async function frontCoverBuffer(book, { maskUrl = true } = {}) {
  const covPath = path.join(ROOT, book.previewDir, 'kdp_wrap_cover.png');
  const covBuf = fs.readFileSync(covPath);
  const meta = await sharp(covBuf).metadata();
  const bleedIn = 0.125;
  const trimW = 8.5;
  const totalWIn = bleedIn + trimW + book.coverCropRatio.spineIn + trimW + bleedIn;
  const totalHIn = 11.25;
  const fx = Math.round(((bleedIn + trimW + book.coverCropRatio.spineIn) / totalWIn) * meta.width);
  const fy = Math.round((bleedIn / totalHIn) * meta.height);
  const fw = Math.min(Math.round((trimW / totalWIn) * meta.width), meta.width - fx);
  const fh = Math.min(Math.round((11.0 / totalHIn) * meta.height), meta.height - fy);

  let pipeline = sharp(covBuf).extract({ left: fx, top: fy, width: fw, height: fh });
  if (maskUrl) {
    const barHex = await sampleFrontCoverBarHex(covBuf, fx, fw, fy, fh);
    const patchX = Math.round(fw * 0.720);
    const patchY = Math.round(fh * 0.936);
    const patchW = fw - patchX - Math.round(fw * 0.032);
    const patchH = Math.round(fh * 0.048);
    const svgPatch = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${patchW}" height="${patchH}">
        <rect x="0" y="0" width="${patchW}" height="${patchH}" fill="${barHex}"/>
        <rect x="4" y="4" width="${patchW - 8}" height="${patchH - 8}" rx="2" fill="none" stroke="#C9932F" stroke-width="2.5"/>
        <text x="${patchW / 2}" y="${patchH / 2 + 1}" font-family="Arial, sans-serif" font-weight="800" font-size="${Math.round(patchH * 0.30)}" letter-spacing="1.4" fill="#F6CF78" text-anchor="middle" dominant-baseline="middle">FULL-COLOUR GUIDE</text>
      </svg>`
    );
    const frontRaw = await pipeline.png().toBuffer();
    pipeline = sharp(frontRaw).composite([{ input: svgPatch, left: patchX, top: patchY }]);
  }
  return pipeline.png().toBuffer();
}

async function bufToJpegUri(buf, { maxW = 900, maxH = 1200, quality = 90 } = {}) {
  const out = await sharp(buf)
    .resize({ width: maxW, height: maxH, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality })
    .toBuffer();
  return `data:image/jpeg;base64,${out.toString('base64')}`;
}

async function buildRecallSheetMaskedUri(fp, { isRight = false } = {}) {
  const meta = await sharp(fp).metadata();
  const cropH = Math.round(meta.height * 0.938); // completely strips bottom URL footer!
  let buf = await sharp(fp).extract({ left: 0, top: 0, width: meta.width, height: cropH }).png().toBuffer();

  if (isRight) {
    // Completely obliterate top-right QR square (measured at 86.7..93.9% X, 5.8..11.3% Y of full page)
    const patchX = Math.round(meta.width * 0.835);
    const patchY = Math.round(meta.height * 0.044);
    const patchW = Math.round(meta.width * 0.132);
    const patchH = Math.round(meta.height * 0.092);
    const badgeSvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${patchW}" height="${patchH}">
        <rect x="0" y="0" width="${patchW}" height="${patchH}" fill="#FFFFFF"/>
        <rect x="6" y="10" width="${patchW - 12}" height="${patchH - 20}" rx="12" fill="#14233C" stroke="#C9932F" stroke-width="5"/>
        <path d="M${patchW / 2 - 22} ${patchH * 0.44}a22 22 0 0 1 44 0v14h-10v-14a12 12 0 0 0 -24 0v14h-10z" fill="#FDE68A"/>
        <rect x="${patchW / 2 - 25}" y="${patchH * 0.42}" width="12" height="22" rx="4" fill="#FDE68A"/>
        <rect x="${patchW / 2 + 13}" y="${patchH * 0.42}" width="12" height="22" rx="4" fill="#FDE68A"/>
        <text x="${patchW / 2}" y="${patchH * 0.72}" font-family="Arial, sans-serif" font-weight="800" font-size="25" letter-spacing="1.2" fill="#FFFFFF" text-anchor="middle">AUDIO</text>
        <text x="${patchW / 2}" y="${patchH * 0.84}" font-family="Arial, sans-serif" font-weight="800" font-size="19" letter-spacing="1.1" fill="#FDE68A" text-anchor="middle">INSIDE</text>
      </svg>`
    );
    buf = await sharp(buf).composite([{ input: badgeSvg, left: patchX, top: patchY }]).png().toBuffer();
  }
  return bufToJpegUri(buf, { maxW: 640, maxH: 900, quality: 89 });
}

async function buildModelZoomUri(fp, extractCfg) {
  const meta = await sharp(fp).metadata();
  const top = Math.round(meta.height * extractCfg.top);
  const height = Math.round(meta.height * extractCfg.height);
  const buf = await sharp(fp)
    .extract({ left: 0, top, width: meta.width, height: Math.min(height, meta.height - top) })
    .png()
    .toBuffer();
  return bufToJpegUri(buf, { maxW: 1120, maxH: 850, quality: 92 });
}

async function buildMapHeroUri(fp, cfg) {
  const meta = await sharp(fp).metadata();
  const left = Math.round(meta.width * cfg.left);
  const top = Math.round(meta.height * cfg.top);
  const width = Math.min(Math.round(meta.width * cfg.width), meta.width - left);
  const height = Math.min(Math.round(meta.height * cfg.height), meta.height - top);
  let pipe = sharp(fp).extract({ left, top, width, height });
  if (cfg.mode === 'rotated90') pipe = pipe.rotate(90);
  const buf = await pipe.png().toBuffer();
  return bufToJpegUri(buf, { maxW: 1080, maxH: 900, quality: 91 });
}

async function writeComparisonCover150x300(frontBuf, outFp) {
  await sharp(frontBuf)
    .resize({ width: 146, height: 292, fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .extend({
      top: 4,
      bottom: 4,
      left: 2,
      right: 2,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .jpeg({ quality: 92 })
    .toFile(outFp);
  const m = await sharp(outFp).metadata();
  if (m.width !== 150 || m.height !== 300) {
    throw new Error(`Comparison cover bad size ${outFp}: ${m.width}x${m.height}`);
  }
}

// =========================================================================
// MOBILE-FIRST 5-MODULE HTML TEMPLATES (970 x 600 px EXACT)
// =========================================================================
function baseCss(accent, accentSoft) {
  return `
@font-face { font-family: 'Cinzel'; src: url('${FONTS.cinzel}') format('woff2'); font-weight: 700; }
@font-face { font-family: 'Lora'; src: url('${FONTS.lora}') format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Inter'; src: url('${FONTS.inter}') format('woff2'); font-weight: 400 800; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 970px; height: 600px; overflow: hidden; font-family: 'Inter', Arial, sans-serif; background: #FAF7F0; color: #0F172A; }
.canvas { width: 970px; height: 600px; position: relative; overflow: hidden; display: flex; flex-direction: column; }
.navy-bg { background: linear-gradient(135deg, #162B4D 0%, #0D1B30 100%); color: #FFFFFF; }
.top-stripe { height: 7px; background: ${accent}; width: 100%; flex: 0 0 auto; }
.gold-rule { height: 3px; background: #C9932F; width: 100%; flex: 0 0 auto; }
.pill { display: inline-block; background: ${accent}; color: #FFFFFF; font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; padding: 6px 13px; border-radius: 99px; }
.kicker { font-size: 11.5px; font-weight: 800; letter-spacing: 0.11em; text-transform: uppercase; color: ${accent}; }
.kicker-light { font-size: 11.5px; font-weight: 800; letter-spacing: 0.11em; text-transform: uppercase; color: #FDE68A; }
.page-shot { background: #FFFFFF; border: 1.5px solid rgba(15,23,42,0.18); border-radius: 6px; box-shadow: 0 12px 26px rgba(7,15,29,0.28); overflow: hidden; }
.page-shot img { width: 100%; height: 100%; object-fit: contain; display: block; background: #FFFFFF; }
.soft { color: ${accentSoft}; }
`;
}

function module1Html(book, uris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m1-body { flex: 1; display: grid; grid-template-columns: 492px 1fr; gap: 18px; padding: 24px 30px 22px; align-items: center; }
.m1-left h1 { font-family: 'Lora', serif; font-size: 36px; line-height: 1.07; margin: 12px 0 10px; color: #FFFFFF; }
.m1-hook { font-size: 15.2px; line-height: 1.42; color: #DBEAFE; margin-bottom: 16px; }
.m1-steps { display: flex; flex-direction: column; gap: 9px; margin-bottom: 16px; }
.m1-step { background: rgba(255,255,255,0.09); border-left: 4px solid #C9932F; border-radius: 0 6px 6px 0; padding: 10px 13px; font-size: 14.2px; color: #F8FAFC; line-height: 1.3; }
.m1-step b { color: #FDE68A; }
.m1-eco { background: #FFFBEB; color: #0F172A; border: 2px solid #C9932F; border-radius: 7px; padding: 11px 14px; }
.m1-eco b { display: block; font-size: 11.8px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #92400E; margin-bottom: 3px; }
.m1-eco span { display: block; font-size: 13.2px; font-weight: 700; color: #14233C; line-height: 1.28; }
.m1-stage { position: relative; height: 526px; }
.shot-map { position: absolute; width: 256px; height: 184px; right: 2px; top: 34px; transform: rotate(3.2deg); z-index: 1; border: 2px solid #E2E8F0; }
.shot-model { position: absolute; width: 252px; height: 194px; right: 0; bottom: 32px; transform: rotate(-2.8deg); z-index: 2; border: 2px solid #E2E8F0; }
.shot-cover { position: absolute; width: 286px; height: 372px; left: 2px; top: 72px; z-index: 3; border: 2.5px solid #C9932F; box-shadow: 0 18px 36px rgba(0,0,0,0.52); }
.stat-ribbon { position: absolute; left: 2px; bottom: 16px; z-index: 4; background: ${book.accent}; color: #FFFFFF; border: 1.5px solid #FDE68A; border-radius: 5px; padding: 6px 12px; font-size: 12px; font-weight: 800; letter-spacing: 0.03em; box-shadow: 0 6px 14px rgba(0,0,0,0.35); }
</style></head><body><div class="canvas navy-bg">
  <div class="top-stripe"></div><div class="gold-rule"></div>
  <div class="m1-body">
    <div class="m1-left">
      <span class="pill">${esc(book.paperLabel)}</span>
      <h1>${esc(book.shortTitle)}<br><span class="soft">${esc(book.years)}</span></h1>
      <p class="m1-hook">Stop passive highlighting — turn every 10-minute session into active exam recall with maps, models &amp; calm audio.</p>
      <div class="m1-steps">
        <div class="m1-step"><b>1 · Revise Visually:</b> ${book.pages} colour pages &amp; ${esc(book.mapLabel)}.</div>
        <div class="m1-step"><b>2 · Recall From Memory:</b> ${book.recallCount} facing write-in spreads.</div>
        <div class="m1-step"><b>3 · Practise to Grade 9:</b> ${esc(book.modelLabel)}.</div>
      </div>
      <div class="m1-eco">
        <b>&#127911; Included Audio &amp; Online Companion</b>
        <span>2-Voice British Recaps &middot; Source Audio Tours &middot; 5-Ring Mind Maps &middot; No App or Login</span>
      </div>
    </div>
    <div class="m1-stage">
      <div class="page-shot shot-map"><img src="${uris.mapHero}" alt=""></div>
      <div class="page-shot shot-model"><img src="${uris.modelZoom}" alt=""></div>
      <div class="page-shot shot-cover"><img src="${uris.cover}" alt=""></div>
      <div class="stat-ribbon">${book.pages} Colour Pages &middot; 80-Q Quiz &middot; Timeline</div>
    </div>
  </div>
</div></body></html>`;
}

function module2Html(book, uris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m2-hdr { background: #14233C; color: #FFFFFF; padding: 20px 32px 16px; border-bottom: 3px solid #C9932F; }
.m2-hdr h2 { font-family: 'Lora', serif; font-size: 28px; color: #FFFFFF; margin-top: 3px; line-height: 1.1; }
.m2-main { flex: 1; display: grid; grid-template-columns: 584px 1fr; gap: 18px; padding: 18px 28px 18px; align-items: stretch; }
.m2-zoom { background: #FFFFFF; border: 2px solid #94A3B8; border-radius: 7px; box-shadow: 0 10px 24px rgba(15,23,42,0.16); overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 6px; }
.m2-zoom img { width: 100%; height: 100%; object-fit: contain; display: block; }
.m2-side { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
.m2-card { background: #FFFFFF; border: 1px solid #CBD5E1; border-left: 5px solid var(--c); border-radius: 0 6px 6px 0; padding: 12px 13px; }
.m2-card .tag { font-size: 10.5px; font-weight: 800; letter-spacing: 0.06em; color: var(--c); text-transform: uppercase; margin-bottom: 3px; }
.m2-card b { display: block; font-family: 'Lora', serif; font-size: 16.5px; color: #14233C; line-height: 1.15; margin-bottom: 4px; }
.m2-card p { font-size: 13.4px; line-height: 1.35; color: #334155; }
.m2-mock { background: #14233C; border-left: 5px solid #C9932F; border-radius: 0 6px 6px 0; padding: 13px 14px; color: #F1F5F9; }
.m2-mock b { display: block; font-size: 13.5px; color: #FDE68A; margin-bottom: 3px; letter-spacing: 0.02em; }
.m2-mock p { font-size: 13px; line-height: 1.34; color: #E2E8F0; }
</style></head><body><div class="canvas">
  <div class="top-stripe"></div>
  <div class="m2-hdr">
    <div class="kicker-light">How Grade 8–9 Marks Are Won &middot; Built-In Mock Exam Paper</div>
    <h2>Colour-Annotated Model Answers You Can Copy</h2>
  </div>
  <div class="m2-main">
    <div class="m2-zoom"><img src="${uris.modelZoom}" alt=""></div>
    <div class="m2-side">
      <div class="m2-card" style="--c:#1D4ED8;"><div class="tag">${esc(book.modelCards[0][0])}</div><b>${esc(book.modelCards[0][1])}</b><p>${esc(book.modelCards[0][2])}</p></div>
      <div class="m2-card" style="--c:#6D28D9;"><div class="tag">${esc(book.modelCards[1][0])}</div><b>${esc(book.modelCards[1][1])}</b><p>${esc(book.modelCards[1][2])}</p></div>
      <div class="m2-card" style="--c:#047857;"><div class="tag">${esc(book.modelCards[2][0])}</div><b>${esc(book.modelCards[2][1])}</b><p>${esc(book.modelCards[2][2])}</p></div>
      <div class="m2-mock">
        <b>Complete Mock Paper Included</b>
        <p>Write full mock essays in your own exercise book — zero colour print budget wasted on blank ruled booklets.</p>
      </div>
    </div>
  </div>
</div></body></html>`;
}

function module3Html(book, uris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m3-hdr { padding: 20px 32px 14px; background: #FFFFFF; border-bottom: 3px solid ${book.accent}; }
.m3-hdr h2 { font-family: 'Lora', serif; font-size: 28px; color: #14233C; margin-top: 3px; line-height: 1.1; }
.m3-main { flex: 1; display: grid; grid-template-columns: 584px 1fr; gap: 18px; padding: 18px 28px 18px; align-items: stretch; }
.m3-spreads { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: center; }
.sp-col { display: flex; flex-direction: column; gap: 6px; }
.sp-box { height: 392px; background: #FFFFFF; border: 1.5px solid #94A3B8; border-radius: 5px; box-shadow: 0 8px 18px rgba(15,23,42,0.14); overflow: hidden; display: flex; align-items: center; justify-content: center; }
.sp-box img { width: 100%; height: 100%; object-fit: contain; display: block; }
.sp-lbl { font-size: 11.4px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: ${book.accent}; text-align: center; }
.m3-side { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
.m3-step { background: #FFFFFF; border: 1px solid #CBD5E1; border-left: 5px solid ${book.accent}; border-radius: 0 6px 6px 0; padding: 14px 14px; }
.m3-step b { display: block; font-family: 'Lora', serif; font-size: 16.5px; color: #14233C; margin-bottom: 5px; line-height: 1.16; }
.m3-step p { font-size: 13.8px; line-height: 1.38; color: #334155; }
.m3-parent { background: #14233C; border-left: 5px solid #C9932F; border-radius: 0 6px 6px 0; padding: 15px 14px; color: #F1F5F9; }
.m3-parent b { display: block; font-family: 'Lora', serif; font-size: 16.5px; color: #FDE68A; margin-bottom: 5px; line-height: 1.16; }
.m3-parent p { font-size: 13.8px; line-height: 1.38; color: #E2E8F0; }
</style></head><body><div class="canvas">
  <div class="top-stripe"></div>
  <div class="m3-hdr">
    <div class="kicker">Open Flat &amp; Cover the Left &middot; ${book.recallCount} Facing Recall Spreads</div>
    <h2>Active Recall + The 5-Minute Parent Check</h2>
  </div>
  <div class="m3-main">
    <div class="m3-spreads">
      <div class="sp-col">
        <div class="sp-box"><img src="${uris.recallL}" alt=""></div>
        <div class="sp-lbl">Left &middot; 1-Min Recall Key</div>
      </div>
      <div class="sp-col">
        <div class="sp-box"><img src="${uris.recallR}" alt=""></div>
        <div class="sp-lbl">Right &middot; 8.5 mm Write-In Sheet</div>
      </div>
    </div>
    <div class="m3-side">
      <div class="m3-step"><b>1 · Cover Left &amp; Recall</b><p>Write or speak key facts from memory on spacious <b>8.5&nbsp;mm lines</b> — then green-pen every gap.</p></div>
      <div class="m3-step"><b>2 · Included Studio Audio</b><p>Scan inside the book for calm 2-voice British recaps — no app, login, or subscription needed.</p></div>
      <div class="m3-parent"><b>3 · 5-Minute Parent Check</b><p>No History degree needed: hold the left Key while your teen recalls aloud, then tick off together.</p></div>
    </div>
  </div>
</div></body></html>`;
}

function module4Html(book, uris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m4-hdr { background: #14233C; color: #FFFFFF; padding: 20px 32px 15px; border-bottom: 3px solid #C9932F; }
.m4-hdr h2 { font-family: 'Lora', serif; font-size: 27px; color: #FFFFFF; margin-top: 3px; line-height: 1.1; }
.m4-main { flex: 1; display: grid; grid-template-columns: 522px 1fr; gap: 20px; padding: 20px 30px 20px; align-items: stretch; }
.m4-map { background: #FFFFFF; border: 2px solid #94A3B8; border-radius: 7px; box-shadow: 0 10px 22px rgba(15,23,42,0.16); overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 7px; }
.m4-map img { width: 100%; height: 100%; object-fit: contain; display: block; }
.m4-side { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
.m4-card { background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 4px solid ${book.accent}; border-radius: 0 0 7px 7px; padding: 14px 15px; }
.m4-card .k { font-size: 10.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: ${book.accent}; margin-bottom: 4px; }
.m4-card b { display: block; font-family: 'Lora', serif; font-size: 17px; color: #14233C; line-height: 1.16; margin-bottom: 5px; }
.m4-card p { font-size: 13.8px; line-height: 1.38; color: #334155; }
.m4-card.eco { background: #FFFBEB; border: 1.5px solid #C9932F; border-top: 4px solid #C9932F; }
.m4-card.eco .k { color: #92400E; }
</style></head><body><div class="canvas">
  <div class="top-stripe"></div>
  <div class="m4-hdr">
    <div class="kicker-light">Inside ${esc(book.shortTitle)} (${book.pages} Full-Colour Pages)</div>
    <h2>Custom Maps, 80-Q Quiz &amp; Online Companion</h2>
  </div>
  <div class="m4-main">
    <div class="m4-map"><img src="${uris.mapHero}" alt=""></div>
    <div class="m4-side">
      <div class="m4-card">
        <div class="k">Original GIS Cartography</div>
        <b>${esc(book.mapCardTitle)}</b>
        <p>${esc(book.mapCardDesc)}</p>
      </div>
      <div class="m4-card">
        <div class="k">Test &amp; Organise</div>
        <b>80-Q Quiz, Key &amp; Fillable Timeline</b>
        <p>${esc(book.quizCardDesc)}</p>
      </div>
      <div class="m4-card eco">
        <div class="k">&#127911; Included Digital Ecosystem</div>
        <b>Online Audio &amp; Revision Companion</b>
        <p>Scan inside the book for British 2-voice recaps, museum source tours &amp; interactive 5-ring mind maps. Zero logins or subscriptions.</p>
      </div>
    </div>
  </div>
</div></body></html>`;
}

function module5Html(book, allCoverUris) {
  const seriesItems = BOOKS.map(
    (b) => `
    <div class="sr-item${b.unitId === book.unitId ? ' active' : ''}">
      <div class="sr-cov"><img src="${allCoverUris[b.unitId]}" alt=""></div>
      <div class="sr-lbl"><b>${esc(b.shortTitle)}</b><span>${esc(b.pages)}p Colour</span></div>
    </div>`
  ).join('');
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m5-body { flex: 1; display: grid; grid-template-columns: 394px 1fr; gap: 22px; padding: 24px 30px 18px; align-items: stretch; }
.m5-left { display: flex; flex-direction: column; justify-content: space-between; }
.m5-left h2 { font-family: 'Lora', serif; font-size: 26px; line-height: 1.12; color: #FFFFFF; margin: 7px 0 12px; }
.m5-ticks { display: flex; flex-direction: column; gap: 9px; }
.m5-tk { background: rgba(255,255,255,0.09); border-left: 4px solid #C9932F; border-radius: 0 5px 5px 0; padding: 10px 12px; font-size: 13px; line-height: 1.34; color: #E2E8F0; }
.m5-tk b { color: #FDE68A; }
.m5-disc { font-size: 9.8px; line-height: 1.36; color: #CBD5E1; border-top: 1px solid rgba(255,255,255,0.16); padding-top: 8px; }
.m5-right { background: #FAF7F0; border-radius: 8px; padding: 18px 18px 16px; display: flex; flex-direction: column; justify-content: space-between; color: #0F172A; }
.m5-right h3 { font-family: 'Lora', serif; font-size: 21px; color: #14233C; margin-bottom: 4px; }
.m5-right .sub { font-size: 12.8px; color: #334155; margin-bottom: 12px; line-height: 1.32; }
.sr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.sr-item { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 7px 5px; border-radius: 6px; border: 1.5px solid transparent; }
.sr-item.active { background: #FFFFFF; border-color: ${book.accent}; box-shadow: 0 4px 12px rgba(15,23,42,0.12); }
.sr-cov { width: 100%; height: 184px; border-radius: 3px; overflow: hidden; box-shadow: 0 5px 12px rgba(15,23,42,0.18); background: #FAF7F0; display: flex; align-items: center; justify-content: center; }
.sr-cov img { width: 100%; height: 100%; object-fit: contain; object-position: center; display: block; }
.sr-lbl { text-align: center; }
.sr-lbl b { display: block; font-size: 11px; color: #14233C; line-height: 1.18; }
.sr-lbl span { display: block; font-size: 9.8px; font-weight: 800; color: ${book.accent}; margin-top: 2px; }
.m5-note { background: #14233C; border-left: 4px solid #C9932F; border-radius: 0 6px 6px 0; padding: 13px 14px; color: #F1F5F9; font-size: 12.8px; line-height: 1.38; }
.m5-note b { color: #FDE68A; }
</style></head><body><div class="canvas navy-bg">
  <div class="top-stripe"></div><div class="gold-rule"></div>
  <div class="m5-body">
    <div class="m5-left">
      <div>
        <div class="kicker-light">Why Families Choose HistoryStep</div>
        <h2>Calm, Structured GCSE Revision — Built for Real Marks</h2>
        <div class="m5-ticks">
          <div class="m5-tk"><b>Current Edexcel 1HI0 Aligned:</b> Every timeline stop, quiz prompt &amp; model matches the current syllabus.</div>
          <div class="m5-tk"><b>Zero Empty Writing Booklets:</b> Pay colour print rates for notes, maps &amp; worked models — not blank exam lines.</div>
          <div class="m5-tk"><b>Included Studio Audio:</b> Calm 2-voice British recaps &amp; source tours — zero logins or subscriptions.</div>
          <div class="m5-tk"><b>Genuine Museum Archives:</b> Authentic historical photos &amp; custom vector maps — zero AI artwork.</div>
        </div>
      </div>
      <div class="m5-disc">Independent revision guide for Edexcel GCSE (9–1) History. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd.</div>
    </div>
    <div class="m5-right">
      <div>
        <h3>Full-Colour GCSE History Series</h3>
        <div class="sub">Collect the exact papers your school studies — consistent layout across Papers 1, 2 and 3.</div>
        <div class="sr-grid">${seriesItems}</div>
      </div>
      <div class="m5-note"><b>Consistent Design Across Every Unit:</b> 8.5 &times; 11 in matte paperback with matching colour notes, facing Active Recall spreads, Grade 8&ndash;9 annotated models, 80-Q quiz &amp; fillable timeline.</div>
    </div>
  </div>
</div></body></html>`;
}

function buildComparisonTableMd() {
  const cols = BOOKS.map((b) => b.shortTitle);
  const rows = [
    ['Edexcel Paper & Code', ...BOOKS.map((b) => b.comparisonRow.paper)],
    ['Full-Colour Pages', ...BOOKS.map((b) => b.comparisonRow.pages)],
    ['Facing Recall Spreads', ...BOOKS.map((b) => b.comparisonRow.recall)],
    ['Custom Historical Maps', ...BOOKS.map((b) => b.comparisonRow.maps)],
    ['Mock Paper & Annotated Models', ...BOOKS.map((b) => b.comparisonRow.models)],
    ['Included British Studio Audio', ...BOOKS.map((b) => b.comparisonRow.audio)],
  ];
  return [
    `| Feature | ${cols.join(' | ')} |`,
    `| :--- | ${cols.map(() => ':---:').join(' | ')} |`,
    ...rows.map((r) => `| **${r[0]}** | ${r.slice(1).join(' | ')} |`),
  ].join('\n');
}

function buildUploadGuide(book, alts) {
  for (const [fn, alt] of alts) {
    if (alt.length > 100) throw new Error(`Alt text > 100 chars for ${book.unitId} ${fn}: (${alt.length}) ${alt}`);
    checkCompliance(alt, `${book.unitId} alt ${fn}`);
  }
  const compTable = buildComparisonTableMd();
  checkCompliance(compTable, `${book.unitId} comparison table`);

  return `# Amazon KDP A+ Content Upload Guide — ${book.shortTitle} (${book.pages}p Full-Colour · 5-Module Compliant Pack)

> **100% KDP Policy Compliant:** Zero QR codes, zero website URLs, zero rejected promotional words (\`"free"\`, \`"bonus"\`, \`"best"\`, \`"new"\`, \`"save"\`), and exact \`970 × 600 px\` PNG modules.

## 1. Module Images & Exact Alt Text (\`<= 100\` chars)

| Order | File | Exact Dimensions | Alt Text (\`<= 100\` chars) | Chars |
| :-: | :--- | :---: | :--- | :-: |
${alts.map(([fn, alt], i) => `| ${i + 1} | \`${fn}\` | \`970 × 600 px\` | \`${alt}\` | ${alt.length} |`).join('\n')}

## 2. Optional Native Module 5 Upgrade — Clickable ASIN Standard Comparison Chart
Once **2+ books in this series have live Amazon ASINs**, swap Module \`05_series_why_historystep.png\` inside KDP A+ Content Manager for Amazon's **Standard Comparison Chart** module so shoppers can click directly between books!

- **150 × 300 px cover images (URL-masked, exact spec):** ready inside \`comparison_covers/\` (\`weimar_150x300.jpg\`, \`cme_150x300.jpg\`, \`cold_war_150x300.jpg\`, \`medicine_150x300.jpg\`).

${compTable}

## 3. Quick Upload Steps (KDP Marketing → A+ Content Manager)
1. Open **KDP → Marketing → Manage A+ Content → Start creating A+ content**.
2. Add **5 × Standard Image Header with Text** (or **Standard Single Left / Full Image**) modules in order \`01 → 05\`. *(On Day 1 before sibling ASINs go live, upload \`05_series_why_historystep.png\`; swap to the Native Comparison Chart once 2+ books are live.)*
3. Upload each PNG verbatim and paste the exact Alt Text above (**never add URLs, QR codes, or "free"** in KDP headline/body fields).
4. Inspect both previews before clicking **Submit for approval**:
   - Desktop stitched: \`APLUS_PREVIEW_STITCHED.png\`
   - Mobile \`360px\` phone check: \`APLUS_MOBILE_PREVIEW_360PX.png\`
`;
}

// =========================================================================
// MAIN RUNNER
// =========================================================================
const unitArg = process.argv.slice(2).find((a) => a.startsWith('--unit='));
const targetUnit = unitArg ? unitArg.slice(7).trim() : 'all';
const selected = targetUnit === 'all' ? BOOKS : BOOKS.filter((b) => b.unitId === targetUnit);
if (!selected.length) throw new Error(`Unknown --unit=${targetUnit}`);

const browser = await puppeteer.launch({
  executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

try {
  // Pre-cache URL-masked front covers (PNG buffers + data URIs) once for Module 5 + comparison_covers
  const allCoverBufs = {};
  const allCoverUris = {};
  for (const b of BOOKS) {
    const buf = await frontCoverBuffer(b, { maskUrl: true });
    allCoverBufs[b.unitId] = buf;
    allCoverUris[b.unitId] = await bufToJpegUri(buf, { maxW: 540, maxH: 700, quality: 92 });
  }

  for (const book of selected) {
    const outDir = path.join(G_KDP, book.folder, 'aplus');
    const compDir = path.join(outDir, 'comparison_covers');
    fs.mkdirSync(compDir, { recursive: true });

    // Remove stale old 4-module filenames so folder stays spotless
    for (const stale of STALE_MODULE_FILES) {
      const sp = path.join(outDir, stale);
      if (fs.existsSync(sp)) fs.unlinkSync(sp);
    }

    // Export exact 150x300 RGB JPEG comparison chart covers for all 4 books
    for (const b of BOOKS) {
      await writeComparisonCover150x300(allCoverBufs[b.unitId], path.join(compDir, `${b.shortKey}_150x300.jpg`));
    }

    const pDir = path.join(ROOT, book.previewDir);
    const uris = {
      cover: allCoverUris[book.unitId],
      mapHero: await buildMapHeroUri(path.join(pDir, book.shots.map), book.mapExtract),
      modelZoom: await buildModelZoomUri(path.join(pDir, book.shots.model), book.modelExtract),
      recallL: await buildRecallSheetMaskedUri(path.join(pDir, book.shots.recallL), { isRight: false }),
      recallR: await buildRecallSheetMaskedUri(path.join(pDir, book.shots.recallR), { isRight: true }),
    };

    const modules = [
      ['01_hero_hybrid_system.png', module1Html(book, uris), `${book.altPrefix} cover, map, model and audio companion`],
      ['02_grade9_models_zoom.png', module2Html(book, uris), `${book.shortTitle} colour-annotated Grade 8-9 model answer zoom`],
      ['03_facing_recall_parent_check.png', module3Html(book, uris), `${book.shortTitle} facing active recall spread and parent check`],
      ['04_maps_audio_ecosystem.png', module4Html(book, uris), `${book.shortTitle} custom GIS map, 80-question quiz and timeline`],
      ['05_series_why_historystep.png', module5Html(book, allCoverUris), `HistoryStep full-colour Edexcel GCSE 1HI0 revision guide series`],
    ];

    const page = await browser.newPage();
    await page.setViewport({ width: 970, height: 600, deviceScaleFactor: 1 });

    const renderedBufs = [];
    for (const [fn, html, alt] of modules) {
      checkCompliance(html, `${book.unitId} ${fn}`);
      checkCompliance(alt, `${book.unitId} alt ${fn}`);
      if (alt.length > 100) throw new Error(`Alt text too long (${alt.length}) for ${book.unitId} ${fn}`);
      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const outFp = path.join(outDir, fn);
      const buf = await page.screenshot({ path: outFp, clip: { x: 0, y: 0, width: 970, height: 600 } });
      const m = await sharp(buf).metadata();
      if (m.width !== 970 || m.height !== 600) throw new Error(`Bad dimensions for ${fn}: ${m.width}x${m.height}`);
      renderedBufs.push(buf);
    }
    await page.close();

    // Stitch desktop 970px preview (5 modules)
    const dGap = 14;
    await sharp({
      create: { width: 970, height: 5 * 600 + 4 * dGap, channels: 4, background: { r: 241, g: 245, b: 249, alpha: 1 } },
    })
      .composite(renderedBufs.map((input, i) => ({ input, left: 0, top: i * (600 + dGap) })))
      .png()
      .toFile(path.join(outDir, 'APLUS_PREVIEW_STITCHED.png'));

    // Build exact 360px phone-viewport simulation preview
    const mobW = 360;
    const mobH = Math.round((600 * mobW) / 970); // 223px
    const mGap = 8;
    const padX = 14;
    const padTop = 36;
    const padBot = 18;
    const mobBufs = [];
    for (const buf of renderedBufs) {
      mobBufs.push(await sharp(buf).resize({ width: mobW, height: mobH }).png().toBuffer());
    }
    const phoneW = mobW + padX * 2;
    const phoneH = padTop + 5 * mobH + 4 * mGap + padBot;
    const headerSvg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${phoneW}" height="${padTop}">
        <rect x="0" y="0" width="${phoneW}" height="${padTop}" fill="#0F172A"/>
        <text x="${phoneW / 2}" y="22" font-family="Arial, sans-serif" font-weight="700" font-size="11" letter-spacing="0.6" fill="#E2E8F0" text-anchor="middle">AMAZON UK MOBILE PREVIEW &#183; 360 PX WIDTH</text>
      </svg>`
    );
    await sharp({
      create: { width: phoneW, height: phoneH, channels: 4, background: { r: 226, g: 232, b: 240, alpha: 1 } },
    })
      .composite([
        { input: headerSvg, left: 0, top: 0 },
        ...mobBufs.map((input, i) => ({ input, left: padX, top: padTop + i * (mobH + mGap) })),
      ])
      .png()
      .toFile(path.join(outDir, 'APLUS_MOBILE_PREVIEW_360PX.png'));

    fs.writeFileSync(
      path.join(outDir, 'APLUS_UPLOAD_GUIDE.md'),
      buildUploadGuide(
        book,
        modules.map(([f, , a]) => [f, a])
      ),
      'utf8'
    );
    console.log(`✅ 5-MODULE COMPLIANT A+ PACK COMPLETE: ${outDir} (5 x 970x600 + 360px mobile + 4 x 150x300 covers + guide)`);
  }
} finally {
  await browser.close();
}
