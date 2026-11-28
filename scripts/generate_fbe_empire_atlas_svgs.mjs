#!/usr/bin/env node
/**
 * High-Precision d3-geo Historical Atlas Generator for The First British Empire (1600–1838)
 *
 * Generates 7 widescreen (1400×840) Era Atlas SVGs + 1 inline Lesson 3 Jamaica Topography Pin Map (1000×620)
 * using Natural Earth 10m & 50m vector coastlines, countries, lakes, and rivers.
 * Includes automated bounding-box collision checks on all callout pills.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  geoNaturalEarth1,
  geoMercator,
  geoConicConformal,
  geoPath,
  geoGraticule,
} from 'd3-geo';
import * as topojson from 'topojson-client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CACHE_DIR =
  'C:/Users/fives/.gemini/antigravity/brain/a9ebec81-8c44-4788-8593-47548874d648/scratch/geo_cache';
const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'ks3_fbe', 'atlas');
const OUT_JAMAICA_HOOK = path.join(
  ROOT,
  'public',
  'images',
  'ks3_fbe',
  'fbe_l3_jamaica_topography_base.svg',
);

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });

// Load Natural Earth 50m & 10m vector datasets
const world50Topo = JSON.parse(
  fs.readFileSync(path.join(CACHE_DIR, 'countries-50m.json'), 'utf8'),
);
const land50Topo = JSON.parse(
  fs.readFileSync(path.join(CACHE_DIR, 'land-50m.json'), 'utf8'),
);
const countries50 = topojson.feature(
  world50Topo,
  world50Topo.objects.countries,
).features;
const borders50 = topojson.mesh(
  world50Topo,
  world50Topo.objects.countries,
  (a, b) => a !== b,
);
const land50 = topojson.feature(land50Topo, land50Topo.objects.land);

const ne10Countries = JSON.parse(
  fs.readFileSync(path.join(CACHE_DIR, 'ne_10m_countries.geojson'), 'utf8'),
).features;
const ne50Rivers = JSON.parse(
  fs.readFileSync(path.join(CACHE_DIR, 'ne_50m_rivers.geojson'), 'utf8'),
).features;
const ne50Lakes = JSON.parse(
  fs.readFileSync(path.join(CACHE_DIR, 'ne_50m_lakes.geojson'), 'utf8'),
).features;

const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function find10mByIsoOrName(matchFn) {
  return ne10Countries.filter((f) => matchFn(f.properties || {}));
}

function renderCompassRose(cx, cy, r = 24) {
  return `
    <g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r + 5}" fill="rgba(15,23,42,0.82)" stroke="#94a3b8" stroke-width="1"/>
      <circle cx="0" cy="0" r="${r}" fill="none" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="2 2"/>
      <polygon points="0,${-r + 2} 5,0 0,-4 -5,0" fill="#fbbf24"/>
      <polygon points="0,${r - 2} 4,0 0,4 -4,0" fill="#94a3b8"/>
      <polygon points="${r - 2},0 0,4 -4,0 0,-4" fill="#cbd5e1"/>
      <polygon points="${-r + 2},0 0,4 4,0 0,-4" fill="#cbd5e1"/>
      <text x="0" y="${-r - 8}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.5" font-weight="900" fill="#0f172a">N</text>
    </g>`;
}

function renderTopHeader(eraBadge, title, subtitle, W = 1400) {
  return `
    <rect x="0" y="0" width="${W}" height="58" fill="#0f172a"/>
    <line x1="0" y1="58" x2="${W}" y2="58" stroke="#334155" stroke-width="2"/>
    <rect x="18" y="13" width="${Math.max(118, eraBadge.length * 7.6 + 18)}" height="32" rx="5" fill="#0284c7"/>
    <text x="${18 + Math.max(118, eraBadge.length * 7.6 + 18) / 2}" y="33.5" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" font-weight="900" fill="#ffffff" letter-spacing="0.5">${esc(eraBadge)}</text>
    <text x="${30 + Math.max(118, eraBadge.length * 7.6 + 18)}" y="28" font-family="Inter, Segoe UI, sans-serif" font-size="18" font-weight="900" fill="#ffffff">${esc(title)}</text>
    <text x="${30 + Math.max(118, eraBadge.length * 7.6 + 18)}" y="46" font-family="Inter, Segoe UI, sans-serif" font-size="12" font-weight="600" fill="#cbd5e1">${esc(subtitle)}</text>
  `;
}

function renderLegendBox(x, y, w, title, items) {
  const rowH = 21;
  const h = 34 + items.length * rowH + 8;
  const rows = items
    .map((it, idx) => {
      const ry = y + 36 + idx * rowH;
      let swatch = '';
      if (it.type === 'line') {
        swatch = `<line x1="${x + 12}" y1="${ry - 4}" x2="${x + 34}" y2="${ry - 4}" stroke="${it.color}" stroke-width="${it.width || 3}" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''}/>`;
      } else if (it.type === 'pin') {
        swatch = `<circle cx="${x + 23}" cy="${ry - 4}" r="5.5" fill="${it.color}" stroke="#ffffff" stroke-width="1.8"/>`;
      } else {
        swatch = `<rect x="${x + 13}" y="${ry - 11}" width="20" height="13" rx="2.5" fill="${it.color}" stroke="${it.stroke || '#334155'}" stroke-width="1.1"/>`;
      }
      return `${swatch}<text x="${x + 42}" y="${ry}" font-family="Inter, Segoe UI, sans-serif" font-size="11.5" font-weight="700" fill="#1e293b">${esc(it.label)}</text>`;
    })
    .join('');

  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="rgba(255,255,255,0.95)" stroke="#0f172a" stroke-width="1.6"/>
      <rect x="${x}" y="${y}" width="${w}" height="24" rx="6" fill="#0f172a"/>
      <rect x="${x}" y="${y + 14}" width="${w}" height="10" fill="#0f172a"/>
      <text x="${x + 12}" y="${y + 16.5}" font-family="Inter, Segoe UI, sans-serif" font-size="10.8" font-weight="900" fill="#f8fafc" letter-spacing="0.5">${esc(title.toUpperCase())}</text>
      ${rows}
    </g>`;
}

/**
 * Render non-overlapping callout pins with leader lines and check collisions.
 * Each pin: { lon, lat, dx, dy, title, sub, color, dark }
 */
function renderCalloutPins(proj, pins, mapName, bounds = null) {
  const boxes = [];
  let svg = '';

  for (const p of pins) {
    const pt = proj([p.lon, p.lat]);
    if (!pt) continue;
    const [px, py] = pt;
    const lx = px + (p.dx || 0);
    const ly = py + (p.dy || 0);
    const titleStr = p.title || '';
    const subStr = p.sub || '';
    const maxChars = Math.max(titleStr.length, subStr.length * 0.88);
    const bw = Math.max(88, Math.round(maxChars * 6.8 + 18));
    const bh = subStr ? 34 : 22;
    let bx = p.align === 'right' ? lx - bw : p.align === 'center' ? lx - bw / 2 : lx;
    let by = ly - bh / 2;
    if (bounds) {
      bx = Math.max(bounds.minX + 8, Math.min(bounds.maxX - bw - 8, bx));
      by = Math.max(bounds.minY + 8, Math.min(bounds.maxY - bh - 8, by));
    }

    boxes.push({ title: titleStr, x1: bx, y1: by, x2: bx + bw, y2: by + bh });

    const pinColor = p.color || '#dc2626';
    const bgFill = p.dark ? '#0f172a' : 'rgba(255,255,255,0.96)';
    const borderCol = p.dark ? pinColor : '#0f172a';
    const titleCol = p.dark ? '#ffffff' : '#0f172a';
    const subCol = p.dark ? '#fde68a' : '#334155';

    const anchorX =
      p.align === 'right' ? bx + bw : p.align === 'center' ? bx + bw / 2 : bx;
    const anchorY = by + bh / 2;

    svg += `
      <g>
        <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${anchorX.toFixed(1)}" y2="${anchorY.toFixed(1)}" stroke="${borderCol}" stroke-width="1.4" opacity="0.85"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8.5" fill="${pinColor}" opacity="0.22"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.2" fill="${pinColor}" stroke="#ffffff" stroke-width="2"/>
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw}" height="${bh}" rx="4.5" fill="${bgFill}" stroke="${borderCol}" stroke-width="1.4"/>
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="4.5" height="${bh}" rx="2" fill="${pinColor}"/>
        <text x="${(bx + 10).toFixed(1)}" y="${(by + (subStr ? 14 : 15)).toFixed(1)}" font-family="Inter, Segoe UI, sans-serif" font-size="11.2" font-weight="900" fill="${titleCol}">${esc(titleStr)}</text>
        ${subStr ? `<text x="${(bx + 10).toFixed(1)}" y="${(by + 27.5).toFixed(1)}" font-family="Inter, Segoe UI, sans-serif" font-size="9.8" font-weight="700" fill="${subCol}">${esc(subStr)}</text>` : ''}
      </g>`;
  }

  // Collision check
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlapX = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
      const overlapY = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
      if (overlapX > 0 && overlapY > 0) {
        console.warn(
          `⚠️ [${mapName}] Label collision (${overlapX.toFixed(0)}x${overlapY.toFixed(0)}px): "${a.title}" vs "${b.title}"`,
        );
      }
    }
  }

  return svg;
}

