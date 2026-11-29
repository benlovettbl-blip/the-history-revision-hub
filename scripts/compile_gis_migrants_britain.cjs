/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 1 Option 13 (1HI0/13): Migrants in Britain, c800–present & Notting Hill, c1948–c1970
 *
 * Compiles 4 1400x840 Historical Atlas SVGs using Natural Earth 1:10m / 1:50m vectors
 * (`world-atlas/countries-10m.json` & `countries-50m.json`) and real WGS84 street coordinates,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs (strictly `migrants_britain`-scoped):
 *  1. public/images/migrants_britain/atlas/mb_atlas_era_1_2_medieval_early_modern.svg
 *  2. public/images/migrants_britain/atlas/mb_atlas_era_3_industrial_empire_1700_1900.svg
 *  3. public/images/migrants_britain/atlas/mb_atlas_era_4_modern_commonwealth_1900_present.svg
 *  4. public/images/migrants_britain/atlas/mb_atlas_era_5_notting_hill_1948_70.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'migrants_britain', 'atlas');
const RENDERS_DIR =
  process.env.MB_GIS_RENDER_DIR ||
  path.join(
    'C:\\Users\\fives\\.gemini\\antigravity\\brain\\2d293b2a-21f7-4f54-b142-45316c937cfb\\scratch',
    'gis_renders_migrants_britain',
  );

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const countriesTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-10m.json'), 'utf8'),
);
const countriesTopo50m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'),
);

// Seamlessly merged NW Europe 10m land (zero modern 1921 Irish or 1830 Belgian borders)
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
  'Norway',
  'Sweden',
]);
const nwGeoms = countriesTopo10m.objects.countries.geometries.filter(
  (g) => g.properties && NW_EUROPE_NAMES.has(g.properties.name),
);
const mergedNwRaw = topojson.merge(countriesTopo10m, nwGeoms);
const nwPolys = (mergedNwRaw.type === 'MultiPolygon' ? mergedNwRaw.coordinates : [mergedNwRaw.coordinates]).filter(
  (poly) => {
    const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: poly });
    return lon >= -12 && lon <= 18 && lat >= 44 && lat <= 64;
  },
);
const landNw10m = rewindForD3({ type: 'MultiPolygon', coordinates: nwPolys });

// Seamlessly merged World 50m land (zero anachronistic post-colonial partition lines on overview panels)
const worldMergedRaw = topojson.merge(
  countriesTopo50m,
  countriesTopo50m.objects.countries.geometries.filter(
    (g) => !g.properties || g.properties.name !== 'Antarctica',
  ),
);
const landWorld50m = rewindForD3(worldMergedRaw);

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

function makeWorldProj(lonMin, latMin, lonMax, latMax, extent) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMin]);
    pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMax]);
    pts.push([lonMin, latMin + ((latMax - latMin) * i) / 24]);
    pts.push([lonMax, latMin + ((latMax - latMin) * i) / 24]);
  }
  const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: pts } };
  return d3Geo.geoNaturalEarth1().fitExtent(extent, box);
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

function sharedDefs(mapId) {
  return `
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 0.9px; }
      .panel-tag { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 900; fill: #ffffff; letter-spacing: 0.8px; text-transform: uppercase; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.5px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.2px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 900; fill: #334155; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.4px; }
      .zone-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 900; fill: #991b1b; letter-spacing: 1.1px; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.4px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.4px; }
      .st-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 900; fill: #334155; letter-spacing: 0.8px; paint-order: stroke fill; stroke: rgba(252,251,247,0.96); stroke-width: 2.8px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.4px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.9px; font-weight: 600; fill: #1e293b; }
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
    </marker>
    <marker id="arr_purple_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#6d28d9"/>
    </marker>`;
}

