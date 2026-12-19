/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Cambridge IGCSE History (0470/0977) Depth Study A: The First World War, 1914–18
 * Outputs (XML-strict — ALL '&' escaped as '&amp;'):
 *  - public/images/cie_ww1/atlas/cie_ww1_era_1_western_front_1914_1916.svg
 *  - public/images/cie_ww1/atlas/cie_ww1_era_2_global_fronts_sea_1914_1917.svg
 *  - public/images/cie_ww1/atlas/cie_ww1_era_3_collapse_armistice_1917_1918.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath } = h;
const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_ww1', 'atlas');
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

function makeProj(lonMin, latMin, lonMax, latMax, centerLon, parallels) {
  return d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .fitExtent([[32, MAP_TOP + 18], [W - 32, MAP_BOT - 18]], {
      type: 'Feature',
      geometry: { type: 'MultiPoint', coordinates: [[lonMin, latMax], [lonMax, latMax], [lonMin, latMin], [lonMax, latMin]] },
    })
    .clipExtent([[-10, MAP_TOP - 10], [W + 10, MAP_BOT + 10]]);
}

function buildSvg({ clipId, eyebrow, title, pillText, footerText, footerSub, proj, pins, callouts, legendItems, seaLabels, regionLabels, arrows = [], accent = '#7c2d12' }) {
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
    return d ? `<path d="${d}" fill="none" stroke="${a.color}" stroke-width="3" stroke-dasharray="${a.dash || '7,5'}" stroke-linecap="round"/>` : '';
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
      .eyebrow { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; font-weight: 800; letter-spacing: 1.6px; fill: #fcd34d; }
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
      <rect x="30" y="84" width="276" height="${46 + legendItems.length * 22}" rx="8" fill="#ffffff" fill-opacity="0.96" stroke="#cbd5e1" stroke-width="1.4"/>
      <text x="44" y="104" class="leg-hdr">MAP KEY</text>
      ${legRows}
    </g>
  </g>
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#1c1917"/>
  <text x="26" y="23" class="eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 290}" y="17" width="264" height="30" rx="15" fill="#fde68a"/>
  <text x="${W - 158}" y="36" text-anchor="middle" class="pill-txt">${esc(pillText)}</text>
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#1c1917"/>
  <text x="26" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerText)}</text>
  <text x="26" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
  <text x="${W - 26}" y="${MAP_BOT + 49}" text-anchor="end" class="ftr-sub">HistoryStep GIS • Natural Earth 1:50m (Public Domain)</text>
