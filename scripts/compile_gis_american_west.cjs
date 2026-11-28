/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Paper 2 Option P3 (1HI0/P3): The American West, c1835–c1895
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs + 3 1080x740 Lesson Stage Hook SVGs
 * using Natural Earth 10m & US Census 20m Conic Equal-Area projection with Dual-Naming,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate.
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const {
  ROOT,
  d3Geo,
  loadUsStates20m,
  loadCountries10m,
  loadLakes10m,
  loadRivers10m,
  cleanPath,
  verifyAndScreenshotSvg,
} = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public/images/american_west/atlas');
const RENDERS_DIR = path.join(ROOT, 'temp_backups/gis_renders_american_west');
fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const usStatesRaw = loadUsStates20m();
const countries10m = loadCountries10m();
const lakes10m = loadLakes10m();
const rivers10m = loadRivers10m();

const EXCLUDED_NON_CONTIGUOUS = new Set(['Alaska', 'Hawaii', 'Puerto Rico']);
const PLAINS_STATES = new Set([
  'Montana',
  'North Dakota',
  'South Dakota',
  'Wyoming',
  'Nebraska',
  'Kansas',
  'Oklahoma',
  'Texas',
  'Colorado',
  'New Mexico',
]);

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeWesternProjection(W, H, mapTop, footerH) {
  const mapBot = H - footerH;
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [-124.2, 48.2],
        [-89.5, 48.2],
        [-124.2, 28.8],
        [-89.5, 28.8],
      ],
    },
  };
  const proj = d3Geo
    .geoConicEqualArea()
    .parallels([33, 45])
    .rotate([104, 0])
    .fitExtent(
      [
        [24, mapTop + 14],
        [W - 24, mapBot - 14],
      ],
      focusBox,
    );
  proj.clipWidth = W;
  return proj;
}

function renderPolyLine(proj, coords, color, width = 2.8, dash = '') {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}

function renderGeoPolygon(proj, ringCoords, fill, stroke, width = 1.8, dash = '') {
  const closed =
    ringCoords[0][0] === ringCoords[ringCoords.length - 1][0] &&
    ringCoords[0][1] === ringCoords[ringCoords.length - 1][1]
      ? ringCoords
      : [...ringCoords, ringCoords[0]];
  const pathGen = d3Geo.geoPath(proj);
  const geom = h.rewindForD3({ type: 'Polygon', coordinates: [closed] });
  const d = cleanPath(pathGen(geom));
  if (!d) return '';
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}

function renderBaseGeography(proj, W, H, mapTop, mapBot) {
  const pathGen = d3Geo.geoPath(proj);
  const clipId = `clip_aw_${W}_${H}`;

  const neighborSvg = (countries10m.features || [])
    .filter((f) => {
      const n = f.properties?.NAME || f.properties?.name || '';
      return /Canada|Mexico/i.test(n);
    })
    .map((f) => {
      const d = cleanPath(pathGen(f));
      return d ? `<path d="${d}" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="0.9"/>` : '';
    })
    .join('');

  const statesSvg = (usStatesRaw.features || [])
    .filter((f) => !EXCLUDED_NON_CONTIGUOUS.has(f.properties?.NAME || f.properties?.name || ''))
    .map((f) => {
      const name = f.properties?.NAME || f.properties?.name || '';
      const fill = PLAINS_STATES.has(name) ? '#f5f0dc' : '#f8fafc';
      const d = cleanPath(pathGen(f));
      return d ? `<path d="${d}" fill="${fill}" stroke="#cbd5e1" stroke-width="0.85"/>` : '';
    })
    .join('');

  const riversSvg = (rivers10m.features || [])
    .map((f) => {
      const d = cleanPath(pathGen(f));
      return d ? `<path d="${d}" fill="none" stroke="#60a5fa" stroke-width="1.05" stroke-opacity="0.78"/>` : '';
    })
    .join('');

  const lakesSvg = (lakes10m.features || [])
    .map((f) => {
      const d = cleanPath(pathGen(f));
      return d ? `<path d="${d}" fill="#bfdbfe" stroke="#60a5fa" stroke-width="0.75"/>` : '';
    })
    .join('');

  const [gpX, gpY] = proj([-100.8, 40.2]);
  const [rmX, rmY] = proj([-109.8, 40.5]);
  const [snX, snY] = proj([-119.5, 37.3]);

  return `
    <defs>
      <clipPath id="${clipId}">
        <rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}"/>
      </clipPath>
    </defs>
    <rect x="0" y="${mapTop}" width="${W}" height="${mapBot - mapTop}" fill="#dbeafe"/>
    <g clip-path="url(#${clipId})">
      ${neighborSvg}
      ${statesSvg}
      ${riversSvg}
      ${lakesSvg}
      <text x="${gpX.toFixed(1)}" y="${gpY.toFixed(1)}" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="900" fill="#92400e" fill-opacity="0.22" letter-spacing="4">THE GREAT PLAINS</text>
      <text x="${rmX.toFixed(1)}" y="${rmY.toFixed(1)}" text-anchor="middle" transform="rotate(-60 ${rmX.toFixed(1)} ${rmY.toFixed(1)})" font-family="Inter, sans-serif" font-size="11" font-weight="800" fill="#475569" fill-opacity="0.26" letter-spacing="3">ROCKY MOUNTAINS</text>
      <text x="${snX.toFixed(1)}" y="${snY.toFixed(1)}" text-anchor="middle" transform="rotate(-55 ${snX.toFixed(1)} ${snY.toFixed(1)})" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#475569" fill-opacity="0.26" letter-spacing="2">SIERRA NEVADA</text>
    </g>
  `;
}

