/**
 * Canonical 1-to-1 / multi-unit mapping from curriculum lessons to voiced
 * Masterpiece Gallery Two-Voice Stories (`MASTERPIECES_DATA`).
 * Used by lesson_renderer.js to surface compact gold Hero Pills on matched lessons,
 * Auto-upgraded voiced Layer 3 sources, and Cinema Stage "Study in Unit" links.
 */

/**
 * Gallery items awaiting Gemini Studio Voice synthesis.
 * Cleared on 12 Dec 2026 after TTS-018 Wave 1 Studio compilation.
 */
export const PENDING_STUDIO_AUDIO_IDS = new Set([]);

export const UNIT_SHORT_LABELS = {
  henry_viii_ministers: 'Edexcel Henry VIII',
  monarchy_religion_power: 'KS3 Crown & Parliament',
  eee: 'Edexcel Elizabeth',
  aqa_elizabethan_england: 'AQA Elizabeth',
  edexcel_medicine: 'Edexcel Medicine',
  aqa_health_people: 'AQA Health & People',
  water_and_sanitation: 'KS3 Water & Sanitation',
  industrialisation_and_empire: 'KS3 Industrial Revolution',
  crime_punishment: 'Edexcel Crime & Punishment',
  migrants_britain: 'Edexcel Migrants',
  anglo_saxon_norman: 'Edexcel Anglo-Saxon & Norman',
  medieval_england: 'KS3 Medieval England',
  ks2_anglo_saxons_vikings: 'KS2 Anglo-Saxons & Vikings',
  great_war_part2: 'KS3 Great War Part 2',
  great_war: 'KS3 Causes of Great War',
  aqa_germany: 'AQA Germany',
  weimar_nazi_germany: 'Edexcel Weimar & Nazi Germany',
  aqa_conflict_interwar: 'AQA Inter-War Years',
  aqa_migration_empires: 'AQA Migration & Empire',
  second_british_empire: 'KS3 Second British Empire',
  first_british_empire: 'KS3 First British Empire',
  ocr_persian_empire: 'OCR Persian Empire',
  cme_new: 'Edexcel Conflict in Middle East',
  gcse_cold_war: 'Edexcel Cold War',
  age_of_revolutions: 'KS3 Revolutions & Suffrage',
};

