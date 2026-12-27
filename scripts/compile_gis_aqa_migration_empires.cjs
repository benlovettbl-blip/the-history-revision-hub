/**
 * scripts/compile_gis_aqa_migration_empires.cjs (v2 — Historical GIS)
 *
 * Compiles 4 museum-grade, pure-vector d3-geo Historical Atlases for
 * AQA GCSE (9-1) History Paper 2 Section A Option AC (8145/2A/C):
 * Britain: Migration, empires and the people: c790 to the present day.
 *
 * Uses Natural Earth 1:10m coastlines/rivers + Historical-Basemaps (PD):
 *   1. era1_conquered_conquerors.svg (c790–c1500 — seamless 1:10m land, zero modern borders + rivers)
 *   2. era2_looking_west.svg          (c1500–c1800 — world_1715 frontiers + Atlantic sea lanes)
 *   3. era3_expansion_empire.svg      (c1800–c1900 — world_1914 imperial spheres + Cape/Suez routes)
 *   4. era4_britain_20c.svg           (c1900–Present — world_1960 decolonisation + Windrush/EU/Falklands)
 */
'use strict';

const path = require('path');
const {
  PAL,
  ROOT,
  loadWorld10m,
  loadHistWorld,
  byNames,
  bySubject,
  smoothClosedRing,
  makeMercatorProj,
  makeEquirectProj,
  createEraAtlasContext,
  verifySvgBatch,
} = require('./lib/era_atlas_kit.cjs');

