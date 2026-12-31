/**
 * Deterministic 1080x540 d3-geo GIS Historical Atlas Compiler
 * Paper 1 (Option 11): Medicine in Britain & Western Front (1914–18)
 * Zoomed-In Ypres Salient & Flanders Evacuation Sector (1914–18)
 *   -> public/images/edexcel_medicine/maps/med_map_kt5_ypres_salient_zoom_1914_18.svg
 *   -> 2x PNG: temp_backups/med_map_kt5_ypres_zoom.png
 *
 * Uses Natural Earth 1:10m Belgium/France international border (complete continental fill,
 * zero external raster maps, zero bottom bar so KDP renders crisp native HTML .atlas-key).
 * Print-calibrated SVG typography (12.5–15.5 px on 1080px canvas -> crisp 8–10+ CSS px in 8.5×11 in book!).
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const {
  ROOT,
  d3Geo,
  loadCountries10m,
  cleanPath,
  verifyAndScreenshotSvg,
} = h;

const W = 1080;
const H = 540;
const MAP_TOP = 56;
const MAP_BOT = 540;
const MAP_H = MAP_BOT - MAP_TOP; // 484

const OUT_SVG = path.join(ROOT, 'public/images/edexcel_medicine/maps/med_map_kt5_ypres_salient_zoom_1914_18.svg');
const OUT_PNG = path.join(ROOT, 'temp_backups/med_map_kt5_ypres_zoom.png');
fs.mkdirSync(path.dirname(OUT_SVG), { recursive: true });
fs.mkdirSync(path.dirname(OUT_PNG), { recursive: true });

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeBox(minLon, minLat, maxLon, maxLat) {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [[[minLon, minLat], [minLon, maxLat], [maxLon, maxLat], [maxLon, minLat], [minLon, minLat]]],
    },
  };
}

function smoothLine(pts, tension = 0.22) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  if (pts.length === 2) {
    return `${d}L${pts[1][0].toFixed(1)},${pts[1][1].toFixed(1)}`;
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
    const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
    const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
    const cp2y = p2[1] - (p3[1] - p1[1]) * tension;
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

function smoothClosed(pts, tension = 0.22) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
    const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
    const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
    const cp2y = p2[1] - (p3[1] - p1[1]) * tension;
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
}

function redCross(cx, cy, r = 9) {
  const w = r * 0.42;
  const l = r * 0.72;
  return `<g>
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="#ffffff" stroke="#dc2626" stroke-width="2.1"/>
    <rect x="${(cx - l).toFixed(1)}" y="${(cy - w / 2).toFixed(1)}" width="${(l * 2).toFixed(1)}" height="${w.toFixed(1)}" fill="#dc2626"/>
    <rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - l).toFixed(1)}" width="${w.toFixed(1)}" height="${(l * 2).toFixed(1)}" fill="#dc2626"/>
  </g>`;
}

function buildYpresZoomSvg() {
  const countries10m = loadCountries10m();
  const bbox = [2.56, 50.762, 3.095, 50.958];
  const fitGeo = makeBox(bbox[0], bbox[1], bbox[2], bbox[3]);

  const proj = d3Geo.geoMercator().fitExtent([[0, MAP_TOP], [W, MAP_BOT]], fitGeo);
  const geoPath = d3Geo.geoPath(proj);
  const pt = (lon, lat) => proj([lon, lat]).map((v) => Math.round(v * 10) / 10);

  // Extract Belgium & France 1:10m features (complete continental fill, no blank sea on land!)
  const belFeat = countries10m.features.find((f) => f.properties && (f.properties.ADM0_A3 === 'BEL' || f.properties.ISO_A3 === 'BEL'));
  const fraFeat = countries10m.features.find((f) => f.properties && (f.properties.ADM0_A3 === 'FRA' || f.properties.ISO_A3 === 'FRA'));
  if (!belFeat || !fraFeat) {
    throw new Error('Could not find BEL or FRA in ne_10m_countries.geojson');
  }

  // Approximate German-held high ground polygon (east of Salient, ~40–60m ridge crest)
  const germanZoneGeo = [
    [2.888, 50.965], [2.928, 50.945], [2.936, 50.916], [2.976, 50.888],
    [2.982, 50.850], [2.948, 50.822], [2.905, 50.785], [2.906, 50.750],
    [3.130, 50.750], [3.130, 50.965],
  ];

  // Elevated Ridge Crest contours (Flanders clay hills overlooking Ypres: Passchendaele -> Broodseinde -> Hooge -> Hill 60 -> Wytschaete)
  const ridgeOuter = [
    [2.950, 50.948], [3.010, 50.942], [3.072, 50.920], [3.068, 50.870],
    [3.042, 50.820], [2.990, 50.782], [2.940, 50.758], [2.875, 50.766],
    [2.886, 50.800], [2.926, 50.825], [2.966, 50.852], [2.962, 50.886],
    [2.936, 50.916],
  ];
  const ridgeCore = [
    [2.985, 50.930], [3.042, 50.912], [3.040, 50.878], [3.012, 50.842],
    [2.966, 50.820], [2.926, 50.790], [2.906, 50.774], [2.898, 50.794],
    [2.938, 50.823], [2.978, 50.850], [2.986, 50.882], [2.972, 50.910],
  ];

  // Flooded / Waterlogged Shell-Crater Clay Belt around Ypres Salient
  const mudBelt = [
    [2.852, 50.914], [2.898, 50.922], [2.934, 50.912], [2.968, 50.884],
    [2.974, 50.850], [2.942, 50.822], [2.898, 50.792], [2.868, 50.808],
    [2.896, 50.838], [2.912, 50.864], [2.888, 50.888],
  ];

  // 1915–Jul 1916 Stabilised British Frontline through Ypres Salient
  const frontLine = [
    [2.858, 50.962], [2.868, 50.936], [2.884, 50.918], [2.918, 50.912],
    [2.964, 50.884], [2.972, 50.850], [2.936, 50.822], [2.892, 50.785],
    [2.896, 50.756],
  ];

  // Yser / Ieperlee Canal (Ypres -> Boezinge -> Steenstraat -> NW to Diksmuide hospital barge route)
  const yserCanal = [
    [2.882, 50.856], [2.874, 50.873], [2.861, 50.896], [2.848, 50.918],
    [2.845, 50.942], [2.846, 50.968],
  ];

  // Main Evacuation Rail & Road Corridor (Poperinghe / Hazebrouck -> Brandhoek -> Vlamertinghe -> Ypres -> Menin Rd)
  const railLine = [
    [2.540, 50.849], [2.625, 50.851], [2.705, 50.839], [2.728, 50.852],
    [2.788, 50.848], [2.825, 50.852], [2.875, 50.849],
  ];
  const meninRoad = [
    [2.885, 50.850], [2.922, 50.848], [2.968, 50.850], [3.012, 50.842],
    [3.070, 50.826],
  ];
  const canalBargeArrow = [
    [2.845, 50.930], [2.838, 50.950],
  ];

  // Exact WGS84 anchor points
  const pYpres = pt(2.885, 50.851);
  const pHellfire = pt(2.918, 50.848);
  const pHooge = pt(2.972, 50.850);
  const pPassch = pt(3.021, 50.900);
  const pLangemark = pt(2.918, 50.912);
  const pHill60 = pt(2.933, 50.824);
  const pMessines = pt(2.896, 50.780);
  const pBrandhoek = pt(2.790, 50.848);
  const pVlamert = pt(2.825, 50.855);
  const pPoperinghe = pt(2.727, 50.856);
  const pLijss = pt(2.704, 50.832);
  const pCanalMid = pt(2.852, 50.902);

  // Scale bar: 5 km at 50.85°N
  // 1 deg lon at 50.85°N = 111.32 * cos(50.85°) = 70.29 km -> 10 km = 0.14227 deg lon
  const sb0 = pt(2.585, 50.780);
  const sb5 = pt(2.585 + 0.07113, 50.780);
  const sb10 = pt(2.585 + 0.14227, 50.780);
  const sbW5 = Math.round(sb5[0] - sb0[0]);
  const sbW10 = Math.round(sb10[0] - sb0[0]);

  const dBel = cleanPath(geoPath(belFeat), 0.35);
  const dFra = cleanPath(geoPath(fraFeat), 0.35);
  const dGerman = smoothLine(germanZoneGeo.map(([lo, la]) => pt(lo, la)), 0.12) + ' Z';
  const dRidgeOuter = smoothClosed(ridgeOuter.map(([lo, la]) => pt(lo, la)), 0.22);
  const dRidgeCore = smoothClosed(ridgeCore.map(([lo, la]) => pt(lo, la)), 0.22);
  const dMud = smoothClosed(mudBelt.map(([lo, la]) => pt(lo, la)), 0.22);
  const dFront = smoothLine(frontLine.map(([lo, la]) => pt(lo, la)), 0.20);
  const dCanal = smoothLine(yserCanal.map(([lo, la]) => pt(lo, la)), 0.20);
  const dRail = smoothLine(railLine.map(([lo, la]) => pt(lo, la)), 0.16);
  const dMenin = smoothLine(meninRoad.map(([lo, la]) => pt(lo, la)), 0.16);

  // Slight north-arrow offset for barge exit
  const pCanalArrow = pt(2.845, 50.946);
  const pWestExit = pt(2.576, 50.849);

  // Check Belgium-France border line drawn cleanly between belFeat & fraFeat
  const p = [];
  p.push(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="ypres-title ypres-desc">
  <title id="ypres-title">Zoomed-In Ypres Salient and Flanders Medical Evacuation Sector (1914–1918)</title>
  <desc id="ypres-desc">Detailed historical GIS map of the Ypres Salient showing the three-sided German-held high ground ridge (Langemark, Passchendaele, Hooge, Hill 60, Messines), the flooded clay mud belt inside the Salient, Ypres cellar Regimental Aid Posts, Menin Road and Hellfire Corner, the Yser Canal barge route north-west, and railhead Casualty Clearing Stations at Brandhoek, Poperinghe and Lijssenthoek (7–10 miles west) feeding Base Hospitals and Channel ports.</desc>
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.5px; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 21.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.8px; font-weight: 800; fill: #e0f2fe; letter-spacing: 0.7px; }
      .zone-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.6px; font-weight: 900; letter-spacing: 1.5px; paint-order: stroke fill; stroke: rgba(255,255,255,0.88); stroke-width: 3.6px; stroke-linejoin: round; }
      .ridge-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.4px; font-style: italic; font-weight: 700; fill: #7c2d12; paint-order: stroke fill; stroke: rgba(254,226,226,0.92); stroke-width: 3.2px; stroke-linejoin: round; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 13.0px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.95); stroke-width: 3.6px; stroke-linejoin: round; }
      .call-h { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 13.2px; font-weight: 800; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.8px; stroke-linejoin: round; }
      .call-s { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.4px; font-weight: 700; fill: #334155; paint-order: stroke fill; stroke: rgba(255,255,255,0.96); stroke-width: 3.4px; stroke-linejoin: round; }
      .scale-txt { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.0px; font-weight: 800; fill: #0f172a; }
    ]]></style>
    <clipPath id="ypres-clip"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}"/></clipPath>
    <pattern id="mud-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
      <line x1="0" y1="0" x2="0" y2="12" stroke="#92400e" stroke-width="1.4" stroke-opacity="0.22"/>
    </pattern>
    <marker id="arr-west" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
      <path d="M 0 1 L 9 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
    <marker id="arr-canal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 9 5 L 0 9 z" fill="#0f766e"/>
    </marker>
    <filter id="cs" x="-6%" y="-6%" width="114%" height="118%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.2" flood-color="#0f172a" flood-opacity="0.16"/>
    </filter>
  </defs>

  <g clip-path="url(#ypres-clip)">
    <!-- Complete continental fill (zero blank sea inside land!) -->
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#eef2f6"/>
    ${dFra ? `<path d="${dFra}" fill="#efe9dc" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="8,4" stroke-linejoin="round"/>` : ''}
    ${dBel ? `<path d="${dBel}" fill="#f6f1e6" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="8,4" stroke-linejoin="round"/>` : ''}

    <!-- British-Held Rear Evacuation Zone (cool pale blue wash west of frontline) -->
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#dbeafe" fill-opacity="0.18"/>

    <!-- German-Held Zone (East of Salient) -->
    <path d="${dGerman}" fill="#fecdd3" fill-opacity="0.52"/>

    <!-- Ridge Contours: German High Ground Wrapping 3 Sides of Ypres -->
    <path d="${dRidgeOuter}" fill="#fca5a5" fill-opacity="0.34" stroke="#b91c1c" stroke-width="1.1" stroke-dasharray="4,3"/>
    <path d="${dRidgeCore}" fill="#f87171" fill-opacity="0.28" stroke="#991b1b" stroke-width="1.2"/>

    <!-- Flooded Flanders Clay Mud Belt inside the Salient -->
    <path d="${dMud}" fill="url(#mud-hatch)" stroke="#92400e" stroke-width="1.2" stroke-dasharray="5,3"/>

    <!-- Yser / Ieperlee Canal (hospital barge route NW) -->
    <path d="${dCanal}" fill="none" stroke="#ffffff" stroke-width="8.5" stroke-linecap="round"/>
    <path d="${dCanal}" fill="none" stroke="#0f766e" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M${pCanalArrow[0]},${pCanalArrow[1]} L${(pCanalArrow[0] - 2).toFixed(1)},${(pCanalArrow[1] - 24).toFixed(1)}" fill="none" stroke="#0f766e" stroke-width="4.2" marker-end="url(#arr-canal)"/>

    <!-- Evacuation Rail Corridor (Ypres -> Brandhoek -> Poperinghe -> Base Hospitals) -->
    <path d="${dRail}" fill="none" stroke="#ffffff" stroke-width="7.0" stroke-linecap="round"/>
    <path d="${dRail}" fill="none" stroke="#1d4ed8" stroke-width="4.2" stroke-dasharray="10,6" stroke-linecap="round"/>
    <line x1="${(pWestExit[0] + 68).toFixed(1)}" y1="${pWestExit[1]}" x2="${(pWestExit[0] + 10).toFixed(1)}" y2="${pWestExit[1]}" stroke="#1d4ed8" stroke-width="4.4" marker-end="url(#arr-west)"/>

    <!-- Menin Road (shell-swept supply & stretcher approach east of Ypres) -->
    <path d="${dMenin}" fill="none" stroke="#78350f" stroke-width="3.6" stroke-linecap="round"/>
    <path d="${dMenin}" fill="none" stroke="#fde68a" stroke-width="1.6" stroke-dasharray="6,4"/>

    <!-- Stabilised Frontline Trench (1915–Jul 1916) -->
    <path d="${dFront}" fill="none" stroke="#ffffff" stroke-width="7.6" stroke-linecap="round"/>
    <path d="${dFront}" fill="none" stroke="#be123c" stroke-width="4.6" stroke-linecap="round"/>

    <!-- Subtle Graticule ticks (clean edge context) -->
    <g fill="#475569" font-family="Inter,Arial,sans-serif" font-size="10.2" font-weight="700" style="paint-order:stroke fill;stroke:rgba(255,255,255,0.92);stroke-width:3px;">
      <text x="${(pt(2.60, 50.95)[0] + 10).toFixed(1)}" y="${MAP_TOP + 15}" text-anchor="middle">2.60°E</text>
      <text x="${pt(2.80, 50.95)[0]}" y="${MAP_TOP + 15}" text-anchor="middle">2.80°E</text>
      <text x="${pt(3.00, 50.95)[0]}" y="${MAP_TOP + 15}" text-anchor="middle">3.00°E</text>
    </g>

    <!-- Soft zone watermarks -->
    <text data-check-box="1" x="155" y="138" text-anchor="middle" class="zone-lbl" fill="#1e3a8a">BRITISH REAR ZONE</text>
    <text data-check-box="1" x="155" y="156" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:11px;font-weight:700;fill:#475569;paint-order:stroke fill;stroke:rgba(255,255,255,0.9);stroke-width:3px;">Belgium · Behind Main Frontline</text>
    <text data-check-box="1" x="975" y="132" text-anchor="middle" class="zone-lbl" fill="#9f1239">GERMAN-HELD</text>
    <text data-check-box="1" x="975" y="150" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:11px;font-weight:700;fill:#881337;paint-order:stroke fill;stroke:rgba(255,255,255,0.85);stroke-width:3px;">High Ground (40–60 m)</text>
    <text data-check-box="1" x="88" y="426" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:11.6px;font-weight:800;fill:#64748b;letter-spacing:2px;paint-order:stroke fill;stroke:rgba(255,255,255,0.88);stroke-width:3px;">FRANCE</text>

    <!-- West rail exit badge -->
    <g data-check-box="1" filter="url(#cs)">
      <rect x="14" y="294" width="222" height="44" rx="5" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.6"/>
      <text x="125" y="313" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:11.8px;font-weight:800;fill:#1e3a8a;">← AMBULANCE TRAINS WEST</text>
      <text x="125" y="329" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:10.8px;font-weight:700;fill:#334155;">To Boulogne, Calais &amp; Étaples Base</text>
    </g>

    <!-- Key Site Markers -->
    <!-- Ypres -->
    <circle cx="${pYpres[0]}" cy="${pYpres[1]}" r="9.5" fill="#991b1b" stroke="#ffffff" stroke-width="2.4"/>
    <text data-check-box="1" x="${(pYpres[0] - 10).toFixed(1)}" y="${(pYpres[1] - 16).toFixed(1)}" text-anchor="end" class="city-lbl" fill="#7f1d1d">YPRES</text>

    <!-- Vlamertinghe & Menin Rd dots -->
    <circle cx="${pVlamert[0]}" cy="${pVlamert[1]}" r="4.5" fill="#334155" stroke="#ffffff" stroke-width="1.4"/>
    <circle cx="${pHellfire[0]}" cy="${pHellfire[1]}" r="5.5" fill="#b45309" stroke="#ffffff" stroke-width="1.6"/>
    <circle cx="${pHooge[0]}" cy="${pHooge[1]}" r="4.8" fill="#991b1b" stroke="#ffffff" stroke-width="1.4"/>
    <circle cx="${pLangemark[0]}" cy="${pLangemark[1]}" r="4.6" fill="#991b1b" stroke="#ffffff" stroke-width="1.4"/>
    <circle cx="${pPassch[0]}" cy="${pPassch[1]}" r="5.5" fill="#991b1b" stroke="#ffffff" stroke-width="1.6"/>
    <circle cx="${pHill60[0]}" cy="${pHill60[1]}" r="5.2" fill="#991b1b" stroke="#ffffff" stroke-width="1.5"/>
    <circle cx="${pMessines[0]}" cy="${pMessines[1]}" r="4.8" fill="#991b1b" stroke="#ffffff" stroke-width="1.4"/>

    <!-- CCS Red Cross Hubs (7–10 mi west of Ypres!) -->
    ${redCross(pBrandhoek[0], pBrandhoek[1], 9.5)}
    ${redCross(pLijss[0], pLijss[1], 9.5)}
    <circle cx="${pPoperinghe[0]}" cy="${pPoperinghe[1]}" r="5.2" fill="#1e3a8a" stroke="#ffffff" stroke-width="1.6"/>

    <!-- 6 Crisp, Non-Overlapping Numbered Callouts -->
    <!-- 1. Ypres Cellar RAPs -->
    <line x1="${pYpres[0]}" y1="${(pYpres[1] + 10).toFixed(1)}" x2="545" y2="412" stroke="#991b1b" stroke-width="1.7" stroke-dasharray="4,3"/>
    <g data-check-box="1">
      <text x="538" y="424" text-anchor="end" class="call-h" fill="#991b1b">① Ypres Cellar RAPs (200 yds–1 mi)</text>
      <text x="538" y="440" text-anchor="end" class="call-s">Bandaging &amp; morphine only — flooded &amp; shelled</text>
    </g>

    <!-- 2. Menin Road & Hellfire Corner (lifted clear of brown road east of Hooge!) -->
    <line x1="${(pHellfire[0] + 4).toFixed(1)}" y1="${(pHellfire[1] - 4).toFixed(1)}" x2="812" y2="294" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4,3"/>
    <g data-check-box="1">
      <text x="818" y="294" text-anchor="start" class="call-h" fill="#92400e">② Menin Rd &amp; Hellfire Corner</text>
      <text x="818" y="310" text-anchor="start" class="call-s">Main road east · constant shellfire</text>
      <text x="818" y="324" text-anchor="start" class="call-s">(Hooge Crater · Sanctuary Wood)</text>
    </g>

    <!-- 3. Passchendaele & Langemark Clay Mud -->
    <line x1="${(pPassch[0] - 6).toFixed(1)}" y1="${(pPassch[1] - 1).toFixed(1)}" x2="808" y2="196" stroke="#991b1b" stroke-width="1.6" stroke-dasharray="4,3"/>
    <g data-check-box="1">
      <text x="802" y="198" text-anchor="end" class="call-h" fill="#991b1b">③ Passchendaele Ridge</text>
      <text x="802" y="214" text-anchor="end" class="call-s">Smashed drains · glue-like clay mud</text>
      <text x="802" y="228" text-anchor="end" class="call-s">trapped 6-ft stretchers (4–6 hr hauls)</text>
    </g>
    <text data-check-box="1" x="${(pLangemark[0] - 9).toFixed(1)}" y="${(pLangemark[1] + 4).toFixed(1)}" text-anchor="end" class="ridge-lbl">Langemark (1915 gas)</text>

    <!-- 4. Hill 60 & Messines Ridge -->
    <line x1="${(pHill60[0] + 6).toFixed(1)}" y1="${(pHill60[1] + 2).toFixed(1)}" x2="812" y2="438" stroke="#7f1d1d" stroke-width="1.7" stroke-dasharray="4,3"/>
    <g data-check-box="1">
      <text x="818" y="436" text-anchor="start" class="call-h" fill="#7f1d1d">④ Hill 60 &amp; Messines Ridge</text>
      <text x="818" y="452" text-anchor="start" class="call-s">German view down into Ypres Salient</text>
      <text x="818" y="466" text-anchor="start" class="call-s">trench foot, gas gangrene &amp; mines</text>
    </g>

    <!-- 5. Yser Canal Hospital Barges NW (leader clears Langemark cleanly!) -->
    <line x1="${(pCanalMid[0] - 8).toFixed(1)}" y1="${(pCanalMid[1] + 22).toFixed(1)}" x2="482" y2="168" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="4,3"/>
    <g data-check-box="1">
      <text x="476" y="144" text-anchor="end" class="call-h" fill="#0f766e">⑤ Yser Canal Barges (NW)</text>
      <text x="476" y="160" text-anchor="end" class="call-s">Smooth, bump-free travel for severe</text>
      <text x="476" y="174" text-anchor="end" class="call-s">skull, spine &amp; chest wounds</text>
    </g>

    <!-- 6. Brandhoek, Poperinghe & Lijssenthoek CCS (7–10 mi W) — leaders terminate cleanly BELOW text! -->
    <line x1="${pBrandhoek[0]}" y1="${(pBrandhoek[1] - 11).toFixed(1)}" x2="395" y2="238" stroke="#1e3a8a" stroke-width="1.5" stroke-dasharray="4,3"/>
    <line x1="${pPoperinghe[0]}" y1="${(pPoperinghe[1] - 6).toFixed(1)}" x2="345" y2="238" stroke="#1e3a8a" stroke-width="1.5" stroke-dasharray="4,3"/>
    <g data-check-box="1">
      <text x="336" y="200" text-anchor="middle" class="call-h" fill="#1e3a8a">⑥ Railhead CCS Hubs (7–10 mi W)</text>
      <text x="336" y="216" text-anchor="middle" class="call-s">Brandhoek · Poperinghe · Lijssenthoek</text>
      <text x="336" y="230" text-anchor="middle" class="call-s">Urgent surgery moved forward here!</text>
    </g>
    <text data-check-box="1" x="${(pPoperinghe[0] - 8).toFixed(1)}" y="${(pPoperinghe[1] - 9).toFixed(1)}" text-anchor="end" class="call-s" fill="#1e3a8a">Poperinghe</text>
    <text data-check-box="1" x="${(pLijss[0] - 12).toFixed(1)}" y="${(pLijss[1] + 24).toFixed(1)}" text-anchor="end" class="call-s" fill="#991b1b">Lijssenthoek CCS</text>
    <text data-check-box="1" x="${(pBrandhoek[0] + 12).toFixed(1)}" y="${(pBrandhoek[1] + 24).toFixed(1)}" text-anchor="start" class="call-s" fill="#991b1b">Brandhoek CCS</text>

    <!-- Scale Bar & North Arrow (Clean Lower-Left) -->
    <g data-check-box="1" filter="url(#cs)">
      <rect x="14" y="472" width="${sbW10 + 78}" height="52" rx="5" fill="#ffffff" fill-opacity="0.96" stroke="#94a3b8" stroke-width="1.2"/>
      <g transform="translate(38, 496)">
        <polygon points="0,-13 6,6 0,2" fill="#0f172a"/>
        <polygon points="0,-13 -6,6 0,2" fill="#94a3b8" stroke="#0f172a" stroke-width="0.7"/>
        <text x="0" y="18" text-anchor="middle" class="scale-txt">N</text>
      </g>
      <line x1="58" y1="480" x2="58" y2="516" stroke="#cbd5e1" stroke-width="1.1"/>
      <rect x="68" y="499" width="${sbW5}" height="7" fill="#0f172a" stroke="#0f172a" stroke-width="0.9"/>
      <rect x="${68 + sbW5}" y="499" width="${sbW10 - sbW5}" height="7" fill="#ffffff" stroke="#0f172a" stroke-width="0.9"/>
      <text x="68" y="492" text-anchor="middle" class="scale-txt">0</text>
      <text x="${68 + sbW5}" y="492" text-anchor="middle" class="scale-txt">5</text>
      <text x="${68 + sbW10}" y="492" text-anchor="middle" class="scale-txt">10 km</text>
      <text x="${68 + Math.round(sbW10 / 2)}" y="518" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:9.8px;font-weight:700;fill:#475569;">(≈ 6.2 miles)</text>
    </g>
  </g>

  <!-- Crisp Dark Header Band (y=0..56, ZERO bottom takeaway bar!) -->
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text data-check-box="1" x="18" y="20" class="hdr-eyebrow">HISTORYSTEP · WESTERN FRONT SECTOR ZOOM (BELGIUM &amp; FLANDERS)</text>
  <text data-check-box="1" x="18" y="45" class="hdr-title">The Ypres Salient: High Ground, Mud &amp; Evacuation Hubs (1914–18)</text>
  <rect x="928" y="13" width="134" height="30" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/>
  <text data-check-box="1" x="995" y="33" text-anchor="middle" class="hdr-pill">YPRES · 1914–18</text>

  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" fill="none" stroke="#0f172a" stroke-width="1.5"/>
</svg>`);

  return p.join('\n');
}

(async () => {
  const svg = buildYpresZoomSvg();
  fs.writeFileSync(OUT_SVG, svg, 'utf8');
  console.log(`Wrote ${OUT_SVG} (${(svg.length / 1024).toFixed(1)} KB)`);
  const res = await verifyAndScreenshotSvg(OUT_SVG, OUT_PNG, W, H);
  console.log('verifyAndScreenshotSvg:', JSON.stringify(res, null, 2));
})();
