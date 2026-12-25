/**
 * Deterministic d3-geo GIS Historical Atlas & Tactical Campaign Compiler
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/A): Norman England, c1066–c1100
 *
 * Compiles:
 *  1. 3 Battle of Hastings Tactical Phase SVGs (1400x840) for 2027 Historic Environment (`aqa_he_norman_2027_battle_of_hastings.json`):
 *     - public/images/aqa_norman_england/hastings_phase1_landing_march.svg
 *     - public/images/aqa_norman_england/hastings_phase2_senlac_shieldwall.svg
 *     - public/images/aqa_norman_england/hastings_phase3_feigned_retreat_victory.svg
 *  2. 3 Chronological Era Atlas SVGs (1400x840) for Living Timelines & Textbook/Studio reference:
 *     - public/images/aqa_norman_england/atlas/aqa_norman_england_era_1_conquest_control.svg
 *     - public/images/aqa_norman_england/atlas/aqa_norman_england_era_2_feudal_domesday_towns.svg
 *     - public/images/aqa_norman_england/atlas/aqa_norman_england_era_3_church_monasticism.svg
 *
 * All 6 SVGs pass Headless Chrome 0-Overlap / 0-Edge-Clip Gate (`verifyAndScreenshotSvg`).
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_MAIN_DIR = path.join(ROOT, 'public', 'images', 'aqa_norman_england');
const OUT_ATLAS_DIR = path.join(OUT_MAIN_DIR, 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fef07e9f-cfb0-4b45-99db-c157474b25c8\\scratch',
  'gis_renders_aqa_norman',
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
    <marker id="arr_green_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#047857"/>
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
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/2B/A</text>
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
// 1. HASTINGS PHASE 1: STAMFORD BRIDGE TO PEVENSEY LANDING (Sept - 13 Oct 1066)
// ----------------------------------------------------------------------------
async function buildHastingsPhase1() {
  const proj = makeProjection(-4.5, 48.8, 3.2, 54.8, -0.6, [50, 54]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 134})">
      <rect x="0" y="0" width="355" height="112" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Phase 1 Campaign Key (Sept – 13 Oct 1066)</text>
      <line x1="14" y1="42" x2="48" y2="42" stroke="#1d4ed8" stroke-width="3.0" marker-end="url(#arr_blue_has1)"/>
      <text x="58" y="46" class="leg-item">Harold’s forced march (~190 mi N &amp; ~250 mi S)</text>
      <line x1="14" y1="67" x2="48" y2="67" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_has1)"/>
      <text x="58" y="71" class="leg-item">Duke William’s Channel crossing (28 Sept 1066)</text>
      <circle cx="31" cy="92" r="6" fill="#b45309" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="96" class="leg-item">Pevensey Roman fort &amp; Hastings supply base</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'has1',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Battle of Hastings Phase 1',
    title: 'Two Invasions, Pevensey Landing & the Forced March South (Sept–Oct 1066)',
    pillText: 'STRATEGIC APPROACH',
    footerLeft: 'Stamford Bridge (25 Sept) to Pevensey & Hastings (28 Sept – 13 Oct)',
    footerSub: 'Hardrada’s northern invasion pulled Harold 190 miles north, allowing William’s fleet to land unopposed in Sussex.',
    legendHtml,
  });

  const haroldNorth = [[-0.12, 51.5], [-0.5, 52.6], [-0.95, 53.99]];
  const haroldSouth = [[-0.9, 53.95], [-0.45, 52.5], [-0.12, 51.5], [0.48, 50.91]];
  const williamCross = [[1.64, 50.19], [0.95, 50.45], [0.33, 50.82]];

  const [ex, ey] = proj([-1.9, 52.9]);
  const [fx, fy] = proj([0.5, 49.45]);
  const [cx, cy] = proj([-1.3, 50.1]);

  const sharedBase = `
    ${renderPolyLine(proj, haroldNorth, '#1d4ed8', 2.6, '6,3', 'arr_blue_has1')}
    ${renderPolyLine(proj, haroldSouth, '#1d4ed8', 3.2, '', 'arr_blue_has1')}
    ${renderPolyLine(proj, williamCross, '#b91c1c', 3.4, '', 'arr_red_has1')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF ENGLAND</text>
    <text x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">DUCHY OF NORMANDY</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>`;

  // Numbering strictly matches aqa_he_norman_2027_battle_of_hastings.json hotspot order!
  const pins = [
    { id: 'pevensey_landing', num: '1', lon: 0.25, lat: 50.76, boxX: 28, boxY: 225, boxW: 395, color: '#b91c1c', title: '1. Unopposed Pevensey Landing (28 Sept)', sub: 'Saxon fleet stood down; William fortified Pevensey & Hastings.' },
    { id: 'stamford_march', num: '2', lon: -0.95, lat: 53.99, boxX: 920, boxY: 115, boxW: 415, color: '#1d4ed8', title: '2. Stamford Bridge Victory (25 Sept 1066)', sub: 'Harold crushed Hardrada and Tostig, draining key housecarls.' },
    { id: 'senlac_bottleneck', num: '3', lon: 0.62, lat: 50.97, boxX: 920, boxY: 345, boxW: 415, color: '#b45309', title: '3. Race to Senlac Ridge (13 Oct 1066)', sub: 'Harold blocked the London road atop a steep Weald bottleneck.' },
  ];
  console.log('PIN_COORDS hastings_phase1:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, -0.95, 53.99, 'Stamford Bridge (25 Sept)', 10, 4, 'start', 5.0, '#1d4ed8')}
    ${renderCityDot(proj, -0.12, 51.5, 'London (6–11 Oct)', -12, 4, 'end', 5.0, '#0f172a')}
    ${renderCityDot(proj, 0.33, 50.82, 'Pevensey (28 Sept)', -12, 14, 'end', 4.6, '#b91c1c')}
    ${renderCityDot(proj, 0.48, 50.91, 'Senlac Ridge', 12, -12, 'start', 4.8, '#b45309')}
    ${renderCityDot(proj, 1.64, 50.19, 'St-Valery-sur-Somme', 10, 8, 'start', 4.6, '#b91c1c')}
    ${pins.map((p) => renderPinAndCallout(proj, p)).join('')}
  `;

  const quizBase = renderBaseCanvas({
    mapId: 'has1q',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Site Quiz Map',
    title: 'Phase 1: Approach & Landing (Sept–13 Oct 1066) — Locate Each Feature',
    pillText: 'QUIZ MODE',
    footerLeft: 'Stamford Bridge (25 Sept) to Pevensey & Hastings (28 Sept – 13 Oct)',
    footerSub: 'Tap the numbered pin on the map that matches the Inspector Clue.',
    legendHtml,
  });
  const quizBody = `
    ${sharedBase}
    ${renderCityDot(proj, -0.12, 51.5, 'London (6–11 Oct)', -12, 4, 'end', 5.0, '#0f172a')}
    ${renderCityDot(proj, 1.64, 50.19, 'St-Valery-sur-Somme', 10, 8, 'start', 4.6, '#b91c1c')}
  `;

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase1_landing_march.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'hastings_phase1_landing_march_quiz.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'hastings_phase1_landing_march.png'), W);
  await verifyAndScreenshotSvg(quizSvgPath, path.join(RENDERS_DIR, 'hastings_phase1_landing_march_quiz.png'), W);
  console.log('✅ Compiled & verified hastings_phase1_landing_march.svg (+ quiz variant)');
}

// ----------------------------------------------------------------------------
// 2. HASTINGS PHASE 2: TOPOGRAPHIC BATTLEFIELD DIAGRAM — SENLAC RIDGE & TELHAM HILL
// ----------------------------------------------------------------------------
async function buildHastingsPhase2() {
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 142})">
      <rect x="0" y="0" width="388" height="122" rx="8" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Phase 2 Battlefield Key (14 Oct, c9:00–14:00)</text>
      <line x1="14" y1="42" x2="48" y2="42" stroke="#1d4ed8" stroke-width="5.5"/>
      <text x="58" y="46" class="leg-item">Anglo-Saxon shieldwall along Senlac (~275 ft ASL)</text>
      <line x1="14" y1="67" x2="48" y2="67" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_has2)"/>
      <text x="58" y="71" class="leg-item">Norman uphill assaults (Breton / Norman / Flemish)</text>
      <rect x="14" y="83" width="34" height="12" rx="3" fill="#bae6fd" stroke="#0284c7" stroke-width="1"/>
      <text x="58" y="93" class="leg-item">Marshy stream valleys blocking cavalry flanks</text>
      <line x1="14" y1="110" x2="48" y2="110" stroke="#78716c" stroke-width="2.5" stroke-dasharray="6,4"/>
      <text x="58" y="114" class="leg-item">London–Hastings ridgeway (sole dry track north)</text>
    </g>`;

  const openCanvas = (id, eyebrow, title, pill) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .topo-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 800; fill: #365314; letter-spacing: 0.7px; }
      .elev-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.5px; font-weight: 700; fill: #4d7c0f; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #1e293b; letter-spacing: 1.2px; }
      .water-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 11px; font-style: italic; font-weight: 700; fill: #0369a1; }
      .unit-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 800; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.1px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10px; font-weight: 700; fill: #1e293b; }
    ]]></style>
    <clipPath id="clip_${id}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <marker id="arr_red_has2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b91c1c"/>
    </marker>
    <marker id="arr_blue_has2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
  </defs>
  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#f1efe6"/>
  <g clip-path="url(#clip_${id})">`;

  const closeCanvas = (eyebrow, title, pill, footerLeft, footerSub) => `
    ${legendHtml}
  </g>
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 270}" y="16" width="244" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="${W - 148}" y="36" text-anchor="middle" class="hdr-pill">${esc(pill)}</text>
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="144" height="24" rx="4" fill="#fbbf24"/>
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/2B/A</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`;

  // Schematic topographic battlefield terrain (North at top, London Road running NW-SE)
  const treeClusters = [
    [120, 120], [220, 108], [320, 134], [430, 114], [540, 128], [650, 110],
    [760, 130], [870, 112], [980, 128], [1090, 114], [1210, 124], [1310, 110],
    [180, 178], [380, 172], [600, 174], [810, 170], [1040, 174], [1260, 176],
  ].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="#86a678" opacity="0.55"/><circle cx="${x+16}" cy="${y+6}" r="16" fill="#6f9160" opacity="0.55"/>`).join('');

  const buildTerrain = (quizMode) => `
    <!-- Subtle topographic grid -->
    <g stroke="#e0dccf" stroke-width="0.8">
      <line x1="0" y1="220" x2="1400" y2="220"/><line x1="0" y1="360" x2="1400" y2="360"/>
      <line x1="0" y1="500" x2="1400" y2="500"/><line x1="0" y1="640" x2="1400" y2="640"/>
      <line x1="350" y1="64" x2="350" y2="772"/><line x1="700" y1="64" x2="700" y2="772"/><line x1="1050" y1="64" x2="1050" y2="772"/>
    </g>

    <!-- Anderida Weald Woodland Band (Harold's Rear) -->
    <rect x="0" y="64" width="1400" height="145" fill="#d9e4d1"/>
    ${treeClusters}
    <text x="700" y="106" text-anchor="middle" class="pol-lbl" data-check-box="1">ANDERIDA WEALD WOODLAND${quizMode ? '' : ' (DENSE FOREST AT HAROLD’S REAR)'}</text>

    <!-- Valley floor contour -->
    <rect x="0" y="209" width="1400" height="563" fill="#eae5d5"/>

    <!-- West & East Marshy Stream Valleys (Flanking Senlac Ridge) -->
    <path d="M 330 209 C 345 310, 395 360, 415 440 C 435 520, 360 560, 325 650 L 395 655 C 430 565, 505 525, 480 430 C 455 345, 415 295, 405 209 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.3" opacity="0.82"/>
    <path d="M 1015 209 C 995 300, 960 355, 935 440 C 910 520, 975 565, 1020 650 L 950 655 C 905 570, 840 520, 868 430 C 895 340, 925 295, 945 209 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.3" opacity="0.82"/>
    ${quizMode ? '' : `
    <text x="358" y="425" text-anchor="end" class="water-lbl" data-check-box="1">Western</text>
    <text x="358" y="440" text-anchor="end" class="water-lbl" data-check-box="1">Boggy Valley</text>
    <text x="980" y="425" text-anchor="start" class="water-lbl" data-check-box="1">Eastern</text>
    <text x="980" y="440" text-anchor="start" class="water-lbl" data-check-box="1">Marshy Stream</text>`}

    <!-- Senlac Ridge Layered Topographic Contours (~275 ft ASL) -->
    <ellipse cx="700" cy="318" rx="285" ry="96" fill="#d9ead3" stroke="#84a98c" stroke-width="1.5"/>
    <ellipse cx="700" cy="310" rx="235" ry="70" fill="#c7e1be" stroke="#6a994e" stroke-width="1.4"/>
    <ellipse cx="700" cy="304" rx="180" ry="44" fill="#b4d5a7" stroke="#52796f" stroke-width="1.4"/>

    <!-- Telham Hill Contours (~360 ft ASL) -->
    <ellipse cx="700" cy="610" rx="270" ry="95" fill="#e5d8c3" stroke="#b08968" stroke-width="1.5"/>
    <ellipse cx="700" cy="612" rx="205" ry="64" fill="#dbc8ad" stroke="#9c6644" stroke-width="1.4"/>
    <ellipse cx="700" cy="614" rx="135" ry="36" fill="#cfb490" stroke="#7f5539" stroke-width="1.4"/>

    <!-- London–Hastings Ridgeway Road (drawn behind elevation labels for crisp legibility) -->
    <path d="M 678 64 L 686 210 L 696 300 L 716 490 L 758 650 L 820 772" fill="none" stroke="#78716c" stroke-width="3.2" stroke-dasharray="7,5"/>
    <text x="670" y="198" text-anchor="end" class="elev-lbl" fill="#57534e">London Road &#8593;</text>
    <text x="832" y="756" text-anchor="start" class="elev-lbl" fill="#57534e">To Hastings (7 mi) &#8595;</text>

    <!-- Contour labels -->
    <text x="895" y="256" class="elev-lbl">~220 ft</text>
    <text x="838" y="278" class="elev-lbl">~250 ft</text>
    <text x="700" y="280" text-anchor="middle" class="topo-lbl" data-check-box="1" style="paint-order:stroke;stroke:#b4d5a7;stroke-width:4px;">SENLAC RIDGE (~275 ft ASL${quizMode ? '' : ' · 750m CREST'})</text>
    <text x="700" y="476" text-anchor="middle" class="topo-lbl" fill="#64748b" style="paint-order:stroke;stroke:#eae5d5;stroke-width:4px;">LOWER SLOPE &amp; STREAM SADDLE</text>
    <text x="700" y="620" text-anchor="middle" class="topo-lbl" fill="#582f0e" data-check-box="1" style="paint-order:stroke;stroke:#cfb490;stroke-width:4px;">TELHAM HILL (~360 ft ASL${quizMode ? '' : ' · NORMAN MUSTER'})</text>

    <!-- Compass Rose -->
    <g transform="translate(1322, 694)">
      <circle cx="0" cy="0" r="24" fill="rgba(255,255,255,0.9)" stroke="#334155" stroke-width="1.4"/>
      <polygon points="0,-16 5,0 0,-3 -5,0" fill="#0f172a"/>
      <polygon points="0,16 5,0 0,3 -5,0" fill="#94a3b8"/>
      <text x="0" y="-29" text-anchor="middle" class="topo-lbl" font-size="11">N</text>
    </g>

    <!-- Anglo-Saxon Shieldwall (Crest of Senlac Ridge) -->
    <path d="M 526 318 C 600 310, 800 310, 874 318" fill="none" stroke="#1e3a8a" stroke-width="12" stroke-linecap="round"/>
    <path d="M 526 318 C 600 310, 800 310, 874 318" fill="none" stroke="#60a5fa" stroke-width="2.2" stroke-dasharray="10,6" stroke-linecap="round"/>
    ${quizMode ? '' : '<text x="700" y="346" text-anchor="middle" class="unit-lbl" fill="#1e3a8a" data-check-box="1">Housecarls (Centre) &amp; Fyrd (Flanks)</text>'}

    <!-- 3 Separated Norman Uphill Assaults -->
    <path d="M 548 565 C 538 500, 540 435, 558 360" fill="none" stroke="#b91c1c" stroke-width="3.4" marker-end="url(#arr_red_has2)"/>
    <path d="M 700 558 C 700 495, 700 435, 700 364" fill="none" stroke="#b91c1c" stroke-width="4.0" marker-end="url(#arr_red_has2)"/>
    <path d="M 852 565 C 860 500, 858 435, 840 360" fill="none" stroke="#b91c1c" stroke-width="3.4" marker-end="url(#arr_red_has2)"/>
    ${quizMode ? '' : `
    <text x="530" y="544" text-anchor="end" class="unit-lbl" fill="#991b1b">Breton Left</text>
    <text x="716" y="546" text-anchor="start" class="unit-lbl" fill="#991b1b">Norman Centre</text>
    <text x="868" y="544" text-anchor="start" class="unit-lbl" fill="#991b1b">Franco-Flemish</text>`}
  `;

  // Pin positions strictly match aqa_he_norman_2027_battle_of_hastings.json Phase 2 order:
  // 1 = senlac_shieldwall, 2 = marshy_flanks, 3 = breton_rumour
  const p2Pins = [
    { id: 'senlac_shieldwall', num: '1', x: 700, y: 314, boxX: 28, boxY: 222, boxW: 360, color: '#1d4ed8', title: '1. Housecarl Shieldwall (c9:00–12:30)', sub: 'Locked kite shields & Danish axes held the steep ridge crest.' },
    { id: 'marshy_flanks', num: '2', x: 902, y: 428, boxX: 1005, boxY: 290, boxW: 368, color: '#047857', title: '2. Marshy Streams & Flank Bottleneck', sub: 'Boggy valleys forced Normans into costly uphill frontal waves.' },
    { id: 'breton_rumour', num: '3', x: 544, y: 448, boxX: 28, boxY: 478, boxW: 360, color: '#b91c1c', title: '3. Breton Left-Flank Break & Helmet Rally', sub: 'William lifted his nasal helmet to stop panic & trap pursuers.' },
  ];
  console.log('PIN_COORDS hastings_phase2:', p2Pins.map((p) => ({ id: p.id, xPct: Number(((p.x / W) * 100).toFixed(1)), yPct: Number(((p.y / H) * 100).toFixed(1)) })));

  const calloutsHtml = p2Pins.map((p) => {
    const nearX = Math.max(p.boxX, Math.min(p.boxX + p.boxW, p.x));
    const nearY = Math.max(p.boxY, Math.min(p.boxY + 46, p.y));
    return `
      <line x1="${p.x}" y1="${p.y}" x2="${nearX}" y2="${nearY}" stroke="${p.color}" stroke-width="1.8" stroke-dasharray="3,2"/>
      <circle cx="${p.x}" cy="${p.y}" r="11" fill="${p.color}" stroke="#ffffff" stroke-width="2"/>
      <text x="${p.x}" y="${p.y}" class="pin-num">${p.num}</text>
      <g data-check-box="1">
        <rect x="${p.boxX}" y="${p.boxY}" width="${p.boxW}" height="46" rx="6" fill="rgba(255,255,255,0.97)" stroke="${p.color}" stroke-width="1.7"/>
        <text x="${p.boxX + 10}" y="${p.boxY + 18}" class="callout-title" fill="${p.color}">${esc(p.title)}</text>
        <text x="${p.boxX + 10}" y="${p.boxY + 34}" class="callout-sub">${esc(p.sub)}</text>
      </g>`;
  }).join('');

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase2_senlac_shieldwall.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'hastings_phase2_senlac_shieldwall_quiz.svg');
  fs.writeFileSync(
    svgPath,
    openCanvas('has2')
      + buildTerrain(false) + calloutsHtml
      + closeCanvas('AQA 2027 Historic Environment • Battle of Hastings Phase 2', 'Senlac Ridge: Topographic Battlefield Plan (14 October 1066)', 'TERRAIN & SHIELDWALL', 'Battlefield Contours: Senlac Ridge, Boggy Flanking Valleys & Telham Hill', 'Marshy streams hemmed both flanks, forcing Bretons, Normans, and Franco-Flemish divisions uphill into locked housecarl shields.'),
    'utf8',
  );
  fs.writeFileSync(
    quizSvgPath,
    openCanvas('has2q')
      + buildTerrain(true)
      + closeCanvas('AQA 2027 Historic Environment • Site Quiz Map', 'Phase 2: Senlac Ridge Terrain — Locate Each Feature', 'QUIZ MODE', 'Battlefield Contours: Senlac Ridge, Boggy Flanking Valleys & Telham Hill', 'Tap the numbered pin on the map that matches the Inspector Clue.'),
    'utf8',
  );
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'hastings_phase2_senlac_shieldwall.png'), W);
  await verifyAndScreenshotSvg(quizSvgPath, path.join(RENDERS_DIR, 'hastings_phase2_senlac_shieldwall_quiz.png'), W);
  console.log('✅ Compiled & verified hastings_phase2_senlac_shieldwall.svg (+ quiz variant)');
}

// ----------------------------------------------------------------------------
// 3. HASTINGS PHASE 3: FEIGNED RETREATS, HAROLD'S DEATH & SUBMISSION (Oct-Dec 1066)
// ----------------------------------------------------------------------------
async function buildHastingsPhase3() {
  const proj = makeProjection(-2.2, 50.5, 2.0, 52.3, -0.1, [50.8, 52.0]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 134})">
      <rect x="0" y="0" width="375" height="112" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Phase 3 Victory &amp; Submission Key (Oct–Dec 1066)</text>
      <line x1="14" y1="42" x2="48" y2="42" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_has3)"/>
      <text x="58" y="46" class="leg-item">William’s coastal &amp; Thames encirclement march</text>
      <line x1="14" y1="67" x2="48" y2="67" stroke="#b45309" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="58" y="71" class="leg-item">Combined arms &amp; feigned retreats break shieldwall</text>
      <circle cx="31" cy="92" r="6" fill="#047857" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="96" class="leg-item">Berkhamsted surrender &amp; Westminster Coronation</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'has3',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Battle of Hastings Phase 3',
    title: 'Feigned Retreats, Harold’s Death & the March to Coronation (Oct–Dec 1066)',
    pillText: 'DECISIVE AFTERMATH',
    footerLeft: 'From Senlac Ridge to Dover, Winchester, Berkhamsted & Westminster Abbey',
    footerSub: 'After feigned retreats and archers broke Harold’s shieldwall, William circled London to force Edgar Ætheling’s surrender.',
    legendHtml,
  });

  const marchPath = [
    [0.48, 50.91],
    [1.08, 51.0],
    [1.31, 51.13],
    [1.08, 51.28],
    [0.4, 51.39],
    [-0.12, 51.48],
    [-0.7, 51.47],
    [-1.12, 51.6],
    [-0.9, 51.72],
    [-0.56, 51.76],
    [-0.12, 51.5],
  ];
  const winchesterSpur = [[-1.12, 51.6], [-1.31, 51.06]];

  const [ex, ey] = proj([-1.2, 52.05]);
  const [cx, cy] = proj([0.5, 50.65]);

  const sharedBase = `
    ${renderPolyLine(proj, winchesterSpur, '#047857', 2.4, '5,4', 'arr_green_has3')}
    ${renderPolyLine(proj, marchPath, '#b91c1c', 3.4, '', 'arr_red_has3')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SOUTHERN ENGLAND</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>`;

  // Numbering strictly matches aqa_he_norman_2027_battle_of_hastings.json Phase 3 order:
  // 1 = feigned_retreats, 2 = battle_abbey_altar, 3 = berkhamsted_coronation
  const p3Pins = [
    { id: 'feigned_retreats', num: '1', lon: 0.34, lat: 50.87, boxX: 28, boxY: 115, boxW: 390, color: '#b91c1c', title: '1. Feigned Retreats & Combined Arms', sub: 'Cavalry lured fyrd downhill below Senlac Ridge.' },
    { id: 'battle_abbey_altar', num: '2', lon: 0.56, lat: 50.94, boxX: 950, boxY: 175, boxW: 400, color: '#b45309', title: '2. Harold’s Death & Battle Abbey Altar', sub: 'High altar vowed over the ridge spot where Harold fell.' },
    { id: 'berkhamsted_coronation', num: '3', lon: -0.56, lat: 51.76, boxX: 28, boxY: 245, boxW: 390, color: '#047857', title: '3. Berkhamsted Surrender & Coronation', sub: 'Edgar Ætheling & earls submitted; crowned 25 Dec 1066.' },
  ];
  console.log('PIN_COORDS hastings_phase3:', p3Pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover (Fortified)', 10, 4, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, 1.08, 51.28, 'Canterbury', 10, -8, 'start', 4.6, '#0f172a')}
    ${renderCityDot(proj, -1.12, 51.6, 'Wallingford (Thames Crossing)', -12, 4, 'end', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester (Royal Treasury)', -12, 6, 'end', 4.8, '#047857')}
    ${renderCityDot(proj, -0.56, 51.76, 'Berkhamsted', -14, -12, 'end', 4.8, '#047857')}
    ${renderCityDot(proj, -0.12, 51.5, 'Westminster (25 Dec)', 12, -10, 'start', 5.4, '#1d4ed8')}
    ${p3Pins.map((p) => renderPinAndCallout(proj, p)).join('')}
  `;

  const quizBase = renderBaseCanvas({
    mapId: 'has3q',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Site Quiz Map',
    title: 'Phase 3: Aftermath & Coronation (Oct–Dec 1066) — Locate Each Feature',
    pillText: 'QUIZ MODE',
    footerLeft: 'From Senlac Ridge to Dover, Wallingford, Berkhamsted & Westminster',
    footerSub: 'Tap the numbered pin on the map that matches the Inspector Clue.',
    legendHtml,
  });
  const quizBody = `
    ${sharedBase}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', 10, 4, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -1.12, 51.6, 'Wallingford', -12, 4, 'end', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester', -12, 6, 'end', 4.8, '#047857')}
    ${renderCityDot(proj, -0.12, 51.5, 'Westminster', 12, -10, 'start', 5.4, '#1d4ed8')}
  `;

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase3_feigned_retreat_victory.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'hastings_phase3_feigned_retreat_victory_quiz.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'hastings_phase3_feigned_retreat_victory.png'), W);
  await verifyAndScreenshotSvg(quizSvgPath, path.join(RENDERS_DIR, 'hastings_phase3_feigned_retreat_victory_quiz.png'), W);
  console.log('✅ Compiled & verified hastings_phase3_feigned_retreat_victory.svg (+ quiz variant)');
}

// ----------------------------------------------------------------------------
// 4. ERA ATLAS 1: CONQUEST, MARCHER EARLDOMS, REVOLTS & HARRYING (1066-1100)
// ----------------------------------------------------------------------------
async function buildEra1Atlas() {
  const proj = makeProjection(-5.8, 49.9, 2.2, 55.8, -1.8, [51, 55]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 124})">
      <rect x="0" y="0" width="350" height="102" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Part 1 Conquest &amp; Control Key (1066–1100)</text>
      <circle cx="30" cy="45" r="6" fill="#b91c1c" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="49" class="leg-item">1068–75 Rebellions &amp; Harrying of the North</text>
      <circle cx="30" cy="69" r="6" fill="#b45309" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="73" class="leg-item">Marcher Earldoms (Chester, Shrewsbury, Hereford)</text>
      <circle cx="30" cy="91" r="6" fill="#1d4ed8" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="95" class="leg-item">1088 Odo Rebellion (Rochester &amp; Pevensey)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'era1',
    proj,
    eyebrow: 'AQA 8145/2B/A Part 1 Atlas • Conquest & Control (c1066–c1100)',
    title: 'Revolts, Harrying of the North, Marcher Castles & 1088 Crisis',
    pillText: 'PART 1 GEOGRAPHY',
    footerLeft: 'Establishing Norman Authority from Exeter and York to Ely and Rochester',
    footerSub: 'William I crushed Exeter (1068), York (1069–70), Ely (1071), and the 1075 Earls before William II defeated Odo at Rochester (1088).',
    legendHtml,
  });

  const [wx, wy] = proj([-3.8, 52.3]);
  const [nsx, nsy] = proj([1.2, 54.5]);

  const body = `
    <text x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    <text x="${nsx.toFixed(1)}" y="${nsy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    ${renderCityDot(proj, -1.08, 53.96, 'York (1069–70 Harrying)', 10, -4, 'start', 5.2, '#b91c1c')}
    ${renderCityDot(proj, -2.89, 53.19, 'Chester (Marcher Earldom)', -12, -4, 'end', 5.0, '#b45309')}
    ${renderCityDot(proj, -2.75, 52.71, 'Shrewsbury (Marcher)', -12, 4, 'end', 4.8, '#b45309')}
    ${renderCityDot(proj, -2.71, 52.05, 'Hereford (Marcher)', -12, 8, 'end', 4.8, '#b45309')}
    ${renderCityDot(proj, 0.26, 52.4, 'Isle of Ely (Hereward 1071)', -12, -10, 'end', 5.0, '#b91c1c')}
    ${renderCityDot(proj, 1.3, 52.63, 'Norwich (1075 Revolt)', 10, -4, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -3.53, 50.72, 'Exeter (1068 Siege)', -12, 4, 'end', 5.0, '#b91c1c')}
    ${renderCityDot(proj, 0.5, 51.39, 'Rochester (1088 Siege)', -12, -10, 'end', 5.2, '#1d4ed8')}
    ${renderPinAndCallout(proj, { num: '1', lon: -1.08, lat: 53.96, boxX: 930, boxY: 115, boxW: 410, color: '#b91c1c', title: '1. Harrying of the North (Winter 1069–70)', sub: 'Scorched fields, burned seed & dual castles broke northern revolt.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: -2.75, lat: 52.71, boxX: 28, boxY: 130, boxW: 385, color: '#b45309', title: '2. Three Marcher Earldoms (1067–71)', sub: 'Trusted barons held special castle-building & tax powers on Wales.' })}
    ${renderPinAndCallout(proj, { num: '3', lon: 0.5, lat: 51.39, boxX: 930, boxY: 625, boxW: 410, color: '#1d4ed8', title: '3. William II & Rochester (1088)', sub: 'English fyrd helped Rufus crush Bishop Odo’s baronial rising.' })}
  `;

  const svgPath = path.join(OUT_ATLAS_DIR, 'aqa_norman_england_era_1_conquest_control.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'era1_conquest_control.png'), W);
  console.log('✅ Compiled & verified era1_conquest_control.svg');
}

// ----------------------------------------------------------------------------
// 5. ERA ATLAS 2: FEUDALISM, DOMESDAY, FOREST LAWS & TOWNS
// ----------------------------------------------------------------------------
async function buildEra2Atlas() {
  const proj = makeProjection(-5.8, 50.0, 2.2, 54.8, -1.8, [50.8, 53.8]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 114})">
      <rect x="0" y="0" width="355" height="92" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Part 2 Feudal, Legal &amp; Economic Key</text>
      <circle cx="30" cy="45" r="6" fill="#047857" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="49" class="leg-item">Royal treasury, Domesday hub &amp; White Tower</text>
      <circle cx="30" cy="71" r="6" fill="#b45309" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="75" class="leg-item">New Forest hunting zone &amp; growing Norman towns</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'era2',
    proj,
    eyebrow: 'AQA 8145/2B/A Part 2 Atlas • Life Under the Normans',
    title: 'Feudal Lordship, Domesday Circuits, Forest Laws & Towns (c1066–c1100)',
    pillText: 'PART 2 GEOGRAPHY',
    footerLeft: 'Winchester Treasury, White Tower, New Forest & Growing Boroughs',
    footerSub: 'Domesday commissioners rode seven circuits in 1086 before Winchester stored the tax record and Salisbury hosted feudal homage.',
    legendHtml,
  });

  const [ex, ey] = proj([-2.2, 54.15]);

  const body = `
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">DOMESDAY CIRCUITS OF ENGLAND (1086)</text>
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester (Domesday Treasury)', -12, -10, 'end', 5.2, '#047857')}
    ${renderCityDot(proj, -1.79, 51.07, 'Old Sarum / Salisbury (1086 Oath)', -12, 12, 'end', 5.0, '#047857')}
    ${renderCityDot(proj, -1.62, 50.86, 'New Forest (Royal Forest Law)', -12, 12, 'end', 5.0, '#b45309')}
    ${renderCityDot(proj, -0.07, 51.51, 'London (White Tower Keep)', -12, -10, 'end', 5.4, '#047857')}
    ${renderCityDot(proj, -0.54, 53.23, 'Lincoln (Stone Merchant Houses)', -12, -8, 'end', 5.0, '#b45309')}
    ${renderCityDot(proj, -1.15, 52.95, 'Nottingham (French & English Boroughs)', -12, 4, 'end', 4.8, '#b45309')}
    ${renderCityDot(proj, 1.3, 52.63, 'Norwich (French Borough & Market)', 10, 4, 'start', 4.8, '#b45309')}
    ${renderPinAndCallout(proj, { num: '1', lon: -0.07, lat: 51.51, boxX: 930, boxY: 615, boxW: 410, color: '#047857', title: '1. The White Tower, London (Begun c1078)', sub: 'Caen stone keep projecting Norman kingship beside Thames trade.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: -1.62, lat: 50.86, boxX: 28, boxY: 365, boxW: 390, color: '#b45309', title: '2. New Forest & Royal Forest Laws', sub: 'Cleared villages, reserved royal deer & blinded poachers.' })}
    ${renderPinAndCallout(proj, { num: '3', lon: -0.54, lat: 53.23, boxX: 930, boxY: 115, boxW: 410, color: '#1d4ed8', title: '3. Lincoln, Norwich & Nottingham Boroughs', sub: 'Towns expanded with French quarters, guilds & burgage tenure.' })}
  `;

  const svgPath = path.join(OUT_ATLAS_DIR, 'aqa_norman_england_era_2_feudal_domesday_towns.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'era2_feudal_domesday_towns.png'), W);
  console.log('✅ Compiled & verified era2_feudal_domesday_towns.svg');
}

// ----------------------------------------------------------------------------
// 6. ERA ATLAS 3: NORMAN CHURCH, CATHEDRALS & MONASTICISM
// ----------------------------------------------------------------------------
async function buildEra3Atlas() {
  const proj = makeProjection(-5.8, 50.0, 2.2, 55.4, -1.8, [51, 54.5]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 114})">
      <rect x="0" y="0" width="355" height="92" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Part 3 Church &amp; Monasticism Key (c1066–c1100)</text>
      <circle cx="30" cy="45" r="6" fill="#6d28d9" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="49" class="leg-item">Archbishoprics, Cathedrals &amp; Rockingham (1095)</text>
      <circle cx="30" cy="71" r="6" fill="#047857" stroke="#fff" stroke-width="1.5"/>
      <text x="56" y="75" class="leg-item">Cluniac Priories (Lewes 1077 · Castle Acre c1089)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'era3',
    proj,
    eyebrow: 'AQA 8145/2B/A Part 3 Atlas • The Norman Church & Monasticism',
    title: 'Romanesque Cathedrals, Rockingham (1095) & Cluniac Priories (c1066–c1100)',
    pillText: 'PART 3 GEOGRAPHY',
    footerLeft: 'Lanfranc’s Reforms, Anselm vs William II & Continental Monastic Growth',
    footerSub: 'From Canterbury and Durham cathedrals to Cluniac houses at Lewes and Castle Acre, Norman stone remade English faith and learning.',
    legendHtml,
  });

  const [nsx, nsy] = proj([1.2, 54.4]);

  const body = `
    <text x="${nsx.toFixed(1)}" y="${nsy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    ${renderCityDot(proj, -1.58, 54.77, 'Durham (Prince-Bishop Cathedral)', 10, 4, 'start', 5.2, '#6d28d9')}
    ${renderCityDot(proj, 0.71, 52.71, 'Castle Acre Priory (Cluniac c1089)', 10, -4, 'start', 5.2, '#047857')}
    ${renderCityDot(proj, -0.71, 52.51, 'Rockingham (1095 Council)', -12, -4, 'end', 5.0, '#b91c1c')}
    ${renderCityDot(proj, -2.22, 52.19, 'Worcester (Bishop Wulfstan)', -12, 4, 'end', 4.8, '#6d28d9')}
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester (1072 Accord)', -12, 8, 'end', 5.0, '#6d28d9')}
    ${renderCityDot(proj, 1.08, 51.28, 'Canterbury (Lanfranc & Anselm)', -12, -10, 'end', 5.4, '#6d28d9')}
    ${renderCityDot(proj, 0.01, 50.87, 'Lewes Priory (First Cluniac 1077)', -12, 10, 'end', 5.0, '#047857')}
    ${renderPinAndCallout(proj, { num: '1', lon: 1.08, lat: 51.28, boxX: 930, boxY: 635, boxW: 410, color: '#6d28d9', title: '1. Canterbury Primacy (Lanfranc & Anselm)', sub: '1072 Accord secured primacy; Anselm clashed with Rufus.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: 0.71, lat: 52.71, boxX: 930, boxY: 135, boxW: 410, color: '#047857', title: '2. Castle Acre Priory, Norfolk (2029 Site)', sub: 'Warenne Cluniac daughter house of Lewes beside his castle.' })}
    ${renderPinAndCallout(proj, { num: '3', lon: -0.71, lat: 52.51, boxX: 28, boxY: 165, boxW: 390, color: '#b91c1c', title: '3. Council of Rockingham (1095)', sub: 'William II Rufus defied Anselm over papal investiture & pallium.' })}
  `;

  const svgPath = path.join(OUT_ATLAS_DIR, 'aqa_norman_england_era_3_church_monasticism.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'era3_church_monasticism.png'), W);
  console.log('✅ Compiled & verified era3_church_monasticism.svg');
}

async function main() {
  await buildHastingsPhase1();
  await buildHastingsPhase2();
  await buildHastingsPhase3();
  await buildEra1Atlas();
  await buildEra2Atlas();
  await buildEra3Atlas();
  console.log('\n🎉 All 6 Natural Earth d3-geo SVGs compiled & passed 0-Overlap / 0-Clip Gate!');
}

main().catch((err) => {
  console.error('❌ GIS compilation failed:', err);
  process.exit(1);
});
