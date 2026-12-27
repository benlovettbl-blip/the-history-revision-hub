/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Stage 2 Unit 4: `pre_1066_britain`
 *
 * Compiles 6 crisp archival SVG maps using Natural Earth 1:10m / 1:50m vectors
 * (`world-atlas/countries-10m.json` and `countries-50m.json`), with complete
 * continental fills, spherical winding normalization (`rewindForD3`), print-safe
 * opacity, and automated Chrome 0px overlap / edge-clip PNG verification.
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'pre_1066_britain', 'maps');
const RENDERS_DIR = path.join(ROOT, 'temp_backups', 'gis_renders_pre_1066_britain');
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

function subsetFeatures(topo, bounds, pad = 6) {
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
// MAP 0: UNIT ERA ATLAS (1400×840) — Britain & Connected Wider World
// =========================================================================
{
  const W = 1400, H = 840, mapTop = 68, footerH = 68;
  const bounds = [-11, 32, 46, 61];
  const proj = d3Geo.geoMercator().fitExtent([[28, mapTop + 18], [W - 28, H - footerH - 18]], geoBox(-11, 33, 45, 60));
  const body = `
    ${renderBaseCountries(proj, topo50m, bounds, '#e8dcc4', '#efe9dc', new Set(['United Kingdom', 'Ireland']))}
    <path d="${curveBetween(proj, [1.4, 52.1], [28.98, 41.01], 32)}" fill="none" stroke="#b45309" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#arrAmber)"/>
    <path d="${curveBetween(proj, [-1.8, 52.6], [44.36, 33.31], 56)}" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#arrTeal)"/>
    <path d="${curveBetween(proj, [-0.12, 51.5], [12.49, 41.9], 20)}" fill="none" stroke="#1d4ed8" stroke-width="2.2" stroke-dasharray="5 4"/>
    <path d="${curveBetween(proj, [10.0, 56.0], [-1.08, 53.96], -30)}" fill="none" stroke="#991b1b" stroke-width="2.6" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [10.7, 59.9], [1.0, 52.5], -18)}" fill="none" stroke="#991b1b" stroke-width="2.2" marker-end="url(#arrRed)"/>
    ${regionLabel(proj, 2.5, 55.6, 'NORTH SEA', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${regionLabel(proj, 17.5, 36.2, 'MEDITERRANEAN SEA', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${pinSvg(proj, -2.36, 51.38, 'Aquae Sulis (Bath)', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 4, sub: 'Curse tablets' })}
    ${pinSvg(proj, 1.34, 52.09, 'Sutton Hoo', { fill: '#b45309', anchor: 'start', dx: 10, dy: -2, sub: 'c. AD 625' })}
    ${pinSvg(proj, -1.08, 53.96, 'York (Jorvik)', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -6 })}
    ${pinSvg(proj, -2.81, 56.69, 'Aberlemno', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: -2, sub: 'Pictland / Alba' })}
    ${pinSvg(proj, -3.19, 52.99, 'Pillar of Eliseg', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 16, sub: 'Powys, Wales' })}
    ${pinSvg(proj, -6.26, 53.35, 'Dublin', { fill: '#475569', anchor: 'end', dx: -10, dy: 4 })}
    ${pinSvg(proj, 10.75, 59.91, 'Norway', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4 })}
    ${pinSvg(proj, 9.5, 56.1, 'Denmark', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4 })}
    ${pinSvg(proj, 0.1, 49.2, 'Normandy', { fill: '#475569', anchor: 'end', dx: -10, dy: 14 })}
    ${pinSvg(proj, 12.49, 41.9, 'Rome', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 4, sub: 'Cnut, AD 1027' })}
    ${pinSvg(proj, 28.98, 41.01, 'Constantinople', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: 'Byzantine silver' })}
    ${pinSvg(proj, 44.36, 33.31, 'Baghdad', { fill: '#0f766e', anchor: 'end', dx: -10, dy: -2, sub: 'Offa’s gold dinar' })}
    ${compassRose(W - 58, mapTop + 48)}
  `;
  maps.push({
    name: 'pre1066_era_atlas_britain_wider_world.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Before 1066: Britain Inside a Connected World (c. 400 BC – Jan 1066)',
      subtitle: 'Trade, faith, migration, and diplomacy tied early Britain to Ireland, Rome, Scandinavia, Byzantium, and Abbasid Baghdad',
      legendItems: [
        { x: 24, type: 'line', color: '#b45309', dash: '6 4', label: 'Byzantine silver trade' },
        { x: 245, type: 'line', color: '#0f766e', dash: '6 4', label: 'Abbasid gold dinar model' },
        { x: 495, type: 'line', color: '#991b1b', label: 'North Sea Viking / Cnut links' },
        { x: 760, type: 'line', color: '#1d4ed8', dash: '5 4', label: 'Roman & Christian links' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 1: L1 — IRON AGE TRIBES & ROMAN BRITAIN (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-6.8, 49.7, 2.5, 56.2];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-6.3, 49.9, 2.1, 55.6));
  // Verified approximate routes for Watling Street & Fosse Way
  const watling = [[1.35, 51.28], [0.51, 51.39], [-0.12, 51.51], [-0.34, 51.75], [-1.13, 52.27], [-1.55, 52.53], [-2.75, 52.71], [-3.0, 52.97]];
  const fosse = [[-3.53, 50.72], [-2.36, 51.38], [-1.96, 51.72], [-1.42, 52.4], [-1.13, 52.64], [-0.54, 53.23]];
  const body = `
    ${renderBaseCountries(proj, topo10m, bounds, '#f0e7d5', '#e4ddd0')}
    <path d="${polylinePath(proj, watling)}" fill="none" stroke="#991b1b" stroke-width="3.2" stroke-linecap="round"/>
    <path d="${polylinePath(proj, fosse)}" fill="none" stroke="#991b1b" stroke-width="2.6" stroke-dasharray="8 4" stroke-linecap="round"/>
    ${regionLabel(proj, -1.65, 54.05, 'BRIGANTES', { color: '#7c2d12', fontSize: 12.5 })}
    ${regionLabel(proj, 0.9, 52.55, 'ICENI', { color: '#7c2d12', fontSize: 12.5 })}
    ${regionLabel(proj, 0.95, 50.92, 'CANTIACI', { color: '#7c2d12', fontSize: 11.5 })}
    ${regionLabel(proj, -4.4, 52.25, 'CELTIC WALES', { color: '#475569', fontSize: 11 })}
    ${pinSvg(proj, -2.47, 50.7, 'Maiden Castle', { fill: '#7c2d12', anchor: 'end', dx: -10, dy: 4, sub: 'Hillfort' })}
    ${pinSvg(proj, -2.36, 51.38, 'Aquae Sulis (Bath)', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -2, sub: 'Lead curse tablets' })}
    ${pinSvg(proj, -0.35, 51.75, 'Verulamium', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -4, sub: 'Roman town' })}
    ${pinSvg(proj, -0.15, 51.48, 'Battersea (Thames)', { fill: '#b45309', anchor: 'end', dx: -10, dy: 24, sub: 'Ritual shield' })}
    ${pinSvg(proj, 1.33, 51.29, 'Richborough', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 2, sub: 'AD 43 landing' })}
    ${pinSvg(proj, 1.13, 52.34, 'Hoxne', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: 'Hoard c. AD 408' })}
    ${pinSvg(proj, -0.54, 53.23, 'Lincoln', { fill: '#475569', anchor: 'start', dx: 10, dy: 4 })}
    ${pinSvg(proj, -1.08, 53.96, 'York (Eboracum)', { fill: '#475569', anchor: 'start', dx: 10, dy: 4 })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'pre1066_l1_iron_age_roman_britain.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Iron Age Realms & Roman Britain (c. 400 BC – AD 410)',
      subtitle: 'Selected tribal regions, Roman roads, towns, and find-spots used in Enquiry 1',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: 'Watling Street' },
        { x: 175, type: 'line', color: '#991b1b', dash: '8 4', label: 'Fosse Way' },
        { x: 310, type: 'dot', color: '#1d4ed8', label: 'Roman town / temple' },
        { x: 500, type: 'dot', color: '#b45309', label: 'Iron Age ritual find' },
        { x: 690, type: 'dot', color: '#0f766e', label: 'Late Roman hoard' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 2: L2 — KINGDOMS, FOUR NATIONS & GLOBAL LINKS (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-8.5, 49.8, 3.0, 58.6];
  const proj = d3Geo.geoMercator().fitExtent([[28, mapTop + 16], [W - 290, H - footerH - 16]], geoBox(-8.2, 50.1, 2.2, 58.1));
  const offasDyke = [[-3.18, 53.3], [-3.08, 52.85], [-3.06, 52.4], [-2.95, 51.95], [-2.68, 51.64]];

  // Inset map (Mediterranean & Baghdad) in right corner
  const insetX = W - 275, insetY = mapTop + 18, insetW = 255, insetH = 195;
  const iProj = d3Geo.geoMercator().fitExtent([[insetX + 8, insetY + 26], [insetX + insetW - 8, insetY + insetH - 10]], geoBox(-8, 29, 48, 56));
  const iPath = d3Geo.geoPath(iProj);
  const { fc: iFc } = subsetFeatures(topo50m, [-10, 26, 52, 59], 6);
  const insetSvg = `
    <g>
      <rect x="${insetX}" y="${insetY}" width="${insetW}" height="${insetH}" rx="8" fill="#dce8f2" stroke="#334155" stroke-width="1.5"/>
      <clipPath id="insetClip"><rect x="${insetX}" y="${insetY + 24}" width="${insetW}" height="${insetH - 24}" rx="6"/></clipPath>
      <g clip-path="url(#insetClip)">
        ${iFc.features.map((f) => `<path d="${cleanPath(iPath(f))}" fill="#ebe2ce" stroke="#94a3b8" stroke-width="0.6"/>`).join('')}
        <path d="${curveBetween(iProj, [1.3, 52.1], [28.98, 41.01], 14)}" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4 3"/>
        <path d="${curveBetween(iProj, [-1.8, 52.6], [44.36, 33.31], 24)}" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="${iProj([1.3, 52.1])[0].toFixed(1)}" cy="${iProj([1.3, 52.1])[1].toFixed(1)}" r="3.5" fill="#991b1b"/>
        <circle cx="${iProj([28.98, 41.01])[0].toFixed(1)}" cy="${iProj([28.98, 41.01])[1].toFixed(1)}" r="3.5" fill="#b45309"/>
        <circle cx="${iProj([44.36, 33.31])[0].toFixed(1)}" cy="${iProj([44.36, 33.31])[1].toFixed(1)}" r="3.5" fill="#0f766e"/>
        <text data-check-box="1" x="${iProj([28.98, 41.01])[0].toFixed(1)}" y="${(iProj([28.98, 41.01])[1] - 7).toFixed(1)}" text-anchor="middle" font-family="Outfit, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#0f172a" paint-order="stroke" stroke="#ebe2ce" stroke-width="2.5">Byzantium</text>
        <text data-check-box="1" x="${(iProj([44.36, 33.31])[0] - 4).toFixed(1)}" y="${(iProj([44.36, 33.31])[1] + 13).toFixed(1)}" text-anchor="end" font-family="Outfit, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#0f172a" paint-order="stroke" stroke="#ebe2ce" stroke-width="2.5">Baghdad</text>
      </g>
      <rect x="${insetX}" y="${insetY}" width="${insetW}" height="24" rx="7" fill="#334155"/>
      <text x="${insetX + 10}" y="${insetY + 16}" font-family="Outfit, Arial, sans-serif" font-size="11" font-weight="700" fill="#f8fafc">Wider World Links (AD 600–796)</text>
    </g>
  `;

  const body = `
    ${renderBaseCountries(proj, topo10m, bounds, '#f0e7d5', '#e4ddd0', new Set(['United Kingdom', 'Ireland']))}
    <path d="${polylinePath(proj, offasDyke)}" fill="none" stroke="#991b1b" stroke-width="3.6" stroke-linecap="round"/>
    ${regionLabel(proj, -2.1, 55.2, 'NORTHUMBRIA', { color: '#7c2d12', fontSize: 12 })}
    ${regionLabel(proj, -1.65, 53.05, 'MERCIA', { color: '#991b1b', fontSize: 12.5 })}
    ${regionLabel(proj, -1.6, 51.05, 'WESSEX', { color: '#1d4ed8', fontSize: 12 })}
    ${regionLabel(proj, 0.75, 52.7, 'EAST ANGLIA', { color: '#b45309', fontSize: 11 })}
    ${regionLabel(proj, -4.3, 52.15, 'POWYS & GWYNEDD', { color: '#0f766e', fontSize: 10.5 })}
    ${regionLabel(proj, -4.1, 57.15, 'PICTLAND / ALBA', { color: '#6d28d9', fontSize: 11.5 })}
    ${regionLabel(proj, -7.2, 53.7, 'IRELAND', { color: '#475569', fontSize: 11.5 })}
    ${pinSvg(proj, -2.81, 56.69, 'Aberlemno', { fill: '#6d28d9', anchor: 'start', dx: 10, dy: 4, sub: 'Pictish stone' })}
    ${pinSvg(proj, -1.47, 54.98, 'Jarrow', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 4, sub: 'Bede, AD 731' })}
    ${pinSvg(proj, -0.61, 54.49, 'Whitby', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 4, sub: 'Abbess Hild' })}
    ${pinSvg(proj, -3.19, 52.99, 'Pillar of Eliseg', { fill: '#0f766e', anchor: 'end', dx: -10, dy: -2, sub: 'Powys royal stone' })}
    ${pinSvg(proj, 1.34, 52.09, 'Sutton Hoo', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: 'c. AD 625' })}
    ${pinSvg(proj, -1.69, 52.63, 'Tamworth', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 16, sub: 'Offa’s Mercia' })}
    ${insetSvg}
    ${compassRose(W - 50, H - footerH - 44)}
  `;
  maps.push({
    name: 'pre1066_l2_kingdoms_four_nations_trade.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Kingdoms, Four Nations & Wider-World Links (c. AD 410 – 796)',
      subtitle: 'Early Anglo-Saxon kingdoms beside Welsh, Pictish, and Irish realms — connected to Byzantium and Baghdad',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', label: 'Offa’s Dyke (c. 780s)' },
        { x: 215, type: 'dot', color: '#b45309', label: 'Sutton Hoo (Byzantine finds)' },
        { x: 455, type: 'dot', color: '#0f766e', label: 'Welsh royal stone' },
        { x: 645, type: 'dot', color: '#6d28d9', label: 'Pictish stone' },
        { x: 800, type: 'dot', color: '#1d4ed8', label: 'Monastic centre' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 3: L3 — ALFRED, ÆTHELFLÆD & THE DANELAW (AD 871–954) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-5.8, 50.0, 2.5, 55.6];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-5.3, 50.3, 2.0, 55.1));
  const danelawLine = [[0.0, 51.5], [-0.45, 51.88], [-0.9, 52.14], [-1.35, 52.45], [-1.95, 52.85], [-2.55, 53.19], [-2.89, 53.41]];
  const body = `
    ${renderBaseCountries(proj, topo10m, bounds, '#f0e7d5', '#e4ddd0')}
    <path d="${polylinePath(proj, danelawLine)}" fill="none" stroke="#991b1b" stroke-width="3.4" stroke-dasharray="9 5"/>
    ${regionLabel(proj, 0.3, 53.25, 'THE DANELAW', { color: '#991b1b', fontSize: 13 })}
    ${regionLabel(proj, -1.8, 51.4, 'WESSEX (ALFRED)', { color: '#1d4ed8', fontSize: 12 })}
    ${regionLabel(proj, -1.9, 52.18, 'MERCIA (ÆTHELFLÆD)', { color: '#0f766e', fontSize: 11.5 })}
    ${pinSvg(proj, -2.93, 51.06, 'Athelney', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 4, sub: '878 refuge' })}
    ${pinSvg(proj, -2.11, 50.69, 'Wareham', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: 16, sub: 'Burh' })}
    ${pinSvg(proj, -1.32, 51.06, 'Winchester', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 4, sub: 'Capital & learning' })}
    ${pinSvg(proj, -1.26, 51.75, 'Oxford', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: -2, sub: 'Burh' })}
    ${pinSvg(proj, -2.89, 53.19, 'Chester', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 14, sub: 'Fortified 907' })}
    ${pinSvg(proj, -2.12, 52.81, 'Stafford', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 4, sub: 'Fortified 913' })}
    ${pinSvg(proj, -1.69, 52.63, 'Tamworth', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: 'Fortified 913' })}
    ${pinSvg(proj, -1.08, 53.96, 'York', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4, sub: 'Taken AD 927 / 954' })}
    ${pinSvg(proj, -3.09, 53.33, 'Brunanburh (937)', { fill: '#b45309', anchor: 'end', dx: -10, dy: -8, sub: 'Likely Wirral' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'pre1066_l3_burhs_and_danelaw_918.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Alfred’s Burhs, Æthelflæd’s Fortresses & the Danelaw (AD 871 – 954)',
      subtitle: 'How fortified towns in Wessex and Mercia held the frontier and forged one Kingdom of England',
      legendItems: [
        { x: 24, type: 'line', color: '#991b1b', dash: '8 4', label: 'Danelaw boundary (c. 886)' },
        { x: 265, type: 'dot', color: '#1d4ed8', label: 'Alfred’s Wessex burh' },
        { x: 475, type: 'dot', color: '#0f766e', label: 'Æthelflæd’s Mercian burh' },
        { x: 705, type: 'dot', color: '#b45309', label: 'Battle of Brunanburh (937)' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 4: L4 — CNUT'S NORTH SEA EMPIRE & TRADE (c. 866–1035) (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-10.5, 41.0, 22.0, 64.5];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-9.5, 41.6, 20.5, 63.0));
  const cnutSet = new Set(['United Kingdom', 'Denmark', 'Norway']);
  const body = `
    ${renderBaseCountries(proj, topo50m, bounds, '#f2dcc4', '#ebe5d8', cnutSet)}
    <path d="${curveBetween(proj, [0.5, 52.8], [9.5, 56.1], -24)}" fill="none" stroke="#991b1b" stroke-width="2.8" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [9.5, 56.1], [10.4, 60.4], 18)}" fill="none" stroke="#991b1b" stroke-width="2.8" marker-end="url(#arrRed)"/>
    <path d="${curveBetween(proj, [-6.26, 53.35], [-2.6, 53.75], -16)}" fill="none" stroke="#0f766e" stroke-width="2.4" stroke-dasharray="6 4"/>
    <path d="${curveBetween(proj, [-0.12, 51.5], [12.49, 41.9], 26)}" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arrTeal)"/>
    ${regionLabel(proj, 1.5, 56.2, 'NORTH SEA', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${regionLabel(proj, 16.5, 56.5, 'BALTIC TRADE', { color: '#477096', italic: true, fontSize: 10.5, halo: '#dce8f2' })}
    ${pinSvg(proj, -1.32, 51.06, 'Winchester', { fill: '#991b1b', anchor: 'end', dx: -10, dy: 12, sub: 'Cnut’s English base' })}
    ${pinSvg(proj, -2.63, 53.77, 'Cuerdale', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 6, sub: 'Hoard c. 905' })}
    ${pinSvg(proj, -3.43, 54.42, 'Gosforth', { fill: '#6d28d9', anchor: 'end', dx: -10, dy: -16, sub: 'Cumbrian cross' })}
    ${pinSvg(proj, -6.26, 53.35, 'Dublin', { fill: '#0f766e', anchor: 'end', dx: -10, dy: 4, sub: 'Irish Sea port' })}
    ${pinSvg(proj, -3.0, 59.0, 'Orkney', { fill: '#475569', anchor: 'end', dx: -10, dy: 4 })}
    ${pinSvg(proj, 9.5, 56.1, 'Denmark', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4, sub: 'King from 1018' })}
    ${pinSvg(proj, 10.4, 60.4, 'Norway', { fill: '#991b1b', anchor: 'start', dx: 10, dy: 4, sub: 'Taken 1028' })}
    ${pinSvg(proj, 12.49, 41.9, 'Rome', { fill: '#1d4ed8', anchor: 'start', dx: 10, dy: 4, sub: '1027 pilgrimage' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'pre1066_l4_north_sea_empire_1028.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'Cnut’s North Sea Empire & Connected Trade (c. AD 866 – 1035)',
      subtitle: 'England joined Denmark and Norway inside one northern realm linked to Ireland, the Baltic, and Rome',
      legendItems: [
        { x: 24, type: 'dot', color: '#991b1b', label: 'Cnut’s North Sea Empire' },
        { x: 250, type: 'line', color: '#0f766e', dash: '6 4', label: 'Irish Sea silver trade' },
        { x: 470, type: 'line', color: '#1d4ed8', dash: '6 4', label: '1027 pilgrimage to Rome' },
        { x: 705, type: 'dot', color: '#6d28d9', label: 'Norse-Christian cross' },
      ],
      body,
    }),
  });
}

// =========================================================================
// MAP 5: L5 — EVE OF 1066: ROYAL SYSTEM & CROSS-CHANNEL TIES (1080×740)
// =========================================================================
{
  const W = 1080, H = 740, mapTop = 62, footerH = 62;
  const bounds = [-5.8, 48.0, 12.0, 56.5];
  const proj = d3Geo.geoMercator().fitExtent([[32, mapTop + 16], [W - 32, H - footerH - 16]], geoBox(-5.2, 48.4, 10.6, 56.0));
  const body = `
    ${renderBaseCountries(proj, topo50m, bounds, '#efe4cc', '#e5dfd2', new Set(['United Kingdom']))}
    <path d="${curveBetween(proj, [-0.12, 49.2], [-0.12, 51.5], -26)}" fill="none" stroke="#b45309" stroke-width="3" marker-end="url(#arrAmber)"/>
    <path d="${curveBetween(proj, [7.8, 55.8], [0.2, 53.6], -24)}" fill="none" stroke="#991b1b" stroke-width="2.6" stroke-dasharray="7 4" marker-end="url(#arrRed)"/>
    ${regionLabel(proj, -2.15, 50.52, 'WESSEX (GODWINS)', { color: '#7c2d12', fontSize: 11.5 })}
    ${regionLabel(proj, -0.35, 48.55, 'DUCHY OF NORMANDY', { color: '#b45309', fontSize: 11.5 })}
    ${regionLabel(proj, 3.6, 53.7, 'NORTH SEA', { color: '#477096', italic: true, fontSize: 12, halo: '#dce8f2' })}
    ${pinSvg(proj, -1.32, 51.06, 'Winchester', { fill: '#1d4ed8', anchor: 'end', dx: -10, dy: -6, sub: 'Royal treasury' })}
    ${pinSvg(proj, -0.13, 51.5, 'Westminster', { fill: '#991b1b', anchor: 'start', dx: 10, dy: -2, sub: 'Edward dies 5 Jan 1066' })}
    ${pinSvg(proj, -1.08, 53.96, 'York', { fill: '#475569', anchor: 'end', dx: -10, dy: 4, sub: 'Northern mint' })}
    ${pinSvg(proj, -2.23, 52.19, 'Worcester', { fill: '#475569', anchor: 'end', dx: -10, dy: 4, sub: 'Shire court' })}
    ${pinSvg(proj, -0.54, 53.23, 'Lincoln', { fill: '#475569', anchor: 'start', dx: 10, dy: 4, sub: 'Silver mint' })}
    ${pinSvg(proj, -0.37, 49.18, 'Caen / Rouen', { fill: '#b45309', anchor: 'start', dx: 10, dy: 4, sub: 'Emma’s homeland' })}
    ${pinSvg(proj, 3.22, 51.21, 'Bruges', { fill: '#0f766e', anchor: 'start', dx: 10, dy: 4, sub: 'Emma’s exile (1037–40)' })}
    ${compassRose(W - 50, mapTop + 44)}
  `;
  maps.push({
    name: 'pre1066_l5_shires_and_channel_1065.svg',
    W,
    svg: frameSvg({
      W, H, mapTop, footerH,
      title: 'The Wealthy Prize of England (Eve of January 1066)',
      subtitle: 'Royal treasury, shire mints, Emma of Normandy’s cross-Channel ties, and foreign eyes watching an empty throne',
      legendItems: [
        { x: 24, type: 'dot', color: '#1d4ed8', label: 'Royal treasury & capital' },
        { x: 245, type: 'dot', color: '#475569', label: 'Key shire court / silver mint' },
        { x: 495, type: 'line', color: '#b45309', label: 'Normandy claim / family tie' },
        { x: 735, type: 'line', color: '#991b1b', dash: '7 4', label: 'Scandinavian watch' },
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