function renderBaseOceanAndDefs(W = 1400, H = 840) {
  return `
  <defs>
    <linearGradient id="ocean-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#cfe6fb"/>
      <stop offset="55%" stop-color="#dbeafe"/>
      <stop offset="100%" stop-color="#c7dffa"/>
    </linearGradient>
    <marker id="arr-red" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#b91c1c"/>
    </marker>
    <marker id="arr-navy" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#1e3a8a"/>
    </marker>
    <marker id="arr-gold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#b45309"/>
    </marker>
    <marker id="arr-green" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#047857"/>
    </marker>
    <marker id="arr-purple" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#6d28d9"/>
    </marker>
  </defs>
  <rect x="0" y="58" width="${W}" height="${H - 58}" fill="url(#ocean-grad)"/>`;
}

function curveRoute(proj, pts, color, markerId, width = 3, dash = '') {
  const projected = pts.map((c) => proj(c)).filter(Boolean);
  if (projected.length < 2) return '';
  let d = `M ${projected[0][0].toFixed(1)},${projected[0][1].toFixed(1)}`;
  for (let i = 1; i < projected.length; i++) {
    const [x0, y0] = projected[i - 1];
    const [x1, y1] = projected[i];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    if (i < projected.length - 1) {
      d += ` Q ${x0.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
    } else {
      d += ` T ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" ${markerId ? `marker-end="url(#${markerId})"` : ''}/>`;
}

// ============================================================================
// ERA 1 (1600–1765): CAPE MONOPOLY ROUTE, MUGHAL INDIA & BENGAL DIWANI INSET
// ============================================================================
function buildEra1() {
  const W = 1400, H = 840;
  // Left global map: x 0..920, y 58..840
  const projMain = geoNaturalEarth1()
    .center([38, 12])
    .scale(355)
    .translate([455, 455])
    .clipExtent([[0, 58], [925, H]]);
  const pathMain = geoPath(projMain);
  const gratMain = geoGraticule().step([15, 15])();

  // Country highlights: UK (826), India/Bangladesh/Pakistan (356, 050, 586)
  const ukIds = new Set(['826', '372']);
  const mughalIds = new Set(['356', '050', '586']);

  // Right Inset: Bengal, Bihar & Orissa (x 936..1384, y 74..824)
  const ix = 936, iy = 74, iw = 448, ih = 750;
  const projInset = geoMercator()
    .center([86.8, 23.4])
    .scale(2650)
    .translate([ix + iw / 2, iy + ih / 2 + 15])
    .clipExtent([[ix, iy + 44], [ix + iw, iy + ih]]);
  const pathInset = geoPath(projInset);

  const india10m = find10mByIsoOrName((p) =>
    ['IND', 'BGD', 'NPL', 'BTN', 'MMR'].includes(p.ADM0_A3),
  );

  // Approximate Diwani province highlight polygon (Bengal, Bihar & coastal Orissa)
  const diwaniCoords = [
    [83.3, 25.8], [88.4, 26.5], [91.4, 25.2], [91.6, 22.2],
    [89.2, 21.6], [86.9, 20.6], [85.2, 19.8], [84.3, 21.8],
    [83.5, 24.4], [83.3, 25.8],
  ];
  const diwaniPts = diwaniCoords
    .map((c) => projInset(c))
    .filter(Boolean)
    .map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(' ');

  const capeRoute = [
    [-0.1, 51.5], [-14.5, 36.0], [-19.5, 14.0], [-11.0, -8.0],
    [-5.7, -15.9], [16.5, -35.2], [36.0, -33.0], [56.0, -16.0],
    [70.0, 8.0], [72.8, 19.0],
  ];
  const bengalLeg = [
    [70.0, 8.0], [80.2, 6.0], [80.3, 13.1], [88.3, 22.5],
  ];

  const mainPins = [
    { lon: -0.1, lat: 51.5, dx: 22, dy: -16, title: 'London (31 Dec 1600)', sub: 'Royal Charter: 218 merchants', color: '#1e40af' },
    { lon: -5.7, lat: -15.9, dx: 18, dy: 8, title: 'St Helena (1659)', sub: 'EIC Atlantic resupply island', color: '#0284c7' },
    { lon: 18.4, lat: -33.9, dx: 52, dy: 12, title: 'Cape of Good Hope', sub: 'Gateway to Indian Ocean monopoly', color: '#475569' },
    { lon: 72.8, lat: 21.2, dx: -16, dy: -24, align: 'right', title: 'Surat (1612)', sub: 'First Mughal factory permit', color: '#d97706' },
    { lon: 72.8, lat: 18.9, dx: -18, dy: 14, align: 'right', title: 'Bombay (1668)', sub: 'Armed western presidency', color: '#1e40af' },
    { lon: 77.2, lat: 28.6, dx: -14, dy: -22, align: 'right', title: 'Agra & Delhi', sub: 'Mughal Imperial Court (100m subjects)', color: '#b45309' },
    { lon: 80.27, lat: 13.08, dx: 18, dy: 18, title: 'Madras (1639)', sub: 'Fort St George & sepoy garrison', color: '#1e40af' },
  ];

  const insetPins = [
    { lon: 81.85, lat: 25.43, dx: 10, dy: -68, title: 'Allahabad (Aug 1765)', sub: 'Shah Alam II grants Diwani tax rights', color: '#b45309', dark: true },
    { lon: 85.14, lat: 25.6, dx: 18, dy: -16, title: 'Patna (Bihar)', sub: 'Saltpetre & opium monopoly', color: '#d97706' },
    { lon: 88.27, lat: 24.18, dx: 18, dy: -26, title: 'Murshidabad', sub: 'Nawab treasury looted 1757', color: '#7c2d12' },
    { lon: 88.25, lat: 23.8, dx: 18, dy: 8, title: 'Plassey (23 June 1757)', sub: 'Clive bribes Mir Jafar; Nawab defeated', color: '#dc2626', dark: true },
    { lon: 88.36, lat: 22.86, dx: -22, dy: 14, align: 'right', title: 'Chandernagore', sub: 'French rival post seized', color: '#475569' },
    { lon: 88.36, lat: 22.57, dx: -18, dy: 56, align: 'right', title: 'Calcutta (Fort William)', sub: '1756 siege → EIC Bengal capital', color: '#1e40af', dark: true },
  ];

  // Zoom box on main map around Bengal
  const [bx1, by1] = projMain([83, 27]);
  const [bx2, by2] = projMain([92, 20]);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseOceanAndDefs(W, H)}
    <path d="${pathMain(gratMain)}" fill="none" stroke="#93c5fd" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.65"/>
    <path d="${pathMain(land50)}" fill="#f5f2eb" stroke="#64748b" stroke-width="0.9"/>
    ${countries50
      .map((f) => {
        const id = String(f.id).padStart(3, '0');
        if (ukIds.has(id)) return `<path d="${pathMain(f)}" fill="#bfdbfe" stroke="#1e3a8a" stroke-width="1.2"/>`;
        if (mughalIds.has(id)) return `<path d="${pathMain(f)}" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>`;
        return '';
      })
      .join('')}
    <path d="${pathMain(borders50)}" fill="none" stroke="#cbd5e1" stroke-width="0.55"/>

    <!-- 6-Month Cape Monopoly Maritime Routes -->
    ${curveRoute(projMain, capeRoute, '#1e3a8a', 'arr-navy', 3.2, '8 5')}
    ${curveRoute(projMain, bengalLeg, '#b91c1c', 'arr-red', 3.2)}

    <!-- Bengal Zoom Frame on Main Map -->
    <rect x="${bx1.toFixed(1)}" y="${by1.toFixed(1)}" width="${(bx2 - bx1).toFixed(1)}" height="${(by2 - by1).toFixed(1)}" fill="rgba(220,38,38,0.12)" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 2"/>
    <line x1="${bx2.toFixed(1)}" y1="${by1.toFixed(1)}" x2="${ix}" y2="${iy + 44}" stroke="#dc2626" stroke-width="1.4" stroke-dasharray="4 3"/>

    ${renderCalloutPins(projMain, mainPins, 'Era1-Main')}
    ${renderCompassRose(876, 114, 21)}

    ${renderLegendBox(18, 668, 355, 'Era 1 Key (1600–1765)', [
      { type: 'box', color: '#fef3c7', stroke: '#b45309', label: 'Mughal Subcontinent (25% of world GDP in 1700)' },
      { type: 'box', color: 'rgba(220,38,38,0.22)', stroke: '#b91c1c', label: 'Bengal, Bihar & Orissa Diwani (EIC tax rule, 1765)' },
      { type: 'line', color: '#1e3a8a', dash: '8 5', label: '6-Month East Indiaman Cape Monopoly Route' },
      { type: 'pin', color: '#dc2626', label: 'Decisive Military / Treaty Turning Point' },
      { type: 'pin', color: '#1e40af', label: 'Armed EIC Presidency Fort ("Factory")' },
    ])}

    <!-- RIGHT ZOOM INSET: BENGAL & THE HOOGHLY DELTA -->
    <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="8" fill="#dbeafe" stroke="#0f172a" stroke-width="2.2"/>
    <clipPath id="era1-inset-clip">
      <rect x="${ix + 1}" y="${iy + 44}" width="${iw - 2}" height="${ih - 45}" rx="6"/>
    </clipPath>
    <g clip-path="url(#era1-inset-clip)">
      ${india10m.map((f) => { const d = pathInset(f); return d ? `<path d="${d}" fill="#f8f5ee" stroke="#64748b" stroke-width="1.1"/>` : ''; }).join('')}
      <polygon points="${diwaniPts}" fill="rgba(220,38,38,0.16)" stroke="#b91c1c" stroke-width="2.2" stroke-dasharray="6 3"/>
      ${ne50Rivers.map((r) => { const d = pathInset(r); return d ? `<path d="${d}" fill="none" stroke="#0284c7" stroke-width="1.8" opacity="0.8"/>` : ''; }).join('')}
      <text x="${ix + 235}" y="${iy + 615}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="13" font-weight="900" fill="#0369a1" letter-spacing="2">BAY OF BENGAL</text>
      <text x="${ix + 128}" y="${iy + 365}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="11" font-weight="900" fill="#991b1b" letter-spacing="0.5">1765 DIWANI</text>
      <text x="${ix + 128}" y="${iy + 380}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.8" font-weight="800" fill="#7f1d1d">(20m Taxpayers)</text>
      ${renderCalloutPins(projInset, insetPins, 'Era1-Inset', { minX: ix, maxX: ix + iw, minY: iy + 44, maxY: iy + ih })}
    </g>
    <rect x="${ix}" y="${iy}" width="${iw}" height="44" rx="7" fill="#0f172a"/>
    <rect x="${ix}" y="${iy + 24}" width="${iw}" height="20" fill="#0f172a"/>
    <text x="${ix + 14}" y="${iy + 20}" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" font-weight="900" fill="#fbbf24">ZOOM INSET: MUGHAL BENGAL &amp; PLASSEY (1756–1765)</text>
    <text x="${ix + 14}" y="${iy + 36}" font-family="Inter, Segoe UI, sans-serif" font-size="10.5" font-weight="600" fill="#cbd5e1">Ganges–Hooghly Delta • How a London Firm Seized Sovereign Tax Power</text>

    ${renderTopHeader(
      'ERA 1 • 1600–1765',
      'The East India Company, Mughal India & The Diwani of Bengal',
      'Enquiry 1 • From Elizabeth I’s 1600 London Charter to Plassey (1757) and the 1765 Allahabad Tax Grant',
      W,
    )}
  </svg>`;
}

// ============================================================================
// ERA 2 (1672–1783): ATLANTIC TRIANGULAR SYSTEM, MIDDLE PASSAGE & ZONG
// ============================================================================
function buildEra2() {
  const W = 1400, H = 840;
  const proj = geoNaturalEarth1()
    .center([-36, 19])
    .scale(430)
    .translate([720, 465])
    .clipExtent([[0, 58], [W, H]]);
  const path = geoPath(proj);
  const grat = geoGraticule().step([15, 15])();

  const leg1 = [
    [-2.99, 53.4], [-11.5, 42.0], [-19.5, 27.0], [-17.5, 14.7], [-1.24, 5.1],
  ];
  const leg2North = [
    [-1.24, 5.1], [-24.0, 9.0], [-46.0, 13.5], [-59.5, 13.1], [-76.8, 17.9],
  ];
  const leg2Carolina = [
    [-16.6, 13.4], [-38.0, 18.0], [-64.0, 24.5], [-79.9, 32.8],
  ];
  const leg3 = [
    [-76.8, 18.2], [-73.0, 28.0], [-56.0, 41.0], [-28.0, 49.0], [-2.6, 51.45],
  ];

  const pins = [
    { lon: -2.99, lat: 53.41, dx: 24, dy: -22, title: 'Liverpool & Bristol', sub: 'Leading 18th-century slave-ship ports', color: '#1e40af', dark: true },
    { lon: -0.12, lat: 51.5, dx: 26, dy: 12, title: 'London (1672 RAC & 1783 Trial)', sub: 'Royal African Co. HQ & King’s Bench court', color: '#1e3a8a' },
    { lon: -16.5, lat: 13.45, dx: 22, dy: -18, title: 'Senegambia (James Island)', sub: 'Fortified river slave-trading post', color: '#b91c1c' },
    { lon: -1.24, lat: 5.1, dx: -14, dy: 44, align: 'right', title: 'Cape Coast Castle (Gold Coast)', sub: 'Royal African Co. headquarters & barracoons', color: '#b91c1c', dark: true },
    { lon: 7.17, lat: 4.44, dx: 24, dy: 8, title: 'Bight of Biafra & Ouidah', sub: 'Major West African embarkation ports', color: '#b91c1c' },
    { lon: -59.54, lat: 13.1, dx: 24, dy: 14, title: 'Barbados (Bridgetown)', sub: 'First English sugar-slavery laboratory', color: '#b45309' },
    { lon: -76.8, lat: 17.99, dx: -16, dy: -34, align: 'right', title: 'Jamaica (Kingston)', sub: 'Largest British sugar & slave-auction colony', color: '#b45309', dark: true },
    { lon: -78.8, lat: 17.6, dx: -18, dy: 26, align: 'right', title: 'Slave Ship Zong (Nov 1781)', sub: '133 chained captives drowned for £30 insurance', color: '#dc2626', dark: true },
    { lon: -79.93, lat: 32.78, dx: -18, dy: -10, align: 'right', title: 'Charleston & Virginia', sub: 'Tobacco, rice & indigo plantation colonies', color: '#b45309' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseOceanAndDefs(W, H)}
    <path d="${path(grat)}" fill="none" stroke="#93c5fd" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.65"/>
    <path d="${path(land50)}" fill="#f5f2eb" stroke="#64748b" stroke-width="0.95"/>
    ${ne50Lakes.map((l) => { const d = path(l); return d ? `<path d="${d}" fill="#cfe6fb" stroke="#64748b" stroke-width="0.5"/>` : ''; }).join('')}
    <path d="${path(borders50)}" fill="none" stroke="#cbd5e1" stroke-width="0.6"/>

    <!-- Three Legs of the Triangular System -->
    ${curveRoute(proj, leg1, '#b91c1c', 'arr-red', 4)}
    ${curveRoute(proj, leg2North, '#1e3a8a', 'arr-navy', 5)}
    ${curveRoute(proj, leg2Carolina, '#1e3a8a', 'arr-navy', 2.8, '7 4')}
    ${curveRoute(proj, leg3, '#b45309', 'arr-gold', 4)}

    <!-- Mid-Ocean Route Labels -->
    <g transform="translate(730, 345)">
      <rect x="-105" y="-15" width="210" height="30" rx="5" fill="#7f1d1d" stroke="#ffffff" stroke-width="1.5"/>
      <text x="0" y="-1" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.8" font-weight="900" fill="#ffffff">LEG 1: OUTWARD PASSAGE</text>
      <text x="0" y="11" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.5" font-weight="700" fill="#fecaca">Muskets, gunpowder, iron bars &amp; cloth</text>
    </g>
    <g transform="translate(815, 708)">
      <rect x="-132" y="-17" width="264" height="34" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="1.6"/>
      <text x="0" y="-2" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="11.2" font-weight="900" fill="#ffffff">LEG 2: THE MIDDLE PASSAGE (6–12 WKS)</text>
      <text x="0" y="11.5" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.6" font-weight="700" fill="#bae6fd">~3.1m Africans on British ships (~400,000 died at sea)</text>
    </g>
    <g transform="translate(530, 200)">
      <rect x="-116" y="-15" width="232" height="30" rx="5" fill="#78350f" stroke="#ffffff" stroke-width="1.5"/>
      <text x="0" y="-1" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.8" font-weight="900" fill="#ffffff">LEG 3: RETURN COMMODITIES</text>
      <text x="0" y="11" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.5" font-weight="700" fill="#fde68a">Raw sugar, rum, molasses, tobacco &amp; cotton</text>
    </g>

    ${renderCalloutPins(proj, pins, 'Era2', { minX: 12, maxX: W - 12, minY: 66, maxY: H - 12 })}
    ${renderCompassRose(1340, 114, 22)}

    ${renderLegendBox(18, 668, 390, 'Era 2 Key (1672–1783)', [
      { type: 'line', color: '#b91c1c', width: 4, label: 'Leg 1: Manufactured goods & guns from Britain to West Africa' },
      { type: 'line', color: '#1e3a8a', width: 5, label: 'Leg 2: Middle Passage — captive Africans to Americas' },
      { type: 'line', color: '#b45309', width: 4, label: 'Leg 3: Plantation sugar, rum & tobacco shipped to Britain' },
      { type: 'pin', color: '#dc2626', label: '1781 Zong Massacre Site (exposed in London 1783)' },
      { type: 'pin', color: '#1e40af', label: 'Slaving Ports & Runaway Notices Inside Mainland Britain' },
    ])}

    ${renderTopHeader(
      'ERA 2 • 1672–1783',
      'The Atlantic Triangular System, Middle Passage & The 1783 Zong Trial',
      'Enquiry 2 • Royal African Company Monopoly (1672), Spanish Asiento (1713), British Port Cities & Chattel Law',
      W,
    )}
  </svg>`;
}

// ============================================================================
// ERA 3 (1655–1740): 10M NATURAL EARTH JAMAICA TOPOGRAPHY & MAROON STRONGHOLDS
// ============================================================================
function buildJamaicaSvg({ W, H, isHookBase }) {
  const topY = isHookBase ? 0 : 58;
  const proj = geoMercator()
    .center([-77.26, 18.13])
    .scale(isHookBase ? 22800 : 29200)
    .translate([W / 2, topY + (H - topY) / 2 + (isHookBase ? 4 : 8)])
    .clipExtent([[0, topY], [W, H]]);
  const path = geoPath(proj);
  const grat = geoGraticule().step([0.5, 0.5])();

  const jamFeatures = find10mByIsoOrName((p) => p.ADM0_A3 === 'JAM');
  const jamFeature = jamFeatures[0];
  const jamPathD = path(jamFeature);

  // Smooth closed Catmull-Rom / midpoint spline contour for organic physical hypsometry
  const smoothClosedPath = (coords) => {
    const pts = coords.map((c) => proj(c)).filter(Boolean);
    if (pts.length < 3) return '';
    const n = pts.length;
    let d = '';
    for (let i = 0; i < n; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % n];
      const mx = (p0[0] + p1[0]) / 2;
      const my = (p0[1] + p1[1]) / 2;
      if (i === 0) {
        const pPrev = pts[n - 1];
        d += `M ${((pPrev[0] + p0[0]) / 2).toFixed(1)},${((pPrev[1] + p0[1]) / 2).toFixed(1)} `;
      }
      d += `Q ${p0[0].toFixed(1)},${p0[1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)} `;
    }
    return d + 'Z';
  };

  // Organic 500m Central Upland Foothills across Jamaica's limestone backbone
  const foothills500m = [
    [-78.12, 18.30], [-77.96, 18.39], [-77.72, 18.41], [-77.42, 18.38],
    [-77.12, 18.34], [-76.86, 18.24], [-76.56, 18.18], [-76.32, 18.11],
    [-76.29, 17.96], [-76.55, 17.93], [-76.82, 17.99], [-77.12, 18.02],
    [-77.42, 18.04], [-77.68, 18.11], [-77.94, 18.18], [-78.14, 18.23],
  ];
  // Cockpit Country Karst Sinkhole Plateau (Western Leeward Maroon Stronghold)
  const cockpitKarst = [
    [-77.90, 18.32], [-77.81, 18.37], [-77.66, 18.38], [-77.52, 18.34],
    [-77.46, 18.26], [-77.51, 18.18], [-77.64, 18.15], [-77.79, 18.17],
    [-77.89, 18.23],
  ];
  // Central Dry Harbour & Mocho Ridge (1,000m)
  const centralRidge = [
    [-77.44, 18.29], [-77.24, 18.28], [-77.04, 18.21], [-76.96, 18.12],
    [-77.08, 18.06], [-77.31, 18.08], [-77.45, 18.17],
  ];
  // Blue Mountains & John Crow Range (1,200m+ Eastern Windward Stronghold)
  const blueMtn1200m = [
    [-76.84, 18.16], [-76.68, 18.18], [-76.48, 18.15], [-76.34, 18.09],
    [-76.32, 17.99], [-76.46, 17.95], [-76.66, 17.97], [-76.82, 18.03],
  ];
  // High Blue Mountain Summit Ridge (1,800m–2,256m)
  const blueMtn2000m = [
    [-76.73, 18.11], [-76.61, 18.12], [-76.49, 18.08], [-76.48, 18.02],
    [-76.60, 18.00], [-76.72, 18.04],
  ];

  // Major Jamaican Rivers (Rio Grande, Black River, Rio Cobre)
  const rioGrande = [[-76.56, 18.06], [-76.50, 18.12], [-76.45, 18.18]];
  const blackRiver = [[-77.65, 18.20], [-77.76, 18.12], [-77.85, 18.03]];

  // Redcoat march columns ambushed climbing gorges
  const marchEast = [[-76.79, 17.97], [-76.66, 18.02], [-76.56, 18.07]];
  const marchWest = [[-77.92, 18.47], [-77.78, 18.36], [-77.69, 18.28]];

  const atlasPins = [
    { lon: -76.53, lat: 18.09, dx: -10, dy: -74, align: 'center', title: 'Nanny Town (Blue Mountains)', sub: 'Queen Nanny’s Windward Maroon ravine stronghold', color: '#15803d', dark: true },
    { lon: -76.40, lat: 18.08, dx: 16, dy: -26, align: 'right', title: 'Moore Town (1740 Treaty)', sub: 'Windward Maroon sovereign land', color: '#16a34a' },
    { lon: -77.69, lat: 18.27, dx: 20, dy: -66, align: 'center', title: 'Cudjoe’s Town & Accompong', sub: 'Cockpit Country • Mar 1739 Treaty (1,500 acres)', color: '#15803d', dark: true },
    { lon: -76.95, lat: 17.99, dx: -20, dy: 58, align: 'right', title: 'Spanish Town (St Jago)', sub: 'Seized by Cromwell 1655 • Colonial Assembly', color: '#1e40af' },
    { lon: -76.80, lat: 17.95, dx: 14, dy: 58, title: 'Port Royal & Kingston Harbour', sub: 'Primary slave-ship arrival & sugar export port', color: '#b91c1c' },
    { lon: -77.92, lat: 18.47, dx: -10, dy: -50, align: 'center', title: 'Montego Bay (North Sugar Belt)', sub: 'Dense coastal cane estates & boiling houses', color: '#b45309' },
    { lon: -78.13, lat: 18.22, dx: 8, dy: 52, align: 'center', title: 'Savanna-la-Mar (Westmorland)', sub: 'Alluvial sugar plains worked by gang system', color: '#b45309' },
  ];

  const [bmX, bmY] = proj([-76.59, 18.04]);
  const [ccX, ccY] = proj([-77.69, 18.24]);
  const [pkX, pkY] = proj([-76.58, 18.05]);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseOceanAndDefs(W, H)}
    ${isHookBase ? `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#ocean-grad)"/>` : ''}
    <path d="${path(grat)}" fill="none" stroke="#93c5fd" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.65"/>

    <!-- Coastal Reef Glow & True 10m Natural Earth Coastline of Jamaica -->
    <path d="${jamPathD}" fill="none" stroke="#bae6fd" stroke-width="12" stroke-linejoin="round" opacity="0.75"/>
    <clipPath id="jam-clip-${isHookBase ? 'hook' : 'atlas'}">
      <path d="${jamPathD}"/>
    </clipPath>

    <!-- Alluvial Lowland Sugar Cane Plains Base -->
    <path d="${jamPathD}" fill="#dcfce7"/>

    <!-- Organic Multi-Contour Hypsometric Relief Clipped Inside Exact 10m Coastline -->
    <g clip-path="url(#jam-clip-${isHookBase ? 'hook' : 'atlas'})">
      <path d="${smoothClosedPath(foothills500m)}" fill="#fef08a" opacity="0.88"/>
      <path d="${smoothClosedPath(centralRidge)}" fill="#f59e0b" opacity="0.38"/>
      <path d="${smoothClosedPath(cockpitKarst)}" fill="#d97706" opacity="0.52" stroke="#92400e" stroke-width="1.6" stroke-dasharray="5 3"/>
      <path d="${smoothClosedPath(blueMtn1200m)}" fill="#b45309" opacity="0.56" stroke="#78350f" stroke-width="1.5"/>
      <path d="${smoothClosedPath(blueMtn2000m)}" fill="#78350f" opacity="0.62"/>
      ${curveRoute(proj, rioGrande, '#0284c7', '', 1.8)}
      ${curveRoute(proj, blackRiver, '#0284c7', '', 1.8)}
    </g>

    <path d="${jamPathD}" fill="none" stroke="#1e293b" stroke-width="2.1"/>

    <!-- British Redcoat Expedition Columns Ambushed in Steep Ravines -->
    ${curveRoute(proj, marchEast, '#dc2626', 'arr-red', 2.8, '5 4')}
    ${curveRoute(proj, marchWest, '#dc2626', 'arr-red', 2.8, '5 4')}

    <!-- Terrain Labels & Peak Triangle -->
    <polygon points="${pkX.toFixed(1)},${(pkY - 16).toFixed(1)} ${(pkX - 6).toFixed(1)},${(pkY - 6).toFixed(1)} ${(pkX + 6).toFixed(1)},${(pkY - 6).toFixed(1)}" fill="#ffffff" stroke="#451a03" stroke-width="1.4"/>
    <text x="${ccX.toFixed(1)}" y="${(ccY + 4).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${isHookBase ? 10.5 : 12.2}" font-weight="900" fill="#451a03" letter-spacing="0.7">COCKPIT COUNTRY</text>
    <text x="${ccX.toFixed(1)}" y="${(ccY + 17).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${isHookBase ? 9 : 10.2}" font-weight="800" fill="#78350f">(Karst Sinkholes)</text>

    <text x="${bmX.toFixed(1)}" y="${(bmY + 8).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${isHookBase ? 10.5 : 12.2}" font-weight="900" fill="#ffffff" stroke="#451a03" stroke-width="3" paint-order="stroke" letter-spacing="0.7">BLUE MOUNTAINS (2,256m)</text>
    <text x="${(W * 0.56).toFixed(1)}" y="${(H - (isHookBase ? 24 : 34)).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${isHookBase ? 13 : 15}" font-weight="900" fill="#0369a1" letter-spacing="4" opacity="0.75">CARIBBEAN SEA</text>

    ${!isHookBase ? renderCalloutPins(proj, atlasPins, 'Era3', { minX: 14, maxX: W - 14, minY: 66, maxY: H - 14 }) : ''}
    ${renderCompassRose(W - 58, topY + 56, isHookBase ? 18 : 22)}

    ${!isHookBase
      ? renderLegendBox(18, 668, 415, 'Era 3 Key: Jamaica Relief & Resistance (1655–1740)', [
          { type: 'box', color: '#ecfccb', stroke: '#4d7c0f', label: 'Flat Coastal Sugar Plains (Monoculture & Gang System)' },
          { type: 'box', color: '#eab308', stroke: '#92400e', label: 'Cockpit Country & Blue Mountains (2,256m Rainforest Interior)' },
          { type: 'pin', color: '#15803d', label: 'Free Maroon Sovereign Towns (1739–1740 Peace Treaties)' },
          { type: 'line', color: '#dc2626', dash: '5 4', label: 'British Redcoat Columns Ambushed in Mountain Gorges' },
          { type: 'pin', color: '#1e40af', label: 'Colonial Capital & Slave-Auction Sugar Harbours' },
        ])
      : renderLegendBox(14, H - 122, 330, 'Jamaica Relief Key (Tap Pins 1–5)', [
          { type: 'box', color: '#ecfccb', stroke: '#4d7c0f', label: 'Lowland Sugar Plantation Belt' },
          { type: 'box', color: '#d97706', stroke: '#78350f', label: 'Cockpit Country & Blue Mountains (2,256m)' },
          { type: 'line', color: '#dc2626', dash: '5 4', label: 'Redcoat Columns Ambushed in Ravines' },
        ])
    }

    ${!isHookBase
      ? renderTopHeader(
          'ERA 3 • 1655–1740',
          'Jamaica’s Physical Geography: Lowland Sugar Terror vs Maroon Sovereignty',
          'Enquiry 3 • Why British Regiments Failed to Conquer Queen Nanny’s Blue Mountains & Captain Cudjoe’s Cockpit Country',
          W,
        )
      : ''
    }
  </svg>`;
}

// ============================================================================
// ERA 4 (1763–1773): 1763 ROYAL PROCLAMATION LINE & THIRTEEN COLONIES
// ============================================================================
function buildEra4() {
  const W = 1400, H = 840;
  const proj = geoConicConformal()
    .parallels([30, 45])
    .rotate([78, 0])
    .center([0, 38.2])
    .scale(1950)
    .translate([760, 455])
    .clipExtent([[0, 58], [W, H]]);
  const path = geoPath(proj);
  const grat = geoGraticule().step([5, 5])();

  const na10m = find10mByIsoOrName((p) =>
    ['USA', 'CAN', 'BHS', 'CUB'].includes(p.ADM0_A3),
  );

  // Thirteen Atlantic Colonies coastal polygon vs Indigenous Reserve west of 1763 Line
  const thirteenZone = [
    [-67.0, 45.0], [-71.0, 45.0], [-73.4, 44.5], [-75.5, 42.2],
    [-78.0, 40.2], [-79.6, 38.2], [-81.4, 36.2], [-83.2, 34.4],
    [-81.5, 31.0], [-79.8, 32.8], [-75.5, 35.2], [-74.0, 40.5],
    [-69.9, 41.7], [-67.0, 45.0],
  ];
  const indigenousZone = [
    [-75.5, 42.2], [-78.0, 40.2], [-79.6, 38.2], [-81.4, 36.2],
    [-83.2, 34.4], [-85.0, 32.0], [-91.2, 31.5], [-90.5, 38.6],
    [-89.5, 46.5], [-82.5, 46.0], [-76.0, 44.0], [-75.5, 42.2],
  ];
  const procLine = [
    [-72.2, 45.2], [-73.8, 43.5], [-75.6, 42.0], [-78.2, 40.2],
    [-79.8, 38.2], [-81.5, 36.2], [-83.4, 34.4], [-84.6, 32.2], [-82.0, 30.8],
  ];

  const polyPts = (coords) =>
    coords
      .map((c) => proj(c))
      .filter(Boolean)
      .map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      .join(' ');

  const pins = [
    { lon: -71.06, lat: 42.36, dx: 28, dy: -16, title: 'Boston Harbour (1770 & Dec 1773)', sub: 'Boston Massacre & 342 EIC tea chests dumped', color: '#dc2626', dark: true },
    { lon: -74.0, lat: 40.71, dx: 30, dy: 8, title: 'New York (Oct 1765)', sub: 'Stamp Act Congress & non-importation pact', color: '#1e40af' },
    { lon: -75.16, lat: 39.95, dx: 34, dy: 28, title: 'Philadelphia', sub: 'Largest colonial port • First Continental Congress', color: '#1e40af' },
    { lon: -76.7, lat: 37.27, dx: 32, dy: 22, title: 'Williamsburg (Virginia)', sub: 'Patrick Henry’s 1765 Stamp Act Resolves', color: '#b45309' },
    { lon: -79.93, lat: 32.78, dx: 28, dy: 16, title: 'Charleston (South Carolina)', sub: 'Southern plantation gentry & tea boycott', color: '#b45309' },
    { lon: -80.0, lat: 40.44, dx: -20, dy: -20, align: 'right', title: 'Ohio River Valley (Fort Pitt)', sub: 'Locked off from settlers & Washington’s land claims', color: '#b91c1c', dark: true },
    { lon: -83.05, lat: 42.33, dx: -18, dy: -26, align: 'right', title: 'Fort Detroit (Pontiac’s War, 1763)', sub: 'Indigenous confederacy resisted British forts', color: '#15803d' },
    { lon: -71.2, lat: 46.81, dx: -18, dy: -16, align: 'right', title: 'Quebec (Ceded by France, 1763)', sub: 'Seven Years’ War victory left £133m British debt', color: '#475569' },
  ];

  const [irX, irY] = proj([-85.8, 37.8]);
  const [tcX, tcY] = proj([-72.5, 36.0]);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseOceanAndDefs(W, H)}
    <path d="${path(grat)}" fill="none" stroke="#93c5fd" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.65"/>

    <clipPath id="na10-clip">
      ${na10m.map((f) => `<path d="${path(f)}"/>`).join('')}
    </clipPath>

    ${na10m.map((f) => `<path d="${path(f)}" fill="#f5f2eb" stroke="#64748b" stroke-width="1"/>`).join('')}

    <g clip-path="url(#na10-clip)">
      <polygon points="${polyPts(indigenousZone)}" fill="#dcfce7" opacity="0.75"/>
      <polygon points="${polyPts(thirteenZone)}" fill="#fef3c7" opacity="0.88"/>
    </g>

    ${ne50Lakes.map((l) => { const d = path(l); return d ? `<path d="${d}" fill="#bfdbfe" stroke="#0284c7" stroke-width="0.9"/>` : ''; }).join('')}
    ${ne50Rivers.map((r) => { const d = path(r); return d ? `<path d="${d}" fill="none" stroke="#0284c7" stroke-width="1.3" opacity="0.75"/>` : ''; }).join('')}
    ${na10m.map((f) => { const d = path(f); return d ? `<path d="${d}" fill="none" stroke="#475569" stroke-width="1.1"/>` : ''; }).join('')}

    <!-- Royal Proclamation Line of October 1763 Along Appalachian Crest -->
    ${curveRoute(proj, procLine, '#dc2626', '', 4.4, '10 5')}

    <text x="${irX.toFixed(1)}" y="${irY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="900" fill="#14532d" letter-spacing="1.2">INDIGENOUS RESERVE</text>
    <text x="${irX.toFixed(1)}" y="${(irY + 18).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="11.2" font-weight="800" fill="#166534">(Haudenosaunee, Ottawa, Shawnee &amp; Cherokee Lands)</text>
    <text x="${irX.toFixed(1)}" y="${(irY + 34).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.5" font-weight="700" fill="#991b1b">Settler Purchase Banned West of 1763 Line</text>

    <text x="${tcX.toFixed(1)}" y="${tcY.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="900" fill="#0369a1" letter-spacing="3">ATLANTIC OCEAN</text>

    ${renderCalloutPins(proj, pins, 'Era4')}
    ${renderCompassRose(1340, 114, 22)}

    ${renderLegendBox(18, 668, 435, 'Era 4 Key (1763–1773)', [
      { type: 'box', color: '#fef3c7', stroke: '#b45309', label: 'Thirteen British Atlantic Colonies (2.5 million settlers)' },
      { type: 'line', color: '#dc2626', width: 4, dash: '10 5', label: 'Royal Proclamation Line (Oct 1763 — Appalachian Crest)' },
      { type: 'box', color: '#dcfce7', stroke: '#15803d', label: 'Indigenous Reserve (Colonial westward expansion barred)' },
      { type: 'pin', color: '#dc2626', label: 'Boston Flashpoint (1770 Massacre, 1773 Tea Party & Coercive Acts)' },
      { type: 'pin', color: '#1e40af', label: 'Colonial Boycott & Tax Resistance Hubs' },
    ])}

    ${renderTopHeader(
      'ERA 4 • 1763–1773',
      'The 1763 Royal Proclamation Line, £133m War Debt & The Thirteen Colonies',
      'Enquiry 4 • Why Westward Land Bans, Unvoted Stamp Duties & Corporate Tea Sparked Rebellion in Boston',
      W,
    )}
  </svg>`;
}

