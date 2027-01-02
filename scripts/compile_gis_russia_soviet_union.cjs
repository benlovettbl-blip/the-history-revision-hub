#!/usr/bin/env node
/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Unit: russia_soviet_union (Edexcel GCSE Paper 3 Option 30: Russia & Soviet Union, 1917–41)
 *
 * Emits 4 verified Natural Earth 50m SVG atlases into public/images/russia_soviet_union/atlas/:
 *   1. rsu_atlas_kt1_1917_revolutions.svg
 *   2. rsu_atlas_kt2_civil_war_brest_litovsk.svg
 *   3. rsu_atlas_kt3_stalin_terror_gulags.svg
 *   4. rsu_atlas_kt4_plans_collectivisation_deportations.svg
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const {
  ROOT,
  d3Geo,
  loadWorld50mWith1991Crimea,
  rewindForD3,
  cleanPath,
} = require('./gis_atlas_helper.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'russia_soviet_union', 'atlas');
const PNG_DIR = path.join(ROOT, 'temp_backups', 'russia_atlas_shots');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PNG_DIR, { recursive: true });

const W = 1080;
const H = 740;
const TOP = 68;
const BOT = 678;

const world = loadWorld50mWith1991Crimea();

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeMergedCountryFeature(names) {
  const geom = world.mergeCountries(names);
  if (!geom) return null;
  return rewindForD3({ type: 'Feature', properties: { name: names.join('+') }, geometry: geom });
}

function getAllCountryFeatures(excludeNames = new Set()) {
  const feats = [];
  for (const name of world.byName.keys()) {
    if (excludeNames.has(name) || name === 'Antarctica') continue;
    const f = world.featureCountry(name);
    if (f) feats.push(rewindForD3(f));
  }
  return feats;
}

