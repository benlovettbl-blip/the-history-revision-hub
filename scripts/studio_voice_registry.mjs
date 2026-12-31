/**
 * Studio Historian Voice Registry — HistoryStep
 *
 * Defines the two permanent British Documentary Historian voices ("House Voices")
 * and deterministic per-unit voice assignments across all 18 canonical units.
 * Voice IDs are created once via `/v1beta/voices` and cached permanently in
 * `scripts/.studio_voice_ids.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const STUDIO_VOICE_CACHE_PATH = path.join(__dirname, '.studio_voice_ids.json');
const LEGACY_COURTYARD_CACHE_PATH = path.join(__dirname, '.courtyard_gemini_voice_ids.json');

export const HOUSE_VOICES = {
  male_historian: {
    key: 'male_historian',
    display_name: 'HRH British Male Historian',
    label: 'British Male Historian',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A warm documentary historian in his 50s with a classic British broadcast accent, resonant voice, crisp diction, and measured pace.',
    style: 'warm, clear, unhurried British history teacher and documentary narrator',
  },
  female_historian: {
    key: 'female_historian',
    display_name: 'HRH British Female Historian',
    label: 'British Female Historian',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A warm, authoritative British female documentary historian in her 40s with a classic BBC broadcast accent, clear articulation, engaging warmth, and measured pace.',
    style: 'warm, clear, unhurried British history teacher and documentary narrator',
  },
};

/**
 * Bespoke First World War ("Voices of the Great War") Ensemble Cast
 * Created once via `/v1beta/voices` and cached permanently in `scripts/.studio_voice_ids.json`.
 */
export const WW1_CHARACTER_VOICES = {
  ww1_british_tommy: {
    key: 'ww1_british_tommy',
    display_name: 'HRH WWI British Infantry Private',
    label: 'British Infantry Private',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A young working-class British infantry soldier in his early 20s from southern England during the First World War, natural everyday English accent, earnest, quiet, human, and reflective, as if recalling trench memories for an oral history archive.',
    style: 'earnest, grounded, reflective young working-class British soldier',
  },
  ww1_british_officer: {
    key: 'ww1_british_officer',
    display_name: 'HRH WWI Edwardian Officer & Statesman',
    label: 'Edwardian Officer & Statesman',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A crisp, authoritative Edwardian British Army officer and statesman in his 40s, classic period Received Pronunciation baritone, resonant, composed, and articulate.',
    style: 'authoritative, crisp Edwardian British officer and statesman',
  },
  ww1_german_voice: {
    key: 'ww1_german_voice',
    display_name: 'HRH WWI German Veteran & Statesman',
    label: 'German Frontline & Imperial Voice',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A German military officer and frontline veteran in his late 20s speaking fluent, clear English with a subtle, authentic German accent, measured gravitas, crisp consonants, and serious historical weight.',
    style: 'serious, measured German-accented English historical witness',
  },
  ww1_indian_sepoy: {
    key: 'ww1_indian_sepoy',
    display_name: 'HRH WWI Indian Army Sepoy',
    label: 'Indian Army Sepoy Voice',
    gender: 'male',
    language_code: 'en-IN',
    prompt:
      'A dignified North Indian soldier in his late 20s speaking clear, warm, unhurried English with a gentle, authentic Indian cadence, heartfelt, observant, and respectful, reading wartime letters home from Europe.',
    style: 'warm, dignified, heartfelt Indian soldier reading wartime letters home',
  },
  ww1_british_woman: {
    key: 'ww1_british_woman',
    display_name: 'HRH WWI British VAD Nurse & Munitionette',
    label: 'Wartime VAD Nurse & Home Front Voice',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A young English woman in her early 20s during the First World War, clear, natural British voice with quiet courage, empathy, and lived emotion.',
    style: 'earnest, empathetic young wartime British woman recalling lived experience',
  },
};

