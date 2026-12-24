/**
 * scripts/generate_british_america_trailer_maps.cjs
 *
 * Compiles 3 bespoke borderless 1600x900 d3-geo archival-parchment cinema maps
 * for the British America (1713–83) Gen-2 Unit Trailer:
 *   1. ba_trailer_map_1713.{svg,webp} — 12 coastal colonies, New France, Indigenous Nations, Spanish Florida
 *   2. ba_trailer_map_1763.{svg,webp} — France erased, Proclamation Line, Pontiac / Fort Detroit, Spanish Louisiana
 *   3. ba_trailer_map_1783.{svg,webp} — United States vs British North America, Loyalist exiles, Indigenous lands exposed
 *
 * Exact shared projection & bounding box across all 3 maps for seamless trailer continuity.
 * Zero navy headers, zero exam stamps, zero bottom bars — pure museum/cinema cartography.
 */
const fs = require('fs');
const path = require('path');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');
const sharp = require('sharp');
const puppeteer = require('puppeteer');
const { cleanPath, rewindForD3 } = require('./gis_atlas_helper.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'british_america', 'maps');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/8f4ea930-1efd-4a7c-ada9-90374f6d8bbe/scratch/trailer_maps_qa';
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(QA_DIR, { recursive: true });

const world10Topo = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8')
);
const countries10Raw = topojson.feature(world10Topo, world10Topo.objects.countries);
const countries10 = rewindForD3({
  type: 'FeatureCollection',
  features: countries10Raw.features.filter((f) => {
    const n = f.properties && f.properties.name;
    // Skip known upstream Natural Earth inverted micro-island ring (Maldives covers 37.7 sr)
    return n !== 'Maldives' && d3Geo.geoArea(f) < 6;
  }),
});

const W = 1600;
const H = 900;

function geoBox(west, south, east, north) {
  return {
    type: 'Polygon',
    coordinates: [
      [
        [west, south],
        [west, north],
        [east, north],
        [east, south],
        [west, south],
      ],
    ],
  };
}

// Shared projection & bbox across all 3 cinema maps
const BBOX = geoBox(-96.5, 24.5, -55.0, 51.5);
const PROJ = d3Geo
  .geoConicConformal()
  .parallels([30, 45])
  .rotate([77, 0])
  .fitExtent([[0, 0], [W, H]], BBOX);
PROJ.clipExtent([[-80, -80], [W + 80, H + 80]]);
const PATH_GEN = d3Geo.geoPath(PROJ);

// Smooth closed ring with Chaikin subdivision so Great Lakes look organic & crisp
function smoothClosedRing(coords, iterations = 1) {
  let pts = coords.slice();
  if (
    pts.length > 2 &&
    pts[0][0] === pts[pts.length - 1][0] &&
    pts[0][1] === pts[pts.length - 1][1]
  ) {
    pts.pop();
  }
  for (let it = 0; it < iterations; it++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      next.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
      next.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    pts = next;
  }
  pts.push(pts[0]);
  return pts;
}

// High-accuracy multi-vertex Great Lakes (25–35+ verts after smoothing)
const GREAT_LAKES_RAW = [
  // Lake Superior
  [
    [-92.1, 46.78], [-91.6, 47.05], [-91.0, 47.35], [-90.2, 47.78], [-89.5, 48.02],
    [-88.8, 48.32], [-88.3, 48.62], [-87.5, 48.82], [-86.8, 48.72], [-86.2, 48.45],
    [-85.8, 47.95], [-85.2, 47.62], [-84.7, 47.18], [-84.45, 46.72], [-84.62, 46.48],
    [-85.15, 46.52], [-85.85, 46.66], [-86.48, 46.45], [-87.15, 46.48], [-87.65, 46.62],
    [-88.05, 46.92], [-88.35, 47.25], [-88.9, 47.12], [-89.55, 46.88], [-90.2, 46.72],
    [-90.85, 46.86], [-91.45, 46.76], [-92.1, 46.78],
  ],
  // Lake Michigan
  [
    [-87.58, 41.62], [-87.68, 42.02], [-87.84, 42.45], [-87.88, 42.95], [-87.76, 43.5],
    [-87.58, 44.08], [-87.38, 44.58], [-87.12, 45.12], [-86.78, 45.55], [-86.28, 45.82],
    [-85.72, 45.95], [-85.15, 45.88], [-84.76, 45.78], [-84.95, 45.42], [-85.32, 45.12],
    [-85.56, 44.78], [-85.98, 44.52], [-86.28, 44.12], [-86.46, 43.62], [-86.38, 43.08],
    [-86.24, 42.58], [-86.42, 42.08], [-86.75, 41.72], [-87.18, 41.6], [-87.58, 41.62],
  ],
  // Lake Huron (incl. Georgian Bay)
  [
    [-84.72, 45.82], [-84.22, 46.02], [-83.55, 46.15], [-82.85, 46.18], [-82.05, 46.05],
    [-81.32, 45.95], [-80.58, 45.78], [-80.02, 45.35], [-79.82, 44.82], [-80.08, 44.48],
    [-80.65, 44.56], [-81.18, 44.88], [-81.48, 45.22], [-81.65, 44.82], [-81.72, 44.28],
    [-81.98, 43.62], [-82.42, 43.02], [-82.62, 43.42], [-82.72, 43.92], [-83.12, 44.08],
    [-83.58, 43.78], [-83.88, 43.68], [-83.62, 44.12], [-83.35, 44.58], [-83.42, 45.05],
    [-83.78, 45.45], [-84.28, 45.66], [-84.72, 45.82],
  ],
  // Lake Erie
  [
    [-83.45, 41.68], [-83.12, 41.92], [-82.62, 42.06], [-82.05, 42.22], [-81.35, 42.42],
    [-80.65, 42.65], [-79.95, 42.78], [-79.35, 42.86], [-78.88, 42.88], [-79.05, 42.58],
    [-79.48, 42.34], [-80.08, 42.12], [-80.68, 41.96], [-81.38, 41.78], [-81.95, 41.52],
    [-82.48, 41.42], [-82.95, 41.5], [-83.45, 41.68],
  ],
  // Lake Ontario
  [
    [-79.82, 43.28], [-79.55, 43.62], [-79.15, 43.82], [-78.52, 43.95], [-77.82, 44.02],
    [-77.12, 44.12], [-76.48, 44.16], [-76.12, 43.96], [-76.22, 43.62], [-76.62, 43.46],
    [-77.22, 43.32], [-77.88, 43.28], [-78.52, 43.32], [-79.18, 43.25], [-79.82, 43.28],
  ],
];

