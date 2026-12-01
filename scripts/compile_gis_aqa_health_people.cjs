/**
 * Deterministic d3-geo GIS Historical Atlas Compiler
 * AQA GCSE (9–1) History Paper 2 Section A (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day (`aqa_health_people`)
 *
 * Compiles 4 1400x840 Chronological Era Atlas SVGs using Natural Earth 1:10m seamless land vectors,
 * verified via Headless Chrome 0-Overlap / 0-Clip Gate (`verifyAndScreenshotSvg`).
 *
 * Outputs:
 *  - public/images/aqa_health_people/atlas/aqa_health_people_era_1_medieval.svg
 *  - public/images/aqa_health_people/atlas/aqa_health_people_era_2_renaissance.svg
 *  - public/images/aqa_health_people/atlas/aqa_health_people_era_3_nineteenth.svg
 *  - public/images/aqa_health_people/atlas/aqa_health_people_era_4_modern.svg
 */

const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_health_people', 'atlas');
const RENDERS_DIR = path.join(
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\ea0aa66f-028e-4922-a94a-44855930614f\\scratch',
  'gis_renders_aqa_health_people',
);

fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
fs.mkdirSync(RENDERS_DIR, { recursive: true });

const landTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'land-10m.json'), 'utf8'),
);
const land10m = rewindForD3(topojson.feature(landTopo10m, landTopo10m.objects.land));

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

function makeBritainProjection() {
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [-7.5, 58.2],
        [3.2, 58.2],
        [-7.5, 49.6],
        [3.2, 49.6],
      ],
    },
  };
  return d3Geo
    .geoConicConformal()
    .parallels([51, 56])
    .rotate([2.2, 0])
    .fitExtent(
      [
        [340, MAP_TOP + 16],
        [W - 340, MAP_BOT - 16],
      ],
      focusBox,
    )
    .clipExtent([
      [-10, MAP_TOP - 10],
      [W + 10, MAP_BOT + 10],
    ]);
}

