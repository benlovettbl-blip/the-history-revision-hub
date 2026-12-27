/**
 * scripts/lib/era_atlas_germany_builder.cjs
 * Shared Historical GIS Era Atlas builder for:
 *   - aqa_germany (8145/1A/B, 1890–1945)
 *   - cie_germany (0470/0977 Depth Study B, 1918–1945)
 *   - igcse_edexcel_germany (4HI1/01 Opt 3, 1918–1945)
 *
 * Uses REAL world_1914 (Versailles lost-territory hatch), world_1920 Weimar Republic
 * (solid 1.0 opacity so hatch never bleeds through), German Bundesländer (Rhineland/Ruhr/North),
 * world_1938 Greater German Reich, and NE 1:10m rivers & lakes.
 */
'use strict';

const {
  PAL,
  loadHistWorld,
  byNames,
  getDeLaenderByIds,
  getWeimar1920Features,
  makeConicProj,
  createEraAtlasContext,
} = require('./era_atlas_kit.cjs');

function buildGermanyEra1(cfg) {
  const mapId = `${cfg.idPrefix}1`;
  const bbox = [2.5, 45.2, 24.5, 56.2];
  const proj = makeConicProj(...bbox, 13.0, [48, 54]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [2, 2] });

  const w1914 = loadHistWorld('1914');
  const w1920 = loadHistWorld('1920');
  const empire1914 = byNames(w1914, ['German Empire']);
  const weimar1920 = getWeimar1920Features();
  const neighbours1920 = byNames(w1920, [
    'Poland', 'Czechoslovakia', 'Austria', 'France', 'Belgium', 'Netherlands',
    'Denmark', 'Switzerland', 'Italy', 'Lithuania', 'Hungary',
  ]);
  const rhinelandStates = getDeLaenderByIds(['DE-RP', 'DE-SL']);
  const ruhrState = getDeLaenderByIds(['DE-NW']);

  const territoriesSvg =
    // Underlay 1914 German Empire with lost-territory hatch (Alsace-Lorraine, Corridor, Posen, Upper Silesia, N. Schleswig)
    ctx.featureFill(empire1914, `url(#hatch-lost-${mapId})`, 1.0, PAL.crimsonStroke, 1.0) +
    // Solid Weimar 1920 on top (1.0 opacity so lost hatch never bleeds through!)
    ctx.featureFill(weimar1920, PAL.ochreFill, 1.0, PAL.ochreStroke, 1.65) +
    // Subtle Rhineland / Ruhr overlays
    ctx.featureFill(rhinelandStates, `url(#hatch-dmz-${mapId})`, 0.72, PAL.amberStroke, 1.1, '4,3') +
    ctx.featureFill(ruhrState, PAL.amberFill, 0.42, PAL.amberStroke, 1.1);

  const bordersSvg = ctx.featureStroke(neighbours1920, '#7c6e58', 0.9, '', 0.75);

  const overlaySvg = [
    ctx.seaLabel(7.2, 55.25, 'NORTH SEA'),
    ctx.seaLabel(17.4, 55.35, 'BALTIC SEA'),
    ctx.polLabel(4.2, 48.0, 'FRANCE'),
    ctx.polLabel(20.6, 51.6, 'POLAND'),
    ctx.cityDot(10.13, 54.32, 'Kiel', -13, -9, 'end', 4.3, '#1d4ed8'),
    ctx.cityDot(7.01, 51.45, 'Essen (Ruhr)', -13, 4, 'end', 4.3, '#b45309'),
    ctx.cityDot(13.4, 52.52, 'Berlin', 12, -9, 'start', 4.8, '#0f172a'),
    ctx.cityDot(11.33, 50.98, 'Weimar', 12, 4, 'start', 4.2, '#0f766e'),
    ctx.cityDot(11.58, 48.14, 'Munich', 12, 4, 'start', 4.2, '#991b1b'),
    ctx.cityDot(18.65, 54.35, 'Danzig', 12, -9, 'start', 4.0, '#991b1b'),
    ctx.cityDot(8.8, 46.17, 'Locarno', 12, 4, 'start', 4.0, '#1d4ed8'),
    ctx.pinAndCallout({
      num: '1', lon: 10.13, lat: 54.32, boxX: 908, boxY: 88, boxW: 460, color: '#1d4ed8',
      title: '1. Kiel Naval Base & 1918 Sailors’ Mutiny',
      sub: cfg.era1Pin1Sub,
    }),
    ctx.pinAndCallout({
      num: '2', lon: 13.4, lat: 52.52, boxX: 908, boxY: 222, boxW: 460, color: '#0f1c2e',
      title: '2. Berlin: Kaiser’s Reichstag to Republic (1918–20)',
      sub: 'Abdication (Nov 1918), Spartacist Uprising (1919) & Kapp Putsch (1920)',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 7.01, lat: 51.45, boxX: 28, boxY: 465, boxW: 446, color: '#b45309',
      title: '3. Krupp Works & 1923 Ruhr Occupation',
      sub: 'Industrial heartland occupied by French & Belgian troops; hyperinflation',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 8.8, lat: 46.17, boxX: 28, boxY: 642, boxW: 456, color: '#0f766e',
      title: '4. Stresemann’s Recovery: Locarno (1925) & Geneva',
      sub: 'Accepted western borders, League entry (1926) & Dawes/Young Plans',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 26, y: 82, w: 326, title: cfg.era1LegendTitle,
    items: [
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Weimar Republic Borders (Post-1919)' },
      { pattern: `hatch-lost-${mapId}`, stroke: PAL.crimsonStroke, label: 'Versailles Losses (1919)' },
      { pattern: `hatch-dmz-${mapId}`, stroke: PAL.amberStroke, label: 'Rhineland & 1923 Ruhr Zone' },
      { type: 'line', color: '#1d4ed8', dash: '5,3', label: '1918 Kiel Mutiny & Locarno Recovery' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era1Eyebrow,
    title: cfg.era1Title,
    pillText: cfg.era1Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Defeat in 1918 ended the Kaiser’s empire, stripping 13% of land before Stresemann stabilised Weimar by 1929.',
    footerSub: 'Reference Map: Kiel Naval Base, Ruhr Industrial Belt, Berlin, Weimar, Alsace-Lorraine, Polish Corridor & Locarno.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.04 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.4 }),
    overlaySvg,
    legendSvg,
  });
}

function buildGermanyEra2(cfg) {
  const mapId = `${cfg.idPrefix}2`;
  const bbox = [4.5, 46.8, 22.0, 55.6];
  const proj = makeConicProj(...bbox, 12.2, [48.5, 53.5]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [2, 2] });

  const w1920 = loadHistWorld('1920');
  const weimar1920 = getWeimar1920Features();
  const neighbours1920 = byNames(w1920, [
    'Poland', 'Czechoslovakia', 'Austria', 'France', 'Belgium', 'Netherlands', 'Denmark', 'Switzerland', 'Lithuania',
  ]);
  const northHeartlands = getDeLaenderByIds(['DE-SH', 'DE-MV']);

  const territoriesSvg =
    ctx.featureFill(weimar1920, PAL.ochreFill, 0.96, PAL.ochreStroke, 1.6) +
    ctx.featureFill(northHeartlands, PAL.crimsonFill, 0.72, PAL.crimsonStroke, 1.1);

  const bordersSvg = ctx.featureStroke(neighbours1920, '#7c6e58', 0.9, '', 0.75);

  const overlaySvg = [
    ctx.routeLine([[11.58, 48.14], [11.08, 49.45], [12.37, 51.34], [13.4, 52.52]], '#991b1b', 2.8, '6,4', `arr_red_${mapId}`, true, true),
    ctx.seaLabel(7.4, 54.85, 'NORTH SEA'),
    ctx.seaLabel(16.5, 55.1, 'BALTIC SEA'),
    ctx.cityDot(13.4, 52.52, 'Berlin (Reichstag)', 12, -10, 'start', 4.7, '#991b1b'),
    ctx.cityDot(13.06, 52.4, 'Potsdam', -13, 10, 'end', 4.1, '#0f1c2e'),
    ctx.cityDot(9.99, 53.55, 'Hamburg', -13, 4, 'end', 4.2, '#b45309'),
    ctx.cityDot(6.96, 50.94, 'Cologne (Ruhr)', -13, 4, 'end', 4.2, '#b45309'),
    ctx.cityDot(11.08, 49.45, 'Nuremberg', -13, 4, 'end', 4.2, '#991b1b'),
    ctx.cityDot(11.58, 48.14, 'Munich & Dachau', 12, 4, 'start', 4.3, '#991b1b'),
    ctx.cityDot(19.3, 53.5, 'Neudeck', 12, 4, 'start', 4.0, '#1d4ed8'),
    ctx.pinAndCallout({
      num: '1', lon: 6.96, lat: 50.94, boxX: 28, boxY: 365, boxW: 414, color: '#b45309',
      title: '1. Great Depression & 6 Million Unemployed',
      sub: 'US loan recalls after Oct 1929 shut factories across Ruhr & Hamburg',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 13.4, lat: 52.52, boxX: 904, boxY: 94, boxW: 464, color: '#991b1b',
      title: '2. Berlin: Backstairs Intrigue & Enabling Act (1933)',
      sub: 'Chancellor (30 Jan), Reichstag Fire (27 Feb) & Enabling Act (23 Mar)',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 11.58, lat: 48.14, boxX: 904, boxY: 560, boxW: 464, color: '#7f1d1d',
      title: '3. Dachau (Mar 1933) & Bad Wiessee (June 1934)',
      sub: 'First SS camp opened near Munich; Ernst Röhm purged in Long Knives',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 19.3, lat: 53.5, boxX: 904, boxY: 264, boxW: 464, color: '#1d4ed8',
      title: '4. Death of Hindenburg & Army Oath (Aug 1934)',
      sub: 'Hindenburg died at Neudeck; Hitler became Führer & army swore oath',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 26, y: 82, w: 326, title: cfg.era2LegendTitle,
    items: [
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Weimar Germany in Great Depression' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Northern Rural Nazi Strongholds' },
      { type: 'line', color: '#991b1b', dash: '5,3', label: 'Nazi Political Axis (Munich–Berlin)' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era2Eyebrow,
    title: cfg.era2Title,
    pillText: cfg.era2Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Mass unemployment of 6 million shattered Weimar coalitions, enabling backstairs intrigue and dictatorship by Aug 1934.',
    footerSub: 'Reference Map: Berlin Reichstag & Kroll Opera, Potsdam, Ruhr Industrial Cities, Nuremberg, Munich & Dachau (1933).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.04 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.4 }),
    overlaySvg,
    legendSvg,
  });
}

function buildGermanyEra3(cfg) {
  const mapId = `${cfg.idPrefix}3`;
  const bbox = [4.0, 46.2, 24.5, 55.8];
  const proj = makeConicProj(...bbox, 14.0, [48, 54]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [2, 2] });

  const w1938 = loadHistWorld('1938');
  const reich1938 = byNames(w1938, ['Germany']);
  const neighbours1938 = byNames(w1938, [
    'Poland', 'Czechoslovakia', 'France', 'Belgium', 'Netherlands', 'Denmark', 'Switzerland', 'Italy', 'Hungary', 'Lithuania',
  ]);

  const territoriesSvg = ctx.featureFill(reich1938, PAL.slateFill, 0.92, PAL.slateStroke, 1.5);
  const bordersSvg = ctx.featureStroke(neighbours1938, '#7c6e58', 0.9, '', 0.78);

  const overlaySvg = [
    ctx.seaLabel(7.4, 55.1, 'NORTH SEA'),
    ctx.seaLabel(17.5, 55.1, 'BALTIC SEA'),
    ctx.polLabel(14.5, 47.4, 'AUSTRIA (1938)'),
    ctx.cityDot(13.16, 52.43, 'Berlin & Wannsee', -13, -9, 'end', 4.6, '#991b1b'),
    ctx.cityDot(11.08, 49.45, 'Nuremberg', -13, 4, 'end', 4.2, '#991b1b'),
    ctx.cityDot(6.96, 50.94, 'Cologne', -13, 4, 'end', 4.3, '#1d4ed8'),
    ctx.cityDot(13.74, 51.05, 'Dresden', 12, 4, 'start', 4.2, '#1d4ed8'),
    ctx.cityDot(11.58, 48.14, 'Munich', -13, 4, 'end', 4.3, '#1d4ed8'),
    ctx.cityDot(19.2, 50.03, 'Auschwitz-Birkenau', -13, 14, 'end', 4.5, '#7f1d1d'),
    ctx.cityDot(21.49, 54.08, 'Wolf’s Lair', -13, -9, 'end', 4.3, '#1d4ed8'),
    ctx.pinAndCallout({
      num: '1', lon: 6.96, lat: 50.94, boxX: 28, boxY: 375, boxW: 400, color: '#1d4ed8',
      title: '1. Cologne: Edelweiss Pirates & Allied Raids',
      sub: 'Working-class youth defied Hitler Youth; bombing devastated Rhineland',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 11.58, lat: 48.14, boxX: 28, boxY: 642, boxW: 454, color: '#1d4ed8',
      title: '2. Munich: White Rose Group (1942–1943)',
      sub: 'Sophie & Hans Scholl printed leaflets before execution in Feb 1943',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 21.49, lat: 54.08, boxX: 904, boxY: 94, boxW: 464, color: '#1d4ed8',
      title: '3. Wolf’s Lair: July Bomb Plot (20 July 1944)',
      sub: 'Colonel Claus von Stauffenberg’s bomb narrowly missed Hitler',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 19.2, lat: 50.03, boxX: 892, boxY: 618, boxW: 476, color: '#7f1d1d',
      title: '4. Wannsee (Jan 1942) & The Final Solution',
      sub: 'SS coordinated extermination across occupied Poland (6 million Jews)',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 26, y: 82, w: 334, title: cfg.era3LegendTitle,
    items: [
      { color: PAL.slateFill, stroke: PAL.slateStroke, label: 'Greater German Reich (Late 1938 GIS)' },
      { type: 'dot', color: '#991b1b', label: 'Terror, Wannsee & Deportation Sites' },
      { type: 'dot', color: '#1d4ed8', label: 'Allied Bombing & Resistance Centres' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era3Eyebrow,
    title: cfg.era3Title,
    pillText: cfg.era3Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Nazi rule combined propaganda and terror with the Final Solution, while wartime bombing and resistance tested the regime.',
    footerSub: 'Reference Map: Berlin & Wannsee, Nuremberg, Cologne (Edelweiss Pirates), Munich (White Rose), Dresden, Auschwitz & Wolf’s Lair.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.04 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.4 }),
    overlaySvg,
    legendSvg,
  });
}

module.exports = { buildGermanyEra1, buildGermanyEra2, buildGermanyEra3 };
