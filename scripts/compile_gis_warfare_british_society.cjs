/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 1 Option 12 (1HI0/12): Warfare and British society, c1250–present
 * & Historic Environment: London and the Second World War, 1939–45
 *
 * Compiles 4 1400x840 Historical Atlas SVGs using Natural Earth 1:10m / 1:50m vectors
 * and London Borough GIS vectors, verified via Headless Chrome 0-Overlap / 0-Clip Gate.
 *
 * Outputs (strictly `warfare_british_society`-scoped):
 *  1. public/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg
 *  2. public/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg
 *  3. public/images/warfare_british_society/atlas/wb_atlas_era_4_modern_1900_present.svg
 *  4. public/images/warfare_british_society/atlas/wb_atlas_era_5_london_ww2_1939_45.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg, loadLondonBoroughs } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'warfare_british_society', 'atlas');
const RENDERS_DIR =
  process.env.WB_GIS_RENDER_DIR ||
  path.join(
    'C:\\Users\\fives\\.gemini\\antigravity\\brain\\d1aa42c7-ccd7-4656-a762-da6f357e3e3d\\scratch',
    'gis_renders_warfare_british_society',
  );

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const countriesTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-10m.json'), 'utf8'),
);
const countriesTopo50m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'),
);

const NW_EUROPE_NAMES = new Set([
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
]);
const nwGeoms = countriesTopo10m.objects.countries.geometries.filter(
  (g) => g.properties && NW_EUROPE_NAMES.has(g.properties.name),
);
const mergedNwRaw = topojson.merge(countriesTopo10m, nwGeoms);
const nwPolys = (mergedNwRaw.type === 'MultiPolygon' ? mergedNwRaw.coordinates : [mergedNwRaw.coordinates]).filter(
  (poly) => {
    const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: poly });
    return lon >= -12 && lon <= 16 && lat >= 42 && lat <= 62;
  },
);
const landNw10m = rewindForD3({ type: 'MultiPolygon', coordinates: nwPolys });

const worldMergedRaw = topojson.merge(
  countriesTopo50m,
  countriesTopo50m.objects.countries.geometries.filter(
    (g) => !g.properties || g.properties.name !== 'Antarctica',
  ),
);
const landWorld50m = rewindForD3(worldMergedRaw);
const londonBoroughs = loadLondonBoroughs();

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

function makeConicProj(lonMin, latMin, lonMax, latMax, extent, centerLon = -1.5, parallels = [50, 56]) {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    pts.push([lonMin + ((lonMax - lonMin) * i) / 20, latMin]);
    pts.push([lonMin + ((lonMax - lonMin) * i) / 20, latMax]);
    pts.push([lonMin, latMin + ((latMax - latMin) * i) / 20]);
    pts.push([lonMax, latMin + ((latMax - latMin) * i) / 20]);
  }
  const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: pts } };
  return d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .fitExtent(extent, box);
}

function makeMercProj(lonMin, latMin, lonMax, latMax, extent) {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    pts.push([lonMin + ((lonMax - lonMin) * i) / 20, latMin]);
    pts.push([lonMin + ((lonMax - lonMin) * i) / 20, latMax]);
    pts.push([lonMin, latMin + ((latMax - latMin) * i) / 20]);
    pts.push([lonMax, latMin + ((latMax - latMin) * i) / 20]);
  }
  const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: pts } };
  return d3Geo.geoMercator().fitExtent(extent, box);
}

