/**
 * scripts/generate_spain_new_world_maps.cjs
 *
 * Compiles 8 bespoke zoomed-in d3-geo Natural Earth SVG teaching maps for
 * Pearson Edexcel GCSE (9–1) Paper 2 Option P1: Spain and the ‘New World’, c1490–c1555.
 *
 * Output SVGs: public/images/spain_new_world/maps/snw_map_01..08_*.svg
 * QA PNGs:     optional --qa-dir=<dir>
 *
 * Design & Quality Laws:
 * - 100% genuine Natural Earth vectors (`world-atlas/countries-10m.json` / `countries-50m.json` / `land-50m.json`).
 * - Complete continental fills (never drop visible neighbours or islands into sea).
 * - Warm Oxford/Cambridge archival palette; print-safe `svg g { opacity: 1 !important; }`.
 * - Every label carries `data-check-box="1"` and passes Headless Chrome 0-overlap / 0-edge-clip gate.
 */
const fs = require('fs');
const path = require('path');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');
const { cleanPath, verifyAndScreenshotSvg } = require('./gis_atlas_helper.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'spain_new_world', 'maps');
const qaArg = process.argv.find((a) => a.startsWith('--qa-dir='));
const QA_DIR = qaArg
  ? qaArg.slice('--qa-dir='.length)
  : 'C:/Users/fives/.gemini/antigravity/brain/a4d984d9-bfd7-4bae-bb37-c02e0a7203de/scratch/map_qa';
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(QA_DIR, { recursive: true });

// Load genuine Natural Earth datasets once
const world10Topo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8'));
const countries10 = topojson.feature(world10Topo, world10Topo.objects.countries);

const world50Topo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8'));
const countries50 = topojson.feature(world50Topo, world50Topo.objects.countries);

const W = 1080;
const H = 680;
const HEAD_H = 68;
const FOOT_H = 44;
const MAP_Y = HEAD_H;
const MAP_H = H - HEAD_H - FOOT_H;

const PAL = {
  ocean: '#d7e7f2',
  oceanDeep: '#c8dceb',
  graticule: '#b8cfe0',
  land: '#f3ebdc',
  landAlt: '#ebe0cc',
  border: '#b8a88c',
  coast: '#8c7e65',
  spain: '#9a3412',
  portugal: '#1e3a8a',
  emerald: '#065f46',
  gold: '#b45309',
  ink: '#1e293b',
  muted: '#475569',
  frame: '#cbd5e1',
  aztec: '#f5d0a9',
  inca: '#d9ead3',
  brazil: '#cfe0f5',
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function approxPillW(text, fontSize = 11.5) {
  return Math.max(40, Math.round(text.length * fontSize * 0.61 + 14));
}

function pill(x, y, text, opts = {}) {
  const fsPx = opts.fontSize || 11.5;
  const padY = opts.padY || 3.5;
  const h = Math.round(fsPx + padY * 2 + 2);
  const w = opts.w || approxPillW(text, fsPx);
  const bg = opts.bg || 'rgba(255,252,245,0.95)';
  const stroke = opts.stroke || '#94a3b8';
  const color = opts.color || PAL.ink;
  const weight = opts.weight || 700;
  const rx = opts.rx ?? 4;
  return `<g data-check-box="1">
    <rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="${rx}" fill="${bg}" stroke="${stroke}" stroke-width="1"/>
    <text x="${x.toFixed(1)}" y="${(y + fsPx * 0.36).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fsPx}" font-weight="${weight}" fill="${color}">${esc(text)}</text>
  </g>`;
}

function pin(proj, lon, lat, color = PAL.spain, r = 5, ring = '#ffffff') {
  const pt = proj([lon, lat]);
  if (!pt) return null;
  return { x: pt[0], y: pt[1], svg: `<circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="${r}" fill="${color}" stroke="${ring}" stroke-width="1.8"/>` };
}

function pinAndLabel(proj, lon, lat, label, dx = 0, dy = -16, opts = {}) {
  const p = pin(proj, lon, lat, opts.dotColor || opts.stroke || PAL.spain, opts.r || 4.8);
  if (!p) return '';
  const lx = p.x + dx;
  const ly = p.y + dy;
  const leader = Math.hypot(dx, dy) > 15
    ? `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${opts.leaderColor || '#64748b'}" stroke-width="1" stroke-dasharray="2.5,2" opacity="0.85"/>`
    : '';
  return `${leader}${p.svg}${pill(lx, ly, label, opts)}`;
}

function routePath(proj, coords, color = PAL.spain, width = 2.6, dash = '', markerId = '') {
  const geo = { type: 'LineString', coordinates: coords };
  const pg = d3Geo.geoPath(proj);
  const d = cleanPath(pg(geo), 0.7);
  if (!d) return '';
  const m = markerId ? ` marker-end="url(#${markerId})"` : '';
  const da = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${da}${m}/>`;
}

function compassRose(cx, cy, r = 18) {
  return `<g transform="translate(${cx},${cy})" opacity="0.82">
    <circle r="${r}" fill="rgba(255,252,245,0.88)" stroke="${PAL.coast}" stroke-width="1"/>
    <polygon points="0,${-r + 3} 3.5,0 0,3 -3.5,0" fill="${PAL.spain}"/>
    <polygon points="0,${r - 3} 3.5,0 0,-3 -3.5,0" fill="${PAL.coast}"/>
    <text y="${-r - 4}" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="700" fill="${PAL.ink}">N</text>
  </g>`;
}

function wrapSvg({ id, title, subtitle, mapContent, legendItems, scaleNote }) {
  const legendSpacing = legendItems.length ? Math.min(255, (W - 220) / legendItems.length) : 0;
  const legendSvg = legendItems
    .map((it, i) => {
      const lx = 26 + i * legendSpacing;
      const swatch = it.type === 'line'
        ? `<line x1="${lx}" y1="${H - 22}" x2="${lx + 22}" y2="${H - 22}" stroke="${it.color}" stroke-width="3" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''}/>`
        : `<rect x="${lx}" y="${H - 28}" width="16" height="12" rx="2" fill="${it.color}" stroke="${it.stroke || '#64748b'}" stroke-width="0.9"/>`;
      return `${swatch}<text x="${lx + (it.type === 'line' ? 28 : 22)}" y="${H - 18}" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="${PAL.ink}">${esc(it.label)}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">
  <style>
    svg g { opacity: 1 !important; }
  </style>
  <defs>
    <clipPath id="clip-${id}">
      <rect x="0" y="${MAP_Y}" width="${W}" height="${MAP_H}"/>
    </clipPath>
    <marker id="arr-spain" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.spain}"/>
    </marker>
    <marker id="arr-port" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.portugal}"/>
    </marker>
    <marker id="arr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.gold}"/>
    </marker>
    <marker id="arr-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.emerald}"/>
    </marker>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.ink}"/>
    </marker>
  </defs>

  <!-- Outer frame -->
  <rect x="0" y="0" width="${W}" height="${H}" fill="#fbf8f1"/>

  <!-- Header band -->
  <rect x="0" y="0" width="${W}" height="${HEAD_H}" fill="#17253a"/>
  <rect x="0" y="${HEAD_H - 3}" width="${W}" height="3" fill="#c2410c"/>
  <text x="24" y="29" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="700" fill="#fffaf0">${esc(title)}</text>
  <text x="24" y="51" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#cbd5e1">${esc(subtitle)}</text>
  <text x="${W - 22}" y="30" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="#fbbf24">EDEXCEL 1HI0/P1</text>
  <text x="${W - 22}" y="49" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#94a3b8">Natural Earth GIS • HistoryStep</text>

  <!-- Ocean & Clipped Map Canvas -->
  <rect x="0" y="${MAP_Y}" width="${W}" height="${MAP_H}" fill="${PAL.ocean}"/>
  <g clip-path="url(#clip-${id})">
    ${mapContent}
  </g>
  <line x1="0" y1="${MAP_Y}" x2="${W}" y2="${MAP_Y}" stroke="${PAL.frame}" stroke-width="1"/>
  <line x1="0" y1="${H - FOOT_H}" x2="${W}" y2="${H - FOOT_H}" stroke="${PAL.frame}" stroke-width="1"/>

  <!-- Legend Footer -->
  <rect x="0" y="${H - FOOT_H}" width="${W}" height="${FOOT_H}" fill="#f5f0e6"/>
  ${legendSvg}
  <text x="${W - 20}" y="${H - 18}" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="${PAL.muted}">${esc(scaleNote || 'Modern coastlines shown for clear reference')}</text>
