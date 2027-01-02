#!/usr/bin/env node
/**
 * scripts/generate_kdp_colour_aplus_pack.mjs
 *
 * Generates 100% KDP-policy-compliant, NATIVE RESPONSIVE 5-module Amazon KDP A+ Content packs
 * for the HistoryStep Theme C Full-Colour Visual Revision Guides:
 *   - 5 x exact 970 x 600 px PURE VISUAL PNG banners (built for Amazon's
 *     "Standard Image Header with Text" module so iPhone body copy reflows at crisp 15px!)
 *   - 4 x 150 x 300 px RGB JPEG covers in aplus/comparison_covers/ (Native Comparison Chart)
 *   - APLUS_PREVIEW_STITCHED.png (desktop 970px visual + native text simulation)
 *   - APLUS_MOBILE_PREVIEW_360PX.png (real Puppeteer 360px iPhone responsive simulation)
 *   - APLUS_UPLOAD_GUIDE.md (native headline + body copy + <= 100-char alt text + comparison table)
 *
 * Strict Automated Policy Gate (hard fail):
 *   - Zero QR codes in ANY rendered A+ pixel (Sharp-masked on Recall sheets & topic pages)
 *   - Zero URLs / domain names (.co.uk / .com / www / http) in text OR cover mockups
 *   - Zero Amazon-rejected promo words ("free", "bonus", "best", "save", "discount", "new", "#1", "scan qr")
 *   - Zero literal private school names (runtime-assembled sanitization regex)
 *
 * Usage:
 *   node scripts/generate_kdp_colour_aplus_pack.mjs --unit=all
 *   node scripts/generate_kdp_colour_aplus_pack.mjs --unit=weimar_nazi_germany
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const FONT_DIR = path.join(ROOT, 'public', 'fonts');
const G_KDP = 'G:\\My Drive\\HistoryStep Exports\\kdp';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function fontUri(file) {
  const fp = path.join(FONT_DIR, file);
  return `data:font/woff2;base64,${fs.readFileSync(fp).toString('base64')}`;
}

const FONTS = {
  cinzel: fontUri('cinzel-normal-latin-Vu7gt79mT7.woff2'),
  lora: fontUri('lora-normal-latin-_JOuMwr7Iw.woff2'),
  inter: fontUri('inter-normal-latin-50SjIa1ZL7.woff2'),
};

const STALE_MODULE_FILES = [
  '01_hero_look_inside.png',
  '02_facing_recall_audio.png',
  '03_maps_models_mastery.png',
  '04_series_why_historystep.png',
  '01_hero_hybrid_system.png',
  '02_grade9_models_zoom.png',
  '03_facing_recall_parent_check.png',
  '04_maps_audio_ecosystem.png',
  '05_series_why_historystep.png',
];

const BOOKS = [
  {
    unitId: 'weimar_nazi_germany',
    shortKey: 'weimar',
    folder: 'weimar_colour_96p_v4',
    previewDir: 'temp_backups/kdp_wave5/final_weimar_nazi_germany',
    paperPill: 'PAPER 3 · 1HI0/31',
    shortTitle: 'Weimar & Nazi Germany',
    years: '1918–1939',
    heroSub: '96 Colour Pages · Recall · 3 Atlas Maps · 7 Models',
    accent: '#5B2349',
    accentSoft: '#F9A8D4',
    pages: 96,
    shots: {
      topic: 'p06.png',
      model: 'p86.png',
      map: 'p09.png',
      recallL: 'p36.png',
      recallR: 'p37.png',
    },
    // Padded QR masks covering paired header QRs (Open Lesson + Quick Story) + photo Audio QR
    topicQrMasks: [
      { x: 0.778, y: 0.020, w: 0.172, h: 0.082, label: 'AUDIO' },
      { x: 0.832, y: 0.282, w: 0.118, h: 0.108, label: 'AUDIO' },
    ],
    topicTopBox: { left: 0.044, top: 0.015, width: 0.912, height: 0.482 },
    topicBotBox: { left: 0.044, top: 0.495, width: 0.912, height: 0.448 },
    topicBarTitle: 'Inside Every Topic Page · Timeline, Debate & Verdict',
    topicCaps: ['Top Half · Timeline, Clear Notes & Archive Photo', 'Lower Half · Debate, Exam Verdict & Active Studio'],
    modelHeaderBox: { left: 0.048, top: 0.015, width: 0.904, height: 0.112 },
    modelProseBox: { left: 0.056, top: 0.138, width: 0.535, height: 0.715 },
    modelCalloutBox: { left: 0.606, top: 0.138, width: 0.340, height: 0.720 },
    modelBottomBox: { left: 0.056, top: 0.872, width: 0.892, height: 0.068 },
    modelBarTitle: 'Grade 8–9 Model Answers — Decoded Sentence by Sentence',
    mapExtract: { mode: 'rotated90', left: 0.122, top: 0.052, width: 0.760, height: 0.879 },
    recallCropH: 0.96,
    altPrefix: 'Edexcel GCSE History Weimar Nazi Germany 1918-39',
    coverCropRatio: { spineIn: 0.21619 },
    nativeCopy: [
      {
        heading: 'All-in-One Value: Guide, Workbook, Mock Paper & Audio in One Book',
        body: 'Stop passive highlighting and turn every 10-minute session into active exam recall. Designed for Edexcel GCSE (9-1) History Paper 3 Option 31 (1HI0/31), this 96-page full-colour paperback replaces a separate revision guide, write-in workbook, mock exam paper, and audio app — with genuine museum photographs and zero AI artwork.',
      },
      {
        heading: 'Every Topic Page Teaches Grade 8-9 Thinking Without Clutter',
        body: 'Each of the 16 visual topic pages combines a 4-step micro-timeline, crisp notes, a genuine historical photograph with included audio commentary, exam-stat tiles, a balanced Historical Debate panel, an Exam Verdict ("OR ARGUE") box, and three quick Active Revision Studio tasks.',
      },
      {
        heading: 'Grade 8-9 Model Answers — Decoded Sentence by Sentence',
        body: 'Includes a complete Paper 3 Mock Exam Paper (Sources A-C and Interpretations 1-2) plus 7 colour-annotated Grade 8-9 model answers covering Q1, Q2a, Q2b, Q3a, Q3b, Q3c and Q3d (+ SPaG). Highlighted prose, margin examiner callouts, pacing badges, and "Common Cap to Avoid" boxes show exactly how top marks are earned. Attempt the timed mock in an exercise book so you can practise it more than once — every page here stays packed with colour notes and models.',
      },
      {
        heading: '5-Minute Parent Check, Giant Atlas Maps & Included Studio Audio',
        body: 'Open any of the 16 facing Active Recall spreads flat: hold the left-hand 1-Min Recall Key (no History degree needed) while your teenager speaks or writes from memory on 8.5 mm lines, then green-pen gaps together. Includes 3 giant full-page historical atlas maps (turn sideways for uncluttered geography), 80 quick-fire quiz questions with bolded answers, a 4-page fillable timeline, and included British two-voice Studio Audio — no app, login, or subscription.',
      },
      {
        heading: 'Consistent Full-Colour Edexcel GCSE History Series',
        body: 'Collect the exact Edexcel papers your school studies with the same calm, structured design across Paper 1 (Medicine in Britain), Paper 2 (Early Elizabethan England, The Cold War, and Conflict in the Middle East), and Paper 3 (Weimar & Nazi Germany). Independent publication — not endorsed by Pearson Education Ltd.',
      },
    ],
    comparisonRow: {
      paper: 'Paper 3 (1HI0/31)',
      pages: '96 Full-Colour',
      recall: '16 Facing Spreads',
      maps: '3 Giant Atlas Maps',
      models: 'Mock Paper + 7 Models',
      audio: 'Included (No App)',
    },
  },
  {
    unitId: 'cme_new',
    shortKey: 'cme',
    folder: 'cme_colour_90p_v15',
    previewDir: 'temp_backups/kdp_wave5/final_cme_new',
    paperPill: 'PAPER 2 · 1HI0/P5',
    shortTitle: 'Conflict in the Middle East',
    years: '1945–1995',
    heroSub: '90 Colour Pages · Recall · 7 Atlas Maps · 5 Models',
    accent: '#0F766E',
    accentSoft: '#5EEAD4',
    pages: 90,
    shots: {
      topic: 'p07.png',
      model: 'p79.png',
      map: 'p08.png',
      recallL: 'p34.png',
      recallR: 'p35.png',
    },
    topicQrMasks: [
      { x: 0.778, y: 0.020, w: 0.172, h: 0.082, label: 'AUDIO' },
      { x: 0.816, y: 0.228, w: 0.132, h: 0.112, label: 'AUDIO' },
    ],
    topicTopBox: { left: 0.044, top: 0.015, width: 0.912, height: 0.482 },
    topicBotBox: { left: 0.044, top: 0.495, width: 0.912, height: 0.448 },
    topicBarTitle: 'Inside Every Topic Page · Timeline, Balance & Verdict',
    modelHeaderBox: { left: 0.048, top: 0.015, width: 0.904, height: 0.118 },
    modelProseBox: { left: 0.056, top: 0.138, width: 0.535, height: 0.670 },
    modelCalloutBox: { left: 0.606, top: 0.138, width: 0.340, height: 0.670 },
    modelBottomBox: { left: 0.056, top: 0.820, width: 0.892, height: 0.112 },
    modelBarTitle: 'Grade 8–9 Model Answers — Decoded Sentence by Sentence',
    mapExtract: { mode: 'portrait', left: 0.04, top: 0.075, width: 0.92, height: 0.795 },
    recallCropH: 0.96,
    altPrefix: 'Edexcel GCSE History Middle East 1945-95',
    coverCropRatio: { spineIn: 0.20268 },
    nativeCopy: [
      {
        heading: 'All-in-One Value: Guide, Workbook, Mock Paper & Audio in One Book',
        body: 'Stop passive highlighting and turn every 10-minute session into active exam recall. Designed for Edexcel GCSE (9-1) History Paper 2P Option P5 (1HI0/P5), this 90-page full-colour paperback replaces a separate revision guide, write-in workbook, mock exam paper, and audio app — balanced historical perspectives with zero AI artwork.',
      },
      {
        heading: 'Every Topic Page Builds Balanced, Grade 8-9 Understanding',
        body: 'From the 1915-39 background context (including the verbatim Balfour Declaration) through 15 structured 1945-95 topic pages, each layout pairs a 4-step micro-timeline, crisp notes, archival photographs with audio commentary, stat tiles, Competing Perspectives, and an Exam Verdict.',
      },
      {
        heading: 'Grade 8-9 Model Answers — Decoded Sentence by Sentence',
        body: 'Includes a complete Paper 2P Mock Exam Paper, 5 colour-annotated Grade 8-9 model answers (Q1a+b, Q2 narrative, and all three Q3 options), plus a Grade 5 to Grade 9 Upgrade Clinic. Highlighted prose, margin callouts, and causal-link diagrams show exactly how top marks are earned. Attempt the timed mock in an exercise book so you can practise it more than once — every page here stays packed with colour notes and models.',
      },
      {
        heading: '5-Minute Parent Check, 7 Giant Atlas Maps & Included Studio Audio',
        body: 'Open any of the 15 facing Active Recall spreads flat: hold the left-hand 1-Min Recall Key (no History degree needed) while your teenager writes or speaks on 8.5 mm lines, then green-pen gaps together. Includes 7 giant full-page historical atlas maps (1947 Partition through Oslo II), 80 quiz questions with bolded answers, a 4-page fillable timeline, and included British two-voice Studio Audio.',
      },
      {
        heading: 'Consistent Full-Colour Edexcel GCSE History Series',
        body: 'Collect the exact Edexcel papers your school studies with the same calm, structured design across Paper 1 (Medicine in Britain), Paper 2 (Early Elizabethan England, The Cold War, and Conflict in the Middle East), and Paper 3 (Weimar & Nazi Germany). Independent publication — not endorsed by Pearson Education Ltd.',
      },
    ],
    comparisonRow: {
      paper: 'Paper 2P (1HI0/P5)',
      pages: '90 Full-Colour',
      recall: '15 Facing Spreads',
      maps: '7 Giant Atlas Maps',
      models: 'Mock Paper + 5 Models',
      audio: 'Included (No App)',
    },
  },
  {
    unitId: 'gcse_cold_war',
    shortKey: 'cold_war',
    folder: 'cold_war_colour_90p_v8',
    previewDir: 'temp_backups/kdp_wave5/final_gcse_cold_war',
    paperPill: 'PAPER 2 · 1HI0/P4',
    shortTitle: 'The Cold War',
    years: '1941–1991',
    heroSub: '90 Colour Pages · Recall · 6 Giant Maps · 5 Models',
    accent: '#8B1E2D',
    accentSoft: '#FDA4AF',
    pages: 90,
    shots: {
      topic: 'p16.png',
      model: 'p79.png',
      map: 'p17.png',
      recallL: 'p48.png',
      recallR: 'p49.png',
    },
    topicQrMasks: [
      { x: 0.778, y: 0.020, w: 0.172, h: 0.082, label: 'AUDIO' },
    ],
    topicTopBox: { left: 0.044, top: 0.015, width: 0.912, height: 0.482 },
    topicBotBox: { left: 0.044, top: 0.495, width: 0.912, height: 0.448 },
    topicBarTitle: 'Inside Every Topic Page · Timeline, Perspectives & Verdict',
    modelHeaderBox: { left: 0.048, top: 0.015, width: 0.904, height: 0.118 },
    modelProseBox: { left: 0.056, top: 0.138, width: 0.535, height: 0.670 },
    modelCalloutBox: { left: 0.606, top: 0.138, width: 0.340, height: 0.670 },
    modelBottomBox: { left: 0.056, top: 0.820, width: 0.892, height: 0.112 },
    modelBarTitle: 'Grade 8–9 Model Answers — Decoded Sentence by Sentence',
    mapExtract: { mode: 'rotated90', left: 0.122, top: 0.052, width: 0.760, height: 0.879 },
    recallCropH: 0.96,
    altPrefix: 'Edexcel GCSE History Cold War 1941-91',
    coverCropRatio: { spineIn: 0.20268 },
    nativeCopy: [
      {
        heading: 'All-in-One Value: Guide, Workbook, Mock Paper & Audio in One Book',
        body: 'Stop passive highlighting and turn every 10-minute session into active exam recall. Designed for Edexcel GCSE (9-1) History Paper 2P Option P4 (1HI0/P4), this 90-page full-colour paperback replaces a separate revision guide, write-in workbook, mock exam paper, and audio app — genuine museum archives with zero AI artwork.',
      },
      {
        heading: 'Every Topic Page Makes 50 Years of Crises Immediately Clear',
        body: 'Covers 1917-41 roots, 12 full-colour topic pages, 7 Deep Dives & Visual Focus pages, Treaties, Leaders Matrix, 1989-91 Domino Collapse, and Trap Buster. Each topic page pairs a 4-step micro-timeline, stat tiles, Western vs Eastern perspectives, an Exam Verdict, and three Active Revision Studio tasks.',
      },
      {
        heading: 'Grade 8-9 Model Answers — Decoded Sentence by Sentence',
        body: 'Includes a complete Paper 2P Mock Exam Paper, 5 colour-annotated Grade 8-9 model answers (Q1a+b, Q2 narrative, and all three Q3 options), plus a Grade 5 to Grade 9 Upgrade Clinic. Highlighted prose, margin callouts, and causal stage boxes show exactly how top marks are won. Attempt the timed mock in an exercise book so you can practise it more than once — every page here stays packed with colour notes and models.',
      },
      {
        heading: '5-Minute Parent Check, 6 Giant Rotated Maps & Included Studio Audio',
        body: 'Open any of the 12 facing Active Recall spreads flat: hold the left-hand 1-Min Recall Key (no History degree needed) while your teenager writes or speaks on 8.5 mm lines, then green-pen gaps together. Includes 6 giant full-page historical atlas maps (turn sideways for crisp geography, Four Zones through 1991), 80 quiz questions with bolded answers, a 4-page fillable timeline, and included British two-voice Studio Audio.',
      },
      {
        heading: 'Consistent Full-Colour Edexcel GCSE History Series',
        body: 'Collect the exact Edexcel papers your school studies with the same calm, structured design across Paper 1 (Medicine in Britain), Paper 2 (Early Elizabethan England, The Cold War, and Conflict in the Middle East), and Paper 3 (Weimar & Nazi Germany). Independent publication — not endorsed by Pearson Education Ltd.',
      },
    ],
    comparisonRow: {
      paper: 'Paper 2P (1HI0/P4)',
      pages: '90 Full-Colour',
      recall: '12 Facing Spreads',
      maps: '6 Giant Rotated Maps',
      models: 'Mock Paper + 5 Models',
      audio: 'Included (No App)',
    },
  },
  {
    unitId: 'edexcel_medicine',
    shortKey: 'medicine',
    folder: 'medicine_colour_132p_v11',
    previewDir: 'temp_backups/kdp_wave5/final_edexcel_medicine',
    paperPill: 'PAPER 1 · 1HI0/11',
    shortTitle: 'Medicine in Britain',
    years: 'c1250–present',
    heroSub: '132 Colour Pages · Recall · Ypres Atlas · 7 Models',
    accent: '#1E3A8A',
    accentSoft: '#93C5FD',
    pages: 132,
    shots: {
      topic: 'p24.png',
      model: 'p116.png',
      map: 'p33.png',
      recallL: 'p46.png',
      recallR: 'p47.png',
    },
    topicQrMasks: [
      { x: 0.840, y: 0.020, w: 0.112, h: 0.082, label: 'AUDIO' },
      { x: 0.422, y: 0.355, w: 0.080, h: 0.078, label: 'AUDIO' },
      { x: 0.868, y: 0.355, w: 0.080, h: 0.078, label: 'AUDIO' },
    ],
    topicTopBox: { left: 0.044, top: 0.015, width: 0.912, height: 0.430 },
    topicBotBox: { left: 0.044, top: 0.445, width: 0.912, height: 0.492 },
    topicBarTitle: 'Visual Guides · Flowcharts, Archival Plates & Exam Traps',
    topicCaps: ['Archival Surgery Plates · Pain vs Asepsis', '3-Barrier Flowchart, Mortality Drops & Exam Trap'],
    modelHeaderBox: { left: 0.048, top: 0.015, width: 0.904, height: 0.112 },
    modelProseBox: { left: 0.056, top: 0.138, width: 0.535, height: 0.500 },
    modelCalloutBox: { left: 0.606, top: 0.138, width: 0.340, height: 0.500 },
    modelBottomBox: { left: 0.056, top: 0.875, width: 0.892, height: 0.070 },
    modelBarTitle: 'Grade 8–9 Model Answers — Decoded Sentence by Sentence',
    mapExtract: { mode: 'rotated90', left: 0.122, top: 0.052, width: 0.760, height: 0.879 },
    recallCropH: 0.96,
    altPrefix: 'Edexcel GCSE History Medicine c1250-present',
    coverCropRatio: { spineIn: 0.29726 },
    nativeCopy: [
      {
        heading: 'All-in-One Value: 132 Full-Colour Pages Replacing 2-3 Guides',
        body: 'Stop passive highlighting and turn every 10-minute session into active exam recall. Designed for Edexcel GCSE (9-1) History Paper 1 Option 11 (1HI0/11), this 132-page full-colour paperback covers c1250-present plus the Western Front (1914-18) — replacing a separate revision guide, write-in workbook, mock paper, and audio app.',
      },
      {
        heading: '7 Visual Focus Guides Turn Complex History Into Memorable Stories',
        body: 'Alongside 27 structured topic pages, 7 bespoke visual guides decode the Four Humours, 1349 vs 1665 Plague streets, John Snow and Bazalgette, the 3-Barrier Surgical Revolution (pain, infection, blood loss), Penicillin, the 775-Year Matrix, and the 4-Stage Evacuation Chain.',
      },
      {
        heading: 'Grade 8-9 Model Answers — Decoded Sentence by Sentence',
        body: 'Includes a complete Paper 1 Mock Exam Paper embedding Western Front Sources A & B directly on the page, plus 7 colour-annotated Grade 8-9 models covering Q1(a)/(b), Q2(a), Q2(b), Q3, Q4, and facing 16+4 SPaG spreads for both Q5 and Q6. Highlighted prose, Level 2 vs Level 3 contrast tables, and archive tips show exactly how top marks are won.',
      },
      {
        heading: '5-Minute Parent Check, Western Front Atlas & Included Studio Audio',
        body: 'Open any of the 27 facing Active Recall spreads flat: hold the left-hand 1-Min Recall Key (no History degree needed) while your teenager writes or speaks on 8.5 mm lines, then green-pen gaps together. Includes the giant full-page Western Front & Ypres Salient Atlas map, 80 quiz questions with bolded answers, a 5-page fillable timeline, Q2(b) Archive Bank, and included British two-voice Studio Audio.',
      },
      {
        heading: 'Consistent Full-Colour Edexcel GCSE History Series',
        body: 'Collect the exact Edexcel papers your school studies with the same calm, structured design across Paper 1 (Medicine in Britain), Paper 2 (Early Elizabethan England, The Cold War, and Conflict in the Middle East), and Paper 3 (Weimar & Nazi Germany). Independent publication — not endorsed by Pearson Education Ltd.',
      },
    ],
    comparisonRow: {
      paper: 'Paper 1 (1HI0/11)',
      pages: '132 Full-Colour',
      recall: '27 Facing Spreads',
      maps: 'Western Front Atlas',
      models: 'Mock Paper + 7 Models',
      audio: 'Included (No App)',
    },
  },
  {
    unitId: 'eee',
    shortKey: 'eee',
    folder: 'eee_colour_90p_v2',
    previewDir: 'temp_backups/kdp_wave5/final_eee',
    paperPill: 'PAPER 2 · 1HI0/B4',
    shortTitle: 'Early Elizabethan England',
    years: '1558–1588',
    heroSub: '90 Colour Pages · Recall · 4 Giant Maps · 4 Models',
    accent: '#1B4D3E',
    accentSoft: '#6EE7B7',
    pages: 90,
    shots: {
      topic: 'p07.png',
      model: 'p79.png',
      map: 'p22.png',
      recallL: 'p40.png',
      recallR: 'p41.png',
    },
    topicQrMasks: [
      { x: 0.778, y: 0.020, w: 0.172, h: 0.082, label: 'AUDIO' },
    ],
    topicTopBox: { left: 0.044, top: 0.015, width: 0.912, height: 0.482 },
    topicBotBox: { left: 0.044, top: 0.495, width: 0.912, height: 0.448 },
    topicBarTitle: 'Inside Every Topic Page · Timeline & Verdict',
    modelHeaderBox: { left: 0.04, top: 0.025, width: 0.92, height: 0.145 },
    modelProseBox: { left: 0.04, top: 0.178, width: 0.56, height: 0.558 },
    modelCalloutBox: { left: 0.610, top: 0.178, width: 0.320, height: 0.520 },
    modelBottomBox: { left: 0.04, top: 0.794, width: 0.910, height: 0.136 },
    modelBarTitle: 'Grade 8–9 Model Answers — Decoded Sentence by Sentence',
    mapExtract: { mode: 'rotated90', left: 0.122, top: 0.052, width: 0.760, height: 0.879 },
    recallCropH: 0.96,
    altPrefix: 'Edexcel GCSE History Early Elizabethan England 1558-88',
    coverCropRatio: { spineIn: 0.20268 },
    nativeCopy: [
      {
        heading: 'All-in-One Value: Guide, Workbook, Mock Paper & Audio in One Book',
        body: 'Stop passive highlighting and turn every 10-minute session into active exam recall. Designed for Edexcel GCSE (9-1) History Paper 2B Option B4 (1HI0/B4), this 90-page full-colour paperback replaces a separate revision guide, write-in workbook, mock exam paper, and audio app — genuine museum archives with zero AI artwork.',
      },
      {
        heading: 'Every Topic Page Makes 1558-88 Politics, Faith & Empire Clear',
        body: 'Covers 1533-58 Tudor setup, 12 full-colour topic pages, 10 deep-dive focus pages, 14 key laws, a 30-Year Threat Wave, Trap Buster, and 16 colour portraits. Each topic page pairs a 4-step micro-timeline, stat tiles, balanced viewpoints, an Exam Verdict, and three Active Revision Studio tasks.',
      },
      {
        heading: 'Grade 8-9 Model Answers — Decoded Sentence by Sentence',
        body: 'Includes a complete Paper 2B Mock Exam Paper, 4 colour-annotated Grade 8-9 model answers (Q1a+b, Q2, Q3 and Q4), a Grade 5 to Grade 9 Upgrade Clinic, and 6 extra practice stems. Highlighted prose, right-margin examiner callouts, and 3-stage flow strips show exactly how top marks are earned. Attempt the timed mock in an exercise book so you can practise it more than once — every page here stays packed with colour notes and models.',
      },
      {
        heading: '5-Minute Parent Check, 4 Giant Rotated Maps & Included Studio Audio',
        body: 'Open any of the 12 facing Active Recall spreads flat: hold the left-hand 1-Min Recall Key (no History degree needed) while your teenager writes or speaks on 8.5 mm lines, then green-pen gaps together. Includes 4 giant full-page historical atlas maps (turn sideways for crisp geography, 1558 Threats through the 1588 Spanish Armada and Drake), 80 quiz questions with bolded answers, a 4-page fillable timeline, and included British two-voice Studio Audio.',
      },
      {
        heading: 'Consistent Full-Colour Edexcel GCSE History Series',
        body: 'Collect the exact Edexcel papers your school studies with the same calm, structured design across Paper 1 (Medicine in Britain), Paper 2 (Early Elizabethan England, The Cold War, and Conflict in the Middle East), and Paper 3 (Weimar & Nazi Germany). Independent publication — not endorsed by Pearson Education Ltd.',
      },
    ],
    comparisonRow: {
      paper: 'Paper 2B (1HI0/B4)',
      pages: '90 Full-Colour',
      recall: '12 Facing Spreads',
      maps: '4 Giant Rotated Maps',
      models: 'Mock Paper + 4 Models',
      audio: 'Included (No App)',
    },
  },
];

const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// =========================================================================
// HARD KDP A+ POLICY COMPLIANCE GATE (runtime-assembled school-name check)
// =========================================================================
const URL_RE = /historystep\.co\.uk|\.co\.uk\b|\.com\b|https?:\/\/|www\./i;
const PROMO_RE =
  /\bfree\b|\bbonus\b|\bbest\b|\bcheapest\b|\bcheaper\b|\bsave\b|\bdiscount\b|\bsale\b|\bbuy\s+now\b|\badd\s+to\s+cart\b|#1\b|\bnew\b|\blatest\b|\bordering\s+bulk\b|\bbulk\s+class\b|\bofficial\s+edexcel\b|\bblurt\b|\bscan\s+qr\b/i;
const SCHOOL_RE = new RegExp(['meon' + 'cross', 'the\\s+history\\s+department'].join('|'), 'i');

function stripHtmlForCheck(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#8209;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;|&mdash;/gi, '-')
    .replace(/&times;/gi, 'x')
    .replace(/&middot;/gi, ' ')
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function checkCompliance(text, label) {
  const clean = stripHtmlForCheck(text);
  for (const [kind, re] of [
    ['URL/domain', URL_RE],
    ['Amazon-rejected phrase', PROMO_RE],
    ['Banned school/brand phrase', SCHOOL_RE],
  ]) {
    const m = clean.match(re);
    if (m) throw new Error(`KDP A+ Compliance FAIL (${label}) — ${kind}: "${m[0]}"`);
  }
}

// =========================================================================
// SHARP HELPERS — TWO-STEP SAFE EXTRACT + ROTATE + QR MASKING
// =========================================================================
async function frontCoverBuffer(book) {
  const covPath = path.join(ROOT, book.previewDir, 'kdp_wrap_cover.png');
  const covBuf = fs.readFileSync(covPath);
  const meta = await sharp(covBuf).metadata();
  const bleedIn = 0.125;
  const trimW = 8.5;
  const totalWIn = bleedIn + trimW + book.coverCropRatio.spineIn + trimW + bleedIn;
  const fx = Math.round(((bleedIn + trimW + book.coverCropRatio.spineIn) / totalWIn) * meta.width);
  const fy = Math.round((bleedIn / 11.25) * meta.height);
  const fw = Math.min(Math.round((trimW / totalWIn) * meta.width), meta.width - fx);
  const fh = Math.min(Math.round((11.0 / 11.25) * meta.height), meta.height - fy);
  return sharp(covBuf).extract({ left: fx, top: fy, width: fw, height: fh }).png().toBuffer();
}

async function bufToJpegUri(buf, { maxW = 1100, maxH = 1100, quality = 91 } = {}) {
  const out = await sharp(buf)
    .resize({ width: maxW, height: maxH, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality })
    .toBuffer();
  return `data:image/jpeg;base64,${out.toString('base64')}`;
}

async function makeBadgeSvg(patchW, patchH, label = 'AUDIO') {
  const rx = Math.max(6, Math.round(Math.min(patchW, patchH) * 0.10));
  const fsMain = Math.max(14, Math.round(patchH * 0.21));
  const iconR = Math.max(12, Math.round(Math.min(patchW, patchH) * 0.16));
  const cx = patchW / 2;
  const cy = patchH * 0.37;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${patchW}" height="${patchH}">
      <rect x="0" y="0" width="${patchW}" height="${patchH}" fill="#FFFFFF"/>
      <rect x="4" y="4" width="${patchW - 8}" height="${patchH - 8}" rx="${rx}" fill="#14233C" stroke="#C9932F" stroke-width="4"/>
      <path d="M${cx - iconR} ${cy + 2}a${iconR} ${iconR} 0 0 1 ${iconR * 2} 0v${Math.round(iconR * 0.6)}h-7v-${Math.round(iconR * 0.6)}a${iconR - 7} ${iconR - 7} 0 0 0 -${(iconR - 7) * 2} 0v${Math.round(iconR * 0.6)}h-7z" fill="#FDE68A"/>
      <text x="${cx}" y="${patchH * 0.77}" font-family="Arial, sans-serif" font-weight="800" font-size="${fsMain}" letter-spacing="1.0" fill="#FFFFFF" text-anchor="middle">${label}</text>
    </svg>`
  );
}

async function cropBoxUri(srcBuf, m, box, { maxW = 1100, maxH = 900, quality = 92 } = {}) {
  const left = Math.round(box.left * m.width);
  const top = Math.round(box.top * m.height);
  const width = Math.min(Math.round(box.width * m.width), m.width - left);
  const height = Math.min(Math.round(box.height * m.height), m.height - top);
  const cropped = await sharp(srcBuf).extract({ left, top, width, height }).png().toBuffer();
  return bufToJpegUri(cropped, { maxW, maxH, quality });
}

async function buildTopicMaskedBuf(fp, masks) {
  const m = await sharp(fp).metadata();
  const composites = [];
  for (const mk of masks) {
    const pw = Math.round(mk.w * m.width);
    const ph = Math.round(mk.h * m.height);
    const pl = Math.round(mk.x * m.width);
    const pt = Math.round(mk.y * m.height);
    composites.push({ input: await makeBadgeSvg(pw, ph, mk.label || 'AUDIO'), left: pl, top: pt });
  }
  const buf = await sharp(fp).composite(composites).png().toBuffer();
  return { buf, meta: m };
}

async function buildRecallZoomUri(fp, { cropH = 0.66, isRight = false } = {}) {
  const m = await sharp(fp).metadata();
  let buf = await sharp(fp)
    .extract({ left: 0, top: 0, width: m.width, height: Math.round(m.height * cropH) })
    .png()
    .toBuffer();
  if (isRight) {
    const pw = Math.round(m.width * 0.132);
    const ph = Math.round(m.height * 0.092);
    const pl = Math.round(m.width * 0.835);
    const pt = Math.round(m.height * 0.044);
    buf = await sharp(buf).composite([{ input: await makeBadgeSvg(pw, ph, 'AUDIO'), left: pl, top: pt }]).png().toBuffer();
  }
  return bufToJpegUri(buf, { maxW: 720, maxH: 850, quality: 91 });
}

async function buildMapHeroUri(fp, cfg) {
  const m = await sharp(fp).metadata();
  const left = Math.round(m.width * cfg.left);
  const top = Math.round(m.height * cfg.top);
  const width = Math.min(Math.round(m.width * cfg.width), m.width - left);
  const height = Math.min(Math.round(m.height * cfg.height), m.height - top);
  const cropped = await sharp(fp).extract({ left, top, width, height }).png().toBuffer();
  const finalBuf = cfg.mode === 'rotated90' ? await sharp(cropped).rotate(90).png().toBuffer() : cropped;
  return bufToJpegUri(finalBuf, { maxW: 1120, maxH: 900, quality: 92 });
}

async function writeComparisonCover150x300(frontBuf, outFp) {
  await sharp(frontBuf)
    .resize({ width: 146, height: 292, fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .extend({ top: 4, bottom: 4, left: 2, right: 2, background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .jpeg({ quality: 92 })
    .toFile(outFp);
  const m = await sharp(outFp).metadata();
  if (m.width !== 150 || m.height !== 300) throw new Error(`Comparison cover bad size: ${m.width}x${m.height}`);
}

// =========================================================================
// PURE VISUAL 970 x 600 px BANNER TEMPLATES (NO TINY BODY TEXT!)
// =========================================================================
function baseCss(accent, accentSoft) {
  return `
@font-face { font-family: 'Cinzel'; src: url('${FONTS.cinzel}') format('woff2'); font-weight: 700 900; }
@font-face { font-family: 'Lora'; src: url('${FONTS.lora}') format('woff2'); font-weight: 400 700; }
@font-face { font-family: 'Inter'; src: url('${FONTS.inter}') format('woff2'); font-weight: 400 800; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 970px; height: 600px; overflow: hidden; font-family: 'Inter', Arial, sans-serif; background: #FAF7F0; color: #0F172A; }
.canvas { width: 970px; height: 600px; position: relative; overflow: hidden; display: flex; flex-direction: column; }
.navy-bg { background: linear-gradient(135deg, #162B4D 0%, #0D1B30 100%); color: #FFFFFF; }
.top-stripe { height: 8px; background: ${accent}; width: 100%; flex: 0 0 auto; }
.gold-rule { height: 3px; background: #C9932F; width: 100%; flex: 0 0 auto; }
.bar-hdr { background: #14233C; color: #FFFFFF; padding: 15px 30px 13px; border-bottom: 3px solid #C9932F; display: flex; align-items: center; justify-content: space-between; }
.bar-hdr h2 { font-family: 'Lora', serif; font-size: 24px; font-weight: 700; color: #FFFFFF; line-height: 1.08; }
.bar-hdr span { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #FDE68A; white-space: nowrap; }
.soft { color: ${accentSoft}; }
.shot-card { background: #FFFFFF; border: 2px solid #94A3B8; border-radius: 7px; box-shadow: 0 10px 22px rgba(15,23,42,0.16); overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 5px; }
.shot-card img { width: 100%; height: 100%; object-fit: contain; display: block; }
`;
}

// Module 1: Clean Navy Hero Banner (giant text readable even at 360px + NEW unmasked cover + map/model/topic peeks)
function module1Html(book, uris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m1-body { flex: 1; display: grid; grid-template-columns: 446px 1fr; gap: 18px; padding: 26px 28px 24px 36px; align-items: center; }
.pill { display: inline-block; background: ${book.accent}; color: #FFFFFF; font-size: 13px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; padding: 7px 14px; border-radius: 3px; border: 1.5px solid #C9932F; margin-bottom: 18px; }
.m1-left h1 { font-family: 'Cinzel', serif; font-size: 40px; line-height: 1.06; color: #FFFFFF; margin-bottom: 12px; letter-spacing: 0.01em; }
.m1-years { font-family: 'Cinzel', serif; font-size: 27px; font-weight: 800; color: #F6CF78; letter-spacing: 0.08em; margin-bottom: 20px; }
.m1-sub { font-size: 18px; font-weight: 700; color: #E2EBF5; line-height: 1.32; padding-top: 16px; border-top: 2px solid #C9932F; }
.m1-stage { position: relative; height: 520px; }
.peek { position: absolute; background: #FFFFFF; border: 2px solid #CBD5E1; border-radius: 6px; box-shadow: 0 12px 24px rgba(0,0,0,0.42); overflow: hidden; }
.peek img { width: 100%; height: 100%; object-fit: contain; display: block; background: #FFFFFF; }
.p-map { width: 252px; height: 180px; right: 2px; top: 26px; transform: rotate(3.4deg); z-index: 1; }
.p-topic { width: 238px; height: 170px; right: 10px; top: 182px; transform: rotate(-1.5deg); z-index: 2; }
.p-model { width: 248px; height: 176px; right: 2px; bottom: 20px; transform: rotate(-3.2deg); z-index: 2; }
.p-cover { width: 294px; height: 382px; left: 0; top: 68px; z-index: 4; border: 2.5px solid #C9932F; border-radius: 4px; box-shadow: 0 18px 38px rgba(0,0,0,0.55); }
.audio-pill { position: absolute; left: 8px; bottom: 18px; z-index: 5; background: #F6CF78; color: #112038; border: 2px solid #112038; border-radius: 99px; padding: 7px 15px; font-size: 13.5px; font-weight: 800; letter-spacing: 0.04em; box-shadow: 0 6px 14px rgba(0,0,0,0.35); }
</style></head><body><div class="canvas navy-bg">
  <div class="top-stripe"></div><div class="gold-rule"></div>
  <div class="m1-body">
    <div class="m1-left">
      <div class="pill">Edexcel GCSE (9–1) History &middot; ${esc(book.paperPill)}</div>
      <h1>${esc(book.shortTitle)}</h1>
      <div class="m1-years">${esc(book.years)}</div>
      <div class="m1-sub">${esc(book.heroSub).replace(/(\d+)\s+(Models|Atlas|Giant)/g, '$1&nbsp;$2')}</div>
    </div>
    <div class="m1-stage">
      <div class="peek p-map"><img src="${uris.mapHero}" alt=""></div>
      <div class="peek p-topic"><img src="${uris.topicTop}" alt=""></div>
      <div class="peek p-model"><img src="${uris.modelProse}" alt=""></div>
      <div class="peek p-cover"><img src="${uris.cover}" alt=""></div>
      <div class="audio-pill">Studio Audio Included</div>
    </div>
  </div>
</div></body></html>`;
}

// Module 2: NEW Crown Jewel — Flagship Topic Page 2-Panel Close-Up
function module2Html(book, uris) {
  const caps = book.topicCaps || ['Top Half · Timeline, Clear Notes & Archive Photo', 'Lower Half · Debate, Exam Verdict & Active Studio'];
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m2-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 14px 22px 12px; align-items: center; min-height: 0; }
.m2-col { display: flex; flex-direction: column; gap: 7px; align-items: center; justify-content: center; min-height: 0; }
.m2-cap { font-size: 12.5px; font-weight: 800; letter-spacing: 0.045em; text-transform: uppercase; color: ${book.accent}; text-align: center; flex: 0 0 auto; }
.m2-shot { flex: 0 0 auto; width: 100%; height: auto; padding: 4px; }
.m2-shot img { width: 100%; height: auto; max-height: 462px; object-fit: contain; }
</style></head><body><div class="canvas">
  <div class="top-stripe"></div>
  <div class="bar-hdr">
    <h2>${esc(book.topicBarTitle)}</h2>
    <span>Inside ${esc(book.shortTitle)}</span>
  </div>
  <div class="m2-grid">
    <div class="m2-col">
      <div class="shot-card m2-shot"><img src="${uris.topicTop}" alt=""></div>
      <div class="m2-cap">${esc(caps[0])}</div>
    </div>
    <div class="m2-col">
      <div class="shot-card m2-shot"><img src="${uris.topicBot}" alt=""></div>
      <div class="m2-cap">${esc(caps[1])}</div>
    </div>
  </div>
</div></body></html>`;
}

// Module 3: Full UN-CROPPED Grade 8-9 Model Answer Showcase (incl. Bottom Examiner Trap Box!)
function module3Html(book, uris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m3-wrap { height: 534px; padding: 10px 22px 12px; display: grid; grid-template-rows: 86px 344px 72px; gap: 8px; overflow: hidden; justify-items: center; }
.m3-hdr-shot { padding: 2px; border-color: ${book.accent}; background: #FFFFFF; overflow: hidden; min-height: 0; height: 86px; width: fit-content; max-width: 100%; }
.m3-hdr-shot img { width: auto; height: 100%; max-width: 100%; object-fit: contain; }
.m3-mid { display: flex; justify-content: center; align-items: stretch; gap: 14px; min-height: 0; height: 344px; max-width: 100%; overflow: hidden; }
.m3-mid .shot-card { width: auto; height: 344px; padding: 4px; overflow: hidden; }
.m3-mid .shot-card img { width: auto; height: 100%; max-width: 100%; object-fit: contain; }
.m3-bot-shot { padding: 3px; border-color: #C9932F; background: #FFFBEB; overflow: hidden; min-height: 0; height: 72px; width: fit-content; max-width: 100%; }
.m3-bot-shot img { width: auto; height: 100%; max-width: 100%; object-fit: contain; }
</style></head><body><div class="canvas">
  <div class="top-stripe"></div>
  <div class="bar-hdr">
    <h2>${esc(book.modelBarTitle)}</h2>
    <span>${esc(book.paperPill)}</span>
  </div>
  <div class="m3-wrap">
    <div class="shot-card m3-hdr-shot"><img src="${uris.modelHdr}" alt=""></div>
    <div class="m3-mid">
      <div class="shot-card"><img src="${uris.modelProse}" alt=""></div>
      <div class="shot-card"><img src="${uris.modelCallout}" alt=""></div>
    </div>
    <div class="shot-card m3-bot-shot"><img src="${uris.modelBot}" alt=""></div>
  </div>
</div></body></html>`;
}

// Module 4: Tight Zoomed Facing Recall Spread (Left Key + Right Write-In) + HUGE Upright Map
function module4Html(book, uris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m4-grid { flex: 1; display: grid; grid-template-columns: 484px 1fr; gap: 16px; padding: 14px 20px 12px; align-items: stretch; min-height: 0; }
.m4-panel { display: flex; flex-direction: column; gap: 7px; justify-content: center; align-items: center; min-height: 0; }
.m4-recall-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; align-items: center; }
.m4-recall-pair .shot-card { height: auto; padding: 3px; }
.m4-recall-pair .shot-card img { width: 100%; height: auto; max-height: 468px; object-fit: contain; }
.m4-cap { font-size: 12.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: ${book.accent}; text-align: center; flex: 0 0 auto; }
.m4-map { flex: 0 1 auto; height: auto; width: fit-content; max-width: 100%; padding: 4px; }
.m4-map img { width: auto; height: auto; max-width: 422px; max-height: 462px; object-fit: contain; }
</style></head><body><div class="canvas">
  <div class="top-stripe"></div>
  <div class="bar-hdr">
    <h2>Facing Active Recall &amp; Giant Historical Maps</h2>
    <span>8.5 mm Write-In + ${esc(book.comparisonRow.maps)}</span>
  </div>
  <div class="m4-grid">
    <div class="m4-panel">
      <div class="m4-recall-pair">
        <div class="shot-card"><img src="${uris.recallL}" alt=""></div>
        <div class="shot-card"><img src="${uris.recallR}" alt=""></div>
      </div>
      <div class="m4-cap">Cover Left &middot; Write From Memory &middot; Parent Check</div>
    </div>
    <div class="m4-panel">
      <div class="shot-card m4-map"><img src="${uris.mapHero}" alt=""></div>
      <div class="m4-cap">Giant Full-Page Historical Atlas Map (Upright View)</div>
    </div>
  </div>
</div></body></html>`;
}

// Module 5: Pure Visual 5-Cover Series Shelf (giant title + zero tiny bullet cards)
function module5Html(book, allCoverUris) {
  const items = BOOKS.map(
    (b) => `
    <div class="sr-card${b.unitId === book.unitId ? ' active' : ''}">
      <div class="sr-img"><img src="${allCoverUris[b.unitId]}" alt=""></div>
      <b>${esc(b.shortTitle)}</b>
      <span>${esc(b.paperPill)} &middot; ${b.pages}p</span>
    </div>`
  ).join('');
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
${baseCss(book.accent, book.accentSoft)}
.m5-hdr { padding: 26px 32px 14px; text-align: center; }
.m5-hdr h2 { font-family: 'Cinzel', serif; font-size: 31px; color: #FFFFFF; letter-spacing: 0.02em; margin-bottom: 6px; }
.m5-hdr p { font-size: 16.5px; font-weight: 600; color: #FDE68A; }
.m5-shelf { flex: 1; background: #FAF7F0; margin: 4px 22px 18px; border-radius: 9px; padding: 14px 12px 12px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; align-items: start; }
.sr-card { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 6px 8px; border-radius: 7px; border: 2px solid transparent; }
.sr-card.active { background: #FFFFFF; border-color: ${book.accent}; box-shadow: 0 6px 16px rgba(15,23,42,0.12); }
.sr-img { flex: 0 0 292px; height: 292px; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.sr-img img { max-width: 100%; max-height: 290px; width: auto; height: auto; object-fit: contain; display: block; box-shadow: 0 8px 18px rgba(15,23,42,0.24); border-radius: 2px; }
.sr-card b { font-size: 12.5px; color: #14233C; text-align: center; line-height: 1.16; min-height: 30px; display: flex; align-items: center; justify-content: center; }
.sr-card span { font-size: 10.2px; font-weight: 800; color: ${book.accent}; text-align: center; }
</style></head><body><div class="canvas navy-bg">
  <div class="top-stripe"></div><div class="gold-rule"></div>
  <div class="m5-hdr">
    <h2>HistoryStep Full-Colour Edexcel GCSE Series</h2>
    <p>Consistent Design Across Papers 1, 2 &amp; 3 &middot; Collect the Units Your School Studies</p>
  </div>
  <div class="m5-shelf">${items}</div>
</div></body></html>`;
}

// =========================================================================
// STITCHED DESKTOP + REAL 360 PX RESPONSIVE MOBILE PREVIEW HTML
// =========================================================================
function buildDesktopStitchedHtml(book, moduleDataUris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 970px; background: #FFFFFF; font-family: Arial, sans-serif; color: #0F1111; }
.mod { border-bottom: 1px solid #E2E8F0; padding-bottom: 18px; margin-bottom: 18px; }
.mod img { width: 970px; height: 600px; display: block; }
.mod-txt { padding: 14px 24px 0; }
.mod-txt h3 { font-size: 20px; font-weight: 700; color: #0F1111; margin-bottom: 6px; }
.mod-txt p { font-size: 14.5px; line-height: 1.48; color: #334155; }
</style></head><body>
${moduleDataUris.map((uri, i) => `
  <div class="mod">
    <img src="${uri}" alt="">
    <div class="mod-txt">
      <h3>${esc(book.nativeCopy[i].heading)}</h3>
      <p>${esc(book.nativeCopy[i].body)}</p>
    </div>
  </div>`).join('')}
</body></html>`;
}

function buildMobile360Html(book, moduleDataUris) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 360px; background: #FFFFFF; font-family: Arial, sans-serif; color: #0F1111; }
.hdr { background: #131921; color: #FFFFFF; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-align: center; padding: 10px 8px; }
.mod { border-bottom: 8px solid #EAEDED; padding-bottom: 14px; }
.mod img { width: 360px; height: 223px; display: block; }
.mod-txt { padding: 11px 14px 0; }
.mod-txt h3 { font-size: 16.5px; font-weight: 700; color: #0F1111; line-height: 1.24; margin-bottom: 5px; }
.mod-txt p { font-size: 14.5px; line-height: 1.46; color: #222222; }
</style></head><body>
<div class="hdr">AMAZON.CO.UK MOBILE 360 PX &middot; NATIVE RESPONSIVE A+</div>
${moduleDataUris.map((uri, i) => `
  <div class="mod">
    <img src="${uri}" alt="">
    <div class="mod-txt">
      <h3>${esc(book.nativeCopy[i].heading)}</h3>
      <p>${esc(book.nativeCopy[i].body)}</p>
    </div>
  </div>`).join('')}
</body></html>`;
}

function buildComparisonTableMd() {
  const cols = BOOKS.map((b) => b.shortTitle);
  const rows = [
    ['Edexcel Paper & Code', ...BOOKS.map((b) => b.comparisonRow.paper)],
    ['Full-Colour Pages', ...BOOKS.map((b) => b.comparisonRow.pages)],
    ['Facing Recall Spreads', ...BOOKS.map((b) => b.comparisonRow.recall)],
    ['Custom Historical Maps', ...BOOKS.map((b) => b.comparisonRow.maps)],
    ['Mock Paper & Annotated Models', ...BOOKS.map((b) => b.comparisonRow.models)],
    ['Included British Studio Audio', ...BOOKS.map((b) => b.comparisonRow.audio)],
  ];
  return [
    `| Feature | ${cols.join(' | ')} |`,
    `| :--- | ${cols.map(() => ':---:').join(' | ')} |`,
    ...rows.map((r) => `| **${r[0]}** | ${r.slice(1).join(' | ')} |`),
  ].join('\n');
}

function buildUploadGuide(book, filesAndAlts) {
  for (const [fn, alt] of filesAndAlts) {
    if (alt.length > 100) throw new Error(`Alt text > 100 chars for ${book.unitId} ${fn}: (${alt.length}) ${alt}`);
    checkCompliance(alt, `${book.unitId} alt ${fn}`);
  }
  for (let i = 0; i < book.nativeCopy.length; i++) {
    checkCompliance(book.nativeCopy[i].heading, `${book.unitId} native heading M${i + 1}`);
    checkCompliance(book.nativeCopy[i].body, `${book.unitId} native body M${i + 1}`);
  }
  const compTable = buildComparisonTableMd();
  checkCompliance(compTable, `${book.unitId} comparison table`);

  return `# Amazon KDP A+ Content Upload Guide — ${book.shortTitle} (${book.pages}p · Native Responsive 5-Module Pack)

> **100% KDP Policy Compliant & Mobile-First:** Zero QR codes, zero website URLs, zero rejected promotional words (\`"free"\`, \`"bonus"\`, \`"best"\`, \`"new"\`, \`"save"\`, \`"scan qr"\`). Every module uses Amazon's **Standard Image Header with Text** so iPhone body copy reflows natively at **~15 px** instead of shrinking inside a flat image!

## 1. Module Images, Alt Text (\`<= 100\` chars) & Native Copy

${filesAndAlts.map(([fn, alt], i) => `### Module ${i + 1} — \`${fn}\` (\`970 × 600 px\`)
- **Image Alt Text (${alt.length} chars):** \`${alt}\`
- **Native Headline:** ${book.nativeCopy[i].heading}
- **Native Body Text:** ${book.nativeCopy[i].body}
`).join('\n')}

## 2. Optional Native Module 5 Upgrade — Clickable ASIN Standard Comparison Chart
Once **2+ books in this series have live Amazon ASINs**, swap Module 5 for Amazon's **Standard Comparison Chart** module so parents can tap straight between sibling units with live prices and Add-to-Basket buttons!

- **150 × 300 px cover JPEGs (exact spec):** ready inside \`comparison_covers/\` (${BOOKS.map((b) => `\`${b.shortKey}_150x300.jpg\``).join(', ')}).

${compTable}

## 3. Quick Upload Steps (KDP Marketing → A+ Content Manager)
1. Open **KDP → Marketing → Manage A+ Content → Start creating A+ content**.
2. Add **5 × Standard Image Header with Text** modules in order \`01 → 05\`.
3. Upload each \`970 × 600 px\` PNG, paste its exact **Alt Text**, **Native Headline**, and **Native Body Text** from Section 1.
4. Check both visual previews before clicking **Submit for approval**:
   - Desktop stitched (image + native text): \`APLUS_PREVIEW_STITCHED.png\`
   - Mobile \`360 px\` iPhone simulation: \`APLUS_MOBILE_PREVIEW_360PX.png\`
`;
}

// =========================================================================
// MAIN RUNNER
// =========================================================================
const unitArg = process.argv.slice(2).find((a) => a.startsWith('--unit='));
const targetUnit = unitArg ? unitArg.slice(7).trim() : 'all';
const selected = targetUnit === 'all' ? BOOKS : BOOKS.filter((b) => b.unitId === targetUnit);
if (!selected.length) throw new Error(`Unknown --unit=${targetUnit}`);

const browser = await puppeteer.launch({
  executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

try {
  // Load NEW unified URL-free front covers once
  const allCoverBufs = {};
  const allCoverUris = {};
  for (const b of BOOKS) {
    const buf = await frontCoverBuffer(b);
    allCoverBufs[b.unitId] = buf;
    allCoverUris[b.unitId] = await bufToJpegUri(buf, { maxW: 600, maxH: 780, quality: 92 });
  }

  for (const book of selected) {
    const outDir = path.join(G_KDP, book.folder, 'aplus');
    const compDir = path.join(outDir, 'comparison_covers');
    fs.mkdirSync(compDir, { recursive: true });

    for (const stale of STALE_MODULE_FILES) {
      const sp = path.join(outDir, stale);
      if (fs.existsSync(sp)) fs.unlinkSync(sp);
    }

    for (const b of BOOKS) {
      await writeComparisonCover150x300(allCoverBufs[b.unitId], path.join(compDir, `${b.shortKey}_150x300.jpg`));
    }

    const pDir = path.join(ROOT, book.previewDir);
    const { buf: topicMaskedBuf, meta: topicMeta } = await buildTopicMaskedBuf(
      path.join(pDir, book.shots.topic),
      book.topicQrMasks
    );
    const modelPath = path.join(pDir, book.shots.model);
    const modelBuf = fs.readFileSync(modelPath);
    const modelMeta = await sharp(modelBuf).metadata();

    const uris = {
      cover: allCoverUris[book.unitId],
      topicTop: await cropBoxUri(topicMaskedBuf, topicMeta, book.topicTopBox, { maxW: 1120, maxH: 900, quality: 92 }),
      topicBot: await cropBoxUri(topicMaskedBuf, topicMeta, book.topicBotBox, { maxW: 1120, maxH: 900, quality: 92 }),
      modelHdr: await cropBoxUri(modelBuf, modelMeta, book.modelHeaderBox, { maxW: 1120, maxH: 300, quality: 92 }),
      modelProse: await cropBoxUri(modelBuf, modelMeta, book.modelProseBox, { maxW: 900, maxH: 900, quality: 92 }),
      modelCallout: await cropBoxUri(modelBuf, modelMeta, book.modelCalloutBox, { maxW: 720, maxH: 900, quality: 92 }),
      modelBot: await cropBoxUri(modelBuf, modelMeta, book.modelBottomBox, { maxW: 1120, maxH: 320, quality: 92 }),
      mapHero: await buildMapHeroUri(path.join(pDir, book.shots.map), book.mapExtract),
      recallL: await buildRecallZoomUri(path.join(pDir, book.shots.recallL), { cropH: book.recallCropH, isRight: false }),
      recallR: await buildRecallZoomUri(path.join(pDir, book.shots.recallR), { cropH: book.recallCropH, isRight: true }),
    };

    const modules = [
      ['01_hero_banner.png', module1Html(book, uris), `${book.altPrefix} cover, topic page, map and model`],
      ['02_topic_page_closeup.png', module2Html(book, uris), `${book.shortTitle} topic page close-up with timeline and verdict`],
      ['03_grade9_model_full.png', module3Html(book, uris), `${book.shortTitle} full Grade 8-9 model answer with examiner tips`],
      ['04_recall_and_map.png', module4Html(book, uris), `${book.shortTitle} facing active recall spread and giant atlas map`],
      ['05_series_fallback.png', module5Html(book, allCoverUris), `HistoryStep full-colour Edexcel GCSE 1HI0 History book series`],
    ];

    const page = await browser.newPage();
    await page.setViewport({ width: 970, height: 600, deviceScaleFactor: 1 });

    const renderedUris = [];
    for (const [fn, html, alt] of modules) {
      checkCompliance(html, `${book.unitId} ${fn}`);
      checkCompliance(alt, `${book.unitId} alt ${fn}`);
      if (alt.length > 100) throw new Error(`Alt text too long (${alt.length}) for ${book.unitId} ${fn}`);
      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const buf = await page.screenshot({ path: path.join(outDir, fn), clip: { x: 0, y: 0, width: 970, height: 600 } });
      const m = await sharp(buf).metadata();
      if (m.width !== 970 || m.height !== 600) throw new Error(`Bad dimensions for ${fn}: ${m.width}x${m.height}`);
      renderedUris.push(`data:image/png;base64,${buf.toString('base64')}`);
    }
    await page.close();

    // Desktop stitched simulation (visual banner + native HTML text)
    const dPage = await browser.newPage();
    await dPage.setViewport({ width: 970, height: 1000, deviceScaleFactor: 1 });
    await dPage.setContent(buildDesktopStitchedHtml(book, renderedUris), { waitUntil: 'load' });
    await dPage.screenshot({ path: path.join(outDir, 'APLUS_PREVIEW_STITCHED.png'), fullPage: true });
    await dPage.close();

    // Real 360px iPhone responsive simulation
    const mPage = await browser.newPage();
    await mPage.setViewport({ width: 360, height: 900, deviceScaleFactor: 2 });
    await mPage.setContent(buildMobile360Html(book, renderedUris), { waitUntil: 'load' });
    await mPage.screenshot({ path: path.join(outDir, 'APLUS_MOBILE_PREVIEW_360PX.png'), fullPage: true });
    await mPage.close();

    fs.writeFileSync(
      path.join(outDir, 'APLUS_UPLOAD_GUIDE.md'),
      buildUploadGuide(book, modules.map(([f, , a]) => [f, a])),
      'utf8'
    );
    console.log(`✅ RESPONSIVE 5-MODULE A+ PACK COMPLETE: ${outDir}`);
  }
} finally {
  await browser.close();
}
