#!/usr/bin/env node
/**
 * scripts/generate_kdp_ebook_aplus_pack.mjs
 *
 * Generates dedicated Amazon KDP A+ Content PNG modules (exact 970 x 600 px)
 * for HistoryStep KINDLE DIGITAL GUIDES (eBooks) — zero write-in blurt line
 * confusion, crystal-clear format expectations, 1-tap audio links, hyperlinked
 * 120-Question quizzes, real rendered Kindle screens, and Kindle vs. Paperback
 * comparison table.
 *
 * Outputs exported to:
 *   G:\My Drive\HistoryStep Exports\kdp\<unitId>\ebook\a_plus\
 * Local previews mirrored to:
 *   temp_backups\kdp_ebook_aplus_<unitId>\
 *
 * Usage:
 *   node scripts/generate_kdp_ebook_aplus_pack.mjs
 *   node scripts/generate_kdp_ebook_aplus_pack.mjs --unit=edexcel_medicine
 *   node scripts/generate_kdp_ebook_aplus_pack.mjs --unit=weimar_nazi_germany
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const sharp = require('sharp');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_OUT_BASE = 'G:\\My Drive\\HistoryStep Exports\\kdp';

const UNITS = {
  edexcel_medicine: {
    unitId: 'edexcel_medicine',
    slug: 'edexcel-medicine',
    boardBadge: 'EDX · P1 · 11',
    paperShort: 'Paper 1 (1HI0/11)',
    pillTitle: 'Medicine Through Time',
    shortTitle: 'Medicine Through Time',
    subtitle: 'c1250–present & Western Front, 1914–18',
    topics: 27,
    facts: 243,
    audioLinksLabel: '27 1-Tap Audio Links',
    ktSpan: 'KT 1–KT 5',
    coverFile: 'HistoryStep-GCSE-Medicine-Through-Time-Kindle-Cover-1600x2560.jpg',
    otherUnitId: 'weimar_nazi_germany',
    otherTitle: 'Weimar & Nazi Germany',
    otherMeta: 'Paper 3 · 23 Topics · 120 Qs',
    otherCoverFile: 'HistoryStep-GCSE-Weimar-Nazi-Germany-Kindle-Cover-1600x2560.jpg',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_ebook_previews', 'edexcel_medicine'),
    alt1: 'For Edexcel GCSE Medicine Through Time Kindle digital guide topic card and 120-quiz screen',
    alt2: 'Free 1-minute British Studio audio recap and interactive Blurt mode on mobile',
    alt3: 'Inside Medicine Kindle ebook: notes, 120 quizzes, Grade 9 models and museum credits',
    alt4: 'Kindle Digital Guide vs A4 Blurt Paperback comparison chart for Edexcel GCSE History',
    creditsNote: 'Wellcome Scutari, IWM Q 5935 & Q 3995 — all PD / CC BY 4.0 with full credits.',
  },
  weimar_nazi_germany: {
    unitId: 'weimar_nazi_germany',
    slug: 'weimar-nazi-germany',
    boardBadge: 'EDX · P3 · 31',
    paperShort: 'Paper 3 (1HI0/31)',
    pillTitle: 'Weimar & Nazi Germany',
    shortTitle: 'Weimar & Nazi Germany',
    subtitle: '1918–1939 · Option 31',
    topics: 23,
    facts: 207,
    audioLinksLabel: '1-Tap Audio Links',
    ktSpan: 'KT 1–KT 4',
    coverFile: 'HistoryStep-GCSE-Weimar-Nazi-Germany-Kindle-Cover-1600x2560.jpg',
    otherUnitId: 'edexcel_medicine',
    otherTitle: 'Medicine Through Time',
    otherMeta: 'Paper 1 · 27 Topics · 120 Qs',
    otherCoverFile: 'HistoryStep-GCSE-Medicine-Through-Time-Kindle-Cover-1600x2560.jpg',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_ebook_previews', 'weimar_nazi_germany'),
    alt1: 'For Edexcel GCSE Weimar and Nazi Germany Kindle digital guide topic card and 120-quiz screen',
    alt2: 'Free 1-minute British Studio audio recap and interactive Blurt mode on mobile',
    alt3: 'Inside Weimar Kindle ebook: notes, 120 quizzes, Grade 9 models and museum credits',
    alt4: 'Kindle Digital Guide vs A4 Blurt Paperback comparison chart for Edexcel GCSE History',
    creditsNote: 'US NARA 1918, Rijksmuseum CC0 & NAC 1933 — all commercial PD with full credits.',
  },
  eee: {
    unitId: 'eee',
    slug: 'early-elizabethan-england',
    boardBadge: 'EDX · P2 · B4',
    paperShort: 'Paper 2 (1HI0/B4)',
    pillTitle: 'Early Elizabethan England',
    shortTitle: 'Early Elizabethan England',
    subtitle: '1558–1588 · Option B4',
    topics: 12,
    facts: 108,
    audioLinksLabel: '12 1-Tap Audio Links',
    ktSpan: 'KT 1–KT 3',
    coverFile: 'HistoryStep-GCSE-Early-Elizabethan-England-Kindle-Cover-1600x2560.jpg',
    otherUnitId: 'gcse_cold_war',
    otherTitle: 'The Cold War (1941–91)',
    otherMeta: 'Paper 2P · 12 Topics · 2 Mocks',
    otherCoverFile: 'HistoryStep-GCSE-Cold-War-Kindle-Cover-1600x2560.jpg',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_ebook_previews', 'eee'),
    alt1: 'For Edexcel GCSE Early Elizabethan England Kindle digital guide topic card and 120-quiz screen',
    alt2: 'For Edexcel Elizabethan England free 1-minute British Studio audio recap links on mobile',
    alt3: 'For Edexcel Elizabethan England Kindle guide notes, 120 quizzes, 2 mocks and credits',
    alt4: 'For Edexcel GCSE Kindle Digital Guide vs A4 Blurt Paperback comparison chart',
    creditsNote: 'Woburn Armada Portrait (c. 1588, PD) & 100% original HistoryStep prose and prompts.',
    mockTag: 'MODELS + 2 × 32M MOCKS',
    mockSub: '2026+ Exam Technique, Cap-Busters, worked models & TWO Unseen Paper 2B Mocks + Self-Mark.',
    mockTableLabel: 'Grade 9 Models + 2 Unseen Papers (32m)',
    writingPagesLabel: '12 exam writing pages',
  },
  gcse_cold_war: {
    unitId: 'gcse_cold_war',
    slug: 'gcse-cold-war-1941-1991',
    boardBadge: 'EDX · P2 · P4',
    paperShort: 'Paper 2 (1HI0/P4)',
    pillTitle: 'The Cold War (1941–91)',
    shortTitle: 'The Cold War',
    subtitle: '1941–1991 · Option P4',
    topics: 12,
    facts: 108,
    audioLinksLabel: '12 1-Tap Audio Links',
    ktSpan: 'KT 1–KT 3',
    coverFile: 'HistoryStep-GCSE-Cold-War-Kindle-Cover-1600x2560.jpg',
    otherUnitId: 'eee',
    otherTitle: 'Early Elizabethan England',
    otherMeta: 'Paper 2B · 12 Topics · 2 Mocks',
    otherCoverFile: 'HistoryStep-GCSE-Early-Elizabethan-England-Kindle-Cover-1600x2560.jpg',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_ebook_previews', 'gcse_cold_war'),
    alt1: 'For Edexcel GCSE Cold War 1941-91 Kindle digital guide topic card and 120-quiz screen',
    alt2: 'For Edexcel Cold War free 1-minute British Studio audio recap links on mobile',
    alt3: 'For Edexcel Cold War Kindle guide notes, 120 quizzes, 2 mocks and credits',
    alt4: 'For Edexcel GCSE Kindle Digital Guide vs A4 Blurt Paperback comparison chart',
    creditsNote: 'US NARA 198588 INF Treaty (1987, PD) & 100% original HistoryStep prose and prompts.',
    mockTag: 'MODELS + 2 × 32M MOCKS',
    mockSub: '2026+ Exam Technique, Cap-Busters, worked models & TWO Unseen Paper 2P Mocks + Self-Mark.',
    mockTableLabel: 'Grade 9 Models + 2 Unseen Papers (32m)',
    writingPagesLabel: '12 exam writing pages',
  },
  cme_new: {
    unitId: 'cme_new',
    slug: 'conflict-in-the-middle-east',
    boardBadge: 'EDX · P2 · P5',
    paperShort: 'Paper 2 (1HI0/P5)',
    pillTitle: 'Conflict in the Middle East',
    shortTitle: 'Conflict in the Middle East',
    subtitle: '1945–1995 · Option P5',
    topics: 16,
    facts: 144,
    audioLinksLabel: '16 1-Tap Audio Links',
    ktSpan: 'KT 1–KT 3',
    coverFile: 'HistoryStep-GCSE-Conflict-Middle-East-Kindle-Cover-1600x2560.jpg',
    otherUnitId: 'eee',
    otherTitle: 'Early Elizabethan England',
    otherMeta: 'Paper 2B · 12 Topics · 2 Mocks',
    otherCoverFile: 'HistoryStep-GCSE-Early-Elizabethan-England-Kindle-Cover-1600x2560.jpg',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_ebook_previews', 'cme_new'),
    alt1: 'For Edexcel GCSE Conflict in the Middle East Kindle digital guide topic card and quiz',
    alt2: 'For Edexcel Middle East 1945-95 free 1-minute British Studio audio recap links on mobile',
    alt3: 'For Edexcel Middle East Kindle guide notes, 120 quizzes, 2 mocks and audited credits',
    alt4: 'For Edexcel GCSE Kindle Digital Guide vs A4 Blurt Paperback comparison chart',
    creditsNote: 'US NARA 181393 Camp David Accords (1978, PD) & 100% balanced HistoryStep prose.',
    mockTag: 'MODELS + 2 × 32M MOCKS',
    mockSub: '2026+ Exam Technique, Cap-Busters, worked models & TWO Unseen Paper 2P Mocks + Self-Mark.',
    mockTableLabel: 'Grade 9 Models + 2 Unseen Papers (32m)',
    writingPagesLabel: '12 exam writing pages',
  },
  crime_punishment: {
    unitId: 'crime_punishment',
    slug: 'gcse-crime-punishment-c1000-present',
    boardBadge: 'EDX · P1 · 10',
    paperShort: 'Paper 1 (1HI0/10)',
    pillTitle: 'Crime & Punishment',
    shortTitle: 'Crime & Punishment',
    subtitle: 'c1000–present & Whitechapel, c1870–1900',
    topics: 21,
    facts: 189,
    audioLinksLabel: '21 1-Tap Audio Links',
    ktSpan: 'KT 1–KT 5',
    coverFile: 'HistoryStep-GCSE-Crime-and-Punishment-Kindle-Cover-1600x2560.jpg',
    otherUnitId: 'edexcel_medicine',
    otherTitle: 'Medicine Through Time',
    otherMeta: 'Paper 1 · 27 Topics · 120 Qs',
    otherCoverFile: 'HistoryStep-GCSE-Medicine-Through-Time-Kindle-Cover-1600x2560.jpg',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_ebook_previews', 'crime_punishment'),
    alt1: 'For Edexcel GCSE Crime and Punishment Kindle guide topic card and 120-quiz screen',
    alt2: 'For Edexcel Crime and Punishment free 1-minute British Studio audio recap links',
    alt3: 'For Edexcel Crime and Punishment Kindle notes, 120 quizzes, mock and 18 killer facts',
    alt4: 'For Edexcel GCSE Kindle Digital Guide vs A4 Blurt Paperback comparison chart',
    creditsNote: 'Bow Street 1808, Doré 1872, Punch 1888 & TNA MEPO 3/140 — all Public Domain.',
    mockTag: 'MODELS + 52M MOCK + 18 FACTS',
    mockSub: 'Q2(b) Archive Matcher, 1,000-Year Matrix, Grade 9 models, Unseen Paper 1 & 18 Facts.',
    mockTableLabel: 'Grade 9 Models + Unseen Paper 1 (52m)',
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fontUri(filename) {
  const abs = path.join(ROOT, 'public', 'fonts', filename);
  if (!fs.existsSync(abs)) throw new Error(`Missing font file: ${abs}`);
  return `data:font/woff2;base64,${fs.readFileSync(abs).toString('base64')}`;
}

async function toPngDataUri(absPath, maxWidth = 900) {
  if (!fs.existsSync(absPath)) throw new Error(`Missing required asset: ${absPath}`);
  const buf = await sharp(absPath)
    .resize({ width: maxWidth, fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toBuffer();
  return `data:image/png;base64,${buf.toString('base64')}`;
}

async function toJpgDataUri(absPath, maxWidth = 600) {
  if (!fs.existsSync(absPath)) throw new Error(`Missing required cover asset: ${absPath}`);
  const buf = await sharp(absPath)
    .resize({ width: maxWidth, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

function baseCss(loraUri, interUri) {
  return `
    @font-face {
      font-family: 'Lora';
      src: url('${loraUri}') format('woff2');
      font-weight: 400 700;
      font-style: normal;
    }
    @font-face {
      font-family: 'Inter';
      src: url('${interUri}') format('woff2');
      font-weight: 400 900;
      font-style: normal;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 970px;
      height: 600px;
      overflow: hidden;
      font-family: 'Inter', -apple-system, sans-serif;
      background: #faf7f0;
      color: #0f243e;
      -webkit-font-smoothing: antialiased;
    }
    .canvas {
      width: 970px;
      height: 600px;
      display: flex;
      flex-direction: column;
      background: #faf7f0;
      position: relative;
    }
    .mast {
      background: #0f243e;
      color: #ffffff;
      height: 52px;
      padding: 0 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 4px solid #d9a441;
      flex-shrink: 0;
    }
    .brand { display: flex; align-items: center; gap: 9px; }
    .brand img { width: 28px; height: 28px; border-radius: 6px; border: 1px solid rgba(217,164,65,0.65); }
    .brand-word { font-family: 'Lora', Georgia, serif; font-size: 19px; font-weight: 700; color: #ffffff; }
    .brand-word span { color: #d9a441; }
    .pill {
      background: #d9a441;
      color: #0f243e;
      font-size: 10.8px;
      font-weight: 800;
      letter-spacing: 0.07em;
      padding: 5px 12px;
      border-radius: 5px;
      text-transform: uppercase;
      white-space: nowrap;
    }
  `;
}

// MODULE 1 (970x600): Reflowable Kindle Digital Guide — NOT a Write-In Workbook
function htmlModule1({ cfg, logoUri, loraUri, interUri, ktUri, quizUri }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss(loraUri, interUri)}
    .hero { text-align: center; padding: 13px 30px 9px; }
    .kicker {
      display: inline-block; background: #0b4a8b; color: #ffffff;
      font-size: 9.8px; font-weight: 800; letter-spacing: 0.1em; padding: 3.5px 13px;
      border-radius: 99px; margin-bottom: 6px; text-transform: uppercase;
    }
    .hero h1 { font-family: 'Lora', Georgia, serif; font-size: 25.5px; line-height: 1.12; color: #0f243e; margin-bottom: 3px; }
    .hero p { font-size: 12.6px; color: #334155; }
    .stage {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px 26px 10px;
      gap: 22px;
    }
    .readers {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .tablet {
      width: 244px;
      height: 356px;
      background: #0b1220;
      border-radius: 16px;
      padding: 13px 10px 16px;
      border: 2px solid #1e293b;
      box-shadow: 0 14px 28px rgba(15,36,62,0.24);
      position: relative;
      display: flex;
      flex-direction: column;
    }
    .cam {
      width: 5px; height: 5px; border-radius: 50%; background: #475569;
      margin: 0 auto 6px;
    }
    .screen {
      flex: 1;
      background: #ffffff;
      border-radius: 5px;
      overflow: hidden;
      position: relative;
    }
    .screen img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .bezel-tag {
      position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%);
      background: rgba(15,36,62,0.93); color: #d9a441;
      font-size: 8.6px; font-weight: 800; letter-spacing: 0.06em;
      padding: 3.5px 9px; border-radius: 99px; white-space: nowrap;
      border: 1px solid #d9a441;
    }
    .cards { width: 386px; display: flex; flex-direction: column; gap: 11px; }
    .card {
      background: #ffffff;
      border: 1.5px solid #0f243e;
      border-left: 6px solid #d9a441;
      border-radius: 9px;
      padding: 11px 14px;
      box-shadow: 0 4px 12px rgba(15,36,62,0.06);
    }
    .card.blue { border-left-color: #0b4a8b; }
    .ch { display: flex; align-items: center; gap: 9px; margin-bottom: 4px; }
    .snum {
      width: 22px; height: 22px; border-radius: 50%; background: #0f243e; color: #d9a441;
      font-size: 11.5px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .card.blue .snum { background: #0b4a8b; color: #ffffff; }
    .ch b { font-size: 13.6px; color: #0f243e; }
    .card p { font-size: 11.3px; line-height: 1.38; color: #334155; }
    .foot {
      background: #0f243e; color: #ffffff; height: 42px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 11.5px; font-weight: 700;
    }
    .foot b { color: #d9a441; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}" alt="HistoryStep"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">${esc(cfg.boardBadge)} &middot; KINDLE DIGITAL GUIDE</div>
    </header>
    <div class="hero">
      <div class="kicker">REFLOWABLE EBOOK &middot; NOT A WRITE-IN WORKBOOK</div>
      <h1>Revise ${esc(cfg.shortTitle)} on Phone, Tablet or Kindle</h1>
      <p>Zero blank writing lines &mdash; built for calm digital reading, <b>1-tap audio links</b>, and instant tap-to-answer recall.</p>
    </div>
    <div class="stage">
      <div class="readers">
        <div class="tablet">
          <div class="cam"></div>
          <div class="screen">
            <img src="${ktUri}" alt="Topic card screen">
            <div class="bezel-tag">TOPIC CARD &middot; 1-TAP AUDIO</div>
          </div>
        </div>
        <div class="tablet">
          <div class="cam"></div>
          <div class="screen">
            <img src="${quizUri}" alt="120 quiz screen">
            <div class="bezel-tag">120 QUIZZES &middot; TAP TO ANSWER</div>
          </div>
        </div>
      </div>
      <div class="cards">
        <div class="card blue">
          <div class="ch"><span class="snum">1</span><b>Zero Blank Lines &mdash; Smooth Reflow</b></div>
          <p>Clean EPUB 3.0 formatting with scalable fonts and Dark / Sepia Mode support. <b>Want 8.5&nbsp;mm lined pages to write on?</b> Choose the matching <b>A4 Paperback</b> above.</p>
        </div>
        <div class="card">
          <div class="ch"><span class="snum">2</span><b>1-Tap British Studio Audio Links</b></div>
          <p>Every topic card links directly to its free <b>1-Min Studio Audio Recap</b> at historystep.co.uk &mdash; no QR scanning, no logins, no ads.</p>
        </div>
        <div class="card">
          <div class="ch"><span class="snum">3</span><b>Hyperlinked 120-Question Quiz</b></div>
          <p>Answer aloud or on scrap paper, tap <b>Check Answer &rarr;</b> to jump straight to that exact answer, then tap <b>&larr; Back to Question</b>.</p>
        </div>
      </div>
    </div>
    <footer class="foot">
      <span><b>${cfg.topics} Topic Cards</b> &middot; ${cfg.facts} Explained Facts</span>
      <span><b>120 Hyperlinked</b> Quiz Q&harr;A</span>
      <span><b>Wide Digital Edition &middot; Free Audio</b></span>
    </footer>
  </div>
  </body></html>`;
}

// MODULE 2 (970x600): Tap Any Topic Card for Free British Studio Audio & Interactive Blurt
function htmlModule2({ cfg, logoUri, loraUri, interUri, mobileColorUri }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss(loraUri, interUri)}
    .hero { text-align: center; padding: 11px 30px 6px; }
    .kicker {
      display: inline-block; background: #0f243e; color: #d9a441;
      font-size: 9.5px; font-weight: 800; letter-spacing: 0.1em; padding: 3px 11px;
      border-radius: 99px; margin-bottom: 5px; text-transform: uppercase;
    }
    .hero h1 { font-family: 'Lora', Georgia, serif; font-size: 23.5px; line-height: 1.12; color: #0f243e; margin-bottom: 2px; }
    .hero p { font-size: 12px; color: #334155; }
    .stage {
      position: relative;
      width: 924px;
      height: 416px;
      margin: 2px auto 0;
    }
    .card {
      position: absolute; width: 274px;
      background: #ffffff; border: 1.5px solid #0f243e; border-radius: 8px;
      padding: 9px 12px; box-shadow: 0 4px 12px rgba(15,36,62,0.07); z-index: 2;
    }
    .cl { left: 0; border-left: 5px solid #d9a441; }
    .cr { right: 0; border-right: 5px solid #d9a441; }
    .ch { display: flex; align-items: center; gap: 7px; margin-bottom: 3px; }
    .num {
      width: 20px; height: 20px; border-radius: 50%; background: #0f243e; color: #d9a441;
      font-size: 11px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .ch b { font-size: 12.2px; color: #0f243e; line-height: 1.15; }
    .card p { font-size: 10.4px; line-height: 1.32; color: #334155; }
    .phone {
      position: absolute; left: 357px; top: 2px; width: 210px; height: 412px;
      background: #0b1220; border-radius: 24px; padding: 14px 8px 11px;
      display: flex; flex-direction: column; align-items: center;
      border: 2px solid #1e293b; box-shadow: 0 14px 28px rgba(15,36,62,0.28); z-index: 1;
    }
    .notch { position: absolute; top: 5.5px; width: 48px; height: 5px; border-radius: 99px; background: #334155; }
    .screen { width: 194px; height: 387px; background: #fff; border-radius: 11px; overflow: hidden; }
    .screen img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .homebar { position: absolute; bottom: 4px; width: 58px; height: 3px; border-radius: 99px; background: #64748b; }
    .ov { position: absolute; inset: 0; width: 924px; height: 416px; z-index: 4; pointer-events: none; }
    .foot {
      margin-top: auto; background: #0f243e; color: #ffffff; height: 46px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
    }
    .ft b { display: block; font-size: 12px; color: #d9a441; }
    .ft span { font-size: 10.4px; color: #e2e8f0; }
    .fr { font-size: 10.8px; font-weight: 800; color: #d9a441; letter-spacing: 0.05em; text-align: right; white-space: nowrap; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}" alt="HistoryStep"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">FREE 1-TAP AUDIO &middot; ZERO LOGINS</div>
    </header>
    <div class="hero">
      <div class="kicker">DIRECT CLICKABLE LINKS INSIDE EVERY TOPIC CARD</div>
      <h1>Tap Any Topic Card for British Studio 1-Min Audio &amp; Interactive Blurt</h1>
      <p>No camera or QR scanning needed &mdash; tap straight from your Kindle, phone, or tablet into the free companion player:</p>
    </div>
    <div class="stage">
      <div class="card cl" style="top: 8px;">
        <div class="ch"><span class="num">1</span><b>Jump to Any Topic Instantly</b></div>
        <p>Switch lessons via the dropdown or filter by <b>${esc(cfg.ktSpan)}</b> in one tap.</p>
      </div>
      <div class="card cl" style="top: 148px;">
        <div class="ch"><span class="num">2</span><b>Synced With Every Card</b></div>
        <p>All 3 pillars, dates, <b>&rarr;</b> links &amp; Verdict highlight in time with the narrator.</p>
      </div>
      <div class="card cl" style="top: 292px;">
        <div class="ch"><span class="num">3</span><b>1-Min Audio &amp; Speed Control</b></div>
        <p>Tap <b>Play</b> and pick <b>0.8&times;&ndash;1.25&times;</b> speed &mdash; ideal on the bus or before bed.</p>
      </div>

      <div class="phone">
        <div class="notch"></div>
        <div class="screen"><img src="${mobileColorUri}" alt="HistoryStep mobile recap player"></div>
        <div class="homebar"></div>
      </div>

      <div class="card cr" style="top: 8px;">
        <div class="ch"><span class="num">4</span><b>Auto-Next &amp; 2-Min Story</b></div>
        <p>Leave <b>Auto-Next ON</b> for hands-free listening, or tap <b>2-Min Story</b> for the full story.</p>
      </div>
      <div class="card cr" style="top: 148px;">
        <div class="ch"><span class="num">5</span><b>Live Captions &amp; Stretch</b></div>
        <p>Follow synced captions word-for-word, or scroll for extra <b>Going Deeper</b> Grade 7&ndash;9 clues.</p>
      </div>
      <div class="card cr" style="top: 292px;">
        <div class="ch"><span class="num">6</span><b>Interactive Blurt Mode</b></div>
        <p>Tap <b>Blurt</b> to hide key facts on screen and recall aloud anywhere &mdash; tap to reveal!</p>
      </div>

      <svg class="ov" viewBox="0 0 924 416" xmlns="http://www.w3.org/2000/svg">
        <line x1="274" y1="59" x2="364" y2="59" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="274" y1="59" x2="364" y2="59" stroke="#0f243e" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="373,59 360,52 360,66" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <line x1="274" y1="205" x2="368" y2="205" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="274" y1="205" x2="368" y2="205" stroke="#0f243e" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="377,205 364,198 364,212" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <polyline points="274,348 318,348 318,379 378,379" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
        <polyline points="274,348 318,348 318,379 378,379" fill="none" stroke="#0f243e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="387,379 374,372 374,386" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <line x1="650" y1="42" x2="549" y2="42" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="650" y1="42" x2="549" y2="42" stroke="#0f243e" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="541,42 554,35 554,49" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <polyline points="650,205 606,205 606,352 558,352" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
        <polyline points="650,205 606,205 606,352 558,352" fill="none" stroke="#0f243e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="550,352 563,345 563,359" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <polyline points="650,358 606,358 606,399 459,399 459,393" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
        <polyline points="650,358 606,358 606,399 459,399 459,393" fill="none" stroke="#0f243e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="459,385 452,396 466,396" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>
    </div>
    <footer class="foot">
      <div class="ft">
        <b>Zero Logins &middot; Zero Ads &middot; Works 100% Offline Too</b>
        <span>Every topic card, quiz, model &amp; practice paper works 100% offline &mdash; audio links open historystep.co.uk.</span>
      </div>
      <div class="fr">100% MUSEUM ARCHIVES &middot; ZERO AI ARTWORK</div>
    </footer>
  </div>
  </body></html>`;
}

// MODULE 3 (970x600): Inside the Kindle Edition — 4 Real Rendered Screens
function htmlModule3({ cfg, logoUri, loraUri, interUri, ktUri, quizUri, modelUri, creditsUri, epubSizeLabel }) {
  const cards = [
    {
      img: ktUri,
      tag: `${cfg.topics} TOPIC CARDS + AUDIO`,
      title: '1-Min Knowledge & Verdicts',
      sub: `3 pillars, ${cfg.facts} explained facts, Verdict, Or argue counter-point & direct 1-tap audio links.`,
    },
    {
      img: quizUri,
      tag: '120 HYPERLINKED QUIZZES',
      title: 'Tap-to-Answer Jump Links',
      sub: `Quick-fire recall across ${cfg.ktSpan} + Mixed Challenge with Q → A → Back to Q links.`,
    },
    {
      img: modelUri,
      tag: cfg.mockTag || 'MODELS + 52M UNSEEN PAPER',
      title: 'Grade 9 Answers & Checklist',
      sub: cfg.mockSub || '2026+ Exam Technique, Cap-Busters, worked models & full Unseen Practice Paper + Self-Mark.',
    },
    {
      img: creditsUri,
      tag: 'ZERO AI ARTWORK',
      title: 'Audited Museum Credits',
      sub: `${cfg.creditsNote}`,
    },
  ];
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss(loraUri, interUri)}
    .hero { text-align: center; padding: 13px 28px 9px; }
    .hero h1 { font-family: 'Lora', Georgia, serif; font-size: 25px; line-height: 1.12; color: #0f243e; margin-bottom: 3px; }
    .hero p { font-size: 12.6px; color: #334155; }
    .grid {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
      padding: 6px 26px 14px;
    }
    .pcard {
      background: #ffffff;
      border: 1.5px solid #0f243e;
      border-top: 4px solid #d9a441;
      border-radius: 9px;
      padding: 9px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 6px 16px rgba(15,36,62,0.08);
    }
    .shot {
      height: 282px;
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      overflow: hidden;
      background: #f8fafc;
      margin-bottom: 9px;
    }
    .shot img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .tag {
      display: inline-block; align-self: flex-start;
      background: #0f243e; color: #d9a441;
      font-size: 8.3px; font-weight: 800; letter-spacing: 0.05em;
      padding: 2.5px 7px; border-radius: 4px; margin-bottom: 5px;
      white-space: nowrap;
    }
    .pcard h3 { font-family: 'Lora', Georgia, serif; font-size: 13.4px; color: #0f243e; margin-bottom: 3px; line-height: 1.15; }
    .pcard p { font-size: 10.3px; line-height: 1.32; color: #334155; }
    .foot {
      background: #0f243e; color: #ffffff; height: 39px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 11.4px; font-weight: 700;
    }
    .foot b { color: #d9a441; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}" alt="HistoryStep"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">REAL RENDERED KINDLE SCREENS &middot; ${esc(cfg.paperShort)}</div>
    </header>
    <div class="hero">
      <h1>Inside the Kindle Edition: 4 Real Rendered Screens</h1>
      <p>Actual EPUB 3.0 chapters &mdash; clean typography, interactive Table of Contents, and <b>Who&rsquo;s Who + 15 Anchor Dates</b>.</p>
    </div>
    <div class="grid">
      ${cards
        .map(
          (c) => `
      <div class="pcard">
        <div class="shot"><img src="${c.img}" alt="${esc(c.title)}"></div>
        <span class="tag">${esc(c.tag)}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.sub)}</p>
      </div>`,
        )
        .join('')}
    </div>
    <footer class="foot">
      <span>Aligned to <b>Pearson Edexcel GCSE (9&ndash;1) 2026+</b></span>
      <span>Fast download <b>(${esc(epubSizeLabel || 'under 1 MB on Kindle')})</b> &middot; Works on Phone, Tablet &amp; E-Ink</span>
    </footer>
  </div>
  </body></html>`;
}

// MODULE 4 (970x600): Kindle Digital Guide vs. A4 Paperback — Choose Your Format
function htmlModule4({ cfg, logoUri, loraUri, interUri, coverUri, otherCoverUri }) {
  const rows = [
    [`All ${cfg.topics} Topic Cards (${cfg.facts} explained specifics)`, '&#x2713;', '&#x2713;'],
    ['Free British Studio 1-Min Audio Recaps', '1-Tap Link', 'Scan QR'],
    ['120 Quick-Fire Quiz Qs + Full Answers', 'Tap-to-Answer', 'Printed Key'],
    [cfg.mockTableLabel || 'Grade 9 Models + Full Unseen Paper (52m)', '&#x2713;', '&#x2713;'],
    ['100% Museum Archives (Zero AI Artwork)', '&#x2713;', '&#x2713;'],
    ['Write-in 8.5 mm blank blurt pages (A4)', '<span class="no">&times; Digital</span>', '<span class="yes-txt">&#x2713; 8.5 mm A4</span>'],
    ['Reflowable Phone / Tablet / Kindle + Dark Mode', '<span class="yes-txt">&#x2713; Reflowable</span>', '<span class="no">&times; Print only</span>'],
  ];

  const renderCell = (val, isKindle) => {
    if (val === '&#x2713;') {
      return `<span class="${isKindle ? 'chk-yes' : 'chk-alt'}">&#x2713;</span>`;
    }
    if (val.startsWith('<span')) return val;
    return `<span class="chk-txt${isKindle ? ' is-k' : ''}">${val}</span>`;
  };

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss(loraUri, interUri)}
    .body {
      flex: 1;
      display: grid;
      grid-template-columns: 1.52fr 1fr;
      gap: 18px;
      padding: 16px 26px 14px;
      align-items: stretch;
    }
    .col-left, .col-right {
      background: #ffffff;
      border: 1.5px solid #0f243e;
      border-top: 5px solid #d9a441;
      border-radius: 10px;
      padding: 15px 17px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 6px 16px rgba(15,36,62,0.07);
    }
    h2 { font-family: 'Lora', Georgia, serif; font-size: 19.5px; color: #0f243e; margin-bottom: 3px; line-height: 1.15; }
    .sub { font-size: 11.2px; color: #475569; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; flex: 1; }
    th {
      font-size: 9.4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;
      padding: 7px 6px; border-bottom: 2px solid #0f243e; text-align: left;
      background: #f8fafc; color: #0f243e;
    }
    th.c, td.c { text-align: center; width: 112px; white-space: nowrap; }
    th.c-k { background: #0f243e; color: #d9a441; }
    td {
      font-size: 11px; line-height: 1.25; padding: 8px 6px;
      border-bottom: 1px solid #e2e8f0; color: #1e293b; vertical-align: middle;
    }
    tr:last-child td { border-bottom: none; }
    td.k-col { background: #fdfaf2; }
    .chk-yes {
      display: inline-flex; align-items: center; justify-content: center;
      width: 21px; height: 21px; border-radius: 50%;
      background: #0f243e; color: #d9a441; font-size: 12.5px; font-weight: 800;
    }
    .chk-alt {
      display: inline-flex; align-items: center; justify-content: center;
      width: 21px; height: 21px; border-radius: 50%;
      background: #e2e8f0; color: #0f243e; font-size: 12.5px; font-weight: 800;
    }
    .chk-txt { font-size: 10px; color: #475569; font-weight: 700; }
    .chk-txt.is-k { color: #0f243e; font-weight: 800; }
    .yes-txt { font-size: 10px; color: #0f5132; font-weight: 800; }
    .no { font-size: 10px; color: #64748b; font-weight: 700; }

    .series-covers {
      display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
      margin: 4px 0 10px;
      justify-items: center;
    }
    .scard { text-align: center; width: 100%; }
    .simg {
      width: 144px;
      height: 230.4px; /* exact 1:1.6 Kindle aspect ratio — ZERO cropping */
      margin: 0 auto 7px;
      border: 1.5px solid #0f243e;
      border-radius: 4px;
      overflow: hidden;
      background: #faf7f0;
      box-shadow: 0 8px 18px rgba(15,36,62,0.18);
    }
    .simg img { width: 100%; height: 100%; object-fit: contain; display: block; }
    .scard b { display: block; font-size: 11px; color: #0f243e; line-height: 1.2; }
    .scard span { display: block; font-size: 9.4px; color: #475569; margin-top: 2px; }
    .series-note {
      margin-top: auto;
      background: #0f243e; color: #ffffff;
      border-radius: 7px; padding: 10px 12px;
      border-left: 4px solid #d9a441;
      font-size: 10.6px; line-height: 1.38;
    }
    .series-note b { color: #d9a441; }
    .foot {
      background: #0f243e; color: #cbd5e1; height: 38px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 10.8px;
    }
    .foot b { color: #d9a441; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}" alt="HistoryStep"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">CHOOSE YOUR FORMAT &middot; KINDLE VS PAPERBACK</div>
    </header>
    <div class="body">
      <div class="col-left">
        <h2>Kindle Digital Guide vs. A4 Paperback</h2>
        <div class="sub">Same Grade 9 content &amp; free audio &mdash; pick digital portability or pen-and-paper blurting.</div>
        <table>
          <thead>
            <tr>
              <th>Feature</th>
              <th class="c c-k">Kindle Guide</th>
              <th class="c">A4 Paperback</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                ([label, kVal, pVal]) => `
              <tr>
                <td>${label}</td>
                <td class="c k-col">${renderCell(kVal, true)}</td>
                <td class="c">${renderCell(pVal, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div class="col-right">
        <h2>Kindle Digital Guide Series</h2>
        <div class="sub">Also available as Kindle Digital Guides:</div>
        <div class="series-covers">
          <div class="scard">
            <div class="simg"><img src="${coverUri}" alt="${esc(cfg.shortTitle)} Kindle Cover"></div>
            <b>${esc(cfg.shortTitle)}</b>
            <span>This eBook &middot; ${cfg.topics} Topics</span>
          </div>
          <div class="scard">
            <div class="simg"><img src="${otherCoverUri}" alt="${esc(cfg.otherTitle)} Kindle Cover"></div>
            <b>${esc(cfg.otherTitle)}</b>
            <span>${esc(cfg.otherMeta)}</span>
          </div>
        </div>
        <div class="series-note">
          <b>Prefer writing with a pen?</b> Tap the <b>Paperback</b> tab above for our matching <b>A4 Blurt Workbook</b> with spacious 8.5&nbsp;mm lined recall pages and ${esc(cfg.writingPagesLabel || '8 exam writing pages')}!
        </div>
      </div>
    </div>
    <footer class="foot">
      <span>Independent study guide aligned to <b>Pearson Edexcel GCSE (9&ndash;1) History</b> (not endorsed by Pearson/Edexcel).</span>
      <span><b>historystep.co.uk</b></span>
    </footer>
  </div>
  </body></html>`;
}

async function buildUnitKindleAPlus(unitId) {
  const cfg = UNITS[unitId];
  if (!cfg) throw new Error(`Unsupported unit: ${unitId}`);

  const outDir = path.join(DEFAULT_OUT_BASE, unitId, 'ebook', 'a_plus');
  const localDir = path.join(ROOT, 'temp_backups', `kdp_ebook_aplus_${unitId}`);
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(localDir, { recursive: true });

  const logoUri = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, 'public', 'icon-512.svg')).toString('base64')}`;
  const loraUri = fontUri('lora-normal-latin-_JOuMwr7Iw.woff2');
  const interUri = fontUri('inter-normal-latin-50SjIa1ZL7.woff2');

  const mobileColorUri = await toPngDataUri(path.join(ROOT, 'scripts', 'assets', 'kdp', `mobile_recap_${unitId}.png`), 700);
  const ktUri = await toPngDataUri(path.join(cfg.previewDir, '05_kt1.png'), 760);
  const quizUri = await toPngDataUri(path.join(cfg.previewDir, '10_quiz_questions.png'), 760);
  const modelUri = await toPngDataUri(path.join(cfg.previewDir, '07_worked_models.png'), 760);
  const creditsUri = await toPngDataUri(path.join(cfg.previewDir, '12_credits.png'), 760);
  const coverUri = await toJpgDataUri(path.join(DEFAULT_OUT_BASE, unitId, 'ebook', cfg.coverFile), 600);
  const otherCoverUri = await toJpgDataUri(
    path.join(DEFAULT_OUT_BASE, cfg.otherUnitId, 'ebook', cfg.otherCoverFile),
    600,
  );

  const epubDir = path.join(DEFAULT_OUT_BASE, unitId, 'ebook');
  const epubFile = fs.readdirSync(epubDir).find((f) => f.endsWith('.epub'));
  const epubMb = epubFile ? fs.statSync(path.join(epubDir, epubFile)).size / (1024 * 1024) : null;
  const epubSizeLabel = epubMb ? `~${epubMb.toFixed(2)} MB on Kindle` : 'under 1 MB on Kindle';

  const modules = [
    {
      file: '01_kindle_aplus_digital_guide_970x600.png',
      html: htmlModule1({ cfg, logoUri, loraUri, interUri, ktUri, quizUri }),
    },
    {
      file: '02_kindle_aplus_audio_links_970x600.png',
      html: htmlModule2({ cfg, logoUri, loraUri, interUri, mobileColorUri }),
    },
    {
      file: '03_kindle_aplus_inside_screens_970x600.png',
      html: htmlModule3({ cfg, logoUri, loraUri, interUri, ktUri, quizUri, modelUri, creditsUri, epubSizeLabel }),
    },
    {
      file: '04_kindle_aplus_format_comparison_970x600.png',
      html: htmlModule4({ cfg, logoUri, loraUri, interUri, coverUri, otherCoverUri }),
    },
  ];

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const renderedBuffers = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 970, height: 600, deviceScaleFactor: 2 });
    for (const m of modules) {
      const htmlPath = path.join(localDir, m.file.replace('.png', '.html'));
      fs.writeFileSync(htmlPath, m.html, 'utf8');
      await page.setContent(m.html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const raw = await page.screenshot({ fullPage: false });
      const exact = await sharp(raw)
        .resize(970, 600, { kernel: sharp.kernel.lanczos3 })
        .png({ compressionLevel: 9 })
        .toBuffer();
      const meta = await sharp(exact).metadata();
      if (meta.width !== 970 || meta.height !== 600) {
        throw new Error(`Module ${m.file} wrong size: ${meta.width}x${meta.height}`);
      }
      fs.writeFileSync(path.join(localDir, m.file), exact);
      fs.writeFileSync(path.join(outDir, m.file), exact);
      renderedBuffers.push(exact);
      console.log(`[KINDLE A+] Wrote ${m.file} (${meta.width}x${meta.height}, ${(exact.length / 1024).toFixed(0)} KB)`);
    }
    await page.close();
  } finally {
    await browser.close();
  }

  // Stitch vertical "From the Publisher" preview
  const gap = 24;
  const headerH = 54;
  const totalH = headerH + renderedBuffers.length * 600 + (renderedBuffers.length - 1) * gap + 24;
  const headerSvg = Buffer.from(
    `<svg width="970" height="${headerH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="970" height="${headerH}" fill="#ffffff"/>
      <text x="16" y="34" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#0f1111">From the Publisher — Kindle Edition</text>
      <line x1="0" y1="${headerH - 1}" x2="970" y2="${headerH - 1}" stroke="#e7e7e7" stroke-width="1"/>
    </svg>`,
  );
  const composites = [{ input: headerSvg, left: 0, top: 0 }];
  renderedBuffers.forEach((buf, idx) => {
    composites.push({ input: buf, left: 0, top: headerH + 12 + idx * (600 + gap) });
  });
  const stitched = await sharp({
    create: { width: 970, height: totalH, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite(composites)
    .png({ compressionLevel: 9 })
    .toBuffer();

  fs.writeFileSync(path.join(localDir, 'amazon_kindle_aplus_full_preview.png'), stitched);
  fs.writeFileSync(path.join(outDir, 'amazon_kindle_aplus_full_preview.png'), stitched);

  // Validate alt-text <= 100 chars
  for (const [k, v] of Object.entries({ alt1: cfg.alt1, alt2: cfg.alt2, alt3: cfg.alt3, alt4: cfg.alt4 })) {
    if (v.length > 100) throw new Error(`${unitId} ${k} exceeds 100 chars (${v.length}): ${v}`);
  }

  const guide = `# Amazon KDP Kindle A+ Content Upload Guide — ${cfg.shortTitle}

> **Dedicated Kindle Digital Guide pack:** 4 exact \`970 × 600 px\` PNG modules (zero write-in blurt line confusion, clear *Kindle vs. Paperback* comparison).
> **Do NOT reuse the Paperback A+ project for the Kindle \`B0…\` ASIN** — upload these 4 dedicated images as a separate A+ project so Kindle buyers know upfront it is a reflowable Digital Guide (no blank lines).

---

## Step-by-Step Upload (Once Kindle eBook Switches from *In review* → *Live*)

1. Go to **KDP → Marketing → A+ Content → Manage A+ Content → Start creating A+ Content** (select **Amazon.co.uk**).
2. Name the project: **\`${cfg.shortTitle} — Kindle Digital Guide\`**.
3. Click **Add Module → Standard Image Header With Text** four times (leave optional headline/body text boxes **blank** because all typography is designed crisply inside each graphic!):

| Slot | Upload File | Exact Image Keywords / Alt-Text (\`<= 100\` chars) |
| :---: | :--- | :--- |
| **Module 1** | \`01_kindle_aplus_digital_guide_970x600.png\` | \`${cfg.alt1}\` |
| **Module 2** | \`02_kindle_aplus_audio_links_970x600.png\` | \`${cfg.alt2}\` |
| **Module 3** | \`03_kindle_aplus_inside_screens_970x600.png\` | \`${cfg.alt3}\` |
| **Module 4** | \`04_kindle_aplus_format_comparison_970x600.png\` | \`${cfg.alt4}\` |

4. Click **Next: Apply ASINs** → paste **ONLY the Kindle eBook \`B0…\` ASIN** (shown on your KDP Bookshelf once *Live* — leave the Paperback ASIN on its existing Paperback A+ project!).
5. Click **Next: Review & Submit → Submit for approval** (Amazon typically approves within 2–5 working days).
`;
  fs.writeFileSync(path.join(outDir, 'KINDLE_A_PLUS_UPLOAD_GUIDE.md'), guide, 'utf8');
  console.log(`[KINDLE A+] ✅ Complete pack exported to ${outDir}`);
}

const argUnit = process.argv.find((a) => a.startsWith('--unit='))?.split('=')[1];
if (argUnit) {
  await buildUnitKindleAPlus(argUnit);
} else {
  await buildUnitKindleAPlus('edexcel_medicine');
  await buildUnitKindleAPlus('weimar_nazi_germany');
}