const GREAT_LAKES_FC = {
  type: 'FeatureCollection',
  features: GREAT_LAKES_RAW.map((ring) => ({
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [smoothClosedRing(ring, 1)] },
  })),
};

// Key rivers for historical-geographic storytelling
const RIVERS = {
  stLawrence: [
    [-76.35, 44.12], [-75.55, 44.52], [-74.75, 45.0], [-73.58, 45.5], [-72.55, 46.32],
    [-71.22, 46.81], [-70.25, 47.28], [-69.1, 47.92], [-67.8, 48.72], [-66.3, 49.2],
  ],
  mississippi: [
    [-95.2, 47.2], [-94.2, 46.2], [-93.2, 44.95], [-92.0, 44.1], [-91.2, 43.0],
    [-90.6, 41.6], [-91.3, 40.3], [-90.2, 38.62], [-89.5, 37.8], [-89.15, 37.0],
    [-89.55, 36.1], [-90.05, 35.14], [-90.6, 34.1], [-91.1, 33.2], [-91.2, 32.3],
    [-91.55, 31.25], [-91.2, 30.45], [-90.1, 29.95], [-89.3, 29.25],
  ],
  ohio: [
    [-79.99, 40.44], [-80.65, 40.25], [-81.55, 39.25], [-82.55, 38.45], [-83.55, 38.65],
    [-84.5, 39.1], [-85.75, 38.25], [-86.8, 37.88], [-87.6, 37.92], [-88.5, 37.15],
    [-89.15, 37.0],
  ],
  hudson: [
    [-73.92, 43.25], [-73.75, 42.65], [-73.92, 41.95], [-73.98, 41.25], [-74.01, 40.71],
  ],
  allegheny: [
    [-79.99, 40.44], [-79.55, 40.82], [-79.32, 41.45], [-79.15, 42.05],
  ],
  savannah: [
    [-81.09, 32.08], [-81.6, 32.8], [-82.0, 33.48], [-82.8, 34.18],
  ],
};

// Palette (museum-grade warm archival parchment)
const PAL = {
  ocean: '#cddde8',
  oceanEdge: '#b7cedf',
  graticule: '#afc5d6',
  land: '#f0e6d2',
  coast: '#7d6e55',
  border: '#b8a88d',
  lakeShore: '#6e93ad',
  river: '#5b84a1',
  britain: '#b84a39',
  britainStroke: '#7f2f22',
  france: '#4a739c',
  franceStroke: '#315170',
  indig: '#7b9468',
  indigStroke: '#4c633c',
  spain: '#c99636',
  spainStroke: '#8d651d',
  us: '#335482',
  usStroke: '#213a5d',
  goldDash: '#9c6b12',
  goldBright: '#d4a024',
  appalachian: '#6b4e31',
  ink: '#1f2429',
  muted: '#4a5562',
  cartoucheBg: 'rgba(248, 242, 228, 0.94)',
  cartoucheBorder: '#7d6e55',
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Compute crisp landmass SVG paths once
const LAND_PATHS_D = countries10.features
  .map((f) => cleanPath(PATH_GEN(f), 1.1))
  .filter(Boolean);

const ALL_LAND_CLIP = LAND_PATHS_D.map((d) => `<path d="${d}"/>`).join('');

const BASE_LAND_SVG = countries10.features
  .map((f) => {
    const d = cleanPath(PATH_GEN(f), 1.1);
    if (!d) return '';
    return `<path d="${d}" fill="${PAL.land}" stroke="none"/>`;
  })
  .join('');

const COASTLINE_SVG = countries10.features
  .map((f) => {
    const d = cleanPath(PATH_GEN(f), 1.1);
    if (!d) return '';
    return `<path d="${d}" fill="none" stroke="${PAL.coast}" stroke-width="1.05" stroke-linejoin="round" opacity="0.88"/>`;
  })
  .join('');

const GRAT_D = cleanPath(PATH_GEN(d3Geo.geoGraticule().step([5, 5])()), 1.5);

function drawGreatLakes() {
  return GREAT_LAKES_FC.features
    .map((f) => {
      const d = cleanPath(PATH_GEN(f), 0.7);
      return d
        ? `<path d="${d}" fill="${PAL.ocean}" stroke="${PAL.lakeShore}" stroke-width="1.4" stroke-linejoin="round"/>`
        : '';
    })
    .join('');
}

function drawRivers() {
  return Object.entries(RIVERS)
    .map(([name, coords]) => {
      const d = cleanPath(PATH_GEN({ type: 'LineString', coordinates: coords }), 0.7);
      const sw = name === 'stLawrence' || name === 'mississippi' ? 2.4 : 1.7;
      return d
        ? `<path d="${d}" fill="none" stroke="${PAL.river}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="0.82"/>`
        : '';
    })
    .join('');
}

function polyTint(coords, fill, opacity = 0.38, stroke = '', strokeWidth = 1.4, dash = '') {
  const geo = rewindForD3({ type: 'Polygon', coordinates: [coords] });
  const d = cleanPath(PATH_GEN(geo), 0.8);
  if (!d) return '';
  const st = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}"` : '';
  const da = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${st}${da}/>`;
}

function routePath(coords, color, width = 3.2, dash = '', markerId = '') {
  const d = cleanPath(PATH_GEN({ type: 'LineString', coordinates: coords }), 0.65);
  if (!d) return '';
  const da = dash ? ` stroke-dasharray="${dash}"` : '';
  const mk = markerId ? ` marker-end="url(#${markerId})"` : '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${da}${mk}/>`;
}

function pill(x, y, text, opts = {}) {
  const fsPx = opts.fontSize || 16.5;
  const sub = opts.sub || '';
  const subFs = opts.subFontSize || 12.2;
  const padX = opts.padX || 12;
  const padY = opts.padY || 6;
  const w =
    opts.w ||
    Math.max(
      Math.round(text.length * fsPx * 0.59 + padX * 2),
      sub ? Math.round(sub.length * subFs * 0.56 + padX * 2) : 0
    );
  const h = sub ? Math.round(fsPx + subFs + padY * 2 + 5) : Math.round(fsPx + padY * 2 + 2);
  const bg = opts.bg || 'rgba(252, 248, 238, 0.94)';
  const stroke = opts.stroke || '#6b5e4b';
  const color = opts.color || PAL.ink;
  const sw = opts.strokeWidth || 1.4;
  const rx = opts.rx ?? 4;
  const titleY = sub ? y - subFs * 0.42 + 1 : y + fsPx * 0.34;
  const subEl = sub
    ? `<text x="${x.toFixed(1)}" y="${(y + fsPx * 0.62 + 1).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${subFs}" font-weight="400" fill="${PAL.muted}">${esc(sub)}</text>`
    : '';
  return `<g data-check-box="1" data-label="${esc(text)}">
    <rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="${rx}" fill="${bg}" stroke="${stroke}" stroke-width="${sw}" filter="url(#pill-shadow)"/>
    <text x="${x.toFixed(1)}" y="${titleY.toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fsPx}" font-weight="700" fill="${color}">${esc(text)}</text>
    ${subEl}
  </g>`;
}

