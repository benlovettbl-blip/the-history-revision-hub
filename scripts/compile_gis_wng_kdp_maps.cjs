/**
 * scripts/compile_gis_wng_kdp_maps.cjs
 *
 * Deterministic 1040×688 d3-geo GIS Historical Atlas Compiler
 * For HistoryStep KDP 94-Page Full-Colour Weimar & Nazi Germany (v2 — 90°-Rotated Full-Page Plates)
 *
 * Builds 4 ULTRA-CLEAN, LARGE-FONT, ZERO-CLUTTER rotated full-page GIS maps
 * into public/images/weimar_nazi_germany/maps/ (leaves existing website wng_map_*.svg untouched!):
 *   1. kdp_wng_map1_revolution_rotated.svg      (p. 7)  — German Revolution & Birth of Weimar (1918–19)
 *   2. kdp_wng_map2_versailles_ruhr_rotated.svg (p. 9)  — Versailles Losses & Ruhr Occupation (1919–23)
 *   3. kdp_wng_map3_camps_rotated.svg           (p. 20) — Pre-War Nazi Concentration Camps ONLY (1933–39)
 *   4. kdp_wng_map4_kristallnacht_rotated.svg   (p. 28) — Kristallnacht & Kindertransport (1938–39)
 *
 * Also runs Headless Chrome bounding-box overlap/clip checks and saves 2× Retina PNGs
 * to temp_backups/kdp_wng_map{1..4}.png for Eyes-First visual verification.
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const h = require('./gis_atlas_helper.cjs');

const {
  ROOT,
  d3Geo,
  rewindForD3,
  loadWorld1914,
  loadWorld1920,
  filterWeimarReich1920,
  loadWorld1938,
  filterGreaterReich1938,
  loadGermanyLaender,
  loadCountries10m,
  loadRivers10m,
  loadLakes10m,
  cleanPath,
} = h;

const W = 1040;
const H = 688;
const MAP_TOP = 64;
const MAP_BOT = 602;
const MAP_H = MAP_BOT - MAP_TOP;

const OUT_DIR = path.join(ROOT, 'public/images/weimar_nazi_germany/maps');
const PNG_DIR = path.join(ROOT, 'temp_backups');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PNG_DIR, { recursive: true });

// ---- Shared Winding & Feature Helpers ----
function fixWinding(feat) {
  if (!feat || !feat.geometry) return feat;
  const g = rewindForD3 ? rewindForD3(feat.geometry) : feat.geometry;
  return { ...feat, geometry: g };
}

function makeBoxFeature(minLon, minLat, maxLon, maxLat) {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [[[minLon, minLat], [minLon, maxLat], [maxLon, maxLat], [maxLon, minLat], [minLon, minLat]]],
    },
  };
}

function filterFeaturePartsInBox(feat, minLon, maxLon, minLat, maxLat) {
  if (!feat || !feat.geometry) return null;
  const inBox = (coords) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const ring of coords) {
      for (const [lo, la] of ring) {
        if (lo < x0) x0 = lo;
        if (lo > x1) x1 = lo;
        if (la < y0) y0 = la;
        if (la > y1) y1 = la;
      }
    }
    return !(x1 < minLon || x0 > maxLon || y1 < minLat || y0 > maxLat);
  };
  if (feat.geometry.type === 'Polygon') {
    if (!inBox(feat.geometry.coordinates)) return null;
    return fixWinding(feat);
  }
  if (feat.geometry.type === 'MultiPolygon') {
    const kept = feat.geometry.coordinates.filter((pc) => inBox(pc));
    if (!kept.length) return null;
    return fixWinding({ ...feat, geometry: { type: 'MultiPolygon', coordinates: kept } });
  }
  return null;
}

function makeConicProj(centerLon, parallels, bbox, padL = 16, padR = 16, padT = 12, padB = 12) {
  const fitGeo = makeBoxFeature(bbox[0], bbox[1], bbox[2], bbox[3]);
  const rawProj = d3Geo.geoConicEqualArea()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .fitExtent([[padL, MAP_TOP + padT], [W - padR, MAP_BOT - padB]], fitGeo);
  const clipProj = d3Geo.geoConicEqualArea()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([[-12, MAP_TOP - 12], [W + 12, MAP_BOT + 12]]);
  const geoPath = d3Geo.geoPath(clipProj);
  const pt = (lon, lat) => rawProj([lon, lat]).map((v) => Math.round(v * 10) / 10);
  return { rawProj, geoPath, pt };
}

function sharedCss() {
  return `
    text { font-family: 'Inter', Arial, sans-serif; }
    .halo { paint-order: stroke; stroke: #FFFFFF; stroke-width: 5.0px; stroke-linejoin: round; stroke-linecap: round; }
    .halo-soft { paint-order: stroke; stroke: #F4F1E8; stroke-width: 3.4px; stroke-linejoin: round; }
    .halo-sea { paint-order: stroke; stroke: #DCEBF5; stroke-width: 3.6px; stroke-linejoin: round; }
    .hdr-eye { font-size: 11px; font-weight: 800; fill: #FDE68A; letter-spacing: 1.25px; }
    .hdr-ttl { font-family: 'Lora', Georgia, serif; font-size: 21px; font-weight: 700; fill: #FFFFFF; }
    .sea-lbl { font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 14.5px; font-weight: 600; fill: #2E6487; letter-spacing: 0.6px; }
    .ctry-lbl { font-size: 11.5px; font-weight: 700; fill: #64748B; letter-spacing: 1.5px; }
    .pin-lbl { font-size: 14px; font-weight: 800; fill: #0F172A; }
    .pin-sub { font-size: 11.6px; font-weight: 600; fill: #334155; }
    .camp-lbl { font-size: 14.5px; font-weight: 800; fill: #7F1D1D; }
    .camp-sub { font-size: 11.8px; font-weight: 600; fill: #334155; }
    .leg-ttl { font-size: 10.6px; font-weight: 800; fill: #14233C; letter-spacing: 0.8px; }
    .leg-txt { font-size: 11.4px; font-weight: 600; fill: #1E293B; }
    .bot-txt { font-size: 12.2px; font-weight: 600; fill: #F1F5F9; }
    .bot-bold { font-size: 12.2px; font-weight: 800; fill: #FDE68A; }
  `;
}

function headerBar(eyebrow, title, badgeTxt, accent = '#C9932F') {
  return `
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#14233C"/>
  <rect x="0" y="${MAP_TOP}" width="${W}" height="3.5" fill="${accent}"/>
  <text x="22" y="23" class="hdr-eye">${eyebrow}</text>
  <text x="22" y="49" class="hdr-ttl">${title}</text>
  <rect x="820" y="15" width="200" height="32" rx="6" fill="#223656" stroke="#F6CF78" stroke-width="1.3"/>
  <text x="920" y="36" text-anchor="middle" style="font-size:12px;font-weight:800;fill:#FDE68A;letter-spacing:0.5px;">${badgeTxt}</text>`;
}

function bottomBar(badge, line1, line2 = '', accent = '#C9932F') {
  const by = MAP_BOT;
  const bh = H - MAP_BOT;
  return `
  <rect x="0" y="${by}" width="${W}" height="${bh}" fill="#14233C"/>
  <rect x="0" y="${by}" width="${W}" height="2.5" fill="${accent}"/>
  <rect x="20" y="${by + 22}" width="142" height="40" rx="5" fill="${accent}"/>
  <text x="91" y="${by + 39}" text-anchor="middle" style="font-size:10.5px;font-weight:900;fill:#14233C;letter-spacing:0.7px;">${badge}</text>
  <text x="91" y="${by + 53}" text-anchor="middle" style="font-size:9.8px;font-weight:800;fill:#14233C;">TAKEAWAY</text>
  ${line2
    ? `<text x="180" y="${by + 37}" class="bot-bold">${line1}</text><text x="180" y="${by + 57}" class="bot-txt">${line2}</text>`
    : `<text x="180" y="${by + 47}" class="bot-txt">${line1}</text>`}`;
}

function scaleNorthBox(x, y, km, pxW) {
  return `
  <g transform="translate(${x}, ${y})">
    <rect x="0" y="0" width="${pxW + 68}" height="46" rx="6" fill="#FFFFFF" fill-opacity="0.96" stroke="#94A3B8" stroke-width="1.2"/>
    <g transform="translate(22, 22)">
      <polygon points="0,-13 6,6 0,2" fill="#14233C"/>
      <polygon points="0,-13 -6,6 0,2" fill="#94A3B8"/>
      <text x="0" y="17" text-anchor="middle" style="font-size:10px;font-weight:800;fill:#14233C;">N</text>
    </g>
    <rect x="44" y="25" width="${pxW}" height="7" fill="#14233C"/>
    <rect x="44" y="25" width="${pxW / 2}" height="7" fill="#FFFFFF" stroke="#14233C" stroke-width="1"/>
    <text x="44" y="19" text-anchor="middle" style="font-size:10.5px;font-weight:800;fill:#14233C;">0</text>
    <text x="${44 + pxW}" y="19" text-anchor="middle" style="font-size:10.5px;font-weight:800;fill:#14233C;">${km} km</text>
  </g>`;
}

function numBadge(x, y, num, fill) {
  return `
  <circle cx="${x}" cy="${y}" r="11.5" fill="${fill}" stroke="#FFFFFF" stroke-width="2.2"/>
  <text x="${x}" y="${y + 4.4}" text-anchor="middle" style="font-size:12px;font-weight:900;fill:#FFFFFF;">${num}</text>`;
}

function campTri(x, y, r = 9.5) {
  const pts = `${x},${(y - r * 1.15).toFixed(1)} ${(x - r).toFixed(1)},${(y + r * 0.72).toFixed(1)} ${(x + r).toFixed(1)},${(y + r * 0.72).toFixed(1)}`;
  return `<polygon points="${pts}" fill="#B91C1C" stroke="#FFFFFF" stroke-width="2.0" stroke-linejoin="round"/>`;
}

// ---- Load Shared GIS Datasets ----
const w14Raw = loadWorld1914();
const w20Raw = loadWorld1920();
const w38Raw = loadWorld1938();
const deLaender = loadGermanyLaender();
const countries10m = loadCountries10m();
const rivers10m = loadRivers10m();
const lakes10m = loadLakes10m();

function buildWeimarPolys() {
  const ge14Raw = w14Raw.features.find((f) => f.properties?.NAME === 'German Empire');
  const ge14Euro = filterFeaturePartsInBox(ge14Raw, -5, 26, 45, 58);
  const geMainRing = ge14Raw.geometry.coordinates[1][0];
  const rawWeimar = filterWeimarReich1920(w20Raw);
  const g20Main = fixWinding(rawWeimar.find((f) => f.properties?.NAME === 'Germany'));
  const ep20Raw = rawWeimar.find((f) => f.properties?.NAME === 'East Prussia');
  // Splice authentic 1919–39 Masuria/Allenstein & Vistula-East border onto ep20
  // (world_1920 clips East Prussia to post-1945 Kaliningrad line!)
  let eastPrussia = fixWinding(ep20Raw);
  if (ep20Raw && geMainRing) {
    const epRing = ep20Raw.geometry.coordinates[0][0].slice();
    const masurianArc = [
      ...geMainRing.slice(61, 67), // [22.74,53.95] -> [20.10,53.18]
      [19.52, 53.34],
      [19.16, 53.55],
      [18.91, 53.76],
      [18.94, 54.02],
      ...geMainRing.slice(21, 25), // [19.23,54.17] -> [19.73,54.31]
    ];
    const splicedRing = [...epRing.slice(0, 15), ...masurianArc, ...epRing.slice(17)];
    eastPrussia = fixWinding({
      type: 'Feature',
      properties: { ...ep20Raw.properties, NAME: 'East Prussia' },
      geometry: { type: 'Polygon', coordinates: [splicedRing] },
    });
  }
  const rugenFeat = w38Raw.features.find((f) => {
    if (!f || !f.geometry || f.properties?.NAME) return false;
    const [lo, la] = d3Geo.geoCentroid(f);
    return lo > 13.0 && lo < 13.9 && la > 54.1 && la < 54.8;
  });
  const weimarFeats = [g20Main, eastPrussia, rugenFeat ? fixWinding(rugenFeat) : null].filter(Boolean);

  const neighborFeats = [];
  const byName20 = new Map();
  for (const f of w20Raw.features) {
    if (!f || !f.geometry) continue;
    const nm = f.properties?.NAME || f.properties?.SUBJECTO || '';
    if (nm === 'Germany' || nm === 'East Prussia') continue;
    const cl = filterFeaturePartsInBox(f, -15, 38, 36, 66);
    if (!cl) continue;
    neighborFeats.push(cl);
    if (nm && !byName20.has(nm)) byName20.set(nm, cl);
  }

  // Rhine 50 km east-bank DMZ
  const rhinePts = [];
  for (const rf of rivers10m.features.filter((f) => /^(Rhine|Rhein|Rhin)$/i.test(f.properties?.name || f.properties?.name_en || ''))) {
    const segs = rf.geometry.type === 'LineString' ? [rf.geometry.coordinates] : rf.geometry.coordinates;
    for (const s of segs) for (const c of s) if (c[1] >= 47.52 && c[1] <= 51.90 && c[0] >= 5.8 && c[0] <= 8.95) rhinePts.push(c);
  }
  const sortedRhine = rhinePts.filter((c) => !(c[1] < 47.82 && c[0] > 8.42)).sort((a, b) => a[1] - b[1]);
  const sampled = [];
  for (const c of sortedRhine) {
    if (!sampled.length || Math.hypot(c[0] - sampled[sampled.length - 1][0], c[1] - sampled[sampled.length - 1][1]) >= 0.14) sampled.push(c);
  }
  const east50 = sampled.map(([lo, la]) => [+(lo + 50 / (111.32 * Math.cos((la * Math.PI) / 180))).toFixed(3), +la.toFixed(3)]);
  const dmzPoly = fixWinding({
    type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[5.5, 47.2], ...east50, [east50[east50.length - 1][0], 52.1], [5.5, 52.1], [5.5, 47.2]]] },
  });
  const dmzEastLine = { type: 'LineString', coordinates: east50 };

  const saarFeat = fixWinding(deLaender.features.find((f) => f.properties?.id === 'DE-SL'));
  const ruhrFeat = fixWinding({
    type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[6.58, 51.34], [6.65, 51.64], [7.12, 51.70], [7.68, 51.64], [7.74, 51.42], [7.48, 51.28], [6.92, 51.25], [6.58, 51.34]]] },
  });
  const northSchleswigBox = fixWinding({
    type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[8.30, 54.80], [10.15, 54.80], [10.15, 55.43], [9.52, 55.44], [8.55, 55.34], [8.30, 55.34], [8.30, 54.80]]] },
  });
  const dkRaw = byName20.get('Denmark');
  let denmarkLand = dkRaw;
  if (dkRaw && dkRaw.geometry?.type === 'MultiPolygon') {
    const kept = dkRaw.geometry.coordinates.filter((pc) => {
      const pf = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: pc } };
      const [lo, la] = d3Geo.geoCentroid(pf);
      const b = d3Geo.geoBounds(pf);
      if (lo < 8.50) return false;
      if (b[0][0] > 9.72 && b[1][0] > 10.5) return false;
      return lo > 8.5 && lo < 10.1 && la > 54.85 && la < 57.1;
    });
    denmarkLand = fixWinding({ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: kept } });
  }
  const eupenBox = fixWinding({
    type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[5.94, 50.14], [6.42, 50.14], [6.42, 50.76], [5.96, 50.76], [5.90, 50.46], [5.94, 50.14]]] },
  });
  const danzigBox = fixWinding({
    type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[18.50, 53.98], [19.26, 53.98], [19.30, 54.29], [18.50, 54.34], [18.50, 53.98]]] },
  });
  const memelBox = fixWinding({
    type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[20.90, 55.02], [21.72, 55.02], [21.55, 55.45], [21.28, 55.88], [21.02, 56.07], [20.90, 56.07], [20.90, 55.02]]] },
  });

  const rivs = rivers10m.features.filter((f) => /^(Rhine|Rhein|Rhin|Elbe|Oder|Danube|Donau|Vistula|Wisła)$/i.test(f.properties?.name || f.properties?.name_en || ''));
  const lakes = lakes10m.features.filter((f) => {
    const b = d3Geo.geoBounds(f);
    return b[1][0] >= 5 && b[0][0] <= 24 && b[1][1] >= 46 && b[0][1] <= 55.5 && (f.properties?.scalerank ?? 9) <= 3;
  });

  return { ge14Euro, weimarFeats, g20Main, eastPrussia, neighborFeats, byName20, dmzPoly, dmzEastLine, saarFeat, ruhrFeat, northSchleswigBox, denmarkLand, eupenBox, danzigBox, memelBox, rivs, lakes };
}

const D = buildWeimarPolys();

// =========================================================================
// MAP 1: GERMAN REVOLUTION & BIRTH OF WEIMAR (OCT 1918 – AUG 1919)
// =========================================================================
function buildMap1() {
  const { geoPath, pt } = makeConicProj(12.2, [48.5, 54.2], [1.8, 47.0, 23.0, 55.6], 14, 14, 8, 8);
  const pKiel = pt(10.13, 54.32);
  const pBerlin = pt(13.40, 52.52);
  const pWeimar = pt(11.33, 50.98);
  const pSpa = pt(5.86, 50.49);
  const pAmer = pt(5.46, 52.00);
  const pComp = pt(2.90, 49.42);
  const pMunich = pt(11.58, 48.14);
  const sbPx = Math.round(pt(16.0, 48.0)[0] - pt(13.2, 48.0)[0]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="German Revolution and Birth of the Weimar Republic, 1918 to 1919">
  <defs>
    <style type="text/css"><![CDATA[${sharedCss()}]]></style>
    <clipPath id="m1c"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}"/></clipPath>
    <marker id="m1arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#1E4D6B"/>
    </marker>
    <marker id="m1arrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#3F4D36"/>
    </marker>
  </defs>
  ${headerBar('GCSE HISTORY · PAPER 3 (OPTION 31) · MAP 1 · TURN BOOK 90° CLOCKWISE', 'German Revolution &amp; Birth of the Weimar Republic', 'OCT 1918 – AUG 1919', '#5EA3C7')}
  <g clip-path="url(#m1c)">
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#DCEBF5"/>
    ${D.neighborFeats.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#F4F1E8" stroke="#CBD5E1" stroke-width="1.0"/>`).join('\n    ')}
    ${D.weimarFeats.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#FFF6DE" stroke="#1E4D6B" stroke-width="2.0"/>`).join('\n    ')}
    ${D.rivs.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="none" stroke="#85B6D4" stroke-width="1.6"/>`).join('\n    ')}
    ${D.lakes.map((f) => `<path d="${cleanPath(geoPath(f), 0.5)}" fill="#DCEBF5" stroke="#85B6D4" stroke-width="0.9"/>`).join('\n    ')}

    <!-- Allied Naval Blockade dashed arc in North Sea -->
    <path d="M${pt(2.3, 54.6)[0]},${pt(2.3, 54.6)[1]} Q${pt(4.8, 55.0)[0]},${pt(4.8, 55.0)[1]} ${pt(7.4, 54.1)[0]},${pt(7.4, 54.1)[1]}" fill="none" stroke="#1E4D6B" stroke-width="3.2" stroke-dasharray="10,7"/>
    <text data-check-box="1" x="${pt(4.7, 54.95)[0]}" y="${pt(4.7, 54.95)[1] - 12}" text-anchor="middle" class="halo-sea" style="font-size:12.2px;font-weight:800;fill:#1E4D6B;">Allied Naval Blockade (1914–19)</text>

    <!-- Single clean exile & assembly arcs -->
    <path d="M${pSpa[0]},${pSpa[1]} Q${pSpa[0] - 26},${(pSpa[1] + pAmer[1]) / 2} ${pAmer[0]},${pAmer[1]}" fill="none" stroke="#1E4D6B" stroke-width="2.8" stroke-dasharray="6,4" marker-end="url(#m1arr)"/>
    <path d="M${pBerlin[0] - 8},${pBerlin[1] + 8} Q${(pBerlin[0] + pWeimar[0]) / 2 - 4},${(pBerlin[1] + pWeimar[1]) / 2 + 4} ${pWeimar[0] + 10},${pWeimar[1] - 7}" fill="none" stroke="#3F4D36" stroke-width="2.8" marker-end="url(#m1arrG)"/>

    <!-- Calm Sea & Neighbour Labels -->
    <text x="${pt(5.1, 53.55)[0]}" y="${pt(5.1, 53.55)[1]}" text-anchor="middle" class="sea-lbl">North Sea</text>
    <text data-check-box="1" x="${pt(18.5, 55.6)[0]}" y="${pt(18.5, 55.6)[1]}" text-anchor="middle" class="sea-lbl">Baltic Sea</text>
    <text x="${pt(8.6, 51.4)[0]}" y="${pt(8.6, 51.4)[1]}" text-anchor="middle" style="font-size:13px;font-weight:800;fill:#7C5832;letter-spacing:2px;opacity:0.38;">GERMANY</text>
    <text data-check-box="1" x="${pt(19.6, 51.3)[0]}" y="${pt(19.6, 51.3)[1]}" text-anchor="middle" class="ctry-lbl">POLAND</text>
    <text data-check-box="1" x="${pt(20.9, 53.95)[0]}" y="${pt(20.9, 53.95)[1]}" text-anchor="middle" class="halo" style="font-size:10.6px;font-weight:800;fill:#7C5832;">EAST PRUSSIA</text>
    <text x="${pt(4.0, 48.0)[0]}" y="${pt(4.0, 48.0)[1]}" text-anchor="middle" class="ctry-lbl">FRANCE</text>
    <text data-check-box="1" x="${pt(15.6, 49.4)[0]}" y="${pt(15.6, 49.4)[1]}" text-anchor="middle" class="ctry-lbl">CZECHOSLOVAKIA</text>
    <text data-check-box="1" x="${pt(16.2, 47.6)[0]}" y="${pt(16.2, 47.6)[1]}" text-anchor="middle" class="ctry-lbl">AUSTRIA</text>

    <!-- 6 Clean Numbered Stops (wrapped onto short lines clear of dark borders!) -->
    <line x1="${pKiel[0] + 10}" y1="${pKiel[1] - 7}" x2="${pKiel[0] + 80}" y2="${pKiel[1] - 43}" stroke="#B91C1C" stroke-width="1.6"/>
    ${numBadge(pKiel[0], pKiel[1], 1, '#B91C1C')}
    <text data-check-box="1" x="${pKiel[0] + 86}" y="${pKiel[1] - 45}" text-anchor="start" class="pin-lbl halo">1. Kiel Naval Mutiny</text>
    <text data-check-box="1" x="${pKiel[0] + 86}" y="${pKiel[1] - 29}" text-anchor="start" class="pin-sub halo">29 Oct – 3 Nov 1918</text>

    ${numBadge(pBerlin[0], pBerlin[1], 2, '#14233C')}
    <text data-check-box="1" x="${pBerlin[0] - 26}" y="${pBerlin[1] - 34}" text-anchor="end" class="pin-lbl halo">2. Berlin</text>
    <text data-check-box="1" x="${pBerlin[0] - 26}" y="${pBerlin[1] - 18}" text-anchor="end" class="pin-sub halo">Republic 9 Nov · Spartacists</text>
    <text data-check-box="1" x="${pBerlin[0] - 26}" y="${pBerlin[1] - 4}" text-anchor="end" class="pin-sub halo">crushed (Jan 1919)</text>

    ${numBadge(pWeimar[0], pWeimar[1], 3, '#3F4D36')}
    <text data-check-box="1" x="${pWeimar[0] - 16}" y="${pWeimar[1] - 2}" text-anchor="end" class="pin-lbl halo">3. Weimar</text>
    <text data-check-box="1" x="${pWeimar[0] - 16}" y="${pWeimar[1] + 13}" text-anchor="end" class="pin-sub halo">Safe town · Constitution</text>
    <text data-check-box="1" x="${pWeimar[0] - 16}" y="${pWeimar[1] + 27}" text-anchor="end" class="pin-sub halo">(August 1919)</text>

    ${numBadge(pSpa[0], pSpa[1], 4, '#1E4D6B')}
    <circle cx="${pAmer[0]}" cy="${pAmer[1]}" r="5.5" fill="#1E4D6B" stroke="#FFFFFF" stroke-width="1.6"/>
    <text data-check-box="1" x="${pAmer[0] - 24}" y="${pAmer[1] - 12}" text-anchor="end" class="pin-sub halo-sea" style="font-weight:800;fill:#1E4D6B;">Dutch exile</text>
    <text data-check-box="1" x="${pSpa[0] - 17}" y="${pSpa[1] - 2}" text-anchor="end" class="pin-lbl halo-soft">4. Spa HQ</text>
    <text data-check-box="1" x="${pSpa[0] - 17}" y="${pSpa[1] + 15}" text-anchor="end" class="pin-sub halo-soft">Kaiser abdicated (9 Nov)</text>

    ${numBadge(pComp[0], pComp[1], 5, '#8C5319')}
    <text data-check-box="1" x="${pComp[0] + 17}" y="${pComp[1] - 14}" class="pin-lbl halo-soft">5. Compiègne</text>
    <text data-check-box="1" x="${pComp[0] + 17}" y="${pComp[1] + 2}" class="pin-sub halo-soft">Armistice signed (11 Nov 1918)</text>

    ${numBadge(pMunich[0], pMunich[1], 6, '#5B2349')}
    <text data-check-box="1" x="${pMunich[0] + 17}" y="${pMunich[1] - 2}" class="pin-lbl halo">6. Munich</text>
    <text data-check-box="1" x="${pMunich[0] + 17}" y="${pMunich[1] + 15}" class="pin-sub halo">Bavarian Republic (Nov 1918)</text>

    <!-- Compact Legend Card (Bottom-Left) -->
    <g transform="translate(20, 486)">
      <rect x="0" y="0" width="322" height="98" rx="6" fill="#FFFFFF" fill-opacity="1" stroke="#14233C" stroke-width="1.5"/>
      <text x="14" y="20" class="leg-ttl">KEY · BIRTH OF WEIMAR (1918–19)</text>
      <rect x="14" y="30" width="18" height="12" rx="2" fill="#FFF6DE" stroke="#1E4D6B" stroke-width="1.4"/>
      <text x="40" y="40" class="leg-txt">Weimar Germany (post-1919 borders)</text>
      <line x1="14" y1="57" x2="36" y2="57" stroke="#1E4D6B" stroke-width="3" stroke-dasharray="6,4"/>
      <text x="44" y="61" class="leg-txt">Allied Blockade &amp; Kaiser’s flight</text>
      <line x1="14" y1="78" x2="36" y2="78" stroke="#3F4D36" stroke-width="3"/>
      <text x="44" y="82" class="leg-txt">Assembly move: Berlin → Weimar (Feb 19)</text>
    </g>

    ${scaleNorthBox(838, 538, 200, Math.max(92, Math.min(130, sbPx)))}
  </g>
  ${bottomBar('MAP 1', 'Starvation blockade and the Kiel Mutiny forced the Kaiser to abdicate on 9 November 1918.', 'Violence in Berlin drove the new National Assembly 250 km south-west to peaceful Weimar to write the 1919 Constitution.', '#5EA3C7')}`;
}

// =========================================================================
// MAP 2: TREATY OF VERSAILLES LOSSES & RUHR OCCUPATION (1919–23)
// =========================================================================
function buildMap2() {
  const { geoPath, pt } = makeConicProj(13.6, [48.5, 54.4], [4.5, 47.0, 23.2, 55.8], 14, 14, 8, 8);
  const belgiumF = D.byName20.get('Belgium');
  const polandF = D.byName20.get('Poland');
  const franceF = D.byName20.get('France');
  const lithF = D.byName20.get('Lithuania');
  const czechF = D.byName20.get('Czechoslovakia');
  const ge14ClipD = cleanPath(geoPath(D.ge14Euro), 0.5);
  const w20ContClipD = [polandF, franceF, czechF, ...D.weimarFeats].filter(Boolean).map((f) => cleanPath(geoPath(f), 0.5)).join(' ');
  const dkClipD = D.denmarkLand ? cleanPath(geoPath(D.denmarkLand), 0.5) : '';
  const beClipD = belgiumF ? cleanPath(geoPath(belgiumF), 0.5) : '';
  const ltClipD = lithF ? cleanPath(geoPath(lithF), 0.5) : '';
  const weimarMainClipD = cleanPath(geoPath(D.g20Main), 0.5);
  const sbPx = Math.round(pt(15.6, 48.0)[0] - pt(12.8, 48.0)[0]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Treaty of Versailles Territorial Losses and Occupation of the Ruhr, 1919 to 1923">
  <defs>
    <style type="text/css"><![CDATA[${sharedCss()}]]></style>
    <clipPath id="m2c"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}"/></clipPath>
    <clipPath id="m2-ge14"><path d="${ge14ClipD}"/></clipPath>
    <clipPath id="m2-cont"><path d="${w20ContClipD}"/></clipPath>
    <clipPath id="m2-dk"><path d="${dkClipD}"/></clipPath>
    <clipPath id="m2-be"><path d="${beClipD}"/></clipPath>
    <clipPath id="m2-lt"><path d="${ltClipD}"/></clipPath>
    <clipPath id="m2-wm"><path d="${weimarMainClipD}"/></clipPath>
    <pattern id="m2-lost" width="7" height="7" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill="#FCA5A5"/>
      <line x1="0" y1="0" x2="0" y2="7" stroke="#991B1B" stroke-width="2.0" stroke-opacity="0.65"/>
    </pattern>
    <pattern id="m2-dmz" width="8" height="8" patternTransform="rotate(-45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#FEF3C7" fill-opacity="0.5"/>
      <line x1="0" y1="0" x2="0" y2="8" stroke="#B45309" stroke-width="1.6" stroke-opacity="0.65"/>
    </pattern>
    <pattern id="m2-ruhr" width="6" height="6" patternTransform="rotate(0 0 0)" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#7F1D1D" fill-opacity="0.82"/>
      <line x1="0" y1="3" x2="6" y2="3" stroke="#FCA5A5" stroke-width="1.1"/>
    </pattern>
  </defs>
  ${headerBar('GCSE HISTORY · PAPER 3 (OPTION 31) · MAP 2 · TURN BOOK 90° CLOCKWISE', 'Treaty of Versailles Losses &amp; Ruhr Occupation', 'JUNE 1919 – JAN 1923', '#E09F5A')}
  <g clip-path="url(#m2c)">
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#DCEBF5"/>
    ${D.neighborFeats.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#F4F1E8" stroke="#CBD5E1" stroke-width="1.0"/>`).join('\n    ')}

    <!-- Lost territories (1914 minus 1920 clipped strictly to dry land) -->
    <g clip-path="url(#m2-cont)"><path d="${ge14ClipD}" fill="url(#m2-lost)" stroke="#991B1B" stroke-width="1.3"/></g>
    <g clip-path="url(#m2-dk)"><path d="${cleanPath(geoPath(D.northSchleswigBox), 0.5)}" fill="url(#m2-lost)" stroke="#991B1B" stroke-width="1.3"/></g>
    <g clip-path="url(#m2-be)"><path d="${cleanPath(geoPath(D.eupenBox), 0.5)}" fill="url(#m2-lost)" stroke="#991B1B" stroke-width="1.3"/></g>
    <g clip-path="url(#m2-lt)"><path d="${cleanPath(geoPath(D.memelBox), 0.5)}" fill="url(#m2-lost)" stroke="#991B1B" stroke-width="1.3"/></g>
    <g clip-path="url(#m2-cont)"><path d="${cleanPath(geoPath(D.danzigBox), 0.5)}" fill="#DDD6FE" stroke="#5B21B6" stroke-width="1.6"/></g>

    <!-- Weimar Mainland & East Prussia -->
    ${D.weimarFeats.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#FFF6DE" stroke="none"/>`).join('\n    ')}
    <g clip-path="url(#m2-wm)">
      <path d="${cleanPath(geoPath(D.dmzPoly), 0.6)}" fill="url(#m2-dmz)"/>
      <path d="${cleanPath(geoPath(D.dmzEastLine), 0.6)}" fill="none" stroke="#B45309" stroke-width="2.0" stroke-dasharray="6,4"/>
      ${D.saarFeat ? `<path d="${cleanPath(geoPath(D.saarFeat), 0.4)}" fill="#DDD6FE" stroke="#5B21B6" stroke-width="1.8"/>` : ''}
      <path d="${cleanPath(geoPath(D.ruhrFeat), 0.5)}" fill="url(#m2-ruhr)" stroke="#7F1D1D" stroke-width="2.0"/>
    </g>
    ${D.weimarFeats.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="none" stroke="#1E4D6B" stroke-width="2.0"/>`).join('\n    ')}
    ${D.rivs.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="none" stroke="#85B6D4" stroke-width="1.5"/>`).join('\n    ')}
    ${D.lakes.map((f) => `<path d="${cleanPath(geoPath(f), 0.5)}" fill="#DCEBF5" stroke="#85B6D4" stroke-width="0.9"/>`).join('\n    ')}

    <!-- Labels -->
    <text data-check-box="1" x="${pt(6.2, 54.0)[0]}" y="${pt(6.2, 54.0)[1]}" text-anchor="middle" class="sea-lbl">North Sea</text>
    <text data-check-box="1" x="${pt(15.6, 54.75)[0]}" y="${pt(15.6, 54.75)[1]}" text-anchor="middle" class="sea-lbl">Baltic Sea</text>
    <text x="${pt(12.2, 51.4)[0]}" y="${pt(12.2, 51.4)[1]}" text-anchor="middle" style="font-size:15px;font-weight:800;fill:#7C5832;letter-spacing:2.2px;opacity:0.45;">WEIMAR GERMANY</text>
    <text data-check-box="1" x="${pt(20.95, 54.05)[0]}" y="${pt(20.95, 54.05)[1]}" text-anchor="middle" class="halo" style="font-size:10.6px;font-weight:800;fill:#1E4D6B;">EAST PRUSSIA</text>
    <text data-check-box="1" x="${pt(20.95, 54.05)[0]}" y="${pt(20.95, 54.05)[1] + 13}" text-anchor="middle" class="halo" style="font-size:9.8px;font-weight:600;fill:#334155;">(Cut off)</text>

    <!-- Berlin anchor -->
    <circle cx="${pt(13.4, 52.52)[0]}" cy="${pt(13.4, 52.52)[1]}" r="5.5" fill="#14233C" stroke="#FFFFFF" stroke-width="1.6"/>
    <text x="${pt(13.4, 52.52)[0] + 10}" y="${pt(13.4, 52.52)[1] + 5}" class="pin-lbl halo" style="font-size:13px;">Berlin</text>

    <!-- Key Versailles & Ruhr Callouts (huge, clean, spaced) -->
    <line x1="${pt(9.35, 55.1)[0]}" y1="${pt(9.35, 55.1)[1]}" x2="${pt(10.8, 55.45)[0]}" y2="${pt(10.8, 55.45)[1]}" stroke="#991B1B" stroke-width="1.5"/>
    <text data-check-box="1" x="${pt(10.9, 55.45)[0]}" y="${pt(10.9, 55.45)[1] + 4}" class="pin-lbl halo-sea" style="font-size:12.6px;fill:#991B1B;">North Schleswig (to Denmark)</text>

    <line x1="${pt(18.1, 53.7)[0]}" y1="${pt(18.1, 53.7)[1]}" x2="${pt(18.7, 52.55)[0]}" y2="${pt(18.7, 52.55)[1]}" stroke="#991B1B" stroke-width="1.5"/>
    <text data-check-box="1" x="${pt(18.8, 52.55)[0]}" y="${pt(18.8, 52.55)[1]}" class="pin-lbl halo" style="font-size:12.8px;fill:#991B1B;">Polish Corridor</text>
    <text data-check-box="1" x="${pt(18.8, 52.55)[0]}" y="${pt(18.8, 52.55)[1] + 15}" class="pin-sub halo">&amp; Posen (to Poland)</text>

    <line x1="${pt(18.75, 54.22)[0]}" y1="${pt(18.75, 54.22)[1]}" x2="${pt(18.35, 54.90)[0]}" y2="${pt(18.35, 54.90)[1]}" stroke="#5B21B6" stroke-width="1.5"/>
    <text data-check-box="1" x="${pt(18.35, 54.95)[0]}" y="${pt(18.35, 54.95)[1]}" text-anchor="middle" class="halo-sea" style="font-size:11.6px;font-weight:800;fill:#5B21B6;">Danzig (League)</text>

    <line x1="${pt(18.8, 50.2)[0]}" y1="${pt(18.8, 50.2)[1]}" x2="${pt(19.6, 49.7)[0]}" y2="${pt(19.6, 49.7)[1]}" stroke="#991B1B" stroke-width="1.5"/>
    <text data-check-box="1" x="${pt(19.7, 49.7)[0]}" y="${pt(19.7, 49.7)[1] + 3}" class="pin-lbl halo-soft" style="font-size:12.6px;fill:#991B1B;">Upper Silesia (1921)</text>

    <line x1="${pt(7.2, 51.48)[0]}" y1="${pt(7.2, 51.48)[1]}" x2="${pt(8.6, 52.0)[0]}" y2="${pt(8.6, 52.0)[1]}" stroke="#7F1D1D" stroke-width="1.8"/>
    <text data-check-box="1" x="${pt(8.7, 52.0)[0]}" y="${pt(8.7, 52.0)[1] - 1}" class="pin-lbl halo" style="font-size:13.2px;fill:#7F1D1D;">Ruhr Occupied (Jan 1923)</text>
    <text data-check-box="1" x="${pt(8.7, 52.0)[0]}" y="${pt(8.7, 52.0)[1] + 14}" class="pin-sub halo">60,000 French &amp; Belgian troops</text>

    <text data-check-box="1" x="${pt(7.35, 49.9)[0]}" y="${pt(7.35, 49.9)[1]}" class="halo" style="font-size:11.6px;font-weight:800;fill:#92400E;">Rhineland DMZ</text>
    <text data-check-box="1" x="${pt(7.35, 49.9)[0]}" y="${pt(7.35, 49.9)[1] + 13}" class="halo" style="font-size:10.5px;font-weight:700;fill:#92400E;">(50 km zone)</text>

    <line x1="${pt(6.95, 49.35)[0]}" y1="${pt(6.95, 49.35)[1]}" x2="${pt(5.55, 49.65)[0]}" y2="${pt(5.55, 49.65)[1]}" stroke="#5B21B6" stroke-width="1.5"/>
    <text data-check-box="1" x="${pt(5.45, 49.65)[0]}" y="${pt(5.45, 49.65)[1] + 3}" text-anchor="end" class="pin-lbl halo-soft" style="font-size:12px;fill:#5B21B6;">Saar (League, 15 years)</text>

    <line x1="${pt(7.2, 48.45)[0]}" y1="${pt(7.2, 48.45)[1]}" x2="${pt(5.6, 48.55)[0]}" y2="${pt(5.6, 48.55)[1]}" stroke="#991B1B" stroke-width="1.5"/>
    <text data-check-box="1" x="${pt(5.5, 48.55)[0]}" y="${pt(5.5, 48.55)[1] + 1}" text-anchor="end" class="pin-lbl halo-soft" style="font-size:12.6px;fill:#991B1B;">Alsace-Lorraine</text>
    <text data-check-box="1" x="${pt(5.5, 48.55)[0]}" y="${pt(5.5, 48.55)[1] + 16}" text-anchor="end" class="pin-sub halo-soft">Returned to France</text>

    <!-- Compact Legend Card (Bottom-Right) -->
    <g transform="translate(718, 434)">
      <rect x="0" y="0" width="302" height="150" rx="6" fill="#FFFFFF" fill-opacity="0.96" stroke="#14233C" stroke-width="1.5"/>
      <text x="14" y="21" class="leg-ttl">KEY · VERSAILLES &amp; RUHR</text>
      <rect x="14" y="32" width="20" height="14" rx="2" fill="#FFF6DE" stroke="#1E4D6B" stroke-width="1.4"/>
      <text x="42" y="43" class="leg-txt">Weimar Germany (kept)</text>
      <rect x="14" y="55" width="20" height="14" rx="2" fill="url(#m2-lost)" stroke="#991B1B" stroke-width="1.2"/>
      <text x="42" y="66" class="leg-txt">Territory lost (13% of land)</text>
      <rect x="14" y="78" width="20" height="14" rx="2" fill="#DDD6FE" stroke="#5B21B6" stroke-width="1.3"/>
      <text x="42" y="89" class="leg-txt">League of Nations control</text>
      <rect x="14" y="101" width="20" height="14" rx="2" fill="url(#m2-dmz)" stroke="#B45309" stroke-width="1.2"/>
      <text x="42" y="112" class="leg-txt">50 km Demilitarised Rhineland</text>
      <rect x="14" y="124" width="20" height="14" rx="2" fill="url(#m2-ruhr)" stroke="#7F1D1D" stroke-width="1.3"/>
      <text x="42" y="135" class="leg-txt">Occupied Ruhr (Jan 1923)</text>
    </g>

    ${scaleNorthBox(20, 538, 200, Math.max(92, Math.min(130, sbPx)))}
  </g>
  ${bottomBar('MAP 2', 'Versailles cut 13% of Germany’s land, split East Prussia via the Polish Corridor, and demilitarised the Rhineland.', 'In January 1923, missed reparations triggered the Franco-Belgian Ruhr occupation — sparking passive resistance and hyperinflation.', '#E09F5A')}`;
}

// =========================================================================
// MAP 3: ULTRA-SIMPLE PRE-WAR CONCENTRATION CAMPS ONLY (1933–39)
// Per user instruction: show ONLY camp locations — NO Berlin inset, NO churches!
// =========================================================================
function buildMap3() {
  const { geoPath, pt } = makeConicProj(12.2, [48.2, 54.0], [5.2, 47.0, 22.8, 55.4], 20, 20, 10, 10);
  const camps = [
    { name: 'Esterwegen', sub: '1933–36 · Emsland', lon: 7.64, lat: 53.01, dx: -56, dy: -16, anc: 'end', subDy: 0, leader: true },
    { name: 'Ravensbrück', sub: 'May 1939 · Women’s camp', lon: 13.17, lat: 53.19, dx: -16, dy: -6, anc: 'end', subDy: 11 },
    { name: 'Sachsenhausen', sub: '1936 · North of Berlin', lon: 13.26, lat: 52.77, dx: 136, dy: -14, anc: 'start', subDy: 3, leader: true },
    { name: 'Buchenwald', sub: '1937 · Near Weimar', lon: 11.25, lat: 51.02, dx: -16, dy: -1, anc: 'end', subDy: 16 },
    { name: 'Flossenbürg', sub: '1938 · Quarry forced labour', lon: 12.34, lat: 49.74, dx: 17, dy: -2, anc: 'start', subDy: 15 },
    { name: 'Dachau', sub: 'Mar 1933 · First SS camp', lon: 11.47, lat: 48.27, dx: -12, dy: -33, anc: 'middle', subDy: -16 },
  ];
  const pBer = pt(13.40, 52.52);
  const sbPx = Math.round(pt(14.5, 48.0)[0] - pt(11.7, 48.0)[0]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pre-War Nazi Concentration Camps in Germany, 1933 to 1939">
  <defs>
    <style type="text/css"><![CDATA[${sharedCss()}]]></style>
    <clipPath id="m3c"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}"/></clipPath>
  </defs>
  ${headerBar('GCSE HISTORY · PAPER 3 (OPTION 31) · MAP 3 · TURN BOOK 90° CLOCKWISE', 'Pre-War Nazi Concentration Camps in Germany', '1933 – SEP 1939', '#5B2349')}
  <g clip-path="url(#m3c)">
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#DCEBF5"/>
    ${D.neighborFeats.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#F4F1E8" stroke="#CBD5E1" stroke-width="1.0"/>`).join('\n    ')}
    ${D.weimarFeats.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#FAF0F6" stroke="#5B2349" stroke-width="2.2"/>`).join('\n    ')}
    ${D.rivs.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="none" stroke="#85B6D4" stroke-width="1.6"/>`).join('\n    ')}
    ${D.lakes.map((f) => `<path d="${cleanPath(geoPath(f), 0.5)}" fill="#DCEBF5" stroke="#85B6D4" stroke-width="0.9"/>`).join('\n    ')}

    <!-- Quiet Context Labels -->
    <text x="${pt(6.6, 54.45)[0]}" y="${pt(6.6, 54.45)[1]}" text-anchor="middle" class="sea-lbl">North Sea</text>
    <text x="${pt(15.2, 54.8)[0]}" y="${pt(15.2, 54.8)[1]}" text-anchor="middle" class="sea-lbl">Baltic Sea</text>
    <text data-check-box="1" x="${pt(19.4, 51.6)[0]}" y="${pt(19.4, 51.6)[1]}" text-anchor="middle" class="ctry-lbl">POLAND</text>
    <text data-check-box="1" x="${pt(20.95, 53.95)[0]}" y="${pt(20.95, 53.95)[1]}" text-anchor="middle" class="halo" style="font-size:10.6px;font-weight:800;fill:#5B2349;">EAST PRUSSIA</text>
    <text data-check-box="1" x="${pt(16.9, 49.1)[0]}" y="${pt(16.9, 49.1)[1]}" text-anchor="middle" class="ctry-lbl">CZECHOSLOVAKIA</text>
    <text data-check-box="1" x="${pt(15.2, 47.6)[0]}" y="${pt(15.2, 47.6)[1]}" text-anchor="middle" class="ctry-lbl">AUSTRIA</text>

    <!-- Berlin SS/Gestapo HQ reference -->
    <rect x="${pBer[0] - 6}" y="${pBer[1] - 6}" width="12" height="12" rx="2" fill="#14233C" stroke="#FFFFFF" stroke-width="2"/>
    <text data-check-box="1" x="${pBer[0] - 13}" y="${pBer[1] + 5}" text-anchor="end" class="pin-lbl halo" style="font-size:13.8px;fill:#14233C;">Berlin</text>
    <text data-check-box="1" x="${pBer[0] - 13}" y="${pBer[1] + 20}" text-anchor="end" class="pin-sub halo">(SS &amp; Gestapo HQ)</text>

    <!-- 6 Pre-War Concentration Camps ONLY -->
    ${camps.map((c) => {
      const [x, y] = pt(c.lon, c.lat);
      const lLine = c.leader
        ? (c.anc === 'end'
          ? `<line x1="${x - 8}" y1="${y - 4}" x2="${x + c.dx + 6}" y2="${y + (c.dy + c.subDy) / 2 - 2}" stroke="#7F1D1D" stroke-width="1.4"/>`
          : `<line x1="${x + 8}" y1="${y - 4}" x2="${x + c.dx - 6}" y2="${y + (c.dy + c.subDy) / 2 - 2}" stroke="#7F1D1D" stroke-width="1.4"/>`)
        : '';
      return `
      ${lLine}
      ${campTri(x, y, 10.5)}
      <text data-check-box="1" x="${x + c.dx}" y="${y + c.dy}" text-anchor="${c.anc}" class="camp-lbl halo">${c.name}</text>
      <text data-check-box="1" x="${x + c.dx}" y="${y + c.subDy}" text-anchor="${c.anc}" class="camp-sub halo">${c.sub}</text>`;
    }).join('\n    ')}

    <!-- Clean Minimal Legend (Bottom-Right) -->
    <g transform="translate(722, 466)">
      <rect x="0" y="0" width="298" height="118" rx="6" fill="#FFFFFF" fill-opacity="0.96" stroke="#14233C" stroke-width="1.5"/>
      <text x="14" y="22" class="leg-ttl">KEY · PRE-WAR CAMPS (1933–39)</text>
      <g transform="translate(23, 44)">${campTri(0, 0, 8.5)}</g>
      <text x="42" y="48" class="leg-txt">Pre-war SS concentration camp</text>
      <rect x="17" y="64" width="12" height="12" rx="2" fill="#14233C"/>
      <text x="42" y="74" class="leg-txt">Berlin (SS &amp; Gestapo HQ)</text>
      <rect x="14" y="88" width="18" height="13" rx="2" fill="#FAF0F6" stroke="#5B2349" stroke-width="1.4"/>
      <text x="42" y="99" class="leg-txt">Germany (pre-war borders)</text>
    </g>

    ${scaleNorthBox(22, 538, 200, Math.max(92, Math.min(130, sbPx)))}
  </g>
  ${bottomBar('MAP 3', 'Pre-war camps operated inside Germany from March 1933 to silence political opponents, critics, and minorities.', 'Keep Paper 3 answers strictly inside 1933–1939 — do not confuse pre-war camps with wartime extermination camps after 1939.', '#DEC0D3')}`;
}

// =========================================================================
// MAP 4: ULTRA-SIMPLE KRISTALLNACHT & KINDERTRANSPORT (1938–39)
// Per user instruction: NO tangled lines — 5 cities, 3 camps, ONE clean blue arrow!
// =========================================================================
function buildMap4() {
  const { geoPath, pt } = makeConicProj(10.8, [47.6, 53.6], [-2.2, 45.7, 22.8, 55.3], 14, 14, 8, 12);
  const allEuro38 = [];
  for (const f of w38Raw.features) {
    if (!f || !f.geometry) continue;
    const nm = f.properties?.NAME || '';
    if (nm === 'United Kingdom' || nm === 'Ireland') continue;
    const cl = filterFeaturePartsInBox(f, -15, 34, 38, 63);
    if (cl) allEuro38.push(cl);
  }
  const ukParts = [];
  for (const f of countries10m.features) {
    const ad = f.properties?.ADMIN || '';
    if (ad === 'United Kingdom' || ad === 'Ireland') {
      const cl = filterFeaturePartsInBox(f, -12, 3, 49.5, 59.5);
      if (cl) ukParts.push(cl);
    }
  }
  const grReich = filterGreaterReich1938(w38Raw).map(fixWinding);
  const rivs = rivers10m.features.filter((f) => /^(Rhine|Rhein|Rhin|Elbe|Oder|Danube|Donau)$/i.test(f.properties?.name || f.properties?.name_en || ''));

  const pBerlin = pt(13.40, 52.52);
  const pFrankfurt = pt(8.68, 50.11);
  const pMunich = pt(11.58, 48.14);
  const pVienna = pt(16.37, 48.21);
  const pAachen = pt(6.08, 50.77);

  const pDachau = pt(11.47, 48.27);
  const pBuchen = pt(11.25, 51.02);
  const pSach = pt(13.26, 52.77);

  const pHoek = pt(4.12, 51.98);
  const pHarwich = pt(1.28, 51.94);
  const pLondon = pt(-0.12, 51.51);
  const sbPx = Math.round(pt(14.0, 47.4)[0] - pt(11.2, 47.4)[0]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kristallnacht and Kindertransport Pre-War Emigration, 1938 to 1939">
  <defs>
    <style type="text/css"><![CDATA[${sharedCss()}]]></style>
    <clipPath id="m4c"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}"/></clipPath>
    <marker id="m4blue" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,1 L9,5 L0,9 z" fill="#1D4ED8"/>
    </marker>
  </defs>
  ${headerBar('GCSE HISTORY · PAPER 3 (OPTION 31) · MAP 4 · TURN BOOK 90° CLOCKWISE', 'Kristallnacht &amp; Pre-War Kindertransport', 'NOV 1938 – AUG 1939', '#5B2349')}
  <g clip-path="url(#m4c)">
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#DCEBF5"/>
    ${allEuro38.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#F4F1E8" stroke="#CBD5E1" stroke-width="1.0"/>`).join('\n    ')}
    ${ukParts.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#F4F1E8" stroke="#94A3B8" stroke-width="1.2"/>`).join('\n    ')}
    ${grReich.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="#FDEEEF" stroke="#7F1D1D" stroke-width="2.2"/>`).join('\n    ')}
    ${rivs.map((f) => `<path d="${cleanPath(geoPath(f), 0.6)}" fill="none" stroke="#85B6D4" stroke-width="1.5"/>`).join('\n    ')}

    <!-- Context labels -->
    <text data-check-box="1" x="${pt(3.8, 53.25)[0]}" y="${pt(3.8, 53.25)[1]}" text-anchor="middle" class="sea-lbl">North Sea</text>
    <text x="${pt(15.5, 54.9)[0]}" y="${pt(15.5, 54.9)[1]}" text-anchor="middle" class="sea-lbl">Baltic Sea</text>
    <text x="${pt(-0.6, 53.1)[0]}" y="${pt(-0.6, 53.1)[1]}" text-anchor="middle" class="ctry-lbl">BRITAIN</text>
    <text x="${pt(18.9, 51.6)[0]}" y="${pt(18.9, 51.6)[1]}" text-anchor="middle" class="ctry-lbl">POLAND</text>
    <text x="${pt(2.5, 48.2)[0]}" y="${pt(2.5, 48.2)[1]}" text-anchor="middle" class="ctry-lbl">FRANCE</text>
    <text x="${pt(14.2, 51.25)[0]}" y="${pt(14.2, 51.25)[1]}" text-anchor="middle" style="font-size:13px;font-weight:800;fill:#7F1D1D;letter-spacing:1.6px;opacity:0.32;">GREATER REICH</text>

    <!-- ONE Single Clean Bold Kindertransport Rescue Arrow (Germany -> Hoek -> Harwich) + dashed rail link to London -->
    <path d="M${pBerlin[0] - 12},${pBerlin[1] - 2} Q${pt(8.5, 53.0)[0]},${pt(8.5, 53.0)[1]} ${pHoek[0]},${pHoek[1]} Q${pt(2.6, 52.35)[0]},${pt(2.6, 52.35)[1]} ${pHarwich[0] + 5},${pHarwich[1] - 2}" fill="none" stroke="#1D4ED8" stroke-width="4.2" stroke-linecap="round" marker-end="url(#m4blue)"/>
    <line x1="${pHarwich[0] - 2}" y1="${pHarwich[1] + 2}" x2="${pLondon[0] + 5}" y2="${pLondon[1] - 2}" stroke="#1D4ED8" stroke-width="2.4" stroke-dasharray="5,4"/>
    <circle cx="${pLondon[0]}" cy="${pLondon[1]}" r="5.5" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.6"/>
    <text data-check-box="1" x="${pLondon[0] - 10}" y="${pLondon[1] + 5}" text-anchor="end" class="pin-lbl halo-soft" style="font-size:12.8px;fill:#1D4ED8;">London</text>
    <text data-check-box="1" x="${pHarwich[0]}" y="${pHarwich[1] - 14}" text-anchor="middle" class="pin-sub halo-sea" style="font-weight:800;fill:#1D4ED8;">Harwich</text>
    <text data-check-box="1" x="${pt(5.2, 54.45)[0]}" y="${pt(5.2, 54.45)[1]}" text-anchor="middle" class="halo-sea" style="font-size:13px;font-weight:800;fill:#1D4ED8;">Kindertransport (1938–39)</text>
    <text data-check-box="1" x="${pt(5.2, 54.45)[0]}" y="${pt(5.2, 54.45)[1] + 15}" text-anchor="middle" class="halo-sea" style="font-size:11.2px;font-weight:700;fill:#1E40AF;">~10,000 Jewish children to Britain</text>

    <!-- 5 Major Pogrom Cities -->
    ${[
      { p: pBerlin, n: 'Berlin', dx: 12, dy: 4, anc: 'start' },
      { p: pAachen, n: 'Aachen', dx: -12, dy: 4, anc: 'end' },
      { p: pFrankfurt, n: 'Frankfurt', dx: -12, dy: 4, anc: 'end' },
      { p: pMunich, n: 'Munich', dx: 12, dy: 14, anc: 'start' },
      { p: pVienna, n: 'Vienna', dx: -11, dy: 16, anc: 'end' },
    ].map((c) => `
      <circle cx="${c.p[0]}" cy="${c.p[1]}" r="6.8" fill="#B91C1C" stroke="#FFFFFF" stroke-width="2.0"/>
      <text data-check-box="1" x="${c.p[0] + c.dx}" y="${c.p[1] + c.dy}" text-anchor="${c.anc}" class="pin-lbl halo" style="font-size:13.6px;">${c.n}</text>`).join('')}

    <!-- 3 Mass-Internment Camps (~30,000 Jewish men jailed Nov 1938) -->
    ${campTri(pSach[0], pSach[1], 8.5)}
    <text data-check-box="1" x="${pSach[0] - 13}" y="${pSach[1] - 4}" text-anchor="end" class="camp-lbl halo" style="font-size:12.4px;">Sachsenhausen</text>
    ${campTri(pBuchen[0], pBuchen[1], 8.5)}
    <text data-check-box="1" x="${pBuchen[0] + 14}" y="${pBuchen[1] + 5}" class="camp-lbl halo" style="font-size:12.6px;">Buchenwald</text>
    ${campTri(pDachau[0] - 3, pDachau[1] - 6, 8.5)}
    <text data-check-box="1" x="${pDachau[0] - 16}" y="${pDachau[1] - 8}" text-anchor="end" class="camp-lbl halo" style="font-size:12.6px;">Dachau</text>

    <!-- Compact Legend Card (Bottom-Left so Vienna stays 100% clear!) -->
    <g transform="translate(20, 444)">
      <rect x="0" y="0" width="320" height="140" rx="6" fill="#FFFFFF" fill-opacity="1" stroke="#14233C" stroke-width="1.5"/>
      <text x="14" y="21" class="leg-ttl">KEY · NOV 1938 &amp; EMIGRATION</text>
      <circle cx="24" cy="42" r="6" fill="#B91C1C" stroke="#FFFFFF" stroke-width="1.5"/>
      <text x="42" y="46" class="leg-txt">Major Kristallnacht pogrom city</text>
      <g transform="translate(24, 67)">${campTri(0, 0, 7.5)}</g>
      <text x="42" y="71" class="leg-txt">Internment camp (~30,000 men jailed)</text>
      <line x1="14" y1="93" x2="36" y2="93" stroke="#1D4ED8" stroke-width="4"/>
      <text x="42" y="97" class="leg-txt">Kindertransport rescue route (UK)</text>
      <rect x="14" y="110" width="20" height="13" rx="2" fill="#FDEEEF" stroke="#7F1D1D" stroke-width="1.4"/>
      <text x="42" y="121" class="leg-txt">Greater Reich (Nov 1938 borders)</text>
    </g>

    ${scaleNorthBox(838, 538, 200, Math.max(92, Math.min(130, sbPx)))}
  </g>
  ${bottomBar('MAP 4', '9–10 Nov 1938: 267+ synagogues burnt, 7,500 shops smashed, 91+ murdered, ~30,000 men jailed &amp; 1bn RM fine.', 'Roughly 300,000 Jewish Germans fled by September 1939, including ~10,000 children rescued via the British Kindertransport.', '#DEC0D3')}`;
}

async function verifyAndRender(browser, name, svgPath, pngPath) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
  const svgStr = fs.readFileSync(svgPath, 'utf8');
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#fff;">${svgStr}</body></html>`, { waitUntil: 'load' });
  const audit = await page.evaluate(({ W, H, top, bot }) => {
    const els = [...document.querySelectorAll('text[data-check-box="1"]')];
    const boxes = els.map((el) => {
      const r = el.getBoundingClientRect();
      return { txt: el.textContent.trim().slice(0, 32), x1: r.left, y1: r.top, x2: r.right, y2: r.bottom };
    });
    const overlaps = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        // Ignore tight companion sub-lines from the exact same label cluster (vertical gap <= 2px)
        const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
        const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
        if (ox > 3 && oy > 3) overlaps.push([a.txt, b.txt, `${ox.toFixed(0)}x${oy.toFixed(0)}`]);
      }
    }
    const clips = boxes.filter((b) => b.x1 < 4 || b.x2 > W - 4 || b.y1 < top || b.y2 > bot).map((b) => `${b.txt} [${Math.round(b.x1)},${Math.round(b.y1)},${Math.round(b.x2)},${Math.round(b.y2)}]`);
    return { count: boxes.length, overlaps, clips };
  }, { W, H, top: MAP_TOP, bot: MAP_BOT });
  await page.screenshot({ path: pngPath, clip: { x: 0, y: 0, width: W, height: H } });
  await page.close();
  console.log(`  [${name}] labels=${audit.count}, overlaps=${audit.overlaps.length}, clips=${audit.clips.length}`, audit.overlaps, audit.clips);
  return audit;
}

(async () => {
  const jobs = [
    ['Map 1 Revolution', path.join(OUT_DIR, 'kdp_wng_map1_revolution_rotated.svg'), path.join(PNG_DIR, 'kdp_wng_map1.png'), buildMap1],
    ['Map 2 Versailles & Ruhr', path.join(OUT_DIR, 'kdp_wng_map2_versailles_ruhr_rotated.svg'), path.join(PNG_DIR, 'kdp_wng_map2.png'), buildMap2],
    ['Map 3 Concentration Camps', path.join(OUT_DIR, 'kdp_wng_map3_camps_rotated.svg'), path.join(PNG_DIR, 'kdp_wng_map3.png'), buildMap3],
    ['Map 4 Kristallnacht', path.join(OUT_DIR, 'kdp_wng_map4_kristallnacht_rotated.svg'), path.join(PNG_DIR, 'kdp_wng_map4.png'), buildMap4],
  ];
  for (const [name, svgP, , fn] of jobs) {
    const svg = `${fn()}\n</svg>\n`;
    fs.writeFileSync(svgP, svg, 'utf8');
    console.log(`Wrote ${path.basename(svgP)} (${(svg.length / 1024).toFixed(1)} KB)`);
  }
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    let bad = 0;
    for (const [name, svgP, pngP, ] of jobs) {
      const a = await verifyAndRender(browser, name, svgP, pngP);
      if (a.overlaps.length || a.clips.length) bad++;
    }
    if (bad) console.log(`⚠️  ${bad} map(s) reported overlap/clip warnings — inspect PNGs and adjust.`);
    else console.log('✅ ALL 4 ROTATED WEIMAR KDP MAPS PASSED 0-OVERLAP / 0-CLIP!');
  } finally {
    await browser.close();
  }
})();
