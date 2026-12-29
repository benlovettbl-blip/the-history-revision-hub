/**
 * Builds compact Natural Earth 1:50m archival cartography paths for KS2 Archaeology Labs:
 *  - MUST_FARM_TRADE_GIS   (Western Europe & English Channel, viewBox 640x400)
 *  - VINDOLANDA_EMPIRE_GIS (Roman Empire: Britannia to Syria & Mauretania, viewBox 640x400)
 *
 * Uses MultiPoint fitExtent (zero polygon-winding ambiguity) + clipExtent + region country filter
 * so output stays compact (~30-75 KB) with zero runtime world-atlas dependency.
 */

const fs = require('node:fs');
const path = require('node:path');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');

const countries50m = require('world-atlas/countries-50m.json');
const allCountries = topojson.feature(countries50m, countries50m.objects.countries);

// Round coordinates and drop redundant collinear micro-segments (< minDist px)
function compactPath(d, minDist = 1.6) {
  if (!d) return '';
  const parts = d.match(/[MLZ][^MLZ]*/g) || [];
  const out = [];
  let lx = null;
  let ly = null;
  for (const part of parts) {
    const cmd = part[0];
    if (cmd === 'Z') {
      out.push('Z');
      lx = null;
      ly = null;
      continue;
    }
    const nums = part
      .slice(1)
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (nums.length < 2 || Number.isNaN(nums[0]) || Number.isNaN(nums[1])) continue;
    const x = Math.round(nums[0] * 10) / 10;
    const y = Math.round(nums[1] * 10) / 10;
    if (cmd === 'L' && lx !== null && Math.hypot(x - lx, y - ly) < minDist) continue;
    out.push(`${cmd}${x},${y}`);
    lx = x;
    ly = y;
  }
  // Drop stray empty subpaths (M followed immediately by M/Z)
  const cleaned = [];
  for (let i = 0; i < out.length; i++) {
    if (out[i][0] === 'M') {
      const next = out[i + 1];
      if (!next || next === 'Z' || next[0] === 'M') continue;
    }
    if (out[i] === 'Z' && (!cleaned.length || cleaned[cleaned.length - 1] === 'Z')) continue;
    cleaned.push(out[i]);
  }
  return cleaned.join('');
}

function projectPoint(proj, lonLat) {
  const pt = proj(lonLat);
  if (!pt) throw new Error(`Failed to project coordinate: ${JSON.stringify(lonLat)}`);
  return [Math.round(pt[0] * 10) / 10, Math.round(pt[1] * 10) / 10];
}

function filterFeaturesByBBox(features, lonMin, lonMax, latMin, latMax) {
  return features.filter((f) => {
    const b = d3Geo.geoBounds(f);
    // Skip antimeridian-crossing giant multi-polygons only if completely outside
    const fLonMin = b[0][0];
    const fLatMin = b[0][1];
    const fLonMax = b[1][0];
    const fLatMax = b[1][1];
    if (fLatMax < latMin || fLatMin > latMax) return false;
    if (fLonMax < fLonMin) return true; // wraps antimeridian (e.g. Russia/France Guiana)
    return fLonMax >= lonMin && fLonMin <= lonMax;
  });
}

// 1. MUST FARM BRONZE AGE TRADE NETWORK (viewBox 640 x 400)
const mfExtent = {
  type: 'MultiPoint',
  coordinates: [
    [-9.5, 41.2],
    [16.5, 41.2],
    [16.5, 58.6],
    [-9.5, 58.6],
    [3.0, 50.0],
  ],
};

const mfProj = d3Geo
  .geoConicConformal()
  .parallels([45, 55])
  .rotate([-3, 0])
  .fitExtent(
    [
      [14, 14],
      [626, 386],
    ],
    mfExtent,
  )
  .clipExtent([
    [-2, -2],
    [642, 402],
  ]);

const mfPathGen = d3Geo.geoPath(mfProj);
const mfGraticule = d3Geo.geoGraticule().step([5, 5]).extent([
  [-15, 38],
  [24, 62],
]);
const mfLandSet = new Set([
  '826', // UK
  '372', // Ireland
  '250', // France
  '056', // Belgium
  '528', // Netherlands
  '442', // Luxembourg
  '276', // Germany
  '208', // Denmark
  '756', // Switzerland
  '040', // Austria
  '380', // Italy
  '724', // Spain
  '620', // Portugal
  '203', // Czechia
  '616', // Poland
  '705', // Slovenia
  '191', // Croatia
  '578', // Norway
  '752', // Sweden
]);
const mfFeatures = allCountries.features.filter((f) => mfLandSet.has(String(f.id).padStart(3, '0')));
const mfLandD = mfFeatures.map((f) => compactPath(mfPathGen(f), 2.2)).filter(Boolean).join('');
const mfBritain = allCountries.features.find((f) => String(f.id).padStart(3, '0') === '826');

