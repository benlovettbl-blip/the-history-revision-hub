/**
 * src/engine/mobile_exam_adapter.js
 *
 * Exam Trainer Data Adapter for GCSE (9–1) History (Edexcel 1HI0, AQA 8145, OCR J198).
 * Normalizes canonical lesson exam questions and unseen mock bank items into
 * Key Topic directories, tariff-matched "Try It" configurations, segmented Grade 9
 * WAGOLLs, and real lower-band "Spot the Cap" diagnostics (zero fabricated prose).
 */

import { ensureUnitLoaded } from '../storage.js';
import {
  getCanonicalGcsePaperCode,
} from './lesson_exam_practice_panel.js';
import { normalizeLessonExamPractice } from './exam_practice_adapter.js';
import { buildBoardExaminerDrillOverride } from './examiner_cap_rules.js';
import { formatMultiPartExamStemPlain } from './exam_stem_formatter.js';
import { ensureAqaMockBank, ensureCieMockBank, ensureOcrMockBank } from './mock_exam_bank_data.js';

const STORAGE_PINNED_UNITS = 'hh_pinned_units';

export const GCSE_EXAM_COURSES = [
  {
    id: 'cme_new',
    pillLabel: 'Middle East',
    shortTitle: 'Conflict in the Middle East',
    fullTitle: 'Conflict in the Middle East, 1945–95',
    paperLabel: 'Paper 2 · Period Study',
    optionCode: 'Option P5 (1HI0/P5)',
  },
  {
    id: 'migrants_britain',
    pillLabel: 'Migrants',
    shortTitle: 'Migrants in Britain',
    fullTitle: 'Migrants in Britain, c800–present & Notting Hill, c1948–c1970',
    paperLabel: 'Paper 1 · Thematic & Historic Env.',
    optionCode: 'Option 13 (1HI0/13)',
  },
  {
    id: 'warfare_british_society',
    pillLabel: 'Warfare',
    shortTitle: 'Warfare & British Society',
    fullTitle: 'Warfare and British society, c1250–present & London in WWII, 1939–45',
    paperLabel: 'Paper 1 · Thematic & Historic Env.',
    optionCode: 'Option 12 (1HI0/12)',
  },
  {
    id: 'crime_punishment',
    pillLabel: 'Crime & Punishment',
    shortTitle: 'Crime & Punishment in Britain',
    fullTitle: 'Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900',
    paperLabel: 'Paper 1 · Thematic & Historic Environment',
    optionCode: 'Option 10 (1HI0/10)',
  },
  {
    id: 'edexcel_medicine',
    pillLabel: 'Medicine',
    shortTitle: 'Medicine Through Time',
    fullTitle: 'Medicine Through Time, c.1250–Present',
    paperLabel: 'Paper 1 · Thematic & Historic Environment',
    optionCode: 'Option 11 (1HI0/11)',
  },
  {
    id: 'russia_soviet_union',
    pillLabel: 'Russia 1917–41',
    shortTitle: 'Russia & Soviet Union',
    fullTitle: 'Russia and the Soviet Union, 1917–41',
    paperLabel: 'Paper 3 · Modern Depth Study',
    optionCode: 'Option 30 (1HI0/30)',
  },
  {
    id: 'maos_china',
    pillLabel: 'Mao’s China',
    shortTitle: 'Mao’s China',
    fullTitle: 'Mao’s China, 1945–76',
    paperLabel: 'Paper 3 · Modern Depth Study',
    optionCode: 'Option 32 (1HI0/32)',
  },
  {
    id: 'weimar_nazi_germany',
    pillLabel: 'Weimar',
    shortTitle: 'Weimar & Nazi Germany',
    fullTitle: 'Weimar & Nazi Germany, 1918–39',
    paperLabel: 'Paper 3 · Modern Depth Study',
    optionCode: 'Option 31 (1HI0/31)',
  },
  {
    id: 'spain_new_world',
    pillLabel: 'Spain & New World',
    shortTitle: 'Spain and the ‘New World’',
    fullTitle: 'Spain and the ‘New World’, c1490–c1555',
    paperLabel: 'Paper 2 · Period Study',
    optionCode: 'Option P1 (1HI0/P1)',
  },
  {
    id: 'british_america',
    pillLabel: 'British America',
    shortTitle: 'British America, 1713–83',
    fullTitle: 'British America, 1713–83: empire and revolution',
    paperLabel: 'Paper 2 · Period Study',
    optionCode: 'Option P2 (1HI0/P2)',
  },
  {
    id: 'american_west',
    pillLabel: 'American West',
    shortTitle: 'The American West',
    fullTitle: 'The American West, c1835–c1895',
    paperLabel: 'Paper 2 · Period Study',
  },
  {
    id: 'gcse_cold_war',
    pillLabel: 'Cold War',
    shortTitle: 'Superpower Relations & Cold War',
    fullTitle: 'Superpower Relations & the Cold War, 1941–91',
    paperLabel: 'Paper 2 · Period Study',
    optionCode: 'Option P4 (1HI0/P4)',
  },
  {
    id: 'anglo_saxon_norman',
    pillLabel: 'Norman England',
    shortTitle: 'Anglo-Saxon & Norman England',
    fullTitle: 'Anglo-Saxon and Norman England, c1060–88',
    paperLabel: 'Paper 2 · British Depth Study',
    optionCode: 'Option B1 (1HI0/B1)',
  },
  {
    id: 'richard_and_john',
    pillLabel: 'Richard & John',
    shortTitle: 'Richard I & King John',
    fullTitle: 'The reigns of King Richard I and King John, 1189–1216',
    paperLabel: 'Paper 2 · British Depth Study',
    optionCode: 'Option B2 (1HI0/B2)',
  },
  {
    id: 'henry_viii_ministers',
    pillLabel: 'Henry VIII',
    shortTitle: 'Henry VIII & his Ministers',
    fullTitle: 'Henry VIII and his Ministers, 1509–40',
    paperLabel: 'Paper 2 · British Depth Study',
    optionCode: 'Option B3 (1HI0/B3)',
  },
  {
    id: 'eee',
    pillLabel: 'Elizabeth',
    shortTitle: 'Early Elizabethan England',
    fullTitle: 'Early Elizabethan England, 1558–88',
    paperLabel: 'Paper 2 · British Depth Study',
    optionCode: 'Option B4 (1HI0/B4)',
  },
  {
    id: 'usa',
    pillLabel: 'USA',
    shortTitle: 'USA: Conflict at Home & Abroad',
    fullTitle: 'USA: Conflict at Home & Abroad, 1954–75',
    paperLabel: 'Paper 3 · Modern Depth Study',
    optionCode: 'Option 33 (1HI0/33)',
  },
  {
    id: 'ocr_persian_empire',
    pillLabel: 'Persia (OCR)',
    shortTitle: 'The Persian Empire, 559–465 BC',
    fullTitle: 'The Persian Empire, 559–465 BC (OCR J198/01)',
    paperLabel: 'OCR J198/01 · Sec A Period Study',
    optionCode: 'J198/01 Sec A (60m incl. 5 SPaG)',
    examBoard: 'OCR_J198',
  },
  {
    id: 'ocr_alexander',
    pillLabel: 'Alexander (OCR)',
    shortTitle: 'Alexander the Great, 356–323 BC',
    fullTitle: 'Alexander the Great, 356–323 BC (OCR J198/01)',
    paperLabel: 'OCR J198/01 · Sec D Depth Study',
    optionCode: 'J198/01 Sec D (45m · Set Sources)',
    examBoard: 'OCR_J198',
  },
  {
    id: 'ocr_foundations_of_rome',
    pillLabel: 'Origins of Rome (OCR)',
    shortTitle: 'Foundations of Rome, 753–440 BC',
    fullTitle: 'Foundations of Rome: Kingship to Republic, 753–440 BC (OCR J198/02)',
    paperLabel: 'OCR J198/02 · Sec A Period Study',
    optionCode: 'J198/02 Sec A (60m incl. 5 SPaG)',
    examBoard: 'OCR_J198',
  },
  {
    id: 'ocr_cleopatra',
    pillLabel: 'Cleopatra (OCR)',
    shortTitle: 'Cleopatra: Rome & Egypt, 69–30 BC',
    fullTitle: 'Cleopatra: Rome and Egypt, 69–30 BC (OCR J198/02)',
    paperLabel: 'OCR J198/02 · Sec C Depth Study',
    optionCode: 'J198/02 Sec C (45m · Set Sources)',
    examBoard: 'OCR_J198',
  },
  {
    id: 'aqa_germany',
    pillLabel: 'Germany 1890–1945',
    shortTitle: 'Germany, 1890–1945: Democracy & Dictatorship',
    fullTitle: 'Germany, 1890–1945: Democracy and dictatorship',
    paperLabel: 'AQA 8145/1A/B · Paper 1 Sec A Period Study',
    optionCode: '40m (0 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_america_opportunity',
    pillLabel: 'America 1920–73',
    shortTitle: 'America, 1920–1973: Opportunity & Inequality',
    fullTitle: 'America, 1920–1973: Opportunity and inequality',
    paperLabel: 'AQA 8145/1A/D · Paper 1 Sec A Period Study',
    optionCode: '40m (0 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_conflict_ww1',
    pillLabel: 'WWI 1894–1918',
    shortTitle: 'Conflict & Tension: First World War, 1894–1918',
    fullTitle: 'Conflict and tension: The First World War, 1894–1918',
    paperLabel: 'AQA 8145/1B/A · Paper 1 Sec B Wider World Depth',
    optionCode: '44m (inc. 4 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_conflict_interwar',
    pillLabel: 'Inter-War 1918–39',
    shortTitle: 'Conflict & Tension: Inter-War Years, 1918–39',
    fullTitle: 'Conflict and tension: The inter-war years, 1918–1939',
    paperLabel: 'AQA 8145/1B/B · Paper 1 Sec B Wider World Depth',
    optionCode: '44m (inc. 4 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_cold_war',
    pillLabel: 'Cold War 1945–72',
    shortTitle: 'Conflict & Tension between East and West, 1945–72',
    fullTitle: 'Conflict and tension between East and West, 1945–1972',
    paperLabel: 'AQA 8145/1B/C · Paper 1 Sec B Wider World Depth',
    optionCode: '44m (inc. 4 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_conflict_asia',
    pillLabel: 'Asia 1950–75',
    shortTitle: 'Conflict & Tension in Asia, 1950–75',
    fullTitle: 'Conflict and tension in Asia, 1950–1975',
    paperLabel: 'AQA 8145/1B/D · Paper 1 Sec B Wider World Depth',
    optionCode: '44m (inc. 4 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_health_people',
    pillLabel: 'Health & People',
    shortTitle: 'Britain: Health and the People, c1000–Present',
    fullTitle: 'Britain: Health and the people: c1000 to the present day',
    paperLabel: 'AQA 8145/2A/A · Paper 2 Sec A Thematic Study',
    optionCode: '44m (inc. 4 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_power_people',
    pillLabel: 'Power & People',
    shortTitle: 'Britain: Power and the People, c1170–Present',
    fullTitle: 'Britain: Power and the people: c1170 to the present day',
    paperLabel: 'AQA 8145/2A/B · Paper 2 Sec A Thematic Study',
    optionCode: '44m (inc. 4 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_migration_empires',
    pillLabel: 'Migration & Empires',
    shortTitle: 'Britain: Migration, Empires and the People, c790–Present',
    fullTitle: 'Britain: Migration, empires and the people: c790 to the present day',
    paperLabel: 'AQA 8145/2A/C · Paper 2 Sec A Thematic Study',
    optionCode: '44m (inc. 4 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_elizabethan_england',
    pillLabel: 'Elizabethan (AQA)',
    shortTitle: 'Elizabethan England, c1568–1603',
    fullTitle: 'Elizabethan England, c1568–1603',
    paperLabel: 'AQA 8145/2B/C · Paper 2 Sec B British Depth',
    optionCode: '40m (0 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'aqa_norman_england',
    pillLabel: 'Norman England (AQA)',
    shortTitle: 'Norman England, c1066–c1100',
    fullTitle: 'Norman England, c1066–c1100',
    paperLabel: 'AQA 8145/2B/A · Paper 2 Sec B British Depth',
    optionCode: '40m (0 SPaG · 60 mins)',
    examBoard: 'AQA_8145',
  },
  {
    id: 'cie_20c_core',
    pillLabel: '20th C. Core (CIE)',
    shortTitle: '20th Century International Relations, 1919–89',
    fullTitle: '20th Century International Relations, 1919–1989',
    paperLabel: 'CIE 0470/0977 · Core Option B (P1 & P2)',
    optionCode: 'P1 60m + P2 40m (0 SPaG)',
    examBoard: 'CIE_0470',
  },
  {
    id: 'cie_germany',
    pillLabel: 'Germany 1918–45 (CIE)',
    shortTitle: 'Germany, 1918–45',
    fullTitle: 'Depth Study B: Germany, 1918–45',
    paperLabel: 'CIE 0470/0977 · Depth Study B (P1 & P4)',
    optionCode: 'P1 Sec B 20m + P4 40m (0 SPaG)',
    examBoard: 'CIE_0470',
  },
  {
    id: 'cie_russia',
    pillLabel: 'Russia 1905–41 (CIE)',
    shortTitle: 'Russia, 1905–41',
    fullTitle: 'Depth Study C: Russia, 1905–41',
    paperLabel: 'CIE 0470/0977 · Depth Study C (P1 & P4)',
    optionCode: 'P1 Sec B 20m + P4 40m (0 SPaG)',
    examBoard: 'CIE_0470',
  },
  {
    id: 'cie_usa',
    pillLabel: 'USA 1919–41 (CIE)',
    shortTitle: 'The United States, 1919–41',
    fullTitle: 'Depth Study D: The United States, 1919–41',
    paperLabel: 'CIE 0470/0977 · Depth Study D (P1 & P4)',
    optionCode: 'P1 Sec B 20m + P4 40m (0 SPaG)',
    examBoard: 'CIE_0470',
  },
  {
    id: 'cie_ww1',
    pillLabel: 'First World War (CIE)',
    shortTitle: 'The First World War, 1914–18',
    fullTitle: 'Depth Study A: The First World War, 1914–18',
    paperLabel: 'CIE 0470/0977 · Depth Study A (P1 & P4)',
    optionCode: 'P1 Sec B 20m + P4 40m (0 SPaG)',
    examBoard: 'CIE_0470',
  },
  {
    id: 'igcse_edexcel_germany',
    pillLabel: 'Germany 1918–45 (4HI1)',
    shortTitle: 'Germany, 1918–45',
    fullTitle: 'Germany: development of dictatorship, 1918–45',
    paperLabel: 'Edexcel 4HI1/01 · Paper 1 Depth Study (Opt 3)',
    optionCode: '30m (0 SPaG · 45 mins)',
    examBoard: 'EDEXCEL_4HI1',
  },
  {
    id: 'igcse_edexcel_cold_war',
    pillLabel: 'Cold War 1943–72 (4HI1)',
    shortTitle: 'Cold War, 1943–72',
    fullTitle: 'A world divided: superpower relations, 1943–72',
    paperLabel: 'Edexcel 4HI1/01 · Paper 1 Depth Study (Opt 6)',
    optionCode: '30m (0 SPaG · 45 mins)',
    examBoard: 'EDEXCEL_4HI1',
  },
  {
    id: 'igcse_edexcel_ussr',
    pillLabel: 'USSR 1924–53 (4HI1)',
    shortTitle: 'The USSR, 1924–53',
    fullTitle: 'Dictatorship and conflict in the USSR, 1924–53',
    paperLabel: 'Edexcel 4HI1/01 · Paper 1 Depth Study (Opt 5)',
    optionCode: '30m (0 SPaG · 45 mins)',
    examBoard: 'EDEXCEL_4HI1',
  },
  {
    id: 'igcse_edexcel_usa',
    pillLabel: 'USA 1918–41 (4HI1)',
    shortTitle: 'The USA, 1918–41',
    fullTitle: 'The USA, 1918–41',
    paperLabel: 'Edexcel 4HI1/02 · Paper 2A Investigation (Opt A3)',
    optionCode: '30m (0 SPaG · 45 mins)',
    examBoard: 'EDEXCEL_4HI1',
  },
  {
    id: 'igcse_edexcel_medicine',
    pillLabel: 'Medicine 1848–1948 (4HI1)',
    shortTitle: 'Changes in medicine, c1848–c1948',
    fullTitle: 'Changes in medicine, c1848–c1948',
    paperLabel: 'Edexcel 4HI1/02 · Paper 2B Breadth Study (Opt B2)',
    optionCode: '30m (0 SPaG · 45 mins)',
    examBoard: 'EDEXCEL_4HI1',
  },
  {
    id: 'igcse_edexcel_ww1',
    pillLabel: 'WW1 1905–18 (4HI1)',
    shortTitle: 'First World War, 1905–18',
    fullTitle: 'The origins and course of the First World War, 1905–18',
    paperLabel: 'Edexcel 4HI1/02 · Paper 2A Investigation (Opt A1)',
    optionCode: '30m (0 SPaG · 45 mins)',
    examBoard: 'EDEXCEL_4HI1',
  },
];

export const TARIFF_FILTERS = [
  { key: 'all', label: 'All' },
  { key: '4m', label: '4m' },
  { key: '5m', label: '5m' },
  { key: '6m', label: '6m' },
  { key: '8m', label: '8m' },
  { key: '10m', label: '10m' },
  { key: '12m', label: '12m' },
  { key: '15m', label: '15m' },
  { key: '16m', label: '16m' },
  { key: '20m', label: '20m' },
  { key: '25m', label: '25m' },
];

const GCSE_COURSE_MAP = new Map(GCSE_EXAM_COURSES.map((c) => [c.id, c]));

