/**
 * Museum V2 — Auto-aggregated unit curation registry.
 * Maintained deterministically between relay legs.
 */

import { AGE_OF_REVOLUTIONS_CURATED } from './age_of_revolutions.js';
import { AMERICAN_WEST_CURATED } from './american_west.js';
import { ANGLO_SAXON_NORMAN_CURATED } from './anglo_saxon_norman.js';
import { AQA_CONFLICT_ASIA_CURATED } from './aqa_conflict_asia.js';
import { AQA_CONFLICT_INTERWAR_CURATED } from './aqa_conflict_interwar.js';
import { AUSTRALIA_CURATED } from './australia.js';
import { BRITISH_AMERICA_CURATED } from './british_america.js';
import { CME_NEW_CURATED } from './cme_new.js';
import { COLD_WAR_CURATED } from './cold_war.js';
import { CRIME_PUNISHMENT_CURATED } from './crime_punishment.js';
import { EARLY_MODERN_EMPIRES_CURATED } from './early_modern_empires.js';
import { EDEXCEL_MEDICINE_CURATED } from './edexcel_medicine.js';
import { EEE_CURATED } from './eee.js';
import { FIRST_BRITISH_EMPIRE_CURATED } from './first_british_empire.js';
import { GREAT_WAR_CURATED } from './great_war.js';
import { GREAT_WAR_PART2_CURATED } from './great_war_part2.js';
import { HENRY_VIII_MINISTERS_CURATED } from './henry_viii_ministers.js';
import { IGCSE_EDEXCEL_USA_CURATED } from './igcse_edexcel_usa.js';
import { INDUSTRIALISATION_AND_EMPIRE_CURATED } from './industrialisation_and_empire.js';
import { INTERWAR_WW2_CURATED } from './interwar_ww2.js';
import { KS1_MUSEUM_CURATED } from './ks1_museum.js';
import { KS2_ANCIENT_EGYPT_CURATED } from './ks2_ancient_egypt.js';
import { KS2_ANCIENT_GREECE_CURATED } from './ks2_ancient_greece.js';
import { KS2_ANGLO_SAXONS_VIKINGS_CURATED } from './ks2_anglo_saxons_vikings.js';
import { KS2_CRIME_AND_PUNISHMENT_CURATED } from './ks2_crime_and_punishment.js';
import { KS2_EARLY_ISLAMIC_BAGHDAD_CURATED } from './ks2_early_islamic_baghdad.js';
import { KS2_KINGDOM_OF_BENIN_CURATED } from './ks2_kingdom_of_benin.js';
import { KS2_LOCAL_HISTORY_DETECTIVE_CURATED } from './ks2_local_history_detective.js';
import { KS2_MAYA_CIVILISATION_CURATED } from './ks2_maya_civilisation.js';
import { KS2_ROMANS_CURATED } from './ks2_romans.js';
import { KS2_STONE_TO_IRON_AGE_CURATED } from './ks2_stone_to_iron_age.js';
import { KS2_VICTORIAN_BRITAIN_CURATED } from './ks2_victorian_britain.js';
import { KS2_WW2_CURATED } from './ks2_ww2.js';
import { KS3_LOCAL_HISTORY_DETECTIVE_CURATED } from './ks3_local_history_detective.js';
import { KS3_MIGRATION_BRITAIN_CURATED } from './ks3_migration_britain.js';
import { MAOS_CHINA_CURATED } from './maos_china.js';
import { MEDIEVAL_ENGLAND_CURATED } from './medieval_england.js';
import { MEDIEVAL_LIVES_AND_WARS_CURATED } from './medieval_lives_and_wars.js';
import { MEDIEVAL_WORLD_CONNECTED_CURATED } from './medieval_world_connected.js';
import { MIGRANTS_BRITAIN_CURATED } from './migrants_britain.js';
import { MONARCHY_RELIGION_POWER_CURATED } from './monarchy_religion_power.js';
import { OCR_ALEXANDER_CURATED } from './ocr_alexander.js';
import { OCR_CLEOPATRA_CURATED } from './ocr_cleopatra.js';
import { OCR_FOUNDATIONS_OF_ROME_CURATED } from './ocr_foundations_of_rome.js';
import { OCR_PERSIAN_EMPIRE_CURATED } from './ocr_persian_empire.js';
import { POST_WAR_BRITAIN_CURATED } from './post_war_britain.js';
import { PRE_1066_BRITAIN_CURATED } from './pre_1066_britain.js';
import { RICHARD_AND_JOHN_CURATED } from './richard_and_john.js';
import { RUSSIA_CHINA_REVOLUTIONS_CURATED } from './russia_china_revolutions.js';
import { RUSSIA_SOVIET_UNION_CURATED } from './russia_soviet_union.js';
import { SECOND_BRITISH_EMPIRE_CURATED } from './second_british_empire.js';
import { SPAIN_NEW_WORLD_CURATED } from './spain_new_world.js';
import { STUARTS_CIVIL_WAR_CURATED } from './stuarts_civil_war.js';
import { THE_SHOAH_CURATED } from './the_shoah.js';
import { US_CIVIL_RIGHTS_CURATED } from './us_civil_rights.js';
import { WARFARE_BRITISH_SOCIETY_CURATED } from './warfare_british_society.js';
import { WATER_AND_SANITATION_CURATED } from './water_and_sanitation.js';
import { WEIMAR_NAZI_GERMANY_CURATED } from './weimar_nazi_germany.js';

