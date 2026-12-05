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
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\af555b65-e764-4e7f-bf24-18e930dbf7bc\\scratch',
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
      <text x="58" y="46" class="leg-item">Harold’s forced march north &amp; south (~300 miles)</text>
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

  const body = `
    ${renderPolyLine(proj, haroldNorth, '#1d4ed8', 2.6, '6,3', 'arr_blue_has1')}
    ${renderPolyLine(proj, haroldSouth, '#1d4ed8', 3.2, '', 'arr_blue_has1')}
    ${renderPolyLine(proj, williamCross, '#b91c1c', 3.4, '', 'arr_red_has1')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF ENGLAND</text>
    <text x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">DUCHY OF NORMANDY</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>
    ${renderCityDot(proj, -0.95, 53.99, 'Stamford Bridge (25 Sept)', 10, 4, 'start', 5.0, '#1d4ed8')}
    ${renderCityDot(proj, -0.12, 51.5, 'London (6–11 Oct)', -12, 4, 'end', 5.0, '#0f172a')}
    ${renderCityDot(proj, 0.33, 50.82, 'Pevensey Landing (28 Sept)', -12, -8, 'end', 5.0, '#b91c1c')}
    ${renderCityDot(proj, 0.48, 50.91, 'Senlac Ridge (Hastings)', 12, -8, 'start', 5.2, '#b45309')}
    ${renderCityDot(proj, 1.64, 50.19, 'St-Valery-sur-Somme', 10, 8, 'start', 4.6, '#b91c1c')}
    ${renderPinAndCallout(proj, { num: '1', lon: -0.95, lat: 53.99, boxX: 930, boxY: 115, boxW: 410, color: '#1d4ed8', title: '1. Stamford Bridge Victory (25 Sept 1066)', sub: 'Harold crushed Hardrada and Tostig, draining key housecarls.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: 0.33, lat: 50.82, boxX: 28, boxY: 225, boxW: 390, color: '#b91c1c', title: '2. Unopposed Pevensey Landing (28 Sept)', sub: 'Saxon fleet stood down; William fortified Pevensey & Hastings.' })}
    ${renderPinAndCallout(proj, { num: '3', lon: 0.48, lat: 50.91, boxX: 930, boxY: 345, boxW: 410, color: '#b45309', title: '3. Race to Senlac Ridge (13 Oct 1066)', sub: 'Harold blocked the London road atop a steep Weald bottleneck.' })}
  `;

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase1_landing_march.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'hastings_phase1_landing_march.png'), W);
  console.log('✅ Compiled & verified hastings_phase1_landing_march.svg');
}

