/**
 * Lazy-Loaded Unseen Mock Question Bank per Unit & Lesson (`src/engine/mock_exam_bank_data.js`)
 *
 * ALL board mock banks (Edexcel P1/P2/P3, AQA 8145, Cambridge CIE 0470, Edexcel IGCSE 4HI1,
 * and OCR J198) load dynamically per unit ONLY when opening Exam Practice / Mock Review /
 * Extra Unseen Questions — keeping initial Chromebook & mobile lesson loads 0 KB for exam banks.
 */

export const UNIT_LESSON_MOCK_QUESTIONS = {};

const loadedUnitIds = new Set();
const unitBankPromises = new Map();

const EDEXCEL_BANK_LOADERS = {
  edexcel_medicine: () => import('./mock_exam_bank_p1_p2.js').then((m) => m.MOCK_BANK_P1_P2),
  eee: () => import('./mock_exam_bank_p1_p2.js').then((m) => m.MOCK_BANK_P1_P2),
  cme_new: () => import('./mock_exam_bank_p1_p2.js').then((m) => m.MOCK_BANK_P1_P2),
  gcse_middle_east_1945_1995: () => import('./mock_exam_bank_p1_p2.js').then((m) => m.MOCK_BANK_P1_P2),
  weimar_nazi_germany: () => import('./mock_exam_bank_p3.js').then((m) => m.MOCK_BANK_P3),
  usa: () => import('./mock_exam_bank_p3.js').then((m) => m.MOCK_BANK_P3),
  russia_soviet_union: () => import('./mock_exam_bank_russia_soviet_union.js').then((m) => m.MOCK_BANK_RUSSIA_SOVIET_UNION),
  maos_china: () => import('./mock_exam_bank_maos_china.js').then((m) => m.MOCK_BANK_MAOS_CHINA),
  gcse_cold_war: () => import('./mock_exam_bank_cold_war.js').then((m) => m.MOCK_BANK_COLD_WAR),
  cold_war: () => import('./mock_exam_bank_cold_war.js').then((m) => m.MOCK_BANK_COLD_WAR),
  american_west: () => import('./mock_exam_bank_american_west.js').then((m) => m.MOCK_BANK_AMERICAN_WEST),
  british_america: () => import('./mock_exam_bank_british_america.js').then((m) => m.MOCK_BANK_BRITISH_AMERICA),
  spain_new_world: () => import('./mock_exam_bank_spain_new_world.js').then((m) => m.MOCK_BANK_SPAIN_NEW_WORLD),
  anglo_saxon_norman: () => import('./mock_exam_bank_anglo_saxon_norman.js').then((m) => m.MOCK_BANK_ANGLO_SAXON_NORMAN),
  richard_and_john: () => import('./mock_exam_bank_richard_and_john.js').then((m) => m.MOCK_BANK_RICHARD_AND_JOHN),
  henry_viii_ministers: () => import('./mock_exam_bank_henry_viii_ministers.js').then((m) => m.MOCK_BANK_HENRY_VIII_MINISTERS),
  migrants_britain: () => import('./mock_exam_bank_migrants_britain.js').then((m) => m.MOCK_BANK_MIGRANTS_BRITAIN),
  warfare_british_society: () => import('./mock_exam_bank_warfare_british_society.js').then((m) => m.MOCK_BANK_WARFARE_BRITISH_SOCIETY),
  crime_punishment: () => import('./mock_exam_bank_crime_punishment.js').then((m) => m.MOCK_BANK_CRIME_PUNISHMENT),
};

const AQA_BANK_LOADERS = {
  aqa_germany: () => import('./mock_exam_bank_aqa_germany.js').then((m) => m.MOCK_BANK_AQA_GERMANY),
  aqa_america_opportunity: () => import('./mock_exam_bank_aqa_america_opportunity.js').then((m) => m.MOCK_BANK_AQA_AMERICA_OPPORTUNITY),
  aqa_conflict_ww1: () => import('./mock_exam_bank_aqa_conflict_ww1.js').then((m) => m.MOCK_BANK_AQA_CONFLICT_WW1),
  aqa_conflict_interwar: () => import('./mock_exam_bank_aqa_conflict_interwar.js').then((m) => m.MOCK_BANK_AQA_CONFLICT_INTERWAR),
  aqa_cold_war: () => import('./mock_exam_bank_aqa_cold_war.js').then((m) => m.MOCK_BANK_AQA_COLD_WAR),
  aqa_conflict_asia: () => import('./mock_exam_bank_aqa_conflict_asia.js').then((m) => m.MOCK_BANK_AQA_CONFLICT_ASIA),
  aqa_health_people: () => import('./mock_exam_bank_aqa_health_people.js').then((m) => m.MOCK_BANK_AQA_HEALTH_PEOPLE),
  aqa_power_people: () => import('./mock_exam_bank_aqa_power_people.js').then((m) => m.MOCK_BANK_AQA_POWER_PEOPLE),
  aqa_migration_empires: () => import('./mock_exam_bank_aqa_migration_empires.js').then((m) => m.MOCK_BANK_AQA_MIGRATION_EMPIRES),
  aqa_elizabethan_england: () => import('./mock_exam_bank_aqa_elizabethan_england.js').then((m) => m.MOCK_BANK_AQA_ELIZABETHAN_ENGLAND),
  aqa_norman_england: () => import('./mock_exam_bank_aqa_norman_england.js').then((m) => m.MOCK_BANK_AQA_NORMAN_ENGLAND),
};

