/**
 * scripts/lib/era_atlas_russia_builder.cjs
 * Shared Historical GIS Era Atlas builder for:
 *   - cie_russia (0470/0977 Depth Study C, 1905–41)
 *   - igcse_edexcel_ussr (4HI1/01 Opt 5, 1924–53)
 *
 * Uses REAL world_1914 (Tsarist Russia), world_1920 (Brest-Litovsk ceded + USSR +
 * organic Chaikin-smoothed Red Heartland), world_1938 (USSR industrial/terror/Gulag/WWII),
 * NE 1:10m rivers & lakes, and Puppeteer-verified 0-overlap pins (fixing Moscow x Ekaterinburg!).
 */
'use strict';

const {
  PAL,
  loadHistWorld,
  byNames,
  smoothClosedRing,
  makeConicProj,
  createEraAtlasContext,
} = require('./era_atlas_kit.cjs');

function buildRussiaEra1Tsarist(cfg) {
  const mapId = `${cfg.idPrefix}1`;
  const bbox = [14, 41.0, 62, 65];
  const proj = makeConicProj(...bbox, 36, [48, 60]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [8, 6] });

  const w1914 = loadHistWorld('1914');
  const empire = byNames(w1914, ['Russian Empire']);
  const neighbours = byNames(w1914, ['German Empire', 'Austro-Hungarian Empire', 'Ottoman Empire', 'Romania', 'Sweden', 'Norway']);

  const territoriesSvg =
    ctx.featureFill(empire, PAL.ochreFill, 0.72, PAL.ochreStroke, 1.1) +
    ctx.featureFill(neighbours, '#e8e0cc', 0.75, '#7c6e58', 0.85);

  const bordersSvg = ctx.featureStroke([...empire, ...neighbours], '#6b5f4b', 0.85, '', 0.76);

  const overlaySvg = [
    ctx.routeLine([[21.0, 52.2], [25.0, 55.2], [28.3, 57.8], [30.3, 59.9]], '#991b1b', 2.6, '6,4', `arr_red_${mapId}`, true, true),
    ctx.seaLabel(19, 57, 'BALTIC SEA'),
    ctx.seaLabel(34.5, 43.9, 'BLACK SEA'),
    ctx.polLabel(46.5, 57.2, 'RUSSIAN EMPIRE'),
    ctx.cityDot(30.3, 59.9, 'Petrograd (St Petersburg)', 12, -8, 'start', 4.8, '#991b1b'),
    ctx.cityDot(37.6, 55.8, 'Moscow', 12, 4, 'start', 4.7, '#b45309'),
    ctx.cityDot(28.3, 57.8, 'Pskov (Abdication, 1917)', -12, 16, 'end', 4.5, '#1d4ed8'),
    ctx.cityDot(21.0, 52.2, 'Warsaw (Front)', -12, -4, 'end', 4.5, '#0f766e'),
    ctx.cityDot(30.5, 50.4, 'Kiev', 12, 4, 'start', 4.5, '#991b1b'),
    ctx.pinAndCallout({
      num: '1', lon: 30.3, lat: 59.9, boxX: 906, boxY: 94, boxW: 464, color: '#991b1b',
      title: '1. Bloody Sunday (1905) & March 1917',
      sub: 'Both revolutions ignited inside Petrograd’s factories & garrison',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 28.3, lat: 57.8, boxX: 906, boxY: 688, boxW: 464, color: '#1d4ed8',
      title: '2. Pskov (15 March 1917)',
      sub: 'Nicholas II abdicated aboard the Imperial Train ending 300 years',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 332, title: cfg.era1LegendTitle,
    items: [
      { type: 'dot', color: '#991b1b', label: 'Revolutionary Capitals & Unrest' },
      { type: 'dot', color: '#1d4ed8', label: 'Imperial Crisis & Abdication (Pskov)' },
      { type: 'dot', color: '#0f766e', label: '1914–1917 Eastern Front Line' },
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Russian Empire (1914 Borders)' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era1Eyebrow,
    title: cfg.era1Title,
    pillText: cfg.era1Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Autocracy survived 1905 through concessions and repression, yet WWI defeat shattered support in March 1917.',
    footerSub: 'Reference Map: St Petersburg/Petrograd, Moscow, Pskov, Warsaw, Kiev & Eastern Front (HistoryStep GIS).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.08 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.35 }),
    overlaySvg,
    legendSvg,
  });
}

function buildRussiaEra2CivilWar(cfg) {
  const mapId = `${cfg.idPrefix}2`;
  const bbox = [20, 44, 80, 65];
  const proj = makeConicProj(...bbox, 48, [48, 60]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [10, 6] });

  const w1920 = loadHistWorld('1920');
  const ussr = byNames(w1920, ['USSR']);
  const ceded = byNames(w1920, ['Poland', 'Finland', 'Estonia', 'Latvia', 'Lithuania', 'Ukraine', 'White Russia']);
  const southRus = byNames(w1920, ['South Russia']);
  const ussrClipD = ussr.map((f) => ctx.featurePathD(f, 0.7)).filter(Boolean).map((d) => `<path d="${d}"/>`).join('');

  const redHeartland = smoothClosedRing([
    [28.5, 59.8], [31.5, 62.2], [38.5, 62.8], [46.5, 62.0], [52.0, 59.2],
    [53.0, 55.2], [50.4, 51.6], [46.2, 49.4], [41.5, 49.0], [36.4, 50.6],
    [32.5, 53.0], [29.8, 56.8], [28.5, 59.8],
  ], 2);

  const territoriesSvg =
    ctx.featureFill(ceded, `url(#hatch-lost-${mapId})`, 0.56, PAL.ochreStroke, 1.0) +
    ctx.featureFill(southRus, PAL.sapphireFill, 0.65, PAL.sapphireStroke, 1.0) +
    (ussrClipD
      ? `<g clip-path="url(#ussr_cw_${mapId})">${ctx.polyTint(redHeartland, PAL.crimsonFill, 0.85, PAL.crimsonStroke, 1.7)}</g>`
      : ctx.polyTint(redHeartland, PAL.crimsonFill, 0.85, PAL.crimsonStroke, 1.7));

  const bordersSvg = ctx.featureStroke([...ceded, ...ussr, ...southRus], '#6b5f4b', 0.85, '', 0.74);

  const overlaySvg = [
    ctx.routeLine([[73.4, 55.0], [60.6, 56.8], [49.0, 56.4], [37.6, 55.8]], '#1d4ed8', 2.8, '7,4', `arr_blue_${mapId}`, true, true),
    ctx.polLabel(41.5, 58.6, 'RED HEARTLAND'),
    ctx.polLabel(68.0, 53.0, 'SIBERIA (WHITES)'),
    ctx.cityDot(23.7, 52.1, 'Brest-Litovsk (1918)', -11, -7, 'end', 4.5, '#b45309'),
    ctx.cityDot(29.8, 60.0, 'Kronstadt (1921)', -11, -9, 'end', 4.6, '#991b1b'),
    ctx.cityDot(37.6, 55.8, 'Moscow (Red Capital)', -11, 14, 'end', 4.8, '#991b1b'),
    ctx.cityDot(44.5, 48.7, 'Tsaritsyn', 12, 6, 'start', 4.5, '#1d4ed8'),
    ctx.cityDot(60.6, 56.8, 'Ekaterinburg (1918)', 12, -10, 'start', 4.5, '#991b1b'),
    ctx.cityDot(73.4, 55.0, 'Omsk (Kolchak HQ)', -11, 18, 'end', 4.5, '#1d4ed8'),
    ctx.pinAndCallout({
      num: '1', lon: 29.8, lat: 60.0, boxX: 906, boxY: 94, boxW: 464, color: '#991b1b',
      title: cfg.era2Callout1Title,
      sub: cfg.era2Callout1Sub,
    }),
    ctx.pinAndCallout({
      num: '2', lon: 73.4, lat: 55.0, boxX: 906, boxY: 688, boxW: 464, color: '#1d4ed8',
      title: cfg.era2Callout2Title,
      sub: cfg.era2Callout2Sub,
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 334, title: cfg.era2LegendTitle,
    items: [
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Bolshevik Red Heartland' },
      { pattern: `hatch-lost-${mapId}`, stroke: PAL.ochreStroke, label: 'Brest-Litovsk Ceded Losses (1918)' },
      { type: 'line', color: '#1d4ed8', dash: '6,3', label: 'White Army Advance (Kolchak)' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era2Eyebrow,
    title: cfg.era2Title,
    pillText: cfg.era2Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: cfg.era2FooterLeft,
    footerSub: cfg.era2FooterSub,
    extraDefs: ussrClipD ? `<clipPath id="ussr_cw_${mapId}">${ussrClipD}</clipPath>` : '',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.12 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

function buildRussiaEra3Stalin(cfg) {
  const mapId = `${cfg.idPrefix}3`;
  const bbox = [24, 44, 78, 66];
  const proj = makeConicProj(...bbox, 48, [48, 60]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [10, 6] });

  const w1938 = loadHistWorld('1938');
  const ussr = byNames(w1938, ['USSR']);
  const neighbours = byNames(w1938, ['Poland', 'Romania', 'Finland', 'Estonia', 'Latvia', 'Lithuania', 'Turkey', 'Iran']);

  const territoriesSvg =
    ctx.featureFill(ussr, PAL.sageFill, 0.56, PAL.sageStroke, 1.0) +
    ctx.featureFill(neighbours, '#e8e0cc', 0.72, '#7c6e58', 0.85);

  const bordersSvg = ctx.featureStroke([...ussr, ...neighbours], '#6b5f4b', 0.85, '', 0.76);

  const overlaySvg = [
    ctx.routeLine([[37.6, 55.8], [48.5, 55.2], [58.9, 53.4]], '#0f766e', 2.7, '6,4', `arr_green_${mapId}`, true, true),
    ctx.polLabel(32.0, 49.5, 'UKRAINE'),
    ctx.polLabel(56.5, 48.8, 'KAZAKHSTAN'),
    ctx.cityDot(30.3, 59.9, 'Leningrad (Kirov, 1934)', 12, -8, 'start', 4.6, '#991b1b'),
    ctx.cityDot(34.4, 62.8, 'Belomor Canal (Gulag)', 12, 4, 'start', 4.5, '#7f1d1d'),
    ctx.cityDot(37.6, 55.8, 'Moscow (Show Trials)', 12, 4, 'start', 4.8, '#991b1b'),
    ctx.cityDot(36.2, 50.0, 'Kharkiv (Holodomor)', 12, -4, 'start', 4.5, '#b45309'),
    ctx.cityDot(35.1, 47.9, 'Dnieproges Dam', -12, 16, 'end', 4.5, '#0f766e'),
    ctx.cityDot(58.9, 53.4, 'Magnitogorsk (Steel)', 12, 4, 'start', 4.6, '#0f766e'),
    ctx.pinAndCallout({
      num: '1', lon: 58.9, lat: 53.4, boxX: 906, boxY: 94, boxW: 464, color: '#0f766e',
      title: '1. Heavy Industry Beyond the Urals',
      sub: 'Magnitogorsk & Dnieproges built steel and power for defence',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 36.2, lat: 50.0, boxX: 906, boxY: 688, boxW: 464, color: '#b45309',
      title: '2. Human Cost (1929–1939)',
      sub: 'Millions perished in famine, deportations & NKVD labour camps',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 334, title: cfg.era3LegendTitle,
    items: [
      { type: 'dot', color: '#991b1b', label: 'Purge & Show Trial Centres' },
      { type: 'dot', color: '#7f1d1d', label: 'Gulag Forced-Labour Projects' },
      { type: 'dot', color: '#b45309', label: 'Collectivisation Famine Epicentre' },
      { type: 'dot', color: '#0f766e', label: 'Five-Year Plan Flagship Sites' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era3Eyebrow,
    title: cfg.era3Title,
    pillText: cfg.era3Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Rapid heavy industry at Magnitogorsk & Dnieproges came alongside Holodomor famine and Gulag terror.',
    footerSub: 'Reference Map: Moscow, Leningrad, Belomor Canal, Kharkiv, Dnieproges, Magnitogorsk & Ural industrial belt.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.12 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

function buildUssrGulagsWar1934_1953(cfg) {
  const mapId = `${cfg.idPrefix}3g`;
  const bbox = [24, 43, 148, 69];
  const proj = makeConicProj(...bbox, 78, [50, 65]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [15, 10] });

  const w1938 = loadHistWorld('1938');
  const ussr = byNames(w1938, ['USSR']);
  const territoriesSvg = ctx.featureFill(ussr, PAL.crimsonFill, 0.56, PAL.crimsonStroke, 0.95);
  const bordersSvg = ctx.featureStroke(ussr, '#6b5f4b', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.routeLine([[30.3, 59.9], [48.0, 63.0], [64.0, 67.5], [108.0, 66.0], [148.0, 62.5]], '#7f1d1d', 2.4, '5,4', '', true, true),
    ctx.polLabel(84.0, 56.5, 'SOVIET UNION (USSR, 1934–1953)'),
    ctx.cityDot(30.3, 59.9, 'Leningrad (Kirov 1934)', -11, -8, 'end', 4.6, '#991b1b'),
    ctx.cityDot(37.6, 55.8, 'Moscow (Show Trials)', -11, 14, 'end', 4.7, '#991b1b'),
    ctx.cityDot(44.5, 48.7, 'Stalingrad (1942–43)', 12, 6, 'start', 4.7, '#1d4ed8'),
    ctx.cityDot(64.0, 67.5, 'Vorkuta (Arctic Gulag)', 12, 4, 'start', 4.6, '#7f1d1d'),
    ctx.cityDot(144.0, 62.0, 'Kolyma Camps', -11, 14, 'end', 4.6, '#7f1d1d'),
    ctx.pinAndCallout({
      num: '1', lon: 37.6, lat: 55.8, boxX: 24, boxY: 602, boxW: 416, color: '#991b1b',
      title: '1. Great Terror & Show Trials (1936–38)',
      sub: 'Yezhov’s NKVD executed Old Bolsheviks & Red Army leaders',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 44.5, lat: 48.7, boxX: 468, boxY: 688, boxW: 416, color: '#1d4ed8',
      title: '2. Great Patriotic War (1941–45)',
      sub: 'Stalingrad & Leningrad broke Hitler; 27m Soviet dead',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 64.0, lat: 67.5, boxX: 912, boxY: 94, boxW: 462, color: '#7f1d1d',
      title: '3. Arctic & Siberian Gulag Empire',
      sub: 'Forced-labour network stretched from Solovki to Kolyma',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 334, title: cfg.era3gLegendTitle,
    items: [
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'USSR Territory (1938 Historical GIS)' },
      { type: 'dot', color: '#7f1d1d', label: 'Gulag Forced-Labour Camps' },
      { type: 'dot', color: '#1d4ed8', label: '1941–45 Turning Points (Stalingrad)' },
      { type: 'line', color: '#7f1d1d', dash: '5,4', label: 'Deportation Rail Axis to Siberia' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era3gEyebrow,
    title: cfg.era3gTitle,
    pillText: cfg.era3gPill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'From the 1936–38 Great Terror to Stalingrad and post-war rebuilding, Stalin ruled through fear and mass mobilisation.',
    footerSub: 'Reference Map: Leningrad, Moscow, Stalingrad, Vorkuta & Kolyma Gulag Network (1934–1953).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.25 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 4, width: 1.15, opacity: 0.68 }),
    overlaySvg,
    legendSvg,
  });
}

module.exports = {
  buildRussiaEra1Tsarist,
  buildRussiaEra2CivilWar,
  buildRussiaEra3Stalin,
  buildUssrGulagsWar1934_1953,
};