const OUT_ATLAS_DIR = path.join(ROOT, 'public', 'images', 'aqa_migration_empires', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave5_qa';

// ============================================================================
// MAP 1: Part 1 — Conquered and Conquerors (c790–c1500)
// Seamless 1:10m land (zero modern 1921 Irish or 1830 Belgian borders!)
// ============================================================================
function buildMap1() {
  const mapId = 'me1';
  const bbox = [-14.0, 43.0, 16.5, 59.8];
  const proj = makeMercatorProj(...bbox, [24, 14]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [4, 4] });

  // Soft historical region washes clipped to seamless 10m land
  const vikingZone = [
    [-2.5, 52.3], [1.9, 52.3], [1.2, 55.9], [-2.4, 55.8], [-2.8, 53.6], [-2.5, 52.3],
  ];
  const normanZone = [
    [-2.0, 49.7], [-1.7, 48.4], [1.5, 48.6], [1.75, 50.0], [-2.0, 49.7],
  ];
  const gasconyZone = [
    [-2.1, 43.1], [0.9, 43.2], [0.8, 45.6], [-1.6, 45.7], [-2.1, 43.1],
  ];

  const territoriesSvg = `<g clip-path="url(#land_${mapId})">` +
    ctx.polyTint(smoothClosedRing(vikingZone, 2), PAL.crimsonFill, 0.45, PAL.crimsonStroke, 1.1, '5,3') +
    ctx.polyTint(smoothClosedRing(normanZone, 2), PAL.sapphireFill, 0.62, PAL.sapphireStroke, 1.2, '4,3') +
    ctx.polyTint(smoothClosedRing(gasconyZone, 2), PAL.sageFill, 0.56, PAL.sageStroke, 1.2, '4,3') +
    `</g>`;

  const overlaySvg = [
    // Smooth maritime routes across water
    ctx.routeLine([[9.0, 56.4], [4.0, 56.0], [-1.08, 53.96]], '#991b1b', 2.8, '7,4', `arr_red_${mapId}`, true, true),
    ctx.routeLine([[-0.37, 49.18], [0.57, 50.86]], '#1d4ed8', 2.8, '6,3', `arr_blue_${mapId}`, true, true),
    ctx.routeLine([[-4.9, 51.8], [-6.26, 53.35]], '#6b3e7c', 2.6, '6,3', `arr_purple_${mapId}`, true, true),
    ctx.seaLabel(3.6, 54.6, 'NORTH SEA'),
    ctx.seaLabel(-2.4, 49.65, 'ENGLISH CHANNEL'),
    ctx.seaLabel(-5.8, 46.2, 'BAY OF BISCAY'),
    ctx.polLabel(9.8, 56.0, 'DENMARK'),
    ctx.polLabel(2.4, 46.8, 'FRANCE'),
    ctx.polLabel(-7.8, 53.4, 'IRELAND'),
    ctx.pinAndCallout({
      num: '1', lon: -1.79, lat: 55.67, boxX: 24, boxY: 88, boxW: 356, color: '#991b1b',
      title: '1. LINDISFARNE (793) & JORVIK (865)',
      sub: 'Raids hit abbeys before Danelaw & York trade boom',
    }),
    ctx.pinAndCallout({
      num: '2', lon: -6.26, lat: 53.35, boxX: 24, boxY: 184, boxW: 356, color: '#6b3e7c',
      title: '2. DUBLIN & THE PALE (1169–1171)',
      sub: 'Strongbow & Henry II conquer Leinster frontier',
    }),
    ctx.pinAndCallout({
      num: '3', lon: -1.31, lat: 51.06, boxX: 24, boxY: 294, boxW: 356, color: '#991b1b',
      title: '3. EDINGTON & WINCHESTER (878–1035)',
      sub: 'Alfred’s burhs; later Cnut & Emma’s court hub',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 0.57, lat: 50.86, boxX: 24, boxY: 404, boxW: 356, color: '#1d4ed8',
      title: '4. HASTINGS (1066) & LONDON (1086)',
      sub: '200 Norman barons, Domesday & Rouen Jewish trade',
    }),
    ctx.pinAndCallout({
      num: '5', lon: 1.85, lat: 50.95, boxX: 1006, boxY: 96, boxW: 368, color: '#0f766e',
      title: '5. CRÉCY, AGINCOURT & CALAIS (1346–1453)',
      sub: 'Longbows seize Calais Wool Staple; 1362 English law',
    }),
    ctx.pinAndCallout({
      num: '6', lon: 1.48, lat: 49.24, boxX: 1006, boxY: 242, boxW: 368, color: '#1d4ed8',
      title: '6. NORMANDY & BOUVINES (1204–1214)',
      sub: 'Château Gaillard falls; King John loses French duchies',
    }),
    ctx.pinAndCallout({
      num: '7', lon: -0.58, lat: 44.84, boxX: 1006, boxY: 432, boxW: 368, color: '#0f766e',
      title: '7. BORDEAUX & GASCONY WINE TRADE',
      sub: 'Eleanor’s Aquitaine feeds cloth & wine until 1453',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 616, w: 356, title: 'MAP KEY • PART 1 (c790–c1500)',
    items: [
      { type: 'dot', color: '#991b1b', label: 'Vikings, Danelaw, Cnut & North Sea (793–1035)' },
      { type: 'dot', color: '#1d4ed8', label: '1066 Norman Conquest & Angevin Empire' },
      { type: 'dot', color: '#0f766e', label: 'Hundred Years’ War & English Identity (1337–1453)' },
    ],
    note: 'Seamless 1:10m coastlines (zero modern partition borders).',
  });

  return ctx.render({
    eyebrow: 'AQA PAPER 2A ATLAS • PART 1: CONQUERED AND CONQUERORS',
    title: 'From North Sea Vikings to Normandy, Dublin & Calais (c790–1453)',
    pillText: 'PART 1 • c790–1500',
    footerBadge: 'AQA 8145/2A/C',
    footerLeft: 'Britain pulled first toward Scandinavia (Lindisfarne, Jorvik, Cnut), then deep into French Angevin lands before 1453 forged English identity.',
    footerSub: 'Flashpoints: Lindisfarne (793), Jorvik/York (865–954), Edington (878), Hastings (1066), Dublin Pale (1169–71), Calais & Bordeaux (1337–1453).',
    territoriesSvg,
    bordersSvg: '',
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.04 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 7, width: 1.25 }),
    overlaySvg,
    legendSvg,
  });
}