</svg>`;
}

function drawLand(proj, dataset, highlightFn = null, showBorders = true) {
  proj.clipExtent([[-40, MAP_Y - 40], [W + 40, H - FOOT_H + 40]]);
  const pg = d3Geo.geoPath(proj);
  const grat = d3Geo.geoGraticule().step([10, 10])();
  const gratSvg = `<path d="${cleanPath(pg(grat), 1.4)}" fill="none" stroke="${PAL.graticule}" stroke-width="0.6" opacity="0.65"/>`;
  const polys = dataset.features
    .map((f) => {
      const name = (f.properties && f.properties.name) || '';
      const fill = highlightFn ? highlightFn(name) || PAL.land : PAL.land;
      const d = cleanPath(pg(f), 1.2);
      if (!d) return '';
      return `<path d="${d}" fill="${fill}" stroke="${showBorders ? PAL.border : PAL.coast}" stroke-width="${showBorders ? 0.65 : 0.8}"/>`;
    })
    .join('');
  return gratSvg + polys;
}

function geoBox(west, south, east, north) {
  // Clockwise spherical exterior ring for d3-geo (prevents globe-complement inversion!)
  return {
    type: 'Polygon',
    coordinates: [[[west, south], [west, north], [east, north], [east, south], [west, south]]],
  };
}

// ---------------------------------------------------------------------------
// MAP 1: Columbus's First Voyage (1492) & Caribbean Landfall
// ---------------------------------------------------------------------------
function buildMap1() {
  const bbox = geoBox(-84, 11, -3, 44);
  const proj = d3Geo.geoNaturalEarth1().fitExtent([[20, MAP_Y + 18], [W - 20, H - FOOT_H - 18]], bbox);
  const land = drawLand(proj, countries50, (name) => {
    if (name === 'Spain') return '#e8c4b0';
    if (name === 'Portugal') return '#c8d6eb';
    if (name === 'Cuba' || name === 'Haiti' || name === 'Dominican Rep.' || name === 'Bahamas') return '#f2d9b1';
    return PAL.land;
  });

  const outward = [[-6.9, 37.2], [-15.4, 28.1], [-30, 26.5], [-46, 25.0], [-62, 24.4], [-74.5, 24.0]];
  const islandHop = [[-74.5, 24.0], [-76.0, 21.1], [-72.3, 19.7]];
  const returnLeg = [[-72.0, 19.9], [-67, 29], [-52, 37], [-30, 38.8], [-15, 38.8], [-9.2, 38.7], [-6.9, 37.2]];

  const labels = [
    pinAndLabel(proj, -6.9, 37.2, 'Palos (3 Aug 1492)', -78, 22, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -9.2, 38.7, 'Lisbon (stop Mar 1493)', -68, -28, { stroke: PAL.portugal, color: PAL.portugal }),
    pinAndLabel(proj, -15.4, 28.1, 'Canary Islands (repairs)', -80, 36, { stroke: PAL.gold, color: PAL.gold }),
    pinAndLabel(proj, -74.5, 24.0, 'San Salvador (12 Oct 1492)', 38, -34, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -76.5, 21.0, 'Cuba', -38, 24, { stroke: PAL.ink }),
    pinAndLabel(proj, -72.3, 19.7, 'La Navidad (25 Dec 1492)', 26, 48, { stroke: PAL.spain, color: PAL.spain }),
    pill(proj([-44, 24.8])[0], proj([-44, 24.8])[1] + 24, 'Trade winds pushed fleet west', { bg: 'rgba(255,255,255,0.9)', stroke: PAL.spain, color: PAL.spain, fontSize: 10.5 }),
    pill(proj([-44, 38.0])[0], proj([-44, 38.0])[1] - 24, 'Westerly winds carried fleet home', { bg: 'rgba(255,255,255,0.9)', stroke: PAL.portugal, color: PAL.portugal, fontSize: 10.5 }),
    `<text x="${proj([-48, 31.5])[0].toFixed(1)}" y="${proj([-48, 31.5])[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#4b6b84" opacity="0.85">Atlantic Ocean</text>`,
    compassRose(W - 56, H - FOOT_H - 52),
  ].join('\n');

  const content = [
    land,
    routePath(proj, outward, PAL.spain, 3, '', 'arr-spain'),
    routePath(proj, islandHop, PAL.spain, 2.5, '5,4', 'arr-spain'),
    routePath(proj, returnLeg, PAL.portugal, 2.6, '6,4', 'arr-port'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw1',
    title: 'Columbus’s First Voyage & Caribbean Landfall (1492–93)',
    subtitle: 'Palos → Canary Islands → Trade Winds → San Salvador → Cuba → La Navidad → Return via Lisbon',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.spain, label: 'Outward voyage (Aug–Dec 1492)' },
      { type: 'line', color: PAL.portugal, dash: '6,4', label: 'Return voyage (Jan–Mar 1493)' },
      { type: 'box', color: '#e8c4b0', stroke: PAL.border, label: 'Spain' },
      { type: 'box', color: '#f2d9b1', stroke: PAL.border, label: 'Caribbean landfall' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 2: Papal Line (1493) vs. Treaty of Tordesillas (1494)
// ---------------------------------------------------------------------------
function buildMap2() {
  const bbox = geoBox(-95, -36, 14, 46);
  const proj = d3Geo.geoNaturalEarth1().fitExtent([[18, MAP_Y + 14], [W - 18, H - FOOT_H - 14]], bbox);
  const pg = d3Geo.geoPath(proj);

  const land = drawLand(proj, countries50, (name) => {
    if (name === 'Brazil') return PAL.brazil;
    if (name === 'Portugal') return '#b8cde8';
    if (name === 'Spain') return '#e8c4b0';
    if (['Mexico', 'Peru', 'Colombia', 'Venezuela', 'Bolivia', 'Ecuador', 'Argentina', 'Chile', 'Cuba', 'Haiti', 'Dominican Rep.', 'Guatemala', 'Panama', 'Honduras', 'Nicaragua'].includes(name)) return '#f5dfd0';
    return PAL.land;
  });

  // 1493 Papal Bull (~38°W) & 1494 Treaty of Tordesillas (~46.6°W)
  const line1493 = { type: 'LineString', coordinates: Array.from({ length: 82 }, (_, i) => [-38, -36 + i]) };
  const line1494 = { type: 'LineString', coordinates: Array.from({ length: 82 }, (_, i) => [-46.6, -36 + i]) };

  const x1493 = proj([-38, 12])[0];
  const x1494 = proj([-46.6, 12])[0];

  const labels = [
    pinAndLabel(proj, -23.6, 15.1, 'Cape Verde Islands', 90, 6, { stroke: PAL.portugal, color: PAL.portugal, fontSize: 10.5 }),
    pinAndLabel(proj, -4.9, 41.5, 'Tordesillas (Spain)', -60, -28, { stroke: PAL.spain, color: PAL.spain, fontSize: 10.5 }),
    pinAndLabel(proj, -9.2, 38.7, 'Lisbon (Portugal)', -78, 22, { stroke: PAL.portugal, color: PAL.portugal, fontSize: 10.5 }),
    pinAndLabel(proj, -43.2, -12, 'Eastern Brazil (Portugal 1500)', -22, 6, { stroke: PAL.portugal, color: PAL.portugal, bg: '#eff6ff', fontSize: 10.5 }),
    pill(x1493 + 96, MAP_Y + 34, '1493 Papal line (100 leagues)', { stroke: PAL.gold, color: PAL.gold, bg: '#fffbeb', fontSize: 10.5 }),
    pill(x1494 - 110, MAP_Y + 62, '1494 Tordesillas line (370 leagues)', { stroke: PAL.spain, color: PAL.spain, bg: '#fff7ed', fontSize: 10.5 }),
    pill(proj([-68, -2])[0], proj([-68, -2])[1], 'Spain’s zone: Americas', { stroke: PAL.spain, color: PAL.spain, fontSize: 11.5 }),
    pill(proj([-12, -26])[0], proj([-12, -26])[1], 'Portugal’s zone: Africa & Asia route', { stroke: PAL.portugal, color: PAL.portugal, fontSize: 10.5 }),
    compassRose(W - 54, H - FOOT_H - 52),
  ].join('\n');

  const content = [
    land,
    `<path d="${cleanPath(pg(line1493), 0.7)}" fill="none" stroke="${PAL.gold}" stroke-width="2.6" stroke-dasharray="7,5"/>`,
    `<path d="${cleanPath(pg(line1494), 0.7)}" fill="none" stroke="${PAL.spain}" stroke-width="3.2"/>`,
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw2',
    title: 'Papal Bull (1493) vs. Treaty of Tordesillas (7 June 1494)',
    subtitle: 'Moving the Atlantic dividing line 270 leagues further west gave Portugal Africa routes and eastern Brazil',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.gold, dash: '7,5', label: '1493 Papal line (100 leagues W)' },
      { type: 'line', color: PAL.spain, label: '1494 Tordesillas (370 leagues W)' },
      { type: 'box', color: '#f5dfd0', stroke: PAL.border, label: 'Spain’s claimed Americas' },
      { type: 'box', color: PAL.brazil, stroke: PAL.border, label: 'Brazil (Portugal, 1500)' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 3: Zoomed Caribbean Launchpad & Panama Isthmus (1496–1514)
// ---------------------------------------------------------------------------
function buildMap3() {
  const bbox = geoBox(-92, 6.2, -66, 25.0);
  const proj = d3Geo.geoMercator().fitExtent([[22, MAP_Y + 14], [W - 22, H - FOOT_H - 14]], bbox);

  const land = drawLand(proj, countries10, (name) => {
    if (name === 'Cuba') return '#f2d0b6';
    if (name === 'Haiti' || name === 'Dominican Rep.') return '#e9d8be';
    if (name === 'Panama' || name === 'Costa Rica') return '#d4e8dc';
    return PAL.land;
  });

  const cubaJump = [[-69.9, 18.5], [-74.5, 20.3]];
  const toYucatan = [[-82.4, 23.1], [-87.5, 21.5]];
  const balboaCross = [[-77.6, 8.8], [-78.4, 8.1]];

  const labels = [
    pinAndLabel(proj, -69.9, 18.5, 'Santo Domingo (1496)', 0, 34, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -74.5, 20.3, 'Baracoa (1511)', 72, -26, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -77.6, 21.1, 'Caonao (1513)', 12, -32, { stroke: PAL.gold, color: PAL.gold }),
    pinAndLabel(proj, -75.8, 20.0, 'Santiago (1514)', -10, 42, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -82.4, 23.1, 'Havana (1514–15)', 4, -30, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -88.5, 20.8, 'Yucatán (to Mexico)', -76, -12, { stroke: PAL.emerald, color: PAL.emerald }),
    pinAndLabel(proj, -77.6, 8.8, 'Darién (1510)', 72, -22, { stroke: PAL.portugal, color: PAL.portugal }),
    pinAndLabel(proj, -78.4, 8.1, 'Balboa sights Pacific (1513)', -110, 28, { stroke: PAL.portugal, color: PAL.portugal }),
    `<text x="${proj([-76, 15.0])[0].toFixed(1)}" y="${proj([-76, 15.0])[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#4b6b84">Caribbean Sea</text>`,
    `<text x="${proj([-85.5, 8.5])[0].toFixed(1)}" y="${proj([-85.5, 8.5])[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#4b6b84">Pacific Ocean (“South Sea”)</text>`,
    compassRose(W - 54, MAP_Y + 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, cubaJump, PAL.spain, 2.8, '', 'arr-spain'),
    routePath(proj, toYucatan, PAL.emerald, 2.8, '6,4', 'arr-em'),
    routePath(proj, balboaCross, PAL.portugal, 3.2, '', 'arr-port'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw3',
    title: 'Caribbean Launchpad & Balboa’s Pacific Crossing (1496–1514)',
    subtitle: 'Why Cuba replaced Hispaniola as Mexico’s springboard, while Balboa proved two oceans bordered America',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.spain, label: 'Velázquez conquers Cuba (1511–14)' },
      { type: 'line', color: PAL.emerald, dash: '6,4', label: 'Launchpad route to Mexico' },
      { type: 'line', color: PAL.portugal, label: 'Balboa crosses Panama (1513)' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 4: Magellan–Elcano Circumnavigation (1519–22) & Zaragoza (1529)
// ---------------------------------------------------------------------------
function buildMap4() {
  const proj = d3Geo.geoNaturalEarth1().rotate([-10, 0]).fitExtent([[18, MAP_Y + 14], [W - 18, H - FOOT_H - 14]], { type: 'Sphere' });
  const pg = d3Geo.geoPath(proj);

  const land = drawLand(proj, countries50, (name) => {
    if (name === 'Spain') return '#e8c4b0';
    if (name === 'Philippines') return '#d4e8dc';
    if (name === 'Indonesia') return '#fde68a';
    return PAL.land;
  }, false);

  // Tordesillas (46.6°W) and Zaragoza (133°E approx antimeridian line)
  const tordLine = { type: 'LineString', coordinates: Array.from({ length: 150 }, (_, i) => [-46.6, -75 + i]) };
  const zaraLine = { type: 'LineString', coordinates: Array.from({ length: 150 }, (_, i) => [133, -75 + i]) };

  const leg1 = [[-6.0, 37.4], [-16, 20], [-28, 0], [-32, -16], [-48, -32], [-67.7, -49.3], [-71, -53.5]];
  const leg2 = [[-71, -53.5], [-92, -32], [-125, -10], [-165, 5], [144.8, 13.4], [123.9, 10.3]];
  const leg3 = [[123.9, 10.3], [127.4, 0.7], [115, -12], [65, -28], [18.5, -35.5], [-18, -10], [-20, 22], [-6.0, 37.4]];

  const labels = [
    pinAndLabel(proj, -6.0, 37.4, 'Seville (1519 / 1522)', 48, -32, { stroke: PAL.spain, color: PAL.spain, fontSize: 10.5 }),
    pinAndLabel(proj, -67.7, -49.3, 'San Julián mutiny (1520)', 90, -10, { stroke: PAL.spain, color: PAL.spain, fontSize: 10 }),
    pinAndLabel(proj, -71.0, -53.5, 'Strait of Magellan', -5, 34, { stroke: PAL.spain, color: PAL.spain, fontSize: 10 }),
    pinAndLabel(proj, -148, 2, '98 days at sea (scurvy)', 34, 24, { stroke: PAL.gold, color: PAL.gold, fontSize: 10, bg: '#fffbeb' }),
    pinAndLabel(proj, 144.8, 13.4, 'Guam (Mar 1521)', 54, -22, { stroke: PAL.spain, color: PAL.spain, fontSize: 10 }),
    pinAndLabel(proj, 123.9, 10.3, 'Cebu & Mactan (Apr 1521)', -90, -28, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 10 }),
    pinAndLabel(proj, 127.4, 0.7, 'Moluccas cloves', -68, 26, { stroke: PAL.gold, color: PAL.gold, fontSize: 10 }),
    pill(proj([-46.6, 56])[0], proj([-46.6, 56])[1], '1494 Tordesillas', { stroke: PAL.portugal, color: PAL.portugal, fontSize: 9.8 }),
    pill(proj([133, 56])[0], proj([133, 56])[1], '1529 Zaragoza', { stroke: PAL.emerald, color: PAL.emerald, fontSize: 9.8 }),
  ].join('\n');

  const content = [
    `<path d="${cleanPath(pg({ type: 'Sphere' }), 1)}" fill="${PAL.ocean}" stroke="${PAL.frame}"/>`,
    land,
    `<path d="${cleanPath(pg(tordLine), 1)}" fill="none" stroke="${PAL.portugal}" stroke-width="1.8" stroke-dasharray="5,4"/>`,
    `<path d="${cleanPath(pg(zaraLine), 1)}" fill="none" stroke="${PAL.emerald}" stroke-width="1.8" stroke-dasharray="5,4"/>`,
    routePath(proj, leg1, PAL.spain, 2.7, '', 'arr-spain'),
    routePath(proj, leg2, PAL.gold, 2.7, '', 'arr-gold'),
    routePath(proj, leg3, PAL.portugal, 2.5, '6,4', 'arr-port'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw4',
    title: 'Magellan–Elcano Circumnavigation (1519–22) & Zaragoza (1529)',
    subtitle: 'Five ships left Seville; only Elcano’s Victoria returned with 18 survivors and cloves from the Moluccas',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.spain, label: 'Magellan outward (1519–20)' },
      { type: 'line', color: PAL.gold, label: 'Pacific & Mactan (1520–21)' },
      { type: 'line', color: PAL.portugal, dash: '6,4', label: 'Elcano’s return (1521–22)' },
      { type: 'line', color: PAL.emerald, dash: '5,4', label: '1529 Zaragoza line' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 5: Zoomed Central Mexico — Cortés’s March (1519–21)
// ---------------------------------------------------------------------------
function buildMap5() {
  const bbox = geoBox(-104.2, 16.5, -80.5, 24.5);
  const proj = d3Geo.geoMercator().fitExtent([[22, MAP_Y + 14], [W - 22, H - FOOT_H - 14]], bbox);

  const land = drawLand(proj, countries10, (name) => {
    if (name === 'Mexico') return '#f5e2c6';
    if (name === 'Cuba') return '#e8c4b0';
    return PAL.land;
  });

  // Subtle shaded ring for Aztec Empire heartland around central Mexico
  const aztecZone = proj([-99.1, 19.4]);
  const aztecHalo = `<ellipse cx="${aztecZone[0].toFixed(1)}" cy="${aztecZone[1].toFixed(1)}" rx="92" ry="62" fill="${PAL.aztec}" opacity="0.45" stroke="${PAL.spain}" stroke-width="1.2" stroke-dasharray="4,3"/>`;

  const seaLeg = [[-82.4, 23.1], [-88.5, 22.0], [-93.5, 19.8], [-96.1, 19.2]];
  const marchLeg = [[-96.1, 19.2], [-97.1, 19.5], [-98.2, 19.3], [-98.3, 19.05], [-99.13, 19.43]];

  const labels = [
    pinAndLabel(proj, -82.4, 23.1, 'Havana, Cuba (launch)', -26, -32, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -96.1, 19.2, 'Veracruz (ships scuttled)', 110, 14, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -98.2, 19.3, 'Tlaxcala (key allies)', 8, -72, { stroke: PAL.emerald, color: PAL.emerald }),
    pinAndLabel(proj, -98.3, 19.05, 'Cholula (Oct 1519)', 92, 52, { stroke: PAL.gold, color: PAL.gold }),
    pinAndLabel(proj, -99.13, 19.43, 'Tenochtitlan (Lake Texcoco)', -94, -18, { stroke: PAL.spain, color: PAL.spain, bg: '#fff7ed' }),
    `<text x="${proj([-90.5, 22.0])[0].toFixed(1)}" y="${proj([-90.5, 22.0])[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#4b6b84">Gulf of Mexico</text>`,
    pill(proj([-100.6, 17.55])[0], proj([-100.6, 17.55])[1], 'Aztec heartland (NOT Peru!)', { stroke: PAL.spain, color: PAL.spain, bg: '#fff7ed', fontSize: 10.5 }),
    compassRose(W - 54, H - FOOT_H - 52),
  ].join('\n');

  const content = [
    land,
    aztecHalo,
    routePath(proj, seaLeg, PAL.portugal, 2.7, '6,4', 'arr-port'),
    routePath(proj, marchLeg, PAL.spain, 3.2, '', 'arr-spain'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw5',
    title: 'Cortés’s Expedition to Mexico & March on Tenochtitlan (1519)',
    subtitle: 'Cuba → Veracruz → Allied Tlaxcala (encircled by Aztecs) → Cholula → Lake Texcoco / Tenochtitlan',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.portugal, dash: '6,4', label: 'Rebel sea voyage from Cuba' },
      { type: 'line', color: PAL.spain, label: 'Inland march to Tenochtitlan' },
      { type: 'box', color: PAL.aztec, stroke: PAL.spain, label: 'Aztec heartland' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 6: Zoomed Panama Isthmus — Two-Ocean Crossroads (1519–28)
// ---------------------------------------------------------------------------
function buildMap6() {
  const bbox = geoBox(-83.2, 6.9, -76.8, 10.4);
  const proj = d3Geo.geoMercator().fitExtent([[22, MAP_Y + 14], [W - 22, H - FOOT_H - 14]], bbox);

  const land = drawLand(proj, countries10, (name) => {
    if (name === 'Panama') return '#d4e8dc';
    return PAL.land;
  });

  const camino = [[-79.52, 9.0], [-79.56, 9.3], [-79.47, 9.58]];
  const toPeru = [[-79.52, 8.95], [-79.4, 7.6]];
  const toSpain = [[-79.47, 9.58], [-78.8, 10.2]];

  const labels = [
    pinAndLabel(proj, -79.47, 9.58, 'Nombre de Dios (Caribbean port)', 135, -24, { stroke: PAL.portugal, color: PAL.portugal }),
    pinAndLabel(proj, -79.52, 9.0, 'Panama City (founded Aug 1519)', 140, 26, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -77.6, 8.8, 'Darién (Balboa 1510)', 30, -34, { stroke: PAL.emerald, color: PAL.emerald }),
    pill(proj([-80.7, 9.3])[0], proj([-80.7, 9.3])[1], 'Camino Real (paved mule trail)', { stroke: PAL.gold, color: PAL.gold, bg: '#fffbeb', fontSize: 10.8 }),
    pill(proj([-78.2, 10.15])[0], proj([-78.2, 10.15])[1], 'Galleons to Havana & Seville', { stroke: PAL.portugal, color: PAL.portugal, fontSize: 10.2 }),
    pill(proj([-79.35, 7.45])[0], proj([-79.35, 7.45])[1], 'South to Peru (Pizarro’s base)', { stroke: PAL.spain, color: PAL.spain, fontSize: 10.2 }),
    `<text x="${proj([-81.8, 9.8])[0].toFixed(1)}" y="${proj([-81.8, 9.8])[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#4b6b84">Caribbean Sea</text>`,
    `<text x="${proj([-81.5, 7.6])[0].toFixed(1)}" y="${proj([-81.5, 7.6])[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#4b6b84">Pacific Ocean</text>`,
    compassRose(W - 54, H - FOOT_H - 52),
  ].join('\n');

  const content = [
    land,
    routePath(proj, camino, PAL.gold, 4.5),
    routePath(proj, toPeru, PAL.spain, 3, '6,4', 'arr-spain'),
    routePath(proj, toSpain, PAL.portugal, 3, '6,4', 'arr-port'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw6',
    title: 'Panama Crossroads: Linking Two Oceans (1519–28)',
    subtitle: 'First European Pacific city (1519) — shipyard for Peru and mule-trail bridge for Spain’s treasure',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.gold, label: 'Camino Real jungle mule trail' },
      { type: 'line', color: PAL.spain, dash: '6,4', label: 'Expeditions south to Peru' },
      { type: 'line', color: PAL.portugal, dash: '6,4', label: 'Silver shipped north to Spain' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 7: Zoomed Andes — Inca Civil War & Pizarro’s Conquest (1528–37)
// ---------------------------------------------------------------------------
function buildMap7() {
  const bbox = geoBox(-86.5, -17.5, -66.5, 10.2);
  const proj = d3Geo.geoMercator().fitExtent([[22, MAP_Y + 14], [W - 22, H - FOOT_H - 14]], bbox);

  const land = drawLand(proj, countries10, (name) => {
    if (name === 'Peru') return PAL.inca;
    if (name === 'Ecuador') return '#e3eedc';
    if (name === 'Bolivia') return '#e6dfd0';
    return PAL.land;
  });

  const pizarroSea = [[-79.5, 8.98], [-80.5, 2.0], [-81.0, -3.56]];
  const pizarroLand = [[-81.0, -3.56], [-80.6, -5.2], [-78.5, -7.16], [-77.0, -12.04], [-72.0, -13.52]];
  const civilWar = [[-78.5, -0.22], [-78.5, -7.16], [-75.5, -11.0], [-72.0, -13.52]];

  const labels = [
    pinAndLabel(proj, -79.5, 8.98, 'Panama (launch 1530)', -110, -12, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -78.8, 1.97, 'Isla del Gallo (1527)', -100, 12, { stroke: PAL.gold, color: PAL.gold, fontSize: 10 }),
    pinAndLabel(proj, -80.45, -3.56, 'Tumbes (contact 1528)', -106, -14, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -78.5, -0.22, 'Quito (Atahuallpa, north)', 116, -8, { stroke: PAL.emerald, color: PAL.emerald }),
    pinAndLabel(proj, -78.5, -7.16, 'Cajamarca (16 Nov 1532)', 122, -6, { stroke: PAL.spain, color: PAL.spain, bg: '#fff7ed' }),
    pinAndLabel(proj, -77.04, -12.04, 'Lima (capital 1535)', -98, 18, { stroke: PAL.portugal, color: PAL.portugal }),
    pinAndLabel(proj, -71.97, -13.52, 'Cuzco (Huascar / Siege 1536–37)', 98, 36, { stroke: PAL.spain, color: PAL.spain }),
    pinAndLabel(proj, -72.9, -13.1, 'Vilcabamba (1537)', -112, -32, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 10 }),
    `<text x="${proj([-84.0, -8.5])[0].toFixed(1)}" y="${proj([-84.0, -8.5])[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#4b6b84">Pacific Ocean</text>`,
    pill(proj([-72.5, -5.0])[0], proj([-72.5, -5.0])[1], 'Andes & Inca Empire (NOT Mexico!)', { stroke: PAL.emerald, color: PAL.emerald, bg: '#ecfdf5', fontSize: 10.5 }),
    compassRose(W - 54, MAP_Y + 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, civilWar, PAL.emerald, 2.2, '4,4'),
    routePath(proj, pizarroSea, PAL.portugal, 2.7, '6,4', 'arr-port'),
    routePath(proj, pizarroLand, PAL.spain, 3.2, '', 'arr-spain'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw7',
    title: 'Inca Civil War & Pizarro’s Conquest of Peru (1528–37)',
    subtitle: 'Panama → Tumbes → Divided Quito vs. Cuzco → Cajamarca Ambush (1532) → Siege of Cuzco (1536–37)',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.portugal, dash: '6,4', label: 'Pizarro’s sea route (1530)' },
      { type: 'line', color: PAL.spain, label: 'Andean march & ambush' },
      { type: 'line', color: PAL.emerald, dash: '4,4', label: 'Quito–Cuzco civil war axis' },
      { type: 'box', color: PAL.inca, stroke: PAL.border, label: 'Peru heartland' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 8: Global Silver Corridor (1545–55)
// ---------------------------------------------------------------------------
function buildMap8() {
  const bbox = geoBox(-110, -24, 2, 43);
  const proj = d3Geo.geoNaturalEarth1().fitExtent([[18, MAP_Y + 14], [W - 18, H - FOOT_H - 14]], bbox);

  const land = drawLand(proj, countries50, (name) => {
    if (name === 'Bolivia' || name === 'Peru') return '#d4e8dc';
    if (name === 'Mexico') return '#f5dfd0';
    if (name === 'Spain') return '#e8c4b0';
    return PAL.land;
  });

  const potosiToLima = [[-65.75, -19.58], [-68.15, -16.5], [-70.3, -18.5], [-77.04, -12.04]];
  const limaToPanama = [[-77.04, -12.04], [-82, -4], [-79.52, 9.0]];
  const zacatecasRoute = [[-102.57, 22.77], [-96.13, 19.17], [-82.37, 23.11]];
  const flotaRoute = [[-79.47, 9.58], [-82.37, 23.11], [-70, 31], [-45, 36], [-20, 37.5], [-6.0, 37.4]];

  const labels = [
    pinAndLabel(proj, -65.75, -19.58, 'Potosí / Cerro Rico (1545)', 98, 28, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 10.5 }),
    pinAndLabel(proj, -68.15, -16.5, 'La Paz (1548)', 64, -22, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 10.5 }),
    pinAndLabel(proj, -77.04, -12.04, 'Lima', -48, 8, { stroke: PAL.spain, color: PAL.spain, fontSize: 10.5 }),
    pinAndLabel(proj, -102.57, 22.77, 'Zacatecas (1546)', -20, -28, { stroke: PAL.gold, color: PAL.gold, fontSize: 10.5 }),
    pinAndLabel(proj, -96.13, 19.17, 'Veracruz', -6, 30, { stroke: PAL.gold, color: PAL.gold, fontSize: 10 }),
    pinAndLabel(proj, -79.52, 9.0, 'Panama mule trail', -4, 34, { stroke: PAL.spain, color: PAL.spain, fontSize: 10 }),
    pinAndLabel(proj, -82.37, 23.11, 'Havana convoy hub', 42, -28, { stroke: PAL.portugal, color: PAL.portugal, fontSize: 10 }),
    pinAndLabel(proj, -6.0, 37.4, 'Seville (House of Trade)', -86, 26, { stroke: PAL.spain, color: PAL.spain, fontSize: 10.5 }),
    pill(proj([-48, 35.5])[0], proj([-48, 35.5])[1] - 24, 'Armed flota convoys', { stroke: PAL.portugal, color: PAL.portugal, fontSize: 10 }),
    compassRose(W - 54, H - FOOT_H - 52),
  ].join('\n');

  const content = [
    land,
    routePath(proj, potosiToLima, PAL.emerald, 2.9, '', 'arr-em'),
    routePath(proj, limaToPanama, PAL.spain, 2.7, '', 'arr-spain'),
    routePath(proj, zacatecasRoute, PAL.gold, 2.7, '', 'arr-gold'),
    routePath(proj, flotaRoute, PAL.portugal, 3.0, '7,4', 'arr-port'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'snw8',
    title: 'Spain’s Global Silver Corridor (1545–55)',
    subtitle: 'Bolivia (Potosí & La Paz) and Mexico (Zacatecas) funnelled silver via Panama and Havana into Seville',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.emerald, label: 'Potosí → La Paz → Lima' },
      { type: 'line', color: PAL.gold, label: 'Zacatecas → Veracruz → Havana' },
      { type: 'line', color: PAL.portugal, dash: '7,4', label: 'Armed flota convoy → Seville' },
    ],
  });
}

const MAPS = [
  { file: 'snw_map_01_columbus_1492.svg', build: buildMap1 },
  { file: 'snw_map_02_tordesillas_1494.svg', build: buildMap2 },
  { file: 'snw_map_03_caribbean_panama_1514.svg', build: buildMap3 },
  { file: 'snw_map_04_magellan_1519_29.svg', build: buildMap4 },
  { file: 'snw_map_05_cortes_mexico_1519.svg', build: buildMap5 },
  { file: 'snw_map_06_panama_crossroads_1519.svg', build: buildMap6 },
  { file: 'snw_map_07_pizarro_andes_1532.svg', build: buildMap7 },
  { file: 'snw_map_08_silver_corridor_1545.svg', build: buildMap8 },
];

async function main() {
  const failures = [];
  for (const m of MAPS) {
    const svg = m.build();
    const svgPath = path.join(OUT_DIR, m.file);
    fs.writeFileSync(svgPath, svg, 'utf8');
    const pngPath = path.join(QA_DIR, m.file.replace('.svg', '.png'));
    try {
      await verifyAndScreenshotSvg(svgPath, pngPath, W);
      console.log(`✅ ${m.file} — 0 overlaps, 0 edge clips (${Math.round(svg.length / 1024)} KB)`);
    } catch (e) {
      console.log(`⚠️ ${m.file} — ${e.message}`);
      failures.push(m.file);
    }
  }
  if (failures.length) {
    console.log(`\nFailed collision check on: ${failures.join(', ')}`);
    process.exit(1);
  }
  console.log(`\n🎉 ALL 8 d3-geo MAPS PASSED 0-OVERLAP / 0-CLIP GATE! PNG previews in ${QA_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