const CIE_IGCSE_BANK_LOADERS = {
  cie_20c_core: () => import('./mock_exam_bank_cie_20c_core.js').then((m) => m.MOCK_BANK_CIE_20C_CORE),
  cie_germany: () => import('./mock_exam_bank_cie_germany.js').then((m) => m.MOCK_BANK_CIE_GERMANY),
  cie_russia: () => import('./mock_exam_bank_cie_russia.js').then((m) => m.MOCK_BANK_CIE_RUSSIA),
  cie_usa: () => import('./mock_exam_bank_cie_usa.js').then((m) => m.MOCK_BANK_CIE_USA),
  cie_ww1: () => import('./mock_exam_bank_cie_ww1.js').then((m) => m.MOCK_BANK_CIE_WW1),
  igcse_edexcel_germany: () => import('./mock_exam_bank_igcse_edexcel_germany.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_GERMANY),
  igcse_edexcel_cold_war: () => import('./mock_exam_bank_igcse_edexcel_cold_war.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_COLD_WAR),
  igcse_edexcel_ussr: () => import('./mock_exam_bank_igcse_edexcel_ussr.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_USSR),
  igcse_edexcel_usa: () => import('./mock_exam_bank_igcse_edexcel_usa.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_USA),
  igcse_edexcel_medicine: () => import('./mock_exam_bank_igcse_edexcel_medicine.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_MEDICINE),
  igcse_edexcel_ww1: () => import('./mock_exam_bank_igcse_edexcel_ww1.js').then((m) => m.MOCK_BANK_IGCSE_EDEXCEL_WW1),
};

const ALL_UNIT_BANK_LOADERS = {
  ...EDEXCEL_BANK_LOADERS,
  ...AQA_BANK_LOADERS,
  ...CIE_IGCSE_BANK_LOADERS,
};

let ocrBankLoaded = false;
let ocrBankPromise = null;

export function isOcrMockBankLoaded() {
  return ocrBankLoaded;
}

export function unitHasMockBank(unitId) {
  const uid = String(unitId || '').trim();
  return Boolean(uid && (ALL_UNIT_BANK_LOADERS[uid] || uid.startsWith('ocr_')));
}

export function isUnitMockBankLoaded(unitId) {
  const uid = String(unitId || '').trim();
  if (!uid) return true;
  if (uid.startsWith('ocr_')) return ocrBankLoaded;
  if (!ALL_UNIT_BANK_LOADERS[uid]) return true;
  return loadedUnitIds.has(uid) || Boolean(UNIT_LESSON_MOCK_QUESTIONS[uid]);
}

export function ensureOcrMockBank() {
  if (!ocrBankPromise) {
    ocrBankPromise = import('./mock_exam_bank_ocr.js')
      .then((m) => {
        if (m && m.MOCK_BANK_OCR) {
          Object.assign(UNIT_LESSON_MOCK_QUESTIONS, m.MOCK_BANK_OCR);
          for (const k of Object.keys(m.MOCK_BANK_OCR)) loadedUnitIds.add(k);
        }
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

export function ensureUnitMockBank(unitId) {
  const uid = String(unitId || '').trim();
  if (!uid) return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  if (uid.startsWith('ocr_')) return ensureOcrMockBank();
  if (loadedUnitIds.has(uid) || UNIT_LESSON_MOCK_QUESTIONS[uid]) {
    loadedUnitIds.add(uid);
    return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  }
  if (unitBankPromises.has(uid)) return unitBankPromises.get(uid);

  const loader = ALL_UNIT_BANK_LOADERS[uid];
  if (!loader) return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);

  const p = loader()
    .then((bank) => {
      if (bank) {
        Object.assign(UNIT_LESSON_MOCK_QUESTIONS, bank);
        for (const k of Object.keys(bank)) loadedUnitIds.add(k);
      }
      loadedUnitIds.add(uid);
      return UNIT_LESSON_MOCK_QUESTIONS;
    })
    .catch((err) => {
      unitBankPromises.delete(uid);
      console.warn('Unit mock bank failed to load', uid, err);
      return UNIT_LESSON_MOCK_QUESTIONS;
    });
  unitBankPromises.set(uid, p);
  return p;
}

export function ensureAqaMockBank(unitId) {
  const uid = String(unitId || '');
  if (!uid.startsWith('aqa_')) return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  return ensureUnitMockBank(uid);
}

export function ensureCieMockBank(unitId) {
  const uid = String(unitId || '');
  if (!uid.startsWith('cie_') && !uid.startsWith('igcse_edexcel_')) {
    return Promise.resolve(UNIT_LESSON_MOCK_QUESTIONS);
  }
  return ensureUnitMockBank(uid);
}

export function getLessonMockQuestions(unitId, lessonId) {
  if (!unitId || !lessonId) return [];
  const unitMap = UNIT_LESSON_MOCK_QUESTIONS[unitId];
  if (!unitMap) return [];
  return unitMap[lessonId] || [];
}