export const DOMESDAY_CHARACTER_VOICES = {
  domesday_salty_seagull: {
    key: 'domesday_salty_seagull',
    display_name: 'HRH 1086 Salty the Solent Seagull Narrator',
    label: 'Salty the Solent Seagull (Comic Guide)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A cheeky, raspy, high-energy British comic narrator with a mischievous coastal squawk and lively theatrical timing like a classic children’s history puppet host, crisp, playful, and crystal clear for 11-year-olds.',
    style: 'cheeky, raspy, mischievous British comic history guide',
  },
  domesday_reeve_odo: {
    key: 'domesday_reeve_odo',
    display_name: 'HRH 1086 Sweating Reeve Odo',
    label: 'Sweating Reeve Odo (Hampshire Reeve)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A round, flustered, high-pitched middle-aged English village reeve with a squeaky, breathless southern rural cadence, sounding nervously cheerful and comically guilty.',
    style: 'flustered, squeaky, breathless medieval village reeve',
  },
  domesday_sheriff_hugh: {
    key: 'domesday_sheriff_hugh',
    display_name: 'HRH 1086 Sheriff Hugh of Port',
    label: 'Sheriff Hugh of Port (Norman Baron)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A booming, deep-chested, swaggering Norman nobleman in his late 40s with a rich resonant bass-baritone voice, subtle aristocratic French-inflected English cadence, and triumphant theatrical authority.',
    style: 'booming, swaggering deep-voiced Norman baron',
  },
  domesday_monk_aldwin: {
    key: 'domesday_monk_aldwin',
    display_name: 'HRH 1086 Brother Aldwin Chronicler',
    label: 'Brother Aldwin (Winchester Chronicler)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'An elderly Benedictine monk chronicler in his late 70s in a quiet stone scriptorium, frail, papery, raspy British voice speaking slowly with ancient gravity and dramatic wonder.',
    style: 'elderly, papery, dramatic medieval monastery chronicler',
  },
  domesday_villager_wulf: {
    key: 'domesday_villager_wulf',
    display_name: 'HRH 1086 Fareham Villager Wulf',
    label: 'Wulf of Fareham (Sworn Villager)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A weather-beaten Hampshire coastal fisherman and villager in his mid-40s with a warm, grounded rural southern English voice, speaking with earnest honesty and urgent dignity.',
    style: 'earnest, weather-beaten rural southern English villager',
  },
  domesday_grandma_saxon: {
    key: 'domesday_grandma_saxon',
    display_name: 'HRH 1086 Grandma Eadgyth of Stubbington',
    label: 'Grandma Eadgyth (Saxon Elder)',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A sharp-witted, warm elderly English grandmother in her 70s with a gentle rural southern British accent, spirited, wise, and full of lived memory.',
    style: 'warm, spirited elderly English village grandmother',
  },
};

export const TUDOR_CHARACTER_VOICES = {
  mary_queen_of_scots: {
    key: 'mary_queen_of_scots',
    display_name: 'HRH Mary Queen of Scots (Scottish Royal)',
    label: 'Mary, Queen of Scots (Scottish Accent)',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A poised, expressive Scottish royal woman in her late 20s with an authentic, warm educated Scottish accent, dignified, regal, and quietly determined, speaking with clear period-drama theatrical gravitas.',
    style: 'regal, expressive educated Scottish royal woman in a dramatic historical film',
  },
};

