/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 2 Option B3 (1HI0/B3): Henry VIII and his Ministers, 1509–40
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m
 * seamless land vectors (world-atlas/countries-10m.json merged at TopoJSON arc level
 * so zero modern 19th/20th-century partition borders appear), verified via Headless
 * Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/henry_viii_ministers/atlas/h8_atlas_era_1_wolsey_europe_1509_29.svg
 *  - public/images/henry_viii_ministers/atlas/h8_atlas_era_2_break_with_rome_1529_36.svg
 *  - public/images/henry_viii_ministers/atlas/h8_atlas_era_3_monasteries_pilgrimage_1536_40.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');
const {
  smoothClosedRing,
  loadHistWorld,
  byNames,
  loadRivers10m,
} = require('./lib/era_atlas_kit.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;
const W1530 = loadHistWorld('1530');
const RIVERS_10M = loadRivers10m();

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'henry_viii_ministers', 'atlas');
const RENDERS_DIR =
  process.env.H8_GIS_RENDER_DIR ||
  path.join(
    'C:\\Users\\fives\\.gemini\\antigravity\\brain\\3ff96914-9134-41e4-8ee7-63a48f4b1feb\\scratch',
    'gis_renders_henry_viii_ministers',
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
const MAP_BOT = H - FOOTER_H; // 772

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeProjection(lonMin, latMin, lonMax, latMax, centerLon = 0, parallels = [46, 54]) {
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

function renderLandClippedZone(proj, clipId, ringCoords, fill, stroke, width = 1.8, dash = '') {
  const closed =
    ringCoords[0][0] === ringCoords[ringCoords.length - 1][0] &&
    ringCoords[0][1] === ringCoords[ringCoords.length - 1][1]
      ? ringCoords
      : [...ringCoords, ringCoords[0]];
  const smoothed = closed.length >= 4 ? smoothClosedRing(closed, 2) : closed;
  const pathGen = d3Geo.geoPath(proj);
  const geom = rewindForD3({ type: 'Polygon', coordinates: [smoothed] });
  const d = cleanPath(pathGen(geom));
  if (!d) return '';
  return `<g clip-path="url(#${clipId})"><path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}/></g>`;
}

function renderNeRivers(proj, maxScaleRank = 7, color = '#5280a3', width = 1.25) {
  const pg = d3Geo.geoPath(proj);
  return RIVERS_10M.features
    .filter((f) => Number(f.properties?.scalerank ?? f.properties?.SCALERANK ?? 99) <= maxScaleRank)
    .map((f) => {
      const d = cleanPath(pg(f), 0.65);
      return d ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="0.78"/>` : '';
    })
    .filter(Boolean)
    .join('');
}

function renderHistFeatures(proj, feats, fill, stroke, width = 1.1, dash = '', opacity = 0.72) {
  const pg = d3Geo.geoPath(proj);
  return feats
    .map((f) => {
      const d = cleanPath(pg(f), 0.55);
      if (!d) return '';
      const da = dash ? ` stroke-dasharray="${dash}"` : '';
      return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"${da}/>`;
    })
    .join('');
}

const ANGLO_SCOTTISH_BORDER = [
  [-3.25, 54.98],
  [-2.85, 55.18],
  [-2.45, 55.38],
  [-2.18, 55.62],
  [-1.98, 55.77],
];

const UK_RIVERS = [
  {
    name: 'Thames',
    coords: [
      [-1.85, 51.69],
      [-1.25, 51.75],
      [-0.96, 51.46],
      [-0.48, 51.42],
      [-0.12, 51.5],
      [0.65, 51.49],
    ],
  },
  {
    name: 'Severn',
    coords: [
      [-3.15, 52.65],
      [-2.75, 52.71],
      [-2.38, 52.4],
      [-2.22, 52.19],
      [-2.25, 51.86],
      [-2.62, 51.62],
    ],
  },
  {
    name: 'Trent, Don & Ouse',
    coords: [
      [-1.8, 52.8],
      [-1.15, 52.95],
      [-0.78, 53.3],
      [-0.7, 53.7],
      [-1.08, 53.96],
      [-1.35, 54.15],
    ],
  },
  {
    name: 'Rhine',
    coords: [
      [7.6, 47.56],
      [8.25, 50.0],
      [6.96, 50.94],
      [6.14, 51.79],
      [4.1, 51.98],
    ],
  },
  {
    name: 'Seine',
    coords: [
      [3.5, 48.5],
      [2.35, 48.86],
      [1.09, 49.44],
      [0.12, 49.49],
    ],
  },
];

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const landClipId = `land_${mapId}`;

  const graticule = d3Geo.geoGraticule().step([2, 2])();
  const gratD = cleanPath(pathGen(graticule), 0.8);
  const riversSvg = renderNeRivers(proj, mapId === 'h8m1' ? 6 : 8, '#5280a3', 1.2);

  return {
    frameClipId,
    landClipId,
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 21px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.5px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #334155; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.5px; }
      .reg-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #7c2d12; letter-spacing: 1px; paint-order: stroke fill; stroke: rgba(255,255,255,0.95); stroke-width: 3.4px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .abbey-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 800; fill: #581c87; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.4px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.9px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.2px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.8px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.1px; font-weight: 700; fill: #1e293b; }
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
    <marker id="arr_purple_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#6d28d9"/>
    </marker>
  </defs>

  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#${frameClipId})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.9" stroke-dasharray="3,4"/>
    <path d="${landPathD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>
    ${riversSvg}
    <g clip-path="url(#${landClipId})">
      ${renderPolyLine(proj, ANGLO_SCOTTISH_BORDER, '#475569', 2.0, '5,3')}
    </g>`,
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
  <rect x="24" y="${MAP_BOT + 14}" width="136" height="24" rx="4" fill="#fbbf24"/>
  <text x="92" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">GCSE OPTION B3</text>
  <text x="176" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="176" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`,
  };
}

function renderCityDot(proj, lon, lat, label, dx = 8, dy = 4, anchor = 'start', r = 4.2, fill = '#0f172a', cls = 'city-lbl') {
  const [x, y] = proj([lon, lat]);
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="${cls}" data-check-box="1">${esc(label)}</text>`;
}

function renderAbbeyMarker(proj, lon, lat, label, dx = 9, dy = 4, anchor = 'start') {
  const [x, y] = proj([lon, lat]);
  return `
    <rect x="${(x - 4.5).toFixed(1)}" y="${(y - 4.5).toFixed(1)}" width="9" height="9" rx="1.5" fill="#7e22ce" stroke="#ffffff" stroke-width="1.5"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="abbey-lbl" data-check-box="1">${esc(label)}</text>`;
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

// ============================================================================
// MAP 1: WOLSEY'S EUROPE, AMICABLE GRANT & PAPAL CRISIS (1509–29)
// ============================================================================
function buildMap1() {
  const mapId = 'h8m1';
  const proj = makeProjection(-10.4, 40.8, 16.2, 55.8, 3.2, [43, 53]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="34" y="88" width="308" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="48" y="110" class="leg-hdr">KEY TOPIC 1 • TUDOR EUROPE (1509–29)</text>
      <rect x="48" y="122" width="17" height="11" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
      <text x="72" y="131" class="leg-item">Kingdom of England &amp; Pale of Calais</text>
      <rect x="48" y="142" width="17" height="11" fill="#dcfce7" stroke="#166534" stroke-width="1"/>
      <text x="72" y="151" class="leg-item">Kingdom of France (King Francis I)</text>
      <rect x="48" y="162" width="17" height="11" fill="#fed7aa" stroke="#9a3412" stroke-width="1"/>
      <text x="72" y="171" class="leg-item">Habsburg Spain &amp; Holy Roman Empire</text>
      <line x1="48" y1="191" x2="82" y2="191" stroke="#b91c1c" stroke-width="3"/>
      <text x="90" y="195" class="leg-item">Henry VIII Calais Expeditions (1513, 1520)</text>
      <line x1="48" y1="213" x2="82" y2="213" stroke="#7e22ce" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="90" y="217" class="leg-item">Charles V Control Over Rome (1527–29)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/B3) • KEY TOPIC 1: HENRY VIII & WOLSEY, 1509–29',
    title: 'Wolsey’s Diplomacy: France, the Holy Roman Empire, Amicable Grant & Rome',
    pillText: 'ERA 1 • 1509–1529',
    footerLeft: 'Outspent by Francis I and Emperor Charles V, England lost leverage once Imperial troops held Pope Clement VII.',
    footerSub: 'Reference Map: England, Suffolk (1525 Amicable Grant), Field of the Cloth of Gold (1520), Pavia (1525) & Sack of Rome (1527).',
    legendHtml,
  });

  const zonesSvg = [
    // Authentic world_1530.geojson sovereign borders (replaces crude straight-line boxes!)
    renderHistFeatures(proj, byNames(W1530, ['England and Ireland']), '#fef08a', '#92400e', 1.0, '', 0.72),
    renderHistFeatures(proj, byNames(W1530, ['Scotland']), '#e8e0cc', '#64748b', 0.9, '4,2', 0.55),
    renderHistFeatures(proj, byNames(W1530, ['France']), '#bbf7d0', '#15803d', 1.2, '', 0.58),
    renderHistFeatures(proj, byNames(W1530, ['Spain', 'Habsburg Netherlands', 'Milan', 'Naples', 'Holy Roman Empire']), '#fed7aa', '#c2410c', 1.15, '', 0.62),
    renderHistFeatures(proj, byNames(W1530, ['Papal States']), '#e9d5ff', '#7e22ce', 1.1, '', 0.65),
    // English Pale of Calais
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [1.62, 50.82],
        [2.12, 50.82],
        [2.12, 51.05],
        [1.62, 51.05],
      ],
      '#fde047',
      '#b91c1c',
      1.4,
    ),
  ].join('\n');

  const routesSvg = [
    renderPolyLine(
      proj,
      [
        [1.31, 51.13],
        [1.86, 50.95],
      ],
      '#b91c1c',
      3.2,
      '',
      `arr_red_${mapId}`,
    ),
    renderPolyLine(
      proj,
      [
        [9.15, 45.18],
        [11.25, 43.77],
        [12.48, 41.9],
      ],
      '#7e22ce',
      2.9,
      '6,3',
      `arr_purple_${mapId}`,
    ),
  ].join('\n');

  const [engX, engY] = proj([-1.9, 52.8]);
  const [fraX, fraY] = proj([1.9, 46.8]);
  const [hreX, hreY] = proj([10.4, 50.3]);
  const [spaX, spaY] = proj([-3.8, 41.6]);
  const [atlX, atlY] = proj([-6.2, 46.8]);
  const [nsX, nsY] = proj([3.0, 54.4]);

  const labelsSvg = `
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${atlX.toFixed(1)}" y="${atlY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">BAY OF BISCAY</text>
    <text x="${engX.toFixed(1)}" y="${engY.toFixed(1)}" text-anchor="middle" class="reg-lbl" data-check-box="1">ENGLAND</text>
    <text x="${fraX.toFixed(1)}" y="${fraY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">KINGDOM OF FRANCE</text>
    <text x="${hreX.toFixed(1)}" y="${hreY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">HOLY ROMAN EMPIRE</text>
    <text x="${spaX.toFixed(1)}" y="${spaY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">HABSBURG SPAIN</text>
    ${renderCityDot(proj, -0.13, 51.51, 'London (Treaty 1518)', -10, 4, 'end', 4.6, '#92400e')}
    ${renderCityDot(proj, 2.35, 48.86, 'Paris', 9, 4, 'start', 4.2, '#166534')}
    ${renderCityDot(proj, 4.35, 50.85, 'Brussels', 9, 4, 'start', 3.9, '#9a3412')}
    ${renderCityDot(proj, 1.86, 50.95, 'Calais', -9, 13, 'end', 3.9, '#b91c1c')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: 0.79,
      lat: 52.11,
      boxX: 895,
      boxY: 88,
      boxW: 468,
      color: '#b45309',
      title: '1. Amicable Grant Resistance — Suffolk & Kent (1525)',
      sub: '4,000 Lavenham clothworkers refuse unparliamentary war tax; Henry retreats',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 1.92,
      lat: 50.85,
      boxX: 895,
      boxY: 152,
      boxW: 468,
      color: '#b91c1c',
      title: '2. Field of the Cloth of Gold Near Calais (June 1520)',
      sub: 'Lavish 18-day summit between Henry VIII & Francis I yields zero lasting peace',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 9.15,
      lat: 45.18,
      boxX: 925,
      boxY: 565,
      boxW: 440,
      color: '#1d4ed8',
      title: '3. Battle of Pavia, Northern Italy (Feb 1525)',
      sub: 'Charles V captures Francis I, then ignores Henry’s bid to partition France',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: 12.48,
      lat: 41.9,
      boxX: 925,
      boxY: 632,
      boxW: 440,
      color: '#6d28d9',
      title: '4. Sack of Rome & Pope Clement VII (May 1527)',
      sub: 'Charles V’s troops trap the Pope, blocking Henry’s annulment from Catherine',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

// ============================================================================
// MAP 2: BREAK WITH ROME, COURTS, KENT OPPOSITION & CLEVES (1529–40)
// ============================================================================
function buildMap2() {
  const mapId = 'h8m2';
  const proj = makeProjection(-2.8, 49.8, 7.6, 53.3, 2.2, [50.2, 52.8]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="34" y="88" width="318" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="48" y="110" class="leg-hdr">KEY TOPICS 2 &amp; 3 • SUPREMACY &amp; CLEVES</text>
      <rect x="48" y="122" width="17" height="11" fill="#fef08a" stroke="#92400e" stroke-width="1"/>
      <text x="72" y="131" class="leg-item">Tudor England &amp; English Pale of Calais</text>
      <rect x="48" y="142" width="17" height="11" fill="#e9d5ff" stroke="#6d28d9" stroke-width="1"/>
      <text x="72" y="151" class="leg-item">Duchy of Cleves (1539–40 Alliance)</text>
      <circle cx="56" cy="171" r="5" fill="#b91c1c" stroke="#ffffff" stroke-width="1.4"/>
      <text x="72" y="175" class="leg-item">Royal Palaces, Parliament &amp; State Trials</text>
      <line x1="48" y1="197" x2="82" y2="197" stroke="#6d28d9" stroke-width="3" stroke-dasharray="6,3"/>
      <text x="90" y="201" class="leg-item">Anne of Cleves Journey via Calais (Dec 1539)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/B3) • KEY TOPICS 2 & 3: CROMWELL & BREAK WITH ROME',
    title: 'Power Centres of the Break with Rome, Kentish Dissent & the Cleves Marriage',
    pillText: 'ERA 2 • 1529–1540',
    footerLeft: 'Cromwell drove Royal Supremacy from Westminster while Kentish dissenters died and Cleves undid him.',
    footerSub: 'Reference Map: Hampton Court, Westminster, Blackfriars, Tower of London, Rochester, Canterbury, Calais & Cleves.',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [-3.2, 50.1],
        [-0.5, 50.55],
        [0.98, 50.85],
        [1.52, 51.18],
        [1.95, 52.85],
        [1.8, 53.5],
        [-3.2, 53.5],
      ],
      '#fef08a',
      'none',
      0,
    ),
    // English Pale of Calais
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [1.62, 50.82],
        [2.12, 50.82],
        [2.12, 51.05],
        [1.62, 51.05],
      ],
      '#fde047',
      '#b91c1c',
      1.8,
    ),
    // Duchy of Cleves
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [5.75, 51.35],
        [6.85, 51.35],
        [6.85, 52.05],
        [5.75, 52.05],
      ],
      'rgba(216,180,254,0.72)',
      '#6d28d9',
      1.8,
      '4,2',
    ),
  ].join('\n');

  const routesSvg = [
    // Cleves -> Antwerp/Calais -> Deal/Rochester
    renderPolyLine(
      proj,
      [
        [6.14, 51.79],
        [4.4, 51.22],
        [1.86, 50.95],
        [1.38, 51.22],
        [0.5, 51.39],
      ],
      '#6d28d9',
      3.1,
      '7,4',
      `arr_purple_${mapId}`,
    ),
  ].join('\n');

  const [nsX, nsY] = proj([2.9, 52.45]);
  const [chX, chY] = proj([0.1, 50.32]);
  const [flanX, flanY] = proj([4.55, 50.62]);

  const labelsSvg = `
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">STRAIT OF DOVER</text>
    <text x="${flanX.toFixed(1)}" y="${flanY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">HABSBURG NETHERLANDS</text>
    ${renderCityDot(proj, -0.38, 51.39, 'Hampton Court', -11, 14, 'end', 4.3, '#b45309')}
    ${renderCityDot(proj, 0.52, 51.39, 'Rochester (Fisher)', 11, -9, 'start', 4.2, '#1d4ed8')}
    ${renderCityDot(proj, 1.86, 50.95, 'Calais (English Pale)', 10, 14, 'start', 4.3, '#b91c1c')}
    ${renderCityDot(proj, 4.4, 51.22, 'Antwerp', 10, 4, 'start', 3.8, '#475569')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: -0.24,
      lat: 51.49,
      boxX: 34,
      boxY: 252,
      boxW: 432,
      color: '#b91c1c',
      title: '1. Westminster & Blackfriars (1529–34)',
      sub: '1529 Legatine Court fails; Reformation Parliament passes 1534 Supremacy',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 0.04,
      lat: 51.52,
      boxX: 34,
      boxY: 590,
      boxW: 440,
      color: '#0f172a',
      title: '2. Tower of London & Tower Hill (1534–40)',
      sub: 'Oath & Treason executions: Fisher, More (1535), Anne Boleyn (1536), Cromwell (1540)',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: 1.12,
      lat: 51.27,
      boxX: 500,
      boxY: 645,
      boxW: 435,
      color: '#1d4ed8',
      title: '3. Canterbury — Cranmer & Nun of Kent (1533–34)',
      sub: 'Archbishop Cranmer grants annulment; Elizabeth Barton prophesies against Henry',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: 6.14,
      lat: 51.79,
      boxX: 895,
      boxY: 92,
      boxW: 468,
      color: '#6d28d9',
      title: '4. Duchy of Cleves Marriage Treaty (1539–40)',
      sub: 'Cromwell seeks anti-Habsburg ally; Henry’s humiliation at Rochester aids Norfolk',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

// ============================================================================
// MAP 3: DISSOLUTION OF MONASTERIES & PILGRIMAGE OF GRACE (1535–40)
// ============================================================================
function buildMap3() {
  const mapId = 'h8m3';
  const proj = makeProjection(-5.6, 50.1, 2.6, 55.7, -1.3, [51, 54.5]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="34" y="88" width="318" height="148" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="48" y="110" class="leg-hdr">KEY TOPIC 3 • MONASTERIES &amp; 1536 RISING</text>
      <rect x="48" y="122" width="18" height="12" fill="rgba(220,38,38,0.24)" stroke="#b91c1c" stroke-width="1.5" stroke-dasharray="3,2"/>
      <text x="74" y="132" class="leg-item">Pilgrimage of Grace Core Zone (Oct–Dec 1536)</text>
      <rect x="52" y="145" width="9" height="9" rx="1.5" fill="#7e22ce" stroke="#ffffff" stroke-width="1.4"/>
      <text x="74" y="153" class="leg-item">Major Dissolved Monastery (1536–39)</text>
      <line x1="48" y1="173" x2="82" y2="173" stroke="#b91c1c" stroke-width="3"/>
      <text x="90" y="177" class="leg-item">Aske’s Yorkshire &amp; Lincs Pilgrim Marches</text>
      <line x1="48" y1="196" x2="82" y2="196" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="6,3"/>
      <text x="90" y="200" class="leg-item">Duke of Norfolk Royal Advance to Doncaster</text>
      <circle cx="56" cy="218" r="4.5" fill="#0f172a" stroke="#ffffff" stroke-width="1.3"/>
      <text x="74" y="222" class="leg-item">Key Rebel Muster / Parley Town</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'EDEXCEL GCSE HISTORY (1HI0/B3) • KEY TOPIC 3: DISSOLUTIONS & PILGRIMAGE OF GRACE',
    title: 'Dissolved Monasteries & the 1536 Lincolnshire and Yorkshire Uprisings',
    pillText: 'ERA 3 • 1535–1540',
    footerLeft: '30,000 northern Pilgrims marched for monasteries and faith until Norfolk’s December 1536 truce split them.',
    footerSub: 'Reference Map: Fountains, Rievaulx, Glastonbury, Reading & Colchester Abbeys + Louth, Lincoln, York, Pontefract & Doncaster.',
    legendHtml,
  });

  const zonesSvg = [
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [-5.8, 50.0],
        [1.9, 50.0],
        [1.9, 55.75],
        [-2.0, 55.75],
        [-3.25, 55.0],
        [-5.8, 50.0],
      ],
      '#fefce8',
      'none',
      0,
    ),
    // Northern Pilgrimage zone (Cumberland/Westmorland/Yorkshire/Lincolnshire)
    renderLandClippedZone(
      proj,
      base.landClipId,
      [
        [-3.4, 52.88],
        [0.42, 52.88],
        [-0.1, 54.95],
        [-3.4, 54.95],
      ],
      'rgba(220,38,38,0.22)',
      '#b91c1c',
      1.9,
      '5,3',
    ),
  ].join('\n');

  const routesSvg = [
    // Louth -> Lincoln
    renderPolyLine(
      proj,
      [
        [0.0, 53.37],
        [-0.54, 53.23],
      ],
      '#b45309',
      3.1,
      '',
      `arr_amber_${mapId}`,
    ),
    // York -> Pontefract -> Doncaster
    renderPolyLine(
      proj,
      [
        [-0.45, 53.84],
        [-1.08, 53.96],
        [-1.31, 53.69],
        [-1.13, 53.52],
      ],
      '#b91c1c',
      3.3,
      '',
      `arr_red_${mapId}`,
    ),
    // Duke of Norfolk London -> Doncaster
    renderPolyLine(
      proj,
      [
        [-0.13, 51.51],
        [-0.25, 52.55],
        [-1.13, 53.45],
      ],
      '#1d4ed8',
      3.0,
      '6,4',
      `arr_blue_${mapId}`,
    ),
  ].join('\n');

  const [scotX, scotY] = proj([-3.5, 55.4]);
  const [walX, walY] = proj([-3.95, 52.3]);
  const [nsX, nsY] = proj([1.25, 54.35]);

  const labelsSvg = `
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" class="sea-lbl" data-check-box="1">NORTH SEA</text>
    <text x="${scotX.toFixed(1)}" y="${scotY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">SCOTLAND</text>
    <text x="${walX.toFixed(1)}" y="${walY.toFixed(1)}" text-anchor="middle" class="pol-lbl" data-check-box="1">WALES</text>
    ${renderAbbeyMarker(proj, -1.12, 54.26, 'Rievaulx Abbey', 10, -6, 'start')}
    ${renderAbbeyMarker(proj, -1.58, 54.11, 'Fountains Abbey', -12, -5, 'end')}
    ${renderAbbeyMarker(proj, -2.71, 51.15, 'Glastonbury Abbey', 16, 4, 'start')}
    ${renderAbbeyMarker(proj, -0.97, 51.46, 'Reading Abbey', -11, 4, 'end')}
    ${renderAbbeyMarker(proj, 0.9, 51.89, 'Colchester Abbey', 11, 4, 'start')}
    ${renderCityDot(proj, -1.08, 53.96, 'York', 16, 5, 'start', 4.4, '#b91c1c')}
    ${renderCityDot(proj, -1.31, 53.69, 'Pontefract', -12, 4, 'end', 4.3, '#b91c1c')}
    ${renderCityDot(proj, -1.13, 53.52, 'Doncaster', -16, 13, 'end', 4.2, '#1d4ed8')}
    ${renderCityDot(proj, 0.0, 53.37, 'Louth', 16, 4, 'start', 4.0, '#b45309')}
    ${renderCityDot(proj, -0.54, 53.23, 'Lincoln', -11, 13, 'end', 4.0, '#b45309')}
    ${renderCityDot(proj, -0.13, 51.51, 'London (Westminster)', 11, 13, 'start', 4.6, '#0f172a')}
  `;

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1,
      lon: -1.08,
      lat: 53.96,
      boxX: 905,
      boxY: 165,
      boxW: 458,
      color: '#b91c1c',
      title: '1. Yorkshire Pilgrimage & Aske at York (Oct 1536)',
      sub: 'Robert Aske leads 30,000+ wearing Five Wounds badges & restores monks',
    }),
    renderPinAndCallout(proj, {
      num: 2,
      lon: 0.0,
      lat: 53.37,
      boxX: 905,
      boxY: 315,
      boxW: 458,
      color: '#b45309',
      title: '2. Lincolnshire Rising: Louth to Lincoln (Oct 1536)',
      sub: '10,000 rise over 1536 dissolutions & subsidies before gentry disperse',
    }),
    renderPinAndCallout(proj, {
      num: 3,
      lon: -1.13,
      lat: 53.52,
      boxX: 905,
      boxY: 450,
      boxW: 458,
      color: '#1d4ed8',
      title: '3. Pontefract Articles & Doncaster Truce (Dec 1536)',
      sub: 'Outnumbered 5:1, Duke of Norfolk stalls Aske with pardon & Parliament pledge',
    }),
    renderPinAndCallout(proj, {
      num: 4,
      lon: -2.71,
      lat: 51.15,
      boxX: 34,
      boxY: 642,
      boxW: 472,
      color: '#6d28d9',
      title: '4. Final Suppression of Greater Abbeys (1539–40)',
      sub: 'Abbots of Glastonbury, Reading & Colchester executed; 800+ houses dissolved',
    }),
  ].join('\n');

  return `${base.openSvg}\n${zonesSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

async function main() {
  const specs = [
    {
      file: 'h8_atlas_era_1_wolsey_europe_1509_29.svg',
      build: buildMap1,
    },
    {
      file: 'h8_atlas_era_2_break_with_rome_1529_36.svg',
      build: buildMap2,
    },
    {
      file: 'h8_atlas_era_3_monasteries_pilgrimage_1536_40.svg',
      build: buildMap3,
    },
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
