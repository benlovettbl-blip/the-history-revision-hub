/**
 * scripts/compile_gis_aqa_conflict_ww1.cjs (v2 — Historical GIS)
 * AQA GCSE (9–1) History Paper 1 Sec B (8145/1B/A): First World War, 1894–1918
 */
const path = require('path');
const {
  PAL,
  ROOT,
  loadHistWorld,
  byNames,
  makeConicProj,
  createEraAtlasContext,
  verifySvgBatch,
} = require('./lib/era_atlas_kit.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_ww1', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

function buildMap1() {
  const mapId = 'aqaw1';
  const bbox = [-9.5, 34.5, 29.0, 56.8];
  const proj = makeConicProj(...bbox, 10.0, [42, 52]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [5, 5] });

  const w1914 = loadHistWorld('1914');
  const tripleAlliance = byNames(w1914, ['German Empire', 'Austro-Hungarian Empire', 'Kingdom of Italy']);
  const entente = byNames(w1914, ['United Kingdom of Great Britain and Ireland', 'France', 'Russian Empire']);
  const balkans = byNames(w1914, ['Serbia', 'Montenegro']);

  const territoriesSvg =
    ctx.featureFill(tripleAlliance, PAL.crimsonFill, 0.72, PAL.crimsonStroke, 1.0) +
    ctx.featureFill(entente, PAL.sapphireFill, 0.72, PAL.sapphireStroke, 1.0) +
    ctx.featureFill(balkans, PAL.ochreFill, 0.85, PAL.ochreStroke, 1.25);

  const bordersSvg = ctx.featureStroke([...tripleAlliance, ...entente, ...balkans, ...byNames(w1914, ['Belgium', 'Netherlands', 'Switzerland', 'Denmark', 'Bulgaria', 'Romania', 'Greece'])], '#6b5f4b', 0.85, '', 0.75);

  const overlaySvg = [
    ctx.routeLine([[7.6, 50.7], [5.5, 50.6], [3.8, 50.4], [2.4, 48.9]], '#991b1b', 2.8, '', `arr_red_${mapId}`, true, true),
    ctx.seaLabel(3.5, 55.6, 'NORTH SEA'),
    ctx.seaLabel(5.0, 39.2, 'MEDITERRANEAN SEA'),
    ctx.polLabel(1.8, 46.5, 'FRANCE'),
    ctx.polLabel(11.2, 51.6, 'GERMANY'),
    ctx.polLabel(18.0, 47.2, 'AUSTRIA-HUNGARY'),
    ctx.polLabel(26.5, 52.8, 'RUSSIA'),
    ctx.polLabel(12.6, 42.6, 'ITALY'),
    ctx.cityDot(-0.12, 51.5, 'London', -9, 4, 'end'),
    ctx.cityDot(13.4, 52.52, 'Berlin', 9, 4),
    ctx.cityDot(16.37, 48.21, 'Vienna', 9, 4),
    ctx.pinAndCallout({ num: '1', lon: 8.1, lat: 53.5, boxX: 26, boxY: 256, boxW: 306, color: '#1d4ed8', title: '1. Anglo-German Naval Race', sub: 'Kiel, North Sea & HMS Dreadnought (1906)' }),
    ctx.pinAndCallout({ num: '2', lon: -5.8, lat: 35.75, boxX: 26, boxY: 642, boxW: 344, color: '#0f766e', title: '2. Moroccan Crises (1905 & 1911)', sub: 'Tangier & Agadir bound Britain & France tighter' }),
    ctx.pinAndCallout({ num: '3', lon: 4.35, lat: 50.85, boxX: 26, boxY: 446, boxW: 304, color: '#991b1b', title: '3. Belgium & 1839 Treaty', sub: 'German invasion brought Britain into war (4 Aug 1914)' }),
    ctx.pinAndCallout({ num: '4', lon: 18.41, lat: 43.85, boxX: 984, boxY: 642, boxW: 378, color: '#b45309', title: '4. Sarajevo & Balkan Powder Keg', sub: 'Bosnia (1908), Balkan Wars & 28 June 1914 murder' }),
    ctx.pinAndCallout({ num: '5', lon: 20.46, lat: 44.82, boxX: 984, boxY: 436, boxW: 378, color: '#7f1d1d', title: '5. Serbia, Russia & July Crisis', sub: 'Slav nationalism & mobilisation triggered war' }),
    ctx.pinAndCallout({ num: '6', lon: 24.0, lat: 53.9, boxX: 984, boxY: 84, boxW: 378, color: '#1d4ed8', title: '6. Franco-Russian Encirclement', sub: '1894 alliance forced Germany to fear two fronts' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 336, title: 'PART 1 • EUROPE IN TWO CAMPS (1894–1914)',
    items: [
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Triple Alliance (Germany, A–H, Italy)' },
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'Triple Entente (Britain, France, Russia)' },
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Balkan Flashpoints (Serbia & Bosnia)' },
      { type: 'line', color: '#991b1b', label: 'Schlieffen Plan Sweep (1914)' },
    ],
    note: 'Germany feared encirclement between France & Russia.',
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/A) • PART 1: CAUSES OF WWI, 1894–1914',
    title: 'Europe Divided: The Alliance System, International Crises & the Road to War (1894–1914)',
    pillText: 'PART 1 • 1894–1914',
    footerBadge: 'AQA 8145/1B/A',
    footerLeft: 'Rival alliances, naval competition, and Moroccan and Balkan crises turned Sarajevo into a continent-wide war.',
    footerSub: 'Reference Map: Britain, France, Germany, Austria-Hungary, Italy, Morocco (Tangier/Agadir), Bosnia, Serbia & Belgium.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

function buildMap2() {
  const mapId = 'aqaw2';
  const bbox = [-6.0, 39.2, 29.0, 59.0];
  const proj = makeConicProj(...bbox, 11.0, [44, 53]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [5, 5] });

  const w1914 = loadHistWorld('1914');
  const entente = byNames(w1914, ['United Kingdom of Great Britain and Ireland', 'France', 'Russian Empire']);
  const central = byNames(w1914, ['German Empire', 'Austro-Hungarian Empire', 'Ottoman Empire']);

  const territoriesSvg =
    ctx.featureFill(entente, PAL.sapphireFill, 0.54, PAL.sapphireStroke, 0.8) +
    ctx.featureFill(central, PAL.crimsonFill, 0.58, PAL.crimsonStroke, 0.85);

  const bordersSvg = ctx.featureStroke([...entente, ...central], '#6b5f4b', 0.85, '', 0.72);

  const overlaySvg = [
    ctx.routeLine([[2.75, 51.15], [2.88, 50.85], [2.7, 50.0], [3.5, 49.45], [5.38, 49.16], [7.1, 47.5]], '#991b1b', 3.4, '', '', true, true),
    ctx.routeLine([[-2.1, 57.1], [6.4, 57.8]], '#1d4ed8', 3.0, '6,4', '', false, true),
    ctx.routeLine([[23.8, 39.8], [26.3, 40.25]], '#b45309', 2.6, '4,2', `arr_amber_${mapId}`, false, true),
    ctx.routeLine([[24.1, 56.9], [25.5, 53.5], [26.0, 50.0], [25.5, 47.6]], '#6b3e7c', 2.6, '5,4', '', true, true),
    ctx.seaLabel(2.5, 55.6, 'NORTH SEA'),
    ctx.seaLabel(16.5, 42.5, 'ADRIATIC'),
    ctx.polLabel(1.5, 46.2, 'FRANCE'),
    ctx.polLabel(10.6, 51.4, 'GERMANY'),
    ctx.polLabel(17.5, 47.4, 'AUSTRIA-HUNGARY'),
    ctx.cityDot(-0.12, 51.5, 'London', -9, 4, 'end'),
    ctx.cityDot(2.35, 48.85, 'Paris', -9, 12, 'end'),
    ctx.cityDot(13.4, 52.52, 'Berlin', 9, 4),
    ctx.pinAndCallout({ num: '1', lon: 6.2, lat: 56.6, boxX: 460, boxY: 84, boxW: 392, color: '#1d4ed8', title: '1. Jutland (1916) & Naval Blockade', sub: 'Royal Navy kept High Seas Fleet bottled up; U-boats struck' }),
    ctx.pinAndCallout({ num: '2', lon: 2.88, lat: 50.85, boxX: 26, boxY: 256, boxW: 312, color: '#991b1b', title: '2. Ypres, Gas & Passchendaele (1917)', sub: 'Chlorine gas (1915) & flooded mud of Third Ypres' }),
    ctx.pinAndCallout({ num: '3', lon: 2.7, lat: 50.0, boxX: 26, boxY: 438, boxW: 312, color: '#7f1d1d', title: '3. Somme (1916) & Marne (1914)', sub: '57,470 British casualties on Day 1; first tanks deployed' }),
    ctx.pinAndCallout({ num: '4', lon: 5.38, lat: 49.16, boxX: 26, boxY: 642, boxW: 326, color: '#991b1b', title: '4. Battle of Verdun (1916)', sub: 'Falkenhayn aimed to "bleed France white"; Pétain held' }),
    ctx.pinAndCallout({ num: '5', lon: 26.3, lat: 40.25, boxX: 966, boxY: 642, boxW: 396, color: '#b45309', title: '5. Gallipoli Campaign (1915)', sub: 'Churchill’s Dardanelles push stalled by Ottoman defences' }),
    ctx.pinAndCallout({ num: '6', lon: 25.5, lat: 52.0, boxX: 970, boxY: 390, boxW: 392, color: '#6b3e7c', title: '6. Eastern Front & Wider War', sub: 'Mobile war tied down German troops until 1917 collapse' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 336, title: 'PART 2 • STALEMATE & WIDER WAR (1914–17)',
    items: [
      { type: 'line', color: '#991b1b', label: 'Western Front Trench Deadlock' },
      { type: 'line', color: '#1d4ed8', dash: '5,3', label: 'British Naval Blockade (North Sea)' },
      { type: 'line', color: '#b45309', label: 'Allied Drive to Gallipoli (1915)' },
      { type: 'line', color: '#6b3e7c', dash: '5,3', label: 'Eastern Front Line (1916)' },
    ],
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/A) • PART 2: WWI STALEMATE, 1914–1917',
    title: 'Trench Stalemate, Attrition Battles, Gallipoli (1915) & the War at Sea (1914–1917)',
    pillText: 'PART 2 • 1914–1917',
    footerBadge: 'AQA 8145/1B/A',
    footerLeft: 'After the Marne and Race to the Sea, trenches locked the Western Front while Britain strangled Germany at sea.',
    footerSub: 'Reference Map: Ypres/Passchendaele, Somme, Marne, Verdun, Jutland, North Sea Blockade & Gallipoli (Dardanelles).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.06 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

function buildMap3() {
  const mapId = 'aqaw3';
  const bbox = [-3.5, 47.0, 14.8, 55.2];
  const proj = makeConicProj(...bbox, 5.5, [48, 53]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [3, 3] });

  const w1914 = loadHistWorld('1914');
  const entente = byNames(w1914, ['United Kingdom of Great Britain and Ireland', 'France']);
  const germany = byNames(w1914, ['German Empire']);
  const belgium = byNames(w1914, ['Belgium', 'Netherlands']);

  const territoriesSvg =
    ctx.featureFill(entente, PAL.sapphireFill, 0.56, PAL.sapphireStroke, 0.85) +
    ctx.featureFill(germany, PAL.crimsonFill, 0.56, PAL.crimsonStroke, 0.85) +
    ctx.featureFill(belgium, PAL.ochreFill, 0.48, PAL.ochreStroke, 0.8);

  const bordersSvg = ctx.featureStroke([...entente, ...germany, ...belgium], '#6b5f4b', 0.85, '', 0.78);

  const overlaySvg = [
    ctx.routeLine([[2.8, 50.6], [3.3, 49.85], [3.8, 49.4], [5.4, 49.1]], '#0f1c2e', 3.0, '6,3', '', true, true),
    ctx.routeLine([[3.4, 50.0], [2.4, 49.85]], '#991b1b', 2.8, '', `arr_red_${mapId}`, false, true),
    ctx.routeLine([[3.8, 49.45], [3.4, 49.05]], '#991b1b', 2.8, '', `arr_red_${mapId}`, false, true),
    ctx.routeLine([[2.3, 49.89], [4.1, 50.25]], '#1d4ed8', 3.0, '', `arr_blue_${mapId}`, false, true),
    ctx.routeLine([[-3.3, 48.3], [-1.2, 49.5]], '#b45309', 2.8, '5,3', `arr_amber_${mapId}`, false, true),
    ctx.seaLabel(2.5, 53.8, 'NORTH SEA'),
    ctx.seaLabel(-2.0, 49.8, 'ENGLISH CHANNEL'),
    ctx.polLabel(0.8, 47.8, 'FRANCE'),
    ctx.polLabel(10.6, 51.3, 'GERMANY'),
    ctx.polLabel(4.9, 50.4, 'BELGIUM'),
    ctx.cityDot(-0.12, 51.5, 'London', -9, 4, 'end'),
    ctx.cityDot(2.35, 48.85, 'Paris', -9, 12, 'end'),
    ctx.cityDot(13.4, 52.52, 'Berlin', -10, -8, 'end'),
    ctx.pinAndCallout({ num: '1', lon: -2.2, lat: 48.7, boxX: 26, boxY: 405, boxW: 320, color: '#b45309', title: '1. US Entry & Convoys (1917–18)', sub: '2m US troops, finance & supplies replaced Russia' }),
    ctx.pinAndCallout({ num: '2', lon: 2.3, lat: 49.89, boxX: 26, boxY: 264, boxW: 336, color: '#1d4ed8', title: '2. Amiens & Hundred Days (Aug–Nov 1918)', sub: 'Haig & Foch broke Hindenburg Line with tanks & planes' }),
    ctx.pinAndCallout({ num: '3', lon: 3.4, lat: 49.05, boxX: 26, boxY: 642, boxW: 336, color: '#991b1b', title: '3. Spring Offensive & Second Marne', sub: 'Stormtroopers outran supplies & lost 800,000 men' }),
    ctx.pinAndCallout({ num: '4', lon: 2.88, lat: 49.42, boxX: 520, boxY: 642, boxW: 356, color: '#0f766e', title: '4. Compiègne Armistice (11 Nov 1918)', sub: 'Signed in Foch’s carriage; guns stopped at 11 a.m.' }),
    ctx.pinAndCallout({ num: '5', lon: 10.13, lat: 54.32, boxX: 970, boxY: 84, boxW: 392, color: '#7f1d1d', title: '5. Blockade & Kiel Mutiny (Oct–Nov 1918)', sub: 'Starving sailors refused sortie; revolution spread' }),
    ctx.pinAndCallout({ num: '6', lon: 13.4, lat: 52.52, boxX: 970, boxY: 460, boxW: 392, color: '#6b3e7c', title: '6. Kaiser Abdicates (9 Nov 1918)', sub: 'Wilhelm II fled to Holland; Weimar Republic proclaimed' }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 336, title: 'PART 3 • 1918 TURNING POINT & SURRENDER',
    items: [
      { type: 'line', color: '#991b1b', label: 'Ludendorff Spring Offensive (1918)' },
      { type: 'line', color: '#1d4ed8', label: 'Allied Hundred Days Counter-Attack' },
      { type: 'line', color: '#0f1c2e', dash: '5,3', label: 'Hindenburg Line Broken (Sept–Oct)' },
      { type: 'line', color: '#b45309', dash: '5,3', label: 'US Convoys & Fresh Troops (1917+)' },
    ],
  });

  return ctx.render({
    eyebrow: 'AQA GCSE HISTORY (8145/1B/A) • PART 3: ENDING THE WAR, 1917–1918',
    title: 'Spring Offensive, Allied Hundred Days, Naval Blockade & the Armistice (1917–1918)',
    pillText: 'PART 3 • 1917–1918',
    footerBadge: 'AQA 8145/1B/A',
    footerLeft: 'After Ludendorff’s 1918 gamble exhausted German forces, Foch’s Hundred Days, US strength, and home collapse forced surrender.',
    footerSub: 'Reference Map: Atlantic Convoys, Amiens, Hindenburg Line, Second Marne, Compiègne Armistice, Kiel Mutiny & Berlin Revolution.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.04 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.35 }),
    overlaySvg,
    legendSvg,
  });
}

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'aqa_conflict_ww1_era_1_alliances_balkans_1914.svg'), build: buildMap1 },
  { outSvg: path.join(OUT_DIR, 'aqa_conflict_ww1_era_2_western_front_gallipoli_1914_1917.svg'), build: buildMap2 },
  { outSvg: path.join(OUT_DIR, 'aqa_conflict_ww1_era_3_1918_offensives_armistice.svg'), build: buildMap3 },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
