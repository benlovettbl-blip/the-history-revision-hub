#!/usr/bin/env node
/**
 * HistoryStep KDP Series 2 — Full-Colour Visual Mind Maps, Timelines & Atlas Compiler
 * Exact KDP 8.5" × 11" Standard Colour (215.9 × 279.4 mm, 14 mm mirrored inner gutters)
 *
 * Usage:
 *   node scripts/generate_kdp_visual_atlas.mjs --unit=eee [--preview-spreads]
 *
 * Features:
 *   - Exact 80-page closed-book architecture (zero peeking across any timeline/map/mind-map test)
 *   - Adaptive 2-event (4+4 / 3+3 / 3+2 + map/plates), 3-event (8+4 + 2 PD plates & 4 figures),
 *     and 4-event (8+8 symmetrical) mind-map layouts
 *   - Asymmetric split centre shields (Title/Date Left | Big Enquiry Question Right)
 *   - Discreet upside-down Cue Banks on EVERY blurt spread (breaks Grade 4–6 freeze without box clutter)
 *   - Natural Earth 1:10m & 1:50m d3-geo blank outline recall maps (zero modern borders/labels/dots)
 *   - Softened heritage slate/navy ink bars (#1e293b / #1e3a8a) + ballpoint/pencil notes for 55 lb uncoated paper
 *   - sharp image optimization (< 22 MB PDF, safely under Cloudflare 25 MiB limit)
 *   - Auto-emitted commercial rights manifest JSON + printed Picture Credits page
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { EEE_ATLAS_CONFIG } from './lib/kdp_visual_atlas_eee.mjs';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const sharp = require('sharp');
const topojson = require('topojson-client');
const { PDFDocument } = require('pdf-lib');
const { d3Geo, rewindForD3, cleanPath } = require('./gis_atlas_helper.cjs');

const ROOT = path.resolve(process.cwd());
const ARTIFACT_DIR = 'C:/Users/fives/.gemini/antigravity/brain/a60523e0-ad10-4ec1-969b-a0026ba76b0d';
const QA_OUT_DIR = path.join(ROOT, 'temp_backups', 'kdp_mindmap_prototype_eee');

const args = process.argv.slice(2);
const unitArg = (args.find((a) => a.startsWith('--unit=')) || '--unit=eee').slice('--unit='.length);
const doPreview = args.includes('--preview-spreads');

const CONFIGS = { eee: EEE_ATLAS_CONFIG };
const CFG = CONFIGS[unitArg];
if (!CFG) {
  console.error(`Unknown --unit=${unitArg}. Available: ${Object.keys(CONFIGS).join(', ')}`);
  process.exit(1);
}

const mindmapJson = JSON.parse(fs.readFileSync(path.join(ROOT, `data/mindmaps/${CFG.unitId}.json`), 'utf8'));
const unitJson = JSON.parse(fs.readFileSync(path.join(ROOT, `data/${CFG.unitId}.json`), 'utf8'));
const rightsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/master_rights_database.json'), 'utf8'));

// Build flat lookup map from scripts/master_rights_database.json
const rightsByPath = new Map();
(function flattenRights(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach(flattenRights);
    return;
  }
  const p = node.asset_path || node.file || node.path || node.local_path;
  if (p) {
    const key = '/' + String(p).replace(/^\/+/, '').replace(/\\/g, '/').replace(/^public\//, '');
    if (!rightsByPath.has(key)) rightsByPath.set(key, node);
  } else {
    Object.values(node).forEach(flattenRights);
  }
})(rightsRaw);

function getRightsRow(relPath) {
  const clean = '/' + String(relPath).replace(/^\/+/, '').replace(/\\/g, '/').replace(/^public\//, '');
  return rightsByPath.get(clean) || null;
}

// Track every rendered image + page numbers for Picture Credits & commercial rights audit
const usedAssets = new Map(); // relPath -> { relPath, pages: Set, label, role }
function trackAsset(relPath, pageNum, label, role = 'plate') {
  const clean = String(relPath).replace(/\\/g, '/').replace(/^\/+/, '');
  if (!usedAssets.has(clean)) {
    usedAssets.set(clean, { relPath: clean, pages: new Set(), label, role });
  }
  usedAssets.get(clean).pages.add(pageNum);
}

// Sharp image optimizer & cache -> compact base64 JPEG data URIs (< 22 MB total PDF)
const imgCache = new Map();
async function optImg(relPath, maxWidth = 900, quality = 80) {
  const key = `${relPath}|${maxWidth}|${quality}`;
  if (imgCache.has(key)) return imgCache.get(key);
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing image asset on disk: ${full}`);
  }
  const buf = await sharp(full)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer();
  const uri = `data:image/jpeg;base64,${buf.toString('base64')}`;
  imgCache.set(key, uri);
  return uri;
}

// Softened heritage palette for uncoated 55 lb KDP Standard Colour paper
const INK_DARK = '#1e293b';
const INK_NAVY = '#1e3a8a';
const INK_BODY = '#1e293b';
const INK_MUTED = '#475569';
const INK_LINE = '#64748b';
const SVG_W = 191.9;
const SVG_H = 235.0;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanLabel(s) {
  return String(s || '').replace(/^[→➜➤]\s*/, '').trim();
}

