/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * KS3 Local History Detective Toolkit (`ks3_local_history_detective`)
 *
 * Compiles 1 1400x840 Four-Nations Exemplars & Archive Map SVG using Natural Earth 1:10m
 * seamless land vectors (world-atlas/countries-10m.json — complete UK, Ireland & NW Europe
 * continental fills, zero dropped islands or neighbours).
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'ks3_local_history_detective', 'maps');
const RENDERS_DIR = path.join(ROOT, 'temp_backups', 'gis_renders_ks3_local_history_detective');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const countriesTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-10m.json'), 'utf8'),
);

const ALL_NEIGHBOURS = new Set([
  'United Kingdom',
  'Ireland',
  'Isle of Man',
  'Jersey',
  'Guernsey',
  'France',
  'Belgium',
  'Netherlands',
  'Germany',
  'Denmark',
  'Norway',
  'Faroe Islands',
  'Iceland',
]);

const featAll = rewindForD3(
  topojson.feature(
    countriesTopo10m,
    {
      type: 'GeometryCollection',
      geometries: countriesTopo10m.objects.countries.geometries.filter(
        (g) => g.properties && ALL_NEIGHBOURS.has(g.properties.name),
      ),
    },
  ),
);

const ukFeats = rewindForD3(
  topojson.feature(
    countriesTopo10m,
    {
      type: 'GeometryCollection',
      geometries: countriesTopo10m.objects.countries.geometries.filter(
        (g) => g.properties && g.properties.name === 'United Kingdom',
      ),
    },
  ),
);

const ieFeats = rewindForD3(
  topojson.feature(
    countriesTopo10m,
    {
      type: 'GeometryCollection',
      geometries: countriesTopo10m.objects.countries.geometries.filter(
        (g) => g.properties && g.properties.name === 'Ireland',
      ),
    },
  ),
);

const W = 1400;
const H = 840;
const MAP_TOP = 72;
const FOOTER_H = 74;
const MAP_BOT = H - FOOTER_H;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const focusBox = {
  type: 'Feature',
  geometry: {
    type: 'MultiPoint',
    coordinates: [
      [-10.8, 58.9],
      [2.6, 58.9],
      [-10.8, 49.7],
      [2.6, 49.7],
    ],
  },
};

const proj = d3Geo
  .geoConicConformal()
  .parallels([51, 57])
  .rotate([3.2, 0])
  .fitExtent(
    [
      [150, MAP_TOP + 12],
      [W - 150, MAP_BOT - 12],
    ],
    focusBox,
  );

const pathGen = d3Geo.geoPath(proj);
const graticule = d3Geo.geoGraticule().step([2, 2])();

// Verified coordinates (lon, lat) for the 5 UK regional exemplars + Edinburgh contrast pin
const EXEMPLARS = [
  {
    id: 'e2_dundee',
    num: '2',
    name: 'Dundee',
    sub: 'Lochee & Scouringburn (Scotland)',
    method: 'Census & School Logbooks',
    lon: -2.9707,
    lat: 56.4620,
    color: '#0f766e',
    boxX: 998,
    boxY: 165,
    boxW: 356,
    side: 'right',
  },
  {
    id: 'e5b_edinburgh',
    num: '5B',
    name: 'Edinburgh',
    sub: 'Melville Monument (Contrast)',
    method: 'Retain & Explain Debate',
    lon: -3.1933,
    lat: 55.9542,
    color: '#6d28d9',
    boxX: 998,
    boxY: 300,
    boxW: 356,
    side: 'right',
    dashed: true,
  },
  {
    id: 'e3_belfast',
    num: '3',
    name: 'Belfast',
    sub: 'Harland & Wolff · 1941 Blitz (N. Ireland)',
    method: 'War Memorials & Blitz',
    lon: -5.9301,
    lat: 54.5973,
    color: '#b45309',
    boxX: 46,
    boxY: 266,
    boxW: 364,
    side: 'left',
  },
  {
    id: 'e4_cardiff',
    num: '4',
    name: 'Cardiff (Butetown)',
    sub: 'Tiger Bay & Loudoun Square (Wales)',
    method: 'Critical Oral History',
    lon: -3.1700,
    lat: 51.4644,
    color: '#9f1239',
    boxX: 46,
    boxY: 500,
    boxW: 364,
    side: 'left',
  },
  {
    id: 'e1_mk',
    num: '1',
    name: 'Milton Keynes & Wolverton',
    sub: 'Bradwell Abbey (Buckinghamshire)',
    method: 'Map Regression (1086–1967)',
    lon: -0.7594,
    lat: 52.0406,
    color: '#1d4ed8',
    boxX: 998,
    boxY: 458,
    boxW: 356,
    side: 'right',
  },
  {
    id: 'e5_bristol',
    num: '5A',
    name: 'Bristol',
    sub: 'Colston Plinth & M Shed (SW England)',
    method: 'Contested Public Memory',
    lon: -2.5966,
    lat: 51.4494,
    color: '#6d28d9',
    boxX: 998,
    boxY: 595,
    boxW: 356,
    side: 'right',
  },
];