function renderIndigenousHomelandLabels(proj, items) {
  return items
    .map((it) => {
      const pt = proj([it.lon, it.lat]);
      if (!pt) return '';
      const [x, y] = pt;
      return `
        <g data-check-box="1">
          <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.5" font-weight="900" fill="#7c2d12" letter-spacing="0.8">${esc(it.native)}</text>
          <text x="${x.toFixed(1)}" y="${(y + 12.5).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.2" font-weight="700" font-style="italic" fill="#9a3412">${esc(it.english)}</text>
        </g>
      `;
    })
    .join('');
}

function renderCallouts(proj, pins) {
  let lines = '';
  let dots = '';
  let pills = '';

  for (const p of pins) {
    const pt = proj([p.lon, p.lat]);
    if (!pt) continue;
    const [px, py] = pt;
    const bx = px + (p.dx || 0);
    const by = py + (p.dy || 0);
    const titleLen = p.title.length * 6.35;
    const subLen = p.sub ? p.sub.length * 5.35 : 0;
    const w = Math.max(122, Math.ceil(Math.max(titleLen, subLen) + 20));
    const hgt = p.sub ? 35 : 22;
    const rx = Math.max(12, Math.min(proj.clipWidth ? proj.clipWidth - w - 12 : 9999, bx - w / 2));
    const cx = rx + w / 2;
    const ry = by - hgt / 2;

    lines += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${p.color}" stroke-width="1.6" stroke-dasharray="2.5 2"/>`;
    dots += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.2" fill="${p.color}" stroke="#ffffff" stroke-width="1.9"/>`;
    pills += `
      <g data-check-box="1">
        <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${hgt}" rx="5" fill="#ffffff" fill-opacity="0.97" stroke="${p.color}" stroke-width="1.6"/>
        <text x="${cx.toFixed(1)}" y="${(ry + 13.8).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="10.6" font-weight="800" fill="#0f172a">${esc(p.title)}</text>
        ${p.sub ? `<text x="${cx.toFixed(1)}" y="${(ry + 27.4).toFixed(1)}" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="9.2" font-weight="700" fill="#334155">${esc(p.sub)}</text>` : ''}
      </g>
    `;
  }
  return lines + dots + pills;
}

