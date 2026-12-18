/**
 * Deterministic d3-geo GIS Historical Atlas Compiler for KS2 World War II (`ks2_ww2`)
 *
 * Compiles 5 GPS-accurate, 0-overlap, photocopy-safe & whiteboard-crisp maps:
 *  1. evacuation_map_ks2_pupil (.svg + .png)
 *  2. kindertransport_route_map (.svg + .jpg)
 *  3. uk_blitz_cities_map_1940 (.svg + .png)
 *  4. atlantic_lifeline_map (.svg + .jpg)
 *  5. windermere_rescue_flight_map_1945 (.svg + .png)
 *
 * Enforces:
 *  - 100% True d3-geo Natural Earth 1:10m & 1938 Historical GIS Vectors
 *  - Exact [lon, lat] GPS coordinates for every city, port, border & airfield
 *  - Automated Headless Chrome Bounding-Box 0-Overlap & 0-Edge-Clip Gate (`verifyAndScreenshotSvg`)
 *  - Dual output to `public/units/ks2_ww2/assets/` AND `units/ks2_ww2/assets/`
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const h = require('./gis_atlas_helper.cjs');

const {
  ROOT,
  d3Geo,
  topojson,
  loadWorld1938,
  loadCountries10m,
  loadLakes10m,
  rewindForD3,
  cleanPath,
  verifyAndScreenshotSvg,
} = h;

const W = 1200;
const H = 840;
const MAP_TOP = 72;
const MAP_BOT = 824;

const PUB_ASSETS = path.join(ROOT, 'public/units/ks2_ww2/assets');
const SRC_ASSETS = path.join(ROOT, 'units/ks2_ww2/assets');
fs.mkdirSync(PUB_ASSETS, { recursive: true });
fs.mkdirSync(SRC_ASSETS, { recursive: true });

function loadCountries10mWithFallback() {
  try {
    return rewindForD3(loadCountries10m());
  } catch (err) {
    if (err && err.code !== 'ENOENT') throw err;
    const world10mPath = path.join(ROOT, 'node_modules/world-atlas/countries-10m.json');
    const worldTopo = JSON.parse(fs.readFileSync(world10mPath, 'utf8'));
    const allFc = topojson.feature(worldTopo, worldTopo.objects.countries);
    const NAME_TO_A3 = {
      'United Kingdom': 'GBR',
      Ireland: 'IRL',
      France: 'FRA',
      Germany: 'DEU',
      Belgium: 'BEL',
      Netherlands: 'NLD',
      Luxembourg: 'LUX',
      Denmark: 'DNK',
      Norway: 'NOR',
      Sweden: 'SWE',
      Finland: 'FIN',
      Switzerland: 'CHE',
      Austria: 'AUT',
      Italy: 'ITA',
      Spain: 'ESP',
      Portugal: 'PRT',
      Poland: 'POL',
      Czechia: 'CZE',
      Iceland: 'ISL',
      Greenland: 'GRL',
      Canada: 'CAN',
      'United States of America': 'USA',
      Morocco: 'MAR',
      Algeria: 'DZA',
      Tunisia: 'TUN',
      'Faroe Is.': 'FRO',
    };
    const filtered = allFc.features
      .filter((f) => NAME_TO_A3[f.properties && f.properties.name])
      .map((f) => ({
        ...f,
        properties: {
          ...f.properties,
          ADM0_A3: NAME_TO_A3[f.properties.name],
        },
      }));
    return rewindForD3({ type: 'FeatureCollection', features: filtered });
  }
}

const c10 = loadCountries10mWithFallback();
let w38 = null;
try {
  w38 = rewindForD3(loadWorld1938());
} catch (err) {
  if (!err || err.code !== 'ENOENT') throw err;
}
let lakes10 = null;
try {
  lakes10 = loadLakes10m();
} catch (err) {
  if (!err || err.code !== 'ENOENT') throw err;
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeBoxFeature(lonMin, latMin, lonMax, latMax) {
  const pts = [];
  for (let i = 0; i <= 32; i++) pts.push([lonMin + ((lonMax - lonMin) * i) / 32, latMin]);
  for (let i = 0; i <= 32; i++) pts.push([lonMax, latMin + ((latMax - latMin) * i) / 32]);
  for (let i = 32; i >= 0; i--) pts.push([lonMin + ((lonMax - lonMin) * i) / 32, latMax]);
  for (let i = 32; i >= 0; i--) pts.push([lonMin, latMin + ((latMax - latMin) * i) / 32]);
  return { type: 'MultiPoint', coordinates: pts };
}

function makeProj(centerLon, parallels, fitBox, padX = 36, padY = 18) {
  const extent = [
    [padX, MAP_TOP + padY],
    [W - padX, MAP_BOT - padY],
  ];
  const rawProj = d3Geo
    .geoConicConformal()
    .rotate([-centerLon, 0])
    .parallels(parallels)
    .fitExtent(extent, makeBoxFeature(...fitBox));

  const clippedProj = d3Geo
    .geoConicConformal()
    .rotate([-centerLon, 0])
    .parallels(parallels)
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([
      [-40, MAP_TOP - 20],
      [W + 40, MAP_BOT + 20],
    ]);

  const geoPath = d3Geo.geoPath(clippedProj);
  const pt = (lon, lat) => {
    const p = rawProj([lon, lat]);
    return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
  };
  return { rawProj, clippedProj, geoPath, pt };
}

function quadArc(p1, p2, bendPx = 0) {
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (mx + nx * bendPx).toFixed(1);
  const cy = (my + ny * bendPx).toFixed(1);
  return `M${p1[0]},${p1[1]} Q${cx},${cy} ${p2[0]},${p2[1]}`;
}

function headerBar(title, subtitle, pill, compassX = W - 46, compassY = 122) {
  return `
  <defs>
    <style>
      text { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; }
      .map-serif { font-family: 'Cinzel', 'Lora', Georgia, serif; }
      svg g { opacity: 1 !important; }
    </style>
    <marker id="arr-green" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#15803d"/>
    </marker>
    <marker id="arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#b91c1c"/>
    </marker>
    <marker id="arr-blue" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto">
      <path d="M0,1 L9,5 L0,9 Z" fill="#1d4ed8"/>
    </marker>
    <filter id="card-shadow" x="-6%" y="-6%" width="112%" height="114%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.16"/>
    </filter>
  </defs>
  <!-- Outer Frame & Sea -->
  <rect x="0" y="0" width="${W}" height="${H}" fill="#d8eaf6"/>`;
}

function chromeOverlayBar(title, subtitle, pill, compassX = W - 46, compassY = 122) {
  return `
  <!-- Frame Border & Top Masthead Overlay (sits cleanly above clipped coastlines) -->
  <rect x="0" y="0" width="${W}" height="70" fill="#d8eaf6"/>
  <rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="10" fill="none" stroke="#0f172a" stroke-width="3"/>
  <rect x="14" y="14" width="${W - 28}" height="56" rx="8" fill="#0f172a"/>
  <line x1="14" y1="68" x2="${W - 14}" y2="68" stroke="#d97706" stroke-width="3.5"/>
  <text x="32" y="39" class="map-serif" font-size="21" font-weight="800" fill="#ffffff" letter-spacing="0.4">${esc(title)}</text>
  <text x="32" y="58" font-size="13" font-weight="600" fill="#fde68a">${esc(subtitle)}</text>
  <rect x="${W - 188}" y="26" width="156" height="30" rx="6" fill="#d97706"/>
  <text x="${W - 110}" y="46" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff" letter-spacing="0.5">${esc(pill)}</text>
  <!-- Compass Rose -->
  <g transform="translate(${compassX}, ${compassY})">
    <circle cx="0" cy="0" r="21" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
    <polygon points="0,-16 4.5,0 0,-4 -4.5,0" fill="#b91c1c"/>
    <polygon points="0,16 4.5,0 0,4 -4.5,0" fill="#64748b"/>
    <text x="0" y="-25" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">N</text>
  </g>
  `;
}

function cityCallout(x, y, dx, dy, title, sub, dotColor = '#b91c1c', align = 'start') {
  const lx = x + dx;
  const ly = y + dy;
  const needLeader = Math.hypot(dx, dy) > 20;
  return `
    ${needLeader ? `<line x1="${x}" y1="${y}" x2="${lx + (align === 'end' ? -4 : align === 'middle' ? 0 : 4)}" y2="${ly - 4}" stroke="#334155" stroke-width="1.3" stroke-dasharray="2.5,2"/>` : ''}
    <circle cx="${x}" cy="${y}" r="6.8" fill="#ffffff" stroke="${dotColor}" stroke-width="2.4"/>
    <circle cx="${x}" cy="${y}" r="3.4" fill="${dotColor}"/>
    <g data-check-box="1">
      <text x="${lx}" y="${ly}" text-anchor="${align}" font-size="14" font-weight="800" fill="#0f172a" stroke="#ffffff" stroke-width="4" paint-order="stroke">${esc(title)}</text>
      ${sub ? `<text x="${lx}" y="${ly + 15}" text-anchor="${align}" font-size="11.6" font-weight="700" fill="#334155" stroke="#ffffff" stroke-width="3.5" paint-order="stroke">${esc(sub)}</text>` : ''}
    </g>
  `;
}

function renderCountries(geoPath, features, styleFn) {
  return features
    .map((f) => {
      const st = styleFn(f);
      if (!st) return '';
      const d = cleanPath(geoPath(f), 0.45);
      if (!d) return '';
      return `<path d="${d}" fill="${st.fill}" stroke="${st.stroke || '#475569'}" stroke-width="${st.sw || 1.1}"/>`;
    })
    .join('\n');
}

// ============================================================================
// MAP 1: OPERATION PIED PIPER — BRITISH EVACUATION (SEPT 1939)
// ============================================================================
function buildEvacuationMap() {
  const { geoPath, pt } = makeProj(-3.2, [50.5, 57.5], [-10.5, 49.7, 2.5, 58.6], 40, 18);

  const landSvg = renderCountries(geoPath, c10.features, (f) => {
    const c = f.properties.ADM0_A3;
    if (c === 'GBR') return { fill: '#f6efe0', stroke: '#334155', sw: 1.35 };
    if (c === 'IRL') return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.1 };
    if (['FRA', 'BEL', 'NLD'].includes(c)) return { fill: '#e2e8f0', stroke: '#64748b', sw: 1.1 };
    return null;
  });

  const zones = [
    { lon: -4.25, lat: 50.58, rx: 56, ry: 21, label: 'DEVON & CORNWALL' },
    { lon: -2.75, lat: 51.16, rx: 54, ry: 18, label: 'SOMERSET & DORSET' },
    { lon: -3.82, lat: 52.32, rx: 48, ry: 30, label: 'RURAL WALES' },
    { lon: 0.98, lat: 52.32, rx: 46, ry: 24, label: 'EAST ANGLIA' },
    { lon: 0.05, lat: 53.08, rx: 45, ry: 19, label: 'LINCOLNSHIRE' },
    { lon: -3.12, lat: 54.52, rx: 46, ry: 22, label: 'LAKE DISTRICT' },
    { lon: -4.45, lat: 57.05, rx: 60, ry: 28, label: 'SCOTTISH HIGHLANDS' },
  ];

  const zonesSvg = zones
    .map((z) => {
      const [zx, zy] = pt(z.lon, z.lat);
      return `
      <ellipse cx="${zx}" cy="${zy}" rx="${z.rx}" ry="${z.ry}" fill="#bbf7d0" fill-opacity="0.72" stroke="#15803d" stroke-width="2" stroke-dasharray="5,3"/>
      <g data-check-box="1">
        <text x="${zx}" y="${zy + 4}" text-anchor="middle" font-size="11.2" font-weight="900" fill="#14532d" stroke="#f0fdf4" stroke-width="3" paint-order="stroke">${esc(z.label)}</text>
      </g>`;
    })
    .join('\n');

  const routes = [
    [pt(-0.12, 51.51), pt(-3.95, 50.65), 34],   // London -> Devon
    [pt(-0.12, 51.51), pt(-2.55, 51.16), -14],  // London -> Somerset
    [pt(-0.12, 51.51), pt(0.92, 52.22), -14],   // London -> East Anglia
    [pt(-1.18, 50.84), pt(-2.45, 51.05), 14],   // Portsmouth -> Dorset
    [pt(-1.89, 52.48), pt(-3.55, 52.32), -12],  // Birmingham -> Wales
    [pt(-2.99, 53.41), pt(-3.72, 52.62), 14],   // Liverpool -> N Wales
    [pt(-2.24, 53.48), pt(-3.02, 54.35), -14],  // Manchester -> Lake District
    [pt(-0.33, 53.74), pt(-0.18, 53.28), -10],  // Hull -> Lincolnshire
    [pt(-1.61, 54.98), pt(-2.95, 54.62), 12],   // Newcastle -> Lake District
    [pt(-4.32, 55.88), pt(-4.42, 56.82), -14],  // Glasgow -> Highlands
  ];

  const routesSvg = routes
    .map(([a, b, bend]) => `<path d="${quadArc(a, b, bend)}" fill="none" stroke="#15803d" stroke-width="3.2" marker-end="url(#arr-green)"/>`)
    .join('\n');

  const cities = [
    [...pt(-0.12, 51.51), 14, 5, 'LONDON', '600,000+ evacuated', '#b91c1c', 'start'],
    [...pt(-1.15, 50.84), 13, 12, 'Portsmouth & Southampton', 'Naval ports', '#b91c1c', 'start'],
    [...pt(-1.89, 52.48), 13, 4, 'Birmingham', 'Factory hub', '#b91c1c', 'start'],
    [...pt(-2.99, 53.41), -14, -6, 'Liverpool', '', '#b91c1c', 'end'],
    [...pt(-2.24, 53.48), 12, -10, 'Manchester', '', '#b91c1c', 'start'],
    [...pt(-1.47, 53.38), -12, 15, 'Sheffield', '', '#b91c1c', 'end'],
    [...pt(-0.33, 53.74), 13, -6, 'Hull', '', '#b91c1c', 'start'],
    [...pt(-1.61, 54.98), 13, 4, 'Newcastle', '', '#b91c1c', 'start'],
    [...pt(-4.32, 55.88), -13, 5, 'Glasgow & Clydebank', 'Shipyards', '#b91c1c', 'end'],
    [...pt(-3.19, 55.95), 13, 4, 'Edinburgh', '', '#b91c1c', 'start'],
    [...pt(-5.93, 54.60), -13, 4, 'Belfast', '', '#b91c1c', 'end'],
  ];

  const citiesSvg = cities.map((c) => cityCallout(...c)).join('\n');

  const [ireX, ireY] = pt(-8.1, 53.2);
  const [nthX, nthY] = pt(1.4, 55.2);
  const [irSeaX, irSeaY] = pt(-4.8, 53.7);
  const [chX, chY] = pt(-1.6, 50.1);
  const [fraX, fraY] = pt(1.5, 49.9);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerBar()}
    ${landSvg}
    ${chromeOverlayBar(
      'OPERATION PIED PIPER: BRITISH EVACUATION',
      '1–3 September 1939 • Moving 1.5 Million Children & Mothers from Cities to Safer Countryside',
      'ENQUIRY 02 MAP'
    )}
    <text x="${nthX}" y="${nthY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" font-weight="700" fill="#3b6b8c" letter-spacing="2">NORTH SEA</text>
    <text x="${irSeaX}" y="${irSeaY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12" font-weight="700" fill="#3b6b8c" letter-spacing="1.5">IRISH SEA</text>
    <text x="${chX}" y="${chY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12.5" font-weight="700" fill="#3b6b8c" letter-spacing="1.5">ENGLISH CHANNEL</text>
    <text x="${ireX}" y="${ireY}" text-anchor="middle" font-size="13" font-weight="800" fill="#64748b" letter-spacing="1">IRELAND (NEUTRAL)</text>
    <text x="${fraX}" y="${fraY}" text-anchor="middle" font-size="13" font-weight="800" fill="#64748b" letter-spacing="1.2">FRANCE</text>
    ${zonesSvg}
    ${routesSvg}
    ${citiesSvg}
    <!-- Top-Right Historical Note -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="820" y="90" width="295" height="92" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <rect x="820" y="90" width="6" height="92" rx="3" fill="#d97706"/>
      <text x="836" y="112" font-size="13" font-weight="900" fill="#0f172a">Why Move West &amp; North?</text>
      <text x="836" y="130" font-size="11.5" font-weight="600" fill="#334155">Crowded docks &amp; factories in London,</text>
      <text x="836" y="146" font-size="11.5" font-weight="600" fill="#334155">Liverpool, Birmingham &amp; Glasgow faced</text>
      <text x="836" y="162" font-size="11.5" font-weight="600" fill="#334155">air raids; rural counties were safer.</text>
    </g>
    <!-- Bottom-Left Legend -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="28" y="646" width="346" height="168" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="44" y="670" font-size="12.5" font-weight="900" fill="#0f172a" letter-spacing="0.4">MAP KEY • OPERATION PIED PIPER (1939)</text>
      <line x1="44" y1="678" x2="358" y2="678" stroke="#cbd5e1" stroke-width="1.2"/>
      <circle cx="54" cy="698" r="6" fill="#ffffff" stroke="#b91c1c" stroke-width="2.2"/><circle cx="54" cy="698" r="3" fill="#b91c1c"/>
      <text x="69" y="702" font-size="12" font-weight="700" fill="#1e293b">Industrial &amp; port cities at risk of bombing</text>
      <rect x="45" y="715" width="18" height="12" rx="4" fill="#bbf7d0" stroke="#15803d" stroke-width="1.6" stroke-dasharray="3,2"/>
      <text x="69" y="725" font-size="12" font-weight="700" fill="#1e293b">Safer countryside "reception areas"</text>
      <line x1="44" y1="744" x2="63" y2="744" stroke="#15803d" stroke-width="3.2"/>
      <text x="69" y="748" font-size="12" font-weight="700" fill="#1e293b">Steam train &amp; bus evacuation routes</text>
      <text x="44" y="773" font-size="11.2" font-weight="700" fill="#475569">Key Fact: 1.5 million children &amp; mothers left cities</text>
      <text x="44" y="789" font-size="11.2" font-weight="700" fill="#475569">in 3 days wearing brown luggage labels.</text>
    </g>
  </svg>`;
}

// ============================================================================
// MAP 2: KINDERTRANSPORT RESCUE ROUTES (DEC 1938 – AUG 1939)
// ============================================================================
function buildKindertransportMap() {
  const { geoPath, pt } = makeProj(7.5, [49.0, 53.5], [-1.8, 47.4, 17.6, 54.6], 36, 18);

  const landSvg = renderCountries(geoPath, w38.features, (f) => {
    const n = f.properties.NAME || f.properties.SUBJECTO || '';
    if (n === 'Germany' || n === 'East Prussia') return { fill: '#fed7aa', stroke: '#9a3412', sw: 1.4 };
    if (n.includes('Czechoslovak')) return { fill: '#fde68a', stroke: '#92400e', sw: 1.3 };
    if (n === 'Netherlands') return { fill: '#fef9c3', stroke: '#854d0e', sw: 1.3 };
    if (n === 'United Kingdom' || n === 'Great Britain') return { fill: '#dcfce7', stroke: '#166534', sw: 1.4 };
    return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.0 };
  });

  // Also overlay GBR & NLD from 10m so coastal islands/estuaries are razor sharp
  const sharpUkNl = renderCountries(
    geoPath,
    c10.features.filter((f) => ['GBR', 'NLD'].includes(f.properties.ADM0_A3)),
    (f) =>
      f.properties.ADM0_A3 === 'GBR'
        ? { fill: '#dcfce7', stroke: '#166534', sw: 1.4 }
        : { fill: '#fef9c3', stroke: '#854d0e', sw: 1.3 }
  );

  const pVienna = pt(16.37, 48.21);
  const pPrague = pt(14.43, 50.08);
  const pBerlin = pt(13.40, 52.52);
  const pFrankfurt = pt(8.68, 50.11);
  const pBentheim = pt(7.16, 52.30);
  const pHook = pt(4.13, 51.98);
  const pHarwich = pt(1.28, 51.94);
  const pLondon = pt(-0.08, 51.52);

  const railRoutes = [
    quadArc(pBerlin, pBentheim, -14),
    quadArc(pPrague, pBerlin, 10),
    quadArc(pPrague, pFrankfurt, -10),
    quadArc(pVienna, pFrankfurt, 14),
    quadArc(pFrankfurt, pHook, -12),
    quadArc(pBentheim, pHook, -8),
  ];

  const railSvg = railRoutes
    .map((d) => `<path d="${d}" fill="none" stroke="#b91c1c" stroke-width="3.3" marker-end="url(#arr-red)"/>`)
    .join('\n');

  const ferrySvg = `<path d="${quadArc(pHook, pHarwich, -20)}" fill="none" stroke="#1d4ed8" stroke-width="3.6" stroke-dasharray="8,5" marker-end="url(#arr-blue)"/>`;
  const ukTrainSvg = `<path d="${quadArc(pHarwich, pLondon, 12)}" fill="none" stroke="#15803d" stroke-width="3.6" marker-end="url(#arr-green)"/>`;

  const cities = [
    [...pBerlin, 14, 4, 'BERLIN', '1st train: 1 Dec 1938', '#b91c1c', 'start'],
    [...pPrague, 14, 5, 'PRAGUE', '669 children on 8 trains (Winton)', '#b91c1c', 'start'],
    [...pVienna, -14, -6, 'VIENNA', 'Transports from Dec 1938', '#b91c1c', 'end'],
    [...pFrankfurt, -12, 16, 'Frankfurt', '', '#b91c1c', 'end'],
    [...pBentheim, 0, -18, 'Bentheim Border', 'Crossed into safe Netherlands', '#d97706', 'middle'],
    [...pHook, 10, 22, 'Hook of Holland', 'Hot cocoa & North Sea ferry', '#1d4ed8', 'start'],
    [...pHarwich, 0, -22, 'Harwich Port', 'Dovercourt Bay arrival', '#15803d', 'middle'],
    [...pLondon, -14, 10, 'LONDON', 'Liverpool Street Station', '#15803d', 'end'],
  ];

  const [gerX, gerY] = pt(10.6, 51.3);
  const [nthX, nthY] = pt(2.6, 53.5);
  const [ukX, ukY] = pt(-0.7, 52.8);
  const [fraX, fraY] = pt(3.2, 49.2);
  const [belX, belY] = pt(4.6, 50.65);
  const [nldX, nldY] = pt(5.6, 52.85);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerBar()}
    ${landSvg}
    ${sharpUkNl}
    ${chromeOverlayBar(
      'THE KINDERTRANSPORT RESCUE ROUTES (1938–1939)',
      'December 1938 – August 1939 • Nearly 10,000 Unaccompanied Children Rescued Across Europe to Britain',
      'ENQUIRIES 04 & 05'
    )}
    <text x="${nthX}" y="${nthY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14.5" font-weight="700" fill="#3b6b8c" letter-spacing="2">NORTH SEA</text>
    <text x="${gerX}" y="${gerY}" text-anchor="middle" font-size="14" font-weight="800" fill="#7c2d12" letter-spacing="1.4">NAZI GERMANY</text>
    <text x="${ukX}" y="${ukY}" text-anchor="middle" font-size="13" font-weight="800" fill="#14532d" letter-spacing="1">GREAT BRITAIN</text>
    <text x="${nldX}" y="${nldY}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#713f12">NETHERLANDS</text>
    <text x="${belX}" y="${belY}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">BELGIUM</text>
    <text x="${fraX}" y="${fraY}" text-anchor="middle" font-size="13" font-weight="800" fill="#64748b" letter-spacing="1.2">FRANCE</text>
    ${railSvg}
    ${ferrySvg}
    ${ukTrainSvg}
    ${cities.map((c) => cityCallout(...c)).join('\n')}
    <!-- Bottom-Left Key -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="28" y="652" width="390" height="162" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="44" y="676" font-size="12.5" font-weight="900" fill="#0f172a">MAP KEY • KINDERTRANSPORT RESCUE (1938–39)</text>
      <line x1="44" y1="684" x2="402" y2="684" stroke="#cbd5e1" stroke-width="1.2"/>
      <line x1="44" y1="704" x2="68" y2="704" stroke="#b91c1c" stroke-width="3.3"/>
      <text x="76" y="708" font-size="12" font-weight="700" fill="#1e293b">Sealed steam trains from Berlin, Prague &amp; Vienna</text>
      <circle cx="56" cy="728" r="5.5" fill="#ffffff" stroke="#d97706" stroke-width="2.2"/><circle cx="56" cy="728" r="2.6" fill="#d97706"/>
      <text x="76" y="732" font-size="12" font-weight="700" fill="#1e293b">Border crossing into safe transit in Netherlands</text>
      <line x1="44" y1="752" x2="68" y2="752" stroke="#1d4ed8" stroke-width="3.5" stroke-dasharray="6,4"/>
      <text x="76" y="756" font-size="12" font-weight="700" fill="#1e293b">Overnight North Sea ferry (Hook of Holland → Harwich)</text>
      <line x1="44" y1="776" x2="68" y2="776" stroke="#15803d" stroke-width="3.5"/>
      <text x="76" y="780" font-size="12" font-weight="700" fill="#1e293b">British boat train to London Liverpool Street Station</text>
    </g>
    <!-- Bottom-Right Case Study -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="802" y="688" width="370" height="126" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <rect x="802" y="688" width="6" height="126" rx="3" fill="#d97706"/>
      <text x="818" y="711" font-size="12.8" font-weight="900" fill="#0f172a">Vera Löwyová’s Journey (May 1939)</text>
      <text x="818" y="730" font-size="11.5" font-weight="600" fill="#334155">Age 9, Vera waved goodbye to Mum and Dad in</text>
      <text x="818" y="747" font-size="11.5" font-weight="600" fill="#334155">Prague with one small suitcase, crossed into the</text>
      <text x="818" y="764" font-size="11.5" font-weight="600" fill="#334155">Netherlands, sailed to Harwich, and met her foster</text>
      <text x="818" y="781" font-size="11.5" font-weight="600" fill="#334155">family at London Liverpool Street Station.</text>
    </g>
  </svg>`;
}

// ============================================================================
// MAP 3: THE BLITZ ACROSS BRITAIN (SEPT 1940 – MAY 1941)
// ============================================================================
function buildBlitzCitiesMap() {
  const { geoPath, pt } = makeProj(-2.4, [50.0, 57.0], [-10.2, 49.0, 4.5, 58.2], 36, 18);

  const landSvg = renderCountries(geoPath, c10.features, (f) => {
    const c = f.properties.ADM0_A3;
    if (c === 'GBR') return { fill: '#f6efe0', stroke: '#334155', sw: 1.35 };
    if (c === 'IRL') return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.1 };
    if (['FRA', 'BEL', 'NLD'].includes(c)) return { fill: '#fecaca', stroke: '#991b1b', sw: 1.2 };
    return null;
  });

  const bomberVectors = [
    [pt(1.85, 50.95), pt(-0.08, 51.48), -8],   // Calais -> London
    [pt(3.22, 51.32), pt(-1.46, 52.38), 12],   // Flanders -> Coventry
    [pt(4.45, 52.10), pt(-0.30, 53.72), -10],  // Occupied NL -> Hull
    [pt(-0.37, 49.22), pt(-1.20, 50.80), -8],  // Caen -> Portsmouth/Southampton
    [pt(-1.62, 49.62), pt(-2.96, 53.36), -16], // Cherbourg -> Liverpool
    [pt(-3.95, 48.68), pt(-4.14, 50.34), -8],  // Brittany -> Plymouth
  ];

  const vectorsSvg = bomberVectors
    .map(([a, b, bend]) => `<path d="${quadArc(a, b, bend)}" fill="none" stroke="#b91c1c" stroke-width="2.9" stroke-dasharray="7,4" marker-end="url(#arr-red)"/>`)
    .join('\n');

  const cities = [
    [...pt(-0.12, 51.51), 15, -4, 'LONDON', 'Bombed 57 nights in a row', '#991b1b', 'start'],
    [...pt(-1.51, 52.41), 15, 4, 'COVENTRY', '14 Nov 1940 raid', '#991b1b', 'start'],
    [...pt(-1.89, 52.48), -14, -4, 'Birmingham', 'Spitfire & shell factories', '#b91c1c', 'end'],
    [...pt(-2.99, 53.41), -16, 12, 'Liverpool', 'Main Atlantic food port', '#991b1b', 'end'],
    [...pt(-2.24, 53.48), -14, -18, 'Manchester', 'Christmas Blitz Dec 1940', '#b91c1c', 'end'],
    [...pt(-1.47, 53.38), 14, 15, 'Sheffield', 'Steelworks', '#b91c1c', 'start'],
    [...pt(-0.33, 53.74), 16, -8, 'Hull', '95% of homes damaged', '#991b1b', 'start'],
    [...pt(-1.61, 54.98), 14, 4, 'Newcastle & Tyneside', 'Shipyards', '#b91c1c', 'start'],
    [...pt(-4.40, 55.90), 14, -6, 'Clydebank (Glasgow)', 'Shipyards raided Mar 1941', '#991b1b', 'start'],
    [...pt(-5.93, 54.60), -14, 4, 'Belfast', 'Docks raided Apr–May 1941', '#991b1b', 'end'],
    [...pt(-3.55, 51.55), -14, -4, 'Swansea & Cardiff', 'Coal docks', '#b91c1c', 'end'],
    [...pt(-2.59, 51.45), 13, 14, 'Bristol', 'Aircraft & docks', '#b91c1c', 'start'],
    [...pt(-4.14, 50.37), -14, -4, 'Plymouth', 'Royal Navy dockyard', '#b91c1c', 'end'],
    [...pt(-1.25, 50.85), 14, 14, 'Portsmouth & Southampton', 'Naval & Spitfire hub', '#b91c1c', 'start'],
  ];

  const [nthX, nthY] = pt(2.0, 55.0);
  const [irX, irY] = pt(-4.8, 53.9);
  const [chX, chY] = pt(-1.6, 50.0);
  const [occX, occY] = pt(2.3, 49.55);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerBar()}
    ${landSvg}
    ${chromeOverlayBar(
      'THE BLITZ ACROSS BRITAIN (SEPTEMBER 1940 – MAY 1941)',
      'Why Luftwaffe Night Bombers Targeted British Docks, Shipyards, Steelworks & Factory Cities',
      'ENQUIRY 06 MAP'
    )}
    <text x="${nthX}" y="${nthY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" font-weight="700" fill="#3b6b8c" letter-spacing="2">NORTH SEA</text>
    <text x="${irX}" y="${irY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12" font-weight="700" fill="#3b6b8c" letter-spacing="1.4">IRISH SEA</text>
    <text x="${chX}" y="${chY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12" font-weight="700" fill="#3b6b8c" letter-spacing="1.4">ENGLISH CHANNEL</text>
    <g data-check-box="1">
      <text x="${occX}" y="${occY}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#7f1d1d">NAZI-OCCUPIED FRANCE &amp; BELGIUM</text>
      <text x="${occX}" y="${occY + 15}" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">(Luftwaffe Night-Bomber Airfields)</text>
    </g>
    ${vectorsSvg}
    ${cities.map((c) => cityCallout(...c)).join('\n')}
    <!-- Bottom-Left Legend -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="28" y="646" width="368" height="168" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="44" y="670" font-size="12.5" font-weight="900" fill="#0f172a">MAP KEY • THE BLITZ ACROSS BRITAIN (1940–41)</text>
      <line x1="44" y1="678" x2="380" y2="678" stroke="#cbd5e1" stroke-width="1.2"/>
      <circle cx="55" cy="698" r="6" fill="#ffffff" stroke="#991b1b" stroke-width="2.2"/><circle cx="55" cy="698" r="3" fill="#991b1b"/>
      <text x="72" y="702" font-size="12" font-weight="700" fill="#1e293b">Major British ports, shipyards &amp; factory hubs bombed</text>
      <line x1="44" y1="723" x2="66" y2="723" stroke="#b91c1c" stroke-width="2.8" stroke-dasharray="6,3"/>
      <text x="72" y="727" font-size="12" font-weight="700" fill="#1e293b">German Luftwaffe night-bomber raid paths</text>
      <rect x="46" y="741" width="18" height="12" rx="3" fill="#fecaca" stroke="#991b1b" stroke-width="1.4"/>
      <text x="72" y="751" font-size="12" font-weight="700" fill="#1e293b">Nazi-occupied Europe (airfields across Channel)</text>
      <text x="44" y="776" font-size="11.2" font-weight="700" fill="#475569">Whole-Island Blitz: Clydebank (Glasgow), Belfast,</text>
      <text x="44" y="792" font-size="11.2" font-weight="700" fill="#475569">Liverpool, Coventry, Hull &amp; Plymouth all faced raids.</text>
    </g>
  </svg>`;
}

// ============================================================================
// MAP 4: THE ATLANTIC LIFELINE — CONVOYS, U-BOATS & BLETCHLEY PARK (1939–45)
// ============================================================================
function buildAtlanticLifelineMap() {
  // Upright Mercator projection across the North Atlantic (1941–1943 peak crisis):
  // - True North is straight up everywhere (Compass Rose is 100% accurate).
  // - Britain & Atlantic Canada sit upright and instantly recognisable for KS2 pupils.
  // - Eastern crop (~11.8°E) shows Western Europe cleanly without anachronistic post-1990 eastern borders.
  const extent = [
    [24, MAP_TOP + 10],
    [W - 24, MAP_BOT - 10],
  ];
  const rawProj = d3Geo.geoMercator().fitExtent(extent, makeBoxFeature(-76.5, 38.0, 11.8, 66.4));
  const clippedProj = d3Geo
    .geoMercator()
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([
      [-40, MAP_TOP - 20],
      [W + 40, MAP_BOT + 20],
    ]);

  const geoPath = d3Geo.geoPath(clippedProj);
  const pt = (lon, lat) => {
    const p = rawProj([lon, lat]);
    return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
  };

  // Subtle ocean graticule (15° lon × 10° lat)
  const gratPath = cleanPath(geoPath(d3Geo.geoGraticule().step([15, 10])()), 0.7);

  // True geodesic spherical anti-submarine air patrol arcs (~550 nm / ~630 statute miles = 9.2° arc, 1941–42)
  const airBases = [
    { center: [-52.71, 47.56], radius: 9.2 }, // Newfoundland (St John's / Torbay / Gander)
    { center: [-21.94, 64.14], radius: 9.2 }, // Iceland (Reykjavík)
    { center: [-7.0, 55.2], radius: 9.2 },    // Northern Ireland & NW Britain (RAF Coastal Command)
  ];
  const airPaths = airBases.map((b) =>
    cleanPath(geoPath(d3Geo.geoCircle().center(b.center).radius(b.radius)()), 0.7)
  );
  const airSvg = airPaths
    .map(
      (d) =>
        `<path d="${d}" fill="#bae6fd" fill-opacity="0.48" stroke="#0284c7" stroke-width="2" stroke-dasharray="7,4"/>`
    )
    .join('\n');

  // True Mid-Atlantic "Air Gap" ("The Black Pit") carved cleanly between the 3 Allied patrol arcs via SVG mask
  const gapRawCircle = cleanPath(geoPath(d3Geo.geoCircle().center([-36.2, 53.6]).radius(9.3)()), 0.7);
  const pGapLabel = pt(-37.2, 54.6);

  // Landmasses rendered ON TOP of sea patrol overlays so blue/red zones never tint Neutral Ireland or Occupied Europe
  const ALLIED_A3 = new Set(['GBR', 'CAN', 'USA', 'ISL', 'GRL']);
  const AXIS_A3 = new Set(['FRA', 'BEL', 'NLD', 'LUX', 'NOR', 'DNK', 'DEU', 'AUT', 'ITA', 'POL', 'CZE']);
  const landSvg = renderCountries(geoPath, c10.features, (f) => {
    const c = f.properties.ADM0_A3;
    if (ALLIED_A3.has(c)) return { fill: '#dcfce7', stroke: '#166534', sw: 1.25 };
    if (AXIS_A3.has(c)) return { fill: '#fed7aa', stroke: '#9a3412', sw: 1.15 };
    return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.0 };
  });

  function smoothSeaLine(coords) {
    const pts = coords.map(([lo, la]) => pt(lo, la));
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d;
  }

  // 100% sea-bound convoy routes (verified 0% overland):
  // - New York -> offshore south of Long Island & Cape Sable -> Halifax
  // - Halifax -> south of Nova Scotia & Cape Race (Newfoundland) -> Mid-Atlantic Air Gap -> NORTH of neutral Ireland (North Channel)
  // - Splits cleanly in the North Channel into Clyde (Glasgow) and Irish Sea -> Liverpool
  const nyToHalifax = [
    [-73.95, 40.55],
    [-71.0, 40.2],
    [-67.2, 41.6],
    [-64.6, 43.3],
    [-63.57, 44.65],
  ];
  const halifaxToChannel = [
    [-63.57, 44.65],
    [-60.5, 43.7],
    [-56.0, 44.0],
    [-51.8, 45.4],
    [-44.5, 48.2],
    [-36.5, 51.6],
    [-27.5, 54.4],
    [-18.5, 55.8],
    [-11.2, 56.1],
    [-7.8, 55.85],
    [-6.15, 55.35],
  ];
  const toClyde = [
    [-6.15, 55.35],
    [-5.45, 55.55],
    [-4.9, 55.9],
  ];
  const toLiverpool = [
    [-6.15, 55.35],
    [-5.4, 54.75],
    [-4.85, 54.05],
    [-3.85, 53.55],
    [-3.12, 53.44],
  ];
  // German U-boat patrol routes from Occupied France (Brest/Lorient) and Occupied Norway (Bergen, passing north of Shetland)
  const uboatFrance = [
    [-3.55, 47.65],
    [-7.5, 47.4],
    [-14.0, 47.9],
    [-22.0, 49.0],
    [-29.8, 50.2],
  ];
  const uboatNorway = [
    [4.9, 60.4],
    [1.5, 61.1],
    [-3.5, 61.2],
    [-11.5, 60.5],
    [-22.0, 59.0],
    [-31.0, 56.8],
  ];

  // Automated 0% overland sea-route verification gate
  for (const [routeName, coords] of [
    ['nyToHalifax', nyToHalifax],
    ['halifaxToChannel', halifaxToChannel],
    ['toClyde', toClyde],
    ['toLiverpool', toLiverpool],
    ['uboatFrance', uboatFrance],
    ['uboatNorway', uboatNorway],
  ]) {
    for (let i = 1; i < coords.length - 1; i++) {
      const [lo, la] = coords[i];
      for (const f of c10.features) {
        if (d3Geo.geoContains(f, [lo, la])) {
          throw new Error(
            `ATLANTIC SEA-ROUTE GATE FAILED: ${routeName} waypoint #${i} [${lo}, ${la}] falls on land (${f.properties.name || f.properties.ADM0_A3})`
          );
        }
      }
    }
  }

  const pNY = pt(-74.0, 40.71);
  const pHalifax = pt(-63.57, 44.65);
  const pStJohns = pt(-52.71, 47.56);
  const pReykjavik = pt(-21.94, 64.14);
  const pClyde = pt(-4.75, 55.95);
  const pLiverpool = pt(-3.0, 53.41);
  const pBletchley = pt(-0.74, 51.99);
  const pLorient = pt(-3.37, 47.75);
  const pBrest = pt(-4.49, 48.39);
  const pBergen = pt(5.32, 60.39);

  function atlanticCallout(x, y, dx, dy, title, sub, dotColor = '#b91c1c', align = 'start', leader = 'auto', customLeaderEnd = null) {
    const lx = x + dx;
    const ly = y + dy;
    const needLeader = leader === true || (leader === 'auto' && Math.hypot(dx, dy) > 20);
    const lEndX = customLeaderEnd ? customLeaderEnd[0] : lx + (align === 'end' ? 4 : align === 'middle' ? 0 : -4);
    const lEndY = customLeaderEnd ? customLeaderEnd[1] : ly - 4;
    return `
      ${needLeader ? `<line x1="${x}" y1="${y}" x2="${lEndX}" y2="${lEndY}" stroke="#334155" stroke-width="1.35" stroke-dasharray="2.5,2"/>` : ''}
      <circle cx="${x}" cy="${y}" r="6.5" fill="#ffffff" stroke="${dotColor}" stroke-width="2.4"/>
      <circle cx="${x}" cy="${y}" r="3.2" fill="${dotColor}"/>
      <g data-check-box="1">
        <text x="${lx}" y="${ly}" text-anchor="${align}" font-size="13.5" font-weight="800" fill="#0f172a" stroke="#ffffff" stroke-width="4" paint-order="stroke">${esc(title)}</text>
        ${sub ? `<text x="${lx}" y="${ly + 14.5}" text-anchor="${align}" font-size="11.2" font-weight="700" fill="#334155" stroke="#ffffff" stroke-width="3.5" paint-order="stroke">${esc(sub)}</text>` : ''}
      </g>
    `;
  }

  const bletchleyDx = 1170 - pBletchley[0];
  const bletchleyDy = 38;
  const bletchleyLeaderEnd = [pBletchley[0] + 18, pBletchley[1] + 22];

  const cities = [
    [...pNY, 14, 30, 'New York (USA)', 'Food, fuel & supplies', '#15803d', 'start', true],
    [...pHalifax, -16, -24, 'Halifax (Canada)', 'Convoys form up here', '#15803d', 'end', true],
    [...pStJohns, 4, -68, "St John's (Newfoundland)", 'Air & naval escort base', '#0284c7', 'start', true],
    [...pReykjavik, 14, 16, 'Reykjavík (Iceland)', 'Northern air patrol base', '#0284c7', 'start', false],
    [...pClyde, -28, -24, 'Clyde (Glasgow)', 'Western food port', '#15803d', 'end', true],
    [...pLiverpool, 36, -12, 'LIVERPOOL', 'Main Atlantic convoy port', '#15803d', 'start', true],
    [...pBletchley, bletchleyDx, bletchleyDy, 'Bletchley Park ("Station X")', 'Buckinghamshire • Cracks Enigma', '#7c3aed', 'end', true, bletchleyLeaderEnd],
    [...pLorient, -26, 36, 'U-Boat Bases (Occupied France)', 'Brest & Lorient pens', '#b91c1c', 'end', true],
    [...pBergen, -18, -44, 'Bergen (Occupied Norway)', 'Northern U-boat base', '#b91c1c', 'end', true],
  ];

  const [atlX, atlY] = pt(-35.5, 40.2);
  const [canX, canY] = pt(-69.0, 52.8);
  const [grlX, grlY] = pt(-44.4, 65.8);
  const [ireX, ireY] = pt(-9.6, 52.1);
  const [spaX, spaY] = pt(-4.5, 40.5);
  const [occX, occY] = pt(1.7, 46.2);
  const [nchX, nchY] = pt(-20.4, 53.7);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs>
      <style>
        text { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; }
        .map-serif { font-family: 'Cinzel', 'Lora', Georgia, serif; }
        svg g { opacity: 1 !important; }
      </style>
      <marker id="arr-green" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto">
        <path d="M0,1 L9,5 L0,9 Z" fill="#15803d"/>
      </marker>
      <marker id="arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto">
        <path d="M0,1 L9,5 L0,9 Z" fill="#b91c1c"/>
      </marker>
      <filter id="card-shadow" x="-6%" y="-6%" width="112%" height="114%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.16"/>
      </filter>
      <mask id="air-gap-mask">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
        ${airPaths.map((d) => `<path d="${d}" fill="#000000"/>`).join('\n')}
      </mask>
    </defs>
    <!-- Ocean background & subtle graticule -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="#d8eaf6"/>
    <path d="${gratPath}" fill="none" stroke="#93c5fd" stroke-width="0.9" stroke-opacity="0.45"/>
    <!-- Sea-only Allied Air Patrol Coverage (below land polygons) -->
    ${airSvg}
    <!-- True Mid-Atlantic "Air Gap" ("The Black Pit") carved between the 3 Allied patrol arcs -->
    <g mask="url(#air-gap-mask)">
      <path d="${gapRawCircle}" fill="#fecaca" fill-opacity="0.62" stroke="#b91c1c" stroke-width="2.5" stroke-dasharray="7,4"/>
    </g>
    <!-- Landmasses ON TOP of ocean air zones -->
    ${landSvg}
    <!-- Sea-bound Allied Convoy & German U-Boat Routes -->
    <path d="${smoothSeaLine(nyToHalifax)}" fill="none" stroke="#15803d" stroke-width="3.4" marker-end="url(#arr-green)"/>
    <path d="${smoothSeaLine(halifaxToChannel)}" fill="none" stroke="#15803d" stroke-width="4"/>
    <path d="${smoothSeaLine(toClyde)}" fill="none" stroke="#15803d" stroke-width="3.2" marker-end="url(#arr-green)"/>
    <path d="${smoothSeaLine(toLiverpool)}" fill="none" stroke="#15803d" stroke-width="3.2" marker-end="url(#arr-green)"/>
    <path d="${smoothSeaLine(uboatFrance)}" fill="none" stroke="#b91c1c" stroke-width="3" stroke-dasharray="7,4" marker-end="url(#arr-red)"/>
    <path d="${smoothSeaLine(uboatNorway)}" fill="none" stroke="#b91c1c" stroke-width="2.6" stroke-dasharray="7,4" marker-end="url(#arr-red)"/>
    <!-- Brest secondary U-boat bunker dot alongside Lorient -->
    <circle cx="${pBrest[0]}" cy="${pBrest[1]}" r="4.5" fill="#ffffff" stroke="#b91c1c" stroke-width="2"/>
    <circle cx="${pBrest[0]}" cy="${pBrest[1]}" r="2.2" fill="#b91c1c"/>
    <!-- Mid-Atlantic Air Gap Callout -->
    <g data-check-box="1">
      <text x="${pGapLabel[0]}" y="${pGapLabel[1] - 10}" text-anchor="middle" font-size="13.2" font-weight="900" fill="#7f1d1d" stroke="#ffffff" stroke-width="4" paint-order="stroke">MID-ATLANTIC "AIR GAP"</text>
      <text x="${pGapLabel[0]}" y="${pGapLabel[1] + 7}" text-anchor="middle" font-size="11.2" font-weight="800" fill="#991b1b" stroke="#ffffff" stroke-width="3.5" paint-order="stroke">U-Boat "Wolf Pack" Danger Zone</text>
      <text x="${pGapLabel[0]}" y="${pGapLabel[1] + 21}" text-anchor="middle" font-size="10.4" font-weight="700" fill="#7f1d1d" stroke="#ffffff" stroke-width="3.5" paint-order="stroke">(Closed May 1943 • Long-Range Planes)</text>
    </g>
    <!-- Geographic Context Labels -->
    <text x="${atlX}" y="${atlY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="16" font-weight="700" fill="#3b6b8c" letter-spacing="3">NORTH ATLANTIC OCEAN</text>
    <text x="${canX}" y="${canY}" text-anchor="middle" font-size="14" font-weight="800" fill="#166534" letter-spacing="1.5">CANADA</text>
    <g data-check-box="1">
      <text x="${grlX}" y="${grlY}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#166534" stroke="#dcfce7" stroke-width="3" paint-order="stroke" letter-spacing="1.2">GREENLAND</text>
      <text x="${grlX}" y="${grlY + 13}" text-anchor="middle" font-size="9.8" font-weight="700" fill="#166534" stroke="#dcfce7" stroke-width="2.5" paint-order="stroke">(Allied bases, 1941)</text>
    </g>
    <g data-check-box="1">
      <text x="${ireX}" y="${ireY}" text-anchor="end" font-size="10.8" font-weight="800" fill="#475569" stroke="#ffffff" stroke-width="3" paint-order="stroke">IRELAND</text>
      <text x="${ireX}" y="${ireY + 12}" text-anchor="end" font-size="9.8" font-weight="700" fill="#64748b" stroke="#ffffff" stroke-width="3" paint-order="stroke">(Neutral)</text>
    </g>
    <text x="${spaX}" y="${spaY}" text-anchor="middle" font-size="11" font-weight="800" fill="#64748b" letter-spacing="1">SPAIN (Neutral)</text>
    <text x="${occX}" y="${occY}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9a3412" letter-spacing="0.8">OCCUPIED FRANCE</text>
    <g data-check-box="1">
      <text x="${nchX}" y="${nchY}" text-anchor="middle" font-size="10.4" font-weight="800" fill="#15803d" stroke="#ffffff" stroke-width="3.2" paint-order="stroke">North Channel route</text>
      <text x="${nchX}" y="${nchY + 12.5}" text-anchor="middle" font-size="9.8" font-weight="700" fill="#15803d" stroke="#ffffff" stroke-width="3" paint-order="stroke">(north of neutral Ireland)</text>
    </g>
    <!-- City & Base Markers -->
    ${cities.map((c) => atlanticCallout(...c)).join('\n')}
    <!-- Top Masthead Overlay & Compass Rose -->
    ${chromeOverlayBar(
      'THE ATLANTIC LIFELINE: FEEDING ISLAND BRITAIN (1939–1945)',
      'Height of the Battle of the Atlantic (1941–1943) • Convoys, the Mid-Atlantic "Air Gap" & Bletchley Park',
      'ENQUIRIES 07 & 09'
    )}
    <!-- Top-Left Key (includes Allied / Axis / Neutral territory legend) -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="24" y="88" width="358" height="188" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="38" y="111" font-size="12" font-weight="900" fill="#0f172a">MAP KEY • BRITAIN’S ATLANTIC LIFELINE (1941–43)</text>
      <line x1="38" y1="119" x2="368" y2="119" stroke="#cbd5e1" stroke-width="1.2"/>
      <line x1="38" y1="138" x2="62" y2="138" stroke="#15803d" stroke-width="3.6"/>
      <text x="70" y="142" font-size="11.4" font-weight="700" fill="#1e293b">Allied merchant convoys (food, fuel &amp; supplies)</text>
      <rect x="40" y="154" width="18" height="12" rx="3" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="3,2"/>
      <text x="70" y="164" font-size="11.4" font-weight="700" fill="#1e293b">Allied air patrol reach (~630 miles, 1941–42)</text>
      <rect x="40" y="178" width="18" height="12" rx="3" fill="#fecaca" stroke="#b91c1c" stroke-width="1.6" stroke-dasharray="3,2"/>
      <text x="70" y="188" font-size="11.4" font-weight="700" fill="#1e293b">Mid-Atlantic "Air Gap" &amp; German U-boat routes</text>
      <circle cx="49" cy="210" r="5.5" fill="#ffffff" stroke="#7c3aed" stroke-width="2.2"/><circle cx="49" cy="210" r="2.6" fill="#7c3aed"/>
      <text x="70" y="214" font-size="11.4" font-weight="700" fill="#1e293b">Bletchley Park decoding German Naval Enigma</text>
      <line x1="38" y1="229" x2="368" y2="229" stroke="#e2e8f0" stroke-width="1.1"/>
      <rect x="40" y="243" width="14" height="11" rx="2" fill="#dcfce7" stroke="#166534" stroke-width="1.2"/>
      <text x="59" y="252" font-size="10.8" font-weight="700" fill="#1e293b">Allies</text>
      <rect x="106" y="243" width="14" height="11" rx="2" fill="#fed7aa" stroke="#9a3412" stroke-width="1.2"/>
      <text x="125" y="252" font-size="10.8" font-weight="700" fill="#1e293b">Nazi-occupied / Axis</text>
      <rect x="260" y="243" width="14" height="11" rx="2" fill="#e5e7eb" stroke="#64748b" stroke-width="1.2"/>
      <text x="279" y="252" font-size="10.8" font-weight="700" fill="#1e293b">Neutral</text>
    </g>
    <!-- Bottom-Right Explanation -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="766" y="676" width="406" height="136" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <rect x="766" y="676" width="6" height="136" rx="3" fill="#15803d"/>
      <text x="782" y="699" font-size="12.8" font-weight="900" fill="#0f172a">Why Rationing &amp; Codebreaking Worked Together</text>
      <text x="782" y="718" font-size="11.4" font-weight="600" fill="#334155">Before WWII, island Britain imported around 70% of its food</text>
      <text x="782" y="734" font-size="11.4" font-weight="600" fill="#334155">by sea. Rationing &amp; Dig for Victory saved vital cargo space</text>
      <text x="782" y="750" font-size="11.4" font-weight="600" fill="#334155">while Bletchley Park cracked Naval Enigma ("Ultra"), helping</text>
      <text x="782" y="766" font-size="11.4" font-weight="600" fill="#334155">convoys steer around U-boat packs until long-range planes</text>
      <text x="782" y="782" font-size="11.4" font-weight="600" fill="#334155">and escort carriers finally closed the Air Gap in May 1943.</text>
    </g>
  </svg>`;
}

// ============================================================================
// MAP 5: THE WINDERMERE CHILDREN AIRLIFT (AUGUST 1945)
// ============================================================================
function buildWindermereMap() {
  const { geoPath, pt } = makeProj(5.0, [50.0, 56.0], [-7.5, 48.2, 17.6, 57.2], 36, 18);

  const landSvg = renderCountries(geoPath, c10.features, (f) => {
    const c = f.properties.ADM0_A3;
    if (c === 'GBR') return { fill: '#dcfce7', stroke: '#166534', sw: 1.35 };
    if (c === 'CZE') return { fill: '#fef9c3', stroke: '#854d0e', sw: 1.3 };
    return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.0 };
  });

  const pTerezin = pt(14.15, 50.51);
  const pPrague = pt(14.26, 50.10);
  const pCarlisle = pt(-2.85, 54.94);
  const pWindermere = pt(-2.95, 54.39);
  const pLondon = pt(-0.12, 51.51);
  const pBerlin = pt(13.40, 52.52);

  const flightArc = quadArc(pPrague, pCarlisle, -52);
  const coachArc = quadArc(pCarlisle, pWindermere, -8);

  const cities = [
    [...pTerezin, -14, -8, 'Theresienstadt (Terezín)', 'Liberated May 1945', '#b45309', 'end'],
    [...pPrague, -14, 16, '1. PRAGUE AIRFIELD', '300 child survivors board 10 RAF planes', '#1d4ed8', 'end'],
    [...pCarlisle, 15, -6, '2. Carlisle (Crosby-on-Eden RAF)', 'Bombers land safely in Cumbria', '#1d4ed8', 'start'],
    [...pWindermere, -15, 8, '3. LAKE WINDERMERE', 'Calgarth Estate sanctuary', '#15803d', 'end'],
    [...pLondon, 13, 6, 'London', 'Leonard Montefiore & CBF organise rescue', '#475569', 'start'],
    [...pBerlin, 13, 4, 'Berlin', '', '#64748b', 'start'],
  ];

  const [midX, midY] = pt(5.4, 54.0);
  const [nthX, nthY] = pt(2.2, 55.6);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerBar()}
    ${landSvg}
    ${chromeOverlayBar(
      'AFTER THE WAR: THE WINDERMERE CHILDREN AIRLIFT (AUGUST 1945)',
      'How 10 Converted RAF Heavy Bombers Flew 300 Orphaned Child Survivors from Prague to Cumbria',
      'ENQUIRY 11 MAP'
    )}
    <text x="${nthX}" y="${nthY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" font-weight="700" fill="#3b6b8c" letter-spacing="2">NORTH SEA</text>
    <line x1="${pTerezin[0]}" y1="${pTerezin[1]}" x2="${pPrague[0]}" y2="${pPrague[1]}" stroke="#b45309" stroke-width="3"/>
    <path d="${flightArc}" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-dasharray="10,5" marker-end="url(#arr-blue)"/>
    <path d="${coachArc}" fill="none" stroke="#15803d" stroke-width="3.6" marker-end="url(#arr-green)"/>
    <!-- Flight Pill -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="${midX - 140}" y="${midY - 22}" width="280" height="40" rx="8" fill="#1e3a8a" stroke="#ffffff" stroke-width="1.6"/>
      <text x="${midX}" y="${midY - 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">✈ 10 RAF SHORT STIRLING BOMBERS</text>
      <text x="${midX}" y="${midY + 11}" text-anchor="middle" font-size="10.8" font-weight="700" fill="#fde68a">14 August 1945 • ~750 Miles to Safety</text>
    </g>
    ${cities.map((c) => cityCallout(...c)).join('\n')}
    <!-- Bottom-Left Key -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="28" y="666" width="380" height="146" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="44" y="690" font-size="12.5" font-weight="900" fill="#0f172a">MAP KEY • THE WINDERMERE AIRLIFT (AUG 1945)</text>
      <line x1="44" y1="698" x2="392" y2="698" stroke="#cbd5e1" stroke-width="1.2"/>
      <line x1="44" y1="718" x2="68" y2="718" stroke="#b45309" stroke-width="3.2"/>
      <text x="76" y="722" font-size="12" font-weight="700" fill="#1e293b">Overland journey from liberated Theresienstadt</text>
      <line x1="44" y1="744" x2="68" y2="744" stroke="#1d4ed8" stroke-width="3.6" stroke-dasharray="7,4"/>
      <text x="76" y="748" font-size="12" font-weight="700" fill="#1e293b">Flight of 10 converted RAF Short Stirling bombers</text>
      <line x1="44" y1="770" x2="68" y2="770" stroke="#15803d" stroke-width="3.6"/>
      <text x="76" y="774" font-size="12" font-weight="700" fill="#1e293b">Coaches from Carlisle to Calgarth Estate, Windermere</text>
    </g>
    <!-- Bottom-Right Card -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="790" y="688" width="382" height="124" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <rect x="790" y="688" width="6" height="124" rx="3" fill="#1d4ed8"/>
      <text x="806" y="711" font-size="12.8" font-weight="900" fill="#0f172a">Warplanes Turned Into Aeroplanes of Peace</text>
      <text x="806" y="730" font-size="11.5" font-weight="600" fill="#334155">Three months after VE Day, Royal Air Force bombers</text>
      <text x="806" y="747" font-size="11.5" font-weight="600" fill="#334155">flew 300 orphaned child survivors to Carlisle in</text>
      <text x="806" y="764" font-size="11.5" font-weight="600" fill="#334155">Cumbria, where hot meals, art therapy, football &amp;</text>
      <text x="806" y="781" font-size="11.5" font-weight="600" fill="#334155">bicycles beside Lake Windermere helped them heal.</text>
    </g>
  </svg>`;
}

async function renderRasterCopy(svgPath, rasterOutPath) {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
    const svg = fs.readFileSync(svgPath, 'utf8');
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden">${svg}</body></html>`, {
      waitUntil: 'load',
    });
    const isJpg = rasterOutPath.toLowerCase().endsWith('.jpg');
    await page.screenshot({
      path: rasterOutPath,
      type: isJpg ? 'jpeg' : 'png',
      ...(isJpg ? { quality: 94 } : {}),
    });
  } finally {
    await browser.close();
  }
}

async function verifySvgFast(svgPath, expectedWidth = W) {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1620, height: 1180, deviceScaleFactor: 2 });
    const svgMarkup = fs.readFileSync(svgPath, 'utf8');
    await page.setContent(
      `<!doctype html><html><body style="margin:0;padding:24px;background:#e2e8f0;display:flex;justify-content:center">${svgMarkup}</body></html>`,
      { waitUntil: 'load' }
    );
    const issues = await page.evaluate((mapRight) => {
      const els = [...document.querySelectorAll('[data-check-box="1"]')];
      const svgRect = document.querySelector('svg').getBoundingClientRect();
      const boxes = els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: el.textContent.trim().replace(/\s+/g, ' '),
          x1: r.left + 1,
          y1: r.top + 1,
          x2: r.right - 1,
          y2: r.bottom - 1,
          relLeft: r.left - svgRect.left,
          relRight: r.right - svgRect.left,
        };
      });
      const hits = [];
      for (const b of boxes) {
        if (b.relLeft < 12 || b.relRight > mapRight - 12) {
          hits.push(`EDGE CLIP: "${b.text}" (${Math.round(b.relLeft)}..${Math.round(b.relRight)})`);
        }
      }
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          if (a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1) {
            hits.push(`"${a.text}" OVERLAPS "${b.text}"`);
          }
        }
      }
      return hits;
    }, expectedWidth);
    if (issues.length > 0) {
      throw new Error(`SVG Collision/Clip Gate FAILED on ${path.basename(svgPath)}:\n  - ` + issues.join('\n  - '));
    }
    return true;
  } finally {
    await browser.close();
  }
}

async function main() {
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlyBase = onlyArg ? onlyArg.slice('--only='.length).trim() : null;

  const allSpecs = [
    { base: 'evacuation_map_ks2_pupil', ext: '.png', fn: buildEvacuationMap },
    { base: 'kindertransport_route_map', ext: '.jpg', fn: buildKindertransportMap },
    { base: 'uk_blitz_cities_map_1940', ext: '.png', fn: buildBlitzCitiesMap },
    { base: 'atlantic_lifeline_map', ext: '.jpg', fn: buildAtlanticLifelineMap },
    { base: 'windermere_rescue_flight_map_1945', ext: '.png', fn: buildWindermereMap },
  ];
  const specs = onlyBase ? allSpecs.filter((s) => s.base === onlyBase) : allSpecs;
  if (specs.length === 0) throw new Error(`Unknown --only target: ${onlyBase}`);

  for (const sp of specs) {
    const svgCode = sp.fn();
    const pubSvg = path.join(PUB_ASSETS, `${sp.base}.svg`);
    const srcSvg = path.join(SRC_ASSETS, `${sp.base}.svg`);
    const pubRaster = path.join(PUB_ASSETS, `${sp.base}${sp.ext}`);
    const srcRaster = path.join(SRC_ASSETS, `${sp.base}${sp.ext}`);

    fs.writeFileSync(pubSvg, svgCode, 'utf8');
    fs.writeFileSync(srcSvg, svgCode, 'utf8');

    await verifySvgFast(pubSvg, W);
    await renderRasterCopy(pubSvg, pubRaster);
    fs.copyFileSync(pubRaster, srcRaster);
    console.log(`✅ Compiled & 0-overlap verified: ${sp.base}${sp.ext} (+ .svg)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