// Gentle leader lines & pin markers
const leadersSvg = EXEMPLARS.map((ex) => {
  const [px, py] = proj([ex.lon, ex.lat]);
  const anchorX = ex.side === 'right' ? ex.boxX : ex.boxX + ex.boxW;
  const anchorY = ex.boxY + 37;
  const midX = ex.side === 'right' ? px + (anchorX - px) * 0.45 : px - (px - anchorX) * 0.45;
  return `
    <polyline points="${px.toFixed(1)},${py.toFixed(1)} ${midX.toFixed(1)},${anchorY.toFixed(1)} ${anchorX.toFixed(1)},${anchorY.toFixed(1)}"
      fill="none" stroke="${ex.color}" stroke-width="2.2" ${ex.dashed ? 'stroke-dasharray="6,4"' : ''} opacity="0.92" />
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12" fill="${ex.color}" stroke="#ffffff" stroke-width="2.6" />
    <text x="${px.toFixed(1)}" y="${(py + 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="10.5" font-weight="800">${esc(ex.num)}</text>
  `;
}).join('\n');

const cardsSvg = EXEMPLARS.map((ex) => {
  return `
    <g>
      <rect x="${ex.boxX}" y="${ex.boxY}" width="${ex.boxW}" height="74" rx="8" fill="#ffffff" stroke="${ex.color}" stroke-width="2.2" />
      <rect x="${ex.boxX}" y="${ex.boxY}" width="8" height="74" rx="4" fill="${ex.color}" />
      <text x="${ex.boxX + 20}" y="${ex.boxY + 24}" fill="#0f172a" font-family="Inter, Arial, sans-serif" font-size="15" font-weight="800">${esc(ex.num)}. ${esc(ex.name)}</text>
      <text x="${ex.boxX + 20}" y="${ex.boxY + 44}" fill="#334155" font-family="Inter, Arial, sans-serif" font-size="12.2" font-weight="600">${esc(ex.sub)}</text>
      <text x="${ex.boxX + 20}" y="${ex.boxY + 62}" fill="${ex.color}" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700">Toolkit Focus: ${esc(ex.method)}</text>
    </g>
  `;
}).join('\n');