function renderHeaderAndFooter(W, H, badge, title, subtitle, footerLeft, legendItems) {
  const isCompact = W < 1200;
  const badgeW = Math.max(128, badge.length * (isCompact ? 7.2 : 7.8) + 18);
  const badgeColor = badge.includes('KT 1') ? '#0284c7' : badge.includes('KT 2') ? '#b45309' : '#991b1b';
  const legendFont = isCompact ? '9.1' : '10.6';
  const legendHtml = legendItems
    .map((it) => {
      const lx = isCompact ? Math.max(16, Math.round(it.x * (W / 1400))) : it.x;
      const sw =
        it.type === 'line'
          ? `<line x1="0" y1="-3.5" x2="${isCompact ? 15 : 20}" y2="-3.5" stroke="${it.color}" stroke-width="2.8" ${it.dash ? `stroke-dasharray="${it.dash}"` : ''}/>`
          : `<circle cx="${isCompact ? 6 : 8}" cy="-3.5" r="4.5" fill="${it.color}" stroke="#fff" stroke-width="1.4"/>`;
      return `<g transform="translate(${lx}, ${H - 14})">${sw}<text x="${isCompact ? 19 : 25}" y="0" font-family="Inter, Segoe UI, sans-serif" font-size="${legendFont}" font-weight="700" fill="#e2e8f0">${esc(it.label)}</text></g>`;
    })
    .join('');

  return `
    <rect x="0" y="0" width="${W}" height="62" fill="#0f172a"/>
    <rect x="18" y="14" width="${badgeW}" height="34" rx="5" fill="${badgeColor}"/>
    <text x="${18 + badgeW / 2}" y="35.5" text-anchor="middle" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '11.2' : '12.2'}" font-weight="900" fill="#ffffff">${esc(badge)}</text>
    <text x="${28 + badgeW}" y="29" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '14.2' : '16.5'}" font-weight="900" fill="#ffffff">${esc(title)}</text>
    <text x="${28 + badgeW}" y="47" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '9.9' : '11.3'}" font-weight="600" fill="#cbd5e1">${esc(subtitle)}</text>

    <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f172a"/>
    <text x="18" y="${H - 34}" font-family="Inter, Segoe UI, sans-serif" font-size="${isCompact ? '9.2' : '10'}" font-weight="800" fill="#94a3b8" letter-spacing="0.3">${esc(footerLeft)}</text>
    ${legendHtml}
  `;
}

const PERMANENT_FRONTIER_1834 = [[-94.6, 45.2], [-95.9, 41.3], [-94.6, 39.1], [-94.5, 36.5], [-94.4, 33.6], [-95.5, 30.2]];
const OREGON_TRAIL = [[-94.42, 39.09], [-99.08, 40.65], [-103.66, 41.8], [-104.56, 42.2], [-108.85, 42.37], [-112.45, 43.02], [-116.2, 43.6], [-118.1, 45.3], [-122.67, 45.5]];
const CALIFORNIA_TRAIL = [[-112.45, 43.02], [-115.8, 40.8], [-118.5, 40.0], [-120.33, 39.32], [-120.89, 38.8], [-122.42, 37.77]];
const MORMON_TRAIL = [[-91.38, 40.55], [-95.96, 41.33], [-99.1, 40.75], [-104.55, 42.25], [-108.85, 42.37], [-110.33, 41.33], [-111.89, 40.76]];
const TRANSCONTINENTAL_RR = [[-121.49, 38.58], [-120.33, 39.32], [-116.0, 40.7], [-112.55, 41.62], [-109.2, 41.5], [-104.82, 41.14], [-100.76, 41.14], [-95.93, 41.26]];
const KANSAS_PACIFIC_RR = [[-94.58, 39.1], [-97.21, 38.92], [-100.0, 38.8], [-104.99, 39.74]];
const ATCHISON_TOPEKA_SANTA_FE_RR = [[-94.6, 39.0], [-97.33, 37.69], [-100.02, 37.75], [-104.5, 37.9]];
const NORTHERN_PACIFIC_RR = [[-93.1, 44.95], [-100.78, 46.81], [-105.8, 46.4], [-108.5, 45.78], [-112.03, 46.6], [-117.4, 47.65], [-122.44, 47.25]];
const GOODNIGHT_LOVING_TRAIL = [[-97.8, 32.8], [-100.5, 31.4], [-104.2, 32.4], [-104.24, 34.47], [-104.6, 37.2], [-104.99, 39.74], [-104.82, 41.14]];
const CHISHOLM_TRAIL = [[-97.9, 28.9], [-97.7, 30.3], [-97.3, 32.75], [-97.9, 35.5], [-97.33, 37.69], [-97.21, 38.92]];
const WESTERN_CATTLE_TRAIL = [[-98.5, 29.5], [-99.7, 32.4], [-99.9, 34.5], [-99.9, 36.5], [-100.02, 37.75], [-101.7, 41.1]];
const BOZEMAN_TRAIL = [[-104.56, 42.2], [-105.5, 43.3], [-106.79, 44.55], [-107.8, 45.3], [-110.5, 45.6], [-111.94, 45.29]];
const GREAT_SIOUX_RES_1868 = [[-104.05, 45.94], [-100.3, 45.94], [-100.4, 44.4], [-99.4, 43.5], [-98.5, 43.0], [-104.05, 43.0]];
const BLACK_HILLS_SEIZED_1877 = [[-104.05, 44.8], [-103.05, 44.8], [-103.05, 43.0], [-104.05, 43.0]];
const INDIAN_TERRITORY_BOX = [[-100.0, 37.0], [-94.43, 37.0], [-94.48, 33.65], [-100.0, 34.55]];
const EXODUSTER_ROUTE = [[-90.88, 32.35], [-90.05, 35.15], [-90.2, 38.63], [-94.58, 39.1], [-99.62, 39.39]];