// ============================================================================
// ERA 5 (1775–1783): AMERICAN INDEPENDENCE, YORKTOWN & BLACK LOYALIST EXODUS
// ============================================================================
function buildEra5() {
  const W = 1400, H = 840;
  const proj = geoNaturalEarth1()
    .center([-40, 29])
    .scale(485)
    .translate([735, 455])
    .clipExtent([[0, 58], [W, H]]);
  const path = geoPath(proj);
  const grat = geoGraticule().step([15, 15])();

  // Evacuation vectors from New York Harbour (Nov 1783 Book of Negroes)
  const nyToNovaScotia = [[-74.0, 40.7], [-68.0, 41.8], [-65.32, 43.76]];
  const nyToLondon = [[-74.0, 40.7], [-46.0, 47.0], [-20.0, 50.5], [-0.12, 51.5]];
  const nyToBahamas = [[-74.0, 40.7], [-74.5, 31.0], [-77.34, 25.06]];
  const nsToSierraLeone = [[-63.57, 44.65], [-42.0, 32.0], [-24.0, 18.0], [-13.23, 8.48]];
  const frenchFleet = [[-61.5, 16.2], [-70.0, 26.0], [-76.0, 37.0]];

  const pins = [
    { lon: -71.2, lat: 42.45, dx: -18, dy: -34, align: 'right', title: 'Lexington & Saratoga (1775–77)', sub: '1777 rebel victory brings France into war', color: '#b45309' },
    { lon: -74.0, lat: 40.71, dx: 30, dy: 16, title: 'New York Harbour (Nov 1783)', sub: '3,000 named in Book of Negroes evacuation roll', color: '#047857', dark: true },
    { lon: -77.09, lat: 38.71, dx: -20, dy: -4, align: 'right', title: 'Mount Vernon (Virginia)', sub: 'Deborah Squash & Harry Washington escape 1781', color: '#047857' },
    { lon: -76.51, lat: 37.24, dx: -20, dy: 34, align: 'right', title: 'Yorktown & Dunmore (1775–81)', sub: '1775 Freedom Offer • Oct 1781 British surrender', color: '#dc2626', dark: true },
    { lon: -65.32, lat: 43.76, dx: 26, dy: -34, title: 'Birchtown, Nova Scotia (1783)', sub: 'Largest free Black settlement in North America', color: '#047857', dark: true },
    { lon: -77.34, lat: 25.06, dx: -16, dy: 24, align: 'right', title: 'Bahamas & Caribbean', sub: 'White Loyalists relocate enslaved workers south', color: '#7c2d12' },
    { lon: 2.35, lat: 48.85, dx: 18, dy: 16, title: 'Treaty of Paris (Sept 1783)', sub: 'Britain recognises sovereign United States', color: '#1e40af' },
    { lon: -0.12, lat: 51.5, dx: -14, dy: -28, align: 'right', title: 'London (Black Loyalists)', sub: '400+ evacuees join London’s Black community', color: '#1e40af' },
    { lon: -13.23, lat: 8.48, dx: -18, dy: -16, align: 'right', title: 'Freetown, Sierra Leone (1792)', sub: '1,196 Nova Scotian settlers led by Peters & King', color: '#047857', dark: true },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseOceanAndDefs(W, H)}
    <path d="${path(grat)}" fill="none" stroke="#93c5fd" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.65"/>
    <path d="${path(land50)}" fill="#f5f2eb" stroke="#64748b" stroke-width="0.95"/>
    ${ne50Lakes.map((l) => { const d = path(l); return d ? `<path d="${d}" fill="#cfe6fb" stroke="#64748b" stroke-width="0.5"/>` : ''; }).join('')}
    <path d="${path(borders50)}" fill="none" stroke="#cbd5e1" stroke-width="0.6"/>

    <!-- French Naval Blockade & 1783 Book of Negroes Diaspora Routes -->
    ${curveRoute(proj, frenchFleet, '#6d28d9', 'arr-purple', 3, '7 4')}
    ${curveRoute(proj, nyToNovaScotia, '#047857', 'arr-green', 4)}
    ${curveRoute(proj, nyToLondon, '#047857', 'arr-green', 3.2)}
    ${curveRoute(proj, nyToBahamas, '#b45309', 'arr-gold', 2.6, '5 4')}
    ${curveRoute(proj, nsToSierraLeone, '#047857', 'arr-green', 3.6, '8 4')}

    <g transform="translate(835, 455)">
      <rect x="-125" y="-15" width="250" height="30" rx="5" fill="#064e3b" stroke="#6ee7b7" stroke-width="1.4"/>
      <text x="0" y="-1" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.6" font-weight="900" fill="#ffffff">1783 BOOK OF NEGROES EVACUATION</text>
      <text x="0" y="11" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.4" font-weight="700" fill="#a7f3d0">New York → Nova Scotia, London &amp; Sierra Leone</text>
    </g>

    ${renderCalloutPins(proj, pins, 'Era5', { minX: 12, maxX: W - 12, minY: 66, maxY: H - 12 })}
    ${renderCompassRose(1340, 114, 22)}

    ${renderLegendBox(18, 668, 435, 'Era 5 Key (1775–1792)', [
      { type: 'pin', color: '#dc2626', label: 'Revolutionary War Turning Points (Saratoga 1777 & Yorktown 1781)' },
      { type: 'line', color: '#6d28d9', dash: '7 4', label: 'French Fleet Blockading Chesapeake Bay (Oct 1781)' },
      { type: 'line', color: '#047857', width: 4, label: '1783 Book of Negroes Evacuation (3,000 Black Loyalists)' },
      { type: 'line', color: '#047857', dash: '8 4', label: '1792 Exodus from Nova Scotia to Freetown, Sierra Leone (1,196)' },
      { type: 'pin', color: '#047857', label: 'Self-Liberated Black Loyalist Communities' },
    ])}

    ${renderTopHeader(
      'ERA 5 • 1775–1783',
      'The American War of Independence, The 1776 Paradox & Black Loyalists',
      'Enquiry 5 • How Britain Lost the Thirteen Colonies While 3,000 Self-Liberated Black Loyalists Sailed in the Book of Negroes',
      W,
    )}
  </svg>`;
}

// ============================================================================
// ERA 6 (1787–1807): REVOLUTIONARY HAITI INSET & 1807 SLAVE TRADE BAN
// ============================================================================
function buildEra6() {
  const W = 1400, H = 840;
  const projMain = geoNaturalEarth1()
    .center([-38, 28])
    .scale(410)
    .translate([470, 455])
    .clipExtent([[0, 58], [920, H]]);
  const pathMain = geoPath(projMain);
  const gratMain = geoGraticule().step([15, 15])();

  // Right Zoom Inset: Hispaniola (Saint-Domingue / Haiti) & Jamaica
  const ix = 934, iy = 74, iw = 450, ih = 750;
  const projInset = geoMercator()
    .center([-73.8, 18.7])
    .scale(3950)
    .translate([ix + iw / 2, iy + ih / 2 + 15])
    .clipExtent([[ix, iy + 44], [ix + iw, iy + ih]]);
  const pathInset = geoPath(projInset);

  const carib10m = find10mByIsoOrName((p) =>
    ['HTI', 'DOM', 'JAM', 'CUB', 'BHS'].includes(p.ADM0_A3),
  );
  const haiti10m = find10mByIsoOrName((p) => p.ADM0_A3 === 'HTI');
  const jam10m = find10mByIsoOrName((p) => p.ADM0_A3 === 'JAM');

  const pittExpedition = [[-4.14, 50.37], [-32.0, 34.0], [-60.0, 21.0], [-72.3, 19.8]];

  const mainPins = [
    { lon: -2.99, lat: 53.41, dx: -16, dy: -46, align: 'right', title: 'Liverpool & Bristol (1787–88)', sub: 'Clarkson’s 35,000-mile dockside tour', color: '#0284c7' },
    { lon: -1.89, lat: 52.48, dx: -22, dy: -6, align: 'right', title: '300,000 Boycotting Homes', sub: '519 petitions in 1792 & sugar boycott', color: '#d97706' },
    { lon: -0.12, lat: 51.5, dx: -12, dy: 38, align: 'right', title: 'London (Equiano 1789 & 1807 Act)', sub: 'Sons of Africa • Slave ships banned Mar 1807', color: '#1e40af', dark: true },
    { lon: -59.54, lat: 13.1, dx: 22, dy: 18, title: 'British West Indies (1807)', sub: 'Ships banned, yet 700,000 remain enslaved', color: '#b91c1c' },
  ];

  const insetPins = [
    { lon: -72.2, lat: 19.76, dx: 35, dy: -105, align: 'center', title: 'Le Cap & Bois Caïman (Aug 1791)', sub: 'Enslaved uprising ignites across 1,000 estates', color: '#dc2626', dark: true },
    { lon: -73.37, lat: 19.81, dx: -18, dy: -52, align: 'center', title: 'Môle-Saint-Nicolas (1793–98)', sub: 'Pitt’s British army loses 40,000 casualties', color: '#7c2d12', dark: true },
    { lon: -72.34, lat: 18.54, dx: 0, dy: 52, align: 'center', title: 'Port-au-Prince & Haiti (1 Jan 1804)', sub: 'Louverture & Dessalines win first Black republic', color: '#15803d', dark: true },
    { lon: -76.8, lat: 18.0, dx: 18, dy: 112, title: 'British Jamaica (180km Away)', sub: 'Planters terrified fresh slave ships will spark revolt', color: '#b45309' },
    { lon: -69.9, lat: 18.48, dx: -6, dy: 102, align: 'right', title: 'Santo Domingo (East)', sub: 'Unified by Louverture in 1801', color: '#475569' },
  ];

  const [hx1, hy1] = projMain([-79, 21]);
  const [hx2, hy2] = projMain([-68, 17]);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseOceanAndDefs(W, H)}
    <path d="${pathMain(gratMain)}" fill="none" stroke="#93c5fd" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.65"/>
    <path d="${pathMain(land50)}" fill="#f5f2eb" stroke="#64748b" stroke-width="0.9"/>
    <path d="${pathMain(borders50)}" fill="none" stroke="#cbd5e1" stroke-width="0.55"/>

    ${curveRoute(projMain, pittExpedition, '#b91c1c', 'arr-red', 3.2, '7 4')}

    <rect x="${hx1.toFixed(1)}" y="${hy1.toFixed(1)}" width="${(hx2 - hx1).toFixed(1)}" height="${(hy2 - hy1).toFixed(1)}" fill="rgba(21,128,61,0.16)" stroke="#15803d" stroke-width="2" stroke-dasharray="4 2"/>
    <line x1="${hx2.toFixed(1)}" y1="${hy1.toFixed(1)}" x2="${ix}" y2="${iy + 44}" stroke="#15803d" stroke-width="1.5" stroke-dasharray="4 3"/>

    ${renderCalloutPins(projMain, mainPins, 'Era6-Main', { minX: 12, maxX: 918, minY: 66, maxY: H - 12 })}
    ${renderCompassRose(874, 114, 21)}

    ${renderLegendBox(18, 668, 415, 'Era 6 Key (1787–1807)', [
      { type: 'box', color: '#bbf7d0', stroke: '#15803d', label: 'Saint-Domingue → Free Republic of Haiti (1 Jan 1804)' },
      { type: 'box', color: '#fef3c7', stroke: '#b45309', label: 'British Jamaica (700,000 still enslaved after 1807 Act)' },
      { type: 'line', color: '#b91c1c', dash: '7 4', label: 'Pitt’s Failed British Invasion (40,000 casualties, 1793–98)' },
      { type: 'pin', color: '#1e40af', label: 'Equiano, Clarkson, 300k Boycott & March 1807 Trade Ban' },
    ])}

    <!-- RIGHT ZOOM INSET: SAINT-DOMINGUE (HAITI) & JAMAICA -->
    <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="8" fill="#dbeafe" stroke="#0f172a" stroke-width="2.2"/>
    <clipPath id="era6-inset-clip">
      <rect x="${ix + 1}" y="${iy + 44}" width="${iw - 2}" height="${ih - 45}" rx="6"/>
    </clipPath>
    <g clip-path="url(#era6-inset-clip)">
      ${carib10m.map((f) => { const d = pathInset(f); return d ? `<path d="${d}" fill="#f5f2eb" stroke="#64748b" stroke-width="1.1"/>` : ''; }).join('')}
      ${haiti10m.map((f) => { const d = pathInset(f); return d ? `<path d="${d}" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/>` : ''; }).join('')}
      ${jam10m.map((f) => { const d = pathInset(f); return d ? `<path d="${d}" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/>` : ''; }).join('')}
      <text x="${ix + 225}" y="${iy + 640}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="13" font-weight="900" fill="#0369a1" letter-spacing="2.5">CARIBBEAN SEA</text>
      <text x="${ix + 148}" y="${iy + 295}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.2" font-weight="900" fill="#065f46">WINDWARD PASSAGE</text>
      ${renderCalloutPins(projInset, insetPins, 'Era6-Inset', { minX: ix, maxX: ix + iw, minY: iy + 44, maxY: iy + ih })}
    </g>
    <rect x="${ix}" y="${iy}" width="${iw}" height="44" rx="7" fill="#0f172a"/>
    <rect x="${ix}" y="${iy + 24}" width="${iw}" height="20" fill="#0f172a"/>
    <text x="${ix + 14}" y="${iy + 20}" font-family="Inter, Segoe UI, sans-serif" font-size="12.5" font-weight="900" fill="#6ee7b7">ZOOM INSET: REVOLUTIONARY HAITI &amp; JAMAICA (1791–1804)</text>
    <text x="${ix + 14}" y="${iy + 36}" font-family="Inter, Segoe UI, sans-serif" font-size="10.5" font-weight="600" fill="#cbd5e1">Toussaint Louverture • Defeating Spain, 40,000 British Troops &amp; Napoleon</text>

    ${renderTopHeader(
      'ERA 6 • 1787–1807',
      'The Haitian Revolution, Grassroots Boycotts & The 1807 Slave Trade Act',
      'Enquiry 6 • How Revolutionary Saint-Domingue, Equiano’s Testimony & 300,000 British Homes Ended the Ship Trade',
      W,
    )}
  </svg>`;
}

