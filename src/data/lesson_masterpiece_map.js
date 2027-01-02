/**
 * Canonical 1-to-1 / multi-unit mapping from curriculum lessons to voiced
 * Masterpiece Gallery Two-Voice Stories (`MASTERPIECES_DATA`).
 * Used by lesson_renderer.js to surface compact gold Hero Pills on matched lessons,
 * Auto-upgraded voiced Layer 3 sources, and Cinema Stage "Study in Unit" links.
 */

import { resolveOriginalAssetPath } from '../engine/assets.js';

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
  warfare_british_society: 'Edexcel Warfare & British Society',
  richard_and_john: 'Edexcel Richard I & King John',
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
  british_america: 'Edexcel British America',
  ocr_persian_empire: 'OCR Persian Empire',
  cme_new: 'Edexcel Conflict in Middle East',
  gcse_cold_war: 'Edexcel Cold War',
  aqa_cold_war: 'AQA Cold War',
  cold_war: 'KS3 Cold War',
  aqa_conflict_ww1: 'AQA WWI',
  aqa_power_people: 'AQA Power & People',
  post_war_britain: 'KS3 Post-War Britain',
  age_of_revolutions: 'KS3 Revolutions & Suffrage',
  ks2_ancient_egypt: 'KS2 Ancient Egypt',
  ks2_romans: 'KS2 Romans in Britain',
  medieval_world_connected: 'KS3 Medieval World',
  interwar_ww2: 'KS3 Interwar & WWII',
  us_civil_rights: 'KS3 US Civil Rights',
  usa: 'Edexcel USA Civil Rights',
  aqa_conflict_asia: 'AQA Conflict in Asia',
  ks2_ancient_greece: 'KS2 Ancient Greece',
  ks2_early_islamic_baghdad: 'KS2 Early Islamic Baghdad',
  ks2_kingdom_of_benin: 'KS2 Kingdom of Benin',
  ks1_pioneers_flight_exploration: 'KS1 Pioneers of Flight',
  ks1_nurses_who_changed_history: 'KS1 Nurses Who Changed History',
  ks1_great_fire_of_london: 'KS1 Great Fire of London',
  ks2_stone_to_iron_age: 'KS2 Stone to Iron Age',
  ks2_maya_civilisation: 'KS2 Maya Civilisation',
  ks2_victorian_britain: 'KS2 Victorian Britain',
  ks2_ww2: 'KS2 World War II',
  ocr_alexander: 'OCR Alexander the Great',
  ocr_cleopatra: 'OCR Cleopatra',
  ocr_foundations_of_rome: 'OCR Foundations of Rome',
  stuarts_civil_war: 'KS3 Stuarts & Civil War',
  early_modern_empires: 'KS3 Early Modern Empires',
  australia: 'KS3 History of Australia',
  american_west: 'Edexcel American West',
  aqa_america_opportunity: 'AQA America 1920–73',
  cie_usa: 'CIE 0470 USA',
  igcse_edexcel_usa: 'Edexcel 4HI1 USA',
  russia_soviet_union: 'Edexcel Russia & Soviet Union',
  russia_china_revolutions: 'KS3 Russia & China Revolutions',
  cie_russia: 'CIE 0470 Russia',
  aqa_norman_england: 'AQA Norman England',
  igcse_edexcel_medicine: 'Edexcel 4HI1 Medicine',
  igcse_edexcel_cold_war: 'Edexcel 4HI1 Cold War',
  spain_new_world: 'Edexcel Spain & New World',
  maos_china: 'Edexcel Mao’s China',
  pre_1066_britain: 'KS3 Before 1066',
  medieval_lives_and_wars: 'KS3 Medieval Lives & Wars',
  ks2_crime_and_punishment: 'KS2 Crime & Punishment',
  ks1_castles_and_monarchs: 'KS1 Castles & Monarchs',
  ks1_toys_homes_seaside: 'KS1 Toys, Homes & Seaside',
  cie_20c_core: 'CIE 0470 20th Century',
  cie_germany: 'CIE 0470 Germany',
  cie_ww1: 'CIE 0470 WWI',
  igcse_edexcel_germany: 'Edexcel 4HI1 Germany',
  igcse_edexcel_ussr: 'Edexcel 4HI1 USSR',
  igcse_edexcel_ww1: 'Edexcel 4HI1 WWI',
  ks3_migration_britain: 'KS3 Migration to Britain',
  the_shoah: 'KS3 The Shoah',
  ks1_local_history_doorstep: 'KS1 Local History',
  ks2_local_history_detective: 'KS2 Local History',
  ks3_local_history_detective: 'KS3 Local History',
};