// ----------------------------------------------------------------------------
// 2. HASTINGS PHASE 2: SENLAC RIDGE, SHIELDWALL & CALDECOT HILL (14 Oct Morning-Midday)
// ----------------------------------------------------------------------------
async function buildHastingsPhase2() {
  const proj = makeProjection(0.32, 50.82, 0.64, 50.98, 0.48, [50.84, 50.96]);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 134})">
      <rect x="0" y="0" width="375" height="112" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="21" class="leg-hdr">Phase 2 Ridge &amp; Shieldwall Key (14 Oct, 9am–2pm)</text>
      <line x1="14" y1="42" x2="48" y2="42" stroke="#1d4ed8" stroke-width="4.2"/>
      <text x="58" y="46" class="leg-item">Anglo-Saxon shieldwall along Senlac Ridge (~200ft)</text>
      <line x1="14" y1="67" x2="48" y2="67" stroke="#b91c1c" stroke-width="3.0" marker-end="url(#arr_red_has2)"/>
      <text x="58" y="71" class="leg-item">Norman archers, infantry &amp; uphill cavalry charges</text>
      <circle cx="31" cy="92" r="6" fill="#047857" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="96" class="leg-item">Boggy flanks, Weald woodland &amp; Telham Hill</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId: 'has2',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Battle of Hastings Phase 2',
    title: 'Senlac Ridge: The Anglo-Saxon Shieldwall vs Norman Uphill Assaults',
    pillText: 'TERRAIN & SHIELDWALL',
    footerLeft: 'Geography of the Battlefield: Ridge Crest, Boggy Stream & Telham Hill',
    footerSub: 'Marshy streams hemmed both flanks, forcing Bretons, Normans, and Franco-Flemish divisions to attack steep uphill into iron axes.',
    legendHtml,
  });

  // Schematic tactical terrain over coastal Sussex d3-geo base
  const ridgeLine = [[0.468, 50.9105], [0.479, 50.9112], [0.491, 50.9108], [0.502, 50.9098]];
  const leftAttack = [[0.466, 50.896], [0.471, 50.902], [0.474, 50.908]];
  const centerAttack = [[0.483, 50.894], [0.484, 50.901], [0.484, 50.908]];
  const rightAttack = [[0.502, 50.897], [0.498, 50.902], [0.496, 50.907]];

  const [sx, sy] = proj([0.485, 50.945]);
  const [wx, wy] = proj([0.485, 50.865]);

  const body = `
    <ellipse cx="${proj([0.485, 50.9105])[0].toFixed(1)}" cy="${proj([0.485, 50.9105])[1].toFixed(1)}" rx="260" ry="44" fill="#d9ead3" stroke="#65a30d" stroke-width="1.5" stroke-dasharray="4,3"/>
    ${renderPolyLine(proj, ridgeLine, '#1d4ed8', 6.0)}
    ${renderPolyLine(proj, leftAttack, '#b91c1c', 3.0, '', 'arr_red_has2')}
    ${renderPolyLine(proj, centerAttack, '#b91c1c', 3.4, '', 'arr_red_has2')}
    ${renderPolyLine(proj, rightAttack, '#b91c1c', 3.0, '', 'arr_red_has2')}
    <text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">ANDERIDA WEALD WOODLAND (HAROLD’S REAR)</text>
    <text x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">HASTINGS &amp; PEVENSEY COASTAL PLAIN</text>
    ${renderCityDot(proj, 0.485, 50.9112, 'Senlac Ridge (Battle Abbey)', 12, -10, 'start', 5.2, '#1d4ed8')}
    ${renderCityDot(proj, 0.484, 50.892, 'Telham Hill (Norman Muster)', 12, 10, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, 0.573, 50.855, 'Hastings Castle Base', -12, -8, 'end', 4.8, '#0f172a')}
    ${renderPinAndCallout(proj, { num: '1', lon: 0.486, lat: 50.9112, boxX: 28, boxY: 96, boxW: 410, color: '#1d4ed8', title: '1. Tight Housecarl Shieldwall (c9:00–12:30)', sub: 'Interlocked kite shields and battle-axes repelled uphill charges.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: 0.471, lat: 50.903, boxX: 930, boxY: 135, boxW: 410, color: '#b91c1c', title: '2. Breton Left-Flank Break & Rumour', sub: 'William lifted his helmet to rally panicking cavalry.' })}
    ${renderPinAndCallout(proj, { num: '3', lon: 0.484, lat: 50.896, boxX: 930, boxY: 365, boxW: 410, color: '#047857', title: '3. Marshy Streams & Bottleneck Slope', sub: 'Boggy ground forced all Norman units into steep frontal climbs.' })}
  `;

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase2_senlac_shieldwall.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'hastings_phase2_senlac_shieldwall.png'), W);
  console.log('✅ Compiled & verified hastings_phase2_senlac_shieldwall.svg');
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
    [-0.08, 51.5],
    [-1.12, 51.6],
    [-0.56, 51.76],
    [-0.12, 51.5],
  ];

  const [ex, ey] = proj([-1.2, 52.05]);
  const [cx, cy] = proj([0.5, 50.65]);

  const body = `
    ${renderPolyLine(proj, marchPath, '#b91c1c', 3.4, '', 'arr_red_has3')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SOUTHERN ENGLAND</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>
    ${renderCityDot(proj, 0.48, 50.91, 'Hastings / Battle Abbey', 10, -8, 'start', 5.2, '#b45309')}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover (Burned & Fortified)', 10, 4, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, 1.08, 51.28, 'Canterbury', -12, -8, 'end', 4.8, '#0f172a')}
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester (Treasury Yields)', 10, 4, 'start', 4.8, '#047857')}
    ${renderCityDot(proj, -0.56, 51.76, 'Berkhamsted (Surrender)', -12, -8, 'end', 5.2, '#047857')}
    ${renderCityDot(proj, -0.12, 51.5, 'Westminster (25 Dec 1066)', 12, 10, 'start', 5.4, '#1d4ed8')}
    ${renderPinAndCallout(proj, { num: '1', lon: 0.48, lat: 50.91, boxX: 28, boxY: 110, boxW: 400, color: '#b45309', title: '1. Feigned Retreats & High-Angle Arrows', sub: 'Normans lured fyrd troops downhill; Harold fell late afternoon.' })}
    ${renderPinAndCallout(proj, { num: '2', lon: 1.31, lat: 51.13, boxX: 960, boxY: 165, boxW: 390, color: '#b91c1c', title: '2. Coastal Supply Ports Secured', sub: 'Romney, Dover & Canterbury protected William’s Channel lifeline.' })}
    ${renderPinAndCallout(proj, { num: '3', lon: -0.56, lat: 51.76, boxX: 28, boxY: 290, boxW: 400, color: '#047857', title: '3. Berkhamsted & Coronation (Dec 1066)', sub: 'Edgar Ætheling, Stigand & earls submitted; crowned Christmas Day.' })}
  `;

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase3_feigned_retreat_victory.svg');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, path.join(RENDERS_DIR, 'hastings_phase3_feigned_retreat_victory.png'), W);
  console.log('✅ Compiled & verified hastings_phase3_feigned_retreat_victory.svg');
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
