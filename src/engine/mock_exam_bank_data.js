/**
 * Auto-generated & curated Unseen Mock Question Bank per Unit & Lesson.
 * Split across Paper 1/2 and Paper 3 sub-modules for sub-500 KB Vite chunks.
 */
import { MOCK_BANK_P1_P2 } from './mock_exam_bank_p1_p2.js';
import { MOCK_BANK_P3 } from './mock_exam_bank_p3.js';
import { MOCK_BANK_RUSSIA_SOVIET_UNION } from './mock_exam_bank_russia_soviet_union.js';
import { MOCK_BANK_MAOS_CHINA } from './mock_exam_bank_maos_china.js';
import { MOCK_BANK_COLD_WAR } from './mock_exam_bank_cold_war.js';
import { MOCK_BANK_AMERICAN_WEST } from './mock_exam_bank_american_west.js';
import { MOCK_BANK_BRITISH_AMERICA } from './mock_exam_bank_british_america.js';
import { MOCK_BANK_SPAIN_NEW_WORLD } from './mock_exam_bank_spain_new_world.js';
import { MOCK_BANK_ANGLO_SAXON_NORMAN } from './mock_exam_bank_anglo_saxon_norman.js';
import { MOCK_BANK_RICHARD_AND_JOHN } from './mock_exam_bank_richard_and_john.js';
import { MOCK_BANK_HENRY_VIII_MINISTERS } from './mock_exam_bank_henry_viii_ministers.js';
import { MOCK_BANK_MIGRANTS_BRITAIN } from './mock_exam_bank_migrants_britain.js';
import { MOCK_BANK_WARFARE_BRITISH_SOCIETY } from './mock_exam_bank_warfare_british_society.js';
import { MOCK_BANK_CRIME_PUNISHMENT } from './mock_exam_bank_crime_punishment.js';

export const UNIT_LESSON_MOCK_QUESTIONS = {
  ...MOCK_BANK_P1_P2,
  ...MOCK_BANK_P3,
  ...MOCK_BANK_RUSSIA_SOVIET_UNION,
  ...MOCK_BANK_MAOS_CHINA,
  ...MOCK_BANK_COLD_WAR,
  ...MOCK_BANK_AMERICAN_WEST,
  ...MOCK_BANK_BRITISH_AMERICA,
  ...MOCK_BANK_SPAIN_NEW_WORLD,
  ...MOCK_BANK_ANGLO_SAXON_NORMAN,
  ...MOCK_BANK_RICHARD_AND_JOHN,
  ...MOCK_BANK_HENRY_VIII_MINISTERS,
  ...MOCK_BANK_MIGRANTS_BRITAIN,
  ...MOCK_BANK_WARFARE_BRITISH_SOCIETY,
  ...MOCK_BANK_CRIME_PUNISHMENT,
};

// AQA 8145 unseen mock banks are lazy-loaded per unit so exam-bank chunks stay strictly < 500 kB.
const aqaBankPromises = new Map();

export function ensureAqaMockBank(unitId) {
  const uid = String(unitId || '');
  if (!uid.startsWith('aqa_')) return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  if (aqaBankPromises.has(uid)) return aqaBankPromises.get(uid);
  let loader = null;
  if (uid === 'aqa_germany') {
    loader = () => import('./mock_exam_bank_aqa_germany.js').then((m) => m.MOCK_BANK_AQA_GERMANY);
  } else if (uid === 'aqa_america_opportunity') {
    loader = () => import('./mock_exam_bank_aqa_america_opportunity.js').then((m) => m.MOCK_BANK_AQA_AMERICA_OPPORTUNITY);
  } else if (uid === 'aqa_conflict_ww1') {
    loader = () => import('./mock_exam_bank_aqa_conflict_ww1.js').then((m) => m.MOCK_BANK_AQA_CONFLICT_WW1);
  } else if (uid === 'aqa_conflict_interwar') {
    loader = () => import('./mock_exam_bank_aqa_conflict_interwar.js').then((m) => m.MOCK_BANK_AQA_CONFLICT_INTERWAR);
  } else if (uid === 'aqa_cold_war') {
    loader = () => import('./mock_exam_bank_aqa_cold_war.js').then((m) => m.MOCK_BANK_AQA_COLD_WAR);
  } else if (uid === 'aqa_conflict_asia') {
    loader = () => import('./mock_exam_bank_aqa_conflict_asia.js').then((m) => m.MOCK_BANK_AQA_CONFLICT_ASIA);
  } else if (uid === 'aqa_health_people') {
    loader = () => import('./mock_exam_bank_aqa_health_people.js').then((m) => m.MOCK_BANK_AQA_HEALTH_PEOPLE);
  } else if (uid === 'aqa_power_people') {
    loader = () => import('./mock_exam_bank_aqa_power_people.js').then((m) => m.MOCK_BANK_AQA_POWER_PEOPLE);
  } else if (uid === 'aqa_migration_empires') {
    loader = () => import('./mock_exam_bank_aqa_migration_empires.js').then((m) => m.MOCK_BANK_AQA_MIGRATION_EMPIRES);
  } else if (uid === 'aqa_elizabethan_england') {
    loader = () => import('./mock_exam_bank_aqa_elizabethan_england.js').then((m) => m.MOCK_BANK_AQA_ELIZABETHAN_ENGLAND);
  } else if (uid === 'aqa_norman_england') {
    loader = () => import('./mock_exam_bank_aqa_norman_england.js').then((m) => m.MOCK_BANK_AQA_NORMAN_ENGLAND);
  }
  if (!loader) return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  const p = loader()
    .then((bank) => {
      if (bank) Object.assign(UNIT_LESSON_MOCK_QUESTIONS, bank);
      return UNIT_LESSON_MOCK_QUESTIONS;
    })
    .catch((err) => {
      aqaBankPromises.delete(uid);
      console.warn('AQA mock bank failed to load', uid, err);
      return UNIT_LESSON_MOCK_QUESTIONS;
    });
  aqaBankPromises.set(uid, p);
  return p;
}