function buildEra1Svg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const proj = makeWesternProjection(W, H, mapTop, 52);

  const homelands = [
    { lon: -100.8, lat: 47.4, native: 'OCETI SAKOWIN', english: '(Lakota & Dakota Homelands)' },
    { lon: -109.2, lat: 47.1, native: 'APSÁALOOKE', english: '(Crow Nation)' },
    { lon: -102.0, lat: 38.2, native: 'TSITSISTAS & HINONO’EINO', english: '(Cheyenne & Arapaho)' },
    { lon: -100.5, lat: 32.0, native: 'NɄMɄNɄɄ', english: '(Comanche Southern Plains)' },
  ];

  const pins = [
    { lon: -103.85, lat: 43.95, dx: 76, dy: -42, color: '#7c2d12', title: 'Pahá Sápa / Black Hills', sub: 'Sacred Lakota Centre ("Heart of Everything")' },
    { lon: -94.42, lat: 39.09, dx: 74, dy: 28, color: '#1d4ed8', title: 'Independence, Missouri', sub: 'Jumping-Off Point • 1834 Frontier Line' },
    { lon: -91.38, lat: 40.55, dx: 62, dy: -36, color: '#7e22ce', title: 'Nauvoo → Winter Quarters', sub: 'Mormon Exodus Begins (1846)' },
    { lon: -104.56, lat: 42.2, dx: 48, dy: 48, color: '#b45309', title: 'Fort Laramie (1851 Treaty)', sub: 'Safe Passage vs $50,000 Annuities' },
    { lon: -108.85, lat: 42.37, dx: -78, dy: -34, color: '#0284c7', title: 'South Pass (Rockies)', sub: 'Crucial Wagon Gap Across Continental Divide' },
    { lon: -111.89, lat: 40.76, dx: -4, dy: 58, color: '#7e22ce', title: 'Great Salt Lake Valley (1847)', sub: 'Brigham Young • Communal Irrigation' },
    { lon: -120.33, lat: 39.32, dx: -42, dy: -62, color: '#dc2626', title: 'Donner Pass (Sierra Nevada)', sub: 'Donner Party Trapped Nov 1846–Feb 1847' },
    { lon: -120.89, lat: 38.8, dx: -72, dy: -8, color: '#ca8a04', title: 'Sutter’s Mill & California', sub: '1848 Gold Discovery → 1849 Forty-Niners' },
    { lon: -122.42, lat: 37.77, dx: -52, dy: 56, color: '#be123c', title: 'San Francisco (1851 & 1856)', sub: 'Boomtown Crime & Vigilance Committees' },
    { lon: -122.67, lat: 45.5, dx: -36, dy: -36, color: '#0284c7', title: 'Willamette Valley, Oregon', sub: 'Oregon Trail Terminus (from 1836)' },
    { lon: -97.2, lat: 35.3, dx: 28, dy: 44, color: '#991b1b', title: 'Indian Territory & 1851 Act', sub: 'Indian Appropriations Act Reservations' },
  ];

  const overlays = `
    ${renderGeoPolygon(proj, INDIAN_TERRITORY_BOX, 'rgba(220,38,38,0.13)', '#991b1b', 1.6, '5 3')}
    ${renderPolyLine(proj, PERMANENT_FRONTIER_1834, '#991b1b', 3.4, '8 5')}
    ${renderPolyLine(proj, OREGON_TRAIL, '#0284c7', 3.2)}
    ${renderPolyLine(proj, CALIFORNIA_TRAIL, '#d97706', 2.8, '6 4')}
    ${renderPolyLine(proj, MORMON_TRAIL, '#7e22ce', 2.6, '3 4')}
    ${renderIndigenousHomelandLabels(proj, homelands)}
    ${renderCallouts(proj, pins)}
  `;

  const legend = [
    { x: 18, type: 'line', color: '#991b1b', dash: '6 4', label: '1834 Permanent Indian Frontier' },
    { x: 255, type: 'line', color: '#0284c7', label: 'Oregon Trail (from 1836)' },
    { x: 455, type: 'line', color: '#d97706', dash: '5 3', label: 'California Gold Trail (1849)' },
    { x: 675, type: 'line', color: '#7e22ce', dash: '3 3', label: 'Mormon Trail (1846–47)' },
    { x: 875, type: 'pin', color: '#7c2d12', label: 'Indigenous Homelands & Dual Toponyms' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseGeography(proj, W, H, mapTop, mapBot)}
    ${overlays}
    ${renderHeaderAndFooter(W, H, 'ERA 1 • KT 1 (c1835–1862)', 'Indigenous Plains Homelands, Early Trails & The 1851 Fort Laramie Treaty', 'Respectful Dual-Naming: Sovereign Plains Nations Alongside the 1834 Frontier Line, Oregon/Mormon/California Trails & Gold Rush', 'THE HISTORY REVISION HUB • NATURAL EARTH 10m & US CENSUS 20m CONIC EQUAL-AREA PROJECTION (EDEXCEL 1HI0/P3)', legend)}
  </svg>`;
}

function buildEra2Svg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const proj = makeWesternProjection(W, H, mapTop, 52);

  const pins = [
    { lon: -94.96, lat: 44.55, dx: 96, dy: -48, color: '#dc2626', title: 'Little Crow’s War (1862)', sub: 'Dakota Starvation & Broken Annuities (MN)' },
    { lon: -102.5, lat: 38.55, dx: -102, dy: 24, color: '#dc2626', title: 'Big Sandy Creek / Sand Creek', sub: 'Chivington Massacre of Black Kettle’s Camp (1864)' },
    { lon: -106.79, lat: 44.55, dx: -116, dy: -48, color: '#dc2626', title: 'Bozeman Trail & Red Cloud’s War', sub: 'Fetterman Trap (1866) → Forts Abandoned (1868)' },
    { lon: -101.8, lat: 44.3, dx: 2, dy: -16, color: '#7c2d12', title: 'Great Sioux Reservation (1868)', sub: '2nd Fort Laramie Treaty • Exclusive Lakota Use' },
    { lon: -112.55, lat: 41.62, dx: -72, dy: -42, color: '#0f172a', title: 'Promontory Summit (10 May 1869)', sub: 'Union Pacific & Central Pacific Meet' },
    { lon: -95.93, lat: 41.26, dx: 92, dy: -22, color: '#1d4ed8', title: 'Omaha & Nebraska Homesteads', sub: 'Homestead Act (1862) & Timber Culture (1873)' },
    { lon: -97.21, lat: 38.92, dx: 98, dy: 18, color: '#b45309', title: 'Abilene, Kansas (1867)', sub: 'Joseph McCoy’s Railhead • Marshal Hickok' },
    { lon: -100.02, lat: 37.75, dx: 92, dy: 56, color: '#b45309', title: 'Dodge City, Kansas', sub: 'Western Cattle Trail & Cow-Town Gun Laws' },
    { lon: -104.99, lat: 39.74, dx: -102, dy: -22, color: '#059669', title: 'Denver & Colorado Open Range', sub: 'John Iliff’s Plains Ranching Empire' },
    { lon: -104.24, lat: 34.47, dx: -82, dy: 38, color: '#059669', title: 'Goodnight–Loving Trail (1866)', sub: 'Fort Sumner Army & Reservation Beef Market' },
    { lon: -98.49, lat: 29.42, dx: 64, dy: -24, color: '#059669', title: 'Texas Longhorn Range', sub: '5m Unbranded Cattle ($4 South vs $40 North)' },
  ];

  const overlays = `
    ${renderGeoPolygon(proj, GREAT_SIOUX_RES_1868, 'rgba(124,45,18,0.18)', '#7c2d12', 2.0)}
    ${renderPolyLine(proj, TRANSCONTINENTAL_RR, '#0f172a', 3.6)}
    ${renderPolyLine(proj, KANSAS_PACIFIC_RR, '#334155', 2.8, '6 3')}
    ${renderPolyLine(proj, ATCHISON_TOPEKA_SANTA_FE_RR, '#334155', 2.5, '6 3')}
    ${renderPolyLine(proj, GOODNIGHT_LOVING_TRAIL, '#059669', 3.0)}
    ${renderPolyLine(proj, CHISHOLM_TRAIL, '#b45309', 3.0)}
    ${renderPolyLine(proj, WESTERN_CATTLE_TRAIL, '#d97706', 2.6, '5 3')}
    ${renderPolyLine(proj, BOZEMAN_TRAIL, '#dc2626', 2.8, '4 3')}
    ${renderCallouts(proj, pins)}
  `;

  const legend = [
    { x: 18, type: 'line', color: '#0f172a', label: '1st Transcontinental & Kansas Pacific Railroads' },
    { x: 350, type: 'line', color: '#b45309', label: 'Chisholm & Western Cattle Trails' },
    { x: 595, type: 'line', color: '#059669', label: 'Goodnight–Loving Trail (1866)' },
    { x: 825, type: 'line', color: '#dc2626', dash: '4 3', label: 'Bozeman Trail & 1862–68 Plains Wars' },
    { x: 1105, type: 'pin', color: '#7c2d12', label: '1868 Great Sioux Reservation' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseGeography(proj, W, H, mapTop, mapBot)}
    ${overlays}
    ${renderHeaderAndFooter(W, H, 'ERA 2 • KT 2 (1862–1876)', 'Development of the Plains: Railroads, Homesteaders, Cattle Trails & Plains Wars', 'How the 1862 Homestead & Pacific Railroad Acts Simultaneously Drove Ranching, Cow Towns & Indigenous Dispossession', 'THE HISTORY REVISION HUB • NATURAL EARTH 10m & US CENSUS 20m CONIC EQUAL-AREA PROJECTION (EDEXCEL 1HI0/P3)', legend)}
  </svg>`;
}