export const LESSON_MASTERPIECE_MAP = {
  henry_viii_ministers: {
    lesson_6: {
      id: 'family_of_henry_viii_c1545',
      shortTitle: 'Family of Henry VIII',
      duration: '1:55',
    },
    lesson_9: {
      id: 'holbein_ambassadors',
      shortTitle: 'The Ambassadors',
      duration: '2:02',
    },
    lesson_10: {
      id: 'cranach_martin_luther_1529',
      shortTitle: 'Martin Luther (1529)',
      duration: '1:53',
    },
  },
  monarchy_religion_power: {
    lesson_1: {
      id: 'holbein_ambassadors',
      shortTitle: 'The Ambassadors',
      duration: '2:02',
    },
    lesson_3: [
      {
        id: 'gower_armada_portrait_1588',
        shortTitle: 'The Armada Portrait',
        duration: '1:28',
      },
      {
        id: 'loutherbourg_gravelines_1588',
        shortTitle: 'Battle of Gravelines',
        duration: '2:02',
      },
    ],
    lesson_4: {
      id: 'execution_charles_i_1649',
      shortTitle: 'Execution of Charles I',
      duration: '1:46',
    },
    lesson_5: {
      id: 'ward_declaration_of_rights_1689',
      shortTitle: 'Declaration of Rights',
      duration: '1:43',
    },
  },
  eee: {
    lesson_2_4: [
      {
        id: 'gower_armada_portrait_1588',
        shortTitle: 'The Armada Portrait',
        duration: '1:28',
      },
      {
        id: 'loutherbourg_gravelines_1588',
        shortTitle: 'Battle of Gravelines',
        duration: '2:02',
      },
    ],
  },
  aqa_elizabethan_england: {
    lesson_3: {
      id: 'peake_elizabeth_procession_1601',
      shortTitle: 'Elizabeth’s Procession',
      duration: '1:54',
    },
    lesson_4: {
      id: 'peake_elizabeth_procession_1601',
      shortTitle: 'Elizabeth’s Procession',
      duration: '1:54',
    },
    lesson_12: [
      {
        id: 'gower_armada_portrait_1588',
        shortTitle: 'The Armada Portrait',
        duration: '1:28',
      },
      {
        id: 'loutherbourg_gravelines_1588',
        shortTitle: 'Battle of Gravelines',
        duration: '2:02',
      },
    ],
    lesson_13: {
      id: 'loutherbourg_gravelines_1588',
      shortTitle: 'Battle of Gravelines',
      duration: '2:02',
    },
  },
  edexcel_medicine: {
    lesson_2_1: {
      id: 'wright_air_pump',
      shortTitle: 'The Air Pump',
      duration: '1:35',
    },
    lesson_3_2: {
      id: 'gillray_cow_pock_1802',
      kind: 'cartoon',
      shortTitle: 'Gillray: The Cow-Pock',
      duration: '1:27',
    },
    lesson_3_5: {
      id: 'heath_monster_soup_1828',
      kind: 'cartoon',
      shortTitle: 'Monster Soup (1828)',
      duration: '1:18',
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
    lesson_8: {
      id: 'gillray_cow_pock_1802',
      kind: 'cartoon',
      shortTitle: 'Gillray: The Cow-Pock',
      duration: '1:27',
    },
    lesson_11: {
      id: 'heath_monster_soup_1828',
      kind: 'cartoon',
      shortTitle: 'Monster Soup (1828)',
      duration: '1:18',
    },
  },
  water_and_sanitation: {
    lesson_5: {
      id: 'heath_monster_soup_1828',
      kind: 'cartoon',
      shortTitle: 'Monster Soup (1828)',
      duration: '1:18',
    },
  },
  industrialisation_and_empire: {
    lesson_1: {
      id: 'wright_air_pump',
      shortTitle: 'The Air Pump',
      duration: '1:35',
    },
    lesson_3: {
      id: 'hogarth_gin_lane',
      shortTitle: 'Gin Lane',
      duration: '1:36',
    },
  },
  crime_punishment: {
    lesson_2_1: {
      id: 'cranach_martin_luther_1529',
      shortTitle: 'Martin Luther (1529)',
      duration: '1:53',
    },
    lesson_3_1: {
      id: 'hogarth_gin_lane',
      shortTitle: 'Gin Lane',
      duration: '1:36',
    },
  },
  migrants_britain: {
    lesson_2: {
      id: 'van_eyck_arnolfini',
      shortTitle: 'The Arnolfini Portrait',
      duration: '2:15',
    },
    lesson_4: {
      id: 'coppergate_helmet_c775',
      kind: 'artefact',
      shortTitle: 'Coppergate Helmet',
      duration: '1:22',
    },
  },
  anglo_saxon_norman: {
    lesson_1: {
      id: 'coppergate_helmet_c775',
      kind: 'artefact',
      shortTitle: 'Coppergate Helmet',
      duration: '1:22',
    },
    lesson_4: {
      id: 'bayeux_tapestry_1066',
      shortTitle: 'The Bayeux Tapestry',
      duration: '1:23',
    },
  },
  medieval_england: {
    lesson_1: {
      id: 'bayeux_tapestry_1066',
      shortTitle: 'The Bayeux Tapestry',
      duration: '1:23',
    },
    lesson_4: {
      id: 'magna_carta_1215',
      shortTitle: 'Magna Carta 1215',
      duration: '1:55',
    },
  },
  ks2_anglo_saxons_vikings: {
    lesson_5: {
      id: 'coppergate_helmet_c775',
      kind: 'artefact',
      shortTitle: 'Coppergate Helmet',
      duration: '1:22',
    },
    lesson_6: {
      id: 'bayeux_tapestry_1066',
      shortTitle: 'The Bayeux Tapestry',
      duration: '1:23',
    },
  },
  great_war_part2: {
    lesson_1_enlistment: {
      id: 'leete_kitchener_wants_you_1914',
      shortTitle: 'Kitchener Wants You',
      duration: '1:44',
    },
    lesson_2_trenches_haig: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:51',
    },
    lesson_5_versailles: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:56',
    },
  },
  great_war: {
    lesson_1: {
      id: 'werner_proclamation_german_empire_1871',
      shortTitle: 'Proclamation of 1871',
      duration: '1:51',
    },
  },
  aqa_germany: {
    lesson_1: {
      id: 'werner_proclamation_german_empire_1871',
      shortTitle: 'Proclamation of 1871',
      duration: '1:51',
    },
    lesson_7: {
      id: 'partridge_temporary_triangle_1933',
      kind: 'cartoon',
      shortTitle: 'The Temporary Triangle',
      duration: '1:19',
    },
  },
  weimar_nazi_germany: {
    lesson_1_1: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:56',
    },
    lesson_2_4: {
      id: 'partridge_temporary_triangle_1933',
      kind: 'cartoon',
      shortTitle: 'The Temporary Triangle',
      duration: '1:19',
    },
  },
  aqa_conflict_interwar: {
    lesson_2: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:56',
    },
    lesson_5: {
      id: 'raven_hill_gap_in_the_bridge_1919',
      kind: 'cartoon',
      shortTitle: 'The Gap in the Bridge',
      duration: '1:05',
    },
  },
  second_british_empire: {
    lesson_4: {
      id: 'sambourne_rhodes_colossus_1892',
      kind: 'cartoon',
      shortTitle: 'The Rhodes Colossus',
      duration: '1:19',
    },
  },
  aqa_migration_empires: {
    lesson_11: {
      id: 'sambourne_rhodes_colossus_1892',
      kind: 'cartoon',
      shortTitle: 'The Rhodes Colossus',
      duration: '1:19',
    },
  },
  ocr_persian_empire: {
    lesson_1_2: {
      id: 'cyrus_cylinder_539bce',
      kind: 'artefact',
      shortTitle: 'The Cyrus Cylinder',
      duration: '1:18',
    },
  },
  first_british_empire: {
    lesson_1: {
      id: 'west_grant_of_diwani',
      shortTitle: 'Grant of the Diwani',
      duration: '1:54',
    },
    lesson_2: {
      id: 'brookes_slave_ship_broadside',
      shortTitle: 'Slave Ship Brookes',
      duration: '2:00',
    },
    lesson_4: {
      id: 'revere_boston_massacre',
      shortTitle: 'The Boston Massacre',
      duration: '1:53',
    },
    lesson_5: {
      id: 'trumbull_declaration_independence',
      shortTitle: 'Declaration of 1776',
      duration: '1:52',
    },
  },
  cme_new: {
    lesson_2: {
      id: 'parallel_cme_1948_haifa_galilee',
      kind: 'parallel_witness',
      shortTitle: '1948: Haifa & Galilee',
      duration: '2:18',
    },
    lesson_3: {
      id: 'parallel_cme_1950_two_tent_cities',
      kind: 'parallel_witness',
      shortTitle: '1948–50: Two Tent Cities',
      duration: '2:08',
    },
    lesson_5: {
      id: 'parallel_cme_1967_wall_and_bridge',
      kind: 'parallel_witness',
      shortTitle: '1967: Wall & Broken Bridge',
      duration: '2:14',
    },
    lesson_10: {
      id: 'parallel_cme_1982_border_children',
      kind: 'parallel_witness',
      shortTitle: '1981–82: Rubble & Shelter',
      duration: '2:15',
    },
    lesson_12: {
      id: 'parallel_cme_1994_oslo_prayer_candles',
      kind: 'parallel_witness',
      shortTitle: '1994–95: Prayer & Candles',
      duration: '2:25',
    },
  },
  gcse_cold_war: {
    lesson_3: {
      id: 'parallel_cw_1948_berlin_blockade',
      kind: 'parallel_witness',
      shortTitle: '1948–49: Airlift & Currency',
      duration: '2:23',
    },
    lesson_4: {
      id: 'parallel_cw_1956_hungarian_uprising',
      kind: 'parallel_witness',
      shortTitle: '1956: Budapest & Armour',
      duration: '2:24',
    },
    lesson_5: {
      id: 'parallel_cw_1961_berlin_wall',
      kind: 'parallel_witness',
      shortTitle: '1961: Sealing the Gate',
      duration: '2:17',
    },
    lesson_6: {
      id: 'parallel_cw_1962_cuban_missile_crisis',
      kind: 'parallel_witness',
      shortTitle: '1962: Protest & Quarantine',
      duration: '2:25',
    },
    lesson_12: {
      id: 'parallel_cw_1989_fall_of_wall',
      kind: 'parallel_witness',
      shortTitle: '1989: Open Crossings',
      duration: '2:25',
    },
  },
  age_of_revolutions: {
    l2_liberty_equality_or_terror: {
      id: 'david_death_of_marat',
      shortTitle: 'The Death of Marat',
      duration: '2:13',
    },
    l3_napoleon_bonaparte: {
      id: 'goya_third_of_may',
      shortTitle: 'The Third of May 1808',
      duration: '2:13',
    },
    l4_revolution_abroad_reform_home: {
      id: 'delacroix_liberty_leading_people',
      shortTitle: 'Liberty Leading the People',
      duration: '2:19',
    },
  },
};

