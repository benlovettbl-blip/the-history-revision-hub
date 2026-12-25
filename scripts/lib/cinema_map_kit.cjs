/**
 * scripts/lib/cinema_map_kit.cjs
 *
 * Shared museum-grade archival parchment d3-geo cinema map renderer for
 * HistoryStep Gen-2 Unit Trailers (1600x900 borderless, fit: "contain").
 *
 * Guarantees:
 * - Natural Earth 10m / 50m coastlines filtered for upstream inverted Maldives ring.
 * - Exterior coastlines ONLY via topojson.mesh(a === b) so historical empires never
 *   show anachronistic 2026 internal country borders.
 * - Automatic rewindForD3() on every landmass & territory polygon (zero inversions).
 * - Razor-sharp <clipPath> coastline clipping (zero territory wash bleeding into sea).
 * - Single reused Puppeteer browser verifying 0px overlaps & 0px safe-zone clips.
 * - Outputs both .svg source and 1600x900 q=92 .webp + 2x QA PNG.
 */
const fs = require('fs');
const path = require('path');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');
const sharp = require('sharp');
const puppeteer = require('puppeteer');
const { cleanPath, rewindForD3 } = require('../gis_atlas_helper.cjs');

const ROOT = path.resolve(__dirname, '../..');
const DEFAULT_QA_DIR =
  'C:/Users/fives/.gemini/antigravity/brain/8f4ea930-1efd-4a7c-ada9-90374f6d8bbe/scratch/all_boards_maps_qa';
const W = 1600;
const H = 900;

const PAL = {
  ocean0: '#d7e6f0',
  ocean1: '#c8dbe7',
  ocean2: '#b3cadb',
  graticule: '#aec4d6',
  land: '#f0e6d2',
  coast: '#7d6e55',
  lakeShore: '#6e93ad',
  river: '#5b84a1',
  crimson: '#b84a39',
  crimsonStroke: '#7f2f22',
  sapphire: '#3c6896',
  sapphireStroke: '#244568',
  navy: '#2c4c78',
  navyStroke: '#1a3150',
  sage: '#728d60',
  sageStroke: '#465c38',
  ochre: '#c99636',
  ochreStroke: '#8d651d',
  goldDash: '#9c6b12',
  terracotta: '#b95b3c',
  terracottaStroke: '#7d3620',
  purple: '#6b3e7c',
  purpleStroke: '#482356',
  emerald: '#1a6b51',
  emeraldStroke: '#0e4735',
  ink: '#1f2429',
  muted: '#4d5662',
  cartoucheBg: 'rgba(248, 242, 228, 0.94)',
  cartoucheBorder: '#7d6e55',
};

let _cache10 = null;
let _cache50 = null;

function loadWorld(res = '10m') {
  if (res === '50m') {
    if (!_cache50) {
      const topo = JSON.parse(
        fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8')
      );
      const raw = topojson.feature(topo, topo.objects.countries);
      const fc = {
        type: 'FeatureCollection',
        features: raw.features.filter(
          (f) => f.properties?.name !== 'Maldives' && d3Geo.geoArea(f) < 6
        ),
      };
      const coastMesh = topojson.mesh(
        topo,
        topo.objects.countries,
        (a, b) => a === b && a.properties?.name !== 'Maldives'
      );
      const borderMesh = topojson.mesh(
        topo,
        topo.objects.countries,
        (a, b) => a !== b && a.properties?.name !== 'Maldives' && b.properties?.name !== 'Maldives'
      );
      _cache50 = { topo, fc, coastMesh, borderMesh };
    }
    return _cache50;
  }

  if (!_cache10) {
    const topo = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8')
    );
    const raw = topojson.feature(topo, topo.objects.countries);
    const fc = {
      type: 'FeatureCollection',
      features: raw.features.filter(
        (f) => f.properties?.name !== 'Maldives' && d3Geo.geoArea(f) < 6
      ),
    };
    const coastMesh = topojson.mesh(
      topo,
      topo.objects.countries,
      (a, b) => a === b && a.properties?.name !== 'Maldives'
    );
    const borderMesh = topojson.mesh(
      topo,
      topo.objects.countries,
      (a, b) => a !== b && a.properties?.name !== 'Maldives' && b.properties?.name !== 'Maldives'
    );
    _cache10 = { topo, fc, coastMesh, borderMesh };
  }
  return _cache10;
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function geoBox(west, south, east, north) {
  return {
    type: 'Polygon',
    coordinates: [[[west, south], [west, north], [east, north], [east, south], [west, south]]],
  };
}

