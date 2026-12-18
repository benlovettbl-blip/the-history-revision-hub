/**
 * HistoryStep: Step Into — Curated Catalog & Lesson Deep-Link Map
 * Strictly isolated secondary/KS3+ locations until age-calibrated KS2 modules are authored.
 */

export const STEP_INTO_CATALOG = [
  {
    id: 'ypres',
    placeName: 'Ypres',
    title: 'Step Into: Ypres',
    subtitle: 'The Salient Loop — Cloth Hall to Menin Gate',
    eraPill: '1304 · 1914–18 · Today',
    standCount: 6,
    audioClipCount: 30,
    heroImage: '/images/step_into/ypres/cloth_hall_today.jpg',
    heroAlt: 'The rebuilt medieval Cloth Hall glowing at dusk across Grote Markt in Ypres',
    summary:
      'Trace the 33-metre Ypres Salient landscape from medieval Grote Markt and brick ramparts to Essex Farm canal bunkers, flooded Passchendaele clay, Tyne Cot ridges, and the Menin Gate.',
    dataUrl: '/data/step_into/ypres.json',
    examTags: ['Edexcel Medicine KT5', 'AQA WW1 KT2', 'KS3 Great War'],
    linkedUnits: ['edexcel_medicine', 'aqa_conflict_ww1', 'great_war_part2'],
    unitLabel: 'Step Into: Ypres Salient',
    lessonDeepLinks: {
      edexcel_medicine: {
        lesson_5_1: { standIdx: 0, label: 'Step Into: Ypres (Salient & Terrain)' },
        lesson_5_2: { standIdx: 3, label: 'Step Into: Passchendaele Mud (1917)' },
        lesson_5_3: { standIdx: 1, label: 'Step Into: Ypres Ramparts & Gas' },
        lesson_5_4: { standIdx: 2, label: 'Step Into: Essex Farm Bunkers' },
      },
      aqa_conflict_ww1: {
        lesson_6: { standIdx: 1, label: 'Step Into: Ypres Salient & Gas' },
        lesson_7: { standIdx: 3, label: 'Step Into: Passchendaele & Tyne Cot' },
      },
      great_war_part2: {
        lesson_2_trenches_haig: { standIdx: 0, label: 'Step Into: Ypres Battlefields' },
      },
    },
  },
];

export function getStepIntoById(id) {
  const target = String(id || '').trim().toLowerCase();
  return STEP_INTO_CATALOG.find((item) => item.id === target) || STEP_INTO_CATALOG[0] || null;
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
        label: match.label || place.title,
      };
    }
  }
  return null;
}