const MUST_FARM_TRADE_GIS = {
  viewBox: '0 0 640 400',
  graticule: compactPath(mfPathGen(mfGraticule()), 6),
  land: mfLandD,
  britain: mfBritain ? compactPath(mfPathGen(mfBritain), 1.8) : '',
  points: {
    mustFarm: projectPoint(mfProj, [-0.14, 52.56]),
    dover: projectPoint(mfProj, [1.31, 51.13]),
    calais: projectPoint(mfProj, [1.85, 50.95]),
    cornwall: projectPoint(mfProj, [-5.1, 50.2]),
    alps: projectPoint(mfProj, [9.5, 47.0]),
    mediterranean: projectPoint(mfProj, [10.8, 43.2]),
  },
};

// 2. VINDOLANDA ROMAN EMPIRE FRONTIER (viewBox 640 x 400)
const vinExtent = {
  type: 'MultiPoint',
  coordinates: [
    [-11.0, 29.0],
    [42.0, 29.0],
    [42.0, 58.8],
    [-11.0, 58.8],
    [15.0, 44.0],
  ],
};

const vinProj = d3Geo
  .geoConicEqualArea()
  .parallels([34, 52])
  .rotate([-15, 0])
  .fitExtent(
    [
      [14, 14],
      [626, 386],
    ],
    vinExtent,
  )
  .clipExtent([
    [-2, -2],
    [642, 402],
  ]);

const vinPathGen = d3Geo.geoPath(vinProj);
const vinGraticule = d3Geo.geoGraticule().step([10, 10]).extent([
  [-20, 22],
  [50, 66],
]);

// Include all European, North African & Near-Eastern land around the Roman Empire
const vinExcludeIds = new Set(['643']); // Exclude giant Russia far-east wrapper if not needed; keep via bbox instead
const vinFeatures = filterFeaturesByBBox(allCountries.features, -14, 46, 24, 62);
const vinLandD = vinFeatures.map((f) => compactPath(vinPathGen(f), 2.5)).filter(Boolean).join('');
const vinBritain = allCountries.features.find((f) => String(f.id).padStart(3, '0') === '826');

const VINDOLANDA_EMPIRE_GIS = {
  viewBox: '0 0 640 400',
  graticule: compactPath(vinPathGen(vinGraticule()), 6),
  land: vinLandD,
  britain: vinBritain ? compactPath(vinPathGen(vinBritain), 2.0) : '',
  points: {
    wallWest: projectPoint(vinProj, [-3.2, 54.95]),
    wallEast: projectPoint(vinProj, [-1.5, 55.01]),
    vindolanda: projectPoint(vinProj, [-2.36, 54.99]),
    catuvellauni: projectPoint(vinProj, [-0.35, 51.75]),
    batavia: projectPoint(vinProj, [5.35, 51.92]),
    syria: projectPoint(vinProj, [37.2, 34.8]),
    mauretania: projectPoint(vinProj, [-4.2, 34.8]),
    rome: projectPoint(vinProj, [12.49, 41.9]),
  },
};

for (const [name, obj] of [
  ['MUST_FARM_TRADE_GIS', MUST_FARM_TRADE_GIS],
  ['VINDOLANDA_EMPIRE_GIS', VINDOLANDA_EMPIRE_GIS],
]) {
  if (!obj.land || obj.land.length < 500) {
    throw new Error(`${name}.land path looks unexpectedly short (${obj.land.length})`);
  }
  if (!obj.graticule || obj.graticule.length < 50) {
    throw new Error(`${name}.graticule path looks unexpectedly short`);
  }
  for (const [k, [x, y]] of Object.entries(obj.points)) {
    if (!(x > 10 && x < 630 && y > 10 && y < 390)) {
      throw new Error(`${name}.points.${k} out of bounds: [${x}, ${y}]`);
    }
  }
}

const outPath = path.join(
  __dirname,
  '..',
  'src',
  'interactive_labs',
  'ks2_ancient_atlas_paths.js',
);

const outSrc = `/**
 * Auto-generated by scripts/build_ks2_ancient_atlas_paths.cjs
 * Authentic Natural Earth 1:50m coastlines projected via d3-geo (viewBox 640x400).
 * Zero runtime world-atlas bundle overhead.
 */

export const MUST_FARM_TRADE_GIS = ${JSON.stringify(MUST_FARM_TRADE_GIS)};

export const VINDOLANDA_EMPIRE_GIS = ${JSON.stringify(VINDOLANDA_EMPIRE_GIS)};
`;

fs.writeFileSync(outPath, outSrc, 'utf8');
console.log(
  `Wrote ${outPath} (${(Buffer.byteLength(outSrc, 'utf8') / 1024).toFixed(1)} KB)`,
);
console.log('MUST_FARM_TRADE_GIS.points:', MUST_FARM_TRADE_GIS.points);
console.log('VINDOLANDA_EMPIRE_GIS.points:', VINDOLANDA_EMPIRE_GIS.points);