// ============================================================================
// ERA 7 (1807–1838): WEST AFRICA SQUADRON, BAPTIST WAR, £20M PAYOUT & 1838
// ============================================================================
function buildEra7() {
  const W = 1400, H = 840;
  const proj = geoNaturalEarth1()
    .center([-35, 22])
    .scale(435)
    .translate([720, 465])
    .clipExtent([[0, 58], [W, H]]);
  const path = geoPath(proj);
  const grat = geoGraticule().step([15, 15])();

  const patrolRoute = [[-13.2, 8.5], [-4.0, 3.5], [4.5, 4.0], [-8.0, -4.0]];
  const payoutFlow = [[-58.16, 6.8], [-38.0, 28.0], [-14.0, 44.0], [-0.12, 51.5]];

  const pins = [
    { lon: -2.99, lat: 53.41, dx: -18, dy: -24, align: 'right', title: 'Liverpool & Yorkshire (T71 Claims)', sub: 'John Gladstone (£106,769) & Harewood (£26,309)', color: '#6d28d9', dark: true },
    { lon: -0.12, lat: 51.5, dx: 26, dy: -22, title: 'Westminster (1832 Reform & 1833 Act)', sub: '1.3m petition names • £20m paid to 46,000 owners', color: '#1e40af', dark: true },
    { lon: -1.6, lat: 50.9, dx: 26, dy: 16, title: 'Bath, Bristol & Hampshire Claimants', sub: 'Widows, vicars & naval officers paid; railways funded', color: '#6d28d9' },
    { lon: -13.23, lat: 8.48, dx: 22, dy: -16, title: 'Freetown & West Africa Squadron', sub: 'HMS Black Joke patrols free 160,000 at sea', color: '#0284c7', dark: true },
    { lon: -59.54, lat: 13.1, dx: 24, dy: -10, title: 'Barbados (Bussa’s Rebellion, 1816)', sub: 'First post-1807 mass uprising against bondage', color: '#dc2626' },
    { lon: -58.16, lat: 6.8, dx: 22, dy: 24, title: 'Demerara Uprising (Aug 1823)', sub: '10,000 rebel across British Guiana sugar estates', color: '#dc2626', dark: true },
    { lon: -77.92, lat: 18.47, dx: -18, dy: -28, align: 'right', title: 'Jamaica: Sam Sharpe’s Baptist War (1831–32)', sub: '60,000 strikers across 200 estates force 1833 Act', color: '#dc2626', dark: true },
    { lon: -76.8, lat: 17.99, dx: -18, dy: 28, align: 'right', title: '1 August 1838: Full Emancipation', sub: 'James Williams exposes treadmills → 800,000 free (£0)', color: '#15803d', dark: true },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseOceanAndDefs(W, H)}
    <path d="${path(grat)}" fill="none" stroke="#93c5fd" stroke-width="0.75" stroke-dasharray="3 4" opacity="0.65"/>
    <path d="${path(land50)}" fill="#f5f2eb" stroke="#64748b" stroke-width="0.95"/>
    ${ne50Lakes.map((l) => { const d = path(l); return d ? `<path d="${d}" fill="#cfe6fb" stroke="#64748b" stroke-width="0.5"/>` : ''; }).join('')}
    <path d="${path(borders50)}" fill="none" stroke="#cbd5e1" stroke-width="0.6"/>

    <!-- Royal Navy Anti-Slavery Patrols & £20m Compensation Capital Return -->
    ${curveRoute(proj, patrolRoute, '#0284c7', 'arr-navy', 3.6, '6 4')}
    ${curveRoute(proj, payoutFlow, '#6d28d9', 'arr-purple', 3.4, '8 4')}

    <g transform="translate(625, 345)">
      <rect x="-138" y="-16" width="276" height="32" rx="5" fill="#4c1d95" stroke="#ddd6fe" stroke-width="1.4"/>
      <text x="0" y="-1.5" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.6" font-weight="900" fill="#ffffff">UCL T71 LEDGER: £20 MILLION TO BRITAIN</text>
      <text x="0" y="11" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.4" font-weight="700" fill="#ede9fe">46,000 British awards → railways &amp; banks; £0 to freed people</text>
    </g>

    ${renderCalloutPins(proj, pins, 'Era7')}
    ${renderCompassRose(1340, 114, 22)}

    ${renderLegendBox(18, 668, 435, 'Era 7 Key (1807–1838)', [
      { type: 'pin', color: '#dc2626', label: 'Decisive Caribbean Uprisings (Barbados 1816, Demerara 1823, Jamaica 1831)' },
      { type: 'line', color: '#0284c7', dash: '6 4', label: 'Royal Navy West Africa Squadron Anti-Slaving Patrols' },
      { type: 'line', color: '#6d28d9', dash: '8 4', label: '1833–37 £20m State Compensation Paid to 46,000 British Claimants' },
      { type: 'pin', color: '#15803d', label: '1 August 1838: Apprenticeship Ended Early — 800,000 Freed' },
    ])}

    ${renderTopHeader(
      'ERA 7 • 1807–1838',
      'Sam Sharpe’s Baptist War, The £20 Million Payout & 1838 Emancipation',
      'Enquiry 7 • Caribbean General Strikes, 1.3m Petition Signatures, T71 Slaveholder Claims & Unconditional Freedom',
      W,
    )}
  </svg>`;
}

// Generate all 7 Atlas Era SVGs + 1 Inline Hook Map SVG
const outputs = [
  ['fbe_atlas_era_1_bengal.svg', buildEra1()],
  ['fbe_atlas_era_2_triangular_trade.svg', buildEra2()],
  ['fbe_atlas_era_3_jamaica_maroons.svg', buildJamaicaSvg({ W: 1400, H: 840, isHookBase: false })],
  ['fbe_atlas_era_4_thirteen_colonies.svg', buildEra4()],
  ['fbe_atlas_era_5_revolution_loyalists.svg', buildEra5()],
  ['fbe_atlas_era_6_haiti_1807.svg', buildEra6()],
  ['fbe_atlas_era_7_emancipation_1838.svg', buildEra7()],
];

for (const [filename, svgContent] of outputs) {
  const outPath = path.join(OUT_ATLAS_DIR, filename);
  fs.writeFileSync(outPath, svgContent, 'utf8');
  console.log(`✅ Generated ${filename} (${(svgContent.length / 1024).toFixed(1)} KB)`);
}

const hookSvg = buildJamaicaSvg({ W: 1000, H: 620, isHookBase: true });
fs.writeFileSync(OUT_JAMAICA_HOOK, hookSvg, 'utf8');
console.log(`✅ Generated fbe_l3_jamaica_topography_base.svg (${(hookSvg.length / 1024).toFixed(1)} KB)`);