function quadCurve(p1, p2, bend = 0, color = '#b91c1c', width = 3.0, dash = '', markerEnd = '') {
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  const d = `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderPolyLine(proj, coords, color, width = 2.6, dash = '', markerEnd = '') {
  const pts = coords.map((c) => proj(c)).filter(Boolean);
  if (pts.length < 2) return '';
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function sharedDefs(mapId) {
  return `
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 0.9px; }
      .panel-tag { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 900; fill: #ffffff; letter-spacing: 0.8px; text-transform: uppercase; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.2px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.2px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 900; fill: #334155; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.4px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.4px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.4px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.0px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.0px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #0f172a; letter-spacing: 0.8px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.0px; font-weight: 700; fill: #1e293b; }
    ]]></style>
    <marker id="arr_red_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b91c1c"/>
    </marker>
    <marker id="arr_blue_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
    <marker id="arr_amber_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
    </marker>
    <marker id="arr_green_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#047857"/>
    </marker>`;
}

function renderHeaderFooter({ eyebrow, title, pillText, footerLeft, footerSub }) {
  return `
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 266}" y="16" width="240" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="${W - 146}" y="36" text-anchor="middle" class="hdr-pill">${esc(pillText)}</text>

  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="144" height="24" rx="4" fill="#fbbf24"/>
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">GCSE OPTION 12</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>`;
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
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${color}" stroke-width="2.0" stroke-dasharray="4,2.5"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11.2" fill="${color}" stroke="#ffffff" stroke-width="2.1" data-check-box="1"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="6" fill="#ffffff" stroke="${color}" stroke-width="2"/>
      <rect x="${boxX}" y="${boxY}" width="6" height="${boxH}" rx="3" fill="${color}"/>
      <text x="${boxX + 14}" y="${boxY + 19}" class="callout-title" fill="${color}">${esc(title)}</text>
      <text x="${boxX + 14}" y="${boxY + 36}" class="callout-sub">${esc(sub)}</text>
    </g>`;
}

// ============================================================================
// MAP 1: MEDIEVAL & EARLY MODERN CAMPAIGNS (c1250–c1700)
// ============================================================================
function buildMap1MedievalEarlyModern() {
  const mapId = 'wb1';
  const proj = makeConicProj(-7.5, 48.8, 5.5, 57.5, [[32, MAP_TOP + 16], [W - 32, MAP_BOT - 16]], -1.5, [50, 56]);
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landNw10m), 0.45);
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule().step([2, 2])()), 0.8);

  const routes = [
    // Edward I north from Berwick/Edinburgh -> Falkirk (1298)
    quadCurve(proj([-2.0, 55.77]), proj([-3.78, 55.98]), -18, '#b91c1c', 3.0, '', `arr_red_${mapId}`),
    // Henry V from Southampton -> Harfleur -> Agincourt (1415) -> Calais
    quadCurve(proj([-1.40, 50.90]), proj([0.20, 49.51]), 14, '#1d4ed8', 3.0, '6,3', `arr_blue_${mapId}`),
    quadCurve(proj([0.20, 49.51]), proj([2.14, 50.46]), -14, '#1d4ed8', 3.0, '', `arr_blue_${mapId}`),
    // New Model Army march Windsor -> Naseby (1645)
    quadCurve(proj([-0.60, 51.48]), proj([-0.99, 52.39]), 16, '#047857', 3.0, '5,3', `arr_green_${mapId}`),
  ];

  const [nsX, nsY] = proj([3.4, 54.4]);
  const [ecX, ecY] = proj([-2.4, 49.9]);
  const [frX, frY] = proj([2.6, 48.95]);
  const [scX, scY] = proj([-4.2, 56.85]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="clip_${mapId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
  </defs>

  <g clip-path="url(#clip_${mapId})">
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${gratD}" fill="none" stroke="rgba(148,163,184,0.34)" stroke-width="0.9"/>
    <path d="${landD}" fill="#f5f1e6" stroke="#64748b" stroke-width="1.2"/>

    ${routes.join('\n    ')}

    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${ecX.toFixed(1)}" y="${ecY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>
    <text x="${scX.toFixed(1)}" y="${scY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SCOTLAND</text>
    <text x="${frX.toFixed(1)}" y="${frY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">FRANCE</text>

    ${renderCityDot(proj, -0.12, 51.51, 'London (Tower Arsenal)', 10, 4, 'start')}
    ${renderCityDot(proj, -2.0, 55.77, 'Berwick', 9, -4, 'start')}
    ${renderCityDot(proj, 0.20, 49.51, 'Harfleur', -10, 14, 'end')}

    ${renderPinAndCallout(proj, {
      num: 1,
      lon: -3.78,
      lat: 55.98,
      boxX: 30,
      boxY: MAP_TOP + 22,
      boxW: 360,
      color: '#b91c1c',
      title: '1. BATTLE OF FALKIRK (22 JULY 1298)',
      sub: "Edward I's Welsh longbows break Wallace's schiltrons",
    })}

    ${renderPinAndCallout(proj, {
      num: 2,
      lon: -0.99,
      lat: 52.39,
      boxX: 30,
      boxY: MAP_TOP + 168,
      boxW: 360,
      color: '#047857',
      title: '2. BATTLE OF NASEBY (14 JUNE 1645)',
      sub: 'New Model Army & Cromwell rout Charles I',
    })}

    ${renderPinAndCallout(proj, {
      num: 3,
      lon: 2.14,
      lat: 50.46,
      boxX: W - 392,
      boxY: MAP_BOT - 196,
      boxW: 362,
      color: '#1d4ed8',
      title: '3. BATTLE OF AGINCOURT (25 OCT 1415)',
      sub: "Henry V's stakes & longbows defeat French knights",
    })}

    ${renderPinAndCallout(proj, {
      num: 4,
      lon: -1.40,
      lat: 50.90,
      boxX: 30,
      boxY: MAP_BOT - 122,
      boxW: 360,
      color: '#b45309',
      title: '4. PORTSMOUTH & CHANNEL BASES',
      sub: 'Embarkation & standing garrison logistics (1415–1700)',
    })}

    <g data-check-box="1">
      <rect x="${W - 392}" y="${MAP_TOP + 22}" width="362" height="106" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
      <text x="${W - 376}" y="${MAP_TOP + 42}" class="leg-hdr">KEY • MEDIEVAL &amp; EARLY MODERN CAMPAIGNS</text>
      <line x1="${W - 376}" y1="${MAP_TOP + 60}" x2="${W - 338}" y2="${MAP_TOP + 60}" stroke="#b91c1c" stroke-width="3.0"/>
      <text x="${W - 328}" y="${MAP_TOP + 64}" class="leg-item">Edward I Scottish Campaign (1298)</text>
      <line x1="${W - 376}" y1="${MAP_TOP + 82}" x2="${W - 338}" y2="${MAP_TOP + 82}" stroke="#1d4ed8" stroke-width="3.0" stroke-dasharray="6,3"/>
      <text x="${W - 328}" y="${MAP_TOP + 86}" class="leg-item">Henry V Agincourt Campaign (1415)</text>
      <line x1="${W - 376}" y1="${MAP_TOP + 104}" x2="${W - 338}" y2="${MAP_TOP + 104}" stroke="#047857" stroke-width="3.0" stroke-dasharray="5,3"/>
      <text x="${W - 328}" y="${MAP_TOP + 108}" class="leg-item">New Model Army Advance to Naseby (1645)</text>
    </g>
  </g>

  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/12) • KT1–KT2 CAMPAIGN ATLAS: MEDIEVAL & EARLY MODERN BRITAIN',
    title: 'Key Battlefields & Logistics (c1250–c1700): Falkirk, Agincourt & Naseby',
    pillText: 'KT1 & KT2 • c1250–c1700',
    footerLeft: 'English warfare shifted from feudal levies and longbows to standing, Parliament-funded musketeers and disciplined cavalry.',
    footerSub: 'Key Towns & Case Studies: Falkirk (1298), Agincourt (1415), Naseby (1645), Southampton, Harfleur & London Tower Arsenal.',
  })}
</svg>`;
}

