/**
 * HistoryStep: Step Into — Curated Catalog & Lesson Deep-Link Map
 * Each entry declares `ks1Safe` / `ks2Safe` so infant and primary pupils only see
 * age-calibrated locations (`Step Into: 1666 London` for KS1; `Step Into: Wartime London`
 * for KS2), keeping secondary conflict units strictly isolated.
 */

export const STEP_INTO_CATALOG = [
  {
    id: 'london_1666',
    placeName: '1666 London',
    title: 'Step Into: 1666 London',
    subtitle: 'Four Real Places Along the River Thames — Great Fire & Today',
    eraPill: '1666 · Today',
    stageGroup: 'ks1',
    stageBadge: 'KS1 · Years 1–2',
    locationTag: 'City of London · River Thames',
    voiceLabel: 'Sam (Storyteller)',
    route: '/step-into/london_1666/',
    ks1Safe: true,
    ks2Safe: false,
    stageProfile: 'ks1',
    standCount: 4,
    audioClipCount: 10,
    heroImage: '/units/ks1_great_fire_of_london/assets/cover_great_fire_london.jpg',
    heroAlt: 'Painting of the 1666 Great Fire of London seen across the River Thames with boats carrying families safely away',
    shortHook:
      "Follow four real London places from Thomas Farriner's Pudding Lane bakery and Old London Bridge to St Paul's and rebuilt brick streets.",
    summary:
      "Step into four real London places with a friendly storyteller: Pudding Lane and the golden Monument, boats by Old London Bridge, Old St Paul's beside Wren's dome, and safe brick streets today.",
    comparePair: {
      title: "Old St Paul's (1666) ↔ Wren's Dome Today",
      thenSrc: '/images/step_into/london_1666/st_pauls_1666_aligned.jpg',
      thenLabel: "1666 · Old St Paul's",
      thenAlt: "1666 etching by Wenceslaus Hollar showing flames and smoke rising from Old St Paul's Cathedral",
      nowSrc: '/images/step_into/london_1666/st_pauls_today_aligned.jpg',
      nowLabel: "Today · Wren's Dome",
      nowAlt: "Sir Christopher Wren's Portland stone St Paul's Cathedral and dome today",
      aspect: '1500 / 930',
    },
    mapPreview: {
      src: '/images/step_into/london_1666/london_1666_parchment_locator.png',
      alt: 'Warm parchment map of the City of London showing the River Thames, the 1666 fire area, an east wind arrow, and four stops',
      caption: '1666 Square Mile Fire Map · 4 stops along the River Thames',
      theme: 'parchment',
      pins: [
        { idx: 1, num: 1, label: 'Pudding Lane', x: 62.47, y: 61.41 },
        { idx: 2, num: 2, label: 'London Bridge', x: 59.77, y: 79.88 },
        { idx: 3, num: 3, label: "St Paul's", x: 43.69, y: 41.31 },
        { idx: 4, num: 4, label: 'Safe Streets', x: 38.13, y: 21.75 },
      ],
    },
    teacherTip:
      'Built for Years 1–2 carpet teaching: includes Look & Talk pause prompts, gentle fire-safety reassurance, and a quiet Teachers drawer inside the player.',
    primaryUnitLink: {
      unitId: 'ks1_great_fire_of_london',
      label: 'KS1: The Great Fire of London (1666)',
    },
    dataUrl: '/data/step_into/london_1666.json',
    featureBadges: ['4 London Stops', '1666 & Today Switch', 'Carpet Talk Prompts', 'Storyteller Audio'],
    examTags: ['KS1 Great Fire of London (1666)', 'Years 1–2'],
    linkedUnits: ['ks1_great_fire_of_london'],
    unitLabel: 'Step Into: 1666 London',
    standShortcuts: [
      { idx: 1, label: '1 · Pudding Lane' },
      { idx: 2, label: '2 · London Bridge' },
      { idx: 3, label: "3 · St Paul's" },
      { idx: 4, label: '4 · Safe Streets' },
    ],
    lessonDeepLinks: {
      ks1_great_fire_of_london: {
        gf_l01: { standIdx: 0, label: 'Step Into: 1666 London' },
        gf_l02: { standIdx: 1, label: 'Step Into: Pudding Lane (1666)' },
        gf_l03: { standIdx: 2, label: 'Step Into: Thames & Old Bridge' },
        gf_l04: { standIdx: 3, label: "Step Into: Old St Paul's (1666)" },
        gf_l05: { standIdx: 4, label: 'Step Into: Safe Brick Streets' },
        gf_l06: { standIdx: 1, label: 'Step Into: The Monument Today' },
      },
    },
  },
  {
    id: 'wartime_london',
    placeName: 'Wartime London',
    title: 'Step Into: Wartime London',
    subtitle: 'Liverpool Street to Whitehall — Home Front & Blitz Journey',
    eraPill: '1938 · 1940–45 · Today',
    stageGroup: 'ks2',
    stageBadge: 'KS2 · Years 3–6',
    locationTag: 'Central & East London · River Thames',
    voiceLabel: 'Two-Voice Narration',
    route: '/step-into/wartime_london/',
    ks1Safe: false,
    ks2Safe: true,
    stageProfile: 'ks2',
    standCount: 6,
    audioClipCount: 22,
    heroImage: '/images/step_into/wartime_london/thames_docks_blitz_1940.jpg',
    heroAlt: 'View looking east past Tower Bridge across the River Thames during the September 1940 London Docks Blitz',
    shortHook:
      'Journey from evacuation platforms at Liverpool Street and the burning docks to deep Tube shelters, St Paul\'s, and VE Day.',
    summary:
      'Follow six real London locations along the River Thames and Royal Parks: evacuation and Kindertransport platforms at Liverpool Street, Black Saturday docks, deep Swiss Cottage Tube platforms, St Paul\'s firewatchers, Kensington Victory allotments, and VE Day in Whitehall.',
    comparePair: {
      title: 'Tower Bridge & East End Docks (7 Sept 1940 ↔ Today)',
      thenSrc: '/images/step_into/wartime_london/thames_docks_blitz_1940_aligned.jpg',
      thenLabel: '7 Sept 1940 · Blitz',
      thenAlt: 'Tower Bridge and the River Thames framed against towering smoke over the East End docks on 7 September 1940',
      nowSrc: '/images/step_into/wartime_london/tower_bridge_today_aligned.jpg',
      nowLabel: 'Today · River Thames',
      nowAlt: 'Modern view looking east along the River Thames towards Tower Bridge and HMS Belfast from the same vantage point',
      aspect: '1400 / 1038',
    },
    mapPreview: {
      src: '/images/step_into/wartime_london/london_thames_locator.png',
      alt: '1940 blackout map of Central and East London showing the real River Thames, Royal Parks, East End Docks, and six wartime stops',
      caption: '1940 Blackout Map · 6 real locations from Liverpool Street to Whitehall',
      theme: 'dark',
      pins: [
        { idx: 1, num: 1, label: 'Liverpool St', x: 56.56, y: 51.61 },
        { idx: 2, num: 2, label: 'Tower Bridge', x: 59.11, y: 68.08 },
        { idx: 3, num: 3, label: 'Swiss Cottage', x: 22.58, y: 17.84 },
        { idx: 4, num: 4, label: "St Paul's", x: 50.59, y: 56.96 },
        { idx: 5, num: 5, label: 'Kensington', x: 21.21, y: 72.1 },
        { idx: 6, num: 6, label: 'Whitehall', x: 40.26, y: 72.23 },
      ],
    },
    teacherTip:
      'Ideal for Year 5–6 whole-class projection or independent exploration alongside KS2 World War II (Evacuation, Kindertransport, the Blitz, Dig for Victory & VE Day).',
    primaryUnitLink: {
      unitId: 'ks2_ww2',
      label: 'KS2: World War II (1933–1945)',
    },
    dataUrl: '/data/step_into/wartime_london.json',
    featureBadges: ['6 London Places', 'Interactive Map', 'Then & Now Views', 'Narrated Field Trip'],
    examTags: ['KS2 World War II (1933–1945)', 'Home Front & Evacuation'],
    linkedUnits: ['ks2_ww2'],
    unitLabel: 'Step Into: Wartime London',
    standShortcuts: [
      { idx: 1, label: '1 · Liverpool St' },
      { idx: 2, label: '2 · Tower Bridge' },
      { idx: 3, label: '3 · Swiss Cottage' },
      { idx: 4, label: "4 · St Paul's" },
      { idx: 5, label: '5 · Kensington' },
      { idx: 6, label: '6 · Whitehall' },
    ],
    lessonDeepLinks: {
      ks2_ww2: {
        lesson_1: { standIdx: 2, label: 'Step Into: Blackout & London Docks' },
        lesson_2: { standIdx: 1, label: 'Step Into: Evacuation Platforms (1939)' },
        lesson_4: { standIdx: 1, label: 'Step Into: Kindertransport Arrival' },
        lesson_6: { standIdx: 3, label: 'Step Into: Swiss Cottage Tube Shelter' },
        lesson_7: { standIdx: 5, label: 'Step Into: Dig for Victory Allotments' },
        lesson_10: { standIdx: 6, label: 'Step Into: VE Day in Whitehall (1945)' },
      },
    },
  },
  {
    id: 'ypres',
    placeName: 'Ypres',
    title: 'Step Into: Ypres',
    subtitle: 'The Salient Loop — Cloth Hall to Menin Gate',
    eraPill: '1304 · 1914–18 · Today',
    stageGroup: 'ks3_gcse',
    stageBadge: 'KS3 & GCSE',
    locationTag: 'West Flanders, Belgium · Ypres Salient',
    voiceLabel: 'Documentary & Historian',
    route: '/step-into/ypres/',
    ks1Safe: false,
    ks2Safe: false,
    stageProfile: 'ks3_gcse',
    standCount: 6,
    audioClipCount: 22,
    heroImage: '/images/step_into/ypres/cloth_hall_today_v2_aligned.jpg',
    heroAlt: 'The rebuilt medieval Cloth Hall glowing at dusk across Grote Markt in Ypres',
    shortHook:
      'Trace the 33-metre Salient loop from rebuilt Cloth Hall and Lille Gate ramparts to Essex Farm bunkers, Tyne Cot, and the Menin Gate.',
    summary:
      'Trace the 33-metre Ypres Salient loop from Modern-to-1914 maps and Grote Markt to pixel-locked Lille Gate ramparts, real ridge sightlines from Kemmelberg, Essex Farm canal bunkers, Passchendaele mud, Tyne Cot, the Menin Gate, and Ypres as a City of Peace.',
    comparePair: {
      title: 'Grote Markt & Medieval Cloth Hall (1914 ↔ Today)',
      thenSrc: '/images/step_into/ypres/cloth_hall_1914_v2_aligned.jpg',
      thenLabel: '1914 · Grote Markt',
      thenAlt: 'Sepia 1914 photograph of Ypres Cloth Hall across Grote Markt with horse-drawn wagons and scaffolding',
      nowSrc: '/images/step_into/ypres/cloth_hall_today_v2_aligned.jpg',
      nowLabel: 'Today · Rebuilt Hall',
      nowAlt: 'The rebuilt medieval Cloth Hall glowing at dusk across Grote Markt in Ypres today',
      aspect: '1500 / 1000',
    },
    mapPreview: {
      src: '/images/step_into/ypres/ypres_topo_locator.png',
      alt: 'Topographic relief map of the Ypres Salient showing Ypres basin (21m), Yser Canal, Menin Road, and Passchendaele ridge (54m)',
      caption: 'Copernicus DEM Relief Map · The 33-metre Salient bowl & 6 battlefield stops',
      theme: 'dark',
      pins: [
        { idx: 1, num: 1, label: 'Cloth Hall', x: 34.0, y: 69.8 },
        { idx: 2, num: 2, label: 'Ramparts', x: 39.0, y: 79.2 },
        { idx: 3, num: 3, label: 'Essex Farm', x: 34.27, y: 54.01 },
        { idx: 4, num: 4, label: 'Passchendaele', x: 52.34, y: 61.7 },
        { idx: 5, num: 5, label: 'Tyne Cot', x: 63.83, y: 40.63 },
        { idx: 6, num: 6, label: 'Menin Gate', x: 41.6, y: 64.8 },
      ],
    },
    teacherTip:
      'Includes the Copernicus DEM +33m terrain cross-section, pixel-locked Cloth Hall & Lille Gate dissolves, and direct lesson links to Edexcel Medicine KT5, AQA WW1 KT2 & KS3 Great War.',
    primaryUnitLink: {
      unitId: 'edexcel_medicine',
      label: 'Edexcel GCSE Medicine KT5',
    },
    dataUrl: '/data/step_into/ypres.json',
    featureBadges: ['6 Salient Sites', 'Interactive Map', 'Then & Now Views', 'Narrated Field Trip'],
    examTags: ['Edexcel Medicine KT5', 'AQA WW1 KT2', 'KS3 Great War'],
    linkedUnits: ['edexcel_medicine', 'aqa_conflict_ww1', 'great_war_part2'],
    unitLabel: 'Step Into: Ypres Salient',
    standShortcuts: [
      { idx: 1, label: '1 · Cloth Hall' },
      { idx: 2, label: '2 · Ramparts' },
      { idx: 3, label: '3 · Essex Farm' },
      { idx: 4, label: '4 · Passchendaele' },
      { idx: 5, label: '5 · Tyne Cot' },
      { idx: 6, label: '6 · Menin Gate' },
    ],
    lessonDeepLinks: {
      edexcel_medicine: {
        lesson_5_1: { standIdx: 1, label: 'Step Into: Ypres (Salient & Terrain)' },
        lesson_5_2: { standIdx: 4, label: 'Step Into: Passchendaele Mud (1917)' },
        lesson_5_3: { standIdx: 2, label: 'Step Into: Ypres Ramparts & Gas' },
        lesson_5_4: { standIdx: 3, label: 'Step Into: Essex Farm Bunkers' },
      },
      aqa_conflict_ww1: {
        lesson_6: { standIdx: 2, label: 'Step Into: Ypres Salient & Gas' },
        lesson_7: { standIdx: 4, label: 'Step Into: Passchendaele & Tyne Cot' },
      },
      great_war_part2: {
        lesson_2_trenches_haig: { standIdx: 1, label: 'Step Into: Ypres Battlefields' },
      },
    },
  },
  {
    id: 'divided_berlin',
    placeName: 'Divided Berlin',
    title: 'Step Into: Divided Berlin (1945–1989)',
    subtitle: 'Tempelhof to Brandenburg Gate — Cold War Front Line',
    eraPill: '1945–1989 · Today',
    stageGroup: 'ks3_gcse',
    stageBadge: 'KS3 & GCSE',
    locationTag: 'Berlin, Germany · Former 4-Sector Border',
    voiceLabel: 'Documentary, Historian & Eyewitness',
    route: '/step-into/divided_berlin/',
    ks1Safe: false,
    ks2Safe: false,
    stageProfile: 'ks3_gcse',
    standCount: 6,
    audioClipCount: 28,
    heroImage: '/images/step_into/divided_berlin/gate_today_aligned_v2.jpg',
    heroAlt: 'Sunlit reunited Brandenburg Gate seen from Platz des 18. März looking east with pedestrians walking freely through the open archway',
    shortHook:
      'Trace Berlin from May 1945 ruins and the 1948–49 Airlift to the 1961 Wall, Checkpoint Charlie, ghost stations, and the night the barrier fell.',
    summary:
      'Built for total beginners: start in May 1945 with pixel-locked German zone-and-sector maps, fly the 1948–49 Airlift with zero anachronisms, and walk six real Cold War landmarks with smooth Then & Now cross-fades, full-screen eyewitness quotes, and a reunited-Germany pull-back.',
    comparePair: {
      title: 'Brandenburg Gate (Feb 1978 Berlin Wall ↔ Today Reunited)',
      thenSrc: '/images/step_into/divided_berlin/gate_1978_aligned_v2.jpg',
      thenLabel: 'Feb 1978 · Berlin Wall',
      thenAlt: 'Wide winter view from West Berlin looking east across the concrete Berlin Wall, snow barrier, and ACHTUNG West-Berlin warning sign toward the sealed Brandenburg Gate',
      nowSrc: '/images/step_into/divided_berlin/gate_today_aligned_v2.jpg',
      nowLabel: 'Today · Open Border',
      nowAlt: 'Wide sunlit view from Platz des 18. März looking east through the open Brandenburg Gate with pedestrians walking freely where the Berlin Wall once stood',
      aspect: '1500 / 992',
    },
    mapPreview: {
      src: '/images/step_into/divided_berlin/berlin_wall_1961.png',
      alt: 'Map of Central Berlin showing the 1961–1989 Berlin Wall cutting north to south between East Berlin and West Berlin across six stops',
      caption: '1961–1989 Wall Map · 6 Cold War landmarks & double cobblestone line',
      theme: 'dark',
      pins: [
        { idx: 1, num: 1, label: 'Tempelhof', x: 52.06, y: 83.75 },
        { idx: 2, num: 2, label: 'Bernauer Str.', x: 48.82, y: 30.67 },
        { idx: 3, num: 3, label: 'Checkpoint Charlie', x: 48.94, y: 54.79 },
        { idx: 4, num: 4, label: 'Potsdamer Platz', x: 45.61, y: 52.91 },
        { idx: 5, num: 5, label: 'Bornholmer Str.', x: 50.86, y: 14.42 },
        { idx: 6, num: 6, label: 'Brandenburg Gate', x: 46.0, y: 47.18 },
      ],
    },
    teacherTip:
      'Built for KS3, GCSE (Edexcel & AQA) and Cambridge IGCSE Cold War teaching: includes Pause at Stops Class Discussion prompts, woven primary eyewitness quotes, pixel-locked map plates, smooth Then & Now cross-fades, and deep links to all 5 Cold War units.',
    primaryUnitLink: {
      unitId: 'gcse_cold_war',
      label: 'Edexcel GCSE Cold War (1941–91)',
    },
    dataUrl: '/data/step_into/divided_berlin.json',
    featureBadges: ['6 Berlin Sites', 'Then & Now Fades', 'Real Berlin Maps', 'Eyewitness Quotes'],
    examTags: ['Edexcel Cold War', 'AQA Cold War', 'Edexcel IGCSE', 'CIE 20c Core', 'KS3 Cold War'],
    linkedUnits: ['gcse_cold_war', 'aqa_cold_war', 'igcse_edexcel_cold_war', 'cie_20c_core', 'cold_war'],
    unitLabel: 'Step Into: Divided Berlin',
    standShortcuts: [
      { idx: 1, label: '1 · Tempelhof' },
      { idx: 2, label: '2 · Bernauer Str.' },
      { idx: 3, label: '3 · Checkpoint Charlie' },
      { idx: 4, label: '4 · Potsdamer Platz' },
      { idx: 5, label: '5 · Bornholmer Str.' },
      { idx: 6, label: '6 · Brandenburg Gate' },
    ],
    lessonDeepLinks: {
      gcse_cold_war: {
        lesson_3: { standIdx: 1, label: 'Step Into: Tempelhof Airlift (1948–49)' },
        lesson_5: { standIdx: 2, label: 'Step Into: Berlin Wall & Bernauer Str.' },
        lesson_12: { standIdx: 5, label: 'Step Into: Bornholmer Str. (Nov 1989)' },
      },
      aqa_cold_war: {
        lesson_4: { standIdx: 1, label: 'Step Into: Tempelhof Airlift (1948–49)' },
        lesson_9: { standIdx: 2, label: 'Step Into: Berlin Wall & Checkpoint Charlie' },
      },
      igcse_edexcel_cold_war: {
        lesson_5: { standIdx: 1, label: 'Step Into: Tempelhof Airlift (1948–49)' },
        lesson_8: { standIdx: 2, label: 'Step Into: Berlin Wall & Bernauer Str.' },
      },
      cie_20c_core: {
        lesson_8: { standIdx: 1, label: 'Step Into: Tempelhof Airlift (1948–49)' },
        lesson_11: { standIdx: 2, label: 'Step Into: Berlin Wall & Bernauer Str.' },
        lesson_12: { standIdx: 5, label: 'Step Into: Fall of the Berlin Wall (1989)' },
      },
      cold_war: {
        lesson_3: { standIdx: 1, label: 'Step Into: Tempelhof Airlift (1948–49)' },
        lesson_6: { standIdx: 5, label: 'Step Into: Fall of the Berlin Wall (1989)' },
      },
    },
  },
];

