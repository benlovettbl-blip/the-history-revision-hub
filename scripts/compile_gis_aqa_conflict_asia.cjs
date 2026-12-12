/**
 * scripts/compile_gis_aqa_conflict_asia.cjs
 *
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * AQA GCSE (9–1) History Paper 1 Section B (8145/1B/D):
 * Conflict and Tension in Asia, 1950–1975 (`aqa_conflict_asia`)
 *
 * Compiles 3 × 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m land vectors,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_asia', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9b29d654-fd9b-436e-8b10-5432515114a0\\scratch',
  'gis_renders_aqa_conflict_asia',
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

function makeMercatorProjection(lonMin, latMin, lonMax, latMax) {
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
    .geoMercator()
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

function renderPolyLine(proj, coords, color, width = 2.6, dash = '', markerEnd = '') {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderLandClippedZone(proj, clipId, ringCoords, fill, stroke, width = 1.6, dash = '') {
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

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, gratStep = [4, 4] }) {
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
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/1B/D</text>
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
// MAP 1: Conflict in Korea, 1950–1953 (38th Parallel, Pusan, Inchon, Yalu)
// ============================================================================
function buildMap1() {
  const mapId = 'asia1';
  const proj = makeMercatorProjection(121.0, 33.4, 134.8, 43.2);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="80" width="346" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="101" class="leg-hdr">PART 1 • CONFLICT IN KOREA (1950–1953)</text>
      <rect x="38" y="113" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="62" y="122" class="leg-item">North Korea (DPRK) &amp; Chinese Intervention Zone</text>
      <rect x="38" y="133" width="17" height="11" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1"/>
      <text x="62" y="142" class="leg-item">South Korea (ROK) &amp; UN Coalition Zone</text>
      <line x1="38" y1="160" x2="70" y2="160" stroke="#b91c1c" stroke-width="2.6" marker-end="url(#arr_red_${mapId})"/>
      <text x="78" y="164" class="leg-item">June 1950 KPA Invasion / Nov 1950 Chinese PVA Push</text>
      <line x1="38" y1="181" x2="70" y2="181" stroke="#1d4ed8" stroke-width="2.6" marker-end="url(#arr_blue_${mapId})"/>
      <text x="78" y="185" class="leg-item">Sept 1950 Inchon Landing &amp; UN Drive North</text>
      <text x="38" y="211" class="callout-sub">July 1953 Armistice restored division near the 38th parallel.</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/D) • PART 1: CONFLICT IN KOREA, 1950–1953',
    title: 'Korean War Campaigns: 38th Parallel, Pusan, Inchon, Chosin & Panmunjom (1950–1953)',
    pillText: 'PART 1 • 1950–1953',
    footerLeft: 'Cold War containment turned Korea’s 38th parallel partition into a three-year UN–US–Chinese war ending near the original line.',
    footerSub: 'Reference Map: Yalu River border, Pyongyang, 38th Parallel, Panmunjom, Inchon, Seoul, Chosin Reservoir & Pusan Perimeter.',
    legendHtml,
    gratStep: [2, 2],
  });

  const dprkPoly = [[124.2, 40.0], [126.0, 41.2], [128.2, 41.8], [130.6, 42.3], [129.5, 39.2], [128.3, 38.0], [125.0, 38.0]];
  const rokPoly = [[125.0, 38.0], [128.3, 38.0], [129.6, 35.1], [126.3, 34.4], [126.1, 36.8]];
  const yaluRiver = [[128.1, 42.0], [126.9, 41.3], [125.5, 40.5], [124.3, 39.9]];
  const parallel38 = [[124.2, 38.0], [129.4, 38.0]];

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, dprkPoly, 'rgba(254, 202, 202, 0.55)', '#b91c1c', 1.4),
    renderLandClippedZone(proj, base.landClipId, rokPoly, 'rgba(191, 219, 254, 0.55)', '#1d4ed8', 1.4),
    renderPolyLine(proj, yaluRiver, '#2563eb', 2.4),
    renderPolyLine(proj, parallel38, '#0f172a', 2.6, '7,5'),
    // KPA offensive & Inchon + Chinese PVA vectors
    renderPolyLine(proj, [[126.6, 37.95], [127.0, 37.4], [127.6, 36.4], [128.4, 35.7]], '#b91c1c', 2.4, '', `arr_red_${mapId}`),
    renderPolyLine(proj, [[125.3, 37.1], [126.4, 37.45]], '#1d4ed8', 2.8, '', `arr_blue_${mapId}`),
    renderPolyLine(proj, [[126.8, 39.2], [126.2, 40.1], [125.4, 40.4]], '#1d4ed8', 2.3, '5,3', `arr_blue_${mapId}`),
    renderPolyLine(proj, [[125.9, 41.2], [127.1, 40.4], [127.2, 39.2]], '#991b1b', 2.5, '6,3', `arr_red_${mapId}`),
  ].join('\n');

  const seaLabels = [
    { lon: 123.5, lat: 36.5, t: 'YELLOW SEA' },
    { lon: 131.5, lat: 37.8, t: 'EAST SEA / SEA OF JAPAN' },
  ].map((s) => {
    const [x, y] = proj([s.lon, s.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
  }).join('');

  const polLabels = [
    { lon: 124.2, lat: 41.6, t: 'CHINA (MANCHURIA)' },
    { lon: 126.9, lat: 39.7, t: 'NORTH KOREA' },
    { lon: 127.8, lat: 36.3, t: 'SOUTH KOREA' },
  ].map((p) => {
    const [x, y] = proj([p.lon, p.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
  }).join('');

  const cities = [
    renderCityDot(proj, 125.76, 39.04, 'Pyongyang', -10, -6, 'end'),
    renderCityDot(proj, 127.0, 37.56, 'Seoul', 10, -4, 'start'),
    renderCityDot(proj, 129.04, 35.18, 'Pusan', 10, 4, 'start'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 124.8, lat: 40.2, boxX: 24, boxY: 268, boxW: 340, color: '#991b1b',
      title: '1. Yalu River Border (Oct 1950)', sub: 'UN push towards China triggered Mao’s intervention',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 126.64, lat: 37.46, boxX: 24, boxY: 425, boxW: 340, color: '#1d4ed8',
      title: '2. Inchon Landings (15 Sept 1950)', sub: 'MacArthur’s amphibious flank cut North Korean lines',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 128.7, lat: 35.4, boxX: 24, boxY: 590, boxW: 340, color: '#1d4ed8',
      title: '3. Pusan Perimeter (Aug–Sept 1950)', sub: 'US & ROK troops held the southeast corner behind Naktong',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 127.2, lat: 40.48, boxX: 966, boxY: 94, boxW: 402, color: '#991b1b',
      title: '4. Chosin Reservoir (Nov–Dec 1950)', sub: 'Chinese PVA under Peng Dehuai forced UN retreat south',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 126.68, lat: 37.96, boxX: 966, boxY: 326, boxW: 402, color: '#b45309',
      title: '5. Panmunjom & 38th Parallel (1951–53)', sub: 'Stalemate & POW talks ended in July 1953 Armistice',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 128.9, lat: 38.0, boxX: 966, boxY: 560, boxW: 402, color: '#0f172a',
      title: '6. Trench Stalemate & Air War (1951–53)', sub: 'Two years of attrition near DMZ; 3m+ Koreans killed',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: Escalation in Vietnam, 1954–1968 (Dien Bien Phu, 17th Parallel, Trail, Tet)
// ============================================================================
function buildMap2() {
  const mapId = 'asia2';
  const proj = makeMercatorProjection(99.5, 8.2, 113.5, 23.4);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="80" width="346" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="101" class="leg-hdr">PART 2 • ESCALATION IN VIETNAM (1954–1968)</text>
      <rect x="38" y="113" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="62" y="122" class="leg-item">North Vietnam (DRV — Communist North)</text>
      <rect x="38" y="133" width="17" height="11" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1"/>
      <text x="62" y="142" class="leg-item">South Vietnam (RVN — US-Backed South)</text>
      <line x1="38" y1="160" x2="70" y2="160" stroke="#b45309" stroke-width="2.6" stroke-dasharray="5,3" marker-end="url(#arr_amber_${mapId})"/>
      <text x="78" y="164" class="leg-item">Ho Chi Minh Trail Through Laos &amp; Cambodia</text>
      <line x1="38" y1="181" x2="70" y2="181" stroke="#b91c1c" stroke-width="2.6" marker-end="url(#arr_red_${mapId})"/>
      <text x="78" y="185" class="leg-item">1968 Tet Offensive Strikes Across South Vietnam</text>
      <text x="38" y="211" class="callout-sub">1954 Geneva divided Vietnam temporarily at the 17th parallel.</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/D) • PART 2: ESCALATION OF CONFLICT IN VIETNAM, 1954–1968',
    title: 'Escalation Across Divided Vietnam: Dien Bien Phu, 17th Parallel, Trail & Tet (1954–1968)',
    pillText: 'PART 2 • 1954–1968',
    footerLeft: 'US involvement grew from Eisenhower’s Domino Theory and Kennedy’s advisers to 536,000 troops, Rolling Thunder, and Tet 1968.',
    footerSub: 'Reference Map: Dien Bien Phu, Hanoi, Haiphong, Gulf of Tonkin, 17th Parallel DMZ, Da Nang, Hue, Quang Ngai (My Lai), Cu Chi & Saigon.',
    legendHtml,
    gratStep: [4, 4],
  });

  const drvPoly = [[102.2, 22.8], [106.8, 21.5], [108.0, 21.5], [107.1, 17.0], [105.7, 17.0], [104.0, 19.5], [102.9, 21.3]];
  const rvnPoly = [[105.7, 17.0], [107.1, 17.0], [109.2, 13.5], [106.6, 10.2], [104.8, 8.6], [104.4, 10.4], [106.2, 11.4], [107.5, 14.5]];
  const hcmTrail = [[105.6, 18.2], [105.9, 17.0], [106.3, 15.6], [106.7, 14.1], [106.2, 12.2], [106.4, 11.2]];
  const parallel17 = [[105.4, 17.0], [107.7, 17.0]];

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, drvPoly, 'rgba(254, 202, 202, 0.52)', '#b91c1c', 1.4),
    renderLandClippedZone(proj, base.landClipId, rvnPoly, 'rgba(191, 219, 254, 0.52)', '#1d4ed8', 1.4),
    renderPolyLine(proj, parallel17, '#0f172a', 2.8, '6,4'),
    renderPolyLine(proj, hcmTrail, '#b45309', 3.0, '7,4', `arr_amber_${mapId}`),
    renderPolyLine(proj, [[106.4, 16.4], [107.58, 16.46]], '#b91c1c', 2.2, '', `arr_red_${mapId}`),
    renderPolyLine(proj, [[106.1, 11.2], [106.7, 10.78]], '#b91c1c', 2.2, '', `arr_red_${mapId}`),
  ].join('\n');

  const seaLabels = [
    { lon: 108.1, lat: 18.7, t: 'GULF OF TONKIN' },
    { lon: 111.0, lat: 13.8, t: 'EAST SEA / SOUTH CHINA SEA' },
  ].map((s) => {
    const [x, y] = proj([s.lon, s.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
  }).join('');

  const polLabels = [
    { lon: 103.6, lat: 19.3, t: 'LAOS' },
    { lon: 104.8, lat: 12.7, t: 'CAMBODIA' },
    { lon: 101.3, lat: 15.2, t: 'THAILAND' },
  ].map((p) => {
    const [x, y] = proj([p.lon, p.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
  }).join('');

  const cities = [
    renderCityDot(proj, 105.83, 21.03, 'Hanoi', 8, -4, 'start'),
    renderCityDot(proj, 108.21, 16.05, 'Da Nang', 9, 4, 'start'),
    renderCityDot(proj, 106.63, 10.82, 'Saigon', -8, 12, 'end'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 103.01, lat: 21.39, boxX: 24, boxY: 265, boxW: 340, color: '#991b1b',
      title: '1. Dien Bien Phu (May 1954)', sub: 'Giap’s Viet Minh defeat France; Geneva splits Vietnam at 17°N',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 106.0, lat: 15.8, boxX: 24, boxY: 425, boxW: 340, color: '#b45309',
      title: '2. Ho Chi Minh Trail (1959–75)', sub: 'Laos & Cambodia jungle route supplied NLF/VC fighters',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 106.46, lat: 11.14, boxX: 24, boxY: 585, boxW: 340, color: '#1d4ed8',
      title: '3. Cu Chi Tunnels & Saigon (1968)', sub: 'Tet Embassy raid shocked US viewers despite VC losses',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 107.6, lat: 20.1, boxX: 966, boxY: 92, boxW: 402, color: '#1d4ed8',
      title: '4. Gulf of Tonkin & Rolling Thunder', sub: 'Aug 1964 USS Maddox clash triggered 1965 US bombing war',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 107.58, lat: 16.46, boxX: 966, boxY: 324, boxW: 402, color: '#991b1b',
      title: '5. 17th Parallel DMZ & Battle of Hue', sub: '1965 US Marines landed nearby; fierce 1968 Tet siege',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 108.88, lat: 15.16, boxX: 966, boxY: 556, boxW: 402, color: '#0f172a',
      title: '6. My Lai, Quang Ngai (16 Mar 1968)', sub: 'US massacre of ~500 civilians deepened war opposition',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: Ending of Conflict in Vietnam, 1969–1975 (Cambodia, Linebacker, Fall of Saigon)
// ============================================================================
function buildMap3() {
  const mapId = 'asia3';
  const proj = makeMercatorProjection(99.5, 8.2, 113.5, 23.4);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="80" width="346" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="101" class="leg-hdr">PART 3 • ENDING THE WAR (1969–1975)</text>
      <rect x="38" y="113" width="17" height="11" fill="#fde68a" stroke="#b45309" stroke-width="1"/>
      <text x="62" y="122" class="leg-item">Widened Air/Ground War: Cambodia &amp; Laos (1969–71)</text>
      <line x1="38" y1="142" x2="70" y2="142" stroke="#b91c1c" stroke-width="2.6" marker-end="url(#arr_red_${mapId})"/>
      <text x="78" y="146" class="leg-item">1975 NVA Spring Offensive to Saigon (April 1975)</text>
      <line x1="38" y1="164" x2="70" y2="164" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="5,3" marker-end="url(#arr_blue_${mapId})"/>
      <text x="78" y="168" class="leg-item">US Vietnamisation &amp; Operation Frequent Wind Exit</text>
      <text x="38" y="198" class="callout-sub">1973 Paris Accords ended US ground role; Saigon fell 30 Apr 1975.</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA GCSE HISTORY (8145/1B/D) • PART 3: THE ENDING OF CONFLICT IN VIETNAM, 1969–1975',
    title: 'Vietnamisation, Cambodia/Laos Incursions, Linebacker & the Fall of Saigon (1969–1975)',
    pillText: 'PART 3 • 1969–1975',
    footerLeft: 'Secret bombings of Cambodia and Laos widened the war even as US troops withdrew before South Vietnam’s collapse in 1975.',
    footerSub: 'Reference Map: Hanoi/Haiphong (1972 Linebacker II), Laos (1971), Eastern Cambodia (1969–70), Hue/Da Nang, Saigon & Seventh Fleet Offshore.',
    legendHtml,
    gratStep: [4, 4],
  });

  const cambodiaZone = [[104.9, 13.8], [107.4, 13.9], [106.8, 11.1], [105.0, 10.6]];
  const laosZone = [[105.0, 18.0], [106.6, 17.0], [106.8, 14.8], [105.3, 15.2]];
  const springOff = [[107.1, 16.9], [108.1, 15.8], [108.0, 12.6], [107.5, 11.4], [106.66, 10.82]];
  const freqWind = [[106.68, 10.78], [107.6, 9.6], [108.8, 9.2]];

  const zonesSvg = [
    renderLandClippedZone(proj, base.landClipId, cambodiaZone, 'rgba(253, 230, 138, 0.65)', '#b45309', 1.5),
    renderLandClippedZone(proj, base.landClipId, laosZone, 'rgba(253, 230, 138, 0.55)', '#b45309', 1.4, '4,3'),
    renderPolyLine(proj, springOff, '#b91c1c', 3.0, '', `arr_red_${mapId}`),
    renderPolyLine(proj, freqWind, '#1d4ed8', 2.8, '5,3', `arr_blue_${mapId}`),
  ].join('\n');

  const seaLabels = [
    { lon: 108.1, lat: 18.7, t: 'GULF OF TONKIN' },
    { lon: 111.0, lat: 13.8, t: 'SOUTH CHINA SEA (US SEVENTH FLEET)' },
  ].map((s) => {
    const [x, y] = proj([s.lon, s.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">${s.t}</text>`;
  }).join('');

  const polLabels = [
    { lon: 103.6, lat: 19.3, t: 'LAOS' },
    { lon: 104.2, lat: 12.3, t: 'CAMBODIA' },
    { lon: 104.6, lat: 22.0, t: 'NORTH VIETNAM' },
  ].map((p) => {
    const [x, y] = proj([p.lon, p.lat]);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">${p.t}</text>`;
  }).join('');

  const cities = [
    renderCityDot(proj, 105.83, 21.03, 'Hanoi', -10, -6, 'end'),
    renderCityDot(proj, 106.68, 20.84, 'Haiphong', 9, 4, 'start'),
    renderCityDot(proj, 106.63, 10.82, 'Saigon', -10, 10, 'end'),
  ].join('');

  const pins = [
    renderPinAndCallout(proj, {
      num: '1', lon: 106.2, lat: 16.7, boxX: 24, boxY: 265, boxW: 340, color: '#b45309',
      title: '1. Laos Incursion: Lam Son 719 (1971)', sub: 'ARVN offensive tested Vietnamisation along the Trail & failed',
    }),
    renderPinAndCallout(proj, {
      num: '2', lon: 106.1, lat: 12.0, boxX: 24, boxY: 425, boxW: 340, color: '#b45309',
      title: '2. Cambodia Bombing & 1970 Incursion', sub: 'Secret Operation Menu & 1970 invasion sparked US protests',
    }),
    renderPinAndCallout(proj, {
      num: '3', lon: 106.65, lat: 10.8, boxX: 24, boxY: 585, boxW: 340, color: '#991b1b',
      title: '3. Fall of Saigon (30 April 1975)', sub: 'NVA tanks entered Independence Palace; war ended',
    }),
    renderPinAndCallout(proj, {
      num: '4', lon: 106.68, lat: 20.84, boxX: 966, boxY: 92, boxW: 402, color: '#991b1b',
      title: '4. Linebacker II & Peace Talks (Dec 1972)', sub: 'Christmas B-52 raids preceded 1973 Paris Peace Accords',
    }),
    renderPinAndCallout(proj, {
      num: '5', lon: 108.0, lat: 12.7, boxX: 966, boxY: 324, boxW: 402, color: '#991b1b',
      title: '5. 1975 NVA Spring Offensive', sub: 'Cut off by Congress aid limits, ARVN collapsed in 55 days',
    }),
    renderPinAndCallout(proj, {
      num: '6', lon: 108.7, lat: 9.3, boxX: 966, boxY: 556, boxW: 402, color: '#1d4ed8',
      title: '6. Operation Frequent Wind (Apr 1975)', sub: 'US helicopters airlifted 7,000+ evacuees to USS Midway',
    }),
  ].join('\n');

  return base.openSvg + zonesSvg + seaLabels + polLabels + cities + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { name: 'era_1_korea_1950_1953', build: buildMap1 },
    { name: 'era_2_vietnam_escalation_1954_1968', build: buildMap2 },
    { name: 'era_3_indochina_endgame_1969_1975', build: buildMap3 },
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
  console.log('\n✅ All 3 AQA Conflict & Tension in Asia d3-geo Era Atlases compiled & verified!');
}

main().catch((err) => {
  console.error('❌ GIS Atlas compilation failed:', err);
  process.exit(1);
});
