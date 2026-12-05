/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * AQA GCSE (9–1) History Paper 1 Sec B (8145/1B/C):
 * Conflict and Tension between East and West, 1945–1972 (`aqa_cold_war`)
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m land vectors,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/aqa_cold_war/atlas/aqa_cold_war_era_1_divided_europe_1945_1949.svg
 *  - public/images/aqa_cold_war/atlas/aqa_cold_war_era_2_asia_korea_vietnam_1949_1960.svg
 *  - public/images/aqa_cold_war/atlas/aqa_cold_war_era_3_cuba_prague_detente_1961_1972.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_cold_war', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\f038aac3-9ced-4d2d-95b4-11da47873889\\scratch',
  'gis_renders_aqa_cold_war',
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

function makeConicProjection(lonMin, latMin, lonMax, latMax, centerLon = 15.0, parallels = [44, 54]) {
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

function makeEquirectProjection(lonMin, latMin, lonMax, latMax) {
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

function renderPolyLine(proj, coords, color, width = 2.6, dash = '', markerEnd = '') {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderLandClippedZone(proj, clipId, ringCoords, fill, stroke, width = 1.7, dash = '') {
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

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, gratStep = [6, 6] }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const landClipId = `land_${mapId}`;
  const graticule = d3Geo.geoGraticule().step(gratStep)();
  const gratD = cleanPath(pathGen(graticule), 0.8);

  return {
    frameClipId,
    landClipId,
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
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
    <path d="${landPathD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>`,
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
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/1B/C</text>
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
// MAP 1: Divided Europe, Iron Curtain, Yugoslavia & Berlin Airlift (1945–1949)
// ============================================================================
function buildMap1() {
  const mapId = 'aqacw1';
  const proj = makeConicProjection(-4.0, 37.5, 39.0, 56.5, 16.5, [42, 52]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="334" height="142" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 1 • DIVIDED EUROPE (1945–1949)</text>
      <rect x="40" y="115" width="17" height="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Western Europe (Marshall Aid &amp; NATO 1949)</text>
      <rect x="40" y="135" width="17" height="11" fill="#fecaca" stroke="#b91c1c" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">Soviet Bloc Satellite States (Cominform/Comecon)</text>
      <rect x="40" y="155" width="17" height="11" fill="#fef08a" stroke="#b45309" stroke-width="1"/>
      <text x="64" y="164" class="leg-item">Tito’s Independent Yugoslavia (Split 1948)</text>
      <line x1="40" y1="184" x2="72" y2="184" stroke="#991b1b" stroke-width="3.2"/>
      <text x="80" y="188" class="leg-item">Churchill’s ‘Iron Curtain’ Dividing Line</text>
      <line x1="40" y1="204" x2="72" y2="204" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="4,2.5"/>
      <text x="80" y="208" class="leg-item">Allied Berlin Airlift Corridors (1948–49)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/C) • PART 1: ORIGINS OF THE COLD WAR, 1945–1949',
    title: 'Divided Europe: Yalta, Potsdam, Iron Curtain, Tito’s Yugoslavia & Berlin Airlift (1945–49)',
    pillText: 'PART 1 • 1945–1949',
    footerLeft: 'Europe split into rival ideological blocs across the Iron Curtain, leaving Berlin a Western outpost inside Soviet territory.',
    footerSub: 'Reference Map: Yalta, Potsdam/Berlin, Stettin–Trieste Iron Curtain, Belgrade (Tito 1948), Prague (1948), Greece & Turkey (1947).',
    legendHtml,
  });

  const zonesSvg = [
    // Western Europe (Marshall Plan / NATO core)
    renderLandClippedZone(proj, base.landClipId, [[-5.0, 58.0], [10.8, 54.5], [10.4, 47.4], [13.5, 46.0], [16.5, 38.0], [-5.5, 36.5]], '#e0f2fe', '#1d4ed8', 1.3),
    // Soviet Eastern Bloc (Poland, East Germany, Czechoslovakia, Hungary, Romania, Bulgaria, USSR)
    renderLandClippedZone(proj, base.landClipId, [[10.8, 54.5], [14.5, 54.5], [22.0, 55.5], [39.5, 56.5], [39.5, 43.0], [28.0, 41.5], [22.5, 41.5], [20.5, 44.8], [16.5, 46.8], [13.8, 48.8], [12.1, 50.2], [10.6, 51.4]], '#fecaca', '#b91c1c', 1.5),
    // Yugoslavia (Independent Communism under Tito)
    renderLandClippedZone(proj, base.landClipId, [[13.8, 46.5], [16.5, 46.6], [20.5, 46.1], [23.0, 43.5], [22.5, 41.0], [18.8, 42.2], [14.2, 44.8]], '#fef08a', '#b45309', 1.8),
    // Iron Curtain line Stettin -> Trieste
    renderPolyLine(proj, [[14.55, 53.43], [12.5, 52.8], [10.8, 51.6], [12.1, 50.2], [13.8, 48.8], [16.3, 47.7], [13.78, 45.65]], '#991b1b', 3.4),
    // Berlin Airlift corridors
    renderPolyLine(proj, [[9.9, 53.55], [13.4, 52.52]], '#1d4ed8', 2.4, '4,2.5', `arr_blue_${mapId}`),
    renderPolyLine(proj, [[8.68, 50.11], [13.4, 52.52]], '#1d4ed8', 2.4, '4,2.5', `arr_blue_${mapId}`),
  ].join('\n');

  const polLabels = [
    { lon: 2.3, lat: 47.0, t: 'FRANCE' },
    { lon: 8.5, lat: 50.6, t: 'WEST GERMANY (FRG)' },
    { lon: 19.6, lat: 52.4, t: 'POLAND' },
    { lon: 30.0, lat: 54.0, t: 'USSR' },
    { lon: 23.8, lat: 39.2, t: 'GREECE' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, 2.35, 48.85, 'Paris', -8, 4, 'end'),
    renderCityDot(proj, 21.01, 52.23, 'Warsaw', 8, 4),
    renderCityDot(proj, 19.04, 47.5, 'Budapest', 8, 4),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 34.16, lat: 44.5, boxX: 982, boxY: 84, boxW: 386, color: '#0f766e',
      title: '1. Yalta (Feb 45) & Potsdam (Jul 45)', sub: '4 German zones agreed; Atom Bomb strained trust',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 13.06, lat: 52.4, boxX: 520, boxY: 84, boxW: 380, color: '#1d4ed8',
      title: '2. Berlin Blockade & Airlift (1948–49)', sub: '277,000 flights beat blockade; FRG, GDR & NATO formed',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 14.43, lat: 50.08, boxX: 982, boxY: 310, boxW: 386, color: '#b91c1c',
      title: '3. Soviet Expansion & Prague Coup (1948)', sub: 'Satellite states controlled via Cominform & Comecon',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 20.46, lat: 44.82, boxX: 26, boxY: 576, boxW: 348, color: '#b45309',
      title: '4. Tito’s Yugoslavia Split (1948)', sub: 'Stalin expelled Tito for resisting Soviet control',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 23.72, lat: 37.98, boxX: 982, boxY: 642, boxW: 386, color: '#1e40af',
      title: '5. Truman Doctrine & Marshall Plan (1947)', sub: 'US aid to Greece/Turkey ($400m) & Western Europe ($13bn)',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: Cold War in Asia — China 1949, Korean War (1950–53) & Early Vietnam
// ============================================================================
function buildMap2() {
  const mapId = 'aqacw2';
  const proj = makeEquirectProjection(96.0, 7.0, 144.0, 44.5);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="340" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 2 • COLD WAR IN ASIA (1949–1960)</text>
      <rect x="40" y="115" width="17" height="11" fill="#fecaca" stroke="#b91c1c" stroke-width="1"/>
      <text x="64" y="124" class="leg-item">Communist China (1949) &amp; Northern Allies</text>
      <rect x="40" y="135" width="17" height="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1"/>
      <text x="64" y="144" class="leg-item">US-Backed Allies (South Korea, South Vietnam, Japan)</text>
      <line x1="40" y1="164" x2="72" y2="164" stroke="#991b1b" stroke-width="2.6" stroke-dasharray="5,3"/>
      <text x="80" y="168" class="leg-item">Divided Frontlines (38th &amp; 17th Parallels)</text>
      <line x1="40" y1="184" x2="72" y2="184" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arr_blue_${mapId})"/>
      <text x="80" y="188" class="leg-item">UN Inchon Counter-Offensive (Sep 1950)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/C) • PART 2: THE COLD WAR IN ASIA, 1949–1960',
    title: 'Cold War in Asia: Mao’s China (1949), the Korean War (1950–53) & Early Vietnam',
    pillText: 'PART 2 • ASIA 1949–1960',
    footerLeft: 'Communism’s triumph in China turned Asia into the Cold War’s hottest battleground across Korea and Indochina.',
    footerSub: 'Reference Map: Beijing (1949), 38th Parallel, Inchon (1950), Panmunjom (1953), Dien Bien Phu (1954), 17th Parallel & Saigon.',
    legendHtml,
    gratStep: [10, 10],
  });

  const zonesSvg = [
    // China
    renderLandClippedZone(proj, base.landClipId, [[97.0, 42.0], [126.0, 44.0], [123.0, 39.0], [121.0, 31.0], [114.0, 22.0], [106.0, 22.0], [97.0, 24.0]], '#fecaca', '#b91c1c', 1.4),
    // North Korea + North Vietnam
    renderLandClippedZone(proj, base.landClipId, [[124.5, 42.0], [130.5, 42.5], [128.5, 38.0], [125.0, 38.0]], '#fca5a5', '#991b1b', 1.5),
    renderLandClippedZone(proj, base.landClipId, [[102.5, 22.8], [108.0, 21.5], [107.2, 17.0], [105.0, 17.0], [103.0, 20.5]], '#fca5a5', '#991b1b', 1.5),
    // South Korea & South Vietnam
    renderLandClippedZone(proj, base.landClipId, [[125.5, 38.0], [129.5, 38.0], [129.2, 34.8], [126.2, 34.8]], '#dbeafe', '#1d4ed8', 1.5),
    renderLandClippedZone(proj, base.landClipId, [[105.0, 17.0], [109.5, 14.0], [106.8, 9.0], [104.5, 10.0], [106.0, 15.0]], '#dbeafe', '#1d4ed8', 1.5),
    // 38th Parallel & 17th Parallel dividers
    renderPolyLine(proj, [[124.0, 38.0], [130.5, 38.0]], '#991b1b', 2.8, '5,3'),
    renderPolyLine(proj, [[104.5, 17.0], [109.5, 17.0]], '#991b1b', 2.8, '5,3'),
    // Inchon counterattack arrow
    renderPolyLine(proj, [[129.0, 35.1], [124.2, 36.2], [126.6, 37.45]], '#1d4ed8', 2.8, '', `arr_blue_${mapId}`),
    // Chinese PVA intervention arrow across Yalu
    renderPolyLine(proj, [[123.5, 41.2], [125.8, 39.2]], '#b91c1c', 2.8, '', `arr_red_${mapId}`),
  ].join('\n');

  const polLabels = [
    { lon: 112.0, lat: 33.5, t: 'PEOPLE’S REPUBLIC OF CHINA' },
    { lon: 138.0, lat: 36.2, t: 'JAPAN' },
    { lon: 100.5, lat: 16.5, t: 'THAILAND' },
  ]
    .map((p) => {
      const [x, y] = proj([p.lon, p.lat]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, 121.47, 31.23, 'Shanghai', 8, 4),
    renderCityDot(proj, 125.75, 39.03, 'Pyongyang', -8, -4, 'end'),
    renderCityDot(proj, 126.97, 37.56, 'Seoul', 8, 5),
    renderCityDot(proj, 105.85, 21.02, 'Hanoi', 8, 4),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 116.4, lat: 39.9, boxX: 26, boxY: 234, boxW: 360, color: '#b91c1c',
      title: '1. China 1949 & Sino-Soviet Treaty (1950)', sub: 'Mao won civil war; signed alliance with Stalin',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 126.6, lat: 37.45, boxX: 970, boxY: 84, boxW: 398, color: '#1d4ed8',
      title: '2. Korean War & Inchon (1950–53)', sub: 'UN stopped North invasion; China forced stalemate',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 132.45, lat: 34.39, boxX: 970, boxY: 642, boxW: 398, color: '#b45309',
      title: '3. Hiroshima & Nagasaki Context (1945)', sub: 'Nuclear fears restrained direct US–China war',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 103.01, lat: 21.38, boxX: 26, boxY: 676, boxW: 376, color: '#991b1b',
      title: '4. Dien Bien Phu (1954) & Geneva Accords', sub: 'French defeated; Vietnam split at 17th Parallel',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 106.66, lat: 10.77, boxX: 560, boxY: 500, boxW: 396, color: '#1e40af',
      title: '5. Vietcong & Early US Escalation', sub: 'NLF guerrillas fought Diem; US sent advisers',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: Global Transformation — Berlin Wall, Cuba (1962), Prague (1968) & SALT I (1972)
// ============================================================================
function buildMap3() {
  const mapId = 'aqacw3';
  const proj = makeEquirectProjection(-92.0, 16.0, 44.0, 61.0);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="26" y="82" width="332" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="40" y="103" class="leg-hdr">PART 3 • CRISIS TO DÉTENTE (1961–1972)</text>
      <circle cx="48" cy="120" r="6" fill="#b91c1c"/>
      <text x="64" y="124" class="leg-item">Superpower Flashpoints (Berlin 1961, Cuba 1962)</text>
      <circle cx="48" cy="140" r="6" fill="#b45309"/>
      <text x="64" y="144" class="leg-item">Prague Spring &amp; Brezhnev Doctrine (1968)</text>
      <circle cx="48" cy="160" r="6" fill="#0f766e"/>
      <text x="64" y="164" class="leg-item">Hotline (1963), Détente &amp; SALT I (Moscow 1972)</text>
      <line x1="40" y1="184" x2="72" y2="184" stroke="#0f766e" stroke-width="2.4" stroke-dasharray="5,3"/>
      <text x="80" y="188" class="leg-item">Washington–Moscow Hotline &amp; Summit Diplomacy</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/C) • PART 3: TRANSFORMATION OF THE COLD WAR, 1961–1972',
    title: 'From Brinkmanship to Détente: Berlin Wall, Cuba (1962), Prague Spring (1968) & SALT I (1972)',
    pillText: 'PART 3 • 1961–1972',
    footerLeft: 'Nuclear terror over Cuba (1962) and Soviet force in Prague (1968) gave way to superpower arms talks in 1972.',
    footerSub: 'Reference Map: Havana & Bay of Pigs (1961–62), Washington D.C., Berlin Wall (1961), Prague (1968) & Moscow (SALT I 1972).',
    legendHtml,
    gratStep: [15, 15],
  });

  const routesSvg = [
    // Soviet missile shipping route to Cuba
    renderPolyLine(proj, [[30.0, 46.0], [-6.0, 36.0], [-45.0, 29.0], [-78.0, 23.2]], '#b91c1c', 2.4, '5,3', `arr_red_${mapId}`),
    // Hotline / SALT I arc Washington <-> Moscow
    renderPolyLine(proj, [[-77.03, 38.9], [-20.0, 54.0], [37.61, 55.75]], '#0f766e', 2.4, '4,3'),
  ].join('\n');

  const polLabels = [
    { lon: -85.0, lat: 41.5, t: 'UNITED STATES' },
    { lon: -42.0, lat: 40.0, t: 'NORTH ATLANTIC' },
    { lon: 27.0, lat: 51.0, t: 'USSR' },
  ]
    .map((p, i) => {
      const [x, y] = proj([p.lon, p.lat]);
      const cls = i === 1 ? 'sea-lbl' : 'pol-lbl';
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="${cls}" data-check-box="1">${p.t}</text>`;
    })
    .join('');

  const cities = [
    renderCityDot(proj, -0.12, 51.5, 'London', -8, 4, 'end'),
    renderCityDot(proj, 2.35, 48.85, 'Paris', 8, 6),
    renderCityDot(proj, 19.04, 47.5, 'Budapest', 8, 4),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: -82.36, lat: 23.11, boxX: 26, boxY: 636, boxW: 392, color: '#b91c1c',
      title: '1. Bay of Pigs (1961) & Cuban Missiles (Oct 1962)', sub: 'Soviet IRBMs spotted; US naval blockade forced climbdown',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: -77.03, lat: 38.9, boxX: 26, boxY: 468, boxW: 368, color: '#1d4ed8',
      title: '2. JFK Crisis Leadership & Test Ban (1963)', sub: 'Avoided nuclear war; signed Hotline & Limited Test Ban',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 13.4, lat: 52.52, boxX: 520, boxY: 84, boxW: 374, color: '#991b1b',
      title: '3. Berlin Wall Built (August 1961)', sub: 'Stopped East German brain drain; symbolised Cold War split',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 14.43, lat: 50.08, boxX: 560, boxY: 676, boxW: 396, color: '#b45309',
      title: '4. Prague Spring & Brezhnev Doctrine (1968)', sub: '500,000 Warsaw Pact troops crushed Dubček’s reforms',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 37.61, lat: 55.75, boxX: 984, boxY: 636, boxW: 386, color: '#0f766e',
      title: '5. Détente, Dissidents & SALT I (May 1972)', sub: 'Nixon & Brezhnev froze ICBMs/SLBMs despite rights tensions',
    }),
  ].join('\n');

  return base.openSvg + routesSvg + polLabels + cities + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { name: 'aqa_cold_war_era_1_divided_europe_1945_1949', build: buildMap1 },
    { name: 'aqa_cold_war_era_2_asia_korea_vietnam_1949_1960', build: buildMap2 },
    { name: 'aqa_cold_war_era_3_cuba_prague_detente_1961_1972', build: buildMap3 },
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
  console.log('\n✅ All 3 AQA Cold War d3-geo Era Atlases compiled & verified!');
}

main().catch((err) => {
  console.error('❌ GIS Atlas compilation failed:', err);
  process.exit(1);
});
