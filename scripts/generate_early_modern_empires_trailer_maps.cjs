/**
 * scripts/generate_early_modern_empires_trailer_maps.cjs (Historical GIS + Real-DEM)
 * Generates 2 borderless 1600x900 museum-grade archival-parchment d3-geo cinema maps:
 *   - eme_trailer_map_1_gunpowder_empires.{svg,webp}
 *   - eme_trailer_map_2_global_silver_1700.{svg,webp}
 */
const path = require('path');
const {
  PAL,
  ROOT,
  loadHistWorld,
  makeNaturalEarthProj,
  smoothClosedRing,
  smoothOpenLine,
  renderCinemaDemHillshade,
  createMapContext,
  verifyAndRenderBatch,
} = require('./lib/cinema_map_kit.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'early_modern_empires', 'maps');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/6d4618e6-f2b0-4a1c-82ac-dd21a79da2f7/scratch/eme_trailer_maps_qa';

function byNames(fc, names) {
  const set = new Set(names);
  return fc.features.filter((f) => set.has(f.properties?.NAME));
}

async function buildGunpowderEmpiresMap() {
  const bbox = [-6.0, -5.0, 128.0, 52.0];
  const proj = makeNaturalEarthProj(bbox);
  const m = createMapContext({
    id: 'eme1',
    title: 'Afro-Eurasian Gunpowder Empires, c. 1450–1700',
    proj,
    worldRes: '50m',
    graticuleStep: [15, 15],
  });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 3, zFactor: 2.6, outW: 1280, outH: 720, refLat: 28.0, smoothPasses: 1,
  });

  const w1530 = loadHistWorld('1530');
  const ottoman1530 = byNames(w1530, ['Ottoman Empire']);
  const mughal1530 = byNames(w1530, ['Mughal Empire']);
  const ming1530 = byNames(w1530, ['Ming Chinese Empire']);

  // Organic Mughal expansion across northern & central India by 1650s
  const mughalPeak = smoothClosedRing([
    [66.8, 34.0], [72.0, 35.5], [78.0, 32.0], [85.0, 27.5], [91.5, 25.2],
    [91.0, 21.8], [86.0, 19.2], [79.5, 16.5], [73.0, 17.0], [68.8, 22.8],
    [66.2, 25.4], [65.5, 30.2], [66.8, 34.0],
  ], 2);

  // Zheng He Indian Ocean Treasure Fleet arc (Nanjing -> Malacca -> Calicut -> Aden -> Malindi)
  const zhengHeArc = smoothOpenLine([
    [118.8, 32.0], [119.5, 24.5], [111.0, 14.0], [103.8, 1.3], [96.0, 5.5],
    [80.2, 5.2], [75.8, 11.25], [64.0, 14.5], [45.0, 12.8], [40.1, -3.2],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.46,
    territoriesSvg:
      m.featureFill(ottoman1530, PAL.crimson, 0.42, PAL.crimsonStroke, 0.95) +
      m.polyTint(mughalPeak, PAL.ochre, 0.34, PAL.ochreStroke, 0.95) +
      m.featureFill(mughal1530, PAL.ochre, 0.22, PAL.ochreStroke, 0.8) +
      m.featureFill(ming1530, PAL.emerald, 0.38, PAL.emeraldStroke, 0.95),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 3, width: 1.1, opacity: 0.62 }),
    overlaySvg: [
      m.route(zhengHeArc, PAL.sapphireStroke, 3.4, '7,5', 'arr-blue', false, true),
      m.regionText(34.5, 39.0, 'OTTOMAN', { color: '#6b2016', fontSize: 14.5, letterSpacing: 2.2 }),
      m.regionText(78.2, 23.2, 'MUGHAL INDIA', { color: '#6c4907', fontSize: 13.8, letterSpacing: 1.9 }),
      m.regionText(109.5, 31.8, 'MING–QING CHINA', { color: '#0e4735', fontSize: 14.2, letterSpacing: 2.0 }),
      m.regionText(65.0, 3.0, 'Indian Ocean', { color: '#3b607a', fontSize: 20, italic: true, letterSpacing: 1.4, halo: false }),
      m.pin(28.98, 41.01, 'Istanbul (1453)', -94, -30, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(16.37, 48.21, 'Vienna (1529)', -86, -24, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.5 }),
      m.pin(31.24, 30.04, 'Cairo (1517)', -88, 22, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.5 }),
      m.pin(78.01, 27.18, 'Agra & Fatehpur', 102, -24, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(88.36, 22.57, 'Bengal Workshops', 108, 16, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.5 }),
      m.pin(116.4, 39.9, 'Beijing (Forbidden City)', -128, -28, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 14 }),
      m.pin(117.18, 29.27, 'Jingdezhen Kilns', 96, 10, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 13.5 }),
      m.pin(75.78, 11.25, 'Calicut', -74, 20, { stroke: PAL.sapphireStroke, color: '#244568', dotColor: PAL.sapphire, fontSize: 13.5 }),
      m.pin(40.12, -3.22, 'Malindi (1415)', 88, 8, { stroke: PAL.sapphireStroke, color: '#244568', dotColor: PAL.sapphire, fontSize: 13.5 }),
      m.pill(m.pt(92.0, 4.5)[0], m.pt(92.0, 4.5)[1] + 24, 'Zheng He Treasure Fleets (1405–33)', {
        bg: '#eff6ff', stroke: PAL.sapphireStroke, color: '#244568', fontSize: 13.2, strokeWidth: 1.7,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 54, y: 660, w: 420, h: 176,
      eyebrow: 'KS3 YEAR 8 • c. 1450–1700',
      yearTitle: 'Gunpowder & Asian Power',
      subtitle: 'Ottoman, Mughal & Ming–Qing centres of global output',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Ottoman Empire' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Mughal India' },
        { color: PAL.emerald, stroke: PAL.emeraldStroke, label: 'Ming–Qing China' },
        { type: 'line', color: PAL.sapphireStroke, dash: '6,4', label: 'Zheng He voyages' },
      ],
    }),
    compassPos: [1496, 132, 28],
  });
}

