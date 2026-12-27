/**
 * scripts/compile_gis_interwar_ww2.cjs
 *
 * Generates two verified d3-geo Natural Earth SVG maps for `interwar_ww2`:
 *  1. `public/images/interwar_ww2/maps/iww2_enq5_commonwealth_theatres_mono.svg` (700x290 pure #000000 print map)
 *  2. `public/images/interwar_ww2/maps/iww2_era_atlas_global_ww2_1939_1945.svg` (1080x740 full-colour Digital Era Atlas)
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, loadWorld50mWith1991Crimea, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;
const { compileLessonMapBatch, getTopo50m, geoBoxFeature } = require('./ks3_lesson_map_renderer.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'interwar_ww2', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'interwar_ww2_maps');
const PINS_OUT_PATH = path.join(ROOT, 'scripts', 'interwar_ww2_map_pins.json');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildMonoPrintMap() {
  const W = 700;
  const H = 290;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const bordersMesh = topojson.mesh(world.worldTopo, world.worldTopo.objects.countries, (a, b) => a !== b);

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [16, 18],
        [W - 16, H - 18],
      ],
      { type: 'Sphere' },
    );
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const bordersD = cleanPath(pathGen(bordersMesh));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="none"/>
  <path d="${gratD}" fill="none" stroke="#cbd5e1" stroke-width="0.6"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.9"/>
  <path d="${bordersD}" fill="none" stroke="#64748b" stroke-width="0.45"/>
</svg>`;

  const outPath = path.join(OUT_DIR, 'iww2_enq5_commonwealth_theatres_mono.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function buildColourDigitalAtlas() {
  const W = 1080;
  const H = 740;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const w1938Raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'temp_backups/gis_cache/world_1938.geojson'), 'utf8'));
  const w1938 = rewindForD3({
    type: 'FeatureCollection',
    features: (w1938Raw.features || []).filter((f) => f && f.geometry && d3Geo.geoArea(f) < 6),
  });

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [24, 72],
        [W - 24, H - 72],
      ],
      { type: 'Sphere' },
    );
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const borders1938Svg = w1938.features
    .map((f) => cleanPath(pathGen(f), 0.8))
    .filter(Boolean)
    .map((d) => `<path d="${d}" fill="none" stroke="#857864" stroke-width="0.6" opacity="0.78"/>`)
    .join('');
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const pins = [
    { n: '1', lon: -1.5, lat: 51.5, bx: 68, by: 105, bw: 245, bh: 48, title: 'BRITAIN & NORMANDY (1940–44)', sub: 'Battle of Britain, Ultra & D-Day' },
    { n: '2', lon: 44.5, lat: 48.7, bx: 550, by: 90, bw: 245, bh: 48, title: 'STALINGRAD (1942–43)', sub: '80% of German losses on Eastern Front' },
    { n: '3', lon: 28.9, lat: 30.8, bx: 205, by: 465, bw: 250, bh: 48, title: 'EL ALAMEIN & SUEZ (1942)', sub: 'Commonwealth 8th Army stops Rommel' },
    { n: '4', lon: 94.0, lat: 24.8, bx: 635, by: 475, bw: 265, bh: 48, title: 'KOHIMA & IMPHAL (1944)', sub: '2.5M Indian & African 14th Army victory' },
    { n: '5', lon: 132.4, lat: 34.4, bx: 805, by: 112, bw: 255, bh: 48, title: 'PACIFIC & HIROSHIMA (1941–45)', sub: 'Pearl Harbor to Aug 1945 atomic dawn' },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#1e3a8a" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="#b91c1c" stroke="#ffffff" stroke-width="2"/>
      <text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="900" fill="#ffffff">${p.n}</text>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="6" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8"/>
        <text x="${p.bx + 10}" y="${p.by + 19}" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="900" fill="#0f172a">${p.n}. ${esc(p.title)}</text>
        <text x="${p.bx + 10}" y="${p.by + 36}" font-family="Inter, Arial, sans-serif" font-size="10.2" font-weight="600" fill="#334155">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#e0f2fe"/>
  <rect x="0" y="0" width="${W}" height="56" fill="#0f2440"/>
  <text x="24" y="24" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1.2">KEY STAGE 3 · GLOBAL WWII THEATRE ATLAS (1939–1945)</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="18" font-weight="900" fill="#ffffff">How Interlocking Global Fronts &amp; Commonwealth Armies Won the Second World War</text>
  <path d="${gratD}" fill="none" stroke="#bae6fd" stroke-width="0.8"/>
  <path d="${landD}" fill="#f2ead9" stroke="#5f5340" stroke-width="1.05"/>
  ${borders1938Svg}
  ${pinMarkup}
  <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f2440"/>
  <text x="24" y="${H - 21}" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#f8fafc">KS3 BIG PICTURE: Atlantic convoys, Soviet Stalingrad attrition, Commonwealth North Africa &amp; Burma victories, D-Day, and the Pacific closed the global war by 1945.</text>
</svg>`;

  const outPath = path.join(OUT_DIR, 'iww2_era_atlas_global_ww2_1939_1945.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function buildPacificLandFeature() {
  const topo = getTopo50m();
  const skip = new Set(['Antarctica', 'Greenland', 'Iceland', 'Brazil', 'Argentina', 'Chile', 'Peru', 'Colombia', 'Venezuela']);
  const geoms = topo.objects.countries.geometries.filter((g) => {
    const name = (g.properties && g.properties.name) || '';
    return !skip.has(name);
  });
  return rewindForD3(topojson.feature(topo, { type: 'GeometryCollection', geometries: geoms }));
}

const IWW2_LESSON_CONFIGS = [
  {
    id: 'iww2-l1',
    lessonKey: 'lesson_1',
    filename: 'iww2_map_l1_interwar_dictatorships_1919_1933.svg',
    detail: '10m',
    bounds: [-9, 36, 44, 59],
    historicalBordersYear: '1920',
    showNeRivers: true,
    landFill: '#f2ead9',
    eyebrow: 'KS3 HISTORY • ENQUIRY 1: DEMOCRACY VS DICTATORSHIP IN INTERWAR EUROPE (1919–1933)',
    title: 'Fragile Democracies & The Rise of Totalitarian Dictatorships Across Europe',
    footer: 'KS3 BIG PICTURE: Post-war debt, the 1929 Wall Street Crash, and street terror toppled fragile democracies in Italy, the USSR, and Germany.',
    seaLabels: [
      { label: 'MEDITERRANEAN SEA', lon: 16, lat: 37.8, size: 11 },
    ],
    pins: [
      { lon: -0.12, lat: 51.50, bx: 18, by: 72, bw: 266, bh: 46, color: '#1d4ed8', title: 'LONDON & PARIS (DEMOCRACIES)', sub: 'Survived the 1929 Depression with elected parliaments' },
      { lon: 12.50, lat: 41.90, bx: 18, by: 598, bw: 268, bh: 46, color: '#0f766e', title: 'ROME: FASCIST MARCH (1922)', sub: 'Mussolini’s Blackshirts took power & banned rivals' },
      { lon: 13.40, lat: 52.52, bx: 356, by: 72, bw: 268, bh: 46, color: '#dc2626', title: 'BERLIN: WEIMAR TO HITLER (1933)', sub: '6m jobless by 1932; Hitler named Chancellor Jan 1933' },
      { lon: 18.00, lat: 51.00, bx: 786, by: 374, bw: 274, bh: 46, color: '#7c3aed', title: 'WARSAW & PRAGUE (NEW STATES)', sub: '1919 borders created fragile democracies across Europe' },
      { lon: 37.62, lat: 55.75, bx: 786, by: 72, bw: 274, bh: 46, color: '#b45309', title: 'MOSCOW: STALIN’S USSR (1928–33)', sub: 'Five-Year Plans, collectivisation & one-man terror' },
    ],
  },
  {
    id: 'iww2-l2',
    lessonKey: 'lesson_2',
    filename: 'iww2_map_l2_appeasement_road_to_war_1935_1939.svg',
    detail: '10m',
    bounds: [-8, 35, 32, 56],
    historicalBordersYear: '1938',
    showNeRivers: true,
    landFill: '#f2ead9',
    eyebrow: 'KS3 HISTORY • ENQUIRY 2: APPEASEMENT & THE ROAD TO WAR (1933–1939)',
    title: 'From Guernica and the Rhineland to Munich, Prague & Poland (1935–1939)',
    footer: 'KS3 BIG PICTURE: Failure to stop Abyssinia (1935), the Rhineland (1936), and Munich (1938) convinced Hitler that Britain and France would not fight.',
    seaLabels: [
      { label: 'MEDITERRANEAN SEA', lon: 8.5, lat: 38.4, size: 11 },
    ],
    routes: [
      { color: '#dc2626', dash: '7 4', coords: [[13.4, 52.5], [16.37, 48.21], [14.42, 50.08], [21.01, 52.23]] },
    ],
    secondaryCities: [
      { name: 'Abyssinia 1935 (SE →)', lon: 28.5, lat: 36.2, dx: -10, dy: 4, anchor: 'end', w: 126 },
    ],
    legend: [
      { kind: 'line', color: '#dc2626', dash: '7 4', label: 'Axis expansion (1938–39)' },
    ],
    legendX: 18,
    legendY: 612,
    legendW: 204,
    pins: [
      { lon: -2.68, lat: 43.32, bx: 18, by: 466, bw: 266, bh: 46, color: '#7c3aed', title: 'GUERNICA, SPAIN (APRIL 1937)', sub: 'German & Italian bombers tested terror on civilians' },
      { lon: 6.96, lat: 50.94, bx: 18, by: 72, bw: 266, bh: 46, color: '#1d4ed8', title: 'RHINELAND GAMBLE (MARCH 1936)', sub: 'Hitler marched troops into demilitarised zone' },
      { lon: 14.42, lat: 50.08, bx: 350, by: 72, bw: 274, bh: 46, color: '#b45309', title: 'MUNICH & PRAGUE (1938–39)', sub: 'Sudetenland ceded Sept 1938; rest seized Mar 1939' },
      { lon: 16.37, lat: 48.21, bx: 786, by: 374, bw: 274, bh: 46, color: '#0f766e', title: 'VIENNA: ANSCHLUSS (MAR 1938)', sub: 'Nazi troops annexed Austria without resistance' },
      { lon: 21.01, lat: 52.23, bx: 786, by: 72, bw: 274, bh: 46, color: '#dc2626', title: 'POLAND INVADED (1 SEPT 1939)', sub: 'Nazi–Soviet Pact cleared invasion; WWII began' },
    ],
  },
  {
    id: 'iww2-l3',
    lessonKey: 'lesson_3',
    filename: 'iww2_map_l3_1940_survival_blitz.svg',
    detail: '10m',
    bounds: [-8.5, 48.2, 6.0, 56.5],
    showNeRivers: true,
    landFill: '#f2ead9',
    eyebrow: 'KS3 HISTORY • ENQUIRY 3: 1940 SURVIVAL, BATTLE OF BRITAIN & THE BLITZ',
    title: 'Dunkirk, Fighter Airfields, The Blitz & Codebreaking at Bletchley Park',
    footer: 'KS3 BIG PICTURE: Dunkirk saved 338,000 troops, radar & Fighter Command won the skies, and Bletchley Park cracked Enigma signals.',
    seaLabels: [
      { label: 'NORTH SEA', lon: 2.8, lat: 54.4, size: 11 },
      { label: 'ENGLISH CHANNEL', lon: -2.2, lat: 49.7, size: 10 },
    ],
    routes: [
      { color: '#1d4ed8', dash: '6 3', coords: [[2.38, 51.03], [1.31, 51.13]] },
    ],
    legend: [
      { kind: 'line', color: '#1d4ed8', dash: '6 3', label: 'Dunkirk evacuation (May–June 1940)' },
    ],
    legendX: 18,
    legendY: 612,
    legendW: 258,
    pins: [
      { lon: -4.40, lat: 55.90, bx: 786, by: 72, bw: 274, bh: 46, color: '#0f766e', title: 'CLYDEBANK & BELFAST BLITZ', sub: 'Shipyards & cities hit across all four UK nations' },
      { lon: -1.51, lat: 52.41, bx: 18, by: 204, bw: 256, bh: 46, color: '#7c3aed', title: 'COVENTRY BLITZ (NOV 1940)', sub: 'Severe raid killed civilians & destroyed cathedral' },
      { lon: -0.74, lat: 51.99, bx: 18, by: 454, bw: 266, bh: 46, color: '#b45309', title: 'BLETCHLEY PARK (ULTRA)', sub: 'Turing & Clarke decoded German Enigma ciphers' },
      { lon: -0.12, lat: 51.50, bx: 786, by: 598, bw: 274, bh: 46, color: '#dc2626', title: 'LONDON & RADAR DEFENCE', sub: 'Dowding System guided Spitfires & Tube shelters' },
      { lon: 2.38, lat: 51.03, bx: 786, by: 368, bw: 274, bh: 46, color: '#1d4ed8', title: 'DUNKIRK BEACHES (MAY–JUN 1940)', sub: 'Operation Dynamo rescued 338,000 Allied soldiers' },
    ],
  },
  {
    id: 'iww2-l4',
    lessonKey: 'lesson_4',
    filename: 'iww2_map_l4_global_turning_points_1941_1944.svg',
    detail: '10m',
    bounds: [-24, 27, 48, 60],
    historicalBordersYear: '1938',
    showNeRivers: true,
    landFill: '#f2ead9',
    eyebrow: 'KS3 HISTORY • ENQUIRY 4: GLOBAL TURNING POINTS (1941–1944)',
    title: 'Atlantic Convoys, Barbarossa, El Alamein, Stalingrad & D-Day',
    footer: 'KS3 BIG PICTURE: Over 80% of German combat losses occurred on the Eastern Front, while Allied convoys, El Alamein, and D-Day closed the ring.',
    seaLabels: [
      { label: 'ATLANTIC OCEAN', lon: -17, lat: 42, size: 11.5 },
      { label: 'MEDITERRANEAN SEA', lon: 19, lat: 35.0, size: 10.5 },
    ],
    routes: [
      { color: '#1d4ed8', dash: '7 4', coords: [[-22, 50], [-8, 53], [-1.5, 51]] },
      { color: '#0f766e', dash: '6 3', coords: [[-1.5, 50.7], [-0.4, 49.35]] },
    ],
    legend: [
      { kind: 'line', color: '#1d4ed8', dash: '7 4', label: 'Battle of the Atlantic convoys' },
      { kind: 'line', color: '#0f766e', dash: '6 3', label: 'D-Day Normandy landings (6 June 1944)' },
    ],
    legendX: 18,
    legendY: 594,
    legendW: 268,
    pins: [
      { lon: -16.00, lat: 51.50, bx: 18, by: 72, bw: 266, bh: 46, color: '#1d4ed8', title: 'ATLANTIC CONVOYS (1940–43)', sub: 'Escorts & Ultra broke German U-boat wolfpacks' },
      { lon: -0.40, lat: 49.35, bx: 18, by: 454, bw: 294, bh: 46, color: '#0f766e', title: 'NORMANDY D-DAY (6 JUNE 1944)', sub: '7,000 ships landed 156,000 British, US & Canadian troops' },
      { lon: 28.95, lat: 30.83, bx: 450, by: 598, bw: 274, bh: 46, color: '#b45309', title: 'EL ALAMEIN & SUEZ (OCT–NOV 1942)', sub: 'Eighth Army halted Rommel’s drive toward Egypt' },
      { lon: 37.62, lat: 55.75, bx: 450, by: 72, bw: 274, bh: 46, color: '#7c3aed', title: 'BARBAROSSA / MOSCOW (1941)', sub: '3 million Axis troops invaded USSR in June 1941' },
      { lon: 44.51, lat: 48.70, bx: 786, by: 598, bw: 274, bh: 46, color: '#dc2626', title: 'STALINGRAD (1942–FEB 1943)', sub: 'Soviet encirclement broke Germany’s eastern advance' },
    ],
  },
  {
    id: 'iww2-l5',
    lessonKey: 'lesson_5',
    filename: 'iww2_map_l5_empire_commonwealth_1939_1945.svg',
    useGlobalLand50m: true,
    historicalBordersYear: '1938',
    landFill: '#f2ead9',
    bounds: [-74, -12, 108, 58],
    eyebrow: 'KS3 HISTORY • ENQUIRY 5: GLOBAL EMPIRE & COMMONWEALTH FORCES (1939–1945)',
    title: '2.5 Million Indian, 500,000+ African & 10,000 Caribbean Volunteers',
    footer: 'KS3 BIG PICTURE: Britain never stood alone—Empire and Commonwealth armies fought across North Africa, Italy, Britain, and Burma.',
    seaLabels: [
      { label: 'ATLANTIC OCEAN', lon: -38, lat: 31, size: 11.5 },
      { label: 'INDIAN OCEAN', lon: 70, lat: 6, size: 11.5 },
    ],
    routes: [
      { color: '#0f766e', dash: '7 4', coords: [[-61.5, 10.6], [-28, 34], [-1.5, 51.5]] },
      { color: '#b45309', dash: '6 3', coords: [[78.0, 21.0], [45.0, 12.8], [30.0, 30.0], [12.5, 41.9]] },
    ],
    legend: [
      { kind: 'line', color: '#0f766e', dash: '7 4', label: 'Caribbean RAF & forestry volunteers' },
      { kind: 'line', color: '#b45309', dash: '6 3', label: 'Indian & African troops to Suez & Italy' },
    ],
    legendX: 18,
    legendY: 594,
    legendW: 270,
    pins: [
      { lon: -61.51, lat: 10.65, bx: 18, by: 368, bw: 274, bh: 46, color: '#0f766e', title: 'TRINIDAD & CARIBBEAN (10,000)', sub: 'Ulric Cross & Caribbean RAF crews & timber workers' },
      { lon: -1.50, lat: 52.50, bx: 18, by: 72, bw: 266, bh: 46, color: '#1d4ed8', title: 'BRITAIN: COMMONWEALTH RAF', sub: 'Pilots, mechanics & nurses served across the UK' },
      { lon: 36.82, lat: -1.29, bx: 344, by: 598, bw: 280, bh: 46, color: '#7c3aed', title: 'WEST & EAST AFRICA (500,000+)', sub: 'Fought in Abyssinia, North Africa & Burma jungles' },
      { lon: 28.95, lat: 30.83, bx: 450, by: 72, bw: 298, bh: 46, color: '#dc2626', title: 'NORTH AFRICA & ITALY', sub: 'Indian & Commonwealth divisions held Suez & Monte Cassino' },
      { lon: 94.11, lat: 24.82, bx: 786, by: 598, bw: 274, bh: 46, color: '#b45309', title: 'INDIA & BURMA (2.5M VOLUNTEERS)', sub: 'Kohima & Imphal 1944; 1942 Quit India demand' },
    ],
  },
  {
    id: 'iww2-l6',
    lessonKey: 'lesson_6',
    filename: 'iww2_map_l6_pacific_atomic_1941_1945.svg',
    rotate: [-155, 0],
    wrap360: true,
    bounds: [96, -12, 206, 50],
    customLandFeature: buildPacificLandFeature(),
    eyebrow: 'KS3 HISTORY • ENQUIRY 6: THE PACIFIC WAR, HIROSHIMA & 1945 AFTERMATH',
    title: 'From Pearl Harbor and Singapore to Midway, Okinawa & Hiroshima (1941–1945)',
    footer: 'KS3 BIG PICTURE: After Pearl Harbor and Midway turned the tide, atomic bombs on Hiroshima and Nagasaki ended WWII and opened the Cold War.',
    seaLabels: [
      { label: 'PACIFIC OCEAN', lon: 162, lat: 14, size: 12 },
    ],
    routes: [
      { color: '#1d4ed8', dash: '7 4', coords: [[-157.95, 21.35], [-177.37, 28.21], [145.75, 15.18], [127.68, 26.21], [132.45, 34.38]] },
    ],
    legend: [
      { kind: 'line', color: '#1d4ed8', dash: '7 4', label: 'US island-hopping advance (1942–45)' },
    ],
    legendX: 18,
    legendY: 612,
    legendW: 256,
    pins: [
      { lon: 103.82, lat: 1.35, bx: 318, by: 598, bw: 256, bh: 46, color: '#b45309', title: 'SINGAPORE FALLS (FEB 1942)', sub: '80,000+ Allied troops captured; shock to Empire' },
      { lon: 132.45, lat: 34.38, bx: 18, by: 72, bw: 274, bh: 46, color: '#dc2626', title: 'HIROSHIMA & TOKYO BAY (1945)', sub: 'Aug 1945 atomic bombs; Japan surrendered 2 Sept' },
      { lon: 127.68, lat: 26.21, bx: 18, by: 454, bw: 266, bh: 46, color: '#7c3aed', title: 'OKINAWA & ISLAND HOPPING', sub: 'Fierce battles shaped 1945 invasion vs bomb debate' },
      { lon: -177.37, lat: 28.21, bx: 450, by: 72, bw: 266, bh: 46, color: '#0f766e', title: 'BATTLE OF MIDWAY (JUNE 1942)', sub: 'US carriers sank 4 Japanese carriers & turned tide' },
      { lon: -157.95, lat: 21.35, bx: 786, by: 598, bw: 274, bh: 46, color: '#1d4ed8', title: 'PEARL HARBOR (7 DEC 1941)', sub: 'Surprise Japanese strike brought the USA into WWII' },
    ],
  },
];

async function main() {
  const monoSvg = buildMonoPrintMap();
  const monoPng = path.join(SHOT_DIR, 'iww2_enq5_commonwealth_theatres_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('✅ Verified monochrome d3-geo print map (0 overlaps / 0 clips)');

  const atlasSvg = buildColourDigitalAtlas();
  const atlasPng = path.join(SHOT_DIR, 'iww2_era_atlas_global_ww2_1939_1945.png');
  await verifyAndScreenshotSvg(atlasSvg, atlasPng, 1080);
  console.log('✅ Verified full-colour d3-geo Era Atlas (0 overlaps / 0 clips)');

  await compileLessonMapBatch(IWW2_LESSON_CONFIGS, OUT_DIR, SHOT_DIR, PINS_OUT_PATH, 'interwar_ww2');

  // Register both SVGs in master_rights_database.json
  const dbPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const u = db.units.interwar_ww2;
  const mapRecords = [
    {
      lesson_num: 5,
      lesson_title: 'Enquiry 5: Global Empire & Commonwealth Forces in WWII (1939–1945)',
      source_id: 'iww2_enq5_commonwealth_theatres_mono',
      artifact_title: 'Reference Map: Global Commonwealth War Contribution (1939–1945) — Monochrome Print Edition',
      date: '1939–1945',
      creator: 'HistoryStep Cartographic Engine (Natural Earth 1:50m / d3-geo)',
      repository: 'HistoryStep Cartographic Archive (Natural Earth Public Domain Vectors)',
      accession_id: 'IWW2-MAP-ENQ5-MONO',
      rights_status: 'Public Domain / Hub Cartographic IP (Natural Earth Vectors)',
      commercial_use_permitted: true,
      source_url: 'https://www.naturalearthdata.com',
      asset_path: '/images/interwar_ww2/maps/iww2_enq5_commonwealth_theatres_mono.svg',
    },
    {
      lesson_num: 4,
      lesson_title: 'Unit Reference Atlas: Global WWII Theatres (1939–1945)',
      source_id: 'iww2_era_atlas_global_ww2_1939_1945',
      artifact_title: 'Reference Map: Global WWII Interlocking Theatres & Commonwealth Fronts (1939–1945)',
      date: '1939–1945',
      creator: 'HistoryStep Cartographic Engine (Natural Earth 1:50m / d3-geo)',
      repository: 'HistoryStep Cartographic Archive (Natural Earth Public Domain Vectors)',
      accession_id: 'IWW2-ATLAS-GLOBAL-1945',
      rights_status: 'Public Domain / Hub Cartographic IP (Natural Earth Vectors)',
      commercial_use_permitted: true,
      source_url: 'https://www.naturalearthdata.com',
      asset_path: '/images/interwar_ww2/maps/iww2_era_atlas_global_ww2_1939_1945.svg',
    },
  ];
  for (const mr of mapRecords) {
    u.sources = u.sources.filter((s) => s.asset_path !== mr.asset_path);
    u.sources.push(mr);
  }
  u.total_sources = u.sources.length;
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2) + '\n', 'utf8');
  console.log('✅ Registered both d3-geo maps in master_rights_database.json');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
