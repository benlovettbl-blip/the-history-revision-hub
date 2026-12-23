#!/usr/bin/env node
/**
 * scripts/generate_tes_bundle_covers.mjs
 * Renders 5 museum-grade 1600x1200 (4:3) TES native bundle cover thumbnails
 * directly into G:\My Drive\HistoryStep Exports\tes\bundles\.
 * Zero external URLs, zero £ prices baked in (flexible pricing).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const sharp = require('sharp');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TES_BASE = 'G:\\My Drive\\HistoryStep Exports\\tes';
const OUT_DIR = path.join(TES_BASE, 'bundles');

function buildFontCss() {
  const toUri = (rel) => `data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, rel)).toString('base64')}`;
  return `
@font-face { font-family: 'Lora'; src: url('${toUri('public/fonts/lora-normal-latin-_JOuMwr7Iw.woff2')}') format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Inter'; src: url('${toUri('public/fonts/inter-normal-latin-50SjIa1ZL7.woff2')}') format('woff2'); font-weight: 400 900; }
@font-face { font-family: 'Cinzel'; src: url('${toUri('public/fonts/cinzel-normal-latin-Vu7gt79mT7.woff2')}') format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Playfair Display'; src: url('${toUri('public/fonts/playfair-display-normal-latin-anPXDTzYgA.woff2')}') format('woff2'); font-weight: 400 800; }
`;
}

async function thumbDataUri(slug, maxW = 720) {
  const p = path.join(TES_BASE, slug, '01_cover_thumbnail.png');
  const buf = await sharp(p).resize({ width: maxW, withoutEnlargement: true }).jpeg({ quality: 90 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

const BUNDLE_COVERS = [
  {
    file: 'bundle_01_paper1_thematic.png',
    pill: 'EDEXCEL 1HI0 · PAPER 1',
    savePill: 'SAVE 28% · 4-UNIT BUNDLE',
    eyebrow: 'Thematic & Historic Environment',
    title: 'Paper 1<br>Complete Bundle',
    subtitle: 'Medicine · Crime &amp; Punishment · Migrants · Warfare',
    statLine: ['92', '828', '212'],
    statLabels: ['Revision Cards', 'Explained Backs', 'PDF Pages'],
    slugs: ['medicine-through-time', 'crime-and-punishment', 'migrants-in-britain', 'warfare-british-society'],
    layout: 'grid4',
    accent: '#1e3a5f',
  },
  {
    file: 'bundle_02_paper2_period.png',
    pill: 'EDEXCEL 1HI0 · PAPER 2 PERIOD',
    savePill: 'SAVE 27% · 3-UNIT BUNDLE',
    eyebrow: 'Period Studies · 1-Min Revision Trios',
    title: 'Paper 2 Period<br>Studies Bundle',
    subtitle: 'Cold War · American West · Conflict in the Middle East',
    statLine: ['40', '360', '98'],
    statLabels: ['Revision Cards', 'Explained Backs', 'PDF Pages'],
    slugs: ['superpower-relations-cold-war', 'american-west', 'conflict-in-the-middle-east'],
    layout: 'fan3',
    accent: '#7c2d12',
  },
  {
    file: 'bundle_03_paper2_british_depth.png',
    pill: 'EDEXCEL 1HI0 · PAPER 2 DEPTH',
    savePill: 'SAVE 29% · 4-UNIT BUNDLE',
    eyebrow: 'British Depth Studies · 1-Min Revision Trios',
    title: 'Paper 2 British<br>Depth Bundle',
    subtitle: 'Anglo-Saxon &amp; Norman · Richard &amp; John · Henry VIII · Elizabeth',
    statLine: ['48', '432', '120'],
    statLabels: ['Revision Cards', 'Explained Backs', 'PDF Pages'],
    slugs: ['anglo-saxon-norman-england', 'richard-and-john', 'henry-viii-ministers', 'early-elizabethan-england'],
    layout: 'grid4',
    accent: '#4c1d24',
  },
  {
    file: 'bundle_04_paper3_modern_depth.png',
    pill: 'EDEXCEL 1HI0 · PAPER 3',
    savePill: 'SAVE 27% · 4-UNIT BUNDLE',
    eyebrow: 'Modern Depth Studies · 1-Min Revision Trios',
    title: 'Paper 3 Modern<br>Depth Bundle',
    subtitle: 'Weimar &amp; Nazi Germany · USA 1954–75 · Russia · Mao’s China',
    statLine: ['71', '639', '168'],
    statLabels: ['Revision Cards', 'Explained Backs', 'PDF Pages'],
    slugs: ['weimar-nazi-germany', 'usa-conflict-home-abroad', 'russia-soviet-union-1917-41', 'maos-china-1945-1976'],
    layout: 'grid4',
    accent: '#7f1d1d',
  },
  {
    file: 'bundle_05_complete_15_unit_mega.png',
    pill: 'ALL PAPERS 1, 2 & 3 · 15 UNITS',
    savePill: 'SAVE 50% · MEGA-BUNDLE',
    eyebrow: 'The Entire Pearson Edexcel GCSE Catalogue',
    title: 'Complete 15-Unit<br>Mega-Bundle',
    subtitle: 'Every 1-Min Revision Pack, Duplex A5 Deck &amp; QR Studio Audio',
    statLine: ['251', '2,259', '598'],
    statLabels: ['Revision Cards', 'Explained Backs', 'PDF Pages'],
    slugs: [
      'superpower-relations-cold-war', 'crime-and-punishment', 'medicine-through-time', 'warfare-british-society', 'migrants-in-britain',
      'american-west', 'conflict-in-the-middle-east', 'anglo-saxon-norman-england', 'richard-and-john', 'henry-viii-ministers',
      'early-elizabethan-england', 'russia-soviet-union-1917-41', 'weimar-nazi-germany', 'maos-china-1945-1976', 'usa-conflict-home-abroad',
    ],
    layout: 'wall15',
    accent: '#047857',
  },
];

function renderBundleHtml(b, uris, fontCss) {
  let visualHtml = '';
  if (b.layout === 'grid4') {
    visualHtml = `<div class="grid4">${uris.map((u) => `<div class="tile"><img src="${u}"></div>`).join('')}</div>`;
  } else if (b.layout === 'fan3') {
    visualHtml = `<div class="fan3">${uris.map((u, i) => `<div class="fan-card f${i}"><img src="${u}"></div>`).join('')}</div>`;
  } else {
    visualHtml = `<div class="wall15">${uris.map((u) => `<div class="wtile"><img src="${u}"></div>`).join('')}</div>`;
  }

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
${fontCss}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1600px; height: 1200px; overflow: hidden;
  font-family: 'Inter', sans-serif; color: #FAF7F0;
  background: radial-gradient(ellipse at 78% 42%, ${b.accent}66 0%, #0C2340 58%, #07162A 100%);
  position: relative;
}
.frame-line { position: absolute; inset: 26px; border: 1.5px solid rgba(212,175,55,0.42); border-radius: 14px; pointer-events: none; }
.topbar { position: absolute; top: 52px; left: 64px; right: 64px; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 14px; }
.brand-mark { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(145deg,#D4AF37,#A8832A); color: #0C2340; font-family: 'Cinzel',serif; font-weight: 700; font-size: 24px; display: flex; align-items: center; justify-content: center; }
.brand-text { font-family: 'Cinzel',serif; font-size: 24px; letter-spacing: 0.14em; font-weight: 700; }
.badges { display: flex; gap: 12px; align-items: center; }
.pill-board { background: rgba(250,247,240,0.12); border: 1.5px solid rgba(250,247,240,0.32); padding: 10px 20px; border-radius: 999px; font-size: 18px; font-weight: 700; letter-spacing: 0.04em; }
.pill-save { background: linear-gradient(135deg,#059669,#047857); border: 2px solid #6EE7B7; color: #FFFFFF; padding: 10px 24px; border-radius: 999px; font-size: 19px; font-weight: 900; letter-spacing: 0.05em; box-shadow: 0 6px 20px rgba(4,120,87,0.45); }

.left { position: absolute; top: 158px; left: 64px; width: 615px; }
.eyebrow { color: #E8C96B; font-size: 20px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 18px; }
.title { font-family: 'Playfair Display',serif; font-size: 68px; line-height: 1.05; font-weight: 700; color: #FFFFFF; margin-bottom: 20px; text-shadow: 0 4px 20px rgba(0,0,0,0.35); }
.rule { width: 112px; height: 4px; background: #D4AF37; border-radius: 2px; margin-bottom: 24px; }
.sub { font-family: 'Lora',serif; font-size: 27px; line-height: 1.38; color: rgba(250,247,240,0.92); margin-bottom: 36px; }
.stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; margin-bottom: 26px; }
.stat { background: rgba(250,247,240,0.10); border: 1px solid rgba(212,175,55,0.38); border-radius: 12px; padding: 20px 14px; text-align: center; }
.stat-n { font-size: 40px; font-weight: 900; color: #E8C96B; line-height: 1; }
.stat-l { font-size: 15px; font-weight: 700; color: rgba(250,247,240,0.88); margin-top: 8px; text-transform: uppercase; letter-spacing: 0.05em; }
.note { font-size: 19px; font-weight: 600; color: #A7F3D0; background: rgba(4,120,87,0.22); border: 1px solid rgba(110,231,183,0.40); border-radius: 10px; padding: 14px 20px; display: inline-block; }

.right { position: absolute; top: 132px; right: 54px; width: 825px; height: 920px; display: flex; align-items: center; justify-content: center; }
.grid4 { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; width: 100%; }
.tile { border-radius: 12px; overflow: hidden; border: 3px solid rgba(255,255,255,0.88); box-shadow: 0 22px 46px rgba(0,0,0,0.48); background: #0C2340; aspect-ratio: 4/3; }
.tile img { width: 100%; height: 100%; object-fit: cover; display: block; }

.fan3 { position: relative; width: 820px; height: 760px; }
.fan-card { position: absolute; width: 510px; border-radius: 14px; overflow: hidden; border: 3px solid rgba(255,255,255,0.92); box-shadow: 0 26px 56px rgba(0,0,0,0.52); aspect-ratio: 4/3; }
.fan-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
.f0 { top: 20px; left: 20px; transform: rotate(-4deg); z-index: 1; }
.f1 { top: 185px; right: 16px; transform: rotate(2.5deg); z-index: 2; }
.f2 { bottom: 20px; left: 100px; transform: rotate(-1.5deg); z-index: 3; }

.wall15 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; width: 690px; }
.wtile { border-radius: 8px; overflow: hidden; border: 2px solid rgba(255,255,255,0.85); box-shadow: 0 10px 22px rgba(0,0,0,0.42); aspect-ratio: 4/3; }
.wtile img { width: 100%; height: 100%; object-fit: cover; display: block; }

.bottombar { position: absolute; bottom: 52px; left: 64px; right: 64px; background: rgba(250,247,240,0.97); color: #0C2340; border-radius: 12px; padding: 19px 30px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
.bb-item { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 800; }
.bb-dot { width: 10px; height: 10px; border-radius: 50%; background: #047857; }
.bb-sep { width: 2px; height: 24px; background: rgba(12,35,64,0.18); }
.bb-tag { background: #0C2340; color: #E8C96B; font-size: 17px; font-weight: 800; letter-spacing: 0.05em; padding: 8px 18px; border-radius: 8px; text-transform: uppercase; }
</style></head><body>
  <div class="frame-line"></div>
  <div class="topbar">
    <div class="brand"><div class="brand-mark">H</div><div class="brand-text">HISTORYSTEP</div></div>
    <div class="badges"><div class="pill-board">${b.pill}</div><div class="pill-save">${b.savePill}</div></div>
  </div>
  <div class="left">
    <div class="eyebrow">${b.eyebrow}</div>
    <div class="title">${b.title}</div>
    <div class="rule"></div>
    <div class="sub">${b.subtitle}</div>
    <div class="stats">
      <div class="stat"><div class="stat-n">${b.statLine[0]}</div><div class="stat-l">${b.statLabels[0]}</div></div>
      <div class="stat"><div class="stat-n">${b.statLine[1]}</div><div class="stat-l">${b.statLabels[1]}</div></div>
      <div class="stat"><div class="stat-n">${b.statLine[2]}</div><div class="stat-l">${b.statLabels[2]}</div></div>
    </div>
    <div class="note">✓ Free QR Studio Audio &amp; Hide &amp; Blurt on every sheet</div>
  </div>
  <div class="right">${visualHtml}</div>
  <div class="bottombar">
    <div class="bb-item"><span class="bb-dot"></span>Duplex A5 Cards + A4/A3 Packs</div>
    <div class="bb-sep"></div>
    <div class="bb-item"><span class="bb-dot"></span>British Studio Voices</div>
    <div class="bb-sep"></div>
    <div class="bb-item"><span class="bb-dot"></span>Board-Neutral Interiors</div>
    <div class="bb-tag">Ages 14–16</div>
  </div>
</body></html>`;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const fontCss = buildFontCss();
  const browser = await puppeteer.launch({ headless: true, executablePath: CHROME_PATH, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });
    for (const b of BUNDLE_COVERS) {
      const uris = await Promise.all(b.slugs.map((s) => thumbDataUri(s, b.layout === 'wall15' ? 480 : 720)));
      await page.setContent(renderBundleHtml(b, uris, fontCss), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const outPath = path.join(OUT_DIR, b.file);
      await page.screenshot({ path: outPath, type: 'png' });
      console.log(`✅ Bundle cover -> ${outPath} (${Math.round(fs.statSync(outPath).size / 1024)} KB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((e) => { console.error('❌', e); process.exit(1); });
