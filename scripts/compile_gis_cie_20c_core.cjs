/**
 * scripts/compile_gis_cie_20c_core.cjs (v2 — Historical GIS)
 * Cambridge IGCSE History (0470/0977) Option B Core: 20th Century, 1919–1989
 */
const path = require('path');
const {
  PAL,
  ROOT,
  loadHistWorld,
  byNames,
  getDeLaenderByIds,
  getWeimar1920Features,
  getColdWarGermanStates,
  makeConicProj,
  createEraAtlasContext,
  verifySvgBatch,
} = require('./lib/era_atlas_kit.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_20c_core', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

function buildMap1() {
  const mapId = 'ciec1';
  const bbox = [-1.0, 38.5, 28.0, 61.5];
  const proj = makeConicProj(...bbox, 13.0, [44, 56]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [5, 5] });

  const w1914 = loadHistWorld('1914');
  const w1920 = loadHistWorld('1920');
  const empire1914 = byNames(w1914, ['German Empire']);
  const weimar1920 = getWeimar1920Features();
  const successors = byNames(w1920, ['Poland', 'Czechoslovakia']);
  const neighbours = byNames(w1920, ['France', 'Belgium', 'Netherlands', 'Denmark', 'Austria', 'Hungary', 'Italy', 'Lithuania', 'Latvia', 'Estonia', 'Finland', 'Greece', 'Bulgaria', 'Romania', 'Yugoslavia', 'Switzerland']);
  const rhineStates = getDeLaenderByIds(['DE-RP', 'DE-SL']);

  const territoriesSvg =
    ctx.featureFill(empire1914, `url(#hatch-lost-${mapId})`, 1.0, PAL.crimsonStroke, 0.9) +
    ctx.featureFill(successors, PAL.sageFill, 0.72, PAL.sageStroke, 1.0) +
    ctx.featureFill(weimar1920, PAL.ochreFill, 1.0, PAL.ochreStroke, 1.5) +
    ctx.featureFill(rhineStates, `url(#hatch-dmz-${mapId})`, 0.7, PAL.amberStroke, 1.0, '4,3');

  const bordersSvg = ctx.featureStroke(neighbours, '#7c6e58', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.seaLabel(4.0, 55.2, 'NORTH SEA'),
    ctx.seaLabel(16.0, 56.0, 'BALTIC SEA'),
    ctx.polLabel(2.2, 46.8, 'FRANCE'),
    ctx.polLabel(11.4, 52.0, 'GERMANY'),
    ctx.polLabel(18.8, 50.6, 'POLAND'),
    ctx.polLabel(11.8, 44.8, 'ITALY'),
    ctx.cityDot(2.35, 48.85, 'Paris', -9, -5, 'end'),
    ctx.cityDot(13.4, 52.52, 'Berlin', 9, 4),
    ctx.cityDot(21.01, 52.23, 'Warsaw', 9, 4),
    ctx.pinAndCallout({ num: '1', lon: 7.01, lat: 51.45, boxX: 26, boxY: 266, boxW: 300, color: '#c2410c', title: '1. Ruhr Valley Crisis (Jan 1923)', sub: 'French & Belgian occupation triggered hyperinflation' }),
    ctx.pinAndCallout({ num: '2', lon: 6.14, lat: 46.20, boxX: 26, boxY: 604, boxW: 308, color: '#1d4ed8', title: '2. Geneva: League HQ (1920)', sub: 'Assembly, Council, Health Committee & ILO' }),
    ctx.pinAndCallout({ num: '3', lon: 19.9, lat: 60.1, boxX: 980, boxY: 84, boxW: 384, color: '#0f766e', title: '3. Aaland Islands (1920–21)', sub: 'Peacefully awarded to Finland; Swedish rights kept' }),
    ctx.pinAndCallout({ num: '4', lon: 25.28, lat: 54.68, boxX: 980, boxY: 256, boxW: 384, color: '#991b1b', title: '4. Vilna Dispute (1920)', sub: 'Poland kept Lithuanian capital; France blocked action' }),
    ctx.pinAndCallout({ num: '5', lon: 19.92, lat: 39.62, boxX: 420, boxY: 696, boxW: 356, color: '#991b1b', title: '5. Corfu Crisis (1923)', sub: 'Mussolini bypassed Geneva; Greece paid 50m lire' }),
    ctx.pinAndCallout({ num: '6', lon: 23.32, lat: 42.7, boxX: 960, boxY: 626, boxW: 404, color: '#0f766e', title: '6. Bulgaria–Greece Border (1925)', sub: 'League halted invasion quickly; Greece fined £45,000' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 326, title: 'KEY TOPICS 1–2 • PEACE & LEAGUE (1919–36)',
    items: [
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Weimar Germany (1920 GIS Borders)' },
      { pattern: `hatch-lost-${mapId}`, stroke: PAL.crimsonStroke, label: 'German Territories Lost (1919)' },
      { pattern: `hatch-dmz-${mapId}`, stroke: PAL.amberStroke, label: 'Demilitarised Rhineland & Saar' },
      { color: PAL.sageFill, stroke: PAL.sageStroke, label: 'New States (Poland, Czechoslovakia)' },
      { type: 'line', color: '#1d4ed8', dash: '4,2', label: 'League HQ & 1920s Dispute Sites' },
    ],
  });

  return ctx.render({
    eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • KEY TOPICS 1 & 2: PEACE & LEAGUE',
    title: 'Treaty of Versailles & League of Nations Diplomacy Across Europe (1919–1936)',
    pillText: 'KT1–KT2 • 1919–1936',
    footerBadge: 'CIE 0470/0977',
    footerLeft: 'Versailles redrew European borders while Geneva faced early tests at Vilna (1920), Corfu (1923), and Bulgaria (1925).',
    footerSub: 'Reference Map: Versailles, Ruhr (1923), Geneva HQ, Aaland Islands, Vilna, Corfu & Bulgaria-Greece border.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

function buildMap2() {
  const mapId = 'ciec2';
  const bbox = [-4.5, 42.0, 33.5, 57.5];
  const proj = makeConicProj(...bbox, 13.0, [46, 54]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [5, 5] });

  const w1920 = loadHistWorld('1920');
  const weimar1920 = getWeimar1920Features();
  const austria = byNames(w1920, ['Austria']);
  const czechPol = byNames(w1920, ['Czechoslovakia', 'Poland']);
  const neighbours = byNames(w1920, ['France', 'Belgium', 'Netherlands', 'Denmark', 'Hungary', 'Italy', 'Romania', 'Switzerland', 'USSR', 'Lithuania']);

  const territoriesSvg =
    ctx.featureFill(weimar1920, PAL.ochreFill, 0.94, PAL.ochreStroke, 1.4) +
    ctx.featureFill(austria, PAL.amberFill, 0.85, PAL.amberStroke, 1.2) +
    ctx.featureFill(czechPol, PAL.crimsonFill, 0.72, PAL.crimsonStroke, 1.15);

  const bordersSvg = ctx.featureStroke(neighbours, '#7c6e58', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.routeLine([[11.0, 51.4], [7.2, 50.8]], '#991b1b', 2.6, '', `arr_red_${mapId}`, false, true),
    ctx.routeLine([[12.0, 48.6], [15.5, 48.1]], '#991b1b', 2.6, '', `arr_red_${mapId}`, false, true),
    ctx.routeLine([[13.2, 50.7], [14.4, 50.1]], '#991b1b', 2.6, '', `arr_red_${mapId}`, false, true),
    ctx.routeLine([[16.2, 52.3], [20.5, 52.2]], '#991b1b', 2.8, '', `arr_red_${mapId}`, false, true),
    ctx.routeLine([[23.2, 54.0], [22.8, 52.2], [23.6, 49.6]], '#6b3e7c', 2.6, '6,4', '', true, true),
    ctx.polLabel(1.5, 47.0, 'FRANCE'),
    ctx.polLabel(11.4, 52.2, 'GERMANY'),
    ctx.polLabel(28.0, 53.5, 'USSR'),
    ctx.polLabel(11.4, 44.8, 'ITALY'),
    ctx.cityDot(-0.12, 51.5, 'London', -9, 4, 'end'),
    ctx.cityDot(2.35, 48.85, 'Paris', -9, 4, 'end'),
    ctx.cityDot(13.4, 52.52, 'Berlin', 9, -5),
    ctx.cityDot(11.58, 48.13, 'Munich', -9, 4, 'end'),
    ctx.pinAndCallout({ num: '1', lon: 6.96, lat: 50.94, boxX: 26, boxY: 264, boxW: 300, color: '#b45309', title: '1. Saar (1935) & Rhineland (Mar 36)', sub: '90% Saar vote; Hitler marched in unopposed' }),
    ctx.pinAndCallout({ num: '2', lon: -2.68, lat: 43.31, boxX: 26, boxY: 590, boxW: 318, color: '#991b1b', title: '2. Guernica / Spanish Civil War (1937)', sub: 'Luftwaffe Condor Legion tested dive-bombing' }),
    ctx.pinAndCallout({ num: '3', lon: 16.37, lat: 48.21, boxX: 520, boxY: 702, boxW: 332, color: '#c2410c', title: '3. Anschluss with Austria (Mar 1938)', sub: 'Schuschnigg forced out; rigged 99.7% ballot' }),
    ctx.pinAndCallout({ num: '4', lon: 14.43, lat: 50.08, boxX: 970, boxY: 620, boxW: 392, color: '#991b1b', title: '4. Munich (Sep 38) & Prague (Mar 39)', sub: 'Sudetenland ceded; March 1939 ended Appeasement' }),
    ctx.pinAndCallout({ num: '5', lon: 31.5, lat: 55.2, boxX: 978, boxY: 84, boxW: 384, color: '#6b3e7c', title: '5. Nazi–Soviet Pact (23 Aug 1939)', sub: 'Hitler & Stalin secretly agreed to partition Poland' }),
    ctx.pinAndCallout({ num: '6', lon: 21.01, lat: 52.23, boxX: 978, boxY: 360, boxW: 384, color: '#7f1d1d', title: '6. Invasion of Poland (1 Sep 1939)', sub: 'Britain & France declared war on 3 September 1939' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 326, title: 'KEY TOPIC 3 • ROAD TO WAR (1935–1939)',
    items: [
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Nazi Germany (Pre-1938 Borders)' },
      { color: PAL.amberFill, stroke: PAL.amberStroke, label: 'Anschluss: Austria (Mar 1938)' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Czechoslovakia (38–39) & Poland (39)' },
      { type: 'line', color: '#6b3e7c', dash: '6,4', label: 'Secret Nazi–Soviet Pact Line (Aug 39)' },
    ],
  });

  return ctx.render({
    eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • KEY TOPIC 3: COLLAPSE OF PEACE',
    title: 'Hitler’s Foreign Policy, Munich Appeasement & the Outbreak of War (1935–1939)',
    pillText: 'KT3 • 1935–1939',
    footerBadge: 'CIE 0470/0977',
    footerLeft: 'Each unpunished step—Rhineland, Austria, Munich, Prague—emboldened Hitler until the Nazi–Soviet Pact triggered war.',
    footerSub: 'Reference Map: Saar (1935), Rhineland (1936), Guernica (1937), Anschluss & Munich (1938), Prague, Moscow & Poland (1939).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

function buildMap3() {
  const mapId = 'ciec3';
  const bbox = [-2.0, 42.5, 39.5, 58.0];
  const proj = makeConicProj(...bbox, 17.5, [46, 54]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [6, 6] });

  const w1960 = loadHistWorld('1960');
  const { frg, gdr } = getColdWarGermanStates();
  const nato = byNames(w1960, ['United Kingdom', 'France', 'Italy', 'Belgium', 'Netherlands', 'Denmark', 'Norway']);
  const wp = byNames(w1960, ['Poland', 'Czechoslovakia', 'Hungary', 'Romania', 'Bulgaria', 'USSR']);
  const yugo = byNames(w1960, ['Yugoslavia']);

  const territoriesSvg =
    ctx.featureFill(nato, PAL.sapphireFill, 0.72, PAL.sapphireStroke, 0.9) +
    ctx.featureFill(frg, PAL.sapphireFill, 0.94, PAL.sapphireStroke, 1.35) +
    ctx.featureFill(wp, PAL.crimsonFill, 0.78, PAL.crimsonStroke, 0.9) +
    ctx.featureFill(gdr, PAL.crimsonFill, 0.94, PAL.crimsonStroke, 1.35) +
    ctx.featureFill(yugo, PAL.ochreFill, 0.75, PAL.ochreStroke, 1.1);

  const bordersSvg = ctx.featureStroke([...nato, ...wp, ...yugo], '#6b5f4b', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.routeLine([[10.8, 54.0], [11.0, 52.2], [12.1, 50.25], [13.7, 48.75], [16.4, 47.8], [16.1, 46.8], [13.75, 45.65]], '#7f1d1d', 3.4, '7,3.5', '', false, true),
    ctx.polLabel(2.0, 47.0, 'FRANCE'),
    ctx.polLabel(8.6, 50.4, 'FRG'),
    ctx.polLabel(18.4, 52.1, 'POLAND'),
    ctx.polLabel(29.5, 53.0, 'USSR'),
    ctx.cityDot(2.35, 48.85, 'Paris', -9, 4, 'end'),
    ctx.cityDot(21.01, 52.23, 'Warsaw', 9, 4),
    ctx.pinAndCallout({ num: '1', lon: 13.4, lat: 52.52, boxX: 26, boxY: 256, boxW: 332, color: '#1d4ed8', title: '1. Potsdam & Berlin (1945/48/61/89)', sub: 'Potsdam clash, Airlift, Wall & peaceful fall in 1989' }),
    ctx.pinAndCallout({ num: '2', lon: 18.65, lat: 54.35, boxX: 560, boxY: 84, boxW: 344, color: '#b45309', title: '2. Gdańsk: Solidarity (1980–89)', sub: 'Lech Walesa’s union won free 1989 elections' }),
    ctx.pinAndCallout({ num: '3', lon: 14.43, lat: 50.08, boxX: 26, boxY: 632, boxW: 332, color: '#991b1b', title: '3. Prague Spring (1968)', sub: 'Dubček crushed by Warsaw Pact tanks (Aug 68)' }),
    ctx.pinAndCallout({ num: '4', lon: 19.04, lat: 47.5, boxX: 460, boxY: 678, boxW: 344, color: '#991b1b', title: '4. Budapest / Hungary (1956 & 1989)', sub: '1956 rising crushed; 1989 border fence opened' }),
    ctx.pinAndCallout({ num: '5', lon: 34.16, lat: 44.5, boxX: 956, boxY: 536, boxW: 396, color: '#475569', title: '5. Yalta Conference (Feb 1945)', sub: 'Big Three promised free elections in Europe' }),
    ctx.pinAndCallout({ num: '6', lon: 37.6, lat: 55.75, boxX: 970, boxY: 84, boxW: 392, color: '#0f1c2e', title: '6. Moscow: Brezhnev & Sinatra Doctrines', sub: '1968 tank doctrine reversed by Gorbachev in 1989' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 326, title: 'KEY TOPICS 4 & 6 • COLD WAR EUROPE',
    items: [
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'Western Bloc / NATO Members (1949)' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Eastern Bloc / Warsaw Pact (1955–89)' },
      { type: 'line', color: '#7f1d1d', dash: '6,3', label: 'The Iron Curtain (1946–1989)' },
      { type: 'dot', color: '#0f1c2e', label: 'Berlin, Hungary, Prague & Gdańsk' },
    ],
  });

  return ctx.render({
    eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • KEY TOPICS 4 & 6: COLD WAR EUROPE',
    title: 'Divided Europe: Iron Curtain, Soviet Crises & the Peaceful Revolutions (1945–1989)',
    pillText: 'KT4 & KT6 • 1945–1989',
    footerBadge: 'CIE 0470/0977',
    footerLeft: 'From Yalta (1945) to the Berlin Wall (1989), Europe was split by rival alliances until people power ended Soviet rule.',
    footerSub: 'Reference Map: Yalta, Potsdam, Berlin (1948/61/89), Budapest (1956), Prague (1968), Gdańsk / Solidarity (1980–89).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'cie_20c_core_era_1_versailles_league_1919_1936.svg'), build: buildMap1 },
  { outSvg: path.join(OUT_DIR, 'cie_20c_core_era_2_hitler_war_1935_1939.svg'), build: buildMap2 },
  { outSvg: path.join(OUT_DIR, 'cie_20c_core_era_3_cold_war_europe_1945_1989.svg'), build: buildMap3 },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