function renderHeaderFooter({ eyebrow, title, pillText, footerLeft, footerSub }) {
  return `
  <!-- Top Header Banner -->
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 266}" y="16" width="240" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="${W - 146}" y="36" text-anchor="middle" class="hdr-pill">${esc(pillText)}</text>

  <!-- Bottom Analytical Footer -->
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="144" height="24" rx="4" fill="#fbbf24"/>
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">GCSE OPTION 13</text>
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
// MAP 1: MEDIEVAL & EARLY MODERN MIGRATION (c800–c1700)
// ============================================================================
function buildMap1MedievalEarlyModern() {
  const mapId = 'mb1';
  const proj = makeConicProj(-5.8, 48.2, 9.6, 58.2, [[28, MAP_TOP + 16], [W - 28, MAP_BOT - 16]], 1.2, [50, 56]);
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landNw10m), 0.45);
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule().step([2, 2])()), 0.8);

  // Danelaw zone (roughly Watling Street Chester -> London to Northumbria)
  const danelawZone = renderLandClippedZone(
    proj,
    `land_${mapId}`,
    [
      [-3.05, 53.2],
      [-0.12, 51.52],
      [1.85, 51.52],
      [1.85, 55.2],
      [-3.15, 54.9],
      [-3.05, 53.2],
    ],
    'rgba(220,38,38,0.18)',
    '#b91c1c',
    2.0,
    '6,3',
  );

  // Watling Street Danelaw boundary line
  const watlingLine = renderPolyLine(
    proj,
    [
      [-0.12, 51.51],
      [-0.85, 52.05],
      [-1.55, 52.48],
      [-2.35, 52.75],
      [-2.89, 53.19],
    ],
    '#b91c1c',
    2.4,
    '6,3',
  );

  const routes = [
    // Viking fleets from Denmark/Norway -> Jorvik (York) & East Anglia
    quadCurve(proj([8.3, 56.3]), proj([-0.2, 53.95]), -28, '#b91c1c', 3.1, '7,4', `arr_red_${mapId}`),
    // Normans & Rouen Jewish/Norman route -> Pevensey & London (1066-1070)
    quadCurve(proj([1.09, 49.44]), proj([0.12, 51.15]), -18, '#b45309', 3.0, '', `arr_amber_${mapId}`),
    // Flemish & Walloon Protestants: Low Countries (Antwerp/Ypres) -> Sandwich & Canterbury (1561-1575)
    quadCurve(proj([3.65, 51.05]), proj([1.34, 51.27]), -22, '#047857', 3.0, '', `arr_green_${mapId}`),
    // Huguenot refugees: La Rochelle / Paris / Dieppe -> London Spitalfields (1685)
    quadCurve(proj([1.08, 49.92]), proj([-0.07, 51.52]), 20, '#6d28d9', 3.0, '5,3', `arr_purple_${mapId}`),
  ].join('\n');

  const [nsX, nsY] = proj([3.4, 55.1]);
  const [chX, chY] = proj([-2.2, 50.05]);
  const [scX, scY] = proj([-4.1, 56.8]);
  const [waX, waY] = proj([-3.85, 52.35]);
  const [flX, flY] = proj([4.6, 50.75]);
  const [frX, frY] = proj([2.2, 48.7]);
  const [dkX, dkY] = proj([8.8, 57.1]);
  const [dlX, dlY] = proj([-1.85, 54.45]);

  const callouts = [
    renderPinAndCallout(proj, {
      num: 1, lon: -1.08, lat: 53.96,
      boxX: 930, boxY: 220, boxW: 432, color: '#b91c1c',
      title: '1. Jorvik / York (c866–954 & 1190 Clifford’s Tower)',
      sub: 'Viking trade hub at Coppergate; medieval Jewish community attacked 1190',
    }),
    renderPinAndCallout(proj, {
      num: 2, lon: -0.54, lat: 53.23,
      boxX: 930, boxY: 290, boxW: 432, color: '#1d4ed8',
      title: '2. Medieval Lincoln, Norwich & East Anglian Fens',
      sub: 'Jewish royal finance; Flemish weavers & Vermuyden’s 1630s Fen drainage',
    }),
    renderPinAndCallout(proj, {
      num: 3, lon: -0.07, lat: 51.52,
      boxX: 930, boxY: 360, boxW: 432, color: '#6d28d9',
      title: '3. London: Steelyard, Lombards & Spitalfields (c1070–1700)',
      sub: 'Hanseatic & Lombard merchants; John Blanke (1511); ~25k Huguenot weavers',
    }),
    renderPinAndCallout(proj, {
      num: 4, lon: 1.34, lat: 51.275,
      boxX: 930, boxY: 590, boxW: 432, color: '#047857',
      title: '4. Sandwich & Canterbury ‘Strangers’ (1561 & 1575)',
      sub: 'Flemish & Walloon Protestant refugees revive Kentish ‘new draperies’',
    }),
    renderPinAndCallout(proj, {
      num: 5, lon: 1.09, lat: 49.44,
      boxX: 930, boxY: 660, boxW: 432, color: '#b45309',
      title: '5. Rouen & Normandy → England (1066–c1070)',
      sub: 'William I’s conquest brings Norman barons & invited Rouen Jewish financiers',
    }),
  ].join('\n');

  const legend = `
    <g data-check-box="1">
      <rect x="34" y="90" width="330" height="150" rx="7" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="48" y="112" class="leg-hdr">KEY • MEDIEVAL &amp; EARLY MODERN ROUTES</text>
      <rect x="48" y="123" width="18" height="11" fill="rgba(220,38,38,0.22)" stroke="#b91c1c" stroke-width="1.5" stroke-dasharray="4,2"/>
      <text x="74" y="133" class="leg-item">The Danelaw (Anglo-Scandinavian Custom)</text>
      <line x1="48" y1="152" x2="80" y2="152" stroke="#b91c1c" stroke-width="3" stroke-dasharray="6,3"/>
      <text x="88" y="156" class="leg-item">Scandinavian Viking Settlement (c800–1066)</text>
      <line x1="48" y1="175" x2="80" y2="175" stroke="#b45309" stroke-width="3"/>
      <text x="88" y="179" class="leg-item">Norman Conquest &amp; Rouen Financiers (1066–70)</text>
      <line x1="48" y1="198" x2="80" y2="198" stroke="#047857" stroke-width="3"/>
      <text x="88" y="202" class="leg-item">Flemish &amp; Walloon ‘Strangers’ (1560s–70s)</text>
      <line x1="48" y1="221" x2="80" y2="221" stroke="#6d28d9" stroke-width="3" stroke-dasharray="5,3"/>
      <text x="88" y="225" class="leg-item">French Huguenot Silk Refugees (after 1685)</text>
    </g>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="frame_${mapId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="land_${mapId}"><path d="${landD}"/></clipPath>
  </defs>
  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#frame_${mapId})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.9" stroke-dasharray="3,4"/>
    <path d="${landD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>
    ${danelawZone}
    <g clip-path="url(#land_${mapId})">${watlingLine}</g>
    ${routes}
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>
    <text x="${scX.toFixed(1)}" y="${scY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SCOTLAND</text>
    <text x="${waX.toFixed(1)}" y="${waY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    <text x="${flX.toFixed(1)}" y="${flY.toFixed(1)}" text-anchor="start" class="pol-lbl" data-check-box="1">LOW COUNTRIES</text>
    <text x="${frX.toFixed(1)}" y="${frY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF FRANCE</text>
    <text x="${dkX.toFixed(1)}" y="${dkY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">DENMARK</text>
    <text x="${dlX.toFixed(1)}" y="${dlY.toFixed(1)}" text-anchor="middle" class="zone-lbl" data-check-box="1">THE DANELAW</text>
    ${renderCityDot(proj, 1.29, 52.63, 'Norwich', 8, 4, 'start', 3.8, '#047857')}
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester', -8, 12, 'end', 3.8, '#1d4ed8')}
    ${renderCityDot(proj, 0.88, 51.28, 'Canterbury', -10, 12, 'end', 3.8, '#047857')}
    ${renderCityDot(proj, 4.4, 51.22, 'Antwerp', 8, -4, 'start', 3.6, '#334155')}
    ${callouts}
    ${legend}
  </g>
  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/13) • ERAS 1 & 2: MEDIEVAL & EARLY MODERN ENGLAND (c800–c1700)',
    title: 'Vikings, Normans, Royal Financiers & Protestant Cloth Refugees (c800–c1700)',
    pillText: 'ERAS 1–2 • c800–c1700',
    footerLeft: 'Conquest, wool trade, royal finance, and Reformation sanctuary turned England into a magnet for skilled Europeans.',
    footerSub: 'Reference Map: Danelaw & Jorvik, Normandy, Medieval Jewry, Flemish/Walloon Sandwich & Canterbury, and Huguenot Spitalfields.',
  })}
