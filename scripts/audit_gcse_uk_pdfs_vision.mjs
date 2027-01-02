#!/usr/bin/env node
/**
 * scripts/audit_gcse_uk_pdfs_vision.mjs
 *
 * Strictly READ-ONLY Gemini Vision (`gemini-4-neon`) 50%-off Batch Proofreader
 * covering ALL remaining unaudited UK GCSE Master Textbooks and Master Pupil
 * Workbooks across AQA GCSE 8145 (11 units) and Pearson Edexcel GCSE 1HI0
 * (17 units), complementing the 11 UK GCSE PDFs already audited in
 * `scripts/audit_school_pdfs_vision.mjs`.
 *
 * Modifies ZERO PDFs. Uses Gemini Batch API (50% discount) with 8-page chunks
 * (auto-halved to 4 pages if > 5.5 MB raw) and `--resume` caching.
 * Searches local `public/pdfs`, `C:\Projects\historystep\public\pdfs`, and
 * automatically downloads any R2-only PDF into `temp_backups/gcse_uk_vision_cache/`.
 *
 * Usage:
 *   node scripts/audit_gcse_uk_pdfs_vision.mjs --wave=aqa-tb --dry-run
 *   node scripts/audit_gcse_uk_pdfs_vision.mjs --wave=aqa-tb --resume
 *   node scripts/audit_gcse_uk_pdfs_vision.mjs --wave=all --aggregate
 */

import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';

const ROOT = path.resolve(process.cwd());
const MODEL = 'gemini-4-neon';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const R2_PDF_BASE = 'https://media.historystep.co.uk/pdfs';

const CACHE_DIR = path.join(ROOT, 'temp_backups', 'gcse_uk_vision_cache');
const PDF_SEARCH_ROOTS = [
  path.join(ROOT, 'public', 'pdfs'),
  CACHE_DIR,
  'C:\\Projects\\historystep\\public\\pdfs',
];

const OUT_DIR = path.join(ROOT, 'audits', 'gcse_uk_pdfs_vision');
const DRIVE_MIRROR = 'G:\\My Drive\\HistoryStep Exports\\audits\\GCSE_UK_PRINT_VISION_PROOFREAD_MASTER.md';

const MAX_BATCH_INLINE_BYTES = 11 * 1024 * 1024;
const MAX_REQUESTS_PER_BATCH = 4;
const HARD_PAGE_CAP = 750;

// Rough GBP pricing for gemini-4-neon Batch API (50% off standard, ~£0.79/USD)
const GBP_PER_M_IN = 0.80;
const GBP_PER_M_OUT = 4.00; // candidates + thoughts

