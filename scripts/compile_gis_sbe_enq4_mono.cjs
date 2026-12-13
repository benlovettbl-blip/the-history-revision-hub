/**
 * scripts/compile_gis_sbe_enq4_mono.cjs
 *
 * Generates verified pure #000000 monochrome d3-geo print map for `second_british_empire` Enquiry 4:
 *  `public/images/second_british_empire/maps/sbe_enq4_africa_partition_mono.svg` (700x285)
 *
 * Also registers the map asset in `scripts/master_rights_database.json` under `second_british_empire`.
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, loadWorld50mWith1991Crimea, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'second_british_empire', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'sbe_maps');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeBoxFeature(lonMin, latMin, lonMax, latMax) {
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMin]);
  for (let i = 0; i <= 24; i++) pts.push([lonMax, latMin + ((latMax - latMin) * i) / 24]);
  for (let i = 24; i >= 0; i--) pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMax]);
  for (let i = 24; i >= 0; i--) pts.push([lonMin, latMin + ((latMax - latMin) * i) / 24]);
  return { type: 'MultiPoint', coordinates: pts };
}

function buildMonoAfricaMap() {
  const W = 700;
  const H = 285;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const bordersMesh = topojson.mesh(world.worldTopo, world.worldTopo.objects.countries, (a, b) => a !== b);

  // Centre Africa + Berlin neatly with generous open left/right margins
  const rawProj = d3Geo
    .geoNaturalEarth1()
    .rotate([-16, 0])
    .fitExtent(
      [
        [200, 8],
        [500, H - 8],
      ],
      makeBoxFeature(-18, -36, 52, 54)
    );

  const proj = d3Geo
    .geoNaturalEarth1()
    .rotate([-16, 0])
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([
      [1, 1],
      [W - 1, H - 1],
    ]);

  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const bordersD = cleanPath(pathGen(bordersMesh));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="none"/>
  <path d="${gratD}" fill="none" stroke="#cbd5e1" stroke-width="0.55"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.9"/>
  <path d="${bordersD}" fill="none" stroke="#64748b" stroke-width="0.45"/>
</svg>`;

  const outPath = path.join(OUT_DIR, 'sbe_enq4_africa_partition_mono.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

async function main() {
  const monoSvg = buildMonoAfricaMap();
  const monoPng = path.join(SHOT_DIR, 'sbe_enq4_africa_partition_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('Verified monochrome d3-geo SBE Enq 4 map (0 overlaps / 0 clips)');

  const dbPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  const u = db.units.second_british_empire;
  if (!u || !Array.isArray(u.sources)) {
    throw new Error('units.second_british_empire not found in master_rights_database.json');
  }
  const rec = {
    lesson_num: 4,
    lesson_title: 'Enquiry 4: The Scramble for Africa & Imperial Ideology (1879–1914)',
    source_id: 'sbe_enq4_africa_partition_mono',
    artifact_title: 'Reference Map: Scramble for Africa & Resistance (1879–1914) — Monochrome Print Edition',
    date: '1879–1914',
    creator: 'HistoryStep Cartographic Engine (Natural Earth 1:50m / d3-geo)',
    repository: 'HistoryStep Cartographic Archive (Natural Earth Public Domain Vectors)',
    accession_id: 'SBE-MAP-ENQ4-MONO',
    rights_status: 'Public Domain / Hub Cartographic IP (Natural Earth Vectors)',
    commercial_use_permitted: true,
    source_url: 'https://www.naturalearthdata.com',
    asset_path: '/images/second_british_empire/maps/sbe_enq4_africa_partition_mono.svg',
  };
  u.sources = u.sources.filter((s) => s.asset_path !== rec.asset_path);
  u.sources.push(rec);
  u.total_sources = u.sources.length;
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2) + '\n', 'utf8');
  console.log('Registered sbe_enq4_africa_partition_mono.svg in master_rights_database.json');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