</svg>`;
}

// ============================================================================
// MAP 2: INDUSTRIALISATION, EMPIRE & URBAN BRITAIN (c1700–c1900)
// ============================================================================
function buildMap2IndustrialEmpire() {
  const mapId = 'mb2';
  const SPLIT_X = 720;
  const projGlobal = makeWorldProj(-82, -10, 92, 62, [[20, MAP_TOP + 46], [SPLIT_X - 20, MAP_BOT - 126]]);
  const projUk = makeConicProj(-10.2, 50.0, 2.5, 57.6, [[SPLIT_X + 24, MAP_TOP + 46], [W - 24, MAP_BOT - 126]], -3.5, [51, 56]);

  const gPath = d3Geo.geoPath(projGlobal);
  const ukPath = d3Geo.geoPath(projUk);
  const worldD = cleanPath(gPath(landWorld50m), 0.5);
  const ukD = cleanPath(ukPath(landNw10m), 0.45);

  const globalRoutes = [
    // Transatlantic & Caribbean -> Liverpool/Bristol/London
    quadCurve(projGlobal([-76, 18]), projGlobal([-3.0, 53.4]), -36, '#b45309', 2.8, '', `arr_amber_${mapId}`),
    quadCurve(projGlobal([-1.5, 6.0]), projGlobal([-75, 17.5]), -22, '#b45309', 2.2, '4,3', `arr_amber_${mapId}`),
    // South Asia (Bombay/Calcutta lascars & ayahs) -> London
    quadCurve(projGlobal([73.0, 19.0]), projGlobal([-0.1, 51.5]), -46, '#047857', 2.9, '', `arr_green_${mapId}`),
    // Russian Pale of Settlement -> Hamburg -> London East End (1881–1900)
    quadCurve(projGlobal([28.5, 52.5]), projGlobal([0.2, 51.5]), -26, '#6d28d9', 2.9, '6,3', `arr_purple_${mapId}`),
  ].join('\n');

  const ukRoutes = [
    // Dublin & Cork -> Liverpool (Irish Famine & industrial migration)
    quadCurve(projUk([-6.26, 53.35]), projUk([-3.0, 53.41]), -16, '#b91c1c', 3.4, '', `arr_red_${mapId}`),
    quadCurve(projUk([-8.47, 51.9]), projUk([-3.05, 53.38]), -24, '#b91c1c', 2.6, '5,3', `arr_red_${mapId}`),
    // Hamburg/Continental Europe -> London East End & Soho
    quadCurve(projUk([2.3, 52.2]), projUk([0.05, 51.51]), -12, '#6d28d9', 3.0, '5,3', `arr_purple_${mapId}`),
  ].join('\n');

  const [atlX, atlY] = projGlobal([-44, 30]);
  const [indX, indY] = projGlobal([58, 12]);
  const [ireX, ireY] = projUk([-8.4, 53.6]);
  const [engX, engY] = projUk([-1.5, 52.6]);
  const [scX, scY] = projUk([-5.1, 56.9]);

  const calloutsGlobal = [
    renderPinAndCallout(projGlobal, {
      num: 1, lon: -76.8, lat: 18.0,
      boxX: 28, boxY: 500, boxW: 326, color: '#b45309',
      title: '1. Atlantic Empire & Abolition Voices',
      sub: 'Equiano, Sancho & Seacole shape Black British life',
    }),
    renderPinAndCallout(projGlobal, {
      num: 2, lon: 72.8, lat: 19.0,
      boxX: 374, boxY: 500, boxW: 326, color: '#047857',
      title: '2. Indian Lascars & Ayahs (EIC Steamships)',
      sub: 'Thousands crew British ships & staff Hackney homes',
    }),
    renderPinAndCallout(projGlobal, {
      num: 3, lon: 27.6, lat: 53.9,
      boxX: 200, boxY: 118, boxW: 364, color: '#6d28d9',
      title: '3. Russian Pale Pogroms (1881–1900)',
      sub: '120,000+ Ashkenazi Jews flee Tsar Alexander III’s laws',
    }),
  ].join('\n');

  const calloutsUk = [
    renderPinAndCallout(projUk, {
      num: 4, lon: -2.99, lat: 53.41,
      boxX: SPLIT_X + 292, boxY: 256, boxW: 366, color: '#b91c1c',
      title: '4. Case Study: 19th-Century Liverpool',
      sub: '300k+ Irish arrive 1847; Albert Dock, lascars & court slums',
    }),
    renderPinAndCallout(projUk, {
      num: 5, lon: -0.06, lat: 51.518,
      boxX: SPLIT_X + 26, boxY: 596, boxW: 382, color: '#1d4ed8',
      title: '5. Case Study: Jewish East End & Soho',
      sub: 'Whitechapel tailoring, JFS, Soup Kitchen & Clerkenwell',
    }),
  ].join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="pA_${mapId}"><rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="pB_${mapId}"><rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
  </defs>

  <!-- Panel A: Global Empire & Pale -->
  <g clip-path="url(#pA_${mapId})">
    <rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${worldD}" fill="#ede9dd" stroke="#64748b" stroke-width="0.95" stroke-linejoin="round"/>
    ${globalRoutes}
    <text x="${atlX.toFixed(1)}" y="${atlY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ATLANTIC OCEAN</text>
    <text x="${indX.toFixed(1)}" y="${indY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">INDIAN OCEAN</text>
    ${renderCityDot(projGlobal, -0.12, 51.51, 'Britain', 8, -5, 'start', 4.2, '#0f172a')}
    ${calloutsGlobal}
    <rect x="20" y="${MAP_TOP + 12}" width="388" height="26" rx="5" fill="#0f172a"/>
    <text x="32" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">A • EMPIRE, TRANSATLANTIC TRADE &amp; EUROPEAN FLIGHT</text>
    <g data-check-box="1">
      <rect x="24" y="${MAP_BOT - 108}" width="672" height="92" rx="6" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.5"/>
      <text x="38" y="${MAP_BOT - 88}" class="leg-hdr">KEY A • GLOBAL &amp; CONTINENTAL MIGRATION STREAMS (c1700–c1900)</text>
      <line x1="38" y1="${MAP_BOT - 66}" x2="72" y2="${MAP_BOT - 66}" stroke="#b45309" stroke-width="3"/>
      <text x="82" y="${MAP_BOT - 62}" class="leg-item">African &amp; Caribbean Presence (Abolitionists, Sailors &amp; Servants)</text>
      <line x1="38" y1="${MAP_BOT - 42}" x2="72" y2="${MAP_BOT - 42}" stroke="#047857" stroke-width="3"/>
      <text x="82" y="${MAP_BOT - 38}" class="leg-item">South Asian Lascars &amp; Ayahs via East India Co. &amp; Suez Canal (1869)</text>
      <line x1="420" y1="${MAP_BOT - 66}" x2="454" y2="${MAP_BOT - 66}" stroke="#6d28d9" stroke-width="3" stroke-dasharray="6,3"/>
      <text x="462" y="${MAP_BOT - 62}" class="leg-item">Eastern European Jews (1881+)</text>
    </g>
  </g>

  <!-- Panel B: UK & Ireland Port & Urban Hubs -->
  <g clip-path="url(#pB_${mapId})">
    <rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${ukD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>
    ${ukRoutes}
    <text x="${ireX.toFixed(1)}" y="${ireY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">IRELAND</text>
    <text x="${engX.toFixed(1)}" y="${engY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">ENGLAND</text>
    <text x="${scX.toFixed(1)}" y="${scY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SCOTLAND</text>
    ${renderCityDot(projUk, -6.26, 53.35, 'Dublin', -8, 4, 'end', 3.8, '#b91c1c')}
    ${renderCityDot(projUk, -8.47, 51.9, 'Cork', -8, 4, 'end', 3.8, '#b91c1c')}
    ${renderCityDot(projUk, -4.25, 55.86, 'Glasgow', -8, -4, 'end', 3.8, '#334155')}
    ${renderCityDot(projUk, -3.18, 51.48, 'Cardiff (Tiger Bay)', -8, -7, 'end', 3.8, '#047857')}
    ${calloutsUk}
    <rect x="${SPLIT_X + 20}" y="${MAP_TOP + 12}" width="398" height="26" rx="5" fill="#0f172a"/>
    <text x="${SPLIT_X + 32}" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">B • IRISH FAMINE PORTS, LIVERPOOL &amp; EAST END LONDON</text>
    <g data-check-box="1">
      <rect x="${SPLIT_X + 24}" y="${MAP_BOT - 108}" width="632" height="92" rx="6" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.5"/>
      <text x="${SPLIT_X + 38}" y="${MAP_BOT - 88}" class="leg-hdr">KEY B • INDUSTRIAL BRITAIN CASE STUDIES &amp; PORT CITIES</text>
      <line x1="${SPLIT_X + 38}" y1="${MAP_BOT - 66}" x2="${SPLIT_X + 72}" y2="${MAP_BOT - 66}" stroke="#b91c1c" stroke-width="3.2"/>
      <text x="${SPLIT_X + 82}" y="${MAP_BOT - 62}" class="leg-item">Irish Great Famine &amp; Navvy Migration → Liverpool, Glasgow &amp; Lancashire</text>
      <circle cx="${SPLIT_X + 55}" cy="${MAP_BOT - 41}" r="5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.3"/>
      <text x="${SPLIT_X + 82}" y="${MAP_BOT - 37}" class="leg-item">Cosmopolitan Ports &amp; Quarters: Whitechapel, Soho, Clerkenwell &amp; Tiger Bay</text>
    </g>
  </g>

  <line x1="${SPLIT_X}" y1="${MAP_TOP}" x2="${SPLIT_X}" y2="${MAP_BOT}" stroke="#0f172a" stroke-width="2.4"/>
  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/13) • ERA 3: 18TH- & 19TH-CENTURY BRITAIN (c1700–c1900)',
    title: 'Industrialisation, Empire, Irish Famine Liverpool & the Jewish East End',
    pillText: 'ERA 3 • c1700–c1900',
    footerLeft: 'Steamships, industrial jobs, famine in Ireland, and Tsarist pogroms reshaped Victorian port and East End cities.',
    footerSub: 'Reference Map: Empire maritime routes, Pale of Settlement, 19th-Century Liverpool, and Jewish Whitechapel/Spitalfields.',
  })}
</svg>`;
}

