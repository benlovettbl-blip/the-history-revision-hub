/**
 * scripts/generate_aqa_asia_migration_trailer_maps.cjs
 * Generates 3 borderless 1600x900 archival-parchment d3-geo cinema maps:
 *   - aqa_asia_map_1_korea_1950_53.{svg,webp}
 *   - aqa_asia_map_2_vietnam_1954_75.{svg,webp}
 *   - aqa_mig_map_global_empire.{svg,webp}
 */
const path = require('path');
const { ROOT, PAL, loadWorld, makeMercatorProj, makeNaturalEarthProj, createMapContext, verifyAndRenderBatch } = require('./lib/cinema_map_kit.cjs');
const d3Geo = require('d3-geo');
const { cleanPath } = require('./gis_atlas_helper.cjs');

const ASIA_OUT = path.join(ROOT, 'public', 'images', 'aqa_conflict_asia', 'maps');
const MIG_OUT = path.join(ROOT, 'public', 'images', 'aqa_migration_empires', 'maps');

function buildKorea() {
  const proj = makeMercatorProj([120.5, 33.2, 134.8, 42.6]);
  const m = createMapContext({ id: 'kor1', title: 'The Korean War, 1950–53', proj, showModernBorders: true });

  const yalu = [[124.3, 39.95], [125.4, 40.5], [126.5, 41.1], [127.3, 41.45], [128.1, 41.98]];
  const tuman = [[128.1, 41.98], [129.3, 42.45], [130.65, 42.3]];

  const kpaAdvance = [[125.75, 39.03], [127.0, 37.55], [127.4, 36.3], [128.2, 35.6], [128.65, 35.3]];
  const inchonLanding = [[124.8, 36.75], [125.7, 37.1], [126.38, 37.38]];
  const chinaPush = [[125.8, 41.4], [126.4, 40.3], [127.2, 39.9]];
  const chinaPush2 = [[127.1, 41.8], [127.35, 40.8], [127.22, 40.48]];

  return m.render({
    territoriesSvg:
      m.countryTint(['China', 'North Korea'], PAL.crimson, 0.30) +
      m.countryTint(['South Korea'], PAL.sapphire, 0.34) +
      m.countryTint(['Japan'], PAL.sage, 0.16),
    riversSvg: m.river(yalu, 2.3) + m.river(tuman, 1.8),
    overlaySvg: [
      // Bold dashed 38th Parallel / DMZ
      m.route([[124.3, 38.0], [130.0, 38.0]], PAL.goldDash, 4.0, '9,6', '', false, true),
      m.pill(m.pt(129.2, 38.0)[0] + 68, m.pt(129.2, 38.0)[1], '38th Parallel (1950) / DMZ', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14.5, strokeWidth: 1.8,
      }),
      // Campaign arrows
      m.route(kpaAdvance, PAL.crimsonStroke, 3.0, '6,4', 'arr-crimson', true, false),
      m.route(inchonLanding, PAL.navyStroke, 3.8, '', 'arr-navy', true, true),
      m.route(chinaPush, PAL.crimsonStroke, 3.2, '', 'arr-crimson', false, true),
      m.route(chinaPush2, PAL.crimsonStroke, 3.2, '', 'arr-crimson', false, true),
      // Region labels
      m.regionText(123.3, 41.2, 'CHINA', { color: '#6b2016', fontSize: 20, letterSpacing: 4 }),
      m.regionText(132.4, 35.6, 'JAPAN', { color: '#3b4e30', fontSize: 15, letterSpacing: 3 }),
      m.regionText(123.5, 36.6, 'Yellow Sea', { color: '#3b607a', fontSize: 17, italic: true, letterSpacing: 1.2, halo: false }),
      m.regionText(131.6, 39.2, 'East Sea /', { color: '#3b607a', fontSize: 15.5, italic: true, letterSpacing: 1.0, halo: false }),
      m.regionText(131.6, 38.65, 'Sea of Japan', { color: '#3b607a', fontSize: 15.5, italic: true, letterSpacing: 1.0, halo: false }),
      // Pins
      m.pill(m.pt(125.0, 40.3)[0] - 48, m.pt(125.0, 40.3)[1] - 4, 'Yalu River', {
        bg: 'rgba(235,243,250,0.95)', stroke: '#4a739c', color: '#24415e', fontSize: 14,
      }),
      m.pin(127.2, 40.48, 'Chosin Reservoir (1950)', 136, -12, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(125.75, 39.03, 'Pyongyang', -94, -4, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 15 }),
      m.pin(126.68, 37.96, 'Panmunjom (1953)', -116, -24, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pin(126.62, 37.45, 'Inchon (Sept 1950)', -128, 22, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14.5 }),
      m.pin(127.0, 37.55, 'Seoul', 68, -6, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 15 }),
      m.pin(129.04, 35.18, 'Pusan Perimeter', 112, 10, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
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

function buildVietnam() {
  const proj = makeMercatorProj([98.5, 8.8, 114.5, 23.2]);
  const m = createMapContext({ id: 'vie1', title: 'Vietnam & Indochina, 1954–75', proj, showModernBorders: true });

  // Clean historical split at 17th parallel inside Vietnam clip
  const northVN = [[102.0, 23.8], [108.5, 23.8], [109.6, 17.0], [106.0, 17.0], [102.0, 18.0], [102.0, 23.8]];
  const southVN = [[104.2, 17.0], [109.6, 17.0], [110.2, 11.0], [104.8, 8.2], [104.2, 11.5], [104.2, 17.0]];

  const redRiver = [[103.5, 22.8], [105.0, 21.5], [105.85, 21.03], [106.55, 20.3]];
  const mekong = [[100.8, 20.4], [102.1, 19.9], [102.6, 17.95], [104.8, 17.0], [105.8, 15.1], [104.9, 11.56], [105.7, 10.2], [106.5, 9.6]];

  // Ho Chi Minh Trail winding down through eastern Laos & Cambodia
  const hcmTrail = [
    [105.9, 18.8], [105.75, 17.3], [106.2, 16.0], [106.6, 14.5], [106.8, 13.0],
    [106.55, 11.7], [106.45, 11.0],
  ];

  // Clip North/South Vietnam strictly to Vietnam's actual Natural Earth polygon (zero bleed into Laos/Cambodia/Hainan!)
  const w10 = loadWorld('10m');
  const vnFeat = w10.fc.features.find((f) => f.properties?.name === 'Vietnam');
  const vnClipD = vnFeat ? cleanPath(d3Geo.geoPath(proj)(vnFeat), 0.7) : '';
  const vnClippedSplit = vnClipD
    ? `<defs><clipPath id="vn-only-clip"><path d="${vnClipD}"/></clipPath></defs><g clip-path="url(#vn-only-clip)">${m.polyTint(northVN, PAL.crimson, 0.38)}${m.polyTint(southVN, PAL.sapphire, 0.38)}</g>`
    : m.polyTint(northVN, PAL.crimson, 0.34) + m.polyTint(southVN, PAL.sapphire, 0.34);

  return m.render({
    territoriesSvg:
      m.countryTint(['Laos', 'Cambodia'], PAL.ochre, 0.24) + vnClippedSplit,
    riversSvg: m.river(redRiver, 1.9) + m.river(mekong, 2.2),
    overlaySvg: [
      m.route([[105.5, 17.0], [108.5, 17.0]], PAL.goldDash, 4.0, '8,5', '', false, true),
      m.route(hcmTrail, PAL.crimsonStroke, 3.6, '7,5', 'arr-crimson', true, true),
      m.regionText(107.6, 22.9, 'CHINA', { color: '#5c5243', fontSize: 16, letterSpacing: 3.4 }),
      m.regionText(101.6, 15.4, 'THAILAND', { color: '#5c5243', fontSize: 15, letterSpacing: 2.6 }),
      m.regionText(103.6, 18.5, 'LAOS', { color: '#6b490c', fontSize: 14, letterSpacing: 2.2 }),
      m.regionText(104.7, 12.6, 'CAMBODIA', { color: '#6b490c', fontSize: 13.5, letterSpacing: 2.0 }),
      m.regionText(111.5, 14.5, 'South China Sea', { color: '#3b607a', fontSize: 18, italic: true, letterSpacing: 1.3, halo: false }),
      m.pill(m.pt(108.5, 17.0)[0] + 102, m.pt(108.5, 17.0)[1], '17th Parallel DMZ (1954)', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14.5, strokeWidth: 1.8,
      }),
      m.pill(m.pt(106.2, 14.8)[0] - 110, m.pt(106.2, 14.8)[1] + 24, 'Ho Chi Minh Trail', {
        bg: '#fff7ed', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 14.2,
      }),
      m.pin(103.02, 21.39, 'Dien Bien Phu (1954)', -116, -2, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(105.85, 21.03, 'Hanoi', 66, -12, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 15 }),
      m.pin(107.6, 19.6, 'Gulf of Tonkin (1964)', 116, 4, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14.5 }),
      m.pin(107.59, 16.46, 'Hue (Tet 1968)', -96, -2, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(108.22, 16.05, 'Da Nang (1965)', 100, 12, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
      m.pin(106.66, 10.76, 'Cu Chi & Saigon (1975)', 124, 10, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14.5 }),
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

function buildGlobalMigration() {
  const proj = makeNaturalEarthProj([-105, -44, 158, 66]);
  const m = createMapContext({ id: 'mig1', title: 'Britain, Migration & Empire: c790–Present', proj, worldRes: '50m', graticuleStep: [15, 15] });

  const viking = [[10.5, 59.5], [4.5, 57.5], [-0.5, 54.3]];
  const toAmericas = [[-4.5, 52.0], [-36, 46], [-72, 37]];
  const toCaribbean = [[-4.5, 51.0], [-30, 32], [-64, 21], [-76.8, 18.0]];
  const toIndia = [[-2.0, 50.0], [-14, 38], [22, 33], [32.5, 30.0], [58, 20], [72.8, 18.9], [88.3, 22.5]];
  const toAfrica = [[-2.0, 49.5], [-21, 22], [-10, -10], [18.5, -33.9]];
  const toAus = [[88.3, 22.5], [96, -8], [116, -24], [151.2, -33.8]];
  // Windrush & Commonwealth return arcs (emerald dashed)
  const fromCaribbean = [[-76.8, 18.0], [-56, 28], [-28, 42], [-1.0, 51.4]];
  const fromIndia = [[72.8, 18.9], [46, 16], [32.5, 31.0], [12, 42], [-0.1, 51.5]];

  return m.render({
    territoriesSvg:
      m.countryTint(['United Kingdom'], PAL.crimson, 0.72) +
      m.countryTint(['India', 'Pakistan', 'Bangladesh', 'Australia', 'New Zealand', 'Canada', 'South Africa', 'Nigeria', 'Kenya', 'Jamaica'], PAL.crimson, 0.25),
    overlaySvg: [
      m.route(viking, PAL.purpleStroke, 3.0, '', 'arr-purple', true, false),
      m.route(toAmericas, PAL.crimsonStroke, 2.7, '', 'arr-crimson', true, false),
      m.route(toCaribbean, PAL.crimsonStroke, 2.7, '', 'arr-crimson', true, false),
      m.route(toIndia, PAL.crimsonStroke, 2.9, '', 'arr-crimson', true, false),
      m.route(toAfrica, PAL.crimsonStroke, 2.7, '', 'arr-crimson', true, false),
      m.route(toAus, PAL.crimsonStroke, 2.7, '', 'arr-crimson', true, false),
      m.route(fromCaribbean, PAL.emeraldStroke, 3.2, '6,4', 'arr-emerald', true, true),
      m.route(fromIndia, PAL.emeraldStroke, 3.2, '6,4', 'arr-emerald', true, true),
      m.dotOnly(-0.1, 51.5, PAL.crimson, 6.2),
      m.pill(m.pt(-0.1, 51.5)[0], m.pt(-0.1, 51.5)[1] - 32, 'Britain', { stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 15 }),
      m.pin(8.5, 59.0, 'North Sea / Danelaw (c790)', 90, -24, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 13.8 }),
      m.pin(-76.8, 18.0, 'Caribbean Sugar & Windrush', -26, 42, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 13.8 }),
      m.pin(-74.0, 40.7, '13 Colonies (lost 1783)', -68, -28, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.8 }),
      m.pin(88.3, 22.5, 'Bengal (1765) & British Raj', 64, -30, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(32.5, 30.0, 'Suez (1869/1956)', 84, -18, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.6 }),
      m.pill(m.pt(22.0, -14.0)[0], m.pt(22.0, -14.0)[1], 'Scramble for Africa', {
        bg: 'rgba(252,248,238,0.95)', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.8,
      }),
      m.pin(151.2, -33.8, 'Australia (1788)', -44, -26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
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
]).catch((e) => {
  console.error(e);
  process.exit(1);
});