// ============================================================================
// MAP 2: Part 2 — Looking West (c1500–c1800) — world_1715 Historical GIS
// ============================================================================
function buildMap2() {
  const mapId = 'me2';
  const bbox = [-96.0, 2.0, 14.0, 60.0];
  const proj = makeEquirectProj(...bbox, [20, 12]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [15, 15] });

  const w1715 = loadHistWorld('1715');
  const brit = [
    ...bySubject(w1715, ['United Kingdom', 'Great Britain']),
    ...byNames(w1715, ['British American colonies', 'Barbados (UK)', 'Jamaica (UK)', 'Kingdom of Ireland']),
  ];
  const rivals = byNames(w1715, ['France', 'Spain', 'Portugal', 'Netherlands']);
  const territoriesSvg =
    ctx.featureFill(rivals, '#e8dcc0', 0.72, '#8b7355', 0.75) +
    ctx.featureFill(brit, PAL.ochreFill, 0.82, PAL.ochreStroke, 1.0);
  const bordersSvg = ctx.featureStroke([...rivals, ...brit], '#6b5f4b', 0.8, '', 0.72);

  const overlaySvg = [
    // Atlantic Triangular Trade curved maritime lanes (strictly over water)
    ctx.routeLine([[-2.98, 53.4], [-10.5, 45.0], [-19.5, 28.0], [-17.5, 13.5], [-13.23, 8.48]], '#991b1b', 2.6, '6,3', `arr_red_${mapId}`, true, true),
    ctx.routeLine([[-13.23, 8.48], [-32.0, 8.5], [-49.0, 10.5], [-59.54, 13.19]], '#991b1b', 2.6, '6,3', `arr_red_${mapId}`, true, true),
    ctx.routeLine([[-75.5, 37.0], [-50.0, 44.0], [-24.0, 49.0], [-2.59, 51.45]], '#0f766e', 2.5, '6,3', `arr_green_${mapId}`, true, true),
    ctx.routeLine([[-1.42, 50.9], [-24.0, 52.0], [-51.0, 48.0], [-70.66, 41.96]], '#1d4ed8', 2.5, '6,3', `arr_blue_${mapId}`, true, true),
    ctx.seaLabel(-40.0, 32.5, 'NORTH ATLANTIC OCEAN'),
    ctx.pinAndCallout({
      num: '1', lon: -63.57, lat: 44.65, boxX: 24, boxY: 88, boxW: 366, color: '#0f766e',
      title: '1. NOVA SCOTIA (1783 BLACK LOYALISTS)',
      sub: '80,000 Loyalists & evicted Scots settle Canadian coast',
    }),
    ctx.pinAndCallout({
      num: '2', lon: -70.66, lat: 41.96, boxX: 24, boxY: 168, boxW: 366, color: '#1d4ed8',
      title: '2. PLYMOUTH & BOSTON (1620–1775)',
      sub: 'Pilgrim Fathers settle; 1773 Tea Party & Saratoga win',
    }),
    ctx.pinAndCallout({
      num: '3', lon: -76.77, lat: 37.21, boxX: 24, boxY: 366, boxW: 366, color: '#1d4ed8',
      title: '3. TSENACOMMACAH / JAMESTOWN (1607)',
      sub: 'Powhatan diplomacy, tobacco boom & 1781 Yorktown',
    }),
    ctx.pinAndCallout({
      num: '4', lon: -59.54, lat: 13.19, boxX: 24, boxY: 454, boxW: 366, color: '#991b1b',
      title: '4. BARBADOS (1627) & JAMAICA (1655)',
      sub: 'Sugar estates, Slave Codes & Queen Nanny’s Maroons',
    }),
    ctx.pinAndCallout({
      num: '5', lon: -7.31, lat: 55.0, boxX: 590, boxY: 88, boxW: 374, color: '#0f766e',
      title: '5. ULSTER (1609) & HIGHLANDS (1760s+)',
      sub: 'Derry/Londonderry planted; Culloden & clearances',
    }),
    ctx.pinAndCallout({
      num: '6', lon: -2.98, lat: 53.4, boxX: 990, boxY: 254, boxW: 384, color: '#991b1b',
      title: '6. LIVERPOOL, BRISTOL & SPITALFIELDS',
      sub: 'Sugar/slave banks feed growth; 50k Huguenots (1685)',
    }),
    ctx.pinAndCallout({
      num: '7', lon: -13.23, lat: 8.48, boxX: 970, boxY: 582, boxW: 404, color: '#991b1b',
      title: '7. SIERRA LEONE & WEST AFRICAN COAST',
      sub: 'Hawkins (1562) & 3M Middle Passage; Black Loyalist return',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 616, w: 374, title: 'MAP KEY • PART 2 (c1500–c1800)',
    items: [
      { type: 'dot', color: '#991b1b', label: 'Triangular Trade: Britain, W. Africa & Barbados' },
      { type: 'dot', color: '#1d4ed8', label: 'Virginia (Tsenacommacah), Plymouth & 1776 Revolt' },
      { type: 'dot', color: '#0f766e', label: 'Huguenots (1685), Ulster (1609) & Clearances' },
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'British Territories (world_1715 Historical GIS)' },
    ],
  });

  return ctx.render({
    eyebrow: 'AQA PAPER 2A ATLAS • PART 2: LOOKING WEST',
    title: 'Atlantic Slavery, North America, Huguenots, Ulster & Highlands (c1500–c1800)',
    pillText: 'PART 2 • c1500–1800',
    footerBadge: 'AQA 8145/2A/C',
    footerLeft: 'Piracy & Barbados sugar tied Bristol & Liverpool to West Africa, while Virginia, 1783 US loss, Huguenots, Ulster & Highlands rewired migration.',
    footerSub: 'Key Nodes: Tsenacommacah/Jamestown (1607), Derry/Londonderry (1609), Plymouth (1620), Barbados (1627), Spitalfields (1685), Nova Scotia (1783+).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.25 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 4, width: 1.05, opacity: 0.65 }),
    overlaySvg,
    legendSvg,
  });
}

