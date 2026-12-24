#!/usr/bin/env node
/**
 * scripts/lint_gcse_dok.cjs
 *
 * Invoked automatically by `scripts/sync_unit.cjs` (Step 1c) whenever any unit is synced.
 * Enforces Key-Topic-level Verbatim Specification Word-Lock (`audit_gcse_spec_word_lock.cjs --strict`)
 * across all registered GCSE / iGCSE / A-Level units while passing KS2/KS3 units cleanly.
 */

const { execFileSync } = require('child_process');
const path = require('path');

const unitId = process.argv[2];
const args = [path.join(__dirname, 'audit_gcse_spec_word_lock.cjs')];
if (unitId) args.push(unitId);
args.push('--strict');

try {
  execFileSync(process.execPath, args, { stdio: 'inherit' });
} catch (_) {
  process.exit(1);
}

// Outward Exam-Question Stem Spec-Lock Gate (strict on verified units; warning elsewhere until Waves A-C complete)
const STRICT_EXAM_STEM_UNITS = new Set([
  'eee',
  'henry_viii_ministers',
  'migrants_britain',
  'crime_punishment',
  'warfare_british_society',
  'edexcel_medicine',
  'weimar_nazi_germany',
  'usa',
  'russia_soviet_union',
  'maos_china',
  'cme_new',
  'gcse_cold_war',
  'anglo_saxon_norman',
  'richard_and_john',
  'american_west',
  'british_america',
  'spain_new_world',
  'aqa_germany',
  'aqa_conflict_interwar',
  'aqa_conflict_ww1',
  'aqa_conflict_asia',
  'aqa_cold_war',
  'aqa_health_people',
  'aqa_elizabethan_england',
  'aqa_america_opportunity',
  'aqa_norman_england',
  'aqa_power_people',
  'aqa_migration_empires',
  'ocr_persian_empire',
  'ocr_alexander',
  'ocr_foundations_of_rome',
  'ocr_cleopatra',
  'cie_20c_core',
]);
const examArgs = [path.join(__dirname, 'audit_exam_question_spec_lock.cjs')];
if (unitId) examArgs.push(unitId);
if (unitId && STRICT_EXAM_STEM_UNITS.has(unitId)) examArgs.push('--strict');

try {
  execFileSync(process.execPath, examArgs, { stdio: 'inherit' });
} catch (_) {
  process.exit(1);
}
