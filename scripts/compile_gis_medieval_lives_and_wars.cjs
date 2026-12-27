/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Stage 2 Unit 5: `medieval_lives_and_wars` (Year 7, 1100–1485)
 *
 * Compiles 7 crisp archival SVG maps using Natural Earth 1:10m / 1:50m vectors
 * (`world-atlas/countries-10m.json` and `countries-50m.json`), with complete
 * continental fills, spherical winding normalization (`rewindForD3`), print-safe
 * opacity, 100% blank monochrome outline map for L4 Right-Page lab, and
 * automated Chrome 0px overlap / edge-clip PNG verification.
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'medieval_lives_and_wars', 'maps');
const RENDERS_DIR = path.join(ROOT, 'temp_backups', 'gis_renders_medieval_lives_and_wars');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const topo10m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-10m.json'), 'utf8'));
const topo50m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'));

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function geoBox(minLon, minLat, maxLon, maxLat) {
  return {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [minLon, minLat],
        [maxLon, minLat],
        [minLon, maxLat],
        [maxLon, maxLat],
      ],
    },
  };
}

function subsetFeatures(topo, bounds, pad = 12) {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const geoms = topo.objects.countries.geometries.filter((g) => {
    const feat = topojson.feature(topo, g);
    const [[bMinLon, bMinLat], [bMaxLon, bMaxLat]] = d3Geo.geoBounds(feat);
    return bMaxLon >= minLon - pad && bMinLon <= maxLon + pad && bMaxLat >= minLat - pad && bMinLat <= maxLat + pad;
  });
  return { geoms, fc: rewindForD3(topojson.feature(topo, { type: 'GeometryCollection', geometries: geoms })) };
}

function curveBetween(proj, [lon1, lat1], [lon2, lat2], bend = -28) {
  const p1 = proj([lon1, lat1]);
  const p2 = proj([lon2, lat2]);
  if (!p1 || !p2) return '';
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
}

function polylinePath(proj, coords) {
  const pts = coords.map((c) => proj(c)).filter(Boolean);
  if (pts.length < 2) return '';
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
}

function pinSvg(proj, lon, lat, label, opts = {}) {
  const p = proj([lon, lat]);
  if (!p) return '';
  const [x, y] = p;
  const r = opts.r || 6;
  const fill = opts.fill || '#991b1b';
  const anchor = opts.anchor || 'start';
  const dx = opts.dx !== undefined ? opts.dx : (anchor === 'end' ? -10 : anchor === 'middle' ? 0 : 10);
  const dy = opts.dy !== undefined ? opts.dy : 4;
  const fs = opts.fontSize || 13;
  const sub = opts.sub ? `<tspan x="${(x + dx).toFixed(1)}" dy="${fs + 1}" font-size="${fs - 2.5}" font-weight="500" fill="#475569">${esc(opts.sub)}</tspan>` : '';
  return `
  <g>
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="2"/>
    <text data-check-box="1" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}"
      font-family="Outfit, Arial, sans-serif" font-size="${fs}" font-weight="700" fill="#0f172a"
      paint-order="stroke" stroke="#fbfaf6" stroke-width="4" stroke-linejoin="round">${esc(label)}${sub}</text>
  </g>`;
}

function regionLabel(proj, lon, lat, label, opts = {}) {
  const p = proj([lon, lat]);
  if (!p) return '';
  const color = opts.color || '#64748b';
  const fs = opts.fontSize || 12;
  const italic = opts.italic ? 'font-style="italic"' : '';
  const ls = opts.letterSpacing || '1.4';
  return `<text data-check-box="1" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="${opts.anchor || 'middle'}"
    font-family="Outfit, Arial, sans-serif" font-size="${fs}" font-weight="700" letter-spacing="${ls}" ${italic} fill="${color}"
    paint-order="stroke" stroke="${opts.halo || '#f5f0e6'}" stroke-width="3.5" stroke-linejoin="round">${esc(label)}</text>`;
}

