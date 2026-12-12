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

const OUT_DIR = path.join(ROOT, 'public', 'images', 'interwar_ww2', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'interwar_ww2_maps');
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

  const pins = [
    {
      lon: -1.5,
      lat: 51.0,
      bx: 48,
      by: 24,
      bw: 192,
      bh: 34,
      title: 'BRITAIN & NORMANDY (1944)',
      sub: '10k Caribbean RAF; 1M+ Canadians (Juno)',
    },
    {
      lon: 27.5,
      lat: 31.2,
      bx: 112,
      by: 175,
      bw: 192,
      bh: 34,
      title: 'TOBRUK & EL ALAMEIN (1941–42)',
      sub: 'Australian, Indian, NZ & S. African troops',
    },
    {
      lon: 39.0,
      lat: 9.0,
      bx: 235,
      by: 232,
      bw: 198,
      bh: 34,
      title: 'ETHIOPIA LIBERATION (1941)',
      sub: 'African & Indian forces restore Haile Selassie',
    },
    {
      lon: 94.0,
      lat: 24.8,
      bx: 472,
      by: 24,
      bw: 210,
      bh: 34,
      title: 'KOHIMA, IMPHAL & BURMA (1944)',
      sub: '14th Army: 2.5M Indian & African divisions',
    },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      // Pick nearest edge midpoint of label box for clean straight leader
      const lx = Math.abs(px - p.bx) < Math.abs(px - (p.bx + p.bw)) && px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#000000" stroke-width="1.3" stroke-dasharray="3 2"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="#000000" stroke="#ffffff" stroke-width="1.4"/>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="3" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>
        <text x="${p.bx + 6}" y="${p.by + 13}" font-family="Inter, Arial, sans-serif" font-size="8.6" font-weight="900" fill="#000000">${esc(p.title)}</text>
        <text x="${p.bx + 6}" y="${p.by + 26}" font-family="Inter, Arial, sans-serif" font-size="7.8" font-weight="600" fill="#000000">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="#000000" stroke-width="1.5"/>
  <path d="${gratD}" fill="none" stroke="#cbd5e1" stroke-width="0.6"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.9"/>
  <path d="${bordersD}" fill="none" stroke="#64748b" stroke-width="0.45"/>
  ${pinMarkup}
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
  const bordersMesh = topojson.mesh(world.worldTopo, world.worldTopo.objects.countries, (a, b) => a !== b);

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
  const bordersD = cleanPath(pathGen(bordersMesh));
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
  <path d="${landD}" fill="#f8fafc" stroke="#475569" stroke-width="1.1"/>
  <path d="${bordersD}" fill="none" stroke="#94a3b8" stroke-width="0.6"/>
  ${pinMarkup}
  <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f2440"/>
  <text x="24" y="${H - 21}" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#f8fafc">KS3 BIG PICTURE: Atlantic convoys, Soviet Stalingrad attrition, Commonwealth North Africa &amp; Burma victories, D-Day, and the Pacific closed the global war by 1945.</text>
</svg>`;

  const outPath = path.join(OUT_DIR, 'iww2_era_atlas_global_ww2_1939_1945.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

async function main() {
  const monoSvg = buildMonoPrintMap();
  const monoPng = path.join(SHOT_DIR, 'iww2_enq5_commonwealth_theatres_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('✅ Verified monochrome d3-geo print map (0 overlaps / 0 clips)');

  const atlasSvg = buildColourDigitalAtlas();
  const atlasPng = path.join(SHOT_DIR, 'iww2_era_atlas_global_ww2_1939_1945.png');
  await verifyAndScreenshotSvg(atlasSvg, atlasPng, 1080);
  console.log('✅ Verified full-colour d3-geo Era Atlas (0 overlaps / 0 clips)');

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