// ============================================================================
// MAP 3: MODERN BRITAIN, COMMONWEALTH & CASE STUDIES (c1900–PRESENT)
// ============================================================================
function buildMap3ModernCommonwealth() {
  const mapId = 'mb3';
  const SPLIT_X = 720;
  const projGlobal = makeWorldProj(-82, -14, 96, 62, [[20, MAP_TOP + 46], [SPLIT_X - 20, MAP_BOT - 126]]);
  const projUk = makeConicProj(-6.2, 50.1, 2.2, 56.2, [[SPLIT_X + 24, MAP_TOP + 46], [W - 24, MAP_BOT - 126]], -1.8, [51, 55]);

  const gPath = d3Geo.geoPath(projGlobal);
  const ukPath = d3Geo.geoPath(projUk);
  const worldD = cleanPath(gPath(landWorld50m), 0.5);
  const ukD = cleanPath(ukPath(landNw10m), 0.45);

  const globalRoutes = [
    // Kingston/Trinidad -> Tilbury (HMT Empire Windrush 1948 & Caribbean migration)
    quadCurve(projGlobal([-76.8, 18.0]), projGlobal([0.36, 51.46]), -38, '#1d4ed8', 3.0, '', `arr_blue_${mapId}`),
    // South Asia (India/Pakistan/Bangladesh) -> Britain
    quadCurve(projGlobal([75.0, 24.0]), projGlobal([-1.1, 52.6]), -42, '#047857', 2.9, '', `arr_green_${mapId}`),
    // East Africa (Kenya 1968 & Uganda 1972) -> Leicester / Britain
    quadCurve(projGlobal([32.6, 0.35]), projGlobal([-1.13, 52.63]), -26, '#b45309', 3.0, '', `arr_amber_${mapId}`),
    // Central/Eastern Europe (1938 Kindertransport, 1940s Polish forces, 2004 EU A8) -> Britain
    quadCurve(projGlobal([19.9, 52.2]), projGlobal([0.4, 51.8]), -18, '#6d28d9', 2.8, '5,3', `arr_purple_${mapId}`),
  ].join('\n');

  const [atlX, atlY] = projGlobal([-44, 30]);
  const [indX, indY] = projGlobal([58, 12]);
  const [engX, engY] = projUk([-2.35, 53.35]);
  const [waX, waY] = projUk([-3.95, 52.4]);

  const calloutsGlobal = [
    renderPinAndCallout(projGlobal, {
      num: 1, lon: -76.8, lat: 18.0,
      boxX: 26, boxY: 500, boxW: 332, color: '#1d4ed8',
      title: '1. Caribbean & Empire Windrush (1948)',
      sub: '1948 Nationality Act citizens rebuild NHS & transport',
    }),
    renderPinAndCallout(projGlobal, {
      num: 2, lon: 32.58, lat: 0.34,
      boxX: 372, boxY: 500, boxW: 328, color: '#b45309',
      title: '2. Kenya (1968) & Uganda (1972) Asians',
      sub: '27,000+ UK passport holders expelled by Idi Amin',
    }),
    renderPinAndCallout(projGlobal, {
      num: 3, lon: 19.0, lat: 52.2,
      boxX: 205, boxY: 118, boxW: 374, color: '#6d28d9',
      title: '3. Wartime Refugees & 2004 EU Expansion',
      sub: 'Belgians (1914), Kindertransport, Poles & EU free movement',
    }),
  ].join('\n');

  const calloutsUk = [
    renderPinAndCallout(projUk, {
      num: 4, lon: -1.13, lat: 52.63,
      boxX: SPLIT_X + 272, boxY: 118, boxW: 388, color: '#b45309',
      title: '4. Case Study: Asian Migrants in Leicester (1945+)',
      sub: 'South & East African Asians transform Belgrave Rd ‘Golden Mile’',
    }),
    renderPinAndCallout(projUk, {
      num: 5, lon: -2.59, lat: 51.45,
      boxX: SPLIT_X + 26, boxY: 596, boxW: 368, color: '#047857',
      title: '5. Case Study: Mid-20th-Century Bristol',
      sub: 'St Paul’s community & 1963 Bus Boycott → 1965 Act',
    }),
    renderPinAndCallout(projUk, {
      num: 6, lon: 0.36, lat: 51.46,
      boxX: SPLIT_X + 286, boxY: 266, boxW: 370, color: '#b91c1c',
      title: '6. Tilbury Docks & London (1905–Present)',
      sub: 'Aliens Act 1905, Windrush 1948, Notting Hill & Grunwick',
    }),
  ].join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="pA_${mapId}"><rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="pB_${mapId}"><rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
  </defs>

  <g clip-path="url(#pA_${mapId})">
    <rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${worldD}" fill="#ede9dd" stroke="#64748b" stroke-width="0.95" stroke-linejoin="round"/>
    ${globalRoutes}
    <text x="${atlX.toFixed(1)}" y="${atlY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ATLANTIC OCEAN</text>
    <text x="${indX.toFixed(1)}" y="${indY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">INDIAN OCEAN</text>
    ${renderCityDot(projGlobal, 77.2, 28.6, 'South Asia', 8, 4, 'start', 3.8, '#047857')}
    ${calloutsGlobal}
    <rect x="20" y="${MAP_TOP + 12}" width="406" height="26" rx="5" fill="#0f172a"/>
    <text x="32" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">A • WORLD WARS, DECOLONISATION, COMMONWEALTH &amp; EU</text>
    <g data-check-box="1">
      <rect x="24" y="${MAP_BOT - 108}" width="672" height="92" rx="6" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.5"/>
      <text x="38" y="${MAP_BOT - 88}" class="leg-hdr">KEY A • TWENTIETH- &amp; TWENTY-FIRST-CENTURY MIGRATION STREAMS</text>
      <line x1="38" y1="${MAP_BOT - 66}" x2="72" y2="${MAP_BOT - 66}" stroke="#1d4ed8" stroke-width="3"/>
      <text x="82" y="${MAP_BOT - 62}" class="leg-item">Caribbean Commonwealth Migration (1948+)</text>
      <line x1="38" y1="${MAP_BOT - 42}" x2="72" y2="${MAP_BOT - 42}" stroke="#047857" stroke-width="3"/>
      <text x="82" y="${MAP_BOT - 38}" class="leg-item">South Asian Commonwealth Migration (1947+)</text>
      <line x1="378" y1="${MAP_BOT - 66}" x2="412" y2="${MAP_BOT - 66}" stroke="#b45309" stroke-width="3"/>
      <text x="420" y="${MAP_BOT - 62}" class="leg-item">East African Asians (1968–72)</text>
      <line x1="378" y1="${MAP_BOT - 42}" x2="412" y2="${MAP_BOT - 42}" stroke="#6d28d9" stroke-width="3" stroke-dasharray="5,3"/>
      <text x="420" y="${MAP_BOT - 38}" class="leg-item">Wartime Refugees &amp; EU Workers</text>
    </g>
  </g>

  <g clip-path="url(#pB_${mapId})">
    <rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
    <path d="${ukD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>
    <text x="${engX.toFixed(1)}" y="${engY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">ENGLAND</text>
    <text x="${waX.toFixed(1)}" y="${waY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    ${renderCityDot(projUk, -1.89, 52.48, 'Birmingham', -8, 4, 'end', 3.8, '#334155')}
    ${renderCityDot(projUk, -1.75, 53.79, 'Bradford', 8, 4, 'start', 3.8, '#334155')}
    ${renderCityDot(projUk, 1.28, 51.95, 'Harwich (1938)', 8, 4, 'start', 3.6, '#6d28d9')}
    ${calloutsUk}
    <rect x="${SPLIT_X + 20}" y="${MAP_TOP + 12}" width="398" height="26" rx="5" fill="#0f172a"/>
    <text x="${SPLIT_X + 32}" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">B • MODERN BRITAIN: BRISTOL, LEICESTER &amp; LONDON</text>
    <g data-check-box="1">
      <rect x="${SPLIT_X + 24}" y="${MAP_BOT - 108}" width="632" height="92" rx="6" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.5"/>
      <text x="${SPLIT_X + 38}" y="${MAP_BOT - 88}" class="leg-hdr">KEY B • MODERN CASE STUDIES &amp; IMMIGRATION LEGISLATION</text>
      <circle cx="${SPLIT_X + 52}" cy="${MAP_BOT - 65}" r="5.2" fill="#047857" stroke="#ffffff" stroke-width="1.3"/>
      <text x="${SPLIT_X + 68}" y="${MAP_BOT - 61}" class="leg-item">1963 Bristol Bus Boycott → 1965 &amp; 1968 Race Relations Acts</text>
      <circle cx="${SPLIT_X + 52}" cy="${MAP_BOT - 41}" r="5.2" fill="#b45309" stroke="#ffffff" stroke-width="1.3"/>
      <text x="${SPLIT_X + 68}" y="${MAP_BOT - 37}" class="leg-item">Leicester Hosiery &amp; Belgrave Road Renewal Despite 1972 Council Ad</text>
    </g>
  </g>

  <line x1="${SPLIT_X}" y1="${MAP_TOP}" x2="${SPLIT_X}" y2="${MAP_BOT}" stroke="#0f172a" stroke-width="2.4"/>
  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/13) • ERA 4: MODERN BRITAIN (c1900–PRESENT)',
    title: 'World Wars, Commonwealth Decolonisation, Bristol (1963) & Leicester (1945+)',
    pillText: 'ERA 4 • c1900–PRESENT',
    footerLeft: 'Commonwealth citizens rebuilt post-war Britain’s NHS and transport while campaigning for equal rights.',
    footerSub: 'Reference Map: Windrush (1948), South Asia, East African Asians (1968–72), EU Mobility, Bristol & Leicester.',
  })}
