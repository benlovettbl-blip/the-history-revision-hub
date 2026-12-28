/**
 * scripts/generate_russia_china_revolutions_trailer_maps.cjs (Historical GIS + Real-DEM)
 * Generates 2 borderless 1600x900 museum-grade archival-parchment d3-geo cinema maps:
 *   - rcr_trailer_map_1_russia_ussr_1905_1939.{svg,webp}
 *   - rcr_trailer_map_2_china_revolutions_1911_1976.{svg,webp}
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

const OUT_DIR = path.join(ROOT, 'public', 'images', 'russia_china_revolutions', 'maps');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/82478d9e-5885-4ed5-87dc-95aaec684ed2/scratch/rcr_trailer_maps_qa';

function byNames(fc, names) {
  const set = new Set(names);
  return fc.features.filter((f) => set.has(f.properties?.NAME));
}

async function buildRussiaUssrMap() {
  const bbox = [18.0, 41.0, 88.0, 66.0];
  const proj = makeNaturalEarthProj(bbox);
  const m = createMapContext({
    id: 'rcr1',
    title: 'Revolution & Transformation Across the USSR, 1905–1939',
    proj,
    worldRes: '50m',
    graticuleStep: [15, 10],
  });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 3, zFactor: 2.6, outW: 1280, outH: 720, refLat: 54.0, smoothPasses: 1,
  });

  let ussrFeatures = [];
  try {
    const w1938 = loadHistWorld('1938');
    ussrFeatures = byNames(w1938, ['USSR', 'Soviet Union', 'Union of Soviet Socialist Republics']);
  } catch (_) {}

  // Ukraine grain belt & Holodomor zone (1932-1933)
  const ukraineZone = smoothClosedRing([
    [25.5, 51.2], [31.5, 51.8], [38.2, 50.2], [39.5, 47.4], [35.5, 46.2],
    [30.5, 46.2], [26.8, 48.0], [25.5, 51.2],
  ], 2);

  // Urals heavy-industry corridor (Five-Year Plans)
  const uralsZone = smoothClosedRing([
    [55.5, 59.5], [62.5, 59.8], [64.0, 55.2], [61.5, 51.8], [56.0, 52.0],
    [54.8, 56.2], [55.5, 59.5],
  ], 2);

  // Railway & industrialisation axis: Petrograd -> Moscow -> Urals (Magnitogorsk) -> Siberia
  const railCorridor = smoothOpenLine([
    [30.33, 59.93], [37.62, 55.76], [49.12, 55.79], [58.98, 53.41], [68.5, 55.0], [82.92, 55.01],
  ], 2);

  // Northern Gulag camp network arc (White Sea -> Vorkuta -> Western Siberia)
  const gulagArc = smoothOpenLine([
    [35.7, 65.0], [50.8, 61.7], [64.0, 64.5], [76.0, 62.5],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.46,
    territoriesSvg:
      (ussrFeatures.length ? m.featureFill(ussrFeatures, PAL.terracotta, 0.24, PAL.terracottaStroke, 0.85) : '') +
      m.polyTint(ukraineZone, PAL.ochre, 0.42, PAL.ochreStroke, 1.0) +
      m.polyTint(uralsZone, PAL.crimson, 0.34, PAL.crimsonStroke, 0.95),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 3, width: 1.15, opacity: 0.65 }),
    overlaySvg: [
      m.route(railCorridor, PAL.crimsonStroke, 3.4, '', 'arr-red', false, true),
      m.route(gulagArc, PAL.navyStroke, 2.8, '7,5', 'arr-navy', false, true),
      m.regionText(45.5, 58.2, 'SOVIET UNION (USSR)', { color: '#6b2016', fontSize: 15.5, letterSpacing: 2.3 }),
      m.regionText(32.5, 48.6, 'UKRAINE GRAIN BELT', { color: '#6c4907', fontSize: 12.2, letterSpacing: 1.5 }),
      m.regionText(34.8, 43.4, 'Black Sea', { color: '#3b607a', fontSize: 16, italic: true, letterSpacing: 1.1, halo: false }),
      m.regionText(50.5, 43.5, 'Caspian Sea', { color: '#3b607a', fontSize: 16, italic: true, letterSpacing: 1.1, halo: false }),
      m.pin(30.33, 59.93, 'Petrograd / Leningrad (1917)', 136, -24, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(37.62, 55.76, 'Moscow & Canal (1937)', 106, -28, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(30.52, 50.45, 'Kyiv (Holodomor 1932–33)', 124, -22, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.5 }),
      m.pin(35.14, 47.84, 'Dnieproges Dam (1932)', 116, 10, { stroke: PAL.sapphireStroke, color: '#244568', dotColor: PAL.sapphire, fontSize: 13.5 }),
      m.pin(58.98, 53.41, 'Magnitogorsk Steel City', 112, -20, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(64.05, 64.5, 'Northern Gulag Network', -110, -24, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.5 }),
      m.pin(82.92, 55.01, 'Siberian Industrial Rail', -116, 26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.5 }),
      m.pill(m.pt(55.5, 49.5)[0], m.pt(55.5, 49.5)[1], 'Five-Year Plans Rail & Steel Axis', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13, strokeWidth: 1.7,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1114, y: 650, w: 432, h: 196,
      eyebrow: 'KS3 YEAR 9 • 1905–1939',
      yearTitle: 'Russia to Stalin’s USSR',
      subtitle: 'Revolutionary Petrograd, steel cities, Holodomor & Gulag',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Urals heavy industry' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Ukraine famine belt' },
        { type: 'line', color: PAL.crimsonStroke, label: 'Industrial rail axis' },
        { type: 'line', color: PAL.navyStroke, dash: '6,4', label: 'Gulag camp arc' },
      ],
    }),
    compassPos: [1496, 132, 28],
  });
}

async function buildChinaRevolutionsMap() {
  const bbox = [94.0, 18.0, 134.0, 50.0];
  const proj = makeNaturalEarthProj(bbox);
  const m = createMapContext({
    id: 'rcr2',
    title: 'China: Fall of the Qing, Long March & Mao’s Republic, 1911–1976',
    proj,
    worldRes: '50m',
    graticuleStep: [10, 10],
  });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 3, zFactor: 2.8, outW: 1280, outH: 720, refLat: 34.0, smoothPasses: 1,
  });

  let chinaFeatures = [];
  try {
    const w1945 = loadHistWorld('1945');
    chinaFeatures = byNames(w1945, ['China', 'Republic of China']);
  } catch (_) {}

  // Early CCP rural base in Shaanxi (Yan'an)
  const yananZone = smoothClosedRing([
    [106.5, 38.0], [111.0, 38.2], [111.5, 35.2], [107.2, 35.0], [106.5, 38.0],
  ], 2);

  // Northeast industrial base (Anshan / Heilongjiang)
  const northeastZone = smoothClosedRing([
    [121.0, 48.5], [131.0, 48.0], [130.0, 41.2], [122.0, 40.5], [120.5, 45.0], [121.0, 48.5],
  ], 2);

  // The Long March (1934-1935): Ruijin (Jiangxi) -> Zunyi -> Snowy Mountains -> Yan'an
  const longMarch = smoothOpenLine([
    [116.03, 25.88], [111.5, 25.4], [106.93, 27.73], [102.5, 26.8], [102.2, 30.8],
    [103.5, 34.0], [109.49, 36.59],
  ], 2);

  // Sent-down youth (Xiaxiang) relocation arc: Beijing & Shanghai -> Heilongjiang
  const xiaxiangArc = smoothOpenLine([
    [116.4, 39.9], [122.5, 43.2], [126.64, 45.75],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.46,
    territoriesSvg:
      (chinaFeatures.length ? m.featureFill(chinaFeatures, PAL.ochre, 0.18, PAL.ochreStroke, 0.8) : '') +
      m.polyTint(yananZone, PAL.crimson, 0.36, PAL.crimsonStroke, 0.95) +
      m.polyTint(northeastZone, PAL.emerald, 0.28, PAL.emeraldStroke, 0.9),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 3, width: 1.15, opacity: 0.65 }),
    overlaySvg: [
      m.route(longMarch, PAL.crimsonStroke, 3.8, '', 'arr-red', false, true),
      m.route(xiaxiangArc, PAL.sapphireStroke, 3.0, '7,5', 'arr-blue', false, true),
      m.regionText(107.8, 33.8, 'CHINA', { color: '#6c4907', fontSize: 17, letterSpacing: 2.6 }),
      m.regionText(127.2, 26.8, 'East China Sea', { color: '#3b607a', fontSize: 16, italic: true, letterSpacing: 1.2, halo: false }),
      m.regionText(114.5, 20.0, 'South China Sea', { color: '#3b607a', fontSize: 17, italic: true, letterSpacing: 1.2, halo: false }),
      m.pin(116.4, 39.9, 'Beijing (1919 · 1949 · 1966)', -134, -28, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(126.64, 45.75, 'Heilongjiang (Sent-Down Youth)', -126, -24, { stroke: PAL.sapphireStroke, color: '#244568', dotColor: PAL.sapphire, fontSize: 13.5 }),
      m.pin(122.99, 41.11, 'Anshan Steel (1953)', 106, -12, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 13.5 }),
      m.pin(109.49, 36.59, 'Yan’an Base (1935–47)', -122, -20, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(114.31, 30.59, 'Wuchang / Wuhan (1911 · 1966)', -140, -2, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.5 }),
      m.pin(121.47, 31.23, 'Shanghai (1927 · 1937 · 1951)', 122, -26, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.5 }),
      m.pin(118.8, 32.06, 'Nanjing (1912 · 1949)', 102, -52, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.5 }),
      m.pin(115.99, 29.57, 'Lushan (1959 Warning)', 114, 18, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.5 }),
      m.pin(106.93, 27.73, 'Zunyi (1935)', -88, 22, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.5 }),
      m.pin(116.03, 25.88, 'Jiangxi Base (1934)', 104, 18, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.5 }),
      m.pill(m.pt(101.8, 33.2)[0] - 40, m.pt(101.8, 33.2)[1], 'Long March (1934–35)', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.2, strokeWidth: 1.7,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 54, y: 650, w: 432, h: 196,
      eyebrow: 'KS3 YEAR 9 • 1911–1976',
      yearTitle: 'China’s Long Revolution',
      subtitle: 'Qing collapse, Long March to Yan’an, PRC & Cultural Revolution',
      swatches: [
        { type: 'line', color: PAL.crimsonStroke, label: 'Long March (1934–35)' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Yan’an Communist base' },
        { color: PAL.emerald, stroke: PAL.emeraldStroke, label: 'Northeast industry' },
        { type: 'line', color: PAL.sapphireStroke, dash: '6,4', label: 'Sent-down youth routes' },
      ],
    }),
    compassPos: [1496, 132, 28],
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(OUT_DIR, 'rcr_trailer_map_1_russia_ussr_1905_1939.svg'), fn: buildRussiaUssrMap },
  { svgPath: path.join(OUT_DIR, 'rcr_trailer_map_2_china_revolutions_1911_1976.svg'), fn: buildChinaRevolutionsMap },
], { qaDir: QA_DIR }).catch((e) => {
  console.error(e);
  process.exit(1);
});
