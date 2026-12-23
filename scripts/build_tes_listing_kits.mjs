#!/usr/bin/env node
/**
 * scripts/build_tes_listing_kits.mjs
 *
 * HISTORYSTEP — Automated TES Resources Listing-Kit Builder
 * Builds upload-ready TES listing folders directly on Google Drive
 * (default: G:\My Drive\HistoryStep Exports\tes\<slug>\) for all 15
 * Pearson Edexcel GCSE (1HI0) 1-Min Revision Trios.
 *
 * Per-unit outputs:
 *   - GCSE-History-<SeoSlug>-1Min-Revision-Pack-<packPages>p-QR-Audio.pdf
 *   - GCSE-History-<SeoSlug>-Duplex-A5-Revision-Cards-<cardPages>p.pdf
 *   - 01_cover_thumbnail.png   (1600x1200, 4:3 — zero URLs, zero £ price baked in)
 *   - 02_preview_pack.png      (1600x1200, 4:3 — Page 2 Tracker + Page 3 Blurt Sheet)
 *   - 03_preview_cards.png     (1600x1200, 4:3 — Duplex Front + Coloured 1-to-1 Back)
 *   - listing.md               (copy-ready TES title, 155-char snippet, description, tags)
 *   - tes_manifest.json        (structured manifest for browser upload automation)
 *
 * Master outputs:
 *   - CATALOGUE_MASTER_MANIFEST.json
 *   - BUNDLES_GUIDE.md
 *
 * Usage:
 *   node scripts/build_tes_listing_kits.mjs --all
 *   node scripts/build_tes_listing_kits.mjs --unit=gcse_cold_war
 *   node scripts/build_tes_listing_kits.mjs --all --out="G:\My Drive\HistoryStep Exports\tes" --previews=temp_backups/tes_previews
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_OUT = 'G:\\My Drive\\HistoryStep Exports\\tes';
const DEFAULT_PREVIEWS = path.join(ROOT, 'temp_backups', 'tes_previews');
const R2_BASE = 'https://media.historystep.co.uk/pdfs';

// Locked catalogue & pricing (all 15 full units PAID >= £3.50; dedicated FREE KT 1 Taster built via --taster)
const YOUTUBE_PREVIEWS = {
  gcse_cold_war: 'https://www.youtube.com/watch?v=GczuegcBbPo',
  crime_punishment: 'https://www.youtube.com/watch?v=G2KXkliKve0',
  edexcel_medicine: 'https://www.youtube.com/watch?v=kuzvcWvJu_4',
  eee: 'https://www.youtube.com/watch?v=s9x-Rmr4P4M',
  anglo_saxon_norman: 'https://www.youtube.com/watch?v=Lk0I7kr23to',
  weimar_nazi_germany: 'https://www.youtube.com/watch?v=sMnk7NWd1g4',
  cme_new: 'https://www.youtube.com/watch?v=5v6O2MzhT3k',
};

const CATALOGUE = {
  gcse_cold_war: {
    seoSlug: 'Cold-War-1941-91',
    displayTitle: 'Superpower Relations<br>&amp; the Cold War',
    years: '1941–1991',
    paperLabel: 'PAPER 2 (P4)',
    paperGroup: 'paper2_period',
    tesTitle: 'GCSE History Cold War 1941–91 | 1-Min Revision Trio: Pack, A5 Cards & QR Audio',
    isFree: false,
    priceGbp: 3.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Cold War' },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['Superpower Relations', 'Berlin Wall', 'Cuban Missile Crisis', 'Prague Spring', 'Detente', 'Gorbachev', 'Edexcel P4'],
    titleSizePx: 58,
  },
  crime_punishment: {
    seoSlug: 'Crime-and-Punishment-c1000-present',
    displayTitle: 'Crime &amp;<br>Punishment in Britain',
    years: 'c1000–present &amp; Whitechapel',
    paperLabel: 'PAPER 1 (10)',
    paperGroup: 'paper1',
    tesTitle: 'GCSE History Crime & Punishment c1000–present | 1-Min Revision Pack, A5 Cards & Audio',
    isFree: false,
    priceGbp: 4.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Thematic and breadth studies', sub: null },
      { top: 'Medieval history (500 -1500)', sub: 'Europe' },
      { top: 'Early-modern history (1500 -1750)', sub: null },
      { top: 'Mid-modern history (1750 – 1900)', sub: null },
    ],
    extraKeywords: ['Whitechapel', 'Jack the Ripper', 'Met Police', 'Pentonville', 'Transportation', 'Capital Punishment', 'Edexcel 10'],
    titleSizePx: 56,
  },
  edexcel_medicine: {
    seoSlug: 'Medicine-Through-Time-c1250-present',
    displayTitle: 'Medicine<br>Through Time',
    years: 'c1250–present &amp; Western Front',
    paperLabel: 'PAPER 1 (11)',
    paperGroup: 'paper1',
    tesTitle: 'GCSE History Medicine Through Time c1250–present | Revision Pack, A5 Cards & QR Audio',
    isFree: false,
    priceGbp: 4.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Thematic and breadth studies', sub: null },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'First World War' },
      { top: 'Mid-modern history (1750 – 1900)', sub: null },
    ],
    extraKeywords: ['Western Front', 'Four Humours', 'Vesalius', 'Harvey', 'Jenner', 'Pasteur', 'Penicillin', 'NHS', 'Edexcel 11'],
    titleSizePx: 64,
  },
  warfare_british_society: {
    seoSlug: 'Warfare-and-British-Society-c1250-present',
    displayTitle: 'Warfare &amp;<br>British Society',
    years: 'c1250–present &amp; London WWII',
    paperLabel: 'PAPER 1 (12)',
    paperGroup: 'paper1',
    tesTitle: 'GCSE History Warfare & British Society c1250–present | Revision Pack, Cards & Audio',
    isFree: false,
    priceGbp: 4.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Thematic and breadth studies', sub: 'Military history' },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Second World War' },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['London WWII', 'The Blitz', 'Falkirk', 'Agincourt', 'Waterloo', 'Somme', 'Iraq War', 'Edexcel 12'],
    titleSizePx: 62,
  },
  migrants_britain: {
    seoSlug: 'Migrants-in-Britain-c800-present',
    displayTitle: 'Migrants<br>in Britain',
    years: 'c800–present &amp; Notting Hill',
    paperLabel: 'PAPER 1 (13)',
    paperGroup: 'paper1',
    tesTitle: 'GCSE History Migrants in Britain c800–present | 1-Min Revision Pack, Cards & Audio',
    isFree: false,
    priceGbp: 4.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Thematic and breadth studies', sub: 'Cultural history' },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Social history' },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['Notting Hill', 'Windrush', 'Huguenots', 'Vikings', 'Normans', 'Lascar', 'Empire', 'Edexcel 13'],
    titleSizePx: 66,
  },
  american_west: {
    seoSlug: 'American-West-c1835-c1895',
    displayTitle: 'The American<br>West',
    years: 'c1835–c1895',
    paperLabel: 'PAPER 2 (P3)',
    paperGroup: 'paper2_period',
    tesTitle: 'GCSE History American West c1835–c1895 | 1-Min Revision Trio: Pack, Cards & Audio',
    isFree: false,
    priceGbp: 3.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Mid-modern history (1750 – 1900)', sub: null },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['Plains Indians', 'Homestead Act', 'Manifest Destiny', 'Little Bighorn', 'Wounded Knee', 'Cattle Trails', 'Edexcel P3'],
    titleSizePx: 66,
  },
  cme_new: {
    seoSlug: 'Conflict-in-the-Middle-East-1945-95',
    displayTitle: 'Conflict in the<br>Middle East',
    years: '1945–1995',
    paperLabel: 'PAPER 2 (P5)',
    paperGroup: 'paper2_period',
    tesTitle: 'GCSE History Middle East 1945–95 | 1-Min Revision Trio: Pack, A5 Cards & QR Audio',
    isFree: false,
    priceGbp: 3.99,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Independence movements' },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Cold War' },
    ],
    extraKeywords: ['Israel Palestine', 'Suez Crisis', 'Six-Day War', 'Yom Kippur', 'Camp David', 'Oslo Accords', 'Edexcel P5'],
    titleSizePx: 62,
  },
  anglo_saxon_norman: {
    seoSlug: 'Anglo-Saxon-and-Norman-England-c1060-88',
    displayTitle: 'Anglo-Saxon &amp;<br>Norman England',
    years: 'c1060–1088',
    paperLabel: 'PAPER 2 (B1)',
    paperGroup: 'paper2_british',
    tesTitle: 'GCSE History Anglo-Saxon & Norman England c1060–88 | Revision Pack, Cards & Audio',
    isFree: false,
    priceGbp: 3.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Medieval history (500 -1500)', sub: 'Europe' },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['Battle of Hastings', 'William the Conqueror', 'Harrying of the North', 'Domesday Book', 'Feudal System', 'Edexcel B1'],
    titleSizePx: 58,
  },
  richard_and_john: {
    seoSlug: 'King-Richard-I-and-King-John-1189-1216',
    displayTitle: 'King Richard I<br>&amp; King John',
    years: '1189–1216',
    paperLabel: 'PAPER 2 (B2)',
    paperGroup: 'paper2_british',
    tesTitle: 'GCSE History Richard I & King John 1189–1216 | Revision Pack, A5 Cards & QR Audio',
    isFree: false,
    priceGbp: 3.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Medieval history (500 -1500)', sub: 'Europe' },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['Third Crusade', 'Magna Carta', 'Runnymede', 'Normandy', 'Bouvines', 'Barons', 'Edexcel B2'],
    titleSizePx: 60,
  },
  henry_viii_ministers: {
    seoSlug: 'Henry-VIII-and-his-Ministers-1509-40',
    displayTitle: 'Henry VIII &amp;<br>his Ministers',
    years: '1509–1540',
    paperLabel: 'PAPER 2 (B3)',
    paperGroup: 'paper2_british',
    tesTitle: 'GCSE History Henry VIII & his Ministers 1509–40 | Revision Pack, Cards & QR Audio',
    isFree: false,
    priceGbp: 3.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Early-modern history (1500 -1750)', sub: null },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['Wolsey', 'Cromwell', 'Reformation', 'Dissolution of Monasteries', 'Anne Boleyn', 'Pilgrimage of Grace', 'Edexcel B3'],
    titleSizePx: 62,
  },
  eee: {
    seoSlug: 'Early-Elizabethan-England-1558-88',
    displayTitle: 'Early Elizabethan<br>England',
    years: '1558–1588',
    paperLabel: 'PAPER 2 (B4)',
    paperGroup: 'paper2_british',
    tesTitle: 'GCSE History Early Elizabethan England 1558–88 | Revision Pack, Cards & QR Audio',
    isFree: false,
    priceGbp: 3.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Early-modern history (1500 -1750)', sub: null },
      { top: 'Historical skills and investigation', sub: null },
    ],
    extraKeywords: ['Religious Settlement', 'Mary Queen of Scots', 'Spanish Armada', 'Drake', 'Raleigh', 'Roanoke', 'Poor Law', 'Edexcel B4'],
    titleSizePx: 58,
  },
  russia_soviet_union: {
    seoSlug: 'Russia-and-the-Soviet-Union-1917-41',
    displayTitle: 'Russia &amp; the<br>Soviet Union',
    years: '1917–1941',
    paperLabel: 'PAPER 3 (30)',
    paperGroup: 'paper3',
    tesTitle: 'GCSE History Russia & Soviet Union 1917–41 | Revision Pack, A5 Cards & QR Audio',
    isFree: false,
    priceGbp: 3.99,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Political revolutions' },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Interwar years (1918-1939)' },
    ],
    extraKeywords: ['Bolsheviks', 'Lenin', 'Stalin', 'Collectivisation', 'Five-Year Plans', 'Great Purges', 'Gulag', 'Edexcel 30'],
    titleSizePx: 62,
  },
  weimar_nazi_germany: {
    seoSlug: 'Weimar-and-Nazi-Germany-1918-39',
    displayTitle: 'Weimar &amp; Nazi<br>Germany',
    years: '1918–1939',
    paperLabel: 'PAPER 3 (31)',
    paperGroup: 'paper3',
    tesTitle: 'GCSE History Weimar & Nazi Germany 1918–39 | 1-Min Revision Pack, Cards & Audio',
    isFree: false,
    priceGbp: 4.5,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Interwar years (1918-1939)' },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Political revolutions' },
    ],
    extraKeywords: ['Treaty of Versailles', 'Stresemann', 'Hitler', 'Gestapo', 'Propaganda', 'Hitler Youth', 'Kristallnacht', 'Edexcel 31'],
    titleSizePx: 62,
  },
  maos_china: {
    seoSlug: 'Maos-China-1945-76',
    displayTitle: 'Mao’s China,<br>1945–1976',
    years: 'Civil War to Cultural Revolution',
    paperLabel: 'PAPER 3 (32)',
    paperGroup: 'paper3',
    tesTitle: 'GCSE History Mao’s China 1945–76 | 1-Min Revision Trio: Pack, A5 Cards & QR Audio',
    isFree: false,
    priceGbp: 3.99,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Political revolutions' },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Cold War' },
    ],
    extraKeywords: ['Great Leap Forward', 'Cultural Revolution', 'Red Guards', 'Hundred Flowers', 'Long March', 'Communism', 'Edexcel 32'],
    titleSizePx: 64,
  },
  usa: {
    seoSlug: 'USA-Conflict-Home-and-Abroad-1954-75',
    displayTitle: 'The USA:<br>Home &amp; Abroad',
    years: '1954–1975',
    paperLabel: 'PAPER 3 (33)',
    paperGroup: 'paper3',
    tesTitle: 'GCSE History USA 1954–75 | 1-Min Revision Trio: Pack, A5 Cards & QR Audio',
    isFree: false,
    priceGbp: 3.99,
    licence: 'Teaching Resource Licence',
    tesTopics: [
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Suffrage and civil rights' },
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Cold War' },
    ],
    extraKeywords: ['Civil Rights Movement', 'Martin Luther King', 'Vietnam War', 'Malcolm X', 'Little Rock', 'Tet Offensive', 'Edexcel 33'],
    titleSizePx: 62,
  },
};

const BUNDLES = [
  {
    id: 'paper1_thematic_bundle',
    slug: 'gcse-history-paper-1-thematic-bundle',
    title: 'GCSE History Paper 1 Bundle | 4 Thematic 1-Min Revision Trios (Edexcel 1HI0)',
    priceGbp: 12.99,
    units: ['edexcel_medicine', 'crime_punishment', 'migrants_britain', 'warfare_british_society'],
    summary: 'All 4 Edexcel 1HI0 Paper 1 Thematic & Historic Environment units — Medicine, Crime & Punishment, Migrants in Britain, and Warfare & British Society (92 cards, 828 card backs, 212 printable PDF pages + free QR studio audio).',
  },
  {
    id: 'paper2_period_bundle',
    slug: 'gcse-history-paper-2-period-studies-bundle',
    title: 'GCSE History Paper 2 Period Bundle | Cold War, American West & Middle East',
    priceGbp: 7.99,
    units: ['gcse_cold_war', 'american_west', 'cme_new'],
    summary: 'All 3 Edexcel 1HI0 Paper 2 Period Studies — Superpower Relations & the Cold War, American West, and Conflict in the Middle East (40 cards, 360 card backs, 98 printable PDF pages + free QR studio audio).',
  },
  {
    id: 'paper2_british_depth_bundle',
    slug: 'gcse-history-paper-2-british-depth-bundle',
    title: 'GCSE History Paper 2 British Depth Bundle | 4 Complete 1-Min Revision Trios',
    priceGbp: 9.99,
    units: ['anglo_saxon_norman', 'richard_and_john', 'henry_viii_ministers', 'eee'],
    summary: 'All 4 Edexcel 1HI0 Paper 2 British Depth studies — Anglo-Saxon & Norman England, Richard I & King John, Henry VIII & his Ministers, and Early Elizabethan England (48 cards, 432 card backs, 120 printable PDF pages + free QR studio audio).',
  },
  {
    id: 'paper3_modern_depth_bundle',
    slug: 'gcse-history-paper-3-modern-depth-bundle',
    title: 'GCSE History Paper 3 Modern Depth Bundle | Weimar, USA, Russia & Mao’s China',
    priceGbp: 11.99,
    units: ['weimar_nazi_germany', 'usa', 'russia_soviet_union', 'maos_china'],
    summary: 'All 4 Edexcel 1HI0 Paper 3 Modern Depth studies — Weimar & Nazi Germany, USA 1954–75, Russia 1917–41, and Mao’s China 1945–76 (71 cards, 639 card backs, 168 printable PDF pages + free QR studio audio).',
  },
  {
    id: 'complete_15_unit_mega_bundle',
    slug: 'gcse-history-complete-15-unit-revision-trio-mega-bundle',
    title: 'GCSE History Complete 15-Unit Revision Trio Mega-Bundle | 251 Cards & Audio',
    priceGbp: 29.99,
    units: Object.keys(CATALOGUE),
    summary: 'Every Edexcel 1HI0 Paper 1, 2 & 3 unit covered — 15 complete 1-Min Revision Trios, 251 cards, 2,259 1-to-1 explained card backs, and 598 printable PDF pages with free QR British studio audio & Hide & Blurt mode.',
  },
];

const URL_LEAK = /https?:\/\/|www\.|\.co\.uk\b|\.com\b|\.org\b/i;

function parseArgs(argv) {
  const out = { units: [], all: false, taster: false, updateMaster: false, outDir: DEFAULT_OUT, previewsDir: DEFAULT_PREVIEWS, pdfSource: 'r2' };
  for (const a of argv) {
    if (a === '--all') out.all = true;
    else if (a === '--taster') out.taster = true;
    else if (a === '--update-master') out.updateMaster = true;
    else if (a.startsWith('--unit=')) out.units.push(a.slice(7).trim());
    else if (a.startsWith('--out=')) out.outDir = a.slice(6).trim().replace(/^["']|["']$/g, '');
    else if (a.startsWith('--previews=')) out.previewsDir = a.slice(11).trim().replace(/^["']|["']$/g, '');
    else if (a.startsWith('--pdf-source=')) out.pdfSource = a.slice(13).trim();
  }
  return out;
}

function extractMeta(src, name) {
  const m = src.match(new RegExp(`const ${name} = \\{([\\s\\S]*?)\\n\\};`));
  if (!m) throw new Error(`Missing ${name}`);
  return Function(`return {${m[1]}}`)();
}

function findRightsEntry(rights, relPath) {
  const norm = relPath.replace(/^\//, '').replace(/\\/g, '/');
  const base = path.basename(norm);
  let best = null;
  function walk(node) {
    if (!node || typeof node !== 'object' || best) return;
    if (Array.isArray(node)) {
      for (const it of node) walk(it);
      return;
    }
    if (node.commercial_use_permitted !== undefined && (node.asset_path || node.source_url)) {
      const ap = String(node.asset_path || '').replace(/^\//, '').replace(/\\/g, '/');
      if (ap === norm || ap.endsWith('/' + base) || path.basename(ap) === base) {
        best = node;
        return;
      }
    }
    for (const v of Object.values(node)) walk(v);
  }
  walk(rights);
  return best;
}

function hexToRgb(hex) {
  const clean = String(hex || '#1b365d').replace('#', '');
  const num = parseInt(clean, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function stripWordJoiners(s) {
  return String(s || '').replace(/\u2060/g, '');
}

async function fetchPdfBuffer(unitId, kind, pdfSource) {
  if (pdfSource === 'local') {
    const localPath = path.join(ROOT, 'public', 'pdfs', `${unitId}_1min_revision_${kind}.pdf`);
    if (fs.existsSync(localPath)) return fs.readFileSync(localPath);
  }
  const url = `${R2_BASE}/${unitId}_1min_revision_${kind}.pdf`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) HistoryStep-TES-Builder/1.0' },
  });
  if (!res.ok) throw new Error(`R2 HTTP ${res.status} for ${url}`);
  const ct = String(res.headers.get('content-type') || '');
  if (!ct.includes('pdf')) throw new Error(`Unexpected Content-Type "${ct}" for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500_000) throw new Error(`PDF suspiciously small (${buf.length} bytes): ${url}`);
  return buf;
}

// Pixel-exact URL whiteout on raw preview PNGs BEFORE composing into collages.
// Pack A4 pages: footer right-hand text "historystep.co.uk" sits cleanly in bottom ~3.6% of page.
// Card A4 duplex pages (two 148.5mm slots with 6.5mm slot padding):
//   - Slot 1 footer: y ~ 45.4%..47.4%, right half x ~ 55%..96.5%
//   - Slot 2 footer: y ~ 95.4%..97.4%, right half x ~ 55%..96.5%
async function sanitizePreviewPngDataUri(pngPath, mode) {
  const meta = await sharp(pngPath).metadata();
  const w = meta.width;
  const h = meta.height;

  // Detect exact bottom dark footer rows so we NEVER erase card borders accidentally
  let svgOverlay = '';
  if (mode === 'pack_p01') {
    // Cover footer has tiny "historystep.co.uk" in the bottom left-centre URL line
    // (we crop bottom 4.5% slightly inside the fanned mockup anyway, plus white-bar bottom 4.2%)
    const ry = Math.round(h * 0.946);
    svgOverlay = `<rect x="${Math.round(w * 0.56)}" y="${ry}" width="${Math.round(w * 0.42)}" height="${h - ry}" fill="#ffffff"/>`;
  } else if (mode === 'pack_inner') {
    // Inner pack pages (p02 tracker, p03 blurt sheet): white out ONLY the right footer text (keep border rule!)
    const ry = Math.round(h * 0.9675);
    svgOverlay = `<rect x="${Math.round(w * 0.56)}" y="${ry}" width="${Math.round(w * 0.42)}" height="${h - ry}" fill="#ffffff"/>`;
  } else if (mode === 'cards_duplex') {
    // Mask ONLY the trailing "· historystep.co.uk" right-hand span on both card slots, preserving "Flip to check..."
    const r1y = Math.round(h * 0.456);
    const r1h = Math.round(h * 0.0175);
    const r2y = Math.round(h * 0.956);
    const r2h = Math.round(h * 0.0175);
    const rx = Math.round(w * 0.818);
    const rw = Math.round(w * 0.16);
    svgOverlay =
      `<rect x="${rx}" y="${r1y}" width="${rw}" height="${r1h}" fill="#ffffff"/>` +
      `<rect x="${rx}" y="${r2y}" width="${rw}" height="${r2h}" fill="#ffffff"/>`;
  }

  // Exact top-card crop for the cover thumbnail's fanned A5 card back (zero footer!)
  if (mode === 'cards_top_crop') {
    const out = await sharp(pngPath)
      .extract({ left: Math.round(w * 0.03), top: Math.round(h * 0.02), width: Math.round(w * 0.94), height: Math.round(h * 0.432) })
      .png()
      .toBuffer();
    return `data:image/png;base64,${out.toString('base64')}`;
  }

  const buf = await sharp(pngPath)
    .composite([{
      input: Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${svgOverlay}</svg>`),
      top: 0,
      left: 0,
    }])
    .png()
    .toBuffer();
  return `data:image/png;base64,${buf.toString('base64')}`;
}

function buildDescriptionMarkdown({ unitId, cfg, packMeta, cardMeta, data }) {
  const n = data.lessons.length;
  const backs = n * 9;
  const totalPages = packMeta.expectedPages + cardMeta.expectedPages;
  const ktLines = Object.entries(packMeta.ktNames)
    .map(([k, v]) => `- **${k}:** ${stripWordJoiners(v)}`)
    .join('\n');
  const snippet = `Complete GCSE History ${stripWordJoiners(packMeta.shortTitle)} (${stripWordJoiners(cfg.years).replace(/&amp;/g, '&')}) revision trio: ${n}-sheet blurt pack, ${n} duplex A5 cards (${backs} backs) & QR audio.`;

  const freeBadgeLine = cfg.isFree
    ? '**FREE SAMPLE TRIO** — Download, print, and trial the complete HistoryStep 1-Min Revision Trio with your classes under CC BY-ND 4.0 (NoDerivatives).\n\n'
    : '';

  const desc = [
    snippet,
    '',
    freeBadgeLine + `Everything your pupils need to revise **${stripWordJoiners(data.unitTitle)}** with active recall instead of passive highlighting — combining printable monochrome blurt sheets, double-sided A5 flashcards, and free British studio audio.`,
    '',
    '### What Is Included (2 Print-Ready PDFs · ' + totalPages + ' Pages Total)',
    `- **1-Min Revision Pack (${packMeta.expectedPages} pages, A4 or A3 saddle-stitch):** Pure monochrome photocopier-friendly booklet featuring a Cover, How-to-Use Guide & Contents Index, **${n} structured recall sheets** (*KEY FACTS*, *WHY IT MATTERED*, *MY VERDICT*, *GOING DEEPER — Pick 2 to Unpack*), Re-Test List, and Big Picture overview.`,
    `- **Double-Sided A5 Revision Cards (${cardMeta.expectedPages} A4 pages · ${n} duplex cards):** Print double-sided (Flip on Long Edge) with **1 straight horizontal cut** per sheet. **Front:** crisp monochrome 3-column active recall (core anchor facts + verdict + *Or argue* counter). **Back:** vibrant navy-and-emerald 1-to-1 colour-coded card explaining **all ${backs} core points** with bolded anchor facts and causal *→* takeaway links.`,
    '',
    '### Topics Covered',
    ktLines,
    '',
    '### Free QR Studio Audio & Hide & Blurt Mode',
    'Every revision sheet and flashcard includes a scannable QR code opening a **free, no-login, zero-cookie** interactive player with **two-voice British studio audio** (facts + judgement verdict), tappable *Going Deeper* clues, and **Hide & Blurt** mode (*Cued* and *Full Blank*). Ideal for classroom starters, independent homework, and exam-season revision clinics — zero accounts or paywalls required.',
    '',
    '### Curriculum Alignment',
    `- **Primary match:** Pearson Edexcel GCSE History (1HI0), **${cfg.paperLabel}**`,
    '- **Board-neutral interior:** Printed PDFs contain zero exam-board names, tariff labels, or school identifiers — equally suitable for **AQA 8145**, **OCR**, **Eduqas**, and **Cambridge iGCSE** classes studying overlapping topics.',
    '- **Recommended age:** Ages 14–16 (Key Stage 4 / GCSE History)',
    '',
    '### Printing Tips',
    '- **Revision Pack:** Print A4 back-to-back, or A3 folded & stapled as a saddle-stitch pupil booklet (monochrome).',
    '- **A5 Flashcards:** Print A4 duplex, **Flip on Long Edge**, then slice once horizontally along the dashed cut guide. Card Fronts are monochrome to save colour ink while Card Backs use restrained navy, amber, and emerald coding for rapid checking.',
    '',
    '### Keywords',
    `GCSE History, ${stripWordJoiners(packMeta.shortTitle)}, ${cfg.extraKeywords.join(', ')}, Active Recall, Blurt Revision, Flashcards, Dual Coding, Knowledge Organiser, Revision Booklet, Audio Revision.`,
    '',
    '*Published independently by HistoryStep ("The History Department"). All archival cover artwork is verified public domain / commercial-cleared.*',
  ].join('\n');

  return { desc, snippet };
}

function buildFontCss() {
  const toUri = (rel) => `data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, rel)).toString('base64')}`;
  return `
@font-face { font-family: 'Lora'; src: url('${toUri('public/fonts/lora-normal-latin-_JOuMwr7Iw.woff2')}') format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Inter'; src: url('${toUri('public/fonts/inter-normal-latin-50SjIa1ZL7.woff2')}') format('woff2'); font-weight: 400 900; }
@font-face { font-family: 'Cinzel'; src: url('${toUri('public/fonts/cinzel-normal-latin-Vu7gt79mT7.woff2')}') format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Playfair Display'; src: url('${toUri('public/fonts/playfair-display-normal-latin-anPXDTzYgA.woff2')}') format('woff2'); font-weight: 400 800; }
`;
}

function renderCoverHtml({ fontCss, cfg, packMeta, cardMeta, data, bgUri, packCoverUri, packSheetUri, cardBackTopUri }) {
  const n = data.lessons.length;
  const backs = n * 9;
  const totalPages = packMeta.expectedPages + cardMeta.expectedPages;
  const accent = hexToRgb(packMeta.accentHex);
  const pillRight = cfg.isFree
    ? `<div class="pill-free">FREE SAMPLE TRIO</div>`
    : `<div class="pill-paid">COMPLETE UNIT TRIO</div>`;

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
${fontCss}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1600px; height: 1200px; overflow: hidden;
  font-family: 'Inter', sans-serif;
  background: #0C2340; position: relative; color: #FAF7F0;
}
.bg-photo {
  position: absolute; inset: 0;
  background: url('${bgUri}') center right / cover no-repeat;
  opacity: 0.24; filter: saturate(0.75) contrast(1.08);
}
.bg-grad {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse at 76% 42%, rgba(${accent.r},${accent.g},${accent.b},0.35) 0%, rgba(12,35,64,0) 58%),
    radial-gradient(ellipse at 22% 72%, rgba(212,175,55,0.14) 0%, rgba(12,35,64,0) 52%),
    linear-gradient(108deg, rgba(9,26,48,0.97) 0%, rgba(12,35,64,0.93) 48%, rgba(${accent.r},${accent.g},${accent.b},0.78) 100%);
}
.frame-line {
  position: absolute; inset: 26px;
  border: 1.5px solid rgba(212,175,55,0.40); border-radius: 14px; pointer-events: none;
}
.topbar {
  position: absolute; top: 54px; left: 66px; right: 66px;
  display: flex; align-items: center; justify-content: space-between;
}
.brand { display: flex; align-items: center; gap: 14px; }
.brand-mark {
  width: 44px; height: 44px; border-radius: 10px;
  background: linear-gradient(145deg, #D4AF37, #A8832A);
  color: #0C2340; font-family: 'Cinzel', serif; font-weight: 700;
  font-size: 24px; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(0,0,0,0.35);
}
.brand-text {
  font-family: 'Cinzel', serif; font-size: 24px; letter-spacing: 0.14em;
  color: #FAF7F0; font-weight: 700;
}
.badge-row { display: flex; gap: 12px; align-items: center; }
.pill-board {
  background: rgba(250,247,240,0.12);
  border: 1.5px solid rgba(250,247,240,0.30);
  color: #FAF7F0; font-size: 20px; font-weight: 700;
  padding: 10px 22px; border-radius: 999px; letter-spacing: 0.04em;
}
.pill-free {
  background: linear-gradient(135deg, #059669, #047857);
  border: 2px solid #6EE7B7;
  color: #FFFFFF; font-size: 21px; font-weight: 800;
  padding: 10px 26px; border-radius: 999px; letter-spacing: 0.06em;
  box-shadow: 0 6px 20px rgba(4,120,87,0.45);
}
.pill-paid {
  background: linear-gradient(135deg, #D4AF37, #B8902C);
  border: 2px solid #F3DF93;
  color: #0C2340; font-size: 20px; font-weight: 900;
  padding: 10px 24px; border-radius: 999px; letter-spacing: 0.06em;
  box-shadow: 0 6px 20px rgba(0,0,0,0.35);
}
.left { position: absolute; top: 152px; left: 66px; width: 690px; }
.eyebrow {
  display: inline-block; color: #E8C96B; font-size: 21px; font-weight: 800;
  letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 18px;
}
.title {
  font-family: 'Playfair Display', serif; font-weight: 700;
  font-size: ${cfg.titleSizePx || 60}px; line-height: 1.07; color: #FFFFFF;
  margin-bottom: 14px; text-shadow: 0 4px 20px rgba(0,0,0,0.35);
}
.years {
  font-family: 'Inter', sans-serif; font-size: 32px; font-weight: 800;
  color: #E8C96B; letter-spacing: 0.02em; margin-bottom: 24px;
}
.rule { width: 110px; height: 4px; background: #D4AF37; border-radius: 2px; margin-bottom: 26px; }
.sub-hero {
  font-family: 'Lora', serif; font-size: 27px; line-height: 1.38;
  color: rgba(250,247,240,0.93); margin-bottom: 32px; max-width: 650px;
}
.features { display: flex; flex-direction: column; gap: 15px; }
.feat {
  display: flex; align-items: center; gap: 16px;
  background: rgba(250,247,240,0.09);
  border: 1px solid rgba(250,247,240,0.18);
  border-left: 5px solid #D4AF37;
  padding: 15px 22px; border-radius: 10px; max-width: 640px;
}
.feat-num { font-size: 26px; font-weight: 900; color: #E8C96B; min-width: 56px; text-align: center; }
.feat-label { font-size: 24px; font-weight: 700; color: #FFFFFF; line-height: 1.22; }
.feat-sub { font-size: 18px; font-weight: 500; color: rgba(250,247,240,0.80); margin-top: 2px; }
.feat.audio { border-left-color: #10B981; }
.feat.audio .feat-num { color: #6EE7B7; }

.stage { position: absolute; top: 148px; right: 54px; width: 810px; height: 845px; }
.doc-card {
  position: absolute; background: #FFFFFF; border-radius: 10px; overflow: hidden;
  border: 2px solid rgba(255,255,255,0.95);
  box-shadow: 0 28px 65px rgba(0,0,0,0.52), 0 6px 18px rgba(0,0,0,0.32);
}
.doc-cap {
  position: absolute; left: 0; right: 0; z-index: 2;
  background: #0C2340; color: #FAF7F0;
  font-size: 13px; font-weight: 800; letter-spacing: 0.08em;
  text-transform: uppercase; text-align: center; padding: 7px 10px;
}
.d-cover { width: 390px; height: 522px; left: 4px; top: 56px; transform: rotate(-7.5deg); z-index: 1; }
.d-cover .doc-cap { top: 0; text-align: left; padding-left: 16px; }
.d-cover img { display: block; width: 100%; margin-top: 27px; height: 95%; object-fit: cover; object-position: top center; }
.d-sheet { width: 422px; height: 558px; left: 176px; top: 16px; transform: rotate(1.6deg); z-index: 2; }
.d-sheet .doc-cap { top: 0; background: #1E3A5F; }
.d-sheet img { display: block; width: 100%; margin-top: 27px; height: 95%; object-fit: cover; object-position: top center; }
.d-back { width: 500px; height: 344px; right: 0px; top: 434px; transform: rotate(3.0deg); z-index: 3; }
.d-back .doc-cap { bottom: 0; background: #047857; }
.d-back img { display: block; width: 100%; height: 91.5%; object-fit: contain; object-position: center center; padding: 6px; background: #FFFFFF; }
.sticker {
  position: absolute; left: 10px; bottom: 136px; z-index: 4;
  background: #FAF7F0; color: #0C2340;
  border: 3px solid #D4AF37; border-radius: 14px;
  padding: 16px 24px;
  box-shadow: 0 18px 40px rgba(0,0,0,0.45);
  transform: rotate(-3deg);
}
.sticker-big { font-size: 38px; font-weight: 900; line-height: 1; color: #0C2340; }
.sticker-sm { font-size: 16px; font-weight: 800; letter-spacing: 0.08em; color: #047857; text-transform: uppercase; margin-top: 4px; }

.bottombar {
  position: absolute; bottom: 52px; left: 66px; right: 66px;
  background: rgba(250,247,240,0.97); color: #0C2340;
  border-radius: 12px; padding: 20px 30px;
  display: flex; align-items: center; justify-content: space-between;
  box-shadow: 0 10px 30px rgba(0,0,0,0.35);
}
.bb-item { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 800; color: #0C2340; }
.bb-dot { width: 10px; height: 10px; border-radius: 50%; background: #047857; }
.bb-sep { width: 2px; height: 24px; background: rgba(12,35,64,0.18); }
.bb-tag {
  background: #0C2340; color: #E8C96B; font-size: 17px; font-weight: 800;
  letter-spacing: 0.05em; padding: 8px 18px; border-radius: 8px; text-transform: uppercase;
}
</style></head><body>
  <div class="bg-photo"></div>
  <div class="bg-grad"></div>
  <div class="frame-line"></div>
  <div class="topbar">
    <div class="brand">
      <div class="brand-mark">H</div>
      <div class="brand-text">HISTORYSTEP</div>
    </div>
    <div class="badge-row">
      <div class="pill-board">EDEXCEL 1HI0 &nbsp;·&nbsp; ${cfg.paperLabel}</div>
      ${pillRight}
    </div>
  </div>
  <div class="left">
    <div class="eyebrow">GCSE History &nbsp;·&nbsp; 1-Min Revision Trio</div>
    <div class="title">${cfg.displayTitle}</div>
    <div class="years">${cfg.years}</div>
    <div class="rule"></div>
    <div class="sub-hero">Printable recall booklets + double-sided A5 flashcards synced to British studio audio.</div>
    <div class="features">
      <div class="feat">
        <div class="feat-num">${n}</div>
        <div>
          <div class="feat-label">Blurt Revision Sheets (${packMeta.expectedPages}p Pack)</div>
          <div class="feat-sub">A4 or A3 saddle-stitch · monochrome print-ready</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-num">${backs}</div>
        <div>
          <div class="feat-label">1-to-1 Explained Card Backs (${cardMeta.expectedPages}p)</div>
          <div class="feat-sub">Duplex A5 on A4 · 1 straight cut · flip long edge</div>
        </div>
      </div>
      <div class="feat audio">
        <div class="feat-num">QR</div>
        <div>
          <div class="feat-label">Synced 1-Min Studio Audio &amp; Blurt</div>
          <div class="feat-sub">No login · No cookies · Hide &amp; Blurt mode</div>
        </div>
      </div>
    </div>
  </div>
  <div class="stage">
    <div class="doc-card d-cover">
      <div class="doc-cap">${packMeta.expectedPages}p Recall Pack</div>
      <img src="${packCoverUri}" alt="Pack Cover">
    </div>
    <div class="doc-card d-sheet">
      <div class="doc-cap">Blurt Sheet + Verdict + QR</div>
      <img src="${packSheetUri}" alt="Blurt Sheet">
    </div>
    <div class="doc-card d-back">
      <img src="${cardBackTopUri}" alt="A5 Card Back">
      <div class="doc-cap">Coloured A5 Card Back · 9 Points Explained</div>
    </div>
    <div class="sticker">
      <div class="sticker-big">3-in-1</div>
      <div class="sticker-sm">Pack + Cards + Audio</div>
    </div>
  </div>
  <div class="bottombar">
    <div class="bb-item"><span class="bb-dot"></span>${totalPages} PDF Pages Ready to Print</div>
    <div class="bb-sep"></div>
    <div class="bb-item"><span class="bb-dot"></span>British Studio Voices</div>
    <div class="bb-sep"></div>
    <div class="bb-item"><span class="bb-dot"></span>Board-Neutral Interior</div>
    <div class="bb-tag">Ages 14–16</div>
  </div>
</body></html>`;
}

function renderSplitPreviewHtml({ fontCss, headline, rightTag, leftLabel, leftTag, leftGreen, rightLabel, rightTagPill, rightGreen, leftUri, rightUri, footLeft, footRight }) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
${fontCss}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1600px; height: 1200px; overflow: hidden;
  font-family: 'Inter', sans-serif;
  background: #F4EFE6; color: #0C2340; position: relative;
}
.head {
  background: #0C2340; color: #FAF7F0;
  padding: 26px 52px; display: flex; justify-content: space-between; align-items: center;
  border-bottom: 4px solid #D4AF37; gap: 24px;
}
.head-l { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.head-r { font-size: 17px; font-weight: 800; color: #E8C96B; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
.grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 36px;
  padding: 28px 52px 72px; height: 1106px;
}
.pane { display: flex; flex-direction: column; gap: 12px; min-height: 0; }
.pane-label {
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  font-size: 18px; font-weight: 800; color: #0C2340; text-transform: uppercase; letter-spacing: 0.05em;
}
.pane-tag {
  background: #0C2340; color: #FAF7F0; font-size: 14px; font-weight: 700;
  padding: 5px 13px; border-radius: 6px; white-space: nowrap;
}
.pane-tag.green { background: #047857; }
.img-wrap {
  flex: 1; background: #FFFFFF; border-radius: 10px; overflow: hidden;
  border: 2px solid rgba(12,35,64,0.18);
  box-shadow: 0 14px 32px rgba(12,35,64,0.15);
  display: flex; align-items: center; justify-content: center; padding: 8px;
  min-height: 0;
}
.img-wrap img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
.foot {
  position: absolute; bottom: 0; left: 0; right: 0; height: 54px;
  padding: 0 52px; display: flex; justify-content: space-between; align-items: center;
  font-size: 18px; font-weight: 700; color: #334155;
  border-top: 1px solid rgba(12,35,64,0.15); background: #FAF7F0;
}
</style></head><body>
  <div class="head">
    <div class="head-l">${headline}</div>
    <div class="head-r">${rightTag}</div>
  </div>
  <div class="grid">
    <div class="pane">
      <div class="pane-label"><span>${leftLabel}</span><span class="pane-tag ${leftGreen ? 'green' : ''}">${leftTag}</span></div>
      <div class="img-wrap"><img src="${leftUri}" alt="Left preview"></div>
    </div>
    <div class="pane">
      <div class="pane-label"><span>${rightLabel}</span><span class="pane-tag ${rightGreen ? 'green' : ''}">${rightTagPill}</span></div>
      <div class="img-wrap"><img src="${rightUri}" alt="Right preview"></div>
    </div>
  </div>
  <div class="foot">
    <span>${footLeft}</span>
    <span>${footRight}</span>
  </div>
</body></html>`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const units = args.all ? Object.keys(CATALOGUE) : args.units;
  if (!units.length) {
    console.error('Usage: node scripts/build_tes_listing_kits.mjs --all | --unit=<id> [--out=<dir>] [--previews=<dir>] [--pdf-source=r2|local]');
    process.exit(1);
  }

  const packSrc = fs.readFileSync(path.join(ROOT, 'scripts/generate_rapid_revision_pack.mjs'), 'utf8');
  const cardSrc = fs.readFileSync(path.join(ROOT, 'scripts/generate_rapid_revision_cards.mjs'), 'utf8');
  const packMetas = extractMeta(packSrc, 'UNIT_PACK_META');
  const cardMetas = extractMeta(cardSrc, 'UNIT_CARD_META');
  const rights = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/master_rights_database.json'), 'utf8'));
  const fontCss = buildFontCss();

  fs.mkdirSync(args.outDir, { recursive: true });
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const masterUnits = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });

    for (const unitId of units) {
      const cfg = CATALOGUE[unitId];
      const packMeta = packMetas[unitId];
      const cardMeta = cardMetas[unitId];
      if (!cfg || !packMeta || !cardMeta) throw new Error(`Missing metadata for ${unitId}`);

      // Gate 1: commercial rights
      const rEntry = findRightsEntry(rights, packMeta.coverImage);
      if (!rEntry || rEntry.commercial_use_permitted !== true) {
        throw new Error(`Rights gate failed for ${unitId}: ${packMeta.coverImage} commercial_use_permitted=${rEntry?.commercial_use_permitted}`);
      }

      // Gate 2: preview PNGs exist
      const p1Path = path.join(args.previewsDir, 'pack', `${unitId}_p01.png`);
      const p2Path = path.join(args.previewsDir, 'pack', `${unitId}_p02.png`);
      const p3Path = path.join(args.previewsDir, 'pack', `${unitId}_p03.png`);
      const c3Path = path.join(args.previewsDir, 'cards', `${unitId}_cards_p03.png`);
      const c4Path = path.join(args.previewsDir, 'cards', `${unitId}_cards_p04.png`);
      for (const reqP of [p1Path, p2Path, p3Path, c3Path, c4Path]) {
        if (!fs.existsSync(reqP)) throw new Error(`Missing preview PNG: ${reqP}`);
      }

      const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/rapid_recap', `${unitId}.json`), 'utf8'));
      const n = data.lessons.length;
      const backs = n * 9;

      // Gate 3: TES copy compliance (title <= 100 chars, zero URLs; brand/school leaks enforced by verify_sanitization.cjs)
      if (cfg.tesTitle.length > 100) throw new Error(`Title > 100 chars (${cfg.tesTitle.length}): ${cfg.tesTitle}`);
      const { desc, snippet } = buildDescriptionMarkdown({ unitId, cfg, packMeta, cardMeta, data });
      if (URL_LEAK.test(cfg.tesTitle) || URL_LEAK.test(desc)) {
        throw new Error(`URL leak detected in TES copy for ${unitId}`);
      }

      const unitOutDir = path.join(args.outDir, packMeta.slug);
      fs.mkdirSync(unitOutDir, { recursive: true });

      const packSeoName = `GCSE-History-${cfg.seoSlug}-1Min-Revision-Pack-${packMeta.expectedPages}p-QR-Audio.pdf`;
      const cardsSeoName = `GCSE-History-${cfg.seoSlug}-Duplex-A5-Revision-Cards-${cardMeta.expectedPages}p.pdf`;

      const packPdfBuf = await fetchPdfBuffer(unitId, 'pack', args.pdfSource);
      const cardsPdfBuf = await fetchPdfBuffer(unitId, 'cards', args.pdfSource);
      fs.writeFileSync(path.join(unitOutDir, packSeoName), packPdfBuf);
      fs.writeFileSync(path.join(unitOutDir, cardsSeoName), cardsPdfBuf);

      // Prepare image data URIs with exact footer URL masking
      const bgFile = path.join(ROOT, 'public', packMeta.coverImage.replace(/^\//, ''));
      const bgMime = /\.(png)$/i.test(bgFile) ? 'image/png' : 'image/jpeg';
      const bgBuf = await sharp(bgFile).resize({ width: 1600, withoutEnlargement: true }).toBuffer();
      const bgUri = `data:${bgMime};base64,${bgBuf.toString('base64')}`;

      const packCoverUri = await sanitizePreviewPngDataUri(p1Path, 'pack_p01');
      const packTrackerUri = await sanitizePreviewPngDataUri(p2Path, 'pack_inner');
      const packSheetUri = await sanitizePreviewPngDataUri(p3Path, 'pack_inner');
      const cardFrontUri = await sanitizePreviewPngDataUri(c3Path, 'cards_duplex');
      const cardBackUri = await sanitizePreviewPngDataUri(c4Path, 'cards_duplex');
      const cardBackTopUri = await sanitizePreviewPngDataUri(c4Path, 'cards_top_crop');

      // 1) Cover thumbnail (1600x1200)
      await page.setContent(
        renderCoverHtml({ fontCss, cfg, packMeta, cardMeta, data, bgUri, packCoverUri, packSheetUri, cardBackTopUri }),
        { waitUntil: 'load' },
      );
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(unitOutDir, '01_cover_thumbnail.png'), type: 'png' });

      // 2) Pack custom preview (1600x1200)
      const shortClean = stripWordJoiners(packMeta.shortTitle);
      await page.setContent(
        renderSplitPreviewHtml({
          fontCss,
          headline: `1-Min Revision Pack — ${shortClean}`,
          rightTag: `A4 or A3 Saddle-Stitch · ${packMeta.expectedPages} Pages`,
          leftLabel: 'How to Use & Contents Index',
          leftTag: `${n} Topics + Page Guide`,
          leftGreen: false,
          rightLabel: 'Structured Recall Sheet',
          rightTagPill: 'QR Audio + Verdict',
          rightGreen: true,
          leftUri: packTrackerUri,
          rightUri: packSheetUri,
          footLeft: `${n} Revision Sheets · ${packMeta.expectedPages} Monochrome Pages · Board-Neutral Interior`,
          footRight: 'Free QR British Studio Audio · No Login · Zero Cookies',
        }),
        { waitUntil: 'load' },
      );
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(unitOutDir, '02_preview_pack.png'), type: 'png' });

      // 3) Cards custom preview (1600x1200)
      await page.setContent(
        renderSplitPreviewHtml({
          fontCss,
          headline: `Duplex A5 Revision Cards — ${shortClean}`,
          rightTag: 'Print Duplex · Flip Long Edge · 1 Cut',
          leftLabel: 'Card Front (Active Recall)',
          leftTag: '3 Core Facts + Verdict',
          leftGreen: false,
          rightLabel: 'Card Back (1-to-1 Explained)',
          rightTagPill: 'All 9 Points Unpacked',
          rightGreen: true,
          leftUri: cardFrontUri,
          rightUri: cardBackUri,
          footLeft: `${n} Double-Sided A5 Cards · ${backs} Explained Card Backs · ${cardMeta.expectedPages} A4 Pages`,
          footRight: 'Free QR British Studio Audio · No Login · Zero Cookies',
        }),
        { waitUntil: 'load' },
      );
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(unitOutDir, '03_preview_cards.png'), type: 'png' });

      // 4) listing.md & tes_manifest.json
      const youtubePreviewUrl = YOUTUBE_PREVIEWS[unitId] || null;
      const listingMd = [
        `# ${shortClean} — TES Upload Listing Kit`,
        '',
        '## Title (' + cfg.tesTitle.length + ' / 100 chars)',
        '```',
        cfg.tesTitle,
        '```',
        '',
        '## Google Snippet Check (First 155 chars)',
        `> ${snippet.slice(0, 155)} (${snippet.length} chars)`,
        '',
        '## Licence & Price',
        `- **Mode:** ${cfg.isFree ? 'Share for free' : 'Sell my resource'}`,
        `- **Licence:** ${cfg.licence}`,
        `- **Price:** ${cfg.isFree ? '£0.00 (FREE)' : `£${cfg.priceGbp.toFixed(2)}`}`,
        '',
        ...(youtubePreviewUrl ? [
          '## Video Preview (TES Step 2 "Add a video")',
          `- ${youtubePreviewUrl}`,
          '',
        ] : []),
        '## Categories & Metadata',
        '- **Resource Type:** Assessment and revision',
        '- **Main Age Range:** 14-16',
        '- **Curriculum:** English',
        '- **Curriculum Type:** GCSE',
        '- **Awarding Body:** Edexcel',
        '- **Main Subject:** History',
        `- **Topics:** ${cfg.tesTopics.map((t) => (t.sub ? `${t.top} > ${t.sub}` : t.top)).join('; ')}`,
        '',
        '## Files & Custom Previews',
        `1. \`${packSeoName}\` (${(packPdfBuf.length / 1048576).toFixed(2)} MB) → custom preview: \`02_preview_pack.png\``,
        `2. \`${cardsSeoName}\` (${(cardsPdfBuf.length / 1048576).toFixed(2)} MB) → custom preview: \`03_preview_cards.png\``,
        '3. **Cover Image:** `01_cover_thumbnail.png` (1600×1200, 4:3)',
        '',
        '## Description (Paste as Markdown)',
        '',
        desc,
        '',
        '## Provenance Check',
        `- Cover artwork: \`${packMeta.coverImage}\` (\`commercial_use_permitted: true\`, ${rEntry.rights_status})`,
        '',
      ].join('\n');
      fs.writeFileSync(path.join(unitOutDir, 'listing.md'), listingMd, 'utf8');

      const manifest = {
        unitId,
        slug: packMeta.slug,
        shortTitle: shortClean,
        paperLabel: cfg.paperLabel,
        paperGroup: cfg.paperGroup,
        title: cfg.tesTitle,
        titleLength: cfg.tesTitle.length,
        googleSnippet: snippet,
        descriptionMarkdown: desc,
        resourceType: 'Assessment and revision',
        ageRange: '14-16',
        curriculum: 'English',
        curriculumType: 'GCSE',
        awardingBody: 'Edexcel',
        mainSubject: 'History',
        topics: cfg.tesTopics,
        isFree: cfg.isFree,
        priceGbp: cfg.priceGbp,
        licence: cfg.licence,
        youtubePreviewUrl,
        coverImage: '01_cover_thumbnail.png',
        files: [
          { seoFilename: packSeoName, bytes: packPdfBuf.length, pages: packMeta.expectedPages, previewImage: '02_preview_pack.png' },
          { seoFilename: cardsSeoName, bytes: cardsPdfBuf.length, pages: cardMeta.expectedPages, previewImage: '03_preview_cards.png' },
        ],
        stats: { cards: n, cardBacks: backs, packPages: packMeta.expectedPages, cardPages: cardMeta.expectedPages, totalPages: packMeta.expectedPages + cardMeta.expectedPages },
        provenance: { coverAsset: packMeta.coverImage, commercial_use_permitted: true, rights_status: rEntry.rights_status },
      };
      fs.writeFileSync(path.join(unitOutDir, 'tes_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
      masterUnits.push(manifest);
      console.log(`✅ Built [${unitId}] -> ${unitOutDir} (${cfg.isFree ? 'FREE' : `£${cfg.priceGbp.toFixed(2)}`}, title=${cfg.tesTitle.length}c, pack=${(packPdfBuf.length / 1048576).toFixed(2)}MB, cards=${(cardsPdfBuf.length / 1048576).toFixed(2)}MB)`);
    }

    // Build dedicated FREE Cold War KT 1 Taster kit when requested (--taster or --all)
    if (args.taster || args.all) {
      await buildColdWarKt1Taster({ page, fontCss, args, packMeta: packMetas.gcse_cold_war, rights });
    }
  } finally {
    await browser.close();
  }

  // Write/update master manifests & sync YouTube URLs on existing Drive manifests
  if (args.all || args.updateMaster) {
    // Load all 15 unit manifests from Drive (preserving unchanged units when --unit was used)
    const allUnitManifests = [];
    for (const [uid, pm] of Object.entries(packMetas)) {
      const uDir = path.join(args.outDir, pm.slug);
      const mPath = path.join(uDir, 'tes_manifest.json');
      if (!fs.existsSync(mPath)) continue;
      const m = JSON.parse(fs.readFileSync(mPath, 'utf8'));
      const ytUrl = YOUTUBE_PREVIEWS[uid] || null;
      if (ytUrl && m.youtubePreviewUrl !== ytUrl) {
        m.youtubePreviewUrl = ytUrl;
        fs.writeFileSync(mPath, JSON.stringify(m, null, 2), 'utf8');
        const lPath = path.join(uDir, 'listing.md');
        if (fs.existsSync(lPath)) {
          let md = fs.readFileSync(lPath, 'utf8');
          if (!md.includes('## Video Preview')) {
            md = md.replace(
              '## Categories & Metadata',
              `## Video Preview (TES Step 2 "Add a video")\n- ${ytUrl}\n\n## Categories & Metadata`,
            );
            fs.writeFileSync(lPath, md, 'utf8');
          }
        }
      }
      allUnitManifests.push(m);
    }

    const tasterManifestPath = path.join(args.outDir, 'cold-war-kt1-free-taster', 'tes_manifest.json');
    const tasterManifest = fs.existsSync(tasterManifestPath)
      ? JSON.parse(fs.readFileSync(tasterManifestPath, 'utf8'))
      : null;

    const unitMap = Object.fromEntries(allUnitManifests.map((u) => [u.unitId, u]));
    const enrichedBundles = BUNDLES.map((b) => {
      const listValue = Number(b.units.reduce((acc, uid) => acc + (unitMap[uid]?.priceGbp || 0), 0).toFixed(2));
      const savingPct = listValue > 0 ? Math.round(((listValue - b.priceGbp) / listValue) * 100) : 0;
      const cardsTotal = b.units.reduce((acc, uid) => acc + (unitMap[uid]?.stats.cards || 0), 0);
      const backsTotal = b.units.reduce((acc, uid) => acc + (unitMap[uid]?.stats.cardBacks || 0), 0);
      const pagesTotal = b.units.reduce((acc, uid) => acc + (unitMap[uid]?.stats.totalPages || 0), 0);
      return {
        ...b,
        itemCount: b.units.length,
        listValueGbp: listValue,
        savingPct,
        estBronzeNetGbp: Number((b.priceGbp * 0.5).toFixed(2)),
        stats: { cards: cardsTotal, cardBacks: backsTotal, totalPages: pagesTotal },
        unitTitles: b.units.map((uid) => unitMap[uid]?.title || uid),
      };
    });

    const masterJson = {
      generatedAt: new Date().toISOString(),
      pdfSource: args.pdfSource,
      totals: {
        paidUnits: allUnitManifests.filter((u) => !u.isFree).length,
        freeTasters: tasterManifest ? 1 : 0,
        units: allUnitManifests.length,
        cards: allUnitManifests.reduce((a, b) => a + b.stats.cards, 0),
        cardBacks: allUnitManifests.reduce((a, b) => a + b.stats.cardBacks, 0),
        totalPages: allUnitManifests.reduce((a, b) => a + b.stats.totalPages, 0),
        totalListValueGbp: Number(allUnitManifests.reduce((a, b) => a + b.priceGbp, 0).toFixed(2)),
      },
      freeTaster: tasterManifest,
      units: allUnitManifests,
      bundles: enrichedBundles,
    };
    fs.writeFileSync(path.join(args.outDir, 'CATALOGUE_MASTER_MANIFEST.json'), JSON.stringify(masterJson, null, 2), 'utf8');

    const bundleMd = [
      '# HistoryStep — TES Native Bundles Setup Guide',
      '',
      '> Create these 5 native TES bundles inside **Resource Management → Create a bundle** *after* publishing the 15 paid individual unit listings. All 15 full units are paid (>= £3.50); the standalone **Cold War KT 1 Free Taster** sits outside bundles as a free lead magnet. All bundles satisfy TES’s `2–20` resource cap and `>= 2` paid-item requirement.',
      '',
      '---',
      '',
      ...enrichedBundles.map((b, i) => [
        `## ${i + 1}. ${b.title}`,
        `- **Bundle Price:** **£${b.priceGbp.toFixed(2)}** *(Individual list value: £${b.listValueGbp.toFixed(2)} · Save ${b.savingPct}% · Est. Bronze 60% ex-VAT net: £${b.estBronzeNetGbp.toFixed(2)})*`,
        `- **Items:** ${b.itemCount} listings (${b.stats.cards} cards · ${b.stats.cardBacks} card backs · ${b.stats.totalPages} PDF pages)`,
        `- **Included Listings:**`,
        ...b.units.map((uid) => `  - ${unitMap[uid].shortTitle} (${unitMap[uid].isFree ? 'FREE' : `£${unitMap[uid].priceGbp.toFixed(2)}`})`),
        `- **Copy-Ready Description:**`,
        `  > ${b.summary}`,
        `  > Every pack and A5 flashcard includes a scannable QR code opening free, no-login, zero-cookie British studio audio recaps and Hide & Blurt mode. Board-neutral interiors suitable for Edexcel 1HI0, AQA 8145, OCR, Eduqas & iGCSE.`,
        '',
      ].join('\n')),
    ].join('\n');
    fs.writeFileSync(path.join(args.outDir, 'BUNDLES_GUIDE.md'), bundleMd, 'utf8');
    console.log(`📦 Master manifests synced to ${args.outDir} (${allUnitManifests.length} paid units, list £${masterJson.totals.totalListValueGbp.toFixed(2)}, freeTaster=${Boolean(tasterManifest)})`);
  }
}

function buildTasterFrontPagesHtml({ fontCss, kind, coverUri }) {
  const isPack = kind === 'pack';
  const badgeTop = isPack ? 'FREE KT 1 TASTER · 1-MIN REVISION PACK' : 'FREE KT 1 TASTER · DOUBLE-SIDED A5 CARDS';
  const subtitle = isPack
    ? '4 recall blurt sheets, Key Facts & Why It Mattered, Verdict unpackers & QR studio audio — Pages 1–8.'
    : '4 double-sided A5 flashcards (36 explained card backs) & QR studio audio — 1 straight horizontal cut.';
  const stat1 = isPack ? ['4', 'REVISION SHEETS'] : ['4 Cards', 'DOUBLE-SIDED A5'];
  const stat2 = isPack ? ['8 Pages', 'A3 SADDLE-STITCH'] : ['6 Pages', 'A4 DUPLEX DECK'];
  const stat3 = isPack ? ['QR Audio', 'ON EVERY SHEET'] : ['1 Cut', 'FLIP ON LONG EDGE'];
  const p2Title = isPack ? 'HOW TO USE & KT 1 CONTENTS' : 'PRINT GUIDE & KT 1 CARD INDEX';
  const p2FootLeft = isPack ? '1-Min Revision Pack (KT 1 Free Taster) · Page 2 of 8' : 'A5 Revision Cards (KT 1 Free Taster) · Page 2 of 6';

  const ktRows = [
    ['KT 1.1', 'Why Did Wartime Summits Split Allies?', isPack ? 'p.3' : 'Card 1 · p.3–4'],
    ['KT 1.2', 'How Did 1946–48 Divide Europe?', isPack ? 'p.4' : 'Card 2 · p.3–4'],
    ['KT 1.3', 'How Did Berlin Lock Two Blocs?', isPack ? 'p.5' : 'Card 3 · p.5–6'],
    ['KT 1.4', 'Why Did Hungary’s 1956 Rising Fail?', isPack ? 'p.6' : 'Card 4 · p.5–6'],
  ];

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
${fontCss}
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Inter', sans-serif; color: #0f172a; background: #ffffff; }
.page { width: 210mm; height: 297mm; position: relative; page-break-after: always; display: flex; flex-direction: column; overflow: hidden; }
.page:last-child { page-break-after: auto; }
.cv-bar {
  background: #0C2340; color: #ffffff; padding: 5.5mm 10mm;
  display: flex; justify-content: space-between; align-items: center;
  font-size: 8.5pt; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase;
}
.cv-bar .tag { background: #047857; color: #ffffff; padding: 1.2mm 3mm; border-radius: 99px; font-size: 7.4pt; letter-spacing: 0.08em; }
.cv-body { flex: 1; padding: 10mm 11mm 8mm; display: flex; flex-direction: column; gap: 6mm; }
.cv-kicker { font-size: 8.2pt; font-weight: 800; letter-spacing: 0.1em; color: #047857; text-transform: uppercase; }
.cv-h1 { font-family: 'Lora', serif; font-size: 27pt; font-weight: 700; line-height: 1.1; color: #0C2340; }
.cv-sub { font-size: 10pt; line-height: 1.45; color: #334155; }
.cv-img-box {
  border: 0.8pt solid #cbd5e1; border-radius: 2.5mm; padding: 3mm;
  background: #f8fafc; display: flex; flex-direction: column; align-items: center; gap: 2mm;
}
.cv-img-box img { width: 100%; height: 108mm; object-fit: cover; border-radius: 1.5mm; }
.cv-cap { font-family: 'Lora', serif; font-style: italic; font-size: 7.8pt; color: #475569; text-align: center; }
.cv-kt {
  border: 1pt solid #0f172a; border-radius: 2mm; padding: 4mm 5mm; background: #ffffff;
}
.cv-kt-k { font-size: 7.2pt; font-weight: 800; color: #047857; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 1.5mm; }
.cv-kt-t { font-family: 'Lora', serif; font-size: 13pt; font-weight: 700; color: #0C2340; }
.cv-kt-s { font-size: 8.5pt; color: #475569; margin-top: 1.2mm; }
.cv-stats {
  display: grid; grid-template-columns: repeat(3, 1fr);
  border: 1pt solid #0f172a; border-radius: 2mm; overflow: hidden;
}
.cv-stat { padding: 3.5mm; text-align: center; border-right: 0.8pt solid #cbd5e1; }
.cv-stat:last-child { border-right: none; }
.cv-stat-n { font-family: 'Lora', serif; font-size: 14pt; font-weight: 700; color: #0C2340; }
.cv-stat-l { font-size: 7pt; font-weight: 800; letter-spacing: 0.07em; color: #475569; margin-top: 1mm; }
.cv-fields { display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 6mm; margin-top: auto; padding-top: 2mm; font-size: 8.5pt; font-weight: 700; color: #0f172a; }
.cv-field { border-bottom: 0.8pt solid #0f172a; padding-bottom: 1.5mm; }
.cv-foot {
  border-top: 1.2pt solid #0C2340; padding: 4.5mm 11mm;
  display: flex; justify-content: space-between; align-items: center;
  font-size: 8pt; color: #334155;
}
.cv-foot strong { color: #0C2340; }
.cv-ed { border: 0.9pt solid #0f172a; border-radius: 1.5mm; padding: 1.4mm 3mm; font-size: 7.4pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; }

/* Page 2 */
.p2-head {
  background: #0C2340; color: #ffffff; padding: 4.5mm 11mm;
  display: flex; justify-content: space-between; align-items: center;
  font-size: 8pt; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
}
.p2-body { flex: 1; padding: 10mm 11mm 8mm; display: flex; flex-direction: column; gap: 7mm; }
.how-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
.how-box { border: 1pt solid #0f172a; border-radius: 2mm; padding: 3.5mm 4mm; }
.how-n { font-size: 13pt; font-weight: 900; color: #0C2340; margin-bottom: 1mm; }
.how-t { font-size: 8.8pt; font-weight: 800; color: #0f172a; margin-bottom: 1.2mm; }
.how-p { font-size: 7.9pt; line-height: 1.4; color: #334155; }
.tbl { width: 100%; border-collapse: collapse; margin-top: 2mm; }
.tbl th { border-bottom: 1.4pt solid #0f172a; padding: 2.5mm 2mm; text-align: left; font-size: 7.4pt; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; }
.tbl th:last-child, .tbl td:last-child { text-align: right; }
.tbl td { border-bottom: 0.7pt solid #cbd5e1; padding: 4.5mm 2mm; font-size: 9.8pt; }
.tbl td.k { font-weight: 800; width: 18mm; color: #0C2340; }
.upsell {
  margin-top: auto; border: 1.2pt solid #0C2340; border-left: 5pt solid #047857;
  background: #f8fafc; border-radius: 2mm; padding: 5mm 6mm;
}
.upsell-h { font-family: 'Lora', serif; font-size: 12pt; font-weight: 700; color: #0C2340; margin-bottom: 1.8mm; }
.upsell-p { font-size: 8.6pt; line-height: 1.48; color: #334155; }
.p2-foot {
  border-top: 0.8pt solid #0f172a; margin: 0 11mm 7mm; padding-top: 2mm;
  display: flex; justify-content: space-between; font-size: 7.2pt; font-weight: 600; color: #334155;
}
</style></head><body>
  <div class="page">
    <div class="cv-bar"><span>HISTORYSTEP</span><span class="tag">${badgeTop}</span></div>
    <div class="cv-body">
      <div class="cv-kicker">GCSE History · Free Classroom Sample (KT 1 Only)</div>
      <div class="cv-h1">Origins of the Cold War,<br>1941–58</div>
      <div class="cv-sub">${subtitle}</div>
      <div class="cv-img-box">
        <img src="${coverUri}" alt="Cold War Cover">
        <div class="cv-cap">A crane lifts a slab from the Berlin Wall beside the Brandenburg Gate, 21 December 1989 (US Air Force, Public Domain)</div>
      </div>
      <div class="cv-kt">
        <div class="cv-kt-k">Included Inside This Free Taster</div>
        <div class="cv-kt-t">KT 1: Origins of the Cold War, 1941–58 (4 ${isPack ? 'Revision Sheets' : 'Duplex A5 Cards'})</div>
        <div class="cv-kt-s">Try KT 1 free with your class — including scannable QR codes linking to free, no-login British studio audio &amp; Hide &amp; Blurt mode.</div>
      </div>
      <div class="cv-stats">
        <div class="cv-stat"><div class="cv-stat-n">${stat1[0]}</div><div class="cv-stat-l">${stat1[1]}</div></div>
        <div class="cv-stat"><div class="cv-stat-n">${stat2[0]}</div><div class="cv-stat-l">${stat2[1]}</div></div>
        <div class="cv-stat"><div class="cv-stat-n">${stat3[0]}</div><div class="cv-stat-l">${stat3[1]}</div></div>
      </div>
      <div class="cv-fields">
        <div class="cv-field">Name</div>
        <div class="cv-field">Class</div>
        <div class="cv-field">Teacher</div>
      </div>
    </div>
    <div class="cv-foot">
      <div><strong>Issued by The History Department</strong><br>Free KT 1 classroom sample · CC BY-ND 4.0 (NoDerivatives)</div>
      <div class="cv-ed">${isPack ? 'A4 / A3 EDITION' : 'A5 CUT DECK'}</div>
    </div>
  </div>
  <div class="page">
    <div class="p2-head"><span>HISTORYSTEP · ${p2Title}</span><span>Origins of the Cold War, 1941–58</span></div>
    <div class="p2-body">
      <div class="how-grid">
        <div class="how-box">
          <div class="how-n">1</div>
          <div class="how-t">${isPack ? 'Blurt from memory' : 'Print duplex & cut'}</div>
          <div class="how-p">${isPack ? 'Turn Hide & Blurt ON (or pause the audio). Jot 3 core facts and explain why each mattered before checking.' : 'Print A4 double-sided, Flip on Long Edge. Slice once along the dashed cut guide to get 4 crisp A5 cards.'}</div>
        </div>
        <div class="how-box">
          <div class="how-n">2</div>
          <div class="how-t">${isPack ? 'Green-pen check' : 'Test from the Front'}</div>
          <div class="how-p">${isPack ? 'Scan each sheet QR code to open the exact 1-Min Recap audio. Reveal each side and fix gaps in green.' : 'Read the enquiry question and recall all 3 core facts + your verdict aloud before flipping the card over.'}</div>
        </div>
        <div class="how-box">
          <div class="how-n">3</div>
          <div class="how-t">${isPack ? 'Verdict & 2 clues' : 'Check all 9 points'}</div>
          <div class="how-p">${isPack ? 'Pick your strongest verdict, write one Or argue line, then unpack 2 Going Deeper clues on screen.' : 'Flip to the colour-coded Back to verify every bolded anchor fact and causal link 1-to-1 — zero waffle.'}</div>
        </div>
      </div>
      <div>
        <div style="font-size:8pt;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#0C2340;margin-bottom:2mm;">Contents — Key Topic 1 (4 of 12 Cold War Topics)</div>
        <table class="tbl">
          <thead><tr><th>Topic</th><th>Revision Question</th><th>Page</th></tr></thead>
          <tbody>
            ${ktRows.map(([k, q, p]) => `<tr><td class="k">${k}</td><td>${q}</td><td><strong>${p}</strong></td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="upsell">
        <div class="upsell-h">Enjoyed This Free KT 1 Sample?</div>
        <div class="upsell-p">
          The <strong>complete Cold War 1-Min Revision Trio</strong> in the <strong>HistoryStep TES shop</strong> adds <strong>KT 2 (Cold War Crises, 1958–70)</strong> and <strong>KT 3 (End of the Cold War, 1970–91)</strong> — giving you all <strong>12 recall sheets, 12 duplex A5 cards, 108 explained card backs, and 30 printable pages</strong>.<br><br>
          Paper 1, Paper 2, Paper 3, and the <strong>Complete 15-Unit GCSE Bundle (251 cards / 2,259 card backs)</strong> are also available in the HistoryStep TES shop.
        </div>
      </div>
    </div>
    <div class="p2-foot"><span>The History Department</span><span>${p2FootLeft}</span></div>
  </div>
</body></html>`;
}

async function buildColdWarKt1Taster({ page, fontCss, args, packMeta, rights }) {
  const rEntry = findRightsEntry(rights, packMeta.coverImage);
  if (!rEntry || rEntry.commercial_use_permitted !== true) {
    throw new Error('KT 1 Taster cover rights check failed');
  }
  const tasterOutDir = path.join(args.outDir, 'cold-war-kt1-free-taster');
  fs.mkdirSync(tasterOutDir, { recursive: true });

  // Fetch live R2 full Cold War PDFs
  const fullPackBuf = await fetchPdfBuffer('gcse_cold_war', 'pack', args.pdfSource);
  const fullCardsBuf = await fetchPdfBuffer('gcse_cold_war', 'cards', args.pdfSource);

  const bgFile = path.join(ROOT, 'public', packMeta.coverImage.replace(/^\//, ''));
  const bgBuf = await sharp(bgFile).resize({ width: 1600, withoutEnlargement: true }).toBuffer();
  const bgUri = `data:image/jpeg;base64,${bgBuf.toString('base64')}`;

  // Render clean 2-page KT 1 Taster front covers (no URLs!) & screenshot Page 1/2 PNGs for previews
  const tmpCoverScreenshots = {};
  const frontPdfBuffers = {};
  for (const kind of ['pack', 'cards']) {
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.setContent(buildTasterFrontPagesHtml({ fontCss, kind, coverUri: bgUri }), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const pagesEls = await page.$$('.page');
    tmpCoverScreenshots[`${kind}_p1`] = `data:image/png;base64,${(await pagesEls[0].screenshot({ type: 'png' })).toString('base64')}`;
    tmpCoverScreenshots[`${kind}_p2`] = `data:image/png;base64,${(await pagesEls[1].screenshot({ type: 'png' })).toString('base64')}`;
    frontPdfBuffers[kind] = Buffer.from(await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    }));
  }

  // Merge: [Taster p1-2] + verbatim live R2 KT 1 pages
  const packFrontDoc = await PDFDocument.load(frontPdfBuffers.pack);
  const fullPackDoc = await PDFDocument.load(fullPackBuf);
  const tasterPackDoc = await PDFDocument.create();
  tasterPackDoc.setTitle('HistoryStep — Cold War KT 1 Free Taster (1-Min Revision Pack, 8p)');
  for (const pg of await tasterPackDoc.copyPages(packFrontDoc, [0, 1])) tasterPackDoc.addPage(pg);
  // Verbatim KT 1.1..1.4 (idx 2..5) + Re-Test List (idx 14) + Back Cover (idx 15) = 8 pages total
  for (const pg of await tasterPackDoc.copyPages(fullPackDoc, [2, 3, 4, 5, 14, 15])) tasterPackDoc.addPage(pg);
  const tasterPackBytes = Buffer.from(await tasterPackDoc.save());

  const cardsFrontDoc = await PDFDocument.load(frontPdfBuffers.cards);
  const fullCardsDoc = await PDFDocument.load(fullCardsBuf);
  const tasterCardsDoc = await PDFDocument.create();
  tasterCardsDoc.setTitle('HistoryStep — Cold War KT 1 Free Taster (Duplex A5 Cards, 6p)');
  for (const pg of await tasterCardsDoc.copyPages(cardsFrontDoc, [0, 1])) tasterCardsDoc.addPage(pg);
  // Verbatim KT 1.1/1.2 Front+Back (idx 2,3) + KT 1.3/1.4 Front+Back (idx 4,5) = 6 pages total
  for (const pg of await tasterCardsDoc.copyPages(fullCardsDoc, [2, 3, 4, 5])) tasterCardsDoc.addPage(pg);
  const tasterCardsBytes = Buffer.from(await tasterCardsDoc.save());

  const packSeoName = 'GCSE-History-Cold-War-KT1-Free-Taster-1Min-Revision-Pack-8p-QR-Audio.pdf';
  const cardsSeoName = 'GCSE-History-Cold-War-KT1-Free-Taster-Duplex-A5-Revision-Cards-6p.pdf';
  fs.writeFileSync(path.join(tasterOutDir, packSeoName), tasterPackBytes);
  fs.writeFileSync(path.join(tasterOutDir, cardsSeoName), tasterCardsBytes);

  // Render TES 1600x1200 cover & preview collages
  await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 1 });
  const p3Path = path.join(args.previewsDir, 'pack', 'gcse_cold_war_p03.png');
  const c3Path = path.join(args.previewsDir, 'cards', 'gcse_cold_war_cards_p03.png');
  const c4Path = path.join(args.previewsDir, 'cards', 'gcse_cold_war_cards_p04.png');
  const packSheetUri = await sanitizePreviewPngDataUri(p3Path, 'pack_inner');
  const cardFrontUri = await sanitizePreviewPngDataUri(c3Path, 'cards_duplex');
  const cardBackUri = await sanitizePreviewPngDataUri(c4Path, 'cards_duplex');
  const cardBackTopUri = await sanitizePreviewPngDataUri(c4Path, 'cards_top_crop');

  const tasterCfg = {
    displayTitle: 'Origins of the<br>Cold War',
    years: '1941–1958 · Free KT 1 Taster',
    paperLabel: 'PAPER 2 (P4)',
    isFree: true,
    titleSizePx: 62,
  };
  await page.setContent(
    renderCoverHtml({
      fontCss,
      cfg: tasterCfg,
      packMeta: { expectedPages: 8, accentHex: packMeta.accentHex },
      cardMeta: { expectedPages: 6 },
      data: { lessons: new Array(4).fill({}) },
      bgUri,
      packCoverUri: tmpCoverScreenshots.pack_p1,
      packSheetUri,
      cardBackTopUri,
    }).replace('FREE SAMPLE TRIO', 'FREE KT 1 TASTER').replace('GCSE History &nbsp;·&nbsp; 1-Min Revision Trio', 'Try Our Revision Trio Free &nbsp;·&nbsp; Key Topic 1'),
    { waitUntil: 'load' },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(tasterOutDir, '01_cover_thumbnail.png'), type: 'png' });

  await page.setContent(
    renderSplitPreviewHtml({
      fontCss,
      headline: 'Free KT 1 Taster — Cold War Revision Pack (8p)',
      rightTag: '4 Blurt Sheets · Origins 1941–58',
      leftLabel: 'How to Use & KT 1 Contents',
      leftTag: '4 Topics + Page Guide',
      leftGreen: false,
      rightLabel: 'Structured Recall Sheet',
      rightTagPill: 'QR Audio + Verdict',
      rightGreen: true,
      leftUri: tmpCoverScreenshots.pack_p2,
      rightUri: packSheetUri,
      footLeft: '4 KT 1 Revision Sheets · 8 Monochrome Pages · Free Classroom Sample',
      footRight: 'Free QR British Studio Audio · No Login · Zero Cookies',
    }),
    { waitUntil: 'load' },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(tasterOutDir, '02_preview_pack.png'), type: 'png' });

  await page.setContent(
    renderSplitPreviewHtml({
      fontCss,
      headline: 'Free KT 1 Taster — Duplex A5 Revision Cards (6p)',
      rightTag: 'Print Duplex · Flip Long Edge · 1 Cut',
      leftLabel: 'Card Front (Active Recall)',
      leftTag: '3 Core Facts + Verdict',
      leftGreen: false,
      rightLabel: 'Card Back (1-to-1 Explained)',
      rightTagPill: 'All 9 Points Unpacked',
      rightGreen: true,
      leftUri: cardFrontUri,
      rightUri: cardBackUri,
      footLeft: '4 Double-Sided A5 Cards · 36 Explained Card Backs · 6 A4 Pages',
      footRight: 'Free QR British Studio Audio · No Login · Zero Cookies',
    }),
    { waitUntil: 'load' },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(tasterOutDir, '03_preview_cards.png'), type: 'png' });

  const tesTitle = 'FREE GCSE History Cold War KT1 Taster (1941–58) | Revision Pack, A5 Cards & Audio';
  const snippet = 'Free GCSE History Cold War KT1 (1941–58) taster: 4 recall blurt sheets (8p), 4 duplex A5 flashcards (36 explained backs, 6p) & free QR studio audio.';
  const desc = [
    snippet,
    '',
    '**FREE KEY TOPIC 1 TASTER (CC BY-ND 4.0)** — Trial the HistoryStep 1-Min Revision Trio format with your classes before choosing the full 12-card Cold War Trio or Paper 2 / Complete 15-Unit GCSE bundles in our Tes shop.',
    '',
    '### What Is Included (2 Print-Ready PDFs · 14 Pages Total)',
    '- **1-Min Revision Pack — KT 1 Taster (8 pages, A4 or A3 saddle-stitch):** Taster cover, How-to-Use & KT 1 index, **4 monochrome recall sheets** (*KEY FACTS*, *WHY IT MATTERED*, *MY VERDICT*, *GOING DEEPER — Pick 2 to Unpack*), Re-Test List, and Back Cover.',
    '- **Double-Sided A5 Revision Cards — KT 1 Taster (6 A4 pages · 4 duplex cards):** Print double-sided (Flip on Long Edge) with **1 straight horizontal cut** per sheet. **Front:** monochrome active recall (3 core facts + verdict + *Or argue* counter). **Back:** colour-coded 1-to-1 card explaining **all 36 KT 1 points**.',
    '',
    '### Key Topic 1 Lessons Included',
    '- **KT 1.1:** Why Did Wartime Summits Split Allies? (Tehran, Yalta, Potsdam)',
    '- **KT 1.2:** How Did 1946–48 Divide Europe? (Telegrams, Truman Doctrine, Marshall Plan, Cominform)',
    '- **KT 1.3:** How Did Berlin Lock Two Blocs? (Berlin Blockade, Airlift, NATO, Warsaw Pact)',
    '- **KT 1.4:** Why Did Hungary’s 1956 Rising Fail?',
    '',
    '### Free QR Studio Audio & Hide & Blurt Mode',
    'Every sheet and flashcard includes a scannable QR code opening a **free, no-login, zero-cookie** interactive player with **two-voice British studio audio** and **Hide & Blurt** mode (*Cued* and *Full Blank*).',
    '',
    '### Want KT 2 (Crises) & KT 3 (End of Cold War)?',
    'Upgrade to the full **Superpower Relations & the Cold War (1941–91) 1-Min Revision Trio** (£3.50) in the HistoryStep Tes shop for all **12 recall sheets, 12 duplex A5 cards, 108 explained backs, and 30 pages** — or save 50% with the Complete 15-Unit GCSE Mega-Bundle.',
    '',
    '### Keywords',
    'FREE GCSE History, Cold War, Origins of the Cold War, Yalta, Potsdam, Berlin Airlift, Hungary 1956, Edexcel P4, Active Recall, Blurt Revision, Flashcards, Audio Revision.',
    '',
    '*Published independently by HistoryStep ("The History Department"). All archival cover artwork is verified public domain / commercial-cleared.*',
  ].join('\n');

  if (tesTitle.length > 100) throw new Error(`Taster title > 100 chars: ${tesTitle.length}`);
  if (URL_LEAK.test(tesTitle) || URL_LEAK.test(desc)) throw new Error('URL leak in KT 1 taster copy!');

  const ytUrl = YOUTUBE_PREVIEWS.gcse_cold_war;
  const manifest = {
    unitId: 'gcse_cold_war_kt1_taster',
    slug: 'cold-war-kt1-free-taster',
    shortTitle: 'Cold War KT 1 Free Taster (1941–58)',
    paperLabel: 'PAPER 2 (P4)',
    title: tesTitle,
    titleLength: tesTitle.length,
    googleSnippet: snippet,
    descriptionMarkdown: desc,
    resourceType: 'Assessment and revision',
    ageRange: '14-16',
    curriculum: 'English',
    curriculumType: 'GCSE',
    awardingBody: 'Edexcel',
    mainSubject: 'History',
    topics: [
      { top: 'Contemporary history (1901 – Present Day)', sub: 'Cold War' },
      { top: 'Historical skills and investigation', sub: null },
    ],
    isFree: true,
    priceGbp: 0,
    licence: 'CC BY-ND 4.0 (NoDerivatives)',
    youtubePreviewUrl: ytUrl,
    coverImage: '01_cover_thumbnail.png',
    files: [
      { seoFilename: packSeoName, bytes: tasterPackBytes.length, pages: 8, previewImage: '02_preview_pack.png' },
      { seoFilename: cardsSeoName, bytes: tasterCardsBytes.length, pages: 6, previewImage: '03_preview_cards.png' },
    ],
    stats: { cards: 4, cardBacks: 36, packPages: 8, cardPages: 6, totalPages: 14 },
  };
  fs.writeFileSync(path.join(tasterOutDir, 'tes_manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

  const listingMd = [
    '# Cold War KT 1 Free Taster — TES Upload Listing Kit',
    '',
    `## Title (${tesTitle.length} / 100 chars)`,
    '```',
    tesTitle,
    '```',
    '',
    `## Google Snippet Check (First 155 chars)`,
    `> ${snippet.slice(0, 155)} (${snippet.length} chars)`,
    '',
    '## Licence & Price',
    '- **Mode:** Share for free',
    '- **Licence:** CC BY-ND 4.0 (NoDerivatives)',
    '- **Price:** £0.00 (FREE)',
    '',
    '## Video Preview (TES Step 2 "Add a video")',
    `- ${ytUrl}`,
    '',
    '## Files & Custom Previews',
    `1. \`${packSeoName}\` (${(tasterPackBytes.length / 1048576).toFixed(2)} MB, 8p) → custom preview: \`02_preview_pack.png\``,
    `2. \`${cardsSeoName}\` (${(tasterCardsBytes.length / 1048576).toFixed(2)} MB, 6p) → custom preview: \`03_preview_cards.png\``,
    '3. **Cover Image:** `01_cover_thumbnail.png` (1600×1200, 4:3)',
    '',
    '## Description (Paste as Markdown)',
    '',
    desc,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(tasterOutDir, 'listing.md'), listingMd, 'utf8');
  console.log(`✅ Built [cold-war-kt1-free-taster] -> ${tasterOutDir} (FREE, 8p+6p, title=${tesTitle.length}c)`);
}

main().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
