/**
 * scripts/lib/era_atlas_usa_builder.cjs
 * Shared Historical GIS Era Atlas builder for:
 *   - cie_usa (0470/0977 Depth Study D, 1919–41)
 *   - igcse_edexcel_usa (4HI1/02 Opt A3, 1918–41)
 *
 * Uses NE 1:10m coastlines + NE 1:50m admin-1 US state outlines (all 48 contiguous states!)
 * + real NE 1:10m Great Lakes & rivers (Mississippi, Missouri, Ohio, Tennessee, Colorado).
 */
'use strict';

const {
  PAL,
  makeConicProj,
  createEraAtlasContext,
} = require('./era_atlas_kit.cjs');

const BBOX = [-126, 24, -66.5, 49.5];

function makeUsaCtx(mapId) {
  const proj = makeConicProj(...BBOX, -96, [29.5, 45.5], [30, 16]);
  return createEraAtlasContext({ mapId, proj, bbox: BBOX, gratStep: [10, 10] });
}

function buildUsaEra1(cfg) {
  const mapId = `${cfg.idPrefix}1`;
  const ctx = makeUsaCtx(mapId);
  const boomStates = new Set(['Michigan', 'Illinois', 'Ohio', 'Pennsylvania', 'New York', 'Indiana']);
  const southStates = new Set(['Mississippi', 'Alabama', 'Georgia', 'Louisiana', 'South Carolina', 'Arkansas', 'Tennessee']);

  const baseLandOverrideSvg = ctx.usStatesSvg({
    highlightSet: boomStates,
    highlightFill: PAL.sapphireFill,
    highlightStroke: PAL.sapphireStroke,
  }) + ctx.usStatesSvg({
    highlightSet: southStates,
    highlightFill: PAL.crimsonFill,
    highlightStroke: PAL.crimsonStroke,
    baseFill: 'none',
    baseStroke: 'none',
  });

  const overlaySvg = [
    ctx.routeLine([[-90.2, 32.3], [-89.0, 36.8], [-87.6, 41.8]], '#0f766e', 2.8, '6,4', `arr_green_${mapId}`, true, true),
    ctx.routeLine([[-84.4, 33.7], [-79.2, 37.0], [-74.0, 40.7]], '#0f766e', 2.8, '6,4', `arr_green_${mapId}`, true, true),
    ctx.seaLabel(-121.0, 30.0, 'PACIFIC OCEAN'),
    ctx.seaLabel(-71.0, 31.8, 'ATLANTIC OCEAN'),
    ctx.seaLabel(-90.0, 26.2, 'Gulf of Mexico'),
    ctx.polLabel(-102.0, 41.8, 'FARM BELT'),
    ctx.cityDot(-83.05, 42.33, 'Detroit (Ford Model T)', 12, -5, 'start', 4.6, '#0369a1'),
    ctx.cityDot(-87.63, 41.88, 'Chicago (Al Capone)', -12, 4, 'end', 4.6, '#991b1b'),
    ctx.cityDot(-74.0, 40.71, 'New York (Wall St & Harlem)', 12, 4, 'start', 4.6, '#0369a1'),
    ctx.cityDot(-118.24, 34.05, 'Hollywood (Cinema)', -12, 4, 'end', 4.6, '#b45309'),
    ctx.cityDot(-85.01, 35.49, 'Dayton, TN (Monkey Trial)', 12, 6, 'start', 4.5, '#6b3e7c'),
    ctx.cityDot(-90.18, 32.3, 'Mississippi (Jim Crow)', 12, 8, 'start', 4.5, '#991b1b'),
    ctx.pinAndCallout({
      num: '1', lon: -83.05, lat: 42.33, boxX: 1020, boxY: 88, boxW: 350, color: '#0369a1',
      title: 'INDUSTRIAL BOOM BELT',
      sub: 'Cars, steel, glass, oil & advertising',
    }),
    ctx.pinAndCallout({
      num: '2', lon: -90.18, lat: 32.3, boxX: 1020, boxY: 152, boxW: 350, color: '#0f766e',
      title: 'GREAT MIGRATION',
      sub: 'Black families moving north for work & safety',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 282, title: cfg.era1LegendTitle,
    items: [
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'Northern Boom Belt States' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Jim Crow South (Migration Origin)' },
      { type: 'line', color: '#0f766e', dash: '5,3', label: 'Great Migration Routes' },
      { type: 'dot', color: '#6b3e7c', label: 'Culture War Flashpoints' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era1Eyebrow,
    title: cfg.era1Title,
    pillText: cfg.era1Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Mass production lifted northern cities while Jim Crow violence, Prohibition, and farm debt divided America.',
    footerSub: 'Detailing Detroit car plants, Hollywood, Chicago crime, Great Migration north, and rural Tennessee.',
    baseLandOverrideSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.08 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.25 }),
    overlaySvg,
    legendSvg,
  });
}

function buildUsaEra2(cfg) {
  const mapId = `${cfg.idPrefix}2`;
  const ctx = makeUsaCtx(mapId);
  const dustBowlStates = new Set(['Oklahoma', 'Kansas', 'Texas', 'New Mexico', 'Colorado']);

  const baseLandOverrideSvg = ctx.usStatesSvg({
    highlightSet: dustBowlStates,
    highlightFill: PAL.amberFill,
    highlightStroke: PAL.amberStroke,
  });

  const overlaySvg = [
    ctx.routeLine([[-98.5, 36.0], [-106.0, 35.2], [-113.5, 35.6], [-119.5, 36.7]], '#b45309', 3.0, '7,4', `arr_amber_${mapId}`, true, true),
    ctx.seaLabel(-121.0, 30.0, 'PACIFIC OCEAN'),
    ctx.seaLabel(-71.0, 31.8, 'ATLANTIC OCEAN'),
    ctx.seaLabel(-90.0, 26.2, 'Gulf of Mexico'),
    ctx.polLabel(-100.5, 42.2, 'GREAT PLAINS'),
    ctx.cityDot(-74.0, 40.71, 'Wall St, NY (Oct 1929)', 12, -4, 'start', 4.6, '#991b1b'),
    ctx.cityDot(-77.04, 38.9, 'Washington (Bonus Army)', 12, 12, 'start', 4.6, '#991b1b'),
    ctx.cityDot(-97.52, 35.47, 'Oklahoma (Dust Bowl)', 12, 4, 'start', 4.6, '#b45309'),
    ctx.cityDot(-114.74, 36.02, 'Hoover Dam (1931–36)', 12, -8, 'start', 4.5, '#0369a1'),
    ctx.cityDot(-119.78, 36.74, 'California (Okies)', -12, -6, 'end', 4.6, '#0f766e'),
    ctx.cityDot(-87.63, 41.88, 'Chicago (Bank Runs)', -12, -4, 'end', 4.5, '#7f1d1d'),
    ctx.pinAndCallout({
      num: '1', lon: -74.0, lat: 40.71, boxX: 1020, boxY: 88, boxW: 350, color: '#991b1b',
      title: '12 MILLION UNEMPLOYED',
      sub: 'Peak 1933 crisis after 1929 stock collapse',
    }),
    ctx.pinAndCallout({
      num: '2', lon: -97.52, lat: 35.47, boxX: 1020, boxY: 152, boxW: 350, color: '#b45309',
      title: 'DUST BOWL EXODUS',
      sub: 'Drought drove Okies west to California',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 282, title: cfg.era2LegendTitle,
    items: [
      { color: PAL.amberFill, stroke: PAL.amberStroke, label: 'Dust Bowl Plains States (1930s)' },
      { type: 'line', color: '#b45309', dash: '6,3', label: 'Route 66 Okie Exodus West' },
      { type: 'dot', color: '#991b1b', label: 'Crash & Bonus Army Crisis' },
      { type: 'dot', color: '#0369a1', label: 'Hoover Federal Dam Site' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era2Eyebrow,
    title: cfg.era2Title,
    pillText: cfg.era2Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Speculation collapsed on Black Tuesday (29 October 1929), spreading unemployment, Hoovervilles, and Dust Bowl ruin.',
    footerSub: 'Showing Wall Street crash epicentre, Oklahoma Dust Bowl, Okie migration west, Hoover Dam, and 1932 Bonus Army.',
    baseLandOverrideSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.08 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.25 }),
    overlaySvg,
    legendSvg,
  });
}

function buildUsaEra3(cfg) {
  const mapId = `${cfg.idPrefix}3`;
  const ctx = makeUsaCtx(mapId);
  const tvaStates = new Set(['Tennessee', 'Alabama', 'Kentucky', 'Georgia', 'North Carolina', 'Virginia', 'Mississippi']);

  const baseLandOverrideSvg = ctx.usStatesSvg({
    highlightSet: tvaStates,
    highlightFill: PAL.sageFill,
    highlightStroke: PAL.sageStroke,
  });

  const overlaySvg = [
    ctx.seaLabel(-121.0, 30.0, 'PACIFIC OCEAN'),
    ctx.seaLabel(-71.0, 31.8, 'ATLANTIC OCEAN'),
    ctx.seaLabel(-90.0, 26.2, 'Gulf of Mexico'),
    ctx.polLabel(-108.0, 43.2, 'CCC PARKS & FORESTS'),
    ctx.cityDot(-77.04, 38.9, 'Washington (FDR & Court)', 12, -2, 'start', 4.6, '#0f766e'),
    ctx.cityDot(-83.92, 35.96, 'Tennessee Valley (TVA)', 12, 4, 'start', 4.6, '#0369a1'),
    ctx.cityDot(-91.19, 30.45, 'Louisiana (Huey Long)', 12, 10, 'start', 4.5, '#b45309'),
    ctx.cityDot(-83.05, 42.33, 'Detroit (War Plants)', 12, -6, 'start', 4.6, '#6b3e7c'),
    ctx.cityDot(-118.24, 34.05, 'Los Angeles (Aircraft)', -12, 6, 'end', 4.6, '#0f766e'),
    ctx.cityDot(-74.0, 40.71, 'New York (WPA Bridges)', 12, -8, 'start', 4.5, '#0f766e'),
    ctx.pinAndCallout({
      num: '1', lon: -83.92, lat: 35.96, boxX: 1020, boxY: 88, boxW: 350, color: '#0f766e',
      title: 'ALPHABET AGENCIES',
      sub: 'CCC, AAA, TVA, WPA & Social Security',
    }),
    ctx.pinAndCallout({
      num: '2', lon: -83.05, lat: 42.33, boxX: 1020, boxY: 152, boxW: 350, color: '#0f766e',
      title: '1940–41 WAR RECOVERY',
      sub: 'Lend-Lease orders ended the Depression',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 282, title: cfg.era3LegendTitle,
    items: [
      { color: PAL.sageFill, stroke: PAL.sageStroke, label: 'TVA Basin Hydroelectric States' },
      { type: 'dot', color: '#0f766e', label: 'New Deal & WPA Centres' },
      { type: 'dot', color: '#b45309', label: 'Huey Long / Critics' },
      { type: 'dot', color: '#6b3e7c', label: 'Arsenal of Democracy Plants' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era3Eyebrow,
    title: cfg.era3Title,
    pillText: cfg.era3Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Alphabet Agencies brought relief, dams, and union rights—yet Second World War production ended mass unemployment.',
    footerSub: 'Highlighting Washington D.C. legislation, TVA power dams, Louisiana opposition, and California/Detroit war plants.',
    baseLandOverrideSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.08 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.25 }),
    overlaySvg,
    legendSvg,
  });
}

module.exports = { buildUsaEra1, buildUsaEra2, buildUsaEra3 };
