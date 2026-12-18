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
      'Isle of Man': 'IMN',
      Jersey: 'JEY',
      Guernsey: 'GGY',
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
      Slovakia: 'SVK',
      Hungary: 'HUN',
      Slovenia: 'SVN',
      Croatia: 'HRV',
      Andorra: 'AND',
      Liechtenstein: 'LIE',
      Monaco: 'MCO',
      'San Marino': 'SMR',
      Iceland: 'ISL',
      Greenland: 'GRL',
      'Faeroe Is.': 'FRO',
      Canada: 'CAN',
      'United States of America': 'USA',
      Morocco: 'MAR',
      Algeria: 'DZA',
      Tunisia: 'TUN',
      Russia: 'RUS',
      Lithuania: 'LTU',
      Latvia: 'LVA',
      Estonia: 'EST',
      Belarus: 'BLR',
      Ukraine: 'UKR',
      Romania: 'ROU',
      Serbia: 'SRB',
      'Bosnia and Herz.': 'BIH',
      'St. Pierre and Miquelon': 'SPM',
    };
    function hasVertexInEuropeOrNorthAtlantic(geom) {
      let found = false;
      const walk = (arr) => {
        if (found || !arr) return;
        if (typeof arr[0] === 'number') {
          if (arr[0] >= -85 && arr[0] <= 30 && arr[1] >= 32 && arr[1] <= 74) found = true;
          return;
        }
        for (const c of arr) walk(c);
      };
      if (geom) walk(geom.coordinates);
      return found;
    }
    // Include EVERY country, microstate, and island intersecting Europe or the North Atlantic
    // so NO neighbour (e.g. Germany, Luxembourg, Isle of Man, Channel Islands, Hungary) ever turns into blank ocean!
    const filtered = allFc.features
      .filter((f) => hasVertexInEuropeOrNorthAtlantic(f.geometry))
      .map((f) => ({
        ...f,
        properties: {
          ...f.properties,
          ADM0_A3: NAME_TO_A3[f.properties && f.properties.name] || String(f.id || f.properties.name || 'UNK'),
        },
      }));
    return rewindForD3({ type: 'FeatureCollection', features: filtered });
  }
}

const c10 = loadCountries10mWithFallback();

function loadCzechoslovakia1945Feature() {
  const world10mPath = path.join(ROOT, 'node_modules/world-atlas/countries-10m.json');
  const worldTopo = JSON.parse(fs.readFileSync(world10mPath, 'utf8'));
  const geoms = worldTopo.objects.countries.geometries;
  const cz = geoms.find((g) => g.properties && g.properties.name === 'Czechia');
  const sk = geoms.find((g) => g.properties && g.properties.name === 'Slovakia');
  const merged = topojson.merge(worldTopo, [cz, sk].filter(Boolean));
  return rewindForD3({ type: 'Feature', properties: { ADM0_A3: 'CSK', name: 'Czechoslovakia' }, geometry: merged });
}

const csk1945 = loadCzechoslovakia1945Feature();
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

