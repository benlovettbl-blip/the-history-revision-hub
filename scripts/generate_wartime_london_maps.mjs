/**
 * Offline Cartographic Generator for Step Into: Wartime London (v2.1)
 *
 * Bakes 3 static 2700×1200 (1350×600 @ 2x) PNG plates offline via Puppeteer +
 * MapLibre GL JS + OpenFreeMap (`bright` style, MIT / ODbL commercial-cleared).
 * Zero third-party network pings at runtime.
 *
 * Outputs:
 *   1. public/images/step_into/wartime_london/london_uk_modern.png
 *      - Modern UK, English Channel & Northern France overview (Big-Picture Opener B1)
 *   2. public/images/step_into/wartime_london/london_modern_base.png
 *      - Real modern-day Central/East London (exact shared camera with Plate 3)
 *   3. public/images/step_into/wartime_london/london_thames_locator.png
 *      - Pixel-locked 1940 Blackout Wartime London (exact same camera & geometry)
 */

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'images', 'step_into', 'wartime_london');
const OUT_UK = path.join(OUT_DIR, 'london_uk_modern.png');
const OUT_MODERN = path.join(OUT_DIR, 'london_modern_base.png');
const OUT_WARTIME = path.join(OUT_DIR, 'london_thames_locator.png');

const WIDTH = 1350;
const HEIGHT = 600;

// Shared pixel-locked camera for Plate 2 (Modern London) & Plate 3 (1940 Blackout London)
const LONDON_CENTER = [-0.100, 51.519];
const LONDON_ZOOM = 11.78;

// Plate 1 camera: full UK + English Channel + Northern France
const UK_CENTER = [-1.45, 53.35];
const UK_ZOOM = 4.65;

const SITES = [
  { order: 1, name: 'Liverpool St', lon: -0.0823, lat: 51.5178 },
  { order: 2, name: 'Tower Bridge', lon: -0.0754, lat: 51.5055 },
  { order: 3, name: 'Swiss Cottage', lon: -0.1740, lat: 51.5430 },
  { order: 4, name: "St Paul's", lon: -0.0984, lat: 51.5138 },
  { order: 5, name: 'Kensington', lon: -0.1777, lat: 51.5025 },
  { order: 6, name: 'Whitehall', lon: -0.1263, lat: 51.5024 },
];