// Geographic sea labels placed well away from land & pins
const [nsX, nsY] = proj([0.9, 54.6]);
const [isX, isY] = proj([-4.9, 53.55]);
const [ecX, ecY] = proj([-1.6, 50.15]);
const [aoX, aoY] = proj([-9.2, 56.2]);

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Four-Nations Map of UK Local History Detective Toolkit Exemplars">
  <defs>
    <style>
      svg g { opacity: 1 !important; }
      .lhd-title { font-family: Georgia, "Times New Roman", serif; font-weight: 700; }
      .lhd-sans { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; }
    </style>
    <clipPath id="map-clip">
      <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" />
    </clipPath>
    <linearGradient id="sea-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#dceaf4" />
      <stop offset="100%" stop-color="#c9deee" />
    </linearGradient>
  </defs>

  <!-- Background & Header Band -->
  <rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc" />
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f2440" />
  <text x="34" y="34" fill="#ffffff" font-size="24" class="lhd-title">Four-Nations Atlas: Five Regional Local History Exemplars</text>
  <text x="34" y="57" fill="#cbd5e1" font-size="13.5" class="lhd-sans" font-weight="500">Every KS3 enquiry teaches one transferable detective method through a real British or Northern Irish case study — then transfers to your own town.</text>

  <!-- Map Canvas -->
  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="url(#sea-grad)" />
  <g clip-path="url(#map-clip)">
    <!-- Graticule -->
    <path d="${cleanPath(pathGen(graticule))}" fill="none" stroke="#9ec0d9" stroke-width="0.7" stroke-dasharray="3,4" opacity="0.7" />
    <!-- Neighbouring European coastlines (full fills, never dropped) -->
    <path d="${cleanPath(pathGen(featAll))}" fill="#e6e1d5" stroke="#8b95a1" stroke-width="1.0" />
    <!-- Ireland muted neutral land -->
    <path d="${cleanPath(pathGen(ieFeats))}" fill="#ebe6da" stroke="#7c8794" stroke-width="1.2" />
    <!-- United Kingdom highlighted parchment land -->
    <path d="${cleanPath(pathGen(ukFeats))}" fill="#f4efe4" stroke="#334155" stroke-width="1.5" />

    <!-- Subtle Sea Labels -->
    <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" fill="#476e8a" font-size="13" font-style="italic" class="lhd-title" letter-spacing="1.5">NORTH SEA</text>
    <text x="${isX.toFixed(1)}" y="${isY.toFixed(1)}" text-anchor="middle" fill="#476e8a" font-size="11.5" font-style="italic" class="lhd-title" letter-spacing="1">IRISH SEA</text>
    <text x="${ecX.toFixed(1)}" y="${ecY.toFixed(1)}" text-anchor="middle" fill="#476e8a" font-size="11.5" font-style="italic" class="lhd-title" letter-spacing="1.4">ENGLISH CHANNEL</text>
    <text x="${aoX.toFixed(1)}" y="${aoY.toFixed(1)}" text-anchor="middle" fill="#476e8a" font-size="11.5" font-style="italic" class="lhd-title" letter-spacing="1.2">ATLANTIC OCEAN</text>

    <!-- Leader lines & pins -->
    ${leadersSvg}

    <!-- Callout Cards -->
    ${cardsSvg}

    <!-- Compass Rose (bottom-left of map canvas) -->
    <g transform="translate(88, 706)">
      <circle cx="0" cy="0" r="24" fill="#ffffff" fill-opacity="0.88" stroke="#475569" stroke-width="1.3" />
      <polygon points="0,-19 4,0 -4,0" fill="#0f2440" />
      <polygon points="0,19 4,0 -4,0" fill="#94a3b8" />
      <text x="0" y="-22" text-anchor="middle" fill="#0f2440" font-size="10" font-weight="800" class="lhd-sans">N</text>
    </g>

    <!-- Scale bar (approx. 100 miles / 160 km using projection delta at 54°N) -->
    ${(() => {
      const [sx1, sy1] = proj([-5.0, 50.3]);
      const [sx2] = proj([-2.53, 50.3]); // ~160 km at 50.3N
      const barW = Math.max(80, Math.abs(sx2 - sx1));
      const bx = 46;
      const by = 636;
      return `
        <g transform="translate(${bx}, ${by})">
          <rect x="-8" y="-22" width="${(barW + 16).toFixed(0)}" height="36" rx="5" fill="#ffffff" fill-opacity="0.88" stroke="#cbd5e1" stroke-width="1" />
          <line x1="0" y1="0" x2="${barW.toFixed(0)}" y2="0" stroke="#0f2440" stroke-width="3" />
          <line x1="0" y1="-5" x2="0" y2="5" stroke="#0f2440" stroke-width="2" />
          <line x1="${(barW/2).toFixed(0)}" y1="-4" x2="${(barW/2).toFixed(0)}" y2="4" stroke="#0f2440" stroke-width="1.5" />
          <line x1="${barW.toFixed(0)}" y1="-5" x2="${barW.toFixed(0)}" y2="5" stroke="#0f2440" stroke-width="2" />
          <text x="0" y="-9" fill="#0f2440" font-size="10" font-weight="700" class="lhd-sans">0</text>
          <text x="${(barW/2).toFixed(0)}" y="-9" text-anchor="middle" fill="#0f2440" font-size="10" font-weight="700" class="lhd-sans">50</text>
          <text x="${barW.toFixed(0)}" y="-9" text-anchor="end" fill="#0f2440" font-size="10" font-weight="700" class="lhd-sans">100 miles</text>
        </g>
      `;
    })()}
  </g>

  <!-- Bottom Legend / Attribution Bar -->
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#ffffff" />
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#cbd5e1" stroke-width="1.5" />
  <text x="34" y="${MAP_BOT + 28}" fill="#0f172a" font-size="13" font-weight="800" class="lhd-sans">Free 5-Minute UK Postcode Tools Paired With This Atlas:</text>
  <text x="34" y="${MAP_BOT + 50}" fill="#334155" font-size="11.2" class="lhd-sans">NLS Side-by-Side · PRONI Maps (NI) · Places of Wales Tithe Maps · FreeCEN / FreeBMD / NAI 1901–1911 · IWM Memorials · BBC WW2 People’s War · NHLE / Missing Pieces</text>
  <text x="${W - 30}" y="${MAP_BOT + 28}" text-anchor="end" fill="#64748b" font-size="10.8" class="lhd-sans">Natural Earth 1:10m (Public Domain) · HistoryStep Cartography</text>
  <text x="${W - 30}" y="${MAP_BOT + 50}" text-anchor="end" fill="#64748b" font-size="10.8" class="lhd-sans">Dashed line = Enquiry 5 contrast</text>
</svg>
`;

const svgPath = path.join(OUT_DIR, 'lhd_era_atlas_four_nations_exemplars.svg');
const pngPath = path.join(RENDERS_DIR, 'lhd_era_atlas_four_nations_exemplars.png');
fs.writeFileSync(svgPath, svg, 'utf8');
console.log('Wrote SVG:', svgPath, '(' + Math.round(fs.statSync(svgPath).size / 1024) + 'KB)');

(async () => {
  if (typeof verifyAndScreenshotSvg === 'function') {
    await verifyAndScreenshotSvg(svgPath, pngPath, W, H);
    console.log('Rendered PNG:', pngPath);
  }
})().catch((e) => { console.error(e); process.exit(1); });