const GCSE_UK_ITEMS = [
  // =========================================================================
  // WAVE 1: AQA 8145 UNAUDITED MASTER TEXTBOOKS (18 PDFs — skips aqa_germany & aqa_cold_war)
  // =========================================================================
  { wave: 'aqa-tb', unitId: 'aqa_conflict_interwar', slug: 'aqa_conflict_interwar_textbook', kind: 'textbook', title: 'AQA Conflict & Tension: Inter-War Years Master Textbook', board: 'AQA GCSE 8145/1B/B', rel: 'aqa_conflict_interwar_textbook.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_conflict_ww1', slug: 'aqa_conflict_ww1_textbook', kind: 'textbook', title: 'AQA Conflict & Tension: First World War Master Textbook', board: 'AQA GCSE 8145/1B/A', rel: 'aqa_conflict_ww1_textbook.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_conflict_asia', slug: 'aqa_conflict_asia_textbook', kind: 'textbook', title: 'AQA Conflict & Tension in Asia 1950–1975 Master Textbook', board: 'AQA GCSE 8145/1B/D', rel: 'aqa_conflict_asia_textbook.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_america_opportunity', slug: 'aqa_america_opportunity_textbook', kind: 'textbook', title: 'AQA America 1920–1973: Opportunity & Inequality Master Textbook', board: 'AQA GCSE 8145/1A/D', rel: 'aqa_america_opportunity_textbook.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_elizabethan_england', slug: 'aqa_elizabethan_england_textbook', kind: 'textbook', title: 'AQA Elizabethan England c1568–1603 Master Textbook', board: 'AQA GCSE 8145/2B/C', rel: 'aqa_elizabethan_england_textbook.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_norman_england', slug: 'aqa_norman_england_textbook', kind: 'textbook', title: 'AQA Norman England c1066–c1100 Master Textbook', board: 'AQA GCSE 8145/2B/A', rel: 'aqa_norman_england_textbook.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_health_people', slug: 'aqa_health_people_textbook_medieval', kind: 'textbook', title: 'AQA Health & the People — Part 1 Medieval Master Textbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_textbook_medieval.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_health_people', slug: 'aqa_health_people_textbook_renaissance', kind: 'textbook', title: 'AQA Health & the People — Part 2 Renaissance Master Textbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_textbook_renaissance.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_health_people', slug: 'aqa_health_people_textbook_nineteenth', kind: 'textbook', title: 'AQA Health & the People — Part 3 19th Century Master Textbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_textbook_nineteenth.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_health_people', slug: 'aqa_health_people_textbook_modern', kind: 'textbook', title: 'AQA Health & the People — Part 4 Modern Master Textbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_textbook_modern.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_power_people', slug: 'aqa_power_people_textbook_part1', kind: 'textbook', title: 'AQA Power & the People — Part 1 Master Textbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_textbook_part1.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_power_people', slug: 'aqa_power_people_textbook_part2', kind: 'textbook', title: 'AQA Power & the People — Part 2 Master Textbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_textbook_part2.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_power_people', slug: 'aqa_power_people_textbook_part3', kind: 'textbook', title: 'AQA Power & the People — Part 3 Master Textbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_textbook_part3.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_power_people', slug: 'aqa_power_people_textbook_part4', kind: 'textbook', title: 'AQA Power & the People — Part 4 Master Textbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_textbook_part4.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_textbook_part1', kind: 'textbook', title: 'AQA Migration, Empires & the People — Part 1 Master Textbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_textbook_part1.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_textbook_part2', kind: 'textbook', title: 'AQA Migration, Empires & the People — Part 2 Master Textbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_textbook_part2.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_textbook_part3', kind: 'textbook', title: 'AQA Migration, Empires & the People — Part 3 Master Textbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_textbook_part3.pdf' },
  { wave: 'aqa-tb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_textbook_part4', kind: 'textbook', title: 'AQA Migration, Empires & the People — Part 4 Master Textbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_textbook_part4.pdf' },

  // =========================================================================
  // WAVE 2: AQA 8145 MASTER PUPIL WORKBOOKS (20 PDFs — all 11 units)
  // =========================================================================
  { wave: 'aqa-wb', unitId: 'aqa_germany', slug: 'aqa_germany_pupil_workbook', kind: 'workbook', title: 'AQA Germany 1890–1945 Pupil Workbook', board: 'AQA GCSE 8145/1A/B', rel: 'aqa_germany_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_conflict_interwar', slug: 'aqa_conflict_interwar_pupil_workbook', kind: 'workbook', title: 'AQA Conflict & Tension: Inter-War Years Pupil Workbook', board: 'AQA GCSE 8145/1B/B', rel: 'aqa_conflict_interwar_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_conflict_ww1', slug: 'aqa_conflict_ww1_pupil_workbook', kind: 'workbook', title: 'AQA Conflict & Tension: First World War Pupil Workbook', board: 'AQA GCSE 8145/1B/A', rel: 'aqa_conflict_ww1_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_cold_war', slug: 'aqa_cold_war_pupil_workbook', kind: 'workbook', title: 'AQA Conflict & Tension: East & West (Cold War) Pupil Workbook', board: 'AQA GCSE 8145/1B/C', rel: 'aqa_cold_war_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_conflict_asia', slug: 'aqa_conflict_asia_pupil_workbook', kind: 'workbook', title: 'AQA Conflict & Tension in Asia 1950–1975 Pupil Workbook', board: 'AQA GCSE 8145/1B/D', rel: 'aqa_conflict_asia_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_america_opportunity', slug: 'aqa_america_opportunity_pupil_workbook', kind: 'workbook', title: 'AQA America 1920–1973 Pupil Workbook', board: 'AQA GCSE 8145/1A/D', rel: 'aqa_america_opportunity_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_elizabethan_england', slug: 'aqa_elizabethan_england_pupil_workbook', kind: 'workbook', title: 'AQA Elizabethan England c1568–1603 Pupil Workbook', board: 'AQA GCSE 8145/2B/C', rel: 'aqa_elizabethan_england_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_norman_england', slug: 'aqa_norman_england_pupil_workbook', kind: 'workbook', title: 'AQA Norman England c1066–c1100 Pupil Workbook', board: 'AQA GCSE 8145/2B/A', rel: 'aqa_norman_england_pupil_workbook.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_health_people', slug: 'aqa_health_people_pupil_workbook_medieval', kind: 'workbook', title: 'AQA Health & the People — Part 1 Medieval Pupil Workbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_pupil_workbook_medieval.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_health_people', slug: 'aqa_health_people_pupil_workbook_renaissance', kind: 'workbook', title: 'AQA Health & the People — Part 2 Renaissance Pupil Workbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_pupil_workbook_renaissance.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_health_people', slug: 'aqa_health_people_pupil_workbook_nineteenth', kind: 'workbook', title: 'AQA Health & the People — Part 3 19th Century Pupil Workbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_pupil_workbook_nineteenth.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_health_people', slug: 'aqa_health_people_pupil_workbook_modern', kind: 'workbook', title: 'AQA Health & the People — Part 4 Modern Pupil Workbook', board: 'AQA GCSE 8145/2A/A', rel: 'aqa_health_people_pupil_workbook_modern.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_power_people', slug: 'aqa_power_people_pupil_workbook_part1', kind: 'workbook', title: 'AQA Power & the People — Part 1 Pupil Workbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_pupil_workbook_part1.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_power_people', slug: 'aqa_power_people_pupil_workbook_part2', kind: 'workbook', title: 'AQA Power & the People — Part 2 Pupil Workbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_pupil_workbook_part2.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_power_people', slug: 'aqa_power_people_pupil_workbook_part3', kind: 'workbook', title: 'AQA Power & the People — Part 3 Pupil Workbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_pupil_workbook_part3.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_power_people', slug: 'aqa_power_people_pupil_workbook_part4', kind: 'workbook', title: 'AQA Power & the People — Part 4 Pupil Workbook', board: 'AQA GCSE 8145/2A/B', rel: 'aqa_power_people_pupil_workbook_part4.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_pupil_workbook_part1', kind: 'workbook', title: 'AQA Migration, Empires & the People — Part 1 Pupil Workbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_pupil_workbook_part1.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_pupil_workbook_part2', kind: 'workbook', title: 'AQA Migration, Empires & the People — Part 2 Pupil Workbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_pupil_workbook_part2.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_pupil_workbook_part3', kind: 'workbook', title: 'AQA Migration, Empires & the People — Part 3 Pupil Workbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_pupil_workbook_part3.pdf' },
  { wave: 'aqa-wb', unitId: 'aqa_migration_empires', slug: 'aqa_migration_empires_pupil_workbook_part4', kind: 'workbook', title: 'AQA Migration, Empires & the People — Part 4 Pupil Workbook', board: 'AQA GCSE 8145/2A/C', rel: 'aqa_migration_empires_pupil_workbook_part4.pdf' },

  // =========================================================================
  // WAVE 3: EDEXCEL 1HI0 UNAUDITED MASTER TEXTBOOKS (21 PDFs)
  // =========================================================================
  { wave: 'edexcel-tb', unitId: 'gcse_cold_war', slug: 'gcse_cold_war_textbook_KT2', kind: 'textbook', title: 'Edexcel Superpower Relations (Cold War) KT2 Master Textbook', board: 'Edexcel GCSE 1HI0/P4', rel: 'gcse_cold_war_textbook_KT2.pdf' },
  { wave: 'edexcel-tb', unitId: 'gcse_cold_war', slug: 'gcse_cold_war_textbook_KT3', kind: 'textbook', title: 'Edexcel Superpower Relations (Cold War) KT3 Master Textbook', board: 'Edexcel GCSE 1HI0/P4', rel: 'gcse_cold_war_textbook_KT3.pdf' },
  { wave: 'edexcel-tb', unitId: 'edexcel_medicine', slug: 'edexcel_medicine_textbook_renaissance', kind: 'textbook', title: 'Edexcel Medicine in Britain — Renaissance Master Textbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_textbook_renaissance.pdf' },
  { wave: 'edexcel-tb', unitId: 'edexcel_medicine', slug: 'edexcel_medicine_textbook_18th_19th', kind: 'textbook', title: 'Edexcel Medicine in Britain — 18th & 19th Century Master Textbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_textbook_18th_19th.pdf' },
  { wave: 'edexcel-tb', unitId: 'eee', slug: 'eee_textbook', kind: 'textbook', title: 'Edexcel Early Elizabethan England 28p Master Textbook', board: 'Edexcel GCSE 1HI0/B4', rel: 'eee_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'usa', slug: 'usa_textbook', kind: 'textbook', title: 'Edexcel The USA 1954–75: Conflict at Home & Abroad Master Textbook', board: 'Edexcel GCSE 1HI0/33', rel: 'usa_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'warfare_british_society', slug: 'warfare_british_society_textbook', kind: 'textbook', title: 'Edexcel Warfare & British Society Master Textbook', board: 'Edexcel GCSE 1HI0/12', rel: 'warfare_british_society_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'migrants_britain', slug: 'migrants_britain_textbook_medieval', kind: 'textbook', title: 'Edexcel Migrants in Britain — Medieval Master Textbook', board: 'Edexcel GCSE 1HI0/13', rel: 'migrants_britain_textbook_medieval.pdf' },
  { wave: 'edexcel-tb', unitId: 'migrants_britain', slug: 'migrants_britain_textbook_early_modern', kind: 'textbook', title: 'Edexcel Migrants in Britain — Early Modern Master Textbook', board: 'Edexcel GCSE 1HI0/13', rel: 'migrants_britain_textbook_early_modern.pdf' },
  { wave: 'edexcel-tb', unitId: 'migrants_britain', slug: 'migrants_britain_textbook_18th_19th', kind: 'textbook', title: 'Edexcel Migrants in Britain — 18th & 19th Century Master Textbook', board: 'Edexcel GCSE 1HI0/13', rel: 'migrants_britain_textbook_18th_19th.pdf' },
  { wave: 'edexcel-tb', unitId: 'migrants_britain', slug: 'migrants_britain_textbook_modern', kind: 'textbook', title: 'Edexcel Migrants in Britain — Modern Master Textbook', board: 'Edexcel GCSE 1HI0/13', rel: 'migrants_britain_textbook_modern.pdf' },
  { wave: 'edexcel-tb', unitId: 'migrants_britain', slug: 'migrants_britain_textbook_notting_hill', kind: 'textbook', title: 'Edexcel Migrants in Britain — Notting Hill Master Textbook', board: 'Edexcel GCSE 1HI0/13', rel: 'migrants_britain_textbook_notting_hill.pdf' },
  { wave: 'edexcel-tb', unitId: 'anglo_saxon_norman', slug: 'anglo_saxon_norman_textbook', kind: 'textbook', title: 'Edexcel Anglo-Saxon & Norman England Master Textbook', board: 'Edexcel GCSE 1HI0/B1', rel: 'anglo_saxon_norman_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'richard_and_john', slug: 'richard_and_john_textbook', kind: 'textbook', title: 'Edexcel The Reigns of King Richard I & King John Master Textbook', board: 'Edexcel GCSE 1HI0/B2', rel: 'richard_and_john_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'henry_viii_ministers', slug: 'henry_viii_ministers_textbook', kind: 'textbook', title: 'Edexcel Henry VIII & His Ministers Master Textbook', board: 'Edexcel GCSE 1HI0/B3', rel: 'henry_viii_ministers_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'spain_new_world', slug: 'spain_new_world_textbook', kind: 'textbook', title: 'Edexcel Spain & the New World Master Textbook', board: 'Edexcel GCSE 1HI0/P1', rel: 'spain_new_world_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'british_america', slug: 'british_america_textbook', kind: 'textbook', title: 'Edexcel British America 1713–83 Master Textbook', board: 'Edexcel GCSE 1HI0/P2', rel: 'british_america_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'american_west', slug: 'american_west_textbook', kind: 'textbook', title: 'Edexcel The American West c1835–c1895 Master Textbook', board: 'Edexcel GCSE 1HI0/P3', rel: 'american_west_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'russia_soviet_union', slug: 'russia_soviet_union_28p_master_textbook', kind: 'textbook', title: 'Edexcel Russia & the Soviet Union 1917–41 Master Textbook', board: 'Edexcel GCSE 1HI0/30', rel: 'russia_soviet_union_28p_master_textbook.pdf' },
  { wave: 'edexcel-tb', unitId: 'maos_china', slug: 'maos_china_28p_master_textbook', kind: 'textbook', title: 'Edexcel Mao’s China 1945–76 Master Textbook', board: 'Edexcel GCSE 1HI0/32', rel: 'maos_china_28p_master_textbook.pdf' },

  // =========================================================================
  // WAVE 4: EDEXCEL 1HI0 UNAUDITED PUPIL WORKBOOKS — BATCH 1 (15 PDFs)
  // =========================================================================
  { wave: 'edexcel-wb1', unitId: 'cme_new', slug: 'cme_new_pupil_workbook_KT1', kind: 'workbook', title: 'Edexcel Conflict in the Middle East KT1 Pupil Workbook', board: 'Edexcel GCSE 1HI0/P5', rel: 'cme_new_pupil_workbook_KT1.pdf' },
  { wave: 'edexcel-wb1', unitId: 'cme_new', slug: 'cme_new_pupil_workbook_KT2', kind: 'workbook', title: 'Edexcel Conflict in the Middle East KT2 Pupil Workbook', board: 'Edexcel GCSE 1HI0/P5', rel: 'cme_new_pupil_workbook_KT2.pdf' },
  { wave: 'edexcel-wb1', unitId: 'cme_new', slug: 'cme_new_pupil_workbook_KT3', kind: 'workbook', title: 'Edexcel Conflict in the Middle East KT3 Pupil Workbook', board: 'Edexcel GCSE 1HI0/P5', rel: 'cme_new_pupil_workbook_KT3.pdf' },
  { wave: 'edexcel-wb1', unitId: 'gcse_cold_war', slug: 'gcse_cold_war_pupil_workbook_master', kind: 'workbook', title: 'Edexcel Superpower Relations (Cold War) Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/P4', rel: 'gcse_cold_war_pupil_workbook_master.pdf' },
  { wave: 'edexcel-wb1', unitId: 'edexcel_medicine', slug: 'edexcel_medicine_pupil_workbook_medieval', kind: 'workbook', title: 'Edexcel Medicine in Britain — Medieval Pupil Workbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_pupil_workbook_medieval.pdf' },
  { wave: 'edexcel-wb1', unitId: 'edexcel_medicine', slug: 'edexcel_medicine_pupil_workbook_renaissance', kind: 'workbook', title: 'Edexcel Medicine in Britain — Renaissance Pupil Workbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_pupil_workbook_renaissance.pdf' },
  { wave: 'edexcel-wb1', unitId: 'edexcel_medicine', slug: 'edexcel_medicine_pupil_workbook_18th_19th', kind: 'workbook', title: 'Edexcel Medicine in Britain — 18th & 19th Century Pupil Workbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_pupil_workbook_18th_19th.pdf' },
  { wave: 'edexcel-wb1', unitId: 'edexcel_medicine', slug: 'edexcel_medicine_pupil_workbook_modern', kind: 'workbook', title: 'Edexcel Medicine in Britain — Modern Pupil Workbook', board: 'Edexcel GCSE 1HI0/11', rel: 'edexcel_medicine_pupil_workbook_modern.pdf' },
  { wave: 'edexcel-wb1', unitId: 'eee', slug: 'eee_pupil_workbook_MASTER', kind: 'workbook', title: 'Edexcel Early Elizabethan England Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/B4', rel: 'eee_pupil_workbook_MASTER.pdf' },
  { wave: 'edexcel-wb1', unitId: 'usa', slug: 'usa_pupil_workbook_MASTER', kind: 'workbook', title: 'Edexcel The USA 1954–75 Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/33', rel: 'usa_pupil_workbook_MASTER.pdf' },
  { wave: 'edexcel-wb1', unitId: 'crime_punishment', slug: 'crime_punishment_pupil_workbook_KT2', kind: 'workbook', title: 'Edexcel Crime & Punishment KT2 Early Modern Pupil Workbook', board: 'Edexcel GCSE 1HI0/10', rel: 'crime_punishment_pupil_workbook_KT2.pdf' },
  { wave: 'edexcel-wb1', unitId: 'crime_punishment', slug: 'crime_punishment_pupil_workbook_KT3', kind: 'workbook', title: 'Edexcel Crime & Punishment KT3 18th–19th Century Pupil Workbook', board: 'Edexcel GCSE 1HI0/10', rel: 'crime_punishment_pupil_workbook_KT3.pdf' },
  { wave: 'edexcel-wb1', unitId: 'crime_punishment', slug: 'crime_punishment_pupil_workbook_KT4', kind: 'workbook', title: 'Edexcel Crime & Punishment KT4 Modern Pupil Workbook', board: 'Edexcel GCSE 1HI0/10', rel: 'crime_punishment_pupil_workbook_KT4.pdf' },
  { wave: 'edexcel-wb1', unitId: 'crime_punishment', slug: 'crime_punishment_pupil_workbook_KT5', kind: 'workbook', title: 'Edexcel Crime & Punishment KT5 Whitechapel Pupil Workbook', board: 'Edexcel GCSE 1HI0/10', rel: 'crime_punishment_pupil_workbook_KT5.pdf' },
  { wave: 'edexcel-wb1', unitId: 'warfare_british_society', slug: 'warfare_british_society_pupil_workbook', kind: 'workbook', title: 'Edexcel Warfare & British Society Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/12', rel: 'warfare_british_society_pupil_workbook.pdf' },

  // =========================================================================
  // WAVE 5: EDEXCEL 1HI0 UNAUDITED PUPIL WORKBOOKS — BATCH 2 (9 PDFs)
  // =========================================================================
  { wave: 'edexcel-wb2', unitId: 'migrants_britain', slug: 'migrants_britain_pupil_workbook', kind: 'workbook', title: 'Edexcel Migrants in Britain Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/13', rel: 'migrants_britain_pupil_workbook.pdf' },
  { wave: 'edexcel-wb2', unitId: 'anglo_saxon_norman', slug: 'anglo_saxon_norman_pupil_workbook', kind: 'workbook', title: 'Edexcel Anglo-Saxon & Norman England Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/B1', rel: 'anglo_saxon_norman_pupil_workbook.pdf' },
  { wave: 'edexcel-wb2', unitId: 'richard_and_john', slug: 'richard_and_john_pupil_workbook', kind: 'workbook', title: 'Edexcel Richard I & King John Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/B2', rel: 'richard_and_john_pupil_workbook.pdf' },
  { wave: 'edexcel-wb2', unitId: 'henry_viii_ministers', slug: 'henry_viii_ministers_pupil_workbook', kind: 'workbook', title: 'Edexcel Henry VIII & His Ministers Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/B3', rel: 'henry_viii_ministers_pupil_workbook.pdf' },
  { wave: 'edexcel-wb2', unitId: 'spain_new_world', slug: 'spain_new_world_pupil_workbook_master', kind: 'workbook', title: 'Edexcel Spain & the New World Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/P1', rel: 'spain_new_world_pupil_workbook_master.pdf' },
  { wave: 'edexcel-wb2', unitId: 'british_america', slug: 'british_america_pupil_workbook_master', kind: 'workbook', title: 'Edexcel British America 1713–83 Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/P2', rel: 'british_america_pupil_workbook_master.pdf' },
  { wave: 'edexcel-wb2', unitId: 'american_west', slug: 'american_west_pupil_workbook_master', kind: 'workbook', title: 'Edexcel The American West Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/P3', rel: 'american_west_pupil_workbook_master.pdf' },
  { wave: 'edexcel-wb2', unitId: 'russia_soviet_union', slug: 'russia_soviet_union_pupil_workbook_MASTER', kind: 'workbook', title: 'Edexcel Russia & the Soviet Union Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/30', rel: 'russia_soviet_union_pupil_workbook_MASTER.pdf' },
  { wave: 'edexcel-wb2', unitId: 'maos_china', slug: 'maos_china_pupil_workbook_MASTER', kind: 'workbook', title: 'Edexcel Mao’s China Master Pupil Workbook', board: 'Edexcel GCSE 1HI0/32', rel: 'maos_china_pupil_workbook_MASTER.pdf' },
];

function parseArgs(argv) {
  const args = { wave: 'all', chunkPages: 8, dryRun: false, resume: false, aggregate: false };
  for (const a of argv.slice(2)) {
    if (a.startsWith('--wave=')) args.wave = a.slice(7).trim().toLowerCase();
    else if (a.startsWith('--chunk-pages=')) args.chunkPages = Math.max(2, Number(a.slice(14)) || 8);
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--resume') args.resume = true;
    else if (a === '--aggregate') args.aggregate = true;
  }
  return args;
}

function resolveApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const candidates = [
    path.join(ROOT, '.env.local'),
    path.join(ROOT, '.env'),
    'C:\\Projects\\historystep\\.env.local',
    'C:\\Projects\\historystep\\.env',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/^GEMINI_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
      if (m) return m[1].trim();
    }
  }
  return null;
}

