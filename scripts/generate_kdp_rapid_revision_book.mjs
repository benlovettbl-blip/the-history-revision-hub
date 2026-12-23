#!/usr/bin/env node
/**
 * scripts/generate_kdp_rapid_revision_book.mjs
 *
 * HISTORYSTEP — Reusable Amazon KDP A4 Paperback Compiler
 * Builds a complete, upload-ready Amazon KDP package from `data/rapid_recap/<unit>.json`
 * and its 1-to-1 print sidecar `data/rapid_recap/card_backs_<unit>.json`:
 *   1. Monochrome #000000 A4 Interior PDF (210 × 297 mm, No Bleed, 14 mm glue-binding gutter)
 *      — Facing-Spread layout: Left (EVEN/Verso) = 1-Min Knowledge & Verdict Sheet;
 *        Right (ODD/Recto) = Active-Recall Blurt Sheet (8.5 mm writing lines).
 *   2. Exact-dimension Full-Colour Wraparound KDP Cover PDF (300 DPI museum artwork,
 *      solid navy spine with zero text for <79p books, 56 × 34 mm pure white barcode zone).
 *   3. Ready-to-paste `KDP_UPLOAD_LISTING_SHEET.md`.
 *   4. Optional high-resolution PNG previews (`--preview=<dir>`).
 *
 * Usage:
 *   node scripts/generate_kdp_rapid_revision_book.mjs --unit=edexcel_medicine [--out="<dir>"] [--preview="<dir>"]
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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_OUT_BASE = 'G:\\My Drive\\HistoryStep Exports\\kdp';

// KDP A4 Paperback (White Paper, Black & White Interior, No Bleed)
const TRIM_W_IN = 8.27;
const TRIM_H_IN = 11.69;
const BLEED_IN = 0.125;
const SPINE_PER_PAGE_IN = 0.002252; // KDP white paper B&W multiplier
const MM_PER_IN = 25.4;

const BOOK_META = {
  edexcel_medicine: {
    unitId: 'edexcel_medicine',
    slug: 'edexcel-medicine',
    mockReviewUrl: 'https://historystep.co.uk/?view=mock-review&unit=edexcel_medicine&papers=p1&p1=11&mp_p1=kdp_book_unseen_1',
    fileBase: 'HistoryStep-GCSE-Medicine-Through-Time-KDP',
    shortTitle: 'Medicine Through Time',
    displayTitle: 'Medicine Through Time',
    subtitle: 'c1250–present & The British Sector of the Western Front, 1914–18',
    coverTag: 'FOR EDEXCEL GCSE (9–1) HISTORY · 2026 ONWARDS',
    bookStrap: 'THE 1-MIN KNOWLEDGE & BLURT REVISION BOOK',
    specCode: 'Option 11 (1HI0/11)',
    examPaper: 'Paper 1: Thematic Study & Historic Environment',
    accentNavy: '#0f243e',
    accentGold: '#d9a441',
    accentCream: '#faf7f0',
    coverImage: '/images/med_banner_kt3_3_scutari_ward.jpg',
    coverCaption:
      'One of the Wards of the Hospital at Scutari, lithograph by William Simpson, 1856 (Public Domain)',
    coverCreditFull:
      'Front cover plate: One of the Wards of the Hospital at Scutari (Crimean War), colour lithograph by William Simpson (lith. E. Walker), published by Paul & Dominic Colnaghi & Co., London, 21 April 1856. Public Domain.',
    ktSummaries: [
      {
        id: 'KT 1',
        name: 'Medieval Medicine, c1250–c1500',
        turningPoint:
          'Church authority, Galen’s Four Humours & miasma shaped everyday belief; hospitals focused on care, not cure.',
        continuity:
          'Supernatural penance, bloodletting, purging & lack of germ knowledge persisted across the 1348–49 Black Death.',
      },
      {
        id: 'KT 2',
        name: 'The Medical Renaissance, c1500–c1700',
        turningPoint:
          'Humanism, printing, Royal Society, Sydenham, Vesalius (1543) & Harvey (1628) began overturning ancient books.',
        continuity:
          'New anatomy brought few bedside cures; bleeding, miasma & plague prayers dominated the 1665 Great Plague.',
      },
      {
        id: 'KT 3',
        name: '18th & 19th Century, c1700–c1900',
        turningPoint:
          'Jenner (1796), Nightingale (1854), Snow (1854), Pasteur (1861), Koch, Lister, chloroform & the 1875 Public Health Act.',
        continuity:
          'Early opposition to vaccination, anaesthetics & antiseptics delayed uptake until germ science proved them right.',
      },
      {
        id: 'KT 4',
        name: 'Modern Medicine, c1900–present',
        turningPoint:
          'Magic bullets, penicillin (1928–45), NHS (1948), DNA (1953), scanners, lifestyle campaigns & lung-cancer surgery.',
        continuity:
          'Inequality, antibiotic resistance & late cancer diagnosis remain active challenges despite high-tech medicine.',
      },
      {
        id: 'KT 5',
        name: 'The Western Front, 1914–18',
        turningPoint:
          'Chain of Evacuation, Thomas splint, debridement, Carrel-Dakin, mobile X-rays, blood storage & plastic surgery.',
        continuity:
          'Mud, shrapnel, gas gangrene & poison gas constantly strained RAMC, FANY & CCS dressing stations.',
      },
    ],
    seriesOthers: [
      { title: 'Weimar & Nazi Germany, 1918–39', meta: 'Paper 3 · Option 31' },
      { title: 'Early Elizabethan England, 1558–88', meta: 'Paper 2 · Option B4' },
      { title: 'Superpower Relations & the Cold War, 1941–91', meta: 'Paper 2 · Option P4' },
      { title: 'Crime & Punishment in Britain, c1000–present', meta: 'Paper 1 · Option 10' },
      { title: 'The American West, c1835–c1895', meta: 'Paper 2 · Option P3' },
      { title: 'Anglo-Saxon & Norman England, c1060–88', meta: 'Paper 2 · Option B1' },
      { title: 'Migrants in Britain, c800–present', meta: 'Paper 1 · Option 13' },
      { title: 'Warfare & British Society, c1250–present', meta: 'Paper 1 · Option 12' },
    ],
    sourceAImage: '/images/edexcel_medicine/kt5/med_kt5_l54_s0_passchendaele_bearers_q5935.jpg',
    practiceSourceAImage: '/images/edexcel_medicine/kt5/med_kt5_l53_s4_vickers_ph_gas_helmet_q3995.jpg',
    kdpSubtitle:
      'Edexcel Paper 1 (1HI0/11): 27 Knowledge & Blurt Spreads, Exam Technique, Unseen Practice Paper & Grade 9 Models',
    kdpKeywords: [
      'edexcel gcse history medicine blurt book',
      'gcse history medicine in britain western front',
      'edexcel 1hi0 paper 1 option 11 revision',
      'gcse history active recall blurt workbook',
      'medicine through time grade 9 model answers',
      'year 10 year 11 edexcel history revision guide',
      'gcse medicine exam technique 2026 2027',
    ],
  },
};

function parseArgs(argv) {
  const out = { unit: 'edexcel_medicine', outDir: null, previewDir: null };
  for (const a of argv) {
    if (a.startsWith('--unit=')) out.unit = a.slice('--unit='.length).trim();
    else if (a.startsWith('--out=')) out.outDir = a.slice('--out='.length).trim();
    else if (a.startsWith('--preview=')) out.previewDir = a.slice('--preview='.length).trim();
  }
  return out;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderBold(str) {
  return esc(str).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function cleanCounter(raw = '') {
  return String(raw || '')
    .replace(/^or argue[,:]?\s+/i, '')
    .replace(/^[a-z]/, (ch) => ch.toUpperCase());
}

function getLensLabels(lens = '', lesson = null) {
  switch (String(lens || '').toLowerCase()) {
    case 'narrative':
      return { normalTag: 'LINK →', winTag: '★ TURNING POINT →', winPill: '★ TURNING POINT' };
    case 'consequence':
      return { normalTag: 'IMPACT →', winTag: '★ KEY IMPACT →', winPill: '★ KEY IMPACT' };
    case 'importance':
      return { normalTag: 'SHIFT →', winTag: '★ BIGGEST SHIFT →', winPill: '★ BIGGEST SHIFT' };
    case 'change_continuity':
      if (/\bcontinuity\b/i.test(String(lesson?.judgement?.headline || ''))) {
        return { normalTag: 'CHANGE →', winTag: '★ CONTINUITY →', winPill: '★ MAIN CONTINUITY' };
      }
      return { normalTag: 'CHANGE →', winTag: '★ BIGGEST SHIFT →', winPill: '★ BIGGEST SHIFT' };
    case 'features': {
      const q = String(lesson?.hookQuestion || '');
      const metaStr = `${lesson?.judgement?.badge || ''} ${lesson?.lensLabel || ''}`;
      if (/\bsources\b/i.test(q) || /\bsource\s+skill\b/i.test(metaStr)) {
        return { normalTag: 'SOURCE →', winTag: '★ KEY SOURCE SKILL →', winPill: '★ KEY SOURCE SKILL' };
      }
      if (/\bbiggest\s+impact\b|\bkey\s+impact\b/i.test(metaStr)) {
        return { normalTag: 'IMPACT →', winTag: '★ BIGGEST IMPACT →', winPill: '★ BIGGEST IMPACT' };
      }
      return { normalTag: 'FEATURE →', winTag: '★ BIGGEST CHALLENGE →', winPill: '★ BIGGEST CHALLENGE' };
    }
    default:
      return { normalTag: 'ROLE →', winTag: '★ DECISIVE →', winPill: '★ DECISIVE' };
  }
}

function resolveCardFooterTag(lens = '', lesson = null, node = null, isWin = false) {
  const labels = getLensLabels(lens, lesson);
  if (isWin) return labels.winTag;
  if (String(lens || '').toLowerCase() === 'change_continuity') {
    const tag = String(node?.tag || '');
    if (/\bcontinuity\b/i.test(tag)) return 'CONTINUITY →';
    if (/\bbefore\b/i.test(tag)) return 'BEFORE →';
    if (/\b(limits?|backlash|resistance|errors?|strain)\b/i.test(tag)) return 'LIMIT →';
    return 'CHANGE →';
  }
  return labels.normalTag;
}

function lensPrompts(lesson) {
  const lens = lesson?.lens || '';
  switch (String(lens).toLowerCase()) {
    case 'consequence':
      return {
        pick: 'Biggest impact',
        counter: 'How could someone argue a different impact mattered more?',
        rightColLabel: 'WHY IT MATTERED',
        routineLine:
          '1. Cover left page & jot 3 facts · 2. Explain why each mattered · 3. Uncover & fix gaps in green pen',
      };
    case 'narrative':
      return {
        pick: 'Key turning point',
        counter: 'How could someone argue a different step was the real turning point?',
        rightColLabel: 'WHY IT MATTERED',
        routineLine:
          '1. Cover left page & jot 3 facts · 2. Explain why each mattered · 3. Uncover & fix gaps in green pen',
      };
    case 'importance':
      return {
        pick: 'Biggest shift',
        counter: 'How could someone defend a different reason it mattered?',
        rightColLabel: 'WHY IT MATTERED',
        routineLine:
          '1. Cover left page & jot 3 facts · 2. Explain why each mattered · 3. Uncover & fix gaps in green pen',
      };
    case 'change_continuity':
      return {
        pick: 'Strongest judgement',
        counter: 'How could someone argue the opposite side of this debate?',
        rightColLabel: 'WHY IT MATTERED',
        routineLine:
          '1. Cover left page & jot 3 facts · 2. Explain why each mattered · 3. Uncover & fix gaps in green pen',
      };
    case 'features': {
      const q = String(lesson?.hookQuestion || '');
      const metaStr = `${lesson?.judgement?.badge || ''} ${lesson?.lensLabel || ''}`;
      if (/\bsources\b/i.test(q) || /\bsource\s+skill\b/i.test(metaStr)) {
        return {
          pick: 'Key source skill',
          counter: 'What might one archive miss without cross-checking another record?',
          rightColLabel: 'USEFULNESS & LIMITS',
          routineLine:
            '1. Cover left page & jot 3 archive types · 2. Note usefulness & limits · 3. Uncover & fix gaps in green',
        };
      }
      if (/\bbiggest\s+impact\b|\bkey\s+impact\b/i.test(metaStr)) {
        return {
          pick: 'Biggest impact',
          counter: 'How could someone argue a different development mattered more?',
          rightColLabel: 'WHY IT MATTERED',
          routineLine:
            '1. Cover left page & jot 3 facts · 2. Explain why each mattered · 3. Uncover & fix gaps in green pen',
        };
      }
      return {
        pick: 'Biggest challenge',
        counter: 'How could someone argue a different challenge mattered more?',
        rightColLabel: 'WHY IT MATTERED',
        routineLine:
          '1. Cover left page & jot 3 facts · 2. Explain why each mattered · 3. Uncover & fix gaps in green pen',
      };
    }
    default:
      return {
        pick: 'Strongest factor',
        counter: 'How could someone defend a different factor?',
        rightColLabel: 'WHY IT MATTERED',
        routineLine:
          '1. Cover left page & jot 3 facts · 2. Explain why each mattered · 3. Uncover & fix gaps in green pen',
      };
  }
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

const CLUE_STOP_WORDS = new Set([
  'about','after','before','their','there','these','those','which','while','where','would','could','should',
  'through','against','during','between','within','without','because','using','under','early','often','other',
  'every','people','doctors','medicine','medical','disease','illness','patients','treatment','medieval','modern',
  'british','london','england','britain',
]);

function cleanTwoSentenceClue(detail = '') {
  const sents = String(detail || '')
    .trim()
    .split(/(?<=[.!?])(?<!\b[A-Z]\.)(?<!\b(?:Dr|Mr|Mrs|Ms|St)\.)(?<!\bc\.)\s+/)
    .filter(Boolean);
  if (!sents.length) return '';
  if (sents.length === 1) return sents[0];
  let out = `${sents[0]} ${sents[1]}`;
  if (sents[2] && out.length + 1 + sents[2].length <= 255) {
    out = `${out} ${sents[2]}`;
  }
  return out;
}

function pickFreshGoingDeeperClues(lesson, backCols) {
  const cardText = (backCols || [])
    .flat()
    .map((c) => `${c.title || ''} ${c.detail || ''} ${c.link || ''}`.toLowerCase())
    .join(' ');
  const candidates = [];
  (lesson.nodes || []).forEach((n, pi) => {
    (n.boostDetails || []).forEach((b, bi) => {
      if (!b || !b.title || !b.detail) return;
      const words = `${b.title} ${b.detail}`
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3 && !CLUE_STOP_WORDS.has(w));
      const unique = [...new Set(words)];
      const unseen = unique.filter((w) => !cardText.includes(w));
      const novelty = unique.length ? unseen.length / unique.length : 0;
      const fullText = cleanTwoSentenceClue(b.detail);
      candidates.push({ pi, bi, title: b.title, text: fullText, novelty });
    });
  });
  candidates.sort((a, b) => b.novelty - a.novelty || a.text.length - b.text.length);
  if (!candidates.length) return [];
  const picked = [candidates[0]];
  const second = candidates.find((c) => c.pi !== picked[0].pi) || candidates[1];
  if (second) picked.push(second);
  return picked;
}

async function prepareCoverImages(relUrl) {
  const abs = path.join(ROOT, 'public', String(relUrl || '').replace(/^\/+/, ''));
  if (!fs.existsSync(abs)) throw new Error(`Cover image missing: ${abs}`);

  // High-res 300 DPI colour plate for wraparound front cover (~180mm wide ≈ 2126px at 300dpi; 1860px is sharp & clean)
  const colorBuf = await sharp(abs)
    .rotate()
    .resize({ width: 1920, fit: 'inside', kernel: sharp.kernel.lanczos3, withoutEnlargement: false })
    .sharpen(0.6)
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
    .toBuffer();

  // Crisp pure monochrome halftone-friendly vignette for Page 1 interior title page
  const monoBuf = await sharp(abs)
    .rotate()
    .resize({ width: 1400, fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .grayscale()
    .normalise()
    .modulate({ brightness: 1.03 })
    .linear(1.08, -8)
    .jpeg({ quality: 88 })
    .toBuffer();

  return {
    colorUri: `data:image/jpeg;base64,${colorBuf.toString('base64')}`,
    monoUri: `data:image/jpeg;base64,${monoBuf.toString('base64')}`,
  };
}

async function prepareMonoPlate(relUrl) {
  const abs = path.join(ROOT, 'public', String(relUrl || '').replace(/^\/+/, ''));
  if (!fs.existsSync(abs)) throw new Error(`Interior source plate missing: ${abs}`);
  const buf = await sharp(abs)
    .rotate()
    .resize({ width: 1100, fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .grayscale()
    .normalise()
    .jpeg({ quality: 88 })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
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
    }
  `;
}

// =========================================================================
// INTERIOR PAGES (64 PAGES, STRICT MONOCHROME, MIRRORED 14MM GUTTERS)
// =========================================================================

function renderTitlePage({ meta, monoUri, totalPages, lessonCount, totalFacts }) {
  return `
  <section class="page recto title-page" data-page="1" data-kind="title">
    <div class="tp-top-rule">
      <span class="tp-brand">HISTORYSTEP</span>
      <span class="tp-series">GCSE REVISION SERIES</span>
    </div>

    <div class="tp-main">
      <div class="tp-eyebrow">EDEXCEL GCSE (9–1) HISTORY &middot; ${esc(meta.specCode)}</div>
      <h1 class="tp-title">${esc(meta.displayTitle)}</h1>
      <p class="tp-sub">${esc(meta.subtitle)}</p>
      <div class="tp-strap">${esc(meta.bookStrap)}</div>

      <figure class="tp-plate">
        <div class="tp-frame">
          <img src="${monoUri}" alt="${esc(meta.coverCaption)}">
        </div>
        <figcaption>${esc(meta.coverCaption)}</figcaption>
      </figure>

      <div class="tp-stats">
        <div class="tp-stat"><b>${lessonCount}</b><span>Facing Spreads</span></div>
        <div class="tp-stat"><b>${totalFacts}</b><span>Explained Facts</span></div>
        <div class="tp-stat"><b>Free QR</b><span>British Studio Audio</span></div>
      </div>
    </div>

    <div class="tp-owner">
      <div class="tp-field tp-wide"><span>This Book Belongs To:</span><span class="tp-line"></span></div>
      <div class="tp-field"><span>Exam Year:</span><span class="tp-line"></span></div>
    </div>

    <div class="tp-foot">
      <span>historystep.co.uk &middot; ${totalPages} Pages &middot; A4 Edition</span>
      <span>100% Museum Archives &middot; Zero AI Art</span>
    </div>
  </section>`;
}

function renderCopyrightPage({ meta, totalPages }) {
  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;
  return `
  <section class="page verso info-page" data-page="2" data-kind="copyright">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Publication &amp; Provenance</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="cp-body">
      <div class="cp-block">
        <h2>Publication Notice</h2>
        <p><b>${esc(meta.displayTitle)}: The 1-Min Knowledge &amp; Blurt Revision Book</b><br>
        ${esc(meta.subtitle)}</p>
        <p>First KDP Edition, 2026 &middot; ${totalPages} pages &middot; A4 Paperback (210 &times; 297 mm)<br>
        Published by <b>HistoryStep</b><br>
        Web: <b>historystep.co.uk</b> &middot; Contact: <b>contact@historystep.co.uk</b></p>
        <p>&copy; 2026 HistoryStep. All rights reserved. No part of this publication may be reproduced, stored in a retrieval system, or transmitted in any form without prior written permission, except for brief quotations in reviews or classroom study.</p>
      </div>

      <div class="cp-block cp-box">
        <h2>Specification Independence Notice</h2>
        <p>This is an independent HistoryStep study guide aligned to the <b>Pearson Edexcel GCSE (9–1) History ${esc(meta.examPaper)}</b> specification (${esc(meta.specCode)}, 2026 onwards). It is <b>not</b> endorsed by, sponsored by, or affiliated with Pearson Education Ltd or Edexcel.</p>
      </div>

      <div class="cp-block">
        <h2>Verified Museum Provenance &amp; Zero AI Art</h2>
        <p>HistoryStep uses genuine, commercially cleared historical archives &mdash; <b>zero AI-generated artwork</b>.</p>
        <p>${esc(meta.coverCreditFull)}</p>
        <p><b>Worked model primary sources:</b> Page 64 Source C &mdash; adapted from RAMC Surgical Report on Wound Infections in Flanders (1916), The National Archives, Kew (WO 222, Pre-1976 Crown Copyright Expired / Public Domain). Page 65 Source A &mdash; stretcher bearers near Boezinge, Third Battle of Ypres (Passchendaele), 16 August 1917, official British photograph by Lt John Warwick Brooke, Imperial War Museums (IWM Q 5935, Pre-1976 Crown Copyright Expired / Public Domain). Page 65 Source B &mdash; adapted from Captain J. C. Dunn&rsquo;s 1916 wartime diary, 2nd Bn Royal Welch Fusiliers (d. 1955; Public Domain). Page 68 Source A &mdash; British Machine Gun Corps Vickers crew wearing PH anti-gas helmets near Ovillers, Battle of the Somme, July 1916, official British War Office photograph by Lt John Warwick Brooke, Imperial War Museums (IWM Q 3995, Pre-1976 Crown Copyright Expired / Public Domain). Page 68 Source B &mdash; adapted from a Royal Army Medical Corps medical officer&rsquo;s account of the first German chlorine gas attack at the Second Battle of Ypres, 22 April 1915, official First World War medical records (Public Domain).</p>
        <p>Full rights and archival accession records are published openly at <b>historystep.co.uk/master_rights_register.html</b>.</p>
      </div>

      <div class="cp-qr-card">
        <div class="cp-qr-box">${qrSvg(hubUrl)}</div>
        <div class="cp-qr-txt">
          <div class="cp-qr-kicker">FREE DIGITAL COMPANION &middot; ZERO LOGINS</div>
          <h3>Scan for British Studio 1-Min Audio &amp; Interactive Blurt</h3>
          <p>Every topic spread in this book has its own direct QR code. Scan any code with a phone or tablet camera to hear the 1-minute narrated recap, use interactive <b>Hide &amp; Blurt</b> mode, and explore extra practice questions and model answers at <b>historystep.co.uk</b>.</p>
        </div>
      </div>

      <div class="cp-note">
        <b>Tip for Parents, Tutors &amp; Students:</b> Every Knowledge Sheet and Blurt Sheet is designed to work <b>100% offline with pen and paper</b>. The QR codes simply add free audio read-aloud and interactive checking whenever you want them.
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page 2 of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderHowToUsePage({ meta, totalPages }) {
  const steps = [
    {
      num: '1',
      title: 'Read or Listen (Left Page)',
      body: 'Study the 3 core pillars, all 9 explained specifics with bolded dates and names, the → causal links, and the Verdict on the Left Page. Prefer listening first? Scan the top-right QR code to hear the 1-minute British Studio audio recap.',
    },
    {
      num: '2',
      title: 'Cover & Blurt From Memory (Right Page)',
      body: 'Place a blank sheet of paper flat over the Left Page. Using black or blue pen, write 3 core facts for each pillar and explain why each factor mattered on the Right Page. Honest effort from memory locks facts into long-term storage.',
    },
    {
      num: '3',
      title: 'Green-Pen Check (Zero Phone Needed)',
      body: 'Lift the sheet of paper straight away. Tick every fact and link you remembered accurately, then add every missed date, name, law, or → link in green pen. Gaps noticed and corrected immediately beat passive re-reading every time.',
    },
    {
      num: '4',
      title: 'Verdict & Going Deeper',
      body: 'Tick your winning factor on the Right Page, defend why it beats the alternatives, and write one balanced Or argue counter-point. Finally, unpack the 2 Going Deeper clues at the bottom of the Left Page to push from Grade 5 into Grades 7–9.',
    },
  ];

  const ladder = [
    { day: 'DAY 1', title: 'First Blurt', desc: 'Cover Left Page, blurt in black/blue, fix every gap in green pen.' },
    { day: 'DAY 3', title: 'Re-Test Gaps', desc: 'Check your Re-Test List (p. 61). Cover the right column and test weak terms.' },
    { day: 'DAY 7', title: 'Say Aloud Covered', desc: 'Cover the page and explain 3 facts per pillar + your Verdict out loud.' },
    { day: 'PRE-EXAM', title: 'Mix Across Eras', desc: 'Jump between KT 1–KT 5 randomly to practise spotting links and comparisons.' },
  ];

  return `
  <section class="page recto info-page" data-page="3" data-kind="how-to-use">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; How To Use This Book</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head">
      <h1>Turn 10 Minutes a Night Into Locked-In Marks</h1>
      <p>Every topic in this book is a matched <b>2-page facing spread</b>: the full explained knowledge sits on the <b>Left Page</b>, and your blank active-recall blurt sheet faces it on the <b>Right Page</b>.</p>
    </div>

    <div class="htu-steps">
      ${steps
        .map(
          (s) => `
        <div class="htu-step">
          <div class="htu-num">${s.num}</div>
          <div class="htu-step-body">
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.body)}</p>
          </div>
        </div>`,
        )
        .join('')}
    </div>

    <div class="honesty-bar">
      <span><span class="pen-dot dot-blk"></span><b>Black / blue pen:</b> from memory</span>
      <span><span class="pen-dot dot-wht"></span><b>Green pen:</b> checked &amp; fixed</span>
      <span class="honesty-note">Honest gaps fixed in green beat copied notes every time.</span>
    </div>

    <div class="htu-ladder-wrap">
      <div class="sec-h">4-Step Spaced Recall Ladder <span>How to make knowledge last until exam day</span></div>
      <div class="htu-ladder">
        ${ladder
          .map(
            (l) => `
          <div class="htu-rung">
            <div class="htu-day">${l.day}</div>
            <b>${esc(l.title)}</b>
            <p>${esc(l.desc)}</p>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div class="htu-tips">
      <h3>Three Quick Rules That Save Time &amp; Boost Grades</h3>
      <ul>
        <li><b>Short bursts beat marathon cramming:</b> One spread takes 10–12 minutes. Do two spreads a week rather than ten the night before a mock.</li>
        <li><b>Always link back to the question:</b> In exams, bare dates earn few marks. Every <b>&rarr;</b> link box trains you to explain <i>why it mattered</i>.</li>
        <li><b>Check Exam Technique, Models &amp; Unseen Paper at the back:</b> Once a Key Topic feels solid, turn to <b>pages 62&ndash;75</b> for Paper 1 timings, question formulas, mark caps, glossary, 6 annotated Grade 9 worked model answers, and a full <b>Unseen Exam-Style Practice Paper 1</b> with Grade 9 answers.</li>
      </ul>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page 3 of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderContentsPage({ data, meta, totalPages }) {
  const rows = data.lessons
    .map((l, i) => {
      const lp = 6 + 2 * i;
      const rp = lp + 1;
      return `
      <tr>
        <td class="ct-kt">${esc(l.kt)}</td>
        <td class="ct-q">${esc(l.hookQuestion)}</td>
        <td class="ct-pg">pp. ${lp}–${rp}</td>
        <td class="ct-chk"><span class="chk-sq"></span></td>
        <td class="ct-chk"><span class="chk-sq"></span></td>
        <td class="ct-chk"><span class="chk-sq"></span></td>
      </tr>`;
    })
    .join('');

  return `
  <section class="page verso info-page contents-page" data-page="4" data-kind="contents">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Contents &amp; Recall Tracker</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="ct-head">
      <h1>Contents &amp; Spaced-Recall Tracker</h1>
      <p>Tick <b>D1</b> (first blurt), <b>D3</b> (re-test after 3 days), and <b>D7</b> (covered recall a week later) as you master each facing spread.</p>
    </div>

    <table class="ct-table">
      <thead>
        <tr>
          <th class="ct-kt">Topic</th>
          <th class="ct-q">Spread Question</th>
          <th class="ct-pg">Pages</th>
          <th class="ct-chk">D1</th>
          <th class="ct-chk">D3</th>
          <th class="ct-chk">D7</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="ct-backmatter">
      <div class="ct-bm-title">Back-of-Book Revision &amp; Exam Toolkit</div>
      <div class="ct-bm-grid">
        <div><b>p. 60</b> &mdash; Connecting the 5 Key Topics</div>
        <div><b>p. 61</b> &mdash; My Re-Test List (25 Rows)</div>
        <div><b>p. 62</b> &mdash; Paper 1 Exam Technique Sheet</div>
        <div><b>p. 63</b> &mdash; Top 8 Mark Caps &amp; Glossary</div>
        <div><b>pp. 64&ndash;67</b> &mdash; 6 Grade 9 Worked Model Answers</div>
        <div><b>pp. 68&ndash;69</b> &mdash; Unseen Practice Paper 1 (52m)</div>
        <div><b>pp. 70&ndash;75</b> &mdash; Practice Paper Models &amp; Marking</div>
        <div><b>p. 76</b> &mdash; Free Audio Hub &amp; Series Guide</div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page 4 of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderRoadmapPage({ meta, totalPages }) {
  const rows = meta.ktSummaries
    .map(
      (k) => `
      <div class="rm-row">
        <div class="rm-id">${esc(k.id)}</div>
        <div class="rm-content">
          <h3>${esc(k.name)}</h3>
          <div class="rm-cols">
            <div><span class="rm-lbl">KEY TURNING POINTS</span><p>${esc(k.turningPoint)}</p></div>
            <div><span class="rm-lbl">CONTINUITY &amp; LIMITS</span><p>${esc(k.continuity)}</p></div>
          </div>
        </div>
      </div>`,
    )
    .join('');

  return `
  <section class="page recto info-page" data-page="5" data-kind="roadmap">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Whole-Course Roadmap</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head">
      <h1>800-Year Big Picture &amp; Thematic Map</h1>
      <p>Keep this one-page roadmap in mind as you revise each spread &mdash; thematic exams constantly reward linking change, continuity, and turning points across centuries.</p>
    </div>

    <div class="rm-list">${rows}</div>

    <div class="rm-bottom-grid">
      <div class="rm-box">
        <div class="rm-box-title">The 4 Thematic Strands (Keep Them Separate!)</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>1. Causes of Disease</b><span>What people believed made them sick (God, miasma, germs, DNA).</span></div>
          <div class="rm-item"><b>2. Prevention</b><span>Stopping illness before it starts (prayer, vaccines, public health laws, smoking bans).</span></div>
          <div class="rm-item"><b>3. Treatment</b><span>Curing the sick (herbal remedies, surgery, magic bullets, penicillin, cancer therapy).</span></div>
          <div class="rm-item"><b>4. Care &amp; Hospitals</b><span>Who looked after patients and where (monasteries, Nightingale wards, NHS).</span></div>
        </div>
      </div>
      <div class="rm-box">
        <div class="rm-box-title">The 5 Drivers of Change (Use in Essays!)</div>
        <div class="rm-chip-list">
          <div class="rm-item"><b>1. Individuals</b><span>Vesalius, Harvey, Jenner, Nightingale, Snow, Pasteur, Koch, Lister, Fleming, Florey &amp; Chain.</span></div>
          <div class="rm-item"><b>2. Institutions</b><span>Catholic Church, Royal Society, British government, Parliament &amp; the NHS.</span></div>
          <div class="rm-item"><b>3. Science &amp; Technology</b><span>Printing press, microscopes, petri dishes, X-rays, DNA sequencing &amp; scanners.</span></div>
          <div class="rm-item"><b>4. Attitudes in Society</b><span>Laissez-faire, respect for Galen, fear of anaesthetics, willingness to change habits.</span></div>
          <div class="rm-item"><b>5. War &amp; Communication</b><span>WWI Western Front breakthroughs, WWII penicillin funding, mass printing &amp; global journals.</span></div>
        </div>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page 5 of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderKnowledgeLeftPage({ data, meta, lesson, backCols, index, totalPages }) {
  const leftPageNo = 6 + 2 * index;
  const rightPageNo = leftPageNo + 1;
  const lessonId = lesson.lessonId || lesson.id;
  const qrUrl = `https://historystep.co.uk/${meta.slug}/?recap=${encodeURIComponent(lessonId)}`;
  const winIdx = Number(lesson.judgement?.winningNodeIndex ?? 0);
  const labels = getLensLabels(lesson.lens, lesson);

  const pillarsHtml = lesson.nodes
    .map((n, i) => {
      const isWin = i === winIdx;
      const items = (backCols[i] || [])
        .map(
          (b) => `
          <div class="ks-card">
            <div class="ks-card-t">${esc(b.title)}</div>
            <p class="ks-card-d">${renderBold(b.detail)}</p>
            <p class="ks-card-l">&rarr; ${esc(b.link)}</p>
          </div>`,
        )
        .join('');

      return `
      <section class="ks-pillar${isWin ? ' is-win' : ''}">
        <div class="ks-phead">
          <div class="ks-phead-left">
            <span class="ks-num">${i + 1}</span>
            <span class="ks-tag">${esc(n.tag)}</span>
            <h2 class="ks-ptitle">${esc(n.headline)}</h2>
          </div>
          <div class="ks-phead-role">
            <span class="ks-role-lbl">${esc(resolveCardFooterTag(lesson.lens, lesson, n, isWin))}</span>
            <span>${esc(n.judgementLine || '')}</span>
          </div>
        </div>
        <div class="ks-cards">${items}</div>
      </section>`;
    })
    .join('');

  // Pick the 2 freshest, non-overlapping Going Deeper stretch clues across different pillars (full 2-sentence payoff)
  const gdClues = pickFreshGoingDeeperClues(lesson, backCols)
    .map(
      (clue, idx) => `
      <div class="ks-gd-item">
        <span class="ks-gd-num">${idx + 1}</span>
        <div><b>${esc(clue.title)}:</b> ${esc(clue.text)}</div>
      </div>`,
    )
    .join('');

  return `
  <section class="page verso ksheet" data-page="${leftPageNo}" data-kind="knowledge" data-lesson="${esc(lessonId)}">
    <header class="top-bar">
      <div class="brand">
        HistoryStep &middot; Knowledge Sheet
        <span class="kt-pill">${esc(lesson.kt)}</span>
      </div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <section class="enquiry">
      <div class="eq-left">
        <div class="eq-kicker">${esc(data.unitTitle)} &middot; Left Page (Cover to Blurt)</div>
        <h1 class="eq-title">${esc(lesson.hookQuestion)}</h1>
        <div class="routine-line">Read all 9 points &amp; links &middot; Then cover this page and blurt from memory on page ${rightPageNo}</div>
      </div>
      <div class="eq-qr-box">
        <div class="eq-qr">${qrSvg(qrUrl)}</div>
        <div class="eq-qr-lbl">1-MIN AUDIO</div>
      </div>
    </section>

    <div class="ks-pillars">${pillarsHtml}</div>

    <section class="ks-bottom">
      <div class="ks-verdict">
        <div class="ks-v-badge">${esc(lesson.judgement?.badge || 'VERDICT • KEY FACTOR')}</div>
        <div class="ks-v-head">${esc(lesson.judgement?.headline || '')}</div>
        <div class="ks-v-sub">${esc(lesson.judgement?.sub || '')}</div>
        <div class="ks-v-arg">
          <span class="ks-arg-lbl">OR ARGUE:</span>
          <span>${esc(cleanCounter(lesson.judgement?.counter || ''))}</span>
        </div>
      </div>
      <div class="ks-gd">
        <div class="ks-gd-head">GOING DEEPER CLUES <span>(2 STRETCH FACTS)</span></div>
        <div class="ks-gd-list">${gdClues}</div>
      </div>
    </section>

    <footer class="footer">
      <span>HistoryStep &middot; Knowledge Sheet ${esc(lesson.kt)}</span>
      <span>Cover this page to blurt on p.${rightPageNo} &middot; Page ${leftPageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderBlurtRightPage({ data, meta, lesson, index, totalPages }) {
  const leftPageNo = 6 + 2 * index;
  const rightPageNo = leftPageNo + 1;
  const lessonId = lesson.lessonId || lesson.id;
  const qrUrl = `https://historystep.co.uk/${meta.slug}/?recap=${encodeURIComponent(lessonId)}`;
  const lp = lensPrompts(lesson);
  const rightColLabel = lp.rightColLabel || 'WHY IT MATTERED';

  const rowsHtml = lesson.nodes
    .map(
      (n, i) => `
    <section class="row">
      <div class="row-head">
        <span class="num">${i + 1}</span>
        <span class="tag">${esc(n.tag)}</span>
        <h2 class="row-title">${esc(n.headline)}</h2>
      </div>
      <div class="row-grid">
        <div class="col-left">
          <div class="col-lbl">KEY FACTS</div>
          <div class="line"><span class="ln-num">1.</span></div>
          <div class="line"><span class="ln-num">2.</span></div>
          <div class="line"><span class="ln-num">3.</span></div>
        </div>
        <div class="col-right">
          <div class="col-lbl">${esc(rightColLabel)}</div>
          <div class="line"></div>
          <div class="line"></div>
          <div class="line"></div>
        </div>
      </div>
    </section>`,
    )
    .join('');

  return `
  <section class="page recto sheet" data-page="${rightPageNo}" data-kind="blurt" data-lesson="${esc(lessonId)}">
    <header class="top-bar">
      <div class="brand">
        HistoryStep &middot; Recall Blurt Sheet
        <span class="kt-pill">${esc(lesson.kt)}</span>
      </div>
      <div class="meta-checks">
        <span class="chk-grp"><span class="chk-sq"></span>Blurt</span>
        <span class="chk-grp"><span class="chk-sq"></span>Green Pen</span>
        <span class="chk-grp"><span class="chk-sq"></span>Re-tested</span>
      </div>
    </header>

    <section class="enquiry">
      <div class="eq-left">
        <div class="eq-kicker">${esc(data.unitTitle)} &middot; Right Page (Write From Memory)</div>
        <h1 class="eq-title">${esc(lesson.hookQuestion)}</h1>
        <div class="routine-line">${esc(lp.routineLine)}</div>
      </div>
      <div class="eq-qr-box">
        <div class="eq-qr">${qrSvg(qrUrl)}</div>
        <div class="eq-qr-lbl">1-MIN AUDIO</div>
      </div>
    </section>

    <div class="rows">${rowsHtml}</div>

    <section class="bottom-grid">
      <div class="panel">
        <div class="panel-title">MY VERDICT</div>
        <div class="prompt">
          ${esc(lp.pick)}:
          <span class="verdict-picks">
            <span class="chk"><span class="box"></span>1</span>
            <span class="chk"><span class="box"></span>2</span>
            <span class="chk"><span class="box"></span>3</span>
          </span>
          &mdash; Why?
        </div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="prompt" style="margin-top:2.8mm;"><b>Or argue:</b> ${esc(lp.counter)}</div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="line"></div>
      </div>

      <div class="panel">
        <div class="panel-title">GOING DEEPER &mdash; UNPACK BOTH CLUES</div>
        <div class="prompt">Read the 2 Going Deeper clues on the left page (or explore extra clues online). Note what happened and why it links.</div>
        <div class="clue-tag-line" style="margin-top:1.4mm;">Clue 1:</div>
        <div class="line"></div>
        <div class="line"><span class="ln-num">&rarr;</span></div>
        <div class="clue-tag-line" style="margin-top:2.2mm;">Clue 2:</div>
        <div class="line"></div>
        <div class="line"><span class="ln-num">&rarr;</span></div>
      </div>
    </section>

    <footer class="footer">
      <span>HistoryStep &middot; Recall Blurt Sheet ${esc(lesson.kt)}</span>
      <span>Check answers on p.${leftPageNo} &middot; historystep.co.uk &middot; Page ${rightPageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderBigPicturePage({ meta, pageNo, totalPages }) {
  const boxes = meta.ktSummaries
    .map(
      (k) => `
    <div class="bp-box">
      <div class="bp-head">
        <span class="kt-pill" style="margin-left:0;">${esc(k.id)}</span>
        <span class="bp-name">${esc(k.name)}</span>
      </div>
      <div class="bp-prompt">Biggest turning point &amp; 3 must-remember facts:</div>
      <div class="line"></div>
      <div class="line"></div>
    </div>`,
    )
    .join('');

  return `
  <section class="page verso pad-page" data-page="${pageNo}" data-kind="big-picture">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Whole-Unit Big Picture</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="pad-intro">
      <h1>Connecting the 5 Key Topics</h1>
      <p>Use this page after finishing the spreads to join all five Key Topics into one 800-year story before timed practice.</p>
    </div>
    <div class="bp-grid">
      ${boxes}
      <div class="bp-box bp-thread">
        <div class="bp-head">
          <span class="bp-name">Big Thread Across c1250&ndash;present</span>
        </div>
        <div class="bp-prompt">How did causes, prevention, treatment, and care change most — and what stayed slow or uneven?</div>
        <div class="line"></div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
    </div>
    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderRetestPage({ meta, pageNo, totalPages }) {
  const rows = Array.from(
    { length: 25 },
    () => `<tr><td class="rt-col-a"></td><td class="rt-col-b"></td></tr>`,
  ).join('');

  return `
  <section class="page recto pad-page" data-page="${pageNo}" data-kind="retest">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; My Re-Test List</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>
    <div class="pad-intro">
      <h1>Tricky Dates, Names &amp; Spellings</h1>
      <p>Whenever a green-pen check catches a gap, copy it here. Cover the right column and test yourself again 3 days later.</p>
    </div>
    <table class="rt-table">
      <thead>
        <tr>
          <th class="rt-col-a">Date / Name / Key Term</th>
          <th class="rt-col-b">What happened &amp; why it matters</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderExamTechniquePage({ meta, pageNo, totalPages }) {
  const cards = [
    {
      qNum: 'Q1(a) & Q1(b)',
      sec: 'Section A · Western Front',
      marks: '4 marks (2 + 2m) · 5 mins',
      stem: 'Describe one feature of…',
      steps: [
        'Keep it surgical (~20–28 words per part): state one valid feature [1m], comma, plus one linked Western Front detail [1m].',
        'Use one crisp sentence (or two short ones) for 1(a) and the same for 1(b) — never write a mini-paragraph.',
        'Never copy from Sources A/B and keep fighting injuries separate from trench illnesses and pre-war staples.',
      ],
    },
    {
      qNum: 'Q2(a)',
      sec: 'Section A · Western Front',
      marks: '8 marks · 14 mins',
      stem: 'How useful are Sources A & B for an enquiry into…?',
      steps: [
        'Write two separate paragraphs — Source A, then Source B. Do NOT compare them.',
        'In each: Content (quote/detail) + linked Western Front own knowledge + how Nature, Origin or Purpose (NOP) affects usefulness for that exact enquiry.',
        'Never dismiss a source for omissions or just say “it is biased so useless”.',
      ],
    },
    {
      qNum: 'Q2(b)',
      sec: 'Section A · Western Front',
      marks: '4 marks · 6 mins',
      stem: 'How could you follow up Source A/B to find out more about…?',
      steps: [
        '1. Detail in source: copy one short quote or specific visual detail from content.',
        '2. Question I would ask: link directly to BOTH that detail and the wider enquiry.',
        '3. Type of source: name one real contemporary primary record (not a textbook or vague diary).',
        '4. How it helps: state exactly what information inside that record answers your question.',
      ],
    },
    {
      qNum: 'Q3',
      sec: 'Section B · Medicine in Britain',
      marks: '4 marks · 6 mins',
      stem: 'Explain one way in which X was similar / different in [Era 1] and [Era 2].',
      steps: [
        'Opening line: clearly state one similarity OR one difference on the exact strand asked.',
        'Support BOTH named centuries/periods with concrete dates, people, or laws.',
        'One well-supported comparison earns full 4/4 — stop at 6 minutes.',
      ],
    },
    {
      qNum: 'Q4',
      sec: 'Section B · Medicine in Britain',
      marks: '12 marks · 18 mins',
      stem: 'Explain why… (normally spans a full period, 100+ years)',
      steps: [
        'Causation only — NO intro needed, NO ranking of causes, NO evaluative conclusion.',
        'Write 3 developed paragraphs covering 3 distinct aspects of content (stimulus bullets are optional; fewer than 3 aspects caps your mark at 8/12).',
        'Finish every paragraph by linking the evidence directly back to the exact question words.',
      ],
    },
    {
      qNum: 'Q5 OR Q6',
      sec: 'Section B · Medicine in Britain',
      marks: '16 marks + 4 SPaG · 30 mins',
      stem: '‘Statement.’ How far do you agree?',
      steps: [
        'PICK ONLY ONE (Q5 OR Q6 — never both). Worth 20 marks including the only +4 SPaG on Paper 1.',
        'Thesis Intro + 3 distinct aspects (agree vs alternatives, strictly British scope). Fewer than 3 aspects caps at 11/16.',
        'Apply explicit judgement criteria (longer-lasting impact, scale of people helped, catalyst for change) in every paragraph and deliver a weighed Conclusion.',
      ],
    },
  ];

  return `
  <section class="page verso info-page exam-page" data-page="${pageNo}" data-kind="exam-technique">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Paper 1 Exam Technique Cheat Sheet</div>
      <div class="mini-right">1HI0/11 &middot; 2026 Onwards</div>
    </header>

    <div class="ex-banner">
      <div>
        <h1>Paper 1: Medicine in Britain &amp; Western Front</h1>
        <p>Aligned to Pearson Edexcel GCSE (9–1) History, Issue 6 (Summer 2026+) &middot; <b>1 Hour 20 Minutes &middot; 52 Marks</b> (incl. +4 SPaG on Q5/Q6 only) &middot; <b>30% of GCSE</b></p>
      </div>
    </div>

    <div class="ex-timing-strip">
      <div class="ex-tbox"><b>Section A &middot; Western Front</b><span>Q1a, Q1b, Q2a, Q2b &middot; 16 marks &middot; <b>25 mins</b></span></div>
      <div class="ex-tbox"><b>Section B &middot; Medicine c1250–present</b><span>Q3, Q4, Q5 OR Q6 &middot; 36 marks (inc. 4 SPaG) &middot; <b>55 mins</b></span></div>
      <div class="ex-tbox"><b>Zero AO4 on Paper 1</b><span>No modern historian interpretations appear on this paper.</span></div>
    </div>

    <div class="ex-cards">
      ${cards
        .map(
          (c) => `
        <div class="ex-card">
          <div class="ex-chead">
            <div class="ex-chead-left">
              <span class="ex-qnum">${esc(c.qNum)}</span>
              <span class="ex-sec">${esc(c.sec)}</span>
            </div>
            <span class="ex-marks">${esc(c.marks)}</span>
          </div>
          <div class="ex-stem">&ldquo;${esc(c.stem)}&rdquo;</div>
          <ul class="ex-steps">
            ${c.steps.map((st) => `<li>${esc(st)}</li>`).join('')}
          </ul>
        </div>`,
        )
        .join('')}
    </div>

    <div class="ex-check-strip">
      <b>EXAM-ROOM GOLDEN RULE:</b> Leave <b>3 minutes</b> at the end of Q5/Q6 to check capital letters, full stops, paragraph breaks, and exact spellings of specialist terms (<i>vaccination, penicillin, antiseptic, asepsis, phlebotomy, debridement, miasma</i>).
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderCapsGlossaryPage({ meta, pageNo, totalPages }) {
  const traps = [
    ['1. Fighting Injuries vs Trench Illnesses', 'On a Q1 fighting-injury question, trench foot or trench fever scores 0. Use shrapnel, rifle/machine-gun wounds, or poison gas.'],
    ['2. Pre-War Staples Trap', 'Carbolic acid, standard anaesthetics, basic amputation, and whale oil score 0 as “new WWI treatments”. Use debridement, Carrel-Dakin, Thomas splint, mobile X-rays, or blood storage.'],
    ['3. Comparing Sources A & B on Q2(a)', 'Zero marks are awarded for comparing the two sources or declaring one “more useful”. Evaluate each source on its own merits.'],
    ['4. “Biased = Useless” or Listing Omissions', 'Never write off a source because it is one-sided or leaves something out. Explain how its Nature, Origin, or Purpose shapes the usefulness of what IS inside it.'],
    ['5. Rote “RAMC Medical Records” on Q2(b)', 'Always match the archive to the exact question — e.g. a nurse’s base-hospital diary for ward conditions, CCS admission registers for wound rates, or battalion War Diaries.'],
    ['6. Fewer Than 3 Aspects on Q4 or Q5/Q6', 'Addressing only two distinct aspects caps Q4 at max 8/12 and Q5/Q6 at max 11/16, even when writing is strong. Always plan 3 distinct aspects.'],
    ['7. Ranking Causes on Q4 (12 Marks)', 'Q4 tests causation only — zero marks exist for weighing which cause was “most important”. Save judgement and conclusions for Q5 or Q6.'],
    ['8. Concept & Century Slippage', 'Never mix up Cause, Prevention, Treatment, and Care — and double-check dates: 18th century = 1700–1799; 19th century = 1800–1899.'],
  ];

  const glossary = [
    ['Feature', 'One distinct characteristic or detail of a historical place, event, or method — backed by one linked specific fact in the same crisp sentence (fact, comma, supported fact).'],
    ['Utility', 'How useful a contemporary primary source is for a specific enquiry, tested using content, own knowledge, and provenance.'],
    ['Provenance (NOP)', 'Where a source comes from: its Nature (type), Origin (author, date, place), and Purpose (why it was created and for whom).'],
    ['Follow-Up Enquiry', 'A 4-step research plan turning one detail from a source into a focused question answered by a named contemporary archive.'],
    ['Similarity / Difference', 'A direct comparison showing what stayed alike or changed between two named eras, backed by exact facts from both.'],
    ['Causation', 'Explaining why something happened or changed — showing clear cause-and-effect links rather than telling a story.'],
    ['Continuity', 'Aspects of belief, prevention, treatment, or care that stayed broadly the same across decades or centuries.'],
    ['Turning Point', 'A decisive moment after which medicine moved in a clearly new direction (e.g. Germ Theory, 1861, or the NHS, 1948).'],
    ['Criteria', 'Clear yardsticks used to weigh arguments in a 16-mark essay (e.g. scale of people helped, lasting impact, catalyst for change).'],
    ['SPaG', 'Spelling, Punctuation, and Grammar — 4 extra marks assessed ONLY on Q5 or Q6, rewarding accurate writing and specialist terms.'],
  ];

  return `
  <section class="page recto info-page caps-page" data-page="${pageNo}" data-kind="caps-glossary">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Mark Caps &amp; Command-Word Glossary</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="cg-sec">
      <div class="sec-h">Top 8 Examiner Traps That Cap Marks <span>Avoid these to protect Grades 7–9</span></div>
      <div class="cg-traps">
        ${traps
          .map(
            ([h, b]) => `
          <div class="cg-trap">
            <div class="cg-trap-h">${esc(h)}</div>
            <p>${esc(b)}</p>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div class="cg-sec" style="margin-top:4mm;">
      <div class="sec-h">10-Term Exam Command-Word Glossary <span>Plain-English meanings for exam day</span></div>
      <table class="cg-glos">
        <tbody>
          ${glossary
            .map(
              ([term, def]) => `
            <tr>
              <td class="cg-term">${esc(term)}</td>
              <td class="cg-def">${esc(def)}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderModelsPage64({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page" data-page="${pageNo}" data-kind="models-secA-q1-q2b">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (1 of 4)</div>
      <div class="mini-right">Section A &middot; Western Front</div>
    </header>

    <div class="md-intro">
      <h1>Paper 1 Section A: Q1(a)&ndash;(b) &amp; Q2(b) Follow-Up</h1>
      <p>Realistic, full-mark Year 11 answers aligned to Edexcel 1HI0/11 (2026+ Issue 6). Crisp, direct, and easy to reproduce under exam pressure.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1(a) &amp; Q1(b)</span><span class="md-btitle">Describe One Feature (Points-Based)</span></div>
        <span class="ex-marks">4 marks (2 + 2m) &middot; 5 mins</span>
      </div>
      <div class="md-stem md-stem-lg">
        <b>1(a)</b> Describe one feature of the Thomas splint used on the Western Front. <span>[2 marks]</span><br>
        <b>1(b)</b> Describe one feature of new techniques in the treatment of wounds and infection on the Western Front. <span>[2 marks]</span>
      </div>
      <div class="md-answer md-answer-p64">
        <p><b>1(a) [2/2]:</b> One feature of the Thomas splint was its <b>metal leg frame</b>, which held fractured thigh bones still and cut deaths from broken femurs from <b>80% to under 20%</b>.</p>
        <p><b>1(b) [2/2]:</b> One feature of the Carrel-Dakin method was using <b>thin rubber tubes</b>, which flushed sterilising salt solution through deep wounds to kill <b>gas gangrene bacteria</b>.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Fact, comma, supported fact (~25 words each):</b> One valid feature [1m] followed straight away by linked Western Front detail [1m] &mdash; no mini-paragraphs needed.</li>
          <li><b>Zero wasted time:</b> Finish both 1(a) and 1(b) in 3&ndash;5 minutes, saving maximum time for Q2(a) and the 16-mark essay.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Citing pre-war staples like carbolic acid or standard amputation scores <b>0/2</b> on a &ldquo;new Western Front techniques&rdquo; question.
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q2(b)</span><span class="md-btitle">Source Follow-Up Enquiry (4 Linked Steps)</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-source-box md-source-lg">
        <div class="md-src-prov"><b>Source C:</b> From an official Royal Army Medical Corps surgical report on wound infections in Flanders, written in 1916. Here the author is explaining why shrapnel wounds frequently developed gas gangrene on the Western Front.</div>
        <p>&ldquo;Flanders farmland is saturated with animal manure through centuries of intensive cultivation, containing dense spores of tetanus and anaerobic gas gangrene bacilli. When a shell splinter tears into a thigh or buttock, it drives fragments of mud-caked serge uniform deep into the lacerated muscle, where the bacteria multiply with terrifying speed.&rdquo;</p>
      </div>
      <div class="md-stem md-stem-lg">Study Source C. How could you follow up Source C to find out more about <b>why gas gangrene was so difficult for RAMC surgeons to prevent</b>? <span>[4 marks]</span><br><span style="font-weight:500;font-size:7.6pt;color:#4b5563;">(Standalone example extract &mdash; in the real Paper 1 exam, Q2(b) always follows up Source A or Source B.)</span></div>
      <table class="md-fu-table md-fu-lg">
        <tbody>
          <tr>
            <td class="md-fu-lbl">1. Detail in Source C that I would follow up</td>
            <td class="md-fu-val">&ldquo;bacteria multiply with terrifying speed.&rdquo;</td>
          </tr>
          <tr>
            <td class="md-fu-lbl">2. Question I would ask</td>
            <td class="md-fu-val">How many soldiers died from gas gangrene at Casualty Clearing Stations in 1916?</td>
          </tr>
          <tr>
            <td class="md-fu-lbl">3. Type of source I could use</td>
            <td class="md-fu-val">Casualty Clearing Station admission and discharge registers from 1916.</td>
          </tr>
          <tr>
            <td class="md-fu-lbl">4. How this might help answer my question</td>
            <td class="md-fu-val">These registers would show the number of soldiers admitted with gas gangrene and how many died from it.</td>
          </tr>
        </tbody>
      </table>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Short quote &rarr; simple linked question:</b> Five words from Source C lead cleanly into one focused enquiry question.</li>
          <li><b>ONE specific, realistic archive:</b> &ldquo;Casualty Clearing Station admission and discharge registers from 1916&rdquo; is exact, real, and easy for any Year 11 pupil to remember.</li>
          <li><b>One crisp sentence in Row 4:</b> Directly states what numbers inside that exact record answer Row 2.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Naming vague &ldquo;RAMC medical records&rdquo; or listing two unconnected sources caps you at <b>1&ndash;2/4</b>. Pick one exact record.
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderModelsPage65({ meta, sourceAUri, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page" data-page="${pageNo}" data-kind="models-secA-q2a">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (2 of 4)</div>
      <div class="mini-right">Section A &middot; Source Utility</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Paper 1 Section A: Q2(a) Source Utility</h1>
      <p>Evaluate Source A and Source B independently &mdash; pairing content, specific own knowledge, and purposeful provenance (NOP).</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2(a)</span><span class="md-btitle">Evaluating Source Utility (Sources A &amp; B Independently)</span></div>
      <span class="ex-marks">8 marks &middot; 14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;">Study Sources A and B. How useful are Sources A and B for an enquiry into <b>the work of stretcher bearers and aid posts in the chain of evacuation</b>? Explain your answer, using Sources A and B and your knowledge of the historical context. <span>[8 marks]</span></div>

    <div class="md-sources-pair md-sources-balanced">
      <div class="md-source-box md-src-photo">
        <div class="md-src-prov"><b>Source A:</b> A British official photograph taken on 16 August 1917 near Boezinge during the Third Battle of Ypres, also known as Passchendaele. It was taken by official War Office photographer Lieutenant John Warwick Brooke and shows seven stretcher bearers carrying a wounded soldier through deep mud.</div>
        <img src="${sourceAUri}" alt="Seven stretcher bearers carrying a wounded soldier through deep mud near Boezinge, Passchendaele, 1917">
      </div>
      <div class="md-source-box md-src-text-balanced">
        <div class="md-src-prov"><b>Source B:</b> From the private wartime diary of Captain J. C. Dunn, written in 1916. Dunn was the Battalion Medical Officer for the 2nd Battalion, Royal Welch Fusiliers on the Western Front. Here he is describing his work at a Regimental Aid Post during a bombardment.</div>
        <p>&ldquo;The Regimental Aid Post was set up in a collapsed German dugout 200 yards behind the frontline trench. Throughout the bombardment, casualties poured in in an unending stream. My duty as Battalion Medical Officer is not to perform operations, but to execute rapid triage: stop severe arterial haemorrhage with tourniquets, dress wounds with sterile gauze, inject antitetanic serum, and administer morphine.&rdquo;</p>
      </div>
    </div>

    <div class="md-answer md-answer-p65">
      <p><b>Source A</b> is very useful for showing the extreme physical strain on stretcher bearers at the start of the chain of evacuation. The August 1917 photograph shows <b>seven mud-caked bearers wading knee-deep across churned ground at Passchendaele</b> to carry one wounded soldier in the open. From my own knowledge, battalions had only <b>16 stretcher bearers working in four-man squads</b>, so waterlogged craters required extra haulers and turned short carries into six-hour ordeals that risked fatal shock and wound sepsis. Taken by official War Photographer <b>John Warwick Brooke under military censorship</b> to reassure the public back home, it avoids graphic injuries yet captures genuine Passchendaele mud, though its wet Flanders setting reflects extreme conditions rather than drier chalk sectors such as Arras where carries were far easier.</p>
      <p><b>Source B</b> is equally useful for explaining the exact clinical role and limits of a Regimental Aid Post. Captain Dunn records working <b>200 yards behind the frontline trench in a collapsed dugout</b>, carrying out rapid triage with tourniquets, sterile gauze, anti-tetanus serum, and morphine instead of surgery. This matches my knowledge that poorly lit, dirty RAPs lacked running water and could only stabilise casualties before transferring urgent cases to Advanced Dressing Stations and <b>Casualty Clearing Stations seven to twelve miles back</b>. Written in Dunn&rsquo;s <b>private wartime diary rather than for propaganda</b>, it offers candid and technically accurate medical detail, though as the record of one battalion medical officer in 1916 it reflects conditions on his own sector rather than every battle across the Western Front.</p>
    </div>

    <div class="md-why md-why-p65">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3 &middot; ALL 3 AO3 STRANDS)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Evaluated separately (NO comparison):</b> Two balanced paragraphs judge Source A and Source B on their own merits &mdash; zero wasted lines saying which is &ldquo;more useful&rdquo;.</div>
        <div><b>2. Content tied to specific context:</b> Quotes/details link straight to real facts (16 bearers per battalion, 6-hour carries, RAPs lacking running water, CCS 7&ndash;12 miles back).</div>
        <div><b>3. Purposeful Provenance (NOP):</b> Uses censorship, private diary vs public propaganda, and sector typicality (Passchendaele mud vs Arras chalk) to judge <i>how</i> usefulness is affected.</div>
        <div><b>4. Zero omissions-bashing:</b> Never says &ldquo;it doesn&rsquo;t show ambulance trains so it&rsquo;s useless&rdquo; &mdash; judges the positive evidential weight of what <i>is</i> inside each source.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Saying &ldquo;Source A is propaganda so it is biased and useless&rdquo; or penalising Source B for not mentioning ambulance trains caps you at <b>Level 1 (1&ndash;2/8)</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderModelsPage66({ meta, pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page" data-page="${pageNo}" data-kind="models-secB-q3-q4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (3 of 4)</div>
      <div class="mini-right">Section B &middot; Q3 &amp; Q4</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Paper 1 Section B: Q3 Similarity &amp; Q4 Explain Why</h1>
      <p>Notice how Q3 finishes crisply in one paragraph, while Q4 sticks strictly to causation across three distinct aspects with zero wasted conclusion.</p>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3</span><span class="md-btitle">Explain One Similarity or Difference</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain one way in which responses to the <b>Black Death (1348&ndash;49)</b> were similar to responses to the <b>Great Plague of London (1665)</b>. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p66">
        <p>One way in which responses were similar was the widespread reliance on <b>quarantine and social isolation</b>. During the <b>1348 Black Death</b>, local authorities shut incoming travellers outside town walls, and families isolated inside their homes. Similarly, during the <b>1665 Great Plague</b>, the Lord Mayor of London enforced household quarantine, locking infected families inside their houses and painting red crosses on doors. Therefore, in both epidemics, isolating the sick from the healthy remained the primary public strategy to halt contagion.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>One crisp, explained comparison:</b> Names quarantine immediately and supports <i>both</i> 1348 and 1665 with concrete historical action &mdash; stop at 6 minutes.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Giving concrete detail from only 1348 or only 1665 caps you at <b>1&ndash;2/4</b>. Both eras must carry named facts.
      </div>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q4</span><span class="md-btitle">Explain Why&hellip; (Causation Only &middot; 3 Aspects)</span></div>
        <span class="ex-marks">12 marks &middot; 18 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain why surgery became significantly safer in the period <b>c1800&ndash;c1900</b>. <span>[12 marks]</span></div>
      <div class="md-stim md-stim-lg">You may use the following in your answer: &bull; James Simpson&rsquo;s discovery of chloroform (1847) &bull; Joseph Lister&rsquo;s use of carbolic acid (1865) &mdash; <i>You must also use information of your own.</i></div>
      <div class="md-answer md-answer-p66">
        <p>One major reason surgery became significantly safer in the period c1800&ndash;c1900 was the <b>conquest of operative pain and shock through anaesthetics, especially chloroform in 1847</b>. Before 1846, unanaesthetised patients suffered agonising pain and fatal surgical shock while surgeons like Robert Liston amputated legs in under thirty seconds. After ether in 1846 irritated lungs and caught fire easily, Edinburgh professor James Young Simpson discovered smoother chloroform in 1847, and Queen Victoria&rsquo;s endorsement with Dr John Snow in 1853 overcame religious and safety doubts, allowing calm, unhurried operations even though unwashed hands initially triggered a deadly &lsquo;Black Period&rsquo; of sepsis from 1847 to 1865. <b>Therefore, surgery became significantly safer because chloroform removed lethal pain and shock.</b></p>
        <p>Furthermore, surgery became significantly safer through <b>Joseph Lister&rsquo;s introduction of carbolic acid antisepsis in 1865</b>. Reading Louis Pasteur&rsquo;s 1861 Germ Theory, Lister realised airborne microbes, not miasma, caused hospital gangrene and pyaemia, which killed up to half of surgical patients. At Glasgow Royal Infirmary, Lister wrapped eleven-year-old Jamie Greenlees&rsquo;s open broken leg in carbolic-soaked lint, soaked steel instruments in carbolic solution, and misted theatres with carbolic spray, slashing his ward mortality from <b>46% down to 15% within three years</b>. <b>Consequently, surgery became significantly safer because chemical antisepsis killed deadly wound bacteria.</b></p>
        <p>Finally, surgery became routinely safe by 1900 through the <b>shift from harsh antiseptics to germ-free aseptic operating theatres</b>. Because carbolic spray cracked surgeons&rsquo; hands and stung lungs, pioneers from the late 1880s excluded all microbes beforehand by sterilising steel knives in 140&deg;C steam sterilisers and equipping scrubbed teams with sterile rubber gloves, face masks, and white gowns. <b>As a result, surgery became significantly safer between 1800 and 1900 because aseptic hygiene prevented infection from entering wounds.</b></p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 12/12 (LEVEL 4)</div>
        <ul>
          <li><b>3 distinct aspects separated cleanly:</b> Anaesthetics (chloroform), Antisepsis (Lister), and Aseptic surgery (own-knowledge 3rd aspect).</li>
          <li><b>Pure causation, ZERO wasted conclusion:</b> Every paragraph ends with an explicit causal link straight back to why surgery became safer.</li>
          <li><b>Natural Year 11 prose:</b> Precise dates, names, and figures (1847, 1853, 1865, 46% to 15%, 140&deg;C) with zero parenthetical clutter.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Covering only the two bullet points without a 3rd aspect caps you at <b>8/12</b>; ranking causes in a conclusion earns <b>0 marks</b>.
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderModelsPage67({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page" data-page="${pageNo}" data-kind="models-secB-q5-q6">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Grade 9 Worked Model Answers (4 of 4)</div>
      <div class="mini-right">Section B &middot; Q5 or Q6 (+4 SPaG)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Paper 1 Section B: Q5 or Q6 Evaluative Essay (+4 SPaG)</h1>
      <p>The highest-value question on Paper 1 (20 marks total). Notice how one clear yardstick runs from opening line through verdict.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q5 OR Q6</span><span class="md-btitle">Evaluative Judgement Essay &mdash; Pick ONE Only</span></div>
      <span class="ex-marks">16 marks + 4 SPaG &middot; 30 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2mm;">&lsquo;The work of Snow was the main reason for improvements in public health in the period c1700&ndash;c1900.&rsquo; How far do you agree? Explain your answer. <span>[16 marks + 4 marks SPaG]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:3.2mm;">You may use the following in your answer: &bull; Edwin Chadwick&rsquo;s 1842 Report &bull; The Public Health Act (1875) &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67 md-answer-p67-solo">
      <p><span class="md-tag-inline">INTRO + CRITERIA</span> I disagree that John Snow was the main reason public health improved between c1700 and c1900 when judged by <b>nationwide, compulsory enforcement</b>. Snow supplied vital proof in 1854 that cholera was waterborne, yet lasting national change required political panic in 1858, democratic pressure in 1867, Germ Theory, and compulsory law in 1875.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; AGREE</span> On the one hand, <b>John Snow&rsquo;s 1854 Soho study</b> proved dirty water, not miasma, spread cholera. After Chadwick&rsquo;s 1842 report, Parliament&rsquo;s permissive 1848 Public Health Act stalled because <i>laissez-faire</i> ratepayers resisted taxes. Snow mapped deaths around the Broad Street pump, noted brewery workers drinking beer stayed well, and had the handle removed on 8 September. Comparing water companies showed polluted Thames water caused eight times more deaths. <b>Snow proved clean water mattered, yet local proof lacked nationwide enforcement.</b></p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; AGAINST</span> On the other hand, <b>political self-interest during the 1858 Great Stink</b> broke Westminster&rsquo;s deadlock while doctors clung to miasma. When summer heat baked sewage in the Thames, MPs hung chloride-of-lime curtains and rushed &pound;3 million through in eighteen days. Joseph Bazalgette built 82 miles of intercepting sewers and over 1,000 miles of street sewers between 1859 and 1865, ending London cholera after 1866. <b>Political panic and engineering achieved far wider practical change in London than Snow&rsquo;s evidence alone.</b></p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; AGAINST</span> Finally, nationwide reform required <b>working-class voting power and Germ Theory ending <i>laissez-faire</i></b>. The 1867 Reform Act enfranchised urban working-class men, pressuring politicians to tackle slums, while Pasteur&rsquo;s 1861 Germ Theory and Koch&rsquo;s 1883 isolation of cholera proved waterborne bacteria caused illness. Disraeli&rsquo;s compulsory 1875 Public Health Act forced every council in England and Wales to provide sewers, clean piped water, street lighting, and Medical Officers of Health. <b>Democracy and binding law turned theory into permanent nationwide reform.</b></p>
      <p><span class="md-tag-inline">VERDICT</span> In conclusion, I disagree that Snow was the main driver. His 1854 research supplied the crucial clue about dirty water, yet nationwide change waited for the 1858 Great Stink, the 1867 franchise, Germ Theory, and the compulsory 1875 Public Health Act.</p>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 16/16 + 4/4 SPaG (LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. 3 distinct aspects across both sides:</b> Snow/Chadwick context (for), Great Stink &amp; Bazalgette (against), 1867 franchise/Germ Theory/1875 Act (against) &mdash; avoids the 11/16 cap.</div>
        <div><b>2. Sustained criterion throughout:</b> Intro, every body paragraph, and conclusion weigh factors against <i>nationwide, compulsory enforcement</i> rather than sitting on the fence.</div>
        <div><b>3. Strictly British scope &amp; exact strand:</b> Focuses squarely on public health prevention in England and Wales (c1700&ndash;c1900) without drifting into unrelated cures.</div>
        <div><b>4. +4 SPaG security:</b> Accurate spelling, punctuation, paragraphing, and specialist terminology (<i>laissez-faire, miasma, permissive, compulsory, cholera, franchise</i>).</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Covering only 2 aspects caps your essay at max <b>11/16</b>, and concluding &ldquo;I somewhat agree with both sides&rdquo; without explicit criteria stalls at <b>Level 2/3</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Grade 9 Worked Model Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticePaperSecA({ meta, practiceSourceAUri, pageNo, totalPages }) {
  return `
  <section class="page verso info-page practice-page" data-page="${pageNo}" data-kind="practice-secA">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Exam-Style Practice Paper 1</div>
      <div class="mini-right">1HI0/11-Style &middot; Section A</div>
    </header>

    <div class="pr-banner">
      <div class="pr-b-left">
        <div class="pr-kicker">UNSEEN EXAM-STYLE PRACTICE PAPER 1 &middot; ${esc(meta.specCode)}</div>
        <h1>Medicine in Britain &amp; The Western Front</h1>
        <p>Write your answers on separate lined A4 paper before turning to pages 70&ndash;75 for the Grade 9 worked answers.</p>
      </div>
      <div class="pr-b-stats">
        <b>52 Marks</b>
        <span>1 hr 20 mins</span>
        <span>2026+ Format</span>
      </div>
    </div>

    <div class="pr-sec-bar">
      <span>SECTION A: The British sector of the Western Front, 1914&ndash;18</span>
      <span>16 marks &middot; Recommended time: 25 mins</span>
    </div>

    <div class="pr-sources-h">Sources for use with Question 2</div>
    <div class="md-sources-pair pr-sources-pair">
      <div class="md-source-box md-src-photo pr-src-box">
        <div class="md-src-prov"><b>Source A:</b> A British official photograph taken near Ovillers during the Battle of the Somme in July 1916. It was taken by official War Office photographer Lieutenant John Warwick Brooke and shows two British Machine Gun Corps soldiers wearing PH anti-gas helmets while operating a Vickers machine gun.</div>
        <img src="${practiceSourceAUri}" alt="Two British Machine Gun Corps soldiers wearing PH anti-gas helmets operating a Vickers machine gun near Ovillers, July 1916">
      </div>
      <div class="md-source-box pr-src-text-box">
        <div class="md-src-prov"><b>Source B:</b> From an account by a Royal Army Medical Corps medical officer describing the first German chlorine gas attack at the Second Battle of Ypres on 22 April 1915. Here he is describing the casualties arriving at his dressing station and the improvised treatment given to them.</div>
        <p>&ldquo;At 5 p.m. a strange, greenish-yellow vapour was seen creeping toward the Allied trenches from the German lines near Langemarck. Within minutes, hundreds of French and Algerian soldiers staggered through our lines coughing violently, clutching their throats and tearing open their tunics in agony. Men collapsed on the roads in convulsions, their faces turning an ashen slate-blue as their lungs rapidly filled with fluid. We had no anti-gas respirators of any kind. Medical officers desperately ordered men to tie handkerchiefs or flannel soaked in urine or bicarbonate of soda solution across their mouths and noses to neutralise the gas, but dozens suffocated in our dressing stations before dawn.&rdquo;</p>
      </div>
    </div>

    <div class="pr-q-list">
      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">1 (a)</span>
          <span class="pr-qtxt">Describe one feature of the use of <b>mobile X-ray units</b> on the Western Front.</span>
          <span class="pr-qmk">[2]</span>
        </div>
        <div class="pr-q-row pr-q-sub">
          <span class="pr-qnum">1 (b)</span>
          <span class="pr-qtxt">Describe one feature of <b>trench fever</b> on the Western Front.</span>
          <span class="pr-qmk">[2]</span>
        </div>
        <div class="pr-q-total">(Total for Question 1 = 4 marks &middot; Recommended: 5 mins)</div>
      </div>

      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">2 (a)</span>
          <span class="pr-qtxt">Study Sources A and B. How useful are Sources A and B for an enquiry into <b>the effects of gas attacks and the methods used to protect soldiers against gas</b> on the Western Front?<br><i>Explain your answer, using Sources A and B and your knowledge of the historical context.</i></span>
          <span class="pr-qmk">[8]</span>
        </div>
        <div class="pr-q-total">(Recommended: 14 mins &mdash; evaluate Source A and Source B separately)</div>
      </div>

      <div class="pr-q-card">
        <div class="pr-q-row">
          <span class="pr-qnum">2 (b)</span>
          <span class="pr-qtxt">Study Source B. How could you follow up Source B to find out more about <b>the effects of gas attacks on British soldiers</b> on the Western Front?<br><i>In your answer, you must give the question you would ask and the type of source you could use. Copy and complete the 4 rows below on your lined paper:</i></span>
          <span class="pr-qmk">[4]</span>
        </div>
        <table class="pr-fu-mini">
          <tr><td><b>1.</b> Detail in Source B that I would follow up</td><td><b>2.</b> Question I would ask</td></tr>
          <tr><td><b>3.</b> What type of source I could use</td><td><b>4.</b> How this might help answer my question</td></tr>
        </table>
        <div class="pr-q-total">(Total for Question 2 = 12 marks &middot; Recommended for 2b: 6 mins)</div>
      </div>
    </div>

    <div class="pr-turn-note">
      <b>NEXT &rarr;</b> Continue directly to <b>Section B (Question 3, Question 4, and EITHER Question 5 OR Question 6)</b> on page 69.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticePaperSecB({ meta, pageNo, totalPages }) {
  return `
  <section class="page recto info-page practice-page" data-page="${pageNo}" data-kind="practice-secB">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Exam-Style Practice Paper 1</div>
      <div class="mini-right">1HI0/11-Style &middot; Section B</div>
    </header>

    <div class="pr-sec-bar" style="margin-top:0.5mm;">
      <span>SECTION B: Medicine in Britain, c1250&ndash;present</span>
      <span>36 marks (incl. 4 SPaG) &middot; Recommended time: 55 mins</span>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">3</span>
        <span class="pr-qtxt">Explain one way in which methods of <b>preventing disease</b> in the Medieval period, c1250&ndash;c1500, were <b>different</b> from methods of preventing disease in the period c1900&ndash;present.</span>
        <span class="pr-qmk">[4]</span>
      </div>
      <div class="pr-q-total">(Recommended: 6 mins &mdash; one explained difference backed by dated facts from both eras)</div>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">4</span>
        <span class="pr-qtxt">Explain why there was <b>little change in the treatment of disease</b> in the period c1500&ndash;c1700.</span>
        <span class="pr-qmk">[12]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul>
          <li>The Theory of the Four Humours</li>
          <li>The work of Andreas Vesalius and William Harvey</li>
        </ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Recommended: 18 mins &mdash; 3 separate causation paragraphs; no intro or conclusion needed)</div>
    </div>

    <div class="pr-choice-head">
      <b>Answer EITHER Question 5 OR Question 6.</b><br>
      <span>Spelling, punctuation, grammar and use of specialist terminology (SPaG) will be assessed in this question (4 marks).</span>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-either-lbl">EITHER</div>
      <div class="pr-q-row">
        <span class="pr-qnum">5</span>
        <span class="pr-qtxt">&lsquo;Edward Jenner&rsquo;s discovery of vaccination was the most significant turning point in the <b>prevention of disease</b> in the period c1700&ndash;c1900.&rsquo;<br>How far do you agree? Explain your answer.</span>
        <span class="pr-qmk">[16]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul>
          <li>Smallpox vaccination, 1796</li>
          <li>Louis Pasteur&rsquo;s Germ Theory, 1861</li>
        </ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Total for Question 5 = 16 marks + 4 SPaG = 20 marks &middot; Recommended: 30 mins)</div>
    </div>

    <div class="pr-or-divider"><span>OR</span></div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">6</span>
        <span class="pr-qtxt">&lsquo;The development of penicillin was the most significant breakthrough in the <b>treatment of disease</b> in the period c1900&ndash;present.&rsquo;<br>How far do you agree? Explain your answer.</span>
        <span class="pr-qmk">[16]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul>
          <li>Howard Florey and Ernst Chain</li>
          <li>Magic bullets</li>
        </ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Total for Question 6 = 16 marks + 4 SPaG = 20 marks &middot; Recommended: 30 mins)</div>
    </div>

    <div class="pr-score-wrap">
      <div class="pr-score-h">MY TIMED PAPER 1 SCORE RECORD <span>(Fill in after checking pages 70&ndash;75)</span></div>
      <table class="pr-score-tbl">
        <thead>
          <tr>
            <th>Q1(a)</th><th>Q1(b)</th><th>Q2(a)</th><th>Q2(b)</th><th>Q3</th><th>Q4</th><th>Q5 / Q6</th><th>SPaG</th><th>TOTAL</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>&nbsp;&nbsp;/ 2</td><td>&nbsp;&nbsp;/ 2</td><td>&nbsp;&nbsp;/ 8</td><td>&nbsp;&nbsp;/ 4</td><td>&nbsp;&nbsp;/ 4</td><td>&nbsp;&nbsp;/ 12</td><td>&nbsp;&nbsp;/ 16</td><td>&nbsp;&nbsp;/ 4</td><td><b>&nbsp;&nbsp;/ 52</b></td>
          </tr>
        </tbody>
      </table>
      <div class="pr-stop-line">
        <span><b>Time taken:</b> ______ mins</span>
        <span><b>Chosen essay:</b> <span class="chk-sq"></span> Q5 &nbsp; <span class="chk-sq"></span> Q6</span>
        <span><b>STOP &mdash; finish writing before turning to p. 70!</b></span>
      </div>
    </div>

    <div class="pr-planning-note">
      <b>Quick 3-Minute Check Before You Finish:</b> Re-read your chosen essay (Q5 or Q6) for capital letters, full stops, paragraph breaks, and exact spellings (<i>vaccination, penicillin, antiseptic, inoculation, miasma, laissez-faire, cholera</i>). Check your Q4 actually covers <b>three</b> separate causes &mdash; and remember Paper 1 has zero interpretation questions.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Practice Paper (${esc(meta.shortTitle)}) &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticeModelsPage70({ pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page models-p70" data-page="${pageNo}" data-kind="practice-models-1">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (1 of 5)</div>
      <div class="mini-right">Section A &middot; Q1 &amp; Q2(b)</div>
    </header>

    <div class="md-intro">
      <h1>Unseen Paper 1 Answers: Q1(a)&ndash;(b) &amp; Q2(b) Follow-Up</h1>
      <p>Calibrated, realistic full-mark Year 11 answers to Section A of your unseen paper on page 68. Short, sharp, and easy to repeat under exam pressure.</p>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q1(a) &amp; Q1(b)</span><span class="md-btitle">Describe One Feature (Points-Based)</span></div>
        <span class="ex-marks">4 marks (2 + 2m) &middot; 5 mins</span>
      </div>
      <div class="md-stem md-stem-lg">
        <b>1(a)</b> Describe one feature of the use of mobile X-ray units on the Western Front. <span>[2 marks]</span><br>
        <b>1(b)</b> Describe one feature of trench fever on the Western Front. <span>[2 marks]</span>
      </div>
      <div class="md-answer md-answer-p64">
        <p><b>1(a) [2/2]:</b> One feature of mobile X-ray units was that they were fitted into <b>motor vans</b>, which drove near Casualty Clearing Stations to locate deep shrapnel before surgery.</p>
        <p><b>1(b) [2/2]:</b> One feature of trench fever was that it was spread by <b>body lice</b>, which caused high temperatures, severe headaches, and aching shins lasting five days.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Fact, comma, supported fact (~25 words each):</b> One valid feature [1m] directly backed by linked Western Front detail [1m].</li>
          <li><b>Clean alternative credit:</b> For 1(a), fragile glass plates or slow exposure times also earn 2/2. For 1(b), relapsing fever or delousing stations also earn 2/2.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Calling trench fever a &ldquo;fighting injury&rdquo; or confusing mobile X-rays with fixed base-hospital wards loses the supporting detail mark.
      </div>
    </div>

    <div class="md-block md-block-padded">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q2(b)</span><span class="md-btitle">Source Follow-Up Enquiry (Source B &middot; 4 Linked Steps)</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Study Source B (page 68). How could you follow up Source B to find out more about <b>the effects of gas attacks on British soldiers</b> on the Western Front? <span>[4 marks]</span></div>
      <table class="md-fu-table md-fu-lg">
        <tbody>
          <tr>
            <td class="md-fu-lbl">1. Detail in Source B that I would follow up</td>
            <td class="md-fu-val">&ldquo;dozens suffocated in our dressing stations before dawn.&rdquo;</td>
          </tr>
          <tr>
            <td class="md-fu-lbl">2. Question I would ask</td>
            <td class="md-fu-val">How many British soldiers died from chlorine gas at dressing stations during the Second Battle of Ypres in April 1915?</td>
          </tr>
          <tr>
            <td class="md-fu-lbl">3. Type of source I could use</td>
            <td class="md-fu-val">Casualty Clearing Station and Field Ambulance admission records from April 1915.</td>
          </tr>
          <tr>
            <td class="md-fu-lbl">4. How this might help answer my question</td>
            <td class="md-fu-val">These records would show how many soldiers were treated for chlorine gas poisoning and how many died from it.</td>
          </tr>
        </tbody>
      </table>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>All 4 steps chain cleanly together:</b> Short quote from Source B &rarr; linked April 1915 death-rate question &rarr; one exact contemporary record &rarr; how that record answers Row 2.</li>
          <li><b>Realistic Year 11 archive:</b> &ldquo;Casualty Clearing Station and Field Ambulance admission records from April 1915&rdquo; is real, specific, and simple to recall.</li>
          <li><b>Matches the exact enquiry focus:</b> Asks specifically about <i>gas effects and deaths</i>, not general trench life or later 1918 gas masks.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Quoting the provenance line above Source B instead of content inside the extract, or writing vague &ldquo;army records&rdquo;, caps you at <b>1&ndash;2/4</b>.
      </div>
    </div>

    <div class="md-check-box">
      <b>QUICK SELF-CHECK &mdash; TICK IF YOU HIT ALL 4 STEPS:</b>
      <div class="md-check-row">
        <span><span class="chk-sq"></span> Q1(a) fact + linked detail</span>
        <span><span class="chk-sq"></span> Q1(b) fact + linked detail</span>
        <span><span class="chk-sq"></span> Q2(b) quote &rarr; question &rarr; 1 real record</span>
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticeModelsPage71({ pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page" data-page="${pageNo}" data-kind="practice-models-2">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (2 of 5)</div>
      <div class="mini-right">Section A &middot; Q2(a) Utility</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 1 Answers: Q2(a) Source Utility</h1>
      <p>Full 8/8 answer evaluating Sources A and B from page 68 independently &mdash; content, specific own knowledge, and purposeful NOP.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q2(a)</span><span class="md-btitle">Evaluating Source Utility (Sources A &amp; B Independently)</span></div>
      <span class="ex-marks">8 marks &middot; 14 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:3mm;">Study Sources A and B on page 68. How useful are Sources A and B for an enquiry into <b>the effects of gas attacks and the methods used to protect soldiers against gas</b> on the Western Front? <span>[8 marks]</span></div>

    <div class="md-answer md-answer-p71">
      <p><b>Source A</b> is very useful for showing British anti-gas protection in July 1916. It clearly shows <b>two Machine Gun Corps soldiers wearing flannel PH anti-gas helmets</b> with round glass eyepieces and breathing tubes while firing a Vickers gun near Ovillers. From my own knowledge, PH hoods were soaked in phenate and hexamine chemicals against chlorine and phosgene, replacing 1915 urine-soaked pads, before the <b>Small Box Respirator</b> arrived later in 1916. Taken by official War Office photographer <b>John Warwick Brooke</b> to keep up civilian morale back home, a third soldier stands casually without a mask behind them, proving the photograph was staged away from live gas. It hides combat panic and fogged eyepieces yet displays genuine frontline equipment.</p>
      <p><b>Source B</b> is equally useful for showing the effects of the first chlorine attack and April 1915 unpreparedness. The officer describes men <b>coughing violently, tearing at their throats, turning slate-blue, and suffocating</b> while medics improvised urine- or bicarbonate-soaked cloths. From my own knowledge, Germany released <b>160 tons of chlorine at Second Ypres on 22 April 1915</b>, and British troops had no official respirators issued until July 1915; later phosgene and blistering mustard gas proved even deadlier. Written by an <b>eyewitness RAMC medical officer</b> working directly at a busy dressing station rather than for propaganda, it gives candid clinical detail, though it reflects early 1915 chaos rather than later gas defences.</p>
    </div>

    <div class="md-why md-why-p65" style="margin-top:2.5mm;">
      <div class="md-why-h">WHY THIS SCORES 8/8 (LEVEL 3 &middot; ALL 3 AO3 STRANDS)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Evaluates A &amp; B separately:</b> Two balanced paragraphs with zero wasted comparison saying which source is &ldquo;better&rdquo; or &ldquo;more useful&rdquo;.</div>
        <div><b>2. Specific own knowledge woven in:</b> PH chemical soaking, Small Box Respirator, 160 tons of chlorine on 22 April 1915, July 1915 respirator issue, phosgene &amp; mustard gas.</div>
        <div><b>3. Clever visual provenance clue:</b> Spotting the bare-faced soldier behind the staged Vickers crew proves Brooke&rsquo;s official purpose shaped what the photo hides.</div>
        <div><b>4. Exact typicality judgement:</b> Notes Source B reflects <i>April 1915 unpreparedness</i>, not the whole war, without ever claiming &ldquo;it&rsquo;s useless because it misses 1917&rdquo;.</div>
      </div>
    </div>

    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Saying &ldquo;Source A is propaganda so it is unreliable&rdquo; or criticising Source B for not mentioning mustard gas caps you at <b>Level 1&ndash;2 (2&ndash;4/8)</b>.
    </div>

    <div class="md-compare-card">
      <div class="md-compare-h">QUICK DIAGNOSTIC: WHAT PUSHES A Q2(a) ANSWER FROM 5/8 TO 8/8?</div>
      <table class="md-diag-tbl">
        <thead>
          <tr><th>AO3 Strand</th><th>Mid-Tier (5/8 &middot; Level 2)</th><th>Top-Tier (8/8 &middot; Level 3)</th></tr>
        </thead>
        <tbody>
          <tr><td><b>Content</b></td><td>Copies a phrase or describes the photo broadly.</td><td>Picks exact clues tied directly to gas effects &amp; protection.</td></tr>
          <tr><td><b>Own Knowledge</b></td><td>Adds general facts about trenches or mud.</td><td>Confirms/challenges with exact dates &amp; kit (PH hood, Small Box Respirator, 22 April 1915).</td></tr>
          <tr><td><b>Provenance (NOP)</b></td><td>States &ldquo;it was written by a doctor so reliable&rdquo; or &ldquo;staged so biased&rdquo;.</td><td>Explains <i>how</i> purpose/date/staged framing shapes usefulness for this exact enquiry.</td></tr>
        </tbody>
      </table>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticeModelsPage72({ pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page" data-page="${pageNo}" data-kind="practice-models-3">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (3 of 5)</div>
      <div class="mini-right">Section B &middot; Q3 &amp; Q4</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 1 Answers: Q3 Difference &amp; Q4 Explain Why</h1>
      <p>Model answers to Section B Q3 and Q4 from page 69. Notice the tight one-paragraph comparison on Q3 and pure 3-aspect causation on Q4.</p>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q3</span><span class="md-btitle">Explain One Difference</span></div>
        <span class="ex-marks">4 marks &middot; 6 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain one way in which methods of <b>preventing disease</b> in the Medieval period, c1250&ndash;c1500, were <b>different</b> from methods of preventing disease in the period c1900&ndash;present. <span>[4 marks]</span></div>
      <div class="md-answer md-answer-p66">
        <p>One clear difference was that medieval prevention relied on <b>religion and unscientific miasma remedies</b>, whereas modern prevention relies on <b>scientific vaccines and government laws</b>. In c1250&ndash;c1500, people prayed, fasted, went on pilgrimages, and carried sweet herbs to stop the Black Death of 1348. In contrast, since 1900, the NHS has run mass vaccination programmes for polio and measles, and the government passed the 2007 indoor smoking ban to prevent lung cancer.</p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 4/4</div>
        <ul>
          <li><b>Clear difference stated immediately + both eras supported:</b> Pairs prayer/herbs in 1348 directly against mass vaccination and the 2007 smoking ban after 1900.</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Describing only medieval prevention or comparing <i>treatment</i> cures instead of <i>prevention</i> caps you at <b>1&ndash;2/4</b>.
      </div>
    </div>

    <div class="md-block md-block-padded md-block-p66">
      <div class="md-bhead">
        <div><span class="ex-qnum">Q4</span><span class="md-btitle">Explain Why&hellip; (Causation Only &middot; 3 Aspects)</span></div>
        <span class="ex-marks">12 marks &middot; 18 mins</span>
      </div>
      <div class="md-stem md-stem-lg">Explain why there was <b>little change in the treatment of disease</b> in the period c1500&ndash;c1700. <span>[12 marks]</span></div>
      <div class="md-stim md-stim-lg">You may use the following in your answer: &bull; The Theory of the Four Humours &bull; The work of Andreas Vesalius and William Harvey &mdash; <i>You must also use information of your own.</i></div>
      <div class="md-answer md-answer-p66">
        <p>One key reason there was little change in the treatment of disease between c1500 and c1700 was the <b>continuing belief in the Theory of the Four Humours</b>. Although physicians began reading newly printed books, university training still centred on Galen&rsquo;s idea of rebalancing blood, phlegm, yellow bile, and black bile. As a result, doctors kept prescribing bloodletting, purging, and herbal mixes throughout the period. Even when new remedies such as cinchona bark for fever or tobacco reached Britain from the Americas, doctors simply fitted them into humoral treatments rather than abandoning old ideas. <b>Therefore, there was little change in treatment because old humoral methods stayed firmly in place.</b></p>
        <p>A second reason was that the major breakthroughs of <b>Andreas Vesalius and William Harvey had little immediate effect on everyday cures</b>. Vesalius published <i>On the Fabric of the Human Body</i> in 1543, proving Galen had made anatomical mistakes about human bones and hearts, and William Harvey proved in 1628 that blood circulated continuously around the body. Yet knowing how organs looked or how blood flowed did not tell physicians how to cure fevers, infections, or plague. Consequently, patients during the 1665 Great Plague still received frogs, bleeding, and sweating rooms. <b>Therefore, there was little change in treatment because new anatomical knowledge did not produce practical cures.</b></p>
        <p>A third reason was the <b>lack of scientific knowledge about the true causes of disease</b>. Microscopes in the 1600s were still too weak to reveal bacteria, and Pasteur&rsquo;s Germ Theory did not arrive until 1861. Without knowing germs existed, physicians and ordinary people still blamed bad air, God&rsquo;s punishment, or witchcraft, while conservative doctors refused to drop familiar methods that patients expected. <b>Therefore, there was little change in treatment between c1500 and c1700 because nobody could target the real biological causes of illness.</b></p>
      </div>
      <div class="md-why md-why-lg">
        <div class="md-why-h">WHY THIS SCORES 12/12 (LEVEL 4)</div>
        <ul>
          <li><b>3 distinct aspects separated cleanly:</b> Four Humours continuity, Vesalius/Harvey&rsquo;s anatomical limit, and lack of Germ Theory/weak microscopes.</li>
          <li><b>Tight PEEL Bookend Links:</b> Every paragraph closes with an explicit &ldquo;Therefore, there was little change in treatment because&hellip;&rdquo; link &mdash; zero wasted intro or ranking conclusion.</li>
          <li><b>Authentic Year 11 prose:</b> Natural dates without brackets (1543, 1628, 1665, 1861) and exact Renaissance specifics (cinchona bark, tobacco, sweating rooms).</li>
        </ul>
      </div>
      <div class="md-cap-strip">
        <b>COMMON CAP TO AVOID:</b> Simply praising Vesalius and Harvey without linking them to why <i>bedside treatments stayed unchanged</i> misses the question focus and stalls at <b>Level 2</b>.
      </div>
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticeModelsPage73({ pageNo, totalPages }) {
  return `
  <section class="page recto info-page models-page" data-page="${pageNo}" data-kind="practice-models-4">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (4 of 5)</div>
      <div class="mini-right">Section B &middot; Q5 (+4 SPaG)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 1 Answers: Question 5 Essay (Disagree)</h1>
      <p>Full 16/16 + 4/4 SPaG answer to Q5 from page 69. Notice how one consistent yardstick drives the intro, every paragraph, and the final verdict.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q5</span><span class="md-btitle">Evaluative Judgement Essay &mdash; Prevention c1700&ndash;c1900</span></div>
      <span class="ex-marks">16 marks + 4 SPaG &middot; 30 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2mm;">&lsquo;Edward Jenner&rsquo;s discovery of vaccination was the most significant turning point in the <b>prevention of disease</b> in the period c1700&ndash;c1900.&rsquo; How far do you agree? Explain your answer. <span>[16 + 4 SPaG]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:3mm;">You may use the following in your answer: &bull; Smallpox vaccination, 1796 &bull; Louis Pasteur&rsquo;s Germ Theory, 1861 &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67 md-answer-p73">
      <p><span class="md-tag-inline">INTRO + CRITERIA</span> I disagree that Jenner&rsquo;s discovery was the most significant turning point in preventing disease between c1700 and c1900 when judged by <b>preventing a wide range of deadly diseases nationwide</b>. Jenner transformed smallpox prevention, yet Pasteur&rsquo;s Germ Theory and compulsory public health laws prevented far more diseases.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; AGREE</span> On the one hand, <b>Jenner&rsquo;s 1796 smallpox vaccination</b> was far safer than inoculation, which risked fatal outbreaks from live pus. Using harmless cowpox on James Phipps gave lasting immunity. Parliament made vaccination free for infants in 1840, compulsory in 1853, and strictly enforced fines from 1871, sharply cutting smallpox deaths. <b>Yet judged by preventing many diseases, Jenner stopped smallpox alone</b>; the Royal Society was initially sceptical, he could not explain why cowpox worked, and organised anti-vaccination leagues slowed uptake for decades.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; AGAINST</span> On the other hand, <b>Louis Pasteur&rsquo;s 1861 Germ Theory</b> turned prevention into repeatable science. Proving germs caused decay instead of spontaneous generation overturned miasma theory. Building on Pasteur, Robert Koch isolated anthrax in 1876, tuberculosis in 1882, and cholera in 1883, while Pasteur produced vaccines for chicken cholera, anthrax, and rabies. <b>By the yardstick of preventing multiple deadly diseases, Germ Theory mattered more than Jenner</b> because it unlocked the real cause of infectious illness.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; AGAINST</span> Finally, <b>compulsory government public health reform</b> brought daily prevention to millions in industrial towns. After John Snow linked 1854 Soho cholera to polluted water and the 1858 Great Stink prompted Bazalgette&rsquo;s London sewers, the 1867 Reform Act gave working-class men the vote and ended <i>laissez-faire</i>. The compulsory 1875 Public Health Act forced every council in England and Wales to provide sewers, clean piped water, street lighting, food inspections, and Medical Officers of Health, helping stop repeated cholera epidemics as well as typhoid and typhus. <b>Compulsory law therefore delivered wider nationwide prevention than Jenner&rsquo;s single vaccine.</b></p>
      <p><span class="md-tag-inline">VERDICT</span> In conclusion, I disagree that Jenner was the most significant turning point. His 1796 vaccine pioneered smallpox immunisation, but Germ Theory unlocked prevention for many killers and the 1875 Public Health Act protected whole populations every day.</p>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 16/16 + 4/4 SPaG (LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Balanced 3-aspect structure:</b> Jenner (1796&ndash;1871), Pasteur &amp; Koch&rsquo;s Germ Theory (1861&ndash;83), and government public health reform (1854&ndash;75).</div>
        <div><b>2. Clear, sustained yardstick:</b> Weighs every paragraph against <i>preventing a wide range of deadly diseases across the whole population</i>.</div>
        <div><b>3. Strictly prevention-focused:</b> Never drifts into unrelated surgery (chloroform/Lister) or 20th-century penicillin &mdash; stays locked inside c1700&ndash;c1900 prevention.</div>
        <div><b>4. +4 SPaG security:</b> Accurate punctuation, clear paragraphs, and specialist vocabulary (<i>inoculation, immunity, spontaneous generation, laissez-faire, typhoid</i>).</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Writing about chloroform or Lister on a <i>prevention</i> question loses relevance, and covering fewer than 3 aspects caps your essay at <b>11/16</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticeModelsPage74({ pageNo, totalPages }) {
  return `
  <section class="page verso info-page models-page" data-page="${pageNo}" data-kind="practice-models-5">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Practice Paper Grade 9 Answers (5 of 5)</div>
      <div class="mini-right">Section B &middot; Q6 (+4 SPaG)</div>
    </header>

    <div class="md-intro" style="margin-bottom:2.2mm;">
      <h1>Unseen Paper 1 Answers: Question 6 Essay (Agree)</h1>
      <p>Full 16/16 + 4/4 SPaG answer to Q6 from page 69 &mdash; demonstrating a confident <b>&ldquo;I agree&rdquo;</b> judgement alongside balanced alternatives.</p>
    </div>

    <div class="md-bhead md-bhead-top">
      <div><span class="ex-qnum">Q6</span><span class="md-btitle">Evaluative Judgement Essay &mdash; Treatment c1900&ndash;present</span></div>
      <span class="ex-marks">16 marks + 4 SPaG &middot; 30 mins</span>
    </div>
    <div class="md-stem md-stem-lg" style="margin-bottom:2mm;">&lsquo;The development of penicillin was the most significant breakthrough in the <b>treatment of disease</b> in the period c1900&ndash;present.&rsquo; How far do you agree? Explain your answer. <span>[16 + 4 SPaG]</span></div>
    <div class="md-stim md-stim-lg" style="margin-bottom:3mm;">You may use the following in your answer: &bull; Howard Florey and Ernst Chain &bull; Magic bullets &mdash; <i>You must also use information of your own.</i></div>

    <div class="md-answer md-answer-p67">
      <p><span class="md-tag-inline">INTRO + CRITERIA</span> I strongly agree that the development of penicillin was the most significant breakthrough in treating disease between c1900 and the present when judged by the criterion of <b>launching safe, mass-produced cures for previously fatal infections</b>. Earlier magic bullets opened the door and the NHS plus high-tech hospital care expanded access and cancer treatment, yet penicillin transformed survival rates worldwide almost overnight.</p>
      <p><span class="md-tag-inline">ASPECT 1 &middot; AGREE</span> Firstly, <b>penicillin became the world&rsquo;s first safe, mass-produced antibiotic</b>. Although Alexander Fleming noticed <i>Penicillium</i> mould killing bacteria in 1928, he lacked funding and expertise to purify it. In 1939 Howard Florey and Ernst Chain at Oxford extracted enough pure penicillin to test on mice and then dying policeman Albert Alexander in 1941. Crucial United States government backing during the Second World War enabled deep-tank factory production, delivering 2.3 million doses in time for D-Day in June 1944. <b>By launching safe mass-produced cures for septic wounds, pneumonia, and meningitis, penicillin turned routine killers into treatable illnesses</b> and inspired generations of later antibiotics.</p>
      <p><span class="md-tag-inline">ASPECT 2 &middot; AGAINST</span> On the other hand, <b>chemical magic bullets proved earlier that targeted drugs could destroy microbes inside the body</b>. In 1909 Paul Ehrlich tested 606 arsenic compounds to create Salvarsan 606 against syphilis, and in 1932 Gerhard Domagk developed Prontosil to fight deadly blood poisoning. These discoveries clearly established the idea of chemical treatment before penicillin reached hospitals. <b>However, measured against safe, wide-ranging cures, early magic bullets were far more limited</b>: Salvarsan 606 was toxic and painful, and Prontosil worked only on narrow bacterial strains rather than transforming frontline warfare and everyday surgery.</p>
      <p><span class="md-tag-inline">ASPECT 3 &middot; AGAINST</span> Finally, <b>the creation of the NHS in 1948 and modern high-tech hospital treatments</b> dramatically widened what medicine could treat. Under Aneurin Bevan, free universal hospitals gave ordinary British families access to operations and medicines without paying fees, while radiotherapy, chemotherapy, keyhole surgery, organ transplants, and targeted cancer drugs tackled heart disease and lung cancer. <b>Yet even NHS hospitals relied heavily on penicillin and antibiotics</b> to prevent lethal post-operative infections during transplants and major surgery, showing how foundational penicillin remained.</p>
      <p><span class="md-tag-inline">VERDICT</span> In conclusion, I agree that penicillin was the most significant treatment breakthrough since 1900. Magic bullets proved targeted drugs could work and the NHS made advanced cancer and surgical care free for everyone, yet penicillin launched the antibiotic revolution that saved millions directly and made modern hospital surgery safe.</p>
    </div>

    <div class="md-why md-why-p67">
      <div class="md-why-h">WHY THIS SCORES 16/16 + 4/4 SPaG (LEVEL 4)</div>
      <div class="md-why-grid md-why-grid-lg">
        <div><b>1. Strong &ldquo;Agree&rdquo; line with real balance:</b> Shows pupils they can argue <i>for</i> the statement confidently so long as alternative aspects are properly weighed.</div>
        <div><b>2. 3 distinct treatment aspects:</b> Penicillin (1928&ndash;44), Magic bullets (1909 &amp; 1932), and NHS/high-tech hospital care (1948&ndash;present).</div>
        <div><b>3. Clear British &amp; thematic precision:</b> Focuses strictly on <i>treatment</i> after 1900 (no drifting into 1875 public health or 19th-century chloroform).</div>
        <div><b>4. +4 SPaG security:</b> Exact spelling of specialist terms (<i>antibiotic, Penicillium, meningitis, syphilis, radiotherapy, chemotherapy</i>) and tight paragraph links.</div>
      </div>
    </div>
    <div class="md-cap-strip md-cap-standalone">
      <b>COMMON CAP TO AVOID:</b> Writing a whole story about Fleming alone without Florey, Chain, US WWII funding, magic bullets, or NHS/modern care caps you at <b>Level 2&ndash;3</b>.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Practice Paper Grade 9 Answers &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderPracticeSelfMarkPage({ meta, pageNo, totalPages }) {
  const rows = [
    ['Q1(a)', '/ 2', '1 valid feature of mobile X-ray units [1m] + linked Western Front detail [1m].', 'KT 5.5 (pp. 54–55)'],
    ['Q1(b)', '/ 2', '1 valid feature of trench fever [1m] + linked Western Front detail [1m].', 'KT 5.2 (pp. 48–49)'],
    ['Q2(a)', '/ 8', 'Source A & B evaluated separately: content + exact gas own knowledge + NOP.', 'KT 5.3 & 5.7 (pp. 50–51, 58–59)'],
    ['Q2(b)', '/ 4', 'Short quote &rarr; linked gas question &rarr; 1 real record &rarr; how it answers Row 2.', 'KT 5.7 (pp. 58–59)'],
    ['Q3', '/ 4', '1 clear difference in prevention with dated facts from c1250–1500 &amp; c1900+.', 'KT 1.5 & 4.5 (pp. 14–15, 44–45)'],
    ['Q4', '/ 12', '3 separate causes of slow change in c1500–1700 treatment + wrap-up links.', 'KT 2.1–2.5 (pp. 16–25)'],
    ['Q5 / Q6', '/ 16', 'Intro + yardstick + 3 distinct aspects + weighed verdict (strictly on strand).', 'KT 3.1–3.5 or 4.3–4.5 (pp. 26–45)'],
    ['SPaG', '/ 4', 'Accurate capitals, punctuation, paragraphing &amp; specialist history terms.', 'Glossary (p. 63)'],
  ];

  return `
  <section class="page recto info-page selfmark-page" data-page="${pageNo}" data-kind="practice-selfmark">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Unseen Paper 1 Self-Marking Guide</div>
      <div class="mini-right">${esc(meta.shortTitle)}</div>
    </header>

    <div class="htu-head" style="margin-bottom:2.8mm;">
      <h1>Self-Mark Your Practice Paper &amp; Target Weak Spreads</h1>
      <p>Be honest with a green pen &mdash; compare your lined-paper script against pages 70&ndash;74, record each mark below, and jump straight back to any spread where you dropped marks.</p>
    </div>

    <table class="sm-table">
      <thead>
        <tr>
          <th class="sm-q">Q</th>
          <th class="sm-mk">Mark</th>
          <th class="sm-crit">Full-Mark Check (Tick If Hit!)</th>
          <th class="sm-go">Spread to Re-Blurt</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            ([q, mk, crit, go]) => `
          <tr>
            <td class="sm-q"><b>${esc(q)}</b></td>
            <td class="sm-mk">___ ${esc(mk)}</td>
            <td class="sm-crit"><span class="chk-sq" style="margin-right:1.6mm;"></span>${crit}</td>
            <td class="sm-go">${esc(go)}</td>
          </tr>`,
          )
          .join('')}
        <tr class="sm-total-row">
          <td class="sm-q"><b>TOTAL</b></td>
          <td class="sm-mk"><b>___ / 52</b></td>
          <td colspan="2" class="sm-crit"><b>Use the individual question marks above &mdash; not your total alone &mdash; to pick your Top 3 Action Fixes.</b></td>
        </tr>
      </tbody>
    </table>

    <div class="sm-bench-strip">
      <b>Official Benchmark Reference:</b> Pearson Edexcel notional Paper 11 boundaries shift slightly each summer (for reference, June 2024&ndash;25 were <b>Grade 4: 30&ndash;33</b> &middot; <b>Grade 7: 40&ndash;42</b> &middot; <b>Grade 9: 44&ndash;46</b> out of 52). Never guess why you got a score &mdash; use your question marks above to see exactly where marks dropped.
    </div>

    <div class="sm-feedback-qr">
      <div class="sm-qr-box">${qrSvg(meta.mockReviewUrl)}</div>
      <div class="sm-qr-txt">
        <div class="cp-qr-kicker">FREE DIGITAL TOOL &middot; ZERO LOGINS &middot; 100% PRIVATE IN YOUR BROWSER</div>
        <h3>Get Tailored Question Feedback &amp; a Personalised Revision Plan</h3>
        <p>Scan this QR code to open HistoryStep&rsquo;s free <b>Mock Review Studio</b> with <b>all 7 questions from pages 68&ndash;69 pre-loaded</b>. Simply enter your marks from the table above (picking Q5 or Q6) for tailored feedback and a bespoke revision plan &mdash; zero sign-up or data upload.</p>
      </div>
    </div>

    <div class="sm-targets-wrap">
      <div class="sec-h">My Top 3 Exam-Day Fixes <span>Write specific actions, not &ldquo;revise more&rdquo;</span></div>
      <div class="sm-target-box">
        <div class="sm-t-lbl">FIX 1 &mdash; Biggest mark-drop topic or question type (plus page number to re-blurt):</div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
      <div class="sm-target-box">
        <div class="sm-t-lbl">FIX 2 &mdash; One technique habit I will lock in next time (e.g. NOP purpose, 3rd aspect, PEEL link):</div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
      <div class="sm-target-box">
        <div class="sm-t-lbl">FIX 3 &mdash; Three exact facts, dates, or spellings I missed &amp; will copy onto page 61:</div>
        <div class="line"></div>
        <div class="line"></div>
      </div>
    </div>

    <div class="sm-retest-strip">
      <b>WHEN TO RE-SIT:</b> Leave <b>7 days</b>, re-blurt the spreads listed in Fix 1 above, then cover pages 70&ndash;74 and re-write your two lowest-scoring questions under strict timed conditions.
    </div>

    <footer class="footer">
      <span>HistoryStep &middot; Independent Study Guide &middot; historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function renderBackInsidePage({ meta, pageNo, totalPages }) {
  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;
  const seriesHtml = meta.seriesOthers
    .map(
      (s) => `
      <div class="bi-series-card">
        <b>${esc(s.title)}</b>
        <span>${esc(s.meta)}</span>
      </div>`,
    )
    .join('');

  return `
  <section class="page verso info-page back-inside" data-page="${pageNo}" data-kind="back-inside">
    <header class="mini-bar">
      <div class="brand">HistoryStep &middot; Free Digital Companion &amp; Series</div>
      <div class="mini-right">historystep.co.uk</div>
    </header>

    <div class="bi-hero">
      <div class="bi-qr-box">${qrSvg(hubUrl)}</div>
      <div class="bi-hero-txt">
        <div class="cp-qr-kicker">INCLUDED FREE WITH THIS BOOK &middot; ZERO LOGINS</div>
        <h1>Unlock Your Free Audio &amp; Exam Practice Hub</h1>
        <p>Scan this QR code (or visit <b>historystep.co.uk/${esc(meta.slug)}</b>) for the full digital companion matched 1-to-1 with every page in this book:</p>
        <ul>
          <li><b>27 British Studio 1-Min Audio Recaps</b> &mdash; clear British narration for listening on the bus or revising calmly at home.</li>
          <li><b>Interactive Hide &amp; Blurt Mode</b> &mdash; test dates, names, and verdicts directly on your phone or laptop.</li>
          <li><b>Exam Practice Trainer &amp; Grade 9 Model Answers</b> &mdash; tariff-matched timers, self-checklists, and lower-band cap diagnosis.</li>
          <li><b>Full Printable Mock Papers &amp; Mark Schemes</b> &mdash; practise Paper 1 under authentic 1h 20m timing.</li>
        </ul>
      </div>
    </div>

    <div class="bi-series-wrap">
      <div class="sec-h">Also in the HistoryStep 1-Min Knowledge &amp; Blurt Series <span>Edexcel GCSE (9–1) History</span></div>
      <div class="bi-series-grid">${seriesHtml}</div>
    </div>

    <div class="bi-trust">
      <h3>Built by HistoryStep &mdash; Real Museum Archives, Zero AI Art</h3>
      <p>Every HistoryStep book and online lesson pairs calm, accessible typography with commercially cleared historical sources from museums and public archives worldwide. No gimmicks, no distracting ads, no pupil logins.</p>
    </div>

    <div class="bi-feedback">
      <b>Spotted a typo or want another exam-board unit?</b> Email <b>contact@historystep.co.uk</b> &mdash; every suggestion helps us improve future editions. Parents, tutors &amp; teachers can also download free sample spreads and whole-school resources at <b>historystep.co.uk/schools</b>.
    </div>

    <footer class="footer">
      <span>historystep.co.uk &middot; contact@historystep.co.uk</span>
      <span>Page ${pageNo} of ${totalPages}</span>
    </footer>
  </section>`;
}

function buildInteriorHtml({ data, meta, backMap, monoUri, sourceAUri, practiceSourceAUri }) {
  const n = data.lessons.length; // 27
  const totalPages = 5 + n * 2 + 17; // 76
  const totalFacts = n * 9;

  const pages = [
    renderTitlePage({ meta, monoUri, totalPages, lessonCount: n, totalFacts }),
    renderCopyrightPage({ meta, totalPages }),
    renderHowToUsePage({ meta, totalPages }),
    renderContentsPage({ data, meta, totalPages }),
    renderRoadmapPage({ meta, totalPages }),
  ];

  data.lessons.forEach((lesson, index) => {
    const key = lesson.id || lesson.lessonId;
    const backCols = backMap[key];
    if (!Array.isArray(backCols) || backCols.length !== 3) {
      throw new Error(`Missing or invalid 3-column card backs for ${key}`);
    }
    pages.push(renderKnowledgeLeftPage({ data, meta, lesson, backCols, index, totalPages }));
    pages.push(renderBlurtRightPage({ data, meta, lesson, index, totalPages }));
  });

  pages.push(renderBigPicturePage({ meta, pageNo: 60, totalPages }));
  pages.push(renderRetestPage({ meta, pageNo: 61, totalPages }));
  pages.push(renderExamTechniquePage({ meta, pageNo: 62, totalPages }));
  pages.push(renderCapsGlossaryPage({ meta, pageNo: 63, totalPages }));
  pages.push(renderModelsPage64({ meta, pageNo: 64, totalPages }));
  pages.push(renderModelsPage65({ meta, sourceAUri, pageNo: 65, totalPages }));
  pages.push(renderModelsPage66({ meta, pageNo: 66, totalPages }));
  pages.push(renderModelsPage67({ meta, pageNo: 67, totalPages }));
  pages.push(renderPracticePaperSecA({ meta, practiceSourceAUri, pageNo: 68, totalPages }));
  pages.push(renderPracticePaperSecB({ meta, pageNo: 69, totalPages }));
  pages.push(renderPracticeModelsPage70({ pageNo: 70, totalPages }));
  pages.push(renderPracticeModelsPage71({ pageNo: 71, totalPages }));
  pages.push(renderPracticeModelsPage72({ pageNo: 72, totalPages }));
  pages.push(renderPracticeModelsPage73({ pageNo: 73, totalPages }));
  pages.push(renderPracticeModelsPage74({ pageNo: 74, totalPages }));
  pages.push(renderPracticeSelfMarkPage({ meta, pageNo: 75, totalPages }));
  pages.push(renderBackInsidePage({ meta, pageNo: 76, totalPages }));

  const css = `
    ${fontFacesCss()}

    @page { size: 210mm 297mm; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #000000;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* STRICT MONOCHROME KDP INTERIOR — 14mm INSIDE GUTTER FOR GLUE BINDING */
    .page {
      width: 210mm;
      height: 297mm;
      position: relative;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-child { page-break-after: auto; break-after: auto; }
    .page.recto { padding: 10.5mm 11mm 10.5mm 14mm; }
    .page.verso { padding: 10.5mm 14mm 10.5mm 11mm; }

    /* Shared Mini-Bars & Footers */
    .top-bar, .mini-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 1.8mm;
      border-bottom: 1.5pt solid #000000;
      margin-bottom: 2.5mm;
      font-size: 7.4pt;
      flex-shrink: 0;
    }
    .brand {
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #000000;
    }
    .mini-right {
      font-weight: 700;
      color: #374151;
      font-size: 7.2pt;
    }
    .kt-pill {
      display: inline-block;
      margin-left: 2mm;
      padding: 0.5mm 2.2mm;
      border-radius: 99px;
      border: 0.9pt solid #000000;
      background: #000000;
      color: #ffffff;
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.05em;
    }
    .footer {
      margin-top: auto;
      padding-top: 1.8mm;
      border-top: 0.9pt solid #000000;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 6.9pt;
      font-weight: 600;
      color: #374151;
      flex-shrink: 0;
    }
    .sec-h {
      font-size: 7.6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: #000000;
      border-bottom: 1.1pt solid #000000;
      padding-bottom: 1.1mm;
      margin-bottom: 2.2mm;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .sec-h span {
      font-weight: 600;
      font-size: 6.9pt;
      text-transform: none;
      letter-spacing: 0;
      color: #4b5563;
    }

    /* Checkboxes */
    .chk-sq {
      display: inline-block;
      width: 3.1mm;
      height: 3.1mm;
      border: 0.9pt solid #000000;
      border-radius: 0.5mm;
      vertical-align: -0.5mm;
      background: #ffffff;
    }
    .meta-checks {
      display: flex;
      align-items: center;
      gap: 3.2mm;
      font-size: 6.9pt;
      font-weight: 700;
      color: #111827;
    }
    .chk-grp { display: inline-flex; align-items: center; gap: 1.1mm; }

    /* Shared Enquiry Header (Knowledge Left + Blurt Right) */
    .enquiry {
      display: grid;
      grid-template-columns: 1fr 18.5mm;
      gap: 3mm;
      align-items: center;
      border: 1.1pt solid #000000;
      border-radius: 1.8mm;
      padding: 2.1mm 2.8mm;
      margin-bottom: 2.6mm;
      flex-shrink: 0;
      background: #ffffff;
    }
    .eq-kicker {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #374151;
    }
    .eq-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 13.8pt;
      font-weight: 700;
      line-height: 1.12;
      margin: 0.5mm 0 0.7mm;
      color: #000000;
    }
    .routine-line {
      font-size: 6.7pt;
      font-weight: 600;
      color: #374151;
      border-top: 0.6pt dashed #6b7280;
      padding-top: 0.7mm;
    }
    .eq-qr-box { text-align: center; }
    .eq-qr {
      width: 13mm;
      height: 13mm;
      margin: 0 auto;
      padding: 0.4mm;
      border: 0.8pt solid #000000;
      background: #ffffff;
    }
    .eq-qr svg { width: 100%; height: 100%; display: block; }
    .eq-qr-lbl {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.03em;
      margin-top: 0.6mm;
      color: #000000;
      white-space: nowrap;
    }

    /* ============================================================
       PAGE 1: TITLE PAGE
       ============================================================ */
    .title-page { justify-content: space-between; }
    .tp-top-rule {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 2.5pt solid #000000;
      border-bottom: 1pt solid #000000;
      padding: 2.5mm 0;
      font-size: 8.5pt;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    .tp-series { letter-spacing: 0.12em; color: #374151; font-size: 7.6pt; }
    .tp-main { text-align: center; padding: 6mm 4mm 4mm; }
    .tp-eyebrow {
      font-size: 8.6pt;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #374151;
      margin-bottom: 4mm;
    }
    .tp-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 32pt;
      font-weight: 700;
      line-height: 1.08;
      color: #000000;
      margin-bottom: 3mm;
    }
    .tp-sub {
      font-size: 11.2pt;
      font-weight: 500;
      line-height: 1.38;
      color: #1f2937;
      max-width: 145mm;
      margin: 0 auto 4.5mm;
    }
    .tp-strap {
      display: inline-block;
      border: 1.2pt solid #000000;
      background: #111827;
      color: #ffffff;
      font-size: 8.2pt;
      font-weight: 800;
      letter-spacing: 0.1em;
      padding: 1.8mm 5.5mm;
      border-radius: 1mm;
      margin-bottom: 7mm;
    }
    .tp-plate { margin: 0 auto 7mm; max-width: 158mm; }
    .tp-frame {
      border: 1.2pt solid #000000;
      padding: 2mm;
      background: #f8fafc;
    }
    .tp-frame img { width: 100%; height: 96mm; object-fit: cover; display: block; }
    .tp-plate figcaption {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 7.5pt;
      color: #374151;
      margin-top: 2mm;
    }
    .tp-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4mm;
      max-width: 158mm;
      margin: 0 auto;
    }
    .tp-stat {
      border: 1.1pt solid #000000;
      padding: 3.2mm 2mm;
      background: #f3f4f6;
      border-radius: 1.2mm;
    }
    .tp-stat b {
      display: block;
      font-family: 'Lora', Georgia, serif;
      font-size: 16pt;
      font-weight: 700;
      color: #000000;
    }
    .tp-stat span {
      font-size: 7.2pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #374151;
    }
    .tp-owner {
      display: flex;
      gap: 6mm;
      border-top: 1pt solid #000000;
      padding-top: 4mm;
      margin: 0 2mm 3mm;
      font-size: 8.5pt;
      font-weight: 700;
    }
    .tp-field { display: flex; align-items: flex-end; gap: 2mm; flex: 1; }
    .tp-wide { flex: 1.8; }
    .tp-line { flex: 1; border-bottom: 0.9pt solid #000000; height: 4.5mm; }
    .tp-foot {
      display: flex;
      justify-content: space-between;
      border-top: 0.9pt solid #d1d5db;
      padding-top: 2mm;
      font-size: 7.2pt;
      font-weight: 600;
      color: #4b5563;
    }

    /* ============================================================
       PAGES 2–5: COPYRIGHT, HOW TO USE, CONTENTS, ROADMAP
       ============================================================ */
    .cp-body { display: flex; flex-direction: column; gap: 5.5mm; margin-top: 4mm; }
    .cp-block h2 {
      font-family: 'Lora', Georgia, serif;
      font-size: 12pt;
      margin-bottom: 2mm;
      border-bottom: 0.9pt solid #d1d5db;
      padding-bottom: 1mm;
    }
    .cp-block p { font-size: 8.9pt; line-height: 1.5; color: #1f2937; margin-bottom: 2.2mm; }
    .cp-block p:last-child { margin-bottom: 0; }
    .cp-box {
      border: 1.1pt solid #000000;
      border-radius: 1.5mm;
      padding: 4mm 4.5mm;
      background: #f8fafc;
    }
    .cp-box h2 { border-bottom-color: #000000; }
    .cp-qr-card {
      display: grid;
      grid-template-columns: 32mm 1fr;
      gap: 5mm;
      align-items: center;
      border: 1.4pt solid #000000;
      padding: 4.5mm;
      border-radius: 1.8mm;
      background: #ffffff;
    }
    .cp-qr-box { width: 32mm; height: 32mm; padding: 1.2mm; border: 0.9pt solid #000000; }
    .cp-qr-box svg { width: 100%; height: 100%; display: block; }
    .cp-qr-kicker {
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #374151;
      margin-bottom: 1mm;
    }
    .cp-qr-txt h3 { font-family: 'Lora', Georgia, serif; font-size: 12.5pt; margin-bottom: 1.8mm; }
    .cp-qr-txt p { font-size: 8.5pt; line-height: 1.45; color: #1f2937; }
    .cp-note {
      border-left: 3pt solid #000000;
      background: #f3f4f6;
      padding: 3mm 4mm;
      font-size: 8.3pt;
      line-height: 1.45;
    }

    /* How To Use */
    .htu-head { margin: 2mm 0 4.5mm; }
    .htu-head h1 { font-family: 'Lora', Georgia, serif; font-size: 20pt; line-height: 1.15; margin-bottom: 1.8mm; }
    .htu-head p { font-size: 9pt; line-height: 1.45; color: #1f2937; }
    .htu-steps { display: flex; flex-direction: column; gap: 3.2mm; margin-bottom: 4.5mm; }
    .htu-step {
      display: grid;
      grid-template-columns: 11mm 1fr;
      gap: 3.5mm;
      align-items: start;
      border: 1.1pt solid #000000;
      border-radius: 1.6mm;
      padding: 3.6mm 4mm;
      background: #ffffff;
    }
    .htu-num {
      width: 10mm;
      height: 10mm;
      border-radius: 50%;
      background: #000000;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Lora', Georgia, serif;
      font-size: 14pt;
      font-weight: 700;
    }
    .htu-step-body h3 { font-size: 10.2pt; font-weight: 800; margin-bottom: 1mm; }
    .htu-step-body p { font-size: 8.6pt; line-height: 1.45; color: #1f2937; }
    .honesty-bar {
      display: flex;
      align-items: center;
      gap: 4.5mm;
      border: 1pt dashed #000000;
      border-radius: 1.4mm;
      padding: 2.8mm 3.8mm;
      background: #f8fafc;
      font-size: 8pt;
      margin-bottom: 5mm;
    }
    .pen-dot {
      display: inline-block;
      width: 3mm;
      height: 3mm;
      border-radius: 50%;
      border: 1pt solid #000000;
      margin-right: 1.2mm;
      vertical-align: -0.4mm;
    }
    .dot-blk { background: #000000; }
    .dot-wht { background: #ffffff; }
    .honesty-note { margin-left: auto; font-style: italic; font-weight: 600; color: #374151; }
    .htu-ladder { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin-bottom: 5.5mm; }
    .htu-rung {
      border: 1pt solid #000000;
      border-radius: 1.4mm;
      padding: 3mm;
      background: #f8fafc;
    }
    .htu-day { font-size: 6.8pt; font-weight: 800; letter-spacing: 0.08em; color: #4b5563; margin-bottom: 1mm; }
    .htu-rung b { display: block; font-size: 9pt; margin-bottom: 1.2mm; }
    .htu-rung p { font-size: 7.7pt; line-height: 1.38; color: #1f2937; }
    .htu-tips {
      border: 1.1pt solid #000000;
      border-radius: 1.5mm;
      padding: 3.8mm 4.5mm;
      background: #ffffff;
    }
    .htu-tips h3 { font-family: 'Lora', Georgia, serif; font-size: 11pt; margin-bottom: 2mm; }
    .htu-tips ul { padding-left: 4.5mm; }
    .htu-tips li { font-size: 8.4pt; line-height: 1.48; margin-bottom: 1.5mm; color: #1f2937; }
    .htu-tips li:last-child { margin-bottom: 0; }

    /* Contents Table */
    .ct-head { margin: 1mm 0 2.6mm; }
    .ct-head h1 { font-family: 'Lora', Georgia, serif; font-size: 18pt; margin-bottom: 1mm; }
    .ct-head p { font-size: 8.2pt; color: #374151; }
    .ct-table { width: 100%; border-collapse: collapse; font-size: 7.8pt; }
    .ct-table th {
      text-align: left;
      font-size: 6.7pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 1.6mm 1.5mm;
      border-top: 1.2pt solid #000000;
      border-bottom: 1.2pt solid #000000;
      background: #f3f4f6;
    }
    .ct-table td {
      padding: 1.65mm 1.5mm;
      border-bottom: 0.5pt solid #d1d5db;
      vertical-align: middle;
    }
    .ct-table tr:nth-child(even) td { background: #f8fafc; }
    .ct-kt { width: 14mm; font-weight: 800; white-space: nowrap; }
    .ct-q { font-weight: 600; color: #111827; }
    .ct-pg { width: 20mm; text-align: right; font-weight: 700; white-space: nowrap; color: #374151; }
    .ct-chk { width: 9mm; text-align: center; }
    .ct-backmatter {
      margin-top: 3.8mm;
      border: 1.1pt solid #000000;
      border-radius: 1.4mm;
      padding: 2.8mm 3.4mm;
      background: #f3f4f6;
    }
    .ct-bm-title {
      font-size: 7pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 1.8mm;
    }
    .ct-bm-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.3mm 5mm;
      font-size: 7.8pt;
      color: #1f2937;
    }

    /* Roadmap */
    .rm-list { display: flex; flex-direction: column; gap: 2.8mm; margin-bottom: 4.5mm; }
    .rm-row {
      display: grid;
      grid-template-columns: 16mm 1fr;
      border: 1.1pt solid #000000;
      border-radius: 1.4mm;
      overflow: hidden;
    }
    .rm-id {
      background: #111827;
      color: #ffffff;
      font-family: 'Lora', Georgia, serif;
      font-size: 11pt;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .rm-content { padding: 2.6mm 3.2mm; background: #ffffff; }
    .rm-content h3 { font-size: 9.8pt; font-weight: 800; margin-bottom: 1.4mm; border-bottom: 0.6pt solid #d1d5db; padding-bottom: 0.9mm; }
    .rm-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }
    .rm-lbl { display: block; font-size: 6.5pt; font-weight: 800; letter-spacing: 0.08em; color: #4b5563; margin-bottom: 0.5mm; }
    .rm-cols p { font-size: 7.7pt; line-height: 1.36; color: #1f2937; }
    .rm-bottom-grid { display: grid; grid-template-columns: 1fr 1.15fr; gap: 3.5mm; }
    .rm-box { border: 1.1pt solid #000000; border-radius: 1.4mm; padding: 3mm 3.2mm; background: #f8fafc; }
    .rm-box-title {
      font-size: 7.1pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      border-bottom: 0.9pt solid #000000;
      padding-bottom: 1mm;
      margin-bottom: 2mm;
    }
    .rm-chip-list { display: flex; flex-direction: column; gap: 1.9mm; }
    .rm-item b { display: block; font-size: 7.8pt; color: #000000; }
    .rm-item span { font-size: 7.2pt; line-height: 1.32; color: #374151; }

    /* ============================================================
       LEFT PAGE (EVEN / VERSO): 1-MIN KNOWLEDGE & VERDICT SHEET
       ============================================================ */
    .ks-pillars {
      display: flex;
      flex-direction: column;
      gap: 2.8mm;
      flex: 1;
      min-height: 0;
    }
    .ks-pillar {
      flex: 1;
      display: flex;
      flex-direction: column;
      border: 1.05pt solid #000000;
      border-radius: 1.6mm;
      overflow: hidden;
      min-height: 0;
    }
    .ks-pillar.is-win { border-width: 1.4pt; }
    .ks-phead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2.5mm;
      padding: 1.7mm 2.6mm;
      background: #f3f4f6;
      border-bottom: 0.9pt solid #000000;
      flex-shrink: 0;
    }
    .ks-pillar.is-win .ks-phead {
      background: #111827;
      color: #ffffff;
    }
    .ks-phead-left {
      display: flex;
      align-items: center;
      gap: 1.6mm;
      min-width: 0;
      flex: 1;
    }
    .ks-num {
      width: 4.8mm;
      height: 4.8mm;
      border-radius: 50%;
      background: #000000;
      color: #ffffff;
      font-size: 7.2pt;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ks-pillar.is-win .ks-num { background: #ffffff; color: #000000; }
    .ks-tag {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 0.4mm 1.5mm;
      border: 0.7pt solid #000000;
      border-radius: 0.8mm;
      background: #ffffff;
      color: #000000;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .ks-ptitle {
      font-size: 9.2pt;
      font-weight: 800;
      line-height: 1.1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ks-win-pill {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 0.45mm 1.6mm;
      border-radius: 99px;
      background: #ffffff;
      color: #000000;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .ks-phead-role {
      font-size: 6.5pt;
      font-weight: 600;
      text-align: right;
      max-width: 68mm;
      line-height: 1.22;
      flex-shrink: 0;
    }
    .ks-role-lbl { font-weight: 800; letter-spacing: 0.03em; margin-right: 1mm; }

    .ks-cards {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2mm;
      padding: 2mm 2.2mm;
      background: #ffffff;
      min-height: 0;
    }
    .ks-card {
      border: 0.75pt solid #d1d5db;
      border-radius: 1.1mm;
      padding: 2.3mm 2.5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
      min-height: 0;
    }
    .ks-pillar.is-win .ks-card { border-color: #6b7280; }
    .ks-card-t {
      font-size: 8.5pt;
      font-weight: 800;
      line-height: 1.18;
      color: #000000;
      border-bottom: 0.7pt solid #e5e7eb;
      padding-bottom: 1.2mm;
      margin-bottom: 1.5mm;
    }
    .ks-card-d {
      font-size: 7.95pt;
      line-height: 1.38;
      color: #1f2937;
      flex: 1;
    }
    .ks-card-d strong { color: #000000; font-weight: 800; }
    .ks-card-l {
      margin-top: 1.8mm;
      padding: 1.5mm 1.9mm;
      background: #f3f4f6;
      border-left: 1.8pt solid #000000;
      font-size: 7.25pt;
      font-weight: 700;
      line-height: 1.26;
      color: #000000;
    }

    .ks-bottom {
      display: grid;
      grid-template-columns: 1.08fr 1fr;
      gap: 2.8mm;
      margin-top: 2.8mm;
      margin-bottom: 2.2mm;
      flex-shrink: 0;
    }
    .ks-verdict, .ks-gd {
      border: 1.1pt solid #000000;
      border-radius: 1.6mm;
      padding: 2.4mm 2.8mm;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
    }
    .ks-v-badge {
      display: inline-block;
      align-self: flex-start;
      background: #000000;
      color: #ffffff;
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 0.5mm 2mm;
      border-radius: 0.7mm;
      margin-bottom: 1.4mm;
    }
    .ks-v-head {
      font-family: 'Lora', Georgia, serif;
      font-size: 10.6pt;
      font-weight: 700;
      line-height: 1.18;
      color: #000000;
      margin-bottom: 0.8mm;
    }
    .ks-v-sub {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 7.7pt;
      color: #374151;
      margin-bottom: 1.8mm;
    }
    .ks-v-arg {
      margin-top: auto;
      padding-top: 1.6mm;
      border-top: 0.7pt dashed #6b7280;
      font-size: 7.3pt;
      line-height: 1.3;
      color: #1f2937;
    }
    .ks-arg-lbl { font-weight: 800; color: #000000; letter-spacing: 0.04em; margin-right: 1mm; }
    .ks-gd { background: #ffffff; }
    .ks-gd-head {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      border-bottom: 0.8pt solid #000000;
      padding-bottom: 0.8mm;
      margin-bottom: 1.4mm;
    }
    .ks-gd-head span { font-weight: 600; color: #4b5563; letter-spacing: 0.03em; }
    .ks-gd-list { display: flex; flex-direction: column; gap: 1.3mm; }
    .ks-gd-item {
      display: grid;
      grid-template-columns: 4mm 1fr;
      gap: 1.4mm;
      font-size: 7.25pt;
      line-height: 1.3;
      color: #1f2937;
      align-items: start;
    }
    .ks-gd-item b { color: #000000; }
    .ks-gd-num {
      width: 3.6mm;
      height: 3.6mm;
      border-radius: 50%;
      border: 0.7pt solid #000000;
      font-size: 6.5pt;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-top: 0.3mm;
      background: #f3f4f6;
    }

    /* ============================================================
       RIGHT PAGE (ODD / RECTO): BLURT SHEET (STRICT 8.5mm LINES!)
       ============================================================ */
    .rows {
      display: flex;
      flex-direction: column;
      gap: 3mm;
      flex-shrink: 0;
    }
    .row {
      border: 1.05pt solid #000000;
      border-radius: 1.6mm;
      padding: 2mm 2.8mm 2.6mm;
      background: #ffffff;
    }
    .row-head {
      display: flex;
      align-items: center;
      gap: 1.8mm;
      padding-bottom: 1.3mm;
      border-bottom: 0.8pt solid #000000;
      margin-bottom: 1.3mm;
    }
    .num {
      width: 5mm;
      height: 5mm;
      border-radius: 50%;
      border: 1pt solid #000000;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 7.4pt;
      font-weight: 800;
      flex-shrink: 0;
    }
    .tag {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 0.45mm 1.7mm;
      border: 0.8pt solid #000000;
      border-radius: 99px;
      white-space: nowrap;
    }
    .row-title { font-size: 9.8pt; font-weight: 800; color: #000000; line-height: 1.1; }
    .row-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }
    .col-right { border-left: 0.75pt dashed #4b5563; padding-left: 3.5mm; }
    .col-lbl {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #374151;
      margin-bottom: 0.4mm;
    }
    .line {
      height: 8.5mm;
      border-bottom: 0.85pt solid #000000;
      position: relative;
      display: flex;
      align-items: flex-end;
    }
    .ln-num {
      font-size: 7pt;
      font-weight: 800;
      color: #4b5563;
      padding-bottom: 0.9mm;
      margin-right: 1.4mm;
    }
    .bottom-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3mm;
      margin-top: 3mm;
      margin-bottom: 2.2mm;
      flex: 1;
      min-height: 0;
    }
    .panel {
      border: 1.05pt solid #000000;
      border-radius: 1.6mm;
      padding: 2.3mm 2.8mm;
      display: flex;
      flex-direction: column;
      background: #ffffff;
    }
    .panel-title {
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      border-bottom: 0.9pt solid #000000;
      padding-bottom: 1mm;
      margin-bottom: 1.4mm;
    }
    .prompt { font-size: 7.2pt; line-height: 1.3; color: #1f2937; margin-bottom: 0.6mm; }
    .verdict-picks { display: inline-flex; gap: 2mm; margin: 0 1mm; vertical-align: middle; }
    .chk { display: inline-flex; align-items: center; gap: 0.7mm; font-weight: 800; font-size: 7.2pt; }
    .box { display: inline-block; width: 2.9mm; height: 2.9mm; border: 0.85pt solid #000000; }
    .clue-tag-line { font-size: 6.7pt; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: #000000; }

    /* ============================================================
       PAGES 60–61: BIG PICTURE & RE-TEST LIST
       ============================================================ */
    .pad-intro { margin: 1mm 0 3.2mm; }
    .pad-intro h1 { font-family: 'Lora', Georgia, serif; font-size: 18pt; margin-bottom: 1mm; }
    .pad-intro p { font-size: 8.3pt; color: #374151; }
    .bp-grid { display: flex; flex-direction: column; justify-content: space-between; gap: 3.8mm; flex: 1; margin-bottom: 3mm; }
    .bp-box {
      border: 1.05pt solid #000000;
      border-radius: 1.6mm;
      padding: 3.2mm 3.4mm 3.8mm;
      background: #ffffff;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .bp-box .line { height: 9.2mm; }
    .bp-thread { background: #f8fafc; flex: 1.25; }
    .bp-head { display: flex; align-items: center; gap: 2.2mm; margin-bottom: 1.2mm; }
    .bp-name { font-size: 9.6pt; font-weight: 800; color: #000000; }
    .bp-prompt { font-size: 7.6pt; color: #374151; margin-bottom: 0.5mm; }
    .rt-table { width: 100%; border-collapse: collapse; border: 1.1pt solid #000000; flex: 1; margin-bottom: 2.4mm; }
    .rt-table th {
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      text-align: left;
      padding: 2mm 2.5mm;
      border-bottom: 1.1pt solid #000000;
      background: #f3f4f6;
    }
    .rt-table td { height: 8.9mm; border-bottom: 0.65pt solid #4b5563; }
    .rt-col-a { width: 34%; border-right: 0.85pt dashed #000000; padding: 0 2.5mm; }
    .rt-col-b { width: 66%; padding: 0 2.5mm; }

    /* ============================================================
       PAGE 62: EXAM TECHNIQUE CHEAT SHEET
       ============================================================ */
    .ex-banner {
      border: 1.2pt solid #000000;
      background: #111827;
      color: #ffffff;
      border-radius: 1.6mm;
      padding: 3.2mm 4mm;
      margin-bottom: 2.8mm;
    }
    .ex-banner h1 { font-family: 'Lora', Georgia, serif; font-size: 15.5pt; margin-bottom: 0.8mm; }
    .ex-banner p { font-size: 7.8pt; color: #e5e7eb; line-height: 1.3; }
    .ex-timing-strip { display: grid; grid-template-columns: 1fr 1.25fr 0.85fr; gap: 2.2mm; margin-bottom: 3mm; }
    .ex-tbox { border: 0.9pt solid #000000; background: #f3f4f6; border-radius: 1.2mm; padding: 1.9mm 2.4mm; }
    .ex-tbox b { display: block; font-size: 7.4pt; color: #000000; }
    .ex-tbox span { font-size: 6.7pt; color: #374151; line-height: 1.25; }
    .ex-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; flex: 1; }
    .ex-card {
      border: 1.05pt solid #000000;
      border-radius: 1.4mm;
      padding: 2.6mm 2.8mm;
      display: flex;
      flex-direction: column;
      background: #ffffff;
    }
    .ex-chead {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 0.9pt solid #000000;
      padding-bottom: 1.6mm;
      margin-bottom: 2mm;
      gap: 2mm;
    }
    .ex-chead-left {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.9mm;
    }
    .ex-qnum {
      display: inline-block;
      background: #000000;
      color: #ffffff;
      font-size: 7.4pt;
      font-weight: 800;
      padding: 0.55mm 2.1mm;
      border-radius: 0.7mm;
      white-space: nowrap;
    }
    .ex-sec { font-size: 6.5pt; font-weight: 700; color: #4b5563; text-transform: uppercase; letter-spacing: 0.05em; white-space: nowrap; }
    .ex-marks { font-size: 6.9pt; font-weight: 800; color: #111827; text-align: right; white-space: nowrap; padding-top: 0.5mm; }
    .ex-stem {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 9pt;
      font-weight: 700;
      color: #000000;
      margin-bottom: 2.2mm;
      line-height: 1.24;
    }
    .ex-steps { padding-left: 4.2mm; }
    .ex-steps li { font-size: 8.2pt; line-height: 1.43; color: #1f2937; margin-bottom: 1.75mm; }
    .ex-check-strip {
      margin-top: 2.8mm;
      margin-bottom: 2.4mm;
      border: 1pt dashed #000000;
      background: #f8fafc;
      padding: 2.3mm 3mm;
      font-size: 7.5pt;
      line-height: 1.35;
      border-radius: 1.2mm;
    }

    /* ============================================================
       PAGE 63: MARK CAPS & GLOSSARY
       ============================================================ */
    .cg-traps { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; }
    .cg-trap {
      border: 0.95pt solid #000000;
      border-left: 2.8pt solid #000000;
      border-radius: 1.1mm;
      padding: 2.8mm 3mm;
      background: #f8fafc;
    }
    .cg-trap-h { font-size: 8.2pt; font-weight: 800; color: #000000; margin-bottom: 0.9mm; }
    .cg-trap p { font-size: 7.55pt; line-height: 1.38; color: #1f2937; }
    .cg-glos { width: 100%; border-collapse: collapse; border: 1pt solid #000000; }
    .cg-glos td { border-bottom: 0.6pt solid #d1d5db; padding: 3.2mm 3mm; vertical-align: top; }
    .cg-glos tr:nth-child(even) td { background: #f8fafc; }
    .cg-term { width: 39mm; font-weight: 800; font-size: 8.4pt; color: #000000; border-right: 0.8pt solid #d1d5db; }
    .cg-def { font-size: 8.2pt; line-height: 1.4; color: #1f2937; }

    /* ============================================================
       PAGES 64–67: GRADE 9 WORKED MODEL ANSWERS (FULL-PAGE BALANCE)
       ============================================================ */
    .md-intro { margin: 0.3mm 0 2mm; }
    .md-intro h1 { font-family: 'Lora', Georgia, serif; font-size: 16pt; line-height: 1.13; margin-bottom: 0.7mm; }
    .md-intro p { font-size: 7.9pt; color: #374151; line-height: 1.3; }
    .md-block {
      border: 1.05pt solid #000000;
      border-radius: 1.6mm;
      padding: 2.6mm 3.4mm;
      margin-bottom: 2.5mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
    }
    .md-block:last-of-type { margin-bottom: 2mm; }
    .md-block-padded { gap: 1.9mm; }
    .md-block-p66 { padding: 2.9mm 3.5mm; gap: 2.1mm; margin-bottom: 3.4mm; }
    .md-bhead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.15pt solid #000000;
      padding-bottom: 1.4mm;
      gap: 2mm;
    }
    .md-bhead-top { margin-top: 0.4mm; margin-bottom: 2mm; }
    .md-bhead .ex-qnum { margin-right: 2.2mm; vertical-align: 0.4mm; }
    .md-btitle { font-size: 9.3pt; font-weight: 800; color: #000000; }
    .md-stem {
      font-family: 'Lora', Georgia, serif;
      font-size: 8.6pt;
      line-height: 1.33;
      color: #000000;
      background: #f3f4f6;
      border-left: 2.6pt solid #000000;
      padding: 1.8mm 2.6mm;
    }
    .md-stem-lg { font-size: 8.75pt; line-height: 1.35; padding: 1.9mm 2.8mm; }
    .md-block-p66 .md-stem-lg { font-size: 8.4pt; line-height: 1.3; padding: 1.5mm 2.4mm; }
    .md-stem span { font-weight: 700; color: #374151; }
    .md-stim {
      font-size: 7.7pt;
      color: #374151;
      padding: 1.2mm 2.6mm;
      border: 0.75pt dashed #6b7280;
      border-radius: 1mm;
      background: #f8fafc;
    }
    .md-stim-lg { font-size: 7.85pt; line-height: 1.32; }
    .md-source-box {
      border: 0.95pt solid #000000;
      border-radius: 1.2mm;
      padding: 2.2mm 2.8mm;
      background: #f8fafc;
    }
    .md-source-lg p { font-size: 8.2pt; line-height: 1.38; }
    .md-src-lbl {
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: #000000;
      border-bottom: 0.65pt solid #9ca3af;
      padding-bottom: 0.8mm;
      margin-bottom: 1.3mm;
    }
    .md-src-prov {
      font-family: 'Inter', -apple-system, sans-serif;
      font-size: 7.45pt;
      line-height: 1.33;
      color: #111827;
      border-bottom: 0.65pt solid #9ca3af;
      padding-bottom: 1.3mm;
      margin-bottom: 1.5mm;
    }
    .md-src-prov b { color: #000000; font-weight: 800; }
    .md-source-box p { font-family: 'Lora', Georgia, serif; font-size: 8.1pt; line-height: 1.36; color: #111827; }
    .md-src-cit { font-size: 6.5pt; color: #4b5563; margin-top: 1.1mm; font-style: italic; }
    .md-sources-pair {
      display: grid;
      grid-template-columns: 1.02fr 1fr;
      gap: 3mm;
      margin-bottom: 3.4mm;
      align-items: stretch;
    }
    .md-sources-balanced .md-source-box { display: flex; flex-direction: column; justify-content: flex-start; }
    .md-src-photo img { width: 100%; height: 42mm; object-fit: cover; border: 0.75pt solid #000000; display: block; margin-top: auto; }
    .md-src-photo figcaption { font-size: 6.6pt; line-height: 1.28; color: #374151; margin-top: 1.4mm; font-style: italic; }
    .md-src-text-balanced { justify-content: flex-start !important; padding: 2.3mm 2.9mm; }
    .md-src-text-balanced p { font-size: 8.8pt; line-height: 1.48; margin: auto 0; }
    .md-answer p {
      font-size: 8.5pt;
      line-height: 1.44;
      color: #111827;
      margin-bottom: 2mm;
      text-align: left;
    }
    .md-answer p:last-child { margin-bottom: 0; }
    .md-answer-p64 p { font-size: 8.85pt; line-height: 1.45; margin-bottom: 1.9mm; }
    .md-answer-p65 p { font-size: 9.25pt; line-height: 1.57; margin-bottom: 3.6mm; }
    .md-answer-p65 { margin-bottom: 3.6mm; }
    .md-answer-p66 p { font-size: 8.7pt; line-height: 1.45; margin-bottom: 2.2mm; }
    .md-answer-p67 p { font-size: 9.25pt; line-height: 1.58; margin-bottom: 3.6mm; }
    .md-answer-p67 { margin-bottom: 3.5mm; }
    .md-answer-p67-solo p { font-size: 9.55pt; line-height: 1.66; margin-bottom: 4.1mm; }
    .md-answer-p73 p { font-size: 9.4pt; line-height: 1.6; margin-bottom: 3.5mm; }
    .md-answer-p71 p { font-size: 9.75pt; line-height: 1.69; margin-bottom: 5.2mm; }
    .md-answer-p71 { margin-bottom: 3.2mm; }
    .models-p70 .md-block-padded { padding: 3.4mm 3.7mm; gap: 2.5mm; margin-bottom: 3.8mm; }
    .models-p70 .md-fu-table td { padding: 2.8mm 2.8mm; }
    .models-p70 .md-check-box { padding: 3.4mm 3.6mm; margin-top: 2.2mm; margin-bottom: 2.4mm; }
    .md-check-box {
      border: 1pt solid #000000;
      border-radius: 1.3mm;
      background: #f3f4f6;
      padding: 2.6mm 3.4mm;
      margin-top: 1.5mm;
      margin-bottom: 2mm;
    }
    .md-check-box > b { display: block; font-size: 6.8pt; letter-spacing: 0.07em; margin-bottom: 1.6mm; }
    .md-check-row { display: flex; justify-content: space-between; font-size: 8pt; font-weight: 700; color: #111827; }
    .md-check-row span { display: inline-flex; align-items: center; gap: 1.4mm; }
    .md-compare-card {
      border: 1pt solid #000000;
      border-radius: 1.4mm;
      padding: 3.5mm 3.8mm;
      margin-top: 2.2mm;
      background: #ffffff;
    }
    .md-compare-h {
      font-size: 6.9pt;
      font-weight: 800;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      border-bottom: 0.9pt solid #000000;
      padding-bottom: 1.2mm;
      margin-bottom: 2mm;
    }
    .md-diag-tbl { width: 100%; border-collapse: collapse; font-size: 8.1pt; line-height: 1.38; }
    .md-diag-tbl th {
      text-align: left;
      background: #f3f4f6;
      border: 0.7pt solid #000000;
      padding: 2.1mm 2.4mm;
      font-size: 7.2pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .md-diag-tbl td { border: 0.7pt solid #9ca3af; padding: 2.8mm 2.5mm; vertical-align: top; color: #1f2937; }
    .md-diag-tbl td:first-child { width: 28mm; background: #f8fafc; color: #000000; }

    /* ============================================================
       PAGES 68–69: UNSEEN EXAM-STYLE PRACTICE PAPER 1
       ============================================================ */
    .pr-banner {
      display: grid;
      grid-template-columns: 1fr 34mm;
      gap: 3mm;
      border: 1.4pt solid #000000;
      background: #111827;
      color: #ffffff;
      border-radius: 1.6mm;
      padding: 3mm 3.8mm;
      margin-bottom: 2.8mm;
      align-items: center;
    }
    .pr-kicker { font-size: 6.5pt; font-weight: 800; letter-spacing: 0.1em; color: #e5e7eb; margin-bottom: 0.7mm; }
    .pr-banner h1 { font-family: 'Lora', Georgia, serif; font-size: 16pt; line-height: 1.12; margin-bottom: 0.9mm; }
    .pr-banner p { font-size: 7.7pt; color: #e5e7eb; line-height: 1.3; }
    .pr-b-stats {
      border-left: 0.8pt solid rgba(255,255,255,0.4);
      padding-left: 3mm;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 0.6mm;
    }
    .pr-b-stats b { font-family: 'Lora', Georgia, serif; font-size: 12.5pt; color: #ffffff; }
    .pr-b-stats span { font-size: 6.8pt; font-weight: 700; color: #e5e7eb; }
    .pr-sec-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f3f4f6;
      border: 1pt solid #000000;
      border-left: 3pt solid #000000;
      padding: 1.8mm 2.8mm;
      margin-bottom: 2.8mm;
      font-size: 7.8pt;
      font-weight: 800;
    }
    .pr-sec-bar span:last-child { font-size: 7pt; font-weight: 700; color: #374151; }
    .pr-sources-h {
      font-size: 7pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #000000;
      margin-bottom: 1.3mm;
    }
    .pr-sources-pair { margin-bottom: 3mm; grid-template-columns: 1fr 1.05fr; }
    .pr-src-box { padding: 2.2mm 2.6mm; display: flex; flex-direction: column; }
    .pr-src-box img { height: 50mm; object-fit: cover; margin-top: auto; }
    .pr-src-text-box { padding: 2.2mm 2.8mm; display: flex; flex-direction: column; justify-content: flex-start; }
    .pr-src-text-box p { font-size: 7.95pt; line-height: 1.42; margin: auto 0; }
    .pr-q-list { display: flex; flex-direction: column; gap: 3mm; flex: 1; }
    .pr-q-card {
      border: 1.05pt solid #000000;
      border-radius: 1.4mm;
      padding: 3.2mm 3.6mm;
      background: #ffffff;
    }
    .pr-secB-card { padding: 3.1mm 3.6mm; margin-bottom: 2.9mm; }
    .pr-q-row {
      display: grid;
      grid-template-columns: 11mm 1fr 10mm;
      gap: 2.2mm;
      align-items: start;
    }
    .pr-q-sub { margin-top: 3mm; padding-top: 2.8mm; border-top: 0.7pt dashed #9ca3af; }
    .pr-qnum {
      font-size: 8.6pt;
      font-weight: 800;
      color: #000000;
      background: #f3f4f6;
      border: 0.8pt solid #000000;
      border-radius: 0.8mm;
      text-align: center;
      padding: 0.7mm 0.5mm;
    }
    .pr-qtxt { font-family: 'Lora', Georgia, serif; font-size: 9.5pt; line-height: 1.42; color: #000000; }
    .pr-secB-card .pr-qtxt { font-size: 9.0pt; line-height: 1.34; }
    .pr-qtxt i { font-size: 8.4pt; color: #374151; }
    .pr-qmk { font-size: 9pt; font-weight: 800; text-align: right; color: #000000; }
    .pr-q-total {
      margin-top: 2.4mm;
      font-size: 7pt;
      font-weight: 700;
      color: #374151;
      text-align: right;
      border-top: 0.6pt dotted #9ca3af;
      padding-top: 1.2mm;
    }
    .pr-secB-card .pr-q-total { margin-top: 1.7mm; padding-top: 0.9mm; }
    .pr-fu-mini { width: 100%; border-collapse: collapse; margin-top: 2.5mm; }
    .pr-fu-mini td {
      width: 50%;
      border: 0.75pt solid #000000;
      padding: 2.2mm 2.6mm;
      font-size: 7.7pt;
      background: #f8fafc;
      color: #111827;
    }
    .pr-turn-note {
      margin-top: 2.5mm;
      margin-bottom: 2mm;
      border: 0.9pt dashed #000000;
      background: #f3f4f6;
      border-radius: 1.1mm;
      padding: 2.2mm 3mm;
      font-size: 7.7pt;
      text-align: center;
    }
    .pr-stim-box {
      margin: 1.8mm 0 0 13.2mm;
      border: 0.85pt solid #000000;
      background: #f8fafc;
      border-radius: 1mm;
      padding: 1.5mm 2.8mm;
      font-size: 8.1pt;
      line-height: 1.32;
    }
    .pr-stim-h { font-weight: 700; color: #000000; margin-bottom: 0.6mm; }
    .pr-stim-box ul { padding-left: 4.5mm; margin-bottom: 0.6mm; }
    .pr-stim-f { font-size: 7.8pt; color: #374151; }
    .pr-choice-head {
      border-top: 1.4pt solid #000000;
      border-bottom: 1.4pt solid #000000;
      background: #f3f4f6;
      padding: 1.7mm 2.8mm;
      margin-bottom: 2.1mm;
      font-size: 8.4pt;
      line-height: 1.3;
      text-align: center;
    }
    .pr-choice-head span { font-size: 7.5pt; color: #374151; font-weight: 600; }
    .pr-either-lbl {
      display: inline-block;
      background: #000000;
      color: #ffffff;
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.1em;
      padding: 0.45mm 2mm;
      border-radius: 0.6mm;
      margin-bottom: 1.2mm;
    }
    .pr-or-divider {
      text-align: center;
      border-bottom: 0.9pt solid #000000;
      line-height: 0.1em;
      margin: 1.5mm 0 2.9mm;
    }
    .pr-or-divider span {
      background: #ffffff;
      padding: 0 3.5mm;
      font-size: 7.8pt;
      font-weight: 800;
      letter-spacing: 0.12em;
    }
    .pr-score-wrap {
      border: 1.15pt solid #000000;
      border-radius: 1.4mm;
      padding: 2.2mm 2.8mm;
      background: #f8fafc;
      margin-top: 1.4mm;
      margin-bottom: 2.2mm;
    }
    .pr-score-h { font-size: 7pt; font-weight: 800; letter-spacing: 0.06em; margin-bottom: 1.5mm; }
    .pr-score-h span { font-weight: 600; color: #4b5563; letter-spacing: 0; }
    .pr-score-tbl { width: 100%; border-collapse: collapse; margin-bottom: 1.8mm; }
    .pr-score-tbl th {
      font-size: 6.7pt;
      font-weight: 800;
      border: 0.8pt solid #000000;
      background: #e5e7eb;
      padding: 1.2mm 1mm;
      text-align: center;
    }
    .pr-score-tbl td {
      font-size: 7.6pt;
      border: 0.8pt solid #000000;
      background: #ffffff;
      height: 7.4mm;
      text-align: center;
      vertical-align: middle;
    }
    .pr-stop-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.2pt;
      color: #111827;
    }
    .pr-planning-note {
      border: 0.85pt dashed #000000;
      border-radius: 1.1mm;
      background: #ffffff;
      padding: 2.1mm 2.8mm;
      font-size: 7.45pt;
      line-height: 1.34;
      color: #1f2937;
      margin-bottom: 1.8mm;
    }

    /* ============================================================
       PAGE 75: SELF-MARKING GUIDE & ACTION PLAN
       ============================================================ */
    .sm-table { width: 100%; border-collapse: collapse; border: 1.1pt solid #000000; margin-bottom: 2.2mm; }
    .sm-table th {
      background: #f3f4f6;
      border-bottom: 1.1pt solid #000000;
      border-right: 0.7pt solid #9ca3af;
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 1.5mm 2mm;
      text-align: left;
    }
    .sm-table td {
      border-bottom: 0.7pt solid #9ca3af;
      border-right: 0.7pt solid #d1d5db;
      padding: 1.45mm 2mm;
      font-size: 7.55pt;
      line-height: 1.25;
      vertical-align: middle;
    }
    .sm-table tr:nth-child(even) td { background: #f8fafc; }
    .sm-total-row td { background: #e5e7eb !important; border-top: 1.1pt solid #000000; font-size: 7.8pt; }
    .sm-q { width: 16mm; white-space: nowrap; }
    .sm-mk { width: 19mm; white-space: nowrap; font-weight: 700; }
    .sm-crit { width: auto; }
    .sm-go { width: 42mm; font-weight: 700; font-size: 7.2pt; color: #111827; border-right: none !important; }
    .sm-bench-strip {
      border: 0.9pt solid #000000;
      border-left: 2.8pt solid #000000;
      background: #f8fafc;
      border-radius: 1.1mm;
      padding: 1.7mm 2.6mm;
      font-size: 7.45pt;
      line-height: 1.32;
      color: #111827;
      margin-bottom: 2.2mm;
    }
    .sm-feedback-qr {
      display: grid;
      grid-template-columns: 21mm 1fr;
      gap: 3.4mm;
      align-items: center;
      border: 1.2pt solid #000000;
      border-radius: 1.5mm;
      padding: 2mm 3mm;
      background: #f3f4f6;
      margin-bottom: 2.3mm;
    }
    .sm-qr-box {
      width: 20mm;
      height: 20mm;
      padding: 0.8mm;
      background: #ffffff;
      border: 0.9pt solid #000000;
    }
    .sm-qr-box svg { width: 100%; height: 100%; display: block; }
    .sm-qr-txt h3 { font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.15; color: #000000; margin: 0.4mm 0 0.7mm; }
    .sm-qr-txt p { font-size: 7.45pt; line-height: 1.32; color: #1f2937; }
    .sm-targets-wrap { display: flex; flex-direction: column; gap: 1.9mm; flex: 1; margin-bottom: 1.9mm; }
    .sm-target-box {
      border: 1pt solid #000000;
      border-radius: 1.4mm;
      padding: 1.6mm 2.6mm 2.1mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .sm-t-lbl { font-size: 7.4pt; font-weight: 800; color: #000000; margin-bottom: 0.3mm; }
    .sm-retest-strip {
      border: 0.95pt dashed #000000;
      background: #f3f4f6;
      border-radius: 1.2mm;
      padding: 1.8mm 2.8mm;
      font-size: 7.45pt;
      line-height: 1.32;
      margin-bottom: 1.6mm;
    }
    .md-tag-inline {
      display: inline-block;
      background: #111827;
      color: #ffffff;
      font-size: 6.5pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      padding: 0.45mm 1.6mm;
      border-radius: 0.6mm;
      vertical-align: 0.4mm;
      margin-right: 1.3mm;
    }
    .md-fu-table { width: 100%; border-collapse: collapse; border: 0.95pt solid #000000; }
    .md-fu-table td { border-bottom: 0.65pt solid #9ca3af; padding: 2.2mm 2.6mm; vertical-align: top; }
    .md-fu-table tr:last-child td { border-bottom: none; }
    .md-fu-lbl { width: 45mm; font-size: 7.7pt; font-weight: 800; color: #000000; background: #f3f4f6; border-right: 0.8pt solid #9ca3af; line-height: 1.28; }
    .md-fu-val { font-size: 8.55pt; line-height: 1.37; color: #111827; }
    .md-why {
      border: 0.95pt solid #000000;
      border-top: 2.2pt solid #000000;
      background: #f3f4f6;
      padding: 2mm 2.6mm;
      border-radius: 0 0 1mm 1mm;
    }
    .md-why-lg { padding: 2mm 2.6mm; }
    .md-block-p66 .md-why-lg { padding: 1.75mm 2.4mm; }
    .md-why-p65 { padding: 3mm 3.6mm; margin-bottom: 2.5mm; }
    .md-why-p67 { padding: 3.2mm 3.6mm; margin-bottom: 2.8mm; }
    .md-why-h { font-size: 6.6pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #000000; margin-bottom: 1mm; }
    .md-why ul { padding-left: 3.9mm; }
    .md-why li { font-size: 7.55pt; line-height: 1.34; color: #1f2937; margin-bottom: 0.7mm; }
    .md-block-p66 .md-why li { font-size: 7.3pt; line-height: 1.28; margin-bottom: 0.55mm; }
    .md-why li:last-child { margin-bottom: 0; }
    .md-why-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 3.8mm; }
    .md-why-grid-lg { font-size: 7.9pt; line-height: 1.39; color: #1f2937; }
    .md-cap-strip {
      border: 0.85pt dashed #000000;
      background: #f8fafc;
      padding: 1.6mm 2.4mm;
      font-size: 7.45pt;
      line-height: 1.33;
      color: #111827;
      border-radius: 1mm;
    }
    .md-block-p66 .md-cap-strip { padding: 1.4mm 2.2mm; font-size: 7.25pt; line-height: 1.28; }
    .md-cap-standalone { padding: 2.6mm 3.2mm; font-size: 7.9pt; margin-bottom: 2.4mm; }

    /* ============================================================
       PAGE 68: BACK INSIDE COMPANION & SERIES
       ============================================================ */
    .bi-hero {
      display: grid;
      grid-template-columns: 44mm 1fr;
      gap: 6mm;
      align-items: center;
      border: 1.4pt solid #000000;
      border-radius: 1.8mm;
      padding: 5.5mm;
      margin: 3mm 0 6.5mm;
      background: #f8fafc;
    }
    .bi-qr-box { width: 44mm; height: 44mm; padding: 1.8mm; border: 1pt solid #000000; background: #ffffff; }
    .bi-qr-box svg { width: 100%; height: 100%; display: block; }
    .bi-hero-txt h1 { font-family: 'Lora', Georgia, serif; font-size: 17.5pt; line-height: 1.15; margin-bottom: 2.4mm; }
    .bi-hero-txt p { font-size: 8.8pt; line-height: 1.45; margin-bottom: 2.6mm; color: #1f2937; }
    .bi-hero-txt ul { padding-left: 4.4mm; }
    .bi-hero-txt li { font-size: 8.3pt; line-height: 1.48; margin-bottom: 1.4mm; color: #1f2937; }
    .bi-series-wrap { margin-bottom: 6.5mm; }
    .bi-series-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }
    .bi-series-card {
      border: 1pt solid #000000;
      border-radius: 1.3mm;
      padding: 3.8mm 4.2mm;
      background: #ffffff;
    }
    .bi-series-card b { display: block; font-size: 9.2pt; color: #000000; margin-bottom: 0.9mm; }
    .bi-series-card span { font-size: 7.8pt; font-weight: 600; color: #4b5563; }
    .bi-trust {
      border-top: 2pt solid #000000;
      border-bottom: 1pt solid #000000;
      padding: 4.4mm 4mm;
      background: #f3f4f6;
      text-align: center;
      margin-bottom: 4.5mm;
    }
    .bi-trust h3 { font-family: 'Lora', Georgia, serif; font-size: 12.2pt; margin-bottom: 1.8mm; }
    .bi-trust p { font-size: 8.5pt; line-height: 1.52; color: #1f2937; max-width: 155mm; margin: 0 auto; }
    .bi-feedback {
      border: 0.9pt dashed #000000;
      border-radius: 1.3mm;
      padding: 4mm 4.5mm;
      font-size: 8.2pt;
      line-height: 1.48;
      color: #1f2937;
      text-align: center;
      background: #ffffff;
    }
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(meta.displayTitle)} — KDP Interior (${totalPages}p)</title>
<style>${css}</style>
</head>
<body>
${pages.join('\n')}
</body>
</html>`;
}

// =========================================================================
// FULL-COLOUR WRAPAROUND KDP COVER PDF (EXACT SPINE + BARCODE RESERVE)
// =========================================================================

function buildWrapCoverHtml({ data, meta, colorUri, totalPages }) {
  const spineIn = totalPages * SPINE_PER_PAGE_IN;
  const coverWIn = BLEED_IN + TRIM_W_IN + spineIn + TRIM_W_IN + BLEED_IN;
  const coverHIn = BLEED_IN + TRIM_H_IN + BLEED_IN;

  const bleedMm = BLEED_IN * MM_PER_IN;
  const trimWmm = TRIM_W_IN * MM_PER_IN;
  const trimHmm = TRIM_H_IN * MM_PER_IN;
  const spineMm = spineIn * MM_PER_IN;
  const coverWmm = coverWIn * MM_PER_IN;
  const coverHmm = coverHIn * MM_PER_IN;

  const hubUrl = `https://historystep.co.uk/${meta.slug}/?recap=1`;

  const css = `
    ${fontFacesCss()}
    @page { size: ${coverWmm.toFixed(3)}mm ${coverHmm.toFixed(3)}mm; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${coverWmm.toFixed(3)}mm;
      height: ${coverHmm.toFixed(3)}mm;
      font-family: 'Inter', -apple-system, sans-serif;
      background: ${meta.accentCream};
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      overflow: hidden;
    }
    .wrap {
      display: grid;
      grid-template-columns: ${(bleedMm + trimWmm).toFixed(3)}mm ${spineMm.toFixed(3)}mm ${(trimWmm + bleedMm).toFixed(3)}mm;
      width: ${coverWmm.toFixed(3)}mm;
      height: ${coverHmm.toFixed(3)}mm;
    }

    /* ---------------- BACK COVER (LEFT PANEL) ---------------- */
    .back-panel {
      display: flex;
      flex-direction: column;
      background: ${meta.accentCream};
      padding-left: ${bleedMm.toFixed(3)}mm;
      padding-bottom: ${bleedMm.toFixed(3)}mm;
      position: relative;
    }
    .bk-mast {
      background: ${meta.accentNavy};
      color: #ffffff;
      height: ${(19 + bleedMm).toFixed(3)}mm;
      padding: ${(bleedMm + 2).toFixed(3)}mm 12.7mm 2mm 12.7mm;
      margin-left: -${bleedMm.toFixed(3)}mm;
      padding-left: ${(bleedMm + 12.7).toFixed(3)}mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.6mm solid ${meta.accentGold};
    }
    .bk-mast-brand { font-size: 11.5pt; font-weight: 800; letter-spacing: 0.16em; }
    .bk-mast-series { font-size: 7.8pt; font-weight: 700; letter-spacing: 0.12em; color: ${meta.accentGold}; }
    .bk-inner {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 10mm 11mm 6.35mm 12.7mm;
    }
    .bk-hook {
      font-family: 'Lora', Georgia, serif;
      font-size: 21pt;
      font-weight: 700;
      line-height: 1.15;
      color: ${meta.accentNavy};
      margin-bottom: 4mm;
    }
    .bk-lead {
      font-size: 10.6pt;
      line-height: 1.5;
      color: #1f2937;
      margin-bottom: 8mm;
    }
    .bk-steps-lbl {
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: ${meta.accentNavy};
      border-bottom: 1pt solid ${meta.accentGold};
      padding-bottom: 1.5mm;
      margin-bottom: 3.8mm;
    }
    .bk-steps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 3.8mm;
      margin-bottom: 8.5mm;
    }
    .bk-step {
      background: #ffffff;
      border: 0.9pt solid #cbd5e1;
      border-top: 2.4pt solid ${meta.accentNavy};
      border-radius: 1.5mm;
      padding: 4mm 3.5mm;
    }
    .bk-step b { display: block; font-size: 9pt; color: ${meta.accentNavy}; margin-bottom: 1.4mm; }
    .bk-step span { font-size: 7.9pt; line-height: 1.38; color: #334155; }
    .bk-list {
      background: #ffffff;
      border: 0.9pt solid #cbd5e1;
      border-radius: 1.8mm;
      padding: 5.5mm 6mm;
      margin-bottom: 7mm;
    }
    .bk-list ul { padding-left: 4.5mm; }
    .bk-list li {
      font-size: 9.2pt;
      line-height: 1.5;
      color: #1e293b;
      margin-bottom: 2.7mm;
    }
    .bk-list li:last-child { margin-bottom: 0; }
    .bk-kts-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 2.2mm;
      margin-bottom: 7mm;
    }
    .bk-kt-pill {
      background: #ffffff;
      border: 0.85pt solid ${meta.accentNavy};
      border-radius: 1.2mm;
      padding: 2.4mm 2mm;
      text-align: center;
    }
    .bk-kt-pill b { display: block; font-size: 8pt; font-weight: 800; color: ${meta.accentNavy}; }
    .bk-kt-pill span { display: block; font-size: 6.5pt; line-height: 1.22; color: #475569; margin-top: 0.6mm; }
    .bk-zero-ai {
      display: inline-flex;
      align-items: center;
      gap: 2.5mm;
      align-self: flex-start;
      background: ${meta.accentNavy};
      color: #ffffff;
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.09em;
      padding: 2.3mm 4.5mm;
      border-radius: 1mm;
      border-left: 2.6pt solid ${meta.accentGold};
      margin-bottom: 5mm;
    }
    /* Bottom Back-Cover Row: QR + Disclaimer (left) | Pure White Barcode Zone (right) */
    .bk-bottom {
      margin-top: auto;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 6mm;
    }
    .bk-qr-meta {
      display: flex;
      flex-direction: column;
      gap: 2.8mm;
      max-width: 118mm;
    }
    .bk-qr-row {
      display: flex;
      align-items: center;
      gap: 3.5mm;
    }
    .bk-qr {
      width: 22mm;
      height: 22mm;
      padding: 1mm;
      background: #ffffff;
      border: 0.9pt solid ${meta.accentNavy};
      flex-shrink: 0;
    }
    .bk-qr svg { width: 100%; height: 100%; display: block; }
    .bk-qr-txt b { display: block; font-size: 8pt; color: ${meta.accentNavy}; margin-bottom: 0.7mm; }
    .bk-qr-txt span { font-size: 7.2pt; line-height: 1.32; color: #334155; }
    .bk-disclaim { font-size: 6.5pt; line-height: 1.32; color: #475569; }
    /* KDP MANDATORY PURE SOLID WHITE BARCODE RESERVE (56 × 34 mm, >=6.35mm from spine & bottom trim) */
    .kdp-barcode-reserve {
      width: 56mm;
      height: 34mm;
      background: #ffffff;
      flex-shrink: 0;
      margin-right: -4.65mm; /* aligns right edge exactly 6.35mm from spine fold */
    }

    /* ---------------- SPINE (NO TEXT FOR <79 PAGES) ---------------- */
    .spine-panel {
      background: ${meta.accentNavy};
      width: 100%;
      height: 100%;
    }

    /* ---------------- FRONT COVER (RIGHT PANEL) ---------------- */
    .front-panel {
      display: flex;
      flex-direction: column;
      background: ${meta.accentCream};
      padding-right: ${bleedMm.toFixed(3)}mm;
      position: relative;
    }
    .fr-mast {
      background: ${meta.accentNavy};
      color: #ffffff;
      height: ${(19 + bleedMm).toFixed(3)}mm;
      padding: ${(bleedMm + 2).toFixed(3)}mm ${(bleedMm + 11.5).toFixed(3)}mm 2mm 11.5mm;
      margin-right: -${bleedMm.toFixed(3)}mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.6mm solid ${meta.accentGold};
    }
    .fr-brand { font-size: 13pt; font-weight: 800; letter-spacing: 0.17em; }
    .fr-pill {
      background: ${meta.accentGold};
      color: ${meta.accentNavy};
      font-size: 7.4pt;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 1.6mm 3.4mm;
      border-radius: 0.9mm;
      white-space: nowrap;
    }
    .fr-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 10mm 11.5mm 6mm 11.5mm;
      position: relative;
    }
    .fr-inner-frame {
      flex: 1;
      width: 100%;
      border: 0.8pt solid ${meta.accentGold};
      outline: 0.6pt solid ${meta.accentNavy};
      outline-offset: -1.8mm;
      padding: 9mm 8mm 6.5mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      background: #ffffff;
    }
    .fr-eyebrow {
      font-size: 8.4pt;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: ${meta.accentNavy};
      margin-bottom: 2.5mm;
    }
    .fr-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 38pt;
      font-weight: 700;
      line-height: 1.04;
      color: ${meta.accentNavy};
      margin-bottom: 3.2mm;
    }
    .fr-sub {
      font-size: 11.4pt;
      font-weight: 600;
      line-height: 1.32;
      color: #334155;
      max-width: 152mm;
      margin: 0 auto 4.2mm;
    }
    .fr-strap {
      display: inline-block;
      background: ${meta.accentNavy};
      color: #ffffff;
      border: 1pt solid ${meta.accentGold};
      font-size: 8.4pt;
      font-weight: 800;
      letter-spacing: 0.1em;
      padding: 2.1mm 5.2mm;
      border-radius: 0.9mm;
    }
    .fr-plate { width: 100%; margin: 5mm 0 2mm; }
    .fr-img-mat {
      border: 1.5pt solid ${meta.accentNavy};
      padding: 2.2mm;
      background: ${meta.accentCream};
    }
    .fr-img-mat img {
      width: 100%;
      height: 105mm;
      object-fit: cover;
      display: block;
    }
    .fr-plate figcaption {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 7.4pt;
      color: #475569;
      margin-top: 2.2mm;
    }
    .fr-seal {
      display: inline-block;
      font-size: 7pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      color: ${meta.accentNavy};
      border-top: 0.8pt solid ${meta.accentGold};
      border-bottom: 0.8pt solid ${meta.accentGold};
      padding: 1.4mm 4.5mm;
      margin-top: 2mm;
    }
    .fr-foot {
      background: ${meta.accentNavy};
      color: #ffffff;
      height: ${(19 + bleedMm).toFixed(3)}mm;
      margin-right: -${bleedMm.toFixed(3)}mm;
      padding: 0 ${(bleedMm + 11.5).toFixed(3)}mm ${bleedMm.toFixed(3)}mm 11.5mm;
      border-top: 1.6mm solid ${meta.accentGold};
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: center;
      text-align: center;
      gap: 2mm;
    }
    .fr-feat {
      border-right: 0.6pt solid rgba(255,255,255,0.28);
      padding: 0 2mm;
    }
    .fr-feat:last-child { border-right: none; }
    .fr-feat b { display: block; font-size: 8.6pt; font-weight: 800; letter-spacing: 0.04em; color: ${meta.accentGold}; }
    .fr-feat span { font-size: 6.5pt; font-weight: 600; letter-spacing: 0.05em; color: #f1f5f9; }
  `;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(meta.displayTitle)} — KDP Wraparound Cover (${totalPages}p)</title>
<style>${css}</style>
</head>
<body>
  <div class="wrap">
    <!-- BACK COVER -->
    <div class="back-panel">
      <div class="bk-mast">
        <span class="bk-mast-brand">HISTORYSTEP</span>
        <span class="bk-mast-series">GCSE REVISION SERIES</span>
      </div>
      <div class="bk-inner">
        <h2 class="bk-hook">Stop re-reading.<br>Start locking facts into long-term memory.</h2>
        <p class="bk-lead">Most revision guides make you read pages of notes and hope they stick. <b>HistoryStep</b> puts every explained topic on the left page and a calm, structured recall blurt sheet right beside it on the right — so you test yourself honestly, fix gaps in green pen, and walk into Paper 1 ready.</p>

        <div class="bk-steps-lbl">How Every Facing Spread Works</div>
        <div class="bk-steps">
          <div class="bk-step"><b>1. Read or Listen</b><span>Study 9 bolded facts, &rarr; links &amp; Verdict &mdash; or scan the QR for 1-min audio.</span></div>
          <div class="bk-step"><b>2. Cover &amp; Blurt</b><span>Cover the left page and write what you remember on 8.5&thinsp;mm ruled lines.</span></div>
          <div class="bk-step"><b>3. Green-Pen Fix</b><span>Uncover straight away, tick wins, and fill every gap in green pen.</span></div>
        </div>

        <div class="bk-steps-lbl">What&rsquo;s Inside This ${totalPages}-Page A4 Revision Book</div>
        <div class="bk-list">
          <ul>
            <li><b>All 5 Key Topics covered completely:</b> Medieval (c1250&ndash;c1500), Renaissance (c1500&ndash;c1700), 18th &amp; 19th Century (c1700&ndash;c1900), Modern Medicine (c1900&ndash;present), and the British Sector of the Western Front (1914&ndash;18).</li>
            <li><b>${data.lessons.length} facing Knowledge + Blurt spreads</b> (${data.lessons.length * 9} explained specifics with causal links, verdicts &amp; counter-arguments).</li>
            <li><b>Offline Going Deeper clues</b> on every spread &mdash; zero phone needed to complete the book.</li>
            <li><b>Spaced-Recall Tracker, 800-Year Roadmap &amp; 25-Row Re-Test List</b> built straight in.</li>
            <li><b>2026+ Paper 1 Exam Technique Cheat Sheet</b>, Top 8 Mark Caps, 10-Term Glossary &amp; <b>6 Annotated Grade 9 Worked Model Answers</b> (authentic Edexcel-style sources).</li>
            <li><b>Full Unseen Exam-Style Practice Paper 1 (52 marks)</b> with complete Grade 9 answers (Q1&ndash;Q6, incl. both essays +4 SPaG), Self-Marking Guide &amp; <b>free QR Mock Feedback Generator</b>.</li>
            <li><b>Free British Studio Audio QR codes</b> on every spread (zero logins, zero subscriptions).</li>
          </ul>
        </div>

        <div class="bk-steps-lbl">All 5 Key Topics Included</div>
        <div class="bk-kts-grid">
          <div class="bk-kt-pill"><b>KT 1</b><span>Medieval<br>c1250–1500</span></div>
          <div class="bk-kt-pill"><b>KT 2</b><span>Renaissance<br>c1500–1700</span></div>
          <div class="bk-kt-pill"><b>KT 3</b><span>18th &amp; 19th C.<br>c1700–1900</span></div>
          <div class="bk-kt-pill"><b>KT 4</b><span>Modern<br>c1900–present</span></div>
          <div class="bk-kt-pill"><b>KT 5</b><span>Western Front<br>1914–1918</span></div>
        </div>

        <div class="bk-zero-ai">100% VERIFIED MUSEUM ARCHIVES &middot; ZERO AI ART &middot; UK SPECIFICATION ALIGNED</div>

        <div class="bk-bottom">
          <div class="bk-qr-meta">
            <div class="bk-qr-row">
              <div class="bk-qr">${qrSvg(hubUrl)}</div>
              <div class="bk-qr-txt">
                <b>Free Digital Companion Included</b>
                <span>Scan for all ${data.lessons.length} British Studio 1-Min Audio Recaps, interactive Hide &amp; Blurt, and mock papers at <b style="white-space:nowrap;">historystep.co.uk</b></span>
              </div>
            </div>
            <div class="bk-disclaim">Aligned to the Pearson Edexcel GCSE (9&ndash;1) History Paper 1 specification (Option 11, 2026 onwards). Independent publication by HistoryStep &mdash; not endorsed by or affiliated with Pearson Education Ltd or Edexcel. Cover image: William Simpson (1856), Public Domain.</div>
          </div>
          <div class="kdp-barcode-reserve" aria-label="KDP barcode reserve zone"></div>
        </div>
      </div>
    </div>

    <!-- SPINE (SOLID NAVY, NO TEXT) -->
    <div class="spine-panel"></div>

    <!-- FRONT COVER -->
    <div class="front-panel">
      <div class="fr-mast">
        <span class="fr-brand">HISTORYSTEP</span>
        <span class="fr-pill">${esc(meta.coverTag)}</span>
      </div>
      <div class="fr-body">
        <div class="fr-inner-frame">
          <div>
            <div class="fr-eyebrow">GCSE HISTORY &middot; PAPER 1 &middot; ${esc(meta.specCode)}</div>
            <h1 class="fr-title">${esc(meta.displayTitle)}</h1>
            <p class="fr-sub">${esc(meta.subtitle)}</p>
            <div class="fr-strap">${esc(meta.bookStrap)}</div>
          </div>

          <figure class="fr-plate">
            <div class="fr-img-mat">
              <img src="${colorUri}" alt="${esc(meta.coverCaption)}">
            </div>
            <figcaption>${esc(meta.coverCaption)}</figcaption>
          </figure>

          <div class="fr-seal">100% MUSEUM ARCHIVES &middot; ZERO AI ART</div>
        </div>
      </div>
      <div class="fr-foot">
        <div class="fr-feat"><b>${data.lessons.length} SPREADS</b><span>EXPLAINED + BLURT</span></div>
        <div class="fr-feat"><b>${data.lessons.length * 9} FACTS</b><span>WITH &rarr; LINKS</span></div>
        <div class="fr-feat"><b>QR AUDIO</b><span>BRITISH STUDIO</span></div>
        <div class="fr-feat"><b>UNSEEN PAPER 1</b><span>+ GRADE 9 MODELS</span></div>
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

// =========================================================================
// KDP UPLOAD LISTING SHEET
// =========================================================================

function buildListingSheetMd({ meta, data, dims, interiorFile, coverFile }) {
  return `# Amazon KDP Upload Listing Sheet — ${meta.displayTitle}

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Files in this folder:** \`${interiorFile}\` & \`${coverFile}\`

---

## 1. Exact Paperback Details (Tab 1 in KDP)

| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`Medicine Through Time, c1250–present & The Western Front: GCSE History Blurt Book\` |
| **Subtitle** | \`${meta.kdpSubtitle}\` |
| **Series** | \`HistoryStep GCSE 1-Min Knowledge & Blurt Revision Series\` |
| **Edition Number** | \`1\` |
| **Author** | First Name: \`HistoryStep\` · Last Name: \`Editorial\` *(or your chosen pen name / legal brand)* |
| **Publishing Rights** | Select **I own the copyright and I hold necessary publishing rights.** |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Categories (UK — NOT Teacher Training!)** | 1. \`Young Adult > Education & Reference > History\`<br>2. \`Young Adult > Education & Reference > Study Guides > GCSE\` *(or closest Amazon UK GCSE History Study Guides shelf)* |
| **Reading Age** | Min: \`14\` · Max: \`17\` |

### 7 Backend Keywords (Paste One Per Box)
${meta.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n')}

### Ready-to-Paste Amazon Book Description (HTML Supported by KDP)
\`\`\`html
<p><b>Most GCSE History students know they should revise — fewer know how to make facts actually stick until exam day.</b></p>
<p>The <b>HistoryStep 1-Min Knowledge &amp; Blurt Revision Book</b> combines explained revision notes AND structured active-recall blurt sheets inside one calm A4 paperback. Every single topic sits on a matched <b>2-page facing spread</b>:</p>
<ul>
  <li><b>Left Page (Knowledge Sheet):</b> 3 core pillars, 9 explained specifics with bolded dates and names, causal <b>&rarr;</b> links, Verdict, <i>Or argue</i> counter-point, and offline Going Deeper clues.</li>
  <li><b>Right Page (Recall Blurt Sheet):</b> Cover the left page, write what you remember on spacious 8.5&nbsp;mm ruled lines, uncover immediately, and fix every gap in green pen — zero phone needed.</li>
</ul>
<p><b>Inside this ${dims.totalPages}-page A4 book (aligned to Pearson Edexcel GCSE 9–1 Paper 1, Option 11, 2026 onwards):</b></p>
<ul>
  <li>All <b>5 Key Topics</b>: Medieval (c1250–c1500), Medical Renaissance (c1500–c1700), 18th &amp; 19th Century (c1700–c1900), Modern Medicine (c1900–present), and the British Sector of the Western Front (1914–18).</li>
  <li><b>${data.lessons.length} facing spreads</b> (${data.lessons.length * 9} explained facts + causal links).</li>
  <li><b>Contents &amp; Spaced-Recall Tracker</b> (D1 / D3 / D7 mastery ticks), <b>800-Year Thematic Roadmap</b>, and a <b>25-row Re-Test List</b>.</li>
  <li><b>2026+ Paper 1 Exam Technique Cheat Sheet</b>, Top 8 Examiner Mark Caps, 10-Term Command-Word Glossary &amp; <b>6 Annotated Grade 9 Worked Model Answers</b> (covering Q1a/b, Q2a with authentic Western Front sources, Q2b, Q3, Q4 &amp; Q5/Q6 + 4 SPaG).</li>
  <li><b>Full Unseen Exam-Style Practice Paper 1 (52 marks)</b> with complete Grade 9 worked answers for every question (Q1&ndash;Q4 plus BOTH Q5 &amp; Q6 + 4 SPaG), a Self-Marking Guide &amp; a <b>free QR Mock Feedback Generator</b> (zero logins, 100% browser-private).</li>
  <li><b>Free QR Digital Companion:</b> Scan any spread QR for British Studio 1-Min Audio Recaps, interactive Hide &amp; Blurt mode, and extra mock papers at historystep.co.uk (zero logins).</li>
</ul>
<p><b>100% genuine museum archives — zero AI-generated artwork.</b> Independent publication by HistoryStep; not endorsed by or affiliated with Pearson Education Ltd or Edexcel.</p>
\`\`\`

---

## 2. Exact Paperback Content & Print Settings (Tab 2 in KDP)

| Setting | Exact Selection |
| :--- | :--- |
| **ISBN** | Free KDP ISBN (£0 to test pilot) **OR** your own Nielsen UK ISBN (shows \`HistoryStep\` as publisher) |
| **Low-Content Book?** | **LEAVE UNTICKED!** *(This is a full educational textbook/revision book with 50%+ explained content — ticking Low-Content kills Look Inside & free ISBN!)* |
| **Large-Print Book?** | Leave unticked |
| **AI-Generated Content Disclosure** | **No** *(Zero AI-generated artwork; editorial revision content built from HistoryStep’s verified curriculum bank)* |
| **Ink and Paper Type** | **Black & white interior with white paper** |
| **Trim Size** | **8.27 x 11.69 in (A4)** |
| **Bleed Settings** | **No Bleed** |
| **Paperback Cover Finish** | **Matte** *(recommended for museum-grade archival look & feel)* |
| **Manuscript Upload** | \`${interiorFile}\` (**${dims.totalPages} pages**, 595.28 × 841.89 pt) |
| **Cover Upload** | Choose **Upload a cover you already have (print-ready PDF only)** → \`${coverFile}\` (**${dims.coverWIn} × ${dims.coverHIn} in** · spine **${dims.spineIn} in / ${dims.spineMm} mm** · **${dims.coverWPt} × ${dims.coverHPt} pt**) |
| **Barcode Checkbox** | **LEAVE UNTICKED** *(We left a pure solid white 56 × 34 mm clear barcode reserve on the lower-right back cover so KDP places the barcode automatically.)* |

---

## 3. UK Pricing & Profit Breakdown (Tab 3 in KDP)

- **Printing Cost (Amazon.co.uk, Large Trim A4, B&W, 24–110p flat tier):** **£2.15** per copy
- **Royalty Rate:** **60%** at £7.99 or above

| UK List Price | Printing Cost | Net Royalty Per Copy Sold |
| :---: | :---: | :---: |
| **£7.99** *(Recommended — just £1 above Pearson £6.99!)* | £2.15 | **£2.64** |
| **£8.99** | £2.15 | **£3.24** |
| **£9.99** | £2.15 | **£3.84** |

> **UK VAT Watchdog:** Printed books are **0% zero-rated for VAT** in the UK. After launch, check the live Amazon.co.uk listing to confirm Amazon hasn't erroneously added 20% VAT — if it has, message KDP Support quoting HMRC VAT Notice 701/10.

---

## 4. Physical Proof Copy Checklist (Order Before Publishing!)

1. Click **Request Printed Proof** at the bottom of Tab 2 (~£2.15 + ~£3 UK shipping).
2. Inspect the physical copy in daylight:
   - Check ink contrast on the Left Page \`7.25pt\` sub-cards and \`13mm\` QR codes (scan 2 QRs with your phone!).
   - Check that the \`14mm\` inside glue-binding gutter leaves plenty of room when writing on the Right Page \`8.5mm\` lines.
   - Check front-cover Scutari Ward lithograph sharpness and back-cover barcode alignment.
3. Once happy, click **Publish** and film a 15-second "real hands flipping pages" clip for Facebook, Instagram & YouTube!
`;
}

// =========================================================================
// MAIN COMPILER & HARD GATES
// =========================================================================

async function compileBook(args) {
  const meta = BOOK_META[args.unit];
  if (!meta) {
    throw new Error(`Unsupported unit "${args.unit}". Available: ${Object.keys(BOOK_META).join(', ')}`);
  }

  const mainPath = path.join(ROOT, 'data', 'rapid_recap', `${meta.unitId}.json`);
  const backPath = path.join(ROOT, 'data', 'rapid_recap', `card_backs_${meta.unitId}.json`);
  const data = JSON.parse(fs.readFileSync(mainPath, 'utf8'));
  const backJson = JSON.parse(fs.readFileSync(backPath, 'utf8'));
  const backMap = backJson.lessons || {};

  const outDir = args.outDir || path.join(DEFAULT_OUT_BASE, meta.unitId);
  fs.mkdirSync(outDir, { recursive: true });
  if (args.previewDir) fs.mkdirSync(args.previewDir, { recursive: true });

  console.log(`[KDP] Preparing 300-DPI cover, monochrome title & Source A images...`);
  const { colorUri, monoUri } = await prepareCoverImages(meta.coverImage);
  const sourceAUri = await prepareMonoPlate(meta.sourceAImage);
  const practiceSourceAUri = await prepareMonoPlate(meta.practiceSourceAImage);

  const interiorHtml = buildInteriorHtml({ data, meta, backMap, monoUri, sourceAUri, practiceSourceAUri });
  const totalPages = 5 + data.lessons.length * 2 + 17;
  const { html: coverHtml, dimensions: dims } = buildWrapCoverHtml({ data, meta, colorUri, totalPages });

  const tmpDir = path.join(ROOT, 'temp_backups', `kdp_tmp_${meta.unitId}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const interiorHtmlPath = path.join(tmpDir, 'interior.html');
  const coverHtmlPath = path.join(tmpDir, 'cover.html');
  fs.writeFileSync(interiorHtmlPath, interiorHtml, 'utf8');
  fs.writeFileSync(coverHtmlPath, coverHtml, 'utf8');

  const interiorFile = `${meta.fileBase}-Interior-${totalPages}p.pdf`;
  const coverFile = `${meta.fileBase}-Cover-${totalPages}p.pdf`;
  const interiorPdfPath = path.join(outDir, interiorFile);
  const coverPdfPath = path.join(outDir, coverFile);
  const listingMdPath = path.join(outDir, 'KDP_UPLOAD_LISTING_SHEET.md');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const problems = [];
  let longestIdx = 0;

  try {
    // 1. COMPILE & AUDIT INTERIOR PDF
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto(`file:///${interiorHtmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);

    // Find longest Knowledge Spread by rendered text volume
    const intAudit = await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.page'));
      const overflows = [];
      const badLines = [];
      const ksTextLengths = [];

      for (const pg of pages) {
        const pNo = Number(pg.getAttribute('data-page'));
        const kind = pg.getAttribute('data-kind');
        const ov = Math.max(0, pg.scrollHeight - pg.clientHeight);
        if (ov > 0) overflows.push({ page: pNo, kind, scrollH: pg.scrollHeight, clientH: pg.clientHeight, ov });

        if (kind === 'blurt') {
          const line = pg.querySelector('.row .line');
          if (line) {
            const mm = Number(((line.getBoundingClientRect().height * 25.4) / 96).toFixed(2));
            if (mm < 8.4 || mm > 8.6) badLines.push({ page: pNo, mm });
          }
        }
        if (kind === 'knowledge') {
          ksTextLengths.push({ page: pNo, len: (pg.innerText || '').length, lesson: pg.getAttribute('data-lesson') });
          // Verify no sub-card overflows its card box
          const cards = pg.querySelectorAll('.ks-card');
          cards.forEach((c, idx) => {
            if (c.scrollHeight > c.clientHeight + 2) {
              overflows.push({ page: pNo, kind: `ks-card-${idx}`, scrollH: c.scrollHeight, clientH: c.clientHeight, ov: c.scrollHeight - c.clientHeight });
            }
          });
        }
      }

      const bodyText = document.body.innerText || '';
      const banned = [
        { label: 'School identifier', re: new RegExp('meon' + 'cross', 'i') },
        { label: 'The History Department', re: /the history department/i },
        { label: 'A3 Saddle-Stitch', re: /a3\s*saddle-?stitch/i },
        { label: 'Pass 1', re: /\bpass\s*1\b/i },
        { label: 'Pass 2', re: /\bpass\s*2\b/i },
        { label: 'Chip:', re: /\bchip:/i },
      ];
      const bannedHits = banned.filter((b) => b.re.test(bodyText)).map((b) => b.label);

      ksTextLengths.sort((a, b) => b.len - a.len);
      return {
        totalPages: pages.length,
        overflows,
        badLines,
        bannedHits,
        longestKnowledge: ksTextLengths[0] || null,
      };
    });

    console.log('[KDP] INTERIOR AUDIT:', JSON.stringify(intAudit));
    if (intAudit.totalPages !== totalPages) problems.push(`Interior DOM page count ${intAudit.totalPages} !== ${totalPages}`);
    if (intAudit.overflows.length) problems.push(`Interior overflows: ${JSON.stringify(intAudit.overflows)}`);
    if (intAudit.badLines.length) problems.push(`Bad blurt line pitches: ${JSON.stringify(intAudit.badLines)}`);
    if (intAudit.bannedHits.length) problems.push(`Interior banned strings: ${intAudit.bannedHits.join(', ')}`);

    if (intAudit.longestKnowledge) {
      longestIdx = Math.floor((intAudit.longestKnowledge.page - 6) / 2);
    }

    if (args.previewDir) {
      const wanted = [
        [1, 'p01_title.png'],
        [2, 'p02_copyright.png'],
        [3, 'p03_how_to_use.png'],
        [4, 'p04_contents.png'],
        [5, 'p05_timeline.png'],
        [6, 'p06_spread01_knowledge.png'],
        [7, 'p07_spread01_blurt.png'],
        [48, 'p48_spread22_knowledge.png'],
        [58, 'p58_spread27_knowledge.png'],
        [59, 'p59_spread27_blurt.png'],
        [60, 'p60_big_picture.png'],
        [61, 'p61_retest.png'],
        [62, 'p62_exam_technique.png'],
        [63, 'p63_caps_glossary.png'],
        [64, 'p64_models_secA_q1_q2b.png'],
        [65, 'p65_models_secA_q2a.png'],
        [66, 'p66_models_secB_q3_q4.png'],
        [67, 'p67_models_secB_q5_q6.png'],
        [68, 'p68_practice_secA.png'],
        [69, 'p69_practice_secB.png'],
        [70, 'p70_practice_models_1.png'],
        [71, 'p71_practice_models_2.png'],
        [72, 'p72_practice_models_3.png'],
        [73, 'p73_practice_models_4.png'],
        [74, 'p74_practice_models_5.png'],
        [75, 'p75_practice_selfmark.png'],
        [76, 'p76_back_inside.png'],
      ];
      const longestLeft = 6 + 2 * longestIdx;
      if (longestLeft !== 6 && longestLeft !== 58) {
        wanted.push([longestLeft, `p${String(longestLeft).padStart(2, '0')}_longest_knowledge.png`]);
        wanted.push([longestLeft + 1, `p${String(longestLeft + 1).padStart(2, '0')}_longest_blurt.png`]);
      }
      for (const [pNo, fname] of wanted) {
        const el = await page.$(`.page[data-page="${pNo}"]`);
        if (el) {
          await el.screenshot({ path: path.join(args.previewDir, fname) });
        }
      }
    }

    await page.pdf({
      path: interiorPdfPath,
      width: `${TRIM_W_IN}in`,
      height: `${TRIM_H_IN}in`,
      printBackground: true,
      preferCSSPageSize: true,
    });
    await page.close();

    // 2. COMPILE & AUDIT WRAPAROUND COVER PDF
    const cPage = await browser.newPage();
    const pxW = Math.round(dims.coverWIn * 96);
    const pxH = Math.round(dims.coverHIn * 96);
    await cPage.setViewport({ width: pxW, height: pxH, deviceScaleFactor: 2 });
    await cPage.goto(`file:///${coverHtmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
    await cPage.evaluate(() => document.fonts.ready);

    const covAudit = await cPage.evaluate(() => {
      const wrap = document.querySelector('.wrap');
      const bc = document.querySelector('.kdp-barcode-reserve');
      const spine = document.querySelector('.spine-panel');
      const text = document.body.innerText || '';
      const banned = ['Meon' + 'cross', 'The History Department', 'A3 Saddle-Stitch', 'Pass 1', 'Pass 2', 'Chip:'];
      const bannedHits = banned.filter((b) => text.toLowerCase().includes(b.toLowerCase()));
      const img = document.querySelector('.fr-img-mat img');
      return {
        scrollOvY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        scrollOvX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        wrapW: wrap?.getBoundingClientRect().width || 0,
        wrapH: wrap?.getBoundingClientRect().height || 0,
        barcodeBg: bc ? getComputedStyle(bc).backgroundColor : 'missing',
        barcodeText: bc ? (bc.innerText || '').trim() : 'missing',
        spineText: spine ? (spine.innerText || '').trim() : 'missing',
        imgNaturalW: img?.naturalWidth || 0,
        imgNaturalH: img?.naturalHeight || 0,
        bannedHits,
      };
    });

    console.log('[KDP] COVER AUDIT:', JSON.stringify(covAudit));
    if (covAudit.scrollOvY > 1 || covAudit.scrollOvX > 1) problems.push(`Cover overflow: X=${covAudit.scrollOvX}, Y=${covAudit.scrollOvY}`);
    if (covAudit.barcodeBg !== 'rgb(255, 255, 255)' || covAudit.barcodeText !== '') problems.push(`Barcode zone not pure empty white: ${covAudit.barcodeBg} "${covAudit.barcodeText}"`);
    if (covAudit.spineText !== '') problems.push(`Spine must be empty for <79p book: "${covAudit.spineText}"`);
    if (covAudit.bannedHits.length) problems.push(`Cover banned strings: ${covAudit.bannedHits.join(', ')}`);

    if (args.previewDir) {
      await cPage.screenshot({ path: path.join(args.previewDir, 'cover_wrap.png'), fullPage: false });
    }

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

  // 3. VERIFY PDF BOXES VIA PDF-LIB
  const intBytes = fs.readFileSync(interiorPdfPath);
  const intDoc = await PDFDocument.load(intBytes);
  const intSize = intDoc.getPage(0).getSize();
  const intPagesActual = intDoc.getPageCount();
  console.log(`[KDP] Interior PDF: ${interiorPdfPath} (${intPagesActual}p, ${intSize.width.toFixed(2)}×${intSize.height.toFixed(2)} pt, ${(intBytes.length / 1024 / 1024).toFixed(2)} MB)`);
  if (intPagesActual !== totalPages) problems.push(`pdf-lib interior page count ${intPagesActual} !== ${totalPages}`);
  if (Math.abs(intSize.width - 595.28) > 1.5 || Math.abs(intSize.height - 841.89) > 1.5) {
    problems.push(`Interior PDF page box not A4: ${intSize.width}×${intSize.height} pt`);
  }

  const covBytes = fs.readFileSync(coverPdfPath);
  const covDoc = await PDFDocument.load(covBytes);
  const covSize = covDoc.getPage(0).getSize();
  const covPagesActual = covDoc.getPageCount();
  console.log(`[KDP] Cover PDF: ${coverPdfPath} (${covPagesActual}p, ${covSize.width.toFixed(2)}×${covSize.height.toFixed(2)} pt, ${(covBytes.length / 1024 / 1024).toFixed(2)} MB)`);
  if (covPagesActual !== 1) problems.push(`Cover PDF must be 1 page, got ${covPagesActual}`);
  if (Math.abs(covSize.width - dims.coverWPt) > 1.5 || Math.abs(covSize.height - dims.coverHPt) > 1.5) {
    problems.push(`Cover PDF box ${covSize.width}×${covSize.height} pt !== expected ${dims.coverWPt}×${dims.coverHPt} pt`);
  }

  // 4. WRITE KDP UPLOAD LISTING SHEET
  fs.writeFileSync(listingMdPath, buildListingSheetMd({ meta, data, dims, interiorFile, coverFile }), 'utf8');
  console.log(`[KDP] Listing sheet: ${listingMdPath}`);

  if (problems.length) {
    throw new Error(`KDP HARD GATES FAILED:\n- ${problems.join('\n- ')}`);
  }

  console.log(`[KDP] ✅ SUCCESS — ${meta.unitId} (${totalPages}p, spine ${dims.spineMm} mm, cover ${dims.coverWmm}×${dims.coverHmm} mm)`);
}

compileBook(parseArgs(process.argv.slice(2))).catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
