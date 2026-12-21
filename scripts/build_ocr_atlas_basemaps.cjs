#!/usr/bin/env node
/**
 * scripts/build_ocr_atlas_basemaps.cjs
 *
 * Generates a lightweight, 100% self-hosted Natural Earth 50m physical coastline
 * + Classical World hydrography/relief GeoJSON clip for OCR J198 Ancient History Atlases.
 * ZERO modern political borders, ZERO external CDN or tile-server pings.
 *
 * Output: public/data/ocr_atlas_land_50m.json (< 150 KB)
 */
const fs = require('node:fs');
const path = require('node:path');
const topojson = require('topojson-client');

const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'public', 'data', 'ocr_atlas_land_50m.json');
const landTopo = require('world-atlas/land-50m.json');

// Expanded bounding box covering Rome, Greece, Egypt, Levant, Persia, Bactria, Indus & Ganges plain
const BBOX = { minLng: -14, maxLng: 96, minLat: 10, maxLat: 56 };

// High-zoom Mediterranean / Italy / Aegean box keeps finer coastal detail
const HIGH_RES_BOX = { minLng: 7, maxLng: 29, minLat: 34, maxLat: 45 };

function inHighResBox(p) {
  return (
    p[0] >= HIGH_RES_BOX.minLng &&
    p[0] <= HIGH_RES_BOX.maxLng &&
    p[1] >= HIGH_RES_BOX.minLat &&
    p[1] <= HIGH_RES_BOX.maxLat
  );
}

// Sutherland–Hodgman polygon ring clipping in lng/lat
function clipEdge(ring, inside, intersect) {
  if (!ring.length) return [];
  const out = [];
  let prev = ring[ring.length - 1];
  let prevIn = inside(prev);
  for (const curr of ring) {
    const currIn = inside(curr);
    if (currIn) {
      if (!prevIn) out.push(intersect(prev, curr));
      out.push(curr);
    } else if (prevIn) {
      out.push(intersect(prev, curr));
    }
    prev = curr;
    prevIn = currIn;
  }
  return out;
}

function clipRingToBBox(ring) {
  const open =
    ring.length > 1 &&
    ring[0][0] === ring[ring.length - 1][0] &&
    ring[0][1] === ring[ring.length - 1][1]
      ? ring.slice(0, -1)
      : ring.slice();
  let pts = open;
  pts = clipEdge(
    pts,
    (p) => p[0] >= BBOX.minLng,
    (a, b) => [BBOX.minLng, a[1] + ((b[1] - a[1]) * (BBOX.minLng - a[0])) / (b[0] - a[0])],
  );
  pts = clipEdge(
    pts,
    (p) => p[0] <= BBOX.maxLng,
    (a, b) => [BBOX.maxLng, a[1] + ((b[1] - a[1]) * (BBOX.maxLng - a[0])) / (b[0] - a[0])],
  );
  pts = clipEdge(
    pts,
    (p) => p[1] >= BBOX.minLat,
    (a, b) => [a[0] + ((b[0] - a[0]) * (BBOX.minLat - a[1])) / (b[1] - a[1]), BBOX.minLat],
  );
  pts = clipEdge(
    pts,
    (p) => p[1] <= BBOX.maxLat,
    (a, b) => [a[0] + ((b[0] - a[0]) * (BBOX.maxLat - a[1])) / (b[1] - a[1]), BBOX.maxLat],
  );
  return pts;
}

// Adaptive radial simplification (degrees): 0.045° inside Italy/Aegean, 0.075° elsewhere
function simplifyRingAdaptive(pts, fineTolDeg = 0.045, baseTolDeg = 0.075) {
  if (pts.length <= 4) return pts;
  const fineSq = fineTolDeg * fineTolDeg;
  const baseSq = baseTolDeg * baseTolDeg;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const last = out[out.length - 1];
    const dx = p[0] - last[0];
    const dy = p[1] - last[1];
    const tolSq = inHighResBox(p) || inHighResBox(last) ? fineSq : baseSq;
    if (dx * dx + dy * dy >= tolSq) out.push(p);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function roundPt(p) {
  return [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100];
}

function ringArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    a += pts[i][0] * pts[j][1] - pts[j][0] * pts[i][1];
  }
  return Math.abs(a) / 2;
}

const geo = topojson.feature(landTopo, landTopo.objects.land);
const rings = [];

