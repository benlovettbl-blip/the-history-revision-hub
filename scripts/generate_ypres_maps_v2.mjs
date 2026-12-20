/**
 * Offline Cartographic Generator for Step Into: Ypres (v2.2)
 *
 * Bakes 3 static 2700×1200 (1350×600 @ 2x) PNG plates offline via Puppeteer +
 * MapLibre GL JS + OpenFreeMap (`bright` style, MIT / ODbL commercial-cleared) +
 * Copernicus DEM GLO-90 elevation relief (cached locally in temp_backups/).
 * Zero third-party network pings at runtime.
 *
 * Outputs:
 *   1. public/images/step_into/ypres/ypres_europe_modern.png
 *      - Modern Southern England, English Channel, Belgium & N. France overview
 *   2. public/images/step_into/ypres/ypres_modern_base.png
 *      - Real modern-day Ypres & Flanders countryside (exact shared camera with Plate 3)
 *   3. public/images/step_into/ypres/ypres_topo_locator.png
 *      - Pixel-locked 1914–18 Wartime Ypres Salient relief map (exact same camera & bounds)
 *
 * Plus a 50/50 registration verification blend:
 *   temp_backups/ypres_candidates/verify_map_lock.png
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'images', 'step_into', 'ypres');
const OUT_EUROPE = path.join(OUT_DIR, 'ypres_europe_modern.png');
const OUT_MODERN = path.join(OUT_DIR, 'ypres_modern_base.png');
const OUT_WARTIME = path.join(OUT_DIR, 'ypres_topo_locator.png');
const OUT_EVAC = path.join(OUT_DIR, 'ypres_evacuation_corridor.png');
const CACHE_PATH = path.join(ROOT, 'temp_backups', 'ypres_copernicus_dem_v2_grid.json');
const VERIFY_DIR = path.join(ROOT, 'temp_backups', 'ypres_candidates');
const OUT_VERIFY = path.join(VERIFY_DIR, 'verify_map_lock.png');

const WIDTH = 1350;
const HEIGHT = 600;

// Shared pixel-locked camera for Plate 2 (Modern Ypres) & Plate 3 (1914–18 Wartime Relief)
// Shifted slightly north so Langemark German Cemetery (50.9204°N) sits cleanly INSIDE the frame!
const YPRES_CENTER = [2.940, 50.876];
const YPRES_ZOOM = 11.12;

// Plate 4 camera: Full RAMC Chain of Evacuation corridor from Passchendaele to Boulogne, Étaples & Dover
const EVAC_CENTER = [2.16, 50.74];
const EVAC_ZOOM = 8.22;

// Plate 1 camera: Southern England, English Channel, Belgium, N. France & W. Germany
const EUROPE_CENTER = [2.55, 50.35];
const EUROPE_ZOOM = 6.2;

const SITES = [
  { order: 1, id: 'cloth_hall', name: 'Cloth Hall', lon: 2.8857, lat: 50.8511 },
  { order: 2, id: 'ramparts', name: 'Ramparts', lon: 2.8935, lat: 50.8473 },
  { order: 3, id: 'essex_farm', name: 'Essex Farm', lon: 2.8729, lat: 50.8712 },
  { order: 4, id: 'passchendaele', name: 'Passchendaele', lon: 2.9500, lat: 50.8620 },
  { order: 5, id: 'tyne_cot', name: 'Tyne Cot', lon: 2.9990, lat: 50.8872 },
  { order: 6, id: 'menin_gate', name: 'Menin Gate', lon: 2.8911, lat: 50.8520 },
];

const EXTRA_CALLOUTS = [
  { id: 'langemark', label: 'Langemark German Cemetery (5 km WNW)', lon: 2.9170, lat: 50.9204 },
];

const GRID_COLS = 60;
const GRID_ROWS = 28;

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

function makeModernEuropeStyle(base) {
  const s = structuredClone(base);
  const hideIds = new Set([
    'poi_r20', 'poi_r7', 'poi_r1', 'poi_transit',
    'highway-name-path', 'highway-name-minor', 'highway-name-major',
    'highway-shield-non-us', 'highway-shield-us-interstate', 'road_shield_us',
    'road_oneway', 'road_oneway_opposite', 'airport',
    'label_other', 'label_village', 'label_town',
    'building', 'building-top', 'ferry',
  ]);
  for (const layer of s.layers) {
    if (hideIds.has(layer.id)) {
      layer.layout = { ...(layer.layout || {}), visibility: 'none' };
    }
    if (layer.id === 'label_city' || layer.id === 'label_city_capital') {
      layer.paint = { ...(layer.paint || {}), 'text-opacity': 0.88 };
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field']) {
      layer.layout = { ...layer.layout, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']] };
    }
  }
  return s;
}

function makeModernYpresStyle(base) {
  const s = structuredClone(base);
  const hidePrefixes = ['poi_r', 'road_oneway', 'highway-shield', 'road_shield', 'airport'];
  const hideIds = new Set(['poi_transit', 'highway-name-path', 'label_other']);
  for (const layer of s.layers) {
    if (hideIds.has(layer.id) || hidePrefixes.some((p) => layer.id.startsWith(p))) {
      layer.layout = { ...(layer.layout || {}), visibility: 'none' };
    }
    if (layer.id === 'highway-name-minor') {
      layer.paint = { ...(layer.paint || {}), 'text-opacity': 0.45 };
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field'] && !layer.id.startsWith('highway-')) {
      layer.layout = { ...layer.layout, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']] };
    }
  }
  return s;
}

// Dark translucent wartime line/water overlay layered ON TOP of Copernicus DEM hillshade
function makeWartimeBaseStyle(base) {
  const s = structuredClone(base);
  const hidePrefixes = [
    'poi_', 'highway-name-', 'highway-shield-', 'road_shield_',
    'road_oneway', 'airport', 'label_', 'water_name_', 'waterway_line_label',
    'cablecar', 'ferry',
  ];

  const outLayers = [];
  for (const layer of s.layers) {
    if (hidePrefixes.some((p) => layer.id.startsWith(p))) continue;

    const id = layer.id;
    const type = layer.type;
    const paint = { ...(layer.paint || {}) };

    if (id === 'background') {
      paint['background-color'] = 'rgba(0,0,0,0)';
    } else if (type === 'fill') {
      if (id === 'water' || id === 'water-intermittent') {
        paint['fill-color'] = '#1a4b91';
        paint['fill-outline-color'] = '#38bdf8';
        paint['fill-opacity'] = 0.88;
      } else if (id === 'building' || id === 'building-top') {
        paint['fill-color'] = '#e2e8f0';
        paint['fill-opacity'] = id === 'building-top' ? 0.16 : 0.11;
      } else if (id === 'park' || id.startsWith('landcover-wood')) {
        paint['fill-color'] = '#0d221c';
        paint['fill-opacity'] = 0.22;
      } else {
        // Keep land fills transparent so Copernicus DEM hillshade shows through cleanly
        continue;
      }
    } else if (type === 'line') {
      if (id.startsWith('waterway-')) {
        paint['line-color'] = '#38bdf8';
        paint['line-opacity'] = 0.82;
      } else if (id.includes('railway')) {
        paint['line-color'] = '#cbd5e1';
        paint['line-opacity'] = 0.32;
      } else if (id.includes('casing')) {
        paint['line-color'] = '#07101f';
        paint['line-opacity'] = 0.35;
      } else if (id.includes('motorway') || id.includes('trunk') || id.includes('primary')) {
        paint['line-color'] = 'rgba(226, 232, 240, 0.42)';
        paint['line-opacity'] = 0.9;
      } else if (id.includes('secondary') || id.includes('tertiary')) {
        paint['line-color'] = 'rgba(148, 163, 184, 0.28)';
        paint['line-opacity'] = 0.8;
      } else if (id.startsWith('boundary')) {
        paint['line-color'] = '#64748b';
        paint['line-opacity'] = 0.25;
      } else {
        paint['line-color'] = 'rgba(148, 163, 184, 0.16)';
        paint['line-opacity'] = 0.55;
      }
    } else {
      continue;
    }

    outLayers.push({ ...layer, paint });

    if (id === 'water') {
      outLayers.push({
        id: 'wartime-water-glow',
        type: 'line',
        source: layer.source,
        'source-layer': 'water',
        paint: {
          'line-color': '#38bdf8',
          'line-width': 1.5,
          'line-opacity': 0.85,
        },
      });
    }
  }

  s.layers = outLayers;
  return s;
}

async function fetchDemGrid(bounds) {
  const { west, east, south, north } = bounds;
  if (fs.existsSync(CACHE_PATH)) {
    const cached = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    if (
      cached &&
      cached.rows === GRID_ROWS &&
      cached.cols === GRID_COLS &&
      Array.isArray(cached.elevations) &&
      cached.elevations.length === GRID_ROWS * GRID_COLS &&
      Math.abs(cached.bounds.west - west) < 0.002 &&
      Math.abs(cached.bounds.east - east) < 0.002 &&
      Math.abs(cached.bounds.south - south) < 0.002 &&
      Math.abs(cached.bounds.north - north) < 0.002
    ) {
      console.log(`Loaded cached Copernicus DEM v2 grid (${GRID_COLS}x${GRID_ROWS})`);
      return cached.elevations;
    }
  }

  const total = GRID_ROWS * GRID_COLS;
  console.log(`Fetching Copernicus DEM GLO-90 grid (${GRID_COLS}x${GRID_ROWS} = ${total} pts) for bounds [${west.toFixed(4)}, ${south.toFixed(4)}]–[${east.toFixed(4)}, ${north.toFixed(4)}]...`);
  const elevations = new Array(total);
  const coords = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const lat = north - (r / (GRID_ROWS - 1)) * (north - south);
    for (let c = 0; c < GRID_COLS; c++) {
      const lon = west + (c / (GRID_COLS - 1)) * (east - west);
      coords.push({ lat: lat.toFixed(5), lon: lon.toFixed(5) });
    }
  }

  const BATCH = 100;
  for (let offset = 0; offset < coords.length; offset += BATCH) {
    const slice = coords.slice(offset, offset + BATCH);
    const lats = slice.map((p) => p.lat).join(',');
    const lons = slice.map((p) => p.lon).join(',');
    const url = `https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lons}`;
    let chunkElev = null;
    for (let attempt = 1; attempt <= 6; attempt++) {
      try {
        const res = await fetch(url);
        if (res.status === 429) {
          const ra = Number(res.headers.get('retry-after')) || 15;
          console.log(`  Rate-limited (429); waiting ${ra + 2}s...`);
          await new Promise((r) => setTimeout(r, (ra + 2) * 1000));
          continue;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!Array.isArray(json.elevation) || json.elevation.length !== slice.length) {
          throw new Error('Unexpected elevation array length');
        }
        chunkElev = json.elevation;
        break;
      } catch (err) {
        if (attempt === 6) throw err;
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
    if (!chunkElev) throw new Error(`Failed DEM batch at offset ${offset}`);
    for (let i = 0; i < chunkElev.length; i++) {
      elevations[offset + i] = Number(chunkElev[i]);
    }
    const done = Math.min(coords.length, offset + slice.length);
    if (done === coords.length || Math.floor(offset / BATCH) % 5 === 4) {
      console.log(`  DEM ${done}/${coords.length} pts fetched`);
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(
    CACHE_PATH,
    JSON.stringify({
      source: 'Copernicus DEM GLO-90 via Open-Meteo Elevation API',
      bounds,
      rows: GRID_ROWS,
      cols: GRID_COLS,
      elevations,
    }),
  );
  return elevations;
}

function smoothDemGrid(raw, rows, cols) {
  const out = new Float64Array(rows * cols);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let sum = 0;
      let wSum = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = Math.max(0, Math.min(rows - 1, r + dr));
          const cc = Math.max(0, Math.min(cols - 1, c + dc));
          const w = dr === 0 && dc === 0 ? 4 : dr === 0 || dc === 0 ? 2 : 1;
          sum += raw[rr * cols + cc] * w;
          wSum += w;
        }
      }
      out[r * cols + c] = sum / wSum;
    }
  }
  return out;
}

const COLOR_STOPS = [
  { m: 18, rgb: [11, 21, 37] },   // lowland canal / clay floor
  { m: 25, rgb: [17, 31, 52] },   // town basin
  { m: 34, rgb: [33, 52, 74] },   // intermediate spur
  { m: 41, rgb: [86, 67, 42] },   // lower ridge flank
  { m: 49, rgb: [134, 92, 42] },  // upper slope
  { m: 57, rgb: [182, 124, 52] }, // commanding ridge crest
];

function hypsometricRgb(elevM) {
  if (elevM <= COLOR_STOPS[0].m) return COLOR_STOPS[0].rgb;
  const last = COLOR_STOPS[COLOR_STOPS.length - 1];
  if (elevM >= last.m) return last.rgb;
  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    const a = COLOR_STOPS[i];
    const b = COLOR_STOPS[i + 1];
    if (elevM >= a.m && elevM <= b.m) {
      const t = (elevM - a.m) / (b.m - a.m);
      return [
        a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t,
        a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t,
        a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t,
      ];
    }
  }
  return last.rgb;
}

function sampleBilinear(grid, rows, cols, xPx, yPx) {
  const gx = (xPx / (WIDTH - 1)) * (cols - 1);
  const gy = (yPx / (HEIGHT - 1)) * (rows - 1);
  const c0 = Math.max(0, Math.min(cols - 2, Math.floor(gx)));
  const r0 = Math.max(0, Math.min(rows - 2, Math.floor(gy)));
  const tx = gx - c0;
  const ty = gy - r0;
  const v00 = grid[r0 * cols + c0];
  const v10 = grid[r0 * cols + c0 + 1];
  const v01 = grid[(r0 + 1) * cols + c0];
  const v11 = grid[(r0 + 1) * cols + c0 + 1];
  return (v00 + (v10 - v00) * tx) * (1 - ty) + (v01 + (v11 - v01) * tx) * ty;
}

function buildTerrainBuffer(demGrid) {
  const buf = Buffer.alloc(WIDTH * HEIGHT * 4);
  const elevMap = new Float32Array(WIDTH * HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      elevMap[y * WIDTH + x] = sampleBilinear(demGrid, GRID_ROWS, GRID_COLS, x, y);
    }
  }
  const azRad = (315 * Math.PI) / 180;
  const altRad = (42 * Math.PI) / 180;
  const zenithRad = Math.PI / 2 - altRad;
  const pxMeters = 18.0;
  const zExag = 8.0;

  for (let y = 0; y < HEIGHT; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(HEIGHT - 1, y + 1);
    for (let x = 0; x < WIDTH; x++) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(WIDTH - 1, x + 1);
      const e = elevMap[y * WIDTH + x];
      const dzdx = ((elevMap[y * WIDTH + xp] - elevMap[y * WIDTH + xm]) / (2 * pxMeters)) * zExag;
      const dzdy = ((elevMap[yp * WIDTH + x] - elevMap[ym * WIDTH + x]) / (2 * pxMeters)) * zExag;
      const slopeRad = Math.atan(Math.sqrt(dzdx * dzdx + dzdy * dzdy));
      const aspectRad = dzdx !== 0 || dzdy !== 0 ? Math.atan2(dzdy, -dzdx) : 0;
      const shade = Math.max(
        0,
        Math.min(
          1,
          Math.cos(zenithRad) * Math.cos(slopeRad) +
            Math.sin(zenithRad) * Math.sin(slopeRad) * Math.cos(azRad - aspectRad),
        ),
      );
      const factor = 0.78 + 0.36 * shade;
      const [r0, g0, b0] = hypsometricRgb(e);
      const idx = (y * WIDTH + x) * 4;
      buf[idx] = Math.max(0, Math.min(255, Math.round(r0 * factor)));
      buf[idx + 1] = Math.max(0, Math.min(255, Math.round(g0 * factor)));
      buf[idx + 2] = Math.max(0, Math.min(255, Math.round(b0 * factor)));
      buf[idx + 3] = 255;
    }
  }
  return buf;
}

function buildMarchingSquaresPath(demGrid, rows, cols, level) {
  const sx = WIDTH / (cols - 1);
  const sy = HEIGHT / (rows - 1);
  const segs = [];
  const interp = (p1, p2, v1, v2) => {
    const dv = v2 - v1;
    const t = Math.abs(dv) < 1e-6 ? 0.5 : Math.max(0, Math.min(1, (level - v1) / dv));
    return [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t];
  };
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const v0 = demGrid[r * cols + c];
      const v1 = demGrid[r * cols + c + 1];
      const v2 = demGrid[(r + 1) * cols + c + 1];
      const v3 = demGrid[(r + 1) * cols + c];
      const mask = (v0 >= level ? 8 : 0) | (v1 >= level ? 4 : 0) | (v2 >= level ? 2 : 0) | (v3 >= level ? 1 : 0);
      if (mask === 0 || mask === 15) continue;
      const x0 = c * sx, x1 = (c + 1) * sx, y0 = r * sy, y1 = (r + 1) * sy;
      const top = () => interp([x0, y0], [x1, y0], v0, v1);
      const right = () => interp([x1, y0], [x1, y1], v1, v2);
      const bottom = () => interp([x0, y1], [x1, y1], v3, v2);
      const left = () => interp([x0, y0], [x0, y1], v0, v3);
      const addSeg = (a, b) => segs.push(`M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
      switch (mask) {
        case 1: case 14: addSeg(left(), bottom()); break;
        case 2: case 13: addSeg(bottom(), right()); break;
        case 3: case 12: addSeg(left(), right()); break;
        case 4: case 11: addSeg(top(), right()); break;
        case 5: addSeg(left(), top()); addSeg(bottom(), right()); break;
        case 6: case 9: addSeg(top(), bottom()); break;
        case 7: case 8: addSeg(left(), top()); break;
        case 10: addSeg(top(), right()); addSeg(left(), bottom()); break;
      }
    }
  }
  return segs.join(' ');
}

function mapPageHtml(bg = '#0b1220') {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" />
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: ${bg}; }
    #terrain { position: absolute; inset: 0; width: ${WIDTH}px; height: ${HEIGHT}px; z-index: 1; display: none; }
    #map { position: absolute; inset: 0; width: ${WIDTH}px; height: ${HEIGHT}px; z-index: 2; }
    #overlay { position: absolute; inset: 0; width: ${WIDTH}px; height: ${HEIGHT}px; pointer-events: none; z-index: 10; }
    text { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  </style>
</head>
<body>
  <img id="terrain" alt="" />
  <div id="map"></div>
  <svg id="overlay" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"></svg>
</body>
</html>`;
}

async function waitForMapIdle(page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const m = window.__map;
        if (!m) return resolve();
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          setTimeout(resolve, 650);
        };
        m.once('idle', finish);
        setTimeout(finish, 18000);
      }),
  );
}

function svgChrome({ scalePx, scaleLabel, dark, creditText = '© OpenMapTiles © OpenStreetMap contributors' }) {
  const bgPill = dark ? 'rgba(7,16,31,0.84)' : 'rgba(255,255,255,0.88)';
  const fg = dark ? '#e2e8f0' : '#0f172a';
  const border = dark ? 'rgba(148,163,184,0.34)' : 'rgba(15,23,42,0.22)';
  const creditBg = dark ? 'rgba(7,16,31,0.9)' : 'rgba(255,255,255,0.94)';
  const creditFg = dark ? 'rgba(226,232,240,0.8)' : 'rgba(15,23,42,0.72)';
  const creditW = Math.round(creditText.length * 5.8 + 18);

  return `
    <g transform="translate(24, ${HEIGHT - 40})">
      <rect x="-8" y="-14" width="${Math.round(scalePx) + 20}" height="32" rx="6" fill="${bgPill}" stroke="${border}"/>
      <line x1="2" y1="6" x2="${(2 + scalePx).toFixed(1)}" y2="6" stroke="${fg}" stroke-width="2.4"/>
      <line x1="2" y1="1" x2="2" y2="11" stroke="${fg}" stroke-width="2"/>
      <line x1="${(2 + scalePx).toFixed(1)}" y1="1" x2="${(2 + scalePx).toFixed(1)}" y2="11" stroke="${fg}" stroke-width="2"/>
      <text x="${(2 + scalePx / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="${fg}" font-size="11.5" font-weight="700">${scaleLabel}</text>
    </g>

    <g transform="translate(${WIDTH - 36}, 36)">
      <circle cx="0" cy="0" r="18" fill="${bgPill}" stroke="${border}" stroke-width="1.2"/>
      <polygon points="0,-12 4.5,3 0,0 -4.5,3" fill="${dark ? '#f5c85c' : '#b45309'}"/>
      <text x="0" y="13" text-anchor="middle" fill="${fg}" font-size="9.5" font-weight="800">N</text>
    </g>

    <g transform="translate(${WIDTH - 10}, ${HEIGHT - 10})">
      <rect x="-${creditW}" y="-17" width="${creditW}" height="19" rx="4" fill="${creditBg}"/>
      <text x="-8" y="-4" text-anchor="end" fill="${creditFg}" font-size="10" font-weight="600">${creditText}</text>
    </g>
  `;
}

async function renderPlate(browser, { style, center, zoom, outPath, bg = '#0b1220', terrainDataUrl = null, buildOverlay, transparent = false }) {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 2 });
  await page.setContent(mapPageHtml(transparent ? 'transparent' : bg), { waitUntil: 'load' });

  if (terrainDataUrl) {
    await page.evaluate(async (src) => {
      const img = document.getElementById('terrain');
      img.style.display = 'block';
      img.src = src;
      await new Promise((res) => {
        if (img.complete) return res();
        img.onload = res;
        img.onerror = res;
      });
    }, terrainDataUrl);
  }

  await page.evaluate(
    async ({ st, ctr, zm }) => {
      const m = new window.maplibregl.Map({
        container: 'map',
        style: st,
        center: ctr,
        zoom: zm,
        preserveDrawingBuffer: true,
        fadeDuration: 0,
        attributionControl: false,
      });
      window.__map = m;
      await new Promise((res) => m.once('load', res));
    },
    { st: style, ctr: center, zm: zoom },
  );

  await waitForMapIdle(page);

  const projData = await page.evaluate(({ sitesList, calloutsList }) => {
    const m = window.__map;
    const p = (lon, lat) => {
      const pt = m.project([lon, lat]);
      return {
        x: Number(pt.x.toFixed(2)),
        y: Number(pt.y.toFixed(2)),
        pctX: Number(((pt.x / 1350) * 100).toFixed(2)),
        pctY: Number(((pt.y / 600) * 100).toFixed(2)),
      };
    };
    const b = m.getBounds();
    const bounds = {
      west: b.getWest(),
      east: b.getEast(),
      south: b.getSouth(),
      north: b.getNorth(),
    };
    const sites = sitesList.map((s) => ({ ...s, ...p(s.lon, s.lat) }));
    const callouts = calloutsList.map((c) => ({ ...c, ...p(c.lon, c.lat) }));

    // Scale bars
    const s2a = p(2.85, 50.85);
    const s2b = p(2.85 + 2 / (111.32 * Math.cos((50.85 * Math.PI) / 180)), 50.85);
    const s50a = p(1.5, 50.5);
    const s50b = p(1.5 + 50 / (111.32 * Math.cos((50.5 * Math.PI) / 180)), 50.5);

    // Regional points
    const ypres = p(2.8857, 50.8511);
    const poperinghe = p(2.725, 50.854);
    const calais = p(1.86, 50.95);
    const boulogne = p(1.61, 50.73);
    const dover = p(1.31, 51.13);
    const dunkirk = p(2.38, 51.03);
    const channelLbl = p(0.42, 50.42);
    const frontPts = [
      [2.75, 51.14], [2.79, 51.00], [2.95, 50.85], [2.82, 50.70],
      [2.86, 50.45], [2.82, 50.29], [2.72, 50.00], [3.05, 49.68],
      [3.42, 49.45], [4.05, 49.26], [4.88, 49.22], [5.44, 49.18],
      [5.85, 48.92], [6.60, 48.55], [7.15, 47.90],
    ].map(([lon, lat]) => p(lon, lat));
    const evacPts = [
      [2.8857, 50.8511], [2.725, 50.854], [2.38, 50.95], [1.86, 50.95], [1.61, 50.73],
    ].map(([lon, lat]) => p(lon, lat));

    // Local Ypres route waypoints (using real roads & canal)
    const legLonLats = {
      '1-2': [[2.8857, 50.8511], [2.8902, 50.8489], [2.8935, 50.8473]],
      '2-3': [[2.8935, 50.8473], [2.8888, 50.8565], [2.8805, 50.8635], [2.8729, 50.8712]],
      '3-4': [[2.8729, 50.8712], [2.9050, 50.8665], [2.9280, 50.8640], [2.9500, 50.8620]],
      '4-5': [[2.9500, 50.8620], [2.9685, 50.8685], [2.9845, 50.8778], [2.9990, 50.8872]],
      '5-6': [[2.9990, 50.8872], [2.9760, 50.8705], [2.9360, 50.8585], [2.8911, 50.8520]],
    };
    const routePct = {};
    for (const [k, pts] of Object.entries(legLonLats)) {
      routePct[k] = pts.map(([lon, lat]) => {
        const pt = p(lon, lat);
        return [pt.pctX, pt.pctY];
      });
    }

    // Label positions for wartime plate
    const lblYpres = p(2.8615, 50.8485);
    const lblCanal = p(2.8450, 50.8960);
    const lblMenin = p(2.9680, 50.8355);
    const lblPass = p(3.0460, 50.8980);
    const lblGhel = p(3.0500, 50.8425);
    const lblPop = p(2.7720, 50.8580);
    const lblLang = p(2.9170, 50.9204);
    const lblPot = p(2.9280, 50.8555);
    const lblZon = p(2.9885, 50.8710);

    // Subtle Ypres medieval town footprint polygon
    const ypresWall = [
      [2.8825, 50.8552], [2.8892, 50.8558], [2.8922, 50.8522],
      [2.8936, 50.8482], [2.8902, 50.8455], [2.8825, 50.8458], [2.8805, 50.8498],
    ].map(([lon, lat]) => p(lon, lat));

    return {
      bounds,
      sites,
      callouts,
      ypres,
      poperinghe,
      calais,
      boulogne,
      dover,
      dunkirk,
      channelLbl,
      frontPts,
      evacPts,
      routePct,
      scale2KmPx: Math.abs(s2b.x - s2a.x),
      scale50KmPx: Math.abs(s50b.x - s50a.x),
      lblYpres,
      lblCanal,
      lblMenin,
      lblPass,
      lblGhel,
      lblPop,
      lblLang,
      lblPot,
      lblZon,
      ypresWall,
      frontLbl: p(3.68, 49.74),
    };
  }, { sitesList: SITES, calloutsList: EXTRA_CALLOUTS });

  if (buildOverlay) {
    const svgInner = buildOverlay(projData);
    await page.evaluate((inner) => {
      document.getElementById('overlay').innerHTML = inner;
    }, svgInner);
    await new Promise((r) => setTimeout(r, 150));
  }

  if (outPath) {
    await page.screenshot({ path: outPath, type: 'png', omitBackground: transparent });
  }
  await page.close();
  return projData;
}

function ptsToSmoothSvg(pts) {
  if (!pts.length) return '';
  if (pts.length < 3) return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(VERIFY_DIR, { recursive: true });
  console.log('Fetching OpenFreeMap bright style JSON...');
  const styleRes = await fetch('https://tiles.openfreemap.org/styles/bright');
  if (!styleRes.ok) throw new Error(`Style fetch failed: HTTP ${styleRes.status}`);
  const baseStyle = await styleRes.json();

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: [
      '--no-sandbox',
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });

  try {
    console.log('Rendering Plate 1: Modern Western Europe & Channel...');
    const euData = await renderPlate(browser, {
      style: makeModernEuropeStyle(baseStyle),
      center: EUROPE_CENTER,
      zoom: EUROPE_ZOOM,
      outPath: OUT_EUROPE,
      bg: '#cfe3f5',
      buildOverlay: (d) => `
        <defs>
          <filter id="euShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(15,23,42,0.42)"/>
          </filter>
        </defs>
        <style>
          .eu-halo { paint-order: stroke; stroke: rgba(255,255,255,0.88); stroke-width: 4px; stroke-linejoin: round; }
        </style>
        <!-- Evacuation rail link to Channel ports -->
        <path d="${ptsToSmoothSvg(d.evacPts)}" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-dasharray="6 5" opacity="0.9"/>
        <!-- 1914-18 Western Front Line -->
        <path d="${ptsToSmoothSvg(d.frontPts)}" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-dasharray="9 6" stroke-linecap="round" opacity="0.88"/>
        <text x="${d.frontLbl.x}" y="${d.frontLbl.y}" text-anchor="middle" fill="#991b1b" font-size="12" font-weight="800" letter-spacing="1" transform="rotate(20 ${d.frontLbl.x} ${d.frontLbl.y})" class="eu-halo">1914–18 WESTERN FRONT</text>
        <text x="${d.channelLbl.x}" y="${d.channelLbl.y}" text-anchor="middle" fill="#1e3a8a" font-size="12" font-weight="800" letter-spacing="1.4" class="eu-halo">ENGLISH CHANNEL</text>
        <text x="${d.boulogne.x - 10}" y="${d.boulogne.y + 4}" text-anchor="end" fill="#0369a1" font-size="11.5" font-weight="800" class="eu-halo">Boulogne</text>
        <text x="${d.boulogne.x - 10}" y="${d.boulogne.y + 18}" text-anchor="end" fill="#0369a1" font-size="10" font-weight="700" class="eu-halo">Base Hospitals</text>
        <!-- Ypres marker -->
        <circle cx="${d.ypres.x}" cy="${d.ypres.y}" r="18" fill="rgba(245,200,92,0.28)" stroke="#b45309" stroke-width="2.4"/>
        <circle cx="${d.ypres.x}" cy="${d.ypres.y}" r="6" fill="#d97706" stroke="#ffffff" stroke-width="2"/>
        <g transform="translate(${d.ypres.x - 68}, ${d.ypres.y - 46})" filter="url(#euShadow)">
          <rect x="0" y="0" width="136" height="26" rx="13" fill="#0f172a" stroke="#f5c85c" stroke-width="1.8"/>
          <text x="68" y="17" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="800" letter-spacing="0.8">YPRES SALIENT</text>
        </g>
        ${svgChrome({ scalePx: d.scale50KmPx, scaleLabel: '50 km', dark: false })}
      `,
    });
    console.log('✓ ypres_europe_modern.png', 'regionAnchor=', { x: euData.ypres.pctX, y: euData.ypres.pctY });

    console.log('Rendering Plate 2: Modern-Day Ypres & Flanders...');
    const modData = await renderPlate(browser, {
      style: makeModernYpresStyle(baseStyle),
      center: YPRES_CENTER,
      zoom: YPRES_ZOOM,
      outPath: OUT_MODERN,
      bg: '#f2f1ec',
      buildOverlay: (d) => svgChrome({ scalePx: d.scale2KmPx, scaleLabel: '2 km', dark: false }),
    });
    console.log('✓ ypres_modern_base.png', 'bounds=', modData.bounds);

    console.log('Fetching Copernicus DEM GLO-90 elevation for exact MapLibre bounds...');
    const rawDem = await fetchDemGrid(modData.bounds);
    const minRaw = Math.min(...rawDem);
    const maxRaw = Math.max(...rawDem);
    console.log(`DEM range: min=${minRaw.toFixed(1)}m, max=${maxRaw.toFixed(1)}m`);
    const smoothed = smoothDemGrid(rawDem, GRID_ROWS, GRID_COLS);
    const terrainRgba = buildTerrainBuffer(smoothed);
    const terrainBuf = await sharp(terrainRgba, {
      raw: { width: WIDTH, height: HEIGHT, channels: 4 },
    }).png().toBuffer();
    const terrainDataUrl = `data:image/png;base64,${terrainBuf.toString('base64')}`;

    const c25 = buildMarchingSquaresPath(smoothed, GRID_ROWS, GRID_COLS, 25);
    const c35 = buildMarchingSquaresPath(smoothed, GRID_ROWS, GRID_COLS, 35);
    const c45 = buildMarchingSquaresPath(smoothed, GRID_ROWS, GRID_COLS, 45);
    const c55 = buildMarchingSquaresPath(smoothed, GRID_ROWS, GRID_COLS, 55);

    console.log('Rendering Plate 3: Pixel-Locked 1914–18 Wartime Relief Map...');
    const warData = await renderPlate(browser, {
      style: makeWartimeBaseStyle(baseStyle),
      center: YPRES_CENTER,
      zoom: YPRES_ZOOM,
      outPath: OUT_WARTIME,
      bg: '#0b1220',
      terrainDataUrl,
      buildOverlay: (d) => {
        const wallPath = d.ypresWall.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ') + ' Z';
        return `
          <style>
            .lbl-halo { paint-order: stroke fill; stroke: #07101f; stroke-width: 6px; stroke-linejoin: round; }
            .lbl-halo-sm { paint-order: stroke fill; stroke: #07101f; stroke-width: 4.5px; stroke-linejoin: round; }
          </style>
          <!-- Real Copernicus DEM Contours -->
          <path d="${c25}" fill="none" stroke="rgba(148, 163, 184, 0.16)" stroke-width="0.9"/>
          <path d="${c35}" fill="none" stroke="rgba(226, 232, 240, 0.24)" stroke-width="1.15"/>
          <path d="${c45}" fill="none" stroke="rgba(245, 200, 92, 0.34)" stroke-width="1.4"/>
          <path d="${c55}" fill="none" stroke="rgba(245, 200, 92, 0.56)" stroke-width="1.7"/>

          <!-- Medieval walled town footprint -->
          <path d="${wallPath}" fill="rgba(212, 175, 55, 0.14)" stroke="rgba(245, 200, 92, 0.62)" stroke-width="1.6"/>

          <!-- High-contrast curated wartime labels -->
          <text x="${d.lblYpres.x.toFixed(1)}" y="${d.lblYpres.y.toFixed(1)}" text-anchor="end" fill="#f8fafc" font-size="23" font-weight="800" letter-spacing="2" class="lbl-halo">YPRES</text>
          <text x="${d.lblYpres.x.toFixed(1)}" y="${(d.lblYpres.y + 20).toFixed(1)}" text-anchor="end" fill="#cbd5e1" font-size="14" font-weight="700" class="lbl-halo-sm">21m clay basin</text>

          <text x="${d.lblCanal.x.toFixed(1)}" y="${d.lblCanal.y.toFixed(1)}" text-anchor="end" fill="#7dd3fc" font-size="18" font-weight="800" letter-spacing="1.2" class="lbl-halo">YSER CANAL</text>
          <text x="${d.lblCanal.x.toFixed(1)}" y="${(d.lblCanal.y + 18).toFixed(1)}" text-anchor="end" fill="#bae6fd" font-size="13.5" font-weight="600" class="lbl-halo-sm">18m lowland</text>

          <text x="${d.lblMenin.x.toFixed(1)}" y="${d.lblMenin.y.toFixed(1)}" text-anchor="middle" fill="#e2e8f0" font-size="14.5" font-weight="700" letter-spacing="1.2" transform="rotate(14 ${d.lblMenin.x.toFixed(1)} ${d.lblMenin.y.toFixed(1)})" class="lbl-halo-sm">MENIN ROAD (N8)</text>

          <text x="${d.lblPass.x.toFixed(1)}" y="${d.lblPass.y.toFixed(1)}" text-anchor="middle" fill="#fde68a" font-size="18.5" font-weight="800" letter-spacing="1.1" class="lbl-halo">PASSCHENDAELE RIDGE</text>
          <text x="${d.lblPass.x.toFixed(1)}" y="${(d.lblPass.y + 19).toFixed(1)}" text-anchor="middle" fill="#f5c85c" font-size="14" font-weight="700" class="lbl-halo-sm">54m commanding crest</text>

          <text x="${d.lblGhel.x.toFixed(1)}" y="${d.lblGhel.y.toFixed(1)}" text-anchor="middle" fill="#fde68a" font-size="17" font-weight="800" letter-spacing="1" class="lbl-halo">GHELUVELT PLATEAU</text>
          <text x="${d.lblGhel.x.toFixed(1)}" y="${(d.lblGhel.y + 18).toFixed(1)}" text-anchor="middle" fill="#f5c85c" font-size="13.5" font-weight="700" class="lbl-halo-sm">50–60m high ground</text>

          <!-- Real Langemark German Cemetery Marker -->
          <circle cx="${d.lblLang.x.toFixed(1)}" cy="${d.lblLang.y.toFixed(1)}" r="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2.4"/>
          <circle cx="${d.lblLang.x.toFixed(1)}" cy="${d.lblLang.y.toFixed(1)}" r="2.2" fill="#e0f2fe"/>
          <text x="${(d.lblLang.x + 12).toFixed(1)}" y="${(d.lblLang.y + 4).toFixed(1)}" text-anchor="start" fill="#bae6fd" font-size="12.5" font-weight="700" class="lbl-halo-sm">Langemark Cemetery</text>

          <text x="34" y="${d.lblPop.y.toFixed(1)}" text-anchor="start" fill="#cbd5e1" font-size="13.5" font-weight="700" class="lbl-halo-sm">&#8592; Poperinghe (12 km)</text>

          ${svgChrome({ scalePx: d.scale2KmPx, scaleLabel: '2 km', dark: true, creditText: 'Copernicus DEM (ESA) · © OpenMapTiles © OSM' })}
        `;
      },
    });
    console.log('✓ ypres_topo_locator.png');

    // Plate 4: Accurate RAMC Chain of Evacuation Triage Corridor Map (Passchendaele -> Essex Farm -> Lijssenthoek -> St-Omer -> Boulogne & Étaples -> Dover)
    console.log('Rendering Plate 4: RAMC Chain of Evacuation Corridor Map...');
    function makeEvacDarkStyle(base) {
      const s = structuredClone(base);
      const hidePrefixes = [
        'poi_', 'highway-name-', 'highway-shield-', 'road_shield_',
        'road_oneway', 'airport', 'label_', 'water_name_', 'waterway_line_label',
        'cablecar', 'ferry',
      ];
      const outLayers = [];
      for (const layer of s.layers) {
        if (hidePrefixes.some((p) => layer.id.startsWith(p))) continue;
        const id = layer.id, type = layer.type;
        const paint = { ...(layer.paint || {}) };
        if (id === 'background') {
          paint['background-color'] = '#0b1424';
        } else if (type === 'fill') {
          if (id === 'water' || id === 'water-intermittent') {
            paint['fill-color'] = '#133b6e';
            paint['fill-outline-color'] = '#38bdf8';
          } else if (id === 'park' || id.startsWith('landcover-wood') || id.startsWith('landcover-grass')) {
            paint['fill-color'] = '#0e1e2b';
          } else {
            paint['fill-color'] = '#111d30';
          }
        } else if (type === 'line') {
          if (id.startsWith('waterway-')) {
            paint['line-color'] = '#38bdf8';
            paint['line-opacity'] = 0.62;
          } else if (id.includes('railway')) {
            paint['line-color'] = '#94a3b8';
            paint['line-opacity'] = 0.45;
          } else if (id.startsWith('boundary')) {
            paint['line-color'] = '#64748b';
            paint['line-opacity'] = 0.52;
          } else if (id.includes('motorway') || id.includes('trunk') || id.includes('primary')) {
            paint['line-color'] = '#2c4160';
            paint['line-opacity'] = 0.65;
          } else {
            paint['line-color'] = '#1b2940';
            paint['line-opacity'] = 0.4;
          }
        }
        outLayers.push({ ...layer, paint });
      }
      s.layers = outLayers;
      return s;
    }

    const evacPage = await browser.newPage();
    await evacPage.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 2 });
    await evacPage.setContent(mapPageHtml('#0b1424'), { waitUntil: 'load' });
    await evacPage.evaluate(async ({ st, ctr, zm }) => {
      const m = new window.maplibregl.Map({
        container: 'map', style: st, center: ctr, zoom: zm,
        preserveDrawingBuffer: true, fadeDuration: 0, attributionControl: false,
      });
      window.__map = m;
      await new Promise((res) => m.once('load', res));
    }, { st: makeEvacDarkStyle(baseStyle), ctr: EVAC_CENTER, zm: EVAC_ZOOM });
    await waitForMapIdle(evacPage);

    const evacPts = await evacPage.evaluate(() => {
      const m = window.__map;
      const p = (lon, lat) => {
        const pt = m.project([lon, lat]);
        return { x: Number(pt.x.toFixed(1)), y: Number(pt.y.toFixed(1)) };
      };
      const s20a = p(2.0, 50.6);
      const s20b = p(2.0 + 20 / (111.32 * Math.cos((50.6 * Math.PI) / 180)), 50.6);
      return {
        rap: p(2.965, 50.878),         // Passchendaele / Pilckem frontline RAP
        essex: p(2.8729, 50.8712),     // Essex Farm ADS (Yser Canal)
        ypres: p(2.8857, 50.8511),     // Ypres town reference
        lijss: p(2.7010, 50.8295),     // Lijssenthoek CCS (Poperinghe)
        haze: p(2.536, 50.725),        // Hazebrouck rail junction
        stOmer: p(2.252, 50.750),      // St-Omer rail & Aa Canal hub
        calais: p(1.858, 50.951),      // Calais port / FANY hub
        boulogne: p(1.613, 50.726),    // Boulogne Base Hospitals
        etaples: p(1.638, 50.517),     // Étaples Base Hospitals
        dover: p(1.313, 51.128),       // Dover / UK hospital ships
        channel: p(1.42, 50.93),
        frontNorth: p(2.755, 51.14),
        frontMid: p(2.965, 50.878),
        frontSouth: p(2.835, 50.56),
        scale20KmPx: Math.abs(s20b.x - s20a.x),
      };
    });

    const evacSvg = `
      <defs>
        <filter id="evGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <marker id="arrBlue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,1 L7,4 L0,7 Z" fill="#7dd3fc"/>
        </marker>
      </defs>
      <style>
        .ev-h { paint-order: stroke fill; stroke: #07101f; stroke-width: 5px; stroke-linejoin: round; font-family: 'Inter', system-ui, sans-serif; }
        .ev-h-sm { paint-order: stroke fill; stroke: #07101f; stroke-width: 3.8px; stroke-linejoin: round; font-family: 'Inter', system-ui, sans-serif; }
      </style>

      <!-- Subtle Western Front line -->
      <path d="M ${evacPts.frontNorth.x} ${evacPts.frontNorth.y} Q ${evacPts.frontMid.x + 18} ${evacPts.frontMid.y} ${evacPts.frontSouth.x} ${evacPts.frontSouth.y}"
            fill="none" stroke="#ef4444" stroke-width="2.6" stroke-dasharray="8 6" opacity="0.82"/>
      <text x="${evacPts.frontMid.x + 16}" y="${evacPts.frontMid.y + 42}" fill="#fca5a5" font-size="11.5" font-weight="800" letter-spacing="1" class="ev-h-sm">1914–18 FRONT LINE</text>

      <!-- Stage 1 -> 2: Frontline RAP -> Essex Farm ADS (Stretcher-bearers, crimson) -->
      <path d="M ${evacPts.rap.x} ${evacPts.rap.y} L ${evacPts.essex.x} ${evacPts.essex.y}"
            fill="none" stroke="#f87171" stroke-width="4.2" stroke-linecap="round" filter="url(#evGlow)"/>

      <!-- Stage 2 -> 3: Essex Farm ADS -> Lijssenthoek CCS near Poperinghe (Motor Ambulance, gold) -->
      <path d="M ${evacPts.essex.x} ${evacPts.essex.y} Q ${(evacPts.essex.x + evacPts.lijss.x)/2 - 8} ${evacPts.essex.y - 6} ${evacPts.lijss.x} ${evacPts.lijss.y}"
            fill="none" stroke="#f5c85c" stroke-width="4.2" stroke-linecap="round" filter="url(#evGlow)"/>

      <!-- Stage 3 -> 4 -> 5: Lijssenthoek CCS -> Hazebrouck -> St-Omer -> Boulogne & Étaples (Ambulance Train & Canal Barge, cyan) -->
      <path d="M ${evacPts.lijss.x} ${evacPts.lijss.y} L ${evacPts.haze.x} ${evacPts.haze.y} L ${evacPts.stOmer.x} ${evacPts.stOmer.y} Q ${(evacPts.stOmer.x + evacPts.boulogne.x)/2} ${evacPts.stOmer.y - 14} ${evacPts.boulogne.x} ${evacPts.boulogne.y}"
            fill="none" stroke="#38bdf8" stroke-width="4.0" stroke-linecap="round" stroke-linejoin="round" filter="url(#evGlow)"/>
      <path d="M ${evacPts.stOmer.x} ${evacPts.stOmer.y} Q ${(evacPts.stOmer.x + evacPts.etaples.x)/2 + 12} ${(evacPts.stOmer.y + evacPts.etaples.y)/2 + 18} ${evacPts.etaples.x} ${evacPts.etaples.y}"
            fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-dasharray="9 5" stroke-linecap="round" opacity="0.9"/>

      <!-- Optional branch St-Omer -> Calais hospital port -->
      <path d="M ${evacPts.stOmer.x} ${evacPts.stOmer.y} Q ${(evacPts.stOmer.x + evacPts.calais.x)/2 + 4} ${(evacPts.stOmer.y + evacPts.calais.y)/2 - 4} ${evacPts.calais.x} ${evacPts.calais.y}"
            fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="6 5" opacity="0.78"/>

      <!-- Cross-Channel Hospital Ships -->
      <path d="M ${evacPts.boulogne.x} ${evacPts.boulogne.y} Q ${evacPts.boulogne.x - 42} ${evacPts.boulogne.y - 84} ${evacPts.dover.x} ${evacPts.dover.y}"
            fill="none" stroke="#7dd3fc" stroke-width="2.6" stroke-dasharray="6 5" marker-end="url(#arrBlue)" opacity="0.9"/>
      <path d="M ${evacPts.calais.x} ${evacPts.calais.y} Q ${(evacPts.calais.x + evacPts.dover.x)/2} ${(evacPts.calais.y + evacPts.dover.y)/2 - 20} ${evacPts.dover.x + 12} ${evacPts.dover.y + 8}"
            fill="none" stroke="#7dd3fc" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.78"/>

      <!-- Map Context Water Labels -->
      <text x="${evacPts.channel.x - 95}" y="${evacPts.channel.y + 42}" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="800" letter-spacing="2.2" opacity="0.88" class="ev-h-sm">ENGLISH CHANNEL</text>
      <text x="${evacPts.dover.x}" y="${evacPts.dover.y - 14}" text-anchor="middle" fill="#e0f2fe" font-size="12" font-weight="800" class="ev-h-sm">Dover (UK Hospital Ships)</text>
      <circle cx="${evacPts.dover.x}" cy="${evacPts.dover.y}" r="5" fill="#7dd3fc" stroke="#07101f" stroke-width="1.5"/>

      <!-- Calais Context Node -->
      <circle cx="${evacPts.calais.x}" cy="${evacPts.calais.y}" r="5" fill="#38bdf8" stroke="#07101f" stroke-width="1.5"/>
      <text x="${evacPts.calais.x + 12}" y="${evacPts.calais.y - 10}" text-anchor="start" fill="#bae6fd" font-size="12" font-weight="700" class="ev-h-sm">Calais (Port Hospitals)</text>

      <!-- Ypres Town Reference -->
      <circle cx="${evacPts.ypres.x}" cy="${evacPts.ypres.y}" r="3.5" fill="#cbd5e1" stroke="#07101f" stroke-width="1.2"/>
      <text x="${evacPts.ypres.x + 8}" y="${evacPts.ypres.y + 14}" text-anchor="start" fill="#cbd5e1" font-size="11" font-weight="600" class="ev-h-sm">Ypres</text>

      <!-- Stage 1: Frontline RAP -->
      <g transform="translate(${evacPts.rap.x}, ${evacPts.rap.y})">
        <circle r="11" fill="#ef4444" stroke="#ffffff" stroke-width="2.2"/>
        <text y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">1</text>
      </g>
      <g transform="translate(${evacPts.rap.x + 18}, ${evacPts.rap.y - 32})">
        <rect width="194" height="44" rx="8" fill="rgba(9,14,26,0.92)" stroke="#f87171" stroke-width="1.5"/>
        <text x="10" y="18" fill="#fecaca" font-size="11.5" font-weight="800">1. Frontline RAP</text>
        <text x="10" y="34" fill="#cbd5e1" font-size="10.2" font-weight="600">Stretcher-bearers from trenches</text>
      </g>

      <!-- Stage 2: Essex Farm ADS -->
      <g transform="translate(${evacPts.essex.x}, ${evacPts.essex.y})">
        <circle r="11" fill="#f59e0b" stroke="#ffffff" stroke-width="2.2"/>
        <text y="4" text-anchor="middle" fill="#090e1a" font-size="11" font-weight="800">2</text>
      </g>
      <g transform="translate(${evacPts.essex.x - 165}, ${evacPts.essex.y - 68})">
        <rect width="208" height="44" rx="8" fill="rgba(9,14,26,0.92)" stroke="#f5c85c" stroke-width="1.6"/>
        <text x="10" y="18" fill="#fde68a" font-size="11.5" font-weight="800">2. Essex Farm ADS (Yser Canal)</text>
        <text x="10" y="34" fill="#cbd5e1" font-size="10.2" font-weight="600">Triage, dressings &amp; sheltered bunkers</text>
      </g>

      <!-- Stage 3: Lijssenthoek CCS (Poperinghe) -->
      <g transform="translate(${evacPts.lijss.x}, ${evacPts.lijss.y})">
        <circle r="11" fill="#f5c85c" stroke="#090e1a" stroke-width="2.2"/>
        <text y="4" text-anchor="middle" fill="#090e1a" font-size="11" font-weight="800">3</text>
      </g>
      <g transform="translate(${evacPts.lijss.x - 86}, ${evacPts.lijss.y + 22})">
        <rect width="228" height="44" rx="8" fill="rgba(9,14,26,0.92)" stroke="#f5c85c" stroke-width="1.5"/>
        <text x="10" y="18" fill="#fde68a" font-size="11.5" font-weight="800">3. Lijssenthoek CCS (Poperinghe)</text>
        <text x="10" y="34" fill="#cbd5e1" font-size="10.2" font-weight="600">12 km W · Urgent surgery out of shellfire</text>
      </g>

      <!-- Stage 4: Hazebrouck & St-Omer Hub -->
      <circle cx="${evacPts.haze.x}" cy="${evacPts.haze.y}" r="5.5" fill="#38bdf8" stroke="#07101f" stroke-width="1.5"/>
      <text x="${evacPts.haze.x}" y="${evacPts.haze.y + 18}" text-anchor="middle" fill="#bae6fd" font-size="11" font-weight="700" class="ev-h-sm">Hazebrouck</text>
      <g transform="translate(${evacPts.stOmer.x}, ${evacPts.stOmer.y})">
        <circle r="11" fill="#0ea5e9" stroke="#ffffff" stroke-width="2.2"/>
        <text y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">4</text>
      </g>
      <g transform="translate(${evacPts.stOmer.x - 102}, ${evacPts.stOmer.y - 66})">
        <rect width="214" height="44" rx="8" fill="rgba(9,14,26,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
        <text x="10" y="18" fill="#bae6fd" font-size="11.5" font-weight="800">4. St-Omer Rail &amp; Canal Hub</text>
        <text x="10" y="34" fill="#cbd5e1" font-size="10.2" font-weight="600">Ambulance trains &amp; smooth barges</text>
      </g>

      <!-- Stage 5: Boulogne & Étaples Base Hospitals -->
      <g transform="translate(${evacPts.boulogne.x}, ${evacPts.boulogne.y})">
        <circle r="11" fill="#38bdf8" stroke="#090e1a" stroke-width="2.2"/>
        <text y="4" text-anchor="middle" fill="#090e1a" font-size="11" font-weight="800">5</text>
      </g>
      <circle cx="${evacPts.etaples.x}" cy="${evacPts.etaples.y}" r="7.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.8"/>
      <text x="${evacPts.etaples.x - 14}" y="${evacPts.etaples.y + 4}" text-anchor="end" fill="#e0f2fe" font-size="12" font-weight="800" class="ev-h-sm">Étaples Base Hospitals</text>
      <g transform="translate(${Math.max(18, evacPts.boulogne.x - 246)}, ${evacPts.boulogne.y - 24})">
        <rect width="228" height="48" rx="8" fill="rgba(9,14,26,0.92)" stroke="#38bdf8" stroke-width="1.6"/>
        <text x="10" y="19" fill="#bae6fd" font-size="11.5" font-weight="800">5. Boulogne Base Hospitals</text>
        <text x="10" y="36" fill="#cbd5e1" font-size="10.2" font-weight="600">20,000+ beds · Ships to Britain</text>
      </g>

      <!-- Title Banner (Top-Right clear of Dover, Calais & North Arrow) -->
      <g transform="translate(${WIDTH - 476}, 20)">
        <rect width="388" height="58" rx="10" fill="rgba(7,16,31,0.9)" stroke="rgba(245,200,92,0.55)" stroke-width="1.4"/>
        <text x="16" y="24" fill="#f5c85c" font-size="10.5" font-weight="800" letter-spacing="1.4">RAMC CHAIN OF EVACUATION · 1915–1918</text>
        <text x="16" y="45" fill="#f8fafc" font-size="16" font-weight="800">Frontline Triage to Coastal Base Hospitals</text>
      </g>

      <!-- Legend Strip -->
      <g transform="translate(24, ${HEIGHT - 108})">
        <rect width="330" height="52" rx="8" fill="rgba(7,16,31,0.88)" stroke="rgba(148,163,184,0.3)"/>
        <line x1="12" y1="18" x2="36" y2="18" stroke="#f87171" stroke-width="3.2"/>
        <text x="44" y="22" fill="#e2e8f0" font-size="10" font-weight="600">Stretcher Relay (RAP → ADS)</text>
        <line x1="12" y1="36" x2="36" y2="36" stroke="#f5c85c" stroke-width="3.2"/>
        <text x="44" y="40" fill="#e2e8f0" font-size="10" font-weight="600">Motor Ambulance → CCS</text>
        <line x1="186" y1="18" x2="210" y2="18" stroke="#38bdf8" stroke-width="3.2"/>
        <text x="218" y="22" fill="#e2e8f0" font-size="10" font-weight="600">Rail / Canal Barge</text>
        <line x1="186" y1="36" x2="210" y2="36" stroke="#7dd3fc" stroke-width="2.4" stroke-dasharray="5 4"/>
        <text x="218" y="40" fill="#e2e8f0" font-size="10" font-weight="600">Hospital Ship (UK)</text>
      </g>

      ${svgChrome({ scalePx: evacPts.scale20KmPx, scaleLabel: '20 km', dark: true })}
    `;

    await evacPage.evaluate((inner) => {
      document.getElementById('overlay').innerHTML = inner;
    }, evacSvg);
    await new Promise((r) => setTimeout(r, 150));
    await evacPage.screenshot({ path: OUT_EVAC, type: 'png' });
    await evacPage.close();
    console.log('✓ ypres_evacuation_corridor.png');

    // Create 50/50 blend verification image for zero-drift check
    const modBuf = await sharp(OUT_MODERN).resize(1350, 600).ensureAlpha().raw().toBuffer();
    const warBuf = await sharp(OUT_WARTIME).resize(1350, 600).ensureAlpha().raw().toBuffer();
    const blend = Buffer.alloc(modBuf.length);
    for (let i = 0; i < blend.length; i += 4) {
      blend[i] = Math.round(modBuf[i] * 0.5 + warBuf[i] * 0.5);
      blend[i + 1] = Math.round(modBuf[i + 1] * 0.5 + warBuf[i + 1] * 0.5);
      blend[i + 2] = Math.round(modBuf[i + 2] * 0.5 + warBuf[i + 2] * 0.5);
      blend[i + 3] = 255;
    }
    await sharp(blend, { raw: { width: 1350, height: 600, channels: 4 } }).png().toFile(OUT_VERIFY);
    console.log('✓ Saved registration blend:', OUT_VERIFY);

    console.log('REGION_ANCHOR:', JSON.stringify({ x: euData.ypres.pctX, y: euData.ypres.pctY }));
    console.log('EXACT_SITES:', JSON.stringify(warData.sites.map(({ order, id, pctX, pctY }) => ({ order, id, pctX, pctY })), null, 2));
    console.log('EXTRA_CALLOUTS:', JSON.stringify(warData.callouts.map(({ id, label, pctX, pctY }) => ({ id, label, pctX, pctY })), null, 2));
    console.log('ROUTE_PATHS:', JSON.stringify(warData.routePct));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
