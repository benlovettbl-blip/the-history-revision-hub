/**
 * scripts/generate_europe_20c_trailer_maps.cjs
 * Generates 5 shared borderless 1600x900 archival-parchment d3-geo cinema maps
 * used across AQA GCSE, Cambridge IGCSE & Edexcel IGCSE trailers:
 *   - eu_map_ww1_alliances_1914.{svg,webp}
 *   - eu_map_versailles_1919.{svg,webp}
 *   - eu_map_expansion_1936_39.{svg,webp} (EXACT shared projection with 1919!)
 *   - cw_map_iron_curtain_1948.{svg,webp}
 *   - cw_map_cuba_1962.{svg,webp} (mathematically exact geoCircle MRBM/IRBM ranges!)
 */
const path = require('path');
const { ROOT, PAL, makeConicProj, createMapContext, verifyAndRenderBatch } = require('./lib/cinema_map_kit.cjs');

const OUT = path.join(ROOT, 'public', 'images', 'shared_trailer_maps');

// 1. Europe 1914 — Alliances & Balkans (ZERO modern 2026 borders inside empires!)
function buildWW1Alliances1914() {
  const proj = makeConicProj([-11.0, 36.0, 37.5, 61.0], -13.0, [42, 56]);
  const m = createMapContext({ id: 'ww1_14', title: 'Europe Divided: Alliances & The Balkans, 1914', proj });

  const germany1914 = [
    [5.9, 51.0], [6.8, 53.5], [8.5, 54.9], [10.8, 54.6], [14.2, 54.0],
    [19.5, 54.5], [22.9, 54.3], [22.4, 52.8], [18.5, 50.8], [19.1, 49.8],
    [14.8, 50.8], [12.3, 50.2], [13.5, 47.6], [7.6, 47.5], [6.8, 48.2],
    [6.1, 49.6], [5.9, 51.0],
  ];
  const austriaHungary1914 = [
    [9.6, 47.5], [13.5, 47.6], [12.3, 50.2], [14.8, 50.8], [19.1, 49.8],
    [24.5, 50.4], [26.4, 48.5], [26.0, 45.6], [22.4, 44.7], [18.8, 44.8],
    [18.6, 42.3], [14.0, 45.3], [10.5, 46.5], [9.6, 47.5],
  ];
  const italy1914 = [
    [6.7, 45.8], [10.5, 46.5], [13.8, 45.8], [18.5, 40.0], [15.5, 37.5],
    [11.8, 37.8], [8.0, 39.2], [6.7, 45.8],
  ];
  const france1914 = [
    [-5.5, 48.5], [2.4, 51.1], [6.1, 49.6], [6.8, 48.2], [7.6, 47.5],
    [6.7, 45.8], [7.5, 43.2], [3.2, 42.4], [-1.8, 43.2], [-5.5, 48.5],
  ];
  const russia1914 = [
    [21.0, 66.0], [45.0, 66.0], [45.0, 41.0], [34.0, 41.0], [28.2, 45.5],
    [26.4, 48.5], [24.5, 50.4], [19.1, 49.8], [18.5, 50.8], [22.4, 52.8],
    [22.9, 54.3], [19.5, 54.5], [21.0, 66.0],
  ];
  const balkans = [
    [18.6, 42.3], [18.8, 44.8], [22.4, 44.7], [22.7, 42.0], [20.0, 40.0], [18.6, 42.3],
  ];
  const ottoman = [
    [25.5, 41.8], [42.0, 41.8], [42.0, 35.0], [26.0, 35.0], [25.5, 41.8],
  ];

  return m.render({
    territoriesSvg:
      m.countryTint(['United Kingdom', 'Ireland'], PAL.sapphire, 0.36) +
      m.polyTint(france1914, PAL.sapphire, 0.36) +
      m.polyTint(russia1914, PAL.sapphire, 0.28) +
      m.polyTint(germany1914, PAL.crimson, 0.40) +
      m.polyTint(austriaHungary1914, PAL.crimson, 0.34) +
      m.polyTint(italy1914, PAL.crimson, 0.18) +
      m.polyTint(balkans, PAL.ochre, 0.44) +
      m.polyTint(ottoman, PAL.ochre, 0.24),
    overlaySvg: [
      m.regionText(2.2, 46.8, 'FRANCE', { color: '#1b3859', fontSize: 16, letterSpacing: 2.6 }),
      m.regionText(-1.5, 53.0, 'BRITAIN', { color: '#1b3859', fontSize: 15, letterSpacing: 2.4 }),
      m.regionText(30.5, 53.5, 'RUSSIAN', { color: '#1b3859', fontSize: 17, letterSpacing: 2.8 }),
      m.regionText(30.5, 52.0, 'EMPIRE', { color: '#1b3859', fontSize: 17, letterSpacing: 2.8 }),
      m.regionText(12.2, 51.4, 'GERMAN', { color: '#6b2016', fontSize: 15, letterSpacing: 2.2 }),
      m.regionText(12.2, 50.1, 'EMPIRE', { color: '#6b2016', fontSize: 15, letterSpacing: 2.2 }),
      m.regionText(18.0, 47.4, 'AUSTRIA-', { color: '#6b2016', fontSize: 13.5, letterSpacing: 1.8 }),
      m.regionText(18.0, 46.2, 'HUNGARY', { color: '#6b2016', fontSize: 13.5, letterSpacing: 1.8 }),
      m.regionText(12.6, 42.3, 'ITALY', { color: '#7a2f24', fontSize: 13.5, letterSpacing: 2.0 }),
      m.regionText(31.2, 39.2, 'OTTOMAN EMPIRE', { color: '#6b490c', fontSize: 13, letterSpacing: 1.8 }),
      m.regionText(3.0, 56.4, 'North Sea', { color: '#3b607a', fontSize: 16, italic: true, halo: false }),
      m.pill(m.pt(3.0, 55.2)[0] - 8, m.pt(3.0, 55.2)[1] + 24, 'Naval Race (Dreadnoughts)', {
        bg: '#eff6ff', stroke: PAL.sapphireStroke, color: '#1b3859', fontSize: 13.6,
      }),
      m.pin(18.41, 43.85, 'Sarajevo (Jun 1914)', -100, 32, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pill(m.pt(21.4, 42.8)[0] + 132, m.pt(21.4, 42.8)[1] + 44, 'Balkans Cauldron', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.8,
      }),
      m.pill(322, 616, '← Morocco Crises (1905/11)', {
        bg: 'rgba(252,248,238,0.94)', stroke: '#6b5e4b', color: PAL.ink, fontSize: 13.6,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 652, w: 422, h: 176,
      eyebrow: 'EUROPE • JUNE 1914',
      yearTitle: 'Alliances & The Balkans',
      subtitle: 'Germany encircled between two rival camps',
      swatches: [
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'Triple Entente' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Triple Alliance' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Balkans / Ottoman' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// Shared exact bbox & projection for 1919 Versailles vs 1936–39 Expansion!
const CENT_EU_BBOX = [-3.0, 44.0, 27.0, 57.5];
const CENT_EU_ROT = -12.0;
const CENT_EU_PAR = [46, 55];

const WEIMAR_MAIN = [
  [6.0, 51.0], [6.8, 53.5], [8.6, 54.8], [10.8, 54.5], [14.2, 54.0],
  [17.6, 54.6], [17.0, 52.8], [16.8, 51.6], [18.2, 50.3], [14.8, 50.8],
  [12.3, 50.2], [13.5, 47.6], [7.6, 47.5], [8.2, 49.0], [6.4, 49.5], [6.0, 51.0],
];
const EAST_PRUSSIA = [[19.5, 54.6], [22.8, 54.8], [22.4, 53.2], [19.4, 53.4], [19.5, 54.6]];
const ALSACE_LORRAINE = [[6.4, 49.5], [8.2, 49.0], [7.6, 47.5], [6.8, 48.0], [6.4, 49.5]];
const RHINELAND = [[6.0, 51.6], [7.6, 51.8], [8.2, 49.0], [6.4, 49.5], [6.0, 51.6]];
const POLISH_CORRIDOR = [[17.6, 54.6], [19.4, 54.6], [19.4, 53.2], [17.0, 52.8], [17.6, 54.6]];
const UPPER_SILESIA = [[17.8, 51.1], [19.2, 51.0], [19.1, 49.8], [18.2, 50.3], [17.8, 51.1]];
const POLAND_1919 = [
  [17.0, 52.8], [17.6, 54.6], [19.4, 54.6], [19.4, 53.2], [22.4, 53.2],
  [22.8, 54.8], [26.8, 54.8], [26.8, 48.5], [23.8, 48.8], [19.1, 49.8],
  [18.2, 50.3], [16.8, 51.6], [17.0, 52.8],
];
const CZECH_1919 = [
  [12.3, 50.2], [14.8, 50.8], [18.2, 50.3], [19.1, 49.8], [22.6, 48.8],
  [20.2, 47.8], [17.0, 48.1], [13.9, 48.6], [12.3, 50.2],
];
const AUSTRIA_1919 = [
  [9.6, 47.4], [13.5, 47.6], [13.9, 48.6], [17.0, 48.1], [16.5, 46.8], [13.5, 46.5], [9.6, 47.4],
];

// 2. Europe 1919 — Treaty of Versailles
function buildVersailles1919() {
  const proj = makeConicProj(CENT_EU_BBOX, CENT_EU_ROT, CENT_EU_PAR);
  const m = createMapContext({ id: 'ver19', title: 'Europe Redrawn: Treaty of Versailles, 1919', proj });

  return m.render({
    territoriesSvg:
      m.polyTint(POLAND_1919, PAL.sage, 0.30, PAL.sageStroke, 1.0) +
      m.polyTint(CZECH_1919, PAL.sapphire, 0.28, PAL.sapphireStroke, 1.0) +
      m.polyTint(AUSTRIA_1919, PAL.sapphire, 0.22, PAL.sapphireStroke, 0.9) +
      m.polyTint(WEIMAR_MAIN, PAL.ochre, 0.36, PAL.ochreStroke, 1.2) +
      m.polyTint(EAST_PRUSSIA, PAL.ochre, 0.36, PAL.ochreStroke, 1.2) +
      m.polyTint(RHINELAND, PAL.ochre, 0.20, PAL.goldDash, 1.8, '5,4') +
      m.polyTint(ALSACE_LORRAINE, PAL.crimson, 0.56, PAL.crimsonStroke, 1.0) +
      m.polyTint(POLISH_CORRIDOR, PAL.crimson, 0.56, PAL.crimsonStroke, 1.0) +
      m.polyTint(UPPER_SILESIA, PAL.crimson, 0.56, PAL.crimsonStroke, 1.0),
    overlaySvg: [
      m.regionText(11.4, 51.4, 'WEIMAR', { color: '#6b490c', fontSize: 16, letterSpacing: 2.6 }),
      m.regionText(11.4, 50.4, 'GERMANY', { color: '#6b490c', fontSize: 16, letterSpacing: 2.6 }),
      m.regionText(22.2, 51.8, 'POLAND', { color: '#334828', fontSize: 15, letterSpacing: 2.4 }),
      m.regionText(16.2, 49.3, 'CZECHOSLOVAKIA', { color: '#1b3859', fontSize: 12.2, letterSpacing: 1.4 }),
      m.regionText(14.0, 47.4, 'AUSTRIA', { color: '#1b3859', fontSize: 12, letterSpacing: 1.6 }),
      m.regionText(3.0, 48.0, 'FRANCE', { color: '#5c5243', fontSize: 15, letterSpacing: 2.4 }),
      m.pin(2.35, 48.86, 'Versailles (Jun 1919)', -96, -24, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14.5 }),
      m.pin(7.35, 48.5, 'Alsace-Lorraine', -96, 26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(7.1, 51.45, 'Ruhr (1923) & Rhineland', -116, -24, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(18.65, 54.35, 'Polish Corridor & Danzig', 0, -42, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pill(m.pt(21.1, 53.9)[0] + 64, m.pt(21.1, 53.9)[1] + 2, 'East Prussia', {
        bg: '#fff8e1', stroke: PAL.ochreStroke, color: '#6b490c', fontSize: 13.6,
      }),
      m.dotOnly(13.4, 52.52, PAL.ink, 4.8),
      m.pill(m.pt(13.4, 52.52)[0], m.pt(13.4, 52.52)[1] - 24, 'Berlin', { stroke: '#4a5562', fontSize: 14 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1126, y: 656, w: 408, h: 176,
      eyebrow: 'EUROPE • JUNE 1919',
      yearTitle: 'Treaty of Versailles',
      subtitle: 'Germany lost 13% of land & East Prussia split',
      swatches: [
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Weimar Germany' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Territories lost' },
        { color: PAL.sage, stroke: PAL.sageStroke, label: 'New states' },
        { type: 'line', color: PAL.goldDash, dash: '4,3', label: 'Demilitarised zone' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// 3. Europe 1936–39 — Hitler’s Expansion (EXACT same bbox/projection as 1919!)
function buildExpansion1936_39() {
  const proj = makeConicProj(CENT_EU_BBOX, CENT_EU_ROT, CENT_EU_PAR);
  const m = createMapContext({ id: 'exp39', title: 'Road to War: Hitler’s Expansion, 1936–39', proj });

  const sudetenland = [
    [12.3, 50.2], [14.8, 50.8], [17.4, 50.4], [16.5, 49.7], [14.8, 50.2], [13.2, 49.6], [12.3, 50.2],
  ];
  const bohemiaMoravia = [
    [13.2, 49.6], [14.8, 50.2], [16.5, 49.7], [17.4, 50.4], [18.2, 49.4], [16.7, 48.7], [13.9, 48.6], [13.2, 49.6],
  ];

  return m.render({
    territoriesSvg:
      m.polyTint(POLAND_1919, PAL.sage, 0.24, PAL.sageStroke, 1.0) +
      m.polyTint(WEIMAR_MAIN, PAL.ochre, 0.36, PAL.ochreStroke, 1.1) +
      m.polyTint(EAST_PRUSSIA, PAL.ochre, 0.36, PAL.ochreStroke, 1.1) +
      m.polyTint(RHINELAND, PAL.terracotta, 0.44, PAL.crimsonStroke, 1.1) +
      m.polyTint(AUSTRIA_1919, PAL.crimson, 0.38, PAL.crimsonStroke, 1.1) +
      m.polyTint(sudetenland, PAL.crimson, 0.56, PAL.crimsonStroke, 1.1) +
      m.polyTint(bohemiaMoravia, PAL.purple, 0.42, PAL.purpleStroke, 1.1),
    overlaySvg: [
      // Sep 1939 Invasion of Poland arrows
      m.route([[15.8, 53.0], [18.6, 52.3]], PAL.crimsonStroke, 4.0, '', 'arr-crimson', false, true),
      m.route([[20.8, 53.4], [21.0, 52.4]], PAL.crimsonStroke, 3.6, '', 'arr-crimson', false, true),
      m.route([[17.8, 50.3], [19.8, 50.7]], PAL.crimsonStroke, 3.6, '', 'arr-crimson', false, true),
      // Aug 1939 Nazi–Soviet Pact dividing line
      m.route([[23.5, 54.4], [23.3, 52.0], [23.8, 50.2], [23.2, 49.0]], PAL.goldDash, 3.8, '7,5', '', false, true),
      m.regionText(11.4, 51.4, 'NAZI', { color: '#6b490c', fontSize: 16, letterSpacing: 2.6 }),
      m.regionText(11.4, 50.4, 'GERMANY', { color: '#6b490c', fontSize: 16, letterSpacing: 2.6 }),
      m.regionText(21.4, 51.6, 'POLAND', { color: '#334828', fontSize: 15, letterSpacing: 2.4 }),
      m.pin(6.95, 50.85, '1936 Rhineland', -112, -16, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14 }),
      m.pin(13.8, 47.5, 'Mar 1938 Anschluss', -6, 48, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(14.0, 50.5, 'Oct 1938 Sudetenland', -54, -36, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(14.43, 50.08, 'Mar 1939 Prague', 96, 16, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 14 }),
      m.pill(m.pt(18.6, 54.6)[0] + 4, m.pt(18.6, 54.6)[1] - 34, 'Sep 1939 Poland', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 14.2, strokeWidth: 1.8,
      }),
      m.pill(m.pt(23.6, 52.3)[0] + 106, m.pt(23.6, 52.3)[1], 'Nazi–Soviet Pact', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.8, sub: 'Aug 1939',
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1126, y: 656, w: 408, h: 176,
      eyebrow: 'EUROPE • 1936–1939',
      yearTitle: 'Road to War',
      subtitle: 'From remilitarisation to Poland',
      swatches: [
        { color: PAL.terracotta, stroke: PAL.crimsonStroke, label: '1936 Rhineland' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: '1938 Expansion' },
        { color: PAL.purple, stroke: PAL.purpleStroke, label: 'Mar 1939 Prague' },
        { type: 'line', color: PAL.crimsonStroke, label: 'Sep 1939 Invasion' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// 4. Cold War Europe — 1945–49 Iron Curtain & Divided Berlin
function buildIronCurtain1948() {
  const proj = makeConicProj([-10.5, 36.5, 36.5, 60.5], -13.0, [42, 56]);
  const m = createMapContext({ id: 'cw48', title: 'Divided Europe & The Iron Curtain, 1945–49', proj });

  const westBloc = [
    [-11.0, 59.5], [10.0, 57.5], [10.7, 54.0], [11.2, 51.8], [13.0, 48.0],
    [13.8, 45.6], [18.5, 40.0], [11.0, 36.0], [-11.0, 36.0], [-11.0, 59.5],
  ];
  const sovietBloc = [
    [14.2, 54.0], [10.7, 54.0], [11.2, 51.8], [13.0, 48.0], [13.8, 46.5],
    [19.5, 46.5], [22.6, 44.5], [22.5, 41.4], [28.0, 41.5], [56.0, 41.5],
    [56.0, 64.0], [27.5, 64.0], [21.0, 55.5], [14.2, 54.0],
  ];
  const yugoslavia = [
    [13.8, 46.5], [19.5, 46.5], [22.6, 44.5], [22.5, 41.4], [19.0, 41.8], [13.8, 45.6], [13.8, 46.5],
  ];
  const ironCurtain = [[14.2, 53.9], [10.9, 53.6], [10.6, 51.6], [12.3, 50.2], [13.5, 48.6], [16.5, 48.0], [16.2, 46.8], [13.75, 45.65]];

  return m.render({
    territoriesSvg:
      m.polyTint(westBloc, PAL.sapphire, 0.30) +
      m.polyTint(sovietBloc, PAL.crimson, 0.34) +
      m.polyTint(yugoslavia, PAL.ochre, 0.44, PAL.ochreStroke, 1.2),
    overlaySvg: [
      m.route(ironCurtain, '#2c241b', 4.6, '', '', false, true),
      // 3 Allied air corridors into Berlin
      m.route([[9.99, 53.55], [13.38, 52.52]], PAL.navyStroke, 2.5, '4,3', 'arr-navy', false, false),
      m.route([[9.73, 52.37], [13.38, 52.52]], PAL.navyStroke, 2.5, '4,3', 'arr-navy', false, false),
      m.route([[8.68, 50.11], [13.38, 52.52]], PAL.navyStroke, 2.5, '4,3', 'arr-navy', false, false),
      m.regionText(2.2, 46.8, 'WESTERN BLOC', { color: '#1b3859', fontSize: 15, letterSpacing: 2.2 }),
      m.regionText(2.2, 45.4, 'Marshall Aid · NATO', { color: '#1b3859', fontSize: 11.5, italic: true, letterSpacing: 0.4 }),
      m.regionText(29.0, 53.2, 'USSR &', { color: '#6b2016', fontSize: 17, letterSpacing: 2.6 }),
      m.regionText(29.0, 51.7, 'SOVIET BLOC', { color: '#6b2016', fontSize: 17, letterSpacing: 2.6 }),
      m.pin(13.38, 52.52, 'Divided Berlin (1948–49)', 118, -32, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14.5 }),
      m.pin(14.43, 50.08, 'Prague (1948)', 86, 12, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(19.04, 47.5, 'Budapest (1956)', 96, 8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(18.5, 44.0, 'Tito’s Yugoslavia (1948)', 0, 52, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pill(m.pt(12.2, 54.4)[0] - 8, m.pt(12.2, 54.4)[1] - 32, 'Iron Curtain (Stettin → Trieste)', {
        bg: '#f8f2e4', stroke: '#2c241b', color: '#1f2429', fontSize: 14, strokeWidth: 1.8,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 652, w: 424, h: 176,
      eyebrow: 'COLD WAR EUROPE • 1945–49',
      yearTitle: 'The Iron Curtain',
      subtitle: 'Divided continent, Berlin Airlift & Tito’s split',
      swatches: [
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'Western Bloc' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Soviet Bloc' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Yugoslavia (1948)' },
        { type: 'line', color: '#2c241b', label: 'Iron Curtain' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// 5. Cuban Missile Crisis — October 1962 (mathematically exact geoCircle MRBM/IRBM ranges!)
function buildCuba1962() {
  const proj = makeConicProj([-101.0, 17.5, -67.0, 43.0], 84.0, [22, 38]);
  const m = createMapContext({ id: 'cub62', title: 'The Cuban Missile Crisis, October 1962', proj });

  // San Cristóbal missile site coordinates
  const siteLon = -83.05;
  const siteLat = 22.72;
  // Curved US naval quarantine line in open Atlantic/Caribbean water east/north of Cuba
  const quarantine = [
    [-81.2, 24.4], [-78.8, 24.6], [-76.2, 23.8], [-73.7, 22.0], [-73.2, 19.6], [-75.5, 18.2],
  ];

  return m.render({
    territoriesSvg:
      m.countryTint(['United States of America'], PAL.sapphire, 0.28) +
      m.countryTint(['Cuba'], PAL.crimson, 0.68),
    overlaySvg: [
      m.geoCircleRing(siteLon, siteLat, 1100, PAL.crimsonStroke, 2.6, '8,5', 0.08, PAL.crimson),
      m.geoCircleRing(siteLon, siteLat, 2200, PAL.goldDash, 2.4, '10,6', 0, ''),
      m.route(quarantine, PAL.navyStroke, 4.0, '7,5', '', true, true),
      m.regionText(-89.5, 34.5, 'UNITED STATES', { color: '#1b3859', fontSize: 19, letterSpacing: 3.4 }),
      m.regionText(-74.0, 29.8, 'Atlantic Ocean', { color: '#3b607a', fontSize: 19, italic: true, letterSpacing: 1.4, halo: false }),
      m.pill(m.pt(-83.0, 31.8)[0] - 42, m.pt(-83.0, 31.8)[1] - 62, 'MRBM Range (~1,100 mi)', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.8,
      }),
      m.pill(m.pt(-94.0, 38.2)[0] + 10, m.pt(-94.0, 38.2)[1], 'IRBM Range (~2,200 mi)', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.8,
      }),
      m.pin(-83.05, 22.72, 'San Cristóbal (Cuba)', -130, 12, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(-80.19, 25.76, 'Miami (90 mi north)', 124, -14, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(-77.04, 38.91, 'Washington D.C.', 112, 10, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14.5 }),
      m.pin(-74.01, 40.71, 'New York', 76, -12, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pill(1290, 594, 'US Naval Quarantine', {
        bg: '#eff6ff', stroke: PAL.navyStroke, color: '#1a3150', fontSize: 13.8, sub: 'Oct 1962',
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1124, y: 654, w: 410, h: 176,
      eyebrow: 'COLD WAR CRISIS • OCTOBER 1962',
      yearTitle: 'Cuban Missile Crisis',
      subtitle: 'Soviet missiles 90 miles from Florida',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, opacity: 0.72, label: 'Cuba (missile sites)' },
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'United States' },
        { type: 'line', color: PAL.crimsonStroke, dash: '5,4', label: 'MRBM / IRBM arcs' },
        { type: 'line', color: PAL.navyStroke, dash: '5,4', label: 'Naval quarantine' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(OUT, 'eu_map_ww1_alliances_1914.svg'), fn: buildWW1Alliances1914 },
  { svgPath: path.join(OUT, 'eu_map_versailles_1919.svg'), fn: buildVersailles1919 },
  { svgPath: path.join(OUT, 'eu_map_expansion_1936_39.svg'), fn: buildExpansion1936_39 },
  { svgPath: path.join(OUT, 'cw_map_iron_curtain_1948.svg'), fn: buildIronCurtain1948 },
  { svgPath: path.join(OUT, 'cw_map_cuba_1962.svg'), fn: buildCuba1962 },
]).catch((e) => {
  console.error(e);
  process.exit(1);
});