function buildArrowCurve(p1, p2, bend = -26) {
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  return `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
}

function renderCityPin(proj, { lon, lat, label, sub, color = '#0f172a', r = 6, dx = 12, dy = -6, anchor = 'start', star = false }) {
  const p = proj([lon, lat]);
  if (!p) return '';
  const tx = p[0] + dx;
  const ty = p[1] + dy;
  const boxW = Math.max(label.length * 7.4 + 16, sub ? sub.length * 6.2 + 16 : 64);
  const boxH = sub ? 34 : 21;
  const rx = anchor === 'end' ? tx - boxW : anchor === 'middle' ? tx - boxW / 2 : tx;
  const ry = ty - 14;
  return `
    <g>
      <line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${(anchor === 'end' ? rx + boxW : rx).toFixed(1)}" y2="${(ry + boxH / 2).toFixed(1)}" stroke="${color}" stroke-width="1.3" stroke-opacity="0.6" />
      ${
        star
          ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r + 2}" fill="${color}" stroke="#fff" stroke-width="2" /><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="#fef08a" />`
          : `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${color}" stroke="#ffffff" stroke-width="2" />`
      }
      <g data-check-box="1">
        <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH}" rx="5" fill="#ffffff" fill-opacity="0.95" stroke="${color}" stroke-width="1.25" />
        <text x="${(rx + 8).toFixed(1)}" y="${(ry + 14.5).toFixed(1)}" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="800" fill="#0f172a">${esc(label)}</text>
        ${sub ? `<text x="${(rx + 8).toFixed(1)}" y="${(ry + 27.5).toFixed(1)}" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="600" fill="${color}">${esc(sub)}</text>` : ''}
      </g>
    </g>`;
}

function renderAtlasShell({ filename, title, subtitle, eraBadge, proj, regions, arrows = [], routes = [], pins = [], legend = [] }) {
  const pathGen = d3Geo.geoPath(proj);
  const grat = d3Geo.geoGraticule10();
  const gratPath = cleanPath(pathGen(grat), 0.7);
  const allNames = new Set(regions.flatMap((r) => r.names));
  const neighbors = getAllCountryFeatures(allNames);

  const neighborPaths = neighbors
    .map((f) => cleanPath(pathGen(f), 0.7))
    .filter(Boolean)
    .map((d) => `<path d="${d}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7" />`)
    .join('\n');

  const regionLayers = regions
    .map((reg) => {
      const feat = makeMergedCountryFeature(reg.names);
      if (!feat) return '';
      const d = cleanPath(pathGen(feat), 0.6);
      if (!d) return '';
      return `<path d="${d}" fill="${reg.fill}" fill-opacity="${reg.opacity ?? 0.85}" stroke="${reg.stroke || '#334155'}" stroke-width="${reg.strokeWidth || 1.15}" ${reg.dash ? `stroke-dasharray="${reg.dash}"` : ''} />`;
    })
    .join('\n');

  const routeLayers = routes
    .map((rt) => {
      const pts = rt.coords.map((c) => proj(c)).filter(Boolean);
      if (pts.length < 2) return '';
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
      return `<path d="${d}" fill="none" stroke="${rt.color}" stroke-width="${rt.width || 2.8}" ${rt.dash ? `stroke-dasharray="${rt.dash}"` : ''} stroke-linecap="round" stroke-linejoin="round" />`;
    })
    .join('\n');

  const arrowLayers = arrows
    .map((ar) => {
      const p1 = proj(ar.from);
      const p2 = proj(ar.to);
      if (!p1 || !p2) return '';
      const d = buildArrowCurve(p1, p2, ar.bend || -24);
      const markerId = `arrow-${ar.color.replace('#', '')}`;
      return `<path d="${d}" fill="none" stroke="${ar.color}" stroke-width="${ar.width || 3}" ${ar.dash ? `stroke-dasharray="${ar.dash}"` : ''} marker-end="url(#${markerId})" />`;
    })
    .join('\n');

  const arrowColors = [...new Set(arrows.map((a) => a.color))];
  const defsMarkers = arrowColors
    .map(
      (col) => `
      <marker id="arrow-${col.replace('#', '')}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="${col}" />
      </marker>`,
    )
    .join('\n');

  const pinsSvg = pins.map((p) => renderCityPin(proj, p)).join('\n');

  const legendItems = legend
    .map((item, idx) => {
      const lx = 26 + idx * 276;
      return `
        <g transform="translate(${lx}, 696)">
          <rect x="0" y="2" width="16" height="12" rx="3" fill="${item.color}" stroke="#334155" stroke-width="0.8" />
          <text x="23" y="12" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="#0f172a">${esc(item.label)}</text>
        </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <clipPath id="map-viewport"><rect x="14" y="${TOP}" width="${W - 28}" height="${BOT - TOP}" rx="8" /></clipPath>
    <pattern id="hatch-brest" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="#fde68a" />
      <line x1="0" y1="0" x2="0" y2="10" stroke="#78350f" stroke-width="2.4" />
    </pattern>
    <pattern id="dots-red" width="10" height="10" patternUnits="userSpaceOnUse">
      <rect width="10" height="10" fill="#fca5a5" />
      <circle cx="5" cy="5" r="1.4" fill="#7f1d1d" fill-opacity="0.45" />
    </pattern>
    <style>svg g { opacity: 1 !important; }</style>
    ${defsMarkers}
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc" />
  <rect x="14" y="10" width="${W - 28}" height="50" rx="8" fill="#0f172a" />
  <text x="30" y="33" font-family="Georgia, serif" font-size="17" font-weight="700" fill="#ffffff">${esc(title)}</text>
  <text x="30" y="50" font-family="Inter, Arial, sans-serif" font-size="11.2" font-weight="500" fill="#cbd5e1">${esc(subtitle)}</text>
  <rect x="${W - 242}" y="20" width="212" height="28" rx="14" fill="#991b1b" stroke="#fca5a5" stroke-width="1" />
  <text x="${W - 136}" y="38" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#ffffff">${esc(eraBadge)}</text>

  <g clip-path="url(#map-viewport)">
    <rect x="14" y="${TOP}" width="${W - 28}" height="${BOT - TOP}" fill="#cbd5e1" fill-opacity="0.28" />
    <rect x="14" y="${TOP}" width="${W - 28}" height="${BOT - TOP}" fill="#bfdbfe" fill-opacity="0.55" />
    <path d="${gratPath}" fill="none" stroke="#93c5fd" stroke-width="0.6" stroke-dasharray="3,3" />
    ${neighborPaths}
    ${regionLayers}
    ${routeLayers}
    ${arrowLayers}
    ${pinsSvg}
  </g>
  <rect x="14" y="${TOP}" width="${W - 28}" height="${BOT - TOP}" rx="8" fill="none" stroke="#334155" stroke-width="1.6" />

  <rect x="14" y="686" width="${W - 28}" height="40" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.1" />
  ${legendItems}
  <text x="${W - 26}" y="710" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#64748b">Natural Earth 50m GIS • Edexcel 1HI0/30</text>
