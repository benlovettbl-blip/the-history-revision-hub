/**
 * Offline Regional Context Map Generator for Step Into: Ypres
 * Shows Ypres in relation to England, the English Channel, Belgium, France, Germany,
 * the 1914-18 Western Front Line, and the Channel hospital ports.
 *
 * Output: public/images/step_into/ypres/ypres_western_front_context.png (1350x600, 2.25:1)
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as d3Geo from 'd3-geo';
import * as topojson from 'topojson-client';
import puppeteer from 'puppeteer';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const OUT_PNG = path.join(ROOT, 'public', 'images', 'step_into', 'ypres', 'ypres_western_front_context.png');
const OUT_SVG = path.join(ROOT, 'temp_backups', 'ypres_regional_debug.svg');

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

function run() {
  const topo = require('world-atlas/countries-10m.json');
  const countries = topojson.feature(topo, topo.objects.countries);

  // Centered Mercator framing Southern England, Channel ports, Belgium, N. France & W. Germany
  const projection = d3Geo
    .geoMercator()
    .center([2.75, 50.28])
    .scale(7200)
    .translate([WIDTH / 2, HEIGHT / 2])
    .clipExtent([
      [0, 0],
      [WIDTH, HEIGHT],
    ]);
  const pathGen = d3Geo.geoPath(projection);

  const projPt = (lon, lat) => projection([lon, lat]);
  const linePath = (lonLatPts) => {
    const pts = lonLatPts.map(([lon, lat]) => projPt(lon, lat));
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
    }
    return d;
  };
  const smoothPath = (lonLatPts) => {
    const pts = lonLatPts.map(([lon, lat]) => projPt(lon, lat));
    if (pts.length < 3) return linePath(lonLatPts);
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

  const THEATRE_COUNTRIES = new Set([
    'Belgium',
    'France',
    'United Kingdom',
    'Germany',
    'Netherlands',
    'Luxembourg',
    'Switzerland',
  ]);
  const countryPaths = countries.features
    .filter((f) => THEATRE_COUNTRIES.has(String(f.properties?.name || '')))
    .map((f) => {
      const d = pathGen(f);
      if (!d) return '';
      const name = String(f.properties?.name || '');
      const isBelgium = name === 'Belgium';
      const isFrance = name === 'France';
      const fill = isBelgium ? '#1d3252' : isFrance ? '#162742' : '#111e33';
      return `<path d="${d}" fill="${fill}" stroke="#526580" stroke-width="1.4"/>`;
    })
    .join('\n');

  // Approximate 1915-1917 stabilized Western Front trace (Nieuwpoort -> Ypres -> Arras -> Somme -> Verdun -> Swiss border)
  const westernFrontPts = [
    [2.75, 51.14], // Nieuwpoort / North Sea
    [2.79, 51.00],
    [2.95, 50.85], // Ypres Salient bulge
    [2.82, 50.70], // Messines / Armentieres
    [2.86, 50.45], // Loos / Lens
    [2.82, 50.29], // Arras
    [2.72, 50.00], // Somme
    [3.05, 49.68],
    [3.42, 49.45], // Aisne
    [4.05, 49.26], // Reims
    [4.88, 49.22], // Argonne
    [5.44, 49.18], // Verdun
    [5.85, 48.92], // St Mihiel
    [6.60, 48.55],
    [7.15, 47.90], // South toward Vosges / Swiss border
  ];

  // Channel evacuation arc: Ypres -> Poperinghe -> Calais / Boulogne -> Dover
  const evacRailPts = [
    [2.89, 50.85], // Ypres
    [2.68, 50.85], // Poperinghe
    [2.38, 50.95],
    [1.86, 50.95], // Calais
    [1.61, 50.73], // Boulogne Base Hospitals
  ];

  const [yx, yy] = projPt(2.8857, 50.8511);
  const ypresPctX = +((yx / WIDTH) * 100).toFixed(2);
  const ypresPctY = +((yy / HEIGHT) * 100).toFixed(2);

  // Graticule
  const grat = d3Geo.geoGraticule().step([2, 1])();
  const gratPath = pathGen(grat) || '';

  // Cities & Ports
  const ports = [
    { name: 'Dunkirk', lon: 2.38, lat: 51.03, dx: 0, dy: -12, anchor: 'middle' },
    { name: 'Calais', lon: 1.86, lat: 50.95, dx: -10, dy: -10, anchor: 'end' },
    { name: 'Boulogne', lon: 1.61, lat: 50.73, dx: -12, dy: 5, anchor: 'end', sub: 'Base Hospitals' },
    { name: 'Dover', lon: 1.31, lat: 51.13, dx: -10, dy: -8, anchor: 'end' },
  ];

  const cities = [
    { name: 'London', lon: -0.12, lat: 51.50, dx: -10, dy: 4, anchor: 'end' },
    { name: 'Brussels', lon: 4.35, lat: 50.85, dx: 11, dy: 4, anchor: 'start' },
    { name: 'Arras', lon: 2.78, lat: 50.29, dx: -11, dy: 4, anchor: 'end' },
    { name: 'Somme', lon: 2.70, lat: 50.00, dx: -11, dy: 5, anchor: 'end' },
    { name: 'Verdun', lon: 5.38, lat: 49.16, dx: 11, dy: 5, anchor: 'start' },
    { name: 'Paris', lon: 2.35, lat: 48.86, dx: -11, dy: 5, anchor: 'end' },
  ];

  // Country labels
  const countryLabels = [
    { name: 'ENGLAND', lon: -0.15, lat: 51.18, color: '#94a3b8' },
    { name: 'ENGLISH CHANNEL', lon: 0.15, lat: 50.32, color: '#38bdf8', letter: '2.6' },
    { name: 'BELGIUM', lon: 4.75, lat: 50.42, color: '#cbd5e1' },
    { name: 'FRANCE', lon: 1.45, lat: 49.42, color: '#cbd5e1' },
    { name: 'NETHERLANDS', lon: 5.35, lat: 51.56, color: '#94a3b8' },
    { name: 'GERMANY', lon: 6.45, lat: 50.55, color: '#94a3b8' },
  ];

  // True 50 km metric scale bar around lat 50.85
  const pxPerLon = Math.abs(projPt(3.8857, 50.85)[0] - projPt(2.8857, 50.85)[0]);
  const kmPerLon = 111.32 * Math.cos((50.85 * Math.PI) / 180); // ~70.29 km
  const scale50KmPx = (50 / kmPerLon) * pxPerLon;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <style>
      .halo { paint-order: stroke fill; stroke: #07101f; stroke-width: 5px; stroke-linejoin: round; font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; }
      .halo-sm { paint-order: stroke fill; stroke: #07101f; stroke-width: 4px; stroke-linejoin: round; font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; }
    </style>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="#07101f"/>
  <path d="${gratPath}" fill="none" stroke="rgba(148,163,184,0.08)" stroke-width="1"/>
  ${countryPaths}

  <!-- Country & Sea Labels -->
  ${countryLabels
    .map((c) => {
      const [x, y] = projPt(c.lon, c.lat);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" fill="${c.color}" font-size="13.5" font-weight="800" letter-spacing="${c.letter || '3.2'}" opacity="0.72" class="halo-sm">${c.name}</text>`;
    })
    .join('\n  ')}

  <!-- Evacuation Rail Line: Ypres to Channel Base Hospitals -->
  <path d="${smoothPath(evacRailPts)}" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="6 5" opacity="0.82"/>

  <!-- 1914-18 Western Front Line -->
  <path d="${smoothPath(westernFrontPts)}" fill="none" stroke="#f87171" stroke-width="3.2" stroke-dasharray="9 6" stroke-linecap="round"/>

  <!-- Front Label -->
  ${(() => {
    const [fx, fy] = projPt(3.75, 49.62);
    return `<text x="${fx.toFixed(1)}" y="${(fy - 18).toFixed(1)}" fill="#fca5a5" font-size="13.5" font-weight="800" letter-spacing="1.2" transform="rotate(20 ${fx.toFixed(1)} ${(fy - 18).toFixed(1)})" class="halo-sm">1914–18 WESTERN FRONT</text>`;
  })()}

  <!-- Ports & Cities -->
  ${ports
    .map((p) => {
      const [x, y] = projPt(p.lon, p.lat);
      return `
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#38bdf8" stroke="#07101f" stroke-width="1.6"/>
        <text x="${(x + p.dx).toFixed(1)}" y="${(y + p.dy).toFixed(1)}" text-anchor="${p.anchor}" fill="#bae6fd" font-size="14" font-weight="700" class="halo-sm">${p.name}</text>
        ${p.sub ? `<text x="${(x + p.dx).toFixed(1)}" y="${(y + p.dy + 16).toFixed(1)}" text-anchor="${p.anchor}" fill="#7dd3fc" font-size="11.5" font-weight="600" class="halo-sm">${p.sub}</text>` : ''}
      `;
    })
    .join('\n  ')}

  ${cities
    .map((c) => {
      const [x, y] = projPt(c.lon, c.lat);
      return `
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#cbd5e1" stroke="#07101f" stroke-width="1.5"/>
        <text x="${(x + c.dx).toFixed(1)}" y="${(y + c.dy).toFixed(1)}" text-anchor="${c.anchor}" fill="#e2e8f0" font-size="13.5" font-weight="700" class="halo-sm">${c.name}</text>
      `;
    })
    .join('\n  ')}

  <!-- Ypres Salient Locator Box + Callout -->
  <rect x="${(yx - 16).toFixed(1)}" y="${(yy - 9).toFixed(1)}" width="32" height="18" rx="3" fill="rgba(245, 200, 92, 0.22)" stroke="#f5c85c" stroke-width="2.2"/>
  <circle cx="${yx.toFixed(1)}" cy="${yy.toFixed(1)}" r="4.5" fill="#f5c85c" stroke="#07101f" stroke-width="1.5"/>
  <text x="${(yx + 20).toFixed(1)}" y="${(yy - 26).toFixed(1)}" text-anchor="start" fill="#fde68a" font-size="17" font-weight="800" letter-spacing="1.2" class="halo">YPRES SALIENT</text>
  <text x="${(yx + 20).toFixed(1)}" y="${(yy - 9).toFixed(1)}" text-anchor="start" fill="#f5c85c" font-size="13" font-weight="700" class="halo-sm">45 km from Channel ports</text>

  <!-- Bottom-Left 50 km Scale Bar -->
  <g transform="translate(24, ${HEIGHT - 36})">
    <rect x="-8" y="-14" width="${Math.round(scale50KmPx) + 20}" height="32" rx="6" fill="rgba(7,16,31,0.82)" stroke="rgba(148,163,184,0.28)"/>
    <line x1="2" y1="6" x2="${(2 + scale50KmPx).toFixed(1)}" y2="6" stroke="#e2e8f0" stroke-width="2.5"/>
    <line x1="2" y1="1" x2="2" y2="11" stroke="#e2e8f0" stroke-width="2"/>
    <line x1="${(2 + scale50KmPx).toFixed(1)}" y1="1" x2="${(2 + scale50KmPx).toFixed(1)}" y2="11" stroke="#e2e8f0" stroke-width="2"/>
    <text x="${(2 + scale50KmPx / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="#e2e8f0" font-family="'Inter', sans-serif" font-size="11.5" font-weight="700">50 km</text>
  </g>

  <!-- Discreet Top-Right North Indicator -->
  <g transform="translate(${WIDTH - 38}, 36)">
    <circle cx="0" cy="0" r="18" fill="rgba(10, 16, 29, 0.72)" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.2"/>
    <polygon points="0,-12 4.5,3 0,0 -4.5,3" fill="#f5c85c"/>
    <text x="0" y="13" text-anchor="middle" fill="#e2e8f0" font-family="'Inter', sans-serif" font-size="9.5" font-weight="800">N</text>
  </g>
</svg>`;

  fs.mkdirSync(path.dirname(OUT_SVG), { recursive: true });
  fs.writeFileSync(OUT_SVG, svg, 'utf8');

  (async () => {
    const browser = await puppeteer.launch({
      executablePath: findChrome(),
      headless: 'new',
      args: ['--no-sandbox'],
    });
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
      await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:#07101f;">${svg.replace(/^<\?xml[^>]*\?>\s*/i, '')}</body></html>`);
      fs.mkdirSync(path.dirname(OUT_PNG), { recursive: true });
      await page.screenshot({ path: OUT_PNG, type: 'png' });
      const bytes = fs.statSync(OUT_PNG).size;
      console.log(`Generated ${OUT_PNG} (${WIDTH}x${HEIGHT}, ${(bytes / 1024).toFixed(1)} KB)`);
      console.log(`Ypres region coords: regionYpresX=${ypresPctX}, regionYpresY=${ypresPctY}`);
    } finally {
      await browser.close();
    }
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

run();