function findChrome() {
  for (const c of [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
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
      layer.paint = { ...(layer.paint || {}), 'text-opacity': 0.9 };
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field']) {
      layer.layout = { ...layer.layout, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']] };
    }
  }
  return s;
}

function makeModernLondonStyle(base) {
  const s = structuredClone(base);
  const hidePrefixes = ['poi_r', 'road_oneway', 'highway-shield', 'road_shield', 'airport'];
  const hideIds = new Set(['poi_transit', 'highway-name-path', 'label_other']);
  for (const layer of s.layers) {
    if (hideIds.has(layer.id) || hidePrefixes.some((p) => layer.id.startsWith(p))) {
      layer.layout = { ...(layer.layout || {}), visibility: 'none' };
    }
    if (layer.id === 'highway-name-minor') {
      layer.paint = { ...(layer.paint || {}), 'text-opacity': 0.45 };
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field'] && !layer.id.startsWith('highway-')) {
      layer.layout = { ...layer.layout, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']] };
    }
  }
  return s;
}

function makeWartimeLondonStyle(base) {
  const s = structuredClone(base);
  const hidePrefixes = [
    'poi_', 'highway-name-', 'highway-shield-', 'road_shield_',
    'road_oneway', 'airport', 'label_', 'water_name_', 'waterway_line_label',
    'cablecar', 'ferry',
  ];

  const outLayers = [];
  for (const layer of s.layers) {
    if (hidePrefixes.some((p) => layer.id.startsWith(p))) {
      continue;
    }

    const id = layer.id;
    const type = layer.type;
    const paint = { ...(layer.paint || {}) };

    if (id === 'background') {
      paint['background-color'] = '#0b1220';
    } else if (type === 'fill') {
      if (id === 'water' || id === 'water-intermittent') {
        paint['fill-color'] = '#1a4b91';
        paint['fill-outline-color'] = '#38bdf8';
      } else if (id === 'park' || id.startsWith('landcover-wood') || id.startsWith('landcover-grass')) {
        paint['fill-color'] = '#122c24';
        if (id === 'park') paint['fill-outline-color'] = '#1f4f40';
      } else if (id === 'building' || id === 'building-top') {
        paint['fill-color'] = id === 'building-top' ? '#172338' : '#121d30';
        if (paint['fill-outline-color']) paint['fill-outline-color'] = '#1e2e49';
      } else if (id === 'landuse-cemetery') {
        paint['fill-color'] = '#122421';
      } else if (id.startsWith('landuse-')) {
        paint['fill-color'] = '#0e1728';
      } else {
        paint['fill-color'] = '#0e1728';
      }
    } else if (type === 'line') {
      if (id.startsWith('waterway-')) {
        paint['line-color'] = '#38bdf8';
        paint['line-opacity'] = 0.58;
      } else if (id.includes('railway')) {
        paint['line-color'] = '#475569';
        paint['line-opacity'] = 0.48;
      } else if (id.includes('casing')) {
        paint['line-color'] = '#0f172a';
        paint['line-opacity'] = 0.55;
      } else if (id.includes('motorway') || id.includes('trunk') || id.includes('primary')) {
        paint['line-color'] = '#33486b';
        paint['line-opacity'] = 0.85;
      } else if (id.includes('secondary') || id.includes('tertiary')) {
        paint['line-color'] = '#273855';
        paint['line-opacity'] = 0.72;
      } else if (id.startsWith('boundary')) {
        paint['line-color'] = '#334155';
        paint['line-opacity'] = 0.35;
      } else {
        paint['line-color'] = '#1c2940';
        paint['line-opacity'] = 0.6;
      }
    }

    outLayers.push({ ...layer, paint });

    // Inject a moonlit Thames shoreline edge right after the water fill layer
    if (id === 'water') {
      outLayers.push({
        id: 'wartime-water-glow',
        type: 'line',
        source: layer.source,
        'source-layer': 'water',
        paint: {
          'line-color': '#38bdf8',
          'line-width': 1.4,
          'line-opacity': 0.68,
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
    html, body { margin: 0; padding: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #0b1220; }
    #map { position: absolute; inset: 0; width: ${WIDTH}px; height: ${HEIGHT}px; }
    #overlay { position: absolute; inset: 0; width: ${WIDTH}px; height: ${HEIGHT}px; pointer-events: none; z-index: 10; }
    text { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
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
          setTimeout(resolve, 650);
        };
        m.once('idle', finish);
        setTimeout(finish, 18000);
      }),
  );
}

function svgChrome({ scalePx, scaleLabel, dark }) {
  const bgPill = dark ? 'rgba(7,16,31,0.82)' : 'rgba(255,255,255,0.86)';
  const fg = dark ? '#e2e8f0' : '#0f172a';
  const border = dark ? 'rgba(148,163,184,0.32)' : 'rgba(15,23,42,0.22)';
  const creditBg = dark ? 'rgba(7,16,31,0.9)' : 'rgba(255,255,255,0.96)';
  const creditFg = dark ? 'rgba(226,232,240,0.78)' : 'rgba(15,23,42,0.72)';

  return `
    <g transform="translate(24, ${HEIGHT - 40})">
      <rect x="-8" y="-14" width="${Math.round(scalePx) + 20}" height="32" rx="6" fill="${bgPill}" stroke="${border}"/>
      <line x1="2" y1="6" x2="${(2 + scalePx).toFixed(1)}" y2="6" stroke="${fg}" stroke-width="2.4"/>
      <line x1="2" y1="1" x2="2" y2="11" stroke="${fg}" stroke-width="2"/>
      <line x1="${(2 + scalePx).toFixed(1)}" y1="1" x2="${(2 + scalePx).toFixed(1)}" y2="11" stroke="${fg}" stroke-width="2"/>
      <text x="${(2 + scalePx / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="${fg}" font-size="11.5" font-weight="700">${scaleLabel}</text>
    </g>

    <g transform="translate(${WIDTH - 36}, 36)">
      <circle cx="0" cy="0" r="18" fill="${bgPill}" stroke="${border}" stroke-width="1.2"/>
      <polygon points="0,-12 4.5,3 0,0 -4.5,3" fill="${dark ? '#f5c85c' : '#b45309'}"/>
      <text x="0" y="13" text-anchor="middle" fill="${fg}" font-size="9.5" font-weight="800">N</text>
    </g>

    <g transform="translate(${WIDTH - 10}, ${HEIGHT - 10})">
      <rect x="-252" y="-17" width="252" height="19" rx="4" fill="${creditBg}"/>
      <text x="-8" y="-4" text-anchor="end" fill="${creditFg}" font-size="10" font-weight="600">© OpenMapTiles © OpenStreetMap contributors</text>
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

  const projData = await page.evaluate((sitesList) => {
    const m = window.__map;
    const p = (lon, lat) => {
      const pt = m.project([lon, lat]);
      return { x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(2)) };
    };
    const sites = sitesList.map((s) => {
      const pt = p(s.lon, s.lat);
      return { ...s, x: pt.x, y: pt.y, pctX: Number(((pt.x / 1350) * 100).toFixed(2)), pctY: Number(((pt.y / 600) * 100).toFixed(2)) };
    });
    const london = p(-0.100, 51.515);
    const dover = p(1.31, 51.13);
    const calais = p(1.86, 50.95);
    const channelLbl = p(-0.35, 50.15);
    const s2a = p(-0.11, 51.505);
    const s2b = p(-0.11 + 2 / (111.32 * Math.cos((51.505 * Math.PI) / 180)), 51.505);
    const s200a = p(-3.0, 51.5);
    const s200b = p(-3.0 + 200 / (111.32 * Math.cos((51.5 * Math.PI) / 180)), 51.5);
    const docksCenter = p(-0.028, 51.503);
    const lblCity = p(-0.092, 51.5250);
    const lblWest = p(-0.138, 51.4930);
    const lblThames = p(-0.112, 51.5072);
    const lblDocks = p(-0.028, 51.5182);
    const lblRegents = p(-0.154, 51.5313);
    const lblHyde = p(-0.168, 51.5082);
    const lblSwiss = p(-0.174, 51.5468);

    // Smooth curved route waypoints projected from real London geography
    const legLonLats = {
      '1-2': [[-0.0823, 51.5178], [-0.0785, 51.5122], [-0.0754, 51.5055]],
      '2-3': [[-0.0754, 51.5055], [-0.098, 51.516], [-0.132, 51.524], [-0.158, 51.534], [-0.1740, 51.5430]],
      '3-4': [[-0.1740, 51.5430], [-0.154, 51.534], [-0.125, 51.523], [-0.0984, 51.5138]],
      '4-5': [[-0.0984, 51.5138], [-0.124, 51.511], [-0.152, 51.506], [-0.1777, 51.5025]],
      '5-6': [[-0.1777, 51.5025], [-0.154, 51.503], [-0.1263, 51.5024]],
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
      london,
      londonPct: { x: Number(((london.x / 1350) * 100).toFixed(2)), y: Number(((london.y / 600) * 100).toFixed(2)) },
      dover,
      calais,
      channelLbl,
      scale2KmPx: Math.abs(s2b.x - s2a.x),
      scale200KmPx: Math.abs(s200b.x - s200a.x),
      docksCenter,
      lblCity,
      lblWest,
      lblThames,
      lblDocks,
      lblRegents,
      lblHyde,
      lblSwiss,
      routePct,
    };
  }, SITES);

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
    console.log('Rendering Plate 1: Modern UK & English Channel...');
    const ukData = await renderPlate(browser, {
      style: makeModernUkStyle(baseStyle),
      center: UK_CENTER,
      zoom: UK_ZOOM,
      outPath: OUT_UK,
      buildOverlay: (d) => `
        <defs>
          <filter id="ukShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(15,23,42,0.45)"/>
          </filter>
        </defs>
        <!-- Narrow crossing callout -->
        <line x1="${d.dover.x}" y1="${d.dover.y}" x2="${d.calais.x}" y2="${d.calais.y}" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="4 3"/>
        <text x="${d.channelLbl.x}" y="${d.channelLbl.y}" text-anchor="middle" fill="#1e3a8a" font-size="12" font-weight="800" letter-spacing="0.8" style="paint-order:stroke;stroke:rgba(255,255,255,0.85);stroke-width:4px;">ENGLISH CHANNEL (35 KM AT DOVER)</text>

        <!-- Highlight London -->
        <circle cx="${d.london.x}" cy="${d.london.y}" r="16" fill="rgba(245,200,92,0.28)" stroke="#b45309" stroke-width="2.5"/>
        <circle cx="${d.london.x}" cy="${d.london.y}" r="6" fill="#d97706" stroke="#ffffff" stroke-width="2"/>
        <g transform="translate(${d.london.x + 22}, ${d.london.y - 11})" filter="url(#ukShadow)">
          <rect x="0" y="0" width="94" height="24" rx="12" fill="#0f172a" stroke="#f5c85c" stroke-width="1.8"/>
          <text x="47" y="16" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="800" letter-spacing="0.8">LONDON</text>
        </g>

        ${svgChrome({ scalePx: d.scale200KmPx, scaleLabel: '200 km', dark: false })}
      `,
    });
    console.log('✓ london_uk_modern.png', 'regionAnchor=', ukData.londonPct);

    console.log('Rendering Plate 2: Modern-Day London...');
    await renderPlate(browser, {
      style: makeModernLondonStyle(baseStyle),
      center: LONDON_CENTER,
      zoom: LONDON_ZOOM,
      outPath: OUT_MODERN,
      buildOverlay: (d) => svgChrome({ scalePx: d.scale2KmPx, scaleLabel: '2 km', dark: false }),
    });
    console.log('✓ london_modern_base.png');

    console.log('Rendering Plate 3: Pixel-Locked 1940 Blackout London...');
    const warData = await renderPlate(browser, {
      style: makeWartimeLondonStyle(baseStyle),
      center: LONDON_CENTER,
      zoom: LONDON_ZOOM,
      outPath: OUT_WARTIME,
      buildOverlay: (d) => `
        <style>
          .halo { paint-order: stroke; stroke: #07101f; stroke-width: 4px; stroke-linejoin: round; }
        </style>
        <!-- Wartime East End Docks target zone -->
        <ellipse cx="${d.docksCenter.x}" cy="${d.docksCenter.y}" rx="185" ry="74" fill="rgba(248,113,113,0.12)" stroke="rgba(248,113,113,0.55)" stroke-width="1.6" stroke-dasharray="7 5"/>

        <!-- Curated 1940 labels -->
        <text x="${d.lblCity.x}" y="${d.lblCity.y}" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="800" letter-spacing="1.6" class="halo">CITY OF LONDON</text>
        <text x="${d.lblWest.x}" y="${d.lblWest.y}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="800" letter-spacing="1.5" class="halo">WESTMINSTER</text>
        <text x="${d.lblDocks.x}" y="${d.lblDocks.y}" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800" letter-spacing="1.1" class="halo">EAST END DOCKS (1940 TARGET)</text>
        <text x="${d.lblThames.x}" y="${d.lblThames.y}" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="800" letter-spacing="1.2" class="halo">RIVER THAMES</text>
        <text x="${d.lblRegents.x}" y="${d.lblRegents.y}" text-anchor="middle" fill="#86efac" font-size="10" font-weight="700" opacity="0.82" class="halo">Regent's Park</text>
        <text x="${d.lblHyde.x}" y="${d.lblHyde.y}" text-anchor="middle" fill="#86efac" font-size="10" font-weight="700" opacity="0.82" class="halo">Hyde Park &amp; Kensington Gardens</text>
        <text x="${d.lblSwiss.x}" y="${d.lblSwiss.y}" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="800" letter-spacing="1.2" class="halo">SWISS COTTAGE</text>

        ${svgChrome({ scalePx: d.scale2KmPx, scaleLabel: '2 km', dark: true })}
      `,
    });

    console.log('✓ london_thames_locator.png');
    console.log('EXACT SITE PERCENTAGES:', JSON.stringify(warData.sites.map(({ order, name, pctX, pctY }) => ({ order, name, pctX, pctY })), null, 2));
    console.log('EXACT ROUTE WAYPOINTS:', JSON.stringify(warData.routePct));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