async function resolvePdfPath(item) {
  for (const root of PDF_SEARCH_ROOTS) {
    const flat = path.join(root, item.rel);
    if (fs.existsSync(flat)) return flat;
    const sub = path.join(root, item.unitId, item.rel);
    if (fs.existsSync(sub)) return sub;
  }
  // R2 fallback download into CACHE_DIR
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const dest = path.join(CACHE_DIR, item.rel);
  const url = `${R2_PDF_BASE}/${item.rel}`;
  console.log(`   ⬇️ Downloading R2 fallback: ${item.rel}...`);
  const res = await fetch(url);
  if (!res.ok) return null;
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  return dest;
}

async function slicePdfPages(srcDoc, oneIndexedPages) {
  const out = await PDFDocument.create();
  const indices = oneIndexedPages.map((p) => p - 1).filter((idx) => idx >= 0 && idx < srcDoc.getPageCount());
  const copied = await out.copyPages(srcDoc, indices);
  for (const p of copied) out.addPage(p);
  return Buffer.from(await out.save({ useObjectStreams: true }));
}

function buildSingleDocPrompt(item, realPages) {
  const mapping = realPages.map((p, i) => `PDF slice page ${i + 1} = Document page ${p}`).join(', ');
  const kindNote = item.kind === 'workbook'
    ? 'This is a consumable GCSE Pupil Workbook: intentional blank ruled write-in lines, Cornell note boxes, blank outline maps, and drawing grids are EXPECTED — only flag missing/collapsed lines, fact-leaks inside prompts, colliding/overlapping task headers, wrong exam tariffs, or broken chronology.'
    : 'This is a pure-narrative GCSE Classroom Master Textbook: flag stray source rubrics, `[1.3]` pill leaks, vocab ribbons, internal production labels, corporate AI phrasing, or spread-header/page mismatches.';

  return `You are a senior UK GCSE History Examiner, print production proofreader, and safeguarding reviewer inspecting a slice of HistoryStep's commercial GCSE school-print PDF: "${item.title}" (${item.board}).

${kindNote}

EXACT PAGE MAPPING (always cite Document page numbers!):
${mapping}

Inspect EVERY page visually AND read ALL text carefully. Flag ONLY genuine defects (do NOT praise or pad):
1. school_anonymity_leak (HIGH): ANY occurrence of a specific real-world school name, private school email domains, teacher surnames, school phone numbers, school crest, or non-generic school branding.
2. exam_spec_or_mark_math_error (HIGH): Wrong Edexcel 1HI0 or AQA 8145 paper/question mark totals, SPaG double-counting (e.g. "52 marks + 4 SPaG" when 52 includes SPaG), wrong exam stem wording, or legacy/wrong board tariffs.
3. historical_fact_error (HIGH/MED): Wrong dates, misattributed discoveries/treaties/acts, factual errors, anachronisms, or internal contradictions (including between TOC/headers/quizzes and body text).
4. caption_photo_conflict / image_crop_or_mismatch (HIGH/MED): Caption contradicting photo/engraving, broken/blank image boxes, severed heads, watermarks, museum colour bars/rulers, colliding SVG/map labels, dropped map polygons.
5. layout_overflow (HIGH/MED): Clipped/truncated paragraphs, overlapping boxes/headers, broken pagination, unintended huge empty voids (>30% non-write-in area), missing write-in lines on workbooks, unrendered glyphs or white-on-white invisible badges.
6. house_style_or_typo (MED/LOW): Visible "Hinge" labels (must be "Class Discussion" / "Quick Check"), US spellings (color, toward, judgment, airplane, -ize, Center-Spine), stray markdown (** or *), typos, placeholder text, broken QR/characters.

Return ONLY valid JSON:
{
  "summary": "1 concise sentence describing slice quality",
  "findings": [
    {
      "sev": "HIGH" | "MED" | "LOW",
      "page": "<integer Document page>",
      "category": "school_anonymity_leak" | "exam_spec_or_mark_math_error" | "historical_fact_error" | "caption_photo_conflict" | "image_crop_or_mismatch" | "layout_overflow" | "house_style_or_typo",
      "finding": "Specific concise defect quoting the text/region",
      "suggested_fix": "Actionable concise fix"
    }
  ]
}`;
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error(`Unparseable JSON: ${cleaned.slice(0, 220)}`);
  }
}

