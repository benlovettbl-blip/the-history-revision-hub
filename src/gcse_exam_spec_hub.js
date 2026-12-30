/**
 * src/gcse_exam_spec_hub.js
 *
 * Unified Year 11 "GCSE Exam & Spec Hub" (Desktop + Mobile Parity).
 * Clean 3-tab layout:
 *  - Practice Questions: Filtered Exam Questions & Grade 9 Model Answers (with optional Paper Structure drawer)
 *  - Full Mock Papers: Printable Mock Exam Papers & Mark Schemes
 *  - Spec Checklist: Interactive Specification Checklist & Mind Map
 *  - Mock Review (Edexcel): Log marks across all 4 papers & export revision plan
 */

import './gcse_exam_spec_hub.css';
import { state } from './state.js';
import { ensureUnitLoaded } from './storage.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import {
  getPinnedGcseCourseIds,
  resolveGcseExamUnitId,
  getGcseCourseMeta,
} from './engine/mobile_exam_adapter.js';
import {
  renderMobileExamTrainer,
  stopExamTrainerAudioAndTimers,
} from './mobile_exam_trainer.js';
import {
  renderSpecExplorerMindMap,
  loadUnitSpecTree,
  closeSpecOverlays,
} from './spec_explorer_mindmap.js';
import { computeSpecTreeProgress } from './spec_status_store.js';
import { launchGuidedRevisionSession } from './gcse_guided_revision.js';
import { formatExamCopyForViewer } from './utils/pupil_exam_copy.js';

/**
 * Canonical Pearson Edexcel GCSE (9–1) Paper Blueprints across all 6 Hub GCSE courses.
 */
