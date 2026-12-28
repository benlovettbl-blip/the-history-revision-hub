/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Stage 2 Unit 6: `early_modern_empires` (Year 8, c. 1450–1750)
 *
 * Compiles 7 crisp archival SVG + WebP maps using Natural Earth 1:50m vectors
 * (`world-atlas/countries-50m.json`), with complete continental fills, spherical
 * winding normalization (`rewindForD3`), print-safe opacity, 100% blank monochrome
 * outline map for L2 Right-Page `d3_geo_significance_matrix`, and automated Chrome
 * 0px overlap / edge-clip PNG verification + WebP export.
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const sharp = require('sharp');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'early_modern_empires', 'maps');
const RENDERS_DIR = path.join(ROOT, 'temp_backups', 'gis_renders_early_modern_empires');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const topo50m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'));
const worldFC = rewindForD3(topojson.feature(topo50m, topo50m.objects.countries));
const land50m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'land-50m.json'), 'utf8'));
const landFC = rewindForD3(topojson.feature(land50m, land50m.objects.land));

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

function curveBetween(proj, [lon1, lat1], [lon2, lat2], bend = -24) {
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
  const sub = opts.sub
    ? `<tspan x="${(x + dx).toFixed(1)}" dy="${fs + 1}" font-size="${fs - 2.5}" font-weight="500" fill="#475569">${esc(opts.sub)}</tspan>`
    : '';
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
  const ls = opts.letterSpacing || '1.3';
  return `<text data-check-box="1" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="${opts.anchor || 'middle'}"
    font-family="Outfit, Arial, sans-serif" font-size="${fs}" font-weight="700" letter-spacing="${ls}" ${italic} fill="${color}"
    paint-order="stroke" stroke="${opts.halo || '#f5f0e6'}" stroke-width="3.5" stroke-linejoin="round">${esc(label)}</text>`;
}

function renderWorldBase(proj, focusNames = new Set(), fillMain = '#efe4cc', fillNeighbour = '#e6dfd0') {
  const pathGen = d3Geo.geoPath(proj);
  return worldFC.features
    .map((f) => {
      const name = (f.properties && f.properties.name) || '';
      if (name === 'Antarctica') return '';
      const d = cleanPath(pathGen(f));
      if (!d) return '';
      const fill = focusNames.has(name) ? fillMain : fillNeighbour;
      const stroke = focusNames.has(name) ? '#64748b' : '#94a3b8';
      const sw = focusNames.has(name) ? 1.05 : 0.65;
      return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    })
    .filter(Boolean)
    .join('\n');
}

