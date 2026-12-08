/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * AQA GCSE (9–1) History Paper 1 Sec B (8145/1B/A):
 * Conflict and Tension: The First World War, 1894–1918 (`aqa_conflict_ww1`)
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m seamless land vectors,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_1_alliances_balkans_1914.svg
 *  - public/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_2_western_front_gallipoli_1914_1917.svg
 *  - public/images/aqa_conflict_ww1/atlas/aqa_conflict_ww1_era_3_1918_offensives_armistice.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_ww1', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\8225f17c-28b2-4961-9ed8-3501badd57e4\\scratch',
  'gis_renders_aqa_conflict_ww1',
);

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

function makeConicProjection(lonMin, latMin, lonMax, latMax, centerLon = 12.0, parallels = [45, 53]) {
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

function renderPolyLine(proj, coords, color, width = 2.5, dash = '', markerEnd = '') {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderLandClippedZone(proj, clipId, ringCoords, fill, stroke, width = 1.8, dash = '') {
  const closed =
    ringCoords[0][0] === ringCoords[ringCoords.length - 1][0] &&
    ringCoords[0][1] === ringCoords[ringCoords.length - 1][1]
      ? ringCoords
      : [...ringCoords, ringCoords[0]];
  const pathGen = d3Geo.geoPath(proj);
  const geom = rewindForD3({ type: 'Polygon', coordinates: [closed] });
  const d = cleanPath(pathGen(geom));
  if (!d) return '';
  return `<g clip-path="url(#${clipId})"><path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}/></g>`;
}

const MAJOR_RIVERS = [
  // Rhine
  [[8.2, 47.55], [7.6, 47.6], [7.8, 48.6], [8.45, 49.48], [8.25, 50.0], [7.59, 50.36], [6.96, 50.94], [6.77, 51.23], [6.1, 51.85], [4.1, 51.98]],
  // Marne / Seine
  [[5.3, 47.8], [4.36, 48.95], [2.88, 48.96], [2.35, 48.85], [0.1, 49.49]],
  // Danube
  [[8.5, 48.0], [10.0, 48.4], [13.45, 48.57], [16.37, 48.21], [19.04, 47.5], [20.46, 44.82], [28.8, 45.2]],
];

const GERMAN_EMPIRE_POLY = [
  [8.6, 54.9], [10.0, 54.4], [14.2, 53.9], [19.5, 54.5], [21.2, 55.8], [22.8, 54.9],
  [21.0, 53.3], [18.5, 52.3], [18.8, 50.2], [17.5, 50.0], [14.8, 50.8], [12.2, 50.2],
  [13.8, 48.7], [12.9, 47.6], [10.2, 47.4], [7.6, 47.6], [6.0, 49.4], [6.1, 50.8],
  [7.1, 52.6], [7.2, 53.5], [8.5, 53.9],
];

const AUSTRIA_HUNGARY_POLY = [
  [9.6, 47.4], [12.2, 50.2], [14.8, 50.8], [18.8, 50.2], [22.8, 49.5], [26.3, 48.4],
  [26.0, 45.5], [22.6, 44.7], [20.4, 44.8], [18.7, 43.9], [18.5, 42.3], [15.5, 44.2],
  [13.8, 45.6], [11.0, 46.0], [10.4, 46.8],
];

const FRANCE_1914_POLY = [
  [-4.6, 48.4], [2.4, 51.0], [4.1, 50.0], [6.0, 49.4], [6.9, 47.6], [6.1, 46.2],
  [7.6, 43.8], [3.1, 42.4], [-1.7, 43.4], [-1.3, 46.0], [-4.4, 48.1],
];

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, gratStep = [5, 5], includeRivers = true }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const landClipId = `land_${mapId}`;
  const graticule = d3Geo.geoGraticule().step(gratStep)();
  const gratD = cleanPath(pathGen(graticule), 0.8);
  const riversSvg = includeRivers ? MAJOR_RIVERS.map((r) => renderPolyLine(proj, r, '#60a5fa', 1.4)).join('') : '';

  return {
    frameClipId,
    landClipId,
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #334155; letter-spacing: 1.1px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.5px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.6px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.2px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 700; fill: #1e293b; }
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
  </defs>

  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#${frameClipId})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.85" stroke-dasharray="3,4"/>
    <path d="${landPathD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>
    ${riversSvg}`,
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
  <rect x="24" y="${MAP_BOT + 14}" width="144" height="24" rx="4" fill="#fbbf24"/>
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/1B/A</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`,
  };
}

