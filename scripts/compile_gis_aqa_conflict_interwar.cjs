/**
 * scripts/compile_gis_aqa_conflict_interwar.cjs (v2 — Historical GIS)
 * AQA GCSE (9–1) History Paper 1 Sec B (8145/1B/B): Inter-War Years, 1918–1939
 */
const path = require('path');
const {
  PAL,
  ROOT,
  loadHistWorld,
  byNames,
  getDeLaenderByIds,
  getWeimar1920Features,
  smoothClosedRing,
  makeConicProj,
  makeEquirectProj,
  createEraAtlasContext,
  verifySvgBatch,
} = require('./lib/era_atlas_kit.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_interwar', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

function buildMap1() {
  const mapId = 'aqac1';
  const bbox = [0.0, 44.5, 25.0, 56.2];
  const proj = makeConicProj(...bbox, 12.5, [46, 54]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [4, 4] });

  const w1914 = loadHistWorld('1914');
  const w1920 = loadHistWorld('1920');
  const empire1914 = byNames(w1914, ['German Empire']);
  const weimar1920 = getWeimar1920Features();
  const successors = byNames(w1920, ['Poland', 'Czechoslovakia']);
  const austria = byNames(w1920, ['Austria']);
  const neighbours = byNames(w1920, ['France', 'Belgium', 'Netherlands', 'Denmark', 'Hungary', 'Italy', 'Lithuania', 'Switzerland', 'Yugoslavia', 'Romania']);
  const rhineStates = getDeLaenderByIds(['DE-RP', 'DE-SL']);

  const territoriesSvg =
    ctx.featureFill(empire1914, `url(#hatch-lost-${mapId})`, 1.0, PAL.crimsonStroke, 0.9) +
    ctx.featureFill(successors, PAL.sageFill, 0.75, PAL.sageStroke, 1.0) +
    ctx.featureFill(austria, PAL.purpleFill, 0.72, PAL.purpleStroke, 1.0) +
    ctx.featureFill(weimar1920, PAL.ochreFill, 1.0, PAL.ochreStroke, 1.5) +
    ctx.featureFill(rhineStates, `url(#hatch-dmz-${mapId})`, 0.7, PAL.amberStroke, 1.0, '4,3');

  const bordersSvg = ctx.featureStroke(neighbours, '#7c6e58', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.seaLabel(4.5, 55.3, 'NORTH SEA'),
    ctx.seaLabel(16.5, 55.6, 'BALTIC SEA'),
    ctx.polLabel(2.5, 46.8, 'FRANCE'),
    ctx.polLabel(11.4, 52.0, 'GERMANY'),
    ctx.polLabel(21.6, 52.6, 'POLAND'),
    ctx.polLabel(21.0, 54.3, 'EAST PRUSSIA'),
    ctx.polLabel(19.8, 47.55, 'HUNGARY'),
    ctx.cityDot(13.4, 52.52, 'Berlin', 9, 4),
    ctx.cityDot(14.43, 50.08, 'Prague', 9, 4),
    ctx.cityDot(21.01, 52.23, 'Warsaw', -9, 15, 'end'),
    ctx.pinAndCallout({ num: '1', lon: 2.12, lat: 48.8, boxX: 26, boxY: 368, boxW: 292, color: '#1d4ed8', title: '1. Paris & Versailles (Jun 1919)', sub: 'Big Three impose Diktat, Article 231 & £6.6bn' }),
    ctx.pinAndCallout({ num: '2', lon: 6.95, lat: 49.24, boxX: 26, boxY: 642, boxW: 300, color: '#991b1b', title: '2. Alsace-Lorraine & Saar Basin', sub: 'Returned to France; Saar under League for 15 yrs' }),
    ctx.pinAndCallout({ num: '3', lon: 6.96, lat: 50.94, boxX: 26, boxY: 254, boxW: 292, color: '#c2410c', title: '3. Demilitarised Rhineland', sub: 'No German troops or forts; 100,000 army limit' }),
    ctx.pinAndCallout({ num: '4', lon: 18.65, lat: 54.35, boxX: 980, boxY: 84, boxW: 384, color: '#7f1d1d', title: '4. Polish Corridor & Free City of Danzig', sub: 'Gave Poland sea access; split East Prussia from Reich' }),
    ctx.pinAndCallout({ num: '5', lon: 18.5, lat: 50.3, boxX: 1008, boxY: 424, boxW: 356, color: '#0f766e', title: '5. Upper Silesia & New States', sub: '1921 League plebiscite; Czechoslovakia & Poland born' }),
    ctx.pinAndCallout({ num: '6', lon: 16.37, lat: 48.21, boxX: 980, boxY: 642, boxW: 384, color: '#5b2d7a', title: '6. Saint-Germain (1919) & Trianon (1920)', sub: 'Austria-Hungary dismantled; Anschluss strictly banned' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 326, title: 'PART 1 • PARIS PEACE SETTLEMENT (1919–20)',
    items: [
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Weimar Germany (1920 GIS Borders)' },
      { pattern: `hatch-lost-${mapId}`, stroke: PAL.crimsonStroke, label: 'Territories Lost (1919 Versailles)' },
      { pattern: `hatch-dmz-${mapId}`, stroke: PAL.amberStroke, label: 'Demilitarised Rhineland & Saar' },
      { color: PAL.sageFill, stroke: PAL.sageStroke, label: 'New States (Poland, Czechoslovakia)' },
      { color: PAL.purpleFill, stroke: PAL.purpleStroke, label: 'Austria (Anschluss Banned)' },
    ],
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/B) • PART 1: PEACEMAKING, 1918–1919',
    title: 'Treaty of Versailles & the Wider Paris Peace Settlement: Redrawing Europe (1919–1920)',
    pillText: 'PART 1 • 1918–1919',
    footerBadge: 'AQA 8145/1B/B',
    footerLeft: 'Versailles stripped 13% of German territory, demilitarised the Rhineland, and carved new states from defeated empires.',
    footerSub: 'Reference Map: Versailles, Alsace-Lorraine, Saar, Rhineland, Polish Corridor, Danzig, Upper Silesia, Saint-Germain & Trianon.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.05 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.35 }),
    overlaySvg,
    legendSvg,
  });
}