async function callDirect(apiKey, job) {
  const parts = job.pdfs.map((p) => ({ inline_data: { mime_type: 'application/pdf', data: p.b64 } }));
  parts.push({ text: job.prompt });
  const res = await fetch(`${API_BASE}/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 24576,
        thinkingConfig: { thinkingLevel: 'medium' },
      },
    }),
  });
  if (!res.ok) throw new Error(`Direct HTTP ${res.status}: ${(await res.text()).slice(0, 350)}`);
  const json = await res.json();
  const cand = json?.candidates?.[0];
  const txt = (cand?.content?.parts || []).filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
  if (!txt) throw new Error(`Direct empty (finishReason=${cand?.finishReason || 'unknown'})`);
  return { data: parseJsonSafe(txt), usage: json?.usageMetadata || null };
}

async function runBatchGroup(apiKey, group, label) {
  const inlineRequests = group.map((job) => {
    const parts = job.pdfs.map((p) => ({ inline_data: { mime_type: 'application/pdf', data: p.b64 } }));
    parts.push({ text: job.prompt });
    return {
      request: {
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
          maxOutputTokens: 24576,
          thinkingConfig: { thinkingLevel: 'medium' },
        },
      },
      metadata: { key: job.id },
    };
  });

  const createRes = await fetch(`${API_BASE}/models/${MODEL}:batchGenerateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      batch: {
        display_name: `gcse-uk-vis-${label}-${Date.now()}`,
        input_config: { requests: { requests: inlineRequests } },
      },
    }),
  });
  if (!createRes.ok) {
    throw new Error(`Batch create HTTP ${createRes.status}: ${(await createRes.text()).slice(0, 450)}`);
  }
  const created = await createRes.json();
  const batchName = created.name;
  console.log(`   📦 Submitted ${label}: ${batchName} (${group.length} req, ${(group.reduce((s, j) => s + j.b64Bytes, 0) / 1048576).toFixed(2)} MB b64)`);

  for (let poll = 1; poll <= 480; poll++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`${API_BASE}/${batchName}`, {
      headers: { 'x-goog-api-key': apiKey },
    }).catch(() => null);
    if (!pollRes || !pollRes.ok) continue;
    const pj = await pollRes.json();
    const state = pj.metadata?.state || '';
    if (poll % 6 === 0) console.log(`      ... polling ${label} (${poll * 5}s): ${state}`);
    if (state === 'BATCH_STATE_SUCCEEDED') {
      const responses = pj.response?.inlinedResponses?.inlinedResponses || pj.response?.inlinedResponses || [];
      const out = [];
      for (let i = 0; i < group.length; i++) {
        const job = group[i];
        const entry = responses[i];
        const cand = entry?.response?.candidates?.[0];
        const usage = entry?.response?.usageMetadata || null;
        const txt = (cand?.content?.parts || []).filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
        if (!txt) {
          console.warn(`      ⚠️ Empty batch entry ${job.id} (${entry?.error?.message || cand?.finishReason || 'unknown'}) — retrying direct...`);
          const fb = await callDirect(apiKey, job);
          out.push({ job, ...fb });
        } else {
          try {
            out.push({ job, data: parseJsonSafe(txt), usage });
          } catch (err) {
            console.warn(`      ⚠️ Parse error ${job.id} (${err.message}) — retrying direct...`);
            const fb = await callDirect(apiKey, job);
            out.push({ job, ...fb });
          }
        }
      }
      return out;
    }
    if (state === 'BATCH_STATE_FAILED' || state === 'BATCH_STATE_CANCELLED') {
      throw new Error(`Batch ${batchName} ${state}: ${JSON.stringify(pj.error || {}).slice(0, 400)}`);
    }
  }
  throw new Error(`Timed out polling ${batchName}`);
}