// Cambridge IGCSE (0470/0977) unseen mock banks are lazy-loaded per unit.
const cieBankPromises = new Map();

export function ensureCieMockBank(unitId) {
  const uid = String(unitId || '');
  if (!uid.startsWith('cie_') && !uid.startsWith('igcse_edexcel_')) return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  if (cieBankPromises.has(uid)) return cieBankPromises.get(uid);
  let loader = null;
  if (uid === 'cie_20c_core') {
    loader = () => import('./mock_exam_bank_cie_20c_core.js').then((m) => m.MOCK_BANK_CIE_20C_CORE);
  } else if (uid === 'cie_germany') {
    loader = () => import('./mock_exam_bank_cie_germany.js').then((m) => m.MOCK_BANK_CIE_GERMANY);
  } else if (uid === 'cie_russia') {
    loader = () => import('./mock_exam_bank_cie_russia.js').then((m) => m.MOCK_BANK_CIE_RUSSIA);
  } else if (uid === 'cie_usa') {
    loader = () => import('./mock_exam_bank_cie_usa.js').then((m) => m.MOCK_BANK_CIE_USA);
  } else if (uid === 'cie_ww1') {
    loader = () => import('./mock_exam_bank_cie_ww1.js').then((m) => m.MOCK_BANK_CIE_WW1);
  } else if (uid === 'igcse_edexcel_germany') {
    loader = () => import('./mock_exam_bank_igcse_edexcel_germany.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_GERMANY);
  } else if (uid === 'igcse_edexcel_cold_war') {
    loader = () => import('./mock_exam_bank_igcse_edexcel_cold_war.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_COLD_WAR);
  } else if (uid === 'igcse_edexcel_ussr') {
    loader = () => import('./mock_exam_bank_igcse_edexcel_ussr.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_USSR);
  } else if (uid === 'igcse_edexcel_usa') {
    loader = () => import('./mock_exam_bank_igcse_edexcel_usa.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_USA);
  } else if (uid === 'igcse_edexcel_medicine') {
    loader = () => import('./mock_exam_bank_igcse_edexcel_medicine.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_MEDICINE);
  } else if (uid === 'igcse_edexcel_ww1') {
    loader = () => import('./mock_exam_bank_igcse_edexcel_ww1.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_WW1);
  }
  if (!loader) return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  const p = loader()
    .then((bank) => {
      if (bank) Object.assign(UNIT_LESSON_MOCK_QUESTIONS, bank);
      return UNIT_LESSON_MOCK_QUESTIONS;
    })
    .catch((err) => {
      cieBankPromises.delete(uid);
      console.warn('CIE mock bank failed to load', uid, err);
      return UNIT_LESSON_MOCK_QUESTIONS;
    });
  cieBankPromises.set(uid, p);
  return p;
}

// OCR J198 (Ancient History) unseen bank is lazy-loaded so it never sits in the main bundle.
let ocrBankLoaded = false;
let ocrBankPromise = null;

export function isOcrMockBankLoaded() {
  return ocrBankLoaded;
}

export function ensureOcrMockBank() {
  if (!ocrBankPromise) {
    ocrBankPromise = import('./mock_exam_bank_ocr.js')
      .then((m) => {
        Object.assign(UNIT_LESSON_MOCK_QUESTIONS, m.MOCK_BANK_OCR);
        ocrBankLoaded = true;
        return UNIT_LESSON_MOCK_QUESTIONS;
      })
      .catch((err) => {
        ocrBankPromise = null;
        console.warn('OCR mock bank failed to load', err);
        return UNIT_LESSON_MOCK_QUESTIONS;
      });
  }
  return ocrBankPromise;
}

export function getLessonMockQuestions(unitId, lessonId) {
  if (!unitId || !lessonId) return [];
  // Kick off the lazy OCR / AQA load in the background; later lesson views pick it up.
  if (!ocrBankLoaded && String(unitId).startsWith('ocr_')) ensureOcrMockBank();
  if (String(unitId).startsWith('aqa_') && !UNIT_LESSON_MOCK_QUESTIONS[unitId]) ensureAqaMockBank(unitId);
  if ((String(unitId).startsWith('cie_') || String(unitId).startsWith('igcse_edexcel_')) && !UNIT_LESSON_MOCK_QUESTIONS[unitId]) ensureCieMockBank(unitId);
  const unitMap = UNIT_LESSON_MOCK_QUESTIONS[unitId];
  if (!unitMap) return [];
  return unitMap[lessonId] || [];
}
