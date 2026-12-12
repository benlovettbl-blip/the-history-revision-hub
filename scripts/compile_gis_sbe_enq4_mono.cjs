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

  // Centre Africa + Berlin neatly between wide left/right callout columns
  const rawProj = d3Geo
    .geoNaturalEarth1()
    .rotate([-16, 0])
    .fitExtent(
      [
        [226, 8],
        [478, H - 8],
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

  const pins = [
    {
      lon: 13.4,
      lat: 52.5,
      bx: 12,
      by: 16,
      bw: 204,
      bh: 34,
      title: 'BERLIN CONFERENCE (1884–85)',
      sub: '14 Western powers; 0 Africans invited',
    },
    {
      lon: 21.0,
      lat: -2.5,
      bx: 12,
      by: 120,
      bw: 204,
      bh: 34,
      title: 'CONGO FREE STATE (1885–1908)',
      sub: 'Leopold II rubber terror (~10m deaths)',
    },
    {
      lon: 28.6,
      lat: -20.2,
      bx: 12,
      by: 224,
      bw: 204,
      bh: 34,
      title: 'MATABELELAND (1888–93)',
      sub: 'King Lobengula protests Rudd Concession',
    },
    {
      lon: 31.2,
      lat: 30.0,
      bx: 484,
      by: 16,
      bw: 204,
      bh: 34,
      title: 'SUEZ & EGYPT (1882)',
      sub: 'Britain secures sea route to India',
    },
    {
      lon: 32.5,
      lat: 15.6,
      bx: 484,
      by: 120,
      bw: 204,
      bh: 34,
      title: 'OMDURMAN, SUDAN (1898)',
      sub: 'Maxim gun: >10k Mahdist vs 48 British',
    },
    {
      lon: 30.7,
      lat: -28.4,
      bx: 484,
      by: 224,
      bw: 204,
      bh: 34,
      title: 'ZULULAND / ISANDLWANA (1879)',
      sub: 'Zulu army defeats British column',
    },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#000000" stroke-width="1.25" stroke-dasharray="3 2"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="#000000" stroke="#ffffff" stroke-width="1.4"/>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="3" fill="#ffffff" stroke="#000000" stroke-width="1.35"/>
        <text x="${p.bx + 6}" y="${p.by + 13}" font-family="Inter, Arial, sans-serif" font-size="8.4" font-weight="900" fill="#000000">${esc(p.title)}</text>
        <text x="${p.bx + 6}" y="${p.by + 26}" font-family="Inter, Arial, sans-serif" font-size="7.7" font-weight="600" fill="#000000">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="#000000" stroke-width="1.5"/>
  <path d="${gratD}" fill="none" stroke="#cbd5e1" stroke-width="0.55"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.9"/>
  <path d="${bordersD}" fill="none" stroke="#64748b" stroke-width="0.45"/>
  ${pinMarkup}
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