function frameSvg({ W, H, mapTop = 64, footerH = 66, title, subtitle, legendItems, body }) {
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

function compassRose(x, y) {
  return `<g transform="translate(${x},${y})">
    <circle r="18" fill="#fbfaf6" fill-opacity="0.88" stroke="#64748b" stroke-width="1"/>
    <polygon points="0,-13 4,0 0,3 -4,0" fill="#1e293b"/>
    <polygon points="0,13 4,0 0,-3 -4,0" fill="#94a3b8"/>
    <text x="0" y="-16" text-anchor="middle" font-family="Outfit, Arial, sans-serif" font-size="9" font-weight="700" fill="#1e293b">N</text>
  </g>`;
}

const maps = [];

// =========================================================================
// MAP 0: UNIT ERA ATLAS (1400×840) — Global Early Modern Empires (1450–1750)
// =========================================================================
{
  const W = 1400, H = 840, mapTop = 64, footerH = 66;
  const proj = d3Geo.geoNaturalEarth1().fitExtent([[28, mapTop + 18], [W - 28, H - footerH - 18]], geoBox(-122, -45, 148, 62));
  const focus = new Set(['Turkey', 'Egypt', 'Iraq', 'Greece', 'India', 'Pakistan', 'Bangladesh', 'China', 'Mexico', 'Peru', 'Bolivia', 'Spain', 'Italy', 'Germany', 'United Kingdom']);
  const body = `
    ${renderWorldBase(proj, focus, '#efe4cc', '#e5dfd2')}
    <path d="${polylinePath(proj, [[-65.75, -19.58], [-58.4, -34.6], [-40.0, -24.0], [-28.0, -4.0], [-30.0, 22.0], [-5.98, 37.39]])}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="7 4" marker-end="url(#arrBlue)"/>
    <path d="${polylinePath(proj, [[-99.9, 16.86], [-115, 16.2], [-126, 15.8]])}" fill="none" stroke="#0f766e" stroke-width="2.6" marker-end="url(#arrTeal)"/>
    <path d="${polylinePath(proj, [[150, 15.6], [136, 15.2], [122.2, 14.7]])}" fill="none" stroke="#0f766e" stroke-width="2.6" marker-end="url(#arrTeal)"/>
    <path d="${polylinePath(proj, [[121.8, 31.2], [120.5, 23.8], [113.5, 21.5], [104.2, 1.5], [96.5, 5.5], [75.78, 11.25]])}" fill="none" stroke="#b45309" stroke-width="2.6" marker-end="url(#arrAmber)"/>
    <path d="${curveBetween(proj, [75.78, 11.25], [40.11, -3.22], 32)}" fill="none" stroke="#b45309" stroke-width="2.4" stroke-dasharray="5 4" marker-end="url(#arrAmber)"/>
    ${regionLabel(proj, -42, 24, 'ATLANTIC OCEAN', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${regionLabel(proj, 78, -16, 'INDIAN OCEAN', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${pinSvg(proj, 28.97, 41.01, 'Istanbul', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -6, sub: 'Ottoman capital (1453)' })}
    ${pinSvg(proj, 78.01, 27.18, 'Agra & Delhi', { fill: '#b45309', anchor: 'end', dx: -10, dy: 4, sub: 'Mughal heartland' })}
    ${pinSvg(proj, 116.40, 39.90, 'Beijing', { fill: '#0f766e', anchor: 'start', dx: 10, dy: -4, sub: 'Ming & Qing court' })}
    ${pinSvg(proj, 8.27, 49.99, 'Mainz & Venice', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: -8, sub: 'Print & science' })}
    ${pinSvg(proj, -99.13, 19.43, 'Tenochtitlán', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -4, sub: 'Aztec capital' })}
    ${pinSvg(proj, -71.97, -13.53, 'Cusco', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 2, sub: 'Inca capital' })}
    ${pinSvg(proj, -65.75, -19.58, 'Potosí', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 12, sub: 'Silver mountain' })}
    ${pinSvg(proj, 120.98, 14.60, 'Manila', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 6, sub: 'Silver-silk hub' })}
    ${pinSvg(proj, 40.11, -3.22, 'Malindi', { fill: '#b45309', anchor: 'start', dx: 10, dy: 6, sub: 'Zheng He link' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'eme_era_atlas_early_modern_empires_1450_1750.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Gunpowder & Oceanic Empires: The Connected Early Modern World (c. 1450–1750)',
      subtitle: 'Ottoman, Mughal, Ming–Qing, European print, and Aztec–Inca worlds linked by silver, textiles, and sea lanes',
      legendItems: [
        { x: 24, type: 'dot', color: '#991b1b', label: 'Imperial capitals' },
        { x: 210, type: 'line', color: '#b45309', label: 'Indian Ocean voyages' },
        { x: 430, type: 'line', color: '#1d4ed8', dash: '6 4', label: 'Atlantic silver route' },
        { x: 660, type: 'line', color: '#0f766e', label: 'Pacific Manila galleon silver' },
        { x: 940, type: 'dot', color: '#6d28d9', label: 'Print & science hubs' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 1: L1 — OTTOMAN EMPIRE ACROSS THREE CONTINENTS (1453–1566) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-2, 23, 49, 49.5));
  const focus = new Set(['Turkey', 'Greece', 'Bulgaria', 'Serbia', 'Hungary', 'Egypt', 'Syria', 'Iraq', 'Algeria', 'Tunisia', 'Libya', 'Israel', 'Jordan', 'Lebanon', 'Bosnia and Herz.', 'Albania', 'Macedonia']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e2c6', '#e6dfd0')}
    <path d="${curveBetween(proj, [28.97, 41.01], [16.37, 48.21], -22)}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [28.97, 41.01], [31.23, 30.04], 24)}" fill="none" stroke="#b45309" stroke-width="2.6" marker-end="url(#arrAmber)"/>
    <path d="${curveBetween(proj, [28.97, 41.01], [44.36, 33.31], -16)}" fill="none" stroke="#b45309" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrAmber)"/>
    <path d="${polylinePath(proj, [[28.97, 41.01], [25.6, 37.8], [21.0, 35.6], [14.5, 35.4], [8.5, 37.6], [3.05, 36.75]])}" fill="none" stroke="#0f766e" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrTeal)"/>
    ${regionLabel(proj, 17, 35.5, 'MEDITERRANEAN SEA', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${regionLabel(proj, 34.5, 43.3, 'BLACK SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 28.97, 41.01, 'Constantinople / Istanbul', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -6, sub: 'Conquered 1453' })}
    ${pinSvg(proj, 22.94, 40.64, 'Salonika', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 12, sub: '1492 Sephardic refuge' })}
    ${pinSvg(proj, 20.45, 44.81, 'Belgrade', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Taken 1521' })}
    ${pinSvg(proj, 16.37, 48.21, 'Vienna', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -2, sub: 'Siege halted 1529' })}
    ${pinSvg(proj, 28.22, 36.44, 'Rhodes', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 12, sub: 'Naval win 1522' })}
    ${pinSvg(proj, 31.23, 30.04, 'Cairo', { fill: '#b45309', anchor: 'end', dx: -10, dy: 6, sub: 'Mamluk Egypt 1517' })}
    ${pinSvg(proj, 44.36, 33.31, 'Baghdad', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: 'Taken 1534' })}
    ${pinSvg(proj, 3.05, 36.75, 'Algiers', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: 'Ottoman fleet base' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'eme_l1_ottoman_mediterranean_1453_1566.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'The Ottoman Empire Across Three Continents (1453–1566)',
      subtitle: 'From Mehmed II’s siege of Constantinople (1453) to Suleiman the Magnificent’s land and naval reach',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: 'Danube & Balkan campaigns' },
        { x: 270, type: 'line', color: '#b45309', label: 'Middle East & Egypt routes' },
        { x: 525, type: 'line', color: '#0f766e', dash: '6 4', label: 'Mediterranean fleet & trade' },
        { x: 785, type: 'dot', color: '#1d4ed8', label: 'Western siege limit' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 2: L2 — MUGHAL INDIA: BABUR, AKBAR & NUR JAHAN (1526–1658) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(64, 11, 95, 36.5));
  const focus = new Set(['India', 'Pakistan', 'Bangladesh', 'Afghanistan']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e4ca', '#e5dfd2')}
    <path d="${polylinePath(proj, [[69.17, 34.52], [74.35, 31.55], [76.96, 29.39], [77.21, 28.61], [78.01, 27.18]])}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [78.01, 27.18], [72.83, 21.17], 22)}" fill="none" stroke="#0f766e" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrTeal)"/>
    <path d="${curveBetween(proj, [78.01, 27.18], [90.41, 23.81], -18)}" fill="none" stroke="#b45309" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrAmber)"/>
    ${regionLabel(proj, 67.5, 16.5, 'ARABIAN SEA', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${regionLabel(proj, 88.5, 16.5, 'BAY OF BENGAL', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${pinSvg(proj, 69.17, 34.52, 'Kabul', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Babur’s base' })}
    ${pinSvg(proj, 74.35, 31.55, 'Lahore', { fill: '#b45309', anchor: 'end', dx: -10, dy: -4, sub: 'Imperial court city' })}
    ${pinSvg(proj, 76.96, 29.39, 'Panipat', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -8, sub: 'Cannon win 1526' })}
    ${pinSvg(proj, 77.66, 27.09, 'Fatehpur Sikri', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: 12, sub: 'Akbar’s debate hall' })}
    ${pinSvg(proj, 78.01, 27.18, 'Agra', { fill: '#b45309', anchor: 'start', dx: 10, dy: 2, sub: 'Taj Mahal & Red Fort' })}
    ${pinSvg(proj, 72.83, 21.17, 'Surat', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 4, sub: 'Gujarat port & textiles' })}
    ${pinSvg(proj, 90.41, 23.81, 'Dhaka (Bengal)', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: 'Fine cotton muslin' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'eme_l2_mughal_india_1526_1658.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Mughal India: Imperial Capitals, Trade Ports & Textiles (1526–1658)',
      subtitle: 'From Babur’s victory at Panipat (1526) to Akbar’s Fatehpur Sikri, Nur Jahan’s court, and Bengal-Gujarat trade',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: 'Babur’s 1526 campaign' },
        { x: 255, type: 'dot', color: '#b45309', label: 'Imperial capitals' },
        { x: 445, type: 'dot', color: '#6d28d9', label: 'Ibadat Khana debate hub' },
        { x: 700, type: 'line', color: '#0f766e', dash: '6 4', label: 'Cotton & silk trade links' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 2B: L2 BLANK OUTLINE MONO MAP (680×265) — ZOOMED SOUTH ASIA, COASTLINES ONLY (ZERO 1947 PARTITION LINES!)
// =========================================================================
{
  const W = 680, H = 265;
  const proj = d3Geo.geoMercator()
    .fitExtent([[48, 8], [W - 48, H - 8]], geoBox(64, 10, 96, 36.5))
    .clipExtent([[-2, -2], [W + 2, H + 2]]);
  const pathGen = d3Geo.geoPath(proj);
  const paths = landFC.features
    .map((f) => {
      const d = cleanPath(pathGen(f));
      if (!d) return '';
      return `<path d="${d}" fill="none" stroke="#000000" stroke-width="1.05" stroke-linejoin="round"/>`;
    })
    .filter(Boolean)
    .join('\n  ');
  // Subtle natural river references (Indus + Ganges) for classroom orientation (zero labels/dots!)
  const indus = cleanPath(pathGen({ type: 'LineString', coordinates: [[79.0, 32.0], [74.8, 34.8], [72.2, 32.5], [70.5, 29.0], [68.4, 25.5], [67.4, 24.0]] }));
  const ganges = cleanPath(pathGen({ type: 'LineString', coordinates: [[78.9, 30.9], [78.1, 29.8], [80.3, 26.5], [83.0, 25.3], [86.0, 25.2], [89.5, 24.2], [90.6, 22.3]] }));
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet">
  <defs><clipPath id="eme-map-clip"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <g clip-path="url(#eme-map-clip)">
  ${paths}
  <path d="${indus}" fill="none" stroke="#64748b" stroke-width="0.6" stroke-dasharray="3 2"/>
  <path d="${ganges}" fill="none" stroke="#64748b" stroke-width="0.6" stroke-dasharray="3 2"/>
  </g>
</svg>`;
  fs.writeFileSync(path.join(OUT_DIR, 'eme_l2_mughal_blank_outline_mono.svg'), svg, 'utf8');
  const pts = [
    ['panipat', 76.96, 29.39],
    ['fatehpur_sikri', 77.66, 27.09],
    ['agra', 78.01, 27.18],
    ['surat', 72.83, 21.17],
    ['dhaka', 90.41, 23.81],
    ['kabul', 69.17, 34.52],
  ];
  console.log('📍 L2 Blank mono map exact pin coords (viewBox 0 0 680 265):');
  for (const [id, lon, lat] of pts) {
    const [px, py] = proj([lon, lat]);
    console.log(`   ${id}: x=${px.toFixed(1)}, y=${py.toFixed(1)}`);
  }
}

// =========================================================================
// MAP 3: L3 — MING & QING CHINA: ZHENG HE & SILVER TRADE (1405–1750) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(36, -6, 134, 48));
  const focus = new Set(['China', 'Mongolia', 'Taiwan']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e4cc', '#e5dfd2')}
    <path d="${polylinePath(proj, [[121.6, 31.2], [122.0, 27.5], [119.2, 23.6], [113.6, 22.1], [105.0, 7.5], [102.25, 2.19], [96.0, 5.5], [75.78, 11.25], [56.25, 26.85]])}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [75.78, 11.25], [40.11, -3.22], 22)}" fill="none" stroke="#991b1b" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [120.98, 14.60], [113.26, 23.13], -14)}" fill="none" stroke="#1d4ed8" stroke-width="2.8" marker-end="url(#arrBlue)"/>
    <path d="${curveBetween(proj, [129.87, 32.75], [118.79, 32.06], 18)}" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="5 4" marker-end="url(#arrBlue)"/>
    ${regionLabel(proj, 68, 4, 'INDIAN OCEAN', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${regionLabel(proj, 115, 13, 'SOUTH CHINA SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 116.40, 39.90, 'Beijing', { fill: '#b45309', anchor: 'end', dx: -10, dy: -6, sub: 'Forbidden City & Qing court' })}
    ${pinSvg(proj, 118.79, 32.06, 'Nanjing', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Zheng He shipyards' })}
    ${pinSvg(proj, 117.18, 29.27, 'Jingdezhen', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 12, sub: 'Blue-and-white kilns' })}
    ${pinSvg(proj, 113.26, 23.13, 'Guangzhou (Canton)', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 12, sub: 'Tea & silk export port' })}
    ${pinSvg(proj, 120.98, 14.60, 'Manila', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 4, sub: 'American silver relay' })}
    ${pinSvg(proj, 102.25, 2.19, 'Melaka', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Fleet supply hub' })}
    ${pinSvg(proj, 75.78, 11.25, 'Calicut', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Pepper & spice port' })}
    ${pinSvg(proj, 40.11, -3.22, 'Malindi', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4, sub: '1414 giraffe gift' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'eme_l3_ming_qing_maritime_silver_1405_1750.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Ming & Qing China: Zheng He’s Voyages & Global Silver Flows (1405–1750)',
      subtitle: 'Treasure-fleet Indian Ocean routes (1405–1433) alongside Manila and Japanese silver feeding Chinese workshops',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: 'Zheng He treasure fleets (1405–33)' },
        { x: 315, type: 'line', color: '#1d4ed8', label: 'Silver inflows (Manila & Japan)' },
        { x: 585, type: 'dot', color: '#0f766e', label: 'Porcelain & tea hubs' },
        { x: 785, type: 'dot', color: '#b45309', label: 'Imperial capital' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 4: L4 — PRINT, RENAISSANCE & SCIENTIFIC NETWORKS (1450–1687) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-6, 33, 31, 56.5));
  const focus = new Set(['Germany', 'Italy', 'United Kingdom', 'Poland', 'France', 'Netherlands', 'Turkey', 'Greece', 'Czechia']);
  const body = `
    ${renderWorldBase(proj, focus, '#efe5d0', '#e5dfd2')}
    <path d="${curveBetween(proj, [28.97, 41.01], [12.31, 45.44], 24)}" fill="none" stroke="#0f766e" stroke-width="2.6" marker-end="url(#arrTeal)"/>
    <path d="${curveBetween(proj, [8.27, 49.99], [12.31, 45.44], -18)}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [8.27, 49.99], [-0.12, 51.50], 18)}" fill="none" stroke="#991b1b" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [19.68, 54.35], [11.88, 45.41], -24)}" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="5 4" marker-end="url(#arrBlue)"/>
    ${regionLabel(proj, 16, 36.2, 'MEDITERRANEAN SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 8.27, 49.99, 'Mainz', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Gutenberg press c. 1450' })}
    ${pinSvg(proj, 12.31, 45.44, 'Venice & Padua', { fill: '#b45309', anchor: 'start', dx: 10, dy: -6, sub: 'Print boom & Galileo 1610' })}
    ${pinSvg(proj, 11.25, 43.77, 'Florence', { fill: '#b45309', anchor: 'end', dx: -10, dy: 6, sub: 'Renaissance art & science' })}
    ${pinSvg(proj, 12.49, 41.90, 'Rome', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: 12, sub: 'Galileo trial 1633' })}
    ${pinSvg(proj, 19.68, 54.35, 'Frombork (Poland)', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 4, sub: 'Copernicus 1543' })}
    ${pinSvg(proj, 4.90, 52.37, 'Amsterdam', { fill: '#0f766e', anchor: 'start', dx: 10, dy: -8, sub: 'Merian & Dutch print' })}
    ${pinSvg(proj, -0.12, 51.50, 'London', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -4, sub: 'Royal Society & Newton 1687' })}
    ${pinSvg(proj, 28.97, 41.01, 'Istanbul / East Med.', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 4, sub: 'Greek & Arabic texts' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'eme_l4_print_science_networks_1450_1687.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Printing Presses, Shared Scholarship & Scientific Networks (1450–1705)',
      subtitle: 'How Arabic optics, Greek manuscripts, movable type, and printed books carried new science across Europe',
      legendItems: [
        { x: 24, type: 'line', color: '#0f766e', label: 'Arabic & Greek scholarship flow' },
        { x: 295, type: 'line', color: '#991b1b', label: 'Printing press spread (1450s+)' },
        { x: 560, type: 'line', color: '#1d4ed8', dash: '5 4', label: 'Astronomy & Principia links' },
        { x: 810, type: 'dot', color: '#6d28d9', label: '1633 Inquisition trial' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 5: L5 — AZTEC, INCA & SPANISH CONQUEST / SILVER (1492–1550) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-107, -26, -58, 27));
  const focus = new Set(['Mexico', 'Peru', 'Bolivia', 'Ecuador', 'Cuba', 'Dominican Rep.', 'Haiti', 'Panama']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e4cc', '#e5dfd2')}
    <path d="${curveBetween(proj, [-75.82, 20.02], [-96.13, 19.17], -16)}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [-79.52, 8.98], [-78.51, -7.16], 22)}" fill="none" stroke="#b45309" stroke-width="2.6" marker-end="url(#arrAmber)"/>
    <path d="${curveBetween(proj, [-65.75, -19.58], [-77.04, -12.04], 16)}" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    ${regionLabel(proj, -95, -5, 'PACIFIC OCEAN', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${regionLabel(proj, -73, 15.5, 'CARIBBEAN SEA', { color: '#477096', italic: true, fontSize: 11.5, halo: '#dce8f2' })}
    ${pinSvg(proj, -99.13, 19.43, 'Tenochtitlán', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -4, sub: 'Mexica island capital' })}
    ${pinSvg(proj, -98.23, 19.31, 'Tlaxcala', { fill: '#0f766e', anchor: 'start', dx: 10, dy: -26, sub: 'Key Indigenous allies' })}
    ${pinSvg(proj, -96.13, 19.17, 'Veracruz', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 20, sub: '1519 landing' })}
    ${pinSvg(proj, -69.93, 18.48, 'Hispaniola', { fill: '#6d28d9', anchor: 'start', dx: 10, dy: 4, sub: '1492 Taíno contact' })}
    ${pinSvg(proj, -78.51, -7.16, 'Cajamarca', { fill: '#b45309', anchor: 'end', dx: -10, dy: 4, sub: 'Atahualpa seized 1532' })}
    ${pinSvg(proj, -71.97, -13.53, 'Cusco (Qosqo)', { fill: '#b45309', anchor: 'start', dx: 10, dy: -4, sub: 'Inca capital' })}
    ${pinSvg(proj, -65.75, -19.58, 'Potosí (Cerro Rico)', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 6, sub: 'Silver mountain 1545' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'eme_l5_americas_silver_exchange_1492_1550.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Aztec & Inca Worlds, Alliances & Andean Silver (1492–1550)',
      subtitle: 'Tenochtitlán, Tlaxcala, Cusco, and Potosí’s Cerro Rico at the heart of the early modern Americas',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: '1519 expedition to Mexico' },
        { x: 265, type: 'dot', color: '#0f766e', label: 'Indigenous alliance hub' },
        { x: 490, type: 'line', color: '#b45309', label: '1532 Andean campaign' },
        { x: 730, type: 'line', color: '#1d4ed8', dash: '6 4', label: 'Potosí silver flow' },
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
    const webpPath = path.join(OUT_DIR, m.name.replace(/\.svg$/, '.webp'));
    fs.writeFileSync(svgPath, m.svg, 'utf8');
    try {
      await verifyAndScreenshotSvg(svgPath, pngPath, m.W);
      await sharp(pngPath).webp({ quality: 84 }).toFile(webpPath);
      console.log(`✅ PASS 0-overlap / 0-clip + WebP: ${m.name}`);
    } catch (e) {
      failed++;
      console.error(`❌ ${e.message}`);
    }
  }
  // Also export WebP for the blank mono outline map
  try {
    const blankSvg = path.join(OUT_DIR, 'eme_l2_mughal_blank_outline_mono.svg');
    const blankWebp = path.join(OUT_DIR, 'eme_l2_mughal_blank_outline_mono.webp');
    await sharp(blankSvg).webp({ quality: 86 }).toFile(blankWebp);
    console.log('✅ Exported WebP for eme_l2_mughal_blank_outline_mono.svg');
  } catch (e) {
    failed++;
    console.error(`❌ Blank WebP failed: ${e.message}`);
  }
  if (failed > 0) process.exit(1);
})();
