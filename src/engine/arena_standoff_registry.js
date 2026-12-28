/**
 * ARENA STANDOFF REGISTRY
 * Dedicated Master Registry of Historical Shoulder-Partner Duels & Historiographical Debates.
 * 
 * 100% Hand-Curated Across All 18 Units (159 Lessons) in HistoryStep.
 * 
 * DESIGN PRINCIPLES:
 * 1. 100% Curated Historical Opposing Factions - Eliminates nonsensical pairings.
 * 2. Strict Pedagogical Ethics Guardrail for Sensitive Topics (e.g. The Shoah, The Kindertransport, Windermere):
 *    - Pupils NEVER roleplay perpetrators defending atrocities or debate victims.
 *    - Instead, automatically pivots to a "Historiographical Duel" between competing historical schools.
 * 3. Exam Specification Grounding:
 *    - Targets Edexcel GCSE Paper 1, Paper 2, Paper 3, and KS2/KS3 disciplinary enquiry questions.
 *    - Provides high-yield terminology, authentic historical objectives, and sharp oral sentence starters.
 */

import { CME_NEW_STANDOFFS } from './arena_standoffs/cme_new.js';
import { GCSE_COLD_WAR_STANDOFFS } from './arena_standoffs/gcse_cold_war.js';
import { AMERICAN_WEST_STANDOFFS } from './arena_standoffs/american_west.js';
import { BRITISH_AMERICA_STANDOFFS } from './arena_standoffs/british_america.js';
import { SPAIN_NEW_WORLD_STANDOFFS } from './arena_standoffs/spain_new_world.js';
import { ANGLO_SAXON_NORMAN_STANDOFFS } from './arena_standoffs/anglo_saxon_norman.js';
import { RICHARD_AND_JOHN_STANDOFFS } from './arena_standoffs/richard_and_john.js';
import { HENRY_VIII_MINISTERS_STANDOFFS } from './arena_standoffs/henry_viii_ministers.js';
import { MIGRANTS_BRITAIN_STANDOFFS } from './arena_standoffs/migrants_britain.js';
import { WARFARE_BRITISH_SOCIETY_STANDOFFS } from './arena_standoffs/warfare_british_society.js';
import { THE_SHOAH_STANDOFFS } from './arena_standoffs/the_shoah.js';
import { COLD_WAR_STANDOFFS } from './arena_standoffs/cold_war.js';
import { RUSSIA_SOVIET_UNION_STANDOFFS } from './arena_standoffs/russia_soviet_union.js';
import { MAOS_CHINA_STANDOFFS } from './arena_standoffs/maos_china.js';
import { WEIMAR_NAZI_GERMANY_STANDOFFS } from './arena_standoffs/weimar_nazi_germany.js';
import { EEE_STANDOFFS } from './arena_standoffs/eee.js';
import { USA_STANDOFFS } from './arena_standoffs/usa.js';
import { EDEXCEL_MEDICINE_STANDOFFS } from './arena_standoffs/edexcel_medicine.js';
import { CRIME_PUNISHMENT_STANDOFFS } from './arena_standoffs/crime_punishment.js';
import { MEDIEVAL_ENGLAND_STANDOFFS } from './arena_standoffs/medieval_england.js';
import { MEDIEVAL_LIVES_AND_WARS_STANDOFFS } from './arena_standoffs/medieval_lives_and_wars.js';
import { MONARCHY_RELIGION_POWER_STANDOFFS } from './arena_standoffs/monarchy_religion_power.js';
import { STUARTS_CIVIL_WAR_STANDOFFS } from './arena_standoffs/stuarts_civil_war.js';
import { EARLY_MODERN_EMPIRES_STANDOFFS } from './arena_standoffs/early_modern_empires.js';
import { RUSSIA_CHINA_REVOLUTIONS_STANDOFFS } from './arena_standoffs/russia_china_revolutions.js';
import { KS3_LOCAL_HISTORY_DETECTIVE_STANDOFFS } from './arena_standoffs/ks3_local_history_detective.js';
import { KS3_MIGRATION_BRITAIN_STANDOFFS } from './arena_standoffs/ks3_migration_britain.js';
import { PRE_1066_BRITAIN_STANDOFFS } from './arena_standoffs/pre_1066_britain.js';
import { INDUSTRIALISATION_AND_EMPIRE_STANDOFFS } from './arena_standoffs/industrialisation_and_empire.js';
import { GREAT_WAR_STANDOFFS } from './arena_standoffs/great_war.js';
import { GREAT_WAR_PART2_STANDOFFS } from './arena_standoffs/great_war_part2.js';
import { FIRST_BRITISH_EMPIRE_STANDOFFS } from './arena_standoffs/first_british_empire.js';
import { SECOND_BRITISH_EMPIRE_STANDOFFS } from './arena_standoffs/second_british_empire.js';
import { POST_WAR_BRITAIN_STANDOFFS } from './arena_standoffs/post_war_britain.js';
import { US_CIVIL_RIGHTS_STANDOFFS } from './arena_standoffs/us_civil_rights.js';
import { AGE_OF_REVOLUTIONS_STANDOFFS } from './arena_standoffs/age_of_revolutions.js';
import { INTERWAR_WW2_STANDOFFS } from './arena_standoffs/interwar_ww2.js';
import { MEDIEVAL_WORLD_CONNECTED_STANDOFFS } from './arena_standoffs/medieval_world_connected.js';
import { WATER_AND_SANITATION_STANDOFFS } from './arena_standoffs/water_and_sanitation.js';
import { AUSTRALIA_STANDOFFS } from './arena_standoffs/australia.js';
import { KS2_WW2_STANDOFFS } from './arena_standoffs/ks2_ww2.js';
import { KS2_STONE_TO_IRON_AGE_STANDOFFS } from './arena_standoffs/ks2_stone_to_iron_age.js';
import { KS2_ROMANS_STANDOFFS } from './arena_standoffs/ks2_romans.js';
import { KS2_ANGLO_SAXONS_VIKINGS_STANDOFFS } from './arena_standoffs/ks2_anglo_saxons_vikings.js';
import { KS2_ANCIENT_EGYPT_STANDOFFS } from './arena_standoffs/ks2_ancient_egypt.js';
import { KS2_ANCIENT_GREECE_STANDOFFS } from './arena_standoffs/ks2_ancient_greece.js';
import { KS2_EARLY_ISLAMIC_BAGHDAD_STANDOFFS } from './arena_standoffs/ks2_early_islamic_baghdad.js';
import { KS2_MAYA_CIVILISATION_STANDOFFS } from './arena_standoffs/ks2_maya_civilisation.js';
import { KS2_CRIME_AND_PUNISHMENT_STANDOFFS } from './arena_standoffs/ks2_crime_and_punishment.js';
import { KS2_KINGDOM_OF_BENIN_STANDOFFS } from './arena_standoffs/ks2_kingdom_of_benin.js';
import { KS2_VICTORIAN_BRITAIN_STANDOFFS } from './arena_standoffs/ks2_victorian_britain.js';
import { KS2_LOCAL_HISTORY_DETECTIVE_STANDOFFS } from './arena_standoffs/ks2_local_history_detective.js';
import { OCR_PERSIAN_EMPIRE_STANDOFFS } from './arena_standoffs/ocr_persian_empire.js';
import { OCR_ALEXANDER_STANDOFFS } from './arena_standoffs/ocr_alexander.js';
import { OCR_FOUNDATIONS_OF_ROME_STANDOFFS } from './arena_standoffs/ocr_foundations_of_rome.js';
import { OCR_CLEOPATRA_STANDOFFS } from './arena_standoffs/ocr_cleopatra.js';
import { AQA_GERMANY_STANDOFFS } from './arena_standoffs/aqa_germany.js';
import { AQA_AMERICA_OPPORTUNITY_STANDOFFS } from './arena_standoffs/aqa_america_opportunity.js';
import { AQA_CONFLICT_WW1_STANDOFFS } from './arena_standoffs/aqa_conflict_ww1.js';
import { AQA_CONFLICT_INTERWAR_STANDOFFS } from './arena_standoffs/aqa_conflict_interwar.js';
import { AQA_COLD_WAR_STANDOFFS } from './arena_standoffs/aqa_cold_war.js';
import { AQA_CONFLICT_ASIA_STANDOFFS } from './arena_standoffs/aqa_conflict_asia.js';
import { AQA_HEALTH_PEOPLE_STANDOFFS } from './arena_standoffs/aqa_health_people.js';
import { AQA_POWER_PEOPLE_STANDOFFS } from './arena_standoffs/aqa_power_people.js';
import { AQA_MIGRATION_EMPIRES_STANDOFFS } from './arena_standoffs/aqa_migration_empires.js';
import { AQA_ELIZABETHAN_ENGLAND_STANDOFFS } from './arena_standoffs/aqa_elizabethan_england.js';
import { AQA_NORMAN_ENGLAND_STANDOFFS } from './arena_standoffs/aqa_norman_england.js';
import { CIE_20C_CORE_STANDOFFS } from './arena_standoffs/cie_20c_core.js';
import { CIE_GERMANY_STANDOFFS } from './arena_standoffs/cie_germany.js';
import { CIE_RUSSIA_STANDOFFS } from './arena_standoffs/cie_russia.js';
import { CIE_USA_STANDOFFS } from './arena_standoffs/cie_usa.js';
import { CIE_WW1_STANDOFFS } from './arena_standoffs/cie_ww1.js';
import { IGCSE_EDEXCEL_GERMANY_STANDOFFS } from './arena_standoffs/igcse_edexcel_germany.js';
import { IGCSE_EDEXCEL_COLD_WAR_STANDOFFS } from './arena_standoffs/igcse_edexcel_cold_war.js';
import { IGCSE_EDEXCEL_USSR_STANDOFFS } from './arena_standoffs/igcse_edexcel_ussr.js';
import { IGCSE_EDEXCEL_USA_STANDOFFS } from './arena_standoffs/igcse_edexcel_usa.js';
import { IGCSE_EDEXCEL_MEDICINE_STANDOFFS } from './arena_standoffs/igcse_edexcel_medicine.js';
import { IGCSE_EDEXCEL_WW1_STANDOFFS } from './arena_standoffs/igcse_edexcel_ww1.js';

