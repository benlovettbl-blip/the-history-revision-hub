/**
 * Deterministic 1080x740 d3-geo GIS Historical Atlas Compiler
 * Paper 3 (Option 33): The USA, 1954–75: Conflict at Home and Abroad
 * KT1.4 Source E (usa_lesson_1_4_e): Black Voter Registration Across the 11 Former Confederate States (1956–58)
 *
 * Compiles 100% True d3-geo Natural Earth / US Census 20m vectors into:
 *   - public/images/usa/maps/usa_map_l4_deep_south_voter_registration_1958.svg
 *   - temp_backups/gis_renders/usa_map_l4_voter_reg_1958.png (2x Retina visual gate)
 * Grounded strictly in verified 1956–58 Southern Regional Council (Margaret Price, 1957/1959)
 * and 1959 U.S. Commission on Civil Rights Report survey figures.
 */
const fs = require('fs');
const path = require('path');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const {
  ROOT,
  GIS_CACHE,
  rewindForD3,
  cleanPath,
  findXAtTopEdge,
  findYAtLeftEdge,
  verifyAndScreenshotSvg,
} = h;

const W = 1080;
const H = 740;
const HDR_H = 64;
const MAP_TOP = 64;
const MAP_BOT = 676;
const MAP_H = MAP_BOT - MAP_TOP;

const OUT_SVG_DIR = path.join(ROOT, 'public/images/usa/maps');
const RENDERS_DIR = path.join(ROOT, 'temp_backups/gis_renders');
fs.mkdirSync(OUT_SVG_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const usTopo = JSON.parse(fs.readFileSync(path.join(GIS_CACHE, 'us_states_10m_topo.json'), 'utf8'));
const usStatesRaw = rewindForD3(topojson.feature(usTopo, usTopo.objects.states));
const usNationRaw = rewindForD3(topojson.feature(usTopo, usTopo.objects.nation));
const worldTopo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8'));
const countries50m = rewindForD3(topojson.feature(worldTopo, worldTopo.objects.countries));

const EXCLUDED_NON_CONTIGUOUS = new Set(['Alaska', 'Hawaii', 'Puerto Rico']);

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function roundPt(p) {
  return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
}

function fixFeatureWinding(feat) {
  if (!feat || !feat.geometry) return feat;
  const geom = JSON.parse(JSON.stringify(feat.geometry));
  if (geom.type === 'Polygon') {
    const f = { type: 'Feature', properties: {}, geometry: geom };
    if (d3Geo.geoArea(f) > Math.PI * 2) {
      geom.coordinates = geom.coordinates.map((r) => r.slice().reverse());
    }
  } else if (geom.type === 'MultiPolygon') {
    geom.coordinates = geom.coordinates.map((poly) => {
      const pf = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: poly } };
      if (d3Geo.geoArea(pf) > Math.PI * 2) {
        return poly.map((r) => r.slice().reverse());
      }
      return poly;
    });
  }
  return { ...feat, geometry: geom };
}

function extractNeighbourLandInBox(minLon = -130, maxLon = -60, minLat = 16, maxLat = 50) {
  const out = [];
  for (const f of countries50m.features) {
    if (!f || !f.geometry) continue;
    const admin = f.properties?.name || f.properties?.ADMIN || f.properties?.NAME || '';
    if (admin === 'United States of America') continue;
    const g = f.geometry;
    if (g.type === 'Polygon') {
      const [[bMinLon, bMinLat], [bMaxLon, bMaxLat]] = d3Geo.geoBounds(f);
      if (bMaxLon >= minLon && bMinLon <= maxLon && bMaxLat >= minLat && bMinLat <= maxLat) {
        out.push(fixFeatureWinding(f));
      }
    } else if (g.type === 'MultiPolygon') {
      const kept = g.coordinates.filter((polyCoords) => {
        const polyFeat = { type: 'Polygon', coordinates: polyCoords };
        const [[bMinLon, bMinLat], [bMaxLon, bMaxLat]] = d3Geo.geoBounds(polyFeat);
        return bMaxLon >= minLon && bMinLon <= maxLon && bMaxLat >= minLat && bMinLat <= maxLat;
      });
      if (kept.length > 0) {
        out.push(
          fixFeatureWinding({
            type: 'Feature',
            properties: f.properties || {},
            geometry:
              kept.length === 1
                ? { type: 'Polygon', coordinates: kept[0] }
                : { type: 'MultiPolygon', coordinates: kept },
          })
        );
      }
    }
  }
  return out;
}

