/**
 * Deterministic 1040x688 d3-geo GIS Historical Atlas Compiler (90°-rotated full-page plate)
 * Paper 1 (Option 11): Medicine in Britain & Western Front (1914–18)
 * Full-Page British Sector of the Western Front + Built-In Ypres Salient Zoom Inset (p. 33)
 *   -> public/images/edexcel_medicine/maps/med_map_kt5_western_front_rotated_atlas_1914_18.svg
 *   -> 2x PNG: temp_backups/med_map_kt5_wf_rotated_p33.png
 *
 * Uses Natural Earth 1:10m coastlines (complete continental fills, zero external raster maps).
 * Sized 1040×688 for rotated full-page display on 8.625×11.25 in KDP Bleed interior (9.5–11.5 pt print text!).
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

const W = 1040;
const H = 688;
const MAP_TOP = 60;
const MAP_BOT = 588;
const MAP_H = MAP_BOT - MAP_TOP;

const OUT_SVG = path.join(ROOT, 'public/images/edexcel_medicine/maps/med_map_kt5_western_front_rotated_atlas_1914_18.svg');
const OUT_PNG = path.join(ROOT, 'temp_backups/med_map_kt5_wf_rotated_p33.png');
fs.mkdirSync(path.dirname(OUT_SVG), { recursive: true });
fs.mkdirSync(path.dirname(OUT_PNG), { recursive: true });

function buildRotatedWfMapSvg() {
  const countries10m = loadCountries10m();
  const bbox = [0.65, 49.55, 4.45, 51.40];
  const fitGeo = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [[[bbox[0], bbox[1]], [bbox[0], bbox[3]], [bbox[2], bbox[3]], [bbox[2], bbox[1]], [bbox[0], bbox[1]]]],
    },
  };
  const proj = d3Geo.geoMercator().fitExtent([[0, MAP_TOP], [W, MAP_BOT]], fitGeo);
  const geoPath = d3Geo.geoPath(proj);
  const pt = (lon, lat) => proj([lon, lat]).map((v) => Math.round(v * 10) / 10);

  const keepCodes = new Set(['GBR', 'FRA', 'BEL', 'NLD', 'DEU', 'LUX']);
  const landFeats = countries10m.features.filter((f) => keepCodes.has(f.properties?.ADM0_A3 || f.properties?.ISO_A3));

  const frontLine = [
    [2.712, 51.176], [2.753, 51.132], [2.855, 51.035], [2.878, 50.918], [2.918, 50.912],
    [2.972, 50.850], [2.936, 50.822], [2.892, 50.785], [2.915, 50.685], [2.835, 50.605],
    [2.805, 50.530], [2.808, 50.457], [2.788, 50.380], [2.815, 50.291], [2.705, 50.165],
    [2.680, 50.082], [2.695, 50.005], [2.775, 49.945], [2.820, 49.820], [2.960, 49.600],
    [3.120, 49.490],
  ];
  const hindLine = [
    [2.815, 50.291], [2.980, 50.210], [3.170, 50.155], [3.245, 49.885], [3.380, 49.650],
  ];
  const germanOccPoly = [
    ...frontLine,
    [5.8, 49.49], [5.8, 51.65], [2.712, 51.65], [2.712, 51.176],
  ];
  const smooth = (coords) => {
    const pts = coords.map(([lo, la]) => pt(lo, la));
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L${pts[i][0]},${pts[i][1]}`;
    }
    return d;
  };
  const dFront = smooth(frontLine);
  const dHind = smooth(hindLine);
  const dOcc = smooth(germanOccPoly) + ' Z';

  const cross = (a, b) => {
    const [x1, y1] = pt(a[0], a[1]);
    const [x2, y2] = pt(b[0], b[1]);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - 14;
    return `M${x1},${y1} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2},${y2}`;
  };

  const pYpres = pt(2.885, 50.851);
  const pArras = pt(2.778, 50.291);
  const pSomme = pt(2.685, 50.045);
  const pCambrai = pt(3.235, 50.176);
  const pCalais = pt(1.858, 50.951);
  const pBoulogne = pt(1.613, 50.726);
  const pEtaples = pt(1.640, 50.514);
  const pDover = pt(1.313, 51.128);
  const pFolkestone = pt(1.169, 51.079);
  const pBrussels = pt(4.352, 50.850);
  const pLille = pt(3.057, 50.629);
  const pAmiens = pt(2.296, 49.894);

  // Built-in Ypres Salient Zoom Inset (lower-left English Channel / coast corner)
  const inX = 18;
  const inY = 342;
  const inW = 310;
  const inH = 228;
  const yBox = [2.62, 50.77, 3.07, 50.95];
  const yProj = d3Geo.geoMercator().fitExtent([[inX + 8, inY + 32], [inX + inW - 8, inY + inH - 12]], {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [[[yBox[0], yBox[1]], [yBox[0], yBox[3]], [yBox[2], yBox[3]], [yBox[2], yBox[1]], [yBox[0], yBox[1]]]],
    },
  });
  const yp = (lo, la) => yProj([lo, la]).map((v) => Math.round(v * 10) / 10);
  const yFront = [[2.858, 50.96], [2.878, 50.92], [2.918, 50.912], [2.968, 50.88], [2.972, 50.85], [2.936, 50.822], [2.892, 50.785], [2.896, 50.75]].map(([lo, la]) => yp(lo, la));
  const yRidge = [[2.96, 50.94], [3.04, 50.91], [3.05, 50.85], [2.99, 50.79], [2.91, 50.76], [2.89, 50.79], [2.94, 50.825], [2.975, 50.85], [2.97, 50.89], [2.93, 50.915]];
  const yCanal = [[2.885, 50.854], [2.866, 50.888], [2.848, 50.924], [2.846, 50.962]].map(([lo, la]) => yp(lo, la));
  const yRail = [[2.62, 50.852], [2.71, 50.840], [2.73, 50.852], [2.79, 50.848], [2.88, 50.850]].map(([lo, la]) => yp(lo, la));
  const lineD = (arr) => 'M' + arr.map((p) => p.join(',')).join(' L');

  // Scale bar: 50 km at 50.5°N (1 deg lon ≈ 70.8 km -> 50 km ≈ 0.706 deg)
  const sb0 = pt(3.55, 49.68);
  const sb50 = pt(3.55 + 0.706, 49.68);
  const sbW = Math.round(sb50[0] - sb0[0]);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="wf-rot-title wf-rot-desc">
  <title id="wf-rot-title">British Sector of the Western Front and Ypres Salient Inset (1914–1918)</title>
  <desc id="wf-rot-desc">Rotated full-page historical GIS map showing England, the English Channel, base hospital ports at Calais, Boulogne and Étaples, the German-occupied zone, the 1914–16 frontline and 1917 Hindenburg Line, the four exam battles (Ypres, Arras, Somme, Cambrai), and an inset zoom of the Ypres Salient.</desc>
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
    ]]></style>
    <clipPath id="wf-clip"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}"/></clipPath>
    <clipPath id="cont-land-clip">
      ${landFeats.filter((f) => (f.properties?.ADM0_A3 || f.properties?.ISO_A3) !== 'GBR').map((f) => {
        const d = cleanPath(geoPath(f), 0.35);
        return d ? `<path d="${d}"/>` : '';
      }).join('\n      ')}
    </clipPath>
    <clipPath id="yp-in-clip"><rect x="${inX}" y="${inY + 26}" width="${inW}" height="${inH - 26}" rx="4"/></clipPath>
  </defs>

  <g clip-path="url(#wf-clip)">
    <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_H}" fill="#CBE7F9"/>
    ${landFeats.map((f) => {
      const code = f.properties?.ADM0_A3 || f.properties?.ISO_A3;
      const d = cleanPath(geoPath(f), 0.35);
      const fill = code === 'GBR' ? '#EDE8DC' : code === 'NLD' ? '#E5E7EB' : '#F6F1E6';
      return d ? `<path d="${d}" fill="${fill}" stroke="#94A3B8" stroke-width="1.4" stroke-linejoin="round"/>` : '';
    }).join('\n    ')}

    <!-- German-Occupied Zone (East of frontline, clipped cleanly to continental land!) -->
    <path d="${dOcc}" clip-path="url(#cont-land-clip)" fill="#FECDD3" fill-opacity="0.48"/>

    <!-- Cross-Channel Hospital Ship Lifelines -->
    <path d="${cross([1.313, 51.128], [1.858, 50.951])}" fill="none" stroke="#1D4ED8" stroke-width="3.2" stroke-dasharray="7,5"/>
    <path d="${cross([1.169, 51.079], [1.613, 50.726])}" fill="none" stroke="#1D4ED8" stroke-width="3.2" stroke-dasharray="7,5"/>

    <!-- Hindenburg Line 1917 & Main Frontline 1914–16 -->
    <path d="${dHind}" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <path d="${dHind}" fill="none" stroke="#B45309" stroke-width="3.5" stroke-dasharray="9,5" stroke-linecap="round"/>
    <path d="${dFront}" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round"/>
    <path d="${dFront}" fill="none" stroke="#BE123C" stroke-width="5.0" stroke-linecap="round"/>

    <!-- Water & Country Labels -->
    <text x="112" y="218" text-anchor="middle" style="font-family:Georgia,serif;font-style:italic;font-size:18px;font-weight:700;fill:#0369A1;">English Channel</text>
    <text x="148" y="106" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:13.5px;font-weight:900;fill:#475569;letter-spacing:2px;">ENGLAND</text>
    <text x="530" y="542" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:15px;font-weight:900;fill:#64748B;letter-spacing:2.5px;">FRANCE</text>
    <text x="875" y="292" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:14.5px;font-weight:900;fill:#9F1239;letter-spacing:2px;">GERMAN-OCCUPIED</text>
    <text x="875" y="312" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:13px;font-weight:700;fill:#881337;">Belgium &amp; NE France</text>

    <!-- Port & City Dots -->
    ${[[pDover, 'Dover', -10, -4, 'end'], [pFolkestone, 'Folkestone', -10, 14, 'end'], [pBrussels, 'Brussels', -10, 5, 'end'], [pLille, 'Lille', 10, 6, 'start'], [pAmiens, 'Amiens', -10, 6, 'end']].map(([[x, y], nm, dx, dy, anc]) => `
      <circle cx="${x}" cy="${y}" r="4.5" fill="#1E293B" stroke="#fff" stroke-width="1.6"/>
      <text data-check-box="1" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anc}" style="font-family:Inter,Arial,sans-serif;font-size:13.5px;font-weight:800;fill:#1E293B;paint-order:stroke fill;stroke:rgba(255,255,255,0.92);stroke-width:3.5px;">${nm}</text>`).join('')}

    <!-- Base Hospital Coastal Ports (Red Cross Badges) -->
    ${[[pCalais, 'Calais', 12, 4, 'start'], [pBoulogne, 'Boulogne', -13, 5, 'end'], [pEtaples, 'Étaples', -13, 5, 'end']].map(([[x, y], nm, dx, dy, anc]) => `
      <circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#1D4ED8" stroke-width="2.4"/>
      <rect x="${x - 5}" y="${y - 1.6}" width="10" height="3.2" fill="#DC2626"/>
      <rect x="${x - 1.6}" y="${y - 5}" width="3.2" height="10" fill="#DC2626"/>
      <text data-check-box="1" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anc}" style="font-family:Inter,Arial,sans-serif;font-size:13.5px;font-weight:800;fill:#1E3A8A;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:3.8px;">${nm} Base</text>`).join('')}

    <!-- 4 EXAM BATTLES -->
    <circle cx="${pYpres[0]}" cy="${pYpres[1]}" r="13" fill="#991B1B" stroke="#fff" stroke-width="2.8"/>
    <text x="${pYpres[0]}" y="${pYpres[1] + 5}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:14px;font-weight:900;fill:#fff;">1</text>
    <line x1="${pYpres[0] + 13}" y1="${pYpres[1] - 6}" x2="730" y2="148" stroke="#991B1B" stroke-width="2.2" stroke-dasharray="5,3"/>
    <text data-check-box="1" x="738" y="142" style="font-family:Inter,Arial,sans-serif;font-size:15.5px;font-weight:900;fill:#991B1B;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:4px;">1. Ypres (1914–17)</text>
    <text data-check-box="1" x="738" y="160" style="font-family:Inter,Arial,sans-serif;font-size:13px;font-weight:700;fill:#334155;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:3.5px;">Clay mud · Apr 1915 gas</text>

    <circle cx="${pArras[0]}" cy="${pArras[1]}" r="13" fill="#6D28D9" stroke="#fff" stroke-width="2.8"/>
    <text x="${pArras[0]}" y="${pArras[1] + 5}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:14px;font-weight:900;fill:#fff;">2</text>
    <line x1="${pArras[0] - 13}" y1="${pArras[1] + 2}" x2="534" y2="394" stroke="#6D28D9" stroke-width="2.2" stroke-dasharray="5,3"/>
    <text data-check-box="1" x="526" y="392" text-anchor="end" style="font-family:Inter,Arial,sans-serif;font-size:15px;font-weight:900;fill:#6D28D9;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:4px;">2. Arras (Apr 1917)</text>
    <text data-check-box="1" x="526" y="409" text-anchor="end" style="font-family:Inter,Arial,sans-serif;font-size:12.6px;font-weight:700;fill:#334155;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:3.5px;">700-bed chalk tunnels</text>

    <circle cx="${pSomme[0]}" cy="${pSomme[1]}" r="13" fill="#B45309" stroke="#fff" stroke-width="2.8"/>
    <text x="${pSomme[0]}" y="${pSomme[1] + 5}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:14px;font-weight:900;fill:#fff;">3</text>
    <line x1="${pSomme[0] - 12}" y1="${pSomme[1] + 4}" x2="508" y2="462" stroke="#B45309" stroke-width="2.2" stroke-dasharray="5,3"/>
    <text data-check-box="1" x="502" y="458" text-anchor="end" style="font-family:Inter,Arial,sans-serif;font-size:14.2px;font-weight:900;fill:#92400E;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:4px;">3. Somme (Jul 1916)</text>
    <text data-check-box="1" x="502" y="475" text-anchor="end" style="font-family:Inter,Arial,sans-serif;font-size:12.4px;font-weight:700;fill:#334155;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:3.5px;">57,470 Day-1 casualties</text>

    <circle cx="${pCambrai[0]}" cy="${pCambrai[1]}" r="13" fill="#0F766E" stroke="#fff" stroke-width="2.8"/>
    <text x="${pCambrai[0]}" y="${pCambrai[1] + 5}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:14px;font-weight:900;fill:#fff;">4</text>
    <line x1="${pCambrai[0] + 13}" y1="${pCambrai[1] + 4}" x2="778" y2="404" stroke="#0F766E" stroke-width="2.2" stroke-dasharray="5,3"/>
    <text data-check-box="1" x="786" y="400" style="font-family:Inter,Arial,sans-serif;font-size:15.5px;font-weight:900;fill:#0F766E;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:4px;">4. Cambrai (Nov 1917)</text>
    <text data-check-box="1" x="786" y="418" style="font-family:Inter,Arial,sans-serif;font-size:13px;font-weight:700;fill:#334155;paint-order:stroke fill;stroke:rgba(255,255,255,0.95);stroke-width:3.5px;">1st stored blood bank (22 units)</text>

    <!-- BUILT-IN YPRES SALIENT ZOOM INSET (Lower-Left) -->
    <rect x="${inX}" y="${inY}" width="${inW}" height="${inH}" rx="6" fill="#FFFFFF" stroke="#14233C" stroke-width="2.4"/>
    <rect x="${inX}" y="${inY}" width="${inW}" height="28" rx="4" fill="#14233C"/>
    <text x="${inX + 12}" y="${inY + 19}" style="font-family:Inter,Arial,sans-serif;font-size:11.5px;font-weight:800;fill:#FDE68A;letter-spacing:0.6px;">INSET · YPRES SALIENT (ZOOM)</text>
    <g clip-path="url(#yp-in-clip)">
      <rect x="${inX}" y="${inY + 26}" width="${inW}" height="${inH - 26}" fill="#F6F1E6"/>
      <path d="${lineD(yRidge.map(([lo, la]) => yp(lo, la)))} Z" fill="#FCA5A5" fill-opacity="0.55" stroke="#991B1B" stroke-width="1.2"/>
      <path d="${lineD(yCanal)}" fill="none" stroke="#0F766E" stroke-width="4.2"/>
      <path d="${lineD(yRail)}" fill="none" stroke="#1D4ED8" stroke-width="3.2" stroke-dasharray="6,4"/>
      <path d="${lineD(yFront)}" fill="none" stroke="#BE123C" stroke-width="4.0"/>
      <circle cx="${yp(2.885, 50.851)[0]}" cy="${yp(2.885, 50.851)[1]}" r="6.5" fill="#991B1B" stroke="#fff" stroke-width="1.8"/>
      <circle cx="${yp(2.790, 50.848)[0]}" cy="${yp(2.790, 50.848)[1]}" r="5.5" fill="#1D4ED8" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${yp(2.704, 50.832)[0]}" cy="${yp(2.704, 50.832)[1]}" r="5.5" fill="#1D4ED8" stroke="#fff" stroke-width="1.5"/>
      <text data-check-box="1" x="${yp(2.885, 50.851)[0] - 8}" y="${yp(2.885, 50.851)[1] + 22}" text-anchor="end" style="font-family:Inter,Arial,sans-serif;font-size:11.5px;font-weight:900;fill:#7F1D1D;">Ypres RAP</text>
      <text data-check-box="1" x="${yp(2.790, 50.848)[0]}" y="${yp(2.790, 50.848)[1] - 13}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:10.5px;font-weight:800;fill:#1E3A8A;">Brandhoek CCS</text>
      <text data-check-box="1" x="${yp(2.704, 50.832)[0] - 4}" y="${yp(2.704, 50.832)[1] + 19}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:10.5px;font-weight:800;fill:#1E3A8A;">Lijssenthoek</text>
      <text data-check-box="1" x="${yp(3.01, 50.86)[0]}" y="${yp(3.01, 50.86)[1]}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:10.5px;font-weight:800;fill:#991B1B;">High</text>
      <text data-check-box="1" x="${yp(3.01, 50.86)[0]}" y="${yp(3.01, 50.86)[1] + 14}" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:10.5px;font-weight:800;fill:#991B1B;">Ground</text>
      <text data-check-box="1" x="${yp(2.845, 50.93)[0] - 10}" y="${yp(2.845, 50.93)[1] + 4}" text-anchor="end" style="font-family:Inter,Arial,sans-serif;font-size:10px;font-weight:800;fill:#0F766E;">Yser Canal ↑</text>
      <text x="${inX + 12}" y="${inY + inH - 14}" style="font-family:Inter,Arial,sans-serif;font-size:10.5px;font-weight:700;fill:#334155;">← Rail west (7–10 mi to CCS hubs)</text>
    </g>

    <!-- North Arrow + 50 km Scale Bar (Lower-Right) -->
    <g transform="translate(815, 520)">
      <rect x="0" y="0" width="${sbW + 76}" height="48" rx="6" fill="#fff" fill-opacity="0.96" stroke="#94A3B8" stroke-width="1.3"/>
      <g transform="translate(24, 24)">
        <polygon points="0,-13 6,6 0,2" fill="#0F172A"/>
        <polygon points="0,-13 -6,6 0,2" fill="#94A3B8"/>
        <text x="0" y="18" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:10px;font-weight:800;fill:#0F172A;">N</text>
      </g>
      <rect x="46" y="25" width="${sbW}" height="8" fill="#0F172A"/>
      <text x="46" y="18" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:11.5px;font-weight:800;fill:#0F172A;">0</text>
      <text x="${46 + sbW}" y="18" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:11.5px;font-weight:800;fill:#0F172A;">50 km</text>
    </g>
  </g>

  <!-- Crisp Header Bar -->
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#14233C"/>
  <rect x="0" y="${MAP_TOP}" width="${W}" height="3.5" fill="#C9932F"/>
  <text x="20" y="23" style="font-family:Inter,Arial,sans-serif;font-size:11.5px;font-weight:800;fill:#FDE68A;letter-spacing:1.3px;">FULL-PAGE WESTERN FRONT ATLAS · TURN BOOK 90° CLOCKWISE TO READ</text>
  <text x="20" y="47" style="font-family:Lora,Georgia,serif;font-size:21px;font-weight:700;fill:#FFFFFF;">British Sector of the Western Front &amp; Ypres Salient Inset (1914–18)</text>
  <rect x="894" y="14" width="128" height="31" rx="6" fill="#223656" stroke="#93C5FD" stroke-width="1.3"/>
  <text x="958" y="34" text-anchor="middle" style="font-family:Inter,Arial,sans-serif;font-size:12.5px;font-weight:800;fill:#E0F2FE;">1914 – 1918</text>

  <!-- Bottom Legend + 4-Battle Summary Strip -->
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${H - MAP_BOT}" fill="#FAF7F0"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#14233C" stroke-width="2"/>
  <g transform="translate(18, ${MAP_BOT + 14})" style="font-family:Inter,Arial,sans-serif;font-size:12.2px;font-weight:700;fill:#1E293B;">
    <line x1="0" y1="8" x2="26" y2="8" stroke="#BE123C" stroke-width="5"/><text x="34" y="12">Frontline Trench (1914–16)</text>
    <line x1="238" y1="8" x2="264" y2="8" stroke="#B45309" stroke-width="3.5" stroke-dasharray="7,4"/><text x="272" y="12">Hindenburg Line (1917)</text>
    <line x1="456" y1="8" x2="482" y2="8" stroke="#0F766E" stroke-width="4"/><text x="490" y="12">Yser Canal Barges</text>
    <line x1="646" y1="8" x2="672" y2="8" stroke="#1D4ED8" stroke-width="3.2" stroke-dasharray="6,4"/><text x="680" y="12">Trains / Hospital Ships → UK</text>
    <rect x="886" y="1" width="18" height="14" rx="2" fill="#FECDD3" stroke="#9F1239" stroke-width="1"/><text x="912" y="12">German Zone</text>
  </g>
  <g transform="translate(18, ${MAP_BOT + 44})" style="font-family:Inter,Arial,sans-serif;font-size:12.2px;fill:#0F172A;">
    <rect x="0" y="0" width="242" height="44" rx="5" fill="#fff" stroke="#E5E7EB"/><rect x="0" y="0" width="5" height="44" rx="2" fill="#991B1B"/><text x="12" y="18" font-weight="800" fill="#991B1B">1. Ypres (Clay Mud)</text><text x="12" y="35" font-size="11.2" fill="#334155">Trench foot, gas gangrene &amp; 1915 gas</text>
    <rect x="254" y="0" width="242" height="44" rx="5" fill="#fff" stroke="#E5E7EB"/><rect x="254" y="0" width="5" height="44" rx="2" fill="#6D28D9"/><text x="266" y="18" font-weight="800" fill="#6D28D9">2. Arras (Dry Chalk)</text><text x="266" y="35" font-size="11.2" fill="#334155">700-bed underground cave hospital</text>
    <rect x="508" y="0" width="242" height="44" rx="5" fill="#fff" stroke="#E5E7EB"/><rect x="508" y="0" width="5" height="44" rx="2" fill="#B45309"/><text x="520" y="18" font-weight="800" fill="#92400E">3. Somme (Open Field)</text><text x="520" y="35" font-size="11.2" fill="#334155">57,470 Day-1 toll swamped triage</text>
    <rect x="762" y="0" width="242" height="44" rx="5" fill="#fff" stroke="#E5E7EB"/><rect x="762" y="0" width="5" height="44" rx="2" fill="#0F766E"/><text x="774" y="18" font-weight="800" fill="#0F766E">4. Cambrai (Tanks)</text><text x="774" y="35" font-size="11.2" fill="#334155">Nov 1917 first stored blood bank</text>
  </g>
</svg>`;
}

(async () => {
  const svg = buildRotatedWfMapSvg();
  fs.writeFileSync(OUT_SVG, svg, 'utf8');
  console.log(`Wrote ${OUT_SVG} (${(svg.length / 1024).toFixed(1)} KB)`);
  const res = await verifyAndScreenshotSvg(OUT_SVG, OUT_PNG, W, H);
  console.log('verifyAndScreenshotSvg:', JSON.stringify(res, null, 2));
})();