function handlePolygon(coords) {
  const outer = coords[0];
  if (!outer || outer.length < 4) return;
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const [x, y] of outer) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (maxX < BBOX.minLng || minX > BBOX.maxLng || maxY < BBOX.minLat || minY > BBOX.maxLat) return;

  const clipped = clipRingToBBox(outer);
  if (clipped.length < 3) return;
  const simplified = simplifyRingAdaptive(clipped, 0.045, 0.075).map(roundPt);
  if (simplified.length < 3 || ringArea(simplified) < 0.012) return;
  rings.push(simplified);

  // Preserve major interior lakes/seas (Caspian Sea)
  for (let h = 1; h < coords.length; h++) {
    const hole = clipRingToBBox(coords[h]);
    if (hole.length < 3) continue;
    const simpHole = simplifyRingAdaptive(hole, 0.06, 0.095).map(roundPt);
    if (simpHole.length >= 3 && ringArea(simpHole) >= 0.25) {
      rings.push({ hole: true, pts: simpHole });
    }
  }
}

for (const feat of geo.features) {
  const g = feat.geometry;
  if (!g) continue;
  if (g.type === 'Polygon') handlePolygon(g.coordinates);
  else if (g.type === 'MultiPolygon') g.coordinates.forEach(handlePolygon);
}

const landPolygons = rings.filter((r) => Array.isArray(r));
const waterHoles = rings.filter((r) => r && r.hole).map((r) => r.pts);

// Historical inland seas & lakes absent from Natural Earth 50m land holes (WGS-84 [lng, lat])
const inlandSeas = [
  {
    id: 'aral',
    name: 'Aral Sea',
    pts: [
      [58.6, 43.8],
      [59.6, 43.7],
      [60.6, 44.0],
      [61.1, 44.4],
      [61.6, 45.2],
      [61.6, 45.8],
      [61.0, 46.5],
      [60.4, 46.6],
      [59.8, 46.5],
      [59.2, 46.1],
      [58.7, 45.6],
      [58.5, 45.0],
      [58.45, 44.4],
    ],
  },
  {
    id: 'lake_van',
    name: 'Lake Van',
    pts: [
      [42.25, 38.45],
      [42.55, 38.68],
      [42.98, 38.86],
      [43.42, 38.82],
      [43.35, 38.58],
      [42.95, 38.42],
      [42.52, 38.33],
    ],
  },
  {
    id: 'lake_urmia',
    name: 'Lake Urmia',
    pts: [
      [45.12, 38.22],
      [45.45, 38.28],
      [45.75, 37.98],
      [45.82, 37.45],
      [45.62, 37.14],
      [45.32, 37.22],
      [45.08, 37.65],
      [45.05, 37.95],
    ],
  },
];