function buildMap2() {
  const mapId = 'aqac2';
  const bbox = [-8, 2, 142, 64];
  const proj = makeEquirectProj(...bbox);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [15, 15] });

  const w1938 = loadHistWorld('1938');
  const ethiopia = byNames(w1938, ['Ethiopia (Italy)']);
  const japan = byNames(w1938, ['Empire of Japan']);
  const manchuriaMask = smoothClosedRing([[117.5, 50.5], [134.5, 48.0], [130.5, 40.0], [120.5, 40.5], [116.5, 44.5], [117.5, 50.5]], 2);
  const jpClipD = japan.map((f) => ctx.featurePathD(f, 0.7)).filter(Boolean).map((d) => `<path d="${d}"/>`).join('');

  const territoriesSvg =
    ctx.featureFill(ethiopia, PAL.crimsonFill, 0.85, PAL.crimsonStroke, 1.4) +
    (jpClipD
      ? `<g clip-path="url(#jp_manch_${mapId})">${ctx.polyTint(manchuriaMask, PAL.crimsonFill, 0.85, PAL.crimsonStroke, 1.4)}</g>`
      : ctx.polyTint(manchuriaMask, PAL.crimsonFill, 0.8, PAL.crimsonStroke, 1.4));

  const bordersSvg = ctx.featureStroke(byNames(w1938, ['USSR', 'France', 'Italy', 'Poland', 'Germany', 'Chinese warlords', 'Egypt', 'Sudan', 'India', 'Britain']), '#7c6e58', 0.75, '', 0.65);

  const overlaySvg = [
    ctx.routeLine([[15.5, 38.0], [26.0, 33.4], [32.3, 31.2], [38.2, 20.5], [43.0, 12.2], [38.7, 9.0]], '#991b1b', 2.8, '6,3', `arr_red_${mapId}`, true, true),
    ctx.routeLine([[135.0, 35.0], [128.0, 36.8], [124.0, 40.8]], '#991b1b', 2.8, '6,3', `arr_red_${mapId}`, true, true),
    ctx.seaLabel(18, 34.5, 'MEDITERRANEAN'),
    ctx.seaLabel(68, 14, 'INDIAN OCEAN'),
    ctx.seaLabel(136, 22, 'PACIFIC'),
    ctx.polLabel(62, 57, 'USSR (JOINED 1934)'),
    ctx.polLabel(102, 34, 'CHINA'),
    ctx.polLabel(138, 37, 'JAPAN'),
    ctx.pinAndCallout({ num: '1', lon: 6.14, lat: 46.2, boxX: 26, boxY: 224, boxW: 278, color: '#1d4ed8', title: '1. Geneva League HQ & Locarno', sub: 'Assembly, Council & 1925 diplomacy' }),
    ctx.pinAndCallout({ num: '2', lon: 20.0, lat: 60.2, boxX: 26, boxY: 84, boxW: 320, color: '#0f766e', title: '2. Aaland Islands (1921) & Vilna (1920)', sub: 'Peaceful Finland ruling; Poland kept Vilna' }),
    ctx.pinAndCallout({ num: '3', lon: 21.5, lat: 40.5, boxX: 396, boxY: 84, boxW: 334, color: '#b45309', title: '3. Corfu (1923) & Bulgaria (1925)', sub: 'Mussolini bullied Greece; League halted Greece' }),
    ctx.pinAndCallout({ num: '4', lon: 32.3, lat: 30.5, boxX: 402, boxY: 466, boxW: 322, color: '#7f1d1d', title: '4. Suez Canal Left Open (1935)', sub: 'Britain & France feared war with Mussolini' }),
    ctx.pinAndCallout({ num: '5', lon: 38.75, lat: 9.03, boxX: 432, boxY: 660, boxW: 374, color: '#991b1b', title: '5. Abyssinian Crisis (1935–36)', sub: 'No oil ban, Hoare-Laval Pact & Haile Selassie plea' }),
    ctx.pinAndCallout({ num: '6', lon: 123.43, lat: 41.8, boxX: 970, boxY: 84, boxW: 392, color: '#991b1b', title: '6. Manchurian Crisis (1931–33)', sub: 'Mukden Incident, Lytton Report (1932), Japan exits' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 544, w: 340, title: 'PART 2 • LEAGUE OF NATIONS (1920–1936)',
    items: [
      { type: 'dot', color: '#0f766e', label: '1920s Successes (Aaland, Bulgaria)' },
      { type: 'dot', color: '#1d4ed8', label: 'Geneva HQ & Locarno Diplomacy' },
      { type: 'dot', color: '#991b1b', label: 'Aggression: Manchuria & Abyssinia' },
      { type: 'line', color: '#991b1b', dash: '5,3', label: 'Japanese & Italian Invasion Routes' },
    ],
    note: 'USA stayed outside the League throughout 1920–39.',
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/B) • PART 2: LEAGUE OF NATIONS, 1920–1936',
    title: 'Global Collective Security Tested: Geneva, Corfu, Manchuria (1931–33) & Abyssinia (1935–36)',
    pillText: 'PART 2 • 1920–1936',
    footerBadge: 'AQA 8145/1B/B',
    footerLeft: 'Without the USA or an army, the League settled minor 1920s disputes but collapsed when Japan and Italy invaded.',
    footerSub: 'Reference Map: Geneva HQ, Aaland Islands, Vilna, Corfu, Bulgaria, Suez Canal, Abyssinia (Ethiopia) & Manchuria.',
    extraDefs: jpClipD ? `<clipPath id="jp_manch_${mapId}">${jpClipD}</clipPath>` : '',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.2 }),
    overlaySvg,
    legendSvg,
  });
}

