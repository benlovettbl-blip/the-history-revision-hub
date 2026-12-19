/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Cambridge IGCSE History (0470/0977) Depth Study D: The United States, 1919–41
 * Outputs (XML-strict — ALL '&' escaped as '&amp;'):
 *  - public/images/cie_usa/atlas/cie_usa_era_1_boom_1919_1929.svg
 *  - public/images/cie_usa/atlas/cie_usa_era_2_crash_depression_1929_1933.svg
 *  - public/images/cie_usa/atlas/cie_usa_era_3_new_deal_1933_1941.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath } = h;
const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_usa', 'atlas');
fs.mkdirSync(OUT_DIR, { recursive: true });

const landTopo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'land-50m.json'), 'utf8'));
const countriesTopo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'countries-50m.json'), 'utf8'));
const land = rewindForD3(topojson.feature(landTopo, landTopo.objects.land));
const countries = topojson.feature(countriesTopo, countriesTopo.objects.countries);

const W = 1400;
const H = 840;
const MAP_TOP = 64;
const FOOTER_H = 68;
const MAP_BOT = H - FOOTER_H;
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const proj = d3Geo
  .geoConicConformal()
  .parallels([29.5, 45.5])
  .rotate([96, 0])
  .fitExtent([[32, MAP_TOP + 18], [W - 32, MAP_BOT - 18]], {
    type: 'Feature',
    geometry: { type: 'MultiPoint', coordinates: [[-126, 49.5], [-66.5, 49.5], [-126, 24], [-66.5, 24]] },
  })
  .clipExtent([[-10, MAP_TOP - 10], [W + 10, MAP_BOT + 10]]);

