/**
 * scripts/compile_gis_aqa_migration_empires.cjs
 *
 * Compiles 4 bespoke, museum-grade d3-geo Natural Earth Historical Atlases for
 * AQA GCSE (9-1) History Paper 2 Section A Option AC (8145/2A/C):
 * Britain: Migration, empires and the people: c790 to the present day.
 *
 *   1. era1_conquered_conquerors.svg (Part 1: c790–c1500 — North Sea, Channel & France)
 *   2. era2_looking_west.svg          (Part 2: c1500–c1800 — Atlantic Triangle, Ulster & Clearances)
 *   3. era3_expansion_empire.svg      (Part 3: c1800–c1900 — India, Africa & Botany Bay)
 *   4. era4_britain_20c.svg           (Part 4: c1900–Present — Decolonisation, Windrush, Falklands & EU)
 */

const fs = require('fs');
const path = require('path');
const {
  ROOT,
  d3Geo,
  topojson,
  rewindForD3,
  cleanPath,
  verifyAndScreenshotSvg,
} = require('./gis_atlas_helper.cjs');

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_migration_empires', 'atlas');
const RENDERS_DIR =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\b0629015-9acc-43a7-978b-c986bed10c65\\scratch\\gis_renders_aqa_migration_empires';

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const W = 1400;
const H = 840;
const HEADER_H = 82;
const FOOTER_Y = 772;
const MAP_H = FOOTER_Y - HEADER_H;

const world50m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-50m.json'), 'utf8'));
const countries50m = rewindForD3(topojson.feature(world50m, world50m.objects.countries));

function getName(f) {
  return (f.properties && (f.properties.name || f.properties.NAME || f.properties.ADMIN || '')) || '';
}