function packGroups(jobs) {
  const groups = [];
  let cur = [];
  let curBytes = 0;
  for (const j of jobs) {
    if (cur.length > 0 && (cur.length >= MAX_REQUESTS_PER_BATCH || curBytes + j.b64Bytes > MAX_BATCH_INLINE_BYTES)) {
      groups.push(cur);
      cur = [];
      curBytes = 0;
    }
    cur.push(j);
    curBytes += j.b64Bytes;
  }
  if (cur.length > 0) groups.push(cur);
  return groups;
}

async function splitIfHeavy(doc, item, pagesArr, maxRawBytes = 5.5 * 1024 * 1024) {
  const sliceBuf = await slicePdfPages(doc, pagesArr);
  if (sliceBuf.length > maxRawBytes && pagesArr.length > 2) {
    const mid = Math.ceil(pagesArr.length / 2);
    const left = await splitIfHeavy(doc, item, pagesArr.slice(0, mid), maxRawBytes);
    const right = await splitIfHeavy(doc, item, pagesArr.slice(mid), maxRawBytes);
    return [...left, ...right];
  }
  const b64 = sliceBuf.toString('base64');
  return [{
    id: `${item.slug}__p${pagesArr[0]}-${pagesArr[pagesArr.length - 1]}`,
    slug: item.slug,
    pdfs: [{ b64 }],
    b64Bytes: b64.length,
    pages: pagesArr.length,
    prompt: buildSingleDocPrompt(item, pagesArr),
  }];
}

