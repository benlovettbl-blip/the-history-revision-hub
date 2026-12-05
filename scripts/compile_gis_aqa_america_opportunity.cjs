/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * AQA GCSE (9–1) History Paper 1 Sec A (8145/1A/D): America, 1920–1973: Opportunity and Inequality
 *
 * Compiles 3 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m land vectors
 * + US Census Public Domain 1:10m state boundaries (us-atlas), verified via Headless Chrome
 * 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/aqa_america_opportunity/atlas/aqa_america_era_1_boom_farm_belt_great_migration_1920_1929.svg
 *  - public/images/aqa_america_opportunity/atlas/aqa_america_era_2_depression_dust_bowl_new_deal_1929_1945.svg
 *  - public/images/aqa_america_opportunity/atlas/aqa_america_era_3_civil_rights_urban_unrest_1945_1973.svg
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, GIS_CACHE, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_america_opportunity', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\9f9b443e-e31a-4404-a38d-f14cbd0eea81\\scratch',
  'gis_renders_aqa_america_opportunity',
);

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });
fs.mkdirSync(GIS_CACHE, { recursive: true });

const W = 1400;
const H = 840;
const MAP_TOP = 64;
const FOOTER_H = 68;
const MAP_BOT = H - FOOTER_H;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'TheHistoryRevisionHub/2.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(downloadJson(res.headers.location));
        }
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

async function ensureUsStates() {
  const cachePath = path.join(GIS_CACHE, 'us_states_10m_topo.json');
  if (!fs.existsSync(cachePath)) {
    console.log('⬇️  Fetching US Census Public Domain states-10m.json...');
    const raw = await downloadJson('https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json');
    fs.writeFileSync(cachePath, JSON.stringify(raw), 'utf8');
  }
  const topo = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  const fc = topojson.feature(topo, topo.objects.states);
  const contiguous = {
    type: 'FeatureCollection',
    features: fc.features.filter((f) => {
      const n = f.properties && f.properties.name;
      return !['Alaska', 'Hawaii', 'Puerto Rico', 'United States Virgin Islands', 'Guam', 'Commonwealth of the Northern Mariana Islands', 'American Samoa'].includes(n);
    }),
  };
  return rewindForD3(contiguous);
}

const landTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'land-10m.json'), 'utf8'),
);
const land10m = rewindForD3(topojson.feature(landTopo10m, landTopo10m.objects.land));

function makeUsaProjection() {
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [-125.0, 49.3],
        [-66.9, 49.3],
        [-125.0, 24.4],
        [-66.9, 24.4],
      ],
    },
  };
  return d3Geo
    .geoConicEqualArea()
    .parallels([29.5, 45.5])
    .rotate([96, 0])
    .fitExtent(
      [
        [36, MAP_TOP + 18],
        [W - 36, MAP_BOT - 18],
      ],
      focusBox,
    )
    .clipExtent([
      [-10, MAP_TOP - 10],
      [W + 10, MAP_BOT + 10],
    ]);
}

function renderPolyLine(proj, coords, color, width = 2.6, dash = '', markerEnd = '') {
  const pathGen = d3Geo.geoPath(proj);
  const d = cleanPath(pathGen({ type: 'LineString', coordinates: coords }));
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${markerEnd ? ` marker-end="url(#${markerEnd})"` : ''}/>`;
}

function renderCityDot(proj, lon, lat, label, dx = 8, dy = 4, anchor = 'start', r = 4.2, fill = '#0f172a') {
  const p = proj([lon, lat]);
  if (!p) return '';
  const [x, y] = p;
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="city-lbl" data-check-box="1">${esc(label)}</text>`;
}

function renderPinAndCallout(proj, { num, lon, lat, boxX, boxY, boxW, boxH = 48, color, title, sub }) {
  const p = proj([lon, lat]);
  if (!p) return '';
  const [px, py] = p;
  const nearX = Math.max(boxX, Math.min(boxX + boxW, px));
  const nearY = Math.max(boxY, Math.min(boxY + boxH, py));
  return `
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${color}" stroke-width="2.1" stroke-dasharray="4,2.5"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11.5" fill="${color}" stroke="#ffffff" stroke-width="2.2" data-check-box="1"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="6" fill="#ffffff" stroke="${color}" stroke-width="2"/>
      <rect x="${boxX}" y="${boxY}" width="6" height="${boxH}" rx="3" fill="${color}"/>
      <text x="${boxX + 14}" y="${boxY + 19}" class="callout-title" fill="${color}">${esc(title)}</text>
      <text x="${boxX + 14}" y="${boxY + 36}" class="callout-sub">${esc(sub)}</text>
    </g>`;
}