export const ARENA_STANDOFF_REGISTRY = {
  cme_new: CME_NEW_STANDOFFS,
  gcse_cold_war: GCSE_COLD_WAR_STANDOFFS,
  american_west: AMERICAN_WEST_STANDOFFS,
  spain_new_world: SPAIN_NEW_WORLD_STANDOFFS,
  british_america: BRITISH_AMERICA_STANDOFFS,
  anglo_saxon_norman: ANGLO_SAXON_NORMAN_STANDOFFS,
  richard_and_john: RICHARD_AND_JOHN_STANDOFFS,
  henry_viii_ministers: HENRY_VIII_MINISTERS_STANDOFFS,
  migrants_britain: MIGRANTS_BRITAIN_STANDOFFS,
  warfare_british_society: WARFARE_BRITISH_SOCIETY_STANDOFFS,
  the_shoah: THE_SHOAH_STANDOFFS,
  cold_war: COLD_WAR_STANDOFFS,
  russia_soviet_union: RUSSIA_SOVIET_UNION_STANDOFFS,
  maos_china: MAOS_CHINA_STANDOFFS,
  weimar_nazi_germany: WEIMAR_NAZI_GERMANY_STANDOFFS,
  eee: EEE_STANDOFFS,
  usa: USA_STANDOFFS,
  edexcel_medicine: EDEXCEL_MEDICINE_STANDOFFS,
  crime_punishment: CRIME_PUNISHMENT_STANDOFFS,
  medieval_england: MEDIEVAL_ENGLAND_STANDOFFS,
  medieval_lives_and_wars: MEDIEVAL_LIVES_AND_WARS_STANDOFFS,
  monarchy_religion_power: MONARCHY_RELIGION_POWER_STANDOFFS,
  stuarts_civil_war: STUARTS_CIVIL_WAR_STANDOFFS,
  early_modern_empires: EARLY_MODERN_EMPIRES_STANDOFFS,
  russia_china_revolutions: RUSSIA_CHINA_REVOLUTIONS_STANDOFFS,
  ks3_local_history_detective: KS3_LOCAL_HISTORY_DETECTIVE_STANDOFFS,
  ks3_migration_britain: KS3_MIGRATION_BRITAIN_STANDOFFS,
  pre_1066_britain: PRE_1066_BRITAIN_STANDOFFS,
  industrialisation_and_empire: INDUSTRIALISATION_AND_EMPIRE_STANDOFFS,
  great_war: GREAT_WAR_STANDOFFS,
  great_war_part2: GREAT_WAR_PART2_STANDOFFS,
  first_british_empire: FIRST_BRITISH_EMPIRE_STANDOFFS,
  second_british_empire: SECOND_BRITISH_EMPIRE_STANDOFFS,
  post_war_britain: POST_WAR_BRITAIN_STANDOFFS,
  us_civil_rights: US_CIVIL_RIGHTS_STANDOFFS,
  age_of_revolutions: AGE_OF_REVOLUTIONS_STANDOFFS,
  interwar_ww2: INTERWAR_WW2_STANDOFFS,
  medieval_world_connected: MEDIEVAL_WORLD_CONNECTED_STANDOFFS,
  water_and_sanitation: WATER_AND_SANITATION_STANDOFFS,
  australia: AUSTRALIA_STANDOFFS,
  ks2_ww2: KS2_WW2_STANDOFFS,
  ks2_stone_to_iron_age: KS2_STONE_TO_IRON_AGE_STANDOFFS,
  ks2_romans: KS2_ROMANS_STANDOFFS,
  ks2_anglo_saxons_vikings: KS2_ANGLO_SAXONS_VIKINGS_STANDOFFS,
  ks2_ancient_egypt: KS2_ANCIENT_EGYPT_STANDOFFS,
  ks2_ancient_greece: KS2_ANCIENT_GREECE_STANDOFFS,
  ks2_early_islamic_baghdad: KS2_EARLY_ISLAMIC_BAGHDAD_STANDOFFS,
  ks2_maya_civilisation: KS2_MAYA_CIVILISATION_STANDOFFS,
  ks2_crime_and_punishment: KS2_CRIME_AND_PUNISHMENT_STANDOFFS,
  ks2_kingdom_of_benin: KS2_KINGDOM_OF_BENIN_STANDOFFS,
  ks2_victorian_britain: KS2_VICTORIAN_BRITAIN_STANDOFFS,
  ks2_local_history_detective: KS2_LOCAL_HISTORY_DETECTIVE_STANDOFFS,
  ocr_persian_empire: OCR_PERSIAN_EMPIRE_STANDOFFS,
  ocr_alexander: OCR_ALEXANDER_STANDOFFS,
  ocr_foundations_of_rome: OCR_FOUNDATIONS_OF_ROME_STANDOFFS,
  ocr_cleopatra: OCR_CLEOPATRA_STANDOFFS,
  aqa_germany: AQA_GERMANY_STANDOFFS,
  aqa_america_opportunity: AQA_AMERICA_OPPORTUNITY_STANDOFFS,
  aqa_conflict_ww1: AQA_CONFLICT_WW1_STANDOFFS,
  aqa_conflict_interwar: AQA_CONFLICT_INTERWAR_STANDOFFS,
  aqa_cold_war: AQA_COLD_WAR_STANDOFFS,
  aqa_conflict_asia: AQA_CONFLICT_ASIA_STANDOFFS,
  aqa_health_people: AQA_HEALTH_PEOPLE_STANDOFFS,
  aqa_power_people: AQA_POWER_PEOPLE_STANDOFFS,
  aqa_migration_empires: AQA_MIGRATION_EMPIRES_STANDOFFS,
  aqa_elizabethan_england: AQA_ELIZABETHAN_ENGLAND_STANDOFFS,
  aqa_norman_england: AQA_NORMAN_ENGLAND_STANDOFFS,
  cie_20c_core: CIE_20C_CORE_STANDOFFS,
  cie_germany: CIE_GERMANY_STANDOFFS,
  cie_russia: CIE_RUSSIA_STANDOFFS,
  cie_usa: CIE_USA_STANDOFFS,
  cie_ww1: CIE_WW1_STANDOFFS,
  igcse_edexcel_germany: IGCSE_EDEXCEL_GERMANY_STANDOFFS,
  igcse_edexcel_cold_war: IGCSE_EDEXCEL_COLD_WAR_STANDOFFS,
  igcse_edexcel_ussr: IGCSE_EDEXCEL_USSR_STANDOFFS,
  igcse_edexcel_usa: IGCSE_EDEXCEL_USA_STANDOFFS,
  igcse_edexcel_medicine: IGCSE_EDEXCEL_MEDICINE_STANDOFFS,
  igcse_edexcel_ww1: IGCSE_EDEXCEL_WW1_STANDOFFS,
};

