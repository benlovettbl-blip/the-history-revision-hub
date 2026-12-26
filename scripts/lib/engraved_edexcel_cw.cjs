/**
 * scripts/lib/engraved_edexcel_cw.cjs
 * 6 Engraved Print-First KDP Plates for Superpower Relations & the Cold War (1941–91):
 *   - cw_1945  (2500x1720, 90° ROTATED Hero Plate 250×172mm, min >= 28px = 7.94pt)
 *   - cw_1955  (1820x1120, upright 182mm, min >= 25px = 7.09pt)
 *   - cw_1961  (1820x1120, upright 182mm, min >= 25px = 7.09pt)
 *   - cw_1962  (1820x1120, upright 182mm, min >= 25px = 7.09pt)
 *   - cw_1979  (1820x1120, upright 182mm, min >= 25px = 7.09pt)
 *   - cw_1989  (2500x1720, 90° ROTATED Hero Plate 250×172mm, min >= 28px = 7.94pt)
 */

const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const gis = require('../gis_atlas_helper.cjs');
const kit = require('./engraved_edexcel_kit.cjs');

const { ROOT, d3Geo, cleanPath, engravedDefs, doubleNeatline, doubleNeatlineRect, titleCartouche, scaleBar, pinBadge, mapLabel, cityDot, keyStrip, compassEngraved, safeReliefBase64, stripTextAndChrome, geoKmToPx, ospreyArrow, replaceGroupById } = kit;
const { loadWorld50mWith1991Crimea, rewindForD3 } = gis;

const IGB_COORDS = [[10.89, 53.97], [10.76, 53.78], [10.86, 53.50], [10.69, 53.37], [11.20, 53.12], [11.56, 53.03], [11.20, 52.87], [10.95, 52.60], [11.06, 52.23], [10.62, 51.80], [10.12, 51.35], [10.22, 51.00], [9.90, 50.85], [10.02, 50.52], [10.50, 50.25], [11.30, 50.45], [11.88, 50.42], [12.10, 50.32]];
const GDR_POLY_GEO = rewindForD3({ type: 'Polygon', coordinates: [[...IGB_COORDS, [12.35, 50.05], [16.5, 50.05], [16.5, 55.6], [10.75, 55.6], [10.89, 53.97]]] });

