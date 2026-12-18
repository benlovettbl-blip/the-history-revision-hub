/**
 * Offline Cartographic Generator for Step Into: Wartime London (1939–1945)
 * Generates two matching 1350x600 (2.25:1) dark-slate cartographic plates:
 *   1. public/images/step_into/wartime_london/london_channel_context.png
 *      - Southern Britain, the English Channel & German-occupied Northern France (1940),
 *        evacuation railway corridors (blue) & Luftwaffe approach corridor across the Channel (red).
 *   2. public/images/step_into/wartime_london/london_thames_locator.png
 *      - True Mercator locator map of Central & East London (0.205° W–0.025° W, 51.494° N–51.547° N)
 *        showing River Thames S-bend, Royal Parks, East End Docks, railway hubs, and exact 1–6 pin %.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as d3Geo from 'd3-geo';
import * as topojson from 'topojson-client';
import puppeteer from 'puppeteer';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'images', 'step_into', 'wartime_london');
const OUT_REGION = path.join(OUT_DIR, 'london_channel_context.png');
const OUT_LOCATOR = path.join(OUT_DIR, 'london_thames_locator.png');

const WIDTH = 1350;
const HEIGHT = 600;

function findChrome() {
  for (const c of [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ]) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function buildRegionSvg() {
  const topo = require('world-atlas/countries-10m.json');
  const countries = topojson.feature(topo, topo.objects.countries);

  // Frame Southern England, Midlands, Channel, and Northern France / Low Countries
  const projection = d3Geo
    .geoMercator()
    .center([-0.15, 50.65])
    .scale(3900)
    .translate([WIDTH / 2, HEIGHT / 2])
    .clipExtent([
      [0, 0],
      [WIDTH, HEIGHT],
    ]);
  const pathGen = d3Geo.geoPath(projection);
  const pt = (lon, lat) => projection([lon, lat]);

  const smoothPath = (lonLatPts) => {
    const pts = lonLatPts.map(([lon, lat]) => pt(lon, lat));
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
    return d;
  };

  const SHOW_COUNTRIES = new Set(['United Kingdom', 'France', 'Belgium', 'Netherlands', 'Luxembourg']);
  const countryPaths = countries.features
    .filter((f) => SHOW_COUNTRIES.has(String(f.properties?.name || '')))
    .map((f) => {
      const d = pathGen(f);
      if (!d) return '';
      const name = String(f.properties?.name || '');
      const isUk = name === 'United Kingdom';
      const fill = isUk ? '#1d2d44' : '#252130';
      const stroke = isUk ? 'rgba(148, 163, 184, 0.55)' : 'rgba(248, 113, 113, 0.42)';
      return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${isUk ? '1.6' : '1.4'}" stroke-linejoin="round"/>`;
    })
    .join('\n');

  const [lx, ly] = pt(-0.098, 51.512);
  const londonPctX = Number(((lx / WIDTH) * 100).toFixed(2));
  const londonPctY = Number(((ly / HEIGHT) * 100).toFixed(2));

  // Scale bar (~100 km)
  const [pA] = [pt(-1.0, 50.8)];
  const [pB] = [pt(0.415, 50.8)];
  const scale100KmPx = Math.abs(pB[0] - pA[0]);

  // Evacuation routes radiating out from London to host counties
  const evacRoutes = [
    { pts: [[-0.08, 51.52], [0.12, 52.20], [1.30, 52.63]], label: 'Norfolk & East Anglia', lx: 1.50, ly: 52.68, anchor: 'start' },
    { pts: [[-0.14, 51.52], [-1.25, 51.75], [-2.10, 52.19]], label: 'Oxfordshire & Midlands', lx: -2.25, ly: 52.22, anchor: 'end' },
    { pts: [[-0.16, 51.50], [-1.80, 51.15], [-3.53, 50.72]], label: 'Devon & West Country', lx: -3.65, ly: 50.70, anchor: 'end' },
  ];

  // Cross-Channel bomber approaches from occupied France (Sept 1940)
  const blitzRoutes = [
    [[1.85, 50.95], [1.10, 51.12], [-0.03, 51.49]],
    [[0.10, 49.49], [0.05, 50.35], [-0.08, 51.46]],
  ];

  const labels = [
    { name: 'ENGLAND & WALES', lon: -1.85, lat: 52.52, color: '#cbd5e1', size: 13.5 },
    { name: 'OCCUPIED NORTHERN FRANCE (1940)', lon: 1.90, lat: 48.88, color: '#fca5a5', size: 12.5 },
    { name: 'ENGLISH CHANNEL (ONLY 35 KM WIDE AT DOVER)', lon: -1.25, lat: 50.08, color: '#60a5fa', size: 11 },
    { name: 'NORTH SEA', lon: 2.35, lat: 52.15, color: '#60a5fa', size: 12 },
  ];

  const cities = [
    { name: 'Dover', lon: 1.31, lat: 51.13, dx: 8, dy: 4, anchor: 'start' },
    { name: 'Calais (1940 Airfields)', lon: 1.86, lat: 50.95, dx: 10, dy: 4, anchor: 'start', red: true },
    { name: 'Le Havre', lon: 0.11, lat: 49.49, dx: -10, dy: 2, anchor: 'end', red: true },
    { name: 'Exeter', lon: -3.53, lat: 50.72, dx: -8, dy: 16, anchor: 'end' },
    { name: 'Oxford', lon: -1.25, lat: 51.75, dx: -10, dy: 4, anchor: 'end' },
    { name: 'Cambridge', lon: 0.12, lat: 52.20, dx: 10, dy: -4, anchor: 'start' },
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <radialGradient id="oceanGrad" cx="50%" cy="48%" r="70%">
      <stop offset="0%" stop-color="#0b1a30"/>
      <stop offset="100%" stop-color="#060e1c"/>
    </radialGradient>
    <marker id="arrowBlue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#38bdf8"/>
    </marker>
    <marker id="arrowRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#f87171"/>
    </marker>
    <style>
      text { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
      .halo { paint-order: stroke; stroke: #060e1c; stroke-width: 4.2px; stroke-linejoin: round; }
      .halo-sm { paint-order: stroke; stroke: #060e1c; stroke-width: 3px; stroke-linejoin: round; }
    </style>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#oceanGrad)"/>
  ${countryPaths}

  <!-- Evacuation rail lines -->
  ${evacRoutes
    .map((r) => {
      const [tlx, tly] = pt(r.lx, r.ly);
      return `
        <path d="${smoothPath(r.pts)}" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#arrowBlue)" opacity="0.88"/>
        <text x="${tlx.toFixed(1)}" y="${tly.toFixed(1)}" text-anchor="${r.anchor}" fill="#7dd3fc" font-size="12.5" font-weight="700" class="halo-sm">${r.label}</text>
      `;
    })
    .join('\n')}

  <!-- Blitz cross-Channel flight corridor -->
  ${blitzRoutes
    .map((pts) => `<path d="${smoothPath(pts)}" fill="none" stroke="#f87171" stroke-width="2.8" stroke-dasharray="8 5" marker-end="url(#arrowRed)" opacity="0.9"/>`)
    .join('\n')}
  ${(() => {
    const [bx, by] = pt(1.05, 50.62);
    return `<text x="${bx.toFixed(1)}" y="${by.toFixed(1)}" fill="#fca5a5" font-size="12" font-weight="800" class="halo-sm">1940–41 BLITZ APPROACH (20 MINS FLIGHT)</text>`;
  })()}

  <!-- Region labels -->
  ${labels
    .map((l) => {
      const [x, y] = pt(l.lon, l.lat);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" fill="${l.color}" font-size="${l.size}" font-weight="800" letter-spacing="2.2" opacity="0.78" class="halo-sm">${l.name}</text>`;
    })
    .join('\n')}

  <!-- Towns -->
  ${cities
    .map((c) => {
      const [x, y] = pt(c.lon, c.lat);
      const fill = c.red ? '#f87171' : '#cbd5e1';
      return `
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="${fill}" stroke="#060e1c" stroke-width="1.5"/>
        <text x="${(x + c.dx).toFixed(1)}" y="${(y + c.dy).toFixed(1)}" text-anchor="${c.anchor}" fill="${c.red ? '#fecaca' : '#e2e8f0'}" font-size="13" font-weight="700" class="halo-sm">${c.name}</text>
      `;
    })
    .join('\n')}

  <!-- London Box -->
  <rect x="${(lx - 18).toFixed(1)}" y="${(ly - 9).toFixed(1)}" width="36" height="18" rx="3" fill="rgba(245, 200, 92, 0.25)" stroke="#f5c85c" stroke-width="2.2"/>
  <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4.5" fill="#f5c85c" stroke="#060e1c" stroke-width="1.5"/>
  <text x="${(lx + 24).toFixed(1)}" y="${(ly - 22).toFixed(1)}" fill="#fde68a" font-size="17" font-weight="800" letter-spacing="1.1" class="halo">WARTIME LONDON</text>
  <text x="${(lx + 24).toFixed(1)}" y="${(ly - 5).toFixed(1)}" fill="#f5c85c" font-size="12.5" font-weight="700" class="halo-sm">Thames Docks &amp; City Centre</text>

  <!-- Scale bar -->
  <g transform="translate(24, ${HEIGHT - 36})">
    <rect x="-8" y="-14" width="${Math.round(scale100KmPx) + 20}" height="32" rx="6" fill="rgba(7,16,31,0.82)" stroke="rgba(148,163,184,0.28)"/>
    <line x1="2" y1="6" x2="${(2 + scale100KmPx).toFixed(1)}" y2="6" stroke="#e2e8f0" stroke-width="2.5"/>
    <line x1="2" y1="1" x2="2" y2="11" stroke="#e2e8f0" stroke-width="2"/>
    <line x1="${(2 + scale100KmPx).toFixed(1)}" y1="1" x2="${(2 + scale100KmPx).toFixed(1)}" y2="11" stroke="#e2e8f0" stroke-width="2"/>
    <text x="${(2 + scale100KmPx / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700">100 km</text>
  </g>

  <!-- North indicator -->
  <g transform="translate(${WIDTH - 38}, 36)">
    <circle cx="0" cy="0" r="18" fill="rgba(10, 16, 29, 0.72)" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.2"/>
    <polygon points="0,-12 4.5,3 0,0 -4.5,3" fill="#f5c85c"/>
    <text x="0" y="13" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-weight="800">N</text>
  </g>
</svg>`;

  return { svg, londonPctX, londonPctY };
}

function buildLocatorSvg() {
  // Mercator centered cleanly at [-0.115, 51.5205] enclosing Kensington Gardens (0.178°W), Swiss Cottage (51.543°N), Whitehall (51.502°N), and East End Docks (0.04°W)
  const projection = d3Geo
    .geoMercator()
    .center([-0.112, 51.520])
    .scale(268000)
    .translate([WIDTH / 2, HEIGHT / 2]);

  const pt = (lon, lat) => projection([lon, lat]);
  const pct = (lon, lat) => {
    const [x, y] = pt(lon, lat);
    return {
      x: Number(((x / WIDTH) * 100).toFixed(2)),
      y: Number(((y / HEIGHT) * 100).toFixed(2)),
      px: x,
      py: y,
    };
  };

  const smoothLine = (pts) => {
    const p = pts.map(([lon, lat]) => pt(lon, lat));
    let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2;
      const my = (p[i][1] + p[i + 1][1]) / 2;
      d += ` Q ${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const last = p[p.length - 1];
    d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
    return d;
  };

  const polyPath = (pts) => {
    const p = pts.map(([lon, lat]) => pt(lon, lat));
    return 'M ' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ') + ' Z';
  };

  // True lon/lat River Thames meander
  const thamesPath = [
    [-0.215, 51.491],
    [-0.175, 51.482],
    [-0.145, 51.485],
    [-0.125, 51.493],
    [-0.122, 51.501],
    [-0.119, 51.507],
    [-0.108, 51.510],
    [-0.095, 51.510],
    [-0.086, 51.507],
    [-0.075, 51.505],
    [-0.056, 51.504],
    [-0.044, 51.501],
    [-0.032, 51.506],
    [-0.025, 51.504],
    [-0.018, 51.492],
    [-0.005, 51.488],
    [0.010, 51.501],
  ];

  // Regent's Canal arc across North London
  const canalPath = [
    [-0.190, 51.524],
    [-0.165, 51.535],
    [-0.140, 51.538],
    [-0.118, 51.534],
    [-0.090, 51.532],
    [-0.055, 51.530],
    [-0.038, 51.518],
  ];

  // Royal Parks & green spaces (accurate polygons)
  const parks = [
    {
      name: 'Kensington Gardens\n& Hyde Park',
      lx: -0.169,
      ly: 51.507,
      poly: [
        [-0.188, 51.511],
        [-0.153, 51.512],
        [-0.152, 51.503],
        [-0.186, 51.502],
      ],
    },
    {
      name: "St James's & Green Park",
      lx: -0.138,
      ly: 51.503,
      poly: [
        [-0.150, 51.507],
        [-0.131, 51.504],
        [-0.130, 51.500],
        [-0.147, 51.501],
      ],
    },
    {
      name: "Regent's Park",
      lx: -0.154,
      ly: 51.531,
      poly: [
        [-0.166, 51.536],
        [-0.144, 51.536],
        [-0.144, 51.525],
        [-0.164, 51.524],
      ],
    },
    {
      name: 'Victoria Park',
      lx: -0.041,
      ly: 51.536,
      poly: [
        [-0.052, 51.539],
        [-0.030, 51.540],
        [-0.031, 51.533],
        [-0.050, 51.533],
      ],
    },
  ];

  // East End Docks target basins (London Docks Wapping & Surrey Commercial Docks)
  const dockBasins = [
    { name: 'Wapping & London Docks', lon: -0.060, lat: 51.508, w: 38, h: 16 },
    { name: 'Surrey Commercial Docks', lon: -0.043, lat: 51.496, w: 54, h: 24 },
  ];

  // Major Wartime Roads & Mainline Railway Spokes
  const roads = [
    [[-0.205, 51.509], [-0.152, 51.514], [-0.128, 51.516], [-0.098, 51.514], [-0.070, 51.516], [-0.025, 51.525]], // Oxford St -> Holborn -> City -> Mile End Rd
    [[-0.126, 51.498], [-0.126, 51.508], [-0.112, 51.512], [-0.098, 51.513], [-0.082, 51.518]], // Whitehall -> Fleet St -> City -> Liverpool St
    [[-0.186, 51.516], [-0.156, 51.523], [-0.124, 51.528], [-0.092, 51.527], [-0.065, 51.526]], // Marylebone / Euston Rd -> City Rd -> Bethnal Green
    [[-0.175, 51.516], [-0.186, 51.535], [-0.174, 51.543], [-0.165, 51.548]], // Edgware / Finchley Rd -> Swiss Cottage
    [[-0.195, 51.499], [-0.177, 51.502], [-0.152, 51.502], [-0.127, 51.502]], // Kensington Rd -> Knightsbridge -> Whitehall
    [[-0.114, 51.505], [-0.100, 51.499], [-0.086, 51.505], [-0.070, 51.494], [-0.038, 51.486]], // Southbank / Borough / Rotherhithe
  ];

  const railSpokes = [
    [[-0.082, 51.518], [-0.074, 51.528], [-0.068, 51.548]], // Liverpool St mainline North
    [[-0.176, 51.516], [-0.215, 51.524]], // Paddington West
    [[-0.124, 51.531], [-0.126, 51.548]], // King's Cross / St Pancras North
    [[-0.114, 51.503], [-0.118, 51.485]], // Waterloo South
  ];

  // Wartime London Grid (subtle 1 km graticule)
  const gridLines = [];
  for (let lon = -0.20; lon <= -0.02; lon += 0.02) {
    const [x] = pt(lon, 51.52);
    gridLines.push(`<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${HEIGHT}" stroke="rgba(148, 163, 184, 0.08)" stroke-width="1"/>`);
  }
  for (let lat = 51.49; lat <= 51.55; lat += 0.01) {
    const [, y] = pt(-0.11, lat);
    gridLines.push(`<line x1="0" y1="${y.toFixed(1)}" x2="${WIDTH}" y2="${y.toFixed(1)}" stroke="rgba(148, 163, 184, 0.08)" stroke-width="1"/>`);
  }

  // Exact 6 sites + labels
  const sites = [
    { order: 1, name: 'Liverpool St Station', lon: -0.0823, lat: 51.5178 },
    { order: 2, name: 'Tower Bridge & Docks', lon: -0.0754, lat: 51.5055 },
    { order: 3, name: 'Swiss Cottage Tube & Shelters', lon: -0.1740, lat: 51.5430 },
    { order: 4, name: "St Paul's Cathedral", lon: -0.0984, lat: 51.5138 },
    { order: 5, name: 'Kensington Allotments', lon: -0.1777, lat: 51.5025 },
    { order: 6, name: 'Whitehall & Cenotaph', lon: -0.1263, lat: 51.5024 },
  ];

  const siteCoords = sites.map((s) => ({ ...s, ...pct(s.lon, s.lat) }));

  // 2 km scale bar at lat 51.505
  const [sA] = [pt(-0.11, 51.505)];
  const [sB] = [pt(-0.11 + 2 / (111.32 * Math.cos((51.505 * Math.PI) / 180)), 51.505)];
  const scale2KmPx = Math.abs(sB[0] - sA[0]);

  const districtLabels = [
    { text: 'CITY OF LONDON', lon: -0.095, lat: 51.519, dx: 0, dy: -18 },
    { text: 'WESTMINSTER', lon: -0.141, lat: 51.497, dx: 0, dy: 0 },
    { text: 'EAST END DOCKS (1940 TARGET)', lon: -0.049, lat: 51.515, dx: 0, dy: -4, color: '#fca5a5' },
    { text: 'RIVER THAMES', lon: -0.109, lat: 51.5095, dx: 0, dy: 2, color: '#7dd3fc' },
    { text: 'SWISS COTTAGE', lon: -0.174, lat: 51.545, dx: 0, dy: -4, color: '#cbd5e1', size: 10 },
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <radialGradient id="cityBg" cx="50%" cy="50%" r="72%">
      <stop offset="0%" stop-color="#172033"/>
      <stop offset="100%" stop-color="#0b1120"/>
    </radialGradient>
    <style>
      text { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
      .halo { paint-order: stroke; stroke: #0b1120; stroke-width: 3.6px; stroke-linejoin: round; }
    </style>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#cityBg)"/>
  ${gridLines.join('\n')}

  <!-- Parks -->
  ${parks
    .map((p) => {
      const [lx, ly] = pt(p.lx, p.ly);
      return `
        <path d="${polyPath(p.poly)}" fill="rgba(34, 197, 94, 0.14)" stroke="rgba(74, 222, 128, 0.34)" stroke-width="1.3"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="#86efac" font-size="10.5" font-weight="700" opacity="0.72" class="halo">${p.name.split('\n')[0]}</text>
      `;
    })
    .join('\n')}

  <!-- Wartime East End Docks target zone -->
  ${(() => {
    const [dx, dy] = pt(-0.048, 51.503);
    return `<ellipse cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" rx="150" ry="72" fill="rgba(248, 113, 113, 0.11)" stroke="rgba(248, 113, 113, 0.42)" stroke-width="1.4" stroke-dasharray="6 4"/>`;
  })()}

  <!-- Dock water basins -->
  ${dockBasins
    .map((d) => {
      const [x, y] = pt(d.lon, d.lat);
      return `<rect x="${(x - d.w / 2).toFixed(1)}" y="${(y - d.h / 2).toFixed(1)}" width="${d.w}" height="${d.h}" rx="3" fill="#0f2d4e" stroke="#38bdf8" stroke-width="1.2" opacity="0.85"/>`;
    })
    .join('\n')}

  <!-- Major roads & rail links -->
  ${roads.map((r) => `<path d="${smoothLine(r)}" fill="none" stroke="rgba(203, 213, 225, 0.22)" stroke-width="2.2" stroke-linecap="round"/>`).join('\n')}
  ${railSpokes.map((r) => `<path d="${smoothLine(r)}" fill="none" stroke="rgba(148, 163, 184, 0.38)" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>`).join('\n')}

  <!-- Regent's Canal -->
  <path d="${smoothLine(canalPath)}" fill="none" stroke="#38bdf8" stroke-width="2.2" opacity="0.55"/>

  <!-- River Thames (broad tidal channel) -->
  <path d="${smoothLine(thamesPath)}" fill="none" stroke="#0b2340" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${smoothLine(thamesPath)}" fill="none" stroke="#2563eb" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
  <path d="${smoothLine(thamesPath)}" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>

  <!-- Bridges across Thames (subtle ticks) -->
  ${[[-0.1235, 51.5008], [-0.1145, 51.5067], [-0.1045, 51.5100], [-0.0878, 51.5078], [-0.0754, 51.5055]]
    .map(([lon, lat]) => {
      const [x, y] = pt(lon, lat);
      return `<line x1="${x.toFixed(1)}" y1="${(y - 11).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 11).toFixed(1)}" stroke="#94a3b8" stroke-width="3"/>`;
    })
    .join('\n')}

  <!-- District & River labels -->
  ${districtLabels
    .map((d) => {
      const [x, y] = pt(d.lon, d.lat);
      return `<text x="${(x + d.dx).toFixed(1)}" y="${(y + d.dy).toFixed(1)}" text-anchor="middle" fill="${d.color || '#94a3b8'}" font-size="${d.size || 11.5}" font-weight="800" letter-spacing="1.6" class="halo">${d.text}</text>`;
    })
    .join('\n')}

  <!-- Scale bar -->
  <g transform="translate(24, ${HEIGHT - 36})">
    <rect x="-8" y="-14" width="${Math.round(scale2KmPx) + 20}" height="32" rx="6" fill="rgba(7,16,31,0.84)" stroke="rgba(148,163,184,0.28)"/>
    <line x1="2" y1="6" x2="${(2 + scale2KmPx).toFixed(1)}" y2="6" stroke="#e2e8f0" stroke-width="2.5"/>
    <line x1="2" y1="1" x2="2" y2="11" stroke="#e2e8f0" stroke-width="2"/>
    <line x1="${(2 + scale2KmPx).toFixed(1)}" y1="1" x2="${(2 + scale2KmPx).toFixed(1)}" y2="11" stroke="#e2e8f0" stroke-width="2"/>
    <text x="${(2 + scale2KmPx / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700">2 km</text>
  </g>

  <!-- North indicator -->
  <g transform="translate(${WIDTH - 38}, 36)">
    <circle cx="0" cy="0" r="18" fill="rgba(10, 16, 29, 0.72)" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.2"/>
    <polygon points="0,-12 4.5,3 0,0 -4.5,3" fill="#f5c85c"/>
    <text x="0" y="13" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-weight="800">N</text>
  </g>
</svg>`;

  return { svg, siteCoords };
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const region = buildRegionSvg();
  const locator = buildLocatorSvg();

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });

    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:#060e1c;">${region.svg}</body></html>`);
    await page.screenshot({ path: OUT_REGION, type: 'png' });

    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:#0b1120;">${locator.svg}</body></html>`);
    await page.screenshot({ path: OUT_LOCATOR, type: 'png' });

    console.log('Generated region map:', OUT_REGION, `anchor=(${region.londonPctX}%, ${region.londonPctY}%)`);
    console.log('Generated locator map:', OUT_LOCATOR);
    console.log('Site percentages:', JSON.stringify(locator.siteCoords, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
