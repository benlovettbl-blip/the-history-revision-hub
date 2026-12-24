/**
 * scripts/generate_british_america_maps.cjs
 *
 * Compiles 8 bespoke zoomed-in d3-geo Natural Earth SVG teaching maps for
 * Pearson Edexcel GCSE (9–1) Paper 2 Option P2: British America, 1713–83: empire and revolution.
 *
 * Output SVGs: public/images/british_america/maps/ba_map_01..08_*.svg
 * QA PNGs:     optional --qa-dir=<dir>
 *
 * Design & Quality Laws:
 * - 100% genuine Natural Earth vectors (`world-atlas/countries-50m.json`).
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
const OUT_DIR = path.join(ROOT, 'public', 'images', 'british_america', 'maps');
const qaArg = process.argv.find((a) => a.startsWith('--qa-dir='));
const QA_DIR = qaArg
  ? qaArg.slice('--qa-dir='.length)
  : 'C:/Users/fives/.gemini/antigravity/brain/0616245d-7a45-4917-82f6-d47f148bff96/scratch/map_qa';
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(QA_DIR, { recursive: true });

const world50Topo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8'));
const countries50 = topojson.feature(world50Topo, world50Topo.objects.countries);
const world10Topo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8'));
const countries10 = topojson.feature(world10Topo, world10Topo.objects.countries);

// Crisp Great Lakes water overlays (only used where countries-10m leaves interior basins solid)
const GREAT_LAKES = {
  type: 'FeatureCollection',
  features: [
    // Lake Superior
    { type: 'Feature', properties: { name: 'Lake Superior' }, geometry: { type: 'Polygon', coordinates: [[[-92.1,46.8],[-91.2,47.4],[-89.5,48.0],[-87.8,48.8],[-85.9,48.7],[-84.6,47.4],[-84.4,46.5],[-86.0,46.5],[-87.6,46.5],[-88.4,47.2],[-89.6,46.8],[-90.8,46.9],[-92.1,46.8]]] } },
    // Lake Michigan
    { type: 'Feature', properties: { name: 'Lake Michigan' }, geometry: { type: 'Polygon', coordinates: [[[-87.6,41.6],[-87.9,42.7],[-87.7,44.1],[-87.1,45.5],[-85.9,46.0],[-84.8,45.8],[-85.5,44.8],[-86.4,43.7],[-86.3,42.4],[-86.8,41.7],[-87.6,41.6]]] } },
    // Lake Huron
    { type: 'Feature', properties: { name: 'Lake Huron' }, geometry: { type: 'Polygon', coordinates: [[[-84.7,45.9],[-83.4,46.1],[-81.7,46.0],[-80.1,45.3],[-79.9,44.5],[-81.3,44.8],[-81.8,43.6],[-82.4,43.0],[-82.9,43.9],[-83.9,43.6],[-83.4,44.5],[-83.6,45.3],[-84.7,45.9]]] } },
    // Lake Erie
    { type: 'Feature', properties: { name: 'Lake Erie' }, geometry: { type: 'Polygon', coordinates: [[[-83.4,41.7],[-82.9,42.0],[-81.8,42.3],[-80.4,42.7],[-78.9,42.9],[-79.3,42.5],[-80.1,42.1],[-81.6,41.5],[-82.8,41.5],[-83.4,41.7]]] } },
    // Lake Ontario
    { type: 'Feature', properties: { name: 'Lake Ontario' }, geometry: { type: 'Polygon', coordinates: [[[-79.8,43.3],[-79.3,43.8],[-77.8,43.9],[-76.4,44.2],[-76.2,43.6],[-77.2,43.3],[-78.6,43.3],[-79.8,43.3]]] } },
  ],
};

const W = 1080;
const H = 680;
const HEAD_H = 68;
const FOOT_H = 44;
const MAP_Y = HEAD_H;
const MAP_H = H - HEAD_H - FOOT_H;

const PAL = {
  ocean: '#d7e7f2',
  graticule: '#b8cfe0',
  land: '#f3ebdc',
  landAlt: '#e9dec8',
  border: '#b8a88c',
  coast: '#8c7e65',
  britain: '#9a3412',
  patriot: '#1e3a8a',
  france: '#1d4ed8',
  spain: '#a16207',
  emerald: '#065f46',
  gold: '#b45309',
  purple: '#6b21a8',
  ink: '#1e293b',
  muted: '#475569',
  frame: '#cbd5e1',
  colonies: '#f0d8c0',
  canada: '#dfe5d5',
  florida: '#f3e5b5',
  indig: '#d9ead3',
  lakeStroke: '#7da2bd',
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function approxPillW(text, fontSize = 13.0) {
  return Math.max(46, Math.round(text.length * fontSize * 0.63 + 16));
}

function pill(x, y, text, opts = {}) {
  const fsPx = opts.fontSize || 13.0;
  const padY = opts.padY || 4.2;
  const h = Math.round(fsPx + padY * 2 + 2);
  const w = opts.w || approxPillW(text, fsPx);
  const bg = opts.bg || 'rgba(255,252,245,0.96)';
  const stroke = opts.stroke || '#64748b';
  const color = opts.color || PAL.ink;
  const weight = opts.weight || 700;
  const rx = opts.rx ?? 4.5;
  return `<g data-check-box="1">
    <rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="${rx}" fill="${bg}" stroke="${stroke}" stroke-width="1.2"/>
    <text x="${x.toFixed(1)}" y="${(y + fsPx * 0.36).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${fsPx}" font-weight="${weight}" fill="${color}">${esc(text)}</text>
  </g>`;
}

function pin(proj, lon, lat, color = PAL.britain, r = 4.8, ring = '#ffffff') {
  const pt = proj([lon, lat]);
  if (!pt) return null;
  return { x: pt[0], y: pt[1], svg: `<circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="${r}" fill="${color}" stroke="${ring}" stroke-width="1.8"/>` };
}

function pinAndLabel(proj, lon, lat, label, dx = 0, dy = -16, opts = {}) {
  const p = pin(proj, lon, lat, opts.dotColor || opts.stroke || PAL.britain, opts.r || 4.8);
  if (!p) return '';
  const lx = p.x + dx;
  const ly = p.y + dy;
  const leader = Math.hypot(dx, dy) > 14
    ? `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${opts.leaderColor || '#64748b'}" stroke-width="1" stroke-dasharray="2.5,2" opacity="0.85"/>`
    : '';
  return `${leader}${p.svg}${pill(lx, ly, label, opts)}`;
}

function routePath(proj, coords, color = PAL.britain, width = 2.7, dash = '', markerId = '') {
  const geo = { type: 'LineString', coordinates: coords };
  const pg = d3Geo.geoPath(proj);
  const d = cleanPath(pg(geo), 0.7);
  if (!d) return '';
  const m = markerId ? ` marker-end="url(#${markerId})"` : '';
  const da = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${da}${m}/>`;
}

function compassRose(cx, cy, r = 18) {
  return `<g transform="translate(${cx},${cy})" opacity="0.86">
    <circle r="${r}" fill="rgba(255,252,245,0.9)" stroke="${PAL.coast}" stroke-width="1"/>
    <polygon points="0,${-r + 3} 3.5,0 0,3 -3.5,0" fill="${PAL.britain}"/>
    <polygon points="0,${r - 3} 3.5,0 0,-3 -3.5,0" fill="${PAL.coast}"/>
    <text y="${-r - 4}" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="700" fill="${PAL.ink}">N</text>
  </g>`;
}

function wrapSvg({ id, title, subtitle, mapContent, legendItems, scaleNote }) {
  const legendSpacing = legendItems.length ? Math.min(220, (W - 245) / legendItems.length) : 0;
  const legendSvg = legendItems
    .map((it, i) => {
      const lx = 22 + i * legendSpacing;
      const swatch = it.type === 'line'
        ? `<line x1="${lx}" y1="${H - 22}" x2="${lx + 20}" y2="${H - 22}" stroke="${it.color}" stroke-width="3" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''}/>`
        : `<rect x="${lx}" y="${H - 28}" width="15" height="12" rx="2" fill="${it.color}" stroke="${it.stroke || '#64748b'}" stroke-width="0.9"/>`;
      return `${swatch}<text x="${lx + (it.type === 'line' ? 26 : 21)}" y="${H - 18}" font-family="system-ui, -apple-system, sans-serif" font-size="10.6" font-weight="600" fill="${PAL.ink}">${esc(it.label)}</text>`;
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
    <marker id="arr-brit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.britain}"/>
    </marker>
    <marker id="arr-pat" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.patriot}"/>
    </marker>
    <marker id="arr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.gold}"/>
    </marker>
    <marker id="arr-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.emerald}"/>
    </marker>
    <marker id="arr-purp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.purple}"/>
    </marker>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${PAL.ink}"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="#fbf8f1"/>
  <rect x="0" y="0" width="${W}" height="${HEAD_H}" fill="#17253a"/>
  <rect x="0" y="${HEAD_H - 3}" width="${W}" height="3" fill="#c2410c"/>
  <text x="24" y="29" font-family="Georgia, 'Times New Roman', serif" font-size="19.5" font-weight="700" fill="#fffaf0">${esc(title)}</text>
  <text x="24" y="51" font-family="system-ui, -apple-system, sans-serif" font-size="11.8" fill="#cbd5e1">${esc(subtitle)}</text>
  <text x="${W - 22}" y="30" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="#fbbf24">EDEXCEL 1HI0/P2</text>
  <text x="${W - 22}" y="49" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#94a3b8">Natural Earth GIS • HistoryStep</text>

  <rect x="0" y="${MAP_Y}" width="${W}" height="${MAP_H}" fill="${PAL.ocean}"/>
  <g clip-path="url(#clip-${id})">
    ${mapContent}
  </g>
  <line x1="0" y1="${MAP_Y}" x2="${W}" y2="${MAP_Y}" stroke="${PAL.frame}" stroke-width="1"/>
  <line x1="0" y1="${H - FOOT_H}" x2="${W}" y2="${H - FOOT_H}" stroke="${PAL.frame}" stroke-width="1"/>

  <rect x="0" y="${H - FOOT_H}" width="${W}" height="${FOOT_H}" fill="#f5f0e6"/>
  ${legendSvg}
  <text x="${W - 18}" y="${H - 18}" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="9.6" fill="${PAL.muted}">${esc(scaleNote || 'Modern coastlines shown for reference')}</text>
</svg>`;
}

function drawLand(proj, dataset, highlightFn = null, showBorders = true, drawLakes = false) {
  proj.clipExtent([[-40, MAP_Y - 40], [W + 40, H - FOOT_H + 40]]);
  const pg = d3Geo.geoPath(proj);
  const grat = d3Geo.geoGraticule().step([5, 5])();
  const gratSvg = `<path d="${cleanPath(pg(grat), 1.4)}" fill="none" stroke="${PAL.graticule}" stroke-width="0.6" opacity="0.65"/>`;
  const polys = dataset.features
    .map((f) => {
      const name = (f.properties && f.properties.name) || '';
      const fill = highlightFn ? highlightFn(name) || PAL.land : PAL.land;
      const d = cleanPath(pg(f), 1.2);
      if (!d) return '';
      return `<path d="${d}" fill="${fill}" stroke="${showBorders ? PAL.border : PAL.coast}" stroke-width="${showBorders ? 0.75 : 0.95}"/>`;
    })
    .join('');
  const lakesSvg = drawLakes
    ? GREAT_LAKES.features
        .map((lk) => {
          const d = cleanPath(pg(lk), 0.9);
          return d ? `<path d="${d}" fill="${PAL.ocean}" stroke="${PAL.lakeStroke}" stroke-width="1.05"/>` : '';
        })
        .join('')
    : '';
  return gratSvg + polys + lakesSvg;
}

function geoShade(proj, coords, fill, opacity = 0.55, stroke = '') {
  const poly = { type: 'Polygon', coordinates: [coords] };
  const pg = d3Geo.geoPath(proj);
  const d = cleanPath(pg(poly), 0.8);
  if (!d) return '';
  return `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"${stroke ? ` stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4,3"` : ''}/>`;
}

function mapRegionText(proj, lon, lat, text, opts = {}) {
  const pt = proj([lon, lat]);
  if (!pt) return '';
  const fsPx = opts.fontSize || 12.2;
  const color = opts.color || '#57534e';
  const weight = opts.weight || 700;
  const ls = opts.letterSpacing || 1.6;
  const italic = opts.italic ? ' font-style="italic"' : '';
  return `<text x="${pt[0].toFixed(1)}" y="${pt[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif"${italic} font-size="${fsPx}" font-weight="${weight}" letter-spacing="${ls}" fill="${color}" opacity="${opts.opacity || 0.72}">${esc(text)}</text>`;
}

function geoBox(west, south, east, north) {
  return {
    type: 'Polygon',
    coordinates: [[[west, south], [west, north], [east, north], [east, south], [west, south]]],
  };
}

// ---------------------------------------------------------------------------
// MAP 1: The Thirteen Colonies, Regions & Backcountry Migration (1713–41)
// ---------------------------------------------------------------------------
function buildMap1() {
  const bbox = geoBox(-88.5, 29.0, -61.5, 47.0);
  const proj = d3Geo.geoMercator().fitExtent([[26, MAP_Y + 14], [W - 26, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries10, (name) => {
    if (name === 'United States of America') return '#f2e4ce';
    if (name === 'Canada') return PAL.canada;
    return PAL.land;
  }, true, true);

  const appalachians = [[-84.5, 34.4], [-82.7, 35.8], [-81.0, 37.2], [-79.2, 38.7], [-77.4, 40.2], [-75.5, 41.3], [-73.5, 42.6], [-71.5, 44.1]];
  const wagonRoad = [[-75.2, 40.0], [-77.1, 39.9], [-78.9, 38.5], [-80.1, 37.3], [-80.8, 35.2], [-81.5, 33.8]];

  const labels = [
    mapRegionText(proj, -73.0, 46.2, 'NEW FRANCE (CANADA)', { color: '#4d5d45', fontSize: 11.8 }),
    mapRegionText(proj, -65.2, 34.0, 'Atlantic Ocean', { color: '#4b6b84', fontSize: 15.5, italic: true, letterSpacing: 1.0, weight: 600, opacity: 0.85 }),
    pill(proj([-67.0, 43.4])[0] + 6, proj([-67.0, 43.4])[1] - 32, 'New England (shipping)', { stroke: PAL.patriot, color: PAL.patriot, fontSize: 12.6 }),
    pill(proj([-68.2, 39.9])[0], proj([-68.2, 39.9])[1] + 2, 'Middle Colonies (grain)', { stroke: PAL.gold, color: PAL.gold, fontSize: 12.6 }),
    pill(proj([-72.4, 35.8])[0] + 38, proj([-72.4, 35.8])[1] + 10, 'Southern Colonies (rice/tobacco)', { stroke: PAL.britain, color: PAL.britain, fontSize: 12.4 }),
    pinAndLabel(proj, -71.06, 42.36, 'Boston', 72, -16, { stroke: PAL.patriot, fontSize: 12.8 }),
    pinAndLabel(proj, -74.0, 40.71, 'New York', 78, -28, { stroke: PAL.ink, fontSize: 12.8 }),
    pinAndLabel(proj, -75.16, 39.95, 'Philadelphia', 94, 30, { stroke: PAL.gold, color: PAL.gold, fontSize: 12.8 }),
    pinAndLabel(proj, -76.7, 37.27, 'Williamsburg', 98, 12, { stroke: PAL.britain, fontSize: 12.6 }),
    pinAndLabel(proj, -79.93, 32.78, 'Charleston', 86, 8, { stroke: PAL.britain, fontSize: 12.8 }),
    pinAndLabel(proj, -81.09, 32.08, 'Savannah (1733)', 82, 42, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.4 }),
    pill(proj([-84.0, 41.2])[0] + 12, proj([-84.0, 41.2])[1] + 6, 'Interior Nations', { bg: '#eff6ff', stroke: PAL.france, color: PAL.france, fontSize: 12.6 }),
    pill(proj([-84.8, 37.2])[0], proj([-84.8, 37.2])[1], 'Appalachian Mts.', { bg: '#fef3c7', stroke: PAL.gold, color: PAL.gold, fontSize: 12.4 }),
    pill(proj([-83.4, 33.8])[0] - 28, proj([-83.4, 33.8])[1] + 16, 'Great Wagon Rd.', { bg: '#fff', stroke: PAL.purple, color: PAL.purple, fontSize: 12.2 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, appalachians, PAL.gold, 3.4, '7,4'),
    routePath(proj, wagonRoad, PAL.purple, 3.1, '', 'arr-purp'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba1',
    title: 'The Thirteen Colonies & Backcountry Migration (1713–41)',
    subtitle: 'Three coastal regions vs. the Appalachian frontier — Scots-Irish & German settlement along the Great Wagon Road',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.purple, label: 'Great Wagon Road migration' },
      { type: 'line', color: PAL.gold, dash: '7,4', label: 'Appalachian barrier' },
      { type: 'box', color: '#f2e4ce', stroke: PAL.border, label: 'British territory (1713)' },
      { type: 'box', color: PAL.canada, stroke: PAL.coast, label: 'New France (Canada)' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 2: Golden Age of Piracy & Suppression Campaigns (1713–22)
// ---------------------------------------------------------------------------
function buildMap2() {
  const bbox = geoBox(-86, 16, -63, 44.5);
  const proj = d3Geo.geoMercator().fitExtent([[26, MAP_Y + 14], [W - 26, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries10, (name) => {
    if (name === 'United States of America') return '#f2e4ce';
    if (name === 'Canada') return PAL.canada;
    if (['Bahamas', 'Jamaica', 'Cuba', 'Haiti', 'Dominican Rep.', 'The Bahamas', 'Dominican Republic'].includes(name)) return '#f5d9a8';
    return PAL.land;
  }, true, false);

  // Strict open-water Atlantic tracks: Bellamy through Windward Passage east of Bahamas; Blackbeard hugging Atlantic coast
  const bellamyTrack = [[-76.8, 17.6], [-74.3, 19.9], [-73.2, 21.6], [-71.5, 24.8], [-70.2, 31.5], [-69.96, 41.94]];
  const blackbeardTrack = [[-77.35, 25.04], [-78.8, 29.5], [-79.6, 32.7], [-77.2, 34.0], [-75.97, 35.11]];
  const maynardTrack = [[-76.3, 37.0], [-75.5, 36.1], [-75.85, 35.2]];

  const labels = [
    mapRegionText(proj, -66.0, 35.8, 'Atlantic Ocean', { color: '#4b6b84', fontSize: 15, italic: true, letterSpacing: 1.0, weight: 600, opacity: 0.85 }),
    pinAndLabel(proj, -69.96, 41.94, 'Cape Cod (Whydah, 1717)', -134, -22, { stroke: PAL.purple, color: PAL.purple, fontSize: 12.6 }),
    pinAndLabel(proj, -76.7, 37.27, 'Williamsburg (Spotswood)', -134, -18, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.6 }),
    pinAndLabel(proj, -75.97, 35.11, 'Ocracoke (Blackbeard, 1718)', 142, 4, { stroke: PAL.britain, color: PAL.britain, fontSize: 12.6 }),
    pinAndLabel(proj, -79.93, 32.78, 'Charleston (May 1718)', -128, 2, { stroke: PAL.britain, fontSize: 12.6 }),
    pinAndLabel(proj, -77.35, 25.04, 'Nassau (Rogers, 1718)', 124, 16, { stroke: PAL.gold, color: PAL.gold, fontSize: 12.6 }),
    pinAndLabel(proj, -76.8, 17.95, 'Jamaica & Caribbean', -106, 20, { stroke: PAL.ink, fontSize: 12.6 }),
    pill(proj([-68.3, 28.0])[0], proj([-68.3, 28.0])[1], 'Open-ocean pirate lanes', { bg: '#fff', stroke: PAL.purple, color: PAL.purple, fontSize: 12.4 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, bellamyTrack, PAL.purple, 2.9, '7,4', 'arr-purp'),
    routePath(proj, blackbeardTrack, PAL.britain, 3.1, '', 'arr-brit'),
    routePath(proj, maynardTrack, PAL.emerald, 2.9, '', 'arr-em'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba2',
    title: 'Piracy & Royal Suppression in American Waters (1713–22)',
    subtitle: '‘Black Sam’ Bellamy, Edward Teach (‘Blackbeard’), Nassau pardons & Spotswood’s expedition to Ocracoke',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.purple, dash: '7,4', label: 'Bellamy (to 1717)' },
      { type: 'line', color: PAL.britain, label: 'Blackbeard (to 1718)' },
      { type: 'line', color: PAL.emerald, label: 'Lt. Maynard (1718)' },
      { type: 'box', color: '#f5d9a8', stroke: PAL.border, label: 'Caribbean havens' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 3: The ‘Atlantic Trade Triangle’ & Plantation Regions (1713–41)
// ---------------------------------------------------------------------------
function buildMap3() {
  const bbox = geoBox(-92, 0.5, 18, 56.5);
  const proj = d3Geo.geoNaturalEarth1().fitExtent([[22, MAP_Y + 14], [W - 22, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries50, (name) => {
    if (name === 'United Kingdom') return '#c8d6eb';
    if (name === 'United States of America') return '#f2e0c4';
    if (name === 'Canada') return PAL.canada;
    if (['Jamaica', 'Cuba', 'Haiti', 'Dominican Rep.', 'Puerto Rico'].includes(name)) return '#f5d0a9';
    return PAL.land;
  }, true, false);

  // Strict open-water Atlantic legs curving west of Senegal/Cape Verde & south of Cuba
  const leg1 = [[-2.6, 51.5], [-11.0, 43.5], [-17.5, 31.0], [-19.6, 16.5], [-14.5, 6.8], [-1.5, 5.1]];
  const leg2 = [[-1.5, 5.1], [-22.0, 8.6], [-48.0, 13.0], [-64.0, 15.8], [-76.8, 17.9]];
  const leg2b = [[-76.8, 17.9], [-79.9, 32.8]];
  const leg3 = [[-79.9, 32.8], [-58, 39], [-32, 46], [-2.6, 51.5]];

  const labels = [
    pinAndLabel(proj, -2.6, 51.5, 'Bristol & Liverpool', -116, -26, { stroke: PAL.patriot, color: PAL.patriot, fontSize: 12.8 }),
    pinAndLabel(proj, -1.5, 5.1, 'West Africa', -28, -42, { stroke: PAL.britain, color: PAL.britain, fontSize: 12.8 }),
    pinAndLabel(proj, -76.8, 17.9, 'West Indies (sugar)', 18, 42, { stroke: PAL.gold, color: PAL.gold, fontSize: 12.6 }),
    pinAndLabel(proj, -79.9, 32.8, 'SC Rice & VA Tobacco', -106, -18, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.6 }),
    pill(proj([-19.5, 29.0])[0] - 96, proj([-19.5, 29.0])[1], '1. Cloth, iron & guns', { bg: '#eff6ff', stroke: PAL.patriot, color: PAL.patriot, fontSize: 12.6 }),
    pill(proj([-40.0, 12.2])[0], proj([-40.0, 12.2])[1] + 24, '2. Middle Passage (captives)', { bg: '#fff7ed', stroke: PAL.britain, color: PAL.britain, fontSize: 12.6 }),
    pill(proj([-42.0, 44.5])[0], proj([-42.0, 44.5])[1] - 24, '3. Sugar, rum, tobacco & rice', { bg: '#ecfdf5', stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.6 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, leg1, PAL.patriot, 3.2, '', 'arr-pat'),
    routePath(proj, leg2, PAL.britain, 3.4, '', 'arr-brit'),
    routePath(proj, leg2b, PAL.britain, 2.9, '6,4', 'arr-brit'),
    routePath(proj, leg3, PAL.emerald, 3.2, '', 'arr-em'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba3',
    title: 'The ‘Atlantic Trade Triangle’ (1713–41)',
    subtitle: 'Manufactured goods → West Africa → Middle Passage to West Indies & plantations → raw produce to Britain',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.patriot, label: '1. Manufactured goods' },
      { type: 'line', color: PAL.britain, label: '2. Middle Passage' },
      { type: 'line', color: PAL.emerald, label: '3. Sugar, tobacco & rice' },
      { type: 'box', color: '#f5d0a9', stroke: PAL.border, label: 'West Indies' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 4: Slave Revolts & Fear — Stono / Fort Mose (1739) & New York (1741)
// ---------------------------------------------------------------------------
function buildMap4() {
  const bbox = geoBox(-85.5, 27.2, -69.5, 43.2);
  const proj = d3Geo.geoMercator().fitExtent([[26, MAP_Y + 14], [W - 26, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries10, (name) => {
    if (name === 'United States of America') return '#f2e4ce';
    return PAL.land;
  }, true, false);

  // Soft amber sanctuary tint over Spanish Florida (south of ~30.65°N)
  const floridaTint = geoShade(
    proj,
    [[-85.5, 30.65], [-81.4, 30.72], [-80.5, 29.0], [-80.0, 27.0], [-82.5, 27.0], [-83.4, 29.2], [-85.5, 29.8], [-85.5, 30.65]],
    PAL.florida,
    0.68,
    PAL.gold
  );

  const stonoRoute = [[-80.2, 32.75], [-80.55, 32.25], [-81.0, 31.3], [-81.32, 29.9]];

  const labels = [
    mapRegionText(proj, -75.8, 41.8, 'NEW YORK', { fontSize: 11.4, color: '#645849' }),
    mapRegionText(proj, -81.8, 34.4, 'SOUTH CAROLINA', { fontSize: 11.2, color: '#645849' }),
    mapRegionText(proj, -83.8, 33.1, 'GEORGIA', { fontSize: 11.2, color: '#3b6e55' }),
    mapRegionText(proj, -84.0, 30.15, 'SPANISH FLORIDA', { fontSize: 10.6, color: '#854d0e' }),
    mapRegionText(proj, -72.8, 30.5, 'Atlantic Ocean', { color: '#4b6b84', fontSize: 15, italic: true, letterSpacing: 1.0, weight: 600, opacity: 0.85 }),
    pinAndLabel(proj, -74.0, 40.71, 'New York Conspiracy (1741)', 124, -10, { stroke: PAL.purple, color: PAL.purple, fontSize: 12.8 }),
    pill(proj([-74.0, 40.71])[0] + 124, proj([-74.0, 40.71])[1] + 24, 'Fort George fires • 34 executed', { bg: '#faf5ff', stroke: PAL.purple, color: PAL.purple, fontSize: 11.8 }),
    pinAndLabel(proj, -80.2, 32.75, 'Stono River (Sep 1739)', 126, -6, { stroke: PAL.britain, color: PAL.britain, fontSize: 12.8 }),
    pinAndLabel(proj, -81.09, 32.08, 'Savannah, GA (1735 ban)', -138, -2, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.4 }),
    pinAndLabel(proj, -81.32, 29.9, 'Fort Mose / St. Augustine', 128, 12, { stroke: PAL.gold, color: PAL.gold, fontSize: 12.6 }),
    pill(proj([-81.32, 29.9])[0] + 128, proj([-81.32, 29.9])[1] + 44, 'Spanish free Black sanctuary', { bg: '#fffbeb', stroke: PAL.gold, color: PAL.gold, fontSize: 11.8 }),
    pinAndLabel(proj, -76.7, 37.27, 'Chesapeake tobacco', 110, 4, { stroke: PAL.ink, fontSize: 12.6 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    floridaTint,
    routePath(proj, stonoRoute, PAL.britain, 4.0, '7,4', 'arr-brit'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba4',
    title: 'Flashpoints of Resistance & Fear (1739–41)',
    subtitle: 'Stono Rebellion’s march toward Spanish Florida (Fort Mose) & the New York Conspiracy panic of 1741',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.britain, dash: '7,4', label: 'Stono escape route (1739)' },
      { type: 'box', color: PAL.florida, stroke: PAL.gold, label: 'Spanish sanctuary (Florida)' },
      { type: 'box', color: '#faf5ff', stroke: PAL.purple, label: '1741 NY panic' },
      { type: 'box', color: '#f2e4ce', stroke: PAL.border, label: 'British colonies' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 5: French & Indian War (1754–63) & Proclamation Line of 1763
// ---------------------------------------------------------------------------
function buildMap5() {
  const bbox = geoBox(-89, 34, -57.5, 50.5);
  const proj = d3Geo.geoMercator().fitExtent([[22, MAP_Y + 14], [W - 22, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries10, (name) => {
    if (name === 'Canada') return PAL.canada;
    if (name === 'United States of America') return '#f2e4ce';
    return PAL.land;
  }, true, true);

  const procLine = [[-84.5, 34.4], [-82.7, 35.8], [-81.0, 37.2], [-79.2, 38.7], [-77.4, 40.2], [-75.5, 41.3], [-73.5, 42.6], [-71.5, 44.1], [-69.5, 45.2]];

  const labels = [
    mapRegionText(proj, -78.2, 48.2, 'NEW FRANCE (CANADA)', { color: '#4d5d45', fontSize: 12.2 }),
    mapRegionText(proj, -64.5, 48.6, 'ST. LAWRENCE', { color: '#4b6b84', fontSize: 10.6, italic: true }),
    pinAndLabel(proj, -59.98, 45.9, 'Louisbourg (1745/58)', -76, -34, { stroke: PAL.patriot, color: PAL.patriot, fontSize: 12.6 }),
    pinAndLabel(proj, -71.2, 46.81, 'Quebec (1759)', 4, -30, { stroke: PAL.britain, color: PAL.britain, fontSize: 12.8 }),
    pinAndLabel(proj, -73.57, 45.5, 'Montreal (1760)', -100, -22, { stroke: PAL.britain, fontSize: 12.6 }),
    pinAndLabel(proj, -73.71, 43.42, 'Ft. William Henry (1757)', 122, 16, { stroke: PAL.gold, color: PAL.gold, fontSize: 12.2 }),
    pinAndLabel(proj, -79.99, 40.44, 'Ft. Duquesne / Pitt', -112, 12, { stroke: PAL.britain, fontSize: 12.4 }),
    pinAndLabel(proj, -83.05, 42.33, 'Ft. Detroit (1763)', -96, -28, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.6 }),
    pinAndLabel(proj, -76.3, 40.04, 'Paxton / Conestoga', 108, 42, { stroke: PAL.purple, color: PAL.purple, fontSize: 12.2 }),
    pinAndLabel(proj, -75.16, 39.95, 'Philadelphia', 88, 2, { stroke: PAL.ink, fontSize: 12.6 }),
    pill(proj([-85.0, 37.8])[0], proj([-85.0, 37.8])[1], 'Ohio River Valley', { bg: '#eff6ff', stroke: PAL.france, color: PAL.france, fontSize: 12.6 }),
    pill(proj([-73.0, 36.2])[0] + 6, proj([-73.0, 36.2])[1], '1763 Proclamation Line', { bg: '#fef3c7', stroke: PAL.gold, color: PAL.gold, fontSize: 12.6 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, procLine, PAL.gold, 4.0, '8,4'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba5',
    title: 'French & Indian War (1754–63) & the Proclamation Line',
    subtitle: 'Louisbourg, Ohio Valley, Quebec (1759), Pontiac’s sieges (1763) & the Appalachian settlement ban',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.gold, dash: '8,4', label: '1763 Proclamation Line' },
      { type: 'box', color: PAL.canada, stroke: PAL.coast, label: 'New France (British 1763)' },
      { type: 'box', color: '#f2e4ce', stroke: PAL.border, label: 'British colonies' },
      { type: 'box', color: '#eff6ff', stroke: PAL.france, label: 'Ohio Valley' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 6: Resistance to Revolution — Boston, New York & Philadelphia (1770–75)
// ---------------------------------------------------------------------------
function buildMap6() {
  const bbox = geoBox(-78.5, 38.2, -69.2, 43.6);
  const proj = d3Geo.geoMercator().fitExtent([[26, MAP_Y + 14], [W - 26, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries10, (name) => {
    if (name === 'United States of America') return '#f2e4ce';
    return PAL.land;
  }, true, false);

  // Actual overland Boston Post Road corridor (no cutting across Long Island Sound water)
  const postRoad = [
    [-71.06, 42.36], [-71.80, 42.26], [-72.68, 41.76], [-72.93, 41.31],
    [-73.65, 41.02], [-74.00, 40.71], [-74.76, 40.22], [-75.16, 39.95],
  ];

  const labels = [
    mapRegionText(proj, -72.9, 42.18, 'MASSACHUSETTS', { fontSize: 10.6, color: '#645849' }),
    mapRegionText(proj, -72.4, 41.55, 'CT', { fontSize: 10.6, color: '#645849' }),
    mapRegionText(proj, -75.4, 42.6, 'NEW YORK', { fontSize: 11.4, color: '#645849' }),
    mapRegionText(proj, -74.55, 39.65, 'NJ', { fontSize: 10.8, color: '#645849' }),
    mapRegionText(proj, -76.9, 40.8, 'PENNSYLVANIA', { fontSize: 11.4, color: '#645849' }),
    mapRegionText(proj, -70.6, 39.6, 'Atlantic Ocean', { color: '#4b6b84', fontSize: 15, italic: true, letterSpacing: 1.0, weight: 600, opacity: 0.85 }),
    pinAndLabel(proj, -71.35, 42.46, 'Lexington & Concord (1775)', -146, -24, { stroke: PAL.britain, color: PAL.britain, fontSize: 12.6 }),
    pinAndLabel(proj, -71.06, 42.36, 'Boston (1770 • 1773)', 102, 22, { stroke: PAL.britain, color: PAL.britain, fontSize: 12.8 }),
    pinAndLabel(proj, -71.41, 41.82, 'Rhode Island', 86, 44, { stroke: PAL.ink, fontSize: 12.4 }),
    pinAndLabel(proj, -74.0, 40.71, 'New York (Sons of Liberty)', 124, 14, { stroke: PAL.patriot, color: PAL.patriot, fontSize: 12.6 }),
    pinAndLabel(proj, -75.16, 39.95, 'Philadelphia (Congresses)', -140, -16, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.6 }),
    pill(proj([-74.9, 42.0])[0] - 58, proj([-74.9, 42.0])[1] + 6, 'Committees of Correspondence', { bg: '#fff', stroke: PAL.patriot, color: PAL.patriot, fontSize: 12.6 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, postRoad, PAL.patriot, 3.2, '6,4', 'arr-pat'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba6',
    title: 'From Protest to War: Boston to Philadelphia (1770–75)',
    subtitle: 'Boston flashpoints, the Intolerable Acts (1774), Continental Congresses & Lexington–Concord (1775)',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.patriot, dash: '6,4', label: 'Overland Post Road dispatches' },
      { type: 'box', color: '#f2e4ce', stroke: PAL.border, label: 'Thirteen Colonies' },
      { type: 'box', color: '#fff', stroke: PAL.britain, label: 'Flashpoint / battle' },
      { type: 'box', color: '#ecfdf5', stroke: PAL.emerald, label: 'Continental Congress' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 7: War of Independence — Saratoga (1777) to Yorktown (1781)
// ---------------------------------------------------------------------------
function buildMap7() {
  const bbox = geoBox(-84.5, 31.2, -68.0, 46.5);
  const proj = d3Geo.geoMercator().fitExtent([[26, MAP_Y + 14], [W - 26, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries10, (name) => {
    if (name === 'United States of America') return '#f2e4ce';
    if (name === 'Canada') return PAL.canada;
    return PAL.land;
  }, true, true);

  const burgoyne = [[-73.57, 45.5], [-73.38, 44.1], [-73.6, 43.0]];
  const washingtonSouth = [[-74.0, 40.7], [-74.76, 40.22], [-75.16, 39.95], [-76.6, 38.5], [-76.5, 37.23]];
  const frenchFleet = [[-69.8, 33.8], [-73.5, 35.4], [-75.9, 36.9], [-76.35, 37.18]];

  const labels = [
    mapRegionText(proj, -76.5, 45.7, 'BRITISH CANADA', { color: '#4d5d45', fontSize: 11.8 }),
    pinAndLabel(proj, -73.57, 45.5, 'Montreal (launch)', 86, -12, { stroke: PAL.britain, fontSize: 12.2 }),
    pinAndLabel(proj, -73.6, 43.0, 'Saratoga (Oct 1777)', -130, -8, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.8 }),
    pinAndLabel(proj, -71.06, 42.36, 'Boston', 62, -10, { stroke: PAL.ink, fontSize: 12.4 }),
    pinAndLabel(proj, -74.0, 40.71, 'New York (British HQ)', 106, -4, { stroke: PAL.britain, fontSize: 12.4 }),
    pinAndLabel(proj, -74.76, 40.22, 'Trenton (1776)', 84, 30, { stroke: PAL.patriot, fontSize: 12.0 }),
    pinAndLabel(proj, -75.45, 40.1, 'Valley Forge / Phil.', -124, -12, { stroke: PAL.patriot, fontSize: 12.4 }),
    pinAndLabel(proj, -76.5, 37.23, 'Yorktown (Oct 1781)', 118, -6, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.8 }),
    pinAndLabel(proj, -79.93, 32.78, 'Charleston (1780)', -106, 16, { stroke: PAL.britain, fontSize: 12.4 }),
    pill(proj([-71.0, 34.4])[0] + 10, proj([-71.0, 34.4])[1] + 20, 'De Grasse’s French fleet (1781)', { bg: '#eff6ff', stroke: PAL.france, color: PAL.france, fontSize: 12.4 }),
    pill(proj([-80.6, 36.8])[0] - 18, proj([-80.6, 36.8])[1] + 6, 'British supply lines stretched', { bg: '#fff', stroke: PAL.britain, color: PAL.britain, fontSize: 12.0 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    routePath(proj, burgoyne, PAL.britain, 3.0, '', 'arr-brit'),
    routePath(proj, washingtonSouth, PAL.patriot, 3.1, '', 'arr-pat'),
    routePath(proj, frenchFleet, PAL.france, 3.2, '7,4', 'arr-pat'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba7',
    title: 'War of Independence: Saratoga to Yorktown (1776–81)',
    subtitle: 'Burgoyne’s northern defeat (1777), Washington & Rochambeau’s march south & French naval blockade (1781)',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.britain, label: 'Burgoyne (1777)' },
      { type: 'line', color: PAL.patriot, label: 'Washington’s march (1781)' },
      { type: 'line', color: PAL.france, dash: '7,4', label: 'French fleet (1781)' },
      { type: 'box', color: PAL.canada, stroke: PAL.coast, label: 'British Canada' },
    ],
  });
}

// ---------------------------------------------------------------------------
// MAP 8: Peace of Paris (1783), Indigenous Lands & Loyalist Exile
// ---------------------------------------------------------------------------
function buildMap8() {
  const bbox = geoBox(-95.5, 25.0, -58.0, 49.0);
  const proj = d3Geo.geoMercator().fitExtent([[22, MAP_Y + 14], [W - 22, H - FOOT_H - 14]], bbox);
  const land = drawLand(proj, countries10, (name) => {
    if (name === 'United States of America') return '#e8dfcd';
    if (name === 'Canada') return PAL.canada;
    return PAL.land;
  }, true, true);

  // Actual 1783 Treaty of Paris Mississippi River western boundary + Spanish Florida tint
  const mississippi = [[-93.2, 45.2], [-91.2, 43.0], [-90.2, 38.6], [-89.1, 37.0], [-90.0, 35.1], [-91.1, 32.3], [-91.4, 31.0], [-89.2, 29.1]];
  const spFlorida = geoShade(
    proj,
    [[-90.4, 31.0], [-85.0, 31.0], [-81.4, 30.7], [-80.5, 29.0], [-80.1, 25.4], [-81.6, 25.3], [-82.8, 27.6], [-83.8, 29.8], [-87.5, 30.2], [-90.4, 30.2], [-90.4, 31.0]],
    PAL.florida,
    0.72,
    PAL.gold
  );

  const toNovaScotia = [[-74.0, 40.7], [-68.5, 42.1], [-65.3, 43.75]];
  const toHalifax = [[-74.0, 40.7], [-66.5, 43.0], [-63.57, 44.65]];
  const toNiagara = [[-74.2, 42.7], [-76.8, 43.1], [-79.07, 43.25]];

  const labels = [
    mapRegionText(proj, -75.0, 47.7, 'BRITISH NORTH AMERICA', { color: '#4d5d45', fontSize: 12.0 }),
    pinAndLabel(proj, -63.57, 44.65, 'Halifax (~35k Loyalists)', -28, -34, { stroke: PAL.patriot, color: PAL.patriot, fontSize: 12.4 }),
    pinAndLabel(proj, -65.32, 43.75, 'Birchtown (Black Loyalists)', 80, 34, { stroke: PAL.emerald, color: PAL.emerald, fontSize: 12.2 }),
    pinAndLabel(proj, -79.07, 43.25, 'Niagara / Grand River', -126, -24, { stroke: PAL.purple, color: PAL.purple, fontSize: 12.4 }),
    pinAndLabel(proj, -74.0, 40.71, 'New York (1783 exit)', 104, 16, { stroke: PAL.britain, fontSize: 12.4 }),
    pill(proj([-85.0, 39.2])[0], proj([-85.0, 39.2])[1], '1783 US border: Mississippi', { bg: '#fff', stroke: PAL.gold, color: PAL.gold, fontSize: 12.4 }),
    pill(proj([-84.0, 35.4])[0], proj([-84.0, 35.4])[1], 'Indigenous allies excluded', { bg: '#faf5ff', stroke: PAL.purple, color: PAL.purple, fontSize: 12.4 }),
    pill(proj([-82.0, 28.1])[0] + 42, proj([-82.0, 28.1])[1], 'Spanish Florida (1783)', { bg: '#fffbeb', stroke: PAL.gold, color: PAL.gold, fontSize: 12.4 }),
    compassRose(W - 52, H - FOOT_H - 48),
  ].join('\n');

  const content = [
    land,
    spFlorida,
    routePath(proj, mississippi, PAL.gold, 3.6, '6,3'),
    routePath(proj, toNovaScotia, PAL.emerald, 3.1, '', 'arr-em'),
    routePath(proj, toHalifax, PAL.patriot, 2.9, '6,4', 'arr-pat'),
    routePath(proj, toNiagara, PAL.purple, 3.1, '', 'arr-purp'),
    labels,
  ].join('\n');

  return wrapSvg({
    id: 'ba8',
    title: 'Aftermath of 1783: New Borders & Loyalist Exile',
    subtitle: 'Peace of Paris borders, exclusion of Indigenous nations & Loyalist resettlement to Nova Scotia and Niagara',
    mapContent: content,
    legendItems: [
      { type: 'line', color: PAL.gold, dash: '6,3', label: 'Mississippi border (1783)' },
      { type: 'line', color: PAL.patriot, dash: '6,4', label: 'Halifax / Nova Scotia' },
      { type: 'line', color: PAL.emerald, label: 'Birchtown (Black Loyalists)' },
      { type: 'box', color: PAL.canada, stroke: PAL.coast, label: 'British North America' },
    ],
  });
}

const MAPS = [
  { file: 'ba_map_01_thirteen_colonies_1713.svg', fn: buildMap1 },
  { file: 'ba_map_02_piracy_atlantic_coast.svg', fn: buildMap2 },
  { file: 'ba_map_03_atlantic_trade_triangle.svg', fn: buildMap3 },
  { file: 'ba_map_04_stono_florida_ny.svg', fn: buildMap4 },
  { file: 'ba_map_05_french_indian_war_1763.svg', fn: buildMap5 },
  { file: 'ba_map_06_boston_philadelphia_1775.svg', fn: buildMap6 },
  { file: 'ba_map_07_war_of_independence_1776_81.svg', fn: buildMap7 },
  { file: 'ba_map_08_loyalist_exile_1783.svg', fn: buildMap8 },
];

async function main() {
  const failures = [];
  for (const m of MAPS) {
    const svg = m.fn();
    const outPath = path.join(OUT_DIR, m.file);
    fs.writeFileSync(outPath, svg, 'utf8');
    const pngPath = path.join(QA_DIR, m.file.replace(/\.svg$/, '.png'));
    try {
      await verifyAndScreenshotSvg(outPath, pngPath, W);
      console.log(`✅ ${m.file} — 0 overlaps, 0 edge clips (${Math.round(svg.length / 1024)} KB)`);
    } catch (err) {
      console.log(`⚠️ ${m.file} — ${err.message}`);
      failures.push(m.file);
    }
  }
  if (failures.length) {
    console.log(`\nFailed collision check on: ${failures.join(', ')}`);
    process.exitCode = 1;
  } else {
    console.log(`\n🎉 ALL 8 d3-geo MAPS PASSED 0-OVERLAP / 0-CLIP GATE! PNGs in ${QA_DIR}`);
  }
}

main();