function normalizeStandoffPair(raw, lesson) {
  if (!raw || typeof raw !== 'object') return raw;
  if (raw.roleA && raw.roleB) return raw;
  const sideA = raw.left || raw.side_a;
  const sideB = raw.right || raw.side_b;
  if (sideA && sideB) {
    const toRole = (side, fallbackLabel) => {
      const name = side.name || side.label || fallbackLabel;
      const title = side.title || side.label || '';
      const pts = Array.isArray(side.points) ? side.points.filter(Boolean) : [];
      const objective = side.objective || (pts.length > 0 ? pts.join(' • ') : (title || name));
      const starter = side.starter || (pts[0] ? `&ldquo;The strongest evidence supports ${title || name}: ${pts[0]}&rdquo;` : `&ldquo;The evidence proves ${title || name} was decisive because...&rdquo;`);
      return {
        name,
        title,
        objective,
        starter,
        keyTerms: side.keyTerms || [],
      };
    };
    return {
      ...raw,
      title: raw.title || raw.prompt || lesson?.title || 'Historical Debate',
      subtitle: raw.subtitle || lesson?.title || '',
      roleA: toRole(sideA, 'Perspective A'),
      roleB: toRole(sideB, 'Perspective B'),
    };
  }
  return raw;
}

/**
 * Retrieves the curated Standoff duel pair for a given unit and lesson.
 * Falls back to an academically rigorous Causal / Historiographical debate if uncurated.
 */
