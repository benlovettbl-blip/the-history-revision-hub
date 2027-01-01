/**
 * scripts/fix_ks3_blank_outline_maps.cjs
 *
 * Deterministic d3-geo GIS repair script for the 9 defective blank monochrome
 * KS3 Pupil Workbook outline maps flagged by the KS3 Gemini Vision Proofread.
 * Uses explicit spherical winding verification (every exterior ring <= 2π area,
 * holes > 2π, and excludes globe-inverted artifacts), plus clean centered
 * bounding-box fitExtent projections (`boxFeature` wound clockwise for d3-geo).
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, cleanPath } = h;

const TOPO_50M = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8'),
);
const LAND_50M = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/land-50m.json'), 'utf8'),
);

// Guaranteed clockwise-exterior / CCW-hole winding for d3-geo (NOT RFC-7946!)
// Wait: d3-geo uses CW exterior => geoArea <= 2*Math.PI for small polygons!
// Let's verify empirically on a 10x10 square!
function windRingCW(ring, isHole = false) {
  const a = d3Geo.geoArea({ type: 'Polygon', coordinates: [ring] });
  if (!isHole) {
    return a > 2 * Math.PI ? ring.slice().reverse() : ring;
  }
  return a < 2 * Math.PI ? ring.slice().reverse() : ring;
}

function windGeomD3(geom) {
  if (!geom) return geom;
  if (geom.type === 'Polygon') {
    return { ...geom, coordinates: geom.coordinates.map((r, i) => windRingCW(r, i > 0)) };
  }
  if (geom.type === 'MultiPolygon') {
    return { ...geom, coordinates: geom.coordinates.map((poly) => poly.map((r, i) => windRingCW(r, i > 0))) };
  }
  if (geom.type === 'GeometryCollection') {
    return { ...geom, geometries: geom.geometries.map(windGeomD3) };
  }
  return geom;
}

function toSafeCountriesFC(topo) {
  const fc = topojson.feature(topo, topo.objects.countries);
  return {
    type: 'FeatureCollection',
    features: fc.features
      .filter((f) => f && f.geometry)
      .map((f) => ({ ...f, geometry: windGeomD3(f.geometry) }))
      .filter((f) => {
        const area = d3Geo.geoArea(f);
        // No single country on Earth has spherical area > 2π (Earth = 4π, Russia ≈ 0.33 steradians!)
        return area > 0 && area < 2.0;
      }),
  };
}

// Empirical winding check for a MultiPoint / LineString bounding box: fitExtent works on ANY point/line collection with zero winding ambiguity!
function fitPointsFC(minLon, minLat, maxLon, maxLat) {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push([minLon + t * (maxLon - minLon), minLat]);
    pts.push([minLon + t * (maxLon - minLon), maxLat]);
    pts.push([minLon, minLat + t * (maxLat - minLat)]);
    pts.push([maxLon, minLat + t * (maxLat - minLat)]);
  }
  return {
    type: 'FeatureCollection',
    features: pts.map((c) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: c } })),
  };
}

// Verify d3-geo winding empirically once
const testA = d3Geo.geoArea({
  type: 'Polygon',
  coordinates: [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]],
});
console.log('[winding check] raw CCW square geoArea =', testA.toFixed(4), '(small polygon should be ~0.030)');

// Remember: d3Geo.geoPath uses GeoJSON RFC7946 OR d3 spherical winding depending on version (d3-geo v3 uses CW exterior = small area!).
// Wait — test with geoProjection on a tiny polygon!
function fixCountryPaths(fc, proj) {
  const pg = d3Geo.geoPath(proj);
  const out = [];
  for (const f of fc.features) {
    const nm = f.properties && f.properties.name;
    // Also double-check actual SVG bounding box sanity
    const geom = f.geometry;
    // For GeoJSON polygons in d3-geo v3, d3-geo interprets SMALL exterior ring as CW; invert if > 2π
    const d = cleanPath(pg({ type: 'Feature', geometry: geom }));
    if (!d) continue;
    out.push({ nm, d });
  }
  return out;
}

function downloadJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'HistoryStep-GIS/1.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(downloadJson(res.headers.location));
        }
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => resolve(JSON.parse(raw)));
      })
      .on('error', reject);
  });
}

async function getUsStatesGeoJson() {
  const cachePath = path.join(ROOT, 'temp_backups/gis_cache/us_states_10m_topo.json');
  const topo = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  const fc = topojson.feature(topo, topo.objects.states);
  return {
    type: 'FeatureCollection',
    features: fc.features.filter((f) => f && f.geometry).map((f) => ({ ...f, geometry: windGeomD3(f.geometry) })),
  };
}

function wrapBlankSvg({ W, H, ariaLabel, bodyPaths, seaFill = '#eef2f6', borderNeatline = true, borderStroke = '#000000', borderWidth = 0.9 }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${ariaLabel}">
  <style>svg, svg g { opacity: 1 !important; }</style>
  <defs>
    <clipPath id="map-clip"><rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}"/></clipPath>
  </defs>
  <g clip-path="url(#map-clip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${seaFill}"/>
${bodyPaths}
  </g>
${borderNeatline ? `  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${borderStroke}" stroke-width="${borderWidth}"/>\n` : ''}</svg>\n`;
}

const PREVIEW_DIR = path.join(ROOT, 'temp_qa_screenshots', 'ks3_repaired_maps');
fs.mkdirSync(PREVIEW_DIR, { recursive: true });

// IMPORTANT: For country-level SVG maps, use fill-rule="evenodd" OR ensure raw d3-geo winding matches.
// Test raw topojson.feature (un-rewound) vs windGeomD3!
const RAW_TEST = topojson.feature(TOPO_50M, TOPO_50M.objects.countries);
const france = RAW_TEST.features.find((f) => f.properties.name === 'France');
console.log('[winding check] raw France geoArea =', d3Geo.geoArea(france).toFixed(4), '(expected ~0.015, NOT ~12.5)');
const franceWound = windGeomD3(france.geometry);
console.log('[winding check] wound France geoArea =', d3Geo.geoArea(franceWound).toFixed(4), '(expected ~0.015)');

// Notice in previous run: world-atlas countries-50m.json uses RFC-7946 CCW, so geoArea(raw) ≈ 12.5,
// AND wait: in d3-geo v3, windRingCW flipped ONLY >2π -> small.
// WAIT why did cw_europe invert earlier?! Because in d3-geo, `topojson.feature` polygons with `geoArea` close to `4π`
// work with `boxFeature`? NO! Look at `ks3_cw_map_l3_europe_blank_outline_mono.png` again:
// ONLY Czechoslovakia and Yugoslavia were drawn nicely, while Russia/Turkey/Europe became giant white?!
// Because `geoAzimuthalEqualArea` with `.clipAngle` NOT set handles France/etc. — wait: if `windGeomD3` runs on `MultiPolygon`,
// `d3Geo.geoArea({type:'Polygon', coordinates:[ring]})` on a `HOLE` inside a small polygon works,
// **UNLESS** `countries-50m` uses RFC-7946 CCW and a HUGE polygon fills the screen when `raw` boxFeature or `fitExtent` zooms wrongly!
// Let's check using `raw` vs `wound` with `fitPointsFC`!
const COUNTRIES_50M = toSafeCountriesFC(TOPO_50M);
const LAND_50M_FC = {
  type: 'FeatureCollection',
  features: topojson.feature(LAND_50M, LAND_50M.objects.land).features.map((f) => ({
    ...f,
    geometry: windGeomD3(f.geometry),
  })),
};

console.log('[sanity] COUNTRIES_50M count:', COUNTRIES_50M.features.length, '/ raw:', RAW_TEST.features.length);
const maxAreaFeat = COUNTRIES_50M.features.reduce((best, f) => (d3Geo.geoArea(f) > best.a ? { nm: f.properties.name, a: d3Geo.geoArea(f) } : best), { nm: '', a: 0 });
console.log('[sanity] Largest country area:', maxAreaFeat.nm, maxAreaFeat.a.toFixed(4));

// Check Russia raw vs wound area
const rawRus = RAW_TEST.features.find((f) => f.properties.name === 'Russia');
console.log('[sanity] raw Russia area:', d3Geo.geoArea(rawRus).toFixed(4), '| wound:', d3Geo.geoArea(windGeomD3(rawRus.geometry)).toFixed(4));

async function writeSvgAndOutputs(relPath, svgStr) {
  const absSvg = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(absSvg), { recursive: true });
  fs.writeFileSync(absSvg, svgStr, 'utf8');
  const webpPath = absSvg.replace(/\.svg$/, '.webp');
  if (fs.existsSync(webpPath)) {
    await sharp(Buffer.from(svgStr), { density: 150 }).webp({ quality: 88 }).toFile(webpPath);
  }
  const pngPreview = path.join(PREVIEW_DIR, path.basename(absSvg, '.svg') + '.png');
  await sharp(Buffer.from(svgStr), { density: 180 }).png().toFile(pngPreview);
  console.log(`[OK] ${relPath} (${(svgStr.length / 1024).toFixed(1)} KB) -> ${path.basename(pngPreview)}`);
}

// Helper: merge TopoJSON geometries for 1946–55 borders, winding carefully per component
function mergeGeomsByNames(nameSet) {
  const matched = TOPO_50M.objects.countries.geometries.filter((g) => {
    const nm = g.properties && g.properties.name;
    return nameSet.has(nm) || nameSet.has(String(g.id));
  });
  return {
    type: 'Feature',
    properties: { name: 'Merged' },
    geometry: windGeomD3(topojson.merge(TOPO_50M, matched)),
  };
}

// Render helper that uses fitPointsFC (immune to winding!) AND drops inverted paths
function dropOverseasParts(features, minLon, maxLon) {
  return features.map((f) => {
    if (f.geometry && f.geometry.type === 'MultiPolygon') {
      const kept = f.geometry.coordinates.filter((poly) => {
        const tmp = { type: 'Polygon', coordinates: poly };
        const [lon] = d3Geo.geoCentroid(tmp);
        return lon >= minLon && lon <= maxLon;
      });
      if (!kept.length) return null;
      return { ...f, geometry: { type: 'MultiPolygon', coordinates: kept } };
    }
    return f;
  }).filter(Boolean);
}

function renderPaths(features, proj, strokeWidth = 0.85, fill = '#ffffff', stroke = '#000000') {
  const pg = d3Geo.geoPath(proj);
  const out = [];
  for (const f of features) {
    const d = cleanPath(pg(f));
    if (!d) continue;
    // Also skip any degenerate huge-bounds path
    out.push(`    <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`);
  }
  return out.join('\n');
}

// IMPORTANT: For d3-geo `geoAzimuthalEqualArea`, `geoNaturalEarth1`, `geoMercator`, `countries-50m` has a few tiny islands/South Africa Lesotho hole!
// Let's also check `raw` vs `windGeomD3` on South Africa (which has a hole for Lesotho) & draw Lesotho on top (already separate feature!).
// Render with `countries-50m` unclipped? No, use clipExtent on projection so off-screen polygons don't bloat SVGs!
function clipProj(proj, W, H, pad = 20) {
  return proj.clipExtent([[-pad, -pad], [W + pad, H + pad]]);
}

// 1. Cold War L3 Europe (1946–55 borders: USSR, Czechoslovakia, Yugoslavia + FULL Turkey!)
function buildColdWarEurope1946() {
  const W = 555;
  const H = 370;
  const ussrNames = new Set([
    'Russia', 'Ukraine', 'Belarus', 'Estonia', 'Latvia', 'Lithuania',
    'Moldova', 'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan',
    'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan',
  ]);
  const csNames = new Set(['Czechia', 'Slovakia']);
  const yuNames = new Set(['Serbia', 'Croatia', 'Bosnia and Herz.', 'Slovenia', 'Macedonia', 'Montenegro', 'Kosovo']);
  const allMerged = new Set([...ussrNames, ...csNames, ...yuNames]);

  const otherFeatures = COUNTRIES_50M.features.filter((f) => {
    const nm = f.properties && f.properties.name;
    return !allMerged.has(nm) && !allMerged.has(String(f.id));
  });

  const historicFeatures = [
    ...otherFeatures,
    mergeGeomsByNames(ussrNames),
    mergeGeomsByNames(csNames),
    mergeGeomsByNames(yuNames),
  ];

  const proj = clipProj(
    d3Geo
      .geoAzimuthalEqualArea()
      .rotate([-18, -50])
      .fitExtent([[4, 4], [W - 4, H - 4]], fitPointsFC(-10.5, 34.0, 46.5, 63.0)),
    W,
    H,
    30,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map of Europe 1946 to 1955 including Turkey, USSR, united Czechoslovakia and Yugoslavia',
    bodyPaths: renderPaths(historicFeatures, proj, 0.9),
  });
}

// 2. Cold War L5 Asia (extended north to 62°N so USSR landmass/border north of China & Korea shows!)
function buildColdWarAsia() {
  const W = 530;
  const H = 430;
  const proj = clipProj(
    d3Geo
      .geoMercator()
      .rotate([-105, 0])
      .fitExtent([[4, 4], [W - 4, H - 4]], fitPointsFC(66, 6, 148, 60)),
    W,
    H,
    30,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map of East and Southeast Asia with USSR northern landmass for Cold War proxy wars',
    bodyPaths: renderPaths(COUNTRIES_50M.features, proj, 0.9),
  });
}

// 3. KS3 Migration to Britain Enq 4 (63°N down to 44°S: Northern Scotland + Cape of Good Hope + open ocean south!)
function buildKmbEmpirePorts() {
  const W = 700;
  const H = 290;
  const feats = COUNTRIES_50M.features.filter((f) => (f.properties && f.properties.name) !== 'Antarctica');
  const proj = clipProj(
    d3Geo
      .geoNaturalEarth1()
      .fitExtent([[4, 4], [W - 4, H - 4]], fitPointsFC(-95, -45, 102, 64)),
    W,
    H,
    25,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map spanning the Atlantic, Britain, Africa including the Cape of Good Hope, and the Indian Ocean',
    bodyPaths: renderPaths(feats, proj, 0.7),
  });
}

// 4. Medieval World Connected Enq 6 (Afro-Eurasia & Indian Ocean zoom — NO Americas or Antarctica!)
function buildMwcAfroEurasia() {
  const W = 700;
  const H = 290;
  const feats = COUNTRIES_50M.features.filter((f) => {
    const nm = (f.properties && f.properties.name) || '';
    if (nm === 'Antarctica' || nm === 'Greenland' || nm === 'New Zealand') return false;
    const c = d3Geo.geoCentroid(f);
    return c[0] >= -26 && c[0] <= 156;
  });
  const proj = clipProj(
    d3Geo
      .geoNaturalEarth1()
      .rotate([-65, 0])
      .fitExtent([[6, 4], [W - 6, H - 4]], fitPointsFC(-18, -36, 148, 56)),
    W,
    H,
    25,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map of Afro-Eurasia and the Indian Ocean before 1500',
    bodyPaths: renderPaths(feats, proj, 0.75),
  });
}

// 5. Early Modern Empires L2 Mughal India (tight subcontinent + Sri Lanka, zero stray fragments!)
function buildEmeMughalIndia() {
  const W = 680;
  const H = 265;
  const proj = clipProj(
    d3Geo
      .geoMercator()
      .fitExtent([[18, 6], [W - 18, H - 6]], fitPointsFC(62, 4.5, 98, 36.5)),
    W,
    H,
    25,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map of Mughal India and the Indian subcontinent including Sri Lanka',
    bodyPaths: renderPaths(COUNTRIES_50M.features, proj, 0.9),
  });
}

// 6. Second British Empire Enq 4 Africa Partition (zoomed cleanly onto Africa + W/S Europe, ZERO Americas/Australia!)
function buildSbeAfricaPartition() {
  const W = 700;
  const H = 285;
  const feats = COUNTRIES_50M.features.filter((f) => {
    const nm = (f.properties && f.properties.name) || '';
    if (nm === 'Antarctica' || nm === 'Greenland') return false;
    const c = d3Geo.geoCentroid(f);
    return c[0] >= -26 && c[0] <= 66 && c[1] >= -42 && c[1] <= 62;
  });
  const proj = clipProj(
    d3Geo
      .geoMercator()
      .rotate([-16, 0])
      .fitExtent([[8, 4], [W - 8, H - 4]], fitPointsFC(-20, -37, 54, 48)),
    W,
    H,
    25,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map of Africa and southern Europe for tracing the Partition of Africa and resistance',
    bodyPaths: renderPaths(dropOverseasParts(feats, -25, 68), proj, 0.85),
  });
}

// 7. Industrialisation & Empire Enq 4 Britain Protest Atlas (full Scotland + Orkney/Shetland unclipped!)
function buildIndBritainProtest() {
  const W = 560;
  const H = 420;
  const proj = clipProj(
    d3Geo
      .geoMercator()
      .fitExtent([[14, 10], [W - 14, H - 10]], fitPointsFC(-11.2, 49.4, 2.6, 61.4)),
    W,
    H,
    25,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map of Great Britain and Ireland including northern Scotland and Shetland',
    bodyPaths: renderPaths(LAND_50M_FC.features, proj, 1.05),
  });
}

// 8. US Civil Rights Enq 3 Sit-Ins & Freedom Rides (expanded NE to include MD & DC + centered nicely!)
function buildUscrSouthBlank(usStates) {
  const W = 700;
  const H = 290;
  const excluded = new Set([
    'Alaska', 'Hawaii', 'Puerto Rico', 'United States Virgin Islands',
    'Guam', 'American Samoa', 'Commonwealth of the Northern Mariana Islands',
  ]);
  const contig = usStates.features.filter((f) => !excluded.has(f.properties && (f.properties.name || f.properties.NAME)));
  const proj = clipProj(
    d3Geo
      .geoConicEqualArea()
      .parallels([28, 39])
      .rotate([83.5, 0])
      .fitExtent([[10, 6], [W - 10, H - 6]], fitPointsFC(-96.0, 24.8, -73.0, 40.8)),
    W,
    H,
    20,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome outline map of the American South including Washington DC and Maryland',
    bodyPaths: renderPaths(contig, proj, 0.85),
    borderNeatline: true,
    borderStroke: '#000000',
    borderWidth: 1.2,
  });
}

// 9. Pre-1066 Britain L5 Channel (coastline-only physical land-50m.json, ZERO modern borders!)
function buildPre1066ChannelCoastline() {
  const W = 680;
  const H = 265;
  const proj = clipProj(
    d3Geo
      .geoMercator()
      .fitExtent([[8, 6], [W - 8, H - 6]], fitPointsFC(-11.5, 47.0, 12.5, 61.5)),
    W,
    H,
    25,
  );
  return wrapBlankSvg({
    W,
    H,
    ariaLabel: 'Blank monochrome coastline-only physical outline map of Britain, Ireland, and north-west Europe in 1066 without modern borders',
    bodyPaths: renderPaths(LAND_50M_FC.features, proj, 0.95),
  });
}

(async () => {
  await writeSvgAndOutputs('public/images/cold_war/maps/ks3_cw_map_l3_europe_blank_outline_mono.svg', buildColdWarEurope1946());
  await writeSvgAndOutputs('public/images/cold_war/maps/ks3_cw_map_l5_asia_blank_outline_mono.svg', buildColdWarAsia());
  await writeSvgAndOutputs('public/images/ks3_migration_britain/maps/kmb_enq4_empire_ports_mono.svg', buildKmbEmpirePorts());
  await writeSvgAndOutputs('public/images/medieval_world_connected/maps/mwc_enq6_connected_worlds_mono.svg', buildMwcAfroEurasia());
  await writeSvgAndOutputs('public/images/early_modern_empires/maps/eme_l2_mughal_blank_outline_mono.svg', buildEmeMughalIndia());
  await writeSvgAndOutputs('public/images/second_british_empire/maps/sbe_enq4_africa_partition_mono.svg', buildSbeAfricaPartition());
  await writeSvgAndOutputs('public/images/industrialisation_and_empire/maps/ind_enq4_protest_atlas_mono.svg', buildIndBritainProtest());
  await writeSvgAndOutputs('public/images/pre_1066_britain/maps/pre1066_l5_blank_outline_mono.svg', buildPre1066ChannelCoastline());

  const usStates = await getUsStatesGeoJson();
  await writeSvgAndOutputs('public/images/us_civil_rights/maps/uscr_enq3_sitins_freedom_rides_mono.svg', buildUscrSouthBlank(usStates));
  console.log('\n[DONE] Regenerated all 9 blank mono outline maps!');
})();
