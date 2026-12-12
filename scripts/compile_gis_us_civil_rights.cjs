/**
 * scripts/compile_gis_us_civil_rights.cjs
 *
 * Generates two verified d3-geo Natural Earth / Census SVG maps for `us_civil_rights`:
 *  1. `public/images/us_civil_rights/maps/uscr_enq3_sitins_freedom_rides_mono.svg` (700x290 pure #000000 print map)
 *  2. `public/images/us_civil_rights/maps/uscr_era_atlas_civil_rights_1954_1968.svg` (1080x740 full-colour Digital Era Atlas)
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, loadWorld50mWith1991Crimea, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'us_civil_rights', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'us_civil_rights_maps');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

function downloadJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'HistoryStep-GIS/1.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(downloadJson(res.headers.location));
        }
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => resolve(JSON.parse(raw)));
      })
      .on('error', reject);
  });
}

async function getUsStatesGeoJson() {
  const cachePath = path.join(ROOT, 'temp_backups', 'gis_cache', 'us_states_10m_topo.json');
  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  let topo;
  if (fs.existsSync(cachePath)) {
    topo = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  } else {
    topo = await downloadJson('https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json');
    fs.writeFileSync(cachePath, JSON.stringify(topo));
  }
  return rewindForD3(topojson.feature(topo, topo.objects.states));
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function geoBoxFeature(minLon, minLat, maxLon, maxLat) {
  // MultiPoint bounding frame avoids spherical polygon winding ambiguity in fitExtent
  const pts = [];
  for (let lon = minLon; lon <= maxLon; lon += 2) {
    pts.push([lon, minLat], [lon, maxLat]);
  }
  for (let lat = minLat; lat <= maxLat; lat += 2) {
    pts.push([minLon, lat], [maxLon, lat]);
  }
  return { type: 'MultiPoint', coordinates: pts };
}

function buildMonoPrintMap(usStates) {
  const W = 700;
  const H = 290;
  const excluded = new Set(['Alaska', 'Hawaii', 'Puerto Rico', 'United States Virgin Islands', 'Guam', 'American Samoa', 'Commonwealth of the Northern Mariana Islands']);
  const contig = {
    type: 'FeatureCollection',
    features: usStates.features.filter((f) => !excluded.has(f.properties && (f.properties.name || f.properties.NAME))),
  };

  const proj = d3Geo
    .geoConicEqualArea()
    .parallels([30, 39])
    .rotate([83.8, 0])
    .fitExtent(
      [
        [170, 12],
        [W - 170, H - 12],
      ],
      geoBoxFeature(-92.0, 29.8, -75.5, 39.5),
    );
  const pathGen = d3Geo.geoPath(proj);
  const statesD = cleanPath(pathGen(contig));

  const stateLabels = [
    { txt: 'MS', lon: -89.8, lat: 33.2 },
    { txt: 'AL', lon: -86.8, lat: 31.4 },
    { txt: 'GA', lon: -83.2, lat: 32.6 },
    { txt: 'SC', lon: -80.8, lat: 33.9 },
    { txt: 'NC', lon: -78.1, lat: 35.4 },
    { txt: 'VA', lon: -78.7, lat: 37.5 },
    { txt: 'TN', lon: -85.1, lat: 35.8 },
  ];
  const stateLabelsSvg = stateLabels
    .map((s) => {
      const p = proj([s.lon, s.lat]);
      if (!p) return '';
      return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.4" font-weight="800" fill="#475569">${s.txt}</text>`;
    })
    .join('\n');

  const leg1 = cleanPath(pathGen({ type: 'LineString', coordinates: [[-79.79, 36.07], [-86.78, 36.16]] })); // Greensboro -> Nashville
  const leg2 = cleanPath(pathGen({ type: 'LineString', coordinates: [[-77.04, 38.91], [-79.79, 36.07], [-84.39, 33.75], [-85.83, 33.66], [-86.81, 33.52]] })); // DC -> Anniston/Birmingham
  const leg3 = cleanPath(pathGen({ type: 'LineString', coordinates: [[-86.81, 33.52], [-86.30, 32.37], [-90.18, 32.30]] })); // Birmingham -> Montgomery -> Jackson

  const cities = [
    { lon: -79.79, lat: 36.07, bx: 492, by: 108, bw: 194, bh: 20, title: 'GREENSBORO, NC • FEB 1960' },
    { lon: -86.78, lat: 36.16, bx: 14, by: 24, bw: 196, bh: 20, title: 'NASHVILLE & RALEIGH • 1960' },
    { lon: -77.04, lat: 38.91, bx: 492, by: 20, bw: 194, bh: 20, title: 'WASHINGTON D.C. • MAY 1961' },
    { lon: -85.83, lat: 33.66, bx: 474, by: 242, bw: 212, bh: 20, title: 'ANNISTON & BIRMINGHAM, AL • MAY 1961' },
    { lon: -90.18, lat: 32.30, bx: 14, by: 242, bw: 206, bh: 20, title: 'MONTGOMERY → JACKSON, MS • 1961' },
  ];

  const cityMarkup = cities
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#000000" stroke-width="1.1"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="#000000" stroke="#ffffff" stroke-width="1.3"/>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="3" fill="#ffffff" stroke="#000000" stroke-width="1.3"/>
        <text x="${p.bx + 6}" y="${p.by + (p.sub ? 12.5 : 13)}" font-family="Inter, Arial, sans-serif" font-size="7.8" font-weight="900" fill="#000000">${esc(p.title)}</text>
        ${p.sub ? `<text x="${p.bx + 6}" y="${p.by + 24.5}" font-family="Inter, Arial, sans-serif" font-size="7.2" font-weight="600" fill="#000000">${esc(p.sub)}</text>` : ''}
      </g>`;
    })
    .join('\n');

  // Route leg pills
  const pLeg1 = proj([-83.3, 36.5]);
  const pLeg2 = proj([-81.8, 34.9]);
  const pLeg3 = proj([-88.2, 32.4]);
  const legPills = [
    { label: 'LEG 1', x: pLeg1[0], y: pLeg1[1] - 12 },
    { label: 'LEG 2', x: pLeg2[0] + 10, y: pLeg2[1] + 4 },
    { label: 'LEG 3', x: pLeg3[0], y: pLeg3[1] + 14 },
  ]
    .map(
      (b) => `
      <g data-check-box="1">
        <rect x="${(b.x - 18).toFixed(1)}" y="${(b.y - 7).toFixed(1)}" width="36" height="13" rx="2.5" fill="#000000"/>
        <text x="${b.x.toFixed(1)}" y="${(b.y + 2.5).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="7.4" font-weight="900" fill="#ffffff">${b.label}</text>
      </g>`,
    )
    .join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <defs>
    <clipPath id="map-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}"/></clipPath>
    <marker id="cr-arr" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
      <polygon points="0,0.5 7,3.5 0,6.5" fill="#000000"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <g clip-path="url(#map-clip)">
    <path d="${statesD}" fill="#f1f5f9" stroke="#334155" stroke-width="0.9"/>
    ${stateLabelsSvg}
    <path d="${leg1}" fill="none" stroke="#000000" stroke-width="1.8" stroke-dasharray="4 2.5" marker-end="url(#cr-arr)"/>
    <path d="${leg2}" fill="none" stroke="#000000" stroke-width="2.2" marker-end="url(#cr-arr)"/>
    <path d="${leg3}" fill="none" stroke="#000000" stroke-width="2.2" marker-end="url(#cr-arr)"/>
    ${cityMarkup}
    ${legPills}
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" fill="none" stroke="#000000" stroke-width="1.5"/>
</svg>`;

  const outPath = path.join(OUT_DIR, 'uscr_enq3_sitins_freedom_rides_mono.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function buildColourDigitalAtlas(usStates) {
  const W = 1080;
  const H = 740;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const excluded = new Set(['Alaska', 'Hawaii', 'Puerto Rico', 'United States Virgin Islands', 'Guam', 'American Samoa', 'Commonwealth of the Northern Mariana Islands']);
  const contig = {
    type: 'FeatureCollection',
    features: usStates.features.filter((f) => !excluded.has(f.properties && (f.properties.name || f.properties.NAME))),
  };

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [36, 86],
        [W - 36, H - 78],
      ],
      geoBoxFeature(-124.0, 17.5, 2.5, 55.5),
    );
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const statesD = cleanPath(pathGen(contig));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const freedomRoute = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[-77.04, 38.91], [-79.79, 36.07], [-86.81, 33.52], [-86.30, 32.37], [-90.18, 32.30]],
    }),
  );
  const transatlanticArc = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[-86.30, 32.37], [-77.04, 38.91], [-2.59, 51.45]],
    }),
  );
  const mexicoArc = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[-118.24, 34.05], [-99.13, 19.43]],
    }),
  );

  const pins = [
    { n: '1', lon: -87.63, lat: 41.88, bx: 180, by: 76, bw: 256, bh: 46, title: 'CHICAGO & DETROIT (1955–67)', sub: 'Emmett Till funeral; housing & urban uprisings' },
    { n: '2', lon: -77.04, lat: 38.91, bx: 472, by: 76, bw: 256, bh: 46, title: 'WASHINGTON & GREENSBORO', sub: '1954 Brown, 1960 Sit-Ins & 1963 March' },
    { n: '3', lon: -2.59, lat: 51.45, bx: 786, by: 164, bw: 266, bh: 46, title: 'BRISTOL & LONDON, UK (1963–68)', sub: 'Bristol Bus Boycott & UK Race Relations Acts' },
    { n: '4', lon: -118.24, lat: 34.05, bx: 24, by: 318, bw: 242, bh: 46, title: 'WATTS & OAKLAND (1965–68)', sub: '1965 uprising & Black Panther breakfast clubs' },
    { n: '5', lon: -86.30, lat: 32.37, bx: 556, by: 466, bw: 268, bh: 46, title: 'DEEP SOUTH HEARTLAND (1955–65)', sub: 'Little Rock, Montgomery, Birmingham & Selma' },
    { n: '6', lon: -99.13, lat: 19.43, bx: 68, by: 598, bw: 268, bh: 46, title: 'MEXICO CITY OLYMPICS (1968)', sub: 'Smith, Carlos & Norman Black Power salute' },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#0f2440" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="#991b1b" stroke="#ffffff" stroke-width="2"/>
      <text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="900" fill="#ffffff">${p.n}</text>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="6" fill="#ffffff" stroke="#0f2440" stroke-width="1.8"/>
        <text x="${p.bx + 10}" y="${p.by + 18}" font-family="Inter, Arial, sans-serif" font-size="10.8" font-weight="900" fill="#0f172a">${p.n}. ${esc(p.title)}</text>
        <text x="${p.bx + 10}" y="${p.by + 35}" font-family="Inter, Arial, sans-serif" font-size="9.6" font-weight="600" fill="#334155">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <defs><clipPath id="atlas-clip"><rect x="0" y="56" width="${W}" height="${H - 108}"/></clipPath></defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#e0f2fe"/>
  <g clip-path="url(#atlas-clip)">
    <path d="${gratD}" fill="none" stroke="#bae6fd" stroke-width="0.8"/>
    <path d="${landD}" fill="#f8fafc" stroke="#475569" stroke-width="1.15"/>
    <path d="${statesD}" fill="#f1f5f9" stroke="#64748b" stroke-width="0.8"/>
    <path d="${freedomRoute}" fill="none" stroke="#991b1b" stroke-width="2.6" stroke-dasharray="5 3"/>
    <path d="${transatlanticArc}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="6 4"/>
    <path d="${mexicoArc}" fill="none" stroke="#b45309" stroke-width="2.4" stroke-dasharray="5 3"/>
    ${pinMarkup}
  </g>
  <rect x="0" y="0" width="${W}" height="56" fill="#0f2440"/>
  <text x="24" y="23" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1.2">KEY STAGE 3 · US CIVIL RIGHTS &amp; GLOBAL PROTEST ATLAS (1954–1968)</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="18" font-weight="900" fill="#ffffff">From Deep South Boycotts and Northern Cities to Bristol and Mexico City</text>
  <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f2440"/>
  <text x="24" y="${H - 21}" font-family="Inter, Arial, sans-serif" font-size="11.4" font-weight="700" fill="#f8fafc">KS3 BIG PICTURE: Non-violent campaigns broke Southern laws, northern housing sparked Black Power, and Bristol &amp; Mexico City forged global solidarity.</text>
</svg>`;

  const outPath = path.join(OUT_DIR, 'uscr_era_atlas_civil_rights_1954_1968.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

async function main() {
  const usStates = await getUsStatesGeoJson();
  const monoSvg = buildMonoPrintMap(usStates);
  const monoPng = path.join(SHOT_DIR, 'uscr_enq3_sitins_freedom_rides_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('✅ Verified monochrome d3-geo print map (0 overlaps / 0 clips)');

  const atlasSvg = buildColourDigitalAtlas(usStates);
  const atlasPng = path.join(SHOT_DIR, 'uscr_era_atlas_civil_rights_1954_1968.png');
  await verifyAndScreenshotSvg(atlasSvg, atlasPng, 1080);
  console.log('✅ Verified full-colour d3-geo Era Atlas (0 overlaps / 0 clips)');
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
