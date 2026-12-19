/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Pearson Edexcel International GCSE History (4HI1/01 Option 3): Germany, 1918–45
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m seamless land vectors,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/igcse_edexcel_germany/atlas/igcse_edexcel_germany_era_1_weimar_1918_1929.svg
 *  - public/images/igcse_edexcel_germany/atlas/igcse_edexcel_germany_era_2_rise_nazi_1929_1939.svg
 *  - public/images/igcse_edexcel_germany/atlas/igcse_edexcel_germany_era_3_wwii_occupied_1939_1945.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'igcse_edexcel_germany', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch',
  'gis_renders_igcse_edexcel_germany',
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

function makeProjection(lonMin, latMin, lonMax, latMax, centerLon = 11.5, parallels = [48, 54]) {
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
  [
    [8.2, 47.55],
    [7.6, 47.6],
    [7.8, 48.6],
    [8.45, 49.48],
    [8.25, 50.0],
    [7.59, 50.36],
    [6.96, 50.94],
    [6.77, 51.23],
    [6.1, 51.85],
    [4.1, 51.98],
  ],
  // Elbe
  [
    [14.2, 50.8],
    [13.74, 51.05],
    [12.9, 51.7],
    [11.63, 52.13],
    [11.4, 53.0],
    [9.99, 53.55],
    [8.7, 53.88],
  ],
  // Oder
  [
    [18.1, 50.0],
    [17.03, 51.11],
    [15.6, 52.05],
    [14.55, 52.35],
    [14.55, 53.43],
  ],
  // Danube
  [
    [8.5, 48.0],
    [10.0, 48.4],
    [12.1, 49.02],
    [13.45, 48.57],
    [16.37, 48.21],
  ],
];

// Approximate Weimar Germany 1919–1937 main territory polygon
const WEIMAR_MAIN_POLY = [
  [8.6, 54.9],
  [9.8, 54.8],
  [10.8, 54.4],
  [12.1, 54.2],
  [14.2, 53.9],
  [16.2, 54.4],
  [17.8, 54.7],
  [17.9, 54.0],
  [16.9, 53.1],
  [15.8, 52.3],
  [16.8, 51.6],
  [18.5, 50.4],
  [17.6, 50.0],
  [15.5, 50.8],
  [13.8, 50.7],
  [12.2, 50.2],
  [13.8, 48.8],
  [12.9, 47.6],
  [10.2, 47.4],
  [7.6, 47.6],
  [8.2, 49.0],
  [6.4, 49.5],
  [6.1, 50.8],
  [7.1, 52.6],
  [7.2, 53.5],
  [8.5, 53.9],
];

