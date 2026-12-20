/**
 * Single Source of Truth for Unit Display Titles across HistoryStep.
 * Enforces 100% uniform naming across the left sidebar, dashboard course cards,
 * active unit card, breadcrumbs, document.title, Mobile App Shell, Revision Arcade,
 * Keyword Search, Curriculum Strands, and Department Portal.
 *
 * Conventions:
 * - GCSE (Edexcel 1HI0, AQA 8145, OCR J198):
 *     sidebarTitle -> "Paper X: Title (Dates)"
 *     title        -> "Title (Dates)" (used on cards/badges that already show the paper pill)
 * - KS2 & KS3:
 *     sidebarTitle & title -> "Title (Dates)" (no redundant KS2:/KS3: prefixes or long subtitles)
 * - Typography: En-dash (–), full 4-digit years, uniform "c. " prefix, and "&".
 */

export const UNIT_TITLE_REGISTRY = {
  // =========================================================================
  // KEY STAGE 1 (INFANT PRIMARY)
  // =========================================================================
  ks1_toys_homes_seaside: {
    title: 'Toys, Homes & Seaside Holidays',
    shortTitle: 'Toys, Homes & Seaside',
    stage: 'ks1',
  },
  ks1_local_history_doorstep: {
    title: 'History on Our Doorstep (Local Clues & Royal Postboxes)',
    shortTitle: 'Local History Doorstep',
    stage: 'ks1',
  },
  ks1_castles_and_monarchs: {
    title: 'Castles, Kings & Queens (1066–Today)',
    shortTitle: 'Castles & Monarchs',
    stage: 'ks1',
  },
  ks1_great_fire_of_london: {
    title: 'The Great Fire of London (1666)',
    shortTitle: 'Great Fire of London',
    stage: 'ks1',
  },
  ks1_nurses_who_changed_history: {
    title: 'Nurses & Healers: Florence Nightingale & Mary Seacole (1854–1860)',
    shortTitle: 'Nightingale & Seacole',
    stage: 'ks1',
  },
  ks1_pioneers_flight_exploration: {
    title: 'Up, Up & Away! Pioneers of Flight & Exploration (1903–1969)',
    shortTitle: 'Pioneers of Flight',
    stage: 'ks1',
  },

  // =========================================================================
  // KEY STAGE 2 (PRIMARY — 12 UNITS)
  // =========================================================================
  ks2_stone_to_iron_age: {
    title: 'Stone Age to Iron Age (c. 800,000 BC–AD 43)',
    shortTitle: 'Stone Age to Iron Age',
    stage: 'ks2',
  },
  ks2_romans: {
    title: 'The Romans in Britain (55 BC–AD 410)',
    shortTitle: 'The Romans in Britain',
    stage: 'ks2',
  },
  ks2_anglo_saxons_vikings: {
    title: 'Anglo-Saxons & Vikings (AD 410–1066)',
    shortTitle: 'Anglo-Saxons & Vikings',
    stage: 'ks2',
  },
  ks2_victorian_britain: {
    title: 'Victorian Britain (1837–1901)',
    shortTitle: 'Victorian Britain',
    stage: 'ks2',
  },
  ks2_ww2: {
    title: 'World War II & The Home Front (1933–1945)',
    shortTitle: 'World War II & The Home Front',
    stage: 'ks2',
  },
  ks2_crime_and_punishment: {
    title: 'Crime & Punishment Through Time (AD 43–Present)',
    shortTitle: 'Crime & Punishment Through Time',
    stage: 'ks2',
  },
  ks2_local_history_detective: {
    title: 'History on Our Doorstep (Local Study)',
    shortTitle: 'History on Our Doorstep',
    stage: 'ks2',
  },
  ks2_ancient_egypt: {
    title: 'Ancient Egypt (c. 3100–30 BC)',
    shortTitle: 'Ancient Egypt',
    stage: 'ks2',
  },
  ks2_ancient_greece: {
    title: 'Ancient Greece (c. 800–146 BC)',
    shortTitle: 'Ancient Greece',
    stage: 'ks2',
  },
  ks2_early_islamic_baghdad: {
    title: 'Early Islamic Baghdad (c. AD 750–1258)',
    shortTitle: 'Early Islamic Baghdad',
    stage: 'ks2',
  },
  ks2_kingdom_of_benin: {
    title: 'The Kingdom of Benin (c. AD 900–1897)',
    shortTitle: 'The Kingdom of Benin',
    stage: 'ks2',
  },
  ks2_maya_civilisation: {
    title: 'The Ancient Maya (c. 2000 BC–AD 1500)',
    shortTitle: 'The Ancient Maya',
    stage: 'ks2',
  },

  // =========================================================================
  // KEY STAGE 3 (12 UNITS)
  // =========================================================================
  water_and_sanitation: {
    title: 'Water & Sanitation Through Time (1250–Present)',
    shortTitle: 'Water & Sanitation Through Time',
    stage: 'ks3',
  },
  medieval_england: {
    title: 'Medieval England (1066–1485)',
    shortTitle: 'Medieval England',
    stage: 'ks3',
  },
  monarchy_religion_power: {
    title: 'Crown, Church & Parliament (1517–1689)',
    shortTitle: 'Crown, Church & Parliament',
    stage: 'ks3',
  },
  first_british_empire: {
    title: 'The First British Empire: Slavery, Resistance & Abolition (1600–1838)',
    shortTitle: 'First British Empire & Abolition',
    stage: 'ks3',
  },
  industrialisation_and_empire: {
    title: 'The Industrial Revolution (1750–1872)',
    shortTitle: 'The Industrial Revolution',
    stage: 'ks3',
  },
  second_british_empire: {
    title: 'The Second British Empire & Decolonisation (1783–1965)',
    shortTitle: 'Second British Empire',
    stage: 'ks3',
  },
  australia: {
    title: 'Invasion & Survival in Australia (1770–1901)',
    shortTitle: 'Invasion & Survival in Australia',
    stage: 'ks3',
  },
  great_war: {
    title: 'Causes of the Great War (1890–1914)',
    shortTitle: 'Causes of the Great War',
    stage: 'ks3',
  },
  great_war_part2: {
    title: 'The Great War (1914–1919)',
    shortTitle: 'The Great War',
    stage: 'ks3',
  },
  interwar_ww2: {
    title: 'Interwar Dictatorships & The Second World War (1919–1945)',
    shortTitle: 'Interwar & WWII',
    stage: 'ks3',
  },
  medieval_world_connected: {
    title: 'The Medieval World Connected (c. 900–1500)',
    shortTitle: 'The Medieval World Connected',
    stage: 'ks3',
  },
  age_of_revolutions: {
    title: 'Age of Revolutions & Votes for Women (1789–1928)',
    shortTitle: 'Revolutions & Suffrage',
    stage: 'ks3',
  },
  the_shoah: {
    title: 'The Shoah (1933–1948)',
    shortTitle: 'The Shoah',
    stage: 'ks3',
  },
  cold_war: {
    title: 'The Cold War (1945–1991)',
    shortTitle: 'The Cold War',
    stage: 'ks3',
  },
  post_war_britain: {
    title: 'Rights, Protest & Post-War Britain (1900–Present)',
    shortTitle: 'Rights, Protest & Post-War Britain',
    stage: 'ks3',
  },
  us_civil_rights: {
    title: 'US Civil Rights & Global Protest (1954–1968)',
    shortTitle: 'US Civil Rights & Global Protest',
    stage: 'ks3',
  },

  // =========================================================================
  // EDEXCEL GCSE (1HI0 — 11 UNITS)
  // =========================================================================
  crime_punishment: {
    paperPrefix: 'Paper 1',
    title: 'Crime & Punishment in Britain (c. 1000–Present)',
    shortTitle: 'Crime & Punishment in Britain',
    stage: 'gcse',
    board: 'Edexcel',
  },
  edexcel_medicine: {
    paperPrefix: 'Paper 1',
    title: 'Medicine in Britain & the Western Front (c. 1250–Present)',
    shortTitle: 'Medicine in Britain',
    stage: 'gcse',
    board: 'Edexcel',
  },
  migrants_britain: {
    paperPrefix: 'Paper 1',
    title: 'Migrants in Britain & Notting Hill (c. 800–Present)',
    shortTitle: 'Migrants in Britain',
    stage: 'gcse',
    board: 'Edexcel',
  },
  warfare_british_society: {
    paperPrefix: 'Paper 1',
    title: 'Warfare and British Society & London in WWII (c. 1250–Present)',
    shortTitle: 'Warfare & British Society',
    stage: 'gcse',
    board: 'Edexcel',
  },
  anglo_saxon_norman: {
    paperPrefix: 'Paper 2',
    title: 'Anglo-Saxon & Norman England (c. 1060–1088)',
    shortTitle: 'Anglo-Saxon & Norman England',
    stage: 'gcse',
    board: 'Edexcel',
  },
  richard_and_john: {
    paperPrefix: 'Paper 2',
    title: 'King Richard I & King John (1189–1216)',
    shortTitle: 'Richard I & King John',
    stage: 'gcse',
    board: 'Edexcel',
  },
  henry_viii_ministers: {
    paperPrefix: 'Paper 2',
    title: 'Henry VIII & his Ministers (1509–1540)',
    shortTitle: 'Henry VIII & his Ministers',
    stage: 'gcse',
    board: 'Edexcel',
  },
  eee: {
    paperPrefix: 'Paper 2',
    title: 'Early Elizabethan England (1558–1588)',
    shortTitle: 'Early Elizabethan England',
    stage: 'gcse',
    board: 'Edexcel',
  },
  american_west: {
    paperPrefix: 'Paper 2',
    title: 'The American West (c. 1835–1895)',
    shortTitle: 'The American West',
    stage: 'gcse',
    board: 'Edexcel',
  },
  gcse_cold_war: {
    paperPrefix: 'Paper 2',
    title: 'Superpower Relations & the Cold War (1941–1991)',
    shortTitle: 'Superpower Relations & the Cold War',
    stage: 'gcse',
    board: 'Edexcel',
  },
  cme_new: {
    paperPrefix: 'Paper 2',
    title: 'Conflict in the Middle East (1945–1995)',
    shortTitle: 'Conflict in the Middle East',
    stage: 'gcse',
    board: 'Edexcel',
  },
  russia_soviet_union: {
    paperPrefix: 'Paper 3',
    title: 'Russia & Soviet Union (1917–1941)',
    shortTitle: 'Russia & Soviet Union',
    stage: 'gcse',
    board: 'Edexcel',
  },
  maos_china: {
    paperPrefix: 'Paper 3',
    title: 'Mao’s China (1945–1976)',
    shortTitle: 'Mao’s China',
    stage: 'gcse',
    board: 'Edexcel',
  },
  weimar_nazi_germany: {
    paperPrefix: 'Paper 3',
    title: 'Weimar & Nazi Germany (1918–1939)',
    shortTitle: 'Weimar & Nazi Germany',
    stage: 'gcse',
    board: 'Edexcel',
  },
  usa: {
    paperPrefix: 'Paper 3',
    title: 'The USA: Conflict at Home & Abroad (1954–1975)',
    shortTitle: 'The USA: Conflict at Home & Abroad',
    stage: 'gcse',
    board: 'Edexcel',
  },

  // =========================================================================
  // AQA GCSE (8145 — 4 UNITS)
  // =========================================================================
  aqa_germany: {
    paperPrefix: 'Paper 1A',
    title: 'Germany: Democracy & Dictatorship (1890–1945)',
    shortTitle: 'Germany: Democracy & Dictatorship',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_america_opportunity: {
    paperPrefix: 'Paper 1A',
    title: 'America: Opportunity & Inequality (1920–1973)',
    shortTitle: 'America: Opportunity & Inequality',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_conflict_ww1: {
    paperPrefix: 'Paper 1B',
    title: 'Conflict & Tension: First World War (1894–1918)',
    shortTitle: 'Conflict & Tension: First World War',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  cie_20c_core: {
    paperPrefix: '0470/0977 Opt B',
    title: '20th Century International Relations (1919–1989)',
    shortTitle: '20th Century Core (CIE)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  igcse_edexcel_germany: {
    paperPrefix: '4HI1/01 Opt 3',
    title: 'Germany: development of dictatorship, 1918–45',
    shortTitle: 'Germany, 1918–45 (4HI1)',
    stage: 'igcse-edexcel',
    board: 'Pearson Edexcel IGCSE',
  },
  igcse_edexcel_cold_war: {
    paperPrefix: '4HI1/01 Opt 6',
    title: 'A world divided: superpower relations, 1943–72',
    shortTitle: 'Cold War, 1943–72 (4HI1)',
    stage: 'igcse-edexcel',
    board: 'Pearson Edexcel IGCSE',
  },
  igcse_edexcel_ussr: {
    paperPrefix: '4HI1/01 Opt 5',
    title: 'Dictatorship and conflict in the USSR, 1924–53',
    shortTitle: 'USSR, 1924–53 (4HI1)',
    stage: 'igcse-edexcel',
    board: 'Pearson Edexcel IGCSE',
  },
  igcse_edexcel_usa: {
    paperPrefix: '4HI1/02 Opt A4',
    title: 'The USA, 1918–41',
    shortTitle: 'USA, 1918–41 (4HI1)',
    stage: 'igcse-edexcel',
    board: 'Pearson Edexcel IGCSE',
  },
  igcse_edexcel_medicine: {
    paperPrefix: '4HI1/02 Opt B2',
    title: 'Changes in medicine, c1848–c1948',
    shortTitle: 'Medicine, 1848–1948 (4HI1)',
    stage: 'igcse-edexcel',
    board: 'Pearson Edexcel IGCSE',
  },
  igcse_edexcel_ww1: {
    paperPrefix: '4HI1/02 Opt A1',
    title: 'The origins and course of the First World War, 1905–18',
    shortTitle: 'First World War, 1905–18 (4HI1)',
    stage: 'igcse-edexcel',
    board: 'Pearson Edexcel IGCSE',
  },
  cie_germany: {
    paperPrefix: '0470/0977 Depth B',
    title: 'Germany, 1918–45',
    shortTitle: 'Germany, 1918–45 (CIE)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  cie_russia: {
    paperPrefix: '0470/0977 Depth C',
    title: 'Russia, 1905–41',
    shortTitle: 'Russia, 1905–41 (CIE)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  cie_usa: {
    paperPrefix: '0470/0977 Depth D',
    title: 'The United States, 1919–41',
    shortTitle: 'The USA, 1919–41 (CIE)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  cie_ww1: {
    paperPrefix: '0470/0977 Depth A',
    title: 'The First World War, 1914–18',
    shortTitle: 'First World War, 1914–18 (CIE)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  aqa_conflict_interwar: {
    paperPrefix: 'Paper 1B',
    title: 'Conflict & Tension: Inter-War Years (1918–1939)',
    shortTitle: 'Conflict & Tension: Inter-War Years',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_cold_war: {
    paperPrefix: 'Paper 1B',
    title: 'Conflict & Tension: East & West (1945–1972)',
    shortTitle: 'Conflict & Tension: East & West',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_conflict_asia: {
    paperPrefix: 'Paper 1B',
    title: 'Conflict & Tension in Asia (1950–1975)',
    shortTitle: 'Conflict & Tension in Asia',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_health_people: {
    paperPrefix: 'Paper 2A',
    title: 'Britain: Health & the People (c. 1000–Present)',
    shortTitle: 'Britain: Health & the People',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_power_people: {
    paperPrefix: 'Paper 2A',
    title: 'Britain: Power & the People (c1170–Present)',
    shortTitle: 'Britain: Power & the People',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_migration_empires: {
    paperPrefix: 'Paper 2A',
    title: 'Britain: Migration, Empires & the People (c790–Present)',
    shortTitle: 'Britain: Migration, Empires & the People',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_elizabethan_england: {
    paperPrefix: 'Paper 2B',
    title: 'Elizabethan England (c. 1568–1603)',
    shortTitle: 'Elizabethan England',
    stage: 'aqa-gcse',
    board: 'AQA',
  },
  aqa_norman_england: {
    paperPrefix: 'Paper 2B',
    title: 'Norman England (c1066–c1100)',
    shortTitle: 'Norman England',
    stage: 'aqa-gcse',
    board: 'AQA',
  },

  // =========================================================================
  // OCR ANCIENT HISTORY (J198 — 4 UNITS)
  // =========================================================================
  ocr_persian_empire: {
    paperPrefix: 'Paper 1',
    title: 'The Persian Empire (559–465 BC)',
    shortTitle: 'The Persian Empire',
    stage: 'ocr-ancient',
    board: 'OCR',
  },
  ocr_alexander: {
    paperPrefix: 'Paper 1',
    title: 'Alexander the Great (356–323 BC)',
    shortTitle: 'Alexander the Great',
    stage: 'ocr-ancient',
    board: 'OCR',
  },
  ocr_foundations_of_rome: {
    paperPrefix: 'Paper 2',
    title: 'The Foundations of Rome (753–440 BC)',
    shortTitle: 'The Foundations of Rome',
    stage: 'ocr-ancient',
    board: 'OCR',
  },
  ocr_cleopatra: {
    paperPrefix: 'Paper 2',
    title: 'Cleopatra: Rome & Egypt (69–30 BC)',
    shortTitle: 'Cleopatra: Rome & Egypt',
    stage: 'ocr-ancient',
    board: 'OCR',
  },

  // =========================================================================
  // CAMBRIDGE IGCSE HISTORY (0470 / 0977 — 5 UNITS)
  // =========================================================================
  cie_20c_core: {
    paperPrefix: 'Core B',
    title: '20th Century International Relations (1919–1989)',
    shortTitle: '20th Century International Relations',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  cie_ww1: {
    paperPrefix: 'Depth A',
    title: 'The First World War (1914–1918)',
    shortTitle: 'The First World War',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  cie_germany: {
    paperPrefix: 'Depth B',
    title: 'Germany (1918–1945)',
    shortTitle: 'Germany (1918–1945)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  cie_russia: {
    paperPrefix: 'Depth C',
    title: 'Russia (1905–1941)',
    shortTitle: 'Russia (1905–1941)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },
  cie_usa: {
    paperPrefix: 'Depth D',
    title: 'The USA (1919–1941)',
    shortTitle: 'The USA (1919–1941)',
    stage: 'cie-igcse',
    board: 'Cambridge IGCSE',
  },

  // =========================================================================
  // PEARSON EDEXCEL INTERNATIONAL GCSE HISTORY (4HI1 — 6 UNITS)
  // =========================================================================
  igcse_edexcel_germany: {
    paperPrefix: 'Paper 1 · Opt 3',
    title: 'Germany: Development of Dictatorship (1918–1945)',
    shortTitle: 'Germany: Dictatorship',
    stage: 'edexcel-igcse',
    board: 'Edexcel IGCSE',
  },
  igcse_edexcel_cold_war: {
    paperPrefix: 'Paper 1 · Opt 6',
    title: 'A World Divided: Superpower Relations (1943–1972)',
    shortTitle: 'Superpower Relations',
    stage: 'edexcel-igcse',
    board: 'Edexcel IGCSE',
  },
  igcse_edexcel_ussr: {
    paperPrefix: 'Paper 1 · Opt 5',
    title: 'Dictatorship & Conflict in the USSR (1924–1953)',
    shortTitle: 'Dictatorship in the USSR',
    stage: 'edexcel-igcse',
    board: 'Edexcel IGCSE',
  },
  igcse_edexcel_usa: {
    paperPrefix: 'Paper 2 · Opt A4',
    title: 'The USA (1918–1941)',
    shortTitle: 'The USA (1918–1941)',
    stage: 'edexcel-igcse',
    board: 'Edexcel IGCSE',
  },
  igcse_edexcel_medicine: {
    paperPrefix: 'Paper 2 · Opt B2',
    title: 'Changes in Medicine (c. 1848–c. 1948)',
    shortTitle: 'Changes in Medicine',
    stage: 'edexcel-igcse',
    board: 'Edexcel IGCSE',
  },
  igcse_edexcel_ww1: {
    paperPrefix: 'Paper 2 · Opt A1',
    title: 'The Origins & Course of the First World War (1905–1918)',
    shortTitle: 'First World War (1905–1918)',
    stage: 'edexcel-igcse',
    board: 'Edexcel IGCSE',
  },
};

const UNIT_ID_ALIASES = {
  gcse_middle_east_1945_1995_new: 'cme_new',
  gcse_usa_1954_1975: 'usa',
  gcse_elizabethan_england: 'eee',
  great_war_v2: 'great_war',
};

export function resolveCanonicalUnitId(unitId) {
  const id = String(unitId || '').trim();
  return UNIT_ID_ALIASES[id] || id;
}

/**
 * Clean canonical unit title: "Title (Dates)" — zero redundant prefixes.
 * Ideal for dashboard cards, breadcrumbs, document.title, search results, and badges.
 */
export function getCanonicalUnitTitle(unitId, fallbackTitle = '') {
  const key = resolveCanonicalUnitId(unitId);
  const entry = UNIT_TITLE_REGISTRY[key];
  if (entry) return entry.title;
  if (fallbackTitle) {
    return String(fallbackTitle)
      .replace(/^(?:OCR\s+|AQA\s+|Edexcel\s+)?(?:Paper\s+\d+[A-Z]?:?|KS2:?|KS3:?|GCSE[^:]*:?)\s*/i, '')
      .trim();
  }
  return key ? key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Untitled Unit';
}

/**
 * Uniform sidebar title:
 * - GCSE (Edexcel, AQA, OCR): "Paper X: Title (Dates)"
 * - KS2 & KS3: "Title (Dates)"
 */
export function getSidebarUnitTitle(unitId, fallbackTitle = '') {
  const key = resolveCanonicalUnitId(unitId);
  const entry = UNIT_TITLE_REGISTRY[key];
  if (entry) {
    return entry.paperPrefix ? `${entry.paperPrefix}: ${entry.title}` : entry.title;
  }
  return getCanonicalUnitTitle(unitId, fallbackTitle);
}

/**
 * Compact unit title without date range (for tight breadcrumbs / chips if needed).
 */
export function getShortUnitTitle(unitId, fallbackTitle = '') {
  const key = resolveCanonicalUnitId(unitId);
  const entry = UNIT_TITLE_REGISTRY[key];
  if (entry) return entry.shortTitle || entry.title;
  return getCanonicalUnitTitle(unitId, fallbackTitle);
}

/**
 * Board-qualified GCSE title for flat cross-board selectors (e.g. Revision Arcade):
 * - GCSE: "Edexcel Paper 1: Crime & Punishment in Britain (c. 1000–Present)" or "Paper X: ..."
 * - KS2 & KS3: "Title (Dates)"
 */
export function getBoardQualifiedUnitTitle(unitId, fallbackTitle = '') {
  const key = resolveCanonicalUnitId(unitId);
  const entry = UNIT_TITLE_REGISTRY[key];
  if (entry) {
    if (entry.board && entry.paperPrefix) {
      return `${entry.board} ${entry.paperPrefix}: ${entry.title}`;
    }
    return entry.title;
  }
  return getCanonicalUnitTitle(unitId, fallbackTitle);
}