function frameSvg({ W, H, mapTop = 64, footerH = 66, title, subtitle, legendItems, body, defsExtra = '' }) {
  const mapBot = H - footerH;
  const legendSvg = legendItems
    .map((it) => {
      const swatch = it.type === 'line'
        ? `<line x1="0" y1="7" x2="22" y2="7" stroke="${it.color}" stroke-width="${it.sw || 3}" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''}/>`
        : `<circle cx="9" cy="7" r="5.5" fill="${it.color}" stroke="#fff" stroke-width="1.5"/>`;
      return `<g transform="translate(${it.x},${H - footerH + 16})">${swatch}<text x="28" y="11" font-family="Outfit, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1e293b">${esc(it.label)}</text></g>`;
    })
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <defs>
    <clipPath id="mapClip"><rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}"/></clipPath>
    <marker id="arrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#991b1b"/>
    </marker>
    <marker id="arrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
    </marker>
    <marker id="arrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e"/>
    </marker>
    <marker id="arrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
    ${defsExtra}
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#fbfaf6"/>
  <rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}" fill="#dce8f2"/>
  <g clip-path="url(#mapClip)">${body}</g>
  <rect x="0" y="0" width="${W}" height="${mapTop}" fill="#1e293b"/>
  <text x="24" y="29" font-family="Lora, Georgia, serif" font-size="20" font-weight="700" fill="#f8fafc">${esc(title)}</text>
  <text x="24" y="50" font-family="Outfit, Arial, sans-serif" font-size="12.5" font-weight="500" fill="#cbd5e1">${esc(subtitle)}</text>
  <text x="${W - 24}" y="38" text-anchor="end" font-family="Outfit, Arial, sans-serif" font-size="11" font-weight="600" letter-spacing="1.2" fill="#94a3b8">HISTORYSTEP ATLAS • NATURAL EARTH</text>
  <rect x="0" y="${mapBot}" width="${W}" height="${footerH}" fill="#f1ece1" stroke="#cbd5e1" stroke-width="1"/>
  ${legendSvg}
  <text x="${W - 24}" y="${H - 12}" text-anchor="end" font-family="Outfit, Arial, sans-serif" font-size="10.5" fill="#64748b">Vector boundaries: Natural Earth (Public Domain) • HistoryStep Original Cartography</text>
</svg>`;
}

function renderBaseCountries(proj, topo, bounds, fillMain = '#efe8d8', fillNeighbour = '#e6dfd0', focusNames = new Set(['United Kingdom'])) {
  const pathGen = d3Geo.geoPath(proj);
  const { fc } = subsetFeatures(topo, bounds, 12);
  return fc.features
    .map((f) => {
      const name = (f.properties && f.properties.name) || '';
      const fill = focusNames.has(name) ? fillMain : fillNeighbour;
      const stroke = focusNames.has(name) ? '#64748b' : '#94a3b8';
      const sw = focusNames.has(name) ? 1.15 : 0.7;
      return `<path d="${cleanPath(pathGen(f))}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    })
    .join('\n');
}

function compassRose(x, y) {
  return `<g transform="translate(${x},${y})">
    <circle r="19" fill="#fbfaf6" fill-opacity="0.88" stroke="#64748b" stroke-width="1"/>
    <polygon points="0,-14 4,0 0,3 -4,0" fill="#1e293b"/>
    <polygon points="0,14 4,0 0,-3 -4,0" fill="#94a3b8"/>
    <text x="0" y="-17" text-anchor="middle" font-family="Outfit, Arial, sans-serif" font-size="9" font-weight="700" fill="#1e293b">N</text>
  </g>`;
}

const maps = [];