function pinAndLabel(lon, lat, label, dx = 0, dy = -22, opts = {}) {
  const pt = PROJ([lon, lat]);
  if (!pt) return '';
  const px = pt[0];
  const py = pt[1];
  const lx = px + dx;
  const ly = py + dy;
  const dotColor = opts.dotColor || opts.stroke || PAL.britain;
  const r = opts.r || 6.0;
  const leader =
    Math.hypot(dx, dy) > 20
      ? `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${opts.leaderColor || '#52493b'}" stroke-width="1.35" stroke-dasharray="3,2.5" opacity="0.88"/>`
      : '';
  const dot = `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r + 1.8}" fill="rgba(255,252,245,0.92)"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${dotColor}" stroke="#fffdf7" stroke-width="1.8"/>`;
  return `${leader}${dot}${pill(lx, ly, label, opts)}`;
}

function regionLabel(lon, lat, text, opts = {}) {
  const pt = PROJ([lon, lat]);
  if (!pt) return '';
  const fsPx = opts.fontSize || 19;
  const color = opts.color || '#3e3a32';
  const ls = opts.letterSpacing ?? 3.2;
  const italic = opts.italic ? ' font-style="italic"' : '';
  const rot = opts.rotate ? ` transform="rotate(${opts.rotate} ${pt[0].toFixed(1)} ${pt[1].toFixed(1)})"` : '';
  const halo = opts.halo === false ? '' : ` stroke="rgba(248,242,228,0.82)" stroke-width="4" paint-order="stroke" stroke-linejoin="round"`;
  const sub = opts.sub
    ? `<text x="${pt[0].toFixed(1)}" y="${(pt[1] + fsPx * 0.96).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${opts.subSize || 14}" font-weight="600" letter-spacing="0.4" fill="${color}" opacity="0.92"${halo}>${esc(opts.sub)}</text>`
    : '';
  return `<g${rot} opacity="${opts.opacity ?? 0.88}">
    <text x="${pt[0].toFixed(1)}" y="${pt[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"${italic} font-size="${fsPx}" font-weight="700" letter-spacing="${ls}" fill="${color}"${halo}>${esc(text)}</text>
    ${sub}
  </g>`;
}

function compassRose(cx, cy, r = 34) {
  return `<g transform="translate(${cx},${cy})" opacity="0.88">
    <circle r="${r + 4}" fill="rgba(248,242,228,0.72)" stroke="#7d6e55" stroke-width="1"/>
    <circle r="${r}" fill="none" stroke="#7d6e55" stroke-width="1.2"/>
    <polygon points="0,${-r + 4} 5.5,0 0,4 -5.5,0" fill="#7f2f22"/>
    <polygon points="0,${r - 4} 5.5,0 0,-4 -5.5,0" fill="#5b5346"/>
    <polygon points="${r - 4},0 0,4.5 -4,0 0,-4.5" fill="#7d6e55" opacity="0.72"/>
    <polygon points="${-r + 4},0 0,4.5 4,0 0,-4.5" fill="#7d6e55" opacity="0.72"/>
    <text y="${-r - 8}" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="700" fill="#1f2429">N</text>
  </g>`;
}

function cartouche({ eyebrow, yearTitle, subtitle, swatches }) {
  // Open bottom-right Atlantic safe zone: x: 1120..1460, y: 615..785 (stay inside 1100..1490, 600..810)
  const cx = 1122;
  const cy = 608;
  const cw = 344;
  const ch = 178;
  const swatchSvg = swatches
    .map((sw, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = cx + 22 + col * 160;
      const sy = cy + 114 + row * 26;
      const mark =
        sw.type === 'line'
          ? `<line x1="${sx}" y1="${sy + 7}" x2="${sx + 22}" y2="${sy + 7}" stroke="${sw.color}" stroke-width="3.5" ${sw.dash ? `stroke-dasharray="${sw.dash}"` : ''}/>`
          : `<rect x="${sx}" y="${sy + 1}" width="18" height="12" rx="2" fill="${sw.color}" fill-opacity="${sw.opacity ?? 0.52}" stroke="${sw.stroke || '#5a4e3c'}" stroke-width="1"/>`;
      return `${mark}<text x="${sx + 26}" y="${sy + 11}" font-family="Georgia, 'Times New Roman', serif" font-size="12.4" font-weight="700" fill="#2c2822">${esc(sw.label)}</text>`;
    })
    .join('');

  return `<g data-check-box="1" data-label="CARTOUCHE" filter="url(#pill-shadow)">
    <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="4" fill="${PAL.cartoucheBg}" stroke="${PAL.cartoucheBorder}" stroke-width="2"/>
    <rect x="${cx + 6}" y="${cy + 6}" width="${cw - 12}" height="${ch - 12}" rx="2" fill="none" stroke="#9e8e72" stroke-width="0.9"/>
    <text x="${cx + cw / 2}" y="${cy + 31}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="11.2" font-weight="700" letter-spacing="2.2" fill="#7f2f22">${esc(eyebrow)}</text>
    <text x="${cx + cw / 2}" y="${cy + 65}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="25.5" font-weight="700" fill="#1f2429">${esc(yearTitle)}</text>
    <text x="${cx + cw / 2}" y="${cy + 88}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="12.8" fill="#4f483e">${esc(subtitle)}</text>
    <line x1="${cx + 26}" y1="${cy + 101}" x2="${cx + cw - 26}" y2="${cy + 101}" stroke="#a89a81" stroke-width="0.9"/>
    ${swatchSvg}
  </g>`;
}

