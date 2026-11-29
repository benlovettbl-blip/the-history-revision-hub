/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * AQA GCSE (9–1) History Paper 1 Sec B (8145/1B/B):
 * Conflict and Tension: The Inter-War Years, 1918–1939 (`aqa_conflict_interwar`)
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m seamless land vectors,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_1_versailles_1919.svg
 *  - public/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_2_league_crises_1920_1936.svg
 *  - public/images/aqa_conflict_interwar/atlas/aqa_conflict_interwar_era_3_road_to_war_1935_1939.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_interwar', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\5fd903ed-8895-405e-897d-dbb2f9a1bb1b\\scratch',
  'gis_renders_aqa_conflict_interwar',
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

function makeConicProjection(lonMin, latMin, lonMax, latMax, centerLon = 13.0, parallels = [46, 54]) {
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

function makeGlobalRegionProjection(lonMin, latMin, lonMax, latMax) {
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
    .geoEquirectangular()
    .fitExtent(
      [
        [24, MAP_TOP + 16],
        [W - 24, MAP_BOT - 16],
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
  // Danube
  [[8.5, 48.0], [10.0, 48.4], [12.1, 49.02], [13.45, 48.57], [16.37, 48.21], [19.04, 47.5], [20.46, 44.82]],
  // Vistula
  [[19.0, 49.7], [19.94, 50.06], [21.01, 52.23], [18.65, 54.35]],
];

const WEIMAR_MAIN_POLY = [
  [8.6, 54.9], [9.8, 54.8], [10.8, 54.4], [12.1, 54.2], [14.2, 53.9], [16.2, 54.4],
  [17.8, 54.7], [17.9, 54.0], [16.9, 53.1], [15.8, 52.3], [16.8, 51.6], [18.5, 50.4],
  [17.6, 50.0], [15.5, 50.8], [13.8, 50.7], [12.2, 50.2], [13.8, 48.8], [12.9, 47.6],
  [10.2, 47.4], [7.6, 47.6], [8.2, 49.0], [6.4, 49.5], [6.1, 50.8], [7.1, 52.6],
  [7.2, 53.5], [8.5, 53.9],
];

const EAST_PRUSSIA_POLY = [
  [19.2, 54.3], [21.1, 55.3], [22.7, 54.9], [22.6, 53.9], [20.4, 53.2], [18.9, 53.7],
];

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, gratStep = [4, 4], includeRivers = true }) {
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
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.2px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 900; fill: #334155; letter-spacing: 1.1px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.5px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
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
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/1B/B</text>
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
// MAP 1: Versailles & Paris Peace Territorial Changes (1919–1920)
// ============================================================================
function buildMap1() {
  const mapId = 'aqac1';
  const proj = makeConicProjection(0.0, 44.5, 25.0, 56.2, 12.5, [46, 54]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="320" height="140" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 1 • PARIS PEACE SETTLEMENT (1919–20)</text>
      <rect x="40" y="115" width="17" height="11" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Weimar Germany (1919 Post-Versailles Borders)</text>
      <rect x="40" y="135" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">Territories Lost by Germany (13% of Land)</text>
      <rect x="40" y="155" width="17" height="11" fill="#fed7aa" stroke="#9a3412" stroke-width="1"/>
      <text x="64" y="164" class="leg-item">Demilitarised Rhineland &amp; League Saar Basin</text>
      <rect x="40" y="175" width="17" height="11" fill="#d1fae5" stroke="#065f46" stroke-width="1"/>
      <text x="64" y="184" class="leg-item">New Successor States (Poland, Czechoslovakia)</text>
      <line x1="40" y1="204" x2="72" y2="204" stroke="#b91c1c" stroke-width="2.5" stroke-dasharray="4,2.5"/>
      <text x="80" y="208" class="leg-item">Ban on Anschluss (Germany &amp; Austria split)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/B) • PART 1: PEACEMAKING, 1918–1919',
    title: 'Treaty of Versailles & the Wider Paris Peace Settlement: Redrawing Europe (1919–1920)',
    pillText: 'PART 1 • 1918–1919',
    footerLeft: 'Versailles stripped 13% of German territory, demilitarised the Rhineland, and carved new states from defeated empires.',
    footerSub: 'Reference Map: Versailles, Alsace-Lorraine, Saar, Rhineland, Polish Corridor, Danzig, Upper Silesia, Saint-Germain & Trianon.',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, WEIMAR_MAIN_POLY, '#fef08a', '#92400e', 1.7),
    renderLandClippedZone(proj, base.landClipId, EAST_PRUSSIA_POLY, '#fef08a', '#92400e', 1.7),
    // Alsace-Lorraine
    renderLandClippedZone(proj, base.landClipId, [[6.0, 49.4], [7.8, 49.0], [7.6, 47.6], [6.8, 47.7], [6.2, 48.6]], '#fecaca', '#b91c1c', 1.8),
    // Polish Corridor + Posen
    renderLandClippedZone(proj, base.landClipId, [[17.6, 54.6], [19.0, 54.3], [19.1, 52.8], [17.7, 51.8], [16.5, 52.3], [17.2, 53.5]], '#fecaca', '#b91c1c', 1.8),
    // Demilitarised Rhineland strip
    renderLandClippedZone(proj, base.landClipId, [[6.1, 51.8], [7.8, 51.6], [8.3, 49.0], [7.6, 47.7], [6.6, 49.4]], '#fed7aa', '#c2410c', 1.7, '5,3'),
    // Czechoslovakia (new state)
    renderLandClippedZone(proj, base.landClipId, [[12.2, 50.2], [14.8, 50.8], [18.8, 49.5], [22.2, 48.8], [19.0, 48.1], [16.8, 48.7], [14.0, 48.7]], '#d1fae5', '#065f46', 1.6),
    // Austria (forbidden Anschluss)
    renderLandClippedZone(proj, base.landClipId, [[9.6, 47.4], [13.8, 48.6], [17.0, 48.1], [16.2, 46.8], [13.5, 46.6], [10.4, 46.8]], '#e0e7ff', '#3730a3', 1.6),
  ].join('\n');

  const seaLabels = [
    { lon: 4.5, lat: 55.3, t: 'NORTH SEA' },
    { lon: 16.5, lat: 55.6, t: 'BALTIC SEA' },
  ]
    .map((s) => {
      const [x, y] = proj([s.lon, s.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
    })
    .join('');

  const polLabels = [
    { lon: 2.5, lat: 46.8, t: 'FRANCE' },
    { lon: 11.4, lat: 52.0, t: 'GERMANY' },
    { lon: 21.8, lat: 52.6, t: 'POLAND' },
    { lon: 21.0, lat: 54.1, t: 'EAST PRUSSIA' },
    { lon: 19.8, lat: 47.55, t: 'HUNGARY' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, 13.4, 52.52, 'Berlin', 8, 4),
    renderCityDot(proj, 14.43, 50.08, 'Prague', 8, 4),
    renderCityDot(proj, 21.01, 52.23, 'Warsaw', -8, 15, 'end'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 2.12, lat: 48.8, boxX: 26, boxY: 368, boxW: 288, color: '#1d4ed8',
      title: '1. Paris & Versailles (Jun 1919)', sub: 'Big Three impose Diktat, Article 231 & £6.6bn',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 6.95, lat: 49.24, boxX: 26, boxY: 642, boxW: 298, color: '#b91c1c',
      title: '2. Alsace-Lorraine & Saar Basin', sub: 'Returned to France; Saar under League for 15 yrs',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 6.96, lat: 50.94, boxX: 26, boxY: 254, boxW: 290, color: '#c2410c',
      title: '3. Demilitarised Rhineland', sub: 'No German troops or forts; 100,000 army limit',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 18.65, lat: 54.35, boxX: 980, boxY: 84, boxW: 382, color: '#991b1b',
      title: '4. Polish Corridor & Free City of Danzig', sub: 'Gave Poland sea access; split East Prussia from Reich',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 18.5, lat: 50.3, boxX: 1010, boxY: 424, boxW: 352, color: '#047857',
      title: '5. Upper Silesia & New States', sub: '1921 League plebiscite; Czechoslovakia & Poland born',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 16.37, lat: 48.21, boxX: 980, boxY: 642, boxW: 382, color: '#4338ca',
      title: '6. Saint-Germain (1919) & Trianon (1920)', sub: 'Austria-Hungary dismantled; Anschluss strictly banned',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: League of Nations Diplomacy, Manchuria & Abyssinia (1920–1936)
// ============================================================================
function buildMap2() {
  const mapId = 'aqac2';
  const proj = makeGlobalRegionProjection(-8, 2, 142, 64);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="544" width="336" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="565" class="leg-hdr">PART 2 • LEAGUE OF NATIONS (1920–1936)</text>
      <circle cx="48" cy="583" r="6" fill="#047857"/>
      <text x="64" y="587" class="leg-item">1920s Successes (Aaland, Upper Silesia, Bulgaria)</text>
      <circle cx="48" cy="604" r="6" fill="#1d4ed8"/>
      <text x="64" y="608" class="leg-item">Geneva HQ &amp; Outside Diplomacy (Locarno 1925)</text>
      <circle cx="48" cy="625" r="6" fill="#b91c1c"/>
      <text x="64" y="629" class="leg-item">Major Aggression (Manchuria 1931, Abyssinia 1935)</text>
      <line x1="40" y1="650" x2="72" y2="650" stroke="#b91c1c" stroke-width="2.6" marker-end="url(#arr_red_${mapId})"/>
      <text x="80" y="654" class="leg-item">Japanese &amp; Italian Invasion Routes</text>
      <text x="40" y="677" class="callout-sub">Note: USA stayed outside the League throughout 1920–39.</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/B) • PART 2: THE LEAGUE OF NATIONS & INTERNATIONAL PEACE, 1920–1936',
    title: 'Global Collective Security Tested: Geneva, Corfu, Manchuria (1931–33) & Abyssinia (1935–36)',
    pillText: 'PART 2 • 1920–1936',
    footerLeft: 'Without the USA or an army, the League settled minor 1920s disputes but collapsed when Japan and Italy invaded.',
    footerSub: 'Reference Map: Geneva HQ, Aaland Islands, Vilna, Corfu, Bulgaria, Suez Canal, Abyssinia (Ethiopia) & Manchuria.',
    legendHtml,
    gratStep: [15, 15],
    includeRivers: false,
  });

  // Highlight Manchuria and Abyssinia zones
  const zonesSvg = [
    // Manchuria
    renderLandClippedZone(proj, base.landClipId, [[118, 50], [134, 48], [130, 40], [120, 40], [116, 44]], '#fecaca', '#991b1b', 2.0),
    // Abyssinia (Ethiopia)
    renderLandClippedZone(proj, base.landClipId, [[35, 14.5], [43, 12], [47, 8], [41, 4], [34, 6]], '#fecaca', '#991b1b', 2.0),
    // Italian invasion route via Suez Canal to Abyssinia
    renderPolyLine(proj, [[15.5, 38.0], [32.3, 31.2], [39.5, 16.0], [38.7, 9.0]], '#b91c1c', 2.8, '6,3', `arr_red_${mapId}`),
    // Japanese invasion route from Korea/Japan into Manchuria
    renderPolyLine(proj, [[135.0, 35.0], [127.0, 37.5], [123.4, 41.8]], '#b91c1c', 2.8, '6,3', `arr_red_${mapId}`),
  ].join('\n');

  const seaLabels = [
    { lon: 18, lat: 34.5, t: 'MEDITERRANEAN' },
    { lon: 68, lat: 14, t: 'INDIAN OCEAN' },
    { lon: 138, lat: 24, t: 'PACIFIC' },
  ]
    .map((s) => {
      const [x, y] = proj([s.lon, s.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
    })
    .join('');

  const polLabels = [
    { lon: 62, lat: 57, t: 'USSR (JOINED 1934)' },
    { lon: 102, lat: 34, t: 'CHINA' },
    { lon: 138, lat: 37, t: 'JAPAN' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 6.14, lat: 46.2, boxX: 26, boxY: 224, boxW: 274, color: '#1d4ed8',
      title: '1. Geneva League HQ & Locarno', sub: 'Assembly, Council & 1925 diplomacy',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 20.0, lat: 60.2, boxX: 26, boxY: 84, boxW: 320, color: '#047857',
      title: '2. Aaland Islands (1921) & Vilna (1920)', sub: 'Peaceful Finland ruling; Poland kept Vilna',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 21.5, lat: 40.5, boxX: 396, boxY: 84, boxW: 334, color: '#b45309',
      title: '3. Corfu (1923) & Bulgaria (1925)', sub: 'Mussolini bullied Greece; League halted Greece',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 32.3, lat: 30.5, boxX: 402, boxY: 466, boxW: 320, color: '#991b1b',
      title: '4. Suez Canal Left Open (1935)', sub: 'Britain & France feared war with Mussolini',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 38.75, lat: 9.03, boxX: 432, boxY: 660, boxW: 374, color: '#b91c1c',
      title: '5. Abyssinian Crisis (1935–36)', sub: 'No oil ban, Hoare-Laval Pact & Haile Selassie plea',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 123.43, lat: 41.8, boxX: 970, boxY: 84, boxW: 392, color: '#b91c1c',
      title: '6. Manchurian Crisis (1931–33)', sub: 'Mukden Incident, Lytton Report (1932), Japan exits',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: Hitler's Expansion, Appeasement & the Road to War (1935–1939)
// ============================================================================
function buildMap3() {
  const mapId = 'aqac3';
  const proj = makeConicProjection(-6.0, 41.8, 34.0, 56.8, 13.5, [45, 53]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="320" height="150" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 3 • ROAD TO WORLD WAR II (1935–39)</text>
      <rect x="40" y="115" width="17" height="11" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Germany (1935) + Saar &amp; Rhineland (1935–36)</text>
      <rect x="40" y="135" width="17" height="11" fill="#fed7aa" stroke="#9a3412" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">Anschluss (Mar 38) &amp; Sudetenland (Sep 38)</text>
      <rect x="40" y="155" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="64" y="164" class="leg-item">Prague (Mar 39) &amp; Poland Invaded (Sep 39)</text>
      <line x1="40" y1="186" x2="72" y2="186" stroke="#b91c1c" stroke-width="2.8" marker-end="url(#arr_red_${mapId})"/>
      <text x="80" y="190" class="leg-item">German Expansion Steps (1936–1939)</text>
      <line x1="40" y1="210" x2="72" y2="210" stroke="#7c3aed" stroke-width="2.5" stroke-dasharray="5,3"/>
      <text x="80" y="214" class="leg-item">Nazi-Soviet Secret Partition Line (Aug 1939)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/B) • PART 3: THE ORIGINS & OUTBREAK OF THE SECOND WORLD WAR, 1933–1939',
    title: 'Hitler’s Step-by-Step Expansion, Munich Appeasement & the Outbreak of War (1935–1939)',
    pillText: 'PART 3 • 1933–1939',
    footerLeft: 'Each unpunished gamble—Rhineland, Austria, Munich, Prague—emboldened Hitler until the Nazi-Soviet Pact triggered war.',
    footerSub: 'Reference Map: Saar (1935), Rhineland (1936), Guernica (1937), Austria & Munich (1938), Prague, Moscow & Poland (1939).',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, WEIMAR_MAIN_POLY, '#fef08a', '#92400e', 1.6),
    renderLandClippedZone(proj, base.landClipId, EAST_PRUSSIA_POLY, '#fef08a', '#92400e', 1.6),
    // Austria (Anschluss Mar 1938)
    renderLandClippedZone(proj, base.landClipId, [[9.6, 47.4], [13.8, 48.6], [17.0, 48.1], [16.2, 46.8], [13.5, 46.6], [10.4, 46.8]], '#fed7aa', '#c2410c', 1.7),
    // Czechoslovakia (Sudetenland Sep 38 + Prague Mar 39)
    renderLandClippedZone(proj, base.landClipId, [[12.2, 50.2], [14.8, 50.8], [18.8, 49.5], [22.0, 48.8], [19.0, 48.1], [16.8, 48.7], [14.0, 48.7]], '#fecaca', '#b91c1c', 1.7),
    // Western Poland (invaded 1 Sep 1939)
    renderLandClippedZone(proj, base.landClipId, [[17.6, 54.5], [22.8, 53.5], [23.5, 50.2], [19.0, 49.5], [16.4, 51.8], [16.8, 53.5]], '#fecaca', '#991b1b', 1.7),
    // Expansion arrows
    renderPolyLine(proj, [[11.0, 51.4], [7.2, 50.8]], '#b91c1c', 2.6, '', `arr_red_${mapId}`), // Rhineland
    renderPolyLine(proj, [[12.0, 48.6], [15.5, 48.1]], '#b91c1c', 2.6, '', `arr_red_${mapId}`), // Austria
    renderPolyLine(proj, [[13.2, 50.7], [14.4, 50.1]], '#b91c1c', 2.6, '', `arr_red_${mapId}`), // Prague
    renderPolyLine(proj, [[16.2, 52.3], [20.5, 52.2]], '#b91c1c', 2.9, '', `arr_red_${mapId}`), // Poland
    // Secret Nazi-Soviet partition line across Poland
    renderPolyLine(proj, [[23.2, 54.0], [22.8, 52.2], [23.6, 49.6]], '#7c3aed', 2.6, '6,4'),
  ].join('\n');

  const polLabels = [
    { lon: 1.5, lat: 47.0, t: 'FRANCE' },
    { lon: 11.4, lat: 52.2, t: 'GERMANY' },
    { lon: 28.0, lat: 53.5, t: 'USSR' },
    { lon: 12.2, lat: 43.2, t: 'ITALY' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, -0.12, 51.5, 'London', -8, 4, 'end'),
    renderCityDot(proj, 2.35, 48.85, 'Paris', -8, 4, 'end'),
    renderCityDot(proj, 13.4, 52.52, 'Berlin', 8, -5),
    renderCityDot(proj, 11.58, 48.13, 'Munich', -8, 4, 'end'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 6.96, lat: 50.94, boxX: 26, boxY: 274, boxW: 296, color: '#b45309',
      title: '1. Saar (1935) & Rhineland (Mar 36)', sub: '90% Saar vote; Hitler marched in unopposed',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: -2.68, lat: 43.31, boxX: 26, boxY: 642, boxW: 316, color: '#991b1b',
      title: '2. Guernica / Spanish Civil War (1937)', sub: 'Luftwaffe Condor Legion tested Blitzkrieg bombing',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 16.37, lat: 48.21, boxX: 520, boxY: 678, boxW: 332, color: '#c2410c',
      title: '3. Anschluss with Austria (Mar 1938)', sub: 'Schuschnigg forced out; 99.7% rigged plebiscite',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 14.43, lat: 50.08, boxX: 970, boxY: 620, boxW: 392, color: '#b91c1c',
      title: '4. Munich (Sep 38) & Prague (Mar 39)', sub: 'Sudetenland ceded; March 1939 ended Appeasement',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 31.5, lat: 55.2, boxX: 978, boxY: 84, boxW: 384, color: '#6d28d9',
      title: '5. Nazi-Soviet Pact (23 Aug 1939)', sub: 'Hitler & Stalin secretly agreed to partition Poland',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 21.01, lat: 52.23, boxX: 978, boxY: 360, boxW: 384, color: '#991b1b',
      title: '6. Invasion of Poland (1 Sep 1939)', sub: 'Britain & France declared war on 3 September 1939',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + polLabels + cities + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { name: 'aqa_conflict_interwar_era_1_versailles_1919', build: buildMap1 },
    { name: 'aqa_conflict_interwar_era_2_league_crises_1920_1936', build: buildMap2 },
    { name: 'aqa_conflict_interwar_era_3_road_to_war_1935_1939', build: buildMap3 },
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
  console.log('\n✅ All 3 AQA Conflict & Tension d3-geo Era Atlases compiled & verified!');
}

main().catch((err) => {
  console.error('❌ GIS Atlas compilation failed:', err);
  process.exit(1);
});