function buildMap3() {
  const mapId = 'aqac3';
  const bbox = [-6.0, 41.8, 34.0, 56.8];
  const proj = makeConicProj(...bbox, 13.5, [45, 53]);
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
    ctx.polLabel(11.4, 45.6, 'ITALY'),
    ctx.cityDot(-0.12, 51.5, 'London', -9, 4, 'end'),
    ctx.cityDot(2.35, 48.85, 'Paris', -9, 4, 'end'),
    ctx.cityDot(13.4, 52.52, 'Berlin', 9, -5),
    ctx.cityDot(11.58, 48.13, 'Munich', -9, 4, 'end'),
    ctx.pinAndCallout({ num: '1', lon: 6.96, lat: 50.94, boxX: 26, boxY: 274, boxW: 300, color: '#b45309', title: '1. Saar (1935) & Rhineland (Mar 36)', sub: '90% Saar vote; Hitler marched in unopposed' }),
    ctx.pinAndCallout({ num: '2', lon: -2.68, lat: 43.31, boxX: 26, boxY: 642, boxW: 318, color: '#991b1b', title: '2. Guernica / Spanish Civil War (1937)', sub: 'Luftwaffe Condor Legion tested Blitzkrieg bombing' }),
    ctx.pinAndCallout({ num: '3', lon: 16.37, lat: 48.21, boxX: 520, boxY: 678, boxW: 332, color: '#c2410c', title: '3. Anschluss with Austria (Mar 1938)', sub: 'Schuschnigg forced out; 99.7% rigged plebiscite' }),
    ctx.pinAndCallout({ num: '4', lon: 14.43, lat: 50.08, boxX: 970, boxY: 620, boxW: 392, color: '#991b1b', title: '4. Munich (Sep 38) & Prague (Mar 39)', sub: 'Sudetenland ceded; March 1939 ended Appeasement' }),
    ctx.pinAndCallout({ num: '5', lon: 31.5, lat: 55.2, boxX: 978, boxY: 84, boxW: 384, color: '#6b3e7c', title: '5. Nazi–Soviet Pact (23 Aug 1939)', sub: 'Hitler & Stalin secretly agreed to partition Poland' }),
    ctx.pinAndCallout({ num: '6', lon: 21.01, lat: 52.23, boxX: 978, boxY: 360, boxW: 384, color: '#7f1d1d', title: '6. Invasion of Poland (1 Sep 1939)', sub: 'Britain & France declared war on 3 September 1939' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 326, title: 'PART 3 • ROAD TO WORLD WAR II (1935–39)',
    items: [
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Germany + Saar & Rhineland (1935–36)' },
      { color: PAL.amberFill, stroke: PAL.amberStroke, label: 'Anschluss (Mar 38)' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Czechoslovakia (38–39) & Poland (39)' },
      { type: 'line', color: '#6b3e7c', dash: '5,3', label: 'Nazi–Soviet Secret Partition (Aug 39)' },
    ],
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/B) • PART 3: OUTBREAK OF WWII, 1933–1939',
    title: 'Hitler’s Step-by-Step Expansion, Munich Appeasement & the Outbreak of War (1935–1939)',
    pillText: 'PART 3 • 1933–1939',
    footerBadge: 'AQA 8145/1B/B',
    footerLeft: 'Each unpunished gamble—Rhineland, Austria, Munich, Prague—emboldened Hitler until the Nazi–Soviet Pact triggered war.',
    footerSub: 'Reference Map: Saar (1935), Rhineland (1936), Guernica (1937), Austria & Munich (1938), Prague, Moscow & Poland (1939).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'aqa_conflict_interwar_era_1_versailles_1919.svg'), build: buildMap1 },
  { outSvg: path.join(OUT_DIR, 'aqa_conflict_interwar_era_2_league_crises_1920_1936.svg'), build: buildMap2 },
  { outSvg: path.join(OUT_DIR, 'aqa_conflict_interwar_era_3_road_to_war_1935_1939.svg'), build: buildMap3 },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
