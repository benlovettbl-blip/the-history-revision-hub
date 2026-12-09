#!/usr/bin/env node
/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * Unit: maos_china (Pearson Edexcel GCSE Paper 3 Option 32: Mao's China, 1945–76)
 *
 * Emits 4 verified Natural Earth 50m SVG atlases into public/images/maos_china/atlas/:
 *   1. maos_china_era_1_civil_war_1945_59.svg
 *   2. maos_china_era_2_economy_famine_1949_65.svg
 *   3. maos_china_era_3_cultural_rev_1966_76.svg
 *   4. maos_china_era_4_life_society_1949_76.svg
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

const OUT_DIR = path.join(ROOT, 'public', 'images', 'maos_china', 'atlas');
const PNG_DIR =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\887f88b7-476a-43da-9a9e-bb57241e8b3c\\scratch\\gis_renders_maos_china';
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

function renderCityPin(
  proj,
  { lon, lat, label, sub, color = '#0f172a', r = 6, dx = 12, dy = -6, anchor = 'start', star = false },
) {
  const p = proj([lon, lat]);
  if (!p) return '';
  const tx = p[0] + dx;
  const ty = p[1] + dy;
  const boxW = Math.max(label.length * 7.2 + 16, sub ? sub.length * 6.0 + 16 : 64);
  const boxH = sub ? 34 : 21;
  const rx = anchor === 'end' ? tx - boxW : anchor === 'middle' ? tx - boxW / 2 : tx;
  const ry = ty - 14;
  return `
    <g>
      <line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${(anchor === 'end' ? rx + boxW : anchor === 'middle' ? rx + boxW / 2 : rx).toFixed(1)}" y2="${(ry + boxH / 2).toFixed(1)}" stroke="${color}" stroke-width="1.3" stroke-opacity="0.65" />
      ${
        star
          ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r + 2}" fill="${color}" stroke="#fff" stroke-width="2" /><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="#fef08a" />`
          : `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${color}" stroke="#ffffff" stroke-width="2" />`
      }
      <g data-check-box="1">
        <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH}" rx="5" fill="#ffffff" fill-opacity="0.95" stroke="${color}" stroke-width="1.25" />
        <text x="${(rx + 8).toFixed(1)}" y="${(ry + 14.5).toFixed(1)}" font-family="Inter, Arial, sans-serif" font-size="11.3" font-weight="800" fill="#0f172a">${esc(label)}</text>
        ${sub ? `<text x="${(rx + 8).toFixed(1)}" y="${(ry + 27.5).toFixed(1)}" font-family="Inter, Arial, sans-serif" font-size="9.3" font-weight="600" fill="${color}">${esc(sub)}</text>` : ''}
      </g>
    </g>`;
}

function renderAtlasShell({
  filename,
  title,
  subtitle,
  eraBadge,
  proj,
  regions,
  arrows = [],
  routes = [],
  pins = [],
  legend = [],
}) {
  const pathGen = d3Geo.geoPath(proj);
  const grat = d3Geo.geoGraticule().step([10, 10])();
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
      return `<path d="${d}" fill="${reg.fill}" fill-opacity="${reg.opacity ?? 0.88}" stroke="${reg.stroke || '#334155'}" stroke-width="${reg.strokeWidth || 1.25}" ${reg.dash ? `stroke-dasharray="${reg.dash}"` : ''} />`;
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
    <rect x="14" y="${TOP}" width="${W - 28}" height="${BOT - TOP}" fill="#bfdbfe" fill-opacity="0.58" />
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
  <text x="${W - 26}" y="710" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#64748b">Natural Earth 50m GIS • Edexcel 1HI0/32</text>
</svg>
`;
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function makeChinaProjection() {
  return d3Geo
    .geoConicEqualArea()
    .parallels([24, 46])
    .rotate([-104, 0])
    .center([0, 35.5])
    .scale(960)
    .translate([540, 385]);
}