function wrapCinemaSvg({ id, title, territoriesSvg, overlaySvg, cartoucheSvg, compassPos }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">
  <style>
    svg g { opacity: 1 !important; }
  </style>
  <defs>
    <radialGradient id="ocean-grad-${id}" cx="52%" cy="48%" r="68%">
      <stop offset="0%" stop-color="#d7e6f0"/>
      <stop offset="72%" stop-color="#c9dbe7"/>
      <stop offset="100%" stop-color="#b4cada"/>
    </radialGradient>
    <radialGradient id="vignette-${id}" cx="50%" cy="50%" r="66%">
      <stop offset="68%" stop-color="rgba(45,35,22,0)"/>
      <stop offset="100%" stop-color="rgba(45,35,22,0.16)"/>
    </radialGradient>
    <filter id="pill-shadow" x="-12%" y="-18%" width="124%" height="145%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.2" flood-color="#2b2116" flood-opacity="0.18"/>
    </filter>
    <clipPath id="land-clip-${id}">
      ${ALL_LAND_CLIP}
    </clipPath>
    <marker id="arr-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e3a5f"/>
    </marker>
    <marker id="arr-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f5c43"/>
    </marker>
    <marker id="arr-purp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#6b2e73"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ocean-grad-${id})"/>
  <path d="${GRAT_D}" fill="none" stroke="${PAL.graticule}" stroke-width="0.7" opacity="0.58"/>

  <!-- Complete Natural Earth landmasses -->
  ${BASE_LAND_SVG}

  <!-- Historical territory washes clipped razor-sharp to exact coastlines -->
  <g clip-path="url(#land-clip-${id})">
    ${territoriesSvg}
  </g>

  <!-- Crisp coastlines + inland Great Lakes + major rivers -->
  ${COASTLINE_SVG}
  ${drawGreatLakes()}
  ${drawRivers()}

  <!-- Decorative subtle compass rose -->
  ${compassRose(compassPos[0], compassPos[1], 32)}

  <!-- Routes, borders, pins & labels -->
  ${overlaySvg}

  <!-- Engraved Atlantic cartouche -->
  ${cartoucheSvg}

  <!-- Soft archival edge patina -->
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#vignette-${id})" pointer-events="none"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// Shared historical geographic polygons (clipped to land-clip!)
// ---------------------------------------------------------------------------
// Appalachian ridge spine (south-to-north)
const APPALACHIAN_SPINE = [
  [-84.5, 34.4], [-83.4, 35.1], [-82.5, 35.9], [-81.3, 36.9], [-80.1, 37.9],
  [-79.1, 38.8], [-78.2, 39.7], [-77.1, 40.5], [-75.7, 41.3], [-74.3, 42.1],
  [-73.3, 43.0], [-72.1, 44.1], [-70.5, 45.2], [-69.1, 45.8],
];

// 1713: 12 British coastal colonies (NO Georgia yet — stops near Savannah River ~32.1°N)
const POLY_1713_BRITISH_12 = [
  [-66.5, 45.5], [-67.5, 44.5], [-69.2, 43.5], [-70.0, 41.2], [-73.2, 39.8],
  [-74.6, 37.0], [-75.0, 34.5], [-78.2, 32.5], [-80.8, 31.85], [-81.6, 32.55],
  [-82.4, 33.4], [-83.2, 34.25], [-83.8, 34.9], [-82.5, 35.9], [-81.3, 36.9],
  [-80.1, 37.9], [-79.1, 38.8], [-78.2, 39.7], [-77.1, 40.5], [-75.7, 41.3],
  [-74.3, 42.1], [-73.3, 43.0], [-72.1, 44.1], [-70.5, 45.2], [-68.0, 46.2],
  [-66.5, 45.5],
];

// 1713: British Acadia (mainland Nova Scotia, ceded 1713) & Newfoundland — Cape Breton / Louisbourg stays French!
const POLY_1713_BRITISH_ACADIA = [
  [-66.6, 44.0], [-65.0, 43.0], [-61.3, 44.2], [-61.3, 45.65], [-62.5, 46.2],
  [-64.5, 46.3], [-66.6, 45.4], [-66.6, 44.0],
];
const POLY_1713_NEWFOUNDLAND = [
  [-59.8, 46.2], [-51.5, 46.2], [-51.5, 52.8], [-59.8, 52.8], [-59.8, 46.2],
];

// 1713: New France (extends past top map edge; includes Cape Breton / Louisbourg, excludes Newfoundland & mainland NS)
const POLY_1713_NEW_FRANCE = [
  [-112.0, 62.0], [-59.8, 62.0], [-59.8, 51.5], [-60.5, 47.4], [-58.8, 45.8],
  [-61.3, 45.65], [-61.3, 46.3], [-64.5, 46.2], [-66.6, 45.5], [-68.0, 46.2],
  [-70.5, 45.2], [-72.1, 44.1], [-73.3, 43.0], [-74.3, 42.1], [-75.7, 41.3],
  [-76.8, 41.9], [-79.2, 42.2], [-81.0, 41.2], [-83.8, 40.5], [-86.8, 39.6],
  [-89.5, 39.2], [-91.5, 39.8], [-94.0, 42.0], [-112.0, 46.0], [-112.0, 62.0],
];

// 1713: Sovereign Indigenous Nations interior (west of Appalachians, south of Great Lakes, north of Florida)
const POLY_1713_INDIGENOUS = [
  [-84.5, 34.4], [-83.2, 34.25], [-82.4, 33.4], [-81.6, 32.55], [-80.8, 31.85],
  [-82.0, 30.85], [-85.2, 30.85], [-89.5, 30.6], [-93.2, 30.8], [-94.0, 42.0],
  [-91.5, 39.8], [-89.5, 39.2], [-86.8, 39.6], [-83.8, 40.5], [-81.0, 41.2],
  [-79.2, 42.2], [-76.8, 41.9], [-75.7, 41.3], [-77.1, 40.5], [-78.2, 39.7],
  [-79.1, 38.8], [-80.1, 37.9], [-81.3, 36.9], [-82.5, 35.9], [-83.4, 35.1],
  [-84.5, 34.4],
];

// 1713: Spanish Florida & Gulf edge
const POLY_1713_SPANISH_FLORIDA = [
  [-89.5, 30.85], [-82.0, 30.85], [-80.6, 30.85], [-79.2, 29.0], [-79.2, 23.0],
  [-84.5, 23.0], [-89.5, 28.5], [-89.5, 30.85],
];

// 1763: British Thirteen Colonies + Nova Scotia/Quebec/Florida (east of Proclamation Line = richer crimson)
const POLY_1763_BRITISH_EAST = [
  [-66.5, 45.5], [-67.5, 44.5], [-69.2, 43.5], [-70.0, 41.2], [-73.2, 39.8],
  [-74.6, 37.0], [-75.0, 34.5], [-78.2, 32.5], [-80.5, 30.6], [-84.5, 34.4],
  [-83.4, 35.1], [-82.5, 35.9], [-81.3, 36.9], [-80.1, 37.9], [-79.1, 38.8],
  [-78.2, 39.7], [-77.1, 40.5], [-75.7, 41.3], [-74.3, 42.1], [-73.3, 43.0],
  [-72.1, 44.1], [-70.5, 45.2], [-69.1, 45.8], [-66.5, 45.5],
];