function extractUsMainlandBase10m() {
  const feat = usNationRaw?.features?.[0] || usNationRaw;
  if (!feat || !feat.geometry) return null;
  if (feat.geometry.type === 'MultiPolygon') {
    const kept = feat.geometry.coordinates.filter((polyCoords) => {
      const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: polyCoords });
      return lon > -126 && lon < -65 && lat > 24 && lat < 50;
    });
    return fixFeatureWinding({
      type: 'Feature',
      properties: { NAME: 'USA' },
      geometry: { type: 'MultiPolygon', coordinates: kept },
    });
  }
  return fixFeatureWinding(feat);
}

function makeBoxFeature(lonMin, latMin, lonMax, latMax) {
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMin]);
  for (let i = 0; i <= 24; i++) pts.push([lonMax, latMin + ((latMax - latMin) * i) / 24]);
  for (let i = 24; i >= 0; i--) pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMax]);
  for (let i = 24; i >= 0; i--) pts.push([lonMin, latMin + ((latMax - latMin) * i) / 24]);
  return { type: 'MultiPoint', coordinates: pts };
}

function makeUsConicProjection(rotateLon, parallels, fitBox, extentBox) {
  const rawProj = d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([rotateLon, 0])
    .fitExtent(extentBox, makeBoxFeature(...fitBox));

  const clippedProj = d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([rotateLon, 0])
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([
      [-28, MAP_TOP - 28],
      [W + 28, MAP_BOT + 28],
    ]);

  const geoPath = d3Geo.geoPath(clippedProj);
  const pt = (lon, lat) => roundPt(rawProj([lon, lat]));
  return { rawProj, clippedProj, geoPath, pt };
}

function renderScaleCard(x, y, rawProj, refLon, refLat, km = 400) {
  const dLon = km / (111.32 * Math.cos((refLat * Math.PI) / 180));
  const [x0, y0] = rawProj([refLon, refLat]);
  const [x1, y1] = rawProj([refLon + dLon, refLat]);
  const barPx = Math.round(Math.hypot(x1 - x0, y1 - y0));
  const halfPx = Math.round(barPx / 2);
  const cardW = barPx + 52;
  return `    <g class="scale-card" data-check-box="1" filter="url(#card-shadow)">
      <rect x="${x}" y="${y}" width="${cardW}" height="34" rx="5" fill="#ffffff" fill-opacity="0.95" stroke="#94a3b8" stroke-width="1.05" />
      <g transform="translate(${x + 15}, ${y + 18})">
        <polygon points="0,-9 4.2,4.5 0,1.8" fill="#0f172a" />
        <polygon points="0,-9 -4.2,4.5 0,1.8" fill="#94a3b8" stroke="#0f172a" stroke-width="0.5" />
        <text x="0" y="12" text-anchor="middle" class="scale-txt" font-size="7.2">N</text>
      </g>
      <line x1="${x + 27}" y1="${y + 6}" x2="${x + 27}" y2="${y + 28}" stroke="#cbd5e1" stroke-width="0.9" />
      <rect x="${x + 35}" y="${y + 20}" width="${halfPx}" height="4.5" fill="#0f172a" stroke="#0f172a" stroke-width="0.7" />
      <rect x="${x + 35 + halfPx}" y="${y + 20}" width="${barPx - halfPx}" height="4.5" fill="#ffffff" stroke="#0f172a" stroke-width="0.7" />
      <text x="${x + 35}" y="${y + 15}" text-anchor="middle" class="scale-txt">0</text>
      <text x="${x + 35 + halfPx}" y="${y + 15}" text-anchor="middle" class="scale-txt">${Math.round(km / 2)}</text>
      <text x="${x + 35 + barPx}" y="${y + 15}" text-anchor="middle" class="scale-txt">${km} km</text>
    </g>`;
}

