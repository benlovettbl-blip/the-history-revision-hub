#!/usr/bin/env node
/**
 * scripts/generate_kdp_aqa_site_book.mjs
 *
 * HISTORYSTEP — Amazon KDP A4 Paperback Compiler (60p Exact, £2.15 Flat Tier, £7.99 UK)
 * Dedicated to AQA GCSE History (8145/2B) Rotating Historic Environment 16-Mark Masterclasses:
 *   - aqa_he_elizabeth_2027_spanish_armada   (AQA 8145/2B/C · FOR 2027 EXAMS · 0 SPaG)
 *   - aqa_he_norman_2027_battle_of_hastings  (AQA 8145/2B/A · FOR 2027 EXAMS · 0 SPaG)
 *
 * Hard-fail automated gates run BEFORE Puppeteer PDF export:
 *   1. auditKdpCommercialRights() — blocks CC BY-SA, NC/ND, 3D museum traps, unregistered paths, bad disclaimers
 *   2. auditKdpInteriorHtml()     — enforces AQA anti-bleed, 0 SPaG, 6×(350–435w) 0-() essays, 60/60 pip-free quiz
 *   3. Puppeteer DOM print gate   — exact 60p, 0px overflow, 8.4–8.6mm lines, >=1.5mm footer gap, <=14mm gaps
 *   4. Cover & pdf-lib box gate   — empty spine (<79p), pure white barcode, >=6.35mm bottom disclaimer margin
 *
 * Usage:
 *   node scripts/generate_kdp_aqa_site_book.mjs --site=aqa_he_elizabeth_2027_spanish_armada [--out=<dir>] [--preview=<dir>]
 *   node scripts/generate_kdp_aqa_site_book.mjs --site=aqa_he_norman_2027_battle_of_hastings [--out=<dir>] [--preview=<dir>]
 *   node scripts/generate_kdp_aqa_site_book.mjs --all
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');
const { auditKdpCommercialRights } = require('./audit_kdp_commercial_rights.cjs');
const { auditKdpInteriorHtml } = require('./audit_kdp_exam_authenticity.cjs');

import {
  ARMADA_2027_META,
  ARMADA_2027_TIMELINE,
  ARMADA_2027_CRITERIA,
  ARMADA_2027_PHASES,
  ARMADA_2027_GALLERY,
  ARMADA_2027_LINKER,
  ARMADA_2027_WHOS_WHO,
  ARMADA_2027_DATES,
  ARMADA_2027_MYTHS,
  ARMADA_2027_UPGRADES,
  ARMADA_2027_TRAP_COMPARE,
  ARMADA_2027_QUIZ_SECTIONS,
  ARMADA_2027_WORKED_MODELS,
  ARMADA_2027_UNSEEN_PACKS,
  ARMADA_2027_NIGHT_BEFORE,
} from './lib/kdp_aqa_site_armada_2027.mjs';

import {
  HASTINGS_2027_META,
  HASTINGS_2027_TIMELINE,
  HASTINGS_2027_CRITERIA,
  HASTINGS_2027_PHASES,
  HASTINGS_2027_GALLERY,
  HASTINGS_2027_LINKER,
  HASTINGS_2027_WHOS_WHO,
  HASTINGS_2027_DATES,
  HASTINGS_2027_MYTHS,
  HASTINGS_2027_UPGRADES,
  HASTINGS_2027_TRAP_COMPARE,
  HASTINGS_2027_QUIZ_SECTIONS,
  HASTINGS_2027_WORKED_MODELS,
  HASTINGS_2027_UNSEEN_PACKS,
  HASTINGS_2027_NIGHT_BEFORE,
} from './lib/kdp_aqa_site_hastings_2027.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_OUT_BASE = 'G:\\My Drive\\HistoryStep Exports\\kdp';

const TRIM_W_IN = 8.27;
const TRIM_H_IN = 11.69;
const BLEED_IN = 0.125;
const SPINE_PER_PAGE_IN = 0.002252;
const MM_PER_IN = 25.4;
const TOTAL_PAGES = 60;

const SITES = {
  aqa_he_elizabeth_2027_spanish_armada: {
    meta: ARMADA_2027_META,
    timeline: ARMADA_2027_TIMELINE,
    criteria: ARMADA_2027_CRITERIA,
    phases: ARMADA_2027_PHASES,
    gallery: ARMADA_2027_GALLERY,
    linker: ARMADA_2027_LINKER,
    whosWho: ARMADA_2027_WHOS_WHO,
    dates: ARMADA_2027_DATES,
    myths: ARMADA_2027_MYTHS,
    upgrades: ARMADA_2027_UPGRADES,
    trapCompare: ARMADA_2027_TRAP_COMPARE,
    quizSections: ARMADA_2027_QUIZ_SECTIONS,
    workedModels: ARMADA_2027_WORKED_MODELS,
    unseenPacks: ARMADA_2027_UNSEEN_PACKS,
    nightBefore: ARMADA_2027_NIGHT_BEFORE,
    previewSlug: 'aqa_2027_armada',
  },
  aqa_he_norman_2027_battle_of_hastings: {
    meta: HASTINGS_2027_META,
    timeline: HASTINGS_2027_TIMELINE,
    criteria: HASTINGS_2027_CRITERIA,
    phases: HASTINGS_2027_PHASES,
    gallery: HASTINGS_2027_GALLERY,
    linker: HASTINGS_2027_LINKER,
    whosWho: HASTINGS_2027_WHOS_WHO,
    dates: HASTINGS_2027_DATES,
    myths: HASTINGS_2027_MYTHS,
    upgrades: HASTINGS_2027_UPGRADES,
    trapCompare: HASTINGS_2027_TRAP_COMPARE,
    quizSections: HASTINGS_2027_QUIZ_SECTIONS,
    workedModels: HASTINGS_2027_WORKED_MODELS,
    unseenPacks: HASTINGS_2027_UNSEEN_PACKS,
    nightBefore: HASTINGS_2027_NIGHT_BEFORE,
    previewSlug: 'aqa_2027_hastings',
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderMd(s) {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function qrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) d += `M${c},${r}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#ffffff"/><path fill="#000000" d="${d}"/></svg>`;
}

function fontFacesCss() {
  const fontsDir = 'file:///c:/Projects/the-history-revision-hub/public/fonts';
  return `
  @font-face {
    font-family: 'Lora';
    src: url('${fontsDir}/lora-normal-latin-_JOuMwr7Iw.woff2') format('woff2');
    font-weight: 400 700;
    font-style: normal;
  }
  @font-face {
    font-family: 'Lora';
    src: url('${fontsDir}/lora-italic-latin-OuMw_LIftL.woff2') format('woff2');
    font-weight: 400 700;
    font-style: italic;
  }
  @font-face {
    font-family: 'Inter';
    src: url('${fontsDir}/inter-normal-latin-50SjIa1ZL7.woff2') format('woff2');
    font-weight: 400 800;
    font-style: normal;
  }`;
}

function resolvePublicAbs(relUrl) {
  const clean = String(relUrl || '').replace(/^\/+/, '');
  const p = path.join(ROOT, 'public', clean);
  if (fs.existsSync(p)) return p;
  const r = path.join(ROOT, clean);
  if (fs.existsSync(r)) return r;
  throw new Error(`Asset missing on disk: ${relUrl}`);
}

async function prepareCoverPair(relUrl) {
  const abs = resolvePublicAbs(relUrl);
  const colorBuf = await sharp(abs)
    .rotate()
    .resize({ width: 1920, fit: 'inside', kernel: sharp.kernel.lanczos3, withoutEnlargement: false })
    .sharpen(0.6)
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
    .toBuffer();

  const monoBuf = await sharp(abs)
    .rotate()
    .resize({ width: 1400, fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .grayscale()
    .normalise()
    .modulate({ brightness: 1.03 })
    .linear(1.1, -10)
    .jpeg({ quality: 88 })
    .toBuffer();

  return {
    colorUri: `data:image/jpeg;base64,${colorBuf.toString('base64')}`,
    monoUri: `data:image/jpeg;base64,${monoBuf.toString('base64')}`,
  };
}

async function prepareMonoPlate(relUrl, maxW = 1000) {
  const abs = resolvePublicAbs(relUrl);
  const buf = await sharp(abs)
    .rotate()
    .resize({ width: maxW, fit: 'inside', kernel: sharp.kernel.lanczos3, withoutEnlargement: true })
    .grayscale()
    .normalise()
    .linear(1.08, -8)
    .jpeg({ quality: 88 })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

function loadMonoMapDataUri(relUrl) {
  const abs = resolvePublicAbs(relUrl);
  const svg = fs.readFileSync(abs, 'utf8');
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
}

function ruledLines(n, cls = 'ln') {
  return Array.from({ length: n }, (_, i) => `<div class="${cls}" data-idx="${i + 1}"></div>`).join('');
}

// =========================================================================
// INTERIOR CSS (MONOCHROME #000000 · EXACT 8.5mm PITCH · 14mm GUTTER)
// =========================================================================
const INTERIOR_CSS = `
${fontFacesCss()}
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 210mm;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #000000;
  background: #ffffff;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
svg g { opacity: 1 !important; }

.page {
  width: 210mm;
  height: 297mm;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
  page-break-after: always;
  break-after: page;
  background: #ffffff;
  color: #000000;
}
.page:last-child { page-break-after: auto; break-after: auto; }
.page.recto { padding: 7.5mm 10mm 7mm 14mm; }
.page.verso { padding: 7.5mm 14mm 7mm 10mm; }

.body-fill {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 2.8mm;
}

/* Header & Footer */
.mini-bar, .top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1.5pt solid #000000;
  padding-bottom: 1.6mm;
  margin-bottom: 2.6mm;
  flex-shrink: 0;
}
.brand {
  font-family: 'Lora', Georgia, serif;
  font-size: 8.6pt;
  font-weight: 700;
  letter-spacing: 0.01em;
  display: flex;
  align-items: center;
  gap: 2mm;
}
.kt-pill {
  font-family: 'Inter', sans-serif;
  font-size: 6.4pt;
  font-weight: 800;
  letter-spacing: 0.06em;
  background: #000000;
  color: #ffffff;
  padding: 0.7mm 2mm;
  border-radius: 0.8mm;
  text-transform: uppercase;
}
.mini-right {
  font-size: 7pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #222222;
}
.meta-checks {
  display: flex;
  align-items: center;
  gap: 3mm;
  font-size: 6.9pt;
  font-weight: 700;
}
.chk-grp { display: inline-flex; align-items: center; gap: 1mm; }
.chk-sq {
  display: inline-block;
  width: 2.9mm;
  height: 2.9mm;
  border: 0.85pt solid #000000;
  vertical-align: middle;
  flex-shrink: 0;
}
.footer {
  margin-top: 2mm;
  border-top: 0.6pt solid #000000;
  padding-top: 1.3mm;
  display: flex;
  justify-content: space-between;
  font-size: 6.7pt;
  font-weight: 600;
  color: #222222;
  flex-shrink: 0;
}