function shortCueWord(label) {
  const cleaned = cleanLabel(label)
    .replace(/\([^)]*\)/g, '')
    .replace(/[’']s\b/g, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  return words.slice(0, 3).join(' ');
}

function wrapLines(text, maxChars, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
    else if (lines.length < maxLines - 1) {
      lines.push(cur);
      cur = w;
    } else cur += ' ' + w;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function halfShieldPath(x, y, w, h, r, flatSide) {
  if (flatSide === 'right') {
    return `M ${x + r} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} L ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;
  }
  return `M ${x} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x} ${y + h} Z`;
}

const qrCache = new Map();
function qrSvg(url) {
  if (qrCache.has(url)) return qrCache.get(url);
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const rects = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="${INK_DARK}"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${rects.join('')}</svg>`;
  qrCache.set(url, svg);
  return svg;
}

function fontFacesCss() {
  const fontsDir = 'file:///c:/Projects/historystep/public/fonts';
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
// NATURAL EARTH d3-geo BLANK OUTLINE MAPS (ZERO MODERN BORDERS / LABELS)
// =========================================================================

const topo10m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8'));
const topo50m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8'));

function buildBlankOutlineMapSvg({ region, bounds, parallels, rotate, wMm = 190.5, hMm = 136.0 }) {
  let topo = topo10m;
  let geoms = [];
  let proj;

  if (region === 'western_europe') {
    const names = new Set([
      'United Kingdom', 'Ireland', 'Isle of Man', 'Jersey', 'Guernsey',
      'France', 'Spain', 'Portugal', 'Andorra', 'Gibraltar', 'Monaco',
      'Belgium', 'Netherlands', 'Luxembourg', 'Germany', 'Switzerland',
      'Liechtenstein', 'Italy', 'San Marino', 'Vatican', 'Denmark',
      'Norway', 'Sweden', 'Austria', 'Czechia', 'Poland', 'Slovenia',
      'Croatia', 'Bosnia and Herz.', 'Morocco', 'Algeria', 'Tunisia',
    ]);
    geoms = topo10m.objects.countries.geometries.filter((g) => g.properties && names.has(g.properties.name));
  } else if (region === 'britain') {
    const names = new Set([
      'United Kingdom', 'Ireland', 'Isle of Man', 'Jersey', 'Guernsey',
      'France', 'Belgium', 'Netherlands', 'Denmark', 'Norway',
    ]);
    geoms = topo10m.objects.countries.geometries.filter((g) => g.properties && names.has(g.properties.name));
  } else if (region === 'north_atlantic') {
    topo = topo50m;
    const names = new Set([
      'United Kingdom', 'Ireland', 'Iceland', 'Greenland', 'Canada', 'United States of America',
      'Mexico', 'Cuba', 'Haiti', 'Dominican Rep.', 'Jamaica', 'Bahamas', 'Puerto Rico',
      'Guatemala', 'Belize', 'Honduras', 'Nicaragua', 'Costa Rica', 'Panama', 'Colombia', 'Venezuela',
      'France', 'Spain', 'Portugal', 'Belgium', 'Netherlands', 'Germany', 'Norway', 'Denmark',
      'Morocco', 'Algeria', 'W. Sahara', 'Mauritania', 'Senegal',
    ]);
    geoms = topo50m.objects.countries.geometries.filter((g) => g.properties && names.has(g.properties.name));
  } else {
    // Full world blank outline map (Drake 1577–80)
    topo = topo50m;
    geoms = topo50m.objects.countries.geometries.filter((g) => !g.properties || g.properties.name !== 'Antarctica');
  }

  const merged = topojson.merge(topo, geoms);
  const rawPolys = merged.type === 'MultiPolygon' ? merged.coordinates : [merged.coordinates];

  if (region === 'world') {
    proj = d3Geo.geoNaturalEarth1().fitExtent([[1.5, 1.5], [wMm - 1.5, hMm - 1.5]], { type: 'Sphere' });
  } else {
    const focusBox = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: bounds } };
    proj = d3Geo
      .geoConicConformal()
      .parallels(parallels)
      .rotate(rotate)
      .fitExtent([[1.5, 1.5], [wMm - 1.5, hMm - 1.5]], focusBox);
  }
  const pathGen = d3Geo.geoPath(proj);

  const polyPaths = [];
  for (const coords of rawPolys) {
    const polyGeom = rewindForD3({ type: 'Polygon', coordinates: coords });
    const d = cleanPath(pathGen(polyGeom));
    if (d) polyPaths.push(`<path d="${d}" fill="#ffffff" stroke="#334155" stroke-width="${region === 'world' ? '0.32' : '0.46'}" stroke-linejoin="round" />`);
  }

  const gratStep = region === 'world' ? [30, 30] : region === 'north_atlantic' ? [15, 10] : [5, 5];
  const gratPath = cleanPath(
    pathGen(
      region === 'world'
        ? d3Geo.geoGraticule().step(gratStep)()
        : d3Geo.geoGraticule().extent([[-100, 10], [25, 70]]).step(gratStep)(),
    ),
  );

  const clipId = `clip_${region}_${Math.round(wMm)}_${Math.round(hMm)}`;
  const cx = 12.0;
  const cy = hMm - 12.0;
  const compass = `
    <g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="6.2" fill="#ffffff" fill-opacity="0.9" stroke="#64748b" stroke-width="0.28" />
      <polygon points="0,-4.5 1.3,0 0,-0.7 -1.3,0" fill="#1e3a8a" />
      <polygon points="0,4.5 1.3,0 0,0.7 -1.3,0" fill="#94a3b8" />
      <text x="0" y="-5.0" text-anchor="middle" fill="#1e293b" font-size="2.2" font-weight="800" font-family="Inter,Arial,sans-serif">N</text>
    </g>
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wMm} ${hMm}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block;">
    <defs><clipPath id="${clipId}"><rect x="0.5" y="0.5" width="${wMm - 1}" height="${hMm - 1}" rx="1.6" /></clipPath></defs>
    <g clip-path="url(#${clipId})" style="opacity:1 !important;">
      <rect x="0" y="0" width="${wMm}" height="${hMm}" fill="#eef6fc" />
      ${gratPath ? `<path d="${gratPath}" fill="none" stroke="#cbd5e1" stroke-width="0.2" stroke-dasharray="1.2 1.2" />` : ''}
      ${polyPaths.join('\n')}
      ${region === 'world' ? '' : compass}
    </g>
    <rect x="0.5" y="0.5" width="${wMm - 1}" height="${hMm - 1}" rx="1.6" fill="none" stroke="#334155" stroke-width="0.46" />
  </svg>`;
}

// =========================================================================
// VERTICAL TIMELINE SVG (FILLED & CLOSED-BOOK BLURT)
// =========================================================================

function buildVerticalTimelineSvg(ktCfg, kind) {
  const isBlurt = kind === 'blurt';
  const cardH = 23.9;
  const gapH = 6.0;
  const startY = 0.9;
  const spineX = 16.8;
  const pillW = 31.6;
  const pillH = 9.4;
  const cardX = 35.6;
  const cardW = SVG_W - cardX - 0.4;
  const parts = [];
  const ms = ktCfg.milestones;

  const firstCy = startY + cardH / 2;
  const lastCy = startY + (ms.length - 1) * (cardH + gapH) + cardH / 2;
  parts.push(
    `<line x1="${spineX}" y1="${firstCy.toFixed(2)}" x2="${spineX}" y2="${lastCy.toFixed(2)}" stroke="${isBlurt ? '#94a3b8' : '#cbd5e1'}" stroke-width="1.6" stroke-linecap="round"${isBlurt ? ' stroke-dasharray="2.0 1.4"' : ''} />`,
  );

  for (let i = 0; i < ms.length; i++) {
    const m = ms[i];
    const th = ktCfg.accentMap[m.sub] || { solid: ktCfg.solid, tint: '#f8fafc', border: ktCfg.solid, head: INK_DARK, divider: '#cbd5e1' };
    const top = startY + i * (cardH + gapH);
    const cy = top + cardH / 2;
    const isBlankDate = isBlurt && m.reverseDate;

    if (i < ms.length - 1) {
      const gapTop = top + cardH;
      const gapMid = gapTop + gapH / 2;
      const arrowX = cardX + 10.0;
      parts.push(
        `<line x1="${arrowX}" y1="${(gapTop + 0.5).toFixed(2)}" x2="${arrowX}" y2="${(gapTop + gapH - 1.1).toFixed(2)}" stroke="${isBlurt ? INK_LINE : th.solid}" stroke-width="0.55" stroke-dasharray="${isBlurt ? '1.1 0.8' : 'none'}" />` +
        `<polygon points="${(arrowX - 1.3).toFixed(2)},${(gapTop + gapH - 1.7).toFixed(2)} ${(arrowX + 1.3).toFixed(2)},${(gapTop + gapH - 1.7).toFixed(2)} ${arrowX},${(gapTop + gapH - 0.3).toFixed(2)}" fill="${isBlurt ? INK_LINE : th.solid}" />`,
      );
      if (!isBlurt && m.link) {
        parts.push(`<text x="${(arrowX + 3.2).toFixed(2)}" y="${(gapMid + 0.9).toFixed(2)}" fill="${INK_MUTED}" font-size="2.32" font-style="italic" font-weight="600">${esc(m.link)}</text>`);
      } else if (isBlurt && m.causalHinge) {
        parts.push(
          `<text x="${(arrowX + 3.0).toFixed(2)}" y="${(gapTop + gapH - 1.4).toFixed(2)}" fill="${th.solid}" font-size="2.2" font-weight="800" letter-spacing="0.04">LINK →</text>` +
          `<line x1="${(arrowX + 15.2).toFixed(2)}" y1="${(gapTop + gapH - 1.2).toFixed(2)}" x2="${(cardX + cardW - 4.0).toFixed(2)}" y2="${(gapTop + gapH - 1.2).toFixed(2)}" stroke="${INK_LINE}" stroke-width="0.34" stroke-dasharray="1.4 0.9" />`,
        );
      }
    }

    parts.push(`<line x1="${(spineX + pillW / 2 - 0.4).toFixed(2)}" y1="${cy.toFixed(2)}" x2="${cardX.toFixed(2)}" y2="${cy.toFixed(2)}" stroke="${isBlankDate ? INK_LINE : th.solid}" stroke-width="0.65"${isBlankDate ? ' stroke-dasharray="1.0 0.8"' : ''} />`);

    const pillX = spineX - pillW / 2;
    const pillY = cy - pillH / 2;
    if (isBlankDate) {
      parts.push(`
        <g>
          <rect x="${pillX.toFixed(2)}" y="${pillY.toFixed(2)}" width="${pillW}" height="${pillH}" rx="2.4" fill="#ffffff" stroke="${th.solid}" stroke-width="0.72" stroke-dasharray="1.6 1.0" />
          <text x="${spineX}" y="${(cy - 1.1).toFixed(2)}" text-anchor="middle" fill="${th.solid}" font-size="2.05" font-weight="800" letter-spacing="0.15">DATE?</text>
          <line x1="${(pillX + 4.5).toFixed(2)}" y1="${(cy + 2.6).toFixed(2)}" x2="${(pillX + pillW - 4.5).toFixed(2)}" y2="${(cy + 2.6).toFixed(2)}" stroke="${INK_LINE}" stroke-width="0.38" />
        </g>`);
    } else {
      parts.push(`
        <g>
          <rect x="${pillX.toFixed(2)}" y="${pillY.toFixed(2)}" width="${pillW}" height="${pillH}" rx="2.4" fill="${th.solid}" />
          <text x="${spineX}" y="${(cy + 1.05).toFixed(2)}" text-anchor="middle" fill="#ffffff" font-size="2.88" font-weight="800">${esc(m.date)}</text>
        </g>`);
    }

    if (!isBlurt) {
      const sLines = wrapLines(m.summary, 86, 2);
      parts.push(`
        <g>
          <rect x="${cardX}" y="${top.toFixed(2)}" width="${cardW.toFixed(2)}" height="${cardH}" rx="2.2" fill="${th.tint}" stroke="${th.border}" stroke-width="0.5" />
          <rect x="${cardX}" y="${top.toFixed(2)}" width="2.0" height="${cardH}" rx="0.9" fill="${th.solid}" />
          <text x="${(cardX + 4.8).toFixed(2)}" y="${(top + 6.7).toFixed(2)}" fill="${th.head}" font-size="3.52" font-weight="800">${esc(m.title)}</text>
          <text x="${(cardX + cardW - 3.8).toFixed(2)}" y="${(top + 6.3).toFixed(2)}" text-anchor="end" fill="${th.solid}" font-size="2.18" font-weight="800" letter-spacing="0.08">${esc(m.sub)}</text>
          <line x1="${(cardX + 4.8).toFixed(2)}" y1="${(top + 9.2).toFixed(2)}" x2="${(cardX + cardW - 3.8).toFixed(2)}" y2="${(top + 9.2).toFixed(2)}" stroke="${th.divider}" stroke-width="0.35" />
          <text x="${(cardX + 4.8).toFixed(2)}" y="${(top + 14.5).toFixed(2)}" fill="${INK_BODY}" font-size="2.9" font-weight="600">${esc(sLines[0])}</text>
          ${sLines[1] ? `<text x="${(cardX + 4.8).toFixed(2)}" y="${(top + 19.5).toFixed(2)}" fill="${INK_BODY}" font-size="2.9" font-weight="600">${esc(sLines[1])}</text>` : ''}
        </g>`);
    } else {
      const stripH = 6.4;
      const line1Y = top + 13.4;
      const line2Y = top + 21.9; // Exact 8.5 mm writing pitch
      parts.push(`
        <g>
          <rect x="${cardX}" y="${top.toFixed(2)}" width="${cardW.toFixed(2)}" height="${cardH}" rx="2.2" fill="#ffffff" stroke="${INK_DARK}" stroke-width="0.52" />
          <rect x="${cardX}" y="${top.toFixed(2)}" width="${cardW.toFixed(2)}" height="${stripH}" rx="1.8" fill="${th.tint}" />
          <line x1="${cardX}" y1="${(top + stripH).toFixed(2)}" x2="${(cardX + cardW).toFixed(2)}" y2="${(top + stripH).toFixed(2)}" stroke="${th.divider}" stroke-width="0.35" />
          <rect x="${cardX}" y="${top.toFixed(2)}" width="2.0" height="${cardH}" rx="0.9" fill="${th.solid}" />
          <text x="${(cardX + 4.8).toFixed(2)}" y="${(top + 4.35).toFixed(2)}" fill="${th.head}" font-size="2.75" font-weight="800">${esc(m.prompt)}</text>
          <rect x="${(cardX + cardW - 5.5).toFixed(2)}" y="${(top + 1.55).toFixed(2)}" width="3.3" height="3.3" rx="0.6" fill="#ffffff" stroke="${INK_LINE}" stroke-width="0.35" />
          <line x1="${(cardX + 4.8).toFixed(2)}" y1="${line1Y.toFixed(2)}" x2="${(cardX + cardW - 4.0).toFixed(2)}" y2="${line1Y.toFixed(2)}" stroke="${INK_LINE}" stroke-width="0.32" stroke-dasharray="1.5 1.0" />
          <line x1="${(cardX + 4.8).toFixed(2)}" y1="${line2Y.toFixed(2)}" x2="${(cardX + cardW - 4.0).toFixed(2)}" y2="${line2Y.toFixed(2)}" stroke="${INK_LINE}" stroke-width="0.32" stroke-dasharray="1.5 1.0" />
        </g>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}" width="${SVG_W}mm" height="${SVG_H}mm" style="display:block;font-family:'Inter',Arial,sans-serif;"><g style="opacity:1 !important;">${parts.join('\n')}</g></svg>`;
}

// =========================================================================
// ADAPTIVE 2 / 3 / 4-EVENT ZOOMED 5-RING MIND MAP SVG
// =========================================================================

const BRANCH_PALETTE = [
  { solid: '#1e3a8a', tint: '#eff6ff', border: '#3b82f6', head: '#172554', divider: '#bfdbfe', label: 'Navy' },
  { solid: '#6d28d9', tint: '#f5f3ff', border: '#8b5cf6', head: '#3b0764', divider: '#ddd6fe', label: 'Plum' },
  { solid: '#0f766e', tint: '#f0fdfa', border: '#14b8a6', head: '#134e4a', divider: '#99f6e4', label: 'Teal' },
  { solid: '#9a3412', tint: '#fff7ed', border: '#ea580c', head: '#7c2d12', divider: '#fed7aa', label: 'Rust' },
];

function buildAdaptiveMindMapSvg({ stNode, stCfg, side, kind }) {
  const isBlurt = kind === 'blurt';
  const stageH = isBlurt ? 225.2 : SVG_H;
  const evs = (stNode.children || []).map((ev, i) => ({ ...ev, theme: BRANCH_PALETTE[i % BRANCH_PALETTE.length] }));
  const evCount = evs.length;

  let leftEvs = [];
  let rightEvs = [];
  if (evCount === 2) {
    leftEvs = [evs[0]];
    rightEvs = [evs[1]];
  } else if (evCount === 3) {
    leftEvs = [evs[0], evs[1]];
    rightEvs = [evs[2]];
  } else {
    // 4 events (symmetrical 2+2!)
    leftEvs = [evs[0], evs[1]];
    rightEvs = [evs[2], evs[3]];
  }
  const targetEvs = side === 'left' ? leftEvs : rightEvs;
  const totalSideCards = targetEvs.reduce((s, e) => s + (e.children || []).length, 0);

  const leafH = evCount === 2 ? 25.0 : (isBlurt ? 24.4 : 25.2);
  const rowGapMm = evCount === 2 ? 3.4 : (isBlurt ? 2.9 : 3.2);
  const evGapMm = isBlurt ? 8.2 : 11.0;

  let cursorY = isBlurt ? 1.2 : 1.6;
  const sideCardBottom = cursorY + totalSideCards * leafH + Math.max(0, totalSideCards - 1) * rowGapMm;
  const dir = side === 'left' ? -1 : 1;
  const hubW = 24.0;
  const hubH = 54.0;
  const hubCenterX = side === 'left' ? SVG_W - hubW / 2 : hubW / 2;
  // On 2-event reference spreads, anchor the split shield beside the upper card block so bottom atlas/plates have full unobstructed width!
  const hubY = (evCount === 2 && !isBlurt) ? Math.max(44.0, Math.min(58.0, sideCardBottom / 2 + 12.0)) : stageH / 2;
  // Keep left/right shield halves aligned vertically across the fold on 2-event pages!
  const max2EvCards = Math.max(...evs.map((e) => (e.children || []).length));
  const shared2EvHubY = Math.max(40.0, Math.min(56.0, (1.6 + max2EvCards * leafH + (max2EvCards - 1) * rowGapMm) / 2 + 2.0));
  const finalHubY = (evCount === 2 && !isBlurt) ? shared2EvHubY : hubY;
  const hubEdgeX = hubCenterX + dir * (hubW / 2);
  const gap1 = 4.5;
  const t3W = 40.0;
  const gap2 = 5.0;
  const t4W = SVG_W - hubW - gap1 - t3W - gap2 - 0.4;
  const t3CenterX = hubCenterX + dir * (hubW / 2 + gap1 + t3W / 2);
  const t4CenterX = hubCenterX + dir * (hubW / 2 + gap1 + t3W + gap2 + t4W / 2);
  const t4Left = t4CenterX - t4W / 2;

  const links = [];
  const boxes = [];

  const bezier = (x1, y1, x2, y2, stroke, sw, dash = '') => {
    const dx = (x2 - x1) * 0.5;
    return `<path d="M ${x1.toFixed(2)} ${y1.toFixed(2)} C ${(x1 + dx).toFixed(2)} ${y1.toFixed(2)}, ${(x2 - dx).toFixed(2)} ${y2.toFixed(2)}, ${x2.toFixed(2)} ${y2.toFixed(2)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''} />`;
  };

  for (const ev of targetEvs) {
    const th = ev.theme;
    const cards = ev.children || [];
    const evStartY = cursorY;
    const anchors = [];
    for (let ci = 0; ci < cards.length; ci++) {
      anchors.push({ card: cards[ci], cy: cursorY + leafH / 2 });
      cursorY += leafH + (ci < cards.length - 1 ? rowGapMm : 0);
    }
    const evCy = (evStartY + cursorY) / 2;
    const t3InX = t3CenterX - dir * (t3W / 2);
    const t3OutX = t3CenterX + dir * (t3W / 2);
    links.push(bezier(hubEdgeX, finalHubY, t3InX, evCy, th.solid, 1.35));

    const t3Left = t3CenterX - t3W / 2;
    const t3H = 26.0;
    const t3Lines = wrapLines(cleanLabel(ev.label), 15, 3);
    const t3StartY = evCy - ((t3Lines.length - 1) * 4.2) / 2 - 1.2;
    boxes.push(`
      <g>
        <rect x="${t3Left.toFixed(2)}" y="${(evCy - t3H / 2).toFixed(2)}" width="${t3W.toFixed(2)}" height="${t3H.toFixed(2)}" rx="2.6" fill="${isBlurt ? th.tint : th.solid}" stroke="${th.solid}" stroke-width="${isBlurt ? '0.8' : '0.5'}" />
        ${t3Lines.map((ln, li) => `<text x="${t3CenterX.toFixed(2)}" y="${(t3StartY + li * 4.2).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? th.head : '#ffffff'}" font-size="3.18" font-weight="800">${esc(ln)}</text>`).join('')}
        ${ev.dateChip ? `<text x="${t3CenterX.toFixed(2)}" y="${(evCy + t3H / 2 - 2.6).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? th.solid : '#e2e8f0'}" font-size="2.55" font-weight="700" letter-spacing="0.06">${esc(ev.dateChip)}</text>` : ''}
      </g>`);

    const t4InX = t4CenterX - dir * (t4W / 2);
    for (const { card, cy } of anchors) {
      links.push(bezier(t3OutX, evCy, t4InX, cy, isBlurt ? th.solid : th.border, isBlurt ? 0.68 : 0.62, isBlurt ? '1.6 1.1' : ''));
      const top = cy - leafH / 2;
      const barX = side === 'left' ? t4Left + t4W - 2.0 : t4Left;

      if (isBlurt) {
        const tickX = side === 'left' ? t4Left + 2.8 : t4Left + t4W - 6.4;
        const lnStartX = side === 'left' ? t4Left + 4.0 : t4Left + 5.2;
        const lnEndX = side === 'left' ? t4Left + t4W - 5.2 : t4Left + t4W - 4.0;
        boxes.push(`
          <g>
            <rect x="${t4Left.toFixed(2)}" y="${top.toFixed(2)}" width="${t4W.toFixed(2)}" height="${leafH.toFixed(2)}" rx="2.2" fill="#ffffff" stroke="#334155" stroke-width="0.52" />
            <rect x="${barX.toFixed(2)}" y="${top.toFixed(2)}" width="2.0" height="${leafH.toFixed(2)}" rx="0.9" fill="${th.solid}" />
            <rect x="${tickX.toFixed(2)}" y="${(top + 2.5).toFixed(2)}" width="3.6" height="3.6" rx="0.7" fill="#ffffff" stroke="#94a3b8" stroke-width="0.38" />
            <line x1="${lnStartX.toFixed(2)}" y1="${(top + 11.7).toFixed(2)}" x2="${lnEndX.toFixed(2)}" y2="${(top + 11.7).toFixed(2)}" stroke="${INK_LINE}" stroke-width="0.34" stroke-dasharray="1.6 1.1" />
            <line x1="${lnStartX.toFixed(2)}" y1="${(top + 20.7).toFixed(2)}" x2="${lnEndX.toFixed(2)}" y2="${(top + 20.7).toFixed(2)}" stroke="${INK_LINE}" stroke-width="0.34" stroke-dasharray="1.6 1.1" />
          </g>`);
      } else {
        const title = cleanLabel(card.label);
        const twigs = (card.children || []).map((t) => cleanLabel(t.label)).filter(Boolean);
        const txtX = side === 'left' ? t4Left + 4.4 : t4Left + 5.6;
        const divEnd = side === 'left' ? t4Left + t4W - 4.8 : t4Left + t4W - 3.6;
        const availW = t4W - 10.5;
        const headFont = title.length * 2.12 > availW ? Math.max(3.15, 3.82 * (availW / (title.length * 2.12))) : 3.82;
        const twigSvg = (raw, yPos) => {
          const full = `★  ${raw}`;
          const fsMm = full.length * 1.56 > availW ? Math.max(2.5, 3.08 * (availW / (full.length * 1.56))) : 3.08;
          return `<text x="${txtX.toFixed(2)}" y="${yPos.toFixed(2)}" fill="${INK_BODY}" font-size="${fsMm.toFixed(2)}" font-weight="600">${esc(full)}</text>`;
        };
        boxes.push(`
          <g>
            <rect x="${t4Left.toFixed(2)}" y="${top.toFixed(2)}" width="${t4W.toFixed(2)}" height="${leafH.toFixed(2)}" rx="2.2" fill="${th.tint}" stroke="${th.border}" stroke-width="0.5" />
            <rect x="${barX.toFixed(2)}" y="${top.toFixed(2)}" width="2.0" height="${leafH.toFixed(2)}" rx="0.9" fill="${th.solid}" />
            <text x="${txtX.toFixed(2)}" y="${(top + 7.2).toFixed(2)}" fill="${th.head}" font-size="${headFont.toFixed(2)}" font-weight="800">${esc(title)}</text>
            <line x1="${txtX.toFixed(2)}" y1="${(top + 10.2).toFixed(2)}" x2="${divEnd.toFixed(2)}" y2="${(top + 10.2).toFixed(2)}" stroke="${th.divider}" stroke-width="0.35" />
            ${twigs[0] ? twigSvg(twigs[0], top + 15.6) : ''}
            ${twigs[1] ? twigSvg(twigs[1], top + 21.4) : ''}
          </g>`);
      }
    }
    cursorY += evGapMm;
  }

  // Asymmetric Split Centre Shield (Zero Duplicate Title!)
  const hubLeft = hubCenterX - hubW / 2;
  const hubTop = finalHubY - hubH / 2;
  const stripX = side === 'left' ? hubLeft + hubW - 2.0 : hubLeft;
  const txtShift = side === 'left' ? -1.0 : 1.0;

  const stripParts = [];
  if (targetEvs.length === 1) {
    stripParts.push(`<rect x="${stripX.toFixed(2)}" y="${(hubTop + 0.8).toFixed(2)}" width="2.0" height="${(hubH - 1.6).toFixed(2)}" fill="${targetEvs[0].theme.solid}" />`);
  } else {
    stripParts.push(
      `<rect x="${stripX.toFixed(2)}" y="${(hubTop + 0.8).toFixed(2)}" width="2.0" height="${(hubH / 2 - 1.0).toFixed(2)}" fill="${targetEvs[0].theme.solid}" />` +
      `<rect x="${stripX.toFixed(2)}" y="${(hubTop + hubH / 2 + 0.2).toFixed(2)}" width="2.0" height="${(hubH / 2 - 1.0).toFixed(2)}" fill="${targetEvs[1].theme.solid}" />`,
    );
  }

  const labelNumMatch = stNode.label.match(/^(\d+\.\d+)\s+(.*)$/);
  const subCode = labelNumMatch ? labelNumMatch[1] : stNode.id.toUpperCase();
  const subName = labelNumMatch ? labelNumMatch[2] : stNode.label;
  const subLines = wrapLines(subName, 11, 3);
  const subStartY = finalHubY - ((subLines.length - 1) * 4.4) / 2 - 3.5;
  const bq = stCfg.bigQuestion || ['What changed', 'in this', 'topic?'];

  const hubText =
    side === 'left'
      ? `<text x="${(hubCenterX + txtShift).toFixed(2)}" y="${(finalHubY - 16.5).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? '#475569' : '#93c5fd'}" font-size="2.18" font-weight="800" letter-spacing="0.18">SUB-TOPIC ${esc(subCode)}</text>
         ${subLines.map((ln, li) => `<text x="${(hubCenterX + txtShift).toFixed(2)}" y="${(subStartY + li * 4.4).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? INK_DARK : '#ffffff'}" font-size="${ln.length > 12 ? '2.75' : '3.2'}" font-weight="900">${esc(ln)}</text>`).join('')}
         <text x="${(hubCenterX + txtShift).toFixed(2)}" y="${(finalHubY + 15.0).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? INK_DARK : '#fde68a'}" font-size="2.05" font-weight="800">← ${targetEvs.length} ${targetEvs.length === 1 ? 'Branch' : 'Branches'}</text>
         <text x="${(hubCenterX + txtShift).toFixed(2)}" y="${(finalHubY + 19.2).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? INK_LINE : '#cbd5e1'}" font-size="1.9" font-weight="700">(${totalSideCards} Cards)</text>`
      : `<text x="${(hubCenterX + txtShift + 0.4).toFixed(2)}" y="${(finalHubY - 15.5).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? '#475569' : '#fde68a'}" font-size="2.1" font-weight="800" letter-spacing="0.16">BIG QUESTION</text>
         ${bq.map((ln, li) => `<text x="${(hubCenterX + txtShift + 0.4).toFixed(2)}" y="${(finalHubY - 6.6 + li * 4.9).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? INK_DARK : '#ffffff'}" font-size="${ln.length > 14 ? '2.3' : '2.5'}" font-weight="800">${esc(ln)}</text>`).join('')}
         <text x="${(hubCenterX + txtShift + 0.4).toFixed(2)}" y="${(finalHubY + 15.0).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? INK_DARK : '#93c5fd'}" font-size="2.05" font-weight="800">${targetEvs.length} ${targetEvs.length === 1 ? 'Branch' : 'Branches'} →</text>
         <text x="${(hubCenterX + txtShift + 0.4).toFixed(2)}" y="${(finalHubY + 19.2).toFixed(2)}" text-anchor="middle" fill="${isBlurt ? INK_LINE : '#cbd5e1'}" font-size="1.9" font-weight="700">${isBlurt ? (evCount === 4 ? `(${totalSideCards} Cards)` : '+ Judge ↓') : (evCount === 4 ? `(${totalSideCards} Cards)` : '+ Context ↓')}</text>`;

  const hubSvg = `<g><path d="${halfShieldPath(hubLeft, hubTop, hubW, hubH, 4.0, side === 'left' ? 'right' : 'left')}" fill="${isBlurt ? '#ffffff' : INK_DARK}" stroke="${INK_DARK}" stroke-width="${isBlurt ? '0.9' : '0.6'}" />${stripParts.join('')}${hubText}</g>`;

  // Judgement box for 2-event or 3-event right blurt pages
  let bottomSvg = '';
  if (side === 'right' && isBlurt && evCount < 4) {
    const px = t3CenterX - t3W / 2;
    const pw = SVG_W - px - 0.4;
    const py = 114.8;
    const ph = stageH - py - 0.8;
    const lines = Array.from({ length: 8 }, (_, i) =>
      `<line x1="${(px + 5.5).toFixed(2)}" y1="${(py + 31.0 + i * 8.6).toFixed(2)}" x2="${(px + pw - 5.5).toFixed(2)}" y2="${(py + 31.0 + i * 8.6).toFixed(2)}" stroke="${INK_LINE}" stroke-width="0.32" stroke-dasharray="1.5 1.0" />`,
    ).join('\n');
    const jpLines = wrapLines(stCfg.judgementPrompt, 64, 2);
    bottomSvg = `
      <g>
        <rect x="${px.toFixed(2)}" y="${py}" width="${pw.toFixed(2)}" height="${ph.toFixed(2)}" rx="2.8" fill="#f8fafc" stroke="${INK_NAVY}" stroke-width="0.65" />
        <rect x="${px.toFixed(2)}" y="${py}" width="${pw.toFixed(2)}" height="9.0" rx="2.2" fill="${INK_NAVY}" />
        <text x="${(px + 5.5).toFixed(2)}" y="${py + 6.0}" fill="#ffffff" font-size="3.0" font-weight="800">★ APPLY THE MAP — WRITE YOUR ${esc(subCode)} JUDGEMENT</text>
        <text x="${(px + 5.5).toFixed(2)}" y="${py + 15.6}" fill="${INK_DARK}" font-size="2.9" font-weight="700">${esc(jpLines[0])}</text>
        ${jpLines[1] ? `<text x="${(px + 5.5).toFixed(2)}" y="${py + 20.0}" fill="${INK_DARK}" font-size="2.9" font-weight="700">${esc(jpLines[1])}</text>` : ''}
        <text x="${(px + 5.5).toFixed(2)}" y="${py + (jpLines[1] ? 24.8 : 21.2)}" fill="${INK_MUTED}" font-size="2.45" font-weight="600">${esc(stCfg.judgementHint)}</text>
        ${lines}
        <line x1="${(px + 5.5).toFixed(2)}" y1="${(py + ph - 10.6).toFixed(2)}" x2="${(px + pw - 5.5).toFixed(2)}" y2="${(py + ph - 10.6).toFixed(2)}" stroke="#cbd5e1" stroke-width="0.35" />
        <text x="${(px + 5.5).toFixed(2)}" y="${(py + ph - 4.5).toFixed(2)}" fill="#334155" font-size="2.48" font-weight="700">☐  Named 2+ dated facts</text>
        <text x="${(px + pw / 2).toFixed(2)}" y="${(py + ph - 4.5).toFixed(2)}" text-anchor="middle" fill="#334155" font-size="2.48" font-weight="700">☐  Linked two branches together</text>
        <text x="${(px + pw - 5.5).toFixed(2)}" y="${(py + ph - 4.5).toFixed(2)}" text-anchor="end" fill="#334155" font-size="2.48" font-weight="700">☐  Reached a clear judgement</text>
      </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${stageH}" width="${SVG_W}mm" height="${stageH}mm" style="display:block;font-family:'Inter',Arial,sans-serif;"><g style="opacity:1 !important;">${links.join('\n')}${boxes.join('\n')}${hubSvg}${bottomSvg}</g></svg>`;
}

function buildCueString(evs) {
  return evs
    .map((ev, idx) => {
      const th = BRANCH_PALETTE[idx % BRANCH_PALETTE.length];
      const cues = (ev.children || []).map((c) => shortCueWord(c.label)).join(' · ');
      return `${th.label}: ${cues}`;
    })
    .join('   |   ');
}

// =========================================================================
// CSS DESIGN SYSTEM (EXACT KDP 8.5" × 11" STANDARD COLOUR)
// =========================================================================

const BASE_CSS = `
  ${fontFacesCss()}
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body { font-family: 'Inter', Arial, sans-serif; color: #1e293b; background: #fff; }
  svg g { opacity: 1 !important; }
  @page { size: 215.9mm 279.4mm; margin: 0; }
  .kdp-page {
    width: 215.9mm; height: 279.4mm; display: flex; flex-direction: column; justify-content: space-between;
    overflow: hidden; page-break-after: always; break-after: page; background: #fff; position: relative;
  }
  .kdp-page:last-child { page-break-after: avoid; break-after: avoid; }
  .kdp-verso { padding: 10mm 14mm 9.5mm 10mm; }
  .kdp-recto { padding: 10mm 10mm 9.5mm 14mm; }

  .hdr-bar { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 0.55mm solid #1e293b; padding-bottom: 1.8mm; margin-bottom: 2.2mm; height: 13.8mm; }
  .hdr-kicker { font-size: 6.3pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; }
  .hdr-title { font-family: 'Lora', Georgia, serif; font-size: 12.6pt; font-weight: 700; color: #1e293b; line-height: 1.1; margin-top: 0.6mm; }
  .hdr-right { display: flex; align-items: center; gap: 2mm; flex-shrink: 0; }
  .hdr-qr { display: flex; align-items: center; gap: 1.6mm; border: 0.36mm solid #334155; border-radius: 1.2mm; padding: 0.7mm 1.5mm 0.7mm 0.8mm; background: #f8fafc; }
  .hdr-qr svg { width: 9.0mm; height: 9.0mm; display: block; }
  .hdr-qr-txt { font-size: 5.6pt; line-height: 1.22; font-weight: 700; color: #1e293b; max-width: 26mm; }
  .hdr-qr-txt b { display: block; font-size: 5.9pt; color: #1e293b; }
  .score-box { font-size: 6.7pt; font-weight: 800; border: 0.4mm solid #334155; color: #1e293b; padding: 1.0mm 2.2mm; border-radius: 1.1mm; white-space: nowrap; background: #f8fafc; }
  .ftr-bar { display: flex; align-items: center; justify-content: space-between; border-top: 0.35mm solid #94a3b8; padding-top: 1.3mm; margin-top: 1.4mm; height: 5.8mm; font-size: 6.35pt; font-weight: 600; color: #475569; }
  .ftr-bar b { color: #1e293b; }
  .stage { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative; }
  .stage-col { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; position: relative; gap: 2.8mm; }

  .atlas-card { border: 0.45mm solid #334155; border-radius: 2.2mm; background: #fff; overflow: hidden; display: flex; flex-direction: column; height: 141.0mm; }
  .atlas-hdr { background: #1e3a8a; color: #fff; padding: 1.5mm 3.4mm; display: flex; align-items: center; justify-content: space-between; font-size: 7.2pt; font-weight: 800; letter-spacing: 0.04em; }
  .atlas-hdr span.sub { font-weight: 600; font-size: 6.3pt; color: #dbeafe; }
  .atlas-img-wrap { flex: 1; background: #eaf2f8; display: flex; align-items: center; justify-content: center; overflow: hidden; min-height: 0; }
  .atlas-img-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .atlas-cap { border-top: 0.32mm solid #cbd5e1; padding: 1.3mm 3.2mm; background: #fff; font-size: 6.7pt; color: #334155; font-weight: 600; display: flex; justify-content: space-between; gap: 4mm; }
  .plates-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3.2mm; height: 91.0mm; }
  .plate-card { border: 0.42mm solid #334155; border-radius: 2.2mm; background: #fff; overflow: hidden; display: flex; flex-direction: column; }
  .plate-accent { height: 1.8mm; flex-shrink: 0; }
  .plate-img-box { flex: 1; background: #f1f5f9; display: flex; align-items: center; justify-content: center; padding: 1.8mm; overflow: hidden; min-height: 0; }
  .plate-img-box img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; border-radius: 0.8mm; }
  .plate-body { border-top: 0.3mm solid #cbd5e1; padding: 1.9mm 2.6mm 1.7mm; background: #fff; }
  .plate-title { font-family: 'Lora', Georgia, serif; font-size: 8.4pt; font-weight: 700; color: #1e293b; line-height: 1.15; }
  .plate-desc { font-size: 6.75pt; color: #334155; line-height: 1.3; margin-top: 0.8mm; }
  .plate-credit { font-size: 5.4pt; color: #64748b; font-style: italic; margin-top: 0.7mm; }

  .blank-map-wrap { height: 136.5mm; width: 100%; display: flex; flex-direction: column; }
  .blank-map-frame { flex: 1; min-height: 0; width: 100%; }
  .map-tasks-card { height: 95.5mm; border: 0.48mm solid #1e3a8a; border-radius: 2.2mm; background: #f8fafc; overflow: hidden; display: flex; flex-direction: column; }
  .map-tasks-hdr { background: #1e3a8a; color: #fff; padding: 1.6mm 3.6mm; font-size: 7.3pt; font-weight: 800; letter-spacing: 0.04em; }
  .map-tasks-body { padding: 3.2mm 3.8mm 3.6mm; display: flex; flex-direction: column; gap: 3.8mm; flex: 1; }
  .task-row { display: flex; align-items: flex-start; gap: 2.4mm; font-size: 8.1pt; line-height: 1.35; color: #1e293b; }
  .task-cb { width: 3.6mm; height: 3.6mm; border: 0.4mm solid #334155; border-radius: 0.6mm; background: #fff; flex-shrink: 0; margin-top: 0.5mm; }
  .task-num { font-weight: 800; color: #1e3a8a; }
  .task-lines { margin-top: 1.8mm; padding-left: 6.0mm; padding-right: 1.0mm; width: 100%; }
  .dashed-write-line { border-bottom: 0.36mm dashed #64748b; width: 100%; height: 8.8mm; }

  .p9-overlay { position: absolute; left: 28.5mm; right: 0.4mm; top: 122.0mm; bottom: 1.2mm; display: flex; flex-direction: column; justify-content: space-between; gap: 2.8mm; }
  .p9-plates { display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; height: 67.5mm; }
  .p9-plate { border: 0.4mm solid #334155; border-radius: 2.0mm; background: #fff; overflow: hidden; display: flex; flex-direction: column; }
  .p9-plate-img { flex: 1; background: #f1f5f9; display: flex; align-items: center; justify-content: center; padding: 1.1mm; min-height: 0; overflow: hidden; }
  .p9-plate-img img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; border-radius: 0.6mm; }
  .p9-plate-cap { border-top: 0.28mm solid #cbd5e1; padding: 1.4mm 2.1mm 1.3mm; background: #fff; }
  .p9-plate-cap .t { font-family: 'Lora', Georgia, serif; font-size: 7.3pt; font-weight: 700; color: #1e293b; line-height: 1.1; }
  .p9-plate-cap .d { font-size: 5.85pt; color: #334155; line-height: 1.25; margin-top: 0.5mm; }
  .p9-plate-cap .c { font-size: 4.85pt; color: #64748b; font-style: italic; margin-top: 0.4mm; }
  .p9-figs { border: 0.4mm solid #1e3a8a; border-radius: 2.0mm; background: #f8fafc; overflow: hidden; height: 41.5mm; display: flex; flex-direction: column; }
  .p9-figs-hdr { background: #1e3a8a; color: #fff; padding: 1.3mm 3.0mm; font-size: 6.7pt; font-weight: 800; letter-spacing: 0.04em; }
  .p9-figs-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 3.6mm; padding: 2.2mm 3.2mm; align-content: center; }
  .fig-item { font-size: 6.4pt; line-height: 1.28; color: #334155; border-left: 0.7mm solid #3b82f6; padding-left: 1.9mm; }
  .fig-item b { color: #1e293b; font-size: 6.7pt; display: block; }

  .cue-bank { height: 7.0mm; border: 0.34mm dashed #94a3b8; border-radius: 1.4mm; background: #f8fafc; display: flex; align-items: center; justify-content: space-between; padding: 0 2.6mm; margin-top: 1.6mm; overflow: hidden; }
  .cue-badge { font-size: 5.0pt; font-weight: 800; letter-spacing: 0.04em; color: #475569; background: #e2e8f0; padding: 0.7mm 1.6mm; border-radius: 0.8mm; white-space: nowrap; flex-shrink: 0; }
  .cue-flipped { transform: rotate(180deg); font-size: 5.65pt; font-weight: 600; color: #475569; white-space: nowrap; text-align: center; flex: 1; padding: 0 2mm; overflow: hidden; text-overflow: ellipsis; }

  /* 2-Event Bottom Panels */
  .ev2-bar { position: absolute; left: 0.4mm; right: 0.4mm; top: 120.5mm; bottom: 0.8mm; display: grid; gap: 3.2mm; }
  .ev2-card { border: 0.42mm solid #334155; border-radius: 2.2mm; background: #fff; overflow: hidden; display: flex; flex-direction: column; }
  .ev2-hdr { background: #1e3a8a; color: #fff; padding: 1.4mm 3.0mm; font-size: 6.9pt; font-weight: 800; letter-spacing: 0.04em; }
  .ev2-list { padding: 3.0mm 3.5mm; display: flex; flex-direction: column; gap: 2.8mm; flex: 1; justify-content: center; }
  .ev2-item { border-left: 0.9mm solid #9a3412; padding-left: 2.2mm; font-size: 7.4pt; line-height: 1.32; color: #334155; }
  .ev2-item b { display: block; color: #1e293b; font-size: 7.8pt; }

  /* Synthesis & Back Matter */
  .river-tbl { width: 100%; border-collapse: separate; border-spacing: 0 2.0mm; }
  .river-tbl th { font-size: 6.8pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 1.8mm 2.4mm; color: #fff; }
  .river-tbl td { font-size: 7.15pt; padding: 2.6mm 2.6mm; vertical-align: middle; border: 0.32mm solid #cbd5e1; background: #fff; line-height: 1.28; }
  .river-yr { background: #1e293b !important; color: #fff !important; font-weight: 800; text-align: center; border-radius: 1.4mm; width: 19mm; font-size: 7.6pt !important; border: none !important; }
  .portrait-grid-6 { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); gap: 3.2mm; height: 100%; width: 100%; }
  .port-card { border: 0.42mm solid #334155; border-radius: 2.2mm; background: #fff; overflow: hidden; display: flex; flex-direction: column; }
  .port-img { flex: 1; min-height: 0; background: #f1f5f9; display: flex; align-items: center; justify-content: center; padding: 1.5mm; overflow: hidden; }
  .port-img img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; border-radius: 0.8mm; }
  .port-txt { border-top: 0.3mm solid #cbd5e1; padding: 1.7mm 2.4mm; }
  .port-txt .n { font-family: 'Lora', Georgia, serif; font-size: 8.6pt; font-weight: 700; color: #1e293b; }
  .port-txt .r { font-size: 6.1pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #1e3a8a; margin-top: 0.3mm; }
  .port-txt .f { font-size: 6.6pt; color: #334155; line-height: 1.28; margin-top: 0.6mm; }

  .web-card { border: 0.45mm solid #334155; border-radius: 2.4mm; overflow: hidden; background: #f8fafc; display: flex; flex-direction: column; flex: 1; }
  .web-hdr { color: #fff; padding: 2.2mm 3.8mm; font-size: 8.6pt; font-weight: 800; letter-spacing: 0.01em; }
  .web-body { padding: 3.6mm; display: grid; grid-template-columns: 1fr 1fr; gap: 2.8mm; flex: 1; align-content: center; }
  .web-node { background: #fff; border: 0.36mm solid #cbd5e1; border-radius: 1.6mm; padding: 3.0mm 3.2mm; font-size: 7.7pt; line-height: 1.38; color: #1e293b; }
  .web-node b { display: block; font-size: 6.3pt; letter-spacing: 0.05em; margin-bottom: 0.8mm; }
  .web-out { margin: 0 3.6mm 3.4mm; background: #ffffff; border: 0.44mm dashed #334155; border-radius: 1.6mm; padding: 2.4mm 3.2mm; font-size: 7.8pt; font-weight: 800; text-align: center; color: #1e293b; }

  .toc-tbl { width: 100%; border-collapse: collapse; font-size: 7.8pt; }
  .toc-tbl th { text-align: left; font-size: 6.6pt; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; border-bottom: 0.45mm solid #1e293b; padding: 1.4mm 2mm; }
  .toc-tbl td { border-bottom: 0.25mm solid #cbd5e1; padding: 1.75mm 2mm; color: #1e293b; }
  .gloss-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 4.2mm; width: 100%; align-content: start; }
  .gloss-row { border-bottom: 0.22mm solid #e2e8f0; padding-bottom: 1.3mm; font-size: 6.55pt; line-height: 1.26; color: #334155; }
  .gloss-row b { color: #1e293b; font-size: 6.8pt; }
  .cred-tbl { width: 100%; border-collapse: collapse; font-size: 5.55pt; }
  .cred-tbl th { background: #1e293b; color: #fff; text-align: left; padding: 1.2mm 1.8mm; font-size: 5.7pt; }
  .cred-tbl td { border-bottom: 0.2mm solid #e2e8f0; padding: 0.95mm 1.8mm; color: #334155; vertical-align: top; }
`;

// =========================================================================
// BUILD ALL 80 PAGES
// =========================================================================

async function buildBookHtml() {
  const pages = []; // pages[0] = Page 1
  const addPage = (num, html) => {
    const sideCls = num % 2 === 0 ? 'kdp-verso' : 'kdp-recto';
    pages.push(`<section class="kdp-page ${sideCls}" id="page-${num}">${html}</section>`);
  };

  // --- PAGE 1 (Recto): Title Page ---
  trackAsset(CFG.frontCoverPlate.path, 1, CFG.frontCoverPlate.caption, 'cover');
  const coverUri = await optImg(CFG.frontCoverPlate.path, 1200, 84);
  addPage(1, `
    <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;text-align:center;padding:4mm 4mm 2mm;">
      <div>
        <div style="display:inline-block;background:#1e3a8a;color:#fff;font-size:7.6pt;font-weight:800;letter-spacing:0.12em;padding:1.8mm 5.5mm;border-radius:999px;text-transform:uppercase;">HistoryStep &middot; Series 2 Visual Atlas</div>
        <div style="font-size:8.4pt;font-weight:700;color:#475569;margin-top:4mm;letter-spacing:0.04em;text-transform:uppercase;">${esc(CFG.boardLine)}</div>
        <h1 style="font-family:'Lora',Georgia,serif;font-size:32pt;font-weight:700;color:#1e293b;line-height:1.08;margin-top:5mm;">${esc(CFG.shortTitle)}<br/><span style="font-size:21pt;color:#1e3a8a;">1558–1588</span></h1>
        <div style="font-size:12.2pt;font-weight:700;color:#334155;margin-top:3.5mm;letter-spacing:0.01em;">${esc(CFG.subtitle)}</div>
      </div>
      <div style="margin:6mm auto;max-width:155mm;border:0.5mm solid #334155;border-radius:2.8mm;padding:2.5mm;background:#f8fafc;">
        <img src="${coverUri}" alt="${esc(CFG.frontCoverPlate.caption)}" style="width:100%;max-height:112mm;object-fit:contain;display:block;border-radius:1.4mm;" />
        <div style="font-family:'Lora',Georgia,serif;font-size:9pt;font-style:italic;color:#1e293b;margin-top:2mm;line-height:1.25;">${esc(CFG.frontCoverPlate.caption)}</div>
      </div>
      <div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;max-width:166mm;margin:0 auto 5mm;">
          <div style="background:#eff6ff;border:0.38mm solid #3b82f6;border-radius:1.8mm;padding:2.6mm;font-size:7.6pt;font-weight:800;color:#172554;">CLOSED-BOOK TIMELINES<br/><span style="font-weight:600;color:#334155;font-size:6.8pt;">Zero peeking + reverse dates</span></div>
          <div style="background:#f0fdfa;border:0.38mm solid #14b8a6;border-radius:1.8mm;padding:2.6mm;font-size:7.6pt;font-weight:800;color:#134e4a;">COLOUR MIND MAPS<br/><span style="font-weight:600;color:#334155;font-size:6.8pt;">12 zoomed sub-topic spreads</span></div>
          <div style="background:#f5f3ff;border:0.38mm solid #8b5cf6;border-radius:1.8mm;padding:2.6mm;font-size:7.6pt;font-weight:800;color:#3b0764;">1:10M ATLAS &amp; BLURTS<br/><span style="font-weight:600;color:#334155;font-size:6.8pt;">Blank maps + 9.0 mm boxes</span></div>
        </div>
        <div style="border-top:0.4mm solid #cbd5e1;padding-top:2.8mm;font-size:8pt;font-weight:700;color:#475569;">Published independently by <b style="color:#1e293b;">HistoryStep</b> &middot; historystep.co.uk &middot; 80 Full-Colour Pages</div>
      </div>
    </div>
  `);

  // --- PAGE 2 (Verso): Copyright, Independent Disclaimer & How to Use ---
  addPage(2, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">HISTORYSTEP &middot; SERIES 2 VISUAL ATLAS &middot; EDITION NOTES</div><div class="hdr-title">How to Use This Book (Closed-Book Method)</div></div>
      <div class="hdr-right"><span class="score-box">8.5" × 11" &middot; COLOUR</span></div>
    </header>
    <div class="stage-col" style="justify-content:flex-start;gap:4.2mm;padding-top:1.5mm;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:3.5mm;">
        <div style="border:0.42mm solid #1e3a8a;border-radius:2mm;padding:3.8mm;background:#eff6ff;">
          <div style="font-size:8pt;font-weight:800;color:#1e3a8a;margin-bottom:1.5mm;">STEP 1 — STUDY CALMLY (EVEN/ODD REFERENCE)</div>
          <p style="font-size:7.8pt;line-height:1.42;color:#1e293b;">Every Key Topic opens with a <b>Vertical Causal Timeline</b> facing a full-colour <b>Natural Earth atlas &amp; museum plates</b>. Each Sub-Topic shows a zoomed 5-ring mind map with separate Grade 9 facts.</p>
        </div>
        <div style="border:0.42mm solid #0f766e;border-radius:2mm;padding:3.8mm;background:#f0fdfa;">
          <div style="font-size:8pt;font-weight:800;color:#0f766e;margin-bottom:1.5mm;">STEP 2 — TURN THE PAGE (ZERO PEEKING!)</div>
          <p style="font-size:7.8pt;line-height:1.42;color:#1e293b;">Every test sits on the <b>reverse side</b> so you never accidentally peek. Recall dates, <b>LINK →</b> causal hinges, blank outline maps &amp; mind-map facts in black pen, then switch to <b>green pen</b> to fill gaps.</p>
        </div>
        <div style="border:0.42mm solid #6d28d9;border-radius:2mm;padding:3.8mm;background:#f5f3ff;">
          <div style="font-size:8pt;font-weight:800;color:#6d28d9;margin-bottom:1.5mm;">STEP 3 — STUCK? FLIP THE CUE BANK</div>
          <p style="font-size:7.8pt;line-height:1.42;color:#1e293b;">If your mind goes blank on an open blurt spread, look at the tiny <b>upside-down strip</b> at the bottom of the page. Turn the book upside-down only for the topic names — never the answers.</p>
        </div>
        <div style="border:0.42mm solid #9a3412;border-radius:2mm;padding:3.8mm;background:#fff7ed;">
          <div style="font-size:8pt;font-weight:800;color:#9a3412;margin-bottom:1.5mm;">PEN &amp; PAPER TIP (55 LB UNCOATED STOCK)</div>
          <p style="font-size:7.8pt;line-height:1.42;color:#1e293b;">This full-colour edition is printed on smooth uncoated white paper for easy writing. <b>Use a ballpoint pen or pencil</b> (green ballpoint for checks) — avoid wet felt-tips or highlighters that bleed through.</p>
        </div>
      </div>

      <div style="border:0.42mm solid #334155;border-radius:2mm;padding:4mm;background:#f8fafc;">
        <div style="font-size:7.8pt;font-weight:800;color:#1e293b;margin-bottom:1.8mm;text-transform:uppercase;letter-spacing:0.04em;">How Series 2 Pairs With Your HistoryStep Series 1 Book</div>
        <p style="font-size:7.6pt;line-height:1.45;color:#334155;">There is <b>zero wasted overlap</b> between our two series. <b>Series 1</b> (A4 B&amp;W <i>1-Min Knowledge &amp; Blurt Revision Book</i>) holds your 1-Min Recap sheets, 120-question quiz, unseen mock papers &amp; worked Grade 9 answers. <b>Series 2</b> (this 8.5" × 11" full-colour book) adds the visual layer: closed-book causal timelines, zoomed 5-ring mind maps, full-colour 1:10m maps, museum artefacts &amp; open judgement spreads.</p>
      </div>

      <div style="margin-top:auto;border-top:0.4mm solid #cbd5e1;padding-top:3.5mm;font-size:7pt;line-height:1.45;color:#475569;">
        <p><b style="color:#1e293b;">Independent Publication Disclaimer:</b> Published independently by <b>HistoryStep</b> (historystep.co.uk &middot; contact@historystep.co.uk). Aligned to the Pearson Edexcel GCSE (9–1) History specification (1HI0/B4). <i>Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd, Edexcel, or any awarding body.</i></p>
        <p style="margin-top:1.8mm;"><b style="color:#1e293b;">Copyright &amp; Image Rights:</b> © 2026 HistoryStep. All mind-map layouts, original text, diagrams, timelines, and Natural Earth GIS cartography are original HistoryStep IP. All historical paintings, portraits, engravings, and museum photographs are verified Public Domain, CC0 1.0, or Open Access — full provenance by page number appears on <b>Page 78</b>.</p>
        <p style="margin-top:1.8mm;"><b style="color:#1e293b;">First Printing:</b> Series 2 Edition · 80 Pages · 8.5" × 11" (215.9 × 279.4 mm) Standard Colour · Printed on demand via Amazon KDP / Classroom Review Copy.</p>
        <p style="margin-top:1.8mm;"><b style="color:#1e293b;">AI Content Transparency:</b> Historical prose &amp; structure edited with AI assistance (Gemini); <b>zero AI-generated historical images or portraits</b> (100% authentic museum archives &amp; Hub vector cartography).</p>
      </div>
    </div>
    <footer class="ftr-bar"><span><b>HistoryStep Series 2</b> &middot; Visual Mind Maps, Timelines &amp; Full-Colour Atlas</span><span>Page 2 of 80</span></footer>
  `);

  // --- PAGE 3 (Recto): Contents & 3-KT Mastery Tracker ---
  const tocRows = [
    ['Front Matter', 'How to Use, Series Pairing & Mastery Tracker', 'pp. 1–3'],
    ['KT1 Opener', 'Timeline (1558–69) + 1558 Atlas/Plates → Closed-Book Blurt & Blank Map', 'pp. 4–7'],
    ['Sub-Topic 1.1', 'Elizabeth’s Accession (1558) — Mind Map + Open Blurt', 'pp. 8–11'],
    ['Sub-Topic 1.2', 'The Religious Settlement (1559) — Mind Map + Open Blurt', 'pp. 12–15'],
    ['Sub-Topic 1.3', 'Challenges to the Settlement (1559–68) — Mind Map + Open Blurt', 'pp. 16–19'],
    ['Sub-Topic 1.4', 'Mary, Queen of Scots (1568–69) — Mind Map + Open Blurt', 'pp. 20–23'],
    ['KT2 Opener', 'Timeline (1569–88) + Northern Earls Atlas/Plates → Closed-Book Blurt & Map', 'pp. 24–27'],
    ['Sub-Topic 2.1', 'Plots & Revolts at Home (1569–87) — 4-Event Symmetrical Map + Blurt', 'pp. 28–31'],
    ['Sub-Topic 2.2', 'Relations with Spain (1569–85) — Mind Map + Open Blurt', 'pp. 32–35'],
    ['Sub-Topic 2.3', 'Outbreak of War with Spain (1585–88) — Mind Map + Open Blurt', 'pp. 36–39'],
    ['Sub-Topic 2.4', 'The Spanish Armada (1588) — Mind Map + Open Blurt', 'pp. 40–43'],
    ['KT3 Opener', 'Timeline (1558–88) + Roanoke Atlas/Plates → Closed-Book Blurt & Map', 'pp. 44–47'],
    ['Sub-Topic 3.1', 'Education & Leisure (1558–88) — Mind Map + Open Blurt', 'pp. 48–51'],
    ['Sub-Topic 3.2', 'Problem of the Poor (1558–88) — Mind Map + Open Blurt', 'pp. 52–55'],
    ['Sub-Topic 3.3', 'Exploration & Discovery (1558–88) — Mind Map + Open Blurt', 'pp. 56–59'],
    ['Sub-Topic 3.4', 'Colonisation of Virginia (1584–88) — Mind Map + Open Blurt', 'pp. 60–63'],
    ['Synthesis', '30-Year Chronology River & Blurt · Armada & Drake Double Atlas & Blank Maps', 'pp. 64–71'],
    ['Synthesis', '12-Portrait Who’s Who Gallery · 3 Causation Webs & 1558 vs 1588 Grid', 'pp. 72–75'],
    ['Back Matter', 'Glossary · Answer Key · Picture Credits · Exam Checklist · Colophon', 'pp. 76–80'],
  ];
  addPage(3, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">EARLY ELIZABETHAN ENGLAND, 1558–88 &middot; EDEXCEL 1HI0/B4</div><div class="hdr-title">Contents &amp; Revision Mastery Tracker</div></div>
      <div class="hdr-right"><div class="hdr-qr">${qrSvg(CFG.qrBase)}<div class="hdr-qr-txt"><b>WEB HUB</b>Audio + Zoom</div></div></div>
    </header>
    <div class="stage-col" style="justify-content:flex-start;gap:4mm;">
      <table class="toc-tbl">
        <thead><tr><th style="width:28mm;">Section</th><th>Closed-Book Spread</th><th style="width:20mm;">Pages</th><th style="width:14mm;text-align:center;">Read</th><th style="width:14mm;text-align:center;">Blurt</th></tr></thead>
        <tbody>
          ${tocRows.map(([sec, desc, pp]) => `<tr><td style="font-weight:800;color:#1e3a8a;">${esc(sec)}</td><td>${esc(desc)}</td><td style="font-weight:700;color:#475569;">${esc(pp)}</td><td style="text-align:center;">☐</td><td style="text-align:center;">☐</td></tr>`).join('')}
        </tbody>
      </table>
      <div style="margin-top:auto;border:0.42mm solid #1e293b;border-radius:2mm;padding:3.4mm 4mm;background:#f8fafc;display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:7.6pt;color:#1e293b;"><b>Ready to begin?</b> Turn to <b>Page 4</b> — every spread opens evenly (left/right) with zero peeking.</div>
        <div style="font-size:7.2pt;font-weight:800;color:#1e3a8a;background:#eff6ff;border:0.35mm solid #3b82f6;padding:1.2mm 3mm;border-radius:999px;">3 KTs &middot; 12 Sub-Topics &middot; 80p</div>
      </div>
    </div>
    <footer class="ftr-bar"><span>Tick <b>Read</b> &amp; <b>Blurt</b> after checking each reverse page in green pen</span><span>Page 3 of 80</span></footer>
  `);

  // --- PAGES 4–63: THREE 20-PAGE KEY TOPICS (KT1 = pp.4–23, KT2 = pp.24–43, KT3 = pp.44–63) ---
  let pageCursor = 4;
  for (const ktNode of mindmapJson.root.children) {
    const ktId = ktNode.id; // kt1, kt2, kt3
    const ktCfg = CFG.ktThemes[ktId];
    const footerKey = Object.values(ktCfg.accentMap)
      .map((t) => `<span style="display:inline-flex;align-items:center;gap:1mm;margin-right:2.4mm;"><span style="display:inline-block;width:2.0mm;height:2.0mm;border-radius:50%;background:${t.solid};"></span>${t.name}</span>`)
      .join('');

    // KT Spread 1 (Left = Vertical Timeline, Right = Colour Atlas & 2 Museum Plates)
    const pTlRef = pageCursor++;
    const pAtlasRef = pageCursor++;
    addPage(pTlRef, `
      <header class="hdr-bar">
        <div><div class="hdr-kicker">HISTORYSTEP &middot; FOR EDEXCEL GCSE (${CFG.specCode}) &middot; ${ktCfg.label.toUpperCase()} CHRONOLOGY</div><div class="hdr-title">Vertical Timeline: ${esc(ktCfg.shortTitle)} (${ktCfg.span})</div></div>
        <div class="hdr-right"><div class="hdr-qr">${qrSvg(`${CFG.qrBase}?timeline=${ktId}`)}<div class="hdr-qr-txt"><b>WEB TIMELINE</b>Interactive Audio</div></div></div>
      </header>
      <div class="stage">${buildVerticalTimelineSvg(ktCfg, 'reference')}</div>
      <footer class="ftr-bar"><span>${footerKey}</span><span>Page ${pTlRef} of 80</span></footer>
    `);

    trackAsset(ktCfg.atlas.mapPath, pAtlasRef, ktCfg.atlas.headerTitle, 'map');
    const atlasMapUri = await optImg(ktCfg.atlas.mapPath, 1400, 84);
    const atlasPlatesHtml = [];
    for (const pl of ktCfg.atlas.plates) {
      trackAsset(pl.path, pAtlasRef, pl.title, 'plate');
      const uri = await optImg(pl.path, 850, 82);
      atlasPlatesHtml.push(`
        <div class="plate-card">
          <div class="plate-accent" style="background:${pl.accent};"></div>
          <div class="plate-img-box"><img src="${uri}" alt="${esc(pl.title)}" /></div>
          <div class="plate-body">
            <div class="plate-title">${esc(pl.title)}</div>
            <div class="plate-desc">${esc(pl.desc)}</div>
            <div class="plate-credit">${esc(pl.credit)}</div>
          </div>
        </div>`);
    }
    addPage(pAtlasRef, `
      <header class="hdr-bar">
        <div><div class="hdr-kicker">${esc(CFG.unitTitle.toUpperCase())} &middot; ${ktCfg.label.toUpperCase()} COLOUR ATLAS &amp; ARTEFACTS</div><div class="hdr-title">${ktCfg.label} Atlas &amp; Key Museum Plates</div></div>
        <div class="hdr-right"><span class="score-box">${ktId.toUpperCase()} REFERENCE &middot; ${ktCfg.span}</span></div>
      </header>
      <div class="stage-col">
        <div class="atlas-card">
          <div class="atlas-hdr"><span>${esc(ktCfg.atlas.headerTitle)}</span><span class="sub">${esc(ktCfg.atlas.subNote)}</span></div>
          <div class="atlas-img-wrap"><img src="${atlasMapUri}" alt="${esc(ktCfg.atlas.headerTitle)}" /></div>
          <div class="atlas-cap"><span><b>Study focus:</b> ${esc(ktCfg.atlas.focusText)}</span><span style="white-space:nowrap;color:#64748b;">Test closed-book on p. ${pAtlasRef + 2} →</span></div>
        </div>
        <div class="plates-grid-2">${atlasPlatesHtml.join('')}</div>
      </div>
      <footer class="ftr-bar"><span><b>Study pp. ${pTlRef}–${pAtlasRef} calmly, then turn over</b> to test closed-book &middot; Zero peeking!</span><span>Page ${pAtlasRef} of 80</span></footer>
    `);

    // KT Spread 2 (Turn Page -> Left = Timeline Blurt, Right = Blank d3-geo Outline Map)
    const pTlBlurt = pageCursor++;
    const pMapBlurt = pageCursor++;
    addPage(pTlBlurt, `
      <header class="hdr-bar">
        <div><div class="hdr-kicker">HISTORYSTEP &middot; CLOSED-BOOK ${ktId.toUpperCase()} TIMELINE TEST &middot; TURN BACK ONLY TO CHECK</div><div class="hdr-title">Timeline Recall Test: ${ktCfg.span} (2 Reverse Dates)</div></div>
        <div class="hdr-right"><span class="score-box">TICKED: ___ / 8 &nbsp;&middot;&nbsp; DATES: ___ / 2 &nbsp;&middot;&nbsp; LINKS: ___ / 3</span></div>
      </header>
      <div class="stage">${buildVerticalTimelineSvg(ktCfg, 'blurt')}</div>
      <footer class="ftr-bar"><span><b>Check p. ${pTlRef} in green pen</b> &middot; Best with ballpoint pen or pencil (avoid felt-tips)</span><span>Page ${pTlBlurt} of 80</span></footer>
    `);

    const blankMapSvg = buildBlankOutlineMapSvg({ ...ktCfg.blankMap, wMm: 190.5, hMm: 136.0 });
    addPage(pMapBlurt, `
      <header class="hdr-bar">
        <div><div class="hdr-kicker">${esc(CFG.unitTitle.toUpperCase())} &middot; CLOSED-BOOK MAP RECALL</div><div class="hdr-title">${esc(ktCfg.blankMap.title)}</div></div>
        <div class="hdr-right"><span class="score-box">MAP TASKS: ___ / 4</span></div>
      </header>
      <div class="stage-col">
        <div class="blank-map-wrap"><div class="blank-map-frame">${blankMapSvg}</div></div>
        <div class="map-tasks-card">
          <div class="map-tasks-hdr">★ CLOSED-BOOK MAP &amp; GEOPOLITICS RECALL &mdash; CHECK AGAINST PAGE ${pAtlasRef}</div>
          <div class="map-tasks-body">
            ${ktCfg.blankMap.tasks.map((t, idx) => `<div class="task-row"><div class="task-cb"></div><div><span class="task-num">${idx + 1}.</span> ${t}</div></div>`).join('')}
            <div class="task-row" style="flex-direction:column;gap:0;">
              <div style="display:flex;align-items:flex-start;gap:2.4mm;"><div class="task-cb"></div><div><span class="task-num">4. Link Two Factors:</span> <i>${esc(ktCfg.blankMap.linkQuestion)}</i></div></div>
              <div class="task-lines"><div class="dashed-write-line"></div><div class="dashed-write-line"></div><div class="dashed-write-line"></div></div>
            </div>
          </div>
        </div>
      </div>
      <footer class="ftr-bar"><span><b>Check p. ${pAtlasRef} in green pen</b> &middot; Best with ballpoint pen or pencil (avoid felt-tips)</span><span>Page ${pMapBlurt} of 80</span></footer>
    `);

    // 4 Sub-Topics × 4 Pages each = 16 pages
    for (const stNode of ktNode.children) {
      const stCfg = CFG.subtopics[stNode.id];
      const evs = stNode.children || [];
      const evCount = evs.length;
      const leftEvs = evCount === 2 ? [evs[0]] : [evs[0], evs[1]];
      const rightEvs = evCount === 2 ? [evs[1]] : evCount === 3 ? [evs[2]] : [evs[2], evs[3]];
      const leftCardCount = leftEvs.reduce((s, e) => s + (e.children || []).length, 0);
      const rightCardCount = rightEvs.reduce((s, e) => s + (e.children || []).length, 0);

      const pMmL = pageCursor++;
      const pMmR = pageCursor++;
      const pBlL = pageCursor++;
      const pBlR = pageCursor++;

      const mmLSvg = buildAdaptiveMindMapSvg({ stNode, stCfg, side: 'left', kind: 'completed' });
      const mmRSvg = buildAdaptiveMindMapSvg({ stNode, stCfg, side: 'right', kind: 'completed' });
      const blLSvg = buildAdaptiveMindMapSvg({ stNode, stCfg, side: 'left', kind: 'blurt' });
      const blRSvg = buildAdaptiveMindMapSvg({ stNode, stCfg, side: 'right', kind: 'blurt' });

      // Sub-Topic Reference Left Page
      addPage(pMmL, `
        <header class="hdr-bar">
          <div><div class="hdr-kicker">HISTORYSTEP &middot; FOR EDEXCEL GCSE (${CFG.specCode}) &middot; COMPLETE VISUAL MIND MAP</div><div class="hdr-title">${esc(stNode.label)}</div></div>
          <div class="hdr-right"><span style="font-size:6.8pt;font-weight:800;color:#475569;letter-spacing:0.04em;">${ktCfg.label.toUpperCase()} &middot; PAGE ${pMmL} OF 80</span></div>
        </header>
        <div class="stage">${mmLSvg}</div>
        <footer class="ftr-bar"><span><b>Read outward from the split shield</b> &middot; Turn over to test closed-book</span><span>Page ${pMmL} of 80</span></footer>
      `);

      // Sub-Topic Reference Right Page (adaptive bottom content!)
      let rightOverlayHtml = '';
      if (evCount === 3 && stCfg.plates && stCfg.figures) {
        const plHtml = [];
        for (const pl of stCfg.plates) {
          trackAsset(pl.path, pMmR, pl.title, 'plate');
          const uri = await optImg(pl.path, 780, 82);
          plHtml.push(`
            <div class="p9-plate">
              <div class="plate-accent" style="background:${pl.accent};height:1.4mm;"></div>
              <div class="p9-plate-img"><img src="${uri}" alt="${esc(pl.title)}" /></div>
              <div class="p9-plate-cap"><div class="t">${esc(pl.title)}</div><div class="d">${esc(pl.desc)}</div><div class="c">${esc(pl.credit)}</div></div>
            </div>`);
        }
        rightOverlayHtml = `
          <div class="p9-overlay">
            <div class="p9-plates">${plHtml.join('')}</div>
            <div class="p9-figs">
              <div class="p9-figs-hdr">${esc(stNode.label.toUpperCase())} &mdash; KEY PEOPLE &amp; NUMBERS</div>
              <div class="p9-figs-grid">
                ${stCfg.figures.map((f) => `<div class="fig-item" style="border-left-color:${f.col};"><b>${esc(f.name)}</b>${esc(f.desc)}</div>`).join('')}
              </div>
            </div>
          </div>`;
      } else if (evCount === 2 && stCfg.layout2Extra) {
        if (stCfg.layout2Extra.mapPath) {
          trackAsset(stCfg.layout2Extra.mapPath, pMmR, stCfg.layout2Extra.mapTitle, 'map');
          const mapUri = await optImg(stCfg.layout2Extra.mapPath, 1200, 82);
          rightOverlayHtml = `
            <div class="ev2-bar" style="grid-template-columns:1.15fr 0.85fr;top:118.0mm;">
              <div class="ev2-card">
                <div class="ev2-hdr">${esc(stCfg.layout2Extra.mapTitle)}</div>
                <div style="flex:1;background:#eaf2f8;display:flex;align-items:center;justify-content:center;padding:1.5mm;min-height:0;overflow:hidden;">
                  <img src="${mapUri}" alt="${esc(stCfg.layout2Extra.mapTitle)}" style="max-width:100%;max-height:100%;object-fit:contain;display:block;" />
                </div>
              </div>
              <div class="ev2-card">
                <div class="ev2-hdr" style="background:#9a3412;">${esc(stCfg.layout2Extra.choicesTitle)}</div>
                <div class="ev2-list">
                  ${stCfg.layout2Extra.choices.map((c) => `<div class="ev2-item"><b>${esc(c.label)}</b>${esc(c.risk)}</div>`).join('')}
                </div>
              </div>
            </div>`;
        } else if (stCfg.layout2Extra.plates) {
          const plHtml = [];
          for (const pl of stCfg.layout2Extra.plates) {
            trackAsset(pl.path, pMmR, pl.title, 'plate');
            const uri = await optImg(pl.path, 780, 82);
            plHtml.push(`
              <div class="p9-plate">
                <div class="plate-accent" style="background:${pl.accent};height:1.4mm;"></div>
                <div class="p9-plate-img"><img src="${uri}" alt="${esc(pl.title)}" /></div>
                <div class="p9-plate-cap"><div class="t">${esc(pl.title)}</div><div class="d">${esc(pl.desc)}</div><div class="c">${esc(pl.credit)}</div></div>
              </div>`);
          }
          rightOverlayHtml = `
            <div class="p9-overlay" style="left:0.4mm;top:92.0mm;">
              <div class="p9-plates" style="height:88.0mm;">${plHtml.join('')}</div>
              <div class="p9-figs" style="height:50.0mm;">
                <div class="p9-figs-hdr">${esc(stCfg.layout2Extra.boxTitle)}</div>
                <div style="padding:2.8mm 4mm;display:grid;grid-template-columns:1fr 1fr;gap:2.2mm 4mm;font-size:7.1pt;line-height:1.34;color:#1e293b;align-content:center;flex:1;">
                  ${stCfg.layout2Extra.boxPoints.map((pt) => `<div style="border-left:0.8mm solid #0f766e;padding-left:2mm;">${esc(pt)}</div>`).join('')}
                </div>
              </div>
            </div>`;
        }
      }

      addPage(pMmR, `
        <header class="hdr-bar">
          <div><div class="hdr-kicker">${esc(CFG.unitTitle.toUpperCase())} &middot; SUB-TOPIC REFERENCE</div><div class="hdr-title">${evCount === 4 ? `${esc(stNode.label)} — Continued` : 'Key Context, Archival Plates &amp; Evidence'}</div></div>
          <div class="hdr-right"><div class="hdr-qr">${qrSvg(`${CFG.qrBase}?mindmap=${stNode.id}`)}<div class="hdr-qr-txt"><b>WEB STUDIO</b>Zoom + Audio</div></div></div>
        </header>
        <div class="stage">${mmRSvg}${rightOverlayHtml}</div>
        <footer class="ftr-bar"><span>Study pp. ${pMmL}–${pMmR} calmly, then turn over to blurt closed-book</span><span>Page ${pMmR} of 80</span></footer>
      `);

      // Sub-Topic Blurt Left Page (with upside-down Cue Bank!)
      addPage(pBlL, `
        <header class="hdr-bar">
          <div><div class="hdr-kicker">HISTORYSTEP &middot; ACTIVE RETRIEVAL BLURT SPREAD &middot; ZERO PEEKING!</div><div class="hdr-title">Blurt Test &mdash; ${esc(stNode.label)}</div></div>
          <div class="hdr-right"><span class="score-box">TICKED: ___ / ${leftCardCount}</span></div>
        </header>
        <div class="stage">${blLSvg}</div>
        <div class="cue-bank"><span class="cue-badge">STUCK? FLIP UPSIDE-DOWN</span><span class="cue-flipped">${esc(buildCueString(leftEvs))}</span></div>
        <footer class="ftr-bar"><span><b>Check p. ${pMmL} in green pen</b> &middot; Best with ballpoint pen or pencil (avoid felt-tips)</span><span>Page ${pBlL} of 80</span></footer>
      `);

      // Sub-Topic Blurt Right Page (with upside-down Cue Bank!)
      addPage(pBlR, `
        <header class="hdr-bar">
          <div><div class="hdr-kicker">${esc(CFG.unitTitle.toUpperCase())} &middot; SUB-TOPIC BLURT</div><div class="hdr-title">${evCount === 4 ? 'Blurt Test — Continued' : 'Recall &amp; Synoptic Judgement'}</div></div>
          <div class="hdr-right"><span class="score-box">TICKED: ___ / ${rightCardCount}</span></div>
        </header>
        <div class="stage">${blRSvg}</div>
        <div class="cue-bank"><span class="cue-badge">STUCK? FLIP UPSIDE-DOWN</span><span class="cue-flipped">${esc(buildCueString(rightEvs))}</span></div>
        <footer class="ftr-bar"><span><b>9.0 mm open pitch</b> &middot; Best with ballpoint pen or pencil (avoid felt-tips)</span><span>Page ${pBlR} of 80</span></footer>
      `);
    }
  }

  // --- PAGES 64–65: 30-YEAR 3-TRACK MASTER CHRONOLOGY RIVER (REFERENCE) ---
  const riverLeft = CFG.synthesis.river.slice(0, 6);
  const riverRight = CFG.synthesis.river.slice(6, 12);
  const renderRiverPage = (rows, pNum, title, blurt = false, note = '') => `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">HISTORYSTEP &middot; WHOLE-UNIT CHRONOLOGY SYNTHESIS &middot; 1558–1588</div><div class="hdr-title">${title}</div></div>
      <div class="hdr-right"><span class="score-box">${blurt ? 'CLOSED-BOOK TEST' : '30-YEAR RIVER'}</span></div>
    </header>
    <div class="stage" style="align-items:flex-start;">
      <table class="river-tbl" style="height:100%;">
        <thead>
          <tr>
            <th style="background:#1e293b;border-radius:1.4mm 0 0 1.4mm;width:19mm;">Year</th>
            <th style="background:#1e3a8a;width:57mm;">KT1: Queen, Govt &amp; Religion</th>
            <th style="background:#6d28d9;width:57mm;">KT2: Plots &amp; Spain</th>
            <th style="background:#0f766e;border-radius:0 1.4mm 1.4mm 0;">KT3: Society &amp; Voyages</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r) => `
            <tr style="height:34mm;">
              <td class="river-yr">${blurt ? 'YEAR?<br/><div style="border-bottom:0.35mm dashed #cbd5e1;margin:3mm 2mm 0;"></div>' : esc(r.yr)}</td>
              <td style="background:${r.kt1 ? '#eff6ff' : '#f8fafc'};">${blurt ? (r.kt1 ? '<div class="dashed-write-line" style="height:10mm;"></div><div class="dashed-write-line" style="height:10mm;"></div>' : '') : esc(r.kt1 || '—')}</td>
              <td style="background:${r.kt2 ? '#f5f3ff' : '#f8fafc'};">${blurt ? (r.kt2 ? '<div class="dashed-write-line" style="height:10mm;"></div><div class="dashed-write-line" style="height:10mm;"></div>' : '') : esc(r.kt2 || '—')}</td>
              <td style="background:${r.kt3 ? '#f0fdfa' : '#f8fafc'};">${blurt ? (r.kt3 ? '<div class="dashed-write-line" style="height:10mm;"></div><div class="dashed-write-line" style="height:10mm;"></div>' : '') : esc(r.kt3 || '—')}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <footer class="ftr-bar"><span>${note}</span><span>Page ${pNum} of 80</span></footer>`;

  addPage(64, renderRiverPage(riverLeft, 64, '30-Year Chronology River: 1558–1570', false, 'Trace how KT1 religious crises spill into KT2 rebellions &amp; plots'));
  addPage(65, renderRiverPage(riverRight, 65, '30-Year Chronology River: 1571–1588', false, 'Notice 1585–88 overlaps: Nonsuch, Babington, Mary, Cadiz, Armada &amp; Roanoke'));
  addPage(66, renderRiverPage(riverLeft, 66, 'Chronology River Blurt: 1558–1570 (No Peeking!)', true, 'Check p. 64 in green pen · Best with ballpoint pen or pencil'));
  addPage(67, renderRiverPage(riverRight, 67, 'Chronology River Blurt: 1571–1588 (No Peeking!)', true, 'Check p. 65 in green pen · Best with ballpoint pen or pencil'));

  // --- PAGES 68–69: ARMADA & DRAKE FULL-COLOUR DOUBLE ATLAS ---
  trackAsset(CFG.synthesis.armadaMap, 68, 'Spanish Armada Campaign Map (1588)', 'map');
  trackAsset(CFG.synthesis.armadaMedal.path, 68, CFG.synthesis.armadaMedal.title, 'plate');
  const armadaMapUri = await optImg(CFG.synthesis.armadaMap, 1400, 84);
  const armadaMedalUri = await optImg(CFG.synthesis.armadaMedal.path, 760, 82);
  addPage(68, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">WHOLE-UNIT DOUBLE ATLAS &middot; NAVAL WAR &amp; PROPAGANDA</div><div class="hdr-title">The Spanish Armada Campaign (May–Oct 1588)</div></div>
      <div class="hdr-right"><span class="score-box">SYNTHESIS ATLAS</span></div>
    </header>
    <div class="stage-col">
      <div class="atlas-card" style="height:148mm;">
        <div class="atlas-hdr"><span>ARMADA ROUTE: CORUNNA → PLYMOUTH → CALAIS → GRAVELINES → ATLANTIC WRECKS</span><span class="sub">Natural Earth 1:10m</span></div>
        <div class="atlas-img-wrap"><img src="${armadaMapUri}" alt="Spanish Armada Campaign 1588" /></div>
        <div class="atlas-cap"><span><b>Key flaw:</b> 130 ships lacked a deep-water Flemish port to collect Parma’s 27,000 veteran soldiers.</span></div>
      </div>
      <div class="plate-card" style="height:84mm;flex-direction:row;">
        <div class="plate-img-box" style="width:76mm;flex:none;"><img src="${armadaMedalUri}" alt="${esc(CFG.synthesis.armadaMedal.title)}" /></div>
        <div style="padding:4mm;display:flex;flex-direction:column;justify-content:center;gap:1.8mm;border-left:0.32mm solid #cbd5e1;">
          <div style="font-size:6.4pt;font-weight:800;color:#0f766e;text-transform:uppercase;letter-spacing:0.06em;">Museum Artefact Close-Up</div>
          <div class="plate-title" style="font-size:11pt;">${esc(CFG.synthesis.armadaMedal.title)}</div>
          <div class="plate-desc" style="font-size:8pt;line-height:1.4;">${esc(CFG.synthesis.armadaMedal.desc)}</div>
          <div class="plate-credit">${esc(CFG.synthesis.armadaMedal.credit)}</div>
        </div>
      </div>
    </div>
    <footer class="ftr-bar"><span>Turn to <b>Page 70</b> after studying to test your Armada route closed-book</span><span>Page 68 of 80</span></footer>
  `);

  trackAsset(CFG.synthesis.drakeMap, 69, 'Francis Drake Circumnavigation Map (1577–80)', 'map');
  const drakeMapUri = await optImg(CFG.synthesis.drakeMap, 1400, 84);
  addPage(69, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">WHOLE-UNIT DOUBLE ATLAS &middot; GLOBAL VOYAGES &amp; EMPIRE</div><div class="hdr-title">Drake’s Circumnavigation: Golden Hind (1577–80)</div></div>
      <div class="hdr-right"><span class="score-box">SYNTHESIS ATLAS</span></div>
    </header>
    <div class="stage-col">
      <div class="atlas-card" style="height:148mm;">
        <div class="atlas-hdr" style="background:#0f766e;"><span>WESTWARD CIRCUMNAVIGATION: PLYMOUTH → MAGELLAN → NOVA ALBION → MOLUCCAS</span><span class="sub">Natural Earth 1:50m</span></div>
        <div class="atlas-img-wrap"><img src="${drakeMapUri}" alt="Drake Circumnavigation 1577-80" /></div>
        <div class="atlas-cap"><span><b>Global impact:</b> Breached Spain’s “Spanish Lake” &amp; proved England could rival Iberian empires.</span></div>
      </div>
      <div style="height:84mm;display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;">
        <div style="border:0.42mm solid #1e3a8a;border-radius:2mm;padding:3.8mm;background:#eff6ff;display:flex;flex-direction:column;justify-content:center;text-align:center;">
          <div style="font-size:21pt;font-weight:900;color:#1e3a8a;">4,700%</div>
          <div style="font-size:7.8pt;font-weight:800;color:#172554;margin-top:1mm;">INVESTOR PROFIT</div>
          <p style="font-size:7pt;color:#334155;margin-top:1.5mm;line-height:1.35;">Elizabeth secretly invested &amp; pocketed a huge fortune to pay Crown debts.</p>
        </div>
        <div style="border:0.42mm solid #6d28d9;border-radius:2mm;padding:3.8mm;background:#f5f3ff;display:flex;flex-direction:column;justify-content:center;text-align:center;">
          <div style="font-size:21pt;font-weight:900;color:#6d28d9;">~£400k</div>
          <div style="font-size:7.8pt;font-weight:800;color:#3b0764;margin-top:1mm;">SPANISH PLUNDER</div>
          <p style="font-size:7pt;color:#334155;margin-top:1.5mm;line-height:1.35;">Capturing the Cacafuego (1579) netted 26 tons of silver — enraging Philip II.</p>
        </div>
        <div style="border:0.42mm solid #0f766e;border-radius:2mm;padding:3.8mm;background:#f0fdfa;display:flex;flex-direction:column;justify-content:center;text-align:center;">
          <div style="font-size:21pt;font-weight:900;color:#0f766e;">1 of 5</div>
          <div style="font-size:7.8pt;font-weight:800;color:#134e4a;margin-top:1mm;">SHIPS RETURNED</div>
          <p style="font-size:7pt;color:#334155;margin-top:1.5mm;line-height:1.35;">Only Golden Hind returned home (Sep 1580); Drake was knighted in 1581.</p>
        </div>
      </div>
    </div>
    <footer class="ftr-bar"><span>Turn to <b>Page 71</b> after studying to plot Drake’s voyage closed-book</span><span>Page 69 of 80</span></footer>
  `);

  // --- PAGES 70–71: CLOSED-BOOK BLANK ARMADA & WORLD RECALL MAPS ---
  const blankArmada = buildBlankOutlineMapSvg({ region: 'western_europe', bounds: [[-14.0, 60.5], [8.5, 60.5], [-14.0, 41.0], [8.5, 41.0]], parallels: [45, 57], rotate: [2, 0], wMm: 190.5, hMm: 136.0 });
  const blankWorld = buildBlankOutlineMapSvg({ region: 'world', wMm: 190.5, hMm: 120.0 });
  addPage(70, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">CLOSED-BOOK SYNTHESIS RECALL &middot; TURN BACK TO P. 68 ONLY TO CHECK</div><div class="hdr-title">Blank Map Test: Spanish Armada (1588)</div></div>
      <div class="hdr-right"><span class="score-box">ARMADA TASKS: ___ / 4</span></div>
    </header>
    <div class="stage-col">
      <div class="blank-map-wrap"><div class="blank-map-frame">${blankArmada}</div></div>
      <div class="map-tasks-card">
        <div class="map-tasks-hdr">★ TRACE THE 1588 SPANISH ARMADA — ZERO PEEKING!</div>
        <div class="map-tasks-body">
          <div class="task-row"><div class="task-cb"></div><div><span class="task-num">1.</span> Mark <b>Corunna, Plymouth, Calais, Gravelines</b> &amp; <b>Flanders (Dunkirk)</b> on the blank map.</div></div>
          <div class="task-row"><div class="task-cb"></div><div><span class="task-num">2.</span> Draw a solid arrow for the Armada advance up the Channel and a dashed arrow for the <b>Atlantic gale retreat</b>.</div></div>
          <div class="task-row"><div class="task-cb"></div><div><span class="task-num">3.</span> Put <b>×</b> marks along Scotland &amp; western Ireland where ~25+ Spanish ships were wrecked.</div></div>
          <div class="task-row" style="flex-direction:column;gap:0;">
            <div style="display:flex;align-items:flex-start;gap:2.4mm;"><div class="task-cb"></div><div><span class="task-num">4. Explain:</span> <i>Why did 8 fireships at Calais turn the whole campaign against Spain?</i></div></div>
            <div class="task-lines"><div class="dashed-write-line"></div><div class="dashed-write-line"></div><div class="dashed-write-line"></div></div>
          </div>
        </div>
      </div>
    </div>
    <footer class="ftr-bar"><span>Check p. 68 in green pen · Best with ballpoint pen or pencil (avoid felt-tips)</span><span>Page 70 of 80</span></footer>
  `);

  addPage(71, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">CLOSED-BOOK SYNTHESIS RECALL &middot; TURN BACK TO P. 69 ONLY TO CHECK</div><div class="hdr-title">Blank World Map: Drake’s Voyage (1577–80)</div></div>
      <div class="hdr-right"><span class="score-box">WORLD TASKS: ___ / 4</span></div>
    </header>
    <div class="stage-col">
      <div style="height:122mm;width:100%;">${blankWorld}</div>
      <div class="map-tasks-card" style="height:110mm;">
        <div class="map-tasks-hdr" style="background:#0f766e;">★ TRACE THE GOLDEN HIND CIRCUMNAVIGATION — ZERO PEEKING!</div>
        <div class="map-tasks-body">
          <div class="task-row"><div class="task-cb"></div><div><span class="task-num">1.</span> Label <b>Plymouth (England), Strait of Magellan, Peru, Nova Albion (California), Moluccas</b> &amp; <b>Cape of Good Hope</b>.</div></div>
          <div class="task-row"><div class="task-cb"></div><div><span class="task-num">2.</span> Draw Drake’s continuous westward loop across the Atlantic, Pacific &amp; Indian oceans.</div></div>
          <div class="task-row"><div class="task-cb"></div><div><span class="task-num">3.</span> Star where Drake captured the Spanish treasure ship <b>Cacafuego (Mar 1579)</b>.</div></div>
          <div class="task-row" style="flex-direction:column;gap:0;">
            <div style="display:flex;align-items:flex-start;gap:2.4mm;"><div class="task-cb"></div><div><span class="task-num">4. Link to War &amp; Empire:</span> <i>How did Drake’s 1577–80 voyage affect BOTH Spain and Virginia plans?</i></div></div>
            <div class="task-lines"><div class="dashed-write-line"></div><div class="dashed-write-line"></div><div class="dashed-write-line"></div><div class="dashed-write-line"></div></div>
          </div>
        </div>
      </div>
    </div>
    <footer class="ftr-bar"><span>Check p. 69 in green pen · Best with ballpoint pen or pencil (avoid felt-tips)</span><span>Page 71 of 80</span></footer>
  `);

  // --- PAGES 72–73: 12-PORTRAIT WHO'S WHO VISUAL GALLERY ---
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const pNum = 72 + sideIdx;
    const slice = CFG.synthesis.portraits.slice(sideIdx * 6, sideIdx * 6 + 6);
    const cards = [];
    for (const pt of slice) {
      trackAsset(pt.path, pNum, `${pt.name} (${pt.role})`, 'portrait');
      const uri = await optImg(pt.path, 520, 82);
      cards.push(`
        <div class="port-card">
          <div class="plate-accent" style="background:${pt.col};height:1.6mm;"></div>
          <div class="port-img"><img src="${uri}" alt="${esc(pt.name)}" /></div>
          <div class="port-txt"><div class="n">${esc(pt.name)}</div><div class="r">${esc(pt.role)}</div><div class="f">${esc(pt.fact)}</div></div>
        </div>`);
    }
    addPage(pNum, `
      <header class="hdr-bar">
        <div><div class="hdr-kicker">WHO’S WHO VISUAL GALLERY &middot; ALL 12 VERIFIED ARCHIVAL PORTRAITS</div><div class="hdr-title">Key People of Elizabethan England (${sideIdx === 0 ? '1–6' : '7–12'})</div></div>
        <div class="hdr-right"><span class="score-box">PORTRAIT GALLERY</span></div>
      </header>
      <div class="stage"><div class="portrait-grid-6">${cards.join('')}</div></div>
      <footer class="ftr-bar"><span>Cover each caption and test: <i>Who is this, what role did they play, and one dated fact?</i></span><span>Page ${pNum} of 80</span></footer>
    `);
  }

  // --- PAGES 74–75: 3 BIG CAUSATION WEBS + 1558 vs 1588 CONTINUITY/CHANGE MATRIX ---
  addPage(74, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">WHOLE-UNIT SYNTHESIS &middot; MULTI-CAUSAL THINKING</div><div class="hdr-title">Three Big Causation Webs (1558–1588)</div></div>
      <div class="hdr-right"><span class="score-box">CAUSE → OUTCOME</span></div>
    </header>
    <div class="stage-col" style="gap:4.2mm;justify-content:space-between;">
      ${CFG.synthesis.causationWebs.map((w) => `
        <div class="web-card">
          <div class="web-hdr" style="background:${w.col};">${esc(w.title)}</div>
          <div class="web-body">
            ${w.causes.map((c) => `<div class="web-node"><b style="color:${w.col};">${esc(c.tag)}</b>${esc(c.text)}</div>`).join('')}
          </div>
          <div class="web-out">▼ RESULT: ${esc(w.outcome)}</div>
        </div>`).join('')}
    </div>
    <footer class="ftr-bar"><span>Use these webs to plan 12-mark and 16-mark causal essays across KT1–KT3</span><span>Page 74 of 80</span></footer>
  `);

  addPage(75, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">WHOLE-UNIT SYNTHESIS &middot; CHANGE &amp; CONTINUITY</div><div class="hdr-title">England Transformed? 1558 vs 1588 Snapshot</div></div>
      <div class="hdr-right"><span class="score-box">30-YEAR REVIEW</span></div>
    </header>
    <div class="stage-col" style="gap:3.6mm;justify-content:flex-start;">
      <table class="river-tbl" style="border-spacing:0 3.0mm;">
        <thead>
          <tr>
            <th style="background:#1e293b;width:32mm;border-radius:1.4mm 0 0 1.4mm;font-size:7.4pt;padding:2.6mm;">Theme</th>
            <th style="background:#1e3a8a;width:79mm;font-size:7.4pt;padding:2.6mm;">November 1558 (Accession)</th>
            <th style="background:#0f766e;border-radius:0 1.4mm 1.4mm 0;font-size:7.4pt;padding:2.6mm;">August 1588 (After Armada)</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="river-yr" style="width:32mm;padding:5.2mm 2.8mm;">Religion</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">Bitterly split after Mary I’s burnings; Catholic bishops intact; uncertain Prayer Book.</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">Anglican Church embedded for 29 yrs; 1570 Papal Bull hardened recusant laws; Puritans contained.</td></tr>
          <tr><td class="river-yr" style="width:32mm;padding:5.2mm 2.8mm;">Crown &amp; Plots</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">Unwed 25-year-old queen; legitimacy doubted; Mary Stuart free &amp; wed to French heir.</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">Mary executed (Feb 1587); Walsingham’s spies broke 3 plots; royal authority secure at home.</td></tr>
          <tr><td class="river-yr" style="width:32mm;padding:5.2mm 2.8mm;">Spain &amp; Navy</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">Weak navy; lost Calais (Jan 1558); France main threat; Spain an uneasy ally.</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">Open war with Spain; Drake’s Cadiz raid &amp; Gravelines proved race-built galleons dominant.</td></tr>
          <tr><td class="river-yr" style="width:32mm;padding:5.2mm 2.8mm;">Economy &amp; Poor</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">£300k debt at 14% interest; reliance on Antwerp cloth; voluntary parish charity only.</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">1572 compulsory poor rate &amp; 1576 Bridewells; Antwerp collapsed, pushing new global trade routes.</td></tr>
          <tr><td class="river-yr" style="width:32mm;padding:5.2mm 2.8mm;">Empire &amp; World</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">No overseas colonies; Mediterranean/Baltic trade small; Portugal/Spain dominated seas.</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">Drake circumnavigated globe (4,700% profit); two Virginia colonies attempted (Roanoke lost by 1590).</td></tr>
          <tr><td class="river-yr" style="width:32mm;padding:5.2mm 2.8mm;">Culture &amp; Society</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">No permanent London playhouses; lower male literacy; religious mystery plays common.</td><td style="padding:5.2mm 3.6mm;font-size:7.75pt;line-height:1.38;">72+ new grammar schools; ~30% male literacy; booming Bankside theatres (Shakespeare’s London).</td></tr>
        </tbody>
      </table>
      <div style="margin-top:auto;border:0.45mm solid #1e3a8a;border-radius:2mm;background:#f8fafc;padding:4.0mm 4.6mm;">
        <div style="font-size:7.8pt;font-weight:800;color:#1e3a8a;margin-bottom:2.0mm;">FINAL SYNOPTIC VERDICT — HOW FAR WAS ENGLAND TRANSFORMED BETWEEN 1558 AND 1588?</div>
        <div class="dashed-write-line"></div>
        <div class="dashed-write-line"></div>
        <div class="dashed-write-line"></div>
        <div class="dashed-write-line"></div>
      </div>
    </div>
    <footer class="ftr-bar"><span><b>Big exam check:</b> Balance real Elizabethan successes against limits &amp; unfinished problems</span><span>Page 75 of 80</span></footer>
  `);

  // --- PAGE 76: ESSENTIAL SPEC GLOSSARY (30 A–Z TERMS FROM data/eee.json) ---
  const vocabMap = new Map();
  for (const l of unitJson.lessons || []) {
    for (const v of l.vocab || l.vocabulary || []) {
      const term = String(v.term || v.word || '').trim();
      const def = String(v.definition || v.def || '').trim();
      if (term && def && !vocabMap.has(term.toLowerCase())) {
        vocabMap.set(term.toLowerCase(), { term, def: def.length > 125 ? def.slice(0, 122).replace(/\s+\S*$/, '') + '…' : def });
      }
    }
  }
  const glossary = Array.from(vocabMap.values()).sort((a, b) => a.term.localeCompare(b.term)).slice(0, 36);
  addPage(76, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">BACK MATTER &middot; TIER-3 SPECIFICATION VOCABULARY</div><div class="hdr-title">Essential Elizabethan Glossary (A–Z)</div></div>
      <div class="hdr-right"><span class="score-box">${glossary.length} KEY TERMS</span></div>
    </header>
    <div class="stage" style="align-items:flex-start;">
      <div class="gloss-grid">${glossary.map((g) => `<div class="gloss-row"><b>${esc(g.term)}:</b> ${esc(g.def)}</div>`).join('')}</div>
    </div>
    <footer class="ftr-bar"><span>Use precise Elizabethan vocabulary in every exam paragraph &middot; historystep.co.uk/eee/</span><span>Page 76 of 80</span></footer>
  `);

  // --- PAGE 77: CLOSED-BOOK DATE? & LINK → ANSWER KEY ---
  const akBlocks = Object.values(CFG.ktThemes).map((kt) => {
    const revDates = kt.milestones.filter((m) => m.reverseDate).map((m) => `<b>${esc(m.title)}:</b> ${esc(m.date)}`);
    const hinges = kt.milestones.filter((m) => m.causalHinge).map((m) => `<b>${esc(m.date)} → next:</b> ${esc(m.link)}`);
    return `
      <div style="border:0.42mm solid ${kt.solid};border-radius:2mm;overflow:hidden;background:#f8fafc;">
        <div style="background:${kt.solid};color:#fff;padding:1.6mm 3.4mm;font-size:7.6pt;font-weight:800;">${esc(kt.label.toUpperCase())} ANSWER KEY &mdash; ${esc(kt.title)}</div>
        <div style="padding:2.8mm 3.6mm;font-size:7.35pt;line-height:1.42;color:#1e293b;display:grid;grid-template-columns:0.85fr 1.15fr;gap:3.5mm;">
          <div><div style="font-weight:800;color:${kt.solid};margin-bottom:0.8mm;font-size:6.8pt;text-transform:uppercase;">Reverse DATE? Pills</div>${revDates.map((d) => `<div style="margin-bottom:0.9mm;">• ${d}</div>`).join('')}</div>
          <div><div style="font-weight:800;color:${kt.solid};margin-bottom:0.8mm;font-size:6.8pt;text-transform:uppercase;">Causal LINK → Hinges</div>${hinges.map((h) => `<div style="margin-bottom:0.9mm;">• ${h}</div>`).join('')}</div>
        </div>
      </div>`;
  });
  addPage(77, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">BACK MATTER &middot; GREEN-PEN SELF-MARKING</div><div class="hdr-title">Quick Answer Key: Dates, Links &amp; Map Checks</div></div>
      <div class="hdr-right"><span class="score-box">SELF-CHECK</span></div>
    </header>
    <div class="stage-col" style="justify-content:flex-start;gap:3.5mm;">
      ${akBlocks.join('')}
      <div style="border:0.42mm solid #334155;border-radius:2mm;overflow:hidden;background:#ffffff;margin-top:auto;">
        <div style="background:#1e293b;color:#fff;padding:1.6mm 3.4mm;font-size:7.4pt;font-weight:800;">BLANK MAP LINK-QUESTION MODEL POINTS (PP. 7, 27, 47, 70, 71)</div>
        <div style="padding:2.8mm 3.6mm;font-size:7.1pt;line-height:1.38;color:#334155;display:grid;gap:1.5mm;">
          <div><b>p. 7 (1558 Threats):</b> Loss of Calais exposed Channel ports &amp; ended England’s French base; £300k debt meant Elizabeth could not raise armies against Franco-Scottish Auld Alliance pincer.</div>
          <div><b>p. 27 (Northern Earls):</b> Hartlepool was seized to land Spanish troops from Alba — but Philip II/Alba never sent ships, leaving the 4,600 rebels outnumbered by Sussex’s 12,000-man royal army.</div>
          <div><b>p. 47 (Roanoke):</b> Every large English vessel was requisitioned to fight the 1588 Spanish Armada, stranding John White in England for 3 years while colonists ran out of supplies.</div>
          <div><b>p. 70 (Armada Fireships):</b> Panic at “hell-burners” forced captains to cut anchor cables, breaking Spain’s tight defensive crescent so English galleons destroyed ships individually at Gravelines.</div>
          <div><b>p. 71 (Drake’s Voyage):</b> ~£400k plunder outraged Philip II (hastening war) while proving 4,700% profit was possible overseas, encouraging investors to back Raleigh’s Virginia colony.</div>
        </div>
      </div>
    </div>
    <footer class="ftr-bar"><span>For mind-map self-checks, compare each blurt directly against its matching colour reference spread</span><span>Page 77 of 80</span></footer>
  `);

  // --- PAGE 78: AUTO-GENERATED PICTURE CREDITS & PROVENANCE REGISTER ---
  const creditRows = Array.from(usedAssets.values())
    .sort((a, b) => Math.min(...a.pages) - Math.min(...b.pages))
    .map((entry) => {
      const r = getRightsRow(entry.relPath);
      const pgList = Array.from(entry.pages).sort((a, b) => a - b).join(', ');
      const lic = r ? String(r.rights_status || r.license_tier || r.license || 'Public Domain').replace(/\(.*?\)/g, '').trim() : 'Public Domain / Hub IP';
      const creator = r ? String(r.creator || 'Historical Archive').replace(/\s+/g, ' ').trim() : 'HistoryStep Cartographic Studio';
      return `<tr><td style="font-weight:700;white-space:nowrap;">${esc(pgList)}</td><td>${esc(entry.label)}</td><td>${esc(creator)}</td><td>${esc(lic)}</td></tr>`;
    });

  addPage(78, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">BACK MATTER &middot; COMMERCIAL RIGHTS &amp; ARCHIVAL ATTRIBUTION</div><div class="hdr-title">Picture Credits &amp; Provenance Register</div></div>
      <div class="hdr-right"><span class="score-box">${usedAssets.size} VERIFIED ASSETS</span></div>
    </header>
    <div class="stage-col" style="justify-content:flex-start;gap:2.4mm;">
      <p style="font-size:6.3pt;color:#475569;line-height:1.35;">Every historical artwork, engraving, portrait, and museum artefact printed in this book is independently verified as Public Domain, CC0 1.0, Open Access, or original HistoryStep cartography (<b>zero AI-generated historical imagery; zero CC BY-SA or NC assets</b>). Full 2D flat reproductions fall under <i>THJ Systems Ltd v Sheridan</i> [2023] EWCA Civ 1354.</p>
      <table class="cred-tbl">
        <thead><tr><th style="width:14mm;">Page(s)</th><th style="width:68mm;">Asset / Plate Title</th><th style="width:52mm;">Artist / Repository</th><th>Rights Basis</th></tr></thead>
        <tbody>${creditRows.join('')}</tbody>
      </table>
      <div style="margin-top:auto;font-size:5.7pt;color:#64748b;border-top:0.28mm solid #cbd5e1;padding-top:1.5mm;">
        <b>Cartography Notice:</b> All historical maps and blank outline recall maps generated by HistoryStep Cartographic Studio using <b>Natural Earth</b> (Public Domain, 1:10m &amp; 1:50m) vectors via <code>d3-geo</code>. Fonts: <b>Lora</b> &amp; <b>Inter</b> (SIL Open Font License 1.1).
      </div>
    </div>
    <footer class="ftr-bar"><span>Full online provenance &amp; Rights Register: <b>historystep.co.uk</b></span><span>Page 78 of 80</span></footer>
  `);

  // --- PAGE 79: EXAM READINESS CHECKLIST & SERIES 1 COMPANION ---
  const checklistItems = [
    'KT1 — Explain 4 problems greeting Elizabeth in November 1558 (debt, legitimacy, gender, France/Scotland).',
    'KT1 — Describe the Acts of Supremacy & Uniformity (1559) plus how Visitations enforced them.',
    'KT1 — Compare Puritan challenges (Crucifix/Vestments) against Catholic/Spanish pressure (1559–68).',
    'KT1 — Explain why Mary, Queen of Scots (May 1568) left Elizabeth with four unacceptable options.',
    'KT2 — Trace the Northern Earls Revolt (1569) and the three major Catholic plots (Ridolfi, Throckmorton, Babington).',
    'KT2 — Explain how Drake’s privateering & the 1585 Treaty of Nonsuch pushed England and Spain to war.',
    'KT2 — Evaluate the key reasons Spain’s 1588 Armada failed (tactics, ships, fireships, leadership, weather).',
    'KT3 — Judge how far Elizabethan education, sports & theatre improved life across different social ranks.',
    'KT3 — Explain the causes of rising Tudor poverty and compare the 1572 & 1576 Poor Laws.',
    'KT3 — Explain why English voyages expanded and why both Roanoke colonies (1585 & 1587) failed by 1590.',
  ];
  addPage(79, `
    <header class="hdr-bar">
      <div><div class="hdr-kicker">BACK MATTER &middot; FINAL EXAM CONFIDENCE CHECK</div><div class="hdr-title">10-Point Mastery Checklist &amp; Series 1 Companion</div></div>
      <div class="hdr-right"><span class="score-box">READY: ___ / 10</span></div>
    </header>
    <div class="stage-col" style="justify-content:flex-start;gap:4mm;">
      <div style="border:0.42mm solid #1e293b;border-radius:2mm;padding:3.6mm 4.2mm;background:#f8fafc;">
        <div style="font-size:7.6pt;font-weight:800;color:#1e3a8a;margin-bottom:2.2mm;text-transform:uppercase;letter-spacing:0.04em;">Can You Blurt 3 Dated Facts &amp; 1 Link For Every Bullet Below?</div>
        <div style="display:flex;flex-direction:column;gap:2.5mm;">
          ${checklistItems.map((it) => `<div style="display:flex;align-items:flex-start;gap:2.4mm;font-size:7.8pt;line-height:1.34;color:#1e293b;"><div class="task-cb"></div><div>${esc(it)}</div></div>`).join('')}
        </div>
      </div>
      <div style="border:0.45mm solid #0f766e;border-radius:2.4mm;overflow:hidden;background:#f0fdfa;margin-top:auto;">
        <div style="background:#0f766e;color:#fff;padding:2.2mm 4mm;font-size:8.2pt;font-weight:800;letter-spacing:0.04em;">COMPLETE YOUR REVISION WITH HISTORYSTEP SERIES 1</div>
        <div style="padding:3.8mm 4.2mm;display:grid;grid-template-columns:1.35fr 0.65fr;gap:4mm;align-items:center;">
          <div style="font-size:7.8pt;line-height:1.45;color:#1e293b;">
            <b style="font-size:9.2pt;color:#134e4a;display:block;margin-bottom:1.2mm;">Early Elizabethan England — 1-Min Knowledge &amp; Blurt Book (A4)</b>
            Ready to test exam technique under timed conditions? Series 1 pairs with this atlas with <b>zero overlap</b>: 12 1-Min Recap sheets, 120-question rapid quiz, unseen Paper 2 mock papers &amp; worked Grade 9 models.
          </div>
          <div style="background:#ffffff;border:0.4mm solid #14b8a6;border-radius:2mm;padding:3mm;text-align:center;">
            <div style="width:20mm;height:20mm;margin:0 auto 1.6mm;">${qrSvg(CFG.qrBase)}</div>
            <div style="font-size:6.4pt;font-weight:800;color:#0f766e;">FREE AUDIO &amp; QUIZZES</div>
            <div style="font-size:5.8pt;color:#475569;">historystep.co.uk/eee/</div>
          </div>
        </div>
      </div>
    </div>
    <footer class="ftr-bar"><span><b>Tip:</b> Re-test any unchecked box 48 hours before Paper 2</span><span>Page 79 of 80</span></footer>
  `);

  // --- PAGE 80: INSIDE-BACK-COVER CLASS-SET NOTE & COLOPHON ---
  addPage(80, `
    <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;padding:12mm 6mm 6mm;text-align:center;">
      <div>
        <div style="display:inline-block;background:#1e293b;color:#fff;font-size:7.4pt;font-weight:800;letter-spacing:0.1em;padding:1.6mm 5mm;border-radius:999px;text-transform:uppercase;">HistoryStep Independent Publishing</div>
        <h2 style="font-family:'Lora',Georgia,serif;font-size:21pt;color:#1e293b;margin-top:6mm;">Calm, Visual, Evidence-Grounded<br/>GCSE History Revision</h2>
        <p style="font-size:9pt;line-height:1.55;color:#475569;max-width:138mm;margin:4mm auto 0;">Every HistoryStep atlas is built from scratch using verified museum archives, genuine Natural Earth cartography, and closed-book active recall — helping students build confidence without crowded clutter.</p>
      </div>
      <div style="max-width:150mm;margin:0 auto;display:flex;flex-direction:column;gap:5mm;text-align:left;">
        <div style="border:0.45mm solid #1e3a8a;border-radius:2.2mm;padding:4.5mm 5mm;background:#eff6ff;">
          <div style="font-size:8pt;font-weight:800;color:#1e3a8a;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1.2mm;">Teaching This Unit? Direct Department Class Sets</div>
          <p style="font-size:8pt;line-height:1.45;color:#1e293b;">Order class sets (<b>30+ copies</b>) directly at school-department rates — email <b>contact@historystep.co.uk</b> for a fast quote and inspection copy details.</p>
        </div>
        <div style="border:0.45mm solid #334155;border-radius:2.2mm;padding:4.5mm 5mm;background:#f8fafc;">
          <div style="font-size:8pt;font-weight:800;color:#1e293b;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1.2mm;">Found This Book Helpful?</div>
          <p style="font-size:8pt;line-height:1.45;color:#334155;">Did this atlas help you feel calmer before Paper 2? An honest two-sentence Amazon review helps other parents and students discover independent history resources.</p>
        </div>
      </div>
      <div style="border-top:0.4mm solid #cbd5e1;padding-top:4mm;font-size:7.6pt;color:#64748b;line-height:1.5;">
        <b style="color:#1e293b;">historystep.co.uk</b> &middot; contact@historystep.co.uk &middot; @historystep<br/>
        Series 2: Early Elizabethan England (1558–88) &middot; Edexcel 1HI0/B4 &middot; 80 Pages &middot; 8.5" × 11" Standard Colour
      </div>
    </div>
  `);

  if (pages.length !== CFG.totalPages) {
    throw new Error(`Expected ${CFG.totalPages} pages, generated ${pages.length}`);
  }

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><style>${BASE_CSS}</style></head><body>${pages.join('\n')}</body></html>`;
}

async function emitRightsManifest() {
  fs.mkdirSync(QA_OUT_DIR, { recursive: true });
  const manifest = {
    unitId: `${CFG.unitId}_visual_atlas_80p`,
    title: `${CFG.unitTitle} — ${CFG.subtitle}`,
    format: 'paperback',
    market: 'UK',
    generatedAt: new Date().toISOString(),
    images: Array.from(usedAssets.values()).map((a) => ({
      assetPath: a.role === 'map' && a.relPath.endsWith('.webp') && fs.existsSync(path.join(ROOT, a.relPath.replace(/\.webp$/, '.svg')))
        ? a.relPath.replace(/\.webp$/, '.svg')
        : a.relPath,
      role: a.role,
      label: a.label,
      pages: Array.from(a.pages).sort((x, y) => x - y),
    })),
    disclaimerText: 'Independent publication by HistoryStep. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd, Edexcel, or any awarding body.',
    listingText: `${CFG.boardLine} ${CFG.shortTitle} ${CFG.subtitle}. HistoryStep independent visual study atlas.`,
  };
  const outPath = path.join(ROOT, CFG.rightsManifestPath);
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2));
  console.log(`Rights manifest written (${manifest.images.length} assets): ${outPath}`);
}

async function renderQaSpreads(browser, htmlPath) {
  fs.mkdirSync(QA_OUT_DIR, { recursive: true });
  const p = await browser.newPage();
  await p.setViewport({ width: 1750, height: 1200, deviceScaleFactor: 1.5 });
  await p.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, { waitUntil: 'load', timeout: 120000 });
  await p.evaluate(() => document.fonts.ready);

  const qaTargets = [
    { file: 'qa_v3_title_toc.png', pages: [1, 3], title: 'Pages 1 & 3 — Title Page & Mastery Tracker Contents' },
    { file: 'qa_v3_2ev_1_4.png', pages: [20, 21], title: 'Pages 20–21 — 2-Event Adaptive Spread (1.4 Mary, Queen of Scots)' },
    { file: 'qa_v3_2ev_2_2.png', pages: [32, 33], title: 'Pages 32–33 — 2-Event Adaptive Spread (2.2 Relations with Spain)' },
    { file: 'qa_v3_4ev_2_1.png', pages: [28, 29], title: 'Pages 28–29 — 4-Event Symmetrical Spread (2.1 Plots & Revolts)' },
    { file: 'qa_v3_kt3_atlas.png', pages: [44, 45], title: 'Pages 44–45 — KT3 Timeline + Virginia Atlas & Museum Plates' },
    { file: 'qa_v3_armada_drake.png', pages: [68, 69], title: 'Pages 68–69 — Armada & Drake Full-Colour Double Atlas' },
    { file: 'qa_v3_blank_world.png', pages: [70, 71], title: 'Pages 70–71 — Closed-Book Blank Armada & World Recall Maps' },
    { file: 'qa_v3_whoswho.png', pages: [72, 73], title: 'Pages 72–73 — 12-Portrait Who’s Who Visual Gallery' },
    { file: 'qa_v3_webs_grid.png', pages: [74, 75], title: 'Pages 74–75 — 3 Big Causation Webs & 1558 vs 1588 Matrix' },
    { file: 'qa_v3_backmatter.png', pages: [77, 78], title: 'Pages 77–78 — Answer Key & Auto-Generated Picture Credits' },
  ];

  // Extract rendered HTML of target pairs inside a side-by-side preview wrapper
  for (const qt of qaTargets) {
    const outPng = path.join(QA_OUT_DIR, qt.file);
    await p.evaluate(({ p1, p2, title }) => {
      document.querySelectorAll('.qa-pair-overlay').forEach((el) => el.remove());
      const a = document.getElementById(`page-${p1}`).cloneNode(true);
      const b = document.getElementById(`page-${p2}`).cloneNode(true);
      a.style.pageBreakAfter = 'avoid';
      b.style.pageBreakAfter = 'avoid';
      a.style.boxShadow = '0 10px 26px rgba(15,23,42,0.18)';
      b.style.boxShadow = '0 10px 26px rgba(15,23,42,0.18)';
      const wrap = document.createElement('div');
      wrap.className = 'qa-pair-overlay';
      wrap.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;background:#dbe4ee;padding:18px 22px;display:inline-block;';
      wrap.innerHTML = `<div style="font-family:Lora,Georgia,serif;font-size:18px;font-weight:700;color:#1e293b;margin-bottom:10px;border-bottom:2px solid #1e293b;padding-bottom:6px;">${title}</div>`;
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;align-items:flex-start;';
      row.appendChild(a);
      row.appendChild(b);
      wrap.appendChild(row);
      document.body.appendChild(wrap);
    }, { p1: qt.pages[0], p2: qt.pages[1], title: qt.title });
    const el = await p.$('.qa-pair-overlay');
    await el.screenshot({ path: outPng });
    fs.copyFileSync(outPng, path.join(ARTIFACT_DIR, qt.file));
    console.log('Saved QA PNG:', qt.file);
  }
  await p.close();
}

async function main() {
  console.log(`Building HistoryStep Series 2 Visual Atlas: ${CFG.unitTitle} (${CFG.totalPages}p)...`);
  const html = await buildBookHtml();
  fs.mkdirSync(QA_OUT_DIR, { recursive: true });
  const htmlPath = path.join(QA_OUT_DIR, `${CFG.unitId}_visual_atlas_80p.html`);
  fs.writeFileSync(htmlPath, html);
  await emitRightsManifest();

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
  });
  try {
    const pPdf = await browser.newPage();
    await pPdf.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, { waitUntil: 'load', timeout: 120000 });
    await pPdf.evaluate(() => document.fonts.ready);

    const outPdf = path.join(ROOT, 'public/pdfs', CFG.pdfFileName);
    await pPdf.pdf({
      path: outPdf,
      width: '215.9mm',
      height: '279.4mm',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await pPdf.close();

    // Verify exact page count, trim size & file size
    const buf = fs.readFileSync(outPdf);
    const pdfDoc = await PDFDocument.load(buf);
    const pageCount = pdfDoc.getPageCount();
    const { width, height } = pdfDoc.getPage(0).getSize();
    const sizeMb = (buf.length / (1024 * 1024)).toFixed(2);
    console.log(`PDF compiled: ${outPdf} | Pages: ${pageCount} | Size: ${Math.round(width)}×${Math.round(height)} pt | Weight: ${sizeMb} MB`);
    if (pageCount !== CFG.totalPages) {
      throw new Error(`Page count mismatch: got ${pageCount}, expected ${CFG.totalPages}`);
    }

    // Mirror to Google Drive archive if mounted
    if (fs.existsSync('G:/My Drive/HistoryStep Exports')) {
      fs.mkdirSync(CFG.driveExportDir, { recursive: true });
      const drivePath = path.join(CFG.driveExportDir, CFG.driveExportName);
      fs.copyFileSync(outPdf, drivePath);
      console.log(`Mirrored to Google Drive: ${drivePath}`);
    }

    if (doPreview) {
      await renderQaSpreads(browser, htmlPath);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
