/**
 * Offline Copernicus DEM (ESA GLO-90) Topographic Locator Generator for Step Into: Ypres
 *
 * Output: public/images/step_into/ypres/ypres_topo_locator.png (1350x600, 2.25:1 aspect)
 * Zero external runtime requests: Open-Meteo Copernicus DEM is fetched at build time only
 * and cached in temp_backups/ypres_copernicus_dem_grid.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const CACHE_PATH = path.join(ROOT, 'temp_backups', 'ypres_copernicus_dem_grid.json');
const OUT_PNG = path.join(ROOT, 'public', 'images', 'step_into', 'ypres', 'ypres_topo_locator.png');
const OUT_SVG = path.join(ROOT, 'temp_backups', 'ypres_topo_overlay_debug.svg');

// Exact isotropic 2.25:1 bounding box around Ypres Salient Sites 1-6 (1350 x 600 px)
const WIDTH = 1350;
const HEIGHT = 600;
const LON_MIN = 2.790;
const LON_MAX = 3.0964;
const LAT_MIN = 50.822;
const LAT_MAX = 50.908;

const GRID_COLS = 75;
const GRID_ROWS = 34;

function proj(lat, lon) {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * HEIGHT;
  return [x, y];
}

function ptsToPath(coords, closed = false) {
  if (!coords.length) return '';
  const mapped = coords.map(([lat, lon]) => proj(lat, lon));
  let d = `M ${mapped[0][0].toFixed(1)} ${mapped[0][1].toFixed(1)}`;
  for (let i = 1; i < mapped.length; i++) {
    const [x, y] = mapped[i];
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  if (closed) d += ' Z';
  return d;
}

function smoothPath(coords, closed = false) {
  if (coords.length < 3) return ptsToPath(coords, closed);
  const pts = coords.map(([lat, lon]) => proj(lat, lon));
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  if (closed) d += ' Z';
  return d;
}

async function fetchDemGrid() {
  if (fs.existsSync(CACHE_PATH)) {
    const cached = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    if (
      cached &&
      cached.rows === GRID_ROWS &&
      cached.cols === GRID_COLS &&
      Array.isArray(cached.elevations) &&
      cached.elevations.length === GRID_ROWS * GRID_COLS
    ) {
      console.log(`Loaded cached Copernicus DEM grid (${GRID_COLS}x${GRID_ROWS})`);
      return cached.elevations;
    }
  }

  const total = GRID_ROWS * GRID_COLS;
  console.log(`Fetching Copernicus DEM GLO-90 grid (${GRID_COLS}x${GRID_ROWS} = ${total} pts)...`);
  const elevations = new Array(total);
  const coords = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const lat = LAT_MAX - (r / (GRID_ROWS - 1)) * (LAT_MAX - LAT_MIN);
    for (let c = 0; c < GRID_COLS; c++) {
      const lon = LON_MIN + (c / (GRID_COLS - 1)) * (LON_MAX - LON_MIN);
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
          const ra = Number(res.headers.get('retry-after')) || 20;
          console.log(`  Rate-limited (429); waiting ${ra + 2}s before retry...`);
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
    await new Promise((r) => setTimeout(r, 220));
  }

  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(
    CACHE_PATH,
    JSON.stringify(
      {
        source: 'Copernicus DEM GLO-90 via Open-Meteo Elevation API',
        bounds: { LON_MIN, LON_MAX, LAT_MIN, LAT_MAX },
        rows: GRID_ROWS,
        cols: GRID_COLS,
        elevations,
      },
      null,
      2,
    ),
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
  { m: 20, rgb: [12, 23, 40] },   // #0c1728 lowland clay / canal
  { m: 25, rgb: [18, 32, 54] },   // #122036 basin
  { m: 35, rgb: [32, 50, 71] },   // #203247 intermediate spur
  { m: 42, rgb: [74, 62, 44] },   // #4a3e2c lower ridge flank
  { m: 50, rgb: [115, 83, 44] },  // #73532c upper slope
  { m: 58, rgb: [156, 109, 51] }, // #9c6d33 commanding ridge crest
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
  const top = v00 + (v10 - v00) * tx;
  const bot = v01 + (v11 - v01) * tx;
  return top + (bot - top) * ty;
}

function buildTerrainBuffer(demGrid) {
  const buf = Buffer.alloc(WIDTH * HEIGHT * 4);
  const elevMap = new Float32Array(WIDTH * HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      elevMap[y * WIDTH + x] = sampleBilinear(demGrid, GRID_ROWS, GRID_COLS, x, y);
    }
  }

  // NW directional light: azimuth 315 deg, altitude 42 deg
  const azRad = (315 * Math.PI) / 180;
  const altRad = (42 * Math.PI) / 180;
  const zenithRad = Math.PI / 2 - altRad;
  // Horizontal pixel spacing ~15.9m
  const pxMeters = 16.0;
  const zExag = 7.5;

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
      let aspectRad = 0;
      if (dzdx !== 0 || dzdy !== 0) {
        aspectRad = Math.atan2(dzdy, -dzdx);
      }
      const shade = Math.max(
        0,
        Math.min(
          1,
          Math.cos(zenithRad) * Math.cos(slopeRad) +
            Math.sin(zenithRad) * Math.sin(slopeRad) * Math.cos(azRad - aspectRad),
        ),
      );
      const shadeFactor = 0.80 + 0.34 * shade;
      const [r0, g0, b0] = hypsometricRgb(e);
      const idx = (y * WIDTH + x) * 4;
      buf[idx] = Math.max(0, Math.min(255, Math.round(r0 * shadeFactor)));
      buf[idx + 1] = Math.max(0, Math.min(255, Math.round(g0 * shadeFactor)));
      buf[idx + 2] = Math.max(0, Math.min(255, Math.round(b0 * shadeFactor)));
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
    const t = Math.abs(dv) < 1e-6 ? 0.5 : (level - v1) / dv;
    const clamped = Math.max(0, Math.min(1, t));
    return [p1[0] + (p2[0] - p1[0]) * clamped, p1[1] + (p2[1] - p1[1]) * clamped];
  };

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const v0 = demGrid[r * cols + c];           // TL
      const v1 = demGrid[r * cols + c + 1];       // TR
      const v2 = demGrid[(r + 1) * cols + c + 1]; // BR
      const v3 = demGrid[(r + 1) * cols + c];     // BL
      const mask =
        (v0 >= level ? 8 : 0) |
        (v1 >= level ? 4 : 0) |
        (v2 >= level ? 2 : 0) |
        (v3 >= level ? 1 : 0);
      if (mask === 0 || mask === 15) continue;

      const x0 = c * sx;
      const x1 = (c + 1) * sx;
      const y0 = r * sy;
      const y1 = (r + 1) * sy;

      const top = () => interp([x0, y0], [x1, y0], v0, v1);
      const right = () => interp([x1, y0], [x1, y1], v1, v2);
      const bottom = () => interp([x0, y1], [x1, y1], v3, v2);
      const left = () => interp([x0, y0], [x0, y1], v0, v3);

      const addSeg = (a, b) => {
        segs.push(`M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
      };

      switch (mask) {
        case 1:
        case 14:
          addSeg(left(), bottom());
          break;
        case 2:
        case 13:
          addSeg(bottom(), right());
          break;
        case 3:
        case 12:
          addSeg(left(), right());
          break;
        case 4:
        case 11:
          addSeg(top(), right());
          break;
        case 5:
          addSeg(left(), top());
          addSeg(bottom(), right());
          break;
        case 6:
        case 9:
          addSeg(top(), bottom());
          break;
        case 7:
        case 8:
          addSeg(left(), top());
          break;
        case 10:
          addSeg(top(), right());
          addSeg(left(), bottom());
          break;
        default:
          break;
      }
    }
  }
  return segs.join(' ');
}

function buildOverlaySvg(demGrid) {
  const c25 = buildMarchingSquaresPath(demGrid, GRID_ROWS, GRID_COLS, 25);
  const c35 = buildMarchingSquaresPath(demGrid, GRID_ROWS, GRID_COLS, 35);
  const c45 = buildMarchingSquaresPath(demGrid, GRID_ROWS, GRID_COLS, 45);
  const c55 = buildMarchingSquaresPath(demGrid, GRID_ROWS, GRID_COLS, 55);

  // Geographic WGS84 coordinates for waterways, ramparts, lakes, and roads
  const yserCanal = [
    [50.9085, 2.8475],
    [50.9010, 2.8520],
    [50.8925, 2.8582],
    [50.8825, 2.8665],
    [50.8712, 2.8729], // Past Essex Farm bunkers
    [50.8615, 2.8778],
    [50.8548, 2.8808], // Ypres northern canal basin
  ];

  // Ypres-Comines southern canal + Ieperlee feed
  const cominesCanal = [
    [50.8442, 2.8842],
    [50.8365, 2.8935],
    [50.8290, 2.9125],
    [50.8215, 2.9310],
  ];

  // Vauban eastern & southern moat cradling Menin Gate & Ramparts
  const vaubanMoat = [
    [50.8558, 2.8895],
    [50.8528, 2.8928],
    [50.8489, 2.8946], // Outside ramparts
    [50.8452, 2.8922],
    [50.8446, 2.8860],
    [50.8465, 2.8818],
  ];

  // Steenbeek stream meandering NE across the basin floor
  const steenbeekStream = [
    [50.9080, 2.9220],
    [50.8980, 2.9195],
    [50.8885, 2.9260],
    [50.8810, 2.9395],
    [50.8725, 2.9485],
    [50.8650, 2.9595],
  ];

  // Zillebeke & Bellewaarde Lakes (organic natural shorelines)
  const zillebekeLake = [
    [50.8432, 2.9045],
    [50.8436, 2.9072],
    [50.8422, 2.9095],
    [50.8400, 2.9094],
    [50.8388, 2.9068],
    [50.8396, 2.9038],
    [50.8416, 2.9034],
  ];
  const bellewaardeLake = [
    [50.8582, 2.9482],
    [50.8588, 2.9512],
    [50.8576, 2.9534],
    [50.8556, 2.9530],
    [50.8548, 2.9502],
    [50.8562, 2.9476],
  ];

  // Ypres historic walled medieval footprint
  const ypresTownFootprint = [
    [50.8552, 2.8825],
    [50.8558, 2.8892],
    [50.8522, 2.8922],
    [50.8482, 2.8936],
    [50.8455, 2.8902],
    [50.8458, 2.8825],
    [50.8498, 2.8805],
  ];

  // Historic arterial roads converging on Ypres
  const poperingheRoad = [
    [50.8545, 2.7895],
    [50.8542, 2.8235], // Vlamertinge
    [50.8522, 2.8555],
    [50.8511, 2.8850], // Grote Markt
  ];

  const meninRoad = [
    [50.8520, 2.8911], // Menin Gate
    [50.8495, 2.9120],
    [50.8462, 2.9445], // Hooge
    [50.8388, 2.9740],
    [50.8328, 2.9965], // Gheluvelt
    [50.8220, 3.0480],
  ];

  const zonnebekeRoad = [
    [50.8520, 2.8911],
    [50.8585, 2.9195],
    [50.8655, 2.9510], // Frezenberg / Passchendaele sector
    [50.8730, 2.9875], // Zonnebeke
    [50.8855, 3.0050], // Beside Tyne Cot flank
    [50.9005, 3.0215], // Passchendaele Village crest
    [50.9085, 3.0310],
  ];

  const dixmudeRoad = [
    [50.8548, 2.8842],
    [50.8725, 2.8780],
    [50.8895, 2.8745],
    [50.9085, 2.8715],
  ];

  // Subtle lat/lon reference graticule lines
  const gridLons = [2.85, 2.90, 2.95, 3.00, 3.05];
  const gridLats = [50.84, 50.86, 50.88, 50.90];
  const graticuleSvg = [
    ...gridLons.map((lon) => {
      const [x] = proj(LAT_MIN, lon);
      return `<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${HEIGHT}" stroke="rgba(148,163,184,0.08)" stroke-width="1"/>`;
    }),
    ...gridLats.map((lat) => {
      const [, y] = proj(lat, LON_MIN);
      return `<line x1="0" y1="${y.toFixed(1)}" x2="${WIDTH}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.08)" stroke-width="1"/>`;
    }),
  ].join('');

  // Label coordinates placed well clear of Sites 1-6 (which sit at 31.2/66.2, 33.8/68.7, 27.1/42.8, 52.1/54.1, 68.2/24.3, 33.0/65.1)
  const [ypreX, ypreY] = proj(50.8485, 2.8660);         // ~24.8% , 69.2% (left of town so pins 1/2/6 clear!)
  const [canalX, canalY] = proj(50.8920, 2.8515);       // ~20.1% , 18.6%
  const [meninX, meninY] = proj(50.8342, 2.9560);       // ~54.2% , 85.8% (tucked cleanly below Menin Rd line)
  const [passX, passY] = proj(50.8965, 3.0430);         // ~82.6% , 13.4% (clear of N rose)
  const [ghelX, ghelY] = proj(50.8420, 3.0450);         // ~83.2% , 76.7% (clear of Expand chip)
  const [popX, popY] = proj(50.8595, 2.7995);           // ~3.1%  , 56.4%

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <filter id="waterGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2.5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <style>
      .lbl-halo {
        paint-order: stroke fill;
        stroke: #08101d;
        stroke-width: 6px;
        stroke-linejoin: round;
        font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
      }
      .lbl-halo-sm {
        paint-order: stroke fill;
        stroke: #08101d;
        stroke-width: 4.5px;
        stroke-linejoin: round;
        font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
      }
    </style>
  </defs>

  <!-- Subtle Metric Grid -->
  ${graticuleSvg}

  <!-- Real Copernicus DEM Contours -->
  <path d="${c25}" fill="none" stroke="rgba(148, 163, 184, 0.14)" stroke-width="0.9"/>
  <path d="${c35}" fill="none" stroke="rgba(148, 163, 184, 0.22)" stroke-width="1.15"/>
  <path d="${c45}" fill="none" stroke="rgba(245, 200, 92, 0.28)" stroke-width="1.35"/>
  <path d="${c55}" fill="none" stroke="rgba(245, 200, 92, 0.44)" stroke-width="1.6"/>

  <!-- Ypres Medieval Walled Town Footprint -->
  <path d="${ptsToPath(ypresTownFootprint, true)}" fill="rgba(212, 175, 55, 0.10)" stroke="rgba(245, 200, 92, 0.45)" stroke-width="1.5"/>

  <!-- Historic Arterial Roads -->
  <g fill="none" stroke="rgba(203, 213, 225, 0.34)" stroke-linecap="round" stroke-linejoin="round">
    <path d="${smoothPath(poperingheRoad)}" stroke-width="2.2"/>
    <path d="${smoothPath(meninRoad)}" stroke-width="2.6"/>
    <path d="${smoothPath(zonnebekeRoad)}" stroke-width="2.0"/>
    <path d="${smoothPath(dixmudeRoad)}" stroke-width="1.6" stroke-dasharray="6 5"/>
  </g>

  <!-- Lakes, Steenbeek, Vauban Moat, & Yser Canal -->
  <path d="${smoothPath(zillebekeLake, true)}" fill="rgba(56, 189, 248, 0.48)" stroke="#38bdf8" stroke-width="1.2"/>
  <path d="${smoothPath(bellewaardeLake, true)}" fill="rgba(56, 189, 248, 0.44)" stroke="#38bdf8" stroke-width="1.1"/>
  <path d="${smoothPath(steenbeekStream)}" fill="none" stroke="rgba(56, 189, 248, 0.42)" stroke-width="1.6"/>
  <path d="${smoothPath(cominesCanal)}" fill="none" stroke="rgba(56, 189, 248, 0.62)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="${smoothPath(vaubanMoat)}" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" opacity="0.82"/>
  <path d="${smoothPath(yserCanal)}" fill="none" stroke="#38bdf8" stroke-width="4.2" stroke-linecap="round" filter="url(#waterGlow)"/>

  <!-- High-Contrast Cartographic Typography (Zero Pin Overlap) -->
  <text x="${ypreX.toFixed(1)}" y="${ypreY.toFixed(1)}" text-anchor="end" fill="#f8fafc" font-size="25" font-weight="800" letter-spacing="2.2" class="lbl-halo">YPRES</text>
  <text x="${ypreX.toFixed(1)}" y="${(ypreY + 23).toFixed(1)}" text-anchor="end" fill="#cbd5e1" font-size="16.5" font-weight="700" class="lbl-halo-sm">21m clay basin</text>

  <text x="${canalX.toFixed(1)}" y="${canalY.toFixed(1)}" text-anchor="end" fill="#7dd3fc" font-size="19.5" font-weight="800" letter-spacing="1.2" class="lbl-halo">YSER CANAL</text>
  <text x="${canalX.toFixed(1)}" y="${(canalY + 20).toFixed(1)}" text-anchor="end" fill="#bae6fd" font-size="15.5" font-weight="600" class="lbl-halo-sm">18m lowland</text>

  <text x="${meninX.toFixed(1)}" y="${meninY.toFixed(1)}" text-anchor="middle" fill="#e2e8f0" font-size="16.5" font-weight="700" letter-spacing="1.3" transform="rotate(13.5 ${meninX.toFixed(1)} ${meninY.toFixed(1)})" class="lbl-halo-sm">MENIN ROAD (N8)</text>

  <text x="${passX.toFixed(1)}" y="${passY.toFixed(1)}" text-anchor="middle" fill="#fde68a" font-size="20.5" font-weight="800" letter-spacing="1.3" class="lbl-halo">PASSCHENDAELE RIDGE</text>
  <text x="${passX.toFixed(1)}" y="${(passY + 22).toFixed(1)}" text-anchor="middle" fill="#f5c85c" font-size="16.5" font-weight="700" class="lbl-halo-sm">54m commanding crest</text>

  <text x="${ghelX.toFixed(1)}" y="${ghelY.toFixed(1)}" text-anchor="middle" fill="#fde68a" font-size="19" font-weight="800" letter-spacing="1.1" class="lbl-halo">GHELUVELT PLATEAU</text>
  <text x="${ghelX.toFixed(1)}" y="${(ghelY + 21).toFixed(1)}" text-anchor="middle" fill="#f5c85c" font-size="16" font-weight="700" class="lbl-halo-sm">50–60m high ground</text>

  <text x="${popX.toFixed(1)}" y="${popY.toFixed(1)}" text-anchor="start" fill="#94a3b8" font-size="15.5" font-weight="700" class="lbl-halo-sm">&#8592; Poperinghe (12 km)</text>

  <!-- Clean Single Scale Bar (2 km at 50.85°N) -->
  <g transform="translate(26, ${HEIGHT - 34})">
    <rect x="-10" y="-15" width="${Math.round(((2 / (111.32 * Math.cos((50.85 * Math.PI) / 180))) / (LON_MAX - LON_MIN)) * WIDTH) + 20}" height="32" rx="6" fill="rgba(8, 16, 29, 0.84)" stroke="rgba(148, 163, 184, 0.3)"/>
    <line x1="0" y1="6" x2="${(((2 / (111.32 * Math.cos((50.85 * Math.PI) / 180))) / (LON_MAX - LON_MIN)) * WIDTH).toFixed(1)}" y2="6" stroke="#f8fafc" stroke-width="2.6"/>
    <line x1="0" y1="1" x2="0" y2="11" stroke="#f8fafc" stroke-width="2"/>
    <line x1="${(((2 / (111.32 * Math.cos((50.85 * Math.PI) / 180))) / (LON_MAX - LON_MIN)) * WIDTH).toFixed(1)}" y1="1" x2="${(((2 / (111.32 * Math.cos((50.85 * Math.PI) / 180))) / (LON_MAX - LON_MIN)) * WIDTH).toFixed(1)}" y2="11" stroke="#f8fafc" stroke-width="2"/>
    <text x="${(((2 / (111.32 * Math.cos((50.85 * Math.PI) / 180))) / (LON_MAX - LON_MIN)) * WIDTH / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="#f8fafc" font-family="'Inter', sans-serif" font-size="11.5" font-weight="700">2 km</text>
  </g>

  <!-- Discreet Top-Right North Arrow -->
  <g transform="translate(${WIDTH - 38}, 36)">
    <circle cx="0" cy="0" r="18" fill="rgba(10, 16, 29, 0.72)" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.2"/>
    <polygon points="0,-12 4.5,3 0,0 -4.5,3" fill="#f5c85c"/>
    <text x="0" y="13" text-anchor="middle" fill="#e2e8f0" font-family="'Inter', sans-serif" font-size="9.5" font-weight="800">N</text>
  </g>
</svg>`;
}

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

async function run() {
  const rawDem = await fetchDemGrid();
  const minRaw = Math.min(...rawDem);
  const maxRaw = Math.max(...rawDem);
  console.log(`Copernicus DEM elevation range: min=${minRaw.toFixed(1)}m, max=${maxRaw.toFixed(1)}m`);

  const smoothed = smoothDemGrid(rawDem, GRID_ROWS, GRID_COLS);
  const rgbaBuf = buildTerrainBuffer(smoothed);
  const terrainPng = await sharp(rgbaBuf, {
    raw: { width: WIDTH, height: HEIGHT, channels: 4 },
  })
    .png()
    .toBuffer();

  const overlaySvg = buildOverlaySvg(smoothed);
  fs.mkdirSync(path.dirname(OUT_SVG), { recursive: true });
  fs.writeFileSync(OUT_SVG, overlaySvg, 'utf8');

  const terrainB64 = terrainPng.toString('base64');

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 2 });
    await page.setContent(`
      <!doctype html>
      <html>
        <body style="margin:0;padding:0;width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:#0c1728;position:relative;">
          <img src="data:image/png;base64,${terrainB64}" style="position:absolute;inset:0;width:100%;height:100%;display:block;" />
          <div style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
            ${overlaySvg.replace(/^<\?xml[^>]*\?>\s*/i, '')}
          </div>
        </body>
      </html>
    `);
    await page.evaluate(async () => {
      await Promise.all(
        Array.from(document.images).map((img) =>
          img.complete ? Promise.resolve() : new Promise((res) => { img.onload = res; img.onerror = res; }),
        ),
      );
    });
    fs.mkdirSync(path.dirname(OUT_PNG), { recursive: true });
    await page.screenshot({ path: OUT_PNG, type: 'png' });
    const bytes = fs.statSync(OUT_PNG).size;
    console.log(`Generated ${OUT_PNG} (${WIDTH}x${HEIGHT}, ${(bytes / 1024).toFixed(1)} KB)`);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