const CIRCLED = ['', '①', '②', '③', '④'];

function renderPinCallout(ptFn, { num, from, to, anchor = 'start', color = '#9f1239', titleCls = 'pin-title-red', line1, line2 }) {
  const [fx, fy] = ptFn(from[0], from[1]);
  const [tx, ty] = ptFn(to[0], to[1]);
  const dx = tx - fx;
  const dy = ty - fy;
  const dist = Math.hypot(dx, dy) || 1;
  const sx = +(fx + (dx / dist) * 8.5).toFixed(1);
  const sy = +(fy + (dy / dist) * 8.5).toFixed(1);
  const endX = anchor === 'start' ? tx - 4 : anchor === 'end' ? tx + 4 : tx;
  const endY = anchor === 'middle' ? (ty < fy ? ty + 14 : ty - 10) : ty - 2;
  const parts = [];
  if (dist > 14) {
    parts.push(`      <line x1="${sx}" y1="${sy}" x2="${endX}" y2="${endY}" stroke="${color}" stroke-width="1.35" stroke-dasharray="3.2,2.2" />`);
  }
  parts.push(`      <g class="pin-badge" data-check-box="1">
        <circle cx="${fx}" cy="${fy}" r="9.2" fill="${color}" fill-opacity="0.18" />
        <circle cx="${fx}" cy="${fy}" r="7.4" fill="${color}" stroke="#ffffff" stroke-width="1.6" />
        <text x="${fx}" y="${(fy + 3.2).toFixed(1)}" text-anchor="middle" class="pin-num">${num}</text>
      </g>`);
  parts.push(
    `      <text data-check-box="1" x="${tx}" y="${ty}" text-anchor="${anchor}" class="${titleCls}"><tspan x="${tx}" dy="0">${esc(CIRCLED[num] + ' ' + line1)}</tspan><tspan x="${tx}" dy="10.4" class="pin-sub">${esc(line2)}</tspan></text>`
  );
  return parts.join('\n');
}

// Verified 1956–58 Southern Regional Council / 1959 U.S. Commission on Civil Rights state tiers
const TIER_EXTREME = new Set(['Mississippi', 'Alabama']); // ~4-5% MS (~20,000), ~10-14% AL (~53,366)
const TIER_SEVERE = new Set(['South Carolina', 'Georgia', 'Louisiana', 'Virginia']); // ~15-31% & 1958 purges/blank paper
const TIER_MODERATE_URBAN = new Set(['Texas', 'Florida', 'North Carolina', 'Tennessee', 'Arkansas']); // Urban pockets, rural barriers

const STATE_STATS = [
  { name: 'TX', lon: -99.5, lat: 31.4, fig: '~214,000', sub: 'Highest total; poll tax', tier: 'tier3' },
  { name: 'AR', lon: -92.5, lat: 34.85, fig: '~69,677', sub: 'Poll-tax receipt', tier: 'tier3' },
  { name: 'LA', lon: -92.4, lat: 31.05, fig: '~161,410 (~31%)', sub: '1958 purge drops', tier: 'tier2' },
  { name: 'MS', lon: -89.45, lat: 32.3, fig: '~20,000 (4–5%)', sub: 'Lowest in South', tier: 'tier1' },
  { name: 'AL', lon: -86.95, lat: 33.55, fig: '~53,366 (10–14%)', sub: 'Severe purges', tier: 'tier1' },
  { name: 'TN', lon: -86.2, lat: 35.85, fig: '~90,000', sub: 'Urban vs rural gap', tier: 'tier3' },
  { name: 'GA', lon: -83.1, lat: 32.75, fig: '~163,389 (15–20%)', sub: '1958 Reg. Act curbs', tier: 'tier2' },
  { name: 'FL', lon: -81.4, lat: 28.45, fig: '~148,703', sub: 'Urban pockets', tier: 'tier3' },
  { name: 'NC', lon: -79.2, lat: 35.55, fig: '~135,000', sub: 'Eastern Belt curbs', tier: 'tier3' },
  { name: 'VA', lon: -79.35, lat: 37.0, fig: '~82,603', sub: 'Blank-paper test', tier: 'tier2' },
];

