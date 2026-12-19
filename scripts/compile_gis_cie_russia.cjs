/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Cambridge IGCSE History (0470/0977) Depth Study C: Russia, 1905–41
 *
 * Outputs (XML-strict — ALL '&' escaped as '&amp;'):
 *  - public/images/cie_russia/atlas/cie_russia_era_1_tsarist_revolution_1905_1917.svg
 *  - public/images/cie_russia/atlas/cie_russia_era_2_civil_war_nep_1917_1928.svg
 *  - public/images/cie_russia/atlas/cie_russia_era_3_stalin_plans_terror_1928_1941.svg
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath } = h;

const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_russia', 'atlas');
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
    .fitExtent([[28, MAP_TOP + 18], [W - 28, MAP_BOT - 18]], {
      type: 'Feature',
      geometry: { type: 'MultiPoint', coordinates: [[lonMin, latMax], [lonMax, latMax], [lonMin, latMin], [lonMax, latMin]] },
    })
    .clipExtent([[-10, MAP_TOP - 10], [W + 10, MAP_BOT + 10]]);
}

function buildSvg({ clipId, eyebrow, title, pillText, footerText, footerSub, proj, pins, callouts, legendItems, seaLabels, regionLabels, arrows = [] }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPath = cleanPath(pathGen(land));
  const bordersPath = cleanPath(pathGen(countries));

  const pinsHtml = pins.map((p, i) => {
    const pt = proj([p.lon, p.lat]);
    if (!pt) return '';
    const [x, y] = pt;
    const dx = p.dx || 12;
    const dy = p.dy || 4;
    const anchor = p.anchor || 'start';
    return `<g>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10.5" fill="${p.color || '#991b1b'}" stroke="#ffffff" stroke-width="2"/>
      <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="pin-num">${i + 1}</text>
      <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="city-lbl">${esc(p.label)}</text>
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
    if (!d) return '';
    return `<path d="${d}" fill="none" stroke="${a.color}" stroke-width="2.6" stroke-dasharray="${a.dash || '7,5'}" stroke-linecap="round"/>`;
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
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.2px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fef3c7; letter-spacing: 0.9px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #334155; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(254,252,232,0.95); stroke-width: 3.5px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.7px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.2px; font-weight: 900; fill: #0f172a; letter-spacing: 0.8px; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.9px; font-weight: 700; fill: #1e293b; }
    ]]></style>
    <clipPath id="${clipId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
  </defs>
  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#${clipId})">
    <path d="${landPath}" fill="#f1f5e9" stroke="#64748b" stroke-width="1"/>
    <path d="${bordersPath}" fill="none" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3,2"/>
    ${arrowsHtml}
    ${seasHtml}
    ${regionsHtml}
    ${pinsHtml}
    ${calloutsHtml}
    <g>
      <rect x="28" y="84" width="330" height="${46 + legendItems.length * 22}" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="42" y="104" class="leg-hdr">${esc(pillText)}</text>
      ${legRows}
    </g>
  </g>
  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="1128" y="16" width="246" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="1251" y="36" text-anchor="middle" class="hdr-pill">${esc(pillText)}</text>
  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="144" height="24" rx="4" fill="#fbbf24"/>
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">CIE 0470/0977</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerText)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`;
}

const maps = [
  {
    file: 'cie_russia_era_1_tsarist_revolution_1905_1917.svg',
    clipId: 'cr1',
    eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY C • PART 1: COLLAPSE OF TSARISM (1905–1917)',
    title: 'Tsarist Russia, 1905 Revolution, First World War & 1917 Abdication',
    pillText: 'FOCUS 1 • 1905–1917',
    footerText: 'Autocracy survived 1905 through concessions and repression, yet WWI defeat shattered support in March 1917.',
    footerSub: 'Reference Map: St Petersburg/Petrograd, Moscow, Pskov, Warsaw, Kiev & Eastern Front (HistoryStep Cartography).',
    proj: makeProj(14, 44, 62, 65, 36, [48, 60]),
    seaLabels: [{ lon: 19, lat: 57, label: 'BALTIC SEA' }, { lon: 34, lat: 43.3, label: 'BLACK SEA' }],
    regionLabels: [{ lon: 46, lat: 57, label: 'RUSSIAN EMPIRE' }, { lon: 21, lat: 52, label: 'POLAND' }, { lon: 32, lat: 49, label: 'UKRAINE' }],
    pins: [
      { lon: 30.3, lat: 59.9, label: 'Petrograd (St Petersburg)', color: '#991b1b', dx: 14, dy: -6 },
      { lon: 37.6, lat: 55.8, label: 'Moscow', color: '#b45309', dx: 14, dy: 4 },
      { lon: 28.3, lat: 57.8, label: 'Pskov (Abdication, 1917)', color: '#1d4ed8', dx: -14, dy: 18, anchor: 'end' },
      { lon: 21.0, lat: 52.2, label: 'Warsaw (Front)', color: '#0f766e', dx: -14, dy: -4, anchor: 'end' },
      { lon: 30.5, lat: 50.4, label: 'Kiev', color: '#991b1b', dx: 14, dy: 4 },
    ],
    arrows: [{ coords: [[21.0, 52.2], [28.3, 57.8], [30.3, 59.9]], color: '#991b1b', dash: '6,4' }],
    legendItems: [
      { color: '#991b1b', label: 'Revolutionary Capitals & Unrest' },
      { color: '#1d4ed8', label: 'Imperial Crisis & Abdication (Pskov)' },
      { color: '#0f766e', label: '1914–1917 Eastern Front Line' },
    ],
    callouts: [
      { x: 910, y: 96, w: 460, color: '#991b1b', title: '1. Bloody Sunday (1905) & March 1917', sub: 'Both revolutions ignited inside Petrograd’s factories & garrison' },
      { x: 910, y: 690, w: 460, color: '#1d4ed8', title: '2. Pskov (15 March 1917)', sub: 'Nicholas II abdicated aboard the Imperial Train ending 300 years' },
    ],
  },
  {
    file: 'cie_russia_era_2_civil_war_nep_1917_1928.svg',
    clipId: 'cr2',
    eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY C • PART 2: BOLSHEVIK RULE & CIVIL WAR (1917–1928)',
    title: 'Brest-Litovsk Losses, Russian Civil War & NEP Recovery (1917–1928)',
    pillText: 'FOCUS 2 • 1917–1928',
    footerText: 'Trotsky’s Red Army controlled the industrial heartland to beat divided Whites before Kronstadt forced the NEP.',
    footerSub: 'Reference Map: Petrograd, Kronstadt, Moscow, Tsaritsyn, Ekaterinburg, Omsk & Brest-Litovsk (HistoryStep Cartography).',
    proj: makeProj(20, 44, 80, 65, 48, [48, 60]),
    seaLabels: [{ lon: 21, lat: 57, label: 'BALTIC SEA' }, { lon: 34, lat: 43.3, label: 'BLACK SEA' }, { lon: 50.5, lat: 43.8, label: 'CASPIAN' }],
    regionLabels: [{ lon: 41, lat: 56, label: 'RED HEARTLAND' }, { lon: 68, lat: 56, label: 'SIBERIA (WHITES)' }],
    pins: [
      { lon: 23.7, lat: 52.1, label: 'Brest-Litovsk (1918)', color: '#b45309', dx: -14, dy: -6, anchor: 'end' },
      { lon: 29.8, lat: 60.0, label: 'Kronstadt (1921)', color: '#991b1b', dx: -14, dy: -8, anchor: 'end' },
      { lon: 37.6, lat: 55.8, label: 'Moscow (Red Capital)', color: '#991b1b', dx: 14, dy: 4 },
      { lon: 44.5, lat: 48.7, label: 'Tsaritsyn', color: '#1d4ed8', dx: 14, dy: 6 },
      { lon: 60.6, lat: 56.8, label: 'Ekaterinburg (1918)', color: '#991b1b', dx: 14, dy: -4 },
      { lon: 73.4, lat: 55.0, label: 'Omsk (Kolchak HQ)', color: '#1d4ed8', dx: -14, dy: 18, anchor: 'end' },
    ],
    arrows: [{ coords: [[73.4, 55.0], [60.6, 56.8], [37.6, 55.8]], color: '#1d4ed8', dash: '7,4' }],
    legendItems: [
      { color: '#991b1b', label: 'Bolshevik Heartland & Key Sites' },
      { color: '#1d4ed8', label: 'White Army Strongholds' },
      { color: '#b45309', label: 'Treaty of Brest-Litovsk (1918)' },
    ],
    callouts: [
      { x: 910, y: 96, w: 460, color: '#991b1b', title: '3. Kronstadt Mutiny (March 1921)', sub: 'Sailors demanded "Soviets without Bolsheviks", forcing Lenin’s NEP' },
      { x: 910, y: 690, w: 460, color: '#1d4ed8', title: '4. Divided White Armies', sub: 'Kolchak, Denikin & Wrangel fought separately with poor supply' },
    ],
  },
  {
    file: 'cie_russia_era_3_stalin_plans_terror_1928_1941.svg',
    clipId: 'cr3',
    eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY C • PARTS 3 & 4: STALIN’S USSR (1928–1941)',
    title: 'Five-Year Plans, Collectivisation Famine & Gulag Network (1928–1941)',
    pillText: 'FOCUS 3 & 4 • 1928–1941',
    footerText: 'Rapid heavy industry at Magnitogorsk & Dnieproges came alongside Holodomor famine and Gulag terror.',
    footerSub: 'Reference Map: Moscow, Leningrad, Belomor Canal, Kharkiv, Dnieproges, Magnitogorsk & Kolyma axis.',
    proj: makeProj(24, 44, 78, 66, 48, [48, 60]),
    seaLabels: [{ lon: 34, lat: 43.3, label: 'BLACK SEA' }, { lon: 50.5, lat: 43.8, label: 'CASPIAN' }],
    regionLabels: [{ lon: 32, lat: 49.5, label: 'UKRAINE' }, { lon: 62, lat: 48.5, label: 'KAZAKHSTAN' }],
    pins: [
      { lon: 30.3, lat: 59.9, label: 'Leningrad (Kirov, 1934)', color: '#991b1b', dx: 14, dy: -6 },
      { lon: 34.4, lat: 62.8, label: 'Belomor Canal (Gulag)', color: '#7f1d1d', dx: 14, dy: 4 },
      { lon: 37.6, lat: 55.8, label: 'Moscow (Show Trials)', color: '#991b1b', dx: 14, dy: 4 },
      { lon: 36.2, lat: 50.0, label: 'Kharkiv (Holodomor)', color: '#b45309', dx: 14, dy: -4 },
      { lon: 35.1, lat: 47.9, label: 'Dnieproges Dam', color: '#0f766e', dx: -14, dy: 18, anchor: 'end' },
      { lon: 58.9, lat: 53.4, label: 'Magnitogorsk (Steel)', color: '#0f766e', dx: 14, dy: 4 },
    ],
    arrows: [{ coords: [[37.6, 55.8], [58.9, 53.4]], color: '#0f766e', dash: '6,4' }],
    legendItems: [
      { color: '#991b1b', label: 'Purge & Show Trial Centres' },
      { color: '#7f1d1d', label: 'Gulag Forced-Labour Projects' },
      { color: '#b45309', label: 'Collectivisation Famine Epicentre' },
      { color: '#0f766e', label: 'Five-Year Plan Flagship Sites' },
    ],
    callouts: [
      { x: 910, y: 96, w: 460, color: '#0f766e', title: '5. Heavy Industry Beyond the Urals', sub: 'Magnitogorsk & Dnieproges built steel and power for defence' },
      { x: 910, y: 690, w: 460, color: '#b45309', title: '6. Human Cost (1929–1939)', sub: 'Millions perished in famine, forced deportations & NKVD camps' },
    ],
  },
];

for (const m of maps) {
  const svg = buildSvg(m);
  const bad = svg.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)/gi);
  if (bad) throw new Error(`Unescaped & detected in ${m.file}: ${bad.length}`);
  fs.writeFileSync(path.join(OUT_DIR, m.file), svg, 'utf8');
  console.log(`✅ Compiled XML-clean SVG: ${m.file} (${(svg.length / 1024).toFixed(1)} KB)`);
}