function renderBaseCanvas({ mapId, proj, usStates, stateFillFn, eyebrow, title, pillText, footerLeft, footerSub, legendHtml }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.55);
  const frameClipId = `frame_${mapId}`;
  const graticule = d3Geo.geoGraticule().step([5, 5])();
  const gratD = cleanPath(pathGen(graticule), 0.9);

  const statesSvg = usStates.features
    .map((f) => {
      const name = f.properties.name;
      const d = cleanPath(pathGen(f), 0.5);
      if (!d) return '';
      const fill = stateFillFn ? stateFillFn(name) : '#fefce8';
      return `<path d="${d}" fill="${fill}" stroke="#94a3b8" stroke-width="0.85" stroke-linejoin="round"/>`;
    })
    .join('');

  return {
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.5px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .pol-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; fill: #475569; letter-spacing: 1.2px; paint-order: stroke fill; stroke: rgba(237,233,221,0.95); stroke-width: 3.5px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12.1px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10px; font-weight: 700; fill: #1e293b; }
    ]]></style>
    <clipPath id="${frameClipId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <marker id="arr_red_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b91c1c"/>
    </marker>
    <marker id="arr_blue_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
    <marker id="arr_amber_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
    </marker>
    <marker id="arr_purple_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#7e22ce"/>
    </marker>
  </defs>

  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#${frameClipId})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.9" stroke-dasharray="3,4"/>
    <path d="${landPathD}" fill="#e2dfd5" stroke="#94a3b8" stroke-width="1.0" stroke-linejoin="round"/>
    ${statesSvg}`,
    closeSvg: `
    ${legendHtml}
  </g>

  <rect x="0" y="0" width="${W}" height="${MAP_TOP}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_TOP}" x2="${W}" y2="${MAP_TOP}" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="26" y="23" class="hdr-eyebrow">${esc(eyebrow)}</text>
  <text x="26" y="49" class="hdr-title">${esc(title)}</text>
  <rect x="${W - 266}" y="16" width="240" height="32" rx="16" fill="#1e293b" stroke="#f59e0b" stroke-width="1.3"/>
  <text x="${W - 146}" y="36" text-anchor="middle" class="hdr-pill">${esc(pillText)}</text>

  <rect x="0" y="${MAP_BOT}" width="${W}" height="${FOOTER_H}" fill="#0f172a"/>
  <line x1="0" y1="${MAP_BOT}" x2="${W}" y2="${MAP_BOT}" stroke="#f59e0b" stroke-width="2"/>
  <rect x="24" y="${MAP_BOT + 14}" width="144" height="24" rx="4" fill="#fbbf24"/>
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/1A/D</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`,
  };
}

function buildMap1(usStates) {
  const mapId = 'aqaa1';
  const proj = makeUsaProjection();
  const BOOM_BELT = new Set(['Michigan', 'Ohio', 'Pennsylvania', 'New York', 'Illinois', 'Indiana', 'New Jersey', 'Massachusetts']);
  const FARM_BELT = new Set(['Kansas', 'Nebraska', 'Iowa', 'North Dakota', 'South Dakota', 'Oklahoma', 'Minnesota']);
  const OLD_SOUTH = new Set(['Georgia', 'Alabama', 'Mississippi', 'South Carolina', 'North Carolina', 'Louisiana', 'West Virginia']);

  const stateFillFn = (n) => {
    if (BOOM_BELT.has(n)) return '#bfdbfe';
    if (FARM_BELT.has(n)) return '#fef08a';
    if (OLD_SOUTH.has(n)) return '#fed7aa';
    return '#fefce8';
  };

  const legendHtml = `
    <g data-check-box="1">
      <rect x="28" y="84" width="322" height="136" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="42" y="106" class="leg-hdr">PART 1 • THE ‘BOOM’ &amp; DIVIDED SOCIETY (1920–29)</text>
      <rect x="42" y="118" width="17" height="11" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1"/>
      <text x="66" y="127" class="leg-item">1920s Car, Steel &amp; Consumer Boom Belt</text>
      <rect x="42" y="138" width="17" height="11" fill="#fef08a" stroke="#b45309" stroke-width="1"/>
      <text x="66" y="147" class="leg-item">Farm Belt (Overproduction &amp; Falling Prices)</text>
      <rect x="42" y="158" width="17" height="11" fill="#fed7aa" stroke="#c2410c" stroke-width="1"/>
      <text x="66" y="167" class="leg-item">Old Industries &amp; Jim Crow Segregation South</text>
      <line x1="42" y1="188" x2="76" y2="188" stroke="#7e22ce" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="84" y="192" class="leg-item">Great Migration North &amp; West (1916–1929)</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    usStates,
    stateFillFn,
    eyebrow: 'AQA GCSE HISTORY (8145/1A/D) • PART 1: AMERICAN PEOPLE AND THE ‘BOOM’, 1920–1929',
    title: 'The 1920s Economic ‘Boom’, Farm Belt Crisis & Great Migration',
    pillText: 'PART 1 • 1920–1929',
    footerLeft: 'Prosperity centred on northern car and electrical factories while farmers, coal miners, and the Jim Crow South faced hardship.',
    footerSub: 'Reference Map: Detroit (Ford), Chicago, New York (Ellis Island & Wall Street), Farm Belt, Appalachia & Great Migration.',
    legendHtml,
  });

  const routesSvg = [
    renderPolyLine(proj, [[-86.8, 33.5], [-86.8, 36.2], [-87.6, 41.88]], '#7e22ce', 2.8, '5,3', `arr_purple_${mapId}`),
    renderPolyLine(proj, [[-84.38, 33.75], [-77.0, 38.9], [-74.0, 40.71]], '#7e22ce', 2.8, '5,3', `arr_purple_${mapId}`),
    renderPolyLine(proj, [[-90.2, 32.3], [-87.6, 41.88], [-83.05, 42.33]], '#7e22ce', 2.4, '5,3', `arr_purple_${mapId}`),
  ].join('');

  const labelsSvg = [
    `<text x="1220" y="340" class="sea-lbl">ATLANTIC OCEAN</text>`,
    `<text x="145" y="540" class="sea-lbl">PACIFIC OCEAN</text>`,
    `<text x="845" y="725" class="sea-lbl">GULF OF MEXICO</text>`,
    renderCityDot(proj, -118.24, 34.05, 'Hollywood (Cinema)', 10, 4, 'start', 4.5, '#1d4ed8'),
    renderCityDot(proj, -90.07, 29.95, 'New Orleans (Jazz)', -10, 14, 'end', 4.5, '#b45309'),
  ].join('');

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1, lon: -83.05, lat: 42.33, boxX: 600, boxY: 90, boxW: 300, color: '#1d4ed8',
      title: '1. Detroit — Ford Mass Production',
      sub: 'Model T every 10 secs (1925); steel & glass boom.',
    }),
    renderPinAndCallout(proj, {
      num: 2, lon: -74.0, lat: 40.71, boxX: 1045, boxY: 165, boxW: 325, color: '#1e3a8a',
      title: '2. New York — Wall St, Harlem & Ellis Is.',
      sub: 'Stock boom, Harlem jazz & 1924 Quota curbs.',
    }),
    renderPinAndCallout(proj, {
      num: 3, lon: -87.63, lat: 41.88, boxX: 550, boxY: 165, boxW: 295, color: '#b91c1c',
      title: '3. Chicago — Bootleggers & Capone',
      sub: 'Speakeasies & 1929 St Valentine’s Massacre.',
    }),
    renderPinAndCallout(proj, {
      num: 4, lon: -98.5, lat: 38.8, boxX: 135, boxY: 335, boxW: 315, color: '#b45309',
      title: '4. Midwest Farm Belt Overproduction',
      sub: 'Wheat prices fell after 1920; bank foreclosures.',
    }),
    renderPinAndCallout(proj, {
      num: 5, lon: -81.6, lat: 37.8, boxX: 1030, boxY: 465, boxW: 340, color: '#c2410c',
      title: '5. Old Industries & Jim Crow South',
      sub: 'Coal/textile slump; segregation & Great Migration.',
    }),
  ].join('');

  return `${base.openSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

function buildMap2(usStates) {
  const mapId = 'aqaa2';
  const proj = makeUsaProjection();
  const DUST_BOWL = new Set(['Oklahoma', 'Kansas', 'Texas', 'Colorado', 'New Mexico']);
  const TVA_CORRIDOR = new Set(['Tennessee', 'Alabama', 'Kentucky', 'Mississippi', 'North Carolina', 'Georgia', 'Virginia']);

  const stateFillFn = (n) => {
    if (DUST_BOWL.has(n)) return '#fde68a';
    if (TVA_CORRIDOR.has(n)) return '#bbf7d0';
    return '#fefce8';
  };

  const legendHtml = `
    <g data-check-box="1">
      <rect x="1025" y="76" width="348" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="1039" y="97" class="leg-hdr">PART 2 • DEPRESSION &amp; NEW DEAL (1929–45)</text>
      <rect x="1039" y="108" width="17" height="11" fill="#fde68a" stroke="#b45309" stroke-width="1"/>
      <text x="1063" y="117" class="leg-item">Dust Bowl Drought &amp; Soil Erosion Belt (1930s)</text>
      <rect x="1039" y="128" width="17" height="11" fill="#bbf7d0" stroke="#15803d" stroke-width="1"/>
      <text x="1063" y="137" class="leg-item">TVA 7-State Dam &amp; Rural Electrification Zone</text>
      <line x1="1039" y1="154" x2="1073" y2="154" stroke="#b91c1c" stroke-width="2.8" stroke-dasharray="5,3"/>
      <text x="1081" y="158" class="leg-item">‘Okie’ Migrant Exodus West to California</text>
      <line x1="1039" y1="176" x2="1073" y2="176" stroke="#1d4ed8" stroke-width="2.8"/>
      <text x="1081" y="180" class="leg-item">Bonus Army &amp; 1941–45 Wartime Arsenal Hubs</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    usStates,
    stateFillFn,
    eyebrow: 'AQA GCSE HISTORY (8145/1A/D) • PART 2: BUST — DEPRESSION AND NEW DEAL, 1929–1945',
    title: 'The Great Depression, Dust Bowl Exodus, TVA & Wartime Recovery',
    pillText: 'PART 2 • 1929–1945',
    footerLeft: 'Mass unemployment, Dust Bowl storms, and TVA dams reshaped America before WWII war production ended the Depression.',
    footerSub: 'Reference Map: Wall Street (1929), Washington D.C. (Bonus Army), Dust Bowl, Tennessee Valley Authority, Flint & California.',
    legendHtml,
  });

  const routesSvg = [
    renderPolyLine(proj, [[-97.5, 35.5], [-101.8, 35.2], [-106.6, 35.1], [-112.1, 33.4], [-119.0, 35.37]], '#b91c1c', 3.0, '5,3', `arr_red_${mapId}`),
    renderPolyLine(proj, [[-87.6, 41.88], [-80.0, 40.4], [-77.04, 38.9]], '#1d4ed8', 2.4, '', `arr_blue_${mapId}`),
  ].join('');

  const labelsSvg = [
    `<text x="1220" y="340" class="sea-lbl">ATLANTIC OCEAN</text>`,
    `<text x="72" y="520" class="sea-lbl">PACIFIC OCEAN</text>`,
    `<text x="845" y="725" class="sea-lbl">GULF OF MEXICO</text>`,
    renderCityDot(proj, -122.33, 47.61, 'Seattle Hooverville', 10, 4, 'start', 4.5, '#0f172a'),
  ].join('');

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1, lon: -77.04, lat: 38.9, boxX: 1030, boxY: 222, boxW: 340, color: '#1d4ed8',
      title: '1. Washington D.C. — Bonus Army & FDR',
      sub: '1932 veterans clash; 1933 Hundred Days & Social Security.',
    }),
    renderPinAndCallout(proj, {
      num: 2, lon: -100.5, lat: 36.2, boxX: 120, boxY: 315, boxW: 315, color: '#b45309',
      title: '2. Dust Bowl Panhandle (1930s)',
      sub: 'Drought ruined farms; 2.5m fled west as ‘Okies’.',
    }),
    renderPinAndCallout(proj, {
      num: 3, lon: -119.0, lat: 35.37, boxX: 55, boxY: 605, boxW: 325, color: '#b91c1c',
      title: '3. California Migrant Camps & Shipyards',
      sub: '1936 farm misery; 1941–45 Kaiser shipyard jobs.',
    }),
    renderPinAndCallout(proj, {
      num: 4, lon: -84.08, lat: 36.22, boxX: 1030, boxY: 465, boxW: 340, color: '#15803d',
      title: '4. Tennessee Valley Authority (TVA)',
      sub: 'Norris Dam & flood control transformed 7 poor states.',
    }),
    renderPinAndCallout(proj, {
      num: 5, lon: -83.69, lat: 43.01, boxX: 575, boxY: 92, boxW: 340, color: '#1e3a8a',
      title: '5. Flint & Willow Run (Michigan)',
      sub: '1937 GM Sit-Down Strike; 1942 WWII bomber lines.',
    }),
  ].join('');

  return `${base.openSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

function buildMap3(usStates) {
  const mapId = 'aqaa3';
  const proj = makeUsaProjection();
  const JIM_CROW = new Set(['Texas', 'Louisiana', 'Arkansas', 'Mississippi', 'Alabama', 'Georgia', 'Florida', 'South Carolina', 'North Carolina', 'Virginia', 'Tennessee']);

  const stateFillFn = (n) => {
    if (JIM_CROW.has(n)) return '#fecaca';
    return '#fefce8';
  };

  const legendHtml = `
    <g data-check-box="1">
      <rect x="28" y="84" width="330" height="122" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="42" y="106" class="leg-hdr">PART 3 • POST-WAR &amp; CIVIL RIGHTS (1945–73)</text>
      <rect x="42" y="118" width="17" height="11" fill="#fecaca" stroke="#991b1b" stroke-width="1"/>
      <text x="66" y="127" class="leg-item">Segregated Jim Crow States (Pre-1964 Acts)</text>
      <circle cx="50" cy="144" r="5" fill="#1d4ed8"/>
      <text x="66" y="148" class="leg-item">Non-Violent Direct Action &amp; Supreme Court Sites</text>
      <circle cx="50" cy="166" r="5" fill="#b45309"/>
      <text x="66" y="170" class="leg-item">1965–68 Urban Unrest &amp; Black Power Centres</text>
      <circle cx="50" cy="188" r="5" fill="#047857"/>
      <text x="66" y="192" class="leg-item">Suburban Growth &amp; 1970s Feminism Marches</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    usStates,
    stateFillFn,
    eyebrow: 'AQA GCSE HISTORY (8145/1A/D) • PART 3: POST-WAR AMERICA, 1945–1973',
    title: 'The Civil Rights Struggle, Suburban Boom & 1965–68 Urban Unrest',
    pillText: 'PART 3 • 1945–1973',
    footerLeft: 'Federal courts and marches dismantled legal segregation by 1965, yet northern urban poverty and feminist campaigns reshaped America through 1973.',
    footerSub: 'Reference Map: Topeka (1954), Little Rock (1957), Montgomery & Selma, Watts (1965), Oakland, Detroit (1967), Washington & Levittown.',
    legendHtml,
  });

  const routesSvg = [
    renderPolyLine(proj, [[-77.04, 38.9], [-79.79, 36.07], [-86.8, 33.5], [-86.3, 32.38]], '#1d4ed8', 2.4, '5,3', ''),
  ].join('');

  const labelsSvg = [
    `<text x="1220" y="340" class="sea-lbl">ATLANTIC OCEAN</text>`,
    `<text x="72" y="510" class="sea-lbl">PACIFIC OCEAN</text>`,
    `<text x="845" y="725" class="sea-lbl">GULF OF MEXICO</text>`,
    renderCityDot(proj, -95.69, 39.05, 'Topeka (Brown 1954)', -8, -10, 'end', 4.5, '#1d4ed8'),
    renderCityDot(proj, -92.29, 34.75, 'Little Rock (1957)', -10, 4, 'end', 4.5, '#1d4ed8'),
    renderCityDot(proj, -83.05, 42.33, 'Detroit (1967 Riots)', 10, -4, 'start', 4.5, '#b45309'),
  ].join('');

  const calloutsSvg = [
    renderPinAndCallout(proj, {
      num: 1, lon: -73.51, lat: 40.73, boxX: 1030, boxY: 255, boxW: 340, color: '#047857',
      title: '1. Levittown & NYC (1947–1970)',
      sub: 'Suburban Dream, NOW & 1970 Women’s Strike.',
    }),
    renderPinAndCallout(proj, {
      num: 2, lon: -77.04, lat: 38.9, boxX: 735, boxY: 145, boxW: 340, color: '#1d4ed8',
      title: '2. Washington D.C. (1963–1973)',
      sub: '1963 March, Civil Rights Acts & Roe v. Wade (1973).',
    }),
    renderPinAndCallout(proj, {
      num: 3, lon: -86.3, lat: 32.38, boxX: 1010, boxY: 550, boxW: 360, color: '#991b1b',
      title: '3. Montgomery & Selma (1955–1965)',
      sub: 'Bus Boycott, Freedom Rides & 1965 Selma March.',
    }),
    renderPinAndCallout(proj, {
      num: 4, lon: -118.24, lat: 33.94, boxX: 55, boxY: 595, boxW: 325, color: '#b45309',
      title: '4. Watts, Los Angeles (Aug 1965)',
      sub: '34 dead; exposed northern poverty & police anger.',
    }),
    renderPinAndCallout(proj, {
      num: 5, lon: -122.27, lat: 37.8, boxX: 35, boxY: 270, boxW: 315, color: '#7e22ce',
      title: '5. Oakland, California (1966)',
      sub: 'Black Panther Party & Free Breakfast programmes.',
    }),
  ].join('');

  return `${base.openSvg}\n${routesSvg}\n${labelsSvg}\n${calloutsSvg}\n${base.closeSvg}`;
}