/* Headings & Common Boxes */
h1.pg-h1 {
  font-family: 'Lora', Georgia, serif;
  font-size: 16.5pt;
  font-weight: 700;
  line-height: 1.12;
  margin-bottom: 1.2mm;
}
.pg-lead { font-size: 8.1pt; line-height: 1.35; color: #222222; }
.sec-h {
  font-size: 7.9pt;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  border-bottom: 1pt solid #000000;
  padding-bottom: 0.9mm;
  margin-bottom: 1.8mm;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.sec-h span {
  font-weight: 600;
  font-size: 6.8pt;
  text-transform: none;
  letter-spacing: 0;
  color: #333333;
}
.box {
  border: 0.9pt solid #000000;
  border-radius: 1mm;
  padding: 2.6mm 3.2mm;
  background: #ffffff;
}
.box-tint {
  border: 0.9pt solid #000000;
  border-left: 3.2pt solid #000000;
  background: #f5f5f5;
  padding: 2.4mm 3.2mm;
  border-radius: 0.8mm;
}

/* PAGE 1: TITLE */
.title-page { justify-content: space-between; }
.tp-eyebrow {
  font-size: 7.8pt;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border-top: 2pt solid #000000;
  border-bottom: 1pt solid #000000;
  padding: 2mm 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.tp-badge {
  background: #000000;
  color: #ffffff;
  padding: 0.8mm 2.6mm;
  font-size: 7.2pt;
  font-weight: 800;
  letter-spacing: 0.08em;
}
.tp-hero { text-align: center; padding: 5mm 4mm 3mm; }
.tp-brand {
  font-family: 'Lora', Georgia, serif;
  font-size: 15pt;
  font-weight: 700;
  letter-spacing: 0.03em;
  margin-bottom: 3mm;
}
.tp-title {
  font-family: 'Lora', Georgia, serif;
  font-size: 31pt;
  font-weight: 700;
  line-height: 1.04;
  margin-bottom: 2.4mm;
}
.tp-strap {
  display: inline-block;
  border: 1.4pt solid #000000;
  padding: 1.6mm 5mm;
  font-size: 9pt;
  font-weight: 800;
  letter-spacing: 0.08em;
  margin-bottom: 2.4mm;
}
.tp-sub { font-size: 9.8pt; font-weight: 600; color: #222222; }
.tp-plate {
  border: 1.2pt solid #000000;
  padding: 2mm;
  background: #f5f5f5;
  margin: 2mm 0;
}
.tp-plate img { width: 100%; height: 90mm; object-fit: cover; display: block; }
.tp-plate figcaption {
  font-family: 'Lora', Georgia, serif;
  font-style: italic;
  font-size: 7.2pt;
  text-align: center;
  margin-top: 1.6mm;
  color: #222222;
}
.tp-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2.5mm;
  margin: 2.5mm 0;
}
.tp-stat {
  border: 0.9pt solid #000000;
  padding: 2.5mm 2mm;
  text-align: center;
}
.tp-stat b { display: block; font-size: 13pt; font-weight: 800; }
.tp-stat span { font-size: 6.9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #333333; }
.tp-stamp {
  border: 1.2pt dashed #000000;
  padding: 2.4mm 4mm;
  text-align: center;
  background: #fafafa;
}
.tp-stamp b { font-size: 7.8pt; letter-spacing: 0.08em; display: block; margin-bottom: 0.8mm; }
.tp-stamp span { font-size: 7.3pt; font-weight: 700; color: #222222; }
.tp-notice {
  font-size: 7.1pt;
  text-align: center;
  color: #333333;
  line-height: 1.38;
  border-top: 0.8pt solid #000000;
  padding-top: 2mm;
}

/* PAGE 2: COPYRIGHT + CONTENTS */
.toc-table { width: 100%; border-collapse: collapse; font-size: 7.5pt; }
.toc-table th {
  background: #000000;
  color: #ffffff;
  text-align: left;
  padding: 1.3mm 2mm;
  font-size: 6.9pt;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.toc-table td {
  border-bottom: 0.5pt solid #888888;
  padding: 1.25mm 2mm;
  vertical-align: top;
}
.toc-table td.tp-pg { text-align: right; font-weight: 700; white-space: nowrap; width: 18mm; }
.copy-box p { font-size: 7.15pt; line-height: 1.38; margin-bottom: 1.4mm; }
.copy-box p:last-child { margin-bottom: 0; }

/* PAGE 3: OWNER + HOW TO USE + PARENT GUIDE */
.owner-box {
  border: 1.2pt solid #000000;
  padding: 3.2mm 4mm;
  background: #f7f7f7;
}
.owner-line {
  border-bottom: 0.8pt solid #000000;
  height: 7mm;
  margin-top: 1.2mm;
  display: flex;
  align-items: flex-end;
  font-size: 7.2pt;
  font-weight: 700;
  padding-bottom: 0.8mm;
}
.htu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; }
.htu-card {
  border: 0.9pt solid #000000;
  padding: 2.8mm 3.2mm;
  display: flex;
  gap: 2.4mm;
}
.htu-num {
  width: 6.8mm;
  height: 6.8mm;
  border-radius: 50%;
  background: #000000;
  color: #ffffff;
  font-size: 9pt;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.htu-card h3 { font-size: 8.4pt; font-weight: 800; margin-bottom: 0.9mm; }
.htu-card p { font-size: 7.5pt; line-height: 1.36; color: #222222; }
.parent-guide {
  border: 1.1pt solid #000000;
  border-left: 4pt solid #000000;
  padding: 3mm 3.8mm;
  background: #f6f6f6;
}
.parent-guide h2 {
  font-family: 'Lora', Georgia, serif;
  font-size: 10.5pt;
  margin-bottom: 1.4mm;
}
.parent-guide ul { padding-left: 4.2mm; }
.parent-guide li { font-size: 7.55pt; line-height: 1.38; margin-bottom: 1.1mm; }
.pen-key {
  display: flex;
  justify-content: space-around;
  border: 0.9pt dashed #000000;
  padding: 2mm 3mm;
  font-size: 7.5pt;
  font-weight: 700;
}

/* PAGE 4: ROADMAP + RAG */
.rm-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; }
.rm-step {
  border: 0.9pt solid #000000;
  padding: 2.2mm;
  text-align: center;
}
.rm-step b { display: block; font-size: 8pt; margin-bottom: 0.7mm; }
.rm-step span { font-size: 6.9pt; color: #222222; line-height: 1.28; display: block; }
.rag-table { width: 100%; border-collapse: collapse; font-size: 7.5pt; }
.rag-table th {
  background: #000000;
  color: #ffffff;
  padding: 1.5mm 2mm;
  font-size: 6.9pt;
  text-align: left;
  text-transform: uppercase;
}
.rag-table th.c, .rag-table td.c { text-align: center; width: 16mm; }
.rag-table td { border-bottom: 0.6pt solid #777777; padding: 1.8mm 2mm; }

/* PAGE 5: QR STUDIO + 7 CRITERIA + TIMELINE */
.qr-hero {
  border: 1.3pt solid #000000;
  padding: 3.5mm 4mm;
  display: flex;
  align-items: center;
  gap: 4mm;
  background: #f6f6f6;
}
.qr-box {
  width: 29mm;
  height: 29mm;
  border: 1pt solid #000000;
  padding: 1.4mm;
  background: #ffffff;
  flex-shrink: 0;
}
.qr-box svg { width: 100%; height: 100%; display: block; }
.qr-txt h2 { font-family: 'Lora', Georgia, serif; font-size: 12pt; margin-bottom: 1.2mm; }
.qr-txt p { font-size: 7.8pt; line-height: 1.38; margin-bottom: 1mm; }
.qr-url { font-size: 7pt; font-weight: 800; color: #111111; }
.crit7-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; }
.crit7-item { border: 0.85pt solid #000000; padding: 2mm 2.5mm; display: flex; gap: 2mm; align-items: flex-start; }
.crit7-item b.cnum {
  width: 5.5mm; height: 5.5mm; background: #000000; color: #ffffff;
  font-size: 7.8pt; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.crit7-item h4 { font-size: 7.7pt; font-weight: 800; margin-bottom: 0.4mm; }
.crit7-item p { font-size: 6.95pt; line-height: 1.28; color: #222222; }
.tl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; }
.tl-card { border: 0.85pt solid #000000; padding: 2.1mm 2.6mm; border-left: 3pt solid #000000; }
.tl-date { font-size: 7.3pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.5mm; }
.tl-txt { font-size: 7.15pt; line-height: 1.32; color: #222222; }

/* CRITERIA SPREADS (pp. 6–19): LEFT KNOWLEDGE / RIGHT 8.5mm BLURT */
.eq-box {
  border-left: 3.5pt solid #000000;
  padding: 1.4mm 3mm;
  background: #f5f5f5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 3mm;
  flex-shrink: 0;
}
.eq-kicker { font-size: 6.6pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; }
.eq-title { font-family: 'Lora', Georgia, serif; font-size: 13pt; font-weight: 700; line-height: 1.12; margin: 0.5mm 0; }
.eq-hook { font-size: 7.4pt; color: #222222; font-style: italic; }
.eq-qr { width: 15mm; height: 15mm; border: 0.8pt solid #000000; padding: 0.8mm; background: #fff; flex-shrink: 0; }
.eq-qr svg { width: 100%; height: 100%; display: block; }
.eq-qr-lbl { font-size: 5.5pt; font-weight: 800; text-align: center; letter-spacing: 0.04em; margin-top: 0.4mm; }

.ks-pillars { display: flex; flex-direction: column; gap: 2.8mm; flex: 1; }
.ks-pillar { border: 0.9pt solid #000000; display: flex; flex-direction: column; flex: 1; }
.ks-phead {
  background: #000000;
  color: #ffffff;
  padding: 1.7mm 2.8mm;
  display: flex;
  align-items: center;
  gap: 2mm;
}
.ks-num { font-size: 9pt; font-weight: 800; }
.ks-tag { font-size: 6.4pt; font-weight: 800; letter-spacing: 0.06em; border: 0.6pt solid #ffffff; padding: 0.35mm 1.5mm; }
.ks-ptitle { font-size: 9.2pt; font-weight: 800; }
.ks-cards { display: grid; grid-template-columns: repeat(3, 1fr); flex: 1; }
.ks-card {
  padding: 3.1mm 2.8mm;
  border-right: 0.6pt solid #999999;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.ks-card:last-child { border-right: none; }
.ks-ct { font-size: 8.3pt; font-weight: 800; margin-bottom: 1.5mm; line-height: 1.22; }
.ks-cd { font-size: 7.9pt; line-height: 1.44; color: #111111; margin-bottom: 1.6mm; }
.ks-cl { font-size: 7.45pt; line-height: 1.36; font-weight: 700; border-top: 0.5pt dashed #888888; padding-top: 1.4mm; }

.ks-bottom { display: grid; grid-template-columns: 1.15fr 1fr; gap: 2.8mm; }
.ks-verdict {
  border: 1pt solid #000000;
  border-left: 3.5pt solid #000000;
  padding: 3mm 3.4mm;
  background: #f5f5f5;
}
.ks-v-lbl { font-size: 6.6pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 0.9mm; }
.ks-v-head { font-family: 'Lora', Georgia, serif; font-size: 10pt; font-weight: 700; margin-bottom: 1mm; }
.ks-v-sub { font-size: 7.8pt; line-height: 1.38; margin-bottom: 1.3mm; }
.ks-v-arg { font-size: 7.55pt; line-height: 1.36; border-top: 0.5pt solid #777777; padding-top: 1.1mm; }
.ks-gd { border: 0.9pt solid #000000; padding: 3mm 3.2mm; }
.ks-gd-h { font-size: 6.7pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; border-bottom: 0.6pt solid #000000; padding-bottom: 0.9mm; margin-bottom: 1.4mm; }
.ks-gd-it { font-size: 7.55pt; line-height: 1.38; margin-bottom: 1.5mm; }
.ks-gd-it:last-child { margin-bottom: 0; }

/* BLURT RIGHT PAGE (EXACT 8.5mm LINES!) */
.blurt-row { border: 0.85pt solid #000000; padding: 1.6mm 2.6mm 2mm; }
.blurt-rh {
  display: flex; align-items: center; gap: 1.8mm;
  border-bottom: 0.8pt solid #000000;
  padding-bottom: 1mm; margin-bottom: 1mm;
}
.blurt-rh b.bn {
  width: 5mm; height: 5mm; background: #000000; color: #ffffff;
  font-size: 7.6pt; display: inline-flex; align-items: center; justify-content: center;
}
.blurt-rh span { font-size: 8.1pt; font-weight: 800; }
.blurt-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.blurt-lbl { font-size: 6.2pt; font-weight: 800; letter-spacing: 0.05em; color: #333333; margin-top: 0.4mm; }
.blurt-line { height: 8.5mm; border-bottom: 0.5pt solid #808080; }
.blurt-bot { display: grid; grid-template-columns: 1.1fr 1fr; gap: 2.6mm; }
.blurt-panel { border: 0.9pt solid #000000; padding: 2mm 2.6mm; }
.blurt-panel h4 { font-size: 6.9pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; border-bottom: 0.7pt solid #000000; padding-bottom: 0.8mm; margin-bottom: 0.8mm; }
.blurt-prompt { font-size: 7pt; color: #222222; line-height: 1.28; }

/* PHASE MAP SPREADS (pp. 20–25) */
.map-frame {
  border: 1.2pt solid #000000;
  padding: 2mm;
  background: #ffffff;
  flex-shrink: 0;
}
.map-frame img {
  width: 100%;
  height: auto;
  max-height: 142mm;
  object-fit: contain;
  display: block;
  filter: grayscale(100%) contrast(1.14);
}
.map-cap {
  font-family: 'Lora', Georgia, serif;
  font-style: italic;
  font-size: 7.3pt;
  margin-top: 1.4mm;
  color: #222222;
  text-align: center;
}
.hs-guide-grid { display: flex; flex-direction: column; gap: 2.6mm; }
.hs-guide-card {
  border: 0.85pt solid #000000;
  border-left: 3.4pt solid #000000;
  padding: 3.2mm 3.4mm;
  background: #f7f7f7;
}
.hs-guide-card b { font-size: 8.5pt; display: block; margin-bottom: 0.8mm; }
.hs-guide-card span { font-size: 7.75pt; line-height: 1.38; color: #222222; }
.phase-blurt-box { border: 0.9pt solid #000000; padding: 2mm 2.8mm 2.2mm; }
.phase-blurt-h { font-size: 7.9pt; font-weight: 800; border-bottom: 0.8pt solid #000000; padding-bottom: 0.8mm; margin-bottom: 0.8mm; }
.phase-blurt-p { font-size: 7.1pt; font-style: italic; color: #222222; margin-bottom: 0.5mm; }

/* ARCHIVAL PLATE GALLERY (p. 26) */
.gal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; }
.gal-card { border: 0.9pt solid #000000; padding: 1.6mm; display: flex; flex-direction: column; background: #fff; }
.gal-card.wide-span { grid-column: 1 / -1; }
.gal-card img { width: 100%; height: 42mm; object-fit: cover; display: block; border: 0.5pt solid #666666; }
.gal-card.contain-img img { object-fit: contain; background: #f4f4f4; }
.gal-card.cameo-tall img { height: 42mm; max-width: 48mm; object-fit: contain; margin: 0 auto; }
.gal-card.cameo-wide img { height: 42mm; max-width: 62mm; object-fit: contain; margin: 0 auto; }
.gal-card.wide-span img { height: 48mm; object-fit: cover; object-position: center 45%; }
.gal-card b { font-size: 7.3pt; margin-top: 1.1mm; display: block; }
.gal-card p { font-size: 6.45pt; line-height: 1.28; color: #222222; margin-top: 0.4mm; }

/* LINKER & RE-TEST (p. 27) */
.link-table { width: 100%; border-collapse: collapse; font-size: 7.3pt; }
.link-table th { background: #000000; color: #ffffff; padding: 1.3mm 2mm; font-size: 6.7pt; text-transform: uppercase; text-align: left; }
.link-table td { border: 0.6pt solid #777777; padding: 1.6mm 2mm; vertical-align: top; line-height: 1.3; }
.retest-table { width: 100%; border-collapse: collapse; font-size: 7.1pt; }
.retest-table th { background: #222222; color: #ffffff; padding: 1.2mm 1.8mm; font-size: 6.5pt; text-transform: uppercase; text-align: left; }
.retest-table td { border: 0.5pt solid #888888; height: 7.4mm; padding: 0.4mm 1.6mm; }

/* WHO'S WHO (p. 28) & DATES / MYTHS (p. 29) */
.ww-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.3mm; }
.ww-card { border: 0.85pt solid #000000; padding: 2.3mm 2.7mm; }
.ww-top { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 0.5pt solid #888888; padding-bottom: 0.7mm; margin-bottom: 0.8mm; }
.ww-top b { font-size: 8.1pt; }
.ww-era { font-size: 6.2pt; font-weight: 800; border: 0.6pt solid #000000; padding: 0.25mm 1.2mm; text-transform: uppercase; }
.ww-role { font-size: 6.8pt; font-style: italic; color: #333333; margin-bottom: 0.7mm; }
.ww-det { font-size: 7.15pt; line-height: 1.32; margin-bottom: 0.8mm; }
.ww-lnk { font-size: 6.8pt; font-weight: 700; }

.dates-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; }
.date-cell { border: 0.85pt solid #000000; padding: 2.2mm 2.4mm; border-top: 2.5pt solid #000000; }
.date-cell b { font-size: 8.5pt; display: block; margin-bottom: 0.6mm; }
.date-cell span { font-size: 7.1pt; line-height: 1.3; color: #222222; }
.myth-card { border: 0.85pt solid #000000; padding: 2.5mm 3mm; display: grid; grid-template-columns: 1fr 1.4fr; gap: 3mm; align-items: center; }
.myth-bad { font-size: 7.6pt; font-style: italic; border-right: 0.8pt dashed #666666; padding-right: 2.5mm; }
.myth-good { font-size: 7.5pt; line-height: 1.34; }

/* TECHNIQUE & UPGRADE LAB (pp. 30–31) */
.ms-table { width: 100%; border-collapse: collapse; font-size: 7.25pt; }
.ms-table th { background: #000000; color: #ffffff; padding: 1.4mm 2mm; font-size: 6.7pt; text-transform: uppercase; text-align: left; }
.ms-table td { border: 0.65pt solid #777777; padding: 2mm 2.2mm; vertical-align: top; line-height: 1.34; }
.trap-box { border: 1pt solid #000000; padding: 2.6mm 3mm; }
.trap-box.good { border-left: 4pt solid #000000; background: #f6f6f6; }
.trap-box h4 { font-size: 8pt; font-weight: 800; text-transform: uppercase; margin-bottom: 1mm; }
.trap-box p { font-size: 7.65pt; line-height: 1.4; margin-bottom: 1mm; }
.trap-why { font-size: 7.05pt; font-style: italic; border-top: 0.5pt dashed #777777; padding-top: 0.9mm; }
.upg-card { border: 0.85pt solid #000000; padding: 2.5mm 3mm; }
.upg-weak { font-size: 7.5pt; color: #333333; margin-bottom: 1.3mm; }
.upg-strong { font-size: 7.6pt; font-weight: 600; line-height: 1.36; border-top: 0.6pt dashed #666666; padding-top: 1.2mm; }
.cmd-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; }
.cmd-card { border: 0.85pt solid #000000; padding: 2.2mm 2.6mm; background: #f7f7f7; }
.cmd-card b { font-size: 7.6pt; display: block; margin-bottom: 0.5mm; }
.cmd-card span { font-size: 7.1pt; line-height: 1.32; }

/* QUIZ PAGES (pp. 32–37) */
.qz-list { display: flex; flex-direction: column; gap: 2.1mm; flex: 1; }
.qz-item { border: 0.75pt solid #000000; padding: 1.9mm 2.6mm 1.5mm; }
.qz-head { display: flex; align-items: baseline; gap: 2mm; margin-bottom: 0.6mm; }
.qz-num { font-size: 7.6pt; font-weight: 800; background: #000000; color: #ffffff; padding: 0.3mm 1.5mm; }
.qz-q { font-size: 7.9pt; font-weight: 600; line-height: 1.3; flex: 1; }
.qz-era-tag { font-size: 6pt; font-weight: 800; border: 0.5pt solid #555555; padding: 0.2mm 1mm; margin-left: 1.5mm; }
.qz-write { height: 8.5mm; border-bottom: 0.5pt solid #888888; }

/* WORKED MODELS & UNSEEN EXEMPLARS */
.md-bhead {
  background: #000000;
  color: #ffffff;
  padding: 1.8mm 3mm;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.ex-qnum { font-size: 8.6pt; font-weight: 800; letter-spacing: 0.04em; margin-right: 2mm; }
.ex-marks { font-size: 7.5pt; font-weight: 800; border: 0.7pt solid #ffffff; padding: 0.5mm 1.8mm; }
.md-stem {
  border: 1pt solid #000000;
  background: #f5f5f5;
  padding: 2.6mm 3.2mm;
  font-family: 'Lora', Georgia, serif;
  font-size: 9.1pt;
  font-weight: 700;
  line-height: 1.36;
}
.md-answer {
  border: 0.85pt solid #000000;
  padding: 3.4mm 4mm;
  font-family: 'Lora', Georgia, serif;
  font-size: 9.15pt;
  line-height: 1.52;
  background: #ffffff;
}
.md-answer.compact { font-size: 8.65pt; line-height: 1.44; padding: 2.8mm 3.4mm; }
.md-answer p { margin-bottom: 3mm; }
.md-answer.compact p { margin-bottom: 2.3mm; }
.md-answer p:last-child { margin-bottom: 0; }
.md-tag-inline {
  display: inline-block;
  font-family: 'Inter', sans-serif;
  font-size: 6.1pt;
  font-weight: 800;
  letter-spacing: 0.05em;
  background: #000000;
  color: #ffffff;
  padding: 0.35mm 1.4mm;
  margin-right: 1.4mm;
  vertical-align: middle;
  text-transform: uppercase;
}
.md-why-box { border: 0.9pt solid #000000; padding: 2.8mm 3.4mm; }
.md-why-box h3 { font-size: 8pt; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; border-bottom: 0.7pt solid #000000; padding-bottom: 0.9mm; margin-bottom: 1.5mm; }
.md-why-box li { font-size: 7.9pt; line-height: 1.42; margin-bottom: 1.3mm; }
.md-why-box ul { padding-left: 4.2mm; }
.md-annot-card { border: 0.9pt solid #000000; border-left: 3.2pt solid #000000; padding: 2.6mm 3.2mm; background: #f7f7f7; }
.md-annot-card b { font-size: 7.9pt; display: block; margin-bottom: 0.8mm; }
.md-annot-card p { font-size: 7.65pt; line-height: 1.4; }

/* UNSEEN PRACTICE PROMPT + 2 FULL 8.5mm WRITING PAGES */
.plan-card { border: 0.9pt solid #000000; padding: 2.2mm 3mm; }
.plan-card b { font-size: 7.6pt; display: block; margin-bottom: 0.5mm; }
.plan-card span { font-size: 7pt; color: #333333; display: block; margin-bottom: 0.4mm; }
.exw-wrap { flex: 1; display: flex; flex-direction: column; justify-content: flex-start; }
.exw-line { height: 8.5mm; border-bottom: 0.5pt solid #808080; }
.sm-mini-list { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 3mm; }
.sm-mini-it { display: flex; align-items: flex-start; gap: 1.5mm; font-size: 7.2pt; line-height: 1.28; }

/* QUIZ ANSWER KEY (pp. 56–57 — 30 answers per page in 2 crisp columns) */
.qa-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 3mm; flex: 1; align-content: start; }
.qa-item { border: 0.65pt solid #666666; padding: 1.35mm 2mm; }
.qa-top { display: flex; gap: 1.3mm; align-items: baseline; margin-bottom: 0.4mm; }
.qa-num { font-size: 6.5pt; font-weight: 800; background: #000000; color: #ffffff; padding: 0.2mm 1.1mm; flex-shrink: 0; }
.qa-q { font-size: 6.45pt; color: #333333; line-height: 1.22; }
.qa-a { font-size: 7.1pt; line-height: 1.25; color: #000000; }

/* NIGHT-BEFORE 18 KILLER FACTS (p. 58) */
.nb-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.2mm; }
.nb-card { border: 0.9pt solid #000000; border-top: 2.8pt solid #000000; padding: 2.4mm 2.6mm; }
.nb-stat { font-family: 'Lora', Georgia, serif; font-size: 11.2pt; font-weight: 700; margin-bottom: 0.7mm; }
.nb-desc { font-size: 7.2pt; line-height: 1.32; color: #222222; }
.clock-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; }
.clock-cell { border: 0.9pt solid #000000; padding: 2.5mm 2mm; text-align: center; background: #f6f6f6; }
.clock-cell b { font-size: 9pt; display: block; margin-bottom: 0.5mm; }
.clock-cell span { font-size: 7pt; line-height: 1.28; display: block; }

/* PICTURE CREDITS (p. 59) */
.kdp-picture-credits h2 {
  font-family: 'Lora', Georgia, serif;
  font-size: 14pt;
  border-bottom: 1.2pt solid #000000;
  padding-bottom: 1.2mm;
  margin-bottom: 2mm;
}
.kdp-picture-credits h3 {
  font-size: 8.2pt;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 2.4mm 0 1.4mm;
}
.kdp-credits-intro { font-size: 7.4pt; line-height: 1.38; margin-bottom: 1.6mm; color: #222222; }
.kdp-picture-credits ul { padding-left: 4mm; }
.kdp-picture-credits li { font-size: 6.95pt; line-height: 1.38; margin-bottom: 1.6mm; }
.kdp-credits-notice {
  border: 0.8pt solid #000000;
  background: #f5f5f5;
  padding: 2mm 2.8mm;
  font-size: 7pt;
  line-height: 1.36;
  margin-top: 2.2mm;
}

/* INSIDE BACK COVER (p. 60) */
.bi-b2b {
  border: 1.2pt solid #000000;
  border-left: 4pt solid #000000;
  background: #f5f5f5;
  padding: 3mm 3.6mm;
}
.bi-b2b h3 { font-family: 'Lora', Georgia, serif; font-size: 10.5pt; margin-bottom: 1mm; }
.bi-b2b p { font-size: 7.6pt; line-height: 1.38; }
.bi-cross { display: grid; grid-template-columns: 1fr 1fr; gap: 2.2mm; }
.bi-ccard { border: 0.9pt solid #000000; padding: 2.5mm 3mm; }
.bi-ccard b { font-size: 8pt; display: block; margin-bottom: 0.6mm; }
.bi-ccard span { font-size: 7.1pt; color: #222222; }
.bi-review {
  border: 1pt dashed #000000;
  padding: 3mm 3.8mm;
  background: #fafafa;
  font-size: 7.65pt;
  line-height: 1.42;
}
.bi-signoff {
  font-family: 'Lora', Georgia, serif;
  font-style: italic;
  font-size: 8.6pt;
  text-align: center;
  padding-top: 2mm;
}
`;

// =========================================================================
// PAGE RENDERERS (EXACT 1 → 60)
// =========================================================================
function renderPageHeader(left, right) {
  return `<header class="mini-bar"><div class="brand">${left}</div><div class="mini-right">${esc(right)}</div></header>`;
}

function renderPageFooter(meta, pageNo) {
  return `<footer class="footer"><span>HistoryStep &middot; ${esc(meta.shortTitle)} &middot; FOR 2027 EXAMS &middot; historystep.co.uk</span><span>Page ${pageNo} of ${TOTAL_PAGES}</span></footer>`;
}

function buildInteriorHtml({ site, monoCoverUri, mapUris, plateUris, creditsHtml }) {
  const { meta, timeline, criteria, phases, gallery, linker, whosWho, dates, myths, upgrades, trapCompare, quizSections, workedModels, unseenPacks, nightBefore } = site;
  const pages = [];

  // p. 1 (R): Title
  pages.push(`
  <section class="page recto title-page" data-page="1" data-kind="title">
    <div class="tp-eyebrow">
      <span>FOR AQA GCSE HISTORY (${esc(meta.specCode)}) &middot; PAPER 2B Q4</span>
      <span class="tp-badge">${esc(meta.examYearBadge)} &middot; 16 MARKS &middot; 0 SPaG</span>
    </div>
    <div class="tp-hero">
      <div class="tp-brand">HistoryStep</div>
      <h1 class="tp-title">${esc(meta.displayTitle)}</h1>
      <div class="tp-strap">${esc(meta.bookStrap)}</div>
      <div class="tp-sub">${esc(meta.optionLabel)} &middot; 2027 Historic Environment</div>
    </div>
    <figure class="tp-plate">
      <img src="${monoCoverUri}" alt="${esc(meta.coverCaption)}">
      <figcaption>${esc(meta.coverCaption)}</figcaption>
    </figure>
    <div class="tp-stats">
      <div class="tp-stat"><b>All 7</b><span>AQA Criteria</span></div>
      <div class="tp-stat"><b>3 Maps</b><span>Vector Phases</span></div>
      <div class="tp-stat"><b>60 Qs</b><span>+ Answer Key</span></div>
      <div class="tp-stat"><b>6 Essays</b><span>350–435w Models</span></div>
    </div>
    <div class="tp-stamp">
      <b>${esc(meta.archiveStampRef)}</b>
      <span>${esc(meta.archiveStampNote)}</span>
    </div>
    <div class="tp-notice">
      <b>INDEPENDENT GCSE (9&ndash;1) REVISION GUIDE &middot; ZERO AI ARTWORK &middot; 100% PUBLIC DOMAIN / HUB IP PLATES</b><br>
      Aligned to AQA GCSE History (${esc(meta.specCode)}). Not endorsed by, sponsored by, or affiliated with AQA.
    </div>
  </section>`);

  // p. 2 (L): Copyright + Contents
  const tocRows = [
    ['Front Matter, Parent Quick Guide &amp; Exam Roadmap', 'pp. 3–4'],
    ['Free Studio Audio Guide QR, 7-Criteria Checklist &amp; Timeline', 'p. 5'],
    ['Criteria 1–7 Facing Spreads (Notes Left &middot; 8.5 mm Blurt Right)', 'pp. 6–19'],
    ['Phases 1–3 Tactical Maps &amp; Hotspot Feature-to-Context Blurt', 'pp. 20–25'],
    ['Public Domain Visual Plate Gallery', 'p. 26'],
    ['Feature-to-Context Linker Drill &amp; 18-Row Re-Test List', 'p. 27'],
    ['Who&rsquo;s Who Key Figures, 12 Anchor Dates &amp; Myth vs Fact', 'pp. 28–29'],
    ['AQA L1–L4 Matrix, Tour-Guide Trap Lab &amp; Command Words', 'pp. 30–31'],
    ['60 Quick-Fire Rapid-Recall Quiz Questions (Sets 1–6)', 'pp. 32–37'],
    ['3 Worked Grade 9 Q4 Models (350–435w &middot; 0 SPaG)', 'pp. 38–43'],
    ['3 Unseen 16-Mark Q4 Practice Packs + 6 Ruled Writing Pages', 'pp. 44–55'],
    ['Complete 60-Question Quiz Answer Key (Bolded Keywords)', 'pp. 56–57'],
    ['Night-Before Sheet: 18 Killer Facts &amp; 24-Minute Clock', 'p. 58'],
    ['Picture Credits &amp; Commercial Provenance Register', 'p. 59'],
    ['Free QR Audio Hub, School Class Sets &amp; Companion Titles', 'p. 60'],
  ];
  pages.push(`
  <section class="page verso" data-page="2" data-kind="copyright">
    ${renderPageHeader('HistoryStep &middot; Copyright &amp; Contents', meta.specCode)}
    <div class="body-fill">
      <div>
        <h1 class="pg-h1">Contents &amp; Publication Details</h1>
        <p class="pg-lead">First Edition &mdash; <b>FOR 2027 EXAMS</b> (${esc(meta.examDateHint)}). Every blank writing line matches authentic <b>8.5 mm</b> pitch.</p>
      </div>
      <table class="toc-table">
        <thead><tr><th>Section</th><th style="text-align:right;">Pages</th></tr></thead>
        <tbody>${tocRows.map(([t, p]) => `<tr><td>${t}</td><td class="tp-pg">${p}</td></tr>`).join('')}</tbody>
      </table>
      <div class="box copy-box">
        <p><b>Independent Publication Notice:</b> Published independently by <b>HistoryStep</b> (<code>historystep.co.uk</code> &middot; <code>contact@historystep.co.uk</code>). Text and original vector diagrams &copy; 2026 HistoryStep. All rights reserved.</p>
        <p><b>Exam-Board Non-Affiliation:</b> Written for students sitting <b>AQA GCSE (9&ndash;1) History (${esc(meta.specCode)})</b> in 2027. This guide is <b>not endorsed by, sponsored by, approved by, or affiliated with AQA</b>. Exam questions are original HistoryStep practice prompts written in AQA style (16 marks &middot; 0 SPaG).</p>
        <p><b>Commercial Image Provenance:</b> Every archival plate in this book is verified Public Domain, CC0 1.0, or original HistoryStep Natural Earth / cartographic IP. Zero CC BY-SA, non-commercial, or AI-generated imagery is included. See the full register on <b>page 59</b>.</p>
      </div>
      <div class="box-tint">
        <p style="font-size:7.6pt;line-height:1.4;"><b>Why AQA 2027 Has Its Own Book:</b> AQA&rsquo;s 16-mark Historic Environment essay rotates every single summer. This edition is locked exclusively to the <b>2027 specified site (${esc(meta.shortTitle)})</b> &mdash; zero filler from 2028 or 2029 sites, zero wasted pages, and 100% focused exam payoff.</p>
      </div>
    </div>
    ${renderPageFooter(meta, 2)}
  </section>`);

  // p. 3 (R): Owner + How to Use + 2-Minute Parent Quick Guide
  pages.push(`
  <section class="page recto" data-page="3" data-kind="how-to-use">
    ${renderPageHeader('HistoryStep &middot; Owner &amp; Quick Start', meta.shortTitle)}
    <div class="body-fill" style="gap:3.4mm;">
      <div class="owner-box">
        <div class="sec-h" style="margin-bottom:1.2mm;">This Revision Book Belongs To<span>${esc(meta.archiveStampRef)}</span></div>
        <div class="owner-line">NAME:</div>
        <div class="owner-line">CLASS / EXAM DATE: ${esc(meta.examDateHint)}</div>
        <p style="font-size:7.3pt;font-style:italic;margin-top:1.8mm;color:#222222;">${esc(meta.ownerLostLine)}</p>
      </div>
      <div>
        <h1 class="pg-h1">How to Turn 10 Minutes a Night Into 16/16</h1>
        <p class="pg-lead">Passive highlighting fades fast. Follow these 4 steps on every facing spread (pp. 6&ndash;25) to beat the Tour-Guide Trap:</p>
      </div>
      <div class="htu-grid">
        <div class="htu-card"><div class="htu-num">1</div><div><h3>Read or Listen (Left Page)</h3><p>Study the 3 pillars, bolded specifics, and <b>&rarr;</b> wider-context links &mdash; or scan the QR for narrated British Studio audio.</p></div></div>
        <div class="htu-card"><div class="htu-num">2</div><div><h3>Cover &amp; Blurt (Right Page)</h3><p>Slide a blank sheet over the Left Page. Write from memory on the 8.5 mm lines in black or blue pen. Effort locks facts in.</p></div></div>
        <div class="htu-card"><div class="htu-num">3</div><div><h3>Green-Pen Fix Immediately</h3><p>Lift the sheet right away. Tick hits and copy every missed date, name, or <b>&rarr;</b> link in green pen. Zero phone needed.</p></div></div>
        <div class="htu-card"><div class="htu-num">4</div><div><h3>Write Timed Q4 Essays</h3><p>Study M1&ndash;M3 (pp. 38&ndash;43), then write U1&ndash;U3 (pp. 44&ndash;55) strictly in <b>24 minutes</b> with <b>0 SPaG panic</b> &mdash; pure AO1 + AO2 analysis.</p></div></div>
      </div>
      <div class="pen-key">
        <span>&#x25A0; <b>Black / Blue Pen</b> = From Memory</span>
        <span>&#x25A1; <b>Green Pen</b> = Checked &amp; Fixed</span>
        <span>&#x2605; <b>Re-test</b> = Park Weak Terms on p. 27</span>
      </div>
      <div class="parent-guide">
        <h2>2-Minute Parent Quick Guide (No History Degree Needed)</h2>
        <ul>
          <li><b>How this earns 10% of the GCSE:</b> The Historic Environment Q4 essay is worth <b>16 marks out of 40</b> on Paper 2B (<b>0 SPaG marks</b>).</li>
          <li><b>Fastest 5-minute check you can run:</b> Flip to the <b>Quiz Answer Key (pp. 56&ndash;57)</b> and read 5 questions aloud from <b>pp. 32&ndash;37</b>. Tick every <b>bolded keyword</b> your teen says cleanly.</li>
          <li><b>One golden question for essays:</b> After any paragraph they read you, ask: <i>&ldquo;So what &mdash; how does that site feature link to the wider period?&rdquo;</i> That single habit lifts Level 2 answers into Level 4.</li>
          <li><b>Calm pacing:</b> Two spreads a week plus one timed 24-minute essay per weekend covers this entire book comfortably before Paper 2.</li>
        </ul>
      </div>
    </div>
    ${renderPageFooter(meta, 3)}
  </section>`);

  // p. 4 (L): AQA 8145/2B Roadmap + RAG Mastery Tracker
  const ragRows = [
    ...criteria.map((c) => [`Criterion ${c.num}: ${c.headline.split(':')[0]}`, `pp. ${6 + (c.num - 1) * 2}–${7 + (c.num - 1) * 2}`]),
    ...phases.map((p) => [`Map ${p.title}`, `pp. ${20 + (p.num - 1) * 2}–${21 + (p.num - 1) * 2}`]),
    ['60-Question Quiz + Answer Key', 'pp. 32–37'],
    ['Worked Models M1–M3 (Study & Annotate)', 'pp. 38–43'],
    ['Unseen Timed Essays U1–U3 (24 mins each)', 'pp. 44–55'],
  ];
  pages.push(`
  <section class="page verso" data-page="4" data-kind="roadmap">
    ${renderPageHeader(`HistoryStep &middot; AQA ${meta.specCode} Q4 Roadmap`, '16 Marks · 0 SPaG')}
    <div class="body-fill" style="gap:3mm;">
      <div>
        <h1 class="pg-h1">Your 24-Minute Exam-Room Strategy</h1>
        <p class="pg-lead">AQA Paper 2B Question 4 carries <b>16 marks (AO1: 8 &middot; AO2: 8 &middot; 0 SPaG)</b> inside a 60-minute British Depth Study. Never retell the story like a tourist leaflet &mdash; bridge every physical site feature to wider context and reach a weighed judgement.</p>
      </div>
      <div class="rm-steps">
        <div class="rm-step"><b>0–3 mins</b><span>Plan 3 factor paragraphs + site facts + 1-line judgement.</span></div>
        <div class="rm-step"><b>3–17 mins</b><span>Write 3 developed paragraphs linking site &rarr; wider context.</span></div>
        <div class="rm-step"><b>17–22 mins</b><span>Write a sustained conclusion weighing why one drove the rest.</span></div>
        <div class="rm-step"><b>22–24 mins</b><span>Check dates, site details &amp; exact wording of the question.</span></div>
      </div>
      <div class="box-tint">
        <p style="font-size:7.6pt;line-height:1.38;"><b>Beat the Tour-Guide Trap:</b> Listing dimensions, weapons, or dates without explaining <i>how they reflect or caused wider events</i> caps answers in <b>Level 1–2 (1–8/16)</b>. Always tie <b>Site Detail &rarr; Wider Period Context &rarr; Judgement</b> in every paragraph.</p>
      </div>
      <div>
        <div class="sec-h">RAG Mastery Tracker<span>Tick honestly after green-pen checks</span></div>
        <table class="rag-table">
          <thead><tr><th>Topic / Task</th><th class="c">Pages</th><th class="c">Red</th><th class="c">Amber</th><th class="c">Green</th></tr></thead>
          <tbody>
            ${ragRows.map(([lbl, pg]) => `<tr><td>${esc(lbl)}</td><td class="c">${esc(pg)}</td><td class="c"><span class="chk-sq"></span></td><td class="c"><span class="chk-sq"></span></td><td class="c"><span class="chk-sq"></span></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
    ${renderPageFooter(meta, 4)}
  </section>`);

  // p. 5 (R): Live Studio Audio Guide QR + All 7 AQA Criteria + Timeline
  pages.push(`
  <section class="page recto" data-page="5" data-kind="audio-criteria">
    ${renderPageHeader('HistoryStep &middot; Free Studio Audio &amp; 7 Criteria', 'FOR 2027 EXAMS')}
    <div class="body-fill" style="gap:3.2mm;">
      <div class="qr-hero">
        <div class="qr-box">${qrSvg(meta.studioQrUrl)}</div>
        <div class="qr-txt">
          <h2>Listen Free: Live 2027 Studio Audio Guide</h2>
          <p>Point any phone camera at this QR code to open the free interactive Historic Environment Studio &mdash; <b>${esc(meta.voiceMeta)}</b>, clickable phase maps, Tour-Guide Trap sorter, and Q4 Essay Sandbox. <b>Zero logins, zero subscriptions.</b></p>
          <div class="qr-url">${esc(meta.studioQrUrl)}</div>
        </div>
      </div>
      <div>
        <div class="sec-h">All 7 AQA Historic Environment Criteria Covered<span>Tick each criterion before your exam</span></div>
        <div class="crit7-grid">
          ${criteria.map((c) => `
            <div class="crit7-item">
              <b class="cnum">${c.num}</b>
              <div><h4>${esc(c.tag.replace(/^CRITERION \d+ · /, ''))}</h4><p>${esc(c.hook)}</p></div>
            </div>`).join('')}
          <div class="crit7-item" style="background:#f5f5f5;">
            <b class="cnum">&#x2713;</b>
            <div><h4>AO1 + AO2 · 0 SPaG</h4><p>Combine accurate site details (AO1) with weighed causal links (AO2). Save SPaG worry for Papers 1 &amp; 2A.</p></div>
          </div>
        </div>
      </div>
      <div>
        <div class="sec-h">Key Events Timeline (Criterion 7 Anchor Strip)<span>Learn these 6 milestones cold</span></div>
        <div class="tl-grid">
          ${timeline.map(([d, t]) => `<div class="tl-card"><div class="tl-date">${esc(d)}</div><div class="tl-txt">${esc(t)}</div></div>`).join('')}
        </div>
      </div>
    </div>
    ${renderPageFooter(meta, 5)}
  </section>`);

  // pp. 6–19: 7 Criteria Facing Spreads (14 pages)
  criteria.forEach((c, idx) => {
    const lp = 6 + idx * 2;
    const rp = lp + 1;
    // Left Knowledge
    pages.push(`
    <section class="page verso" data-page="${lp}" data-kind="knowledge">
      ${renderPageHeader(`HistoryStep &middot; Knowledge Sheet <span class="kt-pill">${esc(c.tag)}</span>`, meta.shortTitle)}
      <div class="body-fill" style="gap:2.4mm;">
        <div class="eq-box">
          <div>
            <div class="eq-kicker">${esc(meta.displayTitle)} &middot; Left Page (Cover to Blurt on p. ${rp})</div>
            <h1 class="eq-title">${esc(c.headline)}</h1>
            <div class="eq-hook">${esc(c.hook)}</div>
          </div>
          <div><div class="eq-qr">${qrSvg(meta.studioQrUrl)}</div><div class="eq-qr-lbl">AUDIO GUIDE</div></div>
        </div>
        <div class="ks-pillars">
          ${c.pillars.map((p, pi) => `
            <div class="ks-pillar">
              <div class="ks-phead">
                <span class="ks-num">${pi + 1}</span>
                <span class="ks-tag">${esc(p.tag)}</span>
                <span class="ks-ptitle">${esc(p.headline)}</span>
              </div>
              <div class="ks-cards">
                ${p.items.map((it) => `
                  <div class="ks-card">
                    <div>
                      <div class="ks-ct">${esc(it.t)}</div>
                      <div class="ks-cd">${renderMd(it.d)}</div>
                    </div>
                    <div class="ks-cl">&rarr; ${renderMd(it.l)}</div>
                  </div>`).join('')}
              </div>
            </div>`).join('')}
        </div>
        <div class="ks-bottom">
          <div class="ks-verdict">
            <div class="ks-v-lbl">Exam Verdict &amp; Judgement</div>
            <div class="ks-v-head">${esc(c.verdict.headline)}</div>
            <div class="ks-v-sub">${esc(c.verdict.sub)}</div>
            <div class="ks-v-arg"><b>OR ARGUE:</b> ${esc(c.verdict.counter)}</div>
          </div>
          <div class="ks-gd">
            <div class="ks-gd-h">Going Deeper Clues (Stretch to 16/16)</div>
            ${c.deeper.map((g, gi) => `<div class="ks-gd-it"><b>${gi + 1}. ${esc(g.t)}:</b> ${esc(g.d)}</div>`).join('')}
          </div>
        </div>
      </div>
      ${renderPageFooter(meta, lp)}
    </section>`);

    // Right Blurt (EXACT 8.5mm pitch)
    pages.push(`
    <section class="page recto" data-page="${rp}" data-kind="blurt">
      <header class="top-bar">
        <div class="brand">HistoryStep &middot; Active-Recall Blurt <span class="kt-pill">${esc(c.tag)}</span></div>
        <div class="meta-checks">
          <span class="chk-grp"><span class="chk-sq"></span>Blurt</span>
          <span class="chk-grp"><span class="chk-sq"></span>Green Pen</span>
          <span class="chk-grp"><span class="chk-sq"></span>Ready</span>
        </div>
      </header>
      <div class="body-fill" style="gap:2.6mm;">
        <div class="eq-box">
          <div>
            <div class="eq-kicker">Right Page &middot; Cover p. ${lp} &amp; Write From Memory</div>
            <h1 class="eq-title">${esc(c.headline)}</h1>
            <div class="eq-hook">1. Cover p. ${lp} &middot; 2. Jot 3 facts per pillar &amp; explain &ldquo;so what?&rdquo; &middot; 3. Fix gaps in green pen</div>
          </div>
          <div><div class="eq-qr">${qrSvg(meta.studioQrUrl)}</div><div class="eq-qr-lbl">AUDIO GUIDE</div></div>
        </div>
        ${c.pillars.map((p, pi) => `
          <div class="blurt-row">
            <div class="blurt-rh"><b class="bn">${pi + 1}</b><span>${esc(p.headline)}</span></div>
            <div class="blurt-cols">
              <div><div class="blurt-lbl">KEY SITE FACTS (NAMES, DATES, STATS)</div>${ruledLines(4, 'blurt-line')}</div>
              <div><div class="blurt-lbl">SO WHAT? LINK TO WIDER CONTEXT</div>${ruledLines(4, 'blurt-line')}</div>
            </div>
          </div>`).join('')}
        <div class="blurt-bot">
          <div class="blurt-panel">
            <h4>My Judgement + Or Argue</h4>
            <div class="blurt-prompt">Which pillar mattered most here? Give one counter-argument.</div>
            ${ruledLines(4, 'blurt-line')}
          </div>
          <div class="blurt-panel">
            <h4>Top Green-Pen Gap (Copy to p. 27)</h4>
            <div class="blurt-prompt">What fact, date, or link did you miss? Test it again in 3 days.</div>
            ${ruledLines(4, 'blurt-line')}
          </div>
        </div>
      </div>
      ${renderPageFooter(meta, rp)}
    </section>`);
  });

  // pp. 20–25: 3 Tactical Phase Map Spreads (6 pages)
  phases.forEach((ph, idx) => {
    const lp = 20 + idx * 2;
    const rp = lp + 1;
    pages.push(`
    <section class="page verso" data-page="${lp}" data-kind="phase-map">
      ${renderPageHeader(`HistoryStep &middot; Tactical Map <span class="kt-pill">PHASE ${ph.num} OF 3</span>`, ph.dates)}
      <div class="body-fill" style="gap:3mm;">
        <div>
          <h1 class="pg-h1">${esc(ph.title)}</h1>
          <p class="pg-lead">${esc(ph.summary)}</p>
        </div>
        <figure class="map-frame">
          <img src="${mapUris[idx]}" alt="${esc(ph.title)} tactical map">
          <figcaption class="map-cap">HistoryStep Natural Earth Cartography (Hub IP &middot; Monochrome Print Edition). Scan p. 5 QR for interactive colour map &amp; audio.</figcaption>
        </figure>
        <div class="sec-h" style="margin-top:1mm;">Key Map Stops to Master (Audio Guide Stops)<span>Cover &amp; explain each &ldquo;so what?&rdquo;</span></div>
        <div class="hs-guide-grid">
          ${ph.hotspots.map((hs) => `<div class="hs-guide-card"><b>${esc(hs.label)}</b><span>${esc(hs.hint)}</span></div>`).join('')}
        </div>
        <div class="box-tint" style="margin-top:1.5mm;">
          <p style="font-size:7.6pt;line-height:1.4;"><b>Exam-Room Map Habit:</b> Never write &ldquo;on the map it shows&hellip;&rdquo; like a tourist. Turn each numbered stop above into one <b>Location / Terrain &rarr; Military Outcome &rarr; Wider Context</b> sentence on the facing blurt sheet (<b>p. ${rp}</b>).</p>
        </div>
      </div>
      ${renderPageFooter(meta, lp)}
    </section>`);

    pages.push(`
    <section class="page recto" data-page="${rp}" data-kind="blurt">
      <header class="top-bar">
        <div class="brand">HistoryStep &middot; Map Hotspot Blurt <span class="kt-pill">PHASE ${ph.num}</span></div>
        <div class="meta-checks">
          <span class="chk-grp"><span class="chk-sq"></span>Blurt</span>
          <span class="chk-grp"><span class="chk-sq"></span>Green Pen</span>
        </div>
      </header>
      <div class="body-fill" style="gap:2.8mm;">
        <div>
          <h1 class="pg-h1">${esc(ph.title)}: Explain Each Stop</h1>
          <p class="pg-lead">Look at the monochrome map on page ${lp} (or cover the hints) and write <b>what happened</b> plus <b>why it matters for wider context</b>.</p>
        </div>
        ${ph.hotspots.map((hs) => `
          <div class="phase-blurt-box">
            <div class="phase-blurt-h">${esc(hs.label)}</div>
            <div class="phase-blurt-p">${esc(hs.hint)}</div>
            ${ruledLines(5, 'blurt-line')}
          </div>`).join('')}
        <div class="phase-blurt-box" style="background:#f7f7f7;">
          <div class="phase-blurt-h">Phase ${ph.num} Big-Picture Link</div>
          <div class="phase-blurt-p">${esc(ph.bigQuestion)}</div>
          ${ruledLines(3, 'blurt-line')}
        </div>
      </div>
      ${renderPageFooter(meta, rp)}
    </section>`);
  });

  // p. 26 (L): Public Domain Archival Plate Gallery
  pages.push(`
  <section class="page verso" data-page="26" data-kind="pd-gallery">
    ${renderPageHeader('HistoryStep &middot; Archival Visual Evidence Gallery', '100% PD / CC0 Plates')}
    <div class="body-fill" style="gap:2.6mm;">
      <div>
        <h1 class="pg-h1">Contemporary &amp; Historical Source Plates</h1>
        <p class="pg-lead">Every plate below is cleared <b>Public Domain or CC0 1.0</b> (zero CC BY-SA, zero AI art). Use these images to picture real terrain, ships, weapons, and propaganda.</p>
      </div>
      <div class="gal-grid">
        ${gallery.map((g, gi) => {
          const isBayeux = /bayeux/i.test(g.path);
          const cls =
            g.size === 'cameo-tall'
              ? 'cameo-tall'
              : g.size === 'cameo-wide'
                ? 'cameo-wide'
                : g.size === 'wide-span'
                  ? 'wide-span'
                  : isBayeux
                    ? 'contain-img'
                    : '';
          return `
          <figure class="gal-card ${cls}">
            <img src="${plateUris[gi]}" alt="${esc(g.title)}">
            <b>${esc(g.title)}</b>
            <p>${esc(g.caption)}</p>
          </figure>`;
        }).join('')}
        ${gallery.length % 2 === 1 && !gallery.some((g) => g.size === 'wide-span')
          ? `<div class="gal-card" style="justify-content:space-between;padding:2.8mm 3mm;background:#f7f7f7;">
              <div>
                <b style="margin-top:0;font-size:8pt;border-bottom:0.7pt solid #000;padding-bottom:0.8mm;">Visual Clue Quick-Check (AO1 &rarr; AO2)</b>
                <p style="font-size:7pt;margin-top:1mm;line-height:1.34;">Pick one plate on this page. Note <b>two concrete physical details</b> and link them to wider context:</p>
              </div>
              <div>${ruledLines(3, 'blurt-line')}</div>
            </div>`
          : ''}
      </div>
    </div>
    ${renderPageFooter(meta, 26)}
  </section>`);

  // p. 27 (R): Feature-to-Context Linker + 18-Row Re-Test List
  pages.push(`
  <section class="page recto" data-page="27" data-kind="linker-retest">
    ${renderPageHeader('HistoryStep &middot; Linker Drill &amp; Re-Test List', meta.shortTitle)}
    <div class="body-fill" style="gap:3mm;">
      <div>
        <div class="sec-h">Feature-to-Wider-Context Linker (Cover Right Column!)<span>AO1 &rarr; AO2 bridge drill</span></div>
        <table class="link-table">
          <thead><tr><th style="width:43%;">Physical / Site Feature (AO1)</th><th>Wider Historical Context &amp; Significance (AO2)</th></tr></thead>
          <tbody>${linker.map(([f, w]) => `<tr><td><b>${esc(f)}</b></td><td>${esc(w)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <div>
        <div class="sec-h">My Re-Test List (18 Rows)<span>Write missed facts from blurts &amp; quizzes</span></div>
        <p style="font-size:7.1pt;font-style:italic;margin-bottom:1.6mm;color:#222222;">${esc(meta.retestCuratorNote)}</p>
        <table class="retest-table">
          <thead><tr><th style="width:8%;">#</th><th style="width:38%;">Date / Person / Site Feature</th><th style="width:42%;">Why It Matters (&ldquo;So What?&rdquo;)</th><th style="width:12%;">Fixed?</th></tr></thead>
          <tbody>${Array.from({ length: 18 }, (_, i) => `<tr><td>${i + 1}</td><td></td><td></td><td style="text-align:center;"><span class="chk-sq"></span></td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
    ${renderPageFooter(meta, 27)}
  </section>`);

  // p. 28 (L): Who's Who Key Figures
  pages.push(`
  <section class="page verso" data-page="28" data-kind="whos-who">
    ${renderPageHeader('HistoryStep &middot; Who&rsquo;s Who Dossier', '10 Key Figures')}
    <div class="body-fill" style="gap:2.6mm;">
      <div>
        <h1 class="pg-h1">10 Key Figures Connected to the Site</h1>
        <p class="pg-lead">Cover the notes below each name to recall exact roles, actions, and exam significance for Criterion 5.</p>
      </div>
      <div class="ww-grid">
        ${whosWho.map((w) => `
          <div class="ww-card">
            <div class="ww-top"><b>${esc(w.name)}</b><span class="ww-era">${esc(w.era)}</span></div>
            <div class="ww-role">${esc(w.role)}</div>
            <p class="ww-det">${esc(w.detail)}</p>
            <div class="ww-lnk"><b>EXAM VALUE:</b> ${esc(w.link)}</div>
          </div>`).join('')}
      </div>
      <div class="box-tint">
        <p style="font-size:7.5pt;line-height:1.36;"><b>Examiner Tip:</b> Naming individuals is never enough on its own. Always pair a name with a <b>specific action or decision</b> and explain how it interacted with physical site features (terrain, shoals, forts, or weather).</p>
      </div>
    </div>
    ${renderPageFooter(meta, 28)}
  </section>`);

  // p. 29 (R): 12 Anchor Dates + Myth vs Fact
  pages.push(`
  <section class="page recto" data-page="29" data-kind="dates-myths">
    ${renderPageHeader('HistoryStep &middot; Anchor Dates &amp; Myth Buster', meta.shortTitle)}
    <div class="body-fill" style="gap:3.2mm;">
      <div>
        <div class="sec-h">12 Must-Know Anchor Dates<span>Cover descriptions &amp; test out of order</span></div>
        <div class="dates-grid">
          ${dates.map(([d, t]) => `<div class="date-cell"><b>${esc(d)}</b><span>${esc(t)}</span></div>`).join('')}
        </div>
      </div>
      <div>
        <div class="sec-h">4 Exam Myths vs Historical Reality<span>Stop repeating popular misconceptions!</span></div>
        <div style="display:flex;flex-direction:column;gap:2.2mm;">
          ${myths.map(([bad, good]) => `
            <div class="myth-card">
              <div class="myth-bad"><b>MYTH:</b> ${esc(bad)}</div>
              <div class="myth-good"><b>REALITY:</b> ${esc(good)}</div>
            </div>`).join('')}
        </div>
      </div>
      <div class="box-tint">
        <p style="font-size:7.45pt;line-height:1.38;"><b>Precision Rule:</b> Examiners reward exact dates and honest nuance — e.g., distinguishing what caused tactical breakdown from what delivered total destruction or later propaganda.</p>
      </div>
    </div>
    ${renderPageFooter(meta, 29)}
  </section>`);

  // p. 30 (L): AQA L1–L4 Matrix + Tour-Guide Trap Comparison
  pages.push(`
  <section class="page verso" data-page="30" data-kind="exam-technique">
    ${renderPageHeader(`HistoryStep &middot; AQA ${meta.specCode} Q4 Mark Matrix`, '16 Marks · 0 SPaG')}
    <div class="body-fill" style="gap:2.8mm;">
      <div>
        <h1 class="pg-h1">How Examiners Mark Question 4 (16m &middot; 0 SPaG)</h1>
        <p class="pg-lead">AQA awards <b>8 marks AO1</b> (knowledge &amp; understanding of site/period) and <b>8 marks AO2</b> (explanation, analysis &amp; judgement). <b>Zero SPaG marks</b> apply on Paper 2B.</p>
      </div>
      <table class="ms-table">
        <thead><tr><th style="width:18%;">Level / Marks</th><th style="width:41%;">What It Looks Like</th><th>How to Climb Higher</th></tr></thead>
        <tbody>
          <tr><td><b>Level 4</b><br>13–16 / 16</td><td>Complex explanation weaving <b>site-specific evidence</b> into 3+ factors with a <b>sustained judgement</b> growing out of analysis.</td><td>Check every paragraph asks <i>so what?</i> and links factors together.</td></tr>
          <tr><td><b>Level 3</b><br>9–12 / 16</td><td>Developed explanation of named statement and 1–2 other factors with accurate site details.</td><td>Add explicit comparison between factors + clear yardstick conclusion.</td></tr>
          <tr><td><b>Level 2</b><br>5–8 / 16</td><td>Simple explanation or heavy storytelling (&ldquo;Tour-Guide Trap&rdquo;) with sparse analytical links.</td><td>Cut narrative retelling; lead every paragraph with a factor claim.</td></tr>
          <tr><td><b>Level 1</b><br>1–4 / 16</td><td>Basic assertions or isolated site description with minimal historical context.</td><td>Pair every feature directly with wider unit developments &amp; dates.</td></tr>
        </tbody>
      </table>
      <div class="sec-h" style="margin-top:1mm;">Live Comparison: ${esc(trapCompare.focus)}</div>
      <div class="trap-box">
        <h4>&#x2717; ${esc(trapCompare.l2Title)}</h4>
        <p>${esc(trapCompare.l2Text)}</p>
        <div class="trap-why">${esc(trapCompare.l2Why)}</div>
      </div>
      <div class="trap-box good">
        <h4>&#x2713; ${esc(trapCompare.l4Title)}</h4>
        <p>${esc(trapCompare.l4Text)}</p>
        <div class="trap-why">${esc(trapCompare.l4Why)}</div>
      </div>
    </div>
    ${renderPageFooter(meta, 30)}
  </section>`);

  // p. 31 (R): 4 Weak → Strong Upgrades + AQA Command-Word Glossary
  pages.push(`
  <section class="page recto" data-page="31" data-kind="upgrade-lab">
    ${renderPageHeader('HistoryStep &middot; Weak-to-Strong Upgrade Lab', 'Beat the Tour-Guide Trap')}
    <div class="body-fill" style="gap:3mm;">
      <div>
        <h1 class="pg-h1">4 Instant Upgrades From Level 2 to Level 4</h1>
        <p class="pg-lead">Read each weak descriptive line, try upgrading it aloud first, then check the analytical Level 4 version below.</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:2.4mm;">
        ${upgrades.map(([w, s], i) => `
          <div class="upg-card">
            <div class="upg-weak"><b>WEAK #${i + 1} (Level 2 Description):</b> ${esc(w)}</div>
            <div class="upg-strong"><b>&rarr; LEVEL 4 UPGRADE:</b> ${esc(s)}</div>
          </div>`).join('')}
      </div>
      <div>
        <div class="sec-h">AQA 8145/2B Q4 Command-Word &amp; Strategy Glossary<span>Plain English for Exam Day</span></div>
        <div class="cmd-grid">
          <div class="cmd-card"><b>&ldquo;How far does a study support&hellip;?&rdquo;</b><span>Weigh the stated factor directly against 2+ other factors using specific site evidence and a clear verdict.</span></div>
          <div class="cmd-card"><b>&ldquo;Site-specific evidence&rdquo;</b><span>Physical place, layout, terrain, structure, design, named people, or period values &mdash; not generic textbook summaries.</span></div>
          <div class="cmd-card"><b>&ldquo;Contextual knowledge&rdquo;</b><span>Wider unit events, treaties, beliefs, politics, and aftermath that explain why the site mattered.</span></div>
          <div class="cmd-card"><b>&ldquo;Sustained judgement&rdquo;</b><span>One consistent line of argument running from your opening line through the body into your conclusion.</span></div>
          <div class="cmd-card"><b>&ldquo;0 SPaG Marks&rdquo;</b><span>Write clearly in full paragraphs, but spend zero minutes stressing over fancy thesaurus words — clarity wins.</span></div>
          <div class="cmd-card"><b>&ldquo;Target Length: 350–435w&rdquo;</b><span>Roughly 1.5–2 sides of A4 handwriting in 24 minutes — 4 tight paragraphs beat a rushed 4-page waffle.</span></div>
        </div>
      </div>
    </div>
    ${renderPageFooter(meta, 31)}
  </section>`);

  // pp. 32–37: 60 Quick-Fire Quiz Questions (10 per page)
  let qCounter = 1;
  quizSections.forEach((sec, si) => {
    const pNo = 32 + si;
    const side = pNo % 2 === 0 ? 'verso' : 'recto';
    pages.push(`
    <section class="page ${side}" data-page="${pNo}" data-kind="quiz-bank">
      ${renderPageHeader(`HistoryStep &middot; Rapid-Recall Quiz (${si + 1} of 6) <span class="kt-pill">${esc(sec.badge)}</span>`, meta.shortTitle)}
      <div class="body-fill" style="gap:2.2mm;">
        <div>
          <h1 class="pg-h1" style="font-size:14.2pt;">${esc(sec.title)}</h1>
          <p class="pg-lead">${esc(sec.subtitle)} &mdash; <b>Check answers on pp. 56&ndash;57</b>.</p>
        </div>
        <div class="qz-list">
          ${sec.questions.map((it) => {
            const num = qCounter++;
            return `
            <div class="qz-item">
              <div class="qz-head">
                <span class="qz-num">Q${num}</span>
                <div class="qz-q">${esc(it.q)}<span class="qz-era-tag">${esc(it.era)}</span></div>
              </div>
              <div class="qz-write"></div>
            </div>`;
          }).join('')}
        </div>
      </div>
      ${renderPageFooter(meta, pNo)}
    </section>`);
  });

  // pp. 38–43: 3 Worked Grade 9 Q4 Models (2p each)
  workedModels.forEach((m, mi) => {
    const lp = 38 + mi * 2;
    const rp = lp + 1;
    const wc = m.paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
    pages.push(`
    <section class="page verso" data-page="${lp}" data-kind="models-q4-${mi + 1}">
      ${renderPageHeader(`HistoryStep &middot; Worked Model ${m.code} (${mi + 1} of 3)`, '16 Marks · 0 SPaG')}
      <div class="body-fill" style="gap:2.8mm;">
        <div class="md-bhead">
          <div><span class="ex-qnum">MODEL ${m.code}</span><span style="font-size:8.6pt;font-weight:700;">${esc(m.title)}</span></div>
          <span class="ex-marks">${esc(m.verdictLabel)} &middot; ${wc}w</span>
        </div>
        <div class="md-stem">${esc(m.stem)}</div>
        <div class="md-answer">
          ${m.paragraphs.map((p, pi) => `<p><span class="md-tag-inline">${pi === 0 ? 'Factor 1' : pi === 1 ? 'Factor 2' : pi === 2 ? 'Factor 3' : 'Verdict'}</span>${esc(p)}</p>`).join('')}
        </div>
        <div class="box-tint">
          <p style="font-size:7.35pt;line-height:1.36;"><b>Real AQA Timed-Exam Envelope:</b> Written in plain, clear Year 11 English at <b>${wc} words</b> (inside the calibrated 350&ndash;435w top-tier range) &mdash; zero parentheses, zero thesaurus waffle, zero SPaG marks needed.</p>
        </div>
      </div>
      ${renderPageFooter(meta, lp)}
    </section>`);

    pages.push(`
    <section class="page recto" data-page="${rp}" data-kind="models-q4-notes-${mi + 1}">
      ${renderPageHeader(`HistoryStep &middot; Model ${m.code} Examiner Breakdown`, meta.shortTitle)}
      <div class="body-fill" style="gap:3.2mm;">
        <div>
          <h1 class="pg-h1">Why Model ${m.code} Hits Level 4 (16/16 &middot; 0 SPaG)</h1>
          <p class="pg-lead">Study how site-specific details connect straight to wider context and judgement &mdash; then practise recalling this plan below.</p>
        </div>
        <div class="md-why-box">
          <h3>AQA Criteria Covered Inside This Essay</h3>
          <ul>${m.criteriaHit.map((ch) => `<li>${esc(ch)}</li>`).join('')}</ul>
        </div>
        <div class="md-annot-card">
          <b>Level 3 &rarr; Level 4 Upgrade Secret</b>
          <p>${esc(m.l3ToL4Note)}</p>
        </div>
        <div class="box">
          <div class="sec-h">Cover p. ${lp} &amp; Reconstruct This 4-Paragraph Plan<span>Test before turning page</span></div>
          <div class="plan-card" style="border:none;padding:0;">
            <b>Paragraph 1 &mdash; Named Factor + Site Evidence:</b>
            ${ruledLines(3, 'blurt-line')}
            <b style="margin-top:2mm;">Paragraph 2 &mdash; Rival Factor 1 + Wider Context:</b>
            ${ruledLines(3, 'blurt-line')}
            <b style="margin-top:2mm;">Paragraph 3 &mdash; Rival Factor 2 / Limits:</b>
            ${ruledLines(3, 'blurt-line')}
            <b style="margin-top:2mm;">Paragraph 4 &mdash; 1-Sentence Sustained Judgement:</b>
            ${ruledLines(2, 'blurt-line')}
          </div>
        </div>
      </div>
      ${renderPageFooter(meta, rp)}
    </section>`);
  });

  // pp. 44–55: 3 Unseen 16-Mark Practice Packs (4p each: L Prompt+Plan · R/L 2×8.5mm Writing · R Exemplar+Self-Mark)
  unseenPacks.forEach((u, ui) => {
    const pPrompt = 44 + ui * 4;
    const pWrite1 = pPrompt + 1;
    const pWrite2 = pPrompt + 2;
    const pModel = pPrompt + 3;
    const wc = u.paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;

    pages.push(`
    <section class="page verso" data-page="${pPrompt}" data-kind="practice-q4-${u.num}">
      ${renderPageHeader(`HistoryStep &middot; Unseen Practice ${u.code} (${u.num} of 3)`, '24 Mins · 16m · 0 SPaG')}
      <div class="body-fill" style="gap:3mm;">
        <div class="md-bhead">
          <div><span class="ex-qnum">UNSEEN ${u.code}</span><span style="font-size:8.6pt;font-weight:700;">${esc(u.title)}</span></div>
          <span class="ex-marks">16 Marks &middot; 0 SPaG &middot; 24 Mins</span>
        </div>
        <div class="md-stem">${esc(u.stem)}</div>
        <div class="box-tint">
          <p style="font-size:7.4pt;line-height:1.35;"><b>Timed Instructions:</b> Set a timer for <b>24 minutes</b>. Spend 3 minutes sketching your 4-paragraph plan below, then write your full answer on the next <b>2 ruled exam pages (pp. ${pWrite1}&ndash;${pWrite2})</b> before checking page ${pModel}.</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:2.4mm;flex:1;">
          ${u.planPrompts.map((pp, pi) => `
            <div class="plan-card">
              <b>Box ${pi + 1}:</b>
              <span>${esc(pp)}</span>
              ${ruledLines(3, 'blurt-line')}
            </div>`).join('')}
        </div>
      </div>
      ${renderPageFooter(meta, pPrompt)}
    </section>`);

    // 2 Full Ruled 8.5mm Writing Pages (R + L)
    pages.push(`
    <section class="page recto" data-page="${pWrite1}" data-kind="practice-write">
      ${renderPageHeader(`HistoryStep &middot; Unseen ${u.code} Writing Sheet (1 of 2)`, '8.5 mm Exam Lines')}
      <div class="exw-wrap">
        <div style="font-size:7pt;font-weight:700;color:#333333;margin-bottom:1.2mm;">Start your timed Q4 essay here &mdash; target 1.5 to 2 sides (~350–435 words) &middot; Continue on page ${pWrite2}.</div>
        ${ruledLines(29, 'exw-line')}
      </div>
      ${renderPageFooter(meta, pWrite1)}
    </section>`);

    pages.push(`
    <section class="page verso" data-page="${pWrite2}" data-kind="practice-write">
      ${renderPageHeader(`HistoryStep &middot; Unseen ${u.code} Writing Sheet (2 of 2)`, 'Stop at 24 Mins')}
      <div class="exw-wrap">
        <div style="font-size:7pt;font-weight:700;color:#333333;margin-bottom:1.2mm;">Continuation for Unseen ${u.code} &mdash; end with a clear sustained judgement tying back to the question statement.</div>
        ${ruledLines(29, 'exw-line')}
      </div>
      ${renderPageFooter(meta, pWrite2)}
    </section>`);

    // Unseen Exemplar + Self-Mark (R)
    pages.push(`
    <section class="page recto" data-page="${pModel}" data-kind="practice-q4-model-${u.num}">
      ${renderPageHeader(`HistoryStep &middot; Unseen ${u.code} Grade 9 Exemplar`, `Self-Mark · ${wc}w`)}
      <div class="body-fill" style="gap:2.5mm;">
        <div class="md-bhead">
          <div><span class="ex-qnum">${u.code} EXEMPLAR</span><span style="font-size:8.4pt;font-weight:700;">${esc(u.title)}</span></div>
          <span class="ex-marks">Level 4 (16/16 &middot; 0 SPaG)</span>
        </div>
        <div class="md-answer compact">
          ${u.paragraphs.map((p, pi) => `<p><span class="md-tag-inline">${pi === 0 ? 'Factor 1' : pi === 1 ? 'Factor 2' : pi === 2 ? 'Factor 3' : 'Verdict'}</span>${esc(p)}</p>`).join('')}
        </div>
        <div class="box">
          <div class="sec-h">Green-Pen Self-Mark Checklist (AO1: 8 &middot; AO2: 8 &middot; 0 SPaG)<span>Tick honestly!</span></div>
          <div class="sm-mini-list">
            ${u.selfCheck.map((sc) => `<div class="sm-mini-it"><span class="chk-sq" style="margin-top:0.5mm;"></span><span>${esc(sc)}</span></div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;border-top:0.7pt dashed #666666;margin-top:2mm;padding-top:1.6mm;font-size:7.6pt;font-weight:700;">
            <span>My Self-Marked Score: ______ / 16 (0 SPaG)</span>
            <span>Level Hit: &nbsp; L1 &nbsp; L2 &nbsp; L3 &nbsp; L4</span>
          </div>
        </div>
      </div>
      ${renderPageFooter(meta, pModel)}
    </section>`);
  });

  // pp. 56–57: 60-Question Answer Key (30 per page)
  const flatQuiz = [];
  let qi = 1;
  quizSections.forEach((sec) => sec.questions.forEach((it) => flatQuiz.push({ num: qi++, ...it })));
  [
    [56, 'verso', flatQuiz.slice(0, 30), 'Q1–Q30'],
    [57, 'recto', flatQuiz.slice(30, 60), 'Q31–Q60'],
  ].forEach(([pNo, side, slice, rng]) => {
    pages.push(`
    <section class="page ${side}" data-page="${pNo}" data-kind="quiz-answers">
      ${renderPageHeader(`HistoryStep &middot; Complete Quiz Answer Key (${rng})`, meta.shortTitle)}
      <div class="body-fill" style="gap:2.2mm;">
        <div style="font-size:7.4pt;color:#222222;"><b>Parent &amp; Solo Check Rule:</b> Listen for the <b>bolded mark-bearing keyword</b> in each answer. Park missed items on page 27.</div>
        <div class="qa-grid">
          ${slice.map((it) => `
            <div class="qa-item">
              <div class="qa-top"><span class="qa-num">Q${it.num}</span><div class="qa-q">${esc(it.q)}</div></div>
              <div class="qa-a">${it.a}</div>
            </div>`).join('')}
        </div>
      </div>
      ${renderPageFooter(meta, pNo)}
    </section>`);
  });

  // p. 58 (L): Night-Before 18 Killer Facts + 24-Minute Clock
  pages.push(`
  <section class="page verso" data-page="58" data-kind="night-before">
    ${renderPageHeader('HistoryStep &middot; Night-Before Sheet', meta.examDateHint)}
    <div class="body-fill" style="gap:3.2mm;">
      <div>
        <h1 class="pg-h1">18 Killer Facts, Stats &amp; Phrases</h1>
        <p class="pg-lead">Read this single page calmly the evening before Paper 2. Every item drops straight into a Level 4 paragraph.</p>
      </div>
      <div class="nb-grid">
        ${nightBefore.map(([st, desc]) => `<div class="nb-card"><div class="nb-stat">${esc(st)}</div><div class="nb-desc">${esc(desc)}</div></div>`).join('')}
      </div>
      <div>
        <div class="sec-h">24-Minute Question 4 Exam-Room Clock<span>Print-room discipline = calm marks</span></div>
        <div class="clock-grid">
          <div class="clock-cell"><b>Min 0–3</b><span>Read stem twice. Sketch 3 factors + 1 verdict line.</span></div>
          <div class="clock-cell"><b>Min 3–17</b><span>3 paragraphs: Site Detail &rarr; Wider Context &rarr; Link.</span></div>
          <div class="clock-cell"><b>Min 17–22</b><span>Conclusion: weigh factors cleanly into one verdict.</span></div>
          <div class="clock-cell"><b>Min 22–24</b><span>Check exact dates, names &amp; qualification rules.</span></div>
        </div>
      </div>
      <div class="box-tint">
        <p style="font-size:7.6pt;line-height:1.4;"><b>Remember Your Golden Rule:</b> You earn <b>0 SPaG marks</b> on Question 4. Spend every spare second tightening causal links and exact site details &mdash; never leave a paragraph ending with bare storytelling.</p>
      </div>
    </div>
    ${renderPageFooter(meta, 58)}
  </section>`);

  // p. 59 (R): Picture Credits & Commercial Provenance Register (auto-emitted!)
  pages.push(`
  <section class="page recto" data-page="59" data-kind="picture-credits">
    ${renderPageHeader('HistoryStep &middot; Provenance &amp; Picture Credits', 'Zero AI Artwork')}
    <div class="body-fill" style="gap:2.6mm;">
      ${creditsHtml}
    </div>
    ${renderPageFooter(meta, 59)}
  </section>`);

  // p. 60 (L): Inside Back Cover — Free QR Studio + B2B School Class-Set Box + Cross-Sell + Honest Review Note
  pages.push(`
  <section class="page verso" data-page="60" data-kind="back-inside">
    ${renderPageHeader('HistoryStep &middot; Free Audio Hub &amp; Next Steps', 'historystep.co.uk')}
    <div class="body-fill" style="gap:3.6mm;">
      <div class="qr-hero">
        <div class="qr-box">${qrSvg(meta.studioQrUrl)}</div>
        <div class="qr-txt">
          <h2>Keep Revising Free at HistoryStep</h2>
          <p>Scan to revisit the free online Studio (<b>${esc(meta.voiceMeta)}</b>), interactive clickable maps, Tour-Guide Trap drills, and extra practice tools for Paper 2B &mdash; <b>zero logins, zero subscriptions, 100% browser-private</b>.</p>
          <div class="qr-url">${esc(meta.studioQrUrl)}</div>
        </div>
      </div>
      <div class="bi-b2b">
        <h3>Teaching This 2027 Site? Order Class Sets Direct</h3>
        <p>Equip every pupil in Year 10 or Year 11: <b>school class sets (30+ copies)</b> are available direct by school invoice at department rates (<b>&pound;5.50/copy</b>, saving 31% off Amazon RRP), plus full teacher guides, audio packs, and printable worksheets at <b>historystep.co.uk/schools/</b> &middot; <code>contact@historystep.co.uk</code>.</p>
      </div>
      <div>
        <div class="sec-h">Companion AQA 8145 Paper 2B Editions &amp; Resources</div>
        <div class="bi-cross">
          ${meta.crossSell.map((cs) => `<div class="bi-ccard"><b>${esc(cs.title)}</b><span>${esc(cs.meta)}</span></div>`).join('')}
        </div>
      </div>
      <div class="bi-review">
        <b>A Quick Honest Note:</b> Did this book help you feel calmer for your 2027 exam? As a small independent UK publisher, an honest two-sentence Amazon review helps other students, parents, and teachers discover independent history resources. Thank you!
      </div>
      <div class="bi-signoff">
        Wishing you steady nerves, clear links, and every success in May 2027 &mdash; <b>HistoryStep</b>.
      </div>
    </div>
    ${renderPageFooter(meta, 60)}
  </section>`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(meta.displayTitle)} — AQA 2027 KDP Interior (${TOTAL_PAGES}p)</title>
<style>${INTERIOR_CSS}</style>
</head>
<body>
${pages.join('\n')}
</body>
</html>`;
}

// =========================================================================
// FULL-COLOUR WRAPAROUND COVER (60p · EMPTY SPINE <79p · AQA VISUAL SEPARATION)
// =========================================================================
function buildWrapCoverHtml({ meta, colorUri }) {
  const spineIn = TOTAL_PAGES * SPINE_PER_PAGE_IN;
  const spineMm = spineIn * MM_PER_IN;
  const bleedMm = BLEED_IN * MM_PER_IN;
  const trimWmm = TRIM_W_IN * MM_PER_IN;
  const trimHmm = TRIM_H_IN * MM_PER_IN;
  const coverWIn = BLEED_IN + TRIM_W_IN + spineIn + TRIM_W_IN + BLEED_IN;
  const coverHIn = BLEED_IN + TRIM_H_IN + BLEED_IN;
  const coverWmm = coverWIn * MM_PER_IN;
  const coverHmm = coverHIn * MM_PER_IN;
  const logoSvgUri = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, 'public', 'icon-512.svg')).toString('base64')}`;

  const css = `
  ${fontFacesCss()}
  @page { size: ${coverWIn.toFixed(4)}in ${coverHIn.toFixed(4)}in; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${coverWmm.toFixed(3)}mm;
    height: ${coverHmm.toFixed(3)}mm;
    overflow: hidden;
    font-family: 'Inter', -apple-system, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .wrap {
    width: ${coverWmm.toFixed(3)}mm;
    height: ${coverHmm.toFixed(3)}mm;
    display: grid;
    grid-template-columns: ${(bleedMm + trimWmm).toFixed(3)}mm ${spineMm.toFixed(3)}mm ${(trimWmm + bleedMm).toFixed(3)}mm;
    background: #ffffff;
  }

  /* BACK PANEL */
  .back-panel {
    background: ${meta.accentCream};
    display: flex;
    flex-direction: column;
    padding: ${bleedMm.toFixed(3)}mm 0 ${(bleedMm + 7).toFixed(3)}mm ${bleedMm.toFixed(3)}mm;
    height: ${coverHmm.toFixed(3)}mm;
  }
  .bk-mast {
    background: ${meta.accentPrimary};
    color: #ffffff;
    height: ${(16.5 + bleedMm).toFixed(3)}mm;
    margin-top: -${bleedMm.toFixed(3)}mm;
    margin-left: -${bleedMm.toFixed(3)}mm;
    padding: ${bleedMm.toFixed(3)}mm 9.5mm 0 ${(bleedMm + 9.5).toFixed(3)}mm;
    border-bottom: 1.5mm solid ${meta.accentGold};
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .hs-lock { display: flex; align-items: center; gap: 2.2mm; }
  .hs-lock img { width: 7.8mm; height: 7.8mm; border-radius: 1.6mm; border: 0.7pt solid rgba(255,255,255,0.45); }
  .hs-lock span { font-family: 'Lora', Georgia, serif; font-size: 13.5pt; font-weight: 700; color: #fff; }
  .hs-lock span b { color: ${meta.accentGold}; }
  .bk-mast-r { font-size: 7.8pt; font-weight: 800; letter-spacing: 0.08em; color: #ffffff; }
  .bk-inner {
    flex: 1;
    padding: 7.5mm 9.5mm 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .bk-hook {
    font-family: 'Lora', Georgia, serif;
    font-size: 27pt;
    font-weight: 700;
    line-height: 1.08;
    color: ${meta.accentPrimary};
    margin-bottom: 2.5mm;
  }
  .bk-lead { font-size: 10pt; line-height: 1.44; color: #1e293b; margin-bottom: 3.5mm; }
  .bk-sec-lbl {
    font-size: 7.8pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${meta.accentPrimary};
    border-bottom: 1.4pt solid ${meta.accentGold};
    padding-bottom: 1.2mm;
    margin-bottom: 2.6mm;
  }
  .bk-feat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.2mm; margin-bottom: 3.5mm; }
  .bk-fcard {
    background: #ffffff;
    border: 1pt solid ${meta.accentPrimary};
    border-top: 3pt solid ${meta.accentPrimary};
    padding: 3.2mm 3.8mm;
    border-radius: 1mm;
  }
  .bk-fcard.gold { border-top-color: ${meta.accentGold}; }
  .bk-fcard h3 { font-family: 'Lora', Georgia, serif; font-size: 10.6pt; color: ${meta.accentPrimary}; margin-bottom: 1.2mm; }
  .bk-fcard p { font-size: 8.2pt; line-height: 1.38; color: #334155; }
  .bk-spread-wrap {
    background: #ffffff;
    border: 1pt solid ${meta.accentPrimary};
    border-radius: 1.2mm;
    padding: 3.4mm 4mm;
    margin-bottom: 3.8mm;
  }
  .bk-spread-book { display: grid; grid-template-columns: 1fr 2.2mm 1fr; align-items: stretch; margin-bottom: 2.6mm; }
  .bk-pg {
    border: 0.8pt solid ${meta.accentPrimary};
    border-radius: 0.8mm;
    padding: 2.2mm 2.6mm;
    background: ${meta.accentCream};
    font-size: 7.4pt;
    line-height: 1.32;
  }
  .bk-pg-r { background: #ffffff; }
  .bk-pg-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 0.7pt solid ${meta.accentPrimary}; padding-bottom: 1mm; margin-bottom: 1.3mm; }
  .bk-pg-head b { font-size: 7.2pt; text-transform: uppercase; letter-spacing: 0.04em; color: ${meta.accentPrimary}; }
  .bk-pg-head span { font-size: 5.8pt; font-weight: 800; background: ${meta.accentPrimary}; color: #fde68a; padding: 0.4mm 1.4mm; border-radius: 99px; }
  .bk-ln { border-bottom: 0.5pt solid #94a3b8; height: 4.5mm; font-size: 6.6pt; color: #64748b; display: flex; align-items: flex-end; padding-bottom: 0.4mm; }
  .bk-gutter { background: linear-gradient(90deg, #cbd5e1, #64748b, #cbd5e1); }
  .bk-steps-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.4mm; font-size: 7.2pt; line-height: 1.3; color: #1e293b; }
  .bk-steps-row b { color: ${meta.accentPrimary}; }
  .bk-crit-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; margin-bottom: 3.5mm; }
  .bk-cpill {
    background: ${meta.accentPrimary};
    color: #ffffff;
    text-align: center;
    padding: 2.2mm 1.5mm;
    border-radius: 1mm;
    border-bottom: 1.6pt solid ${meta.accentGold};
    font-size: 7.3pt;
    font-weight: 800;
    letter-spacing: 0.03em;
  }
  .bk-bottom {
    display: grid;
    grid-template-columns: 1fr 60mm;
    gap: 5mm;
    align-items: end;
  }
  .bk-qr-card {
    background: #ffffff;
    border: 1pt solid ${meta.accentPrimary};
    border-left: 3.2pt solid ${meta.accentGold};
    padding: 2.6mm 3mm;
    display: flex;
    gap: 3mm;
    align-items: center;
    margin-bottom: 2.6mm;
  }
  .bk-qr { width: 20mm; height: 20mm; flex-shrink: 0; }
  .bk-qr svg { width: 100%; height: 100%; display: block; }
  .bk-qr-txt b { display: block; font-size: 8.4pt; color: ${meta.accentPrimary}; margin-bottom: 0.6mm; }
  .bk-qr-txt span { font-size: 7.3pt; line-height: 1.32; color: #334155; }
  .bk-warn { font-size: 7.5pt; color: #1e293b; margin-bottom: 2mm; line-height: 1.3; }
  .bk-disclaim { font-size: 6.8pt; line-height: 1.34; color: #475569; }
  .bk-bc-col { display: flex; flex-direction: column; align-items: flex-end; gap: 2.5mm; }
  .bk-stamp {
    width: 56mm;
    border: 1pt dashed ${meta.accentPrimary};
    background: #ffffff;
    padding: 2mm 2.5mm;
    text-align: center;
  }
  .bk-stamp b { display: block; font-size: 6.8pt; letter-spacing: 0.06em; color: ${meta.accentPrimary}; margin-bottom: 0.5mm; }
  .bk-stamp span { font-size: 6.3pt; font-weight: 700; color: #334155; }
  .kdp-barcode-reserve { width: 56mm; height: 34mm; background: rgb(255, 255, 255); }

  /* SPINE (<79p => SOLID COLOUR, ZERO TEXT!) */
  .spine-panel { background: ${meta.accentPrimary}; height: ${coverHmm.toFixed(3)}mm; }

  /* FRONT COVER */
  .front-panel {
    display: flex;
    flex-direction: column;
    height: ${coverHmm.toFixed(3)}mm;
    background: #ffffff;
  }
  .fr-mast {
    background: ${meta.accentPrimary};
    height: ${(16.5 + bleedMm).toFixed(3)}mm;
    padding: ${bleedMm.toFixed(3)}mm ${(bleedMm + 9).toFixed(3)}mm 0 9mm;
    border-bottom: 1.5mm solid ${meta.accentGold};
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .fr-pill {
    background: #4a154b;
    color: #ffffff;
    border: 1.1pt solid ${meta.accentGold};
    padding: 1.4mm 3.6mm;
    border-radius: 1mm;
    font-size: 8.6pt;
    font-weight: 800;
    letter-spacing: 0.07em;
    white-space: nowrap;
  }
  .fr-body {
    flex: 1;
    padding: 6.5mm ${(bleedMm + 8.5).toFixed(3)}mm 5.5mm 8.5mm;
    display: flex;
  }
  .fr-frame {
    flex: 1;
    border: 1.6pt solid ${meta.accentPrimary};
    outline: 0.7pt solid ${meta.accentPrimary};
    outline-offset: -1.8mm;
    padding: 6mm 7mm 5.5mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    text-align: center;
    background: #ffffff;
  }
  .fr-eyebrow {
    width: 100%;
    font-size: 10.6pt;
    font-weight: 800;
    letter-spacing: 0.06em;
    color: ${meta.accentPrimary};
    border-bottom: 1.8pt solid ${meta.accentGold};
    padding-bottom: 2mm;
    margin-bottom: 2.5mm;
    text-transform: uppercase;
  }
  .fr-year-pill {
    display: inline-block;
    background: #4a154b;
    color: #fde68a;
    border: 1pt solid ${meta.accentGold};
    padding: 1.1mm 4.2mm;
    border-radius: 99px;
    font-size: 9pt;
    font-weight: 800;
    letter-spacing: 0.09em;
    margin-bottom: 2.6mm;
  }
  .fr-title {
    font-family: 'Lora', Georgia, serif;
    font-size: 32.5pt;
    font-weight: 700;
    line-height: 1.04;
    color: ${meta.accentPrimary};
    margin-bottom: 2mm;
  }
  .fr-sub {
    font-size: 10.8pt;
    font-weight: 700;
    color: #334155;
    margin-bottom: 3.4mm;
  }
  .fr-strap {
    width: 100%;
    background: ${meta.accentPrimary};
    border: 1.5pt solid ${meta.accentGold};
    border-radius: 1.2mm;
    padding: 3mm 3mm 2.6mm;
    color: #ffffff;
  }
  .fr-strap-main { display: block; font-size: 14.5pt; font-weight: 800; letter-spacing: 0.08em; }
  .fr-strap-sub { display: block; font-size: 8.4pt; font-weight: 800; letter-spacing: 0.085em; color: #fde68a; margin-top: 1.2mm; }
  .fr-plate { width: 100%; position: relative; margin: 2mm 0 1mm; }
  .fr-img-mat {
    border: 1.5pt solid ${meta.accentPrimary};
    padding: 2mm;
    background: ${meta.accentCream};
  }
  .fr-img-mat img {
    width: 100%;
    height: 86mm;
    object-fit: cover;
    object-position: center center;
    display: block;
  }
  .fr-audio-badge {
    position: absolute;
    top: -6mm;
    right: -4mm;
    width: 41mm;
    height: 41mm;
    border-radius: 50%;
    background: ${meta.accentGold};
    border: 2.2pt solid ${meta.accentPrimary};
    transform: rotate(-6deg);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: ${meta.accentPrimary};
    box-shadow: 0 2mm 5mm rgba(0,0,0,0.28);
  }
  .fr-ab-big { font-size: 11.4pt; font-weight: 800; line-height: 1; }
  .fr-ab-sub { font-size: 7pt; font-weight: 800; margin-top: 0.6mm; letter-spacing: 0.03em; }
  .fr-ab-pill { background: ${meta.accentPrimary}; color: #ffffff; font-size: 6.2pt; font-weight: 800; padding: 0.7mm 2mm; border-radius: 99px; margin-top: 1.2mm; }
  .fr-plate figcaption { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 7.2pt; color: #475569; margin-top: 1.5mm; }
  .fr-usp {
    width: 100%;
    background: ${meta.accentCream};
    border: 1.2pt solid ${meta.accentPrimary};
    border-left: 4pt solid ${meta.accentGold};
    border-radius: 1.2mm;
    padding: 4mm 5mm;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 2.5mm;
  }
  .fr-usp-row { display: flex; align-items: center; font-size: 10.6pt; font-weight: 700; color: ${meta.accentPrimary}; }
  .fr-chk {
    width: 5mm; height: 5mm; border-radius: 50%;
    background: ${meta.accentPrimary}; color: ${meta.accentGold};
    display: inline-flex; align-items: center; justify-content: center;
    font-size: 8.6pt; font-weight: 800; margin-right: 2.4mm; flex-shrink: 0;
  }
  .fr-foot {
    background: ${meta.accentPrimary};
    color: #ffffff;
    height: ${(16.5 + bleedMm).toFixed(3)}mm;
    padding: 0 ${(bleedMm + 9).toFixed(3)}mm ${bleedMm.toFixed(3)}mm 9mm;
    border-top: 1.5mm solid ${meta.accentGold};
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    align-items: center;
    text-align: center;
  }
  .fr-feat { border-right: 0.7pt solid rgba(255,255,255,0.32); }
  .fr-feat:last-child { border-right: none; }
  .fr-feat b { font-size: 9.2pt; font-weight: 800; letter-spacing: 0.04em; color: ${meta.accentGold}; }
  `;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${esc(meta.displayTitle)} — KDP Cover (${TOTAL_PAGES}p)</title><style>${css}</style></head>
<body>
<div class="wrap">
  <div class="back-panel">
    <div class="bk-mast">
      <div class="hs-lock"><img src="${logoSvgUri}" alt="HistoryStep"><span>History<b>Step</b></span></div>
      <span class="bk-mast-r">FOR AQA GCSE (9&ndash;1) &middot; ${esc(meta.specCode)} &middot; 2027</span>
    </div>
    <div class="bk-inner">
      <div>
        <h2 class="bk-hook">Beat the Tour-Guide Trap.<br>Win all 16 marks.</h2>
        <p class="bk-lead">${meta.backCoverLead}</p>
        <div class="bk-sec-lbl">What&rsquo;s Inside This 60-Page A4 2027 Masterclass</div>
        <div class="bk-feat-grid">
          <div class="bk-fcard"><h3>7 Facing Blurt Spreads</h3><p>All 7 AQA criteria mapped onto calm Left Notes &amp; Right 8.5 mm active-recall blurt sheets with &ldquo;so what?&rdquo; prompts.</p></div>
          <div class="bk-fcard gold"><h3>3 Natural Earth Maps</h3><p>Phase-by-phase monochrome campaign maps paired with hotspot blurt prompts &amp; 7 Public Domain archival plates.</p></div>
          <div class="bk-fcard gold"><h3>60 Quiz Qs + Answer Key</h3><p>Rapid-recall open-ended questions across all 7 criteria with bolded mark-bearing keywords at the back for solo or parent testing.</p></div>
          <div class="bk-fcard"><h3>6 Grade 9 Essays + 6 Lines</h3><p>3 Worked Models (M1&ndash;M3) + 3 Unseen 16m Practice Packs (U1&ndash;U3), each 350&ndash;435 words, 0 SPaG, with 6 full 8.5 mm writing pages.</p></div>
        </div>
        <div class="bk-sec-lbl">How Every 2-Page Facing Spread Works</div>
        <div class="bk-spread-wrap">
          <div class="bk-spread-book">
            <div class="bk-pg">
              <div class="bk-pg-head"><b>Left Page &middot; Notes</b><span>QR AUDIO</span></div>
              <div style="font-weight:700;color:${meta.accentPrimary};margin-bottom:0.6mm;">3 Pillars &middot; 9 Bolded Specifics</div>
              <div style="margin-bottom:0.7mm;">&bull; Concrete site details &amp; exact dates</div>
              <div style="margin-bottom:0.7mm;">&bull; <b>&rarr;</b> Wider-context significance links</div>
              <div>&bull; <b>Verdict + Or Argue</b> &amp; 2 Stretch Clues</div>
            </div>
            <div class="bk-gutter"></div>
            <div class="bk-pg bk-pg-r">
              <div class="bk-pg-head"><b>Right Page &middot; Blurt</b><span>8.5mm LINES</span></div>
              <div class="bk-ln">Cover Left Page &amp; jot key facts&hellip;</div>
              <div class="bk-ln">Explain &ldquo;so what?&rdquo; wider context&hellip;</div>
              <div class="bk-ln">Add your Verdict &amp; counter-point&hellip;</div>
            </div>
          </div>
          <div class="bk-steps-row">
            <div><b>1. Read or Listen:</b> Study Left Page or scan QR audio.</div>
            <div><b>2. Cover &amp; Blurt:</b> Write from memory on Right lines.</div>
            <div><b>3. Fix in Green:</b> Uncover immediately &amp; lock gaps in.</div>
          </div>
        </div>
        <div class="bk-sec-lbl">All 7 AQA Historic Environment Criteria Covered</div>
        <div class="bk-crit-grid">
          <div class="bk-cpill">1. Location</div>
          <div class="bk-cpill">2. Function</div>
          <div class="bk-cpill">3. Structure</div>
          <div class="bk-cpill">4. Design</div>
          <div class="bk-cpill">5. Key People</div>
          <div class="bk-cpill">6. Culture &amp; Fashions</div>
          <div class="bk-cpill">7. Wider Events</div>
          <div class="bk-cpill">0 SPaG &middot; 24 Mins</div>
        </div>
      </div>
      <div class="bk-bottom">
        <div>
          <div class="bk-qr-card">
            <div class="bk-qr">${qrSvg(meta.studioQrUrl)}</div>
            <div class="bk-qr-txt">
              <b>Free Studio Audio Guide &middot; Zero Logins</b>
              <span>Scan for ${esc(meta.voiceLabel)} audio guides, clickable maps &amp; Tour-Guide Trap drills at historystep.co.uk.</span>
            </div>
          </div>
          <div class="bk-warn"><b>Examiner side effects:</b> ${esc(meta.examinerWarning)}</div>
          <div class="bk-disclaim">${meta.backCoverDisclaimer}</div>
        </div>
        <div class="bk-bc-col">
          <div class="bk-stamp"><b>${esc(meta.archiveStampRef)}</b><span>${esc(meta.archiveStampNote)}</span></div>
          <div class="kdp-barcode-reserve" aria-label="KDP barcode reserve zone"></div>
        </div>
      </div>
    </div>
  </div>

  <div class="spine-panel"></div>

  <div class="front-panel">
    <div class="fr-mast">
      <div class="hs-lock"><img src="${logoSvgUri}" alt="HistoryStep"><span>History<b>Step</b></span></div>
      <span class="fr-pill">${esc(meta.coverPaperPill)}</span>
    </div>
    <div class="fr-body">
      <div class="fr-frame">
        <div style="width:100%;">
          <div class="fr-eyebrow">INDEPENDENT GCSE (9&ndash;1) REVISION GUIDE &middot; FOR 2027 EXAMS</div>
          <div class="fr-year-pill">${esc(meta.examYearBadge)} &middot; 16 MARKS &middot; 0 SPaG</div>
          <h1 class="fr-title">${esc(meta.displayTitle)}</h1>
          <p class="fr-sub">${esc(meta.coverSubline)}</p>
          <div class="fr-strap">
            <span class="fr-strap-main">16-MARK MASTERCLASS</span>
            <span class="fr-strap-sub">7 CRITERIA &middot; MAPS &middot; BLURT &middot; AUDIO</span>
          </div>
        </div>
        <figure class="fr-plate">
          <div class="fr-audio-badge">
            <span class="fr-ab-big">FREE AUDIO</span>
            <span class="fr-ab-sub">STUDIO GUIDES</span>
            <span class="fr-ab-pill">SCAN QR INSIDE</span>
          </div>
          <div class="fr-img-mat"><img src="${colorUri}" alt="${esc(meta.coverCaption)}"></div>
          <figcaption>${esc(meta.coverCaption)}</figcaption>
        </figure>
        <div class="fr-usp">
          <div class="fr-usp-row"><span class="fr-chk">&#x2713;</span><span>All 7 AQA Criteria + 3 Tactical Maps &amp; Blurt Spreads</span></div>
          <div class="fr-usp-row"><span class="fr-chk">&#x2713;</span><span>60 Rapid-Recall Quiz Qs + Complete Bolded Answer Key</span></div>
          <div class="fr-usp-row"><span class="fr-chk">&#x2713;</span><span>3 Worked Models + 3 Unseen 16m Q4 Packs &amp; 6 Ruled Pages</span></div>
        </div>
      </div>
    </div>
    <div class="fr-foot">
      <div class="fr-feat"><b>60 PAGES &middot; A4</b></div>
      <div class="fr-feat"><b>6 GRADE 9 ESSAYS</b></div>
      <div class="fr-feat"><b>16 MARKS &middot; 0 SPaG</b></div>
    </div>
  </div>
</div>
</body>
</html>`;

  return {
    html,
    dimensions: {
      totalPages: TOTAL_PAGES,
      trimWIn: TRIM_W_IN,
      trimHIn: TRIM_H_IN,
      bleedIn: BLEED_IN,
      spineIn: Number(spineIn.toFixed(4)),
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

function buildListingSheetMd({ meta, dims, interiorFile, coverFile }) {
  const combinedLen = `${meta.amazonTitle} ${meta.amazonSubtitle}`.length;
  return `# Amazon KDP Upload Listing Sheet — ${meta.displayTitle} (2027)

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Combined Title + Subtitle:** \`${combinedLen} chars\` (limit: \`<= 200\`)  
> **Files:** \`${interiorFile}\` & \`${coverFile}\`

---

## 1. Paperback Details (Tab 1 in KDP)

| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`${meta.amazonTitle}\` |
| **Subtitle** | \`${meta.amazonSubtitle}\` |
| **Series** | \`HistoryStep GCSE Historic Environment 16-Mark Masterclasses\` |
| **Edition Number** | \`2027\` *(or \`1\`)* |
| **Publishing Rights** | **I own the copyright and I hold necessary publishing rights.** |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Categories (UK)** | 1. \`Young Adult > Education & Reference > History\`<br>2. \`Young Adult > Education & Reference > Study Guides > GCSE\` |
| **Reading Age** | Min: \`14\` · Max: \`17\` |

### 7 Backend Keywords
${meta.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n')}

### HTML Description (Zero "Official" Claims · Explicit 2027 & 0 SPaG)
\`\`\`html
<p><b>Targeted exclusively for the 2027 AQA GCSE History (${meta.specCode}) Historic Environment 16-mark essay — 0 SPaG marks, 100% focused exam payoff.</b></p>
<p>Because AQA rotates its specified site every summer, this dedicated <b>60-page A4 monochrome workbook</b> strips out 2028/2029 clutter so every single page prepares you for <b>${meta.displayTitle}</b> on <b>${meta.examDateHint}</b>.</p>
<ul>
  <li><b>All 7 AQA Criteria Facing Spreads:</b> Location, Function, Structure, Design, Key People, Culture/Values/Fashions &amp; Wider Events &mdash; Notes Left, 8.5&nbsp;mm Blurt Right.</li>
  <li><b>3 Tactical Phase Maps &amp; 7 Public Domain Plates:</b> Natural Earth monochrome maps paired with &ldquo;so what?&rdquo; hotspot blurt sheets plus a Feature-to-Context Linker &amp; 18-Row Re-Test List.</li>
  <li><b>60 Rapid-Recall Quiz Questions + Answer Key:</b> Open-ended recall with bolded mark-bearing keywords at the back &mdash; ideal for solo or parent testing.</li>
  <li><b>Beat the Tour-Guide Trap:</b> AQA Level 1&ndash;4 Matrix (AO1:8 / AO2:8, 0 SPaG), Weak-to-Strong Upgrade Lab, Who&rsquo;s Who &amp; 12 Anchor Dates.</li>
  <li><b>6 Calibrated Grade 9 Q4 Essays (350–435w):</b> 3 Worked Models (M1&ndash;M3) + 3 Zero-Overlap Unseen Practice Packs (U1&ndash;U3) with <b>6 full 8.5&nbsp;mm ruled writing pages</b> &amp; self-mark checklists.</li>
  <li><b>Night-Before 18 Killer Facts Sheet + Free Studio Audio QR:</b> Scan the QR inside for ${meta.voiceMeta} &mdash; zero logins, zero subscriptions.</li>
</ul>
<p><b>100% genuine Public Domain / CC0 archives &amp; original HistoryStep maps — zero AI artwork.</b> Independent study guide aligned to AQA GCSE History (${meta.specCode}); not endorsed by, sponsored by, or affiliated with AQA.</p>
\`\`\`

---

## 2. Content & Print Settings (Tab 2 in KDP)

| Setting | Selection |
| :--- | :--- |
| **ISBN** | **Free KDP ISBN (£0)** *(Expanded Distribution OFF)* |
| **Low-Content Book?** | **LEAVE UNTICKED** *(full educational textbook/workbook)* |
| **AI-Generated Content** | **Yes** — Texts: \`Some sections, with extensive editing\` (\`Gemini\`); Images: \`None\`; Translations: \`None\` |
| **Ink & Paper** | **Black & white interior with white paper** |
| **Trim Size** | **8.27 × 11.69 in (A4)** |
| **Bleed Settings** | **No Bleed** |
| **Cover Finish** | **Matte** |
| **Interior Upload** | \`${interiorFile}\` (**${dims.totalPages} pages**, 595.28 × 841.89 pt) |
| **Cover Upload** | \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · spine **${dims.spineIn} in / ${dims.spineMm} mm** · empty spine <79p) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(pure white 56 × 34 mm reserve box included)* |

---

## 3. UK Pricing & Net Royalty (Tab 3 in KDP)

- **Print Cost (UK A4 B&W, 24–110p flat tier):** **£2.15**
- **Recommended UK List Price:** **£7.99** (60% royalty = **£2.64 net/copy**)
- **UK VAT Watchdog:** Printed books are **0% VAT** under HMRC VAT Notice 701/10 — check the live listing after publication.
`;
}

// =========================================================================
// MAIN COMPILE FUNCTION
// =========================================================================
async function compileSite(siteId, { outDirOverride = null, previewDir = null } = {}) {
  const site = SITES[siteId];
  if (!site) throw new Error(`Unknown siteId "${siteId}". Expected: ${Object.keys(SITES).join(', ')}`);
  const { meta } = site;

  const outDir = outDirOverride || path.join(DEFAULT_OUT_BASE, meta.siteId);
  const tmpDir = path.join(ROOT, 'temp_backups', `kdp_tmp_${meta.siteId}`);
  const pvDir = previewDir || path.join(ROOT, 'temp_backups', `kdp_previews_${site.previewSlug}`);
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.mkdirSync(pvDir, { recursive: true });

  console.log(`\n[AQA KDP] Building ${meta.siteId} (60p A4)…`);
  const { colorUri, monoUri } = await prepareCoverPair(meta.coverImage);
  const mapUris = site.phases.map((p) => loadMonoMapDataUri(p.mapSvgPath));
  const plateUris = [];
  for (const g of site.gallery) {
    plateUris.push(await prepareMonoPlate(g.path, g.size === 'wide-span' ? 1400 : 900));
  }

  // HARD GATE 1: Commercial Copyright Audit (auto-emits p. 59 Picture Credits!)
  const rightsAudit = auditKdpCommercialRights({
    unitId: meta.siteId,
    format: 'paperback',
    market: 'WORLD',
    images: meta.imagesManifest,
    disclaimerText: meta.backCoverDisclaimer,
    strictPaths: true,
  });
  if (!rightsAudit.ok) {
    throw new Error(`COMMERCIAL RIGHTS GATE FAILED for ${meta.siteId}:\n- ${rightsAudit.errors.join('\n- ')}`);
  }
  const { creditsHtml, ...rightsSummary } = rightsAudit;
  fs.writeFileSync(path.join(outDir, 'COMMERCIAL_RIGHTS_AUDIT.json'), JSON.stringify(rightsSummary, null, 2), 'utf8');
  console.log(`[AQA KDP] ✅ Commercial rights gate PASSED (${rightsAudit.images.length} images, 0 SA/NC/3D blocks)`);

  const interiorHtml = buildInteriorHtml({ site, monoCoverUri: monoUri, mapUris, plateUris, creditsHtml });
  fs.writeFileSync(path.join(tmpDir, 'interior.html'), interiorHtml, 'utf8');

  // HARD GATE 2: Exam Authenticity & Essay Calibration Gate
  const authAudit = auditKdpInteriorHtml({ unitId: meta.siteId, html: interiorHtml });
  if (!authAudit.ok) {
    throw new Error(`EXAM-AUTHENTICITY GATE FAILED for ${meta.siteId}:\n- ${authAudit.errors.join('\n- ')}`);
  }
  console.log(`[AQA KDP] ✅ Exam-authenticity gate PASSED (${authAudit.practiceCount} unseen, ${authAudit.modelSectionCount} essays, 60/60 quiz)`);

  // Second branding pass including full interior text
  const textRights = auditKdpCommercialRights({
    unitId: meta.siteId,
    format: 'paperback',
    market: 'WORLD',
    images: [],
    disclaimerText: meta.backCoverDisclaimer,
    textBlobs: [interiorHtml],
    strictPaths: true,
  });
  if (!textRights.ok) {
    throw new Error(`BRANDING/TEXT RIGHTS GATE FAILED for ${meta.siteId}:\n- ${textRights.errors.join('\n- ')}`);
  }

  const { html: coverHtml, dimensions: dims } = buildWrapCoverHtml({ meta, colorUri });
  fs.writeFileSync(path.join(tmpDir, 'cover.html'), coverHtml, 'utf8');

  const interiorFile = `${meta.fileBase}-Interior-${TOTAL_PAGES}p.pdf`;
  const coverFile = `${meta.fileBase}-Cover-${TOTAL_PAGES}p.pdf`;
  const interiorPdfPath = path.join(outDir, interiorFile);
  const coverPdfPath = path.join(outDir, coverFile);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const problems = [];
  try {
    // 1. Interior render + DOM audits + PNG previews + PDF
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto(`file:///${path.join(tmpDir, 'interior.html').replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);

    const intAudit = await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.page'));
      const overflows = [];
      const badLines = [];
      const tightFooters = [];
      const largeGaps = [];
      let maxGapMm = 0;
      let maxGapPage = 0;
      const pxToMm = 25.4 / 96;

      for (const pg of pages) {
        const pNo = Number(pg.getAttribute('data-page'));
        const kind = pg.getAttribute('data-kind');
        const ov = Math.max(0, pg.scrollHeight - pg.clientHeight);
        if (ov > 1) overflows.push({ page: pNo, kind, ov });

        if (pNo >= 2) {
          // Check gaps inside .body-fill as well as direct children
          const container = pg.querySelector('.body-fill') || pg;
          const kids = Array.from(container.children).filter((el) => {
            const st = getComputedStyle(el);
            return st.display !== 'none' && el.getBoundingClientRect().height > 1;
          });
          let localMax = 0;
          for (let i = 1; i < kids.length; i++) {
            const g = (kids[i].getBoundingClientRect().top - kids[i - 1].getBoundingClientRect().bottom) * pxToMm;
            if (g > localMax) localMax = g;
          }
          if (localMax > maxGapMm) { maxGapMm = localMax; maxGapPage = pNo; }
          if (localMax > 14) largeGaps.push({ page: pNo, kind, gapMm: Number(localMax.toFixed(2)) });
        }

        pg.querySelectorAll('.blurt-line, .exw-line').forEach((ln) => {
          const mm = Number(((ln.getBoundingClientRect().height * 25.4) / 96).toFixed(2));
          if (mm < 8.4 || mm > 8.6) badLines.push({ page: pNo, mm });
        });

        const footer = pg.querySelector('.footer');
        if (footer && footer.previousElementSibling) {
          const gapMm = Number((((footer.getBoundingClientRect().top - footer.previousElementSibling.getBoundingClientRect().bottom) * 25.4) / 96).toFixed(2));
          if (gapMm < 1.5) tightFooters.push({ page: pNo, kind, gapMm });
        }
      }

      const txt = document.body.innerText || '';
      const banned = ['Meon' + 'cross', 'The History Department', 'A3 Saddle-Stitch', 'Pass 1', 'Pass 2', 'Chip:', '1HI0', '3-Aspect Rule', 'PEEL Bookend', 'Official AQA'];
      const bannedHits = banned.filter((b) => txt.toLowerCase().includes(b.toLowerCase()));
      return {
        totalPages: pages.length,
        overflows,
        badLinesCount: badLines.length,
        badLinesSample: badLines.slice(0, 5),
        tightFooters,
        maxGapMm: Number(maxGapMm.toFixed(2)),
        maxGapPage,
        largeGaps,
        bannedHits,
        qzCount: document.querySelectorAll('.qz-item').length,
        qaCount: document.querySelectorAll('.qa-item').length,
      };
    });

    console.log('[AQA KDP] INTERIOR AUDIT:', JSON.stringify(intAudit));
    if (intAudit.totalPages !== TOTAL_PAGES) problems.push(`Interior DOM pages ${intAudit.totalPages} !== ${TOTAL_PAGES}`);
    if (intAudit.overflows.length) problems.push(`Overflows: ${JSON.stringify(intAudit.overflows)}`);
    if (intAudit.badLinesCount) problems.push(`Bad 8.5mm pitches (${intAudit.badLinesCount}): ${JSON.stringify(intAudit.badLinesSample)}`);
    if (intAudit.tightFooters.length) problems.push(`Tight footers: ${JSON.stringify(intAudit.tightFooters)}`);
    if (intAudit.largeGaps.length) problems.push(`Whitespace gaps > 14mm: ${JSON.stringify(intAudit.largeGaps)}`);
    if (intAudit.bannedHits.length) problems.push(`Banned strings: ${intAudit.bannedHits.join(', ')}`);
    if (intAudit.qzCount !== 60 || intAudit.qaCount !== 60) problems.push(`Quiz mismatch: ${intAudit.qzCount}/${intAudit.qaCount}`);

    const wanted = [
      [1, 'p01_title.png'],
      [2, 'p02_copyright.png'],
      [3, 'p03_owner_parent.png'],
      [4, 'p04_roadmap_rag.png'],
      [5, 'p05_audio_criteria.png'],
      [6, 'p06_crit1_knowledge.png'],
      [7, 'p07_crit1_blurt.png'],
      [20, 'p20_phase1_map.png'],
      [22, 'p22_phase2_map.png'],
      [24, 'p24_phase3_map.png'],
      [26, 'p26_pd_gallery.png'],
      [27, 'p27_linker_retest.png'],
      [28, 'p28_whos_who.png'],
      [29, 'p29_dates_myths.png'],
      [30, 'p30_technique.png'],
      [32, 'p32_quiz_1.png'],
      [38, 'p38_model_1.png'],
      [44, 'p44_unseen_1_prompt.png'],
      [45, 'p45_unseen_1_write.png'],
      [47, 'p47_unseen_1_model.png'],
      [56, 'p56_quiz_key_1.png'],
      [58, 'p58_night_before.png'],
      [59, 'p59_picture_credits.png'],
      [60, 'p60_back_inside.png'],
    ];
    for (const [pNo, fname] of wanted) {
      const el = await page.$(`.page[data-page="${pNo}"]`);
      if (el) await el.screenshot({ path: path.join(pvDir, fname) });
    }

    await page.pdf({
      path: interiorPdfPath,
      width: `${TRIM_W_IN}in`,
      height: `${TRIM_H_IN}in`,
      printBackground: true,
      preferCSSPageSize: true,
    });
    await page.close();

    // 2. Cover render + audit + previews + PDF
    const cPage = await browser.newPage();
    await cPage.setViewport({ width: Math.round(dims.coverWIn * 96), height: Math.round(dims.coverHIn * 96), deviceScaleFactor: 2 });
    await cPage.goto(`file:///${path.join(tmpDir, 'cover.html').replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
    await cPage.evaluate(() => document.fonts.ready);

    const covAudit = await cPage.evaluate((bleedMmVal) => {
      const back = document.querySelector('.back-panel');
      const disclaim = document.querySelector('.bk-disclaim');
      const bc = document.querySelector('.kdp-barcode-reserve');
      const spine = document.querySelector('.spine-panel');
      const backBottomMm = back && disclaim
        ? Number((((back.getBoundingClientRect().bottom - disclaim.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMmVal).toFixed(2))
        : null;
      return {
        scrollOvX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        scrollOvY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        barcodeBg: bc ? getComputedStyle(bc).backgroundColor : 'missing',
        barcodeText: bc ? (bc.innerText || '').trim() : 'missing',
        spineText: spine ? (spine.innerText || '').trim() : 'missing',
        backBottomMm,
      };
    }, BLEED_IN * MM_PER_IN);

    console.log('[AQA KDP] COVER AUDIT:', JSON.stringify(covAudit));
    if (covAudit.scrollOvX > 1 || covAudit.scrollOvY > 1) problems.push(`Cover overflow: X=${covAudit.scrollOvX} Y=${covAudit.scrollOvY}`);
    if (covAudit.barcodeBg !== 'rgb(255, 255, 255)' || covAudit.barcodeText !== '') problems.push(`Barcode box dirty: ${covAudit.barcodeBg} "${covAudit.barcodeText}"`);
    if (covAudit.spineText !== '') problems.push(`Spine MUST be empty for 60p <79p: "${covAudit.spineText}"`);
    if (covAudit.backBottomMm === null || covAudit.backBottomMm < 6.35) problems.push(`Back disclaimer too close to trim: ${covAudit.backBottomMm}mm`);

    await cPage.screenshot({ path: path.join(pvDir, 'cover_wrap.png') });
    const fEl = await cPage.$('.front-panel');
    if (fEl) await fEl.screenshot({ path: path.join(pvDir, 'cover_front.png') });
    const bEl = await cPage.$('.back-panel');
    if (bEl) await bEl.screenshot({ path: path.join(pvDir, 'cover_back.png') });

    await cPage.pdf({
      path: coverPdfPath,
      width: `${dims.coverWIn}in`,
      height: `${dims.coverHIn}in`,
      printBackground: true,
      preferCSSPageSize: true,
    });
    await cPage.close();
  } finally {
    await browser.close();
  }

  // 3. pdf-lib box verification
  const intDoc = await PDFDocument.load(fs.readFileSync(interiorPdfPath));
  const intSize = intDoc.getPage(0).getSize();
  const covDoc = await PDFDocument.load(fs.readFileSync(coverPdfPath));
  const covSize = covDoc.getPage(0).getSize();
  if (intDoc.getPageCount() !== TOTAL_PAGES) problems.push(`pdf-lib pages ${intDoc.getPageCount()} !== ${TOTAL_PAGES}`);
  if (Math.abs(intSize.width - 595.28) > 1.5 || Math.abs(intSize.height - 841.89) > 1.5) problems.push(`Interior not A4: ${intSize.width}x${intSize.height}`);
  if (covDoc.getPageCount() !== 1) problems.push(`Cover must be 1p, got ${covDoc.getPageCount()}`);
  if (Math.abs(covSize.width - dims.coverWPt) > 1.5 || Math.abs(covSize.height - dims.coverHPt) > 1.5) problems.push(`Cover box mismatch: ${covSize.width}x${covSize.height} vs ${dims.coverWPt}x${dims.coverHPt}`);

  const listingMd = buildListingSheetMd({ meta, dims, interiorFile, coverFile });
  fs.writeFileSync(path.join(outDir, 'KDP_UPLOAD_LISTING_SHEET.md'), listingMd, 'utf8');

  if (problems.length) {
    throw new Error(`HARD PRINT GATES FAILED for ${meta.siteId}:\n- ${problems.join('\n- ')}`);
  }

  console.log(`[AQA KDP] ✅ EXPORTED: ${outDir}`);
  console.log(`          Interior: ${interiorFile} (${TOTAL_PAGES}p, ${intSize.width.toFixed(1)}×${intSize.height.toFixed(1)} pt)`);
  console.log(`          Cover:    ${coverFile} (${covSize.width.toFixed(1)}×${covSize.height.toFixed(1)} pt, spine ${dims.spineMm} mm)`);
  console.log(`          Previews: ${pvDir}`);
}

const args = process.argv.slice(2);
const runAll = args.includes('--all');
const siteArg = args.find((a) => a.startsWith('--site='))?.slice(7).trim();
const outArg = args.find((a) => a.startsWith('--out='))?.slice(6).trim() || null;
const previewArg = args.find((a) => a.startsWith('--preview='))?.slice(10).trim() || null;

(async () => {
  if (runAll) {
    for (const id of Object.keys(SITES)) await compileSite(id);
  } else if (siteArg) {
    await compileSite(siteArg, { outDirOverride: outArg, previewDir: previewArg });
  } else {
    console.error('Usage: node scripts/generate_kdp_aqa_site_book.mjs --site=<siteId> | --all [--out=<dir>] [--preview=<dir>]');
    process.exit(2);
  }
})().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
