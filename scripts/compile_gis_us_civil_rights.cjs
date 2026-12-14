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
const { compileLessonMapBatch } = require('./ks3_lesson_map_renderer.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'us_civil_rights', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'us_civil_rights_maps');
const PINS_OUT_PATH = path.join(ROOT, 'scripts', 'us_civil_rights_map_pins.json');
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

const JIM_CROW_STATES = [
  'Texas', 'Oklahoma', 'Missouri', 'Arkansas', 'Louisiana', 'Mississippi',
  'Alabama', 'Tennessee', 'Kentucky', 'Georgia', 'Florida', 'South Carolina',
  'North Carolina', 'Virginia', 'West Virginia', 'Maryland', 'Delaware',
];

const US_STATE_ABBREVS = [
  { txt: 'TX', lon: -99.3, lat: 31.5 },
  { txt: 'OK', lon: -97.5, lat: 35.5 },
  { txt: 'KS', lon: -98.3, lat: 38.5 },
  { txt: 'AR', lon: -92.4, lat: 35.4 },
  { txt: 'LA', lon: -92.0, lat: 31.1 },
  { txt: 'MS', lon: -89.7, lat: 32.8 },
  { txt: 'AL', lon: -86.8, lat: 32.7 },
  { txt: 'TN', lon: -86.3, lat: 35.8 },
  { txt: 'GA', lon: -83.4, lat: 32.7 },
  { txt: 'FL', lon: -81.6, lat: 28.4 },
  { txt: 'SC', lon: -80.9, lat: 33.9 },
  { txt: 'NC', lon: -79.4, lat: 35.5 },
  { txt: 'VA', lon: -78.8, lat: 37.5 },
  { txt: 'IL', lon: -89.2, lat: 40.0 },
];

function buildUscrLessonConfigs(usStates) {
  return [
    {
      id: 'uscr-l1',
      lessonKey: 'lesson_1',
      filename: 'uscr_map_l1_jim_crow_brown_till_1954_1955.svg',
      usStates,
      highlightStates: JIM_CROW_STATES,
      highlightFill: '#fde68a',
      stateLabels: US_STATE_ABBREVS,
      bounds: [-106, 25, -72, 44],
      eyebrow: 'KS3 HISTORY • ENQUIRY 1: JIM CROW, BROWN V. BOARD & EMMETT TILL (1954–1955)',
      title: 'The 17 Segregated States, Topeka (Brown v. Board) & Emmett Till’s Mississippi',
      footer: 'KS3 BIG PICTURE: Winning Brown v. Board in Washington did not shield Black citizens from local Jim Crow terror in Mississippi.',
      legend: [
        { kind: 'zone', color: '#fde68a', stroke: '#b45309', label: '17 states enforcing school segregation (1954)' },
      ],
      legendX: 18,
      legendY: 612,
      legendW: 304,
      pins: [
        { lon: -95.69, lat: 39.05, bx: 18, by: 72, bw: 266, bh: 46, color: '#1d4ed8', title: 'TOPEKA, KANSAS (MAY 1954)', sub: 'Linda Brown’s case ended legal school segregation' },
        { lon: -87.63, lat: 41.88, bx: 344, by: 72, bw: 266, bh: 46, color: '#7c3aed', title: 'CHICAGO, ILLINOIS (AUG 1955)', sub: 'Emmett Till’s home; Mamie Till held open funeral' },
        { lon: -77.04, lat: 38.91, bx: 786, by: 72, bw: 274, bh: 46, color: '#0f766e', title: 'WASHINGTON D.C. (SUPREME COURT)', sub: 'Thurgood Marshall won 9–0 Brown v. Board ruling' },
        { lon: -90.21, lat: 33.65, bx: 18, by: 444, bw: 266, bh: 46, color: '#dc2626', title: 'MONEY, MISSISSIPPI (AUG 1955)', sub: '14-year-old Emmett Till murdered; killers acquitted' },
        { lon: -90.18, lat: 32.30, bx: 786, by: 598, bw: 274, bh: 46, color: '#b45309', title: 'JACKSON, MISSISSIPPI (1954–55)', sub: 'White Citizens’ Councils used jobs & loans to resist' },
      ],
    },
    {
      id: 'uscr-l2',
      lessonKey: 'lesson_2',
      filename: 'uscr_map_l2_montgomery_little_rock_1955_1957.svg',
      usStates,
      highlightStates: ['Alabama', 'Arkansas'],
      highlightFill: '#dbeafe',
      stateLabels: US_STATE_ABBREVS,
      bounds: [-97, 29, -75, 41],
      eyebrow: 'KS3 HISTORY • ENQUIRY 2: MONTGOMERY & THE LITTLE ROCK NINE (1955–1957)',
      title: 'Grassroots Bus Boycott in Alabama & Federal Troops at Little Rock',
      footer: 'KS3 BIG PICTURE: Organised carpools in Montgomery and federal intervention at Little Rock broke open public buses and schools.',
      legend: [
        { kind: 'zone', color: '#dbeafe', stroke: '#1d4ed8', label: 'Flashpoint states: Arkansas & Alabama' },
      ],
      legendX: 18,
      legendY: 612,
      legendW: 268,
      pins: [
        { lon: -92.29, lat: 34.75, bx: 18, by: 72, bw: 274, bh: 46, color: '#dc2626', title: 'LITTLE ROCK, ARKANSAS (1957)', sub: 'Faubus blocked 9 teens; Eisenhower sent 101st Airborne' },
        { lon: -90.18, lat: 32.30, bx: 18, by: 454, bw: 256, bh: 46, color: '#7c3aed', title: 'DEEP SOUTH RESISTANCE', sub: 'Massive Resistance campaigns defied court orders' },
        { lon: -86.30, lat: 32.37, bx: 450, by: 598, bw: 278, bh: 46, color: '#1d4ed8', title: 'MONTGOMERY, ALABAMA (1955–56)', sub: 'Rosa Parks, Jo Ann Robinson & 381-day bus boycott' },
        { lon: -84.39, lat: 33.75, bx: 786, by: 368, bw: 274, bh: 46, color: '#b45309', title: 'ATLANTA & SOUTHERN SCLC', sub: 'Boycott victory launched Martin Luther King Jr. & SCLC' },
        { lon: -77.04, lat: 38.91, bx: 786, by: 72, bw: 274, bh: 46, color: '#0f766e', title: 'WASHINGTON D.C. (1956–57)', sub: 'Browder v. Gayle ended bus rules; 1957 troop order' },
      ],
    },
    {
      id: 'uscr-l3',
      lessonKey: 'lesson_3',
      filename: 'uscr_map_l3_sit_ins_freedom_rides_1960_1961.svg',
      usStates,
      highlightStates: ['North Carolina', 'Tennessee', 'Alabama', 'Mississippi'],
      highlightFill: '#fef3c7',
      stateLabels: US_STATE_ABBREVS,
      bounds: [-93, 29.5, -75, 40.5],
      eyebrow: 'KS3 HISTORY • ENQUIRY 3: SIT-INS & FREEDOM RIDES (1960–1961)',
      title: 'Greensboro & Nashville Sit-Ins and the 1961 Interstate Freedom Rides',
      footer: 'KS3 BIG PICTURE: Student sit-ins sparked SNCC, and relentless Freedom Riders forced federal desegregation of interstate bus depots.',
      routes: [
        { color: '#dc2626', dash: '6 3', coords: [[-77.04, 38.91], [-79.79, 36.07], [-84.39, 33.75], [-85.83, 33.66], [-86.81, 33.52], [-86.30, 32.37], [-90.18, 32.30]] },
      ],
      legend: [
        { kind: 'line', color: '#dc2626', dash: '6 3', label: '1961 CORE / SNCC Freedom Ride route' },
      ],
      legendX: 18,
      legendY: 612,
      legendW: 266,
      pins: [
        { lon: -86.78, lat: 36.16, bx: 18, by: 72, bw: 274, bh: 46, color: '#7c3aed', title: 'NASHVILLE, TENNESSEE (1960–61)', sub: 'Diane Nash trained sit-ins & kept Freedom Rides alive' },
        { lon: -79.79, lat: 36.07, bx: 356, by: 72, bw: 268, bh: 46, color: '#b45309', title: 'GREENSBORO & RALEIGH, NC (1960)', sub: '4 Black freshmen sparked 70,000 sit-ins; Ella Baker' },
        { lon: -77.04, lat: 38.91, bx: 786, by: 72, bw: 274, bh: 46, color: '#0f766e', title: 'WASHINGTON D.C. (MAY–NOV 1961)', sub: 'Rides started here; Kennedy ICC banned depot signs' },
        { lon: -85.83, lat: 33.66, bx: 786, by: 598, bw: 274, bh: 46, color: '#dc2626', title: 'ANNISTON & BIRMINGHAM (MAY 1961)', sub: 'KKK firebombed Greyhound bus & beat Riders' },
        { lon: -90.18, lat: 32.30, bx: 18, by: 454, bw: 266, bh: 46, color: '#1d4ed8', title: 'JACKSON, MISSISSIPPI (1961)', sub: 'Over 300 Freedom Riders jailed in Parchman Farm' },
      ],
    },
    {
      id: 'uscr-l4',
      lessonKey: 'lesson_4',
      filename: 'uscr_map_l4_birmingham_march_washington_1963.svg',
      usStates,
      highlightStates: ['Alabama'],
      highlightFill: '#fee2e2',
      stateLabels: US_STATE_ABBREVS,
      bounds: [-91, 29.5, -72, 42.5],
      eyebrow: 'KS3 HISTORY • ENQUIRY 4: BIRMINGHAM & MARCH ON WASHINGTON (1963)',
      title: 'From “Bombingham” & the Children’s Crusade to 250,000 in Washington D.C.',
      footer: 'KS3 BIG PICTURE: Television shock over Birmingham police dogs pushed Kennedy’s Civil Rights Bill—rallied by 250,000 in Washington.',
      routes: [
        { color: '#1d4ed8', dash: '7 4', coords: [[-86.81, 33.52], [-84.39, 33.75], [-77.04, 38.91]] },
      ],
      legend: [
        { kind: 'line', color: '#1d4ed8', dash: '7 4', label: '1963 momentum from Birmingham to D.C.' },
      ],
      legendX: 18,
      legendY: 612,
      legendW: 278,
      pins: [
        { lon: -87.57, lat: 33.21, bx: 18, by: 256, bw: 266, bh: 46, color: '#b45309', title: 'TUSCALOOSA, ALABAMA (JUNE 1963)', sub: 'Governor George Wallace stood in schoolhouse door' },
        { lon: -86.81, lat: 33.52, bx: 18, by: 530, bw: 274, bh: 46, color: '#dc2626', title: 'BIRMINGHAM, ALABAMA (1963)', sub: 'Letter from Jail, Children’s Crusade & 16th St bombing' },
        { lon: -84.39, lat: 33.75, bx: 450, by: 598, bw: 266, bh: 46, color: '#0f766e', title: 'ATLANTA (SCLC & SNCC)', sub: 'Regional headquarters coordinating 1963 protests' },
        { lon: -77.04, lat: 38.91, bx: 786, by: 368, bw: 274, bh: 46, color: '#1d4ed8', title: 'WASHINGTON D.C. (28 AUG 1963)', sub: 'Randolph, Rustin & King’s “I Have a Dream” speech' },
        { lon: -74.01, lat: 40.71, bx: 786, by: 72, bw: 274, bh: 46, color: '#7c3aed', title: 'NEW YORK & NATIONAL SUPPORT', sub: 'Union & northern marches backed the 1963–64 Act' },
      ],
    },
    {
      id: 'uscr-l5',
      lessonKey: 'lesson_5',
      filename: 'uscr_map_l5_freedom_summer_selma_1964_1965.svg',
      usStates,
      highlightStates: ['Mississippi', 'Alabama'],
      highlightFill: '#fde68a',
      stateLabels: US_STATE_ABBREVS,
      bounds: [-93, 29.5, -75, 40.5],
      eyebrow: 'KS3 HISTORY • ENQUIRY 5: FREEDOM SUMMER, SELMA & THE VOTE (1964–1965)',
      title: 'Mississippi’s Freedom Summer & The 54-Mile Selma-to-Montgomery March',
      footer: 'KS3 BIG PICTURE: Bloody Sunday at Edmund Pettus Bridge outraged the nation and produced the Voting Rights Act of 6 August 1965.',
      routes: [
        { color: '#0f766e', dash: '6 3', coords: [[-87.02, 32.41], [-86.30, 32.37]] },
      ],
      legend: [
        { kind: 'zone', color: '#fde68a', stroke: '#b45309', label: 'Core voting-rights struggle states' },
      ],
      legendX: 18,
      legendY: 612,
      legendW: 256,
      pins: [
        { lon: -89.12, lat: 32.77, bx: 18, by: 72, bw: 274, bh: 46, color: '#dc2626', title: 'NESHOBA / PHILADELPHIA, MS (1964)', sub: 'KKK murdered Chaney, Goodman & Schwerner' },
        { lon: -90.18, lat: 32.30, bx: 18, by: 348, bw: 266, bh: 46, color: '#7c3aed', title: 'MISSISSIPPI FREEDOM SUMMER', sub: 'Bob Moses, 1,000 volunteers & Freedom Schools' },
        { lon: -87.02, lat: 32.41, bx: 444, by: 598, bw: 266, bh: 46, color: '#b45309', title: 'SELMA, ALABAMA (MARCH 1965)', sub: 'Amelia Boynton & John Lewis on Bloody Sunday' },
        { lon: -86.30, lat: 32.37, bx: 786, by: 368, bw: 274, bh: 46, color: '#0f766e', title: 'MONTGOMERY STATE CAPITOL', sub: '25,000 marchers completed the 54-mile march' },
        { lon: -77.04, lat: 38.91, bx: 786, by: 72, bw: 274, bh: 46, color: '#1d4ed8', title: 'WASHINGTON D.C. (6 AUG 1965)', sub: 'Johnson signed the Voting Rights Act into law' },
      ],
    },
    {
      id: 'uscr-l6',
      lessonKey: 'lesson_6',
      filename: 'uscr_map_l6_malcolm_x_black_power_1964_1968.svg',
      usStates,
      highlightStates: ['California', 'Illinois', 'Michigan', 'New York'],
      highlightFill: '#e0e7ff',
      bounds: [-125, 25, -67, 49],
      eyebrow: 'KS3 HISTORY • ENQUIRY 6: MALCOLM X, BLACK POWER & THE NORTH (1964–1968)',
      title: 'De Facto Segregation, Urban Uprisings & The Rise of Black Power',
      footer: 'KS3 BIG PICTURE: Outside the South, redlining, poor housing, and policing sparked Malcolm X’s message, urban riots, and the Black Panthers.',
      legend: [
        { kind: 'zone', color: '#e0e7ff', stroke: '#4338ca', label: 'Key northern & western Black Power hubs' },
      ],
      legendX: 18,
      legendY: 612,
      legendW: 268,
      pins: [
        { lon: -122.27, lat: 37.80, bx: 18, by: 72, bw: 274, bh: 46, color: '#1d4ed8', title: 'OAKLAND & WATTS, CA (1965–66)', sub: 'Watts riots 1965; Newton & Seale founded Panthers' },
        { lon: -87.63, lat: 41.88, bx: 350, by: 72, bw: 268, bh: 46, color: '#0f766e', title: 'CHICAGO HOUSING CAMPAIGN (1966)', sub: 'King challenged northern redlining & slumlords' },
        { lon: -83.05, lat: 42.33, bx: 786, by: 72, bw: 274, bh: 46, color: '#b45309', title: 'DETROIT UPRISING (1967)', sub: 'Kerner Report warned US splitting into two societies' },
        { lon: -73.95, lat: 40.81, bx: 786, by: 368, bw: 274, bh: 46, color: '#7c3aed', title: 'HARLEM, NEW YORK (1964–65)', sub: 'Malcolm X urged self-defence & Black pride; shot 1965' },
        { lon: -90.05, lat: 35.15, bx: 786, by: 598, bw: 274, bh: 46, color: '#dc2626', title: 'GREENWOOD & MEMPHIS (1966–68)', sub: 'Carmichael’s Black Power call; King murdered 1968' },
      ],
    },
    {
      id: 'uscr-l7',
      lessonKey: 'lesson_7',
      filename: 'uscr_map_l7_global_protest_atlantic_1963_1968.svg',
      useGlobalLand50m: true,
      showBorders: true,
      bounds: [-104, 15, 4, 57],
      eyebrow: 'KS3 HISTORY • ENQUIRY 7: GLOBAL PROTEST — BRISTOL, BRITAIN & MEXICO CITY',
      title: 'Transatlantic Solidarity: The USA, Bristol, Smethwick & Mexico City',
      footer: 'KS3 BIG PICTURE: Rosa Parks inspired Bristol’s boycott, Malcolm X visited Smethwick, and the 1968 Olympics turned protest global.',
      seaLabels: [
        { label: 'ATLANTIC OCEAN', lon: -42, lat: 34, size: 12 },
      ],
      routes: [
        { color: '#1d4ed8', dash: '7 4', coords: [[-86.30, 32.37], [-77.04, 38.91], [-2.59, 51.45]] },
        { color: '#b45309', dash: '5 3', coords: [[-99.13, 19.43], [-86.30, 32.37]] },
      ],
      legend: [
        { kind: 'line', color: '#1d4ed8', dash: '7 4', label: 'Transatlantic civil rights ideas' },
        { kind: 'line', color: '#b45309', dash: '5 3', label: 'Mexico City 1968 global solidarity' },
      ],
      legendX: 18,
      legendY: 594,
      legendW: 256,
      pins: [
        { lon: -99.13, lat: 19.43, bx: 18, by: 454, bw: 274, bh: 46, color: '#b45309', title: 'MEXICO CITY OLYMPICS (1968)', sub: 'Smith, Carlos & Australia’s Norman stood in solidarity' },
        { lon: -77.04, lat: 38.91, bx: 18, by: 72, bw: 274, bh: 46, color: '#1d4ed8', title: 'USA INSPIRATION (1955–68)', sub: 'Parks & King inspired British and global boycotts' },
        { lon: -3.15, lat: 51.30, bx: 450, by: 598, bw: 274, bh: 46, color: '#0f766e', title: 'BRISTOL BUS BOYCOTT (1963)', sub: 'Paul Stephenson & students ended bus colour bar' },
        { lon: -2.05, lat: 52.95, bx: 786, by: 72, bw: 274, bh: 46, color: '#dc2626', title: 'SMETHWICK (FEB 1965)', sub: 'Malcolm X condemned local UK housing racism' },
        { lon: 0.25, lat: 51.45, bx: 786, by: 598, bw: 274, bh: 46, color: '#7c3aed', title: 'LONDON (CLAUDIA JONES & ACTS)', sub: 'West Indian Gazette & 1965/1968 Race Relations Acts' },
      ],
    },
  ];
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

  await compileLessonMapBatch(
    buildUscrLessonConfigs(usStates),
    OUT_DIR,
    SHOT_DIR,
    PINS_OUT_PATH,
    'us_civil_rights',
  );
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