const PAPER_BLUEPRINTS = {
  cme_new: {
    code: '1HI0/P5',
    paperTitle: 'Paper 2 (Booklet P): Conflict in the Middle East, 1945–95',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (British Depth, 55m) + Booklet P (Middle East, 55m) back-to-back. Stop strictly at 55 mins!',
    pairedUnitId: 'eee',
    pairedLabel: 'Flip to Elizabeth (Booklet B) ↗',
    choiceAlert:
      'Q3 Choice Rule: Pick ONLY 2 out of the 3 options on Question 3 — never waste time answering all 3!',
    slots: [
      {
        id: 'p2p_q1',
        qNum: 'Q1',
        marksLabel: '8m (2 × 4m) · 12 mins',
        stem: 'Explain two consequences of…',
        formula: '2 separate 4m paragraphs: state consequence + 2–3 sentences of specific aftermath.',
        families: ['consequence_4', 'consequence_8'],
      },
      {
        id: 'p2p_q2',
        qNum: 'Q2',
        marksLabel: '8m · 15 mins',
        stem: 'Write a narrative account analysing…',
        formula: '3 chronological stages (Beginning → Catalyst → Outcome) linked by "Consequently" + own knowledge.',
        families: ['narrative'],
      },
      {
        id: 'p2p_q3',
        qNum: 'Q3 (Pick 2 of 3)',
        marksLabel: '16m (2 × 8m) · 28 mins',
        stem: 'Explain two: the importance of X for Y…',
        formula: 'Choose 2 of 3! Finish every paragraph with a mini-judgement linking X directly to the second half ("for Y").',
        families: ['importance'],
      },
    ],
  },
  spain_new_world: {
    code: '1HI0/P1',
    paperTitle: 'Paper 2 (Booklet P): Spain and the ‘New World’, c1490–c1555',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (British Depth, 55m) + Booklet P (Spain & the ‘New World’, 55m) back-to-back. Stop strictly at 55 mins!',
    pairedUnitId: 'henry_viii_ministers',
    pairedLabel: 'Flip to Henry VIII (Booklet B) ↗',
    choiceAlert:
      'Q3 Choice Rule: Pick ONLY 2 out of the 3 options on Question 3 — never answer all 3!',
    slots: [
      {
        id: 'snw_q1',
        qNum: 'Q1',
        marksLabel: '8m (2 × 4m) · 12 mins',
        stem: 'Explain two consequences of…',
        formula: '2 separate 4m paragraphs: state consequence + specific Atlantic, Indigenous, or imperial impact.',
        families: ['consequence_4', 'consequence_8'],
      },
      {
        id: 'snw_q2',
        qNum: 'Q2',
        marksLabel: '8m · 15 mins',
        stem: 'Write a narrative account analysing…',
        formula: '3 linked stages (Beginning → Catalyst → Outcome) using causal connectives + own knowledge.',
        families: ['narrative'],
      },
      {
        id: 'snw_q3',
        qNum: 'Q3 (Pick 2 of 3)',
        marksLabel: '16m (2 × 8m) · 28 mins',
        stem: 'Explain two: the importance of X for Y…',
        formula: 'Choose 2 of 3! Finish every paragraph with a mini-judgement linking X directly to the second half ("for Y").',
        families: ['importance'],
      },
    ],
  },
  british_america: {
    code: '1HI0/P2',
    paperTitle: 'Paper 2 (Booklet P): British America, 1713–83: empire and revolution',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (British Depth, 55m) + Booklet P (British America, 55m) back-to-back. Stop strictly at 55 mins!',
    pairedUnitId: 'henry_viii_ministers',
    pairedLabel: 'Flip to British Depth (Booklet B) ↗',
    choiceAlert:
      'Q3 Choice Rule: Pick ONLY 2 out of the 3 options on Question 3 — never answer all 3!',
    slots: [
      {
        id: 'ba_q1',
        qNum: 'Q1(a)/(b)',
        marksLabel: '8m (2 × 4m) · 12 mins',
        stem: 'Explain one consequence of X… / Explain one consequence of Y…',
        formula: 'Post-June 2025 split format: 2 separate 4m paragraphs on two distinct events with exact dates and causal links.',
        families: ['consequence_4', 'consequence_8'],
      },
      {
        id: 'ba_q2',
        qNum: 'Q2',
        marksLabel: '8m · 15 mins',
        stem: 'Write a narrative account analysing…',
        formula: '3 linked stages (Beginning → Catalyst → Outcome) using causal connectives + own knowledge.',
        families: ['narrative'],
      },
      {
        id: 'ba_q3',
        qNum: 'Q3 (Pick 2 of 3)',
        marksLabel: '16m (2 × 8m) · 28 mins',
        stem: 'Explain two: the importance of X for Y…',
        formula: 'Choose 2 of 3! Finish every paragraph with a mini-judgement linking X directly to the second half ("for Y").',
        families: ['importance'],
      },
    ],
  },
  american_west: {
    code: '1HI0/P3',
    paperTitle: 'Paper 2 (Booklet P): The American West, c1835–c1895',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (British Depth, 55m) + Booklet P (American West, 55m) back-to-back. Stop strictly at 55 mins!',
    pairedUnitId: 'eee',
    pairedLabel: 'Flip to Elizabeth (Booklet B) ↗',
    choiceAlert:
      'Q3 Choice Rule: Pick ONLY 2 out of the 3 options on Question 3 — never answer all 3!',
    slots: [
      {
        id: 'aw_q1',
        qNum: 'Q1',
        marksLabel: '8m (2 × 4m) · 12 mins',
        stem: 'Explain two consequences of…',
        formula: '2 separate 4m paragraphs: state consequence + specific Plains / frontier impact.',
        families: ['consequence_4', 'consequence_8'],
      },
      {
        id: 'aw_q2',
        qNum: 'Q2',
        marksLabel: '8m · 15 mins',
        stem: 'Write a narrative account analysing…',
        formula: '3 linked stages (Beginning → Catalyst → Outcome) using causal connectives + own knowledge.',
        families: ['narrative'],
      },
      {
        id: 'aw_q3',
        qNum: 'Q3 (Pick 2 of 3)',
        marksLabel: '16m (2 × 8m) · 28 mins',
        stem: 'Explain two: the importance of X for Y…',
        formula: 'Choose 2 of 3! Finish every paragraph with a mini-judgement linking X directly to the second half ("for Y").',
        families: ['importance'],
      },
    ],
  },
  gcse_cold_war: {
    code: '1HI0/P4',
    paperTitle: 'Paper 2 (Booklet P): Superpower Relations & the Cold War, 1941–91',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (British Depth, 55m) + Booklet P (Cold War, 55m) back-to-back. Stop strictly at 55 mins!',
    pairedUnitId: 'eee',
    pairedLabel: 'Flip to Elizabeth (Booklet B) ↗',
    choiceAlert:
      'Q3 Choice Rule: Pick ONLY 2 out of the 3 options on Question 3 — never answer all 3!',
    slots: [
      {
        id: 'cw_q1',
        qNum: 'Q1',
        marksLabel: '8m (2 × 4m) · 12 mins',
        stem: 'Explain two consequences of…',
        formula: '2 separate 4m paragraphs: state consequence + specific superpower impact.',
        families: ['consequence_4', 'consequence_8'],
      },
      {
        id: 'cw_q2',
        qNum: 'Q2',
        marksLabel: '8m · 15 mins',
        stem: 'Write a narrative account analysing…',
        formula: '3 linked stages (Beginning → Catalyst → Outcome) using causal connectives + own knowledge.',
        families: ['narrative'],
      },
      {
        id: 'cw_q3',
        qNum: 'Q3 (Pick 2 of 3)',
        marksLabel: '16m (2 × 8m) · 28 mins',
        stem: 'Explain two: the importance of X for Y…',
        formula: 'Choose 2 of 3! Finish every paragraph with a mini-judgement linking directly to superpower relations / tensions.',
        families: ['importance'],
      },
    ],
  },
  anglo_saxon_norman: {
    code: '1HI0/B1',
    paperTitle: 'Paper 2 (Booklet B): Anglo-Saxon and Norman England, c1060–88',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (Anglo-Saxon & Norman England, 55m) back-to-back with Booklet P (Period Study, 55m). Stop strictly at 55 mins!',
    pairedUnitId: 'american_west',
    pairedLabel: 'Flip to American West (Booklet P) ↗',
    choiceAlert:
      'Q4(c) Essay Choice: Answer EITHER Q4(c)(i) OR Q4(c)(ii) — NEVER both! (16 marks, 0 SPaG on Paper 2).',
    slots: [
      {
        id: 'asn_q4a',
        qNum: 'Q4(a)',
        marksLabel: '4m (2 × 2m) · 6 mins',
        stem: 'Describe two features of…',
        formula: '2 crisp features: name valid feature [1m] + specific 1060–88 detail [1m] (×2).',
        families: ['features'],
      },
      {
        id: 'asn_q4b',
        qNum: 'Q4(b)',
        marksLabel: '12m · 18 mins',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'asn_q4c',
        qNum: 'Q4(c)(i)/(ii)',
        marksLabel: '16m (0 SPaG) · 30 mins',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Choose 1 of 2 essays only! Weigh FOR vs AGAINST across 3 paragraphs (each ending with a mini-judgement) + sustained verdict.',
        families: ['verdict'],
      },
    ],
  },
  henry_viii_ministers: {
    code: '1HI0/B3',
    paperTitle: 'Paper 2 (Booklet B): Henry VIII and his Ministers, 1509–40',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (Henry VIII and his Ministers, 55m) back-to-back with Booklet P (Period Study, 55m). Stop strictly at 55 mins!',
    pairedUnitId: 'american_west',
    pairedLabel: 'Flip to American West (Booklet P) ↗',
    choiceAlert:
      'Q4(c) Essay Choice: Answer EITHER Q4(c)(i) OR Q4(c)(ii) — NEVER both! (16 marks, 0 SPaG on Paper 2).',
    slots: [
      {
        id: 'h8_q4a',
        qNum: 'Q4(a)',
        marksLabel: '4m (2 × 2m) · 6 mins',
        stem: 'Describe two features of…',
        formula: '2 crisp features: name valid feature [1m] + specific 1509–40 detail [1m] (×2).',
        families: ['features'],
      },
      {
        id: 'h8_q4b',
        qNum: 'Q4(b)',
        marksLabel: '12m · 18 mins',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'h8_q4c',
        qNum: 'Q4(c)(i)/(ii)',
        marksLabel: '16m (0 SPaG) · 30 mins',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Choose 1 of 2 essays only! Weigh FOR vs AGAINST across 3 paragraphs (each ending with a mini-judgement) + sustained verdict.',
        families: ['verdict'],
      },
    ],
  },
  richard_and_john: {
    code: '1HI0/B2',
    paperTitle: 'Paper 2 (Booklet B): The reigns of King Richard I and King John, 1189–1216',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (Richard I and King John, 55m) back-to-back with Booklet P (Period Study, 55m). Stop strictly at 55 mins!',
    pairedUnitId: 'american_west',
    pairedLabel: 'Flip to American West (Booklet P) ↗',
    choiceAlert:
      'Q4(c) Essay Choice: Answer EITHER Q4(c)(i) OR Q4(c)(ii) — NEVER both! (16 marks, 0 SPaG on Paper 2).',
    slots: [
      {
        id: 'rj_q4a',
        qNum: 'Q4(a)',
        marksLabel: '4m (2 × 2m) · 6 mins',
        stem: 'Describe two features of…',
        formula: '2 crisp features: name valid feature [1m] + specific 1189–1216 detail [1m] (×2).',
        families: ['features'],
      },
      {
        id: 'rj_q4b',
        qNum: 'Q4(b)',
        marksLabel: '12m · 18 mins',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'rj_q4c',
        qNum: 'Q4(c)(i)/(ii)',
        marksLabel: '16m (0 SPaG) · 30 mins',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Choose 1 of 2 essays only! Weigh FOR vs AGAINST across 3 paragraphs (each ending with a mini-judgement) + sustained verdict.',
        families: ['verdict'],
      },
    ],
  },
  eee: {
    code: '1HI0/B4',
    paperTitle: 'Paper 2 (Booklet B): Early Elizabethan England, 1558–88',
    duration: '55 Mins',
    marks: '32 Marks (0 SPaG · 20% of GCSE)',
    sittingAlert:
      'Combined Sitting (1h 50m total): You sit Booklet B (Elizabeth, 55m) back-to-back with Booklet P (Middle East or Cold War, 55m)!',
    pairedUnitId: 'cme_new',
    pairedLabel: 'Flip to Middle East (Booklet P) ↗',
    choiceAlert:
      '16-Mark Essay Choice: Answer EITHER the first OR second 16-mark essay — NEVER both! (0 SPaG on Paper 2).',
    slots: [
      {
        id: 'eee_q1',
        qNum: 'Q1(a) & (b)',
        marksLabel: '4m (2 + 2m) · 6 mins',
        stem: 'Describe one feature of… (×2)',
        formula: '2 crisp sentences per feature: name valid feature [1m] + specific factual detail [1m].',
        families: ['features'],
      },
      {
        id: 'eee_q2',
        qNum: 'Q1(c) / Q2',
        marksLabel: '12m · 18 mins',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'eee_q3',
        qNum: '16m (Pick 1 of 2)',
        marksLabel: '16m (0 SPaG) · 30 mins',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Choose 1 essay only! Weigh FOR vs AGAINST across 3 paragraphs (each ending with a mini-judgement) + sustained verdict.',
        families: ['verdict'],
      },
    ],
  },
  migrants_britain: {
    code: '1HI0/13',
    paperTitle: 'Paper 1: Migrants in Britain, c800–present & Notting Hill, c1948–c1970',
    duration: '1h 20m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Two Sections in One Booklet: Spend 25 mins on Section A (Notting Hill Historic Environment Sources, 16m) and 55 mins on Section B (Thematic Migrants in Britain, 36m).',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q5 OR Q6 Choice + SPaG: Answer EITHER Q5 OR Q6 (never both!) — worth 16m + 4 SPaG = 20 marks!',
    slots: [
      {
        id: 'mb_q1',
        qNum: 'Q1',
        marksLabel: '4m (2+2m) · 5m',
        stem: 'Describe two features of… (Notting Hill, c1948–c1970)',
        formula: '2 sentences per feature: identify feature + specific Notting Hill housing, culture, policing, or activism detail.',
        families: ['features'],
      },
      {
        id: 'mb_q2a',
        qNum: 'Q2(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources A & B for an enquiry…?',
        formula: 'Judge BOTH sources on Content + Provenance (NOP) + Own Notting Hill c1948–c1970 knowledge.',
        families: ['utility'],
      },
      {
        id: 'mb_q2b',
        qNum: 'Q2(b)',
        marksLabel: '4m · 6m',
        stem: 'How could you follow up Source A/B…?',
        formula: 'Quote detail → focused question → specific Notting Hill / national record (e.g. West Indian Gazette / council housing records / police files) → how it helps.',
        families: ['followup'],
      },
      {
        id: 'mb_q3',
        qNum: 'Q3',
        marksLabel: '4m · 6m',
        stem: 'Explain one way X was similar/different…',
        formula: 'Identify clear similarity/difference + specific factual detail from BOTH named eras.',
        families: ['comparison'],
      },
      {
        id: 'mb_q4',
        qNum: 'Q4',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: '3 thematic PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'mb_q56',
        qNum: 'Q5 OR Q6',
        marksLabel: '16m + 4 SPaG · 30m',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Pick Q5 OR Q6! Weigh named factor vs 2 alternatives (each body paragraph ending with a mini-judgement) + criteria verdict + SPaG.',
        families: ['verdict'],
      },
    ],
  },
  warfare_british_society: {
    code: '1HI0/12',
    paperTitle: 'Paper 1: Warfare and British society, c1250–present & London and WWII, 1939–45',
    duration: '1h 20m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Two Sections in One Booklet: Spend 25 mins on Section A (London & WWII Historic Environment Sources, 16m) and 55 mins on Section B (Thematic Warfare, 36m).',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q5 OR Q6 Choice + SPaG: Answer EITHER Q5 OR Q6 (never both!) — worth 16m + 4 SPaG = 20 marks!',
    slots: [
      {
        id: 'wb_q1',
        qNum: 'Q1',
        marksLabel: '4m (2+2m) · 5m',
        stem: 'Describe two features of… (London & WWII, 1939–45)',
        formula: '2 sentences per feature: identify feature + specific London shelter, evacuation, bomb, morale, or censorship detail.',
        families: ['features'],
      },
      {
        id: 'wb_q2a',
        qNum: 'Q2(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources A & B for an enquiry…?',
        formula: 'Judge BOTH sources on Content + Provenance (NOP) + Own London 1939–45 knowledge.',
        families: ['utility'],
      },
      {
        id: 'wb_q2b',
        qNum: 'Q2(b)',
        marksLabel: '4m · 6m',
        stem: 'How could you follow up Source A/B…?',
        formula: 'Quote detail → focused question → specific London / national wartime record (borough ARP log, Mass Observation diary, MOI press file, LCC casualty list) → how it helps.',
        families: ['followup'],
      },
      {
        id: 'wb_q3',
        qNum: 'Q3',
        marksLabel: '4m · 6m',
        stem: 'Explain one way X was similar/different…',
        formula: 'Identify clear similarity/difference + specific factual detail from BOTH named eras.',
        families: ['comparison'],
      },
      {
        id: 'wb_q4',
        qNum: 'Q4',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: '3 thematic PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). Finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'wb_q56',
        qNum: 'Q5 OR Q6',
        marksLabel: '16m + 4 SPaG · 30m',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Pick Q5 OR Q6! Weigh named factor vs 2 alternatives (each body paragraph ending with a mini-judgement) + criteria verdict + SPaG.',
        families: ['verdict'],
      },
    ],
  },
  crime_punishment: {
    code: '1HI0/10',
    paperTitle: 'Paper 1: Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900',
    duration: '1h 20m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Two Sections in One Booklet: Spend 25 mins on Section A (Whitechapel Historic Environment Sources, 16m) and 55 mins on Section B (Thematic Crime & Punishment, 36m).',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q5 OR Q6 Choice + SPaG: Answer EITHER Q5 OR Q6 (never both!) — worth 16m + 4 SPaG = 20 marks!',
    slots: [
      {
        id: 'cp_q1',
        qNum: 'Q1(a)&(b)',
        marksLabel: '4m (2+2m) · 5m',
        stem: 'Describe two features of… (Whitechapel, c1870–c1900)',
        formula: '2 sentences per feature: identify feature + specific Whitechapel street, policing, or social detail.',
        families: ['features'],
      },
      {
        id: 'cp_q2a',
        qNum: 'Q2(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources A & B for an enquiry…?',
        formula: 'Judge BOTH sources on Content + Provenance (NOP) + Own Whitechapel c1870–c1900 knowledge.',
        families: ['utility'],
      },
      {
        id: 'cp_q2b',
        qNum: 'Q2(b)',
        marksLabel: '4m · 6m',
        stem: 'How could you follow up Source A/B…?',
        formula: 'Quote detail → focused question → specific Whitechapel record (e.g. H Division occurrence book / 1891 Census) → how it helps.',
        families: ['followup'],
      },
      {
        id: 'cp_q3',
        qNum: 'Q3',
        marksLabel: '4m · 6m',
        stem: 'Explain one way X was similar/different…',
        formula: 'Identify clear similarity/difference + specific factual detail from BOTH named eras.',
        families: ['comparison'],
      },
      {
        id: 'cp_q4',
        qNum: 'Q4',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: '3 thematic PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'cp_q56',
        qNum: 'Q5 OR Q6',
        marksLabel: '16m + 4 SPaG · 30m',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Pick Q5 OR Q6! Weigh named factor vs 2 alternatives (each body paragraph ending with a mini-judgement) + criteria verdict + SPaG.',
        families: ['verdict'],
      },
    ],
  },
  edexcel_medicine: {
    code: '1HI0/11',
    paperTitle: 'Paper 1: Medicine in Britain, c1250–present & Western Front, 1914–18',
    duration: '1h 20m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Issue 6 (Summer 2026+) · Two Sections in One Booklet: Spend 25 mins on Section A (Western Front Sources, 16m) and 55 mins on Section B (Thematic Medicine, 36m incl. +4 SPaG on Q5/Q6 only). No AO4 on Paper 1.',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q5 OR Q6 Choice + SPaG: Answer EITHER Q5 OR Q6 (never both!) — worth 16m + 4 SPaG = 20 marks (4 SPaG marks assessed on Q5/Q6 only)!',
    slots: [
      {
        id: 'med_q1',
        qNum: 'Q1(a)&(b)',
        marksLabel: '4m (2+2m) · 5m',
        stem: 'Describe one feature of… (Western Front)',
        formula: '2 distinct sentences per part: identify valid feature [1m] + specific Western Front detail [1m]. Keep fighting injuries vs. trench illnesses & pre-war staples separate; never copy Sources A/B.',
        families: ['features'],
      },
      {
        id: 'med_q2a',
        qNum: 'Q2(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources A & B for an enquiry…?',
        formula: 'Judge BOTH sources separately (do NOT compare) on Content + linked Western Front knowledge + how Provenance (NOP) affects usefulness. Never dismiss sources for omissions.',
        families: ['utility'],
      },
      {
        id: 'med_q2b',
        qNum: 'Q2(b)',
        marksLabel: '4m · 6m',
        stem: 'How could you follow up Source A/B…?',
        formula: '1 quoted detail → 1 question linked to detail & enquiry → 1 specific matched WW1 primary record (avoid rote RAMC records where unsuitable) → how it helps.',
        families: ['followup'],
      },
      {
        id: 'med_q3',
        qNum: 'Q3',
        marksLabel: '4m · 6m',
        stem: 'Explain one way X was similar/different…',
        formula: 'Identify clear similarity/difference + specific historical detail from BOTH named eras.',
        families: ['comparison'],
      },
      {
        id: 'med_q4',
        qNum: 'Q4',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: 'Causation only (zero evaluation/prioritisation marks; spans >=100 yrs). 3 thematic PEEL paragraphs covering 3 distinct aspects (max 8/12 if <3; no Level 2 cap) — link every paragraph explicitly back to causation.',
        families: ['causation'],
      },
      {
        id: 'med_q56',
        qNum: 'Q5 OR Q6',
        marksLabel: '16m + 4 SPaG · 30m',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Pick Q5 OR Q6 (complete period or >=200 yrs)! Cover 3 distinct aspects (max 11/16 if <3; no Level 2 cap), weaving justified criteria (longevity, scale, catalyst) throughout + sustained verdict + 4 SPaG.',
        families: ['verdict'],
      },
    ],
  },
  russia_soviet_union: {
    code: '1HI0/30',
    paperTitle: 'Paper 3: Russia and the Soviet Union, 1917–41',
    duration: '1h 30m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Two Booklets on Your Desk: Question Booklet + Separate Sources & Interpretations Booklet. Spend 25m on Sec A and 65m on Sec B!',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q2 Choice Rule (2025/2026+): Answer EITHER Q2(a) OR Q2(b) (never both — 12 marks). Answer ALL parts in Section B, protecting 30–34 mins for Q3(d) (16m + 4 SPaG = 20 marks)!',
    slots: [
      {
        id: 'rsu_q1',
        qNum: 'Q1',
        marksLabel: '4m · 6m',
        stem: 'Give two things you can infer from Source A…',
        formula: '2 supported inferences: valid deduction [1m] + quote/detail from Source A [1m].',
        families: ['inference'],
      },
      {
        id: 'rsu_q2',
        qNum: 'Q2(a) or Q2(b)',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'rsu_q3a',
        qNum: 'Q3(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources B & C for an enquiry…?',
        formula: 'Evaluate Content + Provenance + Own Knowledge for BOTH Source B and Source C.',
        families: ['utility'],
      },
      {
        id: 'rsu_q3b',
        qNum: 'Q3(b)',
        marksLabel: '4m · 6m',
        stem: 'What is the main difference between Interps 1 & 2?',
        formula: 'State contrasting overall view of Interp 1 + quote vs overall view of Interp 2 + quote.',
        families: ['interp_diff'],
      },
      {
        id: 'rsu_q3c',
        qNum: 'Q3(c)',
        marksLabel: '4m · 6m',
        stem: 'Suggest one reason why Interps 1 & 2 differ',
        formula: 'Give 1 clear reason (historians used different evidence/weight — link Sources B & C) + short supporting quotes from both interpretations.',
        families: ['interp_why'],
      },
      {
        id: 'rsu_q3d',
        qNum: 'Q3(d)',
        marksLabel: '16m + 4 SPaG',
        stem: 'How far do you agree with Interpretation 2 about…?',
        formula: 'Weigh arguments FOR Interp 2 against counter-arguments FOR Interp 1 with wide own knowledge + explicit criteria verdict.',
        families: ['verdict'],
      },
    ],
  },
  maos_china: {
    code: '1HI0/32',
    paperTitle: 'Paper 3: Mao’s China, 1945–76',
    duration: '1h 30m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Two Booklets on Your Desk: Question Booklet + Separate Sources & Interpretations Booklet. Spend 25m on Sec A and 65m on Sec B!',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q2 Choice Rule (2025/2026+): Answer EITHER Q2(a) OR Q2(b) (never both — 12 marks). Answer ALL parts in Section B, protecting 30–34 mins for Q3(d) (16m + 4 SPaG = 20 marks)!',
    slots: [
      {
        id: 'mc_q1',
        qNum: 'Q1',
        marksLabel: '4m · 5m',
        stem: 'Give two things you can infer from Source A…',
        formula: '2 supported inferences: valid deduction [1m] + quote/detail from Source A [1m].',
        families: ['inference'],
      },
      {
        id: 'mc_q2',
        qNum: 'Q2(a) or Q2(b)',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'mc_q3a',
        qNum: 'Q3(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources B & C for an enquiry…?',
        formula: 'Evaluate Content + Provenance + Own Knowledge for BOTH Source B and Source C.',
        families: ['utility'],
      },
      {
        id: 'mc_q3b',
        qNum: 'Q3(b)',
        marksLabel: '4m · 6m',
        stem: 'What is the main difference between Interps 1 & 2?',
        formula: 'State contrasting overall view of Interp 1 + quote vs overall view of Interp 2 + quote.',
        families: ['interp_diff'],
      },
      {
        id: 'mc_q3c',
        qNum: 'Q3(c)',
        marksLabel: '4m · 6m',
        stem: 'Suggest one reason why Interps 1 & 2 differ',
        formula: 'Give 1 clear reason (historians used different evidence/weight — link Sources B & C) + short supporting quotes from both interpretations.',
        families: ['interp_why'],
      },
      {
        id: 'mc_q3d',
        qNum: 'Q3(d)',
        marksLabel: '16m + 4 SPaG',
        stem: 'How far do you agree with Interpretation 2 about…?',
        formula: 'Weigh arguments FOR Interp 2 against counter-arguments FOR Interp 1 with wide own knowledge + explicit criteria verdict.',
        families: ['verdict'],
      },
    ],
  },
  weimar_nazi_germany: {
    code: '1HI0/31',
    paperTitle: 'Paper 3: Weimar and Nazi Germany, 1918–39',
    duration: '1h 30m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Two Booklets on Your Desk: Question Booklet + Separate Sources & Interpretations Booklet. Spend 25m on Sec A and 65m on Sec B!',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q2 Choice Rule (2025/2026+): Answer EITHER Q2(a) OR Q2(b) (never both — 12 marks). Answer ALL parts in Section B, protecting 30–34 mins for Q3(d) (16m + 4 SPaG = 20 marks)!',
    slots: [
      {
        id: 'wng_q1',
        qNum: 'Q1',
        marksLabel: '4m · 6m',
        stem: 'Give two things you can infer from Source A…',
        formula: '2 supported inferences: valid deduction [1m] + quote/detail from Source A [1m].',
        families: ['inference'],
      },
      {
        id: 'wng_q2',
        qNum: 'Q2(a) or Q2(b)',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'wng_q3a',
        qNum: 'Q3(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources B & C for an enquiry…?',
        formula: 'Evaluate Content + Provenance + Own Knowledge for BOTH Source B and Source C.',
        families: ['utility'],
      },
      {
        id: 'wng_q3b',
        qNum: 'Q3(b)',
        marksLabel: '4m · 6m',
        stem: 'What is the main difference between Interps 1 & 2?',
        formula: 'State contrasting overall view of Interp 1 + quote vs overall view of Interp 2 + quote.',
        families: ['interp_diff'],
      },
      {
        id: 'wng_q3c',
        qNum: 'Q3(c)',
        marksLabel: '4m · 6m',
        stem: 'Suggest one reason why Interps 1 & 2 differ',
        formula: 'Historians weighted different sources (link Interp 1 to Source B/C & Interp 2 to the other).',
        families: ['interp_why'],
      },
      {
        id: 'wng_q3d',
        qNum: 'Q3(d)',
        marksLabel: '16m + 4 SPaG · 34m',
        stem: 'How far do you agree with Interpretation 2…?',
        formula: 'Quote & evaluate Interp 2 + counter with Interp 1 + own knowledge (mini-judgement per body paragraph) + sustained verdict.',
        families: ['interp_verdict', 'verdict'],
      },
    ],
  },
  usa: {
    code: '1HI0/33',
    paperTitle: 'Paper 3: The USA, 1954–75: Conflict at Home and Abroad',
    duration: '1h 30m',
    marks: '52 Marks (incl. +4 SPaG · 30% of GCSE)',
    sittingAlert:
      'Two Booklets on Your Desk: Section A tests Civil Rights or Vietnam (Q1–Q2, 25m) & Section B tests the other half (Q3a–Q3d, 65m).',
    pairedUnitId: null,
    pairedLabel: '',
    choiceAlert:
      'Q2 Choice Rule (2025/2026+): Answer EITHER Q2(a) OR Q2(b) (never both — 12 marks). Answer ALL parts in Section B, protecting 30–34 mins for Q3(d) (16m + 4 SPaG = 20 marks)!',
    slots: [
      {
        id: 'usa_q1',
        qNum: 'Q1',
        marksLabel: '4m · 6m',
        stem: 'Give two things you can infer from Source A…',
        formula: '2 supported inferences: valid deduction [1m] + quote/detail from Source A [1m].',
        families: ['inference'],
      },
      {
        id: 'usa_q2',
        qNum: 'Q2(a) or Q2(b)',
        marksLabel: '12m · 18m',
        stem: 'Explain why…',
        formula: '3 PEEL paragraphs (2 stimulus + 1 own factor; max 8/12 without). No 4th conclusion — finish EVERY paragraph with a mini-judgement back to the exact question.',
        families: ['causation'],
      },
      {
        id: 'usa_q3a',
        qNum: 'Q3(a)',
        marksLabel: '8m · 14m',
        stem: 'How useful are Sources B & C for an enquiry…?',
        formula: 'Evaluate Content + Provenance + Own Knowledge for BOTH Source B and Source C.',
        families: ['utility'],
      },
      {
        id: 'usa_q3b',
        qNum: 'Q3(b)',
        marksLabel: '4m · 6m',
        stem: 'What is the main difference between Interps 1 & 2?',
        formula: 'State contrasting overall view of Interp 1 + quote vs overall view of Interp 2 + quote.',
        families: ['interp_diff'],
      },
      {
        id: 'usa_q3c',
        qNum: 'Q3(c)',
        marksLabel: '4m · 6m',
        stem: 'Suggest one reason why Interps 1 & 2 differ',
        formula: 'Historians gave weight to different primary sources (link Interps 1 & 2 to Sources B & C).',
        families: ['interp_why'],
      },
      {
        id: 'usa_q3d',
        qNum: 'Q3(d)',
        marksLabel: '16m + 4 SPaG · 34m',
        stem: 'How far do you agree with Interpretation 2…?',
        formula: 'Quote & evaluate Interp 2 + counter with Interp 1 + own knowledge (mini-judgement per body paragraph) + sustained verdict.',
        families: ['interp_verdict', 'verdict'],
      },
    ],
  },
  ocr_persian_empire: {
    code: 'J198/01 Sec A',
    paperTitle: 'OCR Paper 1 (Section A): The Persian Empire, 559–465 BC',
    duration: '65 Mins (of 2h Paper)',
    marks: '60 Marks (incl. +5 SPaG · 27.5% of GCSE)',
    sittingAlert:
      'Combined Paper (J198/01 · 2h total): Spend ~65 mins on Section A (Persian Empire, 60m) and ~55 mins on your Greek Depth Study (Alexander, 45m). Zero modern historians (AO4 = 0%)!',
    pairedUnitId: 'ocr_alexander',
    pairedLabel: 'Flip to Alexander (Section D) ↗',
    choiceAlert:
      'Q5 Choice + Classical SPaG (+5m): Answer ONE of the two Q5 essays (never both!). On Q3 & Q4 (Passage A), NO author/provenance evaluation is required — and you CAN reuse Q3 quotes in Q4!',
    slots: [
      {
        id: 'pers_q1',
        qNum: 'Q1(a)–(c)',
        marksLabel: '4m · 4 mins',
        stem: 'Name / Identify / Give two…',
        formula: '3 rapid factual recall sub-questions: crisp classical names, places, or dates BC.',
        families: ['features', 'ocr_discrete_5'],
      },
      {
        id: 'pers_q2',
        qNum: 'Q2',
        marksLabel: '6m · 7 mins',
        stem: 'Outline the main features / events of…',
        formula: 'Continuous prose (no bullet lists!): 3 developed features/events with specific dates/names.',
        families: ['ocr_outline_6'],
      },
      {
        id: 'pers_q3',
        qNum: 'Q3 (Passage A)',
        marksLabel: '10m · 12 mins',
        stem: 'Using details from Passage A, evaluate how accurate / convincing…',
        formula: '2 "direct quotes" from Passage A tested against accurate own historical knowledge (0 provenance needed).',
        families: ['ocr_passage_10'],
      },
      {
        id: 'pers_q4',
        qNum: 'Q4 (Passage A)',
        marksLabel: '15m · 17 mins',
        stem: 'Using details from Passage A and your own knowledge, explain…',
        formula: 'Embed "direct quotes" from Passage A + wider own knowledge across the reign + causal/significance verdict.',
        families: ['ocr_passage_15'],
      },
      {
        id: 'pers_q5',
        qNum: 'Q5* (Compulsory Essay)',
        marksLabel: '20m + 5 SPaG · 25 mins',
        stem: '‘Statement.’ How far do you agree?',
        formula: 'Pure AO1 + AO2 balanced argument across 3 paragraphs + sustained verdict + accurate classical spellings.',
        families: ['ocr_period_essay'],
      },
    ],
  },
  ocr_alexander: {
    code: 'J198/01 Sec D',
    paperTitle: 'OCR Paper 1 (Section D): Alexander the Great, 356–323 BC',
    duration: '55 Mins (of 2h Paper)',
    marks: '45 Marks (0 SPaG · 22.5% of GCSE)',
    sittingAlert:
      'Combined Paper (J198/01 · 2h total): Sit after Section A (Persian Empire). Every source printed in Section D comes strictly from your OCR Prescribed Set Sources!',
    pairedUnitId: 'ocr_persian_empire',
    pairedLabel: 'Flip to Persian Empire (Section A) ↗',
    choiceAlert:
      'Q20* Set-Source Essay Rule (20m): HALF the marks (10/20) are for AO3 evaluation of 2–3 Prescribed Ancient Sources (quote literary set texts + 1 coin/artefact & evaluate provenance in context)!',
    slots: [
      {
        id: 'alex_q16',
        qNum: 'Q16(a)–(c)',
        marksLabel: '5m · 5 mins',
        stem: 'Identify / Name / State…',
        formula: 'Rapid factual recall across sub-parts (a)–(c) using exact Macedonian/Persian names and dates BC.',
        families: ['ocr_discrete_5', 'features'],
      },
      {
        id: 'alex_q17',
        qNum: 'Q17 (Set Source)',
        marksLabel: '5m (AO3) · 6 mins',
        stem: 'What can we learn from Passage / Source B about…?',
        formula: '2 supported deductions anchored in "direct quotes" or specific visual details on the coin/relief.',
        families: ['ocr_learn_5'],
      },
      {
        id: 'alex_q18',
        qNum: 'Q18 (Set Source)',
        marksLabel: '5m (AO3) · 6 mins',
        stem: 'Using details from Passage / Source B, how accurate do you think…?',
        formula: 'Quote detail + evaluate Plutarch/Arrian/Diodorus’ sources, genre, or royal propaganda in context.',
        families: ['ocr_accuracy_5'],
      },
      {
        id: 'alex_q19',
        qNum: 'Q19',
        marksLabel: '10m (AO1+AO2) · 12 mins',
        stem: 'Explain the significance / why…',
        formula: '2 developed analytical paragraphs (5 AO1 + 5 AO2 — zero AO3 source evaluation required here!).',
        families: ['ocr_depth_explain_10'],
      },
      {
        id: 'alex_q20',
        qNum: 'Q20* (Set-Source Essay)',
        marksLabel: '20m (10m AO3!) · 26 mins',
        stem: '‘Statement.’ How far do you agree? You must use ancient sources you have studied.',
        formula: 'Deploy 2–3 Prescribed Set Sources (literary + coin/artefact) with provenance evaluation + balanced verdict.',
        families: ['ocr_depth_essay'],
      },
    ],
  },
  ocr_foundations_of_rome: {
    code: 'J198/02 Sec A',
    paperTitle: 'OCR Paper 2 (Section A): Foundations of Rome, 753–440 BC',
    duration: '65 Mins (of 2h Paper)',
    marks: '60 Marks (incl. +5 SPaG · 27.5% of GCSE)',
    sittingAlert:
      'Combined Paper (J198/02 · 2h total): Spend ~65 mins on Section A (Foundations of Rome, 60m) and ~55 mins on Section C (Cleopatra, 45m).',
    pairedUnitId: 'ocr_cleopatra',
    pairedLabel: 'Flip to Cleopatra (Section C) ↗',
    choiceAlert:
      'Multi-Era Q5 Rule: Your 20-mark (+5 SPaG) essay MUST span at least TWO distinct eras across 753–440 BC (e.g. Legendary Kings vs Etruscan Kings vs Early Republic)!',
    slots: [
      {
        id: 'rome_q1',
        qNum: 'Q1(a)–(c)',
        marksLabel: '4m · 4 mins',
        stem: 'Name / Identify / State…',
        formula: 'Crisp factual recall of Roman kings, laws, hills, and dates BC.',
        families: ['features', 'ocr_discrete_5'],
      },
      {
        id: 'rome_q2',
        qNum: 'Q2',
        marksLabel: '6m · 7 mins',
        stem: 'Outline the main features / events of…',
        formula: 'Continuous prose: 3 developed features/events with specific Roman names, laws, or dates BC.',
        families: ['ocr_outline_6'],
      },
      {
        id: 'rome_q3',
        qNum: 'Q3 (Passage A)',
        marksLabel: '10m · 12 mins',
        stem: 'Using details from Passage A, evaluate how accurate / convincing…',
        formula: '2 "direct quotes" from Livy/Dionysius Passage A tested against archaeological & historical knowledge.',
        families: ['ocr_passage_10'],
      },
      {
        id: 'rome_q4',
        qNum: 'Q4 (Passage A)',
        marksLabel: '15m · 17 mins',
        stem: 'Using details from Passage A and your own knowledge, explain…',
        formula: 'Embed "direct quotes" from Passage A + wider own knowledge + archaeological corroboration.',
        families: ['ocr_passage_15'],
      },
      {
        id: 'rome_q5',
        qNum: 'Q5* (Compulsory Multi-Era)',
        marksLabel: '20m + 5 SPaG · 25 mins',
        stem: '‘Statement.’ How far do you agree? (Span >= 2 eras!)',
        formula: 'Compare at least TWO eras across 753–440 BC + sustained verdict + accurate Roman SPaG.',
        families: ['ocr_period_essay'],
      },
    ],
  },
  ocr_cleopatra: {
    code: 'J198/02 Sec C',
    paperTitle: 'OCR Paper 2 (Section C): Cleopatra — Rome and Egypt, 69–30 BC',
    duration: '55 Mins (of 2h Paper)',
    marks: '45 Marks (0 SPaG · 22.5% of GCSE)',
    sittingAlert:
      'Combined Paper (J198/02 · 2h total): Sit after Section A (Foundations of Rome). Every source in Section C comes from your OCR Prescribed Set Sources!',
    pairedUnitId: 'ocr_foundations_of_rome',
    pairedLabel: 'Flip to Foundations of Rome (Section A) ↗',
    choiceAlert:
      'Q15* Set-Source Essay Rule (20m): Half the marks (10/20) test AO3 evaluation of Prescribed Sources — contrast hostile Augustan/Roman texts (Plutarch, Dio, Horace, Virgil) with Cleopatra’s Egyptian/Eastern coins!',
    slots: [
      {
        id: 'cleo_q11',
        qNum: 'Q11(a)–(c)',
        marksLabel: '5m · 5 mins',
        stem: 'Identify / Name / State…',
        formula: 'Crisp recall of Ptolemaic & Roman names, territories, battles, and dates BC.',
        families: ['ocr_discrete_5', 'features'],
      },
      {
        id: 'cleo_q12',
        qNum: 'Q12 (Set Source)',
        marksLabel: '5m (AO3) · 6 mins',
        stem: 'What can we learn from Passage / Source B about…?',
        formula: '2 supported deductions anchored in "direct quotes" or coin iconography.',
        families: ['ocr_learn_5'],
      },
      {
        id: 'cleo_q13',
        qNum: 'Q13 (Set Source)',
        marksLabel: '5m (AO3) · 6 mins',
        stem: 'Using details from Passage / Source B, how accurate do you think…?',
        formula: 'Quote detail + evaluate Augustan propaganda, genre (poetry vs biography), and audience.',
        families: ['ocr_accuracy_5'],
      },
      {
        id: 'cleo_q14',
        qNum: 'Q14',
        marksLabel: '10m (AO1+AO2) · 12 mins',
        stem: 'Explain the significance / why…',
        formula: '2 developed analytical paragraphs (5 AO1 + 5 AO2 — zero AO3 source evaluation needed).',
        families: ['ocr_depth_explain_10'],
      },
      {
        id: 'cleo_q15',
        qNum: 'Q15* (Set-Source Essay)',
        marksLabel: '20m (10m AO3!) · 26 mins',
        stem: '‘Statement.’ How far do you agree? You must use ancient sources you have studied.',
        formula: 'Contrast Roman literary set texts against Egyptian/Antonian coinage + balanced verdict.',
        families: ['ocr_depth_essay'],
      },
    ],
  },
  aqa_germany: {
    code: 'AQA 8145/1A/B',
    paperTitle: 'AQA Paper 1 Sec A (AB): Germany, 1890–1945 — Democracy and Dictatorship',
    duration: '60 Mins (of 2h Paper)',
    marks: '40 Marks (0 SPaG · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/1 · 2h total): Sit alongside Paper 1 Section B (Wider World Depth Study). Q1–Q3 test Interpretations A & B (AO4); Q4–Q6 test AO1/AO2 knowledge.',
    pairedUnitId: 'aqa_conflict_interwar',
    pairedLabel: 'Flip to Conflict & Tension 1918–39 (Sec B) ↗',
    choiceAlert:
      'Q6 Two-Bullet Rule: Substantiate BOTH printed bullet points in depth (ignoring either caps at Level 2, max 6/12), explain how they interacted, and reach a decisive verdict.',
    slots: [
      {
        id: 'aqag_q1',
        qNum: 'Q1 (Interp A & B)',
        marksLabel: '4m · 5 mins',
        stem: 'How does Interpretation B differ from Interpretation A about…?',
        formula: 'Compare what A & B actually SAY (content only — no provenance yet!).',
        families: ['aqa_interp_diff_4'],
      },
      {
        id: 'aqag_q2',
        qNum: 'Q2 (Interp A & B)',
        marksLabel: '4m · 5 mins',
        stem: 'Why might the authors of Interpretations A and B have a different interpretation…?',
        formula: 'Compare provenance (author, date, purpose, audience) of BOTH A and B.',
        families: ['aqa_interp_why_4'],
      },
      {
        id: 'aqag_q3',
        qNum: 'Q3 (Interp A & B)',
        marksLabel: '8m · 10 mins',
        stem: 'Which interpretation gives the more convincing opinion about…?',
        formula: 'Test BOTH A & B against own contextual knowledge + clear final judgement.',
        families: ['aqa_interp_convincing_8'],
      },
      {
        id: 'aqag_q4',
        qNum: 'Q4',
        marksLabel: '4m · 5 mins',
        stem: 'Describe two problems / features / consequences…',
        formula: '2 clear points × 2 marks each with specific dates, laws, or names.',
        families: ['aqa_describe_4', 'features'],
      },
      {
        id: 'aqag_q5',
        qNum: 'Q5',
        marksLabel: '8m · 10 mins',
        stem: 'In what ways were the lives of people in Germany affected by…?',
        formula: '2–3 developed paragraphs explaining how different groups were impacted over time.',
        families: ['aqa_in_what_ways_8'],
      },
      {
        id: 'aqag_q6',
        qNum: 'Q6 (2 Bullets)',
        marksLabel: '12m · 15 mins',
        stem: 'Which of the following was the more important reason why…?',
        formula: 'Analyse BOTH bullet points in depth + explain links + decisive verdict.',
        families: ['aqa_two_bullets_12'],
      },
    ],
  },
  aqa_america_opportunity: {
    code: 'AQA 8145/1A/D',
    paperTitle: 'AQA Paper 1 Sec A (AD): America, 1920–1973 — Opportunity and Inequality',
    duration: '60 Mins (of 2h Paper)',
    marks: '40 Marks (0 SPaG · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/1 · 2h total): Sit alongside Paper 1 Section B (Wider World Depth Study). Q1–Q3 test Interpretations A & B (AO4); Q4–Q6 test AO1/AO2 knowledge.',
    pairedUnitId: 'aqa_conflict_interwar',
    pairedLabel: 'Flip to Conflict & Tension 1918–39 (Sec B) ↗',
    choiceAlert:
      'Q6 Two-Bullet Rule: Substantiate BOTH printed bullet points in depth (ignoring either caps at Level 2, max 6/12), explain how they interacted, and reach a decisive verdict.',
    slots: [
      {
        id: 'aqaa_q1',
        qNum: 'Q1 (Interp A & B)',
        marksLabel: '4m · 5 mins',
        stem: 'How does Interpretation B differ from Interpretation A about…?',
        formula: 'Compare what A & B actually SAY (content only — zero provenance, zero own knowledge).',
        families: ['aqa_interp_diff_4'],
      },
      {
        id: 'aqaa_q2',
        qNum: 'Q2 (Interp A & B)',
        marksLabel: '4m · 5 mins',
        stem: 'Why might the authors of Interpretations A and B have a different interpretation about…?',
        formula: 'Compare provenance (author background, date, status, audience, or purpose) of BOTH A and B.',
        families: ['aqa_interp_why_4'],
      },
      {
        id: 'aqaa_q3',
        qNum: 'Q3 (Interp A & B)',
        marksLabel: '8m · 10 mins',
        stem: 'Which interpretation gives the more convincing opinion about…?',
        formula: 'Test BOTH A & B against own contextual knowledge + clear final judgement (no provenance; omitting own knowledge caps at Level 2, max 4/8).',
        families: ['aqa_interp_convincing_8'],
      },
      {
        id: 'aqaa_q4',
        qNum: 'Q4',
        marksLabel: '4m · 5 mins',
        stem: 'Describe two problems / features / consequences…',
        formula: '2 clear points × 2 marks each (point-marked) with specific dates, laws, or names.',
        families: ['aqa_describe_4', 'features'],
      },
      {
        id: 'aqaa_q5',
        qNum: 'Q5',
        marksLabel: '8m · 10 mins',
        stem: 'In what ways were the lives of Americans affected by…?',
        formula: '2–3 developed paragraphs explaining EFFECTS/IMPACTS (not just causes!) across contrasting social groups or over time.',
        families: ['aqa_in_what_ways_8'],
      },
      {
        id: 'aqaa_q6',
        qNum: 'Q6 (2 Bullets)',
        marksLabel: '12m · 15 mins',
        stem: 'Which of the following was the more important reason why / way in which…?',
        formula: 'Analyse BOTH bullet points in depth (omitting one caps at Level 2, max 6/12) + explain links + decisive verdict.',
        families: ['aqa_two_bullets_12'],
      },
    ],
  },
  aqa_conflict_ww1: {
    code: 'AQA 8145/1B/A',
    paperTitle: 'AQA Paper 1 Sec B (BA): Conflict and Tension — The First World War, 1894–1918',
    duration: '60 Mins (of 2h Paper)',
    marks: '44 Marks (inc. 4 SPaG on Q4 · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/1 · 2h total): Sit alongside Paper 1 Section A (Germany 1890–1945 or America 1920–1973). Remember Q4 carries +4 SPaG marks!',
    pairedUnitId: 'aqa_germany',
    pairedLabel: 'Flip to Germany 1890–1945 (Sec A) ↗',
    slots: [
      {
        id: 'aqaw_q1',
        qNum: 'Q1 (Source A)',
        marksLabel: '4m · 5 mins',
        stem: 'Source A supports / opposes… How do you know?',
        formula: 'Pick visual/written details from Source A + link to own contextual knowledge.',
        families: ['aqa_source_know_4'],
      },
      {
        id: 'aqaw_q2',
        qNum: 'Q2 (Sources B & C)',
        marksLabel: '12m · 15 mins',
        stem: 'How useful are Sources B and C to a historian studying…?',
        formula: 'Analyse Content + Provenance + Own Knowledge for BOTH B and C + judgement.',
        families: ['aqa_utility_12'],
      },
      {
        id: 'aqaw_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Write an account of how [event] escalated crisis, stalemate, or victory…',
        formula: 'Chronological cause → turning point → wider military or diplomatic consequence.',
        families: ['aqa_account_8'],
      },
      {
        id: 'aqaw_q4',
        qNum: 'Q4 (+4 SPaG)',
        marksLabel: '16m + 4 SPaG · 22 mins',
        stem: '‘Statement.’ How far do you agree with this statement?',
        formula: 'Named factor + alternative factor(s) in depth + interaction links + sustained Level 4 verdict (+4 SPaG separate).',
        families: ['aqa_essay_16_spag', 'judgement'],
      },
    ],
  },
  cie_russia: {
    code: 'CIE 0470/0977 Depth C',
    paperTitle: 'Cambridge IGCSE Depth Study C: Russia, 1905–41',
    duration: 'Paper 1 Sec B (20m) + Paper 4 (60 Mins, 40m)',
    marks: 'Paper 1 Sec B: 20m (4/6/10m) · Paper 4: 40m (15m + 25m) · 0 SPaG',
    sittingAlert:
      'Cambridge IGCSE (0470 A*–G / 0977 9–1) Depth Study C covers 1905–1941 only (zero post-1941 WWII/Cold War narrative). Paper 4 asks (a) 15m Write an account (AO1) and (b) 25m Discuss the extent/impact (AO2). Zero SPaG marks apply.',
    pairedUnitId: 'cie_russia',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'cie_p1a', qNum: 'Paper 1 (a)', marksLabel: '4m · 5 mins', stem: 'Describe / What were…?', formula: '4 accurate factual points or 2 developed points (AO1).', families: ['cie_p1_describe_4'] },
      { id: 'cie_p1b', qNum: 'Paper 1 (b)', marksLabel: '6m · 10 mins', stem: 'Why did…?', formula: '2 clearly explained reasons with explicit causal links (2 paragraphs).', families: ['cie_p1_explain_6'] },
      { id: 'cie_p1c', qNum: 'Paper 1 (c)', marksLabel: '10m · 14 mins', stem: 'How far do you agree…?', formula: 'Balanced explanation of BOTH sides + direct supported judgement.', families: ['cie_p1_agree_10'] },
      { id: 'cie_p4a', qNum: 'Paper 4 (a)', marksLabel: '15m · 20 mins', stem: 'Write an account of…', formula: 'Tightly focused, chronologically sequenced analytical account (AO1).', families: ['cie_p4_account_15'] },
      { id: 'cie_p4b', qNum: 'Paper 4 (b)', marksLabel: '25m · 35 mins', stem: 'Discuss the extent / impact…', formula: '4+ balanced multi-facet paragraphs with sustained judgement (AO2).', families: ['cie_p4_discuss_25'] },
    ],
  },
  cie_usa: {
    code: 'CIE 0470/0977 Depth D',
    paperTitle: 'Cambridge IGCSE Depth Study D: The United States, 1919–41',
    duration: 'Paper 1 Sec B (20m) + Paper 4 (60 Mins, 40m)',
    marks: 'Paper 1 Sec B: 20m (4/6/10m) · Paper 4: 40m (15m + 25m) · 0 SPaG',
    sittingAlert:
      'Cambridge IGCSE (0470 A*–G / 0977 9–1) Depth Study D covers 1919–1941 only (zero post-1941 WWII battles/Civil Rights/Cold War narrative). Paper 4 asks (a) 15m Write an account (AO1) and (b) 25m Discuss the extent/impact (AO2). Zero SPaG marks apply.',
    pairedUnitId: 'cie_usa',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'cie_p1a', qNum: 'Paper 1 (a)', marksLabel: '4m · 5 mins', stem: 'Describe / What were…?', formula: '4 accurate factual points or 2 developed points (AO1).', families: ['cie_p1_describe_4'] },
      { id: 'cie_p1b', qNum: 'Paper 1 (b)', marksLabel: '6m · 10 mins', stem: 'Why did…?', formula: '2 clearly explained reasons with explicit causal links (2 paragraphs).', families: ['cie_p1_explain_6'] },
      { id: 'cie_p1c', qNum: 'Paper 1 (c)', marksLabel: '10m · 14 mins', stem: 'How far do you agree…?', formula: 'Balanced explanation of BOTH sides + direct supported judgement.', families: ['cie_p1_agree_10'] },
      { id: 'cie_p4a', qNum: 'Paper 4 (a)', marksLabel: '15m · 20 mins', stem: 'Write an account of…', formula: 'Tightly focused, chronologically sequenced analytical account (AO1).', families: ['cie_p4_account_15'] },
      { id: 'cie_p4b', qNum: 'Paper 4 (b)', marksLabel: '25m · 35 mins', stem: 'Discuss the extent / impact…', formula: '4+ balanced multi-facet paragraphs with sustained judgement (AO2).', families: ['cie_p4_discuss_25'] },
    ],
  },
  cie_ww1: {
    code: 'CIE 0470/0977 Depth A',
    paperTitle: 'Cambridge IGCSE Depth Study A: The First World War, 1914–18',
    duration: 'Paper 1 Sec B (20m) + Paper 4 (60 Mins, 40m)',
    marks: 'Paper 1 Sec B: 20m (4/6/10m) · Paper 4: 40m (15m + 25m) · 0 SPaG',
    sittingAlert:
      'Cambridge IGCSE (0470 A*–G / 0977 9–1) Depth Study A covers 1914 to the 11 November 1918 Armistice strictly (zero 1919 Treaty of Versailles detail). Paper 4 asks (a) 15m Write an account (AO1) and (b) 25m Discuss the extent/impact (AO2). Zero SPaG marks apply.',
    pairedUnitId: 'cie_ww1',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'cie_p1a', qNum: 'Paper 1 (a)', marksLabel: '4m · 5 mins', stem: 'Describe / What were…?', formula: '4 accurate factual points or 2 developed points (AO1).', families: ['cie_p1_describe_4'] },
      { id: 'cie_p1b', qNum: 'Paper 1 (b)', marksLabel: '6m · 10 mins', stem: 'Why did…?', formula: '2 clearly explained reasons with explicit causal links (2 paragraphs).', families: ['cie_p1_explain_6'] },
      { id: 'cie_p1c', qNum: 'Paper 1 (c)', marksLabel: '10m · 14 mins', stem: 'How far do you agree…?', formula: 'Balanced explanation of BOTH sides + direct supported judgement.', families: ['cie_p1_agree_10'] },
      { id: 'cie_p4a', qNum: 'Paper 4 (a)', marksLabel: '15m · 20 mins', stem: 'Write an account of…', formula: 'Tightly focused, chronologically sequenced analytical account (AO1).', families: ['cie_p4_account_15'] },
      { id: 'cie_p4b', qNum: 'Paper 4 (b)', marksLabel: '25m · 35 mins', stem: 'Discuss the extent / impact…', formula: '4+ balanced multi-facet paragraphs with sustained judgement (AO2).', families: ['cie_p4_discuss_25'] },
    ],
  },
  igcse_edexcel_germany: {
    code: '4HI1/01 Opt 3',
    paperTitle: 'Pearson Edexcel International GCSE Paper 1 Opt 3: Germany, 1918–45',
    duration: '45 Mins (Option 3) / 90 Mins (Full Paper 1)',
    marks: '30m (Option 3: 6m + 8m + 16m) · 0 SPaG',
    sittingAlert:
      'Pearson Edexcel International GCSE History (4HI1/01 Option 3) covers 1918–1945 strictly across KT1–KT5. Question (a) 6m Extract impression focuses solely on tone, language choice, and content selection; (b) 8m requires two distinct effects; (c) 16m essay requires three aspects plus criteria-led judgement. Zero SPaG marks apply.',
    pairedUnitId: 'igcse_edexcel_germany',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'ed4_p1a', qNum: 'Q(a)', marksLabel: '6m · 8 mins', stem: 'What impression does the author give about…?', formula: 'Analyse tone, language choice & content selection with short quotes only (AO4/AO3).', families: ['igcse_edexcel_impression_6'] },
      { id: 'ed4_p1b', qNum: 'Q(b)', marksLabel: '8m · 11 mins', stem: 'Explain two effects of…', formula: '2 developed paragraphs explaining 2 distinct effects with accurate detail (AO1+AO2).', families: ['igcse_edexcel_effects_8'] },
      { id: 'ed4_p1c', qNum: 'Q(c)', marksLabel: '16m · 24 mins', stem: '‘[Claim].’ How far do you agree?', formula: 'Intro + 3 distinct aspects (2 stimulus + 1 own) + criteria-led verdict (AO1+AO2).', families: ['igcse_edexcel_essay_16'] },
    ],
  },
  igcse_edexcel_cold_war: {
    code: '4HI1/01 Opt 6',
    paperTitle: 'Pearson Edexcel International GCSE Paper 1 Opt 6: Superpower Relations, 1943–72',
    duration: '45 Mins (Option 6) / 90 Mins (Full Paper 1)',
    marks: '30m (Option 6: 6m + 8m + 16m) · 0 SPaG',
    sittingAlert:
      'Pearson Edexcel International GCSE History (4HI1/01 Option 6) covers 1943–1972 strictly across KT1–KT5. Question (a) 6m Extract impression focuses solely on tone, language choice, and content selection; (b) 8m requires two distinct effects; (c) 16m essay requires three aspects plus criteria-led judgement. Zero SPaG marks apply.',
    pairedUnitId: 'igcse_edexcel_cold_war',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'ed4_p1a', qNum: 'Q(a)', marksLabel: '6m · 8 mins', stem: 'What impression does the author give about…?', formula: 'Analyse tone, language choice & content selection with short quotes only (AO4/AO3).', families: ['igcse_edexcel_impression_6'] },
      { id: 'ed4_p1b', qNum: 'Q(b)', marksLabel: '8m · 11 mins', stem: 'Explain two effects of…', formula: '2 developed paragraphs explaining 2 distinct effects with accurate detail (AO1+AO2).', families: ['igcse_edexcel_effects_8'] },
      { id: 'ed4_p1c', qNum: 'Q(c)', marksLabel: '16m · 24 mins', stem: '‘[Claim].’ How far do you agree?', formula: 'Intro + 3 distinct aspects (2 stimulus + 1 own) + criteria-led verdict (AO1+AO2).', families: ['igcse_edexcel_essay_16'] },
    ],
  },
  igcse_edexcel_ussr: {
    code: '4HI1/01 Opt 5',
    paperTitle: 'Pearson Edexcel International GCSE Paper 1 Opt 5: The USSR, 1924–53',
    duration: '45 Mins (Option 5) / 90 Mins (Full Paper 1)',
    marks: '30m (Option 5: 6m + 8m + 16m) · 0 SPaG',
    sittingAlert:
      'Pearson Edexcel International GCSE History (4HI1/01 Option 5) covers 1924–1953 strictly across KT1–KT5. Question (a) 6m Extract impression focuses solely on tone, language choice, and content selection; (b) 8m requires two distinct effects; (c) 16m essay requires three aspects plus criteria-led judgement. Zero SPaG marks apply.',
    pairedUnitId: 'igcse_edexcel_ussr',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'ed4_p1a', qNum: 'Q(a)', marksLabel: '6m · 8 mins', stem: 'What impression does the author give about…?', formula: 'Analyse tone, language choice & content selection with short quotes only (AO4/AO3).', families: ['igcse_edexcel_impression_6'] },
      { id: 'ed4_p1b', qNum: 'Q(b)', marksLabel: '8m · 11 mins', stem: 'Explain two effects of…', formula: '2 developed paragraphs explaining 2 distinct effects with accurate detail (AO1+AO2).', families: ['igcse_edexcel_effects_8'] },
      { id: 'ed4_p1c', qNum: 'Q(c)', marksLabel: '16m · 24 mins', stem: '‘[Claim].’ How far do you agree?', formula: 'Intro + 3 distinct aspects (2 stimulus + 1 own) + criteria-led verdict (AO1+AO2).', families: ['igcse_edexcel_essay_16'] },
    ],
  },
  igcse_edexcel_usa: {
    code: '4HI1/02 Opt A3',
    paperTitle: 'Pearson Edexcel International GCSE Paper 2A Opt A3: The USA, 1918–41',
    duration: '45 Mins (Option A3) / 90 Mins (Full Paper 2)',
    marks: '30m (Option A3: 6m + 8m + 16m) · 0 SPaG',
    sittingAlert:
      'Pearson Edexcel International GCSE History (4HI1/02 Option A3) covers 1918–1941 strictly across KT1–KT5. Question (a) 6m Describe two features (AO1); (b) 8m Cross-reference extent of support requiring BOTH agreement and difference; (c) 16m Evaluate interpretation using Extract C, Sources A & B, and own knowledge. Zero SPaG marks apply.',
    pairedUnitId: 'igcse_edexcel_usa',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'ed4_p2aa', qNum: 'Q(a)', marksLabel: '6m · 8 mins', stem: 'Describe two features of…', formula: '2 distinct features backed by accurate factual detail (AO1).', families: ['igcse_edexcel_features_6'] },
      { id: 'ed4_p2ab', qNum: 'Q(b)', marksLabel: '8m · 12 mins', stem: 'How far does Source B support Source A…?', formula: 'Explain BOTH agreement and difference + clear extent judgement (AO3).', families: ['igcse_edexcel_crossref_8'] },
      { id: 'ed4_p2ac', qNum: 'Q(c)', marksLabel: '16m · 25 mins', stem: 'Evaluate the interpretation in Extract C…', formula: 'Integrate Extract C + Sources A & B + own knowledge + direct verdict (AO3/AO4).', families: ['igcse_edexcel_interp_16'] },
    ],
  },
  igcse_edexcel_medicine: {
    code: '4HI1/02 Opt B2',
    paperTitle: 'Pearson Edexcel International GCSE Paper 2B Opt B2: Changes in medicine, c1848–c1948',
    duration: '45 Mins (Option B2) / 90 Mins (Full Paper 2)',
    marks: '30m (Option B2: 6m + 8m + 16m) · 0 SPaG',
    sittingAlert:
      'Pearson Edexcel International GCSE History (4HI1/02 Option B2) covers c1848–c1948 strictly across KT1–KT5 (zero post-1948 DNA, smoking, or modern NHS politics). Question (a) 6m Explain two similarities/differences; (b) 8m Explain two causes; (c) 16m Essay across 3 aspects with judgement. Zero SPaG marks apply.',
    pairedUnitId: 'igcse_edexcel_medicine',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'ed4_p2ba', qNum: 'Q(a)', marksLabel: '6m · 8 mins', stem: 'Explain two ways X was similar/different to Y…', formula: '2 explicit comparisons citing specific facts from BOTH named periods (AO1/AO2).', families: ['igcse_edexcel_compare_6'] },
      { id: 'ed4_p2bb', qNum: 'Q(b)', marksLabel: '8m · 11 mins', stem: 'Explain two causes of…', formula: '2 developed paragraphs explaining 2 distinct causes (1 cause capped at 4/8).', families: ['igcse_edexcel_causes_8'] },
      { id: 'ed4_p2bc', qNum: 'Q(c)', marksLabel: '16m · 24 mins', stem: '‘[Claim].’ How far do you agree?', formula: 'Intro + 3 distinct aspects (2 stimulus + 1 own) + criteria-led verdict (AO1/AO2).', families: ['igcse_edexcel_essay_16'] },
    ],
  },
  igcse_edexcel_ww1: {
    code: '4HI1/02 Opt A1',
    paperTitle: 'Pearson Edexcel International GCSE Paper 2A Opt A1: First World War, 1905–18',
    duration: '45 Mins (Option A1) / 90 Mins (Full Paper 2)',
    marks: '30m (Option A1: 6m + 8m + 16m) · 0 SPaG',
    sittingAlert:
      'Pearson Edexcel International GCSE History (4HI1/02 Option A1) covers 1905–1918 strictly across KT1–KT5 (zero 1919 Treaty of Versailles or League of Nations). Question (a) 6m Describe two features (AO1); (b) 8m Cross-reference extent of support; (c) 16m Evaluate interpretation using Extract C, Sources A & B, and own knowledge. Zero SPaG marks apply.',
    pairedUnitId: 'igcse_edexcel_ww1',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'ed4_p2aa', qNum: 'Q(a)', marksLabel: '6m · 8 mins', stem: 'Describe two features of…', formula: '2 distinct features backed by accurate factual detail (AO1).', families: ['igcse_edexcel_features_6'] },
      { id: 'ed4_p2ab', qNum: 'Q(b)', marksLabel: '8m · 12 mins', stem: 'How far does Source B support Source A…?', formula: 'Explain BOTH agreement and difference + clear extent judgement (AO3).', families: ['igcse_edexcel_crossref_8'] },
      { id: 'ed4_p2ac', qNum: 'Q(c)', marksLabel: '16m · 25 mins', stem: 'Evaluate the interpretation in Extract C…', formula: 'Integrate Extract C + Sources A & B + own knowledge + direct verdict (AO3/AO4).', families: ['igcse_edexcel_interp_16'] },
    ],
  },
  cie_germany: {
    code: 'CIE 0470/0977 Depth B',
    paperTitle: 'Cambridge IGCSE Depth Study B: Germany, 1918–45',
    duration: 'Paper 1 Sec B (20m) + Paper 4 (60 Mins, 40m)',
    marks: 'Paper 1 Sec B: 20m (4/6/10m) · Paper 4: 40m (15m + 25m) · 0 SPaG',
    sittingAlert:
      'Cambridge IGCSE (0470 A*–G / 0977 9–1) Depth Study B covers 1918–1945 only (zero pre-1918 Kaiser narrative). Paper 4 asks (a) 15m Write an account (AO1) and (b) 25m Discuss the extent/impact (AO2). Zero SPaG marks apply.',
    pairedUnitId: 'cie_germany',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      { id: 'cie_p1a', qNum: 'Paper 1 (a)', marksLabel: '4m · 5 mins', stem: 'Describe / What were…?', formula: '4 accurate factual points or 2 developed points (AO1).', families: ['cie_p1_describe_4'] },
      { id: 'cie_p1b', qNum: 'Paper 1 (b)', marksLabel: '6m · 10 mins', stem: 'Why did…?', formula: '2 clearly explained reasons with explicit causal links (2 paragraphs).', families: ['cie_p1_explain_6'] },
      { id: 'cie_p1c', qNum: 'Paper 1 (c)', marksLabel: '10m · 14 mins', stem: 'How far do you agree…?', formula: 'Balanced explanation of BOTH sides + direct supported judgement.', families: ['cie_p1_agree_10'] },
      { id: 'cie_p4a', qNum: 'Paper 4 (a)', marksLabel: '15m · 20 mins', stem: 'Write an account of…', formula: 'Tightly focused, chronologically sequenced analytical account (AO1).', families: ['cie_p4_account_15'] },
      { id: 'cie_p4b', qNum: 'Paper 4 (b)', marksLabel: '25m · 35 mins', stem: 'Discuss the extent / impact…', formula: '4+ balanced multi-facet paragraphs with sustained judgement (AO2).', families: ['cie_p4_discuss_25'] },
    ],
  },
  cie_20c_core: {
    code: 'CIE 0470/0977 Option B',
    paperTitle: 'Cambridge IGCSE Core Content Option B: International Relations, 1919–c.1989',
    duration: '120 Mins (Paper 1) + 105 Mins (Paper 2)',
    marks: 'Paper 1: 60m (40%) · Paper 2: 40m (30%) · 0 SPaG',
    sittingAlert:
      'Cambridge IGCSE (0470 A*–G / 0977 9–1): Paper 1 asks 2 Core Option B questions + 1 Depth Study (4/6/10m each). Paper 2 is 5 Document Questions (40m) on a rotating topic: June 2027 = Eastern Europe (KT6), Nov 2027 = Versailles (KT1), June 2028 = Hitler’s Foreign Policy (KT3).',
    pairedUnitId: 'cie_20c_core',
    pairedLabel: '2027–2029 Syllabus Aligned',
    slots: [
      {
        id: 'cie_p1a',
        qNum: 'Paper 1 (a)',
        marksLabel: '4m · 5 mins',
        stem: 'Describe / What were…?',
        formula: '4 accurate factual points or 2 developed points with exact historical detail (AO1).',
        families: ['cie_p1_describe_4'],
      },
      {
        id: 'cie_p1b',
        qNum: 'Paper 1 (b)',
        marksLabel: '6m · 10 mins',
        stem: 'Why did…?',
        formula: '2 separate paragraphs explaining 2 distinct causal reasons — avoid pure narrative (AO1+AO2).',
        families: ['cie_p1_explain_6'],
      },
      {
        id: 'cie_p1c',
        qNum: 'Paper 1 (c)',
        marksLabel: '10m · 14 mins',
        stem: 'How far do you agree with this statement?',
        formula: 'Balanced FOR + AGAINST explanations + substantiated judgement weighing extent (AO1+AO2).',
        families: ['cie_p1_agree_10'],
      },
      {
        id: 'cie_p2q',
        qNum: 'Paper 2 Q1–Q5',
        marksLabel: '7–9m · 15–22 mins',
        stem: 'Document Questions: Inference, Purpose, Reliability, Utility & Hypothesis',
        formula: 'Quote source details + evaluate provenance in context; test ALL sources on Q5 (AO3).',
        families: ['cie_p2_source_7', 'cie_p2_hypothesis_9'],
      },
    ],
  },
  aqa_conflict_interwar: {
    code: 'AQA 8145/1B/B',
    paperTitle: 'AQA Paper 1 Sec B (BB): Conflict and Tension — The Inter-War Years, 1918–1939',
    duration: '60 Mins (of 2h Paper)',
    marks: '44 Marks (inc. 4 SPaG on Q4 · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/1 · 2h total): Sit alongside Paper 1 Section A (Germany 1890–1945). Remember Q4 carries +4 SPaG marks!',
    pairedUnitId: 'aqa_germany',
    pairedLabel: 'Flip to Germany 1890–1945 (Sec A) ↗',
    slots: [
      {
        id: 'aqac_q1',
        qNum: 'Q1 (Source A)',
        marksLabel: '4m · 5 mins',
        stem: 'Source A supports / opposes… How do you know?',
        formula: 'Pick visual/written details from Source A + link to own contextual knowledge.',
        families: ['aqa_source_know_4'],
      },
      {
        id: 'aqac_q2',
        qNum: 'Q2 (Sources B & C)',
        marksLabel: '12m · 15 mins',
        stem: 'How useful are Sources B and C to a historian studying…?',
        formula: 'Analyse Content + Provenance + Own Knowledge for BOTH B and C + judgement.',
        families: ['aqa_utility_12'],
      },
      {
        id: 'aqac_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Write an account of how [event] became an international crisis…',
        formula: 'Chronological cause → turning point → wider international consequence.',
        families: ['aqa_account_8'],
      },
      {
        id: 'aqac_q4',
        qNum: 'Q4 (+4 SPaG)',
        marksLabel: '16m + 4 SPaG · 22 mins',
        stem: '‘Statement.’ How far do you agree with this statement?',
        formula: 'Named factor + alternative factor(s) in depth + interaction links + sustained Level 4 verdict (+4 SPaG separate).',
        families: ['aqa_essay_16_spag', 'judgement'],
      },
    ],
  },
  aqa_cold_war: {
    code: 'AQA 8145/1B/C',
    paperTitle: 'AQA Paper 1 Sec B (BC): Conflict and Tension between East and West, 1945–1972',
    duration: '60 Mins (of 2h Paper)',
    marks: '44 Marks (inc. 4 SPaG on Q4 · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/1 · 2h total): Sit alongside Paper 1 Section A (Germany 1890–1945). Strict 1945–1972 boundary (ends at SALT I)! Q4 carries +4 SPaG marks.',
    pairedUnitId: 'aqa_germany',
    pairedLabel: 'Flip to Germany 1890–1945 (Sec A) ↗',
    slots: [
      {
        id: 'aqacw_q1',
        qNum: 'Q1 (Source A)',
        marksLabel: '4m · 5 mins',
        stem: 'Source A supports / opposes… How do you know?',
        formula: 'Pick visual/written details from Source A + link to own contextual knowledge.',
        families: ['aqa_source_know_4'],
      },
      {
        id: 'aqacw_q2',
        qNum: 'Q2 (Sources B & C)',
        marksLabel: '12m · 15 mins',
        stem: 'How useful are Sources B and C to a historian studying…?',
        formula: 'Analyse Content + Provenance + Own Knowledge for BOTH B and C + comparative verdict.',
        families: ['aqa_utility_12'],
      },
      {
        id: 'aqacw_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Write an account of how [event] became an international crisis…',
        formula: '2–3 linked chronological phases showing escalating superpower tension.',
        families: ['aqa_account_8'],
      },
      {
        id: 'aqacw_q4',
        qNum: 'Q4 (+4 SPaG)',
        marksLabel: '16m + 4 SPaG · 24 mins',
        stem: '‘Statement.’ How far do you agree with this statement?',
        formula: 'Named factor + alternative factor(s) in depth + interaction links + sustained Level 4 verdict (+4 SPaG separate).',
        families: ['aqa_essay_16_spag', 'judgement'],
      },
    ],
  },
  aqa_conflict_asia: {
    code: 'AQA 8145/1B/D',
    paperTitle: 'AQA Paper 1 Sec B (BD): Conflict and Tension in Asia, 1950–1975',
    duration: '60 Mins (of 2h Paper)',
    marks: '44 Marks (inc. 4 SPaG on Q4 · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/1 · 2h total): Sit alongside Paper 1 Section A (Germany 1890–1945 or America 1920–1973). Q4 carries +4 SPaG marks!',
    pairedUnitId: 'aqa_america_opportunity',
    pairedLabel: 'Flip to America 1920–1973 (Sec A) ↗',
    slots: [
      {
        id: 'aqaas_q1',
        qNum: 'Q1 (Source A)',
        marksLabel: '4m · 5 mins',
        stem: 'Source A supports / opposes… How do you know?',
        formula: 'Pick visual/written details from Source A + link to own contextual knowledge.',
        families: ['aqa_source_know_4'],
      },
      {
        id: 'aqaas_q2',
        qNum: 'Q2 (Sources B & C)',
        marksLabel: '12m · 15 mins',
        stem: 'How useful are Sources B and C to a historian studying…?',
        formula: 'Analyse Content + Provenance + Own Knowledge for BOTH B and C + comparative verdict.',
        families: ['aqa_utility_12'],
      },
      {
        id: 'aqaas_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Write an account of how [event] escalated crisis, stalemate, or withdrawal…',
        formula: '2–3 linked chronological phases showing escalating crisis in Korea or Vietnam.',
        families: ['aqa_account_8'],
      },
      {
        id: 'aqaas_q4',
        qNum: 'Q4 (+4 SPaG)',
        marksLabel: '16m + 4 SPaG · 24 mins',
        stem: '‘Statement.’ How far do you agree with this statement?',
        formula: 'Named factor + alternative factor(s) in depth + interaction links + sustained Level 4 verdict (+4 SPaG separate).',
        families: ['aqa_essay_16_spag', 'judgement'],
      },
    ],
  },
  aqa_health_people: {
    code: 'AQA 8145/2A/A',
    paperTitle: 'AQA Paper 2 Sec A (AA): Britain: Health and the People, c1000 to the Present Day',
    duration: '60 Mins (of 2h Paper)',
    marks: '44 Marks (inc. 4 SPaG on Q4 · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/2 · 2h total): Sit alongside Paper 2 Section B (British Depth Study). Q4 spans 2+ eras and carries +4 SPaG marks!',
    pairedUnitId: 'aqa_elizabethan_england',
    pairedLabel: 'Flip to Elizabethan England (Sec B) ↗',
    slots: [
      {
        id: 'aqah_q1',
        qNum: 'Q1 (Source A)',
        marksLabel: '8m · 10 mins',
        stem: 'How useful is Source A to a historian studying…?',
        formula: 'Content + Provenance (author/date/purpose) + Own Knowledge across period.',
        families: ['aqa_utility_8'],
      },
      {
        id: 'aqah_q2',
        qNum: 'Q2',
        marksLabel: '8m · 10 mins',
        stem: 'Explain the significance of [individual / breakthrough] in the development of medicine.',
        formula: 'Short-term impact at the time + long-term impact across later centuries.',
        families: ['aqa_significance_8'],
      },
      {
        id: 'aqah_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Compare [Topic X] and [Topic Y]. In what ways are they similar?',
        formula: '2 explained cross-period comparisons with named evidence from both eras.',
        families: ['aqa_compare_8', 'similarity'],
      },
      {
        id: 'aqah_q4',
        qNum: 'Q4 (+4 SPaG)',
        marksLabel: '16m + 4 SPaG · 25 mins',
        stem: 'Has [factor] been the main factor in the development of medicine since c1000?',
        formula: 'Named factor + alternative AQA factor(s) evaluated in depth across 2+ eras + verdict.',
        families: ['aqa_factors_16_spag', 'judgement'],
      },
    ],
  },
  aqa_power_people: {
    code: 'AQA 8145/2A/B',
    paperTitle: 'AQA Paper 2 Sec A (AB): Britain: Power and the people: c1170 to the present day',
    duration: '60 Mins (of 2h Paper)',
    marks: '44 Marks (inc. 4 SPaG on Q4 · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/2 · 2h total): Sit alongside Paper 2 Section B (British Depth Study). Q4 spans 2+ Parts and carries +4 SPaG marks!',
    pairedUnitId: 'aqa_elizabethan_england',
    pairedLabel: 'Flip to Elizabethan England (Sec B) ↗',
    slots: [
      {
        id: 'aqap_q1',
        qNum: 'Q1 (Source A)',
        marksLabel: '8m · 10 mins',
        stem: 'How useful is Source A to a historian studying…?',
        formula: 'Content + Provenance (author/date/purpose) + Own Knowledge across period.',
        families: ['aqa_utility_8'],
      },
      {
        id: 'aqap_q2',
        qNum: 'Q2',
        marksLabel: '8m · 10 mins',
        stem: 'Explain the significance of [individual / event] in changing power and rights.',
        formula: 'Short-term impact at the time + long-term constitutional/social significance.',
        families: ['aqa_significance_8'],
      },
      {
        id: 'aqap_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Compare [Topic X] and [Topic Y]. In what ways were they similar / different?',
        formula: '2 explained cross-period comparisons with named evidence from both eras.',
        families: ['aqa_compare_8', 'similarity'],
      },
      {
        id: 'aqap_q4',
        qNum: 'Q4 (+4 SPaG)',
        marksLabel: '16m + 4 SPaG · 25 mins',
        stem: 'Has [factor] been the main factor in changing rulers–people relations since c1170?',
        formula: 'Named factor + alternative AQA factor(s) evaluated in depth across 2+ Parts + verdict.',
        families: ['aqa_factors_16_spag', 'judgement'],
      },
    ],
  },
  aqa_migration_empires: {
    code: 'AQA 8145/2A/C',
    paperTitle: 'AQA Paper 2 Sec A (AC): Britain: Migration, empires and the people: c790 to the present day',
    duration: '60 Mins (of 2h Paper)',
    marks: '44 Marks (inc. 4 SPaG on Q4 · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/2 · 2h total): Sit alongside Paper 2 Section B (British Depth Study). Q4 spans 2+ Parts and carries +4 SPaG marks!',
    pairedUnitId: 'aqa_norman_england',
    pairedLabel: 'Flip to Norman England (Sec B) ↗',
    slots: [
      {
        id: 'aqame_q1',
        qNum: 'Q1 (Source A)',
        marksLabel: '8m · 10 mins',
        stem: 'How useful is Source A to a historian studying…?',
        formula: 'Content + Provenance (author/date/purpose) + Own Knowledge across period.',
        families: ['aqa_utility_8'],
      },
      {
        id: 'aqame_q2',
        qNum: 'Q2',
        marksLabel: '8m · 10 mins',
        stem: 'Explain the significance of [individual / event] for Britain and its empire.',
        formula: 'Short-term impact at the time + long-term demographic, imperial, or national significance.',
        families: ['aqa_significance_8'],
      },
      {
        id: 'aqame_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Compare [Topic X] and [Topic Y]. In what ways were they similar / different?',
        formula: '2 explained cross-period comparisons with named evidence from both eras.',
        families: ['aqa_compare_8', 'similarity'],
      },
      {
        id: 'aqame_q4',
        qNum: 'Q4 (+4 SPaG)',
        marksLabel: '16m + 4 SPaG · 25 mins',
        stem: 'Has [factor] been the main factor in shaping migration and empire since c790?',
        formula: 'Named factor + alternative AQA factor(s) evaluated in depth across 2+ Parts + verdict.',
        families: ['aqa_factors_16_spag', 'judgement'],
      },
    ],
  },
  aqa_elizabethan_england: {
    code: 'AQA 8145/2B/C',
    paperTitle: 'AQA Paper 2 Sec B (BC): Elizabethan England, c1568–1603 (+ Historic Environment)',
    duration: '60 Mins (of 2h Paper)',
    marks: '40 Marks (0 SPaG · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/2 · 2h total): Q4 (16m, 10% of whole GCSE!) tests your exam-year Historic Environment site (2027 Spanish Armada · 2028 Kenilworth Castle · 2029 Burghley’s Almshouses).',
    pairedUnitId: 'aqa_health_people',
    pairedLabel: 'Flip to Health & the People (Sec A) ↗',
    slots: [
      {
        id: 'aqae_q1',
        qNum: 'Q1 (Interp A)',
        marksLabel: '8m · 10 mins',
        stem: 'How convincing is Interpretation A about…?',
        formula: 'Test claims in Interpretation A against own contextual knowledge (NO provenance needed!).',
        families: ['aqa_interp_convincing_8'],
      },
      {
        id: 'aqae_q2',
        qNum: 'Q2',
        marksLabel: '8m · 10 mins',
        stem: 'Explain what was important about…',
        formula: '2–3 developed paragraphs explaining political, religious, or social importance.',
        families: ['aqa_importance_8'],
      },
      {
        id: 'aqae_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Write an account of the ways in which…',
        formula: 'Analytical narrative showing sequence, causation, and wider Elizabethan impact.',
        families: ['aqa_account_8'],
      },
      {
        id: 'aqae_q4',
        qNum: 'Q4 (Historic Env)',
        marksLabel: '16m · 25 mins',
        stem: '‘The main change / feature shown by [Historic Site] was…’ How far does a study of [Site] support this?',
        formula: 'Link physical site features directly to wider Elizabethan context (avoid the tour-guide trap!).',
        families: ['aqa_historic_env_16', 'judgement'],
      },
    ],
  },
  aqa_norman_england: {
    code: 'AQA 8145/2B/A',
    paperTitle: 'AQA Paper 2 Sec B (BA): Norman England, c1066–c1100 (+ Historic Environment)',
    duration: '60 Mins (of 2h Paper)',
    marks: '40 Marks (0 SPaG · 25% of GCSE)',
    sittingAlert:
      'Combined Paper (AQA 8145/2 · 2h total): Covers c1066–c1100 (through William II Rufus & Anselm). Q4 (16m, 0 SPaG) tests your exam-year Historic Environment site (2027 Battle of Hastings · 2028 White Tower · 2029 Castle Acre Priory).',
    pairedUnitId: 'aqa_health_people',
    pairedLabel: 'Flip to Health & the People (Sec A) ↗',
    slots: [
      {
        id: 'aqan_q1',
        qNum: 'Q1 (Interp A)',
        marksLabel: '8m · 10 mins',
        stem: 'How convincing is Interpretation A about…?',
        formula: 'Test claims in Interpretation A against own contextual knowledge (NO provenance needed!).',
        families: ['aqa_interp_convincing_8'],
      },
      {
        id: 'aqan_q2',
        qNum: 'Q2',
        marksLabel: '8m · 10 mins',
        stem: 'Explain what was important about…',
        formula: '2–3 developed paragraphs explaining political, feudal, social, or Church importance.',
        families: ['aqa_importance_8'],
      },
      {
        id: 'aqan_q3',
        qNum: 'Q3',
        marksLabel: '8m · 10 mins',
        stem: 'Write an account of the ways in which…',
        formula: 'Analytical narrative showing sequence, causation, and wider Norman impact to c1100.',
        families: ['aqa_account_8'],
      },
      {
        id: 'aqan_q4',
        qNum: 'Q4 (Historic Env)',
        marksLabel: '16m · 25 mins',
        stem: '‘The main reason for / consequence of [Historic Site] was…’ How far does a study of [Site] support this?',
        formula: 'Link physical site features directly to wider Norman conquest, feudal control, or Cluniac faith (avoid the tour-guide trap!).',
        families: ['aqa_historic_env_16', 'judgement'],
      },
    ],
  },
};

