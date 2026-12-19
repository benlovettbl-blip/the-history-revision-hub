/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Cambridge IGCSE History (0470/0977) — Option B: The Twentieth Century, c.1919–1989
 * (`cie_20c_core`)
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m seamless land vectors,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/cie_20c_core/atlas/cie_20c_core_era_1_versailles_league_1919_1936.svg
 *  - public/images/cie_20c_core/atlas/cie_20c_core_era_2_hitler_war_1935_1939.svg
 *  - public/images/cie_20c_core/atlas/cie_20c_core_era_3_cold_war_europe_1945_1989.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'cie_20c_core', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch',
  'gis_renders_cie_20c_core',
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
  [[8.2, 47.55], [7.6, 47.6], [7.8, 48.6], [8.45, 49.48], [8.25, 50.0], [7.59, 50.36], [6.96, 50.94], [6.77, 51.23], [6.1, 51.85], [4.1, 51.98]],
  [[8.5, 48.0], [10.0, 48.4], [12.1, 49.02], [13.45, 48.57], [16.37, 48.21], [19.04, 47.5], [20.46, 44.82]],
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

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, gratStep = [4, 4] }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const landClipId = `land_${mapId}`;
  const graticule = d3Geo.geoGraticule().step(gratStep)();
  const gratD = cleanPath(pathGen(graticule), 0.8);
  const riversSvg = MAJOR_RIVERS.map((r) => renderPolyLine(proj, r, '#60a5fa', 1.4)).join('');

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
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">CIE 0470/0977</text>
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
// MAP 1: Versailles & Early League Diplomacy (KT1–KT2, 1919–1936)
// ============================================================================
function buildMap1() {
  const mapId = 'cie1';
  const proj = makeConicProjection(-1.0, 38.5, 28.0, 61.5, 13.0, [44, 56]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="322" height="140" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">KEY TOPICS 1–2 • PEACE &amp; LEAGUE (1919–36)</text>
      <rect x="40" y="115" width="17" height="11" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Weimar Germany (Post-Versailles Borders)</text>
      <rect x="40" y="135" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">Territories Lost by Germany (13% of Land)</text>
      <rect x="40" y="155" width="17" height="11" fill="#fed7aa" stroke="#9a3412" stroke-width="1"/>
      <text x="64" y="164" class="leg-item">Demilitarised Rhineland &amp; Saar Basin</text>
      <rect x="40" y="175" width="17" height="11" fill="#d1fae5" stroke="#065f46" stroke-width="1"/>
      <text x="64" y="184" class="leg-item">New Successor States (Poland, Czechoslovakia)</text>
      <line x1="40" y1="204" x2="72" y2="204" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="4,2.5"/>
      <text x="80" y="208" class="leg-item">League HQ &amp; Key 1920s Dispute Sites</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'CAMBRIDGE IGCSE HISTORY (0470/0977) • KEY TOPICS 1 & 2: PEACE & LEAGUE',
    title: 'Treaty of Versailles & League of Nations Diplomacy Across Europe (1919–1936)',
    pillText: 'KT1–KT2 • 1919–1936',
    footerLeft: 'Versailles redrew European borders while Geneva faced early tests at Vilna (1920), Corfu (1923), and Bulgaria (1925).',
    footerSub: 'Reference Map: Versailles, Ruhr (1923), Geneva HQ, Aaland Islands, Vilna, Corfu & Bulgaria-Greece border.',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, WEIMAR_MAIN_POLY, '#fef08a', '#92400e', 1.7),
    renderLandClippedZone(proj, base.landClipId, EAST_PRUSSIA_POLY, '#fef08a', '#92400e', 1.7),
    renderLandClippedZone(proj, base.landClipId, [[6.0, 49.4], [7.8, 49.0], [7.6, 47.6], [6.8, 47.7], [6.2, 48.6]], '#fecaca', '#b91c1c', 1.8),
    renderLandClippedZone(proj, base.landClipId, [[17.6, 54.6], [19.0, 54.3], [19.1, 52.8], [17.7, 51.8], [16.5, 52.3], [17.2, 53.5]], '#fecaca', '#b91c1c', 1.8),
    renderLandClippedZone(proj, base.landClipId, [[6.1, 51.8], [7.8, 51.6], [8.3, 49.0], [7.6, 47.7], [6.6, 49.4]], '#fed7aa', '#c2410c', 1.7, '5,3'),
    renderLandClippedZone(proj, base.landClipId, [[12.2, 50.2], [14.8, 50.8], [18.8, 49.5], [22.2, 48.8], [19.0, 48.1], [16.8, 48.7], [14.0, 48.7]], '#d1fae5', '#065f46', 1.6),
  ].join('\n');

  const seaLabels = [
    { lon: 4.0, lat: 55.2, t: 'NORTH SEA' },
    { lon: 16.0, lat: 56.0, t: 'BALTIC SEA' },
  ].map((s) => {
    const [x, y] = proj([s.lon, s.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
  }).join('');

  const polLabels = [
    { lon: 2.2, lat: 46.8, t: 'FRANCE' },
    { lon: 11.4, lat: 52.0, t: 'GERMANY' },
    { lon: 18.8, lat: 50.6, t: 'POLAND' },
    { lon: 11.8, lat: 44.8, t: 'ITALY' },
  ].map((p) => {
    const [x, y] = proj([p.lon, p.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
  }).join('');

  const cities = [
    renderCityDot(proj, 2.35, 48.85, 'Paris', -8, -5, 'end'),
    renderCityDot(proj, 13.4, 52.52, 'Berlin', 8, 4),
    renderCityDot(proj, 21.01, 52.23, 'Warsaw', 8, 4, 'start'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 7.01, lat: 51.45, boxX: 26, boxY: 266, boxW: 300, color: '#c2410c',
      title: '1. Ruhr Valley Crisis (Jan 1923)', sub: 'French & Belgian occupation triggered hyperinflation',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 6.14, lat: 46.20, boxX: 26, boxY: 604, boxW: 308, color: '#1d4ed8',
      title: '2. Geneva: League HQ (1920)', sub: 'Assembly, Council, Health Committee & ILO',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 19.9, lat: 60.1, boxX: 980, boxY: 84, boxW: 382, color: '#047857',
      title: '3. Aaland Islands (1920–21)', sub: 'Peacefully awarded to Finland; Swedish rights kept',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 25.28, lat: 54.68, boxX: 980, boxY: 256, boxW: 382, color: '#b91c1c',
      title: '4. Vilna Dispute (1920)', sub: 'Poland kept Lithuanian capital; France blocked action',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 19.92, lat: 39.62, boxX: 420, boxY: 696, boxW: 356, color: '#b91c1c',
      title: '5. Corfu Crisis (1923)', sub: 'Mussolini bypassed Geneva; Greece paid 50m lire',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 23.32, lat: 42.7, boxX: 960, boxY: 626, boxW: 402, color: '#047857',
      title: '6. Bulgaria–Greece Border (1925)', sub: 'League halted invasion quickly; Greece fined £45,000',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: Collapse of International Peace & Road to War (KT3, 1935–1939)
// ============================================================================
function buildMap2() {
  const mapId = 'cie2';
  const proj = makeConicProjection(-4.5, 42.0, 33.5, 57.5, 13.0, [46, 54]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="320" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">KEY TOPIC 3 • ROAD TO WAR (1935–1939)</text>
      <rect x="40" y="115" width="17" height="11" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Nazi Germany (1935 Borders)</text>
      <rect x="40" y="135" width="17" height="11" fill="#fed7aa" stroke="#c2410c" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">Anschluss: Austria Absorbed (Mar 1938)</text>
      <rect x="40" y="155" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="64" y="164" class="leg-item">Czechoslovakia (1938–39) &amp; Poland (Sep 1939)</text>
      <line x1="40" y1="184" x2="72" y2="184" stroke="#7c3aed" stroke-width="2.5" stroke-dasharray="6,4"/>
      <text x="80" y="188" class="leg-item">Secret Nazi–Soviet Partition Line (Aug 1939)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'CAMBRIDGE IGCSE HISTORY (0470/0977) • KEY TOPIC 3: COLLAPSE OF PEACE',
    title: 'Hitler’s Foreign Policy, Munich Appeasement & the Outbreak of War (1935–1939)',
    pillText: 'KT3 • 1935–1939',
    footerLeft: 'Each unpunished step—Rhineland, Austria, Munich, Prague—emboldened Hitler until the Nazi–Soviet Pact triggered war.',
    footerSub: 'Reference Map: Saar (1935), Rhineland (1936), Guernica (1937), Anschluss & Munich (1938), Prague, Moscow & Poland (1939).',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, WEIMAR_MAIN_POLY, '#fef08a', '#92400e', 1.6),
    renderLandClippedZone(proj, base.landClipId, EAST_PRUSSIA_POLY, '#fef08a', '#92400e', 1.6),
    renderLandClippedZone(proj, base.landClipId, [[9.6, 47.4], [13.8, 48.6], [17.0, 48.1], [16.2, 46.8], [13.5, 46.6], [10.4, 46.8]], '#fed7aa', '#c2410c', 1.7),
    renderLandClippedZone(proj, base.landClipId, [[12.2, 50.2], [14.8, 50.8], [18.8, 49.5], [22.0, 48.8], [19.0, 48.1], [16.8, 48.7], [14.0, 48.7]], '#fecaca', '#b91c1c', 1.7),
    renderLandClippedZone(proj, base.landClipId, [[17.6, 54.5], [22.8, 53.5], [23.5, 50.2], [19.0, 49.5], [16.4, 51.8], [16.8, 53.5]], '#fecaca', '#991b1b', 1.7),
    renderPolyLine(proj, [[11.0, 51.4], [7.2, 50.8]], '#b91c1c', 2.6, '', `arr_red_${mapId}`),
    renderPolyLine(proj, [[12.0, 48.6], [15.5, 48.1]], '#b91c1c', 2.6, '', `arr_red_${mapId}`),
    renderPolyLine(proj, [[13.2, 50.7], [14.4, 50.1]], '#b91c1c', 2.6, '', `arr_red_${mapId}`),
    renderPolyLine(proj, [[16.2, 52.3], [20.5, 52.2]], '#b91c1c', 2.9, '', `arr_red_${mapId}`),
    renderPolyLine(proj, [[23.2, 54.0], [22.8, 52.2], [23.6, 49.6]], '#7c3aed', 2.6, '6,4'),
  ].join('\n');

  const polLabels = [
    { lon: 1.5, lat: 47.0, t: 'FRANCE' },
    { lon: 11.4, lat: 52.2, t: 'GERMANY' },
    { lon: 28.0, lat: 53.5, t: 'USSR' },
    { lon: 11.4, lat: 44.8, t: 'ITALY' },
  ].map((p) => {
    const [x, y] = proj([p.lon, p.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
  }).join('');

  const cities = [
    renderCityDot(proj, -0.12, 51.5, 'London', -8, 4, 'end'),
    renderCityDot(proj, 2.35, 48.85, 'Paris', -8, 4, 'end'),
    renderCityDot(proj, 13.4, 52.52, 'Berlin', 8, -5),
    renderCityDot(proj, 11.58, 48.13, 'Munich', -8, 4, 'end'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 6.96, lat: 50.94, boxX: 26, boxY: 264, boxW: 300, color: '#b45309',
      title: '1. Saar (1935) & Rhineland (Mar 36)', sub: '90% Saar vote; Hitler marched in unopposed',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: -2.68, lat: 43.31, boxX: 26, boxY: 590, boxW: 318, color: '#991b1b',
      title: '2. Guernica / Spanish Civil War (1937)', sub: 'Luftwaffe Condor Legion tested dive-bombing',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 16.37, lat: 48.21, boxX: 520, boxY: 702, boxW: 332, color: '#c2410c',
      title: '3. Anschluss with Austria (Mar 1938)', sub: 'Schuschnigg forced out; rigged 99.7% ballot',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 14.43, lat: 50.08, boxX: 970, boxY: 620, boxW: 392, color: '#b91c1c',
      title: '4. Munich (Sep 38) & Prague (Mar 39)', sub: 'Sudetenland ceded; March 1939 ended Appeasement',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 31.5, lat: 55.2, boxX: 978, boxY: 84, boxW: 384, color: '#6d28d9',
      title: '5. Nazi–Soviet Pact (23 Aug 1939)', sub: 'Hitler & Stalin secretly agreed to partition Poland',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 21.01, lat: 52.23, boxX: 978, boxY: 360, boxW: 384, color: '#991b1b',
      title: '6. Invasion of Poland (1 Sep 1939)', sub: 'Britain & France declared war on 3 September 1939',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: Cold War Europe & Collapse of Soviet Control (KT4 & KT6, 1945–1989)
// ============================================================================
function buildMap3() {
  const mapId = 'cie3';
  const proj = makeConicProjection(-2.0, 42.5, 39.5, 58.0, 17.5, [46, 54]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="320" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">KEY TOPICS 4 &amp; 6 • COLD WAR EUROPE</text>
      <rect x="40" y="115" width="17" height="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Western Bloc / NATO Members (1949)</text>
      <rect x="40" y="135" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">Eastern Bloc / Warsaw Pact (1955–89)</text>
      <line x1="40" y1="160" x2="72" y2="160" stroke="#7f1d1d" stroke-width="3.2" stroke-dasharray="6,3"/>
      <text x="80" y="164" class="leg-item">The Iron Curtain (Divided Europe, 1946–89)</text>
      <circle cx="50" cy="184" r="5" fill="#0f172a"/>
      <text x="64" y="188" class="leg-item">Flashpoints: Berlin, Hungary, Prague, Gdańsk</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'CAMBRIDGE IGCSE HISTORY (0470/0977) • KEY TOPICS 4 & 6: COLD WAR EUROPE',
    title: 'Divided Europe: Iron Curtain, Soviet Crises & the Peaceful Revolutions (1945–1989)',
    pillText: 'KT4 & KT6 • 1945–1989',
    footerLeft: 'From Yalta (1945) to the Berlin Wall (1989), Europe was split by rival alliances until people power ended Soviet rule.',
    footerSub: 'Reference Map: Yalta, Potsdam, Berlin (1948/61/89), Budapest (1956), Prague (1968), Gdańsk / Solidarity (1980–89).',
    legendHtml,
  });

  const zonesSvg = [
    // Western bloc highlights (France, West Germany, UK)
    renderLandClippedZone(proj, base.landClipId, [[-4.8, 48.5], [2.5, 51.0], [7.8, 49.0], [7.2, 43.2], [-1.8, 43.3]], '#dbeafe', '#1d4ed8', 1.2),
    renderLandClippedZone(proj, base.landClipId, [[6.1, 51.5], [10.6, 54.4], [11.2, 50.2], [13.4, 48.5], [10.0, 47.4], [7.6, 47.6], [6.2, 49.6]], '#dbeafe', '#1d4ed8', 1.5),
    // Eastern bloc Warsaw Pact (GDR, Poland, Czechoslovakia, Hungary, Romania, Bulgaria)
    renderLandClippedZone(proj, base.landClipId, [[10.8, 54.4], [14.4, 53.9], [14.8, 51.0], [12.1, 50.3], [11.0, 51.5], [10.6, 53.5]], '#fecaca', '#991b1b', 1.6),
    renderLandClippedZone(proj, base.landClipId, [[14.4, 53.9], [23.5, 54.0], [23.8, 49.4], [18.8, 49.5], [14.8, 51.0]], '#fecaca', '#991b1b', 1.6),
    renderLandClippedZone(proj, base.landClipId, [[12.2, 50.2], [14.8, 50.8], [18.8, 49.5], [22.2, 48.8], [19.0, 48.1], [16.8, 48.7], [14.0, 48.7]], '#fecaca', '#991b1b', 1.5),
    renderLandClippedZone(proj, base.landClipId, [[16.4, 48.1], [22.7, 48.3], [22.4, 46.2], [17.0, 46.0]], '#fecaca', '#991b1b', 1.5),
    renderLandClippedZone(proj, base.landClipId, [[22.4, 48.2], [29.5, 45.2], [28.0, 43.8], [22.4, 44.5]], '#fecaca', '#991b1b', 1.3),
    // Iron Curtain heavy dashed line
    renderPolyLine(proj, [[10.7, 54.2], [10.9, 52.0], [11.8, 50.2], [13.7, 48.8], [16.6, 48.1], [16.4, 46.8], [13.6, 45.8]], '#7f1d1d', 3.4, '7,3.5'),
  ].join('\n');

  const polLabels = [
    { lon: 2.0, lat: 47.0, t: 'FRANCE' },
    { lon: 8.6, lat: 50.4, t: 'FRG' },
    { lon: 12.6, lat: 51.9, t: 'GDR' },
    { lon: 18.4, lat: 52.1, t: 'POLAND' },
    { lon: 29.5, lat: 53.0, t: 'USSR' },
  ].map((p) => {
    const [x, y] = proj([p.lon, p.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
  }).join('');

  const cities = [
    renderCityDot(proj, 2.35, 48.85, 'Paris', -8, 4, 'end'),
    renderCityDot(proj, 21.01, 52.23, 'Warsaw', 8, 4),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 13.4, lat: 52.52, boxX: 26, boxY: 256, boxW: 332, color: '#1d4ed8',
      title: '1. Potsdam & Berlin (1945/48/61/89)', sub: 'Potsdam clash, Airlift, Wall & peaceful fall in 1989',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 18.65, lat: 54.35, boxX: 560, boxY: 84, boxW: 344, color: '#b45309',
      title: '2. Gdańsk: Solidarity (1980–89)', sub: 'Lech Walesa’s union won free 1989 elections',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 14.43, lat: 50.08, boxX: 26, boxY: 632, boxW: 332, color: '#991b1b',
      title: '3. Prague Spring (1968)', sub: 'Dubček crushed by Warsaw Pact tanks (Aug 68)',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 19.04, lat: 47.5, boxX: 460, boxY: 678, boxW: 342, color: '#991b1b',
      title: '4. Budapest / Hungary (1956 & 1989)', sub: '1956 rising crushed; 1989 border fence opened',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 34.16, lat: 44.5, boxX: 956, boxY: 536, boxW: 396, color: '#475569',
      title: '5. Yalta Conference (Feb 1945)', sub: 'Big Three promised free elections in Europe',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 37.6, lat: 55.75, boxX: 970, boxY: 84, boxW: 392, color: '#0f172a',
      title: '6. Moscow: Brezhnev & Sinatra Doctrines', sub: '1968 tank doctrine reversed by Gorbachev in 1989',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + polLabels + cities + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { name: 'cie_20c_core_era_1_versailles_league_1919_1936', build: buildMap1 },
    { name: 'cie_20c_core_era_2_hitler_war_1935_1939', build: buildMap2 },
    { name: 'cie_20c_core_era_3_cold_war_europe_1945_1989', build: buildMap3 },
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
  console.log('\n✅ All 3 Cambridge 0470 d3-geo Era Atlases compiled & verified!');
}

main().catch((err) => {
  console.error('❌ GIS Atlas compilation failed:', err);
  process.exit(1);
});