export const AMERICAN_WEST_CHARACTER_VOICES = {
  aw_frontier_editor: {
    key: 'aw_frontier_editor',
    display_name: 'HRH 1849 Missouri Frontier Editor (US Heartland)',
    label: 'Frontier Newspaper Editor (19th-Century Midwestern US)',
    gender: 'male',
    language_code: 'en-US',
    prompt:
      'A weathered 19th-century American frontier newspaper editor in his late 40s from Missouri, warm Heartland Midwestern American baritone with crisp storytelling diction, grounded historical authority, and natural period grit without cartoonish cowboy exaggeration.',
    style: 'warm, weathered 19th-century Missouri frontier newspaper editor telling true history',
  },
  aw_homestead_woman: {
    key: 'aw_homestead_woman',
    display_name: 'HRH 1869 Nebraska Plains Homesteader (US Midwest)',
    label: 'Plains Homesteader (19th-Century Prairie US)',
    gender: 'female',
    language_code: 'en-US',
    prompt:
      'A resilient, warm-hearted 19th-century American homesteading woman in her mid-30s on the Nebraska plains, clear authentic Midwestern prairie American accent, practical, observant, and quietly determined.',
    style: 'warm, grounded 19th-century Midwestern American homesteading woman',
  },
  aw_lakota_narrator: {
    key: 'aw_lakota_narrator',
    display_name: 'HRH Northern Plains Lakota Documentary Narrator',
    label: 'Northern Plains Documentary Voice (Dignified US)',
    gender: 'male',
    language_code: 'en-US',
    prompt:
      'A deeply dignified, unhurried Northern Plains Native American documentary narrator in his 50s speaking clear, resonant English with a calm, authentic Dakotas Plains cadence, solemn warmth, and historical gravity—completely natural and respectful.',
    style: 'solemn, deeply dignified Northern Plains documentary historian with calm warmth',
  },
};

export const YOUTUBE_REVISION_VOICES = {
  yt_teacher_male: {
    key: 'yt_teacher_male',
    display_name: 'HRH YouTube History Teacher — Modern British',
    label: 'YouTube History Teacher (Modern British)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A seasoned, engaging UK secondary History teacher in his early 40s with a warm, modern neutral Southern British accent—never stiff or archaic RP—speaking briskly and crisply with sharp consonant clarity, natural conversational cadence, and authoritative exam-room confidence.',
    style:
      'warm, brisk, authoritative 40-year-old UK History teacher speaking clearly at a lively revision pace with sharp consonants',
  },
  yt_examiner_female: {
    key: 'yt_examiner_female',
    display_name: 'HRH YouTube Senior Examiner — Crisp British',
    label: 'YouTube Senior Examiner (Crisp British)',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A sharp, articulate UK senior History examiner in her early 40s with a clear modern neutral British accent—never archaic RP—speaking crisply and directly for high-impact 15-to-20-second exam-technique tips with clean diction and poised authority.',
    style:
      'crisp, sharp, decisive UK senior GCSE History examiner delivering an urgent mark-scheme warning',
  },
};

export const KS1_STORYTELLER_VOICES = {
  ks1_yorkshire_female: {
    key: 'ks1_yorkshire_female',
    display_name: 'HistoryStep KS1 — Clara (Warm Yorkshire Female)',
    label: 'Clara — Warm Yorkshire Storyteller',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A warm, smiling British primary-school storyteller in her late 20s with a natural, gentle Yorkshire Northern English accent—never broad caricature—speaking like a favourite CBeebies storybook presenter: bright eyes in her voice, warm musical inflection, crisp phonics-clear consonants, unhurried 105 words per minute pace for 5-to-7-year-olds, and zero patronising baby-talk.',
    style:
      'warm, smiling, expressive late-20s Yorkshire British storybook presenter reading gently at 105 WPM with crisp consonants and natural wonder for 6-year-olds',
  },
  ks1_london_male: {
    key: 'ks1_london_male',
    display_name: 'HistoryStep KS1 — Sam (Lively London Male)',
    label: 'Sam — Lively London Explorer',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A friendly, curious young British man in his mid-20s with a natural, modern warm London English accent—never posh or stiff—speaking like an enthusiastic children’s museum guide and older brother: upbeat, warm, clear enunciation for early readers aged 5 to 7, unhurried 105 words per minute pace, with lively wonder and zero lecturing tone.',
    style:
      'friendly, upbeat, curious mid-20s modern London British children’s museum guide reading clearly at 105 WPM with warm enthusiasm for 6-year-olds',
  },
  ks1_scottish_female: {
    key: 'ks1_scottish_female',
    display_name: 'HistoryStep KS1 — Isla (Musical Scottish Female)',
    label: 'Isla — Musical Scottish Storyteller',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A gentle, joyful Scottish woman in her early 30s with a clear, soft Edinburgh Scottish accent—warm, lilting musical cadence, crystal-clear consonants for 5-to-7-year-old early readers, never heavy caricature—speaking like a beloved children’s storybook narrator at an unhurried, cosy 105 words per minute with expressive warmth.',
    style:
      'warm, gentle, musical early-30s Scottish children’s storybook narrator reading at an unhurried 105 WPM with crisp phonics clarity and wonder for 6-year-olds',
  },
  ks1_story_grandad: {
    key: 'ks1_story_grandad',
    display_name: 'HistoryStep KS1 — Arthur (Twinkly Welsh-Lilt Grandad)',
    label: 'Arthur — Cosy Storytelling Grandad',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A cosy, twinkly-eyed grandfatherly storyteller in his 60s with a soft, warm Welsh-border British lilt—never stern, posh, or formal documentary—speaking softly and playfully as if sharing a fascinating true tale by the fireside with 6-year-olds, crisp clear words, unhurried 100 words per minute pace, full of kindness and gentle wonder.',
    style:
      'cosy, kind, twinkly-eyed 60s grandfatherly storyteller with a soft Welsh lilt reading a true tale gently at 100 WPM for 6-year-olds',
  },
};