// Curated Classical World rivers anchored to Natural Earth 50m coastlines ([lng, lat])
const rivers = [
  {
    id: 'nile',
    name: 'Nile',
    tier: 1,
    labelAt: [32.15, 27.6],
    pts: [
      [32.9, 24.1],
      [32.85, 24.9],
      [32.65, 25.65],
      [32.7, 26.1],
      [31.85, 26.55],
      [31.2, 27.2],
      [30.8, 28.1],
      [31.1, 29.05],
      [31.25, 29.85],
      [31.2, 30.15],
      [30.78, 30.82],
      [30.38, 31.45],
    ],
  },
  {
    id: 'nile_delta_east',
    name: '',
    tier: 1,
    pts: [
      [31.2, 30.15],
      [31.48, 30.78],
      [31.84, 31.52],
    ],
  },
  {
    id: 'tigris',
    name: 'Tigris',
    tier: 1,
    labelAt: [44.2, 34.85],
    pts: [
      [39.8, 38.2],
      [40.3, 37.85],
      [41.4, 37.6],
      [42.4, 37.15],
      [43.15, 36.35],
      [43.35, 35.4],
      [43.8, 34.55],
      [44.4, 33.4],
      [44.7, 33.18],
      [45.6, 32.5],
      [46.8, 31.8],
      [47.8, 30.9],
      [48.55, 29.95],
    ],
  },
  {
    id: 'euphrates',
    name: 'Euphrates',
    tier: 1,
    labelAt: [40.8, 35.15],
    pts: [
      [39.0, 39.2],
      [38.65, 38.1],
      [38.2, 37.05],
      [38.9, 35.9],
      [40.15, 35.35],
      [41.05, 34.4],
      [42.65, 33.65],
      [43.85, 33.15],
      [44.42, 32.54],
      [45.3, 31.7],
      [46.4, 31.15],
      [47.4, 31.0],
    ],
  },
  {
    id: 'danube',
    name: 'Danube',
    tier: 1,
    labelAt: [24.7, 43.9],
    pts: [
      [19.0, 46.0],
      [19.8, 45.25],
      [20.5, 44.8],
      [21.6, 44.7],
      [22.6, 44.6],
      [23.3, 43.85],
      [25.2, 43.75],
      [27.2, 44.2],
      [28.05, 45.15],
      [28.75, 45.22],
      [29.65, 45.2],
    ],
  },
  {
    id: 'oxus',
    name: 'Oxus (Amu Darya)',
    tier: 1,
    labelAt: [63.5, 39.3],
    pts: [
      [71.5, 37.1],
      [70.2, 37.35],
      [68.7, 37.0],
      [67.3, 37.25],
      [65.5, 37.95],
      [63.5, 39.1],
      [61.9, 40.35],
      [60.5, 41.6],
      [59.6, 42.9],
      [59.3, 43.8],
    ],
  },
  {
    id: 'jaxartes',
    name: 'Jaxartes (Syr Darya)',
    tier: 1,
    labelAt: [65.3, 44.0],
    pts: [
      [71.8, 40.9],
      [70.8, 40.4],
      [69.6, 40.28],
      [68.3, 41.2],
      [67.4, 42.3],
      [66.5, 43.3],
      [64.5, 44.85],
      [62.4, 45.65],
      [61.1, 45.9],
    ],
  },
  {
    id: 'indus',
    name: 'Indus',
    tier: 1,
    labelAt: [70.2, 28.5],
    pts: [
      [75.5, 35.6],
      [74.2, 35.7],
      [73.1, 35.2],
      [72.85, 34.7],
      [72.2, 33.8],
      [71.55, 32.5],
      [70.95, 31.3],
      [71.3, 30.2],
      [70.4, 29.0],
      [68.85, 27.7],
      [68.15, 26.2],
      [68.3, 25.0],
      [67.45, 23.9],
    ],
  },
  {
    id: 'hydaspes',
    name: 'Hydaspes',
    tier: 2,
    labelAt: [73.15, 32.1],
    pts: [
      [74.4, 34.1],
      [73.73, 32.93],
      [72.85, 32.0],
      [72.2, 31.2],
      [71.2, 29.6],
    ],
  },
  {
    id: 'hyphasis',
    name: 'Hyphasis',
    tier: 2,
    labelAt: [75.85, 31.45],
    pts: [
      [77.1, 32.2],
      [76.2, 32.05],
      [75.5, 31.9],
      [75.0, 31.5],
      [73.8, 30.6],
      [72.6, 29.85],
      [71.3, 29.3],
    ],
  },
  {
    id: 'ganges',
    name: 'Ganges',
    tier: 2,
    labelAt: [83.6, 25.9],
    pts: [
      [78.1, 30.1],
      [78.6, 28.5],
      [80.1, 26.7],
      [81.8, 25.4],
      [83.6, 25.45],
      [85.2, 25.6],
      [87.1, 25.3],
      [88.4, 24.8],
      [89.5, 22.0],
    ],
  },
  {
    id: 'halys',
    name: 'Halys',
    tier: 2,
    labelAt: [34.15, 40.3],
    pts: [
      [37.2, 39.6],
      [35.9, 39.3],
      [34.8, 39.2],
      [34.8, 39.9],
      [35.15, 40.8],
      [35.95, 41.72],
    ],
  },
  {
    id: 'granicus',
    name: 'Granicus',
    tier: 2,
    pts: [
      [27.05, 39.95],
      [27.15, 40.1],
      [27.24, 40.23],
      [27.31, 40.38],
    ],
  },
  {
    id: 'tiber',
    name: 'Tiber',
    tier: 2,
    labelAt: [12.75, 42.35],
    pts: [
      [12.1, 43.7],
      [12.35, 43.1],
      [12.42, 42.65],
      [12.5, 42.3],
      [12.48, 41.89],
      [12.27, 41.74],
    ],
  },
];