function renderItemReport(item) {
  const sevRank = { HIGH: 0, MED: 1, LOW: 2 };
  const sorted = [...item.findings].sort((a, b) => (sevRank[a.sev] ?? 9) - (sevRank[b.sev] ?? 9) || String(a.page).localeCompare(String(b.page), undefined, { numeric: true }));
  const lines = [
    `# UK GCSE Print Vision Proofread — ${item.title}`,
    '',
    `- **Slug:** \`${item.slug}\``,
    `- **Board / Option:** ${item.board}`,
    `- **Kind:** \`${item.kind}\``,
    `- **Wave:** \`${item.wave}\``,
    `- **Pages Audited:** ${item.totalPages} pp.`,
    `- **Totals:** **${item.counts.HIGH} HIGH** · **${item.counts.MED} MED** · **${item.counts.LOW} LOW** (${sorted.length} total)`,
    `- **Tokens:** In \`${item.usage.promptTokenCount.toLocaleString()}\` · Out \`${item.usage.candidatesTokenCount.toLocaleString()}\` · Thoughts \`${item.usage.thoughtsTokenCount.toLocaleString()}\``,
    '',
    '## Summary',
    item.summaries.join(' ') || 'No summary returned.',
    '',
    `## Findings (${sorted.length})`,
    '',
  ];
  if (sorted.length === 0) {
    lines.push('No genuine defects flagged.');
  } else {
    lines.push('| Sev | Page | Category | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const f of sorted) {
      const clean = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
      lines.push(`| **${clean(f.sev)}** | ${clean(f.page)} | \`${clean(f.category)}\` | ${clean(f.finding)} | ${clean(f.suggested_fix)} |`);
    }
  }
  return lines.join('\n') + '\n';
}