export const KS1_GUEST_VOICE_ASSIGNMENTS = {
  ks1_great_fire_of_london: 'ks1_story_grandad',
  ks1_toys_homes_seaside: 'ks1_yorkshire_female',
  ks1_castles_and_monarchs: 'ks1_london_male',
  ks1_nurses_who_changed_history: 'ks1_scottish_female',
  ks1_pioneers_flight_exploration: 'ks1_scottish_female',
  ks1_local_history_doorstep: 'ks1_story_grandad',
};

export const KS2_STORYTELLER_VOICES = {
  ks2_storyteller_female: {
    key: 'ks2_storyteller_female',
    display_name: 'HRH KS2 Primary Storyteller (Female)',
    label: 'KS2 Primary Storyteller (Female)',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A warm, lively British primary-school storyteller and children’s museum guide in her early 30s with a bright, clear modern Southern British accent, expressive natural enthusiasm, crisp diction for ages 7 to 11, and zero patronising baby-talk.',
    style:
      'warm, bright, expressive British primary-school history storyteller speaking clearly at a friendly pace for 7-to-11-year-olds',
  },
  ks2_storyteller_male: {
    key: 'ks2_storyteller_male',
    display_name: 'HRH KS2 Primary Storyteller (Male)',
    label: 'KS2 Primary Storyteller (Male)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A warm, friendly British primary-school storyteller and children’s museum guide in his early 30s with an engaging modern Southern British accent, lively curiosity, clear unhurried articulation for ages 7 to 11, and zero patronising baby-talk.',
    style:
      'warm, friendly, lively British primary-school history storyteller speaking clearly at an engaging pace for 7-to-11-year-olds',
  },
};