function buildSvg({ clipId, eyebrow, title, pillText, footerText, footerSub, pins, callouts, legendItems, seaLabels, regionLabels, arrows = [], accent = '#1e3a8a' }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPath = cleanPath(pathGen(land));
  const bordersPath = cleanPath(pathGen(countries));

  const pinsHtml = pins.map((p, i) => {
    const pt = proj([p.lon, p.lat]);
    if (!pt) return '';
    const [x, y] = pt;
    return `<g>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10.5" fill="${p.color || accent}" stroke="#ffffff" stroke-width="2"/>
      <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="pin-num">${i + 1}</text>
      <text x="${(x + (p.dx ?? 13)).toFixed(1)}" y="${(y + (p.dy ?? 4)).toFixed(1)}" text-anchor="${p.anchor || 'start'}" class="city-lbl">${esc(p.label)}</text>
    </g>`;
  }).join('\n');

  const calloutsHtml = callouts.map((c) => `<g>
    <rect x="${c.x}" y="${c.y}" width="${c.w}" height="48" rx="6" fill="#ffffff" stroke="${c.color}" stroke-width="2"/>
    <rect x="${c.x}" y="${c.y}" width="6" height="48" rx="3" fill="${c.color}"/>
    <text x="${c.x + 14}" y="${c.y + 19}" class="callout-title" fill="${c.color}">${esc(c.title)}</text>
    <text x="${c.x + 14}" y="${c.y + 36}" class="callout-sub">${esc(c.sub)}</text>
  </g>`).join('\n');

  const arrowsHtml = arrows.map((a) => {
    const d = cleanPath(pathGen({ type: 'LineString', coordinates: a.coords }));
    return d ? `<path d="${d}" fill="none" stroke="${a.color}" stroke-width="2.6" stroke-dasharray="${a.dash || '7,5'}" stroke-linecap="round"/>` : '';
  }).join('\n');

  const seasHtml = seaLabels.map((s) => {
    const pt = proj([s.lon, s.lat]);
    return pt ? `<text x="${pt[0].toFixed(1)}" y="${pt[1].toFixed(1)}" text-anchor="middle" class="sea-lbl">${esc(s.label)}</text>` : '';
  }).join('\n');

  const regionsHtml = regionLabels.map((r) => {
    const pt = proj([r.lon, r.lat]);
    return pt ? `<text x="${pt[0].toFixed(1)}" y="${pt[1].toFixed(1)}" text-anchor="middle" class="pol-lbl">${esc(r.label)}</text>` : '';
  }).join('\n');

  const legRows = legendItems.map((it, idx) => {
    const ly = 122 + idx * 22;
    return `<circle cx="50" cy="${ly}" r="5.5" fill="${it.color}" stroke="#ffffff" stroke-width="1.2"/>
      <text x="66" y="${ly + 4}" class="leg-item">${esc(it.label)}</text>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <clipPath id="${clipId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <style>
      .eyebrow { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; fill: #93c5fd; }
      .hdr-title { font-family: Georgia, serif; font-size: 22px; font-weight: 700; fill: #ffffff; }
      .pill-txt { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; font-weight: 800; fill: #0f172a; }
      .sea-lbl { font-family: Georgia, serif; font-style: italic; font-size: 15px; fill: #475569; letter-spacing: 1.4px; }
      .pol-lbl { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; font-weight: 800; fill: #334155; letter-spacing: 1.2px; }
      .pin-num { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 10.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .city-lbl { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; font-weight: 800; fill: #0f172a; paint-order: stroke; stroke: #ffffff; stroke-width: 3.5px; stroke-linejoin: round; }
      .callout-title { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11.5px; font-weight: 900; }
      .callout-sub { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 10.5px; font-weight: 600; fill: #334155; }
      .leg-hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 10.5px; font-weight: 900; letter-spacing: 1px; fill: #0f172a; }
      .leg-item { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; font-weight: 600; fill: #1e293b; }
      .ftr-main { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; font-weight: 800; fill: #f8fafc; }
      .ftr-sub { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 10.5px; font-weight: 500; fill: #cbd5e1; }
    </style>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#dbeafe"/>
  <g clip-path="url(#${clipId})">
    <path d="${landPath}" fill="#f5f0e1" stroke="#94a3b8" stroke-width="1"/>
    <path d="${bordersPath}" fill="none" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/>
    ${seasHtml}
    ${regionsHtml}
    ${arrowsHtml}
    ${pinsHtml}
    ${calloutsHtml}
    <g>
      <rect x="30" y="84" width="268" height="${46 + legendItems.length * 22}" rx="8" fill="#ffffff" fill-opacity="0.96" stroke="#cbd5e1" stroke-width="1.4"/>
      <text x="44" y="104" class="leg-hdr">MAP KEY</text>
      ${legRows}
    </g>
  </g>
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <text x="26" y="23" class="eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 290}" y="17" width="264" height="30" rx="15" fill="#fde68a"/>
  <text x="${W - 158}" y="36" text-anchor="middle" class="pill-txt">${esc(pillText)}</text>
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <text x="26" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerText)}</text>
  <text x="26" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
  <text x="${W - 26}" y="${MAP_BOT + 49}" text-anchor="end" class="ftr-sub">HistoryStep GIS • Natural Earth 1:50m (Public Domain)</text>
</svg>
`;
}

const maps = [
  {
    file: 'cie_usa_era_1_boom_1919_1929.svg',
    clipId: 'cie_usa_1',
    eyebrow: 'CAMBRIDGE IGCSE 0470/0977 • DEPTH STUDY D • ERA ATLAS 1',
    title: 'The Roaring Twenties: Boom, Migration & Division (1919–1929)',
    pillText: 'FOCUS 1 & 2 • 1919–1929',
    footerText: 'Mass production lifted northern cities while Jim Crow violence, Prohibition, and farm debt divided America.',
    footerSub: 'Detailing Detroit car plants, Hollywood, Chicago crime, Great Migration north, and rural Tennessee.',
    accent: '#0369a1',
    pins: [
      { lon: -83.05, lat: 42.33, label: 'Detroit (Ford Model T)', color: '#0369a1', dx: 14, dy: -4 },
      { lon: -87.63, lat: 41.88, label: 'Chicago (Al Capone)', color: '#b91c1c', dx: -14, dy: 4, anchor: 'end' },
      { lon: -74.0, lat: 40.71, label: 'New York (Wall St & Harlem)', color: '#0369a1', dx: 14, dy: 4 },
      { lon: -118.24, lat: 34.05, label: 'Hollywood (Cinema)', color: '#b45309', dx: -14, dy: 4, anchor: 'end' },
      { lon: -85.01, lat: 35.49, label: 'Dayton, TN (Monkey Trial)', color: '#7c3aed', dx: 14, dy: 6 },
      { lon: -90.18, lat: 32.3, label: 'Mississippi (Jim Crow South)', color: '#991b1b', dx: 14, dy: 6 },
    ],
    arrows: [
      { coords: [[-90.2, 32.3], [-87.6, 41.8]], color: '#15803d', dash: '6,4' },
      { coords: [[-84.4, 33.7], [-74.0, 40.7]], color: '#15803d', dash: '6,4' },
    ],
    seaLabels: [{ lon: -130, lat: 36, label: 'PACIFIC OCEAN' }, { lon: -69, lat: 32, label: 'ATLANTIC OCEAN' }, { lon: -90, lat: 25.5, label: 'Gulf of Mexico' }],
    regionLabels: [{ lon: -101, lat: 52, label: 'CANADA' }, { lon: -104, lat: 24, label: 'MEXICO' }, { lon: -102, lat: 41, label: 'FARM BELT' }],
    callouts: [
      { x: 1030, y: 92, w: 340, color: '#0369a1', title: 'INDUSTRIAL BOOM BELT', sub: 'Cars, steel, glass, oil & advertising' },
      { x: 1030, y: 150, w: 340, color: '#15803d', title: 'GREAT MIGRATION', sub: 'Black families moving north for work & safety' },
    ],
    legendItems: [
      { color: '#0369a1', label: 'Boom & Mass-Culture Hubs' },
      { color: '#b91c1c', label: 'Organised Crime & Segregation' },
      { color: '#15803d', label: 'Great Migration Routes' },
      { color: '#7c3aed', label: 'Culture War Flashpoints' },
    ],
  },
  {
    file: 'cie_usa_era_2_crash_depression_1929_1933.svg',
    clipId: 'cie_usa_2',
    eyebrow: 'CAMBRIDGE IGCSE 0470/0977 • DEPTH STUDY D • ERA ATLAS 2',
    title: 'Wall Street Crash, Dust Bowl & Depression (1929–1933)',
    pillText: 'FOCUS 3 • 1929–1933',
    footerText: 'Speculation collapsed on Black Tuesday (29 October 1929), spreading unemployment, Hoovervilles, and Dust Bowl ruin.',
    footerSub: 'Showing Wall Street crash epicentre, Oklahoma Dust Bowl, Okie migration west, Hoover Dam, and 1932 Bonus Army.',
    accent: '#991b1b',
    pins: [
      { lon: -74.0, lat: 40.71, label: 'Wall Street, NY (Oct 1929)', color: '#991b1b', dx: 14, dy: -2 },
      { lon: -77.04, lat: 38.9, label: 'Washington D.C. (Bonus Army)', color: '#991b1b', dx: 14, dy: 10 },
      { lon: -97.52, lat: 35.47, label: 'Oklahoma (Dust Bowl)', color: '#b45309', dx: 14, dy: 4 },
      { lon: -114.74, lat: 36.02, label: 'Hoover Dam (1931–36)', color: '#0369a1', dx: 14, dy: -6 },
      { lon: -119.78, lat: 36.74, label: 'California (Okie Migration)', color: '#15803d', dx: -14, dy: -6, anchor: 'end' },
      { lon: -87.63, lat: 41.88, label: 'Chicago (Bank Failures)', color: '#7f1d1d', dx: -14, dy: -4, anchor: 'end' },
    ],
    arrows: [
      { coords: [[-98.5, 36.0], [-108.0, 35.5], [-119.5, 36.7]], color: '#b45309', dash: '8,5' },
    ],
    seaLabels: [{ lon: -130, lat: 36, label: 'PACIFIC OCEAN' }, { lon: -69, lat: 32, label: 'ATLANTIC OCEAN' }, { lon: -90, lat: 25.5, label: 'Gulf of Mexico' }],
    regionLabels: [{ lon: -101, lat: 52, label: 'CANADA' }, { lon: -104, lat: 24, label: 'MEXICO' }, { lon: -101, lat: 39.5, label: 'GREAT PLAINS' }],
    callouts: [
      { x: 1030, y: 92, w: 340, color: '#991b1b', title: '12 MILLION UNEMPLOYED', sub: 'Peak 1933 crisis after 1929 stock collapse' },
      { x: 1030, y: 150, w: 340, color: '#b45309', title: 'DUST BOWL EXODUS', sub: 'Drought drove Okies west to California' },
    ],
    legendItems: [
      { color: '#991b1b', label: 'Crash & Bonus Army Crisis' },
      { color: '#b45309', label: 'Dust Bowl & Route 66 Exodus' },
      { color: '#0369a1', label: 'Hoover Federal Dam Site' },
      { color: '#15803d', label: 'Okie Resettlement Destination' },
    ],
  },
  {
    file: 'cie_usa_era_3_new_deal_1933_1941.svg',
    clipId: 'cie_usa_3',
    eyebrow: 'CAMBRIDGE IGCSE 0470/0977 • DEPTH STUDY D • ERA ATLAS 3',
    title: 'FDR’s New Deal, Alphabet Agencies & War Recovery (1933–1941)',
    pillText: 'FOCUS 4 • 1933–1941',
    footerText: 'Alphabet Agencies brought relief, dams, and union rights—yet Second World War production ended mass unemployment.',
    footerSub: 'Highlighting Washington D.C. legislation, TVA power dams, Louisiana opposition, and California/Detroit war plants.',
    accent: '#0f766e',
    pins: [
      { lon: -77.04, lat: 38.9, label: 'Washington D.C. (FDR & Court)', color: '#0f766e', dx: 14, dy: -2 },
      { lon: -83.92, lat: 35.96, label: 'Tennessee Valley (TVA)', color: '#0369a1', dx: 14, dy: 4 },
      { lon: -91.19, lat: 30.45, label: 'Louisiana (Huey Long)', color: '#b45309', dx: 14, dy: 8 },
      { lon: -83.05, lat: 42.33, label: 'Detroit (Coughlin & Arsenal)', color: '#7c3aed', dx: 14, dy: -6 },
      { lon: -118.24, lat: 34.05, label: 'Los Angeles (War Aircraft)', color: '#15803d', dx: -14, dy: 6, anchor: 'end' },
      { lon: -74.0, lat: 40.71, label: 'New York (WPA Bridges)', color: '#0f766e', dx: 14, dy: -8 },
    ],
    seaLabels: [{ lon: -130, lat: 36, label: 'PACIFIC OCEAN' }, { lon: -69, lat: 32, label: 'ATLANTIC OCEAN' }, { lon: -90, lat: 25.5, label: 'Gulf of Mexico' }],
    regionLabels: [{ lon: -101, lat: 52, label: 'CANADA' }, { lon: -104, lat: 24, label: 'MEXICO' }, { lon: -108, lat: 43, label: 'CCC PARKS & FORESTS' }],
    callouts: [
      { x: 1030, y: 92, w: 340, color: '#0f766e', title: 'ALPHABET AGENCIES', sub: 'CCC, AAA, TVA, WPA & Social Security' },
      { x: 1030, y: 150, w: 340, color: '#15803d', title: '1940–41 WAR RECOVERY', sub: 'Lend-Lease orders ended the Depression' },
    ],
    legendItems: [
      { color: '#0f766e', label: 'New Deal & WPA Centres' },
      { color: '#0369a1', label: 'TVA Dams & Electricity' },
      { color: '#b45309', label: 'Huey Long / Coughlin Critics' },
      { color: '#15803d', label: 'Arsenal of Democracy Plants' },
    ],
  },
];

for (const m of maps) {
  const out = path.join(OUT_DIR, m.file);
  const svg = buildSvg(m);
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#)/.test(svg)) throw new Error(`Unescaped & in ${m.file}`);
  fs.writeFileSync(out, svg, 'utf8');
  console.log(`✅ Compiled ${m.file} (${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB)`);
}
