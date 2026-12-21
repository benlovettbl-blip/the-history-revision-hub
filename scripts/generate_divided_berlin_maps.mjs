/**
 * Offline Cartographic Generator for Step Into: Divided Berlin (1945–1989)
 *
 * Bakes 6 static PNG plates offline via Puppeteer + MapLibre GL JS + OpenFreeMap
 * (`bright` style, MIT / ODbL 1.0 commercial-cleared). Zero runtime pings.
 * Designed so `berlin_modern_base.png` is reusable for a future Weimar & Nazi Berlin chapter.
 *
 * Outputs in public/images/step_into/divided_berlin/:
 *   1. berlin_germany_1945_49.png   (2700x1200 @2x, regionImage — 4 Zones + West Berlin + 3 Air Corridors)
 *   2. berlin_modern_base.png       (2700x1200 @2x, modernLocatorImage — pixel-locked Central Berlin today)
 *   3. berlin_sectors_1945.png      (2700x1200 @2x, mapLayer 'sectors_1945' — 4-Sector Berlin, zero pins)
 *   4. berlin_wall_1961.png         (2700x1200 @2x, locatorImage & 'wall_1961' — 1961–89 Wall slicing Berlin)
 *   5. berlin_full_ring_1961.png    (2700x1200 @2x, full 155 km ring encircling West Berlin)
 *   6. berlin_air_corridors_map.png (1500x900 @2x, Stop 1 Beat 1 detailed Airlift corridors plate)
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as topojson from 'topojson-client';
import puppeteer from 'puppeteer';

const require = createRequire(import.meta.url);
const WORLD_ATLAS = require('world-atlas/countries-10m.json');
const ALL_COUNTRIES = topojson.feature(WORLD_ATLAS, WORLD_ATLAS.objects.countries).features;
const GERMANY_FEAT = ALL_COUNTRIES.find((f) => String(f.properties?.name || '') === 'Germany');
function extractOuterRings(geom) {
  if (!geom) return [];
  if (geom.type === 'Polygon') return [geom.coordinates[0]];
  if (geom.type === 'MultiPolygon') return geom.coordinates.map((poly) => poly[0]);
  return [];
}
const GERMANY_RINGS = extractOuterRings(GERMANY_FEAT?.geometry);

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'images', 'step_into', 'divided_berlin');
fs.mkdirSync(OUT_DIR, { recursive: true });

const WIDTH = 1350;
const HEIGHT = 600;

// Shared pixel-locked Central Berlin camera (all 6 stops framed cleanly with generous margin)
// Stop latitudes: Tempelhof 52.4730 .. Bornholmer 52.5546 (~9.1 km N-S)
// Stop longitudes: Brandenburg Gate 13.3777 .. East Side Gallery 13.4397 (~4.2 km E-W)
// Zoom 11.78 at 1350x600 spans ~11.8 km N-S and ~26.5 km E-W — every stop fits nicely!
const BERLIN_CENTER = [13.395, 52.513];
const BERLIN_ZOOM = 11.1;

// Full Greater Berlin camera showing entire 155 km Wall ring with generous margin
const RING_CENTER = [13.33, 52.508];
const RING_ZOOM = 9.42;

// Divided Germany 1945–49 regional camera (West Germany, Soviet Zone, Berlin, 3 Air Corridors)
const DE_CENTER = [10.85, 51.32];
const DE_ZOOM = 5.02;

// Airlift close-up camera (1500x900 -> 750x450 @2x)
const AIR_W = 750;
const AIR_H = 450;
const AIR_CENTER = [10.95, 52.05];
const AIR_ZOOM = 5.25;

const SITES = [
  { order: 1, name: 'Tempelhof', lon: 13.4039, lat: 52.4735 },
  { order: 2, name: 'Bernauer Str.', lon: 13.3899, lat: 52.5356 },
  { order: 3, name: 'Checkpoint Charlie', lon: 13.3904, lat: 52.5074 },
  { order: 4, name: 'Potsdamer Platz', lon: 13.3760, lat: 52.5096 },
  { order: 5, name: 'Bornholmer Str.', lon: 13.3987, lat: 52.5546 },
  { order: 6, name: 'Brandenburg Gate', lon: 13.3777, lat: 52.5163 },
];

// Secondary notable marker for Stop 5 East Side Gallery (drawn on map as subtle secondary label)
const EAST_SIDE_GALLERY = { lon: 13.4397, lat: 52.5050 };

// Real geographic trace of the inner-city Berlin Wall through Central Berlin (1961–89)
// Follows sector border from Pankow/Reinickendorf -> Bornholmer -> Bernauer -> Spree -> Reichstag ->
// Brandenburg Gate -> Potsdamer Platz -> Niederkirchnerstr/Checkpoint Charlie -> Kreuzberg -> Spree/Oberbaumbrücke -> Neukölln
const INNER_WALL_LONLAT = [
  [13.3880, 52.5920],
  [13.3980, 52.5670],
  [13.3990, 52.5550], // Bornholmer Straße (Bösebrücke)
  [13.4025, 52.5485],
  [13.3960, 52.5390],
  [13.3899, 52.5356], // Bernauer Straße Memorial
  [13.3820, 52.5320],
  [13.3768, 52.5290], // Gartenstraße / Nordbahnhof
  [13.3712, 52.5260], // Sandkrugbrücke / Invalidenstraße
  [13.3728, 52.5210], // Reichstagufer / Spree bend
  [13.3772, 52.5190], // East of Reichstag
  [13.3774, 52.5163], // Brandenburg Gate (just west of Gate!)
  [13.3768, 52.5125], // Ebertstraße
  [13.3762, 52.5096], // Potsdamer Platz
  [13.3815, 52.5072], // Niederkirchnerstraße
  [13.3904, 52.5074], // Checkpoint Charlie (Friedrichstraße / Zimmerstraße)
  [13.3975, 52.5067], // Axel-Springer / Oranienstraße
  [13.4105, 52.5065], // Sebastianstraße
  [13.4170, 52.5096], // Engeldamm / Schillingbrücke bend
  [13.4212, 52.5070], // Bethaniendamm / Spree bank (Wall runs along East bank = East Side Gallery!)
  [13.4270, 52.5060], // West of Ostbahnhof
  [13.4397, 52.5050], // East Side Gallery (Mühlenstraße)
  [13.4460, 52.5015], // Oberbaumbrücke
  [13.4535, 52.4955], // Lohmühlenbrücke
  [13.4620, 52.4875], // Treptow / Neukölln canal
  [13.4680, 52.4730], // Sonnenallee
  [13.4790, 52.4580], // Baumschulenweg
  [13.4950, 52.4400],
];

// Full approximate outer boundary of West Berlin (112 km outer + inner = 155 km ring!)
const WEST_BERLIN_POLY = [
  [13.3990, 52.5550], // Bornholmer
  [13.4025, 52.5485],
  [13.3960, 52.5390],
  [13.3899, 52.5356], // Bernauer
  [13.3768, 52.5290],
  [13.3712, 52.5260],
  [13.3774, 52.5163], // Brandenburg Gate
  [13.3762, 52.5096], // Potsdamer Platz
  [13.3904, 52.5074], // Checkpoint Charlie
  [13.4105, 52.5065],
  [13.4212, 52.5070],
  [13.4460, 52.5015], // Oberbaumbrücke
  [13.4535, 52.4955],
  [13.4680, 52.4730],
  [13.4960, 52.4350],
  [13.5050, 52.4100],
  [13.4700, 52.3930], // Rudow
  [13.4220, 52.3900],
  [13.3980, 52.3780], // Lichtenrade south tip
  [13.3680, 52.3920],
  [13.3200, 52.4040], // Marienfelde
  [13.2750, 52.3980],
  [13.2250, 52.4060], // Lichterfelde / Teltow canal
  [13.1800, 52.4180], // Zehlendorf / Wannsee south
  [13.1400, 52.4100],
  [13.0950, 52.4170], // Wannsee / Glienicke Bridge!
  [13.1120, 52.4480], // Kladow
  [13.1200, 52.4780], // Gatow
  [13.1100, 52.5160], // Staaken west border
  [13.1260, 52.5480], // Spandau north
  [13.1800, 52.5780], // Heiligensee
  [13.2180, 52.6150],
  [13.2750, 52.6520], // Frohnau north tip!
  [13.3300, 52.6420],
  [13.3720, 52.6100], // Wilhelmsruh
  [13.3880, 52.5920],
  [13.3990, 52.5550],
];

// Central Berlin sector boundary lines (splitting West Berlin into French, British & US sectors)
// French/British border (south of Wedding/Tegeler Kanal to Nordhafen/Spree)
const FRENCH_BRITISH_BORDER = [
  [13.1900, 52.5560],
  [13.2550, 52.5460],
  [13.3050, 52.5420],
  [13.3460, 52.5360],
  [13.3712, 52.5260],
];
// British/American border (south of Tiergarten/Kurfürstendamm to Tempelhof/Schöneberg)
const BRITISH_US_BORDER = [
  [13.1120, 52.4480],
  [13.1950, 52.4680],
  [13.2680, 52.4780],
  [13.3200, 52.4950],
  [13.3560, 52.5020],
  [13.3762, 52.5096], // Meets Soviet sector at Potsdamer Platz!
];

// Approximate 1945–49 Inner German Border (Lübeck Bay -> Elbe -> Harz -> Thuringia -> Hof/Czechoslovakia)
const INNER_GERMAN_BORDER = [
  [10.89, 53.97], // Lübeck Bay (Priwall)
  [10.75, 53.68],
  [10.65, 53.37], // Lauenburg (Elbe)
  [11.35, 53.05], // Schnackenburg
  [10.95, 52.68],
  [11.02, 52.23], // Helmstedt / Marienborn!
  [10.65, 51.85], // Harz / Brocken
  [10.22, 51.53], // Göttingen east
  [9.92, 51.18],  // Eschwege / Werra
  [9.98, 50.82],  // Fulda Gap
  [10.12, 50.48], // Rhön
  [10.62, 50.30], // Coburg
  [11.35, 50.40], // Kronach
  [11.98, 50.32], // Hof / Czechoslovak border
];

// Simplified approximate 1945–49 occupation zone polygons (Western Germany split into UK/US/FR; Soviet Zone East)
const SOVIET_ZONE_POLY = [
  ...INNER_GERMAN_BORDER,
  [12.35, 50.25], [12.88, 50.42], [13.72, 50.74], [14.78, 50.87], // Saxony-Czechoslovakia
  [15.04, 51.10], [14.68, 51.60], [14.66, 52.08], [14.48, 52.50], [14.18, 52.95], [14.42, 53.40], [14.22, 53.95], // Oder-Neisse line
  [13.45, 54.42], [12.60, 54.48], [11.90, 54.18], [10.89, 53.97], // Baltic coast
];

const BRITISH_ZONE_POLY = [
  [8.40, 54.92], [9.45, 54.85], [10.20, 54.45], [10.89, 53.97], // Schleswig-Holstein
  ...INNER_GERMAN_BORDER.slice(1, 7), // down to Harz / Göttingen
  [9.72, 51.35], [8.85, 51.35], [8.15, 50.95], [7.55, 50.72], [6.45, 50.52], // NRW south border
  [6.02, 50.75], [6.15, 51.40], [6.80, 51.90], [7.15, 52.70], [7.20, 53.50], [8.40, 54.92], // NL border + North Sea
];

const US_ZONE_POLY = [
  [10.22, 51.53], [9.92, 51.18], [9.98, 50.82], [10.12, 50.48], [10.62, 50.30], [11.35, 50.40], [11.98, 50.32],
  [12.35, 50.25], [13.05, 49.50], [13.84, 48.77], // Bavaria-Czech border
  [13.42, 48.20], [12.90, 47.48], [11.50, 47.38], [10.15, 47.30], [9.60, 47.55], // Austria / Alps
  [9.55, 48.10], [8.60, 48.62], [8.18, 49.02], // North Baden-Württemberg line
  [8.42, 49.52], [7.88, 50.00], [7.55, 50.72], [8.15, 50.95], [8.85, 51.35], [9.72, 51.35], [10.22, 51.53],
];

const FRENCH_ZONE_POLY = [
  [6.02, 50.75], [6.45, 50.52], [7.55, 50.72], [7.88, 50.00], [8.42, 49.52], [8.18, 49.02], [8.60, 48.62], [9.55, 48.10], [9.60, 47.55], // border with UK/US
  [8.95, 47.66], [7.59, 47.58], [7.78, 48.42], [8.15, 49.00], [6.88, 49.18], [6.36, 49.47], [6.12, 50.10], [6.02, 50.75], // Swiss/French/Lux borders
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

function mapPageHtml(w, h, bg = '#0b1220') {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" />
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: ${bg}; }
    #map { position: absolute; inset: 0; width: ${w}px; height: ${h}px; }
    #overlay { position: absolute; inset: 0; width: ${w}px; height: ${h}px; pointer-events: none; z-index: 10; }
    text { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  </style>
</head>
<body>
  <div id="map"></div>
  <svg id="overlay" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"></svg>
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

function makeRegionStyle(base) {
  const s = structuredClone(base);
  const hideIds = new Set([
    'poi_r20', 'poi_r7', 'poi_r1', 'poi_transit',
    'highway-name-path', 'highway-name-minor', 'highway-name-major',
    'highway-shield-non-us', 'highway-shield-us-interstate', 'road_shield_us',
    'road_oneway', 'road_oneway_opposite', 'airport',
    'label_other', 'label_village', 'label_town', 'label_city', 'label_city_capital',
    'label_state', 'label_country', 'label_country_1', 'label_country_2', 'label_country_3',
    'building', 'building-top', 'ferry',
  ]);
  for (const layer of s.layers) {
    if (hideIds.has(layer.id) || layer.id.startsWith('highway-') || layer.id.startsWith('road_') || layer.id.startsWith('label_')) {
      layer.layout = { ...(layer.layout || {}), visibility: 'none' };
    }
    if (layer.id === 'background') layer.paint = { ...(layer.paint || {}), 'background-color': '#d8e3ee' };
    if (layer.id === 'water' || layer.id === 'water-intermittent') layer.paint = { ...(layer.paint || {}), 'fill-color': '#93b8d9' };
  }
  return s;
}

function makeModernBerlinStyle(base) {
  const s = structuredClone(base);
  const hidePrefixes = ['poi_r', 'road_oneway', 'highway-shield', 'road_shield', 'airport'];
  const hideIds = new Set(['poi_transit', 'highway-name-path', 'label_other']);
  for (const layer of s.layers) {
    if (hideIds.has(layer.id) || hidePrefixes.some((p) => layer.id.startsWith(p))) {
      layer.layout = { ...(layer.layout || {}), visibility: 'none' };
    }
    if (layer.id === 'highway-name-minor') {
      layer.paint = { ...(layer.paint || {}), 'text-opacity': 0.35 };
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field'] && !layer.id.startsWith('highway-')) {
      layer.layout = { ...layer.layout, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']] };
    }
  }
  return s;
}

function makeDarkBerlinStyle(base, { sectors = false } = {}) {
  const s = structuredClone(base);
  const hidePrefixes = [
    'poi_', 'highway-name-', 'highway-shield-', 'road_shield_',
    'road_oneway', 'airport', 'label_', 'water_name_', 'waterway_line_label',
    'cablecar', 'ferry',
  ];
  const outLayers = [];
  for (const layer of s.layers) {
    if (hidePrefixes.some((p) => layer.id.startsWith(p))) continue;
    const id = layer.id;
    const type = layer.type;
    const paint = { ...(layer.paint || {}) };

    if (id === 'background') {
      paint['background-color'] = sectors ? '#0e1626' : '#0a101d';
    } else if (type === 'fill') {
      if (id === 'water' || id === 'water-intermittent') {
        paint['fill-color'] = '#1b4f8c';
      } else if (id === 'park' || id.startsWith('landcover-wood') || id.startsWith('landcover-grass')) {
        paint['fill-color'] = sectors ? '#152c27' : '#122621';
      } else if (id === 'building' || id === 'building-top') {
        paint['fill-color'] = '#162236';
      } else {
        paint['fill-color'] = sectors ? '#111b2e' : '#0d1525';
      }
    } else if (type === 'line') {
      if (id.startsWith('waterway-')) {
        paint['line-color'] = '#38bdf8';
        paint['line-opacity'] = 0.52;
      } else if (id.includes('railway')) {
        paint['line-color'] = '#475569';
        paint['line-opacity'] = 0.42;
      } else if (id.includes('casing')) {
        paint['line-opacity'] = 0;
      } else if (id.includes('motorway') || id.includes('trunk') || id.includes('primary')) {
        paint['line-color'] = '#2c3f5e';
        paint['line-opacity'] = 0.78;
      } else if (id.includes('secondary') || id.includes('tertiary')) {
        paint['line-color'] = '#22324d';
        paint['line-opacity'] = 0.58;
      } else if (id.startsWith('boundary')) {
        paint['line-opacity'] = 0;
      } else {
        paint['line-color'] = '#1a263b';
        paint['line-opacity'] = 0.45;
      }
    }
    outLayers.push({ ...layer, paint });
    if (id === 'water') {
      outLayers.push({
        id: 'berlin-water-edge',
        type: 'line',
        source: layer.source,
        'source-layer': 'water',
        paint: { 'line-color': '#38bdf8', 'line-width': 1.15, 'line-opacity': 0.58 },
      });
    }
  }
  s.layers = outLayers;
  return s;
}

function svgChrome({ w = WIDTH, h = HEIGHT, scalePx, scaleLabel, dark }) {
  const bgPill = dark ? 'rgba(7,16,31,0.84)' : 'rgba(255,255,255,0.9)';
  const fg = dark ? '#e2e8f0' : '#0f172a';
  const border = dark ? 'rgba(148,163,184,0.34)' : 'rgba(15,23,42,0.22)';
  const creditBg = dark ? 'rgba(7,16,31,0.9)' : 'rgba(255,255,255,0.95)';
  const creditFg = dark ? 'rgba(226,232,240,0.78)' : 'rgba(15,23,42,0.72)';

  return `
    <g transform="translate(22, ${h - 38})">
      <rect x="-8" y="-14" width="${Math.round(scalePx) + 20}" height="32" rx="6" fill="${bgPill}" stroke="${border}"/>
      <line x1="2" y1="6" x2="${(2 + scalePx).toFixed(1)}" y2="6" stroke="${fg}" stroke-width="2.4"/>
      <line x1="2" y1="1" x2="2" y2="11" stroke="${fg}" stroke-width="2"/>
      <line x1="${(2 + scalePx).toFixed(1)}" y1="1" x2="${(2 + scalePx).toFixed(1)}" y2="11" stroke="${fg}" stroke-width="2"/>
      <text x="${(2 + scalePx / 2).toFixed(1)}" y="-2" text-anchor="middle" fill="${fg}" font-size="11" font-weight="700">${scaleLabel}</text>
    </g>
    <g transform="translate(${w - 34}, 34)">
      <circle cx="0" cy="0" r="17" fill="${bgPill}" stroke="${border}" stroke-width="1.2"/>
      <polygon points="0,-11 4,3 0,0 -4,3" fill="${dark ? '#f5c85c' : '#b45309'}"/>
      <text x="0" y="12" text-anchor="middle" fill="${fg}" font-size="9" font-weight="800">N</text>
    </g>
    <g transform="translate(${w - 8}, ${h - 8})">
      <rect x="-252" y="-16" width="252" height="18" rx="4" fill="${creditBg}"/>
      <text x="-7" y="-3.5" text-anchor="end" fill="${creditFg}" font-size="9.5" font-weight="600">© OpenMapTiles © OpenStreetMap contributors</text>
    </g>
  `;
}

function ptsToPath(pts, closed = false) {
  if (!pts.length) return '';
  return pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ') + (closed ? ' Z' : '');
}

async function renderPlate(browser, { w = WIDTH, h = HEIGHT, style, center, zoom, outPath, buildOverlay, bg = '#0b1220' }) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await page.setContent(mapPageHtml(w, h, bg), { waitUntil: 'load' });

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

  const proj = await page.evaluate(
    ({ sitesList, esg, innerWall, wbPoly, fbBorder, busBorder, igb, sov, bri, us, fr, deRings, wVal, hVal }) => {
      const m = window.__map;
      const p = (lon, lat) => {
        const pt = m.project([lon, lat]);
        return { x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(2)) };
      };
      const mapArr = (arr) => arr.map(([lon, lat]) => p(lon, lat));
      const scalePx = (km, lat, lon = 13.38) => {
        const a = p(lon, lat);
        const b = p(lon + km / (111.32 * Math.cos((lat * Math.PI) / 180)), lat);
        return Math.abs(b.x - a.x);
      };
      const sites = sitesList.map((s) => {
        const pt = p(s.lon, s.lat);
        return {
          ...s,
          ...pt,
          pctX: Number(((pt.x / wVal) * 100).toFixed(2)),
          pctY: Number(((pt.y / hVal) * 100).toFixed(2)),
        };
      });
      const legLonLats = {
        '1-2': [[13.4039, 52.4735], [13.392, 52.495], [13.386, 52.518], [13.3899, 52.5356]],
        '2-3': [[13.3899, 52.5356], [13.387, 52.521], [13.3904, 52.5074]],
        '3-4': [[13.3904, 52.5074], [13.383, 52.5078], [13.3760, 52.5096]],
        '4-5': [[13.3760, 52.5096], [13.379, 52.532], [13.391, 52.544], [13.3987, 52.5546]],
        '5-6': [[13.3987, 52.5546], [13.385, 52.537], [13.3777, 52.5163]],
      };
      const routePct = {};
      for (const [k, pts] of Object.entries(legLonLats)) {
        routePct[k] = pts.map(([lon, lat]) => {
          const pt = p(lon, lat);
          return [Number(((pt.x / wVal) * 100).toFixed(2)), Number(((pt.y / hVal) * 100).toFixed(2))];
        });
      }
      const berlinPt = p(13.405, 52.52);
      return {
        p: null,
        sites,
        esg: p(esg.lon, esg.lat),
        innerWall: mapArr(innerWall),
        wbPoly: mapArr(wbPoly),
        fbBorder: mapArr(fbBorder),
        busBorder: mapArr(busBorder),
        igb: mapArr(igb),
        sov: mapArr(sov),
        bri: mapArr(bri),
        us: mapArr(us),
        fr: mapArr(fr),
        deRings: deRings.map((ring) => mapArr(ring)),
        berlin: berlinPt,
        berlinPct: { x: Number(((berlinPt.x / wVal) * 100).toFixed(2)), y: Number(((berlinPt.y / hVal) * 100).toFixed(2)) },
        hamburg: p(10.00, 53.55),
        hanover: p(9.73, 52.37),
        frankfurt: p(8.68, 50.11),
        wunstorf: p(9.43, 52.46),
        fassberg: p(10.18, 52.92),
        celle: p(10.08, 52.62),
        rheinMain: p(8.57, 50.03),
        wiesbaden: p(8.32, 50.05),
        helmstedt: p(11.01, 52.23),
        tempelhof: p(13.4039, 52.4735),
        gatow: p(13.135, 52.474),
        tegel: p(13.287, 52.559),
        // Central Berlin label positions
        lblSoviet: p(13.438, 52.532),
        lblBritish: p(13.320, 52.512),
        lblFrench: p(13.332, 52.548),
        lblUS: p(13.372, 52.482),
        lblSpree: p(13.346, 52.521),
        lblTiergarten: p(13.350, 52.514),
        lblTemp: p(13.404, 52.463),
        lblRingCenter: p(13.27, 52.505),
        lblGdrNorth: p(13.35, 52.685),
        lblGdrEast: p(13.68, 52.515),
        lblGdrSouth: p(13.35, 52.35),
        // Regional labels
        lblSovZone: p(12.60, 53.30),
        lblBriZone: p(8.45, 52.72),
        lblUsZone: p(10.85, 48.85),
        lblFrZone: p(7.05, 49.82),
        lblNL: p(5.55, 52.45),
        // Extra v4 ghost-station / rail-corridor projections
        ghostData: {
          u6West1: mapArr([[13.369, 52.543], [13.374, 52.536], [13.3775, 52.532]]),
          u6East:  mapArr([[13.3775, 52.532], [13.3826, 52.5305], [13.3877, 52.5250], [13.3870, 52.5202], [13.3894, 52.5147], [13.3894, 52.5122], [13.3905, 52.5074]]),
          u6West2: mapArr([[13.3905, 52.5074], [13.3906, 52.5048], [13.3910, 52.4980]]),
          u8West1: mapArr([[13.3892, 52.5488], [13.3932, 52.5425], [13.3964, 52.5378]]),
          u8East:  mapArr([[13.3964, 52.5378], [13.4012, 52.5299], [13.4050, 52.5256], [13.4133, 52.5219], [13.4193, 52.5153], [13.4158, 52.5105], [13.4109, 52.5065]]),
          u8West2: mapArr([[13.4109, 52.5065], [13.4109, 52.5038], [13.4138, 52.4988]]),
          sbahnW1: mapArr([[13.3892, 52.5488], [13.3792, 52.5450], [13.3802, 52.5348]]),
          sbahnE:  mapArr([[13.3802, 52.5348], [13.3877, 52.5319], [13.3930, 52.5250], [13.3870, 52.5202], [13.3822, 52.5162], [13.3762, 52.5096], [13.3795, 52.5066]]),
          sbahnW2: mapArr([[13.3795, 52.5066], [13.3818, 52.5034], [13.3765, 52.4962]]),
          stNordbahnhof: p(13.3877, 52.5319),
          stOranien: p(13.3877, 52.5250),
          stFriedr: p(13.3870, 52.5202),
          stFranz: p(13.3894, 52.5147),
          stStadtmitte: p(13.3894, 52.5112),
          stPotsdamer: p(13.3762, 52.5096),
          stRosenthal: p(13.4012, 52.5299),
          stAlex: p(13.4133, 52.5219),
          stJannowitz: p(13.4193, 52.5153),
          stBernauer: p(13.3964, 52.5378),
          stKoch: p(13.3905, 52.5046),
          stMoritz: p(13.4109, 52.5030),
          stAnhalter: p(13.3818, 52.5024),
          stGesund: p(13.3892, 52.5488),
          lblEastB: p(13.428, 52.530),
          lblWestNW: p(13.356, 52.534),
          lblWestSW: p(13.356, 52.503),
          lblSpreeG: p(13.362, 52.522),
          scale1km: scalePx(1, 52.522),
        },
        lblBE: p(4.55, 50.62),
        lblFR: p(3.85, 49.05),
        lblPL: p(18.1, 52.2),
        lblPLAir: p(15.7, 52.0),
        lblCS: p(15.2, 49.85),
        lblDistMid: p(12.18, 52.10),
        scale2km: scalePx(2, 52.514),
        scale5km: scalePx(5, 52.51),
        scale100km: scalePx(100, 52.0, 10.5),
        scale160km: scalePx(160, 52.2, 11.0),
        routePct,
      };
    },
    {
      sitesList: SITES,
      esg: EAST_SIDE_GALLERY,
      innerWall: INNER_WALL_LONLAT,
      wbPoly: WEST_BERLIN_POLY,
      fbBorder: FRENCH_BRITISH_BORDER,
      busBorder: BRITISH_US_BORDER,
      igb: INNER_GERMAN_BORDER,
      sov: SOVIET_ZONE_POLY,
      bri: BRITISH_ZONE_POLY,
      us: US_ZONE_POLY,
      fr: FRENCH_ZONE_POLY,
      deRings: GERMANY_RINGS,
      wVal: w,
      hVal: h,
    },
  );

  const svgInner = buildOverlay(proj);
  await page.evaluate((inner) => {
    document.getElementById('overlay').innerHTML = inner;
  }, svgInner);
  await new Promise((r) => setTimeout(r, 150));
  await page.screenshot({ path: outPath, type: 'png' });
  await page.close();
  return proj;
}

async function run() {
  console.log('Fetching OpenFreeMap bright style JSON...');
  const styleRes = await fetch('https://tiles.openfreemap.org/styles/bright');
  if (!styleRes.ok) throw new Error(`Style fetch failed: HTTP ${styleRes.status}`);
  const baseStyle = await styleRes.json();

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });

  try {
    if (process.argv.includes('--v3-plates')) {
      // Plate V3-1: Clean Germany May 1945 (ZERO zones, ZERO Inner German Border, ZERO Air Corridors)
      console.log('Rendering V3 Plate 1: Clean Germany (May 1945)...');
      await renderPlate(browser, {
        style: makeRegionStyle(baseStyle),
        center: DE_CENTER,
        zoom: DE_ZOOM,
        bg: '#d8e3ee',
        outPath: path.join(OUT_DIR, 'berlin_germany_1945_clean.png'),
        buildOverlay: (d) => `
          <style>.haloL { paint-order: stroke; stroke: rgba(255,255,255,0.92); stroke-width: 4px; stroke-linejoin: round; }</style>
          <defs>
            <filter id="v3Shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(15,23,42,0.45)"/>
            </filter>
          </defs>
          ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}" fill="rgba(71,85,105,0.22)" stroke="#334155" stroke-width="2"/>`).join('')}

          <text x="${d.lblNL.x}" y="${d.lblNL.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.2" class="haloL">NETHERLANDS</text>
          <text x="${d.lblBE.x}" y="${d.lblBE.y}" text-anchor="middle" fill="#475569" font-size="11" font-weight="700" letter-spacing="1" class="haloL">BELGIUM</text>
          <text x="${d.lblFR.x}" y="${d.lblFR.y}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">FRANCE</text>
          <text x="${d.lblPL.x}" y="${d.lblPL.y}" text-anchor="middle" fill="#475569" font-size="12.5" font-weight="700" letter-spacing="1.5" class="haloL">POLAND</text>
          <text x="${d.lblCS.x}" y="${d.lblCS.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.1" class="haloL">CZECHOSLOVAKIA</text>

          <text x="${((d.lblBriZone.x + d.lblSovZone.x) / 2 - 20).toFixed(0)}" y="${((d.lblBriZone.y + d.lblUsZone.y) / 2 - 12).toFixed(0)}" text-anchor="middle" fill="#1e293b" font-size="22" font-weight="800" letter-spacing="4" class="haloL">GERMANY</text>

          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="13" fill="rgba(245,200,92,0.34)" stroke="#b45309" stroke-width="2.4"/>
          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="5.5" fill="#d97706" stroke="#ffffff" stroke-width="2"/>
          <g transform="translate(${d.berlin.x + 17}, ${d.berlin.y - 12})" filter="url(#v3Shadow)">
            <rect x="0" y="0" width="96" height="24" rx="12" fill="#0f172a" stroke="#f5c85c" stroke-width="1.6"/>
            <text x="48" y="16" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800" letter-spacing="0.9">BERLIN</text>
          </g>

          <g transform="translate(20, 20)" filter="url(#v3Shadow)">
            <rect x="0" y="0" width="320" height="44" rx="10" fill="rgba(15,23,42,0.9)" stroke="rgba(245,200,92,0.5)" stroke-width="1.2"/>
            <text x="14" y="19" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1.1">GERMANY · MAY 1945</text>
            <text x="14" y="34" fill="#e2e8f0" font-size="10" font-weight="600">End of World War II in Europe — before division</text>
          </g>
          ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
        `,
      });
      console.log('✓ berlin_germany_1945_clean.png');

      // Plate V3-2: Four-Sector Berlin 1948 (Open border, Tempelhof marked, ZERO 1961 Wall, ZERO East Side Gallery)
      console.log('Rendering V3 Plate 2: Four-Sector Berlin 1948 (No Wall)...');
      await renderPlate(browser, {
        style: makeDarkBerlinStyle(baseStyle, { sectors: true }),
        center: BERLIN_CENTER,
        zoom: BERLIN_ZOOM,
        outPath: path.join(OUT_DIR, 'berlin_sectors_1948.png'),
        buildOverlay: (d) => {
          const wallLine = ptsToPath(d.innerWall);
          const fbLine = ptsToPath(d.fbBorder);
          const busLine = ptsToPath(d.busBorder);
          return `
            <style>.halo { paint-order: stroke; stroke: #07101f; stroke-width: 4.5px; stroke-linejoin: round; }</style>
            <path d="${wallLine} L ${WIDTH + 40} ${HEIGHT + 40} L ${WIDTH + 40} -40 Z" fill="rgba(220,38,38,0.16)" stroke="none"/>
            <path d="${fbLine}" fill="none" stroke="rgba(165,180,252,0.82)" stroke-width="2.6" stroke-dasharray="8 6"/>
            <path d="${busLine}" fill="none" stroke="rgba(251,191,36,0.84)" stroke-width="2.6" stroke-dasharray="8 6"/>
            <path d="${wallLine}" fill="none" stroke="rgba(248,250,252,0.82)" stroke-width="2.8" stroke-dasharray="10 6"/>

            <text x="${d.lblFrench.x}" y="${d.lblFrench.y}" text-anchor="middle" fill="#c7d2fe" font-size="13.5" font-weight="800" letter-spacing="1.8" class="halo">FRENCH SECTOR</text>
            <text x="${d.lblBritish.x - 14}" y="${d.lblBritish.y - 6}" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="800" letter-spacing="1.8" class="halo">BRITISH SECTOR</text>
            <text x="${d.lblUS.x - 24}" y="${d.lblUS.y - 4}" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="800" letter-spacing="1.8" class="halo">AMERICAN SECTOR</text>
            <text x="${d.lblSoviet.x + 8}" y="${d.lblSoviet.y}" text-anchor="middle" fill="#fca5a5" font-size="14.5" font-weight="800" letter-spacing="2" class="halo">SOVIET SECTOR</text>
            <text x="${d.lblSoviet.x + 8}" y="${d.lblSoviet.y + 16}" text-anchor="middle" fill="#fecaca" font-size="10" font-weight="700" class="halo">East Berlin</text>

            <text x="${d.lblSpree.x - 14}" y="${d.lblSpree.y + 3}" text-anchor="end" fill="#7dd3fc" font-size="9.5" font-weight="700" opacity="0.88" class="halo">River Spree</text>

            <!-- Subtle Tempelhof Airfield marker (1948 focus) -->
            <circle cx="${d.tempelhof.x}" cy="${d.tempelhof.y}" r="11" fill="rgba(245,200,92,0.22)" stroke="#f5c85c" stroke-width="2"/>
            <circle cx="${d.tempelhof.x}" cy="${d.tempelhof.y}" r="4" fill="#f5c85c"/>
            <text x="${d.lblTemp.x}" y="${d.lblTemp.y + 24}" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="800" class="halo">Tempelhof Airfield</text>

            <g transform="translate(20, 20)">
              <rect x="0" y="0" width="336" height="34" rx="17" fill="rgba(7,16,31,0.9)" stroke="rgba(245,200,92,0.55)" stroke-width="1.2"/>
              <text x="168" y="21" text-anchor="middle" fill="#fde68a" font-size="10.2" font-weight="800" letter-spacing="1.0">FOUR-SECTOR BERLIN · 1945–1961 (OPEN · NO WALL)</text>
            </g>
            ${svgChrome({ scalePx: d.scale2km, scaleLabel: '2 km', dark: true })}
          `;
        },
      });
      console.log('✓ berlin_sectors_1948.png');

      // Plate V3-3: Reunited Germany (3 Oct 1990 – Today)
      console.log('Rendering V3 Plate 3: Reunited Germany (1990–Today)...');
      await renderPlate(browser, {
        style: makeRegionStyle(baseStyle),
        center: DE_CENTER,
        zoom: DE_ZOOM,
        bg: '#d8e3ee',
        outPath: path.join(OUT_DIR, 'berlin_germany_reunited_today.png'),
        buildOverlay: (d) => `
          <style>.haloL { paint-order: stroke; stroke: rgba(255,255,255,0.92); stroke-width: 4px; stroke-linejoin: round; }</style>
          <defs>
            <filter id="v3ShadowR" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(15,23,42,0.45)"/>
            </filter>
          </defs>
          ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}" fill="rgba(212,175,55,0.22)" stroke="#b45309" stroke-width="2.2"/>`).join('')}

          <text x="${d.lblNL.x}" y="${d.lblNL.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.2" class="haloL">NETHERLANDS</text>
          <text x="${d.lblBE.x}" y="${d.lblBE.y}" text-anchor="middle" fill="#475569" font-size="11" font-weight="700" letter-spacing="1" class="haloL">BELGIUM</text>
          <text x="${d.lblFR.x}" y="${d.lblFR.y}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">FRANCE</text>
          <text x="${d.lblPL.x}" y="${d.lblPL.y}" text-anchor="middle" fill="#475569" font-size="12.5" font-weight="700" letter-spacing="1.5" class="haloL">POLAND</text>
          <text x="${d.lblCS.x}" y="${d.lblCS.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.1" class="haloL">CZECHIA</text>

          <text x="${((d.lblBriZone.x + d.lblSovZone.x) / 2 - 20).toFixed(0)}" y="${((d.lblBriZone.y + d.lblUsZone.y) / 2 - 12).toFixed(0)}" text-anchor="middle" fill="#78350f" font-size="22" font-weight="800" letter-spacing="4" class="haloL">GERMANY</text>
          <text x="${((d.lblBriZone.x + d.lblSovZone.x) / 2 - 20).toFixed(0)}" y="${((d.lblBriZone.y + d.lblUsZone.y) / 2 + 8).toFixed(0)}" text-anchor="middle" fill="#92400e" font-size="11.5" font-weight="700" letter-spacing="1.4" class="haloL">One Reunited Country</text>

          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="14" fill="rgba(245,200,92,0.4)" stroke="#b45309" stroke-width="2.4"/>
          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="5.5" fill="#d97706" stroke="#ffffff" stroke-width="2"/>
          <g transform="translate(${d.berlin.x + 17}, ${d.berlin.y - 12})" filter="url(#v3ShadowR)">
            <rect x="0" y="0" width="166" height="24" rx="12" fill="#0f172a" stroke="#f5c85c" stroke-width="1.6"/>
            <text x="83" y="16" text-anchor="middle" fill="#fde68a" font-size="10.2" font-weight="800" letter-spacing="0.7">BERLIN · CAPITAL</text>
          </g>

          <g transform="translate(20, 20)" filter="url(#v3ShadowR)">
            <rect x="0" y="0" width="320" height="44" rx="10" fill="rgba(15,23,42,0.9)" stroke="rgba(245,200,92,0.55)" stroke-width="1.2"/>
            <text x="14" y="19" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1.1">REUNITED GERMANY · 3 OCT 1990 – TODAY</text>
            <text x="14" y="34" fill="#e2e8f0" font-size="10" font-weight="600">Inner German Border and Berlin Wall gone</text>
          </g>
          ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
        `,
      });
      console.log('✓ berlin_germany_reunited_today.png');
      return;
    }

    if (process.argv.includes('--two-states-1949')) {
      const haloL = '.haloL { paint-order: stroke; stroke: rgba(255,255,255,0.93); stroke-width: 4px; stroke-linejoin: round; }';
      const v4Shadow = `<filter id="v4Shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(15,23,42,0.45)"/></filter>`;
      console.log('Rendering Plate: Two Germanies (May–Oct 1949, No Wall yet)...');
      await renderPlate(browser, {
        style: makeRegionStyle(baseStyle),
        center: DE_CENTER,
        zoom: DE_ZOOM,
        bg: '#d8e3ee',
        outPath: path.join(OUT_DIR, 'berlin_germany_two_states_1949.png'),
        buildOverlay: (d) => `
          <style>${haloL}</style>
          <defs>
            ${v4Shadow}
            <clipPath id="v41DeClip1949">${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}"/>`).join('')}</clipPath>
          </defs>
          <g clip-path="url(#v41DeClip1949)">
            <path d="${ptsToPath(d.bri, true)}" fill="rgba(30,64,175,0.20)"/>
            <path d="${ptsToPath(d.fr, true)}" fill="rgba(30,64,175,0.20)"/>
            <path d="${ptsToPath(d.us, true)}" fill="rgba(30,64,175,0.20)"/>
            <path d="${ptsToPath(d.sov, true)}" fill="rgba(185,28,28,0.32)"/>
            <path d="${ptsToPath(d.igb)}" fill="none" stroke="#b91c1c" stroke-width="3.6"/>
            <path d="${ptsToPath(d.igb)}" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-dasharray="5 5"/>
          </g>
          ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}" fill="none" stroke="#1e293b" stroke-width="2"/>`).join('')}

          <text x="${d.lblNL.x}" y="${d.lblNL.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.2" class="haloL">NETHERLANDS</text>
          <text x="${d.lblBE.x}" y="${d.lblBE.y}" text-anchor="middle" fill="#475569" font-size="11" font-weight="700" letter-spacing="1" class="haloL">BELGIUM</text>
          <text x="${d.lblFR.x}" y="${d.lblFR.y}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">FRANCE</text>
          <text x="${d.lblPL.x}" y="${d.lblPL.y}" text-anchor="middle" fill="#475569" font-size="12.5" font-weight="700" letter-spacing="1.5" class="haloL">POLAND</text>
          <text x="${d.lblCS.x}" y="${d.lblCS.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.1" class="haloL">CZECHOSLOVAKIA</text>

          <text x="${d.lblBriZone.x + 14}" y="${d.lblBriZone.y + 42}" text-anchor="middle" fill="#1e3a8a" font-size="16" font-weight="800" letter-spacing="1.8" class="haloL">WEST GERMANY</text>
          <text x="${d.lblBriZone.x + 14}" y="${d.lblBriZone.y + 60}" text-anchor="middle" fill="#1e40af" font-size="11" font-weight="700" class="haloL">(FRG · Democracy)</text>
          <text x="${d.lblSovZone.x - 4}" y="${d.lblSovZone.y - 10}" text-anchor="middle" fill="#7f1d1d" font-size="15.5" font-weight="800" letter-spacing="1.5" class="haloL">EAST GERMANY</text>
          <text x="${d.lblSovZone.x - 4}" y="${d.lblSovZone.y + 8}" text-anchor="middle" fill="#991b1b" font-size="10.5" font-weight="700" class="haloL">(GDR · Communist)</text>

          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="13" fill="rgba(245,200,92,0.34)" stroke="#b45309" stroke-width="2.4"/>
          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="5" fill="#d97706" stroke="#ffffff" stroke-width="1.8"/>
          <g transform="translate(${d.berlin.x + 17}, ${d.berlin.y - 12})" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="196" height="24" rx="12" fill="#0f172a" stroke="#f5c85c" stroke-width="1.5"/>
            <text x="98" y="16" text-anchor="middle" fill="#fde68a" font-size="9.4" font-weight="800" letter-spacing="0.5">BERLIN · OPEN CITY (NO WALL)</text>
          </g>

          <g transform="translate(20, 20)" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="356" height="44" rx="10" fill="rgba(15,23,42,0.92)" stroke="rgba(245,200,92,0.65)" stroke-width="1.2"/>
            <text x="14" y="19" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1.1">TWO GERMANIES · MAY–OCT 1949</text>
            <text x="14" y="34" fill="#e2e8f0" font-size="10" font-weight="600">West Germany (FRG) &amp; East Germany (GDR) — No Wall yet</text>
          </g>
          ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
        `,
      });
      console.log('✓ berlin_germany_two_states_1949.png');
      return;
    }

    if (process.argv.includes('--v4-plates')) {
      const haloL = '.haloL { paint-order: stroke; stroke: rgba(255,255,255,0.93); stroke-width: 4px; stroke-linejoin: round; }';
      const v4Shadow = `<filter id="v4Shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(15,23,42,0.45)"/></filter>`;

      // V4-1: Germany 4 Occupation Zones (1945) — ZERO air corridors, ZERO 1949 labels
      console.log('Rendering V4 Plate 1: 4 Occupation Zones (July 1945)...');
      await renderPlate(browser, {
        style: makeRegionStyle(baseStyle),
        center: DE_CENTER,
        zoom: DE_ZOOM,
        bg: '#d8e3ee',
        outPath: path.join(OUT_DIR, 'berlin_germany_4zones_1945.png'),
        buildOverlay: (d) => `
          <style>${haloL}</style>
          <defs>
            ${v4Shadow}
            <clipPath id="v4DeClip1">${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}"/>`).join('')}</clipPath>
          </defs>
          <g clip-path="url(#v4DeClip1)">
            <path d="${ptsToPath(d.bri, true)}" fill="rgba(14,116,144,0.28)" stroke="#0e7490" stroke-width="1.6"/>
            <path d="${ptsToPath(d.fr, true)}" fill="rgba(99,102,241,0.27)" stroke="#4338ca" stroke-width="1.6"/>
            <path d="${ptsToPath(d.us, true)}" fill="rgba(217,119,6,0.26)" stroke="#b45309" stroke-width="1.6"/>
            <path d="${ptsToPath(d.sov, true)}" fill="rgba(220,38,38,0.28)" stroke="#991b1b" stroke-width="1.8"/>
            <path d="${ptsToPath(d.igb)}" fill="none" stroke="#991b1b" stroke-width="2.6" stroke-dasharray="7 4"/>
          </g>
          ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}" fill="none" stroke="#1e293b" stroke-width="2"/>`).join('')}

          <text x="${d.lblNL.x}" y="${d.lblNL.y}" text-anchor="middle" fill="#475569" font-size="11" font-weight="700" letter-spacing="1.2" class="haloL">NETHERLANDS</text>
          <text x="${d.lblBE.x}" y="${d.lblBE.y}" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="700" letter-spacing="1" class="haloL">BELGIUM</text>
          <text x="${d.lblFR.x}" y="${d.lblFR.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.3" class="haloL">FRANCE</text>
          <text x="${d.lblPL.x}" y="${d.lblPL.y}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">POLAND</text>
          <text x="${d.lblCS.x}" y="${d.lblCS.y}" text-anchor="middle" fill="#475569" font-size="11" font-weight="700" letter-spacing="1.1" class="haloL">CZECHOSLOVAKIA</text>

          <text x="${d.lblBriZone.x}" y="${d.lblBriZone.y}" text-anchor="middle" fill="#0e4f68" font-size="14" font-weight="800" letter-spacing="1.1" class="haloL">BRITISH</text>
          <text x="${d.lblBriZone.x}" y="${d.lblBriZone.y + 15}" text-anchor="middle" fill="#0e4f68" font-size="10.5" font-weight="700" class="haloL">Zone</text>
          <text x="${d.lblFrZone.x}" y="${d.lblFrZone.y}" text-anchor="middle" fill="#3730a3" font-size="13" font-weight="800" letter-spacing="1.0" class="haloL">FRENCH</text>
          <text x="${d.lblFrZone.x}" y="${d.lblFrZone.y + 14}" text-anchor="middle" fill="#3730a3" font-size="10" font-weight="700" class="haloL">Zone</text>
          <text x="${d.lblUsZone.x}" y="${d.lblUsZone.y}" text-anchor="middle" fill="#92400e" font-size="14" font-weight="800" letter-spacing="1.1" class="haloL">AMERICAN</text>
          <text x="${d.lblUsZone.x}" y="${d.lblUsZone.y + 15}" text-anchor="middle" fill="#92400e" font-size="10.5" font-weight="700" class="haloL">Zone</text>
          <text x="${d.lblSovZone.x + 2}" y="${d.lblSovZone.y + 24}" text-anchor="middle" fill="#7f1d1d" font-size="14.5" font-weight="800" letter-spacing="1.2" class="haloL">SOVIET ZONE</text>
          <text x="${d.lblSovZone.x + 2}" y="${d.lblSovZone.y + 39}" text-anchor="middle" fill="#7f1d1d" font-size="9.5" font-weight="700" class="haloL">Ruled by Moscow</text>

          <line x1="${d.helmstedt.x + 4}" y1="${d.berlin.y}" x2="${d.berlin.x - 14}" y2="${d.berlin.y}" stroke="#0f172a" stroke-width="1.8" stroke-dasharray="3 3"/>
          <rect x="${((d.helmstedt.x + d.berlin.x) / 2 - 48).toFixed(0)}" y="${d.berlin.y + 10}" width="96" height="19" rx="9" fill="#0f172a"/>
          <text x="${((d.helmstedt.x + d.berlin.x) / 2).toFixed(0)}" y="${d.berlin.y + 23}" text-anchor="middle" fill="#fde68a" font-size="9.2" font-weight="800">160 km inside</text>

          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="13" fill="rgba(245,200,92,0.34)" stroke="#b45309" stroke-width="2.4"/>
          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="5" fill="#d97706" stroke="#ffffff" stroke-width="1.8"/>
          <g transform="translate(${d.berlin.x + 17}, ${d.berlin.y - 12})" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="166" height="24" rx="12" fill="#0f172a" stroke="#f5c85c" stroke-width="1.5"/>
            <text x="83" y="16" text-anchor="middle" fill="#fde68a" font-size="9.8" font-weight="800" letter-spacing="0.6">BERLIN · 4 SECTORS</text>
          </g>

          <g transform="translate(20, 20)" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="340" height="44" rx="10" fill="rgba(15,23,42,0.9)" stroke="rgba(245,200,92,0.55)" stroke-width="1.2"/>
            <text x="14" y="19" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1.1">OCCUPIED GERMANY · JULY 1945</text>
            <text x="14" y="34" fill="#e2e8f0" font-size="10" font-weight="600">4 Zones + Berlin split 4 ways inside Soviet Zone (No Wall)</text>
          </g>
          ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
        `,
      });
      console.log('✓ berlin_germany_4zones_1945.png');

      // V4-2: June 1948 Blockade (land & canal routes cut at Helmstedt — ZERO air corridors yet!)
      console.log('Rendering V4 Plate 2: Stalin Blockade (24 June 1948)...');
      await renderPlate(browser, {
        style: makeRegionStyle(baseStyle),
        center: DE_CENTER,
        zoom: DE_ZOOM,
        bg: '#d8e3ee',
        outPath: path.join(OUT_DIR, 'berlin_blockade_1948.png'),
        buildOverlay: (d) => `
          <style>${haloL}</style>
          <defs>
            ${v4Shadow}
            <clipPath id="v4DeClip2">${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}"/>`).join('')}</clipPath>
          </defs>
          <g clip-path="url(#v4DeClip2)">
            <path d="${ptsToPath(d.bri, true)}" fill="rgba(14,116,144,0.20)"/>
            <path d="${ptsToPath(d.fr, true)}" fill="rgba(99,102,241,0.18)"/>
            <path d="${ptsToPath(d.us, true)}" fill="rgba(217,119,6,0.18)"/>
            <path d="${ptsToPath(d.sov, true)}" fill="rgba(185,28,28,0.34)" stroke="#991b1b" stroke-width="1.8"/>
            <path d="${ptsToPath(d.igb)}" fill="none" stroke="#b91c1c" stroke-width="3.6"/>
          </g>
          ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}" fill="none" stroke="#1e293b" stroke-width="2"/>`).join('')}

          <!-- Cut road/rail/canal supply routes (solid west, faded red/cut east) -->
          <line x1="${d.hamburg.x}" y1="${d.hamburg.y}" x2="${d.helmstedt.x - 10}" y2="${d.helmstedt.y - 44}" stroke="#334155" stroke-width="3.2"/>
          <line x1="${d.hanover.x}" y1="${d.hanover.y}" x2="${d.helmstedt.x - 6}" y2="${d.helmstedt.y}" stroke="#334155" stroke-width="3.8"/>
          <line x1="${d.frankfurt.x}" y1="${d.frankfurt.y}" x2="${d.helmstedt.x - 42}" y2="${d.helmstedt.y + 84}" stroke="#334155" stroke-width="3.2"/>
          <line x1="${d.helmstedt.x}" y1="${d.helmstedt.y}" x2="${d.berlin.x - 12}" y2="${d.berlin.y}" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="5 5"/>

          <!-- Red blockade X bars -->
          ${[
            [d.helmstedt.x - 10, d.helmstedt.y - 44, 'RAIL'],
            [d.helmstedt.x - 4, d.helmstedt.y, 'ROAD'],
            [d.helmstedt.x - 42, d.helmstedt.y + 84, 'CANAL'],
          ].map(([bx, by, lbl]) => `
            <g transform="translate(${bx.toFixed(1)}, ${by.toFixed(1)})" filter="url(#v4Shadow)">
              <circle cx="0" cy="0" r="11" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
              <path d="M -4.5 -4.5 L 4.5 4.5 M 4.5 -4.5 L -4.5 4.5" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
              <text x="-16" y="4" text-anchor="end" fill="#7f1d1d" font-size="9" font-weight="800" class="haloL">${lbl} CUT</text>
            </g>
          `).join('')}

          <text x="${d.lblSovZone.x + 2}" y="${d.lblSovZone.y + 24}" text-anchor="middle" fill="#7f1d1d" font-size="14" font-weight="800" letter-spacing="1.2" class="haloL">SOVIET ZONE</text>
          <text x="${d.lblPL.x + 36}" y="${d.lblPL.y + 38}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">POLAND</text>

          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="16" fill="rgba(220,38,38,0.22)" stroke="#b91c1c" stroke-width="2.8"/>
          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="5" fill="#dc2626" stroke="#ffffff" stroke-width="1.8"/>
          <g transform="translate(${d.berlin.x + 19}, ${d.berlin.y - 16})" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="184" height="32" rx="10" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.5"/>
            <text x="92" y="14" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800">WEST BERLIN CUT OFF</text>
            <text x="92" y="26" text-anchor="middle" fill="#fecaca" font-size="8.6" font-weight="700">2.2M · ~36 days of food left</text>
          </g>

          <g transform="translate(20, 20)" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="356" height="44" rx="10" fill="rgba(15,23,42,0.92)" stroke="rgba(239,68,68,0.75)" stroke-width="1.3"/>
            <text x="14" y="19" fill="#fca5a5" font-size="10.5" font-weight="800" letter-spacing="1.1">24 JUNE 1948 · STALIN&apos;S BLOCKADE</text>
            <text x="14" y="34" fill="#e2e8f0" font-size="10" font-weight="600">All roads, railways &amp; canals into West Berlin sealed</text>
          </g>
          ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
        `,
      });
      console.log('✓ berlin_blockade_1948.png');

      // V4-3: Airlift Corridors (26 June 1948) — same Germany camera, ZERO 1949 label
      console.log('Rendering V4 Plate 3: 3 Allied Air Corridors (1948–49)...');
      await renderPlate(browser, {
        style: makeRegionStyle(baseStyle),
        center: DE_CENTER,
        zoom: DE_ZOOM,
        bg: '#d8e3ee',
        outPath: path.join(OUT_DIR, 'berlin_airlift_corridors_1948.png'),
        buildOverlay: (d) => `
          <style>${haloL}</style>
          <defs>
            ${v4Shadow}
            <clipPath id="v4DeClip3">${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}"/>`).join('')}</clipPath>
          </defs>
          <g clip-path="url(#v4DeClip3)">
            <path d="${ptsToPath(d.bri, true)}" fill="rgba(14,116,144,0.20)"/>
            <path d="${ptsToPath(d.fr, true)}" fill="rgba(99,102,241,0.18)"/>
            <path d="${ptsToPath(d.us, true)}" fill="rgba(217,119,6,0.18)"/>
            <path d="${ptsToPath(d.sov, true)}" fill="rgba(185,28,28,0.30)" stroke="#991b1b" stroke-width="1.6"/>
            <path d="${ptsToPath(d.igb)}" fill="none" stroke="#991b1b" stroke-width="2.8" stroke-dasharray="6 4"/>
          </g>
          ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}" fill="none" stroke="#1e293b" stroke-width="2"/>`).join('')}

          ${[
            [d.hamburg, d.tegel, 'Northern (Hamburg)', -12],
            [d.hanover, d.gatow, 'Central (Hanover)', 16],
            [d.frankfurt, d.tempelhof, 'Southern (Frankfurt)', 16],
          ].map(([a, b, lbl, dy]) => `
            <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgba(245,200,92,0.52)" stroke-width="18" stroke-linecap="round"/>
            <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#92400e" stroke-width="2.3" stroke-dasharray="7 4"/>
            <circle cx="${a.x}" cy="${a.y}" r="5" fill="#0f172a" stroke="#f5c85c" stroke-width="2.2"/>
            <text x="${((a.x + b.x) / 2).toFixed(0)}" y="${((a.y + b.y) / 2 + dy).toFixed(0)}" text-anchor="middle" fill="#78350f" font-size="9.6" font-weight="800" class="haloL">${lbl}</text>
          `).join('')}

          <text x="${d.lblSovZone.x + 2}" y="${d.lblSovZone.y + 24}" text-anchor="middle" fill="#7f1d1d" font-size="13.5" font-weight="800" letter-spacing="1.2" class="haloL">SOVIET ZONE</text>
          <text x="${d.lblPL.x}" y="${d.lblPL.y}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">POLAND</text>

          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="14" fill="rgba(245,200,92,0.38)" stroke="#b45309" stroke-width="2.4"/>
          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="5" fill="#d97706" stroke="#ffffff" stroke-width="1.8"/>
          <g transform="translate(${d.berlin.x + 17}, ${d.berlin.y - 16})" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="174" height="32" rx="10" fill="#0f172a" stroke="#f5c85c" stroke-width="1.5"/>
            <text x="87" y="14" text-anchor="middle" fill="#fde68a" font-size="9.8" font-weight="800">WEST BERLIN AIRBRIDGE</text>
            <text x="87" y="26" text-anchor="middle" fill="#e2e8f0" font-size="8.6" font-weight="600">Tempelhof · Gatow · Tegel</text>
          </g>

          <g transform="translate(20, 20)" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="356" height="44" rx="10" fill="rgba(15,23,42,0.92)" stroke="rgba(245,200,92,0.65)" stroke-width="1.3"/>
            <text x="14" y="19" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1.1">26 JUNE 1948 · THE ALLIED AIRLIFT</text>
            <text x="14" y="34" fill="#e2e8f0" font-size="10" font-weight="600">3 × 32 km air corridors · 277,000 flights · 2.3M tonnes</text>
          </g>
          ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
        `,
      });
      console.log('✓ berlin_airlift_corridors_1948.png');

      // V4-4: Divided Germany (1961–1989) — exact pixel-match to berlin_germany_reunited_today.png for Epilogue wipe!
      console.log('Rendering V4 Plate 4: Divided Germany (1961–1989)...');
      await renderPlate(browser, {
        style: makeRegionStyle(baseStyle),
        center: DE_CENTER,
        zoom: DE_ZOOM,
        bg: '#d8e3ee',
        outPath: path.join(OUT_DIR, 'berlin_germany_divided_1961.png'),
        buildOverlay: (d) => `
          <style>${haloL}</style>
          <defs>
            ${v4Shadow}
            <clipPath id="v4DeClip4">${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}"/>`).join('')}</clipPath>
          </defs>
          <g clip-path="url(#v4DeClip4)">
            <path d="${ptsToPath(d.bri, true)}" fill="rgba(30,64,175,0.20)"/>
            <path d="${ptsToPath(d.fr, true)}" fill="rgba(30,64,175,0.20)"/>
            <path d="${ptsToPath(d.us, true)}" fill="rgba(30,64,175,0.20)"/>
            <path d="${ptsToPath(d.sov, true)}" fill="rgba(185,28,28,0.32)"/>
            <path d="${ptsToPath(d.igb)}" fill="none" stroke="#b91c1c" stroke-width="4"/>
            <path d="${ptsToPath(d.igb)}" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-dasharray="5 5"/>
          </g>
          ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}" fill="none" stroke="#1e293b" stroke-width="2"/>`).join('')}

          <text x="${d.lblNL.x}" y="${d.lblNL.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.2" class="haloL">NETHERLANDS</text>
          <text x="${d.lblBE.x}" y="${d.lblBE.y}" text-anchor="middle" fill="#475569" font-size="11" font-weight="700" letter-spacing="1" class="haloL">BELGIUM</text>
          <text x="${d.lblFR.x}" y="${d.lblFR.y}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">FRANCE</text>
          <text x="${d.lblPL.x}" y="${d.lblPL.y}" text-anchor="middle" fill="#475569" font-size="12.5" font-weight="700" letter-spacing="1.5" class="haloL">POLAND</text>
          <text x="${d.lblCS.x}" y="${d.lblCS.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.1" class="haloL">CZECHOSLOVAKIA</text>

          <text x="${d.lblBriZone.x + 14}" y="${d.lblBriZone.y + 42}" text-anchor="middle" fill="#1e3a8a" font-size="16" font-weight="800" letter-spacing="1.8" class="haloL">WEST GERMANY</text>
          <text x="${d.lblBriZone.x + 14}" y="${d.lblBriZone.y + 60}" text-anchor="middle" fill="#1e40af" font-size="11" font-weight="700" class="haloL">(FRG · Democracy)</text>
          <text x="${d.lblSovZone.x - 4}" y="${d.lblSovZone.y - 10}" text-anchor="middle" fill="#7f1d1d" font-size="15.5" font-weight="800" letter-spacing="1.5" class="haloL">EAST GERMANY</text>
          <text x="${d.lblSovZone.x - 4}" y="${d.lblSovZone.y + 8}" text-anchor="middle" fill="#991b1b" font-size="10.5" font-weight="700" class="haloL">(GDR · Communist)</text>

          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="14" fill="rgba(30,64,175,0.28)" stroke="#dc2626" stroke-width="3.2"/>
          <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="4.8" fill="#1e40af" stroke="#ffffff" stroke-width="1.6"/>
          <g transform="translate(${d.berlin.x + 17}, ${d.berlin.y - 12})" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="166" height="24" rx="12" fill="#0f172a" stroke="#f87171" stroke-width="1.6"/>
            <text x="83" y="16" text-anchor="middle" fill="#fecaca" font-size="9.6" font-weight="800" letter-spacing="0.6">BERLIN · 155 KM WALL</text>
          </g>

          <g transform="translate(20, 20)" filter="url(#v4Shadow)">
            <rect x="0" y="0" width="320" height="44" rx="10" fill="rgba(15,23,42,0.92)" stroke="rgba(239,68,68,0.65)" stroke-width="1.2"/>
            <text x="14" y="19" fill="#fca5a5" font-size="10.5" font-weight="800" letter-spacing="1.1">DIVIDED GERMANY · 1961–1989</text>
            <text x="14" y="34" fill="#e2e8f0" font-size="10" font-weight="600">Two states, fortified border &amp; walled West Berlin</text>
          </g>
          ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
        `,
      });
      console.log('✓ berlin_germany_divided_1961.png');

      // V4-5: Real Central Berlin Ghost Stations Map (U6, U8 & Nord-Süd S-Bahn beneath East Berlin!)
      console.log('Rendering V4 Plate 5: Real Berlin Ghost Stations Map (U6 / U8 / S-Bahn)...');
      await renderPlate(browser, {
        style: makeDarkBerlinStyle(baseStyle, { sectors: false }),
        center: [13.394, 52.523],
        zoom: 12.15,
        outPath: path.join(OUT_DIR, 'berlin_ghost_stations_map.png'),
        buildOverlay: (d) => {
          const g = d.ghostData;
          const wallLine = ptsToPath(d.innerWall);
          return `
            <style>.haloG { paint-order: stroke; stroke: #07101f; stroke-width: 4.5px; stroke-linejoin: round; }</style>
            <defs>
              <filter id="gGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <!-- East Berlin subtle tint -->
            <path d="${wallLine} L ${WIDTH + 40} ${HEIGHT + 40} L ${WIDTH + 40} -40 Z" fill="rgba(185,28,28,0.22)" stroke="none"/>
            <!-- Berlin Wall surface border -->
            <path d="${wallLine}" fill="none" stroke="rgba(248,113,113,0.45)" stroke-width="9" filter="url(#gGlow)"/>
            <path d="${wallLine}" fill="none" stroke="#ef4444" stroke-width="3.2"/>
            <path d="${wallLine}" fill="none" stroke="#fef2f2" stroke-width="1" stroke-dasharray="4 4"/>

            <!-- Real U6 (blue), U8 (cyan), Nord-Süd S-Bahn (gold): solid in West, dashed underground in East -->
            <path d="${ptsToPath(g.u6West1)}" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-linecap="round"/>
            <path d="${ptsToPath(g.u6East)}" fill="none" stroke="#60a5fa" stroke-width="4.2" stroke-dasharray="7 6" stroke-linecap="round" opacity="0.92"/>
            <path d="${ptsToPath(g.u6West2)}" fill="none" stroke="#3b82f6" stroke-width="4.2" stroke-linecap="round"/>

            <path d="${ptsToPath(g.u8West1)}" fill="none" stroke="#06b6d4" stroke-width="4.2" stroke-linecap="round"/>
            <path d="${ptsToPath(g.u8East)}" fill="none" stroke="#22d3ee" stroke-width="4.2" stroke-dasharray="7 6" stroke-linecap="round" opacity="0.92"/>
            <path d="${ptsToPath(g.u8West2)}" fill="none" stroke="#06b6d4" stroke-width="4.2" stroke-linecap="round"/>

            <path d="${ptsToPath(g.sbahnW1)}" fill="none" stroke="#eab308" stroke-width="4.2" stroke-linecap="round"/>
            <path d="${ptsToPath(g.sbahnE)}" fill="none" stroke="#fde047" stroke-width="4.2" stroke-dasharray="7 6" stroke-linecap="round" opacity="0.92"/>
            <path d="${ptsToPath(g.sbahnW2)}" fill="none" stroke="#eab308" stroke-width="4.2" stroke-linecap="round"/>

            <!-- Open West Berlin stations (solid white dot) -->
            ${[
              [g.stGesund, 'Gesundbrunnen', 10, -6, 'start'],
              [g.stKoch, 'Kochstraße', 10, 4, 'start'],
              [g.stMoritz, 'Moritzplatz', 10, 4, 'start'],
              [g.stAnhalter, 'Anhalter Bhf.', 10, 4, 'start'],
            ].map(([pt, lbl, dx, dy, anc]) => `
              <circle cx="${pt.x}" cy="${pt.y}" r="5.5" fill="#10b981" stroke="#ffffff" stroke-width="1.8"/>
              <text x="${pt.x + dx}" y="${pt.y + dy}" text-anchor="${anc}" fill="#a7f3d0" font-size="9.5" font-weight="700" class="haloG">${lbl}</text>
            `).join('')}

            <!-- Sealed Ghost Stations inside East Berlin (hollow red-ring dark dot) -->
            ${[
              [g.stNordbahnhof, 'Nordbahnhof', 12, -2, 'start'],
              [g.stBernauer, 'Bernauer Str.', 12, 4, 'start'],
              [g.stRosenthal, 'Rosenthaler Pl.', 12, 4, 'start'],
              [g.stAlex, 'Alexanderplatz', 12, 4, 'start'],
              [g.stJannowitz, 'Jannowitzbrücke', 12, 4, 'start'],
              [g.stOranien, 'Oranienburger Tor', -12, 3, 'end'],
              [g.stFranz, 'Französische Str.', 12, 4, 'start'],
              [g.stStadtmitte, 'STADTMITTE', 12, 4, 'start'],
              [g.stPotsdamer, 'POTSDAMER PLATZ', -12, 4, 'end'],
            ].map(([pt, lbl, dx, dy, anc]) => {
              const big = lbl === 'STADTMITTE' || lbl === 'POTSDAMER PLATZ';
              return `
                <circle cx="${pt.x}" cy="${pt.y}" r="${big ? 7.2 : 5.6}" fill="#0f172a" stroke="#f87171" stroke-width="${big ? 2.6 : 2.2}"/>
                <text x="${pt.x + dx}" y="${pt.y + dy}" text-anchor="${anc}" fill="${big ? '#fde68a' : '#fecaca'}" font-size="${big ? 11.2 : 9.4}" font-weight="800" class="haloG">${lbl}</text>
              `;
            }).join('')}

            <!-- Friedrichstraße (Border Crossing exception!) -->
            <circle cx="${g.stFriedr.x}" cy="${g.stFriedr.y}" r="6.8" fill="#f59e0b" stroke="#ffffff" stroke-width="2"/>
            <text x="${g.stFriedr.x + 12}" y="${g.stFriedr.y + 4}" text-anchor="start" fill="#fef3c7" font-size="9.8" font-weight="800" class="haloG">Friedrichstraße (Crossing)</text>

            <!-- Geography labels -->
            <text x="${d.ghostData.lblEastB.x + 120}" y="${d.ghostData.lblEastB.y - 36}" text-anchor="middle" fill="#fca5a5" font-size="14" font-weight="800" letter-spacing="2.2" class="haloG">EAST BERLIN</text>
            <text x="${d.ghostData.lblEastB.x + 120}" y="${d.ghostData.lblEastB.y - 20}" text-anchor="middle" fill="#fecaca" font-size="9.6" font-weight="700" class="haloG">Stations Sealed Above Ground</text>
            <text x="${d.ghostData.lblWestSW.x - 160}" y="${d.ghostData.lblWestSW.y + 8}" text-anchor="middle" fill="#cbd5e1" font-size="14" font-weight="800" letter-spacing="2.2" class="haloG">WEST BERLIN</text>
            <text x="${d.ghostData.lblWestSW.x - 160}" y="${d.ghostData.lblWestSW.y + 24}" text-anchor="middle" fill="#94a3b8" font-size="9.4" font-weight="700" class="haloG">Trains Run Non-Stop Below East</text>
            <text x="${d.ghostData.lblSpreeG.x - 65}" y="${d.ghostData.lblSpreeG.y + 8}" text-anchor="end" fill="#7dd3fc" font-size="9.5" font-weight="700" class="haloG">River Spree</text>

            <!-- Title & Legend Card -->
            <g transform="translate(20, 20)">
              <rect x="0" y="0" width="356" height="96" rx="12" fill="rgba(7,16,31,0.92)" stroke="rgba(245,200,92,0.55)" stroke-width="1.2"/>
              <text x="16" y="22" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1">GEISTERBAHNHÖFE · GHOST STATIONS (1961–1989)</text>
              <text x="16" y="38" fill="#cbd5e1" font-size="9.4" font-weight="600">West Berlin trains running non-stop beneath East Berlin</text>
              <line x1="16" y1="54" x2="40" y2="54" stroke="#60a5fa" stroke-width="3.6" stroke-dasharray="5 3"/><text x="48" y="57" fill="#bfdbfe" font-size="9.2" font-weight="700">U6</text>
              <line x1="78" y1="54" x2="102" y2="54" stroke="#22d3ee" stroke-width="3.6" stroke-dasharray="5 3"/><text x="110" y="57" fill="#a5f3fc" font-size="9.2" font-weight="700">U8</text>
              <line x1="140" y1="54" x2="164" y2="54" stroke="#fde047" stroke-width="3.6" stroke-dasharray="5 3"/><text x="172" y="57" fill="#fef08a" font-size="9.2" font-weight="700">Nord-Süd S-Bahn</text>
              <circle cx="22" cy="76" r="4.8" fill="#0f172a" stroke="#f87171" stroke-width="2"/><text x="34" y="79" fill="#fecaca" font-size="9.1" font-weight="700">Sealed Ghost Station</text>
              <circle cx="158" cy="76" r="4.8" fill="#10b981" stroke="#ffffff" stroke-width="1.5"/><text x="170" y="79" fill="#a7f3d0" font-size="9.1" font-weight="700">Open (West)</text>
              <line x1="242" y1="76" x2="262" y2="76" stroke="#ef4444" stroke-width="3"/><text x="270" y="79" fill="#fca5a5" font-size="9.1" font-weight="700">Berlin Wall</text>
            </g>
            ${svgChrome({ scalePx: d.ghostData.scale1km, scaleLabel: '1 km', dark: true })}
          `;
        },
      });
      console.log('✓ berlin_ghost_stations_map.png');
      return;
    }

    let deData = null;
    let wallData = null;
    if (process.argv.includes('--only-6')) {
      // Skip directly to Plate 6
    } else {
    console.log('Rendering Plate 1: Divided Germany (1945–49) & 3 Air Corridors...');
    deData = await renderPlate(browser, {
      style: makeRegionStyle(baseStyle),
      center: DE_CENTER,
      zoom: DE_ZOOM,
      bg: '#d8e3ee',
      outPath: path.join(OUT_DIR, 'berlin_germany_1945_49.png'),
      buildOverlay: (d) => `
        <style>
          .haloL { paint-order: stroke; stroke: rgba(255,255,255,0.92); stroke-width: 4px; stroke-linejoin: round; }
          .haloD { paint-order: stroke; stroke: #0f172a; stroke-width: 4px; stroke-linejoin: round; }
        </style>
        <defs>
          <filter id="bShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(15,23,42,0.5)"/>
          </filter>
          <clipPath id="deClip">
            ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}"/>`).join('')}
          </clipPath>
        </defs>
        <!-- Occupation Zones clipped cleanly to true 1945 German coastline & borders -->
        <g clip-path="url(#deClip)">
          <path d="${ptsToPath(d.sov, true)}" fill="rgba(220,38,38,0.28)" stroke="rgba(153,27,27,0.75)" stroke-width="1.2"/>
          <path d="${ptsToPath(d.bri, true)}" fill="rgba(14,116,144,0.22)" stroke="rgba(14,116,144,0.55)" stroke-width="1.2"/>
          <path d="${ptsToPath(d.us, true)}" fill="rgba(217,119,6,0.22)" stroke="rgba(180,83,9,0.55)" stroke-width="1.2"/>
          <path d="${ptsToPath(d.fr, true)}" fill="rgba(79,70,229,0.20)" stroke="rgba(67,56,202,0.5)" stroke-width="1.2"/>
          <!-- Inner German Border -->
          <path d="${ptsToPath(d.igb)}" fill="none" stroke="#991b1b" stroke-width="3.2" stroke-dasharray="8 4"/>
        </g>

        <!-- Clean Country Context Labels (zero collision) -->
        <text x="${d.lblNL.x}" y="${d.lblNL.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.2" class="haloL">NETHERLANDS</text>
        <text x="${d.lblBE.x}" y="${d.lblBE.y}" text-anchor="middle" fill="#475569" font-size="11" font-weight="700" letter-spacing="1" class="haloL">BELGIUM</text>
        <text x="${d.lblFR.x}" y="${d.lblFR.y}" text-anchor="middle" fill="#475569" font-size="12" font-weight="700" letter-spacing="1.4" class="haloL">FRANCE</text>
        <text x="${d.lblPL.x}" y="${d.lblPL.y}" text-anchor="middle" fill="#475569" font-size="12.5" font-weight="700" letter-spacing="1.5" class="haloL">POLAND</text>
        <text x="${d.lblCS.x}" y="${d.lblCS.y}" text-anchor="middle" fill="#475569" font-size="11.5" font-weight="700" letter-spacing="1.1" class="haloL">CZECHOSLOVAKIA</text>

        <!-- 3 Allied Air Corridors (32 km wide each, converging on West Berlin) -->
        <line x1="${d.hamburg.x}" y1="${d.hamburg.y}" x2="${d.berlin.x}" y2="${d.berlin.y}" stroke="rgba(255,255,255,0.65)" stroke-width="16" stroke-linecap="round"/>
        <line x1="${d.hamburg.x}" y1="${d.hamburg.y}" x2="${d.berlin.x}" y2="${d.berlin.y}" stroke="#0284c7" stroke-width="2.6" stroke-dasharray="6 4"/>
        <line x1="${d.hanover.x}" y1="${d.hanover.y}" x2="${d.berlin.x}" y2="${d.berlin.y}" stroke="rgba(255,255,255,0.65)" stroke-width="16" stroke-linecap="round"/>
        <line x1="${d.hanover.x}" y1="${d.hanover.y}" x2="${d.berlin.x}" y2="${d.berlin.y}" stroke="#0284c7" stroke-width="2.6" stroke-dasharray="6 4"/>
        <line x1="${d.frankfurt.x}" y1="${d.frankfurt.y}" x2="${d.berlin.x}" y2="${d.berlin.y}" stroke="rgba(255,255,255,0.65)" stroke-width="16" stroke-linecap="round"/>
        <line x1="${d.frankfurt.x}" y1="${d.frankfurt.y}" x2="${d.berlin.x}" y2="${d.berlin.y}" stroke="#0284c7" stroke-width="2.6" stroke-dasharray="6 4"/>

        <!-- 160 km measure line from Helmstedt to Berlin -->
        <line x1="${d.helmstedt.x}" y1="${d.helmstedt.y}" x2="${d.berlin.x}" y2="${d.berlin.y}" stroke="#b45309" stroke-width="1.8" stroke-dasharray="3 3" opacity="0.8"/>
        <rect x="${((d.helmstedt.x + d.berlin.x) / 2 - 44).toFixed(0)}" y="${((d.helmstedt.y + d.berlin.y) / 2 + 10).toFixed(0)}" width="88" height="19" rx="9" fill="#0f172a" stroke="#f5c85c" stroke-width="1.2"/>
        <text x="${((d.helmstedt.x + d.berlin.x) / 2).toFixed(0)}" y="${((d.helmstedt.y + d.berlin.y) / 2 + 23).toFixed(0)}" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="800">160 km East</text>

        <!-- Air Hub Dots -->
        ${[
          { pt: d.hamburg, lbl: 'Hamburg', dx: -8, dy: -10, a: 'end' },
          { pt: d.hanover, lbl: 'Hanover', dx: -10, dy: 4, a: 'end' },
          { pt: d.frankfurt, lbl: 'Frankfurt', dx: -10, dy: 4, a: 'end' },
        ].map((c) => `
          <circle cx="${c.pt.x}" cy="${c.pt.y}" r="4.5" fill="#0284c7" stroke="#ffffff" stroke-width="1.8"/>
          <text x="${c.pt.x + c.dx}" y="${c.pt.y + c.dy}" text-anchor="${c.a}" fill="#0f172a" font-size="11" font-weight="800" class="haloL">${c.lbl}</text>
        `).join('')}

        <!-- Zone Labels -->
        <text x="${d.lblSovZone.x}" y="${d.lblSovZone.y}" text-anchor="middle" fill="#7f1d1d" font-size="13" font-weight="800" letter-spacing="1.4" class="haloL">SOVIET ZONE</text>
        <text x="${d.lblSovZone.x}" y="${d.lblSovZone.y + 15}" text-anchor="middle" fill="#991b1b" font-size="10" font-weight="700" class="haloL">(East Germany · 1949)</text>

        <text x="${d.lblBriZone.x}" y="${d.lblBriZone.y}" text-anchor="middle" fill="#155e75" font-size="12" font-weight="800" letter-spacing="1.1" class="haloL">BRITISH ZONE</text>
        <text x="${d.lblUsZone.x}" y="${d.lblUsZone.y}" text-anchor="middle" fill="#92400e" font-size="12" font-weight="800" letter-spacing="1.1" class="haloL">AMERICAN ZONE</text>
        <text x="${d.lblFrZone.x}" y="${d.lblFrZone.y}" text-anchor="middle" fill="#3730a3" font-size="11" font-weight="800" letter-spacing="0.9" class="haloL">FRENCH</text>
        <text x="${d.lblFrZone.x}" y="${d.lblFrZone.y + 13}" text-anchor="middle" fill="#3730a3" font-size="11" font-weight="800" letter-spacing="0.9" class="haloL">ZONE</text>

        <!-- Highlight West Berlin island -->
        <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="14" fill="rgba(245,200,92,0.34)" stroke="#b45309" stroke-width="2.4"/>
        <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="6" fill="#d97706" stroke="#ffffff" stroke-width="2"/>
        <g transform="translate(${d.berlin.x + 18}, ${d.berlin.y - 12})" filter="url(#bShadow)">
          <rect x="0" y="0" width="128" height="24" rx="12" fill="#0f172a" stroke="#f5c85c" stroke-width="1.8"/>
          <text x="64" y="16" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800" letter-spacing="0.6">WEST BERLIN</text>
        </g>

        <!-- Compact Legend -->
        <g transform="translate(20, 20)" filter="url(#bShadow)">
          <rect x="0" y="0" width="234" height="58" rx="10" fill="rgba(15,23,42,0.9)" stroke="rgba(245,200,92,0.45)" stroke-width="1.2"/>
          <text x="14" y="21" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1.1">DIVIDED GERMANY (1945–49)</text>
          <line x1="14" y1="34" x2="36" y2="34" stroke="#991b1b" stroke-width="3" stroke-dasharray="5 3"/>
          <text x="44" y="38" fill="#e2e8f0" font-size="10" font-weight="600">Inner German Border</text>
          <line x1="14" y1="49" x2="36" y2="49" stroke="#38bdf8" stroke-width="2.6" stroke-dasharray="5 3"/>
          <text x="44" y="52" fill="#e2e8f0" font-size="10" font-weight="600">3 Allied Air Corridors (32 km wide)</text>
        </g>

        ${svgChrome({ scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
      `,
    });
    console.log('✓ berlin_germany_1945_49.png', 'regionAnchor=', deData.berlinPct);

    const only16 = process.argv.includes('--only-1-6');
    if (!only16) {
    // 2. Modern Central Berlin (pixel-locked base — reusable for Weimar & Nazi Berlin chapter!)
    console.log('Rendering Plate 2: Modern Central Berlin...');
    await renderPlate(browser, {
      style: makeModernBerlinStyle(baseStyle),
      center: BERLIN_CENTER,
      zoom: BERLIN_ZOOM,
      bg: '#f8fafc',
      outPath: path.join(OUT_DIR, 'berlin_modern_base.png'),
      buildOverlay: (d) => svgChrome({ scalePx: d.scale2km, scaleLabel: '2 km', dark: false }),
    });
    console.log('✓ berlin_modern_base.png');

    // 3. 4-Sector Berlin (1945) — pixel-locked to Modern Central Berlin (hidePins: true)
    console.log('Rendering Plate 3: 4-Sector Berlin (1945)...');
    await renderPlate(browser, {
      style: makeDarkBerlinStyle(baseStyle, { sectors: true }),
      center: BERLIN_CENTER,
      zoom: BERLIN_ZOOM,
      outPath: path.join(OUT_DIR, 'berlin_sectors_1945.png'),
      buildOverlay: (d) => {
        const wallLine = ptsToPath(d.innerWall);
        const fbLine = ptsToPath(d.fbBorder);
        const busLine = ptsToPath(d.busBorder);
        return `
          <style>.halo { paint-order: stroke; stroke: #07101f; stroke-width: 4.5px; stroke-linejoin: round; }</style>
          <!-- East Berlin Soviet Sector Tint -->
          <path d="${wallLine} L ${WIDTH + 40} ${HEIGHT + 40} L ${WIDTH + 40} -40 Z" fill="rgba(220,38,38,0.16)" stroke="none"/>
          <!-- West Berlin Sector Borders -->
          <path d="${fbLine}" fill="none" stroke="rgba(165,180,252,0.8)" stroke-width="2.6" stroke-dasharray="8 6"/>
          <path d="${busLine}" fill="none" stroke="rgba(251,191,36,0.82)" stroke-width="2.6" stroke-dasharray="8 6"/>
          <path d="${wallLine}" fill="none" stroke="rgba(248,250,252,0.85)" stroke-width="3" stroke-dasharray="10 5"/>

          <!-- Labels -->
          <text x="${d.lblFrench.x}" y="${d.lblFrench.y}" text-anchor="middle" fill="#c7d2fe" font-size="14" font-weight="800" letter-spacing="2" class="halo">FRENCH SECTOR</text>
          <text x="${d.lblFrench.x}" y="${d.lblFrench.y + 16}" text-anchor="middle" fill="#a5b4fc" font-size="10.5" font-weight="700" class="halo">Wedding · Reinickendorf</text>

          <text x="${d.lblBritish.x}" y="${d.lblBritish.y}" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="800" letter-spacing="2" class="halo">BRITISH SECTOR</text>
          <text x="${d.lblBritish.x}" y="${d.lblBritish.y + 16}" text-anchor="middle" fill="#bae6fd" font-size="10.5" font-weight="700" class="halo">Tiergarten · Charlottenburg</text>

          <text x="${d.lblUS.x}" y="${d.lblUS.y}" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="800" letter-spacing="2" class="halo">AMERICAN SECTOR</text>
          <text x="${d.lblUS.x}" y="${d.lblUS.y + 16}" text-anchor="middle" fill="#fcd34d" font-size="10.5" font-weight="700" class="halo">Kreuzberg · Tempelhof</text>

          <text x="${d.lblSoviet.x}" y="${d.lblSoviet.y}" text-anchor="middle" fill="#fca5a5" font-size="15" font-weight="800" letter-spacing="2.2" class="halo">SOVIET SECTOR</text>
          <text x="${d.lblSoviet.x}" y="${d.lblSoviet.y + 16}" text-anchor="middle" fill="#fecaca" font-size="10.5" font-weight="700" class="halo">Mitte · Prenzlauer Berg · Friedrichshain</text>

          <!-- Top-left badge -->
          <g transform="translate(20, 20)">
            <rect x="0" y="0" width="262" height="32" rx="16" fill="rgba(7,16,31,0.88)" stroke="rgba(245,200,92,0.5)" stroke-width="1.2"/>
            <text x="131" y="20" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800" letter-spacing="1.2">FOUR-SECTOR BERLIN · 1945–1961</text>
          </g>
          ${svgChrome({ scalePx: d.scale2km, scaleLabel: '2 km', dark: true })}
        `;
      },
    });
    console.log('✓ berlin_sectors_1945.png');

    // 4. 1961–89 Berlin Wall Base Map (locatorImage + wall_1961)
    console.log('Rendering Plate 4: 1961–89 Berlin Wall Central Map...');
    wallData = await renderPlate(browser, {
      style: makeDarkBerlinStyle(baseStyle, { sectors: false }),
      center: BERLIN_CENTER,
      zoom: BERLIN_ZOOM,
      outPath: path.join(OUT_DIR, 'berlin_wall_1961.png'),
      buildOverlay: (d) => {
        const wallLine = ptsToPath(d.innerWall);
        return `
          <style>.halo { paint-order: stroke; stroke: #07101f; stroke-width: 4.5px; stroke-linejoin: round; }</style>
          <defs>
            <filter id="wallGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <!-- East Berlin tint -->
          <path d="${wallLine} L ${WIDTH + 40} ${HEIGHT + 40} L ${WIDTH + 40} -40 Z" fill="rgba(185,28,28,0.20)" stroke="none"/>
          <!-- Death strip glow -->
          <path d="${wallLine}" fill="none" stroke="rgba(248,113,113,0.45)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" filter="url(#wallGlow)"/>
          <!-- Concrete Wall line -->
          <path d="${wallLine}" fill="none" stroke="#ef4444" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${wallLine}" fill="none" stroke="#fef2f2" stroke-width="1.2" stroke-dasharray="5 5" opacity="0.88"/>

          <!-- Secondary East Side Gallery marker -->
          <circle cx="${d.esg.x}" cy="${d.esg.y}" r="4.5" fill="#f5c85c" stroke="#0b1220" stroke-width="1.6"/>
          <text x="${d.esg.x + 10}" y="${d.esg.y + 4}" fill="#fde68a" font-size="10.2" font-weight="700" class="halo">East Side Gallery</text>

          <!-- Curated Cold War geography labels -->
          <text x="${d.lblSoviet.x + 8}" y="${d.lblSoviet.y - 6}" text-anchor="middle" fill="#fca5a5" font-size="14" font-weight="800" letter-spacing="2.2" class="halo">EAST BERLIN</text>
          <text x="${d.lblSoviet.x + 8}" y="${d.lblSoviet.y + 10}" text-anchor="middle" fill="#fecaca" font-size="9.8" font-weight="700" opacity="0.88" class="halo">Soviet Sector (Capital of GDR)</text>

          <text x="${d.lblBritish.x - 16}" y="${d.lblBritish.y - 16}" text-anchor="middle" fill="#cbd5e1" font-size="14" font-weight="800" letter-spacing="2.2" class="halo">WEST BERLIN</text>
          <text x="${d.lblBritish.x - 16}" y="${d.lblBritish.y}" text-anchor="middle" fill="#94a3b8" font-size="9.8" font-weight="700" class="halo">US · British · French Sectors</text>

          <text x="${d.lblSpree.x - 14}" y="${d.lblSpree.y + 3}" text-anchor="end" fill="#7dd3fc" font-size="9.5" font-weight="700" opacity="0.85" class="halo">River Spree</text>
          <text x="${d.lblTemp.x}" y="${d.lblTemp.y + 24}" text-anchor="middle" fill="#fde68a" font-size="9.5" font-weight="700" opacity="0.88" class="halo">Tempelhof Airfield</text>

          <!-- Legend -->
          <g transform="translate(20, 20)">
            <rect x="0" y="0" width="248" height="36" rx="18" fill="rgba(7,16,31,0.9)" stroke="rgba(239,68,68,0.6)" stroke-width="1.3"/>
            <line x1="16" y1="18" x2="42" y2="18" stroke="#ef4444" stroke-width="3.6" stroke-linecap="round"/>
            <line x1="16" y1="18" x2="42" y2="18" stroke="#fef2f2" stroke-width="1.1" stroke-dasharray="4 4"/>
            <text x="50" y="22" fill="#fecaca" font-size="10.5" font-weight="800" letter-spacing="0.8">BERLIN WALL · 1961–1989</text>
          </g>
          ${svgChrome({ scalePx: d.scale2km, scaleLabel: '2 km', dark: true })}
        `;
      },
    });
    console.log('✓ berlin_wall_1961.png');

    // 5. Full 155 km Wall Ring encircling West Berlin
    console.log('Rendering Plate 5: Full 155 km Wall Ring Around West Berlin...');
    await renderPlate(browser, {
      style: makeDarkBerlinStyle(baseStyle, { sectors: false }),
      center: RING_CENTER,
      zoom: RING_ZOOM,
      outPath: path.join(OUT_DIR, 'berlin_full_ring_1961.png'),
      buildOverlay: (d) => {
        const ring = ptsToPath(d.wbPoly, true);
        return `
          <style>.halo { paint-order: stroke; stroke: #07101f; stroke-width: 4.5px; stroke-linejoin: round; }</style>
          <defs>
            <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4.5" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <!-- East Germany backdrop tint outside West Berlin -->
          <path d="M -20 -20 H ${WIDTH + 20} V ${HEIGHT + 20} H -20 Z ${ring}" fill="rgba(185,28,28,0.18)" fill-rule="evenodd"/>
          <path d="${ring}" fill="rgba(56,189,248,0.09)" stroke="rgba(248,113,113,0.5)" stroke-width="9" filter="url(#ringGlow)"/>
          <path d="${ring}" fill="none" stroke="#ef4444" stroke-width="3.2"/>
          <path d="${ring}" fill="none" stroke="#fef2f2" stroke-width="1" stroke-dasharray="5 5"/>

          <text x="${d.lblRingCenter.x}" y="${d.lblRingCenter.y}" text-anchor="middle" fill="#f8fafc" font-size="18" font-weight="800" letter-spacing="2.5" class="halo">WEST BERLIN</text>
          <text x="${d.lblRingCenter.x}" y="${d.lblRingCenter.y + 18}" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700" class="halo">Enclosed Island · 2.2 Million Citizens</text>

          <text x="${d.lblGdrEast.x}" y="${d.lblGdrEast.y}" text-anchor="middle" fill="#fca5a5" font-size="14" font-weight="800" letter-spacing="1.8" class="halo">EAST BERLIN &amp; GDR</text>
          <text x="${d.lblGdrEast.x}" y="${d.lblGdrEast.y + 16}" text-anchor="middle" fill="#fecaca" font-size="10.5" font-weight="700" class="halo">155 km total barrier (43 km inner + 112 km outer)</text>

          <g transform="translate(22, 22)">
            <rect x="0" y="0" width="356" height="44" rx="10" fill="rgba(7,16,31,0.9)" stroke="rgba(245,200,92,0.5)" stroke-width="1.2"/>
            <text x="16" y="19" fill="#fde68a" font-size="10.5" font-weight="800" letter-spacing="1.1">THE COMPLETE 155 KM RING (1961–1989)</text>
            <text x="16" y="34" fill="#cbd5e1" font-size="10" font-weight="600">Built to seal East Germans in — surrounding West Berlin completely.</text>
          </g>
          ${svgChrome({ scalePx: d.scale5km, scaleLabel: '5 km', dark: true })}
        `;
      },
    });
    console.log('✓ berlin_full_ring_1961.png');
    }
    }

    // 6. Stop 1 Beat 1 Detailed Berlin Airlift Corridors Plate (1500x900 @2x)
    console.log('Rendering Plate 6: 1948–49 Airlift Corridors Plate...');
    await renderPlate(browser, {
      w: AIR_W,
      h: AIR_H,
      style: makeRegionStyle(baseStyle),
      center: AIR_CENTER,
      zoom: AIR_ZOOM,
      bg: '#d8e3ee',
      outPath: path.join(OUT_DIR, 'berlin_air_corridors_map.png'),
      buildOverlay: (d) => `
        <style>.haloL { paint-order: stroke; stroke: rgba(255,255,255,0.94); stroke-width: 3.5px; stroke-linejoin: round; }</style>
        <defs>
          <clipPath id="airDeClip">
            ${d.deRings.map((ring) => `<path d="${ptsToPath(ring, true)}"/>`).join('')}
          </clipPath>
        </defs>
        <g clip-path="url(#airDeClip)">
          <path d="${ptsToPath(d.sov, true)}" fill="rgba(220,38,38,0.24)" stroke="rgba(153,27,27,0.72)" stroke-width="1.2"/>
          <path d="${ptsToPath(d.igb)}" fill="none" stroke="#991b1b" stroke-width="3" stroke-dasharray="7 4"/>
        </g>
        <text x="${d.lblNL.x}" y="${d.lblNL.y}" text-anchor="middle" fill="#475569" font-size="10" font-weight="700" letter-spacing="1" class="haloL">NETHERLANDS</text>
        <text x="${d.lblPLAir.x}" y="${d.lblPLAir.y}" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="700" letter-spacing="1.1" class="haloL">POLAND</text>
        <text x="${d.lblSovZone.x - 10}" y="${d.lblSovZone.y - 34}" text-anchor="middle" fill="#7f1d1d" font-size="11" font-weight="800" letter-spacing="1" class="haloL">SOVIET ZONE</text>

        <!-- 3 Corridors -->
        <line x1="${d.hamburg.x}" y1="${d.hamburg.y}" x2="${d.tegel.x}" y2="${d.tegel.y}" stroke="rgba(245,200,92,0.45)" stroke-width="20" stroke-linecap="round"/>
        <line x1="${d.hamburg.x}" y1="${d.hamburg.y}" x2="${d.tegel.x}" y2="${d.tegel.y}" stroke="#b45309" stroke-width="2.2" stroke-dasharray="6 4"/>
        <line x1="${d.hanover.x}" y1="${d.hanover.y}" x2="${d.gatow.x}" y2="${d.gatow.y}" stroke="rgba(245,200,92,0.45)" stroke-width="20" stroke-linecap="round"/>
        <line x1="${d.hanover.x}" y1="${d.hanover.y}" x2="${d.gatow.x}" y2="${d.gatow.y}" stroke="#b45309" stroke-width="2.2" stroke-dasharray="6 4"/>
        <line x1="${d.frankfurt.x}" y1="${d.frankfurt.y}" x2="${d.tempelhof.x}" y2="${d.tempelhof.y}" stroke="rgba(245,200,92,0.45)" stroke-width="20" stroke-linecap="round"/>
        <line x1="${d.frankfurt.x}" y1="${d.frankfurt.y}" x2="${d.tempelhof.x}" y2="${d.tempelhof.y}" stroke="#b45309" stroke-width="2.2" stroke-dasharray="6 4"/>

        <!-- Corridor labels -->
        <text x="${((d.hamburg.x + d.tegel.x)/2).toFixed(0)}" y="${((d.hamburg.y + d.tegel.y)/2 - 12).toFixed(0)}" text-anchor="middle" fill="#78350f" font-size="10.2" font-weight="800" class="haloL">Northern Corridor (Hamburg)</text>
        <text x="${((d.hanover.x + d.gatow.x)/2 - 6).toFixed(0)}" y="${((d.hanover.y + d.gatow.y)/2 + 16).toFixed(0)}" text-anchor="middle" fill="#78350f" font-size="10.2" font-weight="800" class="haloL">Central Corridor (Hanover)</text>
        <text x="${((d.frankfurt.x + d.tempelhof.x)/2 + 24).toFixed(0)}" y="${((d.frankfurt.y + d.tempelhof.y)/2 + 14).toFixed(0)}" text-anchor="middle" fill="#78350f" font-size="10.2" font-weight="800" class="haloL">Southern Corridor (Frankfurt)</text>

        <!-- Airfield dots -->
        ${[
          { pt: d.hamburg, lbl: 'Hamburg / Fassberg', dx: -8, dy: -8, a: 'end' },
          { pt: d.hanover, lbl: 'Hanover / Wunstorf', dx: -8, dy: 4, a: 'end' },
          { pt: d.frankfurt, lbl: 'Frankfurt / Wiesbaden', dx: 10, dy: -4, a: 'start' },
        ].map((c) => `
          <circle cx="${c.pt.x}" cy="${c.pt.y}" r="4.5" fill="#0f172a" stroke="#f5c85c" stroke-width="2"/>
          <text x="${c.pt.x + c.dx}" y="${c.pt.y + c.dy}" text-anchor="${c.a}" fill="#0f172a" font-size="10" font-weight="800" class="haloL">${c.lbl}</text>
        `).join('')}

        <!-- West Berlin -->
        <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="11" fill="rgba(245,200,92,0.36)" stroke="#b45309" stroke-width="2.2"/>
        <circle cx="${d.berlin.x}" cy="${d.berlin.y}" r="4.5" fill="#d97706" stroke="#ffffff" stroke-width="1.8"/>
        <text x="${d.berlin.x + 14}" y="${d.berlin.y - 6}" fill="#0f172a" font-size="11" font-weight="800" class="haloL">WEST BERLIN</text>
        <text x="${d.berlin.x + 14}" y="${d.berlin.y + 8}" fill="#78350f" font-size="9" font-weight="700" class="haloL">Tempelhof · Gatow · Tegel</text>

        <!-- Title Card -->
        <g transform="translate(14, 14)">
          <rect x="0" y="0" width="290" height="44" rx="8" fill="rgba(15,23,42,0.9)" stroke="#f5c85c" stroke-width="1.2"/>
          <text x="12" y="18" fill="#fde68a" font-size="10" font-weight="800" letter-spacing="0.9">BERLIN AIRLIFT CORRIDORS (1948–1949)</text>
          <text x="12" y="33" fill="#e2e8f0" font-size="9.4" font-weight="600">3 × 32 km air lanes · 277,000+ flights · 2.3M tonnes</text>
        </g>
        ${svgChrome({ w: AIR_W, h: AIR_H, scalePx: d.scale100km, scaleLabel: '100 km', dark: false })}
      `,
    });
    console.log('✓ berlin_air_corridors_map.png');

    if (wallData) {
      console.log('\nEXACT SITE PERCENTAGES:');
      console.log(JSON.stringify(wallData.sites.map(({ order, name, pctX, pctY }) => ({ order, name, pctX, pctY })), null, 2));
      console.log('EXACT ROUTE WAYPOINTS:');
      console.log(JSON.stringify(wallData.routePct));
    }
    if (deData) console.log('REGION ANCHOR BERLIN:', JSON.stringify(deData.berlinPct));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