export const HISTORYSTEP_REVISION_VOICES = {
  rev_female_modern_gb: {
    key: 'rev_female_modern_gb',
    display_name: 'HistoryStep Revision Female — Modern British (30s)',
    label: 'HistoryStep Female — Modern British (30s)',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'An engaging, sharp British woman in her early 30s with a warm, natural modern Southern British accent—never stiff or archaic RP—speaking like a favourite BBC Radio 4 podcaster and GCSE History specialist: crisp consonants, lively conversational warmth, upbeat revision pace around 155 words per minute, zero lecturing tone.',
    style:
      'lively, warm, crisp early-30s modern British history podcaster speaking at an engaging revision pace (150–160 WPM) with sharp diction and natural energy',
  },
  rev_male_northern_gb: {
    key: 'rev_male_northern_gb',
    display_name: 'HistoryStep Revision Male — Warm Northern English (30s)',
    label: 'HistoryStep Male — Warm Northern English (30s)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A warm, approachable British man in his early 30s with a natural, educated Northern English accent (soft Yorkshire/Manchester—authentic, grounded, never exaggerated or broad caricature), clear articulation, friendly authority, and brisk conversational storytelling pace around 155 words per minute.',
    style:
      'warm, grounded, lively early-30s Northern English history podcaster speaking crisply at an engaging revision pace (150–160 WPM) with natural warmth',
  },
  rev_female_scottish_gb: {
    key: 'rev_female_scottish_gb',
    display_name: 'HistoryStep Revision Female — Educated Scottish (30s)',
    label: 'HistoryStep Female — Educated Scottish (30s)',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A warm, articulate Scottish woman in her early 30s with a clear, natural educated Edinburgh/central Scottish accent—trustworthy, crisp consonants, engaging storytelling energy, never heavy caricature—speaking at a brisk, natural revision pace around 155 words per minute.',
    style:
      'warm, trustworthy, crisp early-30s educated Scottish history podcaster speaking at a lively revision pace (150–160 WPM) with clean diction',
  },
  rev_male_modern_gb: {
    key: 'rev_male_modern_gb',
    display_name: 'HistoryStep Revision Male — Modern British (30s)',
    label: 'HistoryStep Male — Modern British (30s)',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A sharp, relatable British man in his early 30s with a warm, natural modern Standard British accent—never posh or stiff—speaking like an engaging young UK history podcaster with clear articulation, brisk conversational momentum around 155 words per minute, and natural vocal variety.',
    style:
      'relatable, sharp, energetic early-30s modern British history podcaster speaking crisply at a lively revision pace (150–160 WPM)',
  },
};

export const CLASSICAL_SCHOLAR_VOICES = {
  classical_historian_female: {
    key: 'classical_historian_female',
    display_name: 'HistoryStep Classics — Lead Historian (British Female)',
    label: 'Lead Classical Historian',
    gender: 'female',
    language_code: 'en-GB',
    prompt:
      'A poised, authoritative British female Classics professor and BBC Radio 4 documentary presenter in her late 40s with a warm, educated Standard British accent — analytical, unhurried, deeply curious, crisp on Greek and Persian historical names, with calm museum-lecture gravitas and zero theatrical exaggeration.',
    style:
      'poised, warm, authoritative late-40s British Classics lecturer delivering a calm BBC Radio 4 documentary',
  },
  classical_literary_reader: {
    key: 'classical_literary_reader',
    display_name: 'HistoryStep Classics — Ancient Literary Reader (British Baritone)',
    label: 'Ancient Literary Source',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A dignified, resonant British male voice actor in his 50s with a rich, measured baritone and crisp broadcast diction — zero theatrical caricature — reading translated passages from ancient Greek historians such as Arrian, Plutarch, and Diodorus with understated literary weight and clarity.',
    style:
      'dignified, measured 50s British baritone reading translated ancient Greek historical prose with quiet clarity',
  },
  classical_epigraphic_reader: {
    key: 'classical_epigraphic_reader',
    display_name: 'HistoryStep Classics — Near Eastern Epigraphic Reader',
    label: 'Babylonian Cuneiform Chronicle',
    gender: 'male',
    language_code: 'en-GB',
    prompt:
      'A calm, austere, unhurried British-educated scholar in his early 40s with a dry, precise, quietly resonant voice — crisp consonants and measured documentary stillness — reading translated ancient Near Eastern cuneiform chronicles and stone inscriptions.',
    style:
      'calm, austere, measured scholar reading translated ancient Babylonian cuneiform chronicles with quiet precision',
  },
};

export const ALL_STUDIO_VOICES = {
  ...HOUSE_VOICES,
  ...WW1_CHARACTER_VOICES,
  ...DOMESDAY_CHARACTER_VOICES,
  ...TUDOR_CHARACTER_VOICES,
  ...AMERICAN_WEST_CHARACTER_VOICES,
  ...YOUTUBE_REVISION_VOICES,
  ...KS1_STORYTELLER_VOICES,
  ...KS2_STORYTELLER_VOICES,
  ...HISTORYSTEP_REVISION_VOICES,
  ...CLASSICAL_SCHOLAR_VOICES,
};