const POLY_1763_BRITISH_CANADA = [
  [-96.0, 62.0], [-48.0, 62.0], [-48.0, 42.0], [-66.0, 42.0], [-66.5, 45.5],
  [-69.1, 45.8], [-70.5, 45.2], [-72.1, 44.1], [-73.3, 43.0], [-74.3, 42.1],
  [-75.7, 41.3], [-78.5, 42.5], [-82.8, 43.8], [-88.0, 46.5], [-94.2, 46.5],
  [-96.0, 52.0], [-96.0, 62.0],
];

// 1763: British Indian Reserve (ceded by France, closed to settlers west of 1763 line; meets Florida at 30.9°N)
const POLY_1763_INDIAN_RESERVE = [
  [-84.5, 34.4], [-80.5, 30.9], [-89.6, 30.9], [-91.4, 30.9],
  [-91.55, 31.25], [-91.1, 33.2], [-90.05, 35.14], [-89.15, 37.0],
  [-90.2, 38.62], [-91.3, 40.3], [-91.2, 43.0], [-93.2, 44.95], [-94.2, 46.5],
  [-88.0, 46.5], [-82.8, 43.8], [-78.5, 42.5], [-75.7, 41.3], [-77.1, 40.5],
  [-78.2, 39.7], [-79.1, 38.8], [-80.1, 37.9], [-81.3, 36.9], [-82.5, 35.9],
  [-83.4, 35.1], [-84.5, 34.4],
];

const POLY_1763_BRITISH_FLORIDA = [
  [-89.6, 30.9], [-80.5, 30.9], [-79.2, 29.0], [-79.2, 23.0], [-84.5, 23.0],
  [-89.6, 28.5], [-89.6, 30.9],
];

// 1763 & 1783: Spanish Louisiana (west of Mississippi River, extending cleanly past left edge)
const POLY_SPANISH_LOUISIANA = [
  [-116.0, 62.0], [-96.0, 62.0], [-96.0, 52.0], [-94.2, 46.5], [-93.2, 44.95],
  [-92.0, 44.1], [-91.2, 43.0], [-90.6, 41.6], [-91.3, 40.3], [-90.2, 38.62],
  [-89.5, 37.8], [-89.15, 37.0], [-89.55, 36.1], [-90.05, 35.14], [-90.6, 34.1],
  [-91.1, 33.2], [-91.2, 32.3], [-91.55, 31.25], [-91.2, 30.45], [-90.1, 29.95],
  [-89.3, 29.25], [-89.3, 22.0], [-116.0, 22.0], [-116.0, 62.0],
];

// 1783: United States (east of Mississippi, south of Great Lakes/St Lawrence, north of 31°N Florida)
const POLY_1783_USA = [
  [-67.0, 45.2], [-69.2, 43.5], [-70.0, 41.2], [-73.2, 39.8], [-74.6, 37.0],
  [-75.0, 34.5], [-78.2, 32.5], [-80.5, 30.7], [-81.4, 30.72], [-84.8, 30.72],
  [-85.0, 31.0], [-91.5, 31.0], [-91.2, 32.3], [-91.1, 33.2], [-90.6, 34.1],
  [-90.05, 35.14], [-89.55, 36.1], [-89.15, 37.0], [-89.5, 37.8], [-90.2, 38.62],
  [-91.3, 40.3], [-90.6, 41.6], [-91.2, 43.0], [-92.0, 44.1], [-93.2, 44.95],
  [-94.5, 47.0], [-91.0, 47.4], [-88.0, 47.5], [-84.2, 46.2], [-82.5, 44.0],
  [-82.4, 42.3], [-79.0, 42.9], [-76.2, 44.2], [-74.7, 45.0], [-71.5, 45.0],
  [-69.0, 46.8], [-67.0, 46.5], [-67.0, 45.2],
];

// 1783: British North America (Canada & Nova Scotia, extending cleanly past top & right edges)
const POLY_1783_BNA = [
  [-116.0, 62.0], [-48.0, 62.0], [-48.0, 42.0], [-66.0, 42.0], [-67.0, 45.2],
  [-67.0, 46.5], [-69.0, 46.8], [-71.5, 45.0], [-74.7, 45.0], [-76.2, 44.2],
  [-79.0, 42.9], [-82.4, 42.3], [-82.5, 44.0], [-84.2, 46.2], [-88.0, 47.5],
  [-91.0, 47.4], [-94.5, 47.0], [-95.2, 49.0], [-116.0, 49.0], [-116.0, 62.0],
];

// 1783: Spanish Florida (returned to Spain)
const POLY_1783_SPANISH_FLORIDA = [
  [-91.5, 31.0], [-85.0, 31.0], [-84.8, 30.72], [-81.4, 30.72], [-80.5, 30.7],
  [-79.2, 29.0], [-79.2, 23.0], [-84.5, 23.0], [-90.2, 28.5], [-91.5, 31.0],
];

const MISSISSIPPI_BORDER_1783 = [
  [-93.2, 44.95], [-92.0, 44.1], [-91.2, 43.0], [-90.6, 41.6], [-91.3, 40.3],
  [-90.2, 38.62], [-89.5, 37.8], [-89.15, 37.0], [-89.55, 36.1], [-90.05, 35.14],
  [-90.6, 34.1], [-91.1, 33.2], [-91.2, 32.3], [-91.55, 31.25], [-91.2, 30.45],
  [-90.1, 29.95], [-89.3, 29.25],
];

