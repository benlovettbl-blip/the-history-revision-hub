/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 2 Option B1 (1HI0/B1): Anglo-Saxon and Norman England, c1060–88
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m
 * seamless land vectors (world-atlas/land-10m.json — zero modern 1921 Irish
 * or 1830 Belgian partition borders), verified via Headless Chrome 0-Overlap / 0-Clip Gate.
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');
const { smoothClosedRing, smoothOpenLine, loadRivers10m } = require('./lib/era_atlas_kit.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;
const RIVERS_10M = loadRivers10m();

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'anglo_saxon_norman', 'atlas');
const RENDERS_DIR =
  process.env.ASN_GIS_RENDER_DIR ||
  path.join(ROOT, 'temp_backups', 'gis_renders_anglo_saxon_norman');

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const countriesTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-10m.json'), 'utf8'),
);
const NW_EUROPE_COUNTRIES = new Set([
  'United Kingdom',
  'Ireland',
  'Isle of Man',
  'Jersey',
  'Guernsey',
  'France',
  'Belgium',
  'Netherlands',
  'Luxembourg',
  'Germany',
  'Denmark',
  'Norway',
]);
const nwGeoms = countriesTopo10m.objects.countries.geometries.filter(
  (g) => g.properties && NW_EUROPE_COUNTRIES.has(g.properties.name),
);
// Merge all NW European countries at the TopoJSON arc level so ZERO modern 1921 Irish
// or 1830 Belgian borders appear, then keep only European polygons inside [-12, 46, 15, 63]!
const mergedRaw = topojson.merge(countriesTopo10m, nwGeoms);
const euroPolys = (mergedRaw.type === 'MultiPolygon' ? mergedRaw.coordinates : [mergedRaw.coordinates]).filter(
  (poly) => {
    const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: poly });
    return lon >= -12 && lon <= 16 && lat >= 45 && lat <= 64;
  },
);
const land10m = rewindForD3({
  type: 'MultiPolygon',
  coordinates: euroPolys,
});

const W = 1400;
const H = 840;
const MAP_TOP = 64;
const FOOTER_H = 68;
const MAP_BOT = H - FOOTER_H; // 772

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeProjection(lonMin, latMin, lonMax, latMax, centerLon = -1.5, parallels = [50, 56]) {
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [lonMin, latMax],
        [lonMax, latMax],
        [lonMin, latMin],
        [lonMax, latMin],
      ],
    },
  };
  const proj = d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .fitExtent(
      [
        [30, MAP_TOP + 16],
        [W - 30, MAP_BOT - 16],
      ],
      focusBox,
    );
  return proj;
}