function smoothPathFromCoords(ptFn, coords) {
  const pts = coords.map(([lo, la]) => ptFn(lo, la));
  if (pts.length < 2) return '';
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

function cityCallout(x, y, dx, dy, title, sub, dotColor = '#b91c1c', align = 'start', forceLeader = false) {
  const lx = x + dx;
  const ly = y + dy;
  const needLeader = forceLeader || (Math.hypot(dx, dy) > 22 && align !== 'middle');
  const endX = lx + (align === 'end' ? 4 : align === 'middle' ? 0 : -4);
  const endY = dy < 0 && align === 'middle' ? (sub ? ly + 21 : ly + 6) : ly - 4;
  return `
    ${needLeader ? `<line x1="${x}" y1="${y}" x2="${endX}" y2="${endY}" stroke="#334155" stroke-width="1.35" stroke-dasharray="2.5,2"/>` : ''}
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
// MAP 1: OPERATION PIED PIPER — BRITISH EVACUATION (1–3 SEPTEMBER 1939)
// ============================================================================
function buildEvacuationMap() {
  const { geoPath, pt } = makeProj(-3.2, [50.5, 57.5], [-10.5, 49.7, 2.5, 58.6], 40, 18);

  // Complete European landmass fill — NEVER return null (every visible neighbour including Germany, Luxembourg, Isle of Man & Channel Islands renders cleanly!)
  const landSvg = renderCountries(geoPath, c10.features, (f) => {
    const c = f.properties.ADM0_A3;
    if (['GBR', 'IMN', 'JEY', 'GGY'].includes(c)) return { fill: '#f6efe0', stroke: '#334155', sw: 1.35 };
    if (c === 'IRL') return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.1 };
    return { fill: '#e2e8f0', stroke: '#64748b', sw: 1.1 };
  });

  const zones = [
    { lon: -4.25, lat: 50.55, rx: 58, ry: 21, label: 'DEVON & CORNWALL' },
    { lon: -2.78, lat: 51.18, rx: 55, ry: 18, label: 'SOMERSET & DORSET' },
    { lon: -3.85, lat: 52.32, rx: 48, ry: 29, label: 'RURAL WALES' },
    { lon: 1.18, lat: 52.42, rx: 52, ry: 25, label: 'NORFOLK &', sub: 'EAST ANGLIA' },
    { lon: -0.05, lat: 53.06, rx: 46, ry: 19, label: 'LINCOLNSHIRE' },
    { lon: -3.08, lat: 54.54, rx: 47, ry: 22, label: 'LAKE DISTRICT' },
    { lon: -4.45, lat: 57.08, rx: 62, ry: 28, label: 'SCOTTISH HIGHLANDS' },
  ];

  // Draw green reception ovals first, routes second, and reception text labels ABOVE routes so arrowheads NEVER obscure text!
  const zoneOvalsSvg = zones
    .map((z) => {
      const [zx, zy] = pt(z.lon, z.lat);
      return `<ellipse cx="${zx}" cy="${zy}" rx="${z.rx}" ry="${z.ry}" fill="#bbf7d0" fill-opacity="0.72" stroke="#15803d" stroke-width="2" stroke-dasharray="5,3"/>`;
    })
    .join('\n');

  const zoneLabelsSvg = zones
    .map((z) => {
      const [zx, zy] = pt(z.lon, z.lat);
      if (z.sub) {
        return `
      <g data-check-box="1">
        <text x="${zx}" y="${zy - 2}" text-anchor="middle" font-size="10.8" font-weight="900" fill="#14532d" stroke="#f0fdf4" stroke-width="3" paint-order="stroke">${esc(z.label)}</text>
        <text x="${zx}" y="${zy + 10.5}" text-anchor="middle" font-size="10.8" font-weight="900" fill="#14532d" stroke="#f0fdf4" stroke-width="3" paint-order="stroke">${esc(z.sub)}</text>
      </g>`;
      }
      return `
      <g data-check-box="1">
        <text x="${zx}" y="${zy + 4}" text-anchor="middle" font-size="11.2" font-weight="900" fill="#14532d" stroke="#f0fdf4" stroke-width="3" paint-order="stroke">${esc(z.label)}</text>
      </g>`;
    })
    .join('\n');

  // Arrowheads stop cleanly at the perimeter of each reception area (zero text collision!)
  const routes = [
    [pt(-0.12, 51.51), pt(-3.70, 50.72), 30],   // London -> Devon & Cornwall edge
    [pt(-0.12, 51.51), pt(-2.05, 51.24), -12],  // London -> Somerset & Dorset edge
    [pt(-0.12, 51.51), pt(0.66, 52.14), -12],   // London -> Norfolk & East Anglia edge
    [pt(-1.15, 50.84), pt(-2.22, 51.02), 12],   // Portsmouth & Southampton -> Dorset/Somerset edge
    [pt(-1.89, 52.48), pt(-3.16, 52.34), -8],   // Birmingham -> Rural Wales edge
    [pt(-2.99, 53.41), pt(-3.62, 52.68), 12],   // Liverpool -> North/Rural Wales edge
    [pt(-2.24, 53.48), pt(-2.88, 54.24), -12],  // Manchester -> Lake District edge
    [pt(-1.47, 53.38), pt(-0.68, 53.14), 8],    // Sheffield -> Lincolnshire / rural East Midlands edge
    [pt(-0.33, 53.74), pt(-0.12, 53.34), -8],   // Hull -> Lincolnshire edge
    [pt(-1.61, 54.98), pt(-2.48, 54.70), 10],   // Newcastle -> Lake District edge
    [pt(-4.32, 55.88), pt(-4.42, 56.72), -10],  // Glasgow & Clydebank -> Scottish Highlands edge
    [pt(-3.19, 55.95), pt(-3.78, 56.76), 12],   // Edinburgh -> Scottish Highlands / Perthshire edge
  ];

  const routesSvg = routes
    .map(([a, b, bend]) => `<path d="${quadArc(a, b, bend)}" fill="none" stroke="#15803d" stroke-width="3.0" marker-end="url(#arr-green)"/>`)
    .join('\n');

  // Note: Belfast is intentionally omitted from Operation Pied Piper (1–3 Sept 1939):
  // Northern Ireland did not conduct mass evacuation in Sept 1939 (evacuation followed in 1940–41).
  const cities = [
    [...pt(-0.12, 51.51), 16, 5, 'LONDON', '600,000+ evacuated', '#b91c1c', 'start', false],
    [...pt(-1.15, 50.84), 15, 12, 'Portsmouth & Southampton', 'Naval ports', '#b91c1c', 'start', false],
    [...pt(-1.89, 52.48), 15, 4, 'Birmingham', 'Factory hub', '#b91c1c', 'start', false],
    [...pt(-2.99, 53.41), -15, -4, 'Liverpool', '', '#b91c1c', 'end', false],
    [...pt(-2.24, 53.48), -18, -32, 'Manchester', '', '#b91c1c', 'end', true],
    [...pt(-1.47, 53.38), -4, 30, 'Sheffield', '', '#b91c1c', 'end', true],
    [...pt(-0.33, 53.74), 15, -6, 'Hull', '', '#b91c1c', 'start', false],
    [...pt(-1.61, 54.98), 15, 4, 'Newcastle', '', '#b91c1c', 'start', false],
    [...pt(-4.32, 55.88), -15, 5, 'Glasgow & Clydebank', 'Shipyards', '#b91c1c', 'end', false],
    [...pt(-3.19, 55.95), 15, 4, 'Edinburgh', '', '#b91c1c', 'start', false],
  ];

  const citiesSvg = cities.map((c) => cityCallout(...c)).join('\n');

  const [ireX, ireY] = pt(-7.85, 53.15);
  const [nthX, nthY] = pt(1.4, 55.2);
  const [irSeaX, irSeaY] = pt(-5.25, 53.72);
  const [chX, chY] = pt(-1.6, 50.1);
  const [fraX, fraY] = pt(1.5, 49.9);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerBar()}
    ${landSvg}
    ${chromeOverlayBar(
      'OPERATION PIED PIPER: BRITISH EVACUATION',
      '1–3 September 1939 • Moving 1.5 Million Children, Mothers & Teachers to Safer Countryside',
      'ENQUIRY 02 MAP'
    )}
    <text x="${nthX}" y="${nthY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" font-weight="700" fill="#3b6b8c" letter-spacing="2">NORTH SEA</text>
    <text x="${irSeaX}" y="${irSeaY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12" font-weight="700" fill="#3b6b8c" letter-spacing="1.5">IRISH SEA</text>
    <text x="${chX}" y="${chY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12.5" font-weight="700" fill="#3b6b8c" letter-spacing="1.5">ENGLISH CHANNEL</text>
    <text x="${ireX}" y="${ireY}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#64748b" letter-spacing="0.8">IRELAND</text>
    <text x="${ireX}" y="${ireY + 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">(Neutral)</text>
    <text x="${fraX}" y="${fraY}" text-anchor="middle" font-size="13" font-weight="800" fill="#64748b" letter-spacing="1.2">FRANCE</text>
    ${zoneOvalsSvg}
    ${routesSvg}
    ${zoneLabelsSvg}
    ${citiesSvg}
    <!-- Top-Right Historical Note -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="810" y="90" width="305" height="96" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <rect x="810" y="90" width="6" height="96" rx="3" fill="#d97706"/>
      <text x="826" y="112" font-size="13" font-weight="900" fill="#0f172a">Why Move to the Countryside?</text>
      <text x="826" y="130" font-size="11.4" font-weight="600" fill="#334155">Crowded docks &amp; factories in London,</text>
      <text x="826" y="146" font-size="11.4" font-weight="600" fill="#334155">Liverpool, Birmingham &amp; Glasgow faced</text>
      <text x="826" y="162" font-size="11.4" font-weight="600" fill="#334155">air raids; quiet counties like Devon,</text>
      <text x="826" y="178" font-size="11.4" font-weight="600" fill="#334155">Wales &amp; Norfolk were safer in Sept 1939.</text>
    </g>
    <!-- Bottom-Left Legend -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="28" y="640" width="366" height="174" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="44" y="664" font-size="12.5" font-weight="900" fill="#0f172a" letter-spacing="0.4">MAP KEY • OPERATION PIED PIPER (1939)</text>
      <line x1="44" y1="672" x2="378" y2="672" stroke="#cbd5e1" stroke-width="1.2"/>
      <circle cx="54" cy="692" r="6" fill="#ffffff" stroke="#b91c1c" stroke-width="2.2"/><circle cx="54" cy="692" r="3" fill="#b91c1c"/>
      <text x="69" y="696" font-size="11.8" font-weight="700" fill="#1e293b">British cities evacuated in September 1939</text>
      <rect x="45" y="709" width="18" height="12" rx="4" fill="#bbf7d0" stroke="#15803d" stroke-width="1.6" stroke-dasharray="3,2"/>
      <text x="69" y="719" font-size="11.8" font-weight="700" fill="#1e293b">Safer countryside "reception areas"</text>
      <line x1="44" y1="738" x2="63" y2="738" stroke="#15803d" stroke-width="3.2"/>
      <text x="69" y="742" font-size="11.8" font-weight="700" fill="#1e293b">Steam train &amp; bus evacuation routes</text>
      <text x="44" y="766" font-size="11.1" font-weight="700" fill="#475569">Key Fact: Around 1.5 million children, mothers &amp;</text>
      <text x="44" y="782" font-size="11.1" font-weight="700" fill="#475569">teachers left cities in 3 days; pupils wore cardboard</text>
      <text x="44" y="798" font-size="11.1" font-weight="700" fill="#475569">luggage labels and carried gas mask boxes.</text>
    </g>
  </svg>`;
}

// ============================================================================
// MAP 2: KINDERTRANSPORT RESCUE ROUTES (DEC 1938 – SEPT 1939)
// ============================================================================
function buildKindertransportMap() {
  const { geoPath, pt } = makeProj(7.5, [49.0, 53.5], [-1.8, 47.4, 17.6, 54.6], 36, 18);

  // Use true 1938 historical borders (Greater German Reich + Sudetenland + Rump Czechoslovakia):
  // Load from world_1938.geojson if present, or fall back to preserved 1938 compiled SVG paths.
  let basemapSvg = '';
  if (w38) {
    const landSvg = renderCountries(geoPath, w38.features, (f) => {
      const n = f.properties.NAME || f.properties.SUBJECTO || '';
      if (n === 'Germany' || n === 'East Prussia') return { fill: '#fed7aa', stroke: '#9a3412', sw: 1.4 };
      if (n.includes('Czechoslovak')) return { fill: '#fde68a', stroke: '#92400e', sw: 1.3 };
      if (n === 'Netherlands') return { fill: '#fef9c3', stroke: '#854d0e', sw: 1.3 };
      if (n === 'United Kingdom' || n === 'Great Britain') return { fill: '#dcfce7', stroke: '#166534', sw: 1.4 };
      return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.0 };
    });
    const sharpUkNl = renderCountries(
      geoPath,
      c10.features.filter((f) => ['GBR', 'NLD'].includes(f.properties.ADM0_A3)),
      (f) =>
        f.properties.ADM0_A3 === 'GBR'
          ? { fill: '#dcfce7', stroke: '#166534', sw: 1.4 }
          : { fill: '#fef9c3', stroke: '#854d0e', sw: 1.3 }
    );
    basemapSvg = `${landSvg}\n${sharpUkNl}`;
  } else {
    const fragPath = path.join(ROOT, 'scripts/components/ks2_ww2_1938_kindertransport_basemap.svgfrag');
    basemapSvg = fs.readFileSync(fragPath, 'utf8');
  }

  const pVienna = pt(16.37, 48.21);
  const pPrague = pt(14.43, 50.08);
  const pBerlin = pt(13.4, 52.52);
  const pFrankfurt = pt(8.68, 50.11);
  const pBentheim = pt(7.16, 52.3);
  const pEmmerich = pt(6.24, 51.84);
  const pHook = pt(4.13, 51.98);
  const pHarwich = pt(1.28, 51.94);
  const pLondon = pt(-0.08, 51.52);

  // Authentic Kindertransport rail corridors (staying 100% inside Germany & Netherlands — ZERO Belgium crossing!):
  // 1. Berlin -> Hannover -> Bad Bentheim border
  // 2. Prague -> Dresden/Leipzig/Hannover -> Bad Bentheim border (Winton's 8 Prague trains, Mar–Aug 1939)
  // 3. Bad Bentheim -> Utrecht/Rotterdam -> Hook of Holland
  // 4. Vienna -> Nuremberg -> Frankfurt -> Cologne/Rhine Valley -> Emmerich Dutch border -> Hook of Holland
  const railCorridors = [
    [
      [13.4, 52.52],
      [10.8, 52.45],
      [8.8, 52.38],
      [7.16, 52.3],
    ],
    [
      [14.43, 50.08],
      [12.9, 50.95],
      [11.2, 51.68],
      [9.3, 52.12],
      [7.16, 52.3],
    ],
    [
      [7.16, 52.3],
      [6.1, 52.22],
      [5.1, 52.1],
      [4.13, 51.98],
    ],
    [
      [16.37, 48.21],
      [13.6, 48.8],
      [11.1, 49.48],
      [8.68, 50.11],
    ],
    [
      [8.68, 50.11],
      [7.35, 50.8],
      [6.72, 51.42],
      [6.24, 51.84],
    ],
    [
      [6.24, 51.84],
      [5.25, 51.92],
      [4.13, 51.98],
    ],
  ];

  const railSvg = railCorridors
    .map((coords) => `<path d="${smoothPathFromCoords(pt, coords)}" fill="none" stroke="#b91c1c" stroke-width="3.3" marker-end="url(#arr-red)"/>`)
    .join('\n');

  const ferrySvg = `<path d="${quadArc(pHook, pHarwich, -20)}" fill="none" stroke="#1d4ed8" stroke-width="3.6" stroke-dasharray="8,5" marker-end="url(#arr-blue)"/>`;
  const ukTrainSvg = `<path d="${quadArc(pHarwich, pLondon, 12)}" fill="none" stroke="#15803d" stroke-width="3.6" marker-end="url(#arr-green)"/>`;

  const cities = [
    [...pBerlin, 15, 4, 'BERLIN', '1st train: 1 Dec 1938', '#b91c1c', 'start', false],
    [...pPrague, 15, -6, 'PRAGUE', '669 children on 8 trains', '#b91c1c', 'start', false],
    [...pVienna, -15, -6, 'VIENNA', '1st train: 10 Dec 1938', '#b91c1c', 'end', false],
    [...pFrankfurt, 16, -14, 'Frankfurt', 'Southern German hub', '#b91c1c', 'start', false],
    [...pBentheim, 10, -28, 'Bentheim Border', 'Crossed into safe Netherlands', '#d97706', 'middle', false],
    [...pHook, -14, 28, 'Hook of Holland', 'Hot cocoa & North Sea ferry', '#1d4ed8', 'end', false],
    [...pHarwich, 0, -28, 'Harwich Port', 'North Sea ferry arrival (Essex)', '#15803d', 'middle', false],
    [...pLondon, -14, 14, 'LONDON', 'Liverpool Street Station', '#15803d', 'end', false],
  ];

  const [gerX, gerY] = pt(10.6, 50.9);
  const [czX, czY] = pt(15.2, 49.4);
  const [nthX, nthY] = pt(2.6, 53.5);
  const [ukX, ukY] = pt(-1.15, 52.85);
  const [fraX, fraY] = pt(3.2, 49.2);
  const [belX, belY] = pt(4.65, 50.65);
  const [nldX, nldY] = pt(5.95, 52.95);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerBar()}
    ${basemapSvg}
    ${chromeOverlayBar(
      'THE KINDERTRANSPORT RESCUE ROUTES (1938–1939)',
      'December 1938 – September 1939 • Nearly 10,000 Unaccompanied Children Rescued Across Europe to Britain',
      'ENQUIRIES 04 & 05'
    )}
    <text x="${nthX}" y="${nthY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14.5" font-weight="700" fill="#3b6b8c" letter-spacing="2">NORTH SEA</text>
    <text x="${gerX}" y="${gerY}" text-anchor="middle" font-size="14" font-weight="800" fill="#7c2d12" letter-spacing="1.4">NAZI GERMANY</text>
    <text x="${czX}" y="${czY}" text-anchor="middle" font-size="10.8" font-weight="800" fill="#854d0e" letter-spacing="0.6">CZECHOSLOVAKIA</text>
    <text x="${czX}" y="${czY + 12.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#854d0e">(Occupied Mar 1939)</text>
    <text x="${ukX}" y="${ukY}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#14532d" letter-spacing="0.8">GREAT BRITAIN</text>
    <text x="${nldX}" y="${nldY}" text-anchor="middle" font-size="11" font-weight="800" fill="#713f12">NETHERLANDS</text>
    <text x="${belX}" y="${belY}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">BELGIUM</text>
    <text x="${fraX}" y="${fraY}" text-anchor="middle" font-size="13" font-weight="800" fill="#64748b" letter-spacing="1.2">FRANCE</text>
    ${railSvg}
    ${ferrySvg}
    ${ukTrainSvg}
    <!-- Secondary Emmerich Dutch border crossing dot on Rhine route -->
    <circle cx="${pEmmerich[0]}" cy="${pEmmerich[1]}" r="5.2" fill="#ffffff" stroke="#d97706" stroke-width="2.2"/>
    <circle cx="${pEmmerich[0]}" cy="${pEmmerich[1]}" r="2.5" fill="#d97706"/>
    ${cities.map((c) => cityCallout(...c)).join('\n')}
    <!-- Bottom-Left Key -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="28" y="636" width="406" height="178" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="44" y="660" font-size="12.5" font-weight="900" fill="#0f172a">MAP KEY • KINDERTRANSPORT RESCUE (1938–39)</text>
      <line x1="44" y1="668" x2="418" y2="668" stroke="#cbd5e1" stroke-width="1.2"/>
      <line x1="44" y1="687" x2="68" y2="687" stroke="#b91c1c" stroke-width="3.3"/>
      <text x="76" y="691" font-size="11.8" font-weight="700" fill="#1e293b">Passenger steam trains (Berlin, Prague &amp; Vienna)</text>
      <circle cx="56" cy="710" r="5.5" fill="#ffffff" stroke="#d97706" stroke-width="2.2"/><circle cx="56" cy="710" r="2.6" fill="#d97706"/>
      <text x="76" y="714" font-size="11.8" font-weight="700" fill="#1e293b">German–Dutch border crossings (Bentheim &amp; Emmerich)</text>
      <line x1="44" y1="733" x2="68" y2="733" stroke="#1d4ed8" stroke-width="3.5" stroke-dasharray="6,4"/>
      <text x="76" y="737" font-size="11.8" font-weight="700" fill="#1e293b">Overnight North Sea ferry (Hook of Holland → Harwich)</text>
      <line x1="44" y1="756" x2="68" y2="756" stroke="#15803d" stroke-width="3.5"/>
      <text x="76" y="760" font-size="11.8" font-weight="700" fill="#1e293b">British boat train to London Liverpool Street Station</text>
      <line x1="44" y1="774" x2="418" y2="774" stroke="#e2e8f0" stroke-width="1.1"/>
      <rect x="44" y="786" width="13" height="11" rx="2" fill="#fed7aa" stroke="#9a3412" stroke-width="1.2"/>
      <text x="61" y="795" font-size="10.4" font-weight="700" fill="#1e293b">Nazi Germany</text>
      <rect x="148" y="786" width="13" height="11" rx="2" fill="#fde68a" stroke="#92400e" stroke-width="1.2"/>
      <text x="165" y="795" font-size="10.4" font-weight="700" fill="#1e293b">Czechoslovakia</text>
      <rect x="262" y="786" width="13" height="11" rx="2" fill="#fef9c3" stroke="#854d0e" stroke-width="1.2"/>
      <text x="279" y="795" font-size="10.4" font-weight="700" fill="#1e293b">Netherlands</text>
      <rect x="358" y="786" width="13" height="11" rx="2" fill="#dcfce7" stroke="#166534" stroke-width="1.2"/>
      <text x="375" y="795" font-size="10.4" font-weight="700" fill="#1e293b">Britain</text>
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

  // Complete European landmass fill — NEVER return null!
  // Shade ALL Nazi Germany & Nazi-occupied Western Europe (Sept 1940–May 1941), incl. Germany, Luxembourg, Denmark, Norway & Channel Islands!
  const landSvg = renderCountries(geoPath, c10.features, (f) => {
    const c = f.properties.ADM0_A3;
    if (['GBR', 'IMN'].includes(c)) return { fill: '#f6efe0', stroke: '#334155', sw: 1.35 };
    if (c === 'IRL') return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.1 };
    if (['FRA', 'BEL', 'NLD', 'LUX', 'DEU', 'DNK', 'NOR', 'JEY', 'GGY'].includes(c)) {
      return { fill: '#fecaca', stroke: '#991b1b', sw: 1.2 };
    }
    return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.0 };
  });

  // Historically accurate Luftwaffe approach corridors that stay clear of unrelated city text:
  // - Calais -> London
  // - Flanders/Netherlands -> north of Thames Estuary -> Coventry (cleanly north of London label!)
  // - Occupied Netherlands -> Hull
  // - Normandy (Caen) -> Portsmouth & Southampton (curving slightly south-west into Solent)
  // - Cherbourg/Brittany -> Celtic/Irish Sea approach -> Liverpool (historically accurate over-water beam approach, zero collision with Bristol/Birmingham!)
  // - Brittany -> Plymouth
  const bomberPaths = [
    [
      [1.85, 50.95],
      [0.85, 51.18],
      [-0.08, 51.48],
    ],
    [
      [3.22, 51.42],
      [1.7, 52.15],
      [0.15, 52.45],
      [-1.44, 52.41],
    ],
    [
      [4.45, 52.1],
      [2.15, 52.95],
      [-0.28, 53.72],
    ],
    [
      [-0.37, 49.22],
      [-1.05, 49.95],
      [-1.24, 50.76],
    ],
    [
      [-1.7, 49.55],
      [-4.95, 49.75],
      [-6.15, 51.45],
      [-5.35, 53.25],
      [-3.08, 53.41],
    ],
    [
      [-3.95, 48.68],
      [-4.1, 49.5],
      [-4.14, 50.32],
    ],
  ];

  const vectorsSvg = bomberPaths
    .map((coords) => `<path d="${smoothPathFromCoords(pt, coords)}" fill="none" stroke="#b91c1c" stroke-width="2.8" stroke-dasharray="7,4" marker-end="url(#arr-red)"/>`)
    .join('\n');

  const cities = [
    [...pt(-0.12, 51.51), 16, -2, 'LONDON', 'Bombed 57 nights in a row', '#991b1b', 'start', false],
    [...pt(-1.51, 52.41), 16, 4, 'COVENTRY', '14 Nov 1940 raid', '#991b1b', 'start', false],
    [...pt(-1.89, 52.48), -15, -4, 'Birmingham', 'Spitfire & shell factories', '#b91c1c', 'end', false],
    [...pt(-2.99, 53.41), -18, 12, 'Liverpool', 'Main Atlantic food port', '#991b1b', 'end', false],
    [...pt(-2.24, 53.48), -8, -48, 'Manchester', 'Christmas Blitz Dec 1940', '#b91c1c', 'middle', true],
    [...pt(-1.47, 53.38), 15, 16, 'Sheffield', 'Steelworks', '#b91c1c', 'start', false],
    [...pt(-0.33, 53.74), 16, -16, 'Hull', '95% of homes damaged (1940–45)', '#991b1b', 'start', false],
    [...pt(-1.61, 54.98), 15, 4, 'Newcastle & Tyneside', 'Shipyards', '#b91c1c', 'start', false],
    [...pt(-4.4, 55.9), 15, -6, 'Clydebank (Glasgow)', 'Shipyards raided Mar 1941', '#991b1b', 'start', false],
    [...pt(-5.93, 54.6), -15, 4, 'Belfast', 'Docks raided Apr–May 1941', '#991b1b', 'end', false],
    [...pt(-3.55, 51.55), -15, -4, 'Swansea & Cardiff', 'Coal docks', '#b91c1c', 'end', false],
    [...pt(-2.59, 51.45), 14, 14, 'Bristol', 'Aircraft & docks', '#b91c1c', 'start', false],
    [...pt(-4.14, 50.37), -15, -4, 'Plymouth', 'Royal Navy dockyard', '#b91c1c', 'end', false],
    [...pt(-1.25, 50.85), 18, 12, 'Portsmouth & Southampton', 'Naval & Spitfire hub', '#b91c1c', 'start', false],
  ];

  const [nthX, nthY] = pt(2.65, 55.65);
  const [irX, irY] = pt(-5.2, 53.8);
  const [ireX, ireY] = pt(-7.85, 53.05);
  const [chX, chY] = pt(-2.2, 50.0);
  const [occX, occY] = pt(2.35, 49.55);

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
    <text x="${ireX}" y="${ireY}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#64748b" letter-spacing="0.8">IRELAND</text>
    <text x="${ireX}" y="${ireY + 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">(Neutral)</text>
    <g data-check-box="1">
      <text x="${occX}" y="${occY}" text-anchor="middle" font-size="12.2" font-weight="900" fill="#7f1d1d">NAZI GERMANY &amp; OCCUPIED EUROPE</text>
      <text x="${occX}" y="${occY + 15}" text-anchor="middle" font-size="10.8" font-weight="700" fill="#991b1b">(Luftwaffe Night-Bomber Airfields)</text>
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
  const ALLIED_A3 = new Set(['GBR', 'IMN', 'FRO', 'CAN', 'USA', 'ISL', 'GRL']);
  const AXIS_A3 = new Set(['FRA', 'BEL', 'NLD', 'LUX', 'NOR', 'DNK', 'DEU', 'AUT', 'ITA', 'POL', 'CZE', 'SVK', 'HUN', 'SVN', 'HRV', 'JEY', 'GGY']);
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
// MAP 5: THE WINDERMERE CHILDREN AIRLIFT (14 AUGUST 1945)
// ============================================================================
function buildWindermereMap() {
  // Upright Mercator projection across Britain & Central Europe (True North straight up everywhere!)
  const extent = [
    [28, MAP_TOP + 12],
    [W - 28, MAP_BOT - 12],
  ];
  const rawProj = d3Geo.geoMercator().fitExtent(extent, makeBoxFeature(-7.6, 46.2, 18.6, 57.5));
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

  // Render ALL visible Europe excluding modern split CZE/SVK, then render merged 1945 united Czechoslovakia!
  const landSvg = renderCountries(
    geoPath,
    c10.features.filter((f) => !['CZE', 'SVK'].includes(f.properties.ADM0_A3)),
    (f) => {
      const c = f.properties.ADM0_A3;
      if (['GBR', 'IMN', 'JEY', 'GGY'].includes(c)) return { fill: '#dcfce7', stroke: '#166534', sw: 1.35 };
      return { fill: '#e5e7eb', stroke: '#64748b', sw: 1.0 };
    }
  );
  const cskSvg = renderCountries(geoPath, [csk1945], () => ({ fill: '#fef9c3', stroke: '#854d0e', sw: 1.35 }));

  const pTerezin = pt(14.15, 50.51);
  const pPrague = pt(14.26, 50.1);
  const pCarlisle = pt(-2.81, 54.94); // RAF Crosby-on-Eden
  const pWindermere = pt(-2.92, 54.39); // Calgarth Estate, Troutbeck Bridge
  const pLondon = pt(-0.12, 51.51);
  const pBerlin = pt(13.4, 52.52);

  // Smooth northward great-circle-like arc across Germany & the North Sea (~789 mi direct / ~800 mi flown)
  const flightArc = quadArc(pPrague, pCarlisle, -48);
  const coachArc = quadArc(pCarlisle, pWindermere, -8);

  const cities = [
    [...pTerezin, 16, -12, 'Theresienstadt (Terezín)', 'Liberated May 1945', '#b45309', 'start', false],
    [...pPrague, -16, 18, '1. PRAGUE AIRFIELD', '300 child survivors board 10 RAF planes', '#1d4ed8', 'end', false],
    [...pCarlisle, 16, -8, '2. RAF Crosby-on-Eden (Carlisle)', 'Bombers land safely in Cumbria', '#1d4ed8', 'start', false],
    [...pWindermere, -16, 10, '3. LAKE WINDERMERE', 'Calgarth Estate sanctuary', '#15803d', 'end', false],
    [...pLondon, -16, 6, 'London', 'Central British Fund (CBF)', '#475569', 'end', false],
    [...pBerlin, 14, 4, 'Berlin', '', '#64748b', 'start', false],
  ];

  const [midX, midY] = pt(5.9, 53.75);
  const [nthX, nthY] = pt(2.6, 55.8);
  const [ukX, ukY] = pt(-1.6, 52.7);
  const [ireX, ireY] = pt(-7.1, 53.1);
  const [gerX, gerY] = pt(10.5, 52.8);
  const [cskX, cskY] = pt(15.6, 49.45);
  const [nldX, nldY] = pt(6.25, 53.12);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerBar()}
    ${landSvg}
    ${cskSvg}
    ${chromeOverlayBar(
      'AFTER THE WAR: THE WINDERMERE CHILDREN AIRLIFT (AUGUST 1945)',
      'How 10 Converted RAF Heavy Bombers Flew 300 Orphaned Child Survivors from Prague to Cumbria',
      'ENQUIRY 11 MAP'
    )}
    <text x="${nthX}" y="${nthY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" font-weight="700" fill="#3b6b8c" letter-spacing="2">NORTH SEA</text>
    <text x="${ukX}" y="${ukY}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#14532d" letter-spacing="0.8">GREAT BRITAIN</text>
    <text x="${ireX}" y="${ireY}" text-anchor="middle" font-size="10.8" font-weight="800" fill="#64748b">IRELAND</text>
    <text x="${ireX}" y="${ireY + 12}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748b">(Neutral)</text>
    <text x="${gerX}" y="${gerY}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#64748b" letter-spacing="1.4">GERMANY</text>
    <text x="${cskX}" y="${cskY}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#854d0e" letter-spacing="0.5">CZECHOSLOVAKIA</text>
    <text x="${nldX}" y="${nldY}" text-anchor="middle" font-size="9.8" font-weight="800" fill="#64748b">NETHERLANDS</text>
    <line x1="${pTerezin[0]}" y1="${pTerezin[1]}" x2="${pPrague[0]}" y2="${pPrague[1]}" stroke="#b45309" stroke-width="3.2"/>
    <path d="${flightArc}" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-dasharray="10,5" marker-end="url(#arr-blue)"/>
    <path d="${coachArc}" fill="none" stroke="#15803d" stroke-width="3.6" marker-end="url(#arr-green)"/>
    <!-- Flight Pill -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="${midX - 142}" y="${midY - 22}" width="284" height="40" rx="8" fill="#1e3a8a" stroke="#ffffff" stroke-width="1.6"/>
      <text x="${midX}" y="${midY - 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">✈ 10 RAF SHORT STIRLING BOMBERS</text>
      <text x="${midX}" y="${midY + 11}" text-anchor="middle" font-size="10.8" font-weight="700" fill="#fde68a">14 August 1945 • ~800 Miles to Safety</text>
    </g>
    ${cities.map((c) => cityCallout(...c)).join('\n')}
    <!-- Bottom-Left Key -->
    <g filter="url(#card-shadow)" data-check-box="1">
      <rect x="28" y="646" width="386" height="166" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
      <text x="44" y="670" font-size="12.5" font-weight="900" fill="#0f172a">MAP KEY • THE WINDERMERE AIRLIFT (AUG 1945)</text>
      <line x1="44" y1="678" x2="398" y2="678" stroke="#cbd5e1" stroke-width="1.2"/>
      <line x1="44" y1="698" x2="68" y2="698" stroke="#b45309" stroke-width="3.2"/>
      <text x="76" y="702" font-size="11.8" font-weight="700" fill="#1e293b">Overland journey from liberated Theresienstadt</text>
      <line x1="44" y1="722" x2="68" y2="722" stroke="#1d4ed8" stroke-width="3.6" stroke-dasharray="7,4"/>
      <text x="76" y="726" font-size="11.8" font-weight="700" fill="#1e293b">Flight of 10 converted RAF Short Stirling bombers</text>
      <line x1="44" y1="746" x2="68" y2="746" stroke="#15803d" stroke-width="3.6"/>
      <text x="76" y="750" font-size="11.8" font-weight="700" fill="#1e293b">Coaches from Carlisle to Calgarth Estate, Windermere</text>
      <line x1="44" y1="766" x2="398" y2="766" stroke="#e2e8f0" stroke-width="1.1"/>
      <rect x="44" y="779" width="14" height="11" rx="2" fill="#fef9c3" stroke="#854d0e" stroke-width="1.2"/>
      <text x="63" y="788" font-size="10.8" font-weight="700" fill="#1e293b">Czechoslovakia (1945)</text>
      <rect x="208" y="779" width="14" height="11" rx="2" fill="#dcfce7" stroke="#166534" stroke-width="1.2"/>
      <text x="227" y="788" font-size="10.8" font-weight="700" fill="#1e293b">Great Britain (Sanctuary)</text>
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