const hubState = {
  unitId: 'cme_new',
  activeTab: 'questions', // 'questions' | 'mocks' | 'spec' | 'review'
  blueprintCollapsed: true,
  activeSlotId: null,
  weakFocusMode: false,
  lastOptions: {},
};

function getCourseBoardKey(unitId) {
  const id = String(unitId || '').toLowerCase();
  if (id.startsWith('aqa_')) return 'aqa';
  if (id.startsWith('ocr_')) return 'ocr';
  if (id.startsWith('cie_')) return 'cie';
  if (id.startsWith('igcse_edexcel_')) return 'igcse_edexcel';
  return 'edexcel';
}

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isColdMobilePupilMode() {
  return (
    typeof document !== 'undefined' &&
    document.body &&
    document.body.classList.contains('hh-mobile-pupil-mode') &&
    !isStaffModeActive()
  );
}

function syncBlueprintToggleButton(root = document) {
  const btn = root?.querySelector('#ehub-bp-header-toggle');
  if (!btn) return;
  const isOpen = !hubState.blueprintCollapsed;
  btn.style.display = hubState.activeTab === 'questions' ? '' : 'none';
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  btn.classList.toggle('is-open', isOpen);
  btn.textContent = isOpen ? 'Hide paper structure ▴' : 'Paper structure ▾';
}