async function buildGlobalSilverMap() {
  const bbox = [-115.0, -34.0, 145.0, 56.0];
  const proj = makeNaturalEarthProj(bbox);
  const m = createMapContext({
    id: 'eme2',
    title: 'Connected Global Silver & Trade Web, c. 1571–1700',
    proj,
    worldRes: '50m',
    graticuleStep: [30, 20],
  });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 2, zFactor: 2.8, outW: 1280, outH: 720, refLat: 16.0, smoothPasses: 1,
  });

  const w1530 = loadHistWorld('1530');
  const newSpain = byNames(w1530, ['Viceroyalty of New Spain', 'Cuba (Spain)', 'Hispaniola (Spain)']);
  const inca = byNames(w1530, ['Inca Empire']);
  const ottoman = byNames(w1530, ['Ottoman Empire']);
  const mughal = byNames(w1530, ['Mughal Empire']);
  const ming = byNames(w1530, ['Ming Chinese Empire']);

  // Atlantic Silver Fleet (Potosi -> Havana -> Seville)
  const atlanticSilver = smoothOpenLine([
    [-65.75, -19.59], [-77.0, -10.0], [-79.5, 9.0], [-82.36, 23.11], [-58.0, 32.0], [-28.0, 37.5], [-6.0, 37.39],
  ], 2);

  // European Cape Route into Asia (Lisbon -> St Helena -> Cape -> Indian Ocean -> Bengal -> Malacca -> Canton)
  const capeRoute = smoothOpenLine([
    [-9.1, 38.7], [-20.0, 14.0], [-5.7, -15.96], [18.4, -35.8], [56.0, -24.0], [80.5, 5.0],
    [88.36, 21.5], [96.5, 6.2], [103.8, 1.2], [111.5, 13.0], [113.26, 23.13],
  ], 2);

  // Manila Galleon link entering Manila / Canton (westward Pacific approach shown on right edge)
  const manilaWest = smoothOpenLine([
    [142.0, 14.8], [131.0, 14.6], [120.98, 14.6], [113.26, 23.13],
  ], 2);
  // Acapulco Pacific departure (westward on left edge)
  const acapulcoOut = smoothOpenLine([
    [-65.75, -19.59], [-81.0, -4.0], [-99.88, 16.85], [-113.0, 16.2],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.44,
    territoriesSvg:
      m.featureFill(newSpain, PAL.terracotta, 0.32, PAL.terracottaStroke, 0.85) +
      m.featureFill(inca, PAL.terracotta, 0.32, PAL.terracottaStroke, 0.85) +
      m.featureFill(ottoman, PAL.crimson, 0.34, PAL.crimsonStroke, 0.8) +
      m.featureFill(mughal, PAL.ochre, 0.40, PAL.ochreStroke, 0.85) +
      m.featureFill(ming, PAL.emerald, 0.40, PAL.emeraldStroke, 0.9),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 2, width: 1.0, opacity: 0.55 }),
    overlaySvg: [
      m.route(atlanticSilver, PAL.goldDash, 3.6, '', 'arr-gold', false, true),
      m.route(capeRoute, PAL.sapphireStroke, 3.2, '7,4', 'arr-blue', false, true),
      m.route(manilaWest, PAL.goldDash, 3.6, '', 'arr-gold', false, true),
      m.route(acapulcoOut, PAL.goldDash, 3.4, '5,4', 'arr-gold', false, true),
      m.regionText(-36.0, 22.0, 'Atlantic Ocean', { color: '#3b607a', fontSize: 18, italic: true, letterSpacing: 1.3, halo: false }),
      m.regionText(68.0, -14.0, 'Indian Ocean', { color: '#3b607a', fontSize: 18, italic: true, letterSpacing: 1.3, halo: false }),
      m.pin(-99.13, 19.43, 'Tenochtitlán / Acapulco', -10, -40, { stroke: PAL.terracottaStroke, color: '#7d3620', dotColor: PAL.terracotta, fontSize: 13.5 }),
      m.pin(-65.75, -19.59, 'Potosí Silver (1545)', -116, 18, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.8 }),
      m.pin(-5.98, 37.39, 'Seville & Print Hubs', 88, -28, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.5 }),
      m.pin(-5.71, -15.96, 'St Helena (1613 Wreck)', 116, 18, { stroke: PAL.sapphireStroke, color: '#244568', dotColor: PAL.sapphire, fontSize: 13.2 }),
      m.pin(78.01, 27.18, 'Mughal India (~25% Output)', -132, -38, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.5 }),
      m.pin(113.26, 23.13, 'Canton & Jingdezhen', 110, -34, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 13.5 }),
      m.pin(120.98, 14.6, 'Manila Galleon Hub (1571)', 74, 48, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.5 }),
      m.pill(m.pt(-42.0, 35.5)[0], m.pt(-42.0, 35.5)[1] - 28, 'Pieces of Eight → Europe & Asia', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.2, strokeWidth: 1.7,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 54, y: 650, w: 452, h: 196,
      eyebrow: 'KS3 YEAR 8 • c. 1571–1700',
      yearTitle: 'Why Silver Flowed East',
      subtitle: 'American mines funded Europe’s appetite for Asian craft',
      swatches: [
        { type: 'line', color: PAL.goldDash, label: 'Silver routes' },
        { type: 'line', color: PAL.sapphireStroke, dash: '6,4', label: 'Cape sea route' },
        { color: PAL.emerald, stroke: PAL.emeraldStroke, label: 'Ming–Qing China' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Mughal India' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Ottoman Empire' },
        { color: PAL.terracotta, stroke: PAL.terracottaStroke, label: 'Spanish Americas' },
      ],
    }),
    compassPos: [1496, 132, 28],
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(OUT_DIR, 'eme_trailer_map_1_gunpowder_empires.svg'), fn: buildGunpowderEmpiresMap },
  { svgPath: path.join(OUT_DIR, 'eme_trailer_map_2_global_silver_1700.svg'), fn: buildGlobalSilverMap },
], { qaDir: QA_DIR }).catch((e) => {
  console.error(e);
  process.exit(1);
});
