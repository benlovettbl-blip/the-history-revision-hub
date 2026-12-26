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
const sharp = require('sharp');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_MAIN_DIR = path.join(ROOT, 'public', 'images', 'aqa_elizabethan_england');
const OUT_ATLAS_DIR = path.join(OUT_MAIN_DIR, 'atlas');
const RENDERS_DIR = path.join(ROOT, 'temp_backups', 'gis_renders_aqa_elizabethan');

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

function renderBeaconMarker(proj, lon, lat) {
  const [x, y] = proj([lon, lat]);
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <polygon points="0,-6.5 5.5,3.5 -5.5,3.5" fill="#d97706" stroke="#ffffff" stroke-width="1.2"/>
      <circle cx="0" cy="-2.2" r="1.4" fill="#fef3c7"/>
    </g>`;
}

function renderWreckMarker(proj, lon, lat) {
  const [x, y] = proj([lon, lat]);
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <circle cx="0" cy="0" r="6.2" fill="#fffbeb" stroke="#b45309" stroke-width="1.3"/>
      <line x1="-3.4" y1="-3.4" x2="3.4" y2="3.4" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>
      <line x1="3.4" y1="-3.4" x2="-3.4" y2="3.4" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>
    </g>`;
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

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, extraDefs = '' }) {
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
    <marker id="arr_wind_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#334155"/>
    </marker>
    ${extraDefs}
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
  const scalePx = geoMilesToPx(proj, -2.0, 50.0, 100);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 144})">
      <rect x="0" y="0" width="356" height="122" rx="8" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="20" class="leg-hdr">Phase 1 Tactical Key (29 Jul – 4 Aug 1588)</text>
      <line x1="14" y1="39" x2="48" y2="39" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_arm1)"/>
      <text x="58" y="43" class="leg-item">Spanish Armada 7-mile crescent formation</text>
      <line x1="14" y1="62" x2="48" y2="62" stroke="#1d4ed8" stroke-width="2.8" stroke-dasharray="6,3" marker-end="url(#arr_blue_arm1)"/>
      <text x="58" y="66" class="leg-item">Howard &amp; Drake weather-gauge pursuit</text>
      <g transform="translate(31, 86)">
        <polygon points="0,-6 5.2,3.4 -5.2,3.4" fill="#d97706" stroke="#ffffff" stroke-width="1.1"/>
        <circle cx="0" cy="-2" r="1.2" fill="#fef3c7"/>
      </g>
      <text x="58" y="89" class="leg-item">Coastal warning beacons (Plymouth to Dover)</text>
      <line x1="14" y1="108" x2="46" y2="108" stroke="#334155" stroke-width="2" stroke-dasharray="4,2" marker-end="url(#arr_wind_arm1)"/>
      <text x="58" y="112" class="leg-item">Prevailing SW wind (upwind weather gauge)</text>
    </g>
    ${renderScaleBar(414, MAP_BOT - 44, scalePx, 2, ['0', '50', '100 mi'], 'Scale')}
    ${renderCompassRose(62, 118, 20)}`;

  const base = renderBaseCanvas({
    mapId: 'arm1',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Spanish Armada Phase 1',
    title: 'The Channel Advance & Crescent Formation (29 Jul – 4 Aug 1588)',
    pillText: 'CHANNEL RUNNING FIGHT',
    footerLeft: 'Spanish Crescent Formation vs English Weather Gauge',
    footerSub: 'Medina Sidonia guarded transport hulks while English race-built galleons harassed his flanks from upwind.',
    legendHtml,
  });

  // Strict all-water maritime routes (zero overland clipping around Plymouth/Start Point)
  const armadaPath = [[-5.75, 49.42], [-4.55, 49.78], [-3.25, 50.06], [-1.75, 50.24], [-0.15, 50.44], [1.42, 50.76]];
  const englishPath = [[-4.14, 50.37], [-4.22, 50.20], [-4.55, 50.00], [-3.75, 50.20], [-2.55, 50.40], [-1.25, 50.52], [0.15, 50.66], [1.22, 50.86]];

  const [ex, ey] = proj([-2.2, 51.62]);
  const [fx, fy] = proj([-1.40, 48.88]);
  const [cx, cy] = proj([-2.75, 49.55]);
  const [wx1, wy1] = proj([-6.12, 49.68]);
  const [wx2, wy2] = proj([-5.42, 49.85]);

  const beacons = [
    [-5.20, 49.96],
    [-4.14, 50.37],
    [-2.45, 50.56],
    [-1.30, 50.68],
    [1.31, 51.13],
  ].map(([lon, lat]) => renderBeaconMarker(proj, lon, lat)).join('');

  // Tactical Crescent vs Weather Gauge Inset (bottom-right over France/Brittany)
  const crescentInset = `
    <g data-check-box="1" transform="translate(938, 516)">
      <rect x="0" y="0" width="436" height="236" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
      <rect x="0" y="0" width="436" height="26" rx="8" fill="#0f172a"/>
      <rect x="0" y="16" width="436" height="10" fill="#0f172a"/>
      <text x="218" y="17" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:9.6px;font-weight:800;fill:#fbbf24;letter-spacing:0.8px;">7-MILE CRESCENT vs WEATHER GAUGE (TACTICAL DIAGRAM)</text>

      <!-- Water backdrop -->
      <rect x="10" y="34" width="416" height="162" rx="4" fill="#e6f2fa" stroke="#cbd5e1" stroke-width="1"/>

      <!-- SW Wind arrows on left -->
      <text x="22" y="54" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.6px;font-weight:900;fill:#1e293b;">SW WIND</text>
      <text x="22" y="64" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.6px;font-weight:700;fill:#475569;">(Upwind gauge)</text>
      <line x1="22" y1="86" x2="78" y2="86" stroke="#334155" stroke-width="2" marker-end="url(#arr_wind_arm1)"/>
      <line x1="22" y1="114" x2="78" y2="114" stroke="#334155" stroke-width="2" marker-end="url(#arr_wind_arm1)"/>
      <line x1="22" y1="142" x2="78" y2="142" stroke="#334155" stroke-width="2" marker-end="url(#arr_wind_arm1)"/>

      <!-- Nimble English Race-Built Galleons (upwind) -->
      <g transform="translate(114, 78)">
        <polygon points="-14,-4 10,-4 16,0 10,4 -14,4" fill="#1d4ed8" stroke="#0f172a" stroke-width="1"/>
        <line x1="-2" y1="-4" x2="-2" y2="-11" stroke="#0f172a" stroke-width="1.2"/>
        <text x="0" y="-14" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:800;fill:#1e3a8a;">Ark Royal</text>
      </g>
      <g transform="translate(122, 118)">
        <polygon points="-14,-4 10,-4 16,0 10,4 -14,4" fill="#1d4ed8" stroke="#0f172a" stroke-width="1"/>
        <line x1="-2" y1="-4" x2="-2" y2="-11" stroke="#0f172a" stroke-width="1.2"/>
        <text x="0" y="14" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:800;fill:#1e3a8a;">Revenge</text>
      </g>
      <g transform="translate(112, 158)">
        <polygon points="-12,-3.5 9,-3.5 14,0 9,3.5 -12,3.5" fill="#1d4ed8" stroke="#0f172a" stroke-width="1"/>
        <text x="0" y="14" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.2px;font-weight:700;fill:#334155;">Race-built ships</text>
      </g>

      <!-- Long-range culverin arcs -->
      <path d="M 134 78 Q 186 58 242 74" fill="none" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#arr_blue_arm1)"/>
      <path d="M 142 118 Q 192 106 238 112" fill="none" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#arr_blue_arm1)"/>
      <path d="M 132 156 Q 186 168 242 152" fill="none" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="4,3" marker-end="url(#arr_blue_arm1)"/>
      <text x="188" y="54" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.5px;font-weight:800;fill:#1d4ed8;">Long-range fire</text>

      <!-- Spanish Crescent Arc (armed outer ring) -->
      <path d="M 272 56 C 232 92, 232 138, 272 174" fill="none" stroke="#b91c1c" stroke-width="2" stroke-dasharray="3,2"/>
      <!-- 7-mile span bracket -->
      <line x1="280" y1="48" x2="290" y2="48" stroke="#7f1d1d" stroke-width="1.1"/>
      <line x1="280" y1="182" x2="290" y2="182" stroke="#7f1d1d" stroke-width="1.1"/>
      <line x1="290" y1="48" x2="290" y2="182" stroke="#7f1d1d" stroke-width="1" stroke-dasharray="2,2"/>
      <rect x="296" y="42" width="114" height="16" rx="3" fill="#fff1f2" stroke="#b91c1c" stroke-width="0.9"/>
      <text x="353" y="53" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.6px;font-weight:800;fill:#991b1b;">~7 mi across horns</text>

      <!-- Outer armed Spanish galleons/galeasses -->
      <g fill="#b91c1c" stroke="#7f1d1d" stroke-width="1">
        <rect x="258" y="52" width="22" height="10" rx="3"/>
        <rect x="242" y="76" width="22" height="10" rx="3"/>
        <rect x="234" y="109" width="24" height="12" rx="3"/>
        <rect x="242" y="142" width="22" height="10" rx="3"/>
        <rect x="258" y="166" width="22" height="10" rx="3"/>
      </g>

      <!-- Inner shielded supply hulks -->
      <g fill="#94a3b8" stroke="#334155" stroke-width="1">
        <rect x="294" y="88" width="18" height="9" rx="2"/>
        <rect x="318" y="101" width="18" height="9" rx="2"/>
        <rect x="296" y="116" width="18" height="9" rx="2"/>
        <rect x="320" y="129" width="18" height="9" rx="2"/>
        <rect x="296" y="142" width="18" height="9" rx="2"/>
      </g>
      <text x="378" y="106" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.8px;font-weight:900;fill:#7f1d1d;">ARMED</text>
      <text x="378" y="116" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:700;fill:#7f1d1d;">GALLOONS /</text>
      <text x="378" y="125" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:700;fill:#7f1d1d;">OUTER RING</text>
      <text x="378" y="144" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.5px;font-weight:800;fill:#334155;">Supply hulks</text>
      <text x="378" y="153" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.1px;font-weight:600;fill:#475569;">shielded inside</text>

      <!-- Advance direction arrow -->
      <line x1="348" y1="176" x2="404" y2="176" stroke="#b91c1c" stroke-width="2" marker-end="url(#arr_red_arm1)"/>
      <text x="376" y="189" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:800;fill:#991b1b;">East → Dunkirk</text>

      <!-- Bottom caption -->
      <text x="218" y="218" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.2px;font-style:italic;font-weight:600;fill:#334155;">Low-riding English hulls sailed closer to the wind; Spain stayed tight to escort Parma.</text>
    </g>`.replace('GALLOONS', 'GALLEONS');

  const sharedBase = `
    ${renderPolyLine(proj, armadaPath, '#b91c1c', 3.4, '', 'arr_red_arm1')}
    ${renderPolyLine(proj, englishPath, '#1d4ed8', 2.8, '7,4', 'arr_blue_arm1')}
    <line x1="${wx1.toFixed(1)}" y1="${wy1.toFixed(1)}" x2="${wx2.toFixed(1)}" y2="${wy2.toFixed(1)}" stroke="#334155" stroke-width="2.1" stroke-dasharray="5,3" marker-end="url(#arr_wind_arm1)"/>
    <text x="${(wx1 - 2).toFixed(1)}" y="${(wy1 - 8).toFixed(1)}" text-anchor="start" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:9.1px;font-weight:800;fill:#1e293b;paint-order:stroke;stroke:#dbeafe;stroke-width:3px;">SW Wind ↗</text>
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF ENGLAND</text>
    <text x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">FRANCE (NORMANDY &amp; BRITTANY)</text>
    <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">ENGLISH CHANNEL</text>`;

  // Pins positioned so zero dashed leaders cross city labels!
  const pins = [
    { id: 'plymouth_breakout', num: '1', lon: -4.45, lat: 49.84, boxX: 28, boxY: 205, boxW: 344, color: '#1d4ed8', title: '1. Plymouth Breakout & Weather Gauge (30 Jul)', sub: 'Howard and Drake warped out at night to stay upwind.' },
    { id: 'crescent_formation', num: '2', lon: -2.45, lat: 50.20, boxX: 468, boxY: 168, boxW: 354, color: '#b91c1c', title: '2. Tight Crescent Formation (31 Jul – 4 Aug)', sub: '130 Spanish ships placed slow supply hulks inside the horns.' },
    { id: 'isle_of_wight', num: '3', lon: -1.10, lat: 50.38, boxX: 966, boxY: 96, boxW: 390, color: '#b45309', title: '3. Isle of Wight Repulse (3–4 Aug)', sub: 'English gunfire denied Medina Sidonia a deep Solent anchorage.' },
  ];
  console.log('PIN_COORDS armada_phase1:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${renderCityDot(proj, -5.2, 49.96, 'The Lizard', -10, 14, 'end')}
    ${renderCityDot(proj, -4.14, 50.37, 'Plymouth', 10, -10, 'start')}
    ${renderCityDot(proj, -2.45, 50.56, 'Portland Bill', -10, -10, 'end')}
    ${renderCityDot(proj, -1.3, 50.68, 'Isle of Wight', -12, -10, 'end')}
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', -10, -10, 'end')}
    ${renderCityDot(proj, 1.85, 50.95, 'Calais', 10, 14, 'start')}
    ${beacons}
    ${pins.map((p) => renderPinAndCallout(proj, p)).join('')}
    ${crescentInset}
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
    ${beacons}
  `.replace(/<text[^>]*data-check-box="1"><\/text>/g, '');

  const svgPath = path.join(OUT_MAIN_DIR, 'armada_phase1_channel_crescent.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'armada_phase1_channel_crescent_quiz.svg');
  const pngPath = path.join(RENDERS_DIR, 'armada_phase1_channel_crescent.png');
  const quizPngPath = path.join(RENDERS_DIR, 'armada_phase1_channel_crescent_quiz.png');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, pngPath, W);
  await verifyAndScreenshotSvg(quizSvgPath, quizPngPath, W);
  await exportWebpFromPng(pngPath, path.join(OUT_MAIN_DIR, 'armada_phase1_channel_crescent.webp'));
  await exportWebpFromPng(quizPngPath, path.join(OUT_MAIN_DIR, 'armada_phase1_channel_crescent_quiz.webp'));
  console.log('✅ Compiled & verified armada_phase1_channel_crescent.svg (+ quiz & webp)');
}

// ----------------------------------------------------------------------------
// 2. ARMADA PHASE 2: CALAIS ANCHORAGE, SHOALS & FIRESHIPS (6-8 Aug 1588)
// ----------------------------------------------------------------------------
async function buildArmadaPhase2() {
  const proj = makeProjection(0.4, 50.45, 3.6, 51.65, 2.0, [50.7, 51.4]);
  const scalePx = geoMilesToPx(proj, 1.8, 51.0, 50);

  const shoalsDefs = `
    <pattern id="pat_shoals_arm2" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="#dceaf2"/>
      <circle cx="3" cy="4" r="1.05" fill="#6a8fa8"/>
      <circle cx="10" cy="10" r="1.05" fill="#6a8fa8"/>
      <circle cx="11" cy="3" r="0.65" fill="#8fb0c7"/>
      <circle cx="4" cy="12" r="0.65" fill="#8fb0c7"/>
    </pattern>`;

  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 144})">
      <rect x="0" y="0" width="388" height="122" rx="8" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="20" class="leg-hdr">Phase 2 Tactical Key (6–8 Aug 1588)</text>
      <line x1="14" y1="39" x2="48" y2="39" stroke="#b91c1c" stroke-width="3.2" marker-end="url(#arr_red_arm2)"/>
      <text x="58" y="43" class="leg-item">Armada anchors off Calais / scatters NE</text>
      <line x1="14" y1="62" x2="48" y2="62" stroke="#b45309" stroke-width="2.8" stroke-dasharray="5,3" marker-end="url(#arr_amber_arm2)"/>
      <text x="58" y="66" class="leg-item">8 English fireships (feared “Hellburners”) 7–8 Aug</text>
      <line x1="14" y1="85" x2="48" y2="85" stroke="#1d4ed8" stroke-width="2.8" stroke-dasharray="6,3"/>
      <text x="58" y="89" class="leg-item">Dutch rebel flyboats (Justin of Nassau) block Dunkirk</text>
      <rect x="14" y="100" width="34" height="12" rx="2" fill="url(#pat_shoals_arm2)" stroke="#5b7f98" stroke-width="1"/>
      <text x="58" y="110" class="leg-item">Shallow Flemish sandbanks (blocks deep Spanish hulls)</text>
    </g>
    ${renderScaleBar(446, MAP_BOT - 44, scalePx, 2, ['0', '25', '50 mi'], 'Scale')}
    ${renderCompassRose(62, 118, 20)}`;

  const base = renderBaseCanvas({
    mapId: 'arm2',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Spanish Armada Phase 2',
    title: 'Calais Roads, Parma’s Delay & Midnight Fireships (6–8 Aug 1588)',
    pillText: 'CALAIS FIRESHIPS',
    footerLeft: 'Breaking the Crescent: Fireships, Shallow Shoals & Dutch Blockade',
    footerSub: 'Shallow Flemish sandbanks kept Parma’s barges trapped inside Dunkirk while 8 blazing fireships forced Spanish captains to cut anchors.',
    legendHtml,
    extraDefs: shoalsDefs,
  });

  // Monochrome-safe shallow Flemish sandbanks + Goodwin Sands (solid-hex pattern)
  const makeGeoPoly = (coords) => cleanPath(d3Geo.geoPath(proj)({ type: 'Polygon', coordinates: [coords] }), 0.45);
  const flemishShoalsD = makeGeoPoly([
    [1.82, 50.96], [2.04, 51.02], [2.30, 51.07], [2.62, 51.16], [2.98, 51.28], [3.26, 51.36],
    [3.12, 51.44], [2.72, 51.34], [2.36, 51.22], [2.06, 51.12], [1.80, 51.04], [1.82, 50.96],
  ]);
  const goodwinSandsD = makeGeoPoly([
    [1.46, 51.18], [1.54, 51.22], [1.56, 51.30], [1.48, 51.32], [1.42, 51.24], [1.46, 51.18],
  ]);

  const fireshipPath = [[1.56, 50.94], [1.72, 50.96], [1.83, 50.98]];
  const scatterPath = [[1.86, 50.99], [2.00, 51.05], [2.16, 51.11]];
  // Curved Dutch blockade patrol arc offshore of Dunkirk–Nieuwpoort–Ostend
  const dutchArc = [[2.18, 51.14], [2.36, 51.18], [2.62, 51.23], [2.88, 51.30]];

  const patrolTicks = [[2.24, 51.15], [2.42, 51.19], [2.62, 51.23], [2.80, 51.28]].map(([lon, lat]) => {
    const [x, y] = proj([lon, lat]);
    return `<line x1="${(x - 3).toFixed(1)}" y1="${(y - 5).toFixed(1)}" x2="${(x + 3).toFixed(1)}" y2="${(y + 5).toFixed(1)}" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round"/>`;
  }).join('');

  const [sx, sy] = proj([1.85, 51.48]);
  const [kx, ky] = proj([0.92, 51.18]);
  const [fx, fy] = proj([2.05, 50.66]);
  const [shx, shy] = proj([2.55, 51.30]);
  const [wx1, wy1] = proj([1.42, 50.88]);
  const [wx2, wy2] = proj([1.68, 50.93]);
  const [pxLbl, pyLbl] = proj([2.28, 50.88]);
  const [gsx, gsy] = proj([1.60, 51.25]);

  // Tactical Cross-Section Inset: Flemish Shoals & Rendezvous Trap
  const shoalsInset = `
    <g data-check-box="1" transform="translate(938, 516)">
      <rect x="0" y="0" width="436" height="236" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
      <rect x="0" y="0" width="436" height="26" rx="8" fill="#0f172a"/>
      <rect x="0" y="16" width="436" height="10" fill="#0f172a"/>
      <text x="218" y="17" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:9.6px;font-weight:800;fill:#fbbf24;letter-spacing:0.8px;">FLEMISH SHOALS &amp; RENDEZVOUS TRAP (CROSS-SECTION)</text>

      <!-- Sky & Water -->
      <rect x="10" y="34" width="416" height="58" fill="#f8fafc"/>
      <rect x="10" y="92" width="416" height="88" fill="#dbeafe"/>
      <line x1="10" y1="92" x2="426" y2="92" stroke="#0369a1" stroke-width="1.6"/>

      <!-- Sloping seabed: Deep Channel -> Shallow Sandbanks -> Dunkirk Shore -->
      <path d="M 10 174 L 154 174 C 194 174, 212 118, 250 116 C 296 113, 336 114, 360 112 L 386 78 L 426 78 L 426 184 L 10 184 Z" fill="#dfd5c0" stroke="#7a664a" stroke-width="1.4"/>

      <!-- Deep-draught Spanish Galleon (blocked offshore) -->
      <g transform="translate(86, 86)">
        <polygon points="-32,-12 28,-12 36,6 26,34 -26,34 -34,6" fill="#991b1b" stroke="#450a0a" stroke-width="1.3"/>
        <line x1="-8" y1="-12" x2="-8" y2="-40" stroke="#450a0a" stroke-width="1.8"/>
        <line x1="10" y1="-12" x2="10" y2="-36" stroke="#450a0a" stroke-width="1.6"/>
        <rect x="-24" y="-36" width="16" height="18" fill="#ffffff" stroke="#7f1d1d" stroke-width="0.8"/>
        <rect x="0" y="-32" width="14" height="15" fill="#ffffff" stroke="#7f1d1d" stroke-width="0.8"/>
        <text x="0" y="54" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.6px;font-weight:900;fill:#7f1d1d;">Spanish Galleon</text>
        <text x="0" y="64" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7px;font-weight:700;fill:#334155;">Deep hull (~6–7 m)</text>
      </g>

      <!-- Barrier line showing galleon grounds on shoals -->
      <line x1="172" y1="60" x2="172" y2="146" stroke="#b91c1c" stroke-width="1.6" stroke-dasharray="4,3"/>
      <text x="172" y="52" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:900;fill:#991b1b;">GROUNDING RISK</text>

      <!-- Flat-bottomed Dutch Flyboats patrolling shoals -->
      <g transform="translate(248, 86)">
        <polygon points="-20,-4 18,-4 23,6 -22,6" fill="#1d4ed8" stroke="#0f172a" stroke-width="1.2"/>
        <line x1="-2" y1="-4" x2="-2" y2="-28" stroke="#0f172a" stroke-width="1.4"/>
        <polygon points="-2,-26 14,-14 -2,-10" fill="#ffffff" stroke="#1e3a8a" stroke-width="0.9"/>
        <text x="0" y="-33" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.6px;font-weight:900;fill:#1e3a8a;">Dutch Flyboats</text>
        <text x="0" y="52" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.4px;font-weight:800;fill:#1e3a8a;">Shallow banks</text>
        <text x="0" y="62" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:6.8px;font-weight:700;fill:#334155;">(Justin of Nassau)</text>
      </g>

      <!-- Parma's barges trapped at Dunkirk shore -->
      <g transform="translate(342, 88)">
        <rect x="-18" y="-3" width="32" height="7" rx="1.5" fill="#475569" stroke="#0f172a" stroke-width="1"/>
        <text x="48" y="-24" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.8px;font-weight:900;fill:#0f172a;">Dunkirk</text>
        <text x="48" y="-14" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:6.8px;font-weight:700;fill:#475569;">Parma’s barges</text>
        <text x="48" y="-4" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:6.6px;font-weight:700;fill:#475569;">(~17,000 troops)</text>
      </g>

      <!-- Depth markers -->
      <text x="36" y="166" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7px;font-weight:800;fill:#1e3a8a;">Deep Channel</text>
      <text x="394" y="128" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7px;font-weight:800;fill:#4a3c2a;">FLANDERS</text>
      <text x="394" y="138" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:6.8px;font-weight:700;fill:#4a3c2a;">COAST</text>

      <!-- Bottom caption -->
      <text x="218" y="218" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.2px;font-style:italic;font-weight:600;fill:#334155;">1585 Treaty of Nonsuch: Dutch rebel ships exploited shallow shoals Spain could not cross.</text>
    </g>`;

  const sharedBase = `
    <path d="${flemishShoalsD}" fill="url(#pat_shoals_arm2)" stroke="#5b7f98" stroke-width="1" stroke-dasharray="3,2"/>
    <path d="${goodwinSandsD}" fill="url(#pat_shoals_arm2)" stroke="#5b7f98" stroke-width="0.9" stroke-dasharray="2,2"/>
    ${renderPolyLine(proj, fireshipPath, '#b45309', 3.4, '5,3', 'arr_amber_arm2')}
    ${renderPolyLine(proj, scatterPath, '#b91c1c', 3.4, '', 'arr_red_arm2')}
    ${renderPolyLine(proj, dutchArc, '#1d4ed8', 3.0, '6,3')}
    ${patrolTicks}
    <line x1="${wx1.toFixed(1)}" y1="${wy1.toFixed(1)}" x2="${wx2.toFixed(1)}" y2="${wy2.toFixed(1)}" stroke="#334155" stroke-width="2" stroke-dasharray="4,2" marker-end="url(#arr_wind_arm2)"/>
    <text x="${(wx1 - 6).toFixed(1)}" y="${(wy1 + 12).toFixed(1)}" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.6px;font-weight:800;fill:#1e293b;paint-order:stroke;stroke:#dbeafe;stroke-width:3px;">SW Wind &amp; Tide ↗</text>
    <text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">STRAIT OF DOVER / NORTH SEA</text>
    <text x="${kx.toFixed(1)}" y="${ky.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KENT (ENGLAND)</text>
    <text x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">NORTHERN FRANCE &amp; SPANISH NETHERLANDS</text>`;

  const pins = [
    { id: 'calais_fireships', num: '1', lon: 1.84, lat: 50.97, boxX: 28, boxY: 446, boxW: 400, color: '#b45309', title: '1. Midnight Fireships & Cut Anchors (7–8 Aug)', sub: 'Eight blazing hulks broke the crescent as captains cut cables.' },
    { id: 'dutch_blockade', num: '2', lon: 2.48, lat: 51.20, boxX: 938, boxY: 98, boxW: 422, color: '#1d4ed8', title: '2. Shallow Shoals & Dutch Blockade', sub: 'Justin of Nassau’s flat-bottomed flyboats penned Parma in.' },
  ];
  console.log('PIN_COORDS armada_phase2:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    <text x="${gsx.toFixed(1)}" y="${gsy.toFixed(1)}" text-anchor="start" style="font-family:Georgia,serif;font-size:8.6px;font-style:italic;font-weight:700;fill:#2e5d7a;paint-order:stroke;stroke:#dceaf2;stroke-width:2.5px;">Goodwin Sands</text>
    <text x="${shx.toFixed(1)}" y="${shy.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:9.2px;font-style:italic;font-weight:700;fill:#2e5d7a;paint-order:stroke;stroke:#dceaf2;stroke-width:2.5px;">Shallow Flemish Sandbanks</text>
    <text x="${pxLbl.toFixed(1)}" y="${pyLbl.toFixed(1)}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.4px;font-weight:800;fill:#475569;paint-order:stroke;stroke:#ede9dd;stroke-width:3px;">Parma’s ~17,000 at Dunkirk</text>
    <text x="${pxLbl.toFixed(1)}" y="${(pyLbl + 11).toFixed(1)}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:7.8px;font-weight:700;fill:#64748b;paint-order:stroke;stroke:#ede9dd;stroke-width:2.5px;">(6+ days to embark; missing courier)</text>
    ${renderCityDot(proj, 1.31, 51.13, 'Dover', -10, -8, 'end')}
    ${renderCityDot(proj, 1.85, 50.95, 'Calais', 12, 16, 'start')}
    ${renderCityDot(proj, 2.13, 50.99, 'Gravelines', 10, 14, 'start')}
    ${renderCityDot(proj, 2.38, 51.03, 'Dunkirk', 10, 14, 'start')}
    ${renderCityDot(proj, 2.75, 51.13, 'Nieuwpoort', 10, 14, 'start')}
    ${pins.map((p) => renderPinAndCallout(proj, p)).join('')}
    ${shoalsInset}
  `;

  const quizBase = renderBaseCanvas({
    mapId: 'arm2q',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Site Quiz Map',
    title: 'Phase 2: Strait of Dover (6–8 Aug 1588) — Locate Each Feature',
    pillText: 'QUIZ MODE',
    footerLeft: 'Breaking the Crescent: Fireships, Shallow Shoals & Dutch Blockade',
    footerSub: 'Tap the numbered pin on the map that matches the Inspector Clue.',
    legendHtml,
    extraDefs: shoalsDefs,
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
  const pngPath = path.join(RENDERS_DIR, 'armada_phase2_calais_fireships.png');
  const quizPngPath = path.join(RENDERS_DIR, 'armada_phase2_calais_fireships_quiz.png');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, pngPath, W);
  await verifyAndScreenshotSvg(quizSvgPath, quizPngPath, W);
  await exportWebpFromPng(pngPath, path.join(OUT_MAIN_DIR, 'armada_phase2_calais_fireships.webp'));
  await exportWebpFromPng(quizPngPath, path.join(OUT_MAIN_DIR, 'armada_phase2_calais_fireships_quiz.webp'));
  console.log('✅ Compiled & verified armada_phase2_calais_fireships.svg (+ quiz & webp)');
}

// ----------------------------------------------------------------------------
// 3. ARMADA PHASE 3: GRAVELINES & NORTH SEA STORM RETREAT (8 Aug - Sept 1588)
// ----------------------------------------------------------------------------
async function buildArmadaPhase3() {
  const proj = makeProjection(-12.5, 49.5, 4.5, 61.2, -4.0, [52, 59]);
  const scalePx = geoMilesToPx(proj, -4.0, 54.0, 200);
  const legendHtml = `
    <g data-check-box="1" transform="translate(24, ${MAP_BOT - 144})">
      <rect x="0" y="0" width="366" height="122" rx="8" fill="rgba(255,255,255,0.97)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="14" y="20" class="leg-hdr">Phase 3 Tactical Key (8 Aug – Sept 1588)</text>
      <line x1="14" y1="39" x2="48" y2="39" stroke="#b91c1c" stroke-width="3.2" stroke-dasharray="7,3" marker-end="url(#arr_red_arm3)"/>
      <text x="58" y="43" class="leg-item">Spanish fleet storm retreat north &amp; west</text>
      <line x1="14" y1="62" x2="48" y2="62" stroke="#1d4ed8" stroke-width="2.8" marker-end="url(#arr_blue_arm3)"/>
      <text x="58" y="66" class="leg-item">English fleet pursuit to Firth of Forth</text>
      <g transform="translate(31, 86)">
        <circle cx="0" cy="0" r="5.8" fill="#fffbeb" stroke="#b45309" stroke-width="1.2"/>
        <line x1="-3" y1="-3" x2="3" y2="3" stroke="#b45309" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="3" y1="-3" x2="-3" y2="3" stroke="#b45309" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <text x="58" y="89" class="leg-item">Atlantic shipwrecks off Scotland &amp; Ireland (24+)</text>
      <line x1="14" y1="108" x2="46" y2="108" stroke="#334155" stroke-width="2" stroke-dasharray="4,2" marker-end="url(#arr_wind_arm3)"/>
      <text x="58" y="112" class="leg-item">September Atlantic gales pushing onto coasts</text>
    </g>
    ${renderScaleBar(468, MAP_BOT - 44, scalePx, 2, ['0', '100', '200 mi'], 'Scale')}
    ${renderCompassRose(62, 118, 20)}`;

  const base = renderBaseCanvas({
    mapId: 'arm3',
    proj,
    eyebrow: 'AQA 2027 Historic Environment • Spanish Armada Phase 3',
    title: 'Battle of Gravelines, Atlantic Storms & Wrecks (8 Aug – Sept 1588)',
    pillText: 'GRAVELINES & STORMS',
    footerLeft: 'Close-Range Broadsides & Atlantic Shipwrecks',
    footerSub: 'English race-built galleons shattered Spanish cohesion at Gravelines before September gales wrecked 24+ ships off Scotland & Ireland.',
    legendHtml,
  });

  // Realistic all-water maritime curves (zero overland clipping across Norfolk or Northumberland)
  const retreatRoute = [
    [2.15, 51.06], [2.45, 52.8], [2.15, 55.1], [1.15, 57.5], [-0.85, 59.35],
    [-2.95, 59.85], [-5.65, 59.45], [-8.05, 58.35], [-9.75, 56.65],
    [-10.65, 54.85], [-11.15, 53.15], [-11.05, 51.65], [-10.45, 50.35],
  ];
  const chaseRoute = [
    [1.95, 51.06], [2.15, 52.35], [2.08, 53.35], [1.10, 54.55], [-0.45, 55.65], [-2.15, 56.08],
  ];

  const wrecks = [
    [-1.63, 59.53],  // Fair Isle (El Gran Grifon)
    [-6.51, 55.24],  // Giant's Causeway / Antrim (La Girona)
    [-8.56, 54.40],  // Streedagh / Sligo Coast (3 wrecks)
    [-10.52, 52.10], // Blasket Sound / Kerry
  ].map(([lon, lat]) => renderWreckMarker(proj, lon, lat)).join('');

  const [nx, ny] = proj([3.45, 56.55]);
  const [ax, ay] = proj([-12.15, 58.35]);
  const [ex, ey] = proj([-1.45, 52.55]);
  const [scx, scy] = proj([-4.15, 57.10]);
  const [irx, iry] = proj([-7.85, 53.15]);
  const [g1x1, g1y1] = proj([-12.55, 55.8]);
  const [g1x2, g1y2] = proj([-10.55, 55.55]);
  const [g2x1, g2y1] = proj([-12.45, 53.55]);
  const [g2x2, g2y2] = proj([-10.55, 53.45]);
  const [endX, endY] = proj([-10.45, 50.35]);

  const sharedBase = `
    ${renderPolyLine(proj, retreatRoute, '#b91c1c', 3.4, '7,4', 'arr_red_arm3')}
    ${renderPolyLine(proj, chaseRoute, '#1d4ed8', 2.8, '', 'arr_blue_arm3')}
    <line x1="${g1x1.toFixed(1)}" y1="${g1y1.toFixed(1)}" x2="${g1x2.toFixed(1)}" y2="${g1y2.toFixed(1)}" stroke="#334155" stroke-width="1.9" stroke-dasharray="4,2" marker-end="url(#arr_wind_arm3)"/>
    <line x1="${g2x1.toFixed(1)}" y1="${g2y1.toFixed(1)}" x2="${g2x2.toFixed(1)}" y2="${g2y2.toFixed(1)}" stroke="#334155" stroke-width="1.9" stroke-dasharray="4,2" marker-end="url(#arr_wind_arm3)"/>
    <text x="${(g1x1 + 12).toFixed(1)}" y="${(g1y1 - 9).toFixed(1)}" text-anchor="start" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.4px;font-weight:800;fill:#1e293b;paint-order:stroke;stroke:#dbeafe;stroke-width:3px;">Sept Gales →</text>
    <text x="${(endX - 10).toFixed(1)}" y="${(endY - 42).toFixed(1)}" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.2px;font-style:italic;font-weight:800;fill:#991b1b;paint-order:stroke;stroke:#dbeafe;stroke-width:3px;">Survivors</text>
    <text x="${(endX - 10).toFixed(1)}" y="${(endY - 32).toFixed(1)}" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.2px;font-style:italic;font-weight:800;fill:#991b1b;paint-order:stroke;stroke:#dbeafe;stroke-width:3px;">limp south</text>
    <text x="${(endX - 10).toFixed(1)}" y="${(endY - 22).toFixed(1)}" text-anchor="end" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:8.2px;font-style:italic;font-weight:800;fill:#991b1b;paint-order:stroke;stroke:#dbeafe;stroke-width:3px;">to Spain ↓</text>
    <text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${ax.toFixed(1)}" y="${ay.toFixed(1)}" text-anchor="start" class="sea-lbl" data-check-box="1">NORTH ATLANTIC</text>
    <text x="${ex.toFixed(1)}" y="${ey.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">ENGLAND</text>
    <text x="${scx.toFixed(1)}" y="${scy.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1" style="font-size:10px;">SCOTLAND</text>
    <text x="${irx.toFixed(1)}" y="${iry.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1" style="font-size:9.8px;">IRELAND</text>`;

  // Pin 2 (Tilbury, north) box sits ABOVE Pin 1 (Gravelines, south) so leaders NEVER cross!
  const pins = [
    { id: 'gravelines_broadsides', num: '1', lon: 2.13, lat: 51.04, boxX: 952, boxY: 500, boxW: 405, color: '#1d4ed8', title: '1. Battle of Gravelines (8 Aug NS)', sub: 'English rapid-fire broadsides pierced Spanish hulls at close range.' },
    { id: 'tilbury_militia', num: '2', lon: 0.45, lat: 51.55, boxX: 952, boxY: 368, boxW: 405, color: '#047857', title: '2. Tilbury Speech (9 Aug OS / 19 Aug NS)', sub: 'Elizabeth rallied 16,000 militia guarding the Thames estuary.' },
    { id: 'irish_storm_wrecks', num: '3', lon: -10.1, lat: 53.95, boxX: 28, boxY: 222, boxW: 378, color: '#b45309', title: '3. Scottish & Irish Shipwrecks (Sept)', sub: 'Without spare anchors, gales shattered 24+ ships off both coasts.' },
  ];
  console.log('PIN_COORDS armada_phase3:', pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; }));

  const body = `
    ${sharedBase}
    ${wrecks}
    ${renderCityDot(proj, 2.13, 50.99, 'Gravelines', 14, 14, 'start')}
    ${renderCityDot(proj, 0.37, 51.45, 'Tilbury', -18, -12, 'end')}
    ${renderCityDot(proj, -3.19, 55.95, 'Firth of Forth', -10, -8, 'end')}
    ${renderCityDot(proj, -1.63, 59.53, 'Fair Isle', 12, 4, 'start')}
    ${renderCityDot(proj, -8.56, 54.40, 'Sligo Coast', 12, 4, 'start')}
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
    ${wrecks}
    ${renderCityDot(proj, 2.13, 50.99, '', 0, 0, 'start')}
    ${renderCityDot(proj, 0.37, 51.45, '', 0, 0, 'start')}
    ${renderCityDot(proj, -3.19, 55.95, 'Firth of Forth', -10, -8, 'end')}
    ${renderCityDot(proj, -8.56, 54.40, '', 0, 0, 'start')}
  `.replace(/<text[^>]*data-check-box="1"><\/text>/g, '');

  const svgPath = path.join(OUT_MAIN_DIR, 'armada_phase3_gravelines_storm_route.svg');
  const quizSvgPath = path.join(OUT_MAIN_DIR, 'armada_phase3_gravelines_storm_route_quiz.svg');
  const pngPath = path.join(RENDERS_DIR, 'armada_phase3_gravelines_storm_route.png');
  const quizPngPath = path.join(RENDERS_DIR, 'armada_phase3_gravelines_storm_route_quiz.png');
  fs.writeFileSync(svgPath, base.openSvg + body + base.closeSvg, 'utf8');
  fs.writeFileSync(quizSvgPath, quizBase.openSvg + quizBody + quizBase.closeSvg, 'utf8');
  await verifyAndScreenshotSvg(svgPath, pngPath, W);
  await verifyAndScreenshotSvg(quizSvgPath, quizPngPath, W);
  await exportWebpFromPng(pngPath, path.join(OUT_MAIN_DIR, 'armada_phase3_gravelines_storm_route.webp'));
  await exportWebpFromPng(quizPngPath, path.join(OUT_MAIN_DIR, 'armada_phase3_gravelines_storm_route_quiz.webp'));
  console.log('✅ Compiled & verified armada_phase3_gravelines_storm_route.svg (+ quiz & webp)');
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
  const armadaOnly = process.argv.includes('--armada-only');
  await buildArmadaPhase1();
  await buildArmadaPhase2();
  await buildArmadaPhase3();
  if (!armadaOnly) {
    await buildEra1Atlas();
    await buildEra2Atlas();
    await buildEra3Atlas();
    console.log('\n🎉 All 6 Natural Earth d3-geo SVGs compiled & passed 0-Overlap / 0-Clip Gate!');
  } else {
    console.log('\n🎉 All 3 Armada tactical phase SVGs (+ quiz & webp) compiled & passed 0-Overlap / 0-Clip Gate!');
  }
}

main().catch((err) => {
  console.error('❌ GIS compilation failed:', err);
  process.exit(1);
});