function renderMasterReport(reports, meta) {
  const sorted = [...reports].sort((a, b) => b.counts.HIGH - a.counts.HIGH || b.counts.MED - a.counts.MED || a.slug.localeCompare(b.slug));
  const totals = sorted.reduce((acc, r) => ({
    pages: acc.pages + r.totalPages,
    HIGH: acc.HIGH + r.counts.HIGH,
    MED: acc.MED + r.counts.MED,
    LOW: acc.LOW + r.counts.LOW,
    leaks: acc.leaks + r.findings.filter((f) => f.category === 'school_anonymity_leak').length,
    inTok: acc.inTok + r.usage.promptTokenCount,
    outTok: acc.outTok + r.usage.candidatesTokenCount,
    thTok: acc.thTok + r.usage.thoughtsTokenCount,
  }), { pages: 0, HIGH: 0, MED: 0, LOW: 0, leaks: 0, inTok: 0, outTok: 0, thTok: 0 });
  const estCostGbp = ((totals.inTok / 1e6) * GBP_PER_M_IN + ((totals.outTok + totals.thTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  const lines = [
    '# HistoryStep UK GCSE (Edexcel 1HI0 + AQA 8145) Print Vision Proofread — Master Executive Report',
    '',
    `- **Generated:** ${meta.generated_at}`,
    `- **Model:** \`${MODEL}\` (50%-off Batch mode, strictly read-only — 0 PDFs modified)`,
    `- **Scope:** ${sorted.length} unaudited UK GCSE PDFs (**${totals.pages} pages**) across all 11 AQA 8145 + 17 Edexcel 1HI0 units — completes **100% (28/28)** UK GCSE coverage alongside the 11 flagship UK GCSE PDFs audited in the School-Print wave`,
    `- **School Anonymity Leaks:** **${totals.leaks}**`,
    `- **Totals:** **${totals.HIGH} HIGH** · **${totals.MED} MED** · **${totals.LOW} LOW** (${totals.HIGH + totals.MED + totals.LOW} findings)`,
    `- **Tokens:** Input \`${totals.inTok.toLocaleString()}\` · Output \`${totals.outTok.toLocaleString()}\` · Thoughts \`${totals.thTok.toLocaleString()}\` (est. ~£${estCostGbp})`,
    '',
    '## Summary Matrix (Sorted by HIGH Defects)',
    '',
    '| Item | Board | Kind | Pages | HIGH | MED | LOW | Report |',
    '| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- |',
  ];
  for (const r of sorted) {
    lines.push(`| ${r.title} | ${r.board} | \`${r.kind}\` | ${r.totalPages} | **${r.counts.HIGH}** | ${r.counts.MED} | ${r.counts.LOW} | \`${r.slug}_report.md\` |`);
  }

  lines.push('', '## All HIGH-Severity Defects (Action Queue)', '');
  const allHigh = [];
  for (const r of sorted) {
    for (const f of r.findings) {
      if (f.sev === 'HIGH') allHigh.push({ slug: r.slug, title: r.title, board: r.board, ...f });
    }
  }
  if (allHigh.length === 0) {
    lines.push('✅ Zero HIGH-severity defects found across all audited UK GCSE school-print PDFs!');
  } else {
    lines.push('| PDF | Page | Category | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const h of allHigh) {
      const clean = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
      lines.push(`| \`${clean(h.slug)}\` | ${clean(h.page)} | \`${clean(h.category)}\` | ${clean(h.finding)} | ${clean(h.suggested_fix)} |`);
    }
  }

  return lines.join('\n') + '\n';
}

async function main() {
  const args = parseArgs(process.argv);
  const apiKey = resolveApiKey();
  if (!args.dryRun && !args.aggregate && !apiKey) {
    console.error('ERROR: GEMINI_API_KEY missing');
    process.exit(1);
  }

  const selected = GCSE_UK_ITEMS.filter((it) => args.wave === 'all' || it.wave === args.wave);
  if (selected.length === 0) {
    console.error(`ERROR: Unknown wave "${args.wave}". Valid: aqa-tb, aqa-wb, edexcel-tb, edexcel-wb1, edexcel-wb2, all`);
    process.exit(1);
  }

  const cacheDir = path.join(OUT_DIR, '_raw_chunks');
  const jobs = [];
  const itemMetaMap = new Map();
  let totalPages = 0;

  for (const item of selected) {
    const fullPath = await resolvePdfPath(item);
    if (!fullPath) {
      console.error(`MISSING PDF (local + R2): ${item.rel}`);
      process.exit(1);
    }
    const buf = fs.readFileSync(fullPath);
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    const pCount = doc.getPageCount();
    totalPages += pCount;
    itemMetaMap.set(item.slug, { ...item, totalPages: pCount, resolvedPath: fullPath });

    if (!args.aggregate) {
      for (let start = 1; start <= pCount; start += args.chunkPages) {
        const end = Math.min(pCount, start + args.chunkPages - 1);
        const pagesArr = [];
        for (let p = start; p <= end; p++) pagesArr.push(p);
        const subJobs = await splitIfHeavy(doc, item, pagesArr);
        jobs.push(...subJobs);
      }
    }
  }

  if (args.aggregate) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    if (!fs.existsSync(cacheDir)) {
      console.error('ERROR: No _raw_chunks cache directory found to aggregate.');
      process.exit(1);
    }
    const allResults = fs.readdirSync(cacheDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(fs.readFileSync(path.join(cacheDir, f), 'utf8')));

    const reports = [];
    for (const item of selected) {
      const meta = itemMetaMap.get(item.slug);
      const recs = allResults.filter((r) => r.slug === item.slug);
      if (recs.length === 0) {
        console.error(`MISSING cached chunks for ${item.slug} — run its wave first!`);
        process.exit(1);
      }
      const findings = [];
      const summaries = [];
      const usage = { promptTokenCount: 0, candidatesTokenCount: 0, thoughtsTokenCount: 0 };
      for (const rec of recs) {
        if (rec.data?.summary) summaries.push(String(rec.data.summary).trim());
        if (Array.isArray(rec.data?.findings)) {
          for (const f of rec.data.findings) {
            findings.push({
              sev: String(f.sev || f.severity || 'LOW').toUpperCase(),
              page: f.page ?? '?',
              category: f.category || 'house_style_or_typo',
              finding: f.finding || '',
              suggested_fix: f.suggested_fix || '',
            });
          }
        }
        if (rec.usage) {
          usage.promptTokenCount += rec.usage.promptTokenCount || 0;
          usage.candidatesTokenCount += rec.usage.candidatesTokenCount || 0;
          usage.thoughtsTokenCount += rec.usage.thoughtsTokenCount || 0;
        }
      }
      const counts = { HIGH: 0, MED: 0, LOW: 0 };
      for (const f of findings) counts[f.sev] = (counts[f.sev] || 0) + 1;
      const rep = {
        wave: meta.wave,
        unitId: meta.unitId,
        slug: meta.slug,
        kind: meta.kind,
        title: meta.title,
        board: meta.board,
        rel: meta.rel,
        totalPages: meta.totalPages,
        summaries,
        findings,
        counts,
        usage,
      };
      reports.push(rep);
      fs.writeFileSync(path.join(OUT_DIR, `${item.slug}_report.md`), renderItemReport(rep), 'utf8');
    }

    const generated_at = new Date().toISOString();
    const masterMd = renderMasterReport(reports, { generated_at });
    const masterPath = path.join(OUT_DIR, 'GCSE_UK_PRINT_VISION_PROOFREAD_MASTER.md');
    fs.writeFileSync(masterPath, masterMd, 'utf8');
    fs.writeFileSync(
      path.join(OUT_DIR, 'gcse_uk_pdfs_vision_summary.json'),
      JSON.stringify({ generated_at, model: MODEL, totalPdfs: reports.length, totalPages, reports }, null, 2) + '\n',
      'utf8'
    );
    try {
      fs.mkdirSync(path.dirname(DRIVE_MIRROR), { recursive: true });
      fs.writeFileSync(DRIVE_MIRROR, masterMd, 'utf8');
      console.log(`   ☁️ Mirrored Master Report to ${DRIVE_MIRROR}`);
    } catch (err) {
      console.warn(`   ⚠️ Could not mirror to Drive: ${err.message}`);
    }
    const hi = reports.reduce((s, r) => s + r.counts.HIGH, 0);
    const md = reports.reduce((s, r) => s + r.counts.MED, 0);
    const lo = reports.reduce((s, r) => s + r.counts.LOW, 0);
    const leaks = reports.reduce((s, r) => s + r.findings.filter((f) => f.category === 'school_anonymity_leak').length, 0);
    console.log(`\n🎉 UK GCSE Vision Proofread AGGREGATED: ${reports.length} PDFs (${totalPages}p) | Anonymity leaks: ${leaks}`);
    console.log(`   Totals: HIGH=${hi} · MED=${md} · LOW=${lo}`);
    console.log(`   Master Report: ${masterPath}`);
    return;
  }

  const groups = packGroups(jobs);
  const estInTok = totalPages * 1450;
  const estOutTok = totalPages * 60;
  const estThTok = totalPages * 650;
  const estGbp = ((estInTok / 1e6) * GBP_PER_M_IN + ((estOutTok + estThTok) / 1e6) * GBP_PER_M_OUT).toFixed(2);

  console.log(`📚 UK GCSE Vision Manifest (${args.wave}): ${selected.length} PDFs (${totalPages} pages)`);
  console.log(`   Chunks/requests: ${jobs.length} packed into ${groups.length} Batch job(s)`);
  console.log(`   Est. Batch tokens: ~${estInTok.toLocaleString()} in / ~${(estOutTok + estThTok).toLocaleString()} out+thought -> ~£${estGbp}`);

  if (totalPages > HARD_PAGE_CAP) {
    console.error(`ABORT: totalPages=${totalPages} exceeds HARD_PAGE_CAP=${HARD_PAGE_CAP}. Run per-wave (--wave=aqa-tb, aqa-wb, edexcel-tb, edexcel-wb1, edexcel-wb2) then --wave=all --aggregate.`);
    process.exit(1);
  }
  if (args.dryRun) {
    console.log('   (Dry-run complete — 0 API calls sent.)');
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });

  const pendingGroups = [];
  let cachedCount = 0;

  for (let gi = 0; gi < groups.length; gi++) {
    const grp = groups[gi];
    const remaining = [];
    for (const j of grp) {
      const cf = path.join(cacheDir, `${j.id}.json`);
      if (args.resume && fs.existsSync(cf)) {
        cachedCount++;
      } else {
        remaining.push(j);
      }
    }
    if (remaining.length > 0) pendingGroups.push({ idx: gi + 1, jobs: remaining });
  }

  console.log(`🚀 Running ${pendingGroups.length} Batch group(s) (${cachedCount} cached chunks skipped)...`);
  const CONC = 4;
  for (let i = 0; i < pendingGroups.length; i += CONC) {
    const wave = pendingGroups.slice(i, i + CONC);
    const waveRes = await Promise.all(wave.map((g) => runBatchGroup(apiKey, g.jobs, `${args.wave}-b${g.idx}`)));
    for (const grpRes of waveRes) {
      for (const r of grpRes) {
        const rec = { id: r.job.id, slug: r.job.slug, data: r.data, usage: r.usage };
        fs.writeFileSync(path.join(cacheDir, `${r.job.id}.json`), JSON.stringify(rec), 'utf8');
      }
    }
  }
  console.log(`✅ Wave "${args.wave}" complete (${selected.length} PDFs, ${totalPages} pages cached to ${cacheDir}).`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