export const LESSON_MASTERPIECE_MAP = {
  henry_viii_ministers: {
    lesson_6: {
      id: 'family_of_henry_viii_c1545',
      shortTitle: 'Family of Henry VIII',
      duration: '1:56',
    },
    lesson_9: {
      id: 'holbein_ambassadors',
      shortTitle: 'The Ambassadors',
      duration: '1:58',
    },
    lesson_10: {
      id: 'cranach_martin_luther_1529',
      shortTitle: 'Martin Luther (1529)',
      duration: '1:41',
    },
  },
  monarchy_religion_power: {
    lesson_1: {
      id: 'holbein_ambassadors',
      shortTitle: 'The Ambassadors',
      duration: '1:58',
    },
    lesson_3: [
      {
        id: 'gower_armada_portrait_1588',
        shortTitle: 'The Armada Portrait',
        duration: '1:37',
      },
      {
        id: 'loutherbourg_gravelines_1588',
        shortTitle: 'Battle of Gravelines',
        duration: '1:44',
      },
    ],
    lesson_4: {
      id: 'execution_charles_i_1649',
      shortTitle: 'Execution of Charles I',
      duration: '1:57',
    },
    lesson_5: {
      id: 'ward_declaration_of_rights_1689',
      shortTitle: 'Declaration of Rights',
      duration: '1:51',
    },
  },
  eee: {
    lesson_2_4: [
      {
        id: 'gower_armada_portrait_1588',
        shortTitle: 'The Armada Portrait',
        duration: '1:37',
      },
      {
        id: 'loutherbourg_gravelines_1588',
        shortTitle: 'Battle of Gravelines',
        duration: '1:44',
      },
    ],
  },
  aqa_elizabethan_england: {
    lesson_3: {
      id: 'peake_elizabeth_procession_1601',
      shortTitle: 'Elizabeth’s Procession',
      duration: '1:41',
    },
    lesson_4: {
      id: 'peake_elizabeth_procession_1601',
      shortTitle: 'Elizabeth’s Procession',
      duration: '1:41',
    },
    lesson_12: [
      {
        id: 'gower_armada_portrait_1588',
        shortTitle: 'The Armada Portrait',
        duration: '1:37',
      },
      {
        id: 'loutherbourg_gravelines_1588',
        shortTitle: 'Battle of Gravelines',
        duration: '1:44',
      },
    ],
    lesson_13: {
      id: 'loutherbourg_gravelines_1588',
      shortTitle: 'Battle of Gravelines',
      duration: '1:44',
    },
  },
  edexcel_medicine: {
    lesson_2_1: {
      id: 'wright_air_pump',
      shortTitle: 'The Air Pump',
      duration: '1:34',
    },
    lesson_3_2: {
      id: 'gillray_cow_pock_1802',
      kind: 'cartoon',
      shortTitle: 'Gillray: The Cow-Pock',
      duration: '1:22',
    },
    lesson_3_5: [
      {
        id: 'heath_monster_soup_1828',
        kind: 'cartoon',
        shortTitle: 'Monster Soup (1828)',
        duration: '1:19',
      },
      {
        id: 'leech_father_thames_1858',
        kind: 'cartoon',
        shortTitle: 'Father Thames (1858)',
        duration: '1:31',
      },
    ],
    lesson_3_3: {
      id: 'nightingale_scutari_1856',
      shortTitle: 'Nightingale at Scutari',
      duration: '1:58',
    },
    lesson_5_3: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:44',
    },
  },
  aqa_health_people: {
    lesson_7: {
      id: 'wright_air_pump',
      shortTitle: 'The Air Pump',
      duration: '1:34',
    },
    lesson_8: {
      id: 'gillray_cow_pock_1802',
      kind: 'cartoon',
      shortTitle: 'Gillray: The Cow-Pock',
      duration: '1:22',
    },
    lesson_11: {
      id: 'heath_monster_soup_1828',
      kind: 'cartoon',
      shortTitle: 'Monster Soup (1828)',
      duration: '1:19',
    },
    lesson_12: {
      id: 'leech_father_thames_1858',
      kind: 'cartoon',
      shortTitle: 'Father Thames (1858)',
      duration: '1:31',
    },
  },
  water_and_sanitation: {
    lesson_4: {
      id: 'leech_father_thames_1858',
      kind: 'cartoon',
      shortTitle: 'Father Thames (1858)',
      duration: '1:31',
    },
    lesson_5: {
      id: 'heath_monster_soup_1828',
      kind: 'cartoon',
      shortTitle: 'Monster Soup (1828)',
      duration: '1:19',
    },
  },
  industrialisation_and_empire: {
    lesson_1: [
      {
        id: 'wright_air_pump',
        shortTitle: 'The Air Pump',
        duration: '1:34',
      },
      {
        id: 'turner_rain_steam_speed_1844',
        shortTitle: 'Rain, Steam and Speed',
        duration: '1:33',
      },
    ],
    lesson_3: [
      {
        id: 'hogarth_gin_lane',
        shortTitle: 'Gin Lane',
        duration: '1:45',
      },
      {
        id: 'leech_father_thames_1858',
        kind: 'cartoon',
        shortTitle: 'Father Thames (1858)',
        duration: '1:31',
      },
      {
        id: 'madox_brown_work_1865',
        shortTitle: 'Work (1865)',
        duration: '1:37',
      },
    ],
  },
  crime_punishment: {
    lesson_2_1: {
      id: 'cranach_martin_luther_1529',
      shortTitle: 'Martin Luther (1529)',
      duration: '1:41',
    },
    lesson_3_1: {
      id: 'hogarth_gin_lane',
      shortTitle: 'Gin Lane',
      duration: '1:45',
    },
  },
  migrants_britain: {
    lesson_2: [
      {
        id: 'van_eyck_arnolfini',
        shortTitle: 'The Arnolfini Portrait',
        duration: '2:07',
      },
      {
        id: 'holbein_steelyard_merchant_1532',
        shortTitle: 'Steelyard Merchant (1532)',
        duration: '1:21',
      },
    ],
    lesson_4: {
      id: 'coppergate_helmet_c775',
      kind: 'artefact',
      shortTitle: 'Coppergate Helmet',
      duration: '1:21',
    },
  },
  anglo_saxon_norman: {
    lesson_1: {
      id: 'coppergate_helmet_c775',
      kind: 'artefact',
      shortTitle: 'Coppergate Helmet',
      duration: '1:21',
    },
    lesson_4: {
      id: 'bayeux_tapestry_1066',
      shortTitle: 'The Bayeux Tapestry',
      duration: '1:30',
    },
  },
  medieval_england: {
    lesson_1: {
      id: 'bayeux_tapestry_1066',
      shortTitle: 'The Bayeux Tapestry',
      duration: '1:30',
    },
    lesson_4: {
      id: 'magna_carta_1215',
      shortTitle: 'Magna Carta 1215',
      duration: '1:59',
    },
  },
  ks2_anglo_saxons_vikings: {
    lesson_5: [
      {
        id: 'coppergate_helmet_c775',
        kind: 'artefact',
        shortTitle: 'Coppergate Helmet',
        duration: '1:21',
      },
      {
        id: 'ribe_viking_longhouse',
        shortTitle: 'Ribe Viking Longhouse',
        duration: '1:51',
      },
    ],
    lesson_6: {
      id: 'bayeux_tapestry_1066',
      shortTitle: 'The Bayeux Tapestry',
      duration: '1:30',
    },
  },
  great_war_part2: {
    lesson_1_enlistment: {
      id: 'leete_kitchener_wants_you_1914',
      shortTitle: 'Kitchener Wants You',
      duration: '1:54',
    },
    lesson_2_trenches_haig: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:44',
    },
    lesson_5_versailles: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:49',
    },
  },
  great_war: {
    lesson_1: {
      id: 'werner_proclamation_german_empire_1871',
      shortTitle: 'Proclamation of 1871',
      duration: '1:53',
    },
    lesson_4: {
      id: 'raven_hill_boiling_point_1912',
      kind: 'cartoon',
      shortTitle: 'The Boiling Point',
      duration: '1:20',
    },
    lesson_6: {
      id: 'harding_threatening_situation_1914',
      kind: 'cartoon',
      shortTitle: 'A Threatening Situation',
      duration: '1:15',
    },
  },
  aqa_conflict_ww1: {
    lesson_3: {
      id: 'raven_hill_boiling_point_1912',
      kind: 'cartoon',
      shortTitle: 'The Boiling Point',
      duration: '1:20',
    },
    lesson_4: {
      id: 'harding_threatening_situation_1914',
      kind: 'cartoon',
      shortTitle: 'A Threatening Situation',
      duration: '1:15',
    },
  },
  aqa_power_people: {
    lesson_10: {
      id: 'kilburn_kennington_chartists_1848',
      kind: 'artefact',
      shortTitle: 'Kennington Common (1848)',
      duration: '1:48',
    },
    lesson_11: [
      {
        id: 'gillray_anti_saccharrites_1792',
        kind: 'cartoon',
        shortTitle: 'Anti-Saccharrites (1792)',
        duration: '1:18',
      },
      {
        id: 'haydon_antislavery_1840',
        kind: 'painting',
        shortTitle: 'Anti-Slavery Convention (1840)',
        duration: '1:57',
      },
    ],
    lesson_13: {
      id: 'wallis_mills_suffragette_jiujitsu_1910',
      kind: 'cartoon',
      shortTitle: 'Suffragette Jiu-Jitsu',
      duration: '1:20',
    },
  },
  post_war_britain: {
    lesson_1: {
      id: 'wallis_mills_suffragette_jiujitsu_1910',
      kind: 'cartoon',
      shortTitle: 'Suffragette Jiu-Jitsu',
      duration: '1:20',
    },
  },
  aqa_germany: {
    lesson_1: {
      id: 'werner_proclamation_german_empire_1871',
      shortTitle: 'Proclamation of 1871',
      duration: '1:53',
    },
    lesson_7: {
      id: 'partridge_temporary_triangle_1933',
      kind: 'cartoon',
      shortTitle: 'The Temporary Triangle',
      duration: '1:10',
    },
  },
  weimar_nazi_germany: {
    lesson_1_1: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:49',
    },
    lesson_2_4: {
      id: 'partridge_temporary_triangle_1933',
      kind: 'cartoon',
      shortTitle: 'The Temporary Triangle',
      duration: '1:10',
    },
  },
  aqa_conflict_interwar: {
    lesson_2: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:49',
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
      duration: '1:16',
    },
  },
  aqa_migration_empires: {
    lesson_8: {
      id: 'hogarth_noon_1738',
      kind: 'cartoon',
      shortTitle: 'Hogarth’s Noon (1738)',
      duration: '1:08',
    },
    lesson_11: {
      id: 'sambourne_rhodes_colossus_1892',
      kind: 'cartoon',
      shortTitle: 'The Rhodes Colossus',
      duration: '1:16',
    },
  },
  spain_new_world: {
    lesson_1: {
      id: 'granada_surrender_1492',
      shortTitle: 'Surrender of Granada (1492)',
      duration: '1:14',
    },
  },
  maos_china: {
    lesson_12: {
      id: 'nixon_mao_1972',
      shortTitle: 'Nixon Meets Mao (1972)',
      duration: '1:10',
    },
  },
  pre_1066_britain: {
    l4_vikings_cnut_dark_ages_myth: {
      id: 'cnut_emma_liber_vitae_1031',
      shortTitle: 'Cnut & Emma (1031)',
      duration: '1:06',
    },
  },
  medieval_lives_and_wars: {
    l1_parish_faith_calendars: {
      id: 'luttrell_feast_1335',
      shortTitle: 'The Luttrell Feast (c.1335)',
      duration: '1:03',
    },
  },
  ks2_crime_and_punishment: {
    lesson_3: {
      id: 'kings_bench_court_1460',
      shortTitle: 'Court of King’s Bench (c.1460)',
      duration: '1:05',
    },
  },
  ks1_castles_and_monarchs: {
    cm_l03: {
      id: 'visored_bascinet_1425',
      kind: 'artefact',
      shortTitle: 'Knight’s Visored Helmet',
      duration: '0:46',
    },
  },
  ks1_toys_homes_seaside: {
    th_l02: {
      id: 'wooden_rocking_horse_1937',
      kind: 'artefact',
      shortTitle: 'Wooden Rocking Horse',
      duration: '0:55',
    },
  },
  ks3_migration_britain: {
    l2_normans_jewish_flemish: {
      id: 'holbein_steelyard_merchant_1532',
      shortTitle: 'Steelyard Merchant (1532)',
      duration: '1:21',
    },
  },
  the_shoah: {
    lesson_1: {
      id: 'kracowski_family_portrait_1935',
      shortTitle: 'Kracowski Family (1935)',
      duration: '1:34',
    },
  },
  ks1_local_history_doorstep: {
    lh_l03: {
      id: 'victorian_board_school_class',
      shortTitle: 'Victorian Class Photo',
      duration: '1:10',
    },
  },
  ks2_local_history_detective: {
    lesson_1: {
      id: 'ordnance_survey_victorian_map',
      kind: 'artefact',
      shortTitle: 'Victorian OS Town Plan',
      duration: '1:09',
    },
  },
  ks3_local_history_detective: {
    l2_dundee_adopt_a_house: {
      id: 'victorian_census_schedule',
      kind: 'artefact',
      shortTitle: 'Victorian Census Sheet',
      duration: '1:27',
    },
  },
  cie_20c_core: {
    lesson_1: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:49',
    },
    lesson_3: {
      id: 'raven_hill_gap_in_the_bridge_1919',
      kind: 'cartoon',
      shortTitle: 'The Gap in the Bridge',
      duration: '1:05',
    },
    lesson_8: {
      id: 'parallel_cw_1948_berlin_blockade',
      kind: 'parallel_witness',
      shortTitle: '1948–49: Airlift & Currency',
      duration: '2:04',
    },
    lesson_11: {
      id: 'parallel_cw_1961_berlin_wall',
      kind: 'parallel_witness',
      shortTitle: '1961: Sealing the Gate',
      duration: '2:00',
    },
  },
  cie_germany: {
    lesson_2: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:49',
    },
    lesson_5: {
      id: 'partridge_temporary_triangle_1933',
      kind: 'cartoon',
      shortTitle: 'The Temporary Triangle',
      duration: '1:10',
    },
  },
  cie_ww1: {
    lesson_2: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:44',
    },
    lesson_9: {
      id: 'leete_kitchener_wants_you_1914',
      shortTitle: 'Kitchener Wants You',
      duration: '1:54',
    },
  },
  igcse_edexcel_germany: {
    lesson_2: {
      id: 'orpen_signing_treaty_versailles_1919',
      shortTitle: 'Treaty of Versailles',
      duration: '1:49',
    },
    lesson_5: {
      id: 'partridge_temporary_triangle_1933',
      kind: 'cartoon',
      shortTitle: 'The Temporary Triangle',
      duration: '1:10',
    },
  },
  igcse_edexcel_ussr: {
    lesson_1: {
      id: 'petrograd_womens_day_1917',
      shortTitle: 'Petrograd, Feb 1917',
      duration: '1:24',
    },
  },
  igcse_edexcel_ww1: {
    lesson_4: {
      id: 'harding_threatening_situation_1914',
      kind: 'cartoon',
      shortTitle: 'A Threatening Situation',
      duration: '1:15',
    },
    lesson_6: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:44',
    },
  },
  ocr_persian_empire: {
    lesson_1_2: {
      id: 'cyrus_cylinder_539bce',
      kind: 'artefact',
      shortTitle: 'The Cyrus Cylinder',
      duration: '1:10',
    },
  },
  british_america: {
    lesson_3: {
      id: 'brookes_slave_ship_broadside',
      shortTitle: 'Slave Ship Brookes',
      duration: '2:08',
    },
    lesson_12: {
      id: 'revere_boston_massacre',
      shortTitle: 'The Boston Massacre',
      duration: '2:03',
    },
    lesson_14: {
      id: 'trumbull_declaration_independence',
      shortTitle: 'Declaration of 1776',
      duration: '2:00',
    },
  },
  richard_and_john: {
    lesson_11: {
      id: 'magna_carta_1215',
      shortTitle: 'Magna Carta 1215',
      duration: '1:59',
    },
  },
  warfare_british_society: {
    lesson_11: [
      {
        id: 'butler_scotland_for_ever_1881',
        shortTitle: 'Scotland For Ever!',
        duration: '1:28',
      },
      {
        id: 'turner_trafalgar_1822',
        shortTitle: 'Turner: Trafalgar (1805)',
        duration: '1:26',
      },
    ],
    lesson_14: {
      id: 'leete_kitchener_wants_you_1914',
      shortTitle: 'Kitchener Wants You',
      duration: '1:54',
    },
    lesson_15: {
      id: 'sargent_gassed',
      shortTitle: 'Gassed',
      duration: '1:44',
    },
    lesson_17: {
      id: 'waaf_operations_room_duxford_1940',
      kind: 'artefact',
      shortTitle: 'WAAF Duxford Ops Room',
      duration: '1:40',
    },
  },
  first_british_empire: {
    lesson_1: {
      id: 'west_grant_of_diwani',
      shortTitle: 'Grant of the Diwani',
      duration: '2:00',
    },
    lesson_2: {
      id: 'brookes_slave_ship_broadside',
      shortTitle: 'Slave Ship Brookes',
      duration: '2:08',
    },
    lesson_4: {
      id: 'revere_boston_massacre',
      shortTitle: 'The Boston Massacre',
      duration: '2:03',
    },
    lesson_5: {
      id: 'trumbull_declaration_independence',
      shortTitle: 'Declaration of 1776',
      duration: '2:00',
    },
    lesson_6: {
      id: 'gillray_anti_saccharrites_1792',
      kind: 'cartoon',
      shortTitle: 'Anti-Saccharrites (1792)',
      duration: '1:18',
    },
  },
  cme_new: {
    lesson_2: {
      id: 'parallel_cme_1948_haifa_galilee',
      kind: 'parallel_witness',
      shortTitle: '1948: Haifa & Galilee',
      duration: '2:06',
    },
    lesson_3: {
      id: 'parallel_cme_1950_two_tent_cities',
      kind: 'parallel_witness',
      shortTitle: '1948–50: Two Tent Cities',
      duration: '1:56',
    },
    lesson_5: {
      id: 'parallel_cme_1967_wall_and_bridge',
      kind: 'parallel_witness',
      shortTitle: '1967: Wall & Broken Bridge',
      duration: '2:05',
    },
    lesson_10: {
      id: 'parallel_cme_1982_border_children',
      kind: 'parallel_witness',
      shortTitle: '1981–82: Rubble & Shelter',
      duration: '1:57',
    },
    lesson_12: {
      id: 'parallel_cme_1994_oslo_prayer_candles',
      kind: 'parallel_witness',
      shortTitle: '1994–95: Prayer & Candles',
      duration: '2:08',
    },
  },
  gcse_cold_war: {
    lesson_2: {
      id: 'berryman_greek_aid_1947',
      kind: 'cartoon',
      shortTitle: 'Berryman: Greek Aid',
      duration: '1:25',
    },
    lesson_3: {
      id: 'parallel_cw_1948_berlin_blockade',
      kind: 'parallel_witness',
      shortTitle: '1948–49: Airlift & Currency',
      duration: '2:04',
    },
    lesson_4: {
      id: 'parallel_cw_1956_hungarian_uprising',
      kind: 'parallel_witness',
      shortTitle: '1956: Budapest & Armour',
      duration: '2:10',
    },
    lesson_5: {
      id: 'parallel_cw_1961_berlin_wall',
      kind: 'parallel_witness',
      shortTitle: '1961: Sealing the Gate',
      duration: '2:00',
    },
    lesson_6: {
      id: 'parallel_cw_1962_cuban_missile_crisis',
      kind: 'parallel_witness',
      shortTitle: '1962: Protest & Quarantine',
      duration: '2:06',
    },
    lesson_12: [
      {
        id: 'parallel_cw_1989_fall_of_wall',
        kind: 'parallel_witness',
        shortTitle: '1989: Open Crossings',
        duration: '2:05',
      },
      {
        id: 'berlin_wall_crane_1989',
        shortTitle: 'Lifting the Berlin Wall',
        duration: '2:05',
      },
    ],
  },
  aqa_cold_war: {
    lesson_3: {
      id: 'berryman_greek_aid_1947',
      kind: 'cartoon',
      shortTitle: 'Berryman: Greek Aid',
      duration: '1:25',
    },
  },
  cold_war: {
    lesson_3: {
      id: 'berryman_greek_aid_1947',
      kind: 'cartoon',
      shortTitle: 'Berryman: Greek Aid',
      duration: '1:25',
    },
    lesson_6: {
      id: 'berlin_wall_crane_1989',
      shortTitle: 'Lifting the Berlin Wall',
      duration: '2:05',
    },
  },
  age_of_revolutions: {
    l2_liberty_equality_or_terror: {
      id: 'david_death_of_marat',
      shortTitle: 'The Death of Marat',
      duration: '2:05',
    },
    l3_napoleon_bonaparte: [
      {
        id: 'goya_third_of_may',
        shortTitle: 'The Third of May 1808',
        duration: '2:06',
      },
      {
        id: 'david_napoleon_alps_1801',
        shortTitle: 'Napoleon Crossing the Alps',
        duration: '1:48',
      },
      {
        id: 'turner_trafalgar_1822',
        shortTitle: 'Turner: Trafalgar (1805)',
        duration: '1:26',
      },
    ],
    l4_revolution_abroad_reform_home: [
      {
        id: 'delacroix_liberty_leading_people',
        shortTitle: 'Liberty Leading the People',
        duration: '2:03',
      },
      {
        id: 'kilburn_kennington_chartists_1848',
        shortTitle: 'Kennington Common (1848)',
        duration: '1:48',
      },
    ],
    l6_militancy_martyrdom_backlash: {
      id: 'wallis_mills_suffragette_jiujitsu_1910',
      kind: 'cartoon',
      shortTitle: 'Suffragette Jiu-Jitsu',
      duration: '1:20',
    },
  },
  ks2_ancient_greece: {
    lesson_2: {
      id: 'cape_sounion_poseidon',
      kind: 'artefact',
      shortTitle: 'Temple of Poseidon',
      duration: '1:45',
    },
    lesson_6: {
      id: 'alexander_mosaic_pompeii',
      kind: 'artefact',
      shortTitle: 'The Alexander Mosaic',
      duration: '1:30',
    },
  },
  ks2_early_islamic_baghdad: {
    lesson_5: {
      id: 'isfahan_shah_mosque_1840',
      shortTitle: 'Shah Mosque, Isfahan',
      duration: '1:58',
    },
  },
  ks2_kingdom_of_benin: {
    lesson_3: {
      id: 'benin_brass_plaque',
      kind: 'artefact',
      shortTitle: 'Benin Brass Plaque',
      duration: '1:57',
    },
  },
  ks2_ancient_egypt: {
    lesson_3: {
      id: 'rosetta_stone_196bce',
      kind: 'artefact',
      shortTitle: 'The Rosetta Stone',
      duration: '1:19',
    },
    lesson_4: {
      id: 'philae_temple_isis',
      shortTitle: 'Temple of Isis, Philae',
      duration: '1:50',
    },
    lesson_6: {
      id: 'cleopatra_berlin_bust',
      kind: 'artefact',
      shortTitle: 'Bust of Cleopatra VII',
      duration: '1:27',
    },
  },
  ks2_romans: {
    lesson_4: {
      id: 'vindolanda_tablet_291',
      kind: 'artefact',
      shortTitle: 'Vindolanda Tablet 291',
      duration: '1:21',
    },
  },
  ks2_stone_to_iron_age: {
    lesson_3: {
      id: 'stonehenge_aerial_1928',
      shortTitle: 'Stonehenge from the Sky',
      duration: '1:17',
    },
  },
  ks2_maya_civilisation: {
    lesson_2: {
      id: 'palenque_temple_inscriptions',
      shortTitle: 'Palenque Temple',
      duration: '1:28',
    },
  },
  ks2_victorian_britain: {
    lesson_5: {
      id: 'crystal_palace_hyde_park_1851',
      shortTitle: 'Crystal Palace (1851)',
      duration: '1:21',
    },
  },
  ks1_great_fire_of_london: {
    gf_l02: {
      id: 'great_fire_london_1666',
      shortTitle: 'The Great Fire (1666)',
      duration: '1:20',
    },
  },
  ks1_nurses_who_changed_history: {
    nh_l03: {
      id: 'nightingale_scutari_1856',
      shortTitle: 'Nightingale at Scutari',
      duration: '1:58',
    },
  },
  ks1_pioneers_flight_exploration: {
    pf_l03: {
      id: 'kitty_hawk_flight_1903',
      shortTitle: 'First Flight, Kitty Hawk',
      duration: '1:50',
    },
  },
  stuarts_civil_war: {
    l6_restoration_plague_fire_1689: {
      id: 'great_fire_london_1666',
      shortTitle: 'The Great Fire (1666)',
      duration: '1:20',
    },
  },
  early_modern_empires: {
    l2_mughal_india_akbar_nur_jahan: {
      id: 'akbarnama_fatehpur_sikri_1590',
      shortTitle: 'Akbar at Fatehpur Sikri',
      duration: '1:31',
    },
  },
  australia: {
    lesson_1: {
      id: 'tupaia_pacific_chart_1769',
      kind: 'artefact',
      shortTitle: 'Tupaia’s Pacific Chart',
      duration: '1:32',
    },
  },
  ocr_alexander: {
    lesson_2_2: {
      id: 'alexander_mosaic_pompeii',
      kind: 'artefact',
      shortTitle: 'The Alexander Mosaic',
      duration: '1:30',
    },
  },
  ocr_cleopatra: {
    lesson_2_1: {
      id: 'cleopatra_berlin_bust',
      kind: 'artefact',
      shortTitle: 'Bust of Cleopatra VII',
      duration: '1:27',
    },
  },
  ocr_foundations_of_rome: {
    lesson_1_1: {
      id: 'rome_villanovan_hut_urn',
      kind: 'artefact',
      shortTitle: 'Villanovan Hut Urn',
      duration: '1:32',
    },
  },
  american_west: {
    lesson_5: {
      id: 'promontory_golden_spike_1869',
      shortTitle: 'Golden Spike (1869)',
      duration: '1:26',
    },
  },
  aqa_america_opportunity: {
    aqa_america_opportunity_l01: {
      id: 'ford_assembly_line_1913',
      shortTitle: 'Ford Assembly Line',
      duration: '1:23',
    },
  },
  cie_usa: {
    lesson_2: {
      id: 'ford_assembly_line_1913',
      shortTitle: 'Ford Assembly Line',
      duration: '1:23',
    },
  },
  igcse_edexcel_usa: {
    lesson_2: {
      id: 'ford_assembly_line_1913',
      shortTitle: 'Ford Assembly Line',
      duration: '1:23',
    },
  },
  russia_soviet_union: {
    lesson_1_2: {
      id: 'petrograd_womens_day_1917',
      shortTitle: 'Petrograd, Feb 1917',
      duration: '1:24',
    },
  },
  russia_china_revolutions: {
    l1_tsarist_collapse_1917: {
      id: 'petrograd_womens_day_1917',
      shortTitle: 'Petrograd, Feb 1917',
      duration: '1:24',
    },
  },
  cie_russia: {
    lesson_3: {
      id: 'petrograd_womens_day_1917',
      shortTitle: 'Petrograd, Feb 1917',
      duration: '1:24',
    },
  },
  aqa_norman_england: {
    lesson_2: {
      id: 'bayeux_tapestry_1066',
      shortTitle: 'The Bayeux Tapestry',
      duration: '1:30',
    },
  },
  igcse_edexcel_cold_war: {
    lesson_4: {
      id: 'berryman_greek_aid_1947',
      kind: 'cartoon',
      shortTitle: 'Berryman: Greek Aid',
      duration: '1:25',
    },
  },
  igcse_edexcel_medicine: {
    lesson_2: {
      id: 'nightingale_scutari_1856',
      shortTitle: 'Nightingale at Scutari',
      duration: '1:58',
    },
    lesson_7: {
      id: 'leech_father_thames_1858',
      kind: 'cartoon',
      shortTitle: 'Father Thames (1858)',
      duration: '1:31',
    },
  },
  medieval_world_connected: {
    l5_mansa_musa_mali_timbuktu: {
      id: 'catalan_atlas_mansa_musa_1375',
      shortTitle: 'Mansa Musa (Catalan Atlas)',
      duration: '1:50',
    },
  },
  interwar_ww2: {
    l3_1940_survival_and_blitz: {
      id: 'waaf_operations_room_duxford_1940',
      kind: 'artefact',
      shortTitle: 'WAAF Duxford Ops Room',
      duration: '1:40',
    },
  },
  ks2_ww2: {
    lesson_6: {
      id: 'waaf_operations_room_duxford_1940',
      kind: 'artefact',
      shortTitle: 'WAAF Duxford Ops Room',
      duration: '1:40',
    },
    lesson_9: {
      id: 'bletchley_colossus_1944',
      shortTitle: 'Bletchley Colossus',
      duration: '1:54',
    },
  },
  us_civil_rights: {
    l1_jim_crow_brown_till: {
      id: 'wolcott_belzoni_jim_crow_cinema_1939',
      kind: 'artefact',
      shortTitle: 'Belzoni Jim Crow Cinema',
      duration: '1:44',
    },
    l4_birmingham_march_washington: {
      id: 'march_on_washington_1963',
      shortTitle: 'March on Washington',
      duration: '2:10',
    },
  },
  usa: {
    lesson_1_1: {
      id: 'wolcott_belzoni_jim_crow_cinema_1939',
      kind: 'artefact',
      shortTitle: 'Belzoni Jim Crow Cinema',
      duration: '1:44',
    },
    lesson_2_2: {
      id: 'march_on_washington_1963',
      shortTitle: 'March on Washington',
      duration: '2:10',
    },
  },
  aqa_conflict_asia: {
    lesson_10: {
      id: 'pentagon_flower_power_1967',
      kind: 'artefact',
      shortTitle: 'Pentagon Flower Protest (1967)',
      duration: '1:53',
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
    duration: '1:44',
    kind: 'painting',
    ks2Safe: false,
  },
  elizabeth_i_armada_portrait_woburn_hires: {
    id: 'gower_armada_portrait_1588',
    shortTitle: 'The Armada Portrait',
    duration: '1:37',
    kind: 'painting',
    ks2Safe: true,
  },
  l08_b3_gillray_cow_pock_1802: {
    id: 'gillray_cow_pock_1802',
    shortTitle: 'Gillray: The Cow-Pock',
    duration: '1:22',
    kind: 'cartoon',
    ks2Safe: false,
  },
  cow_pock_gillray: {
    id: 'gillray_cow_pock_1802',
    shortTitle: 'Gillray: The Cow-Pock',
    duration: '1:22',
    kind: 'cartoon',
    ks2Safe: false,
  },
  gillray_cow_pock_1802: {
    id: 'gillray_cow_pock_1802',
    shortTitle: 'Gillray: The Cow-Pock',
    duration: '1:22',
    kind: 'cartoon',
    ks2Safe: false,
  },
  was_l5_banner_monster_soup_thames_water: {
    id: 'heath_monster_soup_1828',
    shortTitle: 'Monster Soup (1828)',
    duration: '1:19',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l11_banner_monster_soup_thames: {
    id: 'heath_monster_soup_1828',
    shortTitle: 'Monster Soup (1828)',
    duration: '1:19',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l11_b3_rhodes_colossus_punch_1892: {
    id: 'sambourne_rhodes_colossus_1892',
    shortTitle: 'The Rhodes Colossus',
    duration: '1:16',
    kind: 'cartoon',
    ks2Safe: false,
  },
  sbe_l5_card_rhodes_colossus_1892: {
    id: 'sambourne_rhodes_colossus_1892',
    shortTitle: 'The Rhodes Colossus',
    duration: '1:16',
    kind: 'cartoon',
    ks2Safe: false,
  },
  rhodes_colossus: {
    id: 'sambourne_rhodes_colossus_1892',
    shortTitle: 'The Rhodes Colossus',
    duration: '1:16',
    kind: 'cartoon',
    ks2Safe: false,
  },
  papen_hitler_cartoon: {
    id: 'partridge_temporary_triangle_1933',
    shortTitle: 'The Temporary Triangle',
    duration: '1:10',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l07_src_b_papen_hitler_punch_cartoon_1933: {
    id: 'partridge_temporary_triangle_1933',
    shortTitle: 'The Temporary Triangle',
    duration: '1:10',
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
    duration: '1:10',
    kind: 'artefact',
    ks2Safe: false,
  },
  l04_b1_york_coppergate_helmet: {
    id: 'coppergate_helmet_c775',
    shortTitle: 'Coppergate Helmet',
    duration: '1:21',
    kind: 'artefact',
    ks2Safe: true,
  },
  holbein_ambassadors: {
    id: 'holbein_ambassadors',
    shortTitle: 'The Ambassadors',
    duration: '1:58',
    kind: 'painting',
    ks2Safe: true,
  },
  wright_air_pump: {
    id: 'wright_air_pump',
    shortTitle: 'The Air Pump',
    duration: '1:34',
    kind: 'painting',
    ks2Safe: true,
  },
  sargent_gassed: {
    id: 'sargent_gassed',
    shortTitle: 'Gassed',
    duration: '1:44',
    kind: 'painting',
    ks2Safe: false,
  },
  hogarth_gin_lane: {
    id: 'hogarth_gin_lane',
    shortTitle: 'Gin Lane',
    duration: '1:45',
    kind: 'painting',
    ks2Safe: false,
  },
  bayeux_tapestry: {
    id: 'bayeux_tapestry_1066',
    shortTitle: 'The Bayeux Tapestry',
    duration: '1:30',
    kind: 'artefact',
    ks2Safe: true,
  },
  magna_carta: {
    id: 'magna_carta_1215',
    shortTitle: 'Magna Carta 1215',
    duration: '1:59',
    kind: 'artefact',
    ks2Safe: true,
  },
  west_grant_of_diwani: {
    id: 'west_grant_of_diwani',
    shortTitle: 'Grant of the Diwani',
    duration: '2:00',
    kind: 'painting',
    ks2Safe: true,
  },
  brookes_slave_ship: {
    id: 'brookes_slave_ship_broadside',
    shortTitle: 'Slave Ship Brookes',
    duration: '2:08',
    kind: 'artefact',
    ks2Safe: false,
  },
  revere_boston_massacre: {
    id: 'revere_boston_massacre',
    shortTitle: 'The Boston Massacre',
    duration: '2:03',
    kind: 'painting',
    ks2Safe: false,
  },
  trumbull_declaration: {
    id: 'trumbull_declaration_independence',
    shortTitle: 'Declaration of 1776',
    duration: '2:00',
    kind: 'painting',
    ks2Safe: true,
  },
  orpen_signing: {
    id: 'orpen_signing_treaty_versailles_1919',
    shortTitle: 'Treaty of Versailles',
    duration: '1:49',
    kind: 'painting',
    ks2Safe: true,
  },
  werner_proclamation: {
    id: 'werner_proclamation_german_empire_1871',
    shortTitle: 'Proclamation of 1871',
    duration: '1:53',
    kind: 'painting',
    ks2Safe: true,
  },
  leete_kitchener: {
    id: 'leete_kitchener_wants_you_1914',
    shortTitle: 'Kitchener Wants You',
    duration: '1:54',
    kind: 'painting',
    ks2Safe: true,
  },
  gw1_l6_b4_chain_of_friendship_1914: {
    id: 'harding_threatening_situation_1914',
    shortTitle: 'A Threatening Situation',
    duration: '1:15',
    kind: 'cartoon',
    ks2Safe: false,
  },
  unit_cover_chain_of_friendship_1914: {
    id: 'harding_threatening_situation_1914',
    shortTitle: 'A Threatening Situation',
    duration: '1:15',
    kind: 'cartoon',
    ks2Safe: false,
  },
  gw1_l4_s3_punch_boiling_point_1912: {
    id: 'raven_hill_boiling_point_1912',
    shortTitle: 'The Boiling Point',
    duration: '1:20',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l03_src_b_punch_boiling_point_1912: {
    id: 'raven_hill_boiling_point_1912',
    shortTitle: 'The Boiling Point',
    duration: '1:20',
    kind: 'cartoon',
    ks2Safe: false,
  },
  fbe_l6_b2_gillray_sugar_boycott_1792: {
    id: 'gillray_anti_saccharrites_1792',
    shortTitle: 'Anti-Saccharrites (1792)',
    duration: '1:18',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l11_s1_sugar_boycott_1792: {
    id: 'gillray_anti_saccharrites_1792',
    shortTitle: 'Anti-Saccharrites (1792)',
    duration: '1:18',
    kind: 'cartoon',
    ks2Safe: false,
  },
  med_kt3_l5_s3_father_thames_punch_1858: {
    id: 'leech_father_thames_1858',
    shortTitle: 'Father Thames (1858)',
    duration: '1:31',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l12_b1_father_thames_1858: {
    id: 'leech_father_thames_1858',
    shortTitle: 'Father Thames (1858)',
    duration: '1:31',
    kind: 'cartoon',
    ks2Safe: false,
  },
  ind_l3_s3_father_thames_punch_1858: {
    id: 'leech_father_thames_1858',
    shortTitle: 'Father Thames (1858)',
    duration: '1:31',
    kind: 'cartoon',
    ks2Safe: false,
  },
  was_l4_s3_father_thames_punch_1858: {
    id: 'leech_father_thames_1858',
    shortTitle: 'Father Thames (1858)',
    duration: '1:31',
    kind: 'cartoon',
    ks2Safe: false,
  },
  father_thames_punch_1858: {
    id: 'leech_father_thames_1858',
    shortTitle: 'Father Thames (1858)',
    duration: '1:31',
    kind: 'cartoon',
    ks2Safe: false,
  },
  father_thames_1858: {
    id: 'leech_father_thames_1858',
    shortTitle: 'Father Thames (1858)',
    duration: '1:31',
    kind: 'cartoon',
    ks2Safe: false,
  },
  suffragette_jiujitsu_punch_1910: {
    id: 'wallis_mills_suffragette_jiujitsu_1910',
    shortTitle: 'Suffragette Jiu-Jitsu',
    duration: '1:20',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l06_src_c_jiujitsu_punch_1910: {
    id: 'wallis_mills_suffragette_jiujitsu_1910',
    shortTitle: 'Suffragette Jiu-Jitsu',
    duration: '1:20',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l13_s1_suffragette_punch_1910: {
    id: 'wallis_mills_suffragette_jiujitsu_1910',
    shortTitle: 'Suffragette Jiu-Jitsu',
    duration: '1:20',
    kind: 'cartoon',
    ks2Safe: false,
  },
  cw_l2_b2_truman_greek_turkish_aid_1947: {
    id: 'berryman_greek_aid_1947',
    shortTitle: 'Berryman: Greek Aid',
    duration: '1:25',
    kind: 'cartoon',
    ks2Safe: false,
  },
  l03_s1_berryman_greek_aid_cartoon_1947: {
    id: 'berryman_greek_aid_1947',
    shortTitle: 'Berryman: Greek Aid',
    duration: '1:25',
    kind: 'cartoon',
    ks2Safe: false,
  },
  rosetta_stone_three_scripts: {
    id: 'rosetta_stone_196bce',
    shortTitle: 'The Rosetta Stone',
    duration: '1:19',
    kind: 'artefact',
    ks2Safe: true,
  },
  vindolanda_birthday_tablet_291: {
    id: 'vindolanda_tablet_291',
    shortTitle: 'Vindolanda Tablet 291',
    duration: '1:21',
    kind: 'artefact',
    ks2Safe: true,
  },
  l03_src_g_waaf_plotting_room_1940: {
    id: 'waaf_operations_room_duxford_1940',
    shortTitle: 'WAAF Duxford Ops Room',
    duration: '1:40',
    kind: 'artefact',
    ks2Safe: true,
  },
  l04_src_d_kennington_1848: {
    id: 'kilburn_kennington_chartists_1848',
    shortTitle: 'Kennington Common (1848)',
    duration: '1:48',
    kind: 'artefact',
    ks2Safe: true,
  },
  med_kt5_l53_banner_sargent_gassed_1919: {
    id: 'sargent_gassed',
    shortTitle: 'Gassed',
    duration: '1:44',
    kind: 'painting',
    ks2Safe: false,
  },
  l11_banner_antislavery_1840: {
    id: 'haydon_antislavery_1840',
    shortTitle: 'Anti-Slavery Convention (1840)',
    duration: '1:57',
    kind: 'painting',
    ks2Safe: false,
  },
  cme_l10_banner_ein_el_hilweh_children_1982: {
    id: 'parallel_cme_1982_border_children',
    shortTitle: '1981–82: Rubble & Shelter',
    duration: '1:57',
    kind: 'parallel_witness',
    ks2Safe: false,
  },
  l03_banner_napoleon_alps_david: {
    id: 'david_napoleon_alps_1801',
    shortTitle: 'Napoleon Crossing the Alps',
    duration: '1:48',
    kind: 'painting',
    ks2Safe: true,
  },
  l03_b3_goya_third_of_may_1808: {
    id: 'goya_third_of_may',
    shortTitle: 'The Third of May 1808',
    duration: '2:06',
    kind: 'painting',
    ks2Safe: false,
  },
  coppergate_helmet_york: {
    id: 'coppergate_helmet_c775',
    shortTitle: 'Coppergate Helmet',
    duration: '1:21',
    kind: 'artefact',
    ks2Safe: true,
  },
  l05_banner_catalan_atlas_mansa_musa: {
    id: 'catalan_atlas_mansa_musa_1375',
    shortTitle: 'Mansa Musa (Catalan Atlas)',
    duration: '1:50',
    kind: 'painting',
    ks2Safe: true,
  },
  usa_l01_banner_jim_crow_cinema_belzoni_ms: {
    id: 'wolcott_belzoni_jim_crow_cinema_1939',
    shortTitle: 'Belzoni Jim Crow Cinema',
    duration: '1:44',
    kind: 'artefact',
    ks2Safe: false,
  },
  l10_banner_pentagon_protest_1967: {
    id: 'pentagon_flower_power_1967',
    shortTitle: 'Pentagon Flower Protest (1967)',
    duration: '1:53',
    kind: 'artefact',
    ks2Safe: false,
  },
  // Verified primary stems & cross-unit image aliases for curated Two-Voice Masterpieces
  martin_luther_portrait: {
    id: 'cranach_martin_luther_1529',
    shortTitle: 'Martin Luther (1529)',
    duration: '1:41',
    kind: 'painting',
    ks2Safe: true,
  },
  mrp_l1_s0_martin_luther_cranach_1529: {
    id: 'cranach_martin_luther_1529',
    shortTitle: 'Martin Luther (1529)',
    duration: '1:41',
    kind: 'painting',
    ks2Safe: true,
  },
  l09_src_c_martin_luther_cranach_1529: {
    id: 'cranach_martin_luther_1529',
    shortTitle: 'Martin Luther (1529)',
    duration: '1:41',
    kind: 'painting',
    ks2Safe: true,
  },
  elizabeth_procession_1601: {
    id: 'peake_elizabeth_procession_1601',
    shortTitle: 'Elizabeth’s Procession',
    duration: '1:41',
    kind: 'painting',
    ks2Safe: true,
  },
  family_of_henry_viii_c1545: {
    id: 'family_of_henry_viii_c1545',
    shortTitle: 'Family of Henry VIII',
    duration: '1:56',
    kind: 'painting',
    ks2Safe: true,
  },
  mrp_l5_b3_execution_charles_i_whitehall_1649: {
    id: 'execution_charles_i_1649',
    shortTitle: 'Execution of Charles I',
    duration: '1:57',
    kind: 'painting',
    ks2Safe: false,
  },
  l07_b4_execution_charles_i: {
    id: 'execution_charles_i_1649',
    shortTitle: 'Execution of Charles I',
    duration: '1:57',
    kind: 'painting',
    ks2Safe: false,
  },
  william_mary_declaration_of_rights_1689: {
    id: 'ward_declaration_of_rights_1689',
    shortTitle: 'Declaration of Rights',
    duration: '1:51',
    kind: 'painting',
    ks2Safe: true,
  },
  sbe_l2_s0_shah_alam_clive_diwani_1765: {
    id: 'west_grant_of_diwani',
    shortTitle: 'Grant of the Diwani',
    duration: '2:00',
    kind: 'painting',
    ks2Safe: true,
  },
  l09_s2_shah_alam_diwani_1765: {
    id: 'west_grant_of_diwani',
    shortTitle: 'Grant of the Diwani',
    duration: '2:00',
    kind: 'painting',
    ks2Safe: true,
  },
  shah_alam_clive: {
    id: 'west_grant_of_diwani',
    shortTitle: 'Grant of the Diwani',
    duration: '2:00',
    kind: 'painting',
    ks2Safe: true,
    exactOnly: true,
  },
  boston_massacre: {
    id: 'revere_boston_massacre',
    shortTitle: 'The Boston Massacre',
    duration: '2:03',
    kind: 'painting',
    ks2Safe: false,
    exactOnly: true,
  },
  plate_brookes_ship: {
    id: 'brookes_slave_ship_broadside',
    shortTitle: 'Slave Ship Brookes',
    duration: '2:08',
    kind: 'artefact',
    ks2Safe: false,
  },
  plate_boston_massacre_revere: {
    id: 'revere_boston_massacre',
    shortTitle: 'The Boston Massacre',
    duration: '2:03',
    kind: 'painting',
    ks2Safe: false,
  },
  l07_b1_boston_massacre_revere: {
    id: 'revere_boston_massacre',
    shortTitle: 'The Boston Massacre',
    duration: '2:03',
    kind: 'painting',
    ks2Safe: false,
  },
  declaration_of_independence: {
    id: 'trumbull_declaration_independence',
    shortTitle: 'Declaration of 1776',
    duration: '2:00',
    kind: 'painting',
    ks2Safe: true,
    exactOnly: true,
  },
  david_death_of_marat: {
    id: 'david_death_of_marat',
    shortTitle: 'The Death of Marat',
    duration: '2:05',
    kind: 'painting',
    ks2Safe: false,
  },
  l02_b4_death_of_marat_1793: {
    id: 'david_death_of_marat',
    shortTitle: 'The Death of Marat',
    duration: '2:05',
    kind: 'painting',
    ks2Safe: false,
  },
  delacroix_liberty: {
    id: 'delacroix_liberty_leading_people',
    shortTitle: 'Liberty Leading the People',
    duration: '2:03',
    kind: 'painting',
    ks2Safe: false,
    exactOnly: true,
  },
  l04_b1_delacroix_liberty_1830: {
    id: 'delacroix_liberty_leading_people',
    shortTitle: 'Liberty Leading the People',
    duration: '2:03',
    kind: 'painting',
    ks2Safe: false,
  },
  versailles_signing_1919_orpen: {
    id: 'orpen_signing_treaty_versailles_1919',
    shortTitle: 'Treaty of Versailles',
    duration: '1:49',
    kind: 'painting',
    ks2Safe: true,
  },
  l02_b2_orpen_versailles_1919: {
    id: 'orpen_signing_treaty_versailles_1919',
    shortTitle: 'Treaty of Versailles',
    duration: '1:49',
    kind: 'painting',
    ks2Safe: true,
  },
  l03_b2_versailles_signing_1919: {
    id: 'orpen_signing_treaty_versailles_1919',
    shortTitle: 'Treaty of Versailles',
    duration: '1:49',
    kind: 'painting',
    ks2Safe: true,
  },
  werner_versailles_1871_highres: {
    id: 'werner_proclamation_german_empire_1871',
    shortTitle: 'Proclamation of 1871',
    duration: '1:53',
    kind: 'painting',
    ks2Safe: true,
  },
  gw2_l1_b0_kitchener_wants_you_leete_1914: {
    id: 'leete_kitchener_wants_you_1914',
    shortTitle: 'Kitchener Wants You',
    duration: '1:54',
    kind: 'painting',
    ks2Safe: true,
  },
  l14_b1_kitchener_poster: {
    id: 'leete_kitchener_wants_you_1914',
    shortTitle: 'Kitchener Wants You',
    duration: '1:54',
    kind: 'painting',
    ks2Safe: true,
  },
  l10_banner_kennington_common_1848: {
    id: 'kilburn_kennington_chartists_1848',
    shortTitle: 'Kennington Common (1848)',
    duration: '1:48',
    kind: 'artefact',
    ks2Safe: true,
  },
  l10_s2_kennington_daguerreotype: {
    id: 'kilburn_kennington_chartists_1848',
    shortTitle: 'Kennington Common (1848)',
    duration: '1:48',
    kind: 'artefact',
    ks2Safe: true,
  },
  ind_l5_s3_chartist_kennington_common_1848: {
    id: 'kilburn_kennington_chartists_1848',
    shortTitle: 'Kennington Common (1848)',
    duration: '1:48',
    kind: 'artefact',
    ks2Safe: true,
  },
  l09_b4_chartist_meeting_kennington_1848: {
    id: 'kilburn_kennington_chartists_1848',
    shortTitle: 'Kennington Common (1848)',
    duration: '1:48',
    kind: 'artefact',
    ks2Safe: true,
  },
  l10_src_b_kennington_common_daguerreotype: {
    id: 'kilburn_kennington_chartists_1848',
    shortTitle: 'Kennington Common (1848)',
    duration: '1:48',
    kind: 'artefact',
    ks2Safe: true,
  },
  fbe_l7_banner_antislavery_convention_haydon: {
    id: 'haydon_antislavery_1840',
    shortTitle: 'Anti-Slavery Convention (1840)',
    duration: '1:57',
    kind: 'painting',
    ks2Safe: false,
  },
  l01_src_c_papen_hitler_punch_1933: {
    id: 'partridge_temporary_triangle_1933',
    shortTitle: 'The Temporary Triangle',
    duration: '1:10',
    kind: 'cartoon',
    ks2Safe: false,
  },
  brueghel_village_lawyer: {
    id: 'brueghel_village_lawyer',
    shortTitle: 'The Village Lawyer',
    duration: '1:35',
    kind: 'painting',
    ks2Safe: true,
  },
  van_eyck_arnolfini: {
    id: 'van_eyck_arnolfini',
    shortTitle: 'The Arnolfini Portrait',
    duration: '2:07',
    kind: 'painting',
    ks2Safe: true,
  },
  goya_third_of_may: {
    id: 'goya_third_of_may',
    shortTitle: 'The Third of May 1808',
    duration: '2:06',
    kind: 'painting',
    ks2Safe: false,
  },
  velazquez_meninas: {
    id: 'velazquez_meninas',
    shortTitle: 'Las Meninas',
    duration: '1:54',
    kind: 'painting',
    ks2Safe: true,
  },
  egypt_l6_blk3_philae_temple_of_isis: {
    id: 'philae_temple_isis',
    shortTitle: 'Temple of Isis, Philae',
    duration: '1:50',
    kind: 'artefact',
    ks2Safe: true,
  },
  cape_sounion_poseidon_aegean: {
    id: 'cape_sounion_poseidon',
    shortTitle: 'Temple of Poseidon',
    duration: '1:45',
    kind: 'artefact',
    ks2Safe: true,
  },
  baghdad_l5_banner_islamic_courtyard_coste: {
    id: 'isfahan_shah_mosque_1840',
    shortTitle: 'Shah Mosque, Isfahan',
    duration: '1:58',
    kind: 'painting',
    ks2Safe: true,
  },
  ribe_viking_longhouse: {
    id: 'ribe_viking_longhouse',
    shortTitle: 'Ribe Viking Longhouse',
    duration: '1:51',
    kind: 'artefact',
    ks2Safe: true,
  },
  ind_l1_banner_iron_bridge_coalbrookdale: {
    id: 'iron_bridge_coalbrookdale',
    shortTitle: 'The Iron Bridge',
    duration: '1:55',
    kind: 'painting',
    ks2Safe: true,
  },
  scutari_ward_loc_1856: {
    id: 'nightingale_scutari_1856',
    shortTitle: 'Nightingale at Scutari',
    duration: '1:58',
    kind: 'painting',
    ks2Safe: true,
  },
  wright_first_flight_1903: {
    id: 'kitty_hawk_flight_1903',
    shortTitle: 'First Flight, Kitty Hawk',
    duration: '1:50',
    kind: 'artefact',
    ks2Safe: true,
  },
  colossus_computer_bletchley: {
    id: 'bletchley_colossus_1944',
    shortTitle: 'Colossus Codebreakers',
    duration: '1:53',
    kind: 'artefact',
    ks2Safe: true,
  },
  usa_march_on_washington_leaders: {
    id: 'march_on_washington_1963',
    shortTitle: 'March on Washington',
    duration: '2:10',
    kind: 'artefact',
    ks2Safe: true,
  },
  cw_l12_banner_brandenburg_gate_wall_1989: {
    id: 'berlin_wall_crane_1989',
    shortTitle: 'Lifting the Berlin Wall',
    duration: '2:05',
    kind: 'artefact',
    ks2Safe: true,
  },
  bayeux_william_hastings_wide: {
    id: 'bayeux_tapestry_1066',
    shortTitle: 'The Bayeux Tapestry',
    duration: '1:30',
    kind: 'artefact',
    ks2Safe: true,
  },
  alexander_cover_mosaic: {
    id: 'alexander_mosaic_pompeii',
    shortTitle: 'The Alexander Mosaic',
    duration: '1:30',
    kind: 'artefact',
    ks2Safe: true,
  },
  cleopatra_cover_berlin_bust: {
    id: 'cleopatra_berlin_bust',
    shortTitle: 'Bust of Cleopatra VII',
    duration: '1:27',
    kind: 'artefact',
    ks2Safe: true,
  },
  rome_villanovan_hut_urn: {
    id: 'rome_villanovan_hut_urn',
    shortTitle: 'Villanovan Hut Urn',
    duration: '1:32',
    kind: 'artefact',
    ks2Safe: true,
  },
  stonehenge_aerial_henge_ditch_1928: {
    id: 'stonehenge_aerial_1928',
    shortTitle: 'Stonehenge from the Sky',
    duration: '1:17',
    kind: 'photography',
    ks2Safe: true,
  },
  palenque_temple_of_inscriptions: {
    id: 'palenque_temple_inscriptions',
    shortTitle: 'Palenque Temple',
    duration: '1:28',
    kind: 'photography',
    ks2Safe: true,
  },
  banner_l5_crystal_palace_hyde_park_1851: {
    id: 'crystal_palace_hyde_park_1851',
    shortTitle: 'Crystal Palace (1851)',
    duration: '1:21',
    kind: 'painting',
    ks2Safe: true,
  },
  scw_great_fire_london_1666: {
    id: 'great_fire_london_1666',
    shortTitle: 'The Great Fire (1666)',
    duration: '1:20',
    kind: 'painting',
    ks2Safe: true,
  },
  eme_l2_akbar_fatehpur: {
    id: 'akbarnama_fatehpur_sikri_1590',
    shortTitle: 'Akbar at Fatehpur Sikri',
    duration: '1:31',
    kind: 'painting',
    ks2Safe: true,
  },
  tupaia_map_1769: {
    id: 'tupaia_pacific_chart_1769',
    shortTitle: 'Tupaia’s Pacific Chart',
    duration: '1:32',
    kind: 'artefact',
    ks2Safe: true,
  },
  unit_cover_promontory_1869: {
    id: 'promontory_golden_spike_1869',
    shortTitle: 'Golden Spike (1869)',
    duration: '1:26',
    kind: 'photography',
    ks2Safe: false,
  },
  l01_banner_ford_assembly_line: {
    id: 'ford_assembly_line_1913',
    shortTitle: 'Ford Assembly Line',
    duration: '1:23',
    kind: 'photography',
    ks2Safe: true,
  },
  l01_b2_womens_day_petrograd: {
    id: 'petrograd_womens_day_1917',
    shortTitle: 'Petrograd, Feb 1917',
    duration: '1:24',
    kind: 'photography',
    ks2Safe: false,
  },
  l01_banner_granada_1492: {
    id: 'granada_surrender_1492',
    shortTitle: 'Surrender of Granada (1492)',
    duration: '1:14',
    kind: 'painting',
    ks2Safe: false,
  },
  l12_b3_nixon_mao_1972: {
    id: 'nixon_mao_1972',
    shortTitle: 'Nixon Meets Mao (1972)',
    duration: '1:10',
    kind: 'photography',
    ks2Safe: false,
  },
  pre1066_l4_cnut_emma_liber_vitae: {
    id: 'cnut_emma_liber_vitae_1031',
    shortTitle: 'Cnut & Emma (1031)',
    duration: '1:06',
    kind: 'painting',
    ks2Safe: true,
  },
  mlw_l1_plate_feast_luttrell: {
    id: 'luttrell_feast_1335',
    shortTitle: 'The Luttrell Feast (c.1335)',
    duration: '1:03',
    kind: 'painting',
    ks2Safe: true,
  },
  l08_s2_hogarth_noon_huguenots: {
    id: 'hogarth_noon_1738',
    shortTitle: 'Hogarth’s Noon (1738)',
    duration: '1:08',
    kind: 'cartoon',
    ks2Safe: false,
  },
  whaddon_folio_kings_bench_court: {
    id: 'kings_bench_court_1460',
    shortTitle: 'Court of King’s Bench (c.1460)',
    duration: '1:05',
    kind: 'painting',
    ks2Safe: true,
  },
  visored_bascinet_helmet_1425: {
    id: 'visored_bascinet_1425',
    shortTitle: 'Knight’s Visored Helmet',
    duration: '0:46',
    kind: 'artefact',
    ks2Safe: true,
  },
  wooden_rocking_horse: {
    id: 'wooden_rocking_horse_1937',
    shortTitle: 'Wooden Rocking Horse',
    duration: '0:55',
    kind: 'artefact',
    ks2Safe: true,
  },
  l02_b3_holbein_steelyard_merchant: {
    id: 'holbein_steelyard_merchant_1532',
    shortTitle: 'Steelyard Merchant (1532)',
    duration: '1:21',
    kind: 'painting',
    ks2Safe: true,
  },
  shoah_cover: {
    id: 'kracowski_family_portrait_1935',
    shortTitle: 'Kracowski Family (1935)',
    duration: '1:34',
    kind: 'photography',
    ks2Safe: false,
  },
  victorian_classroom: {
    id: 'victorian_board_school_class',
    shortTitle: 'Victorian Class Photo',
    duration: '1:10',
    kind: 'photography',
    ks2Safe: true,
  },
  l1_src_a_ordnance_survey_19th_century_map: {
    id: 'ordnance_survey_victorian_map',
    shortTitle: 'Victorian OS Town Plan',
    duration: '1:09',
    kind: 'artefact',
    ks2Safe: true,
  },
  lhd_l2_census_schedule: {
    id: 'victorian_census_schedule',
    shortTitle: 'Victorian Census Sheet',
    duration: '1:27',
    kind: 'artefact',
    ks2Safe: true,
  },
  l03_src_e_trafalgar_turner_1822: {
    id: 'turner_trafalgar_1822',
    shortTitle: 'Turner: Trafalgar (1805)',
    duration: '1:26',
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
  const raw = String(resolveOriginalAssetPath(imgPath) || '').trim();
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
    if (!val.exactOnly && key.length > 7 && stem.includes(key)) {
      return PENDING_STUDIO_AUDIO_IDS.has(val.id) ? null : val;
    }
  }
  return null;
}

export function findMasterpieceByExactImagePath(imgPath = '') {
  const raw = String(resolveOriginalAssetPath(imgPath) || '').trim();
  if (!raw) return null;
  const stem = raw
    .split('?')[0]
    .split('#')[0]
    .split('/')
    .pop()
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, '');
  if (!stem) return null;
  const hit = MASTERPIECE_IMAGE_INDEX[stem];
  if (!hit) return null;
  return PENDING_STUDIO_AUDIO_IDS.has(hit.id) ? null : hit;
}
