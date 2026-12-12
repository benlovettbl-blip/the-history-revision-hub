/**
 * scripts/compile_gis_age_of_revolutions.cjs
 *
 * Generates two verified d3-geo Natural Earth SVG maps for `age_of_revolutions`:
 *  1. `public/images/age_of_revolutions/maps/aor_enq3_napoleonic_europe_1812_mono.svg` (700x240 monochrome print map)
 *  2. `public/images/age_of_revolutions/maps/aor_era_atlas_revolutions_1789_1928.svg` (1080x740 full-colour Digital Era Atlas)
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, loadWorld50mWith1991Crimea, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'age_of_revolutions', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'age_of_revolutions_maps');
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

function buildMonoPrintMap() {
  const W = 700;
  const H = 240;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const franceFeat = rewindForD3(world.featureCountry('France'));
  const bordersMesh = topojson.mesh(world.worldTopo, world.worldTopo.objects.countries, (a, b) => a !== b);

  const rawProj = d3Geo
    .geoMercator()
    .fitExtent(
      [
        [156, 12],
        [548, H - 12],
      ],
      makeBoxFeature(-11, 35, 40, 58),
    );
  const proj = d3Geo
    .geoMercator()
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([
      [1, 1],
      [W - 1, H - 1],
    ]);
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const franceD = franceFeat ? cleanPath(pathGen(franceFeat)) : '';
  const bordersD = cleanPath(pathGen(bordersMesh));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  // 1812 Moscow Campaign arc
  const moscowRoute = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [
        [2.35, 48.85], // Paris
        [13.4, 52.5],  // Berlin
        [21.0, 52.2],  // Warsaw
        [37.6, 55.75], // Moscow
      ],
    }),
  );

  const pins = [
    {
      lon: -6.0,
      lat: 36.2,
      bx: 12,
      by: 162,
      bw: 196,
      bh: 34,
      title: 'TRAFALGAR (1805) & SPAIN',
      sub: 'Royal Navy blockades & guerrilla war',
    },
    {
      lon: 2.35,
      lat: 48.85,
      bx: 12,
      by: 62,
      bw: 190,
      bh: 34,
      title: 'PARIS & CODE CIVIL (1804)',
      sub: 'Metric laws yet strict press censorship',
    },
    {
      lon: 4.4,
      lat: 50.7,
      bx: 224,
      by: 12,
      bw: 196,
      bh: 34,
      title: 'WATERLOO (18 JUNE 1815)',
      sub: 'Allied victory ends Napoleonic rule',
    },
    {
      lon: 37.6,
      lat: 55.75,
      bx: 474,
      by: 14,
      bw: 214,
      bh: 34,
      title: '1812 MOSCOW RETREAT',
      sub: '600,000 enter Russia; ~100,000 survive',
    },
    {
      lon: 16.37,
      lat: 48.2,
      bx: 456,
      by: 190,
      bw: 232,
      bh: 34,
      title: 'CONTINENTAL EUROPE (1805–13)',
      sub: 'Feudalism cut, yet conquered taxed & drafted',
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
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#000000" stroke-width="1.25" stroke-dasharray="3 2"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="#000000" stroke="#ffffff" stroke-width="1.3"/>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="3" fill="#ffffff" stroke="#000000" stroke-width="1.35"/>
        <text x="${p.bx + 6}" y="${p.by + 13}" font-family="Inter, Arial, sans-serif" font-size="8.4" font-weight="900" fill="#000000">${esc(p.title)}</text>
        <text x="${p.bx + 6}" y="${p.by + 26}" font-family="Inter, Arial, sans-serif" font-size="7.6" font-weight="600" fill="#000000">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>
  <path d="${gratD}" fill="none" stroke="#e2e8f0" stroke-width="0.6"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.9"/>
  ${franceD ? `<path d="${franceD}" fill="#cbd5e1" stroke="#000000" stroke-width="1.0"/>` : ''}
  <path d="${bordersD}" fill="none" stroke="#64748b" stroke-width="0.45"/>
  <path d="${moscowRoute}" fill="none" stroke="#000000" stroke-width="2.1" stroke-dasharray="5 3"/>
  ${pinMarkup}
</svg>`;

  const outPath = path.join(OUT_DIR, 'aor_enq3_napoleonic_europe_1812_mono.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function buildColourDigitalAtlas() {
  const W = 1080;
  const H = 740;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const bordersMesh = topojson.mesh(world.worldTopo, world.worldTopo.objects.countries, (a, b) => a !== b);

  const rawAtlasProj = d3Geo
    .geoNaturalEarth1()
    .rotate([15, 0])
    .fitExtent(
      [
        [36, 76],
        [W - 36, H - 72],
      ],
      makeBoxFeature(-80, 14, 42, 60),
    );
  const proj = d3Geo
    .geoNaturalEarth1()
    .rotate([15, 0])
    .scale(rawAtlasProj.scale())
    .translate(rawAtlasProj.translate())
    .clipExtent([
      [1, 56],
      [W - 1, H - 52],
    ]);
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const bordersD = cleanPath(pathGen(bordersMesh));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const transatlanticArc = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[2.35, 48.85], [-25.0, 34.0], [-72.3, 18.5]],
    }),
  );

  const pins = [
    { n: '1', lon: -72.3, lat: 18.5, bx: 48, by: 458, bw: 274, bh: 48, title: 'SAINT-DOMINGUE / HAITI (1791–1804)', sub: 'Enslaved revolt forces 1794 Paris abolition' },
    { n: '2', lon: -2.2, lat: 53.5, bx: 58, by: 108, bw: 266, bh: 48, title: 'MANCHESTER & LONDON (1866–1928)', sub: 'Radical Suffragists, WSPU & Equal Franchise' },
    { n: '3', lon: 2.35, lat: 48.85, bx: 405, by: 108, bw: 262, bh: 48, title: 'PARIS & VERSAILLES (1789–1848)', sub: 'Bastille, Rights of Man, Terror & Barricades' },
    { n: '4', lon: -3.7, lat: 40.4, bx: 432, by: 485, bw: 262, bh: 48, title: 'MADRID & TRAFALGAR (1805–08)', sub: 'Spanish guerrilla resistance to Napoleon' },
    { n: '5', lon: 37.6, lat: 55.75, bx: 774, by: 118, bw: 268, bh: 48, title: 'MOSCOW CAMPAIGN (1812)', sub: 'Collapse of the Grande Armée in winter' },
    { n: '6', lon: 13.4, lat: 52.5, bx: 768, by: 365, bw: 274, bh: 48, title: '1848 EUROPEAN REVOLUTIONS', sub: 'Constitutions demanded from Paris to Vienna' },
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
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="#9a3412" stroke="#ffffff" stroke-width="2"/>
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
  <text x="24" y="24" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1.2">KEY STAGE 3 · AGE OF REVOLUTIONS &amp; VOTES FOR WOMEN ATLAS (1789–1928)</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="18" font-weight="900" fill="#ffffff">From Revolutionary Paris and Saint-Domingue to the 1928 Equal Franchise in Britain</text>
  <path d="${gratD}" fill="none" stroke="#bae6fd" stroke-width="0.8"/>
  <path d="${landD}" fill="#f8fafc" stroke="#475569" stroke-width="1.15"/>
  <path d="${bordersD}" fill="none" stroke="#94a3b8" stroke-width="0.65"/>
  <path d="${transatlanticArc}" fill="none" stroke="#b91c1c" stroke-width="2.6" stroke-dasharray="6 4"/>
  ${pinMarkup}
  <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f2440"/>
  <text x="24" y="${H - 21}" font-family="Inter, Arial, sans-serif" font-size="11.6" font-weight="700" fill="#f8fafc">KS3 BIG PICTURE: Ideas of natural rights crossed oceans—yet winning genuine votes for working people and women took over a century of struggle.</text>
</svg>`;

  const outPath = path.join(OUT_DIR, 'aor_era_atlas_revolutions_1789_1928.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

async function main() {
  const monoSvg = buildMonoPrintMap();
  const monoPng = path.join(SHOT_DIR, 'aor_enq3_napoleonic_europe_1812_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('✅ Verified monochrome d3-geo print map (0 overlaps / 0 clips)');

  const atlasSvg = buildColourDigitalAtlas();
  const atlasPng = path.join(SHOT_DIR, 'aor_era_atlas_revolutions_1789_1928.png');
  await verifyAndScreenshotSvg(atlasSvg, atlasPng, 1080);
  console.log('✅ Verified full-colour d3-geo Era Atlas (0 overlaps / 0 clips)');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
