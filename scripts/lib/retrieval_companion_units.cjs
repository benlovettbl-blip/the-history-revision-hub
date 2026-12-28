/**
 * scripts/lib/retrieval_companion_units.cjs
 *
 * Per-unit presentation config for the unified Gen-2 Master Knowledge Retrieval
 * Companion engine (`scripts/lib/retrieval_companion_engine.cjs`).
 *
 * Curriculum content (lessons, quiz banks, titles, covers) is NEVER stored here:
 * it is always read live from `data/<unit>.json`. This file only holds
 * presentation choices (accent ink) and Historic Environment pack splits.
 */

'use strict';

// Deep accent inks (photocopier-safe, >= 7:1 contrast on white).
const ACCENTS = {
  // Key Stage 2
  ks2_ww2: '#1f3a5f',
  ks2_romans: '#8b1e1e',
  ks2_ancient_egypt: '#8a4b08',
  ks2_ancient_greece: '#1e3a8a',
  ks2_early_islamic_baghdad: '#0f5f59',
  ks2_maya_civilisation: '#166534',
  ks2_crime_and_punishment: '#7f1d1d',
  ks2_kingdom_of_benin: '#9a3412',
  ks2_victorian_britain: '#4c1d95',
  ks2_local_history_detective: '#334155',
  ks3_local_history_detective: '#0369a1',
  ks2_stone_to_iron_age: '#57534e',
  ks2_anglo_saxons_vikings: '#1e3a8a',
  // Key Stage 3
  pre_1066_britain: '#7c2d12',
  medieval_england: '#7f1d1d',
  medieval_lives_and_wars: '#7f1d1d',
  monarchy_religion_power: '#5b21b6',
  water_and_sanitation: '#075985',
  first_british_empire: '#7c2d12',
  age_of_revolutions: '#1e3a8a',
  industrialisation_and_empire: '#44403c',
  second_british_empire: '#1e3a8a',
  australia: '#92400e',
  great_war: '#3f3f46',
  great_war_part2: '#3f6212',
  interwar_ww2: '#1e3a5f',
  ks3_migration_britain: '#1e3a5f',
  stuarts_civil_war: '#7f1d1d',
  early_modern_empires: '#9a3412',
  medieval_world_connected: '#163a5f',
  the_shoah: '#1e293b',
  post_war_britain: '#115e59',
  us_civil_rights: '#1d4ed8',
  russia_china_revolutions: '#991b1b',
  cold_war: '#991b1b',
  // GCSE (only where the unit JSON colour is missing or too light)
  aqa_conflict_asia: '#1e3a5f',
  aqa_migration_empires: '#0f284e',
  cme_new: '#0c4a6e',
  british_america: '#0c4a6e',
  spain_new_world: '#9a3412',
  edexcel_medicine: '#4c1d95',
  eee: '#6b1d2f',
  weimar_nazi_germany: '#7f1d1d',
  usa: '#1e3a8a',
  russia_soviet_union: '#991b1b',
  maos_china: '#9f1239',
  gcse_cold_war: '#1e3a8a',
};

const KS3_UNITS = new Set([
  'pre_1066_britain',
  'medieval_england',
  'monarchy_religion_power',
  'water_and_sanitation',
  'first_british_empire',
  'age_of_revolutions',
  'industrialisation_and_empire',
  'second_british_empire',
  'australia',
  'great_war',
  'great_war_part2',
  'interwar_ww2',
  'ks3_migration_britain',
  'ks3_local_history_detective',
  'stuarts_civil_war',
  'early_modern_empires',
  'medieval_world_connected',
  'the_shoah',
  'post_war_britain',
  'us_civil_rights',
  'russia_china_revolutions',
  'cold_war',
]);

/**
 * Edexcel Paper 1 thematic studies carry a separate Historic Environment pack.
 * The main companion covers Key Topics 1–4; the pack covers Key Topic 5.
 */
const HISTORIC_ENVIRONMENT_PACKS = {
  crime_punishment: { kt: 5, outName: 'crime_punishment_whitechapel', shortLabel: 'Whitechapel' },
  edexcel_medicine: { kt: 5, outName: 'edexcel_medicine_western_front', shortLabel: 'The Western Front' },
  migrants_britain: { kt: 5, outName: 'migrants_britain_notting_hill', shortLabel: 'Notting Hill' },
  warfare_british_society: { kt: 5, outName: 'warfare_british_society_london_ww2', shortLabel: 'London and the Second World War' },
};

/**
 * Legacy alias files that the app or older links may still serve.
 * Every alias is overwritten with the fresh Gen-2 PDF so no stale edition survives.
 */
const PDF_ALIASES = {
  eee: ['Early_Elizabethan_England_Quiz_Pack.pdf'],
  ks2_ww2: ['KS2_World_War_II_Master_Knowledge_Retrieval_Companion.pdf', 'ks2_ww2/KS2_World_War_II_Master_Knowledge_Retrieval_Companion.pdf'],
  maos_china: ['maos_china/maos_china_retrieval_companion.pdf'],
};

module.exports = { ACCENTS, KS3_UNITS, HISTORIC_ENVIRONMENT_PACKS, PDF_ALIASES };