/**
 * Normalized image stem -> voiced Masterpiece entry for auto-upgrading Layer 3 sources.
 */
export const MASTERPIECE_IMAGE_INDEX = {
  battle_of_gravelines_1588: {
    id: 'loutherbourg_gravelines_1588',
    shortTitle: 'Battle of Gravelines',
    duration: '2:02',
    kind: 'painting',
    ks2Safe: false,
  },
  elizabeth_i_armada_portrait_woburn_hires: {
    id: 'gower_armada_portrait_1588',
    shortTitle: 'The Armada Portrait',
    duration: '1:28',
    kind: 'painting',
    ks2Safe: true,
  },
  l08_b3_gillray_cow_pock_1802: {
    id: 'gillray_cow_pock_1802',
    shortTitle: 'Gillray: The Cow-Pock',
    duration: '1:27',
    kind: 'cartoon',
    ks2Safe: false,
  },
  cow_pock_gillray: {
    id: 'gillray_cow_pock_1802',
    shortTitle: 'Gillray: The Cow-Pock',
    duration: '1:27',
    kind: 'cartoon',
    ks2Safe: false,
  },
  gillray_cow_pock_1802: {
    id: 'gillray_cow_pock_1802',
    shortTitle: 'Gillray: The Cow-Pock',
    duration: '1:27',
    kind: 'cartoon',
    ks2Safe: false,
  },
  was_l5_banner_monster_soup_thames_water: {
    id: 'heath_monster_soup_1828',
    shortTitle: 'Monster Soup (1828)',
    duration: '1:18',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l11_banner_monster_soup_thames: {
    id: 'heath_monster_soup_1828',
    shortTitle: 'Monster Soup (1828)',
    duration: '1:18',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l11_b3_rhodes_colossus_punch_1892: {
    id: 'sambourne_rhodes_colossus_1892',
    shortTitle: 'The Rhodes Colossus',
    duration: '1:19',
    kind: 'cartoon',
    ks2Safe: false,
  },
  sbe_l5_card_rhodes_colossus_1892: {
    id: 'sambourne_rhodes_colossus_1892',
    shortTitle: 'The Rhodes Colossus',
    duration: '1:19',
    kind: 'cartoon',
    ks2Safe: false,
  },
  rhodes_colossus: {
    id: 'sambourne_rhodes_colossus_1892',
    shortTitle: 'The Rhodes Colossus',
    duration: '1:19',
    kind: 'cartoon',
    ks2Safe: false,
  },
  papen_hitler_cartoon: {
    id: 'partridge_temporary_triangle_1933',
    shortTitle: 'The Temporary Triangle',
    duration: '1:19',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l07_src_b_papen_hitler_punch_cartoon_1933: {
    id: 'partridge_temporary_triangle_1933',
    shortTitle: 'The Temporary Triangle',
    duration: '1:19',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l05_src_b_gap_in_the_bridge_1919: {
    id: 'raven_hill_gap_in_the_bridge_1919',
    shortTitle: 'The Gap in the Bridge',
    duration: '1:05',
    kind: 'cartoon',
    ks2Safe: false,
  },
  persia_cyrus_cylinder_closeup: {
    id: 'cyrus_cylinder_539bce',
    shortTitle: 'The Cyrus Cylinder',
    duration: '1:18',
    kind: 'artefact',
    ks2Safe: false,
  },
  l04_b1_york_coppergate_helmet: {
    id: 'coppergate_helmet_c775',
    shortTitle: 'Coppergate Helmet',
    duration: '1:22',
    kind: 'artefact',
    ks2Safe: true,
  },
  holbein_ambassadors: {
    id: 'holbein_ambassadors',
    shortTitle: 'The Ambassadors',
    duration: '2:02',
    kind: 'painting',
    ks2Safe: true,
  },
  wright_air_pump: {
    id: 'wright_air_pump',
    shortTitle: 'The Air Pump',
    duration: '1:35',
    kind: 'painting',
    ks2Safe: true,
  },
  sargent_gassed: {
    id: 'sargent_gassed',
    shortTitle: 'Gassed',
    duration: '1:51',
    kind: 'painting',
    ks2Safe: false,
  },
  hogarth_gin_lane: {
    id: 'hogarth_gin_lane',
    shortTitle: 'Gin Lane',
    duration: '1:36',
    kind: 'painting',
    ks2Safe: false,
  },
  bayeux_tapestry: {
    id: 'bayeux_tapestry_1066',
    shortTitle: 'The Bayeux Tapestry',
    duration: '1:23',
    kind: 'artefact',
    ks2Safe: true,
  },
  magna_carta: {
    id: 'magna_carta_1215',
    shortTitle: 'Magna Carta 1215',
    duration: '1:55',
    kind: 'artefact',
    ks2Safe: true,
  },
  west_grant_of_diwani: {
    id: 'west_grant_of_diwani',
    shortTitle: 'Grant of the Diwani',
    duration: '1:54',
    kind: 'painting',
    ks2Safe: true,
  },
  brookes_slave_ship: {
    id: 'brookes_slave_ship_broadside',
    shortTitle: 'Slave Ship Brookes',
    duration: '2:00',
    kind: 'artefact',
    ks2Safe: false,
  },
  revere_boston_massacre: {
    id: 'revere_boston_massacre',
    shortTitle: 'The Boston Massacre',
    duration: '1:53',
    kind: 'painting',
    ks2Safe: false,
  },
  trumbull_declaration: {
    id: 'trumbull_declaration_independence',
    shortTitle: 'Declaration of 1776',
    duration: '1:52',
    kind: 'painting',
    ks2Safe: true,
  },
  orpen_signing: {
    id: 'orpen_signing_treaty_versailles_1919',
    shortTitle: 'Treaty of Versailles',
    duration: '1:56',
    kind: 'painting',
    ks2Safe: true,
  },
  werner_proclamation: {
    id: 'werner_proclamation_german_empire_1871',
    shortTitle: 'Proclamation of 1871',
    duration: '1:51',
    kind: 'painting',
    ks2Safe: true,
  },
  leete_kitchener: {
    id: 'leete_kitchener_wants_you_1914',
    shortTitle: 'Kitchener Wants You',
    duration: '1:44',
    kind: 'painting',
    ks2Safe: true,
  },
};

export function getMasterpiecesForLesson(unitId, lessonId) {
  if (!unitId || !lessonId) return [];
  const raw = LESSON_MASTERPIECE_MAP[unitId]?.[lessonId];
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  return list.filter((item) => item && !PENDING_STUDIO_AUDIO_IDS.has(item.id)).slice(0, 2);
}

export function getMasterpieceForLesson(unitId, lessonId) {
  return getMasterpiecesForLesson(unitId, lessonId)[0] || null;
}

export function getLessonsForMasterpiece(masterpieceId) {
  if (!masterpieceId || PENDING_STUDIO_AUDIO_IDS.has(masterpieceId)) return [];
  const targetIds =
    masterpieceId === 'compare_armada_1588_vs_1796'
      ? new Set(['loutherbourg_gravelines_1588', 'gower_armada_portrait_1588'])
      : new Set([masterpieceId]);

  const results = [];
  const seen = new Set();
  for (const [unitId, lessonsObj] of Object.entries(LESSON_MASTERPIECE_MAP)) {
    for (const [lessonId, entryOrList] of Object.entries(lessonsObj || {})) {
      const list = Array.isArray(entryOrList) ? entryOrList : [entryOrList];
      for (const item of list) {
        if (!item || !targetIds.has(item.id)) continue;
        const key = `${unitId}::${lessonId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        results.push({
          unitId,
          lessonId,
          unitLabel: UNIT_SHORT_LABELS[unitId] || unitId,
          shortTitle: item.shortTitle || '',
        });
      }
    }
  }
  return results;
}

export function findMasterpieceByImagePath(imgPath = '') {
  const raw = String(imgPath || '').trim();
  if (!raw) return null;
  const stem = raw
    .split('?')[0]
    .split('#')[0]
    .split('/')
    .pop()
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, '');
  if (!stem) return null;
  if (MASTERPIECE_IMAGE_INDEX[stem]) {
    const hit = MASTERPIECE_IMAGE_INDEX[stem];
    return PENDING_STUDIO_AUDIO_IDS.has(hit.id) ? null : hit;
  }
  for (const [key, val] of Object.entries(MASTERPIECE_IMAGE_INDEX)) {
    if (key.length > 7 && stem.includes(key)) {
      return PENDING_STUDIO_AUDIO_IDS.has(val.id) ? null : val;
    }
  }
  return null;
}