function renderBlueprintStripHTML(unitId, specProgress) {
  if (hubState.blueprintCollapsed) return '';
  const bp = PAPER_BLUEPRINTS[unitId] || PAPER_BLUEPRINTS.cme_new;
  const flaggedCount =
    (specProgress?.redOrAmberLessonIndices?.size || 0) ||
    (specProgress?.unverifiedLessonIndices?.size || 0);
  const hasRedAmber = (specProgress?.redOrAmberLessonIndices?.size || 0) > 0;

  return `
    <section class="ehub-blueprint-card" aria-label="Exam Paper Structure Guide">
      <div class="ehub-bp-head">
        <div class="ehub-bp-title-row">
          <span class="ehub-bp-badge">${escapeHtml(bp.code)} &bull; ${escapeHtml(bp.duration)}</span>
          <h2 class="ehub-bp-title">${escapeHtml(bp.paperTitle)} &mdash; ${escapeHtml(formatExamCopyForViewer(bp.marks))}</h2>
        </div>
        <button type="button" class="ehub-bp-toggle" data-ehub-action="toggle-blueprint">
          Hide ▴
        </button>
      </div>

      <div class="ehub-bp-alerts">
        <div class="ehub-bp-alert sitting">
          <span><i class="fa-solid fa-clock" style="margin-right:5px;"></i>${escapeHtml(formatExamCopyForViewer(bp.sittingAlert))}</span>
          ${
            bp.pairedUnitId
              ? `<button type="button" class="ehub-flip-pill" data-ehub-action="select-course" data-unit-id="${escapeHtml(bp.pairedUnitId)}">${escapeHtml(bp.pairedLabel)}</button>`
              : ''
          }
        </div>
        ${
          bp.choiceAlert
            ? `<div class="ehub-bp-alert choice">
                <span><i class="fa-solid fa-triangle-exclamation" style="margin-right:5px;"></i><strong>Exam-Room Rule:</strong> ${escapeHtml(formatExamCopyForViewer(bp.choiceAlert))}</span>
              </div>`
            : ''
        }
      </div>

      <div class="ehub-slots-grid" role="group" aria-label="Click any exam question slot to practise">
        ${bp.slots
          .map((slot) => {
            const sel = hubState.activeSlotId === slot.id;
            return `
              <button
                type="button"
                class="ehub-slot-card ${sel ? 'is-selected' : ''}"
                data-ehub-action="select-paper-slot"
                data-slot-id="${escapeHtml(slot.id)}"
              >
                <div>
                  <div class="ehub-slot-top">
                    <span class="ehub-slot-qnum">${escapeHtml(slot.qNum)}</span>
                    <span class="ehub-slot-meta">${escapeHtml(formatExamCopyForViewer(slot.marksLabel))}</span>
                  </div>
                  <div class="ehub-slot-stem" style="margin-top:5px;">${escapeHtml(slot.stem)}</div>
                  <div class="ehub-slot-formula" style="margin-top:3px;">${escapeHtml(formatExamCopyForViewer(slot.formula))}</div>
                </div>
                <div class="ehub-slot-cta">${sel ? '✓ Filtering Questions Below (Tap to Clear)' : 'Practise This Question Type →'}</div>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="ehub-weak-bar">
        <span><strong>Tip:</strong> Tap any question box above to filter by paper question, or jump to <strong>Spec Checklist</strong> to check off topics.</span>
        ${
          flaggedCount > 0
            ? `<button type="button" class="ehub-weak-btn ${hubState.weakFocusMode ? 'is-active' : ''}" data-ehub-action="toggle-weak-focus">
                <i class="fa-solid fa-bullseye"></i>
                <span>${
                  hubState.weakFocusMode
                    ? 'Showing Priority Topics ✓ (Tap for All)'
                    : hasRedAmber
                      ? `Practise My Red / Shaky Spec Topics`
                      : `Practise Unproven Spec Topics`
                }</span>
              </button>`
            : ''
        }
      </div>
    </section>
  `;
}

async function mountActiveTabContent(options = {}) {
  const unitId = hubState.unitId;
  const tab = hubState.activeTab;

  const qWrap = document.getElementById('ehub-panel-questions');
  const sWrap = document.getElementById('ehub-panel-spec');
  const mWrap = document.getElementById('ehub-panel-mocks');
  const rWrap = document.getElementById('ehub-panel-review');
  if (!qWrap || !sWrap || !mWrap) return;

  qWrap.style.display = tab === 'questions' ? 'block' : 'none';
  sWrap.style.display = tab === 'spec' ? 'block' : 'none';
  mWrap.style.display = tab === 'mocks' ? 'block' : 'none';
  if (rWrap) rWrap.style.display = tab === 'review' ? 'block' : 'none';
  syncBlueprintToggleButton();

  if (tab === 'questions') {
    const specTree = await loadUnitSpecTree(unitId);
    const specProgress = computeSpecTreeProgress(specTree);

    const bpMount = document.getElementById('ehub-blueprint-mount');
    if (bpMount) {
      bpMount.innerHTML = renderBlueprintStripHTML(unitId, specProgress);
    }

    const aqaSkillsMount = document.getElementById('ehub-aqa-p2b-skills-mount');
    if (aqaSkillsMount) {
      if (unitId === 'aqa_elizabethan_england' || unitId === 'aqa_norman_england') {
        if (aqaSkillsMount.dataset.mountedUnit !== unitId) {
          aqaSkillsMount.dataset.mountedUnit = unitId;
          const { mountAqaPaper2BSkillsLab } = await import('./aqa_paper2b_skills_lab.js');
          mountAqaPaper2BSkillsLab(aqaSkillsMount, unitId);
        }
      } else {
        delete aqaSkillsMount.dataset.mountedUnit;
        aqaSkillsMount.innerHTML = '';
      }
    }

    const bp = PAPER_BLUEPRINTS[unitId] || PAPER_BLUEPRINTS.cme_new;
    const activeSlot = bp.slots.find((s) => s.id === hubState.activeSlotId) || null;

    let weakSet = null;
    let weakLabel = '';
    if (hubState.weakFocusMode) {
      if (specProgress.redOrAmberLessonIndices.size > 0) {
        weakSet = specProgress.redOrAmberLessonIndices;
        weakLabel = 'My Red / Shaky Spec Topics';
      } else if (specProgress.unverifiedLessonIndices.size > 0) {
        weakSet = specProgress.unverifiedLessonIndices;
        weakLabel = 'Unproven Spec Topics';
      }
    }

    await renderMobileExamTrainer(unitId, {
      ...options,
      mountId: 'ehub-trainer-mount',
      embeddedInHub: true,
      familyFilter: activeSlot ? activeSlot.families : null,
      familySlotLabel: activeSlot ? `${activeSlot.qNum}: ${activeSlot.stem} (${formatExamCopyForViewer(activeSlot.marksLabel)})` : '',
      weakLessonSet: weakSet,
      weakFilterLabel: weakLabel,
    });
  } else if (tab === 'spec') {
    stopExamTrainerAudioAndTimers();
    const urlParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
    const urlTab = urlParams?.get('tab') || '';
    const resolvedSpecMode =
      options.specMode ||
      (urlTab === 'mindmap' ? 'mindmap' : urlTab === 'checklist' ? 'tree' : null);
    await renderSpecExplorerMindMap(unitId, {
      mountId: 'ehub-spec-mount',
      initialMode: resolvedSpecMode,
    });
  } else if (tab === 'mocks') {
    stopExamTrainerAudioAndTimers();
    await ensureUnitLoaded(unitId);
    const { renderMockExamsIntoContainer } = await import('./views.js');
    await renderMockExamsIntoContainer(mWrap, unitId);
  } else if (tab === 'review') {
    stopExamTrainerAudioAndTimers();
    const urlParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
    const { renderMockReviewStudio } = await import('./mock_review_studio.js');
    await renderMockReviewStudio('ehub-review-mount', { urlParams });
  }
}

function syncHubHeaderForTab(root, unitId, meta) {
  if (!root) return;
  const isReview = hubState.activeTab === 'review';
  const eyebrowEl = root.querySelector('#ehub-header-eyebrow');
  const titleEl = root.querySelector('#ehub-header-title');
  const subEl = root.querySelector('#ehub-header-sub');

  if (eyebrowEl) {
    eyebrowEl.textContent = isReview
      ? 'EDEXCEL GCSE (9–1) · 1HI0 · ALL 4 PAPERS'
      : `${meta.paperLabel}${meta.optionCode ? ` · ${meta.optionCode}` : ''}`;
  }
  if (titleEl) {
    titleEl.textContent = isReview ? 'GCSE Mock Review & Revision Builder' : meta.fullTitle;
  }
  if (subEl) {
    subEl.textContent = isReview
      ? 'Log marks across all 4 GCSE papers, spot topic gaps & export your personalised revision plan (.docx)'
      : '';
    subEl.style.display = isReview ? '' : 'none';
  }
  syncBlueprintToggleButton(root);
}

function renderHubShellDOM(mainEl) {
  const unitId = hubState.unitId;
  const meta = getGcseCourseMeta(unitId);
  const isEdexcel = getCourseBoardKey(unitId) === 'edexcel';
  if (!isEdexcel && hubState.activeTab === 'review') {
    hubState.activeTab = 'questions';
  }

  mainEl.innerHTML = `
    <div class="ehub-shell" id="ehub-root">
      <header class="ehub-header-card">
        <div class="ehub-top-bar">
          <div>
            <div class="ehub-eyebrow" id="ehub-header-eyebrow">${escapeHtml(meta.paperLabel)}${meta.optionCode ? ` &bull; ${escapeHtml(meta.optionCode)}` : ''}</div>
            <h1 class="ehub-title" id="ehub-header-title">${escapeHtml(meta.fullTitle)}</h1>
            <p class="ehub-sub" id="ehub-header-sub" style="display:none;"></p>
          </div>
          <div class="ehub-header-actions">
            <button
              type="button"
              class="ehub-bp-header-btn"
              id="ehub-bp-header-toggle"
              data-ehub-action="toggle-blueprint"
              aria-expanded="${hubState.blueprintCollapsed ? 'false' : 'true'}"
            >
              ${hubState.blueprintCollapsed ? 'Paper structure ▾' : 'Hide paper structure ▴'}
            </button>
          </div>
        </div>

        <div class="ehub-tabs-row" role="tablist" aria-label="GCSE Exam & Specification Hub Modes">
          <button
            type="button"
            class="ehub-tab-btn ${hubState.activeTab === 'questions' ? 'is-active' : ''}"
            data-ehub-action="switch-tab"
            data-tab="questions"
          >
            <i class="fa-solid fa-pen-to-square"></i>
            <span>Practice Questions</span>
          </button>
          <button
            type="button"
            class="ehub-tab-btn ehub-tab-mocks-only ${hubState.activeTab === 'mocks' ? 'is-active' : ''}"
            data-ehub-action="switch-tab"
            data-tab="mocks"
          >
            <i class="fa-solid fa-file-pdf"></i>
            <span>Full Mock Papers</span>
          </button>
          <button
            type="button"
            class="ehub-tab-btn ${hubState.activeTab === 'spec' ? 'is-active' : ''}"
            data-ehub-action="switch-tab"
            data-tab="spec"
          >
            <i class="fa-solid fa-clipboard-check"></i>
            <span>Spec Checklist</span>
          </button>
          ${
            isEdexcel
              ? `<button
                  type="button"
                  class="ehub-tab-btn ${hubState.activeTab === 'review' ? 'is-active' : ''}"
                  data-ehub-action="switch-tab"
                  data-tab="review"
                >
                  <i class="fa-solid fa-chart-column"></i>
                  <span>Mock Review</span>
                </button>`
              : ''
          }
        </div>
      </header>

      <div id="ehub-panel-questions">
        <div id="ehub-blueprint-mount"></div>
        <div id="ehub-aqa-p2b-skills-mount"></div>
        <div id="ehub-trainer-mount"></div>
      </div>

      <div id="ehub-panel-spec" style="display:none;">
        <div id="ehub-spec-mount"></div>
      </div>

      <div id="ehub-panel-mocks" style="display:none;"></div>

      <div id="ehub-panel-review" style="display:none;">
        <div id="ehub-review-mount"></div>
      </div>
    </div>
  `;

  const root = mainEl.querySelector('#ehub-root');
  syncHubHeaderForTab(root, unitId, meta);
  root?.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-ehub-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-ehub-action');

    if (action === 'select-course') {
      const nextUnit = btn.getAttribute('data-unit-id');
      if (nextUnit && nextUnit !== hubState.unitId) {
        hubState.activeSlotId = null;
        hubState.weakFocusMode = false;
        if (typeof window !== 'undefined' && typeof window.switchView === 'function') {
          await window.switchView('mock-exams', nextUnit, false, {
            initialTab: hubState.activeTab,
          });
        } else {
          await renderGcseExamSpecHub(nextUnit, { initialTab: hubState.activeTab });
        }
      }
      return;
    }

    if (action === 'switch-tab') {
      const nextTab = btn.getAttribute('data-tab') || 'questions';
      if (nextTab !== hubState.activeTab) {
        hubState.activeTab = nextTab;
        root.querySelectorAll('.ehub-tab-btn').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-tab') === nextTab);
        });
        syncHubHeaderForTab(root, hubState.unitId, getGcseCourseMeta(hubState.unitId));
        await mountActiveTabContent({});
      }
      return;
    }

    if (action === 'toggle-blueprint') {
      hubState.blueprintCollapsed = !hubState.blueprintCollapsed;
      const specTree = await loadUnitSpecTree(hubState.unitId);
      const bpMount = document.getElementById('ehub-blueprint-mount');
      if (bpMount) {
        bpMount.innerHTML = renderBlueprintStripHTML(
          hubState.unitId,
          computeSpecTreeProgress(specTree),
        );
      }
      syncBlueprintToggleButton(root);
      return;
    }

    if (action === 'select-paper-slot') {
      const slotId = btn.getAttribute('data-slot-id');
      hubState.activeSlotId = hubState.activeSlotId === slotId ? null : slotId;
      await mountActiveTabContent({});
      return;
    }

    if (action === 'toggle-weak-focus') {
      hubState.weakFocusMode = !hubState.weakFocusMode;
      await mountActiveTabContent({});
    }
  });
}

/**
 * Main entrypoint for the Unified Year 11 GCSE Exam & Spec Hub.
 */
export async function renderGcseExamSpecHub(rawUnitId, options = {}) {
  closeSpecOverlays();
  stopExamTrainerAudioAndTimers();

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
  const urlTab = (urlParams?.get('tab') || '').toLowerCase();
  const urlView = (urlParams?.get('view') || '').toLowerCase();
  const urlSlot = urlParams?.get('slot') || '';
  const hasUrlEq = Boolean(urlParams?.get('eq') || options.questionNum || typeof options.lessonIndex === 'number');

  const wantsReviewTab =
    options.initialTab === 'review' ||
    urlTab === 'review' ||
    urlTab === 'mock-review' ||
    urlView === 'mock-review' ||
    urlView === 'mock_review' ||
    urlView === 'mock-feedback';

  let unitId = resolveGcseExamUnitId(rawUnitId || state.selectedUnitId || window.currentUnitId);
  if (wantsReviewTab && getCourseBoardKey(unitId) !== 'edexcel') {
    unitId = getPinnedGcseCourseIds().find((id) => getCourseBoardKey(id) === 'edexcel') || 'cme_new';
  }
  const switchedUnit = hubState.unitId !== unitId;
  hubState.unitId = unitId;
  state.selectedUnitId = unitId;
  if (typeof window !== 'undefined') {
    window.currentUnitId = unitId;
  }

  if (switchedUnit) {
    hubState.activeSlotId = null;
    hubState.weakFocusMode = false;
  }

  // Resolve initial tab:
  // 1. Explicit option or URL param (?tab=spec | ?tab=mocks | ?tab=review | ?view=mock-review)
  // 2. Always default to Tab 1 ('questions' — Paper Blueprint & Quick Questions) so both Year 11s
  //    and teachers projecting in class land on instant questions first, with Tab 3 ('mocks') 1 click away!
  if (options.initialTab && ['questions', 'spec', 'mocks', 'review'].includes(options.initialTab)) {
    hubState.activeTab = options.initialTab;
  } else if (
    urlTab === 'review' ||
    urlTab === 'mock-review' ||
    urlView === 'mock-review' ||
    urlView === 'mock_review' ||
    urlView === 'mock-feedback'
  ) {
    hubState.activeTab = 'review';
  } else if (urlTab === 'spec' || urlTab === 'mindmap' || urlTab === 'checklist') {
    hubState.activeTab = 'spec';
  } else if (
    ['mocks', 'official', 'past-papers', 'archive', 'pastpapers', 'radar', 'trend', 'matrix'].includes(
      urlTab,
    ) &&
    !isColdMobilePupilMode()
  ) {
    hubState.activeTab = 'mocks';
  } else {
    hubState.activeTab = 'questions';
  }

  if (options.slotId) {
    hubState.activeSlotId = options.slotId;
    hubState.blueprintCollapsed = false;
  } else if (urlSlot && hubState.activeTab === 'questions') {
    hubState.activeSlotId = urlSlot;
    hubState.blueprintCollapsed = false;
  }

  if (isColdMobilePupilMode() && hubState.activeTab === 'mocks') {
    hubState.activeTab = 'questions';
  }

  const mainEl = typeof document !== 'undefined' ? document.getElementById('main-content') : null;
  if (!mainEl) return;
  mainEl.style.paddingTop = '0';

  renderHubShellDOM(mainEl);
  await mountActiveTabContent(options);

  if (urlParams?.get('revise') === '1' || options.autoLaunchGuided) {
    await launchGuidedRevisionSession(unitId, {
      onComplete: () => mountActiveTabContent({}),
    });
  }

  if (typeof window !== 'undefined' && !window.__ehubSlotClearBound) {
    window.__ehubSlotClearBound = true;
    window.addEventListener('hh:exam-slot-filter-cleared', async () => {
      hubState.activeSlotId = null;
      hubState.weakFocusMode = false;
      const bpMount = document.getElementById('ehub-blueprint-mount');
      if (bpMount) {
        const specTree = await loadUnitSpecTree(hubState.unitId);
        bpMount.innerHTML = renderBlueprintStripHTML(
          hubState.unitId,
          computeSpecTreeProgress(specTree),
        );
      }
    });
  }
}

if (typeof window !== 'undefined') {
  window.renderGcseExamSpecHub = renderGcseExamSpecHub;
}
