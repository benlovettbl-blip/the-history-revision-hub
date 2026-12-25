/**
 * Deterministic d3-geo GIS Historical Atlas & Tactical Campaign Compiler
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/C): Elizabethan England, c1568–1603
 *
 * Compiles:
 *  1. 3 Armada Tactical Phase SVGs (1400x840) for 2027 Historic Environment (`aqa_he_elizabeth_2027_spanish_armada.json`):
 *     - public/images/aqa_elizabethan_england/armada_phase1_channel_crescent.svg
 *     - public/images/aqa_elizabethan_england/armada_phase2_calais_fireships.svg
 *     - public/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route.svg
 *  2. 3 Chronological Era Atlas SVGs (1400x840) for Living Timelines & Textbook/Studio reference:
 *     - public/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_1_court_parliament.svg
 *     - public/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_2_society_voyages.svg
 *     - public/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_3_troubles_armada.svg
 *
 * All 6 SVGs pass Headless Chrome 0-Overlap / 0-Edge-Clip Gate (`verifyAndScreenshotSvg`).
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_MAIN_DIR = path.join(ROOT, 'public', 'images', 'aqa_elizabethan_england');
const OUT_ATLAS_DIR = path.join(OUT_MAIN_DIR, 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fef07e9f-cfb0-4b45-99db-c157474b25c8\\scratch',
  'gis_renders_aqa_elizabethan',
);

fs.mkdirSync(OUT_MAIN_DIR, { recursive: true });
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

function makeProjection(lonMin, latMin, lonMax, latMax, centerLon = -1.5, parallels = [49, 55]) {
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
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const graticule = d3Geo.geoGraticule().step([2, 2])();
  const gratD = cleanPath(pathGen(graticule), 0.8);

  return {
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 13px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.4px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #334155; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(237,233,221,0.95); stroke-width: 3.5px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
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
    <path d="${landPathD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.2" stroke-linejoin="round"/>`,
    closeSvg: `
    ${legendHtml}
  </g>

  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 270}" y="16" width="244" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="${W - 148}" y="36" text-anchor="middle" class="hdr-pill">${esc(pillText)}</text>

  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="144" height="24" rx="4" fill="#fbbf24"/>
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/2B/C</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`,
  };
}

function renderCityDot(proj, lon, lat, label, dx = 9, dy = 4, anchor = 'start', r = 4.6, fill = '#0f172a') {
  const [x, y] = proj([lon, lat]);
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.6"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="city-lbl" data-check-box="1">${esc(label)}</text>`;
}

function renderPinAndCallout(proj, { num, lon, lat, boxX, boxY, boxW, boxH = 46, color, title, sub }) {
  const [px, py] = proj([lon, lat]);
  const nearX = Math.max(boxX, Math.min(boxX + boxW, px));
  const nearY = Math.max(boxY, Math.min(boxY + boxH, py));
  return `
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${color}" stroke-width="1.8" stroke-dasharray="3,2"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10.5" fill="${color}" stroke="#ffffff" stroke-width="2"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="6" fill="rgba(255,255,255,0.96)" stroke="${color}" stroke-width="1.7"/>
      <text x="${boxX + 10}" y="${boxY + 18}" class="callout-title" fill="${color}">${esc(title)}</text>
      <text x="${boxX + 10}" y="${boxY + 34}" class="callout-sub">${esc(sub)}</text>
    </g>`;
}

// ----------------------------------------------------------------------------
// 1. ARMADA PHASE 1: ENGLISH CHANNEL & CRESCENT FORMATION (29 July - 4 Aug 1588)
// ----------------------------------------------------------------------------
async function buildArmadaPhase1() {
  const proj = makeProjection(-6.4, 48.2, 2.5, 52.0, -2.0, [49, 51.5]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 134})">
      <rect x="0" y="0" width="335" height="112" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Phase 1 Tactical Key (29 Jul – 4 Aug 1588)</text>
      <line x1="14" y1="42" x2="48" y2="42" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_arm1)"/>
      <text x="58" y="46" class="leg-item">Spanish Armada 7-mile crescent formation</text>
      <line x1="14" y1="67" x2="48" y2="67" stroke="#1d4ed8" stroke-width="2.8" stroke-dasharray="6,3" marker-end="url(#arr_blue_arm1)"/>
      <text x="58" y="71" class="leg-item">Howard &amp; Drake weather-gauge pursuit</text>
      <circle cx="31" cy="92" r="6" fill="#b45309" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="96" class="leg-item">Beacon chain &amp; Channel running skirmishes</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'arm1',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Spanish Armada Phase 1',
    title: 'The Channel Advance & Crescent Formation (29 Jul – 4 Aug 1588)',
    pillText: 'CHANNEL RUNNING FIGHT',
    footerLeft: 'Spanish Crescent Formation vs English Weather Gauge',
    footerSub: 'Medina Sidonia guarded transport hulks while English race-built galleons harassed his flanks at long range.',
    legendHtml,
  });

  const armadaPath = [[-5.7, 49.4], [-4.3, 49.85], [-3.1, 50.1], [-1.5, 50.25], [0.2, 50.45], [1.4, 50.75]];
  const englishPath = [[-4.14, 50.37], [-4.6, 50.1], [-3.4, 50.35], [-1.6, 50.48], [0.1, 50.65], [1.2, 50.85]];

  const [ex, ey] = proj([-2.2, 51.62]);
  const [fx, fy] = proj([-2.2, 48.62]);
  const [cx, cy] = proj([-2.7, 49.55]);

  const sharedBase = `
    ${renderPolyLine(proj, armadaPath, '#b91c1c', 3.4, '', 'arr_red_arm1')}
    ${renderPolyLine(proj, englishPath, '#1d4ed8', 2.8, '7,4', 'arr_blue_arm1')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF ENGLAND</text>
    <text x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">FRANCE (NORMANDY &amp; BRITTANY)</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>`;

  const pins = [
    { id: 'plymouth_breakout', num: '1', lon: -4.4, lat: 49.88, boxX: 28, boxY: 110, boxW: 325, color: '#1d4ed8', title: '1. Plymouth Breakout & Weather Gauge (30 Jul)', sub: 'Howard and Drake warped out at night to stay upwind.' },
    { id: 'crescent_formation', num: '2', lon: -2.5, lat: 50.25, boxX: 465, boxY: 205, boxW: 335, color: '#b91c1c', title: '2. Tight Crescent Formation (31 Jul – 4 Aug)', sub: '130 Spanish ships placed slow supply hulks inside the horns.' },
    { id: 'isle_of_wight', num: '3', lon: -1.1, lat: 50.4, boxX: 980, boxY: 85, boxW: 365, color: '#b45309', title: '3. Isle of Wight Repulse (3–4 Aug)', sub: 'English gunfire denied Medina Sidonia a deep Solent anchorage.' },
  ];
  console.log('PIN_COORDS armada_phase1:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, -5.2, 49.96, 'The Lizard', -10, -8, 'end')}
    ${renderCityDot(proj, -4.14, 50.37, 'Plymouth', -14, -12, 'end')}
    ${renderCityDot(proj, -2.45, 50.56, 'Portland Bill', 0, -11, 'middle')}
    ${renderCityDot(proj, -1.3, 50.68, 'Isle of Wight', 0, -11, 'middle')}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', -10, -10, 'end')}
    ${renderCityDot(proj, 1.85, 50.95, 'Calais', 10, 14, 'start')}
    ${pins.map((p) => renderPinAndCallout(proj, p)).join('')}
  `;

  const quizBase = renderBaseCanvas({
    mapId: 'arm1q',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Site Quiz Map',
    title: 'Phase 1: English Channel (29 Jul – 4 Aug 1588) — Locate Each Feature',
    pillText: 'QUIZ MODE',
    footerLeft: 'Spanish Crescent Formation vs English Weather Gauge',
    footerSub: 'Tap the numbered pin on the map that matches the Inspector Clue.',
    legendHtml,
  });
  const quizBody = `
    ${sharedBase}
    ${renderCityDot(proj, -5.2, 49.96, '', 0, 0, 'start')}
    ${renderCityDot(proj, -4.14, 50.37, '', 0, 0, 'start')}
    ${renderCityDot(proj, -2.45, 50.56, '', 0, 0, 'start')}
    ${renderCityDot(proj, -1.3, 50.68, '', 0, 0, 'start')}
    ${renderCityDot(proj, 1.31, 51.13, '', 0, 0, 'start')}
    ${renderCityDot(proj, 1.85, 50.95, '', 0, 0, 'start')}
  `.replace(/<text[^>]*data-check-box="1"><\/text>/g, '');

  const svgPath = path.join(OUT_MAIN_DIR, 'armada_phase1_channel_crescent.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'armada_phase1_channel_crescent_quiz.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'armada_phase1_channel_crescent.png'), W);
  await verifyAndScreenshotSvg(quizSvgPath, path.join(RENDERS_DIR, 'armada_phase1_channel_crescent_quiz.png'), W);
  console.log('✅ Compiled & verified armada_phase1_channel_crescent.svg (+ quiz variant)');
}

// ----------------------------------------------------------------------------
// 2. ARMADA PHASE 2: CALAIS ANCHORAGE & FIRESHIPS (6-8 Aug 1588)
// ----------------------------------------------------------------------------
async function buildArmadaPhase2() {
  const proj = makeProjection(0.4, 50.45, 3.6, 51.65, 2.0, [50.7, 51.4]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 134})">
      <rect x="0" y="0" width="350" height="112" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Phase 2 Tactical Key (6–8 Aug 1588)</text>
      <line x1="14" y1="42" x2="48" y2="42" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_arm2)"/>
      <text x="58" y="46" class="leg-item">Armada anchors off Calais / scatters east</text>
      <line x1="14" y1="67" x2="48" y2="67" stroke="#b45309" stroke-width="2.8" stroke-dasharray="5,3" marker-end="url(#arr_amber_arm2)"/>
      <text x="58" y="71" class="leg-item">8 English fireships ("Hellburners") 7–8 Aug</text>
      <line x1="14" y1="92" x2="48" y2="92" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="4,3"/>
      <text x="58" y="96" class="leg-item">Dutch Sea Beggars block Parma at Dunkirk</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'arm2',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Spanish Armada Phase 2',
    title: 'Calais Roads, Parma’s Delay & Midnight Fireships (6–8 Aug 1588)',
    pillText: 'CALAIS FIRESHIPS',
    footerLeft: 'Breaking the Crescent: Fireships & Dutch Blockade',
    footerSub: 'With shallow Flemish waters blocking Parma’s barges, 8 blazing English fireships forced Spanish captains to cut anchor cables.',
    legendHtml,
  });

  const fireshipPath = [[1.55, 50.94], [1.72, 50.96], [1.83, 50.98]];
  const scatterPath = [[1.86, 50.99], [2.0, 51.05], [2.14, 51.09]];
  const dutchBlockade = [[2.22, 51.14], [2.36, 51.1], [2.52, 51.15]];

  const [sx, sy] = proj([1.5, 51.42]);
  const [kx, ky] = proj([0.95, 51.2]);
  const [fx, fy] = proj([1.85, 50.65]);

  const sharedBase = `
    ${renderPolyLine(proj, fireshipPath, '#b45309', 3.4, '5,3', 'arr_amber_arm2')}
    ${renderPolyLine(proj, scatterPath, '#b91c1c', 3.4, '', 'arr_red_arm2')}
    ${renderPolyLine(proj, dutchBlockade, '#1d4ed8', 3.0, '4,3')}
    <text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">STRAIT OF DOVER / NORTH SEA</text>
    <text x="${kx.toFixed(1)}" y="${ky.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KENT (ENGLAND)</text>
    <text x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">NORTHERN FRANCE &amp; SPANISH NETHERLANDS</text>`;

  const pins = [
    { id: 'calais_fireships', num: '1', lon: 1.84, lat: 50.97, boxX: 28, boxY: 100, boxW: 390, color: '#b45309', title: '1. Midnight Fireships & Cut Anchors (7–8 Aug)', sub: 'Eight blazing hulks broke the crescent as captains cut cables.' },
    { id: 'dutch_blockade', num: '2', lon: 2.37, lat: 51.12, boxX: 950, boxY: 105, boxW: 400, color: '#1d4ed8', title: '2. Shallow Shoals & Dutch Blockade', sub: 'Justin of Nassau’s flat-bottomed flyboats penned Parma in.' },
  ];
  console.log('PIN_COORDS armada_phase2:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', -10, -8, 'end')}
    ${renderCityDot(proj, 1.85, 50.95, 'Calais', -8, 16, 'end')}
    ${renderCityDot(proj, 2.13, 50.99, 'Gravelines', 10, 14, 'start')}
    ${renderCityDot(proj, 2.38, 51.03, 'Dunkirk (Parma)', 10, 14, 'start')}
    ${pins.map((p) => renderPinAndCallout(proj, p)).join('')}
  `;

  const quizBase = renderBaseCanvas({
    mapId: 'arm2q',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Site Quiz Map',
    title: 'Phase 2: Strait of Dover (6–8 Aug 1588) — Locate Each Feature',
    pillText: 'QUIZ MODE',
    footerLeft: 'Breaking the Crescent: Fireships & Dutch Blockade',
    footerSub: 'Tap the numbered pin on the map that matches the Inspector Clue.',
    legendHtml,
  });
  const quizBody = `
    ${sharedBase}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', -10, -8, 'end')}
    ${renderCityDot(proj, 1.85, 50.95, '', 0, 0, 'start')}
    ${renderCityDot(proj, 2.13, 50.99, '', 0, 0, 'start')}
    ${renderCityDot(proj, 2.38, 51.03, '', 0, 0, 'start')}
  `.replace(/<text[^>]*data-check-box="1"><\/text>/g, '');

  const svgPath = path.join(OUT_MAIN_DIR, 'armada_phase2_calais_fireships.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'armada_phase2_calais_fireships_quiz.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'armada_phase2_calais_fireships.png'), W);
  await verifyAndScreenshotSvg(quizSvgPath, path.join(RENDERS_DIR, 'armada_phase2_calais_fireships_quiz.png'), W);
  console.log('✅ Compiled & verified armada_phase2_calais_fireships.svg (+ quiz variant)');
}

// ----------------------------------------------------------------------------
// 3. ARMADA PHASE 3: GRAVELINES & NORTH SEA STORM RETREAT (8 Aug - Sept 1588)
// ----------------------------------------------------------------------------
async function buildArmadaPhase3() {
  const proj = makeProjection(-12.5, 49.5, 4.5, 61.2, -4.0, [52, 59]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 134})">
      <rect x="0" y="0" width="350" height="112" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Phase 3 Tactical Key (8 Aug – Sept 1588)</text>
      <line x1="14" y1="42" x2="48" y2="42" stroke="#b91c1c" stroke-width="3.2" stroke-dasharray="7,3" marker-end="url(#arr_red_arm3)"/>
      <text x="58" y="46" class="leg-item">Spanish fleet storm retreat north &amp; west</text>
      <line x1="14" y1="67" x2="48" y2="67" stroke="#1d4ed8" stroke-width="2.8" marker-end="url(#arr_blue_arm3)"/>
      <text x="58" y="71" class="leg-item">English fleet pursuit to Firth of Forth</text>
      <circle cx="31" cy="92" r="6" fill="#b45309" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="96" class="leg-item">Atlantic shipwrecks off Scotland &amp; Ireland</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'arm3',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Spanish Armada Phase 3',
    title: 'Battle of Gravelines, Atlantic Storms & Wrecks (8 Aug – Sept 1588)',
    pillText: 'GRAVELINES & STORMS',
    footerLeft: 'Close-Range Broadsides & Atlantic Shipwrecks',
    footerSub: 'Low-riding English race-built galleons sank or grounded key Spanish ships at Gravelines before gales wrecked 24+ off Scotland & Ireland.',
    legendHtml,
  });

  const retreatRoute = [[2.13, 51.05], [2.2, 53.2], [1.2, 56.2], [-1.5, 59.5], [-5.5, 59.8], [-9.5, 56.5], [-10.8, 53.5], [-10.0, 50.8]];
  const chaseRoute = [[1.9, 51.05], [1.5, 53.0], [-0.5, 55.6], [-2.5, 56.1]];

  const [nx, ny] = proj([2.5, 56.8]);
  const [ax, ay] = proj([-10.2, 57.5]);
  const [ex, ey] = proj([-1.5, 52.6]);

  const sharedBase = `
    ${renderPolyLine(proj, retreatRoute, '#b91c1c', 3.4, '7,4', 'arr_red_arm3')}
    ${renderPolyLine(proj, chaseRoute, '#1d4ed8', 2.8, '', 'arr_blue_arm3')}
    <text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${ax.toFixed(1)}" y="${ay.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH ATLANTIC</text>
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">ENGLAND</text>`;

  const pins = [
    { id: 'gravelines_broadsides', num: '1', lon: 2.13, lat: 51.04, boxX: 965, boxY: 360, boxW: 385, color: '#1d4ed8', title: '1. Battle of Gravelines (8 Aug NS)', sub: 'English rapid-fire broadsides pierced Spanish hulls at close range.' },
    { id: 'tilbury_militia', num: '2', lon: 0.45, lat: 51.55, boxX: 965, boxY: 440, boxW: 385, color: '#059669', title: '2. Tilbury Speech (9 Aug OS / 19 Aug NS)', sub: 'Elizabeth rallied 16,000 militia guarding the Thames estuary.' },
    { id: 'irish_storm_wrecks', num: '3', lon: -10.1, lat: 53.95, boxX: 28, boxY: 220, boxW: 375, color: '#b45309', title: '3. Scottish & Irish Shipwrecks (Sept)', sub: 'Without spare anchors, gales shattered 24+ ships off Scotland & Ireland.' },
  ];
  console.log('PIN_COORDS armada_phase3:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, 2.13, 50.99, 'Gravelines', 14, 4, 'start')}
    ${renderCityDot(proj, 0.37, 51.45, 'Tilbury', -18, -12, 'end')}
    ${renderCityDot(proj, -3.19, 55.95, 'Firth of Forth', -10, -8, 'end')}
    ${renderCityDot(proj, -8.65, 54.28, 'Sligo Coast', 12, 4, 'start')}
    ${pins.map((p) => renderPinAndCallout(proj, p)).join('')}
  `;

  const quizBase = renderBaseCanvas({
    mapId: 'arm3q',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Site Quiz Map',
    title: 'Phase 3: North Sea & Atlantic (Aug–Sept 1588) — Locate Each Feature',
    pillText: 'QUIZ MODE',
    footerLeft: 'Close-Range Broadsides & Atlantic Shipwrecks',
    footerSub: 'Tap the numbered pin on the map that matches the Inspector Clue.',
    legendHtml,
  });
  const quizBody = `
    ${sharedBase}
    ${renderCityDot(proj, 2.13, 50.99, '', 0, 0, 'start')}
    ${renderCityDot(proj, 0.37, 51.45, '', 0, 0, 'start')}
    ${renderCityDot(proj, -3.19, 55.95, 'Firth of Forth', -10, -8, 'end')}
    ${renderCityDot(proj, -8.65, 54.28, '', 0, 0, 'start')}
  `.replace(/<text[^>]*data-check-box="1"><\/text>/g, '');

  const svgPath = path.join(OUT_MAIN_DIR, 'armada_phase3_gravelines_storm_route.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'armada_phase3_gravelines_storm_route_quiz.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'armada_phase3_gravelines_storm_route.png'), W);
  await verifyAndScreenshotSvg(quizSvgPath, path.join(RENDERS_DIR, 'armada_phase3_gravelines_storm_route_quiz.png'), W);
  console.log('✅ Compiled & verified armada_phase3_gravelines_storm_route.svg (+ quiz variant)');
}

// ----------------------------------------------------------------------------
// 4. ERA ATLAS 1: COURT, PARLIAMENT & KENILWORTH (c1568-1603)
// ----------------------------------------------------------------------------
async function buildEra1Atlas() {
  const proj = makeProjection(-5.8, 50.0, 2.2, 55.2, -1.8, [51, 54]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 114})">
      <rect x="0" y="0" width="320" height="92" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Part 1 Royal Court &amp; Progress Key</text>
      <line x1="14" y1="44" x2="46" y2="44" stroke="#b45309" stroke-width="2.8" stroke-dasharray="5,3" marker-end="url(#arr_amber_era1)"/>
      <text x="56" y="48" class="leg-item">1575 Royal Progress to Kenilworth</text>
      <circle cx="30" cy="70" r="6" fill="#b91c1c" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="74" class="leg-item">London palaces, Parliament &amp; Essex Rising</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'era1',
    proj,
    eyebrow: 'AQA 8145/2B Part 1 Atlas • Elizabeth’s Court & Parliament',
    title: 'Royal Palaces, Kenilworth Progress (1575) & Parliament (c1568–1603)',
    pillText: 'PART 1 GEOGRAPHY',
    footerLeft: 'Court Patronage, Progresses & Local JPs across England',
    footerSub: 'Royal progresses carried Elizabeth I into gentry and noble seats, while Lords Lieutenant and JPs enforced Crown law in counties.',
    legendHtml,
  });

  const progressRoute = [[-0.12, 51.5], [-1.25, 51.75], [-1.58, 52.33]];
  const [ex, ey] = proj([-1.6, 53.7]);
  const [wx, wy] = proj([-3.8, 52.3]);

  const body = `
    ${renderPolyLine(proj, progressRoute, '#b45309', 3.0, '6,3', 'arr_amber_era1')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">NORTHERN COUNCIL &amp; COUNTIES</text>
    <text x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    ${renderCityDot(proj, -0.12, 51.5, 'Westminster / Whitehall', 10, 4, 'start', 5.2, '#b91c1c')}
    ${renderCityDot(proj, -0.34, 51.4, 'Hampton Court', -10, 12, 'end')}
    ${renderCityDot(proj, -1.58, 52.33, 'Kenilworth Castle', 10, -6, 'start', 5.2, '#b45309')}
    ${renderCityDot(proj, 1.29, 52.63, 'Norwich (1578 Progress)', 10, 4, 'start')}
    ${renderCityDot(proj, -1.25, 51.75, 'Oxford', -10, 4, 'end')}
    ${renderPinAndCallout(proj, { num: '1', lon: -0.12, lat: 51.51, boxX: 920, boxY: 230, boxW: 390, color: '#b91c1c', title: '1. Whitehall, Westminster & Essex House (1601)', sub: 'Seat of Privy Council, Parliament & Essex’s failed London revolt.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: -1.58, lat: 52.33, boxX: 30, boxY: 170, boxW: 375, color: '#b45309', title: '2. Kenilworth Castle (1575 Royal Progress)', sub: 'Robert Dudley hosted Elizabeth for 19 days of pageants.' })}
  `;

  const svgPath = path.join(OUT_ATLAS_DIR, 'aqa_elizabethan_england_era_1_court_parliament.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'era1_court_parliament.png'), W);
  console.log('✅ Compiled & verified era1_court_parliament.svg');
}

// ----------------------------------------------------------------------------
// 5. ERA ATLAS 2: SOCIETY, POVERTY & OVERSEAS VOYAGES
// ----------------------------------------------------------------------------
async function buildEra2Atlas() {
  const proj = makeProjection(-6.0, 50.0, 2.2, 54.4, -1.9, [50.8, 53.5]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_TOP + 22})">
      <rect x="0" y="0" width="335" height="92" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Part 2 Society, Relief &amp; Maritime Key</text>
      <circle cx="30" cy="45" r="6" fill="#059669" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="49" class="leg-item">Gentry houses, Stamford &amp; local Poor Relief</text>
      <circle cx="30" cy="71" r="6" fill="#1d4ed8" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="75" class="leg-item">Atlantic ports (Drake, Hawkins &amp; Raleigh)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'era2',
    proj,
    eyebrow: 'AQA 8145/2B Part 2 Atlas • Life in Elizabethan Times',
    title: 'Great Rebuilding, Theatre, Poor Relief & Maritime Ports (c1568–1603)',
    pillText: 'PART 2 GEOGRAPHY',
    footerLeft: 'Gentry Wealth, Local Poor Laws & Atlantic Sea Ports',
    footerSub: 'Hardwick Hall and Stamford Almshouses reflected civic wealth and poverty anxiety while Plymouth launched global voyages.',
    legendHtml,
  });

  const [ex, ey] = proj([-2.2, 53.9]);
  const [sx, sy] = proj([-4.8, 49.85]);

  const body = `
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">ELIZABETHAN ENGLAND</text>
    <text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ATLANTIC TRADE &amp; ROANOKE APPROACH</text>
    ${renderCityDot(proj, -1.31, 53.16, 'Hardwick Hall (Derbyshire)', 10, -4, 'start', 5.0, '#059669')}
    ${renderCityDot(proj, -0.48, 52.65, 'Stamford (Burghley’s Almshouses)', -12, 4, 'end', 5.0, '#059669')}
    ${renderCityDot(proj, 1.29, 52.63, 'Norwich (1570 Census)', 10, -4, 'start', 4.8, '#059669')}
    ${renderCityDot(proj, -0.09, 51.5, 'Southwark (Globe Theatre)', 10, 4, 'start', 5.0, '#b45309')}
    ${renderCityDot(proj, -4.14, 50.37, 'Plymouth (Drake & Hawkins)', 12, -10, 'start', 5.2, '#1d4ed8')}
    ${renderPinAndCallout(proj, { num: '1', lon: -0.48, lat: 52.65, boxX: 930, boxY: 145, boxW: 400, color: '#059669', title: '1. Stamford & Norwich Local Relief', sub: 'Municipal poor rates and Burghley’s 1597 Almshouses shaped 1601.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: -4.14, lat: 50.37, boxX: 35, boxY: 250, boxW: 380, color: '#1d4ed8', title: '2. Plymouth & West Country Ports', sub: 'Launchpad for Drake (1577–80), Hawkins & Raleigh’s Roanoke.' })}
  `;

  const svgPath = path.join(OUT_ATLAS_DIR, 'aqa_elizabethan_england_era_2_society_voyages.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'era2_society_voyages.png'), W);
  console.log('✅ Compiled & verified era2_society_voyages.svg');
}

// ----------------------------------------------------------------------------
// 6. ERA ATLAS 3: TROUBLES AT HOME & ABROAD (c1568-1588)
// ----------------------------------------------------------------------------
async function buildEra3Atlas() {
  const proj = makeProjection(-6.0, 49.5, 5.0, 56.2, -0.5, [51, 55]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 114})">
      <rect x="0" y="0" width="340" height="92" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Part 3 Troubles at Home &amp; Abroad Key</text>
      <circle cx="30" cy="45" r="6" fill="#b91c1c" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="49" class="leg-item">1569 Northern Revolt &amp; Mary’s Prisons</text>
      <line x1="14" y1="71" x2="46" y2="71" stroke="#1d4ed8" stroke-width="2.8" marker-end="url(#arr_blue_era3)"/>
      <text x="56" y="75" class="leg-item">1585 Netherlands Troops &amp; 1588 Armada</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'era3',
    proj,
    eyebrow: 'AQA 8145/2B Part 3 Atlas • Troubles at Home and Abroad',
    title: 'Northern Rebellion, Mary Queen of Scots & Conflict with Spain (1568–88)',
    pillText: 'PART 3 GEOGRAPHY',
    footerLeft: 'Catholic Plots, Dutch Intervention & Channel Clash',
    footerSub: 'From Durham (1569) and Fotheringhay (1587) to Leicester’s 1585 expedition to Antwerp and the 1588 Spanish Armada.',
    legendHtml,
  });

  const dutchExpedition = [[1.4, 51.95], [3.5, 51.45], [4.4, 51.22]];
  const [nsx, nsy] = proj([2.5, 54.4]);

  const body = `
    ${renderPolyLine(proj, dutchExpedition, '#1d4ed8', 3.0, '', 'arr_blue_era3')}
    <text x="${nsx.toFixed(1)}" y="${nsy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    ${renderCityDot(proj, -1.58, 54.77, 'Durham (1569 Northern Revolt)', 10, 4, 'start', 5.0, '#b91c1c')}
    ${renderCityDot(proj, -1.73, 52.86, 'Tutbury / Chartley', -10, 4, 'end', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -0.44, 52.52, 'Fotheringhay (1587 Exec.)', 10, 4, 'start', 5.2, '#b91c1c')}
    ${renderCityDot(proj, 4.4, 51.22, 'Antwerp (Spanish Netherlands)', 10, 4, 'start', 5.0, '#1d4ed8')}
    ${renderCityDot(proj, 2.13, 50.99, 'Gravelines (1588)', -10, 12, 'end', 4.8, '#b45309')}
    ${renderPinAndCallout(proj, { num: '1', lon: -1.58, lat: 54.77, boxX: 28, boxY: 110, boxW: 350, color: '#b91c1c', title: '1. Northern Rebellion (1569)', sub: 'Catholic Earls celebrated Mass in Durham Cathedral.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: 4.4, lat: 51.22, boxX: 980, boxY: 220, boxW: 365, color: '#1d4ed8', title: '2. Treaty of Nonsuch (1585)', sub: 'Dudley led English troops to aid Dutch Protestants.' })}
  `;

  const svgPath = path.join(OUT_ATLAS_DIR, 'aqa_elizabethan_england_era_3_troubles_armada.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'era3_troubles_armada.png'), W);
  console.log('✅ Compiled & verified era3_troubles_armada.svg');
}

async function main() {
  await buildArmadaPhase1();
  await buildArmadaPhase2();
  await buildArmadaPhase3();
  await buildEra1Atlas();
  await buildEra2Atlas();
  await buildEra3Atlas();
  console.log('\n🎉 All 6 Natural Earth d3-geo SVGs compiled & passed 0-Overlap / 0-Clip Gate!');
}

main().catch((err) => {
  console.error('❌ GIS compilation failed:', err);
  process.exit(1);
});
