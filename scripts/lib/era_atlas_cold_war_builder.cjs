/**
 * scripts/lib/era_atlas_cold_war_builder.cjs
 * Shared Historical GIS Era Atlas builder for:
 *   - aqa_cold_war (8145/1B/C)
 *   - igcse_edexcel_cold_war (4HI1/01 Opt 6)
 *
 * Uses REAL world_1960 boundaries, German Bundesländer FRG/GDR split,
 * independent Yugoslavia, Vietnam clipped at 17°N, and NE 1:10m rivers/lakes.
 */
'use strict';

const {
  PAL,
  loadHistWorld,
  byNames,
  getColdWarGermanStates,
  makeConicProj,
  makeEquirectProj,
  createEraAtlasContext,
} = require('./era_atlas_kit.cjs');

function buildColdWarEuropeEra1(cfg) {
  const mapId = `${cfg.idPrefix}1`;
  const bbox = [-4.0, 34.6, 39.0, 56.5];
  const proj = makeConicProj(...bbox, 16.5, [42, 52]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [6, 6] });

  const w1960 = loadHistWorld('1960');
  const { frg, gdr } = getColdWarGermanStates();
  const natoNames = ['United Kingdom', 'France', 'Italy', 'Belgium', 'Netherlands', 'Denmark', 'Norway', 'Portugal', 'Greece', 'Turkey'];
  const wpNames = ['Poland', 'Czechoslovakia', 'Hungary', 'Romania', 'Bulgaria', 'Albania', 'USSR'];
  const natoFeats = byNames(w1960, natoNames);
  const wpFeats = byNames(w1960, wpNames);
  const yugoFeats = byNames(w1960, ['Yugoslavia']);

  const territoriesSvg =
    ctx.featureFill(natoFeats, PAL.sapphireFill, 0.72, PAL.sapphireStroke, 0.9) +
    ctx.featureFill(frg, PAL.sapphireFill, 0.92, PAL.sapphireStroke, 1.35) +
    ctx.featureFill(wpFeats, PAL.crimsonFill, 0.78, PAL.crimsonStroke, 0.9) +
    ctx.featureFill(gdr, PAL.crimsonFill, 0.94, PAL.crimsonStroke, 1.35) +
    ctx.featureFill(yugoFeats, PAL.ochreFill, 0.88, PAL.ochreStroke, 1.3);

  const bordersSvg = ctx.featureStroke([...natoFeats, ...wpFeats, ...yugoFeats], '#6b5f4b', 0.85, '', 0.7);

  const overlaySvg = [
    // Iron Curtain + Berlin Airlift corridors
    ctx.routeLine([[10.8, 54.0], [11.0, 52.2], [12.1, 50.25], [13.7, 48.75], [16.4, 47.8], [16.1, 46.8], [13.75, 45.65]], '#7f1d1d', 3.2, '6,3', '', false, true),
    ctx.routeLine([[9.99, 53.55], [13.4, 52.52]], '#1d4ed8', 2.4, '4,2.5', `arr_blue_${mapId}`, false, true),
    ctx.routeLine([[8.68, 50.11], [13.4, 52.52]], '#1d4ed8', 2.4, '4,2.5', `arr_blue_${mapId}`, false, true),
    ctx.polLabel(2.3, 47.0, 'FRANCE'),
    ctx.polLabel(8.6, 50.2, 'FRG'),
    ctx.polLabel(19.6, 52.4, 'POLAND'),
    ctx.polLabel(30.5, 53.8, 'USSR'),
    ctx.polLabel(23.8, 39.2, 'GREECE'),
    ctx.cityDot(2.35, 48.85, 'Paris', -9, 4, 'end'),
    ctx.cityDot(21.01, 52.23, 'Warsaw', 9, 4),
    ctx.cityDot(19.04, 47.5, 'Budapest', 9, 4),
    ctx.pinAndCallout({
      num: '1', lon: 34.16, lat: 44.5, boxX: 980, boxY: 84, boxW: 388, color: '#0f766e',
      title: '1. Yalta (Feb 45) & Potsdam (Jul 45)',
      sub: '4 German zones agreed; Atom Bomb strained trust',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 13.06, lat: 52.4, boxX: 516, boxY: 84, boxW: 386, color: '#1d4ed8',
      title: '2. Berlin Blockade & Airlift (1948–49)',
      sub: '277,000 flights beat blockade; FRG, GDR & NATO formed',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 14.43, lat: 50.08, boxX: 980, boxY: 310, boxW: 388, color: '#991b1b',
      title: '3. Soviet Expansion & Prague Coup (1948)',
      sub: 'Satellite states controlled via Cominform & Comecon',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 20.46, lat: 44.82, boxX: 26, boxY: 576, boxW: 348, color: '#b45309',
      title: '4. Tito’s Yugoslavia Split (1948)',
      sub: 'Stalin expelled Tito for resisting Soviet control',
    }),
    ctx.pinAndCallout({
      num: '5', lon: 23.72, lat: 37.98, boxX: 980, boxY: 642, boxW: 388, color: '#1e40af',
      title: '5. Truman Doctrine & Marshall Plan (1947)',
      sub: 'US aid to Greece/Turkey ($400m) & Western Europe ($13bn)',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 336, title: cfg.era1LegendTitle,
    items: [
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'Western Europe (Marshall Aid & NATO)' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Soviet Satellite Bloc (Cominform)' },
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Tito’s Independent Yugoslavia (1948)' },
      { type: 'line', color: '#7f1d1d', dash: '6,3', label: 'Iron Curtain Dividing Line' },
      { type: 'line', color: '#1d4ed8', dash: '4,2', label: 'Allied Berlin Airlift (1948–49)' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era1Eyebrow,
    title: cfg.era1Title,
    pillText: cfg.era1Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Europe split into rival ideological blocs across the Iron Curtain, leaving Berlin a Western outpost inside Soviet territory.',
    footerSub: 'Reference Map: Yalta, Potsdam/Berlin, Iron Curtain, Belgrade (Tito 1948), Prague (1948), Greece & Turkey (1947).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

function buildColdWarAsiaEra2(cfg) {
  const mapId = `${cfg.idPrefix}2`;
  const bbox = [96.0, 7.0, 144.0, 44.5];
  const proj = makeEquirectProj(...bbox);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [10, 10] });

  const w1960 = loadHistWorld('1960');
  const china = byNames(w1960, ['China']);
  const dprk = byNames(w1960, ["Korea, Democratic People's Republic of"]);
  const rok = byNames(w1960, ['Korea, Republic of']);
  const japan = byNames(w1960, ['Japan']);
  const vn = byNames(w1960, ['Vietnam']);
  const vnClipD = vn.map((f) => ctx.featurePathD(f, 0.6)).filter(Boolean).map((d) => `<path d="${d}"/>`).join('');

  const northMask = [[101.0, 24.5], [111.0, 24.5], [111.0, 17.0], [101.0, 17.0], [101.0, 24.5]];
  const southMask = [[101.0, 17.0], [111.0, 17.0], [111.0, 7.0], [101.0, 7.0], [101.0, 17.0]];

  const territoriesSvg =
    ctx.featureFill(china, PAL.crimsonFill, 0.72, PAL.crimsonStroke, 0.9) +
    ctx.featureFill(dprk, '#f0a69d', 0.92, PAL.crimsonStroke, 1.2) +
    ctx.featureFill(rok, PAL.sapphireFill, 0.92, PAL.sapphireStroke, 1.2) +
    ctx.featureFill(japan, PAL.sapphireFill, 0.56, PAL.sapphireStroke, 0.9) +
    (vnClipD
      ? `<g clip-path="url(#vn_clip_${mapId})">${ctx.polyTint(northMask, '#f0a69d', 0.9)}${ctx.polyTint(southMask, PAL.sapphireFill, 0.9)}</g>` +
        ctx.featureStroke(vn, '#5a4e3c', 0.9, '', 0.85)
      : '');

  const bordersSvg = ctx.featureStroke(byNames(w1960, ['Laos', 'Cambodia', 'Thailand', 'USSR']), '#6b5f4b', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.routeLine([[124.0, 38.0], [130.5, 38.0]], '#7f1d1d', 2.8, '5,3', '', false, true),
    ctx.routeLine([[104.5, 17.0], [109.5, 17.0]], '#7f1d1d', 2.8, '5,3', '', false, true),
    ctx.routeLine([[129.0, 35.1], [124.4, 36.2], [126.5, 37.4]], '#1d4ed8', 2.8, '', `arr_blue_${mapId}`, true, true),
    ctx.routeLine([[123.6, 41.3], [125.8, 39.2]], '#991b1b', 2.8, '', `arr_red_${mapId}`, true, true),
    ctx.polLabel(110.5, 33.2, 'PEOPLE’S REPUBLIC OF CHINA'),
    ctx.polLabel(138.0, 36.2, 'JAPAN'),
    ctx.polLabel(100.8, 16.0, 'THAILAND'),
    ctx.cityDot(121.47, 31.23, 'Shanghai', 9, 4),
    ctx.cityDot(125.75, 39.03, 'Pyongyang', -9, -4, 'end'),
    ctx.cityDot(126.97, 37.56, 'Seoul', 9, 5),
    ctx.cityDot(105.85, 21.02, 'Hanoi', 9, 4),
    ctx.pinAndCallout({
      num: '1', lon: 116.4, lat: 39.9, boxX: 26, boxY: 234, boxW: 364, color: '#991b1b',
      title: '1. China 1949 & Sino-Soviet Treaty (1950)',
      sub: 'Mao won civil war; signed alliance with Stalin',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 126.6, lat: 37.45, boxX: 966, boxY: 84, boxW: 404, color: '#1d4ed8',
      title: '2. Korean War & Inchon (1950–53)',
      sub: 'UN stopped North invasion; China forced stalemate',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 132.45, lat: 34.39, boxX: 966, boxY: 642, boxW: 404, color: '#b45309',
      title: '3. Hiroshima & Nagasaki Context (1945)',
      sub: 'Nuclear fears restrained direct US–China war',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 103.01, lat: 21.38, boxX: 26, boxY: 676, boxW: 376, color: '#7f1d1d',
      title: '4. Dien Bien Phu (1954) & Geneva Accords',
      sub: 'French defeated; Vietnam split at 17th Parallel',
    }),
    ctx.pinAndCallout({
      num: '5', lon: 106.66, lat: 10.77, boxX: 560, boxY: 500, boxW: 396, color: '#1e40af',
      title: '5. Vietcong & Early US Escalation',
      sub: 'NLF guerrillas fought Diem; US sent advisers',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 344, title: cfg.era2LegendTitle,
    items: [
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Communist China (1949) & Northern Allies' },
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'US Allies (S. Korea, S. Vietnam, Japan)' },
      { type: 'line', color: '#7f1d1d', dash: '5,3', label: '38th & 17th Parallel Dividers' },
      { type: 'line', color: '#1d4ed8', label: 'UN Inchon Landing (Sep 1950)' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era2Eyebrow,
    title: cfg.era2Title,
    pillText: cfg.era2Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Communism’s triumph in China turned Asia into the Cold War’s hottest battleground across Korea and Indochina.',
    footerSub: 'Reference Map: Beijing (1949), 38th Parallel, Inchon (1950), Panmunjom (1953), Dien Bien Phu (1954), 17th Parallel & Saigon.',
    extraDefs: vnClipD ? `<clipPath id="vn_clip_${mapId}">${vnClipD}</clipPath>` : '',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.08 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.25 }),
    overlaySvg,
    legendSvg,
  });
}

function buildColdWarAlliances1949_1956(cfg) {
  const mapId = `${cfg.idPrefix}2a`;
  const bbox = [-10.0, 36.0, 38.0, 62.0];
  const proj = makeConicProj(...bbox, 14.0, [42, 56]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [6, 6] });

  const w1960 = loadHistWorld('1960');
  const { frg, gdr } = getColdWarGermanStates();
  const natoFeats = byNames(w1960, ['United Kingdom', 'France', 'Italy', 'Belgium', 'Netherlands', 'Denmark', 'Norway', 'Portugal', 'Greece', 'Turkey', 'Iceland']);
  const wpFeats = byNames(w1960, ['Poland', 'Czechoslovakia', 'Hungary', 'Romania', 'Bulgaria', 'Albania', 'USSR']);
  const yugoFeats = byNames(w1960, ['Yugoslavia']);

  const territoriesSvg =
    ctx.featureFill(natoFeats, PAL.sapphireFill, 0.78, PAL.sapphireStroke, 0.9) +
    ctx.featureFill(frg, PAL.sapphireFill, 0.95, PAL.sapphireStroke, 1.4) +
    ctx.featureFill(wpFeats, PAL.crimsonFill, 0.80, PAL.crimsonStroke, 0.9) +
    ctx.featureFill(gdr, PAL.crimsonFill, 0.95, PAL.crimsonStroke, 1.4) +
    ctx.featureFill(yugoFeats, PAL.ochreFill, 0.88, PAL.ochreStroke, 1.25);

  const bordersSvg = ctx.featureStroke([...natoFeats, ...wpFeats, ...yugoFeats], '#6b5f4b', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.routeLine([[10.8, 54.0], [11.0, 52.2], [12.1, 50.25], [13.7, 48.75], [16.4, 47.8], [16.1, 46.8], [13.75, 45.65]], '#7f1d1d', 3.2, '6,3', '', false, true),
    ctx.seaLabel(1.5, 56.2, 'NORTH SEA'),
    ctx.seaLabel(5.5, 40.5, 'MEDITERRANEAN'),
    ctx.polLabel(1.8, 46.5, 'FRANCE'),
    ctx.polLabel(18.2, 51.8, 'POLAND'),
    ctx.polLabel(30.5, 54.5, 'USSR'),
    ctx.pinAndCallout({
      num: '1', lon: 4.35, lat: 50.85, boxX: 26, boxY: 310, boxW: 320, color: '#1d4ed8',
      title: '1. NATO Formed (April 1949)',
      sub: 'Collective defence pact linking USA, Canada & W. Europe',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 7.1, lat: 50.73, boxX: 26, boxY: 472, boxW: 344, color: '#1d4ed8',
      title: '2. West Germany Joins NATO (May 1955)',
      sub: 'Bonn rearmed inside Western alliance; sparked Soviet alarm',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 21.01, lat: 52.23, boxX: 966, boxY: 84, boxW: 404, color: '#991b1b',
      title: '3. Warsaw Pact Formed (14 May 1955)',
      sub: 'Moscow united Eastern Bloc armies under Soviet command',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 13.4, lat: 52.52, boxX: 460, boxY: 84, boxW: 368, color: '#b45309',
      title: '4. East German Uprising (June 1953)',
      sub: 'Soviet tanks crushed workers’ strikes in East Berlin',
    }),
    ctx.pinAndCallout({
      num: '5', lon: 19.04, lat: 47.5, boxX: 966, boxY: 590, boxW: 404, color: '#7f1d1d',
      title: '5. Hungarian Uprising (Oct–Nov 1956)',
      sub: 'Imre Nagy quit Warsaw Pact; Khrushchev sent Soviet tanks',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 336, title: cfg.era2LegendTitle,
    items: [
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'NATO Members (1949; FRG joined 1955)' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Warsaw Pact (Founded May 1955)' },
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Non-Aligned Yugoslavia' },
      { type: 'line', color: '#7f1d1d', dash: '6,3', label: 'Iron Curtain Dividing Line' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era2Eyebrow,
    title: cfg.era2Title,
    pillText: cfg.era2Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'NATO (1949), West German entry (1955), and the Warsaw Pact hardened Europe into two nuclear-armed alliances.',
    footerSub: 'Reference Map: Brussels (NATO), Bonn (FRG 1955), Warsaw (1955), East Berlin (1953) & Budapest (1956).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.25 }),
    overlaySvg,
    legendSvg,
  });
}

function buildColdWarGlobalEra3(cfg) {
  const mapId = `${cfg.idPrefix}3`;
  const bbox = [-92.0, 16.0, 44.0, 61.0];
  const proj = makeEquirectProj(...bbox);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [15, 15] });

  const w1960 = loadHistWorld('1960');
  const ussr = byNames(w1960, ['USSR', 'Poland', 'Czechoslovakia', 'Hungary', 'Romania', 'Bulgaria', 'East Germany']);
  const west = byNames(w1960, ['United States', 'United Kingdom', 'France', 'West Germany', 'Canada', 'Italy']);
  const cuba = byNames(w1960, ['Cuba']);

  const territoriesSvg =
    ctx.featureFill(west, PAL.sapphireFill, 0.56, PAL.sapphireStroke, 0.75) +
    ctx.featureFill(ussr, PAL.crimsonFill, 0.62, PAL.crimsonStroke, 0.8) +
    ctx.featureFill(cuba, '#e07a6d', 0.9, PAL.crimsonStroke, 1.1);

  // Smooth open-water Soviet missile route from Black Sea -> Gibraltar -> Havana
  const missileRoute = [[29.2, 42.0], [16.0, 35.8], [-5.8, 35.9], [-26.0, 32.5], [-52.0, 27.2], [-76.0, 23.8]];
  // Hotline arc Washington D.C. <-> Moscow
  const hotline = [[-77.03, 38.9], [-36.0, 52.0], [5.0, 57.5], [37.61, 55.75]];

  const overlaySvg = [
    ctx.routeLine(missileRoute, '#991b1b', 2.6, '5,3', `arr_red_${mapId}`, true, true),
    ctx.routeLine(hotline, '#0f766e', 2.5, '4,3', '', true, true),
    ctx.polLabel(-85.0, 41.5, 'UNITED STATES'),
    ctx.seaLabel(-42.0, 40.0, 'NORTH ATLANTIC'),
    ctx.polLabel(28.5, 51.0, 'USSR'),
    ctx.cityDot(-0.12, 51.5, 'London', -9, 4, 'end'),
    ctx.cityDot(2.35, 48.85, 'Paris', 9, 6),
    ctx.cityDot(19.04, 47.5, 'Budapest', 9, 4),
    ctx.pinAndCallout({
      num: '1', lon: -82.36, lat: 23.11, boxX: 26, boxY: 636, boxW: 394, color: '#991b1b',
      title: '1. Bay of Pigs (1961) & Cuban Missiles (Oct 1962)',
      sub: 'Soviet IRBMs spotted; US naval blockade forced climbdown',
    }),
    ctx.pinAndCallout({
      num: '2', lon: -77.03, lat: 38.9, boxX: 26, boxY: 468, boxW: 374, color: '#1d4ed8',
      title: '2. JFK Crisis Leadership & Test Ban (1963)',
      sub: 'Avoided nuclear war; signed Hotline & Limited Test Ban',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 13.4, lat: 52.52, boxX: 520, boxY: 84, boxW: 376, color: '#7f1d1d',
      title: '3. Berlin Wall Built (August 1961)',
      sub: 'Stopped East German brain drain; symbolised Cold War split',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 14.43, lat: 50.08, boxX: 556, boxY: 676, boxW: 398, color: '#b45309',
      title: '4. Prague Spring & Brezhnev Doctrine (1968)',
      sub: '500,000 Warsaw Pact troops crushed Dubček’s reforms',
    }),
    ctx.pinAndCallout({
      num: '5', lon: 37.61, lat: 55.75, boxX: 980, boxY: 636, boxW: 390, color: '#0f766e',
      title: '5. Détente, Dissidents & SALT I (May 1972)',
      sub: 'Nixon & Brezhnev froze ICBMs/SLBMs despite rights tensions',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 336, title: cfg.era3LegendTitle,
    items: [
      { type: 'dot', color: '#991b1b', label: 'Superpower Crises (Berlin 61, Cuba 62)' },
      { type: 'dot', color: '#b45309', label: 'Prague Spring & Brezhnev Doctrine (68)' },
      { type: 'dot', color: '#0f766e', label: 'Hotline (63), Détente & SALT I (72)' },
      { type: 'line', color: '#0f766e', dash: '4,3', label: 'Washington–Moscow Hotline Arc' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era3Eyebrow,
    title: cfg.era3Title,
    pillText: cfg.era3Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Nuclear terror over Cuba (1962) and Soviet force in Prague (1968) gave way to superpower arms talks in 1972.',
    footerSub: 'Reference Map: Havana & Bay of Pigs (1961–62), Washington D.C., Berlin Wall (1961), Prague (1968) & Moscow (SALT I 1972).',
    territoriesSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.25 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 4, width: 1.05, opacity: 0.6 }),
    overlaySvg,
    legendSvg,
  });
}

module.exports = {
  buildColdWarEuropeEra1,
  buildColdWarAsiaEra2,
  buildColdWarAlliances1949_1956,
  buildColdWarGlobalEra3,
};
