/**
 * scripts/generate_russia_spain_trailer_maps.cjs (v2 — Historical GIS + Real-DEM)
 * Generates 3 borderless 1600x900 museum-grade archival-parchment d3-geo cinema maps:
 *   - cie_russia_map_1918_21.{svg,webp}
 *   - spain_map_1_atlantic_1492_1519.{svg,webp}
 *   - spain_map_2_empire_1519_55.{svg,webp}
 */
const path = require('path');
const {
  PAL,
  ROOT,
  loadHistWorld,
  makeConicProj,
  makeNaturalEarthProj,
  smoothClosedRing,
  smoothOpenLine,
  renderCinemaDemHillshade,
  createMapContext,
  verifyAndRenderBatch,
} = require('./lib/cinema_map_kit.cjs');

const RUS_OUT = path.join(ROOT, 'public', 'images', 'cie_russia', 'maps');
const SPA_OUT = path.join(ROOT, 'public', 'images', 'spain_new_world', 'maps');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave3_maps_qa';

function byNames(fc, names) {
  const set = new Set(names);
  return fc.features.filter((f) => set.has(f.properties?.NAME));
}

async function buildRussiaCivilWar() {
  const bbox = [19.0, 42.5, 68.0, 65.5];
  const proj = makeConicProj(bbox, -43.0, [48, 60]);
  const m = createMapContext({ id: 'rus18', title: 'Brest-Litovsk & The Russian Civil War, 1918–21', proj });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 4, zFactor: 2.6, outW: 1280, outH: 720, refLat: 55.0, smoothPasses: 2,
  });

  const w1920 = loadHistWorld('1920');
  const cededNames = ['Poland', 'Finland', 'Estonia', 'Latvia', 'Lithuania', 'Ukraine', 'White Russia'];
  const cededFeats = byNames(w1920, cededNames);
  const ussrFeats = byNames(w1920, ['USSR']);
  const southRussiaFeats = byNames(w1920, ['South Russia']);
  const borderFeats = byNames(w1920, [
    ...cededNames, 'USSR', 'South Russia', 'East Prussia', 'Georgia', 'Armenia', 'Azerbaijan',
    'Romania', 'Czechoslovakia', 'Hungary', 'Sweden', 'Norway', 'Ottoman Sultanate',
  ]);

  // Organic Bolshevik Red Heartland (high-vertex Chaikin-smoothed historical core, clipped to USSR)
  const redHeartlandRaw = [
    [28.4, 59.9], [29.8, 61.8], [33.5, 63.1], [39.5, 63.4], [45.8, 62.6],
    [50.8, 60.4], [53.2, 57.6], [52.6, 54.4], [50.4, 51.4], [46.8, 49.4],
    [43.2, 48.6], [39.4, 49.4], [36.2, 50.8], [33.2, 52.8], [31.2, 55.2],
    [29.5, 57.2], [28.4, 59.9],
  ];
  const redHeartlandSmooth = smoothClosedRing(redHeartlandRaw, 2);
  const ussrClipD = ussrFeats.map((f) => m.featurePathD(f, 0.7)).filter(Boolean).map((d) => `<path d="${d}"/>`).join('');

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    extraDefs: ussrClipD ? `<clipPath id="ussr-only-rus18">${ussrClipD}</clipPath>` : '',
    territoriesSvg:
      m.featureFill(cededFeats, PAL.ochre, 0.34, PAL.ochreStroke, 1.0) +
      m.featureFill(cededFeats, 'url(#hatch-lost-rus18)', 0.24, '', 0) +
      m.featureFill(southRussiaFeats, PAL.navy, 0.16, PAL.navyStroke, 0.9, '4,3') +
      (ussrClipD
        ? `<g clip-path="url(#ussr-only-rus18)">${m.polyTint(redHeartlandSmooth, PAL.crimson, 0.34, PAL.crimsonStroke, 1.8)}</g>`
        : m.polyTint(redHeartlandSmooth, PAL.crimson, 0.34, PAL.crimsonStroke, 1.8)) +
      m.featureStroke(borderFeats, '#6f614c', 1.0, '', 0.72),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.08 }),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 5, width: 1.45, opacity: 0.78 }),
    overlaySvg: [
      // Tapered Osprey White Army thrusts
      m.ospreyArrowGeo([25.2, 58.9], [27.3, 59.45], [29.55, 59.8], PAL.navy, PAL.navyStroke, { widthStart: 12, widthEnd: 5.5, headLen: 20, headHalfW: 10.5 }),
      m.ospreyArrowGeo([41.8, 46.3], [40.2, 48.4], [38.55, 50.8], PAL.navy, PAL.navyStroke, { widthStart: 13, widthEnd: 5.8, headLen: 22, headHalfW: 11 }),
      m.ospreyArrowGeo([64.8, 56.6], [58.8, 56.0], [52.4, 55.8], PAL.navy, PAL.navyStroke, { widthStart: 13, widthEnd: 5.8, headLen: 22, headHalfW: 11 }),

      // Region typography
      m.regionText(43.2, 58.4, 'RED HEARTLAND', { color: '#6b2016', fontSize: 16.5, letterSpacing: 2.8 }),
      m.regionText(27.5, 50.3, '', { lines: ['BREST-LITOVSK', 'CEDED (1918)'], color: '#6b490c', fontSize: 12.8, letterSpacing: 1.7 }),
      m.regionText(25.2, 62.6, 'FINLAND', { color: '#5c5243', fontSize: 12.2, letterSpacing: 2.0 }),
      m.regionText(21.8, 52.8, 'POLAND', { color: '#5c5243', fontSize: 11.8, letterSpacing: 1.8 }),

      // Key pins & river callout
      m.pin(30.31, 59.94, 'Petrograd & Kronstadt', 136, -24, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.2 }),
      m.pin(37.62, 55.75, 'Moscow (Rail Hub)', -8, -56, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.2 }),
      m.pin(25.2, 58.9, 'Yudenich (1919)', -96, 26, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pin(41.8, 46.3, 'Denikin / Wrangel', 138, -28, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pin(64.2, 56.6, 'Kolchak (East)', -8, -36, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pill(m.pt(48.6, 52.1)[0] + 74, m.pt(48.6, 52.1)[1] + 4, 'Volga River (1921 Famine)', {
        bg: '#eff6ff', stroke: '#4a739c', color: '#24415e', fontSize: 13.4,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1126, y: 654, w: 408, h: 176,
      eyebrow: 'CAMBRIDGE IGCSE • RUSSIA',
      yearTitle: 'Civil War, 1918–21',
      subtitle: 'Brest-Litovsk losses & encirclement',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Red Heartland' },
        { pattern: 'hatch-lost-rus18', stroke: PAL.ochreStroke, label: 'Brest-Litovsk (1918)' },
        { type: 'line', color: PAL.navyStroke, label: 'White Army thrusts' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

async function buildSpainAtlantic() {
  const bbox = [-92.0, -24.0, 6.0, 46.0];
  const proj = makeNaturalEarthProj(bbox);
  const m = createMapContext({ id: 'spa1', title: 'Spain Crosses the Atlantic & Tordesillas, 1492–1519', proj, worldRes: '50m', graticuleStep: [10, 10] });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 3, zFactor: 3.0, outW: 1280, outH: 720, refLat: 18.0, smoothPasses: 1,
  });

  const w1492 = loadHistWorld('1492');
  const spain1492 = byNames(w1492, ['Castille', 'Aragón', 'Navarre']);
  const portugal1492 = byNames(w1492, ['Portugal']);

  // Smooth multi-point Atlantic trade-wind arc
  const columbus1492 = smoothOpenLine([
    [-6.9, 37.2], [-16.5, 28.0], [-28.0, 25.8], [-42.5, 24.4], [-58.5, 23.6], [-74.5, 24.0], [-72.5, 19.9],
  ], 2);
  const tordesillasLine = [[-46.5, 48.0], [-46.5, -28.0]];

  // Coastline-clipped claim zones strictly over Caribbean, Central & South America (no flat band across North America)
  const spainClaimSouth = [
    [-110.0, 28.5], [-74.0, 28.5], [-60.0, 23.0], [-46.5, 12.0], [-46.5, -28.0], [-110.0, -28.0], [-110.0, 28.5],
  ];
  const brazilEast = [
    [-46.5, 4.0], [-30.0, 4.0], [-30.0, -28.0], [-46.5, -28.0], [-46.5, 4.0],
  ];

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.48,
    territoriesSvg:
      m.featureFill(spain1492, PAL.crimson, 0.56, PAL.crimsonStroke, 0.8) +
      m.featureFill(portugal1492, PAL.emerald, 0.54, PAL.emeraldStroke, 0.8) +
      m.polyTint(spainClaimSouth, PAL.terracotta, 0.19) +
      m.polyTint(brazilEast, PAL.emerald, 0.28),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 3, width: 1.15, opacity: 0.65 }),
    overlaySvg: [
      m.route(tordesillasLine, PAL.goldDash, 4.0, '9,6', '', false, true),
      m.route(columbus1492, PAL.crimsonStroke, 3.4, '', 'arr-crimson', false, true),
      m.regionText(-31.0, 35.5, 'Atlantic Ocean', { color: '#3b607a', fontSize: 22, italic: true, letterSpacing: 1.5, halo: false }),
      m.regionText(-60.5, -11.0, '', { lines: ['SPANISH', 'CLAIMS'], color: '#5f2516', fontSize: 14.5, letterSpacing: 2.1 }),
      m.regionText(-39.2, -10.5, '', { lines: ['PORTUGUESE', 'BRAZIL'], color: '#0e4735', fontSize: 11.4, letterSpacing: 1.2 }),
      m.pin(-5.98, 37.39, 'Granada & Seville', -104, -22, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.2 }),
      m.pin(-74.5, 24.0, 'Bahamas & Cuba (1492)', -112, -32, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.8 }),
      m.pin(-79.9, 9.1, 'Balboa / Panama (1513)', -118, 26, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pill(m.pt(-46.5, 11.5)[0], m.pt(-46.5, 11.5)[1], 'Treaty of Tordesillas (1494)', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14, strokeWidth: 2, sub: '46.5°W Papal dividing line',
      }),
      m.pill(m.pt(-34.0, 24.8)[0] + 6, m.pt(-34.0, 24.8)[1] + 28, 'Columbus 1492 →', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.5,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1124, y: 650, w: 410, h: 176,
      eyebrow: 'EDEXCEL PAPER 2 • c1490–c1519',
      yearTitle: 'Dividing the Atlantic',
      subtitle: 'Columbus, Tordesillas & reach to the Pacific',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, opacity: 0.48, label: 'Spanish claims' },
        { color: PAL.emerald, stroke: PAL.emeraldStroke, opacity: 0.48, label: 'Portugal / Brazil' },
        { type: 'line', color: PAL.goldDash, dash: '5,4', label: 'Tordesillas (1494)' },
        { type: 'line', color: PAL.crimsonStroke, label: '1492 crossing' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

async function buildSpainEmpire() {
  const bbox = [-108.0, -26.0, 5.0, 44.0];
  const proj = makeNaturalEarthProj(bbox);
  const m = createMapContext({ id: 'spa2', title: 'The Spanish Empire & Silver Fleets, 1519–55', proj, worldRes: '50m', graticuleStep: [10, 10] });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 3, zFactor: 3.2, outW: 1280, outH: 720, refLat: 16.0, smoothPasses: 1,
  });

  const w1530 = loadHistWorld('1530');
  const spain1530 = byNames(w1530, ['Spain']);
  const newSpain1530 = byNames(w1530, ['Viceroyalty of New Spain', 'Cuba (Spain)', 'Hispaniola (Spain)']);
  const inca1530 = byNames(w1530, ['Inca Empire']);

  // Subtle organic Potosi extension southward (Silver discovered 1545)
  const peruSilverExt = smoothClosedRing([
    [-77.0, -6.5], [-70.2, -9.8], [-64.5, -16.8], [-62.5, -22.5], [-66.8, -24.5],
    [-72.0, -23.5], [-74.5, -16.0], [-78.8, -8.5], [-77.0, -6.5],
  ], 2);

  // Smooth Treasure Fleet sea routes (Potosí -> Arica -> Callao -> Panama -> Havana -> Gulf Stream -> Azores -> Seville)
  const pacificSilver = smoothOpenLine([
    [-65.75, -19.59], [-70.6, -18.5], [-74.6, -16.2], [-77.8, -12.1], [-81.4, -4.6], [-80.4, 2.5], [-79.55, 8.98],
  ], 2);
  const atlanticFleet = smoothOpenLine([
    [-79.55, 9.4], [-80.8, 15.8], [-82.36, 23.11], [-77.0, 27.6], [-64.0, 32.8], [-44.0, 37.6], [-26.0, 38.2], [-11.5, 37.1], [-6.1, 37.25],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.50,
    territoriesSvg:
      m.featureFill(spain1530, PAL.crimson, 0.58, PAL.crimsonStroke, 0.85) +
      m.featureFill(newSpain1530, PAL.terracotta, 0.36, PAL.terracottaStroke, 0.9) +
      m.polyTint(peruSilverExt, PAL.ochre, 0.28, PAL.ochreStroke, 0.8, '4,3') +
      m.featureFill(inca1530, PAL.ochre, 0.38, PAL.ochreStroke, 0.95),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 3, width: 1.15, opacity: 0.65 }),
    overlaySvg: [
      m.route(pacificSilver, PAL.goldDash, 3.2, '6,4', 'arr-gold', false, true),
      m.route(atlanticFleet, PAL.goldDash, 3.8, '', 'arr-gold', false, true),
      m.regionText(-36.0, 25.0, 'Atlantic Ocean', { color: '#3b607a', fontSize: 22, italic: true, letterSpacing: 1.5, halo: false }),
      m.regionText(-102.0, 23.8, '', { lines: ['NEW', 'SPAIN'], color: '#5f2516', fontSize: 13.8, letterSpacing: 2.0 }),
      m.pin(-99.13, 19.43, 'Tenochtitlan (1521)', -128, 26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(-82.36, 23.11, 'Havana (Fleet Hub)', 110, -10, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pin(-79.55, 9.1, 'Panama', 74, 18, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pin(-78.52, -7.16, 'Cajamarca (1532)', -116, 2, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.8 }),
      m.pin(-71.97, -13.53, 'Cuzco', 76, -8, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.8 }),
      m.pin(-65.75, -19.59, 'Potosí Silver (1545)', 124, 12, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(-5.98, 37.39, 'Seville (Silver Port)', -80, -34, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pill(m.pt(-46.0, 36.2)[0], m.pt(-46.0, 36.2)[1] - 34, 'Silver Treasure Fleet →', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.8, strokeWidth: 1.8,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1124, y: 650, w: 410, h: 176,
      eyebrow: 'EDEXCEL PAPER 2 • c1519–c1555',
      yearTitle: 'Spanish Empire & Silver',
      subtitle: 'Aztec & Inca conquests · Potosí to Seville',
      swatches: [
        { color: PAL.terracotta, stroke: PAL.terracottaStroke, label: 'New Spain (1530)' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Inca / Peru & Potosí' },
        { type: 'line', color: PAL.goldDash, label: 'Treasure Fleet' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(RUS_OUT, 'cie_russia_map_1918_21.svg'), fn: buildRussiaCivilWar },
  { svgPath: path.join(SPA_OUT, 'spain_map_1_atlantic_1492_1519.svg'), fn: buildSpainAtlantic },
  { svgPath: path.join(SPA_OUT, 'spain_map_2_empire_1519_55.svg'), fn: buildSpainEmpire },
], { qaDir: QA_DIR }).catch((e) => {
  console.error(e);
  process.exit(1);
});