const GCSE_UNIT_ALIASES = {
  gcse_middle_east_1945_1995_new: 'cme_new',
  gcse_middle_east_1945_1995: 'cme_new',
  middle_east: 'cme_new',
  medicine: 'edexcel_medicine',
  medicine_through_time: 'edexcel_medicine',
  gcse_crime_punishment: 'crime_punishment',
  crime_and_punishment: 'crime_punishment',
  whitechapel: 'crime_punishment',
  migrants: 'migrants_britain',
  notting_hill: 'migrants_britain',
  warfare: 'warfare_british_society',
  warfare_through_time: 'warfare_british_society',
  london_blitz: 'warfare_british_society',
  weimar: 'weimar_nazi_germany',
  germany: 'weimar_nazi_germany',
  russia: 'russia_soviet_union',
  russia_soviet: 'russia_soviet_union',
  china: 'maos_china',
  mao: 'maos_china',
  gcse_elizabethan_england: 'eee',
  elizabethan_england: 'eee',
  elizabeth: 'eee',
  gcse_usa_1954_1975: 'usa',
  gcse_usa: 'usa',
};

const CANONICAL_KT_TITLES = {
  cme_new: {
    KT1: 'The Birth of Israel, 1945–57',
    KT2: 'Escalating Conflict, 1957–73',
    KT3: 'Attempts at Peace, 1973–95',
  },
  migrants_britain: {
    KT1: 'Migration in Medieval England, c800–c1500',
    KT2: 'Migration in Early Modern England, c1500–c1700',
    KT3: 'Migration in 18th- & 19th-Century Britain, c1700–c1900',
    KT4: 'Migration in Modern Britain, c1900–present',
    KT5: 'Historic Environment: Notting Hill, c1948–c1970',
  },
  warfare_british_society: {
    KT1: 'Warfare and English Society, c1250–c1500',
    KT2: 'Warfare and English Society, c1500–c1700',
    KT3: 'Warfare and British Society, c1700–c1900',
    KT4: 'Warfare and British Society, c1900–present',
    KT5: 'Historic Environment: London and the Second World War, 1939–45',
  },
  crime_punishment: {
    KT1: 'Crime & Punishment in Medieval England, c1000–c1500',
    KT2: 'Crime & Punishment in Early Modern England, c1500–c1700',
    KT3: 'Crime & Punishment in 18th & 19th-Century Britain, c1700–c1900',
    KT4: 'Crime & Punishment in Modern Britain, c1900–Present',
    KT5: 'Whitechapel, c1870–c1900: Crime, Policing & the Inner City',
  },
  edexcel_medicine: {
    KT1: 'Medicine in Medieval England, c.1250–c.1500',
    KT2: 'The Medical Renaissance in England, c.1500–c.1700',
    KT3: 'Medicine in 18th & 19th-Century Britain, c.1700–c.1900',
    KT4: 'Medicine in Modern Britain, c.1900–Present',
    KT5: 'The British Sector of the Western Front, 1914–18',
  },
  russia_soviet_union: {
    KT1: 'The Revolutions of 1917',
    KT2: 'The Bolsheviks in Power, 1917–24',
    KT3: 'Stalin in Power, 1924–41',
    KT4: 'Economy and Society, 1924–41',
  },
  maos_china: {
    KT1: 'Establishing Communist Rule, 1945–57',
    KT2: 'Agriculture and Industry, 1949–65',
    KT3: 'The Cultural Revolution and Its Aftermath, 1966–76',
    KT4: 'Social and Cultural Changes, 1949–76',
  },
  weimar_nazi_germany: {
    KT1: 'The Weimar Republic, 1918–29',
    KT2: 'Hitler’s Rise to Power, 1919–33',
    KT3: 'Nazi Control & Dictatorship, 1933–39',
    KT4: 'Life in Nazi Germany, 1933–39',
  },
  spain_new_world: {
    KT1: 'Spain and the ‘New World’, c1490–1512',
    KT2: 'The Conquistadors, 1511–1528',
    KT3: 'The Spanish Empire, 1528–c1555',
  },
  british_america: {
    KT1: 'British settlement in North America, 1713–41',
    KT2: 'A disrupted society, 1742–64',
    KT3: 'The loss of an empire, 1765–83',
  },
  american_west: {
    KT1: 'Early Settlement of the West, c1835–c1862',
    KT2: 'Development of the Plains, c1862–c1876',
    KT3: 'Later Developments in the West, c1876–c1895',
  },
  cie_20c_core: {
    KT1: 'Peace Treaties After World War One, 1919–23',
    KT2: 'The League of Nations, 1920–39',
    KT3: 'The Collapse of International Peace, 1933–39',
    KT4: 'Origins of the Cold War, 1945–49',
    KT5: 'US Containment of Communism, 1950–75',
    KT6: 'Soviet Control Over Eastern Europe, 1948–89',
  },
  cie_germany: {
    KT1: 'Focus 1: Weimar Republic (1918–29)',
    KT2: 'Focus 2: Hitler’s Rise to Power (1919–33)',
    KT3: 'Focus 3: Nazi Control & Dictatorship (1933–39)',
    KT4: 'Focus 4: Life in Nazi Germany & WWII (1933–45)',
  },
  igcse_edexcel_germany: {
    KT1: 'KT1: Establishment of Weimar & Early Problems (1918–23)',
    KT2: 'KT2: The Recovery of Germany (1924–29)',
    KT3: 'KT3: Rise of Hitler & the Nazis to Jan 1933',
    KT4: 'KT4: Nazi Germany (1933–39)',
    KT5: 'KT5: Germany & Occupied Territories in WWII (1939–45)',
  },
  igcse_edexcel_cold_war: {
    KT1: 'KT1: Reasons for the Cold War (1943–45)',
    KT2: 'KT2: Early Developments in the Cold War (1945–49)',
    KT3: 'KT3: The Cold War in the 1950s (1949–58)',
    KT4: 'KT4: Three Crises: Berlin, Cuba & Czechoslovakia (1958–68)',
    KT5: 'KT5: The Thaw & Moves Towards Détente (1963–72)',
  },
  igcse_edexcel_ussr: {
    KT1: 'KT1: The leadership struggle, 1924–29',
    KT2: 'KT2: Five-Year Plans and collectivisation',
    KT3: 'KT3: Purges, show trials, and cult of Stalin',
    KT4: 'KT4: Life in the Soviet Union, 1924–41',
    KT5: 'KT5: The Second World War and after, 1941–53',
  },
  igcse_edexcel_usa: {
    KT1: 'KT1: The Roaring Twenties',
    KT2: 'KT2: Increased social tensions in the 1920s',
    KT3: 'KT3: The USA in Depression, 1929–33',
    KT4: 'KT4: Roosevelt and the New Deal, 1933–41',
    KT5: 'KT5: Opposition to the New Deal',
  },
  igcse_edexcel_medicine: {
    KT1: 'KT1: Progress in the mid-nineteenth century',
    KT2: 'KT2: Discovery and development, 1860–75',
    KT3: 'KT3: Accelerating change, 1875–1905',
    KT4: 'KT4: Government action and war, 1905–20',
    KT5: 'KT5: Advances in medicine, surgery, and public health, 1920–48',
  },
  igcse_edexcel_ww1: {
    KT1: 'KT1: The alliance system and international rivalry, 1905–14',
    KT2: 'KT2: The growth of tension in Europe, 1905–14',
    KT3: 'KT3: The Schlieffen Plan and outbreak of war',
    KT4: 'KT4: The course of the war on land and sea',
    KT5: 'KT5: The defeat of Germany',
  },
  cie_russia: {
    KT1: 'Focus 1: Tsarist Collapse & 1917 Revolutions (1905–17)',
    KT2: 'Focus 2: Bolshevik Consolidation & Civil War (1917–24)',
    KT3: 'Focus 3: Stalin’s Rise & Totalitarian State (1924–39)',
    KT4: 'Focus 4: Economic Transformation & Life (1928–41)',
  },
  cie_usa: {
    KT1: 'Focus 1: Economic Boom in the 1920s (1919–29)',
    KT2: 'Focus 2: Society, Prohibition & Intolerance (1919–29)',
    KT3: 'Focus 3: Wall Street Crash & Great Depression (1929–33)',
    KT4: 'Focus 4: Roosevelt & the New Deal (1933–41)',
  },
  cie_ww1: {
    KT1: 'Focus 1: Western Front Stalemate (1914–17)',
    KT2: 'Focus 2: Other Fronts & Global War (1914–18)',
    KT3: 'Focus 3: Home Fronts & Propaganda (1914–18)',
    KT4: 'Focus 4: US Entry, 1918 Offensive & Armistice (1917–18)',
  },
  gcse_cold_war: {
    KT1: 'Origins of the Cold War, 1941–58',
    KT2: 'Cold War Crises, 1958–70',
    KT3: 'The End of the Cold War, 1970–91',
  },
  anglo_saxon_norman: {
    KT1: 'Anglo-Saxon England & the Norman Conquest, 1060–66',
    KT2: 'William in Power: Securing the Kingdom, 1066–87',
    KT3: 'Norman England, 1066–88',
  },
  richard_and_john: {
    KT1: 'Life and Government in England, 1189–1216',
    KT2: 'Involvements Overseas, 1189–1204',
    KT3: 'King John’s Downfall, 1205–16',
  },
  henry_viii_ministers: {
    KT1: 'Henry VIII and Wolsey, 1509–29',
    KT2: 'Henry VIII and Cromwell, 1529–40',
    KT3: 'The Reformation and its Impact, 1529–40',
  },
  eee: {
    KT1: 'Queen, Government & Religion, 1558–69',
    KT2: 'Challenges to Elizabeth at Home & Abroad, 1569–88',
    KT3: 'Elizabethan Society in the Age of Exploration, 1558–88',
  },
  usa: {
    KT1: 'Development of the Civil Rights Movement, 1954–60',
    KT2: 'Protest, Progress & Radicalism, 1960–75',
    KT3: 'US Involvement in the Vietnam War, 1954–75',
    KT4: 'Reactions to US Involvement in Vietnam, 1964–75',
  },
  ocr_persian_empire: {
    KT1: 'Rise of the Persian Empire under Cyrus the Great, 559–530 BC',
    KT2: 'Cambyses II, Bardiya & the Crisis of 522 BC, 530–522 BC',
    KT3: 'Darius the Great: Organising & Expanding Empire, 522–486 BC',
    KT4: 'Xerxes I & the Invasion of Greece, 486–465 BC',
  },
  ocr_alexander: {
    KT1: 'Upbringing, Character, Beliefs & Succession, 356–334 BC',
    KT2: 'Conquering Asia Minor, Egypt & Darius III, 334–330 BC',
    KT3: 'Persian Court Dress, Plots & Mutiny in the East, 330–325 BC',
    KT4: 'Return to Babylon, Susa, Death & Legacy, 325–323 BC',
  },
  ocr_foundations_of_rome: {
    KT1: 'Legendary Kings: Origins of Rome, 753–616 BC',
    KT2: 'Etruscan Kings & Fall of the Monarchy, 616–509 BC',
    KT3: 'Securing the Republic & First Secession, 509–494 BC',
    KT4: 'Conflict of the Orders & Twelve Tables, 494–440 BC',
  },
  ocr_cleopatra: {
    KT1: 'Upbringing, Ptolemaic Alexandria & Accession, 69–49 BC',
    KT2: 'Cleopatra & Julius Caesar, 48–44 BC',
    KT3: 'Cleopatra & Mark Antony: Tarsus to Donations, 42–34 BC',
    KT4: 'Propaganda War, Actium & Suicide, 33–30 BC',
  },
  aqa_germany: {
    KT1: 'Part 1: Germany and the Growth of Democracy, 1890–1929',
    KT2: 'Part 2: Germany and the Depression, 1929–1934',
    KT3: 'Part 3: The Experiences of Germans under the Nazis, 1933–1945',
  },
  aqa_america_opportunity: {
    KT1: 'Part 1: American People and the ‘Boom’, 1920–1929',
    KT2: 'Part 2: Bust — Americans’ Experiences of the Depression and New Deal, 1929–1945',
    KT3: 'Part 3: Post-War America, 1945–1973',
  },
  aqa_conflict_ww1: {
    KT1: 'Part 1: The Causes of the First World War, 1894–1914',
    KT2: 'Part 2: The First World War: Stalemate, 1914–1917',
    KT3: 'Part 3: Ending the War, 1917–1918',
  },
  aqa_conflict_interwar: {
    KT1: 'Part 1: Peacemaking, 1918–1919',
    KT2: 'Part 2: The League of Nations and International Peace, 1920–1936',
    KT3: 'Part 3: The Origins and Outbreak of the Second World War, 1933–1939',
  },
  aqa_cold_war: {
    KT1: 'Part 1: The origins of the Cold War, 1945–1949',
    KT2: 'Part 2: The development of the Cold War, 1949–1960',
    KT3: 'Part 3: Transformation of the Cold War, 1961–1972',
  },
  aqa_conflict_asia: {
    KT1: 'Part 1: Conflict in Korea, 1950–1953',
    KT2: 'Part 2: Escalation of conflict in Vietnam, 1954–1968',
    KT3: 'Part 3: The ending of conflict in Vietnam, 1969–1975',
  },
  aqa_health_people: {
    KT1: 'Part 1: Medicine Stands Still (Medieval, c1000–c1500)',
    KT2: 'Part 2: The Beginnings of Change (Renaissance & 18th Century)',
    KT3: 'Part 3: A Revolution in Medicine (19th Century)',
    KT4: 'Part 4: Modern Medicine (20th Century to Present)',
  },
  aqa_power_people: {
    KT1: 'Part 1: Challenging authority and feudalism (c1170–1381)',
    KT2: 'Part 2: Challenging royal authority (c1500–c1800)',
    KT3: 'Part 3: Reform and reformers (1789–1900)',
    KT4: 'Part 4: Equality and rights (c1900–Present)',
  },
  aqa_migration_empires: {
    KT1: 'Part 1: Conquered and conquerors (c790–c1500)',
    KT2: 'Part 2: Looking west (c1500–c1800)',
    KT3: 'Part 3: Expansion and empire (c1800–c1900)',
    KT4: 'Part 4: Britain in the 20th century (c1900–Present)',
  },
  aqa_elizabethan_england: {
    KT1: 'Part 1: Elizabeth’s Court and Parliament, c1568–1603',
    KT2: 'Part 2: Life in Elizabethan Times',
    KT3: 'Part 3: Troubles at Home and Abroad',
    KT4: 'Part 4: The Historic Environment of Elizabethan England (2027–2029)',
  },
  aqa_norman_england: {
    KT1: 'Part 1: The Normans: conquest and control, c1066–c1100',
    KT2: 'Part 2: Life under the Normans',
    KT3: 'Part 3: The Norman Church and monasticism',
    KT4: 'Part 4: The Historic Environment of Norman England (2027–2029)',
  },
};

const directoryCache = new Map();

function normalizeAlias(rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  if (!cleaned) return '';
  return GCSE_UNIT_ALIASES[cleaned] || cleaned;
}

export function isSupportedGcseUnit(unitId) {
  return GCSE_COURSE_MAP.has(normalizeAlias(unitId));
}

export function getPinnedGcseCourseIds() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_PINNED_UNITS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out = [];
    for (const item of parsed) {
      const norm = normalizeAlias(item);
      if (GCSE_COURSE_MAP.has(norm) && !out.includes(norm)) {
        out.push(norm);
      }
    }
    return out;
  } catch (e) {
    return [];
  }
}

export function resolveGcseExamUnitId(rawUnitId) {
  const norm = normalizeAlias(rawUnitId);
  if (GCSE_COURSE_MAP.has(norm)) return norm;
  const pinnedGcse = getPinnedGcseCourseIds();
  if (pinnedGcse.length > 0) return pinnedGcse[0];
  return 'cme_new';
}

export function getGcseCourseMeta(unitId) {
  const resolved = resolveGcseExamUnitId(unitId);
  return GCSE_COURSE_MAP.get(resolved) || GCSE_EXAM_COURSES[0];
}

function stripHtml(raw) {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&bull;/gi, '•')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function convertMarkdownInlineToHtml(raw) {
  if (!raw) return '';
  let s = String(raw);
  // Convert **bold** and *italic* cleanly so raw asterisks never leak into HTML views
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(>])\*([^*\n]+)\*(?=[\s.,;:!?)<]|$)/g, '$1<em>$2</em>');
  return s;
}

function cleanQuestionStem(rawQuestion) {
  const s = stripHtml(convertMarkdownInlineToHtml(rawQuestion || ''));
  return formatMultiPartExamStemPlain(s);
}

/**
 * Normalizes any raw Edexcel GCSE question object into student-friendly tariff metadata.
 * Never exposes internal enum strings like `NARRATIVE_8` or `evaluative_essay_16m`.
 */