</svg>`;
}

// ============================================================================
// MAP 4: HISTORIC ENVIRONMENT — NOTTING HILL, c1948–c1970 (PRECISION WGS84)
// ============================================================================
function buildMap4NottingHill() {
  const mapId = 'mb4';
  const SPLIT_X = 910;
  // Panel A (x=0..910): Real WGS84 street plan of Notting Hill & North Kensington [-0.224..-0.191, 51.508..51.530]
  const projNh = makeConicProj(
    -0.2245,
    51.5082,
    -0.1915,
    51.5298,
    [[34, MAP_TOP + 48], [SPLIT_X - 34, MAP_BOT - 24]],
    -0.208,
    [51.51, 51.53],
  );
  // Top-Right Locator Inset (x=932..1376, y=84..272): Britain / Southern England & London locator
  const projLoc = makeConicProj(
    -2.8,
    50.6,
    1.5,
    52.4,
    [[SPLIT_X + 28, MAP_TOP + 44], [W - 28, 266]],
    -0.4,
    [51, 52],
  );
  const locPath = d3Geo.geoPath(projLoc);
  const locLandD = cleanPath(locPath(landNw10m), 0.45);

  // Real WGS84 Notting Hill & North Kensington Thoroughfares (W11 / W10)
  const nhStreets = [
    // Holland Park Ave / Notting Hill Gate (southern arterial)
    { w: 15, pts: [[-0.223, 51.5072], [-0.212, 51.5082], [-0.2045, 51.509], [-0.1965, 51.5093]] },
    // Ladbroke Grove (SW -> NE spine up to Kensal Green!)
    { w: 15, pts: [[-0.2062, 51.5089], [-0.2084, 51.5132], [-0.2107, 51.5173], [-0.2138, 51.5225], [-0.2168, 51.5268], [-0.2195, 51.5288]] },
    // Portobello Road (SSE -> NNW market spine)
    { w: 13, pts: [[-0.2008, 51.5102], [-0.2032, 51.5142], [-0.2054, 51.5174], [-0.2078, 51.5205], [-0.2102, 51.5228]] },
    // All Saints Road (off Westbourne Park Rd -> Tavistock Rd: Mangrove Restaurant at No. 8!)
    { w: 12, pts: [[-0.2035, 51.5176], [-0.2041, 51.5195], [-0.2048, 51.521]] },
    // Westbourne Park Road (W -> E across Ladbroke Grove, Portobello & All Saints Rd)
    { w: 13, pts: [[-0.215, 51.5165], [-0.2104, 51.5171], [-0.2054, 51.5174], [-0.2035, 51.5176], [-0.1955, 51.5186]] },
    // Tavistock Road & Basing Street
    { w: 10, pts: [[-0.212, 51.5189], [-0.2065, 51.5194], [-0.2041, 51.5195], [-0.199, 51.5201]] },
    // Golborne Road & Southam Street (northern working-class terraces: Kelso Cochrane murder corner)
    { w: 11, pts: [[-0.2155, 51.5218], [-0.2102, 51.5228], [-0.2078, 51.5236], [-0.2045, 51.5245]] },
    // Elgin Crescent & Colville Terrace
    { w: 10, pts: [[-0.211, 51.5148], [-0.205, 51.5153], [-0.2002, 51.5156]] },
    // Ladbroke Road (Notting Hill Police Station)
    { w: 10, pts: [[-0.2135, 51.5096], [-0.2052, 51.5099], [-0.2005, 51.5102]] },
    // Bramley Road / Latimer Road (western railway border, 1958 riots)
    { w: 11, pts: [[-0.2195, 51.5112], [-0.2175, 51.5148], [-0.2158, 51.5185]] },
    // Harrow Road (northern edge past Kensal Green)
    { w: 13, pts: [[-0.2235, 51.5292], [-0.215, 51.5276], [-0.203, 51.5255], [-0.194, 51.5232]] },
  ];

  // Hammersmith & City elevated viaduct railway line & Grand Union Canal (northern boundary)
  const viaductLine = renderPolyLine(
    projNh,
    [[-0.221, 51.5132], [-0.2107, 51.5173], [-0.2011, 51.521], [-0.193, 51.5218]],
    '#475569',
    3.0,
    '7,4',
  );
  const canalLine = renderPolyLine(
    projNh,
    [[-0.2235, 51.5278], [-0.212, 51.5262], [-0.201, 51.5242], [-0.193, 51.5226]],
    '#0284c7',
    3.8,
  );

  // Carnival / Mangrove Nine March Route highlight along Portobello Rd -> All Saints Rd -> Ladbroke Grove
  const carnivalRoute = renderPolyLine(
    projNh,
    [[-0.2038, 51.5182], [-0.2041, 51.5195], [-0.2078, 51.5205], [-0.2054, 51.5174], [-0.2107, 51.5173]],
    '#059669',
    4.2,
    '6,4',
    `arr_green_${mapId}`,
  );

  // Garden squares: Powis Square, Colville Square & Kensal Green Cemetery
  const [kgX1, kgY1] = projNh([-0.2235, 51.5295]);
  const [kgX2, kgY2] = projNh([-0.2175, 51.5270]);
  const [psX, psY] = projNh([-0.2003, 51.5165]);
  const [csX, csY] = projNh([-0.2020, 51.5161]);

  const streetCasings = nhStreets
    .map((st) => {
      const d = st.pts.map((c, i) => `${i === 0 ? 'M' : 'L'}${projNh(c).map((v) => v.toFixed(1)).join(',')}`).join(' ');
      return `<path d="${d}" fill="none" stroke="#b6a892" stroke-width="${st.w + 3.4}" stroke-linecap="round" stroke-linejoin="round"/>`;
    })
    .join('\n');
  const streetFills = nhStreets
    .map((st) => {
      const d = st.pts.map((c, i) => `${i === 0 ? 'M' : 'L'}${projNh(c).map((v) => v.toFixed(1)).join(',')}`).join(' ');
      return `<path d="${d}" fill="none" stroke="#fcfbf7" stroke-width="${st.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    })
    .join('\n');

  const streetLabels = [
    { lon: -0.2138, lat: 51.5226, text: 'LADBROKE GROVE', angle: -65 },
    { lon: -0.2015, lat: 51.5118, text: 'PORTOBELLO RD', angle: -62 },
    { lon: -0.1972, lat: 51.5184, text: 'WESTBOURNE PARK RD', angle: -7 },
    { lon: -0.2145, lat: 51.5279, text: 'HARROW ROAD', angle: 12 },
    { lon: -0.1972, lat: 51.5091, text: 'NOTTING HILL GATE', angle: -4 },
  ]
    .map((sl) => {
      const [sx, sy] = projNh([sl.lon, sl.lat]);
      return `<text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" class="st-lbl" transform="rotate(${sl.angle} ${sx.toFixed(1)} ${sy.toFixed(1)})" data-check-box="1">${esc(sl.text)}</text>`;
    })
    .join('\n');

  // Numbered pins on Panel A mapped to crisp right-column Historical Directory cards (0 street-face clutter!)
  const nhSites = [
    {
      num: 1, lon: -0.2008, lat: 51.5162, color: '#b45309',
      title: '1. Colville & Powis Squares (HMOs & NHHT)',
      sub: 'Rachman slum HMOs; Bruce Kenrick’s 1963 Housing Trust',
    },
    {
      num: 2, lon: -0.2036, lat: 51.5146, color: '#0284c7',
      title: '2. Portobello Road Market (c1948–70)',
      sub: 'Yams, saltfish & green bananas transform local stalls',
    },
    {
      num: 3, lon: -0.2038, lat: 51.5182, color: '#047857',
      title: '3. All Saints Rd & Mangrove Restaurant (No. 8)',
      sub: 'Frank Crichlow’s hub (1968); Panthers & Mangrove Nine (1970)',
    },
    {
      num: 4, lon: -0.2175, lat: 51.5148, color: '#b91c1c',
      title: '4. Bramley Rd & Latimer Rd (Aug–Sept 1958)',
      sub: '1958 Notting Hill Riots & Mosley’s 1959 Union Movement',
    },
    {
      num: 5, lon: -0.2082, lat: 51.5236, color: '#6d28d9',
      title: '5. Southam St / Golborne Rd & Kensal Green',
      sub: 'Kelso Cochrane murdered (May 1959); 1,200 march to funeral',
    },
    {
      num: 6, lon: -0.2072, lat: 51.5194, color: '#0f766e',
      title: '6. Tavistock Rd & Notting Hill Carnival (1959–66)',
      sub: 'Claudia Jones’s 1959 indoor Carnival → 1966 street festival',
    },
  ];

  const pinsOnMap = nhSites
    .map((s) => {
      const [px, py] = projNh([s.lon, s.lat]);
      return `
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12.2" fill="${s.color}" stroke="#ffffff" stroke-width="2.2" data-check-box="1"/>
      <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${s.num}</text>`;
    })
    .join('\n');

  const rightCards = nhSites
    .map((s, idx) => {
      const y = 286 + idx * 58;
      return `
      <g data-check-box="1">
        <rect x="${SPLIT_X + 22}" y="${y}" width="${W - SPLIT_X - 44}" height="50" rx="6" fill="#ffffff" stroke="${s.color}" stroke-width="2"/>
        <rect x="${SPLIT_X + 22}" y="${y}" width="7" height="50" rx="3" fill="${s.color}"/>
        <text x="${SPLIT_X + 38}" y="${y + 19}" class="callout-title" fill="${s.color}">${esc(s.title)}</text>
        <text x="${SPLIT_X + 38}" y="${y + 37}" class="callout-sub">${esc(s.sub)}</text>
      </g>`;
    })
    .join('\n');

  const [nhLocX, nhLocY] = projLoc([-0.206, 51.517]);
  const [tilX, tilY] = projLoc([0.36, 51.46]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    ${sharedDefs(mapId)}
    <clipPath id="nh_main_${mapId}"><rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <clipPath id="nh_loc_${mapId}"><rect x="${SPLIT_X + 22}" y="${MAP_TOP + 38}" width="${W - SPLIT_X - 44}" height="190"/></clipPath>
  </defs>

  <!-- Panel A: WGS84 Street Plan of Notting Hill (W11 / W10) -->
  <g clip-path="url(#nh_main_${mapId})">
    <rect x="0" y="${MAP_TOP}" width="${SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#eae3d4"/>
    <!-- Kensal Green Cemetery & Garden Squares -->
    <rect x="${kgX1.toFixed(1)}" y="${kgY1.toFixed(1)}" width="${Math.max(40, kgX2 - kgX1).toFixed(1)}" height="${Math.max(28, kgY2 - kgY1).toFixed(1)}" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="1.5"/>
    <rect x="${(psX - 11).toFixed(1)}" y="${(psY - 9).toFixed(1)}" width="22" height="18" rx="3" fill="#dcfce7" stroke="#15803d" stroke-width="1.3"/>
    <rect x="${(csX - 11).toFixed(1)}" y="${(csY - 9).toFixed(1)}" width="22" height="18" rx="3" fill="#dcfce7" stroke="#15803d" stroke-width="1.3"/>
    ${canalLine}
    ${streetCasings}
    ${streetFills}
    ${viaductLine}
    ${carnivalRoute}
    ${streetLabels}
    <text x="${(kgX1 + 8).toFixed(1)}" y="${(kgY2 + 16).toFixed(1)}" text-anchor="start" class="city-lbl" fill="#14532d" data-check-box="1">Kensal Green Cemetery</text>
    ${renderCityDot(projNh, -0.2107, 51.5173, 'Ladbroke Grove Stn', -10, -8, 'end', 4.2, '#1e3a8a')}
    ${renderCityDot(projNh, -0.2011, 51.5210, 'Westbourne Pk Stn', 9, -6, 'start', 4.2, '#1e3a8a')}
    ${renderCityDot(projNh, -0.2052, 51.5099, 'Notting Hill Police Stn', -10, -8, 'end', 4.0, '#334155')}
    ${pinsOnMap}
    <rect x="20" y="${MAP_TOP + 12}" width="532" height="26" rx="5" fill="#0f172a"/>
    <text x="32" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">WGS84 LOCAL STREET PLAN • NOTTING HILL &amp; NORTH KENSINGTON (W11 / W10)</text>
  </g>

  <!-- Right Column: Thames Locator Inset + 6 Historic Environment Sites + Legend -->
  <rect x="${SPLIT_X}" y="${MAP_TOP}" width="${W - SPLIT_X}" height="${MAP_BOT - MAP_TOP}" fill="#f8fafc"/>
  <line x1="${SPLIT_X}" y1="${MAP_TOP}" x2="${SPLIT_X}" y2="${MAP_BOT}" stroke="#0f172a" stroke-width="2.4"/>

  <rect x="${SPLIT_X + 22}" y="${MAP_TOP + 12}" width="${W - SPLIT_X - 44}" height="26" rx="4" fill="#0f172a"/>
  <text x="${SPLIT_X + 34}" y="${MAP_TOP + 29}" class="panel-tag" data-check-box="1">SOUTHERN ENGLAND &amp; THAMES LOCATOR</text>
  <g clip-path="url(#nh_loc_${mapId})">
    <rect x="${SPLIT_X + 22}" y="${MAP_TOP + 38}" width="${W - SPLIT_X - 44}" height="190" fill="#dbeafe"/>
    <path d="${locLandD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.0"/>
    ${quadCurve([tilX, tilY], [nhLocX, nhLocY], -14, '#b91c1c', 2.4, '4,2', `arr_red_${mapId}`)}
    <circle cx="${nhLocX.toFixed(1)}" cy="${nhLocY.toFixed(1)}" r="5.5" fill="#b91c1c" stroke="#ffffff" stroke-width="1.6"/>
    <text x="${(nhLocX - 8).toFixed(1)}" y="${(nhLocY - 7).toFixed(1)}" text-anchor="end" class="city-lbl" data-check-box="1">Notting Hill (W11)</text>
    <circle cx="${tilX.toFixed(1)}" cy="${tilY.toFixed(1)}" r="4.2" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.4"/>
    <text x="${(tilX + 7).toFixed(1)}" y="${(tilY + 12).toFixed(1)}" text-anchor="start" class="city-lbl" data-check-box="1">Tilbury (1948)</text>
  </g>
  <rect x="${SPLIT_X + 22}" y="${MAP_TOP + 38}" width="${W - SPLIT_X - 44}" height="190" fill="none" stroke="#0f172a" stroke-width="1.5"/>

  ${rightCards}

  <g data-check-box="1">
    <rect x="${SPLIT_X + 22}" y="${MAP_BOT - 126}" width="${W - SPLIT_X - 44}" height="112" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
    <text x="${SPLIT_X + 36}" y="${MAP_BOT - 106}" class="leg-hdr">KEY • NOTTING HILL HISTORIC ENVIRONMENT</text>
    <line x1="${SPLIT_X + 36}" y1="${MAP_BOT - 86}" x2="${SPLIT_X + 72}" y2="${MAP_BOT - 86}" stroke="#059669" stroke-width="3.6" stroke-dasharray="6,3"/>
    <text x="${SPLIT_X + 82}" y="${MAP_BOT - 82}" class="leg-item">Carnival &amp; Mangrove March Streets</text>
    <line x1="${SPLIT_X + 36}" y1="${MAP_BOT - 62}" x2="${SPLIT_X + 72}" y2="${MAP_BOT - 62}" stroke="#475569" stroke-width="2.8" stroke-dasharray="6,3"/>
    <text x="${SPLIT_X + 82}" y="${MAP_BOT - 58}" class="leg-item">Metropolitan / Hammersmith Rail Line</text>
    <line x1="${SPLIT_X + 36}" y1="${MAP_BOT - 38}" x2="${SPLIT_X + 72}" y2="${MAP_BOT - 38}" stroke="#0284c7" stroke-width="3.4"/>
    <text x="${SPLIT_X + 82}" y="${MAP_BOT - 34}" class="leg-item">Grand Union Canal &amp; Garden Squares</text>
  </g>

  ${renderHeaderFooter({
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/13) • SECTION A HISTORIC ENVIRONMENT: NOTTING HILL, c1948–c1970',
    title: 'Notting Hill (c1948–c1970): Housing, All Saints Road, 1958 Riots, Carnival & Mangrove Nine',
    pillText: 'SECTION A • c1948–c1970',
    footerLeft: 'Overcrowded W11 HMOs became the crucible of Caribbean culture, anti-racist solidarity, Carnival, and Black British civil rights.',
    footerSub: 'Reference Map: Portobello Road, All Saints Road (No. 8 Mangrove), Colville/Powis Sq, Ladbroke Grove, Southam St & Kensal Green.',
  })}
</svg>`;
}

async function main() {
  const jobs = [
    {
      file: 'mb_atlas_era_1_2_medieval_early_modern.svg',
      png: 'mb_atlas_era_1_2_medieval_early_modern.png',
      build: buildMap1MedievalEarlyModern,
    },
    {
      file: 'mb_atlas_era_3_industrial_empire_1700_1900.svg',
      png: 'mb_atlas_era_3_industrial_empire_1700_1900.png',
      build: buildMap2IndustrialEmpire,
    },
    {
      file: 'mb_atlas_era_4_modern_commonwealth_1900_present.svg',
      png: 'mb_atlas_era_4_modern_commonwealth_1900_present.png',
      build: buildMap3ModernCommonwealth,
    },
    {
      file: 'mb_atlas_era_5_notting_hill_1948_70.svg',
      png: 'mb_atlas_era_5_notting_hill_1948_70.png',
      build: buildMap4NottingHill,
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