// -------------------------------------------------------------------------
// Helper: clean monochrome swap for extracted verified Germany/Berlin vector SVG
// -------------------------------------------------------------------------
function cwInnerToMono(rawFragment, { is1961 = false } = {}) {
  let s = rawFragment;
  // Strip orphaned web-SVG dots, graticules, outer neatline, old headers/footers & dark inset bars
  s = s.replace(/<circle[^>]*\/>/gi, '');
  s = s.replace(/<path[^>]*stroke-opacity="0\.1[5-9]"[^>]*\/>/gi, '');
  s = s.replace(/<rect[^>]*x="0\.75"[^>]*\/>/gi, '');
  s = s.replace(/<rect[^>]*x="0"[^>]*y="0"[^>]*height="58"[^>]*\/>/gi, '');
  s = s.replace(/<line[^>]*x1="0"[^>]*y1="58"[^>]*\/>/gi, '');
  s = s.replace(/<rect[^>]*x="0"[^>]*y="666"[^>]*height="74"[^>]*\/>/gi, '');
  s = s.replace(/<line[^>]*x1="0"[^>]*y1="666"[^>]*\/>/gi, '');
  s = s.replace(/<rect[^>]*fill="#(?:0f172a|1e293b)"[^>]*\/>/gi, '');
  // Strip old bottom-legend <g transform="translate(..., 686)"> blocks from source SVGs
  s = s.replace(/<g\s+transform="translate\(\d+,\s*686\)"[^>]*>[\s\S]*?<\/g>/gi, '');
  if (!is1961) {
    // Strip orphaned inset scalebar lines on cw_1945 (keep inset outer frames & zoom-box lines)
    s = s.replace(/<line\s+x1="(?:977|1050)"[^>]*\/>/gi, '');
  } else {
    // Strip 6 orphaned landmark leaders, 3 airfield diamonds, and bottom-right orphaned scalebar on cw_1961
    s = s.replace(/<line\s+x1="(?:522\.1|509\.6|507\.9|521\.6|478\.4|214\.5)"[^>]*\/>/gi, '');
    s = s.replace(/<rect[^>]*transform="rotate\(45[^>]*\/>/gi, '');
    s = s.replace(/<rect[^>]*x="978"[^>]*y="632"[^>]*\/>/gi, '');
    s = s.replace(/<line\s+x1="(?:986|1056)"[^>]*\/>/gi, '');
  }

  // Exact 4-zone / 4-sector monochrome hierarchy (matches verified source-SVG legends!)
  s = s
    .replace(/fill="#cbe7f9"/gi, 'fill="url(#cw_sea)"')
    .replace(/fill="#(?:bfdbfe|bae6fd)"/gi, 'fill="#dde2e8"')
    .replace(/fill="#(?:dbeafe|93c5fd)"/gi, 'fill="url(#cw_dotsLight)"')
    .replace(/fill="#(?:e0e7ff|c7d2fe)"/gi, 'fill="url(#cw_hatchNeg45)"')
    .replace(/fill="#(?:fecdd3|fda4af|fee2e2|ffe4e6|fecaca|fca5a5)"/gi, 'fill="url(#cw_hatch45)"')
    .replace(/fill="#fed7aa"/gi, is1961 ? 'fill="#f4f5f7"' : 'fill="#f6f7f9"')
    .replace(/fill="#(?:ece7dc|fef3c7|f1f5f9|f8fafc|e2e8f0)"/gi, 'fill="#f7f8fa"')
    .replace(/fill="#fef08a"/gi, 'fill="#cfd5de"')
    .replace(/stroke="#(?:bfdbfe|bae6fd)"/gi, 'stroke="#dde2e8"')
    .replace(/stroke="#(?:dbeafe|93c5fd)"/gi, 'stroke="#cbd5e1"')
    .replace(/stroke="#(?:e0e7ff|c7d2fe)"/gi, 'stroke="#cbd5e1"')
    .replace(/stroke="#(?:fecdd3|fda4af)"/gi, 'stroke="#9ca3af"')
    .replace(/stroke="#(?:1d4ed8|1e40af|1e3a8a|0369a1|0284c7|be123c|dc2626|9f1239|991b1b|b45309|d97706|059669|047857|6d28d9|7c3aed|881337|4338ca|ea580c|312e81|0c4a6e)"/gi, 'stroke="#111111"')
    .replace(/fill="#(?:1d4ed8|1e40af|1e3a8a|0369a1|0284c7|be123c|dc2626|9f1239|991b1b|b45309|d97706|059669|047857|6d28d9|7c3aed|881337|4338ca|ea580c|312e81|0c4a6e)"/gi, 'fill="#111111"')
    .replace(/stroke="#(?:f59e0b|38bdf8|475569|64748b|cbd5e1)"/gi, 'stroke="#52525b"');
  return s;
}

// =========================================================================
// 1. COLD WAR 1945 — 90° ROTATED FULL-PAGE HERO PLATE (2500×1720, 250×172mm)
// =========================================================================
async function buildCw1945() {
  const W = 2500, H = 1720, MAP_TOP = 12, MAP_BOT = 1580;
  const rawFull = fs.readFileSync(path.join(ROOT, 'public/images/gcse_cold_war/kt1/cw_map_l1_germany_berlin_four_zones_1945.svg'), 'utf8');
  const stripped = stripTextAndChrome(rawFull);
  // Source SVG (1080×740) holds main map left (x=0..692, y=58..666), Berlin inset top-right, Air Corridors bottom-right.
  // Transform cleanly onto 2500×1720 (scale ≈ 2.31x, ALL text drawn fresh at >= 28px = 7.94pt!)
  const sc = Math.min((W - 24) / 1080, (MAP_BOT - MAP_TOP) / 608);
  const ox = 12 + ((W - 24) - 1080 * sc) / 2;
  const oy = MAP_TOP + ((MAP_BOT - MAP_TOP) - 608 * sc) / 2 - 58 * sc;
  const pt = (sx, sy) => [ox + sx * sc, oy + sy * sc];

  const defsMatch = stripped.match(/<defs[^>]*>([\s\S]*?)<\/defs>/i);
  const defsInner = defsMatch ? defsMatch[1].replace(/<filter[\s\S]*?<\/filter>/gi, '') : '';
  const body = cwInnerToMono(
    stripped
      .replace(/<svg[^>]*>/i, '')
      .replace(/<\/svg>\s*$/i, '')
      .replace(/<defs[^>]*>[\s\S]*?<\/defs>/i, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ''),
    { is1961: false },
  );

  // Subtle Germany DEM relief underneath main map zone
  const gerProj = d3Geo.geoConicConformal()
    .rotate([-10.5, 0]).center([0, 51.05]).parallels([48, 54])
    .scale(3720 * sc).translate([ox + 338 * sc, oy + 362 * sc]);
  const reliefB64 = await safeReliefBase64({
    z: 5, lonMin: 4.5, latMin: 46.2, lonMax: 22.0, latMax: 55.6,
    proj: gerProj, boxX: 12, boxY: MAP_TOP, boxW: Math.round(690 * sc), boxH: Math.round(608 * sc),
    outW: 720, outH: 630, zFactor: 2.4, refLat: 51,
  });

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('cw')}
    <clipPath id="cw45_clip"><rect x="12" y="${MAP_TOP}" width="${W - 24}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    ${defsInner}
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <g clip-path="url(#cw45_clip)">
    <g transform="translate(${ox.toFixed(2)}, ${oy.toFixed(2)}) scale(${sc.toFixed(5)})">${body}</g>
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="${MAP_TOP}" width="${(690 * sc).toFixed(1)}" height="${(608 * sc).toFixed(1)}" preserveAspectRatio="none" opacity="0.18" style="mix-blend-mode:multiply;"/>` : ''}

    <!-- Fresh Crisp Headers on Top-Right & Bottom-Right Insets (>= 28px = 7.94pt!) -->
    <rect x="${(ox + 706 * sc).toFixed(1)}" y="${(oy + 64 * sc).toFixed(1)}" width="${(366 * sc).toFixed(1)}" height="54" fill="#111111"/>
    ${mapLabel(ox + 889 * sc, oy + 64 * sc + 36, 'FOUR-SECTOR BERLIN (1945)', { size: 28, weight: 900, fill: '#ffffff', halo: '#111111', haloW: 0 })}
    <rect x="${(ox + 706 * sc).toFixed(1)}" y="${(oy + 455 * sc).toFixed(1)}" width="${(366 * sc).toFixed(1)}" height="54" fill="#111111"/>
    ${mapLabel(ox + 889 * sc, oy + 455 * sc + 36, 'THREE WESTERN AIR CORRIDORS', { size: 28, weight: 900, fill: '#ffffff', halo: '#111111', haloW: 0 })}

    <!-- Main Map Country & Zone Labels (ALL >= 28px!) -->
    ${mapLabel(...pt(210, 268), 'BRITISH ZONE', { size: 30, weight: 900, halo: '#dde2e8', haloW: 8, sub: 'Ruhr & NW', subSize: 28 })}
    ${mapLabel(...pt(336, 362), 'SOVIET ZONE', { size: 30, weight: 900, halo: '#f3f4f6', haloW: 8, sub: '(SBZ / East)', subSize: 28 })}
    ${mapLabel(...pt(256, 488), 'AMERICAN ZONE', { size: 30, weight: 900, halo: '#f6f7f9', haloW: 8, sub: 'Bavaria & Hesse', subSize: 28 })}
    ${mapLabel(...pt(122, 434), 'FRENCH', { size: 29, weight: 900, halo: '#f5f6f8', haloW: 7, sub: 'ZONE', subSize: 28 })}
    ${mapLabel(...pt(554, 240), 'POLAND', { size: 34, weight: 900, halo: '#f7f8fa', haloW: 8, sub: '(Oder–Neisse 1945)', subSize: 28 })}
    ${mapLabel(...pt(496, 444), 'CZECHOSLOVAKIA', { size: 28, weight: 700, fill: '#52525b', halo: '#f7f8fa' })}
    ${mapLabel(...pt(40, 355), 'FRANCE', { size: 28, weight: 700, fill: '#52525b', halo: '#f7f8fa' })}
    ${mapLabel(...pt(125, 118), 'North Sea', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(418, 92), 'Baltic Sea', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}

    <!-- Key Main-Map Cities (exact verified source-SVG coords, >= 28px) -->
    ${cityDot(...pt(248.9, 198.5), 'Hamburg', { dx: 16, dy: -8, anchor: 'start', size: 28 })}
    ${cityDot(...pt(201.6, 227.1), 'Bremen', { dx: -16, dy: 8, anchor: 'end', size: 28 })}
    ${cityDot(...pt(124.8, 375.2), 'Bonn', { dx: 16, dy: 8, anchor: 'start', size: 28 })}
    ${cityDot(...pt(187.5, 419.3), 'Frankfurt', { dx: 16, dy: 10, anchor: 'start', size: 28 })}
    ${cityDot(...pt(306.8, 550.6), 'Munich', { dx: 16, dy: 10, anchor: 'start', size: 28 })}
    ${cityDot(...pt(381.4, 266.4), 'Berlin (4-Power)', { dx: 20, dy: -18, anchor: 'start', size: 29, star: true })}

    <!-- Berlin Inset Sector Labels -->
    ${mapLabel(...pt(808, 174), 'FRENCH', { size: 28, weight: 900, halo: '#f5f6f8' })}
    ${mapLabel(...pt(780, 260), 'BRITISH', { size: 28, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(824, 356), 'AMERICAN', { size: 28, weight: 900, halo: '#f6f7f9' })}
    ${mapLabel(...pt(958, 240), 'SOVIET', { size: 28, weight: 900, halo: '#f3f4f6', sub: '(East)', subSize: 28 })}

    <!-- Air Corridors Inset exact endpoints -->
    ${cityDot(...pt(848.6, 486.8), 'Hamburg', { dx: -18, dy: 14, anchor: 'end', r: 5, size: 28 })}
    ${cityDot(...pt(839.5, 544.7), 'Hanover', { dx: -14, dy: 8, anchor: 'end', r: 5, size: 28 })}
    ${cityDot(...pt(803.9, 646.0), 'Frankfurt', { dx: -14, dy: -4, anchor: 'end', r: 5, size: 28 })}
    ${cityDot(...pt(949.5, 536.9), 'Berlin', { dx: 16, dy: 8, anchor: 'start', r: 6, size: 29 })}

    ${titleCartouche({ x: 34, y: 34, w: 660, h: 138, kicker: 'FEB–AUG 1945 · YALTA & POTSDAM', title: 'Four-Zone Germany & Berlin', sub: 'West Berlin lay 100 miles inside Soviet Zone', kickerSize: 28, titleSize: 40, subSize: 28 })}
    ${compassEngraved(Math.round(ox + 638 * sc), 78, 34)}
  </g>
  ${keyStrip({
    y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 3, fontSize: 28, rowStep: 48,
    items: [
      { swatch: { fill: '#dde2e8' }, label: 'British Zone (NW)' },
      { swatch: { fill: 'url(#cw_dotsLight)' }, label: 'US Zone (South)' },
      { swatch: { fill: 'url(#cw_hatchNeg45)' }, label: 'French Zone (SW)' },
      { swatch: { fill: 'url(#cw_hatch45)' }, label: 'Soviet Zone (SBZ)' },
      { swatch: { type: 'line', stroke: '#111111', dash: '14,7', sw: 6 }, label: 'Oder–Neisse Line (1945)' },
      { swatch: { type: 'line', stroke: '#111111', dash: '8,5', sw: 3.5 }, label: 'Allied Air Corridors' },
    ],
  })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'cw_1945', svg, W, H, printWMm: 250, minPtReq: 7.9, renderScale: 1.2 };
}

// =========================================================================
// 2. COLD WAR 1955 — NATO vs WARSAW PACT (1820×1120, Upright 182mm + DEM!)
// =========================================================================
async function buildCw1955() {
  const W = 1820, H = 1120, MAP_BOT = 918;
  const { worldTopo, countriesGeoms, byName, byId, featureCountry, mergeCountries } = loadWorld50mWith1991Crimea();
  const rawProj = d3Geo.geoConicConformal().rotate([-13.5, 0]).center([0, 49.8]).parallels([41, 58]).scale(2540).translate([845, 502]);
  const proj = d3Geo.geoConicConformal().rotate([-13.5, 0]).center([0, 49.8]).parallels([41, 58]).scale(2540).translate([845, 502]).clipExtent([[-20, -20], [W + 20, MAP_BOT + 20]]);
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lo, la) => rawProj([lo, la]);
  const clean = (g, step = 0.7) => cleanPath(pathGen(g), step);

  const nato49_52 = ['United Kingdom', 'France', 'Belgium', 'Netherlands', 'Luxembourg', 'Norway', 'Denmark', 'Italy', 'Portugal', 'Greece', 'Turkey', 'Iceland'];
  const warsawSats = ['Poland', 'Hungary', 'Romania', 'Bulgaria', 'Albania'];
  const czechFeat = mergeCountries(['Czechia', 'Slovakia', '203', '703']);
  const ussrNames = ['Russia', 'Estonia', 'Latvia', 'Lithuania', 'Belarus', 'Ukraine', 'Moldova', 'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan'];
  const ussrSet = new Set(ussrNames.map((n) => byName.get(n)).filter(Boolean));
  const yugoIds = ['Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Kosovo', 'Montenegro', 'Macedonia', 'North Macedonia', '705', '191', '070', '688', '499', '807'];
  const yugoGeoms = [...new Set(yugoIds.map((k) => byName.get(k) || byId.get(String(k))).filter(Boolean))];
  const yugoSet = new Set(yugoGeoms);
  const handled = new Set([...nato49_52, ...warsawSats, ...ussrNames, 'Germany', 'Czechia', 'Slovakia', 'Antarctica']);
  const neutralGeoms = countriesGeoms.filter((g) => {
    if (!g.properties || handled.has(g.properties.name) || yugoSet.has(g)) return false;
    const [lon, lat] = d3Geo.geoCentroid(topojson.feature(worldTopo, g));
    return lon >= -25 && lon <= 65 && lat >= 20 && lat <= 75;
  });

  const deFeat = featureCountry('Germany');
  const deD = clean(deFeat, 0.5);
  const gdrClipPolyD = clean(GDR_POLY_GEO, 0.4);
  const igbLineD = cleanPath(pathGen({ type: 'LineString', coordinates: IGB_COORDS }), 0.4);

  const natoSide = new Set(['Germany', 'Norway', 'Greece', 'Turkey']);
  const pactSide = new Set(['Czechia', 'Bulgaria', 'Albania', ...ussrNames]);
  const rawFront = topojson.mesh(worldTopo, worldTopo.objects.countries, (a, b) => a !== b && ((natoSide.has(a.properties?.name) && pactSide.has(b.properties?.name)) || (pactSide.has(a.properties?.name) && natoSide.has(b.properties?.name))));
  const frontD = clean({ type: 'MultiLineString', coordinates: (rawFront.coordinates || []).map((l) => l.filter((c) => !(c[0] >= 12.12 && c[0] <= 15.05 && c[1] > 50.33 && c[1] < 51.2))).filter((l) => l.length >= 2) }, 0.6);

  const reliefB64 = await safeReliefBase64({
    z: 4, lonMin: -12, latMin: 34, lonMax: 44, latMax: 65,
    proj: rawProj, boxX: 12, boxY: 12, boxW: W - 24, boxH: MAP_BOT - 12,
    outW: 780, outH: 390, zFactor: 2.2, refLat: 50,
  });

  const sc500 = Math.round(geoKmToPx(rawProj, 10, 50, 500));
  const badge = (x, y, txt, dark = true) => pinBadge(x, y, txt, { r: 20, dark, fontSize: 25 });
  const [frgAx, frgAy] = pt(9.0, 50.6);
  const [gdrAx, gdrAy] = pt(12.2, 51.3);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('cw55')}
    <clipPath id="cw55_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
    <clipPath id="cw55_de"><path d="${deD}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="url(#cw55_sea)"/>
  <g clip-path="url(#cw55_clip)">
    ${neutralGeoms.map((g) => `<path d="${clean(topojson.feature(worldTopo, g))}" fill="#ffffff" stroke="#71717a" stroke-width="1.4" stroke-linejoin="round"/>`).join('')}
    <path d="${clean(topojson.merge(worldTopo, yugoGeoms))}" fill="#ffffff" stroke="#52525b" stroke-width="1.8" stroke-linejoin="round"/>
    ${nato49_52.map((n) => { const f = featureCountry(n); return f ? `<path d="${clean(f)}" fill="#dde2e8" stroke="#475569" stroke-width="1.5" stroke-linejoin="round"/>` : ''; }).join('')}
    <path d="${clean(topojson.merge(worldTopo, [...ussrSet]))}" fill="#b6bec9" stroke="#1f2937" stroke-width="1.8" stroke-linejoin="round"/>
    ${[...warsawSats.map((n) => featureCountry(n)).filter(Boolean), czechFeat].map((f) => `<path d="${clean(f)}" fill="url(#cw55_hatch45)" stroke="#27272a" stroke-width="1.6" stroke-linejoin="round"/>`).join('')}
    <path d="${deD}" fill="url(#cw55_dots)" stroke="#111111" stroke-width="2.4" stroke-linejoin="round"/>
    <g clip-path="url(#cw55_de)">
      <path d="${gdrClipPolyD}" fill="url(#cw55_hatch45)" stroke="none"/>
      <path d="${igbLineD}" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>
      <path d="${igbLineD}" fill="none" stroke="#000000" stroke-width="5.2" stroke-dasharray="14,7" stroke-linecap="round"/>
    </g>
    <path d="${deD}" fill="none" stroke="#111111" stroke-width="2.1" stroke-linejoin="round"/>
    <path d="${frontD}" fill="none" stroke="#ffffff" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${frontD}" fill="none" stroke="#000000" stroke-width="4.8" stroke-dasharray="14,7" stroke-linecap="round" stroke-linejoin="round"/>
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" preserveAspectRatio="none" opacity="0.20" style="mix-blend-mode:multiply;"/>` : ''}

    <!-- FRG & GDR Callouts -->
    <line x1="${frgAx.toFixed(1)}" y1="${frgAy.toFixed(1)}" x2="430" y2="594" stroke="#111111" stroke-width="2.6"/>
    <circle cx="${frgAx.toFixed(1)}" cy="${frgAy.toFixed(1)}" r="6.5" fill="#111111" stroke="#ffffff" stroke-width="2.2"/>
    <rect x="66" y="556" width="372" height="82" rx="4" fill="#ffffff" stroke="#111111" stroke-width="2.2"/>
    ${mapLabel(252, 591, 'W. GERMANY (FRG)', { size: 27, weight: 900, halo: '#ffffff', haloW: 0 })}
    ${mapLabel(252, 625, 'Joins NATO · May 1955', { size: 25, weight: 700, fill: '#27272a', halo: '#ffffff', haloW: 0 })}

    <line x1="${gdrAx.toFixed(1)}" y1="${gdrAy.toFixed(1)}" x2="660" y2="278" stroke="#111111" stroke-width="2.6"/>
    <circle cx="${gdrAx.toFixed(1)}" cy="${gdrAy.toFixed(1)}" r="6.5" fill="#111111" stroke="#ffffff" stroke-width="2.2"/>
    <rect x="478" y="200" width="364" height="82" rx="4" fill="#ffffff" stroke="#111111" stroke-width="2.2"/>
    ${mapLabel(660, 235, 'E. GERMANY (GDR)', { size: 27, weight: 900, halo: '#ffffff', haloW: 0 })}
    ${mapLabel(660, 269, 'Warsaw Pact · May 1955', { size: 25, weight: 700, fill: '#27272a', halo: '#ffffff', haloW: 0 })}

    <rect x="34" y="422" width="340" height="82" rx="4" fill="#ffffff" stroke="#111111" stroke-width="2.0"/>
    ${mapLabel(204, 456, '← USA & CANADA', { size: 25, weight: 900, halo: '#ffffff', haloW: 0 })}
    ${mapLabel(204, 490, 'NATO Founders (1949)', { size: 25, weight: 600, fill: '#334155', halo: '#ffffff', haloW: 0 })}

    ${mapLabel(...pt(-1.8, 53.6), 'UK', { size: 30, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(2.3, 46.8), 'FRANCE', { size: 30, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(-2.6, 42.1), 'SPAIN', { size: 28, weight: 800, fill: '#3f3f46', halo: '#ffffff' })}
    ${mapLabel(...pt(12.2, 42.9), 'ITALY', { size: 28, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(9.2, 59.8), 'NORWAY', { size: 27, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(15.6, 58.6), 'SWEDEN', { size: 27, weight: 700, fill: '#3f3f46', halo: '#ffffff' })}
    ${mapLabel(...pt(18.0, 51.3), 'POLAND', { size: 29, weight: 900, halo: '#f3f4f6', haloW: 8 })}
    ${mapLabel(...pt(25.2, 45.9), 'ROMANIA', { size: 27, weight: 900, halo: '#f3f4f6', haloW: 8 })}
    ${mapLabel(...pt(19.0, 44.1), 'YUGOSLAVIA', { size: 25, weight: 800, fill: '#27272a', halo: '#ffffff', sub: '(Non-Aligned)', subSize: 25 })}
    ${mapLabel(...pt(23.0, 40.5), 'GREECE', { size: 26, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(31.2, 40.3), 'TURKEY', { size: 27, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(33.4, 55.2), 'USSR', { size: 38, weight: 900, spacing: 2, halo: '#b6bec9', haloW: 8, sub: 'Warsaw Pact HQ', subSize: 26 })}
    ${mapLabel(180, 250, 'North Sea', { size: 27, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(1490, 790, 'Black Sea', { size: 27, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}

    ${badge(...pt(15.2, 49.8), '1', true)}
    ${badge(...pt(14.3, 47.6), '2', false)}
    ${badge(...pt(8.2, 46.8), '3', false)}
    ${badge(...pt(19.5, 47.1), '4', true)}
    ${badge(...pt(25.3, 42.7), '5', true)}
    ${badge(...pt(20.1, 41.1), '6', true)}

    ${cityDot(...pt(13.40, 52.52), 'Berlin', { dx: -16, dy: 30, anchor: 'end', size: 26 })}
    ${cityDot(...pt(21.01, 52.23), 'Warsaw', { dx: 18, dy: -22, anchor: 'start', star: true, size: 26, sub: '14 May 1955', subSize: 25 })}

    ${titleCartouche({ x: 34, y: 30, w: 506, h: 122, kicker: 'APR 1949 – MAY 1955 · EUROPE', title: 'NATO vs Warsaw Pact', sub: 'Rearmed FRG triggers rival alliance', titleSize: 34 })}
    ${scaleBar({ x: 34, y: 822, totalPx: Math.min(200, sc500), segments: 2, labels: ['0', '250', '500 km'], fontSize: 25 })}
    ${compassEngraved(W - 78, 78, 34)}
  </g>

  <!-- 1-6 horizontal state bar with true filled/hollow SVG badges matching map 1-to-1 -->
  <rect x="12" y="${MAP_BOT}" width="${W - 24}" height="56" fill="#f8fafc"/>
  <line x1="12" y1="${MAP_BOT}" x2="${W - 12}" y2="${MAP_BOT}" stroke="#111111" stroke-width="2.6"/>
  ${[
    [52, '1', true, 'Czechoslovakia'],
    [358, '2', false, 'Austria (Neutral)'],
    [684, '3', false, 'Switzerland'],
    [948, '4', true, 'Hungary'],
    [1190, '5', true, 'Bulgaria'],
    [1432, '6', true, 'Albania'],
  ].map(([lx, n, dark, lt]) => `<circle cx="${lx}" cy="${MAP_BOT + 28}" r="16" fill="${dark ? '#111111' : '#ffffff'}" stroke="#111111" stroke-width="2.4"/><text x="${lx}" y="${MAP_BOT + 37}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:25px;font-weight:900;fill:${dark ? '#ffffff' : '#111111'};">${n}</text><text x="${lx + 24}" y="${MAP_BOT + 37}" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:25px;font-weight:800;fill:#111111;">${lt}</text>`).join('')}

  ${keyStrip({
    y: MAP_BOT + 56, w: W - 24, h: H - MAP_BOT - 68, cols: 3, rowStep: 48, fontSize: 25,
    items: [
      { swatch: { fill: '#dde2e8' }, label: 'NATO (1949–52)' },
      { swatch: { fill: 'url(#cw55_dots)' }, label: 'FRG joins NATO (1955)' },
      { swatch: { fill: 'url(#cw55_hatch45)' }, label: 'Warsaw Pact States (7)' },
      { swatch: { fill: '#b6bec9' }, label: 'USSR (Pact Command)' },
      { swatch: { type: 'line', stroke: '#000000', dash: '12,6', sw: 5 }, label: 'Iron Curtain / Frontline' },
      { swatch: { fill: '#ffffff' }, label: 'Neutral / Non-Aligned' },
    ],
  })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'cw_1955', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// =========================================================================
// 3. COLD WAR 1961 — BERLIN WALL SECTORS (1820×1120, Upright 182mm)
// =========================================================================
async function buildCw1961() {
  const W = 1820, H = 1120, MAP_BOT = 950;
  const raw = fs.readFileSync(path.join(ROOT, 'public/images/gcse_cold_war/kt2/cw_map_l5_berlin_wall_sectors_1961.svg'), 'utf8');
  const stripped = stripTextAndChrome(raw);
  const defsMatch = stripped.match(/<defs[^>]*>([\s\S]*?)<\/defs>/i);
  const defsInner = defsMatch ? defsMatch[1].replace(/<filter[\s\S]*?<\/filter>/gi, '') : '';
  const body = cwInnerToMono(
    stripped.replace(/<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '').replace(/<defs[^>]*>[\s\S]*?<\/defs>/i, '').replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ''),
    { is1961: true },
  );
  const sc = Math.min((W - 24) / 1080, (MAP_BOT - 12) / 608);
  const ox = 12 + ((W - 24) - 1080 * sc) / 2;
  const oy = 12 + ((MAP_BOT - 12) - 608 * sc) / 2 - 58 * sc;
  const pt = (sx, sy) => [ox + sx * sc, oy + sy * sc];

  const pins = [
    { n: 1, tx: 509.6, ty: 352.9, bx: 470, by: 340, dark: true, label: 'Brandenburg Gate', sub: 'Sealed 13 Aug 1961' },
    { n: 2, tx: 522.1, ty: 322.4, bx: 548, by: 300, dark: true, label: 'Bernauer Straße', sub: 'Window jumps & tunnels' },
    { n: 3, tx: 521.6, ty: 366.6, bx: 562, by: 376, dark: true, label: 'Checkpoint Charlie', sub: 'Oct 1961 tank standoff' },
    { n: 4, tx: 478.4, ty: 401.2, bx: 444, by: 412, dark: false, label: 'Rathaus Schöneberg', sub: 'JFK “Ich bin ein Berliner”' },
    { n: 5, tx: 532.5, ty: 419.8, bx: 536, by: 432, dark: true, label: 'Tempelhof Airfield', sub: 'US sector & refugee flights' },
    { n: 6, tx: 214.5, ty: 532.4, bx: 214.5, by: 532.4, dark: false, label: 'Glienicke Bridge', sub: 'Potsdam / GDR border' },
  ];

  const renderCw61Pins = pins.map((p) => {
    const [tx, ty] = pt(p.tx, p.ty);
    const [bx, by] = pt(p.bx, p.by);
    const dist = Math.hypot(bx - tx, by - ty);
    const tick = dist > 4
      ? `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#111111" stroke-width="2.6"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="6" fill="#111111" stroke="#ffffff" stroke-width="2.2"/>`
      : '';
    return tick + pinBadge(bx, by, p.n, { r: 22, dark: p.dark, fontSize: 25 });
  }).join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('cw')}
    <clipPath id="cw61_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
    ${defsInner}
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="#f6f7f9"/>
  <g clip-path="url(#cw61_clip)">
    <g transform="translate(${ox.toFixed(2)}, ${oy.toFixed(2)}) scale(${sc.toFixed(5)})">${body}</g>
    ${mapLabel(...pt(424, 152), 'FRENCH', { size: 28, weight: 900, halo: '#f5f6f8', sub: 'SECTOR', subSize: 25 })}
    ${mapLabel(...pt(338, 290), 'BRITISH', { size: 28, weight: 900, halo: '#dde2e8', sub: 'SECTOR', subSize: 25 })}
    ${mapLabel(...pt(460, 484), 'AMERICAN', { size: 28, weight: 900, halo: '#f6f7f9', sub: 'SECTOR', subSize: 25 })}
    ${mapLabel(...pt(698, 278), 'SOVIET SECTOR', { size: 29, weight: 900, halo: '#f3f4f6', haloW: 8, sub: '(East Berlin · GDR)', subSize: 25 })}
    ${mapLabel(...pt(824, 128), 'EAST GERMANY (GDR)', { size: 26, weight: 700, fill: '#52525b', halo: '#f6f7f9' })}
    ${mapLabel(...pt(164, 184), '← Hamburg Corridor', { size: 25, weight: 800, fill: '#27272a', halo: '#f6f7f9', anchor: 'start' })}
    ${mapLabel(...pt(100, 312), '← Hanover Corridor', { size: 25, weight: 800, fill: '#27272a', halo: '#f6f7f9', anchor: 'start' })}
    ${mapLabel(...pt(76, 504), '← Frankfurt Corridor', { size: 25, weight: 800, fill: '#27272a', halo: '#f6f7f9', anchor: 'start' })}
    ${mapLabel(...pt(505, 598), '155 KM BERLIN WALL ENCIRCLEMENT RING (13 AUG 1961)', { size: 25, weight: 900, halo: '#f6f7f9' })}
    ${renderCw61Pins}
    ${titleCartouche({ x: 34, y: 30, w: 500, h: 122, kicker: '13 AUG 1961 · BERLIN CRISIS', title: 'The Berlin Wall', sub: '43 km inner wall · 155 km ring', titleSize: 36 })}
    ${compassEngraved(W - 78, 78, 34)}
  </g>
  ${keyStrip({ y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 2, rowStep: 44, items: pins.map((p) => ({ n: p.n, dark: p.dark, label: p.label, sub: p.sub })) })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'cw_1961', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// =========================================================================
// 4. COLD WAR 1962 — CUBAN MISSILE CRISIS (1820×1120, Upright 182mm + DEM!)
// =========================================================================
async function buildCw1962() {
  const W = 1820, H = 1120, MAP_BOT = 958;
  const { worldTopo, countriesGeoms, featureCountry } = loadWorld50mWith1991Crimea();
  const rawProj = d3Geo.geoConicConformal().rotate([81.5, 0]).center([0, 29.8]).parallels([18, 42]).scale(1480).translate([840, 560]);
  const proj = d3Geo.geoConicConformal().rotate([81.5, 0]).center([0, 29.8]).parallels([18, 42]).scale(1480).translate([840, 560]).clipExtent([[-20, -20], [W + 20, MAP_BOT + 20]]);
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lo, la) => rawProj([lo, la]);
  const clean = (g, step = 0.7) => cleanPath(pathGen(g), step);

  const sanCristobal = [-83.05, 22.72];
  const ss4 = d3Geo.geoCircle().center(sanCristobal).radius(18.35).precision(1)();
  const ss5 = d3Geo.geoCircle().center(sanCristobal).radius(34.5).precision(1)();
  const qRing = d3Geo.geoCircle().center([-77.0, 22.0]).radius(8.3).precision(0.6)().coordinates[0];
  const qArc = { type: 'LineString', coordinates: qRing.filter(([lo, la]) => lo > -80.5 && lo < -68 && la > 20.5 && la < 31.5) };

  const usa = featureCountry('United States of America');
  const cuba = featureCountry('Cuba');
  const others = countriesGeoms.filter((g) => !['United States of America', 'Cuba', 'Antarctica'].includes(g.properties?.name));
  const reliefB64 = await safeReliefBase64({
    z: 3, lonMin: -110, latMin: 12, lonMax: -52, latMax: 48,
    proj: rawProj, boxX: 12, boxY: 12, boxW: W - 24, boxH: MAP_BOT - 12,
    outW: 720, outH: 380, zFactor: 2.0, refLat: 30,
  });

  const [scX, scY] = pt(...sanCristobal);
  const [csX, csY] = pt(-61.5, 24.5);
  const [ceX, ceY] = pt(-72.0, 23.4);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('cw62')}
    <clipPath id="cw62_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="url(#cw62_sea)"/>
  <g clip-path="url(#cw62_clip)">
    ${others.map((g) => `<path d="${clean(topojson.feature(worldTopo, g))}" fill="#f7f8fa" stroke="#71717a" stroke-width="1.3"/>`).join('')}
    ${usa ? `<path d="${clean(usa)}" fill="#e2e6ec" stroke="#1f2937" stroke-width="1.8"/>` : ''}
    ${cuba ? `<path d="${clean(cuba)}" fill="#3f4652" stroke="#000000" stroke-width="2.4"/>` : ''}
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" preserveAspectRatio="none" opacity="0.20" style="mix-blend-mode:multiply;"/>` : ''}

    <path d="${clean(ss5, 0.8)}" fill="none" stroke="#111111" stroke-width="3.6" stroke-dasharray="16,6,4,6"/>
    <path d="${clean(ss4, 0.8)}" fill="none" stroke="#111111" stroke-width="4.2" stroke-dasharray="12,6"/>
    <path d="${clean(qArc, 0.6)}" fill="none" stroke="#ffffff" stroke-width="9"/>
    <path d="${clean(qArc, 0.6)}" fill="none" stroke="#111111" stroke-width="4.6" stroke-dasharray="8,5"/>
    ${ospreyArrow(csX, csY, csX - 120, csY + 42, ceX, ceY, '#111111', '#000000', 14, 5, 22, 12)}

    ${mapLabel(...pt(-100.8, 36.2), 'UNITED STATES', { size: 32, weight: 900, halo: '#e2e6ec', haloW: 8, sub: '(DEFCON 2 Alert)', subSize: 25 })}
    ${mapLabel(...pt(-84, 46.5), 'CANADA (NATO)', { size: 27, weight: 800, fill: '#3f3f46', halo: '#f7f8fa' })}
    ${mapLabel(...pt(-102, 23.0), 'MEXICO', { size: 27, weight: 800, fill: '#52525b', halo: '#f7f8fa' })}
    ${mapLabel(...pt(-90.5, 25.4), 'Gulf of Mexico', { size: 26, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(-55.0, 28.5), 'Atlantic Ocean', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(-76.0, 17.5), 'Caribbean Sea', { size: 26, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}

    ${cityDot(...pt(-96.0, 41.2), 'Omaha', { dx: -16, dy: -8, anchor: 'end', size: 25 })}
    ${cityDot(...pt(-87.6, 41.8), 'Chicago', { dx: -14, dy: -8, anchor: 'end', size: 25 })}
    ${cityDot(...pt(-74.0, 40.7), 'New York', { dx: 16, dy: 8, anchor: 'start', size: 25 })}
    ${cityDot(...pt(-77.0, 38.9), 'Washington D.C.', { dx: 16, dy: 14, anchor: 'start', size: 25 })}
    ${cityDot(...pt(-84.4, 33.7), 'Atlanta', { dx: -14, dy: 8, anchor: 'end', size: 25 })}
    ${cityDot(...pt(-80.2, 25.8), 'Miami', { dx: 16, dy: 8, anchor: 'start', size: 25 })}
    ${cityDot(scX, scY, 'CUBA · San Cristóbal', { dx: -18, dy: 28, anchor: 'end', star: true, size: 26, sub: '90 mi to Florida', subSize: 25 })}
    ${mapLabel(...pt(-58.2, 42.6), 'SS-5 (2,200 NM)', { size: 26, weight: 900, halo: '#f3f5f8', haloW: 7, sub: 'Hits NY & Chicago', subSize: 25 })}
    ${mapLabel(...pt(-63.5, 34.4), 'SS-4 (1,100 NM)', { size: 26, weight: 900, halo: '#f3f5f8', haloW: 7, sub: 'Hits Washington D.C.', subSize: 25 })}
    ${mapLabel(...pt(-71.4, 29.8), 'US Quarantine (500 NM)', { size: 25, weight: 900, halo: '#f3f5f8', haloW: 7 })}
    ${mapLabel(csX - 36, csY + 72, 'Soviet Ships Turn Back', { size: 25, weight: 900, halo: '#f3f5f8', haloW: 7, sub: '24 Oct 1962', subSize: 25 })}

    ${titleCartouche({ x: 34, y: 30, w: 540, h: 122, kicker: '14–28 OCT 1962 · BRINKMANSHIP', title: 'Cuban Missile Crisis', sub: 'Soviet ranges & 500 NM quarantine', titleSize: 34 })}
    ${compassEngraved(W - 78, 78, 34)}
  </g>
  ${keyStrip({
    y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 3, fontSize: 25, rowStep: 48,
    items: [
      { swatch: { fill: '#3f4652' }, label: 'Cuba & Missile Sites' },
      { swatch: { type: 'line', stroke: '#111111', dash: '12,6', sw: 4.5 }, label: 'SS-4 MRBM (1,100 NM)' },
      { swatch: { type: 'line', stroke: '#111111', dash: '16,6,4,6', sw: 4 }, label: 'SS-5 IRBM (2,200 NM)' },
      { swatch: { type: 'line', stroke: '#111111', dash: '8,5', sw: 4.5 }, label: 'US Quarantine (24 Oct)' },
      { swatch: { type: 'line', stroke: '#111111', sw: 5 }, label: 'Soviet Convoy Halts' },
      { swatch: { fill: '#e2e6ec' }, label: 'USA (DEFCON 2)' },
    ],
  })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'cw_1962', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// =========================================================================
// 5. COLD WAR 1979 — AFGHANISTAN INVASION (1820×1120, Upright 182mm + Hindu Kush DEM!)
// =========================================================================
async function buildCw1979() {
  const W = 1820, H = 1120, MAP_BOT = 958;
  const { worldTopo, countriesGeoms, byName, featureCountry } = loadWorld50mWith1991Crimea();
  const rawProj = d3Geo.geoConicConformal().rotate([-61.5, 0]).center([0, 33.4]).parallels([25, 40]).scale(2650).translate([920, 480]);
  const proj = d3Geo.geoConicConformal().rotate([-61.5, 0]).center([0, 33.4]).parallels([25, 40]).scale(2650).translate([920, 480]).clipExtent([[-20, -20], [W + 20, MAP_BOT + 20]]);
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lo, la) => rawProj([lo, la]);
  const clean = (g, step = 0.7) => cleanPath(pathGen(g), step);

  const ussrList = ['Russia', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Tajikistan', 'Kyrgyzstan', 'Azerbaijan', 'Armenia', 'Georgia'];
  const ussrGeoms = ussrList.map((n) => byName.get(n)).filter(Boolean);
  const afg = featureCountry('Afghanistan');
  const iran = featureCountry('Iran');
  const pak = featureCountry('Pakistan');
  const skip = new Set([...ussrList, 'Afghanistan', 'Iran', 'Pakistan', 'Antarctica']);
  const others = countriesGeoms.filter((g) => !skip.has(g.properties?.name));

  const reliefB64 = await safeReliefBase64({
    z: 4, lonMin: 43, latMin: 21, lonMax: 80, latMax: 45,
    proj: rawProj, boxX: 12, boxY: 12, boxW: W - 24, boxH: MAP_BOT - 12,
    outW: 780, outH: 400, zFactor: 2.6, refLat: 33,
  });

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('cw79')}
    <clipPath id="cw79_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="url(#cw79_sea)"/>
  <g clip-path="url(#cw79_clip)">
    ${others.map((g) => `<path d="${clean(topojson.feature(worldTopo, g))}" fill="#ffffff" stroke="#71717a" stroke-width="1.3"/>`).join('')}
    <path d="${clean(topojson.merge(worldTopo, ussrGeoms))}" fill="url(#cw79_hatch45)" stroke="#1f2937" stroke-width="1.8"/>
    ${iran ? `<path d="${clean(iran)}" fill="url(#cw79_dotsLight)" stroke="#27272a" stroke-width="1.6"/>` : ''}
    ${pak ? `<path d="${clean(pak)}" fill="#f1f3f6" stroke="#27272a" stroke-width="1.6"/>` : ''}
    ${afg ? `<path d="${clean(afg)}" fill="#cfd5de" stroke="#000000" stroke-width="2.8"/>` : ''}
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" preserveAspectRatio="none" opacity="0.28" style="mix-blend-mode:multiply;"/>` : ''}

    <!-- Soviet 40th Army invasion arrows -->
    ${ospreyArrow(...pt(67.2, 37.3), ...pt(68.8, 36.2), ...pt(69.1, 34.6), '#111111', '#000000', 14, 5, 22, 12)}
    ${ospreyArrow(...pt(62.4, 35.3), ...pt(62.1, 33.4), ...pt(65.5, 31.7), '#111111', '#000000', 14, 5, 22, 12)}
    <!-- CIA / Mujahideen supply arrows (dashed) -->
    <path d="M${pt(71.5, 34.0)[0].toFixed(1)},${pt(71.5, 34.0)[1].toFixed(1)} L${pt(69.7, 34.4)[0].toFixed(1)},${pt(69.7, 34.4)[1].toFixed(1)}" fill="none" stroke="#111111" stroke-width="5" stroke-dasharray="10,5"/>
    <path d="M${pt(67.0, 30.2)[0].toFixed(1)},${pt(67.0, 30.2)[1].toFixed(1)} L${pt(65.9, 31.3)[0].toFixed(1)},${pt(65.9, 31.3)[1].toFixed(1)}" fill="none" stroke="#111111" stroke-width="5" stroke-dasharray="10,5"/>
    ${ospreyArrow(...pt(58.0, 24.5), ...pt(56.8, 25.4), ...pt(56.3, 26.5), '#3f3f46', '#111111', 11, 4.5, 18, 10)}

    ${mapLabel(...pt(60.5, 40.2), 'SOVIET UNION (USSR)', { size: 30, weight: 900, halo: '#f3f4f6', haloW: 8 })}
    ${mapLabel(...pt(54.2, 32.6), 'IRAN', { size: 32, weight: 900, halo: '#f6f7f9', haloW: 8, sub: '1979 Revolution', subSize: 25 })}
    ${mapLabel(...pt(64.5, 33.5), 'AFGHANISTAN', { size: 26, weight: 900, halo: '#cfd5de', haloW: 7 })}
    ${mapLabel(...pt(71.2, 28.4), 'PAKISTAN', { size: 29, weight: 900, halo: '#f1f3f6', haloW: 7, sub: 'Mujahideen Bases', subSize: 25 })}
    ${mapLabel(...pt(76.8, 30.0), 'INDIA', { size: 26, weight: 700, fill: '#52525b', halo: '#ffffff' })}
    ${mapLabel(...pt(75.8, 38.0), 'CHINA', { size: 26, weight: 700, fill: '#52525b', halo: '#ffffff' })}
    ${mapLabel(...pt(47.2, 27.6), 'SAUDI', { size: 25, weight: 700, fill: '#52525b', halo: '#ffffff', sub: 'ARABIA', subSize: 25 })}
    ${mapLabel(...pt(63.2, 20.6), 'Arabian Sea', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}

    ${cityDot(...pt(69.2, 34.5), 'Kabul', { dx: 24, dy: -44, anchor: 'start', star: true, size: 26, sub: 'Amin killed', subSize: 25 })}
    ${cityDot(...pt(62.2, 34.3), 'Herat', { dx: -16, dy: 6, anchor: 'end', size: 25 })}
    ${cityDot(...pt(65.7, 31.6), 'Kandahar', { dx: -14, dy: 28, anchor: 'end', size: 25 })}
    ${cityDot(...pt(71.5, 34.0), 'Peshawar', { dx: 18, dy: 8, anchor: 'start', size: 25 })}
    ${cityDot(...pt(67.0, 30.2), 'Quetta', { dx: 16, dy: 10, anchor: 'start', size: 25 })}
    ${mapLabel(...pt(55.0, 24.8), 'Strait of Hormuz', { size: 25, weight: 800, anchor: 'middle', halo: '#f3f5f8', haloW: 6, sub: 'Carter Doctrine (1980)', subSize: 25 })}

    ${titleCartouche({ x: 34, y: 30, w: 632, h: 122, kicker: 'DEC 1979 – JAN 1980 · END OF DÉTENTE', title: 'Afghanistan Invasion', sub: '40th Army & Carter Doctrine', titleSize: 34 })}
    ${compassEngraved(W - 78, 78, 34)}
  </g>
  ${keyStrip({
    y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 3, fontSize: 25, rowStep: 48,
    items: [
      { swatch: { fill: '#cfd5de' }, label: 'Afghanistan (Dec 1979)' },
      { swatch: { type: 'line', stroke: '#111111', sw: 5 }, label: 'Soviet 40th Army' },
      { swatch: { type: 'line', stroke: '#111111', dash: '10,5', sw: 4.5 }, label: 'Mujahideen / CIA Supply' },
      { swatch: { fill: 'url(#cw79_hatch45)' }, label: 'USSR' },
      { swatch: { fill: 'url(#cw79_dotsLight)' }, label: 'Iran (1979 Revolution)' },
      { swatch: { fill: '#f1f3f6' }, label: 'Pakistan (Op. Cyclone)' },
    ],
  })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'cw_1979', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// =========================================================================
// 6. COLD WAR 1989–91 — 90° ROTATED HERO PLATE (2500×1720, 250×172mm)
// =========================================================================
async function buildCw1989() {
  const W = 2500, H = 1720, MAP_BOT = 1568;
  const { worldTopo, countriesGeoms, byName, byId, featureCountry, mergeCountries } = loadWorld50mWith1991Crimea();
  const rawProj = d3Geo.geoConicConformal().rotate([-37.5, 0]).center([0, 49.4]).parallels([41, 61]).scale(2620).translate([1020, 860]);
  const proj = d3Geo.geoConicConformal().rotate([-37.5, 0]).center([0, 49.4]).parallels([41, 61]).scale(2620).translate([1020, 860]).clipExtent([[-20, -20], [W + 20, MAP_BOT + 20]]);
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lo, la) => rawProj([lo, la]);
  const clean = (g, step = 0.7) => cleanPath(pathGen(g), step);

  const bloc89 = ['Poland', 'Hungary', 'Romania', 'Bulgaria'];
  const czech = mergeCountries(['Czechia', 'Slovakia', '203', '703']);
  const baltics = ['Estonia', 'Latvia', 'Lithuania'];
  const formerUssr = ['Russia', 'Belarus', 'Ukraine', 'Moldova', 'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan'];
  const nato = ['United Kingdom', 'France', 'Belgium', 'Netherlands', 'Luxembourg', 'Denmark', 'Norway', 'Italy', 'Greece', 'Turkey', 'Spain', 'Portugal'];
  const handled = new Set([...bloc89, ...baltics, ...formerUssr, ...nato, 'Germany', 'Czechia', 'Slovakia', 'Antarctica']);
  const others = countriesGeoms.filter((g) => !handled.has(g.properties?.name));

  const reliefB64 = await safeReliefBase64({
    z: 3, lonMin: -10, latMin: 34, lonMax: 88, latMax: 68,
    proj: rawProj, boxX: 12, boxY: 12, boxW: W - 24, boxH: MAP_BOT - 12,
    outW: 860, outH: 520, zFactor: 2.0, refLat: 50,
  });

  const pinStates = [
    { n: 1, lo: 13.0, la: 52.0, dark: true, label: 'GDR / Reunification', sub: 'Wall falls 9 Nov 1989; Unity 3 Oct 1990' },
    { n: 2, lo: 16.0, la: 49.5, dark: true, label: 'Czechoslovakia', sub: 'Velvet Revolution (Nov 1989)' },
    { n: 3, lo: 19.5, la: 47.0, dark: true, label: 'Hungary', sub: 'Border opened (May 1989)' },
    { n: 4, lo: 25.0, la: 46.0, dark: true, label: 'Romania', sub: 'Ceaușescu overthrown (Dec 1989)' },
    { n: 5, lo: 25.3, la: 42.7, dark: true, label: 'Bulgaria', sub: 'Zhivkov ousted (Nov 1989)' },
    { n: 6, lo: 24.5, la: 56.8, dark: false, label: 'Baltic States (1990–91)', sub: 'Lithuania, Latvia & Estonia break away' },
  ];

  const deFeat = featureCountry('Germany');
  const deD = deFeat ? clean(deFeat, 0.5) : '';
  const gdrClipPolyD = clean(GDR_POLY_GEO, 0.4);
  const igbLineD = cleanPath(pathGen({ type: 'LineString', coordinates: IGB_COORDS }), 0.4);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('cw89')}
    <clipPath id="cw89_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
    <clipPath id="cw89_de"><path d="${deD}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="url(#cw89_sea)"/>
  <g clip-path="url(#cw89_clip)">
    ${others.map((g) => `<path d="${clean(topojson.feature(worldTopo, g))}" fill="#ffffff" stroke="#71717a" stroke-width="1.3"/>`).join('')}
    ${nato.map((n) => { const f = featureCountry(n); return f ? `<path d="${clean(f)}" fill="#f1f3f6" stroke="#64748b" stroke-width="1.3"/>` : ''; }).join('')}
    ${formerUssr.map((n) => { const f = featureCountry(n); return f ? `<path d="${clean(f)}" fill="#cfd5de" stroke="#27272a" stroke-width="1.6"/>` : ''; }).join('')}
    ${baltics.map((n) => { const f = featureCountry(n); return f ? `<path d="${clean(f)}" fill="#8d96a5" stroke="#111111" stroke-width="2.0"/>` : ''; }).join('')}
    ${[...bloc89.map((n) => featureCountry(n)).filter(Boolean), czech].map((f) => `<path d="${clean(f)}" fill="url(#cw89_hatch45)" stroke="#111111" stroke-width="2.0"/>`).join('')}
    ${deD ? `<path d="${deD}" fill="#f1f3f6" stroke="#64748b" stroke-width="1.3"/>
    <g clip-path="url(#cw89_de)">
      <path d="${gdrClipPolyD}" fill="url(#cw89_dots)" stroke="none"/>
      <path d="${igbLineD}" fill="none" stroke="#111111" stroke-width="3.6" stroke-dasharray="10,5" stroke-linecap="round"/>
    </g>
    <path d="${deD}" fill="none" stroke="#000000" stroke-width="2.0" stroke-linejoin="round"/>` : ''}
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" preserveAspectRatio="none" opacity="0.18" style="mix-blend-mode:multiply;"/>` : ''}

    ${mapLabel(...pt(19.5, 52.3), 'POLAND', { size: 30, weight: 900, halo: '#f3f4f6', haloW: 8, sub: 'Jun 1989', subSize: 28 })}
    ${mapLabel(...pt(28.0, 53.5), 'BELARUS', { size: 28, weight: 800, halo: '#cfd5de' })}
    ${mapLabel(...pt(31.5, 49.0), 'UKRAINE', { size: 32, weight: 900, halo: '#cfd5de', sub: 'Dec 1991 Vote', subSize: 28 })}
    ${mapLabel(...pt(53.5, 58.6), 'RUSSIAN FEDERATION (RSFSR)', { size: 36, weight: 900, halo: '#cfd5de', haloW: 8, sub: 'USSR Dissolved · 25 Dec 1991', subSize: 29 })}
    ${mapLabel(...pt(66.5, 48.5), 'KAZAKHSTAN', { size: 32, weight: 900, halo: '#cfd5de' })}
    ${mapLabel(...pt(64.5, 42.0), 'CENTRAL ASIA', { size: 28, weight: 800, fill: '#27272a', halo: '#cfd5de' })}
    ${mapLabel(...pt(44.0, 41.2), 'CAUCASUS', { size: 28, weight: 800, fill: '#27272a', halo: '#cfd5de' })}
    ${mapLabel(...pt(35.0, 43.3), 'Black Sea', { size: 29, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(50.8, 42.2), 'Caspian', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4, sub: 'Sea', subSize: 28 })}
    ${mapLabel(...pt(16.0, 57.6), 'Baltic', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(12.2, 43.4), 'NATO', { size: 28, weight: 700, fill: '#52525b', halo: '#f1f3f6', sub: '(West)', subSize: 28 })}
    ${mapLabel(...pt(34.5, 39.2), 'TURKEY', { size: 28, weight: 700, fill: '#52525b', halo: '#f1f3f6' })}

    ${cityDot(...pt(37.6, 55.75), 'Moscow', { dx: 18, dy: 24, anchor: 'start', star: true, size: 29 })}
    ${cityDot(...pt(76.9, 43.2), 'Alma-Ata', { dx: -16, dy: -16, anchor: 'end', size: 28, sub: '(Dec 91)', subSize: 28 })}

    ${pinStates.map((p) => pinBadge(...pt(p.lo, p.la), p.n, { r: 24, dark: p.dark, fontSize: 28 })).join('')}

    ${titleCartouche({ x: 34, y: 34, w: 690, h: 138, kicker: '1989–DEC 1991 · END OF THE COLD WAR', title: 'Eastern Bloc & USSR Collapse', sub: '6 revolutions (1989) · 15 republics (1991)', kickerSize: 28, titleSize: 40, subSize: 28 })}
    ${compassEngraved(W - 88, 92, 34)}
  </g>
  ${keyStrip({
    y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 3, fontSize: 28, rowStep: 50,
    items: pinStates.map((p) => ({ n: p.n, dark: p.dark, label: p.label })),
  })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'cw_1989', svg, W, H, printWMm: 250, minPtReq: 7.9, renderScale: 1.2 };
}

module.exports = { buildCw1945, buildCw1955, buildCw1961, buildCw1962, buildCw1979, buildCw1989 };
