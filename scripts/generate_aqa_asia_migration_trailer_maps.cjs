/**
 * scripts/generate_aqa_asia_migration_trailer_maps.cjs (v2 — Historical GIS + Real-DEM)
 * Generates 3 borderless 1600x900 museum-grade archival-parchment d3-geo cinema maps:
 *   - aqa_asia_map_1_korea_1950_53.{svg,webp}
 *   - aqa_asia_map_2_vietnam_1954_75.{svg,webp}
 *   - aqa_mig_map_global_empire.{svg,webp}
 */
const path = require('path');
const d3Geo = require('d3-geo');
const { cleanPath } = require('./gis_atlas_helper.cjs');
const {
  PAL,
  ROOT,
  loadWorld,
  makeMercatorProj,
  makeNaturalEarthProj,
  smoothOpenLine,
  renderCinemaDemHillshade,
  createMapContext,
  verifyAndRenderBatch,
} = require('./lib/cinema_map_kit.cjs');

const ASIA_OUT = path.join(ROOT, 'public', 'images', 'aqa_conflict_asia', 'maps');
const MIG_OUT = path.join(ROOT, 'public', 'images', 'aqa_migration_empires', 'maps');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave3_maps_qa';

async function buildKorea() {
  const bbox = [120.5, 33.2, 134.8, 42.6];
  const proj = makeMercatorProj(bbox);
  const m = createMapContext({ id: 'kor1', title: 'The Korean War, 1950–53', proj, showModernBorders: true });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 5, zFactor: 2.3, outW: 1280, outH: 720, refLat: 38.0, smoothPasses: 2,
  });

  // Subtle accent along Yalu & Tumen border rivers (paired with NE 10m rivers!)
  const yalu = [[124.3, 39.95], [125.4, 40.5], [126.5, 41.1], [127.3, 41.45], [128.1, 41.98]];
  const tuman = [[128.1, 41.98], [129.3, 42.45], [130.65, 42.3]];
  const kpaAdvance = smoothOpenLine([[125.75, 39.03], [127.0, 37.55], [127.4, 36.3], [128.2, 35.6], [128.65, 35.3]], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.countryTint(['China', 'North Korea'], PAL.crimson, 0.28) +
      m.countryTint(['South Korea'], PAL.sapphire, 0.34) +
      m.countryTint(['Japan'], PAL.sage, 0.16),
    riversSvg:
      m.neRiversSvg({ bbox, maxScaleRank: 7, width: 1.5, opacity: 0.72 }) +
      m.river(yalu, 2.2) + m.river(tuman, 1.8),
    overlaySvg: [
      // Bold dashed 38th Parallel / DMZ
      m.route([[124.3, 38.0], [130.0, 38.0]], PAL.goldDash, 3.8, '9,6', '', false, true),
      m.pill(m.pt(129.2, 38.0)[0] + 74, m.pt(129.2, 38.0)[1], '38th Parallel (1950) / DMZ', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14, strokeWidth: 1.8,
      }),
      // Tapered Osprey thrusts for Inchon & Chinese PVA pushes
      m.route(kpaAdvance, PAL.crimsonStroke, 3.0, '6,4', 'arr-crimson', false, true),
      m.ospreyArrowGeo([124.6, 36.82], [125.6, 37.05], [126.42, 37.39], PAL.navy, PAL.navyStroke, { widthStart: 12, widthEnd: 5.5, headLen: 20, headHalfW: 10.5 }),
      m.ospreyArrowGeo([125.75, 41.45], [126.3, 40.35], [127.1, 39.88], PAL.crimson, PAL.crimsonStroke, { widthStart: 11, widthEnd: 5.0, headLen: 19, headHalfW: 10 }),
      m.ospreyArrowGeo([127.1, 41.82], [127.35, 41.1], [127.24, 40.58], PAL.crimson, PAL.crimsonStroke, { widthStart: 11, widthEnd: 5.0, headLen: 19, headHalfW: 10 }),
      // Region labels
      m.regionText(123.3, 41.2, 'CHINA', { color: '#6b2016', fontSize: 20, letterSpacing: 4 }),
      m.regionText(132.4, 35.6, 'JAPAN', { color: '#3b4e30', fontSize: 15, letterSpacing: 3 }),
      m.regionText(123.5, 36.5, 'Yellow Sea', { color: '#3b607a', fontSize: 17, italic: true, letterSpacing: 1.2, halo: false }),
      m.regionText(131.6, 39.0, '', { lines: ['East Sea /', 'Sea of Japan'], color: '#3b607a', fontSize: 15, italic: true, letterSpacing: 1.0, halo: false }),
      // Pins & callouts (decluttered clear of 38th Parallel & Inchon arrow!)
      m.pill(m.pt(125.0, 40.3)[0] - 54, m.pt(125.0, 40.3)[1] - 6, 'Yalu River', {
        bg: 'rgba(235,243,250,0.95)', stroke: '#4a739c', color: '#24415e', fontSize: 13.8,
      }),
      m.pin(127.2, 40.48, 'Chosin Reservoir (1950)', 142, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(125.75, 39.03, 'Pyongyang', -96, -4, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(126.68, 37.96, 'Panmunjom (1953)', -116, -38, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(126.62, 37.45, 'Inchon (Sept 1950)', -154, 52, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(127.0, 37.55, 'Seoul', 74, -4, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
      m.pin(129.04, 35.18, 'Pusan Perimeter', 114, 12, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 650, w: 406, h: 176,
      eyebrow: 'AQA GCSE 8145/1B/D • PART 1',
      yearTitle: 'Korean War, 1950–53',
      subtitle: 'Inchon landing, Chinese push & DMZ',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'North Korea / China' },
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'South Korea / UN' },
        { type: 'line', color: PAL.navyStroke, label: 'Inchon landing' },
        { type: 'line', color: PAL.goldDash, dash: '5,4', label: '38th Parallel / DMZ' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

async function buildVietnam() {
  const bbox = [98.5, 8.8, 114.5, 23.2];
  const proj = makeMercatorProj(bbox);
  const m = createMapContext({ id: 'vie1', title: 'Vietnam & Indochina, 1954–75', proj, showModernBorders: true });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 5, zFactor: 2.3, outW: 1280, outH: 720, refLat: 16.0, smoothPasses: 2,
  });

  const northVN = [[102.0, 23.8], [108.5, 23.8], [109.6, 17.0], [106.0, 17.0], [102.0, 18.0], [102.0, 23.8]];
  const southVN = [[104.2, 17.0], [109.6, 17.0], [110.2, 11.0], [104.8, 8.2], [104.2, 11.5], [104.2, 17.0]];

  // Smooth Ho Chi Minh Trail winding down through eastern Laos & Cambodia
  const hcmTrail = smoothOpenLine([
    [105.9, 18.8], [105.75, 17.3], [106.15, 16.0], [106.58, 14.5], [106.78, 13.0],
    [106.52, 11.7], [106.42, 11.0],
  ], 2);

  const w10 = loadWorld('10m');
  const vnFeat = w10.fc.features.find((f) => f.properties?.name === 'Vietnam');
  const vnClipD = vnFeat ? cleanPath(d3Geo.geoPath(proj)(vnFeat), 0.7) : '';

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    extraDefs: vnClipD ? `<clipPath id="vn-only-clip"><path d="${vnClipD}"/></clipPath>` : '',
    territoriesSvg:
      m.countryTint(['Laos', 'Cambodia'], PAL.ochre, 0.24) +
      (vnClipD
        ? `<g clip-path="url(#vn-only-clip)">${m.polyTint(northVN, PAL.crimson, 0.36)}${m.polyTint(southVN, PAL.sapphire, 0.36)}</g>`
        : m.polyTint(northVN, PAL.crimson, 0.34) + m.polyTint(southVN, PAL.sapphire, 0.34)),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.05 }),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 6, width: 1.5, opacity: 0.78 }),
    overlaySvg: [
      m.route([[105.5, 17.0], [108.5, 17.0]], PAL.goldDash, 3.8, '8,5', '', false, true),
      m.route(hcmTrail, PAL.crimsonStroke, 3.6, '7,5', 'arr-crimson', false, true),
      m.regionText(108.4, 21.5, 'CHINA', { color: '#5c5243', fontSize: 16, letterSpacing: 3.4 }),
      m.regionText(101.6, 15.4, 'THAILAND', { color: '#5c5243', fontSize: 15, letterSpacing: 2.6 }),
      m.regionText(103.6, 18.5, 'LAOS', { color: '#6b490c', fontSize: 14, letterSpacing: 2.2 }),
      m.regionText(104.7, 12.6, 'CAMBODIA', { color: '#6b490c', fontSize: 13.5, letterSpacing: 2.0 }),
      m.regionText(111.5, 14.2, 'South China Sea', { color: '#3b607a', fontSize: 18, italic: true, letterSpacing: 1.3, halo: false }),
      m.pill(m.pt(108.5, 17.0)[0] + 106, m.pt(108.5, 17.0)[1], '17th Parallel DMZ (1954)', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14, strokeWidth: 1.8,
      }),
      m.pill(m.pt(106.2, 14.8)[0] - 114, m.pt(106.2, 14.8)[1] + 22, 'Ho Chi Minh Trail', {
        bg: '#fff7ed', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 14,
      }),
      m.pin(103.02, 21.39, 'Dien Bien Phu (1954)', -118, -2, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(105.85, 21.03, 'Hanoi', 68, -12, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(107.6, 19.6, 'Gulf of Tonkin (1964)', 118, 4, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      // Hue moved cleanly to the east/coast side away from the Ho Chi Minh Trail!
      m.pin(107.59, 16.46, 'Hue (Tet 1968)', 110, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.8 }),
      m.pin(108.22, 16.05, 'Da Nang (1965)', 114, 26, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14 }),
      m.pin(106.66, 10.76, 'Cu Chi & Saigon (1975)', 126, 12, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 650, w: 416, h: 176,
      eyebrow: 'AQA GCSE 8145/1B/D • PART 2',
      yearTitle: 'Vietnam & Indochina, 1954–75',
      subtitle: '17th Parallel DMZ & Ho Chi Minh Trail',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'North Vietnam' },
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'South Vietnam' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Laos & Cambodia' },
        { type: 'line', color: PAL.crimsonStroke, dash: '5,4', label: 'Ho Chi Minh Trail' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

async function buildGlobalMigration() {
  const bbox = [-105, -44, 158, 66];
  const proj = makeNaturalEarthProj(bbox);
  const m = createMapContext({ id: 'mig1', title: 'Britain, Migration & Empire: c790–Present', proj, worldRes: '50m', graticuleStep: [15, 15] });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 3, zFactor: 2.2, outW: 1280, outH: 720, refLat: 20.0, smoothPasses: 1,
  });

  // 100% Authentic Maritime Sea-Lane Routes (ZERO lines cutting overland across Sahara, Europe, or Outback!)
  const viking = smoothOpenLine([[10.2, 59.6], [5.0, 57.6], [1.4, 55.4], [-0.4, 54.4]], 2);
  const toAmericas = smoothOpenLine([[-5.2, 51.6], [-24.0, 48.0], [-48.0, 43.2], [-66.0, 39.2], [-73.6, 39.8]], 2);
  const toCaribbean = smoothOpenLine([[-5.5, 50.6], [-22.0, 37.0], [-44.0, 26.5], [-64.0, 21.2], [-76.8, 18.0]], 2);
  const toIndia = smoothOpenLine([
    [-5.5, 50.0], [-12.5, 42.2], [-11.8, 36.2], [-5.8, 35.9], [4.5, 37.2],
    [14.2, 35.8], [26.0, 33.4], [32.3, 31.2], [32.6, 29.8], [38.2, 21.2],
    [43.4, 12.6], [56.5, 14.2], [68.0, 17.5], [72.8, 18.9], [77.0, 7.2],
    [83.5, 11.5], [88.3, 22.3],
  ], 2);
  const toAfrica = smoothOpenLine([
    [-5.5, 49.5], [-16.0, 36.0], [-20.2, 18.0], [-15.5, 3.0], [-3.0, -14.0], [11.5, -28.0], [18.5, -34.2],
  ], 2);
  const toAus = smoothOpenLine([
    [88.3, 21.8], [89.0, 6.0], [95.0, -12.0], [105.0, -28.0], [118.0, -37.2], [136.0, -38.8], [148.0, -39.5], [151.6, -34.2],
  ], 2);
  // Commonwealth return sea arcs (emerald dashed, strictly maritime!)
  const fromCaribbean = smoothOpenLine([[-76.8, 18.0], [-60.0, 28.5], [-38.0, 39.0], [-16.0, 47.2], [-3.0, 50.8]], 2);
  const fromIndia = smoothOpenLine([
    [72.8, 18.5], [60.0, 12.6], [43.4, 12.2], [37.4, 21.6], [32.3, 31.4],
    [22.0, 34.4], [12.0, 37.2], [-5.8, 35.9], [-12.2, 36.8], [-13.2, 42.6], [-3.0, 50.5],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.44,
    territoriesSvg:
      m.countryTint(['United Kingdom'], PAL.crimson, 0.72) +
      m.countryTint(['India', 'Pakistan', 'Bangladesh', 'Australia', 'New Zealand', 'Canada', 'South Africa', 'Nigeria', 'Kenya', 'Jamaica'], PAL.crimson, 0.25),
    overlaySvg: [
      m.route(viking, PAL.purpleStroke, 3.0, '', 'arr-purple', false, true),
      m.route(toAmericas, PAL.crimsonStroke, 2.7, '', 'arr-crimson', false, true),
      m.route(toCaribbean, PAL.crimsonStroke, 2.7, '', 'arr-crimson', false, true),
      m.route(toIndia, PAL.crimsonStroke, 2.8, '', 'arr-crimson', false, true),
      m.route(toAfrica, PAL.crimsonStroke, 2.7, '', 'arr-crimson', false, true),
      m.route(toAus, PAL.crimsonStroke, 2.7, '', 'arr-crimson', false, true),
      m.route(fromCaribbean, PAL.emeraldStroke, 3.1, '6,4', 'arr-emerald', false, true),
      m.route(fromIndia, PAL.emeraldStroke, 3.1, '6,4', 'arr-emerald', false, true),
      m.pin(-0.1, 51.5, 'Britain', -68, -14, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(8.5, 59.0, 'North Sea / Danelaw (c790)', 112, -26, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 13.4 }),
      m.pin(-76.8, 18.0, 'Caribbean Sugar & Windrush', -26, 42, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 13.4 }),
      m.pin(-74.0, 40.7, '13 Colonies (lost 1783)', -68, -28, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.4 }),
      m.pin(88.3, 22.5, 'Bengal (1765) & British Raj', 64, -30, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.6 }),
      m.pin(32.5, 30.0, 'Suez (1869/1956)', 90, -24, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.4 }),
      m.pill(m.pt(22.0, -14.0)[0], m.pt(22.0, -14.0)[1], 'Scramble for Africa', {
        bg: 'rgba(252,248,238,0.95)', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.4,
      }),
      m.pin(151.2, -33.8, 'Australia (1788)', -44, -26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.6 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 650, w: 430, h: 176,
      eyebrow: 'AQA GCSE 8145/2A/C • c790–PRESENT',
      yearTitle: 'Migration & Empire',
      subtitle: 'Crossings that reshaped Britain & the world',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, opacity: 0.45, label: 'Imperial ties' },
        { type: 'line', color: PAL.purpleStroke, label: 'Medieval / Norse' },
        { type: 'line', color: PAL.crimsonStroke, label: 'Outward expansion' },
        { type: 'line', color: PAL.emeraldStroke, dash: '5,4', label: 'Commonwealth (1948+)' },
      ],
    }),
    compassPos: [1484, 128, 26],
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(ASIA_OUT, 'aqa_asia_map_1_korea_1950_53.svg'), fn: buildKorea },
  { svgPath: path.join(ASIA_OUT, 'aqa_asia_map_2_vietnam_1954_75.svg'), fn: buildVietnam },
  { svgPath: path.join(MIG_OUT, 'aqa_mig_map_global_empire.svg'), fn: buildGlobalMigration },
], { qaDir: QA_DIR }).catch((e) => {
  console.error(e);
  process.exit(1);
});
