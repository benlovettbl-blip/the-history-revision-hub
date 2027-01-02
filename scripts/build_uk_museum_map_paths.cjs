/**
 * Builds pre-projected Natural Earth 1:50m UK museum map geometry (`src/data/uk_museum_map_paths.js`).
 * Zero runtime dependency on `d3-geo`, `topojson-client`, or `world-atlas`.
 *
 * Output viewBox: 0 0 360 440 (portrait Great Britain, Northern Ireland, Ireland + adjacent coast).
 */

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');

const ROOT = path.resolve(__dirname, '..');
const WIDTH = 360;
const HEIGHT = 440;

function compactPath(d, minDist = 1.0) {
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

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

async function main() {
  const { MUSEUM_INSTITUTIONS, isVisitableUkInstitution } = await import(
    pathToFileURL(path.join(ROOT, 'src/data/museum_institutions.js')).href
  );

  const countries50m = require('world-atlas/countries-50m.json');
  const allCountries = topojson.feature(countries50m, countries50m.objects.countries).features;

  const ukFeature = allCountries.find((f) => String(f.id) === '826');
  if (!ukFeature) {
    throw new Error('Could not find United Kingdom (ISO numeric 826) in world-atlas/countries-50m.json');
  }
  const contextIds = new Set(['372', '250', '056', '528']); // Ireland, France, Belgium, Netherlands
  const contextFeatures = allCountries.filter((f) => contextIds.has(String(f.id)));

  // Use Mercator fitted to a portrait UK frame so coastlines stay crisp and familiar to UK pupils.
  const ukExtent = {
    type: 'MultiPoint',
    coordinates: [
      [-8.6, 49.6],
      [2.1, 49.6],
      [2.1, 59.1],
      [-8.6, 59.1],
    ],
  };

  const projection = d3Geo
    .geoMercator()
    .fitExtent(
      [
        [18, 12],
        [WIDTH - 14, HEIGHT - 12],
      ],
      ukExtent,
    )
    .clipExtent([
      [0, 0],
      [WIDTH, HEIGHT],
    ]);

  const pathGen = d3Geo.geoPath(projection);
  const ukPath = compactPath(pathGen(ukFeature), 0.9);
  const contextPath = contextFeatures
    .map((f) => compactPath(pathGen(f), 1.4))
    .filter(Boolean)
    .join('');

  if (!ukPath || ukPath.length < 400) {
    throw new Error(`UK path unexpectedly short (${ukPath.length} chars)`);
  }

  // Group visitable UK institutions by city pin (London collapses into one cluster pin).
  const visitable = MUSEUM_INSTITUTIONS.filter(isVisitableUkInstitution);
  const byVenue = {};
  const cityGroups = new Map();

  for (const inst of visitable) {
    const pt = projection(inst.coords);
    if (!pt) continue;
    const x = round1(pt[0]);
    const y = round1(pt[1]);
    byVenue[inst.id] = {
      id: inst.id,
      x,
      y,
      xPct: round2((x / WIDTH) * 100),
      yPct: round2((y / HEIGHT) * 100),
    };

    const cityKey = inst.ukRegion === 'London' ? 'London' : inst.city || inst.name;
    if (!cityGroups.has(cityKey)) {
      cityGroups.set(cityKey, {
        city: cityKey,
        region: inst.ukRegion || '',
        sumLon: 0,
        sumLat: 0,
        count: 0,
        venueIds: [],
      });
    }
    const g = cityGroups.get(cityKey);
    g.sumLon += inst.coords[0];
    g.sumLat += inst.coords[1];
    g.count += 1;
    g.venueIds.push(inst.id);
  }

  const londonPt = projection([-0.1276, 51.5072]);
  const pins = Array.from(cityGroups.values()).map((g) => {
    const rawPt =
      g.city === 'London'
        ? londonPt
        : projection([g.sumLon / g.count, g.sumLat / g.count]);
    return {
      city: g.city,
      region: g.region,
      isLondon: g.city === 'London',
      venueIds: g.venueIds,
      origX: round1(rawPt[0]),
      origY: round1(rawPt[1]),
      x: round1(rawPt[0]),
      y: round1(rawPt[1]),
    };
  });

  // Deterministic gentle separation pass so nearby non-London pins (e.g. Leeds/Bradford, Winchester/Salisbury) never overlap.
  const minDist = 17;
  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    for (let i = 0; i < pins.length; i++) {
      for (let j = i + 1; j < pins.length; j++) {
        const a = pins[i];
        const b = pins[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist) {
          const push = (minDist - Math.max(dist, 0.1)) / 2 + 0.25;
          const nx = dist > 0.01 ? dx / dist : 1;
          const ny = dist > 0.01 ? dy / dist : 0;
          if (!a.isLondon) {
            a.x -= nx * push;
            a.y -= ny * push;
          }
          if (!b.isLondon) {
            b.x += nx * push;
            b.y += ny * push;
          }
          moved = true;
        }
      }
    }
    if (!moved) break;
  }

  for (const p of pins) {
    p.x = round1(Math.max(14, Math.min(WIDTH - 14, p.x)));
    p.y = round1(Math.max(14, Math.min(HEIGHT - 14, p.y)));
    p.xPct = round2((p.x / WIDTH) * 100);
    p.yPct = round2((p.y / HEIGHT) * 100);
  }

  const outPins = pins.map(({ city, region, isLondon, venueIds, x, y, xPct, yPct }) => ({
    city,
    region,
    isLondon,
    venueIds,
    x,
    y,
    xPct,
    yPct,
  }));

  const londonPin = {
    x: round1(londonPt[0]),
    y: round1(londonPt[1]),
    xPct: round2((londonPt[0] / WIDTH) * 100),
    yPct: round2((londonPt[1] / HEIGHT) * 100),
  };

  const outContent = `/**
 * Auto-generated by scripts/build_uk_museum_map_paths.cjs
 * Source: Natural Earth 1:50m (world-atlas/countries-50m.json, Public Domain)
 * Zero runtime d3-geo / topojson / CDN dependency.
 */

export const UK_MAP_VIEWBOX = '0 0 ${WIDTH} ${HEIGHT}';

export const UK_MAP_WIDTH = ${WIDTH};
export const UK_MAP_HEIGHT = ${HEIGHT};

export const UK_MAP_UK_PATH = ${JSON.stringify(ukPath)};

export const UK_MAP_CONTEXT_PATH = ${JSON.stringify(contextPath)};

export const UK_MAP_LONDON_PIN = ${JSON.stringify(londonPin)};

export const UK_MAP_CITY_PINS = ${JSON.stringify(outPins, null, 2)};

export const UK_MAP_VENUE_COORDS = ${JSON.stringify(byVenue, null, 2)};
`;

  const outPath = path.join(ROOT, 'src/data/uk_museum_map_paths.js');
  fs.writeFileSync(outPath, outContent, 'utf8');
  console.log(
    `✅ Generated src/data/uk_museum_map_paths.js (${(outContent.length / 1024).toFixed(1)} KB): ${outPins.length} city pins covering ${visitable.length} visitable UK venues.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
