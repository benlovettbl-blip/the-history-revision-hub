/**
 * scripts/compile_gis_medieval_world_connected.cjs
 *
 * Generates two verified d3-geo Natural Earth SVG maps for `medieval_world_connected`:
 *  1. `public/images/medieval_world_connected/maps/mwc_enq6_connected_worlds_mono.svg` (700x290 pure #000000 print map)
 *  2. `public/images/medieval_world_connected/maps/mwc_era_atlas_connected_world_900_1500.svg` (1080x740 full-colour Digital Era Atlas)
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, loadWorld50mWith1991Crimea, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'medieval_world_connected', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'medieval_world_connected_maps');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function afroEurasiaFrame() {
  return {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [-22, -35],
        [124, -35],
        [124, 62],
        [-22, 62],
        [-22, -35],
      ]],
    },
  };
}

function buildMonoPrintMap() {
  const W = 700;
  const H = 290;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [16, 14],
        [W - 16, H - 14],
      ],
      afroEurasiaFrame(),
    );
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  // Geodesic pre-1500 trade corridors
  const routes = [
    [[-3.0, 16.8], [3.5, 28.0], [31.2, 30.0]], // Trans-Saharan Mali -> Cairo
    [[31.2, 30.0], [44.4, 33.3], [67.0, 39.6], [108.9, 34.3]], // Cairo -> Baghdad -> Samarkand -> Chang'an
    [[31.2, 30.0], [39.9, -8.9], [75.8, 11.2], [118.6, 24.9]], // Red Sea -> Kilwa -> Calicut -> Quanzhou
    [[39.9, -8.9], [30.9, -20.3]], // Kilwa -> Great Zimbabwe
  ];
  const routePaths = routes
    .map((pts) => {
      const d = cleanPath(pathGen({ type: 'LineString', coordinates: pts }));
      return `<path d="${d}" fill="none" stroke="#000000" stroke-width="1.35" stroke-dasharray="4 2.5"/>`;
    })
    .join('\n');

  const pins = [
    {
      lon: -6.0,
      lat: 43.0,
      bx: 20,
      by: 20,
      bw: 198,
      bh: 34,
      title: '1. WESTERN EUROPE (c. 1485)',
      sub: 'On the edge of Afro-Eurasian routes',
    },
    {
      lon: -3.0,
      lat: 16.8,
      bx: 18,
      by: 96,
      bw: 202,
      bh: 34,
      title: '2. SONGHAI & TIMBUKTU',
      sub: 'Niger fleet, gold-salt & manuscripts',
    },
    {
      lon: 5.6,
      lat: 6.3,
      bx: 18,
      by: 178,
      bw: 202,
      bh: 34,
      title: '3. KINGDOM OF BENIN',
      sub: 'Brass guild art & 1485 Lisbon envoy',
    },
    {
      lon: 30.9,
      lat: -20.3,
      bx: 446,
      by: 228,
      bw: 234,
      bh: 34,
      title: '4. GREAT ZIMBABWE & KILWA',
      sub: 'Stone walls, gold coins & Chinese porcelain',
    },
    {
      lon: 76.0,
      lat: 13.0,
      bx: 446,
      by: 112,
      bw: 234,
      bh: 34,
      title: 'INDIAN OCEAN & SILK ROADS',
      sub: 'Monsoon dhows linking Arabia, India & China',
    },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#000000" stroke-width="1.2"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="#000000" stroke="#ffffff" stroke-width="1.4"/>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="3" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>
        <text x="${p.bx + 6}" y="${p.by + 13}" font-family="Inter, Arial, sans-serif" font-size="8.4" font-weight="900" fill="#000000">${esc(p.title)}</text>
        <text x="${p.bx + 6}" y="${p.by + 26}" font-family="Inter, Arial, sans-serif" font-size="7.6" font-weight="600" fill="#000000">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="#000000" stroke-width="1.5"/>
  <path d="${gratD}" fill="none" stroke="#cbd5e1" stroke-width="0.6"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.95"/>
  ${routePaths}
  ${pinMarkup}
</svg>`;

  const outPath = path.join(OUT_DIR, 'mwc_enq6_connected_worlds_mono.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function buildColourDigitalAtlas() {
  const W = 1080;
  const H = 740;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [24, 70],
        [W - 24, H - 68],
      ],
      afroEurasiaFrame(),
    );
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const silkLand = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[31.2, 30.0], [44.4, 33.3], [67.0, 39.6], [89.2, 42.9], [108.9, 34.3]],
    }),
  );
  const saharanPath = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[5.6, 6.3], [-3.0, 16.8], [-5.5, 22.7], [3.5, 28.0], [31.2, 30.0], [-4.8, 37.9]],
    }),
  );
  const oceanPath = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[30.9, -20.3], [39.9, -8.9], [45.0, 12.8], [75.8, 11.2], [102.2, 2.2], [118.6, 24.9]],
    }),
  );

  const pins = [
    { n: '1', lon: -4.8, lat: 37.9, bx: 38, by: 102, bw: 242, bh: 48, title: 'CÓRDOBA & WESTERN EUROPE', sub: 'Al-Andalus learning; Lisbon 1485 envoy' },
    { n: '2', lon: 44.4, lat: 33.3, bx: 438, by: 92, bw: 256, bh: 48, title: 'BAGHDAD, CAIRO & OUTREMER', sub: 'Scholarship, Genizah & Crusader Levantine ties' },
    { n: '3', lon: 108.9, lat: 34.3, bx: 794, by: 106, bw: 256, bh: 48, title: 'SILK ROADS & YUAN CHINA', sub: 'Relays, Mongol paiza & Bar Sauma (1287)' },
    { n: '4', lon: -3.0, lat: 16.8, bx: 34, by: 368, bw: 248, bh: 48, title: 'MALI, TIMBUKTU & SONGHAI', sub: 'Gold-salt statecraft, manuscripts & Benin art' },
    { n: '5', lon: 39.9, lat: -8.9, bx: 530, by: 540, bw: 274, bh: 48, title: 'KILWA & GREAT ZIMBABWE', sub: 'Swahili coins, cattle & Longquan porcelain' },
    { n: '6', lon: 75.8, lat: 11.2, bx: 786, by: 392, bw: 266, bh: 48, title: 'INDIAN OCEAN MONSOON HUBS', sub: 'Dhow sea highways linking Africa & Asia' },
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
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="#b45309" stroke="#ffffff" stroke-width="2"/>
      <text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="900" fill="#ffffff">${p.n}</text>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="6" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8"/>
        <text x="${p.bx + 10}" y="${p.by + 19}" font-family="Inter, Arial, sans-serif" font-size="11.2" font-weight="900" fill="#0f172a">${p.n}. ${esc(p.title)}</text>
        <text x="${p.bx + 10}" y="${p.by + 36}" font-family="Inter, Arial, sans-serif" font-size="10.0" font-weight="600" fill="#334155">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#e0f2fe"/>
  <rect x="0" y="0" width="${W}" height="56" fill="#0f2440"/>
  <text x="24" y="24" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1.2">KEY STAGE 3 · PRE-1500 AFRO-EURASIAN CONNECTED WORLDS ATLAS (c. 900–1500)</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="18" font-weight="900" fill="#ffffff">Multiple Centres of Wealth, Scholarship and Exchange Before European Oceanic Expansion</text>
  <path d="${gratD}" fill="none" stroke="#bae6fd" stroke-width="0.8"/>
  <path d="${landD}" fill="#f8fafc" stroke="#475569" stroke-width="1.15"/>
  <path d="${silkLand}" fill="none" stroke="#b91c1c" stroke-width="2.6" stroke-dasharray="6 4"/>
  <path d="${saharanPath}" fill="none" stroke="#d97706" stroke-width="2.6" stroke-dasharray="6 4"/>
  <path d="${oceanPath}" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-dasharray="6 4"/>
  ${pinMarkup}
  <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f2440"/>
  <text x="24" y="${H - 21}" font-family="Inter, Arial, sans-serif" font-size="11.6" font-weight="700" fill="#f8fafc">KS3 BIG PICTURE: Gold-salt caravans, overland Silk Roads, and Indian Ocean monsoons linked Mali, Benin, Great Zimbabwe, Baghdad, and China.</text>
</svg>`;

  const outPath = path.join(OUT_DIR, 'mwc_era_atlas_connected_world_900_1500.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

async function main() {
  const monoSvg = buildMonoPrintMap();
  const monoPng = path.join(SHOT_DIR, 'mwc_enq6_connected_worlds_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('✅ Verified monochrome d3-geo print map (0 overlaps / 0 clips)');

  const atlasSvg = buildColourDigitalAtlas();
  const atlasPng = path.join(SHOT_DIR, 'mwc_era_atlas_connected_world_900_1500.png');
  await verifyAndScreenshotSvg(atlasSvg, atlasPng, 1080);
  console.log('✅ Verified full-colour d3-geo Era Atlas (0 overlaps / 0 clips)');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