export function getStepIntoCatalog({ ks1Only = false, ks2Only = false } = {}) {
  if (ks1Only) return STEP_INTO_CATALOG.filter((item) => Boolean(item.ks1Safe));
  if (ks2Only) return STEP_INTO_CATALOG.filter((item) => Boolean(item.ks2Safe));
  return STEP_INTO_CATALOG;
}

export function getStepIntoById(id, { ks1Only = false, ks2Only = false } = {}) {
  const catalog = getStepIntoCatalog({ ks1Only, ks2Only });
  if (!catalog.length) return null;
  const target = String(id || '').trim().toLowerCase();
  if (!target) return catalog[0];
  return catalog.find((item) => item.id === target) || (ks1Only || ks2Only ? null : catalog[0]);
}

export function getStepIntoForUnit(unitId) {
  if (!unitId) return null;
  return STEP_INTO_CATALOG.find((item) => Array.isArray(item.linkedUnits) && item.linkedUnits.includes(unitId)) || null;
}

export function getStepIntoForLesson(unitId, lessonId) {
  if (!unitId || !lessonId) return null;
  for (const place of STEP_INTO_CATALOG) {
    const unitLinks = place.lessonDeepLinks?.[unitId];
    const match = unitLinks?.[lessonId];
    if (match) {
      return {
        place,
        standIdx: Number(match.standIdx) || 0,
        beatIdx: Number(match.beatIdx) || 0,
        label: match.label || place.title,
      };
    }
  }
  return null;
}