// ============================================================================
// MAP 2: INDUSTRIAL WARFARE & EMPIRE LOGISTICS (c1700–c1900)
// ============================================================================
function buildMap2Industrial() {
  const mapId = 'wb2';
  const SPLIT_X = 720;

  // Panel A: Western Europe (Britain, Waterloo 1815)
  const projA = makeConicProj(-5.2, 48.2, 6.2, 54.6, [[24, MAP_TOP + 46], [SPLIT_X - 24, MAP_BOT - 18]], 0.5, [49, 53]);
  const pathA = d3Geo.geoPath(projA);
  const landAD = cleanPath(pathA(landNw10m), 0.45);
  const gratAD = cleanPath(pathA(d3Geo.geoGraticule().step([2, 2])()), 0.8);

  // Panel B: Crimea & Black Sea (Varna -> Balaclava & Sevastopol 1854)
  const projB = makeConicProj(27.0, 41.2, 37.8, 46.8, [[SPLIT_X + 24, MAP_TOP + 46], [W - 24, MAP_BOT - 140]], 32.4, [42, 46]);
  const pathB = d3Geo.geoPath(projB);
  const landBD = cleanPath(pathB(landWorld50m), 0.55);
  const gratBD = cleanPath(pathB(d3Geo.geoGraticule().step([2, 2])()), 0.8);

  const woolwichRoute = quadCurve(projA([0.07, 51.49]), projA([4.41, 50.68]), -18, '#1d4ed8', 2.8, '5,3', `arr_blue_${mapId}`);
  const crimeaSeaRoute = quadCurve(projB([27.91, 43.21]), projB([33.52, 45.19]), -18, '#b91c1c', 3.0, '6,3', `arr_red_${mapId}`);

  const [bsX, bsY] = projB([32.0, 43.0]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="clipA_${mapId}"><rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="clipB_${mapId}"><rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
  </defs>

  <g clip-path="url(#clipA_${mapId})">
    <rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${gratAD}" fill="none" stroke="rgba(148,163,184,0.34)" stroke-width="0.9"/>
    <path d="${landAD}" fill="#f5f1e6" stroke="#64748b" stroke-width="1.2"/>
    ${woolwichRoute}
    ${renderCityDot(projA, -0.76, 51.25, 'Aldershot Garrison', -10, 14, 'end')}
    ${renderPinAndCallout(projA, {
      num: 1,
      lon: 0.07,
      lat: 51.49,
      boxX: 24,
      boxY: MAP_TOP + 54,
      boxW: 318,
      color: '#1d4ed8',
      title: '1. WOOLWICH & ENFIELD ARSENALS',
      sub: 'Mass-produced rifles, Minié bullets & field guns',
    })}
    ${renderPinAndCallout(projA, {
      num: 2,
      lon: 4.41,
      lat: 50.68,
      boxX: SPLIT_X - 344,
      boxY: MAP_BOT - 120,
      boxW: 320,
      color: '#047857',
      title: '2. BATTLE OF WATERLOO (18 JUNE 1815)',
      sub: "Wellington's ridge infantry squares halt Napoleon",
    })}
    <rect x="20" y="${MAP_TOP + 12}" width="445" height="26" rx="5" fill="#0f172a"/>
    <text x="32" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">PANEL A • INDUSTRIAL ARSENALS &amp; WATERLOO (1815)</text>
  </g>

  <g clip-path="url(#clipB_${mapId})">
    <rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${gratBD}" fill="none" stroke="rgba(148,163,184,0.34)" stroke-width="0.9"/>
    <path d="${landBD}" fill="#f5f1e6" stroke="#64748b" stroke-width="1.15"/>
    ${crimeaSeaRoute}
    <text x="${bsX.toFixed(1)}" y="${bsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">BLACK SEA</text>
    ${renderCityDot(projB, 27.91, 43.21, 'Varna Supply Port', 10, -4, 'start')}
    ${renderCityDot(projB, 33.52, 44.61, 'Sevastopol', -10, -6, 'end')}
    ${renderPinAndCallout(projB, {
      num: 3,
      lon: 33.60,
      lat: 44.50,
      boxX: SPLIT_X + 24,
      boxY: MAP_TOP + 54,
      boxW: 340,
      color: '#b91c1c',
      title: '3. BALACLAVA (25 OCT 1854)',
      sub: 'Charge of the Light Brigade & Raglan confusion',
    })}
    ${renderPinAndCallout(projB, {
      num: 4,
      lon: 29.01,
      lat: 41.00,
      boxX: W - 360,
      boxY: MAP_BOT - 246,
      boxW: 336,
      color: '#b45309',
      title: '4. SCUTARI & WAR REPORTING',
      sub: 'Fenton photos & W.H. Russell reports reach London',
    })}
    <rect x="${SPLIT_X + 20}" y="${MAP_TOP + 12}" width="470" height="26" rx="5" fill="#0f172a"/>
    <text x="${SPLIT_X + 32}" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">PANEL B • CRIMEAN WAR THEATRE &amp; BALACLAVA (1854)</text>

    <g data-check-box="1">
      <rect x="${SPLIT_X + 24}" y="${MAP_BOT - 120}" width="${W - SPLIT_X - 48}" height="106" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
      <text x="${SPLIT_X + 38}" y="${MAP_BOT - 100}" class="leg-hdr">KEY • INDUSTRIALISATION, RAILWAYS &amp; PRESS REPORTING</text>
      <line x1="${SPLIT_X + 38}" y1="${MAP_BOT - 80}" x2="${SPLIT_X + 76}" y2="${MAP_BOT - 80}" stroke="#1d4ed8" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="${SPLIT_X + 86}" y="${MAP_BOT - 76}" class="leg-item">British Arsenals &amp; Steam Supply to Waterloo (1815)</text>
      <line x1="${SPLIT_X + 38}" y1="${MAP_BOT - 58}" x2="${SPLIT_X + 76}" y2="${MAP_BOT - 58}" stroke="#b91c1c" stroke-width="3.0" stroke-dasharray="6,3"/>
      <text x="${SPLIT_X + 86}" y="${MAP_BOT - 54}" class="leg-item">Steam Transport &amp; Balaclava Railway Logistics (1854)</text>
      <text x="${SPLIT_X + 38}" y="${MAP_BOT - 32}" class="leg-item" fill="#475569">Note: Cardwell Reforms (1870s) later tied regiments to county depots (e.g. Aldershot).</text>
    </g>
  </g>

  <line x1="${SPLIT_X}" y1="${MAP_TOP}" x2="${SPLIT_X}" y2="${MAP_BOT}" stroke="#0f172a" stroke-width="2.6"/>

  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/12) • KT3 CAMPAIGN ATLAS: INDUSTRIALISATION & EMPIRE (c1700–c1900)',
    title: 'From Waterloo (1815) to Balaclava (1854): Mass Production, Steam Transport & War Reporting',
    pillText: 'KT3 • c1700–c1900',
    footerLeft: 'Rifled weapons, steam supply, war photography (Fenton) and Cardwell reforms transformed how Britain fought and viewed war.',
    footerSub: 'Key Sites: Waterloo (1815), Balaclava & Sevastopol (1854), Scutari, Woolwich Arsenal, Enfield & Aldershot Garrison.',
  })}