// Subtle physical mountain ridgelines
const mountains = [
  {
    name: 'Apennines',
    labelAt: [13.9, 42.5],
    ridge: [
      [9.4, 44.3],
      [11.2, 43.9],
      [12.8, 42.9],
      [13.8, 42.1],
      [15.2, 41.0],
      [16.2, 39.4],
    ],
  },
  {
    name: 'Pindus',
    labelAt: [21.1, 39.8],
    ridge: [
      [20.6, 40.9],
      [21.0, 40.0],
      [21.35, 39.2],
      [21.85, 38.6],
    ],
  },
  {
    name: 'Taurus Mts',
    labelAt: [33.8, 36.85],
    ridge: [
      [29.8, 36.9],
      [31.7, 37.0],
      [33.3, 36.85],
      [34.9, 37.45],
      [36.6, 38.0],
      [38.3, 38.35],
    ],
  },
  {
    name: 'Caucasus',
    labelAt: [44.2, 43.1],
    ridge: [
      [38.9, 44.3],
      [41.4, 43.4],
      [44.2, 42.6],
      [46.8, 41.6],
      [48.9, 40.7],
    ],
  },
  {
    name: 'Zagros Mts',
    labelAt: [49.4, 33.4],
    ridge: [
      [45.3, 36.2],
      [46.9, 34.7],
      [48.6, 33.2],
      [50.4, 31.8],
      [52.1, 30.4],
      [54.2, 28.9],
    ],
  },
  {
    name: 'Elburz Mts',
    labelAt: [52.4, 36.45],
    ridge: [
      [49.4, 36.8],
      [50.8, 36.3],
      [52.3, 35.9],
      [54.2, 36.4],
      [56.2, 37.0],
    ],
  },
  {
    name: 'Hindu Kush',
    labelAt: [69.0, 35.85],
    ridge: [
      [64.5, 34.8],
      [66.8, 35.0],
      [68.9, 35.4],
      [71.1, 36.1],
      [73.2, 36.6],
    ],
  },
  {
    name: 'Himalayas',
    labelAt: [79.8, 31.3],
    ridge: [
      [74.5, 35.0],
      [76.4, 33.4],
      [78.5, 31.8],
      [81.2, 30.1],
      [84.6, 28.5],
      [88.2, 27.6],
    ],
  },
];

// Subtle physical desert polygons
const deserts = [
  {
    name: 'Libyan Desert',
    labelAt: [24.2, 26.2],
    poly: [
      [19.5, 29.0],
      [25.5, 30.0],
      [29.5, 29.5],
      [30.5, 24.8],
      [25.5, 22.0],
      [19.2, 23.0],
    ],
  },
  {
    name: 'Arabian Desert',
    labelAt: [44.8, 25.0],
    poly: [
      [38.5, 30.0],
      [44.5, 29.2],
      [49.0, 26.2],
      [52.0, 21.5],
      [46.0, 19.0],
      [41.0, 22.0],
      [37.8, 26.5],
    ],
  },
  {
    name: 'Dasht-e Kavir',
    labelAt: [55.2, 34.0],
    poly: [
      [52.0, 35.1],
      [56.2, 35.2],
      [58.5, 33.4],
      [56.4, 32.1],
      [52.5, 32.8],
    ],
  },
  {
    name: 'Kara-Kum',
    labelAt: [59.8, 39.8],
    poly: [
      [55.2, 41.2],
      [59.5, 41.8],
      [63.2, 40.2],
      [62.2, 37.9],
      [57.8, 37.7],
      [55.0, 39.4],
    ],
  },
  {
    name: 'Gedrosian Desert',
    labelAt: [63.2, 26.8],
    poly: [
      [59.2, 27.6],
      [64.5, 28.0],
      [66.4, 26.9],
      [65.6, 25.4],
      [60.0, 25.6],
    ],
  },
  {
    name: 'Thar Desert',
    labelAt: [71.8, 26.9],
    poly: [
      [69.8, 28.7],
      [73.2, 29.1],
      [74.2, 26.8],
      [72.6, 24.8],
      [69.5, 25.4],
    ],
  },
];

const payload = {
  source: 'Natural Earth 50m Land (Public Domain, via world-atlas) + curated Classical hydrography',
  bbox: BBOX,
  land: landPolygons,
  waterHoles,
  inlandSeas,
  rivers,
  mountains,
  deserts,
};

const json = JSON.stringify(payload);
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, json, 'utf8');
console.log(
  `Built ${OUT_PATH}: ${(json.length / 1024).toFixed(1)} KB (${landPolygons.length} land rings, ${waterHoles.length} water holes, ${inlandSeas.length} inland seas, ${rivers.length} rivers, ${mountains.length} mountain ranges, ${deserts.length} deserts)`,
);
