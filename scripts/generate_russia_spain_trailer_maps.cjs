/**
 * scripts/generate_russia_spain_trailer_maps.cjs
 * Generates 3 borderless 1600x900 archival-parchment d3-geo cinema maps:
 *   - cie_russia_map_1918_21.{svg,webp}
 *   - spain_map_1_atlantic_1492_1519.{svg,webp}
 *   - spain_map_2_empire_1519_55.{svg,webp}
 */
const path = require('path');
const { ROOT, PAL, makeConicProj, makeNaturalEarthProj, createMapContext, verifyAndRenderBatch } = require('./lib/cinema_map_kit.cjs');

const RUS_OUT = path.join(ROOT, 'public', 'images', 'cie_russia', 'maps');
const SPA_OUT = path.join(ROOT, 'public', 'images', 'spain_new_world', 'maps');

function buildRussiaCivilWar() {
  const proj = makeConicProj([19.0, 42.5, 68.0, 65.5], -43.0, [48, 60]);
  const m = createMapContext({ id: 'rus18', title: 'Brest-Litovsk & The Russian Civil War, 1918–21', proj });

  const brestCeded = [
    [18.0, 60.0], [28.2, 60.0], [29.6, 56.5], [32.5, 52.8], [39.5, 49.0],
    [39.0, 45.0], [26.0, 45.0], [18.0, 50.0], [18.0, 60.0],
  ];
  const redHeartland = [
    [28.2, 60.0], [34.0, 62.5], [46.0, 61.5], [53.0, 57.5], [51.0, 52.0],
    [45.5, 48.8], [39.5, 49.0], [32.5, 52.8], [29.6, 56.5], [28.2, 60.0],
  ];
  const volga = [[34.0, 57.2], [38.0, 57.8], [44.0, 56.3], [49.1, 55.8], [48.4, 53.2], [44.5, 48.7], [48.0, 46.3]];

  const yudenich = [[25.5, 59.1], [29.2, 59.7]];
  const denikin = [[41.0, 45.8], [39.2, 48.2], [38.6, 50.4]];
  const kolchak = [[64.5, 56.5], [57.8, 56.2], [52.6, 56.0]];

  return m.render({
    territoriesSvg:
      m.polyTint(brestCeded, PAL.ochre, 0.38, PAL.ochreStroke, 1.2) +
      m.polyTint(redHeartland, PAL.crimson, 0.34, PAL.crimsonStroke, 1.3),
    riversSvg: m.river(volga, 2.2),
    overlaySvg: [
      m.route(yudenich, PAL.navyStroke, 3.6, '', 'arr-navy', false, true),
      m.route(denikin, PAL.navyStroke, 3.8, '', 'arr-navy', true, true),
      m.route(kolchak, PAL.navyStroke, 3.8, '', 'arr-navy', false, true),
      m.regionText(39.0, 56.2, 'RED HEARTLAND', { color: '#6b2016', fontSize: 16, letterSpacing: 2.6 }),
      m.regionText(29.0, 50.6, 'BREST-LITOVSK', { color: '#6b490c', fontSize: 13.5, letterSpacing: 1.8 }),
      m.regionText(29.0, 49.4, 'CEDED (1918)', { color: '#6b490c', fontSize: 12.2, letterSpacing: 1.6 }),
      m.pin(30.31, 59.94, 'Petrograd & Kronstadt', 120, -24, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(37.62, 55.75, 'Moscow (Rail Hub)', -8, -50, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(25.5, 59.1, 'Yudenich (1919)', -90, 26, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(41.0, 45.8, 'Denikin / Wrangel', 132, -48, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(63.2, 56.6, 'Kolchak (East)', -8, -32, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pill(m.pt(48.5, 52.2)[0] + 58, m.pt(48.5, 52.2)[1], 'Volga River (1921 Famine)', {
        bg: '#eff6ff', stroke: '#4a739c', color: '#24415e', fontSize: 13.6,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1126, y: 654, w: 408, h: 176,
      eyebrow: 'CAMBRIDGE IGCSE • RUSSIA',
      yearTitle: 'Civil War, 1918–21',
      subtitle: 'Brest-Litovsk losses & encirclement',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Red Heartland' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Brest-Litovsk (1918)' },
        { type: 'line', color: PAL.navyStroke, label: 'White Army thrusts' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

function buildSpainAtlantic() {
  const proj = makeNaturalEarthProj([-92.0, -24.0, 6.0, 46.0]);
  const m = createMapContext({ id: 'spa1', title: 'Spain Crosses the Atlantic & Tordesillas, 1492–1519', proj, worldRes: '50m', graticuleStep: [10, 10] });

  const columbus1492 = [[-6.9, 37.2], [-16.2, 28.1], [-35.0, 25.5], [-55.0, 24.4], [-74.5, 24.0], [-72.5, 19.9]];
  const tordesillasLine = [[-46.5, 48.0], [-46.5, -28.0]];
  const brazilEast = [[-46.5, 6.0], [-30.0, 6.0], [-30.0, -28.0], [-46.5, -28.0], [-46.5, 6.0]];
  const spainClaimWest = [[-110.0, 34.0], [-46.5, 34.0], [-46.5, -28.0], [-110.0, -28.0], [-110.0, 34.0]];

  return m.render({
    territoriesSvg:
      m.countryTint(['Spain'], PAL.crimson, 0.56) +
      m.countryTint(['Portugal'], PAL.emerald, 0.52) +
      m.polyTint(spainClaimWest, PAL.terracotta, 0.16) +
      m.polyTint(brazilEast, PAL.emerald, 0.30),
    overlaySvg: [
      m.route(tordesillasLine, PAL.goldDash, 4.2, '9,6', '', false, true),
      m.route(columbus1492, PAL.crimsonStroke, 3.4, '', 'arr-crimson', true, true),
      m.regionText(-32.0, 35.0, 'Atlantic Ocean', { color: '#3b607a', fontSize: 22, italic: true, letterSpacing: 1.5, halo: false }),
      m.regionText(-60.0, -10.0, 'SPANISH', { color: '#5f2516', fontSize: 15, letterSpacing: 2.2 }),
      m.regionText(-60.0, -13.0, 'CLAIMS', { color: '#5f2516', fontSize: 14, letterSpacing: 2.0 }),
      m.regionText(-39.5, -10.0, 'PORTUGUESE', { color: '#0e4735', fontSize: 12.5, letterSpacing: 1.6 }),
      m.regionText(-39.5, -13.0, 'BRAZIL', { color: '#0e4735', fontSize: 12.5, letterSpacing: 1.6 }),
      m.pin(-5.98, 37.39, 'Granada & Seville', -100, -18, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(-74.5, 24.0, 'Bahamas & Cuba (1492)', -110, -28, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(-79.9, 9.1, 'Balboa / Panama (1513)', -118, 22, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pill(m.pt(-46.5, 11.5)[0], m.pt(-46.5, 11.5)[1], 'Treaty of Tordesillas (1494)', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14.2, strokeWidth: 2, sub: '46.5°W Papal dividing line',
      }),
      m.pill(m.pt(-36, 25.5)[0], m.pt(-36, 25.5)[1] + 24, 'Columbus 1492 →', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.8,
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

function buildSpainEmpire() {
  const proj = makeNaturalEarthProj([-108.0, -26.0, 5.0, 44.0]);
  const m = createMapContext({ id: 'spa2', title: 'The Spanish Empire & Silver Fleets, 1519–55', proj, worldRes: '50m', graticuleStep: [10, 10] });

  const newSpain = [[-110.0, 29.0], [-92.0, 28.0], [-82.0, 17.5], [-81.0, 7.5], [-100.0, 14.0], [-110.0, 29.0]];
  const peru = [[-82.0, 7.5], [-72.0, 7.5], [-60.0, -25.0], [-74.0, -28.0], [-83.0, -4.0], [-82.0, 7.5]];
  // Silver Treasure Fleet route (Potosí -> Arica/Lima -> Panama -> Havana -> Seville!)
  const pacificSilver = [[-65.75, -19.59], [-71.0, -18.5], [-77.5, -12.1], [-81.2, -4.5], [-79.55, 8.98]];
  const atlanticFleet = [[-79.55, 9.35], [-81.5, 16.0], [-82.36, 23.11], [-70.0, 29.0], [-42.0, 36.8], [-12.0, 37.2], [-6.1, 37.25]];

  return m.render({
    territoriesSvg:
      m.countryTint(['Spain'], PAL.crimson, 0.56) +
      m.polyTint(newSpain, PAL.terracotta, 0.34, PAL.terracottaStroke, 1.0) +
      m.polyTint(peru, PAL.ochre, 0.36, PAL.ochreStroke, 1.0),
    overlaySvg: [
      m.route(pacificSilver, PAL.goldDash, 3.2, '6,4', 'arr-gold', true, true),
      m.route(atlanticFleet, PAL.goldDash, 3.8, '', 'arr-gold', true, true),
      m.regionText(-36.0, 26.0, 'Atlantic Ocean', { color: '#3b607a', fontSize: 22, italic: true, letterSpacing: 1.5, halo: false }),
      m.regionText(-101.5, 25.2, 'NEW', { color: '#5f2516', fontSize: 14.5, letterSpacing: 2.2 }),
      m.regionText(-101.5, 22.6, 'SPAIN', { color: '#5f2516', fontSize: 14.5, letterSpacing: 2.2 }),
      m.pin(-99.13, 19.43, 'Tenochtitlan (1521)', -128, 22, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.2 }),
      m.pin(-82.36, 23.11, 'Havana (Fleet Hub)', 106, -12, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(-79.55, 9.1, 'Panama', 72, 16, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(-78.52, -7.16, 'Cajamarca (1532)', -112, 2, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(-71.97, -13.53, 'Cuzco', 76, -8, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(-65.75, -19.59, 'Potosí Silver (1545)', 124, 10, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pin(-5.98, 37.39, 'Seville (Silver Port)', -80, -34, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.2 }),
      m.pill(m.pt(-48.0, 34.5)[0], m.pt(-48.0, 34.5)[1] - 32, 'Silver Treasure Fleet →', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14, strokeWidth: 1.8,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1124, y: 650, w: 410, h: 176,
      eyebrow: 'EDEXCEL PAPER 2 • c1519–c1555',
      yearTitle: 'Spanish Empire & Silver',
      subtitle: 'Aztec & Inca conquests · Potosí to Seville',
      swatches: [
        { color: PAL.terracotta, stroke: PAL.terracottaStroke, label: 'New Spain' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Peru & Potosí' },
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
]).catch((e) => {
  console.error(e);
  process.exit(1);
});