const BORDER_LABELS = [
  { abbr: 'NM', lon: -106.1, lat: 34.2 },
  { abbr: 'OK', lon: -97.6, lat: 35.55 },
  { abbr: 'KS', lon: -98.5, lat: 38.45 },
  { abbr: 'MO', lon: -92.5, lat: 38.4 },
  { abbr: 'IL', lon: -89.2, lat: 39.2 },
  { abbr: 'IN', lon: -86.2, lat: 39.3 },
  { abbr: 'KY', lon: -85.1, lat: 37.55 },
  { abbr: 'OH', lon: -82.8, lat: 39.5 },
  { abbr: 'WV', lon: -80.6, lat: 38.65 },
  { abbr: 'MD', lon: -76.8, lat: 39.3 },
];

async function buildMap() {
  const { rawProj, geoPath, pt } = makeUsConicProjection(
    90,
    [28.5, 38.0],
    [-110.2, 23.0, -72.0, 40.2],
    [
      [44, MAP_TOP + 16],
      [W - 22, MAP_BOT - 24],
    ]
  );

  const neighbours = extractNeighbourLandInBox(-120, -64, 18, 46);
  const usMainland10m = extractUsMainlandBase10m();
  const contiguousStates = usStatesRaw.features
    .filter((f) => f && f.geometry && !EXCLUDED_NON_CONTIGUOUS.has(f.properties?.name))
    .map(fixFeatureWinding);

  const extremeFeats = contiguousStates.filter((f) => TIER_EXTREME.has(f.properties?.name));
  const extremeClip = extremeFeats
    .map((f) => cleanPath(geoPath(f), 0.45))
    .filter(Boolean)
    .map((d) => `<path d="${d}" />`)
    .join('');

  const lakes = [];
  const rivers = [];

  const graticule = d3Geo.geoGraticule().step([5, 5]).extent([[-114, 22], [-70, 42]])();

  const p = [];
  p.push(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="usa-vr58-title usa-vr58-desc">
  <title id="usa-vr58-title">African American Voter Registration Across the 11 Former Confederate States (1956–58)</title>
  <desc id="usa-vr58-desc">Deterministic d3-geo GIS map of Southern Black voter registration based on Southern Regional Council and 1959 U.S. Commission on Civil Rights surveys (~25% regional Black registration vs ~60% white), showing Mississippi (~20,000; 4-5%) and Alabama (~53,366; 10-14%) at extreme disenfranchisement levels alongside Georgia, South Carolina, Louisiana, Virginia, Texas, Florida, North Carolina, Tennessee, and Arkansas.</desc>
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.0px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.6px; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 18.2px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.2px; font-weight: 800; fill: #e0f2fe; letter-spacing: 0.9px; }
      .take-badge-top { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.2px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .take-badge-bot { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.2px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; }
      .take-line1 { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 700; fill: #f8fafc; }
      .take-line2 { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.0px; font-weight: 500; fill: #cbd5e1; }
      .grat-lbl text { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.2px; font-weight: 700; fill: #475569; paint-order: stroke fill; stroke: rgba(255,255,255,0.95); stroke-width: 3px; stroke-linejoin: round; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 11.4px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 0.7px; paint-order: stroke fill; stroke: rgba(203,231,249,0.92); stroke-width: 2.5px; stroke-linejoin: round; }
      .lbl-ctx { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.4px; font-weight: 800; fill: #64748b; letter-spacing: 1.5px; paint-order: stroke fill; stroke: rgba(255,255,255,0.92); stroke-width: 2.8px; stroke-linejoin: round; }
      .lbl-ctx-sm { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.0px; font-weight: 800; fill: #64748b; letter-spacing: 0.9px; paint-order: stroke fill; stroke: rgba(255,255,255,0.92); stroke-width: 2.5px; stroke-linejoin: round; }
      .border-abbr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.2px; font-weight: 800; fill: #475569; paint-order: stroke fill; stroke: rgba(226,232,240,0.9); stroke-width: 2.2px; stroke-linejoin: round; }
      .st-tier1 { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.2px; font-weight: 900; fill: #881337; paint-order: stroke fill; stroke: rgba(255,255,255,0.92); stroke-width: 2.8px; stroke-linejoin: round; }
      .st-tier2 { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.0px; font-weight: 900; fill: #7c2d12; paint-order: stroke fill; stroke: rgba(255,255,255,0.92); stroke-width: 2.8px; stroke-linejoin: round; }
      .st-tier3 { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.0px; font-weight: 900; fill: #78350f; paint-order: stroke fill; stroke: rgba(255,255,255,0.92); stroke-width: 2.8px; stroke-linejoin: round; }
      .st-fig { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.0px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.94); stroke-width: 2.6px; stroke-linejoin: round; }
      .st-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 7.2px; font-weight: 600; fill: #334155; paint-order: stroke fill; stroke: rgba(255,255,255,0.94); stroke-width: 2.4px; stroke-linejoin: round; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.0px; font-weight: 900; fill: #ffffff; }
      .pin-title-red { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.8px; font-weight: 800; fill: #881337; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.2px; stroke-linejoin: round; }
      .pin-title-amber { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.8px; font-weight: 800; fill: #92400e; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.2px; stroke-linejoin: round; }
      .pin-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 7.6px; font-weight: 700; fill: #334155; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 2.6px; stroke-linejoin: round; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.3px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; }
      .leg-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.7px; font-weight: 700; fill: #0f172a; }
      .leg-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 7.5px; font-weight: 500; fill: #475569; }
      .scale-txt { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 8.0px; font-weight: 800; fill: #0f172a; }
    ]]></style>
    <clipPath id="map-viewport">
      <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" />
    </clipPath>
    <clipPath id="extreme-clip">
      ${extremeClip}
    </clipPath>
    <pattern id="extreme-hatch" width="7.5" height="7.5" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <rect width="7.5" height="7.5" fill="#fda4af" fill-opacity="0.45" />
      <line x1="0" y1="0" x2="0" y2="7.5" stroke="#9f1239" stroke-width="1.5" stroke-opacity="0.38" />
    </pattern>
    <filter id="card-shadow" x="-6%" y="-6%" width="114%" height="116%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.8" flood-color="#0f172a" flood-opacity="0.16" />
    </filter>
  </defs>

  <g clip-path="url(#map-viewport)">
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#cbe7f9" />
    <path d="${cleanPath(geoPath(graticule), 1.0)}" fill="none" stroke="#475569" stroke-opacity="0.15" stroke-width="0.8" stroke-dasharray="3,3" />`);

  for (const nf of neighbours) {
    const d = cleanPath(geoPath(nf), 0.55);
    if (d) p.push(`    <path d="${d}" fill="#ece7dc" stroke="#94a3b8" stroke-width="0.75" stroke-linejoin="round" />`);
  }
  if (usMainland10m) {
    const dBase = cleanPath(geoPath(usMainland10m), 0.6);
    if (dBase) p.push(`    <path d="${dBase}" fill="#e2e8f0" stroke="#64748b" stroke-width="0.9" stroke-linejoin="round" />`);
  }

  for (const sf of contiguousStates) {
    const nm = sf.properties?.name || '';
    const d = cleanPath(geoPath(sf), 0.45);
    if (!d) continue;
    let fill = '#e2e8f0';
    let stroke = '#94a3b8';
    let sw = '0.8';
    if (TIER_EXTREME.has(nm)) {
      fill = '#fda4af';
      stroke = '#9f1239';
      sw = '1.25';
    } else if (TIER_SEVERE.has(nm)) {
      fill = '#fdba74';
      stroke = '#9a3412';
      sw = '1.05';
    } else if (TIER_MODERATE_URBAN.has(nm)) {
      fill = '#fef08a';
      stroke = '#a16207';
      sw = '0.95';
    }
    p.push(`    <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`);
  }

  p.push(`    <g clip-path="url(#extreme-clip)">`);
  for (const df of extremeFeats) {
    const d = cleanPath(geoPath(df), 0.45);
    if (d) p.push(`      <path d="${d}" fill="url(#extreme-hatch)" stroke="none" />`);
  }
  p.push(`    </g>`);
  for (const df of extremeFeats) {
    const d = cleanPath(geoPath(df), 0.45);
    if (d) p.push(`    <path d="${d}" fill="none" stroke="#9f1239" stroke-width="1.35" stroke-linejoin="round" />`);
  }

  for (const rv of rivers) {
    const d = cleanPath(geoPath(rv), 0.55);
    if (d) p.push(`    <path d="${d}" fill="none" stroke="#0284c7" stroke-width="0.95" stroke-opacity="0.65" stroke-linecap="round" />`);
  }
  for (const lk of lakes) {
    const d = cleanPath(geoPath(lk), 0.45);
    if (d) p.push(`    <path d="${d}" fill="#cbe7f9" stroke="#38bdf8" stroke-width="0.65" stroke-linejoin="round" />`);
  }

  // Graticule border labels
  p.push(`    <g class="grat-lbl">`);
  for (const lon of [-105, -100, -95, -90, -85, -80, -75]) {
    const gx = findXAtTopEdge(rawProj, lon, MAP_TOP + 13, 25, 48);
    if (gx > 60 && gx < W - 40) {
      p.push(`      <text data-check-box="1" x="${gx}" y="${MAP_TOP + 14}" text-anchor="middle">${Math.abs(lon)}°W</text>`);
    }
  }
  for (const lat of [25, 30, 35]) {
    const gy = findYAtLeftEdge(rawProj, lat, 12, -118, -95);
    if (gy > MAP_TOP + 22 && gy < MAP_BOT - 200) {
      p.push(`      <text data-check-box="1" x="8" y="${(gy + 3).toFixed(1)}" text-anchor="start">${lat}°N</text>`);
    }
  }
  p.push(`    </g>`);

  // Oceans & neighbouring states/countries context
  for (const ctx of [
    { lon: -104.2, lat: 28.0, text: 'MEXICO', cls: 'lbl-ctx' },
    { lon: -80.4, lat: 22.8, text: 'CUBA', cls: 'lbl-ctx-sm' },
    { lon: -75.0, lat: 31.8, text: 'ATLANTIC OCEAN', cls: 'sea-lbl' },
    { lon: -91.2, lat: 25.4, text: 'Gulf of Mexico', cls: 'sea-lbl' },
  ]) {
    const [cx, cy] = pt(ctx.lon, ctx.lat);
    p.push(`    <text data-check-box="1" x="${cx}" y="${cy}" text-anchor="middle" class="${ctx.cls}">${esc(ctx.text)}</text>`);
  }

  for (const bl of BORDER_LABELS) {
    const [bx, by] = pt(bl.lon, bl.lat);
    p.push(`    <text data-check-box="1" x="${bx}" y="${by}" text-anchor="middle" class="border-abbr">${bl.abbr}</text>`);
  }

  // State voter registration data labels (interior)
  for (const st of STATE_STATS) {
    const [sx, sy] = pt(st.lon, st.lat);
    const cls = st.tier === 'tier1' ? 'st-tier1' : st.tier === 'tier2' ? 'st-tier2' : 'st-tier3';
    p.push(
      `    <text data-check-box="1" x="${sx}" y="${sy}" text-anchor="middle" class="${cls}"><tspan x="${sx}" dy="0">${st.name}</tspan><tspan x="${sx}" dy="10.2" class="st-fig">${esc(st.fig)}</tspan><tspan x="${sx}" dy="9.0" class="st-sub">${esc(st.sub)}</tspan></text>`
    );
  }

  // South Carolina leader callout out over coastal Atlantic so zero overlap with GA/NC
  const [scX, scY] = pt(-80.7, 33.7);
  const [scLblX, scLblY] = pt(-76.3, 34.4);
  p.push(`    <line x1="${scX}" y1="${scY}" x2="${scLblX - 4}" y2="${scLblY - 2}" stroke="#9a3412" stroke-width="1.2" stroke-dasharray="3,2" />`);
  p.push(`    <circle cx="${scX}" cy="${scY}" r="3.2" fill="#9a3412" stroke="#ffffff" stroke-width="1.1" />`);
  p.push(
    `    <text data-check-box="1" x="${scLblX}" y="${scLblY}" text-anchor="start" class="st-tier2"><tspan x="${scLblX}" dy="0">SC</tspan><tspan x="${scLblX}" dy="10.2" class="st-fig">~99,890 (15–20%)</tspan><tspan x="${scLblX}" dy="9.0" class="st-sub">Strict registration curbs</tspan></text>`
  );

  // Numbered structural-barrier callouts positioned cleanly around periphery
  p.push(
    renderPinCallout(pt, {
      num: 1,
      from: [-90.5, 33.8],
      to: [-91.2, 28.1],
      anchor: 'end',
      color: '#9f1239',
      titleCls: 'pin-title-red',
      line1: 'Rural Mississippi Delta',
      line2: '0 Black voters in Black-majority counties',
    })
  );
  p.push(
    renderPinCallout(pt, {
      num: 2,
      from: [-85.7, 32.35],
      to: [-85.7, 28.1],
      anchor: 'middle',
      color: '#9f1239',
      titleCls: 'pin-title-red',
      line1: 'Macon County / Tuskegee, AL',
      line2: 'Literacy tests & 1957 gerrymandering',
    })
  );
  p.push(
    renderPinCallout(pt, {
      num: 3,
      from: [-77.45, 37.55],
      to: [-75.6, 37.3],
      anchor: 'start',
      color: '#9a3412',
      titleCls: 'pin-title-amber',
      line1: '1958 Suppression Pushback',
      line2: 'VA blank-paper test & LA/GA purges',
    })
  );

  // Scale Bar bottom-right
  p.push(renderScaleCard(870, MAP_BOT - 44, rawProj, -79.5, 25.5, 400));

  // Key Legend Card bottom-left over Northern Mexico / Western Gulf
  const LEG_X = 16;
  const LEG_Y = 492;
  const LEG_W = 342;
  const LEG_H = 172;
  p.push(`    <g class="legend-card" data-check-box="1" filter="url(#card-shadow)">
      <rect x="${LEG_X}" y="${LEG_Y}" width="${LEG_W}" height="${LEG_H}" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" />
      <text x="${LEG_X + 12}" y="${LEG_Y + 18}" class="leg-hdr">KEY • BLACK VOTER REGISTRATION (1956–58 SRC SURVEYS)</text>
      <line x1="${LEG_X + 12}" y1="${LEG_Y + 25}" x2="${LEG_X + LEG_W - 12}" y2="${LEG_Y + 25}" stroke="#e2e8f0" stroke-width="1" />

      <rect x="${LEG_X + 12}" y="${LEG_Y + 33}" width="16" height="12" rx="2" fill="url(#extreme-hatch)" stroke="#9f1239" stroke-width="1.15" />
      <text x="${LEG_X + 36}" y="${LEG_Y + 42}" class="leg-title">Extreme Disenfranchisement (&lt;15%)</text>
      <text x="${LEG_X + 36}" y="${LEG_Y + 53}" class="leg-sub">MS (~4–5%) &amp; AL (~10–14%): literacy tests, violence &amp; purges</text>

      <rect x="${LEG_X + 12}" y="${LEG_Y + 63}" width="16" height="12" rx="2" fill="#fdba74" stroke="#9a3412" stroke-width="1.1" />
      <text x="${LEG_X + 36}" y="${LEG_Y + 72}" class="leg-title">Severe Restriction &amp; 1958 Purges (~15–31%)</text>
      <text x="${LEG_X + 36}" y="${LEG_Y + 83}" class="leg-sub">SC, GA, LA &amp; VA: Citizens’ Council purges &amp; poll taxes</text>

      <rect x="${LEG_X + 12}" y="${LEG_Y + 93}" width="16" height="12" rx="2" fill="#fef08a" stroke="#a16207" stroke-width="1.05" />
      <text x="${LEG_X + 36}" y="${LEG_Y + 102}" class="leg-title">Urban Pockets / Persistent Rural Exclusion</text>
      <text x="${LEG_X + 36}" y="${LEG_Y + 113}" class="leg-sub">TX, FL, NC, TN &amp; AR: higher totals, rural Black Belt barred</text>

      <rect x="${LEG_X + 12}" y="${LEG_Y + 124}" width="16" height="12" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1" />
      <text x="${LEG_X + 36}" y="${LEG_Y + 133}" class="leg-title">11-State Regional Avg: ~25% Black vs ~60% White</text>
      <text x="${LEG_X + 36}" y="${LEG_Y + 144}" class="leg-sub">~1.24M (1956) → ~1.27M (1958) of ~5M Black voting-age citizens</text>
    </g>
  </g>`);

  // Top & Bottom Chrome
  p.push(`
  <rect x="0" y="0" width="${W}" height="${HDR_H}" fill="#0f172a" />
  <line x1="0" y1="${HDR_H}" x2="${W}" y2="${HDR_H}" stroke="#f59e0b" stroke-width="2.5" />
  <text data-check-box="1" x="20" y="22" class="hdr-eyebrow">EDEXCEL GCSE HISTORY · PAPER 3 (OPTION 33) · KT1.4: OPPOSITION &amp; VOTER SUPPRESSION</text>
  <text data-check-box="1" x="20" y="47" class="hdr-title">African American Voter Registration Across the 11 Former Confederate States</text>
  <rect x="${W - 154}" y="17" width="136" height="30" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.1" />
  <text data-check-box="1" x="${W - 86}" y="36" text-anchor="middle" class="hdr-pill">1956 – 1958 DATA</text>

  <rect x="0" y="${MAP_BOT}" width="${W}" height="${H - MAP_BOT}" fill="#0f172a" />
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2.5" />
  <rect x="18" y="${MAP_BOT + 15}" width="140" height="34" rx="5" fill="#f59e0b" />
  <text data-check-box="1" x="88" y="${MAP_BOT + 29}" text-anchor="middle" class="take-badge-top">EDEXCEL PAPER 3</text>
  <text data-check-box="1" x="88" y="${MAP_BOT + 42}" text-anchor="middle" class="take-badge-bot">EXAM TAKEAWAY</text>
  <text data-check-box="1" x="172" y="${MAP_BOT + 26}" class="take-line1">Southern Regional Council &amp; 1959 U.S. Commission on Civil Rights surveys show Black voter registration stalled at ~25% (vs ~60% white),</text>
  <text data-check-box="1" x="172" y="${MAP_BOT + 46}" class="take-line2">exposing how Deep South literacy tests, poll taxes, and 1958 purges nullified the Civil Rights Act of 1957 in Mississippi (~4–5%) and Alabama.</text>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" fill="none" stroke="#0f172a" stroke-width="1.5" />
</svg>\n`);

  const svgPath = path.join(OUT_SVG_DIR, 'usa_map_l4_deep_south_voter_registration_1958.svg');
  const pngPath = path.join(RENDERS_DIR, 'usa_map_l4_voter_reg_1958.png');
  fs.writeFileSync(svgPath, p.join('\n'), 'utf8');
  await verifyAndScreenshotSvg(svgPath, pngPath, W);
  console.log('✅ Built & verified:', svgPath);
  console.log('✅ Rendered PNG:', pngPath);
}

buildMap().catch((err) => {
  console.error('❌ Map build failed:', err.message);
  process.exit(1);
});
