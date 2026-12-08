/**
 * scripts/compile_gis_aqa_power_people.cjs
 *
 * Compiles 4 bespoke, museum-grade d3-geo Natural Earth Historical Atlases for
 * AQA GCSE (9-1) History Paper 2 Section A Option AB (8145/2A/B):
 * Britain: Power and the people: c1170 to the present day.
 *
 *   1. aqa_power_people_era_1_feudalism.svg      (Part 1: Challenging Authority & Feudalism, c1170-1381)
 *   2. aqa_power_people_era_2_royal_authority.svg (Part 2: Challenging Royal Authority, 1536-1783 + Colonial US Inset)
 *   3. aqa_power_people_era_3_reform.svg          (Part 3: Reform and Reformers, 1789-1900)
 *   4. aqa_power_people_era_4_equality.svg        (Part 4: Equality and Rights, 1897-Present)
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

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_power_people', 'atlas');
const RENDERS_DIR =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\36c20233-117b-4fb5-9529-edc74c43b6e0\\scratch\\gis_renders_aqa_power_people';

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const W = 1400;
const H = 840;
const HEADER_H = 82;
const FOOTER_Y = 772;
const MAP_H = FOOTER_Y - HEADER_H;

const world10m = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/countries-10m.json'), 'utf8'));
const countries10m = rewindForD3(topojson.feature(world10m, world10m.objects.countries));

const UK_COUNTRIES = countries10m.features.filter((f) => {
  const n = f.properties && (f.properties.name || f.properties.NAME || f.properties.ADMIN || '');
  return ['United Kingdom', 'Ireland', 'France', 'Belgium', 'Netherlands'].includes(n);
});

const US_COUNTRIES = countries10m.features.filter((f) => {
  const n = f.properties && (f.properties.name || f.properties.NAME || f.properties.ADMIN || '');
  return ['United States of America', 'Canada'].includes(n);
});

const BRITAIN_SUBUNITS = [];

function makeBritainProjection() {
  return d3Geo
    .geoMercator()
    .center([-2.3, 53.75])
    .scale(3150)
    .translate([W * 0.5, HEADER_H + MAP_H * 0.46]);
}

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, gratStep = [2, 2] }) {
  const geoPath = d3Geo.geoPath(proj);
  const graticule = d3Geo.geoGraticule().step(gratStep)();
  const britainClipId = `clip-map-${mapId}`;

  const landPaths = UK_COUNTRIES.map((f) => {
    const n = f.properties && (f.properties.name || f.properties.NAME || f.properties.ADMIN || '');
    const isBritain = n === 'United Kingdom';
    const d = cleanPath(geoPath(f), 0.5);
    if (!d) return '';
    return `<path d="${d}" fill="${isBritain ? '#fdfcf7' : '#e8e4d8'}" stroke="${isBritain ? '#64748b' : '#94a3b8'}" stroke-width="${isBritain ? '1.35' : '0.8'}"/>`;
  }).join('\n    ');

  const subunitPaths = BRITAIN_SUBUNITS.map((f) => {
    const d = cleanPath(geoPath(f), 0.5);
    if (!d) return '';
    return `<path d="${d}" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="3,2"/>`;
  }).join('\n    ');

  const gratPath = cleanPath(geoPath(graticule), 1);

  const openSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title.replace(/"/g, '&quot;')}">
  <defs>
    <clipPath id="${britainClipId}">
      <rect x="0" y="${HEADER_H}" width="${W}" height="${MAP_H}"/>
    </clipPath>
    <linearGradient id="seaGrad-${mapId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#dbeafe"/>
      <stop offset="100%" stop-color="#c7dcf0"/>
    </linearGradient>
    <filter id="cardShadow-${mapId}" x="-8%" y="-8%" width="116%" height="120%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.14"/>
    </filter>
    <style>
      svg, svg g { opacity: 1 !important; }
      .hdr-eye { font: 700 11px/1 'Inter', system-ui, sans-serif; letter-spacing: 0.14em; fill: #93c5fd; text-transform: uppercase; }
      .hdr-title { font: 700 22px/1.15 'Georgia', serif; fill: #ffffff; }
      .pill-txt { font: 800 12px/1 'Inter', system-ui, sans-serif; letter-spacing: 0.08em; fill: #ffffff; text-anchor: middle; }
      .ftr-main { font: 700 14px/1.2 'Georgia', serif; fill: #f8fafc; }
      .ftr-sub { font: 500 11.5px/1.2 'Inter', system-ui, sans-serif; fill: #cbd5e1; }
      .callout-title { font: 800 11.5px/1.15 'Inter', system-ui, sans-serif; fill: #0f172a; }
      .callout-sub { font: 500 10.5px/1.2 'Inter', system-ui, sans-serif; fill: #334155; }
      .leg-hdr { font: 800 11px/1 'Inter', system-ui, sans-serif; letter-spacing: 0.08em; fill: #0f172a; }
      .leg-item { font: 600 11px/1 'Inter', system-ui, sans-serif; fill: #1e293b; }
      .sea-lbl { font: italic 700 13px/1 'Georgia', serif; fill: #475569; letter-spacing: 0.16em; opacity: 0.72; }
      .pin-num { font: 800 11px/1 'Inter', system-ui, sans-serif; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
    </style>
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="#f8fafc"/>
  <rect x="0" y="0" width="${W}" height="${HEADER_H}" fill="#0f172a"/>
  <rect x="0" y="${HEADER_H - 4}" width="${W}" height="4" fill="#b91c1c"/>
  <text x="24" y="29" class="hdr-eye">${eyebrow}</text>
  <text x="24" y="61" class="hdr-title">${title}</text>
  <rect x="1150" y="22" width="226" height="34" rx="17" fill="#b91c1c"/>
  <text x="1263" y="43" class="pill-txt">${pillText}</text>

  <g clip-path="url(#${britainClipId})">
    <rect x="0" y="${HEADER_H}" width="${W}" height="${MAP_H}" fill="url(#seaGrad-${mapId})"/>
    <path d="${gratPath}" fill="none" stroke="#93c5fd" stroke-width="0.6" stroke-opacity="0.45"/>
    ${landPaths}
    ${subunitPaths}
    <text x="470" y="210" class="sea-lbl">NORTH SEA</text>
    <text x="430" y="695" class="sea-lbl">ENGLISH CHANNEL</text>
  </g>
`;

  const closeSvg = `
  ${legendHtml}
  <rect x="0" y="${FOOTER_Y}" width="${W}" height="${H - FOOTER_Y}" fill="#0f172a"/>
  <text x="24" y="${FOOTER_Y + 27}" class="ftr-main">${footerLeft}</text>
  <text x="24" y="${FOOTER_Y + 49}" class="ftr-sub">${footerSub}</text>
</svg>`;

  return { openSvg, closeSvg };
}

function renderPinAndCallout(proj, { num, lon, lat, boxX, boxY, boxW = 340, color = '#b91c1c', title, sub }) {
  const pt = proj([lon, lat]);
  if (!pt) return '';
  const [px, py] = pt;
  const anchorX = boxX + boxW < px ? boxX + boxW : boxX > px ? boxX : px;
  const anchorY = boxY + 26;

  return `
  <g>
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${anchorX.toFixed(1)}" y2="${anchorY.toFixed(1)}" stroke="${color}" stroke-width="1.9" stroke-dasharray="4,3"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10.5" fill="${color}" stroke="#ffffff" stroke-width="2"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1" filter="url(#cardShadow-${num})">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="52" rx="7" fill="rgba(255,255,255,0.97)" stroke="${color}" stroke-width="1.8"/>
      <rect x="${boxX}" y="${boxY}" width="6" height="52" rx="2" fill="${color}"/>
      <text x="${boxX + 15}" y="${boxY + 21}" class="callout-title">${title}</text>
      <text x="${boxX + 15}" y="${boxY + 39}" class="callout-sub">${sub}</text>
    </g>
  </g>`;
}

// ============================================================================
// MAP 1: Part 1 — Challenging Authority and Feudalism (c1170–1381)
// ============================================================================
function buildMap1() {
  const mapId = 'pp1';
  const proj = makeBritainProjection();
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="330" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 1 (c1170–1381)</text>
      <circle cx="52" cy="668" r="6" fill="#b91c1c"/>
      <text x="72" y="672" class="leg-item">1215 Runnymede &amp; Barons’ Wars</text>
      <circle cx="52" cy="694" r="6" fill="#1d4ed8"/>
      <text x="72" y="698" class="leg-item">De Montfort &amp; Origins of Parliament (1258–65)</text>
      <circle cx="52" cy="720" r="6" fill="#047857"/>
      <text x="72" y="724" class="leg-item">Peasants’ Revolt Marches on London (1381)</text>
      <text x="38" y="741" class="callout-sub">Natural Earth 1:10m Coastlines • AQA 8145/2A/B</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 1: CHALLENGING AUTHORITY & FEUDALISM',
    title: 'Baronial Charters, Early Parliaments & the 1381 Peasants’ Revolt (c1170–1381)',
    pillText: 'PART 1 • c1170–1381',
    footerLeft: 'From Feudalism to Early Representation: Runnymede (1215), Oxford (1258), Lewes/Evesham (1264–65) & London (1381).',
    footerSub: 'Key Flashpoints: Canterbury (Becket 1170), Lincoln (1217), Runnymede (1215), Oxford (1258), Lewes (1264), Evesham (1265), Kent/London (1381).',
    legendHtml,
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -0.54, lat: 53.23, boxX: 985, boxY: 115, boxW: 390, color: '#b91c1c', title: '1. LINCOLN CASTLE & CATHEDRAL (1217)', sub: 'Royalists defeat Prince Louis; Magna Carta copy preserved' }),
    renderPinAndCallout(proj, { num: 2, lon: -1.95, lat: 52.09, boxX: 24, boxY: 130, boxW: 355, color: '#1d4ed8', title: '2. EVESHAM: AUGUST 1265', sub: 'Prince Edward defeats and kills Simon de Montfort' }),
    renderPinAndCallout(proj, { num: 3, lon: -1.26, lat: 51.75, boxX: 24, boxY: 295, boxW: 355, color: '#1d4ed8', title: '3. OXFORD & WESTMINSTER (1258–65)', sub: 'Provisions of Oxford & Montfort’s Commons of 1265' }),
    renderPinAndCallout(proj, { num: 4, lon: -0.56, lat: 51.44, boxX: 24, boxY: 465, boxW: 355, color: '#b91c1c', title: '4. RUNNYMEDE, SURREY (JUNE 1215)', sub: 'Barons force King John to seal Magna Carta beside Thames' }),
    renderPinAndCallout(proj, { num: 5, lon: 0.52, lat: 51.27, boxX: 985, boxY: 295, boxW: 390, color: '#047857', title: '5. MAIDSTONE, BRENTWOOD & SMITHFIELD', sub: 'Wat Tyler & John Ball lead 1381 Peasants’ Revolt to London' }),
    renderPinAndCallout(proj, { num: 6, lon: 0.01, lat: 50.87, boxX: 985, boxY: 475, boxW: 390, color: '#1d4ed8', title: '6. BATTLE OF LEWES (MAY 1264)', sub: 'Barons capture Henry III, opening way to 1265 Parliament' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: Part 2 — Challenging Royal Authority (1536–1783) + 13 Colonies Inset
// ============================================================================
function buildMap2() {
  const mapId = 'pp2';
  const proj = makeBritainProjection();

  const insetX = 24;
  const insetY = 104;
  const insetW = 355;
  const insetH = 270;
  const insetProj = d3Geo
    .geoMercator()
    .center([-74.2, 41.0])
    .scale(1380)
    .translate([insetX + insetW * 0.5, insetY + insetH * 0.54]);
  const insetPath = d3Geo.geoPath(insetProj);
  const insetStates = US_COUNTRIES.map((f) => {
    const d = cleanPath(insetPath(f), 0.7);
    if (!d) return '';
    const n = f.properties && (f.properties.name || '');
    const isUS = n === 'United States of America';
    return `<path d="${d}" fill="${isUS ? '#fef3c7' : '#e2e8f0'}" stroke="#92400e" stroke-width="0.95"/>`;
  }).join('\n      ');

  const ptBoston = insetProj([-71.06, 42.36]);
  const ptPhila = insetProj([-75.16, 39.95]);

  const colonialInset = `
  <g>
    <clipPath id="clip-us-inset">
      <rect x="${insetX}" y="${insetY}" width="${insetW}" height="${insetH}" rx="8"/>
    </clipPath>
    <rect x="${insetX}" y="${insetY}" width="${insetW}" height="${insetH}" rx="8" fill="#dbeafe" stroke="#0f172a" stroke-width="2" filter="url(#cardShadow-2)"/>
    <g clip-path="url(#clip-us-inset)">
      ${insetStates}
      <circle cx="${ptBoston[0].toFixed(1)}" cy="${ptBoston[1].toFixed(1)}" r="7" fill="#7c3aed" stroke="#ffffff" stroke-width="1.8"/>
      <circle cx="${ptPhila[0].toFixed(1)}" cy="${ptPhila[1].toFixed(1)}" r="7" fill="#7c3aed" stroke="#ffffff" stroke-width="1.8"/>
      <text x="${(ptBoston[0] - 8).toFixed(1)}" y="${(ptBoston[1] + 4).toFixed(1)}" text-anchor="end" class="callout-title">BOSTON (1770–73)</text>
      <text x="${(ptPhila[0] + 11).toFixed(1)}" y="${(ptPhila[1] + 15).toFixed(1)}" class="callout-title">PHILADELPHIA (1776)</text>
    </g>
    <rect x="${insetX}" y="${insetY}" width="${insetW}" height="28" rx="6" fill="#0f172a"/>
    <text x="${insetX + 12}" y="${insetY + 18}" style="font:800 10.5px/1 'Inter',sans-serif;fill:#fde68a;letter-spacing:0.06em;">TRANSATLANTIC INSET: 13 COLONIES (1765–1783)</text>
    <g data-check-box="1">
      <rect x="${insetX}" y="${insetY + insetH + 8}" width="${insetW}" height="52" rx="7" fill="rgba(255,255,255,0.97)" stroke="#7c3aed" stroke-width="1.8"/>
      <rect x="${insetX}" y="${insetY + insetH + 8}" width="6" height="52" rx="2" fill="#7c3aed"/>
      <text x="${insetX + 15}" y="${insetY + insetH + 29}" class="callout-title">5. BOSTON &amp; PHILADELPHIA (1765–1783)</text>
      <text x="${insetX + 15}" y="${insetY + insetH + 47}" class="callout-sub">"No taxation without representation" sparks 1776 independence</text>
    </g>
  </g>`;

  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="355" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 2 (1536–1783)</text>
      <circle cx="52" cy="668" r="6" fill="#b91c1c"/>
      <text x="72" y="672" class="leg-item">1536 Pilgrimage of Grace (Northern Counties)</text>
      <circle cx="52" cy="694" r="6" fill="#1d4ed8"/>
      <text x="72" y="698" class="leg-item">English Civil War, Putney &amp; Trial (1642–60)</text>
      <circle cx="52" cy="720" r="6" fill="#7c3aed"/>
      <text x="72" y="724" class="leg-item">American Colonies &amp; Representation (1765–83)</text>
      <text x="38" y="741" class="callout-sub">Natural Earth Coastlines &amp; Colonial Inset • AQA 8145/2A/B</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 2: CHALLENGING ROYAL AUTHORITY',
    title: 'The Pilgrimage of Grace, English Revolution & American Colonies (1536–1783)',
    pillText: 'PART 2 • 1536–1783',
    footerLeft: 'Absolutism Under Challenge: Yorkshire monasteries (1536), Naseby & Whitehall (1645–49) and the American Colonies (1765–83).',
    footerSub: 'Key Sites: Louth & York (1536), Naseby (1645), Putney & Whitehall (1647–49), Boston & Philadelphia (inset).',
    legendHtml,
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -1.08, lat: 53.96, boxX: 985, boxY: 115, boxW: 390, color: '#b91c1c', title: '1. YORK & PONTEFRACT (1536)', sub: 'Robert Aske leads 30,000 northern rebels against Henry VIII' }),
    renderPinAndCallout(proj, { num: 2, lon: 0.0, lat: 53.37, boxX: 985, boxY: 270, boxW: 390, color: '#b91c1c', title: '2. LOUTH, LINCOLNSHIRE (OCT 1536)', sub: 'Parishioners protest monastic closures & Crown taxation' }),
    renderPinAndCallout(proj, { num: 3, lon: -0.99, lat: 52.39, boxX: 985, boxY: 430, boxW: 390, color: '#1d4ed8', title: '3. BATTLE OF NASEBY (JUNE 1645)', sub: 'New Model Army breaks Charles I with disciplined radical troops' }),
    renderPinAndCallout(proj, { num: 4, lon: -0.18, lat: 51.49, boxX: 985, boxY: 590, boxW: 390, color: '#1d4ed8', title: '4. PUTNEY & WHITEHALL, LONDON', sub: '1647 Army Debates, 1649 Charles I execution & Commonwealth' }),
  ].join('\n');

  return base.openSvg + colonialInset + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: Part 3 — Reform and Reformers (1789–1900)
// ============================================================================
function buildMap3() {
  const mapId = 'pp3';
  const proj = makeBritainProjection();
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="340" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 3 (1789–1900)</text>
      <circle cx="52" cy="668" r="6" fill="#b91c1c"/>
      <text x="72" y="672" class="leg-item">Franchise Reform, Peterloo &amp; Bristol (1819–32)</text>
      <circle cx="52" cy="694" r="6" fill="#1d4ed8"/>
      <text x="72" y="698" class="leg-item">Chartism, Newport &amp; Mass Petitions (1838–48)</text>
      <circle cx="52" cy="720" r="6" fill="#047857"/>
      <text x="72" y="724" class="leg-item">Abolition, Tolpuddle &amp; New Unionism (1834–89)</text>
      <text x="38" y="741" class="callout-sub">Natural Earth 1:10m Coastlines • AQA 8145/2A/B</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 3: REFORM AND REFORMERS',
    title: 'Radical Protest, Chartism, Campaign Groups & Early Trade Unions (1789–1900)',
    pillText: 'PART 3 • 1789–1900',
    footerLeft: 'Industrial Protest & Organised Reform: Manchester, Bristol, Newport, Tolpuddle and London’s East End transformed representation.',
    footerSub: 'Key Sites: Manchester (1819/1838), Leeds/Yorkshire (Factory Act), Newport (1839), Bristol (1831), Tolpuddle (1834), London (1848/1888–89).',
    legendHtml,
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -2.24, lat: 53.48, boxX: 24, boxY: 115, boxW: 365, color: '#b91c1c', title: '1. MANCHESTER: PETERLOO & LEAGUE', sub: '1819 Peterloo Massacre & 1838 Anti-Corn Law League HQ' }),
    renderPinAndCallout(proj, { num: 2, lon: -1.55, lat: 53.80, boxX: 985, boxY: 120, boxW: 390, color: '#047857', title: '2. BRADFORD & LEEDS TEXTILE BELT', sub: 'Richard Oastler & Lord Shaftesbury lead 1833 Factory campaign' }),
    renderPinAndCallout(proj, { num: 3, lon: -2.99, lat: 51.59, boxX: 24, boxY: 270, boxW: 365, color: '#1d4ed8', title: '3. NEWPORT WESTGATE RISING (1839)', sub: '22 Chartists killed marching for the Six Points Charter' }),
    renderPinAndCallout(proj, { num: 4, lon: -2.59, lat: 51.45, boxX: 24, boxY: 425, boxW: 365, color: '#b91c1c', title: '4. BRISTOL REFORM RIOTS (1831)', sub: 'Queen Square burned after Lords reject Second Reform Bill' }),
    renderPinAndCallout(proj, { num: 5, lon: -0.04, lat: 51.51, boxX: 985, boxY: 315, boxW: 390, color: '#047857', title: '5. KENNINGTON, BOW & LONDON DOCKS', sub: '1848 Chartists, 1888 Matchgirls & 1889 Dockers’ Tanner Strike' }),
    renderPinAndCallout(proj, { num: 6, lon: -2.30, lat: 50.75, boxX: 985, boxY: 515, boxW: 390, color: '#047857', title: '6. TOLPUDDLE, DORSET (1834)', sub: 'Six farm labourers transported to Australia for union oaths' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

// ============================================================================
// MAP 4: Part 4 — Equality and Rights (1897–Present)
// ============================================================================
function buildMap4() {
  const mapId = 'pp4';
  const proj = makeBritainProjection();
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="340" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 4 (1897–PRESENT)</text>
      <circle cx="52" cy="668" r="6" fill="#7c3aed"/>
      <text x="72" y="672" class="leg-item">Suffragettes &amp; Women’s Equality (1903–75)</text>
      <circle cx="52" cy="694" r="6" fill="#b91c1c"/>
      <text x="72" y="698" class="leg-item">1926 Strike, Grunwick &amp; 1984–85 Coalfields</text>
      <circle cx="52" cy="720" r="6" fill="#047857"/>
      <text x="72" y="724" class="leg-item">Bristol Boycott, Brixton &amp; Scarman (1948–85)</text>
      <text x="38" y="741" class="callout-sub">Natural Earth 1:10m Coastlines • AQA 8145/2A/B</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 4: EQUALITY AND RIGHTS',
    title: 'Suffrage, Equal Pay, Industrial Confrontation & Minority Rights (1897–Present)',
    pillText: 'PART 4 • 1897–PRESENT',
    footerLeft: 'Modern Democratic Rights: From Pankhurst’s Manchester and 1968 Ford Dagenham to 1984 Yorkshire pits and Brixton 1981.',
    footerSub: 'Key Sites: Manchester (1903), Orgreave (1984), South Wales Pits (1926/84), Dagenham (1968), Bristol (1963), Brixton & Tilbury (1948/81).',
    legendHtml,
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -2.24, lat: 53.48, boxX: 24, boxY: 115, boxW: 365, color: '#7c3aed', title: '1. MANCHESTER: WSPU FOUNDED (1903)', sub: 'Emmeline Pankhurst launches Suffragette direct action' }),
    renderPinAndCallout(proj, { num: 2, lon: -1.36, lat: 53.39, boxX: 985, boxY: 120, boxW: 390, color: '#b91c1c', title: '2. ORGREAVE & NORTHERN COALFIELDS', sub: '1926 Lockout & 1984 Battle of Orgreave shift union law' }),
    renderPinAndCallout(proj, { num: 3, lon: -3.44, lat: 51.62, boxX: 24, boxY: 295, boxW: 365, color: '#b91c1c', title: '3. SOUTH WALES MINING VALLEYS', sub: 'Core of 1926 General Strike & 1984 pit closure resistance' }),
    renderPinAndCallout(proj, { num: 4, lon: -2.59, lat: 51.45, boxX: 24, boxY: 460, boxW: 365, color: '#047857', title: '4. BRISTOL BUS BOYCOTT (1963)', sub: 'Paul Stephenson’s boycott wins first Race Relations Act (1965)' }),
    renderPinAndCallout(proj, { num: 5, lon: 0.14, lat: 51.53, boxX: 985, boxY: 315, boxW: 390, color: '#7c3aed', title: '5. DAGENHAM (1968) & GRUNWICK (1976)', sub: 'Sewing machinists’ strike secures 1970 Equal Pay Act; Desai strike' }),
    renderPinAndCallout(proj, { num: 6, lon: -0.11, lat: 51.46, boxX: 985, boxY: 515, boxW: 390, color: '#047857', title: '6. BRIXTON & TILBURY (1948 & 1981)', sub: 'Empire Windrush (1948); 1981 Uprising & Scarman Report reform' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { file: 'aqa_power_people_era_1_feudalism.svg', svg: buildMap1() },
    { file: 'aqa_power_people_era_2_royal_authority.svg', svg: buildMap2() },
    { file: 'aqa_power_people_era_3_reform.svg', svg: buildMap3() },
    { file: 'aqa_power_people_era_4_equality.svg', svg: buildMap4() },
  ];

  for (const m of maps) {
    const svgPath = path.join(OUT_ATLAS_DIR, m.file);
    const pngPath = path.join(RENDERS_DIR, m.file.replace(/\.svg$/, '.png'));
    const safeSvg = m.svg
      .replace(/filter="url\(#cardShadow-\d+\)"/g, '')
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
