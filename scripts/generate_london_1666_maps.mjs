/**
 * scripts/generate_london_1666_maps.mjs
 *
 * Offline Cartographic Generator for `Step Into: 1666 London` (KS1 Year 2)
 *
 * Bakes 3 static 2700×1200 (1350×600 @ 2x) PNG plates offline via Puppeteer +
 * MapLibre GL JS + OpenFreeMap (`bright` style, MIT / ODbL commercial-cleared).
 * Zero third-party network pings at runtime.
 *
 * Outputs:
 *   1. public/images/step_into/london_1666/london_uk_modern.png
 *      - Clean KS1-friendly UK overview highlighting London in south-east England (no wartime crossing lines)
 *   2. public/images/step_into/london_1666/london_1666_modern_base.png
 *      - Daylight modern Square Mile map (pixel-locked with Plate 3)
 *   3. public/images/step_into/london_1666/london_1666_parchment_locator.png
 *      - Warm storybook parchment 1666 City of London map with blue River Thames, soft burn-area wash,
 *        East Wind compass arrow, and zero dark blackout styling
 */

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'images', 'step_into', 'london_1666');
const OUT_UK = path.join(OUT_DIR, 'london_uk_modern.png');
const OUT_MODERN = path.join(OUT_DIR, 'london_1666_modern_base.png');
const OUT_PARCHMENT = path.join(OUT_DIR, 'london_1666_parchment_locator.png');
const OUT_META = path.join(OUT_DIR, 'map_coords.json');

const WIDTH = 1350;
const HEIGHT = 600;

// Shared pixel-locked camera for Plate 2 (Modern Square Mile) & Plate 3 (Warm 1666 Parchment Map)
// Centered tightly across Pudding Lane -> Old London Bridge -> St Paul's -> Pye Corner / Smithfield
const LONDON_CENTER = [-0.0942, 51.5122];
const LONDON_ZOOM = 13.8;

// Plate 1 camera: friendly UK & English Channel overview
const UK_CENTER = [-1.6, 53.35];
const UK_ZOOM = 4.7;

const SITES = [
  { order: 1, name: 'Pudding Lane', lon: -0.0859, lat: 51.5101 },
  { order: 2, name: 'London Bridge', lon: -0.0877, lat: 51.5067 }, // river/south end of bridge for crisp visual separation from Stop 1
  { order: 3, name: "St Paul's", lon: -0.0984, lat: 51.5138 },
  { order: 4, name: 'Safe Streets', lon: -0.1021, lat: 51.5174 }, // Pye Corner / Smithfield where the fire stopped
];

