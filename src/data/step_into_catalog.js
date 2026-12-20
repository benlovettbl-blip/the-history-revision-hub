/**
 * HistoryStep: Step Into — Curated Catalog & Lesson Deep-Link Map
 * Each entry declares `ks2Safe` so KS2 pupils only see age-calibrated locations
 * (`Step Into: Wartime London`), keeping secondary conflict units strictly isolated.
 */

export const STEP_INTO_CATALOG = [
  {
    id: 'wartime_london',
    placeName: 'Wartime London',
    title: 'Step Into: Wartime London',
    subtitle: 'Liverpool Street to Whitehall — Home Front & Blitz Journey',
    eraPill: '1938 · 1940–45 · Today',
    ks2Safe: true,
    stageProfile: 'ks2',
    standCount: 6,
    audioClipCount: 30,
    heroImage: '/images/step_into/wartime_london/thames_docks_blitz_1940.jpg',
    heroAlt: 'View looking east past Tower Bridge across the River Thames during the September 1940 London Docks Blitz',
    summary:
      'Follow six real London locations along the River Thames and Royal Parks: evacuation and Kindertransport platforms at Liverpool Street, Black Saturday docks, deep Swiss Cottage Tube platforms, St Paul\'s firewatchers, Kensington Victory allotments, and VE Day in Whitehall.',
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
        lesson_11: { standIdx: 6, beatIdx: 3, label: 'Step Into: Windermere Children Epilogue (1945)' },
      },
    },
  },
  {
    id: 'ypres',
    placeName: 'Ypres',
    title: 'Step Into: Ypres',
    subtitle: 'The Salient Loop — Cloth Hall to Menin Gate',
    eraPill: '1304 · 1914–18 · Today',
    ks2Safe: false,
    stageProfile: 'ks3_gcse',
    standCount: 6,
    audioClipCount: 22,
    heroImage: '/images/step_into/ypres/cloth_hall_today_v2_aligned.jpg',
    heroAlt: 'The rebuilt medieval Cloth Hall glowing at dusk across Grote Markt in Ypres',
    summary:
      'Trace the 33-metre Ypres Salient loop from Modern-to-1914 maps and Grote Markt to pixel-locked Lille Gate ramparts, real ridge sightlines from Kemmelberg, Essex Farm canal bunkers, Passchendaele mud, Tyne Cot, the Menin Gate, and Ypres as a City of Peace.',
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
];

export function getStepIntoCatalog({ ks2Only = false } = {}) {
  return ks2Only ? STEP_INTO_CATALOG.filter((item) => Boolean(item.ks2Safe)) : STEP_INTO_CATALOG;
}

export function getStepIntoById(id, { ks2Only = false } = {}) {
  const catalog = getStepIntoCatalog({ ks2Only });
  if (!catalog.length) return null;
  const target = String(id || '').trim().toLowerCase();
  if (!target) return catalog[0];
  return catalog.find((item) => item.id === target) || (ks2Only ? null : catalog[0]);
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
