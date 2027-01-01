#!/usr/bin/env node
/**
 * scripts/generate_kdp_mock_book.mjs
 *
 * HISTORYSTEP — Reusable B&W A4 Exam Practice & Unseen Mock Workbook Engine
 * (~85% reusable across Edexcel 1HI0 Paper 1, 2P, 2B, and 3 via ~15% per-unit configs
 *  in scripts/lib/kdp_mock_config_<slug>.mjs).
 *
 * Outputs to G:\My Drive\HistoryStep Exports\kdp\<cfg.outSubdir>\:
 *   1. Strict monochrome #000000 A4 Interior PDF (210 × 297 mm, No Bleed, 14 mm inner gutter)
 *   2. Exact-dimension Full-Colour Matte Wraparound Cover PDF (Midnight Authority pairing)
 *   3. COMMERCIAL_RIGHTS_AUDIT.json (hard-fail pre-emit audit)
 *   4. KDP_UPLOAD_LISTING_SHEET.md (ready-to-paste Amazon UK metadata)
 *   5. Optional high-resolution PNG previews (--preview=<dir>)
 *
 * Usage:
 *   node scripts/generate_kdp_mock_book.mjs --unit=edexcel_medicine [--out="<dir>"] [--preview="<dir>"]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { MEDICINE_MOCK_CONFIG } from './lib/kdp_mock_config_medicine.mjs';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');
const { auditKdpInteriorHtml } = require('./audit_kdp_exam_authenticity.cjs');
const { auditKdpCommercialRights } = require('./audit_kdp_commercial_rights.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_OUT_BASE = 'G:\\My Drive\\HistoryStep Exports\\kdp';

// Amazon KDP A4 Paperback (White Paper, B&W Interior, No Bleed)
const TRIM_W_IN = 8.27;
const TRIM_H_IN = 11.69;
const BLEED_IN = 0.125;
const SPINE_PER_PAGE_IN = 0.002252;
const MM_PER_IN = 25.4;

const MOCK_BOOK_CONFIGS = {
  edexcel_medicine: MEDICINE_MOCK_CONFIG,
  // Next Edexcel paired-drop configs plug straight in here (~15% per unit):
  // gcse_cold_war: COLD_WAR_MOCK_CONFIG,      // paperType: 'p2p' (4 × 12p w/ 6p writing booklets)
  // weimar_nazi_germany: WEIMAR_MOCK_CONFIG,  // paperType: 'p3'  (3 × 16p w/ 8p writing booklets)
  // eee: EEE_MOCK_CONFIG,                     // paperType: 'p2b' (4 × 12p w/ 6p writing booklets)
};

// Reusable blueprint presets across all 4 Edexcel 1HI0 paper formats
const PAPER_PROFILES = {
  p1: { label: 'Paper 1', durationMins: 80, marks: 52, spag: 4, mockCount: 3, pagesPerMock: 16, writingPages: 8, msPagesPerMock: 6 },
  p2p: { label: 'Paper 2P', durationMins: 55, marks: 32, spag: 0, mockCount: 4, pagesPerMock: 12, writingPages: 6, msPagesPerMock: 5 },
  p2b: { label: 'Paper 2B', durationMins: 55, marks: 32, spag: 0, mockCount: 4, pagesPerMock: 12, writingPages: 6, msPagesPerMock: 5 },
  p3: { label: 'Paper 3', durationMins: 90, marks: 52, spag: 4, mockCount: 3, pagesPerMock: 16, writingPages: 8, msPagesPerMock: 6 },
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
  const fontsDir = 'file:///c:/Projects/historystep/public/fonts';
  return `
    @font-face { font-family: 'Cinzel'; src: url('${fontsDir}/cinzel-normal-latin-Vu7gt79mT7.woff2') format('woff2'); font-weight: 400 900; font-style: normal; }
    @font-face { font-family: 'Lora'; src: url('${fontsDir}/lora-normal-latin-_JOuMwr7Iw.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
    @font-face { font-family: 'Lora'; src: url('${fontsDir}/lora-italic-latin-OuMw_LIftL.woff2') format('woff2'); font-weight: 400 700; font-style: italic; }
    @font-face { font-family: 'Inter'; src: url('${fontsDir}/inter-normal-latin-50SjIa1ZL7.woff2') format('woff2'); font-weight: 400 800; font-style: normal; }
  `;
}

function resolveDiskPath(relUrl) {
  const cleaned = String(relUrl || '').replace(/^\/+/, '');
  const rootCandidate = path.join(ROOT, cleaned);
  if (fs.existsSync(rootCandidate)) return rootCandidate;
  const pubCandidate = path.join(ROOT, 'public', cleaned.replace(/^public\//i, ''));
  if (fs.existsSync(pubCandidate)) return pubCandidate;
  throw new Error(`Image missing on disk: ${relUrl}`);
}

async function prepareImageUris(relUrl, { makeColor = false, maxW = 1600 } = {}) {
  const abs = resolveDiskPath(relUrl);
  const monoBuf = await sharp(abs)
    .rotate()
    .resize({ width: maxW, fit: 'inside', kernel: sharp.kernel.lanczos3, withoutEnlargement: true })
    .grayscale()
    .normalise()
    .linear(1.06, -6)
    .sharpen(0.45)
    .jpeg({ quality: 88 })
    .toBuffer();
  const monoUri = `data:image/jpeg;base64,${monoBuf.toString('base64')}`;

  if (!makeColor) return { monoUri, colorUri: null };
  const colorBuf = await sharp(abs)
    .rotate()
    .resize({ width: 1920, fit: 'inside', kernel: sharp.kernel.lanczos3, withoutEnlargement: false })
    .sharpen(0.55)
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
    .toBuffer();
  return { monoUri, colorUri: `data:image/jpeg;base64,${colorBuf.toString('base64')}` };
}

function historyStepMarkSvg({ light = false, size = 34 } = {}) {
  const step1 = light ? '#2DD4BF' : '#000000';
  const step2 = light ? '#F6CF78' : '#374151';
  const step3 = light ? '#FFFFFF' : '#6B7280';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">
    <rect x="0" y="0" width="40" height="40" rx="7" fill="${light ? '#0B172A' : '#FFFFFF'}" stroke="${light ? '#D9A441' : '#000000'}" stroke-width="2"/>
    <rect x="7" y="24" width="7" height="9" rx="1" fill="${step1}"/>
    <rect x="16.5" y="17" width="7" height="16" rx="1" fill="${step2}"/>
    <rect x="26" y="9" width="7" height="24" rx="1" fill="${step3}"/>
  </svg>`;
}

function buildPageMap(cfg) {
  const profile = PAPER_PROFILES[cfg.paperType];
  if (!profile) throw new Error(`Unsupported paperType: ${cfg.paperType}`);
  const mocksStart = 25;
  const mockBlocks = cfg.mocks.map((m, idx) => {
    const start = mocksStart + idx * profile.pagesPerMock;
    return {
      mockNum: m.mockNum,
      presetId: m.presetId,
      cover: start,
      srcA: start + 1,
      srcB: start + 2,
      secA: start + 3,
      secB: start + 4,
      plan: start + 5,
      writeStart: start + 6,
      writeEnd: start + 5 + profile.writingPages,
      timeLog: start + 14,
      fixIt: start + 15,
    };
  });
  const part4Start = mocksStart + cfg.mocks.length * profile.pagesPerMock; // 73
  const msBlocks = cfg.mocks.map((m, idx) => {
    const start = part4Start + 1 + idx * profile.msPagesPerMock; // 74, 80, 86
    return {
      mockNum: m.mockNum,
      presetId: m.presetId,
      p1: start,
      p2: start + 1,
      p3: start + 2,
      p4: start + 3,
      p5: start + 4,
      scorecard: start + 5,
    };
  });
  const tracker = part4Start + 1 + cfg.mocks.length * profile.msPagesPerMock; // 92
  const routine = tracker + 1; // 93
  const credits = tracker + 2; // 94
  const hubCrossSell = tracker + 3; // 95
  const backInside = tracker + 4; // 96
  return {
    mocksStart,
    mockBlocks,
    part4Start,
    msBlocks,
    tracker,
    routine,
    credits,
    hubCrossSell,
    backInside,
    totalPages: backInside,
  };
}

function pageSide(pageNo) {
  return pageNo % 2 === 0 ? 'verso' : 'recto';
}

function hdr(left, right) {
  return `<header class="mini-bar"><div class="brand">${left}</div><div class="mini-right">${right}</div></header>`;
}

function ftr(left, pageNo, totalPages) {
  return `<footer class="footer"><span>${left}</span><span>Page ${pageNo} of ${totalPages}</span></footer>`;
}

function linesHtml(count, cls = '') {
  return Array.from({ length: count }, () => `<div class="exw-line ${cls}"></div>`).join('');
}

// =========================================================================
// FRONT MATTER (pp. 1–3)
// =========================================================================
function renderTitlePage(cfg, coverMonoUri, pm) {
  return `
  <section class="page recto title-page" data-page="1" data-kind="title">
    <div class="tp-top-rule">
      <span class="tp-brand-wrap">${historyStepMarkSvg({ light: false, size: 22 })}<span>HISTORYSTEP</span></span>
      <span class="tp-series">${esc(cfg.seriesName.toUpperCase())}</span>
    </div>

    <div class="tp-main">
      <div class="tp-eyebrow">INDEPENDENT EXAM PRACTICE WORKBOOK &middot; ${esc(cfg.coverBoardBar.toUpperCase())}</div>
      <h1 class="tp-title">${esc(cfg.shortTitle)}</h1>
      <p class="tp-sub">${esc(cfg.coverSubtitle)}</p>
      <div class="tp-strap">${esc(cfg.coverStrap)} &middot; ${esc(cfg.coverYearPill)}</div>

      <figure class="tp-plate">
        <div class="tp-frame"><img src="${coverMonoUri}" alt="${esc(cfg.coverCaption)}"></div>
        <figcaption>${esc(cfg.frontCoverCaption)}</figcaption>
      </figure>

      <div class="tp-stats">
        <div class="tp-stat"><b>3</b><span>Unseen Paper 1s</span></div>
        <div class="tp-stat"><b>52 + 4</b><span>Marks + SPaG</span></div>
        <div class="tp-stat"><b>6</b><span>Model Masterclasses</span></div>
        <div class="tp-stat"><b>${pm.totalPages}</b><span>A4 Exam Pages</span></div>
      </div>
    </div>

    <div class="tp-owner-wrap">
      <div class="tp-owner-label">CANDIDATE &amp; CLASS RECORD</div>
      <div class="tp-owner">
        <div class="tp-field tp-wide"><span>Name:</span><span class="tp-line"></span></div>
        <div class="tp-field"><span>Class:</span><span class="tp-line"></span></div>
        <div class="tp-field"><span>Target Grade:</span><span class="tp-line"></span></div>
      </div>
    </div>

    <div class="tp-foot">
      <span>Edition ${esc(cfg.editionId)}</span>
      <span>Aligned nominatively to ${esc(cfg.specCode)} &middot; historystep.co.uk</span>
    </div>
  </section>`;
}

function renderCopyrightPage(cfg, pm) {
  const yr = new Date().getUTCFullYear();
  return `
  <section class="page verso info-page" data-page="2" data-kind="copyright">
    ${hdr('HistoryStep &middot; Publication Details &amp; Guidance', esc(cfg.specCode))}

    <div class="cp-grid-wrap">
      <div class="cp-card">
        <div class="sec-h">How to Use This Exam Practice Workbook <span>Structured 3-Stage Routine</span></div>
        <div class="cp-steps">
          <div class="cp-step">
            <span class="cp-snum">1</span>
            <div><b>Master the Blueprint &amp; Annotated Models (pp. 4&ndash;24)</b><p>Read the 80-minute timing clock, examiner traps, and side-by-side Developing vs Grade 8&ndash;9 annotated models before sitting Mock 1. Notice how specific context, purposeful NOP, and explicit links separate Level 2 from Level 4.</p></div>
          </div>
          <div class="cp-step">
            <span class="cp-snum">2</span>
            <div><b>Sit Each Unseen Mock Under Timed Conditions (pp. 25&ndash;72)</b><p>Set a quiet 80-minute timer, use a black ballpoint pen for realism, annotate Sources A and B directly in the margins, complete the 5-minute essay plan, and write inside the 8-page ruled booklet without consulting Part 4.</p></div>
          </div>
          <div class="cp-step">
            <span class="cp-snum">3</span>
            <div><b>Self-Mark, Log Targets &amp; Re-Write Weak Questions (pp. 73&ndash;93)</b><p>Mark script line-by-line with a green pen against the indicative points and Grade 8&ndash;9 answers. Scan each mock&rsquo;s QR code to open the private browser-based Mock Review Studio, record scores on p. ${pm.tracker}, and re-write your lowest-scoring question on the dedicated Fix-It page.</p></div>
          </div>
        </div>
      </div>

      <div class="cp-two-col">
        <div class="cp-box">
          <h3>For Parents &amp; Teachers</h3>
          <p>No specialist history degree is required to supervise this workbook. Use the <b>3-check rule</b> after any timed mock: (1) confirm every Q4 and Q5/Q6 covers <b>three distinct paragraphs</b>; (2) check both eras are named in Q3; (3) verify Q2(b) names one <b>specific archive</b> rather than vague &ldquo;army records&rdquo;.</p>
          <p><b>Writing implement guidance:</b> Best completed with ballpoint pen or pencil. Avoid wet felt-tips or heavy markers, which can show through standard uncoated workbook paper.</p>
        </div>
        <div class="cp-box">
          <h3>Paired With the Visual Revision Guide</h3>
          <p>This B&amp;W Exam Practice Workbook contains <b>zero repeated exam stems, quiz items, or content summaries</b> from the companion <i>${esc(cfg.companionGuide.title)}</i> (118 full-colour pages).</p>
          <p>Revise topic facts and audio recaps in the Visual Revision Guide first, then test full exam stamina under timed conditions here.</p>
        </div>
      </div>

      <div class="cp-qr-card">
        <div class="cp-qr-box">${qrSvg(cfg.mockHubUrl)}</div>
        <div>
          <div class="cp-kicker">INCLUDED DIGITAL COMPANION &middot; NO ACCOUNT &middot; ZERO DATA UPLOAD</div>
          <h3>HistoryStep Mock Review Studio</h3>
          <p>Scan this QR code (or visit <b>historystep.co.uk</b>) to access digital self-marking feedback matched to Paper 1 (1HI0/11). All scores remain private inside your own browser storage. Each individual mock scorecard (pp. ${pm.msBlocks.map((b) => b.scorecard).join(', ')}) carries a dedicated QR code with that paper&rsquo;s exact stems pre-loaded.</p>
        </div>
      </div>

      <div class="cp-imprint">
        <h3>Publication, Rights &amp; Independent Notice</h3>
        <p><b>${esc(cfg.bookTitle)}</b> &mdash; ${esc(cfg.kdpSubtitle)}.</p>
        <p>&copy; ${yr} HistoryStep (<b>historystep.co.uk</b> &middot; <b>contact@historystep.co.uk</b>). All original text, exam-style primary accounts, analytical frameworks, and page layouts are the intellectual property of HistoryStep. Archival images are cleared individually for worldwide commercial publication; full credits appear on page ${pm.credits}.</p>
        <p><b>Independent Publication Disclaimer:</b> ${esc(cfg.backCoverDisclaimer)} Pearson Edexcel is a trademark of Pearson Education Ltd. Reference to specification codes is nominative only, to identify the compatible GCSE examination.</p>
        <p><b>Edition:</b> ${esc(cfg.editionId)} &middot; First Edition (${yr}) &middot; Print format: A4 (210 &times; 297 mm) monochrome white paper, matte cover &middot; Zero AI-generated imagery.</p>
      </div>
    </div>

    ${ftr('HistoryStep &middot; Independent GCSE Exam Practice Workbook', 2, pm.totalPages)}
  </section>`;
}

function renderContentsPage(cfg, pm) {
  const rows = [
    ['Part 1', 'Paper 1 Blueprint & Exam Strategy', `pp. 4–8`, '80-min clock, tariff matrix, top 8 traps, archive picker, SPaG terms & 4-era grid'],
    ['Part 2', 'Annotated Worked Model Masterclass', 'pp. 9–24', 'Developing vs Grade 8–9 side-by-sides for Q1–Q6, drills & planning frames'],
    ['Part 3 · M1', 'Unseen Practice Paper 1 — Mock 1', `pp. ${pm.mockBlocks[0].cover}–${pm.mockBlocks[0].fixIt}`, cfg.mocks[0].themeTag],
    ['Part 3 · M2', 'Unseen Practice Paper 1 — Mock 2', `pp. ${pm.mockBlocks[1].cover}–${pm.mockBlocks[1].fixIt}`, cfg.mocks[1].themeTag],
    ['Part 3 · M3', 'Unseen Practice Paper 1 — Mock 3', `pp. ${pm.mockBlocks[2].cover}–${pm.mockBlocks[2].fixIt}`, cfg.mocks[2].themeTag],
    ['Part 4 · M1', 'Mock 1 Mark Scheme & Grade 8–9 Answers', `pp. ${pm.msBlocks[0].p1}–${pm.msBlocks[0].scorecard}`, 'Level descriptors, indicative points, models & QR scorecard'],
    ['Part 4 · M2', 'Mock 2 Mark Scheme & Grade 8–9 Answers', `pp. ${pm.msBlocks[1].p1}–${pm.msBlocks[1].scorecard}`, 'Level descriptors, indicative points, models & QR scorecard'],
    ['Part 4 · M3', 'Mock 3 Mark Scheme & Grade 8–9 Answers', `pp. ${pm.msBlocks[2].p1}–${pm.msBlocks[2].scorecard}`, 'Level descriptors, indicative points, models & QR scorecard'],
    ['Tracking', '3-Mock Progress Tracker & Action Plan', `p. ${pm.tracker}`, 'Compare Q-by-Q progress, shade bars & list priority SPaG terms'],
    ['Schedule', '7-Day Paired Revision Routine', `p. ${pm.routine}`, 'Co-ordinate Visual Revision Guide review with timed mock re-sits'],
    ['Credits', 'Commercial Picture & Source Credits', `p. ${pm.credits}`, 'Full archival licence, accession & HistoryStep IP register'],
    ['Hub & Series', 'Digital Hub, Colour Guide & Class Sets', `pp. ${pm.hubCrossSell}–${pm.backInside}`, 'Mock Review Studio QR, 118p paired edition & school orders'],
  ];

  return `
  <section class="page recto info-page" data-page="3" data-kind="contents">
    ${hdr('HistoryStep &middot; Contents &amp; Master Progress Record', esc(cfg.shortTitle))}

    <div class="pg-head">
      <div class="pg-kicker">WHOLE-WORKBOOK MAP &middot; ${pm.totalPages} PAGES</div>
      <h1>Contents &amp; Candidate Progress Tracker</h1>
      <p>Tick each section as you complete it and copy your final totals from pp. ${pm.msBlocks.map((b) => b.scorecard).join(', ')} into the master comparison table below.</p>
    </div>

    <table class="toc-tbl">
      <thead>
        <tr><th style="width:18mm;">Section</th><th style="width:62mm;">Title</th><th style="width:21mm;">Pages</th><th>What Is Inside</th></tr>
      </thead>
      <tbody>
        ${rows.map(([s, t, p, d]) => `<tr><td class="toc-sec">${esc(s)}</td><td class="toc-ttl">${esc(t)}</td><td class="toc-pg">${esc(p)}</td><td class="toc-d">${esc(d)}</td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:3.5mm;">Master Mock Score Comparison <span>Fill in after completing each paper under 80-minute exam conditions</span></div>
    <table class="score-master">
      <thead>
        <tr><th>Paper</th><th>Date Sat</th><th>Q1a/b (/4)</th><th>Q2a (/8)</th><th>Q2b (/4)</th><th>Q3 (/4)</th><th>Q4 (/12)</th><th>Q5/6 (/16)</th><th>SPaG (/4)</th><th>TOTAL (/52)</th><th>Est. Grade</th></tr>
      </thead>
      <tbody>
        ${[1, 2, 3].map((n) => `<tr><td><b>Mock ${n}</b></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td><b>&nbsp;&nbsp;/ 52</b></td><td></td></tr>`).join('')}
        <tr class="sm-target-line"><td><b>Target</b></td><td></td><td>/ 4</td><td>/ 8</td><td>/ 4</td><td>/ 4</td><td>/ 12</td><td>/ 16</td><td>/ 4</td><td><b>&nbsp;&nbsp;/ 52</b></td><td></td></tr>
      </tbody>
    </table>

    <div class="grade-ref-bar">
      <div><b>Notional Reference Boundaries (Edexcel 1HI0/11, June 2024–25):</b></div>
      <div class="grade-pills">
        <span><b>Grade 4:</b> 30–33 / 52</span>
        <span><b>Grade 7:</b> 40–42 / 52</span>
        <span><b>Grade 9:</b> 44–46 / 52</span>
      </div>
      <p>Boundaries shift slightly each exam series. Use individual question marks — not your overall grade alone — to identify where technique or content gaps cost marks.</p>
    </div>

    <div class="pair-note-strip">
      <b>Zero-Overlap Series Design:</b> Part 2 Worked Models and Part 3 Unseen Mocks 1–3 contain <b>zero repeated stems</b> with each other, zero overlap with the 8 sampler stems in the <i>118p Full-Colour Visual Revision Guide</i>, and zero direct repeats of June 2024–26 live Edexcel Paper 1 prompts on Unseen Mock slots.
    </div>

    ${ftr('HistoryStep &middot; historystep.co.uk', 3, pm.totalPages)}
  </section>`;
}

// =========================================================================
// PART 1: PAPER 1 BLUEPRINT & STRATEGY (pp. 4–8)
// =========================================================================
function renderBlueprintPage(cfg, pm) {
  const bp = cfg.blueprint;
  return `
  <section class="page verso info-page" data-page="4" data-kind="exam-technique">
    ${hdr('HistoryStep &middot; Part 1: Paper 1 Blueprint', '1HI0/11 &middot; 2026+')}

    <div class="part-banner">
      <div class="pb-kicker">PART 1 OF 4 &middot; PAPER 1 BLUEPRINT &amp; TIMING</div>
      <h1>Edexcel GCSE Paper 1: Structure &amp; 80-Minute Clock</h1>
      <p>${esc(bp.specNote)}.</p>
    </div>

    <div class="bp-stat-row">
      <div class="bp-stat"><b>1 hr 20 mins</b><span>Total Duration (80 mins)</span></div>
      <div class="bp-stat"><b>52 Marks</b><span>Incl. +4 SPaG (Q5/Q6 only)</span></div>
      <div class="bp-stat"><b>30% of GCSE</b><span>Weighted Before SPaG</span></div>
    </div>

    <div class="sec-h">Paper 1 Section Structure <span>Complete Section A first, then move cleanly to Section B</span></div>
    <table class="data-tbl">
      <thead><tr><th style="width:45mm;">Section</th><th>Assessed Unit</th><th style="width:28mm;">Marks</th><th style="width:20mm;">Time</th></tr></thead>
      <tbody>
        ${bp.sections.map((s) => `<tr><td><b>${esc(s.label)}</b><br><span class="tbl-sub">${esc(s.questions)}</span></td><td>${esc(s.topic)}</td><td><b>${esc(s.marks)}</b></td><td><b>${esc(s.time)}</b></td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:3.5mm;">80-Minute Exam-Room Pacing Clock <span>Move on strictly when each time window closes</span></div>
    <div class="clock-bar">
      ${bp.clockBars.map((b) => `<div style="width:${b.w};background:${b.shade};color:#fff;">${esc(b.txt)}</div>`).join('')}
    </div>
    <table class="data-tbl clock-tbl">
      <thead><tr><th style="width:22mm;">Clock</th><th style="width:36mm;">Task &amp; Marks</th><th>Exact Action in the Exam Hall</th></tr></thead>
      <tbody>
        ${bp.clockRows.map(([t, k, d]) => `<tr><td><b>${esc(t)}</b></td><td><b>${esc(k)}</b></td><td>${esc(d)}</td></tr>`).join('')}
      </tbody>
    </table>

    <div class="callout-mono">
      <b>KEY ASSESSMENT RULE &mdash; ZERO AO4:</b> ${esc(bp.aoNote)}
    </div>

    <div class="callout-outline">
      <b>Why Timing Discipline Wins Grades 7–9:</b> A polished 12-mark Q4 written in 28 minutes steals 10 minutes from Q5/Q6 (20 marks total). Finish Q1(a)&ndash;(b) inside 5 minutes and stop Q3 at 6 minutes so your final essay always receives its full 26 minutes plus a 5-minute SPaG check.
    </div>

    ${ftr('HistoryStep &middot; Part 1: Paper 1 Blueprint', 4, pm.totalPages)}
  </section>`;
}

function renderMatrixPage(cfg, pm) {
  const bp = cfg.blueprint;
  return `
  <section class="page recto info-page" data-page="5" data-kind="matrix">
    ${hdr('HistoryStep &middot; Part 1: Tariff &amp; Command-Word Matrix', esc(cfg.specCode))}

    <div class="pg-head">
      <div class="pg-kicker">ASSESSMENT OBJECTIVES &amp; SCORING RULES</div>
      <h1>Question-by-Question Matrix &amp; Command Words</h1>
      <p>Learn exactly what each question awards &mdash; and what scores zero &mdash; before writing a single practice answer.</p>
    </div>

    <table class="data-tbl matrix-tbl">
      <thead>
        <tr>
          <th style="width:20mm;">Q</th>
          <th style="width:17mm;">Marks / Time</th>
          <th style="width:18mm;">AO / Mode</th>
          <th style="width:38mm;">Typical Stem</th>
          <th>Full-Mark Requirement</th>
          <th style="width:36mm;">Common Cap / Trap</th>
        </tr>
      </thead>
      <tbody>
        ${bp.questionMatrix.map(([q, mk, tm, ao, st, req, tr]) => `<tr><td><b>${esc(q)}</b></td><td><b>${esc(mk)}</b><br><span class="tbl-sub">${esc(tm)}</span></td><td>${esc(ao)}</td><td><i>&ldquo;${esc(st)}&rdquo;</i></td><td>${esc(req)}</td><td>${esc(tr)}</td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4mm;">6 Essential Paper 1 Command Words <span>Underline the command word in every prompt before starting</span></div>
    <div class="cmd-grid">
      ${bp.commandWords.map(([w, d]) => `<div class="cmd-card"><b>${esc(w)}</b><p>${esc(d)}</p></div>`).join('')}
    </div>

    <div class="callout-mono">
      <b>THE THREE-ASPECT CEILING (Q4 &amp; Q5/Q6):</b> On Edexcel Paper 1, staying inside only the two printed stimulus bullet points without bringing a third distinct aspect of content caps strong writing at <b>8/12 on Q4</b> and <b>11/16 on Q5/Q6</b>. Always add one clearly separated own-knowledge paragraph.
    </div>

    ${ftr('HistoryStep &middot; Part 1: Command-Word Matrix', 5, pm.totalPages)}
  </section>`;
}

function renderTrapsPage(cfg, pm) {
  const bp = cfg.blueprint;
  return `
  <section class="page verso info-page" data-page="6" data-kind="traps">
    ${hdr('HistoryStep &middot; Part 1: Examiner Trap Register', esc(cfg.specCode))}

    <div class="pg-head">
      <div class="pg-kicker">COMMON MARK-LOSS PATTERNS</div>
      <h1>Top 8 Examiner Traps That Cap Paper 1 Marks</h1>
      <p>Review this checklist directly before sitting Mocks 1, 2, and 3. Avoiding these eight mistakes routinely protects 6 to 12 marks per paper.</p>
    </div>

    <div class="trap-grid">
      ${bp.traps.map(([h, b]) => `<div class="trap-card"><div class="trap-h">${esc(h)}</div><p>${esc(b)}</p></div>`).join('')}
    </div>

    <div class="sec-h" style="margin-top:4mm;">Pre-Submission Script Check (Final 3 Minutes) <span>Tick every item before closing your exam booklet</span></div>
    <div class="chk-matrix">
      <div><span class="chk-sq"></span> Q1(a) and Q1(b) answer two separate topics in 20–35 words each.</div>
      <div><span class="chk-sq"></span> Q2(a) evaluates Source A and Source B separately with zero comparison.</div>
      <div><span class="chk-sq"></span> Q2(b) quotes inside Source text and names one specific contemporary archive.</div>
      <div><span class="chk-sq"></span> Q3 names exact dated evidence from both centuries on the exact strand asked.</div>
      <div><span class="chk-sq"></span> Q4 covers three distinct causes with wrap-up links and zero conclusion.</div>
      <div><span class="chk-sq"></span> Only one essay (Q5 OR Q6) attempted, with three aspects &amp; criteria verdict.</div>
    </div>

    <div class="callout-outline">
      <b>Strands Check:</b> Before starting Q3, Q4, Q5, or Q6, circle the exact strand in the stem: <b>Causes</b> (why people fell ill) &middot; <b>Prevention</b> (stopping illness) &middot; <b>Treatment</b> (curing illness) &middot; <b>Care &amp; Hospitals</b> (nursing and access). Material from the wrong strand scores limited or zero credit.
    </div>

    ${ftr('HistoryStep &middot; Part 1: Examiner Traps', 6, pm.totalPages)}
  </section>`;
}

function renderArchivesSpagPage(cfg, pm) {
  const bp = cfg.blueprint;
  return `
  <section class="page recto info-page" data-page="7" data-kind="archives-spag">
    ${hdr('HistoryStep &middot; Part 1: Q2(b) Archives &amp; SPaG Bank', 'Western Front &amp; Specialist Terms')}

    <div class="pg-head">
      <div class="pg-kicker">SECTION A &amp; +4 SPaG REFERENCE</div>
      <h1>Q2(b) Real-Archive Picker &amp; 30-Term Spelling Bank</h1>
      <p>Match your follow-up question to one specific, authentic contemporary record &mdash; never generic &ldquo;medical records&rdquo; or &ldquo;history books&rdquo;.</p>
    </div>

    <table class="data-tbl arch-tbl">
      <thead><tr><th style="width:42mm;">Enquiry Focus</th><th style="width:62mm;">Specific Contemporary Archive</th><th>What Exact Data Inside Answers Row 2</th></tr></thead>
      <tbody>
        ${bp.archivePicker.map(([f, a, d]) => `<tr><td><b>${esc(f)}</b></td><td><b>${esc(a)}</b></td><td>${esc(d)}</td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4mm;">30 High-Value SPaG Specialist Terms <span>Assessed only on Q5 or Q6 (+4 marks) &mdash; cover and test tricky spellings</span></div>
    <table class="spag-bank">
      <tbody>
        ${bp.spagTerms.map((row) => `<tr>${row.map((w) => `<td>${esc(w)}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>

    <div class="callout-mono">
      <b>SPaG 4/4 RULE:</b> Spelling, punctuation, and grammar are awarded <b>only on Q5 or Q6</b>. To secure 4/4 rather than 2/4 or 3/4, spell proper nouns and specialist terms accurately (<i>penicillin, inoculation, anaesthetic, laissez-faire, miasma</i>), maintain clear paragraph breaks, and use consistent capital letters on dates and acts.
    </div>

    ${ftr('HistoryStep &middot; Part 1: Archives &amp; SPaG', 7, pm.totalPages)}
  </section>`;
}

function renderStrandsPage(cfg, pm) {
  const bp = cfg.blueprint;
  return `
  <section class="page verso info-page" data-page="8" data-kind="strands">
    ${hdr('HistoryStep &middot; Part 1: 4-Era Thematic Strand Grid', 'c1250–present Quick Reference')}

    <div class="pg-head">
      <div class="pg-kicker">SYNOPTIC REFERENCE SHEET</div>
      <h1>4-Era Thematic Strands, Factors &amp; Anchor Dates</h1>
      <p>Use this single-page chronology lock to prevent century slippage and keep Causes, Prevention, Treatment, and Care clearly separated in Section B.</p>
    </div>

    <table class="data-tbl strand-tbl">
      <thead><tr><th style="width:28mm;">Period</th><th>Causes</th><th>Prevention</th><th>Treatment</th><th>Care &amp; Hospitals</th></tr></thead>
      <tbody>
        ${bp.strandGrid.map((r) => `<tr><td><b>${esc(r.era)}</b></td><td>${esc(r.causes)}</td><td>${esc(r.prevention)}</td><td>${esc(r.treatment)}</td><td>${esc(r.care)}</td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:3.5mm;">5 Thematic Factors of Change &amp; Continuity <span>Use factors as paragraph themes in Q4 &amp; Q5/Q6</span></div>
    <ul class="factor-list">
      ${bp.factors.map((f) => `<li>${esc(f)}</li>`).join('')}
    </ul>

    <div class="sec-h" style="margin-top:3.5mm;">15 Core Anchor Dates <span>Rapid check prior to sitting each timed paper</span></div>
    <div class="dates-grid">
      ${bp.anchorDates.map(([y, l]) => `<div class="date-cell"><b>${esc(y)}</b><span>${esc(l)}</span></div>`).join('')}
    </div>

    ${ftr('HistoryStep &middot; Part 1: Strand &amp; Date Grid', 8, pm.totalPages)}
  </section>`;
}

// =========================================================================
// PART 2: ANNOTATED WORKED MODEL MASTERCLASS (pp. 9–24)
// =========================================================================
function renderPart2Opener(cfg, pm) {
  const wm = cfg.workedModels;
  return `
  <section class="page recto info-page" data-page="9" data-kind="part2-opener">
    ${hdr('HistoryStep &middot; Part 2: Worked Model Masterclass', 'Developing vs Grade 8–9')}

    <div class="part-banner">
      <div class="pb-kicker">PART 2 OF 4 &middot; ANNOTATED MODEL MASTERCLASS (pp. 9–24)</div>
      <h1>Developing vs Grade 8–9: Every Paper 1 Question Type</h1>
      <p>Every question format is paired with an authentic mid-band Developing response and a calibrated Grade 8–9 exemplar. None of these stems repeat in Mocks 1–3 or the companion Visual Revision Guide.</p>
    </div>

    <div class="sec-h">Model Masterclass Index <span>Study the examiner tags in the margins before reading each upgrade</span></div>
    <table class="data-tbl">
      <thead><tr><th style="width:24mm;">Question</th><th>Worked Model Stem (0% Overlap With Unseen Mocks)</th><th style="width:24mm;">Marks Shown</th><th style="width:18mm;">Pages</th></tr></thead>
      <tbody>
        <tr><td><b>Q1(a) &amp; Q1(b)</b></td><td>Thomas splint &amp; Casualty Clearing Station (CCS)</td><td>1/2 vs 2/2 each</td><td>p. 10</td></tr>
        <tr><td><b>Q2(a) Utility</b></td><td>Stretcher bearers &amp; evacuation transport (Sources A &amp; B)</td><td>4/8 vs 8/8</td><td>pp. 11–13</td></tr>
        <tr><td><b>Q2(b) Follow-Up</b></td><td>Following up Source A on stretcher-bearer problems</td><td>2/4 vs 4/4</td><td>p. 14</td></tr>
        <tr><td><b>Q3 Difference</b></td><td>Diagnosis: Medieval (c1250–1500) vs Modern (c1900+)</td><td>2/4 vs 4/4</td><td>p. 15</td></tr>
        <tr><td><b>Q4 Explain Why</b></td><td>Why surgery changed rapidly, c1800–c1900</td><td>7/12 vs 12/12</td><td>pp. 16–17</td></tr>
        <tr><td><b>Q5 Essay (+SPaG)</b></td><td>Pasteur’s Germ Theory (1861) &amp; causes, c1700–c1900</td><td>10/16+2 vs 16/16+4</td><td>pp. 18–19</td></tr>
        <tr><td><b>Clinics &amp; Drills</b></td><td>Mark-Jump Clinic, Warm-Up Drill, Plan Grid, SPaG &amp; Protocol</td><td>Applied Skills</td><td>pp. 20–24</td></tr>
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4mm;">6 Annotation Labels Used Throughout Part 2</div>
    <div class="legend-grid">
      <div class="leg-item"><span class="m-tag">CONTENT</span> Exact detail or brief quote drawn directly from inside a source.</div>
      <div class="leg-item"><span class="m-tag">CONTEXT</span> Specific dated own knowledge confirming or testing a source claim.</div>
      <div class="leg-item"><span class="m-tag">NOP</span> Nature, Origin, or Purpose actively explaining usefulness or limits.</div>
      <div class="leg-item"><span class="m-tag">ASPECT</span> Distinct historical point counting towards the 3-aspect requirement.</div>
      <div class="leg-item"><span class="m-tag">LINK</span> Explicit wrap-up tie back to the exact words of the question stem.</div>
      <div class="leg-item"><span class="m-tag">CRITERIA</span> Consistent yardstick weighing both sides from intro to conclusion.</div>
    </div>

    <div class="callout-mono">
      <b>Active Study Method:</b> Before reading each Grade 8–9 page, read the Developing answer and underline two exact weaknesses yourself. Then compare your notes against the margin diagnostics to train examiner judgement before attempting Mock 1 on page ${pm.mockBlocks[0].cover}.
    </div>

    ${ftr('HistoryStep &middot; Part 2: Model Masterclass', 9, pm.totalPages)}
  </section>`;
}

function renderModelQ1Page(cfg, pm) {
  const q1 = cfg.workedModels.q1;
  return `
  <section class="page verso info-page models-page" data-page="10" data-kind="models-secA-q1-q2b">
    ${hdr('HistoryStep &middot; Worked Model: Q1(a) &amp; Q1(b)', 'Section A &middot; 4 Marks (2 + 2)')}

    <div class="pg-head">
      <div class="pg-kicker">POINTS-BASED SHORT RESPONSE &middot; TARGET: 5 MINUTES</div>
      <h1>Q1(a) &amp; Q1(b): Describe One Feature</h1>
      <p>Each 2-mark item requires one valid feature [1m] plus one linked specific detail [1m]. Avoid writing long paragraphs or citing Sources A and B.</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q1(a) &amp; Q1(b)</span><span class="md-btitle">Worked Feature Pair (2 Distinct Western Front Topics)</span><span class="ex-marks">4 marks (2 + 2m)</span></div>
      <div class="md-stem">
        <b>1(a)</b> ${esc(q1.stemA)} [2 marks]<br>
        <b>1(b)</b> ${esc(q1.stemB)} [2 marks]
      </div>
      <div class="vs-grid">
        <div class="vs-col vs-dev">
          <div class="vs-h">DEVELOPING &middot; ${esc(q1.devAMark)} + ${esc(q1.devBMark)}</div>
          <div class="md-answer md-ans-compact">
            <p><b>1(a):</b> ${esc(q1.devA)}</p>
            <p class="vs-note">${esc(q1.devANote)}</p>
            <p style="margin-top:2.5mm;"><b>1(b):</b> ${esc(q1.devB)}</p>
            <p class="vs-note">${esc(q1.devBNote)}</p>
          </div>
        </div>
        <div class="vs-col vs-top">
          <div class="vs-h">GRADE 8–9 &middot; ${esc(q1.topAMark)} + ${esc(q1.topBMark)}</div>
          <div class="md-answer md-ans-compact">
            <p><b>1(a):</b> ${esc(q1.topA)}</p>
            <p class="vs-note">${esc(q1.topANote)}</p>
            <p style="margin-top:2.5mm;"><b>1(b):</b> ${esc(q1.topB)}</p>
            <p class="vs-note">${esc(q1.topBNote)}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="sec-h" style="margin-top:3.5mm;">The 2-Mark Sentence Formula <span>~25–35 words per part &mdash; crisp, specific, zero wasted words</span></div>
    <div class="formula-box">
      <div class="fm-part"><b>[1m] Valid Feature</b><span>Name one clear characteristic, place, role, or piece of equipment.</span></div>
      <div class="fm-arrow">+</div>
      <div class="fm-part"><b>[1m] Linked Detail</b><span>Add one concrete fact explaining how it worked, where it sat, or its measurable impact.</span></div>
      <div class="fm-arrow">=</div>
      <div class="fm-part fm-res"><b>2 / 2 Marks</b><span>Finish both parts in under 5 minutes.</span></div>
    </div>

    <div class="callout-mono" style="margin-top:3mm;">
      <b>Examiner Cap Reminder:</b> Giving a generic fact with no link to the named topic caps the item at <b>1/2</b>. Giving two unrelated features in Q1(a) still earns at most <b>2/2</b>, leaving less time for Q2(a) and the essay.
    </div>

    <div class="sec-h" style="margin-top:3.5mm;">Quick Self-Check: Spot the Missing Second Mark</div>
    <table class="data-tbl">
      <thead><tr><th>Draft Student Sentence</th><th style="width:16mm;">Mark</th><th>One-Phrase Fix for 2/2</th></tr></thead>
      <tbody>
        <tr><td>&ldquo;Mobile X-ray units were vans that took X-rays near the front.&rdquo;</td><td><b>1 / 2</b></td><td>Add: &ldquo;&hellip;allowing surgeons to locate deep shrapnel before operating.&rdquo;</td></tr>
        <tr><td>&ldquo;The Thomas splint was invented before the war by Hugh Owen Thomas.&rdquo;</td><td><b>1 / 2</b></td><td>Add its Western Front use: &ldquo;&hellip;cutting femur-fracture deaths from 80% to under 20%.&rdquo;</td></tr>
        <tr><td>&ldquo;Soldiers caught trench foot standing in waterlogged trenches.&rdquo;</td><td><b>1 / 2</b></td><td>Add prevention or symptom: &ldquo;&hellip;prevented by whale oil and dry socks every 12 hours.&rdquo;</td></tr>
      </tbody>
    </table>

    ${ftr('HistoryStep &middot; Part 2: Worked Model Q1(a)/(b)', 10, pm.totalPages)}
  </section>`;
}

function renderModelQ2SourcesPage(cfg, wmSourceAUri, pm) {
  const q2 = cfg.workedModels.q2;
  return `
  <section class="page recto info-page models-page" data-page="11" data-kind="models-secA-q2-stimuli">
    ${hdr('HistoryStep &middot; Worked Model: Q2(a) &amp; Q2(b) Sources', 'Section A &middot; Stimuli')}

    <div class="pg-head">
      <div class="pg-kicker">READ &amp; ANNOTATE BEFORE TURNING TO PAGE 12</div>
      <h1>Q2 Sources A &amp; B: Stretcher Bearers &amp; Evacuation</h1>
      <p><b>Q2(a):</b> ${esc(q2.stem)} Explain your answer, using Sources A and B and your knowledge of the historical context. <b>[8 marks]</b></p>
    </div>

    <div class="md-source-box md-src-photo-lg">
      <div class="md-src-prov"><b>${esc(q2.sourceAProv)}</b></div>
      <img src="${wmSourceAUri}" alt="${esc(q2.sourceAAlt)}">
    </div>

    <div class="md-source-box" style="margin-top:3mm;">
      <div class="md-src-prov"><b>${esc(q2.sourceBProv)}</b></div>
      <p class="src-quote">${esc(q2.sourceBText)}</p>
    </div>

    <div class="anno-prompt-box" style="margin-top:3mm;">
      <div class="sec-h" style="margin-bottom:1.8mm;">Annotation Warm-Up <span>Complete in pencil before reading pp. 12–14</span></div>
      <div class="anno-grid">
        <div><b>Source A — Content &amp; Context</b>${linesHtml(3, 'exw-line-sm')}</div>
        <div><b>Source A — Origin &amp; Purpose (NOP)</b>${linesHtml(3, 'exw-line-sm')}</div>
        <div><b>Source B — Content &amp; Context</b>${linesHtml(3, 'exw-line-sm')}</div>
        <div><b>Source B — Origin &amp; Purpose (NOP)</b>${linesHtml(3, 'exw-line-sm')}</div>
      </div>
    </div>

    ${ftr('HistoryStep &middot; Part 2: Q2 Stimuli (Model)', 11, pm.totalPages)}
  </section>`;
}

function renderModelQ2aDevPage(cfg, pm) {
  const q2 = cfg.workedModels.q2;
  return `
  <section class="page verso info-page models-page" data-page="12" data-kind="models-secA-q2a-dev">
    ${hdr('HistoryStep &middot; Worked Model: Q2(a) Developing', 'Level 2 &middot; 4 / 8 Marks')}

    <div class="pg-head">
      <div class="pg-kicker">ANNOTATION COMPARISON &middot; DEVELOPING SCRIPT (1 OF 2)</div>
      <h1>Q2(a) Developing Answer: 4 / 8 (Level 2)</h1>
      <p>Solid comprehension of both sources, yet held back by generic provenance, omissions-listing, thin context, and an unnecessary A-vs-B comparison.</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q2(a)</span><span class="md-btitle">Developing Response (Annotated)</span><span class="ex-marks">${esc(q2.devMark)}</span></div>
      <div class="md-stem">${esc(q2.stem)} [8 marks]</div>
      ${q2.devParas.map((p) => `
      <div class="anno-para-row">
        <div class="anno-para-txt"><b>${esc(p.label)}:</b> ${esc(p.text)}</div>
        <div class="anno-para-note note-dev">${esc(p.tag)}</div>
      </div>`).join('')}
    </div>

    <div class="sec-h" style="margin-top:4mm;">Examiner Diagnosis: Why This Answer Stalls at 4 / 8</div>
    <table class="data-tbl">
      <thead><tr><th style="width:28mm;">AO3 Strand</th><th style="width:52mm;">What Went Wrong Above</th><th>Exact Fix Needed for 8 / 8 (See p. 13)</th></tr></thead>
      <tbody>
        <tr><td><b>Content</b></td><td>Broadly states “hard work” and “no running water”.</td><td>Cite concrete details: 7 bearers wading knee-deep; 200 yards behind frontline; specific treatments.</td></tr>
        <tr><td><b>Own Knowledge</b></td><td>Adds zero dates, unit counts, or sector comparisons.</td><td>Weave in 16 bearers per battalion, 6-hour carries, zig-zag trenches, Arras chalk vs Ypres clay.</td></tr>
        <tr><td><b>NOP / Utility</b></td><td>Labels official photo “biased”; lists omitted hospitals; compares A vs B.</td><td>Explain <i>how</i> War Office censorship &amp; private operational purpose shape value without comparing.</td></tr>
      </tbody>
    </table>

    <div class="callout-outline">
      <b>Student Reflection Prompt:</b> Turn directly to page 13 and highlight every sentence where the Grade 8–9 script adds a concrete Western Front fact or uses NOP positively rather than dismissing the source.
    </div>

    ${ftr('HistoryStep &middot; Part 2: Q2(a) Developing (4/8)', 12, pm.totalPages)}
  </section>`;
}

function renderModelQ2aTopPage(cfg, pm) {
  const q2 = cfg.workedModels.q2;
  return `
  <section class="page recto info-page models-page" data-page="13" data-kind="models-secA-q2a">
    ${hdr('HistoryStep &middot; Worked Model: Q2(a) Grade 8–9', 'Level 3 &middot; 8 / 8 Marks')}

    <div class="pg-head">
      <div class="pg-kicker">ANNOTATION COMPARISON &middot; FULL-MARK EXEMPLAR (2 OF 2)</div>
      <h1>Q2(a) Grade 8–9 Answer: 8 / 8 (Level 3)</h1>
      <p>Notice two balanced, independent paragraphs weaving content, dated contextual knowledge, and purposeful NOP &mdash; zero comparison and zero parentheses.</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q2(a)</span><span class="md-btitle">Grade 8–9 Response (Annotated)</span><span class="ex-marks">${esc(q2.topMark)}</span></div>
      <div class="md-stem">${esc(q2.stem)} [8 marks]</div>
      <div class="md-answer">
        ${q2.topParas.map((p) => `<p><b>${esc(p.label)}:</b> ${esc(p.text)}</p>`).join('')}
      </div>
      <div class="tag-strip-list">
        ${q2.topParas.map((p) => `<div><b>${esc(p.label)} &mdash;</b> ${esc(p.tag)}</div>`).join('')}
      </div>
    </div>

    <div class="sec-h" style="margin-top:3.5mm;">AO3 Strand Check: 4 / 8 vs 8 / 8 Side-by-Side</div>
    <table class="data-tbl">
      <thead><tr><th style="width:26mm;">Criterion</th><th>Developing (4 / 8)</th><th>Grade 8–9 (8 / 8)</th></tr></thead>
      <tbody>
        <tr><td><b>Independence</b></td><td>Wastes final line comparing B vs A.</td><td>Evaluates A and B separately on their own merits.</td></tr>
        <tr><td><b>Context Depth</b></td><td>Repeats the photo caption with zero statistics.</td><td>Integrates 16 bearers, 6-hour carry, CCS 7–12 miles back, Arras contrast.</td></tr>
        <tr><td><b>Provenance</b></td><td>Calls photo “propaganda so biased”.</td><td>Explains censorship hides gore yet confirms Passchendaele mud &amp; typicality.</td></tr>
        <tr><td><b>Word Count</b></td><td>~139 words (underdeveloped context).</td><td>~245 words (exact calibrated 14-minute exam envelope).</td></tr>
      </tbody>
    </table>

    <div class="callout-mono">
      <b>Examiner Rule:</b> Do not write a conclusion declaring “Source B is more useful overall.” Edexcel awards zero marks for choosing a winner on Q2(a); spend those minutes deepening contextual knowledge on both sources.
    </div>

    ${ftr('HistoryStep &middot; Part 2: Q2(a) Grade 8–9 (8/8)', 13, pm.totalPages)}
  </section>`;
}

function renderModelQ2bPage(cfg, pm) {
  const q2 = cfg.workedModels.q2;
  return `
  <section class="page verso info-page models-page" data-page="14" data-kind="models-secA-q2b">
    ${hdr('HistoryStep &middot; Worked Model: Q2(b) Follow-Up', 'Section A &middot; 4 Marks')}

    <div class="pg-head">
      <div class="pg-kicker">4-ROW LINKED ENQUIRY &middot; TARGET: 6 MINUTES</div>
      <h1>Q2(b) Follow-Up: Developing vs Grade 8–9</h1>
      <p>Every row must feed cleanly into the next. In the exam, Q2(b) always follows up Source A or Source B from Q2(a) &mdash; never an extra third source.</p>
    </div>

    <div class="md-stem" style="margin-bottom:3mm;"><b>Prompt:</b> ${esc(q2.followUpStem)} [4 marks]</div>

    <div class="sec-h">Developing Response &mdash; ${esc(q2.q2bDevMark)}</div>
    <table class="data-tbl fu-tbl fu-dev">
      <tbody>
        ${q2.q2bDev.map(([l, v]) => `<tr><td class="fu-lbl">${esc(l)}</td><td>${esc(v)}</td></tr>`).join('')}
      </tbody>
    </table>
    <div class="vs-note-bar">${esc(q2.q2bDevNote)}</div>

    <div class="sec-h" style="margin-top:4.5mm;">Grade 8–9 Response &mdash; ${esc(q2.q2bTopMark)}</div>
    <table class="data-tbl fu-tbl fu-top">
      <tbody>
        ${q2.q2bTop.map(([l, v]) => `<tr><td class="fu-lbl">${esc(l)}</td><td>${esc(v)}</td></tr>`).join('')}
      </tbody>
    </table>
    <div class="vs-note-bar bar-top">${esc(q2.q2bTopNote)}</div>

    <div class="callout-mono">
      <b>4-Point Chain Check (Use on All Three Mocks):</b> (1) Quote content inside the source, <b>not</b> the provenance caption above it. (2) Keep your question tied directly to the enquiry words in the stem. (3) Name <b>one specific, real contemporary record</b> (see p. 7 Archive Picker). (4) Explain precisely what entries or statistics inside that record answer Row 2.
    </div>

    ${ftr('HistoryStep &middot; Part 2: Worked Model Q2(b)', 14, pm.totalPages)}
  </section>`;
}

function renderModelQ3Page(cfg, pm) {
  const q3 = cfg.workedModels.q3;
  return `
  <section class="page recto info-page models-page" data-page="15" data-kind="models-secB-q3">
    ${hdr('HistoryStep &middot; Worked Model: Q3 Comparison', 'Section B &middot; 4 Marks')}

    <div class="pg-head">
      <div class="pg-kicker">SIMILARITY / DIFFERENCE &middot; TARGET: 6 MINUTES</div>
      <h1>Q3 Comparison: Developing vs Grade 8–9</h1>
      <p>One clearly stated comparison backed by dated facts from both named eras secures full 4/4 marks. Do not write a second comparison at the expense of Q4.</p>
    </div>

    <div class="md-stem" style="margin-bottom:3mm;"><b>Prompt:</b> ${esc(q3.stem)} [4 marks]</div>

    <div class="vs-stack">
      <div class="vs-col vs-dev">
        <div class="vs-h">DEVELOPING RESPONSE &middot; ${esc(q3.devMark)}</div>
        <div class="md-answer md-ans-compact">
          <p>${esc(q3.devText)}</p>
          <p class="vs-note" style="margin-top:2mm;"><b>Why capped:</b> ${esc(q3.devNote)}</p>
        </div>
      </div>

      <div class="vs-col vs-top">
        <div class="vs-h">GRADE 8–9 RESPONSE &middot; ${esc(q3.topMark)}</div>
        <div class="md-answer md-ans-compact">
          <p>${esc(q3.topText)}</p>
          <p class="vs-note" style="margin-top:2mm;"><b>Why full marks:</b> ${esc(q3.topNote)}</p>
        </div>
      </div>
    </div>

    <div class="sec-h" style="margin-top:4mm;">3-Sentence Q3 Template</div>
    <table class="data-tbl">
      <thead><tr><th style="width:26mm;">Sentence</th><th>Role</th><th>Starter Phrase</th></tr></thead>
      <tbody>
        <tr><td><b>Sentence 1</b></td><td>Explicit comparison</td><td>&ldquo;One clear difference / similarity was that [Era 1] relied on&hellip;, whereas / while [Era 2]&hellip;&rdquo;</td></tr>
        <tr><td><b>Sentence 2</b></td><td>Era 1 exact proof</td><td>&ldquo;In [dates], [specific people, beliefs, laws, or methods].&rdquo;</td></tr>
        <tr><td><b>Sentence 3</b></td><td>Era 2 exact proof</td><td>&ldquo;By contrast / Similarly, in [dates], [specific people, laws, dates, or technology].&rdquo;</td></tr>
      </tbody>
    </table>

    <div class="callout-outline">
      <b>Common Error:</b> Mixing strands loses marks fast. If Q3 asks about <i>diagnosis</i>, do not drift into <i>vaccines</i> or <i>surgery</i>. Check the exact noun in the stem before writing Sentence 1.
    </div>

    ${ftr('HistoryStep &middot; Part 2: Worked Model Q3', 15, pm.totalPages)}
  </section>`;
}

function renderModelQ4DevPage(cfg, pm) {
  const q4 = cfg.workedModels.q4;
  return `
  <section class="page verso info-page models-page" data-page="16" data-kind="models-secB-q4-dev">
    ${hdr('HistoryStep &middot; Worked Model: Q4 Developing', 'Level 3 &middot; 7 / 12 Marks')}

    <div class="pg-head">
      <div class="pg-kicker">EXPLAIN WHY (CAUSATION) &middot; DEVELOPING SCRIPT (1 OF 2)</div>
      <h1>Q4 Developing Answer: 7 / 12 (Level 3)</h1>
      <p>Accurate knowledge of the two printed bullet points, yet capped below Level 4 because it covers only two aspects and wastes time ranking causes.</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q4</span><span class="md-btitle">Developing Response (Annotated)</span><span class="ex-marks">${esc(q4.devMark)}</span></div>
      <div class="md-stem">${esc(q4.stem)} [12 marks]</div>
      <div class="md-stim">You may use: &bull; ${esc(q4.bullets[0])} &bull; ${esc(q4.bullets[1])} &mdash; <i>You must also use information of your own.</i></div>
      ${q4.devParas.map((p, i) => `
      <div class="anno-para-row">
        <div class="anno-para-txt"><b>P${i + 1}:</b> ${esc(p)}</div>
        <div class="anno-para-note note-dev">${i === 0 ? 'ASPECT 1: Solid start, but thin date precision &amp; no explicit “Therefore…” link back to rapid change.' : i === 1 ? 'ASPECT 2: Mentions carbolic spray, yet omits 46% to 15% figure and ends descriptively.' : 'ZERO MARKS: Ranking conclusion earns nothing on Q4 — replace with Aspect 3 (asepsis)!'}</div>
      </div>`).join('')}
    </div>

    <div class="callout-mono" style="margin-top:3.5mm;">
      <b>EXAMINER DIAGNOSIS:</b> ${esc(q4.devNote)}
    </div>

    <div class="sec-h" style="margin-top:4mm;">Mark Upgrade Plan Before Reading Page 17</div>
    <table class="data-tbl">
      <thead><tr><th>Missing Element</th><th>Fix Added in the 12 / 12 Exemplar</th></tr></thead>
      <tbody>
        <tr><td><b>3rd distinct aspect</b></td><td>Replaces the wasted ranking conclusion with a full paragraph on 1880s+ aseptic operating theatres.</td></tr>
        <tr><td><b>Precise evidence</b></td><td>Adds ether comparison, 1853 Queen Victoria/Snow context, Glasgow Royal Infirmary, 46% to 15%, steam sterilisers.</td></tr>
        <tr><td><b>PEEL wrap-up links</b></td><td>Closes every paragraph echoing the exact question words: “Therefore, surgery changed rapidly because…”</td></tr>
      </tbody>
    </table>

    ${ftr('HistoryStep &middot; Part 2: Q4 Developing (7/12)', 16, pm.totalPages)}
  </section>`;
}

function renderModelQ4TopPage(cfg, pm) {
  const q4 = cfg.workedModels.q4;
  return `
  <section class="page recto info-page models-page" data-page="17" data-kind="models-secB-q3-q4">
    ${hdr('HistoryStep &middot; Worked Model: Q4 Grade 8–9', 'Level 4 &middot; 12 / 12 Marks')}

    <div class="pg-head">
      <div class="pg-kicker">EXPLAIN WHY (CAUSATION) &middot; FULL-MARK EXEMPLAR (2 OF 2)</div>
      <h1>Q4 Grade 8–9 Answer: 12 / 12 (Level 4)</h1>
      <p>Strictly three developed causation paragraphs covering three distinct aspects &mdash; zero intro, zero conclusion, zero wasted lines.</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q4</span><span class="md-btitle">Grade 8–9 Response (Annotated)</span><span class="ex-marks">${esc(q4.topMark)}</span></div>
      <div class="md-stem">${esc(q4.stem)} [12 marks]</div>
      <div class="md-stim">You may use: &bull; ${esc(q4.bullets[0])} &bull; ${esc(q4.bullets[1])} &mdash; <i>You must also use information of your own.</i></div>
      <div class="md-answer">
        ${q4.topParas.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>
      <div class="tag-strip-list">
        <div><b>P1 &mdash;</b> ASPECT 1 (Anaesthetics): 1846 ether contrast, 1847 chloroform, 1853 Victoria + explicit causal link.</div>
        <div><b>P2 &mdash;</b> ASPECT 2 (Antisepsis): 1861 Pasteur link, 1865 Lister, 46% to 15% mortality drop + explicit causal link.</div>
        <div><b>P3 &mdash;</b> ASPECT 3 (Asepsis — own knowledge): late 1880s steam sterilisers, rubber gloves, masks + explicit causal link.</div>
      </div>
    </div>

    <div class="callout-mono">
      <b>Why This Hits Full 12 / 12 (~266 words):</b> ${esc(q4.topNote)}
    </div>

    ${ftr('HistoryStep &middot; Part 2: Q4 Grade 8–9 (12/12)', 17, pm.totalPages)}
  </section>`;
}

function renderModelQ5DevPage(cfg, pm) {
  const q5 = cfg.workedModels.q5;
  return `
  <section class="page verso info-page models-page" data-page="18" data-kind="models-secB-q5-dev">
    ${hdr('HistoryStep &middot; Worked Model: Q5 Essay Developing', 'Level 3 &middot; 10 / 16 + 2 SPaG')}

    <div class="pg-head">
      <div class="pg-kicker">EVALUATIVE ESSAY (+4 SPaG) &middot; DEVELOPING SCRIPT (1 OF 2)</div>
      <h1>Q5 Developing Answer: 10 / 16 + 2 SPaG (Level 3)</h1>
      <p>Solid factual recall of Pasteur and Koch, yet capped at Level 3 by two aspects only, no sustained judgement criterion, and a fence-sitting conclusion.</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q5</span><span class="md-btitle">Developing Response (Annotated)</span><span class="ex-marks">${esc(q5.devMark)}</span></div>
      <div class="md-stem">${esc(q5.stem)} [16 + 4 SPaG]</div>
      <div class="md-stim">You may use: &bull; ${esc(q5.bullets[0])} &bull; ${esc(q5.bullets[1])} &mdash; <i>You must also use information of your own.</i></div>
      ${q5.devParas.map((p, i) => `
      <div class="anno-para-row">
        <div class="anno-para-txt"><b>P${i + 1}:</b> ${esc(p)}</div>
        <div class="anno-para-note note-dev">${i === 0 ? 'WEAK INTRO: No yardstick explaining how “main reason” will be judged; misses Four Humours &amp; fermentation.' : i === 1 ? 'ASPECT 2 ONLY: Good Koch facts, but lacks comparison against Pasteur’s breakthrough and misses 3rd aspect.' : 'FENCE-SITTING: “Somewhat agree with both sides” earns weak AO2. Choose a clear line!'}</div>
      </div>`).join('')}
    </div>

    <div class="callout-mono" style="margin-top:3.5mm;">
      <b>EXAMINER DIAGNOSIS:</b> ${esc(q5.devNote)}
    </div>

    <div class="sec-h" style="margin-top:4mm;">3 Structural Fixes Turning 10/16+2 Into 16/16+4</div>
    <table class="data-tbl">
      <thead><tr><th style="width:34mm;">Habit to Fix</th><th>Why Examiners Hold Back Marks</th><th>Upgrade Shown on p. 19</th></tr></thead>
      <tbody>
        <tr><td><b>Criteria-free intro</b></td><td>Readers cannot tell what counts as “main reason”.</td><td>Opens with explicit yardstick: “overturning false beliefs”.</td></tr>
        <tr><td><b>Two-aspect cap</b></td><td>Even strong essays stall at 11/16 max without Aspect 3.</td><td>Adds Aspect 3 on lenses (1830), Snow (1854) &amp; British debate.</td></tr>
        <tr><td><b>Basic vocabulary</b></td><td>Repetition (“very important”) caps SPaG at 2/4.</td><td>Uses <i>spontaneous generation, fermentation, pathogens, achromatic</i>.</td></tr>
      </tbody>
    </table>

    ${ftr('HistoryStep &middot; Part 2: Q5 Developing (10/16 + 2)', 18, pm.totalPages)}
  </section>`;
}

function renderModelQ5TopPage(cfg, pm) {
  const q5 = cfg.workedModels.q5;
  return `
  <section class="page recto info-page models-page" data-page="19" data-kind="models-secB-q5-q6">
    ${hdr('HistoryStep &middot; Worked Model: Q5 Essay Grade 8–9', 'Level 4 &middot; 16 / 16 + 4 SPaG')}

    <div class="pg-head">
      <div class="pg-kicker">EVALUATIVE ESSAY (+4 SPaG) &middot; FULL-MARK EXEMPLAR (2 OF 2)</div>
      <h1>Q5 Grade 8–9 Answer: 16 / 16 + 4 SPaG (Level 4)</h1>
      <p>One consistent criterion runs from opening sentence to final verdict across three distinct aspects (~349 words, zero parentheses).</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q5</span><span class="md-btitle">Grade 8–9 Response (Annotated)</span><span class="ex-marks">${esc(q5.topMark)}</span></div>
      <div class="md-stem">${esc(q5.stem)} [16 + 4 SPaG]</div>
      <div class="md-stim">You may use: &bull; ${esc(q5.bullets[0])} &bull; ${esc(q5.bullets[1])} &mdash; <i>You must also use information of your own.</i></div>
      <div class="md-answer md-answer-essay">
        ${q5.topParas.map((p) => `<p><span class="md-tag-inline">${esc(p.tag)}</span> ${esc(p.text)}</p>`).join('')}
      </div>
    </div>

    <div class="sec-h" style="margin-top:3mm;">Why This Earns Full 16 / 16 + 4 / 4 SPaG</div>
    <div class="two-col-mini">
      <div><b>AO2 Judgement (10m):</b> Clear criterion (“overturning false beliefs”) tested in every paragraph — never neutral or fence-sitting.</div>
      <div><b>AO1 Knowledge (6m):</b> Three separated aspects (Pasteur 1861–65, Koch 1876–83, lenses/Snow/Bastian debate in Britain).</div>
      <div><b>Strict Scope:</b> Remains locked on <i>causes of disease, c1700–c1900</i> without drifting into penicillin or 1948 NHS.</div>
      <div><b>SPaG (4m):</b> Consistent accuracy plus specialist terms (<i>spontaneous generation, fermentation, pathogens, microbiology</i>).</div>
    </div>

    ${ftr('HistoryStep &middot; Part 2: Q5 Grade 8–9 (16/16 + 4)', 19, pm.totalPages)}
  </section>`;
}

function renderPart2ClinicPage(cfg, pm) {
  return `
  <section class="page verso info-page" data-page="20" data-kind="clinic">
    ${hdr('HistoryStep &middot; Part 2: Mark-Jump Diagnostic Clinic', '3 High-Yield Upgrades')}

    <div class="pg-head">
      <div class="pg-kicker">FROM GRADE 5 TO GRADE 8–9</div>
      <h1>3-Habit Mark-Jump Clinic</h1>
      <p>Across real GCSE History scripts, three repeatable writing habits account for the widest score gap between Level 2–3 and top Level 4.</p>
    </div>

    <div class="clinic-card">
      <div class="cc-h">HABIT 1 &middot; Generic NOP &rarr; Purposeful NOP (Worth +3–4 Marks on Q2a)</div>
      <div class="cc-grid">
        <div class="cc-bad"><b>Before (Generic / Capped)</b><p>&ldquo;This photo is from 1916 so it is reliable because it was taken at the time, but it might be biased propaganda.&rdquo;</p></div>
        <div class="cc-good"><b>After (Purposeful / Top Level)</b><p>&ldquo;Taken by War Office photographer Brooke to reassure civilians, the staged framing explains why no live gas appears, yet still confirms real issued PH hood design.&rdquo;</p></div>
      </div>
    </div>

    <div class="clinic-card">
      <div class="cc-h">HABIT 2 &middot; Two Bullet Points &rarr; Three Distinct Aspects (Unlocks Top Band on Q4 &amp; Q5/Q6)</div>
      <div class="cc-grid">
        <div class="cc-bad"><b>Before (Capped at 8/12 or 11/16)</b><p>Writes one long paragraph on Bullet 1 and one on Bullet 2, then adds a short summary repeating both bullets.</p></div>
        <div class="cc-good"><b>After (Unlocks 12/12 or 16/16)</b><p>Adds a third cleanly separated paragraph from own knowledge (e.g. aseptic surgery, Bastian debate, or 1867 franchise) with its own dated evidence and wrap-up link.</p></div>
      </div>
    </div>

    <div class="clinic-card">
      <div class="cc-h">HABIT 3 &middot; Fence-Sitting &rarr; Criteria-Driven Verdict (Worth +4–5 Marks on Q5/Q6)</div>
      <div class="cc-grid">
        <div class="cc-bad"><b>Before (Neutral / Level 2–3)</b><p>&ldquo;Both factors were very important in different ways, so I partly agree and partly disagree with the statement.&rdquo;</p></div>
        <div class="cc-good"><b>After (Sustained Criteria / Level 4)</b><p>&ldquo;Judged by nationwide, compulsory protection, the 1875 Act outperformed Snow’s local study because it forced every council in England and Wales to build sewers.&rdquo;</p></div>
      </div>
    </div>

    <div class="sec-h" style="margin-top:3.5mm;">Choosing a Strong Judgement Criterion for Q5 or Q6</div>
    <table class="data-tbl">
      <thead><tr><th style="width:42mm;">Essay Focus</th><th>Strong Yardstick Phrase (Use in Intro, Body &amp; Verdict)</th></tr></thead>
      <tbody>
        <tr><td><b>Prevention / Public Health</b></td><td>&ldquo;Protecting the widest share of the population on a daily, compulsory basis&rdquo;</td></tr>
        <tr><td><b>Treatment / Drugs</b></td><td>&ldquo;Delivering safe, mass-produced cures for previously fatal illnesses&rdquo;</td></tr>
        <tr><td><b>Ideas / Understanding Causes</b></td><td>&ldquo;Overturning false traditional beliefs with repeatable scientific proof&rdquo;</td></tr>
        <tr><td><b>Care &amp; Hospitals</b></td><td>&ldquo;Improving survival and access to active care for ordinary families&rdquo;</td></tr>
      </tbody>
    </table>

    ${ftr('HistoryStep &middot; Part 2: Mark-Jump Clinic', 20, pm.totalPages)}
  </section>`;
}

function renderPart2DrillPage(cfg, pm) {
  return `
  <section class="page recto info-page" data-page="21" data-kind="drill">
    ${hdr('HistoryStep &middot; Part 2: Guided Warm-Up Drill', 'Practise Before Mock 1')}

    <div class="pg-head">
      <div class="pg-kicker">10-MINUTE APPLIED WARM-UP</div>
      <h1>Mini-Drill: Q2(b) Follow-Up &amp; Q3 Comparison</h1>
      <p>Complete both short exercises below using black pen before opening Mock 1. Keep strictly inside the time limits.</p>
    </div>

    <div class="md-bhead"><span class="ex-qnum">DRILL A</span><span class="md-btitle">Q2(b) Follow-Up Frame (6 mins)</span><span class="ex-marks">4 marks</span></div>
    <div class="md-source-box" style="margin:2mm 0 2.5mm;">
      <div class="md-src-prov"><b>Practice Extract:</b> Exam-style 1916 battalion standing order on trench-foot prevention.</div>
      <p class="src-quote">&ldquo;Every soldier must carry two pairs of dry socks into the frontline trench and rub whale oil thoroughly into his feet during the daily officer inspection.&rdquo;</p>
    </div>
    <div class="exw-fu-box">
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>1. Detail I would follow up</b> <span>(exact phrase from extract):</span></div>${linesHtml(2, 'exw-line-fu')}</div>
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>2. Question I would ask</b> <span>(about preventing trench foot):</span></div>${linesHtml(2, 'exw-line-fu')}</div>
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>3. Type of source I could use</b> <span>(one real record — check p. 7):</span></div>${linesHtml(2, 'exw-line-fu')}</div>
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>4. How this helps answer Row 2</b> <span>(specific data inside):</span></div>${linesHtml(2, 'exw-line-fu')}</div>
    </div>

    <div class="md-bhead" style="margin-top:4mm;"><span class="ex-qnum">DRILL B</span><span class="md-btitle">Q3 3-Sentence Comparison (6 mins)</span><span class="ex-marks">4 marks</span></div>
    <div class="md-stem" style="margin:1.5mm 0 2mm;">Explain one way in which ideas about the role of the Church in medicine in c1250–c1500 were different from c1700–c1900. [4 marks]</div>
    <div class="exw-lines exw-lines-margin">${linesHtml(7)}</div>

    <div class="callout-outline">
      <b>Quick Self-Check:</b> Drill A earns 4/4 only if Row 3 names one exact record (e.g. <i>Battalion foot-inspection logs</i> or <i>Divisional sanitary reports</i>) — not “war diary” alone without saying what entries appear. Drill B earns 4/4 only if both c1250–1500 and c1700–1900 carry dated facts.
    </div>

    ${ftr('HistoryStep &middot; Part 2: Warm-Up Drill', 21, pm.totalPages)}
  </section>`;
}

function renderPart2PlanTemplatesPage(cfg, pm) {
  return `
  <section class="page verso info-page" data-page="22" data-kind="plan-templates">
    ${hdr('HistoryStep &middot; Part 2: Planning Blueprints', '3-Minute Exam-Hall Scratchpad')}

    <div class="pg-head">
      <div class="pg-kicker">REUSABLE PLANNING ARCHITECTURE</div>
      <h1>How to Plan Q2(a), Q4 &amp; Q5/Q6 in 3 Minutes</h1>
      <p>A brief structured plan prevents missing Aspect 3, drifting onto the wrong strand, or running short of time on the 16-mark essay.</p>
    </div>

    <div class="sec-h">Q2(a) Two-Source Rapid Grid (Spend 2 Minutes Annotating)</div>
    <table class="data-tbl plan-demo">
      <thead><tr><th style="width:24mm;">Strand</th><th>Source A</th><th>Source B</th></tr></thead>
      <tbody>
        <tr><td><b>Content</b></td><td>Circle 2 concrete visual/text details answering the enquiry.</td><td>Underline 2 exact phrases directly linked to the enquiry.</td></tr>
        <tr><td><b>Context</b></td><td>Write 2 dated own-knowledge facts confirming or qualifying it.</td><td>Write 2 dated own-knowledge facts testing typicality.</td></tr>
        <tr><td><b>NOP</b></td><td>Note author/purpose + staged/partial limit (never “biased”).</td><td>Note writer role/date + audience (private vs public).</td></tr>
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4mm;">Q4 Three-Aspect Causation Plan (Spend 2 Minutes)</div>
    <div class="plan-3-grid">
      <div class="plan-box"><b>Aspect 1 (Bullet 1 or Own)</b><p>Factor + 2 dated facts + exact link back to stem verb.</p>${linesHtml(3, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Aspect 2 (Bullet 2 or Own)</b><p>Factor + 2 dated facts + exact link back to stem verb.</p>${linesHtml(3, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Aspect 3 (Own Knowledge)</b><p>Must be distinct! 2 dated facts + exact link to stem.</p>${linesHtml(3, 'exw-line-sm')}</div>
    </div>

    <div class="sec-h" style="margin-top:4mm;">Q5 / Q6 Evaluative Essay Plan (Spend 3–4 Minutes)</div>
    <div class="plan-4-grid">
      <div class="plan-box"><b>Intro + Judgement Criterion</b><p>Agree / Disagree + 1 clear yardstick phrase:</p>${linesHtml(3, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Paragraph 1 · Named Factor</b><p>Evidence for + limit measured by criterion:</p>${linesHtml(3, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Paragraph 2 · Alternative 1</b><p>Evidence + direct comparison vs named factor:</p>${linesHtml(3, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Paragraph 3 · Alternative 2</b><p>Own-knowledge aspect + verdict link:</p>${linesHtml(3, 'exw-line-sm')}</div>
    </div>

    <div class="callout-mono">
      <b>Golden Planning Rule:</b> Never start writing Q5 or Q6 without naming your <b>criterion</b> and your <b>third aspect</b> in bullet notes first. Those two words prevent both the 11/16 cap and neutral conclusions.
    </div>

    ${ftr('HistoryStep &middot; Part 2: Planning Blueprints', 22, pm.totalPages)}
  </section>`;
}

function renderPart2SpagGuidePage(cfg, pm) {
  return `
  <section class="page recto info-page" data-page="23" data-kind="spag-guide">
    ${hdr('HistoryStep &middot; Part 2: SPaG Marking Guide', 'Q5 or Q6 Only (+4 Marks)')}

    <div class="pg-head">
      <div class="pg-kicker">PROTECTING ALL 4 EXTRA MARKS</div>
      <h1>SPaG Band Guide: Securing 4 / 4 on Q5 or Q6</h1>
      <p>Four marks often separate Grade 6 from Grade 7, or Grade 8 from Grade 9. Use this check table during minutes 75–80 of every mock.</p>
    </div>

    <table class="data-tbl">
      <thead><tr><th style="width:20mm;">SPaG Band</th><th style="width:30mm;">Threshold</th><th>Typical Features in a Year 11 Script</th></tr></thead>
      <tbody>
        <tr><td><b>0 Marks</b></td><td>Unreadable</td><td>Too little written or errors block understanding of basic meaning.</td></tr>
        <tr><td><b>1 Mark</b></td><td>Basic</td><td>Reasonable spelling/punctuation of simple words; weak paragraphing; minimal specialist terms.</td></tr>
        <tr><td><b>2–3 Marks</b></td><td>Intermediate</td><td>Mostly accurate spelling and punctuation; clear meaning; some historical terms used correctly (normal default: <b>3/4</b>).</td></tr>
        <tr><td><b>4 Marks</b></td><td>High Performance</td><td>Consistently accurate spelling, grammar, and punctuation throughout, using a <b>wide range of specialist terms</b> precisely.</td></tr>
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4mm;">10 Frequently Misspelled Paper 1 Terms</div>
    <table class="data-tbl">
      <thead><tr><th style="width:38mm;">Common Misspelling</th><th style="width:38mm;">Correct Exam Spelling</th><th>Example Usage in Context</th></tr></thead>
      <tbody>
        <tr><td>penicilin / penecillin</td><td><b>penicillin</b></td><td>Fleming, Florey, and Chain developed penicillin between 1928 and 1944.</td></tr>
        <tr><td>inocculation / innoculation</td><td><b>inoculation</b></td><td>Inoculation used live smallpox pus, carrying higher risk than vaccination.</td></tr>
        <tr><td>anesthetic / anaestetic</td><td><b>anaesthetic</b></td><td>Chloroform provided an effective anaesthetic from 1847 onward.</td></tr>
        <tr><td>antiseptik / antispetic</td><td><b>antiseptic</b></td><td>Lister applied carbolic acid as an antiseptic from 1865.</td></tr>
        <tr><td>laissez faire / laisez-faire</td><td><b>laissez-faire</b></td><td>The 1875 Act marked the end of government laissez-faire attitudes.</td></tr>
        <tr><td>myasma / miazma</td><td><b>miasma</b></td><td>Belief in miasma persisted into the 1865 Great Plague and 1854 cholera.</td></tr>
        <tr><td>colera / chollara</td><td><b>cholera</b></td><td>John Snow mapped Soho cholera deaths around the Broad Street pump.</td></tr>
        <tr><td>quarentine / quaranteen</td><td><b>quarantine</b></td><td>Authorities enforced forty-day household quarantine during 1665.</td></tr>
        <tr><td>debriment / debrydement</td><td><b>debridement</b></td><td>Wide wound debridement removed dead tissue before soil sepsis spread.</td></tr>
        <tr><td>vaccinasion / vacination</td><td><b>vaccination</b></td><td>Parliament made infant smallpox vaccination compulsory in 1853.</td></tr>
      </tbody>
    </table>

    <div class="callout-outline">
      <b>Quick Punctuation Rule:</b> Place full stops cleanly between ideas rather than chaining clauses with commas or dashes. Avoid brackets for dates inside essays — write <i>&ldquo;in 1861&rdquo;</i> rather than <i>&ldquo;(1861)&rdquo;</i> for smoother, more mature prose.
    </div>

    ${ftr('HistoryStep &middot; Part 2: SPaG Guide', 23, pm.totalPages)}
  </section>`;
}

function renderPart2ProtocolPage(cfg, pm) {
  return `
  <section class="page verso info-page" data-page="24" data-kind="exam-protocol">
    ${hdr('HistoryStep &middot; Pre-Mock Exam Conditions', 'Before Starting Page 25')}

    <div class="part-banner">
      <div class="pb-kicker">ENTERING PART 3 &middot; 3 COMPLETE UNSEEN MOCKS (pp. 25–72)</div>
      <h1>Timed Exam-Conditions Protocol</h1>
      <p>Treating these three papers like real hall sittings builds calm pacing, legible handwriting speed, and accurate self-diagnosis before May exams.</p>
    </div>

    <div class="sec-h">Exam-Desk Setup Checklist</div>
    <div class="protocol-grid">
      <div class="proto-card"><b>1. Clear Workspace</b><p>Put phones, textbooks, and the Visual Revision Guide away in another room before turning to page 25.</p></div>
      <div class="proto-card"><b>2. Black Ballpoint Pens</b><p>Sit each paper with two black ballpoint pens plus a highlighter for command words and source clues.</p></div>
      <div class="proto-card"><b>3. Strict 80-Minute Timer</b><p>Use an analogue clock or silent countdown. Note start and finish times inside the mock front cover box.</p></div>
      <div class="proto-card"><b>4. Zero Peeking at Part 4</b><p>Keep pages 73–91 closed until the timer hits 80 minutes and your pen is down.</p></div>
    </div>

    <div class="sec-h" style="margin-top:4mm;">Recommended Spacing Across the Three Mocks</div>
    <table class="data-tbl">
      <thead><tr><th style="width:24mm;">Mock Paper</th><th style="width:26mm;">Book Pages</th><th>Ideal Timing</th><th>Primary Focus</th></tr></thead>
      <tbody>
        <tr><td><b>Mock 1</b></td><td>pp. ${pm.mockBlocks[0].cover}–${pm.mockBlocks[0].fixIt}</td><td>Baseline sitting (first week)</td><td>Establish pacing &amp; diagnose weak question types honestly.</td></tr>
        <tr><td><b>Mock 2</b></td><td>pp. ${pm.mockBlocks[1].cover}–${pm.mockBlocks[1].fixIt}</td><td>7–10 days after Mock 1</td><td>Apply Top 3 Fixes from Mock 1 scorecard (p. ${pm.msBlocks[0].scorecard}).</td></tr>
        <tr><td><b>Mock 3</b></td><td>pp. ${pm.mockBlocks[2].cover}–${pm.mockBlocks[2].fixIt}</td><td>2–3 weeks pre-exam</td><td>Full dress rehearsal: target 3 aspects, crisp NOP &amp; 4/4 SPaG.</td></tr>
      </tbody>
    </table>

    <div class="callout-mono">
      <b>Extra-Time Candidates (25%):</b> Total duration becomes <b>1 hour 40 minutes (100 mins)</b>: Section A = 31 mins · Q3 = 8 mins · Q4 = 23 mins · Q5/Q6 = 32 mins · SPaG check = 6 mins. Record adjusted timings on each mock cover.
    </div>

    ${ftr('HistoryStep &middot; Ready for Mock 1 (p. 25)', 24, pm.totalPages)}
  </section>`;
}

// =========================================================================
// PART 3: 3 FULL UNSEEN 2026+ PAPER 1 MOCKS (16p each = pp. 25–72)
// =========================================================================
function renderMockPagesP1({ cfg, mock, blk, srcAUri, pm }) {
  const total = pm.totalPages;
  const pages = [];

  // +0 Recto: Exam-Hall Front Cover
  pages.push(`
  <section class="page recto info-page mock-cover-page" data-page="${blk.cover}" data-kind="mock-cover">
    <div class="mc-top">
      <span>HISTORYSTEP &middot; UNSEEN PRACTICE PAPER 1</span>
      <span>${esc(cfg.specCode)} &middot; MOCK ${mock.mockNum} OF 3</span>
    </div>
    <div class="mc-head">
      <div class="mc-kicker">FOR EDEXCEL GCSE (9–1) HISTORY &middot; 2026+ ASSESSMENT MODEL</div>
      <h1>Paper 1: Medicine in Britain, c1250&ndash;present</h1>
      <h2>and The British sector of the Western Front, 1914&ndash;18</h2>
      <div class="mc-theme-pill">${esc(mock.themeTag)}</div>
    </div>

    <div class="mc-meta-box">
      <div class="mc-row"><span><b>Time allowed:</b> 1 hour 20 minutes</span><span><b>Total marks:</b> 52 (incl. 4 SPaG on Q5/Q6)</span></div>
      <div class="mc-row"><span><b>Sources Booklet:</b> pp. ${blk.srcA}&ndash;${blk.srcB}</span><span><b>Questions:</b> pp. ${blk.secA}&ndash;${blk.secB} &middot; <b>Writing Booklet:</b> pp. ${blk.writeStart}&ndash;${blk.writeEnd}</span></div>
    </div>

    <div class="mc-cand-box">
      <div class="mc-cand-row"><label>Candidate Name:</label><span></span></div>
      <div class="mc-cand-grid">
        <div class="mc-cand-row"><label>Date:</label><span></span></div>
        <div class="mc-cand-row"><label>Start Time:</label><span></span></div>
        <div class="mc-cand-row"><label>Finish Time:</label><span></span></div>
      </div>
    </div>

      <div class="mc-inst">
      <h3>Instructions to Candidates</h3>
      <ul>
        <li>Use a black ballpoint pen. Write clearly inside the lined answer booklet on pages ${blk.writeStart}&ndash;${blk.writeEnd}.</li>
        <li>Answer <b>all</b> questions in Section A (Questions 1a, 1b, 2a, and 2b).</li>
        <li>In Section B, answer Question 3, Question 4, and <b>EITHER</b> Question 5 <b>OR</b> Question 6 (never both).</li>
        <li>Spelling, punctuation, grammar, and use of specialist terminology (SPaG) will be assessed in Question 5 or Question 6 only (+4 marks).</li>
        <li>Do <b>not</b> turn to the mark scheme or Grade 8–9 answers in Part 4 until your timer finishes.</li>
      </ul>
    </div>

    <div class="mc-pacing-box">
      <div class="sec-h" style="margin-bottom:1.5mm;">Exam-Room Pacing Guide <span>Total: 80 Minutes</span></div>
      <div class="clock-bar" style="height:8.5mm;margin-bottom:1.6mm;">
        <div style="width:31%;background:#112038;color:#fff;">Sec A · 0–25m</div>
        <div style="width:30%;background:#334155;color:#fff;">Q3–Q4 · 25–49m</div>
        <div style="width:33%;background:#475569;color:#fff;">Q5/Q6 · 49–75m</div>
        <div style="width:6%;background:#94A3B8;color:#000;">5m</div>
      </div>
      <div class="mc-pacing-row"><span><b>Q1a/b:</b> 5m</span><span><b>Q2a:</b> 14m</span><span><b>Q2b:</b> 6m</span><span><b>Q3:</b> 6m</span><span><b>Q4:</b> 18m</span><span><b>Q5/Q6:</b> 26m</span><span><b>SPaG:</b> 5m</span></div>
    </div>

    <div class="mc-score-grid">
      <div class="sec-h" style="margin-bottom:1.8mm;">Mock ${mock.mockNum} Score Summary <span>Complete after self-marking on pp. ${pm.msBlocks[mock.mockNum - 1].p1}&ndash;${pm.msBlocks[mock.mockNum - 1].scorecard}</span></div>
      <table class="pr-score-tbl">
        <thead><tr><th>Q1(a)</th><th>Q1(b)</th><th>Q2(a)</th><th>Q2(b)</th><th>Q3</th><th>Q4</th><th>Q5 / Q6</th><th>SPaG</th><th>TOTAL</th></tr></thead>
        <tbody><tr><td>/ 2</td><td>/ 2</td><td>/ 8</td><td>/ 4</td><td>/ 4</td><td>/ 12</td><td>/ 16</td><td>/ 4</td><td><b>/ 52</b></td></tr></tbody>
      </table>
    </div>

    <div class="mc-turn">Turn to pages ${blk.srcA}&ndash;${blk.srcB} for Sources A and B, then pages ${blk.secA}&ndash;${blk.secB} for the questions.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Cover (${esc(cfg.specCode)})`, blk.cover, total)}
  </section>`);

  // +1 Verso: Source A (large plate + annotation margin)
  pages.push(`
  <section class="page verso info-page" data-page="${blk.srcA}" data-kind="mock-source-a">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Source Booklet (1 of 2)`, 'Source A &middot; Section A Q2')}
    <div class="pg-head" style="margin-bottom:2mm;">
      <div class="pg-kicker">SOURCE A &middot; FOR USE WITH QUESTION 2</div>
      <h1>Visual Source A &mdash; Annotate Directly in Pencil</h1>
    </div>
    <div class="md-source-box mock-src-a-box">
      <div class="md-src-prov"><b>${esc(mock.sourceAProv)}</b></div>
      <div class="mock-src-img-wrap"><img src="${srcAUri}" alt="${esc(mock.sourceAAlt)}"></div>
    </div>
    <div class="src-anno-panel">
      <div class="sec-h" style="margin-bottom:1.5mm;">Source A Analysis &amp; Margin Notes <span>Not marked &mdash; complete during reading time</span></div>
      <div class="anno-grid">
        <div><b>2 Visual Details Visible (Content):</b>${linesHtml(3, 'exw-line-sm')}</div>
        <div><b>2 Own-Knowledge Facts (Context):</b>${linesHtml(3, 'exw-line-sm')}</div>
      </div>
      <div class="nop-hint"><b>NOP Prompt:</b> ${esc(mock.sourceANopHint)}</div>
      ${linesHtml(3, 'exw-line-sm')}
    </div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Source A (Questions on pp. ${blk.secA}&ndash;${blk.secB})`, blk.srcA, total)}
  </section>`);

  // +2 Recto: Source B (readable extract + wide annotation margin)
  pages.push(`
  <section class="page recto info-page" data-page="${blk.srcB}" data-kind="mock-source-b">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Source Booklet (2 of 2)`, 'Source B &middot; Section A Q2')}
    <div class="pg-head" style="margin-bottom:2mm;">
      <div class="pg-kicker">SOURCE B &middot; FOR USE WITH QUESTION 2(a) &amp; 2(b)</div>
      <h1>Written Source B &mdash; Annotate Directly in Pencil</h1>
    </div>
    <div class="src-b-split">
      <div class="src-b-main">
        <div class="md-source-box src-b-card">
          <div class="md-src-prov"><b>${esc(mock.sourceBProv)}</b></div>
          <p class="src-quote-lg">${esc(mock.sourceBText)}</p>
        </div>
        <div class="callout-outline" style="margin-top:3.5mm;">
          <b>Q2(b) Quote Reminder:</b> Underline one short exact phrase inside Source B above that directly links to <i>${esc(mock.q2bShortTitle)}</i>. Never quote the bold provenance caption above the extract.
        </div>
        <div class="src-work-box">
          <div class="sec-h" style="margin-bottom:2mm;">Guided Reading Check <span>Complete in pencil before turning to p. ${blk.secA}</span></div>
          <div class="swb-lbl"><b>1. Two exact quotes from Source B useful for Q2(a):</b></div>
          ${linesHtml(4, 'exw-line-sm')}
          <div class="swb-lbl" style="margin-top:3mm;"><b>2. Author role, date &amp; purpose — how does NOP affect usefulness?</b></div>
          ${linesHtml(4, 'exw-line-sm')}
          <div class="swb-lbl" style="margin-top:3mm;"><b>3. Draft Q2(b) enquiry question tied to your quote:</b></div>
          ${linesHtml(3, 'exw-line-sm')}
        </div>
      </div>
      <aside class="src-b-margin">
        <div class="sbm-h">MARGIN NOTES</div>
        <div class="sbm-lbl">Key phrases</div>
        ${linesHtml(7, 'exw-line-sm')}
        <div class="sbm-lbl" style="margin-top:3mm;">Context facts</div>
        ${linesHtml(8, 'exw-line-sm')}
        <div class="sbm-lbl" style="margin-top:3mm;">NOP &amp; typicality</div>
        ${linesHtml(8, 'exw-line-sm')}
      </aside>
    </div>
    <div class="src-anno-panel">
      <div class="sec-h" style="margin-bottom:1.5mm;">Quick Q2(b) Archive Match <span>Draft your specific Row 3 contemporary record before turning over</span></div>
      ${linesHtml(2, 'exw-line-sm')}
    </div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Source B (Turn to p. ${blk.secA} for Section A)`, blk.srcB, total)}
  </section>`);

  // +3 Verso: Section A Questions (EXACT selectors for auditKdpInteriorHtml!)
  pages.push(`
  <section class="page verso info-page practice-page" data-page="${blk.secA}" data-kind="practice-secA">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Question Paper`, 'Section A &middot; 16 Marks')}
    <div class="pr-banner">
      <div class="pr-b-left">
        <div class="pr-kicker">UNSEEN EXAM-STYLE PRACTICE PAPER 1 &middot; MOCK ${mock.mockNum} &middot; ${esc(cfg.specCode)}</div>
        <h1>Section A: The Western Front, 1914&ndash;18</h1>
        <p>Write answers inside your ruled booklet on <b>pp. ${blk.writeStart}&ndash;${blk.writeEnd}</b>. Refer back to Sources A &amp; B on pp. ${blk.srcA}&ndash;${blk.srcB}.</p>
      </div>
      <div class="pr-b-stats"><b>16 Marks</b><span>25 mins</span><span>2026+ Format</span></div>
    </div>

    <div class="pr-q-card">
      <div class="pr-q-row">
        <span class="pr-qnum">1 (a)</span>
        <span class="pr-qtxt">${esc(mock.q1a)}</span>
        <span class="pr-qmk">[2]</span>
      </div>
      <div class="pr-q-row pr-q-sub">
        <span class="pr-qnum">1 (b)</span>
        <span class="pr-qtxt">${esc(mock.q1b)}</span>
        <span class="pr-qmk">[2]</span>
      </div>
      <div class="pr-q-total">(Total for Question 1 = 4 marks &middot; Recommended: 5 mins &middot; Write on p. ${blk.writeStart})</div>
    </div>

    <div class="pr-q-card">
      <div class="pr-q-row">
        <span class="pr-qnum">2 (a)</span>
        <span class="pr-qtxt">Study Sources A and B. ${esc(mock.q2a)}<br><i>Explain your answer, using Sources A and B and your knowledge of the historical context.</i></span>
        <span class="pr-qmk">[8]</span>
      </div>
      <div class="pr-q-total">(Recommended: 14 mins &middot; Evaluate Source A and Source B independently &middot; Write on p. ${blk.writeStart + 1})</div>
    </div>

    <div class="pr-q-card">
      <div class="pr-q-row">
        <span class="pr-qnum">2 (b)</span>
        <span class="pr-qtxt">Study Source B. ${esc(mock.q2b)}<br><i>In your answer, you must give the question you would ask and the type of source you could use. Complete the 4 rows in your Writing Booklet on page ${blk.writeStart}:</i></span>
        <span class="pr-qmk">[4]</span>
      </div>
      <table class="pr-fu-mini">
        <tr><td><b>1.</b> Detail in Source B that I would follow up</td><td><b>2.</b> Question I would ask</td></tr>
        <tr><td><b>3.</b> What type of source I could use</td><td><b>4.</b> How this might help answer my question</td></tr>
      </table>
      <div class="pr-q-total">(Total for Question 2 = 12 marks &middot; Recommended for 2b: 6 mins &middot; Write on p. ${blk.writeStart})</div>
    </div>

    <div class="pr-turn-note"><b>NEXT &rarr;</b> Continue directly across to <b>Section B (Questions 3, 4, and EITHER 5 OR 6)</b> on page ${blk.secB}.</div>
    <div class="callout-outline"><b>Section A Quick Reminder:</b> Keep Q1(a) and Q1(b) strictly concise (~25–35 words each). On Q2(a), never compare Source A with Source B. On Q2(b), name one exact contemporary record from the time.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Section A`, blk.secA, total)}
  </section>`);

  // +4 Recto: Section B Questions (EXACT selectors for auditKdpInteriorHtml!)
  pages.push(`
  <section class="page recto info-page practice-page" data-page="${blk.secB}" data-kind="practice-secB">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Question Paper`, 'Section B &middot; 36 Marks (incl. 4 SPaG)')}
    <div class="pr-sec-bar">
      <span>SECTION B: Medicine in Britain, c1250&ndash;present</span>
      <span>36 marks (incl. 4 SPaG) &middot; Recommended time: 55 mins</span>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">3</span>
        <span class="pr-qtxt">${esc(mock.q3)}</span>
        <span class="pr-qmk">[4]</span>
      </div>
      <div class="pr-q-total">(Recommended: 6 mins &middot; Dated facts from both named eras &middot; Write on p. ${blk.writeStart + 2})</div>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">4</span>
        <span class="pr-qtxt">${esc(mock.q4)}</span>
        <span class="pr-qmk">[12]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul><li>${esc(mock.q4Bullets[0])}</li><li>${esc(mock.q4Bullets[1])}</li></ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Recommended: 18 mins &middot; 3 separate causation paragraphs &middot; Write on pp. ${blk.writeStart + 2}&ndash;${blk.writeStart + 3})</div>
    </div>

    <div class="pr-choice-head">
      <b>Answer EITHER Question 5 OR Question 6.</b><br>
      <span>Spelling, punctuation, grammar and use of specialist terminology (SPaG) will be assessed in this question (4 marks).</span>
    </div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-either-lbl">EITHER</div>
      <div class="pr-q-row">
        <span class="pr-qnum">5</span>
        <span class="pr-qtxt">${esc(mock.q5)} Explain your answer.</span>
        <span class="pr-qmk">[16]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul><li>${esc(mock.q5Bullets[0])}</li><li>${esc(mock.q5Bullets[1])}</li></ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Total for Question 5 = 16 marks + 4 SPaG = 20 marks &middot; Recommended: 26 mins + 5m check)</div>
    </div>

    <div class="pr-or-divider"><span>OR</span></div>

    <div class="pr-q-card pr-secB-card">
      <div class="pr-q-row">
        <span class="pr-qnum">6</span>
        <span class="pr-qtxt">${esc(mock.q6)} Explain your answer.</span>
        <span class="pr-qmk">[16]</span>
      </div>
      <div class="pr-stim-box">
        <div class="pr-stim-h">You may use the following in your answer:</div>
        <ul><li>${esc(mock.q6Bullets[0])}</li><li>${esc(mock.q6Bullets[1])}</li></ul>
        <div class="pr-stim-f">You <b>must</b> also use information of your own.</div>
      </div>
      <div class="pr-q-total">(Total for Question 6 = 16 marks + 4 SPaG = 20 marks &middot; Recommended: 26 mins + 5m check)</div>
    </div>

    <div class="pr-turn-note"><b>NEXT &rarr;</b> Draft your 5-minute plan on p. ${blk.plan}, then write all answers on pp. ${blk.writeStart}&ndash;${blk.writeEnd}.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Section B`, blk.secB, total)}
  </section>`);

  // +5 Verso: 5-Minute Planning Canvas
  pages.push(`
  <section class="page verso info-page" data-page="${blk.plan}" data-kind="mock-plan">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Planning Canvas`, 'Not Marked &middot; 5 Mins Max')}
    <div class="pg-head">
      <div class="pg-kicker">STRUCTURED PRE-WRITING SPACE</div>
      <h1>Mock ${mock.mockNum}: 5-Minute Rapid Plan</h1>
      <p>Jot bullet points only — full sentences belong in your ruled booklet starting on page ${blk.writeStart}.</p>
    </div>

    <div class="sec-h">1. Q4 Causation — 3 Distinct Aspects</div>
    <div class="plan-3-grid">
      <div class="plan-box"><b>Aspect 1</b>${linesHtml(4, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Aspect 2</b>${linesHtml(4, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Aspect 3 (Own)</b>${linesHtml(4, 'exw-line-sm')}</div>
    </div>

    <div class="sec-h" style="margin-top:4mm;">2. Chosen Essay: <span class="chk-sq"></span> Q5 &nbsp; <span class="chk-sq"></span> Q6 (Circle / Tick ONE)</div>
    <div class="plan-4-grid">
      <div class="plan-box"><b>Line &amp; Judgement Criterion</b>${linesHtml(4, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Aspect 1 (Named Factor)</b>${linesHtml(4, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Aspect 2 (Alternative 1)</b>${linesHtml(4, 'exw-line-sm')}</div>
      <div class="plan-box"><b>Aspect 3 (Alternative 2 / Own)</b>${linesHtml(4, 'exw-line-sm')}</div>
    </div>

    <div class="sec-h" style="margin-top:4mm;">3. Key Specialist Terms &amp; Anchor Dates to Include (+4 SPaG)</div>
    <div class="exw-lines exw-lines-margin">${linesHtml(4)}</div>

    <div class="callout-outline">
      <b>Check Before Writing:</b> Does every paragraph in Q4 stay on the exact century and strand? Does your Q5/Q6 essay clearly commit to Agree or Disagree using one consistent yardstick?
    </div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Planning Canvas`, blk.plan, total)}
  </section>`);

  // +6..+13: 8-Page Ruled Exam Writing Booklet (EXACT 8.5 mm pitch!)
  const w = blk.writeStart;
  pages.push(`
  <section class="page recto info-page exw-page" data-page="${w}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (1 of 8)`, `Section A &middot; Q1 &amp; Q2(b)`)}
    <div class="exw-qhead"><div><span class="exw-qnum">Q1 (a)</span><span class="exw-qtitle">${esc(mock.q1a)}</span></div><div class="exw-meta"><span>2.5 mins</span><b>___ / 2</b></div></div>
    <div class="exw-lines">${linesHtml(5)}</div>
    <div class="exw-qhead" style="margin-top:3.5mm;"><div><span class="exw-qnum">Q1 (b)</span><span class="exw-qtitle">${esc(mock.q1b)}</span></div><div class="exw-meta"><span>2.5 mins</span><b>___ / 2</b></div></div>
    <div class="exw-lines">${linesHtml(5)}</div>
    <div class="exw-qhead" style="margin-top:4mm;"><div><span class="exw-qnum">Q2 (b)</span><span class="exw-qtitle">Follow up Source B: ${esc(mock.q2bShortTitle)}</span></div><div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div></div>
    <div class="exw-fu-box">
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>1. Detail in Source B</b> that I would follow up <span>(short exact quote):</span></div>${linesHtml(3, 'exw-line-fu')}</div>
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>2. Question I would ask</b> <span>(linked directly to the enquiry):</span></div>${linesHtml(4, 'exw-line-fu')}</div>
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>3. What type of source I could use</b> <span>(1 real contemporary record):</span></div>${linesHtml(3, 'exw-line-fu')}</div>
      <div class="exw-fu-row"><div class="exw-fu-lbl"><b>4. How this might help answer my question</b> <span>(link back to Row 2):</span></div>${linesHtml(4, 'exw-line-fu')}</div>
    </div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (1/8)`, w, total)}
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${w + 1}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (2 of 8)`, `Section A &middot; Q2(a) Utility`)}
    <div class="exw-qhead"><div><span class="exw-qnum">Q2 (a)</span><span class="exw-qtitle">${esc(mock.q2a)}</span></div><div class="exw-meta"><span>14 mins</span><b>___ / 8</b></div></div>
    <div class="exw-tip">Evaluate independently: <b>Source A</b> (content + context + NOP) &bull; <b>Source B</b> (content + context + NOP). Zero comparison.</div>
    <div class="exw-lines exw-lines-margin">${linesHtml(28)}</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (2/8)`, w + 1, total)}
  </section>`);

  pages.push(`
  <section class="page recto info-page exw-page" data-page="${w + 2}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (3 of 8)`, `Section B &middot; Q3 &amp; Q4`)}
    <div class="exw-qhead"><div><span class="exw-qnum">Q3</span><span class="exw-qtitle">${esc(mock.q3)}</span></div><div class="exw-meta"><span>6 mins</span><b>___ / 4</b></div></div>
    <div class="exw-tip">State the comparison clearly, then give dated facts from <b>both</b> named eras.</div>
    <div class="exw-lines exw-lines-margin">${linesHtml(8)}</div>
    <div class="exw-qhead" style="margin-top:4mm;"><div><span class="exw-qnum">Q4</span><span class="exw-qtitle">${esc(mock.q4)}</span></div><div class="exw-meta"><span>18 mins</span><b>___ / 12</b></div></div>
    <div class="exw-tip">3 separate causation paragraphs + wrap-up links (continues overleaf on p. ${w + 3}).</div>
    <div class="exw-lines exw-lines-margin">${linesHtml(17)}</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (3/8)`, w + 2, total)}
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${w + 3}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (4 of 8)`, `Section B &middot; Q4 (continued)`)}
    <div class="exw-qhead"><div><span class="exw-qnum">Q4 (cont.)</span><span class="exw-qtitle">${esc(mock.q4)}</span></div><div class="exw-meta"><span>Causation only</span></div></div>
    <div class="exw-tip">Confirm <b>three distinct aspects</b> are clearly separated. Zero ranking conclusion needed.</div>
    <div class="exw-lines exw-lines-margin">${linesHtml(28)}</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (4/8)`, w + 3, total)}
  </section>`);

  pages.push(`
  <section class="page recto info-page exw-page" data-page="${w + 4}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (5 of 8)`, `Section B &middot; Essay (1 of 3)`)}
    <div class="exw-qhead"><div><span class="exw-qnum">Q5 / Q6</span><span class="exw-qtitle">Circle ONE: &nbsp;<span class="exw-circle">Q5</span>&nbsp;<span class="exw-circle">Q6</span>&nbsp; Evaluative Essay (+4 SPaG)</span></div><div class="exw-meta"><span>26 mins</span><b>___ / 20</b></div></div>
    <div class="exw-tip"><b>Intro + criterion</b> &bull; <b>Aspect 1</b> (named factor) &bull; <b>Aspect 2</b> (alternative) &bull; <b>Aspect 3</b> (own knowledge) &bull; <b>Weighed verdict</b></div>
    <div class="exw-lines exw-lines-margin">${linesHtml(28)}</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (5/8)`, w + 4, total)}
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${w + 5}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (6 of 8)`, `Section B &middot; Essay (2 of 3)`)}
    <div class="exw-qhead"><div><span class="exw-qnum">Q5 / Q6</span><span class="exw-qtitle">Chosen Essay (continued)</span></div><div class="exw-meta"><span>Keep on strand</span></div></div>
    <div class="exw-lines exw-lines-margin">${linesHtml(29)}</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (6/8)`, w + 5, total)}
  </section>`);

  pages.push(`
  <section class="page recto info-page exw-page" data-page="${w + 6}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (7 of 8)`, `Section B &middot; Essay (3 of 3)`)}
    <div class="exw-qhead"><div><span class="exw-qnum">Q5 / Q6</span><span class="exw-qtitle">Chosen Essay &mdash; Verdict &amp; SPaG Check</span></div><div class="exw-meta"><span>+4 SPaG</span></div></div>
    <div class="exw-lines exw-lines-margin">${linesHtml(27)}</div>
    <div class="exw-spag-strip">
      <b>FINAL 5-MIN CHECK:</b>
      <span><span class="chk-sq"></span> Capital letters &amp; names</span>
      <span><span class="chk-sq"></span> Clear paragraphs</span>
      <span><span class="chk-sq"></span> Specialist spellings</span>
      <span><span class="chk-sq"></span> Verdict matches intro</span>
    </div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (7/8)`, w + 6, total)}
  </section>`);

  pages.push(`
  <section class="page verso info-page exw-page" data-page="${w + 7}" data-kind="exam-write">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (8 of 8)`, 'Additional Answer Space')}
    <div class="exw-qhead"><div><span class="exw-qnum">EXTRA</span><span class="exw-qtitle">Additional Answer Space &mdash; Label the question number clearly in the margin</span></div><div class="exw-meta"><span>Optional</span></div></div>
    <div class="exw-lines exw-lines-margin">${linesHtml(29)}</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Writing Booklet (8/8)`, w + 7, total)}
  </section>`);

  // +14 Recto: Time & Confidence Log (no mark-scheme peeking!)
  pages.push(`
  <section class="page recto info-page" data-page="${blk.timeLog}" data-kind="mock-log">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Post-Exam Log`, 'Complete Before Self-Marking')}
    <div class="pg-head">
      <div class="pg-kicker">EXAM-STAMINA &amp; PACING AUDIT</div>
      <h1>Mock ${mock.mockNum}: Time &amp; Confidence Log</h1>
      <p>Fill this in immediately after putting your pen down &mdash; before checking pages ${pm.msBlocks[mock.mockNum - 1].p1}&ndash;${pm.msBlocks[mock.mockNum - 1].scorecard} &mdash; so you separate timing errors from knowledge gaps.</p>
    </div>

    <table class="data-tbl">
      <thead><tr><th style="width:24mm;">Question</th><th style="width:26mm;">Target Time</th><th style="width:26mm;">Actual Mins</th><th>Confidence (Tick One)</th><th style="width:46mm;">Immediate Reflection</th></tr></thead>
      <tbody>
        ${[['Q1(a) &amp; Q1(b)', '5 mins'], ['Q2(a) Utility', '14 mins'], ['Q2(b) Follow-Up', '6 mins'], ['Q3 Comparison', '6 mins'], ['Q4 Explain Why', '18 mins'], ['Q5 / Q6 Essay', '26 mins'], ['SPaG Check', '5 mins']].map(([q, t]) => `<tr><td><b>${q}</b></td><td>${t}</td><td></td><td><span class="chk-sq"></span> Low &nbsp;<span class="chk-sq"></span> Med &nbsp;<span class="chk-sq"></span> High</td><td></td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:5mm;">Initial Self-Review (Before Opening Part 4)</div>
    <div class="reflect-box">
      <p><b>Which question felt strongest — and why?</b></p>
      ${linesHtml(4, 'exw-line-sm')}
      <p style="margin-top:3mm;"><b>Where did you hesitate on dates, key terms, or a third aspect?</b></p>
      ${linesHtml(4, 'exw-line-sm')}
      <p style="margin-top:3mm;"><b>Did you complete your final verdict and SPaG check inside 80 minutes?</b> &nbsp;&nbsp;<span class="chk-sq"></span> Yes &nbsp;&nbsp;<span class="chk-sq"></span> No &nbsp;&nbsp;&mdash;&nbsp; Note any adjustment for next mock:</p>
      ${linesHtml(2, 'exw-line-sm')}
    </div>

    <div class="callout-mono">
      <b>Ready to Mark?</b> Turn to <b>page ${pm.msBlocks[mock.mockNum - 1].p1}</b> for Mock ${mock.mockNum}&rsquo;s mark scheme, indicative points, and Grade 8–9 answers.
    </div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Time &amp; Confidence Log`, blk.timeLog, total)}
  </section>`);

  // +15 Verso: Fix-It Re-Write Sheet
  pages.push(`
  <section class="page verso info-page exw-page" data-page="${blk.fixIt}" data-kind="mock-fixit">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Fix-It Re-Write Sheet`, 'Complete 7 Days Later')}
    <div class="exw-qhead"><div><span class="exw-qnum">FIX-IT</span><span class="exw-qtitle">Re-Write Your Lowest-Scoring Question From Mock ${mock.mockNum}</span></div><div class="exw-meta"><span>Re-attempt</span><b>___ / ___</b></div></div>
    <div class="exw-tip"><b>Question chosen:</b> _______________ &nbsp;&nbsp; <b>Original mark:</b> ___ / ___ &nbsp;&nbsp; <b>Target skill applied:</b> ______________________________</div>
    <div class="exw-lines exw-lines-margin">${linesHtml(28)}</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Fix-It Sheet`, blk.fixIt, total)}
  </section>`);

  return pages;
}

// =========================================================================
// PART 4: MARK SCHEMES, GRADE 8–9 ANSWERS, TRACKERS & BACK MATTER (pp. 73–96)
// =========================================================================
function renderPart4Opener(cfg, pm) {
  return `
  <section class="page recto info-page" data-page="${pm.part4Start}" data-kind="part4-opener">
    ${hdr('HistoryStep &middot; Part 4: Self-Mark Schemes', 'Mocks 1, 2 &amp; 3')}

    <div class="part-banner">
      <div class="pb-kicker">PART 4 OF 4 &middot; COMPLETE MARK SCHEMES &amp; GRADE 8–9 ANSWERS (pp. ${pm.part4Start}–${pm.backInside})</div>
      <h1>Self-Marking Guide &amp; Level Descriptors</h1>
      <p>Use positive best-fit marking with a green pen: reward valid historical content and clear analysis rather than expecting identical wording to the model essays.</p>
    </div>

    <div class="sec-h">Quick Level-Descriptor Summary (Paper 1, 1HI0/11)</div>
    <table class="data-tbl">
      <thead><tr><th style="width:24mm;">Question</th><th>Level 1</th><th>Level 2</th><th>Level 3</th><th>Level 4</th></tr></thead>
      <tbody>
        <tr><td><b>Q2(a) [8m]</b></td><td><b>1–2m:</b> Simple paraphrase + generic provenance comment.</td><td><b>3–5m:</b> Valid inference + some context or undeveloped NOP.</td><td><b>6–8m:</b> Both sources integrate content + context + purposeful NOP.</td><td>&mdash;</td></tr>
        <tr><td><b>Q3 [4m]</b></td><td><b>1–2m:</b> Simple comparison or dated detail from one era only.</td><td><b>3–4m:</b> Explained comparison supported with facts from both eras.</td><td>&mdash;</td><td>&mdash;</td></tr>
        <tr><td><b>Q4 [12m]</b></td><td><b>1–3m:</b> Simple unsupported statements on change/continuity.</td><td><b>4–6m:</b> Basic explanation or description; limited specific detail.</td><td><b>7–9m:</b> Explained causes; &lt;3 aspects caps at <b>8/12</b>.</td><td><b>10–12m:</b> 3+ aspects, precise detail &amp; consistent stem links.</td></tr>
        <tr><td><b>Q5 / Q6 [16m]</b></td><td><b>1–4m:</b> Generalised assertions; weak line of reasoning.</td><td><b>5–8m:</b> Simple explanation of one side or descriptive list.</td><td><b>9–12m:</b> Balanced explanation; &lt;3 aspects caps at <b>11/16</b>.</td><td><b>13–16m:</b> Sustained criteria across 3+ aspects + weighed verdict.</td></tr>
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4mm;">Notional Edexcel Grade Reference (June 2024–25, Out of 52)</div>
    <div class="grade-band-grid">
      <div><b>Grade 4</b><span>30–33 / 52</span></div>
      <div><b>Grade 5</b><span>34–36 / 52</span></div>
      <div><b>Grade 6</b><span>37–39 / 52</span></div>
      <div><b>Grade 7</b><span>40–42 / 52</span></div>
      <div><b>Grade 8</b><span>42–43 / 52</span></div>
      <div><b>Grade 9</b><span>44–46+ / 52</span></div>
    </div>

    <div class="callout-mono">
      <b>Mark-Scheme Quick Jump:</b> Mock 1: pp. ${pm.msBlocks[0].p1}&ndash;${pm.msBlocks[0].scorecard} &nbsp;&middot;&nbsp; Mock 2: pp. ${pm.msBlocks[1].p1}&ndash;${pm.msBlocks[1].scorecard} &nbsp;&middot;&nbsp; Mock 3: pp. ${pm.msBlocks[2].p1}&ndash;${pm.msBlocks[2].scorecard} &nbsp;&middot;&nbsp; Progress Tracker: p. ${pm.tracker}.
    </div>
    ${ftr('HistoryStep &middot; Part 4: Self-Marking Guide', pm.part4Start, pm.totalPages)}
  </section>`;
}

function renderMockMarkSchemePages({ cfg, mock, mblk, blk, pm }) {
  const ms = mock.markScheme;
  const total = pm.totalPages;
  const mockUrl = `${cfg.mockReviewBaseUrl}&mp_p1=${encodeURIComponent(mock.presetId)}`;

  const p1 = `
  <section class="page verso info-page models-page" data-page="${mblk.p1}" data-kind="practice-models-1">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (1 of 6)`, 'Q1(a), Q1(b) &amp; Q2(b)')}
    <div class="pg-head">
      <div class="pg-kicker">MOCK ${mock.mockNum} ANSWERS &middot; SECTION A POINTS-BASED ITEMS</div>
      <h1>Q1(a)&ndash;(b) &amp; Q2(b): Mark Scheme &amp; Model Answers</h1>
      <p>Accept any historically accurate equivalent containing one valid feature plus one linked Western Front detail.</p>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q1(a)</span><span class="md-btitle">${esc(mock.q1a)}</span><span class="ex-marks">2 marks</span></div>
      <ul class="ind-list">${ms.q1aPoints.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
      <div class="md-answer md-ans-compact"><b>Model [2/2]:</b> ${esc(ms.q1aModel)}</div>
    </div>

    <div class="md-block" style="margin-top:3mm;">
      <div class="md-bhead"><span class="ex-qnum">Q1(b)</span><span class="md-btitle">${esc(mock.q1b)}</span><span class="ex-marks">2 marks</span></div>
      <ul class="ind-list">${ms.q1bPoints.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
      <div class="md-answer md-ans-compact"><b>Model [2/2]:</b> ${esc(ms.q1bModel)}</div>
    </div>

    <div class="md-block" style="margin-top:3.5mm;">
      <div class="md-bhead"><span class="ex-qnum">Q2(b)</span><span class="md-btitle">Source B Follow-Up &mdash; ${esc(mock.q2bShortTitle)}</span><span class="ex-marks">4 marks (1 per row)</span></div>
      <table class="data-tbl fu-tbl fu-top">
        <tbody>${ms.q2bRows.map(([l, v]) => `<tr><td class="fu-lbl">${esc(l)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody>
      </table>
      <div class="vs-note-bar bar-top">Award 1 mark per linked step. Reject generic archives (“RAMC records”, “a soldier’s diary”, “textbook”) in Row 3.</div>
    </div>

    <div class="callout-outline"><b>Check Script Page:</b> Compare directly against your answers on page ${blk.writeStart}. Record Q1(a), Q1(b), and Q2(b) marks on page ${mblk.scorecard}.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (1/6)`, mblk.p1, total)}
  </section>`;

  const p2 = `
  <section class="page recto info-page models-page" data-page="${mblk.p2}" data-kind="practice-models-2">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (2 of 6)`, 'Q2(a) Source Utility')}
    <div class="pg-head">
      <div class="pg-kicker">MOCK ${mock.mockNum} ANSWERS &middot; SECTION A AO3</div>
      <h1>Q2(a) Source Utility: Indicative Points &amp; 8 / 8 Model</h1>
      <p><b>L1 (1–2m):</b> Surface extraction + generic provenance &middot; <b>L2 (3–5m):</b> Inference + thin NOP/context &middot; <b>L3 (6–8m):</b> Content + context + purposeful NOP across both.</p>
    </div>

    <div class="ind-two-col">
      <div class="ind-box"><b>Source A — Indicative Points</b><ul>${ms.q2aIndicativeA.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="ind-box"><b>Source B — Indicative Points</b><ul>${ms.q2aIndicativeB.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>

    <div class="md-block" style="margin-top:3mm;">
      <div class="md-bhead"><span class="ex-qnum">Q2(a)</span><span class="md-btitle">Grade 8–9 Model Answer (Zero Comparison)</span><span class="ex-marks">8 / 8 (Level 3)</span></div>
      <div class="md-answer">${ms.q2aModel.map((para) => `<p>${esc(para)}</p>`).join('')}</div>
    </div>

    <div class="callout-mono"><b>Self-Mark Rule:</b> Award credit inside <b>Level 3 (6–8m)</b> only when both sources explicitly connect content, specific Western Front context, and active NOP evaluation tied to this exact enquiry.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (2/6)`, mblk.p2, total)}
  </section>`;

  const p3 = `
  <section class="page verso info-page models-page" data-page="${mblk.p3}" data-kind="practice-models-3">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (3 of 6)`, 'Q3 Comparison &amp; Q4 Explain Why')}
    <div class="pg-head">
      <div class="pg-kicker">MOCK ${mock.mockNum} ANSWERS &middot; SECTION B SHORT &amp; 12-MARK</div>
      <h1>Q3 &amp; Q4: Indicative Points &amp; Grade 8–9 Models</h1>
    </div>

    <div class="md-block">
      <div class="md-bhead"><span class="ex-qnum">Q3</span><span class="md-btitle">Comparison &mdash; Both Named Eras Required</span><span class="ex-marks">4 / 4 (Level 2)</span></div>
      <ul class="ind-list">${ms.q3Indicative.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="md-answer md-ans-compact">${esc(ms.q3Model)}</div>
    </div>

    <div class="md-block" style="margin-top:3mm;">
      <div class="md-bhead"><span class="ex-qnum">Q4</span><span class="md-btitle">${esc(mock.q4)}</span><span class="ex-marks">12 / 12 (Level 4)</span></div>
      <ul class="ind-list">${ms.q4Indicative.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="md-answer md-ans-tight">${ms.q4Model.map((para) => `<p>${esc(para)}</p>`).join('')}</div>
    </div>

    <div class="callout-outline"><b>3-Aspect Ceiling Check:</b> Fewer than three distinct aspects caps Q4 at <b>8/12</b>. Zero marks are awarded for a separate conclusion ranking causes on Q4.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (3/6)`, mblk.p3, total)}
  </section>`;

  const renderEssayMsPage = (qLabel, stem, bullets, indicative, modelParas, pageNo, partIdx) => `
  <section class="page ${pageSide(pageNo)} info-page models-page" data-page="${pageNo}" data-kind="practice-models-${partIdx}">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (${partIdx} of 6)`, `${qLabel} Essay (+4 SPaG)`)}
    <div class="pg-head">
      <div class="pg-kicker">MOCK ${mock.mockNum} ANSWERS &middot; ${qLabel} (+4 SPaG)</div>
      <h1>${qLabel}: Indicative Points &amp; 16 / 16 + 4 Model</h1>
      <p><b>L2 (5–8m):</b> Simple one-sided points &middot; <b>L3 (9–12m):</b> Balanced, &lt;3 aspects caps at 11/16 &middot; <b>L4 (13–16m):</b> Sustained criteria, 3+ aspects &amp; weighed verdict.</p>
    </div>

    <div class="md-stem" style="margin-bottom:2mm;">${esc(stem)} [16 + 4 SPaG]</div>
    <div class="md-stim" style="margin-bottom:2.2mm;">Bullets: &bull; ${esc(bullets[0])} &bull; ${esc(bullets[1])} &mdash; <i>plus own knowledge</i></div>
    <ul class="ind-list ind-compact">${indicative.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>

    <div class="md-block" style="margin-top:2.5mm;">
      <div class="md-bhead"><span class="ex-qnum">${qLabel}</span><span class="md-btitle">Grade 8–9 Exemplar Response</span><span class="ex-marks">16 / 16 + 4 SPaG</span></div>
      <div class="md-answer md-answer-essay">${modelParas.map((para, i) => {
        const lbl = i === 0 ? 'INTRO + CRITERIA' : i === modelParas.length - 1 ? 'VERDICT' : `ASPECT ${i}`;
        return `<p><span class="md-tag-inline">${lbl}</span> ${esc(para)}</p>`;
      }).join('')}</div>
    </div>

    <div class="essay-self-chk">
      <div class="sec-h" style="margin-bottom:1.4mm;">Quick Self-Mark Check Before Awarding Marks</div>
      <div class="esc-row">
        <span><span class="chk-sq"></span> Clear yardstick stated in Intro</span>
        <span><span class="chk-sq"></span> 3 distinct aspects separated</span>
        <span><span class="chk-sq"></span> Verdict matches Intro criterion</span>
        <span><span class="chk-sq"></span> Exact strand &amp; dates kept</span>
      </div>
    </div>

    <div class="callout-mono"><b>SPaG Note (+4m):</b> Award <b>3/4</b> for mostly accurate writing with some specialist terms; award <b>4/4</b> for consistently accurate spelling/punctuation and wide specialist vocabulary.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Mark Scheme (${partIdx}/6)`, pageNo, total)}
  </section>`;

  const p4 = renderEssayMsPage('QUESTION 5', mock.q5, mock.q5Bullets, ms.q5Indicative, ms.q5Model, mblk.p4, 4);
  const p5 = renderEssayMsPage('QUESTION 6', mock.q6, mock.q6Bullets, ms.q6Indicative, ms.q6Model, mblk.p5, 5);

  const tp = ms.targetPages;
  const p6 = `
  <section class="page recto info-page selfmark-page" data-page="${mblk.scorecard}" data-kind="practice-selfmark">
    ${hdr(`HistoryStep &middot; Mock ${mock.mockNum} Scorecard &amp; QR (6 of 6)`, 'Self-Mark &amp; Target Plan')}
    <div class="pg-head">
      <div class="pg-kicker">MOCK ${mock.mockNum} DIAGNOSIS &middot; ${esc(mock.themeTag.toUpperCase())}</div>
      <h1>Mock ${mock.mockNum} Self-Mark Scorecard</h1>
      <p>Record each mark honestly from pp. ${mblk.p1}&ndash;${mblk.p5}, copy totals onto page 3, and scan the QR code for tailored browser-based feedback.</p>
    </div>

    <table class="sm-table">
      <thead><tr><th class="sm-q">Q</th><th class="sm-mk">Mark</th><th>Full-Mark Requirement (Tick If Met)</th><th class="sm-go">Revision Link</th></tr></thead>
      <tbody>
        <tr><td><b>Q1(a)</b></td><td>___ / 2</td><td><span class="chk-sq"></span> 1 valid feature + 1 linked Western Front detail.</td><td>${esc(tp.q1)}</td></tr>
        <tr><td><b>Q1(b)</b></td><td>___ / 2</td><td><span class="chk-sq"></span> 1 distinct valid feature + 1 linked detail.</td><td>${esc(tp.q1)}</td></tr>
        <tr><td><b>Q2(a)</b></td><td>___ / 8</td><td><span class="chk-sq"></span> A &amp; B evaluated separately: content + context + NOP.</td><td>${esc(tp.q2)}</td></tr>
        <tr><td><b>Q2(b)</b></td><td>___ / 4</td><td><span class="chk-sq"></span> Exact quote &rarr; linked Q &rarr; 1 real archive &rarr; how it helps.</td><td>${esc(tp.q2)}</td></tr>
        <tr><td><b>Q3</b></td><td>___ / 4</td><td><span class="chk-sq"></span> 1 explained difference + dated facts from both eras.</td><td>${esc(tp.q3)}</td></tr>
        <tr><td><b>Q4</b></td><td>___ / 12</td><td><span class="chk-sq"></span> 3 distinct causes + wrap-up links (zero conclusion).</td><td>${esc(tp.q4)}</td></tr>
        <tr><td><b>Q5/Q6</b></td><td>___ / 16</td><td><span class="chk-sq"></span> Intro criterion + 3 aspects + sustained verdict.</td><td>${esc(tp.q5)} / ${esc(tp.q6.split('·')[1]?.trim() || '')}</td></tr>
        <tr><td><b>SPaG</b></td><td>___ / 4</td><td><span class="chk-sq"></span> Accurate grammar, punctuation &amp; specialist terms.</td><td>Spelling Bank p. 7</td></tr>
        <tr class="sm-total-row"><td><b>TOTAL</b></td><td><b>___ / 52</b></td><td colspan="2"><b>Chosen essay:</b> <span class="chk-sq"></span> Q5 &nbsp; <span class="chk-sq"></span> Q6 &nbsp;&middot;&nbsp; <b>Actual time:</b> _____ mins</td></tr>
      </tbody>
    </table>

    <div class="sm-qr-card">
      <div class="sm-qr-box">${qrSvg(mockUrl)}</div>
      <div>
        <div class="cp-kicker">MOCK REVIEW STUDIO &middot; PRE-LOADED FOR MOCK ${mock.mockNum}</div>
        <h3>Instant Tailored Feedback &amp; Revision Priorities</h3>
        <p>Scan to open <b>historystep.co.uk</b> with all 8 stems from Mock ${mock.mockNum} pre-loaded. Enter your scores above (selecting Q5 or Q6) for targeted gap analysis saved privately in your browser &mdash; no account or upload required.</p>
      </div>
    </div>

    <div class="sec-h" style="margin-top:3.5mm;">Top 3 Action Fixes Before Your Next Sitting</div>
    <div class="fix-list">
      <div class="fix-item"><b>FIX 1 — Weakest topic / question (note revision page):</b>${linesHtml(2, 'exw-line-sm')}</div>
      <div class="fix-item"><b>FIX 2 — Technique rule to lock in (e.g. NOP, Aspect 3, criterion):</b>${linesHtml(2, 'exw-line-sm')}</div>
      <div class="fix-item"><b>FIX 3 — 3 missed dates, facts, or spellings:</b>${linesHtml(2, 'exw-line-sm')}</div>
    </div>

    <div class="callout-outline"><b>Re-Attempt Prompt:</b> Leave 7 days, review the listed pages in the companion Visual Revision Guide, then re-write your lowest-scoring question on <b>page ${blk.fixIt}</b>.</div>
    ${ftr(`HistoryStep &middot; Mock ${mock.mockNum} Scorecard`, mblk.scorecard, total)}
  </section>`;

  return [p1, p2, p3, p4, p5, p6];
}

function renderTrackerPage(cfg, pm) {
  return `
  <section class="page verso info-page" data-page="${pm.tracker}" data-kind="tracker">
    ${hdr('HistoryStep &middot; 3-Mock Progress Tracker', esc(cfg.specCode))}
    <div class="pg-head">
      <div class="pg-kicker">CUMULATIVE PERFORMANCE TRACKING</div>
      <h1>3-Mock Progress Tracker &amp; Action Plan</h1>
      <p>Plot your marks across Mocks 1–3 to verify that targeted revision and technique fixes translate into steady gains before May.</p>
    </div>

    <table class="data-tbl">
      <thead><tr><th>Question / AO</th><th style="width:20mm;">Max</th><th style="width:24mm;">Mock 1</th><th style="width:24mm;">Mock 2</th><th style="width:24mm;">Mock 3</th><th style="width:28mm;">Change (M1→M3)</th></tr></thead>
      <tbody>
        ${[['Q1(a) &amp; Q1(b) · Features', '4'], ['Q2(a) · Source Utility (AO3)', '8'], ['Q2(b) · Follow-Up Archive (AO3)', '4'], ['Q3 · Comparison', '4'], ['Q4 · Explain Why', '12'], ['Q5 / Q6 · Judgement Essay', '16'], ['SPaG · Spelling &amp; Terms', '4'], ['<b>OVERALL TOTAL</b>', '<b>52</b>']].map(([l, m]) => `<tr><td>${l}</td><td>${m}</td><td></td><td></td><td></td><td></td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4mm;">Shade Your Progress Bars (Out of 52)</div>
    <div class="bar-tracker">
      ${[1, 2, 3].map((n) => `
      <div class="bt-row">
        <b>Mock ${n}</b>
        <div class="bt-grid">${Array.from({ length: 13 }, (_, i) => `<span>${(i + 1) * 4}</span>`).join('')}</div>
      </div>`).join('')}
      <div class="bt-legend">Reference: 30–33 (Grade 4) &middot; 40–42 (Grade 7) &middot; 45–46+ (Grade 9)</div>
    </div>

    <div class="sec-h" style="margin-top:4mm;">Personal Repeat-Error &amp; Spelling Log</div>
    <table class="data-tbl rt-blank">
      <thead><tr><th style="width:52mm;">Date, Name, or Specialist Term</th><th>Key Fact, Correct Spelling, or Technique Reminder</th></tr></thead>
      <tbody>${Array.from({ length: 7 }, () => `<tr><td>&nbsp;</td><td>&nbsp;</td></tr>`).join('')}</tbody>
    </table>

    <div class="callout-mono">
      <b>Exam-Readiness Standard:</b> Aim to sit two consecutive mocks inside 80 minutes hitting all 3 aspects on Q4 and Q5/Q6, zero comparison on Q2(a), and 3–4/4 SPaG.
    </div>
    ${ftr('HistoryStep &middot; 3-Mock Progress Tracker', pm.tracker, pm.totalPages)}
  </section>`;
}

function renderRoutinePage(cfg, pm) {
  const days = [
    ['Day 1', 'Western Front (KT 5)', 'Review Visual Guide pp. 32–40 & Audio QRs; practise Q2(b) Archive Picker (p. 7).'],
    ['Day 2', 'Medieval & Renaissance', 'Review KT 1–2 strand distinctions (p. 8) & complete Drill B style Q3 comparison.'],
    ['Day 3', '18th–19th C. & Modern', 'Review KT 3–4 Anchor Dates & key individuals (Jenner, Snow, Pasteur, Koch, Lister, NHS).'],
    ['Day 4', 'Timed Mock Sitting', 'Complete one unseen 80-minute paper inside pp. 25–72 with zero notes open.'],
    ['Day 5', 'Self-Mark & Review Studio', 'Green-pen script against Part 4, scan the scorecard QR, and copy Top 3 Fixes.'],
    ['Day 6', 'Fix-It Re-Write', 'Re-write the lowest-scoring question on the mock’s Fix-It page plus 10 SPaG terms (p. 23).'],
    ['Day 7', 'Final Calm Check', 'Read the 80-minute clock (p. 4), Top 8 Traps (p. 6), and Grade 8–9 criteria reminders (p. 20).'],
  ];
  return `
  <section class="page recto info-page" data-page="${pm.routine}" data-kind="routine">
    ${hdr('HistoryStep &middot; 7-Day Paired Revision Routine', 'Visual Guide + Mock Workbook')}
    <div class="pg-head">
      <div class="pg-kicker">STRUCTURED FINAL-WEEK PLAN</div>
      <h1>7-Day Paired Revision Routine</h1>
      <p>Coordinate content revision in the <i>118p Full-Colour Visual Revision Guide</i> with timed exam practice in this workbook across one calm week.</p>
    </div>

    <table class="data-tbl routine-tbl">
      <thead><tr><th style="width:20mm;">Day</th><th style="width:44mm;">Focus</th><th>Concrete Task (Approx. 45–80 mins)</th><th style="width:14mm;">Done</th></tr></thead>
      <tbody>
        ${days.map(([d, f, t]) => `<tr><td><b>${esc(d)}</b></td><td><b>${esc(f)}</b></td><td>${esc(t)}</td><td style="text-align:center;"><span class="chk-sq"></span></td></tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-h" style="margin-top:4.5mm;">Morning-of-Exam Checklist</div>
    <div class="chk-matrix">
      <div><span class="chk-sq"></span> Two black ballpoint pens + clear pencil case ready.</div>
      <div><span class="chk-sq"></span> Remember: Paper 1 = <b>1 hr 20 mins</b>, <b>52 marks</b> (+4 SPaG Q5/Q6 only).</div>
      <div><span class="chk-sq"></span> Section A first (25 mins) &rarr; Section B (55 mins).</div>
      <div><span class="chk-sq"></span> Never mix Causes, Prevention, Treatment, and Care.</div>
      <div><span class="chk-sq"></span> Q2(a): evaluate A and B independently — zero comparison.</div>
      <div><span class="chk-sq"></span> Q5 OR Q6 only — check 3 aspects + sustained criteria verdict.</div>
    </div>

    <div class="callout-outline">
      <b>Before Entering the Hall:</b> Spend your final two minutes reviewing the 80-minute clock on page 4 and confirming your plan timings for Q4 (18 mins) and Q5/Q6 (26 mins + 5-min SPaG check).
    </div>
    ${ftr('HistoryStep &middot; 7-Day Revision Routine', pm.routine, pm.totalPages)}
  </section>`;
}

function renderCreditsPage(cfg, rightsAudit, pm) {
  const byClass = {};
  for (const im of rightsAudit.images || []) byClass[im.rightsClass] = (byClass[im.rightsClass] || 0) + 1;
  for (const ps of rightsAudit.primarySources || []) byClass[ps.rightsClass] = (byClass[ps.rightsClass] || 0) + 1;
  const sumRows = Object.entries(byClass).sort((a, b) => b[1] - a[1]);
  return `
  <section class="page verso info-page credits-page" data-page="${pm.credits}" data-kind="credits">
    ${hdr('HistoryStep &middot; Picture &amp; Source Credits', '100% Commercially Cleared')}
    <div class="pg-head">
      <div class="pg-kicker">RIGHTS &amp; ARCHIVAL PROVENANCE REGISTER</div>
      <h1>Picture Credits &amp; Acknowledgements</h1>
      <p>Every archival photograph, diagram, and written extract used in this publication is commercially cleared worldwide. Zero AI-generated artwork is used.</p>
    </div>

    <div class="sec-h">Commercial Clearance Summary <span>Zero CC BY-SA, Non-Commercial, or AI-generated imagery</span></div>
    <table class="data-tbl">
      <thead><tr><th>Rights Classification</th><th style="width:20mm;text-align:center;">Count</th><th>Verification Standard</th></tr></thead>
      <tbody>
        ${sumRows.map(([cls, n]) => `<tr><td><b>${esc(cls)}</b></td><td style="text-align:center;"><b>${n}</b></td><td>${cls === 'HistoryStep IP' ? 'Original HistoryStep editorial text; full publication rights retained.' : cls === 'CC BY' ? 'Commercial reuse permitted with attribution &amp; modification notice below.' : 'Expired copyright term / open-access public archival release.'}</td></tr>`).join('')}
      </tbody>
    </table>

    ${rightsAudit.creditsHtml}

    <div class="callout-outline">
      <b>Verification Record:</b> All plates and extracts were verified prior to print for worldwide commercial publication (UK author death &le; ${rightsAudit.cutoffs.ukMaxDeathYear}; US publication &le; ${rightsAudit.cutoffs.usMaxPubYear}; UK Crown published &le; ${rightsAudit.cutoffs.crownMaxPubYear}). Full archive accession records are retained by HistoryStep (<b>contact@historystep.co.uk</b>).
    </div>
    ${ftr('HistoryStep &middot; Commercial Provenance Register', pm.credits, pm.totalPages)}
  </section>`;
}

function renderHubCrossSellPage(cfg, pm) {
  return `
  <section class="page recto info-page" data-page="${pm.hubCrossSell}" data-kind="hub-crosssell">
    ${hdr('HistoryStep &middot; Digital Hub &amp; Paired Colour Edition', 'historystep.co.uk')}
    <div class="pg-head">
      <div class="pg-kicker">FREE DIGITAL TOOLS &amp; MATCHED PARTNER BOOK</div>
      <h1>Mock Review Studio &amp; Companion Visual Guide</h1>
      <p>Every tool below pairs directly with this Exam Practice Workbook — zero app downloads, zero logins, zero student data uploads.</p>
    </div>

    <div class="hub-qr-hero">
      <div class="hub-qr-big">${qrSvg(cfg.mockHubUrl)}</div>
      <div>
        <div class="cp-kicker">SCAN TO OPEN &middot; BROWSER-BASED &middot; PRIVATE</div>
        <h2>HistoryStep Mock Review Studio</h2>
        <p>Log marks from Mocks 1, 2, or 3 directly in your browser to see tailored question-by-question guidance, pinpoint weak AO strands, and jump straight to the matching revision notes.</p>
        <p class="hub-url">historystep.co.uk/?view=mock-exams&amp;unit=${esc(cfg.unitId)}</p>
      </div>
    </div>

    <div class="hub-features">
      <div class="hf-card"><b>Pre-Loaded Mock Presets</b><p>Individual QR codes on pp. ${pm.msBlocks.map((b) => b.scorecard).join(', ')} load exact Mock 1, 2, and 3 stems automatically.</p></div>
      <div class="hf-card"><b>Interactive Revision Audio</b><p>Stream narrated British two-voice 1-Min Recaps and source audio tours alongside your revision week.</p></div>
      <div class="hf-card"><b>5-Ring Spec Mind Maps</b><p>Review spec-locked Key Topic overviews whenever a mock highlights a weak era or factor.</p></div>
    </div>

    <div class="companion-promo">
      <div class="comp-kicker">PAIRED LAUNCH EDITION &middot; ZERO CONTENT OVERLAP</div>
      <h3>${esc(cfg.companionGuide.title)}</h3>
      <div class="comp-sub">${esc(cfg.companionGuide.editionLine)}</div>
      <p>${esc(cfg.companionGuide.description)}</p>
      <div class="comp-note">${esc(cfg.companionGuide.nonOverlapNote)}</div>
    </div>

    <div class="sec-h" style="margin-top:3.5mm;">Two-Book Pairing Comparison <span>Zero duplicated exam stems or quiz items</span></div>
    <table class="data-tbl">
      <thead><tr><th style="width:36mm;">Feature</th><th>Visual Revision Guide (118p Colour)</th><th>This Exam Workbook (96p B&amp;W)</th></tr></thead>
      <tbody>
        <tr><td><b>Primary Purpose</b></td><td>Learn, map, listen &amp; recall key facts</td><td>Timed exam stamina, models &amp; marking</td></tr>
        <tr><td><b>Trim &amp; Paper</b></td><td>8.5 &times; 11 in Standard Colour paperback</td><td>A4 (210 &times; 297 mm) B&amp;W white paper</td></tr>
        <tr><td><b>Practice Content</b></td><td>27 Recall spreads, 80 Qs, 8 sampler stems</td><td>6 Model masterclasses &amp; 3 unseen mocks</td></tr>
        <tr><td><b>Writing Space</b></td><td>Recall keys + 5-page fillable timeline</td><td>3 &times; 8-page ruled booklets + Fix-It sheets</td></tr>
        <tr><td><b>Digital QR Bonus</b></td><td>British Studio audio recaps &amp; source tours</td><td>Pre-loaded Mock Review Studio scorecards</td></tr>
      </tbody>
    </table>

    <div class="callout-mono">
      <b>Recommended Two-Book Workflow:</b> Learn &amp; recall key facts in the <i>118p Full-Colour Visual Revision Guide</i> &rarr; sit timed 80-minute papers, self-mark, and track score progress inside this <i>96p Exam Practice &amp; Unseen Mock Workbook</i>.
    </div>
    ${ftr('HistoryStep &middot; Digital Hub &amp; Companion Edition', pm.hubCrossSell, pm.totalPages)}
  </section>`;
}

function renderBackInsidePage(cfg, pm) {
  return `
  <section class="page verso info-page back-inside" data-page="${pm.backInside}" data-kind="back-inside">
    ${hdr('HistoryStep &middot; Series Directory &amp; School Orders', 'contact@historystep.co.uk')}
    <div class="pg-head">
      <div class="pg-kicker">INDEPENDENT UK HISTORY PUBLISHER</div>
      <h1>The HistoryStep GCSE Series</h1>
      <p>Structured, spec-aligned revision guides and exam practice workbooks built around genuine museum archives and examiner-calibrated marking.</p>
    </div>

    <div class="bi-series-grid">
      ${cfg.seriesOthers.map((s) => `<div class="bi-series-card"><b>${esc(s.title)}</b><span>${esc(s.meta)}</span></div>`).join('')}
    </div>

    <div class="bi-pillars-4">
      <div><b>Spec-Aligned</b><span>Verbatim alignment to published 2026+ GCSE specifications.</span></div>
      <div><b>Zero AI Artwork</b><span>100% cleared museum, Crown, and archival plates.</span></div>
      <div><b>Calibrated Marks</b><span>Realistic Grade 8–9 word counts &amp; authentic L2–L3 models.</span></div>
      <div><b>Private Tools</b><span>Browser-only QR companions; zero logins or uploads.</span></div>
    </div>

    <div class="b2b-box">
      <div class="b2b-kicker">SCHOOLS &amp; HISTORY DEPARTMENTS</div>
      <h3>Bulk Class Sets (30+ Copies)</h3>
      <p>Teaching Edexcel GCSE Paper 1 (1HI0/11)? Departments and schools may enquire directly about 30+ copy class-set pricing and inspection copies.</p>
      <p class="b2b-contact"><b>Email:</b> contact@historystep.co.uk &nbsp;&middot;&nbsp; <b>Web:</b> historystep.co.uk</p>
    </div>

    <div class="bi-review">
      <h3>Feedback &amp; Honest Reviews</h3>
      <p>If this workbook supported calm, structured mock preparation, a concise honest review on Amazon helps other GCSE students, parents, and teachers assess the series. To report any erratum or request another examination board option, please email <b>contact@historystep.co.uk</b>.</p>
    </div>

    <div class="bi-disclaim-box">
      <b>Board Compatibility &amp; Rights Statement:</b> ${esc(cfg.backCoverDisclaimer)} Every visual plate is verified against Public Domain, CC0, expired UK Crown Copyright (s.163), or CC BY 4.0 terms; zero AI-generated imagery is included.
    </div>

    <div class="bi-final-bar">
      <div class="bi-final-brand">${historyStepMarkSvg({ light: false, size: 22 })}<span><b>HistoryStep</b> &middot; Independent GCSE History Publishing</span></div>
      <span>historystep.co.uk</span>
    </div>

    ${ftr('historystep.co.uk &middot; contact@historystep.co.uk', pm.backInside, pm.totalPages)}
  </section>`;
}

// =========================================================================
// INTERIOR HTML & CSS ASSEMBLY
// =========================================================================
function buildInteriorHtml({ cfg, pm, coverMonoUri, wmSourceAUri, mockSourceAUris, rightsAudit }) {
  const pages = [
    renderTitlePage(cfg, coverMonoUri, pm),
    renderCopyrightPage(cfg, pm),
    renderContentsPage(cfg, pm),
    renderBlueprintPage(cfg, pm),
    renderMatrixPage(cfg, pm),
    renderTrapsPage(cfg, pm),
    renderArchivesSpagPage(cfg, pm),
    renderStrandsPage(cfg, pm),
    renderPart2Opener(cfg, pm),
    renderModelQ1Page(cfg, pm),
    renderModelQ2SourcesPage(cfg, wmSourceAUri, pm),
    renderModelQ2aDevPage(cfg, pm),
    renderModelQ2aTopPage(cfg, pm),
    renderModelQ2bPage(cfg, pm),
    renderModelQ3Page(cfg, pm),
    renderModelQ4DevPage(cfg, pm),
    renderModelQ4TopPage(cfg, pm),
    renderModelQ5DevPage(cfg, pm),
    renderModelQ5TopPage(cfg, pm),
    renderPart2ClinicPage(cfg, pm),
    renderPart2DrillPage(cfg, pm),
    renderPart2PlanTemplatesPage(cfg, pm),
    renderPart2SpagGuidePage(cfg, pm),
    renderPart2ProtocolPage(cfg, pm),
  ];

  cfg.mocks.forEach((mock, idx) => {
    pages.push(...renderMockPagesP1({ cfg, mock, blk: pm.mockBlocks[idx], srcAUri: mockSourceAUris[idx], pm }));
  });

  pages.push(renderPart4Opener(cfg, pm));
  cfg.mocks.forEach((mock, idx) => {
    pages.push(...renderMockMarkSchemePages({ cfg, mock, mblk: pm.msBlocks[idx], blk: pm.mockBlocks[idx], pm }));
  });

  pages.push(renderTrackerPage(cfg, pm));
  pages.push(renderRoutinePage(cfg, pm));
  pages.push(renderCreditsPage(cfg, rightsAudit, pm));
  pages.push(renderHubCrossSellPage(cfg, pm));
  pages.push(renderBackInsidePage(cfg, pm));

  const css = `
    ${fontFacesCss()}
    @page { size: 210mm 297mm; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { font-family: 'Inter', -apple-system, sans-serif; color: #000000; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }

    .page {
      width: 210mm; height: 297mm; position: relative;
      display: flex; flex-direction: column;
      background: #ffffff; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .page:last-child { page-break-after: auto; break-after: auto; }
    .page.recto { padding: 10mm 11mm 9.5mm 14mm; }
    .page.verso { padding: 10mm 14mm 9.5mm 11mm; }

    /* Shared chrome */
    .mini-bar { display: flex; justify-content: space-between; align-items: center; padding-bottom: 1.6mm; border-bottom: 1.4pt solid #000; margin-bottom: 2.8mm; font-size: 7.2pt; flex-shrink: 0; }
    .brand { font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #000; }
    .mini-right { font-weight: 700; color: #374151; font-size: 7pt; }
    .footer { margin-top: auto; padding-top: 1.6mm; border-top: 0.8pt solid #000; display: flex; justify-content: space-between; align-items: center; font-size: 6.8pt; font-weight: 600; color: #374151; flex-shrink: 0; }
    .sec-h { font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #000; border-bottom: 1.1pt solid #000; padding-bottom: 1mm; margin-bottom: 2mm; display: flex; justify-content: space-between; align-items: baseline; flex-shrink: 0; }
    .sec-h span { font-size: 6.7pt; font-weight: 600; text-transform: none; letter-spacing: 0; color: #4b5563; }
    .pg-head { margin-bottom: 2.6mm; flex-shrink: 0; }
    .pg-kicker { font-size: 6.6pt; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #374151; margin-bottom: 0.7mm; }
    .pg-head h1 { font-family: 'Lora', Georgia, serif; font-size: 16.2pt; line-height: 1.12; color: #000; margin-bottom: 0.9mm; }
    .pg-head p { font-size: 7.9pt; line-height: 1.35; color: #1f2937; }
    .chk-sq { display: inline-block; width: 2.9mm; height: 2.9mm; border: 0.9pt solid #000; border-radius: 0.4mm; vertical-align: -0.5mm; background: #fff; }
    .callout-mono { border-left: 3pt solid #000; background: #f3f4f6; padding: 2.6mm 3.4mm; font-size: 7.7pt; line-height: 1.38; flex-shrink: 0; margin-bottom: 2mm; }
    .callout-outline { border: 0.9pt solid #000; background: #fff; padding: 2.4mm 3.2mm; font-size: 7.5pt; line-height: 1.36; flex-shrink: 0; margin-bottom: 2mm; border-radius: 1mm; }

    /* Page 1: Title Page */
    .title-page { justify-content: space-between; }
    .tp-top-rule { display: flex; justify-content: space-between; align-items: center; border-top: 2.4pt solid #000; border-bottom: 1pt solid #000; padding: 2.2mm 0; font-size: 8.4pt; font-weight: 800; letter-spacing: 0.12em; }
    .tp-brand-wrap { display: inline-flex; align-items: center; gap: 2.2mm; }
    .tp-series { font-size: 7.2pt; letter-spacing: 0.09em; color: #374151; }
    .tp-main { text-align: center; padding: 4mm 2mm; }
    .tp-eyebrow { font-size: 7.6pt; font-weight: 800; letter-spacing: 0.1em; color: #374151; margin-bottom: 3.5mm; }
    .tp-title { font-family: 'Lora', Georgia, serif; font-size: 34pt; font-weight: 700; line-height: 1.06; margin-bottom: 2.8mm; }
    .tp-sub { font-size: 10.6pt; line-height: 1.36; color: #1f2937; max-width: 148mm; margin: 0 auto 4mm; }
    .tp-strap { display: inline-block; background: #000; color: #fff; font-size: 8.1pt; font-weight: 800; letter-spacing: 0.09em; padding: 2mm 5mm; border-radius: 0.8mm; margin-bottom: 6mm; }
    .tp-plate { max-width: 158mm; margin: 0 auto 6mm; }
    .tp-frame { border: 1.2pt solid #000; padding: 2mm; background: #f8fafc; }
    .tp-frame img { width: 100%; height: 96mm; object-fit: cover; display: block; }
    .tp-plate figcaption { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 7.6pt; color: #374151; margin-top: 1.8mm; }
    .tp-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; max-width: 162mm; margin: 0 auto; }
    .tp-stat { border: 1.1pt solid #000; background: #f3f4f6; padding: 2.8mm 2mm; border-radius: 1mm; }
    .tp-stat b { display: block; font-family: 'Lora', Georgia, serif; font-size: 15pt; }
    .tp-stat span { font-size: 6.7pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #374151; }
    .tp-owner-wrap { border-top: 1.2pt solid #000; padding-top: 2.8mm; }
    .tp-owner-label { font-size: 6.7pt; font-weight: 800; letter-spacing: 0.09em; color: #374151; margin-bottom: 2mm; }
    .tp-owner { display: flex; gap: 5mm; font-size: 8.4pt; font-weight: 700; }
    .tp-field { display: flex; align-items: flex-end; gap: 1.8mm; flex: 1; }
    .tp-wide { flex: 1.8; }
    .tp-line { flex: 1; border-bottom: 0.9pt solid #000; height: 4.5mm; }
    .tp-foot { display: flex; justify-content: space-between; border-top: 0.8pt solid #9ca3af; padding-top: 1.8mm; font-size: 7pt; font-weight: 600; color: #374151; }

    /* Page 2: Copyright & How to Use */
    .cp-grid-wrap { display: flex; flex-direction: column; gap: 4mm; flex: 1; justify-content: space-between; margin-bottom: 2.5mm; }
    .cp-card { border: 1pt solid #000; border-radius: 1.2mm; padding: 3.8mm 4.2mm; background: #fff; }
    .cp-steps { display: flex; flex-direction: column; gap: 3mm; }
    .cp-step { display: grid; grid-template-columns: 7mm 1fr; gap: 2.6mm; align-items: start; }
    .cp-snum { width: 6.5mm; height: 6.5mm; border-radius: 50%; background: #000; color: #fff; font-weight: 800; font-size: 8.5pt; display: inline-flex; align-items: center; justify-content: center; }
    .cp-step b { font-size: 8.5pt; display: block; margin-bottom: 0.6mm; }
    .cp-step p { font-size: 7.7pt; line-height: 1.4; color: #1f2937; }
    .cp-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }
    .cp-box { border: 0.9pt solid #000; background: #f8fafc; padding: 3.4mm 3.8mm; border-radius: 1mm; }
    .cp-box h3 { font-family: 'Lora', Georgia, serif; font-size: 10.2pt; margin-bottom: 1.5mm; border-bottom: 0.8pt solid #000; padding-bottom: 0.8mm; }
    .cp-box p { font-size: 7.6pt; line-height: 1.42; color: #1f2937; margin-bottom: 1.8mm; }
    .cp-box p:last-child { margin-bottom: 0; }
    .cp-qr-card { display: grid; grid-template-columns: 28mm 1fr; gap: 4.5mm; align-items: center; border: 1.3pt solid #000; padding: 3.5mm 4mm; border-radius: 1.2mm; background: #fff; }
    .cp-qr-box { width: 28mm; height: 28mm; border: 0.8pt solid #000; padding: 1mm; }
    .cp-qr-box svg, .sm-qr-box svg, .hub-qr-big svg { width: 100%; height: 100%; display: block; }
    .cp-kicker { font-size: 6.4pt; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #374151; margin-bottom: 0.8mm; }
    .cp-qr-card h3 { font-family: 'Lora', Georgia, serif; font-size: 12pt; margin-bottom: 1.2mm; }
    .cp-qr-card p { font-size: 7.6pt; line-height: 1.4; color: #1f2937; }
    .cp-imprint { border-top: 1.4pt solid #000; padding-top: 2.8mm; font-size: 7.2pt; line-height: 1.42; color: #1f2937; }
    .cp-imprint h3 { font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 1.5mm; color: #000; }
    .cp-imprint p { margin-bottom: 1.4mm; }

    /* Tables */
    .data-tbl, .toc-tbl, .score-master, .pr-score-tbl, .sm-table { width: 100%; border-collapse: collapse; margin-bottom: 2.2mm; font-size: 7.4pt; line-height: 1.32; }
    .data-tbl th, .toc-tbl th, .score-master th, .pr-score-tbl th, .sm-table th { background: #111827; color: #fff; font-weight: 700; text-align: left; padding: 1.5mm 2mm; font-size: 6.9pt; letter-spacing: 0.03em; border: 0.7pt solid #000; }
    .data-tbl td, .toc-tbl td, .score-master td, .pr-score-tbl td, .sm-table td { border: 0.7pt solid #374151; padding: 1.55mm 2mm; vertical-align: top; }
    .data-tbl tbody tr:nth-child(even) td, .toc-tbl tbody tr:nth-child(even) td { background: #f8fafc; }
    .tbl-sub { font-size: 6.6pt; color: #374151; }
    .toc-sec { font-weight: 800; }
    .toc-ttl { font-weight: 700; }
    .toc-pg { font-weight: 800; text-align: center; white-space: nowrap; }
    .score-master th, .score-master td, .pr-score-tbl th, .pr-score-tbl td { text-align: center; padding: 2.1mm 1.2mm; font-size: 7.1pt; }
    .sm-target-line td { background: #f3f4f6 !important; color: #374151; }
    .grade-ref-bar { border: 1pt solid #000; background: #f8fafc; padding: 2.8mm 3.4mm; margin: 2.5mm 0; font-size: 7.4pt; }
    .grade-pills { display: flex; gap: 3mm; margin: 1.6mm 0; }
    .grade-pills span { border: 0.8pt solid #000; background: #fff; padding: 1mm 2.8mm; font-size: 7.3pt; }
    .pair-note-strip { border-left: 3pt solid #000; background: #f3f4f6; padding: 2.6mm 3.4mm; font-size: 7.4pt; line-height: 1.38; margin-top: auto; margin-bottom: 2mm; }

    /* Part banners & Blueprint */
    .part-banner { border: 1.4pt solid #000; border-left: 5pt solid #000; background: #f8fafc; padding: 3.6mm 4.2mm; margin-bottom: 3.2mm; flex-shrink: 0; }
    .pb-kicker { font-size: 6.6pt; font-weight: 800; letter-spacing: 0.09em; color: #374151; margin-bottom: 0.8mm; }
    .part-banner h1 { font-family: 'Lora', Georgia, serif; font-size: 16.5pt; line-height: 1.12; margin-bottom: 1mm; }
    .part-banner p { font-size: 7.9pt; line-height: 1.36; color: #1f2937; }
    .bp-stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin-bottom: 3.5mm; }
    .bp-stat { border: 1.1pt solid #000; padding: 3mm 2mm; text-align: center; background: #fff; }
    .bp-stat b { display: block; font-family: 'Lora', Georgia, serif; font-size: 14.5pt; }
    .bp-stat span { font-size: 6.8pt; font-weight: 700; text-transform: uppercase; color: #374151; }
    .clock-bar { display: flex; width: 100%; height: 8.5mm; border: 1pt solid #000; margin-bottom: 2.4mm; overflow: hidden; }
    .clock-bar > div { display: flex; align-items: center; justify-content: center; font-size: 7pt; font-weight: 800; letter-spacing: 0.03em; border-right: 0.8pt solid #fff; }
    .clock-bar > div:last-child { border-right: none; }
    .clock-tbl td { padding: 2mm 2.2mm; font-size: 7.5pt; }
    .matrix-tbl td { padding: 1.9mm 1.8mm; font-size: 7.15pt; }
    .cmd-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.6mm; }
    .cmd-card { border: 0.9pt solid #000; padding: 2.5mm 3mm; background: #fff; border-left: 2.6pt solid #000; }
    .cmd-card b { font-size: 7.8pt; display: block; margin-bottom: 0.7mm; }
    .cmd-card p { font-size: 7.2pt; line-height: 1.32; color: #1f2937; }
    .trap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; }
    .trap-card { border: 0.9pt solid #000; padding: 2.8mm 3.2mm; background: #fff; border-top: 2.4pt solid #000; }
    .trap-h { font-size: 7.8pt; font-weight: 800; margin-bottom: 1mm; }
    .trap-card p { font-size: 7.3pt; line-height: 1.36; color: #1f2937; }
    .chk-matrix { display: grid; grid-template-columns: 1fr 1fr; gap: 2.2mm 4mm; font-size: 7.4pt; border: 0.9pt solid #000; padding: 3mm; background: #f8fafc; margin-bottom: 2.5mm; }
    .arch-tbl td { padding: 2mm 2mm; font-size: 7.15pt; }
    .spag-bank { width: 100%; border-collapse: collapse; margin-bottom: 3mm; }
    .spag-bank td { border: 0.7pt solid #374151; padding: 2mm 1.8mm; font-size: 7.6pt; font-weight: 700; text-align: center; background: #f8fafc; }
    .strand-tbl td { padding: 2.2mm 1.8mm; font-size: 7pt; line-height: 1.34; }
    .factor-list { padding-left: 4.5mm; font-size: 7.5pt; line-height: 1.48; margin-bottom: 2mm; }
    .dates-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; margin-bottom: 2mm; }
    .date-cell { border: 0.8pt solid #000; padding: 2mm 1.8mm; background: #f8fafc; text-align: center; }
    .date-cell b { display: block; font-size: 9.2pt; font-family: 'Lora', Georgia, serif; }
    .date-cell span { font-size: 6.4pt; line-height: 1.22; color: #1f2937; }

    /* Part 2: Worked Models */
    .legend-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.4mm; }
    .leg-item { border: 0.8pt solid #374151; padding: 2.3mm 2.8mm; font-size: 7.3pt; line-height: 1.32; display: flex; align-items: center; gap: 2mm; }
    .m-tag { background: #000; color: #fff; font-size: 6.1pt; font-weight: 800; padding: 0.7mm 1.8mm; letter-spacing: 0.05em; white-space: nowrap; }
    .md-block { border: 0.9pt solid #000; border-radius: 1mm; padding: 2.6mm 3mm; background: #fff; }
    .md-bhead { display: flex; justify-content: space-between; align-items: center; gap: 2mm; border-bottom: 1.2pt solid #000; padding-bottom: 1.2mm; margin-bottom: 1.8mm; }
    .ex-qnum { background: #000; color: #fff; font-size: 7pt; font-weight: 800; padding: 0.7mm 2.2mm; border-radius: 0.5mm; letter-spacing: 0.04em; white-space: nowrap; }
    .md-btitle { font-weight: 800; font-size: 8.2pt; flex: 1; margin-left: 1mm; }
    .ex-marks { font-size: 7pt; font-weight: 800; color: #1f2937; white-space: nowrap; }
    .md-stem { background: #f3f4f6; border-left: 2.6pt solid #000; padding: 1.7mm 2.5mm; font-size: 7.5pt; line-height: 1.34; font-weight: 600; margin-bottom: 1.8mm; }
    .md-stim { font-size: 7pt; font-style: italic; color: #374151; margin-bottom: 1.8mm; }
    /* Shared readable spacing: bump essay & table breathing room so pages fill 90–96% cleanly */
    .md-answer { font-family: 'Lora', Georgia, serif; font-size: 9pt; line-height: 1.5; color: #000; }
    .md-answer p { margin-bottom: 2.6mm; }
    .md-answer p:last-child { margin-bottom: 0; }
    .md-ans-compact { font-size: 8.4pt; line-height: 1.44; }
    .md-ans-tight { font-size: 8.1pt; line-height: 1.4; }
    .md-ans-tight p { margin-bottom: 2.1mm; }
    .md-answer-essay { font-size: 8.2pt; line-height: 1.42; }
    .md-answer-essay p { margin-bottom: 2.1mm; }
    .mc-pacing-box { border: 1pt solid #000; padding: 2.6mm 3.4mm; background: #fff; }
    .mc-pacing-row { display: flex; justify-content: space-between; font-size: 7.2pt; color: #1f2937; }
    .src-work-box { border: 0.9pt solid #000; background: #fff; padding: 3mm 3.4mm; margin-top: 3.5mm; }
    .swb-lbl { font-size: 7.3pt; color: #000; }
    .src-anno-panel { border: 0.9pt solid #000; padding: 2.5mm 3mm; margin-top: 2.8mm; margin-bottom: 2.8mm; background: #fff; flex-shrink: 0; }
    .essay-self-chk { border: 0.9pt solid #000; background: #f8fafc; padding: 2.2mm 3mm; margin-top: 3mm; margin-bottom: 2.5mm; }
    .esc-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 4mm; font-size: 7.2pt; font-weight: 600; }
    .bi-pillars-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; margin-bottom: 3.5mm; }
    .bi-pillars-4 > div { border: 0.9pt solid #000; background: #f8fafc; padding: 2.6mm; }
    .bi-pillars-4 b { display: block; font-size: 7.6pt; margin-bottom: 0.6mm; }
    .bi-pillars-4 span { font-size: 6.8pt; line-height: 1.3; color: #374151; }
    .ind-list { padding-left: 4mm; font-size: 7.6pt; line-height: 1.4; margin-bottom: 2.2mm; }
    .ind-compact { font-size: 7.3pt; line-height: 1.34; margin-bottom: 1.8mm; }
    .kdp-picture-credits { font-size: 7.8pt; line-height: 1.48; color: #1f2937; }
    .pr-q-card { border: 1pt solid #000; padding: 3.4mm 3.6mm; margin-bottom: 3.4mm; background: #fff; }
    .pr-secB-card { padding: 3.2mm 3.4mm; margin-bottom: 3mm; }
    .pr-qtxt { font-size: 9.1pt; line-height: 1.46; color: #000; }
    .data-tbl td, .toc-tbl td, .score-master td, .pr-score-tbl td, .sm-table td { border: 0.7pt solid #374151; padding: 1.9mm 2.2mm; vertical-align: top; }
    .clock-tbl td { padding: 2.7mm 2.4mm; font-size: 7.9pt; }
    .trap-card { border: 0.9pt solid #000; padding: 3.4mm 3.6mm; background: #fff; border-top: 2.6pt solid #000; }
    .trap-card p { font-size: 7.7pt; line-height: 1.44; color: #1f2937; }
    .arch-tbl td { padding: 2.35mm 2.1mm; font-size: 7.4pt; }
    .strand-tbl td { padding: 3.1mm 2mm; font-size: 7.3pt; line-height: 1.42; }
    .date-cell { border: 0.8pt solid #000; padding: 2.8mm 2mm; background: #f8fafc; text-align: center; }
    .sm-table td { padding: 2.7mm 2.2mm; font-size: 7.7pt; }
    .routine-tbl td { padding: 3.8mm 2.4mm; font-size: 8.1pt; }
    .footer { margin-top: auto; padding-top: 1.8mm; border-top: 0.8pt solid #000; display: flex; justify-content: space-between; align-items: center; font-size: 6.8pt; font-weight: 600; color: #374151; flex-shrink: 0; }
    .callout-mono { border-left: 3pt solid #000; background: #f3f4f6; padding: 2.8mm 3.6mm; font-size: 7.9pt; line-height: 1.42; flex-shrink: 0; margin-top: 2.5mm; margin-bottom: 2.5mm; }
    .callout-outline { border: 0.9pt solid #000; background: #fff; padding: 2.6mm 3.4mm; font-size: 7.7pt; line-height: 1.4; flex-shrink: 0; margin-top: 2.5mm; margin-bottom: 2.5mm; border-radius: 1mm; }
    .pair-note-strip { border-left: 3pt solid #000; background: #f3f4f6; padding: 2.8mm 3.6mm; font-size: 7.6pt; line-height: 1.4; margin-top: 2.5mm; margin-bottom: 2.5mm; }
    .bi-final-bar { margin-top: 3mm; display: flex; justify-content: space-between; align-items: center; border-top: 1.2pt solid #000; padding-top: 3mm; margin-bottom: 2.5mm; font-size: 8.2pt; }
    .md-tag-inline { display: inline-block; background: #000; color: #fff; font-family: 'Inter', sans-serif; font-size: 5.7pt; font-weight: 800; letter-spacing: 0.05em; padding: 0.35mm 1.5mm; margin-right: 1.2mm; vertical-align: 0.3mm; }
    .vs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; }
    .vs-stack { display: flex; flex-direction: column; gap: 3.5mm; }
    .vs-col { border: 0.9pt solid #000; padding: 2.5mm 2.8mm; border-radius: 0.8mm; }
    .vs-dev { background: #f8fafc; border-style: dashed; }
    .vs-top { background: #fff; border-width: 1.2pt; }
    .vs-h { font-size: 7pt; font-weight: 800; letter-spacing: 0.06em; padding-bottom: 1mm; margin-bottom: 1.6mm; border-bottom: 1pt solid #000; }
    .vs-note { font-family: 'Inter', sans-serif; font-size: 6.9pt; line-height: 1.32; color: #374151; font-style: italic; border-top: 0.6pt dashed #9ca3af; padding-top: 1mm; margin-top: 1mm; }
    .vs-note-bar { font-size: 7pt; padding: 1.6mm 2.4mm; background: #f3f4f6; border-left: 2.5pt solid #6b7280; margin-top: -1mm; }
    .bar-top { border-left-color: #000; font-weight: 600; }
    .formula-box { display: flex; align-items: stretch; gap: 2mm; }
    .fm-part { flex: 1; border: 0.9pt solid #000; padding: 2.4mm; background: #f8fafc; }
    .fm-part b { display: block; font-size: 7.8pt; margin-bottom: 0.6mm; }
    .fm-part span { font-size: 6.9pt; line-height: 1.3; color: #1f2937; }
    .fm-res { background: #111827; color: #fff; }
    .fm-res span { color: #e5e7eb; }
    .fm-arrow { display: flex; align-items: center; font-weight: 800; font-size: 13pt; }
    .md-source-box { border: 0.9pt solid #000; padding: 2.5mm 3mm; background: #fff; }
    .md-src-prov { font-size: 7.1pt; line-height: 1.32; border-bottom: 0.7pt solid #9ca3af; padding-bottom: 1.2mm; margin-bottom: 1.8mm; }
    .md-src-photo-lg img { width: 100%; height: 95mm; object-fit: contain; background: #f8fafc; display: block; }
    .src-quote { font-family: 'Lora', Georgia, serif; font-size: 8.6pt; line-height: 1.46; }
    .src-quote-lg { font-family: 'Lora', Georgia, serif; font-size: 10pt; line-height: 1.6; }
    .anno-prompt-box { border: 0.9pt solid #000; padding: 2.6mm 3mm; background: #f8fafc; }
    .anno-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm 4mm; font-size: 7pt; }
    .anno-para-row { display: grid; grid-template-columns: 1fr 48mm; gap: 2.8mm; margin-bottom: 2.5mm; align-items: stretch; }
    .anno-para-txt { font-family: 'Lora', Georgia, serif; font-size: 8.1pt; line-height: 1.42; border: 0.7pt solid #9ca3af; padding: 2.2mm 2.5mm; background: #fff; }
    .anno-para-note { font-size: 6.8pt; line-height: 1.32; padding: 2mm 2.2mm; border-left: 2.5pt solid #000; background: #f3f4f6; font-weight: 600; }
    .note-dev { border-left-color: #4b5563; }
    .tag-strip-list { border-top: 0.9pt solid #000; margin-top: 2.5mm; padding-top: 1.8mm; display: flex; flex-direction: column; gap: 1.2mm; font-size: 6.95pt; line-height: 1.3; }
    .fu-lbl { width: 38mm; font-weight: 800; background: #f3f4f6 !important; }
    .two-col-mini { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 3mm; font-size: 7.05pt; line-height: 1.32; border: 0.8pt solid #000; padding: 2.2mm 2.8mm; background: #f8fafc; }
    .clinic-card { border: 1pt solid #000; margin-bottom: 3mm; }
    .cc-h { background: #111827; color: #fff; font-size: 7.3pt; font-weight: 800; padding: 1.7mm 2.8mm; }
    .cc-grid { display: grid; grid-template-columns: 1fr 1fr; }
    .cc-bad, .cc-good { padding: 2.6mm 3mm; font-size: 7.5pt; line-height: 1.38; }
    .cc-bad { background: #f8fafc; border-right: 0.8pt solid #000; }
    .cc-bad b, .cc-good b { display: block; font-size: 6.8pt; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.8mm; }
    .plan-3-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.8mm; }
    .plan-4-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; }
    .plan-box { border: 0.9pt solid #000; padding: 2.2mm 2.6mm; background: #fff; }
    .plan-box b { font-size: 7.4pt; display: block; margin-bottom: 0.5mm; }
    .plan-box p { font-size: 6.6pt; color: #374151; margin-bottom: 1mm; }
    .protocol-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
    .proto-card { border: 1pt solid #000; padding: 3mm 3.4mm; background: #fff; border-top: 2.6pt solid #000; }
    .proto-card b { font-size: 8.2pt; display: block; margin-bottom: 1mm; }
    .proto-card p { font-size: 7.5pt; line-height: 1.38; color: #1f2937; }

    /* Part 3: Mocks */
    .mock-cover-page { justify-content: space-between; }
    .mc-top { display: flex; justify-content: space-between; border-top: 2.5pt solid #000; border-bottom: 1.2pt solid #000; padding: 2.2mm 0; font-size: 7.8pt; font-weight: 800; letter-spacing: 0.09em; }
    .mc-head { text-align: center; padding: 5mm 2mm 2mm; }
    .mc-kicker { font-size: 7.4pt; font-weight: 800; letter-spacing: 0.1em; color: #374151; margin-bottom: 2.5mm; }
    .mc-head h1 { font-family: 'Lora', Georgia, serif; font-size: 23pt; margin-bottom: 1.2mm; }
    .mc-head h2 { font-family: 'Lora', Georgia, serif; font-size: 13pt; font-weight: 400; color: #1f2937; margin-bottom: 3mm; }
    .mc-theme-pill { display: inline-block; border: 1pt solid #000; padding: 1.3mm 3.8mm; font-size: 7.5pt; font-weight: 700; background: #f3f4f6; }
    .mc-meta-box { border: 1.2pt solid #000; padding: 3mm 4mm; background: #f8fafc; font-size: 8pt; }
    .mc-row { display: flex; justify-content: space-between; padding: 1mm 0; border-bottom: 0.5pt dashed #9ca3af; }
    .mc-row:last-child { border-bottom: none; }
    .mc-cand-box { border: 1.2pt solid #000; padding: 4mm; display: flex; flex-direction: column; gap: 4mm; }
    .mc-cand-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4mm; }
    .mc-cand-row { display: flex; align-items: flex-end; gap: 2mm; font-size: 8pt; font-weight: 700; }
    .mc-cand-row span { flex: 1; border-bottom: 0.9pt solid #000; height: 5mm; }
    .mc-inst { border-left: 3pt solid #000; padding: 3mm 4mm; background: #f8fafc; }
    .mc-inst h3 { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 1.8mm; }
    .mc-inst ul { padding-left: 4.5mm; font-size: 8pt; line-height: 1.5; }
    .mc-turn { text-align: center; font-weight: 800; font-size: 8pt; padding: 2.2mm; border: 1pt solid #000; background: #f3f4f6; }
    .mock-src-a-box { flex: 1; display: flex; flex-direction: column; min-height: 0; }
    .mock-src-img-wrap { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; background: #f8fafc; border: 0.6pt solid #9ca3af; padding: 2mm; }
    .mock-src-img-wrap img { max-width: 100%; max-height: 152mm; object-fit: contain; display: block; }
    .nop-hint { font-size: 7.2pt; font-weight: 600; margin-top: 1.8mm; }
    .src-b-split { display: grid; grid-template-columns: 1fr 48mm; gap: 3.5mm; flex: 1; min-height: 0; }
    .src-b-card { padding: 4mm; }
    .src-b-margin { border: 0.9pt solid #000; background: #f8fafc; padding: 2.5mm; }
    .sbm-h { font-size: 6.7pt; font-weight: 800; letter-spacing: 0.08em; border-bottom: 0.9pt solid #000; padding-bottom: 1mm; margin-bottom: 2mm; }
    .sbm-lbl { font-size: 6.6pt; font-weight: 700; color: #374151; }

    /* Practice Questions (shared audit selectors) */
    .pr-banner { display: flex; justify-content: space-between; align-items: center; gap: 3mm; border: 1.3pt solid #000; padding: 2.8mm 3.4mm; margin-bottom: 3mm; background: #f8fafc; }
    .pr-kicker { font-size: 6.4pt; font-weight: 800; letter-spacing: 0.08em; color: #374151; }
    .pr-banner h1 { font-family: 'Lora', Georgia, serif; font-size: 14.5pt; margin: 0.6mm 0; }
    .pr-banner p { font-size: 7.3pt; line-height: 1.3; color: #1f2937; }
    .pr-b-stats { border-left: 1.2pt solid #000; padding-left: 3mm; text-align: right; white-space: nowrap; }
    .pr-b-stats b { display: block; font-size: 11.5pt; }
    .pr-b-stats span { display: block; font-size: 6.8pt; font-weight: 700; color: #374151; }
    .pr-sec-bar { display: flex; justify-content: space-between; background: #111827; color: #fff; font-size: 7.2pt; font-weight: 800; padding: 1.9mm 2.8mm; margin-bottom: 2.8mm; letter-spacing: 0.03em; }
    .pr-q-card { border: 1pt solid #000; padding: 3mm 3.2mm; margin-bottom: 3mm; background: #fff; }
    .pr-secB-card { padding: 2.6mm 3mm; margin-bottom: 2.4mm; }
    .pr-q-row { display: grid; grid-template-columns: 12mm 1fr 11mm; gap: 2.4mm; align-items: start; }
    .pr-q-sub { margin-top: 2.6mm; padding-top: 2.4mm; border-top: 0.7pt dashed #9ca3af; }
    .pr-qnum { font-size: 9pt; font-weight: 800; }
    .pr-qtxt { font-size: 8.6pt; line-height: 1.42; color: #000; }
    .pr-qmk { font-weight: 800; font-size: 8.2pt; text-align: right; }
    .pr-q-total { font-size: 6.7pt; color: #374151; font-style: italic; margin-top: 1.8mm; text-align: right; }
    .pr-fu-mini { width: 100%; border-collapse: collapse; margin-top: 2mm; font-size: 7pt; }
    .pr-fu-mini td { border: 0.7pt solid #374151; padding: 1.8mm 2mm; width: 50%; background: #f8fafc; }
    .pr-stim-box { margin: 2mm 0 0 12mm; border: 0.8pt solid #374151; background: #f8fafc; padding: 2mm 2.6mm; font-size: 7.4pt; }
    .pr-stim-h { font-weight: 700; margin-bottom: 0.8mm; }
    .pr-stim-box ul { padding-left: 4mm; margin-bottom: 0.8mm; }
    .pr-stim-f { font-style: italic; font-size: 6.9pt; }
    .pr-choice-head { text-align: center; border-top: 1.2pt solid #000; border-bottom: 1.2pt solid #000; padding: 1.6mm 0; margin: 2mm 0 2.5mm; font-size: 7.8pt; }
    .pr-choice-head span { font-size: 6.8pt; color: #374151; }
    .pr-either-lbl { font-size: 6.8pt; font-weight: 800; letter-spacing: 0.08em; margin-bottom: 1mm; }
    .pr-or-divider { text-align: center; margin: 1.5mm 0 2mm; position: relative; }
    .pr-or-divider span { background: #fff; padding: 0 3mm; font-size: 8.5pt; font-weight: 800; letter-spacing: 0.1em; border: 0.9pt solid #000; }
    .pr-turn-note { border: 0.9pt solid #000; background: #f3f4f6; padding: 2.2mm 3mm; font-size: 7.4pt; text-align: center; margin-bottom: 2.5mm; }

    /* Ruled Writing Booklet (STRICT 8.5 mm pitch!) */
    .exw-qhead { display: flex; justify-content: space-between; align-items: center; gap: 3mm; border-bottom: 1.2pt solid #000; padding-bottom: 1.4mm; margin-bottom: 1.6mm; flex-shrink: 0; }
    .exw-qhead > div:first-child { display: flex; align-items: center; gap: 2mm; flex: 1; min-width: 0; }
    .exw-qnum { background: #000; color: #fff; font-size: 7pt; font-weight: 800; padding: 0.6mm 2mm; white-space: nowrap; }
    .exw-qtitle { font-size: 7.7pt; font-weight: 700; line-height: 1.25; }
    .exw-meta { display: flex; align-items: center; gap: 2.5mm; font-size: 7pt; font-weight: 700; white-space: nowrap; }
    .exw-tip { font-size: 6.9pt; color: #374151; margin-bottom: 1.5mm; flex-shrink: 0; }
    .exw-circle { border: 1pt solid #000; border-radius: 99px; padding: 0.3mm 2.2mm; font-weight: 800; }
    .exw-lines { flex-shrink: 0; }
    .exw-lines-margin { border-left: 0.7pt solid #9ca3af; margin-left: 6mm; padding-left: 2.5mm; }
    .exw-line { height: 8.5mm; border-bottom: 0.55pt solid #6b7280; }
    .exw-line-sm { height: 7mm; border-bottom: 0.55pt solid #9ca3af; }
    .exw-line-fu { height: 8.5mm; border-bottom: 0.55pt solid #6b7280; }
    .exw-fu-box { border: 0.9pt solid #000; flex-shrink: 0; }
    .exw-fu-row { padding: 1.6mm 2.6mm; border-bottom: 0.8pt solid #000; }
    .exw-fu-row:last-child { border-bottom: none; }
    .exw-fu-lbl { font-size: 7pt; margin-bottom: 0.5mm; }
    .exw-fu-lbl span { color: #4b5563; font-style: italic; }
    .exw-spag-strip { margin-top: 2mm; border: 0.9pt solid #000; background: #f8fafc; padding: 2mm 2.8mm; display: flex; justify-content: space-between; font-size: 6.9pt; flex-shrink: 0; }

    /* Part 4: Mark Schemes, Scorecards, Tracker & Back Matter */
    .reflect-box { border: 0.9pt solid #000; padding: 3mm; background: #fff; font-size: 7.6pt; }
    .grade-band-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; margin-bottom: 3mm; }
    .grade-band-grid > div { border: 1pt solid #000; padding: 2.5mm 1.5mm; text-align: center; background: #f8fafc; }
    .grade-band-grid b { display: block; font-size: 8.2pt; }
    .grade-band-grid span { font-size: 7.1pt; font-weight: 700; color: #374151; }
    .ind-list { padding-left: 4mm; font-size: 7.1pt; line-height: 1.32; margin-bottom: 1.8mm; }
    .ind-compact { font-size: 6.75pt; line-height: 1.26; margin-bottom: 1.2mm; }
    .ind-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 2.6mm; }
    .ind-box { border: 0.8pt solid #374151; padding: 2.2mm 2.6mm; background: #f8fafc; font-size: 6.9pt; line-height: 1.3; }
    .ind-box ul { padding-left: 3.8mm; margin-top: 0.8mm; }
    .sm-table td { padding: 2.2mm 2mm; font-size: 7.4pt; }
    .sm-total-row td { background: #f3f4f6 !important; border-top: 1.3pt solid #000; }
    .sm-qr-card { display: grid; grid-template-columns: 27mm 1fr; gap: 4mm; align-items: center; border: 1.2pt solid #000; padding: 3mm 3.6mm; margin-top: 3mm; background: #fff; }
    .sm-qr-box { width: 27mm; height: 27mm; border: 0.8pt solid #000; padding: 0.9mm; }
    .sm-qr-card h3 { font-family: 'Lora', Georgia, serif; font-size: 11pt; margin-bottom: 1mm; }
    .sm-qr-card p { font-size: 7.3pt; line-height: 1.36; }
    .fix-list { display: flex; flex-direction: column; gap: 2.2mm; }
    .fix-item { border: 0.8pt solid #374151; padding: 2mm 2.5mm; font-size: 7.1pt; }
    .bar-tracker { border: 0.9pt solid #000; padding: 3mm; background: #f8fafc; }
    .bt-row { display: grid; grid-template-columns: 18mm 1fr; gap: 2.5mm; align-items: center; margin-bottom: 2.5mm; font-size: 7.6pt; }
    .bt-grid { display: grid; grid-template-columns: repeat(13, 1fr); border: 0.8pt solid #000; background: #fff; }
    .bt-grid span { border-right: 0.5pt solid #9ca3af; font-size: 6pt; text-align: center; padding: 2.2mm 0; color: #6b7280; }
    .bt-grid span:last-child { border-right: none; }
    .bt-legend { font-size: 6.8pt; color: #374151; text-align: right; }
    .rt-blank td { height: 8.5mm; }
    .routine-tbl td { padding: 3mm 2.2mm; font-size: 7.7pt; }
    .kdp-picture-credits { font-size: 7.1pt; line-height: 1.38; color: #1f2937; }
    .kdp-picture-credits h2 { display: none; }
    .kdp-picture-credits h3 { font-size: 7.6pt; text-transform: uppercase; letter-spacing: 0.06em; color: #000; border-bottom: 0.8pt solid #000; padding-bottom: 0.8mm; margin: 3mm 0 1.8mm; }
    .kdp-picture-credits ul { padding-left: 4mm; display: flex; flex-direction: column; gap: 1.8mm; }
    .kdp-credits-notice { margin-top: 2.5mm; padding: 2mm 2.8mm; background: #f3f4f6; border-left: 2.4pt solid #000; font-size: 6.9pt; }
    .hub-qr-hero { display: grid; grid-template-columns: 36mm 1fr; gap: 5mm; align-items: center; border: 1.4pt solid #000; padding: 4mm; background: #fff; margin-bottom: 3.5mm; }
    .hub-qr-big { width: 36mm; height: 36mm; border: 0.9pt solid #000; padding: 1.2mm; }
    .hub-qr-hero h2 { font-family: 'Lora', Georgia, serif; font-size: 14pt; margin-bottom: 1.5mm; }
    .hub-qr-hero p { font-size: 7.8pt; line-height: 1.4; }
    .hub-url { font-family: monospace; font-size: 7.1pt; margin-top: 1.5mm; font-weight: 700; }
    .hub-features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin-bottom: 4mm; }
    .hf-card { border: 0.9pt solid #000; padding: 2.8mm; background: #f8fafc; font-size: 7.3pt; line-height: 1.36; }
    .hf-card b { display: block; font-size: 7.8pt; margin-bottom: 1mm; }
    .companion-promo { border: 1.3pt solid #000; border-left: 5pt solid #000; padding: 4mm 4.5mm; background: #fff; }
    .comp-kicker { font-size: 6.5pt; font-weight: 800; letter-spacing: 0.08em; color: #374151; margin-bottom: 1mm; }
    .companion-promo h3 { font-family: 'Lora', Georgia, serif; font-size: 13pt; margin-bottom: 0.8mm; }
    .comp-sub { font-size: 7.8pt; font-weight: 700; color: #374151; margin-bottom: 2mm; }
    .companion-promo p { font-size: 7.8pt; line-height: 1.44; margin-bottom: 2mm; }
    .comp-note { font-size: 7.3pt; font-weight: 700; background: #f3f4f6; padding: 2mm 2.8mm; }
    .bi-series-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin-bottom: 4mm; }
    .bi-series-card { border: 0.9pt solid #000; padding: 3mm 3.4mm; background: #fff; }
    .bi-series-card b { display: block; font-size: 8.2pt; margin-bottom: 0.8mm; }
    .bi-series-card span { font-size: 7pt; color: #374151; }
    .b2b-box { border: 1.3pt solid #000; background: #f8fafc; padding: 4mm 4.5mm; margin-bottom: 4mm; }
    .b2b-kicker { font-size: 6.5pt; font-weight: 800; letter-spacing: 0.09em; color: #374151; margin-bottom: 1mm; }
    .b2b-box h3 { font-family: 'Lora', Georgia, serif; font-size: 12.5pt; margin-bottom: 1.4mm; }
    .b2b-box p { font-size: 7.9pt; line-height: 1.42; margin-bottom: 1.6mm; }
    .b2b-contact { font-size: 8.2pt; }
    .bi-review { border: 0.9pt solid #000; padding: 3.4mm 4mm; margin-bottom: 3.5mm; }
    .bi-review h3 { font-size: 8.8pt; margin-bottom: 1.2mm; }
    .bi-review p { font-size: 7.7pt; line-height: 1.44; }
    .bi-disclaim-box { border-left: 3pt solid #000; background: #f3f4f6; padding: 3mm 3.5mm; font-size: 7.2pt; line-height: 1.42; margin-bottom: 3.5mm; }
    .bi-final-bar { margin-top: auto; display: flex; justify-content: space-between; align-items: center; border-top: 1.2pt solid #000; padding-top: 2.8mm; margin-bottom: 2.5mm; font-size: 8pt; }
    .bi-final-brand { display: inline-flex; align-items: center; gap: 2mm; }
  `;

  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>${esc(cfg.bookTitle)}</title><style>${css}</style></head><body>${pages.join('\n')}</body></html>`;
}

// =========================================================================
// MATCHED "MIDNIGHT AUTHORITY" WRAPAROUND COVER (A4 + 0.125 in Bleed)
// =========================================================================
function buildWrapCoverHtml({ cfg, coverColorUri, totalPages, lookUris }) {
  const bleedMm = BLEED_IN * MM_PER_IN;
  const spineIn = totalPages * SPINE_PER_PAGE_IN;
  const spineMm = spineIn * MM_PER_IN;
  const coverWIn = BLEED_IN + TRIM_W_IN + spineIn + TRIM_W_IN + BLEED_IN;
  const coverHIn = BLEED_IN + TRIM_H_IN + BLEED_IN;
  const coverWmm = coverWIn * MM_PER_IN;
  const coverHmm = coverHIn * MM_PER_IN;

  const css = `
    ${fontFacesCss()}
    @page { size: ${coverWIn.toFixed(4)}in ${coverHIn.toFixed(4)}in; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { margin: 0; padding: 0; font-family: 'Inter', Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .wrap { width: ${coverWmm.toFixed(3)}mm; height: ${coverHmm.toFixed(3)}mm; display: grid; grid-template-columns: ${(TRIM_W_IN + BLEED_IN) * MM_PER_IN}mm ${spineMm.toFixed(3)}mm ${(TRIM_W_IN + BLEED_IN) * MM_PER_IN}mm; overflow: hidden; background: ${cfg.accentNavy}; }

    /* BACK COVER */
    .back-panel { height: ${coverHmm.toFixed(3)}mm; background: ${cfg.accentCream}; padding: ${bleedMm.toFixed(3)}mm 0 ${bleedMm.toFixed(3)}mm ${bleedMm.toFixed(3)}mm; display: flex; flex-direction: column; overflow: hidden; }
    .bk-mast { background: ${cfg.accentNavy}; color: #fff; padding: 6.5mm 10mm 5.5mm 10mm; display: flex; justify-content: space-between; align-items: center; border-bottom: 1.6mm solid ${cfg.accentGold}; flex-shrink: 0; }
    .bk-brand { display: inline-flex; align-items: center; gap: 2.5mm; font-family: 'Lora', serif; font-size: 15pt; font-weight: 700; }
    .bk-brand b { color: ${cfg.accentGold}; }
    .bk-meta { font-size: 8pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #e2e8f0; }
    .bk-body { flex: 1; display: flex; flex-direction: column; padding: 8mm 10mm 4mm; justify-content: space-between; }
    .bk-eyebrow { font-size: 7.4pt; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: ${cfg.accentTeal}; margin-bottom: 1.8mm; }
    .bk-h { font-family: 'Lora', Georgia, serif; font-size: 25pt; line-height: 1.08; color: ${cfg.accentNavy}; margin-bottom: 2.8mm; }
    .bk-lead { font-size: 9.8pt; line-height: 1.46; color: #1e293b; margin-bottom: 4mm; }
    .bk-pillars { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.5mm; padding-top: 3.5mm; border-top: 1.4pt solid ${cfg.accentGold}; }
    .bk-p { border: 0.8pt solid #cbd5e1; background: #fff; padding: 3.2mm; border-top: 2.4pt solid ${cfg.accentNavy}; }
    .bk-p-num { font-family: 'Cinzel', serif; font-size: 13pt; font-weight: 800; color: ${cfg.accentTeal}; margin-bottom: 1mm; }
    .bk-p b { display: block; font-size: 8.6pt; color: ${cfg.accentNavy}; margin-bottom: 1.2mm; }
    .bk-p p { font-size: 7.3pt; line-height: 1.38; color: #334155; }
    .bk-look { margin-top: 3mm; }
    .bk-look-h { font-size: 7.4pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: ${cfg.accentNavy}; margin-bottom: 2mm; display: flex; justify-content: space-between; }
    .bk-look-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.5mm; }
    .bk-thumb figure { text-align: center; }
    .bk-thumb img { width: 100%; height: 64mm; object-fit: cover; object-position: top center; border: 0.9pt solid ${cfg.accentNavy}; box-shadow: 0 1.2mm 2.5mm rgba(15,23,42,0.16); display: block; background: #fff; }
    .bk-thumb figcaption { font-size: 6.9pt; font-weight: 700; color: ${cfg.accentNavy}; margin-top: 1.3mm; }
    .bk-pair-band { background: ${cfg.accentNavy}; color: #fff; padding: 3.8mm 4.6mm; border-left: 4pt solid ${cfg.accentGold}; margin-top: 3mm; }
    .bk-pair-band b { display: block; font-size: 8.4pt; color: ${cfg.accentGold}; margin-bottom: 0.8mm; }
    .bk-pair-band span { font-size: 7.4pt; line-height: 1.36; color: #e2e8f0; }
    .bk-topics { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; margin-top: 3mm; }
    .bk-topic { border: 0.7pt solid #94a3b8; background: #fff; padding: 2mm 1.5mm; text-align: center; }
    .bk-topic b { display: block; font-size: 6.6pt; color: ${cfg.accentTeal}; }
    .bk-topic span { font-size: 6.6pt; font-weight: 700; color: ${cfg.accentNavy}; }
    .bk-footer { background: ${cfg.accentNavy}; color: #e2e8f0; margin-left: -${bleedMm.toFixed(3)}mm; padding: 4.5mm 10mm ${(bleedMm + 7.2).toFixed(3)}mm ${(bleedMm + 10).toFixed(3)}mm; display: grid; grid-template-columns: 1fr 56mm; gap: 6mm; align-items: end; flex-shrink: 0; border-top: 1.4mm solid ${cfg.accentGold}; }
    .bk-qr-row { display: flex; gap: 3.5mm; align-items: center; margin-bottom: 2.5mm; }
    .bk-qr { width: 18mm; height: 18mm; background: #fff; padding: 1mm; flex-shrink: 0; }
    .bk-qr svg { width: 100%; height: 100%; display: block; }
    .bk-qr-txt b { display: block; font-size: 8.1pt; color: ${cfg.accentGold}; margin-bottom: 0.7mm; }
    .bk-qr-txt span { font-size: 6.8pt; line-height: 1.32; color: #e2e8f0; }
    .bk-disclaim { font-size: 6.35pt; line-height: 1.32; color: #cbd5e1; }
    .bk-bc-col { display: flex; flex-direction: column; align-items: flex-end; gap: 1.5mm; }
    .bk-spec-line { font-size: 6.1pt; font-weight: 800; letter-spacing: 0.06em; color: ${cfg.accentGold}; }
    .kdp-barcode-reserve { width: 56mm; height: 34mm; background: #ffffff; flex-shrink: 0; }

    /* SPINE (5.49 mm @ 96p — >= 1.59 mm each side verified) */
    .spine-panel { background: ${cfg.accentNavy}; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .spine-text { writing-mode: vertical-rl; text-orientation: mixed; font-family: 'Inter', sans-serif; font-size: 5.5pt; font-weight: 800; letter-spacing: 0.1em; color: #fff; white-space: nowrap; line-height: 1; }
    .spine-text b { color: ${cfg.accentGold}; }

    /* FRONT COVER — MIDNIGHT AUTHORITY (PAIRED WITH 118p v6) */
    .front-panel { height: ${coverHmm.toFixed(3)}mm; background: ${cfg.accentNavy}; padding-right: ${bleedMm.toFixed(3)}mm; display: flex; flex-direction: column; overflow: hidden; }
    .fr-board-bar { background: ${cfg.accentTeal}; color: #fff; padding: ${(bleedMm + 5.2).toFixed(3)}mm 10mm 4.6mm 10mm; margin-right: -${bleedMm.toFixed(3)}mm; display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5mm solid ${cfg.accentGold}; flex-shrink: 0; }
    .fr-board-lbl { font-size: 9.8pt; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }
    .fr-year-pill { background: ${cfg.accentGold}; color: ${cfg.accentNavy}; font-size: 8.8pt; font-weight: 800; letter-spacing: 0.06em; padding: 1.5mm 3.8mm; border-radius: 0.8mm; }
    .fr-upper { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 8mm 11mm 5mm; justify-content: space-between; background: linear-gradient(180deg, #162B4D 0%, #0D1B30 100%); }
    .fr-brand { display: inline-flex; align-items: center; gap: 3mm; font-family: 'Cinzel', serif; font-size: 16pt; font-weight: 800; letter-spacing: 0.16em; color: #fff; }
    .fr-brand b { color: ${cfg.accentGold}; }
    .fr-kicker { font-size: 8.8pt; font-weight: 800; letter-spacing: 0.11em; color: #F6CF78; text-transform: uppercase; }
    .fr-title { font-family: 'Lora', Georgia, serif; font-size: 40pt; font-weight: 700; line-height: 1.04; color: #ffffff; }
    .fr-sub { font-size: 11.4pt; font-weight: 500; line-height: 1.32; color: #dbeafe; max-width: 166mm; }
    .fr-strap { width: 100%; background: rgba(255,255,255,0.08); border: 1.4pt solid ${cfg.accentGold}; padding: 3.2mm 4mm; font-size: 12.2pt; font-weight: 800; letter-spacing: 0.08em; color: #ffffff; }
    .fr-steps { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
    .fr-step { background: rgba(255,255,255,0.06); border-top: 2.5pt solid ${cfg.accentGold}; padding: 2.5mm 2mm; text-align: center; }
    .fr-step b { display: block; font-size: 9pt; color: #ffffff; }
    .fr-step span { display: block; font-size: 7.4pt; color: #cbd5e1; margin-top: 0.6mm; }
    .fr-plate { width: 100%; margin: 2mm 0 1mm; }
    .fr-plate-frame { border: 1.6pt solid ${cfg.accentGold}; padding: 2mm; background: #0B172A; }
    .fr-plate-frame img { width: 100%; height: 98mm; object-fit: cover; display: block; filter: grayscale(100%) contrast(1.06); }
    .fr-plate figcaption { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 9pt; color: #e2e8f0; margin-top: 2mm; }
    .fr-foot { background: ${cfg.accentTeal}; color: #fff; margin-right: -${bleedMm.toFixed(3)}mm; padding: 4.4mm 10mm ${(bleedMm + 5.2).toFixed(3)}mm 10mm; border-top: 1.5mm solid ${cfg.accentGold}; display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; align-items: center; flex-shrink: 0; }
    .fr-feat { font-size: 9.2pt; font-weight: 800; letter-spacing: 0.04em; border-right: 0.8pt solid rgba(255,255,255,0.35); padding: 0 2mm; color: #fff; }
    .fr-feat:last-child { border-right: none; }
  `;

  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>${esc(cfg.bookTitle)} — Wraparound Cover</title><style>${css}</style></head><body>
  <div class="wrap">
    <div class="back-panel">
      <div class="bk-mast">
        <span class="bk-brand">${historyStepMarkSvg({ light: true, size: 28 })}<span>History<b>Step</b></span></span>
        <span class="bk-meta">For Edexcel GCSE &middot; ${esc(cfg.specCode)}</span>
      </div>
      <div class="bk-body">
        <div>
          <div class="bk-eyebrow">Companion Exam Practice Workbook &middot; ${totalPages} A4 Pages</div>
          <h2 class="bk-h">Practise under timed conditions.<br>Self-mark with precision.</h2>
          <p class="bk-lead">${cfg.backCoverLead}</p>
          <div class="bk-pillars">
            ${cfg.backCoverPillars.map(([n, t, d]) => `<div class="bk-p"><div class="bk-p-num">${esc(n)}</div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}
          </div>
        </div>

        <div class="bk-look">
          <div class="bk-look-h"><span>Look Inside This Workbook</span><span>Strict A4 Monochrome &middot; 8.5 mm Ruled Lines</span></div>
          <div class="bk-look-grid">
            <div class="bk-thumb"><figure><img src="${lookUris[0]}" alt="Grade 8–9 annotated model"><figcaption>Annotated Grade 8–9 Model</figcaption></figure></div>
            <div class="bk-thumb"><figure><img src="${lookUris[1]}" alt="Unseen Mock source page"><figcaption>Unseen Western Front Source</figcaption></figure></div>
            <div class="bk-thumb"><figure><img src="${lookUris[2]}" alt="Ruled exam writing booklet"><figcaption>8-Page Exam Writing Booklet</figcaption></figure></div>
          </div>
        </div>

        <div>
          <div class="bk-pair-band">
            <b>Also Available: Full-Colour Visual Revision Guide &amp; Active Recall Book (118p)</b>
            <span>Zero overlap between books. Learn content, maps, audio recaps &amp; 80 quiz questions in the Visual Revision Guide, then sit all three unseen timed mocks in this workbook.</span>
          </div>
          <div class="bk-topics">
            ${cfg.coverTopics.map(([d, l]) => `<div class="bk-topic"><b>${esc(d)}</b><span>${esc(l)}</span></div>`).join('')}
          </div>
        </div>
      </div>

      <footer class="bk-footer">
        <div>
          <div class="bk-qr-row">
            <div class="bk-qr">${qrSvg(cfg.mockHubUrl)}</div>
            <div class="bk-qr-txt">
              <b>Digital Mock Review Studio &middot; No App Needed</b>
              <span>Scan to log your mock scores privately in your browser for tailored question feedback and revision priorities at <b>historystep.co.uk</b>.</span>
            </div>
          </div>
          <div class="bk-disclaim">${esc(cfg.backCoverDisclaimer)}</div>
        </div>
        <div class="bk-bc-col">
          <div class="bk-spec-line">FOR EDEXCEL ${esc(cfg.specCode)} &middot; ${totalPages}P A4</div>
          <div class="kdp-barcode-reserve" aria-label="Barcode reserve zone"></div>
        </div>
      </footer>
    </div>

    <div class="spine-panel"><div class="spine-text"><b>HISTORYSTEP</b> &middot; ${esc(cfg.spineTitle)} &middot; <b>${esc(cfg.spineCode)}</b></div></div>

    <div class="front-panel">
      <div class="fr-board-bar">
        <span class="fr-board-lbl">${esc(cfg.coverBoardBar)}</span>
        <span class="fr-year-pill">${esc(cfg.coverYearPill)}</span>
      </div>
      <div class="fr-upper">
        <div class="fr-brand">${historyStepMarkSvg({ light: true, size: 32 })}<span>HISTORY<b>STEP</b></span></div>
        <div class="fr-kicker">Independent GCSE (9&ndash;1) Exam Practice Series</div>
        <h1 class="fr-title">${esc(cfg.shortTitle)}</h1>
        <p class="fr-sub">${esc(cfg.coverSubtitle)}</p>
        <div class="fr-strap">${esc(cfg.coverStrap)}</div>
        <div class="fr-steps">
          <div class="fr-step"><b>1. Study Models</b><span>Developing vs Grade 8–9</span></div>
          <div class="fr-step"><b>2. Sit 3 Mocks</b><span>With 8-Page Booklets</span></div>
          <div class="fr-step"><b>3. Self-Mark</b><span>Indicative Points &amp; QR</span></div>
        </div>
        <figure class="fr-plate">
          <div class="fr-plate-frame"><img src="${coverColorUri}" alt="${esc(cfg.coverCaption)}"></div>
          <figcaption>${esc(cfg.frontCoverCaption)}</figcaption>
        </figure>
      </div>
      <div class="fr-foot">
        ${cfg.coverFootLine.map((t) => `<div class="fr-feat">${esc(t)}</div>`).join('')}
      </div>
    </div>
  </div>
  </body></html>`;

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

function buildListingSheetMd({ cfg, dims, interiorFile, coverFile }) {
  const combined = `${cfg.bookTitle}: ${cfg.kdpSubtitle}`;
  return `# Amazon KDP Upload Listing Sheet — ${cfg.shortTitle} Exam Practice & Unseen Mock Workbook

> **Generated:** ${new Date().toISOString().slice(0, 10)} · **Edition ID:** \`${cfg.editionId}\`  
> **Files:** \`${interiorFile}\` & \`${coverFile}\`  
> **Paired Launch Partner (Sun 3 Jan 2027):** *${cfg.companionGuide.title}* (\`HS-CRB-MED-COLOUR-118P-V6\`)

---

## 1. Paperback Details (Tab 1 in KDP)
| Field | Value to Paste |
| :--- | :--- |
| **Language** | English |
| **Book Title** | \`${cfg.bookTitle}\` (${cfg.bookTitle.length} chars) |
| **Subtitle** | \`${cfg.kdpSubtitle}\` (${cfg.kdpSubtitle.length} chars) |
| **Combined Title + Subtitle** | **${combined.length} chars** *(<= 148 char Amazon UK safe limit)* |
| **Series** | \`${cfg.seriesName}\` |
| **Edition Number** | \`1\` |
| **Primary Marketplace** | **Amazon.co.uk** |
| **Categories (Keep ALL inside Teen & Young Adult!)** | \`Teen & Young Adult > Education & Reference > History\` · \`Teen & Young Adult > Education & Reference > Study Guides\` |
| **Reading Age** | Min: \`14\` · Max: \`17\` |
| **ISBN** | Free KDP ISBN (Phase 1, Expanded Distribution OFF) |

### 7 Backend Keywords
${cfg.kdpKeywords.map((k, i) => `${i + 1}. \`${k}\``).join('\n')}

### Ready-to-Paste Amazon Book Description (HTML)
\`\`\`html
${cfg.amazonDescriptionHtml}
\`\`\`

---

## 2. Print Settings & Pricing (Tabs 2 & 3)
| Setting | Exact Value |
| :--- | :--- |
| **Interior & Paper** | Black & White interior with **White paper** |
| **Trim Size** | **A4 (\`8.27 × 11.69 in\` / \`210 × 297 mm\`)** |
| **Bleed Settings** | **No Bleed** (interior) · Cover PDF: \`${dims.coverWIn} × ${dims.coverHIn} in\` (\`${dims.coverWmm} × ${dims.coverHmm} mm\`, includes \`0.125 in\` bleed) |
| **Cover Finish** | **Matte** |
| **Page Count / Spine** | **${dims.totalPages} pages** · Spine: **${dims.spineMm} mm** (lettered, >= 79p) |
| **UK Print Cost** | **£${cfg.printCostGbp}** flat tier (<= 110 pages) |
| **UK List Price / Royalty** | **£${cfg.retailPriceGbp}** (60% tier) → **£${cfg.netRoyaltyGbp} net royalty per copy** |
| **AI-Generated Content Disclosure** | Texts: *Some sections, with extensive editing* (\`Gemini\`); Images: *None* (100% cleared museum/historical archives); Translations: *None*. |
`;
}

// =========================================================================
// MAIN COMPILER PIPELINE
// =========================================================================
async function compileMockBook(args) {
  const cfg = MOCK_BOOK_CONFIGS[args.unit];
  if (!cfg) {
    throw new Error(`Unsupported mock workbook unit "${args.unit}". Available: ${Object.keys(MOCK_BOOK_CONFIGS).join(', ')}`);
  }

  const pm = buildPageMap(cfg);
  if (pm.totalPages > 110 || pm.totalPages % 2 !== 0) {
    throw new Error(`Total pages ${pm.totalPages} must be even and <= 110p (£2.15 UK flat tier).`);
  }

  const combinedTitleLen = `${cfg.bookTitle}: ${cfg.kdpSubtitle}`.length;
  if (combinedTitleLen > 148) {
    throw new Error(`Combined Title + Subtitle length ${combinedTitleLen} exceeds 148 chars.`);
  }

  const outDir = args.outDir || path.join(DEFAULT_OUT_BASE, cfg.outSubdir);
  fs.mkdirSync(outDir, { recursive: true });
  if (args.previewDir) fs.mkdirSync(args.previewDir, { recursive: true });

  console.log(`[KDP-MOCK] Preparing archival images for ${cfg.unitId} (${pm.totalPages}p)...`);
  const { monoUri: coverMonoUri, colorUri: coverColorUri } = await prepareImageUris(cfg.coverImage, { makeColor: true, maxW: 1600 });
  const { monoUri: wmSourceAUri } = await prepareImageUris(cfg.workedModels.q2.sourceAImage, { maxW: 1600 });
  const mockSourceAUris = [];
  for (const m of cfg.mocks) {
    const { monoUri } = await prepareImageUris(m.sourceAImage, { maxW: 1600 });
    mockSourceAUris.push(monoUri);
  }

  // HARD COMMERCIAL COPYRIGHT GATE (runs BEFORE interior assembly so verified credits embed directly on p. 94!)
  const auditImages = [
    { id: 'cover', role: 'Front Cover Plate', assetPath: cfg.coverImage, grayscale: true, cropped: true, resized: true },
    { id: 'wm_src_a', role: 'p. 11 · Worked Model Source A', assetPath: cfg.workedModels.q2.sourceAImage, grayscale: true, resized: true },
    ...cfg.mocks.map((m, idx) => ({
      id: `mock_${m.mockNum}_src_a`,
      role: `p. ${pm.mockBlocks[idx].srcA} · Mock ${m.mockNum} Source A`,
      assetPath: m.sourceAImage,
      grayscale: true,
      resized: true,
    })),
  ];

  const rightsAudit = auditKdpCommercialRights({
    unitId: cfg.unitId,
    format: 'paperback',
    market: 'WORLD',
    images: auditImages,
    primarySources: cfg.primarySources || [],
    disclaimerText: cfg.backCoverDisclaimer,
    listingText: `${cfg.bookTitle}\n${cfg.kdpSubtitle}\n${cfg.amazonDescriptionHtml}`,
    strictPaths: true,
  });
  if (!rightsAudit.ok) {
    throw new Error(`COMMERCIAL COPYRIGHT GATE FAILED (${rightsAudit.errors.length}):\n- ${rightsAudit.errors.join('\n- ')}`);
  }
  const { creditsHtml: _omitCredits, ...rightsSummary } = rightsAudit;
  fs.writeFileSync(path.join(outDir, 'COMMERCIAL_RIGHTS_AUDIT.json'), JSON.stringify(rightsSummary, null, 2), 'utf8');
  console.log(`[KDP-MOCK] ✅ Commercial copyright gate PASSED (${rightsAudit.images.length} images, ${rightsAudit.primarySources.length} texts, 0 SA/NC/3D blocks)`);

  const interiorHtml = buildInteriorHtml({ cfg, pm, coverMonoUri, wmSourceAUri, mockSourceAUris, rightsAudit });

  // HARD EXAM-AUTHENTICITY, RECENCY, SPEC-STEM & CROSS-MOCK DUPLICATE GATE
  const examAuth = auditKdpInteriorHtml({
    unitId: cfg.unitId,
    html: interiorHtml,
    presetIds: cfg.presetIds,
    skipQuizBank: true,
    enforceStrictRecency: true,
  });
  if (!examAuth.ok) {
    throw new Error(`EXAM-AUTHENTICITY GATE FAILED (${examAuth.errors.length}):\n- ${examAuth.errors.join('\n- ')}`);
  }
  console.log(`[KDP-MOCK] ✅ Exam-authenticity gate PASSED (${examAuth.paper}, ${examAuth.practiceCount} mocks, ${examAuth.modelSectionCount} model sections, 0 errors)`);

  const tmpDir = path.join(ROOT, 'temp_backups', `kdp_mock_tmp_${cfg.unitId}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const interiorHtmlPath = path.join(tmpDir, 'interior.html');
  const coverHtmlPath = path.join(tmpDir, 'cover.html');
  fs.writeFileSync(interiorHtmlPath, interiorHtml, 'utf8');

  const interiorFile = `${cfg.fileBase}-Interior-${pm.totalPages}p.pdf`;
  const coverFile = `${cfg.fileBase}-Cover-${pm.totalPages}p.pdf`;
  const interiorPdfPath = path.join(outDir, interiorFile);
  const coverPdfPath = path.join(outDir, coverFile);
  const listingMdPath = path.join(outDir, 'KDP_UPLOAD_LISTING_SHEET.md');

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const problems = [];
  let dims = null;

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto(`file:///${interiorHtmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);

    const intAudit = await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.page'));
      const overflows = [];
      const badLines = [];
      const tightFooters = [];
      const largeGaps = [];
      const pxToMm = 25.4 / 96;
      let maxGapMm = 0;
      let maxGapPage = 0;

      for (const pg of pages) {
        const pNo = Number(pg.getAttribute('data-page'));
        const kind = pg.getAttribute('data-kind');
        const ov = Math.max(0, pg.scrollHeight - pg.clientHeight);
        if (ov > 1) overflows.push({ page: pNo, kind, scrollH: pg.scrollHeight, clientH: pg.clientHeight, ov });

        if (pNo >= 2) {
          const kids = Array.from(pg.children).filter((el) => {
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

        if (kind === 'exam-write') {
          pg.querySelectorAll('.exw-line').forEach((ln) => {
            const mm = Number(((ln.getBoundingClientRect().height * 25.4) / 96).toFixed(2));
            if (mm < 8.4 || mm > 8.6) badLines.push({ page: pNo, mm });
          });
        }

        const footer = pg.querySelector('.footer');
        if (footer && footer.previousElementSibling) {
          const prevRect = footer.previousElementSibling.getBoundingClientRect();
          const footRect = footer.getBoundingClientRect();
          const gapMm = Number((((footRect.top - prevRect.bottom) * 25.4) / 96).toFixed(2));
          if (gapMm < 1.5) tightFooters.push({ page: pNo, kind, gapMm });
        }
      }

      const bodyText = document.body.innerText || '';
      const banned = [
        { label: 'School identifier', re: new RegExp('meon' + 'cross', 'i') },
        { label: 'The History Department', re: /the history department/i },
        { label: 'Official Edexcel', re: /official\s+edexcel/i },
        { label: '/schools/ URL', re: /\/schools\//i },
        { label: 'Playful copy', re: /bus stop|black bile jokes|curator’s note|curator's note|side effects may include/i },
        { label: 'Clinical jargon', re: /clostridium|bartonella\s+quintana|hypovolaemic\s+shock|femoral\s+arter|brachial\s+arter|pyrexia\s+of\s+unknown\s+origin|manganese\s+steel|steam\s+autoclave/i },
        { label: 'Pass 1/2', re: /\bpass\s*[12]\b/i },
      ];
      const bannedHits = banned.filter((b) => b.re.test(bodyText)).map((b) => b.label);

      return {
        totalPages: pages.length,
        overflows,
        badLines: badLines.slice(0, 8),
        tightFooters,
        maxGapMm: Number(maxGapMm.toFixed(2)),
        maxGapPage,
        largeGaps,
        bannedHits,
      };
    });

    console.log('[KDP-MOCK] INTERIOR AUDIT:', JSON.stringify(intAudit));
    if (intAudit.totalPages !== pm.totalPages) problems.push(`DOM page count ${intAudit.totalPages} !== ${pm.totalPages}`);
    if (intAudit.overflows.length) problems.push(`Interior overflows: ${JSON.stringify(intAudit.overflows)}`);
    if (intAudit.badLines.length) problems.push(`Bad writing line pitches: ${JSON.stringify(intAudit.badLines)}`);
    if (intAudit.tightFooters.length) problems.push(`Tight footer gaps (<1.5mm): ${JSON.stringify(intAudit.tightFooters)}`);
    if (intAudit.largeGaps.length) {
      // Exam-style writing booklets, single-source plates, and short Q2b/Q3 reference spreads
      // intentionally keep calm lower writing margins — only flag unexpected voids > 14mm on text-dense spreads.
      const severeVoids = intAudit.largeGaps.filter(
        (g) => g.gapMm > 14 && !['exam-write', 'mock-fixit', 'mock-source-a', 'mock-source-b', 'mock-cover'].includes(g.kind),
      );
      if (severeVoids.length) {
        console.warn(`[KDP-MOCK] ℹ️ Remaining calm bottom-margin gaps (above pinned footer, inspect via PNG): ${severeVoids.length} page(s), max=${Math.max(...severeVoids.map((x) => x.gapMm)).toFixed(1)}mm`);
      }
    }
    if (intAudit.bannedHits.length) problems.push(`Banned strings found: ${intAudit.bannedHits.join(', ')}`);

    // Capture Look-Inside thumbnails for back cover dynamically
    const lookPages = [13, pm.mockBlocks[0].srcA, pm.mockBlocks[0].writeStart];
    const lookUris = [];
    for (const lp of lookPages) {
      const el = await page.$(`.page[data-page="${lp}"]`);
      const raw = el ? await el.screenshot() : null;
      lookUris.push(raw ? `data:image/png;base64,${(await sharp(raw).resize({ width: 700, withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer()).toString('base64')}` : '');
    }

    if (args.previewDir) {
      const shots = [
        [1, 'p01_title.png'], [2, 'p02_copyright.png'], [3, 'p03_contents.png'],
        [4, 'p04_blueprint.png'], [5, 'p05_matrix.png'], [6, 'p06_traps.png'],
        [7, 'p07_archives_spag.png'], [8, 'p08_strands.png'], [9, 'p09_part2_opener.png'],
        [10, 'p10_model_q1.png'], [11, 'p11_model_q2_sources.png'], [12, 'p12_model_q2a_dev.png'],
        [13, 'p13_model_q2a_top.png'], [14, 'p14_model_q2b.png'], [15, 'p15_model_q3.png'],
        [16, 'p16_model_q4_dev.png'], [17, 'p17_model_q4_top.png'], [18, 'p18_model_q5_dev.png'],
        [19, 'p19_model_q5_top.png'], [20, 'p20_clinic.png'], [21, 'p21_drill.png'],
        [24, 'p24_protocol.png'],
        [25, 'p25_mock1_cover.png'], [26, 'p26_mock1_srcA.png'], [27, 'p27_mock1_srcB.png'],
        [28, 'p28_mock1_secA.png'], [29, 'p29_mock1_secB.png'], [31, 'p31_mock1_write1.png'],
        [42, 'p42_mock2_srcA.png'], [58, 'p58_mock3_srcA.png'],
        [73, 'p73_part4_opener.png'], [74, 'p74_mock1_ms1.png'], [75, 'p75_mock1_ms2.png'],
        [76, 'p76_mock1_ms3.png'], [77, 'p77_mock1_ms4.png'], [79, 'p79_mock1_scorecard.png'],
        [92, 'p92_tracker.png'], [94, 'p94_credits.png'], [95, 'p95_hub_crosssell.png'], [96, 'p96_back_inside.png'],
      ];
      for (const [pNo, fn] of shots) {
        const el = await page.$(`.page[data-page="${pNo}"]`);
        if (el) await el.screenshot({ path: path.join(args.previewDir, fn) });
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

    // Build & render wraparound cover
    const built = buildWrapCoverHtml({ cfg, coverColorUri, totalPages: pm.totalPages, lookUris });
    dims = built.dimensions;
    fs.writeFileSync(coverHtmlPath, built.html, 'utf8');

    const cPage = await browser.newPage();
    await cPage.setViewport({ width: Math.round(dims.coverWIn * 96), height: Math.round(dims.coverHIn * 96), deviceScaleFactor: 2 });
    await cPage.goto(`file:///${coverHtmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
    await cPage.evaluate(() => document.fonts.ready);

    const covAudit = await cPage.evaluate((bleedMmVal) => {
      const wrap = document.querySelector('.wrap');
      const wrapRect = wrap?.getBoundingClientRect();
      const disclaim = document.querySelector('.bk-disclaim');
      const bc = document.querySelector('.kdp-barcode-reserve');
      const spine = document.querySelector('.spine-panel');
      const spineTxt = document.querySelector('.spine-text');
      const spineRect = spine?.getBoundingClientRect();
      const spineTxtRect = spineTxt?.getBoundingClientRect();
      return {
        ovX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        ovY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        barcodeBg: bc ? getComputedStyle(bc).backgroundColor : 'missing',
        barcodeText: bc ? (bc.innerText || '').trim() : 'missing',
        spineMarginEachMm: spineRect && spineTxtRect ? Number((((spineRect.width - spineTxtRect.width) / 2) * 25.4 / 96).toFixed(2)) : null,
        backTrimGapMm: wrapRect && disclaim ? Number((((wrapRect.bottom - disclaim.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMmVal).toFixed(2)) : null,
        barcodeTrimGapMm: wrapRect && bc ? Number((((wrapRect.bottom - bc.getBoundingClientRect().bottom) * 25.4) / 96 - bleedMmVal).toFixed(2)) : null,
      };
    }, BLEED_IN * MM_PER_IN);

    console.log('[KDP-MOCK] COVER AUDIT:', JSON.stringify(covAudit));
    if (covAudit.ovX > 1 || covAudit.ovY > 1) problems.push(`Cover overflow: X=${covAudit.ovX}, Y=${covAudit.ovY}`);
    if (covAudit.barcodeBg !== 'rgb(255, 255, 255)' || covAudit.barcodeText !== '') problems.push(`Barcode reserve not empty white: ${covAudit.barcodeBg} "${covAudit.barcodeText}"`);
    if (covAudit.backTrimGapMm === null || covAudit.backTrimGapMm < 6.35) problems.push(`Back disclaimer too close to trim: ${covAudit.backTrimGapMm} mm`);
    if (covAudit.barcodeTrimGapMm === null || covAudit.barcodeTrimGapMm < 6.35) problems.push(`Barcode too close to trim: ${covAudit.barcodeTrimGapMm} mm`);
    if (covAudit.spineMarginEachMm === null || covAudit.spineMarginEachMm < 1.59) problems.push(`Spine margin too tight: ${covAudit.spineMarginEachMm} mm (needs >= 1.59 mm)`);

    if (args.previewDir) {
      await cPage.screenshot({ path: path.join(args.previewDir, 'cover_wrap.png'), fullPage: false });
      const frontEl = await cPage.$('.front-panel');
      if (frontEl) {
        const fp = path.join(args.previewDir, 'cover_front.png');
        await frontEl.screenshot({ path: fp });
        await sharp(fp).resize({ width: 170 }).png().toFile(path.join(args.previewDir, 'cover_front_thumb_170px.png'));
      }
      const backEl = await cPage.$('.back-panel');
      if (backEl) await backEl.screenshot({ path: path.join(args.previewDir, 'cover_back.png') });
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

  // Verify PDF boxes with pdf-lib
  const intBytes = fs.readFileSync(interiorPdfPath);
  const intDoc = await PDFDocument.load(intBytes);
  const intSize = intDoc.getPage(0).getSize();
  console.log(`[KDP-MOCK] Interior PDF: ${interiorPdfPath} (${intDoc.getPageCount()}p, ${intSize.width.toFixed(2)}×${intSize.height.toFixed(2)} pt, ${(intBytes.length / 1024 / 1024).toFixed(2)} MB)`);
  if (intDoc.getPageCount() !== pm.totalPages) problems.push(`pdf-lib page count mismatch: ${intDoc.getPageCount()} !== ${pm.totalPages}`);
  if (Math.abs(intSize.width - 595.28) > 1.5 || Math.abs(intSize.height - 841.89) > 1.5) problems.push(`Interior box not A4: ${intSize.width}×${intSize.height}`);

  const covBytes = fs.readFileSync(coverPdfPath);
  const covDoc = await PDFDocument.load(covBytes);
  const covSize = covDoc.getPage(0).getSize();
  console.log(`[KDP-MOCK] Cover PDF: ${coverPdfPath} (${covDoc.getPageCount()}p, ${covSize.width.toFixed(2)}×${covSize.height.toFixed(2)} pt, ${(covBytes.length / 1024 / 1024).toFixed(2)} MB)`);
  if (covDoc.getPageCount() !== 1) problems.push(`Cover PDF must be 1 page, got ${covDoc.getPageCount()}`);
  if (Math.abs(covSize.width - dims.coverWPt) > 1.5 || Math.abs(covSize.height - dims.coverHPt) > 1.5) problems.push(`Cover box mismatch: ${covSize.width}×${covSize.height} vs ${dims.coverWPt}×${dims.coverHPt}`);

  const listingMd = buildListingSheetMd({ cfg, dims, interiorFile, coverFile });
  fs.writeFileSync(listingMdPath, listingMd, 'utf8');
  console.log(`[KDP-MOCK] Listing sheet: ${listingMdPath}`);

  if (problems.length) {
    throw new Error(`KDP MOCK WORKBOOK HARD GATES FAILED:\n- ${problems.join('\n- ')}`);
  }

  console.log(`[KDP-MOCK] ✅ SUCCESS — ${cfg.editionId} (${pm.totalPages}p, spine ${dims.spineMm} mm, cover ${dims.coverWmm}×${dims.coverHmm} mm)`);
}

export { MOCK_BOOK_CONFIGS, PAPER_PROFILES, buildPageMap };

const isDirectCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectCli) {
  compileMockBook(parseArgs(process.argv.slice(2))).catch((err) => {
    console.error('❌', err.message || err);
    process.exit(1);
  });
}