const EAST_PRUSSIA_POLY = [
  [19.2, 54.3],
  [21.1, 55.3],
  [22.7, 54.9],
  [22.6, 53.9],
  [20.4, 53.2],
  [18.9, 53.7],
];

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const landClipId = `land_${mapId}`;
  const graticule = d3Geo.geoGraticule().step([2, 2])();
  const gratD = cleanPath(pathGen(graticule), 0.8);
  const riversSvg = MAJOR_RIVERS.map((r) => renderPolyLine(proj, r, '#60a5fa', 1.45)).join('');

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
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.5px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #334155; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.5px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.1px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10px; font-weight: 700; fill: #1e293b; }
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
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.9" stroke-dasharray="3,4"/>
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
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">CIE 4HI1/01 Opt 3</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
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
  const mapId = 'aqag1';
  const proj = makeProjection(2.5, 45.8, 24.5, 56.2, 13.0, [48, 54]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="28" y="84" width="318" height="136" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="42" y="106" class="leg-hdr">FOCUS 1 • WEIMAR REPUBLIC (1918–1929)</text>
      <rect x="42" y="118" width="17" height="11" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
      <text x="66" y="127" class="leg-item">Weimar Republic Borders (Post-1919)</text>
      <rect x="42" y="138" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="66" y="147" class="leg-item">Versailles Losses (Alsace-Lorraine, Corridor)</text>
      <rect x="42" y="158" width="17" height="11" fill="#fed7aa" stroke="#9a3412" stroke-width="1"/>
      <text x="66" y="167" class="leg-item">Demilitarised Rhineland &amp; 1923 Ruhr Zone</text>
      <line x1="42" y1="188" x2="76" y2="188" stroke="#1d4ed8" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="84" y="192" class="leg-item">1918 Kiel Mutiny &amp; Stresemann Diplomacy</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'CAMBRIDGE IGCSE (4HI1/01 Opt 3) • DEPTH STUDY B • PART 1: GERMANY & THE GROWTH OF DEMOCRACY, 1918–1929',
    title: 'From Weimar Germany to the Weimar Republic: Naval Power, Versailles & Recovery',
    pillText: 'FOCUS 1 • 1918–1929',
    footerLeft: 'Defeat in 1918 ended the Kaiser’s empire, stripping 13% of land before Stresemann stabilised Weimar by 1929.',
    footerSub: 'Reference Map: Kiel Naval Base, Ruhr Industrial Belt, Berlin, Weimar, Alsace-Lorraine, Polish Corridor & Locarno.',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, WEIMAR_MAIN_POLY, '#fef08a', '#92400e', 1.8),
    renderLandClippedZone(proj, base.landClipId, EAST_PRUSSIA_POLY, '#fef08a', '#92400e', 1.8),
    // Alsace-Lorraine ceded to France
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [6.1, 49.4],
        [7.7, 49.0],
        [7.6, 47.6],
        [6.8, 47.8],
      ],
      '#fecaca',
      '#991b1b',
      1.6,
    ),
    // Polish Corridor
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [17.8, 54.6],
        [18.9, 54.3],
        [18.8, 53.0],
        [16.9, 53.0],
      ],
      '#fecaca',
      '#991b1b',
      1.6,
    ),
    // Ruhr Industrial Belt
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [6.6, 51.6],
        [7.8, 51.6],
        [7.8, 51.1],
        [6.6, 51.1],
      ],
      '#fed7aa',
      '#9a3412',
      1.8,
    ),
  ].join('\n');

  const [nsX, nsY] = proj([7.2, 55.25]);
  const [bsX, bsY] = proj([17.4, 55.35]);
  const [frX, frY] = proj([4.2, 48.0]);
  const [plX, plY] = proj([20.2, 51.6]);

  const labelsSvg = `
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${bsX.toFixed(1)}" y="${bsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">BALTIC SEA</text>
    <text x="${frX.toFixed(1)}" y="${frY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">FRANCE</text>
    <text x="${plX.toFixed(1)}" y="${plY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">POLAND</text>
    ${renderCityDot(proj, 10.13, 54.32, 'Kiel', -14, -10, 'end', 4.3, '#1d4ed8')}
    ${renderCityDot(proj, 7.01, 51.45, 'Essen (Ruhr)', -14, 4, 'end', 4.3, '#b45309')}
    ${renderCityDot(proj, 13.4, 52.52, 'Berlin', 12, -10, 'start', 4.8, '#0f172a')}
    ${renderCityDot(proj, 11.33, 50.98, 'Weimar', 12, 4, 'start', 4.2, '#059669')}
    ${renderCityDot(proj, 11.58, 48.14, 'Munich', 12, 4, 'start', 4.2, '#b91c1c')}
    ${renderCityDot(proj, 18.65, 54.35, 'Danzig', 12, -10, 'start', 4.0, '#991b1b')}
    ${renderCityDot(proj, 8.8, 46.17, 'Locarno', 12, 4, 'start', 4.0, '#1d4ed8')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: 10.13,
      lat: 54.32,
      boxX: 910,
      boxY: 88,
      boxW: 458,
      color: '#1d4ed8',
      title: '1. Kiel Naval Base & 1918 Sailors’ Mutiny',
      sub: 'Nov 1918 naval mutiny at Kiel sparked the German Revolution and abdication',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 13.4,
      lat: 52.52,
      boxX: 910,
      boxY: 222,
      boxW: 458,
      color: '#0f172a',
      title: '2. Berlin: Kaiser’s Reichstag to Republic (1918–20)',
      sub: 'Abdication (Nov 1918), Spartacist Uprising (1919) & Kapp Putsch (1920)',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 7.01,
      lat: 51.45,
      boxX: 28,
      boxY: 465,
      boxW: 446,
      color: '#b45309',
      title: '3. Krupp Works & 1923 Ruhr Occupation',
      sub: 'Industrial heartland occupied by French & Belgian troops, fuelling hyperinflation',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: 8.8,
      lat: 46.17,
      boxX: 28,
      boxY: 642,
      boxW: 456,
      color: '#059669',
      title: '4. Stresemann’s Recovery: Locarno (1925) & Geneva',
      sub: 'Accepted western borders at Locarno, entered League (1926) & Dawes/Young Plans',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

function buildMap2() {
  const mapId = 'aqag2';
  const proj = makeProjection(4.5, 46.8, 22.0, 55.6, 12.2, [48.5, 53.5]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="28" y="84" width="322" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="42" y="106" class="leg-hdr">FOCUS 2 • DEPRESSION &amp; DICTATORSHIP (1929–34)</text>
      <rect x="42" y="118" width="17" height="11" fill="#fde68a" stroke="#92400e" stroke-width="1"/>
      <text x="66" y="127" class="leg-item">Weimar Germany in Great Depression</text>
      <rect x="42" y="138" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="66" y="147" class="leg-item">Heavy Unemployment &amp; Nazi Heartland Belts</text>
      <line x1="42" y1="168" x2="76" y2="168" stroke="#b91c1c" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="84" y="172" class="leg-item">Nazi Electoral &amp; Political Axis (Munich–Berlin)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'CAMBRIDGE IGCSE (4HI1/01 Opt 3) • DEPTH STUDY B • PART 2: GERMANY & THE DEPRESSION, 1929–1939',
    title: 'Collapse of Weimar Democracy & Hitler’s Consolidation of Dictatorship (1929–1939)',
    pillText: 'FOCUS 2 • 1929–1939',
    footerLeft: 'Mass unemployment of 6 million shattered Weimar coalitions, enabling backstairs intrigue and dictatorship by Aug 1934.',
    footerSub: 'Reference Map: Berlin Reichstag & Kroll Opera, Potsdam, Ruhr Industrial Cities, Nuremberg, Munich & Dachau (1933).',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, WEIMAR_MAIN_POLY, '#fde68a', '#92400e', 1.8),
    renderLandClippedZone(proj, base.landClipId, EAST_PRUSSIA_POLY, '#fde68a', '#92400e', 1.8),
    // Rural Protestant North/East Nazi strongholds
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [8.6, 54.8],
        [11.2, 54.4],
        [10.8, 53.3],
        [8.6, 53.6],
      ],
      '#fecaca',
      '#991b1b',
      1.4,
    ),
  ].join('\n');

  const routesSvg = renderPolyLine(
    proj,
    [
      [11.58, 48.14],
      [11.08, 49.45],
      [12.37, 51.34],
      [13.4, 52.52],
    ],
    '#b91c1c',
    3.0,
    '6,4',
    `arr_red_${mapId}`,
  );

  const [nsX, nsY] = proj([7.4, 54.85]);
  const [bsX, bsY] = proj([16.5, 55.1]);

  const labelsSvg = `
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${bsX.toFixed(1)}" y="${bsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">BALTIC SEA</text>
    ${renderCityDot(proj, 13.4, 52.52, 'Berlin (Reichstag)', 12, -10, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, 13.06, 52.4, 'Potsdam', -14, 10, 'end', 4.1, '#0f172a')}
    ${renderCityDot(proj, 9.99, 53.55, 'Hamburg', -14, 4, 'end', 4.2, '#b45309')}
    ${renderCityDot(proj, 6.96, 50.94, 'Cologne (Ruhr)', -14, 4, 'end', 4.2, '#b45309')}
    ${renderCityDot(proj, 11.08, 49.45, 'Nuremberg', -14, 4, 'end', 4.2, '#b91c1c')}
    ${renderCityDot(proj, 11.58, 48.14, 'Munich & Dachau', 12, 4, 'start', 4.3, '#b91c1c')}
    ${renderCityDot(proj, 19.3, 53.5, 'Neudeck (Hindenburg)', 12, 4, 'start', 4.0, '#1d4ed8')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: 6.96,
      lat: 50.94,
      boxX: 28,
      boxY: 365,
      boxW: 410,
      color: '#b45309',
      title: '1. Great Depression & 6 Million Unemployed',
      sub: 'US loan recalls after Oct 1929 shut factories across Ruhr & Hamburg',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 13.4,
      lat: 52.52,
      boxX: 906,
      boxY: 94,
      boxW: 462,
      color: '#b91c1c',
      title: '2. Berlin: Backstairs Intrigue & Enabling Act (1933)',
      sub: 'Chancellor (30 Jan), Reichstag Fire (27 Feb) & Enabling Act (23 Mar)',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 11.58,
      lat: 48.14,
      boxX: 906,
      boxY: 560,
      boxW: 462,
      color: '#991b1b',
      title: '3. Dachau (Mar 1933) & Bad Wiessee (June 1934)',
      sub: 'First SS camp opened near Munich; Ernst Röhm purged in Long Knives',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: 19.3,
      lat: 53.5,
      boxX: 906,
      boxY: 264,
      boxW: 462,
      color: '#1d4ed8',
      title: '4. Death of Hindenburg & Army Oath (Aug 1934)',
      sub: 'Hindenburg died at Neudeck; Hitler became Führer & soldiers swore personal oath',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

function buildMap3() {
  const mapId = 'aqag3';
  const proj = makeProjection(4.0, 46.2, 24.5, 55.8, 14.0, [48, 54]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="28" y="84" width="332" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="42" y="106" class="leg-hdr">FOCUS 3 &amp; 4 • NAZI GERMANY &amp; WAR (1939–1945)</text>
      <rect x="42" y="118" width="17" height="11" fill="#e2e8f0" stroke="#475569" stroke-width="1"/>
      <text x="66" y="127" class="leg-item">Pre-1938 German Reich Territory</text>
      <circle cx="50" cy="144" r="5" fill="#b91c1c" stroke="#fff" stroke-width="1.2"/>
      <text x="66" y="148" class="leg-item">Terror, Wannsee &amp; Deportation Sites</text>
      <circle cx="50" cy="166" r="5" fill="#1d4ed8" stroke="#fff" stroke-width="1.2"/>
      <text x="66" y="170" class="leg-item">Allied Bombing &amp; Resistance Centres</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'CAMBRIDGE IGCSE (4HI1/01 Opt 3) • DEPTH STUDY B • PART 3: EXPERIENCES OF GERMANS UNDER THE NAZIS, 1939–1945',
    title: 'Police State, Racial Persecution, Total War & German Resistance (1939–1945)',
    pillText: 'FOCUS 3 &amp; 4 • 1939–1945',
    footerLeft: 'Nazi rule combined propaganda and terror with the Final Solution, while wartime bombing and resistance tested the regime.',
    footerSub: 'Reference Map: Berlin & Wannsee, Nuremberg, Cologne (Edelweiss Pirates), Munich (White Rose), Dresden, Auschwitz & Wolf’s Lair.',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, WEIMAR_MAIN_POLY, '#e2e8f0', '#475569', 1.6),
    renderLandClippedZone(proj, base.landClipId, EAST_PRUSSIA_POLY, '#e2e8f0', '#475569', 1.6),
  ].join('\n');

  const [nsX, nsY] = proj([7.4, 55.1]);
  const [bsX, bsY] = proj([17.5, 55.1]);

  const labelsSvg = `
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${bsX.toFixed(1)}" y="${bsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">BALTIC SEA</text>
    ${renderCityDot(proj, 13.16, 52.43, 'Berlin & Wannsee', -14, -10, 'end', 4.6, '#b91c1c')}
    ${renderCityDot(proj, 11.08, 49.45, 'Nuremberg', -14, 4, 'end', 4.2, '#b91c1c')}
    ${renderCityDot(proj, 6.96, 50.94, 'Cologne', -14, 4, 'end', 4.3, '#1d4ed8')}
    ${renderCityDot(proj, 13.74, 51.05, 'Dresden', 12, 4, 'start', 4.2, '#1d4ed8')}
    ${renderCityDot(proj, 11.58, 48.14, 'Munich', -14, 4, 'end', 4.3, '#1d4ed8')}
    ${renderCityDot(proj, 19.2, 50.03, 'Auschwitz-Birkenau', -14, 14, 'end', 4.5, '#7f1d1d')}
    ${renderCityDot(proj, 21.49, 54.08, 'Wolf’s Lair', -14, -10, 'end', 4.3, '#1d4ed8')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: 6.96,
      lat: 50.94,
      boxX: 28,
      boxY: 375,
      boxW: 398,
      color: '#1d4ed8',
      title: '1. Cologne: Edelweiss Pirates & Allied Raids',
      sub: 'Working-class youth defied Hitler Youth; heavy bombing devastated Rhineland',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 11.58,
      lat: 48.14,
      boxX: 28,
      boxY: 642,
      boxW: 454,
      color: '#1d4ed8',
      title: '2. Munich: White Rose Group (1942–1943)',
      sub: 'Sophie & Hans Scholl printed anti-Nazi leaflets before execution in Feb 1943',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 21.49,
      lat: 54.08,
      boxX: 904,
      boxY: 94,
      boxW: 464,
      color: '#1d4ed8',
      title: '3. Wolf’s Lair: July Bomb Plot (20 July 1944)',
      sub: 'Colonel Claus von Stauffenberg’s briefcase bomb narrowly missed Hitler',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: 19.2,
      lat: 50.03,
      boxX: 892,
      boxY: 618,
      boxW: 476,
      color: '#7f1d1d',
      title: '4. Wannsee (Jan 1942) & The Final Solution',
      sub: 'SS coordinated industrial extermination across occupied Poland (6 million Jews)',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

async function main() {
  const specs = [
    { file: 'igcse_edexcel_germany_era_1_weimar_1918_1929.svg', build: buildMap1 },
    { file: 'igcse_edexcel_germany_era_2_rise_nazi_1929_1939.svg', build: buildMap2 },
    { file: 'igcse_edexcel_germany_era_3_wwii_occupied_1939_1945.svg', build: buildMap3 },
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