function buildEra3Svg(W = 1400, H = 840) {
  const mapTop = 62;
  const mapBot = H - 52;
  const proj = makeWesternProjection(W, H, mapTop, 52);

  const pins = [
    { lon: -107.43, lat: 45.56, dx: -136, dy: -14, color: '#dc2626', title: 'Greasy Grass / Little Bighorn', sub: '25 June 1876 • Sitting Bull & Crazy Horse Defeat Custer' },
    { lon: -103.85, lat: 43.95, dx: 112, dy: -34, color: '#7c2d12', title: 'Pahá Sápa / Black Hills Seized', sub: 'Taken 1877 • Sioux Reservation Split into 6 (1889)' },
    { lon: -100.68, lat: 46.08, dx: 118, dy: -48, color: '#991b1b', title: 'Standing Rock Agency', sub: 'Sitting Bull Killed During Arrest (15 Dec 1890)' },
    { lon: -102.36, lat: 43.14, dx: 122, dy: 12, color: '#dc2626', title: 'Čhaŋkpé Ópi / Wounded Knee', sub: '29 Dec 1890 Massacre of Spotted Elk’s Band' },
    { lon: -106.7, lat: 44.35, dx: -122, dy: 42, color: '#b45309', title: 'Johnson County War (WY, 1892)', sub: 'WSGA Cattle Barons & Invaders vs Small Ranchers' },
    { lon: -99.62, lat: 39.39, dx: 108, dy: 18, color: '#7e22ce', title: 'Nicodemus & Kansas (1879)', sub: 'Pap Singleton & 40,000+ Black Exodusters' },
    { lon: -97.52, lat: 36.4, dx: 92, dy: 44, color: '#0284c7', title: 'Indian Territory / Oklahoma Rush', sub: '1887 Dawes Act Surplus → 1889 & 1893 Land Runs' },
    { lon: -105.38, lat: 33.49, dx: 82, dy: 46, color: '#4338ca', title: 'Lincoln County, NM (1878–81)', sub: 'Billy the Kid & Sheriff Pat Garrett' },
    { lon: -110.07, lat: 31.71, dx: -112, dy: -28, color: '#4338ca', title: 'Tombstone & OK Corral (1881)', sub: 'Virgil, Wyatt & Morgan Earp vs Clantons/McLaurys' },
    { lon: -105.0, lat: 47.4, dx: -42, dy: -46, color: '#0f172a', title: 'Northern Herd Exterminated (1883)', sub: 'Northern Pacific RR + Great Die-Up (1886–87)' },
  ];

  const overlays = `
    ${renderGeoPolygon(proj, GREAT_SIOUX_RES_1868, 'rgba(124,45,18,0.12)', '#7c2d12', 1.5, '4 3')}
    ${renderGeoPolygon(proj, BLACK_HILLS_SEIZED_1877, 'rgba(220,38,38,0.28)', '#dc2626', 1.8)}
    ${renderGeoPolygon(proj, INDIAN_TERRITORY_BOX, 'rgba(2,132,199,0.14)', '#0284c7', 1.6, '5 3')}
    ${renderPolyLine(proj, NORTHERN_PACIFIC_RR, '#0f172a', 3.0)}
    ${renderPolyLine(proj, TRANSCONTINENTAL_RR, '#475569', 2.4, '5 3')}
    ${renderPolyLine(proj, EXODUSTER_ROUTE, '#7e22ce', 3.2, '6 3')}
    ${renderCallouts(proj, pins)}
  `;

  const legend = [
    { x: 18, type: 'pin', color: '#dc2626', label: 'Greasy Grass (1876) & Čhaŋkpé Ópi / Wounded Knee (1890)' },
    { x: 405, type: 'line', color: '#7e22ce', dash: '6 3', label: 'Black Exoduster Migration (1879)' },
    { x: 650, type: 'pin', color: '#0284c7', label: 'Dawes Act (1887) & Oklahoma Land Rush (1893)' },
    { x: 970, type: 'pin', color: '#4338ca', label: 'OK Corral (1881) & Johnson County (1892)' },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${renderBaseGeography(proj, W, H, mapTop, mapBot)}
    ${overlays}
    ${renderHeaderAndFooter(W, H, 'ERA 3 • KT 3 (1876–1895)', 'Later Developments: Little Bighorn to Wounded Knee, Exodusters & Frontier Closure', 'Buffalo Extermination, the 1886–87 Big Die-Up, Range Wars, the 1887 Dawes Act & 1890 Closure of the Census Frontier', 'THE HISTORY REVISION HUB • NATURAL EARTH 10m & US CENSUS 20m CONIC EQUAL-AREA PROJECTION (EDEXCEL 1HI0/P3)', legend)}
  </svg>`;
}

async function main() {
  const jobs = [
    { name: 'aw_atlas_era_1_early_settlement_1835_62.svg', svg: buildEra1Svg(1400, 840), w: 1400 },
    { name: 'aw_atlas_era_2_development_plains_1862_76.svg', svg: buildEra2Svg(1400, 840), w: 1400 },
    { name: 'aw_atlas_era_3_conflicts_conquest_1876_95.svg', svg: buildEra3Svg(1400, 840), w: 1400 },
    { name: 'aw_hook_kt1_trails_1835_62.svg', svg: buildEra1Svg(1080, 740), w: 1080 },
    { name: 'aw_hook_kt2_railroads_cattle_1862_76.svg', svg: buildEra2Svg(1080, 740), w: 1080 },
    { name: 'aw_hook_kt3_conquest_1876_95.svg', svg: buildEra3Svg(1080, 740), w: 1080 },
  ];

  for (const j of jobs) {
    const svgPath = path.join(OUT_ATLAS_DIR, j.name);
    const pngPath = path.join(RENDERS_DIR, j.name.replace(/\.svg$/, '.png'));
    fs.writeFileSync(svgPath, j.svg, 'utf8');
    await verifyAndScreenshotSvg(svgPath, pngPath, j.w);
    console.log(`✅ VERIFIED 0-OVERLAP / 0-CLIP: ${j.name}`);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
