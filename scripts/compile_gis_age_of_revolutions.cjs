/**
 * scripts/compile_gis_age_of_revolutions.cjs
 *
 * Generates two verified d3-geo Natural Earth SVG maps for `age_of_revolutions`:
 *  1. `public/images/age_of_revolutions/maps/aor_enq3_napoleonic_europe_1812_mono.svg` (700x240 monochrome print map)
 *  2. `public/images/age_of_revolutions/maps/aor_era_atlas_revolutions_1789_1928.svg` (1080x740 full-colour Digital Era Atlas)
 */
const fs = require('fs');
const path = require('path');
const h = require('./gis_atlas_helper.cjs');

const { ROOT, d3Geo, topojson, loadWorld50mWith1991Crimea, rewindForD3, cleanPath, verifyAndScreenshotSvg } = h;
const { compileLessonMapBatch } = require('./ks3_lesson_map_renderer.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'age_of_revolutions', 'maps');
const SHOT_DIR = path.join(ROOT, 'temp_qa_screenshots', 'age_of_revolutions_maps');
const PINS_OUT_PATH = path.join(ROOT, 'scripts', 'age_of_revolutions_map_pins.json');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeBoxFeature(lonMin, latMin, lonMax, latMax) {
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMin]);
  for (let i = 0; i <= 24; i++) pts.push([lonMax, latMin + ((latMax - latMin) * i) / 24]);
  for (let i = 24; i >= 0; i--) pts.push([lonMin + ((lonMax - lonMin) * i) / 24, latMax]);
  for (let i = 24; i >= 0; i--) pts.push([lonMin, latMin + ((latMax - latMin) * i) / 24]);
  return { type: 'MultiPoint', coordinates: pts };
}

