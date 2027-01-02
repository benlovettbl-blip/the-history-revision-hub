/**
 * Node-only synchronous mock exam bank aggregator for Vite static SEO pre-rendering (`vite.config.js`).
 * NEVER imported in browser bundles — browser code uses lazy-loaded `mock_exam_bank_data.js`.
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

export const NODE_ALL_MOCK_QUESTIONS = {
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

export function getLessonMockQuestionsNode(unitId, lessonId) {
  if (!unitId || !lessonId) return [];
  const unitMap = NODE_ALL_MOCK_QUESTIONS[unitId];
  return (unitMap && unitMap[lessonId]) || [];
}
