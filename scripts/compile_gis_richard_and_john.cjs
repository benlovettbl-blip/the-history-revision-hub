/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 2 Option B2 (1HI0/B2): The reigns of King Richard I and King John, 1189–1216
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m
 * seamless land vectors (`world-atlas/land-10m.json`), verified via Headless
 * Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/richard_and_john/atlas/rj_atlas_era_1_angevin_england_1189_1216.svg
 *  - public/images/richard_and_john/atlas/rj_atlas_era_2_crusade_normandy_1189_1204.svg
 *  - public/images/richard_and_john/atlas/rj_atlas_era_3_interdict_barons_war_1205_16.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');
const { smoothClosedRing, smoothOpenLine, loadRivers10m } = require('./lib/era_atlas_kit.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;
const RIVERS_10M = loadRivers10m();

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'richard_and_john', 'atlas');
const RENDERS_DIR =
  process.env.RJ_GIS_RENDER_DIR ||
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\d89c1a44-38c2-4785-ba26-c6655f38c2fb\\scratch\\gis_renders_richard_and_john';

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const landTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'land-10m.json'), 'utf8'),
);
const land10m = rewindForD3(topojson.feature(landTopo10m, landTopo10m.objects.land));

const W = 1400;
const H = 840;
const MAP_TOP = 64;
const FOOTER_H = 68;
const MAP_BOT = H - FOOTER_H;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeProjection(lonMin, latMin, lonMax, latMax, centerLon = 0, parallels = [46, 54]) {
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
  return d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .fitExtent(
      [
        [30, MAP_TOP + 16],
        [W - 30, MAP_BOT - 16],
      ],
      focusBox,
    )
    .clipExtent([
      [-10, MAP_TOP - 10],
      [W + 10, MAP_BOT + 10],
    ]);
}