export function normalizeExamTariff(qObj = {}) {
  const rawType = String(qObj.type || qObj.questionType || '').toLowerCase();
  const rawTariff = String(qObj.tariff || '').toLowerCase();
  const rawText = String(qObj.question || qObj.questionText || qObj.drivingQuestion || qObj.text || '').toLowerCase();
  const combined = `${rawType} ${rawTariff} ${rawText}`;

  const parsedNum =
    parseInt(qObj.marks, 10) ||
    parseInt(qObj.tariff, 10) ||
    ((rawTariff.match(/(\d+)/) || [])[1] ? parseInt(rawTariff.match(/(\d+)/)[1], 10) : 0);

  const hasSpag =
    Boolean(qObj.spagMarks || qObj.spag_marks || qObj.spag) ||
    /spag|16\s*\+\s*4|20\s*\+\s*5/.test(combined);

  // Cambridge IGCSE (0470/0977) Question Families (zero SPaG; checked before OCR fallbacks)
  if (rawType.startsWith('cie_')) {
    if (rawType.includes('describe_4') || parsedNum === 4) {
      return {
        marks: 4,
        rawMarks: 4,
        spagMarks: 0,
        tariffKey: '4m',
        badgeLabel: '4m Describe (AO1)',
        minsSuggested: 5,
        family: 'cie_p1_describe_4',
      };
    }
    if (rawType.includes('explain_6') || parsedNum === 6) {
      return {
        marks: 6,
        rawMarks: 6,
        spagMarks: 0,
        tariffKey: '6m',
        badgeLabel: '6m Explain (AO1/AO2)',
        minsSuggested: 10,
        family: 'cie_p1_explain_6',
      };
    }
    if (rawType.includes('agree_10') || parsedNum === 10) {
      return {
        marks: 10,
        rawMarks: 10,
        spagMarks: 0,
        tariffKey: '10m',
        badgeLabel: '10m How Far Do You Agree?',
        minsSuggested: 14,
        family: 'cie_p1_agree_10',
      };
    }
    if (rawType.includes('source_7') || parsedNum === 7) {
      return {
        marks: 7,
        rawMarks: 7,
        spagMarks: 0,
        tariffKey: '7m',
        badgeLabel: '7m Source Enquiry (Paper 2)',
        minsSuggested: 11,
        family: 'cie_p2_source_7',
      };
    }
    if (rawType.includes('hypothesis_9') || parsedNum === 9) {
      return {
        marks: 9,
        rawMarks: 9,
        spagMarks: 0,
        tariffKey: '9m',
        badgeLabel: '9m Sources Hypothesis (Paper 2)',
        minsSuggested: 14,
        family: 'cie_p2_hypothesis_9',
      };
    }
    if (rawType.includes('account_15') || parsedNum === 15) {
      return {
        marks: 15,
        rawMarks: 15,
        spagMarks: 0,
        tariffKey: '15m',
        badgeLabel: '15m Write an Account (Paper 4)',
        minsSuggested: 20,
        family: 'cie_p4_account_15',
      };
    }
    if (rawType.includes('discuss_25') || parsedNum === 25) {
      return {
        marks: 25,
        rawMarks: 25,
        spagMarks: 0,
        tariffKey: '25m',
        badgeLabel: '25m Discuss Extent / Impact (Paper 4)',
        minsSuggested: 35,
        family: 'cie_p4_discuss_25',
      };
    }
  }

  // OCR J198 20-mark Essay (Period Study +5 SPaG OR Depth Study Set-Sources Essay)
  if (
    parsedNum === 20 ||
    parsedNum === 25 ||
    rawType.includes('ocr_period_essay_20') ||
    rawType.includes('ocr_depth_essay_20') ||
    rawType.includes('20m')
  ) {
    const isDepthSetSource =
      rawType.includes('depth') ||
      /\bancient\s+sources\s+you\s+have\s+studied\b/.test(rawText);
    return {
      marks: 20,
      rawMarks: 20,
      spagMarks: isDepthSetSource ? 0 : hasSpag ? 5 : 0,
      tariffKey: '20m',
      badgeLabel: isDepthSetSource ? '20m Set-Sources Essay' : '20m (+5 SPaG) Period Essay',
      minsSuggested: isDepthSetSource ? 25 : 28,
      family: isDepthSetSource ? 'ocr_depth_essay' : 'ocr_period_essay',
    };
  }

  // OCR J198 15-mark Unseen Passage + Second-Order Concept
  if (parsedNum === 15 || rawType.includes('ocr_passage_15')) {
    return {
      marks: 15,
      rawMarks: 15,
      spagMarks: 0,
      tariffKey: '15m',
      badgeLabel: '15m Passage + Own Knowledge',
      minsSuggested: 18,
      family: 'ocr_passage_15',
    };
  }

  // OCR J198 10-mark Unseen Passage OR Depth Second-Order Explain
  if (
    parsedNum === 10 ||
    rawType.includes('ocr_passage_10') ||
    rawType.includes('ocr_depth_explain_10')
  ) {
    const isPassage = rawType.includes('passage') || /\busing\s+details\s+from\s+passage\b/.test(rawText);
    return {
      marks: 10,
      rawMarks: 10,
      spagMarks: 0,
      tariffKey: '10m',
      badgeLabel: isPassage ? '10m Passage Evaluation' : '10m Second-Order Explain',
      minsSuggested: 12,
      family: isPassage ? 'ocr_passage_10' : 'ocr_depth_explain_10',
    };
  }

  // Pearson Edexcel International GCSE 4HI1 (zero SPaG across Papers 1 & 2)
  if (rawType.includes('igcse_edexcel_impression_6')) {
    return { marks: 6, rawMarks: 6, spagMarks: 0, tariffKey: '6m', badgeLabel: '6m Extract Impression', minsSuggested: 8, family: 'igcse_edexcel_impression_6' };
  }
  if (rawType.includes('igcse_edexcel_features_6')) {
    return { marks: 6, rawMarks: 6, spagMarks: 0, tariffKey: '6m', badgeLabel: '6m Two Features', minsSuggested: 8, family: 'igcse_edexcel_features_6' };
  }
  if (rawType.includes('igcse_edexcel_compare_6')) {
    return { marks: 6, rawMarks: 6, spagMarks: 0, tariffKey: '6m', badgeLabel: '6m Two Comparisons', minsSuggested: 8, family: 'igcse_edexcel_compare_6' };
  }
  if (rawType.includes('igcse_edexcel_effects_8')) {
    return { marks: 8, rawMarks: 8, spagMarks: 0, tariffKey: '8m', badgeLabel: '8m Two Effects', minsSuggested: 11, family: 'igcse_edexcel_effects_8' };
  }
  if (rawType.includes('igcse_edexcel_causes_8')) {
    return { marks: 8, rawMarks: 8, spagMarks: 0, tariffKey: '8m', badgeLabel: '8m Two Causes', minsSuggested: 11, family: 'igcse_edexcel_causes_8' };
  }
  if (rawType.includes('igcse_edexcel_crossref_8')) {
    return { marks: 8, rawMarks: 8, spagMarks: 0, tariffKey: '8m', badgeLabel: '8m Cross-Reference', minsSuggested: 12, family: 'igcse_edexcel_crossref_8' };
  }
  if (rawType.includes('igcse_edexcel_essay_16')) {
    return { marks: 16, rawMarks: 16, spagMarks: 0, tariffKey: '16m', badgeLabel: '16m Essay (0 SPaG)', minsSuggested: 24, family: 'igcse_edexcel_essay_16' };
  }
  if (rawType.includes('igcse_edexcel_interp_16')) {
    return { marks: 16, rawMarks: 16, spagMarks: 0, tariffKey: '16m', badgeLabel: '16m Interpretation (0 SPaG)', minsSuggested: 25, family: 'igcse_edexcel_interp_16' };
  }

  // OCR J198 6-mark Outline (never hijack Edexcel Paper 1 6-mark 3x2m Feature drills)
  if (
    rawType.includes('ocr_outline_6') ||
    /\boutline\s+the\s+main\b/.test(rawText) ||
    (parsedNum === 6 &&
      !rawType.includes('feature') &&
      !/\bdescribe\s+(?:one|two)\s+features?\b/.test(rawText))
  ) {
    return {
      marks: 6,
      rawMarks: 6,
      spagMarks: 0,
      tariffKey: '6m',
      badgeLabel: '6m Outline Features',
      minsSuggested: 7,
      family: 'ocr_outline_6',
    };
  }

  // OCR J198 5-mark Depth Questions (Discrete Recall, Source Learn, Source Accuracy)
  if (
    parsedNum === 5 ||
    rawType.includes('ocr_depth_5') ||
    rawType.includes('ocr_source_learn_5') ||
    rawType.includes('ocr_source_accuracy_5')
  ) {
    const isAccuracy = rawType.includes('accuracy') || /\bhow\s+accurate\s+do\s+you\s+think\b/.test(rawText);
    const isLearn = rawType.includes('learn') || /\bwhat\s+can\s+we\s+learn\s+from\s+(?:passage|source)\b/.test(rawText);
    return {
      marks: 5,
      rawMarks: 5,
      spagMarks: 0,
      tariffKey: '5m',
      badgeLabel: isAccuracy
        ? '5m Source Accuracy (AO3)'
        : isLearn
          ? '5m What Can We Learn (AO3)'
          : '5m Discrete Knowledge',
      minsSuggested: 6,
      family: isAccuracy ? 'ocr_accuracy_5' : isLearn ? 'ocr_learn_5' : 'ocr_discrete_5',
    };
  }

  // AQA 8145 Question Families (explicitly prefixed aqa_* so Edexcel classification is 100% untouched)
  if (rawType.startsWith('aqa_')) {
    if (rawType.includes('aqa_historic_env_16')) {
      return {
        marks: 16,
        rawMarks: 16,
        spagMarks: 0,
        tariffKey: '16m',
        badgeLabel: '16m Historic Environment (AO1+AO2)',
        minsSuggested: 25,
        family: 'aqa_historic_env_16',
      };
    }
    if (rawType.includes('aqa_factors_16_spag') || rawType.includes('aqa_factor_16') || rawType.includes('aqa_essay_16_spag')) {
      const isFactors = rawType.includes('factor');
      return {
        marks: 16,
        rawMarks: 16,
        spagMarks: 4,
        tariffKey: '16m',
        badgeLabel: isFactors ? '16m (+4 SPaG) Factors Essay' : '16m (+4 SPaG) Essay',
        minsSuggested: 25,
        family: isFactors ? 'aqa_factors_16_spag' : 'aqa_essay_16_spag',
      };
    }
    if (rawType.includes('aqa_utility_12')) {
      return {
        marks: 12,
        rawMarks: 12,
        spagMarks: 0,
        tariffKey: '12m',
        badgeLabel: '12m Two-Source Utility (AO3)',
        minsSuggested: 15,
        family: 'aqa_utility_12',
      };
    }
    if (rawType.includes('aqa_two_bullets_12')) {
      return {
        marks: 12,
        rawMarks: 12,
        spagMarks: 0,
        tariffKey: '12m',
        badgeLabel: '12m Two-Bullet Evaluation',
        minsSuggested: 15,
        family: 'aqa_two_bullets_12',
      };
    }
    if (rawType.includes('aqa_interp_convincing_8') || rawType.includes('aqa_interpretation_8')) {
      return {
        marks: 8,
        rawMarks: 8,
        spagMarks: 0,
        tariffKey: '8m',
        badgeLabel: '8m Convincing Interpretation (AO4)',
        minsSuggested: 10,
        family: 'aqa_interp_convincing_8',
      };
    }
    if (rawType.includes('aqa_utility_8')) {
      return {
        marks: 8,
        rawMarks: 8,
        spagMarks: 0,
        tariffKey: '8m',
        badgeLabel: '8m Source Utility (AO3)',
        minsSuggested: 10,
        family: 'aqa_utility_8',
      };
    }
    if (rawType.includes('aqa_account_8')) {
      return {
        marks: 8,
        rawMarks: 8,
        spagMarks: 0,
        tariffKey: '8m',
        badgeLabel: '8m Analytical Account',
        minsSuggested: 10,
        family: 'aqa_account_8',
      };
    }
    if (rawType.includes('aqa_significance_8') || rawType.includes('aqa_importance_8') || rawType.includes('aqa_compare_8') || rawType.includes('aqa_in_what_ways_8')) {
      const fam = rawType.includes('significance')
        ? 'aqa_significance_8'
        : rawType.includes('importance')
          ? 'aqa_importance_8'
          : rawType.includes('compare')
            ? 'aqa_compare_8'
            : 'aqa_in_what_ways_8';
      return {
        marks: 8,
        rawMarks: 8,
        spagMarks: 0,
        tariffKey: '8m',
        badgeLabel:
          fam === 'aqa_significance_8'
            ? '8m Significance'
            : fam === 'aqa_importance_8'
              ? '8m Importance'
              : fam === 'aqa_compare_8'
                ? '8m Similarity'
                : '8m In What Ways',
        minsSuggested: 10,
        family: fam,
      };
    }
    if (rawType.includes('aqa_interp_diff_4') || rawType.includes('aqa_interp_why_4') || rawType.includes('aqa_source_know_4') || rawType.includes('aqa_describe_4')) {
      const fam = rawType.includes('interp_diff')
        ? 'aqa_interp_diff_4'
        : rawType.includes('interp_why')
          ? 'aqa_interp_why_4'
          : rawType.includes('source_know')
            ? 'aqa_source_know_4'
            : 'aqa_describe_4';
      return {
        marks: 4,
        rawMarks: 4,
        spagMarks: 0,
        tariffKey: '4m',
        badgeLabel:
          fam === 'aqa_interp_diff_4'
            ? '4m How Interpretations Differ'
            : fam === 'aqa_interp_why_4'
              ? '4m Why Interpretations Differ'
              : fam === 'aqa_source_know_4'
                ? '4m Source How Do You Know'
                : '4m Describe Two Features',
        minsSuggested: 5,
        family: fam,
      };
    }
  }

  // 16-mark Judgement / Interpretation Essay
  if (
    parsedNum >= 16 ||
    rawType.includes('16') ||
    rawType.includes('verdict') ||
    rawType.includes('evaluative') ||
    /\bhow\s+far\s+do\s+you\s+agree\b/.test(rawText)
  ) {
    const isInterp =
      rawType.includes('interp') ||
      /\binterpretation\s+[12]\b/.test(rawText);
    return {
      marks: 16,
      rawMarks: parsedNum || 16,
      spagMarks: hasSpag ? 4 : 0,
      tariffKey: '16m',
      badgeLabel: '16m Judgement Essay',
      minsSuggested: 28,
      family: isInterp ? 'interp_verdict' : 'verdict',
    };
  }

  // 12-mark Explain Why
  if (
    parsedNum === 12 ||
    rawType.includes('12') ||
    rawType.includes('explain_why') ||
    rawType.includes('causation') ||
    /\bexplain\s+why\b/.test(rawText)
  ) {
    return {
      marks: 12,
      rawMarks: 12,
      spagMarks: 0,
      tariffKey: '12m',
      badgeLabel: '12m Explain Why',
      minsSuggested: 18,
      family: 'causation',
    };
  }

  // 8-mark families
  if (rawType.includes('narrative') || /\bnarrative\s+account\b|\banalytical\s+narrative\b/.test(combined)) {
    return {
      marks: 8,
      rawMarks: 8,
      spagMarks: 0,
      tariffKey: '8m',
      badgeLabel: '8m Narrative Account',
      minsSuggested: 15,
      family: 'narrative',
    };
  }

  if (rawType.includes('utility') || /\bhow\s+useful\s+(?:is|are)\s+sources?\b/.test(combined)) {
    return {
      marks: 8,
      rawMarks: 8,
      spagMarks: 0,
      tariffKey: '8m',
      badgeLabel: '8m Source Utility',
      minsSuggested: 14,
      family: 'utility',
    };
  }

  if (
    rawType.includes('importance') ||
    /\bexplain\s+the\s+importance\s+of\b|\banalyse\s+the\s+significance\s+of\b/.test(combined)
  ) {
    return {
      marks: 8,
      rawMarks: 8,
      spagMarks: 0,
      tariffKey: '8m',
      badgeLabel: '8m Importance',
      minsSuggested: 12,
      family: 'importance',
    };
  }

  if (
    /\btwo\s+(?:distinct\s+)?consequences\b/.test(combined) ||
    (parsedNum === 8 && combined.includes('consequence'))
  ) {
    return {
      marks: 8,
      rawMarks: 8,
      spagMarks: 0,
      tariffKey: '8m',
      badgeLabel: '8m Consequence',
      minsSuggested: 12,
      family: 'consequence_8',
    };
  }

  // 4-mark (and 2-mark sub-part) families
  if (rawType.includes('follow_up') || rawType.includes('followup') || /\bfollow\s+up\s+source\b/.test(combined)) {
    return {
      marks: 4,
      rawMarks: 4,
      spagMarks: 0,
      tariffKey: '4m',
      badgeLabel: '4m Source Follow-Up',
      minsSuggested: 6,
      family: 'followup',
    };
  }

  if (rawType.includes('inference') || /\btwo\s+things\s+you\s+can\s+infer\b|\binfer\s+from\s+source\b/.test(combined)) {
    return {
      marks: 4,
      rawMarks: 4,
      spagMarks: 0,
      tariffKey: '4m',
      badgeLabel: '4m Source Inference',
      minsSuggested: 6,
      family: 'inference',
    };
  }

  if (
    rawType.includes('interp_diff') ||
    /\bmain\s+difference\s+between\s+(?:these|the)\s+views\b/.test(combined)
  ) {
    return {
      marks: 4,
      rawMarks: 4,
      spagMarks: 0,
      tariffKey: '4m',
      badgeLabel: '4m Interpretation Diff',
      minsSuggested: 6,
      family: 'interp_diff',
    };
  }

  if (
    rawType.includes('interp_why') ||
    /\bone\s+reason\s+why\s+interpretations?\s+1\s+and\s+2\s+give\s+different\s+views\b/.test(combined)
  ) {
    return {
      marks: 4,
      rawMarks: 4,
      spagMarks: 0,
      tariffKey: '4m',
      badgeLabel: '4m Why Views Differ',
      minsSuggested: 6,
      family: 'interp_why',
    };
  }

  if (
    rawType.includes('similarity') ||
    rawType.includes('difference') ||
    /\bexplain\s+one\s+way\s+in\s+which\b/.test(combined)
  ) {
    return {
      marks: 4,
      rawMarks: 4,
      spagMarks: 0,
      tariffKey: '4m',
      badgeLabel: '4m Comparison',
      minsSuggested: 6,
      family: 'comparison',
    };
  }

  if (
    rawType.includes('feature') ||
    /\bdescribe\s+(?:one|two)\s+features?\s+of\b|\boutline\s+two\s+key\s+characteristics\b/.test(combined)
  ) {
    if (parsedNum === 6 || rawType === 'features_6m') {
      return {
        marks: 6,
        rawMarks: 6,
        spagMarks: 0,
        tariffKey: '6m',
        badgeLabel: '6m Key Features (2+2+2)',
        minsSuggested: 7,
        family: 'features',
      };
    }
    if (parsedNum === 2 || rawType === 'feature_2m') {
      return {
        marks: 2,
        rawMarks: 2,
        spagMarks: 0,
        tariffKey: '4m',
        badgeLabel: '2m Feature',
        minsSuggested: 3,
        family: 'features',
      };
    }
    return {
      marks: 4,
      rawMarks: 4,
      spagMarks: 0,
      tariffKey: '4m',
      badgeLabel: '4m Feature',
      minsSuggested: 5,
      family: 'features',
    };
  }

  if (combined.includes('consequence')) {
    return {
      marks: 4,
      rawMarks: 4,
      spagMarks: 0,
      tariffKey: '4m',
      badgeLabel: '4m Consequence',
      minsSuggested: 5,
      family: 'consequence_4',
    };
  }

  if (parsedNum === 8) {
    return {
      marks: 8,
      rawMarks: 8,
      spagMarks: 0,
      tariffKey: '8m',
      badgeLabel: '8m Extended Question',
      minsSuggested: 12,
      family: 'importance',
    };
  }

  return {
    marks: 4,
    rawMarks: parsedNum || 4,
    spagMarks: 0,
    tariffKey: '4m',
    badgeLabel: '4m Short Question',
    minsSuggested: 5,
    family: 'features',
  };
}