// =========================================================================
// MAP 0: UNIT ERA ATLAS (1400×840) — Britain, Ireland & France (1100–1485)
// =========================================================================
{
  const W = 1400, H = 840, mapTop = 68, footerH = 68;
  const bounds = [-11.5, 41.0, 14.5, 59.0];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 18], [W - 32, H - footerH - 18]], geoBox(-10.5, 41.6, 13.5, 58.6));
  const body = `
    ${renderBaseCountries(proj, topo50m, bounds, '#e8dcc4', '#efe9dc', new Set(['United Kingdom', 'Ireland', 'France']))}
    <path d="${curveBetween(proj, [0.40, 52.75], [12.49, 41.90], -35)}" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    <path d="${curveBetween(proj, [-1.40, 50.90], [0.11, 49.49], -18)}" fill="none" stroke="#991b1b" stroke-width="2.8" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [0.34, 46.58], [-0.12, 51.50], 26)}" fill="none" stroke="#b45309" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrAmber)"/>
    ${regionLabel(proj, -8.5, 54.5, 'IRELAND', { color: '#475569', fontSize: 12 })}
    ${regionLabel(proj, -4.1, 56.9, 'SCOTLAND', { color: '#0f766e', fontSize: 12 })}
    ${regionLabel(proj, -4.3, 51.9, 'WALES', { color: '#6d28d9', fontSize: 11 })}
    ${regionLabel(proj, 2.5, 46.2, 'FRANCE', { color: '#475569', fontSize: 13 })}
    ${regionLabel(proj, -5.6, 49.7, 'ENGLISH CHANNEL', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${regionLabel(proj, 4.5, 55.2, 'NORTH SEA', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${pinSvg(proj, -2.59, 56.56, 'Arbroath', { fill: '#0f766e', anchor: 'start', dx: 10, dy: -2, sub: '1320 letter' })}
    ${pinSvg(proj, -3.93, 56.09, 'Bannockburn', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 4, sub: '1314' })}
    ${pinSvg(proj, -3.83, 53.28, 'Conwy', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: -6, sub: 'Welsh Iron Ring' })}
    ${pinSvg(proj, -1.79, 53.83, 'Towton', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -10, sub: '1461' })}
    ${pinSvg(proj, -1.40, 52.62, 'Bosworth', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 20, sub: '22 Aug 1485' })}
    ${pinSvg(proj, 0.40, 52.75, 'King’s Lynn', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: -16, sub: 'Margery Kempe' })}
    ${pinSvg(proj, -1.80, 51.07, 'Salisbury', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 14, sub: 'Doom painting' })}
    ${pinSvg(proj, 2.13, 50.46, 'Agincourt', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4, sub: '1415' })}
    ${pinSvg(proj, 1.90, 47.90, 'Orléans', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: 'Joan, 1429' })}
    ${pinSvg(proj, 0.34, 46.58, 'Poitiers (Aquitaine)', { fill: '#b45309', anchor: 'end', dx: -10, dy: 4, sub: 'Eleanor' })}
    ${pinSvg(proj, -0.35, 44.83, 'Castillon / Bordeaux', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 12, sub: '1453 end' })}
    ${pinSvg(proj, 12.49, 41.90, 'Rome', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 4, sub: 'Pilgrimage' })}
    ${compassRose(W - 58, mapTop + 48)}
  `;
  maps.push({
    name: 'mlw_era_atlas_britain_france_1100_1485.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)',
      subtitle: 'Parish England, Aquitaine, Wales, Scotland, and the Hundred Years’ War across one connected world',
      legendItems: [
        { x: 24, type: 'line', color: '#1d4ed8', dash: '6 4', label: 'Pilgrimage & parish links' },
        { x: 265, type: 'line', color: '#b45309', dash: '6 4', label: 'Aquitaine / women’s networks' },
        { x: 545, type: 'dot', color: '#0f766e', label: 'Scotland / Wales sovereignty' },
        { x: 825, type: 'line', color: '#991b1b', label: 'Hundred Years’ War & 1485' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 1: L1 — PARISH FAITH, ALABASTERS & PILGRIMAGE SHRINES (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-5.8, 50.0, 2.5, 55.2];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-5.3, 50.2, 2.2, 54.8));
  const body = `
    ${renderBaseCountries(proj, topo10m, bounds, '#f0e7d5', '#e4ddd0')}
    <path d="${curveBetween(proj, [-1.80, 51.07], [1.08, 51.28], -16)}" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    <path d="${curveBetween(proj, [-1.15, 52.95], [0.85, 52.89], -18)}" fill="none" stroke="#b45309" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrAmber)"/>
    ${regionLabel(proj, -4.1, 52.3, 'WALES', { color: '#475569', fontSize: 11.5 })}
    ${regionLabel(proj, 1.5, 54.0, 'NORTH SEA', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${pinSvg(proj, -1.80, 51.07, 'Salisbury', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'St Thomas Doom painting' })}
    ${pinSvg(proj, 1.08, 51.28, 'Canterbury', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -16, sub: 'Major pilgrimage shrine' })}
    ${pinSvg(proj, 0.85, 52.89, 'Walsingham', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: -4, sub: 'Norfolk shrine' })}
    ${pinSvg(proj, 1.62, 52.32, 'Blythburgh', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 16, sub: 'Suffolk parish nave' })}
    ${pinSvg(proj, -1.15, 52.95, 'Nottingham', { fill: '#b45309', anchor: 'end', dx: -10, dy: -4, sub: 'Alabaster workshops' })}
    ${pinSvg(proj, -1.08, 53.96, 'York', { fill: '#475569', anchor: 'start', dx: 10, dy: 4, sub: 'Minster stained glass' })}
    ${pinSvg(proj, -2.22, 52.19, 'Worcester', { fill: '#475569', anchor: 'end', dx: -10, dy: 4, sub: 'Carved misericords' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'mlw_l1_parish_shrines_england.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Parish England: Doom Paintings, Alabasters & Shrines (c. 1150–1485)',
      subtitle: 'Ordinary villages raised stone towers, bought painted carvings, and walked pilgrimage roads together',
      legendItems: [
        { x: 24, type: 'dot', color: '#991b1b', label: 'Doom wall painting' },
        { x: 235, type: 'dot', color: '#1d4ed8', label: 'Pilgrimage shrine' },
        { x: 430, type: 'dot', color: '#b45309', label: 'Alabaster carving hub' },
        { x: 660, type: 'dot', color: '#0f766e', label: 'Surviving parish roof / glass' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 2: L2 — WOMEN'S WORLDS: AQUITAINE, KING'S LYNN & GRESHAM (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-5.5, 43.0, 14.0, 54.5];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-4.5, 43.6, 13.0, 54.0));
  const body = `
    ${renderBaseCountries(proj, topo50m, bounds, '#efe4cc', '#e5dfd2', new Set(['United Kingdom', 'France']))}
    <path d="${curveBetween(proj, [0.34, 46.58], [-0.12, 51.50], 24)}" fill="none" stroke="#b45309" stroke-width="2.8" marker-end="url(#arrAmber)"/>
    <path d="${curveBetween(proj, [0.40, 52.75], [12.49, 41.90], -30)}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    ${regionLabel(proj, 1.4, 45.2, 'AQUITAINE', { color: '#b45309', fontSize: 12 })}
    ${regionLabel(proj, 5.8, 53.4, 'NORTH SEA', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${pinSvg(proj, 1.21, 52.90, 'Gresham', { fill: '#0f766e', anchor: 'start', dx: 10, dy: -6, sub: 'Margaret Paston (1448)' })}
    ${pinSvg(proj, 0.40, 52.75, 'King’s Lynn', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -4, sub: 'Margery Kempe' })}
    ${pinSvg(proj, -1.08, 53.96, 'York', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -2, sub: 'Archbishop trial' })}
    ${pinSvg(proj, -0.12, 51.50, 'London', { fill: '#475569', anchor: 'start', dx: 10, dy: 16, sub: 'John Paston I' })}
    ${pinSvg(proj, 0.05, 47.18, 'Fontevraud', { fill: '#b45309', anchor: 'start', dx: 10, dy: -2, sub: 'Eleanor’s abbey' })}
    ${pinSvg(proj, 0.34, 46.58, 'Poitiers', { fill: '#b45309', anchor: 'end', dx: -10, dy: 10, sub: 'Ducal court' })}
    ${pinSvg(proj, 12.49, 41.90, 'Rome', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 4, sub: 'Margery’s pilgrimage' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'mlw_l2_womens_worlds_aquitaine_norfolk.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Women’s Worlds: Eleanor, Margery & Margaret (c. 1150–1450)',
      subtitle: 'Three ranks of female power stretching from Aquitaine’s royal court to Norfolk manors and Rome',
      legendItems: [
        { x: 24, type: 'dot', color: '#b45309', label: 'Eleanor of Aquitaine' },
        { x: 240, type: 'dot', color: '#1d4ed8', label: 'Margery Kempe & pilgrimage' },
        { x: 525, type: 'dot', color: '#0f766e', label: 'Margaret Paston (Gresham)' },
        { x: 785, type: 'dot', color: '#475569', label: 'Law & family contact' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 3: L3 — FOUR NATIONS: WALES & SCOTLAND (1277–1406) (1080×760)
// =========================================================================
{
  const W = 1080, H = 760, mapTop = 62, footerH = 62;
  const bounds = [-7.8, 50.8, 2.2, 58.6];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-7.1, 51.0, 1.5, 58.0));
  const body = `
    ${renderBaseCountries(proj, topo10m, bounds, '#f0e7d5', '#e4ddd0', new Set(['United Kingdom', 'Ireland']))}
    <path d="${curveBetween(proj, [-1.1, 52.8], [-3.93, 56.09], 20)}" fill="none" stroke="#991b1b" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrRed)"/>
    ${regionLabel(proj, -4.3, 57.1, 'SCOTLAND', { color: '#0f766e', fontSize: 13 })}
    ${regionLabel(proj, -4.3, 51.95, 'WALES', { color: '#6d28d9', fontSize: 12.5 })}
    ${regionLabel(proj, -6.7, 53.7, 'IRELAND', { color: '#475569', fontSize: 11.5 })}
    ${regionLabel(proj, -1.0, 52.4, 'ENGLAND', { color: '#7c2d12', fontSize: 12.5 })}
    ${pinSvg(proj, -2.59, 56.56, 'Arbroath', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 2, sub: '1320 Declaration' })}
    ${pinSvg(proj, -3.93, 56.09, 'Bannockburn', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 2, sub: 'June 1314' })}
    ${pinSvg(proj, -3.19, 55.95, 'Edinburgh', { fill: '#475569', anchor: 'start', dx: 10, dy: 10 })}
    ${pinSvg(proj, -3.45, 53.29, 'Rhuddlan', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -8, sub: '1284 Statute' })}
    ${pinSvg(proj, -3.83, 53.28, 'Conwy', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -36, sub: 'Iron Ring castle' })}
    ${pinSvg(proj, -4.27, 53.14, 'Caernarfon', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -2, sub: '1283 stronghold' })}
    ${pinSvg(proj, -4.11, 52.86, 'Harlech', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 20 })}
    ${pinSvg(proj, -4.08, 52.60, 'Pennal', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: 28, sub: 'Glyndŵr 1406' })}
    ${pinSvg(proj, -3.42, 52.14, 'Cilmeri', { fill: '#6d28d9', anchor: 'start', dx: 10, dy: 6, sub: 'Llywelyn killed 1282' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'mlw_l3_four_nations_wales_scotland_1282_1406.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Four Nations: Wales, Scotland & English Campaigns (1277–1406)',
      subtitle: 'Sovereign realms defending distinct laws, castles, and identities against Plantagenet expansion',
      legendItems: [
        { x: 24, type: 'dot', color: '#991b1b', label: 'Edward I castle / Statute' },
        { x: 265, type: 'dot', color: '#6d28d9', label: 'Welsh resistance & law' },
        { x: 500, type: 'dot', color: '#0f766e', label: 'Scottish victory & Arbroath' },
        { x: 760, type: 'line', color: '#991b1b', dash: '6 4', label: 'Campaign north' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 4: L4 — HUNDRED YEARS' WAR, AGINCOURT & JOAN (1337–1453) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-5.6, 43.3, 6.2, 53.0];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-4.8, 43.8, 5.5, 52.3));
  const body = `
    ${renderBaseCountries(proj, topo10m, bounds, '#efe4cc', '#e5dfd2', new Set(['United Kingdom', 'France']))}
    <path d="${curveBetween(proj, [-1.40, 50.91], [0.11, 49.49], -14)}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    <path d="${polylinePath(proj, [[0.11, 49.49], [1.45, 50.10], [2.13, 50.46]])}" fill="none" stroke="#991b1b" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [1.90, 47.90], [4.03, 49.25], -18)}" fill="none" stroke="#b45309" stroke-width="2.6" marker-end="url(#arrAmber)"/>
    ${regionLabel(proj, -1.8, 51.8, 'ENGLAND', { color: '#7c2d12', fontSize: 12 })}
    ${regionLabel(proj, 2.2, 46.2, 'FRANCE', { color: '#475569', fontSize: 13 })}
    ${regionLabel(proj, -2.5, 49.9, 'ENGLISH CHANNEL', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, -1.40, 50.91, 'Southampton', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -2, sub: '1415 departure' })}
    ${pinSvg(proj, 0.11, 49.49, 'Harfleur', { fill: '#991b1b', anchor: 'end', dx: -12, dy: -4, sub: 'Siege 1415' })}
    ${pinSvg(proj, 2.13, 50.46, 'Agincourt', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 2, sub: '25 Oct 1415' })}
    ${pinSvg(proj, 1.09, 49.44, 'Rouen', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 14, sub: 'Joan’s trial 1431' })}
    ${pinSvg(proj, 2.35, 48.86, 'Paris', { fill: '#475569', anchor: 'start', dx: 10, dy: 14 })}
    ${pinSvg(proj, 4.03, 49.25, 'Reims', { fill: '#b45309', anchor: 'start', dx: 10, dy: -4, sub: 'Coronation 1429' })}
    ${pinSvg(proj, 1.90, 47.90, 'Orléans', { fill: '#b45309', anchor: 'end', dx: -10, dy: 6, sub: 'Siege lifted 1429' })}
    ${pinSvg(proj, -0.18, 44.85, 'Castillon', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: '1453 cannon victory' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'mlw_l4_hundred_years_war_1337_1453.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'The Hundred Years’ War, Agincourt & Joan of Arc (1337–1453)',
      subtitle: 'From cross-Channel longbow campaigns in 1415 to Joan’s relief of Orléans (1429) and Castillon (1453)',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: '1415 Agincourt campaign' },
        { x: 265, type: 'line', color: '#b45309', label: 'Joan’s 1429 Loire–Reims march' },
        { x: 550, type: 'dot', color: '#1d4ed8', label: '1431 trial site' },
        { x: 730, type: 'dot', color: '#0f766e', label: '1453 war’s end' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 5: L4 BLANK OUTLINE MONO MAP (680×265) — ZERO BOXES, DOTS OR LABELS!
// =========================================================================
{
  const W = 680, H = 265;
  const bounds = [-5.8, 43.2, 6.2, 53.0];
  const proj = d3Geo.geoMercator().fitExtent([[12, 8], [W - 12, H - 8]], geoBox(-4.8, 43.8, 5.5, 52.3));
  const pathGen = d3Geo.geoPath(proj);
  const { fc } = subsetFeatures(topo10m, bounds, 8);
  const paths = fc.features
    .map((f) => `<path d="${cleanPath(pathGen(f))}" fill="#ffffff" stroke="#000000" stroke-width="1.05" stroke-linejoin="round"/>`)
    .join('\n  ');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice">
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  ${paths}
</svg>`;
  // Blank outline map has no text labels to overlap-check — write directly and print coords for scaffolding!
  const blankPath = path.join(OUT_DIR, 'mlw_l4_blank_outline_mono.svg');
  fs.writeFileSync(blankPath, svg, 'utf8');
  // Log exact projected pin coords in 680×265 viewBox so scaffolding pins land cleanly on coastlines/cities!
  const pts = [
    ['southampton', -1.40, 50.91],
    ['agincourt', 2.13, 50.46],
    ['rouen', 1.09, 49.44],
    ['orleans', 1.90, 47.90],
    ['castillon', -0.18, 44.85],
  ];
  console.log('📍 Blank mono map exact pin coordinates (viewBox 0 0 680 265):');
  for (const [id, lon, lat] of pts) {
    const [px, py] = proj([lon, lat]);
    console.log(`   ${id}: x=${px.toFixed(1)}, y=${py.toFixed(1)}`);
  }
}

// =========================================================================
// MAP 6: L5 — WARS OF THE ROSES & BOSWORTH (1453–1485) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-5.8, 50.0, 2.5, 55.2];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-5.2, 50.2, 2.0, 54.8));
  const body = `
    ${renderBaseCountries(proj, topo10m, bounds, '#f0e7d5', '#e4ddd0')}
    <path d="${curveBetween(proj, [-4.97, 51.71], [-1.40, 52.62], -26)}" fill="none" stroke="#1d4ed8" stroke-width="2.8" marker-end="url(#arrBlue)"/>
    <path d="${curveBetween(proj, [-1.40, 52.62], [-0.12, 51.50], 18)}" fill="none" stroke="#b45309" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrAmber)"/>
    ${regionLabel(proj, -4.1, 52.6, 'WALES', { color: '#475569', fontSize: 11.5 })}
    ${regionLabel(proj, 1.4, 53.9, 'NORTH SEA', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${pinSvg(proj, -1.81, 54.28, 'Middleham', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: -4, sub: 'Richard’s northern base' })}
    ${pinSvg(proj, -1.26, 53.83, 'Towton', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -2, sub: 'Battle 1461' })}
    ${pinSvg(proj, -1.40, 52.62, 'Bosworth (Fenn Lane)', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -16, sub: '22 Aug 1485' })}
    ${pinSvg(proj, -1.13, 52.64, 'Leicester Greyfriars', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: '2012 dig' })}
    ${pinSvg(proj, -4.97, 51.71, 'Milford Haven', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 14, sub: 'Henry Tudor lands 1485' })}
    ${pinSvg(proj, -0.12, 51.50, 'London / Tower', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: '1483 crisis, 1485 crown' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'mlw_l5_wars_of_roses_bosworth_1453_1485.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'The Wars of the Roses, Bosworth & Leicester (1453–1485)',
      subtitle: 'Key battlefields, Henry Tudor’s 1485 march from Wales, and the modern digs reshaping 1485',
      legendItems: [
        { x: 24, type: 'dot', color: '#991b1b', label: 'Major battle site' },
        { x: 205, type: 'line', color: '#1d4ed8', label: 'Henry Tudor’s 1485 march' },
        { x: 455, type: 'dot', color: '#0f766e', label: '2012 Greyfriars excavation' },
        { x: 705, type: 'dot', color: '#6d28d9', label: 'Middleham stronghold' },
      ],
      body,
    }),
  });
}

(async () => {
  let failed = 0;
  for (const m of maps) {
    const svgPath = path.join(OUT_DIR, m.name);
    const pngPath = path.join(RENDERS_DIR, m.name.replace(/\.svg$/, '.png'));
    fs.writeFileSync(svgPath, m.svg, 'utf8');
    try {
      await verifyAndScreenshotSvg(svgPath, pngPath, m.W);
      console.log(`✅ PASS 0-overlap / 0-clip: ${m.name}`);
    } catch (e) {
      failed++;
      console.error(`❌ ${e.message}`);
    }
  }
  if (failed > 0) process.exit(1);
})();