</svg>`;
}

// ============================================================================
// MAP 3: MODERN & HIGH-TECH WARFARE (c1900–present)
// ============================================================================
function buildMap3Modern() {
  const mapId = 'wb3';
  const SPLIT_X = 720;

  // Panel A: Western Front (1914-18) — Dover/Calais to Ypres & The Somme (1916)
  const projA = makeConicProj(-0.5, 49.1, 4.6, 51.6, [[24, MAP_TOP + 46], [SPLIT_X - 24, MAP_BOT - 140]], 2.1, [49.5, 51.2]);
  const pathA = d3Geo.geoPath(projA);
  const landAD = cleanPath(pathA(landNw10m), 0.4);
  const gratAD = cleanPath(pathA(d3Geo.geoGraticule().step([1, 1])()), 0.8);

  // Panel B: Iraq War (2003)
  const projB = makeConicProj(39.0, 28.8, 49.5, 36.8, [[SPLIT_X + 24, MAP_TOP + 46], [W - 24, MAP_BOT - 140]], 44.3, [30, 35]);
  const pathB = d3Geo.geoPath(projB);
  const landBD = cleanPath(pathB(landWorld50m), 0.55);
  const gratBD = cleanPath(pathB(d3Geo.geoGraticule().step([2, 2])()), 0.8);

  const trenchLine = renderPolyLine(
    projA,
    [
      [2.75, 51.14], // Nieuport
      [2.88, 50.85], // Ypres
      [2.77, 50.29], // Arras
      [2.72, 50.00], // Somme / Albert
      [3.10, 49.55], // Noyon
    ],
    '#b91c1c',
    3.6,
  );
  const ukSupply = quadCurve(projA([1.31, 51.13]), projA([2.65, 50.00]), 16, '#1d4ed8', 2.8, '5,3', `arr_blue_${mapId}`);
  const iraqAdvance = renderPolyLine(
    projB,
    [
      [47.7, 29.9], // Kuwait border
      [47.8, 30.51], // Basra (UK Op Telic)
      [46.2, 31.05], // Nasiriyah
      [44.37, 33.31], // Baghdad
    ],
    '#047857',
    3.2,
    '',
    `arr_green_${mapId}`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="clipA_${mapId}"><rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="clipB_${mapId}"><rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
  </defs>

  <g clip-path="url(#clipA_${mapId})">
    <rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${gratAD}" fill="none" stroke="rgba(148,163,184,0.34)" stroke-width="0.9"/>
    <path d="${landAD}" fill="#f5f1e6" stroke="#64748b" stroke-width="1.2"/>
    ${trenchLine}
    ${ukSupply}
    ${renderCityDot(projA, 1.85, 50.95, 'Calais Logistics Port', 10, -4, 'start')}
    ${renderCityDot(projA, 2.88, 50.85, 'Ypres Salient', 10, 4, 'start')}
    ${renderPinAndCallout(projA, {
      num: 1,
      lon: 1.31,
      lat: 51.13,
      boxX: 24,
      boxY: MAP_TOP + 54,
      boxW: 310,
      color: '#1d4ed8',
      title: '1. DOVER & CHANNEL SUPPLY LINE',
      sub: 'Rail, motor transport & shell supply to France',
    })}
    ${renderPinAndCallout(projA, {
      num: 2,
      lon: 2.72,
      lat: 50.00,
      boxX: 24,
      boxY: MAP_BOT - 246,
      boxW: 344,
      color: '#b91c1c',
      title: '2. BATTLE OF THE SOMME (1916)',
      sub: "Haig's war of attrition; tanks, artillery & trenches",
    })}
    <rect x="20" y="${MAP_TOP + 12}" width="465" height="26" rx="5" fill="#0f172a"/>
    <text x="32" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">PANEL A • WESTERN FRONT &amp; BATTLE OF THE SOMME (1916)</text>

    <g data-check-box="1">
      <rect x="24" y="${MAP_BOT - 120}" width="${SPLIT_X - 48}" height="106" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
      <text x="38" y="${MAP_BOT - 100}" class="leg-hdr">KEY • TOTAL INDUSTRIAL WAR (1914–18)</text>
      <line x1="38" y1="${MAP_BOT - 80}" x2="76" y2="${MAP_BOT - 80}" stroke="#b91c1c" stroke-width="3.6"/>
      <text x="86" y="${MAP_BOT - 76}" class="leg-item">Western Front Trench Line (Ypres – Somme – Noyon)</text>
      <line x1="38" y1="${MAP_BOT - 58}" x2="76" y2="${MAP_BOT - 58}" stroke="#1d4ed8" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="86" y="${MAP_BOT - 54}" class="leg-item">Motor Transport, Artillery Shells &amp; Troop Reinforcements</text>
      <text x="38" y="${MAP_BOT - 32}" class="leg-item" fill="#475569">Trench stalemate combined machine guns, barbed wire &amp; heavy artillery.</text>
    </g>
  </g>

  <g clip-path="url(#clipB_${mapId})">
    <rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${gratBD}" fill="none" stroke="rgba(148,163,184,0.34)" stroke-width="0.9"/>
    <path d="${landBD}" fill="#f5f1e6" stroke="#64748b" stroke-width="1.15"/>
    ${iraqAdvance}
    ${renderPinAndCallout(projB, {
      num: 3,
      lon: 47.80,
      lat: 30.51,
      boxX: SPLIT_X + 24,
      boxY: MAP_BOT - 246,
      boxW: 344,
      color: '#047857',
      title: '3. BASRA SECTOR (UK OP TELIC, 2003)',
      sub: 'Air superiority, GPS missiles & specialist logistics',
    })}
    ${renderPinAndCallout(projB, {
      num: 4,
      lon: 44.37,
      lat: 33.31,
      boxX: W - 368,
      boxY: MAP_TOP + 54,
      boxW: 344,
      color: '#b45309',
      title: '4. BAGHDAD & HIGH-TECH SURVEILLANCE',
      sub: 'Drones, laser guidance & 21st-century guerrilla resistance',
    })}
    <rect x="${SPLIT_X + 20}" y="${MAP_TOP + 12}" width="470" height="26" rx="5" fill="#0f172a"/>
    <text x="${SPLIT_X + 32}" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">PANEL B • IRAQ WAR (2003) &amp; HIGH-TECH WARFARE</text>

    <g data-check-box="1">
      <rect x="${SPLIT_X + 24}" y="${MAP_BOT - 120}" width="${W - SPLIT_X - 48}" height="106" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
      <text x="${SPLIT_X + 38}" y="${MAP_BOT - 100}" class="leg-hdr">KEY • HIGH-TECH &amp; GUERRILLA ERA (1945–PRESENT)</text>
      <line x1="${SPLIT_X + 38}" y1="${MAP_BOT - 80}" x2="${SPLIT_X + 76}" y2="${MAP_BOT - 80}" stroke="#047857" stroke-width="3.2"/>
      <text x="${SPLIT_X + 86}" y="${MAP_BOT - 76}" class="leg-item">Coalition High-Tech Advance: Kuwait → Basra → Baghdad (2003)</text>
      <text x="${SPLIT_X + 38}" y="${MAP_BOT - 54}" class="leg-item" fill="#1e293b">Modern forces added radar, nuclear deterrence, women combatants &amp; EOD teams.</text>
      <text x="${SPLIT_X + 38}" y="${MAP_BOT - 32}" class="leg-item" fill="#475569">Post-invasion Iraq forced troops to confront urban IEDs &amp; guerrilla tactics.</text>
    </g>
  </g>

  <line x1="${SPLIT_X}" y1="${MAP_TOP}" x2="${SPLIT_X}" y2="${MAP_BOT}" stroke="#0f172a" stroke-width="2.6"/>

  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/12) • KT4 CAMPAIGN ATLAS: MODERN WARFARE (c1900–PRESENT)',
    title: 'Attrition on the Somme (1916) to High-Tech & Guerrilla Warfare in Iraq (2003)',
    pillText: 'KT4 • c1900–PRESENT',
    footerLeft: 'Modern warfare combined industrial total war, conscription and the Home Front with computerised surveillance and specialist units.',
    footerSub: 'Key Case Studies: Western Front & Somme (1916), Iraq War (2003), Dover/Calais Logistics, Ypres Salient, Basra & Baghdad.',
  })}
</svg>`;
}