function renderBaseCanvas({ mapId, proj, features, highlightNames = [], eyebrow, title, pillText, pillBg = '#b91c1c', accentLine = '#b91c1c', footerLeft, footerSub, legendHtml, extraBg = '', gratStep = [15, 15] }) {
  const geoPath = d3Geo.geoPath(proj);
  const graticule = d3Geo.geoGraticule().step(gratStep)();
  const clipId = `clip-map-${mapId}`;
  const hlSet = new Set(highlightNames);

  const landPaths = features.map((f) => {
    const n = getName(f);
    if (n === 'Antarctica') return '';
    const d = cleanPath(geoPath(f), 0.5);
    if (!d) return '';
    const isUK = n === 'United Kingdom';
    const isHL = hlSet.has(n);
    const fill = isUK ? '#fdfcf7' : isHL ? '#fef3c7' : '#e8e4d8';
    const stroke = isUK ? '#334155' : isHL ? '#92400e' : '#94a3b8';
    const sw = isUK ? '1.35' : isHL ? '1.0' : '0.7';
    return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  }).join('\n    ');

  const gratPath = cleanPath(geoPath(graticule), 1);

  const openSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title.replace(/"/g, '&quot;')}">
  <defs>
    <clipPath id="${clipId}">
      <rect x="0" y="${HEADER_H}" width="${W}" height="${MAP_H}"/>
    </clipPath>
    <linearGradient id="seaGrad-${mapId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#dbeafe"/>
      <stop offset="100%" stop-color="#c7dcf0"/>
    </linearGradient>
    <marker id="flowArrow-${mapId}" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
      <polygon points="0 0, 8 3.5, 0 7" fill="#0f172a"/>
    </marker>
    <style>
      svg, svg g { opacity: 1 !important; }
      .hdr-eye { font: 700 11px/1 'Inter', system-ui, sans-serif; letter-spacing: 0.14em; fill: #93c5fd; text-transform: uppercase; }
      .hdr-title { font: 700 21px/1.15 'Georgia', serif; fill: #ffffff; }
      .pill-txt { font: 800 11.5px/1 'Inter', system-ui, sans-serif; letter-spacing: 0.08em; fill: #ffffff; text-anchor: middle; }
      .ftr-main { font: 700 13.5px/1.2 'Georgia', serif; fill: #f8fafc; }
      .ftr-sub { font: 500 11px/1.2 'Inter', system-ui, sans-serif; fill: #cbd5e1; }
      .callout-title { font: 800 11px/1.15 'Inter', system-ui, sans-serif; fill: #0f172a; }
      .callout-sub { font: 500 10px/1.2 'Inter', system-ui, sans-serif; fill: #334155; }
      .leg-hdr { font: 800 10.5px/1 'Inter', system-ui, sans-serif; letter-spacing: 0.08em; fill: #0f172a; }
      .leg-item { font: 600 10.5px/1 'Inter', system-ui, sans-serif; fill: #1e293b; }
      .sea-lbl { font: italic 700 12.5px/1 'Georgia', serif; fill: #475569; letter-spacing: 0.16em; opacity: 0.72; }
      .pin-num { font: 800 10.5px/1 'Inter', system-ui, sans-serif; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
    </style>
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc"/>
  <rect x="0" y="0" width="${W}" height="${HEADER_H}" fill="#0f172a"/>
  <rect x="0" y="${HEADER_H - 4}" width="${W}" height="4" fill="${accentLine}"/>
  <text x="24" y="29" class="hdr-eye">${eyebrow}</text>
  <text x="24" y="61" class="hdr-title">${title}</text>
  <rect x="1150" y="22" width="226" height="34" rx="17" fill="${pillBg}"/>
  <text x="1263" y="43" class="pill-txt">${pillText}</text>

  <g clip-path="url(#${clipId})">
    <rect x="0" y="${HEADER_H}" width="${W}" height="${MAP_H}" fill="url(#seaGrad-${mapId})"/>
    <path d="${gratPath}" fill="none" stroke="#93c5fd" stroke-width="0.6" stroke-opacity="0.45"/>
    ${landPaths}
    ${extraBg}
  </g>
`;

  const closeSvg = `
  ${legendHtml}
  <rect x="0" y="${FOOTER_Y}" width="${W}" height="${H - FOOTER_Y}" fill="#0f172a"/>
  <text x="24" y="${FOOTER_Y + 26}" class="ftr-main">${footerLeft}</text>
  <text x="24" y="${FOOTER_Y + 48}" class="ftr-sub">${footerSub}</text>
</svg>`;

  return { openSvg, closeSvg };
}

function renderPinAndCallout(proj, { num, lon, lat, boxX, boxY, boxW = 335, color = '#b91c1c', title, sub }) {
  const pt = proj([lon, lat]);
  if (!pt) return '';
  const [px, py] = pt;
  const anchorX = boxX + boxW < px ? boxX + boxW : boxX > px ? boxX : px;
  const anchorY = boxY + 25;

  return `
  <g>
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${anchorX.toFixed(1)}" y2="${anchorY.toFixed(1)}" stroke="${color}" stroke-width="1.8" stroke-dasharray="4,3"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="${color}" stroke="#ffffff" stroke-width="2"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="50" rx="7" fill="rgba(255,255,255,0.97)" stroke="${color}" stroke-width="1.7"/>
      <rect x="${boxX}" y="${boxY}" width="6" height="50" rx="2" fill="${color}"/>
      <text x="${boxX + 14}" y="${boxY + 20}" class="callout-title">${title}</text>
      <text x="${boxX + 14}" y="${boxY + 37}" class="callout-sub">${sub}</text>
    </g>
  </g>`;
}

function renderRouteCurve(proj, lonLatA, lonLatB, color, mapId, curveOffset = -35) {
  const a = proj(lonLatA);
  const b = proj(lonLatB);
  if (!a || !b) return '';
  const mx = (a[0] + b[0]) * 0.5;
  const my = (a[1] + b[1]) * 0.5 + curveOffset;
  return `<path d="M ${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="${color}" stroke-width="2.4" stroke-dasharray="6,4" marker-end="url(#flowArrow-${mapId})"/>`;
}

// ============================================================================
// MAP 1: Part 1 — Conquered and Conquerors (c790–c1500)
// ============================================================================
function buildMap1() {
  const mapId = 'me1';
  const proj = d3Geo
    .geoMercator()
    .center([1.2, 51.6])
    .scale(1040)
    .translate([W * 0.5, HEADER_H + MAP_H * 0.5]);

  const routes = [
    renderRouteCurve(proj, [9.2, 56.2], [-1.08, 53.96], '#b91c1c', mapId, -45),
    renderRouteCurve(proj, [-0.37, 49.18], [0.57, 50.86], '#1d4ed8', mapId, -18),
    renderRouteCurve(proj, [-5.5, 51.8], [-6.26, 53.35], '#7c3aed', mapId, -22),
  ].join('\n    ');

  const extraBg = `
    ${routes}
    <text x="645" y="190" class="sea-lbl">NORTH SEA</text>
    <text x="530" y="555" class="sea-lbl">ENGLISH CHANNEL</text>`;

  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="616" width="335" height="134" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="638" class="leg-hdr">MAP KEY • PART 1 (c790–c1500)</text>
      <circle cx="50" cy="662" r="6" fill="#b91c1c"/>
      <text x="68" y="666" class="leg-item">Vikings, Danelaw, Cnut &amp; North Sea (793–1035)</text>
      <circle cx="50" cy="686" r="6" fill="#1d4ed8"/>
      <text x="68" y="690" class="leg-item">1066 Norman Conquest &amp; Angevin Empire</text>
      <circle cx="50" cy="710" r="6" fill="#047857"/>
      <text x="68" y="714" class="leg-item">Hundred Years’ War &amp; English Identity (1337–1453)</text>
      <text x="38" y="736" class="callout-sub">Natural Earth 1:50m • AQA 8145/2A/C Part 1</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    features: countries50m.features,
    highlightNames: ['Denmark', 'Norway', 'France', 'Ireland', 'Belgium', 'Netherlands'],
    eyebrow: 'AQA PAPER 2A ATLAS • PART 1: CONQUERED AND CONQUERORS',
    title: 'From North Sea Vikings to Normandy, Dublin & Calais (c790–1453)',
    pillText: 'PART 1 • c790–1500',
    pillBg: '#92400e',
    accentLine: '#92400e',
    footerLeft: 'Britain pulled first toward Scandinavia (Lindisfarne, Jorvik, Cnut), then deep into French Angevin lands before 1453 forged English identity.',
    footerSub: 'Flashpoints: Lindisfarne (793), Jorvik/York (865–954), Winchester/Edington (878), Hastings (1066), Dublin Pale (1169–71), Calais &amp; Bordeaux (1337–1453).',
    legendHtml,
    extraBg,
    gratStep: [4, 4],
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -1.79, lat: 55.67, boxX: 24, boxY: 110, boxW: 345, color: '#b91c1c', title: '1. LINDISFARNE (793) & JORVIK (865)', sub: 'Raids hit abbeys before Danelaw &amp; York trade boom' }),
    renderPinAndCallout(proj, { num: 2, lon: -6.26, lat: 53.35, boxX: 24, boxY: 205, boxW: 345, color: '#7c3aed', title: '2. DUBLIN & THE PALE (1169–1171)', sub: 'Strongbow &amp; Henry II conquer Leinster frontier' }),
    renderPinAndCallout(proj, { num: 3, lon: -1.31, lat: 51.06, boxX: 24, boxY: 315, boxW: 345, color: '#b91c1c', title: '3. EDINGTON & WINCHESTER (878–1035)', sub: 'Alfred’s burhs; later Cnut &amp; Emma’s court hub' }),
    renderPinAndCallout(proj, { num: 4, lon: 0.57, lat: 50.86, boxX: 24, boxY: 430, boxW: 345, color: '#1d4ed8', title: '4. HASTINGS (1066) & LONDON (1086)', sub: '200 Norman barons, Domesday &amp; Rouen Jewish trade' }),
    renderPinAndCallout(proj, { num: 5, lon: 1.85, lat: 50.95, boxX: 1020, boxY: 120, boxW: 356, color: '#047857', title: '5. CRÉCY, AGINCOURT & CALAIS (1346–1453)', sub: 'Longbows seize Calais Wool Staple; 1362 English court law' }),
    renderPinAndCallout(proj, { num: 6, lon: 1.48, lat: 49.24, boxX: 1020, boxY: 255, boxW: 356, color: '#1d4ed8', title: '6. NORMANDY & BOUVINES (1204–1214)', sub: 'Château Gaillard falls; King John loses French duchies' }),
    renderPinAndCallout(proj, { num: 7, lon: -0.58, lat: 44.84, boxX: 1020, boxY: 420, boxW: 356, color: '#047857', title: '7. BORDEAUX & GASCONY WINE TRADE', sub: 'Eleanor’s Aquitaine feeds English cloth/wine until 1453' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: Part 2 — Looking West (c1500–c1800)
// ============================================================================
function buildMap2() {
  const mapId = 'me2';
  const proj = d3Geo
    .geoMercator()
    .center([-36, 36])
    .scale(335)
    .translate([W * 0.5, HEADER_H + MAP_H * 0.55]);

  const routes = [
    renderRouteCurve(proj, [-2.98, 53.4], [-13.23, 8.48], '#b91c1c', mapId, -18),
    renderRouteCurve(proj, [-13.23, 8.48], [-59.54, 13.19], '#b91c1c', mapId, 38),
    renderRouteCurve(proj, [-76.77, 37.21], [-2.59, 51.45], '#047857', mapId, -55),
    renderRouteCurve(proj, [-1.42, 50.9], [-70.66, 41.96], '#1d4ed8', mapId, -48),
  ].join('\n    ');

  const extraBg = `
    ${routes}
    <text x="580" y="340" class="sea-lbl">NORTH ATLANTIC OCEAN</text>`;

  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="616" width="355" height="134" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="638" class="leg-hdr">MAP KEY • PART 2 (c1500–c1800)</text>
      <circle cx="50" cy="662" r="6" fill="#b91c1c"/>
      <text x="68" y="666" class="leg-item">Triangular Trade: Liverpool/Bristol, W. Africa &amp; Barbados</text>
      <circle cx="50" cy="686" r="6" fill="#1d4ed8"/>
      <text x="68" y="690" class="leg-item">Virginia (Tsenacommacah), Plymouth &amp; 1776 Revolt</text>
      <circle cx="50" cy="710" r="6" fill="#047857"/>
      <text x="68" y="714" class="leg-item">Huguenots (1685), Ulster (1609) &amp; Clearances</text>
      <text x="38" y="736" class="callout-sub">Natural Earth 1:50m • AQA 8145/2A/C Part 2</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    features: countries50m.features,
    highlightNames: ['United States of America', 'Canada', 'Barbados', 'Jamaica', 'Sierra Leone', 'Ghana', 'France', 'Ireland'],
    eyebrow: 'AQA PAPER 2A ATLAS • PART 2: LOOKING WEST',
    title: 'Atlantic Slavery, North America, Huguenots, Ulster & Highlands (c1500–c1800)',
    pillText: 'PART 2 • c1500–1800',
    pillBg: '#7c3aed',
    accentLine: '#7c3aed',
    footerLeft: 'Piracy & Barbados sugar tied Bristol &amp; Liverpool to West Africa, while Virginia, 1783 US loss, Huguenots, Ulster &amp; Highlands rewired migration.',
    footerSub: 'Key Nodes: Tsenacommacah/Jamestown (1607), Derry/Londonderry (1609), Plymouth (1620), Barbados (1627), Spitalfields (1685), Nova Scotia (1783+).',
    legendHtml,
    extraBg,
    gratStep: [15, 15],
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -63.57, lat: 44.65, boxX: 24, boxY: 108, boxW: 355, color: '#047857', title: '1. NOVA SCOTIA (1783 BLACK LOYALISTS)', sub: '80,000 Loyalists &amp; evicted Scots settle Canadian coast' }),
    renderPinAndCallout(proj, { num: 2, lon: -70.66, lat: 41.96, boxX: 24, boxY: 200, boxW: 355, color: '#1d4ed8', title: '2. PLYMOUTH & BOSTON (1620–1775)', sub: 'Pilgrim Fathers settle; 1773 Tea Party &amp; Saratoga win' }),
    renderPinAndCallout(proj, { num: 3, lon: -76.77, lat: 37.21, boxX: 24, boxY: 295, boxW: 355, color: '#1d4ed8', title: '3. TSENACOMMACAH / JAMESTOWN (1607)', sub: 'Powhatan diplomacy, tobacco boom &amp; 1781 Yorktown fall' }),
    renderPinAndCallout(proj, { num: 4, lon: -59.54, lat: 13.19, boxX: 24, boxY: 465, boxW: 360, color: '#b91c1c', title: '4. BARBADOS (1627) & JAMAICA (1655)', sub: 'Sugar estates, Slave Codes &amp; Queen Nanny’s Maroons' }),
    renderPinAndCallout(proj, { num: 5, lon: -7.31, lat: 55.0, boxX: 1005, boxY: 112, boxW: 370, color: '#047857', title: '5. ULSTER (1609) & HIGHLANDS (1760s+)', sub: 'Derry/Londonderry planted; Culloden leads to sheep evictions' }),
    renderPinAndCallout(proj, { num: 6, lon: -2.98, lat: 53.4, boxX: 1005, boxY: 255, boxW: 370, color: '#b91c1c', title: '6. LIVERPOOL, BRISTOL & SPITALFIELDS', sub: 'Sugar/slave banks feed growth; 50,000 Huguenots (1685)' }),
    renderPinAndCallout(proj, { num: 7, lon: -13.23, lat: 8.48, boxX: 985, boxY: 560, boxW: 390, color: '#b91c1c', title: '7. SIERRA LEONE & WEST AFRICAN COAST', sub: 'Hawkins (1562) &amp; 3M Middle Passage; Black Loyalist return' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: Part 3 — Expansion and Empire (c1800–c1900)
// ============================================================================
function buildMap3() {
  const mapId = 'me3';
  const proj = d3Geo
    .geoNaturalEarth1()
    .center([42, 8])
    .scale(280)
    .translate([W * 0.52, HEADER_H + MAP_H * 0.5]);

  const routes = [
    renderRouteCurve(proj, [-2.98, 53.4], [32.3, 31.26], '#1d4ed8', mapId, -32),
    renderRouteCurve(proj, [32.3, 31.26], [72.87, 19.07], '#b91c1c', mapId, -18),
    renderRouteCurve(proj, [72.87, 19.07], [39.66, -4.04], '#047857', mapId, 25),
    renderRouteCurve(proj, [-4.25, 55.86], [151.2, -33.99], '#7c3aed', mapId, 80),
  ].join('\n    ');

  const extraBg = `
    ${routes}
    <text x="690" y="545" class="sea-lbl">INDIAN OCEAN</text>`;

  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="616" width="355" height="134" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="638" class="leg-hdr">MAP KEY • PART 3 (c1800–c1900)</text>
      <circle cx="50" cy="662" r="6" fill="#b91c1c"/>
      <text x="68" y="666" class="leg-item">India: Clive, Hastings, 1857 Rebellion &amp; Crown Raj</text>
      <circle cx="50" cy="686" r="6" fill="#1d4ed8"/>
      <text x="68" y="690" class="leg-item">Africa: Suez (1869/82), Rhodes &amp; Boer War (1899)</text>
      <circle cx="50" cy="710" r="6" fill="#047857"/>
      <text x="68" y="714" class="leg-item">Irish/Jewish UK Arrivals, Botany Bay &amp; Uganda Rail</text>
      <text x="38" y="736" class="callout-sub">Natural Earth 1:50m • AQA 8145/2A/C Part 3</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    features: countries50m.features,
    highlightNames: ['India', 'Bangladesh', 'Pakistan', 'Egypt', 'South Africa', 'Kenya', 'Uganda', 'Australia', 'Ireland', 'Sudan'],
    eyebrow: 'AQA PAPER 2A ATLAS • PART 3: EXPANSION AND EMPIRE',
    title: 'British Raj, Scramble for Africa, Botany Bay & Victorian Migration (c1757–1905)',
    pillText: 'PART 3 • c1800–1900',
    pillBg: '#047857',
    accentLine: '#047857',
    footerLeft: 'Loss of America drove eastern expansion via India’s Diwani (1765), 1858 Raj, Suez (1869), Scramble for Africa, and sideways Asian-African migration.',
    footerSub: 'Key Nodes: Whitechapel/Liverpool (1845–1905), Suez (1882), Delhi &amp; Bengal (1757–1885), Uganda Railway (1890s), Kimberley/Bloemfontein (1899), Botany Bay (1788).',
    legendHtml,
    extraBg,
    gratStep: [20, 20],
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -6.26, lat: 53.35, boxX: 24, boxY: 110, boxW: 360, color: '#047857', title: '1. IRELAND, LIVERPOOL & WHITECHAPEL', sub: '1845 Famine navvies &amp; 1881 Russian Jews; 1905 Aliens Act' }),
    renderPinAndCallout(proj, { num: 2, lon: 32.3, lat: 31.26, boxX: 24, boxY: 235, boxW: 360, color: '#1d4ed8', title: '2. EGYPT & SUEZ CANAL (1869–1882)', sub: 'Fast route to India spurs 1882 occupation; Berlin 1884' }),
    renderPinAndCallout(proj, { num: 3, lon: 36.82, lat: -1.29, boxX: 24, boxY: 365, boxW: 360, color: '#047857', title: '3. MOMBASA TO UGANDA RAILWAY (1890s)', sub: '32,000 Punjabi &amp; Gujarati builders cross Indian Ocean' }),
    renderPinAndCallout(proj, { num: 4, lon: 26.2, lat: -29.1, boxX: 24, boxY: 495, boxW: 360, color: '#1d4ed8', title: '4. KIMBERLEY & BOER WAR (1867–1902)', sub: 'Rhodes chases diamonds/gold; Hobhouse exposes camp toll' }),
    renderPinAndCallout(proj, { num: 5, lon: 77.2, lat: 28.6, boxX: 995, boxY: 115, boxW: 380, color: '#b91c1c', title: '5. DELHI, JHANSI & MEERUT (1857–1885)', sub: 'Lakshmibai leads 1857 war; 1858 Raj &amp; Congress born' }),
    renderPinAndCallout(proj, { num: 6, lon: 88.36, lat: 22.57, boxX: 995, boxY: 255, boxW: 380, color: '#b91c1c', title: '6. BENGAL, PLASSEY (1757) & CALCUTTA', sub: 'Clive wins Diwani taxes; Lancashire crushes Dhaka muslin' }),
    renderPinAndCallout(proj, { num: 7, lon: 151.2, lat: -33.99, boxX: 995, boxY: 590, boxW: 380, color: '#7c3aed', title: '7. BOTANY BAY, AUSTRALIA (1788–1868)', sub: '162,000 convicts &amp; Tolpuddle unionists displace Eora clan' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

// ============================================================================
// MAP 4: Part 4 — Britain in the 20th Century (c1900–Present)
// ============================================================================
function buildMap4() {
  const mapId = 'me4';
  const proj = d3Geo
    .geoNaturalEarth1()
    .center([8, 6])
    .scale(265)
    .translate([W * 0.5, HEADER_H + MAP_H * 0.52]);

  const routes = [
    renderRouteCurve(proj, [-76.79, 17.99], [0.36, 51.46], '#047857', mapId, -45),
    renderRouteCurve(proj, [32.58, 0.31], [-1.13, 52.63], '#7c3aed', mapId, -35),
    renderRouteCurve(proj, [21.0, 52.2], [-0.02, 52.97], '#1d4ed8', mapId, -28),
    renderRouteCurve(proj, [-1.1, 50.8], [-57.85, -51.7], '#b91c1c', mapId, 30),
  ].join('\n    ');

  const extraBg = `
    ${routes}
    <text x="415" y="455" class="sea-lbl">SOUTH ATLANTIC</text>`;

  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="616" width="365" height="134" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="638" class="leg-hdr">MAP KEY • PART 4 (c1900–PRESENT)</text>
      <circle cx="50" cy="662" r="6" fill="#b91c1c"/>
      <text x="68" y="666" class="leg-item">End of Empire: India (1947), Suez (1956), Ghana &amp; Kenya</text>
      <circle cx="50" cy="686" r="6" fill="#047857"/>
      <text x="68" y="690" class="leg-item">Windrush (1948), Uganda Asians (1972) &amp; Commonwealth</text>
      <circle cx="50" cy="710" r="6" fill="#1d4ed8"/>
      <text x="68" y="714" class="leg-item">Falklands (1982), EEC/EU Entry (1973) &amp; Brexit (2016)</text>
      <text x="38" y="736" class="callout-sub">Natural Earth 1:50m • AQA 8145/2A/C Part 4</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    features: countries50m.features,
    highlightNames: ['India', 'Pakistan', 'Egypt', 'Ghana', 'Kenya', 'Uganda', 'Jamaica', 'Poland', 'Germany', 'China', 'Falkland Is.'],
    eyebrow: 'AQA PAPER 2A ATLAS • PART 4: BRITAIN IN THE 20TH CENTURY',
    title: 'Decolonisation, Windrush, Falklands, Commonwealth & Europe (1945–Present)',
    pillText: 'PART 4 • c1900–PRESENT',
    pillBg: '#0369a1',
    accentLine: '#0369a1',
    footerLeft: 'Two World Wars &amp; 1956 Suez ended imperial rule, while Commonwealth Windrush &amp; Asian migrants plus 1973–2016 EU shifts remade Britain.',
    footerSub: 'Key Nodes: Tilbury/Brixton (1948), Leicester (1972), Boston Lincs (2004+), Accra (1957), Nairobi (1963), Cairo (1956), Stanley/Falklands (1982), Hong Kong (1997).',
    legendHtml,
    extraBg,
    gratStep: [20, 20],
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: 0.36, lat: 51.46, boxX: 24, boxY: 108, boxW: 375, color: '#047857', title: '1. TILBURY, LEICESTER & BOSTON (1948–2004)', sub: 'Windrush NHS crews, Ugandan Asians &amp; Polish EU workers' }),
    renderPinAndCallout(proj, { num: 2, lon: -76.79, lat: 17.99, boxX: 24, boxY: 225, boxW: 335, color: '#047857', title: '2. CARIBBEAN: WINDRUSH GENERATION (1948)', sub: 'RAF veterans &amp; nurses build Brixton, Bristol &amp; Carnival' }),
    renderPinAndCallout(proj, { num: 3, lon: -0.19, lat: 5.56, boxX: 24, boxY: 418, boxW: 365, color: '#b91c1c', title: '3. GHANA (1957) & SUEZ CRISIS (1956)', sub: 'Nasser &amp; Nkrumah trigger Wind of Change exits' }),
    renderPinAndCallout(proj, { num: 4, lon: -57.85, lat: -51.7, boxX: 24, boxY: 515, boxW: 365, color: '#1d4ed8', title: '4. FALKLANDS / ISLAS MALVINAS (1982)', sub: 'Thatcher’s Task Force frees Stanley; 904 lives lost' }),
    renderPinAndCallout(proj, { num: 5, lon: 18.0, lat: 52.2, boxX: 995, boxY: 112, boxW: 380, color: '#1d4ed8', title: '5. EUROPE: EEC (1973), COLD WAR & BREXIT', sub: '1989 Berlin Wall falls; 2004 EU migration; 2016 vote' }),
    renderPinAndCallout(proj, { num: 6, lon: 77.2, lat: 28.6, boxX: 995, boxY: 255, boxW: 380, color: '#b91c1c', title: '6. INDIA & PAKISTAN PARTITION (AUG 1947)', sub: 'Gandhi marches &amp; 1949 Commonwealth Republic model' }),
    renderPinAndCallout(proj, { num: 7, lon: 34.5, lat: 0.5, boxX: 995, boxY: 410, boxW: 380, color: '#7c3aed', title: '7. KENYA (1963) & IDI AMIN’S UGANDA (1972)', sub: 'Kenyatta leads Mau Mau talks; 28,000 Asians fly to UK' }),
    renderPinAndCallout(proj, { num: 8, lon: 114.16, lat: 22.3, boxX: 995, boxY: 560, boxW: 380, color: '#1d4ed8', title: '8. HONG KONG HANDOVER (JULY 1997)', sub: 'Closes formal British colonial rule alongside Commonwealth' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { file: 'era1_conquered_conquerors.svg', svg: buildMap1() },
    { file: 'era2_looking_west.svg', svg: buildMap2() },
    { file: 'era3_expansion_empire.svg', svg: buildMap3() },
    { file: 'era4_britain_20c.svg', svg: buildMap4() },
  ];

  for (const m of maps) {
    const svgPath = path.join(OUT_ATLAS_DIR, m.file);
    const pngPath = path.join(RENDERS_DIR, m.file.replace(/\.svg$/, '.png'));
    const safeSvg = m.svg
      .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
    fs.writeFileSync(svgPath, safeSvg, 'utf8');
    await verifyAndScreenshotSvg(svgPath, pngPath, W);
    console.log(`✅ Verified 0-overlap d3-geo SVG: ${m.file}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
