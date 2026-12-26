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
const sharp = require('sharp');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_MAIN_DIR = path.join(ROOT, 'public', 'images', 'aqa_norman_england');
const OUT_ATLAS_DIR = path.join(OUT_MAIN_DIR, 'atlas');
const RENDERS_DIR = path.join(ROOT, 'temp_backups', 'gis_renders_aqa_norman');

async function exportWebpFromPng(pngPath, webpPath) {
  await sharp(pngPath)
    .resize({ width: 1400, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(webpPath);
}

function renderCompassRose(cx, cy, r = 20) {
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="0" cy="0" r="${r}" fill="rgba(255,255,255,0.92)" stroke="#334155" stroke-width="1.3"/>
      <polygon points="0,${-(r - 5)} ${Math.round(r * 0.22)},0 0,${-Math.round(r * 0.14)} ${-Math.round(r * 0.22)},0" fill="#0f172a"/>
      <polygon points="0,${r - 5} ${Math.round(r * 0.22)},0 0,${Math.round(r * 0.14)} ${-Math.round(r * 0.22)},0" fill="#94a3b8"/>
      <text x="0" y="${-(r + 5)}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:10px;font-weight:900;fill:#0f172a;">N</text>
    </g>`;
}

function renderScaleBar(x, y, totalPx, segments, labels, unitLabel) {
  const segW = totalPx / segments;
  let rects = '';
  for (let i = 0; i < segments; i++) {
    rects += `<rect x="${(x + i * segW).toFixed(1)}" y="${y}" width="${segW.toFixed(1)}" height="6" fill="${i % 2 === 0 ? '#0f172a' : '#ffffff'}" stroke="#0f172a" stroke-width="1"/>`;
  }
  const ticks = labels
    .map((lbl, idx) => `<text x="${(x + idx * segW).toFixed(1)}" y="${y + 17}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.6px;font-weight:800;fill:#0f172a;">${esc(lbl)}</text>`)
    .join('');
  return `
    <g data-check-box="1">
      <rect x="${x - 22}" y="${y - 16}" width="${(totalPx + 44).toFixed(1)}" height="40" rx="5" fill="rgba(255,255,255,0.94)" stroke="#64748b" stroke-width="1"/>
      <text x="${(x + totalPx / 2).toFixed(1)}" y="${y - 5}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.2px;font-weight:800;fill:#334155;letter-spacing:0.6px;text-transform:uppercase;">${esc(unitLabel)}</text>
      ${rects}
      ${ticks}
    </g>`;
}

function geoMilesToPx(proj, lon, lat, miles) {
  const rad = miles / 3958.8;
  const dLon = (rad / Math.cos((lat * Math.PI) / 180)) * (180 / Math.PI);
  const [x1, y1] = proj([lon, lat]);
  const [x2, y2] = proj([lon + dLon, lat]);
  return Math.hypot(x2 - x1, y2 - y1);
}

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
  const proj = makeProjection(-3.8, 49.0, 2.6, 54.6, -0.5, [50, 54]);
  const scalePx = geoMilesToPx(proj, -1.0, 51.0, 100);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 152})">
      <rect x="0" y="0" width="380" height="130" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="20" class="leg-hdr">Phase 1 Campaign Key (Sept – 13 Oct 1066)</text>
      <line x1="14" y1="39" x2="48" y2="39" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6,3" marker-end="url(#arr_blue_has1)"/>
      <text x="58" y="43" class="leg-item">Harold north to Stamford Bridge (~190 mi)</text>
      <line x1="14" y1="62" x2="48" y2="62" stroke="#1d4ed8" stroke-width="3.6" marker-end="url(#arr_blue_has1)"/>
      <text x="58" y="66" class="leg-item">Harold forced march south (~250 mi)</text>
      <line x1="14" y1="85" x2="48" y2="85" stroke="#b91c1c" stroke-width="3.4" marker-end="url(#arr_red_has1)"/>
      <text x="58" y="89" class="leg-item">Duke William’s Channel crossing (28 Sept 1066)</text>
      <circle cx="31" cy="109" r="5.5" fill="#b45309" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="113" class="leg-item">Pevensey Roman fort, Hastings base &amp; Senlac Ridge</text>
    </g>
    ${renderScaleBar(442, MAP_BOT - 44, scalePx, 2, ['0', '50', '100 mi'], 'Scale')}
    ${renderCompassRose(62, 118, 20)}`;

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

  const haroldNorth = [[-0.12, 51.5], [-0.52, 52.62], [-0.95, 53.99]];
  const haroldSouth = [[-0.86, 53.92], [-0.36, 52.52], [-0.12, 51.5], [0.49, 50.92]];
  const williamCross = [[1.64, 50.19], [0.95, 50.47], [0.33, 50.82]];

  const [ex, ey] = proj([-1.85, 52.75]);
  const [fx, fy] = proj([0.1, 49.42]);
  const [cx, cy] = proj([-1.35, 50.18]);

  const sharedBase = `
    ${renderPolyLine(proj, haroldNorth, '#1d4ed8', 2.5, '6,4', 'arr_blue_has1')}
    ${renderPolyLine(proj, haroldSouth, '#1d4ed8', 3.6, '', 'arr_blue_has1')}
    ${renderPolyLine(proj, williamCross, '#b91c1c', 3.4, '', 'arr_red_has1')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF ENGLAND</text>
    <text x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">DUCHY OF NORMANDY</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>`;

  const pins = [
    { id: 'pevensey_landing', num: '1', lon: 0.30, lat: 50.79, boxX: 938, boxY: 486, boxW: 432, color: '#b91c1c', title: '1. Unopposed Pevensey Landing (28 Sept)', sub: 'Saxon fleet stood down; William fortified Pevensey & Hastings.' },
    { id: 'stamford_march', num: '2', lon: -0.95, lat: 53.99, boxX: 938, boxY: 98, boxW: 432, color: '#1d4ed8', title: '2. Stamford Bridge Victory (25 Sept 1066)', sub: 'Harold crushed Hardrada and Tostig, draining key housecarls.' },
    { id: 'senlac_bottleneck', num: '3', lon: 0.56, lat: 50.96, boxX: 938, boxY: 298, boxW: 432, color: '#b45309', title: '3. Race to Senlac Ridge (13 Oct 1066)', sub: 'Harold blocked the London road atop a steep Weald bottleneck.' },
  ];
  console.log('PIN_COORDS hastings_phase1:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, -0.95, 53.99, 'Stamford Bridge (25 Sept)', -14, -8, 'end', 5.0, '#1d4ed8')}
    ${renderCityDot(proj, -0.12, 51.5, 'London (6–11 Oct)', -12, 4, 'end', 5.0, '#0f172a')}
    ${renderCityDot(proj, 0.33, 50.82, 'Pevensey (28 Sept)', -14, 15, 'end', 4.6, '#b91c1c')}
    ${renderCityDot(proj, 0.58, 50.85, 'Hastings (Fort)', 12, 16, 'start', 4.4, '#b91c1c')}
    ${renderCityDot(proj, 0.49, 50.92, 'Senlac Ridge', -14, -12, 'end', 4.8, '#b45309')}
    ${renderCityDot(proj, 1.64, 50.19, 'St-Valery-sur-Somme', 10, 14, 'start', 4.6, '#b91c1c')}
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
    ${renderCityDot(proj, 1.64, 50.19, 'St-Valery-sur-Somme', 10, 14, 'start', 4.6, '#b91c1c')}
  `;

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase1_landing_march.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'hastings_phase1_landing_march_quiz.svg');
  const pngPath = path.join(RENDERS_DIR, 'hastings_phase1_landing_march.png');
  const quizPngPath = path.join(RENDERS_DIR, 'hastings_phase1_landing_march_quiz.png');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, pngPath, W);
  await verifyAndScreenshotSvg(quizSvgPath, quizPngPath, W);
  await exportWebpFromPng(pngPath, path.join(OUT_MAIN_DIR, 'hastings_phase1_landing_march.webp'));
  await exportWebpFromPng(quizPngPath, path.join(OUT_MAIN_DIR, 'hastings_phase1_landing_march_quiz.webp'));
  console.log('✅ Compiled & verified hastings_phase1_landing_march.svg (+ quiz & webp)');
}

// ----------------------------------------------------------------------------
// 2. HASTINGS PHASE 2: TOPOGRAPHIC BATTLEFIELD PLAN — SENLAC RIDGE & TELHAM HILL
// ----------------------------------------------------------------------------
async function buildHastingsPhase2() {
  // Shieldwall crest span: x = 535..835 (300 px ≈ 750 m -> 240 px = 600 m)
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 144})">
      <rect x="0" y="0" width="382" height="122" rx="8" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="20" class="leg-hdr">Phase 2 Battlefield Key (14 Oct, c9:00–14:00)</text>
      <line x1="14" y1="39" x2="48" y2="39" stroke="#1e3a8a" stroke-width="6" stroke-linecap="round"/>
      <line x1="14" y1="39" x2="48" y2="39" stroke="#93c5fd" stroke-width="1.6" stroke-dasharray="6,4"/>
      <text x="58" y="43" class="leg-item">Anglo-Saxon shieldwall (750 m · ~275 ft ASL)</text>
      <line x1="14" y1="62" x2="48" y2="62" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_has2)"/>
      <text x="58" y="66" class="leg-item">Norman uphill assaults from valley floor</text>
      <rect x="14" y="77" width="34" height="12" rx="2" fill="url(#pat_marsh_has2)" stroke="#2c7aa8" stroke-width="1"/>
      <text x="58" y="87" class="leg-item">Boggy stream valleys &amp; marsh (flank barrier)</text>
      <line x1="14" y1="104" x2="48" y2="104" stroke="#57534e" stroke-width="2.6" stroke-dasharray="6,4"/>
      <text x="58" y="108" class="leg-item">London–Hastings ridgeway (sole dry track)</text>
    </g>
    ${renderScaleBar(448, MAP_BOT - 44, 240, 3, ['0', '200', '400', '600 m'], 'Approx. Senlac Scale')}
    ${renderCompassRose(1338, 118, 20)}`;

  const openCanvas = (id) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .topo-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 900; fill: #1e293b; letter-spacing: 0.7px; }
      .elev-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9px; font-weight: 800; fill: #3f4d36; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #1f2e1a; letter-spacing: 1.1px; }
      .water-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 10.5px; font-style: italic; font-weight: 700; fill: #1d5a82; }
      .unit-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10px; font-weight: 800; }
      .micro-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.6px; font-weight: 700; fill: #334155; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.1px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.7px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.1px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.2px; font-weight: 900; fill: #0f172a; letter-spacing: 0.85px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 700; fill: #1e293b; }
    ]]></style>
    <clipPath id="clip_${id}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <pattern id="pat_woodland_${id}" width="38" height="34" patternUnits="userSpaceOnUse">
      <rect width="38" height="34" fill="#e2e9da"/>
      <circle cx="9" cy="11" r="6.5" fill="#cbd8c0" stroke="#7d9572" stroke-width="0.7"/>
      <circle cx="28" cy="24" r="5.5" fill="#c7d6ba" stroke="#7d9572" stroke-width="0.7"/>
      <circle cx="26" cy="8" r="3.5" fill="#d3dfc8" stroke="#8da383" stroke-width="0.5"/>
      <path d="M 6 12 Q 9 8 12 12 M 25 25 Q 28 21 31 25" fill="none" stroke="#647d5a" stroke-width="0.7"/>
      <circle cx="13" cy="27" r="1.1" fill="#647d5a"/>
      <circle cx="34" cy="14" r="1.0" fill="#647d5a"/>
    </pattern>
    <pattern id="pat_marsh_has2" width="26" height="18" patternUnits="userSpaceOnUse">
      <rect width="26" height="18" fill="#dceef8"/>
      <path d="M 3 11 L 9 11 M 5 11 L 3 7 M 6 11 L 6 6.5 M 7 11 L 9 7.5" fill="none" stroke="#2c7aa8" stroke-width="0.85" stroke-linecap="round"/>
      <path d="M 15 15 L 22 15 M 17 15 L 15.5 11.5 M 18.5 15 L 18.5 11 M 20 15 L 21.5 11.5" fill="none" stroke="#2c7aa8" stroke-width="0.75" stroke-linecap="round"/>
      <line x1="12" y1="5" x2="18" y2="5" stroke="#6eaed4" stroke-width="0.8"/>
    </pattern>
    <marker id="arr_red_has2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b91c1c"/>
    </marker>
    <marker id="arr_dash_norman" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#991b1b"/>
    </marker>
  </defs>
  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#f1efe5"/>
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

  // South-facing slope hachures along Senlac Ridge steep face (crisp in colour & monochrome B&W)
  const hachures = [
    [470, 326, 464, 344], [492, 332, 487, 351], [515, 337, 511, 357], [538, 340, 536, 360],
    [562, 343, 560, 364], [586, 345, 585, 366], [610, 346, 610, 367], [634, 347, 634, 368],
    [658, 347, 658, 368], [682, 347, 682, 368], [706, 347, 706, 368], [730, 346, 731, 367],
    [754, 344, 756, 365], [778, 341, 780, 362], [802, 337, 805, 358], [826, 333, 830, 353],
    [850, 328, 855, 347], [872, 322, 879, 340], [892, 315, 900, 331],
  ].map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5b6e52" stroke-width="1.05" stroke-linecap="round"/>`).join('');

  // N->S Elevation Cross-Section Inset (bottom-right)
  const elevationInset = `
    <g data-check-box="1" transform="translate(972, 534)">
      <rect x="0" y="0" width="402" height="218" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
      <rect x="0" y="0" width="402" height="26" rx="8" fill="#0f172a"/>
      <rect x="0" y="16" width="402" height="10" fill="#0f172a"/>
      <text x="201" y="17" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:10px;font-weight:800;fill:#fbbf24;letter-spacing:0.9px;">NORTH → SOUTH ELEVATION PROFILE (CROSS-SECTION)</text>

      <line x1="42" y1="62" x2="386" y2="62" stroke="#e2e8f0" stroke-width="0.9" stroke-dasharray="3,3"/>
      <line x1="42" y1="98" x2="386" y2="98" stroke="#e2e8f0" stroke-width="0.9" stroke-dasharray="3,3"/>
      <line x1="42" y1="134" x2="386" y2="134" stroke="#e2e8f0" stroke-width="0.9" stroke-dasharray="3,3"/>
      <line x1="42" y1="170" x2="386" y2="170" stroke="#64748b" stroke-width="1.1"/>
      <line x1="42" y1="54" x2="42" y2="170" stroke="#64748b" stroke-width="1.1"/>

      <text x="36" y="65" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8px;font-weight:700;fill:#475569;">360 ft</text>
      <text x="36" y="101" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8px;font-weight:700;fill:#475569;">275 ft</text>
      <text x="36" y="137" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8px;font-weight:700;fill:#475569;">180 ft</text>
      <text x="36" y="173" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8px;font-weight:700;fill:#475569;">100 ft</text>

      <path d="M 44 136 C 68 118, 92 98, 120 98 C 148 98, 168 122, 198 139 C 216 146, 232 145, 246 142 L 246 170 L 44 170 Z" fill="#d7e0cf" stroke="#3f4d36" stroke-width="1.6"/>
      <path d="M 278 136 C 296 124, 320 62, 348 62 C 364 62, 376 80, 386 98 L 386 170 L 278 170 Z" fill="#dfd2be" stroke="#6c5138" stroke-width="1.6"/>

      <line x1="252" y1="54" x2="252" y2="178" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2"/>
      <line x1="272" y1="54" x2="272" y2="178" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2"/>
      <rect x="249" y="114" width="26" height="14" rx="2" fill="#ffffff"/>
      <text x="262" y="124" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.6px;font-weight:800;fill:#475569;">~1.5 mi</text>

      <rect x="108" y="88" width="24" height="10" rx="2" fill="#1e3a8a" stroke="#ffffff" stroke-width="0.8"/>
      <text x="120" y="74" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.6px;font-weight:900;fill:#1e3a8a;">Senlac (~275 ft)</text>
      <text x="120" y="83" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:700;fill:#334155;">Shieldwall crest</text>

      <circle cx="212" cy="141" r="4" fill="#b91c1c" stroke="#ffffff" stroke-width="1"/>
      <text x="206" y="159" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.6px;font-weight:800;fill:#991b1b;">Valley floor</text>
      <text x="196" y="167" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:6.8px;font-weight:700;fill:#475569;">Norman line (~165–180 ft)</text>

      <polygon points="348,55 343,62 353,62" fill="#7c2d12"/>
      <text x="342" y="43" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.6px;font-weight:900;fill:#7c2d12;">Telham Hill (~360 ft)</text>
      <text x="342" y="52" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.3px;font-weight:700;fill:#475569;">Dawn muster / view</text>

      <text x="58" y="185" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8px;font-weight:800;fill:#334155;">← NORTH (Weald)</text>
      <text x="378" y="185" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8px;font-weight:800;fill:#334155;">SOUTH (Hastings) →</text>
      <line x1="18" y1="194" x2="384" y2="194" stroke="#cbd5e1" stroke-width="0.8"/>
      <text x="201" y="208" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8px;font-style:italic;font-weight:600;fill:#475569;">Vertical scale exaggerated ~6× for clarity · Hastings lies ~7 mi south</text>
    </g>`;

  const buildTerrain = (quizMode, id) => `
    <g stroke="#ded9cb" stroke-width="0.75">
      <line x1="0" y1="210" x2="1400" y2="210"/><line x1="0" y1="350" x2="1400" y2="350"/>
      <line x1="0" y1="490" x2="1400" y2="490"/><line x1="0" y1="630" x2="1400" y2="630"/>
      <line x1="350" y1="64" x2="350" y2="772"/><line x1="700" y1="64" x2="700" y2="772"/><line x1="1050" y1="64" x2="1050" y2="772"/>
    </g>

    <!-- Anderida Weald Woodland (organic irregular treeline, solid-hex OS pattern) -->
    <path d="M 0 64 L 1400 64 L 1400 178 C 1320 198, 1235 164, 1140 182 C 1050 198, 972 170, 888 186 C 795 202, 710 172, 620 190 C 525 206, 440 174, 345 194 C 245 212, 130 174, 0 196 Z" fill="url(#pat_woodland_${id})" stroke="#7d9572" stroke-width="1.3"/>
    <text x="700" y="96" text-anchor="middle" class="pol-lbl" data-check-box="1" style="paint-order:stroke;stroke:#e2e9da;stroke-width:4px;">ANDERIDA WEALD WOODLAND${quizMode ? '' : ' (DENSE FOREST AT HAROLD’S REAR)'}</text>

    <!-- Caldbec Hill & Hoar Apple Tree (Dawn Muster) -->
    <path d="M 410 132 C 440 112, 502 110, 526 130 C 546 146, 522 172, 474 174 C 424 176, 390 152, 410 132 Z" fill="#d5decb" stroke="#647d5a" stroke-width="1.2"/>
    <circle cx="470" cy="144" r="4" fill="#3f4d36" stroke="#ffffff" stroke-width="1.2"/>
    ${quizMode ? '' : `<text x="468" y="132" text-anchor="middle" class="micro-lbl" style="paint-order:stroke;stroke:#d5decb;stroke-width:3px;">Caldbec Hill &amp; Hoar Apple Tree</text>
    <text x="468" y="160" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.6px;font-weight:700;fill:#4d5d46;paint-order:stroke;stroke:#d5decb;stroke-width:2.5px;">(Dawn muster)</text>`}

    <!-- Flanking Boggy Stream Valleys (OS marsh pattern, curving around Senlac ends) -->
    <path d="M 290 192 C 330 245, 378 300, 394 378 C 410 456, 382 512, 342 586 L 404 592 C 448 518, 474 456, 456 370 C 440 296, 398 242, 360 192 Z" fill="url(#pat_marsh_has2)" stroke="#2c7aa8" stroke-width="1.2"/>
    <path d="M 326 192 C 362 246, 410 302, 424 376 C 438 452, 412 514, 372 588" fill="none" stroke="#1d6fa5" stroke-width="1.6"/>
    <path d="M 1030 184 C 986 238, 956 296, 944 376 C 932 436, 952 480, 976 518 L 1034 510 C 1012 468, 996 426, 1006 370 C 1016 300, 1046 244, 1094 182 Z" fill="url(#pat_marsh_has2)" stroke="#2c7aa8" stroke-width="1.2"/>
    <path d="M 1062 184 C 1016 240, 984 298, 974 374 C 964 432, 984 476, 1006 514" fill="none" stroke="#1d6fa5" stroke-width="1.6"/>

    ${quizMode ? '' : `
    <text x="366" y="388" text-anchor="end" class="water-lbl" data-check-box="1" style="paint-order:stroke;stroke:#f1efe5;stroke-width:3px;">Western Boggy</text>
    <text x="366" y="402" text-anchor="end" class="water-lbl" data-check-box="1" style="paint-order:stroke;stroke:#f1efe5;stroke-width:3px;">Stream Valley</text>
    <text x="1014" y="402" text-anchor="start" class="water-lbl" data-check-box="1" style="paint-order:stroke;stroke:#f1efe5;stroke-width:3px;">Eastern</text>
    <text x="1014" y="416" text-anchor="start" class="water-lbl" data-check-box="1" style="paint-order:stroke;stroke:#f1efe5;stroke-width:3px;">Marshy Stream</text>`}

    <!-- Malfosse Ravine (dusk trap behind Saxon west flank) -->
    ${quizMode ? '' : `
    <path d="M 392 222 C 414 236, 428 248, 434 268" fill="none" stroke="#7c2d12" stroke-width="2.2" stroke-dasharray="3,2"/>
    <text x="412" y="213" text-anchor="start" class="micro-lbl" fill="#7c2d12" style="paint-order:stroke;stroke:#f1efe5;stroke-width:3px;">Malfosse Ravine (dusk trap)</text>`}

    <!-- Senlac Ridge Organic WNW-ESE Topographic Contours (~200 / ~225 / ~250 / ~275 ft ASL) -->
    <path d="M 412 268 C 446 218, 560 206, 686 212 C 804 218, 916 238, 944 282 C 966 318, 926 364, 836 376 C 728 390, 568 386, 466 360 C 404 344, 386 306, 412 268 Z" fill="#e1e6d8" stroke="#7d8f72" stroke-width="1.4"/>
    <path d="M 454 274 C 484 234, 582 224, 686 230 C 788 236, 882 252, 902 288 C 918 318, 882 348, 812 358 C 718 370, 578 366, 494 346 C 446 334, 432 302, 454 274 Z" fill="#d2dcc7" stroke="#647d5a" stroke-width="1.4"/>
    <path d="M 492 280 C 520 250, 602 242, 686 248 C 774 252, 846 266, 864 290 C 878 310, 846 332, 788 339 C 708 349, 594 346, 526 330 C 488 320, 474 298, 492 280 Z" fill="#c1cfb2" stroke="#4f6b47" stroke-width="1.4"/>
    <path d="M 526 286 C 556 266, 622 260, 688 264 C 758 268, 816 278, 830 294 C 840 306, 814 320, 766 325 C 698 332, 606 329, 548 318 C 516 312, 506 298, 526 286 Z" fill="#afc29d" stroke="#3f5739" stroke-width="1.4"/>
    ${hachures}

    <!-- London-Hastings Dry Ridgeway Road (routes past east flank cleanly, zero text slicing) -->
    <path d="M 608 64 C 626 122, 668 164, 720 202 C 780 246, 840 278, 866 328 C 884 364, 886 436, 882 508 C 878 576, 862 630, 848 772" fill="none" stroke="#57534e" stroke-width="3.2" stroke-dasharray="7,5"/>
    <text x="622" y="182" text-anchor="end" class="elev-lbl" fill="#44403c" style="paint-order:stroke;stroke:#f1efe5;stroke-width:3px;">London Road ↑</text>
    <text x="862" y="758" text-anchor="start" class="elev-lbl" fill="#44403c" style="paint-order:stroke;stroke:#f1efe5;stroke-width:3px;">To Hastings (7 mi) ↓</text>

    <!-- Contour height labels -->
    <text x="854" y="226" class="elev-lbl" style="paint-order:stroke;stroke:#e1e6d8;stroke-width:3px;">~200 ft</text>
    <text x="862" y="250" class="elev-lbl" style="paint-order:stroke;stroke:#d2dcc7;stroke-width:3px;">~225 ft</text>
    <text x="840" y="274" class="elev-lbl" style="paint-order:stroke;stroke:#c1cfb2;stroke-width:3px;">~250 ft</text>
    <text x="668" y="252" text-anchor="middle" class="topo-lbl" data-check-box="1" style="font-size:10px;paint-order:stroke;stroke:#c1cfb2;stroke-width:4px;">SENLAC RIDGE (~275 ft ASL${quizMode ? '' : ' · ~750 m'})</text>

    <!-- Discreet Battle Abbey high altar tradition marker -->
    ${quizMode ? '' : `
    <g transform="translate(684, 278)">
      <line x1="0" y1="-5" x2="0" y2="5" stroke="#7c2d12" stroke-width="1.8"/>
      <line x1="-4" y1="-1" x2="4" y2="-1" stroke="#7c2d12" stroke-width="1.8"/>
    </g>
    <text x="695" y="281" class="micro-lbl" fill="#7c2d12" style="paint-order:stroke;stroke:#afc29d;stroke-width:2.5px;">Battle Abbey (trad.)</text>`}

    <!-- Anglo-Saxon Shieldwall along Senlac Crest (535..835 = 300 px) -->
    <path d="M 535 304 C 602 296, 766 298, 835 308" fill="none" stroke="#1e3a8a" stroke-width="11" stroke-linecap="round"/>
    <path d="M 535 304 C 602 296, 766 298, 835 308" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="10,6" stroke-linecap="round"/>
    ${quizMode ? '' : `<text x="684" y="331" text-anchor="middle" class="unit-lbl" fill="#1e3a8a" data-check-box="1" style="paint-order:stroke;stroke:#c1cfb2;stroke-width:3.5px;">Housecarls (Centre) &amp; Fyrd (Flanks)</text>`}

    <!-- Valley-Floor Norman Deployment Blocks -->
    <rect x="524" y="476" width="84" height="13" rx="3" fill="#991b1b" stroke="#ffffff" stroke-width="1.2"/>
    <rect x="642" y="472" width="90" height="15" rx="3" fill="#b91c1c" stroke="#ffffff" stroke-width="1.2"/>
    <rect x="762" y="476" width="86" height="13" rx="3" fill="#7f1d1d" stroke="#ffffff" stroke-width="1.2"/>
    ${quizMode ? '' : `
    <text x="566" y="503" text-anchor="middle" class="micro-lbl" fill="#7f1d1d">Breton Left</text>
    <text x="687" y="501" text-anchor="middle" class="micro-lbl" fill="#991b1b">Norman Centre</text>
    <text x="805" y="503" text-anchor="middle" class="micro-lbl" fill="#7f1d1d">Franco-Flemish</text>`}

    <!-- 3 Curved Uphill Norman Assault Arrows -->
    <path d="M 564 474 C 556 426, 558 386, 574 344" fill="none" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_has2)"/>
    <path d="M 687 470 C 687 424, 687 386, 687 346" fill="none" stroke="#b91c1c" stroke-width="3.8" marker-end="url(#arr_red_has2)"/>
    <path d="M 806 474 C 814 426, 810 386, 796 344" fill="none" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_has2)"/>

    <!-- Valley Floor Band drawn over arrows with solid halo for clean legibility -->
    <rect x="524" y="395" width="322" height="17" rx="4" fill="rgba(241,239,229,0.92)"/>
    <text x="685" y="407" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:9.3px;font-weight:800;fill:#475569;letter-spacing:0.8px;">VALLEY FLOOR (~165–180 ft ASL · STEEP UPHILL CLIMB)</text>

    <!-- Dashed march-down arrow from Telham Hill to valley floor (drawn cleanly without crossing pill) -->
    <path d="M 690 600 L 688 510" fill="none" stroke="#991b1b" stroke-width="2.3" stroke-dasharray="5,4" marker-end="url(#arr_dash_norman)"/>

    <!-- Distance break + pill placed cleanly beside the arrow -->
    <line x1="560" y1="548" x2="820" y2="548" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="6,4"/>
    <rect x="706" y="538" width="136" height="20" rx="10" fill="#f8fafc" stroke="#64748b" stroke-width="1"/>
    <text x="774" y="551" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.2px;font-weight:800;fill:#334155;">// ~1.5 mi SE to Telham //</text>

    <!-- Telham Hill Contours (clearly separated southern ridge) -->
    <path d="M 556 642 C 574 606, 636 594, 704 598 C 768 602, 818 620, 828 654 C 836 686, 796 716, 728 720 C 652 724, 578 708, 558 678 C 548 662, 548 652, 556 642 Z" fill="#e5d9c5" stroke="#9c7e5d" stroke-width="1.3"/>
    <path d="M 594 648 C 612 624, 656 616, 702 620 C 748 624, 782 638, 786 658 C 790 676, 760 694, 712 698 C 660 702, 608 690, 594 670 Z" fill="#d9c6ab" stroke="#856343" stroke-width="1.3"/>
    <text x="692" y="655" text-anchor="middle" class="topo-lbl" fill="#5c3614" data-check-box="1" style="paint-order:stroke;stroke:#d9c6ab;stroke-width:3px;">TELHAM HILL (~360 ft ASL)</text>
    <text x="692" y="670" text-anchor="middle" class="micro-lbl" fill="#6b4423">William’s dawn muster &amp; vantage point</text>

    ${elevationInset}
  `;

  // Pin positions strictly match aqa_he_norman_2027_battle_of_hastings.json Phase 2 order:
  // 1 = senlac_shieldwall, 2 = marshy_flanks, 3 = breton_rumour
  const p2Pins = [
    { id: 'senlac_shieldwall', num: '1', x: 685, y: 300, boxX: 28, boxY: 224, boxW: 344, color: '#1d4ed8', title: '1. Housecarl Shieldwall (c9:00–12:30)', sub: 'Locked shields & two-handed Danish axes held the crest.' },
    { id: 'marshy_flanks', num: '2', x: 960, y: 386, boxX: 1010, boxY: 286, boxW: 362, color: '#047857', title: '2. Marshy Streams & Flank Bottleneck', sub: 'Boggy valleys forced Normans into uphill frontal waves.' },
    { id: 'breton_rumour', num: '3', x: 560, y: 468, boxX: 28, boxY: 444, boxW: 344, color: '#b91c1c', title: '3. Breton Left-Flank Break & Helmet Rally', sub: 'William lifted his nasal helmet to stop panic & trap pursuers.' },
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
  const pngPath = path.join(RENDERS_DIR, 'hastings_phase2_senlac_shieldwall.png');
  const quizPngPath = path.join(RENDERS_DIR, 'hastings_phase2_senlac_shieldwall_quiz.png');
  fs.writeFileSync(
    svgPath,
    openCanvas('has2')
      + buildTerrain(false, 'has2') + calloutsHtml
      + closeCanvas('AQA 2027 Historic Environment • Battle of Hastings Phase 2', 'Senlac Ridge: Topographic Battlefield Plan (14 October 1066)', 'TERRAIN & SHIELDWALL', 'Battlefield Plan: Senlac Ridge (~275 ft ASL), Boggy Flanks & Telham Hill (~1.5 mi SE)', 'Marshy streams blocked flanks, forcing Normans uphill from the valley floor into locked shields and two-handed Danish axes.'),
    'utf8',
  );
  fs.writeFileSync(
    quizSvgPath,
    openCanvas('has2q')
      + buildTerrain(true, 'has2q')
      + closeCanvas('AQA 2027 Historic Environment • Site Quiz Map', 'Phase 2: Senlac Ridge Terrain — Locate Each Feature', 'QUIZ MODE', 'Battlefield Plan: Senlac Ridge (~275 ft ASL), Boggy Flanks & Telham Hill (~1.5 mi SE)', 'Tap the numbered pin on the map that matches the Inspector Clue.'),
    'utf8',
  );
  await verifyAndScreenshotSvg(svgPath, pngPath, W);
  await verifyAndScreenshotSvg(quizSvgPath, quizPngPath, W);
  await exportWebpFromPng(pngPath, path.join(OUT_MAIN_DIR, 'hastings_phase2_senlac_shieldwall.webp'));
  await exportWebpFromPng(quizPngPath, path.join(OUT_MAIN_DIR, 'hastings_phase2_senlac_shieldwall_quiz.webp'));
  console.log('✅ Compiled & verified hastings_phase2_senlac_shieldwall.svg (+ quiz & webp)');
}

// ----------------------------------------------------------------------------
// 3. HASTINGS PHASE 3: FEIGNED RETREATS, HAROLD'S DEATH & SUBMISSION (Oct-Dec 1066)
// ----------------------------------------------------------------------------
async function buildHastingsPhase3() {
  const proj = makeProjection(-2.2, 50.5, 2.0, 52.3, -0.1, [50.8, 52.0]);
  const scalePx = geoMilesToPx(proj, -1.0, 51.0, 50);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 144})">
      <rect x="0" y="0" width="420" height="122" rx="8" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="20" class="leg-hdr">Phase 3 Victory &amp; Submission Key (Oct–Dec 1066)</text>
      <line x1="14" y1="39" x2="48" y2="39" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_has3)"/>
      <text x="58" y="43" class="leg-item">Encirclement march: Dover → Southwark → Wallingford</text>
      <line x1="14" y1="62" x2="48" y2="62" stroke="#047857" stroke-width="2.5" stroke-dasharray="5,4" marker-end="url(#arr_green_has3)"/>
      <text x="58" y="66" class="leg-item">Detachment securing Winchester’s royal treasury</text>
      <circle cx="31" cy="85" r="5.5" fill="#b45309" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="89" class="leg-item">Battlefield climax &amp; Battle Abbey altar tradition</text>
      <circle cx="31" cy="107" r="5.5" fill="#1d4ed8" stroke="#fff" stroke-width="1.5"/>
      <text x="58" y="111" class="leg-item">Westminster Abbey Coronation (25 Dec 1066)</text>
    </g>
    ${renderScaleBar(484, MAP_BOT - 44, scalePx, 2, ['0', '25', '50 mi'], 'Scale')}
    ${renderCompassRose(62, 118, 20)}`;

  const base = renderBaseCanvas({
    mapId: 'has3',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Battle of Hastings Phase 3',
    title: 'Feigned Retreats, Harold’s Death & the March to Coronation (Oct–Dec 1066)',
    pillText: 'DECISIVE AFTERMATH',
    footerLeft: 'Senlac Ridge → Dover → Southwark → Wallingford → Berkhamsted → Westminster',
    footerSub: 'After burning Southwark and securing Winchester, William crossed the Thames at Wallingford to force surrender.',
    legendHtml,
  });

  const marchPath = [
    [0.49, 50.92],
    [0.94, 50.99],
    [1.31, 51.13],
    [1.08, 51.28],
    [0.40, 51.39],
    [-0.09, 51.49],
    [-0.58, 51.24],
    [-1.12, 51.60],
    [-0.90, 51.72],
    [-0.56, 51.76],
    [-0.13, 51.50],
  ];
  const winchesterSpur = [[-0.58, 51.24], [-1.31, 51.06]];

  const [ex, ey] = proj([-1.25, 52.08]);
  const [cx, cy] = proj([-0.05, 50.74]);

  const sharedBase = `
    ${renderPolyLine(proj, winchesterSpur, '#047857', 2.5, '5,4', 'arr_green_has3')}
    ${renderPolyLine(proj, marchPath, '#b91c1c', 3.4, '', 'arr_red_has3')}
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SOUTHERN ENGLAND</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>`;

  const p3Pins = [
    { id: 'feigned_retreats', num: '1', lon: 0.45, lat: 50.85, boxX: 938, boxY: 642, boxW: 432, color: '#b91c1c', title: '1. Feigned Retreats & Combined Arms', sub: 'Cavalry lured fyrd downhill below Senlac Ridge.' },
    { id: 'battle_abbey_altar', num: '2', lon: 0.52, lat: 50.94, boxX: 938, boxY: 162, boxW: 432, color: '#b45309', title: '2. Harold’s Death & Battle Abbey Altar', sub: 'Tradition & Battle Abbey Chronicle place high altar at fall site.' },
    { id: 'berkhamsted_coronation', num: '3', lon: -0.56, lat: 51.76, boxX: 28, boxY: 225, boxW: 400, color: '#047857', title: '3. Berkhamsted Surrender & Coronation', sub: 'Edgar Ætheling & earls submitted; crowned 25 Dec 1066.' },
  ];
  console.log('PIN_COORDS hastings_phase3:', p3Pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover (Fortified)', 10, 4, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, 1.08, 51.28, 'Canterbury', 10, -8, 'start', 4.6, '#0f172a')}
    ${renderCityDot(proj, -0.09, 51.49, 'Southwark (Burned)', 12, 16, 'start', 4.4, '#b91c1c')}
    ${renderCityDot(proj, -1.12, 51.60, 'Wallingford (Thames Crossing)', -12, 4, 'end', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester (Royal Treasury)', -12, 6, 'end', 4.8, '#047857')}
    ${renderCityDot(proj, -0.56, 51.76, 'Berkhamsted', 12, -10, 'start', 4.8, '#047857')}
    ${renderCityDot(proj, -0.13, 51.50, 'Westminster (25 Dec)', 12, -10, 'start', 5.4, '#1d4ed8')}
    ${p3Pins.map((p) => renderPinAndCallout(proj, p)).join('')}
  `;

  const quizBase = renderBaseCanvas({
    mapId: 'has3q',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Site Quiz Map',
    title: 'Phase 3: Aftermath & Coronation (Oct–Dec 1066) — Locate Each Feature',
    pillText: 'QUIZ MODE',
    footerLeft: 'From Senlac Ridge to Dover, Southwark, Wallingford & Westminster',
    footerSub: 'Tap the numbered pin on the map that matches the Inspector Clue.',
    legendHtml,
  });
  const quizBody = `
    ${sharedBase}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', 10, 4, 'start', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -1.12, 51.60, 'Wallingford', -12, 4, 'end', 4.8, '#b91c1c')}
    ${renderCityDot(proj, -1.31, 51.06, 'Winchester', -12, 6, 'end', 4.8, '#047857')}
    ${renderCityDot(proj, -0.13, 51.50, 'Westminster', 12, -10, 'start', 5.4, '#1d4ed8')}
  `;

  const svgPath = path.join(OUT_MAIN_DIR, 'hastings_phase3_feigned_retreat_victory.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'hastings_phase3_feigned_retreat_victory_quiz.svg');
  const pngPath = path.join(RENDERS_DIR, 'hastings_phase3_feigned_retreat_victory.png');
  const quizPngPath = path.join(RENDERS_DIR, 'hastings_phase3_feigned_retreat_victory_quiz.png');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, pngPath, W);
  await verifyAndScreenshotSvg(quizSvgPath, quizPngPath, W);
  await exportWebpFromPng(pngPath, path.join(OUT_MAIN_DIR, 'hastings_phase3_feigned_retreat_victory.webp'));
  await exportWebpFromPng(quizPngPath, path.join(OUT_MAIN_DIR, 'hastings_phase3_feigned_retreat_victory_quiz.webp'));
  console.log('✅ Compiled & verified hastings_phase3_feigned_retreat_victory.svg (+ quiz & webp)');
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
  const hastingsOnly = process.argv.includes('--hastings-only');
  await buildHastingsPhase1();
  await buildHastingsPhase2();
  await buildHastingsPhase3();
  if (!hastingsOnly) {
    await buildEra1Atlas();
    await buildEra2Atlas();
    await buildEra3Atlas();
    console.log('\n🎉 All 6 Natural Earth d3-geo SVGs compiled & passed 0-Overlap / 0-Clip Gate!');
  } else {
    console.log('\n🎉 All 3 Hastings tactical phase SVGs (+ quiz & webp) compiled & passed 0-Overlap / 0-Clip Gate!');
  }
}

main().catch((err) => {
  console.error('❌ GIS compilation failed:', err);
  process.exit(1);
});