function renderPolyLine(proj, coords, color, width = 2.8, dash = '', markerEnd = '') {
  const pathGen = d3Geo.geoPath(proj);
  const smoothed = coords.length >= 3 ? smoothOpenLine(coords, 1) : coords;
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: smoothed }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderNeRivers(proj, maxScaleRank = 8, color = '#5280a3', width = 1.25) {
  const pg = d3Geo.geoPath(proj);
  return RIVERS_10M.features
    .filter((f) => Number(f.properties?.scalerank ?? f.properties?.SCALERANK ?? 99) <= maxScaleRank)
    .map((f) => {
      const d = cleanPath(pg(f), 0.6);
      return d ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="0.76"/>` : '';
    })
    .filter(Boolean)
    .join('');
}

function renderLandClippedZone(proj, clipId, ringCoords, fill, stroke, width = 1.8, dash = '') {
  const closed =
    ringCoords[0][0] === ringCoords[ringCoords.length - 1][0] &&
    ringCoords[0][1] === ringCoords[ringCoords.length - 1][1]
      ? ringCoords
      : [...ringCoords, ringCoords[0]];
  const smoothed = closed.length >= 4 ? smoothClosedRing(closed, 2) : closed;
  const pathGen = d3Geo.geoPath(proj);
  const geom = rewindForD3({ type: 'Polygon', coordinates: [smoothed] });
  const d = cleanPath(pathGen(geom));
  if (!d) return '';
  return `<g clip-path="url(#${clipId})"><path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}/></g>`;
}

// Historical 11th-century frontier lines (clipped to 10m land so zero sea bleed)
const ANGLO_SCOTTISH_BORDER = [
  [-3.25, 54.98], // Solway Firth
  [-2.85, 55.18],
  [-2.45, 55.38], // Cheviots
  [-2.18, 55.62],
  [-1.98, 55.77], // River Tweed at Berwick
];

const ANGLO_WELSH_FRONTIER = [
  [-3.12, 53.32], // Dee estuary near Chester
  [-2.98, 53.05],
  [-3.05, 52.72], // Offa's Dyke / Shrewsbury march
  [-3.02, 52.32],
  [-2.72, 52.05], // Hereford / Wye
  [-2.66, 51.62], // Chepstow / Severn estuary
];

const NORMANDY_SOUTHERN_BORDER = [
  [-1.52, 48.63], // Mont-Saint-Michel / Couesnon
  [-0.85, 48.52],
  [0.12, 48.45],
  [0.92, 48.75],
  [1.48, 49.08], // Epte frontier
  [1.72, 49.65],
  [1.38, 50.06], // Bresle at Eu / Le Tréport
];

const MAJOR_RIVERS = [
  {
    name: 'Thames',
    coords: [
      [-1.85, 51.69],
      [-1.25, 51.75],
      [-0.96, 51.46],
      [-0.48, 51.42],
      [-0.12, 51.5],
      [0.65, 51.49],
    ],
  },
  {
    name: 'Severn',
    coords: [
      [-3.15, 52.65],
      [-2.75, 52.71],
      [-2.38, 52.4],
      [-2.22, 52.19],
      [-2.25, 51.86],
      [-2.62, 51.62],
    ],
  },
  {
    name: 'Trent & Ouse',
    coords: [
      [-1.8, 52.8],
      [-1.15, 52.95],
      [-0.78, 53.3],
      [-0.7, 53.7],
      [-1.08, 53.96],
      [-1.35, 54.15],
    ],
  },
  {
    name: 'Tees',
    coords: [
      [-2.15, 54.62],
      [-1.55, 54.52],
      [-1.15, 54.62],
    ],
  },
  {
    name: 'Seine',
    coords: [
      [2.35, 48.86],
      [1.7, 49.05],
      [1.09, 49.44],
      [0.12, 49.49],
    ],
  },
];

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const landClipId = `land_${mapId}`;

  const graticule = d3Geo.geoGraticule().step([2, 2])();
  const gratD = cleanPath(pathGen(graticule), 0.8);

  const riversSvg = renderNeRivers(proj, 8, '#5280a3', 1.25);

  return {
    frameClipId,
    landClipId,
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.5px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 21px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 13px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.4px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #334155; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(254,252,232,0.94); stroke-width: 3.5px; }
      .earl-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #78350f; letter-spacing: 1.1px; paint-order: stroke fill; stroke: rgba(255,255,255,0.95); stroke-width: 3.4px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.2px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.2px; font-weight: 700; fill: #1e293b; }
    ]]></style>
    <clipPath id="${frameClipId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="${landClipId}"><path d="${landPathD}"/></clipPath>
    <marker id="arr_red_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b91c1c"/>
    </marker>
    <marker id="arr_blue_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
    <marker id="arr_amber_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
    </marker>
    <marker id="arr_purple_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#6d28d9"/>
    </marker>
  </defs>

  <!-- Sea background -->
  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#${frameClipId})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.9" stroke-dasharray="3,4"/>
    <!-- Base neutral European & Irish land -->
    <path d="${landPathD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>
    <!-- England & Normandy highlight tint clipped strictly to 10m land -->
    ${renderLandClippedZone(
      proj,
      landClipId,
      [
        [-5.9, 49.9],
        [2.0, 49.9],
        [2.0, 55.8],
        [-2.0, 55.8],
        [-3.25, 55.0],
        [-3.12, 53.35],
        [-3.02, 52.3],
        [-2.66, 51.6],
        [-5.9, 49.9],
      ],
      '#fef9c3',
      'none',
      0,
    )}
    ${renderLandClippedZone(
      proj,
      landClipId,
      [
        [-1.95, 48.55],
        [1.75, 48.55],
        [1.75, 50.1],
        [-1.95, 50.1],
      ],
      '#fde68a',
      'none',
      0,
    )}
    ${riversSvg}
    <g clip-path="url(#${landClipId})">
      ${renderPolyLine(proj, ANGLO_SCOTTISH_BORDER, '#475569', 2.1, '5,3')}
      ${renderPolyLine(proj, ANGLO_WELSH_FRONTIER, '#78350f', 2.0, '4,3')}
      ${renderPolyLine(proj, NORMANDY_SOUTHERN_BORDER, '#92400e', 1.9, '4,3')}
    </g>`,
    closeSvg: `
    ${legendHtml}
  </g>

  <!-- Top Header Banner -->
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 260}" y="16" width="234" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="${W - 143}" y="36" text-anchor="middle" class="hdr-pill">${esc(pillText)}</text>

  <!-- Bottom Analytical Footer -->
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="136" height="24" rx="4" fill="#fbbf24"/>
  <text x="92" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">GCSE OPTION B1</text>
  <text x="176" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="176" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`,
  };
}