// ============================================================================
// MAP 3: Part 3 — Expansion and Empire (c1800–c1900) — world_1914 Imperial GIS
// ============================================================================
function buildMap3() {
  const mapId = 'me3';
  const bbox = [-22.0, -45.0, 162.0, 62.0];
  const proj = makeEquirectProj(...bbox, [18, 12]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [20, 20] });

  const w1914 = loadHistWorld('1914');
  const empireNames = [
    'United Kingdom of Great Britain and Ireland',
    'British Raj', 'Egypt', 'Anglo-Egyptian Sudan', 'British East Africa',
    'Uganda', 'South Africa', 'Nigeria', 'Gold Coast', 'Sierra Leone',
    'Australia', 'Ceylon', 'Rhodesia', 'Botswana', 'Malawi', 'British Somaliland',
  ];
  const empireFeats = byNames(w1914, empireNames);
  const territoriesSvg = ctx.featureFill(empireFeats, PAL.crimsonFill, 0.72, PAL.crimsonStroke, 0.85);
  const bordersSvg = ctx.featureStroke(empireFeats, '#6b5f4b', 0.75, '', 0.7);

  const overlaySvg = [
    // Maritime sea lanes strictly via Gibraltar, Suez, Red Sea & Indian Ocean (zero desert crossings!)
    ctx.routeLine([[-2.98, 53.4], [-10.0, 44.0], [-6.0, 35.9], [16.0, 34.0], [32.3, 31.26]], '#1d4ed8', 2.4, '6,3', `arr_blue_${mapId}`, true, true),
    ctx.routeLine([[32.3, 31.26], [38.0, 21.0], [44.0, 12.2], [58.0, 14.0], [72.87, 19.07]], '#991b1b', 2.4, '6,3', `arr_red_${mapId}`, true, true),
    ctx.routeLine([[72.87, 19.07], [56.0, 6.0], [39.66, -4.04]], '#0f766e', 2.3, '6,3', `arr_green_${mapId}`, true, true),
    ctx.routeLine([[-5.5, 50.0], [-14.0, 20.0], [-8.0, -14.0], [18.4, -36.5], [75.0, -40.5], [128.0, -39.5], [151.2, -33.99]], '#6b3e7c', 2.2, '6,4', `arr_purple_${mapId}`, true, true),
    ctx.seaLabel(72.0, -18.0, 'INDIAN OCEAN'),
    ctx.pinAndCallout({
      num: '1', lon: -6.26, lat: 53.35, boxX: 432, boxY: 88, boxW: 368, color: '#0f766e',
      title: '1. IRELAND, LIVERPOOL & WHITECHAPEL',
      sub: '1845 Famine navvies & 1881 Russian Jews; 1905 Aliens Act',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 32.3, lat: 31.26, boxX: 24, boxY: 232, boxW: 368, color: '#1d4ed8',
      title: '2. EGYPT & SUEZ CANAL (1869–1882)',
      sub: 'Fast route to India spurs 1882 occupation; Berlin 1884',
    }),
    ctx.pinAndCallout({
      num: '3', lon: 36.82, lat: -1.29, boxX: 24, boxY: 362, boxW: 368, color: '#0f766e',
      title: '3. MOMBASA TO UGANDA RAILWAY (1890s)',
      sub: '32,000 Punjabi & Gujarati builders cross Indian Ocean',
    }),
    ctx.pinAndCallout({
      num: '4', lon: 26.2, lat: -29.1, boxX: 24, boxY: 486, boxW: 368, color: '#1d4ed8',
      title: '4. KIMBERLEY & BOER WAR (1867–1902)',
      sub: 'Rhodes chases diamonds/gold; Hobhouse exposes camps',
    }),
    ctx.pinAndCallout({
      num: '5', lon: 77.2, lat: 28.6, boxX: 984, boxY: 88, boxW: 390, color: '#991b1b',
      title: '5. DELHI, JHANSI & MEERUT (1857–1885)',
      sub: 'Lakshmibai leads 1857 war; 1858 Raj & Congress born',
    }),
    ctx.pinAndCallout({
      num: '6', lon: 88.36, lat: 22.57, boxX: 984, boxY: 238, boxW: 390, color: '#991b1b',
      title: '6. BENGAL, PLASSEY (1757) & CALCUTTA',
      sub: 'Clive wins Diwani taxes; Lancashire crushes Dhaka muslin',
    }),
    ctx.pinAndCallout({
      num: '7', lon: 151.2, lat: -33.99, boxX: 984, boxY: 590, boxW: 390, color: '#6b3e7c',
      title: '7. BOTANY BAY, AUSTRALIA (1788–1868)',
      sub: '162,000 convicts & Tolpuddle unionists displace Eora',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 616, w: 374, title: 'MAP KEY • PART 3 (c1800–c1900)',
    items: [
      { type: 'dot', color: '#991b1b', label: 'India: Clive, Hastings, 1857 Rebellion & Crown Raj' },
      { type: 'dot', color: '#1d4ed8', label: 'Africa: Suez (1869/82), Rhodes & Boer War (1899)' },
      { type: 'dot', color: '#0f766e', label: 'Irish/Jewish UK Arrivals, Botany Bay & Uganda Rail' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'British Imperial Sphere (world_1914 GIS)' },
    ],
  });

  return ctx.render({
    eyebrow: 'AQA PAPER 2A ATLAS • PART 3: EXPANSION AND EMPIRE',
    title: 'British Raj, Scramble for Africa, Botany Bay & Victorian Migration (c1757–1905)',
    pillText: 'PART 3 • c1800–1900',
    footerBadge: 'AQA 8145/2A/C',
    footerLeft: 'Loss of America drove eastern expansion via India’s Diwani (1765), 1858 Raj, Suez (1869), Scramble for Africa, and sideways Asian-African migration.',
    footerSub: 'Key Nodes: Whitechapel/Liverpool (1845–1905), Suez (1882), Delhi & Bengal (1757–1885), Uganda Railway (1890s), Kimberley (1899), Botany Bay (1788).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.3 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 4, width: 1.0, opacity: 0.6 }),
    overlaySvg,
    legendSvg,
  });
}