const puppeteer = require('puppeteer');

async function verifyAllWithSingleBrowser(specs) {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  try {
    for (const s of specs) {
      const svgPath = path.join(OUT_ATLAS_DIR, s.file);
      const pngPath = path.join(RENDERS_DIR, s.png);
      fs.writeFileSync(svgPath, s.build(), 'utf8');
      const page = await browser.newPage();
      await page.setViewport({ width: 1620, height: 1180, deviceScaleFactor: 2 });
      const svgMarkup = fs.readFileSync(svgPath, 'utf8');
      await page.setContent(
        `<!doctype html><html><body style="margin:0;padding:24px;background:#e2e8f0;display:flex;justify-content:center">${svgMarkup}</body></html>`,
        { waitUntil: 'load' },
      );
      const issues = await page.evaluate((mapRight) => {
        const els = [...document.querySelectorAll('[data-check-box="1"]')];
        const svgRect = document.querySelector('svg').getBoundingClientRect();
        const boxes = els.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            text: el.textContent.trim().replace(/\s+/g, ' '),
            x1: r.left + 1, y1: r.top + 1, x2: r.right - 1, y2: r.bottom - 1,
            relLeft: r.left - svgRect.left, relRight: r.right - svgRect.left,
          };
        });
        const hits = [];
        for (const b of boxes) {
          if (b.relLeft < 4 || b.relRight > mapRight - 4) {
            hits.push(`EDGE CLIP: "${b.text}" (${Math.round(b.relLeft)}..${Math.round(b.relRight)})`);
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
      await page.close();
      if (issues.length > 0) {
        throw new Error(`SVG Collision/Clip Gate FAILED on ${s.file}:\n  - ` + issues.join('\n  - '));
      }
      console.log(`✅ Compiled & 0-overlap verified: ${s.file} -> ${s.png}`);
    }
  } finally {
    await browser.close();
  }
}

async function main() {
  const usStates = await ensureUsStates();
  const specs = [
    {
      file: 'aqa_america_era_1_boom_farm_belt_great_migration_1920_1929.svg',
      png: 'era_1.png',
      build: () => buildMap1(usStates),
    },
    {
      file: 'aqa_america_era_2_depression_dust_bowl_new_deal_1929_1945.svg',
      png: 'era_2.png',
      build: () => buildMap2(usStates),
    },
    {
      file: 'aqa_america_era_3_civil_rights_urban_unrest_1945_1973.svg',
      png: 'era_3.png',
      build: () => buildMap3(usStates),
    },
  ];
  await verifyAllWithSingleBrowser(specs);
}

main().catch((e) => {
  console.error('❌ GIS compile failed:', e);
  process.exit(1);
});