// ============================================================================
// MAP 4: HISTORIC ENVIRONMENT — LONDON & WWII (1939–45)
// ============================================================================
function buildMap4LondonWW2() {
  const mapId = 'wb4';
  const SPLIT_X = 910;

  // Main Panel: London Boroughs focus on Central & East London (Whitehall to Woolwich/Barking)
  const projLon = makeMercProj(-0.22, 51.455, 0.085, 51.555, [[20, MAP_TOP + 46], [SPLIT_X - 20, MAP_BOT - 18]]);
  const pathLon = d3Geo.geoPath(projLon);

  const boroughPaths = londonBoroughs.features
    .map((f) => {
      const d = cleanPath(pathLon(f), 0.3);
      if (!d) return '';
      const name = String(f.properties?.name || f.properties?.NAME || '');
      const isEast = /Tower Hamlets|Newham|Hackney|Greenwich|Lewisham|Southwark|City of London/i.test(name);
      return `<path d="${d}" fill="${isEast ? '#fef3c7' : '#f3efe6'}" stroke="#94a3b8" stroke-width="0.9"/>`;
    })
    .join('\n    ');

  // Approximate River Thames winding through London
  const thames = renderPolyLine(
    projLon,
    [
      [-0.23, 51.485],
      [-0.17, 51.478],
      [-0.125, 51.495],
      [-0.115, 51.510],
      [-0.075, 51.506],
      [-0.04, 51.506],
      [-0.018, 51.483],
      [0.015, 51.505],
      [0.055, 51.502],
      [0.095, 51.498],
    ],
    '#38bdf8',
    10.5,
  );
  const thamesCore = renderPolyLine(
    projLon,
    [
      [-0.23, 51.485],
      [-0.17, 51.478],
      [-0.125, 51.495],
      [-0.115, 51.510],
      [-0.075, 51.506],
      [-0.04, 51.506],
      [-0.018, 51.483],
      [0.015, 51.505],
      [0.055, 51.502],
      [0.095, 51.498],
    ],
    '#0284c7',
    4.0,
  );

  // Top-right Locator: SE England & Pas-de-Calais (German Bomber / V1 / V2 reach)
  const projLoc = makeConicProj(-1.8, 49.4, 3.2, 52.4, [[SPLIT_X + 26, MAP_TOP + 42], [W - 26, MAP_TOP + 224]], 0.8, [50, 52]);
  const pathLoc = d3Geo.geoPath(projLoc);
  const locLandD = cleanPath(pathLoc(landNw10m), 0.45);
  const bomberRoute = quadCurve(projLoc([1.85, 50.95]), projLoc([-0.05, 51.51]), 14, '#b91c1c', 2.4, '5,2.5', `arr_red_${mapId}`);
  const v2Route = quadCurve(projLoc([2.25, 50.70]), projLoc([-0.03, 51.47]), -14, '#b45309', 2.2, '3,2.5', `arr_amber_${mapId}`);
  const [locLonX, locLonY] = projLoc([-0.08, 51.51]);
  const [locCalX, locCalY] = projLoc([1.85, 50.95]);

  // 6 Numbered Historic Environment Sites on Main London Map
  const sites = [
    { num: 1, lon: -0.129, lat: 51.502, color: '#1d4ed8', title: 'Cabinet War Rooms & Palace', sub: 'Whitehall & King George VI stayed' },
    { num: 2, lon: -0.076, lat: 51.508, color: '#047857', title: 'Tower Moat & St Paul’s / City', sub: "Dig for Victory allotments; Dec '40 fires" },
    { num: 3, lon: -0.040, lat: 51.536, color: '#047857', title: 'Victoria Park & Bethnal Green', sub: "Allotments; 1943 shelter crush (173 dead)" },
    { num: 4, lon: -0.045, lat: 51.512, color: '#b91c1c', title: 'Stepney & "Mickey’s Shelter"', sub: 'East End rail arches holding 2,000+' },
    { num: 5, lon: 0.015, lat: 51.516, color: '#b91c1c', title: 'South Hallsville & East End Docks', sub: 'Black Sat (7 Sept 1940); 1940 school hit' },
    { num: 6, lon: -0.035, lat: 51.475, color: '#b45309', title: 'Deptford (New Cross V2, 1944)', sub: '25 Nov 1944 supersonic V2 hit Woolworths' },
  ];

  const pinsOnMap = sites
    .map((s) => {
      const [px, py] = projLon([s.lon, s.lat]);
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12.2" fill="${s.color}" stroke="#ffffff" stroke-width="2.2" data-check-box="1"/>
              <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${s.num}</text>`;
    })
    .join('\n    ');

  // Keep district labels spaced cleanly away from numbered pins
  const districtLabels = [
    [-0.195, 51.518, 'West End (Theatres & Dancehalls)', 'start'],
    [-0.088, 51.535, 'City & Hackney', 'end'],
    [0.032, 51.490, 'Isle of Dogs & Docks', 'start'],
    [-0.105, 51.472, 'South London (Anderson Shelters)', 'end'],
  ]
    .map(([lon, lat, txt, anch]) => {
      const [x, y] = projLon([lon, lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anch}" class="city-lbl" data-check-box="1">${esc(txt)}</text>`;
    })
    .join('\n    ');

  const rightCards = sites
    .map((s, idx) => {
      const cy = MAP_TOP + 240 + idx * 62;
      return `
      <g data-check-box="1">
        <rect x="${SPLIT_X + 22}" y="${cy}" width="${W - SPLIT_X - 44}" height="52" rx="6" fill="#ffffff" stroke="${s.color}" stroke-width="1.6"/>
        <circle cx="${SPLIT_X + 42}" cy="${cy + 26}" r="11" fill="${s.color}"/>
        <text x="${SPLIT_X + 42}" y="${cy + 26}" class="pin-num">${s.num}</text>
        <text x="${SPLIT_X + 62}" y="${cy + 21}" class="callout-title" fill="${s.color}">${esc(s.title)}</text>
        <text x="${SPLIT_X + 62}" y="${cy + 39}" class="callout-sub">${esc(s.sub)}</text>
      </g>`;
    })
    .join('\n    ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="lon_main_${mapId}"><rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="lon_loc_${mapId}"><rect x="${SPLIT_X + 22}" y="${MAP_TOP + 38}" width="${W - SPLIT_X - 44}" height="188"/></clipPath>
  </defs>

  <g clip-path="url(#lon_main_${mapId})">
    <rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#e2e8f0"/>
    ${boroughPaths}
    ${thames}
    ${thamesCore}
    ${districtLabels}
    ${pinsOnMap}
    <rect x="20" y="${MAP_TOP + 12}" width="570" height="26" rx="5" fill="#0f172a"/>
    <text x="32" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">LONDON BOROUGH GIS MAP • EAST END DOCKS, WHITEHALL &amp; SHELTER SITES</text>
  </g>

  <rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#f8fafc"/>
  <line x1="${SPLIT_X}" y1="${MAP_TOP}" x2="${SPLIT_X}" y2="${MAP_BOT}" stroke="#0f172a" stroke-width="2.4"/>

  <rect x="${SPLIT_X + 22}" y="${MAP_TOP + 12}" width="${W - SPLIT_X - 44}" height="26" rx="4" fill="#0f172a"/>
  <text x="${SPLIT_X + 34}" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">SHORT CROSS-CHANNEL TARGET EXPOSURE</text>
  <g clip-path="url(#lon_loc_${mapId})">
    <rect x="${SPLIT_X + 22}" y="${MAP_TOP + 38}" width="${W - SPLIT_X - 44}" height="188" fill="#dbeafe"/>
    <path d="${locLandD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.0"/>
    ${bomberRoute}
    ${v2Route}
    <circle cx="${locLonX.toFixed(1)}" cy="${locLonY.toFixed(1)}" r="5.5" fill="#b91c1c" stroke="#ffffff" stroke-width="1.6"/>
    <text x="${(locLonX - 9).toFixed(1)}" y="${(locLonY - 7).toFixed(1)}" text-anchor="end" class="city-lbl" data-check-box="1">London &amp; Thames Estuary</text>
    <circle cx="${locCalX.toFixed(1)}" cy="${locCalY.toFixed(1)}" r="4.5" fill="#0f172a" stroke="#ffffff" stroke-width="1.4"/>
    <text x="${(locCalX + 8).toFixed(1)}" y="${(locCalY + 12).toFixed(1)}" text-anchor="start" class="city-lbl" data-check-box="1">Occupied Channel Bases</text>
  </g>
  <rect x="${SPLIT_X + 22}" y="${MAP_TOP + 38}" width="${W - SPLIT_X - 44}" height="188" fill="none" stroke="#0f172a" stroke-width="1.5"/>

  ${rightCards}

  <g data-check-box="1">
    <rect x="${SPLIT_X + 22}" y="${MAP_BOT - 92}" width="${W - SPLIT_X - 44}" height="78" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
    <text x="${SPLIT_X + 36}" y="${MAP_BOT - 72}" class="leg-hdr">KEY • LONDON BLITZ (1940–41) &amp; V-WEAPONS (1944–45)</text>
    <line x1="${SPLIT_X + 36}" y1="${MAP_BOT - 52}" x2="${SPLIT_X + 72}" y2="${MAP_BOT - 52}" stroke="#b91c1c" stroke-width="2.6" stroke-dasharray="5,2.5"/>
    <text x="${SPLIT_X + 82}" y="${MAP_BOT - 48}" class="leg-item">Luftwaffe High-Explosive &amp; Incendiary Raids</text>
    <line x1="${SPLIT_X + 36}" y1="${MAP_BOT - 30}" x2="${SPLIT_X + 72}" y2="${MAP_BOT - 30}" stroke="#b45309" stroke-width="2.4" stroke-dasharray="3,2.5"/>
    <text x="${SPLIT_X + 82}" y="${MAP_BOT - 26}" class="leg-item">V1 Flying Bombs &amp; Supersonic V2 Rockets (1944–45)</text>
  </g>

  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/12) • SECTION A HISTORIC ENVIRONMENT: LONDON & THE SECOND WORLD WAR, 1939–45',
    title: 'Target London (1939–45): East End Docks, Shelters, Disasters, Whitehall & V2 Attacks',
    pillText: 'SECTION A • 1939–1945',
    footerLeft: 'The Thames Estuary guided bombers straight to East End docks, testing civil defence, shelter tragedies, morale and Allied leadership.',
    footerSub: 'Key Spec Sites: East End Docks, South Hallsville (1940), Bethnal Green (1943), Mickey’s Shelter, Victoria Park, Tower Moat, Cabinet War Rooms & Deptford (1944).',
  })}