function renderPolyLine(proj, coords, color, width = 2.8, dash = '', markerEnd = '') {
  const pathGen = d3Geo.geoPath(proj);
  const smoothed = coords.length >= 3 ? smoothOpenLine(coords, 1) : coords;
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: smoothed }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderNeRivers(proj, maxScaleRank = 8, color = '#5280a3', width = 1.2) {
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

const ANGLO_SCOTTISH_BORDER = [
  [-3.25, 54.98],
  [-2.85, 55.18],
  [-2.45, 55.38],
  [-2.18, 55.62],
  [-1.98, 55.77],
];

const RIVERS = [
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
    name: 'Seine',
    coords: [
      [3.5, 48.5],
      [2.35, 48.86],
      [1.4, 49.24],
      [1.09, 49.44],
      [0.12, 49.49],
    ],
  },
  {
    name: 'Loire',
    coords: [
      [3.1, 47.0],
      [1.9, 47.9],
      [0.69, 47.39],
      [-0.55, 47.47],
      [-2.15, 47.27],
    ],
  },
  {
    name: 'Rhine',
    coords: [
      [7.6, 47.56],
      [8.25, 50.0],
      [6.96, 50.94],
      [6.14, 51.79],
      [4.1, 51.98],
    ],
  },
  {
    name: 'Danube',
    coords: [
      [11.5, 48.8],
      [15.52, 48.39],
      [16.37, 48.21],
      [19.04, 47.5],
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
  const riversSvg = renderNeRivers(proj, mapId === 'rj2' ? 6 : 8, '#5280a3', 1.2);

  return {
    frameClipId,
    landClipId,
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 21px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.5px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #334155; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.5px; }
      .reg-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #7c2d12; letter-spacing: 1px; paint-order: stroke fill; stroke: rgba(255,255,255,0.95); stroke-width: 3.4px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .abbey-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 800; fill: #581c87; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.4px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.2px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.1px; font-weight: 700; fill: #1e293b; }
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

  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#${frameClipId})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.9" stroke-dasharray="3,4"/>
    <path d="${landPathD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>
    ${riversSvg}
    <g clip-path="url(#${landClipId})">
      ${renderPolyLine(proj, ANGLO_SCOTTISH_BORDER, '#475569', 2.0, '5,3')}
    </g>`,
    closeSvg: `
    ${legendHtml}
  </g>

  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 266}" y="16" width="240" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="${W - 146}" y="36" text-anchor="middle" class="hdr-pill">${esc(pillText)}</text>

  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="136" height="24" rx="4" fill="#fbbf24"/>
  <text x="92" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">GCSE OPTION B2</text>
  <text x="176" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="176" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`,
  };
}

function renderCityDot(proj, lon, lat, label, dx = 8, dy = 4, anchor = 'start', r = 4.2, fill = '#0f172a', cls = 'city-lbl') {
  const [x, y] = proj([lon, lat]);
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="${cls}" data-check-box="1">${esc(label)}</text>`;
}

function renderSquareMarker(proj, lon, lat, label, dx = 9, dy = 4, anchor = 'start', fill = '#7e22ce', cls = 'abbey-lbl') {
  const [x, y] = proj([lon, lat]);
  return `
    <rect x="${(x - 4.5).toFixed(1)}" y="${(y - 4.5).toFixed(1)}" width="9" height="9" rx="1.5" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="${cls}" data-check-box="1">${esc(label)}</text>`;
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

// ============================================================================
// MAP 1: ANGEVIN ENGLAND, CROWN FINANCES & 1189–90 POGROMS (1189–1216)
// ============================================================================
function buildMap1() {
  const mapId = 'rj1';
  const proj = makeProjection(-5.9, 48.4, 3.0, 55.6, -1.5, [49, 55]);

  const englandZone = [
    [-5.7, 50.0], [-5.2, 51.4], [-3.2, 51.6], [-2.9, 53.2], [-3.4, 54.9],
    [-2.0, 55.7], [1.75, 52.8], [1.4, 51.3], [-1.3, 50.7], [-5.7, 50.0],
  ];
  const normandyZone = [
    [-1.95, 49.7], [-1.75, 48.5], [1.55, 48.6], [1.65, 49.9], [-1.95, 49.7],
  ];

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'KEY TOPIC 1 • LIFE & GOVERNMENT IN ENGLAND',
    title: 'Angevin England: Royal Government, Towns & the 1189–90 Pogroms',
    pillText: 'ERA 1 • 1189–1216',
    footerLeft: 'KT1 Reference Atlas — Feudal Kingdom, Treasury, Towns & Jewish Communities',
    footerSub: 'Shows Westminster & Winchester royal administration alongside 1189–90 anti-Jewish pogrom towns and Continental Angevin links.',
    legendHtml: `
      <g data-check-box="1">
        <rect x="28" y="84" width="322" height="122" rx="8" fill="#ffffff" fill-opacity="0.96" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="42" y="104" class="leg-hdr">MAP KEY • ANGEVIN ENGLAND (1189–1216)</text>
        <rect x="42" y="114" width="14" height="10" rx="2" fill="#fee2e2" stroke="#dc2626" stroke-width="1.2"/>
        <text x="64" y="123" class="leg-item">Duchy of Normandy (Angevin Cross-Channel Realm)</text>
        <circle cx="49" cy="141" r="4.5" fill="#0f172a" stroke="#fff" stroke-width="1.2"/>
        <text x="64" y="145" class="leg-item">Royal Capitals &amp; Exchequer Seats</text>
        <rect x="44" y="157" width="9" height="9" rx="1.5" fill="#7e22ce" stroke="#fff" stroke-width="1.2"/>
        <text x="64" y="165" class="leg-item">Major Jewish Communities &amp; 1189–90 Pogrom Sites</text>
        <line x1="42" y1="184" x2="58" y2="184" stroke="#b45309" stroke-width="2.6" stroke-dasharray="5,3"/>
        <text x="64" y="188" class="leg-item">Cross-Channel Tax, Wool &amp; Royal Writs Corridor</text>
      </g>`,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, englandZone, 'rgba(254,243,199,0.45)', '#d97706', 1.2),
    renderLandClippedZone(proj, base.landClipId, normandyZone, 'rgba(254,226,226,0.62)', '#b91c1c', 1.8),
  ].join('');

  const routesSvg = [
    renderPolyLine(proj, [[-0.12, 51.5], [-1.31, 51.06], [-1.4, 50.9], [1.09, 49.44]], '#b45309', 2.4, '6,3', `arr_amber_${mapId}`),
  ].join('');

  const [scX, scY] = proj([-4.1, 52.3]);
  const [enX, enY] = proj([-3.8, 56.1]);
  const [chX, chY] = proj([-3.2, 50.0]);
  const [nsX, nsY] = proj([1.9, 54.4]);
  const [nrX, nrY] = proj([-0.6, 49.05]);

  const labelsSvg = [
    `<text x="${scX.toFixed(1)}" y="${scY.toFixed(1)}" text-anchor="middle" class="pol-lbl">WALES</text>`,
    `<text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" class="sea-lbl">ENGLISH CHANNEL</text>`,
    `<text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl">NORTH SEA</text>`,
    `<text x="${nrX.toFixed(1)}" y="${nrY.toFixed(1)}" text-anchor="middle" class="reg-lbl">DUCHY OF NORMANDY</text>`,
    `<text x="${enX.toFixed(1)}" y="${enY.toFixed(1)}" text-anchor="middle" class="pol-lbl">SCOTLAND</text>`,

    renderCityDot(proj, -0.12, 51.5, 'Westminster & London', -12, 16, 'end'),
    renderCityDot(proj, -1.31, 51.06, 'Winchester (Treasury)', -12, 6, 'end'),
    renderCityDot(proj, -2.58, 51.45, 'Bristol (Port)', -10, 4, 'end'),
    renderCityDot(proj, -1.25, 51.75, 'Oxford', -10, -4, 'end'),
    renderCityDot(proj, 1.09, 49.44, 'Rouen', -10, 5, 'end'),
    renderCityDot(proj, 1.31, 51.12, 'Dover Castle', 10, 5, 'start'),
    renderCityDot(proj, -1.08, 53.96, 'York (Clifford’s Tower)', -12, -5, 'end'),
    renderCityDot(proj, 1.29, 52.63, 'Norwich', 10, 4, 'start'),
    renderCityDot(proj, 0.4, 52.75, 'King’s Lynn', 10, -4, 'start'),
    renderCityDot(proj, -0.48, 52.65, 'Stamford', -10, -4, 'end'),
    renderSquareMarker(proj, -0.54, 53.23, 'Lincoln (Aaron’s Jewry)', 10, -4, 'start'),
    renderSquareMarker(proj, 0.71, 52.24, 'Bury St Edmunds (1190)', 10, 8, 'start'),
  ].join('');

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: -1.08,
      lat: 53.96,
      boxX: 905,
      boxY: 104,
      boxW: 462,
      color: '#6d28d9',
      title: '1. York Massacre — Clifford’s Tower (March 1190)',
      sub: 'Mob led by indebted barons traps 150 Jews in royal keep; victims die inside',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 0.71,
      lat: 52.24,
      boxX: 905,
      boxY: 224,
      boxW: 462,
      color: '#b91c1c',
      title: '2. Coronation Riot & Eastern Pogroms (1189–90)',
      sub: 'Violence erupts at Richard’s London coronation and spreads to Lynn, Stamford & Bury',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: -1.31,
      lat: 51.06,
      boxX: 34,
      boxY: 572,
      boxW: 475,
      color: '#b45309',
      title: '3. Hubert Walter & Absent vs Present Rule (1189–1216)',
      sub: 'Justiciars govern during Richard’s 9-yr absence; John travels ceaselessly from 1199',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: -0.12,
      lat: 51.5,
      boxX: 905,
      boxY: 520,
      boxW: 462,
      color: '#1d4ed8',
      title: '4. Exchequer of the Jews & 1207 Thirteenth Tax',
      sub: 'Pipe Rolls track scutage, feudal incidents, tally sticks & moveables taxation',
    }),
  ].join('');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