// Approximate historic 1666 City of London burn footprint (lon/lat polygon)
const BURN_ZONE_LONLAT = [
  [-0.0806, 51.5094], // Near Tower of London / Water Lane
  [-0.0816, 51.5117], // East edge near Mincing Lane
  [-0.0842, 51.5132], // Fenchurch St edge
  [-0.0890, 51.5143], // Cornhill / Threadneedle
  [-0.0938, 51.5175], // Cripplegate / London Wall
  [-0.0992, 51.5178], // Aldersgate
  [-0.1026, 51.5179], // Pye Corner / Smithfield
  [-0.1066, 51.5150], // Holborn / Fetter Lane
  [-0.1095, 51.5121], // Temple / Fleet Street edge
  [-0.1068, 51.5105], // Blackfriars riverfront
  [-0.0988, 51.5101], // Queenhithe riverfront
  [-0.0910, 51.5088], // Billingsgate / Old Swan
  [-0.0858, 51.5085], // Pudding Lane / Thames wharf
];

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function makeModernUkStyle(base) {
  const s = structuredClone(base);
  const hideIds = new Set([
    'poi_r20', 'poi_r7', 'poi_r1', 'poi_transit',
    'highway-name-path', 'highway-name-minor', 'highway-name-major',
    'highway-shield-non-us', 'highway-shield-us-interstate', 'road_shield_us',
    'road_oneway', 'road_oneway_opposite', 'airport',
    'label_other', 'label_village', 'label_town',
    'building', 'building-top', 'ferry',
  ]);
  for (const layer of s.layers) {
    if (hideIds.has(layer.id)) {
      layer.layout = { ...(layer.layout || {}), visibility: 'none' };
    }
    if (layer.id === 'label_city_capital') {
      layer.filter = ['all', ...(layer.filter ? [layer.filter] : []), ['!=', ['get', 'name'], 'London'], ['!=', ['get', 'name:en'], 'London']];
      layer.paint = { ...(layer.paint || {}), 'text-opacity': 0.85 };
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field']) {
      layer.layout = { ...layer.layout, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']] };
    }
  }
  return s;
}

function makeModernCityStyle(base) {
  const s = structuredClone(base);
  const hidePrefixes = ['poi_r', 'road_oneway', 'highway-shield', 'road_shield', 'airport', 'water_name_point', 'waterway_line_label'];
  const hideIds = new Set(['poi_transit', 'highway-name-path', 'label_other', 'label_city_capital', 'label_city']);
  for (const layer of s.layers) {
    if (hideIds.has(layer.id) || hidePrefixes.some((p) => layer.id.startsWith(p))) {
      layer.layout = { ...(layer.layout || {}), visibility: 'none' };
    }
    if (layer.id === 'water' || layer.id === 'water-intermittent') {
      layer.paint = { ...(layer.paint || {}), 'fill-color': '#7ab8df' };
    }
    if (layer.id === 'highway-name-minor') {
      layer.paint = { ...(layer.paint || {}), 'text-opacity': 0.52 };
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field'] && !layer.id.startsWith('highway-')) {
      layer.layout = { ...layer.layout, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']] };
    }
  }
  return s;
}

function makeParchment1666Style(base) {
  const s = structuredClone(base);
  const hidePrefixes = [
    'poi_', 'highway-name-', 'highway-shield-', 'road_shield_',
    'road_oneway', 'airport', 'label_', 'water_name_', 'waterway_line_label',
    'cablecar', 'ferry', 'railway',
  ];

  const outLayers = [];
  for (const layer of s.layers) {
    if (hidePrefixes.some((p) => layer.id.startsWith(p)) || layer.id.includes('railway')) {
      continue;
    }

    const id = layer.id;
    const type = layer.type;
    const paint = { ...(layer.paint || {}) };

    if (id === 'background') {
      paint['background-color'] = '#f4ead5';
    } else if (type === 'fill') {
      if (id === 'water' || id === 'water-intermittent') {
        paint['fill-color'] = '#6eb0d6';
        paint['fill-outline-color'] = '#4b8db4';
      } else if (id === 'park' || id.startsWith('landcover-wood') || id.startsWith('landcover-grass')) {
        paint['fill-color'] = '#d6e3be';
        if (id === 'park') paint['fill-outline-color'] = '#b4c995';
      } else if (id === 'building' || id === 'building-top') {
        paint['fill-color'] = id === 'building-top' ? '#e7d7b8' : '#dcc9a6';
        if (paint['fill-outline-color']) paint['fill-outline-color'] = '#cab38b';
      } else if (id.startsWith('landuse-')) {
        paint['fill-color'] = '#ede0c6';
      } else {
        paint['fill-color'] = '#efe3c9';
      }
    } else if (type === 'line') {
      if (id.startsWith('waterway-')) {
        paint['line-color'] = '#6eb0d6';
        paint['line-opacity'] = 0.7;
      } else if (id.includes('casing')) {
        paint['line-color'] = '#dcc8a4';
        paint['line-opacity'] = 0.4;
      } else if (id.includes('motorway') || id.includes('trunk') || id.includes('primary')) {
        paint['line-color'] = '#c9b28a';
        paint['line-opacity'] = 0.72;
      } else if (id.includes('secondary') || id.includes('tertiary')) {
        paint['line-color'] = '#d5c19c';
        paint['line-opacity'] = 0.56;
      } else if (id.startsWith('boundary')) {
        paint['line-color'] = '#b59d74';
        paint['line-opacity'] = 0.35;
      } else {
        paint['line-color'] = '#dfd0b4';
        paint['line-opacity'] = 0.48;
      }
    }

    outLayers.push({ ...layer, paint });

    if (id === 'water') {
      outLayers.push({
        id: 'parchment-thames-bank',
        type: 'line',
        source: layer.source,
        'source-layer': 'water',
        paint: {
          'line-color': '#4982a6',
          'line-width': 1.6,
          'line-opacity': 0.78,
        },
      });
    }
  }

  s.layers = outLayers;
  return s;
}

function mapPageHtml() {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" />
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #f4ead5; }
    #map { position: absolute; inset: 0; width: ${WIDTH}px; height: ${HEIGHT}px; }
    #overlay { position: absolute; inset: 0; width: ${WIDTH}px; height: ${HEIGHT}px; pointer-events: none; z-index: 10; }
    text { font-family: 'Lexend', 'Trebuchet MS', 'Segoe UI', sans-serif; }
  </style>
</head>
<body>
  <div id="map"></div>
  <svg id="overlay" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"></svg>
</body>
</html>`;
}

async function waitForMapIdle(page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const m = window.__map;
        if (!m) return resolve();
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          setTimeout(resolve, 700);
        };
        m.once('idle', finish);
        setTimeout(finish, 18000);
      }),
  );
}

function svgChrome({ scalePx, scaleLabel }) {
  return `
    <g transform="translate(24, ${HEIGHT - 40})">
      <rect x="-8" y="-14" width="${Math.round(scalePx) + 20}" height="32" rx="8" fill="rgba(253,248,238,0.94)" stroke="rgba(124,45,18,0.3)" stroke-width="1.2"/>
      <line x1="2" y1="6" x2="${(2 + scalePx).toFixed(1)}" y2="6" stroke="#7c2d12" stroke-width="2.4"/>
      <line x1="2" y1="1" x2="2" y2="11" stroke="#7c2d12" stroke-width="2"/>
      <line x1="${(2 + scalePx).toFixed(1)}" y1="1" x2="${(2 + scalePx).toFixed(1)}" y2="11" stroke="#7c2d12" stroke-width="2"/>
      <text x="${(2 + scalePx / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="#7c2d12" font-size="11.5" font-weight="800">${scaleLabel}</text>
    </g>

    <g transform="translate(${WIDTH - 38}, 38)">
      <circle cx="0" cy="0" r="20" fill="rgba(253,248,238,0.95)" stroke="rgba(124,45,18,0.35)" stroke-width="1.5"/>
      <polygon points="0,-13 5,3 0,0 -5,3" fill="#c2410c"/>
      <text x="0" y="14" text-anchor="middle" fill="#7c2d12" font-size="10" font-weight="800">N</text>
    </g>

    <g transform="translate(${WIDTH - 10}, ${HEIGHT - 10})">
      <rect x="-252" y="-17" width="252" height="19" rx="4" fill="rgba(253,248,238,0.92)"/>
      <text x="-8" y="-4" text-anchor="end" fill="rgba(120,53,15,0.72)" font-size="10" font-weight="600">© OpenMapTiles © OpenStreetMap contributors</text>
    </g>
  `;
}

async function renderPlate(browser, { style, center, zoom, outPath, buildOverlay }) {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 2 });
  await page.setContent(mapPageHtml(), { waitUntil: 'load' });

  await page.evaluate(
    async ({ st, ctr, zm }) => {
      const m = new window.maplibregl.Map({
        container: 'map',
        style: st,
        center: ctr,
        zoom: zm,
        preserveDrawingBuffer: true,
        fadeDuration: 0,
        attributionControl: false,
      });
      window.__map = m;
      await new Promise((res) => m.once('load', res));
    },
    { st: style, ctr: center, zm: zoom },
  );

  await waitForMapIdle(page);

  const projData = await page.evaluate(
    ({ sitesList, burnPoly }) => {
      const m = window.__map;
      const p = (lon, lat) => {
        const pt = m.project([lon, lat]);
        return { x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(2)) };
      };
      const sites = sitesList.map((s) => {
        const pt = p(s.lon, s.lat);
        return {
          ...s,
          x: pt.x,
          y: pt.y,
          pctX: Number(((pt.x / 1350) * 100).toFixed(2)),
          pctY: Number(((pt.y / 600) * 100).toFixed(2)),
        };
      });
      const burnPts = burnPoly.map(([lon, lat]) => {
        const pt = p(lon, lat);
        return `${pt.x},${pt.y}`;
      }).join(' ');

      const london = p(-0.100, 51.515);
      const channelLbl = p(-0.4, 50.0);
      const s500a = p(-0.098, 51.505);
      const s500b = p(-0.098 + 0.5 / (111.32 * Math.cos((51.505 * Math.PI) / 180)), 51.505);
      const s200a = p(-3.0, 51.5);
      const s200b = p(-3.0 + 200 / (111.32 * Math.cos((51.5 * Math.PI) / 180)), 51.5);

      const lblCity = p(-0.0924, 51.5150);
      const lblThames = p(-0.0992, 51.5082);
      const lblSouth = p(-0.0942, 51.5044);
      const lblEastWind = p(-0.0725, 51.5122);

      // Smooth curved route waypoints from real City of London geography
      const legLonLats = {
        '1-2': [
          [-0.0859, 51.5101],
          [-0.0868, 51.5085],
          [-0.0877, 51.5067],
        ],
        '2-3': [
          [-0.0877, 51.5067],
          [-0.0915, 51.5092],
          [-0.0954, 51.5116],
          [-0.0984, 51.5138],
        ],
        '3-4': [
          [-0.0984, 51.5138],
          [-0.1008, 51.5154],
          [-0.1021, 51.5174],
        ],
      };
      const routePct = {};
      for (const [k, pts] of Object.entries(legLonLats)) {
        routePct[k] = pts.map(([lon, lat]) => {
          const pt = p(lon, lat);
          return [Number(((pt.x / 1350) * 100).toFixed(2)), Number(((pt.y / 600) * 100).toFixed(2))];
        });
      }

      return {
        sites,
        burnPts,
        london,
        londonPct: {
          x: Number(((london.x / 1350) * 100).toFixed(2)),
          y: Number(((london.y / 600) * 100).toFixed(2)),
        },
        channelLbl,
        scale500mPx: Math.abs(s500b.x - s500a.x),
        scale200KmPx: Math.abs(s200b.x - s200a.x),
        lblCity,
        lblThames,
        lblSouth,
        lblEastWind,
        routePct,
      };
    },
    { sitesList: SITES, burnPoly: BURN_ZONE_LONLAT },
  );

  const svgInner = buildOverlay(projData);
  await page.evaluate((inner) => {
    document.getElementById('overlay').innerHTML = inner;
  }, svgInner);

  await new Promise((r) => setTimeout(r, 150));
  await page.screenshot({ path: outPath, type: 'png' });
  await page.close();
  return projData;
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log('Fetching OpenFreeMap bright style JSON...');
  const styleRes = await fetch('https://tiles.openfreemap.org/styles/bright');
  if (!styleRes.ok) throw new Error(`Style fetch failed: HTTP ${styleRes.status}`);
  const baseStyle = await styleRes.json();

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: [
      '--no-sandbox',
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });

  try {
    console.log('Rendering Plate 1: KS1 UK Overview...');
    const ukData = await renderPlate(browser, {
      style: makeModernUkStyle(baseStyle),
      center: UK_CENTER,
      zoom: UK_ZOOM,
      outPath: OUT_UK,
      buildOverlay: (d) => `
        <defs>
          <filter id="ukShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(124,45,18,0.35)"/>
          </filter>
        </defs>
        <text x="${d.channelLbl.x}" y="${d.channelLbl.y}" text-anchor="middle" fill="#1e5f8a" font-size="13" font-weight="800" letter-spacing="1.2" style="paint-order:stroke;stroke:rgba(255,255,255,0.85);stroke-width:4px;">ENGLISH CHANNEL</text>
        <circle cx="${d.london.x}" cy="${d.london.y}" r="18" fill="rgba(217,119,6,0.28)" stroke="#c2410c" stroke-width="2.6"/>
        <circle cx="${d.london.x}" cy="${d.london.y}" r="7" fill="#c2410c" stroke="#ffffff" stroke-width="2.2"/>
        <g transform="translate(${d.london.x + 24}, ${d.london.y - 14})" filter="url(#ukShadow)">
          <rect x="0" y="0" width="110" height="28" rx="14" fill="#c2410c" stroke="#fef3c7" stroke-width="2"/>
          <text x="55" y="19" text-anchor="middle" fill="#fefce8" font-size="13" font-weight="800" letter-spacing="0.9">LONDON</text>
        </g>
        ${svgChrome({ scalePx: d.scale200KmPx, scaleLabel: '200 km' })}
      `,
    });
    console.log('✓ london_uk_modern.png', 'regionAnchor=', ukData.londonPct);

    console.log('Rendering Plate 2: Daylight Modern Square Mile...');
    await renderPlate(browser, {
      style: makeModernCityStyle(baseStyle),
      center: LONDON_CENTER,
      zoom: LONDON_ZOOM,
      outPath: OUT_MODERN,
      buildOverlay: (d) => svgChrome({ scalePx: d.scale500mPx, scaleLabel: '500 m' }),
    });
    console.log('✓ london_1666_modern_base.png');

    console.log('Rendering Plate 3: Warm Parchment 1666 London...');
    const pData = await renderPlate(browser, {
      style: makeParchment1666Style(baseStyle),
      center: LONDON_CENTER,
      zoom: LONDON_ZOOM,
      outPath: OUT_PARCHMENT,
      buildOverlay: (d) => `
        <style>
          .halo { paint-order: stroke; stroke: #f4ead5; stroke-width: 5px; stroke-linejoin: round; }
          .riverHalo { paint-order: stroke; stroke: #6eb0d6; stroke-width: 4px; stroke-linejoin: round; }
        </style>
        <!-- Soft translucent 1666 burn area footprint -->
        <polygon points="${d.burnPts}" fill="rgba(217, 119, 6, 0.16)" stroke="#c2410c" stroke-width="2.2" stroke-dasharray="9 6" stroke-linejoin="round"/>

        <!-- Friendly storybook East Wind arrow -->
        <g transform="translate(${d.lblEastWind.x - 42}, ${d.lblEastWind.y - 16})">
          <rect x="0" y="0" width="142" height="38" rx="19" fill="rgba(254,243,199,0.94)" stroke="#d97706" stroke-width="1.6"/>
          <path d="M 122 19 L 94 19 M 101 13 L 93 19 L 101 25" fill="none" stroke="#b45309" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="50" y="24" text-anchor="middle" fill="#92400e" font-size="12.5" font-weight="800">East Wind</text>
        </g>

        <!-- Curated storybook labels -->
        <text x="${d.lblCity.x}" y="${d.lblCity.y}" text-anchor="middle" fill="#9a3412" font-size="13" font-weight="800" letter-spacing="1.6" class="halo">1666 FIRE AREA</text>
        <text x="${d.lblThames.x}" y="${d.lblThames.y}" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="800" letter-spacing="1.8" class="riverHalo">RIVER THAMES</text>
        <text x="${d.lblSouth.x}" y="${d.lblSouth.y}" text-anchor="middle" fill="#78350f" font-size="12" font-weight="800" letter-spacing="1.4" opacity="0.85" class="halo">SOUTH BANK</text>

        <!-- Soft legend pill -->
        <g transform="translate(24, 24)">
          <rect x="0" y="0" width="214" height="32" rx="16" fill="rgba(253,248,238,0.95)" stroke="rgba(180,83,9,0.38)" stroke-width="1.3"/>
          <rect x="13" y="9" width="20" height="14" rx="4" fill="rgba(217,119,6,0.22)" stroke="#c2410c" stroke-width="1.5" stroke-dasharray="4 2"/>
          <text x="41" y="21" fill="#7c2d12" font-size="12" font-weight="800">Where the 1666 fire spread</text>
        </g>

        ${svgChrome({ scalePx: d.scale500mPx, scaleLabel: '500 m' })}
      `,
    });
    console.log('✓ london_1666_parchment_locator.png');

    const meta = {
      regionAnchor: ukData.londonPct,
      sites: pData.sites.map(({ order, name, lon, lat, pctX, pctY }) => ({ order, name, lon, lat, pctX, pctY })),
      routePaths: pData.routePct,
    };
    fs.writeFileSync(OUT_META, JSON.stringify(meta, null, 2) + '\n', 'utf8');
    console.log('📝 Saved map coordinates:', JSON.stringify(meta, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
