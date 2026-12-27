/**
 * scripts/compile_gis_medieval_world_connected.cjs
 *
 * Generates two verified d3-geo Natural Earth SVG maps for `medieval_world_connected`:
 *  1. `public/images/medieval_world_connected/maps/mwc_enq6_connected_worlds_mono.svg` (700x290 pure #000000 print map)
 *  2. `public/images/medieval_world_connected/maps/mwc_era_atlas_connected_world_900_1500.svg` (1080x740 full-colour Digital Era Atlas)
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');
const { smoothClosedRing, loadRivers10m } = require('./lib/era_atlas_kit.cjs');

const { ROOT, d3Geo, topojson, loadWorld50mWith1991Crimea, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;
const RIVERS_10M = loadRivers10m();

const OUT_DIR = path.join(ROOT, 'public', 'images', 'medieval_world_connected', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'medieval_world_connected_maps');
const PINS_OUT_PATH = path.join(ROOT, 'scripts', 'medieval_world_connected_map_pins.json');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

const TOPO_10M = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-10m.json'), 'utf8'),
);
const TOPO_50M = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'),
);

function geoBoxFeature(minLon, minLat, maxLon, maxLat) {
  const pts = [];
  const stepLon = Math.max(0.5, (maxLon - minLon) / 10);
  const stepLat = Math.max(0.5, (maxLat - minLat) / 10);
  for (let lon = minLon; lon <= maxLon + 1e-6; lon += stepLon) {
    pts.push([lon, minLat], [lon, maxLat]);
  }
  for (let lat = minLat; lat <= maxLat + 1e-6; lat += stepLat) {
    pts.push([minLon, lat], [maxLon, lat]);
  }
  return { type: 'MultiPoint', coordinates: pts };
}

function boundsIntersectsBbox(b, bbox, pad = 2) {
  const [west, south, east, north] = bbox;
  const [[bMinLon, bMinLat], [bMaxLon, bMaxLat]] = b;
  if (bMaxLat < south - pad || bMinLat > north + pad) return false;
  const fIntervals = bMinLon <= bMaxLon
    ? [[bMinLon, bMaxLon]]
    : [[bMinLon, 180], [-180, bMaxLon]];
  const w = west - pad;
  const e = east + pad;
  let bIntervals;
  if (e - w >= 360) {
    bIntervals = [[-180, 180]];
  } else if (e > 180) {
    bIntervals = [[Math.max(-180, w), 180], [-180, e - 360]];
  } else if (w < -180) {
    bIntervals = [[-180, Math.min(180, e)], [w + 360, 180]];
  } else {
    bIntervals = [[w, e]];
  }
  for (const [a0, a1] of fIntervals) {
    for (const [c0, c1] of bIntervals) {
      if (a1 >= c0 && a0 <= c1) return true;
    }
  }
  return false;
}

function getSeamlessRegionLand(detail, bounds, pad = 12) {
  const topo = detail === '50m' ? TOPO_50M : TOPO_10M;
  const geoms = topo.objects.countries.geometries.filter((g) => {
    const feat = topojson.feature(topo, g);
    return boundsIntersectsBbox(d3Geo.geoBounds(feat), bounds, pad);
  });
  return rewindForD3(topojson.merge(topo, geoms));
}

function renderStyledMap(cfg) {
  const W = 1080;
  const H = 740;
  const MAP_TOP = 56;
  const MAP_BOT = 688;

  const [minLon, minLat, maxLon, maxLat] = cfg.bounds;
  const landSubset = getSeamlessRegionLand(cfg.detail || '10m', cfg.bounds, cfg.pad || 12);

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [24, MAP_TOP + 12],
        [W - 24, MAP_BOT - 12],
      ],
      geoBoxFeature(minLon, minLat, maxLon, maxLat),
    );

  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landSubset), cfg.minStep || 0.7);
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()), 1.0);

  const regionZonesSvg = (cfg.zones || [])
    .map((z) => {
      const smoothed = z.coords.length >= 4 ? smoothClosedRing(z.coords, 2) : z.coords;
      const pts = smoothed.map((c) => proj(c)).filter(Boolean);
      if (pts.length < 3) return '';
      const d = `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')}Z`;
      const lx = z.labelLonLat ? proj(z.labelLonLat) : null;
      return `
        <path d="${d}" fill="${z.fill}" fill-opacity="${z.opacity ?? 0.24}" stroke="${z.stroke || z.fill}" stroke-width="1.5" stroke-dasharray="${z.dash || '4 3'}" clip-path="url(#land-clip-${cfg.id})"/>
        ${lx ? `<text x="${lx[0].toFixed(1)}" y="${lx[1].toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${z.fontSize || 10.5}" font-weight="800" fill="${z.textFill || z.stroke || '#0f172a'}" letter-spacing="0.4">${esc(z.label)}</text>` : ''}`;
    })
    .join('\n');

  const neRiversSvg = cfg.id === 'l4'
    ? RIVERS_10M.features
        .filter((f) => Number(f.properties?.scalerank ?? f.properties?.SCALERANK ?? 99) <= 8 && boundsIntersectsBbox(d3Geo.geoBounds(f), cfg.bounds, 1.5))
        .map((f) => {
          const d = cleanPath(pathGen(f), 0.5);
          return d ? `<path d="${d}" fill="none" stroke="#60a5fa" stroke-width="1.55" stroke-linecap="round" opacity="0.75"/>` : '';
        })
        .join('')
    : '';

  const riversSvg = neRiversSvg + (cfg.rivers || [])
    .map((r) => {
      const d = cleanPath(pathGen({ type: 'LineString', coordinates: r.coords }), 0.3);
      if (!d) return '';
      const lp = r.labelAt ? proj(r.labelAt) : null;
      return `
        <path d="${d}" fill="none" stroke="#60a5fa" stroke-width="${r.width || 2.2}" stroke-linecap="round" opacity="0.85"/>
        ${lp ? `<text x="${lp[0].toFixed(1)}" y="${lp[1].toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" font-style="italic" font-weight="700" fill="#1d4ed8">${esc(r.name)}</text>` : ''}`;
    })
    .join('\n');

  const seaLabelsSvg = (cfg.seaLabels || [])
    .map((s) => {
      const p = proj([s.lon, s.lat]);
      if (!p) return '';
      return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" font-family="Georgia, serif" font-size="${s.size || 11}" font-style="italic" font-weight="700" fill="#1e40af" opacity="0.72" letter-spacing="1">${esc(s.label)}</text>`;
    })
    .join('\n');

  const routesSvg = (cfg.routes || [])
    .map((rt) => {
      const d = cleanPath(pathGen({ type: 'LineString', coordinates: rt.coords }), 0.3);
      if (!d) return '';
      return `<path d="${d}" fill="none" stroke="${rt.color}" stroke-width="${rt.width || 2.8}" stroke-dasharray="${rt.dash || '7 4'}" stroke-linecap="round" opacity="0.92"/>`;
    })
    .join('\n');

  const secondaryCitiesSvg = (cfg.secondaryCities || [])
    .map((c) => {
      const p = proj([c.lon, c.lat]);
      if (!p) return '';
      const dx = c.dx ?? 8;
      const dy = c.dy ?? 4;
      const anchor = c.anchor || (dx < 0 ? 'end' : dx === 0 ? 'middle' : 'start');
      return `
        <circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#ffffff" stroke="#334155" stroke-width="1.8"/>
        <g data-check-box="1">
          <rect x="${(p[0] + dx - (anchor === 'end' ? c.w || 84 : anchor === 'middle' ? (c.w || 84) / 2 : 2)).toFixed(1)}" y="${(p[1] + dy - 11).toFixed(1)}" width="${c.w || 84}" height="15" rx="3" fill="#ffffff" fill-opacity="0.88" stroke="#cbd5e1" stroke-width="0.8"/>
          <text x="${(p[0] + dx).toFixed(1)}" y="${(p[1] + dy).toFixed(1)}" text-anchor="${anchor}" font-family="Inter, Arial, sans-serif" font-size="10.2" font-weight="700" fill="#1e293b">${esc(c.name)}</text>
        </g>`;
    })
    .join('\n');

  const exportedPins = [];
  const pinsSvg = (cfg.pins || [])
    .map((p, idx) => {
      const n = idx + 1;
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;

      exportedPins.push({
        num: n,
        id: `spot-${n}`,
        x: Number(((px / W) * 100).toFixed(1)),
        y: Number(((py / H) * 100).toFixed(1)),
        color: p.color || '#b45309',
        title: p.calloutTitle || p.title,
      });

      return `
        <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${p.color || '#1e3a8a'}" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="${p.color || '#b45309'}" stroke="#ffffff" stroke-width="2.2"/>
        <text x="${px.toFixed(1)}" y="${(py + 3.8).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="900" fill="#ffffff">${n}</text>
        <g data-check-box="1">
          <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="6" fill="#ffffff" fill-opacity="0.96" stroke="${p.color || '#1e3a8a'}" stroke-width="1.8"/>
          <text x="${p.bx + 9}" y="${p.by + 18}" font-family="Inter, Arial, sans-serif" font-size="11.2" font-weight="900" fill="#0f172a">${n}. ${esc(p.title)}</text>
          <text x="${p.bx + 9}" y="${p.by + 34}" font-family="Inter, Arial, sans-serif" font-size="9.8" font-weight="600" fill="#334155">${esc(p.sub)}</text>
        </g>`;
    })
    .join('\n');

  const legendItems = cfg.legend || [];
  const legendBoxW = cfg.legendW || 246;
  const legendBoxH = 26 + legendItems.length * 18;
  const legendX = cfg.legendX ?? 18;
  const legendY = cfg.legendY ?? (MAP_BOT - legendBoxH - 12);
  const legendSvg = legendItems.length
    ? `
      <g data-check-box="1">
        <rect x="${legendX}" y="${legendY}" width="${legendBoxW}" height="${legendBoxH}" rx="7" fill="#ffffff" fill-opacity="0.95" stroke="#94a3b8" stroke-width="1.4"/>
        <text x="${legendX + 10}" y="${legendY + 17}" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="900" fill="#0f172a" letter-spacing="0.6">MAP KEY</text>
        ${legendItems
          .map((item, li) => {
            const iy = legendY + 32 + li * 18;
            if (item.kind === 'zone') {
              return `
                <rect x="${legendX + 10}" y="${iy - 9}" width="16" height="10" rx="2" fill="${item.color}" fill-opacity="0.35" stroke="${item.color}" stroke-width="1.2"/>
                <text x="${legendX + 32}" y="${iy}" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="700" fill="#1e293b">${esc(item.label)}</text>`;
            }
            return `
              <line x1="${legendX + 10}" y1="${iy - 4}" x2="${legendX + 28}" y2="${iy - 4}" stroke="${item.color}" stroke-width="3" stroke-dasharray="${item.dash || '6 3'}"/>
              <text x="${legendX + 34}" y="${iy}" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="700" fill="#1e293b">${esc(item.label)}</text>`;
          })
          .join('\n')}
      </g>`
    : '';

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <defs>
    <clipPath id="canvas-clip-${cfg.id}">
      <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/>
    </clipPath>
    <clipPath id="land-clip-${cfg.id}">
      <path d="${landD}"/>
    </clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#dbeafe"/>
  <g clip-path="url(#canvas-clip-${cfg.id})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.75"/>
    <path d="${landD}" fill="#f8f4ea" stroke="#475569" stroke-width="1.25"/>
    ${regionZonesSvg}
    ${riversSvg}
    ${seaLabelsSvg}
    ${routesSvg}
    ${secondaryCitiesSvg}
    ${legendSvg}
    ${pinsSvg}
  </g>
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f2440"/>
  <text x="24" y="22" font-family="Inter, Arial, sans-serif" font-size="10.8" font-weight="800" fill="#fbbf24" letter-spacing="1.1">${esc(cfg.eyebrow)}</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="17.8" font-weight="900" fill="#ffffff">${esc(cfg.title)}</text>
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${H - MAP_BOT}" fill="#0f2440"/>
  <text x="24" y="${MAP_BOT + 31}" font-family="Inter, Arial, sans-serif" font-size="11.4" font-weight="700" fill="#f8fafc">${esc(cfg.footer)}</text>
</svg>`;

  const outPath = path.join(OUT_DIR, cfg.filename);
  fs.writeFileSync(outPath, svg, 'utf8');
  return { outPath, exportedPins };
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function afroEurasiaFrame() {
  return {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [-22, -35],
        [124, -35],
        [124, 62],
        [-22, 62],
        [-22, -35],
      ]],
    },
  };
}

function buildMonoPrintMap() {
  const W = 700;
  const H = 290;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [16, 14],
        [W - 16, H - 14],
      ],
      afroEurasiaFrame(),
    );
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="none"/>
  <path d="${gratD}" fill="none" stroke="#cbd5e1" stroke-width="0.6"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.95"/>
</svg>`;

  const outPath = path.join(OUT_DIR, 'mwc_enq6_connected_worlds_mono.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function buildColourDigitalAtlas() {
  const W = 1080;
  const H = 740;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));

  const proj = d3Geo
    .geoNaturalEarth1()
    .fitExtent(
      [
        [24, 70],
        [W - 24, H - 68],
      ],
      afroEurasiaFrame(),
    );
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const silkLand = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[31.2, 30.0], [44.4, 33.3], [67.0, 39.6], [89.2, 42.9], [108.9, 34.3]],
    }),
  );
  const saharanPath = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[5.6, 6.3], [-3.0, 16.8], [-5.5, 22.7], [3.5, 28.0], [31.2, 30.0], [-4.8, 37.9]],
    }),
  );
  const oceanPath = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[30.9, -20.3], [39.9, -8.9], [45.0, 12.8], [75.8, 11.2], [102.2, 2.2], [118.6, 24.9]],
    }),
  );

  const pins = [
    { n: '1', lon: -4.8, lat: 37.9, bx: 38, by: 102, bw: 242, bh: 48, title: 'CÓRDOBA & WESTERN EUROPE', sub: 'Al-Andalus learning; Lisbon 1485 envoy' },
    { n: '2', lon: 44.4, lat: 33.3, bx: 438, by: 92, bw: 256, bh: 48, title: 'BAGHDAD, CAIRO & OUTREMER', sub: 'Scholarship, Genizah & Crusader Levantine ties' },
    { n: '3', lon: 108.9, lat: 34.3, bx: 794, by: 106, bw: 256, bh: 48, title: 'SILK ROADS & YUAN CHINA', sub: 'Relays, Mongol paiza & Bar Sauma (1287)' },
    { n: '4', lon: -3.0, lat: 16.8, bx: 34, by: 368, bw: 248, bh: 48, title: 'MALI, TIMBUKTU & SONGHAI', sub: 'Gold-salt statecraft, manuscripts & Benin art' },
    { n: '5', lon: 39.9, lat: -8.9, bx: 530, by: 540, bw: 274, bh: 48, title: 'KILWA & GREAT ZIMBABWE', sub: 'Swahili coins, cattle & Longquan porcelain' },
    { n: '6', lon: 75.8, lat: 11.2, bx: 786, by: 392, bw: 266, bh: 48, title: 'INDIAN OCEAN MONSOON HUBS', sub: 'Dhow sea highways linking Africa & Asia' },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#1e3a8a" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="#b45309" stroke="#ffffff" stroke-width="2"/>
      <text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="900" fill="#ffffff">${p.n}</text>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="6" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8"/>
        <text x="${p.bx + 10}" y="${p.by + 19}" font-family="Inter, Arial, sans-serif" font-size="11.2" font-weight="900" fill="#0f172a">${p.n}. ${esc(p.title)}</text>
        <text x="${p.bx + 10}" y="${p.by + 36}" font-family="Inter, Arial, sans-serif" font-size="10.0" font-weight="600" fill="#334155">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#e0f2fe"/>
  <rect x="0" y="0" width="${W}" height="56" fill="#0f2440"/>
  <text x="24" y="24" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1.2">KEY STAGE 3 · PRE-1500 AFRO-EURASIAN CONNECTED WORLDS ATLAS (c. 900–1500)</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="18" font-weight="900" fill="#ffffff">Multiple Centres of Wealth, Scholarship and Exchange Before European Oceanic Expansion</text>
  <path d="${gratD}" fill="none" stroke="#bae6fd" stroke-width="0.8"/>
  <path d="${landD}" fill="#f8fafc" stroke="#475569" stroke-width="1.15"/>
  <path d="${silkLand}" fill="none" stroke="#b91c1c" stroke-width="2.6" stroke-dasharray="6 4"/>
  <path d="${saharanPath}" fill="none" stroke="#d97706" stroke-width="2.6" stroke-dasharray="6 4"/>
  <path d="${oceanPath}" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-dasharray="6 4"/>
  ${pinMarkup}
  <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f2440"/>
  <text x="24" y="${H - 21}" font-family="Inter, Arial, sans-serif" font-size="11.6" font-weight="700" fill="#f8fafc">KS3 BIG PICTURE: Gold-salt caravans, overland Silk Roads, and Indian Ocean monsoons linked Mali, Benin, Great Zimbabwe, Baghdad, and China.</text>
</svg>`;

  const outPath = path.join(OUT_DIR, 'mwc_era_atlas_connected_world_900_1500.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

const LESSON_MAP_CONFIGS = [
  {
    id: 'l1',
    lessonKey: 'lesson_1',
    filename: 'mwc_map_l1_baghdad_cairo_cordoba.svg',
    detail: '10m',
    bounds: [-10, 21, 52, 44],
    eyebrow: 'KS3 HISTORY • ENQUIRY 1: BAGHDAD, CAIRO & CÓRDOBA (c. 900–1100)',
    title: 'Three Rival Capitals Linked by Arabic, Rag Paper & Mediterranean Trade',
    footer: 'KS3 BIG PICTURE: Political rivalry between Baghdad, Cairo, and Córdoba did not stop scholars or merchants sharing science, paper, and credit.',
    seaLabels: [
      { label: 'MEDITERRANEAN SEA', lon: 20.8, lat: 35.4, size: 11.5 },
      { label: 'RED SEA', lon: 37.0, lat: 24.5, size: 10 },
    ],
    rivers: [
      { name: 'Nile', coords: [[32.6, 23.0], [31.2, 26.8], [31.2, 30.0], [30.4, 31.4]], labelAt: [29.6, 26.4] },
      { name: 'Tigris & Euphrates', coords: [[40.5, 37.5], [43.2, 34.8], [44.4, 33.3], [47.8, 30.5]], labelAt: [47.5, 34.5] },
    ],
    routes: [
      { color: '#0f766e', dash: '7 4', coords: [[-4.8, 37.9], [10.1, 35.7], [13.4, 38.1], [31.2, 30.0], [36.3, 33.5]] },
      { color: '#b45309', dash: '5 4', coords: [[44.4, 33.3], [36.3, 33.5], [31.2, 30.0], [10.1, 35.7], [-4.8, 37.9]] },
    ],
    secondaryCities: [
      { name: 'Palermo', lon: 13.36, lat: 38.12, dx: 0, dy: -12, anchor: 'middle', w: 66 },
      { name: 'Jerusalem', lon: 35.21, lat: 31.78, dx: 10, dy: 5, anchor: 'start', w: 74 },
      { name: 'Constantinople', lon: 28.98, lat: 41.01, dx: 10, dy: -4, anchor: 'start', w: 98 },
    ],
    legend: [
      { kind: 'line', color: '#0f766e', dash: '7 4', label: 'Genizah sea & trade links' },
      { kind: 'line', color: '#b45309', dash: '5 4', label: 'Arabic science & rag paper' },
    ],
    legendX: 18,
    legendY: 594,
    legendW: 224,
    pins: [
      { lon: -4.78, lat: 37.88, bx: 18, by: 72, bw: 236, bh: 46, color: '#1d4ed8', title: 'CÓRDOBA (929–1031)', sub: 'Umayyad capital & Al-Andalus libraries' },
      { lon: 10.10, lat: 35.68, bx: 18, by: 454, bw: 224, bh: 46, color: '#0f766e', title: 'KAIROUAN (NORTH AFRICA)', sub: 'Paper & scholar relay along the coast' },
      { lon: 31.24, lat: 30.04, bx: 318, by: 598, bw: 254, bh: 46, color: '#b45309', title: 'CAIRO & FUSTAT (969)', sub: 'Al-Azhar Mosque & Cairo Genizah letters' },
      { lon: 36.29, lat: 33.51, bx: 780, by: 72, bw: 278, bh: 46, color: '#7c3aed', title: 'DAMASCUS (SYRIA)', sub: 'Crossroads of Syrian paper & scholarship' },
      { lon: 44.36, lat: 33.31, bx: 780, by: 598, bw: 278, bh: 46, color: '#be123c', title: 'BAGHDAD (ABBASID HEART)', sub: 'Book market & Buyid-era Arabic learning' },
    ],
  },
  {
    id: 'l2',
    lessonKey: 'lesson_2',
    filename: 'mwc_map_l2_silk_roads_monsoon_seas.svg',
    detail: '50m',
    bounds: [24, -2, 123, 49],
    eyebrow: 'KS3 HISTORY • ENQUIRY 2: HIGHWAYS OF SILK, SILVER & IDEAS (c. 900–1350)',
    title: 'Overland Camel Relays, Pax Mongolica & Monsoon Sea Highways',
    footer: 'KS3 BIG PICTURE: Goods moved by short oasis relays overland and by seasonal monsoon dhows and junks across the Indian Ocean.',
    seaLabels: [
      { label: 'INDIAN OCEAN', lon: 68, lat: 14, size: 12 },
      { label: 'SOUTH CHINA SEA', lon: 113, lat: 14, size: 10.5 },
    ],
    routes: [
      { color: '#b91c1c', dash: '7 4', coords: [[44.4, 33.3], [59.6, 40.8], [67.0, 39.6], [76.0, 39.5], [89.2, 42.9], [108.9, 34.3], [116.4, 39.9]] },
      { color: '#0f766e', dash: '6 3', coords: [[31.2, 30.0], [45.0, 12.8], [56.3, 27.1], [75.8, 11.2], [102.2, 2.2], [118.6, 24.9]] },
    ],
    secondaryCities: [
      { name: 'Constantinople', lon: 28.98, lat: 41.01, dx: 0, dy: 18, anchor: 'middle', w: 98 },
      { name: 'Hormuz', lon: 56.45, lat: 27.06, dx: 8, dy: 12, anchor: 'start', w: 62 },
      { name: 'Aden', lon: 45.03, lat: 12.78, dx: -10, dy: 4, anchor: 'end', w: 48 },
      { name: 'Malacca', lon: 102.25, lat: 2.19, dx: -10, dy: -8, anchor: 'end', w: 64 },
    ],
    legend: [
      { kind: 'line', color: '#b91c1c', dash: '7 4', label: 'Overland Silk Road relays' },
      { kind: 'line', color: '#0f766e', dash: '6 3', label: 'Monsoon dhow & junk sea lanes' },
    ],
    legendX: 18,
    legendY: 594,
    legendW: 236,
    pins: [
      { lon: 44.36, lat: 33.31, bx: 18, by: 74, bw: 244, bh: 46, color: '#be123c', title: 'BAGHDAD (1258 SIEGE)', sub: 'Stormed by Hulagu Khan; later Ilkhanate hub' },
      { lon: 66.96, lat: 39.65, bx: 316, by: 74, bw: 248, bh: 46, color: '#b45309', title: 'SAMARKAND & OASIS RELAYS', sub: 'Sogdian & Muslim traders moved packs in stages' },
      { lon: 116.40, lat: 39.90, bx: 784, by: 74, bw: 274, bh: 46, color: '#7c3aed', title: 'KHANBALIQ / BEIJING (1270s)', sub: 'Kublai Khan’s court & Mongol paiza passes' },
      { lon: 118.67, lat: 24.87, bx: 784, by: 368, bw: 274, bh: 46, color: '#1d4ed8', title: 'QUANZHOU (SONG & YUAN)', sub: 'Bustling Chinese harbour shipping celadon' },
      { lon: 75.78, lat: 11.25, bx: 340, by: 598, bw: 266, bh: 46, color: '#0f766e', title: 'CALICUT & INDIAN OCEAN', sub: 'Monsoon winds carried timber, spice & ideas' },
    ],
  },
  {
    id: 'l3',
    lessonKey: 'lesson_3',
    filename: 'mwc_map_l3_first_crusade_1095_1099.svg',
    detail: '10m',
    bounds: [-2, 28, 41, 52],
    eyebrow: 'KS3 HISTORY • ENQUIRY 3: THE FIRST CRUSADE (1095–1099)',
    title: 'From Clermont and the Rhineland Pogroms to Constantinople and Jerusalem',
    footer: 'KS3 BIG PICTURE: Crusaders marched thousands of miles across rival Christian and Muslim lands—attacking Rhineland Jews before reaching Byzantium.',
    seaLabels: [
      { label: 'MEDITERRANEAN SEA', lon: 16.5, lat: 35.0, size: 11.5 },
      { label: 'BLACK SEA', lon: 33.2, lat: 43.3, size: 10 },
    ],
    rivers: [
      { name: 'Rhine', coords: [[8.3, 47.6], [8.35, 49.6], [7.0, 50.9], [5.2, 51.9]], labelAt: [6.4, 48.6] },
    ],
    routes: [
      { color: '#dc2626', dash: '6 3', coords: [[8.35, 49.63], [16.37, 48.21], [20.45, 44.82], [28.98, 41.01]] },
      { color: '#1d4ed8', dash: '7 4', coords: [[3.08, 45.78], [16.87, 41.12], [28.98, 41.01], [30.52, 39.77], [36.16, 36.20], [35.21, 31.78]] },
    ],
    secondaryCities: [
      { name: 'Nicaea (1097)', lon: 29.72, lat: 40.43, dx: -10, dy: 16, anchor: 'end', w: 92 },
      { name: 'Cairo (Fatimid)', lon: 31.24, lat: 30.04, dx: -10, dy: 4, anchor: 'end', w: 96 },
    ],
    legend: [
      { kind: 'line', color: '#1d4ed8', dash: '7 4', label: 'Main Crusader land & sea route' },
      { kind: 'line', color: '#dc2626', dash: '6 3', label: 'Emicho’s 1096 Rhineland route' },
    ],
    legendX: 18,
    legendY: 594,
    legendW: 250,
    pins: [
      { lon: 3.08, lat: 45.78, bx: 18, by: 256, bw: 232, bh: 46, color: '#1d4ed8', title: 'CLERMONT (NOV 1095)', sub: 'Pope Urban II’s sermon launched the crusade' },
      { lon: 8.35, lat: 49.63, bx: 242, by: 72, bw: 250, bh: 46, color: '#dc2626', title: 'WORMS & MAINZ (MAY 1096)', sub: 'Rhineland mobs murdered Jewish communities' },
      { lon: 28.98, lat: 41.01, bx: 786, by: 72, bw: 274, bh: 46, color: '#7c3aed', title: 'CONSTANTINOPLE (1097)', sub: 'Byzantine Emperor Alexios I & Frankish shock' },
      { lon: 36.16, lat: 36.20, bx: 786, by: 344, bw: 274, bh: 46, color: '#b45309', title: 'ANTIOCH (1097–1098)', sub: 'Brutal 8-month siege; fractured Seljuk response' },
      { lon: 35.21, lat: 31.78, bx: 786, by: 616, bw: 274, bh: 46, color: '#0f766e', title: 'JERUSALEM (15 JULY 1099)', sub: 'City stormed; Muslim & Jewish defenders killed' },
    ],
  },
  {
    id: 'l4',
    lessonKey: 'lesson_4',
    filename: 'mwc_map_l4_outremer_levant_1099_1291.svg',
    detail: '10m',
    bounds: [29.6, 29.3, 40.5, 38.0],
    eyebrow: 'KS3 HISTORY • ENQUIRY 4: COEXISTENCE, DIPLOMACY & CONFLICT IN OUTREMER (1099–1291)',
    title: 'Zoomed Map of Outremer: The Four Crusader States, Syria & Egypt',
    footer: 'KS3 BIG PICTURE: Narrow coastal Crusader States depended on diplomacy, shared borderlands, and trade—until Saladin and the Mamluks united Egypt and Syria.',
    zones: [
      {
        label: 'COUNTY OF EDESSA',
        coords: [[37.0, 37.8], [39.6, 37.7], [39.6, 36.4], [37.1, 36.4]],
        fill: '#f59e0b',
        stroke: '#b45309',
        opacity: 0.22,
        labelLonLat: [38.35, 36.75],
        fontSize: 9.5,
      },
      {
        label: 'PRINC. OF ANTIOCH',
        coords: [[35.7, 36.8], [36.9, 36.7], [36.8, 35.5], [35.7, 35.5]],
        fill: '#2563eb',
        stroke: '#1d4ed8',
        opacity: 0.20,
        labelLonLat: [36.32, 35.72],
        fontSize: 9,
      },
      {
        label: 'TRIPOLI',
        coords: [[35.6, 35.2], [36.5, 35.2], [36.3, 34.1], [35.6, 34.1]],
        fill: '#7c3aed',
        stroke: '#6d28d9',
        opacity: 0.20,
        labelLonLat: [36.12, 34.86],
        fontSize: 8.8,
      },
      {
        label: 'KINGDOM OF JERUSALEM',
        coords: [[34.2, 33.9], [35.7, 33.9], [35.7, 30.8], [34.2, 30.8]],
        fill: '#0d9488',
        stroke: '#0f766e',
        opacity: 0.20,
        labelLonLat: [34.95, 31.15],
        fontSize: 9.5,
      },
    ],
    seaLabels: [
      { label: 'EASTERN MEDITERRANEAN SEA', lon: 31.5, lat: 34.2, size: 12 },
    ],
    rivers: [
      { name: 'Nile Delta', coords: [[31.24, 29.4], [31.24, 30.04], [31.81, 31.42]], labelAt: [30.45, 30.7] },
      { name: 'Jordan', coords: [[35.6, 33.2], [35.56, 32.7], [35.54, 31.7]], labelAt: [36.05, 32.15] },
      { name: 'Euphrates', coords: [[37.9, 37.9], [38.2, 36.5], [40.2, 35.4]], labelAt: [39.3, 35.9] },
    ],
    routes: [
      { color: '#b91c1c', dash: '7 4', coords: [[31.24, 30.04], [36.29, 33.51], [37.16, 36.20], [35.46, 32.80], [35.21, 31.78]] },
    ],
    secondaryCities: [
      { name: 'Edessa', lon: 38.79, lat: 37.16, dx: 0, dy: -12, anchor: 'middle', w: 58 },
      { name: 'Aleppo', lon: 37.16, lat: 36.20, dx: 10, dy: 4, anchor: 'start', w: 58 },
      { name: 'Antioch', lon: 36.16, lat: 36.20, dx: -10, dy: -4, anchor: 'end', w: 62 },
      { name: 'Tripoli', lon: 35.84, lat: 34.44, dx: -10, dy: 4, anchor: 'end', w: 56 },
      { name: 'Damascus', lon: 36.29, lat: 33.51, dx: 10, dy: 4, anchor: 'start', w: 72 },
      { name: 'Damietta (1250)', lon: 31.81, lat: 31.42, dx: 10, dy: -4, anchor: 'start', w: 96 },
    ],
    legend: [
      { kind: 'zone', color: '#0d9488', label: 'The Four Crusader States (Outremer)' },
      { kind: 'line', color: '#b91c1c', dash: '7 4', label: 'Saladin uniting Cairo & Damascus (1169–87)' },
    ],
    legendX: 18,
    legendY: 72,
    legendW: 300,
    pins: [
      { lon: 35.21, lat: 31.78, bx: 760, by: 584, bw: 300, bh: 46, color: '#0f766e', title: 'JERUSALEM (MELISENDE’S COURT)', sub: 'Blended Latin, Greek & Eastern Christian rule' },
      { lon: 36.57, lat: 35.27, bx: 760, by: 132, bw: 300, bh: 46, color: '#7c3aed', title: 'SHAIZAR & KRAK DES CHEVALIERS', sub: 'Usama ibn Munqidh’s shared hunting borderlands' },
      { lon: 35.46, lat: 32.80, bx: 760, by: 366, bw: 300, bh: 46, color: '#b91c1c', title: 'HATTIN (JULY 1187)', sub: 'Saladin shattered Crusader army & retook Jerusalem' },
      { lon: 35.07, lat: 32.92, bx: 18, by: 382, bw: 274, bh: 46, color: '#1d4ed8', title: 'ACRE (1191 TRUCE & 1291 FALL)', sub: 'Richard I–Saladin truce; Mamluks ended Outremer' },
      { lon: 31.24, lat: 30.04, bx: 18, by: 584, bw: 292, bh: 46, color: '#b45309', title: 'CAIRO & DAMIETTA (1250)', sub: 'Shajar al-Durr & Mamluks defeated Louis IX' },
    ],
  },
  {
    id: 'l5',
    lessonKey: 'lesson_5',
    filename: 'mwc_map_l5_mali_timbuktu_sahara.svg',
    detail: '10m',
    bounds: [-15, 7, 42, 34],
    eyebrow: 'KS3 HISTORY • ENQUIRY 5: MANSA MUSA, MALI & TIMBUKTU (c. 1235–1450)',
    title: 'Mali’s Goldfields, the Niger River & Mansa Musa’s 1324–25 Trans-Saharan Hajj',
    footer: 'KS3 BIG PICTURE: Mali rested on Manden farming, Bure/Bambuk gold dust, Taghaza salt, and Niger river trade long before Mansa Musa rode to Cairo.',
    seaLabels: [
      { label: 'MEDITERRANEAN SEA', lon: 18, lat: 33.2, size: 11 },
      { label: 'ATLANTIC OCEAN', lon: -11.5, lat: 25.5, size: 10 },
    ],
    rivers: [
      { name: 'Niger River', coords: [[-9.5, 10.5], [-8.0, 12.6], [-4.55, 13.9], [-3.01, 16.77], [-0.04, 16.27], [3.6, 12.0]], labelAt: [-6.0, 15.6] },
      { name: 'Nile', coords: [[32.6, 22.0], [31.24, 30.04]], labelAt: [30.1, 25.5] },
    ],
    routes: [
      { color: '#d97706', dash: '7 4', coords: [[-8.4, 11.4], [-4.55, 13.9], [-3.01, 16.77], [-4.98, 23.62], [3.5, 29.0], [31.24, 30.04], [39.82, 21.42]] },
      { color: '#0f766e', dash: '5 4', coords: [[-3.01, 16.77], [-4.98, 23.62], [-4.29, 31.28]] },
    ],
    secondaryCities: [
      { name: 'Taghaza (Salt)', lon: -4.98, lat: 23.62, dx: -10, dy: -4, anchor: 'end', w: 94 },
      { name: 'Sijilmasa', lon: -4.29, lat: 31.28, dx: -10, dy: 4, anchor: 'end', w: 68 },
      { name: 'Mecca (1325)', lon: 39.82, lat: 21.42, dx: -10, dy: 4, anchor: 'end', w: 86 },
    ],
    legend: [
      { kind: 'line', color: '#d97706', dash: '7 4', label: '1324–25 Hajj & gold-salt route' },
      { kind: 'line', color: '#0f766e', dash: '5 4', label: 'Trans-Saharan salt & book links' },
    ],
    legendX: 780,
    legendY: 72,
    legendW: 280,
    pins: [
      { lon: -8.40, lat: 11.40, bx: 18, by: 626, bw: 244, bh: 46, color: '#0f766e', title: 'NIANI (MANDEN HOMELAND)', sub: 'Sundiata Keita united Mali around c. 1235' },
      { lon: -9.60, lat: 12.60, bx: 18, by: 368, bw: 242, bh: 46, color: '#b45309', title: 'BURE & BAMBUK GOLDFIELDS', sub: 'Nuggets for the ruler; dust kept by miners' },
      { lon: -4.55, lat: 13.90, bx: 282, by: 626, bw: 256, bh: 46, color: '#7c3aed', title: 'DJENNÉ (NIGER DELTA)', sub: 'Indigenous banco clay masonry & terracotta' },
      { lon: -3.01, lat: 16.77, bx: 558, by: 626, bw: 254, bh: 46, color: '#1d4ed8', title: 'TIMBUKTU (c. 1325–1450)', sub: 'Djinguereber Mosque & scholar manuscripts' },
      { lon: 31.24, lat: 30.04, bx: 832, by: 626, bw: 230, bh: 46, color: '#be123c', title: 'CAIRO (1324 DIPLOMACY)', sub: 'Mansa Musa’s Hajj dazzled Mamluk Cairo' },
    ],
  },
  {
    id: 'l6',
    lessonKey: 'lesson_6',
    filename: 'mwc_map_l6_songhai_benin_great_zimbabwe.svg',
    detail: '10m',
    bounds: [-12, -25, 48, 22],
    eyebrow: 'KS3 HISTORY • ENQUIRY 6: SONGHAI, BENIN & GREAT ZIMBABWE (c. 1350–1500)',
    title: 'Sovereign African Powers Across Atlantic, Saharan and Indian Ocean Networks',
    footer: 'KS3 BIG PICTURE: Before 1500, West, Central, and Southern African kingdoms traded as equals with Arab, Asian, and Portuguese merchants.',
    seaLabels: [
      { label: 'ATLANTIC OCEAN', lon: -3, lat: -10, size: 12 },
      { label: 'INDIAN OCEAN', lon: 43, lat: -17, size: 11 },
    ],
    rivers: [
      { name: 'Niger', coords: [[-5.0, 14.0], [-3.01, 16.77], [-0.04, 16.27], [3.6, 11.8], [6.4, 5.5]], labelAt: [2.2, 14.5] },
      { name: 'Zambezi', coords: [[24.0, -16.0], [29.0, -16.0], [34.9, -18.8]], labelAt: [29.0, -14.7] },
    ],
    routes: [
      { color: '#0f766e', dash: '7 4', coords: [[30.93, -20.27], [34.84, -20.16], [39.50, -8.96], [44.0, 0.0]] },
      { color: '#1d4ed8', dash: '6 3', coords: [[5.62, 6.34], [3.5, 4.2], [-1.35, 5.08], [-8.0, 3.8], [-12.0, 7.5], [-12.0, 21.5]] },
    ],
    secondaryCities: [
      { name: 'Timbuktu', lon: -3.01, lat: 16.77, dx: -10, dy: -6, anchor: 'end', w: 66 },
      { name: 'Sofala', lon: 34.84, lat: -20.16, dx: 8, dy: -8, anchor: 'start', w: 52 },
    ],
    legend: [
      { kind: 'line', color: '#0f766e', dash: '7 4', label: 'Swahili & Indian Ocean trade' },
      { kind: 'line', color: '#1d4ed8', dash: '6 3', label: 'Atlantic "trade of equals" (to Lisbon)' },
    ],
    legendX: 18,
    legendY: 594,
    legendW: 278,
    pins: [
      { lon: -0.04, lat: 16.27, bx: 530, by: 74, bw: 264, bh: 46, color: '#b45309', title: 'GAO (SONGHAI EMPIRE)', sub: 'Sonni Ali’s canoe fleets & Askia Muhammad' },
      { lon: 5.62, lat: 6.34, bx: 786, by: 164, bw: 274, bh: 46, color: '#be123c', title: 'BENIN CITY (c. 1440–1486)', sub: 'Oba Ewuare’s walls, brass heads & Lisbon envoy' },
      { lon: -1.35, lat: 5.08, bx: 18, by: 368, bw: 256, bh: 46, color: '#1d4ed8', title: 'WEST AFRICAN COAST', sub: 'African rulers set port taxes; cowries & brass' },
      { lon: 39.50, lat: -8.96, bx: 786, by: 400, bw: 274, bh: 46, color: '#0f766e', title: 'KILWA KISIWANI (SWAHILI)', sub: 'Coral-stone sultanate & Indian Ocean coins' },
      { lon: 30.93, lat: -20.27, bx: 786, by: 598, bw: 274, bh: 46, color: '#7c3aed', title: 'GREAT ZIMBABWE (1250–1450)', sub: 'Mortarless granite enclosures & gold trade' },
    ],
  },
];

async function main() {
  const monoSvg = buildMonoPrintMap();
  const monoPng = path.join(SHOT_DIR, 'mwc_enq6_connected_worlds_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('✅ Verified monochrome d3-geo print map (0 overlaps / 0 clips)');

  const atlasSvg = buildColourDigitalAtlas();
  const atlasPng = path.join(SHOT_DIR, 'mwc_era_atlas_connected_world_900_1500.png');
  await verifyAndScreenshotSvg(atlasSvg, atlasPng, 1080);
  console.log('✅ Verified full-colour d3-geo Era Atlas (0 overlaps / 0 clips)');

  const exportedAllPins = {};
  const failures = [];
  for (const cfg of LESSON_MAP_CONFIGS) {
    const { outPath, exportedPins } = renderStyledMap(cfg);
    const pngPath = path.join(SHOT_DIR, cfg.filename.replace(/\.svg$/i, '.png'));
    try {
      await verifyAndScreenshotSvg(outPath, pngPath, 1080);
      console.log(`✅ Verified ${cfg.filename} (0 overlaps / 0 clips)`);
    } catch (err) {
      failures.push(err.message);
      console.error(`❌ ${err.message}`);
    }
    exportedAllPins[cfg.lessonKey] = {
      svgUrl: `/images/medieval_world_connected/maps/${cfg.filename}`,
      pins: exportedPins,
    };
  }

  fs.writeFileSync(PINS_OUT_PATH, JSON.stringify(exportedAllPins, null, 2), 'utf8');
  console.log(`✅ Exported pin coordinates -> ${path.relative(ROOT, PINS_OUT_PATH)}`);
  if (failures.length > 0) {
    throw new Error(`${failures.length} map(s) failed collision/clip checks`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