// ---------------------------------------------------------------------------
// MAP 1: NORTH AMERICA · 1713
// ---------------------------------------------------------------------------
function buildMap1713() {
  const territories = [
    polyTint(POLY_1713_NEW_FRANCE, PAL.france, 0.34),
    polyTint(POLY_1713_INDIGENOUS, PAL.indig, 0.36),
    polyTint(POLY_1713_SPANISH_FLORIDA, PAL.spain, 0.42),
    polyTint(POLY_1713_BRITISH_12, PAL.britain, 0.42),
    polyTint(POLY_1713_BRITISH_ACADIA, PAL.britain, 0.36),
    polyTint(POLY_1713_NEWFOUNDLAND, PAL.britain, 0.36),
  ].join('\n');

  const overlay = [
    // Appalachian dashed barrier spine
    routePath(APPALACHIAN_SPINE, PAL.appalachian, 4.2, '9,6'),

    // Soft continent-level typography
    regionLabel(-81.2, 48.6, 'NEW FRANCE', { color: '#27425d', fontSize: 21, letterSpacing: 4 }),
    regionLabel(-86.2, 35.8, 'INDIGENOUS', {
      color: '#2e4221',
      fontSize: 18,
      letterSpacing: 3.0,
      sub: 'Haudenosaunee · Cherokee · Creek',
      subSize: 13.5,
    }),
    regionLabel(-86.2, 34.35, 'NATIONS', { color: '#2e4221', fontSize: 18, letterSpacing: 3.0 }),
    regionLabel(-81.6, 28.0, 'SPANISH', { color: '#6b490c', fontSize: 14.5, letterSpacing: 2.2 }),
    regionLabel(-81.6, 27.3, 'FLORIDA', { color: '#6b490c', fontSize: 14.5, letterSpacing: 2.2 }),

    // Subtle Atlantic note
    regionLabel(-62.5, 36.8, 'Atlantic Ocean', {
      color: '#466780',
      fontSize: 24,
      italic: true,
      letterSpacing: 1.4,
      opacity: 0.72,
      halo: false,
    }),
    pill(PROJ([-63.0, 34.8])[0], PROJ([-63.0, 34.8])[1], '3,000 miles to Britain →', {
      bg: 'rgba(245, 250, 253, 0.88)',
      stroke: '#5b7e98',
      color: '#2d4c63',
      fontSize: 15.5,
      padX: 13,
      padY: 5,
    }),

    // Label for Appalachian ridge (with clean leader to dashed spine)
    `<line x1="${PROJ([-78.6, 39.4])[0].toFixed(1)}" y1="${PROJ([-78.6, 39.4])[1].toFixed(1)}" x2="${(PROJ([-79.8, 40.3])[0] - 88).toFixed(1)}" y2="${(PROJ([-79.8, 40.3])[1] - 10).toFixed(1)}" stroke="${PAL.appalachian}" stroke-width="1.35" stroke-dasharray="3,2.5" opacity="0.88"/>`,
    pill(PROJ([-79.8, 40.3])[0] - 88, PROJ([-79.8, 40.3])[1] - 10, 'Appalachian Mts.', {
      bg: 'rgba(250, 243, 229, 0.94)',
      stroke: PAL.appalachian,
      color: '#523a22',
      fontSize: 15.5,
    }),

    // New France & Interior pins
    pinAndLabel(-71.21, 46.81, 'Quebec', 12, -30, {
      stroke: PAL.franceStroke,
      color: '#24415e',
      dotColor: PAL.france,
      fontSize: 16.5,
    }),
    pinAndLabel(-59.98, 45.90, 'Louisbourg', -12, -32, {
      stroke: PAL.franceStroke,
      color: '#24415e',
      dotColor: PAL.france,
      fontSize: 16,
    }),
    pill(PROJ([-85.8, 39.2])[0], PROJ([-85.8, 39.2])[1] + 22, 'Ohio Valley', {
      bg: 'rgba(235, 243, 250, 0.94)',
      stroke: PAL.franceStroke,
      color: '#24415e',
      fontSize: 15.5,
    }),

    // Spanish Florida pin
    pinAndLabel(-81.31, 29.89, 'St. Augustine', 102, 2, {
      stroke: PAL.spainStroke,
      color: '#6e4c0e',
      dotColor: PAL.spain,
      fontSize: 16,
    }),

    // 12 British coastal colony city pins (NO Georgia — founded 1733!)
    pinAndLabel(-71.06, 42.36, 'Boston', 76, -8, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16.5,
    }),
    pinAndLabel(-74.01, 40.71, 'New York', 88, 12, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16.5,
    }),
    pinAndLabel(-75.16, 39.95, 'Philadelphia', 108, 36, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16.5,
    }),
    pinAndLabel(-76.71, 37.27, 'Williamsburg', 106, 12, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16,
    }),
    pinAndLabel(-79.93, 32.78, 'Charleston', 92, 6, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16.5,
    }),
  ].join('\n');

  const cart = cartouche({
    eyebrow: 'BRITISH AMERICA • ATLAS I',
    yearTitle: 'North America, 1713',
    subtitle: 'Twelve coastal colonies & rival frontiers',
    swatches: [
      { color: PAL.britain, stroke: PAL.britainStroke, label: '12 British Colonies' },
      { color: PAL.france, stroke: PAL.franceStroke, label: 'New France' },
      { color: PAL.indig, stroke: PAL.indigStroke, label: 'Indigenous Nations' },
      { color: PAL.spain, stroke: PAL.spainStroke, label: 'Spanish Florida' },
    ],
  });

  // Compute exact normalized (%) center of the 12 British coastal colonies (Boston to Charleston)
  const bostonPt = PROJ([-71.06, 42.36]);
  const charlestonPt = PROJ([-79.93, 32.78]);
  const centerX = ((bostonPt[0] + charlestonPt[0]) / 2 / W) * 100;
  const centerY = ((bostonPt[1] + charlestonPt[1]) / 2 / H) * 100;
  console.log(
    `📍 1713 12-Colony Coastal Midpoint: x=${((bostonPt[0] + charlestonPt[0]) / 2).toFixed(1)}px (${centerX.toFixed(1)}%), y=${((bostonPt[1] + charlestonPt[1]) / 2).toFixed(1)}px (${centerY.toFixed(1)}%)`
  );

  return wrapCinemaSvg({
    id: 'm1713',
    title: 'North America in 1713 — Twelve British Coastal Colonies & Rival Frontiers',
    territoriesSvg: territories,
    overlaySvg: overlay,
    cartoucheSvg: cart,
    compassPos: [1375, 250],
  });
}