export function getArenaStandoffPair(unitId, lessonId, lesson) {
  const normUnit = (unitId || '').toLowerCase().trim();
  const normLesson = (lessonId || '').toLowerCase().trim();

  // 1. Direct registry lookup
  const unitRegistry = ARENA_STANDOFF_REGISTRY[normUnit];
  if (unitRegistry) {
    if (unitRegistry[normLesson]) {
      return normalizeStandoffPair(unitRegistry[normLesson], lesson);
    }
    // Try matching numeric index (e.g. lesson_1 from 1)
    const numMatch = normLesson.match(/\d+/);
    if (numMatch) {
      const numKey = 'lesson_' + numMatch[0];
      if (unitRegistry[numKey]) return normalizeStandoffPair(unitRegistry[numKey], lesson);
    }
    // Try matching formatted key e.g. lesson_1_1
    const ktMatch = normLesson.match(/\d+[\._]\d+/);
    if (ktMatch) {
      const formattedKt = 'lesson_' + ktMatch[0].replace('.', '_');
      if (unitRegistry[formattedKt]) return normalizeStandoffPair(unitRegistry[formattedKt], lesson);
    }
  }

  // 2. Specialized Historiographical Ethics Fallback for sensitive units
  const isHolocaustTopic = normUnit.includes('shoah') || 
                           normUnit.includes('holocaust') || 
                           (lesson && lesson.title && lesson.title.toLowerCase().includes('shoah'));

  if (isHolocaustTopic) {
    return {
      category: 'historiographical',
      title: 'Historical Enquiry: Competing Historical Perspectives',
      subtitle: lesson?.title || 'Historical Interpretations Duel',
      roleA: {
        name: 'Historian of Structural Radicalisation & Context',
        title: 'Interpretation 1: Structural Pressures & Cumulative Process',
        objective: 'Argue that historical events developed through cumulative institutional pressures, bureaucratic actions, and escalating wartime circumstances.',
        starter: '&ldquo;The archival evidence demonstrates that this development emerged primarily from structural pressures and wartime radicalisation because...&rdquo;',
        keyTerms: ['Historical Context', 'Structural Radicalisation', 'Documentary Evidence', 'Institutional Action']
      },
      roleB: {
        name: 'Historian of Ideological Intent & Moral Agency',
        title: 'Interpretation 2: Central Ideological Intent & Human Decisions',
        objective: 'Argue that specific decisions by key individuals and unyielding ideological intent were the decisive drivers of the outcome.',
        starter: '&ldquo;That perspective overlooks the central role of ideological intent and conscious individual choices, because leaders consistently...&rdquo;',
        keyTerms: ['Ideological Driver', 'Human Agency', 'Primary Evidence', 'Intentional Decisions']
      }
    };
  }

  // 3. Robust Disciplinary Fallback (Long-Term Structural Drivers vs Short-Term Triggers)
  const lessonTitle = lesson?.title || 'Historical Turning Point';
  const cleanTitle = lessonTitle.replace(/^kt\s*\d+(\.\d+)?[:\-]?\s*/i, '').replace(/^enquiry\s*\d+[:\-]?\s*/i, '');

  return {
    title: 'Disciplinary Debate: Causal Significance',
    subtitle: cleanTitle,
    roleA: {
      name: 'Perspective 1: Long-Term Structural Drivers',
      title: 'Economic, Social & Ideological Foundations',
      objective: 'Argue that deep-rooted structural forces (economic pressures, ideological divisions, and long-term policies) made this historical outcome inevitable.',
      starter: '&ldquo;The evidence proves that long-term structural forces were the primary and decisive factor because...&rdquo;',
      keyTerms: ['Long-Term Causes', 'Economic Pressures', 'Structural Framework', 'Inevitability']
    },
    roleB: {
      name: 'Perspective 2: Short-Term Catalysts & Key Individuals',
      title: 'Crisis Turning Points & Decisive Human Agency',
      objective: 'Argue that this outcome was not inevitable, and that specific trigger crises, tactical mistakes, or decisions by individual leaders directly determined what happened.',
      starter: '&ldquo;That argument ignores the decisive turning points of human agency, because without specific decisions and trigger events...&rdquo;',
      keyTerms: ['Trigger Event', 'Decisive Individuals', 'Turning Point', 'Human Agency']
    }
  };
}
