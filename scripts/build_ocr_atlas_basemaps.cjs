#!/usr/bin/env node
/**
 * scripts/build_ocr_atlas_basemaps.cjs
 *
 * Generates a lightweight, 100% self-hosted Natural Earth 50m physical coastline
 * GeoJSON clip for the Classical World (OCR J198 Ancient History Atlas) — ZERO
 * modern political borders, ZERO external CDN or tile-server pings.
 *
 * Output: public/data/ocr_atlas_land_50m.json (< 150 KB)
 */
const fs = require('node:fs');
const path = require('node:path');
const topojson = require('topojson-client');

const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'public', 'data', 'ocr_atlas_land_50m.json');
const landTopo = require('world-atlas/land-50m.json');

// Bounding box covering Rome, Greece, Egypt, Levant, Persia, Bactria & Indus
const BBOX = { minLng: -14, maxLng: 84, minLat: 16, maxLat: 54 };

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
  const open = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
    ? ring.slice(0, -1)
    : ring.slice();
  let pts = open;
  pts = clipEdge(pts, (p) => p[0] >= BBOX.minLng, (a, b) => [BBOX.minLng, a[1] + ((b[1] - a[1]) * (BBOX.minLng - a[0])) / (b[0] - a[0])]);
  pts = clipEdge(pts, (p) => p[0] <= BBOX.maxLng, (a, b) => [BBOX.maxLng, a[1] + ((b[1] - a[1]) * (BBOX.maxLng - a[0])) / (b[0] - a[0])]);
  pts = clipEdge(pts, (p) => p[1] >= BBOX.minLat, (a, b) => [a[0] + ((b[0] - a[0]) * (BBOX.minLat - a[1])) / (b[1] - a[1]), BBOX.minLat]);
  pts = clipEdge(pts, (p) => p[1] <= BBOX.maxLat, (a, b) => [a[0] + ((b[0] - a[0]) * (BBOX.maxLat - a[1])) / (b[1] - a[1]), BBOX.maxLat]);
  return pts;
}

// Radial simplification (degrees) to keep coastal detail crisp yet tiny
function simplifyRing(pts, tolDeg = 0.08) {
  if (pts.length <= 4) return pts;
  const tolSq = tolDeg * tolDeg;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const last = out[out.length - 1];
    const dx = p[0] - last[0];
    const dy = p[1] - last[1];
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
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of outer) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (maxX < BBOX.minLng || minX > BBOX.maxLng || maxY < BBOX.minLat || minY > BBOX.maxLat) return;

  const clipped = clipRingToBBox(outer);
  if (clipped.length < 3) return;
  const simplified = simplifyRing(clipped, 0.09).map(roundPt);
  if (simplified.length < 3 || ringArea(simplified) < 0.015) return;
  rings.push(simplified);

  // Preserve major interior lakes/seas (e.g. Caspian Sea, Black Sea if hole)
  for (let h = 1; h < coords.length; h++) {
    const hole = clipRingToBBox(coords[h]);
    if (hole.length < 3) continue;
    const simpHole = simplifyRing(hole, 0.1).map(roundPt);
    if (simpHole.length >= 3 && ringArea(simpHole) >= 0.3) {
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

const payload = {
  source: 'Natural Earth 50m Land (Public Domain, via world-atlas)',
  bbox: BBOX,
  land: landPolygons,
  waterHoles,
};

const json = JSON.stringify(payload);
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, json, 'utf8');
console.log(
  `Built ${OUT_PATH}: ${(json.length / 1024).toFixed(1)} KB (${landPolygons.length} land rings, ${waterHoles.length} inland sea holes)`,
);