/**
 * Deterministic Unit-to-Voice Assignments (Alternating across GCSE, KS3 & KS2;
 * 100% consistent within each unit).
 */
export const UNIT_VOICE_ASSIGNMENTS = {
  // GCSE Units
  cme_new: 'male_historian',
  eee: 'female_historian',
  weimar_nazi_germany: 'male_historian',
  russia_soviet_union: 'female_historian',
  maos_china: 'male_historian',
  edexcel_medicine: 'female_historian',
  cold_war: 'male_historian',
  gcse_cold_war: 'male_historian',
  usa: 'female_historian',
  crime_punishment: 'male_historian',
  migrants_britain: 'female_historian',
  warfare_british_society: 'male_historian',
  american_west: 'male_historian',
  spain_new_world: 'female_historian',
  british_america: 'male_historian',
  anglo_saxon_norman: 'female_historian',
  henry_viii_ministers: 'male_historian',
  richard_and_john: 'female_historian',
  aqa_germany: 'female_historian',
  aqa_america_opportunity: 'female_historian',
  aqa_conflict_ww1: 'female_historian',
  aqa_conflict_interwar: 'male_historian',
  aqa_cold_war: 'male_historian',
  aqa_conflict_asia: 'female_historian',
  aqa_health_people: 'female_historian',
  aqa_elizabethan_england: 'male_historian',
  aqa_norman_england: 'male_historian',
  aqa_power_people: 'male_historian',
  aqa_migration_empires: 'female_historian',
  ocr_persian_empire: 'male_historian',
  ocr_alexander: 'female_historian',
  ocr_foundations_of_rome: 'male_historian',
  ocr_cleopatra: 'female_historian',
  cie_20c_core: 'female_historian',
  cie_germany: 'male_historian',
  cie_russia: 'female_historian',
  cie_usa: 'male_historian',
  cie_ww1: 'female_historian',
  igcse_edexcel_germany: 'male_historian',
  igcse_edexcel_cold_war: 'female_historian',
  igcse_edexcel_ussr: 'male_historian',
  igcse_edexcel_usa: 'female_historian',
  igcse_edexcel_medicine: 'male_historian',
  igcse_edexcel_ww1: 'female_historian',

  // KS3 & KS2 Units
  pre_1066_britain: 'female_historian',
  medieval_england: 'female_historian',
  medieval_lives_and_wars: 'male_historian',
  monarchy_religion_power: 'male_historian',
  first_british_empire: 'female_historian',
  water_and_sanitation: 'male_historian',
  industrialisation_and_empire: 'female_historian',
  second_british_empire: 'male_historian',
  australia: 'female_historian',
  great_war: 'male_historian',
  great_war_part2: 'male_historian',
  the_shoah: 'female_historian',
  post_war_britain: 'female_historian',
  interwar_ww2: 'male_historian',
  medieval_world_connected: 'female_historian',
  ks3_migration_britain: 'male_historian',
  stuarts_civil_war: 'female_historian',
  early_modern_empires: 'male_historian',
  ks3_local_history_detective: 'male_historian',
  age_of_revolutions: 'female_historian',
  us_civil_rights: 'male_historian',
  russia_china_revolutions: 'female_historian',
  ks2_stone_to_iron_age: 'male_historian',
  ks2_ancient_egypt: 'female_historian',
  ks2_ancient_greece: 'male_historian',
  ks2_romans: 'female_historian',
  ks2_anglo_saxons_vikings: 'male_historian',
  ks2_early_islamic_baghdad: 'female_historian',
  ks2_maya_civilisation: 'male_historian',
  ks2_kingdom_of_benin: 'male_historian',
  ks2_victorian_britain: 'female_historian',
  ks2_crime_and_punishment: 'female_historian',
  ks2_local_history_detective: 'male_historian',
  ks2_ww2: 'female_historian',

  // KS1 Units (4-Voice UK Storyteller Rotation)
  ks1_great_fire_of_london: 'ks1_london_male',
  ks1_toys_homes_seaside: 'ks1_story_grandad',
  ks1_castles_and_monarchs: 'ks1_scottish_female',
  ks1_nurses_who_changed_history: 'ks1_yorkshire_female',
  ks1_pioneers_flight_exploration: 'ks1_london_male',
  ks1_local_history_doorstep: 'ks1_yorkshire_female',
};