</svg>
`;
}

const maps = [
  {
    file: 'cie_ww1_era_1_western_front_1914_1916.svg',
    clipId: 'cie_ww1_1',
    eyebrow: 'CAMBRIDGE IGCSE 0470/0977 • DEPTH STUDY A • ERA ATLAS 1',
    title: 'The Western Front: Schlieffen Plan, Trenches & Attrition (1914–1917)',
    pillText: 'FOCUS 1 • 1914–1917',
    footerText: 'After the Marne halted Germany’s sweep, opposing trenches locked Belgium and France from sea to Alps.',
    footerSub: 'Marking Ypres/Passchendaele, Somme, Verdun, Marne, Mons, and Compiègne.',
    proj: makeProj(-2.0, 46.5, 10.5, 52.8, 4.2, [48, 52]),
    pins: [
      { lon: 2.88, lat: 50.85, label: 'Ypres / Passchendaele', color: '#991b1b', dx: 14, dy: -6 },
      { lon: 3.95, lat: 50.45, label: 'Mons (BEF 1914)', color: '#0369a1', dx: 14, dy: 4 },
      { lon: 2.66, lat: 50.0, label: 'The Somme (1916)', color: '#991b1b', dx: -14, dy: 6, anchor: 'end' },
      { lon: 5.38, lat: 49.16, label: 'Verdun (1916)', color: '#7f1d1d', dx: 14, dy: 4 },
      { lon: 3.05, lat: 49.0, label: 'Battle of the Marne (1914)', color: '#b45309', dx: -14, dy: 10, anchor: 'end' },
      { lon: 2.35, lat: 48.86, label: 'Paris', color: '#1e3a8a', dx: -14, dy: 4, anchor: 'end' },
    ],
    arrows: [
      { coords: [[5.6, 50.6], [4.4, 50.8], [3.1, 49.3]], color: '#7c2d12', dash: '8,5' },
      { coords: [[2.55, 51.05], [2.88, 50.85], [2.66, 50.0], [5.38, 49.16], [7.35, 47.75]], color: '#991b1b', dash: '4,3' },
    ],
    seaLabels: [{ lon: 1.4, lat: 51.8, label: 'NORTH SEA' }, { lon: 0.2, lat: 50.2, label: 'English Channel' }],
    regionLabels: [{ lon: 4.5, lat: 50.9, label: 'BELGIUM' }, { lon: 8.2, lat: 50.3, label: 'GERMANY' }, { lon: 2.8, lat: 47.6, label: 'FRANCE' }],
    callouts: [
      { x: 1030, y: 92, w: 340, color: '#991b1b', title: '400+ MILES OF TRENCHES', sub: 'North Sea coast to Swiss border' },
      { x: 1030, y: 150, w: 340, color: '#b45309', title: 'ATTRITION BATTLES', sub: 'Verdun, Somme (1916) & Passchendaele (1917)' },
    ],
    legendItems: [
      { color: '#7c2d12', label: 'Schlieffen Plan Advance (1914)' },
      { color: '#991b1b', label: 'Trench Line & Attrition Sites' },
      { color: '#0369a1', label: 'BEF Deployment (1914)' },
      { color: '#b45309', label: 'Marne Turning Point' },
    ],
  },
  {
    file: 'cie_ww1_era_2_global_fronts_sea_1914_1917.svg',
    clipId: 'cie_ww1_2',
    eyebrow: 'CAMBRIDGE IGCSE 0470/0977 • DEPTH STUDY A • ERA ATLAS 2',
    title: 'Other Fronts & War at Sea: Eastern, Gallipoli, Middle East & Jutland',
    pillText: 'FOCUS 2 • 1914–1918',
    footerText: 'The Great War spanned Europe, the North Sea, the Dardanelles, and the Ottoman Middle East.',
    footerSub: 'Locating Jutland, Tannenberg, Brest-Litovsk, Gallipoli, Jerusalem, and the Arab Revolt.',
    proj: makeProj(-11.0, 26.0, 44.0, 61.0, 17.0, [34, 54]),
    pins: [
      { lon: 5.5, lat: 57.0, label: 'Jutland (May 1916)', color: '#0369a1', dx: 14, dy: -6 },
      { lon: 20.1, lat: 53.5, label: 'Tannenberg (1914)', color: '#991b1b', dx: 14, dy: 4 },
      { lon: 23.7, lat: 52.1, label: 'Brest-Litovsk (1918)', color: '#7f1d1d', dx: 14, dy: 8 },
      { lon: 26.4, lat: 40.3, label: 'Gallipoli (1915)', color: '#b45309', dx: 14, dy: 4 },
      { lon: 35.2, lat: 31.8, label: 'Jerusalem (1917)', color: '#15803d', dx: -14, dy: 4, anchor: 'end' },
      { lon: 39.2, lat: 28.5, label: 'Arab Revolt', color: '#15803d', dx: 14, dy: 6 },
    ],
    seaLabels: [{ lon: 2.0, lat: 55.2, label: 'NORTH SEA' }, { lon: 18.0, lat: 35.5, label: 'MEDITERRANEAN' }, { lon: 34.0, lat: 43.2, label: 'BLACK SEA' }],
    regionLabels: [{ lon: -2.0, lat: 53.0, label: 'BRITAIN' }, { lon: 11.0, lat: 51.0, label: 'GERMANY' }, { lon: 30.0, lat: 55.0, label: 'RUSSIA' }, { lon: 32.0, lat: 39.0, label: 'OTTOMAN EMPIRE' }],
    callouts: [
      { x: 1030, y: 92, w: 340, color: '#0369a1', title: 'NAVAL BLOCKADE', sub: 'Britain choked German imports (1914–18)' },
      { x: 1030, y: 150, w: 340, color: '#15803d', title: 'GLOBAL EMPIRES', sub: 'Indian, ANZAC, African & Caribbean troops' },
    ],
    legendItems: [
      { color: '#0369a1', label: 'War at Sea & Blockade' },
      { color: '#991b1b', label: 'Eastern Front & Russian Exit' },
      { color: '#b45309', label: 'Gallipoli Campaign (1915)' },
      { color: '#15803d', label: 'Middle East & Arab Revolt' },
    ],
  },
  {
    file: 'cie_ww1_era_3_collapse_armistice_1917_1918.svg',
    clipId: 'cie_ww1_3',
    eyebrow: 'CAMBRIDGE IGCSE 0470/0977 • DEPTH STUDY A • ERA ATLAS 3',
    title: 'Home Fronts, German Collapse & Armistice (1917–1918)',
    pillText: 'FOCUS 3 & 4 • 1917–1918',
    footerText: 'Allied blockade, US entry, the failed Spring Offensive, and the Kiel Mutiny forced Armistice on 11 November 1918.',
    footerSub: 'Showing London, Kiel Mutiny, Berlin, Amiens (Hundred Days), Compiègne Forest, and Vienna.',
    proj: makeProj(-5.0, 45.5, 19.0, 56.5, 7.0, [48, 54]),
    pins: [
      { lon: -0.12, lat: 51.5, label: 'London (DORA & Raids)', color: '#0369a1', dx: -14, dy: -6, anchor: 'end' },
      { lon: 10.13, lat: 54.32, label: 'Kiel Mutiny (Oct 1918)', color: '#b91c1c', dx: 14, dy: -4 },
      { lon: 13.4, lat: 52.52, label: 'Berlin (Revolution)', color: '#b91c1c', dx: 14, dy: 4 },
      { lon: 2.3, lat: 49.9, label: 'Amiens (Hundred Days)', color: '#15803d', dx: -14, dy: 4, anchor: 'end' },
      { lon: 2.83, lat: 49.42, label: 'Compiègne (11 Nov 1918)', color: '#b45309', dx: 14, dy: 10 },
      { lon: 16.37, lat: 48.2, label: 'Vienna (Austria-Hungary)', color: '#7f1d1d', dx: 14, dy: 4 },
    ],
    arrows: [
      { coords: [[2.3, 49.9], [4.0, 50.3], [5.5, 50.6]], color: '#15803d', dash: '8,5' },
    ],
    seaLabels: [{ lon: 3.5, lat: 54.6, label: 'NORTH SEA' }],
    regionLabels: [{ lon: 2.0, lat: 47.0, label: 'FRANCE' }, { lon: 10.5, lat: 50.5, label: 'GERMANY' }, { lon: 14.5, lat: 47.5, label: 'AUSTRIA-HUNGARY' }],
    callouts: [
      { x: 1030, y: 92, w: 340, color: '#15803d', title: '1917–1918 TURN', sub: 'Fresh US troops + Hundred Days advance' },
      { x: 1030, y: 150, w: 340, color: '#b91c1c', title: '11 NOV 1918', sub: 'Kaiser abdicated; Armistice signed' },
    ],
    legendItems: [
      { color: '#0369a1', label: 'British Home Front' },
      { color: '#15803d', label: 'Allied Hundred Days (1918)' },
      { color: '#b91c1c', label: 'Kiel Mutiny & Revolution' },
      { color: '#b45309', label: 'Compiègne Armistice' },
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