// ============================================================================
// MAP 4: Part 4 — Britain in the 20th Century (c1900–Present) — world_1960 GIS
// ============================================================================
function buildMap4() {
  const mapId = 'me4';
  const bbox = [-90.0, -58.0, 128.0, 62.0];
  const proj = makeEquirectProj(...bbox, [18, 10]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [20, 20] });

  const w1960 = loadHistWorld('1960');
  const w10 = loadWorld10m();
  const hlNames = ['United Kingdom', 'India', 'Pakistan', 'Egypt', 'Ghana', 'Kenya', 'Uganda', 'Jamaica', 'Poland', 'West Germany', 'East Germany', 'China'];
  const hlFeats = byNames(w1960, hlNames);
  const falklands = w10.landFeats.filter((f) => /Falkland/i.test(f.properties?.name || ''));

  const territoriesSvg =
    ctx.featureFill(hlFeats, PAL.ochreFill, 0.78, PAL.ochreStroke, 0.85) +
    ctx.featureFill(falklands, PAL.sapphireFill, 0.9, PAL.sapphireStroke, 1.0);
  const bordersSvg = ctx.featureStroke(hlFeats, '#6b5f4b', 0.75, '', 0.7);

  const overlaySvg = [
    ctx.routeLine([[-76.79, 17.99], [-52.0, 32.0], [-22.0, 44.5], [0.36, 51.46]], '#0f766e', 2.4, '6,3', `arr_green_${mapId}`, true, true),
    ctx.routeLine([[32.58, 0.31], [22.0, 22.0], [10.0, 38.0], [-1.13, 52.63]], '#6b3e7c', 2.3, '6,3', `arr_purple_${mapId}`, true, true),
    ctx.routeLine([[21.0, 52.2], [10.5, 53.5], [-0.02, 52.97]], '#1d4ed8', 2.2, '5,3', `arr_blue_${mapId}`, true, true),
    ctx.routeLine([[-1.1, 50.8], [-16.0, 26.0], [-28.0, -8.0], [-44.0, -34.0], [-57.85, -51.7]], '#991b1b', 2.3, '6,3', `arr_red_${mapId}`, true, true),
    ctx.seaLabel(-32.0, -24.0, 'SOUTH ATLANTIC'),
    ctx.pinAndCallout({
      num: '1', lon: 0.36, lat: 51.46, boxX: 24, boxY: 88, boxW: 386, color: '#0f766e',
      title: '1. TILBURY, LEICESTER & BOSTON (1948–2004)',
      sub: 'Windrush NHS crews, Ugandan Asians & Polish EU workers',
    }),
    ctx.pinAndCallout({
      num: '2', lon: -76.79, lat: 17.99, boxX: 24, boxY: 222, boxW: 356, color: '#0f766e',
      title: '2. CARIBBEAN: WINDRUSH GENERATION (1948)',
      sub: 'RAF veterans & nurses build Brixton, Bristol & Carnival',
    }),
    ctx.pinAndCallout({
      num: '3', lon: -0.19, lat: 5.56, boxX: 24, boxY: 404, boxW: 372, color: '#991b1b',
      title: '3. GHANA (1957) & SUEZ CRISIS (1956)',
      sub: 'Nasser & Nkrumah trigger Wind of Change exits',
    }),
    ctx.pinAndCallout({
      num: '4', lon: -57.85, lat: -51.7, boxX: 24, boxY: 504, boxW: 372, color: '#1d4ed8',
      title: '4. FALKLANDS / ISLAS MALVINAS (1982)',
      sub: 'Thatcher’s Task Force frees Stanley; 904 lives lost',
    }),
    ctx.pinAndCallout({
      num: '5', lon: 18.0, lat: 52.2, boxX: 984, boxY: 88, boxW: 390, color: '#1d4ed8',
      title: '5. EUROPE: EEC (1973), COLD WAR & BREXIT',
      sub: '1989 Berlin Wall falls; 2004 EU migration; 2016 vote',
    }),
    ctx.pinAndCallout({
      num: '6', lon: 77.2, lat: 28.6, boxX: 984, boxY: 168, boxW: 390, color: '#991b1b',
      title: '6. INDIA & PAKISTAN PARTITION (AUG 1947)',
      sub: 'Gandhi marches & 1949 Commonwealth Republic model',
    }),
    ctx.pinAndCallout({
      num: '7', lon: 34.5, lat: 0.5, boxX: 984, boxY: 396, boxW: 390, color: '#6b3e7c',
      title: '7. KENYA (1963) & IDI AMIN’S UGANDA (1972)',
      sub: 'Kenyatta leads Mau Mau talks; 28k Asians fly to UK',
    }),
    ctx.pinAndCallout({
      num: '8', lon: 114.16, lat: 22.3, boxX: 984, boxY: 556, boxW: 390, color: '#1d4ed8',
      title: '8. HONG KONG HANDOVER (JULY 1997)',
      sub: 'Closes formal British colonial rule & Commonwealth',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 446, y: 616, w: 382, title: 'MAP KEY • PART 4 (c1900–PRESENT)',
    items: [
      { type: 'dot', color: '#991b1b', label: 'End of Empire: India (1947), Suez (1956), Ghana & Kenya' },
      { type: 'dot', color: '#0f766e', label: 'Windrush (1948), Uganda Asians (1972) & Commonwealth' },
      { type: 'dot', color: '#1d4ed8', label: 'Falklands (1982), EEC/EU Entry (1973) & Brexit (2016)' },
      { color: PAL.ochreFill, stroke: PAL.ochreStroke, label: 'Key States (world_1960 Historical GIS)' },
    ],
  });

  return ctx.render({
    eyebrow: 'AQA PAPER 2A ATLAS • PART 4: BRITAIN IN THE 20TH CENTURY',
    title: 'Decolonisation, Windrush, Falklands, Commonwealth & Europe (1945–Present)',
    pillText: 'PART 4 • c1900–PRESENT',
    footerBadge: 'AQA 8145/2A/C',
    footerLeft: 'Two World Wars & 1956 Suez ended imperial rule, while Commonwealth Windrush & Asian migrants plus 1973–2016 EU shifts remade Britain.',
    footerSub: 'Key Nodes: Tilbury/Brixton (1948), Leicester (1972), Boston Lincs (2004+), Accra (1957), Nairobi (1963), Cairo (1956), Falklands (1982), Hong Kong (1997).',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.35 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 3, width: 0.95, opacity: 0.55 }),
    overlaySvg,
    legendSvg,
  });
}

verifySvgBatch([
  { outSvg: path.join(OUT_ATLAS_DIR, 'era1_conquered_conquerors.svg'), build: buildMap1 },
  { outSvg: path.join(OUT_ATLAS_DIR, 'era2_looking_west.svg'), build: buildMap2 },
  { outSvg: path.join(OUT_ATLAS_DIR, 'era3_expansion_empire.svg'), build: buildMap3 },
  { outSvg: path.join(OUT_ATLAS_DIR, 'era4_britain_20c.svg'), build: buildMap4 },
], { qaDir: QA_DIR, savePng: true }).catch((e) => {
  console.error(e);
  process.exit(1);
});