export const KS2_LESSON_VOICE_ASSIGNMENTS = {
  ks2_stone_to_iron_age: 'ks2_storyteller_male',
  ks2_ancient_greece: 'ks2_storyteller_male',
  ks2_anglo_saxons_vikings: 'ks2_storyteller_male',
  ks2_maya_civilisation: 'ks2_storyteller_male',
  ks2_kingdom_of_benin: 'ks2_storyteller_male',
  ks2_local_history_detective: 'ks2_storyteller_male',
  ks2_ancient_egypt: 'ks2_storyteller_female',
  ks2_romans: 'ks2_storyteller_female',
  ks2_early_islamic_baghdad: 'ks2_storyteller_female',
  ks2_victorian_britain: 'ks2_storyteller_female',
  ks2_crime_and_punishment: 'ks2_storyteller_female',
  ks2_ww2: 'ks2_storyteller_female',
};

export function getUnitVoicePersona(unitId) {
  const voiceKey = UNIT_VOICE_ASSIGNMENTS[unitId] || 'male_historian';
  return ALL_STUDIO_VOICES[voiceKey] || HOUSE_VOICES.male_historian;
}

export function getUnitLessonVoicePersona(unitId) {
  const voiceKey =
    KS2_LESSON_VOICE_ASSIGNMENTS[unitId] || UNIT_VOICE_ASSIGNMENTS[unitId] || 'male_historian';
  return ALL_STUDIO_VOICES[voiceKey] || HOUSE_VOICES.male_historian;
}

export function resolveGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const envName of ['.env.local', '.env']) {
    const p = path.join(ROOT, envName);
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/^GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
      if (m) return m[1].trim();
    }
  }
  return null;
}

export function loadVoiceCache() {
  let cache = {};
  if (fs.existsSync(STUDIO_VOICE_CACHE_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(STUDIO_VOICE_CACHE_PATH, 'utf8'));
    } catch (_) {}
  }
  if (!cache.male_historian && fs.existsSync(LEGACY_COURTYARD_CACHE_PATH)) {
    try {
      const legacy = JSON.parse(fs.readFileSync(LEGACY_COURTYARD_CACHE_PATH, 'utf8'));
      if (legacy.narrator) {
        cache.male_historian = legacy.narrator;
        fs.writeFileSync(STUDIO_VOICE_CACHE_PATH, JSON.stringify(cache, null, 2) + '\n', 'utf8');
      }
    } catch (_) {}
  }
  return cache;
}

export async function ensureHouseVoiceId(apiKey, voiceKey) {
  const persona = ALL_STUDIO_VOICES[voiceKey];
  if (!persona) throw new Error(`Unknown studio voice key: ${voiceKey}`);

  const cache = loadVoiceCache();
  if (cache[voiceKey]) return cache[voiceKey];

  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/voices', {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      store: true,
      voice: {
        model: 'gemini-3.8-flash-tts',
        type: 'prompted',
        display_name: persona.display_name,
        gender: persona.gender,
        language_code: persona.language_code,
        prompted: { input: persona.prompt },
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`CreateVoice (${voiceKey}) failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  cache[voiceKey] = data.id;
  fs.writeFileSync(STUDIO_VOICE_CACHE_PATH, JSON.stringify(cache, null, 2) + '\n', 'utf8');
  return data.id;
}
