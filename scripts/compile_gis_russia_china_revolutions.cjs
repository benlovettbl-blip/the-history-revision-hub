/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Stage 2 Unit 7: `russia_china_revolutions` (Year 9, 1900–1976)
 *
 * Compiles 7 crisp archival SVG + WebP maps using Natural Earth 1:50m vectors
 * (`world-atlas/countries-50m.json`), with complete continental fills, spherical
 * winding normalization (`rewindForD3`), print-safe opacity, 100% blank monochrome
 * outline map for L4 Right-Page `d3_geo_significance_matrix`, and automated Chrome
 * 0px overlap / edge-clip PNG verification + WebP export.
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const sharp = require('sharp');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'russia_china_revolutions', 'maps');
const RENDERS_DIR = path.join(ROOT, 'temp_backups', 'gis_renders_russia_china_revolutions');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const topo50m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'));
const worldFC = rewindForD3(topojson.feature(topo50m, topo50m.objects.countries));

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
  <text x="24" y="29" font-family="Lora, Georgia, serif" font-size="${W >= 1300 ? 20 : 18}" font-weight="700" fill="#f8fafc">${esc(title)}</text>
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
// MAP 0: UNIT ERA ATLAS (1400×840) — Revolutions of the East (1900–1976)
// =========================================================================
{
  const W = 1400, H = 840, mapTop = 64, footerH = 66;
  const proj = d3Geo.geoMercator().fitExtent([[28, mapTop + 18], [W - 28, H - footerH - 18]], geoBox(20, 17, 146, 67));
  const focus = new Set(['Russia', 'Ukraine', 'Belarus', 'Kazakhstan', 'China', 'Mongolia']);
  const body = `
    ${renderWorldBase(proj, focus, '#efe4cc', '#e5dfd2')}
    <path d="${polylinePath(proj, [[37.62, 55.75], [58.98, 53.41], [82.93, 55.01], [104.28, 52.29], [116.40, 39.90]])}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="7 4" marker-end="url(#arrBlue)"/>
    <path d="${polylinePath(proj, [[116.03, 25.88], [106.92, 27.73], [102.23, 29.91], [109.49, 36.58]])}" fill="none" stroke="#991b1b" stroke-width="2.8" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [30.31, 59.93], [37.62, 55.75], -16)}" fill="none" stroke="#991b1b" stroke-width="2.4" marker-end="url(#arrRed)"/>
    ${regionLabel(proj, 78, 61, 'SIBERIA & URALS (USSR)', { color: '#64748b', fontSize: 12.5 })}
    ${regionLabel(proj, 92, 34, 'CHINA', { color: '#64748b', fontSize: 13 })}
    ${regionLabel(proj, 136, 23.5, 'EAST CHINA SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 30.31, 59.93, 'Petrograd / Leningrad', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -8, sub: '1905 & 1917 revolutions' })}
    ${pinSvg(proj, 37.62, 55.75, 'Moscow', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 8, sub: 'Soviet capital (1918)' })}
    ${pinSvg(proj, 36.23, 49.99, 'Kharkiv & Ukraine', { fill: '#b45309', anchor: 'end', dx: -10, dy: 12, sub: '1932–33 Holodomor' })}
    ${pinSvg(proj, 58.98, 53.41, 'Magnitogorsk', { fill: '#0f766e', anchor: 'start', dx: 10, dy: -6, sub: 'Five-Year Plan steel city' })}
    ${pinSvg(proj, 109.49, 36.58, 'Yan’an', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -4, sub: 'Long March base (1935)' })}
    ${pinSvg(proj, 116.40, 39.90, 'Beijing', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -8, sub: 'PRC 1949 & Red Guards 1966' })}
    ${pinSvg(proj, 121.47, 31.23, 'Shanghai', { fill: '#b45309', anchor: 'start', dx: 10, dy: 6, sub: '1927 split & 1967 Storm' })}
    ${pinSvg(proj, 114.30, 30.59, 'Wuhan', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 12, sub: '1911 Xinhai uprising' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'rcr_era_atlas_russia_china_1900_1976.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Revolutions of the East: Russia & China Across Eurasia (1900–1976)',
      subtitle: 'From Petrograd’s 1917 revolutions and Stalin’s Five-Year Plans to China’s 1911 republic, Long March, and Cultural Revolution',
      legendItems: [
        { x: 24, type: 'dot', color: '#991b1b', label: 'Revolutionary capitals & bases' },
        { x: 285, type: 'line', color: '#991b1b', label: '1934–35 Long March route' },
        { x: 525, type: 'line', color: '#1d4ed8', dash: '7 4', label: 'Trans-Siberian / Sino-Soviet link' },
        { x: 805, type: 'dot', color: '#0f766e', label: 'Industrial & uprising hubs' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 1: L1 — TSARIST COLLAPSE & TWO RUSSIAN REVOLUTIONS (1905–1917) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(19, 44.5, 48, 63));
  const focus = new Set(['Russia', 'Ukraine', 'Belarus', 'Finland', 'Estonia', 'Latvia', 'Lithuania', 'Poland']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e2c6', '#e6dfd0')}
    <path d="${polylinePath(proj, [[24.1, 56.95], [26.0, 53.5], [25.5, 49.5], [26.2, 46.8]])}" fill="none" stroke="#1d4ed8" stroke-width="3.2" stroke-dasharray="8 5"/>
    <path d="${curveBetween(proj, [28.33, 57.81], [30.31, 59.93], -16)}" fill="none" stroke="#b45309" stroke-width="2.4" stroke-dasharray="5 4" marker-end="url(#arrAmber)"/>
    <path d="${curveBetween(proj, [24.94, 60.17], [30.31, 59.93], -14)}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    ${regionLabel(proj, 20.5, 55.0, 'BALTIC SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${regionLabel(proj, 34.0, 45.8, 'BLACK SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 30.31, 59.93, 'Petrograd (St Petersburg)', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -8, sub: 'Bloody Sunday 1905; Feb & Oct 1917' })}
    ${pinSvg(proj, 29.76, 60.00, 'Kronstadt', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 24, sub: 'Naval garrison mutiny' })}
    ${pinSvg(proj, 28.33, 57.81, 'Pskov', { fill: '#b45309', anchor: 'end', dx: -10, dy: 8, sub: 'Tsar abdicates on train (Mar 1917)' })}
    ${pinSvg(proj, 37.62, 55.75, 'Moscow', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4, sub: 'Rail hub & Soviet takeover' })}
    ${pinSvg(proj, 30.52, 50.45, 'Kyiv', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: 'Grain heartland & unrest' })}
    ${pinSvg(proj, 24.94, 60.17, 'Helsinki (Finland)', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Lenin’s sealed train route' })}
    ${pinSvg(proj, 26.0, 52.8, 'Eastern Front (1914–17)', { fill: '#1d4ed8', anchor: 'end', dx: -12, dy: 4, sub: 'Millions of casualties' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'rcr_l1_russia_1905_1917.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Imperial Russia: War Front & Revolutionary Cities (1905–1917)',
      subtitle: 'Eastern Front defeats, Petrograd bread strikes, Tsar Nicholas II’s abdication at Pskov, and Lenin’s return',
      legendItems: [
        { x: 24, type: 'line', color: '#1d4ed8', dash: '8 5', label: 'First World War Eastern Front' },
        { x: 295, type: 'line', color: '#991b1b', label: 'Lenin’s return (Apr 1917)' },
        { x: 535, type: 'dot', color: '#b45309', label: 'Abdication rail stop' },
        { x: 745, type: 'dot', color: '#0f766e', label: 'Naval & grain centres' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 2: L2 — CIVIL WAR, STALIN’S PLANS, HOLODOMOR & GULAG (1918–1939) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(25, 43, 76, 68));
  const focus = new Set(['Russia', 'Ukraine', 'Belarus', 'Kazakhstan', 'Georgia']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e4ca', '#e5dfd2')}
    <path d="${curveBetween(proj, [37.62, 55.75], [58.98, 53.41], -22)}" fill="none" stroke="#0f766e" stroke-width="2.6" marker-end="url(#arrTeal)"/>
    <path d="${curveBetween(proj, [36.23, 49.99], [37.62, 55.75], 18)}" fill="none" stroke="#991b1b" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrRed)"/>
    <path d="${polylinePath(proj, [[34.82, 64.54], [34.4, 62.9], [31.5, 60.8]])}" fill="none" stroke="#6d28d9" stroke-width="3"/>
    ${regionLabel(proj, 34.5, 44.3, 'BLACK SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${regionLabel(proj, 50.8, 44.8, 'CASPIAN SEA', { color: '#477096', italic: true, fontSize: 10.5, halo: '#dce8f2' })}
    ${pinSvg(proj, 37.62, 55.75, 'Moscow', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -16, sub: 'Show Trials & Metro (1935)' })}
    ${pinSvg(proj, 30.31, 59.93, 'Leningrad', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -4, sub: 'Kirov killed 1934; Terror' })}
    ${pinSvg(proj, 34.82, 64.54, 'White Sea Canal', { fill: '#6d28d9', anchor: 'start', dx: 10, dy: 4, sub: 'Gulag forced labour (1931–33)' })}
    ${pinSvg(proj, 36.23, 49.99, 'Kharkiv (Ukraine)', { fill: '#b45309', anchor: 'end', dx: -10, dy: -4, sub: '1932–33 Holodomor famine' })}
    ${pinSvg(proj, 35.14, 47.84, 'DnieproGES Dam', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 12, sub: 'Hydroelectric flagship (1932)' })}
    ${pinSvg(proj, 58.98, 53.41, 'Magnitogorsk', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: 'Urals Five-Year Plan steel' })}
    ${pinSvg(proj, 66.9, 64.2, 'Northern Gulag Camps', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: 4, sub: 'Vorkuta & northern exile' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'rcr_l2_ussr_stalin_1918_1939.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Stalin’s Soviet Union: Industry, Collectivisation & Terror (1918–1939)',
      subtitle: 'Five-Year Plan steel cities and dams built beside Ukrainian famine seizures (Holodomor) and northern Gulag camps',
      legendItems: [
        { x: 24, type: 'dot', color: '#0f766e', label: 'Five-Year Plan megaprojects' },
        { x: 265, type: 'dot', color: '#b45309', label: 'Holodomor famine zone' },
        { x: 485, type: 'dot', color: '#6d28d9', label: 'Gulag forced-labour camps' },
        { x: 735, type: 'dot', color: '#991b1b', label: 'Political & purge centres' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 3: L3 — QING COLLAPSE, LONG MARCH & 1949 REVOLUTION (1900–1949) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(96, 20, 128, 44.5));
  const focus = new Set(['China', 'Taiwan']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e4cc', '#e5dfd2')}
    <path d="${polylinePath(proj, [[116.03, 25.88], [111.5, 25.4], [106.92, 27.73], [102.7, 26.2], [102.23, 29.91], [103.5, 33.4], [106.5, 35.8], [109.49, 36.58]])}" fill="none" stroke="#991b1b" stroke-width="3" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [123.43, 41.80], [116.40, 39.90], -16)}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    ${regionLabel(proj, 125.0, 24.5, 'EAST CHINA SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 116.40, 39.90, 'Beijing', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -6, sub: 'May Fourth 1919; PRC 1949' })}
    ${pinSvg(proj, 123.43, 41.80, 'Manchuria (Shenyang)', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -16, sub: 'Japan seizes 1931; PLA 1948' })}
    ${pinSvg(proj, 109.49, 36.58, 'Yan’an', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'CCP wartime base (1935–47)' })}
    ${pinSvg(proj, 114.30, 30.59, 'Wuchang (Wuhan)', { fill: '#b45309', anchor: 'end', dx: -10, dy: -4, sub: '1911 Xinhai uprising' })}
    ${pinSvg(proj, 118.79, 32.06, 'Nanjing', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -16, sub: 'GMD capital; 1937 atrocity' })}
    ${pinSvg(proj, 121.47, 31.23, 'Shanghai', { fill: '#b45309', anchor: 'start', dx: 10, dy: 12, sub: '1927 purge & 1937 war' })}
    ${pinSvg(proj, 116.03, 25.88, 'Ruijin (Jiangxi)', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4, sub: 'Long March start (Oct 1934)' })}
    ${pinSvg(proj, 106.92, 27.73, 'Zunyi', { fill: '#0f766e', anchor: 'start', dx: 10, dy: -10, sub: 'Mao rises (Jan 1935)' })}
    ${pinSvg(proj, 102.23, 29.91, 'Luding Bridge', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 4, sub: 'Iron-chain crossing (1935)' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'rcr_l3_china_1911_1949_long_march.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'From Qing Collapse to the People’s Republic of China (1911–1949)',
      subtitle: 'The 1911 Xinhai uprising, May Fourth Movement, 1934–35 Long March to Yan’an, War against Japan, and 1949 victory',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: 'Long March route (1934–35)' },
        { x: 270, type: 'line', color: '#1d4ed8', dash: '6 4', label: 'Japanese invasion & civil war north' },
        { x: 565, type: 'dot', color: '#b45309', label: '1911 & 1927 turning points' },
        { x: 800, type: 'dot', color: '#0f766e', label: 'Key Long March sites' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 4: L4 — BUILDING RED CHINA & GREAT LEAP FORWARD (1949–1962) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(98, 21, 127, 44.5));
  const focus = new Set(['China', 'Taiwan']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e4ca', '#e5dfd2')}
    <path d="${curveBetween(proj, [116.40, 39.90], [122.99, 41.11], -16)}" fill="none" stroke="#0f766e" stroke-width="2.5" marker-end="url(#arrTeal)"/>
    <path d="${curveBetween(proj, [116.40, 39.90], [114.30, 30.59], 20)}" fill="none" stroke="#991b1b" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrRed)"/>
    ${regionLabel(proj, 124.2, 24.5, 'EAST CHINA SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 116.40, 39.90, 'Beijing', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -6, sub: '1950 Marriage & Land Laws' })}
    ${pinSvg(proj, 122.99, 41.11, 'Anshan', { fill: '#0f766e', anchor: 'end', dx: -10, dy: -16, sub: 'First Five-Year Plan steel' })}
    ${pinSvg(proj, 113.62, 34.75, 'Henan (Chayashan)', { fill: '#b45309', anchor: 'end', dx: -10, dy: 4, sub: 'First People’s Commune (1958)' })}
    ${pinSvg(proj, 117.28, 31.86, 'Anhui Province', { fill: '#b45309', anchor: 'end', dx: -10, dy: -12, sub: 'Severe 1959–62 famine zone' })}
    ${pinSvg(proj, 114.30, 30.59, 'Wuhan', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 8, sub: 'Yangtze Bridge (1957)' })}
    ${pinSvg(proj, 115.99, 29.56, 'Lushan', { fill: '#6d28d9', anchor: 'start', dx: 10, dy: 12, sub: 'Peng Dehuai warning (1959)' })}
    ${pinSvg(proj, 121.47, 31.23, 'Shanghai', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 12, sub: 'Literacy & textile drive' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'rcr_l4_prc_reform_glf_1949_1962.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Building Red China: Reform & the Great Leap Forward (1949–1962)',
      subtitle: 'Early steel plants, literacy drives, and the 1950 Marriage Law alongside 1958 communes, Lushan, and famine zones',
      legendItems: [
        { x: 24, type: 'dot', color: '#991b1b', label: 'PRC law & planning capital' },
        { x: 265, type: 'dot', color: '#0f766e', label: 'Industry, bridges & literacy' },
        { x: 525, type: 'dot', color: '#b45309', label: 'Communes & 1959–62 famine' },
        { x: 785, type: 'dot', color: '#6d28d9', label: '1959 Lushan warning' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 4B: L4 BLANK OUTLINE MONO MAP (680×265) — ZERO BOXES, DOTS OR LABELS!
// =========================================================================
{
  const W = 680, H = 265;
  const proj = d3Geo.geoMercator()
    .fitExtent([[12, 8], [W - 12, H - 8]], geoBox(73, 18, 136, 54))
    .clipExtent([[-2, -2], [W + 2, H + 2]]);
  const pathGen = d3Geo.geoPath(proj);
  const paths = worldFC.features
    .filter((f) => ((f.properties && f.properties.name) || '') !== 'Antarctica')
    .map((f) => {
      const d = cleanPath(pathGen(f));
      if (!d) return '';
      return `<path d="${d}" fill="none" stroke="#000000" stroke-width="0.95" stroke-linejoin="round"/>`;
    })
    .filter(Boolean)
    .join('\n  ');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet">
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  ${paths}
</svg>`;
  fs.writeFileSync(path.join(OUT_DIR, 'rcr_l4_china_blank_outline_mono.svg'), svg, 'utf8');
  const pts = [
    ['beijing', 116.40, 39.90],
    ['anshan', 122.99, 41.11],
    ['henan', 113.62, 34.75],
    ['lushan', 115.99, 29.56],
    ['shanghai', 121.47, 31.23],
  ];
  console.log('📍 L4 Blank mono map exact pin coords (viewBox 0 0 680 265):');
  for (const [id, lon, lat] of pts) {
    const [px, py] = proj([lon, lat]);
    console.log(`   ${id}: x=${px.toFixed(1)}, y=${py.toFixed(1)}`);
  }
}