</svg>`;
}

async function main() {
  const jobs = [
    {
      file: 'wb_atlas_era_1_2_medieval_early_modern.svg',
      png: 'wb_atlas_era_1_2_medieval_early_modern.png',
      build: buildMap1MedievalEarlyModern,
    },
    {
      file: 'wb_atlas_era_3_industrial_1700_1900.svg',
      png: 'wb_atlas_era_3_industrial_1700_1900.png',
      build: buildMap2Industrial,
    },
    {
      file: 'wb_atlas_era_4_modern_1900_present.svg',
      png: 'wb_atlas_era_4_modern_1900_present.png',
      build: buildMap3Modern,
    },
    {
      file: 'wb_atlas_era_5_london_ww2_1939_45.svg',
      png: 'wb_atlas_era_5_london_ww2_1939_45.png',
      build: buildMap4LondonWW2,
    },
  ];

  for (const j of jobs) {
    const svgPath = path.join(OUT_ATLAS_DIR, j.file);
    const pngPath = path.join(RENDERS_DIR, j.png);
    fs.writeFileSync(svgPath, j.build(), 'utf8');
    await verifyAndScreenshotSvg(svgPath, pngPath, W);
    console.log(`✅ [0-OVERLAP / 0-CLIP] ${j.file} -> ${pngPath}`);
  }
}

main().catch((err) => {
  console.error('\n❌ GIS compilation failed:', err.message);
  process.exit(1);
});