function makeEuropeMedProjection(lonMin, latMin, lonMax, latMax, centerLon = 15, parallels = [36, 52]) {
  const focusBox = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [
        [lonMin, latMax],
        [lonMax, latMax],
        [lonMin, latMin],
        [lonMax, latMin],
      ],
    },
  };
  return d3Geo
    .geoConicConformal()
    .parallels(parallels)
    .rotate([-centerLon, 0])
    .fitExtent(
      [
        [30, MAP_TOP + 16],
        [W - 30, MAP_BOT - 16],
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

function renderBaseCanvas({ mapId, proj, eyebrow, title, pillText, footerLeft, footerSub, legendHtml, gratStep = [4, 4] }) {
  const pathGen = d3Geo.geoPath(proj);
  const landPathD = cleanPath(pathGen(land10m), 0.45);
  const frameClipId = `frame_${mapId}`;
  const graticule = d3Geo.geoGraticule().step(gratStep)();
  const gratD = cleanPath(pathGen(graticule), 0.8);

  return {
    openSvg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <style type="text/css"><![CDATA[
      svg, svg g { opacity: 1 !important; }
      .hdr-eyebrow { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 800; fill: #fbbf24; letter-spacing: 1.4px; text-transform: uppercase; }
      .hdr-title { font-family: Georgia, 'Times New Roman', serif; font-size: 20.5px; font-weight: 700; fill: #ffffff; }
      .hdr-pill { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.5px; font-weight: 800; fill: #fef3c7; letter-spacing: 1px; }
      .sea-lbl { font-family: Georgia, 'Times New Roman', serif; font-size: 12.2px; font-style: italic; font-weight: 700; fill: #0369a1; letter-spacing: 1.3px; paint-order: stroke fill; stroke: rgba(219,234,254,0.95); stroke-width: 3.5px; }
      .city-lbl { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.6px; font-weight: 800; fill: #0f172a; paint-order: stroke fill; stroke: rgba(255,255,255,0.97); stroke-width: 3.5px; }
      .callout-title { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 900; }
      .callout-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.6px; font-weight: 600; fill: #1e293b; }
      .pin-num { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 11.2px; font-weight: 900; fill: #ffffff; text-anchor: middle; dominant-baseline: central; }
      .ftr-badge { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.5px; font-weight: 900; fill: #0f172a; letter-spacing: 1.1px; }
      .ftr-main { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 12px; font-weight: 700; fill: #f8fafc; }
      .ftr-sub { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.4px; font-weight: 500; fill: #cbd5e1; }
      .leg-hdr { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 10.2px; font-weight: 900; fill: #0f172a; letter-spacing: 0.9px; text-transform: uppercase; }
      .leg-item { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; font-size: 9.8px; font-weight: 700; fill: #1e293b; }
    ]]></style>
    <clipPath id="${frameClipId}"><rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    <marker id="arr_red_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b91c1c"/>
    </marker>
    <marker id="arr_blue_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
    </marker>
    <marker id="arr_teal_${mapId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#047857"/>
    </marker>
  </defs>

  <rect x="0" y="${MAP_TOP}" width="${W}" height="${MAP_BOT - MAP_TOP}" fill="#dbeafe"/>
  <g clip-path="url(#${frameClipId})">
    <path d="${gratD}" fill="none" stroke="#bfdbfe" stroke-width="0.85" stroke-dasharray="3,4"/>
    <path d="${landPathD}" fill="#ede9dd" stroke="#64748b" stroke-width="1.15" stroke-linejoin="round"/>`,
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
  <text x="96" y="${MAP_BOT + 30}" text-anchor="middle" class="ftr-badge">AQA 8145/2A/A</text>
  <text x="184" y="${MAP_BOT + 28}" class="ftr-main">${esc(footerLeft)}</text>
  <text x="184" y="${MAP_BOT + 49}" class="ftr-sub">${esc(footerSub)}</text>
</svg>`,
  };
}

function renderPinAndCallout(proj, { num, lon, lat, boxX, boxY, boxW, boxH = 48, color, title, sub }) {
  const [px, py] = proj([lon, lat]);
  const nearX = Math.max(boxX, Math.min(boxX + boxW, px));
  const nearY = Math.max(boxY, Math.min(boxY + boxH, py));
  return `
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${color}" stroke-width="2.0" stroke-dasharray="4,2.5"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="${color}" stroke="#ffffff" stroke-width="2.1" data-check-box="1"/>
    <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="pin-num">${num}</text>
    <g data-check-box="1">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="6" fill="#ffffff" stroke="${color}" stroke-width="2"/>
      <rect x="${boxX}" y="${boxY}" width="6" height="${boxH}" rx="3" fill="${color}"/>
      <text x="${boxX + 14}" y="${boxY + 19}" class="callout-title" fill="${color}">${esc(title)}</text>
      <text x="${boxX + 14}" y="${boxY + 36}" class="callout-sub">${esc(sub)}</text>
    </g>`;
}

// ============================================================================
// MAP 1: Medieval Medicine, Islamic Learning & Black Death Routes (c1000–c1500)
// ============================================================================
function buildMap1() {
  const mapId = 'hp1';
  const proj = makeEuropeMedProjection(-9.0, 29.0, 47.0, 56.5, 18.0, [34, 52]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="335" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 1 (c1000–c1500)</text>
      <line x1="38" y1="664" x2="72" y2="664" stroke="#047857" stroke-width="3" stroke-dasharray="6,3"/>
      <text x="82" y="668" class="leg-item">Islamic Texts Translated to Europe</text>
      <line x1="38" y1="690" x2="72" y2="690" stroke="#b91c1c" stroke-width="3"/>
      <text x="82" y="694" class="leg-item">Black Death Spread Route (1347–1349)</text>
      <circle cx="55" cy="716" r="6" fill="#1d4ed8"/>
      <text x="82" y="720" class="leg-item">English Monastic &amp; Surgical Centres</text>
      <text x="38" y="741" class="callout-sub">Natural Earth 1:10m Coastlines • AQA 8145/2A/A</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 1: MEDICINE STANDS STILL',
    title: 'Islamic Scholarship, English Medicine & the Black Death (c1000–c1500)',
    pillText: 'ERA 1 • c1000–c1500',
    footerLeft: 'Communication & War: Islamic hospitals preserved Greek texts; trade ships carried the 1348 plague.',
    footerSub: 'Key Sites: Baghdad (Rhazes/Avicenna), Córdoba (Abulcasis), Salerno/Toledo, Melcombe Regis, Canterbury & London.',
    legendHtml,
    gratStep: [8, 8],
  });

  const islamicRoute = renderPolyLine(
    proj,
    [[44.37, 33.31], [31.24, 30.04], [14.77, 40.68], [-4.78, 37.88], [-4.02, 39.86], [2.35, 48.86], [-1.26, 51.75]],
    '#047857',
    3.0,
    '7,4',
    `arr_teal_${mapId}`,
  );
  const plagueRoute = renderPolyLine(
    proj,
    [[35.38, 45.03], [28.98, 41.01], [15.55, 38.19], [5.37, 43.30], [-2.45, 50.61], [-0.12, 51.51]],
    '#b91c1c',
    3.0,
    '',
    `arr_red_${mapId}`,
  );

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: 44.37, lat: 33.31, boxX: 990, boxY: 590, boxW: 382, color: '#047857', title: '1. BAGHDAD: RHAZES & AVICENNA', sub: 'Bimaristan hospitals; smallpox vs measles; Canon of Medicine' }),
    renderPinAndCallout(proj, { num: 2, lon: -4.78, lat: 37.88, boxX: 24, boxY: 485, boxW: 335, color: '#047857', title: '2. CÓRDOBA & TOLEDO (SPAIN)', sub: 'Abulcasis’s 200 surgical tools & Latin translation centres' }),
    renderPinAndCallout(proj, { num: 3, lon: 14.77, lat: 40.68, boxX: 990, boxY: 465, boxW: 382, color: '#1d4ed8', title: '3. SALERNO & MONTPELLIER', sub: 'European medical schools adopting Islamic & Galenic books' }),
    renderPinAndCallout(proj, { num: 4, lon: -2.45, lat: 50.61, boxX: 24, boxY: 340, boxW: 335, color: '#b91c1c', title: '4. MELCOMBE REGIS (JUNE 1348)', sub: 'Black Death reaches England; kills 30–40% by 1350' }),
    renderPinAndCallout(proj, { num: 5, lon: 1.08, lat: 51.28, boxX: 990, boxY: 110, boxW: 382, color: '#1d4ed8', title: '5. CANTERBURY & LONDON', sub: '1165 monastic waterworks, St Bart’s & John of Arderne' }),
    renderPinAndCallout(proj, { num: 6, lon: -1.08, lat: 53.96, boxX: 24, boxY: 95, boxW: 335, color: '#7c3aed', title: '6. YORK & NEWARK (ENGLAND)', sub: 'St Leonard’s Hospital & Arderne’s Practica surgery' }),
  ].join('\n');

  return base.openSvg + islamicRoute + plagueRoute + pins + base.closeSvg;
}

// ============================================================================
// MAP 2: Renaissance & 18th-Century Britain & Europe (c1500–c1800)
// ============================================================================
function buildMap2() {
  const mapId = 'hp2';
  const proj = makeEuropeMedProjection(-7.5, 43.0, 18.0, 56.8, 4.5, [46, 54]);
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="335" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 2 (c1500–c1800)</text>
      <line x1="38" y1="664" x2="72" y2="664" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="6,3"/>
      <text x="82" y="668" class="leg-item">Renaissance Ideas Flowing to Britain</text>
      <circle cx="55" cy="692" r="6" fill="#047857"/>
      <text x="82" y="696" class="leg-item">Enlightenment &amp; Vaccination Centres</text>
      <circle cx="55" cy="718" r="6" fill="#b91c1c"/>
      <text x="82" y="722" class="leg-item">1665 Plague &amp; Voluntary Hospitals</text>
      <text x="38" y="741" class="callout-sub">Natural Earth 1:10m Coastlines • AQA 8145/2A/A</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 2: THE BEGINNINGS OF CHANGE',
    title: 'Renaissance Anatomy, Voluntary Hospitals & Jenner’s Vaccine (c1500–c1800)',
    pillText: 'ERA 2 • c1500–c1800',
    footerLeft: 'Scientific Method & Print: Padua’s anatomy and Paris’s battlefield surgery reshaped British medicine.',
    footerSub: 'Key Sites: Padua (Vesalius/Harvey), Paris (Paré), London (1665 Plague, Coram, Hunter) & Berkeley (Jenner 1796).',
    legendHtml,
    gratStep: [4, 4],
  });

  const ideasRoute = renderPolyLine(
    proj,
    [[11.88, 45.41], [7.59, 47.56], [2.35, 48.86], [-0.12, 51.51], [-2.46, 51.69]],
    '#1d4ed8',
    3.0,
    '7,4',
    `arr_blue_${mapId}`,
  );

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: 11.88, lat: 45.41, boxX: 990, boxY: 600, boxW: 382, color: '#1d4ed8', title: '1. PADUA, ITALY (1543 & 1600)', sub: 'Vesalius’s Fabrica dissections; Harvey studies vein valves' }),
    renderPinAndCallout(proj, { num: 2, lon: 2.35, lat: 48.86, boxX: 990, boxY: 470, boxW: 382, color: '#b45309', title: '2. PARIS & NORTHERN ITALY (1536–75)', sub: 'Ambroise Paré replaces boiling oil & cautery with ligatures' }),
    renderPinAndCallout(proj, { num: 3, lon: -0.12, lat: 51.51, boxX: 990, boxY: 115, boxW: 382, color: '#b91c1c', title: '3. LONDON: PLAGUE, CORAM & HUNTER', sub: '1665 Great Plague, Foundling Hospital (1741) & Hunterian Museum' }),
    renderPinAndCallout(proj, { num: 4, lon: -2.46, lat: 51.69, boxX: 24, boxY: 360, boxW: 335, color: '#047857', title: '4. BERKELEY, GLOUCESTERSHIRE', sub: 'Edward Jenner tests cowpox vaccination on James Phipps (1796)' }),
    renderPinAndCallout(proj, { num: 5, lon: -3.19, lat: 55.95, boxX: 24, boxY: 100, boxW: 335, color: '#7c3aed', title: '5. EDINBURGH MEDICAL SCHOOL', sub: 'Leading 18th-century British centre for anatomy & clinical study' }),
  ].join('\n');

  return base.openSvg + ideasRoute + pins + base.closeSvg;
}

// ============================================================================
// MAP 3: 19th-Century Revolution in Medicine & Public Health (c1800–c1900)
// ============================================================================
function buildMap3() {
  const mapId = 'hp3';
  const proj = makeBritainProjection();
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="320" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 3 (c1800–c1900)</text>
      <circle cx="52" cy="668" r="6" fill="#1d4ed8"/>
      <text x="72" y="672" class="leg-item">Scottish Surgical Breakthroughs</text>
      <circle cx="52" cy="694" r="6" fill="#b91c1c"/>
      <text x="72" y="698" class="leg-item">Industrial Overcrowding &amp; Cholera</text>
      <circle cx="52" cy="720" r="6" fill="#047857"/>
      <text x="72" y="724" class="leg-item">Soho 1854, Sewers &amp; 1875 Reform</text>
      <text x="38" y="741" class="callout-sub">Natural Earth 1:10m Coastlines • AQA 8145/2A/A</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 3: A REVOLUTION IN MEDICINE',
    title: 'Anaesthetics, Antiseptics, Cholera & Sanitary Reform in Britain (c1800–c1900)',
    pillText: 'ERA 3 • c1800–c1900',
    footerLeft: 'Science & Government: Scottish surgical breakthroughs met London’s sanitary revolution to end laissez-faire.',
    footerSub: 'Key Sites: Edinburgh (Simpson 1847), Glasgow (Lister 1865), Sunderland (1831), Manchester/Leeds & Soho/Thames.',
    legendHtml,
    gratStep: [2, 2],
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -3.19, lat: 55.95, boxX: 990, boxY: 110, boxW: 382, color: '#1d4ed8', title: '1. EDINBURGH: SIMPSON (1847)', sub: 'James Simpson discovers chloroform; ends surgical agony' }),
    renderPinAndCallout(proj, { num: 2, lon: -4.25, lat: 55.86, boxX: 24, boxY: 110, boxW: 335, color: '#1d4ed8', title: '2. GLASGOW: JOSEPH LISTER (1865)', sub: 'Carbolic acid antiseptic surgery slashes ward deaths 46%→15%' }),
    renderPinAndCallout(proj, { num: 3, lon: -1.38, lat: 54.91, boxX: 990, boxY: 250, boxW: 382, color: '#b91c1c', title: '3. SUNDERLAND & NEWCASTLE (1831)', sub: 'First British cholera epidemic arrives; Hannah Greener dies 1848' }),
    renderPinAndCallout(proj, { num: 4, lon: -2.24, lat: 53.48, boxX: 24, boxY: 310, boxW: 335, color: '#b91c1c', title: '4. MANCHESTER & LEEDS SLUMS', sub: 'Back-to-back housing studied in Chadwick’s 1842 Sanitary Report' }),
    renderPinAndCallout(proj, { num: 5, lon: -0.13, lat: 51.51, boxX: 990, boxY: 510, boxW: 382, color: '#047857', title: '5. SOHO & RIVER THAMES, LONDON', sub: 'Snow’s Broad Street pump (1854), Great Stink (1858) & Bazalgette sewers' }),
    renderPinAndCallout(proj, { num: 6, lon: -1.89, lat: 52.48, boxX: 24, boxY: 470, boxW: 335, color: '#047857', title: '6. BIRMINGHAM & 1875 ACT', sub: 'Compulsory 1875 Public Health Act forces councils to clean cities' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

// ============================================================================
// MAP 4: Modern Medicine, War, Welfare Surveys & the NHS (c1900–Present)
// ============================================================================
function buildMap4() {
  const mapId = 'hp4';
  const proj = makeBritainProjection();
  const legendHtml = `
    <g data-check-box="1">
      <rect x="24" y="620" width="320" height="132" rx="7" fill="rgba(255,255,255,0.96)" stroke="#0f172a" stroke-width="1.6"/>
      <text x="38" y="642" class="leg-hdr">MAP KEY • PART 4 (c1900–PRESENT)</text>
      <circle cx="52" cy="668" r="6" fill="#047857"/>
      <text x="72" y="672" class="leg-item">Penicillin, DNA &amp; High-Tech Medicine</text>
      <circle cx="52" cy="694" r="6" fill="#b91c1c"/>
      <text x="72" y="698" class="leg-item">WWI &amp; WWII Specialist Surgical Units</text>
      <circle cx="52" cy="720" r="6" fill="#1d4ed8"/>
      <text x="72" y="724" class="leg-item">Poverty Surveys &amp; Birth of the NHS</text>
      <text x="38" y="741" class="callout-sub">Natural Earth 1:10m Coastlines • AQA 8145/2A/A</text>
    </g>`;

  const base = renderBaseCanvas({
    mapId,
    proj,
    eyebrow: 'AQA PAPER 2A ATLAS • PART 4: MODERN MEDICINE',
    title: 'Penicillin, Wartime Surgery, Welfare Surveys & the NHS (c1900–Present)',
    pillText: 'ERA 4 • c1900–PRESENT',
    footerLeft: 'War, Science & State Welfare: From York poverty surveys and Oxford penicillin to Manchester’s first NHS hospital.',
    footerSub: 'Key Sites: York (Rowntree 1901), Manchester (Park Hospital 1948), Oxford (Florey/Chain), Cambridge (DNA 1953), Sidcup & East Grinstead.',
    legendHtml,
    gratStep: [2, 2],
  });

  const pins = [
    renderPinAndCallout(proj, { num: 1, lon: -3.23, lat: 55.92, boxX: 24, boxY: 110, boxW: 335, color: '#b91c1c', title: '1. CRAIGLOCKHART, EDINBURGH', sub: 'WWI psychiatric hospital treating officers with shell shock' }),
    renderPinAndCallout(proj, { num: 2, lon: -1.08, lat: 53.96, boxX: 990, boxY: 130, boxW: 382, color: '#1d4ed8', title: '2. YORK: ROWNTREE SURVEY (1901)', sub: 'Proved 28% lived in poverty; sparked 1906–11 Liberal Reforms' }),
    renderPinAndCallout(proj, { num: 3, lon: -2.35, lat: 53.46, boxX: 24, boxY: 280, boxW: 335, color: '#1d4ed8', title: '3. PARK HOSPITAL, MANCHESTER', sub: 'Aneurin Bevan launches the NHS free at point of use (5 Jul 1948)' }),
    renderPinAndCallout(proj, { num: 4, lon: 0.12, lat: 52.20, boxX: 990, boxY: 295, boxW: 382, color: '#047857', title: '4. CAMBRIDGE: DNA DOUBLE HELIX', sub: 'Franklin’s X-ray images + Crick & Watson’s 1953 DNA model' }),
    renderPinAndCallout(proj, { num: 5, lon: -1.26, lat: 51.75, boxX: 24, boxY: 455, boxW: 335, color: '#047857', title: '5. OXFORD: FLOREY & CHAIN (1940)', sub: 'Purified Fleming’s 1928 penicillin before US wartime mass production' }),
    renderPinAndCallout(proj, { num: 6, lon: -0.01, lat: 51.13, boxX: 990, boxY: 515, boxW: 382, color: '#b91c1c', title: '6. SIDCUP & EAST GRINSTEAD', sub: 'Gillies (WWI) & McIndoe (WWII Guinea Pig Club) plastic surgery' }),
  ].join('\n');

  return base.openSvg + pins + base.closeSvg;
}

async function main() {
  const maps = [
    { file: 'aqa_health_people_era_1_medieval.svg', svg: buildMap1() },
    { file: 'aqa_health_people_era_2_renaissance.svg', svg: buildMap2() },
    { file: 'aqa_health_people_era_3_nineteenth.svg', svg: buildMap3() },
    { file: 'aqa_health_people_era_4_modern.svg', svg: buildMap4() },
  ];

  for (const m of maps) {
    const svgPath = path.join(OUT_ATLAS_DIR, m.file);
    const pngPath = path.join(RENDERS_DIR, m.file.replace(/\.svg$/, '.png'));
    fs.writeFileSync(svgPath, m.svg, 'utf8');
    await verifyAndScreenshotSvg(svgPath, pngPath, W);
    console.log(`✅ Verified 0-overlap d3-geo SVG: ${m.file}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