function renderCityDot(proj, lon, lat, label, dx = 8, dy = 4, anchor = 'start', r = 4.0, fill = '#0f172a') {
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
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${color}" stroke-width="2.0" stroke-dasharray="4,2.5"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="${color}" stroke="#ffffff" stroke-width="2.1" data-check-box="1"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="6" fill="#ffffff" stroke="${color}" stroke-width="2"/>
      <rect x="${boxX}" y="${boxY}" width="6" height="${boxH}" rx="3" fill="${color}"/>
      <text x="${boxX + 14}" y="${boxY + 19}" class="callout-title" fill="${color}">${esc(title)}</text>
      <text x="${boxX + 14}" y="${boxY + 36}" class="callout-sub">${esc(sub)}</text>
    </g>`;
}

// ============================================================================
// MAP 1: The Alliance System, Morocco & Balkan Crises (1894–1914)
// ============================================================================
function buildMap1() {
  const mapId = 'aqaw1';
  const proj = makeConicProjection(-9.5, 34.5, 29.0, 56.8, 10.0, [42, 52]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="332" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 1 • EUROPE IN TWO CAMPS (1894–1914)</text>
      <rect x="40" y="115" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Triple Alliance (Germany, Austria-Hungary, Italy)</text>
      <rect x="40" y="135" width="17" height="11" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">Triple Entente (Britain, France, Russia)</text>
      <rect x="40" y="155" width="17" height="11" fill="#fde68a" stroke="#b45309" stroke-width="1"/>
      <text x="64" y="164" class="leg-item">Balkan Flashpoints (Bosnia &amp; Serbia)</text>
      <line x1="40" y1="186" x2="72" y2="186" stroke="#b91c1c" stroke-width="2.6" marker-end="url(#arr_red_${mapId})"/>
      <text x="80" y="190" class="leg-item">Schlieffen Plan Sweep Through Belgium (1914)</text>
      <text x="40" y="214" class="callout-sub">Germany feared encirclement between France &amp; Russia.</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/A) • PART 1: THE CAUSES OF THE FIRST WORLD WAR, 1894–1914',
    title: 'Europe Divided: The Alliance System, International Crises & the Road to War (1894–1914)',
    pillText: 'PART 1 • 1894–1914',
    footerLeft: 'Rival alliances, naval competition, and Moroccan and Balkan crises turned Sarajevo into a continent-wide war.',
    footerSub: 'Reference Map: Britain, France, Germany, Austria-Hungary, Italy, Morocco (Tangier/Agadir), Bosnia, Serbia & Belgium.',
    legendHtml,
  });

  const zonesSvg = [
    // Triple Alliance
    renderLandClippedZone(proj, base.landClipId, GERMAN_EMPIRE_POLY, '#fecaca', '#991b1b', 1.6),
    renderLandClippedZone(proj, base.landClipId, AUSTRIA_HUNGARY_POLY, '#fecaca', '#991b1b', 1.6),
    renderLandClippedZone(proj, base.landClipId, [[7.0, 45.8], [13.6, 46.2], [14.0, 41.8], [18.3, 40.0], [15.8, 37.9], [12.5, 37.8], [11.5, 42.2], [7.6, 43.8]], '#fee2e2', '#991b1b', 1.4),
    // Triple Entente (Britain, France, Western Russia)
    renderLandClippedZone(proj, base.landClipId, [[-6.0, 58.6], [1.8, 52.8], [-5.2, 50.0], [-5.8, 54.0]], '#bfdbfe', '#1d4ed8', 1.6),
    renderLandClippedZone(proj, base.landClipId, FRANCE_1914_POLY, '#bfdbfe', '#1d4ed8', 1.6),
    renderLandClippedZone(proj, base.landClipId, [[21.2, 56.8], [32.0, 56.8], [32.0, 46.2], [23.0, 49.5], [18.8, 50.5], [21.0, 53.3]], '#bfdbfe', '#1d4ed8', 1.6),
    // Balkans flashpoint (Bosnia + Serbia)
    renderLandClippedZone(proj, base.landClipId, [[16.0, 45.1], [22.4, 44.8], [22.6, 42.3], [19.0, 42.3], [16.5, 43.6]], '#fde68a', '#b45309', 1.8),
    // Schlieffen Plan sweep through Belgium
    renderPolyLine(proj, [[7.6, 50.7], [5.5, 50.6], [3.8, 50.4], [2.4, 48.9]], '#b91c1c', 2.8, '', `arr_red_${mapId}`),
  ].join('\n');

  const seaLabels = [
    { lon: 3.5, lat: 55.6, t: 'NORTH SEA' },
    { lon: 5.0, lat: 39.2, t: 'MEDITERRANEAN SEA' },
  ]
    .map((s) => {
      const [x, y] = proj([s.lon, s.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
    })
    .join('');

  const polLabels = [
    { lon: 1.8, lat: 46.5, t: 'FRANCE' },
    { lon: 11.2, lat: 51.6, t: 'GERMANY' },
    { lon: 18.0, lat: 47.2, t: 'AUSTRIA-HUNGARY' },
    { lon: 27.0, lat: 53.0, t: 'RUSSIA' },
    { lon: 12.6, lat: 42.6, t: 'ITALY' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, -0.12, 51.5, 'London', -8, 4, 'end'),
    renderCityDot(proj, 13.4, 52.52, 'Berlin', 8, 4),
    renderCityDot(proj, 16.37, 48.21, 'Vienna', 8, 4),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 8.1, lat: 53.5, boxX: 26, boxY: 256, boxW: 306, color: '#1d4ed8',
      title: '1. Anglo-German Naval Race', sub: 'Kiel, North Sea & HMS Dreadnought (1906)',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: -5.8, lat: 35.75, boxX: 26, boxY: 642, boxW: 344, color: '#047857',
      title: '2. Moroccan Crises (1905 & 1911)', sub: 'Tangier & Agadir bound Britain & France tighter',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 4.35, lat: 50.85, boxX: 26, boxY: 446, boxW: 304, color: '#b91c1c',
      title: '3. Belgium & 1839 Treaty', sub: 'German invasion brought Britain into war (4 Aug 1914)',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 18.41, lat: 43.85, boxX: 984, boxY: 642, boxW: 378, color: '#b45309',
      title: '4. Sarajevo & Balkan Powder Keg', sub: 'Bosnia (1908), Balkan Wars & 28 June 1914 murder',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 20.46, lat: 44.82, boxX: 984, boxY: 436, boxW: 378, color: '#991b1b',
      title: '5. Serbia, Russia & July Crisis', sub: 'Slav nationalism & mobilisation triggered war',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 24.0, lat: 53.9, boxX: 984, boxY: 84, boxW: 378, color: '#1d4ed8',
      title: '6. Franco-Russian Encirclement', sub: '1894 alliance forced Germany to fear two fronts',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: Stalemate on the Western Front, Gallipoli & the War at Sea (1914–1917)
// ============================================================================
function buildMap2() {
  const mapId = 'aqaw2';
  const proj = makeConicProjection(-6.0, 39.2, 29.0, 59.0, 11.0, [44, 53]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="336" height="146" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 2 • STALEMATE &amp; WIDER WAR (1914–17)</text>
      <line x1="40" y1="122" x2="72" y2="122" stroke="#b91c1c" stroke-width="3.2"/>
      <text x="80" y="126" class="leg-item">Western Front Trench Deadlock (1914–17)</text>
      <line x1="40" y1="145" x2="72" y2="145" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="5,3"/>
      <text x="80" y="149" class="leg-item">British Naval Blockade Line (North Sea)</text>
      <line x1="40" y1="168" x2="72" y2="168" stroke="#b45309" stroke-width="2.5" marker-end="url(#arr_amber_${mapId})"/>
      <text x="80" y="172" class="leg-item">Allied Expedition to Dardanelles / Gallipoli</text>
      <circle cx="48" cy="192" r="5.5" fill="#991b1b"/>
      <text x="64" y="196" class="leg-item">Key Battles of Attrition (Verdun, Somme, Ypres)</text>
      <text x="40" y="216" class="callout-sub">New weapons (machine guns, artillery) favoured defence.</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/A) • PART 2: THE FIRST WORLD WAR: STALEMATE, 1914–1917',
    title: 'Trench Stalemate, Attrition Battles, Gallipoli (1915) & the War at Sea (1914–1917)',
    pillText: 'PART 2 • 1914–1917',
    footerLeft: 'After the Marne and Race to the Sea, trenches locked the Western Front while Britain strangled Germany at sea.',
    footerSub: 'Reference Map: Ypres/Passchendaele, Somme, Marne, Verdun, Jutland, North Sea Blockade & Gallipoli (Dardanelles).',
    legendHtml,
  });

  const zonesSvg = [
    // Western Front trench line: Belgian coast -> Ypres -> Somme -> Aisne -> Verdun -> Swiss border
    renderPolyLine(proj, [[2.75, 51.15], [2.88, 50.85], [2.7, 50.0], [3.5, 49.45], [5.38, 49.16], [7.1, 47.5]], '#b91c1c', 3.6),
    // British Naval Blockade line across North Sea (Scotland to Norway)
    renderPolyLine(proj, [[-2.1, 57.1], [6.4, 57.8]], '#1d4ed8', 3.0, '6,4'),
    // Gallipoli naval/ANZAC route
    renderPolyLine(proj, [[23.8, 39.8], [26.3, 40.25]], '#b45309', 2.6, '4,2', `arr_amber_${mapId}`),
    // Eastern Front general line (1916)
    renderPolyLine(proj, [[24.1, 56.9], [25.5, 53.5], [26.0, 50.0], [25.5, 47.6]], '#7c3aed', 2.5, '5,4'),
  ].join('\n');

  const seaLabels = [
    { lon: 2.5, lat: 55.6, t: 'NORTH SEA' },
    { lon: 16.5, lat: 42.5, t: 'ADRIATIC' },
  ]
    .map((s) => {
      const [x, y] = proj([s.lon, s.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
    })
    .join('');

  const polLabels = [
    { lon: 1.5, lat: 46.2, t: 'FRANCE' },
    { lon: 10.6, lat: 51.4, t: 'GERMANY' },
    { lon: 17.5, lat: 47.4, t: 'AUSTRIA-HUNGARY' },
    { lon: 27.2, lat: 54.0, t: 'EASTERN FRONT' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, -0.12, 51.5, 'London', -8, 4, 'end'),
    renderCityDot(proj, 2.35, 48.85, 'Paris', -8, 12, 'end'),
    renderCityDot(proj, 13.4, 52.52, 'Berlin', 8, 4),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 6.2, lat: 56.6, boxX: 460, boxY: 84, boxW: 392, color: '#1d4ed8',
      title: '1. Jutland (1916) & Naval Blockade', sub: 'Royal Navy kept High Seas Fleet bottled up; U-boats struck',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 2.88, lat: 50.85, boxX: 26, boxY: 256, boxW: 312, color: '#b91c1c',
      title: '2. Ypres, Gas & Passchendaele (1917)', sub: 'Chlorine gas (1915) & flooded mud of Third Ypres',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 2.7, lat: 50.0, boxX: 26, boxY: 438, boxW: 312, color: '#991b1b',
      title: '3. Somme (1916) & Marne (1914)', sub: '57,470 British casualties on Day 1; first tanks deployed',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 5.38, lat: 49.16, boxX: 26, boxY: 642, boxW: 326, color: '#991b1b',
      title: '4. Battle of Verdun (1916)', sub: 'Falkenhayn aimed to "bleed France white"; Pétain held',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 26.3, lat: 40.25, boxX: 966, boxY: 642, boxW: 396, color: '#b45309',
      title: '5. Gallipoli Campaign (1915)', sub: 'Churchill’s Dardanelles push stalled by Ottoman defences',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 25.5, lat: 52.0, boxX: 970, boxY: 390, boxW: 392, color: '#6d28d9',
      title: '6. Eastern Front & Wider War', sub: 'Mobile war tied down German troops until 1917 collapse',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: Ending the War — 1918 Offensives, Blockade & Armistice (1917–1918)
// ============================================================================
function buildMap3() {
  const mapId = 'aqaw3';
  const proj = makeConicProjection(-3.5, 47.0, 14.8, 55.2, 5.5, [48, 53]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="336" height="146" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 3 • 1918 TURNING POINT &amp; SURRENDER</text>
      <line x1="40" y1="122" x2="72" y2="122" stroke="#b91c1c" stroke-width="2.8" marker-end="url(#arr_red_${mapId})"/>
      <text x="80" y="126" class="leg-item">Ludendorff’s Spring Offensive (Mar–Jul 1918)</text>
      <line x1="40" y1="145" x2="72" y2="145" stroke="#1d4ed8" stroke-width="2.8" marker-end="url(#arr_blue_${mapId})"/>
      <text x="80" y="149" class="leg-item">Allied Hundred Days Counter-Attack (Aug–Nov)</text>
      <line x1="40" y1="168" x2="72" y2="168" stroke="#0f172a" stroke-width="2.6" stroke-dasharray="5,3"/>
      <text x="80" y="172" class="leg-item">Hindenburg Line Broken (Sept–Oct 1918)</text>
      <line x1="40" y1="191" x2="72" y2="191" stroke="#b45309" stroke-width="2.6" marker-end="url(#arr_amber_${mapId})"/>
      <text x="80" y="195" class="leg-item">US Convoys &amp; Fresh Troops From April 1917</text>
      <text x="40" y="216" class="callout-sub">Blockade + Kiel Mutiny forced abdication &amp; Armistice.</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/A) • PART 3: ENDING THE WAR, 1917–1918',
    title: 'Spring Offensive, Allied Hundred Days, Naval Blockade & the Armistice (1917–1918)',
    pillText: 'PART 3 • 1917–1918',
    footerLeft: 'After Ludendorff’s 1918 gamble exhausted German forces, Foch’s Hundred Days, US strength, and home collapse forced surrender.',
    footerSub: 'Reference Map: Atlantic Convoys, Amiens, Hindenburg Line, Second Marne, Compiègne Armistice, Kiel Mutiny & Berlin Revolution.',
    legendHtml,
    gratStep: [3, 3],
  });

  const zonesSvg = [
    // Hindenburg Line
    renderPolyLine(proj, [[2.8, 50.6], [3.3, 49.85], [3.8, 49.4], [5.4, 49.1]], '#0f172a', 3.0, '6,3'),
    // Ludendorff Spring Offensive drives (westward/southward)
    renderPolyLine(proj, [[3.4, 50.0], [2.4, 49.85]], '#b91c1c', 2.8, '', `arr_red_${mapId}`),
    renderPolyLine(proj, [[3.8, 49.45], [3.4, 49.05]], '#b91c1c', 2.8, '', `arr_red_${mapId}`),
    // Allied Hundred Days eastward drive (Amiens -> east)
    renderPolyLine(proj, [[2.3, 49.89], [4.1, 50.25]], '#1d4ed8', 3.0, '', `arr_blue_${mapId}`),
    // US Atlantic convoys into Brest / Channel
    renderPolyLine(proj, [[-3.3, 48.3], [-1.2, 49.5]], '#b45309', 2.8, '5,3', `arr_amber_${mapId}`),
  ].join('\n');

  const seaLabels = [
    { lon: 2.5, lat: 53.8, t: 'NORTH SEA' },
    { lon: -2.0, lat: 49.8, t: 'ENGLISH CHANNEL' },
  ]
    .map((s) => {
      const [x, y] = proj([s.lon, s.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
    })
    .join('');

  const polLabels = [
    { lon: 0.8, lat: 47.8, t: 'FRANCE' },
    { lon: 10.6, lat: 51.3, t: 'GERMANY' },
    { lon: 4.9, lat: 50.4, t: 'BELGIUM' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, -0.12, 51.5, 'London', -8, 4, 'end'),
    renderCityDot(proj, 2.35, 48.85, 'Paris', -8, 12, 'end'),
    renderCityDot(proj, 13.4, 52.52, 'Berlin', -10, -8, 'end'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: -2.2, lat: 48.7, boxX: 26, boxY: 405, boxW: 320, color: '#b45309',
      title: '1. US Entry & Convoys (1917–18)', sub: '2m US troops, finance & supplies replaced Russia',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 2.3, lat: 49.89, boxX: 26, boxY: 264, boxW: 336, color: '#1d4ed8',
      title: '2. Amiens & Hundred Days (Aug–Nov 1918)', sub: 'Haig & Foch broke the Hindenburg Line with tanks & planes',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 3.4, lat: 49.05, boxX: 26, boxY: 642, boxW: 336, color: '#b91c1c',
      title: '3. Spring Offensive & Second Marne', sub: 'Stormtroopers outran supplies & lost 800,000 men',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 2.88, lat: 49.42, boxX: 520, boxY: 642, boxW: 356, color: '#047857',
      title: '4. Compiègne Armistice (11 Nov 1918)', sub: 'Signed in Foch’s carriage; guns stopped at 11 a.m.',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 10.13, lat: 54.32, boxX: 970, boxY: 84, boxW: 392, color: '#991b1b',
      title: '5. Blockade & Kiel Mutiny (Oct–Nov 1918)', sub: 'Starving sailors refused last fleet sortie; revolution spread',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 13.4, lat: 52.52, boxX: 970, boxY: 460, boxW: 392, color: '#6d28d9',
      title: '6. Kaiser Abdicates (9 Nov 1918)', sub: 'Wilhelm II fled to Holland; Weimar Republic proclaimed',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { name: 'aqa_conflict_ww1_era_1_alliances_balkans_1914', build: buildMap1 },
    { name: 'aqa_conflict_ww1_era_2_western_front_gallipoli_1914_1917', build: buildMap2 },
    { name: 'aqa_conflict_ww1_era_3_1918_offensives_armistice', build: buildMap3 },
  ];

  for (const m of maps) {
    const svg = m.build();
    const outSvg = path.join(OUT_ATLAS_DIR, `${m.name}.svg`);
    const outPng = path.join(RENDERS_DIR, `${m.name}.png`);
    fs.writeFileSync(outSvg, svg, 'utf8');
    console.log(`\n🗺️  Compiling & checking ${m.name}.svg ...`);
    await verifyAndScreenshotSvg(outSvg, outPng, W);
    console.log(`   ✔ Verified 0 overlaps / 0 clips -> ${outPng}`);
  }
  console.log('\n✅ All 3 AQA Conflict & Tension WWI d3-geo Era Atlases compiled & verified!');
}

main().catch((err) => {
  console.error('❌ GIS Atlas compilation failed:', err);
  process.exit(1);
});