// ============================================================================
// MAP 2: THIRD CRUSADE, RANSOM & LOSS OF NORMANDY (1189–1204)
// ============================================================================
function buildMap2() {
  const mapId = 'rj2';
  const proj = makeProjection(-3.5, 30.2, 37.0, 52.5, 16.5, [34, 48]);

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'KEY TOPIC 2 • OVERSEAS INVOLVEMENTS',
    title: 'The Third Crusade, Richard’s Ransom & the Fall of Normandy (1189–1204)',
    pillText: 'ERA 2 • 1189–1204',
    footerLeft: 'KT2 Reference Atlas — Crusade Logistics, Imperial Captivity & Chateau Gaillard',
    footerSub: 'Maps Richard I’s Mediterranean fleet to Acre & Arsuf (1190–92), Austrian ransom captivity (1192–94), and Philip II’s conquest of Normandy (1204).',
    legendHtml: `
      <g data-check-box="1">
        <rect x="28" y="638" width="352" height="114" rx="8" fill="#ffffff" fill-opacity="0.96" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="42" y="658" class="leg-hdr">MAP KEY • CRUSADE &amp; NORMANDY (1189–1204)</text>
        <line x1="42" y1="676" x2="62" y2="676" stroke="#b91c1c" stroke-width="3"/>
        <text x="70" y="680" class="leg-item">Richard I’s Third Crusade Maritime Route (1190–92)</text>
        <line x1="42" y1="699" x2="62" y2="699" stroke="#6d28d9" stroke-width="2.8" stroke-dasharray="5,3"/>
        <text x="70" y="703" class="leg-item">1192–94 Overland Shipwreck, Capture &amp; Ransom Path</text>
        <circle cx="52" cy="723" r="5" fill="#1d4ed8" stroke="#fff" stroke-width="1.4"/>
        <text x="70" y="727" class="leg-item">Normandy Frontier &amp; Chateau Gaillard Defence</text>
      </g>`,
  });

  const zonesSvg = '';
  const crusadeRoute = [
    [3.74, 47.46],
    [5.37, 43.3],
    [15.55, 38.19],
    [33.04, 34.67],
    [35.07, 32.92],
    [34.97, 32.2],
    [34.75, 32.05],
  ];
  const ransomRoute = [
    [35.07, 32.92],
    [22.5, 37.5],
    [13.77, 45.65],
    [16.37, 48.21],
    [7.98, 49.2],
    [1.34, 51.27],
  ];
  const routesSvg = [
    renderPolyLine(proj, crusadeRoute, '#b91c1c', 2.8, '', `arr_red_${mapId}`),
    renderPolyLine(proj, ransomRoute, '#6d28d9', 2.4, '6,3', `arr_purple_${mapId}`),
  ].join('');

  const [mdX, mdY] = proj([17.5, 35.0]);
  const [frX, frY] = proj([2.5, 46.2]);
  const [geX, geY] = proj([10.5, 50.8]);

  const labelsSvg = [
    `<text x="${mdX.toFixed(1)}" y="${mdY.toFixed(1)}" text-anchor="middle" class="sea-lbl">MEDITERRANEAN SEA</text>`,
    `<text x="${frX.toFixed(1)}" y="${frY.toFixed(1)}" text-anchor="middle" class="pol-lbl">FRANCE</text>`,
    `<text x="${geX.toFixed(1)}" y="${geY.toFixed(1)}" text-anchor="middle" class="pol-lbl">HOLY ROMAN EMPIRE</text>`,

    renderCityDot(proj, 1.4, 49.24, 'Chateau Gaillard', 12, -14, 'start', 4.5, '#1d4ed8'),
    renderCityDot(proj, 3.74, 47.46, 'Vézelay', -12, 16, 'end'),
    renderCityDot(proj, 5.37, 43.3, 'Marseille', -12, 8, 'end'),
    renderCityDot(proj, 15.55, 38.19, 'Messina', 14, 16, 'start'),
    renderCityDot(proj, 33.04, 34.67, 'Cyprus', -12, 6, 'end'),
    renderCityDot(proj, 35.07, 32.92, 'Acre (1191)', -12, -6, 'end'),
    renderCityDot(proj, 35.21, 31.77, 'Jerusalem', 10, 12, 'start', 4.8, '#b91c1c'),
    renderCityDot(proj, 16.37, 48.21, 'Vienna / Dürnstein', 12, -6, 'start'),
    renderCityDot(proj, 7.98, 49.2, 'Trifels', 14, -14, 'start'),
    renderCityDot(proj, 12.49, 41.9, 'Rome', -12, 4, 'end'),
  ].join('');

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: 1.4,
      lat: 49.24,
      boxX: 34,
      boxY: 88,
      boxW: 410,
      color: '#1d4ed8',
      title: '1. Chateau Gaillard & Loss of Normandy (1204)',
      sub: 'Built by Richard for £12,000; fell to Philip II under John in 1204',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 15.55,
      lat: 38.19,
      boxX: 34,
      boxY: 540,
      boxW: 425,
      color: '#b45309',
      title: '2. Quarrel with Philip II at Messina & Acre (1190–91)',
      sub: 'Marriage dispute & rivalry over Acre spoil drove Philip II home to plot',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 34.97,
      lat: 32.2,
      boxX: 895,
      boxY: 448,
      boxW: 472,
      color: '#b91c1c',
      title: '3. Arsuf (1191), Jaffa & Uncaptured Jerusalem (1192)',
      sub: 'Richard defeated Saladin at Arsuf yet turned back twice from Jerusalem',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: 7.98,
      lat: 49.2,
      boxX: 895,
      boxY: 102,
      boxW: 472,
      color: '#6d28d9',
      title: '4. Capture in Austria & 150,000-Mark Ransom (1192–94)',
      sub: 'Leopold V seized Richard; Henry VI demanded crushing tax burden on England',
    }),
  ].join('');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

