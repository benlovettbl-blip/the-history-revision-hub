/**
 * Auto-generated & curated Unseen Mock Question Bank per Unit & Lesson.
 * Split across Paper 1/2 and Paper 3 sub-modules for sub-500 KB Vite chunks.
 */
import { MOCK_BANK_P1_P2 } from './mock_exam_bank_p1_p2.js';
import { MOCK_BANK_P3 } from './mock_exam_bank_p3.js';
import { MOCK_BANK_COLD_WAR } from './mock_exam_bank_cold_war.js';
import { MOCK_BANK_AMERICAN_WEST } from './mock_exam_bank_american_west.js';
import { MOCK_BANK_ANGLO_SAXON_NORMAN } from './mock_exam_bank_anglo_saxon_norman.js';
import { MOCK_BANK_HENRY_VIII_MINISTERS } from './mock_exam_bank_henry_viii_ministers.js';
import { MOCK_BANK_MIGRANTS_BRITAIN } from './mock_exam_bank_migrants_britain.js';
import { MOCK_BANK_CRIME_PUNISHMENT } from './mock_exam_bank_crime_punishment.js';

export const UNIT_LESSON_MOCK_QUESTIONS = {
  ...MOCK_BANK_P1_P2,
  ...MOCK_BANK_P3,
  ...MOCK_BANK_COLD_WAR,
  ...MOCK_BANK_AMERICAN_WEST,
  ...MOCK_BANK_ANGLO_SAXON_NORMAN,
  ...MOCK_BANK_HENRY_VIII_MINISTERS,
  ...MOCK_BANK_MIGRANTS_BRITAIN,
  ...MOCK_BANK_CRIME_PUNISHMENT,
};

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
  // Kick off the lazy OCR load in the background; later lesson views pick it up.
  if (!ocrBankLoaded && String(unitId).startsWith('ocr_')) ensureOcrMockBank();
  const unitMap = UNIT_LESSON_MOCK_QUESTIONS[unitId];
  if (!unitMap) return [];
  return unitMap[lessonId] || [];
}