export const ALL_UNIT_CURATED = {
  ...AGE_OF_REVOLUTIONS_CURATED,
  ...AMERICAN_WEST_CURATED,
  ...ANGLO_SAXON_NORMAN_CURATED,
  ...AQA_CONFLICT_ASIA_CURATED,
  ...AQA_CONFLICT_INTERWAR_CURATED,
  ...AUSTRALIA_CURATED,
  ...BRITISH_AMERICA_CURATED,
  ...CME_NEW_CURATED,
  ...COLD_WAR_CURATED,
  ...CRIME_PUNISHMENT_CURATED,
  ...EARLY_MODERN_EMPIRES_CURATED,
  ...EDEXCEL_MEDICINE_CURATED,
  ...EEE_CURATED,
  ...FIRST_BRITISH_EMPIRE_CURATED,
  ...GREAT_WAR_CURATED,
  ...GREAT_WAR_PART2_CURATED,
  ...HENRY_VIII_MINISTERS_CURATED,
  ...IGCSE_EDEXCEL_USA_CURATED,
  ...INDUSTRIALISATION_AND_EMPIRE_CURATED,
  ...INTERWAR_WW2_CURATED,
  ...KS1_MUSEUM_CURATED,
  ...KS2_ANCIENT_EGYPT_CURATED,
  ...KS2_ANCIENT_GREECE_CURATED,
  ...KS2_ANGLO_SAXONS_VIKINGS_CURATED,
  ...KS2_CRIME_AND_PUNISHMENT_CURATED,
  ...KS2_EARLY_ISLAMIC_BAGHDAD_CURATED,
  ...KS2_KINGDOM_OF_BENIN_CURATED,
  ...KS2_LOCAL_HISTORY_DETECTIVE_CURATED,
  ...KS2_MAYA_CIVILISATION_CURATED,
  ...KS2_ROMANS_CURATED,
  ...KS2_STONE_TO_IRON_AGE_CURATED,
  ...KS2_VICTORIAN_BRITAIN_CURATED,
  ...KS2_WW2_CURATED,
  ...KS3_LOCAL_HISTORY_DETECTIVE_CURATED,
  ...KS3_MIGRATION_BRITAIN_CURATED,
  ...MAOS_CHINA_CURATED,
  ...MEDIEVAL_ENGLAND_CURATED,
  ...MEDIEVAL_LIVES_AND_WARS_CURATED,
  ...MEDIEVAL_WORLD_CONNECTED_CURATED,
  ...MIGRANTS_BRITAIN_CURATED,
  ...MONARCHY_RELIGION_POWER_CURATED,
  ...OCR_ALEXANDER_CURATED,
  ...OCR_CLEOPATRA_CURATED,
  ...OCR_FOUNDATIONS_OF_ROME_CURATED,
  ...OCR_PERSIAN_EMPIRE_CURATED,
  ...POST_WAR_BRITAIN_CURATED,
  ...PRE_1066_BRITAIN_CURATED,
  ...RICHARD_AND_JOHN_CURATED,
  ...RUSSIA_CHINA_REVOLUTIONS_CURATED,
  ...RUSSIA_SOVIET_UNION_CURATED,
  ...SECOND_BRITISH_EMPIRE_CURATED,
  ...SPAIN_NEW_WORLD_CURATED,
  ...STUARTS_CIVIL_WAR_CURATED,
  ...THE_SHOAH_CURATED,
  ...US_CIVIL_RIGHTS_CURATED,
  ...WARFARE_BRITISH_SOCIETY_CURATED,
  ...WATER_AND_SANITATION_CURATED,
  ...WEIMAR_NAZI_GERMANY_CURATED,
};
