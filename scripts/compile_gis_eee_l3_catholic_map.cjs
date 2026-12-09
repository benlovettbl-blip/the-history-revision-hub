/**
 * Deterministic d3-geo GIS Historical Map Compiler — Early Elizabethan England (KT1 L3 Source C)
 * Replaces legacy AI-generated map with verified Natural Earth 1:10m coastlines & seamless 16th-century borders.
 *
 * Output:
 *   SVG: public/images/eee/kt1/eee_map_l3_catholic_strongholds_mary_scots_1569_87.svg
 *   PNG: temp_backups/gis_renders/eee_map_l3_catholic_strongholds_mary_scots_1569_87.png
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, findXAtTopEdge, findYAtLeftEdge, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public/images/eee/kt1');
const RENDER_DIR = path.join(ROOT, 'temp_backups/gis_renders');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RENDER_DIR, { recursive: true });

const SVG_PATH = path.join(OUT_DIR, 'eee_map_l3_catholic_strongholds_mary_scots_1569_87.svg');
const PNG_PATH = path.join(RENDER_DIR, 'eee_map_l3_catholic_strongholds_mary_scots_1569_87.png');

const countriesTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8'),
);

const NW_EUROPE = new Set([
  'United Kingdom',
  'Ireland',
  'Isle of Man',
  'Jersey',
  'Guernsey',
  'France',
  'Belgium',
  'Netherlands',
]);

const nwGeoms = countriesTopo10m.objects.countries.geometries.filter(
  (g) => g.properties && NW_EUROPE.has(g.properties.name),
);

// Merge at TopoJSON arc level so ZERO modern 1921 Irish or 1830 Belgian partition lines appear
const mergedRaw = topojson.merge(countriesTopo10m, nwGeoms);
const euroPolys = (mergedRaw.type === 'MultiPolygon' ? mergedRaw.coordinates : [mergedRaw.coordinates]).filter(
  (poly) => {
    const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: poly });
    return lon >= -11 && lon <= 8 && lat >= 48 && lat <= 61;
  },
);
const land10m = rewindForD3({ type: 'MultiPolygon', coordinates: euroPolys });

const W = 1080;
const H = 740;
const MAP_TOP = 58;
const FOOTER_H = 74;
const MAP_BOT = H - FOOTER_H; // 666

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeProjection() {
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [-6.6, 56.1],
        [2.8, 56.1],
        [-6.6, 49.7],
        [2.8, 49.7],
      ],
    },
  };
  return d3Geo
    .geoConicConformal()
    .parallels([50.5, 55.5])
    .rotate([1.8, 0])
    .fitExtent(
      [
        [26, MAP_TOP + 16],
        [W - 26, MAP_BOT - 16],
      ],
      focusBox,
    );
}

function renderZone(proj, clipId, ringCoords, fill, fillOpacity, stroke, strokeWidth, dash = '') {
  const closed =
    ringCoords[0][0] === ringCoords[ringCoords.length - 1][0] &&
    ringCoords[0][1] === ringCoords[ringCoords.length - 1][1]
      ? ringCoords
      : [...ringCoords, ringCoords[0]];
  const pathGen = d3Geo.geoPath(proj);
  const geom = rewindForD3({ type: 'Polygon', coordinates: [closed] });
  const d = cleanPath(pathGen(geom));
  if (!d) return '';
  return `<g clip-path="url(#${clipId})"><path d="${d}" fill="${fill}" fill-opacity="${fillOpacity}" stroke="${stroke}" stroke-width="${strokeWidth}"${dash ? ` stroke-dasharray="${dash}"` : ''}/></g>`;
}

function renderLine(proj, coords, stroke, width, dash = '', markerEnd = '') {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

// Historical Borders (clipped inside land10m so zero sea overhang)
const ANGLO_SCOTTISH_BORDER = [
  [-3.18, 54.96],
  [-2.85, 55.02],
  [-2.58, 55.26],
  [-2.26, 55.44],
  [-2.14, 55.62],
  [-2.01, 55.78],
];

const WELSH_MARCH_BORDER = [
  [-3.05, 53.30],
  [-3.02, 52.95],
  [-3.04, 52.58],
  [-2.95, 52.18],
  [-2.78, 51.84],
  [-2.68, 51.60],
];

// Two contrasting religious zones (land-clipped inside Britain)
const NORTHERN_CATHOLIC_HEARTLAND = [
  [-3.70, 54.50],
  [-3.20, 54.98],
  [-2.75, 55.08],
  [-2.35, 55.45],
  [-2.01, 55.82],
  [-1.25, 55.35],
  [-0.50, 54.60],
  [-0.10, 53.75],
  [-0.95, 53.40],
  [-1.95, 53.45],
  [-2.85, 53.55],
  [-3.30, 53.95],
];

const PROTESTANT_SOUTH_EAST = [
  [0.25, 52.85],
  [1.80, 52.55],
  [1.55, 51.10],
  [0.25, 50.68],
  [-1.65, 50.70],
  [-1.60, 51.45],
  [-0.85, 52.10],
  [0.05, 52.65],
];

// Mary, Queen of Scots's Southward Captivity Route (Carlisle 1568 -> Fotheringhay 1587)
const CAPTIVITY_SEGMENTS = [
  [[-2.938, 54.897], [-2.52, 54.62], [-1.950, 54.322]], // Carlisle -> Bolton Castle
  [[-1.950, 54.322], [-1.72, 53.88], [-1.440, 53.374]], // Bolton Castle -> Sheffield Manor
  [[-1.440, 53.374], [-1.58, 53.10], [-1.686, 52.860]], // Sheffield -> Tutbury
  [[-1.686, 52.860], [-1.978, 52.847]],                  // Tutbury -> Chartley
  [[-1.978, 52.847], [-1.20, 52.66], [-0.440, 52.523]], // Chartley -> Fotheringhay
];

async function main() {
  const proj = makeProjection();
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lon, lat) => proj([lon, lat]).map((v) => Math.round(v * 10) / 10);

  const landD = cleanPath(pathGen(land10m), 0.35);
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule().step([2, 1])()), 0.5);

  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  parts.push(`  <defs>
    <style>
      svg g { opacity: 1 !important; }
      .hdr-title { font: 800 15.5px "Segoe UI", system-ui, -apple-system, sans-serif; fill: #ffffff; letter-spacing: 0.45px; }
      .hdr-sub { font: 500 10.5px "Segoe UI", system-ui, -apple-system, sans-serif; fill: #cbd5e1; }
      .grat-lbl { font: 600 9.5px "Segoe UI", system-ui, sans-serif; fill: #475569; }
      .sea-lbl { font: italic 700 13px "Georgia", serif; fill: #3b6ea5; letter-spacing: 1.8px; opacity: 0.82; }
      .sea-lbl-sm { font: italic 600 11px "Georgia", serif; fill: #3b6ea5; letter-spacing: 1.1px; opacity: 0.82; }
      .polity-lbl { font: 800 11.5px "Segoe UI", system-ui, sans-serif; fill: #334155; letter-spacing: 1.1px; }
      .zone-title-n { font: 800 10.5px "Segoe UI", system-ui, sans-serif; fill: #9f1239; letter-spacing: 0.5px; }
      .zone-sub-n { font: 600 9.2px "Segoe UI", system-ui, sans-serif; fill: #881337; }
      .zone-title-s { font: 800 10.5px "Segoe UI", system-ui, sans-serif; fill: #1d4ed8; letter-spacing: 0.5px; }
      .zone-sub-s { font: 600 9.2px "Segoe UI", system-ui, sans-serif; fill: #1e40af; }
      .site-bold { font: 700 10px "Segoe UI", system-ui, sans-serif; fill: #0f172a; }
      .site-mary { font: 700 10px "Segoe UI", system-ui, sans-serif; fill: #581c87; }
      .site-rebel { font: 700 10px "Segoe UI", system-ui, sans-serif; fill: #991b1b; }
      .site-sub { font: 500 9px "Segoe UI", system-ui, sans-serif; fill: #475569; }
      .step-num { font: 800 9px "Segoe UI", system-ui, sans-serif; fill: #ffffff; }
      .frontier-lbl { font: 700 8.5px "Segoe UI", system-ui, sans-serif; fill: #991b1b; letter-spacing: 0.4px; }
      .leg-title { font: 700 10.2px "Segoe UI", system-ui, sans-serif; fill: #0f172a; }
      .leg-sub { font: 500 9px "Segoe UI", system-ui, sans-serif; fill: #475569; }
      .scale-txt { font: 700 9.2px "Segoe UI", system-ui, sans-serif; fill: #0f172a; }
    </style>
    <clipPath id="map-clip"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" /></clipPath>
    <clipPath id="land-clip"><path d="${landD}" /></clipPath>
    <pattern id="protestant-hatch" width="8" height="8" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#dbeafe" fill-opacity="0.48" />
      <line x1="0" y1="0" x2="0" y2="8" stroke="#2563eb" stroke-width="1.4" stroke-opacity="0.34" />
    </pattern>
    <marker id="arrow-purple" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
      <path d="M 1 2 L 8 5 L 1 8 z" fill="#6b21a8" />
    </marker>
  </defs>`);

  // Header
  parts.push(`  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a" />`);
  parts.push(
    `  <text x="20" y="25" class="hdr-title">ELIZABETHAN ENGLAND: NORTHERN CATHOLIC STRONGHOLDS &amp; MARY, QUEEN OF SCOTS’S CAPTIVITY (1568–1587)</text>`
  );
  parts.push(
    `  <text x="20" y="44" class="hdr-sub">Natural Earth 1:10m Cartography • Contrasting the Protestant South-East with Northern Rebellion Centres (1569) &amp; Mary’s Southward Transfers to Fotheringhay</text>`
  );

  // Map Area
  parts.push(`  <g clip-path="url(#map-clip)">`);
  parts.push(`    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dceaf7" />`);
  parts.push(`    <path d="${gratD}" fill="none" stroke="#b9d0e6" stroke-width="0.7" stroke-dasharray="2,3" />`);

  // Base 1:10m Landmass
  parts.push(`    <path d="${landD}" fill="#f6f1e4" stroke="#475569" stroke-width="1.15" stroke-linejoin="round" />`);

  // Land-clipped Religious Heartland Zones
  parts.push(`    ${renderZone(proj, 'land-clip', NORTHERN_CATHOLIC_HEARTLAND, '#fecdd3', '0.50', '#be123c', '1.4', '5,3')}`);
  parts.push(`    ${renderZone(proj, 'land-clip', PROTESTANT_SOUTH_EAST, 'url(#protestant-hatch)', '0.95', '#1d4ed8', '1.4', '5,3')}`);

  // Anglo-Scottish Frontier & Welsh Marches Border
  parts.push(`    <g clip-path="url(#land-clip)">`);
  parts.push(`      ${renderLine(proj, ANGLO_SCOTTISH_BORDER, '#991b1b', 2.2, '5,3')}`);
  parts.push(`      ${renderLine(proj, WELSH_MARCH_BORDER, '#64748b', 1.4, '3,3')}`);
  parts.push(`    </g>`);

  // Graticule border ticks
  parts.push(`    <g class="grat-lbl">`);
  for (const lon of [-6, -4, -2, 0, 2]) {
    const x = findXAtTopEdge(proj, lon, MAP_TOP + 12, 49, 57);
    const lbl = lon === 0 ? '0°' : lon < 0 ? `${Math.abs(lon)}°W` : `${lon}°E`;
    if (x > 46 && x < W - 46) {
      parts.push(`      <text data-check-box="1" x="${x}" y="${MAP_TOP + 13}" text-anchor="middle">${lbl}</text>`);
    }
  }
  for (const lat of [50, 51, 52, 53, 54, 55, 56]) {
    const y = findYAtLeftEdge(proj, lat, 18, -10, 4);
    if (y > MAP_TOP + 22 && y < MAP_BOT - 18) {
      parts.push(`      <text data-check-box="1" x="8" y="${y + 3}" text-anchor="start">${lat}°N</text>`);
    }
  }
  parts.push(`    </g>`);

  // Compass Rose (clean vector top-right over North Sea)
  parts.push(`    <g transform="translate(${W - 58}, ${MAP_TOP + 52})">
      <circle cx="0" cy="0" r="22" fill="rgba(255,255,255,0.86)" stroke="#94a3b8" stroke-width="1" />
      <polygon points="0,-16 4,-3 0,-6 -4,-3" fill="#0f172a" />
      <polygon points="0,16 4,3 0,6 -4,3" fill="#94a3b8" />
      <line x1="-13" y1="0" x2="13" y2="0" stroke="#64748b" stroke-width="1" />
      <text x="0" y="-18.5" text-anchor="middle" style="font:800 9px 'Segoe UI',sans-serif;fill:#0f172a">N</text>
    </g>`);

  // Sea & Polity Context Labels
  const contextLabels = [
    { lon: 2.05, lat: 53.05, text: 'NORTH SEA', cls: 'sea-lbl', angle: 0 },
    { lon: -5.15, lat: 53.40, text: 'IRISH SEA', cls: 'sea-lbl-sm', angle: 0 },
    { lon: -2.45, lat: 49.98, text: 'ENGLISH CHANNEL', cls: 'sea-lbl', angle: 0 },
    { lon: -4.15, lat: 55.82, text: 'KINGDOM OF SCOTLAND', cls: 'polity-lbl', angle: 0 },
    { lon: -3.72, lat: 52.32, text: 'WALES', cls: 'polity-lbl', angle: 0 },
    { lon: -6.50, lat: 53.15, text: 'IRELAND', cls: 'polity-lbl', angle: 0 },
  ];
  for (const cl of contextLabels) {
    const [cx, cy] = pt(cl.lon, cl.lat);
    parts.push(`    <text data-check-box="1" x="${cx}" y="${cy}" text-anchor="middle" class="${cl.cls}">${esc(cl.text)}</text>`);
  }

  // Regional Zone Callouts (anchored cleanly into open sea margins)
  {
    const [nx0, ny0] = pt(-1.60, 55.02);
    const [nx1, ny1] = pt(-0.25, 55.74);
    parts.push(`    <line x1="${nx0}" y1="${ny0}" x2="${nx1}" y2="${ny1}" stroke="#be123c" stroke-width="1.15" stroke-dasharray="3,2" />`);
    parts.push(`    <text data-check-box="1" x="${nx1 + 6}" y="${ny1 - 2}" text-anchor="start" class="zone-title-n"><tspan x="${nx1 + 6}" dy="0">NORTHERN CATHOLIC STRONGHOLDS</tspan><tspan x="${nx1 + 6}" dy="11.5" class="zone-sub-n">Remote from London • Earls’ 1569 Rising</tspan></text>`);

    const [sx0, sy0] = pt(1.10, 51.90);
    const [sx1, sy1] = pt(1.75, 51.92);
    parts.push(`    <line x1="${sx0}" y1="${sy0}" x2="${sx1}" y2="${sy1}" stroke="#1d4ed8" stroke-width="1.15" stroke-dasharray="3,2" />`);
    parts.push(`    <text data-check-box="1" x="${sx1 + 6}" y="${sy1 - 2}" text-anchor="start" class="zone-title-s"><tspan x="${sx1 + 6}" dy="0">PROTESTANT SOUTH-EAST</tspan><tspan x="${sx1 + 6}" dy="11.5" class="zone-sub-s">Crown Authority • Trade &amp; Printing Hubs</tspan></text>`);
  }

  // Anglo-Scottish Frontier Label (cleanly west of border line)
  {
    const [fx, fy] = pt(-2.58, 55.34);
    parts.push(`    <text data-check-box="1" x="${fx}" y="${fy}" text-anchor="end" class="frontier-lbl">ANGLO-SCOTTISH BORDER</text>`);
  }

  // Captivity Trail Paths (underneath markers)
  for (const seg of CAPTIVITY_SEGMENTS) {
    parts.push(`    ${renderLine(proj, seg, '#ffffff', 3.6)}`);
    parts.push(`    ${renderLine(proj, seg, '#6b21a8', 2.0, '5,3', 'arrow-purple')}`);
  }

  // Northern Rebellion Non-Captivity Markers (1569) & Crown Ports/London
  const plainMarkers = [
    {
      lon: -1.576,
      lat: 54.775,
      color: '#be123c',
      to: [-0.05, 54.82],
      anchor: 'start',
      title: 'Durham (Nov 1569 Rising)',
      sub: 'Cathedral Mass held by Northern Earls',
    },
    {
      lon: -1.390,
      lat: 54.178,
      color: '#be123c',
      to: [-0.05, 54.34],
      anchor: 'start',
      title: 'Topcliffe (1569)',
      sub: 'Earl of Northumberland’s stronghold',
    },
    {
      lon: -1.080,
      lat: 53.960,
      color: '#be123c',
      to: [0.05, 53.88],
      anchor: 'start',
      title: 'York',
      sub: 'Council of the North base',
    },
    {
      lon: -0.128,
      lat: 51.507,
      color: '#0f172a',
      dx: -10,
      dy: -10,
      anchor: 'end',
      title: 'LONDON',
      sub: 'Royal Court & Parliament',
    },
    {
      lon: 1.313,
      lat: 51.128,
      color: '#1e3a8a',
      dx: 10,
      dy: 6,
      anchor: 'start',
      title: 'Dover',
      sub: 'Channel port',
    },
    {
      lon: -1.088,
      lat: 50.819,
      color: '#1e3a8a',
      dx: 0,
      dy: 16,
      anchor: 'middle',
      title: 'Portsmouth',
      sub: 'Naval port',
    },
    {
      lon: -4.142,
      lat: 50.375,
      color: '#1e3a8a',
      dx: 10,
      dy: 14,
      anchor: 'start',
      title: 'Plymouth',
      sub: 'Western port',
    },
  ];

  for (const pm of plainMarkers) {
    const [mx, my] = pt(pm.lon, pm.lat);
    if (pm.to) {
      const [tx, ty] = pt(...pm.to);
      parts.push(`    <line x1="${mx}" y1="${my}" x2="${tx}" y2="${ty}" stroke="${pm.color}" stroke-width="1.15" stroke-dasharray="3,2" />`);
      parts.push(`    <rect x="${mx - 4.2}" y="${my - 4.2}" width="8.4" height="8.4" transform="rotate(45 ${mx} ${my})" fill="${pm.color}" stroke="#ffffff" stroke-width="1.3" />`);
      const textX = tx + 6;
      parts.push(`    <text data-check-box="1" x="${textX}" y="${ty - 1}" text-anchor="start" class="site-rebel"><tspan x="${textX}" dy="0">${esc(pm.title)}</tspan>${pm.sub ? `<tspan x="${textX}" dy="10.2" class="site-sub">${esc(pm.sub)}</tspan>` : ''}</text>`);
    } else {
      parts.push(`    <circle cx="${mx}" cy="${my}" r="4.2" fill="${pm.color}" stroke="#ffffff" stroke-width="1.4" />`);
      const tx = mx + pm.dx;
      const ty = my + pm.dy;
      parts.push(`    <text data-check-box="1" x="${tx}" y="${ty}" text-anchor="${pm.anchor}" class="site-bold"><tspan x="${tx}" dy="0">${esc(pm.title)}</tspan>${pm.sub ? `<tspan x="${tx}" dy="10.2" class="site-sub">${esc(pm.sub)}</tspan>` : ''}</text>`);
    }
  }

  // Numbered Mary, Queen of Scots Captivity Trail (1-5)
  const marySteps = [
    {
      num: '1',
      lon: -2.938,
      lat: 54.897,
      to: [-0.05, 55.28],
      anchor: 'start',
      title: '1. Carlisle Castle (May 1568)',
      sub: 'Flees Scotland • Near border rebels',
    },
    {
      num: '2',
      lon: -1.950,
      lat: 54.322,
      to: [-3.55, 53.84],
      anchor: 'end',
      title: '2. Bolton Castle (1568–69)',
      sub: 'Yorkshire custody under Scrope',
    },
    {
      num: '3',
      lon: -1.440,
      lat: 53.374,
      to: [0.45, 53.40],
      anchor: 'start',
      title: '3. Sheffield Manor (1570–84)',
      sub: 'Fourteen-year inland captivity',
    },
    {
      num: '4',
      lon: -1.978,
      lat: 52.847,
      to: [-5.50, 51.30],
      anchor: 'end',
      title: '4. Tutbury (1569) & Chartley (1585–86)',
      sub: 'Midlands isolation • Babington plot trap',
    },
    {
      num: '5',
      lon: -0.440,
      lat: 52.523,
      to: [1.72, 52.62],
      anchor: 'start',
      title: '5. Fotheringhay Castle (Feb 1587)',
      sub: 'Executed far from northern rebels',
    },
  ];

  // Tutbury small secondary dot connecting step 4 accurately
  {
    const [tux, tuy] = pt(-1.686, 52.860);
    parts.push(`    <circle cx="${tux}" cy="${tuy}" r="3.6" fill="#6b21a8" stroke="#ffffff" stroke-width="1.2" />`);
  }

  for (const ms of marySteps) {
    const [mx, my] = pt(ms.lon, ms.lat);
    const [tx, ty] = pt(...ms.to);
    parts.push(`    <line x1="${mx}" y1="${my}" x2="${tx}" y2="${ty}" stroke="#6b21a8" stroke-width="1.15" stroke-dasharray="3,2" />`);
    parts.push(`    <circle cx="${mx}" cy="${my}" r="7.4" fill="#6b21a8" stroke="#ffffff" stroke-width="1.6" />`);
    parts.push(`    <text x="${mx}" y="${my + 3.1}" text-anchor="middle" class="step-num">${ms.num}</text>`);
    const textX = ms.anchor === 'start' ? tx + 6 : tx - 6;
    parts.push(`    <text data-check-box="1" x="${textX}" y="${ty - 1}" text-anchor="${ms.anchor}" class="site-mary"><tspan x="${textX}" dy="0">${esc(ms.title)}</tspan><tspan x="${textX}" dy="10.2" class="site-sub">${esc(ms.sub)}</tspan></text>`);
  }

  // Scale Bar (100 km) bottom-left over sea
  {
    const [s0x] = pt(-6.5, 50.3);
    const [s100x] = pt(-5.08, 50.3);
    const barW = Math.round(Math.abs(s100x - s0x));
    const bx = 26;
    const by = MAP_BOT - 18;
    parts.push(`    <rect x="${bx - 8}" y="${by - 20}" width="${barW + 16}" height="28" rx="4" fill="rgba(255,255,255,0.88)" stroke="#94a3b8" stroke-width="0.9" />`);
    parts.push(`    <line x1="${bx}" y1="${by}" x2="${bx + barW}" y2="${by}" stroke="#0f172a" stroke-width="2.2" />`);
    parts.push(`    <line x1="${bx}" y1="${by - 3.5}" x2="${bx}" y2="${by + 3.5}" stroke="#0f172a" stroke-width="1.6" />`);
    parts.push(`    <line x1="${bx + barW}" y1="${by - 3.5}" x2="${bx + barW}" y2="${by + 3.5}" stroke="#0f172a" stroke-width="1.6" />`);
    parts.push(`    <text data-check-box="1" x="${bx + barW / 2}" y="${by - 6}" text-anchor="middle" class="scale-txt">100 km</text>`);
  }

  parts.push(`  </g>`);

  // Footer Legend Strip
  parts.push(`  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />`);
  parts.push(`
  <g transform="translate(20, ${MAP_BOT + 18})">
    <rect x="0" y="0" width="18" height="14" rx="2" fill="#fecdd3" stroke="#be123c" stroke-width="1.3" />
    <text data-check-box="1" x="26" y="11" class="leg-title">Northern Catholic Heartlands</text>
    <text data-check-box="1" x="26" y="25" class="leg-sub">1569 Rising of the Northern Earls</text>
  </g>
  <g transform="translate(295, ${MAP_BOT + 18})">
    <rect x="0" y="0" width="18" height="14" rx="2" fill="url(#protestant-hatch)" stroke="#1d4ed8" stroke-width="1.3" />
    <text data-check-box="1" x="26" y="11" class="leg-title">Protestant South-East</text>
    <text data-check-box="1" x="26" y="25" class="leg-sub">London &amp; Channel security base</text>
  </g>
  <g transform="translate(550, ${MAP_BOT + 18})">
    <circle cx="9" cy="7" r="6.5" fill="#6b21a8" stroke="#ffffff" stroke-width="1.4" />
    <text data-check-box="1" x="26" y="11" class="leg-title">Mary’s Captivity Trail (1–5)</text>
    <text data-check-box="1" x="26" y="25" class="leg-sub">1568 Carlisle → 1587 Fotheringhay</text>
  </g>
  <g transform="translate(820, ${MAP_BOT + 18})">
    <rect x="4" y="2" width="10" height="10" transform="rotate(45 9 7)" fill="#be123c" stroke="#ffffff" stroke-width="1.2" />
    <text data-check-box="1" x="26" y="11" class="leg-title">1569 Rebel Centres &amp; Border</text>
    <text data-check-box="1" x="26" y="25" class="leg-sub">Durham, Topcliffe, York &amp; Frontier</text>
  </g>`);

  parts.push(`</svg>`);

  fs.writeFileSync(SVG_PATH, parts.join('\n') + '\n', 'utf8');
  console.log('Wrote SVG:', SVG_PATH);
  await verifyAndScreenshotSvg(SVG_PATH, PNG_PATH, W);
  console.log('Verified 0 overlaps/0 clips and rendered PNG:', PNG_PATH);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
