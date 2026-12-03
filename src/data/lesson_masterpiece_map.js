/**
 * Canonical 1-to-1 / multi-unit mapping from curriculum lessons to voiced
 * Masterpiece Gallery Two-Voice Stories (`MASTERPIECES_DATA`).
 * Used by lesson_renderer.js to surface a compact gold Hero Pill on matched lessons.
 */

export const LESSON_MASTERPIECE_MAP = {
  henry_viii_ministers: {
    lesson_9: {
      id: 'holbein_ambassadors',
      shortTitle: 'The Ambassadors',
      duration: '2:02',
    },
  },
  monarchy_religion_power: {
    lesson_1: {
      id: 'holbein_ambassadors',
      shortTitle: 'The Ambassadors',
      duration: '2:02',
    },
    lesson_3: {
      id: 'gower_armada_portrait_1588',
      shortTitle: 'The Armada Portrait',
      duration: '1:28',
    },
  },
  eee: {
    lesson_2_4: {
      id: 'gower_armada_portrait_1588',
      shortTitle: 'The Armada Portrait',
      duration: '1:28',
    },
  },
  aqa_elizabethan_england: {
    lesson_12: {
      id: 'gower_armada_portrait_1588',
      shortTitle: 'The Armada Portrait',
      duration: '1:28',
    },
  },
  edexcel_medicine: {
    lesson_2_1: {
      id: 'wright_air_pump',
      shortTitle: 'The Air Pump',
      duration: '1:35',
    },
    lesson_5_3: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:51',
    },
  },
  aqa_health_people: {
    lesson_7: {
      id: 'wright_air_pump',
      shortTitle: 'The Air Pump',
      duration: '1:35',
    },
  },
  industrialisation_and_empire: {
    lesson_1: {
      id: 'wright_air_pump',
      shortTitle: 'The Air Pump',
      duration: '1:35',
    },
  },
  great_war_part2: {
    lesson_2_trenches_haig: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:51',
    },
  },
};

export function getMasterpieceForLesson(unitId, lessonId) {
  if (!unitId || !lessonId) return null;
  return LESSON_MASTERPIECE_MAP[unitId]?.[lessonId] || null;
}