</svg>
`;
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

async function main() {
  // 1. KT1: Revolutions of 1917 (European Russia, Baltics, Ukraine, Petrograd-Moscow corridor)
  const projKT1 = d3Geo.geoConicEqualArea().parallels([50, 62]).rotate([-36, 0]).center([0, 56]).scale(1180).translate([560, 385]);
  const svg1 = renderAtlasShell({
    filename: 'rsu_atlas_kt1_1917_revolutions.svg',
    title: 'Era Atlas 1: European Russia & the Revolutions of 1917',
    subtitle: 'WWI Eastern Front exhaustion, Petrograd Dual Power, Kornilov’s advance & the October seizure of Smolny & Winter Palace',
    eraBadge: 'KT1 • FEB–OCT 1917',
    proj: projKT1,
    regions: [
      { names: ['Russia', 'Ukraine', 'Belarus'], fill: '#fef3c7', stroke: '#b45309' },
      { names: ['Estonia', 'Latvia', 'Lithuania', 'Finland', 'Poland'], fill: '#fde68a', opacity: 0.78, stroke: '#92400e', dash: '4,3' },
      { names: ['Germany', 'Austria'], fill: '#fecaca', opacity: 0.7, stroke: '#991b1b' },
    ],
    routes: [
      { coords: [[21.1, 56.9], [24.0, 55.2], [25.5, 53.1], [24.8, 50.4], [24.2, 48.2]], color: '#b91c1c', width: 3.2, dash: '6,4' },
      { coords: [[29.7, 60.0], [30.3, 59.93], [37.6, 55.75]], color: '#1d4ed8', width: 2.5 },
    ],
    arrows: [
      { from: [26.8, 57.1], to: [30.1, 59.7], color: '#7c2d12', bend: -18 },
      { from: [21.0, 55.0], to: [25.5, 54.0], color: '#991b1b', bend: 14 },
    ],
    pins: [
      { lon: 30.31, lat: 59.93, label: 'Petrograd (Smolny & Winter Palace)', sub: 'Dual Power & Oct 1917 Coup', color: '#b91c1c', star: true, dx: 28, dy: 14 },
      { lon: 29.76, lat: 60.01, label: 'Kronstadt Naval Base', sub: 'Revolutionary Baltic Fleet sailors', color: '#1d4ed8', anchor: 'end', dx: -32, dy: -34 },
      { lon: 28.33, lat: 57.82, label: 'Pskov', sub: 'Tsar Nicholas II abdicates (Mar 1917)', color: '#7c2d12', anchor: 'end', dx: -14, dy: 6 },
      { lon: 30.34, lat: 53.9, label: 'Mogilev (Stavka HQ)', sub: 'WWI Army High Command', color: '#475569', dx: 12, dy: 4 },
      { lon: 37.62, lat: 55.75, label: 'Moscow', sub: 'Second Soviet & Kremlin battles', color: '#991b1b', dx: 12, dy: 4 },
      { lon: 30.52, lat: 50.45, label: 'Kiev (Ukraine)', sub: 'Breadbasket & nationalist demands', color: '#0f766e', dx: 12, dy: 4 },
    ],
    legend: [
      { color: '#fef3c7', label: 'Russian Imperial Heartland (1917)' },
      { color: '#fde68a', label: 'Western Borderlands / Baltics / Finland' },
      { color: '#b91c1c', label: 'WWI Eastern Front & Kornilov Threat' },
    ],
  });

  // 2. KT2: Brest-Litovsk, Civil War & Kronstadt (1918–22)
  const projKT2 = d3Geo.geoConicEqualArea().parallels([48, 62]).rotate([-44, 0]).center([0, 55]).scale(820).translate([540, 390]);
  const svg2 = renderAtlasShell({
    filename: 'rsu_atlas_kt2_civil_war_brest_litovsk.svg',
    title: 'Era Atlas 2: Brest-Litovsk, Civil War Fronts & Red Heartland, 1918–22',
    subtitle: 'Treaty of Brest-Litovsk losses (Mar 1918), multi-front White & foreign armies, central Red railways & Kronstadt (1921)',
    eraBadge: 'KT2 • CIVIL WAR 1918–22',
    proj: projKT2,
    regions: [
      { names: ['Russia'], fill: 'url(#dots-red)', opacity: 0.92, stroke: '#7f1d1d', strokeWidth: 1.8 },
      { names: ['Ukraine', 'Belarus', 'Estonia', 'Latvia', 'Lithuania', 'Finland', 'Poland'], fill: 'url(#hatch-brest)', opacity: 0.94, stroke: '#78350f', strokeWidth: 1.6, dash: '5,2' },
      { names: ['Kazakhstan', 'Georgia', 'Azerbaijan', 'Armenia'], fill: '#f1f5f9', opacity: 0.85, stroke: '#64748b' },
    ],
    routes: [
      { coords: [[37.6, 55.75], [44.0, 56.3], [49.1, 55.8], [60.6, 56.8], [73.4, 55.0]], color: '#0f172a', width: 3.6, dash: '7,4' },
      { coords: [[29.8, 59.9], [37.6, 55.75], [44.5, 48.7]], color: '#0f172a', width: 3.2, dash: '7,4' },
    ],
    arrows: [
      { from: [26.5, 59.3], to: [29.8, 59.8], color: '#1d4ed8', width: 3.8, bend: -14 },
      { from: [40.2, 47.2], to: [43.5, 49.0], color: '#1e40af', width: 3.8, bend: -16 },
      { from: [60.6, 56.8], to: [49.1, 55.8], color: '#1e3a8a', width: 3.8, bend: 18 },
      { from: [40.5, 64.5], to: [41.5, 61.8], color: '#4338ca', width: 3.8, bend: 14 },
    ],
    pins: [
      { lon: 29.76, lat: 60.01, label: 'Kronstadt (Mar 1921)', sub: 'Sailors revolt → triggers NEP', color: '#991b1b', anchor: 'end', dx: -16, dy: -22 },
      { lon: 23.68, lat: 52.1, label: 'Brest-Litovsk (Mar 1918)', sub: '34% pop & 54% industry lost', color: '#b45309', anchor: 'end', dx: -12, dy: 4 },
      { lon: 37.62, lat: 55.75, label: 'Moscow (Red Capital)', sub: 'Central rail hub & factories', color: '#b91c1c', star: true, dx: -14, dy: -20, anchor: 'end' },
      { lon: 44.51, lat: 48.71, label: 'Tsaritsyn / South Front', sub: 'Denikin White advance repelled', color: '#1d4ed8', dx: 12, dy: 6 },
      { lon: 60.6, lat: 56.84, label: 'Ekaterinburg & Ural Front', sub: 'Romanovs shot (July 1918) & Kolchak', color: '#7c2d12', dx: 12, dy: -16 },
      { lon: 40.54, lat: 64.54, label: 'Archangel', sub: 'British/Allied intervention (1918–19)', color: '#4338ca', dx: 12, dy: -4 },
      { lon: 41.45, lat: 52.72, label: 'Tambov Province', sub: 'Peasant uprising vs grain squads', color: '#991b1b', dx: 14, dy: -6 },
    ],
    legend: [
      { color: 'url(#dots-red)', label: 'Red RSFSR Heartland & Railways' },
      { color: 'url(#hatch-brest)', label: 'Lost Under Brest-Litovsk (1918)' },
      { color: '#1d4ed8', label: 'White & Foreign Offensives' },
    ],
  });

  // 3. KT3: Purges, NKVD Control & Gulag Network (1924–41)
  const projKT3 = d3Geo.geoConicEqualArea().parallels([50, 68]).rotate([-76, 0]).center([0, 60]).scale(430).translate([540, 395]);
  const svg3 = renderAtlasShell({
    filename: 'rsu_atlas_kt3_stalin_terror_gulags.svg',
    title: 'Era Atlas 3: Totalitarian Control, Purges & the Gulag Empire, 1924–41',
    subtitle: 'Moscow Show Trials, Leningrad post-Kirov purge & forced-labour Gulag camps stretching from Solovki to Arctic Kolyma',
    eraBadge: 'KT3 • GREAT TERROR 1934–41',
    proj: projKT3,
    regions: [
      { names: ['Russia', 'Ukraine', 'Belarus', 'Kazakhstan', 'Georgia', 'Azerbaijan', 'Armenia', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan'], fill: '#fef2f2', stroke: '#991b1b' },
    ],
    routes: [
      { coords: [[37.6, 55.75], [34.8, 63.9], [34.4, 65.0]], color: '#991b1b', width: 2.5, dash: '4,3' },
      { coords: [[37.6, 55.75], [64.0, 67.5]], color: '#7c2d12', width: 2.2, dash: '4,3' },
    ],
    pins: [
      { lon: 37.62, lat: 55.75, label: 'Moscow (Show Trials 1936–38)', sub: 'Lubyanka NKVD HQ & Bukharin/Kamenev', color: '#b91c1c', star: true, anchor: 'end', dx: -12, dy: 8 },
      { lon: 30.31, lat: 59.93, label: 'Leningrad (Kirov Murder 1934)', sub: 'Trigger for mass Party purges', color: '#991b1b', anchor: 'end', dx: -12, dy: -22 },
      { lon: 34.4, lat: 64.95, label: 'Belomor Canal & Solovki', sub: 'White Sea–Baltic Gulag project', color: '#334155', dx: 12, dy: -24 },
      { lon: 64.05, lat: 67.5, label: 'Vorkuta (Arctic Coalfields)', sub: 'Major northern forced-labour camps', color: '#334155', dx: 14, dy: 14 },
      { lon: 73.1, lat: 49.8, label: 'Karaganda (Karlag)', sub: 'Kazakhstan exile & camp belt', color: '#475569', dx: 12, dy: 6 },
      { lon: 150.8, lat: 62.5, label: 'Kolyma / Magadan Goldfields', sub: 'Siberian Far East Arctic camps', color: '#7f1d1d', anchor: 'end', dx: -12, dy: -12 },
    ],
    legend: [
      { color: '#fef2f2', label: 'USSR Under Single-Party NKVD Control' },
      { color: '#b91c1c', label: 'Moscow / Leningrad Purge Centres' },
      { color: '#334155', label: 'Major Forced-Labour Gulag Complexes' },
    ],
  });

  // 4. KT4: Five-Year Plans, Collectivisation & Deportations (1928–41)
  const projKT4 = d3Geo.geoConicEqualArea().parallels([44, 62]).rotate([-62, 0]).center([0, 53]).scale(540).translate([540, 395]);
  const svg4 = renderAtlasShell({
    filename: 'rsu_atlas_kt4_plans_collectivisation_deportations.svg',
    title: 'Era Atlas 4: Five-Year Plan Giants, Famine & Deportations, 1928–41',
    subtitle: 'Eastern heavy-industry hubs away from western invasion, Ukrainian collectivisation famine & 1935–38 border/Korean deportations',
    eraBadge: 'KT4 • PLANS & SOCIETY 1928–41',
    proj: projKT4,
    regions: [
      { names: ['Russia', 'Belarus', 'Georgia', 'Azerbaijan', 'Armenia'], fill: '#c7d2fe', stroke: '#3730a3' },
      { names: ['Ukraine'], fill: '#fde68a', stroke: '#b45309', strokeWidth: 1.5 },
      { names: ['Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan'], fill: '#bbf7d0', stroke: '#15803d', strokeWidth: 1.2 },
    ],
    routes: [
      { coords: [[76.9, 43.2], [74.6, 48.0], [83.7, 53.3]], color: '#0369a1', width: 2.8, dash: '5,3' },
    ],
    arrows: [
      { from: [31.5, 58.0], to: [69.0, 49.0], color: '#7c2d12', bend: -18, dash: '5,3' },
      { from: [120.0, 46.5], to: [71.0, 43.5], color: '#991b1b', bend: 20, dash: '5,3' },
    ],
    pins: [
      { lon: 35.14, lat: 47.85, label: 'Dnieproges Dam & Kharkiv', sub: 'Hydroelectric dam & 1932–33 famine', color: '#b45309', anchor: 'end', dx: -14, dy: 10 },
      { lon: 44.51, lat: 48.71, label: 'Stalingrad Tractor Plant', sub: 'Agricultural mechanisation (1930)', color: '#0369a1', dx: 14, dy: 16 },
      { lon: 37.62, lat: 55.75, label: 'Moscow Metro (1935)', sub: 'Flagship urban showcase & Gosplan HQ', color: '#1d4ed8', anchor: 'end', dx: -14, dy: -20 },
      { lon: 58.98, lat: 53.42, label: 'Magnitogorsk (Urals)', sub: '250,000 workers in iron & steel', color: '#0f172a', star: true, anchor: 'middle', dx: 0, dy: -66 },
      { lon: 87.11, lat: 53.75, label: 'Kuznetsk & Turksib', sub: 'Coal-steel & Asian rail link', color: '#0369a1', dx: 16, dy: 28 },
      { lon: 69.24, lat: 41.3, label: 'Kazakhstan & Uzbekistan', sub: '172,000 Koreans & Poles/Finns deported (1935–38)', color: '#991b1b', anchor: 'end', dx: -14, dy: 14 },
    ],
    legend: [
      { color: '#c7d2fe', label: 'Five-Year Plan Heavy Industry' },
      { color: '#fde68a', label: 'Ukraine & 1932–33 Famine' },
      { color: '#bbf7d0', label: 'Central Asia Deportation Zones' },
    ],
  });

  const shots = [
    [svg1, path.join(PNG_DIR, 'kt1_atlas.png')],
    [svg2, path.join(PNG_DIR, 'kt2_atlas.png')],
    [svg3, path.join(PNG_DIR, 'kt3_atlas.png')],
    [svg4, path.join(PNG_DIR, 'kt4_atlas.png')],
  ];
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1620, height: 1180, deviceScaleFactor: 2 });
    for (const [svgPath, pngPath] of shots) {
      const svgMarkup = fs.readFileSync(svgPath, 'utf8');
      await page.setContent(
        `<!doctype html><html><body style="margin:0;padding:24px;background:#e2e8f0;display:flex;justify-content:center">${svgMarkup}</body></html>`,
        { waitUntil: 'load', timeout: 60000 },
      );
      const issues = await page.evaluate((mapRight) => {
        const els = [...document.querySelectorAll('[data-check-box="1"]')];
        const svgRect = document.querySelector('svg').getBoundingClientRect();
        const boxes = els.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            text: el.textContent.trim().replace(/\s+/g, ' '),
            x1: r.left + 1,
            y1: r.top + 1,
            x2: r.right - 1,
            y2: r.bottom - 1,
            relLeft: r.left - svgRect.left,
            relRight: r.right - svgRect.left,
          };
        });
        const hits = [];
        for (const b of boxes) {
          if (b.relLeft < 4 || b.relRight > mapRight - 4) {
            hits.push(`EDGE CLIP: "${b.text}"`);
          }
        }
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i], b = boxes[j];
            if (a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1) {
              hits.push(`"${a.text}" OVERLAPS "${b.text}"`);
            }
          }
        }
        return hits;
      }, W);
      const svgEl = await page.$('svg');
      await svgEl.screenshot({ path: pngPath });
      if (issues.length > 0) {
        throw new Error(`SVG Collision/Clip Gate FAILED on ${path.basename(svgPath)}:\n  - ` + issues.join('\n  - '));
      }
      console.log('✅ Verified 0-overlap / 0-clip GIS Atlas ->', path.basename(svgPath));
    }
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error('❌ GIS Atlas compile failed:', e.message);
  process.exit(1);
});