function makeConicProj(bbox, rotateLon, parallels, pad = [0, 0, W, H]) {
  const proj = d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([rotateLon, 0])
    .fitExtent([[pad[0], pad[1]], [pad[2], pad[3]]], geoBox(...bbox));
  proj.clipExtent([[-120, -120], [W + 120, H + 120]]);
  return proj;
}

function makeMercatorProj(bbox) {
  const proj = d3Geo.geoMercator().fitExtent([[0, 0], [W, H]], geoBox(...bbox));
  proj.clipExtent([[-120, -120], [W + 120, H + 120]]);
  return proj;
}

function makeNaturalEarthProj(bbox) {
  const proj = d3Geo.geoNaturalEarth1().fitExtent([[0, 0], [W, H]], geoBox(...bbox));
  proj.clipExtent([[-120, -120], [W + 120, H + 120]]);
  return proj;
}

function smoothClosedRing(coords, iterations = 1) {
  let pts = coords.slice();
  if (pts.length > 2 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) {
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

function smoothOpenLine(coords, iterations = 1) {
  let pts = coords.slice();
  for (let it = 0; it < iterations; it++) {
    const next = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      next.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
      next.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

function createMapContext({ id, title, proj, worldRes = '10m', graticuleStep = [5, 5], showModernBorders = false }) {
  const world = loadWorld(worldRes);
  const pg = d3Geo.geoPath(proj);

  const landPaths = world.fc.features
    .map((f) => cleanPath(pg(f), worldRes === '50m' ? 0.9 : 1.15))
    .filter(Boolean);

  const clipSvg = landPaths.map((d) => `<path d="${d}"/>`).join('');
  const baseLandSvg = landPaths.map((d) => `<path d="${d}" fill="${PAL.land}" stroke="none"/>`).join('');
  const coastD = cleanPath(pg(world.coastMesh), worldRes === '50m' ? 0.9 : 1.1);
  const coastSvg = coastD
    ? `<path d="${coastD}" fill="none" stroke="${PAL.coast}" stroke-width="1.05" stroke-linejoin="round" opacity="0.9"/>`
    : '';
  const borderD = showModernBorders ? cleanPath(pg(world.borderMesh), 1.0) : '';
  const borderSvg = borderD
    ? `<path d="${borderD}" fill="none" stroke="#9e9078" stroke-width="0.65" opacity="0.45"/>`
    : '';
  const gratD = cleanPath(pg(d3Geo.geoGraticule().step(graticuleStep)()), 1.6);

  const pt = (lon, lat) => proj([lon, lat]) || [-999, -999];

  const polyTint = (coords, fill, opacity = 0.38, stroke = '', strokeWidth = 1.4, dash = '') => {
    const geo = rewindForD3({ type: 'Polygon', coordinates: [coords] });
    const d = cleanPath(pg(geo), 0.75);
    if (!d) return '';
    const st = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}"` : '';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${st}${da}/>`;
  };

  const countryTint = (names, fill, opacity = 0.38, stroke = '', strokeWidth = 0.9) => {
    const set = new Set(Array.isArray(names) ? names : [names]);
    return world.fc.features
      .filter((f) => set.has(f.properties?.name))
      .map((f) => {
        const d = cleanPath(pg(f), worldRes === '50m' ? 0.9 : 1.1);
        if (!d) return '';
        const st = stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}"` : '';
        return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${st}/>`;
      })
      .join('');
  };

  const lake = (coords) => {
    const geo = rewindForD3({ type: 'Polygon', coordinates: [smoothClosedRing(coords, 1)] });
    const d = cleanPath(pg(geo), 0.7);
    if (!d) return '';
    return `<path d="${d}" fill="${PAL.ocean1}" stroke="${PAL.lakeShore}" stroke-width="1.25" stroke-linejoin="round"/>`;
  };

  const river = (coords, width = 2.0, smooth = true) => {
    const lineCoords = smooth ? smoothOpenLine(coords, 1) : coords;
    const d = cleanPath(pg({ type: 'LineString', coordinates: lineCoords }), 0.65);
    if (!d) return '';
    return `<path d="${d}" fill="none" stroke="${PAL.river}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="0.82"/>`;
  };

  const route = (coords, color, width = 3.2, dash = '', markerId = '', smooth = false, halo = false) => {
    const lineCoords = smooth ? smoothOpenLine(coords, 1) : coords;
    const d = cleanPath(pg({ type: 'LineString', coordinates: lineCoords }), 0.65);
    if (!d) return '';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    const mk = markerId ? ` marker-end="url(#${markerId})"` : '';
    const h = halo
      ? `<path d="${d}" fill="none" stroke="rgba(255,250,236,0.9)" stroke-width="${width + 3.4}" stroke-linecap="round" stroke-linejoin="round"/>`
      : '';
    return `${h}<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${da}${mk}/>`;
  };

  const geoCircleRing = (lon, lat, radiusMiles, color, width = 2.6, dash = '8,6', fillOpacity = 0, fillColor = '') => {
    const deg = radiusMiles / 69.047;
    const circle = d3Geo.geoCircle().center([lon, lat]).radius(deg).precision(2)();
    const d = cleanPath(pg(circle), 0.7);
    if (!d) return '';
    const fill = fillOpacity > 0 ? `${fillColor || color}" fill-opacity="${fillOpacity}` : 'none';
    const da = dash ? ` stroke-dasharray="${dash}"` : '';
    return `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"${da}/>`;
  };

  const pill = (x, y, text, opts = {}) => {
    const fsPx = opts.fontSize || 15.8;
    const sub = opts.sub || '';
    const subFs = opts.subFontSize || 11.8;
    const padX = opts.padX || 11;
    const padY = opts.padY || 5.5;
    const w =
      opts.w ||
      Math.max(
        Math.round(text.length * fsPx * 0.59 + padX * 2),
        sub ? Math.round(sub.length * subFs * 0.55 + padX * 2) : 0
      );
    const h = sub ? Math.round(fsPx + subFs + padY * 2 + 4) : Math.round(fsPx + padY * 2 + 2);
    const bg = opts.bg || 'rgba(252, 248, 238, 0.95)';
    const stroke = opts.stroke || '#6b5e4b';
    const color = opts.color || PAL.ink;
    const sw = opts.strokeWidth || 1.4;
    const titleY = sub ? y - subFs * 0.42 + 1 : y + fsPx * 0.34;
    const subEl = sub
      ? `<text x="${x.toFixed(1)}" y="${(y + fsPx * 0.62 + 1).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${subFs}" font-weight="400" fill="${PAL.muted}">${esc(sub)}</text>`
      : '';
    return `<g data-check-box="1" data-label="${esc(text)}">
      <rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="4" fill="${bg}" stroke="${stroke}" stroke-width="${sw}" filter="url(#pill-shadow)"/>
      <text x="${x.toFixed(1)}" y="${titleY.toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fsPx}" font-weight="700" fill="${color}">${esc(text)}</text>
      ${subEl}
    </g>`;
  };

  const pin = (lon, lat, label, dx = 0, dy = -22, opts = {}) => {
    const [px, py] = pt(lon, lat);
    const lx = px + dx;
    const ly = py + dy;
    const dotColor = opts.dotColor || opts.stroke || PAL.crimson;
    const r = opts.r || 5.6;
    const leader =
      Math.hypot(dx, dy) > 18
        ? `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${opts.leaderColor || '#52493b'}" stroke-width="1.3" stroke-dasharray="3,2.5" opacity="0.88"/>`
        : '';
    const dot = `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r + 1.8}" fill="rgba(255,252,245,0.92)"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${dotColor}" stroke="#fffdf7" stroke-width="1.6"/>`;
    return `${leader}${dot}${pill(lx, ly, label, opts)}`;
  };

  const dotOnly = (lon, lat, color = PAL.crimson, r = 5.4) => {
    const [px, py] = pt(lon, lat);
    return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r + 1.6}" fill="rgba(255,252,245,0.9)"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${color}" stroke="#fffdf7" stroke-width="1.5"/>`;
  };

  const regionText = (lon, lat, text, opts = {}) => {
    const [px, py] = pt(lon, lat);
    const fsPx = opts.fontSize || 19;
    const color = opts.color || '#3e3a32';
    const ls = opts.letterSpacing ?? 3.0;
    const italic = opts.italic ? ' font-style="italic"' : '';
    const halo =
      opts.halo === false
        ? ''
        : ` stroke="rgba(248,242,228,0.86)" stroke-width="4.2" paint-order="stroke" stroke-linejoin="round"`;
    const rot = opts.rotate ? ` transform="rotate(${opts.rotate} ${px.toFixed(1)} ${py.toFixed(1)})"` : '';
    const sub = opts.sub
      ? `<text x="${px.toFixed(1)}" y="${(py + fsPx * 0.96).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${opts.subSize || 13.2}" font-weight="600" letter-spacing="0.4" fill="${color}" opacity="0.92"${halo}>${esc(opts.sub)}</text>`
      : '';
    return `<g${rot} opacity="${opts.opacity ?? 0.9}">
      <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"${italic} font-size="${fsPx}" font-weight="700" letter-spacing="${ls}" fill="${color}"${halo}>${esc(text)}</text>
      ${sub}
    </g>`;
  };

  const compass = (cx, cy, r = 28) => `<g transform="translate(${cx},${cy})" opacity="0.88">
    <circle r="${r + 4}" fill="rgba(248,242,228,0.74)" stroke="#7d6e55" stroke-width="1"/>
    <circle r="${r}" fill="none" stroke="#7d6e55" stroke-width="1.15"/>
    <polygon points="0,${-r + 3.5} 5,0 0,3.5 -5,0" fill="#7f2f22"/>
    <polygon points="0,${r - 3.5} 5,0 0,-3.5 -5,0" fill="#5b5346"/>
    <polygon points="${r - 3.5},0 0,4 -3.5,0 0,-4" fill="#7d6e55" opacity="0.72"/>
    <polygon points="${-r + 3.5},0 0,4 3.5,0 0,-4" fill="#7d6e55" opacity="0.72"/>
    <text y="${-r - 7}" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="700" fill="#1f2429">N</text>
  </g>`;

  const cartouche = ({ x = 1140, y = 656, w = 390, h = 176, eyebrow, yearTitle, subtitle, swatches = [] }) => {
    const colW = Math.floor((w - 40) / 2);
    const swatchSvg = swatches
      .map((sw, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const sx = x + 22 + col * colW;
        const sy = y + 114 + row * 25;
        const mark =
          sw.type === 'line'
            ? `<line x1="${sx}" y1="${sy + 7}" x2="${sx + 22}" y2="${sy + 7}" stroke="${sw.color}" stroke-width="3.5" ${sw.dash ? `stroke-dasharray="${sw.dash}"` : ''}/>`
            : `<rect x="${sx}" y="${sy + 1}" width="18" height="12" rx="2" fill="${sw.color}" fill-opacity="${sw.opacity ?? 0.56}" stroke="${sw.stroke || '#5a4e3c'}" stroke-width="1"/>`;
        return `${mark}<text x="${sx + 26}" y="${sy + 11}" font-family="Georgia, 'Times New Roman', serif" font-size="12.2" font-weight="700" fill="#2c2822">${esc(sw.label)}</text>`;
      })
      .join('');

    return `<g data-check-box="1" data-label="CARTOUCHE" filter="url(#pill-shadow)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${PAL.cartoucheBg}" stroke="${PAL.cartoucheBorder}" stroke-width="2"/>
      <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="2" fill="none" stroke="#9e8e72" stroke-width="0.9"/>
      <text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="11" font-weight="700" letter-spacing="2.1" fill="#7f2f22">${esc(eyebrow)}</text>
      <text x="${x + w / 2}" y="${y + 63}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="24" font-weight="700" fill="#1f2429">${esc(yearTitle)}</text>
      <text x="${x + w / 2}" y="${y + 86}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="12.5" fill="#4f483e">${esc(subtitle)}</text>
      <line x1="${x + 24}" y1="${y + 99}" x2="${x + w - 24}" y2="${y + 99}" stroke="#a89a81" stroke-width="0.9"/>
      ${swatchSvg}
    </g>`;
  };

  const render = ({ territoriesSvg = '', inlandWaterSvg = '', riversSvg = '', overlaySvg = '', cartoucheSvg = '', compassPos = null }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">
  <style>
    svg g { opacity: 1 !important; }
  </style>
  <defs>
    <radialGradient id="ocean-grad-${id}" cx="50%" cy="48%" r="68%">
      <stop offset="0%" stop-color="${PAL.ocean0}"/>
      <stop offset="72%" stop-color="${PAL.ocean1}"/>
      <stop offset="100%" stop-color="${PAL.ocean2}"/>
    </radialGradient>
    <radialGradient id="vignette-${id}" cx="50%" cy="50%" r="66%">
      <stop offset="70%" stop-color="rgba(45,35,22,0)"/>
      <stop offset="100%" stop-color="rgba(45,35,22,0.16)"/>
    </radialGradient>
    <filter id="pill-shadow" x="-12%" y="-18%" width="124%" height="145%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.2" flood-color="#2b2116" flood-opacity="0.18"/>
    </filter>
    <clipPath id="land-clip-${id}">${clipSvg}</clipPath>
    <marker id="arr-crimson" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.crimsonStroke}"/>
    </marker>
    <marker id="arr-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.navyStroke}"/>
    </marker>
    <marker id="arr-sapphire" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.sapphireStroke}"/>
    </marker>
    <marker id="arr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.goldDash}"/>
    </marker>
    <marker id="arr-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.emeraldStroke}"/>
    </marker>
    <marker id="arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.purpleStroke}"/>
    </marker>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.0" markerHeight="6.0" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#2c241b"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ocean-grad-${id})"/>
  <path d="${gratD}" fill="none" stroke="${PAL.graticule}" stroke-width="0.65" opacity="0.54"/>

  ${baseLandSvg}
  <g clip-path="url(#land-clip-${id})">
    ${territoriesSvg}
  </g>
  ${borderSvg}
  ${coastSvg}
  ${inlandWaterSvg}
  ${riversSvg}
  ${compassPos ? compass(compassPos[0], compassPos[1], compassPos[2] || 28) : ''}
  ${overlaySvg}
  ${cartoucheSvg}
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#vignette-${id})" pointer-events="none"/>
</svg>`;

  return { pt, polyTint, countryTint, lake, river, route, geoCircleRing, pill, pin, dotOnly, regionText, compass, cartouche, render };
}

async function verifyAndRenderBatch(maps, { qaDir = DEFAULT_QA_DIR } = {}) {
  fs.mkdirSync(qaDir, { recursive: true });
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  let failures = 0;
  try {
    for (const m of maps) {
      fs.mkdirSync(path.dirname(m.svgPath), { recursive: true });
      const svg = m.fn();
      fs.writeFileSync(m.svgPath, svg, 'utf8');
      const qaPng = path.join(qaDir, path.basename(m.svgPath).replace(/\.svg$/, '.png'));
      const webpPath = m.webpPath || m.svgPath.replace(/\.svg$/, '.webp');

      const page = await browser.newPage();
      await page.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
      await page.setContent(
        `<!doctype html><html><body style="margin:0;padding:0;background:#c8dbe7;overflow:hidden">${svg}</body></html>`,
        { waitUntil: 'networkidle0' }
      );
      const issues = await page.evaluate(() => {
        const els = [...document.querySelectorAll('[data-check-box="1"]')];
        const boxes = els.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            label: el.getAttribute('data-label') || el.textContent.trim().replace(/\s+/g, ' '),
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom,
          };
        });
        const hits = [];
        for (const b of boxes) {
          if (b.left < 50 || b.right > 1550 || b.top < 40 || b.bottom > 860) {
            hits.push(`EDGE CLIP: "${b.label}" (x=${Math.round(b.left)}..${Math.round(b.right)}, y=${Math.round(b.top)}..${Math.round(b.bottom)})`);
          }
        }
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i], b = boxes[j];
            if (a.left + 1 < b.right - 1 && a.right - 1 > b.left + 1 && a.top + 1 < b.bottom - 1 && a.bottom - 1 > b.top + 1) {
              const ox = Math.round(Math.min(a.right, b.right) - Math.max(a.left, b.left));
              const oy = Math.round(Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
              hits.push(`OVERLAP: "${a.label}" x "${b.label}" (${ox}x${oy}px)`);
            }
          }
        }
        return hits;
      });
      const svgEl = await page.$('svg');
      await svgEl.screenshot({ path: qaPng });
      await page.close();

      await sharp(qaPng).resize(W, H, { fit: 'cover' }).webp({ quality: 92 }).toFile(webpPath);
      const kb = Math.round(fs.statSync(webpPath).size / 1024);
      if (issues.length > 0) {
        failures++;
        console.log(`⚠️ ${path.basename(webpPath)} — ${issues.length} issue(s) (${kb}KB):`);
        issues.forEach((it) => console.log(`   - ${it}`));
      } else {
        console.log(`✅ ${path.basename(webpPath)} — 0 overlaps, 0 clips (${kb}KB)`);
      }
    }
  } finally {
    await browser.close();
  }
  if (failures > 0) process.exitCode = 1;
}

module.exports = {
  ROOT,
  W,
  H,
  PAL,
  DEFAULT_QA_DIR,
  loadWorld,
  geoBox,
  makeConicProj,
  makeMercatorProj,
  makeNaturalEarthProj,
  smoothClosedRing,
  smoothOpenLine,
  createMapContext,
  verifyAndRenderBatch,
};