// ---------------------------------------------------------------------------
// MAP 2: NORTH AMERICA · 1763
// ---------------------------------------------------------------------------
function buildMap1763() {
  const territories = [
    polyTint(POLY_SPANISH_LOUISIANA, PAL.spain, 0.38),
    polyTint(POLY_1763_BRITISH_CANADA, PAL.britain, 0.36),
    polyTint(POLY_1763_INDIAN_RESERVE, PAL.britain, 0.17),
    polyTint(POLY_1763_BRITISH_FLORIDA, PAL.britain, 0.34),
    polyTint(POLY_1763_BRITISH_EAST, PAL.britain, 0.44),
  ].join('\n');

  const overlay = [
    // Bold gold dashed 1763 Proclamation Line down the Appalachians
    routePath(APPALACHIAN_SPINE, '#fff9e6', 8.2, ''),
    routePath(APPALACHIAN_SPINE, PAL.goldDash, 4.8, '10,6'),

    // Continental empire labels
    regionLabel(-79.0, 48.3, 'BRITISH CANADA', { color: '#6b2317', fontSize: 20, letterSpacing: 3.4 }),
    regionLabel(-92.8, 39.2, 'SPANISH', { color: '#6b490c', fontSize: 18, letterSpacing: 2.8 }),
    regionLabel(-92.8, 37.9, 'LOUISIANA', { color: '#6b490c', fontSize: 18, letterSpacing: 2.8 }),
    regionLabel(-62.5, 36.8, 'Atlantic Ocean', {
      color: '#466780',
      fontSize: 24,
      italic: true,
      letterSpacing: 1.4,
      opacity: 0.72,
      halo: false,
    }),
    regionLabel(-81.6, 28.0, 'BRITISH', { color: '#6b2317', fontSize: 14, letterSpacing: 2.0 }),
    regionLabel(-81.6, 27.3, 'FLORIDA', { color: '#6b2317', fontSize: 14, letterSpacing: 2.0 }),

    // Proclamation Line & Reserve callouts (with leader linking pill to gold dashed ridge)
    `<line x1="${PROJ([-79.8, 38.2])[0].toFixed(1)}" y1="${PROJ([-79.8, 38.2])[1].toFixed(1)}" x2="${(PROJ([-75.0, 35.6])[0] + 54).toFixed(1)}" y2="${(PROJ([-75.0, 35.6])[1] + 24).toFixed(1)}" stroke="${PAL.goldDash}" stroke-width="1.5" stroke-dasharray="3,2.5" opacity="0.9"/>`,
    pill(PROJ([-75.0, 35.6])[0] + 54, PROJ([-75.0, 35.6])[1] + 24, '1763 Proclamation Line', {
      bg: '#fff8e1',
      stroke: PAL.goldDash,
      color: '#6f4807',
      fontSize: 16.5,
      strokeWidth: 2,
      sub: 'Settlement barred west of ridge',
    }),
    pill(PROJ([-72.8, 39.2])[0] + 82, PROJ([-72.8, 39.2])[1] + 6, 'Thirteen Colonies', {
      bg: 'rgba(252, 245, 241, 0.94)',
      stroke: PAL.britainStroke,
      color: '#6f2418',
      fontSize: 16.5,
    }),
    pill(PROJ([-85.0, 37.2])[0] - 12, PROJ([-85.0, 37.2])[1] + 18, 'Ohio Valley', {
      bg: 'rgba(252, 248, 238, 0.94)',
      stroke: '#8a5948',
      color: '#5a2d1f',
      fontSize: 16,
      sub: 'Indian Reserve (1763)',
    }),

    // Key 1759–63 turning-point pins
    pinAndLabel(-71.21, 46.81, 'Quebec (British, 1759)', 106, -24, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16,
    }),
    pinAndLabel(-73.57, 45.50, 'Montreal (1760)', -116, -22, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16,
    }),
    pinAndLabel(-83.05, 42.33, 'Fort Detroit (Pontiac, 1763)', -112, -48, {
      stroke: PAL.goldDash,
      color: '#6f4807',
      dotColor: '#b45309',
      fontSize: 16,
    }),
    pinAndLabel(-79.99, 40.44, 'Fort Pitt', -82, 18, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16,
    }),
  ].join('\n');

  const cart = cartouche({
    eyebrow: 'BRITISH AMERICA • ATLAS II',
    yearTitle: 'North America, 1763',
    subtitle: 'New France erased · crisis on the frontier',
    swatches: [
      { color: PAL.britain, stroke: PAL.britainStroke, opacity: 0.50, label: 'British Colonies' },
      { color: PAL.britain, stroke: PAL.britainStroke, opacity: 0.22, label: 'Indian Reserve' },
      { color: PAL.spain, stroke: PAL.spainStroke, label: 'Spanish Louisiana' },
      { type: 'line', color: PAL.goldDash, dash: '6,4', label: 'Proclamation Line' },
    ],
  });

  return wrapCinemaSvg({
    id: 'm1763',
    title: 'North America in 1763 — Treaty of Paris & Royal Proclamation Line',
    territoriesSvg: territories,
    overlaySvg: overlay,
    cartoucheSvg: cart,
    compassPos: [1375, 250],
  });
}