// =========================================================================
// MAP 5: L5 — CULTURAL REVOLUTION: RED GUARDS & XIAXIANG (1966–1976) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(96, 20.5, 134, 51));
  const focus = new Set(['China', 'Taiwan']);
  const body = `
    ${renderWorldBase(proj, focus, '#f0e4cc', '#e5dfd2')}
    <path d="${curveBetween(proj, [116.40, 39.90], [126.63, 45.75], -18)}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    <path d="${curveBetween(proj, [116.40, 39.90], [109.49, 36.58], 18)}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    <path d="${curveBetween(proj, [121.47, 31.23], [102.71, 25.04], 28)}" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrBlue)"/>
    <path d="${curveBetween(proj, [114.30, 30.59], [116.40, 39.90], -18)}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    ${regionLabel(proj, 126.2, 29.0, 'EAST CHINA SEA', { color: '#477096', italic: true, fontSize: 11, halo: '#dce8f2' })}
    ${pinSvg(proj, 116.40, 39.90, 'Beijing (Tiananmen)', { fill: '#991b1b', anchor: 'end', dx: -10, dy: -8, sub: '8 Red Guard rallies (1966)' })}
    ${pinSvg(proj, 116.99, 35.59, 'Qufu', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: 'Confucius Temple attacked' })}
    ${pinSvg(proj, 114.30, 30.59, 'Wuhan', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 4, sub: 'Mao Yangtze swim (Jul 1966)' })}
    ${pinSvg(proj, 121.47, 31.23, 'Shanghai', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: 'Dazibao & 1967 storm' })}
    ${pinSvg(proj, 126.63, 45.75, 'Heilongjiang', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -6, sub: 'Sent-down youth farms' })}
    ${pinSvg(proj, 109.49, 36.58, 'Shaanxi Villages', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -4, sub: 'Xiaxiang youth relocation' })}
    ${pinSvg(proj, 102.71, 25.04, 'Yunnan Frontier', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 4, sub: 'Urban teens sent south' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'rcr_l5_cultural_revolution_1966_1976.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Cultural Revolution: Red Guards & Sent-Down Youth (1966–1976)',
      subtitle: 'From Mao’s 1966 Wuhan swim and Beijing rallies to Four Olds attacks and 17 million youth relocated under xiaxiang',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: '1966 Cultural Revolution launch' },
        { x: 295, type: 'dot', color: '#b45309', label: 'Four Olds & dazibao centres' },
        { x: 555, type: 'line', color: '#1d4ed8', dash: '6 4', label: 'Sent-down youth (xiaxiang) routes' },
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
  try {
    const blankSvg = path.join(OUT_DIR, 'rcr_l4_china_blank_outline_mono.svg');
    const blankWebp = path.join(OUT_DIR, 'rcr_l4_china_blank_outline_mono.webp');
    await sharp(blankSvg).webp({ quality: 86 }).toFile(blankWebp);
    console.log('✅ Exported WebP for rcr_l4_china_blank_outline_mono.svg');
  } catch (e) {
    failed++;
    console.error(`❌ Blank WebP failed: ${e.message}`);
  }
  if (failed > 0) process.exit(1);
})();