function buildMonoPrintMap() {
  const W = 700;
  const H = 240;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const franceFeat = rewindForD3(world.featureCountry('France'));
  const bordersMesh = topojson.mesh(world.worldTopo, world.worldTopo.objects.countries, (a, b) => a !== b);

  const rawProj = d3Geo
    .geoMercator()
    .fitExtent(
      [
        [115, 16],
        [W - 42, H - 14],
      ],
      makeBoxFeature(-11, 35, 40, 58),
    );
  const proj = d3Geo
    .geoMercator()
    .scale(rawProj.scale())
    .translate(rawProj.translate())
    .clipExtent([
      [1, 1],
      [W - 1, H - 1],
    ]);
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const franceD = franceFeat ? cleanPath(pathGen(franceFeat)) : '';
  const bordersD = cleanPath(pathGen(bordersMesh));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  // 1812 Moscow Campaign arc
  const moscowRoute = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [
        [2.35, 48.85], // Paris
        [13.4, 52.5],  // Berlin
        [21.0, 52.2],  // Warsaw
        [37.6, 55.75], // Moscow
      ],
    }),
  );

  const pins = [
    {
      lon: -6.0,
      lat: 36.2,
      dx: -8,
      dy: 4,
      anchor: 'end',
      title: 'TRAFALGAR (1805)',
    },
    {
      lon: 2.35,
      lat: 48.85,
      dx: -8,
      dy: 5,
      anchor: 'end',
      title: 'PARIS (1804)',
    },
    {
      lon: 4.4,
      lat: 50.7,
      dx: 0,
      dy: -9,
      anchor: 'middle',
      title: 'WATERLOO (1815)',
    },
    {
      lon: 37.6,
      lat: 55.75,
      dx: -8,
      dy: -7,
      anchor: 'end',
      title: 'MOSCOW (1812)',
    },
    {
      lon: 16.37,
      lat: 48.2,
      dx: 8,
      dy: 12,
      anchor: 'start',
      title: 'CONTINENTAL EUROPE (1805–13)',
    },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      return `
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.0" fill="#000000" stroke="#ffffff" stroke-width="1.4"/>
      <text data-check-box="1" x="${(px + p.dx).toFixed(1)}" y="${(py + p.dy).toFixed(1)}" text-anchor="${p.anchor}" font-family="Inter, Arial, sans-serif" font-size="11.2" font-weight="900" fill="#000000" paint-order="stroke" stroke="#ffffff" stroke-width="3.8" stroke-linejoin="round">${esc(p.title)}</text>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="none"/>
  <path d="${gratD}" fill="none" stroke="#e2e8f0" stroke-width="0.6"/>
  <path d="${landD}" fill="#f1f5f9" stroke="#000000" stroke-width="0.9"/>
  ${franceD ? `<path d="${franceD}" fill="#cbd5e1" stroke="#000000" stroke-width="1.0"/>` : ''}
  <path d="${bordersD}" fill="none" stroke="#64748b" stroke-width="0.45"/>
  <path d="${moscowRoute}" fill="none" stroke="#000000" stroke-width="2.1" stroke-dasharray="5 3"/>
  ${pinMarkup}
</svg>`;

  const outPath = path.join(OUT_DIR, 'aor_enq3_napoleonic_europe_1812_mono.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

function buildColourDigitalAtlas() {
  const W = 1080;
  const H = 740;
  const world = loadWorld50mWith1991Crimea();
  const landFeat = rewindForD3(topojson.feature(world.worldTopo, world.worldTopo.objects.land));
  const bordersMesh = topojson.mesh(world.worldTopo, world.worldTopo.objects.countries, (a, b) => a !== b);

  const rawAtlasProj = d3Geo
    .geoNaturalEarth1()
    .rotate([15, 0])
    .fitExtent(
      [
        [36, 76],
        [W - 36, H - 72],
      ],
      makeBoxFeature(-80, 14, 42, 60),
    );
  const proj = d3Geo
    .geoNaturalEarth1()
    .rotate([15, 0])
    .scale(rawAtlasProj.scale())
    .translate(rawAtlasProj.translate())
    .clipExtent([
      [1, 56],
      [W - 1, H - 52],
    ]);
  const pathGen = d3Geo.geoPath(proj);
  const landD = cleanPath(pathGen(landFeat));
  const bordersD = cleanPath(pathGen(bordersMesh));
  const gratD = cleanPath(pathGen(d3Geo.geoGraticule10()));

  const transatlanticArc = cleanPath(
    pathGen({
      type: 'LineString',
      coordinates: [[2.35, 48.85], [-25.0, 34.0], [-72.3, 18.5]],
    }),
  );

  const pins = [
    { n: '1', lon: -72.3, lat: 18.5, bx: 48, by: 458, bw: 274, bh: 48, title: 'SAINT-DOMINGUE / HAITI (1791–1804)', sub: 'Enslaved revolt forces 1794 Paris abolition' },
    { n: '2', lon: -2.2, lat: 53.5, bx: 58, by: 108, bw: 266, bh: 48, title: 'MANCHESTER & LONDON (1866–1928)', sub: 'Radical Suffragists, WSPU & Equal Franchise' },
    { n: '3', lon: 2.35, lat: 48.85, bx: 405, by: 108, bw: 262, bh: 48, title: 'PARIS & VERSAILLES (1789–1848)', sub: 'Bastille, Rights of Man, Terror & Barricades' },
    { n: '4', lon: -3.7, lat: 40.4, bx: 432, by: 485, bw: 262, bh: 48, title: 'MADRID & TRAFALGAR (1805–08)', sub: 'Spanish guerrilla resistance to Napoleon' },
    { n: '5', lon: 37.6, lat: 55.75, bx: 774, by: 118, bw: 268, bh: 48, title: 'MOSCOW CAMPAIGN (1812)', sub: 'Collapse of the Grande Armée in winter' },
    { n: '6', lon: 13.4, lat: 52.5, bx: 768, by: 365, bw: 274, bh: 48, title: '1848 EUROPEAN REVOLUTIONS', sub: 'Constitutions demanded from Paris to Vienna' },
  ];

  const pinMarkup = pins
    .map((p) => {
      const [px, py] = proj([p.lon, p.lat]);
      const cx = p.bx + p.bw / 2;
      const cy = p.by + p.bh / 2;
      const lx = px < p.bx ? p.bx : px > p.bx + p.bw ? p.bx + p.bw : cx;
      const ly = py < p.by ? p.by : py > p.by + p.bh ? p.by + p.bh : cy;
      return `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#1e3a8a" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="#9a3412" stroke="#ffffff" stroke-width="2"/>
      <text x="${px.toFixed(1)}" y="${(py + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="900" fill="#ffffff">${p.n}</text>
      <g data-check-box="1">
        <rect x="${p.bx}" y="${p.by}" width="${p.bw}" height="${p.bh}" rx="6" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8"/>
        <text x="${p.bx + 10}" y="${p.by + 19}" font-family="Inter, Arial, sans-serif" font-size="11.2" font-weight="900" fill="#0f172a">${p.n}. ${esc(p.title)}</text>
        <text x="${p.bx + 10}" y="${p.by + 36}" font-family="Inter, Arial, sans-serif" font-size="10.0" font-weight="600" fill="#334155">${esc(p.sub)}</text>
      </g>`;
    })
    .join('\n');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <style>svg g { opacity: 1 !important; }</style>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#e0f2fe"/>
  <rect x="0" y="0" width="${W}" height="56" fill="#0f2440"/>
  <text x="24" y="24" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#fbbf24" letter-spacing="1.2">KEY STAGE 3 · AGE OF REVOLUTIONS &amp; VOTES FOR WOMEN ATLAS (1789–1928)</text>
  <text x="24" y="44" font-family="Playfair Display, Georgia, serif" font-size="18" font-weight="900" fill="#ffffff">From Revolutionary Paris and Saint-Domingue to the 1928 Equal Franchise in Britain</text>
  <path d="${gratD}" fill="none" stroke="#bae6fd" stroke-width="0.8"/>
  <path d="${landD}" fill="#f8fafc" stroke="#475569" stroke-width="1.15"/>
  <path d="${bordersD}" fill="none" stroke="#94a3b8" stroke-width="0.65"/>
  <path d="${transatlanticArc}" fill="none" stroke="#b91c1c" stroke-width="2.6" stroke-dasharray="6 4"/>
  ${pinMarkup}
  <rect x="0" y="${H - 52}" width="${W}" height="52" fill="#0f2440"/>
  <text x="24" y="${H - 21}" font-family="Inter, Arial, sans-serif" font-size="11.6" font-weight="700" fill="#f8fafc">KS3 BIG PICTURE: Ideas of natural rights crossed oceans—yet winning genuine votes for working people and women took over a century of struggle.</text>
</svg>`;

  const outPath = path.join(OUT_DIR, 'aor_era_atlas_revolutions_1789_1928.svg');
  fs.writeFileSync(outPath, svg, 'utf8');
  return outPath;
}

const AOR_LESSON_CONFIGS = [
  {
    id: 'aor-l1',
    lessonKey: 'lesson_1',
    filename: 'aor_map_l1_fall_of_old_regime_1789.svg',
    detail: '10m',
    bounds: [-5.5, 42.0, 9.5, 51.5],
    eyebrow: 'KS3 HISTORY • ENQUIRY 1: THE FALL OF THE OLD REGIME (1789)',
    title: 'France in 1789: Versailles, the Bastille & Rural Unrest',
    footer: 'KS3 BIG PICTURE: Bad harvests, tax inequality across the Three Estates, and troops around Paris turned palace politics into nationwide revolution.',
    seaLabels: [
      { label: 'ATLANTIC OCEAN', lon: -3.2, lat: 46.2, size: 11 },
      { label: 'MEDITERRANEAN SEA', lon: 4.1, lat: 42.6, size: 10 },
    ],
    rivers: [
      { name: 'Seine', coords: [[4.5, 47.7], [2.35, 48.85], [0.1, 49.5]], labelAt: [1.1, 49.4] },
      { name: 'Loire', coords: [[4.0, 45.8], [1.9, 47.9], [-1.5, 47.2]], labelAt: [0.3, 47.4] },
    ],
    routes: [
      { color: '#dc2626', dash: '6 3', coords: [[2.12, 48.80], [2.35, 48.85]] },
    ],
    secondaryCities: [
      { name: 'Orléans', lon: 1.91, lat: 47.90, dx: 8, dy: 12, anchor: 'start', w: 60 },
      { name: 'Marseille', lon: 5.37, lat: 43.30, dx: -10, dy: 12, anchor: 'end', w: 68 },
    ],
    legend: [
      { kind: 'line', color: '#dc2626', dash: '6 3', label: 'Oct 1789 Women’s March (Paris → Versailles)' },
    ],
    legendX: 18,
    legendY: 612,
    legendW: 286,
    pins: [
      { lon: 2.02, lat: 48.78, bx: 18, by: 72, bw: 256, bh: 46, color: '#7c3aed', title: 'VERSAILLES (MAY–OCT 1789)', sub: 'Estates-General deadlock & Tennis Court Oath' },
      { lon: 2.38, lat: 48.87, bx: 786, by: 214, bw: 274, bh: 46, color: '#dc2626', title: 'PARIS & THE BASTILLE (14 JULY)', sub: 'Crowds stormed the fortress & marched to Versailles' },
      { lon: 2.80, lat: 49.85, bx: 786, by: 72, bw: 274, bh: 46, color: '#b45309', title: 'NORTHERN WHEAT BELT (1788)', sub: 'Summer hailstorms ruined crops & spiked bread prices' },
      { lon: -0.60, lat: 45.80, bx: 18, by: 454, bw: 256, bh: 46, color: '#0f766e', title: 'COUNTRYSIDE GREAT FEAR (1789)', sub: 'Peasants burned feudal tax rolls & noble deeds' },
      { lon: 4.83, lat: 45.76, bx: 786, by: 410, bw: 274, bh: 46, color: '#1d4ed8', title: 'LYON & PROVINCIAL TOWNS', sub: 'Revolutionary councils spread beyond Paris' },
    ],
  },
  {
    id: 'aor-l2',
    lessonKey: 'lesson_2',
    filename: 'aor_map_l2_terror_and_haiti_1791_1794.svg',
    detail: '50m',
    bounds: [-77, 16, 15, 53],
    eyebrow: 'KS3 HISTORY • ENQUIRY 2: LIBERTY, EQUALITY & THE TERROR (1791–1794)',
    title: 'France Under Siege & The Haitian Revolution Across the Atlantic',
    footer: 'KS3 BIG PICTURE: As war, the Vendée revolt, and the Terror gripped France, enslaved people in Saint-Domingue forced the 1794 abolition of slavery.',
    seaLabels: [
      { label: 'ATLANTIC OCEAN', lon: -38, lat: 39, size: 12 },
    ],
    routes: [
      { color: '#0f766e', dash: '7 4', coords: [[-72.3, 18.6], [-32, 34], [2.35, 48.85]] },
      { color: '#dc2626', dash: '5 3', coords: [[2.35, 48.85], [5.0, 49.1], [7.8, 49.5]] },
    ],
    legend: [
      { kind: 'line', color: '#0f766e', dash: '7 4', label: 'Atlantic link: Saint-Domingue → Paris (1794)' },
      { kind: 'line', color: '#dc2626', dash: '5 3', label: 'Foreign armies & border war (1792–94)' },
    ],
    legendX: 18,
    legendY: 594,
    legendW: 296,
    pins: [
      { lon: -72.30, lat: 19.00, bx: 18, by: 368, bw: 280, bh: 46, color: '#0f766e', title: 'SAINT-DOMINGUE / HAITI (1791–94)', sub: 'Toussaint Louverture’s revolt forced French abolition' },
      { lon: -1.30, lat: 46.80, bx: 356, by: 598, bw: 256, bh: 46, color: '#b45309', title: 'THE VENDÉE REVOLT (1793)', sub: 'Western villagers resisted conscription & Paris rule' },
      { lon: 2.35, lat: 48.85, bx: 444, by: 72, bw: 274, bh: 46, color: '#dc2626', title: 'PARIS: TUILERIES & TERROR (1792–94)', sub: 'Sans-culottes, Olympe de Gouges & Robespierre' },
      { lon: 5.02, lat: 49.12, bx: 786, by: 112, bw: 274, bh: 46, color: '#7c3aed', title: 'VARENNES (JUNE 1791)', sub: 'Louis XVI’s failed escape shattered royal trust' },
      { lon: 7.50, lat: 48.60, bx: 786, by: 598, bw: 274, bh: 46, color: '#1d4ed8', title: 'EASTERN FRONTIERS (1792–93)', sub: 'Austria, Prussia, Spain & Britain fought France' },
    ],
  },
  {
    id: 'aor-l3',
    lessonKey: 'lesson_3',
    filename: 'aor_map_l3_napoleon_europe_1799_1815.svg',
    detail: '50m',
    bounds: [-10, 35, 42, 58],
    showBorders: false,
    eyebrow: 'KS3 HISTORY • ENQUIRY 3: NAPOLEON BONAPARTE (1799–1815)',
    title: 'Napoleon’s Continental Empire: Trafalgar, Madrid, Moscow & Waterloo',
    footer: 'KS3 BIG PICTURE: Britain’s sea supremacy at Trafalgar, Spanish guerrilla resistance, and the disastrous 1812 Russian winter broke Napoleon’s Empire.',
    seaLabels: [
      { label: 'ATLANTIC OCEAN', lon: -7.5, lat: 46, size: 10 },
      { label: 'MEDITERRANEAN SEA', lon: 14, lat: 37.5, size: 11 },
    ],
    routes: [
      { color: '#b91c1c', dash: '7 4', coords: [[2.35, 48.85], [13.4, 52.5], [21.0, 52.2], [37.6, 55.75]] },
    ],
    secondaryCities: [
      { name: 'Elba (1814)', lon: 10.28, lat: 42.78, dx: -10, dy: 10, anchor: 'end', w: 72 },
      { name: 'Vienna', lon: 16.37, lat: 48.21, dx: 8, dy: 12, anchor: 'start', w: 54 },
    ],
    legend: [
      { kind: 'line', color: '#b91c1c', dash: '7 4', label: '1812 Invasion of Russia (600,000 troops)' },
    ],
    legendX: 18,
    legendY: 612,
    legendW: 266,
    pins: [
      { lon: -6.03, lat: 36.18, bx: 18, by: 468, bw: 254, bh: 46, color: '#1d4ed8', title: 'TRAFALGAR (OCT 1805)', sub: 'Nelson smashed French fleet; ended invasion threat' },
      { lon: -3.70, lat: 40.42, bx: 318, by: 598, bw: 256, bh: 46, color: '#b45309', title: 'MADRID & SPAIN (1808–13)', sub: 'Goya recorded brutal Peninsular guerrilla war' },
      { lon: 2.35, lat: 48.85, bx: 18, by: 72, bw: 256, bh: 46, color: '#7c3aed', title: 'PARIS (1799–1804)', sub: '1799 coup, 1804 coronation & Napoleonic Code' },
      { lon: 4.41, lat: 50.68, bx: 344, by: 72, bw: 254, bh: 46, color: '#0f766e', title: 'WATERLOO (JUNE 1815)', sub: 'Final defeat by Wellington & Blücher after Elba' },
      { lon: 37.62, lat: 55.75, bx: 786, by: 72, bw: 274, bh: 46, color: '#dc2626', title: 'MOSCOW CAMPAIGN (1812)', sub: 'Scorched earth & winter ruined the Grande Armée' },
    ],
  },
  {
    id: 'aor-l4',
    lessonKey: 'lesson_4',
    filename: 'aor_map_l4_reform_and_1848_europe.svg',
    detail: '50m',
    bounds: [-6, 44, 21, 56.5],
    showBorders: true,
    eyebrow: 'KS3 HISTORY • ENQUIRY 4: REVOLUTION ABROAD & REFORM AT HOME (1792–1848)',
    title: 'British Protest (Peterloo & Chartism) Beside Europe’s 1830 & 1848 Barricades',
    footer: 'KS3 BIG PICTURE: Fear of continental revolutions pushed cautious British MPs toward the 1832 Reform Act and 1846 Corn Law repeal.',
    seaLabels: [
      { label: 'NORTH SEA', lon: 3.5, lat: 54.4, size: 10.5 },
    ],
    secondaryCities: [
      { name: 'Bristol (1831)', lon: -2.59, lat: 51.45, dx: -10, dy: 14, anchor: 'end', w: 86 },
    ],
    pins: [
      { lon: -2.24, lat: 53.48, bx: 18, by: 72, bw: 268, bh: 46, color: '#dc2626', title: 'MANCHESTER: PETERLOO (1819)', sub: 'Cavalry charged 60,000 peaceful reform marchers' },
      { lon: -2.99, lat: 51.59, bx: 18, by: 378, bw: 264, bh: 46, color: '#b45309', title: 'NEWPORT RISING (1839)', sub: 'Armed Chartist march demanded the People’s Charter' },
      { lon: -0.12, lat: 51.50, bx: 18, by: 598, bw: 280, bh: 46, color: '#1d4ed8', title: 'LONDON (1792 & APRIL 1848)', sub: 'Wollstonecraft’s Vindication & Kennington rally' },
      { lon: 2.35, lat: 48.85, bx: 444, by: 598, bw: 274, bh: 46, color: '#7c3aed', title: 'PARIS BARRICADES (1830 & 1848)', sub: 'Toppled kings & inspired Europe’s Springtime' },
      { lon: 16.37, lat: 48.21, bx: 786, by: 598, bw: 274, bh: 46, color: '#0f766e', title: 'VIENNA & BERLIN (1848)', sub: 'Citizens across Central Europe demanded constitutions' },
    ],
  },
  {
    id: 'aor-l5',
    lessonKey: 'lesson_5',
    filename: 'aor_map_l5_suffrage_campaigns_britain_1866_1910.svg',
    detail: '10m',
    bounds: [-9, 49.8, 2.5, 58.5],
    eyebrow: 'KS3 HISTORY • ENQUIRY 5: FROM PETITIONS TO “DEEDS, NOT WORDS” (1866–1910)',
    title: 'Britain’s Suffrage Network: Manchester, London & Nationwide Campaigns',
    footer: 'KS3 BIG PICTURE: Both the peaceful NUWSS (Suffragists) and the militant WSPU (Suffragettes) built nationwide networks before 1910.',
    seaLabels: [
      { label: 'NORTH SEA', lon: 0.5, lat: 55.8, size: 11 },
      { label: 'IRISH SEA', lon: -4.4, lat: 53.8, size: 9.5 },
    ],
    pins: [
      { lon: -3.19, lat: 55.95, bx: 786, by: 72, bw: 274, bh: 46, color: '#0f766e', title: 'EDINBURGH & SCOTTISH CLUBS', sub: 'Part of 17 societies united in the 1897 NUWSS' },
      { lon: -5.93, lat: 54.60, bx: 18, by: 224, bw: 254, bh: 46, color: '#7c3aed', title: 'BELFAST & IRISH SOCIETIES', sub: 'Local clubs campaigned across Britain and Ireland' },
      { lon: -2.24, lat: 53.48, bx: 786, by: 266, bw: 274, bh: 46, color: '#dc2626', title: 'MANCHESTER (BECKER & 1903 WSPU)', sub: 'Lydia Becker’s town club & Pankhursts’ 1903 launch' },
      { lon: -2.59, lat: 51.45, bx: 18, by: 544, bw: 258, bh: 46, color: '#b45309', title: 'BRISTOL & REGIONAL RALLIES', sub: 'WSPU & NUWSS speeches across western towns' },
      { lon: -0.12, lat: 51.50, bx: 786, by: 598, bw: 274, bh: 46, color: '#1d4ed8', title: 'LONDON (1866 & 1908–10)', sub: '1866 Mill Petition, 1908 Women’s Sunday & Black Friday' },
    ],
  },
  {
    id: 'aor-l6',
    lessonKey: 'lesson_6',
    filename: 'aor_map_l6_militancy_1909_1914.svg',
    detail: '10m',
    bounds: [-5.5, 50.2, 2.2, 55.8],
    eyebrow: 'KS3 HISTORY • ENQUIRY 6: MILITANCY, MARTYRDOM & BACKLASH (1909–1914)',
    title: 'Escalation Across England: Holloway, Epsom, Hampton Court & Liverpool',
    footer: 'KS3 BIG PICTURE: Hunger strikes, the Cat and Mouse Act, and Emily Davison’s 1913 death split public opinion across Britain.',
    seaLabels: [
      { label: 'NORTH SEA', lon: 1.0, lat: 54.5, size: 11 },
    ],
    pins: [
      { lon: -2.24, lat: 53.48, bx: 786, by: 72, bw: 274, bh: 46, color: '#7c3aed', title: 'MANCHESTER ART GALLERY (1913)', sub: 'Militant protests targeted public civic buildings' },
      { lon: -2.99, lat: 53.41, bx: 18, by: 164, bw: 256, bh: 46, color: '#b45309', title: 'LIVERPOOL / WALTON GAOL', sub: 'Constance Lytton exposed prison class bias' },
      { lon: -0.09, lat: 51.63, bx: 786, by: 280, bw: 274, bh: 46, color: '#dc2626', title: 'HOLLOWAY & TRAFALGAR SQ.', sub: '1909 hunger strikes & 1911 Census Boycott' },
      { lon: -0.46, lat: 51.40, bx: 18, by: 544, bw: 296, bh: 46, color: '#0f766e', title: 'HAMPTON COURT (SOPHIA DULEEP SINGH)', sub: 'Refused taxes & led Women’s Tax Resistance' },
      { lon: -0.24, lat: 51.19, bx: 786, by: 598, bw: 274, bh: 46, color: '#1d4ed8', title: 'EPSOM DERBY (4 JUNE 1913)', sub: 'Emily Wilding Davison stepped under the King’s horse' },
    ],
  },
  {
    id: 'aor-l7',
    lessonKey: 'lesson_7',
    filename: 'aor_map_l7_war_1918_equal_vote_1928.svg',
    detail: '10m',
    bounds: [-10.5, 49.8, 2.5, 58.8],
    eyebrow: 'KS3 HISTORY • ENQUIRY 7: WAR, 1918 & THE TEN-YEAR WAIT (1914–1928)',
    title: 'From Wartime Munitions Factories to the 1918 & 1928 Voting Acts',
    footer: 'KS3 BIG PICTURE: War work, soldiers’ franchise reform, and ten years of peaceful ballots finally won equal votes at 21 in 1928.',
    seaLabels: [
      { label: 'NORTH SEA', lon: 0.6, lat: 56.0, size: 11 },
    ],
    pins: [
      { lon: -3.07, lat: 54.99, bx: 786, by: 72, bw: 274, bh: 46, color: '#b45309', title: 'GRETNA MUNITIONS (1915–18)', sub: '“Canary Girls” packed TNT shells across Britain' },
      { lon: -6.26, lat: 53.35, bx: 18, by: 224, bw: 266, bh: 46, color: '#0f766e', title: 'DUBLIN (MARKIEVICZ 1918)', sub: 'First woman elected MP; refused Westminster seat' },
      { lon: 0.24, lat: 51.54, bx: 786, by: 280, bw: 274, bh: 46, color: '#7c3aed', title: 'EAST LONDON (SYLVIA PANKHURST)', sub: 'Demanded full adult suffrage & equal pay' },
      { lon: -4.14, lat: 50.37, bx: 18, by: 598, bw: 266, bh: 46, color: '#1d4ed8', title: 'PLYMOUTH (NANCY ASTOR 1919)', sub: 'First woman MP to take her seat in the Commons' },
      { lon: -0.18, lat: 51.49, bx: 786, by: 598, bw: 274, bh: 46, color: '#dc2626', title: 'WESTMINSTER (1918 & 1928 ACTS)', sub: '8.4m women in 1918; full equality at 21 in 1928' },
    ],
  },
];

async function main() {
  const monoSvg = buildMonoPrintMap();
  const monoPng = path.join(SHOT_DIR, 'aor_enq3_napoleonic_europe_1812_mono.png');
  await verifyAndScreenshotSvg(monoSvg, monoPng, 700);
  console.log('✅ Verified monochrome d3-geo print map (0 overlaps / 0 clips)');

  const atlasSvg = buildColourDigitalAtlas();
  const atlasPng = path.join(SHOT_DIR, 'aor_era_atlas_revolutions_1789_1928.png');
  await verifyAndScreenshotSvg(atlasSvg, atlasPng, 1080);
  console.log('✅ Verified full-colour d3-geo Era Atlas (0 overlaps / 0 clips)');

  await compileLessonMapBatch(AOR_LESSON_CONFIGS, OUT_DIR, SHOT_DIR, PINS_OUT_PATH, 'age_of_revolutions');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