function parseLessonKeyTopicMeta(unitId, lesson, lessonIndex, groupings = []) {
  const title = String(lesson?.title || `Lesson ${lessonIndex + 1}`).trim();
  const ktField = String(lesson?.key_topic || lesson?.topic || '').trim();
  const lessonId = String(lesson?.id || `lesson_${lessonIndex + 1}`);

  // Match "KT 2.3" or "KT5.1" in lesson title or key_topic
  const codeMatch =
    title.match(/^(KT\s*(\d+)\.(\d+))\s*[:–-]\s*(.+)$/i) ||
    ktField.match(/^(KT\s*(\d+))\s*[:–-]\s*(.+)$/i);

  let ktNum = 1;
  let lessonCode = '';
  let cleanTitle = title;

  const titleKtMatch = title.match(/^KT\s*(\d+)\.(\d+)\s*[:–-]\s*(.+)$/i);
  if (titleKtMatch) {
    ktNum = parseInt(titleKtMatch[1], 10) || 1;
    lessonCode = `KT ${titleKtMatch[1]}.${titleKtMatch[2]}`;
    cleanTitle = titleKtMatch[3].trim();
  } else {
    const idKtMatch = lessonId.match(/lesson_(\d+)_(\d+)/i);
    if (idKtMatch) {
      ktNum = parseInt(idKtMatch[1], 10) || 1;
      lessonCode = `KT ${idKtMatch[1]}.${idKtMatch[2]}`;
    } else if (ktField) {
      const kfMatch = ktField.match(/KT\s*(\d+)/i);
      if (kfMatch) ktNum = parseInt(kfMatch[1], 10) || 1;
    }
    cleanTitle = title.replace(/^KT\s*\d+(?:\.\d+)?\s*[:–-]\s*/i, '').trim();
  }

  const ktId = `KT${ktNum}`;
  const isWesternFront = unitId === 'edexcel_medicine' && ktNum === 5;
  const isWhitechapel = unitId === 'crime_punishment' && ktNum === 5;
  const ktBadge = isWesternFront ? 'Western Front' : isWhitechapel ? 'Whitechapel' : `KT ${ktNum}`;

  const groupingMatch = Array.isArray(groupings)
    ? groupings.find((g) => String(g?.prefix || '').toUpperCase() === ktId)
    : null;

  const canonicalTitle =
    CANONICAL_KT_TITLES[unitId]?.[ktId] ||
    (groupingMatch?.name
      ? String(groupingMatch.name).replace(/^Key\s+Topic\s+\d+\s*[:–-]\s*/i, '').trim()
      : '') ||
    (ktField ? ktField.replace(/^KT\s*\d+\s*[:–-]\s*/i, '').trim() : `Key Topic ${ktNum}`);

  const ktLabel = isWesternFront
    ? `Western Front: ${canonicalTitle}`
    : isWhitechapel
      ? `Whitechapel: ${canonicalTitle}`
      : `KT ${ktNum}: ${canonicalTitle}`;

  return {
    ktNum,
    ktId,
    ktBadge,
    ktTitle: canonicalTitle,
    ktLabel,
    lessonCode: lessonCode || `L${lessonIndex + 1}`,
    lessonTitle: lessonCode ? `${lessonCode}: ${cleanTitle}` : title,
    cleanTitle,
  };
}

function parseMockSourceExtract(rawHtml = '') {
  if (!rawHtml || !String(rawHtml).trim()) return [];
  const parts = String(rawHtml)
    .split(/<hr[^>]*>/i)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.map((chunk, idx) => {
    const plain = stripHtml(chunk);
    const isInterp = /\binterpretation\s*[12AB]\b/i.test(plain);
    const labelMatch = plain.match(/^(Source\s+[A-E]|Interpretation\s+[12AB])\s*[:–-]?\s*([^\n.]*)/i);
    let label = labelMatch ? labelMatch[1] : isInterp ? `Interpretation ${idx + 1}` : `Source ${String.fromCharCode(65 + idx)}`;
    let provenance = '';
    let body = plain;

    // Try extracting italic header div if present
    const headerDivMatch = chunk.match(/<div[^>]*font-style:\s*italic[^>]*>([\s\S]*?)<\/div>\s*<div[^>]*>([\s\S]*?)<\/div>/i);
    if (headerDivMatch) {
      provenance = stripHtml(headerDivMatch[1]);
      body = stripHtml(headerDivMatch[2]);
      const pMatch = provenance.match(/^(Source\s+[A-E]|Interpretation\s+[12AB])\s*[:–-]?\s*(.*)$/i);
      if (pMatch) {
        label = pMatch[1];
        provenance = pMatch[2].trim();
      }
    } else if (labelMatch) {
      const firstNl = plain.indexOf('\n');
      if (firstNl > 0 && firstNl < 220) {
        provenance = plain.slice(0, firstNl).replace(/^(Source\s+[A-E]|Interpretation\s+[12])\s*[:–-]?\s*/i, '').trim();
        body = plain.slice(firstNl + 1).trim();
      }
    }

    return {
      label,
      title: label,
      provenance,
      contentHtml: `<p>${escapeHtml(body)}</p>`,
      image: '',
      isInterp,
    };
  });
}

function normalizeSourceItem(src, fallbackLabel = 'Source', forceInterp = false) {
  if (!src) return null;
  if (typeof src === 'string') {
    const clean = stripHtml(src);
    if (!clean) return null;
    return {
      label: fallbackLabel,
      title: fallbackLabel,
      provenance: '',
      contentHtml: `<p>${escapeHtml(clean)}</p>`,
      image: '',
      isInterp: forceInterp || /interpretation/i.test(fallbackLabel),
    };
  }

  const isInterp =
    forceInterp ||
    Boolean(src.isInterp || src.interpNum) ||
    /^interpretation\s*[\dAB]/i.test(String(src.title || src.label || ''));

  const letter = src.letter ? `Source ${String(src.letter).toUpperCase()}` : '';
  const interpLabel = src.interpNum ? `Interpretation ${src.interpNum}` : '';
  const rawTitle = stripHtml(src.title || src.label || interpLabel || letter || fallbackLabel);
  const provenance = stripHtml(src.provenance || src.attribution || src.caption || '');
  const bodyRaw =
    src.content || src.extract || src.text || src.quote || src.description || src.desc || '';
  const bodyClean = stripHtml(convertMarkdownInlineToHtml(bodyRaw));
  const image = src.image || src.image_url || src.src || src.asset_path || '';

  if (!bodyClean && !image && !provenance) return null;

  return {
    label: interpLabel || letter || rawTitle.split(':')[0].trim() || fallbackLabel,
    title: rawTitle,
    provenance: provenance !== rawTitle ? provenance : '',
    contentHtml: bodyClean ? `<p>${escapeHtml(bodyClean)}</p>` : '',
    image,
    isInterp,
  };
}

function extractRequestedSourceLetters(questionText) {
  const letters = [];
  const add = (ch) => {
    const up = String(ch || '').trim().toUpperCase();
    if (up && !letters.includes(up)) letters.push(up);
  };
  const text = String(questionText || '');
  for (const m of text.matchAll(/\bSources\s+([A-E])\s+(?:and|&)\s+([A-E])\b/gi)) {
    add(m[1]);
    add(m[2]);
  }
  for (const m of text.matchAll(/\b(?:Source|Passage)\s+([A-E])\b/gi)) {
    add(m[1]);
  }
  return letters;
}

