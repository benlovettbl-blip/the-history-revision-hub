#!/usr/bin/env node
/**
 * scripts/generate_kdp_colour_aplus_pack.mjs
 *
 * Generates full-colour Amazon KDP A+ Content packs (4 x exact 970 x 600 px PNG modules)
 * plus a stitched publisher preview and <= 100-char alt-text upload guide for the
 * HistoryStep Theme C Full-Colour Visual Revision Guides.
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

const BOOKS = [
  {
    unitId: 'weimar_nazi_germany',
    folder: 'weimar_colour_v3',
    previewDir: 'temp_backups/kdp_previews_weimar_v3_final',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 3 (1HI0/31)',
    shortTitle: 'Weimar & Nazi Germany',
    years: '1918–1939',
    accent: '#1E4D6B',
    accentSoft: '#38BDF8',
    pages: 92,
    stats: [['92', 'Colour Pages'], ['3', 'Rotated Atlas Maps'], ['16', 'Recall Spreads'], ['80+7', 'Quiz Qs & Models']],
    shots: {
      topic: 'p06.png',
      map: 'p09.png',
      recallL: 'p34.png',
      recallR: 'p35.png',
      model: 'p82.png',
      quiz: 'p66.png',
      timeline: 'p86.png',
    },
    cards: [
      ['ROTATED GIS ATLAS MAPS', '3 Full-Page Maps (pp. 7, 9, 20)', 'Original Natural Earth vector cartography — zero blurry scans.'],
      ['COLOUR-ANNOTATED MODELS', '7 Grade 8–9 Models (pp. 79–85)', 'Q1, Q2, Q3(a)–(d) decoded with examiner callouts & SPaG checks.'],
      ['80 QUICK-FIRE QUESTIONS', 'KT 1–4 & Mixed + Key', 'Fast 1-line & 2-line retrieval with a compact 2-page Answer Key.'],
      ['FILLABLE TIMELINE', '4-Page Organiser (pp. 86–89)', 'Write-in arrow chains, causal links & tick-off Word Banks.'],
    ],
    altPrefix: 'Edexcel GCSE Weimar Nazi Germany 1918-39 Colour Revision Guide',
    coverCropRatio: { spineIn: 0.20718 },
  },
  {
    unitId: 'cme_new',
    folder: 'cme_colour_86p_v14',
    previewDir: 'temp_backups/kdp_previews_cme_v14',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 2P (1HI0/P5)',
    shortTitle: 'Conflict in the Middle East',
    years: '1945–1995',
    accent: '#0F766E',
    accentSoft: '#2DD4BF',
    pages: 86,
    stats: [['86', 'Colour Pages'], ['7', 'Full-Page Maps'], ['15', 'Recall Spreads'], ['80+5', 'Quiz Qs & Models']],
    shots: {
      topic: 'p07.png',
      map: 'p08.png',
      recallL: 'p32.png',
      recallR: 'p33.png',
      model: 'p75.png',
      quiz: 'p62.png',
      timeline: 'p80.png',
    },
    cards: [
      ['7-MAP TERRITORIAL ATLAS', '1947–1995 GIS Cartography', 'Partition, Green Line, Suez, Six-Day, Yom Kippur, Lebanon & Oslo II.'],
      ['COLOUR-ANNOTATED MODELS', '5 Grade 8–9 Models (pp. 74–78)', 'Complete Paper 2P mock paper + Q1a/b, Q2 & all 3 Q3 models.'],
      ['80 QUICK-FIRE QUESTIONS', 'KT 1–3 & Mixed + Key', 'Short retrieval prompts with bolded mark-worthy Answer Key facts.'],
      ['FILLABLE TIMELINE', '4-Page Organiser + Clock', '1945–95 write-in chains, Word Banks & 55-minute Paper 2P Clock.'],
    ],
    altPrefix: 'Edexcel GCSE Middle East 1945-95 Colour Revision Guide',
    coverCropRatio: { spineIn: 0.19367 },
  },
  {
    unitId: 'gcse_cold_war',
    folder: 'cold_war_colour_86p_v7',
    previewDir: 'temp_backups/kdp_previews_cw_v7',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 2P (1HI0/P4)',
    shortTitle: 'The Cold War',
    years: '1941–1991',
    accent: '#8B1E2D',
    accentSoft: '#FB7185',
    pages: 86,
    stats: [['86', 'Colour Pages'], ['8', 'Full-Page Maps'], ['12', 'Recall Spreads'], ['80+5', 'Quiz Qs & Models']],
    shots: {
      topic: 'p16.png',
      map: 'p17.png',
      recallL: 'p46.png',
      recallR: 'p47.png',
      model: 'p75.png',
      quiz: 'p62.png',
      timeline: 'p80.png',
    },
    cards: [
      ['8-MAP COLD WAR ATLAS', '1945–1991 GIS Cartography', 'Four Zones, Iron Curtain, NATO, Wall, Cuba, Prague, Kabul & 1991.'],
      ['COLOUR-ANNOTATED MODELS', '5 Grade 8–9 Models (pp. 74–78)', 'Complete Paper 2P mock paper + Q1a/b, Q2 & all 3 Q3 models.'],
      ['80 QUICK-FIRE QUESTIONS', 'KT 1–3 & Mixed + Key', 'Crisp retrieval questions plus smart-bolded 2-page Answer Key.'],
      ['FILLABLE TIMELINE', '4-Page Organiser + Clock', '1941–91 write-in chains, Word Banks & 55-minute Paper 2P Clock.'],
    ],
    altPrefix: 'Edexcel GCSE Cold War 1941-91 Colour Revision Guide',
    coverCropRatio: { spineIn: 0.19367 },
  },
  {
    unitId: 'edexcel_medicine',
    folder: 'medicine_colour_128p_v10',
    previewDir: 'temp_backups/kdp_previews_med_v10',
    paperLabel: 'FOR EDEXCEL GCSE (9–1) · PAPER 1 (1HI0/11)',
    shortTitle: 'Medicine in Britain',
    years: 'c1250–present',
    accent: '#7C2D12',
    accentSoft: '#FBBF24',
    pages: 128,
    stats: [['128', 'Colour Pages'], ['27', 'Recall Spreads'], ['7', 'Grade 8–9 Models'], ['80', 'Quiz Questions']],
    shots: {
      topic: 'p24.png',
      map: 'p33.png',
      recallL: 'p44.png',
      recallR: 'p45.png',
      model: 'p112.png',
      quiz: 'p98.png',
      timeline: 'p120.png',
    },
    cards: [
      ['WESTERN FRONT ATLAS', 'Rotated Ypres & Trench Map', 'Natural Earth sector map, casualty chain & British archive guide.'],
      ['COLOUR-ANNOTATED MODELS', '7 Grade 8–9 Models (pp. 111–119)', 'Sources A & B, Q1–Q4 plus full 2-page facing Q5 & Q6 spreads.'],
      ['80 QUICK-FIRE QUESTIONS', 'All 5 Eras & Mixed + Key', 'Short retrieval prompts covering Medieval, Renaissance to Modern.'],
      ['FILLABLE TIMELINE', '5-Page Organiser (pp. 120–124)', 'Write-in arrow chains, causal links & tick-off Word Banks.'],
    ],
    altPrefix: 'Edexcel GCSE Medicine c1250-present Colour Revision Guide',
    coverCropRatio: { spineIn: 0.28826 },
  },
];

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function fileToDataUri(fp, { maxW = 900, maxH = 1200, quality = 88 } = {}) {
  const buf = await sharp(fp)
    .resize({ width: maxW, height: maxH, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

async function frontCoverDataUri(book) {
  const covPath = path.join(ROOT, book.previewDir, 'kdp_wrap_cover.png');
  const meta = await sharp(covPath).metadata();
  const bleedIn = 0.125;
  const trimW = 8.5;
  const totalWIn = bleedIn + trimW + book.coverCropRatio.spineIn + trimW + bleedIn;
  const totalHIn = 11.25;
  const left = Math.round(((bleedIn + trimW + book.coverCropRatio.spineIn) / totalWIn) * meta.width);
  const top = Math.round((bleedIn / totalHIn) * meta.height);
  const width = Math.round((trimW / totalWIn) * meta.width);
  const height = Math.round((11.0 / totalHIn) * meta.height);
  const buf = await sharp(covPath)
    .extract({ left, top, width: Math.min(width, meta.width - left), height: Math.min(height, meta.height - top) })
    .resize({ width: 520, height: 675, fit: 'inside' })
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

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
.gold-rule { height: 2px; background: #C9932F; width: 100%; flex: 0 0 auto; }
.pill { display: inline-block; background: ${accent}; color: #FFFFFF; font-size: 10.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; padding: 5px 12px; border-radius: 99px; }
.gold-pill { display: inline-block; background: #C9932F; color: #0F172A; font-size: 10px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; padding: 4px 10px; border-radius: 99px; }
.page-shot { background: #FFFFFF; border: 1px solid rgba(15,23,42,0.16); border-radius: 5px; box-shadow: 0 12px 28px rgba(7,15,29,0.28); overflow: hidden; }
.page-shot img { width: 100%; height: 100%; object-fit: contain; display: block; background: #FFFFFF; }
.kicker { font-size: 10px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: ${accent}; }
.kicker-light { font-size: 10px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #FDE68A; }
.serif { font-family: 'Lora', serif; }
.cinzel { font-family: 'Cinzel', serif; }
.soft { color: ${accentSoft}; }
`;
}

function module1Html(book, uris) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m1-body { flex: 1; display: grid; grid-template-columns: 375px 1fr; gap: 22px; padding: 28px 34px 26px; align-items: center; }
.m1-left h1 { font-family: 'Lora', serif; font-size: 31px; line-height: 1.09; margin: 13px 0 9px; color: #FFFFFF; }
.m1-left p { font-size: 13px; line-height: 1.48; color: #DBEAFE; margin-bottom: 16px; }
.m1-steps { display: flex; flex-direction: column; gap: 8px; margin-bottom: 17px; }
.m1-step { background: rgba(255,255,255,0.08); border-left: 3.5px solid #C9932F; border-radius: 0 5px 5px 0; padding: 8px 12px; font-size: 12px; color: #F1F5F9; line-height: 1.32; }
.m1-step b { color: #FDE68A; }
.m1-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.m1-st { background: rgba(255,255,255,0.10); border-top: 2px solid ${book.accentSoft}; border-radius: 0 0 4px 4px; padding: 7px 6px; text-align: center; }
.m1-st b { display: block; font-family: 'Lora', serif; font-size: 17px; color: #FFFFFF; line-height: 1.05; }
.m1-st span { display: block; font-size: 8.4px; color: #CBD5E1; margin-top: 2px; font-weight: 700; }
.m1-stage { position: relative; height: 500px; }
.shot-topic { position: absolute; width: 238px; height: 308px; right: 18px; top: 14px; transform: rotate(2.5deg); }
.shot-map { position: absolute; width: 242px; height: 312px; right: 4px; bottom: 8px; transform: rotate(-2deg); z-index: 2; }
.shot-cover { position: absolute; width: 278px; height: 360px; left: 10px; top: 70px; z-index: 3; border: 2px solid #C9932F; box-shadow: 0 18px 36px rgba(0,0,0,0.48); }
.badge-free { position: absolute; left: 10px; bottom: 26px; z-index: 4; background: #FFFBEB; color: #0F172A; border: 2px solid #C9932F; border-radius: 6px; padding: 6px 12px; font-size: 10.5px; font-weight: 800; box-shadow: 0 6px 18px rgba(0,0,0,0.3); }
</style></head><body><div class="canvas navy-bg">
  <div class="top-stripe"></div><div class="gold-rule"></div>
  <div class="m1-body">
    <div class="m1-left">
      <span class="pill">${esc(book.paperLabel)}</span>
      <h1>${esc(book.shortTitle)}<br><span class="soft">${esc(book.years)}</span></h1>
      <p>Full-colour visual revision, facing Active Recall sheets, original GIS maps, and annotated Grade 8–9 model answers — in one calm, structured paperback.</p>
      <div class="m1-steps">
        <div class="m1-step"><b>1. Revise Visually:</b> Crisp full-colour pages with original maps &amp; archival sources.</div>
        <div class="m1-step"><b>2. Recall From Memory:</b> Facing 1-Min Recall Keys &amp; 8.5&nbsp;mm write-in sheets.</div>
        <div class="m1-step"><b>3. Practise to Grade 9:</b> Built-in mock paper &amp; colour-annotated model answers.</div>
      </div>
      <div class="m1-stats">${book.stats.map(([n, l]) => `<div class="m1-st"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}</div>
    </div>
    <div class="m1-stage">
      <div class="page-shot shot-topic"><img src="${uris.topic}" alt=""></div>
      <div class="page-shot shot-map"><img src="${uris.map}" alt=""></div>
      <div class="page-shot shot-cover"><img src="${uris.cover}" alt=""></div>
      <div class="badge-free">🎧 Free British Studio Audio QRs · No App Needed</div>
    </div>
  </div>
</div></body></html>`;
}

function module2Html(book, uris) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m2-hdr { padding: 24px 36px 14px; display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid ${book.accent}; background: #FFFFFF; }
.m2-hdr h2 { font-family: 'Lora', serif; font-size: 26px; color: #14233C; margin-top: 3px; }
.m2-hdr p { font-size: 12px; color: #475569; max-width: 280px; text-align: right; line-height: 1.38; }
.m2-main { flex: 1; padding: 20px 36px 18px; display: grid; grid-template-columns: 1fr 1fr 226px; gap: 16px; align-items: center; }
.spread-wrap { display: flex; flex-direction: column; gap: 6px; }
.spread-lbl { font-size: 9.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: ${book.accent}; text-align: center; }
.spread-card { height: 374px; }
.m2-side { display: flex; flex-direction: column; gap: 11px; }
.m2-box { background: #FFFFFF; border: 1px solid #CBD5E1; border-left: 4px solid ${book.accent}; border-radius: 0 6px 6px 0; padding: 12px 13px; }
.m2-box b { display: block; font-family: 'Lora', serif; font-size: 13.5px; color: #14233C; margin-bottom: 4px; }
.m2-box p { font-size: 11.2px; line-height: 1.42; color: #334155; }
.m2-dark { background: #14233C; border-left: 4px solid #C9932F; border-radius: 0 6px 6px 0; padding: 13px 13px; color: #F1F5F9; }
.m2-dark b { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #FDE68A; margin-bottom: 5px; }
.m2-dark p { font-size: 11px; line-height: 1.44; color: #E2E8F0; }
.m2-foot { background: #14233C; color: #FDE68A; font-size: 10.5px; font-weight: 700; text-align: center; padding: 8px 16px; letter-spacing: 0.03em; }
</style></head><body><div class="canvas">
  <div class="top-stripe"></div>
  <div class="m2-hdr">
    <div>
      <div class="kicker">How Active Recall Works · Open Flat &amp; Cover the Left</div>
      <h2>Every Topic Has a Facing Recall Spread</h2>
    </div>
    <p>No passive highlighting: speak aloud, write from memory on <b>8.5&nbsp;mm lines</b>, then uncover to green&#8209;pen.</p>
  </div>
  <div class="m2-main">
    <div class="spread-wrap">
      <div class="page-shot spread-card"><img src="${uris.recallL}" alt=""></div>
      <div class="spread-lbl">Left Page · 1-Min Recall Key</div>
    </div>
    <div class="spread-wrap">
      <div class="page-shot spread-card"><img src="${uris.recallR}" alt=""></div>
      <div class="spread-lbl">Right Page · Write-In Recall + Audio QR</div>
    </div>
    <div class="m2-side">
      <div class="m2-box"><b>1 · Hide &amp; Recall</b><p>Cover the left-hand Key, then fill the three pillars and Quick Exam Link straight from memory.</p></div>
      <div class="m2-box"><b>2 · Scan &amp; Listen</b><p>Every right-hand sheet includes a free British 2-voice Studio Audio QR — no app or account required.</p></div>
      <div class="m2-dark"><b>3 · Green-Pen Check</b><p>Uncover the left Key instantly, add missing dates and names in green pen, and tick Shaky, Nearly or Locked.</p></div>
    </div>
  </div>
  <div class="m2-foot">Zero logins · Zero paywalls · Zero subscriptions · Free companion hub at historystep.co.uk</div>
</div></body></html>`;
}

function module3Html(book, uris) {
  const shotList = [uris.map, uris.model, uris.quiz, uris.timeline];
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m3-hdr { padding: 22px 36px 13px; background: #14233C; color: #FFFFFF; border-bottom: 3px solid #C9932F; display: flex; justify-content: space-between; align-items: baseline; }
.m3-hdr h2 { font-family: 'Lora', serif; font-size: 24px; color: #FFFFFF; }
.m3-hdr span { font-size: 10.5px; font-weight: 800; color: #FDE68A; letter-spacing: 0.08em; text-transform: uppercase; }
.m3-grid { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; padding: 22px 30px 24px; align-items: stretch; }
.m3-card { background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 4px solid ${book.accent}; border-radius: 0 0 7px 7px; padding: 12px 11px 13px; display: flex; flex-direction: column; gap: 8px; }
.m3-shot { height: 274px; border: 1px solid #E2E8F0; border-radius: 4px; overflow: hidden; background: #FFFFFF; }
.m3-shot img { width: 100%; height: 100%; object-fit: contain; display: block; }
.m3-tag { font-size: 8.8px; font-weight: 800; letter-spacing: 0.06em; color: ${book.accent}; text-transform: uppercase; }
.m3-card h3 { font-family: 'Lora', serif; font-size: 13.8px; color: #14233C; line-height: 1.18; }
.m3-card p { font-size: 10.5px; line-height: 1.38; color: #334155; }
.m3-foot { background: #FFFFFF; border-top: 1px solid #DFD5C0; padding: 11px 30px; font-size: 11px; color: #334155; text-align: center; }
.m3-foot b { color: #14233C; }
</style></head><body><div class="canvas">
  <div class="m3-hdr">
    <h2>Maps, Grade 8–9 Models, Quiz &amp; Fillable Timeline</h2>
    <span>Inside ${esc(book.shortTitle)} (${book.pages}p)</span>
  </div>
  <div class="m3-grid">
    ${book.cards.map(([tag, title, desc], i) => `
      <div class="m3-card">
        <div class="m3-shot"><img src="${shotList[i]}" alt=""></div>
        <div class="m3-tag">${esc(tag)}</div>
        <h3>${esc(title)}</h3>
        <p>${esc(desc)}</p>
      </div>`).join('')}
  </div>
  <div class="m3-foot"><b>Built for independent study:</b> 8.5 &times; 11 in full-colour matte paperback &middot; Zero AI artwork &middot; Zero external raster maps &middot; Full picture credits inside.</div>
</div></body></html>`;
}

function module4Html(book, allCoverUris) {
  const seriesItems = BOOKS.map((b) => `
    <div class="sr-item${b.unitId === book.unitId ? ' active' : ''}">
      <div class="sr-cov"><img src="${allCoverUris[b.unitId]}" alt=""></div>
      <div class="sr-lbl"><b>${esc(b.shortTitle)}</b><span>${esc(b.pages)}p Colour</span></div>
    </div>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m4-body { flex: 1; display: grid; grid-template-columns: 398px 1fr; gap: 22px; padding: 26px 34px 20px; align-items: stretch; }
.m4-left { display: flex; flex-direction: column; justify-content: space-between; }
.m4-left h2 { font-family: 'Lora', serif; font-size: 25px; line-height: 1.12; color: #FFFFFF; margin: 6px 0 10px; }
.m4-ticks { display: flex; flex-direction: column; gap: 9px; }
.m4-tk { background: rgba(255,255,255,0.08); border-left: 3.5px solid #C9932F; border-radius: 0 5px 5px 0; padding: 9px 12px; font-size: 11.4px; line-height: 1.38; color: #E2E8F0; }
.m4-tk b { color: #FDE68A; }
.m4-disc { font-size: 9.2px; line-height: 1.38; color: #94A3B8; border-top: 1px solid rgba(255,255,255,0.14); padding-top: 9px; }
.m4-right { background: #FAF7F0; border-radius: 8px; padding: 18px 18px 16px; display: flex; flex-direction: column; justify-content: space-between; color: #0F172A; }
.m4-right h3 { font-family: 'Lora', serif; font-size: 18px; color: #14233C; margin-bottom: 3px; }
.m4-right .sub { font-size: 10.6px; color: #475569; margin-bottom: 12px; }
.sr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.sr-item { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 6px; border-radius: 6px; border: 1.5px solid transparent; }
.sr-item.active { background: #FFFFFF; border-color: ${book.accent}; box-shadow: 0 4px 12px rgba(15,23,42,0.10); }
.sr-cov { width: 100%; height: 158px; border-radius: 3px; overflow: hidden; box-shadow: 0 4px 10px rgba(15,23,42,0.18); background: #FAF7F0; display: flex; align-items: center; justify-content: center; }
.sr-cov img { width: 100%; height: 100%; object-fit: contain; object-position: center; display: block; }
.sr-lbl { text-align: center; }
.sr-lbl b { display: block; font-size: 9.4px; color: #14233C; line-height: 1.18; }
.sr-lbl span { display: block; font-size: 8.4px; font-weight: 700; color: ${book.accent}; margin-top: 2px; }
.m4-parents { background: #14233C; border-left: 4px solid #C9932F; border-radius: 0 6px 6px 0; padding: 12px 14px; color: #E2E8F0; font-size: 10.8px; line-height: 1.42; }
.m4-parents b { color: #FDE68A; }
.m4-url { font-size: 10.2px; font-weight: 800; color: ${book.accent}; text-align: center; letter-spacing: 0.04em; padding-top: 4px; }
</style></head><body><div class="canvas navy-bg">
  <div class="top-stripe"></div><div class="gold-rule"></div>
  <div class="m4-body">
    <div class="m4-left">
      <div>
        <div class="kicker-light">Why Families &amp; Students Choose HistoryStep</div>
        <h2>Built for Real Exam Results — Without the Clutter</h2>
        <div class="m4-ticks">
          <div class="m4-tk"><b>Specification-Matched:</b> Every timeline stop, quiz Q, and model answer aligns cleanly to the current Edexcel 1HI0 syllabus.</div>
          <div class="m4-tk"><b>Zero Empty Writing Booklets:</b> Pay colour print rates for knowledge, maps &amp; worked models — practise full mock essays in your own exercise book.</div>
          <div class="m4-tk"><b>Free British Studio Audio:</b> Scan any QR for calm two-voice recaps, historical source tours &amp; pronunciation guides.</div>
          <div class="m4-tk"><b>100% Genuine Archives:</b> Museum-cleared photographs and original vector maps — zero AI images.</div>
        </div>
      </div>
      <div class="m4-disc">Independent revision guide for Edexcel GCSE (9–1) History. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd.</div>
    </div>
    <div class="m4-right">
      <div>
        <h3>Explore the Full-Colour GCSE Series</h3>
        <div class="sub">Consistent Oxford-clear layout across Papers 1, 2 and 3 — collect the topics your school studies.</div>
        <div class="sr-grid">${seriesItems}</div>
      </div>
      <div class="m4-parents"><b>For Parents &amp; Carers (5-Minute Check):</b> No history degree needed — hold the left-hand 1-Min Recall Key while your teenager explains the topic aloud, then tick off the 2-page Answer Key together.</div>
      <div class="m4-url">Free Audio Hub &amp; Extra Practice &middot; historystep.co.uk</div>
    </div>
  </div>
</div></body></html>`;
}

function buildUploadGuide(book, alts) {
  for (const [fn, alt] of alts) {
    if (alt.length > 100) throw new Error(`Alt text > 100 chars for ${book.unitId} ${fn}: (${alt.length}) ${alt}`);
  }
  return `# Amazon KDP A+ Content Upload Guide — ${book.shortTitle} (${book.pages}p Full-Colour)

> **Module Type:** Standard Image & Light Text Overlay / Standard Single Left Image (\`970 × 600 px\` exact PNGs — zero cropping on Amazon UK!).

| Order | File | Exact Dimensions | Alt Text (\`<= 100\` chars) | Chars |
| :-: | :--- | :---: | :--- | :-: |
${alts.map(([fn, alt], i) => `| ${i + 1} | \`${fn}\` | \`970 × 600 px\` | \`${alt}\` | ${alt.length} |`).join('\n')}

## Quick Upload Steps (KDP Marketing → A+ Content Manager)
1. Open **KDP → Marketing → Manage A+ Content → Start creating A+ content**.
2. Add **4 × Standard Image Header with Text** (or **Standard Image**) modules stacked vertically in order \`01 → 04\`.
3. Upload each PNG verbatim from this folder and paste the exact Alt Text above (**zero keywords > 100 chars**).
4. Attach ASIN for **${book.shortTitle} (${book.pages}p Full-Colour Paperback)**, preview Desktop + Mobile, and click **Submit for approval**.
5. Check stitched preview: \`APLUS_PREVIEW_STITCHED.png\`.
`;
}

const unitArg = process.argv.slice(2).find((a) => a.startsWith('--unit='));
const targetUnit = unitArg ? unitArg.slice(7).trim() : 'all';
const selected = targetUnit === 'all' ? BOOKS : BOOKS.filter((b) => b.unitId === targetUnit);
if (!selected.length) throw new Error(`Unknown --unit=${targetUnit}`);

const bannedRe = new RegExp(
  ['meon' + 'cross', 'the\\s+history\\s+department', 'official\\s+edexcel', 'ordering\\s+bulk', 'bulk\\s+class', '\\bblurt\\b'].join('|'),
  'i'
);

const browser = await puppeteer.launch({
  executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

try {
  // Pre-cache all 4 real front cover crops once for Module 4 series strips!
  const allCoverUris = {};
  for (const b of BOOKS) {
    allCoverUris[b.unitId] = await frontCoverDataUri(b);
  }

  for (const book of selected) {
    const outDir = path.join(G_KDP, book.folder, 'aplus');
    fs.mkdirSync(outDir, { recursive: true });
    const pDir = path.join(ROOT, book.previewDir);
    const uris = {
      cover: allCoverUris[book.unitId],
      topic: await fileToDataUri(path.join(pDir, book.shots.topic)),
      map: await fileToDataUri(path.join(pDir, book.shots.map)),
      recallL: await fileToDataUri(path.join(pDir, book.shots.recallL)),
      recallR: await fileToDataUri(path.join(pDir, book.shots.recallR)),
      model: await fileToDataUri(path.join(pDir, book.shots.model)),
      quiz: await fileToDataUri(path.join(pDir, book.shots.quiz)),
      timeline: await fileToDataUri(path.join(pDir, book.shots.timeline)),
    };

    const modules = [
      ['01_hero_look_inside.png', module1Html(book, uris), `${book.altPrefix} cover, visual page and map`],
      ['02_facing_recall_audio.png', module2Html(book, uris), `${book.shortTitle} facing Active Recall spread with free audio QR`],
      ['03_maps_models_mastery.png', module3Html(book, uris), `${book.shortTitle} maps, Grade 8-9 models, quiz and timeline`],
      ['04_series_why_historystep.png', module4Html(book, allCoverUris), `HistoryStep full-colour Edexcel GCSE 1HI0 revision guide series`],
    ];

    const page = await browser.newPage();
    await page.setViewport({ width: 970, height: 600, deviceScaleFactor: 1 });

    const renderedBufs = [];
    for (const [fn, html, alt] of modules) {
      if (bannedRe.test(html)) throw new Error(`Banned string detected in ${book.unitId} ${fn}`);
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

    // Stitch 4 x 970x600 modules vertically into APLUS_PREVIEW_STITCHED.png
    const gap = 14;
    const stitchedH = 4 * 600 + 3 * gap;
    await sharp({
      create: { width: 970, height: stitchedH, channels: 4, background: { r: 241, g: 245, b: 249, alpha: 1 } },
    })
      .composite(renderedBufs.map((input, i) => ({ input, left: 0, top: i * (600 + gap) })))
      .png()
      .toFile(path.join(outDir, 'APLUS_PREVIEW_STITCHED.png'));

    fs.writeFileSync(path.join(outDir, 'APLUS_UPLOAD_GUIDE.md'), buildUploadGuide(book, modules.map(([f, , a]) => [f, a])), 'utf8');
    console.log(`✅ A+ PACK COMPLETE: ${outDir} (4 x 970x600 PNGs + stitched + guide)`);
  }
} finally {
  await browser.close();
}