// ============================================================================
// MAP 3: INTERDICT, RUNNYMEDE & FIRST BARONS’ WAR (1205–16)
// ============================================================================
function buildMap3() {
  const mapId = 'rj3';
  const proj = makeProjection(-4.8, 49.0, 4.4, 55.2, -0.3, [50, 54]);

  const rebelZone = [
    [-1.4, 53.6], [0.5, 53.2], [1.6, 52.3], [0.8, 51.3], [-0.4, 51.3], [-1.3, 52.4], [-1.4, 53.6],
  ];

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'KEY TOPIC 3 • KING JOHN’S DOWNFALL',
    title: 'Papal Interdict, Runnymede & the First Barons’ War (1205–16)',
    pillText: 'ERA 3 • 1205–16',
    footerLeft: 'KT3 Reference Atlas — From Bouvines & Magna Carta to William Marshal’s 1216 Defence',
    footerSub: 'Tracks Bouvines (1214), Northampton–London rebellion (1215), Runnymede, Rochester siege, Prince Louis’s landing & Henry III’s accession.',
    legendHtml: `
      <g data-check-box="1">
        <rect x="28" y="84" width="322" height="114" rx="8" fill="#ffffff" fill-opacity="0.96" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="42" y="104" class="leg-hdr">MAP KEY • DOWNFALL &amp; BARONS’ WAR (1205–16)</text>
        <rect x="42" y="114" width="14" height="10" rx="2" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.2"/>
        <text x="64" y="123" class="leg-item">Eastern Baronial Heartland &amp; London Alliance (1215–16)</text>
        <line x1="42" y1="145" x2="62" y2="145" stroke="#b91c1c" stroke-width="2.6" stroke-dasharray="5,3"/>
        <text x="70" y="149" class="leg-item">1215 Rebel March (Northampton → Bedford → London)</text>
        <line x1="42" y1="168" x2="62" y2="168" stroke="#1d4ed8" stroke-width="2.8"/>
        <text x="70" y="172" class="leg-item">Prince Louis’s May 1216 French Invasion Route</text>
      </g>`,
  });

  const zonesSvg = renderLandClippedZone(proj, base.landClipId, rebelZone, 'rgba(254,226,226,0.52)', '#b91c1c', 1.5, '4,3');

  const rebelMarch = [
    [-0.9, 52.24],
    [-0.47, 52.14],
    [-0.12, 51.51],
  ];
  const louisRoute = [
    [1.85, 50.95],
    [1.38, 51.35],
    [0.5, 51.39],
    [-0.12, 51.51],
  ];
  const routesSvg = [
    renderPolyLine(proj, rebelMarch, '#b91c1c', 2.8, '5,3', `arr_red_${mapId}`),
    renderPolyLine(proj, louisRoute, '#1d4ed8', 2.8, '', `arr_blue_${mapId}`),
  ].join('');

  const [ecX, ecY] = proj([-1.8, 49.9]);
  const [nsX, nsY] = proj([2.2, 53.9]);

  const labelsSvg = [
    `<text x="${ecX.toFixed(1)}" y="${ecY.toFixed(1)}" text-anchor="middle" class="sea-lbl">ENGLISH CHANNEL</text>`,
    `<text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl">NORTH SEA</text>`,

    renderCityDot(proj, 1.08, 51.28, 'Canterbury', 12, -10, 'start'),
    renderCityDot(proj, 1.31, 51.12, 'Dover (1213 Homage)', 12, 12, 'start'),
    renderCityDot(proj, -0.54, 51.44, 'Runnymede (June 1215)', -18, 6, 'end', 4.8, '#6d28d9'),
    renderCityDot(proj, -0.12, 51.51, 'London', -12, -10, 'end'),
    renderCityDot(proj, 0.5, 51.39, 'Rochester Castle', 0, 28, 'middle'),
    renderCityDot(proj, -0.9, 52.24, 'Northampton', -10, -5, 'end'),
    renderCityDot(proj, -0.54, 53.23, 'Lincoln', -10, -4, 'end'),
    renderCityDot(proj, -0.81, 53.08, 'Newark (Oct 1216)', 10, -4, 'start'),
    renderCityDot(proj, -2.24, 51.86, 'Gloucester (Henry III)', -10, 5, 'end'),
    renderCityDot(proj, 3.22, 50.58, 'Bouvines (1214)', 12, 5, 'start', 4.6, '#b45309'),
  ].join('');

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: 3.22,
      lat: 50.58,
      boxX: 905,
      boxY: 110,
      boxW: 462,
      color: '#b45309',
      title: '1. Defeat at Bouvines & 1215 Baronial Revolt',
      sub: '1214 failure breaks John’s finances; rebels march via Northampton into London',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: -0.54,
      lat: 51.44,
      boxX: 34,
      boxY: 586,
      boxW: 478,
      color: '#6d28d9',
      title: '2. Runnymede (June 1215) & Papal Annulment',
      sub: 'Magna Carta seals liberty clauses; Pope Innocent III annuls it within weeks',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 0.5,
      lat: 51.39,
      boxX: 905,
      boxY: 224,
      boxW: 462,
      color: '#b91c1c',
      title: '3. Siege of Rochester (1215) & Prince Louis (1216)',
      sub: 'John undermines Rochester keep, then French Prince Louis lands & takes London',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: -2.24,
      lat: 51.86,
      boxX: 34,
      boxY: 222,
      boxW: 425,
      color: '#1d4ed8',
      title: '4. John’s Death & William Marshal Protectorate',
      sub: 'John dies at Newark Oct 1216; Marshal crowns 9-yr-old Henry III at Gloucester',
    }),
  ].join('');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

async function main() {
  const specs = [
    { file: 'rj_atlas_era_1_angevin_england_1189_1216.svg', build: buildMap1 },
    { file: 'rj_atlas_era_2_crusade_normandy_1189_1204.svg', build: buildMap2 },
    { file: 'rj_atlas_era_3_interdict_barons_war_1205_16.svg', build: buildMap3 },
  ];
  for (const sp of specs) {
    const svgPath = path.join(OUT_ATLAS_DIR, sp.file);
    const pngPath = path.join(RENDERS_DIR, sp.file.replace(/\.svg$/, '.png'));
    fs.writeFileSync(svgPath, sp.build(), 'utf8');
    await verifyAndScreenshotSvg(svgPath, pngPath, W);
    console.log(`✅ Compiled & Verified (0-Overlap / 0-Clip): ${sp.file}`);
  }
}

main().catch((err) => {
  console.error('\n❌ GIS compilation failed:', err.message);
  process.exit(1);
});