function resolveQuestionStimulusAndSources(qObj, lesson, epContainer, siblingQuestions = []) {
  const stimulusBullets = [];
  const resolvedSources = [];

  // 1. Collect bullet-point stimulus hints (for 8m Narrative, 12m Explain Why, 16m Essay)
  const rawBullets = [];
  if (Array.isArray(qObj.bullet_points)) {
    rawBullets.push(...qObj.bullet_points);
  }
  if (Array.isArray(qObj.stimulus)) {
    qObj.stimulus.forEach((item) => {
      if (typeof item === 'string') {
        rawBullets.push(item);
      }
    });
  } else if (typeof qObj.stimulus === 'string' && qObj.stimulus.trim()) {
    qObj.stimulus
      .split(/\n|•/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((s) => rawBullets.push(s));
  }

  for (const b of rawBullets) {
    const cleaned = stripHtml(b)
      .replace(/^[-•*]\s*/, '')
      .replace(/^optional\s+focus\s*:\s*/i, '')
      .trim();
    if (
      cleaned &&
      cleaned.length < 160 &&
      !/you\s+must\s+also\s+use|information\s+of\s+your\s+own|additional\s+historical\s+knowledge/i.test(
        cleaned,
      ) &&
      !stimulusBullets.includes(cleaned)
    ) {
      stimulusBullets.push(cleaned);
    }
  }

  // 2. If mock question has inline `sourceExtract`, parse directly
  if (qObj.sourceExtract && String(qObj.sourceExtract).trim()) {
    const parsed = parseMockSourceExtract(qObj.sourceExtract);
    resolvedSources.push(...parsed);
    return { stimulusBullets, sources: resolvedSources };
  }

  const qRawText = String(qObj.question || qObj.prompt || qObj.questionText || '');
  const needsInterps =
    /\binterpretations?\s+[1AB]\b|\binterpretation\s+[12AB]\b/i.test(qRawText) ||
    /interp|verdict_16m/i.test(String(qObj.type || ''));

  // 3. Resolve Interpretations 1 & 2 (Edexcel) or A & B (AQA) if needed
  if (needsInterps) {
    const interpPool =
      (Array.isArray(qObj.interpretations) && qObj.interpretations.length > 0 && qObj.interpretations) ||
      (Array.isArray(qObj.source_stimuli) && qObj.source_stimuli.length > 0 && qObj.source_stimuli) ||
      (Array.isArray(epContainer?.interpretations) &&
        epContainer.interpretations.length > 0 &&
        epContainer.interpretations) ||
      (Array.isArray(lesson?.interpretations) &&
        lesson.interpretations.length > 0 &&
        lesson.interpretations) ||
      [];
    const isAqaInterp = /\binterpretation\s+[AB]\b/i.test(qRawText) || String(qObj.type || '').startsWith('aqa_');
    interpPool.slice(0, 2).forEach((it, idx) => {
      const defaultLbl = isAqaInterp ? `Interpretation ${idx === 0 ? 'A' : 'B'}` : `Interpretation ${idx + 1}`;
      const norm = normalizeSourceItem(it, defaultLbl, true);
      if (norm) resolvedSources.push(norm);
    });
  }

  // 4. Resolve specific Primary Sources (Source A, Sources B and C, etc.)
  const requestedLetters = extractRequestedSourceLetters(qRawText);
  if (requestedLetters.length > 0) {
    const matchesLetter = (item, letter) => {
      if (!item || typeof item !== 'object') return false;
      if (String(item.letter || '').trim().toUpperCase() === letter) return true;
      const header = String(item.title || item.label || item.caption || item.id || '');
      return new RegExp(`\\bSource\\s+${letter}\\b`, 'i').test(header);
    };

    const epStimObjects = Array.isArray(epContainer?.stimulus)
      ? epContainer.stimulus.filter((x) => x && typeof x === 'object')
      : [];
    const qStimObjects = Array.isArray(qObj?.stimulus)
      ? qObj.stimulus.filter((x) => x && typeof x === 'object')
      : [];

    // Also check sibling Q3(a) sources if Q3(c)/Q3(d) references Sources B and C
    const siblingSrcs = [];
    siblingQuestions.forEach((sib) => {
      if (Array.isArray(sib?.sources)) siblingSrcs.push(...sib.sources);
      if (Array.isArray(sib?.supporting_sources)) siblingSrcs.push(...sib.supporting_sources);
    });

    for (const ltr of requestedLetters) {
      const pools = [
        qObj.sources || [],
        qObj.supporting_sources || [],
        qStimObjects,
        epContainer?.sources || [],
        epContainer?.supporting_sources || [],
        epStimObjects,
        siblingSrcs,
        lesson?.sources || [],
      ];
      let found = null;
      for (const pool of pools) {
        if (!Array.isArray(pool)) continue;
        const hit = pool.find((item) => matchesLetter(item, ltr));
        if (hit) {
          found = normalizeSourceItem(hit, `Source ${ltr}`, false);
          if (found) break;
        }
      }
      // Positional fallback in lesson.sources (A=0, B=1, C=2) if letters aren't explicitly keyed
      if (!found && Array.isArray(lesson?.sources)) {
        const pos = ltr.charCodeAt(0) - 65;
        if (pos >= 0 && pos < lesson.sources.length) {
          found = normalizeSourceItem(lesson.sources[pos], `Source ${ltr}`, false);
        }
      }
      if (found) resolvedSources.push(found);
    }
  } else if (Array.isArray(qObj.sources) && qObj.sources.length > 0) {
    qObj.sources.forEach((s, idx) => {
      const norm = normalizeSourceItem(s, `Source ${String.fromCharCode(65 + idx)}`, false);
      if (norm) resolvedSources.push(norm);
    });
  }

  return {
    stimulusBullets,
    sources: resolvedSources,
  };
}

function splitSentencesSafe(text) {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  // Protect common abbreviations before splitting
  const protectedStr = clean
    .replace(/\b(c|ca|vs|v|Dr|Mr|Mrs|St|No|Fig|Gen|Pres|Gov|Lt|Col|Sgt|approx|e\.g|i\.e)\./gi, '$1__DOT__')
    .replace(/(\d)\.(\d)/g, '$1__DOT__$2');

  const rawParts = protectedStr
    .replace(/([.!?])\s+(?=[A-Z0-9"“‘'(])/g, '$1\u0000')
    .split('\u0000');
  return rawParts
    .map((p) => p.replace(/__DOT__/g, '.').trim())
    .filter((p) => p.length > 0);
}

function extractModelHtmlAndPlain(qObj) {
  let rawModel =
    qObj.model ||
    qObj.model_answer ||
    qObj.modelAnswer ||
    qObj.wagoll ||
    qObj.exemplar ||
    qObj.answer ||
    '';

  if (!rawModel && qObj.model_tiers) {
    const tierKeys = ['tier_top', 'tier_20m', 'tier_16m', 'tier_12m', 'tier_8m', 'tier_4m', 'tier_2m'];
    for (const tk of tierKeys) {
      if (qObj.model_tiers[tk]?.text) {
        rawModel = qObj.model_tiers[tk].text;
        break;
      }
    }
  }

  if (!rawModel && Array.isArray(qObj.features) && qObj.features.length > 0) {
    rawModel = qObj.features
      .map((f, idx) => `<p><strong>Feature ${idx + 1} (${escapeHtml(f.name || '')}):</strong> ${escapeHtml(f.answer || '')}</p>`)
      .join('');
  }

  // Clean stray header lines like "Exemplar Model Answer (Level 3 — 8 Marks):"
  let html = convertMarkdownInlineToHtml(rawModel)
    .replace(/<strong>\s*(?:Exemplar\s+Model\s+Answer|Sample\s+Acceptable\s+Inferences)[^<]*<\/strong>\s*(?:<br\s*\/?>)?/gi, '')
    .trim();

  const plain = stripHtml(html);
  return { html, plain };
}

/**
 * Wraps historical dates, numbers, and key terms inside text nodes of an HTML snippet
 * with `.met-recall-chip` spans so toggling "Hide Key Dates & Terms" causes 0px reflow.
 */
function wrapActiveRecallTokensInHtml(htmlSnippet, vocabTerms = []) {
  if (!htmlSnippet) return '';

  const structuralSkip = /^(?:(?:\([ivx0-9a-z]+\)|[ivx0-9]+\.)\s*)?(source\s+[a-e]|sources\s+[a-e]\s+and\s+[a-e]|interpretation\s+[12]|feature\s+[12]|inference\s+[12]|what\s+i\s+can\s+infer.*|details\s+in\s+the\s+source.*|overall|in\s+conclusion|firstly|secondly|furthermore|however)$/i;

  const cleanVocab = vocabTerms
    .map((v) => String(v?.term || v || '').trim())
    .filter((t) => t.length >= 4 && !structuralSkip.test(t))
    .sort((a, b) => b.length - a.length)
    .slice(0, 14);

  const escapedVocabAlternation = cleanVocab
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');

  // 1. Convert non-structural <strong>...</strong> phrases directly into recall chips
  let processed = String(htmlSnippet).replace(/<strong>([\s\S]*?)<\/strong>/gi, (full, inner) => {
    const plainInner = stripHtml(inner).replace(/^(?:\([ivx0-9a-z]+\)|[ivx0-9]+\.)\s*/i, '').trim();
    if (!plainInner || plainInner.length > 52 || structuralSkip.test(plainInner) || plainInner.endsWith(':')) {
      return full;
    }
    return `<span class="met-recall-chip" data-recall-chip="1" role="button" tabindex="0"><strong>${inner}</strong></span>`;
  });

  // 2. Tokenize remaining plain-text nodes (dates, stats, quoted source evidence, proper-noun terms & vocab)
  const parts = processed.split(/(<span class="met-recall-chip"[\s\S]*?<\/span>|<[^>]+>)/gi);
  const dateOrStatPattern =
    '(?:c\\.?\\s*\\d{2,4}(?:[–-]\\d{2,4})?\\s*(?:BC|BCE|AD)?|\\b\\d{2,4}\\s*(?:BC|BCE)\\b|\\b(?:1[0-9]{3}|20[0-2][0-9])(?:[–-](?:\\d{2}|\\d{4}))?s?\\b|(?:£|\\$)\\d+(?:[.,]\\d+)?(?:\\s*(?:million|billion))?|\\b\\d{1,3}(?:,\\d{3})+(?:\\s+(?:troops|soldiers|deaths|refugees|flights|ships|men|citizens|talents))?\\b|\\b\\d+(?:\\.\\d+)?%|&quot;[^&]{6,85}&quot;)';

  const combinedRegex = new RegExp(
    escapedVocabAlternation
      ? `(${dateOrStatPattern}|\\b(?:${escapedVocabAlternation})\\b)`
      : `(${dateOrStatPattern})`,
    'gi',
  );

  return parts
    .map((part) => {
      if (!part || part.startsWith('<')) return part;
      return part.replace(combinedRegex, (match) => {
        if (!match || match.trim().length < 2) return match;
        return `<span class="met-recall-chip" data-recall-chip="1" role="button" tabindex="0">${match}</span>`;
      });
    })
    .join('');
}

function classifySentenceRole(sentence, idx, totalInPara, isFinalJudgementPara, family) {
  const lower = sentence.toLowerCase();
  const isMiniJudgementFamily =
    family === 'causation' ||
    family === 'importance' ||
    family === 'verdict' ||
    family === 'interp_verdict';
  if (
    isFinalJudgementPara ||
    (!isMiniJudgementFamily &&
      /^(?:overall|ultimately|in\s+conclusion|on\s+balance|therefore,?\s+while|to\s+conclude)\b/.test(
        lower,
      ))
  ) {
    return 'JUDGEMENT';
  }
  if (idx === 0) {
    return 'POINT';
  }
  const hasMiniJudgementLink = /\b(?:therefore|thus|consequently|as\s+a\s+result|this\s+explains\s+why|this\s+meant|this\s+proved|this\s+was\s+(?:a\s+)?(?:crucial|vital|decisive|major|key|central|important|significant)|proving\s+why|in\s+this\s+way|hence|directly\s+(?:led|caused|drove|triggered|enabled|accelerated|prevented|ensured|explains)|showing\s+(?:how|why)|demonstrating\s+(?:how|why))\b/.test(
    lower,
  );
  if (
    isMiniJudgementFamily &&
    idx === totalInPara - 1 &&
    (totalInPara >= 3 || (totalInPara === 2 && hasMiniJudgementLink))
  ) {
    return 'LINK / MINI-JUDGEMENT';
  }
  if (
    /\b(?:this\s+meant\s+that|consequently|as\s+a\s+result|this\s+led\s+directly\s+to|this\s+was\s+(?:vital|crucial|important|decisive)\s+because|this\s+proved\s+that|this\s+made\s+the\s+source\s+useful|proving\s+that|forcing|accelerating|which\s+convinced|thereby)\b/.test(
      lower,
    ) ||
    (idx === totalInPara - 1 && totalInPara >= 3 && family !== 'inference')
  ) {
    return 'EXPLAIN';
  }
  return 'EVIDENCE';
}

function classifyStructuredShortRole(plainPara, pIdx, totalParas, sIdx, totalSents, family) {
  const trimmed = String(plainPara || '').trim();
  const partLetterMatch = trimmed.match(/^\(([a-d])\)\s*/i);
  if (family === 'ocr_discrete_5' || (partLetterMatch && (family === 'features' || totalParas >= 2))) {
    const letter = partLetterMatch
      ? partLetterMatch[1].toLowerCase()
      : String.fromCharCode(97 + Math.min(pIdx, 3));
    return `PART (${letter})`;
  }

  if (family === 'followup') {
    if (/^detail\s+in\s+source/i.test(trimmed)) return 'DETAIL';
    if (/^question\s+i\s+would\s+ask/i.test(trimmed)) return 'QUESTION';
    if (/^(?:what\s+)?type\s+of\s+source/i.test(trimmed)) return 'SOURCE';
    if (/^how\s+this\s+might\s+help/i.test(trimmed)) return 'HOW IT HELPS';
    const steps = ['DETAIL', 'QUESTION', 'SOURCE', 'HOW IT HELPS'];
    return steps[Math.min(pIdx, steps.length - 1)];
  }

  if (family === 'features') {
    if (/^alternatives?\b/i.test(trimmed)) return 'ALTERNATIVES';
    if (sIdx > 0) return 'DETAIL';
    if (totalParas >= 2) return `FEATURE ${pIdx + 1}`;
    return totalSents <= 1 ? 'FEATURE + DETAIL' : 'FEATURE';
  }

  if (family === 'inference' || family === 'ocr_learn_5') {
    if (sIdx > 0) return 'SOURCE DETAIL';
    return totalParas >= 2 ? `INFERENCE ${pIdx + 1}` : 'INFERENCE';
  }

  if (family === 'aqa_describe_4') {
    if (sIdx > 0) return 'DETAIL';
    return totalParas >= 2 ? `POINT ${pIdx + 1}` : 'POINT';
  }

  if (family === 'consequence_4' && totalParas >= 2) {
    if (sIdx === 0) return `CONSEQUENCE ${pIdx + 1}`;
    return sIdx === totalSents - 1 && totalSents >= 3 ? 'EXPLAIN' : 'DETAIL';
  }

  return null;
}

function buildWagollSegments(modelHtml, vocabChips, family) {
  if (!modelHtml) return [];
  const rawParas = modelHtml
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/^<p[^>]*>|<\/p>$/gi, '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const segments = [];
  rawParas.forEach((paraHtml, pIdx) => {
    const plainPara = stripHtml(paraHtml);
    if (!plainPara) return;

    const isFinalJudgementPara =
      family !== 'causation' &&
      family !== 'importance' &&
      rawParas.length >= 3 &&
      pIdx === rawParas.length - 1 &&
      (family === 'verdict' ||
        family === 'interp_verdict' ||
        /^(?:overall|ultimately|in\s+conclusion|on\s+balance)/i.test(plainPara));

    const sentences = splitSentencesSafe(plainPara);
    const keepWholeParaDiscrete =
      family === 'followup' ||
      family === 'ocr_discrete_5' ||
      (/^\([a-d]\)\s*/i.test(plainPara) && family === 'features');

    if (keepWholeParaDiscrete || sentences.length <= 1) {
      const structuredRole = classifyStructuredShortRole(
        plainPara,
        pIdx,
        rawParas.length,
        0,
        sentences.length || 1,
        family,
      );
      const role =
        structuredRole ||
        (isFinalJudgementPara
          ? 'JUDGEMENT'
          : pIdx > 0 &&
              /^(?:by\s+contrast|in\s+contrast|similarly|however|therefore|consequently|this\s+meant|as\s+a\s+result)\b/i.test(
                plainPara,
              )
            ? 'EXPLAIN'
            : 'POINT');
      segments.push({
        paraIndex: pIdx,
        role,
        text: plainPara,
        html: wrapActiveRecallTokensInHtml(escapeHtml(plainPara), vocabChips),
      });
      return;
    }

    // Group sentences into clean role blocks per paragraph
    sentences.forEach((sent, sIdx) => {
      const structuredRole = classifyStructuredShortRole(
        plainPara,
        pIdx,
        rawParas.length,
        sIdx,
        sentences.length,
        family,
      );
      const role =
        structuredRole ||
        classifySentenceRole(sent, sIdx, sentences.length, isFinalJudgementPara, family);
      const prev = segments[segments.length - 1];
      if (prev && prev.paraIndex === pIdx && prev.role === role) {
        prev.text = `${prev.text} ${sent}`;
        prev.html = wrapActiveRecallTokensInHtml(escapeHtml(prev.text), vocabChips);
      } else {
        segments.push({
          paraIndex: pIdx,
          role,
          text: sent,
          html: wrapActiveRecallTokensInHtml(escapeHtml(sent), vocabChips),
        });
      }
    });
  });

  // Guarantee every WAGOLL has at least 2 active-recall chips even on dateless descriptive extracts
  const totalChipCount = segments.reduce(
    (sum, seg) => sum + (seg.html.match(/class="met-recall-chip"/g) || []).length,
    0,
  );
  if (totalChipCount < 2) {
    let added = totalChipCount;
    for (const seg of segments) {
      if (added >= 2) break;
      if (seg.html.includes('class="met-recall-chip"')) continue;
      // Match a capitalized proper noun phrase or a concrete 2-word historical noun phrase
      const fallbackReplaced = seg.html.replace(
        /\b([A-Z][a-z]{3,}(?:\s+[A-Z][a-z]{3,})?|[a-z]{5,}\s+(?:deprivation|poverty|starvation|blockade|infection|rebellion|censorship|propaganda|opposition|sanitation|authority|resistance|casualties))\b/,
        (m) => {
          if (/^(?:What|Details|Source|Sources|Interpretation|Feature|First|Second|Overall|During|However)\b/.test(m)) {
            return m;
          }
          added += 1;
          return `<span class="met-recall-chip" data-recall-chip="1" role="button" tabindex="0">${m}</span>`;
        },
      );
      seg.html = fallbackReplaced;
    }
  }

  return segments;
}

/**
 * Returns a concise pace hint shown inside the question's tariff badge.
 */
export function getTariffPaceHint(family = '', marks = 4) {
  if (family === 'features' && marks === 2) return '2 sentences';
  if (family === 'features' && marks === 6) return '3 short pairs';
  if (family === 'features' || family === 'aqa_describe_4') return '2 short pairs';
  if (family === 'followup') return '4 linked lines';
  if (family === 'aqa_source_know_4') return '1 detail + own fact';
  if (family === 'inference' || family === 'ocr_learn_5') return '2 supported inferences';
  if (family === 'ocr_discrete_5') return 'Short factual points';
  if (family === 'ocr_outline_6') return '3 brief points';
  if (marks <= 4) return '1–2 short paragraphs';
  if (marks <= 8) return '2–3 short paragraphs';
  if (marks <= 12) return '3 paragraphs';
  return '3 paragraphs + verdict';
}

/**
 * Returns ONE short inline guardrail pill ONLY where board examiner reports document
 * frequent category drift; returns null otherwise to keep cards calm.
 */
export function buildScopePill(family = '', marks = 4, unitId = '', questionStem = '') {
  const stem = String(questionStem || '');
  if (
    family === 'features' &&
    unitId === 'edexcel_medicine' &&
    /wound|injur|gas|shrapnel|helmet|shell|infection/i.test(stem)
  ) {
    return 'Focus on fighting injuries/infections — not trench illnesses';
  }
  switch (family) {
    case 'followup':
      return 'Link your question to BOTH the source detail & enquiry';
    case 'inference':
    case 'aqa_source_know_4':
    case 'ocr_learn_5':
      return 'Infer beyond the quote — don’t just copy';
    case 'interp_diff':
    case 'aqa_interp_diff_4':
      return 'Compare what they say — save provenance for the next Q';
    case 'interp_why':
    case 'aqa_interp_why_4':
      return 'Explain why views differ (evidence or provenance)';
    case 'comparison':
    case 'aqa_compare_8':
      return 'Use specific facts from BOTH named periods';
    case 'consequence_4':
    case 'consequence_8':
      return 'Focus on aftermath — what changed as a result';
    case 'narrative':
    case 'aqa_account_8':
      return 'Link 3 chronological stages causally — don’t just list';
    case 'utility':
    case 'aqa_utility_8':
    case 'aqa_utility_12':
    case 'ocr_passage_10':
    case 'ocr_passage_15':
    case 'ocr_accuracy_5':
      return 'Judge Content + Own Fact + Provenance (never “biased = useless”)';
    case 'importance':
    case 'aqa_importance_8':
    case 'aqa_significance_8':
      return 'Link every paragraph back to the second half of the question';
    case 'aqa_interp_convincing_8':
      return 'Test claims with own knowledge — no provenance needed';
    case 'aqa_in_what_ways_8':
      return 'Explain effects across groups or over time — not causes';
    case 'causation':
      return '3 causes (2 prompts + 1 own) — no separate conclusion needed';
    case 'aqa_two_bullets_12':
      return 'Evaluate BOTH bullets in depth + reach a judgement';
    case 'verdict':
      return 'Weigh 3+ factors across both sides + sustained verdict';
    case 'interp_verdict':
      return 'Evaluate BOTH interpretations + own knowledge — not source bias';
    case 'aqa_factors_16_spag':
      return 'Weigh named factor vs alternatives across 2+ eras';
    case 'aqa_historic_env_16':
      return 'Link concrete site features directly to wider context';
    case 'aqa_essay_16_spag':
      return 'Weigh named factor vs alternatives + clear verdict';
    case 'ocr_period_essay':
    case 'ocr_depth_essay':
      return 'Weigh arguments with ancient source evidence + verdict';
    default:
      return null;
  }
}

/**
 * Extracts verified dates, bolded terms, and lesson vocab for keyword matching in Try It.
 */
function extractSpecTargets(qInfo, lesson) {
  const targets = [];
  const seenLower = new Set();

  const addTarget = (label, category, hint = '') => {
    const clean = String(label || '')
      .replace(/[*_]+/g, '')
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/:+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean || clean.length < 3 || clean.length > 36) return;
    if (/\[\s*\d+(?:\s*\/\s*\d+)?\s*(?:m|marks?)?\s*\]/i.test(clean)) return;
    if (/^(?:q?\d+[a-z]?|part\s*[a-z0-9]|feature\s*\d|source\s*[a-z]|paragraph\s*\d|step\s*\d|point\s*\d|stage\s*\d)\b/i.test(clean)) return;
    if (!/[a-z]{3,}|\b(?:1\d{3}|20\d{2})\b/i.test(clean)) return;
    const low = clean.toLowerCase();
    if (seenLower.has(low)) return;
    seenLower.add(low);

    const variants = [low];
    const tokens = low.split(/\s+/).filter((t) => t.length >= 5);
    if (tokens.length >= 2) {
      const last = tokens[tokens.length - 1];
      if (!['treaty', 'crisis', 'revolt', 'policy', 'system', 'period', 'britain', 'germany', 'america'].includes(last)) {
        variants.push(last);
      }
    }

    targets.push({
      label: clean,
      variants,
      category,
      hint: hint || 'Key specification detail used in top-band answers.',
    });
  };

  // 1. Dates in the Grade 9 Model Answer
  const dateMatches = [...String(qInfo.plainModelText || '').matchAll(/\b(1[2-9]\d{2}|20[0-2]\d)\b/g)];
  dateMatches.slice(0, 4).forEach((m) => {
    addTarget(m[1], 'date', `Anchor your explanation chronologically using ${m[1]}.`);
  });

  // 2. Bolded terms inside modelHtml (filtering out structural rubric labels)
  const boldMatches = [...String(qInfo.modelHtml || '').matchAll(/<strong>([^<]{3,34})<\/strong>/gi)];
  boldMatches.forEach((m) => {
    const clean = stripHtml(m[1])
      .replace(/^(?:\([ivx0-9a-z]+\)|[ivx0-9]+\.)\s*/i, '')
      .replace(/:$/, '')
      .trim();
    if (
      clean.length >= 3 &&
      !/^(?:source|sources|interpretation|feature|inference|what\s+i\s+can|details\s+in|point|evidence|explain|judgement|reason|factor|aspect|follow[- ]up|question\s+i\s+would|type\s+of\s+source|how\s+this\s+might)/i.test(
        clean,
      )
    ) {
      addTarget(clean, 'term', 'High-tariff historical evidence from the Grade 9 exemplar.');
    }
  });

  // 3. Lesson vocab terms that appear in the model answer first, then general lesson vocab
  const modelLower = String(qInfo.plainModelText || '').toLowerCase();
  const lessonVocab = Array.isArray(lesson?.vocab) ? lesson.vocab : [];
  lessonVocab.forEach((v) => {
    if (v?.term && modelLower.includes(String(v.term).toLowerCase())) {
      addTarget(v.term, 'term', stripHtml(v.definition || ''));
    }
  });
  lessonVocab.slice(0, 6).forEach((v) => {
    if (targets.length < 10 && v?.term) {
      addTarget(v.term, 'term', stripHtml(v.definition || ''));
    }
  });

  // 4. Workbook stage titles if still < 6 targets
  if (targets.length < 6 && Array.isArray(lesson?.workbook_stages)) {
    lesson.workbook_stages.forEach((st) => {
      if (targets.length < 8 && st?.title) {
        addTarget(st.title, 'concept', stripHtml(st.question || ''));
      }
    });
  }

  return targets.slice(0, 10);
}

/**
 * Builds the tariff-matched "Try It" micro-drafting / planning config + binary self-checks.
 */
export function buildTryItConfig(qInfo, lesson) {
  const family = qInfo.family || '';
  const marks = qInfo.marks || 4;
  const specTargets = extractSpecTargets(qInfo, lesson);
  const starterSentence = qInfo.starterSentence || '';

  let heading = 'Draft your response, then compare with the Grade 9 model:';
  let timerSeconds = Math.max(120, (qInfo.minsSuggested || 5) * 60);
  let timerLabel = `${Math.max(2, qInfo.minsSuggested || 5)}m`;
  let slots = [];
  let selfChecks = [];

  if (family === 'features' && marks === 2) {
    heading = 'Write 2 crisp sentences (1 feature + 1 linked detail):';
    timerSeconds = 180;
    timerLabel = '3m';
    slots = [
      { id: 'slot_1', label: '1. Feature', placeholder: 'State one clear feature that directly answers the prompt...', rows: 2 },
      { id: 'slot_2', label: '2. Linked supporting detail', placeholder: 'Add one specific date, name, or factual detail...', rows: 2 },
    ];
    selfChecks = [
      'Named one clear feature matching the stem',
      'Added one linked specific fact, name, or date (kept to ~2 sentences)',
    ];
  } else if (family === 'features' && marks === 6) {
    heading = 'Write 3 crisp Feature + Detail pairs (2 sentences each):';
    timerSeconds = 420;
    timerLabel = '7m';
    slots = [
      { id: 'slot_1', label: '1(a) Feature + Detail', placeholder: 'Name feature 1 + one specific supporting fact...', rows: 2 },
      { id: 'slot_2', label: '1(b) Feature + Detail', placeholder: 'Name feature 2 + one specific supporting fact...', rows: 2 },
      { id: 'slot_3', label: '1(c) Feature + Detail', placeholder: 'Name feature 3 + one specific supporting fact...', rows: 2 },
    ];
    selfChecks = [
      'Gave three distinct features matching parts (a), (b), and (c)',
      'Backed each feature with a specific date, name, or factual detail',
      'Kept each part crisp (~2 sentences each)',
    ];
  } else if (family === 'features' || family === 'aqa_describe_4') {
    heading = 'Write 2 crisp Feature + Detail pairs:';
    timerSeconds = 300;
    timerLabel = '5m';
    slots = [
      { id: 'slot_1', label: 'Feature 1 + Specific Detail', placeholder: 'Name the first feature + one linked supporting fact...', rows: 2 },
      { id: 'slot_2', label: 'Feature 2 + Specific Detail', placeholder: 'Name the second feature + one linked supporting fact...', rows: 2 },
    ];
    selfChecks = [
      'Identified two distinct features matching the question focus',
      'Supported each feature with a specific fact, name, or date',
    ];
  } else if (family === 'ocr_discrete_5' || family === 'ocr_outline_6') {
    heading = 'Jot 3 concise factual points:';
    timerSeconds = 360;
    timerLabel = '6m';
    slots = [
      { id: 'slot_1', label: 'Point 1', placeholder: 'First crisp factual point + specific detail...', rows: 2 },
      { id: 'slot_2', label: 'Point 2', placeholder: 'Second crisp factual point + specific detail...', rows: 2 },
      { id: 'slot_3', label: 'Point 3', placeholder: 'Third crisp factual point + specific detail...', rows: 2 },
    ];
    selfChecks = [
      'Included accurate ancient names, dates, or events across all parts',
      'Answered every sub-question directly without waffle',
    ];
  } else if (family === 'followup') {
    heading = 'Complete the 4 linked Follow-Up steps:';
    timerSeconds = 360;
    timerLabel = '6m';
    slots = [
      { id: 'slot_1', label: '1. Detail in source I would follow up', placeholder: 'Copy a short exact quote or visual detail from the source...', rows: 2 },
      { id: 'slot_2', label: '2. Question I would ask', placeholder: 'Write one enquiry question directly linking your detail to the topic...', rows: 2 },
      { id: 'slot_3', label: '3. Type of source I could use', placeholder: 'Name a realistic contemporary archive record (e.g. RAMC log, hospital register)...', rows: 2 },
      { id: 'slot_4', label: '4. How this might help answer my question', placeholder: 'Explain exactly what evidence that archive would reveal...', rows: 2 },
    ];
    selfChecks = [
      'Quoted or pinned a concrete detail from the source',
      'Question links directly to BOTH the detail and the enquiry focus',
      'Named a realistic contemporary primary record (not a modern textbook or vague diary)',
      'Explained specifically how that record helps answer the question',
    ];
  } else if (family === 'inference' || family === 'ocr_learn_5') {
    heading = 'Write 2 inferences supported by short quotes/details:';
    timerSeconds = 360;
    timerLabel = '6m';
    slots = [
      { id: 'slot_1', label: 'Inference 1 + Short Source Quote', placeholder: 'What can you work out? Back it with a short quote/detail...', rows: 2 },
      { id: 'slot_2', label: 'Inference 2 + Short Source Quote', placeholder: 'Second distinct deduction + supporting quote/detail...', rows: 2 },
    ];
    selfChecks = [
      'Made two genuine deductions beyond simply paraphrasing the source',
      'Paired each inference with a specific quote or visual detail',
    ];
  } else if (family === 'aqa_source_know_4') {
    heading = 'Pair one specific source detail with own knowledge:';
    timerSeconds = 300;
    timerLabel = '5m';
    slots = [
      { id: 'slot_1', label: '1. Specific Detail in Source A', placeholder: 'Pick a clear visual/written detail from Source A...', rows: 2 },
      { id: 'slot_2', label: '2. Linked Own-Knowledge Fact', placeholder: 'Explain how it supports the claim using accurate historical context...', rows: 2 },
    ];
    selfChecks = [
      'Identified a specific detail from Source A',
      'Backed it with accurate own contextual knowledge (no provenance needed)',
    ];
  } else if (family === 'comparison' || family === 'aqa_compare_8') {
    heading = 'Compare BOTH named periods with specific detail:';
    timerSeconds = marks >= 8 ? 600 : 360;
    timerLabel = marks >= 8 ? '10m' : '6m';
    slots = [
      { id: 'slot_1', label: '1. Period / Event A (specific detail)', placeholder: 'Identify the similarity/difference and prove it in Period A...', rows: 2 },
      { id: 'slot_2', label: '2. Period / Event B (matching similarity/difference)', placeholder: 'Prove the matching comparison in Period B with named detail...', rows: 2 },
    ];
    selfChecks = [
      'Stated a clear point of similarity or difference',
      'Used specific factual evidence from BOTH named eras/events',
      'Kept both halves focused on the same theme',
    ];
  } else if (family === 'consequence_4') {
    heading = 'State 1 consequence and explain its aftermath:';
    timerSeconds = 300;
    timerLabel = '5m';
    slots = [
      { id: 'slot_1', label: '1. State one clear consequence', placeholder: 'One major consequence was...', rows: 2 },
      { id: 'slot_2', label: '2. Specific historical aftermath', placeholder: 'Explain what changed afterwards with dates, names, or impacts...', rows: 2 },
    ];
    selfChecks = [
      'Named a genuine aftermath (not a cause or event summary)',
      'Supported the consequence with 2–3 sentences of specific detail',
    ];
  } else if (family === 'consequence_8') {
    heading = 'Outline 2 distinct consequences and their aftermath:';
    timerSeconds = 720;
    timerLabel = '12m';
    slots = [
      { id: 'slot_1', label: 'Consequence 1 + Specific Aftermath', placeholder: 'First consequence + dates/names showing its knock-on effect...', rows: 3 },
      { id: 'slot_2', label: 'Consequence 2 + Specific Aftermath', placeholder: 'Second distinct consequence + specific aftermath...', rows: 3 },
    ];
    selfChecks = [
      'Identified two separate consequences (not causes)',
      'Explained the specific knock-on impact of each',
      'Used accurate dates, names, or terms in both paragraphs',
    ];
  } else if (family === 'interp_diff' || family === 'aqa_interp_diff_4') {
    heading = 'Contrast the claims of BOTH interpretations using quotes:';
    timerSeconds = 360;
    timerLabel = '6m';
    slots = [
      { id: 'slot_1', label: 'View in First Interpretation + Quote', placeholder: 'What does the first historian argue? Include a short quote...', rows: 2 },
      { id: 'slot_2', label: 'Contrasting View in Second Interpretation + Quote', placeholder: 'How does the second historian differ? Include a short quote...', rows: 2 },
    ];
    selfChecks = [
      'Contrasted the main argument/claim of both interpretations',
      'Supported each side with a brief direct quotation',
    ];
  } else if (family === 'interp_why' || family === 'aqa_interp_why_4') {
    heading = 'Explain WHY the two interpretations reach different views:';
    timerSeconds = 360;
    timerLabel = '6m';
    slots = [
      { id: 'slot_1', label: 'Reason Views Differ (Provenance / Evidence Focus)', placeholder: 'Explain why their evidence, focus, author background, or purpose differs...', rows: 2 },
      { id: 'slot_2', label: 'Specific Example from Each Interpretation', placeholder: 'Support with a short example or quote from each view...', rows: 2 },
    ];
    selfChecks = [
      'Explained why the views differ (different sources/weight or provenance)',
      'Linked directly to details from both interpretations',
    ];
  } else if (family === 'narrative' || family === 'aqa_account_8') {
    heading = 'Build a 3-stage causal chain in chronological order:';
    timerSeconds = 720;
    timerLabel = '12m';
    slots = [
      { id: 'slot_1', label: 'Stage 1: Beginning (date + key event)', placeholder: 'How the sequence began + specific dates/names...', rows: 2 },
      { id: 'slot_2', label: 'Stage 2: Catalyst (“This triggered...”)', placeholder: 'Show how Stage 1 directly caused the next turning point...', rows: 2 },
      { id: 'slot_3', label: 'Stage 3: Outcome (“Consequently...”)', placeholder: 'Explain the final result/escalation inside the period...', rows: 2 },
    ];
    selfChecks = [
      'Sequenced 3 chronological stages in accurate order',
      'Used explicit causal links showing how one stage triggered the next',
      'Included specific dates, names, and terms throughout',
    ];
  } else if (
    family === 'utility' ||
    family === 'aqa_utility_8' ||
    family === 'aqa_utility_12' ||
    family === 'ocr_passage_10' ||
    family === 'ocr_passage_15' ||
    family === 'ocr_accuracy_5'
  ) {
    heading = 'Plan or draft your Source Analysis across Content, Context & Provenance:';
    timerSeconds = Math.max(360, marks * 90);
    timerLabel = `${Math.max(6, Math.round((marks * 90) / 60))}m`;
    slots = [
      { id: 'slot_1', label: '1. Useful Content (specific quote or visual detail)', placeholder: 'What does the source show/say that helps this exact enquiry?', rows: 2 },
      { id: 'slot_2', label: '2. Own-Knowledge Fact (testing accuracy / context)', placeholder: 'Specific historical facts that confirm or widen the source...', rows: 2 },
      { id: 'slot_3', label: '3. Provenance Impact (author, date, purpose — for each source)', placeholder: 'How does who wrote it, when, and why affect its usefulness?', rows: 2 },
    ];
    selfChecks = [
      'Used a concrete quote or visual detail from each source',
      'Tested the source against accurate own contextual knowledge',
      'Evaluated provenance cleanly without saying “biased = useless”',
    ];
  } else if (
    family === 'importance' ||
    family === 'aqa_importance_8' ||
    family === 'aqa_significance_8' ||
    family === 'aqa_interp_convincing_8' ||
    family === 'aqa_in_what_ways_8'
  ) {
    heading = 'Draft or bullet 2 developed points tied to the question focus:';
    timerSeconds = 600;
    timerLabel = '10m';
    slots = [
      { id: 'slot_1', label: 'Point 1 + Specific Evidence + Link to Question Focus', placeholder: 'First point + dates/names + mini-link back to the question focus...', rows: 3 },
      { id: 'slot_2', label: 'Point 2 + Specific Evidence + Link to Question Focus', placeholder: 'Second distinct point + specific evidence + link to the question focus...', rows: 3 },
    ];
    selfChecks = [
      'Developed two clear analytical points',
      'Included specific dates, names, or terms in both points',
      'Linked explicitly back to the exact second half / question focus',
    ];
  } else if (family === 'causation' || family === 'ocr_depth_explain_10') {
    heading = '3-Minute Factor Plan (no separate conclusion needed):';
    timerSeconds = 180;
    timerLabel = '3m plan';
    slots = [
      { id: 'slot_1', label: 'Cause 1 + Specific Evidence', placeholder: 'First cause + date/name/act + how it caused the outcome...', rows: 2 },
      { id: 'slot_2', label: 'Cause 2 + Specific Evidence', placeholder: 'Second cause + specific evidence + link back to WHY...', rows: 2 },
      { id: 'slot_3', label: 'Cause 3 (Own Knowledge) + Evidence', placeholder: 'Your own factor beyond any prompts + specific evidence...', rows: 2 },
    ];
    selfChecks = [
      'Planned 3 distinct causes (including own knowledge beyond prompts)',
      'Attached specific dates, names, or acts to each cause',
      'Linked every cause explicitly back to WHY the outcome happened',
    ];
  } else if (family === 'aqa_two_bullets_12') {
    heading = '3-Minute Plan across BOTH bullet points + Verdict:';
    timerSeconds = 180;
    timerLabel = '3m plan';
    slots = [
      { id: 'slot_1', label: 'Bullet 1 + Specific Evidence', placeholder: 'How Bullet 1 mattered + dates, names, and causal link...', rows: 2 },
      { id: 'slot_2', label: 'Bullet 2 + Specific Evidence', placeholder: 'How Bullet 2 mattered + dates, names, and causal link...', rows: 2 },
      { id: 'slot_3', label: 'Comparative Verdict (which mattered more & why)', placeholder: 'Compare how both interacted and state your sustained judgement...', rows: 2 },
    ];
    selfChecks = [
      'Evaluated BOTH printed bullet points in depth',
      'Supported each bullet with specific dates, names, or policies',
      'Reached a comparative verdict showing which mattered more and why',
    ];
  } else {
    const isInterpEssay = family === 'interp_verdict';
    const isMultiEra = family === 'aqa_factors_16_spag';
    const isSiteStudy = family === 'aqa_historic_env_16';
    heading = '3-Minute Essay Blueprint (factors, evidence & sustained verdict):';
    timerSeconds = 180;
    timerLabel = '3m plan';
    slots = isInterpEssay
      ? [
          { id: 'slot_1', label: '1. Agree with Named Interpretation + Quote + Own Fact', placeholder: 'Key claim & quote from that interpretation + supporting own knowledge...', rows: 2 },
          { id: 'slot_2', label: '2. Challenge via Other Interpretation + Quote + Own Fact', placeholder: 'Contrasting claim & quote from the other historian + own knowledge...', rows: 2 },
          { id: 'slot_3', label: '3. Further Counter / Complexity + Evidence', placeholder: 'Third analytical point weighing the limits of both views...', rows: 2 },
          { id: 'slot_4', label: '4. Sustained Verdict + Judgement Criteria', placeholder: 'How far do you agree overall, and on what clear criteria?', rows: 2 },
        ]
      : [
          {
            id: 'slot_1',
            label: isSiteStudy ? '1. Physical Site Features + Wider Context' : '1. Agree / Named Factor + Evidence',
            placeholder: 'Analyse the named factor/site feature with specific dates, names, or details...',
            rows: 2,
          },
          {
            id: 'slot_2',
            label: isMultiEra ? '2. Alternative Factor (Era 1) + Evidence' : '2. Counter-Argument / Alternative 1 + Evidence',
            placeholder: 'First alternative factor + specific historical evidence...',
            rows: 2,
          },
          {
            id: 'slot_3',
            label: isMultiEra ? '3. Alternative Factor (Era 2) + Evidence' : '3. Third Aspect / Alternative 2 + Evidence',
            placeholder: 'Third distinct aspect/alternative + specific dates or examples...',
            rows: 2,
          },
          {
            id: 'slot_4',
            label: '4. Sustained Verdict + Judgement Criteria',
            placeholder: 'Clear overall verdict weighed by scale, longevity, or catalyst...',
            rows: 2,
          },
        ];
    selfChecks = isInterpEssay
      ? [
          'Evaluated BOTH interpretations using brief quotes',
          'Integrated accurate own contextual knowledge directly into the debate',
          'Covered 3+ aspects without treating historians as biased primary sources',
          'Delivered a sustained, criteria-led overall verdict',
        ]
      : isMultiEra
        ? [
            'Evaluated the named factor against alternatives',
            'Covered specific examples across at least TWO specification eras',
            'Explained links between factors rather than listing separately',
            'Reached a clear, criteria-led overall verdict',
          ]
        : isSiteStudy
          ? [
              'Linked concrete physical features of the historic site directly to wider context',
              'Weighed the named factor against alternative explanations',
              'Covered 3+ distinct aspects in depth',
              'Reached a sustained overall verdict',
            ]
          : [
              'Covered 3+ distinct aspects/factors across both sides of the debate',
              'Backed every point with precise dates, names, or legislation',
              'Weighed factors using explicit judgement criteria (not “equally important”)',
              'Reached a sustained overall verdict',
            ];
  }

  return {
    heading,
    timerSeconds,
    timerLabel,
    slots,
    selfChecks,
    specTargets,
    starterSentence,
  };
}

function buildIgcseExaminerDrillOverride(qInfo, rawQObj) {
  const uid = String(qInfo.unitId || '');
  const isCie = uid.startsWith('cie_');
  const isIgcseEdexcel = uid.startsWith('igcse_edexcel_');
  if (!isCie && !isIgcseEdexcel) return null;

  const qType = String(rawQObj?.type || '').toLowerCase();
  const marks = Number(qInfo.marks || 0);

  if (isCie) {
    if (qType.includes('describe_4') || (marks === 4 && !qType.includes('p2'))) {
      return {
        options: [
          {
            id: 'cap_cie_4m_detail',
            label: 'Gave general statements without four distinct, accurate historical details (caps at 2/4)',
            isCorrect: true,
          },
          {
            id: 'trap_cie_4m_eval',
            label: 'Forgot to write a balanced conclusion weighing two competing arguments',
            isCorrect: false,
          },
          {
            id: 'trap_cie_4m_prov',
            label: 'Missed an evaluation of source origin and purpose',
            isCorrect: false,
          },
        ],
        examinerVerdict:
          'Cambridge IGCSE 4-mark Describe questions are point-marked (1 mark per relevant point, up to 4). Add precise dates, terms, or named details for every point.',
      };
    }
    if (qType.includes('explain_6') || (marks === 6 && !qType.includes('p2'))) {
      return {
        options: [
          {
            id: 'cap_cie_6m_desc',
            label: 'Described what happened instead of developing two distinct causal explanations (caps at 3/6)',
            isCorrect: true,
          },
          {
            id: 'trap_cie_6m_quote',
            label: 'Forgot to quote a primary source extract in both paragraphs',
            isCorrect: false,
          },
          {
            id: 'trap_cie_6m_verdict',
            label: 'Omitted an overall comparative verdict deciding the most important factor',
            isCorrect: false,
          },
        ],
        examinerVerdict:
          'Cambridge IGCSE 6-mark Explain questions cap narrative description at Level 2 (2–3/6). Write two separate, developed reasons linking precise evidence directly to the question.',
      };
    }
    if (qType.includes('agree_10') || marks === 10) {
      return {
        options: [
          {
            id: 'cap_cie_10m_balance',
            label: 'Remained one-sided or listed factors without a supported, comparative judgement (caps at 6/10)',
            isCorrect: true,
          },
          {
            id: 'trap_cie_10m_features',
            label: 'Only named two features instead of four short factual points',
            isCorrect: false,
          },
          {
            id: 'trap_cie_10m_archive',
            label: 'Forgot to propose an archival follow-up record for an enquiry',
            isCorrect: false,
          },
        ],
        examinerVerdict:
          'Cambridge IGCSE 10-mark evaluation questions require explained arguments on both sides (Level 3, 7–9/10) plus a clear, evidence-backed overall judgement for 10/10.',
      };
    }
    if (qType.includes('account_15') || marks === 15) {
      return {
        options: [
          {
            id: 'cap_cie_15m_narr',
            label: 'Narrated events chronologically without analysing why key aspects mattered (caps at Level 2)',
            isCorrect: true,
          },
          {
            id: 'trap_cie_15m_sources',
            label: 'Failed to cross-reference two opposing primary sources from Paper 2',
            isCorrect: false,
          },
          {
            id: 'trap_cie_15m_fourpts',
            label: 'Did not stick to a single 4-sentence point-marked paragraph',
            isCorrect: false,
          },
        ],
        examinerVerdict:
          'Cambridge IGCSE Paper 4 15-mark structured accounts reward multi-faceted, well-supported narrative that explicitly links events to their wider historical impact.',
      };
    }
    if (qType.includes('discuss_25') || marks === 25) {
      return {
        options: [
          {
            id: 'cap_cie_25m_weigh',
            label: 'Stated both sides without weighing relative importance or sustaining a criteria-led verdict',
            isCorrect: true,
          },
          {
            id: 'trap_cie_25m_short',
            label: 'Missed short point-marked definitions of four isolated facts',
            isCorrect: false,
          },
          {
            id: 'trap_cie_25m_prov',
            label: 'Forgot to interrogate the cartoonist’s motive in a Paper 2 source extract',
            isCorrect: false,
          },
        ],
        examinerVerdict:
          'Cambridge IGCSE Paper 4 25-mark Discuss essays require sustained depth, balanced analysis of competing factors, and an argued overall judgement across the whole period.',
      };
    }
    if (qType.includes('hypothesis_9') || marks === 9) {
      return {
        options: [
          {
            id: 'cap_cie_9m_eval',
            label: 'Grouped sources by claim without evaluating provenance and reliability against the hypothesis',
            isCorrect: true,
          },
          {
            id: 'trap_cie_9m_no_context',
            label: 'Relied solely on memory without citing any source letters',
            isCorrect: false,
          },
          {
            id: 'trap_cie_9m_desc',
            label: 'Used too many short quotations instead of writing a 15-mark chronological account',
            isCorrect: false,
          },
        ],
        examinerVerdict:
          'Cambridge IGCSE Paper 2 hypothesis questions require grouping sources on both sides AND testing source provenance/purpose in context to unlock top-band evaluation marks.',
      };
    }
    return {
      options: [
        {
          id: 'cap_cie_p2_prov',
          label: 'Paraphrased surface source content without analysing purpose, context, or message (caps at mid-level)',
          isCorrect: true,
        },
        {
          id: 'trap_cie_p2_essay',
          label: 'Forgot to cover three thematic centuries in a balanced essay',
          isCorrect: false,
        },
        {
          id: 'trap_cie_p2_list',
          label: 'Did not list four standalone bullet points without explanation',
          isCorrect: false,
        },
      ],
      examinerVerdict:
        'Cambridge IGCSE Paper 2 source questions reward inference supported by specific source detail, contextual knowledge, and an evaluation of why the source was produced.',
    };
  }

  // Edexcel International GCSE (4HI1)
  if (qType.includes('impression_6')) {
    return {
      options: [
        {
          id: 'cap_4hi1_imp_6',
          label: 'Copied or summarised extract content without analysing tone, language choice, and overall impression',
          isCorrect: true,
        },
        {
          id: 'trap_4hi1_imp_own',
          label: 'Left out a long balanced essay weighing three competing interpretations',
          isCorrect: false,
        },
        {
          id: 'trap_4hi1_imp_two',
          label: 'Forgot to compare two separate unseen extracts side-by-side',
          isCorrect: false,
        },
      ],
      examinerVerdict:
        'Edexcel 4HI1 6-mark Impression questions reward identifying the author’s clear overall impression and analysing how specific language choices and tone convey it.',
    };
  }
  if (qType.includes('compare_6')) {
    return {
      options: [
        {
          id: 'cap_4hi1_cmp_6',
          label: 'Summarised the extracts separately without directly comparing how far they support each other',
          isCorrect: true,
        },
        {
          id: 'trap_4hi1_cmp_essay',
          label: 'Omitted a sustained criteria-led essay conclusion across multiple decades',
          isCorrect: false,
        },
        {
          id: 'trap_4hi1_cmp_eff',
          label: 'Did not explain two knock-on effects on later events',
          isCorrect: false,
        },
      ],
      examinerVerdict:
        'Edexcel 4HI1 6-mark Extract Comparison questions require direct matching of agreements and differences on specific points, backed by short quotes from both extracts.',
    };
  }
  if (qType.includes('features_6')) {
    return {
      options: [
        {
          id: 'cap_4hi1_feat_6',
          label: 'Identified features briefly without developing precise supporting historical detail for both',
          isCorrect: true,
        },
        {
          id: 'trap_4hi1_feat_prov',
          label: 'Forgot to evaluate the reliability of a wartime propaganda cartoon',
          isCorrect: false,
        },
        {
          id: 'trap_4hi1_feat_judge',
          label: 'Lacked an overall comparative judgement across two rival historians',
          isCorrect: false,
        },
      ],
      examinerVerdict:
        'Edexcel 4HI1 6-mark Two Features questions award full marks only when two distinct features are clearly identified and backed by developed, accurate knowledge.',
    };
  }
  if (qType.includes('effects_8') || qType.includes('causes_8')) {
    return {
      options: [
        {
          id: 'cap_4hi1_eff_8',
          label: 'Narrated events instead of developing two distinct causal explanations with precise evidence (caps at 4/8)',
          isCorrect: true,
        },
        {
          id: 'trap_4hi1_eff_quote',
          label: 'Forgot to evaluate the tone and language of an unseen extract',
          isCorrect: false,
        },
        {
          id: 'trap_4hi1_eff_judge',
          label: 'Missed a long overall judgement paragraph comparing opposite viewpoints',
          isCorrect: false,
        },
      ],
      examinerVerdict:
        'Edexcel 4HI1 8-mark Explanation questions cap simple description at Level 2 (3–5/8). Develop two distinct, analytically linked points supported by exact dates and facts.',
    };
  }
  if (qType.includes('crossref_8')) {
    return {
      options: [
        {
          id: 'cap_4hi1_xref_8',
          label: 'Described the sources separately without cross-referencing support/challenge and provenance',
          isCorrect: true,
        },
        {
          id: 'trap_4hi1_xref_feat',
          label: 'Forgot to write two standalone factual feature paragraphs',
          isCorrect: false,
        },
        {
          id: 'trap_4hi1_xref_verdict',
          label: 'Omitted a multi-decade essay evaluating three thematic factors',
          isCorrect: false,
        },
      ],
      examinerVerdict:
        'Edexcel 4HI1 8-mark Cross-referencing questions reward direct comparison across sources supported by brief quotes and evaluation of source origin and purpose.',
    };
  }
  return {
    options: [
      {
        id: 'cap_4hi1_essay_16',
        label: 'Argued one side heavily or lacked explicit judgement criteria weighing competing factors (caps at Level 3)',
        isCorrect: true,
      },
      {
        id: 'trap_4hi1_essay_quote',
        label: 'Failed to copy full sentences from the source extract into every paragraph',
        isCorrect: false,
      },
      {
        id: 'trap_4hi1_essay_list',
        label: 'Only wrote short bullet points instead of two separate 4-mark consequence paragraphs',
        isCorrect: false,
      },
    ],
    examinerVerdict:
      'Edexcel 4HI1 16-mark Essays require balanced analysis across both sides with precise supporting evidence and a sustained, criteria-led overall verdict.',
  };
}

/**
 * Builds "Spot the Cap" ONLY when a genuine lower-band `model_tiers` script exists.
 * Never fabricates or pads a student script.
 */
function buildExaminerDrill(rawQObj, qInfo) {
  const tiers = rawQObj?.model_tiers || null;
  let pickedTier = null;
  let pickedTierKey = '';

  const uid = String(qInfo.unitId || '');
  const isAqa = uid.startsWith('aqa_');
  const isOcr = uid.startsWith('ocr_');
  const isCie = uid.startsWith('cie_');
  const isIgcseEdexcel = uid.startsWith('igcse_edexcel_');

  if (tiers && typeof tiers === 'object') {
    const tierKeys = Object.keys(tiers);
    const lastKey = tierKeys.length >= 2 ? tierKeys[tierKeys.length - 1] : '';

    const preferredOrder = isAqa
      ? [
          'tier_l2',
          'tier_4m',
          'tier_6m',
          'tier_2m',
          'tier_1m',
          'tier_10m',
          'tier_8m',
          'tier_5m',
          'tier_3m',
          'tier_mid',
          'tier_low',
        ]
      : isOcr
        ? qInfo.marks >= 20
          ? ['tier_low', 'tier_mid', 'tier_l2', 'tier_10m', 'tier_8m', 'tier_6m', 'tier_5m', 'tier_4m', 'tier_3m', 'tier_2m', 'tier_1m']
          : ['tier_mid', 'tier_low', 'tier_l2', 'tier_10m', 'tier_8m', 'tier_6m', 'tier_5m', 'tier_4m', 'tier_3m', 'tier_2m', 'tier_1m']
        : isCie || isIgcseEdexcel
          ? ['tier_2', 'tier_1', 'tier_l2', 'tier_mid', 'tier_low']
          : [
              'tier_l2',
              'tier_11m',
              'tier_10m',
              'tier_8m',
              'tier_6m',
              'tier_5m',
              'tier_4m',
              'tier_3m',
              'tier_2m',
              'tier_1m',
              'tier_2',
              'tier_1',
              'tier_mid',
              'tier_low',
            ];

    for (const key of preferredOrder) {
      if (!tiers[key] || key === 'tier_top' || key === lastKey) continue;
      const tierNumMatch = key.match(/^tier_(\d+)m$/i);
      if (tierNumMatch && parseInt(tierNumMatch[1], 10) >= qInfo.marks) continue;
      if (qInfo.rawMarks === 2 && key === 'tier_2m') continue;
      if (typeof tiers[key] === 'string' && tiers[key].trim()) {
        pickedTier = { title: key.replace(/^tier_/, '').toUpperCase(), text: tiers[key] };
        pickedTierKey = key;
        break;
      }
      if (tiers[key] && tiers[key].text && stripHtml(tiers[key].text).trim()) {
        pickedTier = tiers[key];
        pickedTierKey = key;
        break;
      }
    }
  }

  // Zero-invention rule: if no real lower-band tier exists, hide "Spot the Cap" cleanly
  const studentPlain = pickedTier ? stripHtml(pickedTier.text).trim() : '';
  if (!pickedTier || !studentPlain) {
    return null;
  }

  const attemptBadge = `${pickedTier.title || 'Mid-Level Attempt'} · ${pickedTier.score || `${Math.max(1, Math.floor(qInfo.marks / 2))} / ${qInfo.marks} Marks`}`;
  let examinerVerdict = stripHtml(pickedTier.verdict || pickedTier.critique || '');

  const boardOverride =
    buildBoardExaminerDrillOverride({
      unitId: qInfo.unitId,
      family: qInfo.family,
      qType: rawQObj?.type || '',
      questionText: qInfo.question,
      marks: qInfo.marks,
      qCode: rawQObj?.qCode || rawQObj?.q_number || '',
      pickedTier,
      pickedTierKey,
    }) || buildIgcseExaminerDrillOverride(qInfo, rawQObj);

  let options;
  if (boardOverride && Array.isArray(boardOverride.options) && boardOverride.options.length === 3) {
    options = boardOverride.options;
    if (boardOverride.examinerVerdict) {
      examinerVerdict = boardOverride.examinerVerdict;
    }
  } else {
    const vLower = `${examinerVerdict} ${qInfo.family}`.toLowerCase();
    let correctId = 'flaw_causal';

    if (
      qInfo.family === 'inference' ||
      /unsupported|quotation|quote\s+from\s+the\s+source|omits\s+supporting|zero\s+specific|lacks\s+specific|add\s+one\s+specific\s+fact/.test(
        vLower,
      )
    ) {
      correctId = 'flaw_detail';
    } else if (
      (qInfo.family === 'verdict' || qInfo.family === 'interp_verdict') &&
      /unbalanced|one-sided|criteria|sustained\s+judgement|both\s+interpretations/.test(vLower)
    ) {
      correctId = 'flaw_judgement';
    } else {
      correctId = 'flaw_causal';
    }

    options = [
      {
        id: 'flaw_causal',
        label: 'Describes events chronologically instead of explaining causation, consequence, or significance',
        isCorrect: correctId === 'flaw_causal',
      },
      {
        id: 'flaw_detail',
        label: 'Makes a general assertion without precise dates, specialist terms, or supporting source evidence',
        isCorrect: correctId === 'flaw_detail',
      },
      {
        id: 'flaw_judgement',
        label: 'Lacks balanced evaluation across arguments and has no sustained judgement criteria',
        isCorrect: correctId === 'flaw_judgement',
      },
    ];
  }

  const upgradeParas = String(qInfo.modelHtml || '')
    .split(/<br\s*\/?>\s*<br\s*\/?>|<\/p>\s*<p[^>]*>/i)
    .map((p) => stripHtml(p))
    .filter(Boolean);
  const upgradeText = upgradeParas[0] || qInfo.plainModelText;

  return {
    attemptBadge,
    studentTextHtml: `<p>${escapeHtml(studentPlain)}</p>`,
    options,
    examinerVerdict:
      examinerVerdict ||
      'To reach the top mark band, support every analytical claim with precise factual evidence and link it directly back to the question focus.',
    upgradeSnippetHtml: `<p>${escapeHtml(upgradeText)}</p>`,
  };
}

function defaultExaminerTipForFamily(family, marks) {
  switch (family) {
    case 'features':
      return 'Give a clear feature in your first sentence, then add a second sentence of precise supporting detail (dates, names, or facts).';
    case 'inference':
      return 'Write two supported inferences: pair each valid deduction directly with a short quotation or specific detail from the source.';
    case 'followup':
      return 'Choose a specific detail from the source, ask a focused historical enquiry question, and name a contemporary archive record (e.g. RAMC hospital admission registers).';
    case 'comparison':
      return 'Identify one clear similarity or difference and support it with specific factual detail from BOTH named historical periods.';
    case 'interp_diff':
      return 'Contrast the overall claim/message of Interpretation 1 against Interpretation 2, backing each with a short quote.';
    case 'interp_why':
      return 'Explain that the historians gave weight to different primary evidence (linking Interpretation 1 to Source B and Interpretation 2 to Source C) or focused on different aspects.';
    case 'consequence_4':
      return 'State one clear consequence in sentence 1, then explain the specific historical impact it caused in 2–3 crisp sentences.';
    case 'consequence_8':
      return 'Write two separate 4-mark paragraphs—each identifying a distinct consequence and explaining its knock-on effect with accurate detail.';
    case 'narrative':
      return 'Organise 3 chronological paragraphs (Beginning → Catalyst/Development → Outcome) joined by causal connectives like "Consequently" and "As a direct result".';
    case 'importance':
      return 'Write two analytical paragraphs explaining WHY X mattered for Y—finish EVERY paragraph with a mini-judgement linking directly back to the second half of the question.';
    case 'utility':
      return 'Judge each source on BOTH Content (tested against your own contextual knowledge) and Provenance (author, date, purpose, audience).';
    case 'causation':
      return 'Write 3 PEEL paragraphs (2 stimulus + 1 own-knowledge factor; capped at 8/12 without a 3rd factor). No separate conclusion is needed, but finish EVERY paragraph with a mini-judgement tying your evidence back to the exact question.';
    case 'interp_verdict':
    case 'verdict':
      return `Evaluate arguments FOR and AGAINST the statement across 3 paragraphs using own knowledge${family === 'interp_verdict' ? ' and BOTH interpretations' : ''}, finishing every body paragraph with a mini-judgement linking back to the statement before delivering a sustained criteria-led verdict.`;
    case 'aqa_interp_diff_4':
      return 'Compare ONLY what Interpretations A and B say (content difference, backed by brief quotes). Save author, date, and purpose strictly for Q2.';
    case 'aqa_interp_why_4':
      return 'Focus 100% on provenance: explain WHY the authors’ backgrounds, dates, audiences, or purposes led them to reach different views.';
    case 'aqa_interp_convincing_8':
      return 'Test BOTH Interpretations A and B against accurate contextual knowledge (omitting own knowledge caps at Level 2, max 4/8; zero provenance marks).';
    case 'aqa_describe_4':
      return 'Point-marked (2 × 2m): write two distinct points (1m identification + 1m precise supporting knowledge each) in 5 minutes.';
    case 'aqa_in_what_ways_8':
      return 'Explain EFFECTS (not causes!) on contrasting social groups or across time with precise factual evidence for Level 4 Complexity.';
    case 'aqa_two_bullets_12':
      return 'Evaluate BOTH printed bullet points in depth (ignoring either caps at Level 2, max 6/12), show how they interacted, and reach a sustained comparative verdict (0 SPaG).';
    case 'aqa_source_know_4':
      return 'Pair one specific visual or written detail from Source A directly with accurate contextual knowledge (0 provenance marks in Q1).';
    case 'aqa_utility_12':
      return 'Judge BOTH Sources B and C on Content + Provenance + Contextual Knowledge, judging each strictly at its date and concluding with a comparative judgement.';
    case 'aqa_utility_8':
      return 'Evaluate Source A’s Content and Provenance (author, date, purpose) against contextual knowledge at its exact date (avoid dismissing cartoons as merely biased).';
    case 'aqa_account_8':
      return 'Trace 2–3 chronologically sequenced phases showing explicitly how and why one event triggered wider crisis escalation (not just storytelling).';
    case 'aqa_significance_8':
      return 'Explain two aspects of significance across short-term impact and longer-term legacy using precise named evidence.';
    case 'aqa_importance_8':
      return 'Develop two clear paragraphs explaining WHY the event/person was important, backed by exact historical detail.';
    case 'aqa_compare_8':
      return 'Compare two named periods/events explicitly side-by-side on thematic similarities (causes, methods, impact, or government response) with evidence from both.';
    case 'aqa_essay_16_spag':
    case 'aqa_factors_16_spag':
      return 'Evaluate the named factor against alternative factor(s) in depth (2+ eras on Health & the People), link factors explicitly, sustain a clear judgement, and write accurately for +4 SPaG marks.';
    case 'aqa_historic_env_16':
      return 'Connect concrete physical features of the historic site directly to wider Elizabethan/Norman context and weigh the named factor against alternatives (0 SPaG).';
    default:
      return `Support every analytical point with accurate dates and terminology tailored to this ${marks}-mark question.`;
  }
}

/**
 * Inline Stem Highlighter: visually splits question stems into [TOPIC / EVENT] vs [ENQUIRY LENS]
 * with zero noisy trapWarning wall-of-text banners.
 */
export function parseStemHighlight(questionStem, family) {
  const s = String(questionStem || '').trim();
  if (!s) {
    return { html: '', trapWarning: '' };
  }

  // 1. 8m Importance (Paper 2 Period Study Q3: "Explain the importance of X for Y.")
  const impMatch = s.match(
    /^(Explain\s+the\s+importance\s+of\s+|Analyse\s+the\s+significance\s+of\s+)(.+?)(\s+(?:for|in|to)\s+.+?)(\.?)$/i,
  );
  if (impMatch || family === 'importance') {
    if (impMatch) {
      return {
        html: `${escapeHtml(impMatch[1])}<span class="met-stem-topic">${escapeHtml(impMatch[2])}</span> <span class="met-stem-lens">${escapeHtml(impMatch[3].trim())}${escapeHtml(impMatch[4])}</span>`,
        trapWarning: '',
      };
    }
  }

  // 2. 8m Source Utility (Paper 1A Q2a / Paper 3 Q3a: "How useful are Sources B and C for an enquiry into X?")
  const utilMatch = s.match(
    /^(How\s+useful\s+(?:is|are)\s+)(Sources?\s+[A-Z](?:\s+and\s+(?:Source\s+)?[A-Z])?)(\s+for\s+an\s+enquiry\s+into\s+.+?)(\??)$/i,
  );
  if (utilMatch) {
    return {
      html: `${escapeHtml(utilMatch[1])}<span class="met-stem-topic">${escapeHtml(utilMatch[2])}</span> <span class="met-stem-lens">${escapeHtml(utilMatch[3].trim())}${escapeHtml(utilMatch[4] || '?')}</span>`,
      trapWarning: '',
    };
  }

  // 3. 16m Paper 3 Interpretation Verdict ("How far do you agree with Interpretation 2 about X?")
  const interpVerdictMatch = s.match(
    /^(How\s+far\s+do\s+you\s+agree\s+with\s+)(Interpretation\s+[12])(\s+about\s+[^?]+)(\??)(.*)$/i,
  );
  if (interpVerdictMatch) {
    const trailing = (interpVerdictMatch[5] || '')
      .replace(/\s*\[?\s*16\s*marks?(?:\s*\+\s*4\s*SPaG)?\s*\]?\.?$/i, '')
      .trim();
    return {
      html: `${escapeHtml(interpVerdictMatch[1])}<span class="met-stem-topic">${escapeHtml(interpVerdictMatch[2])}</span> <span class="met-stem-lens">${escapeHtml(interpVerdictMatch[3].trim())}${escapeHtml(interpVerdictMatch[4] || '?')}</span>${trailing ? ` <span style="opacity:0.78;font-weight:600;">${escapeHtml(trailing)}</span>` : ''}`,
      trapWarning: '',
    };
  }

  // 4. 16m Quoted Statement Essay (Paper 1 Q5/Q6 & Paper 2B Q3/Q4)
  const quoteVerdictMatch = s.match(
    /^([‘'“"].+?[’'”"]\.?\s*)(How\s+far\s+do\s+you\s+agree\??.*)$/i,
  );
  if (quoteVerdictMatch) {
    return {
      html: `<span class="met-stem-topic">${escapeHtml(quoteVerdictMatch[1].trim())}</span> <span class="met-stem-lens">${escapeHtml(quoteVerdictMatch[2].trim())}</span>`,
      trapWarning: '',
    };
  }

  // 5. 8m Analytical Narrative ("Write a narrative account analysing the key events of X in the years Y.")
  const narrMatch = s.match(
    /^(Write\s+a\s+narrative\s+account\s+analysing\s+)(.+?)(\s+in\s+the\s+(?:years|period)\s+.+?)(\.?)$/i,
  );
  if (narrMatch) {
    return {
      html: `${escapeHtml(narrMatch[1])}<span class="met-stem-topic">${escapeHtml(narrMatch[2])}</span> <span class="met-stem-lens">${escapeHtml(narrMatch[3].trim())}${escapeHtml(narrMatch[4])}</span>`,
      trapWarning: '',
    };
  }

  // 6. 12m Explain Why ("Explain why X in the years Y.")
  const whyMatch = s.match(
    /^(Explain\s+why\s+)(.+?)(\s+in\s+the\s+(?:years|period)\s+.+?)?(\.?)$/i,
  );
  if (whyMatch && family === 'causation') {
    const periodSpan = whyMatch[3]
      ? ` <span class="met-stem-lens">${escapeHtml(whyMatch[3].trim())}${escapeHtml(whyMatch[4])}</span>`
      : escapeHtml(whyMatch[4]);
    return {
      html: `${escapeHtml(whyMatch[1])}<span class="met-stem-topic">${escapeHtml(whyMatch[2])}</span>${periodSpan}`,
      trapWarning: '',
    };
  }

  // 7. 4m / 8m Consequence ("Explain one/two consequences of X.")
  const consMatch = s.match(
    /^(Explain\s+(?:one|two)\s+(?:distinct\s+)?consequences?\s+of\s+)(.+?)(\.?)$/i,
  );
  if (consMatch) {
    return {
      html: `${escapeHtml(consMatch[1])}<span class="met-stem-topic">${escapeHtml(consMatch[2])}</span>`,
      trapWarning: '',
    };
  }

  // 8. 4m Thematic Comparison ("Explain one way in which X was similar/different in A and B.")
  const compMatch = s.match(
    /^(Explain\s+one\s+way\s+in\s+which\s+)(.+?)(\s+(?:was|were)\s+(?:similar|different).+?)(\.?)$/i,
  );
  if (compMatch) {
    return {
      html: `${escapeHtml(compMatch[1])}<span class="met-stem-topic">${escapeHtml(compMatch[2])}</span> <span class="met-stem-lens">${escapeHtml(compMatch[3].trim())}${escapeHtml(compMatch[4])}</span>`,
      trapWarning: '',
    };
  }

  if (s.includes('\n')) {
    const htmlLines = s
      .split('\n')
      .map((line) =>
        escapeHtml(line).replace(
          /^((?:1\([a-d]\)|\([a-d]\)))\s+/,
          '<strong>$1</strong> ',
        ),
      )
      .join('<br>');
    return { html: htmlLines, trapWarning: '' };
  }
  return {
    html: escapeHtml(s),
    trapWarning: '',
  };
}

/**
 * Pure directory builder accepting already-loaded `unitData` (used by both browser loader and Node audits).
 */
export function buildUnitExamDirectoryFromData(rawUnitId, unitData = {}) {
  const unitId = resolveGcseExamUnitId(rawUnitId);
  const courseMeta = getGcseCourseMeta(unitId);
  const paperCode = getCanonicalGcsePaperCode(unitId);
  const rawLessons = Array.isArray(unitData?.lessons) ? unitData.lessons : [];
  const groupings = Array.isArray(unitData?.groupings) ? unitData.groupings : [];

  const ktMap = new Map();
  const normalizedLessons = [];
  const allQuestions = [];
  const tariffCounts = {
    all: 0,
    '4m': 0,
    '5m': 0,
    '6m': 0,
    '8m': 0,
    '10m': 0,
    '12m': 0,
    '15m': 0,
    '16m': 0,
    '20m': 0,
  };

  rawLessons.forEach((lesson, lessonIndex) => {
    const lessonMeta = {
      ...parseLessonKeyTopicMeta(unitId, lesson, lessonIndex, groupings),
      lessonIndex,
    };

    const normEp = normalizeLessonExamPractice(lesson, unitId, {
      lessonIndex,
      includeExtraMocks: true,
      excludeNonExaminedBackground: true,
    });
    const epContainer =
      normEp.rawShape === 'object' && lesson?.exam_practice && !Array.isArray(lesson.exam_practice)
        ? lesson.exam_practice
        : null;
    const combinedRaw = normEp.allQuestions;

    const vocabChips = Array.isArray(lesson?.vocab)
      ? lesson.vocab
          .filter((v) => v && v.term)
          .map((v) => ({
            term: String(v.term).trim(),
            definition: stripHtml(v.definition || v.meaning || ''),
          }))
      : [];

    const lessonQuestions = combinedRaw
      .map((rawQ, qIdx) => {
        const questionStem = cleanQuestionStem(
          rawQ.question || rawQ.questionText || rawQ.prompt || rawQ.text || '',
        );
        if (!questionStem) return null;

        const tariffMeta = normalizeExamTariff(rawQ);
        const { html: modelHtml, plain: plainModelText } = extractModelHtmlAndPlain(rawQ);
        if (!plainModelText) return null;

        const { stimulusBullets, sources } = resolveQuestionStimulusAndSources(
          rawQ,
          lesson,
          epContainer,
          normEp.questions,
        );

        const indicativeContent = Array.isArray(rawQ.indicativeContent)
          ? rawQ.indicativeContent
          : Array.isArray(rawQ.mark_scheme)
            ? rawQ.mark_scheme
            : [];

        const starterSentence = rawQ?.scaffolding?.sentence_starters?.[0] || '';

        const rawTip = stripHtml(
          rawQ.examiner_tip ||
            rawQ.examinerTips ||
            (Array.isArray(rawQ.tips) ? rawQ.tips.join(' ') : rawQ.tips) ||
            rawQ?.scaffolding?.guidance ||
            '',
        );
        const isCorruptAutoTip =
          !rawTip ||
          /\u2026|\.\.\.(?!\s*$)|Study\s+Source\s+[A-E]\.\s+How\s+could\s+you\s+follow\s+up|\.\s+plus\s+one\s+specific|\b(?:on|for|about)\s+\([ivx]+\)\s+/i.test(
            rawTip,
          );
        const examinerTip = isCorruptAutoTip
          ? defaultExaminerTipForFamily(tariffMeta.family, tariffMeta.marks)
          : rawTip;

        const lessonQuestionNum = qIdx + 1;
        const wagollSegments = buildWagollSegments(modelHtml, vocabChips, tariffMeta.family);

        const shortCleanTitle =
          lessonMeta.cleanTitle.length > 34
            ? `${lessonMeta.cleanTitle.slice(0, 32).trim()}…`
            : lessonMeta.cleanTitle;

        const stemHighlight = parseStemHighlight(questionStem, tariffMeta.family);
        const paceHint = getTariffPaceHint(tariffMeta.family, tariffMeta.marks);
        const scopePill = buildScopePill(tariffMeta.family, tariffMeta.marks, unitId, questionStem);

        const baseInfo = {
          id: `${unitId}_l${lessonIndex}_q${lessonQuestionNum}`,
          unitId,
          lessonIndex,
          lessonId: lesson?.id || `lesson_${lessonIndex + 1}`,
          lessonCode: lessonMeta.lessonCode,
          lessonTitle: lessonMeta.lessonTitle,
          cleanLessonTitle: lessonMeta.cleanTitle,
          lessonShortTag: `${lessonMeta.lessonCode} · ${shortCleanTitle}`,
          ktId: lessonMeta.ktId,
          ktBadge: lessonMeta.ktBadge,
          ktLabel: lessonMeta.ktLabel,
          lessonQuestionNum,
          question: questionStem,
          stemHighlight,
          dateFence: null,
          paceHint,
          scopePill,
          marks: tariffMeta.marks,
          rawMarks: tariffMeta.rawMarks,
          spagMarks: tariffMeta.spagMarks,
          tariffKey: tariffMeta.tariffKey,
          badgeLabel: tariffMeta.badgeLabel,
          minsSuggested: tariffMeta.minsSuggested,
          family: tariffMeta.family,
          isExtraPractice: Boolean(rawQ._isExtraMock),
          stimulusBullets,
          sources,
          modelHtml,
          plainModelText,
          wagollSegments,
          examinerTip,
          starterSentence,
          indicativeContent,
          vocabChips,
        };

        const tryIt = buildTryItConfig(baseInfo, lesson);
        const examinerCap = buildExaminerDrill(rawQ, baseInfo);

        const searchHaystack = [
          questionStem,
          lessonMeta.lessonTitle,
          lessonMeta.ktLabel,
          tariffMeta.badgeLabel,
          ...stimulusBullets,
          ...vocabChips.map((v) => v.term),
        ]
          .join(' ')
          .toLowerCase();

        return {
          ...baseInfo,
          tryIt,
          examinerCap,
          drills: {
            tryIt,
            examinerCap,
          },
          searchHaystack,
        };
      })
      .filter(Boolean);

    lessonQuestions.forEach((nq, idx) => {
      nq.lessonQuestionNum = idx + 1;
      nq.id = `${unitId}_l${lessonIndex}_q${idx + 1}`;
      tariffCounts.all += 1;
      if (tariffCounts[nq.tariffKey] !== undefined) {
        tariffCounts[nq.tariffKey] += 1;
      }
      allQuestions.push(nq);
    });

    const lessonEntry = {
      lessonIndex,
      lessonId: lesson?.id || `lesson_${lessonIndex + 1}`,
      lessonCode: lessonMeta.lessonCode,
      lessonTitle: lessonMeta.lessonTitle,
      cleanTitle: lessonMeta.cleanTitle,
      ktId: lessonMeta.ktId,
      ktBadge: lessonMeta.ktBadge,
      ktLabel: lessonMeta.ktLabel,
      questionCount: lessonQuestions.length,
      questions: lessonQuestions,
    };

    normalizedLessons.push(lessonEntry);

    if (!ktMap.has(lessonMeta.ktId)) {
      ktMap.set(lessonMeta.ktId, {
        ktId: lessonMeta.ktId,
        ktBadge: lessonMeta.ktBadge,
        ktTitle: lessonMeta.ktTitle,
        ktLabel: lessonMeta.ktLabel,
        lessons: [],
      });
    }
    ktMap.get(lessonMeta.ktId).lessons.push(lessonEntry);
  });

  return {
    unitId,
    courseMeta,
    paperCode,
    totalQuestions: allQuestions.length,
    tariffCounts,
    keyTopics: Array.from(ktMap.values()),
    lessons: normalizedLessons,
    allQuestions,
  };
}

/**
 * Hydrates and normalizes the full Key Topic & Lesson Exam Directory for a GCSE course.
 */
export async function buildUnitExamDirectory(rawUnitId, { forceRefresh = false } = {}) {
  const unitId = resolveGcseExamUnitId(rawUnitId);
  if (!forceRefresh && directoryCache.has(unitId)) {
    return directoryCache.get(unitId);
  }

  const unitData = (await ensureUnitLoaded(unitId)) || {};
  if (unitId.startsWith('aqa_')) {
    await ensureAqaMockBank(unitId);
  } else if (unitId.startsWith('cie_') || unitId.startsWith('igcse_edexcel_')) {
    await ensureCieMockBank(unitId);
  } else if (unitId.startsWith('ocr_')) {
    await ensureOcrMockBank();
  }
  const directory = buildUnitExamDirectoryFromData(unitId, unitData);
  directoryCache.set(unitId, directory);
  return directory;
}