function renderCityDot(proj, lon, lat, label, dx = 8, dy = 4, anchor = 'start', r = 4.2, fill = '#0f172a') {
  const [x, y] = proj([lon, lat]);
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="city-lbl" data-check-box="1">${esc(label)}</text>`;
}

function renderPinAndCallout(proj, { num, lon, lat, boxX, boxY, boxW, boxH = 48, color, title, sub }) {
  const [px, py] = proj([lon, lat]);
  const nearX = Math.max(boxX, Math.min(boxX + boxW, px));
  const nearY = Math.max(boxY, Math.min(boxY + boxH, py));
  return `
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${color}" stroke-width="2.1" stroke-dasharray="4,2.5"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11.5" fill="${color}" stroke="#ffffff" stroke-width="2.2" data-check-box="1"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="6" fill="#ffffff" stroke="${color}" stroke-width="2"/>
      <rect x="${boxX}" y="${boxY}" width="6" height="${boxH}" rx="3" fill="${color}"/>
      <text x="${boxX + 14}" y="${boxY + 19}" class="callout-title" fill="${color}">${esc(title)}</text>
      <text x="${boxX + 14}" y="${boxY + 36}" class="callout-sub">${esc(sub)}</text>
    </g>`;
}

function buildMap1() {
  const mapId = 'm1';
  const proj = makeProjection(-6.6, 48.6, 8.6, 59.6, 0.5, [50, 57]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="34" y="90" width="292" height="142" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="48" y="112" class="leg-hdr">KEY TOPIC 1 • 1066 CAMPAIGNS</text>
      <line x1="48" y1="130" x2="84" y2="130" stroke="#1d4ed8" stroke-width="3.2" stroke-dasharray="6,3"/>
      <text x="94" y="134" class="leg-item">Hardrada &amp; Tostig Viking Fleet (Sept)</text>
      <line x1="48" y1="154" x2="84" y2="154" stroke="#b45309" stroke-width="3.2"/>
      <text x="94" y="158" class="leg-item">Harold II Rapid Marches (N &amp; S)</text>
      <line x1="48" y1="178" x2="84" y2="178" stroke="#b91c1c" stroke-width="3.2"/>
      <text x="94" y="182" class="leg-item">William of Normandy Fleet &amp; Advance</text>
      <rect x="48" y="196" width="16" height="11" fill="#fef9c3" stroke="#78350f" stroke-width="1"/>
      <text x="72" y="206" class="leg-item">Anglo-Saxon Earldoms (c1060–66)</text>
      <rect x="48" y="214" width="16" height="11" fill="#fde68a" stroke="#92400e" stroke-width="1"/>
      <text x="72" y="224" class="leg-item">Duchy of Normandy</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/B1) • KEY TOPIC 1: ANGLO-SAXON ENGLAND & CONQUEST',
    title: 'The 1066 Crisis: Earldoms, Gate Fulford, Stamford Bridge & Hastings',
    pillText: 'ERA 1 • 1060–1066',
    footerLeft: 'Fighting two invasions inside 25 days exhausted Harold’s elite housecarls before Senlac Hill.',
    footerSub: 'Reference Map: Anglo-Saxon Earldoms, Hardrada’s Humber Landing, Stamford Bridge (25 Sept) & Hastings (14 Oct 1066).',
    legendHtml,
  });

  const [nx, ny] = proj([5.5, 59.0]);
  const [scotX, scotY] = proj([-4.2, 56.8]);
  const [ireX, ireY] = proj([-7.4, 53.3]);
  const [walesX, walesY] = proj([-3.85, 52.3]);
  const [northX, northY] = proj([-1.85, 54.7]);
  const [mercX, mercY] = proj([-2.05, 52.75]);
  const [eaX, eaY] = proj([0.95, 52.35]);
  const [wesX, wesY] = proj([-1.95, 51.15]);
  const [normX, normY] = proj([0.75, 48.85]);
  const [flanX, flanY] = proj([3.45, 51.22]);
  const [nsX, nsY] = proj([2.9, 55.4]);
  const [chX, chY] = proj([-2.4, 50.05]);

  const routesSvg = [
    // Hardrada from Norway -> Tyne -> Humber/Riccall
    renderPolyLine(
      proj,
      [
        [5.1, 59.1],
        [1.8, 56.8],
        [-1.2, 55.0],
        [-0.05, 53.9],
        [0.12, 53.58],
        [-0.85, 53.72],
        [-1.06, 53.85],
      ],
      '#1d4ed8',
      3.1,
      '7,4',
      `arr_blue_${mapId}`,
    ),
    // Tostig from Flanders -> Humber
    renderPolyLine(
      proj,
      [
        [3.15, 51.25],
        [1.7, 52.6],
        [0.25, 53.55],
      ],
      '#1d4ed8',
      2.2,
      '4,3',
    ),
    // Harold forced march London -> York/Stamford Bridge -> London -> Hastings
    renderPolyLine(
      proj,
      [
        [-0.12, 51.51],
        [-0.45, 52.55],
        [-1.08, 53.45],
        [-1.04, 53.95],
      ],
      '#b45309',
      3.1,
      '',
      `arr_amber_${mapId}`,
    ),
    renderPolyLine(
      proj,
      [
        [-0.12, 51.48],
        [0.22, 51.12],
        [0.49, 50.91],
      ],
      '#b45309',
      3.0,
      '4,3',
      `arr_amber_${mapId}`,
    ),
    // William Saint-Valery -> Pevensey -> Hastings
    renderPolyLine(
      proj,
      [
        [1.62, 50.18],
        [0.85, 50.52],
        [0.34, 50.82],
      ],
      '#b91c1c',
      3.4,
      '',
      `arr_red_${mapId}`,
    ),
  ].join('\n');

  const labelsSvg = `
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>
    <text x="${scotX.toFixed(1)}" y="${scotY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SCOTLAND</text>
    ${ireX > 40 ? `<text x="${ireX.toFixed(1)}" y="${ireY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">IRELAND</text>` : ''}
    <text x="${walesX.toFixed(1)}" y="${walesY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    <text x="${nx.toFixed(1)}" y="${(ny + 22).toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">NORWAY</text>
    <text x="${flanX.toFixed(1)}" y="${flanY.toFixed(1)}" text-anchor="start" class="pol-lbl" data-check-box="1">FLANDERS</text>
    <text x="${normX.toFixed(1)}" y="${normY.toFixed(1)}" text-anchor="middle" class="earl-lbl" data-check-box="1">NORMANDY</text>
    <text x="${northX.toFixed(1)}" y="${northY.toFixed(1)}" text-anchor="middle" class="earl-lbl" data-check-box="1">NORTHUMBRIA</text>
    <text x="${mercX.toFixed(1)}" y="${mercY.toFixed(1)}" text-anchor="middle" class="earl-lbl" data-check-box="1">MERCIA</text>
    <text x="${eaX.toFixed(1)}" y="${eaX ? eaY.toFixed(1) : 0}" text-anchor="middle" class="earl-lbl" data-check-box="1">EAST ANGLIA</text>
    <text x="${wesX.toFixed(1)}" y="${wesY.toFixed(1)}" text-anchor="middle" class="earl-lbl" data-check-box="1">WESSEX</text>
    ${renderCityDot(proj, -0.13, 51.51, 'London (Westminster)', -10, 4, 'end', 4.6, '#78350f')}
    ${renderCityDot(proj, -1.32, 51.06, 'Winchester', -9, 13, 'end', 4.0, '#78350f')}
    ${renderCityDot(proj, -1.08, 53.96, 'York', -13, -10, 'end', 4.2, '#1e3a8a')}
    ${renderCityDot(proj, 1.63, 50.19, 'Saint-Valery', 10, 5, 'start', 4.2, '#b91c1c')}
    ${renderCityDot(proj, -0.37, 49.18, 'Caen', -10, 4, 'end', 3.8, '#92400e')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: -1.32,
      lat: 53.72,
      boxX: 980,
      boxY: 255,
      boxW: 370,
      color: '#1d4ed8',
      title: '1. Battle of Gate Fulford (20 Sept 1066)',
      sub: 'Hardrada & Tostig defeat young Earls Edwin & Morcar outside York',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: -0.56,
      lat: 54.08,
      boxX: 980,
      boxY: 330,
      boxW: 370,
      color: '#b45309',
      title: '2. Battle of Stamford Bridge (25 Sept 1066)',
      sub: 'Harold marches 185 miles in 4 days; Hardrada & Tostig killed',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 0.08,
      lat: 50.74,
      boxX: 980,
      boxY: 545,
      boxW: 370,
      color: '#6d28d9',
      title: '3. Pevensey Bay Landing (28 Sept 1066)',
      sub: 'William lands unopposed inside Roman walls & builds motte castle',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: 0.72,
      lat: 50.96,
      boxX: 980,
      boxY: 622,
      boxW: 370,
      color: '#b91c1c',
      title: '4. Battle of Hastings (14 Oct 1066)',
      sub: 'Feigned retreats & archers break Saxon shield wall; Harold killed',
    }),
  ].join('\n');

  return `${base.openSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

function buildMap2() {
  const mapId = 'm2';
  const proj = makeProjection(-5.8, 49.3, 3.6, 56.2, -1.0, [50.5, 55]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="34" y="88" width="308" height="146" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="48" y="110" class="leg-hdr">KEY TOPIC 2 • SECURING THE KINGDOM</text>
      <rect x="48" y="122" width="18" height="12" fill="rgba(220,38,38,0.28)" stroke="#b91c1c" stroke-width="1.5" stroke-dasharray="3,2"/>
      <text x="74" y="132" class="leg-item">Harrying of the North Zone (1069–70)</text>
      <rect x="48" y="144" width="18" height="12" fill="rgba(217,119,6,0.32)" stroke="#b45309" stroke-width="1.5"/>
      <text x="74" y="154" class="leg-item">Welsh Border Marcher Earldoms</text>
      <line x1="48" y1="173" x2="84" y2="173" stroke="#6d28d9" stroke-width="3" stroke-dasharray="5,3"/>
      <text x="92" y="177" class="leg-item">William’s Submission March (1066)</text>
      <line x1="48" y1="196" x2="84" y2="196" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="6,3"/>
      <text x="92" y="200" class="leg-item">Danish Fleet Aid to Rebels (1069–70)</text>
      <circle cx="57" cy="218" r="5" fill="#b91c1c" stroke="#ffffff" stroke-width="1.4"/>
      <text x="74" y="222" class="leg-item">Major Rebellion / Royal Siege (1068–75)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/B1) • KEY TOPIC 2: SECURING THE KINGDOM, 1066–87',
    title: 'Submission, Marcher Earldoms, Rebellions & Harrying of the North (1066–75)',
    pillText: 'ERA 2 • 1066–1075',
    footerLeft: 'Castles, Marcher earls, and scorched-earth terror crushed Anglo-Saxon & baronial resistance by 1075.',
    footerSub: 'Reference Map: Berkhamsted (1066), Marcher Earldoms, Exeter (1068), Harrying of the North (1069–70), Ely (1070–71) & 1075 Revolt.',
    legendHtml,
  });

  // Harrying zone (Yorkshire & Tees-Humber) + Marcher Earldoms belt (Chester-Shrewsbury-Hereford)
  const zonesSvg = [
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [-2.25, 53.55],
        [0.15, 53.55],
        [-0.35, 54.65],
        [-2.25, 54.65],
      ],
      'rgba(220,38,38,0.26)',
      '#b91c1c',
      2.0,
      '5,3',
    ),
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [-3.22, 51.65],
        [-2.48, 51.65],
        [-2.52, 53.35],
        [-3.22, 53.35],
      ],
      'rgba(217,119,6,0.32)',
      '#b45309',
      1.9,
    ),
  ].join('\n');

  const routesSvg = [
    // Submission march: Hastings -> Dover -> Canterbury -> Wallingford -> Berkhamsted -> London
    renderPolyLine(
      proj,
      [
        [0.49, 50.91],
        [1.31, 51.13],
        [1.08, 51.28],
        [-1.32, 51.06],
        [-1.12, 51.6],
        [-0.56, 51.76],
        [-0.13, 51.51],
      ],
      '#6d28d9',
      3.0,
      '6,3',
      `arr_purple_${mapId}`,
    ),
    // King Sweyn's Danish fleet 1069–70 to Humber & Ely
    renderPolyLine(
      proj,
      [
        [3.1, 55.2],
        [0.2, 53.62],
        [-0.85, 53.72],
      ],
      '#1d4ed8',
      2.8,
      '6,4',
      `arr_blue_${mapId}`,
    ),
    renderPolyLine(
      proj,
      [
        [1.5, 53.4],
        [0.45, 52.85],
        [0.26, 52.4],
      ],
      '#1d4ed8',
      2.3,
      '5,4',
      `arr_blue_${mapId}`,
    ),
  ].join('\n');

  const [scotX, scotY] = proj([-3.8, 55.65]);
  const [walesX, walesY] = proj([-3.95, 52.35]);
  const [normX, normY] = proj([0.15, 49.45]);
  const [nsX, nsY] = proj([2.55, 54.05]);
  const [chX, chY] = proj([-1.95, 50.12]);

  const labelsSvg = `
    <text x="${scotX.toFixed(1)}" y="${scotY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF SCOTLAND</text>
    <text x="${walesX.toFixed(1)}" y="${walesY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    <text x="${normX.toFixed(1)}" y="${normY.toFixed(1)}" text-anchor="middle" class="earl-lbl" data-check-box="1">NORMANDY</text>
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>
    ${renderCityDot(proj, -2.89, 53.19, 'Chester (March)', 9, 4, 'start', 4.2, '#b45309')}
    ${renderCityDot(proj, -2.75, 52.71, 'Shrewsbury (March)', 9, 4, 'start', 4.2, '#b45309')}
    ${renderCityDot(proj, -2.72, 52.06, 'Hereford (March)', 9, 5, 'start', 4.2, '#b45309')}
    ${renderCityDot(proj, -1.58, 52.28, 'Warwick (1068)', 9, 4, 'start', 3.8, '#0f172a')}
    ${renderCityDot(proj, -0.13, 51.51, 'London', 8, 12, 'start', 4.4, '#0f172a')}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', 8, 5, 'start', 3.8, '#6d28d9')}
    ${renderCityDot(proj, -1.32, 51.06, 'Winchester', -8, 13, 'end', 3.8, '#6d28d9')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: -1.08,
      lat: 53.96,
      boxX: 968,
      boxY: 165,
      boxW: 392,
      color: '#b91c1c',
      title: '1. Northern Rebellions & Harrying (1069–70)',
      sub: 'Edgar Aethling & Danes seize York; William burns Yorkshire (wasta)',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 0.26,
      lat: 52.4,
      boxX: 968,
      boxY: 295,
      boxW: 392,
      color: '#1d4ed8',
      title: '2. Hereward the Wake at Ely (1070–71)',
      sub: 'Fenland guerrilla stand with Danes & Morcar; causeway storming',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 1.29,
      lat: 52.63,
      boxX: 968,
      boxY: 410,
      boxW: 392,
      color: '#b45309',
      title: '3. Revolt of the Earls at Norwich (1075)',
      sub: 'Ralph de Gael, Roger de Breteuil & Waltheof; Lanfranc holds England',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: -0.56,
      lat: 51.76,
      boxX: 968,
      boxY: 535,
      boxW: 392,
      color: '#6d28d9',
      title: '4. Submission at Berkhamsted (Dec 1066)',
      sub: 'Edgar Aethling, Edwin, Morcar & Stigand submit before coronation',
    }),
    renderPinAndCallout(proj, {
      num: 5,
      lon: -3.53,
      lat: 50.72,
      boxX: 44,
      boxY: 645,
      boxW: 386,
      color: '#0f766e',
      title: '5. Siege of Exeter (1068)',
      sub: 'Gytha Thorkelsdóttir resists tax & rule for 18 days; Rougemont built',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

function buildMap3() {
  const mapId = 'm3';
  const proj = makeProjection(-5.8, 48.9, 3.6, 56.0, -1.0, [50, 55]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="34" y="88" width="314" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="48" y="110" class="leg-hdr">KEY TOPIC 3 • NORMAN ENGLAND, 1066–88</text>
      <rect x="50" y="122" width="12" height="12" fill="#0f172a" stroke="#ffffff" stroke-width="1.2"/>
      <text x="72" y="132" class="leg-item">Major Royal Stone / Motte Castle</text>
      <circle cx="56" cy="150" r="5.5" fill="#7c2d12" stroke="#ffffff" stroke-width="1.4"/>
      <text x="72" y="154" class="leg-item">Lanfranc Reformed Norman Cathedral</text>
      <rect x="48" y="167" width="18" height="12" fill="rgba(21,128,61,0.32)" stroke="#15803d" stroke-width="1.5"/>
      <text x="74" y="177" class="leg-item">Royal ‘Forest’ Hunting Law Zone</text>
      <rect x="48" y="189" width="18" height="12" fill="rgba(100,116,139,0.25)" stroke="#475569" stroke-width="1.2" stroke-dasharray="3,2"/>
      <text x="74" y="199" class="leg-item">North of Tees (Omitted from Domesday)</text>
      <line x1="48" y1="219" x2="84" y2="219" stroke="#b91c1c" stroke-width="3"/>
      <text x="92" y="223" class="leg-item">1088 Rebellion Against William Rufus</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/B1) • KEY TOPIC 3: NORMAN ENGLAND, 1066–88',
    title: 'Norman Castles, Reformed Cathedrals, Royal Forest & Domesday Book (1066–88)',
    pillText: 'ERA 3 • 1066–1088',
    footerLeft: 'Feudal tenures, Lanfranc’s Church, royal sheriffs, and the 1086 Domesday Book centralised Norman power.',
    footerSub: 'Reference Map: White Tower, Lanfranc’s Cathedrals, New Forest (1079), Domesday Survey (1085–86) & Odo’s 1088 Defeat.',
    legendHtml,
  });

  const zonesSvg = [
    // New Forest (Hampshire, c1079)
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [-1.82, 50.74],
        [-1.36, 50.74],
        [-1.36, 51.02],
        [-1.82, 51.02],
      ],
      'rgba(21,128,61,0.38)',
      '#15803d',
      1.8,
    ),
    // North of Tees (Durham & Northumberland — omitted from 1086 Domesday survey)
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [-2.6, 54.56],
        [-0.9, 54.56],
        [-1.85, 55.8],
        [-2.9, 55.25],
      ],
      'rgba(100,116,139,0.24)',
      '#475569',
      1.6,
      '4,3',
    ),
  ].join('\n');

  const routesSvg = [
    // Domesday circuit arc Gloucester -> Salisbury -> Winchester
    renderPolyLine(
      proj,
      [
        [-2.24, 51.86],
        [-1.8, 51.09],
        [-1.32, 51.06],
      ],
      '#6d28d9',
      2.8,
      '5,3',
      `arr_purple_${mapId}`,
    ),
    // 1088 Rufus campaign against Odo: London -> Rochester -> Pevensey
    renderPolyLine(
      proj,
      [
        [-0.08, 51.51],
        [0.5, 51.39],
        [0.34, 50.82],
      ],
      '#b91c1c',
      3.0,
      '',
      `arr_red_${mapId}`,
    ),
  ].join('\n');

  const renderCastle = (lon, lat, label, dx = 8, dy = 4, anchor = 'start') => {
    const [x, y] = proj([lon, lat]);
    return `
      <rect x="${(x - 5).toFixed(1)}" y="${(y - 5).toFixed(1)}" width="10" height="10" fill="#0f172a" stroke="#ffffff" stroke-width="1.4"/>
      <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="city-lbl" data-check-box="1">${esc(label)}</text>`;
  };

  const [scotX, scotY] = proj([-3.8, 55.55]);
  const [walesX, walesY] = proj([-3.95, 52.35]);
  const [nsX, nsY] = proj([1.95, 54.35]);
  const [chX, chY] = proj([-2.3, 50.05]);

  const labelsSvg = `
    <text x="${scotX.toFixed(1)}" y="${scotY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SCOTLAND</text>
    <text x="${walesX.toFixed(1)}" y="${walesY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>
    ${renderCastle(-0.08, 51.51, 'London (White Tower)', -9, -6, 'end')}
    ${renderCastle(-0.6, 51.48, 'Windsor', -9, 12, 'end')}
    ${renderCastle(-2.67, 51.64, 'Chepstow', -9, 4, 'end')}
    ${renderCastle(-0.54, 53.23, 'Lincoln', 9, 4, 'start')}
    ${renderCastle(-1.08, 53.96, 'York', -9, 4, 'end')}
    ${renderCastle(1.29, 52.63, 'Norwich', 9, 4, 'start')}
    ${renderCityDot(proj, -1.58, 54.78, 'Durham Cathedral', 9, 4, 'start', 5.0, '#7c2d12')}
    ${renderCityDot(proj, 1.08, 51.28, 'Canterbury (Lanfranc)', 9, -4, 'start', 5.2, '#7c2d12')}
    ${renderCityDot(proj, -1.32, 51.06, 'Winchester (Treasury)', 9, 13, 'start', 4.6, '#7c2d12')}
    ${renderCityDot(proj, -1.62, 50.88, 'New Forest', -8, 15, 'end', 4.2, '#15803d')}
    ${renderCityDot(proj, 1.09, 49.44, 'Rouen (1087)', 9, 4, 'start', 4.4, '#92400e')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: -2.24,
      lat: 51.86,
      boxX: 40,
      boxY: 578,
      boxW: 392,
      color: '#6d28d9',
      title: '1. Gloucester Order & 7 Circuits (Dec 1085)',
      sub: 'William orders Domesday survey across 13,418 English settlements',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: -1.8,
      lat: 51.09,
      boxX: 40,
      boxY: 650,
      boxW: 392,
      color: '#1d4ed8',
      title: '2. Oath of Salisbury & Domesday (Aug 1086)',
      sub: 'Tenants-in-chief & knights swear direct fealty to King William I',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 0.5,
      lat: 51.39,
      boxX: 966,
      boxY: 425,
      boxW: 396,
      color: '#b91c1c',
      title: '3. Siege of Rochester & Pevensey (1088)',
      sub: 'William Rufus & English fyrd defeat Bishop Odo’s baronial revolt',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: -0.37,
      lat: 49.18,
      boxX: 966,
      boxY: 635,
      boxW: 396,
      color: '#b45309',
      title: '4. Caen & Duchy of Normandy (Sept 1087)',
      sub: 'William buried at Saint-Étienne; Robert Curthose rules Normandy',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

async function main() {
  const maps = [
    {
      name: 'asn_atlas_era_1_1066_invasions_hastings',
      build: buildMap1,
    },
    {
      name: 'asn_atlas_era_2_rebellions_harrying_marches_1066_75',
      build: buildMap2,
    },
    {
      name: 'asn_atlas_era_3_castles_cathedrals_domesday_1066_88',
      build: buildMap3,
    },
  ];

  for (const m of maps) {
    const svgPath = path.join(OUT_ATLAS_DIR, `${m.name}.svg`);
    const pngPath = path.join(RENDERS_DIR, `${m.name}.png`);
    fs.writeFileSync(svgPath, m.build(), 'utf8');
    await verifyAndScreenshotSvg(svgPath, pngPath, W);
    console.log(`✅ Compiled & 0-Overlap Verified: ${svgPath} -> ${pngPath}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