// ---------------------------------------------------------------------------
// MAP 3: NORTH AMERICA · 1783
// ---------------------------------------------------------------------------
function buildMap1783() {
  const territories = [
    polyTint(POLY_SPANISH_LOUISIANA, PAL.spain, 0.38),
    polyTint(POLY_1783_SPANISH_FLORIDA, PAL.spain, 0.42),
    polyTint(POLY_1783_BNA, PAL.britain, 0.42),
    polyTint(POLY_1783_USA, PAL.us, 0.32),
  ].join('\n');

  // Evacuation routes from New York (1783)
  const routeHalifax = [[-74.01, 40.71], [-70.2, 40.4], [-66.5, 42.1], [-63.57, 44.65]];
  const routeBirchtown = [[-74.01, 40.71], [-70.4, 41.2], [-67.8, 42.4], [-65.32, 43.75]];
  const routeNiagara = [[-74.01, 40.71], [-75.5, 42.1], [-77.3, 42.85], [-79.07, 43.25]];

  const overlay = [
    // Bold dashed gold 1783 Mississippi border
    routePath(MISSISSIPPI_BORDER_1783, '#fff9e6', 8.0, ''),
    routePath(MISSISSIPPI_BORDER_1783, PAL.goldDash, 4.6, '9,5'),

    // Loyalist exile arrows
    routePath(routeHalifax, '#1e3a5f', 3.4, '7,5', 'arr-navy'),
    routePath(routeBirchtown, '#0f5c43', 3.4, '', 'arr-em'),
    routePath(routeNiagara, '#6b2e73', 3.5, '', 'arr-purp'),

    // Continental titles
    regionLabel(-79.2, 48.3, 'BRITISH NORTH AMERICA', { color: '#6b2317', fontSize: 19, letterSpacing: 2.8 }),
    regionLabel(-79.8, 37.8, 'UNITED STATES', { color: '#1b3556', fontSize: 22, letterSpacing: 3.4 }),
    regionLabel(-79.8, 36.5, '(1783)', { color: '#1b3556', fontSize: 16, letterSpacing: 2.0 }),
    regionLabel(-92.8, 39.2, 'SPANISH', { color: '#6b490c', fontSize: 18, letterSpacing: 2.8 }),
    regionLabel(-92.8, 37.9, 'LOUISIANA', { color: '#6b490c', fontSize: 18, letterSpacing: 2.8 }),
    regionLabel(-81.6, 28.0, 'SPANISH', { color: '#6b490c', fontSize: 14.5, letterSpacing: 2.2 }),
    regionLabel(-81.6, 27.3, 'FLORIDA', { color: '#6b490c', fontSize: 14.5, letterSpacing: 2.2 }),
    regionLabel(-62.5, 36.8, 'Atlantic Ocean', {
      color: '#466780',
      fontSize: 24,
      italic: true,
      letterSpacing: 1.4,
      opacity: 0.72,
      halo: false,
    }),

    // Border & Indigenous exposure callouts
    pill(PROJ([-89.9, 34.4])[0] + 6, PROJ([-89.9, 34.4])[1], 'Mississippi Border (1783)', {
      bg: '#fff8e1',
      stroke: PAL.goldDash,
      color: '#6f4807',
      fontSize: 15.8,
      strokeWidth: 2,
    }),
    pill(PROJ([-85.0, 33.4])[0] + 24, PROJ([-85.0, 33.4])[1] + 4, 'Indigenous Lands Exposed', {
      bg: 'rgba(249, 243, 251, 0.94)',
      stroke: '#6b2e73',
      color: '#512058',
      fontSize: 15.8,
      sub: 'Allies excluded from peace treaty',
    }),

    // Loyalist exile destination pins
    pinAndLabel(-63.57, 44.65, 'Halifax (~35k Loyalists)', -22, -46, {
      stroke: '#1e3a5f',
      color: '#1b3556',
      dotColor: '#1e3a5f',
      fontSize: 16,
    }),
    pinAndLabel(-65.32, 43.75, 'Birchtown (Black Loyalists)', 82, 48, {
      stroke: '#0f5c43',
      color: '#0c4d37',
      dotColor: '#0f5c43',
      fontSize: 16,
    }),
    pinAndLabel(-79.07, 43.25, 'Niagara / Grand River', -126, -34, {
      stroke: '#6b2e73',
      color: '#512058',
      dotColor: '#6b2e73',
      fontSize: 16,
      sub: 'Mohawk & Loyalist exiles',
    }),
    pinAndLabel(-74.01, 40.71, 'New York (1783 Exit)', 108, 22, {
      stroke: PAL.britainStroke,
      color: '#6f2418',
      dotColor: PAL.britain,
      fontSize: 16,
    }),
  ].join('\n');

  const cart = cartouche({
    eyebrow: 'BRITISH AMERICA • ATLAS III',
    yearTitle: 'North America, 1783',
    subtitle: 'Empire split in two · treaty & exile',
    swatches: [
      { color: PAL.us, stroke: PAL.usStroke, opacity: 0.44, label: 'United States (1783)' },
      { color: PAL.britain, stroke: PAL.britainStroke, label: 'British N. America' },
      { color: PAL.spain, stroke: PAL.spainStroke, label: 'Spanish Territory' },
      { type: 'line', color: PAL.goldDash, dash: '6,4', label: '1783 US Border' },
    ],
  });

  return wrapCinemaSvg({
    id: 'm1783',
    title: 'North America in 1783 — Peace of Paris, United States & Loyalist Exile',
    territoriesSvg: territories,
    overlaySvg: overlay,
    cartoucheSvg: cart,
    compassPos: [1375, 250],
  });
}

const MAPS = [
  { name: 'ba_trailer_map_1713', fn: buildMap1713 },
  { name: 'ba_trailer_map_1763', fn: buildMap1763 },
  { name: 'ba_trailer_map_1783', fn: buildMap1783 },
];

async function verifyAndRender(browser, svgPath, qaPngPath, webpPath) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
    const svgMarkup = fs.readFileSync(svgPath, 'utf8');
    await page.setContent(
      `<!doctype html><html><body style="margin:0;padding:0;background:#cddde8;overflow:hidden">${svgMarkup}</body></html>`,
      { waitUntil: 'networkidle0' }
    );

    const issues = await page.evaluate(() => {
      const els = [...document.querySelectorAll('[data-check-box="1"]')];
      const boxes = els.map((el) => {
        const r = el.getBoundingClientRect();
        const label = el.getAttribute('data-label') || el.textContent.trim().replace(/\s+/g, ' ');
        const isCartouche = label === 'CARTOUCHE';
        return {
          label,
          isCartouche,
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
        };
      });
      const hits = [];
      for (const b of boxes) {
        if (b.isCartouche) {
          if (b.left < 1100 || b.right > 1490 || b.top < 600 || b.bottom > 810) {
            hits.push(`CARTOUCHE OUT OF SAFE ZONE: x=${Math.round(b.left)}..${Math.round(b.right)}, y=${Math.round(b.top)}..${Math.round(b.bottom)}`);
          }
        } else {
          if (b.left < 150 || b.right > 1450 || b.top < 110 || b.bottom > 790) {
            hits.push(`SAFE-ZONE CLIP: "${b.label}" (x=${Math.round(b.left)}..${Math.round(b.right)}, y=${Math.round(b.top)}..${Math.round(b.bottom)})`);
          }
        }
      }
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          if (a.left + 1 < b.right - 1 && a.right - 1 > b.left + 1 && a.top + 1 < b.bottom - 1 && a.bottom - 1 > b.top + 1) {
            const ox = Math.round(Math.min(a.right, b.right) - Math.max(a.left, b.left));
            const oy = Math.round(Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
            hits.push(`OVERLAP: "${a.label}" × "${b.label}" (${ox}×${oy}px)`);
          }
        }
      }
      return hits;
    });

    const svgEl = await page.$('svg');
    await svgEl.screenshot({ path: qaPngPath });
    await sharp(qaPngPath)
      .resize(W, H, { fit: 'cover' })
      .webp({ quality: 92 })
      .toFile(webpPath);

    return issues;
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  let failed = false;
  try {
    for (const m of MAPS) {
      const svg = m.fn();
      const svgPath = path.join(OUT_DIR, `${m.name}.svg`);
      const qaPngPath = path.join(QA_DIR, `${m.name}.png`);
      const webpPath = path.join(OUT_DIR, `${m.name}.webp`);
      fs.writeFileSync(svgPath, svg, 'utf8');
      const issues = await verifyAndRender(browser, svgPath, qaPngPath, webpPath);
      const webpKb = Math.round(fs.statSync(webpPath).size / 1024);
      const svgKb = Math.round(svg.length / 1024);
      if (issues.length > 0) {
        console.log(`⚠️ ${m.name} — ${issues.length} issue(s) (SVG ${svgKb}KB, WebP ${webpKb}KB):`);
        issues.forEach((it) => console.log(`   - ${it}`));
        failed = true;
      } else {
        console.log(`✅ ${m.name} — 0 overlaps, 0 safe-zone clips (SVG ${svgKb}KB, WebP ${webpKb}KB)`);
      }
    }
  } finally {
    await browser.close();
  }
  if (failed) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