async function main() {
  // 1. KT1: Civil War & Establishing Communist Rule, 1945–59
  const svg1 = renderAtlasShell({
    filename: 'maos_china_era_1_civil_war_1945_59.svg',
    title: 'Era Atlas 1: Chinese Civil War & Establishing Communist Rule, 1945–59',
    subtitle: 'Yan’an CCP base, Manchurian turning point, Huaihai Campaign, 1949 PRC proclamation & Guomindang retreat to Taiwan',
    eraBadge: 'KT1 • RULE 1945–59',
    proj: makeChinaProjection(),
    regions: [
      { names: ['China'], fill: '#fee2e2', stroke: '#991b1b' },
      { names: ['Taiwan'], fill: '#dbeafe', stroke: '#1d4ed8', strokeWidth: 1.5 },
      { names: ['Mongolia', 'North Korea', 'South Korea'], fill: '#f1f5f9', opacity: 0.78, stroke: '#94a3b8' },
    ],
    arrows: [
      { from: [123.4, 41.8], to: [116.4, 39.9], color: '#b91c1c', bend: -16 },
      { from: [117.2, 34.26], to: [118.8, 32.06], color: '#991b1b', bend: 14 },
      { from: [118.8, 32.06], to: [121.56, 25.03], color: '#1d4ed8', bend: -18, dash: '5,3' },
    ],
    pins: [
      { lon: 109.49, lat: 36.58, label: 'Yan’an (CCP Base 1936–47)', sub: 'Guerrilla heartland & Rectification', color: '#b45309', anchor: 'end', dx: -14, dy: -8 },
      { lon: 123.43, lat: 41.8, label: 'Shenyang (Manchuria)', sub: 'Liaoshen Victory (Nov 1948)', color: '#b91c1c', dx: 14, dy: -18 },
      { lon: 116.41, lat: 39.9, label: 'Beijing (Tiananmen)', sub: 'PRC Proclaimed (1 Oct 1949)', color: '#b91c1c', star: true, anchor: 'end', dx: -18, dy: -32 },
      { lon: 117.28, lat: 34.2, label: 'Xuzhou (Huaihai)', sub: 'Decisive 1948–49 PLA victory', color: '#991b1b', dx: 16, dy: -8 },
      { lon: 121.47, lat: 31.23, label: 'Shanghai (Five-Antis 1952)', sub: 'Urban business & bourgeois purge', color: '#7c2d12', dx: 16, dy: 16 },
      { lon: 106.55, lat: 29.56, label: 'Chongqing (1945 Talks)', sub: 'Wartime KMT capital & truce collapse', color: '#475569', anchor: 'end', dx: -14, dy: 24 },
      { lon: 121.56, lat: 25.03, label: 'Taipei (Taiwan)', sub: 'Chiang Kai-shek & GMD retreat (1949)', color: '#1d4ed8', dx: 14, dy: 12 },
      { lon: 91.11, lat: 29.65, label: 'Lhasa (Tibet)', sub: 'PLA enters autonomous region (1950–51)', color: '#0f766e', anchor: 'end', dx: -14, dy: 4 },
    ],
    legend: [
      { color: '#fee2e2', label: 'People’s Republic of China (1949)' },
      { color: '#dbeafe', label: 'Guomindang Retreat (Taiwan)' },
      { color: '#b91c1c', label: 'PLA Civil War Campaigns' },
    ],
  });

  // 2. KT2: Economic Policy, Five-Year Plan & Great Famine, 1949–65
  const svg2 = renderAtlasShell({
    filename: 'maos_china_era_2_economy_famine_1949_65.svg',
    title: 'Era Atlas 2: Five-Year Plan Industry, Communes & Great Famine, 1949–65',
    subtitle: 'Soviet-backed heavy industry hubs, Wuhan Yangtze Bridge, Lushan Conference (1959) & central grain-famine provinces',
    eraBadge: 'KT2 • ECONOMY 1949–65',
    proj: makeChinaProjection(),
    regions: [
      { names: ['China'], fill: '#fef3c7', stroke: '#b45309' },
      { names: ['Russia', 'Kazakhstan'], fill: '#e0e7ff', opacity: 0.72, stroke: '#4338ca' },
    ],
    routes: [
      { coords: [[103.8, 36.06], [114.3, 30.59], [121.47, 31.23]], color: '#0369a1', width: 2.5, dash: '5,3' },
    ],
    arrows: [
      { from: [110.0, 50.0], to: [122.99, 41.11], color: '#4338ca', bend: -16 },
    ],
    pins: [
      { lon: 122.99, lat: 41.11, label: 'Anshan Steel & Manchuria', sub: '1st Five-Year Plan Soviet aid hub', color: '#4338ca', star: true, dx: 14, dy: -16 },
      { lon: 125.1, lat: 46.58, label: 'Daqing Oilfield (1959)', sub: 'Self-reliance energy breakthrough', color: '#1d4ed8', anchor: 'end', dx: -16, dy: -22 },
      { lon: 103.83, lat: 36.06, label: 'Lanzhou (Refinery & Rail)', sub: 'Western Five-Year Plan growth', color: '#0369a1', anchor: 'end', dx: -14, dy: -8 },
      { lon: 114.07, lat: 32.12, label: 'Xinyang (Henan)', sub: 'Severe 1959–61 Great Famine toll', color: '#b91c1c', anchor: 'end', dx: -16, dy: -22 },
      { lon: 114.3, lat: 30.59, label: 'Wuhan Yangtze Bridge (1957)', sub: 'Flagship Soviet-aided engineering', color: '#0f766e', dx: 16, dy: -6 },
      { lon: 115.97, lat: 29.57, label: 'Lushan (Jiangxi, 1959)', sub: 'Peng Dehuai denounced by Mao', color: '#991b1b', dx: 16, dy: 18 },
      { lon: 104.06, lat: 30.67, label: 'Chengdu / Sichuan', sub: 'High famine toll & 1962 Liu/Deng reform', color: '#7c2d12', anchor: 'end', dx: -14, dy: 20 },
    ],
    legend: [
      { color: '#fef3c7', label: 'PRC Agricultural & Commune Belt' },
      { color: '#4338ca', label: 'USSR Financial & Technical Aid (1953–60)' },
      { color: '#b91c1c', label: 'Great Famine & Lushan Crisis' },
    ],
  });

  // 3. KT3: Cultural Revolution & Its Aftermath, 1966–76
  const svg3 = renderAtlasShell({
    filename: 'maos_china_era_3_cultural_rev_1966_76.svg',
    title: 'Era Atlas 3: The Cultural Revolution & Up to the Mountains, 1966–76',
    subtitle: 'Beijing Red Guard rallies, Shanghai January Storm, Wuhan Incident, Lin Biao’s 1971 crash & sent-down youth provinces',
    eraBadge: 'KT3 • CULTURAL REV 1966–76',
    proj: makeChinaProjection(),
    regions: [
      { names: ['China'], fill: '#fef2f2', stroke: '#991b1b' },
      { names: ['Mongolia'], fill: '#f1f5f9', stroke: '#64748b', dash: '4,3' },
    ],
    arrows: [
      { from: [116.41, 39.9], to: [126.63, 45.75], color: '#0f766e', bend: -18, dash: '5,3' },
      { from: [121.47, 31.23], to: [102.71, 25.04], color: '#0f766e', bend: 18, dash: '5,3' },
      { from: [119.5, 39.8], to: [110.65, 47.32], color: '#475569', bend: 14, dash: '4,3' },
    ],
    pins: [
      { lon: 110.65, lat: 47.32, label: 'Öndörkhaan (Mongolia)', sub: 'Lin Biao plane crash (Sept 1971)', color: '#475569', anchor: 'end', dx: -14, dy: -6 },
      { lon: 126.63, lat: 45.75, label: 'Heilongjiang Farms', sub: 'Sent-down urban youth (1968–76)', color: '#0f766e', dx: 14, dy: -12 },
      { lon: 116.41, lat: 39.9, label: 'Beijing (Tiananmen 1966)', sub: '8 Red Guard rallies & Gang of Four arrest', color: '#b91c1c', star: true, anchor: 'end', dx: -18, dy: -20 },
      { lon: 121.47, lat: 31.23, label: 'Shanghai (Jan Storm 1967)', sub: 'Radical workers & Gang of Four base', color: '#991b1b', dx: 16, dy: -8 },
      { lon: 114.3, lat: 30.59, label: 'Wuhan Incident (July 1967)', sub: 'Armed clashes force PLA intervention', color: '#7c2d12', anchor: 'end', dx: -16, dy: 4 },
      { lon: 115.86, lat: 28.68, label: 'Nanchang (Jiangxi)', sub: 'Deng Xiaoping exiled to tractor plant', color: '#1d4ed8', dx: 14, dy: 20 },
      { lon: 102.71, lat: 25.04, label: 'Yunnan Frontier', sub: '‘Up to mountains, down to villages’', color: '#0f766e', anchor: 'end', dx: -14, dy: 14 },
    ],
    legend: [
      { color: '#b91c1c', label: 'Red Guard & Radical Power Centres' },
      { color: '#0f766e', label: 'Sent-Down Youth Frontier Routes (1968+)' },
      { color: '#475569', label: 'Lin Biao Flight & Purge Exile' },
    ],
  });

  // 4. KT4: Life in Mao's China, 1949–76
  const svg4 = renderAtlasShell({
    filename: 'maos_china_era_4_life_society_1949_76.svg',
    title: 'Era Atlas 4: Society, Thought Control, Barefoot Doctors & Culture, 1949–76',
    subtitle: 'Propaganda hubs, western Laogai camp regions, Qufu anti-Confucian attacks, Tibetan monasteries & rural healthcare drives',
    eraBadge: 'KT4 • SOCIETY 1949–76',
    proj: makeChinaProjection(),
    regions: [
      { names: ['China'], fill: '#ecfeff', stroke: '#0f766e' },
    ],
    pins: [
      { lon: 87.62, lat: 43.82, label: 'Xinjiang (Bingtuan & Islam)', sub: 'Laogai frontier & mosque controls', color: '#7c2d12', dx: 14, dy: -12 },
      { lon: 101.78, lat: 36.62, label: 'Qinghai (Laogai Belt)', sub: 'Reform Through Labour camp system', color: '#991b1b', anchor: 'end', dx: -14, dy: -14 },
      { lon: 116.41, lat: 39.9, label: 'Beijing (Cult & Pinyin 1958)', sub: 'Renmin Ribao, Niujie Mosque & Marriage Law', color: '#b91c1c', star: true, anchor: 'end', dx: -18, dy: -26 },
      { lon: 116.99, lat: 35.59, label: 'Qufu (Temple of Confucius)', sub: 'Red Guards smash Confucian relics (1966)', color: '#7c2d12', dx: 16, dy: -10 },
      { lon: 121.47, lat: 31.23, label: 'Shanghai (Barefoot Doctors)', sub: '1965 rural clinics & Jiang Qing operas', color: '#0f766e', dx: 16, dy: 16 },
      { lon: 112.45, lat: 34.62, label: 'Luoyang (White Horse Temple)', sub: 'Buddhist monastic closures & attacks', color: '#475569', anchor: 'end', dx: -16, dy: 22 },
      { lon: 91.11, lat: 29.65, label: 'Lhasa (Tibetan Buddhism)', sub: 'Monasteries targeted (1959–66)', color: '#991b1b', anchor: 'end', dx: -14, dy: 10 },
    ],
    legend: [
      { color: '#b91c1c', label: 'State Propaganda, Control & Laogai Camps' },
      { color: '#0f766e', label: 'Literacy, Pinyin & Barefoot Doctors' },
      { color: '#7c2d12', label: 'Religious & Confucian Cultural Sites' },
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
            relTop: r.top - svgRect.top,
            relBottom: r.bottom - svgRect.top,
          };
        });
        const hits = [];
        for (const b of boxes) {
          if (b.relLeft < 14 || b.relRight > mapRight - 14 || b.relTop < 68 || b.relBottom > 678) {
            hits.push(`EDGE CLIP: "${b.text}"`);
          }
        }
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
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
